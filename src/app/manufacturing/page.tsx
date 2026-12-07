'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export default function ManufacturingPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="bg-[#F3F1EC] min-h-screen text-[#1C1E22]">
      {/* Daylight Masthead */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1E22]">
              {isAr ? 'التصنيع الآلي، ضبط الجودة، وشهادات الآيزو' : 'Automated Manufacturing, QA Lab & ISO Certifications'}
            </h1>
            <p className="mt-3 text-base text-[#52565E] leading-[1.78]">
              {isAr
                ? 'يعمل المصنع وفق منظومة إنتاج آلية متطورة بالمدينة الصناعية بالمدينة المنورة بطاقة تصل إلى 50,000 بلوك يومياً، عبر ست مراحل متكاملة من فحص الخام حتى التوريد.'
                : 'Operating automated vibro-compaction lines in Al-Madinah Industrial City (MODON) at up to 50,000 blocks daily across six verified stages from raw material testing to fleet dispatch.'}
            </p>
          </div>
        </div>
      </section>

      {/* All 6 Official Manufacturing Stages (PDF p.7) */}
      <section className="py-16 sm:py-20 bg-[#F3F1EC]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1E22]">
            {isAr ? 'مراحل التصنيع الست المعتمدة' : 'Six Official Manufacturing Stages'}
          </h2>
          <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {COMPANY_INFO.manufacturingStages.map((s) => (
              <article key={s.step} className="space-y-3 border-b border-[#CFCAC0] pb-6">
                <img
                  src={s.image}
                  alt={isAr ? s.titleAr : s.titleEn}
                  className="aspect-[16/10] w-full object-cover bg-[#E6E2D9]"
                />
                <div className="flex items-baseline gap-2.5 pt-1">
                  <span className="font-mono-spec text-xs font-bold text-[#A8360E]" dir="ltr">
                    {s.step}
                  </span>
                  <h3 className="text-lg font-bold text-[#1C1E22]">
                    {isAr ? s.titleAr : s.titleEn}
                  </h3>
                </div>
                <p className="text-sm text-[#52565E] leading-relaxed">
                  {isAr ? s.descAr : s.descEn}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Procedures & Volcanic Overview */}
      <section className="py-16 sm:py-20 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl font-bold text-[#1C1E22]">
              {isAr ? 'نظام رقابة وضبط الجودة' : 'Quality Control Procedures'}
            </h2>
            <p className="text-base text-[#52565E] leading-relaxed">
              {isAr ? COMPANY_INFO.qcOverviewAr : COMPANY_INFO.qcOverviewEn}
            </p>
            <ul className="divide-y divide-[#CFCAC0] border-y border-[#CFCAC0]">
              {COMPANY_INFO.qcProcedures.map((t, i) => (
                <li key={t.en} className="flex items-baseline gap-4 py-3 text-sm text-[#1C1E22]">
                  <span className="font-mono-spec text-xs font-bold text-[#A8360E]" dir="ltr">
                    0{i + 1}
                  </span>
                  <span>{isAr ? t.ar : t.en}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#5A5E66]">
              {isAr
                ? 'يلتزم المصنع بالمواصفات السعودية ومتطلبات الهيئة السعودية للمواصفات والمقاييس والجودة (SASO)، مع إمكانية التصنيع حسب المواصفات الفنية للمشاريع.'
                : 'Committed to SASO standards and technical tender requirements, with custom batch formulation available.'}
            </p>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl font-bold text-[#1C1E22]">
              {isAr ? 'أسطول النقل المباشر والمواد البركانية' : 'Crane-Truck Dispatch & Volcanic Aggregate'}
            </h2>
            <p className="text-base text-[#52565E] leading-relaxed">
              {isAr ? COMPANY_INFO.volcanicOverviewAr : COMPANY_INFO.volcanicOverviewEn}
            </p>
            <img
              src="/media/gallery/06-fleet-dispatch.jpg"
              alt={isAr ? 'تحميل أسطول شاحنات مصنع أنس الدهلوي' : 'Anas Al-Dahlawi fleet loading yard'}
              className="aspect-[16/10] w-full object-cover bg-[#EFECE6]"
            />
          </div>
        </div>
      </section>

      {/* Public-Safe Redacted ISO Certificates (pp. 27–29) */}
      <section className="py-16 sm:py-20 bg-[#EFECE6] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CFCAC0] pb-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1E22]">
                {isAr ? 'أنظمة الإدارة وشهادات الآيزو المعتمدة' : 'Accredited ISO Management Systems'}
              </h2>
              <p className="mt-2 text-sm text-[#52565E]">
                {isAr
                  ? 'مستخرجات عامة معتمدة لأنظمة إدارة المرافق والبيئة والسلامة المهنية (الصفحات 27–29).'
                  : 'Authorized public extracts covering facility, environmental, and occupational safety management.'}
              </p>
            </div>
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#A8360E] hover:underline"
            >
              <span>{isAr ? 'طلب تقارير المختبر والاعتمادات' : 'Request Lab Reports & Quote'}</span>
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {COMPANY_INFO.certificates.map((cert) => (
              <article key={cert.id} className="space-y-3 border-b border-[#CFCAC0] pb-5">
                <div className="bg-white p-3">
                  <img
                    src={cert.image}
                    alt={isAr ? cert.titleAr : cert.titleEn}
                    className="aspect-[4/3] w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-bold text-[#1C1E22]">
                  {isAr ? cert.titleAr : cert.titleEn}
                </h3>
                <div className="text-xs text-[#52565E] space-y-1">
                  <div>
                    <span className="font-semibold">{isAr ? 'رقم التسجيل:' : 'Reg:'}</span>{' '}
                    <span className="font-mono-spec text-[#1C1E22]" dir="ltr">{cert.regNo}</span>
                  </div>
                  <div>
                    <span className="font-semibold">{isAr ? 'جهة الاعتماد:' : 'Issuer:'}</span>{' '}
                    <span dir="ltr">{cert.issuer}</span>
                  </div>
                  <div>
                    <span className="font-semibold">{isAr ? 'الصلاحية:' : 'Valid:'}</span>{' '}
                    <span className="font-mono-spec" dir="ltr">{cert.validRange}</span>
                  </div>
                </div>
                <p className="text-xs text-[#52565E]">{isAr ? cert.noteAr : cert.noteEn}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
