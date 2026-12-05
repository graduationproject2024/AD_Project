'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Layers, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, type MaterialCategory } from '@/data/products';
import { Product3DViewer } from '@/components/Product3DViewer';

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
    <div className="bg-[#1C1E22] text-[#F3F1EC] min-h-screen pb-16">
      <section className="border-b border-[#383B40] bg-[#2B2E33] py-8">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-[#F27642]">
              {isAr ? 'معرض المواد الرقمي ثلاثي الأبعاد — 37 مجسماً واقعياً' : 'DIGITAL MATERIAL EXHIBITION · 37 INTERACTIVE GLB SPECIMENS'}
            </div>
            <h1 className="mt-1 text-2xl sm:text-4xl font-bold">
              {isAr ? 'المعرض التفاعلي ثلاثي الأبعاد لمصنع أنس الدهلوي' : 'Interactive 3D Industrial Product Showroom'}
            </h1>
          </div>
          <div className="flex gap-1.5">
            {[
              { k: 'all', ar: 'جميع المنتجات', en: 'All (15)' },
              { k: 'cement', ar: 'أسمنتي', en: 'Cement' },
              { k: 'volcanic', ar: 'بركاني', en: 'Volcanic' },
            ].map((b) => (
              <button
                key={b.k}
                type="button"
                onClick={() => setCatFilter(b.k as 'all' | MaterialCategory)}
                className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-bold cursor-pointer ${
                  catFilter === b.k
                    ? 'border-[#E85D24] bg-[#E85D24] text-[#1C1E22]'
                    : 'border-[#63676F] bg-[#1C1E22] text-[#F3F1EC]'
                }`}
              >
                {isAr ? b.ar : b.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Specimen Selector Sidebar (below 3D stage on mobile, first on desktop) */}
          <aside className="order-2 lg:order-1 lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pe-1">
            {visibleFamilies.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => selectFamily(f.slug)}
                className={`w-full min-h-[44px] text-start border p-3 flex items-center gap-3 cursor-pointer transition-colors ${
                  f.slug === activeFam.slug
                    ? 'border-[#E85D24] bg-[#2B2E33]'
                    : 'border-[#383B40] bg-[#1C1E22] hover:bg-[#2B2E33]'
                }`}
              >
                <img src={f.mainPhoto} alt="" className="h-14 w-14 shrink-0 bg-white object-contain p-1" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-[11px] font-mono-spec text-[#F27642]">
                    <span>{f.id}</span>
                    <span>
                      {isAr
                        ? f.variants.length === 1
                          ? '1 مقاس'
                          : f.variants.length === 2
                          ? 'مقاسان'
                          : `${f.variants.length} مقاسات`
                        : `${f.variants.length} ${f.variants.length === 1 ? 'size' : 'sizes'}`}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#F3F1EC] truncate">
                    {isAr ? f.nameAr : f.nameEn}
                  </div>
                  <div className="text-[11px] text-[#A8A59E] truncate">
                    {isAr ? f.shortTagAr : f.shortTagEn}
                  </div>
                </div>
              </button>
            ))}
          </aside>

          {/* Main 3D Stage & Active Variant Specs (first on mobile) */}
          <div className="order-1 lg:order-2 lg:col-span-8 min-w-0 space-y-4">
            <Product3DViewer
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

            <div className="border border-[#383B40] bg-[#2B2E33] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-[#F3F1EC]">
                    {isAr ? activeFam.nameAr : activeFam.nameEn}
                  </h2>
                  <p className="text-xs text-[#C5C2BA] mt-1">
                    {isAr ? activeFam.descriptionAr : activeFam.descriptionEn}
                  </p>
                </div>
                {activeFam.hasExplodedCore && (
                  <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#E85D24] bg-[#1C1E22] px-2.5 py-1 text-xs text-[#F27642]">
                    <Layers className="h-3.5 w-3.5" />
                    {isAr ? 'يدعم تفكيك العازل' : 'Explodable Core'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2" dir="ltr">
                {activeFam.variants.map((v) => (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedSku(v.sku)}
                    className={`min-h-[44px] rounded-[2px] border px-3.5 text-xs font-mono-spec cursor-pointer ${
                      v.sku === activeVar.sku
                        ? 'border-[#E85D24] bg-[#E85D24] text-[#1C1E22] font-bold'
                        : 'border-[#63676F] bg-[#1C1E22] text-[#F3F1EC]'
                    }`}
                  >
                    {v.sizeLabel} cm
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-px border border-[#383B40] bg-[#383B40] text-xs">
                <div className="bg-[#1C1E22] p-3">
                  <div className="text-[11px] text-[#A8A59E]">{isAr ? 'مقاومة الضغط' : 'STRENGTH'}</div>
                  <div className="mt-1 font-mono-spec font-bold" dir="ltr">{activeVar.compressiveStrengthMpa || '—'}</div>
                </div>
                <div className="bg-[#1C1E22] p-3">
                  <div className="text-[11px] text-[#A8A59E]">{isAr ? 'الكثافة الجافة' : 'DENSITY'}</div>
                  <div className="mt-1 font-mono-spec font-bold" dir="ltr">{activeVar.dryDensityKgM3 || '—'}</div>
                </div>
                <div className="bg-[#1C1E22] p-3">
                  <div className="text-[11px] text-[#A8A59E]">{isAr ? 'الوزن التقديري' : 'WEIGHT'}</div>
                  <div className="mt-1 font-mono-spec font-bold" dir="ltr">{activeVar.weightKg || '—'}</div>
                </div>
                <div className="bg-[#1C1E22] p-3">
                  <div className="text-[11px] text-[#A8A59E]">{isAr ? 'العزل الحراري' : 'U-VALUE'}</div>
                  <div className="mt-1 font-mono-spec font-bold" dir="ltr">{activeVar.thermalUValue || '—'}</div>
                </div>
                <div className="col-span-2 sm:col-span-1 bg-[#1C1E22] p-3">
                  <div className="text-[11px] text-[#A8A59E]">{isAr ? 'مقاومة الحريق' : 'FIRE'}</div>
                  <div className="mt-1 font-mono-spec font-bold" dir="ltr">{activeVar.fireResistanceHours || '—'}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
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
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] cursor-pointer"
                >
                  {isAr ? '+ إضافة إلى سلة التسعير' : '+ Add to Quote Basket'}
                </button>
                <Link
                  href={`/products/${activeFam.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#63676F] bg-[#1C1E22] px-4 text-xs font-semibold text-[#F3F1EC]"
                >
                  <span>{isAr ? 'صفحة المنتج التفصيلية' : 'Open Product Page'}</span>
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
