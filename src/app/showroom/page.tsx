'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Layers, ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, type MaterialCategory } from '@/data/products';

const DynamicProduct3DViewer = dynamic(
  () => import('@/components/Product3DViewer').then((m) => m.Product3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[clamp(360px,54svh,460px)] lg:h-[560px] w-full border border-[#CFCAC0] bg-[#F6F4EF]" />
    ),
  }
);

export default function Showroom3DPage() {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';

  const [catFilter, setCatFilter] = useState<'all' | MaterialCategory>('all');
  const [selectedFamSlug, setSelectedFamSlug] = useState(PRODUCT_FAMILIES[0].slug);
  const activeFam = PRODUCT_FAMILIES.find((f) => f.slug === selectedFamSlug) || PRODUCT_FAMILIES[0];
  const [selectedSku, setSelectedSku] = useState(activeFam.variants[0].sku);
  const activeVar = activeFam.variants.find((v) => v.sku === selectedSku) || activeFam.variants[0];

  const visibleFamilies = PRODUCT_FAMILIES.filter((f) => catFilter === 'all' || f.category === catFilter);

  const selectFamily = (slug: string) => {
    setSelectedFamSlug(slug);
    const next = PRODUCT_FAMILIES.find((f) => f.slug === slug);
    if (next) setSelectedSku(next.variants[0].sku);
  };

  return (
    <div className="bg-[#F3F1EC] text-[#1C1E22] min-h-screen pb-20">
      {/* Daylight Architectural Showroom Masthead */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#A8360E]">
              {isAr
                ? 'صالة العرض التفاعلية ثلاثية الأبعاد · ٣٧ مقاساً بمقياس حقيقي'
                : 'INTERACTIVE 3D STUDIO SHOWROOM · 37 TRUE-SCALE SPECIMENS'}
            </p>
            <h1 className="mt-2 text-2xl sm:text-4xl font-bold leading-tight text-[#1C1E22]">
              {isAr ? 'استكشف منتجات أنس الدهلوي ثلاثية الأبعاد' : 'Inspect Anas Al-Dahlawi Blocks in 3D'}
            </h1>
            <p className="mt-2 text-sm text-[#52565E] leading-relaxed">
              {isAr
                ? 'دوّر المجسم بحرية ٣٦٠°، قارن بالصورة الفوتوغرافية الحقيقية، وفكّك شرائح العزل الداخلي لمعاينة التفاصيل الهندسية.'
                : 'Orbit freely 360°, compare against studio factory photographs, and explode insulated cores for structural inspection.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { k: 'all', ar: 'جميع الفئات (١٥)', en: 'All (15)' },
              { k: 'cement', ar: 'البلوك الأسمنتي', en: 'Cement' },
              { k: 'volcanic', ar: 'البلوك البركاني', en: 'Volcanic' },
            ].map((b) => (
              <button
                key={b.k}
                type="button"
                onClick={() => setCatFilter(b.k as 'all' | MaterialCategory)}
                className={`min-h-[44px] rounded-full border px-4 text-xs font-bold cursor-pointer transition-colors ${
                  catFilter === b.k
                    ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC]'
                    : 'border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22] hover:border-[#52565E]'
                }`}
              >
                {isAr ? b.ar : b.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Editorial Specimen Selector Rail */}
          <aside className="order-2 lg:order-1 lg:col-span-4 border border-[#CFCAC0] bg-[#FFFFFF] max-h-[700px] overflow-y-auto divide-y divide-[#EFECE6]">
            {visibleFamilies.map((f) => {
              const active = f.slug === activeFam.slug;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => selectFamily(f.slug)}
                  className={`w-full min-h-[44px] text-start p-3.5 flex items-center gap-3.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EFECE6] border-s-4 border-s-[#C84A17]'
                      : 'bg-[#FFFFFF] hover:bg-[#F6F4EF]'
                  }`}
                >
                  <img
                    src={f.mainPhoto}
                    alt=""
                    className="h-14 w-14 shrink-0 bg-[#FFFFFF] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-[11px] font-mono-spec text-[#A8360E]">
                      <span className="font-bold">{f.id}</span>
                      <span className="text-[#52565E]">
                        {isAr
                          ? f.variants.length === 1
                            ? 'مقاس واحد'
                            : f.variants.length === 2
                            ? 'مقاسان'
                            : `${f.variants.length} مقاسات`
                          : `${f.variants.length} ${f.variants.length === 1 ? 'size' : 'sizes'}`}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#1C1E22] truncate">
                      {isAr ? f.nameAr : f.nameEn}
                    </div>
                    <div className="text-xs text-[#52565E] truncate">
                      {isAr ? f.shortTagAr : f.shortTagEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Main IKEA Studio Stage & Architectural Spec Sheet */}
          <div className="order-1 lg:order-2 lg:col-span-8 min-w-0 space-y-6">
            <DynamicProduct3DViewer
              glbUrl={activeVar.glbModel}
              concreteMaterial={activeFam.concreteMaterial}
              insulationCore={activeFam.insulationCore}
              hasExplodedCore={activeFam.hasExplodedCore}
              isSandwich={activeFam.structureType === 'sandwich'}
              dimensionsCm={{
                length: activeVar.lengthCm,
                height: activeVar.heightCm,
                width: activeVar.widthCm,
              }}
              sku={activeVar.sku}
              mainPhoto={activeFam.mainPhoto}
              title={isAr ? activeFam.nameAr : activeFam.nameEn}
              locale={locale}
            />

            <div className="border border-[#CFCAC0] bg-[#FFFFFF] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#1C1E22]">
                    {isAr ? activeFam.nameAr : activeFam.nameEn}
                  </h2>
                  <p className="text-sm text-[#52565E] mt-1.5 leading-relaxed">
                    {isAr ? activeFam.descriptionAr : activeFam.descriptionEn}
                  </p>
                </div>
                {activeFam.hasExplodedCore && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CFCAC0] bg-[#F6F4EF] px-3 py-1 text-xs font-semibold text-[#1C1E22]">
                    <Layers className="h-3.5 w-3.5 text-[#C84A17]" aria-hidden="true" />
                    {isAr ? 'يدعم تفكيك العازل' : 'Explodable Core'}
                  </span>
                )}
              </div>

              {/* Size Selector Pills */}
              <div className="flex flex-wrap items-center gap-2" dir="ltr">
                {activeFam.variants.map((v) => (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedSku(v.sku)}
                    className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-mono-spec font-semibold cursor-pointer transition-colors ${
                      v.sku === activeVar.sku
                        ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC] border-b-4 border-b-[#E85D24]'
                        : 'border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22] hover:border-[#52565E]'
                    }`}
                  >
                    {v.sizeLabel} cm
                  </button>
                ))}
              </div>

              {/* Clean Hairline Metric Grid */}
              <dl className="grid grid-cols-2 sm:grid-cols-5 border-t border-b border-[#CFCAC0] divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#EFECE6] text-xs">
                <div className="py-3 sm:px-3 first:ps-0">
                  <dt className="text-[11px] font-medium text-[#52565E]">
                    {isAr ? 'مقاومة الضغط' : 'Strength'}
                  </dt>
                  <dd className="mt-1 font-mono-spec font-bold text-[#1C1E22]" dir="ltr">
                    {activeVar.compressiveStrengthMpa || '—'}
                  </dd>
                </div>
                <div className="py-3 sm:px-3">
                  <dt className="text-[11px] font-medium text-[#52565E]">
                    {isAr ? 'الكثافة الجافة' : 'Density'}
                  </dt>
                  <dd className="mt-1 font-mono-spec font-bold text-[#1C1E22]" dir="ltr">
                    {activeVar.dryDensityKgM3 || '—'}
                  </dd>
                </div>
                <div className="py-3 sm:px-3">
                  <dt className="text-[11px] font-medium text-[#52565E]">
                    {isAr ? 'الوزن التقديري' : 'Weight'}
                  </dt>
                  <dd className="mt-1 font-mono-spec font-bold text-[#1C1E22]" dir="ltr">
                    {activeVar.weightKg || '—'}
                  </dd>
                </div>
                <div className="py-3 sm:px-3">
                  <dt className="text-[11px] font-medium text-[#52565E]">
                    {isAr ? 'الأداء الحراري' : 'Thermal Rating'}
                  </dt>
                  <dd className="mt-1 font-mono-spec font-bold text-[#1C1E22]" dir="ltr">
                    {activeVar.thermalUValue || '—'}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1 py-3 sm:px-3">
                  <dt className="text-[11px] font-medium text-[#52565E]">
                    {isAr ? 'مقاومة الحريق' : 'Fire Rating'}
                  </dt>
                  <dd className="mt-1 font-mono-spec font-bold text-[#1C1E22]" dir="ltr">
                    {activeVar.fireResistanceHours || '—'}
                  </dd>
                </div>
              </dl>

              {/* Honest Data Provenance Status */}
              {activeVar.verificationStatus === 'CLIENT_CONFIRMATION_REQUIRED' || activeVar.noteAr ? (
                <div className="border-s-2 border-[#B56B00] bg-[#FAF4E8] px-3.5 py-2 text-xs text-[#7A4700] flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isAr
                      ? activeVar.noteAr || 'القيم المخبرية التفصيلية مسجلة للاعتماد المخبري عند الطلب الرسمي.'
                      : activeVar.noteEn || 'Lab certification figures confirmed per official batch upon order.'}
                  </span>
                </div>
              ) : (
                <div className="border-s-2 border-[#1E6B43] bg-[#EEF6F1] px-3.5 py-2 text-xs text-[#1E6B43] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isAr
                      ? `مواصفات مطابقة للملف التعريفي للمصنع (صفحة ${activeVar.pdfPage})`
                      : `Matched to factory profile specification (Page ${activeVar.pdfPage})`}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    addToBasket({
                      sku: activeVar.sku,
                      familySlug: activeFam.slug,
                      nameAr: activeFam.nameAr,
                      nameEn: activeFam.nameEn,
                      sizeLabel: activeVar.sizeLabel,
                      category: activeFam.category,
                      photo: activeFam.mainPhoto,
                    })
                  }
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer transition-colors"
                >
                  {isAr ? '+ إضافة إلى سلة التسعير' : '+ Add to Quote Basket'}
                </button>
                <Link
                  href={`/products/${activeFam.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#1C1E22] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#1C1E22] hover:bg-[#F6F4EF]"
                >
                  <span>{isAr ? 'صفحة المواصفات الكاملة' : 'Full Product Sheet'}</span>
                  {isAr ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
