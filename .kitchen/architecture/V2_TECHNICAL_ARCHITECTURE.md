# V2 Technical Architecture Specification — `anas-al-dahlawi-factory`

- **Document ID**: `ARCH-V2`
- **Author**: V2 Chief Technology Officer (`kitchen-cto`)
- **Baseline Reference**: `v1-baseline` (`fdd8a67`) -> Active Corrective Rebuild
- **Target Scope**: Blender 4.3 3D & PBR Pipeline (`CF-006`), Neutral Showroom Stage & Dynamic Splitting (`CF-005`, `CF-012`), Unified Quotation & Security Backend (`CF-010`), Editorial & Bilingual Performance Boundaries (`CF-001`–`CF-011`)

---

## 1. Architecture Decision Records (ADRs)

| ADR | Decision | Preserved / Replaced | Primary Driver |
|---|---|---|---|
| **ADR-001** | **Preserve Core Web Stack (`Next.js 15.5.6` App Router + `React 19.1` + `Tailwind CSS v4` + `Three.js 0.172` + `node:sqlite`)** | Preserved (`package.json`) | Zero migration churn; full TypeScript strictness, App Router SSG/SSR, and built-in Node SQLite WAL support without Prisma/ORM bloat. |
| **ADR-002** | **Replace Custom Earcut Script with Headless Blender `4.3.1` (`bmesh`) + Physical-Scale `10–12 cm` Box-UV PBR Pipeline** | Replaces `scripts/build-3d-models.py` & fixes `scripts/extract-pbr-textures.py` | Fixes `5.5×` texture grain magnification (`render-a01`/`b06`/`c01`), adds missing `B06/B07` transverse breather slits, `A01/B01` double-fluted keyways, and `C01` cool-ash `#7A7E82` stadium cavities (`CF-006`). |
| **ADR-003** | **GLB Compression via Blender Built-in Draco (`KHR_draco_mesh_compression`) + Packed `512×512` WebP PBR Maps + Explicit CSP Update** | Upgrades uncompressed GLB + 1 MB PNG textures | Reduces texture bandwidth ~85% via packed `ORM` (`R=AO, G=Roughness, B=Metalness`) + `WebP` normals; updates `next.config.ts` CSP with `'wasm-unsafe-eval'` and `worker-src 'self' blob:` for self-hosted `DRACOLoader` WASM workers. |
| **ADR-004** | **IKEA-Inspired Daylight Neutral Three.js Stage + Dynamic Route Splitting** | Replaces dark `#1C1E22` CAD grid stage + homepage WebGL mount | Eliminates ~600 KB Three.js & GLB fetches on `/`, removes dark `GridHelper`/`#E0521E` crosshair/orange rim cast, and elevates realistic block presentation (`CF-005`). |
| **ADR-005** | **Remove Fake Thermal Gradient Shader & Toggle Completely** | Removes `createThermalOverlayMaterial` (`THERMAL_FEATURE_DECISION.md`) | Enforces engineering truthfulness across 37 SKUs (`U-Value` vs `w/mk` discrepancy & `5` unconfirmed SKUs) while retaining numeric spec disclosures (`CF-012`). |
| **ADR-006** | **Unified Quotation Workbench, Digit/Phone Normalization, Proxy-Safe Origin Guard, SQLite Idempotency & Honest Notification Status** | Upgrades `quote/page.tsx`, `i18n.tsx`, `quotes-db.ts`, `security.ts`, `api/quotes/route.ts` | Eliminates all 9 quotation root causes (`RC-01` through `RC-09`) with zero data loss migration on existing `.data/quotes.sqlite` (`CF-010`). |

---

## 2. Stack & Architectural Boundaries

### 2.1 Technology Stack (Smallest Reliable Footprint)
- **Framework**: Next.js `15.5.6` (App Router, `outputFileTracingRoot` locked), React `19.1.0`, TypeScript `5.7.3` (`strict` mode).
- **Styling & Typography**: Tailwind CSS v4 (`@tailwindcss/postcss`), local `@fontsource` WOFF2 bundles (`IBM Plex Sans Arabic`, `IBM Plex Sans`, `Space Grotesk`, `IBM Plex Mono`) — zero runtime Google Font external fetches.
- **3D Authoring (Offline Build Tooling — Zero Runtime Dependency)**:
  - Blender `4.3.1` (`C:\Program Files\Blender Foundation\Blender 4.3\blender.exe`) headless Python (`bpy`, `bmesh`).
  - Python `3.10.8` (`cv2 4.10.0`, `PIL`, `numpy 1.26.4`, `shapely 2.0.2`).
- **3D Runtime (Client-Only Dynamic Chunks)**: `three 0.172.0` (`GLTFLoader`, `DRACOLoader` pointing to self-hosted `/draco/`, `OrbitControls`, `RoomEnvironment`) loaded exclusively on `/showroom`, `/compare`, and `/products/[slug]`.
- **Persistence & Validation**: Node built-in `node:sqlite` (`DatabaseSync` with `PRAGMA journal_mode = WAL`), `node:crypto` (`timingSafeEqual`, UUID/random bytes). Zero added ORM or heavy validation libraries needed—lean typed normalizers & validators live in `src/lib/`.
- **Verification Tooling**: `node --test`, `@axe-core/playwright`, and Playwright (`Chromium`, `Firefox`, `WebKit`).

### 2.2 Client / Server / Offline Tooling Boundaries
1. **Offline Asset Pipeline (`scripts/`)**: Never imported by Next.js runtime; outputs static `.glb` and `.webp` assets under `public/models/` plus audit metadata under `.kitchen/3d-sources/`.
2. **Domain & Data Layer (`src/data/`, `src/lib/`)**: Pure TypeScript modules (`products-*.ts`, `company.ts`, `quote-validation.ts`, `quotes-db.ts`, `security.ts`) containing zero React/DOM imports so Node unit tests compile and execute them directly.
3. **API Boundary (`src/app/api/`)**: Enforces server-side catalog canonicalization (client never sets product names or dimensions in DB), digit/phone normalization, CSRF/proxy-safe origin checks, rate limiting, idempotency, and localized structured error codes.
4. **UI Boundary (`src/app/`, `src/components/`)**: Strict logical CSS (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`), isolated `BDI` for technical codes in RTL, dynamic chunk loading for WebGL components, and zero `FULLSTACK_AI_KITCHEN` infrastructure leakage.

---

## 3. CF-006 Blender 4.3 (`bmesh`) 3D & PBR Pipeline Architecture

### 3.1 Root Diagnosis of V1 3D Failures (`3D_DEFECT_INVENTORY.md`)
- **Texture Scale Distortion (`5.5×` over-magnification)**: V1 cropped `512×512` px (`~3.5 cm` of physical face on `6000×4000` studio photos), ran `GaussianBlur(sigmaX=48)` division + `×1.45` height boost + Scharr `normal_strength=1.55–1.95`, and mapped UV scale `5.2` (`19.2 cm` per tile). Result: `1–2 mm` pores became `6–10 mm` blurry granite/leopard blotches (`render-a01.png`, `render-b06.png`, `render-c01.png`).
- **Missing & Mismatched Geometric Details**:
  - `A01` / `B01`: Double-fluted twin end mortar grooves (`A01`) and centered vertical mortar trough (`B01`) vs V1's single large arc.
  - `B06` / `B07`: Missing perpendicular **transverse breather relief slits** (`T-web` notch visible on concrete outer shells between the two cavities in `volcanic-ribbed-blue-main.webp`) and clean dual center alignment ribs on the foam core.
  - `C01`: Mapped to dark charcoal volcanic texture (`#3A3D40`) and sharp angular hexagons instead of **medium cool-ash grey (`#7A7E82`) coarse compacted scoria** and **6 wide rounded stadium/pill slots (`3×2`) with subtle pointed tips** + crisp end V-grooves (`volcanic-six-hole-main.webp`).

### 3.2 V2 Photo-Derived Micro-Aggregate PBR Extractor (`scripts/extract-pbr-textures.py`)

Target **5 calibrated material sets** (adding `volcanic-ash` for `C01`):

| Material ID | Assigned Families | Source Reference Photo | Target Base RGB (Delit Matte) | Target Physical Tile Size | Normal Strength | Roughness Range |
|---|---|---|---|---|---|---|
| `cement` | `A01–A06` | `cement-solid.jpg` / `cement-hollow-3-hole.jpg` | `(144, 147, 149)` (`#909395`) | `~11 cm` (`uv_scale ≈ 9.1 /m`) | `0.65` | `[0.88, 0.97]` |
| `volcanic` | `B01–B08` | `volcanic-solid.jpg` / `volcanic-ribbed-blue.jpg` | `(62, 65, 69)` (`#3E4145`) | `~11 cm` (`uv_scale ≈ 9.1 /m`) | `0.80` | `[0.89, 0.98]` |
| `volcanic-ash` | `C01` (`15×20×40` 6-hole) | `volcanic-six-hole.jpg` | `(122, 126, 130)` (`#7A7E82`) | `~11 cm` (`uv_scale ≈ 9.1 /m`) | `0.78` | `[0.88, 0.97]` |
| `eps-white` | `A03`, `B03`, `B07` cores | `cement-insulated-white.jpg` | `(236, 236, 233)` (`#ECECE9`) | `~12 cm` (`uv_scale ≈ 8.3 /m`) | `0.28` | `[0.76, 0.88]` |
| `xps-blue` | `A04`, `B04`, `B06` cores | `cement-insulated-jafali.jpg` | `(146, 188, 210)` (`#92BCD2`) | `~12 cm` (`uv_scale ≈ 8.3 /m`) | `0.24` | `[0.78, 0.90]` |

**Extraction & Packing Algorithm**:
1. **Large Physical-Scale Crop (`1100–1400 px` crop -> ~`10–12 cm` physical span)** from flat, evenly illuminated block faces (falling back to multi-octave seamless Gabor/Worley texture synthesis matched to real photo grain PSD if any source crop < `800 px` clean flat face—guaranteeing true **1–2 mm** grain scale at `9.1 repeats/m`, ~`3.6` repeats across a `40 cm` face!).
2. **Gentle Illumination Normalization**: Use wide `sigmaX = 96` (on `1200 px` patch) to strip macro lighting gradients only, preserving crisp fine-grain contrast without halo artifacts (`delit` contrast clamped strictly within natural stone variance).
3. **Output Format & Channel Packing (`512×512` WebP)**:
   - `*-albedo.webp` (sRGB, `quality=88`) — replaces `97 KB` `1024` WebP with sharp `~30–45 KB` `512` tile.
   - `*-normal.webp` (Linear tangent-space, `lossless=True` or `quality=96` WebP) — drops `1,007 KB` PNG down to `~110–180 KB` without compression rings.
   - `*-orm.webp` (Packed Linear RGB: **`R = AO`**, **`G = Roughness`**, **`B = Metalness (0)`**) — directly verified against Three.js `0.172.0` shader chunks (`aomap_fragment.glsl.js` reads `.r`; `roughnessmap_fragment.glsl.js` reads `.g`; `metalnessmap_fragment.glsl.js` reads `.b`). Reduces HTTP texture fetches per material from `4` to `3` and slashes total texture bundle from `~4.15 MB` to **`< 950 KB`**.

### 3.3 Blender 4.3.1 Headless `bmesh` Geometry Pipeline (`scripts/rebuild-3d-blender.py`)

Invoked deterministically via:
`"C:\Program Files\Blender Foundation\Blender 4.3\blender.exe" --background --python scripts/rebuild-3d-blender.py`

1. **Exact Metric Coordinate System & Origin Contract**:
   - Right-handed glTF 2.0 (`+Y` up, `+X` length `0.40 m`, `+Z` width `0.10–0.30 m`).
   - Bounding box centered at `X = 0, Z = 0`; bottom resting strictly at **`min_y = 0.0000`** (`tolerance <= 0.1 mm`) so every block seats flush on the showroom stage without floating or clipping.
   - All **37 SKUs** retain exact canonical filenames in `public/models/*.glb` and named node structure:
     - `ConcreteBody` (primary masonry shell)
     - `InsulationCore` (present on `16` insulated/sandwich SKUs `A03`, `A04`, `B03`, `B04`, `B06`, `B07` for clean Y-axis **Exploded Core** animation).

2. **Bespoke `bmesh` Parametric Builders per Archetype**:
   - **`3hole` (`A01`, `B01`)**: `bmesh` outer profile with **double-fluted concave mortar keyway grooves** on `A01` end faces (two parallel vertical flutes + central ridge matching `cement-hollow-3-hole-main.webp`) and centered vertical trough on `B01`; 3 rounded stadium cavities; `bmesh.ops.bevel` (`offset = 0.0018 m`, `segments = 2`, `affect='EDGES'`) on all top/bottom rims and cavity lips for specular edge catch without synthetic noise jitter (`jitter_amp = 0` on geometry—let normal map carry fine aggregate pores!).
   - **`solid` (`A02`, `B02`)**: Clean monolithic block with twin end mortar alignment flutes and crisp `1.8 mm` chamfer bevels.
   - **`strip` (`A03`, `A04`, `B03`, `B04`)**: 6 flanking rounded cavities + central foam channel; `InsulationCore` spans `0.340 m` with `1.5 mm` top/bottom bevel and subtle `1 mm` proud face relief matching photos.
   - **`8hole` (`A05`, `B05`)**: Exact `3-2-3` staggered thermal labyrinth (`16–18 mm` webs) matching `2A6A9945.JPG` / `2A6A9978.JPG`.
   - **`sandwich` (`B06`, `B07`)**:
     - Outer concrete shells feature the 2 elongated side cavities **AND the perpendicular transverse breather relief notch/slit** cutting across the central T-web between the cavities (observed in `volcanic-ribbed-blue-main.webp`).
     - `4` flared undercut dovetail interlock keys (`[-0.138, -0.046, +0.046, +0.138]`).
     - `InsulationCore` features matching `4` dovetail teeth, **twin central vertical alignment grooves on both end faces**, and subtle `0.8 mm` mold-seam chamfers.
   - **`ublock` (`A06`, `B08`)**: Asymmetric U-channel extruded along `X` with filleted inner base radius (`12 mm`) and crisp outer bevels.
   - **`6hole` (`C01-15`)**: `15 × 20 × 40 cm` front-extruded (`Z`-axis) profile with **6 wide rounded-stadium slots (`3×2`) featuring subtle pointed horizontal ends** (matching `volcanic-six-hole-main.webp`), symmetric V-notches on both end faces, and `volcanic-ash` material assignment.

3. **Physical-Scale Box-Projected UV Generation (`UVMap` + `UVMap_AO`)**:
   - Computed deterministically inside Blender Python across `bmesh` loops using true world-space coordinates (`pos_m * uv_scale`, `uv_scale = 9.09` -> **`11.0 cm` physical repeat**), indexed by dominant face normal (`abs(nx), abs(ny), abs(nz)`), ensuring **zero UV stretching on curved bevels, keyways, or cavities** and identical grain density across `10 cm`, `15 cm`, `20 cm`, `25 cm`, and `30 cm` variants.
   - Export both `TEXCOORD_0` and duplicate `TEXCOORD_1` inside the GLB (eliminating runtime `geometry.setAttribute('uv1', ...)` patching in JS!).

4. **GLB Draco Export + Self-Hosted Decoders + CSP Fix**:
   - Export via `bpy.ops.export_scene.gltf(..., export_format='GLB', export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=12, export_apply=True)`.
   - *(Note on Meshopt vs Draco: Blender 4.3.1 includes native C++ Draco encoding built-in without requiring external `gltfpack` binaries, while Three.js `0.172.0` ships `DRACOLoader` + `draco_decoder.wasm` locally in `node_modules/three/examples/jsm/libs/draco/gltf/`. Copy those 3 files to `public/draco/` for zero-CDN offline operation.)*
   - **Mandatory `next.config.ts` CSP Update**: `DRACOLoader.js` (lines 284 & 309) executes WebAssembly inside a `Blob` Web Worker (`URL.createObjectURL(new Blob(...))`). Update `next.config.ts` CSP header:
     - `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'`
     - `worker-src 'self' blob:`
   - Add module-level singleton `DRACOLoader` configured with `setDecoderPath('/draco/')` and `setWorkerLimit(2)` inside `src/lib/pbr-materials.ts`.

5. **Automated 3D Verification Gate**:
   - Blender script emits `.kitchen/3d-sources/3D_PRODUCT_MANIFEST.json` + automated headless studio renders (`.kitchen/3d-sources/blender-renders/{A01,B01,B06,C01}.png`) from camera angles matching the studio photos.
   - Python/Node mesh integrity verifier checks all 37 GLBs: valid `glTF` binary magic, `KHR_draco_mesh_compression` or decoded triangle/edge audit via Playwright WebGL, `0` NaNs, `minY ≈ 0`, exact bounding box (`length ± 0.002 m`, `height ± 0.002 m`, `width ± 0.002 m`), and total 37-GLB footprint target **`< 1.5 MB`** (down from `4.77 MB`).

---

## 4. IKEA-Inspired Neutral Three.js Stage & Route Splitting (`CF-005`, `CF-012`)

### 4.1 Stage & Lighting Architecture (`src/lib/pbr-materials.ts` & `Product3DViewer.tsx` / `Comparison3DViewer.tsx`)

1. **Neutral Studio Backdrop (Zero CAD Grid Clutter by Default)**:
   - Replace dark `#1C1E22` container & stage radial vignette with a clean **warm mineral architectural studio canvas**: `#ECEAE4` -> `#F3F1EC` (matching the site's light daylight concrete system and clean white-cyclorama factory photos).
   - Remove the dark `GridHelper` and `#E0521E` origin crosshair from `Product3DViewer` default view (keep an optional **subtle** `20 cm` scale floor grid inside `Comparison3DViewer` using light `#CFCAC0`/`#B8B3A8` hairlines for `1:1` physical scale comparison, or toggleable inside Showroom's collapsible Engineering tray).
   - Calibrated soft contact shadow plane: `ShadowMaterial({ color: 0x1c1e22, opacity: 0.22 })` (`PCFSoftShadowMap` `1024×1024`).

2. **Neutral Softbox Lighting Rig (True Concrete & Volcanic Color Fidelity)**:
   - `PMREMGenerator` + `RoomEnvironment` at `scene.environmentIntensity = 0.62` (providing realistic soft ambient bounce inside hollow cavities without washing out shadows).
   - **Key Light** (`#FFFDF8`, intensity `1.85`, pos `[1.1, 1.8, 1.2]`, `shadow.bias = -0.0004`, `shadow.normalBias = 0.015` — eliminates shadow acne on `1.8 mm` bevels).
   - **Cool Sky Fill** (`#DCE5EF`, intensity `0.90`, pos `[-1.3, 1.1, -0.7]`).
   - **Neutral Back Rim** (`#F5F7FA`, intensity `0.38`, pos `[0.1, 0.7, -1.5]`) — **removes V1's `#E85D24` orange rim cast** that artificially tinted cement blocks orange!
   - `ACESFilmicToneMapping` at `toneMappingExposure = 1.0`.

3. **Simplified Showroom HUD (`CF-005` + `CF-012`)**:
   - **Default Visible Controls**: `Variant Size` (`10–30 cm`), `Explode Core` (only when `hasExplodedCore`), `Auto-Rotate`, `Zoom + / -`, `Reset View`, `Fullscreen`, `Photo Compare`, and `Request Quote`.
   - **Collapsible `"Engineering Inspection"` Drawer/Popover**: `Dimensions Overlay (mm)`, `Camera Presets (Iso / Front / Top Voids / Macro)`, `Lighting (Studio / Daylight / Plant)`, and optional `Scale Grid`.
   - **Thermal Gradient Button & Shader**: **Deleted (`CF-012`)**.

### 4.2 Dynamic Route Splitting & Performance Boundaries

- **Homepage (`/`)**: Zero Three.js imports (`Product3DViewer` completely removed from `HomeClient.tsx` -> replaced by high-craft editorial invitation + static WebP showcase linking to `/showroom`). Initial `/` JS bundle executes **zero WebGL initialization** and **zero `.glb` / PBR texture downloads**.
- **3D Routes (`/showroom`, `/compare`, `/products/[slug]`)**:
  - Load `Product3DViewer` and `Comparison3DViewer` via `next/dynamic(() => import('@/components/Product3DViewer').then(m => m.Product3DViewer), { ssr: false, loading: () => <ViewerSkeleton /> })`.
  - Retain `IntersectionObserver` (`rootMargin: '250px'`) inside `Product3DViewer` on `/products/[slug]` so WebGL initializes only as the user scrolls near the viewer, plus explicit `.dispose()` cleanup on unmount and `webglcontextlost` photographic fallback.

---

## 5. Unified Quotation, Security & Backend Architecture (`CF-010`)

### 5.1 Shared Validation & Normalization Module (`src/lib/quote-validation.ts`)

Pure module shared between client UI, API routes, and SQLite repository:
- **`normalizeDigits(raw: string): string`**: Converts Arabic-Indic (`\u0660-\u0669`) and Extended Arabic-Indic (`\u06F0-\u06F9`) numerals to ASCII `0-9`.
- **`normalizeAndValidatePhone(raw: string): { valid: boolean; normalized: string; tail: string }`**:
  1. `normalizeDigits` -> strip whitespace, dashes, parens, dots.
  2. Convert leading `00` -> `+`.
  3. Normalize Saudi accidental trunk `0`: `^(?:\+?966|966)0([15]\d+)$` -> `+966$1`.
  4. Validate:
     - **Saudi Mobile**: `^(?:\+?966|0)5\d{8}$` -> canonical `+9665XXXXXXXX`.
     - **Saudi Landline** (`011` Riyadh, `012` Makkah/Jeddah, `013` Eastern, `014` Al-Madinah/Tabuk/Northern, `016` Qassim/Hail, `017` Asir/Jazan/Najran): `^(?:\+?966|0)1[123467]\d{7}$` -> canonical `+9661XXXXXXXX`.
     - **Saudi Unified/Toll-Free**: `^(?:9200\d{5}|800\d{7})$` -> canonical as-is.
     - **Non-Saudi E.164 International**: `^\+(?!966)[1-9]\d{7,14}$`.
  5. Extract 4-digit `tail = normalized.replace(/\D/g, '').slice(-4)`.
- **`validateDeliveryDate(rawDate: string, deliveryWindow: string): boolean`**: Validates ISO `YYYY-MM-DD >= today (Asia/Riyadh)` when a specific date is supplied, or allows structured delivery windows (`urgent_48h`, `within_1_week`, `within_2_4_weeks`, `scheduled_date`).

### 5.2 SQLite Schema & Idempotent Migration (`src/lib/quotes-db.ts`)

- Support configurable path `process.env.DATABASE_PATH?.trim() || path.join(process.cwd(), '.data', 'quotes.sqlite')`.
- Idempotent startup migration preserving existing V1 rows in `.data/quotes.sqlite`:
  - Check `PRAGMA table_info(quotation_requests)` and conditionally `ALTER TABLE` to add:
    - `idempotency_key TEXT`
    - `phone_normalized TEXT NOT NULL DEFAULT ''`
    - `delivery_window TEXT NOT NULL DEFAULT ''`
    - `notification_status TEXT NOT NULL DEFAULT 'portal_only'`
  - Add unique partial index:
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_quotes_idempotency_key ON quotation_requests(idempotency_key) WHERE idempotency_key IS NOT NULL AND idempotency_key != '';`
- Wrap idempotency lookup + insert inside `BEGIN IMMEDIATE ... COMMIT` (or catch `SQLITE_CONSTRAINT_UNIQUE` and return the existing `QuoteRecord`), guaranteeing zero duplicate submissions under concurrent double-clicks.

### 5.3 Bilingual API Contract (`POST /api/quotes`, `GET /api/quotes`, `PATCH /api/admin/quotes`)

- **Error Envelope**:
  ```ts
  {
    ok: false,
    code: 'INVALID_PHONE' | 'INVALID_NAME' | 'INVALID_CITY' | 'INVALID_EMAIL' | 'EMPTY_ITEMS' | 'INVALID_SKU' | 'INVALID_ORIGIN' | 'RATE_LIMITED' | 'NOT_FOUND' | 'UNAUTHORIZED' | 'UNCONFIGURED' | 'SERVER_ERROR',
    field?: string,
    error: string,   // resolved from body.locale / ?lang / Accept-Language
    errorAr: string,
    errorEn: string
  }
  ```
- **Success Envelope (`POST /api/quotes`)**:
  ```ts
  {
    ok: true,
    deduplicated: boolean,
    referenceId: string,        // ADQ-YYYYMMDD-XXXXXXXXXX
    status: QuoteStatus,
    createdAt: string,
    storedInDb: true,
    notificationStatus: 'email_dispatched' | 'webhook_dispatched' | 'portal_only'
  }
  ```
- **Optional Non-Blocking Notification Hook (`src/lib/quote-notifier.ts`)**:
  - Disabled gracefully by default (`portal_only`) unless `RESEND_API_KEY` (+ `QUOTE_NOTIFY_EMAIL`) or `QUOTE_WEBHOOK_URL` is configured.
  - Runs with strict `4000 ms` `AbortSignal.timeout(4000)`; failures are logged cleanly without failing SQLite persistence or misleading the user.

### 5.4 Reverse-Proxy Safe Origin Guard (`src/lib/security.ts`)

```
Request -> sec-fetch-site === 'cross-site' ? -> REJECT (403)
        -> Origin absent ? -> Allow non-browser direct API clients (unless admin cookie/CSRF context applies)
        -> Origin present -> parse originUrl.host & originUrl.hostname
           Allowed hosts = {
             req.headers.get('host'),
             firstTrustedForwardedHost(req.headers.get('x-forwarded-host')),
             process.env.PUBLIC_SITE_HOST (if set)
           }
           Normalize default ports (:443 for https, :80 for http) -> Match? -> ALLOW : REJECT (403)
```

### 5.5 Frontend Workbench & Basket Sync (`src/lib/i18n.tsx`, `QuoteBasketDrawer.tsx`, `quote/page.tsx`)

- **`AppProvider` (`src/lib/i18n.tsx`)**:
  - Replace `saveStorage` inside `setBasket` updaters with a pure `useEffect` guarded by `hydratedRef` so React 19 StrictMode never double-writes stale baskets.
  - Register `window.addEventListener('storage', ...)` for both `'ad-quote-basket'` (validated via `isValidStoredBasketItem`) and `'ad-locale'` (syncing `<html lang dir>`).
- **Unified `/quote` Workbench**:
  - Step 1 (**Products & Quantities**): Loads global `basket` items OR auto-seeds 1 editable product row when `basket` is empty; inline family/size/qty/wall-m² controls + empty-string-safe numeric editing (`draftQty` committed on valid parse/blur).
  - Step 2 (**Customer, Delivery Window & Project Details**): Accepts Arabic-Indic/ASCII digits; replaces native RTL `<input type="date">` with structured Delivery Window selector + clean non-garbled date picker (`>= today`).
  - Step 3 (**Idempotent Submit & Honest Confirmation**): `submittingRef` + UUIDv4 `idempotencyKey`; displays verified `referenceId`, honest persistence/notification state, and pre-filled WhatsApp (`wa.me/966510515477?text=...`) + `Info@Dahlawi.sa` buttons.

---

## 6. Verification Plan & Quality Gates

1. **Static & Type Safety**: `pnpm typecheck` (`tsc --noEmit`) — zero errors.
2. **Unit & Contract Tests (`tests/unit/catalog-and-quotes.test.mjs`)**:
   - Catalog integrity (`15` families, `37` GLBs, `volcanic-ash` textures, `C01` dimensions).
   - Digit normalization (`٠-٩`, `۰-۹`), Saudi mobile + `+96605` + `011/012/013/014/016/017` landlines + invalid `04` / short `9665` rejections.
   - `verifySameOriginRequest` proxy `X-Forwarded-Host` pass & cross-site block tests.
   - SQLite non-destructive schema migration + `idempotencyKey` deduplication tests.
3. **Blender 3D & PBR Pipeline Gate**:
   - Headless Blender `4.3.1` generation of all `37` Draco GLBs + `5` packed WebP PBR sets.
   - Mesh bounds (`minY = 0 ± 0.0005 m`), zero NaNs, Draco decoding in browser via `/draco/`, and side-by-side visual comparison renders (`A01`, `B01`, `B06`, `C01`) vs raw studio photos.
4. **Multi-Browser Playwright E2E, RTL/LTR, A11y & Visual QA (`tests/e2e/verify-site.mjs`)**:
   - Executed across **Chromium, Firefox, and WebKit** (`ar` RTL + `en` LTR, `320px–1920px`).
   - Homepage (`/`) asserts **zero `.glb` / Three.js network requests**.
   - `/showroom` asserts Draco GLBs render with neutral IKEA stage, `0` thermal buttons, and `0` console/CSP errors.
   - `/quote` E2E tests empty-basket direct submit, Arabic-Indic phone + landline submit, duplicate submit idempotency, localized AR/EN API error verification, cross-tab `storage` sync, lookup tracking, and `/admin/quotes` persistence.
   - `axe-core` WCAG 2.2 AA (`0` serious/critical violations) + Independent Visual QA (`>= 95/100`).
