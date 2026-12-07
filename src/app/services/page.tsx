'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Box, Calculator } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export default function ServicesPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const pillars = [
    {
      code: '01',
      titleAr: 'التوريد للمشاريع الكبرى والتنموية',
      titleEn: 'High-Capacity Project Supply',
      descAr:
        'تغطية احتياجات المشاريع السكنية والتجارية والصناعية والحكومية ومشاريع البنية التحتية بطاقة إنتاجية تصل إلى 50,000 بلوك يومياً مع جدول توريد منتظم.',
      descEn:
        'Scheduled high-volume supply for residential, commercial, industrial, government, and infrastructure works backed by 50,000 blocks/day automated plant capacity.',
      metaAr: 'طاقة إنتاجية: 50,000 بلوك/يوم',
      metaEn: 'Capacity: 50,000 blocks/day',
    },
    {
      code: '02',
      titleAr: 'التصنيع حسب المواصفات الفنية الخاصة',
      titleEn: 'Custom Specification Manufacturing',
      descAr:
        'إمكانية تصنيع المنتجات وفق المواصفات الفنية ومتطلبات العملاء وكراسات الشروط المعتمدة، بما يطابق معايير الهيئة السعودية للمواصفات والمقاييس والجودة (SASO).',
      descEn:
        'Custom concrete mixes, sizes, and compressive strength grades engineered to tender specifications in full compliance with SASO standards.',
      metaAr: 'مطابق لمواصفات SASO',
      metaEn: 'SASO Compliant Production',
    },
    {
      code: '03',
      titleAr: 'النقل المباشر بأسطول الشاحنات المزودة بالرافعات',
      titleEn: 'Direct Crane-Truck Fleet Delivery',
      descAr:
        'خدمة توصيل وتنزيل ميدانية مباشرة إلى مواقع العمل عبر أسطول شاحنات المصنع المجهز بالرافعات، مع التحميل المنظم على طبليات لضمان سلامة المنتج.',
      descEn:
        'Palletized site delivery and hydraulic crane unloading directly to project jobsites across Al-Madinah and Saudi regions.',
      metaAr: 'تفريغ ميداني بالرافعات',
      metaEn: 'On-Site Crane Unloading',
    },
    {
      code: '04',
      titleAr: 'الاستشارات الهندسية وفحوصات الجودة',
      titleEn: 'Engineering Advisory & Quality Testing',
      descAr:
        'دعم المهندسين والمقاولين في اختيار مقاسات البلوك الأسمنتي والبركاني والعازل بالشرائح والساندويش المضلّع وفق متطلبات العزل ومقاومة الأحمال.',
      descEn:
        'Technical assistance helping architects and contractors select structural concrete, volcanic scoria, and dovetail sandwich blocks aligned to project requirements.',
      metaAr: 'ISO 41001 · 14001 · 45001',
      metaEn: 'ISO 41001 · 14001 · 45001',
    },
  ];

  const workflow = [
    {
      step: '01',
      ar: 'تحديد الأصناف والمقاسات والكميات التقديرية عبر المعرض ثلاثي الأبعاد أو جدول المقارنة.',
      en: 'Specify block families, dimensions, and estimated quantities using our 3D Showroom and Comparison tools.',
    },
    {
      step: '02',
      ar: 'إرسال طلب عرض سعر رسمي واستلام الرقم المرجعي الفوري للمتابعة.',
      en: 'Submit a structured quotation request and receive an instant tracking reference ID.',
    },
    {
      step: '03',
      ar: 'جدولة خطوط الإنتاج الآلية وتطبيق اختبارات الضغط والأبعاد لكل دفعة.',
      en: 'Automated production line allocation with laboratory compressive strength and dimensional checks.',
    },
    {
      step: '04',
      ar: 'التحميل على طبليات والتوصيل المنتظم إلى موقع المشروع حسب المواعيد المحددة.',
      en: 'Palletized staging and scheduled crane-truck delivery to your project site.',
    },
  ];

  return (
    <div className="bg-[#F3F1EC] min-h-screen text-[#1C1E22]">
      {/* Daylight Architectural Masthead */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1E22]">
              {isAr ? 'الخدمات الصناعية والتوريد للمشاريع والمقاولين' : 'Industrial Supply, Custom Manufacturing & Logistics'}
            </h1>
            <p className="mt-3 text-base text-[#52565E] leading-[1.78]">
              {isAr
                ? 'نوفّر حلولاً موثوقة تلبي احتياجات المشاريع من مرحلة التوريد والتصنيع حسب المواصفات وحتى التنزيل في الموقع.'
                : 'Reliable project solutions spanning custom technical manufacturing, laboratory quality assurance, and crane-truck site delivery.'}
            </p>
          </div>
        </div>
      </section>

      {/* Open Editorial Pillars Grid */}
      <section className="py-16 sm:py-20 bg-[#F3F1EC]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
          {pillars.map((p) => (
            <div key={p.code} className="border-b border-[#CFCAC0] pb-6 space-y-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-mono-spec text-xs font-bold text-[#A8360E]" dir="ltr">
                  {p.code}
                </span>
                <span className="text-xs font-semibold text-[#5A5E66]">
                  {isAr ? p.metaAr : p.metaEn}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#1C1E22]">
                {isAr ? p.titleAr : p.titleEn}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#52565E]">
                {isAr ? p.descAr : p.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Service Commitments (PDF p.3) + Logistics Photo */}
      <section className="py-16 sm:py-20 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl font-bold text-[#1C1E22]">
              {isAr ? 'التزامات فريقنا في الخدمة والتسليم' : 'Our Service & Delivery Commitments'}
            </h2>
            <ul className="divide-y divide-[#CFCAC0] border-y border-[#CFCAC0]">
              {COMPANY_INFO.teamServiceBenefits.map((b, i) => (
                <li key={b.en} className="flex items-baseline gap-4 py-3 text-sm sm:text-base text-[#1C1E22]">
                  <span className="font-mono-spec text-xs font-semibold text-[#A8360E]" dir="ltr">
                    0{i + 1}
                  </span>
                  <span>{isAr ? b.ar : b.en}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6">
            <img
              src="/media/gallery/06-fleet-dispatch.jpg"
              alt={isAr ? 'تحميل وتوصيل المنتجات بأسطول المصنع' : 'Company crane-truck fleet dispatch'}
              className="aspect-[16/10] w-full object-cover bg-[#EFECE6]"
            />
          </div>
        </div>
      </section>

      {/* Supply Workflow */}
      <section className="py-16 sm:py-20 bg-[#EFECE6] border-t border-[#CFCAC0]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#CFCAC0] pb-5">
            <h2 className="text-2xl font-bold text-[#1C1E22]">
              {isAr ? 'آلية تنفيذ الطلبات من التسعير حتى التسليم' : 'Project Execution Workflow'}
            </h2>
            <div className="font-mono-spec text-xs text-[#5A5E66]" dir="ltr">
              MODON AL-MADINAH · {COMPANY_INFO.phones.join(' · ')}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map((w) => (
              <div key={w.step} className="border-b border-[#CFCAC0] pb-4">
                <div className="font-mono-spec text-base font-bold text-[#A8360E]" dir="ltr">
                  {w.step}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#1C1E22]">
                  {isAr ? w.ar : w.en}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
            >
              <span>{isAr ? 'تقديم طلب عرض سعر لمشروعك' : 'Submit a Project Quotation'}</span>
              <Arrow className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/showroom"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#383B40] bg-white px-5 text-sm font-semibold text-[#1C1E22] hover:bg-[#F6F4EF]"
            >
              <Box className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              <span>{isAr ? 'معاينة النماذج ثلاثية الأبعاد' : 'Inspect 3D Blocks'}</span>
            </Link>
            <Link
              href="/compare"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#B8B3A8] bg-white px-5 text-sm font-semibold text-[#1C1E22] hover:bg-[#F6F4EF]"
            >
              <Calculator className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              <span>{isAr ? 'جدول المقارنة الفنية' : 'Technical Comparison'}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
