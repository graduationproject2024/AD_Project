'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Box, ArrowUpDown, RotateCcw } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, type MaterialCategory, type BlockStructureType } from '@/data/products';
import { normalizeDigits } from '@/lib/quote-validation';

export default function ProductsCatalogPage() {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | MaterialCategory>('all');
  const [structure, setStructure] = useState<'all' | BlockStructureType>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'default' | 'strength' | 'thermal'>('default');

  // Support deep link ?category=cement|volcanic cleanly on client navigation
  useEffect(() => {
    const paramCat = new URLSearchParams(window.location.search).get('category');
    if (paramCat === 'cement' || paramCat === 'volcanic') {
      setCategory(paramCat);
    }
  }, []);

  const allSizes = ['all', '10×20×40', '15×20×40', '20×20×40', '25×20×40', '30×20×40'];

  const filtered = useMemo(() => {
    const q = normalizeDigits(query).trim().toLowerCase();
    const list = PRODUCT_FAMILIES.filter((fam) => {
      if (category !== 'all' && fam.category !== category) return false;
      if (structure !== 'all' && fam.structureType !== structure) return false;
      if (sizeFilter !== 'all' && !fam.variants.some((v) => v.sizeLabel === sizeFilter)) return false;
      if (q) {
        const hay = `${fam.id} ${fam.nameAr} ${fam.nameEn} ${fam.descriptionAr} ${fam.descriptionEn} ${fam.variants.map((v) => `${v.sizeLabel} ${v.sku}`).join(' ')}`.toLowerCase();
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
    <div className="bg-[#F3F1EC] min-h-screen text-[#1C1E22]">
      {/* Daylight Architectural Masthead (No dark banner slab per CF-011) */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1E22]">
              {isAr ? 'كتالوج البلوك الأسمنتي والبركاني' : 'Cement & Volcanic Masonry Catalog'}
            </h1>
            <p className="mt-3 text-base text-[#52565E] leading-[1.78]">
              {isAr
                ? 'جميع منتجات مصنع أنس الدهلوي (15 عائلة · 37 مقاساً معتمداً) موثقة من الملف التعريفي الرسمي مع معاينة ثلاثية الأبعاد تفاعلية لكل مقاس.'
                : 'Complete factory catalog spanning 15 structural and thermal families (37 sizes) documented directly from official datasheets with interactive 3D inspection.'}
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Filter Toolbar */}
      <section className="border-b border-[#CFCAC0] bg-[#EFECE6] py-5">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="grid gap-3 md:grid-cols-12 items-center">
            <div className="md:col-span-5 relative">
              <Search className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 h-4 w-4 text-[#52565E]" aria-hidden="true" />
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
                      ? 'border-[#1C1E22] bg-[#1C1E22] text-[#FFFFFF]'
                      : 'border-[#B8B3A8] bg-white text-[#1C1E22] hover:border-[#383B40]'
                  }`}
                >
                  {isAr ? c.ar : c.en}
                </button>
              ))}
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 shrink-0 text-[#52565E]" aria-hidden="true" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'default' | 'strength' | 'thermal')}
                aria-label={isAr ? 'ترتيب حسب' : 'Sort by'}
                className="w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-white px-2.5 text-xs font-semibold text-[#1C1E22]"
              >
                <option value="default">{isAr ? 'الترتيب الافتراضي' : 'Default Catalog Order'}</option>
                <option value="strength">{isAr ? 'الأعلى مقاومة للضغط (MPa)' : 'Highest Compressive Strength'}</option>
                <option value="thermal">{isAr ? 'الأفضل عزلاً حرارياً' : 'Lowest Thermal Figure'}</option>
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
                    : 'border-[#CFCAC0] bg-white text-[#1C1E22] hover:border-[#383B40]'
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
                    ? 'border-[#1C1E22] bg-[#1C1E22] text-[#FFFFFF]'
                    : 'border-[#CFCAC0] bg-white text-[#1C1E22] hover:border-[#383B40]'
                }`}
              >
                {sz === 'all' ? (isAr ? 'الكل' : 'All') : `${sz} cm`}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Borderless Studio Catalog Plates */}
      <section className="py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="border-y border-[#CFCAC0] bg-white p-12 text-center space-y-4">
              <p className="text-base font-bold text-[#1C1E22]">
                {isAr ? 'لم يتم العثور على منتجات تطابق الفلاتر المحددة.' : 'No masonry products match your active filters.'}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isAr ? 'إعادة ضبط جميع الفلاتر' : 'Reset All Filters'}</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((fam) => {
                const activeVar =
                  sizeFilter !== 'all'
                    ? fam.variants.find((v) => v.sizeLabel === sizeFilter) || fam.variants[0]
                    : fam.variants[0];
                return (
                  <article
                    key={fam.id}
                    className="flex flex-col justify-between border-b border-[#CFCAC0] pb-6"
                  >
                    <div>
                      <Link href={`/products/${fam.slug}`} className="bg-[#F6F4EF] aspect-[4/3] p-5 flex items-center justify-center overflow-hidden group">
                        <img
                          src={fam.mainPhoto}
                          alt={isAr ? fam.nameAr : fam.nameEn}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </Link>

                      <div className="pt-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-spec font-semibold text-[#A8360E]" dir="ltr">
                            {fam.id}
                            {fam.isNewRelease ? ` · ${isAr ? 'إصدار جديد' : 'New'}` : ''}
                          </span>
                          <span className="text-[#5A5E66]">
                            {isAr
                              ? fam.variants.length === 1
                                ? 'مقاس واحد'
                                : fam.variants.length === 2
                                ? 'مقاسان'
                                : `${fam.variants.length} مقاسات`
                              : `${fam.variants.length} ${fam.variants.length === 1 ? 'size' : 'sizes'}`}
                          </span>
                        </div>

                        <h2 className="text-lg font-bold text-[#1C1E22]">
                          <Link href={`/products/${fam.slug}`} className="hover:text-[#A8360E]">
                            {isAr ? fam.nameAr : fam.nameEn}
                          </Link>
                        </h2>

                        <p className="text-xs sm:text-sm text-[#52565E] line-clamp-2 leading-relaxed">
                          {isAr ? fam.descriptionAr : fam.descriptionEn}
                        </p>

                        {/* Available Sizes List */}
                        <div className="pt-1 text-xs font-mono-spec text-[#5A5E66]" dir="ltr">
                          {fam.variants.map((v) => v.sizeLabel).join(' · ')} cm
                        </div>

                        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#CFCAC0]/70 pt-3 text-xs">
                          <div>
                            <div className="text-[#5A5E66] text-[11px]">{isAr ? 'مقاومة الضغط' : 'Strength'}</div>
                            <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                              {activeVar.compressiveStrengthMpa || '—'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[#5A5E66] text-[11px]">{isAr ? 'الوزن' : 'Weight'}</div>
                            <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                              {activeVar.weightKg || '—'}
                            </div>
                          </div>
                          <div>
                            <div className="text-[#5A5E66] text-[11px]">{isAr ? 'القيمة الحرارية' : 'Thermal'}</div>
                            <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                              {activeVar.thermalUValue || '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2">
                      <Link
                        href={`/products/${fam.slug}`}
                        className="flex flex-1 min-h-[44px] items-center justify-center gap-1.5 rounded-[4px] border border-[#383B40] bg-white px-3 text-xs font-bold text-[#1C1E22] hover:bg-[#EFECE6]"
                      >
                        <Box className="h-3.5 w-3.5 text-[#A8360E]" aria-hidden="true" />
                        <span>{isAr ? 'التفاصيل و 3D' : 'Specs & 3D'}</span>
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
                        className="flex flex-1 min-h-[44px] items-center justify-center rounded-[4px] bg-[#E85D24] px-3 text-xs font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
                      >
                        {isAr ? '+ أضف للتسعير' : '+ Add to Quote'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Honest Thermal Data Provenance Footnote */}
          <p className="mt-12 border-t border-[#CFCAC0] pt-5 text-xs text-[#5A5E66] max-w-4xl leading-relaxed">
            {isAr
              ? 'القيم الحرارية والفيزيائية منقولة نصياً كما وردت في بطاقات الملف التعريفي الرسمي للمصنع (بعض الصفحات تطبع القيمة بوحدة W/m·K تحت مسمى U-Value). لحسابات كود البناء السعودي SBC 601/602 للجدار الكامل، يُرجى طلب تقارير المختبر المعتمدة من فريق المبيعات.'
              : 'Thermal and physical figures reflect the official factory profile sheets verbatim (several sheets print W/m·K conductivity units under a U-Value label). For full SBC 601/602 wall-assembly transmittance calculations including mortar and plaster layers, request certified laboratory test reports from sales.'}
          </p>
        </div>
      </section>
    </div>
  );
}
