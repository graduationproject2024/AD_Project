'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Plus, Trash2, Search } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES } from '@/data/products';
import { COMPANY_INFO } from '@/data/company';

export default function QuotePage() {
  const { locale, basket, addToBasket, updateBasketQty, removeFromBasket, clearBasket } = useApp();
  const isAr = locale === 'ar';

  const [selectedFamilySlug, setSelectedFamilySlug] = useState(PRODUCT_FAMILIES[0].slug);
  const selectedFam = PRODUCT_FAMILIES.find((f) => f.slug === selectedFamilySlug) || PRODUCT_FAMILIES[0];
  const [selectedSku, setSelectedSku] = useState(selectedFam.variants[0].sku);
  const [addQty, setAddQty] = useState(1000);

  const [form, setForm] = useState({
    customerName: '',
    companyName: '',
    customerType: 'contractor',
    phone: '',
    email: '',
    projectName: '',
    projectLocation: '',
    deliveryCity: 'المدينة المنورة',
    expectedDate: '',
    notes: '',
    websiteUrl: '', // honeypot
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  // Status Lookup
  const [lookupRef, setLookupRef] = useState('');
  const [lookupTail, setLookupTail] = useState('');
  const [lookupResult, setLookupResult] = useState<{ id: string; status: string; deliveryCity: string } | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleFamilyChange = (slug: string) => {
    setSelectedFamilySlug(slug);
    const f = PRODUCT_FAMILIES.find((x) => x.slug === slug);
    if (f) setSelectedSku(f.variants[0].sku);
  };

  const handleQuickAdd = () => {
    const v = selectedFam.variants.find((x) => x.sku === selectedSku) || selectedFam.variants[0];
    addToBasket(
      {
        sku: v.sku,
        familySlug: selectedFam.slug,
        nameAr: selectedFam.nameAr,
        nameEn: selectedFam.nameEn,
        sizeLabel: v.sizeLabel,
        category: selectedFam.category,
        photo: selectedFam.mainPhoto,
      },
      addQty,
      false
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (basket.length === 0) {
      setErrorMsg(isAr ? 'يرجى إضافة منتج واحد على الأقل إلى سلة التسعير.' : 'Please add at least one product to the quotation list.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: basket.map((i) => ({
            sku: i.sku,
            nameAr: i.nameAr,
            nameEn: i.nameEn,
            sizeLabel: i.sizeLabel,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || (isAr ? 'تعذر إرسال الطلب.' : 'Submission failed.'));
      } else {
        setSuccessRef(data.referenceId);
        clearBasket();
      }
    } catch {
      setErrorMsg(isAr ? 'حدث خطأ في الاتصال بالخادم.' : 'Network error submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    try {
      const res = await fetch(`/api/quotes?ref=${encodeURIComponent(lookupRef)}&tail=${encodeURIComponent(lookupTail)}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLookupError(data.error || (isAr ? 'لم يتم العثور على الطلب' : 'Not found'));
      } else {
        setLookupResult(data.quote);
      }
    } catch {
      setLookupError(isAr ? 'تعذر الاتصال بالخادم.' : 'Network error loading status.');
    }
  };

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'نظام طلبات عروض الأسعار المباشر' : 'COMMERCIAL QUOTATION REQUEST SYSTEM'}
          </div>
          <h1 className="mt-1 text-3xl font-bold">
            {isAr ? 'طلب تسعير توريد للمشاريع والمقاولين' : 'Request an Official Project Quotation'}
          </h1>
          <p className="mt-2 text-sm text-[#C5C2BA]">
            {isAr
              ? 'اختر الأصناف والمقاسات والكميات، ثم أرسل الطلب ليصدر لك رقم مرجعي فوري ويتواصل معك فريق المبيعات.'
              : 'Select products and quantities to receive an immediate reference tracking ID from our sales engineering team.'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Basket & Quick Product Adder */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#CFCAC0] bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-[#1C1E22]">
              {isAr ? 'إضافة منتج مباشرة للطلب' : 'Quick Add Product to Request'}
            </h2>
            <div className="space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold text-[#52565E]">{isAr ? 'عائلة المنتج' : 'Product Family'}</span>
                <select
                  value={selectedFamilySlug}
                  onChange={(e) => handleFamilyChange(e.target.value)}
                  className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2"
                >
                  {PRODUCT_FAMILIES.map((f) => (
                    <option key={f.id} value={f.slug}>{isAr ? f.nameAr : f.nameEn}</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-semibold text-[#52565E]">{isAr ? 'المقاس' : 'Size'}</span>
                  <select
                    value={selectedSku}
                    onChange={(e) => setSelectedSku(e.target.value)}
                    dir="ltr"
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2 font-mono-spec"
                  >
                    {selectedFam.variants.map((v) => (
                      <option key={v.sku} value={v.sku}>{v.sizeLabel} cm</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="font-semibold text-[#52565E]">{isAr ? 'الكمية (حبة)' : 'Qty (pcs)'}</span>
                  <input
                    type="number"
                    min={1}
                    max={1000000}
                    dir="ltr"
                    value={addQty}
                    onChange={(e) => setAddQty(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2 font-mono-spec"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleQuickAdd}
                className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[4px] bg-[#1C1E22] text-xs font-bold text-[#F3F1EC] hover:bg-[#2B2E33] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#F27642]" />
                <span>{isAr ? 'إضافة الصنف للقائمة' : 'Add Item to Quotation List'}</span>
              </button>
            </div>
          </div>

          <div className="border border-[#CFCAC0] bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-[#1C1E22]">
              {isAr ? `المنتجات المختارة (${basket.length})` : `Selected Items (${basket.length})`}
            </h2>
            {basket.length === 0 ? (
              <p className="text-xs text-[#52565E]">
                {isAr ? 'لم تضف أي منتجات بعد. استخدم الإضافة السريعة أعلاه.' : 'No items selected yet. Use Quick Add above.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {basket.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between gap-2 border border-[#E5E1D8] bg-[#F3F1EC] p-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-[#1C1E22] truncate">{isAr ? item.nameAr : item.nameEn}</div>
                      <div className="font-mono-spec text-[11px] text-[#52565E]" dir="ltr">{item.sku} · {item.sizeLabel} cm</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={1000000}
                        dir="ltr"
                        value={item.quantity}
                        onChange={(e) => {
                          if (e.target.value === '') return;
                          const num = Number(e.target.value);
                          if (Number.isFinite(num) && num >= 1) updateBasketQty(item.sku, num);
                        }}
                        aria-label={`Quantity for ${item.sku}`}
                        className="w-24 min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2 font-mono-spec"
                      />
                      <button
                        type="button"
                        onClick={() => removeFromBasket(item.sku)}
                        aria-label={isAr ? `حذف ${item.nameAr}` : `Remove ${item.nameEn}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B42318] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quote Status Lookup */}
          <form onSubmit={handleLookup} className="border border-[#CFCAC0] bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1C1E22] flex items-center gap-2">
              <Search className="h-4 w-4 text-[#A8360E]" />
              <span>{isAr ? 'تتبع حالة طلب سابق' : 'Track Existing Quotation Status'}</span>
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                aria-label={isAr ? 'الرقم المرجعي للطلب' : 'Quote Reference ID'}
                placeholder="ADQ-2026..."
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                dir="ltr"
                className="min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2 font-mono-spec"
              />
              <input
                type="text"
                aria-label={isAr ? 'آخر 4 أرقام من الجوال' : 'Last 4 digits of phone'}
                placeholder={isAr ? 'آخر 4 أرقام من الجوال' : 'Last 4 digits of phone'}
                value={lookupTail}
                onChange={(e) => setLookupTail(e.target.value)}
                dir="ltr"
                className="min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2 font-mono-spec"
              />
            </div>
            <button type="submit" className="min-h-[44px] w-full rounded-[2px] border border-[#383B40] bg-[#E5E1D8] text-xs font-bold text-[#1C1E22] cursor-pointer">
              {isAr ? 'تحقق من الحالة' : 'Check Status'}
            </button>
            {lookupError && <p className="text-xs text-[#B42318]">{lookupError}</p>}
            {lookupResult && (
              <div className="rounded-[2px] border border-[#1E6B43] bg-[#E6F2EB] p-3 text-xs text-[#1E6B43] font-mono-spec" dir="ltr">
                {lookupResult.id} · Status: <strong>{lookupResult.status}</strong> · {lookupResult.deliveryCity}
              </div>
            )}
          </form>
        </div>

        {/* Right: Quotation Submission Form */}
        <div className="lg:col-span-7">
          {successRef ? (
            <div className="border-2 border-[#1E6B43] bg-[#E6F2EB] p-8 space-y-4 text-[#1C1E22]">
              <div className="flex items-center gap-3 text-[#1E6B43]">
                <CheckCircle2 className="h-8 w-8 shrink-0" />
                <div>
                  <h2 className="text-xl font-bold">
                    {isAr ? 'تم استلام طلب التسعير وتسجيله بنجاح' : 'Quotation Request Recorded Successfully'}
                  </h2>
                  <div className="text-sm font-bold mt-1">
                    <span>{isAr ? 'الرقم المرجعي:' : 'Reference ID:'}</span>{' '}
                    <span className="font-mono-spec" dir="ltr">{successRef}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-[#1E6B43]">
                {isAr
                  ? 'يمكنك متابعة حالة الطلب باستخدام الرقم المرجعي وآخر 4 أرقام من رقم الجوال، كما يمكنك التواصل المباشر عبر الواتساب أو الهاتف 0510515477.'
                  : 'Use your Reference ID and last 4 phone digits to track progress, or reach our Al-Madinah sales desk at 0510515477.'}
              </p>
              <button
                type="button"
                onClick={() => setSuccessRef(null)}
                className="min-h-[44px] rounded-[4px] bg-[#1C1E22] px-5 text-xs font-bold text-[#F3F1EC] cursor-pointer"
              >
                {isAr ? 'إنشاء طلب جديد' : 'Create Another Request'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="border border-[#CFCAC0] bg-white p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-[#1C1E22]">
                {isAr ? 'بيانات المشروع والتواصل' : 'Project & Contact Details'}
              </h2>

              {errorMsg && (
                <div role="alert" className="flex items-center gap-2 rounded-[2px] border border-[#B42318] bg-[#FCECEB] p-3 text-xs font-semibold text-[#B42318]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Honeypot hidden from users */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.websiteUrl}
                onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'الاسم الكامل *' : 'Full Name *'}</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'رقم الجوال / الواتساب *' : 'Mobile / WhatsApp *'}</span>
                  <input
                    type="tel"
                    required
                    placeholder="05XXXXXXXX"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    dir="ltr"
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm font-mono-spec"
                  />
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'اسم الشركة / المقاول' : 'Company / Contractor'}</span>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'نوع العميل' : 'Customer Type'}</span>
                  <select
                    value={form.customerType}
                    onChange={(e) => setForm({ ...form, customerType: e.target.value })}
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm"
                  >
                    <option value="contractor">{isAr ? 'شركة مقاولات' : 'Contracting Company'}</option>
                    <option value="developer">{isAr ? 'مطور عقاري' : 'Real Estate Developer'}</option>
                    <option value="individual">{isAr ? 'بناء خاص / فيلا' : 'Private Builder'}</option>
                    <option value="government">{isAr ? 'مشروع حكومي / بنية تحتية' : 'Government / Infrastructure'}</option>
                  </select>
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'البريد الإلكتروني' : 'Email Address'}</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    dir="ltr"
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm font-mono-spec"
                  />
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'مدينة التوريد *' : 'Delivery City *'}</span>
                  <input
                    type="text"
                    required
                    value={form.deliveryCity}
                    onChange={(e) => setForm({ ...form, deliveryCity: e.target.value })}
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'اسم / موقع المشروع' : 'Project Name / Site'}</span>
                  <input
                    type="text"
                    value={form.projectName}
                    onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'موعد التوريد المتوقع' : 'Expected Delivery Date'}</span>
                  <input
                    type="date"
                    value={form.expectedDate}
                    onChange={(e) => setForm({ ...form, expectedDate: e.target.value })}
                    dir="ltr"
                    className="mt-1 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm font-mono-spec"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="font-bold text-[#1C1E22]">{isAr ? 'ملاحظات أو مواصفات إضافية' : 'Additional Specifications / Notes'}</span>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="mt-1 w-full rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] p-3 text-sm"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? isAr ? 'جارٍ تسجيل الطلب...' : 'Submitting Request...'
                  : isAr ? 'إرسال طلب عرض السعر الرسمي' : 'Submit Official Quotation Request'}
              </button>

              <p className="text-[11px] text-[#52565E]">
                {isAr
                  ? `تُحفظ بيانات الطلب لغرض إعداد عرض السعر والتنسيق التجاري فقط. البريد الرسمي للمبيعات: ${COMPANY_INFO.emailPrimary}`
                  : `Submitted details are stored solely for quotation preparation and logistics coordination. Official sales email: ${COMPANY_INFO.emailPrimary}`}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
