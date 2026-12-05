'use client';

import React from 'react';
import { Award, Building2, Target, Compass } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export default function AboutPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'عن مصنع أنس الدهلوي' : 'ABOUT THE FACTORY'}
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">
            {isAr ? COMPANY_INFO.brandNameAr : COMPANY_INFO.brandNameEn}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-[#C5C2BA]">
            {isAr
              ? 'مصنع وطني متخصص في تصنيع جميع مقاسات البلوك الأسمنتي والبركاني وفق أعلى معايير الجودة، لخدمة المشاريع السكنية والتجارية والصناعية والحكومية ومشاريع البنية التحتية في المملكة العربية السعودية.'
              : 'A specialized Saudi manufacturer producing concrete and volcanic masonry blocks across standard and thermally insulated sizes for residential, commercial, industrial, and public infrastructure projects.'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        {/* Vision, Mission, Chairman's Message */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="border border-[#CFCAC0] bg-white p-6 space-y-3">
            <Compass className="h-6 w-6 text-[#A8360E]" />
            <h2 className="text-lg font-bold text-[#1C1E22]">{isAr ? 'رؤيتنا' : 'Our Vision'}</h2>
            <p className="text-sm text-[#52565E] leading-relaxed">
              {isAr ? COMPANY_INFO.visionAr : COMPANY_INFO.visionEn}
            </p>
          </div>

          <div className="border border-[#CFCAC0] bg-white p-6 space-y-3">
            <Target className="h-6 w-6 text-[#A8360E]" />
            <h2 className="text-lg font-bold text-[#1C1E22]">{isAr ? 'رسالتنا' : 'Our Mission'}</h2>
            <p className="text-sm text-[#52565E] leading-relaxed">
              {isAr ? COMPANY_INFO.missionAr : COMPANY_INFO.missionEn}
            </p>
          </div>

          <div className="border border-[#383B40] bg-[#2B2E33] text-[#F3F1EC] p-6 space-y-3">
            <Award className="h-6 w-6 text-[#F27642]" />
            <h2 className="text-lg font-bold">{isAr ? 'كلمة رئيس مجلس الإدارة' : "Chairman's Message"}</h2>
            <p className="text-sm text-[#C5C2BA] leading-relaxed">
              {isAr
                ? 'نفخر في مصنع أنس الدهلوي بما حققناه من حضور صناعي بفضل الالتزام المستمر بالجودة والابتكار والاستثمار في الكفاءات الوطنية والتقنيات الحديثة مواكبةً لرؤية المملكة 2030.'
                : 'We take pride in our commitment to quality, innovation, investing in advanced manufacturing technology and national Saudi talent in alignment with Saudi Vision 2030.'}
            </p>
          </div>
        </section>

        {/* Core Values & Target Sectors */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="border border-[#CFCAC0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#1C1E22] mb-4">{isAr ? 'قيمنا الجوهرية' : 'Core Values'}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {COMPANY_INFO.values.map((v, i) => (
                <div key={i} className="border border-[#E5E1D8] bg-[#F3F1EC] p-3 text-center text-sm font-bold text-[#1C1E22]">
                  {isAr ? v.ar : v.en}
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#CFCAC0] bg-white p-6">
            <h2 className="text-lg font-bold text-[#1C1E22] mb-4">{isAr ? 'القطاعات المستهدفة' : 'Target Sectors'}</h2>
            <div className="grid grid-cols-2 gap-3">
              {COMPANY_INFO.targetSectors.map((sec, i) => (
                <div key={i} className="flex items-center gap-2 border border-[#E5E1D8] bg-[#F3F1EC] p-3 text-xs font-semibold text-[#1C1E22]">
                  <Building2 className="h-4 w-4 text-[#A8360E] shrink-0" />
                  <span>{isAr ? sec.ar : sec.en}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partners & Reference Projects */}
        <section className="border border-[#CFCAC0] bg-white p-6 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-[#1C1E22]">
              {isAr ? 'شركاء النجاح والجهات المستفيدة' : 'Verified Partners & Reference Projects'}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {COMPANY_INFO.referenceProjects.map((rp, i) => (
                <span key={i} className="rounded-[2px] bg-[#E5E1D8] px-3 py-1.5 text-xs font-bold text-[#1C1E22]">
                  {isAr ? rp.ar : rp.en}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {COMPANY_INFO.partners.map((p) => (
              <div
                key={p.id}
                className={`flex flex-col items-center justify-center border border-[#CFCAC0] p-4 ${
                  p.darkBg ? 'bg-[#173952] text-white' : 'bg-[#F3F1EC] text-[#1C1E22]'
                }`}
              >
                <img src={p.logo} alt={isAr ? p.nameAr : p.nameEn} className="h-14 w-auto object-contain" />
                <span className="mt-2 text-center text-[11px] font-medium">
                  {isAr ? p.nameAr : p.nameEn}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
