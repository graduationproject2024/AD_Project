import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

interface RateLimitEntry {
  timestamps: number[];
  lastSeen: number;
}

const BUCKET_STORE = new Map<string, RateLimitEntry>();
const MAX_BUCKETS = 5000;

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

  // Prune expired buckets opportunistically when approaching cap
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
    // If still full, evict oldest bucket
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

export function verifySameOriginRequest(req: NextRequest): boolean {
  const fetchSite = req.headers.get('sec-fetch-site');
  if (fetchSite === 'cross-site') return false;

  const origin = req.headers.get('origin');
  if (!origin) return true; // non-browser / direct API client
  const host = req.headers.get('host');
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? '').replace(/[\r\n]+/g, ' ');
  if (/^[=+\-@\t\r]/.test(str.trimStart())) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}
