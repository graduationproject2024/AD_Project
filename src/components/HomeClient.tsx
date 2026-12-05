'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  ShieldCheck,
  Truck,
  Layers,
  Factory,
  Box,
  Phone,
  MapPin,
} from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';
import { PRODUCT_FAMILIES } from '@/data/products';
import { Product3DViewer } from '@/components/Product3DViewer';

gsap.registerPlugin(ScrollTrigger);

const FEATURED_SLUGS = [
  'volcanic-ribbed-blue-sandwich',
  'cement-hollow-three-hole',
  'volcanic-hollow-three-hole',
  'volcanic-six-hole-new',
];

export function HomeClient() {
  const { locale, addToBasket } = useApp();
  const isAr = locale === 'ar';
  const rootRef = useRef<HTMLDivElement>(null);

  const featuredList = PRODUCT_FAMILIES.filter((f) => FEATURED_SLUGS.includes(f.slug));
  const [selectedSlug, setSelectedSlug] = useState(featuredList[0]?.slug || 'volcanic-ribbed-blue-sandwich');
  const activeFam = featuredList.find((f) => f.slug === selectedSlug) || featuredList[0];
  const activeVar = activeFam.variants[Math.min(1, activeFam.variants.length - 1)];

  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [heroVideoPaused, setHeroVideoPaused] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);

  const toggleHeroVideo = () => {
    const v = heroVideoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setHeroVideoPaused(false);
    } else {
      v.pause();
      setHeroVideoPaused(true);
    }
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 14,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      {/* 1. CINEMATIC INDUSTRIAL HERO */}
      <section className="relative overflow-hidden bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40]">
        <div className="absolute inset-0">
          <video
            ref={heroVideoRef}
            className="h-full w-full object-cover opacity-45 motion-reduce:hidden"
            autoPlay
            muted
            loop
            playsInline
            poster="/media/posters/hero-aerial.jpg"
            preload="metadata"
          >
            <source src="/media/video/hero-aerial-720p.mp4" type="video/mp4" />
          </video>
          <img
            src="/media/posters/hero-aerial.jpg"
            alt={isAr ? 'منظر جوي لمصنع أنس الدهلوي بالمدينة المنورة' : 'Aerial view of Anas Al-Dahlawi Factory in Al-Madinah'}
            className="hidden motion-reduce:block h-full w-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1E22] via-[#1C1E22]/65 to-[#1C1E22]/40" />
        </div>

        <div className="relative mx-auto max-w-[1360px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-3xl space-y-5">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-[2px] border border-[#383B40] bg-[#2B2E33]/90 px-3 py-1.5 text-xs font-medium text-[#C5C2BA]">
              <span className="h-2 w-2 rounded-full bg-[#E85D24]" />
              <span>
                {isAr
                  ? 'المدينة الصناعية الجديدة (مدن) · المدينة المنورة'
                  : 'Al-Madinah Industrial City (MODON) · Saudi Arabia'}
              </span>
            </div>

            <h1 className="hero-stagger text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl text-[#F3F1EC]">
              {isAr
                ? 'هندسة البلوك الأسمنتي والبركاني بدقة المصنع الآلي'
                : 'Precision Cement & Volcanic Masonry Engineered at Scale'}
            </h1>

            <p className="hero-stagger max-w-2xl text-base sm:text-lg text-[#C5C2BA]">
              {isAr
                ? 'من صخور الحرة البركانية الطبيعية إلى خطوط الكبس الآلية بطاقة 50,000 بلوك يومياً — حلول إنشائية وعزل حراري معتمدة لمشاريع المملكة.'
                : 'From natural volcanic basalt aggregates to automated vibro-compaction lines producing up to 50,000 blocks daily — structural & thermal masonry delivered across Saudi Arabia.'}
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] transition-colors"
              >
                <span>{isAr ? 'استكشف المنتجات والمواصفات' : 'Explore Products & Specs'}</span>
                {isAr ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              </Link>
              <Link
                href="/showroom"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-[#63676F] bg-[#2B2E33]/90 px-5 text-sm font-semibold text-[#F3F1EC] hover:border-[#E85D24] transition-colors"
              >
                <Box className="h-4 w-4 text-[#F27642]" />
                <span>{isAr ? 'دخول المعرض ثلاثي الأبعاد' : 'Open 3D Showroom'}</span>
              </Link>
              <Link
                href="/quote"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-[#63676F] bg-transparent px-5 text-sm font-semibold text-[#F3F1EC] hover:bg-[#2B2E33] transition-colors"
              >
                <span>{isAr ? 'اطلب عرض سعر' : 'Request Quotation'}</span>
              </Link>
              <button
                type="button"
                onClick={toggleHeroVideo}
                className="motion-reduce:hidden inline-flex min-h-[48px] items-center gap-1.5 rounded-[4px] border border-[#383B40] bg-[#1C1E22]/85 px-3.5 text-xs font-medium text-[#C5C2BA] hover:text-[#F3F1EC] cursor-pointer"
              >
                {heroVideoPaused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{heroVideoPaused ? (isAr ? 'تشغيل الفيديو' : 'Play Video') : (isAr ? 'إيقاف الفيديو' : 'Pause Video')}</span>
              </button>
            </div>
          </div>

          {/* Verified Key Telemetry Ledger */}
          <div className="hero-stagger mt-12 grid grid-cols-2 gap-px border border-[#383B40] bg-[#383B40] lg:grid-cols-4">
            {[
              {
                val: '50,000',
                labelAr: 'طاقة إنتاجية يومية (بلوك/يوم)',
                labelEn: 'Daily Output Capacity (Blocks/Day)',
                icon: Factory,
              },
              {
                val: '15 / 37',
                labelAr: '15 عائلة · 37 مقاساً معتمداً',
                labelEn: '15 Families · 37 Size Variants',
                icon: Layers,
              },
              {
                val: 'ISO × 3',
                labelAr: 'آيزو 41001 و 14001 و 45001',
                labelEn: 'ISO 41001 · 14001 · 45001 Certified',
                icon: ShieldCheck,
              },
              {
                val: 'KSA',
                labelAr: 'أسطول شحن مجهز برافعات لجميع المناطق',
                labelEn: 'Crane-Equipped Fleet Nationwide',
                icon: Truck,
              },
            ].map((stat, idx) => (
              <div key={idx} className="bg-[#1C1E22]/95 p-3.5 sm:p-5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-spec text-xl sm:text-3xl font-bold text-[#F27642] whitespace-nowrap" dir="ltr">
                    {stat.val}
                  </span>
                  <stat.icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#A8A59E]" aria-hidden="true" />
                </div>
                <p className="mt-2 text-xs sm:text-sm text-[#C5C2BA]">
                  {isAr ? stat.labelAr : stat.labelEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FEATURED PHOTOREALISTIC 3D SPECIMEN INSPECTOR */}
      <section className="architectural-grid-bg border-b border-[#CFCAC0] py-14 sm:py-20">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-bold text-[#A8360E]">
                {isAr ? 'الفحص الهندسي ثلاثي الأبعاد' : 'INTERACTIVE 3D SPECIMEN LAB'}
              </div>
              <h2 className="mt-1 text-2xl sm:text-4xl font-bold text-[#1C1E22]">
                {isAr ? 'المس الخامة وافحص الهندسة الداخلية للبلوك' : 'Inspect Surface Pores, Geometry & Thermal Cores'}
              </h2>
            </div>
            <Link
              href="/showroom"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[#383B40] bg-white px-4 text-xs font-bold text-[#1C1E22] hover:bg-[#E5E1D8]"
            >
              <span>{isAr ? 'استعراض جميع الـ 37 مجسماً في المعرض' : 'Open Full 37-Model Showroom'}</span>
              {isAr ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </Link>
          </div>

          {/* Specimen Switcher */}
          <div className="mb-4 flex flex-wrap gap-2">
            {featuredList.map((fam) => (
              <button
                key={fam.slug}
                type="button"
                onClick={() => setSelectedSlug(fam.slug)}
                className={`min-h-[44px] rounded-[2px] border px-4 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  fam.slug === activeFam.slug
                    ? 'border-[#1C1E22] bg-[#1C1E22] text-[#F3F1EC] border-b-4 border-b-[#E85D24]'
                    : 'border-[#CFCAC0] bg-white text-[#1C1E22] hover:border-[#383B40]'
                }`}
              >
                {isAr ? fam.nameAr : fam.nameEn}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 border border-[#383B40] bg-[#2B2E33] text-[#F3F1EC] overflow-hidden">
            <div className="lg:col-span-8 min-w-0">
              <Product3DViewer
                glbUrl={activeVar.glbModel}
                concreteMaterial={activeFam.concreteMaterial}
                insulationCore={activeFam.insulationCore}
                hasExplodedCore={activeFam.hasExplodedCore}
                isSandwich={activeFam.structureType === 'sandwich'}
                dimensionsCm={{
                  length: activeVar.lengthCm,
                  height: activeVar.heightCm,
                  width: activeVar.widthCm,
                }}
                sku={activeVar.sku}
                mainPhoto={activeFam.mainPhoto}
                title={isAr ? activeFam.nameAr : activeFam.nameEn}
                locale={locale}
              />
            </div>

            <div className="lg:col-span-4 min-w-0 flex flex-col justify-between border-t lg:border-t-0 lg:border-s border-[#383B40] p-6">
              <div>
                <span className="inline-block rounded-[2px] border border-[#383B40] bg-[#1C1E22] px-2.5 py-1 text-[11px] font-semibold text-[#F27642]">
                  {isAr ? activeFam.shortTagAr : activeFam.shortTagEn}
                </span>
                <h3 className="mt-3 text-xl font-bold text-[#F3F1EC]">
                  {isAr ? activeFam.nameAr : activeFam.nameEn}
                </h3>
                <p className="mt-2 text-sm text-[#C5C2BA] leading-relaxed">
                  {isAr ? activeFam.descriptionAr : activeFam.descriptionEn}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-px border border-[#383B40] bg-[#383B40] text-xs">
                  {[
                    { k: isAr ? 'المقاس' : 'Dimensions', v: activeVar.faceSizeMm },
                    { k: isAr ? 'مقاومة الضغط' : 'Strength', v: activeVar.compressiveStrengthMpa || (isAr ? 'قيد التأكيد' : 'Pending') },
                    { k: isAr ? 'العزل الحراري U' : 'U-Value', v: activeVar.thermalUValue || '—' },
                    { k: isAr ? 'الوزن / الحريق' : 'Weight / Fire', v: `${activeVar.weightKg || '—'} · ${activeVar.fireResistanceHours || '—'}` },
                  ].map((row, idx) => (
                    <div key={idx} className="bg-[#1C1E22] p-3">
                      <dt className="text-[11px] text-[#A8A59E]">{row.k}</dt>
                      <dd className="mt-1 font-mono-spec font-semibold text-[#F3F1EC]" dir="ltr">{row.v}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    addToBasket({
                      sku: activeVar.sku,
                      familySlug: activeFam.slug,
                      nameAr: activeFam.nameAr,
                      nameEn: activeFam.nameEn,
                      sizeLabel: activeVar.sizeLabel,
                      category: activeFam.category,
                      photo: activeFam.mainPhoto,
                    })
                  }
                  className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-4 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
                >
                  {isAr ? 'إضافة إلى سلة التسعير' : 'Add to Quotation Basket'}
                </button>
                <Link
                  href={`/products/${activeFam.slug}`}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] border border-[#63676F] bg-[#1C1E22] px-4 text-xs font-semibold text-[#F3F1EC] hover:border-[#F27642]"
                >
                  {isAr ? 'صفحة المواصفات والصور الكاملة' : 'View Full Spec Sheet & Gallery'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRODUCT FAMILIES OVERVIEW */}
      <section className="bg-[#F3F1EC] py-14 sm:py-20 border-b border-[#CFCAC0]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-bold text-[#A8360E]">
                {isAr ? 'خطوط الإنتاج المعتمدة' : 'PRODUCTION CATALOG'}
              </div>
              <h2 className="mt-1 text-2xl sm:text-4xl font-bold text-[#1C1E22]">
                {isAr ? 'عائلات البلوك الأسمنتي والبركاني' : 'Cement & Volcanic Block Families'}
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#1C1E22] px-5 text-xs font-bold text-[#F3F1EC] hover:bg-[#2B2E33]"
            >
              <span>{isAr ? 'عرض جميع المنتجات (15 عائلة)' : 'View All 15 Families'}</span>
              {isAr ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_FAMILIES.filter((f) => ['A01', 'A02', 'A04', 'B01', 'B06', 'C01'].includes(f.id)).map((fam) => {
              const v0 = fam.variants[0];
              return (
                <article
                  key={fam.id}
                  className="flex flex-col justify-between border border-[#CFCAC0] bg-white hover:border-[#383B40] transition-colors"
                >
                  <div>
                    <div className="relative aspect-[4/3] border-b border-[#CFCAC0] bg-[#FFFFFF] p-4 flex items-center justify-center">
                      <img
                        src={fam.mainPhoto}
                        alt={isAr ? fam.nameAr : fam.nameEn}
                        className="max-h-full max-w-full object-contain"
                      />
                      <span className="absolute top-3 start-3 rounded-[2px] bg-[#1C1E22] px-2 py-0.5 text-[11px] font-mono-spec text-[#F3F1EC]">
                        {fam.id}
                      </span>
                      <span className="absolute top-3 end-3 rounded-[2px] border border-[#CFCAC0] bg-[#F3F1EC] px-2 py-0.5 text-[11px] font-semibold text-[#1C1E22]">
                        {isAr
                          ? fam.variants.length === 1
                            ? '1 مقاس'
                            : fam.variants.length === 2
                            ? 'مقاسان'
                            : `${fam.variants.length} مقاسات`
                          : `${fam.variants.length} ${fam.variants.length === 1 ? 'size' : 'sizes'}`}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="text-xs font-semibold text-[#A8360E]">
                        {isAr ? fam.shortTagAr : fam.shortTagEn}
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-[#1C1E22]">
                        {isAr ? fam.nameAr : fam.nameEn}
                      </h3>
                      <p className="mt-2 text-xs text-[#52565E] line-clamp-2">
                        {isAr ? fam.descriptionAr : fam.descriptionEn}
                      </p>
                      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E5E1D8] pt-3 text-[11px]">
                        <div>
                          <div className="text-[#5A5E66]">{isAr ? 'المقاس' : 'SIZE'}</div>
                          <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">{v0.sizeLabel}</div>
                        </div>
                        <div>
                          <div className="text-[#5A5E66]">{isAr ? 'الضغط' : 'STRENGTH'}</div>
                          <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">{v0.compressiveStrengthMpa || '—'}</div>
                        </div>
                        <div>
                          <div className="text-[#5A5E66]">{isAr ? 'العزل U' : 'U-VALUE'}</div>
                          <div className="font-mono-spec font-semibold text-[#1C1E22]" dir="ltr">{v0.thermalUValue || '—'}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 border-t border-[#CFCAC0]">
                    <Link
                      href={`/products/${fam.slug}`}
                      className="flex min-h-[44px] items-center justify-center border-e border-[#CFCAC0] text-xs font-bold text-[#1C1E22] hover:bg-[#E5E1D8]"
                    >
                      {isAr ? 'المواصفات و 3D' : 'Specs & 3D'}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        addToBasket({
                          sku: v0.sku,
                          familySlug: fam.slug,
                          nameAr: fam.nameAr,
                          nameEn: fam.nameEn,
                          sizeLabel: v0.sizeLabel,
                          category: fam.category,
                          photo: fam.mainPhoto,
                        })
                      }
                      className="flex min-h-[44px] items-center justify-center bg-[#F3F1EC] text-xs font-bold text-[#A8360E] hover:bg-[#E85D24] hover:text-[#1C1E22] cursor-pointer"
                    >
                      {isAr ? '+ سلة التسعير' : '+ Add to Quote'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. VIRTUAL MANUFACTURING JOURNEY (MODON AL-MADINAH) */}
      <section className="foundry-grid-bg bg-[#1C1E22] text-[#F3F1EC] py-14 sm:py-20 border-b border-[#383B40]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-bold text-[#F27642]">
              {isAr ? 'رحلة التصنيع داخل مصنع المدينة المنورة' : 'MODON PLANT MANUFACTURING SEQUENCE'}
            </div>
            <h2 className="mt-1 text-2xl sm:text-4xl font-bold">
              {isAr ? 'من الصخور البركانية الطبيعية إلى مشروعك' : 'From Natural Volcanic Scoria to Your Project Site'}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {COMPANY_INFO.manufacturingStages.map((st) => (
              <div key={st.step} className="stage-card flex flex-col border border-[#383B40] bg-[#2B2E33]">
                <div className="aspect-video overflow-hidden border-b border-[#383B40] bg-[#1C1E22]">
                  <img
                    src={st.image}
                    alt={isAr ? st.titleAr : st.titleEn}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1">
                  <div className="font-mono-spec text-xs font-bold text-[#F27642]">
                    {isAr ? `المرحلة ${st.step}` : `STAGE ${st.step}`}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#F3F1EC]">
                    {isAr ? st.titleAr : st.titleEn}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#C5C2BA]">
                    {isAr ? st.descAr : st.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FULL COMPANY FILM & VERIFIED PARTNERS */}
      <section className="bg-[#E5E1D8] py-14 sm:py-20 border-b border-[#CFCAC0]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Official Factory Film */}
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-bold text-[#A8360E]">
                {isAr ? 'الفيلم التعريفي الرسمي للمصنع' : 'OFFICIAL FACTORY FILM'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1E22]">
                {isAr ? 'شاهد خطوط الإنتاج والأسطول على أرض الواقع' : 'Inside Anas Al-Dahlawi Automated Lines & Fleet'}
              </h2>
              <p className="text-sm text-[#52565E] leading-relaxed">
                {isAr
                  ? 'جولة مرئية مدتها دقيقتان ونصف توثق استلام المواد الخام، الكبس الآلي، المعالجة، وفحص الجودة حتى التحميل على أسطول الشاحنات بالمدينة المنورة.'
                  : 'A 2.5-minute factory tour documenting raw basalt sourcing, automated vibro-compaction, curing yards, and crane-truck dispatch across Saudi Arabia.'}
              </p>
              <Link
                href="/film"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[#383B40] bg-white px-4 text-xs font-bold text-[#1C1E22]"
              >
                <span>{isAr ? 'صفحة الفيلم والتفريغ النصي' : 'Open Full Film & Transcript Page'}</span>
              </Link>
            </div>

            <div className="lg:col-span-7 border border-[#383B40] bg-[#1C1E22] overflow-hidden">
              {!filmPlaying ? (
                <div className="relative aspect-video">
                  <img
                    src="/media/posters/factory-film-poster.jpg"
                    alt={isAr ? 'بوستر الفيلم التعريفي لمصنع أنس الدهلوي' : 'Anas Al-Dahlawi Factory Film Poster'}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-[#1C1E22]/45">
                    <button
                      type="button"
                      onClick={() => setFilmPlaying(true)}
                      className="inline-flex min-h-[56px] items-center gap-3 rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] cursor-pointer"
                    >
                      <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                      <span>{isAr ? 'تشغيل الفيلم (02:30)' : 'Watch Factory Film (02:30)'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <video
                  controls
                  autoPlay
                  playsInline
                  poster="/media/posters/factory-film-poster.jpg"
                  className="aspect-video w-full bg-black"
                >
                  <source src="/media/video/factory-film-720p.mp4" type="video/mp4" />
                </video>
              )}
            </div>
          </div>

          {/* Verified Partners & Reference Projects */}
          <div className="border-t border-[#CFCAC0] pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <div className="text-xs font-bold text-[#A8360E]">
                  {isAr ? 'ثقة المطورين والمقاولين' : 'TRUSTED INDUSTRIAL PARTNERSHIPS'}
                </div>
                <h2 className="mt-1 text-2xl font-bold text-[#1C1E22]">
                  {isAr ? 'شركاء النجاح وجهات تشرفنا بالعمل معها' : 'Success Partners & Reference Projects'}
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {COMPANY_INFO.referenceProjects.map((rp, i) => (
                  <span key={i} className="rounded-[2px] border border-[#B8B3A8] bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1E22]">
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
                    p.darkBg ? 'bg-[#173952] text-white' : 'bg-white text-[#1C1E22]'
                  }`}
                >
                  <img
                    src={p.logo}
                    alt={isAr ? p.nameAr : p.nameEn}
                    className="h-16 w-auto object-contain"
                  />
                  <span className={`mt-2 text-center text-[11px] font-medium ${p.darkBg ? 'text-white/90' : 'text-[#52565E]'}`}>
                    {isAr ? p.nameAr : p.nameEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FINAL CONVERSION & DIRECT FACTORY CONTACT */}
      <section className="bg-[#F3F1EC] py-14 sm:py-16">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="border border-[#383B40] bg-[#2B2E33] p-8 sm:p-10 text-[#F3F1EC] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold">
                {isAr ? 'جاهزون لتوريد مشروعك من المدينة المنورة إلى كافة مناطق المملكة' : 'Ready to Supply Your Project Across Saudi Arabia'}
              </h2>
              <p className="text-sm text-[#C5C2BA]">
                {isAr
                  ? 'أرسل طلب تسعير بالكميات والمقاسات المطلوبة عبر النظام المباشر، أو تواصل فوراً مع فريق مبيعات المصنع.'
                  : 'Submit your itemized quotation request online or connect directly with our MODON plant sales engineering desk.'}
              </p>
              <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono-spec text-[#C5C2BA]" dir="ltr">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#E85D24]" /> 0510515477 · 0548388688
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#E85D24]" /> MODON St. 87, Al-Madinah
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/quote"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-[#E85D24] px-6 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
              >
                {isAr ? 'تقديم طلب عرض سعر' : 'Submit Quotation Request'}
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-[#63676F] bg-[#1C1E22] px-5 text-sm font-semibold text-[#F3F1EC]"
              >
                {isAr ? 'بيانات التواصل والموقع' : 'Contact & Map'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
