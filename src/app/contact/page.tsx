'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, MessageCircle, ExternalLink } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export default function ContactPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="bg-[#F3F1EC] min-h-screen text-[#1C1E22]">
      {/* Daylight Masthead */}
      <section className="border-b border-[#CFCAC0] bg-[#FFFFFF] py-12 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1E22]">
              {isAr ? 'تواصل مع مصنع أنس الدهلوي' : 'Contact Anas Al-Dahlawi Factory'}
            </h1>
            <p className="mt-3 text-base text-[#52565E]">
              {isAr
                ? 'تواصل مباشرة مع فريق المبيعات والتشغيل بالمدينة الصناعية بالمدينة المنورة أو أرسل طلب تسعير إلكتروني.'
                : 'Reach our Al-Madinah MODON plant sales desk directly or submit an online project quotation.'}
            </p>
          </div>
        </div>
      </section>

      {/* Open Editorial Contact Columns */}
      <section className="py-16 bg-[#F3F1EC]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 md:grid-cols-3 border-b border-[#CFCAC0] pb-14">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#1C1E22]">
              <Phone className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              <h2>{isAr ? 'أرقام التواصل والمبيعات' : 'Sales Phone Lines'}</h2>
            </div>
            <div className="font-mono-spec text-lg font-bold text-[#1C1E22]" dir="ltr">
              {COMPANY_INFO.phones.map((p) => (
                <div key={p}>
                  <a
                    href={`tel:${p}`}
                    className="inline-flex min-h-[44px] items-center hover:text-[#A8360E]"
                  >
                    {p}
                  </a>
                </div>
              ))}
            </div>
            <a
              href={`https://wa.me/${COMPANY_INFO.whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#1E6B43] px-5 text-xs font-bold text-white hover:bg-[#175434]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{isAr ? 'محادثة واتساب مباشرة' : 'Direct WhatsApp Chat'}</span>
            </a>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#1C1E22]">
              <Mail className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              <h2>{isAr ? 'البريد الإلكتروني الرسمي' : 'Official Email'}</h2>
            </div>
            <div className="font-mono-spec text-lg font-bold text-[#1C1E22]" dir="ltr">
              <a
                href={`mailto:${COMPANY_INFO.emailPrimary}`}
                className="inline-flex min-h-[44px] items-center hover:text-[#A8360E]"
              >
                {COMPANY_INFO.emailPrimary}
              </a>
            </div>
            <div className="text-xs text-[#52565E] space-y-1">
              <div>
                {isAr ? 'عناوين البريد الإضافية الموثقة:' : 'Documented Profile Aliases:'}
              </div>
              {COMPANY_INFO.emailAliases.map((em) => (
                <div key={em} className="font-mono-spec" dir="ltr">
                  {em}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-[#1C1E22]">
              <MapPin className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              <h2>{isAr ? 'عنوان المصنع' : 'Factory Location'}</h2>
            </div>
            <p className="text-sm text-[#52565E] leading-relaxed">
              {isAr ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
            </p>
            <a
              href={COMPANY_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#383B40] bg-white px-4 text-xs font-bold text-[#1C1E22] hover:bg-[#EFECE6]"
            >
              <ExternalLink className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              <span>{isAr ? 'فتح الموقع في خرائط جوجل' : 'Open in Google Maps'}</span>
            </a>
          </div>
        </div>

        {/* Social Channels & RFQ Shortcut */}
        <div className="mx-auto max-w-[1360px] px-4 pt-12 sm:px-6 lg:px-8 grid gap-10 md:grid-cols-2 items-center">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#1C1E22]">
              {isAr ? 'حسابات التواصل الاجتماعي الرسمية' : 'Verified Social Channels'}
            </h2>
            <div className="flex flex-wrap gap-3">
              {COMPANY_INFO.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-[2px] border border-[#B8B3A8] bg-white px-4 text-xs font-semibold text-[#1C1E22] hover:border-[#E0521E]"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </div>

          <div className="border-s-2 border-[#E0521E] ps-5 space-y-3">
            <h2 className="text-lg font-bold text-[#1C1E22]">
              {isAr ? 'هل لديك كميات محددة لمشروعك؟' : 'Have Specific Project Quantities Ready?'}
            </h2>
            <p className="text-sm text-[#52565E]">
              {isAr
                ? 'استخدم نموذج التسعير الموحد لتحديد الأصناف والكميات واستلام رقم مرجعي فوري.'
                : 'Use our unified quotation workbench to specify SKUs, quantities, and delivery schedule.'}
            </p>
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
            >
              {isAr ? 'طلب تسعير للمشاريع' : 'Go to Quote Workbench'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
