'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  ArrowRight,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Film,
  Box,
} from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';
import { PRODUCT_FAMILIES, getProductById } from '@/data/products';
import { PartnerMarquee } from '@/components/PartnerMarquee';

export function HomeClient() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  // Hero background aerial footage with accessible Play/Pause state (CF-003)
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [heroPlaying, setHeroPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // §12 Factory Film playback state
  const filmVideoRef = useRef<HTMLVideoElement | null>(null);
  const [filmPlaying, setFilmPlaying] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyPreference = () => {
      setReducedMotion(mq.matches);
      if (mq.matches && heroVideoRef.current) {
        heroVideoRef.current.pause();
        setHeroPlaying(false);
      }
    };
    applyPreference();
    mq.addEventListener?.('change', applyPreference);
    return () => mq.removeEventListener?.('change', applyPreference);
  }, []);

  const toggleHeroVideo = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setHeroPlaying(true);
    } else {
      vid.pause();
      setHeroPlaying(false);
    }
  };

  const toggleFilmVideo = () => {
    const vid = filmVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setFilmPlaying(true);
    } else {
      vid.pause();
      setFilmPlaying(false);
    }
  };

  const cementCount = PRODUCT_FAMILIES.filter((f) => f.category === 'cement').length;
  const cementVariantsCount = PRODUCT_FAMILIES.filter((f) => f.category === 'cement').reduce(
    (sum, f) => sum + f.variants.length,
    0
  );
  const volcanicCount = PRODUCT_FAMILIES.filter((f) => f.category === 'volcanic').length;
  const volcanicVariantsCount = PRODUCT_FAMILIES.filter((f) => f.category === 'volcanic').reduce(
    (sum, f) => sum + f.variants.length,
    0
  );

  const featuredProducts = [
    getProductById('A01'),
    getProductById('B06'),
    getProductById('C01'),
    getProductById('B01'),
  ].filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="bg-[#F3F1EC] text-[#1C1E22]">
      {/* =================================================================
          SECTION 01 — CINEMATIC DAYLIGHT HERO (CF-002 & CF-003)
          Full-brightness aerial video with localized corner scrim,
          official identity + slogan, strictly 2 primary CTAs, and corner circular Play/Pause.
          ================================================================= */}
      <section className="relative isolate min-h-[540px] h-[78svh] max-h-[840px] w-full overflow-hidden bg-[#2B2E33]">
        {reducedMotion ? (
          <img
            src="/media/posters/hero-aerial.jpg"
            alt={isAr ? COMPANY_INFO.brandNameAr : COMPANY_INFO.brandNameEn}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <video
            ref={heroVideoRef}
            autoPlay
            muted
            loop
            playsInline
            poster="/media/posters/hero-aerial.jpg"
            onPlay={() => setHeroPlaying(true)}
            onPause={() => setHeroPlaying(false)}
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src="/media/video/hero-aerial-720p.mp4" type="video/mp4" />
          </video>
        )}

        {/* Localized directional soft gradient purely behind bottom-start typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(28,30,34,0.88)_0%,rgba(28,30,34,0.52)_46%,rgba(28,30,34,0.14)_74%,rgba(28,30,34,0)_100%)]"
        />

        <div className="relative z-10 mx-auto flex h-full max-w-[1360px] flex-col justify-end px-4 pb-12 pt-16 sm:px-6 sm:pb-16 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-[clamp(1.875rem,1.25rem+2.2vw,3.125rem)] font-bold leading-[1.24] text-[#FFFFFF]">
              {isAr ? COMPANY_INFO.brandNameAr : COMPANY_INFO.brandNameEn}
            </h1>

            <p className="text-[clamp(1.25rem,1.02rem+0.9vw,1.75rem)] font-semibold text-[#FF8B56]">
              {isAr ? COMPANY_INFO.sloganAr : COMPANY_INFO.sloganEn}
            </p>

            <p className="max-w-2xl text-sm sm:text-base text-[#F3F1EC]/95 leading-relaxed">
              {isAr
                ? 'تصنيع البلوك الأسمنتي والبركاني والعازل بخطوط إنتاج آلية في المدينة الصناعية بالمدينة المنورة.'
                : 'Automated production of concrete masonry, natural volcanic scoria, and insulated blocks from Al-Madinah MODON.'}
            </p>

            {/* Strictly 2 primary CTAs (CF-002) */}
            <div className="flex flex-wrap items-center gap-3 pt-2 pe-14 sm:pe-0">
              <Link
                href="/products"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] transition-colors"
              >
                <span>{isAr ? 'استكشف منتجاتنا' : 'Explore Our Products'}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/quote"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-white/65 bg-[#1C1E22]/45 backdrop-blur-xs px-6 text-sm font-semibold text-[#FFFFFF] hover:bg-[#1C1E22]/70 transition-colors"
              >
                {isAr ? 'اطلب عرض سعر' : 'Request a Quote'}
              </Link>
            </div>
          </div>
        </div>

        {/* Restrained Lower Corner Circular Play/Pause Button (CF-003) */}
        {!reducedMotion && (
          <button
            type="button"
            onClick={toggleHeroVideo}
            aria-label={
              heroPlaying
                ? isAr
                  ? 'إيقاف فيديو الخلفية'
                  : 'Pause background video'
                : isAr
                  ? 'تشغيل فيديو الخلفية'
                  : 'Play background video'
            }
            aria-pressed={!heroPlaying}
            className="absolute bottom-5 end-5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-[#1C1E22]/60 text-white backdrop-blur-sm transition-colors hover:bg-[#1C1E22]/85 cursor-pointer"
          >
            {heroPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </section>

      {/* =================================================================
          SECTION 02 — ABOUT THE FACTORY (PDF p.2 Welcome + MODON Plant Photo)
          Open editorial 5/7 split on #F3F1EC Limestone
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#F3F1EC]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <div className="border-s-2 border-[#E0521E] ps-4">
              <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
                {isAr ? 'عن مصنع أنس الدهلوي' : 'About Anas Al-Dahlawi Factory'}
              </h2>
            </div>

            <p className="text-base text-[#52565E] leading-[1.78]">
              {isAr ? COMPANY_INFO.welcomeAr : COMPANY_INFO.welcomeEn}
            </p>

            {/* Unboxed hairline pull-figure replacing dashboard KPI cards */}
            <div className="flex flex-wrap gap-8 border-y border-[#CFCAC0] py-4">
              <div>
                <div className="text-2xl font-bold text-[#1C1E22] font-mono-spec" dir="ltr">
                  {COMPANY_INFO.capacityBlocksPerDay}
                </div>
                <div className="text-xs text-[#5A5E66]">
                  {isAr ? 'بلوك / الطاقة الإنتاجية اليومية' : 'Blocks / Daily Plant Capacity'}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1C1E22] font-mono-spec" dir="ltr">
                  37
                </div>
                <div className="text-xs text-[#5A5E66]">
                  {isAr ? 'مقاساً ونموذجاً معتمداً' : 'Engineered Masonry Sizes'}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1C1E22] font-mono-spec" dir="ltr">
                  ISO × 3
                </div>
                <div className="text-xs text-[#5A5E66]">
                  {isAr ? 'جودة · بيئة · سلامة مهنية' : 'Facility · Env · Health & Safety'}
                </div>
              </div>
            </div>

            <div>
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#A8360E] hover:underline"
              >
                <span>{isAr ? 'اقرأ الملف المؤسسي الكامل' : 'Read Full Corporate Profile'}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <img
              src={COMPANY_INFO.silosPhoto}
              alt={
                isAr
                  ? 'صوامع مصنع أنس الدهلوي في المدينة الصناعية بالمدينة المنورة'
                  : 'Anas Al-Dahlawi Factory automated silos in Al-Madinah Industrial City'
              }
              loading="lazy"
              className="w-full aspect-[16/10] object-cover bg-[#E6E2D9]"
            />
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 03 — CHAIRMAN'S MESSAGE (PDF p.4 Portrait + Verbatim Quote)
          Clean Gallery #FFFFFF ground
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-4">
            <img
              src={COMPANY_INFO.chairmanPortrait}
              alt={isAr ? COMPANY_INFO.chairmanTitleAr : COMPANY_INFO.chairmanTitleEn}
              loading="lazy"
              className="w-full max-w-md mx-auto aspect-[4/4] object-cover object-top bg-[#EFECE6]"
            />
          </div>

          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
              {isAr ? 'كلمة رئيس مجلس الإدارة' : 'Chairman’s Message'}
            </h2>

            <blockquote className="border-s-2 border-[#E0521E] ps-5 sm:ps-7 text-lg sm:text-xl font-medium text-[#1C1E22] leading-[1.85]">
              «{isAr ? COMPANY_INFO.chairmanMessageAr : COMPANY_INFO.chairmanMessageEn}»
            </blockquote>

            <div className="pt-2 text-sm font-semibold text-[#52565E]">
              — {isAr ? COMPANY_INFO.chairmanTitleAr : COMPANY_INFO.chairmanTitleEn}،{' '}
              <span className="text-[#1C1E22]">
                {isAr ? COMPANY_INFO.brandNameAr : COMPANY_INFO.brandNameEn}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 04 — VISION, MISSION & 6 CORE VALUES (Open Typography — CF-001)
          #F3F1EC Limestone — ZERO box-inside-box cards
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#F3F1EC] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-10 md:grid-cols-2 border-b border-[#CFCAC0] pb-12">
            <div className="space-y-3 border-s-2 border-[#E0521E] ps-5">
              <h2 className="text-2xl font-bold text-[#1C1E22]">
                {isAr ? 'الرؤية' : 'Our Vision'}
              </h2>
              <p className="text-base text-[#52565E] leading-[1.78]">
                {isAr ? COMPANY_INFO.visionAr : COMPANY_INFO.visionEn}
              </p>
            </div>

            <div className="space-y-3 border-s-2 border-[#383B40] ps-5">
              <h2 className="text-2xl font-bold text-[#1C1E22]">
                {isAr ? 'الرسالة' : 'Our Mission'}
              </h2>
              <p className="text-base text-[#52565E] leading-[1.78]">
                {isAr ? COMPANY_INFO.missionAr : COMPANY_INFO.missionEn}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[#1C1E22]">
              {isAr ? 'قيمنا الجوهرية' : 'Core Corporate Values'}
            </h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
              {COMPANY_INFO.values.map((val, idx) => (
                <div key={val.en} className="border-b border-[#CFCAC0] pb-3.5">
                  <div className="font-mono-spec text-xs font-semibold text-[#A8360E]" dir="ltr">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="mt-1.5 text-lg font-bold text-[#1C1E22]">
                    {isAr ? val.ar : val.en}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 05 — CAPABILITIES, VISION 2030 & WHY CHOOSE US (PDF p.3 & p.6)
          #EFECE6 Studio Stone
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#EFECE6] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
                {isAr ? 'قدرات التصنيع والالتزام برؤية 2030' : 'Capabilities & Vision 2030 Alignment'}
              </h2>
              <p className="text-base text-[#52565E] leading-[1.78]">
                {isAr ? COMPANY_INFO.vision2030Ar : COMPANY_INFO.vision2030En}
              </p>
              <p className="border-s-2 border-[#E0521E] ps-4 text-base font-bold text-[#1C1E22]">
                «{isAr ? COMPANY_INFO.pledgeQuoteAr : COMPANY_INFO.pledgeQuoteEn}»
              </p>
            </div>

            <div className="lg:col-span-6">
              <img
                src="/media/gallery/04-controlled-curing.jpg"
                alt={isAr ? 'ساحة المعالجة والإنتاج بالمصنع' : 'Factory controlled curing yard and inventory'}
                loading="lazy"
                className="w-full aspect-[16/10] object-cover bg-[#E6E2D9]"
              />
            </div>
          </div>

          <div className="grid gap-10 md:grid-cols-2 border-t border-[#CFCAC0] pt-10">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#1C1E22]">
                {isAr ? 'خصائص ومزايا البلوك المنتج' : 'Masonry Block Performance Traits'}
              </h3>
              <ul className="divide-y divide-[#CFCAC0] border-t border-[#CFCAC0]">
                {COMPANY_INFO.blockBenefits.map((trait, idx) => (
                  <li key={trait.en} className="flex items-baseline gap-4 py-3 text-sm text-[#1C1E22]">
                    <span className="font-mono-spec text-xs text-[#A8360E]" dir="ltr">
                      0{idx + 1}
                    </span>
                    <span>{isAr ? trait.ar : trait.en}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-[#1C1E22]">
                {isAr ? 'مزايانا التنافسية في التنفيذ والتوريد' : 'Competitive Operational Advantages'}
              </h3>
              <ul className="divide-y divide-[#CFCAC0] border-t border-[#CFCAC0]">
                {COMPANY_INFO.competitiveAdvantages.map((adv, idx) => (
                  <li key={adv.en} className="flex items-baseline gap-4 py-3 text-sm text-[#1C1E22]">
                    <span className="font-mono-spec text-xs text-[#A8360E]" dir="ltr">
                      0{idx + 1}
                    </span>
                    <span>{isAr ? adv.ar : adv.en}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 06 — PRODUCT CATEGORIES OVERVIEW (#FFFFFF Gallery)
          Broad Cement + Volcanic families + Scoria narrative (ZERO homepage WebGL)
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CFCAC0] pb-6">
            <div className="max-w-2xl">
              <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
                {isAr ? 'فئات المنتجات المعتمدة' : 'Core Product Lines'}
              </h2>
              <p className="mt-2 text-base text-[#52565E]">
                {isAr
                  ? 'مجموعة متكاملة من البلوك الأسمنتي والبركاني الطبيعي بمقاسات قياسية من 10 إلى 30 سم.'
                  : 'Complete range of heavy structural cement blocks and natural pozzolanic volcanic blocks from 10 to 30 cm.'}
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#A8360E] hover:underline"
            >
              <span>{isAr ? 'استعرض الكتالوج الكامل (37 مقاساً)' : 'View All 37 Catalog Sizes'}</span>
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Two Category Editorial Columns + Scoria Natural Rock Narrative (PDF p.7) */}
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-6 space-y-4 border-s-2 border-[#383B40] ps-5">
              <div className="text-xs font-semibold text-[#5A5E66]">
                {isAr
                  ? `${cementCount} عائلات · ${cementVariantsCount} مقاساً معتمداً`
                  : `${cementCount} Families · ${cementVariantsCount} Verified Sizes`}
              </div>
              <h3 className="text-2xl font-bold text-[#1C1E22]">
                {isAr ? 'البلوك الأسمنتي (الإنشائي والمفرغ والمعزول)' : 'Cement Masonry Products'}
              </h3>
              <p className="text-sm sm:text-base text-[#52565E] leading-[1.75]">
                {isAr
                  ? 'مصمّم للجدران الحاملة والقواطع وأعمال السباكة: يشمل البلوك المفرغ ثلاثي الفتحات، المصمت الإنشائي، ثماني الفتحات للعزل الشبكي، البلوك المعزول بشرائح البوليسترين الأبيض والجفالي الأزرق.'
                  : 'Engineered for structural load-bearing walls and MEP shafts: 3-hole hollow masonry, heavy solid units, 8-hole thermal labyrinth blocks, U-channel plumbing units, and EPS/XPS insulated variants.'}
              </p>
              <Link
                href="/products?category=cement"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#1C1E22] hover:text-[#A8360E]"
              >
                <span>{isAr ? 'تصفح منتجات البلوك الأسمنتي' : 'Browse Cement Series'}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-6 space-y-4 border-s-2 border-[#E0521E] ps-5">
              <div className="text-xs font-semibold text-[#A8360E]">
                {isAr
                  ? `${volcanicCount} عائلات · ${volcanicVariantsCount} مقاساً معتمداً`
                  : `${volcanicCount} Families · ${volcanicVariantsCount} Verified Sizes`}
              </div>
              <h3 className="text-2xl font-bold text-[#1C1E22]">
                {isAr ? 'البلوك البركاني والنظام الجفالي الساندويش' : 'Natural Volcanic Scoria & Sandwich Series'}
              </h3>
              <p className="text-sm sm:text-base text-[#52565E] leading-[1.75]">
                {isAr ? COMPANY_INFO.volcanicOverviewAr : COMPANY_INFO.volcanicOverviewEn}
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2">
                <img
                  src={COMPANY_INFO.volcanicScoriaPhoto}
                  alt={isAr ? 'صخور السكوريا البركانية الطبيعية' : 'Natural volcanic basalt scoria rock'}
                  loading="lazy"
                  className="h-20 w-20 object-cover bg-[#F6F4EF]"
                />
                <Link
                  href="/products?category=volcanic"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#A8360E] hover:underline"
                >
                  <span>{isAr ? 'تصفح منتجات البلوك البركاني' : 'Browse Volcanic Series'}</span>
                  <ArrowIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          {/* Clean Borderless 4-Specimen Showcase Strip */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#CFCAC0] pt-10">
            {featuredProducts.map((fam) => (
              <Link
                key={fam.id}
                href={`/products/${fam.slug}`}
                className="group block space-y-3"
              >
                <div className="overflow-hidden bg-[#F6F4EF] aspect-[4/3]">
                  <img
                    src={fam.mainPhoto}
                    alt={isAr ? fam.nameAr : fam.nameEn}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div>
                  <div className="font-mono-spec text-xs text-[#A8360E]" dir="ltr">
                    {fam.id} · {fam.variants[0]?.sizeLabel} cm
                  </div>
                  <h4 className="mt-1 text-base font-bold text-[#1C1E22] group-hover:text-[#A8360E]">
                    {isAr ? fam.nameAr : fam.nameEn}
                  </h4>
                  <p className="mt-1 text-xs text-[#52565E]">
                    {isAr ? fam.shortTagAr : fam.shortTagEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 07 — 3D SHOWROOM EDITORIAL INVITATION (CF-005 — No Inline WebGL)
          "استكشف منتجاتنا من كل زاوية"
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#EFECE6] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 bg-[#F6F4EF] p-6 sm:p-10">
            <img
              src="/media/products/volcanic-ribbed-blue-main.webp"
              alt={isAr ? 'معاينة البلوك البركاني المعزول ثلاثي الطبقات' : 'Insulated 3-layer ribbed volcanic sandwich block studio view'}
              loading="lazy"
              className="w-full max-h-[380px] object-contain mx-auto"
            />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
              {isAr ? 'استكشف منتجاتنا من كل زاوية' : 'Explore Every Product in Interactive 3D'}
            </h2>
            <p className="text-base text-[#52565E] leading-[1.78]">
              {isAr
                ? 'عاين جميع المقاسات الـ 37 في استوديو عرض ثلاثي الأبعاد هادئ وواضح: تدوير حر 360°، مقارنة الخامة الأسمنتية والبركانية عن قرب، وتفكيك الشرائح العازلة لفهم التعاشيق والفتحات قبل الطلب.'
                : 'Inspect all 37 structural and insulated SKUs inside a calm daylight 3D studio: orbit 360°, compare aggregate grain up close, and separate sandwich cores before ordering.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/showroom"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] transition-colors"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>{isAr ? 'دخول المعرض ثلاثي الأبعاد' : 'Open Interactive 3D Showroom'}</span>
              </Link>
              <Link
                href="/compare"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1C1E22] hover:text-[#A8360E]"
              >
                <span>{isAr ? 'مقارنة المقاسات ←' : 'Compare Sizes ->'}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 08 — ALL 6 MANUFACTURING STAGES (PDF p.7 Verbatim)
          #F3F1EC Limestone
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#F3F1EC] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CFCAC0] pb-6">
            <div>
              <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
                {isAr ? 'مراحل التصنيع المتكاملة' : 'Six-Stage Automated Production'}
              </h2>
              <p className="mt-2 text-base text-[#52565E]">
                {isAr
                  ? 'يتبع المصنع نظام تصنيع متطوراً يضمن ثبات الجودة عبر ست مراحل مترابطة من اختيار الخام حتى التوريد.'
                  : 'End-to-end production discipline spanning raw material testing through final dispatch.'}
              </p>
            </div>
            <Link
              href="/manufacturing"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#A8360E] hover:underline"
            >
              <span>{isAr ? 'تفاصيل خطوط الإنتاج والجودة' : 'Manufacturing & Lab Details'}</span>
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {COMPANY_INFO.manufacturingStages.map((stage) => (
              <article key={stage.step} className="space-y-3 border-b border-[#CFCAC0] pb-6">
                <img
                  src={stage.image}
                  alt={isAr ? stage.titleAr : stage.titleEn}
                  loading="lazy"
                  className="w-full aspect-[16/10] object-cover bg-[#E6E2D9]"
                />
                <div className="flex items-baseline gap-2.5 pt-1">
                  <span className="font-mono-spec text-xs font-bold text-[#A8360E]" dir="ltr">
                    {stage.step}
                  </span>
                  <h3 className="text-lg font-bold text-[#1C1E22]">
                    {isAr ? stage.titleAr : stage.titleEn}
                  </h3>
                </div>
                <p className="text-sm text-[#52565E] leading-relaxed">
                  {isAr ? stage.descAr : stage.descEn}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 09 — QUALITY ASSURANCE & REDACTED ISO EXTRACTS (pp. 6, 27–29)
          #FFFFFF Daylight Gallery
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="border-s-2 border-[#E0521E] ps-4">
                <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
                  {isAr ? 'ضبط الجودة والاعتمادات القياسية' : 'Quality Control & ISO Certifications'}
                </h2>
              </div>
              <p className="text-base text-[#52565E] leading-[1.78]">
                {isAr ? COMPANY_INFO.qcOverviewAr : COMPANY_INFO.qcOverviewEn}
              </p>
            </div>

            <div className="lg:col-span-7">
              <ul className="divide-y divide-[#CFCAC0] border-y border-[#CFCAC0]">
                {COMPANY_INFO.qcProcedures.map((qc, idx) => (
                  <li key={qc.en} className="flex items-baseline gap-4 py-3.5 text-sm sm:text-base text-[#1C1E22]">
                    <span className="font-mono-spec text-xs font-semibold text-[#A8360E]" dir="ltr">
                      0{idx + 1}
                    </span>
                    <span>{isAr ? qc.ar : qc.en}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3 pt-4">
            {COMPANY_INFO.certificates.map((cert) => (
              <div key={cert.id} className="space-y-3 border-b border-[#CFCAC0] pb-5">
                <div className="bg-[#F6F4EF] p-3">
                  <img
                    src={cert.image}
                    alt={isAr ? cert.titleAr : cert.titleEn}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-contain"
                  />
                </div>
                <h3 className="text-base font-bold text-[#1C1E22]">
                  {isAr ? cert.titleAr : cert.titleEn}
                </h3>
                <div className="text-xs font-mono-spec text-[#5A5E66]" dir="ltr">
                  {cert.issuer} · {cert.regNo}
                </div>
                <p className="text-xs text-[#52565E] leading-relaxed">
                  {isAr ? cert.noteAr : cert.noteEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 10 — ALL 7 TARGET SECTORS & SERVICES (PDF p.5 — No Icons Spam)
          #F3F1EC Limestone
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#F3F1EC] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
              {isAr ? 'القطاعات المستهدفة' : 'Target Construction Sectors'}
            </h2>
            <p className="text-base text-[#52565E]">
              {isAr
                ? 'نخدم مختلف قطاعات البناء والتشييد بحلول موثوقة تلبي احتياجات المشاريع من مرحلة التوريد وحتى التنفيذ.'
                : 'Supplying public and private development across residential, commercial, industrial, and national infrastructure works.'}
            </p>
            <ul className="divide-y divide-[#CFCAC0] border-y border-[#CFCAC0]">
              {COMPANY_INFO.targetSectors.map((sector, idx) => (
                <li key={sector.en} className="flex items-baseline gap-4 py-3 text-base font-medium text-[#1C1E22]">
                  <span className="font-mono-spec text-xs font-semibold text-[#A8360E]" dir="ltr">
                    0{idx + 1}
                  </span>
                  <span>{isAr ? sector.ar : sector.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <img
              src="/media/gallery/06-fleet-dispatch.jpg"
              alt={isAr ? 'أسطول شاحنات الرافعة للتوريد بالمصنع' : 'Factory crane-truck delivery fleet'}
              loading="lazy"
              className="w-full aspect-[16/10] object-cover bg-[#E6E2D9]"
            />
            <h3 className="text-2xl font-bold text-[#1C1E22]">
              {isAr ? 'خدمات التوريد والأسطول اللوجستي' : 'Logistics Fleet & Site Supply Services'}
            </h3>
            <p className="text-base text-[#52565E] leading-[1.78]">
              {isAr
                ? 'أسطول مخصص من الشاحنات المزودة بالرافعات والخدمات الهندسية لتأمين التوريد المنتظم للمشاريع في المدينة المنورة وكافة مناطق المملكة، مع الالتزام الكامل بمواعيد التسليم واشتراطات السلامة.'
                : 'Dedicated self-unloading crane trucks, scheduled bulk project dispatch across Al-Madinah and Saudi Arabia, and responsive technical consultation from inquiry through delivery.'}
            </p>
            <div>
              <Link
                href="/services"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#A8360E] hover:underline"
              >
                <span>{isAr ? 'استكشف منظومة الخدمات والتوريد' : 'Explore Supply & Fleet Services'}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 11 — OUR TEAM (PDF p.5 Verbatim Copy & Factory Team Photo)
          #FFFFFF Daylight Gallery
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF] border-t border-[#CFCAC0]/60">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="border-s-2 border-[#E0521E] ps-4">
              <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
                {isAr ? 'فريق العمل' : 'Our Engineering & Plant Team'}
              </h2>
            </div>
            <p className="text-base text-[#52565E] leading-[1.82]">
              {isAr ? COMPANY_INFO.teamMessageAr : COMPANY_INFO.teamMessageEn}
            </p>
          </div>

          <div className="lg:col-span-6">
            <img
              src={COMPANY_INFO.teamPhoto}
              alt={isAr ? 'فريق مهندسي وفنيي مصنع أنس الدهلوي' : 'Anas Al-Dahlawi Factory engineers and plant technicians'}
              loading="lazy"
              className="w-full aspect-[16/10] object-cover bg-[#EFECE6]"
            />
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 12 — OFFICIAL FACTORY FILM (#1C1E22 Intentional Cinema Anchor)
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#1C1E22] text-[#F3F1EC]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#FFFFFF]">
              {isAr ? 'الفيلم التعريفي الرسمي للمصنع' : 'Official Factory Documentary Film'}
            </h2>
            <p className="text-base text-[#C5C2BA] leading-[1.78]">
              {isAr
                ? 'جولة وثائقية داخل خطوط الإنتاج الآلية بالمدينة الصناعية بالمدينة المنورة، تعرض استخلاص الصخور البركانية، وتجربة إطلاق البلك البركاني ذي الست فتحات، وتجهيز أسطول التوريد.'
                : 'Step inside our automated Al-Madinah MODON production lines, showcasing natural volcanic aggregate processing, six-hole block validation, and heavy crane fleet dispatch.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={toggleFilmVideo}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-5 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
              >
                {filmPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>
                  {filmPlaying
                    ? isAr
                      ? 'إيقاف الفيلم'
                      : 'Pause Film'
                    : isAr
                      ? 'تشغيل الفيلم الآن'
                      : 'Play Factory Film'}
                </span>
              </button>
              <Link
                href="/film"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#63676F] px-5 text-sm font-semibold text-[#F3F1EC] hover:border-[#F27642]"
              >
                <Film className="h-4 w-4" aria-hidden="true" />
                <span>{isAr ? 'النص الكامل والترجمة' : 'Full Film & Transcript'}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <video
              ref={filmVideoRef}
              controls
              playsInline
              preload="metadata"
              poster="/media/posters/factory-film-poster.jpg"
              onPlay={() => setFilmPlaying(true)}
              onPause={() => setFilmPlaying(false)}
              className="w-full aspect-video bg-black object-cover"
            >
              <source src="/media/video/factory-film-720p.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 13 — ALL 13 PARTNER LOGOS SEAMLESS MARQUEE (CF-007 & CF-009)
          #FFFFFF Daylight Gallery — Zero Card Boxes
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
            {isAr ? 'شركاؤنا وعملاؤنا في النجاح' : 'Our Clients & Trusted Partners'}
          </h2>
          <PartnerMarquee isAr={isAr} />
        </div>
      </section>

      {/* =================================================================
          SECTION 14 — QUOTATION & DIRECT CONTACT CLOSING INVITATION
          #EFECE6 Warm Studio Stone (No Dark Box Banner)
          ================================================================= */}
      <section className="py-20 sm:py-24 bg-[#EFECE6] border-t border-[#CFCAC0]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-[clamp(1.625rem,1.2rem+1.6vw,2.5rem)] font-bold text-[#1C1E22]">
              {isAr ? 'اطلب تسعير مشروعك الآن' : 'Ready to Schedule Project Supply?'}
            </h2>
            <p className="text-base text-[#52565E] max-w-2xl leading-[1.78]">
              {isAr
                ? 'أرسل متطلبات مشروعك من المقاسات والكميات وموعد التوريد عبر نموذج التسعير الموحد، أو تواصل مباشرة مع قسم المبيعات لتنسيق التوريد بالشاحنات المزودة بالرافعات.'
                : 'Submit required block SKUs, quantities, and site schedule through our unified quotation workbench or contact our plant sales desk directly.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/quote"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] transition-colors"
              >
                <span>{isAr ? 'انتقل إلى طلب التسعير' : 'Open Quote Workbench'}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={`https://wa.me/${COMPANY_INFO.whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#383B40] bg-white px-6 text-sm font-semibold text-[#1C1E22] hover:bg-[#F6F4EF]"
              >
                {isAr ? 'مراسلة المبيعات عبر واتساب' : 'Sales WhatsApp'}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-[#CFCAC0] pt-6 lg:pt-0 lg:ps-8 space-y-2 text-sm text-[#52565E]">
            <div className="flex items-start gap-3">
              <Phone className="mt-3 h-4 w-4 shrink-0 text-[#A8360E]" aria-hidden="true" />
              <div className="font-mono-spec text-[#1C1E22]" dir="ltr">
                {COMPANY_INFO.phones.map((ph) => (
                  <div key={ph}>
                    <a
                      href={`tel:${ph}`}
                      className="inline-flex min-h-[44px] items-center hover:text-[#A8360E]"
                    >
                      {ph}
                    </a>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-3 h-4 w-4 shrink-0 text-[#A8360E]" aria-hidden="true" />
              <a
                href={`mailto:${COMPANY_INFO.emailPrimary}`}
                className="inline-flex min-h-[44px] items-center font-mono-spec text-[#1C1E22] hover:text-[#A8360E]"
                dir="ltr"
              >
                {COMPANY_INFO.emailPrimary}
              </a>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-3 h-4 w-4 shrink-0 text-[#A8360E]" aria-hidden="true" />
              <a
                href={COMPANY_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center py-2 hover:text-[#1C1E22]"
              >
                {isAr ? COMPANY_INFO.addressAr : COMPANY_INFO.addressEn}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
