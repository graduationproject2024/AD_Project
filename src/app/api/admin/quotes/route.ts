import { NextRequest, NextResponse } from 'next/server';
import { listQuoteRequests, updateQuoteStatus, type QuoteStatus } from '@/lib/quotes-db';
import {
  checkRateLimit,
  constantTimeEqual,
  extractClientKey,
  isRateLimited,
  verifySameOriginRequest,
} from '@/lib/security';

const VALID_STATUSES: QuoteStatus[] = ['New', 'Under Review', 'Contacted', 'Quotation Sent', 'Closed'];
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store, private' };

function getConfiguredToken(): string | null {
  const tok = process.env.ADMIN_ACCESS_TOKEN?.trim();
  if (!tok || tok.length < 24) return null;
  return tok;
}

function authorizeAdmin(req: NextRequest): { ok: true } | { ok: false; res: NextResponse } {
  const configured = getConfiguredToken();
  if (!configured) {
    return {
      ok: false,
      res: NextResponse.json(
        { ok: false, error: 'Admin access is not configured on the server.' },
        { status: 503, headers: NO_STORE_HEADERS }
      ),
    };
  }

  const clientKey = extractClientKey(req);
  if (isRateLimited('admin:authfail', clientKey, 8, 15 * 60 * 1000)) {
    return {
      ok: false,
      res: NextResponse.json(
        { ok: false, error: 'Too many failed authentication attempts. Wait 15 minutes.' },
        { status: 429, headers: NO_STORE_HEADERS }
      ),
    };
  }

  const headerToken =
    req.headers.get('x-admin-token')?.trim() ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ||
    '';

  if (!headerToken || !constantTimeEqual(headerToken, configured)) {
    const allowed = checkRateLimit('admin:authfail', clientKey, 8, 15 * 60 * 1000);
    return {
      ok: false,
      res: NextResponse.json(
        { ok: false, error: allowed ? 'Unauthorized' : 'Too many failed authentication attempts. Wait 15 minutes.' },
        { status: allowed ? 401 : 429, headers: NO_STORE_HEADERS }
      ),
    };
  }

  return { ok: true };
}

function safeParseItems(raw: string) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const auth = authorizeAdmin(req);
  if (!auth.ok) return auth.res;

  try {
    const status = req.nextUrl.searchParams.get('status') || 'all';
    const search = req.nextUrl.searchParams.get('search') || '';
    const rows = listQuoteRequests({ status, search }).map((r) => ({
      ...r,
      items: safeParseItems(r.items_json),
    }));
    return NextResponse.json({ ok: true, count: rows.length, quotes: rows }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to load quotation requests.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOriginRequest(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid request origin.' }, { status: 403, headers: NO_STORE_HEADERS });
  }
  const auth = authorizeAdmin(req);
  if (!auth.ok) return auth.res;

  const contentType = req.headers.get('content-type')?.toLowerCase() || '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { ok: false, error: 'Content-Type must be application/json.' },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    const rawText = await req.text();
    if (rawText.length > 32768) {
      return NextResponse.json({ ok: false, error: 'Payload too large.' }, { status: 413, headers: NO_STORE_HEADERS });
    }
    const parsed = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400, headers: NO_STORE_HEADERS });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Malformed JSON payload.' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const status = typeof body.status === 'string' ? (body.status.trim() as QuoteStatus) : ('' as QuoteStatus);
  if (!id || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ ok: false, error: 'Valid id and status required.' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  try {
    const notes = typeof body.adminNotes === 'string' ? body.adminNotes : undefined;
    const updated = updateQuoteStatus(id, status, notes);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Quote request not found.' }, { status: 404, headers: NO_STORE_HEADERS });
    }
    return NextResponse.json(
      { ok: true, quote: { ...updated, items: safeParseItems(updated.items_json) } },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to update quotation request.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
