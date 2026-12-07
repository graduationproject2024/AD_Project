'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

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
  hydrated: boolean;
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
  const [hydrated, setHydrated] = useState(false);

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
    } finally {
      setHydrated(true);
    }

    const handleStorageSync = (e: StorageEvent) => {
      try {
        if (e.key === 'ad-quote-basket') {
          if (!e.newValue) {
            setBasket([]);
            return;
          }
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) {
            setBasket(parsed.filter(isValidStoredBasketItem));
          }
        } else if (e.key === 'ad-locale' && (e.newValue === 'ar' || e.newValue === 'en')) {
          setLocaleState(e.newValue);
          document.documentElement.lang = e.newValue;
          document.documentElement.dir = e.newValue === 'ar' ? 'rtl' : 'ltr';
        }
      } catch {
        // Ignore malformed external storage mutations
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  // Persist basket updates cleanly outside React state updater functions
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem('ad-quote-basket', JSON.stringify(basket));
    } catch {
      // Ignore storage errors
    }
  }, [basket, hydrated]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    try {
      window.localStorage.setItem('ad-locale', loc);
      document.documentElement.lang = loc;
      document.documentElement.dir = loc === 'ar' ? 'rtl' : 'ltr';
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'ar' ? 'en' : 'ar');
  }, [locale, setLocale]);

  const addToBasket = useCallback((item: Omit<QuoteBasketItem, 'quantity'>, qty = 500, openDrawer = true) => {
    const cleanQty = Number.isFinite(qty) ? Math.max(1, Math.min(1_000_000, Math.round(qty))) : 500;
    const safePhoto = item.photo.startsWith('/media/') ? item.photo : '/media/logos/dahlawi-logo.png';
    setBasket((prev) => {
      const existing = prev.find((b) => b.sku === item.sku);
      return existing
        ? prev.map((b) =>
            b.sku === item.sku
              ? { ...b, quantity: Math.min(1_000_000, b.quantity + cleanQty) }
              : b
          )
        : [...prev, { ...item, photo: safePhoto, quantity: cleanQty }];
    });
    if (openDrawer) setBasketOpen(true);
  }, []);

  const updateBasketQty = useCallback((sku: string, qty: number) => {
    if (!Number.isFinite(qty)) return;
    const clamped = Math.max(1, Math.min(1_000_000, Math.round(qty)));
    setBasket((prev) => prev.map((b) => (b.sku === sku ? { ...b, quantity: clamped } : b)));
  }, []);

  const removeFromBasket = useCallback((sku: string) => {
    setBasket((prev) => prev.filter((b) => b.sku !== sku));
  }, []);

  const clearBasket = useCallback(() => {
    setBasket([]);
  }, []);

  const totalBlocks = basket.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        isRtl: locale === 'ar',
        hydrated,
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
