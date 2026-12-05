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
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'التواصل المباشر' : 'DIRECT FACTORY CONTACT'}
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">
            {isAr ? 'تواصل مع مصنع أنس الدهلوي' : 'Contact Anas Al-Dahlawi Factory'}
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="border border-[#CFCAC0] bg-white p-6 space-y-3">
          <Phone className="h-6 w-6 text-[#A8360E]" />
          <h2 className="text-base font-bold text-[#1C1E22]">{isAr ? 'أرقام التواصل والمبيعات' : 'Sales Phone Lines'}</h2>
          <div className="space-y-1 font-mono-spec text-base font-bold text-[#1C1E22]" dir="ltr">
            {COMPANY_INFO.phones.map((p) => (
              <div key={p}>
                <a href={`tel:${p}`} className="hover:text-[#A8360E]">{p}</a>
              </div>
            ))}
          </div>
          <a
            href={`https://wa.me/${COMPANY_INFO.whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#1E6B43] px-4 text-xs font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{isAr ? 'محادثة واتساب مباشرة' : 'Direct WhatsApp Chat'}</span>
          </a>
        </div>

        <div className="border border-[#CFCAC0] bg-white p-6 space-y-3">
          <Mail className="h-6 w-6 text-[#A8360E]" />
          <h2 className="text-base font-bold text-[#1C1E22]">{isAr ? 'البريد الإلكتروني الرسمي' : 'Official Email'}</h2>
          <div className="font-mono-spec text-base font-bold text-[#1C1E22]" dir="ltr">
            <a href={`mailto:${COMPANY_INFO.emailPrimary}`} className="hover:text-[#A8360E]">
              {COMPANY_INFO.emailPrimary}
            </a>
          </div>
          <div className="text-xs text-[#52565E]">
            <div className="mb-1">
              {isAr ? 'عناوين البريد الموثقة بالملف التعريفي:' : 'Documented Profile Aliases:'}
            </div>
            {COMPANY_INFO.emailAliases.map((em) => (
              <div key={em} className="font-mono-spec" dir="ltr">{em}</div>
            ))}
          </div>
        </div>

        <div className="border border-[#CFCAC0] bg-white p-6 space-y-3">
          <MapPin className="h-6 w-6 text-[#A8360E]" />
          <h2 className="text-base font-bold text-[#1C1E22]">{isAr ? 'موقع المصنع' : 'Factory Location'}</h2>
          <p className="text-sm text-[#52565E]">
            {isAr ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
          </p>
          <a
            href={COMPANY_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#383B40] bg-[#F3F1EC] px-4 text-xs font-bold text-[#1C1E22]"
          >
            <ExternalLink className="h-4 w-4 text-[#A8360E]" />
            <span>{isAr ? 'فتح الموقع في خرائط جوجل' : 'Open in Google Maps'}</span>
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2">
        <div className="border border-[#CFCAC0] bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-[#1C1E22]">{isAr ? 'حسابات التواصل الاجتماعي الموثقة' : 'Verified Social Channels'}</h2>
          <div className="flex flex-wrap gap-2">
            {COMPANY_INFO.socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-[2px] border border-[#CFCAC0] bg-[#F3F1EC] px-4 text-xs font-bold text-[#1C1E22] hover:border-[#E85D24]"
              >
                {s.name}
              </a>
            ))}
          </div>
        </div>

        <div className="border border-[#383B40] bg-[#2B2E33] text-[#F3F1EC] p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-base font-bold">{isAr ? 'هل لديك كميات محددة لمشروع؟' : 'Have Project Quantities Ready?'}</h2>
            <p className="mt-1 text-xs text-[#C5C2BA]">
              {isAr ? 'استخدم نظام طلبات التسعير لإدخال المقاسات والكميات والحصول على رقم متابعة فوري.' : 'Use our online Quotation Request System for itemized pricing and immediate tracking.'}
            </p>
          </div>
          <Link
            href="/quote"
            className="inline-flex min-h-[44px] w-fit items-center justify-center rounded-[4px] bg-[#E85D24] px-5 text-xs font-bold text-[#1C1E22]"
          >
            {isAr ? 'الانتقال إلى طلب عرض السعر' : 'Go to Request a Quotation'}
          </Link>
        </div>
      </div>
    </div>
  );
}
