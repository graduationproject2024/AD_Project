'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, GitCompare } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { parseNormalizedInt } from '@/lib/quote-validation';
import { PRODUCT_FAMILIES, type ProductFamily } from '@/data/products';

const DynamicProduct3DViewer = dynamic(
  () => import('@/components/Product3DViewer').then((m) => m.Product3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[clamp(360px,54svh,460px)] lg:h-[560px] w-full border border-[#CFCAC0] bg-[#F6F4EF]" />
    ),
  }
);

export function ProductDetailClient({ family }: { family: ProductFamily }) {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';

  const [selectedSku, setSelectedSku] = useState(family.variants[0].sku);
  const [selectedPhoto, setSelectedPhoto] = useState(family.mainPhoto);
  const [qtyText, setQtyText] = useState('1000');

  const activeVar = family.variants.find((v) => v.sku === selectedSku) || family.variants[0];
  const parsedQty = Math.max(1, Math.min(1000000, parseNormalizedInt(qtyText) ?? 1000));
  const related = PRODUCT_FAMILIES.filter((f) => f.slug !== family.slug && f.category === family.category).slice(0, 3);

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-20 text-[#1C1E22]">
      {/* Clean Hairline Breadcrumb */}
      <div className="border-b border-[#CFCAC0] bg-[#EFECE6] py-3.5">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 flex flex-wrap items-center gap-2 text-xs text-[#52565E]">
          <Link href="/" className="hover:text-[#1C1E22]">
            {isAr ? 'الرئيسية' : 'Home'}
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#1C1E22]">
            {isAr ? 'المنتجات' : 'Products'}
          </Link>
          <span>/</span>
          <span className="font-bold text-[#1C1E22]">{isAr ? family.nameAr : family.nameEn}</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Primary Visual Column: Studio 3D Viewer + Real Studio Gallery */}
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <DynamicProduct3DViewer
              glbUrl={activeVar.glbModel}
              concreteMaterial={family.concreteMaterial}
              insulationCore={family.insulationCore}
              hasExplodedCore={family.hasExplodedCore}
              isSandwich={family.structureType === 'sandwich'}
              dimensionsCm={{
                length: activeVar.lengthCm,
                height: activeVar.heightCm,
                width: activeVar.widthCm,
              }}
              sku={activeVar.sku}
              mainPhoto={selectedPhoto}
              title={isAr ? family.nameAr : family.nameEn}
              locale={locale}
            />

            {/* Real Studio Gallery on Pure White Backdrop */}
            <div className="border border-[#CFCAC0] bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFECE6]">
                <h2 className="text-xs font-bold text-[#52565E]">
                  {isAr ? 'الصور الفوتوغرافية الحقيقية من المصنع' : 'Actual Factory Studio Photographs'}
                </h2>
                <span className="text-[11px] font-mono-spec text-[#52565E]" dir="ltr">
                  {family.galleryPhotos.length} {isAr ? 'زوايا' : 'views'}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-center bg-[#FFFFFF] py-3">
                <img
                  src={selectedPhoto}
                  alt={isAr ? family.nameAr : family.nameEn}
                  className="max-h-72 w-auto object-contain"
                />
              </div>

              <div className="mt-4 grid grid-cols-4 gap-3 pt-4 border-t border-[#EFECE6]">
                {family.galleryPhotos.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedPhoto(img)}
                    className={`aspect-square border p-1.5 cursor-pointer bg-[#FFFFFF] transition-colors ${
                      selectedPhoto === img ? 'border-[#1C1E22] ring-1 ring-[#1C1E22]' : 'border-[#CFCAC0] hover:border-[#52565E]'
                    }`}
                  >
                    <img
                      src={img}
                      alt={isAr ? `${family.nameAr} — زاوية ${i + 1}` : `${family.nameEn} view ${i + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Editorial Specification & Quotation Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#CFCAC0] bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center rounded-full bg-[#EFECE6] px-3 py-1 text-xs font-mono-spec font-semibold text-[#1C1E22]"
                  dir="ltr"
                >
                  {family.id} · {activeVar.sku}
                </span>
                <span className="text-xs font-bold text-[#A8360E]">
                  {isAr ? family.shortTagAr : family.shortTagEn}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold leading-snug text-[#1C1E22]">
                  {isAr ? family.nameAr : family.nameEn}
                </h1>
                <p className="mt-2.5 text-sm text-[#52565E] leading-relaxed">
                  {isAr ? family.descriptionAr : family.descriptionEn}
                </p>
              </div>

              {/* Size Selector */}
              <div className="pt-1">
                <div className="text-xs font-bold text-[#1C1E22] mb-2.5">
                  {isAr ? 'اختر المقاس الهندسي المطلوب (سم):' : 'Select Dimension Variant (cm):'}
                </div>
                <div className="flex flex-wrap gap-2" dir="ltr">
                  {family.variants.map((v) => (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedSku(v.sku)}
                      className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-mono-spec font-semibold cursor-pointer transition-colors ${
                        v.sku === activeVar.sku
                          ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC] border-b-4 border-b-[#E85D24]'
                          : 'border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22] hover:border-[#383B40]'
                      }`}
                    >
                      {v.sizeLabel} cm
                    </button>
                  ))}
                </div>
              </div>

              {/* Verification Status / Thermal Provenance Note */}
              {activeVar.verificationStatus === 'CLIENT_CONFIRMATION_REQUIRED' || activeVar.noteAr ? (
                <div className="border-s-2 border-[#B56B00] bg-[#FAF4E8] px-3.5 py-2.5 text-xs text-[#7A4700] flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {isAr
                      ? activeVar.noteAr || 'القيم المخبرية التفصيلية مسجلة للاعتماد المخبري عند الطلب الرسمي.'
                      : activeVar.noteEn || 'Detailed lab values noted for factory verification on official quote.'}
                  </span>
                </div>
              ) : (
                <div className="border-s-2 border-[#1E6B43] bg-[#EEF6F1] px-3.5 py-2.5 text-xs text-[#1E6B43] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isAr
                      ? `مواصفات موثقة من الملف التعريفي الرسمي للمصنع (صفحة ${activeVar.pdfPage})`
                      : `Verified directly against official factory profile (Page ${activeVar.pdfPage})`}
                  </span>
                </div>
              )}

              {/* Technical Specification Sheet */}
              <div className="border-t border-b border-[#CFCAC0]">
                <div className="py-2.5 text-xs font-bold text-[#1C1E22] border-b border-[#EFECE6]">
                  {isAr ? 'جدول المواصفات الفنية' : 'Technical Specifications'}
                </div>
                <dl className="divide-y divide-[#EFECE6] text-xs">
                  {[
                    { ar: 'الأبعاد القياسية', en: 'Face Size', val: activeVar.faceSizeMm },
                    { ar: 'الكثافة الجافة', en: 'Dry Density', val: activeVar.dryDensityKgM3 },
                    { ar: 'متوسط مقاومة الضغط', en: 'Compressive Strength', val: activeVar.compressiveStrengthMpa },
                    { ar: 'مقاومة الحريق', en: 'Fire Resistance', val: activeVar.fireResistanceHours },
                    { ar: 'الوزن التقديري', en: 'Weight', val: activeVar.weightKg },
                    { ar: 'نسبة امتصاص الماء', en: 'Water Absorption', val: activeVar.absorptionPct },
                    { ar: 'معامل الأداء الحراري (وفق الملف)', en: 'Thermal Rating (Factory Profile)', val: activeVar.thermalUValue },
                    ...(activeVar.soundInsulationDb
                      ? [{ ar: 'العزل الصوتي', en: 'Acoustic Insulation', val: activeVar.soundInsulationDb }]
                      : []),
                  ].map((row, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="font-medium text-[#52565E]">{isAr ? row.ar : row.en}</dt>
                      <dd className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                        {row.val || (isAr ? 'بانتظار الاعتماد المخبري من المصنع' : 'Pending factory confirmation')}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="py-2 text-[11px] leading-relaxed text-[#52565E]">
                  {isAr
                    ? 'تنبيه هندسي: قيم العزل الحراري مسجلة بصيغتها المرجعية في الملف التعريفي للمصنع (U-Value أو W/m·K حسب الجدول الأصلي)، وتُرفق شهادات المختبر المعتمدة مع عرض السعر.'
                    : 'Engineering note: Thermal figures reflect the factory profile notation (U-Value or W/m·K as published); certified batch lab sheets accompany official quotations.'}
                </p>
              </div>

              {/* Quantity & Quotation Actions */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <label htmlFor="detail-qty-input" className="text-xs font-bold text-[#1C1E22]">
                    {isAr ? 'الكمية المطلوبة:' : 'Quantity:'}
                  </label>
                  <input
                    id="detail-qty-input"
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={qtyText}
                    onChange={(e) => setQtyText(e.target.value)}
                    onBlur={() => setQtyText(String(parsedQty))}
                    className="w-32 min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-3 text-sm font-mono-spec"
                  />
                  <span className="text-xs text-[#52565E]">{isAr ? 'حبة' : 'pcs'}</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addToBasket(
                      {
                        sku: activeVar.sku,
                        familySlug: family.slug,
                        nameAr: family.nameAr,
                        nameEn: family.nameEn,
                        sizeLabel: activeVar.sizeLabel,
                        category: family.category,
                        photo: family.mainPhoto,
                      },
                      parsedQty
                    )
                  }
                  className="flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer transition-colors"
                >
                  {isAr ? 'إضافة هذه المواصفة إلى طلب التسعير' : 'Add Variant to Quotation Basket'}
                </button>

                <Link
                  href={`/compare?a=${family.slug}`}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#1C1E22] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1C1E22] hover:bg-[#F6F4EF]"
                >
                  <GitCompare className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
                  <span>{isAr ? 'مقارنة بمقياس حقيقي 1:1 مع بلوكات أخرى' : 'Compare 1:1 Scale with Other Blocks'}</span>
                </Link>
              </div>
            </div>

            {/* Unboxed Hairline Features & Applications */}
            <div className="border-t border-[#CFCAC0] pt-5 space-y-5">
              <div>
                <h2 className="text-sm font-bold text-[#1C1E22] mb-2">
                  {isAr ? 'المزايا الهندسية' : 'Engineering Features'}
                </h2>
                <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#52565E] leading-relaxed">
                  {(isAr ? family.featuresAr : family.featuresEn).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-[#CFCAC0]/70 pt-4">
                <h2 className="text-sm font-bold text-[#1C1E22] mb-2">
                  {isAr ? 'الاستخدامات الموصى بها' : 'Recommended Applications'}
                </h2>
                <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#52565E] leading-relaxed">
                  {(isAr ? family.applicationsAr : family.applicationsEn).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products (editorial hairline strips, not heavy boxes) */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-[#CFCAC0] pt-10">
            <h2 className="text-xl font-bold text-[#1C1E22] mb-6">
              {isAr ? 'منتجات ذات صلة من نفس الفئة' : 'Related Products in This Category'}
            </h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/products/${r.slug}`}
                  className="group flex items-center gap-4 border-b border-[#CFCAC0] pb-4 hover:border-[#1C1E22] transition-colors"
                >
                  <img
                    src={r.mainPhoto}
                    alt={isAr ? r.nameAr : r.nameEn}
                    className="h-20 w-20 shrink-0 bg-[#FFFFFF] object-contain p-1"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-spec font-semibold text-[#A8360E]">{r.id}</div>
                    <div className="text-sm font-bold text-[#1C1E22] truncate group-hover:text-[#A8360E]">
                      {isAr ? r.nameAr : r.nameEn}
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1 text-xs text-[#52565E]">
                      <span>{isAr ? 'استعراض' : 'Inspect'}</span>
                      {isAr ? <ArrowLeft className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
