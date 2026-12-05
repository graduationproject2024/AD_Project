'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export function Footer() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <footer className="border-t border-[#383B40] bg-[#1C1E22] text-[#F3F1EC]">
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/media/logos/dahlawi-logo.png"
                alt=""
                className="h-11 w-auto rounded-[2px] bg-[#F3F1EC] p-1"
              />
              <div>
                <div className="text-sm font-bold text-[#F3F1EC]">
                  {isAr ? 'مصنع أنس الدهلوي' : 'Anas Al-Dahlawi Factory'}
                </div>
                <div className="text-xs text-[#C5C2BA]">
                  {isAr ? 'للمنتجات الأسمنتية والبركانية' : 'Cement & Volcanic Products'}
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#C5C2BA]">
              {isAr ? COMPANY_INFO.taglineAr : COMPANY_INFO.taglineEn}
            </p>
            <div className="space-y-1 text-[11px] text-[#A8A59E]">
              <div>
                <span>{isAr ? 'السجل التجاري:' : 'CR:'}</span>{' '}
                <span className="font-mono-spec" dir="ltr">{COMPANY_INFO.commercialRegistration}</span>
              </div>
              <div>
                <span>{isAr ? 'الرقم الضريبي:' : 'VAT:'}</span>{' '}
                <span className="font-mono-spec" dir="ltr">{COMPANY_INFO.vatNumber}</span>
              </div>
              <div>
                <span>{isAr ? 'ترخيص مدن:' : 'MODON:'}</span>{' '}
                <span className="font-mono-spec" dir="ltr">{COMPANY_INFO.modonLicence}</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-3 text-xs font-bold text-[#F27642]">
              {isAr ? 'الأقسام والخدمات' : 'Navigation'}
            </h3>
            <ul className="space-y-1 text-sm text-[#C5C2BA]">
              <li><Link href="/products" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'كتالوج المنتجات' : 'Product Catalog'}</Link></li>
              <li><Link href="/showroom" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'المعرض ثلاثي الأبعاد' : 'Interactive 3D Showroom'}</Link></li>
              <li><Link href="/compare" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'مقارنة المنتجات والمقاسات' : 'Product Comparison'}</Link></li>
              <li><Link href="/manufacturing" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'خطوط الإنتاج والجودة' : 'Manufacturing & ISO'}</Link></li>
              <li><Link href="/services" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'الخدمات والتوريد' : 'Services & Supply'}</Link></li>
              <li><Link href="/film" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'الفيلم التعريفي للمصنع' : 'Factory Film & Media'}</Link></li>
              <li><Link href="/quote" className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{isAr ? 'طلب تسعير للمشاريع' : 'Request a Quotation'}</Link></li>
            </ul>
          </div>

          {/* Verified Contact */}
          <div>
            <h3 className="mb-3 text-xs font-bold text-[#F27642]">
              {isAr ? 'التواصل المباشر والموقع' : 'Direct Contact & Location'}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#C5C2BA]">
              <li className="flex items-start gap-2">
                <Phone className="mt-2 h-4 w-4 shrink-0 text-[#E85D24]" aria-hidden="true" />
                <div className="flex flex-col gap-1 font-mono-spec" dir="ltr">
                  {COMPANY_INFO.phones.map((ph) => (
                    <a key={ph} href={`tel:${ph}`} className="inline-flex min-h-[44px] md:min-h-[32px] items-center hover:text-[#F3F1EC]">{ph}</a>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-2 h-4 w-4 shrink-0 text-[#E85D24]" aria-hidden="true" />
                <a href={`mailto:${COMPANY_INFO.emailPrimary}`} className="inline-flex min-h-[44px] md:min-h-[32px] items-center font-mono-spec hover:text-[#F3F1EC]" dir="ltr">
                  {COMPANY_INFO.emailPrimary}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-2 h-4 w-4 shrink-0 text-[#E85D24]" aria-hidden="true" />
                <a href={COMPANY_INFO.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] md:min-h-[32px] items-center text-xs hover:text-[#F3F1EC]">
                  {isAr ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
                </a>
              </li>
            </ul>
          </div>

          {/* Socials & Portal */}
          <div>
            <h3 className="mb-3 text-xs font-bold text-[#F27642]">
              {isAr ? 'القنوات الرسمية' : 'Official Channels'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {COMPANY_INFO.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-[2px] border border-[#383B40] bg-[#2B2E33] px-3 text-xs font-medium text-[#F3F1EC] hover:border-[#E85D24]"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#383B40] pt-6 text-xs text-[#A8A59E] sm:flex-row">
          <div>
            {isAr
              ? `جميع الحقوق محفوظة © ${new Date().getFullYear()} ${COMPANY_INFO.brandNameAr}`
              : `© ${new Date().getFullYear()} ${COMPANY_INFO.brandNameEn}. All rights reserved.`}
          </div>
          <div className={isAr ? 'text-xs' : 'font-mono-spec'}>
            {isAr ? 'المدينة المنورة (مدن) · شارع رقم 87' : 'Al-Madinah MODON · Street No. 87'}
          </div>
        </div>
      </div>
    </footer>
  );
}
