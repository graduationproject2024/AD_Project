export type QuoteLocale = 'ar' | 'en';

export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  tail: string;
}

export const DELIVERY_WINDOWS = [
  {
    id: 'urgent_48h',
    labelAr: 'عاجل خلال 48 ساعة',
    labelEn: 'Urgent (within 48 hours)',
  },
  {
    id: 'within_1_week',
    labelAr: 'خلال أسبوع واحد',
    labelEn: 'Within 1 week',
  },
  {
    id: 'within_2_4_weeks',
    labelAr: 'خلال 2–4 أسابيع',
    labelEn: 'Within 2–4 weeks',
  },
  {
    id: 'scheduled_date',
    labelAr: 'تحديد تاريخ محدد',
    labelEn: 'Specific scheduled date',
  },
] as const;

export type DeliveryWindowId = (typeof DELIVERY_WINDOWS)[number]['id'];

const ALLOWED_DELIVERY_WINDOWS = new Set<string>(DELIVERY_WINDOWS.map((w) => w.id));

/**
 * Converts Arabic-Indic (٠-٩) and Extended Arabic-Indic / Persian (۰-۹) digits to ASCII 0-9.
 */
export function normalizeDigits(raw: string): string {
  const input = typeof raw === 'string' ? raw : String(raw ?? '');
  return input.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 0x0660 && code <= 0x0669) {
      return String.fromCharCode(code - 0x0660 + 48);
    }
    return String.fromCharCode(code - 0x06f0 + 48);
  });
}

/**
 * Parses integer quantities safely after converting Arabic-Indic/Persian numerals and stripping grouping commas.
 */
export function parseNormalizedInt(raw: unknown): number {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) ? raw : NaN;
  }
  if (typeof raw !== 'string') return NaN;
  const cleaned = normalizeDigits(raw).replace(/[\s,\u066C]/g, '').trim();
  if (!/^\d+$/.test(cleaned)) return NaN;
  const parsed = Number(cleaned);
  return Number.isSafeInteger(parsed) ? parsed : NaN;
}

/**
 * Normalizes and strictly validates Saudi mobile, Saudi landline (011/012/013/014/016/017),
 * Saudi unified/toll-free (9200/800), and non-Saudi E.164 international phone numbers.
 */
export function normalizeAndValidatePhone(raw: string): PhoneValidationResult {
  const ascii = normalizeDigits(raw ?? '');
  let clean = ascii.replace(/[\s\-().\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');
  if (!clean) {
    return { valid: false, normalized: '', tail: '' };
  }

  if (clean.startsWith('00')) {
    clean = `+${clean.slice(2)}`;
  }

  // Collapse accidental Saudi trunk zero after country code (e.g. +96605... or 966014...)
  clean = clean.replace(/^(?:\+?966|966)0([15]\d+)$/, '+966$1');

  let normalized = '';

  const mobileMatch = clean.match(/^(?:\+?966|0)(5\d{8})$/);
  if (mobileMatch) {
    normalized = `+966${mobileMatch[1]}`;
  } else {
    const landlineMatch = clean.match(/^(?:\+?966|0)(1[123467]\d{7})$/);
    if (landlineMatch) {
      normalized = `+966${landlineMatch[1]}`;
    } else if (/^(?:9200\d{5}|800\d{7})$/.test(clean)) {
      normalized = clean;
    } else if (/^\+(?!966)[1-9]\d{7,14}$/.test(clean)) {
      normalized = clean;
    }
  }

  if (!normalized) {
    return { valid: false, normalized: '', tail: '' };
  }

  const tail = normalized.replace(/\D/g, '').slice(-4);
  return { valid: true, normalized, tail };
}

/**
 * Returns today's calendar date in Asia/Riyadh formatted as YYYY-MM-DD.
 */
export function getTodayRiyadhIso(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Validates optional delivery window and expected YYYY-MM-DD delivery date (>= today in Asia/Riyadh).
 */
export function validateDeliveryDate(expectedDate: string, deliveryWindow?: string): boolean {
  const cleanWindow = String(deliveryWindow ?? '').trim();
  if (cleanWindow && !ALLOWED_DELIVERY_WINDOWS.has(cleanWindow)) {
    return false;
  }

  const cleanDate = normalizeDigits(String(expectedDate ?? '')).trim();
  if (cleanWindow === 'scheduled_date' && !cleanDate) {
    return false;
  }
  if (!cleanDate) {
    return true;
  }

  const match = cleanDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() + 1 !== month ||
    dt.getUTCDate() !== day
  ) {
    return false;
  }

  return cleanDate >= getTodayRiyadhIso();
}

export const API_ERRORS = {
  INVALID_NAME: {
    ar: 'يرجى إدخال اسم العميل أو جهة الطلب (حرفان على الأقل).',
    en: 'Customer name must be at least 2 characters.',
  },
  INVALID_PHONE: {
    ar: 'يرجى إدخال رقم جوال أو هاتف سعودي صحيح (مثل 05XXXXXXXX أو 014XXXXXXX) أو رقم دولي بصيغة +.',
    en: 'Enter a valid Saudi mobile (05XXXXXXXX / +9665XXXXXXXX), landline (011–017), or international E.164 phone.',
  },
  INVALID_EMAIL: {
    ar: 'صيغة البريد الإلكتروني غير صحيحة.',
    en: 'Invalid email address format.',
  },
  INVALID_CITY: {
    ar: 'يرجى تحديد مدينة أو منطقة التوصيل.',
    en: 'Delivery city or region is required.',
  },
  INVALID_DELIVERY_DATE: {
    ar: 'تاريخ التوريد المتوقع غير صالح أو يسبق تاريخ اليوم.',
    en: 'Expected delivery date or window is invalid or in the past.',
  },
  EMPTY_ITEMS: {
    ar: 'يرجى اختيار منتج واحد على الأقل (بحد أقصى 40 صنفاً في الطلب الواحد).',
    en: 'Select between 1 and 40 product items.',
  },
  INVALID_SKU: {
    ar: 'رمز المنتج أو الكمية المطلوبة غير صالح (يجب أن تكون الكمية عدداً صحيحاً من 1 فأكثر).',
    en: 'Invalid product SKU or quantity (integer >= 1 required).',
  },
  INVALID_ORIGIN: {
    ar: 'تعذر التحقق من مصدر الطلب الأمني. يرجى إعادة المحاولة من نفس الموقع.',
    en: 'Invalid request origin.',
  },
  RATE_LIMITED: {
    ar: 'تم تجاوز الحد المسموح من المحاولات مؤقتاً. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً.',
    en: 'Too many requests. Please wait a few minutes and try again.',
  },
  INVALID_LOOKUP: {
    ar: 'يرجى إدخال رقم مرجعي صحيح (ADQ-YYYYMMDD-...) وآخر 4 أرقام من رقم الجوال.',
    en: 'Valid Reference ID and exact 4-digit phone tail are required.',
  },
  NOT_FOUND: {
    ar: 'لم يتم العثور على طلب تسعير مطابق للبيانات المدخلة.',
    en: 'Quotation request not found.',
  },
  UNAUTHORIZED: {
    ar: 'رمز الدخول الإداري غير صحيح أو غير مرفق.',
    en: 'Unauthorized admin access.',
  },
  UNCONFIGURED: {
    ar: 'بوابة الإدارة غير مفعّلة على الخادم حالياً.',
    en: 'Admin access is not configured on the server.',
  },
  PAYLOAD_TOO_LARGE: {
    ar: 'حجم بيانات الطلب يتجاوز الحد المسموح.',
    en: 'Request payload too large.',
  },
  BAD_CONTENT_TYPE: {
    ar: 'صيغة الطلب غير مدعومة (يجب إرسال البيانات بصيغة JSON).',
    en: 'Content-Type must be application/json.',
  },
  INVALID_JSON: {
    ar: 'تنسيق بيانات الطلب غير صالح.',
    en: 'Malformed or invalid JSON request body.',
  },
  INVALID_STATUS: {
    ar: 'معرّف الطلب أو الحالة المختارة غير صالحة.',
    en: 'Valid quotation id and status are required.',
  },
  SERVER_ERROR: {
    ar: 'تعذر إتمام العملية على الخادم حالياً. يرجى المحاولة لاحقاً أو التواصل عبر واتساب.',
    en: 'Unable to process quotation request at this time.',
  },
} as const;

export type ApiErrorCode = keyof typeof API_ERRORS;

export interface ApiErrorPayload {
  ok: false;
  code: ApiErrorCode;
  field?: string;
  error: string;
  errorAr: string;
  errorEn: string;
}

export function detectRequestLocale(opts: {
  bodyLocale?: unknown;
  queryLang?: string | null;
  acceptLanguage?: string | null;
}): QuoteLocale {
  if (typeof opts.bodyLocale === 'string') {
    const lower = opts.bodyLocale.trim().toLowerCase();
    if (lower.startsWith('en')) return 'en';
    if (lower.startsWith('ar')) return 'ar';
  }
  if (typeof opts.queryLang === 'string' && opts.queryLang.trim()) {
    const lower = opts.queryLang.trim().toLowerCase();
    if (lower.startsWith('en')) return 'en';
    if (lower.startsWith('ar')) return 'ar';
  }
  if (typeof opts.acceptLanguage === 'string' && opts.acceptLanguage.trim()) {
    const first = opts.acceptLanguage.split(',')[0]?.trim().toLowerCase() ?? '';
    if (first.startsWith('en')) return 'en';
    if (first.startsWith('ar')) return 'ar';
  }
  return 'ar';
}

export function resolveApiError(
  code: ApiErrorCode,
  locale: QuoteLocale | string = 'ar',
  extra?: { field?: string; detailAr?: string; detailEn?: string }
): ApiErrorPayload {
  const entry = API_ERRORS[code] ?? API_ERRORS.SERVER_ERROR;
  const resolvedLocale: QuoteLocale = String(locale).toLowerCase().startsWith('en') ? 'en' : 'ar';
  const errorAr = extra?.detailAr ? `${entry.ar} (${extra.detailAr})` : entry.ar;
  const errorEn = extra?.detailEn ? `${entry.en} (${extra.detailEn})` : entry.en;
  return {
    ok: false,
    code,
    ...(extra?.field ? { field: extra.field } : {}),
    error: resolvedLocale === 'en' ? errorEn : errorAr,
    errorAr,
    errorEn,
  };
}
