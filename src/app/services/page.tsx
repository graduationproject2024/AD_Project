'use client';

import React from 'react';
import Link from 'next/link';
import { Sliders, Truck, Factory, ShieldCheck, ArrowLeft, ArrowRight, Box, Calculator } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export default function ServicesPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      icon: Factory,
      code: 'SRV-01',
      titleAr: 'التوريد للمشاريع الكبرى والتنموية',
      titleEn: 'High-Capacity Mega-Project Supply',
      descAr:
        'تغطية احتياجات المشاريع السكنية والفندقية والتعليمية في المدينة المنورة وكافة مناطق المملكة بطاقة إنتاجية تصل إلى 50,000 بلوك يومياً مع جدول توريد منتظم وموثوق.',
      descEn:
        'Scheduled high-volume supply for residential, hospitality, and Ministry projects across Saudi Arabia backed by an automated capacity of up to 50,000 blocks per day.',
      metaAr: 'طاقة إنتاجية: 50,000 بلوك/يوم',
      metaEn: 'Capacity: 50,000 blocks/day',
    },
    {
      icon: Sliders,
      code: 'SRV-02',
      titleAr: 'التصنيع حسب المواصفات الفنية الخاصة',
      titleEn: 'Custom Engineering & Tender Specifications',
      descAr:
        'تنفيذ مقاسات وكثافات ومقاومات ضغط مخصصة وفق كراسات الشروط والمواصفات المعتمدة للمقاولين والجهات الاستشارية، متوافقة مع متطلبات الهيئة السعودية للمواصفات SASO وكود البناء السعودي.',
      descEn:
        'Custom batch formulations, dimensions, and compressive strength grades manufactured to contractor tender specifications and SASO / Saudi Building Code (SBC) standards.',
      metaAr: 'العمل وفق مواصفات SASO و SBC',
      metaEn: 'Aligned with SASO & SBC',
    },
    {
      icon: Truck,
      code: 'SRV-03',
      titleAr: 'النقل المباشر بأسطول الشاحنات المزودة بالرافعات',
      titleEn: 'Direct Crane-Truck Fleet Delivery',
      descAr:
        'خدمة توصيل وتنزيل ميدانية مباشرة إلى مواقع العمل عبر أسطول شاحنات المصنع المجهز بالرافعات، مع تحميل منظم على طبليات لضمان سلامة المنتج وتقليل الفاقد في الموقع.',
      descEn:
        'Palletized site delivery and hydraulic crane unloading directly to project sites via our company fleet, reducing handling damage and site delays.',
      metaAr: 'تفريغ ميداني بالرافعات',
      metaEn: 'On-site Crane Unloading',
    },
    {
      icon: ShieldCheck,
      code: 'SRV-04',
      titleAr: 'الاستشارات الفنية واختبارات الجودة والعزل',
      titleEn: 'Technical Consultation & QA Verification',
      descAr:
        'دعم المهندسين والمكاتب الاستشارية في اختيار البلوك البركاني أو المعزول بشرائح البوليسترين (الأبيض/الأزرق) الأنسب لمعامل الانتقال الحراري U-Value ومقاومة الحريق.',
      descEn:
        'Engineering advisory for selecting volcanic scoria or EPS/XPS insulated block assemblies matched to target U-Value thermal transmittance, structural load, and fire ratings.',
      metaAr: 'معتمد ISO 41001 · 14001 · 45001',
      metaEn: 'ISO 41001/14001/45001 Certified',
    },
  ];

  const workflow = [
    {
      step: '01',
      ar: 'مراجعة الكميات والمقاسات الهندسية (مع المعرض 3D ومقارنة الأوزان)',
      en: 'Specification & quantity take-off using the 3D Showroom & comparison matrix',
    },
    {
      step: '02',
      ar: 'إصدار عرض سعر رسمي ومفصل برقم مرجعي لجدول المشاريع',
      en: 'Formal itemized quotation issued with tracking reference ID',
    },
    {
      step: '03',
      ar: 'تخصيص خطوط الإنتاج الآلية وإجراء فحوصات الضغط والأبعاد',
      en: 'Automated production scheduling and laboratory MPa & dimensional checks',
    },
    {
      step: '04',
      ar: 'التعبئة على طبليات والجدولة اليومية للتوريد إلى موقع المشروع',
      en: 'Strapped pallet dispatch and coordinated crane-truck site delivery',
    },
  ];

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'خدمات المصنع والتوريد الهندسي' : 'INDUSTRIAL SERVICES & PROJECT SUPPLY'}
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">
            {isAr ? 'الخدمات الصناعية واللوجستية للمشاريع والمقاولين' : 'End-to-End Supply, Custom Specs & Logistics'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#C5C2BA]">
            {isAr
              ? 'من الدراسة الفنية وتحديد العزل الحراري المناسب حتى التصنيع الآلي والتنزيل بالرافعات في موقع المشروع في جميع أنحاء المملكة.'
              : 'From technical thermal consultation and custom batch specification through automated production and crane-truck site unloading.'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        {/* Core Service Pillars */}
        <section className="grid gap-6 md:grid-cols-2">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.code} className="border border-[#CFCAC0] bg-white p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-[#A8360E] font-mono-spec">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {p.code}
                    </span>
                    <span className="rounded-[2px] bg-[#E5E1D8] px-2.5 py-1 text-[11px] font-semibold text-[#1C1E22]">
                      {isAr ? p.metaAr : p.metaEn}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#1C1E22]">{isAr ? p.titleAr : p.titleEn}</h2>
                  <p className="text-sm leading-relaxed text-[#52565E]">{isAr ? p.descAr : p.descEn}</p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Supply Workflow */}
        <section className="border border-[#383B40] bg-[#1C1E22] text-[#F3F1EC] p-6 sm:p-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-bold text-[#F27642]">
                {isAr ? 'مسار التعاقد والتوريد' : 'EXECUTION WORKFLOW'}
              </div>
              <h2 className="mt-1 text-2xl font-bold">
                {isAr ? 'آلية تلبية طلبات المشاريع من التسعير حتى الموقع' : 'Project Fulfillment from Quote to Jobsite'}
              </h2>
            </div>
            <div className="font-mono-spec text-xs text-[#C5C2BA]" dir="ltr">
              MODON AL-MADINAH · {COMPANY_INFO.phones.join(' · ')}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map((w) => (
              <div key={w.step} className="border border-[#383B40] bg-[#2B2E33] p-5">
                <div className="font-mono-spec text-lg font-bold text-[#F27642]">{w.step}</div>
                <p className="mt-2 text-sm leading-relaxed text-[#F3F1EC]">{isAr ? w.ar : w.en}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3 border-t border-[#383B40] pt-6">
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
            >
              <span>{isAr ? 'تقديم طلب عرض سعر لمشروعك' : 'Submit a Project Quotation'}</span>
              <Arrow className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/showroom"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#C5C2BA] px-5 text-sm font-semibold text-[#F3F1EC] hover:bg-[#2B2E33]"
            >
              <Box className="h-4 w-4 text-[#F27642]" aria-hidden="true" />
              <span>{isAr ? 'معاينة النماذج ثلاثية الأبعاد' : 'Inspect 3D Blocks'}</span>
            </Link>
            <Link
              href="/compare"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#C5C2BA] px-5 text-sm font-semibold text-[#F3F1EC] hover:bg-[#2B2E33]"
            >
              <Calculator className="h-4 w-4 text-[#F27642]" aria-hidden="true" />
              <span>{isAr ? 'جدول المقارنة الفنية' : 'Technical Comparison'}</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
