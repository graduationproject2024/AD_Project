# DESIGN.md — Anas Al-Dahlawi Cement & Volcanic Products Factory (V2)
# نظام التصميم المعتمد (الإصدار الثاني) — مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية

- **Status**: **APPROVED V2 DESIGN SYSTEM SOURCE OF TRUTH** (Supersedes V1 `DESIGN.md`)
- **Creative Direction**: **Daylight Architectural Editorial & Studio 3D** (*التحرير المعماري النهاري ومنصة العرض*) — Direction 1 (`95.5/100`) in [CREATIVE_DIRECTION_V2.md](./CREATIVE_DIRECTION_V2.md)
- **Token Dictionary**: [DESIGN_TOKENS.json](./DESIGN_TOKENS.json)
- **Official Brand Identity**: **مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية** (`Anas Al-Dahlawi Cement & Volcanic Products Factory`)
- **Official Slogan**: **نصنع مستقبلاً أفضل** (*Building a Better Future*)
- **Facility**: Al-Madinah Industrial City (MODON), Street No. 87, Building 7296, Al-Madinah Al-Munawwarah 42525, KSA (`Dahlawi.sa` · `Info@Dahlawi.sa`)

---

## 1. Visual Philosophy & Brand Identity Rules

1. **Daylight Architectural Calm (`~82% Light Mineral / ~14% Basalt Ink & Cinema / ~4% Kiln Terracotta`)**:
   - The flagship opens with **sunlit industrial truth** and reads across expansive architectural limestone (`#F3F1EC`), clean daylight gallery (`#FFFFFF`), and warm studio stone (`#EFECE6` / `#F6F4EF`).
   - Deep basalt charcoal (`#1C1E22`) is reserved intentionally for primary typography ink, the **Official Factory Film cinema band**, the **Footer**, and a **soft localized text-legibility scrim** inside the sunlit hero—never as dark page-header slabs across inner pages.
2. **Unboxed Editorial Structure (Anti-Box Mandate `CF-001`)**:
   - Sections separate through **generous vertical rhythm** (`py-20`–`py-28`), **mineral ground shifts** (`#FFFFFF` <-> `#F3F1EC` <-> `#EFECE6`), and **restraint `1px` hairline dividers** (`#CFCAC0`)—not rectangular boxed cards around prose, values, or sectors.
   - Structural borders are reserved strictly for interactive controls, form inputs, specification tables, quotation drawers, and active catalog items.
3. **Disciplined Terracotta Accent (`#E0521E` / `#E85D24` / `#A8360E`)**:
   - Derived strictly from the interlocking top faces of the 3-cube master logo (`DAHLAWI_LOGO_MASTER.png`) and factory silo stripes.
   - Never used as full section backgrounds, heavy card outlines, or checkbox/bullet spam. Restricted to primary CTAs (`#E85D24` with `#1C1E22` ink), subtle editorial accent rules (`2px`), active navigation/tab states, and WCAG-AA inline links (`#A8360E`).
4. **Master Logo Integrity**:
   - Always render `/media/logos/dahlawi-logo.png` in natural aspect ratio (`height: 40px` desktop header, `34px` mobile). On dark footer surfaces (`#1C1E22`), pair cleanly with a subtle limestone badge or crisp high-contrast lockup without distorting proportions or clipping the Arabic wordmark.

---

## 2. Semantic Color System & WCAG 2.2 AA Contrast Proof

### 2.1 Raw Material Primitives

| Token | Hex | Material Origin | Role |
|---|---|---|---|
| `--ad-charcoal-950` | `#1C1E22` | Wet volcanic basalt | Primary daylight ink, Film cinema & Footer ground |
| `--ad-charcoal-900` | `#2B2E33` | Master brand graphite | Cinema panels & secondary dark ink |
| `--ad-charcoal-800` | `#383B40` | Kiln-cured aggregate slate | Dark cinema borders & strong light-mode strokes |
| `--ad-charcoal-700` | `#52565E` | Basalt slate | Supporting prose & technical descriptions |
| `--ad-charcoal-600` | `#5A5E66` | Aggregate ash | Captions, table headers & subtle metadata |
| `--ad-charcoal-500` | `#63676F` | Milled stone | Strong dark-mode borders |
| `--ad-concrete-50` | `#FFFFFF` | Daylight gallery surface | Clean editorial bands, form surfaces, product plates |
| `--ad-studio-100` | `#F6F4EF` | IKEA neutral studio cyclorama | 3D Showroom center backdrop & product pedestals |
| `--ad-studio-200` | `#EFECE6` | Warm studio quarry stone | 3D cyclorama edge vignette & showroom/capabilities band |
| `--ad-concrete-100` | `#F3F1EC` | Cast architectural limestone | Default site reading canvas & dark-mode primary ink |
| `--ad-concrete-200` | `#E6E2D9` | Raw formwork slab | Secondary stone alternating surface & quote closure |
| `--ad-concrete-300` | `#CFCAC0` | Mortar joint line | Restraint `1px` editorial & table hairline dividers |
| `--ad-concrete-400` | `#B8B3A8` | Dry curing dust | Input borders & strong light table boundaries |
| `--ad-concrete-500` | `#C5C2BA` | Pozzolan mist | Secondary prose on Film cinema & Footer dark bands |
| `--ad-concrete-600` | `#A8A59E` | Dry quarry ash | Subtle metadata on dark cinema/footer bands |
| `--ad-terracotta-500` | `#E0521E` | Master 3-cube emblem | Brand icon facets, thin editorial accent rules (`2px`), UI strokes (`>= 3:1`) |
| `--ad-terracotta-400` | `#E85D24` | Silo racing stripe | Primary CTA fill (with `#1C1E22` ink) & focus rings |
| `--ad-terracotta-600` | `#D44E19` | Kiln hover oxide | Primary CTA hover fill (with `#1C1E22` ink) |
| `--ad-terracotta-700` | `#A8360E` | Kiln-fired oxide (AA light ink) | Small inline links, active labels & white-text button variant |
| `--ad-terracotta-300` | `#F27642` | Heated kiln glint (AA dark ink) | Small accent labels on `#1C1E22` / `#2B2E33` cinema/footer |

### 2.2 Semantic Theme Tokens

#### Surface Polarity A — Daylight Architectural System (Default Across 14/15 Homepage Sections & Inner Pages)
| CSS Custom Property | Value | Usage |
|---|---|---|
| `--ad-bg-canvas` | `#F3F1EC` | Primary document background & limestone editorial sections |
| `--ad-bg-gallery` | `#FFFFFF` | Alternating clean gallery sections, inputs, ISO display, form ledger |
| `--ad-bg-studio` | `#F6F4EF` | IKEA-style neutral product & 3D stage plates |
| `--ad-bg-stone` | `#EFECE6` | Warm stone alternating sections & 3D Showroom surrounding canvas |
| `--ad-bg-sunken` | `#E6E2D9` | Filter bar ground, table header rows, subtle contact callouts |
| `--ad-ink-primary` | `#1C1E22` | Headlines, body leadership quotes, table figures |
| `--ad-ink-secondary` | `#52565E` | Editorial paragraphs & descriptive copy |
| `--ad-ink-muted` | `#5A5E66` | Captions, axis units, subtle stage labels |
| `--ad-border-hairline` | `#CFCAC0` | Unobtrusive `1px` section dividers & table hairlines |
| `--ad-border-input` | `#B8B3A8` | Form input borders & active control outlines |
| `--ad-border-strong` | `#383B40` | Focus/hover control contrast edges |
| `--ad-accent-primary` | `#E85D24` | Primary CTA background (`color: #1C1E22`) |
| `--ad-accent-hover` | `#D44E19` | Primary CTA hover background (`color: #1C1E22`) |
| `--ad-accent-rule` | `#E0521E` | `2px` editorial accent rules, brand strokes, active nav indicators |
| `--ad-accent-ink` | `#A8360E` | Small links, active labels, category identifiers on light grounds |
| `--ad-accent-contrast-fg` | `#1C1E22` | Guaranteed AA ink atop `--ad-accent-primary` |
| `--ad-focus-ring` | `#E85D24` | `2px solid` outline with `2px` surface offset |

#### Surface Polarity B — Cinema & Footer Anchor (Restricted Strictly to Hero Scrim, §12 Film, `/film`, §15 Footer)
| CSS Custom Property | Value | Usage |
|---|---|---|
| `--ad-bg-cinema` | `#1C1E22` | Official Factory Film section, `/film` page, Footer |
| `--ad-bg-cinema-surface` | `#2B2E33` | Transcript rail & secondary dark controls |
| `--ad-ink-cinema-primary` | `#F3F1EC` | Headings & primary copy in dark bands |
| `--ad-ink-cinema-secondary` | `#C5C2BA` | Supporting text & film transcript |
| `--ad-ink-cinema-muted` | `#A8A59E` | Regulatory IDs & copyright notes |
| `--ad-border-cinema` | `#383B40` | Hairline rules inside Film & Footer |
| `--ad-accent-cinema-ink` | `#F27642` | Small accent highlights on dark grounds |

#### Mineral Status Palette (Zero Neon/Purple)
| Status | Light Mode (`ink` / `border` / `bg`) | Dark Mode (`ink` / `border` / `bg`) |
|---|---|---|
| **Success** | `#1E6B43` / `#1E6B43` / `#E6F2EB` | `#4EBF7F` / `#3E9E67` / `#1D3026` |
| **Warning** | `#8A5000` / `#B56B00` / `#F7EFE0` | `#E5A93B` / `#C99028` / `#332B1D` |
| **Error** | `#B42318` / `#B42318` / `#FCECEB` | `#F27469` / `#D9594E` / `#362020` |
| **Info** | `#2D5A7B` / `#2D5A7B` / `#E7F0F6` | `#73A8CC` / `#5589AD` / `#1E2B36` |

### 2.3 Mathematically Audited WCAG 2.2 AA Contrast Pairs

| Foreground | Background | Ratio | Tier | Scope |
|---|---|---|---|---|
| `#1C1E22` | `#FFFFFF` | **16.79:1** | AAA | All typography on gallery white |
| `#1C1E22` | `#F6F4EF` | **15.19:1** | AAA | All typography inside IKEA studio showcase |
| `#1C1E22` | `#F3F1EC` | **14.79:1** | AAA | All typography on limestone canvas |
| `#1C1E22` | `#EFECE6` | **14.16:1** | AAA | All typography on studio stone |
| `#52565E` | `#F3F1EC` | **6.52:1** | AA+ | Body paragraphs on limestone |
| `#52565E` | `#EFECE6` | **6.24:1** | AA+ | Body paragraphs on studio stone |
| `#5A5E66` | `#EFECE6` | **5.52:1** | AA | Captions & muted studio labels |
| `#5A5E66` | `#E6E2D9` | **5.05:1** | AA | Table headers on stone |
| `#A8360E` | `#FFFFFF` | **6.57:1** | AA | Links, inline accents & white-text dark-terracotta buttons |
| `#A8360E` | `#F3F1EC` | **5.82:1** | AA | Inline terracotta text & active links on limestone |
| `#A8360E` | `#EFECE6` | **5.57:1** | AA | Inline terracotta text on studio stone |
| `#1C1E22` | `#E85D24` | **4.79:1** | AA | Primary CTA button text (`#1C1E22`) on terracotta (`#E85D24`) |
| `#F3F1EC` | `#1C1E22` | **14.79:1** | AAA | Cinema/Footer primary text |
| `#C5C2BA` | `#2B2E33` | **7.66:1** | AAA | Cinema secondary text |
| `#F27642` | `#2B2E33` | **4.83:1** | AA | Small accent text in dark bands |
| `#E0521E` | `#F3F1EC` | **3.45:1** | AA Large/UI | Strictly strokes, icons, `2px` accent rules & display `>= 24px` |

---

## 3. Bilingual Typography Architecture (`ar` + `en`)

### 3.1 Unified Industrial Font Stack
- **Arabic (`[dir="rtl"]` Display, UI & Body)**: `'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif` (`400`, `500`, `600`, `700`).
- **English (`[dir="ltr"]` Display, UI & Body)**: Unified `'IBM Plex Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif` (`400`, `500`, `600`, `700`). *(V2 intentionally retires `Space Grotesk` to eliminate sci-fi/HUD display clichés and achieve Swiss corporate calm.)*
- **Technical Figures Only**: `'IBM Plex Mono', ui-monospace, monospace` (`400`, `500`, `tabular-nums`) **exclusively** for SKUs (`AD-B06-20`), dimensions (`400×200×200 mm`), compressive `MPa`, thermal `W/m·K` / `U-Value`, ISO certificate IDs, and phone/CR/VAT digits. **Banned on section eyebrows, navigation links, or prose tags.**

### 3.2 Measured Fluid Type Scale (`CF-002` Restraint)

| Role | Token | Fluid Size | Weight | Line Height (`LTR`/`RTL`) | Letter Spacing (`LTR`/`RTL`) | Max Measure |
|---|---|---|---|---|---|---|
| **Hero Title** | `--ad-type-hero` | `clamp(1.875rem, 1.3rem + 2.2vw, 3.125rem)` (`30px–50px`) | `700` | `1.12` / `1.26` | `-0.02em` / **`0em`** | `28ch` |
| **Hero Slogan** | `--ad-type-slogan` | `clamp(1.25rem, 1.05rem + 0.9vw, 1.75rem)` (`20px–28px`) | `500`–`600` | `1.25` / `1.38` | `-0.01em` / **`0em`** | `34ch` |
| **Section H2** | `--ad-type-h2` | `clamp(1.625rem, 1.2rem + 1.6vw, 2.5rem)` (`26px–40px`) | `700` | `1.16` / `1.30` | `-0.015em` / **`0em`** | `30ch` |
| **Sub-Section H3** | `--ad-type-h3` | `clamp(1.25rem, 1.05rem + 0.7vw, 1.625rem)` (`20px–26px`) | `600` | `1.25` / `1.38` | `-0.01em` / **`0em`** | `38ch` |
| **Lead / Quote** | `--ad-type-lead` | `clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)` (`17px–20px`) | `400`–`500` | `1.60` / `1.75` | `0em` / **`0em`** | `60ch` |
| **Body Default** | `--ad-type-body` | `1rem` (`16px` minimum) | `400` | `1.60` / `1.74` | `0em` / **`0em`** | **`66ch`** |
| **UI / Nav / CTA** | `--ad-type-ui` | `0.875rem`–`0.9375rem` (`14px–15px`) | `500`–`600` | `1.35` / `1.50` | `0em` / **`0em`** | — |
| **Caption / Meta** | `--ad-type-caption` | `0.8125rem` (`13px`) | `400` | `1.45` / `1.62` | `0em` / **`0em`** | `60ch` |
| **Spec Mono** | `--ad-type-mono` | `0.8125rem`–`0.875rem` (`13px–14px`) | `500` | `1.40` / `1.40` | `0.01em` (LTR digits only) | — |

> **Arabic Craft Rules**: `letter-spacing: 0em` strictly locked across all `[dir="rtl"]` elements; `text-transform: uppercase` strictly scoped `:lang(en)`; vertical line-height `+0.14` above Latin so Arabic descenders never clip against rules or input frames.

---

## 4. Spacing, Layout Grid, Shape & Elevation

### 4.1 Spacing Scale & Editorial Rhythm
- `--ad-space-1`..`--ad-space-6`: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`
- `--ad-space-8`: `32px` (desktop column gutter)
- `--ad-space-12`: `48px` (editorial block split gap)
- `--ad-space-16`: `64px` (mobile section vertical rhythm)
- `--ad-space-24`: `96px` (desktop standard section vertical rhythm)
- `--ad-space-28`: `112px` (major editorial chapter spacing)
- Container max width: `1360px` (`padding-inline: 16px` mobile, `32px` tablet, `48px` desktop).

### 4.2 Responsive Breakpoints (`320px–1920px`)
Zero horizontal overflow (`scrollWidth <= innerWidth`) verified across: `320`, `360`, `375`, `390`, `430`, `768`, `1024`, `1280`, `1440`, `1920`.
- Mobile (`320px–430px`): `4 cols`, `16px` gutter, stacked single-column flow (`44×44px` min targets).
- Tablet (`768px`): `8 cols`, `24px` gutter.
- Desktop (`1024px–1920px`): `12 cols`, `32px` gutter.

### 4.3 Shape, Borders & Elevation
- `--ad-radius-none`: `0px` — Borderless photographs, section bands, hairline spec tables.
- `--ad-radius-xs`: `2px` — Form inputs, size toggle segments (`10–30 cm`), discreet SKU codes.
- `--ad-radius-sm`: `4px` — Primary/secondary CTA buttons, drawer sheets.
- `--ad-radius-pill`: `9999px` — **Strictly reserved** for the circular `44×44px` Hero video pause button and IKEA-style floating 3D studio pill dock.
- **Shadowless Mineral Elevation**: Default `box-shadow: none`. Only the floating 3D Showroom studio pill dock (`0 6px 20px -4px rgba(28, 30, 34, 0.10)`) and sticky slide-in drawers (`0 16px 40px -12px rgba(28, 30, 34, 0.22)`) carry soft diffuse shadows.
- **Deleted Background Patterns**: `.architectural-grid-bg` and `.foundry-grid-bg` are **permanently deleted** from `globals.css`.

---

## 5. 15-Section Homepage & Inner Route Architecture

### 5.1 Homepage (`src/components/HomeClient.tsx`) — Strict 15-Section Order (`§08`)
1. **§01 Cinematic Daylight Hero**:
   - Full-bleed aerial video (`min-h-[540px] h-[76svh] max-h-[820px]`), `opacity-100` natural bright daylight (`motion-reduce` shows `/media/posters/hero-aerial.jpg`).
   - **Localized Soft Scrim**: Directional gradient restricted strictly behind the lower-start typographic region (`linear-gradient` along `inline-start` / `bottom`, fading completely transparent before center-end so silos, trucks, and yard remain bright and clear).
   - **Typography**: `H1` **مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية** (`30px–50px`) + Slogan **نصنع مستقبلاً أفضل** + single-line MODON context (`المدينة الصناعية الجديدة (مدن)، المدينة المنورة · طاقة إنتاجية 50,000 بلوك يومياً`).
   - **Strictly 2 CTAs**: Primary **استكشف منتجاتنا** (`/products`, `#E85D24` fill / `#1C1E22` ink) + Secondary **اطلب عرض سعر** (`/quote`, subtle frosted border `border-white/60 bg-[#1C1E22]/35 backdrop-blur-xs text-white`).
   - **Play/Pause Control (`CF-003`)**: `44×44px` circular icon button anchored at `bottom-5 end-5` (`bg-[#1C1E22]/55 border border-white/30 text-white rounded-full`). Hidden when `prefers-reduced-motion: reduce`.
2. **§02 About the Factory** (`#F3F1EC`): `5/7` editorial split (PDF p.2 welcome text + `50,000` capacity typographic rule + unboxed aerial silo photograph).
3. **§03 Chairman's Message** (`#FFFFFF`): `4/8` split with `/media/company/chairman-portrait.webp` (`aspect-[4/5]`, clean borderless frame) + verbatim Arabic/English message with `border-s-2 border-[#E0521E] ps-5` accent rule; signed `رئيس مجلس الإدارة` / `Chairman of the Board`.
4. **§04 Vision, Mission & 6 Core Values** (`#F3F1EC`): Open unboxed columns (`Vision`, `Mission`, `Future Vision` from pp.4 & 8) separated by `1px #CFCAC0` hairline dividers, followed by the **6 Core Values** (`الجودة، الابتكار، النزاهة، الالتزام، الاستدامة، رضا العملاء`) as an unboxed 3×2 / 6-col typographic index with `01–06` prefixes and bottom hairline borders.
5. **§05 Capabilities & Why Choose Us** (`#EFECE6`): `5/7` split uniting PDF p.3 (`Vision 2030`, automated lines, custom manufacturing, 6 product benefits, quote *"بكم نبني الثقة... وبكم نصنع مستقبلاً أكثر قوة"*) and PDF p.6 (`8` competitive advantages) cleanly without icon-per-bullet spam.
6. **§06 Product Categories Overview** (`#FFFFFF`): **Zero embedded WebGL**. Dual editorial showcase of **Cement Blocks (`6` families · `15` sizes)** and **Volcanic Scoria Blocks (`9` families · `22` sizes)** + volcanic geology overview (p.7 + `/media/company/volcanic-scoria.webp`) + clean 4-SKU spotlight grid on soft `#F6F4EF` borderless studio plates.
7. **§07 3D Showroom Editorial Invitation** (`#EFECE6`): IKEA-inspired neutral studio showcase plate + headline **"استكشف منتجاتنا من كل زاوية"** + single primary CTA to `/showroom`.
8. **§08 All 6 Manufacturing Stages** (`#F3F1EC`): Complete **6 stages verbatim from PDF p.7** (`01 اختيار وفحص المواد الخام` -> `02 الخلط وفق نسب دقيقة` -> `03 الكبس والتشكيل الآلي` -> `04 المعالجة للوصول إلى أعلى درجات الصلابة` -> `05 الفحص والاختبارات النهائية` -> `06 التخزين والتجهيز للتوريد`) presented as an open editorial sequence with authentic plant photography.
9. **§09 Quality Assurance & Redacted ISO Extracts** (`#FFFFFF`): Laboratory QC methodology (5 verified tests, unboxed list) + **3 public-safe redacted ISO certificates** (`iso-41001.webp`, `iso-14001.webp`, `iso-45001.webp`) with registration codes, issuer names, and annual surveillance disclosure.
10. **§10 Target Sectors & Services** (`#F3F1EC`): Unboxed hairline rows listing all **7 Target Sectors** (PDF p.5) beside Factory Services & Crane-Truck Fleet overview (`/services`).
11. **§11 Our Team** (`#FFFFFF`): `6/6` split displaying `/media/company/factory-team.webp` (PDF p.5) beside verbatim engineering & operations team narrative.
12. **§12 Official Factory Film** (`#1C1E22`): Intentional cinema theater band pairing film context + `/film` link with `16:9` poster & accessible Play launch for `factory-film-720p.mp4`.
13. **§13 Seamless 13-Partner Logo Marquee** (`#FFFFFF`): **100% Borderless** infinite marquee of all **13 authorized partner logos (`P01–P13`)**. Optical height balance (`h-10`–`h-14`, capped on low-res `Alghamdi`), smooth pause-on-hover/focus & mobile tap toggle preserving exact translation offset, `aria-hidden="true"` on cloned loop track, static wrapped layout under `prefers-reduced-motion`. Zero `referenceProjects` pill tags.
14. **§14 Quotation & Direct Contact** (`#EFECE6`): Calm two-column closing band linking to `/quote` & `/compare` alongside verified MODON Street 87 address, phones (`0510515477`, `0548388688`), WhatsApp, and `Info@Dahlawi.sa`.
15. **§15 Footer** (`#1C1E22`): 4-column architecture (`Brand + Legal IDs`, `Navigation`, `Direct Contact`, `Official Socials`).

### 5.2 Inner Routes — Daylight Architectural Consistency (`CF-011`)
All inner routes retire V1's cloned dark `#1C1E22` header banners:
- **Daylight Masthead Pattern**: Every content route (`/products`, `/about`, `/manufacturing`, `/services`, `/compare`, `/quote`, `/contact`, `/showroom`, `/admin/quotes`) opens directly on `#F3F1EC` or `#FFFFFF` with a clean hairline-anchored page header (`H1` + 1 concise sentence, zero dark slab, zero English ALL-CAPS eyebrow).
- **Only `/film` uses `#1C1E22`** purposefully as a dedicated video screening room.
- **`/about`, `/manufacturing`, `/services`**: Use the exact same unboxed editorial typography, clean hairline tables/rows, and borderless photography established on the homepage.
- **`/products` & `/products/[slug]`**: Display product imagery on soft `#F6F4EF` daylight studio plates without heavy inner cards, leading cleanly to specification matrices and inline quote additions.

---

## 6. IKEA-Inspired Light Neutral 3D Showroom Specification (`CF-005` & `CF-012`)

### 6.1 Stage, Lighting & Visual Hygiene
- **Cyclorama Backdrop**: `radial-gradient(circle at 50% 45%, #F6F4EF 0%, #EAE6DD 82%)`.
- **Ground Plane**: Invisible `ShadowMaterial` plane (`opacity: 0.20`, crisp soft blur) receiving natural block contact shadow. **NO `GridHelper`, NO floor lines, NO `#E0521E` origin crosshair.**
- **Studio Lighting**: Neutral daylight key (`#FFFDF9`, intensity `2.1`), warm quarry bounce fill (`#EFECE6`, intensity `0.95`), subtle overhead fill/rim (`#FFFFFF`, intensity `0.35`) paired with calibrated RoomEnvironment PMREM (`environmentIntensity: 0.48`) to reveal `1–2 mm` Blender photo-derived surface grain cleanly.
- **No Thermal Shader**: `createThermalOverlayMaterial` and `Thermal Gradient` button are completely removed (`CF-012`).

### 6.2 Default Studio HUD vs Collapsible Engineering Drawer
- **Default Visible Canvas Controls (Maximum 6 quiet elements)**:
  1. Subtle top-start specimen stamp (`AD-B06-20 · 20×20×40 cm`, plain clean typography on translucent `#FFFFFF/80` pill, zero thick border).
  2. Inline Variant / Size selector pills (`10 | 15 | 20 | 25 | 30 cm`) integrated in the top/side rail.
  3. Bottom frosted light studio dock (`bg-white/90 backdrop-blur-md border border-[#1C1E22]/10 rounded-full shadow-[0_6px_20px_-4px_rgba(28,30,34,0.10)]`):
     - **Explode Core** (`تفكيك العازل` — rendered strictly when `hasExplodedCore === true`)
     - **Auto-Rotate** (`Play`/`Pause`)
     - **Zoom In / Out** (`+` / `-`, `44×44px`)
     - **Reset View** (`RotateCcw`)
     - **Fullscreen** (`Maximize2`)
  - **Dimension overlay badges are OFF by default** (`showDimensions = false` initially) so zero orange callout rectangles cover the block silhouette.
- **Collapsible "Engineering Inspection" Accordion (Closed by Default)**:
  - Located cleanly inside the product detail rail below the primary specs & `"طلب تسعير لهذا المقاس"` CTA:
    - Camera Presets (`Isometric`, `Front`, `Top Voids`, `Macro Pore`)
    - Lighting Presets (`Daylight Studio`, `Plant Yard`, `Architectural Neutral`)
    - Toggle CAD Dimensions (`عرض الأبعاد الهندسية`)
    - Studio Photo Reference Overlay (`مقارنة بالصورة الحقيقية`)
- **Mobile Touch Ergonomics (`320px–430px`)**:
  - Canvas height capped `clamp(320px, 50svh, 420px)` with `touch-action: pan-y` by default and an accessible `"تفعيل تدوير 3D"` / `"Enable 3D Orbit"` corner toggle (`44×44px`) so scrolling past the viewer is never trapped.

---

## 7. Mandatory 9-State Component Matrix & Unified 3-Step RFQ

### 7.1 9-State UI Matrix
| State | Visual & Behavioral Specification | Token Mapping |
|---|---|---|
| **1. Default** | Clean daylight surface, `1px` `#CFCAC0` / `#B8B3A8` border on interactive controls only | `--ad-bg-gallery` / `--ad-border-input` / `--ad-ink-primary` |
| **2. Hover** | `@media (hover: hover)`: inputs deepen border to `--ad-border-strong`; primary CTA shifts `#E85D24` -> `#D44E19` | `--ad-border-strong` / `--ad-accent-hover` |
| **3. Focus-Visible** | Mandatory `:focus-visible`: `2px solid #E85D24` outline with `2px` background-matched offset | `--ad-focus-ring` |
| **4. Active / Pressed** | `transform: scale(0.985)` (`80ms`); active dimension/filter pills lock `#1C1E22` fill with `#FFFFFF` ink | `--ad-charcoal-950` |
| **5. Disabled** | Container `opacity: 0.45`, `cursor: not-allowed`, `aria-disabled="true"` | `--ad-ink-muted` |
| **6. Loading** | Quiet mineral shimmer `#EFECE6` <-> `#F6F4EF` matching exact element bounds (`CLS = 0`); 3D stage shows crisp studio placeholder + `%` bar | `--ad-bg-stone` |
| **7. Empty** | Actionable guidance + reset action (`"لا توجد منتجات مطابقة لهذه التصفية."` + `[إعادة ضبط الفلاتر]`) | `--ad-bg-studio` / `--ad-accent-ink` |
| **8. Error** | `#B42318` border + icon + localized bilingual fix instructions preserving all user form input | Mineral Error triple |
| **9. Success** | `#1E6B43` confirmation strip displaying tracking ID (`ADQ-2026-XXXX` in `IBM Plex Mono`), direct WhatsApp handoff, and summary reset | Mineral Success triple |

### 7.2 Unified 3-Step `/quote` Visual Spec (`CF-010`)
- Opens cleanly on `#F3F1EC` daylight canvas (no dark banner) with a clean single-column/8+4-column structured `#FFFFFF` ledger:
  - **Step 1 — Select Products & Sizes (Inline even when basket is empty!)**: Allows direct family, size (`10–30 cm`), and quantity row selection & editing without forcing a separate sidebar round-trip.
  - **Step 2 — Project & Contact Details**: Accepts Arabic-Indic (`٠-٩`) and Latin (`0-9`) digits seamlessly, Saudi mobile (`05X`, `+9665X`, `+96605X`) and landline (`014...`) formats, and cleanly structured accessible date selection (custom localized selects or crisp LTR numeric date input that never reverses Arabic placeholder letters).
  - **Step 3 — Review & Submit**: Duplicate-submit lock during submission, bilingual AR/EN server error localization, instant tracking reference ID + WhatsApp pre-filled reference handoff, plus compact Order Status Lookup panel.

---

## 8. Motion, GPU Performance & Partner Marquee Rules

- **Motion Tokens**: `--ad-duration-instant: 80ms`, `--ad-duration-fast: 160ms`, `--ad-duration-base: 280ms`, `--ad-duration-slow: 480ms`, `--ad-ease-hydraulic: cubic-bezier(0.22, 1, 0.36, 1)`.
- **GPU Compositing Only**: Animate **strictly** `transform` and `opacity`. Clean up every GSAP / ScrollTrigger / WebGL renderer via context/effect teardown.
- **Borderless Marquee Physics (`CF-009`)**:
  - Use CSS `@keyframes` `translateX` (`animation-play-state: paused` on hover/focus-within/user pause toggle) OR stateful `requestAnimationFrame` accumulator so pausing and resuming **never snaps back to offset `0`**.
  - Support bidirectional RTL/LTR flow gracefully without clipping logos.
  - Under `@media (prefers-reduced-motion: reduce)`: disable horizontal scroll loop and render all 13 borderless partner logos in a calm, centered wrap flex grid (`gap-8`).

---

## 9. Accessibility & Bilingual RTL/LTR Policy

1. **Root Document Sync**: `<html lang="ar" dir="rtl">` and `<html lang="en" dir="ltr">`.
2. **100% Logical CSS**: Strictly use `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `border-s`, `border-e`. Ban physical `ml-*`, `mr-*`, `left-*`, `right-*`, `text-left`, `text-right`.
3. **Icon Mirroring**:
   - **Mirror (`rtl:rotate-180`)**: Arrows (`ArrowRight`/`ArrowLeft`), chevrons, stage progression cues.
   - **Never Mirror**: 3-Cube Brand Logo, Checkmarks, Phone/WhatsApp icons, ISO badges, 3D axes, Play triangle icon.
4. **BiDi Isolation**: Wrap inline SKUs (`AD-B06-20`), dimensions (`40×20×20 cm`), emails (`Info@Dahlawi.sa`), and phone numbers (`0510515477`) in `<bdi dir="ltr">` or `dir="ltr"` spans inside Arabic prose.
5. **Intl Formatting**: Use `Intl.NumberFormat('en-US')` / `Intl.DateTimeFormat(locale)` for predictable technical specs while accepting Arabic-Indic digits transparently on input.
6. **Minimum Hit Targets**: Every clickable control enforces `min-h-[44px] min-w-[44px]` across desktop and mobile.

---

## 10. Explicit Visual Anti-Patterns (Banned)

Implementation fails review immediately if ANY of these appear:
- `.architectural-grid-bg` or `.foundry-grid-bg` background gridlines.
- Dark `#1C1E22` header slabs across inner pages.
- Boxed content grids, card-inside-card containers (`Values`, `Target Sectors`, `Quality Checks`), or rectangular borders around partner logos.
- Unmotivated tracked-out English/Arabic eyebrow tags above every heading (`• QUALITY · SPEED · TRUST •`), or `IBM Plex Mono` applied to non-technical labels.
- Hero dark overlay washing out factory footage, boxed location pills, 4-stat telemetry rows, `> 2` hero CTAs, or inline video-pause text pills.
- Dark `#1C1E22` 3D Showroom stage, Three.js `GridHelper`, floating orange dimension tags enabled by default, or the fake `Thermal Gradient` button/shader. (`/compare` exclusively permits minimal subtle `20 cm` warm-stone `LineSegments` floor scale reference lines aligned with its `1:1` comparison spec.)
- Positive `letter-spacing` on Arabic text or physical `left`/`right` CSS offsets.
