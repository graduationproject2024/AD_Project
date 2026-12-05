'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, getAllVariants } from '@/data/products';
import { Comparison3DViewer } from '@/components/Comparison3DViewer';

function CompareContent() {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';
  const searchParams = useSearchParams();
  const all = getAllVariants();

  const [skuA, setSkuA] = useState('AD-A01-20');
  const [skuB, setSkuB] = useState('AD-B01-20');
  const [skuC, setSkuC] = useState('AD-B06-25');

  useEffect(() => {
    const paramA = searchParams.get('a');
    if (paramA) {
      const match = PRODUCT_FAMILIES.find((f) => f.slug === paramA || f.id === paramA);
      if (match && match.variants[0]) {
        setSkuA(match.variants[0].sku);
      }
    }
  }, [searchParams]);

  const itemA = all.find((x) => x.variant.sku === skuA) || all[0];
  const itemB = all.find((x) => x.variant.sku === skuB) || all[1];
  const itemC = all.find((x) => x.variant.sku === skuC) || all[2];

  const selected = [itemA, itemB, itemC];

  const specRows: { ar: string; en: string; fn: (s: typeof itemA) => string }[] = [
    {
      ar: 'نوع الخام',
      en: 'Material',
      fn: (s) => (s.family.category === 'cement' ? (isAr ? 'أسمنتي' : 'Cement') : isAr ? 'بركاني' : 'Volcanic'),
    },
    { ar: 'الأبعاد القياسية', en: 'Dimensions', fn: (s) => s.variant.faceSizeMm },
    { ar: 'متوسط مقاومة الضغط', en: 'Compressive Strength', fn: (s) => s.variant.compressiveStrengthMpa || '—' },
    { ar: 'العزل الحراري U-Value', en: 'Thermal U-Value', fn: (s) => s.variant.thermalUValue || '—' },
    { ar: 'الوزن التقديري', en: 'Weight', fn: (s) => s.variant.weightKg || '—' },
    { ar: 'الكثافة الجافة', en: 'Dry Density', fn: (s) => s.variant.dryDensityKgM3 || '—' },
    { ar: 'مقاومة الحريق', en: 'Fire Resistance', fn: (s) => s.variant.fireResistanceHours || '—' },
    { ar: 'نسبة امتصاص الماء', en: 'Water Absorption', fn: (s) => s.variant.absorptionPct || '—' },
    { ar: 'العزل الصوتي', en: 'Acoustic (dB)', fn: (s) => s.variant.soundInsulationDb || '—' },
  ];

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'مختبر المقارنة الهندسية 1:1' : '1:1 PHYSICAL SCALE & SPECIFICATION COMPARISON'}
          </div>
          <h1 className="mt-1 text-3xl font-bold">
            {isAr ? 'مقارنة المنتجات والمقاسات والأداء الحراري' : 'Compare Block Scale, Strength & Thermal Performance'}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        {/* Selectors */}
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { label: isAr ? 'المنتج الأول (A)' : 'Specimen A', val: skuA, set: setSkuA },
            { label: isAr ? 'المنتج الثاني (B)' : 'Specimen B', val: skuB, set: setSkuB },
            { label: isAr ? 'المنتج الثالث (C)' : 'Specimen C', val: skuC, set: setSkuC },
          ].map((slot, idx) => (
            <label key={idx} className="block border border-[#CFCAC0] bg-white p-4">
              <span className="text-xs font-bold text-[#A8360E]">{slot.label}</span>
              <select
                value={slot.val}
                onChange={(e) => slot.set(e.target.value)}
                className="mt-2 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F3F1EC] px-2.5 text-xs font-semibold text-[#1C1E22]"
              >
                {PRODUCT_FAMILIES.map((f) =>
                  f.variants.map((v) => (
                    <option key={v.sku} value={v.sku}>
                      {isAr ? `${v.sku} · \u2066${v.sizeLabel}\u2069 — ${f.nameAr}` : `${v.sku} · ${v.sizeLabel} — ${f.nameEn}`}
                    </option>
                  ))
                )}
              </select>
            </label>
          ))}
        </div>

        {/* Side-by-Side 1:1 Scale 3D Viewport */}
        <Comparison3DViewer
          locale={locale}
          items={selected.map((s) => ({
            sku: s.variant.sku,
            glbUrl: s.variant.glbModel,
            concreteMaterial: s.family.concreteMaterial,
            insulationCore: s.family.insulationCore,
            label: isAr ? s.family.nameAr : s.family.nameEn,
          }))}
        />

        {/* Mobile Stacked Architectural Spec Sheets (< md per DESIGN.md §6.1) */}
        <div className="space-y-4 md:hidden">
          {selected.map((s, idx) => (
            <article key={`${s.variant.sku}-${idx}`} className="border border-[#CFCAC0] bg-white">
              <div className="border-b border-[#CFCAC0] bg-[#E5E1D8] p-4">
                <div className="text-xs font-mono-spec font-bold text-[#A8360E]" dir="ltr">
                  {s.variant.sku} · {s.variant.sizeLabel} cm
                </div>
                <h2 className="mt-1 text-base font-bold text-[#1C1E22]">
                  {isAr ? s.family.nameAr : s.family.nameEn}
                </h2>
              </div>
              <dl className="divide-y divide-[#E5E1D8] text-xs">
                {specRows.map((row, rIdx) => (
                  <div key={rIdx} className="flex items-center justify-between gap-2 px-4 py-2.5">
                    <dt className="font-semibold text-[#52565E]">{isAr ? row.ar : row.en}</dt>
                    <dd className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                      {row.fn(s)}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-[#CFCAC0] p-4">
                <button
                  type="button"
                  onClick={() =>
                    addToBasket({
                      sku: s.variant.sku,
                      familySlug: s.family.slug,
                      nameAr: s.family.nameAr,
                      nameEn: s.family.nameEn,
                      sizeLabel: s.variant.sizeLabel,
                      category: s.family.category,
                      photo: s.family.mainPhoto,
                    })
                  }
                  className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-4 text-xs font-bold text-[#1C1E22] cursor-pointer"
                >
                  {isAr ? '+ أضف للسلة' : '+ Add to Quote'}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop Comparison Matrix Table (md+) */}
        <div className="hidden md:block overflow-x-auto border border-[#CFCAC0] bg-white">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#E5E1D8] text-[#1C1E22]">
              <tr>
                <th className="p-3 text-start font-bold border-b border-[#CFCAC0]">
                  {isAr ? 'المعيار الهندسي' : 'Specification'}
                </th>
                {selected.map((s, i) => (
                  <th key={i} className="p-3 text-start font-bold border-b border-s border-[#CFCAC0]">
                    <div>{isAr ? s.family.nameAr : s.family.nameEn}</div>
                    <div className="font-mono-spec text-[11px] text-[#A8360E]" dir="ltr">
                      {s.variant.sku} · {s.variant.sizeLabel} cm
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8]">
              {specRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-3 font-semibold text-[#52565E]">{isAr ? row.ar : row.en}</td>
                  {selected.map((s, j) => (
                    <td key={j} className="p-3 border-s border-[#E5E1D8] font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                      {row.fn(s)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-3 font-semibold text-[#52565E]">{isAr ? 'إجراء' : 'Action'}</td>
                {selected.map((s, j) => (
                  <td key={j} className="p-3 border-s border-[#E5E1D8]">
                    <button
                      type="button"
                      onClick={() =>
                        addToBasket({
                          sku: s.variant.sku,
                          familySlug: s.family.slug,
                          nameAr: s.family.nameAr,
                          nameEn: s.family.nameEn,
                          sizeLabel: s.variant.sizeLabel,
                          category: s.family.category,
                          photo: s.family.mainPhoto,
                        })
                      }
                      className="min-h-[44px] rounded-[2px] bg-[#E85D24] px-4 text-xs font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
                    >
                      {isAr ? '+ أضف للسلة' : '+ Add to Quote'}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F1EC]" />}>
      <CompareContent />
    </Suspense>
  );
}
