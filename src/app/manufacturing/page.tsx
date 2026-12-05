'use client';

import React from 'react';
import { ShieldCheck, CheckCircle2, Truck, Gauge } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export default function ManufacturingPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  const qualityTests = [
    { ar: 'فحص المواد الخام والركام البركاني', en: 'Raw Material & Scoria Aggregate Inspection' },
    { ar: 'مراقبة نسب الخلط الآلي بالكمبيوتر', en: 'Automated Computer-Controlled Batch Monitoring' },
    { ar: 'اختبارات مقاومة الضغط (MPa)', en: 'Compressive Strength Testing (MPa)' },
    { ar: 'التحقق من دقة الأبعاد والمقاسات', en: 'Dimensional Accuracy Verification' },
    { ar: 'تقييم الكثافة الجافة وامتصاص الماء', en: 'Dry Density & Water Absorption Evaluation' },
  ];

  return (
    <div className="bg-[#F3F1EC] min-h-screen pb-16">
      <section className="bg-[#1C1E22] text-[#F3F1EC] border-b border-[#383B40] py-12">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="text-xs font-bold text-[#F27642]">
            {isAr ? 'خطوط الإنتاج والاعتمادات' : 'MANUFACTURING & QUALITY CONTROL'}
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-bold">
            {isAr ? 'التصنيع الآلي، ضبط الجودة، وشهادات الآيزو' : 'Automated Manufacturing, QA Lab & ISO Certifications'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#C5C2BA]">
            {isAr
              ? 'يعمل المصنع وفق منظومة إنتاج آلية متطورة بالمدينة الصناعية بالمدينة المنورة بطاقة تصل إلى 50,000 بلوك يومياً، مع مراقبة جودة شاملة من المادة الخام حتى التسليم.'
              : 'Operating automated vibro-compaction lines in Al-Madinah Industrial City (MODON) at up to 50,000 blocks daily under continuous quality control.'}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-4 pt-10 sm:px-6 lg:px-8 space-y-14">
        {/* Manufacturing Stages */}
        <section>
          <h2 className="text-2xl font-bold text-[#1C1E22] mb-6">
            {isAr ? 'مراحل التصنيع الأربع المعتمدة' : 'End-to-End Manufacturing Process'}
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {COMPANY_INFO.manufacturingStages.map((s) => (
              <div key={s.step} className="border border-[#CFCAC0] bg-white">
                <img src={s.image} alt={isAr ? s.titleAr : s.titleEn} className="aspect-video w-full object-cover border-b border-[#CFCAC0]" />
                <div className="p-5">
                  <div className="font-mono-spec text-xs font-bold text-[#A8360E]">
                    {isAr ? `المرحلة ${s.step}` : `STEP ${s.step}`}
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#1C1E22]">{isAr ? s.titleAr : s.titleEn}</h3>
                  <p className="mt-2 text-xs text-[#52565E] leading-relaxed">{isAr ? s.descAr : s.descEn}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quality Procedures & Fleet */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="border border-[#CFCAC0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#A8360E]">
              <Gauge className="h-4 w-4" />
              <span>{isAr ? 'نظام رقابة الجودة' : 'QUALITY ASSURANCE PROCEDURES'}</span>
            </div>
            <h2 className="text-xl font-bold text-[#1C1E22]">
              {isAr ? 'إجراءات الفحص والاختبار لكل دفعة إنتاجية' : 'Batch Inspection & Performance Testing'}
            </h2>
            <ul className="space-y-2.5 text-sm text-[#1C1E22]">
              {qualityTests.map((t, i) => (
                <li key={i} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1E6B43]" />
                  <span>{isAr ? t.ar : t.en}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#52565E] border-t border-[#E5E1D8] pt-3">
              {isAr
                ? 'يلتزم المصنع بالعمل وفق المواصفات السعودية ومتطلبات هيئة المواصفات (SASO). كما نقدم إمكانية التصنيع حسب المواصفات الفنية الخاصة بالمشاريع.'
                : 'Committed to Saudi Standards and SASO compliance requirements, with custom specification manufacturing available for project tenders.'}
            </p>
          </div>

          <div className="border border-[#383B40] bg-[#1C1E22] text-[#F3F1EC] p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#F27642]">
              <Truck className="h-4 w-4" />
              <span>{isAr ? 'النقل والتوزيع اللوجستي' : 'FLEET & KINGDOM-WIDE LOGISTICS'}</span>
            </div>
            <h2 className="text-xl font-bold">
              {isAr ? 'أسطول شاحنات مجهز بالرافعات للتوريد المباشر' : 'Company Crane-Truck Fleet Delivery'}
            </h2>
            <p className="text-sm text-[#C5C2BA] leading-relaxed">
              {isAr
                ? 'يمتلك المصنع أسطول شاحنات نقل ثقيل مجهز بالرافعات (الكرين) لتوصيل الطباليات مباشرة إلى مواقع المشاريع في المدينة المنورة ومختلف مناطق المملكة بأسرع وقت ممكن وبأعلى معايير السلامة.'
                : 'Our dedicated fleet of flatbed and crane-equipped heavy trucks delivers palletized blocks directly from Al-Madinah MODON to project sites across Saudi Arabia.'}
            </p>
            <img
              src="/media/gallery/06-fleet-dispatch.jpg"
              alt={isAr ? 'تحميل أسطول شاحنات مصنع أنس الدهلوي' : 'Anas Al-Dahlawi fleet loading yard'}
              className="aspect-video w-full object-cover border border-[#383B40]"
            />
          </div>
        </section>

        {/* ISO Certificates */}
        <section>
          <div className="flex items-center gap-2 text-xs font-bold text-[#A8360E] mb-2">
            <ShieldCheck className="h-4 w-4" />
            <span>{isAr ? 'الشهادات المعتمدة (الصفحات 27–29 من الملف التعريفي)' : 'ISO MANAGEMENT CERTIFICATIONS'}</span>
          </div>
          <h2 className="text-2xl font-bold text-[#1C1E22] mb-6">
            {isAr ? 'أنظمة الإدارة المعتمدة دولياً' : 'Internationally Accredited Management Systems'}
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {COMPANY_INFO.certificates.map((cert) => (
              <article key={cert.id} className="border border-[#CFCAC0] bg-white flex flex-col">
                <div className="bg-[#E5E1D8] p-4 border-b border-[#CFCAC0] flex items-center justify-center">
                  <img
                    src={cert.image}
                    alt={isAr ? cert.titleAr : cert.titleEn}
                    className="h-64 w-auto object-contain"
                  />
                </div>
                <div className="p-5 space-y-2 text-xs">
                  <h3 className="text-sm font-bold text-[#1C1E22]">{isAr ? cert.titleAr : cert.titleEn}</h3>
                  <div className="text-[#52565E] space-y-0.5">
                    <div>
                      <span className="font-semibold">{isAr ? 'رقم التسجيل:' : 'Reg:'}</span>{' '}
                      <span className="font-mono-spec" dir="ltr">{cert.regNo}</span>
                    </div>
                    <div>
                      <span className="font-semibold">{isAr ? 'جهة الاعتماد:' : 'Issuer:'}</span>{' '}
                      <span dir="ltr">{cert.issuer}</span>
                    </div>
                    <div>
                      <span className="font-semibold">{isAr ? 'فترة الصلاحية:' : 'Valid:'}</span>{' '}
                      <span className="font-mono-spec" dir="ltr">{cert.validRange}</span>
                    </div>
                  </div>
                  <p className="text-[#52565E] pt-1">{isAr ? cert.noteAr : cert.noteEn}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
