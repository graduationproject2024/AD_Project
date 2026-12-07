import { NextRequest, NextResponse } from 'next/server';
import {
  createQuoteRequestIdempotent,
  getQuoteByRef,
  updateQuoteNotificationStatus,
  type QuoteItemInput,
} from '@/lib/quotes-db';
import { notifyNewQuote } from '@/lib/quote-notifier';
import {
  detectRequestLocale,
  normalizeAndValidatePhone,
  normalizeDigits,
  parseNormalizedInt,
  resolveApiError,
  validateDeliveryDate,
} from '@/lib/quote-validation';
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
  const headerLocale = detectRequestLocale({
    queryLang: req.nextUrl.searchParams.get('lang'),
    acceptLanguage: req.headers.get('accept-language'),
  });

  if (!verifySameOriginRequest(req)) {
    return NextResponse.json(resolveApiError('INVALID_ORIGIN', headerLocale), {
      status: 403,
      headers: NO_STORE_HEADERS,
    });
  }
  const contentType = req.headers.get('content-type')?.toLowerCase() || '';
  if (!contentType.includes('application/json')) {
    return NextResponse.json(resolveApiError('BAD_CONTENT_TYPE', headerLocale), {
      status: 415,
      headers: NO_STORE_HEADERS,
    });
  }

  const clientKey = extractClientKey(req);
  if (!checkRateLimit('quotes:post', clientKey, 15, 5 * 60 * 1000)) {
    return NextResponse.json(resolveApiError('RATE_LIMITED', headerLocale), {
      status: 429,
      headers: NO_STORE_HEADERS,
    });
  }

  let body: Record<string, unknown>;
  try {
    const rawText = await req.text();
    if (rawText.length > 32768) {
      return NextResponse.json(resolveApiError('PAYLOAD_TOO_LARGE', headerLocale), {
        status: 413,
        headers: NO_STORE_HEADERS,
      });
    }
    const parsed = JSON.parse(rawText);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return NextResponse.json(resolveApiError('INVALID_JSON', headerLocale), {
        status: 400,
        headers: NO_STORE_HEADERS,
      });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(resolveApiError('INVALID_JSON', headerLocale), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }

  const locale = detectRequestLocale({
    bodyLocale: body.locale,
    queryLang: req.nextUrl.searchParams.get('lang'),
    acceptLanguage: req.headers.get('accept-language'),
  });

  // Spam honeypot field
  if (typeof body.websiteUrl === 'string' && body.websiteUrl.trim().length > 0) {
    return NextResponse.json(resolveApiError('INVALID_JSON', locale), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }

  const customerName = asOptionalString(body.customerName, 120);
  const rawPhone = normalizeDigits(asOptionalString(body.phone, 32));
  const phoneCheck = normalizeAndValidatePhone(rawPhone);
  const email = asOptionalString(body.email, 120);
  const deliveryCity = asOptionalString(body.deliveryCity, 80);
  const expectedDate = normalizeDigits(asOptionalString(body.expectedDate, 32));
  const deliveryWindow = asOptionalString(body.deliveryWindow, 40);
  const rawType = asOptionalString(body.customerType, 40);
  const customerType = ALLOWED_CUSTOMER_TYPES.has(rawType) ? rawType : 'contractor';
  const idempotencyKey = asOptionalString(body.idempotencyKey, 80);

  if (customerName.length < 2) {
    return NextResponse.json(resolveApiError('INVALID_NAME', locale, { field: 'customerName' }), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }
  if (!phoneCheck.valid) {
    return NextResponse.json(resolveApiError('INVALID_PHONE', locale, { field: 'phone' }), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(resolveApiError('INVALID_EMAIL', locale, { field: 'email' }), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }
  if (deliveryCity.length < 2) {
    return NextResponse.json(resolveApiError('INVALID_CITY', locale, { field: 'deliveryCity' }), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }
  if (!validateDeliveryDate(expectedDate, deliveryWindow)) {
    return NextResponse.json(
      resolveApiError('INVALID_DELIVERY_DATE', locale, { field: 'expectedDate' }),
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawItems: unknown[] = Array.isArray(body.items) ? body.items : [];
  if (rawItems.length === 0 || rawItems.length > 40) {
    return NextResponse.json(resolveApiError('EMPTY_ITEMS', locale, { field: 'items' }), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }

  const catalog = getVariantMap();
  const mergedItems = new Map<string, QuoteItemInput>();
  for (const raw of rawItems) {
    if (typeof raw !== 'object' || raw === null) continue;
    const obj = raw as Record<string, unknown>;
    const sku = asOptionalString(obj.sku, 40).toUpperCase();
    const qty = parseNormalizedInt(obj.quantity);
    const canonical = catalog.get(sku);
    if (!canonical || !Number.isInteger(qty) || qty < 1 || qty > 1_000_000) {
      return NextResponse.json(
        resolveApiError('INVALID_SKU', locale, {
          field: 'items',
          detailAr: sku || 'غير محدد',
          detailEn: sku || 'missing',
        }),
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const existing = mergedItems.get(sku);
    if (existing) {
      existing.quantity = Math.min(1_000_000, existing.quantity + qty);
    } else {
      mergedItems.set(sku, { ...canonical, quantity: qty });
    }
  }
  const items = Array.from(mergedItems.values());

  if (items.length === 0) {
    return NextResponse.json(resolveApiError('EMPTY_ITEMS', locale, { field: 'items' }), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }

  try {
    const { record, deduplicated } = createQuoteRequestIdempotent({
      customerName,
      companyName: asOptionalString(body.companyName, 140),
      customerType,
      phone: rawPhone,
      email,
      projectName: asOptionalString(body.projectName, 140),
      projectLocation: asOptionalString(body.projectLocation, 160),
      deliveryCity,
      expectedDate,
      deliveryWindow,
      notes: asOptionalString(body.notes, 1000),
      idempotencyKey,
      items,
    });

    let notificationStatus = record.notification_status ?? 'portal_only';
    if (!deduplicated) {
      notificationStatus = await notifyNewQuote(record);
      if (notificationStatus !== 'portal_only') {
        updateQuoteNotificationStatus(record.id, notificationStatus);
      }
    }

    return NextResponse.json(
      {
        ok: true,
        deduplicated,
        referenceId: record.id,
        status: record.status,
        createdAt: record.created_at,
        storedInDb: true,
        notificationStatus,
      },
      { status: deduplicated ? 200 : 201, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(resolveApiError('SERVER_ERROR', locale), {
      status: 500,
      headers: NO_STORE_HEADERS,
    });
  }
}

export async function GET(req: NextRequest) {
  const locale = detectRequestLocale({
    queryLang: req.nextUrl.searchParams.get('lang'),
    acceptLanguage: req.headers.get('accept-language'),
  });

  const normalizedRef = normalizeDigits(req.nextUrl.searchParams.get('ref')?.trim() || '').toUpperCase();
  const tailDigits = normalizeDigits(req.nextUrl.searchParams.get('tail')?.trim() || '').replace(/\D/g, '');
  const clientKey = extractClientKey(req);

  if (!checkRateLimit('quotes:get', `${clientKey}:${normalizedRef.slice(0, 32)}`, 12, 5 * 60 * 1000)) {
    return NextResponse.json(resolveApiError('RATE_LIMITED', locale), {
      status: 429,
      headers: NO_STORE_HEADERS,
    });
  }

  if (!/^ADQ-\d{8}-[0-9A-F]{4,16}$/.test(normalizedRef) || !/^\d{4}$/.test(tailDigits)) {
    return NextResponse.json(resolveApiError('INVALID_LOOKUP', locale), {
      status: 400,
      headers: NO_STORE_HEADERS,
    });
  }

  try {
    const rec = getQuoteByRef(normalizedRef);
    const storedTail = rec
      ? (rec.phone_normalized || rec.phone).replace(/\D/g, '').slice(-4)
      : '';
    if (!rec || storedTail.length !== 4 || !constantTimeEqual(storedTail, tailDigits)) {
      return NextResponse.json(resolveApiError('NOT_FOUND', locale), {
        status: 404,
        headers: NO_STORE_HEADERS,
      });
    }

    return NextResponse.json(
      {
        ok: true,
        quote: {
          id: rec.id,
          status: rec.status,
          deliveryCity: rec.delivery_city,
          expectedDate: rec.expected_date,
          deliveryWindow: rec.delivery_window,
          createdAt: rec.created_at,
          items: safeParseItems(rec.items_json),
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(resolveApiError('SERVER_ERROR', locale), {
      status: 500,
      headers: NO_STORE_HEADERS,
    });
  }
}
