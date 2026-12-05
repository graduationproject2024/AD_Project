# Reconstruction Specification & Modernization Roadmap

## 1. Functional Baseline to Preserve (`VERIFIED` from `dahlawi.sa`)
1. Bilingual-ready RTL Arabic primary experience with `مصنع أنس الدهلوي` branding.
2. Product catalog filtering by material category (`بلوك أسمنتي` / `بلوك بركاني`) and size (`10x20x40`, `15x20x40`, `20x20x40`, `25x20x40`, `30x20x40`), upgraded with strength/insulation/search filters and zero missing items.
3. All verified social links (LinkedIn, TikTok, Instagram, X) and email `info@dahlawi.sa`.

## 2. Modernization Roadmap (Phased Delivery)
- **P0 — Verified Product & Fact Backbone**: Unify all PDF products (`p.10–20`), `dahlawi.sa` CSV items (`27` SKUs), studio high-res photos, and `C01` (6-hole volcanic `15x20x40`) into one typed authoritative catalog (`src/data/products.ts`) with full PDF-page provenance and discrepancy flags.
- **P1 — Photorealistic 3D Asset Studio**: Generate dimension-accurate beveled multi-cavity `.glb` models + photo-derived PBR material sets (`albedo`, `normal`, `roughness`, `ao`, `height`) from actual `2A6Axxxx.JPG` studio references for every product family.
- **P2 — Immersive Industrial Website**: Next.js App Router bilingual (`ar`/`en`) platform with Cinematic Factory Film Hero (`AD_FACTORY_FILM_V3.1_PREVIEW_1080p.mp4`), Editorial About, Manufacturing Journey, Real 3D Showroom, Material Close-up Inspection, Engineering Dimension Mode, Physical Scale Comparison, Verified Partner Wall, and Full Quotation Request System + Admin Dashboard backed by SQLite.
- **P3 — Independent QA, 3D Validation, Performance, Security & Release**: Playwright multi-viewport (`320px–1920px`), `axe-core`, reference-vs-render 3D QA, quotation E2E tests, and >= 95/100 scorecard gate.
