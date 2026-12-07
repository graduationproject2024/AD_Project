import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

interface RateLimitEntry {
  timestamps: number[];
  lastSeen: number;
}

const BUCKET_STORE = new Map<string, RateLimitEntry>();
const MAX_BUCKETS = 5000;
const SAFE_HOST_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;

/**
 * Non-incrementing check whether a rate-limit bucket is already exhausted.
 */
export function isRateLimited(
  namespace: string,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const compositeKey = `${namespace}:${key.slice(0, 120)}`;
  const prev = BUCKET_STORE.get(compositeKey);
  if (!prev) return false;
  const recent = prev.timestamps.filter((t) => now - t < windowMs);
  return recent.length >= maxRequests;
}

/**
 * Bounded sliding-window rate limiter with automatic stale entry eviction.
 */
export function checkRateLimit(
  namespace: string,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const compositeKey = `${namespace}:${key.slice(0, 120)}`;

  if (BUCKET_STORE.size >= MAX_BUCKETS) {
    for (const [k, entry] of BUCKET_STORE.entries()) {
      const fresh = entry.timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) {
        BUCKET_STORE.delete(k);
      } else {
        entry.timestamps = fresh;
      }
      if (BUCKET_STORE.size < MAX_BUCKETS * 0.8) break;
    }
    if (BUCKET_STORE.size >= MAX_BUCKETS) {
      const firstKey = BUCKET_STORE.keys().next().value;
      if (firstKey) BUCKET_STORE.delete(firstKey);
    }
  }

  const prev = BUCKET_STORE.get(compositeKey);
  const recent = prev ? prev.timestamps.filter((t) => now - t < windowMs) : [];
  if (recent.length >= maxRequests) {
    BUCKET_STORE.set(compositeKey, { timestamps: recent, lastSeen: now });
    return false;
  }

  recent.push(now);
  BUCKET_STORE.set(compositeKey, { timestamps: recent, lastSeen: now });
  return true;
}

export function extractClientKey(req: NextRequest): string {
  const platformIp =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-vercel-forwarded-for') ||
    req.headers.get('x-real-ip');
  if (platformIp) return platformIp.split(',')[0].trim().slice(0, 64);

  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1].slice(0, 64);
  }
  return 'local-client';
}

export function constantTimeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hb = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(ha, hb);
}

function normalizeHostPort(hostRaw: string, proto: string): string {
  const lower = hostRaw.trim().toLowerCase();
  if (!lower) return '';
  if (proto === 'https:' && lower.endsWith(':443')) {
    return lower.slice(0, -4);
  }
  if (proto === 'http:' && lower.endsWith(':80')) {
    return lower.slice(0, -3);
  }
  return lower;
}

function addCandidateHosts(set: Set<string>, rawHeader: string | null | undefined, proto: string): void {
  if (!rawHeader) return;
  const first = rawHeader.split(',')[0]?.trim() || '';
  if (!first || !SAFE_HOST_PATTERN.test(first)) return;
  const normalized = normalizeHostPort(first, proto);
  if (normalized) set.add(normalized);
}

/**
 * Reverse-proxy safe Origin check supporting standard Host, trusted X-Forwarded-Host,
 * and optional PUBLIC_SITE_HOST allowlist while blocking cross-site fetches.
 */
export function verifySameOriginRequest(req: NextRequest): boolean {
  const fetchSite = req.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite === 'cross-site') return false;

  const origin = req.headers.get('origin');
  if (!origin) return true; // Non-browser or direct server API client

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  if (originUrl.protocol !== 'http:' && originUrl.protocol !== 'https:') {
    return false;
  }

  const forwardedProtoRaw = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  const effectiveProto =
    forwardedProtoRaw === 'https'
      ? 'https:'
      : forwardedProtoRaw === 'http'
        ? 'http:'
        : originUrl.protocol;

  const originHost = normalizeHostPort(originUrl.host, originUrl.protocol);
  if (!originHost) return false;

  const allowedHosts = new Set<string>();
  addCandidateHosts(allowedHosts, req.headers.get('host'), effectiveProto);
  addCandidateHosts(allowedHosts, req.headers.get('x-forwarded-host'), effectiveProto);
  addCandidateHosts(allowedHosts, process.env.PUBLIC_SITE_HOST, 'https:');

  if (allowedHosts.size === 0) return false;
  return allowedHosts.has(originHost);
}

export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/[\r\n]+/g, ' ');
  if (/^[=+\-@\t\r]/.test(str.trimStart())) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}
