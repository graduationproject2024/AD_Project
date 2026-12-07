'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/i18n';

const TRANSCRIPT_LINES = [
  'قبل ما يرتفع جدار مشروعك… يبدأ شغلنا هنا.',
  'في المدينة الصناعية بالمدينة المنورة… مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية.',
  'نستلم المواد الخام ونفحصها قبل ما تدخل الخط، وبعدها نخلطها بنسب دقيقة.',
  'وعلى خطوط إنتاج آلية ومتطورة، نكبس البلوك ونشكّله بسرعة وكفاءة.',
  'ونقيس بالمتر… ونتأكد من دقة الأبعاد.',
  'وياخذ البلوك وقته الكافي في المعالجة، ونختبر مقاومته للضغط، وفي الأخير نخزّنه ونجهّزه للتوريد.',
  'تصل طاقتنا الإنتاجية… إلى خمسين ألف بلوك أسمنتي وبركاني يومياً.',
  'جودة ثابتة، ودقة في المقاسات، نتابعها من المواد الخام للفحص النهائي. وأنظمة الإدارة عندنا معتمدة بشهادات آيزو الدولية.',
  'نحمّل على أسطولنا الخاص من الشاحنات… وما نوقف عند بوابة المصنع، نوصّل لمشروعك في مختلف مناطق المملكة، بأسرع وقت ممكن.',
  'منتجاتنا من عائلتين: البلوك الأسمنتي، المفرّغ والمصمت، والبلوك البركاني خفيف الوزن وعازل الحرارة، والبلوك المعزول بالشرائح والمضلّع، وبلوك U للسباكة، وإضافتنا الجديدة: بلوك بركاني ست فتحات 15×20×40.',
];

export default function FactoryFilmPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="bg-[#1C1E22] text-[#F3F1EC] min-h-screen pb-20">
      {/* Intentional Cinema Page Screening Room (DESIGN.md §5.2) */}
      <section className="border-b border-[#383B40] py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl border-s-2 border-[#E0521E] ps-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[#FFFFFF]">
              {isAr ? 'الفيلم التعريفي لمصنع أنس الدهلوي' : 'Anas Al-Dahlawi Official Factory Film'}
            </h1>
            <p className="mt-2 text-sm text-[#C5C2BA]">
              {isAr
                ? 'جولة وثائقية داخل خطوط الإنتاج الآلية بالمدينة الصناعية الجديدة (مدن)، المدينة المنورة.'
                : 'Documentary walkthrough across automated production lines in New Industrial City (MODON), Al-Madinah.'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-black">
            <video
              controls
              preload="metadata"
              playsInline
              poster="/media/posters/factory-film-poster.jpg"
              className="aspect-video w-full"
            >
              <source src="/media/video/factory-film-720p.mp4" type="video/mp4" />
            </video>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { src: '/media/gallery/01-silos-hero.jpg', ar: 'صوامع مصنع أنس الدهلوي', en: 'Automated silos & batching yard' },
              { src: '/media/gallery/02-raw-materials.jpg', ar: 'المواد الخام والركام البركاني', en: 'Raw basalt & scoria aggregates' },
              { src: '/media/gallery/03-automated-molding.jpg', ar: 'خطوط الكبس والتشكيل الآلية', en: 'Automated molding production line' },
              { src: '/media/gallery/04-controlled-curing.jpg', ar: 'ساحات المعالجة والتجفيف', en: 'Controlled curing yards' },
              { src: '/media/gallery/05-quality-inspection.jpg', ar: 'اختبارات الجودة والضغط', en: 'Dimensional & strength inspection' },
              { src: '/media/gallery/06-fleet-dispatch.jpg', ar: 'أسطول شاحنات التوريد', en: 'Crane-truck dispatch fleet' },
            ].map((item, i) => (
              <img key={i} src={item.src} alt={isAr ? item.ar : item.en} className="aspect-video w-full object-cover bg-[#2B2E33]" />
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 border-s border-[#383B40] ps-6 space-y-4 h-fit">
          <h2 className="text-base font-bold text-[#F27642]">
            {isAr ? 'النص الكامل للفيلم التعريفي' : 'Official Factory Narration (Arabic)'}
          </h2>
          <ol className="space-y-3 text-sm text-[#C5C2BA] leading-relaxed list-decimal ps-5" dir="rtl">
            {TRANSCRIPT_LINES.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
          <div className="pt-4 border-t border-[#383B40]">
            <Link
              href="/quote"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#E85D24] px-5 text-xs font-bold text-[#1C1E22] hover:bg-[#D44E19]"
            >
              {isAr ? 'اطلب عرض سعر للمشروع' : 'Request Project Quotation'}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
