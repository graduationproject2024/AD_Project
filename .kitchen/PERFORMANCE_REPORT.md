# Performance, Asset Optimization & Bundle Report — V2 Corrective Redesign

**Status**: **PASSED (`next build` production bundle + local Playwright lab verification; no unverified field RUM claimed)**

---

## 1. Bundle & Route Metrics (`pnpm exec next build` — Next.js 15.5.29)

| Route | Route JS Size | First Load JS | Improvement & Architecture Notes |
| --- | :---: | :---: | --- |
| `/` (Homepage) | `9.22 kB` | **`133 kB`** | Removed synchronous/heavy homepage 3D canvas completely (`0` `.glb` fetches and `0` `<canvas>` elements on `/`, verified in `tests/e2e/verify-site.mjs`). |
| `/showroom` | `3.54 kB` | **`121 kB`** | `Product3DViewer` loaded dynamically client-side via `next/dynamic(..., { ssr: false })`. |
| `/compare` | `4.96 kB` | **`116 kB`** | `Comparison3DViewer` loaded dynamically client-side via `next/dynamic(..., { ssr: false })`. |
| `/products/[slug]` | `6.58 kB` | **`124 kB`** | SSG (`15` families pre-rendered statically at build time) with lazy IntersectionObserver WebGL mount. |
| `/quote` | `11.2 kB` | **`135 kB`** | Self-contained 3-step quotation workbench without Three.js dependency. |
| **Shared Client Runtime** | — | **`102 kB`** | `46.1 kB + 54.2 kB + 2.14 kB`. |

---

## 2. 3D GLB, PBR Texture & Media Footprint Reductions

| Asset Class | Count | Measured On-Disk Size | V1 -> V2 Delta & Optimization Method |
| --- | :---: | :---: | --- |
| **3D Block Models (`public/models/*.glb`)** | `37` | **`800,152 B` (`781.40 KB`)** | **`-83.6%` reduction** from V1 (`~4.77 MB`) via Blender 4.3 `KHR_draco_mesh_compression`. |
| **WebP ORM PBR Maps (`public/models/textures/*.webp`)** | `15` (`5 × 3`) | **`675,858 B` (`660.02 KB`)** | **`-83.1%` vs V1 `.png` overhead** — packed `R=AO, G=Roughness, B=Metalness` into 1 `-orm.webp` map per material; deleted all `12` obsolete `.png` normal/roughness/AO files (`~4.0 MB` removed). |
| **Draco Decoders (`public/draco/*`)** | `3` | **`763,341 B` (`745.45 KB`)** | Self-hosted zero-CDN decoder (`draco_decoder.js`, `.wasm`, wrapper), reused globally via `getSharedDracoLoader()` singleton in `src/lib/pbr-materials.ts`. |
| **Borderless Partner Logos (`public/media/logos/partners/*.webp`)** | `13` | **`1,077,880 B` (`1,052.62 KB`)** | Extracted all `13` official transparent WebPs rendered inside single GPU-composited `transform: translate3d(...)` `.ad-marquee-track` (`will-change: transform`, exact `-50%` loop period). |

---

## 3. Runtime Safety & Lab Verification Scope

- **Zero Console & Network Errors**: Across all `26` routes, `100` Chromium viewport sweeps, `5` WebGL SwiftShader `showroom3d` transitions (`851×560` canvas), and `16` WebKit/Edge checks, observed **`0` console errors** and **`0` HTTP `>= 400` asset failures**.
- **Lab Caveat**: Performance observations above reflect production static bundle metrics and local Playwright lab runs (`127.0.0.1:3098`) rather than live CrUX field telemetry.
