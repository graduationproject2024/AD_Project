# Independent 5-Axis Code & Release Review Report — V2 Corrective Redesign

- **Reviewer Role**: Independent Code & Release Reviewer (`kitchen-independent-reviewer`) — Read/Verify-Only Gatekeeper (Zero `src/` edits; `.data/quotes.sqlite` and `AD Project` preserved untouched)
- **Repository**: `C:\Users\sam20\anas-al-dahlawi-factory`
- **Branch / Ref Inspected**: `v2-corrective-redesign` working tree vs `v1-baseline` (`fdd8a67`)
- **Pass Gate**: `>= 95.0 / 100`
- **Final Score**: **`94.5 / 100`**
- **Verdict**: **`REQUEST CHANGES`**
- **Disposition**: **`fix`**

---

## 1. Executive Summary

The V2 Corrective Redesign delivers substantive architectural, UX, 3D/WebGL, quotation, and security upgrades across the codebase:
- **Client Directives (`CF-001`–`CF-012`)**: All 12 directives are implemented across the UI, catalog, and data layers—most notably complete removal of homepage Three.js/GLB loading (`CF-005`), a clean Blender 4.3 `bmesh` + 5×3 WebP ORM PBR pipeline (`CF-006`), complete deletion of the deceptive `createThermalOverlayMaterial` shader and UI buttons (`CF-012`), full PDF pp. 1–30 corporate recovery (`CF-008`), restoration of all 13 partner logos (`CF-007`, `CF-009`), and resolution of all 9 quotation root causes (`CF-010`).
- **Verification**: Direct independent execution confirms `pnpm typecheck` (`tsc --noEmit`) exits `0` and `pnpm test:unit` (`node --test tests/unit/*.test.mjs`) passes `6 / 6` tests with `0` skipped. Existing `.next/BUILD_ID` (`2026-12-07T11:07:36.390Z`) and `.kitchen/evidence/v2-e2e-verification-report.json` (`2026-12-07T11:13:15.235Z`) postdate all edits to `src/`, `next.config.ts`, and `tests/`.

However, independent inspection of the compiled CSS, public static directory, git history, `package.json`, and `/quote` state synchronization uncovered **five concrete, actionable defects** (including unredacted V1 ISO certificates remaining publicly servable in `public/media/certs/`, an uncommitted working tree on `v2-corrective-redesign`, non-compiling Tailwind logical gradient classes in `PartnerMarquee.tsx`, a basket-replacement state sync bug in `quote/page.tsx`, and dead packages in `package.json`). Because these place the composite score at **`94.5 / 100`** (just below the strict `>= 95.0 / 100` release gate), the release is held at **`fix` / `REQUEST CHANGES`** for a targeted cleanup pass.

---

## 2. Five-Axis Quality Rubric (`/100`, Gate `>= 95/100`)

| Axis | Scope & Focus | Score | Max | Primary Basis |
| :--- | :--- | :---: | :---: | :--- |
| **1. Correctness & Client Feedback (`CF-001`–`CF-012`) + Quotation Robustness** | Client feedback completeness, digit/phone normalization, API error i18n, idempotency, RTL/LTR state | **19.0** | 20 | `-0.5` inert `bg-gradient-to-e`/`bg-gradient-to-s` in `PartnerMarquee.tsx:73,77`; `-0.5` basket SKU replacement re-injection edge case in `quote/page.tsx:165-184,216-232` |
| **2. Readability, Maintainability & Dead-Code Cleanup** | Modularity, DRY, removal of `referenceProjects`, legacy `.png` maps, grid classes, `Space Grotesk` | **19.5** | 20 | `-0.5` dead `@fontsource/space-grotesk` & `gsap` remaining in `package.json:17-18`; minor `escapeCsvCell` duplication & `block ... flex` utility overlap |
| **3. Architecture, 3D Pipeline & WebGL Hygiene** | `getSharedDracoLoader()` singleton, WebP ORM (`R=AO, G=Roughness`), symmetric disposal, `CF-012` shader removal, route splitting | **19.5** | 20 | `-0.5` minor optional `keyLight.dispose()` omission for shadow map render target and unused `macroMode` parameter in `pbr-materials.ts:51` |
| **4. Security, Privacy & Accessibility (`WCAG 2.2 AA`)** | Fail-closed auth, rate limiting, CSP, SQLite parameterization, CSV neutralization, PII protection, redaction hygiene | **18.5** | 20 | `-1.5` unredacted V1 ISO files (`iso-14001.webp`, `iso-41001.webp`, `iso-45001.webp`) still statically servable in `public/media/certs/` |
| **5. Performance, Verification Integrity & Release Readiness** | Asset footprint reductions, real test execution, DB/reference isolation, git commit & env readiness | **18.0** | 20 | `-1.5` zero commits on `v2-corrective-redesign` (`HEAD == v1-baseline`), incomplete `.env.example`, drawer-to-quote E2E flow unexercised |
| **TOTAL** | **Gate: `>= 95.0 / 100`** | **94.5** | **100** | **Disposition: `fix` (`REQUEST CHANGES`)** |

---

## 3. Actionable Findings

### Required Findings (Must Fix Before Release Approval)

#### [REQ-01] Unredacted V1 ISO Certificate Images Left Publicly Accessible in `public/media/certs/`
- **Axis**: Security & Privacy (Axis 4)
- **Locations**:
  - `public/media/certs/iso-14001.webp` (`289,460 B`)
  - `public/media/certs/iso-41001.webp` (`155,208 B`)
  - `public/media/certs/iso-45001.webp` (`281,528 B`)
  - Referenced extracts: `src/data/company.ts:218,229,240` (`*-extract.webp`)
- **Evidence**: `src/data/company.ts` exclusively references the top-55% redacted `*-extract.webp` crops per `.kitchen/COMPANY_PROFILE_COVERAGE.md` (pp. 27–29, hiding lower administrative/conflicting certificate footers). However, the 3 unredacted V1 files (`726,196 B` total) remain inside `public/media/certs/` and are directly downloadable at `/media/certs/iso-14001.webp`, `/media/certs/iso-41001.webp`, and `/media/certs/iso-45001.webp`.
- **Required Fix**: Delete `public/media/certs/iso-14001.webp`, `public/media/certs/iso-41001.webp`, and `public/media/certs/iso-45001.webp` (matching how the 12 legacy `.png` texture maps were deleted from `public/models/textures/`).

#### [REQ-02] Uncommitted Working Tree on `v2-corrective-redesign` (`v1-baseline..HEAD` Has 0 Commits)
- **Axis**: Release Readiness & Git Hygiene (Axis 5)
- **Locations**: Repository ref `v2-corrective-redesign` (`HEAD` at `fdd8a67`, identical to `v1-baseline` and `main`)
- **Evidence**: `git diff --stat v1-baseline..HEAD` returned empty output, while `git diff --stat v1-baseline` showed `33` modified tracked files (`+5,133 / -2,481` lines) plus untracked V2 modules (`src/lib/quote-validation.ts`, `src/lib/quote-notifier.ts`, `src/components/PartnerMarquee.tsx`, `scripts/rebuild-3d-blender.py`, `public/draco/*`, `public/models/textures/*.webp`, `.env.example`, etc.) sitting uncommitted in the working tree.
- **Required Fix**: After applying the required code/asset fixes below, run full build + unit + E2E verification and stage/commit all V2 implementation, asset, and test files onto `v2-corrective-redesign` (keeping `.data/` and `.env*` ignored).

#### [REQ-03] Invalid Tailwind Logical Gradient Classes in `PartnerMarquee.tsx` Compile to No CSS
- **Axis**: Correctness & RTL/LTR Craft (Axis 1)
- **Location**: `src/components/PartnerMarquee.tsx:71-78`
- **Evidence**: Lines 73 and 77 apply `bg-gradient-to-e from-white to-transparent` and `bg-gradient-to-s from-white to-transparent`. Direct inspection of both compiled Next.js stylesheets (`.next/static/css/a681637006df9ef1.css` and `f88d1179372fe929.css`) confirms `gradient-to-e: False` and `gradient-to-s: False`—Tailwind CSS v4.3.5 does not provide `bg-gradient-to-e` or `bg-gradient-to-s`, so the edge-fade overlays emit no `background-image` rule.
- **Required Fix**: Replace with valid directional classes—for example, place the two overlays inside the `dir="ltr"` wrapper (`src/components/PartnerMarquee.tsx:80`) using `left-0 bg-gradient-to-r from-white to-transparent` and `right-0 bg-gradient-to-l from-white to-transparent`, or use `ltr:bg-gradient-to-r rtl:bg-gradient-to-l` / `ltr:bg-gradient-to-l rtl:bg-gradient-to-r`, then rebuild and verify the generated CSS contains the gradient rules.

#### [REQ-04] Pre-Loaded Basket SKU Replacement Re-Injection Edge Case on `/quote`
- **Axis**: Correctness & Quotation State Integrity (Axis 1)
- **Location**: `src/app/quote/page.tsx:165-184, 216-232`
- **Evidence**: `handleRemoveLine` (`src/app/quote/page.tsx:268-271`) calls `removeFromBasket(line.sku)`, whereas `handleFamilySelect` (`lines 216-226`) and `handleSkuSelect` (`lines 228-232`) mutate `draftLines` without removing the replaced SKU from `basket`. If a user starts on `/quote` with `>= 2` SKUs in `basket` (e.g. `[A, B]`), changes row 1 from `A` to `C`, and then edits row 2's quantity (which calls `updateBasketQty(B, ...)`), the `useEffect([basket])` hook at `lines 165-184` detects `A` in `basket` is missing from `draftLines` and re-appends `A` back into `draftLines`.
- **Required Fix**: When `handleFamilySelect` or `handleSkuSelect` replaces an existing row's SKU, call `removeFromBasket(previousSku)` if no other `draftLines` row still uses `previousSku` (or track already-dismissed initial basket SKUs in a `ref` set so `useEffect([basket])` only imports genuinely new external additions).

#### [REQ-05] Remove Unused `@fontsource/space-grotesk` and `gsap` Dependencies from `package.json`
- **Axis**: Dead Code & Dependency Hygiene (Axis 2)
- **Location**: `package.json:17-18`
- **Evidence**: Recursive search across `src/` returned `0` imports or references to `space-grotesk`/`Space Grotesk` and `0` imports or references to `gsap`, yet `"@fontsource/space-grotesk": "^5.3.0"` and `"gsap": "^3.12.7"` remain in `package.json` `dependencies`. (Also remove the stale `Space Grotesk` mention from `.kitchen/architecture/V2_TECHNICAL_ARCHITECTURE.md:27`.)
- **Required Fix**: Remove `@fontsource/space-grotesk` and `gsap` from `package.json` (and refresh `pnpm-lock.yaml`).

---

### Optional Findings (Recommended Polish, Non-Blocking)

1. **`.env.example` Production Configuration Coverage (`.env.example:1-4`)**: Currently lists only `ADMIN_ACCESS_TOKEN=`. Document optional V2 production variables used by the code: `DATABASE_PATH` (`src/lib/quotes-db.ts:45`), `PUBLIC_SITE_HOST` (`src/lib/security.ts:147`), and `RESEND_API_KEY`, `QUOTE_NOTIFY_EMAIL`, `QUOTE_FROM_EMAIL`, `QUOTE_WEBHOOK_URL` (`src/lib/quote-notifier.ts:19-22`), plus a reminder that reverse proxies must overwrite `X-Forwarded-Host` / `X-Real-IP` / `CF-Connecting-IP`.
2. **Server-Side SKU Consolidation & React Key Resilience (`src/app/api/quotes/route.ts:171-189`, `src/app/admin/quotes/page.tsx:244-246`)**: `src/app/quote/page.tsx:341-360` consolidates duplicate SKUs client-side, but a direct API caller posting duplicate SKUs in `items` bypasses consolidation; `admin/quotes/page.tsx:245` uses `key={it.sku}`, which would warn in React if duplicate SKUs existed. Consolidate duplicate SKUs in `POST /api/quotes` or use `key={`${it.sku}-${idx}`}`.
3. **Thermal Footnote Consistency & Null Label (`src/components/ProductDetailClient.tsx:192,200`)**: `THERMAL_FEATURE_DECISION.md` §5.3 specified `'قيد التأكيد من المصنع'` / `'Pending factory confirmation'` for `null` fields and an `SBC 601/602` / `W/m·K` vs `U-Value` footnote beneath product spec tables. `ProductDetailClient.tsx:200` prints `'متوفر عند الطلب'` / `'Available on request'` and omits the thermal unit footnote on the detail sheet (present on `src/app/compare/page.tsx:221-225`).
4. **Admin CSV Export UTF-8 BOM & Lookup Status Localization (`src/app/admin/quotes/page.tsx:109`, `src/app/quote/page.tsx:1045`)**: Prefixing `'\uFEFF'` to `exportCsv` improves Arabic character rendering in Microsoft Excel; mapping `lookupResult.status` to Arabic labels on `/quote` avoids English status strings (`New`, `Under Review`) inside Arabic RTL mode.
5. **Minor WebGL & CSS Cleanup (`src/components/Product3DViewer.tsx:480-498`, `src/lib/pbr-materials.ts:51`, `src/app/products/page.tsx:211`)**:
   - Call `keyLight.dispose()` on unmount in `Product3DViewer.tsx` and `Comparison3DViewer.tsx` so `keyLight.shadow.map` (`WebGLRenderTarget`) is freed explicitly alongside `renderer.dispose()`.
   - `macroMode` parameter in `createPhotoDerivedMaterial` (`src/lib/pbr-materials.ts:51`) is unused by callers (`Product3DViewer.tsx:358`, `Comparison3DViewer.tsx:102`).
   - `src/app/products/page.tsx:211` contains both `block` and `flex` in the same `className`.
6. **E2E Coverage Hardening (`tests/e2e/verify-site.mjs:150`)**: `page.on('response')` skips all `>= 400` responses matching `/api/quotes` or `/api/admin/quotes`; also add an explicit Playwright flow adding a block from `/products` -> editing `DrawerQtyField` (including Backspace clear) in `QuoteBasketDrawer` -> submitting on `/quote` -> verifying `clearBasket()`.

---

## 4. Detailed Technical Audit Across Review Scopes

### 4.1 Client Feedback Traceability (`CF-001`–`CF-012`)
- **`CF-001` & `CF-011` (Unboxed Daylight Editorial)**: Verified `src/app/globals.css`, `Header.tsx`, `Footer.tsx`, `HomeClient.tsx`, and all inner routes (`/products`, `/showroom`, `/compare`, `/about`, `/manufacturing`, `/services`, `/quote`, `/contact`, `/admin/quotes`) adopt light mineral grounds (`#F3F1EC`, `#FFFFFF`, `#EFECE6`, `#F6F4EF`) with restrained hairline dividers, keeping intentional dark `#1C1E22` strictly for `Footer.tsx`, `HomeClient.tsx` §12 cinema block, and `film/page.tsx`.
- **`CF-002` & `CF-003` (Hero Rebuild & Video Control)**: `src/components/HomeClient.tsx:98-187` displays `COMPANY_INFO.brandNameAr` (`مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية`), `COMPANY_INFO.sloganAr` (`نصنع مستقبلاً أفضل`), full-brightness aerial footage with bottom-start directional gradient scrim, strictly 2 primary CTAs (`/products`, `/quote`), zero KPI stat boxes, and a `44×44px` (`h-11 w-11`) corner circular Play/Pause toggle at `bottom-5 end-5` respecting `prefers-reduced-motion`.
- **`CF-004` & `CF-008` (15-Section Story & Profile Completeness)**: `src/components/HomeClient.tsx` renders all 15 sections in narrative sequence; `src/data/company.ts` includes Chairman portrait & verbatim quote (pp. 4), Team text & photo (p. 5), Vision/Mission/Future Vision/6 Core Values (pp. 4, 8), Vision 2030 & 6 block traits (p. 3), 8 competitive advantages & 5 QC checks (p. 6), all 6 manufacturing stages & volcanic scoria overview (p. 7), all 7 target sectors (p. 5), and public registration identifiers (CR `7042209705`, VAT `312610688700003`, MODON `OLC-26-09-27004849`, NCEC `EPC2-2025-002876`) while keeping private/expired PDF pp. 21–26 out of `public/` (except the 3 unredacted V1 ISO files flagged in **[REQ-01]**).
- **`CF-005` (Zero Homepage 3D & IKEA Showroom)**: `src/app/page.tsx`, `src/components/HomeClient.tsx`, `Header.tsx`, `Footer.tsx`, and `PartnerMarquee.tsx` have zero imports of `three`, `Product3DViewer`, `Comparison3DViewer`, `pbr-materials`, or `.glb`. `/showroom` (`src/app/showroom/page.tsx:10-18`), `/compare` (`src/app/compare/page.tsx:9-17`), and `/products/[slug]` (`src/components/ProductDetailClient.tsx:11-19`) load 3D dynamically via `next/dynamic(..., { ssr: false })`. `Product3DViewer.tsx:530-656` keeps the Engineering Inspection tray collapsed by default (`aria-expanded="false"`) with a flex-wrapped top HUD and bottom frosted pill dock.
- **`CF-006` (3D & PBR Pipeline)**: Verified `37` Draco-compressed GLBs (`800,152 B`) and `15` calibrated `512×512` WebP maps (`675,858 B`) + `3` self-hosted `/draco/` files (`763,341 B`). `scripts/extract-pbr-textures.py:402` packs `[ao_u8, rough_u8, metal_u8]` matching Three.js `R=AO, G=Roughness, B=0 Metalness`. `scripts/rebuild-3d-blender.py:736-817` asserts zero non-manifold edges, zero degenerate triangles before and after Draco re-import, `UVMap` + `UVMap_AO`, and exact `min_y == 0`.
- **`CF-007` & `CF-009` (13 Partners & Marquee)**: `src/data/company.ts:246-260` lists all `13` authorized partners (`P01`–`P13`), `darkBg: false`, verified on disk (`13` `.webp` files, `1,077,656 B`). `PartnerMarquee.tsx` uses `translate3d(-50%, 0, 0)` inside `dir="ltr"` with hover, focus-within, and button `data-paused="true"` pause-in-place, `aria-hidden="true"` on clone track, and `prefers-reduced-motion` wrap fallback (subject to **[REQ-03]**).
- **`CF-010` (Quotation Repair)**: Verified all 9 root causes fixed across `quote-validation.ts`, `quotes-db.ts`, `security.ts`, `quote-notifier.ts`, `api/quotes/route.ts`, `api/admin/quotes/route.ts`, `i18n.tsx`, `QuoteBasketDrawer.tsx`, and `quote/page.tsx` (subject to **[REQ-04]**).
- **`CF-012` (Thermal Gradient Removal)**: `createThermalOverlayMaterial`, `Flame` icon, `Thermal Gradient`, and `التدرج الحراري` have `0` occurrences across `src/`. Numeric `thermalUValue` data remains preserved cleanly.

### 4.2 Quotation Robustness & Data Integrity Audit
- `src/lib/quote-validation.ts:39-156`: `normalizeDigits` converts both Arabic-Indic (`\u0660-\u0669`) and Persian (`\u06F0-\u06F9`) numerals; `parseNormalizedInt` safely rejects non-integers/overflows; `normalizeAndValidatePhone` strips formatting/directional isolates, converts `00` to `+`, collapses accidental Saudi trunk `0` (`+96605...`, `+966014...`), accepts Saudi mobile (`05XXXXXXXX`), all valid Saudi landline area codes (`011, 012, 013, 014, 016, 017`), `9200`/`800`, and strict non-Saudi E.164 (`+...`), while rejecting invalid `04` area codes and short `966` strings.
- `src/lib/quotes-db.ts:50-117, 174-251`: Non-destructive `PRAGMA table_info` column additions preserve existing rows (verified live `.data/quotes.sqlite` retains `1` untouched row and `16` V1 columns, ready to migrate cleanly on first access). Partial unique index `idx_quotes_idempotency_key` + `BEGIN IMMEDIATE` transaction + race-catch fallback guarantees exactly-once creation per `idempotencyKey`.
- `src/lib/security.ts:16-151`: Non-incrementing `isRateLimited` runs prior to `constantTimeEqual` (SHA-256 + `crypto.timingSafeEqual`) in `authorizeAdmin` (`src/app/api/admin/quotes/route.ts:37-61`), preventing timing leaks and rate-limit probing; `verifySameOriginRequest` enforces `sec-fetch-site !== 'cross-site'`, protocol checks, `host` / `x-forwarded-host` / `PUBLIC_SITE_HOST`, and default port normalization (`:80` / `:443`).
- `src/lib/quote-notifier.ts:18-88`: Honest `portal_only` fallback unless `RESEND_API_KEY` or `https://` `QUOTE_WEBHOOK_URL` succeeds within `4000 ms`.
- `src/lib/i18n.tsx:60-166`: Moves `localStorage` persistence into a `hydrated`-guarded `useEffect([basket, hydrated])` outside state updaters (React 19 concurrent-safe) and syncs `ad-quote-basket` (validated via `isValidStoredBasketItem`) and `ad-locale` via `window` `storage` events.

### 4.3 3D Pipeline & WebGL Hygiene Audit
- `src/lib/pbr-materials.ts:17-30`: `getSharedDracoLoader()` creates a single module-level `DRACOLoader` pointed at `/draco/`, preloaded and never disposed on component unmount.
- `src/lib/pbr-materials.ts:32-85`: `loadCachedTexture` caches `THREE.Texture` instances by `url:colorSpace`, setting `SRGBColorSpace` for `*-albedo.webp` and `NoColorSpace` for `*-normal.webp` and `*-orm.webp`, `roughnessMap: ormMap`, `roughness: 1.0`, `aoMap: ormMap`, `metalness: 0.0`.
- `next.config.ts:12-25`: Updates CSP with `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'` and `worker-src 'self' blob:` for self-hosted Draco WASM workers without opening `'unsafe-eval'`.
- `src/components/Product3DViewer.tsx:480-498` & `src/components/Comparison3DViewer.tsx:144-157`: Both cancel `requestAnimationFrame`, disconnect `ResizeObserver`, remove `webglcontextlost` listener, dispose `OrbitControls`, traverse and dispose loaded mesh geometries (including handling late async loads when `disposed === true`), dispose per-mount `ownedMaterials`/`mats` without touching cached shared textures, and call `stage.disposeStage()` (disposing `shadowGeom`, `shadowMat`, `envTex`, `roomEnv`, `pmrem`, compare `LineSegments` geometry/material, and `renderer.dispose()`).

### 4.4 Dead Code & AI-Slop Cleanup Audit
- Verified `0` matches in `src/` for: `referenceProjects`, `.architectural-grid-bg`, `.foundry-grid-bg`, `space-grotesk` / `Space Grotesk`, `createThermalOverlayMaterial`, `Thermal Gradient`, `التدرج الحراري`, and `dahlawi-local-admin-2026`.
- Verified `0` `.png` files in `public/models/textures/` (all 12 legacy PNG maps deleted). Remaining `.png` in `public/` is solely `public/media/logos/dahlawi-logo.png`.
- Remaining cleanup items captured in **[REQ-01]** (unredacted certs in `public/media/certs/`) and **[REQ-05]** (`package.json` unused deps).

---

## 5. Verification Matrix

| Check | Execution Method | Status | Observed Evidence |
| :--- | :--- | :---: | :--- |
| **TypeScript Strict Check** | Executed `pnpm typecheck` (`tsc --noEmit`) during review | **PASS** | Exit `0`, zero diagnostics |
| **Unit & SQLite Lifecycle Suite** | Executed `pnpm test:unit` (`node --test tests/unit/*.test.mjs`) during review | **PASS** | `6 / 6` passed, `0` failed, `0` skipped (`4,674.9 ms`), isolated temp DB |
| **Static Dead-Code & Asset Audit** | Recursive `src/` regex scan + `public/` & `.next/static/css/` inspection during review | **PARTIAL FAIL** | `0` matches for `referenceProjects`/thermal/grid/Space Grotesk in `src/`; found `0` compiled `bg-gradient-to-e`/`-s` rules, `3` leftover unredacted `public/media/certs/iso-*.webp`, `2` unused deps in `package.json` |
| **Production Next.js Build** | Inspected `.next/BUILD_ID` timestamp vs all `src/` + `next.config.ts` files | **PASS (Prior Build Current)** | `.next/BUILD_ID` at `2026-12-07T11:07:36.390Z`; `newerThanBuild: []` |
| **Multi-Browser Playwright E2E, 3D & Axe A11y** | Audited `tests/e2e/verify-site.mjs` & `.kitchen/evidence/v2-e2e-verification-report.json` (`2026-12-07T11:13:15.235Z`, `newerThanE2e: []`) | **PASS (with disclosed Firefox skip)** | `26/26` routes `200`, `100/100` Chromium viewports `0px` overflow, `16/16` WebKit+Edge `0px` overflow, `5/5` 3D GLB renders, `0` axe WCAG 2.2 AA violations, `0` console/HTTP errors, `5/5` security probes, quote E2E (`ADQ-20261207-EBE066960B`, `ADQ-20261207-34542CB906`). Firefox `1543` skipped cleanly due to Playwright `1.65.2` protocol mismatch. |
| **Live Database & Source Preservation** | Read-only SQLite inspection on `.data/quotes.sqlite` | **PASS** | `16` V1 columns, `1` row preserved untouched; `AD Project` & `src/` untouched by reviewer |

---

## 6. Unverified / Honest Limitations

1. **Firefox Desktop Browser Execution**: Host cached `firefox-1543` cannot negotiate Playwright `1.65.2` (`firefox-1578` protocol), so Firefox rendering was not executed (`crossBrowserSkipped` logged transparently).
2. **Physical Mobile Hardware & Live Network RUM**: Cross-browser/mobile checks (`320px–1920px`) ran in headless Chromium, WebKit, and Edge emulators on Windows against local `127.0.0.1:3098`; no physical iOS/Android devices or production CrUX RUM telemetry were tested.
3. **Production Build Not Re-Run by Reviewer**: `pnpm build` was not re-invoked directly by the reviewer because `.next/BUILD_ID` postdates every `src/` and `next.config.ts` modification (`newerThanBuild: []`); a fresh `pnpm build` + `pnpm test:e2e` MUST be executed after fixing **[REQ-01]**–**[REQ-05]**.
4. **Outbound Notification Delivery**: `RESEND_API_KEY` and `QUOTE_WEBHOOK_URL` live HTTP calls were not exercised against external endpoints in the offline sandbox (`portal_only` path active by default).
5. **`QuoteBasketDrawer` -> `/quote` Prefill Flow**: Tested by static code inspection rather than a dedicated Playwright browser sequence.
