'use client';

import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { COMPANY_INFO, type PartnerItem } from '@/data/company';

interface PartnerMarqueeProps {
  isAr: boolean;
}

function PartnerLogoMark({ partner, isAr }: { partner: PartnerItem; isAr: boolean }) {
  const heightStyle = partner.maxHeightPx
    ? { maxHeight: `${partner.maxHeightPx}px` }
    : undefined;

  return (
    <div className="flex shrink-0 items-center justify-center pe-10 sm:pe-14">
      <img
        src={partner.logo}
        alt={isAr ? partner.nameAr : partner.nameEn}
        title={isAr ? partner.nameAr : partner.nameEn}
        loading="eager"
        decoding="async"
        style={heightStyle}
        className="h-11 sm:h-12 md:h-14 w-auto max-w-[155px] sm:max-w-[180px] object-contain opacity-90 transition-opacity duration-200 hover:opacity-100"
      />
    </div>
  );
}

export function PartnerMarquee({ isAr }: PartnerMarqueeProps) {
  const [paused, setPaused] = useState(false);
  const partners = COMPANY_INFO.partners;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#52565E] max-w-2xl">
          {isAr
            ? 'نعتز بشراكتنا مع نخبة من شركات المقاولات والمطورين العقاريين والجهات المنفذة للمشاريع في المدينة المنورة والمملكة.'
            : 'Trusted by leading construction contractors, real estate developers, and institutional builders across Al-Madinah and Saudi Arabia.'}
        </p>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={
            paused
              ? isAr
                ? 'استئناف حركة شريط شعارات الشركاء'
                : 'Resume partner logos marquee'
              : isAr
                ? 'إيقاف حركة شريط شعارات الشركاء مؤقتاً'
                : 'Pause partner logos marquee'
          }
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#CFCAC0] bg-[#F3F1EC] px-4 text-xs font-medium text-[#1C1E22] transition-colors hover:border-[#383B40] hover:bg-[#EFECE6] cursor-pointer"
        >
          {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{paused ? (isAr ? 'استئناف العرض' : 'Resume') : isAr ? 'إيقاف مؤقت' : 'Pause'}</span>
        </button>
      </div>

      {/* Borderless continuous horizontal marquee with localized fade edges */}
      <div
        className="ad-marquee-viewport relative overflow-hidden py-6 border-y border-[#CFCAC0]/70"
        data-paused={paused ? 'true' : 'false'}
        role="region"
        aria-label={isAr ? 'شركاؤنا في النجاح' : 'Our Partners & Clients'}
      >
        <div dir="ltr" className="relative w-full overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-16 bg-gradient-to-r from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-16 bg-gradient-to-l from-white to-transparent"
          />
          <div className="ad-marquee-track">
            <div className="flex items-center">
              {partners.map((partner) => (
                <PartnerLogoMark key={`primary-${partner.id}`} partner={partner} isAr={isAr} />
              ))}
            </div>
            <div className="ad-marquee-clone flex items-center" aria-hidden="true">
              {partners.map((partner) => (
                <PartnerLogoMark key={`clone-${partner.id}`} partner={partner} isAr={isAr} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Screen-reader & compact accessible name index */}
      <ul className="sr-only">
        {partners.map((p) => (
          <li key={`sr-${p.id}`}>{isAr ? p.nameAr : p.nameEn}</li>
        ))}
      </ul>
    </div>
  );
}
