'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Box, Layers, ArrowUpDown, RotateCcw } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, type MaterialCategory, type BlockStructureType } from '@/data/products';

export default function ProductsCatalogPage() {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | MaterialCategory>('all');
  const [structure, setStructure] = useState<'all' | BlockStructureType>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'default' | 'strength' | 'thermal'>('default');

  const allSizes = ['all', '10×20×40', '15×20×40', '20×20×40', '25×20×40', '30×20×40'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PRODUCT_FAMILIES.filter((fam) => {
      if (category !== 'all' && fam.category !== category) return false;
      if (structure !== 'all' && fam.structureType !== structure) return false;
      if (sizeFilter !== 'all' && !fam.variants.some((v) => v.sizeLabel === sizeFilter)) return false;
      if (q) {
        const hay = `${fam.id} ${fam.nameAr} ${fam.nameEn} ${fam.descriptionAr} ${fam.descriptionEn} ${fam.variants.map((v) => v.sizeLabel).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'strength') {
      return [...list].sort((a, b) => {
        const ma = Math.max(...a.variants.map((v) => parseFloat(v.compressiveStrengthMpa || '0') || 0));
        const mb = Math.max(...b.variants.map((v) => parseFloat(v.compressiveStrengthMpa || '0') || 0));
        return mb - ma;
      });
    }
    if (sortBy === 'thermal') {
      return [...list].sort((a, b) => {
        const ua = Math.min(...a.variants.map((v) => parseFloat(v.thermalUValue || '9') || 9));
        const ub = Math.min(...b.variants.map((v) => parseFloat(v.thermalUValue || '9') || 9));
        return ua - ub;
      });
    }
    return list;
  }, [query, category, structure, sizeFilter, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setStructure('all');
    setSizeFilter('all');
    setSortBy('default');
  };

  return (
    <div className="bg-[#F3F1EC] min-h-screen">
      {/* Header Band */}
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'الكتالوج الهندسي الكامل — 15 عائلة · 37 مقاساً' : 'COMPLETE TECHNICAL CATALOG · 15 FAMILIES · 37 SKUS'}
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">
            {isAr ? 'منتجات البلوك الأسمنتي والبركاني' : 'Cement & Volcanic Masonry Catalog'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#C5C2BA]">
            {isAr
              ? 'جميع منتجات مصنع أنس الدهلوي موثقة من الملف التعريفي الرسمي وصور المصنع والموقع مع مجسمات 3D تفاعلية لكل مقاس.'
              : 'Every verified factory block family documented directly from the official company profile, studio imagery, and interactive 3D geometry.'}
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="border-b border-[#CFCAC0] bg-[#E5E1D8] py-5">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="grid gap-3 md:grid-cols-12 items-center">
            <div className="md:col-span-5 relative">
              <Search className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-4 w-4 text-[#52565E]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isAr ? 'ابحث باسم البلوك أو المقاس (مثال: جفالي، 20×20×40)...' : 'Search block type, size (e.g. Jafali, 20x20x40)...'}
                className="w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white ps-9 pe-3 text-sm text-[#1C1E22]"
              />
            </div>

            <div className="md:col-span-4 flex flex-wrap gap-1.5">
              {[
                { val: 'all', ar: 'الكل', en: 'All' },
                { val: 'cement', ar: 'أسمنتي', en: 'Cement' },
                { val: 'volcanic', ar: 'بركاني', en: 'Volcanic' },
              ].map((c) => (
                <button
                  key={c.val}
                  type="button"
                  onClick={() => setCategory(c.val as 'all' | MaterialCategory)}
                  className={`min-h-[44px] rounded-[2px] border px-4 text-xs font-bold cursor-pointer ${
                    category === c.val
                      ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC]'
                      : 'border-[#B8B3A8] bg-white text-[#1C1E22]'
                  }`}
                >
                  {isAr ? c.ar : c.en}
                </button>
              ))}
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-[#52565E]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'strength' | 'thermal')}
                aria-label={isAr ? 'ترتيب حسب' : 'Sort by'}
                className="w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2.5 text-xs font-semibold text-[#1C1E22]"
              >
                <option value="default">{isAr ? 'الترتيب الافتراضي' : 'Default Catalog Order'}</option>
                <option value="strength">{isAr ? 'الأعلى مقاومة للضغط (MPa)' : 'Highest Compressive Strength'}</option>
                <option value="thermal">{isAr ? 'الأفضل عزلاً حرارياً (U-Value)' : 'Best Thermal Insulation (U-Value)'}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-[#52565E]">{isAr ? 'النوع:' : 'Structure:'}</span>
            {[
              { val: 'all', ar: 'الكل', en: 'All' },
              { val: 'hollow', ar: 'مفرغ', en: 'Hollow' },
              { val: 'solid', ar: 'مصمت', en: 'Solid' },
              { val: 'insulated', ar: 'معزول شريحة', en: 'Insulated Strip' },
              { val: 'sandwich', ar: 'مضلع ساندويش', en: 'Ribbed Sandwich' },
              { val: 'plumbing', ar: 'سباكة U', en: 'Plumbing U' },
            ].map((s) => (
              <button
                key={s.val}
                type="button"
                onClick={() => setStructure(s.val as 'all' | BlockStructureType)}
                className={`min-h-[44px] rounded-[2px] border px-3.5 font-medium cursor-pointer ${
                  structure === s.val
                    ? 'border-[#E85D24] bg-[#E85D24] text-[#1C1E22] font-bold'
                    : 'border-[#CFCAC0] bg-white text-[#1C1E22]'
                }`}
              >
                {isAr ? s.ar : s.en}
              </button>
            ))}

            <span className="ms-2 font-bold text-[#52565E]">{isAr ? 'المقاس:' : 'Size:'}</span>
            {allSizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSizeFilter(sz)}
                dir="ltr"
                className={`min-h-[44px] rounded-[2px] border px-3.5 font-mono-spec cursor-pointer ${
                  sizeFilter === sz
                    ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC]'
                    : 'border-[#CFCAC0] bg-white text-[#1C1E22]'
                }`}
              >
                {sz === 'all' ? (isAr ? 'الكل' : 'All') : `${sz} cm`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="border border-dashed border-[#B8B3A8] bg-white p-12 text-center space-y-4">
              <p className="text-base font-bold text-[#1C1E22]">
                {isAr ? 'لم يتم العثور على منتجات تطابق الفلاتر المحددة.' : 'No masonry products match your active filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isAr ? 'إعادة ضبط جميع الفلاتر' : 'Reset All Filters'}</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((fam) => {
                const activeVar =
                  sizeFilter !== 'all'
                    ? fam.variants.find((v) => v.sizeLabel === sizeFilter) || fam.variants[0]
                    : fam.variants[0];
                return (
                  <article
                    key={fam.id}
                    className="flex flex-col justify-between border border-[#CFCAC0] bg-white hover:border-[#383B40] transition-colors"
                  >
                    <div>
                      <div className="relative aspect-[4/3] border-b border-[#CFCAC0] bg-white p-4 flex items-center justify-center">
                        <img
                          src={fam.mainPhoto}
                          alt={isAr ? fam.nameAr : fam.nameEn}
                          className="max-h-full max-w-full object-contain"
                        />
                        <div className="absolute top-3 start-3 flex gap-1.5">
                          <span className="rounded-[2px] bg-[#1C1E22] px-2 py-0.5 text-[11px] font-mono-spec text-[#F3F1EC]">
                            {fam.id}
                          </span>
                          {fam.isNewRelease && (
                            <span className="rounded-[2px] bg-[#E85D24] px-2 py-0.5 text-[11px] font-bold text-[#1C1E22]">
                              {isAr ? 'جديد' : 'NEW'}
                            </span>
                          )}
                        </div>
                        <span className="absolute top-3 end-3 inline-flex items-center gap-1 rounded-[2px] border border-[#CFCAC0] bg-[#F3F1EC] px-2 py-0.5 text-[11px] font-semibold text-[#1C1E22]">
                          <Box className="h-3 w-3 text-[#A8360E]" aria-hidden="true" />{' '}
                          {isAr ? 'مجسم 3D' : '3D GLB'}
                        </span>
                      </div>

                      <div className="p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#A8360E]">
                          <span>{isAr ? fam.shortTagAr : fam.shortTagEn}</span>
                          {fam.hasExplodedCore && (
                            <span className="inline-flex items-center gap-1 text-[#2D5A7B]">
                              <Layers className="h-3.5 w-3.5" /> {isAr ? 'قلب عازل' : 'Insulated'}
                            </span>
                          )}
                        </div>
                        <h2 className="mt-1 text-lg font-bold text-[#1C1E22]">
                          <Link href={`/products/${fam.slug}`} className="hover:text-[#A8360E]">
                            {isAr ? fam.nameAr : fam.nameEn}
                          </Link>
                        </h2>
                        <p className="mt-2 text-xs text-[#52565E] line-clamp-2">
                          {isAr ? fam.descriptionAr : fam.descriptionEn}
                        </p>

                        {/* Available Sizes */}
                        <div className="mt-3 flex flex-wrap gap-1" dir="ltr">
                          {fam.variants.map((v) => (
                            <span
                              key={v.sku}
                              className="rounded-[2px] border border-[#CFCAC0] bg-[#F3F1EC] px-1.5 py-0.5 text-[11px] font-mono-spec text-[#1C1E22]"
                            >
                              {v.sizeLabel}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E5E1D8] pt-3 text-[11px]">
                          <div>
                            <div className="text-[#5A5E66]">{isAr ? 'مقاومة الضغط' : 'STRENGTH'}</div>
                            <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">{activeVar.compressiveStrengthMpa || '—'}</div>
                          </div>
                          <div>
                            <div className="text-[#5A5E66]">{isAr ? 'الوزن' : 'WEIGHT'}</div>
                            <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">{activeVar.weightKg || '—'}</div>
                          </div>
                          <div>
                            <div className="text-[#5A5E66]">{isAr ? 'العزل الحراري' : 'U-VALUE'}</div>
                            <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">{activeVar.thermalUValue || '—'}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 border-t border-[#CFCAC0]">
                      <Link
                        href={`/products/${fam.slug}`}
                        className="flex min-h-[44px] items-center justify-center border-e border-[#CFCAC0] text-xs font-bold text-[#1C1E22] hover:bg-[#E5E1D8]"
                      >
                        {isAr ? 'التفاصيل ومعاينة 3D' : 'Details & 3D'}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          addToBasket({
                            sku: activeVar.sku,
                            familySlug: fam.slug,
                            nameAr: fam.nameAr,
                            nameEn: fam.nameEn,
                            sizeLabel: activeVar.sizeLabel,
                            category: fam.category,
                            photo: fam.mainPhoto,
                          })
                        }
                        className="flex min-h-[44px] items-center justify-center bg-[#F3F1EC] text-xs font-bold text-[#A8360E] hover:bg-[#E85D24] hover:text-[#1C1E22] cursor-pointer"
                      >
                        {isAr ? '+ أضف للتسعير' : '+ Add to Quote'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
