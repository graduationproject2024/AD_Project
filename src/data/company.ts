export interface PartnerItem {
  id: string;
  nameAr: string;
  nameEn: string;
  logo: string;
  darkBg: boolean;
  /** Cap display height on compact/low-res originals so raster logos remain razor sharp */
  maxHeightPx?: number;
}

export interface ManufacturingStageItem {
  step: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  image: string;
}

export interface CertificateItem {
  id: string;
  titleAr: string;
  titleEn: string;
  issuer: string;
  regNo: string;
  validRange: string;
  image: string;
  noteAr: string;
  noteEn: string;
}

export const COMPANY_INFO = {
  brandNameAr: 'مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية',
  brandNameEn: 'Anas Al-Dahlawi Cement & Volcanic Products Factory',
  legalNameAr: 'مؤسسة مصنع أنس فضل الرحمن محمديوسف الدهلوي للمنتجات الأسمنتية',
  legalNameEn: 'Factory Anas Fadl Ar-Rahman Mohammadyoussef Al-Dahlawi for Cement Products',
  sloganAr: 'نصنع مستقبلاً أفضل',
  sloganEn: 'Building a Better Future',
  taglineAr: 'نصنع مستقبلاً أفضل — المدينة الصناعية الجديدة (مدن)، المدينة المنورة',
  taglineEn: 'Building a Better Future — Al-Madinah Industrial City (MODON)',
  capacityBlocksPerDay: '50,000',
  commercialRegistration: '7042209705',
  vatNumber: '312610688700003',
  modonLicence: 'OLC-26-09-27004849',
  ncecPermit: 'EPC2-2025-002876',
  addressAr: 'المدينة الصناعية الجديدة (مدن)، شارع رقم 87، مبنى 7296، المدينة المنورة 42525، المملكة العربية السعودية',
  addressEn: 'New Industrial City (MODON), Street No. 87, Building 7296, Al-Madinah Al-Munawwarah 42525, Saudi Arabia',
  mapsUrl: 'https://maps.google.com/?q=Al+Madinah+Industrial+City+MODON+Saudi+Arabia',
  phones: ['0510515477', '0548388688'],
  whatsappDigits: '966510515477',
  emailPrimary: 'Info@Dahlawi.sa',
  emailAliases: ['Dahlawianas@gmail.com', 'anasfactory.d@gmail.com'],
  socials: [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/company/dahlawi-sa/' },
    { name: 'Instagram', href: 'https://www.instagram.com/dahlawi_sa/' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@dahlawi_sa' },
    { name: 'X', href: 'https://x.com/Dahlawi_sa' },
  ],
  // PDF p.2 Welcome & About Factory
  welcomeAr:
    'يُعد مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية من المصانع المتخصصة في تصنيع جميع مقاسات البلوك، ويقدم منتجات عالية الجودة تلبي احتياجات المشاريع السكنية والتجارية والصناعية، إضافة إلى مشاريع البنية التحتية. يعتمد المصنع على أحدث خطوط الإنتاج الآلية، وأفضل أنواع المواد الخام، وأنظمة رقابة الجودة المتقدمة، بما يضمن إنتاج بلوك أسمنتي يتميز بالقوة والدقة والاستدامة، إلى جانب البلوك البركاني الذي يتميز بمقاومته العالية للحريق، وقدرته على العزل الحراري، وخفة وزنه، واعتماده على مواد طبيعية مستخرجة من باطن الأرض.',
  welcomeEn:
    'Anas Al-Dahlawi Cement and Volcanic Products Factory is a specialized Saudi manufacturer producing all standard sizes of concrete and volcanic masonry blocks for residential, commercial, industrial, and infrastructure projects. Operating advanced automated production lines with rigorous raw material selection and quality control, we produce high-strength, dimensionally accurate cement blocks alongside natural lightweight volcanic blocks offering high fire endurance and thermal insulation in compliance with SASO standards.',
  // PDF p.4 Chairman Portrait & Verbatim Message
  chairmanPortrait: '/media/company/chairman-portrait.webp',
  chairmanTitleAr: 'رئيس مجلس الإدارة',
  chairmanTitleEn: 'Chairman of the Board',
  chairmanMessageAr:
    'نفتخر في مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية بما حققناه من حضور متميز في القطاع الصناعي، بفضل التزامنا المستمر بالجودة والابتكار وثقة عملائنا. منذ انطلاقتنا، حرصنا على تقديم منتجات بمعايير عالية، مع الاستثمار في أحدث التقنيات وتطوير الكفاءات الوطنية، لنواكب احتياجات السوق ونقدم قيمة حقيقية لعملائنا.',
  chairmanMessageEn:
    'At Anas Al-Dahlawi Cement & Volcanic Products Factory, we take pride in our commitment to quality, innovation, and customer satisfaction. Our goal is to provide high-quality building materials that meet industry standards while continuously investing in advanced technology and local talent. In line with Saudi Vision 2030, we are committed to supporting the Kingdom’s urban and infrastructure development by delivering reliable, efficient, and sustainable cement and volcanic products. We are proud to be a trusted partner in building the future.',
  // PDF p.4 & p.8 Vision, Mission, Future Vision & 6 Core Values
  visionAr:
    'أن نكون خياراً رائداً وموثوقاً في صناعة المنتجات الأسمنتية والبركانية، من خلال الجودة والابتكار ودعم التنمية العمرانية المستدامة.',
  visionEn:
    'To be recognized as one of the leading manufacturers of cement and volcanic products by delivering innovative, high-quality solutions that support sustainable urban development.',
  missionAr:
    'تقديم منتجات عالية الجودة وموثوقة تلبي احتياجات عملائنا بكفاءة، مع الالتزام بالابتكار وسرعة التنفيذ وبناء شراكات طويلة الأمد.',
  missionEn:
    'To provide reliable cement products that exceed customer expectations through quality, innovation, operational excellence, and long-term partnerships.',
  futureVisionAr:
    'أن نكون خياراً رائداً وموثوقاً في صناعة المنتجات الأسمنتية والبركانية، من خلال الجودة والابتكار ودعم التنمية العمرانية المستدامة.',
  futureVisionEn:
    'To be a leading and trusted manufacturer of concrete blocks, cement, and volcanic products in the Kingdom, delivering innovative, high-quality solutions that support the growth of the construction sector and a more sustainable future.',
  values: [
    { ar: 'الجودة', en: 'Quality' },
    { ar: 'الابتكار', en: 'Innovation' },
    { ar: 'النزاهة', en: 'Integrity' },
    { ar: 'الالتزام', en: 'Commitment' },
    { ar: 'الاستدامة', en: 'Sustainability' },
    { ar: 'رضا العملاء', en: 'Customer Satisfaction' },
  ],
  // PDF p.3 Commitment to Vision 2030 & Pledge Quote & Benefits
  vision2030Ar:
    'نلتزم بدعم مستهدفات رؤية المملكة العربية السعودية 2030 من خلال تعزيز جودة المنتجات، ودعم التصنيع المحلي، وتبني الابتكار والتقنيات الحديثة، والمساهمة في تحقيق التنمية المستدامة في قطاع البناء والتشييد.',
  vision2030En:
    'We are committed to supporting Saudi Vision 2030 targets by advancing product quality, strengthening local manufacturing, adopting modern automation, and contributing to sustainable growth across the Kingdom’s construction sector.',
  pledgeQuoteAr: 'بكم نبني الثقة... وبكم نصنع مستقبلاً أكثر قوة.',
  pledgeQuoteEn: 'With you we build trust... and with you we build a stronger future.',
  blockBenefits: [
    { ar: 'التماسك الجيد للحوائط عند التلييس', en: 'Strong plaster bonding on finished walls' },
    { ar: 'خفة الوزن لتقليل الأحمال الإنشائية', en: 'Lightweight dead-load reduction' },
    { ar: 'القوة والمتانة الهيكلية العالية', en: 'High structural durability & strength' },
    { ar: 'سهولة تنفيذ التمديدات الكهربائية والصحية', en: 'Ease of electrical & plumbing rough-ins' },
    { ar: 'مقاومة الحريق بمعايير معتمدة', en: 'Certified fire endurance' },
    { ar: 'كفاءة العزل الحراري', en: 'Reliable thermal insulation efficiency' },
  ],
  teamServiceBenefits: [
    { ar: 'سرعة تنفيذ الطلبات والتوريد', en: 'Fast order fulfillment & crane-truck delivery' },
    { ar: 'استخدام مواد خام عالية الجودة', en: 'Select high-grade raw volcanic & cement aggregates' },
    { ar: 'تقديم حلول مناسبة لمختلف أنواع المشاريع', en: 'Engineered solutions across all building scopes' },
    { ar: 'الالتزام الصارم بمواعيد التسليم', en: 'Strict on-time site delivery scheduling' },
    { ar: 'خدمة عملاء متميزة وسريعة الاستجابة', en: 'Dedicated responsive B2B client support' },
  ],
  // PDF p.6 Competitive Advantages (8 items) & Quality Assurance (5 procedures)
  competitiveAdvantages: [
    { ar: 'دقة عالية في المقاسات والجودة', en: 'High dimensional precision & batch consistency' },
    { ar: 'مواد خام مختارة بعناية', en: 'Carefully graded volcanic & aggregate materials' },
    { ar: 'الالتزام بالمواعيد واحتياجات العملاء', en: 'Schedule reliability tailored to project needs' },
    { ar: 'خطوط إنتاج آلية ومتطورة', en: 'Automated modern hydraulic molding lines' },
    { ar: 'سرعة في الإنتاج والتوريد', en: 'High-volume 50,000 blocks/day output & fleet' },
    { ar: 'جودة ثابتة وفق المعايير المطلوبة', en: 'Uniform SASO & ISO quality compliance' },
    { ar: 'فريق فني متخصص', en: 'Specialized engineering & laboratory team' },
    { ar: 'أسعار تنافسية وحلول مرنة', en: 'Competitive pricing & flexible supply terms' },
  ],
  qcProcedures: [
    { ar: 'اختيار وفحص المواد الخام الأولية', en: 'Incoming raw aggregate & cement inspection' },
    { ar: 'مراقبة دقيقة لكافة مراحل الإنتاج والخلط', en: 'In-line batching & production monitoring' },
    { ar: 'اختبارات مقاومة الضغط الميكانيكي', en: 'Compressive strength (MPa) laboratory testing' },
    { ar: 'التحقق المستمر من دقة الأبعاد الهندسية', en: 'Dimensional tolerance & face squareness checks' },
    { ar: 'تقييم الكثافة الجافة ونسبة امتصاص الماء', en: 'Dry density & water absorption verification' },
  ],
  qcOverviewAr:
    'تمثل الجودة الركيزة الأساسية في جميع عمليات المصنع، حيث يتم تطبيق نظام رقابة شامل يضمن مطابقة المنتجات لأعلى المواصفات الفنية ومعايير الأداء.',
  qcOverviewEn:
    'Quality is the foundation of every operation at Anas Al-Dahlawi Factory, governed by an integrated monitoring regime ensuring full compliance with technical and structural standards.',
  // PDF p.5 Target Sectors (all 7 verbatim sectors) & Our Team
  targetSectors: [
    { ar: 'المشاريع السكنية', en: 'Residential Developments' },
    { ar: 'المشاريع التجارية', en: 'Commercial Complexes' },
    { ar: 'المشاريع الصناعية', en: 'Industrial Facilities' },
    { ar: 'المشاريع الحكومية', en: 'Government Projects' },
    { ar: 'مشاريع البنية التحتية', en: 'Infrastructure Works' },
    { ar: 'شركات المقاولات', en: 'Contracting Companies' },
    { ar: 'المطورين العقاريين', en: 'Real Estate Developers' },
  ],
  teamPhoto: '/media/company/factory-team.webp',
  teamMessageAr:
    'نفخر بفريق عمل متخصص وذو خبرة يضم نخبة من المهندسين والفنيين والمشرفين والإداريين، يمتلكون المعرفة الفنية والخبرة التشغيلية اللازمة لإدارة عمليات الإنتاج بكفاءة وموثوقية. نعمل وفق منهجية واضحة تركز على الدقة، الجودة، السلامة، وتحسين الأداء المستمر، مع متابعة دقيقة لمراحل الإنتاج لضمان ثبات جودة المنتجات والالتزام بالمواصفات المطلوبة. فريقنا هو أحد أهم عناصر قوتنا، وثقتنا بخبراته تنعكس مباشرة على جودة منتجاتنا ورضا عملائنا.',
  teamMessageEn:
    'We are proud of our highly skilled and experienced team of engineers, technicians, supervisors, and administrators, who possess the technical knowledge and operational expertise to manage production efficiently and reliably. We follow a clear approach focused on precision, quality, safety, and continuous improvement, with close monitoring of all production stages to ensure consistent product quality and compliance with required standards.',
  // PDF p.7 Volcanic Block Narrative & All 6 Official Manufacturing Stages
  silosPhoto: '/media/company/silos-panoramic.webp',
  volcanicScoriaPhoto: '/media/company/volcanic-scoria.webp',
  volcanicOverviewAr:
    'يُعد البلوك البركاني أحد أنواع مواد البناء المتطورة، ويُصنع من الصخور البركانية الطبيعية المستخرجة من الجبال البركانية، والتي تحتوي على مواد طبيعية مثل السيليكا والبازلت وغيرها من المعادن البركانية. ويتميز البلوك البركاني بخفة الوزن، والمتانة، ومقاومة الحريق، والعزل الحراري، مما يجعله خياراً عملياً وفعالاً لمختلف المشاريع السكنية والتجارية والصناعية.',
  volcanicOverviewEn:
    'Volcanic blocks are produced from natural basalt and silica-rich scoria quarried from volcanic mountains. Naturally lightweight, fire-resistant, structurally durable, and thermally insulating, they deliver superior performance across residential, commercial, and industrial structures.',
  manufacturingStages: [
    {
      step: '01',
      titleAr: 'اختيار وفحص المواد الخام',
      titleEn: 'Raw Material Selection & Inspection',
      descAr: 'اختيار وفحص الركام البركاني الطبيعي والإسمنت والبحص بدقة مخبرية قبل دخول خطوط الإنتاج.',
      descEn: 'Rigorous grading and acceptance testing of natural volcanic scoria, sand, and cement before silo intake.',
      image: '/media/gallery/02-raw-materials.jpg',
    },
    {
      step: '02',
      titleAr: 'الخلط وفق نسب دقيقة',
      titleEn: 'Precision Ratio Batching & Mixing',
      descAr: 'وزن وخلط المكونات والماء آلياً وفق نسب تصميمية مضبوطة تضمن تجانس كل دفعة إنتاجية.',
      descEn: 'Computer-metered proportioning of aggregates, cement, and water ensuring repeatable batch uniformity.',
      image: '/media/gallery/01-silos-hero.jpg',
    },
    {
      step: '03',
      titleAr: 'الكبس والتشكيل الآلي',
      titleEn: 'Automated Molding & Vibro-Compaction',
      descAr: 'الكبس الهيدروليكي عالي التردد داخل قوالب دقيقة لتشكيل الفتحات وتعاشيق الدوف تيل بطاقة تصل إلى 50,000 بلوك يومياً.',
      descEn: 'High-frequency automated hydraulic molding shaping clean cavities, mortar flutes, and interlocks up to 50,000 blocks/day.',
      image: '/media/gallery/03-automated-molding.jpg',
    },
    {
      step: '04',
      titleAr: 'المعالجة للوصول إلى أعلى درجات الصلابة',
      titleEn: 'Controlled Curing to Maximum Strength',
      descAr: 'ترتيب الألواح في ساحات المعالجة والترطيب المبرمج حتى بلوغ الصلابة المطلوبة وثبات الأبعاد.',
      descEn: 'Controlled curing intervals ensure optimal cement hydration, compressive hardness, and zero shrinkage warpage.',
      image: '/media/gallery/04-controlled-curing.jpg',
    },
    {
      step: '05',
      titleAr: 'الفحص والاختبارات النهائية',
      titleEn: 'Final Quality Inspection & Testing',
      descAr: 'فحص عينات من كل تشغيلة في مختبر الجودة لقياس المقاومة للضغط والكثافة ونسبة الامتصاص والأبعاد.',
      descEn: 'Batch laboratory verification of compressive MPa, dry density, water absorption, and dimensional tolerances.',
      image: '/media/gallery/05-quality-inspection.jpg',
    },
    {
      step: '06',
      titleAr: 'التخزين والتجهيز للتوريد',
      titleEn: 'Pallet Storage & Dispatch Preparation',
      descAr: 'ترتيب الطبليات الجاهزة وتحميلها على أسطول الشاحنات المزودة بالرافعات للتوصيل إلى مواقع المشاريع بالمملكة.',
      descEn: 'Palletized yard staging and dispatch via dedicated self-loading crane trucks directly to sites across Saudi Arabia.',
      image: '/media/gallery/06-fleet-dispatch.jpg',
    },
  ] satisfies ManufacturingStageItem[],
  // Public-Safe Redacted ISO Top-55% Extracts (PDF pp. 27–29)
  certificates: [
    {
      id: 'ISO-41001',
      titleAr: 'ISO 41001:2018 — نظام إدارة المرافق',
      titleEn: 'ISO 41001:2018 — Facility Management System',
      issuer: 'QVR / DAAS (CAB # 36064)',
      regNo: 'DAAS-FAP-001324',
      validRange: '05 Oct 2026 – 04 Oct 2029',
      image: '/media/certs/iso-41001-extract.webp',
      noteAr: 'مستخرج عام معتمد — يشمل نطاق الشهادة تصنيع البلوك الأسمنتي والخرسانة والنقل البري الثقيل.',
      noteEn: 'Public extract — Scope covers hollow cement blocks, concrete mixes, and heavy land haulage.',
    },
    {
      id: 'ISO-14001',
      titleAr: 'ISO 14001:2015 — نظام الإدارة البيئية',
      titleEn: 'ISO 14001:2015 — Environmental Management System',
      issuer: 'GCPL / UAF / IAF',
      regNo: 'CD100V62027518',
      validRange: '05 Oct 2026 – 04 Oct 2029 (Annual surveillance: 04 Oct 2027)',
      image: '/media/certs/iso-14001-extract.webp',
      noteAr: 'مستخرج عام معتمد — فترة الصلاحية الكاملة حتى 2029 خاضعة لتدقيق المتابعة السنوي في أكتوبر 2027.',
      noteEn: 'Public extract — 3-year registration through 2029 subject to scheduled annual surveillance audit.',
    },
    {
      id: 'ISO-45001',
      titleAr: 'ISO 45001:2018 — السلامة والصحة المهنية',
      titleEn: 'ISO 45001:2018 — Occupational Health & Safety',
      issuer: 'GCPL / UAF / IAF',
      regNo: 'EF100V62027519',
      validRange: '05 Oct 2026 – 04 Oct 2029 (Annual surveillance: 04 Oct 2027)',
      image: '/media/certs/iso-45001-extract.webp',
      noteAr: 'مستخرج عام معتمد — يغطي معايير السلامة المهنية في خطوط الإنتاج الآلية وأسطول الشحن.',
      noteEn: 'Public extract — Occupational health and safety management across automated plant lines and fleet logistics.',
    },
  ] satisfies CertificateItem[],
  // All 13 Verified Partner & Customer Organizations (CF-007)
  partners: [
    { id: 'P01', nameAr: 'شركة صالح الأزهري للمقاولات للبناء والتشييد', nameEn: 'Saleh Alazhari for Contracting', logo: '/media/logos/partners/saleh-alazhari.webp', darkBg: false },
    { id: 'P02', nameAr: 'شركة تال للإنشاءات', nameEn: 'TAL Construction Company', logo: '/media/logos/partners/tal-construction.webp', darkBg: false },
    { id: 'P03', nameAr: 'شركة طيبة التعمير (TAC)', nameEn: 'Taiba Construction Company (TAC)', logo: '/media/logos/partners/taiba-tac.webp', darkBg: false },
    { id: 'P04', nameAr: 'أركان للتطوير العقاري', nameEn: 'Arkaan Properties', logo: '/media/logos/partners/arkaan-properties.webp', darkBg: false },
    { id: 'P05', nameAr: 'شركة دروب العز', nameEn: 'Duroob Alezz Company', logo: '/media/logos/partners/duroob-alezz.webp', darkBg: false },
    { id: 'P06', nameAr: 'سكني للمقاولات العامة والعقارات', nameEn: 'SKNY Construction & Real Estate', logo: '/media/logos/partners/skny.webp', darkBg: false },
    { id: 'P07', nameAr: 'المسكن الراقي للتطوير العقاري', nameEn: 'Al Maskan Al Raqi Real Estate', logo: '/media/logos/partners/al-maskan-al-raqi.webp', darkBg: false },
    { id: 'P08', nameAr: 'بيت المستقبل الحديث (N.F.H)', nameEn: 'Bait Almustaqbal Alhadeeth (N.F.H)', logo: '/media/logos/partners/nfh-bait-almustaqbal.webp', darkBg: false },
    { id: 'P09', nameAr: 'الطيار العربي للمقاولات', nameEn: 'Altayar Alarabi Contracting Company', logo: '/media/logos/partners/altayar-alarabi.webp', darkBg: false },
    { id: 'P10', nameAr: 'شركة أملاك للتطوير والاستثمار العقاري', nameEn: 'Amlak Real Estate Development & Investment', logo: '/media/logos/partners/amlak.webp', darkBg: false, maxHeightPx: 44 },
    { id: 'P11', nameAr: 'الغامدي للعقارات', nameEn: 'Alghamdi Real Estate', logo: '/media/logos/partners/alghamdi-real-estate.webp', darkBg: false, maxHeightPx: 44 },
    { id: 'P12', nameAr: 'بروج المدينة', nameEn: 'Burooj Almadina', logo: '/media/logos/partners/burooj-almadina.webp', darkBg: false },
    { id: 'P13', nameAr: 'المحمل العقارية', nameEn: 'Al Mahmal Real Estate', logo: '/media/logos/partners/al-mahmal.webp', darkBg: false },
  ] satisfies PartnerItem[],
};
