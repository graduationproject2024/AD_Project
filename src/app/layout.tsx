import type { Metadata } from 'next';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import '@fontsource/ibm-plex-mono/700.css';
import './globals.css';
import { AppProvider } from '@/lib/i18n';
import { Header } from '@/components/Header';
import { QuoteBasketDrawer } from '@/components/QuoteBasketDrawer';
import { Footer } from '@/components/Footer';
import { COMPANY_INFO } from '@/data/company';

export const metadata: Metadata = {
  metadataBase: new URL('https://dahlawi.sa'),
  title: {
    default: 'مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية | Anas Al-Dahlawi Factory',
    template: '%s | مصنع أنس الدهلوي',
  },
  description:
    'مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية بالمدينة الصناعية بالمدينة المنورة (مدن): بلوك أسمنتي، بلوك بركاني، بلوك معزول وساندويش، معرض ثلاثي الأبعاد ونظام طلب عروض الأسعار.',
  keywords: [
    'مصنع أنس الدهلوي',
    'بلوك أسمنتي المدينة المنورة',
    'بلوك بركاني',
    'بلوك معزول جفالي',
    'مواد بناء السعودية',
    'Anas Al-Dahlawi Cement Factory',
    'Volcanic Blocks Madinah',
  ],
  openGraph: {
    title: 'مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية',
    description: 'منتجات أسمنتية وبركانية عالية الجودة ومعرض ثلاثي الأبعاد تفاعلي — المدينة المنورة',
    type: 'website',
    locale: 'ar_SA',
    url: 'https://dahlawi.sa',
    images: [{ url: '/media/posters/hero-aerial.jpg', width: 1280, height: 720 }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: COMPANY_INFO.brandNameAr,
    alternateName: COMPANY_INFO.brandNameEn,
    url: 'https://dahlawi.sa',
    logo: 'https://dahlawi.sa/media/logos/dahlawi-logo.png',
    email: COMPANY_INFO.emailPrimary,
    telephone: `+966${COMPANY_INFO.phones[0].slice(1)}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'New Industrial City (MODON), Street No. 87, Building 7296',
      addressLocality: 'Al-Madinah Al-Munawarah',
      postalCode: '42525',
      addressCountry: 'SA',
    },
    sameAs: COMPANY_INFO.socials.map((s) => s.href),
  };

  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-[#F3F1EC] text-[#1C1E22] antialiased selection:bg-[#E85D24] selection:text-[#1C1E22]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd)
              .replace(/</g, '\\u003c')
              .replace(/>/g, '\\u003e')
              .replace(/&/g, '\\u0026'),
          }}
        />
        <AppProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[200] focus:bg-[#1C1E22] focus:text-[#F3F1EC] focus:px-4 focus:py-2"
          >
            تخطي إلى المحتوى | Skip to content
          </a>
          <Header />
          <QuoteBasketDrawer />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
