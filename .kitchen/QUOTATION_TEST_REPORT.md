# Quotation System V2 E2E & Root-Cause Resolution Report (`CF-010`)

**Status**: **PASSED (`100%` of automated unit, API security, drawer Backspace/prefill, and Playwright browser checks passed on clean isolated SQLite DB)**  
**Executed**: `2026-12-07`  
**Isolated Test Database**: `os.tmpdir()/dahlawi-e2e-db-*/quotes-e2e.sqlite` (Pre-existing `.data/quotes.sqlite` preserved untouched with existing real submission `ADQ-20261205-11CCCE9785`).

---

## 1. Root Causes Resolved (`QUOTATION_ROOT_CAUSE_REPORT.md` Verification)

| ID | Defect Resolved | Implementation Verified |
| --- | --- | --- |
| **RC-01** | Inline quotation item builder missing when basket empty | `/quote` initializes `AD-A01-20` row (`qtyDraft: '1000'`) when basket is empty, allows inline switching/removal without SKU re-injection on replacement (`handleFamilySelect`/`handleSkuSelect` clean previous unused SKU from basket), wall calculator estimation (`+5%`), and adding up to 40 SKUs (consolidated server-side in `/api/quotes`). |
| **RC-02** | Numeric quantity inputs trapped Backspace / failed on `٠-٩` | Both `QuoteBasketDrawer.tsx` (`DrawerQtyField`) and `/quote` (`qtyDraft` + `parseNormalizedInt`) allow free clearing/editing and normalize Arabic-Indic digits (`٣٢٠٠` -> `3200`, `٢٥٠٠` -> `2500`). |
| **RC-03** | Mobile-only `05` regex blocked Saudi landlines & `+96605` | `src/lib/quote-validation.ts` (`normalizeAndValidatePhone`) validates Saudi mobiles (`05X`, `+9665X`), Saudi landlines (`011, 012, 013, 014, 016, 017`), `9200`/`800`, and E.164 international numbers. |
| **RC-04** | Double-click / retry duplicates | Client `idempotencyKey` + SQLite partial unique index `idx_quotes_idempotency_key` + `createQuoteRequestIdempotent()` transaction (`201 Created` on first, `200 OK` `{ deduplicated: true }` on replay). |
| **RC-05** | `verifySameOriginRequest` reverse-proxy mismatch | Verified across `host`, `x-forwarded-host`, `x-forwarded-proto` default-port normalization, `PUBLIC_SITE_HOST`, and `sec-fetch-site`. |
| **RC-06** | Unreadable / non-RTL native `<input type="date">` | Replaced with accessible 3-column RTL Day/Month/Year selector + `DELIVERY_WINDOWS` presets validated against Riyadh time (`getTodayRiyadhIso()`). |
| **RC-07** | Hardcoded Arabic API validation errors on EN requests | `detectRequestLocale` + `resolveApiError` return bilingual `{ ok: false, code, error, errorAr, errorEn, field }` payloads; tracking badge localizes `lookupResult.status` (`جديد`, `قيد المراجعة`, etc.). |
| **RC-08** | Cross-tab & hydration `localStorage` overwrite risk | `i18n.tsx` guards persistence behind `hydrated` and syncs across browser tabs via `window.addEventListener('storage', ...)`. |
| **RC-09** | Honest notification delivery disclosure | `/api/quotes` returns `storedInDb: true` and `notificationStatus: 'email_dispatched' | 'webhook_dispatched' | 'portal_only'`, and `/quote` displays exact sales desk & WhatsApp escalation clearly. |

---

## 2. Observed Unit & Browser Verification Evidence (`2026-12-07`)

1. **Unit Tests (`node --test tests/unit/catalog-and-quotes.test.mjs`)**: **`6 / 6` passed (`0` failed, `0` skipped)** covering digit normalization (`٠٥١٠٥١٥٤٧٧`, `٢٬٥٠٠`), Saudi landlines (`0148401234`, `0112345678`), reverse-proxy origins, CSV formula injection neutralization (+ `\uFEFF` UTF-8 BOM in Admin CSV export), unredacted certificate removal assertion, and SQLite non-destructive schema migration & idempotent creation.
2. **Playwright E2E (`tests/e2e/verify-site.mjs`)**:
   - **Legacy fallback token**: `GET /api/admin/quotes` with legacy token -> **`401 Unauthorized`**.
   - **Fake SKU rejection**: `POST /api/quotes` with `FAKE-SKU-INJECT` -> **`400 Bad Request`**.
   - **Bilingual error check**: Invalid phone with `locale: 'ar'` returned Arabic `error`; `locale: 'en'` returned English `error`.
   - **HTTP Idempotency Replay & Landline `014`**: Submitting `0148401234` + `AD-C01-15` twice with identical `idempotencyKey` returned `201` (`ADQ-20261207-750EFDBA59`) then `200` (`deduplicated: true`, identical `referenceId`).
   - **Drawer Backspace & Prefill Flow**: Added `AD-B06-20` -> cleared `#drawer-qty-AD-B06-20` with Backspace cleanly (`""`) -> entered Arabic-Indic `٣٢٠٠` -> navigated to `/quote` -> confirmed prefilled quantity `3200`.
   - **Inline UI Submission (`AR`, empty basket)**: Added 2nd SKU row, entered Arabic-Indic quantity `٢٥٠٠` and phone `٠٥١٠٥١٥٤٧٧`, submitted form -> auto-scrolled smoothly to green confirmation banner (`ADQ-20261207-B3027799FA`).
   - **Tracking Lookup Security Probes**: Non-digit tail `tail=aaaa` -> `400`; wrong tail `tail=0000` -> `404`; matching `tail=5477` -> `200` with `items[0].quantity === 2500`.
   - **Admin Persistence**: Logged in `/admin/quotes` with ephemeral token, changed `ADQ-20261207-B3027799FA` to `Under Review`, reloaded page & re-authenticated -> status persisted (`Under Review`).
   - **Visual Evidence Inspected**: `.kitchen/screenshots/v2/quote-1440.png`, `.kitchen/screenshots/v2/quote-mobile-375.png`, and `.kitchen/screenshots/v2/quote-success-1440.png`.
