'use client';

import React from 'react';
import { useApp } from '@/lib/i18n';

const TRANSCRIPT_LINES = [
  'قبل ما يرتفع جدار مشروعك… يبدأ شغلنا هنا.',
  'في المدينة الصناعية بالمدينة المنورة… مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية.',
  'نستلم المواد الخام ونفحصها قبل ما تدخل الخط، وبعدها نخلطها بنسب دقيقة.',
  'وعلى خطوط إنتاج آلية ومتطورة، نكبس البلوك ونشكّله بسرعة وكفاءة.',
  'ونقيس بالمتر… ونتأكد من دقة الأبعاد.',
  'وياخذ البلوك وقته الكافي في المعالجة، ونختبر مقاومته للضغط، وفي الأخير نخزّنه ونجهّزه للتوريد.',
  'تصل طاقتنا الإنتاجية… إلى خمسين ألف بلوك أسمنتي وبركاني يوميًا.',
  'جودة ثابتة، ودقة في المقاسات، نتابعها من المواد الخام للفحص النهائي. وأنظمة الإدارة عندنا معتمدة بشهادات آيزو الدولية.',
  'نحمّل على أسطولنا الخاص من الشاحنات… وما نوقف عند بوابة المصنع، نوصّل لمشروعك في مختلف مناطق المملكة، بأسرع وقت ممكن.',
  'ورّدنا منتجاتنا لمشروع إسكان الغروب، ولفنادق داخل المنطقة المركزية، ولوزارة التربية والتعليم.',
  'منتجاتنا من عائلتين: البلوك الأسمنتي، المفرّغ والمصمت، والبلوك البركاني خفيف الوزن وعازل الحرارة، والبلوك المعزول بالشرائح والمضلّع، وبلوك U للسباكة، وإضافتنا الجديدة: بلوك بركاني ست فتحات 15×20×40.',
];

export default function FactoryFilmPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="bg-[#1C1E22] text-[#F3F1EC] min-h-screen pb-16">
      <section className="border-b border-[#383B40] bg-[#2B2E33] py-10">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'الفيلم التعريفي الرسمي' : 'OFFICIAL FACTORY FILM & GALLERY'}
          </div>
          <h1 className="mt-1 text-3xl font-bold">
            {isAr ? 'جولة داخل مصنع أنس الدهلوي بالمدينة المنورة' : 'Inside Anas Al-Dahlawi Factory — Al-Madinah MODON'}
          </h1>
          <p className="mt-2 text-xs text-[#C5C2BA]">
            {isAr
              ? 'النسخة التشغيلية المقدمة من المصنع (AD_FACTORY_FILM_V3.1_PREVIEW — المدة 02:30).'
              : 'Supplied working preview film asset (AD_FACTORY_FILM_V3.1_PREVIEW — Duration 02:30).'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-[#383B40] bg-black">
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

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { src: '/media/gallery/01-silos-hero.jpg', ar: 'المنظر الجوي لصوامع ومصنع أنس الدهلوي', en: 'Aerial silos & batching yard' },
              { src: '/media/gallery/02-raw-materials.jpg', ar: 'استلام وفحص المواد الخام والركام البركاني', en: 'Raw basalt & scoria aggregates' },
              { src: '/media/gallery/03-automated-molding.jpg', ar: 'خطوط الكبس والتشكيل الآلية', en: 'Automated molding production line' },
              { src: '/media/gallery/04-controlled-curing.jpg', ar: 'مناطق المعالجة وضبط الجودة', en: 'Controlled curing yards' },
              { src: '/media/gallery/05-quality-inspection.jpg', ar: 'فحص الأبعاد ومقاومة الضغط', en: 'Dimensional & strength inspection' },
              { src: '/media/gallery/06-fleet-dispatch.jpg', ar: 'التحميل والتوريد عبر أسطول المصنع', en: 'Crane-truck dispatch fleet' },
            ].map((item, i) => (
              <img key={i} src={item.src} alt={isAr ? item.ar : item.en} className="aspect-video w-full object-cover border border-[#383B40]" />
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 border border-[#383B40] bg-[#2B2E33] p-5 space-y-3 h-fit">
          <h2 className="text-sm font-bold text-[#F27642]">
            {isAr ? 'النص التعريفي المرافق للفيلم' : 'Official Film Narration Transcript (Arabic)'}
          </h2>
          <ol className="space-y-2.5 text-xs text-[#C5C2BA] leading-relaxed list-decimal ps-4" dir="rtl">
            {TRANSCRIPT_LINES.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
