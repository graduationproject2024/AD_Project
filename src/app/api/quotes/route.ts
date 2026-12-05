import { NextRequest, NextResponse } from 'next/server';
import {
  createQuoteRequest,
  getQuoteByRef,
  validateSaudiOrIntlPhone,
  type QuoteItemInput,
} from '@/lib/quotes-db';
import { getAllVariants } from '@/data/products';
import {
  checkRateLimit,
  constantTimeEqual,
  extractClientKey,
  verifySameOriginRequest,
} from '@/lib/security';

const ALLOWED_CUSTOMER_TYPES = new Set(['contractor', 'developer', 'individual', 'government']);
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store, private' };

function getVariantMap() {
  const map = new Map<string, { sku: string; nameAr: string; nameEn: string; sizeLabel: string }>();
  for (const { family, variant } of getAllVariants()) {
    map.set(variant.sku, {
      sku: variant.sku,
      nameAr: family.nameAr,
      nameEn: family.nameEn,
      sizeLabel: variant.sizeLabel,
    });
  }
  return map;
}

function asOptionalString(v: unknown, maxLen: number): string {
  return typeof v === 'string' ? v.trim().slice(0, maxLen) : '';
}

function safeParseItems(jsonStr: string): QuoteItemInput[] {
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function POST(req: NextRequest) {
  if (!verifySameOriginRequest(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid request origin.' }, { status: 403, headers: NO_STORE_HEADERS });
  }
  const contentType = req.headers.get('content-type')?.toLowerCase() || '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json(
      { ok: false, error: 'Content-Type must be application/json.' },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const clientKey = extractClientKey(req);
  if (!checkRateLimit('quotes:post', clientKey, 15, 5 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: 'Too many requests. Please wait a few minutes.' },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    const rawText = await req.text();
    if (rawText.length > 32768) {
      return NextResponse.json({ ok: false, error: 'Request payload too large.' }, { status: 413, headers: NO_STORE_HEADERS });
    }
    const parsed = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: 'Invalid JSON object.' }, { status: 400, headers: NO_STORE_HEADERS });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'Malformed JSON request body.' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  // Spam honeypot field
  if (typeof body.websiteUrl === 'string' && body.websiteUrl.trim().length > 0) {
    return NextResponse.json({ ok: false, error: 'Invalid submission.' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const customerName = asOptionalString(body.customerName, 120);
  const phone = asOptionalString(body.phone, 32);
  const email = asOptionalString(body.email, 120);
  const deliveryCity = asOptionalString(body.deliveryCity, 80);
  const rawType = asOptionalString(body.customerType, 40);
  const customerType = ALLOWED_CUSTOMER_TYPES.has(rawType) ? rawType : 'contractor';

  if (customerName.length < 2) {
    return NextResponse.json(
      { ok: false, error: 'Customer name must be at least 2 characters.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
  if (!validateSaudiOrIntlPhone(phone)) {
    return NextResponse.json(
      { ok: false, error: 'Enter a valid Saudi mobile (05XXXXXXXX / +9665XXXXXXXX) or international phone.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'Invalid email address format.' }, { status: 400, headers: NO_STORE_HEADERS });
  }
  if (deliveryCity.length < 2) {
    return NextResponse.json({ ok: false, error: 'Delivery city is required.' }, { status: 400, headers: NO_STORE_HEADERS });
  }

  const rawItems: unknown[] = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > 40) {
    return NextResponse.json(
      { ok: false, error: 'Select between 1 and 40 product items.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const catalog = getVariantMap();
  const items: QuoteItemInput[] = [];
  for (const raw of rawItems) {
    if (typeof raw !== 'object' || raw === null) continue;
    const obj = raw as Record<string, unknown>;
    const sku = asOptionalString(obj.sku, 40);
    const qty = Number(obj.quantity);
    const canonical = catalog.get(sku);
    if (!canonical || !Number.isInteger(qty) || qty < 1 || qty > 1_000_000) {
      return NextResponse.json(
        { ok: false, error: `Invalid product SKU or quantity: ${sku || 'missing'}` },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    items.push({ ...canonical, quantity: qty });
  }

  if (items.length === 0) {
    return NextResponse.json(
      { ok: false, error: 'At least one valid product item with integer quantity >= 1 is required.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const record = createQuoteRequest({
      customerName,
      companyName: asOptionalString(body.companyName, 140),
      customerType,
      phone,
      email,
      projectName: asOptionalString(body.projectName, 140),
      projectLocation: asOptionalString(body.projectLocation, 160),
      deliveryCity,
      expectedDate: asOptionalString(body.expectedDate, 32),
      notes: asOptionalString(body.notes, 1000),
      items,
    });

    return NextResponse.json(
      {
        ok: true,
        referenceId: record.id,
        status: record.status,
        createdAt: record.created_at,
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to record quotation request at this time.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function GET(req: NextRequest) {
  const normalizedRef = (req.nextUrl.searchParams.get('ref')?.trim() || '').toUpperCase();
  const tailRaw = req.nextUrl.searchParams.get('tail')?.trim() || '';
  const clientKey = extractClientKey(req);

  if (!checkRateLimit('quotes:get', `${clientKey}:${normalizedRef.slice(0, 32)}`, 12, 5 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: 'Too many lookup attempts. Please try again later.' },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  if (!/^ADQ-\d{8}-[0-9A-F]{4,16}$/.test(normalizedRef) || !/^\d{4}$/.test(tailRaw)) {
    return NextResponse.json(
      { ok: false, error: 'Valid Reference ID and exact 4-digit phone tail required.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const rec = getQuoteByRef(normalizedRef);
    const storedTail = rec ? rec.phone.replace(/\D/g, '').slice(-4) : '';
    if (!rec || storedTail.length !== 4 || !constantTimeEqual(storedTail, tailRaw)) {
      return NextResponse.json(
        { ok: false, error: 'Quotation request not found.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        quote: {
          id: rec.id,
          status: rec.status,
          deliveryCity: rec.delivery_city,
          createdAt: rec.created_at,
          items: safeParseItems(rec.items_json),
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unable to retrieve quotation status.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
