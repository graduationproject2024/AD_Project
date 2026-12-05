'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, Trash2, Calculator, ArrowRight, ArrowLeft } from 'lucide-react';
import { useApp } from '@/lib/i18n';
import { COMPANY_INFO } from '@/data/company';

export function QuoteBasketDrawer() {
  const { locale, basket, basketOpen, setBasketOpen, updateBasketQty, removeFromBasket, totalBlocks } = useApp();
  const isAr = locale === 'ar';
  const [wallLen, setWallLen] = useState('10');
  const [wallHeight, setWallHeight] = useState('3.2');
  const [showCalc, setShowCalc] = useState(false);

  useEffect(() => {
    if (!basketOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBasketOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [basketOpen, setBasketOpen]);

  if (!basketOpen) return null;

  const estimatedBlocks = Math.ceil((Number(wallLen) || 0) * (Number(wallHeight) || 0) * 12.5 * 1.05);

  const whatsappSummary = encodeURIComponent(
    (isAr
      ? `السلام عليكم، أرغب بطلب عرض سعر من مصنع أنس الدهلوي:\n`
      : `Hello Anas Al-Dahlawi Factory, I would like a quotation for:\n`) +
      basket
        .map(
          (i) =>
            `- ${isAr ? i.nameAr : i.nameEn} (${i.sizeLabel} cm | SKU: ${i.sku}): ${i.quantity.toLocaleString()} ${isAr ? 'حبة' : 'pcs'}`
        )
        .join('\n')
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-[#1C1E22]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'سلة طلب التسعير' : 'Quotation Basket'}
      onClick={(e) => {
        if (e.target === e.currentTarget) setBasketOpen(false);
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#F3F1EC] text-[#1C1E22] border-s border-[#383B40]">
        <div className="flex items-center justify-between border-b border-[#CFCAC0] bg-[#1C1E22] px-5 py-4 text-[#F3F1EC]">
          <div>
            <h2 className="text-base font-bold">
              {isAr ? 'سلة طلب التسعير' : 'Quotation Basket'}
            </h2>
            <p className="text-xs text-[#C5C2BA] font-mono-spec">
              {basket.length} {isAr ? 'أصناف' : 'items'} · {totalBlocks.toLocaleString()} {isAr ? 'بلوك' : 'blocks'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBasketOpen(false)}
            aria-label={isAr ? 'إغلاق السلة' : 'Close basket'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[#383B40] bg-[#2B2E33] text-[#F3F1EC] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Wall Area Masonry Estimator */}
        <div className="border-b border-[#CFCAC0] bg-[#E5E1D8] px-5 py-3">
          <button
            type="button"
            onClick={() => setShowCalc(!showCalc)}
            className="flex min-h-[44px] w-full items-center justify-between text-xs font-semibold text-[#1C1E22] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Calculator className="h-4 w-4 text-[#A8360E]" aria-hidden="true" />
              {isAr ? 'حاسبة كمية البلوك لمساحة الجدار (12.5 بلوك/م² + 5% هالك)' : 'Wall Area Block Estimator (12.5/m² + 5% allowance)'}
            </span>
            <span>{showCalc ? '−' : '+'}</span>
          </button>
          {showCalc && (
            <div className="mt-2 grid grid-cols-2 gap-2 pb-1 text-xs">
              <label className="block">
                <span className="text-[#52565E]">{isAr ? 'طول الجدار (متر)' : 'Wall Length (m)'}</span>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={wallLen}
                  onChange={(e) => setWallLen(e.target.value)}
                  className="mt-1 w-full min-h-[40px] rounded-[2px] border border-[#CFCAC0] bg-white px-2 font-mono-spec"
                />
              </label>
              <label className="block">
                <span className="text-[#52565E]">{isAr ? 'ارتفاع الجدار (متر)' : 'Wall Height (m)'}</span>
                <input
                  type="number"
                  min="1"
                  step="0.1"
                  value={wallHeight}
                  onChange={(e) => setWallHeight(e.target.value)}
                  className="mt-1 w-full min-h-[40px] rounded-[2px] border border-[#CFCAC0] bg-white px-2 font-mono-spec"
                />
              </label>
              <div className="col-span-2 flex items-center justify-between rounded-[2px] bg-[#1C1E22] px-3 py-2 text-[#F3F1EC]">
                <span>{isAr ? 'الكمية التقديرية:' : 'Estimated Quantity:'}</span>
                <strong className="font-mono-spec text-[#F27642]">{estimatedBlocks.toLocaleString()} {isAr ? 'بلوك' : 'blocks'}</strong>
              </div>
            </div>
          )}
        </div>

        {/* Basket Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {basket.length === 0 ? (
            <div className="border border-dashed border-[#B8B3A8] bg-white p-6 text-center">
              <p className="text-sm font-medium text-[#52565E]">
                {isAr
                  ? 'السلة فارغة حالياً. تصفح الكتالوج أو المعرض ثلاثي الأبعاد لإضافة المنتجات.'
                  : 'Your quotation basket is empty. Add products from the catalog or 3D showroom.'}
              </p>
              <Link
                href="/products"
                onClick={() => setBasketOpen(false)}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#1C1E22] px-4 text-xs font-semibold text-[#F3F1EC]"
              >
                {isAr ? 'تصفح المنتجات' : 'Browse Catalog'}
              </Link>
            </div>
          ) : (
            basket.map((item) => (
              <div key={item.sku} className="flex gap-3 border border-[#CFCAC0] bg-white p-3">
                <img src={item.photo} alt="" className="h-16 w-16 shrink-0 object-cover bg-[#F3F1EC]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-bold text-[#1C1E22] truncate">
                      {isAr ? item.nameAr : item.nameEn}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromBasket(item.sku)}
                      aria-label={isAr ? `حذف ${item.nameAr}` : `Remove ${item.nameEn}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B42318] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-[11px] font-mono-spec text-[#52565E]" dir="ltr">
                    {item.sku} · {item.sizeLabel} cm
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <label htmlFor={`drawer-qty-${item.sku}`} className="text-[11px] text-[#52565E]">
                      {isAr ? 'الكمية:' : 'Qty:'}
                    </label>
                    <input
                      id={`drawer-qty-${item.sku}`}
                      type="number"
                      min={1}
                      max={1000000}
                      value={item.quantity}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === '') return;
                        const num = Number(raw);
                        if (Number.isFinite(num) && num >= 1) updateBasketQty(item.sku, num);
                      }}
                      className="w-28 min-h-[44px] rounded-[2px] border border-[#CFCAC0] bg-[#F3F1EC] px-2 text-xs font-mono-spec"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {basket.length > 0 && (
          <div className="border-t border-[#CFCAC0] bg-white p-5 space-y-2.5">
            <Link
              href="/quote"
              onClick={() => setBasketOpen(false)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#E85D24] px-4 text-sm font-bold text-[#1C1E22] hover:bg-[#D44E19]"
            >
              <span>{isAr ? 'إكمال طلب عرض السعر الرسمي' : 'Proceed to Official Quote Request'}</span>
              {isAr ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </Link>
            <a
              href={`https://wa.me/${COMPANY_INFO.whatsappDigits}?text=${whatsappSummary}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] w-full items-center justify-center rounded-[4px] border border-[#383B40] bg-[#1C1E22] px-4 text-xs font-semibold text-[#F3F1EC]"
            >
              {isAr ? 'إرسال الملخص عبر واتساب المبيعات' : 'Send Summary via Sales WhatsApp'}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
