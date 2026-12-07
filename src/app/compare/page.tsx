'use client';

import React, { Suspense, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useApp } from '@/lib/i18n';
import { PRODUCT_FAMILIES, getAllVariants } from '@/data/products';

const DynamicComparison3DViewer = dynamic(
  () => import('@/components/Comparison3DViewer').then((m) => m.Comparison3DViewer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] sm:h-[460px] w-full border border-[#CFCAC0] bg-[#F6F4EF]" />
    ),
  }
);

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
    { ar: 'معامل الأداء الحراري', en: 'Thermal Rating', fn: (s) => s.variant.thermalUValue || '—' },
    { ar: 'الوزن التقديري', en: 'Weight', fn: (s) => s.variant.weightKg || '—' },
    { ar: 'الكثافة الجافة', en: 'Dry Density', fn: (s) => s.variant.dryDensityKgM3 || '—' },
    { ar: 'مقاومة الحريق', en: 'Fire Resistance', fn: (s) => s.variant.fireResistanceHours || '—' },
    { ar: 'نسبة امتصاص الماء', en: 'Water Absorption', fn: (s) => s.variant.absorptionPct || '—' },
    { ar: 'العزل الصوتي', en: 'Acoustic (dB)', fn: (s) => s.variant.soundInsulationDb || '—' },
  ];

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-20 text-[#1C1E22]">
      {/* Daylight Architectural Comparison Masthead */}
      <section className="bg-[#FFFFFF] border-b border-[#CFCAC0] py-6 sm:py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold text-[#A8360E]">
            {isAr ? 'مقارنة هندسية بمقياس فيزيائي حقيقي 1:1' : '1:1 PHYSICAL SCALE & SPECIFICATION COMPARISON'}
          </p>
          <h1 className="mt-1.5 text-xl sm:text-4xl font-bold text-[#1C1E22]">
            {isAr ? 'مقارنة المنتجات والمقاسات والأداء الحراري' : 'Compare Block Scale, Strength & Thermal Performance'}
          </h1>
          <p className="mt-1.5 hidden sm:block max-w-2xl text-sm text-[#52565E]">
            {isAr
              ? 'اختر حتى ثلاثة بلوكات من الكتالوج لمقارنة أبعادها الحقيقية جنباً إلى جنب مع القيم المخبرية الرسمية.'
              : 'Select up to three blocks from the factory catalog to inspect their true physical proportions alongside official ratings.'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:pt-8 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Specimen Selectors */}
        <div className="grid gap-2.5 sm:gap-4 md:grid-cols-3">
          {[
            { label: isAr ? 'المنتج الأول (A)' : 'Specimen A', val: skuA, set: setSkuA },
            { label: isAr ? 'المنتج الثاني (B)' : 'Specimen B', val: skuB, set: setSkuB },
            { label: isAr ? 'المنتج الثالث (C)' : 'Specimen C', val: skuC, set: setSkuC },
          ].map((slot, idx) => (
            <label key={idx} className="block border border-[#CFCAC0] bg-[#FFFFFF] p-2.5 sm:p-4">
              <span className="text-xs font-bold text-[#A8360E]">{slot.label}</span>
              <select
                value={slot.val}
                onChange={(e) => slot.set(e.target.value)}
                className="mt-1.5 w-full min-h-[44px] rounded-[2px] border border-[#B8B3A8] bg-[#F6F4EF] px-2.5 text-xs font-semibold text-[#1C1E22]"
              >
                {PRODUCT_FAMILIES.map((f) =>
                  f.variants.map((v) => (
                    <option key={v.sku} value={v.sku}>
                      {isAr ? `${f.id} · \u2066${v.sizeLabel}\u2069 — ${f.nameAr}` : `${f.id} · ${v.sizeLabel} — ${f.nameEn}`}
                    </option>
                  ))
                )}
              </select>
            </label>
          ))}
        </div>

        {/* Side-by-Side 1:1 Scale Studio Viewport */}
        <DynamicComparison3DViewer
          locale={locale}
          items={selected.map((s) => ({
            sku: s.variant.sku,
            glbUrl: s.variant.glbModel,
            concreteMaterial: s.family.concreteMaterial,
            insulationCore: s.family.insulationCore,
            label: isAr ? s.family.nameAr : s.family.nameEn,
          }))}
        />

        {/* Mobile Stacked Architectural Spec Sheets (< md) */}
        <div className="space-y-4 md:hidden">
          {selected.map((s, idx) => (
            <article key={`${s.variant.sku}-${idx}`} className="border border-[#CFCAC0] bg-[#FFFFFF]">
              <div className="border-b border-[#CFCAC0] bg-[#EFECE6] p-4">
                <div className="text-xs font-mono-spec font-bold text-[#A8360E]" dir="ltr">
                  {s.variant.sku} · {s.variant.sizeLabel} cm
                </div>
                <h2 className="mt-1 text-base font-bold text-[#1C1E22]">
                  {isAr ? s.family.nameAr : s.family.nameEn}
                </h2>
              </div>
              <dl className="divide-y divide-[#EFECE6] text-xs">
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
                  className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-4 text-xs font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
                >
                  {isAr ? '+ أضف للسلة' : '+ Add to Quote'}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Desktop Comparison Matrix Table (md+) */}
        <div className="hidden md:block overflow-x-auto border border-[#CFCAC0] bg-[#FFFFFF]">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#EFECE6] text-[#1C1E22]">
              <tr>
                <th className="p-3.5 text-start font-bold border-b border-[#CFCAC0]">
                  {isAr ? 'المعيار الهندسي' : 'Specification'}
                </th>
                {selected.map((s, i) => (
                  <th key={i} className="p-3.5 text-start font-bold border-b border-s border-[#CFCAC0]">
                    <div>{isAr ? s.family.nameAr : s.family.nameEn}</div>
                    <div className="font-mono-spec text-[11px] text-[#A8360E]" dir="ltr">
                      {s.variant.sku} · {s.variant.sizeLabel} cm
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {specRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="p-3.5 font-semibold text-[#52565E]">{isAr ? row.ar : row.en}</td>
                  {selected.map((s, j) => (
                    <td key={j} className="p-3.5 border-s border-[#EFECE6] font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">
                      {row.fn(s)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-3.5 font-semibold text-[#52565E]">{isAr ? 'إجراء' : 'Action'}</td>
                {selected.map((s, j) => (
                  <td key={j} className="p-3.5 border-s border-[#EFECE6]">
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
                      className="min-h-[44px] rounded-[4px] bg-[#E85D24] px-4 text-xs font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer transition-colors"
                    >
                      {isAr ? '+ أضف للسلة' : '+ Add to Quote'}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs text-[#52565E]">
          {isAr
            ? 'ملاحظة فنية: قيم العزل الحراري ومقاومة الضغط المعروضة مستمدة من الملف التعريفي الرسمي لمصنع أنس الدهلوي ويُعتمد إرفاق التقارير المخبرية المحدثة مع عرض السعر المعتمد.'
            : 'Technical note: Thermal performance and compressive strength figures reflect the official Anas Al-Dahlawi Factory profile; certified laboratory reports are attached with official quotations.'}
        </p>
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
