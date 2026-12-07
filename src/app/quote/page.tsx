'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Trash2,
  Plus,
  Search,
  MessageSquare,
  Mail,
  Calculator,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, getVariantBySku } from '@/data/products';
import { COMPANY_INFO } from '@/data/company';
import {
  DELIVERY_WINDOWS,
  getTodayRiyadhIso,
  normalizeAndValidatePhone,
  normalizeDigits,
  parseNormalizedInt,
  resolveApiError,
  validateDeliveryDate,
  type DeliveryWindowId,
} from '@/lib/quote-validation';

interface QuoteDraftLine {
  key: string;
  familySlug: string;
  sku: string;
  qtyDraft: string;
}

interface LookupQuoteResult {
  id: string;
  status: string;
  deliveryCity: string;
  expectedDate?: string;
  deliveryWindow?: string;
  createdAt: string;
  items: { sku: string; nameAr: string; nameEn: string; sizeLabel: string; quantity: number }[];
}

function makeClientKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `adq-web-${crypto.randomUUID()}`;
  }
  return `adq-web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function makeLineKey(): string {
  return `line-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultLineItem(preferSku?: string | null): QuoteDraftLine {
  if (preferSku) {
    const found = getVariantBySku(preferSku.toUpperCase());
    if (found) {
      return {
        key: makeLineKey(),
        familySlug: found.family.slug,
        sku: found.variant.sku,
        qtyDraft: '1000',
      };
    }
  }
  const fam = PRODUCT_FAMILIES[0];
  const preferredVariant = fam.variants.find((v) => v.widthCm === 20) || fam.variants[0];
  return {
    key: makeLineKey(),
    familySlug: fam.slug,
    sku: preferredVariant.sku,
    qtyDraft: '1000',
  };
}

export default function QuotePage() {
  const { locale, hydrated, basket, removeFromBasket, updateBasketQty, clearBasket } = useApp();
  const isAr = locale === 'ar';

  const [draftLines, setDraftLines] = useState<QuoteDraftLine[]>([]);
  const seededRef = useRef(false);

  const [deliveryWindow, setDeliveryWindow] = useState<DeliveryWindowId>('within_1_week');
  const todayIso = useMemo(() => getTodayRiyadhIso(), []);
  const [schedYear, setSchedYear] = useState(() => todayIso.slice(0, 4));
  const [schedMonth, setSchedMonth] = useState(() => todayIso.slice(5, 7));
  const [schedDay, setSchedDay] = useState(() => todayIso.slice(8, 10));

  const [showEstimator, setShowEstimator] = useState(false);
  const [wallLen, setWallLen] = useState('12');
  const [wallHeight, setWallHeight] = useState('3.2');

  const [form, setForm] = useState({
    customerName: '',
    companyName: '',
    customerType: 'contractor',
    phone: '',
    email: '',
    deliveryCity: 'المدينة المنورة',
    projectName: '',
    projectLocation: '',
    notes: '',
    websiteUrl: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(makeClientKey());
  const successCardRef = useRef<HTMLDivElement | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    referenceId: string;
    notificationStatus: string;
    summaryText: string;
  } | null>(null);

  useEffect(() => {
    if (successInfo) {
      successCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [successInfo]);

  const [lookupRef, setLookupRef] = useState('');
  const [lookupTail, setLookupTail] = useState('');
  const [lookupResult, setLookupResult] = useState<LookupQuoteResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);

  // Sync draft lines cleanly once context hydrates from localStorage + optional ?sku=
  useEffect(() => {
    if (!hydrated || seededRef.current) return;
    seededRef.current = true;
    const urlSku =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('sku') : null;

    if (basket.length > 0) {
      const fromBasket: QuoteDraftLine[] = basket.map((b) => ({
        key: makeLineKey(),
        familySlug: b.familySlug,
        sku: b.sku,
        qtyDraft: String(b.quantity),
      }));
      if (urlSku) {
        const extra = getVariantBySku(urlSku.toUpperCase());
        if (extra && !fromBasket.some((l) => l.sku === extra.variant.sku)) {
          fromBasket.push({
            key: makeLineKey(),
            familySlug: extra.family.slug,
            sku: extra.variant.sku,
            qtyDraft: '1000',
          });
        }
      }
      setDraftLines(fromBasket);
    } else {
      setDraftLines([defaultLineItem(urlSku)]);
    }
  }, [hydrated, basket]);

  // Also capture new additions added while QuoteBasketDrawer was toggled open
  useEffect(() => {
    if (!seededRef.current || basket.length === 0) return;
    setDraftLines((prev) => {
      const next = [...prev];
      let changed = false;
      for (const b of basket) {
        const existingIdx = next.findIndex((l) => l.sku === b.sku);
        if (existingIdx === -1) {
          next.push({
            key: makeLineKey(),
            familySlug: b.familySlug,
            sku: b.sku,
            qtyDraft: String(b.quantity),
          });
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [basket]);

  const scheduledDateIso =
    deliveryWindow === 'scheduled_date' ? `${schedYear}-${schedMonth}-${schedDay}` : '';

  const yearOptions = useMemo(() => {
    const baseYear = Number(todayIso.slice(0, 4));
    return [String(baseYear), String(baseYear + 1), String(baseYear + 2)];
  }, [todayIso]);

  const monthNamesAr = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
  ];
  const monthNamesEn = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  const daysInMonth = useMemo(() => {
    const y = Number(schedYear);
    const m = Number(schedMonth);
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Array.from({ length: count }, (_, i) => String(i + 1).padStart(2, '0'));
  }, [schedYear, schedMonth]);

  useEffect(() => {
    if (Number(schedDay) > daysInMonth.length) {
      setSchedDay(daysInMonth[daysInMonth.length - 1]);
    }
  }, [daysInMonth, schedDay]);

  const handleFamilySelect = (lineKey: string, nextFamilySlug: string) => {
    const fam = PRODUCT_FAMILIES.find((f) => f.slug === nextFamilySlug) || PRODUCT_FAMILIES[0];
    const firstVar = fam.variants[0];
    const current = draftLines.find((l) => l.key === lineKey);
    const nextLines = draftLines.map((line) =>
      line.key === lineKey ? { ...line, familySlug: fam.slug, sku: firstVar.sku } : line
    );
    if (current && current.sku !== firstVar.sku && !nextLines.some((l) => l.sku === current.sku)) {
      removeFromBasket(current.sku);
    }
    setDraftLines(nextLines);
  };

  const handleSkuSelect = (lineKey: string, nextSku: string) => {
    const current = draftLines.find((l) => l.key === lineKey);
    const nextLines = draftLines.map((line) =>
      line.key === lineKey ? { ...line, sku: nextSku } : line
    );
    if (current && current.sku !== nextSku && !nextLines.some((l) => l.sku === current.sku)) {
      removeFromBasket(current.sku);
    }
    setDraftLines(nextLines);
  };

  const handleQtyChange = (lineKey: string, rawVal: string, sku: string) => {
    const normalized = normalizeDigits(rawVal);
    setDraftLines((prev) =>
      prev.map((line) => (line.key === lineKey ? { ...line, qtyDraft: normalized } : line))
    );
    const parsed = parseNormalizedInt(normalized);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 1_000_000) {
      updateBasketQty(sku, parsed);
    }
  };

  const handleQtyBlur = (lineKey: string, sku: string) => {
    setDraftLines((prev) =>
      prev.map((line) => {
        if (line.key !== lineKey) return line;
        const parsed = parseNormalizedInt(line.qtyDraft);
        const clamped = Number.isInteger(parsed) && parsed >= 1 ? Math.min(1_000_000, parsed) : 1;
        updateBasketQty(sku, clamped);
        return { ...line, qtyDraft: String(clamped) };
      })
    );
  };

  const handleAddLine = () => {
    const unusedFamily =
      PRODUCT_FAMILIES.find((f) => !draftLines.some((l) => l.familySlug === f.slug)) ||
      PRODUCT_FAMILIES[0];
    const variant = unusedFamily.variants[0];
    setDraftLines((prev) => [
      ...prev,
      { key: makeLineKey(), familySlug: unusedFamily.slug, sku: variant.sku, qtyDraft: '500' },
    ]);
  };

  const handleRemoveLine = (line: QuoteDraftLine) => {
    removeFromBasket(line.sku);
    setDraftLines((prev) => prev.filter((l) => l.key !== line.key));
  };

  const estimatedWallBlocks = Math.ceil(
    (parseFloat(normalizeDigits(wallLen)) || 0) *
      (parseFloat(normalizeDigits(wallHeight)) || 0) *
      12.5 *
      1.05
  );

  const resolvedOrderSummary = useMemo(() => {
    return draftLines
      .map((line) => {
        const info = getVariantBySku(line.sku);
        if (!info) return null;
        const qty = parseNormalizedInt(line.qtyDraft);
        return {
          ...line,
          family: info.family,
          variant: info.variant,
          quantity: Number.isInteger(qty) && qty >= 1 ? qty : 0,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [draftLines]);

  const totalSelectedBlocks = resolvedOrderSummary.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setErrorMsg(null);

    if (resolvedOrderSummary.length === 0) {
      setErrorMsg(resolveApiError('EMPTY_ITEMS', locale).error);
      return;
    }

    const invalidItem = resolvedOrderSummary.find((it) => it.quantity < 1 || it.quantity > 1_000_000);
    if (invalidItem) {
      setErrorMsg(
        resolveApiError('INVALID_SKU', locale, {
          detailAr: invalidItem.sku,
          detailEn: invalidItem.sku,
        }).error
      );
      return;
    }

    if (form.customerName.trim().length < 2) {
      setErrorMsg(resolveApiError('INVALID_NAME', locale).error);
      return;
    }

    const phoneResult = normalizeAndValidatePhone(form.phone);
    if (!phoneResult.valid) {
      setErrorMsg(resolveApiError('INVALID_PHONE', locale).error);
      return;
    }

    if (form.deliveryCity.trim().length < 2) {
      setErrorMsg(resolveApiError('INVALID_CITY', locale).error);
      return;
    }

    if (!validateDeliveryDate(scheduledDateIso, deliveryWindow)) {
      setErrorMsg(resolveApiError('INVALID_DELIVERY_DATE', locale).error);
      return;
    }

    // Consolidate duplicate SKUs in case user selected the same SKU in two rows
    const consolidatedMap = new Map<
      string,
      { sku: string; nameAr: string; nameEn: string; sizeLabel: string; quantity: number }
    >();
    for (const item of resolvedOrderSummary) {
      const existing = consolidatedMap.get(item.sku);
      if (existing) {
        existing.quantity = Math.min(1_000_000, existing.quantity + item.quantity);
      } else {
        consolidatedMap.set(item.sku, {
          sku: item.sku,
          nameAr: item.family.nameAr,
          nameEn: item.family.nameEn,
          sizeLabel: item.variant.sizeLabel,
          quantity: item.quantity,
        });
      }
    }
    const itemsPayload = Array.from(consolidatedMap.values());

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          idempotencyKey: idempotencyKeyRef.current,
          customerName: form.customerName.trim(),
          companyName: form.companyName.trim(),
          customerType: form.customerType,
          phone: phoneResult.normalized,
          email: form.email.trim(),
          deliveryCity: form.deliveryCity.trim(),
          projectName: form.projectName.trim(),
          projectLocation: form.projectLocation.trim(),
          deliveryWindow,
          expectedDate: scheduledDateIso,
          notes: form.notes.trim(),
          websiteUrl: form.websiteUrl,
          items: itemsPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(
          (isAr ? data.errorAr : data.errorEn) ||
            data.error ||
            resolveApiError('SERVER_ERROR', locale).error
        );
      } else {
        const itemsSummaryLines = itemsPayload
          .map(
            (i) =>
              `- ${isAr ? i.nameAr : i.nameEn} (${i.sizeLabel} | ${i.sku}): ${i.quantity.toLocaleString('en-US')}`
          )
          .join('\n');
        const summaryText = isAr
          ? `السلام عليكم، أرسلت طلب عرض سعر رسمي برقم مرجعي: ${data.referenceId}\nمدينة التوصيل: ${form.deliveryCity}\nالأصناف:\n${itemsSummaryLines}`
          : `Hello, I submitted quote request ${data.referenceId}\nCity: ${form.deliveryCity}\nItems:\n${itemsSummaryLines}`;

        setSuccessInfo({
          referenceId: data.referenceId,
          notificationStatus: data.notificationStatus ?? 'portal_only',
          summaryText,
        });
        clearBasket();
        idempotencyKeyRef.current = makeClientKey();
      }
    } catch {
      setErrorMsg(resolveApiError('SERVER_ERROR', locale).error);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    setLookupBusy(true);
    try {
      const cleanRef = normalizeDigits(lookupRef).trim().toUpperCase();
      const cleanTail = normalizeDigits(lookupTail).trim();
      const res = await fetch(
        `/api/quotes?ref=${encodeURIComponent(cleanRef)}&tail=${encodeURIComponent(cleanTail)}&lang=${locale}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLookupError(
          (isAr ? data.errorAr : data.errorEn) ||
            data.error ||
            resolveApiError('NOT_FOUND', locale).error
        );
      } else {
        setLookupResult(data.quote);
      }
    } catch {
      setLookupError(resolveApiError('SERVER_ERROR', locale).error);
    } finally {
      setLookupBusy(false);
    }
  };

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-24">
      {/* Daylight Architectural Masthead (Zero Dark Slab Banner per CF-011) */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl font-bold text-[#1C1E22] sm:text-4xl">
              {isAr ? 'طلب عرض سعر للمشاريع' : 'Request an Official Project Quotation'}
            </h1>
            <p className="mt-3 text-base text-[#52565E]">
              {isAr
                ? 'حدّد أصناف البلوك والكميات وموعد التوريد مباشرة في خطوات واضحة للحصول على رقم مرجعي فوري من فريق مبيعات مصنع أنس الدهلوي.'
                : 'Select block specifications, quantities, and delivery timing below to receive an immediate factory tracking reference from our sales engineering team.'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Main Unified 3-Step Workbench */}
        <div className="lg:col-span-8 min-w-0">
          {successInfo ? (
            <div
              ref={successCardRef}
              data-quote-alert="success"
              className="border border-[#1E6B43] bg-[#FFFFFF] p-6 sm:p-10 space-y-6"
            >
              <div className="flex items-start gap-4 border-b border-[#CFCAC0] pb-6">
                <CheckCircle2 className="h-7 w-7 shrink-0 text-[#1E6B43]" aria-hidden="true" />
                <div>
                  <h2 className="text-2xl font-bold text-[#1C1E22]">
                    {isAr ? 'تم تسجيل طلب التسعير بنجاح' : 'Quotation Request Recorded'}
                  </h2>
                  <p className="mt-2 text-sm text-[#52565E]">
                    {successInfo.notificationStatus === 'email_dispatched'
                      ? isAr
                        ? 'تم حفظ الطلب في قاعدة بيانات المصنع وإرسال إشعار فوري لفريق المبيعات.'
                        : 'Saved in the factory ledger and dispatched directly to sales engineering.'
                      : isAr
                        ? 'تم حفظ طلبك رسمياً في سجل طلبات المصنع للمراجعة والتسعير. يمكنك أيضاً إرسال نسخة فورية بالرقم المرجعي عبر واتساب لتسريع الاعتماد.'
                        : 'Your request is saved in the official factory order portal for sales review. For expedited coordination, send your reference directly via sales WhatsApp below.'}
                  </p>
                </div>
              </div>

              <div className="bg-[#F6F4EF] border border-[#CFCAC0] p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#5A5E66]">
                    {isAr ? 'الرقم المرجعي للطلب:' : 'Tracking Reference ID:'}
                  </div>
                  <div className="mt-1 text-2xl font-bold text-[#1C1E22] font-mono-spec" dir="ltr">
                    {successInfo.referenceId}
                  </div>
                </div>
                <span className="inline-flex items-center rounded-[2px] border border-[#1E6B43] bg-[#E6F2EB] px-3 py-1.5 text-xs font-semibold text-[#1E6B43]">
                  {isAr ? 'محفوظ في السجل الرسمي' : 'Stored in Factory Ledger'}
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/${COMPANY_INFO.whatsappDigits}?text=${encodeURIComponent(successInfo.summaryText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>{isAr ? 'إرسال نسخة عبر واتساب المبيعات' : 'Send Copy via Sales WhatsApp'}</span>
                </a>
                <a
                  href={`mailto:${COMPANY_INFO.emailPrimary}?subject=${encodeURIComponent(`Quote ${successInfo.referenceId}`)}&body=${encodeURIComponent(successInfo.summaryText)}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-[#383B40] bg-white px-5 text-sm font-semibold text-[#1C1E22] hover:bg-[#EFECE6]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{isAr ? 'إرسال بالبريد الإلكتروني' : 'Email Copy'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSuccessInfo(null);
                    setDraftLines([defaultLineItem(null)]);
                    setErrorMsg(null);
                    idempotencyKeyRef.current = makeClientKey();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#CFCAC0] px-5 text-sm font-medium text-[#1C1E22] hover:bg-[#EFECE6] cursor-pointer"
                >
                  {isAr ? 'إنشاء طلب جديد' : 'Submit Another Quote'}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white border border-[#CFCAC0] divide-y divide-[#CFCAC0]"
            >
              {errorMsg && (
                <div
                  role="alert"
                  data-quote-alert="true"
                  className="flex items-start gap-3 border-b border-[#B42318] bg-[#FCECEB] p-4 text-sm font-semibold text-[#B42318]"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* STEP 1: Products & Quantities */}
              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#A8360E]">
                      {isAr ? 'الخطوة 1 من 3' : 'Step 1 of 3'}
                    </span>
                    <h2 className="mt-0.5 text-xl font-bold text-[#1C1E22]">
                      {isAr ? 'الأصناف والمقاسات المطلوبة' : 'Products, Sizes & Quantities'}
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#52565E]">
                    <span>
                      {isAr ? 'الإجمالي:' : 'Total:'}{' '}
                      <strong className="font-mono-spec text-[#1C1E22]" dir="ltr">
                        {totalSelectedBlocks.toLocaleString('en-US')}
                      </strong>{' '}
                      {isAr ? 'بلوك' : 'blocks'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowEstimator((v) => !v)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#CFCAC0] bg-[#F6F4EF] px-3 text-xs font-semibold text-[#1C1E22] hover:border-[#383B40] cursor-pointer"
                    >
                      <Calculator className="h-3.5 w-3.5 text-[#A8360E]" aria-hidden="true" />
                      <span>{isAr ? 'حاسبة الجدار (م²)' : 'Wall Calculator'}</span>
                    </button>
                  </div>
                </div>

                {showEstimator && (
                  <div className="bg-[#EFECE6] border border-[#CFCAC0] p-4 grid gap-3 sm:grid-cols-3 items-end text-xs">
                    <label className="block">
                      <span className="font-medium text-[#52565E]">
                        {isAr ? 'طول الجدار (متر)' : 'Wall Length (m)'}
                      </span>
                      <input
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={wallLen}
                        onChange={(e) => setWallLen(normalizeDigits(e.target.value))}
                        className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2.5 font-mono-spec"
                      />
                    </label>
                    <label className="block">
                      <span className="font-medium text-[#52565E]">
                        {isAr ? 'ارتفاع الجدار (متر)' : 'Wall Height (m)'}
                      </span>
                      <input
                        type="text"
                        inputMode="decimal"
                        dir="ltr"
                        value={wallHeight}
                        onChange={(e) => setWallHeight(normalizeDigits(e.target.value))}
                        className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2.5 font-mono-spec"
                      />
                    </label>
                    <div className="min-h-[44px] bg-white border border-[#CFCAC0] px-3 py-2 flex items-center justify-between">
                      <span className="text-[#52565E]">{isAr ? 'المقدر (+5%):' : 'Estimate (+5%):'}</span>
                      <strong className="font-mono-spec text-sm text-[#A8360E]" dir="ltr">
                        {estimatedWallBlocks.toLocaleString('en-US')}
                      </strong>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {draftLines.map((line, index) => {
                    const family =
                      PRODUCT_FAMILIES.find((f) => f.slug === line.familySlug) || PRODUCT_FAMILIES[0];
                    return (
                      <div
                        key={line.key}
                        className="bg-[#F6F4EF] border border-[#CFCAC0] p-4 grid grid-cols-1 gap-3 sm:grid-cols-12 items-end"
                      >
                        <div className="sm:col-span-5 min-w-0">
                          <label
                            htmlFor={`quote-fam-${line.key}`}
                            className="block text-xs font-semibold text-[#52565E]"
                          >
                            {isAr ? `الصنف ${index + 1}` : `Product ${index + 1}`}
                          </label>
                          <select
                            id={`quote-fam-${line.key}`}
                            value={line.familySlug}
                            onChange={(e) => handleFamilySelect(line.key, e.target.value)}
                            className="mt-1 w-full min-w-0 max-w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2.5 text-sm text-[#1C1E22]"
                          >
                            {PRODUCT_FAMILIES.map((f) => (
                              <option key={f.id} value={f.slug}>
                                {isAr ? f.nameAr : f.nameEn}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3 min-w-0">
                          <label
                            htmlFor={`quote-sku-${line.key}`}
                            className="block text-xs font-semibold text-[#52565E]"
                          >
                            {isAr ? 'المقاس (سم)' : 'Size (cm)'}
                          </label>
                          <select
                            id={`quote-sku-${line.key}`}
                            value={line.sku}
                            onChange={(e) => handleSkuSelect(line.key, e.target.value)}
                            dir="ltr"
                            className="mt-1 w-full min-w-0 max-w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2.5 text-xs font-mono-spec text-[#1C1E22]"
                          >
                            {family.variants.map((v) => (
                              <option key={v.sku} value={v.sku}>
                                {v.sizeLabel} ({v.sku})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3 min-w-0">
                          <label
                            htmlFor={`quote-qty-${line.key}`}
                            className="block text-xs font-semibold text-[#52565E]"
                          >
                            {isAr ? 'الكمية (حبة)' : 'Quantity (blocks)'}
                          </label>
                          <input
                            id={`quote-qty-${line.key}`}
                            type="text"
                            inputMode="numeric"
                            dir="ltr"
                            value={line.qtyDraft}
                            onChange={(e) => handleQtyChange(line.key, e.target.value, line.sku)}
                            onBlur={() => handleQtyBlur(line.key, line.sku)}
                            placeholder="1000"
                            className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-3 text-sm font-mono-spec text-[#1C1E22]"
                          />
                        </div>

                        <div className="sm:col-span-1 flex justify-end">
                          <button
                            type="button"
                            disabled={draftLines.length <= 1}
                            onClick={() => handleRemoveLine(line)}
                            aria-label={isAr ? 'حذف هذا الصنف' : 'Remove item row'}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#CFCAC0] bg-white text-[#B42318] hover:border-[#B42318] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    disabled={draftLines.length >= 40}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[#383B40] bg-white px-4 text-xs font-semibold text-[#1C1E22] hover:bg-[#EFECE6] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{isAr ? 'إضافة صنف آخر للطلب' : 'Add Another Product Line'}</span>
                  </button>
                </div>
              </div>

              {/* STEP 2: Customer & Delivery Details */}
              <div className="p-6 sm:p-8 space-y-6">
                <div>
                  <span className="text-xs font-bold text-[#A8360E]">
                    {isAr ? 'الخطوة 2 من 3' : 'Step 2 of 3'}
                  </span>
                  <h2 className="mt-0.5 text-xl font-bold text-[#1C1E22]">
                    {isAr ? 'بيانات العميل وموعد وموقع التوريد' : 'Contact, Project & Delivery Timing'}
                  </h2>
                </div>

                {/* Honeypot */}
                <input
                  type="text"
                  name="websiteUrl"
                  value={form.websiteUrl}
                  onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'الاسم الكامل / مسؤول المشتريات *' : 'Full Name / Contact Person *'}
                    </span>
                    <input
                      type="text"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                      placeholder={isAr ? 'م. أحمد العتيبي' : 'Eng. Ahmed Al-Otaibi'}
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'اسم الشركة أو المؤسسة' : 'Company / Organization'}
                    </span>
                    <input
                      type="text"
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'نوع العميل' : 'Customer Sector'}
                    </span>
                    <select
                      value={form.customerType}
                      onChange={(e) => setForm({ ...form, customerType: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                    >
                      <option value="contractor">{isAr ? 'شركة مقاولات' : 'Contractor'}</option>
                      <option value="developer">{isAr ? 'تطوير عقاري' : 'Real Estate Developer'}</option>
                      <option value="government">{isAr ? 'مشروع حكومي / بنية تحتية' : 'Government / Infrastructure'}</option>
                      <option value="individual">{isAr ? 'بناء خاص / فرد' : 'Private Builder'}</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'رقم الجوال أو الهاتف الثابت *' : 'Mobile or Landline Phone *'}
                    </span>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm font-mono-spec focus:bg-white"
                      placeholder="05XXXXXXXX / 014XXXXXXX"
                    />
                    <span className="mt-1 block text-xs text-[#5A5E66]">
                      {isAr
                        ? 'يدعم الجوال السعودي (05X / +9665X) والهاتف الثابت (011–017) والأرقام العربية (٠-٩).'
                        : 'Accepts Saudi mobile (05X / +9665X), landline (011–017), and international E.164.'}
                    </span>
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'البريد الإلكتروني (اختياري)' : 'Email Address (Optional)'}
                    </span>
                    <input
                      type="email"
                      dir="ltr"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                      placeholder="name@company.sa"
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'مدينة التوريد *' : 'Delivery City *'}
                    </span>
                    <input
                      type="text"
                      required
                      value={form.deliveryCity}
                      onChange={(e) => setForm({ ...form, deliveryCity: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'اسم المشروع' : 'Project Name'}
                    </span>
                    <input
                      type="text"
                      value={form.projectName}
                      onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                    />
                  </label>

                  <label className="block">
                    <span className="font-semibold text-[#1C1E22]">
                      {isAr ? 'الحي أو موقع التسليم التفصيلي' : 'Site Location / District'}
                    </span>
                    <input
                      type="text"
                      value={form.projectLocation}
                      onChange={(e) => setForm({ ...form, projectLocation: e.target.value })}
                      className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm focus:bg-white"
                    />
                  </label>
                </div>

                {/* Accessible RTL-Safe Delivery Schedule Selector (RC-06) */}
                <div className="space-y-3 border-t border-[#CFCAC0]/70 pt-5">
                  <span className="block text-sm font-semibold text-[#1C1E22]">
                    {isAr ? 'توقيت التوريد المفضّل' : 'Preferred Delivery Schedule'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {DELIVERY_WINDOWS.map((win) => {
                      const active = deliveryWindow === win.id;
                      return (
                        <button
                          key={win.id}
                          type="button"
                          onClick={() => setDeliveryWindow(win.id)}
                          aria-pressed={active}
                          className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#1C1E22] bg-[#1C1E22] text-[#FFFFFF]'
                              : 'border-[#B8B3A8] bg-[#F6F4EF] text-[#1C1E22] hover:border-[#383B40]'
                          }`}
                        >
                          {isAr ? win.labelAr : win.labelEn}
                        </button>
                      );
                    })}
                  </div>

                  {deliveryWindow === 'scheduled_date' && (
                    <div className="bg-[#F6F4EF] border border-[#CFCAC0] p-4 grid grid-cols-3 gap-3 text-xs">
                      <label className="block">
                        <span className="font-medium text-[#52565E]">{isAr ? 'اليوم' : 'Day'}</span>
                        <select
                          value={schedDay}
                          onChange={(e) => setSchedDay(e.target.value)}
                          dir="ltr"
                          className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2 font-mono-spec"
                        >
                          {daysInMonth.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="font-medium text-[#52565E]">{isAr ? 'الشهر' : 'Month'}</span>
                        <select
                          value={schedMonth}
                          onChange={(e) => setSchedMonth(e.target.value)}
                          className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2"
                        >
                          {monthNamesAr.map((mName, idx) => {
                            const val = String(idx + 1).padStart(2, '0');
                            return (
                              <option key={val} value={val}>
                                {val} — {isAr ? mName : monthNamesEn[idx]}
                              </option>
                            );
                          })}
                        </select>
                      </label>
                      <label className="block">
                        <span className="font-medium text-[#52565E]">{isAr ? 'السنة' : 'Year'}</span>
                        <select
                          value={schedYear}
                          onChange={(e) => setSchedYear(e.target.value)}
                          dir="ltr"
                          className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2 font-mono-spec"
                        >
                          {yearOptions.map((y) => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  )}
                </div>

                <label className="block text-sm">
                  <span className="font-semibold text-[#1C1E22]">
                    {isAr ? 'ملاحظات هندسية أو اشتراطات تفريغ (اختياري)' : 'Site Notes / Unloading Requirements'}
                  </span>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="mt-1.5 w-full rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] p-3 text-sm focus:bg-white"
                    placeholder={
                      isAr
                        ? 'مثال: توريد على دفعات أسبوعية بشاحنات الرافعة...'
                        : 'e.g., weekly staggered crane-truck unloading schedule...'
                    }
                  />
                </label>
              </div>

              {/* STEP 3: Submit */}
              <div className="p-6 sm:p-8 bg-[#F6F4EF] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#52565E]">
                  <span>{isAr ? 'الخطوة 3 من 3:' : 'Step 3 of 3:'}</span>{' '}
                  <strong className="text-[#1C1E22]">
                    {resolvedOrderSummary.length} {isAr ? 'أصناف' : 'SKUs'} ·{' '}
                    <span className="font-mono-spec" dir="ltr">
                      {totalSelectedBlocks.toLocaleString('en-US')}
                    </span>{' '}
                    {isAr ? 'بلوك' : 'blocks'}
                  </strong>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full sm:w-auto sm:min-w-[240px] items-center justify-center rounded-[4px] bg-[#E85D24] px-8 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? isAr
                      ? 'جاري تسجيل الطلب...'
                      : 'Submitting Quote Request...'
                    : isAr
                      ? 'إرسال طلب عرض السعر الرسمي'
                      : 'Submit Official Quote Request'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Sidebar: Lookup Tracker & Direct Sales Lines */}
        <aside className="lg:col-span-4 space-y-6 min-w-0">
          <div className="bg-white border border-[#CFCAC0] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#1C1E22]">
              {isAr ? 'تتبّع حالة طلب سابق' : 'Track Existing Quotation'}
            </h2>
            <p className="text-xs text-[#52565E]">
              {isAr
                ? 'أدخل الرقم المرجعي وآخر 4 أرقام من رقم الجوال المستخدم في الطلب.'
                : 'Enter your tracking Reference ID and the last 4 digits of your phone number.'}
            </p>
            <form onSubmit={handleLookup} className="space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold text-[#52565E]">{isAr ? 'الرقم المرجعي' : 'Reference ID'}</span>
                <input
                  type="text"
                  dir="ltr"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder="ADQ-20261205-XXXXXXXXXX"
                  className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 font-mono-spec text-xs focus:bg-white"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-[#52565E]">
                  {isAr ? 'آخر 4 أرقام من الهاتف' : 'Last 4 Phone Digits'}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  maxLength={4}
                  value={lookupTail}
                  onChange={(e) => setLookupTail(normalizeDigits(e.target.value))}
                  placeholder="5477"
                  className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 font-mono-spec text-xs focus:bg-white"
                />
              </label>
              <button
                type="submit"
                disabled={lookupBusy}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#383B40] bg-[#1C1E22] px-4 text-xs font-bold text-[#F3F1EC] hover:bg-[#2B2E33] cursor-pointer"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{isAr ? 'استعلام عن الطلب' : 'Lookup Request Status'}</span>
              </button>
            </form>

            {lookupError && (
              <p role="alert" className="text-xs font-semibold text-[#B42318]">
                {lookupError}
              </p>
            )}
            {lookupResult && (
              <div className="border border-[#1E6B43] bg-[#E6F2EB] p-3.5 text-xs space-y-1.5">
                <div className="font-mono-spec font-bold text-[#1C1E22]" dir="ltr">
                  {lookupResult.id}
                </div>
                <div className="text-[#1E6B43]">
                  {isAr ? 'الحالة:' : 'Status:'}{' '}
                  <strong>
                    {isAr
                      ? lookupResult.status === 'New'
                        ? 'جديد'
                        : lookupResult.status === 'Under Review'
                        ? 'قيد المراجعة'
                        : lookupResult.status === 'Contacted'
                        ? 'تم التواصل'
                        : lookupResult.status === 'Quotation Sent'
                        ? 'تم إرسال العرض'
                        : lookupResult.status === 'Closed'
                        ? 'مغلق'
                        : lookupResult.status
                      : lookupResult.status}
                  </strong>
                </div>
                <div className="text-[#52565E]">
                  {isAr ? 'مدينة التوصيل:' : 'City:'} {lookupResult.deliveryCity}
                </div>
                <div className="text-[#52565E]">
                  {isAr ? 'عدد الأصناف:' : 'Items:'}{' '}
                  <span className="font-mono-spec">{lookupResult.items.length}</span>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-[#CFCAC0] pt-5 space-y-3 text-sm text-[#52565E]">
            <h3 className="text-sm font-bold text-[#1C1E22]">
              {isAr ? 'التواصل المباشر مع المبيعات' : 'Direct Sales Desk'}
            </h3>
            <div className="font-mono-spec text-xs text-[#1C1E22]" dir="ltr">
              {COMPANY_INFO.phones.map((ph) => (
                <div key={ph}>
                  <a
                    href={`tel:${ph}`}
                    className="inline-flex min-h-[44px] items-center hover:text-[#A8360E]"
                  >
                    {ph}
                  </a>
                </div>
              ))}
              <div>
                <a
                  href={`mailto:${COMPANY_INFO.emailPrimary}`}
                  className="inline-flex min-h-[44px] items-center hover:text-[#A8360E]"
                >
                  {COMPANY_INFO.emailPrimary}
                </a>
              </div>
            </div>
            <p className="text-xs text-[#5A5E66]">
              {isAr ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
            </p>
            <div>
              <Link
                href="/products"
                className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#A8360E] hover:underline"
              >
                {isAr ? 'مراجعة كتالوج المنتجات والمقاسات ←' : 'Review Full Product Catalog ->'}
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
