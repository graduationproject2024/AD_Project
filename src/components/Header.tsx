'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ShoppingBag, Globe, Box } from 'lucide-react';
import { useApp } from '@/lib/i18n';

export function Header() {
  const { locale, toggleLocale, basket, setBasketOpen } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const isAr = locale === 'ar';

  const navItems = [
    { href: '/products', ar: 'المنتجات', en: 'Products' },
    { href: '/showroom', ar: 'المعرض 3D', en: '3D Showroom', icon: true },
    { href: '/compare', ar: 'المقارنة', en: 'Compare' },
    { href: '/services', ar: 'الخدمات', en: 'Services' },
    { href: '/manufacturing', ar: 'التصنيع والجودة', en: 'Plant & ISO' },
    { href: '/about', ar: 'عن المصنع', en: 'About' },
    { href: '/contact', ar: 'تواصل معنا', en: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#CFCAC0] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Start */}
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-3 text-[#1C1E22] focus-visible:outline-2"
        >
          <img
            src="/media/logos/dahlawi-logo.png"
            alt={isAr ? 'شعار مصنع أنس الدهلوي' : 'Anas Al-Dahlawi Factory Logo'}
            className="h-10 w-auto object-contain"
          />
          <div className="hidden sm:block leading-tight">
            <div className="text-sm font-bold text-[#1C1E22]">
              {isAr ? 'مصنع أنس الدهلوي' : 'Anas Al-Dahlawi'}
            </div>
            <div className="text-[11px] font-medium text-[#52565E]">
              {isAr ? 'للمنتجات الأسمنتية والبركانية' : 'Cement & Volcanic Products'}
            </div>
          </div>
          <div className="sm:hidden leading-tight">
            <div className="text-xs font-bold text-[#1C1E22]">
              {isAr ? 'مصنع أنس الدهلوي' : 'Anas Al-Dahlawi'}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label={isAr ? 'التنقل الرئيسي' : 'Primary navigation'} className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[44px] items-center gap-1.5 px-2.5 text-sm whitespace-nowrap transition-colors border-b-2 ${
                  active
                    ? 'border-[#E0521E] text-[#1C1E22] font-semibold'
                    : 'border-transparent text-[#52565E] font-medium hover:text-[#1C1E22] hover:border-[#CFCAC0]'
                }`}
              >
                {item.icon && <Box className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />}
                <span>{isAr ? item.ar : item.en}</span>
              </Link>
            );
          })}
        </nav>

        {/* Actions End */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={isAr ? 'EN — Switch to English' : 'AR — التبديل إلى العربية'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[#CFCAC0] bg-[#F6F4EF] px-2.5 text-xs font-semibold text-[#1C1E22] hover:border-[#383B40] cursor-pointer"
          >
            <Globe className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
            <span>{isAr ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBasketOpen(true)}
            aria-label={isAr ? `${basket.length} — سلة طلب التسعير` : `${basket.length} — Open quotation basket`}
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[2px] border border-[#CFCAC0] bg-[#F6F4EF] px-2.5 text-xs font-semibold text-[#1C1E22] hover:border-[#383B40] cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#1C1E22]" aria-hidden="true" />
            <span className="font-mono-spec">{basket.length}</span>
          </button>

          <Link
            href="/quote"
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#E85D24] px-4 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19] transition-colors"
          >
            {isAr ? 'اطلب عرض سعر' : 'Request Quote'}
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(!drawerOpen)}
            aria-expanded={drawerOpen}
            aria-label={isAr ? 'فتح القائمة' : 'Toggle menu'}
            className="inline-flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#CFCAC0] bg-[#F6F4EF] text-[#1C1E22] cursor-pointer"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <nav
          aria-label={isAr ? 'قائمة الجوال' : 'Mobile navigation'}
          className="border-t border-[#CFCAC0] bg-white px-4 py-4 lg:hidden space-y-1"
        >
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-[44px] items-center justify-between border-b border-[#EFECE6] px-2 text-sm ${
                  active ? 'font-bold text-[#A8360E]' : 'font-medium text-[#1C1E22]'
                }`}
              >
                <span>{isAr ? item.ar : item.en}</span>
              </Link>
            );
          })}
          <div className="pt-3">
            <Link
              href="/quote"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] bg-[#E85D24] px-4 text-sm font-bold text-[#1C1E22]"
            >
              {isAr ? 'اطلب عرض سعر' : 'Request Quote'}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
