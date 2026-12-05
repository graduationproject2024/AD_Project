'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Locale = 'ar' | 'en';

export interface QuoteBasketItem {
  sku: string;
  familySlug: string;
  nameAr: string;
  nameEn: string;
  sizeLabel: string;
  category: 'cement' | 'volcanic';
  quantity: number;
  photo: string;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  isRtl: boolean;
  basket: QuoteBasketItem[];
  basketOpen: boolean;
  setBasketOpen: (open: boolean) => void;
  addToBasket: (item: Omit<QuoteBasketItem, 'quantity'>, qty?: number, openDrawer?: boolean) => void;
  updateBasketQty: (sku: string, qty: number) => void;
  removeFromBasket: (sku: string) => void;
  clearBasket: () => void;
  totalBlocks: number;
}

const AppContext = createContext<AppContextValue | null>(null);

function isValidStoredBasketItem(x: unknown): x is QuoteBasketItem {
  if (typeof x !== 'object' || x === null) return false;
  const o = x as Record<string, unknown>;
  return (
    typeof o.sku === 'string' &&
    typeof o.familySlug === 'string' &&
    typeof o.nameAr === 'string' &&
    typeof o.nameEn === 'string' &&
    typeof o.sizeLabel === 'string' &&
    (o.category === 'cement' || o.category === 'volcanic') &&
    typeof o.quantity === 'number' &&
    Number.isFinite(o.quantity) &&
    o.quantity >= 1 &&
    typeof o.photo === 'string' &&
    o.photo.startsWith('/media/')
  );
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar');
  const [basket, setBasket] = useState<QuoteBasketItem[]>([]);
  const [basketOpen, setBasketOpen] = useState(false);

  useEffect(() => {
    try {
      const urlLang = new URLSearchParams(window.location.search).get('lang');
      const stored = window.localStorage.getItem('ad-locale');
      const resolved: Locale =
        urlLang === 'en' || urlLang === 'ar'
          ? urlLang
          : stored === 'en' || stored === 'ar'
          ? stored
          : 'ar';
      setLocaleState(resolved);
      document.documentElement.lang = resolved;
      document.documentElement.dir = resolved === 'ar' ? 'rtl' : 'ltr';

      const savedBasket = window.localStorage.getItem('ad-quote-basket');
      if (savedBasket) {
        const parsed = JSON.parse(savedBasket);
        if (Array.isArray(parsed)) {
          setBasket(parsed.filter(isValidStoredBasketItem));
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    try {
      window.localStorage.setItem('ad-locale', loc);
      document.documentElement.lang = loc;
      document.documentElement.dir = loc === 'ar' ? 'rtl' : 'ltr';
    } catch {
      // Ignore storage errors
    }
  };

  const toggleLocale = () => setLocale(locale === 'ar' ? 'en' : 'ar');

  const saveStorage = (next: QuoteBasketItem[]) => {
    try {
      window.localStorage.setItem('ad-quote-basket', JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const addToBasket = (item: Omit<QuoteBasketItem, 'quantity'>, qty = 500, openDrawer = true) => {
    const cleanQty = Number.isFinite(qty) ? Math.max(1, Math.min(1_000_000, Math.round(qty))) : 500;
    const safePhoto = item.photo.startsWith('/media/') ? item.photo : '/media/logos/dahlawi-logo.png';
    setBasket((prev) => {
      const existing = prev.find((b) => b.sku === item.sku);
      const next = existing
        ? prev.map((b) =>
            b.sku === item.sku
              ? { ...b, quantity: Math.min(1_000_000, b.quantity + cleanQty) }
              : b
          )
        : [...prev, { ...item, photo: safePhoto, quantity: cleanQty }];
      saveStorage(next);
      return next;
    });
    if (openDrawer) setBasketOpen(true);
  };

  const updateBasketQty = (sku: string, qty: number) => {
    if (!Number.isFinite(qty)) return;
    const clamped = Math.max(1, Math.min(1_000_000, Math.round(qty)));
    setBasket((prev) => {
      const next = prev.map((b) => (b.sku === sku ? { ...b, quantity: clamped } : b));
      saveStorage(next);
      return next;
    });
  };

  const removeFromBasket = (sku: string) => {
    setBasket((prev) => {
      const next = prev.filter((b) => b.sku !== sku);
      saveStorage(next);
      return next;
    });
  };

  const clearBasket = () => {
    setBasket([]);
    saveStorage([]);
  };

  const totalBlocks = basket.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        isRtl: locale === 'ar',
        basket,
        basketOpen,
        setBasketOpen,
        addToBasket,
        updateBasketQty,
        removeFromBasket,
        clearBasket,
        totalBlocks,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
