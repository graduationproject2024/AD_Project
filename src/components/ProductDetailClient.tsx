'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, GitCompare } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, type ProductFamily } from '@/data/products';
import { Product3DViewer } from '@/components/Product3DViewer';

export function ProductDetailClient({ family }: { family: ProductFamily }) {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';

  const [selectedSku, setSelectedSku] = useState(family.variants[0].sku);
  const [selectedPhoto, setSelectedPhoto] = useState(family.mainPhoto);
  const [qty, setQty] = useState(1000);

  const activeVar = family.variants.find((v) => v.sku === selectedSku) || family.variants[0];
  const related = PRODUCT_FAMILIES.filter((f) => f.slug !== family.slug && f.category === family.category).slice(0, 3);

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#CFCAC0] bg-[#E5E1D8] py-3">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 flex items-center gap-2 text-xs text-[#52565E]">
          <Link href="/" className="hover:text-[#1C1E22]">{isAr ? 'الرئيسية' : 'Home'}</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#1C1E22]">{isAr ? 'المنتجات' : 'Products'}</Link>
          <span>/</span>
          <span className="font-bold text-[#1C1E22]">{isAr ? family.nameAr : family.nameEn}</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left/Main: Interactive 3D Viewer + Real Photos */}
          <div className="lg:col-span-7 min-w-0 space-y-6">
            <Product3DViewer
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

            {/* Real Studio Photo Gallery */}
            <div className="border border-[#CFCAC0] bg-white p-4">
              <h2 className="text-xs font-bold text-[#52565E] mb-3">
                {isAr ? 'صور المنتج الفوتوغرافية الحقيقية من المصنع' : 'Actual Studio Reference Photographs'}
              </h2>
              <div className="grid grid-cols-4 gap-3">
                {family.galleryPhotos.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedPhoto(img)}
                    className={`aspect-square border p-1 cursor-pointer bg-white ${
                      selectedPhoto === img ? 'border-[#E85D24] border-2' : 'border-[#CFCAC0]'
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
              <div className="mt-4 border-t border-[#E5E1D8] pt-4 flex items-center justify-center bg-white">
                <img
                  src={selectedPhoto}
                  alt={isAr ? family.nameAr : family.nameEn}
                  className="max-h-72 object-contain"
                />
              </div>
            </div>
          </div>

          {/* Right: Engineering Spec Sheet & Quote Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#CFCAC0] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="shrink-0 rounded-[2px] bg-[#1C1E22] px-2.5 py-1 text-xs font-mono-spec text-[#F27642] whitespace-nowrap" dir="ltr">
                  {family.id} · {activeVar.sku}
                </span>
                <span className="text-xs font-bold text-[#A8360E]">
                  {isAr ? family.shortTagAr : family.shortTagEn}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1E22]">
                {isAr ? family.nameAr : family.nameEn}
              </h1>

              <p className="text-sm text-[#52565E] leading-relaxed">
                {isAr ? family.descriptionAr : family.descriptionEn}
              </p>

              {/* Size Selector */}
              <div>
                <div className="text-xs font-bold text-[#1C1E22] mb-2">
                  {isAr ? 'اختر المقاس الهندسي المطلوب (سم):' : 'Select Dimension Variant (cm):'}
                </div>
                <div className="flex flex-wrap gap-2" dir="ltr">
                  {family.variants.map((v) => (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedSku(v.sku)}
                      className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-mono-spec font-semibold cursor-pointer ${
                        v.sku === activeVar.sku
                          ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC] border-b-4 border-b-[#E85D24]'
                          : 'border-[#CFCAC0] bg-[#F3F1EC] text-[#1C1E22] hover:border-[#383B40]'
                      }`}
                    >
                      {v.sizeLabel} cm
                    </button>
                  ))}
                </div>
              </div>

              {/* Verification Status / Notes */}
              {activeVar.verificationStatus === 'CLIENT_CONFIRMATION_REQUIRED' || activeVar.noteAr ? (
                <div className="rounded-[2px] border border-[#B56B00] bg-[#F7EFE0] p-3 text-xs text-[#8A5000] flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    {isAr
                      ? activeVar.noteAr || 'القيم المخبرية التفصيلية بانتظار الاعتماد الرسمي من المصنع.'
                      : activeVar.noteEn || 'Detailed lab values marked for factory confirmation.'}
                  </span>
                </div>
              ) : (
                <div className="rounded-[2px] border border-[#1E6B43] bg-[#E6F2EB] p-3 text-xs text-[#1E6B43] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {isAr
                      ? `مواصفات معتمدة ومطابقة للملف التعريفي الرسمي (صفحة ${activeVar.pdfPage})`
                      : `Verified directly against official factory profile (Page ${activeVar.pdfPage})`}
                  </span>
                </div>
              )}

              {/* Technical Spec Table */}
              <div className="border border-[#CFCAC0]">
                <div className="bg-[#E5E1D8] px-3 py-2 text-xs font-bold text-[#1C1E22]">
                  {isAr ? 'جدول المواصفات الفنية' : 'Technical Specifications'}
                </div>
                <dl className="divide-y divide-[#E5E1D8] text-xs">
                  {[
                    { ar: 'الأبعاد القياسية', en: 'Face Size', val: activeVar.faceSizeMm },
                    { ar: 'الكثافة الجافة', en: 'Dry Density', val: activeVar.dryDensityKgM3 },
                    { ar: 'متوسط مقاومة الضغط', en: 'Compressive Strength', val: activeVar.compressiveStrengthMpa },
                    { ar: 'مقاومة الحريق', en: 'Fire Resistance', val: activeVar.fireResistanceHours },
                    { ar: 'الوزن التقديري', en: 'Weight', val: activeVar.weightKg },
                    { ar: 'نسبة امتصاص الماء', en: 'Water Absorption', val: activeVar.absorptionPct },
                    { ar: 'العزل الحراري (U-Value)', en: 'Thermal U-Value', val: activeVar.thermalUValue },
                    ...(activeVar.soundInsulationDb
                      ? [{ ar: 'العزل الصوتي', en: 'Acoustic Insulation', val: activeVar.soundInsulationDb }]
                      : []),
                  ].map((row, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3 py-2.5">
                      <dt className="font-medium text-[#52565E]">{isAr ? row.ar : row.en}</dt>
                      <dd className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                        {row.val || (isAr ? 'غير متوفر بالملف' : 'Unavailable in PDF')}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Quantity & Add to Quotation */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-3">
                  <label htmlFor="detail-qty-input" className="text-xs font-bold text-[#1C1E22]">
                    {isAr ? 'الكمية المطلوبة:' : 'Quantity:'}
                  </label>
                  <input
                    id="detail-qty-input"
                    type="number"
                    min={1}
                    max={1000000}
                    dir="ltr"
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-32 min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-3 text-sm font-mono-spec"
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
                      qty
                    )
                  }
                  className="flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
                >
                  {isAr ? 'إضافة هذه المواصفة إلى طلب التسعير' : 'Add Variant to Quotation Basket'}
                </button>

                <Link
                  href={`/compare?a=${family.slug}`}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] border border-[#383B40] bg-[#1C1E22] px-4 text-xs font-semibold text-[#F3F1EC]"
                >
                  <GitCompare className="h-4 w-4 text-[#F27642]" />
                  <span>{isAr ? 'مقارنة هذا البلوك مع منتجات أخرى بمقياس حقيقي' : 'Compare 1:1 Scale with Other Blocks'}</span>
                </Link>
              </div>
            </div>

            {/* Features & Applications */}
            <div className="border border-[#CFCAC0] bg-white p-6 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[#1C1E22] mb-2">{isAr ? 'المميزات الهندسية' : 'Engineering Features'}</h2>
                <ul className="list-disc ps-5 space-y-1 text-xs text-[#52565E]">
                  {(isAr ? family.featuresAr : family.featuresEn).map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1C1E22] mb-2">{isAr ? 'التطبيقات الموصى بها' : 'Recommended Applications'}</h2>
                <ul className="list-disc ps-5 space-y-1 text-xs text-[#52565E]">
                  {(isAr ? family.applicationsAr : family.applicationsEn).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-[#CFCAC0] pt-10">
            <h2 className="text-xl font-bold text-[#1C1E22] mb-5">
              {isAr ? 'منتجات ذات صلة من نفس الفئة' : 'Related Products in This Category'}
            </h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/products/${r.slug}`}
                  className="flex items-center gap-4 border border-[#CFCAC0] bg-white p-4 hover:border-[#383B40]"
                >
                  <img src={r.mainPhoto} alt={isAr ? r.nameAr : r.nameEn} className="h-20 w-20 object-contain" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono-spec text-[#A8360E]">{r.id}</div>
                    <div className="text-sm font-bold text-[#1C1E22] truncate">{isAr ? r.nameAr : r.nameEn}</div>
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
