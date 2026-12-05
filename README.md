# Anas Al-Dahlawi Cement & Volcanic Products Factory — Digital Platform & 3D Showroom

Bilingual (Arabic RTL primary + English LTR) industrial web platform and photorealistic WebGL 3D masonry catalog for **Anas Al-Dahlawi Cement & Volcanic Products Factory** (`مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية`), located in Al-Madinah Industrial City (MODON), Saudi Arabia.

## Core Capabilities

- **Bilingual Industrial Web Application (Next.js 15.5.29 / React 19 / Tailwind CSS v4)**:
  - Native RTL Arabic (`/`) and instant LTR English switcher with localized typography (`IBM Plex Sans Arabic`, `IBM Plex Sans`, `Space Grotesk`, and `IBM Plex Mono` self-hosted via `@fontsource`).
  - Complete company, catalog, services, manufacturing, factory film, 3D showroom, 1:1 comparison, quote basket, and contact routes (`35` static/SSG generated routes + `3` API routes).
- **Interactive Three.js 3D Showroom & 1:1 Comparison Lab (`/showroom`, `/compare`, `/products/[slug]`)**:
  - **37** watertight `.glb` glTF 2.0 3D models (`43,636` total triangles, `4,771,480` bytes total) across all **15** Cement (`A01–A06`), Volcanic (`B01–B08`), and New-Launch (`C01`) product families.
  - Photo-derived seamless PBR textures (`albedo.webp`, `normal.png`, `roughness.png`, `ao.png`) extracted from studio photography across Cement, Volcanic Scoria, White EPS, and Jafali Blue XPS cores.
  - Real-time controls: **Exploded Core** (`تفكيك العازل`) separation for insulated/sandwich SKUs, **Thermal Gradient** visualization, **Compare vs Studio Photo**, **3D Callouts (`L / W / H mm`)**, **Studio / Warehouse / Daylight** lighting presets, **1:1 Scale Comparison** up to 3 SKUs, and keyboard zoom/rotate/fullscreen controls.
- **SQLite Quotation Workflow & Protected Admin Portal (`/quote`, `/admin/quotes`)**:
  - Wall-area estimator + basket quote builder persisting requests to SQLite (`node:sqlite`, `.data/quotes.sqlite`) with CSPRNG reference numbers (`ADQ-YYYYMMDD-XXXXXXXXXX`).
  - Customer lookup protected by 4-digit phone tail verification (`GET /api/quotes`) and admin management portal gated behind fail-closed `ADMIN_ACCESS_TOKEN` header authentication (`GET`/`PATCH /api/admin/quotes`) with CSV injection sanitization.

## Tech Stack & Directory Structure

- `src/app/` — Next.js App Router pages and API endpoints (`/api/quotes`, `/api/admin/quotes`, `/api/health`, `/sitemap.xml`, `/robots.txt`)
- `src/components/` — UI components (`Header`, `Footer`, `HomeClient`, `ProductDetailClient`, `Product3DViewer`, `Comparison3DViewer`, `QuoteBasketDrawer`)
- `src/data/` — Authoritative product catalog (`products-cement.ts`, `products-volcanic.ts`, `products.ts`, `products-types.ts`) and company metadata (`company.ts`)
- `src/lib/` — Shared Three.js/PBR pipeline (`pbr-materials.ts`), SQLite store (`quotes-db.ts`), security controls (`security.ts`), and i18n/basket context (`i18n.tsx`)
- `scripts/` — PBR texture extractor (`extract-pbr-textures.py`), parametric 3D GLB generator (`build-3d-models.py`), and `A06` concrete U-block studio renderer (`render-a06-thumb.mjs`)
- `public/models/` & `public/media/` — 37 `.glb` binaries, 16 PBR maps, 39 product photos, 6 gallery photos, 3 ISO certs, 6 partner logos, and 2 optimized MP4 videos
- `tests/` — Strict TypeScript unit/integration suite (`tests/unit/catalog-and-quotes.test.mjs`) and Playwright + `@axe-core/playwright` E2E verification suite (`tests/e2e/verify-site.mjs`)
- `.kitchen/` — Reverse-engineering, design specification, coverage, 3D quality, visual screenshots, and scorecard artifacts

## Environment & Scripts

Configure `.env.local` based on [`.env.example`](.env.example) before running in production:

```bash
ADMIN_ACCESS_TOKEN=<generate-32+-char-random-secret>
```

> Note: `.data/quotes.sqlite` requires a writable persistent volume in production deployment. `/api/admin/quotes` intentionally fails closed with HTTP `503` if `ADMIN_ACCESS_TOKEN` is unset or shorter than 24 characters.

Commands:

```bash
pnpm typecheck     # Strict tsc --noEmit verification
pnpm test:unit     # Node native unit & SQLite lifecycle tests (5/5)
pnpm build         # Production Next.js build (35 static/SSG routes + API routes)
pnpm test:e2e      # Full Playwright + SwiftShader WebGL + axe-core WCAG 2.2 AA + API security suite
pnpm start         # Serve production build on port 3090
```
