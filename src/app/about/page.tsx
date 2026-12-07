'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';
import { PartnerMarquee } from '@/components/PartnerMarquee';

export default function AboutPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <div className="bg-[#F3F1EC] min-h-screen text-[#1C1E22]">
      {/* Daylight Architectural Masthead */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1E22]">
              {isAr ? COMPANY_INFO.brandNameAr : COMPANY_INFO.brandNameEn}
            </h1>
            <p className="mt-2 text-lg font-semibold text-[#A8360E]">
              {isAr ? COMPANY_INFO.sloganAr : COMPANY_INFO.sloganEn}
            </p>
            <p className="mt-3 text-base text-[#52565E] leading-[1.78]">
              {isAr ? COMPANY_INFO.welcomeAr : COMPANY_INFO.welcomeEn}
            </p>
          </div>
        </div>
      </section>

      {/* Silos Facility & Chairman Portrait Editorial Feature */}
      <section className="py-16 sm:py-20 bg-[#F3F1EC]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-4">
            <img
              src={COMPANY_INFO.chairmanPortrait}
              alt={isAr ? COMPANY_INFO.chairmanTitleAr : COMPANY_INFO.chairmanTitleEn}
              className="w-full max-w-md mx-auto aspect-square object-cover object-top bg-[#EFECE6]"
            />
          </div>
          <div className="lg:col-span-8 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1E22]">
              {isAr ? 'كلمة رئيس مجلس الإدارة' : 'Chairman’s Message'}
            </h2>
            <blockquote className="border-s-2 border-[#E0521E] ps-5 sm:ps-7 text-lg font-medium text-[#1C1E22] leading-[1.85]">
              «{isAr ? COMPANY_INFO.chairmanMessageAr : COMPANY_INFO.chairmanMessageEn}»
            </blockquote>
            <div className="text-sm font-semibold text-[#52565E]">
              — {isAr ? COMPANY_INFO.chairmanTitleAr : COMPANY_INFO.chairmanTitleEn}
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission, Future Vision & 6 Values — Unboxed Editorial */}
      <section className="py-16 sm:py-20 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-10 md:grid-cols-3 border-b border-[#CFCAC0] pb-12">
            <div className="space-y-3 border-s-2 border-[#E0521E] ps-4">
              <h2 className="text-xl font-bold text-[#1C1E22]">{isAr ? 'رؤيتنا' : 'Our Vision'}</h2>
              <p className="text-sm sm:text-base text-[#52565E] leading-relaxed">
                {isAr ? COMPANY_INFO.visionAr : COMPANY_INFO.visionEn}
              </p>
            </div>

            <div className="space-y-3 border-s-2 border-[#383B40] ps-4">
              <h2 className="text-xl font-bold text-[#1C1E22]">{isAr ? 'رسالتنا' : 'Our Mission'}</h2>
              <p className="text-sm sm:text-base text-[#52565E] leading-relaxed">
                {isAr ? COMPANY_INFO.missionAr : COMPANY_INFO.missionEn}
              </p>
            </div>

            <div className="space-y-3 border-s-2 border-[#B8B3A8] ps-4">
              <h2 className="text-xl font-bold text-[#1C1E22]">{isAr ? 'الالتزام برؤية 2030' : 'Vision 2030 Pledge'}</h2>
              <p className="text-sm sm:text-base text-[#52565E] leading-relaxed">
                {isAr ? COMPANY_INFO.vision2030Ar : COMPANY_INFO.vision2030En}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold text-[#1C1E22]">{isAr ? 'قيمنا الجوهرية' : 'Core Values'}</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {COMPANY_INFO.values.map((v, i) => (
                <div key={v.en} className="border-b border-[#CFCAC0] pb-3.5">
                  <div className="font-mono-spec text-xs font-semibold text-[#A8360E]" dir="ltr">
                    0{i + 1}
                  </div>
                  <div className="mt-1.5 text-lg font-bold text-[#1C1E22]">
                    {isAr ? v.ar : v.en}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Team + Target Sectors (PDF p.5) */}
      <section className="py-16 sm:py-20 bg-[#F3F1EC] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1E22]">
              {isAr ? 'فريق العمل' : 'Our Team'}
            </h2>
            <p className="text-base text-[#52565E] leading-[1.82]">
              {isAr ? COMPANY_INFO.teamMessageAr : COMPANY_INFO.teamMessageEn}
            </p>
            <h3 className="text-lg font-bold text-[#1C1E22] pt-3">
              {isAr ? 'القطاعات المستهدفة' : 'Target Construction Sectors'}
            </h3>
            <ul className="divide-y divide-[#CFCAC0] border-y border-[#CFCAC0]">
              {COMPANY_INFO.targetSectors.map((sec, i) => (
                <li key={sec.en} className="flex items-baseline gap-4 py-2.5 text-sm font-medium text-[#1C1E22]">
                  <span className="font-mono-spec text-xs font-semibold text-[#A8360E]" dir="ltr">
                    0{i + 1}
                  </span>
                  <span>{isAr ? sec.ar : sec.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <img
              src={COMPANY_INFO.teamPhoto}
              alt={isAr ? 'فريق العمل بالمصنع' : 'Factory team at Anas Al-Dahlawi plant'}
              className="w-full aspect-[16/10] object-cover bg-[#EFECE6]"
            />
            <img
              src={COMPANY_INFO.silosPhoto}
              alt={isAr ? 'صوامع الإنتاج بالمصنع' : 'Factory production silos'}
              className="w-full aspect-[16/10] object-cover bg-[#EFECE6]"
            />
          </div>
        </div>
      </section>

      {/* All 13 Verified Partners (CF-007 & CF-009) */}
      <section className="py-16 sm:py-20 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-2xl font-bold text-[#1C1E22]">
            {isAr ? 'شركاؤنا وعملاؤنا في النجاح' : 'Our Trusted Clients & Partners'}
          </h2>
          <PartnerMarquee isAr={isAr} />
          <div className="pt-4">
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
            >
              <span>{isAr ? 'اطلب عرض سعر لمشروعك' : 'Request Project Quotation'}</span>
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
