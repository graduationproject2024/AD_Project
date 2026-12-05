# DESIGN.md — Anas Al-Dahlawi Cement & Volcanic Products Factory
# نظام التصميم المعتمد — مصنع أنس الدهلوي للمنتجات الأسمنتية والبركانية

- **Status**: Approved Phase 05 Visual & Design System Source of Truth
- **Creative Direction**: **Monumental Materiality & Precision 3D** (*المعمار البازلتي والدقة الصناعية*) — Unified synthesis of Concepts A, B, and C (see [CREATIVE_DIRECTION.md](./CREATIVE_DIRECTION.md))
- **Token Dictionary**: [DESIGN_TOKENS.json](./DESIGN_TOKENS.json)
- **Facility**: Al-Madinah Industrial City (MODON), Kingdom of Saudi Arabia (`Dahlawi.sa` / `Info@Dahlawi.sa`)

---

## 1. Visual Identity & Brand Principles

- **Subject & Core Audiences**:
  - **Primary**: Saudi civil/structural engineers, architectural specifiers, MEP thermal compliance offices (`SBC 601/602`, `SASO 2856/2875`), and MODON / Vision 2030 commercial & infrastructure contractors.
  - **Secondary**: Private villa/building developers in Al-Madinah and the Western Region comparing Harrat Rahat volcanic scoria blocks (*البلوك البركاني*) and EPS-insulated thermal blocks against conventional concrete.
- **Core Studio Principles**:
  1. **Cast-in-Place Authority**: Surfaces behave like architectural formwork—crisp `0px–4px` rectilinear geometry, exposed `1px` structural grid hairlines, and flat mineral surface contrast instead of rounded soft-shadow SaaS cards.
  2. **Daylight Laboratory Clarity + Foundry Gravity**: 65% light architectural concrete (`#F3F1EC` / `#E5E1D8`) keeps technical specs, MTR downloads, and jobsite mobile reading effortless; 35% deep graphite basalt (`#1C1E22` / `#2B2E33`) anchors monumental storytelling, plant telemetry, and the 3D specimen stage.
  3. **Silo-Stripe Accent Restraint**: Terracotta Orange (`#E0521E` / `#E85D24`) is never used as a background wash or decorative gradient. It appears solely for primary CTAs, structural axis lines, active block selection markers, and 3D thermal section planes.
  4. **First-Class Bilingual Parity**: Arabic (`ar`, `dir="rtl"`) and English (`en`, `dir="ltr"`) share equal typographic hierarchy, logical CSS spacing, and zero machine-translated engineering terms.
- **Brand Mark & Silo Geometry Usage**:
  - The factory's **3-Cube Isometric Mark** anchors the header (`height: 36px` desktop / `32px` mobile), structural watermark stamps (`opacity: 0.06` only behind architectural dividers), and the opening geometry of the 3D Specimen Viewer. Never skew, drop-shadow, or recolor outside `#1C1E22`, `#F3F1EC`, and `#E0521E` / `#E85D24`.

---

## 2. Color Tokens (Semantic + Palette + Contrast Proof)

### 2.1 Raw Brand & Material Primitives
| Token Name | Hex Value | Material Origin | Role |
|---|---|---|---|
| `--raw-charcoal-950` | `#1C1E22` | Wet volcanic basalt | Deepest foundry canvas & primary light-mode ink |
| `--raw-charcoal-900` | `#2B2E33` | Master brand graphite | Dark surface & secondary light-mode ink |
| `--raw-basalt-800` | `#383B40` | Kiln-cured aggregate slate | Dark elevated surface & dark grid hairlines |
| `--raw-concrete-100` | `#F3F1EC` | Cast architectural limestone | Primary daylight canvas & dark-mode primary ink |
| `--raw-concrete-200` | `#E5E1D8` | Raw formwork slab | Secondary daylight surface & spec drawer fill |
| `--raw-concrete-300` | `#CFCAC0` | Mortar joint line | Daylight hairline grid dividers |
| `--raw-concrete-400` | `#B8B3A8` | Dry curing dust | Strong light-mode borders & table headers |
| `--raw-terracotta-500` | `#E0521E` | 3-cube emblem core | Brand mark, large display accents, UI borders/icons |
| `--raw-terracotta-400` | `#E85D24` | Factory silo racing stripe | Primary CTA fill (with `#1C1E22` ink), hover highlight, 3D active axis |
| `--raw-terracotta-700` | `#A8360E` | Kiln-fired oxide (AA light ink) | Small accent text & inline links on `#F3F1EC` / `#E5E1D8` |
| `--raw-terracotta-300` | `#F27642` | Heated kiln glint (AA dark ink) | Small accent text & inline links on `#2B2E33` / `#1C1E22` |

### 2.2 Semantic Theme Tokens

#### Surface Polarity A: Light Architectural Concrete (Default Document, Catalog, Specs, RFQ)
| CSS Custom Property | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#F3F1EC` | Main page reading canvas |
| `--bg-surface` | `#FFFFFF` | Elevated spec cards, inputs, MTR modal sheets (sparingly against `#F3F1EC`) |
| `--bg-sunken` | `#E5E1D8` | Filter bars, spec table alternating rows, secondary comparison slabs |
| `--ink-primary` | `#1C1E22` | Headlines, primary copy, technical table values |
| `--ink-secondary` | `#52565E` | Supporting prose, descriptions |
| `--ink-muted` | `#5A5E66` | Captions, table column headers, units |
| `--border-hairline` | `#CFCAC0` | `1px` exposed grid rules, cell separators |
| `--border-strong` | `#383B40` | Active tabular frame borders, input focus/hover edges |
| `--accent-primary` | `#E85D24` | Primary CTA fill (`color: #1C1E22` for `4.79:1` AA compliance) |
| `--accent-brand-ui` | `#E0521E` | Large UI bars (`>= 3:1`), icons, 3-cube emblem stripe, border indicators |
| `--accent-hover` | `#D44E19` | Primary CTA hover state (used with `#1C1E22` or dark border, or `#A8360E` with `#FFFFFF`) |
| `--accent-ink` | `#A8360E` | Small body links, active tab labels, inline metric callouts |
| `--accent-contrast-fg` | `#1C1E22` | Guaranteed AA foreground ink atop `--accent-primary` |
| `--focus-ring` | `#E85D24` | `2px` solid outline with `2px` `#F3F1EC` inner offset |

#### Surface Polarity B: Dark Basalt Foundry (Hero Monolith, Automated Plant Strip, 3D Showroom Frame, Footer)
| CSS Custom Property | Value | Usage |
|---|---|---|
| `--bg-dark-canvas` | `#1C1E22` | Hero foundry backdrop, 3D WebGL stage, footer monolith |
| `--bg-dark-surface` | `#2B2E33` | Plant telemetry panels, 3D HUD toolbar, spec readout bar |
| `--bg-dark-elevated` | `#383B40` | Interactive HUD buttons, active block-size toggle pills |
| `--ink-dark-primary` | `#F3F1EC` | Primary headings and values on dark surfaces |
| `--ink-dark-secondary` | `#C5C2BA` | Supporting technical prose on dark surfaces |
| `--ink-dark-muted` | `#A8A59E` | Telemetry labels, axis captions, subtle metadata |
| `--border-dark-hairline` | `#383B40` | Exposed structural grid lines on `#1C1E22` / `#2B2E33` |
| `--border-dark-strong` | `#63676F` | Elevated HUD framing & active hover edges |
| `--accent-dark-ink` | `#F27642` | Small text links & active status readouts on dark surfaces |
| `--accent-dark-ui` | `#E85D24` | Active silo telemetry bars, 3D cut planes, primary CTA fills (`#1C1E22` ink) |

#### Semantic Industrial Status Tokens (Mineral & Oxide Palette — Zero Neon/Purple)
| Status | Light Mode (`ink` / `border` / `bg`) | Dark Mode (`ink` / `border` / `bg`) | Domain Meaning |
|---|---|---|---|
| **Success** (SASO / Passed) | `#1E6B43` / `#1E6B43` / `#E6F2EB` | `#4EBF7F` / `#3E9E67` / `#1D3026` | SASO `2875/2856` certified, RFQ sent, MTR verified |
| **Warning** (Tolerance / Curing) | `#8A5000` / `#B56B00` / `#F7EFE0` | `#E5A93B` / `#C99028` / `#332B1D` | Lead-time advisory, batch minimum notice, WebGL fallback active |
| **Error** (Fault / Validation) | `#B42318` / `#B42318` / `#FCECEB` | `#F27469` / `#D9594E` / `#362020` | Invalid dimensions/quantity, network failure, WebGL context lost |
| **Info** (Blueprint / Standard) | `#2D5A7B` / `#2D5A7B` / `#E7F0F6` | `#73A8CC` / `#5589AD` / `#1E2B36` | ASTM reference notes, MODON delivery zone info |

### 2.3 WCAG 2.2 AA Verified Contrast Matrix
All pairs mathematically verified via sRGB relative luminance (`>= 4.5:1` normal text, `>= 3.0:1` UI/large text):

| Foreground | Background | Ratio | Compliance Tier | Permitted Usage |
|---|---|---|---|---|
| `#1C1E22` | `#F3F1EC` | **14.79:1** | AAA | All text sizes, primary concrete reading |
| `#2B2E33` | `#F3F1EC` | **12.07:1** | AAA | Subheadings, secondary structural text |
| `#52565E` | `#F3F1EC` | **6.52:1** | AA+ | Body descriptions, prose paragraphs |
| `#5A5E66` | `#E5E1D8` | **4.99:1** | AA | Captions & muted labels on secondary stone |
| `#A8360E` | `#F3F1EC` | **5.82:1** | AA | Small terracotta links & active metric text on light |
| `#A8360E` | `#E5E1D8` | **5.03:1** | AA | Small terracotta links on secondary concrete |
| `#F3F1EC` | `#1C1E22` | **14.79:1** | AAA | Primary text on dark foundry canvas |
| `#C5C2BA` | `#2B2E33` | **7.66:1** | AAA | Supporting prose on dark graphite surface |
| `#A8A59E` | `#383B40` | **4.56:1** | AA | Muted labels on elevated basalt HUD |
| `#F27642` | `#2B2E33` | **4.83:1** | AA | Small accent text & readouts on dark surface |
| `#E85D24` | `#1C1E22` | **4.79:1** | AA | Accent telemetry text, large numbers & icons on `#1C1E22` |
| `#1C1E22` | `#E85D24` | **4.79:1** | AA | **Primary CTA Button Label (`#1C1E22`) on Terracotta (`#E85D24`)** |
| `#E0521E` | `#F3F1EC` | **3.45:1** | AA Large/UI | **Restricted**: Borders, icons, silo bars, `>= 24px` display only (NEVER `< 18px` body text) |

> **Hard Rule**: Never place `#FFFFFF` small text (`< 18.66px bold`) onto `#E0521E` (`3.89:1`) or `#E85D24` (`3.43:1`). All `#E85D24` CTA buttons MUST render foreground text/icons in `#1C1E22` (`4.79:1`) — or if white button text is required in an editorial variant, darken button fill to `#A8360E` (`6.56:1`).

---

## 3. Bilingual Typography Hierarchy (`ar` + `en`)

### 3.1 Font Stack Architecture
Zero mismatched system fallbacks. Loaded with `font-display: swap` and explicit preconnects:
- **Arabic Primary (`[dir="rtl"]` Display, UI & Body)**: `'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif` (Weights: `400`, `500`, `600`, `700`). Shares identical x-height and geometric stroke engineering with `IBM Plex Mono`, ensuring mixed Arabic-Latin engineering specs (`بلوك بركاني 20×20×40 سم — SASO 2875`) align seamlessly on the baseline. *(Note: `Tajawal` was evaluated in Concept B and excluded from the final stack to maintain strict single-family Arabic coherence.)*
- **Latin Display (`[dir="ltr"]` H1–H3 & Monumental Numerals)**: `'Space Grotesk', 'IBM Plex Sans', sans-serif` (Weights: `500`, `600`, `700`). Reserved exclusively for English display headlines and monumental dimension numerals (`10 / 15 / 20 / 25 / 30 cm`).
- **Latin Body & UI (`[dir="ltr"]`)**: `'IBM Plex Sans', 'IBM Plex Sans Arabic', system-ui, sans-serif` (Weights: `400`, `500`, `600`). High-legibility engineering prose.
- **Technical Specs / Measurements / Standards (`both languages`)**: `'IBM Plex Mono', ui-monospace, monospace` (Weights: `400`, `500`) with `font-variant-numeric: tabular-nums` exclusively for compressive strength (`MPa`), thermal transmittance (`W/m²·K`), bulk density (`kg/m³`), dimensions, coordinates, and SKUs.

### 3.2 Fluid Scale & Bilingual Tuning Rules

| Role | Token | Size (`clamp()`) | Weight | Line Height (`LTR` / `RTL`) | Letter Spacing (`LTR` / `RTL`) | Max Measure |
|---|---|---|---|---|---|---|
| **Hero Monolith** | `--type-hero` | `clamp(2.35rem, 1.4rem + 4.2vw, 4.75rem)` (`38px–76px`) | `700` | `1.04` / `1.20` | `-0.03em` / **`0em`** | `16ch–22ch` |
| **Section H1/H2** | `--type-h2` | `clamp(1.75rem, 1.2rem + 2.2vw, 3.0rem)` (`28px–48px`) | `700` | `1.12` / `1.28` | `-0.02em` / **`0em`** | `28ch` |
| **Sub-Section H3** | `--type-h3` | `clamp(1.35rem, 1.05rem + 1.1vw, 2.0rem)` (`22px–32px`) | `600` | `1.20` / `1.35` | `-0.015em` / **`0em`** | `36ch` |
| **Card / Spec Title H4** | `--type-h4` | `clamp(1.125rem, 1.0rem + 0.4vw, 1.375rem)` (`18px–22px`) | `600` | `1.30` / `1.42` | `-0.01em` / **`0em`** | `42ch` |
| **Lead Prose** | `--type-body-lg` | `clamp(1.0625rem, 1rem + 0.35vw, 1.25rem)` (`17px–20px`) | `400` | `1.55` / `1.68` | `0em` / **`0em`** | `64ch` |
| **Body Default** | `--type-body` | `1rem` (`16px` hard minimum!) | `400` | `1.55` / `1.70` | `0em` / **`0em`** | **`68ch` (`< 72ch`)** |
| **UI Label / Button** | `--type-ui` | `0.875rem`–`0.9375rem` (`14px–15px`) | `500`–`600` | `1.35` / `1.50` | `0.01em` / **`0em`** | — |
| **Caption / Footnote** | `--type-caption` | `0.8125rem` (`13px`) | `400` | `1.45` / `1.60` | `0em` / **`0em`** | `60ch` |
| **Engineering Spec** | `--type-mono` | `0.8125rem`–`0.875rem` (`13px–14px`) | `500` | `1.40` / `1.40` | `0.02em` (`LTR` units only) | — |

> **Critical Arabic Typography Guardrails**:
> - **NEVER apply positive `letter-spacing` to Arabic text (`[dir="rtl"]`)** — joined cursive glyphs disconnect visibly if tracked out. Lock `letter-spacing: 0` globally for `ar`.
> - **NEVER use `text-transform: uppercase` on shared components containing Arabic** without scoping `:lang(en)`.
> - Increase vertical line-height by `~0.12–0.16` in Arabic (`1.70` body) to prevent stacked diacritics and deep descenders (`ي، ج، م`) from colliding with borders.

---

## 4. Spacing, Grid, Breakpoints & Shape System

### 4.1 Modular Industrial Spacing Scale (`4px` / `8px` Base)
- `--space-1`: `4px` (`0.25rem`) — micro label/icon gap
- `--space-2`: `8px` (`0.5rem`) — compact badge/cell inset
- `--space-3`: `12px` (`0.75rem`) — tight button icon spacing
- `--space-4`: `16px` (`1rem`) — mobile container inline padding (`padding-inline: 16px`) & baseline component padding
- `--space-5`: `20px` (`1.25rem`)
- `--space-6`: `24px` (`1.5rem`) — tablet container gutter / form row gap
- `--space-8`: `32px` (`2rem`) — card internal padding / grid gutter desktop
- `--space-12`: `48px` (`3rem`) — sub-section spacing
- `--space-16`: `64px` (`4rem`) — mobile section vertical rhythm
- `--space-24`: `96px` (`6rem`) — desktop section vertical rhythm (`padding-block`)
- `--space-32`: `128px` (`8rem`) — monumental hero / chapter transitions

### 4.2 Responsive Grid & Breakpoint Verification Matrix
Every layout MUST hold zero horizontal overflow (`scrollWidth <= innerWidth`) and clear hierarchy across all 10 required viewports:

| Tier | Breakpoints | Columns | Gutter | Inline Margin | Container Max |
|---|---|---|---|---|---|
| **Mobile Compact** | `320px`, `360px` | `4 cols` | `12px` | `16px` | `100%` |
| **Mobile Standard** | `375px`, `390px`, `430px` | `4 cols` | `16px` | `20px` | `100%` |
| **Tablet** | `768px` | `8 cols` | `24px` | `32px` | `100%` |
| **Desktop Small** | `1024px` | `12 cols` | `24px` | `40px` | `960px` |
| **Desktop Standard** | `1280px`, `1440px` | `12 cols` | `32px` | `48px` | `1360px` |
| **Desktop Ultrawide** | `1920px` | `12 cols` | `32px` | `auto` | `1360px` (full-bleed grid hairlines extend edge-to-edge) |

### 4.3 Shape, Radius & Elevation System
- **Anti-Generic Rectilinear Geometry**:
  - `--radius-none`: `0px` — Exposed architectural grid sections, spec ledger tables, full-bleed bands, dividers
  - `--radius-xs`: `2px` — Technical input fields, dimension selector cells (`10–30 cm`), standard badges (`SASO 2875`), table tags
  - `--radius-sm`: `4px` — Primary/Secondary action buttons, floating 3D HUD control bar, modal sheets
  - `--radius-full`: `9999px` — **Strictly limited** to live plant status dots (`8px`) and radio dots. **Banned** on cards, filter chips, or large buttons.
- **Elevation via Hairlines & Surface Shift (No Blurry SaaS Drop Shadows)**:
  - `--shadow-none`: `none` (default across 90% of UI — rely on `1px solid var(--border-hairline)` and `#F3F1EC` <-> `#E5E1D8` contrast).
  - `--shadow-hud`: `0 8px 24px -8px rgba(15, 17, 20, 0.45)` — strictly for floating overlays inside the dark 3D showroom or sticky drawers.

---

## 5. 3D Specimen Viewer Frame & Virtual Plant Stage Spec

The bounded **Interactive 3D Block & Wall Specimen Viewer** brings Concept C's spatial mastery into Concept B's precision framework without sacrificing mobile performance.

### 5.1 Frame Geometry & Viewport Rules
- **Desktop (`>= 1024px`)**: Split showroom frame — `62%` interactive WebGL canvas (`min-block-size: 540px`, `max-block-size: 720px`, `aspect-ratio: 16 / 10`) paired with `38%` live tabular spec ledger & mode switches on `--bg-dark-surface` (`#2B2E33`).
- **Tablet (`768px`)**: Stacked `16 / 11` canvas (`440px` height) above full-width control strip.
- **Mobile (`320px–430px`)**: **Strict Scroll-Trap Prevention** — canvas capped at `block-size: clamp(300px, 50svh, 400px)` with minimum `24px` vertical page margin below and dedicated `[Unlock 3D Touch Orbit]` toggle or single-finger scroll pass-through (`touch-action: pan-y` until active interaction, or two-finger pan + subtle hint), ensuring users can always scroll past smoothly!

### 5.2 Studio Stage, Lighting & Procedural/GLTF Material Calibration
- **Backdrop**: `#1C1E22` radial gradient to `#2B2E33` center vignette (clean museum pedestal lighting — **NO starry space, NO neon cyan/purple fog**).
- **Modular Reference Floor Grid**: Subtle `1px` `#383B40` orthographic grid etched at `20 cm` masonry increments with subtle terracotta origin crosshair (`#E0521E` at `35%` opacity).
- **Lighting**: Warm 5200K directional key light (`#FFF9F2`, intensity `2.1`, casting crisp soft contact shadows) + cool quarry fill (`#C9D4DE`, intensity `0.65`) + grazing rim light (`#E85D24`, intensity `0.35`) to reveal rough vesicular volcanic scoria pores.
- **Materials**: Matte calibrated PBR concrete/scoria (`roughness: 0.88–0.94`, procedural cellular noise normal map, `metalness: 0.02`) contrasted with closed-cell white/terracotta EPS insulation insert (`roughness: 0.55`).

### 5.3 Interactive Controls & HUD Anatomy
1. **Top-Start Stamp**: Active Specimen SKU & Standard (`AD-V20-EPS // SASO 2875` in `IBM Plex Mono`).
2. **Dimension Switcher**: Segmented `2px` rectilinear bar: `10 cm` | `15 cm` | `20 cm` | `25 cm` | `30 cm` (`min-block-size: 44px`).
3. **Inspection Modes**:
   - `Assembled` (*التركيب الكامل*)
   - `Exploded Core` (*تفكيك العازل الحراري*) — smoothly translates the internal EPS white/terracotta thermal sleeve out along the Z/Y axis (`450ms` cubic-bezier) to reveal cavity geometry!
   - `Thermal Gradient` (*المحاكاة الحرارية*) — subtle surface heatmap shader (`#1C1E22` cool interior -> `#E85D24` exterior solar load) showing heat-flux attenuation across the scoria-EPS-scoria layers.
4. **Camera Presets & Accessibility Controls**: `Isometric`, `Front`, `Top Voids`, `Reset View`, plus keyboard-accessible `+/-` Zoom & `90°` Rotate buttons (`aria-label` in active locale).

### 5.4 Performance, GPU Lifecycle & Fallback Matrix
- **Lazy Hydration**: WebGL chunk dynamically imported via `IntersectionObserver` (`rootMargin: 250px`), keeping initial hero JS lightweight.
- **GPU Cap**: `dpr={[1, 1.75]}`, textures `<= 1024px`, draw calls `<= 35`, explicit `.dispose()` on geometries, materials, textures, and `WebGLRenderer` on React unmount.
- **Required 3D Viewer States**:
  - **Loading**: Dark `#1C1E22` skeleton frame displaying orthographic wireframe blueprint of the selected block + `%` asset progress bar (`#E85D24`).
  - **Active Ready**: Interactive canvas + unobtrusive `Drag to orbit · Scroll disabled until focused` hint.
  - **WebGL Unavailable / `webglcontextlost` / Low-Power Device**: Graceful seamless fallback to **Multi-Angle High-Resolution Architectural Orthographic Plate Viewer** (Front / Isometric / Exploded EPS vector/WebP switchers) with subtle amber warning chip (`3D interactive view paused — showing CAD plates`).
  - **`prefers-reduced-motion: reduce`**: Disables idle rotation and springs; camera presets and Exploded Core snap cleanly (`0ms`).

### 5.5 4-Stage Virtual Plant Tour Strip (Al-Madinah MODON)
Embedded below the product catalog on `#1C1E22` / `#2B2E33`:
1. `01` **Harrat Rahat Volcanic Extraction** — Crushing & grading natural pozzolanic scoria.
2. `02` **Automated MODON Silo Batching** — Computer-controlled cement-to-scoria weighing (`±0.5%` tolerance).
3. `03` **High-Frequency Vibro-Compaction & Steam Curing** — Precision hydraulic molds & controlled hydration chambers.
4. `04` **SASO Laboratory Quality Verification** — Compression press (`MPa`), moisture & dimensional tolerance inspection before pallet dispatch.

*(Scroll motion uses GPU-only `transform` / `opacity` stage progress markers; static stacked card strip under `prefers-reduced-motion`.)*

---

## 6. Component Anatomy & Complete 9-State UI Matrix

### 6.1 Core Component Anatomy

1. **Global Header & Language Switcher (`72px` desktop / `64px` mobile)**:
   - `Start`: 3-Cube Isometric Brand Mark + Bilingual Wordmark (`مصنع أنس الدهلوي` / `ANAS AL-DAHLAWI`).
   - `Center`: 4 clear navigation links (`Products`, `Thermal Lab`, `MODON Plant`, `3D Showroom`) — zero dropdown overload.
   - `End`: Language Toggle (`AR | EN` crisp switch with `44x44px` hit box) + Primary CTA (`Request Quote` / `اطلب عرض سعر` in `#E85D24` with `#1C1E22` text).
   - Mobile `< 1024px`: Collapses cleanly to `[Mark] ... [AR/EN] [Menu Trigger 44x44px]` opening a full-height logical slide-in drawer (`inset-inline-end: 0`).
2. **Modular Product Specimen Row / Card (NOT Generic Rounded Cards)**:
   - Built on `1px solid var(--border-hairline)` exposed grid compartments (`2px` radius).
   - Contains strictly 4 functional zones: (a) Isometric/orthographic block plate with scale tick, (b) Arabic/English Name & SKU, (c) 3-column `IBM Plex Mono` spec bar (`Dimensions`, `Compressive MPa`, `Thermal U-Value`), (d) Direct `[Inspect 3D]` + `[Add to Quote]` actions (`min-block-size: 44px`).
3. **Engineering Comparison Matrix & MTR Dossier Drawer**:
   - Desktop: Crisp bordered table with sticky column headers (`#E5E1D8`), `tabular-nums`, filterable by `Size (10–30 cm)` and `Grade (Load-bearing / Partition / Thermal Insulated)`, and inline `MTR PDF` download trigger.
   - Mobile (`< 768px`): Transforms cleanly into stacked architectural spec sheets (`key : value` horizontal rows) to eliminate awkward horizontal table scrolling.
4. **B2B RFQ & Masonry Quantity Estimator**:
   - Integrated Wall Area Calculator (`Length m × Height m` -> auto-computes `12.5 blocks/m²` standard Saudi modular masonry + 5% site waste allowance) wired directly into the Request for Quotation drawer/form (`Company/Project Name`, `MODON/City Location`, `Block Type & Qty`, `Delivery Schedule`).

### 6.2 Mandatory 9-State Matrix (Every Interactive Component)

| State | Visual & Behavioral Specification | Token Mapping |
|---|---|---|
| **1. Default** | Resting rectilinear frame; crisp `1px` hairline border; high-contrast ink | `--bg-surface` / `--border-hairline` / `--ink-primary` |
| **2. Hover** | Pointer devices only (`@media (hover: hover)`): subtle `border-color` shift to `#383B40` (light) or `#63676F` (dark); primary CTA darkens to `#D44E19` with crisp `1px` `#1C1E22` border | `--border-strong` / `--accent-hover` |
| **3. Focus-Visible** | Mandatory keyboard navigation indicator (`:focus-visible`): `2px solid #E85D24` outline with `2px` `#F3F1EC` (or `#1C1E22`) offset (`>= 3:1` against both light & dark!) | `--focus-ring` |
| **4. Active / Pressed** | Tactile hydraulic compression: `transform: scale(0.985)` (`80ms`), border deepens, active filter tabs lock `#1C1E22` fill with `#F3F1EC` ink + `3px` bottom terracotta indicator | `--raw-charcoal-950` + `--raw-terracotta-400` |
| **5. Disabled** | Opacity reduced ONLY on outer container (`opacity: 0.45`), `cursor: not-allowed`, `aria-disabled="true"`, zero hover shift, pointer events muted cleanly | `--ink-muted` / `--bg-sunken` |
| **6. Loading (Skeleton)** | Architectural concrete shimmer (`#E5E1D8` -> `#EBE8E1` subtle linear sweep, `prefers-reduced-motion` static `#E5E1D8`) matching exact component dimensions (`CLS = 0`) + inline spinner inside submitted buttons (`Sending quote...`) | `--bg-sunken` |
| **7. Empty** | Actionable direction, never vague (`"No blocks match 30cm + Rockwool in current stock filter."` + `[Reset All Filters]` button and direct phone/email fallback `Info@Dahlawi.sa`) | `--bg-sunken` / `--border-hairline` |
| **8. Error** | Explicit oxide-crimson border (`#B42318` light / `#F27469` dark), warning icon + specific remediation (`"Enter a valid Saudi mobile (+966 5X) or project quantity >= 500 blocks."`), preserves all entered form data | Semantic Error triple |
| **9. Success** | Quarry-pine border (`#1E6B43` light / `#4EBF7F` dark), verified confirmation reference code (`RFQ-MDN-2026-XXXX` in `IBM Plex Mono`), expected Al-Madinah sales team SLA, and `[Download Quote Summary]` | Semantic Success triple |

---

## 7. Motion & Interaction System ("Hydraulic Press & Masonry Seating")

- **Physical Metaphor**: Heavy precision compaction machinery—fast, decisive initiation with damped, zero-overshoot hydraulic settling. **No elastic/bouncy springs.**
- **Motion Tokens**:
  - `--duration-instant`: `80ms` (button press compression, toggle ticks)
  - `--duration-fast`: `160ms` (hover border highlight, tooltip reveal, input focus ring)
  - `--duration-base`: `280ms` (drawer slide, accordion expand, filter re-layout)
  - `--duration-slow`: `480ms` (3D exploded core separation, hero plate initial entrance)
  - `--ease-hydraulic`: `cubic-bezier(0.22, 1, 0.36, 1)` (primary entrance & settle)
  - `--ease-mechanical`: `cubic-bezier(0.4, 0, 0.2, 1)` (symmetric transitions & drawers)
- **Performance Rules**:
  - Animate **strictly** GPU-composited properties (`transform`, `opacity`, `clip-path`). **Banned**: animating `width`, `height`, `top`, `left`, `margin`, or `padding`.
  - Clean up every GSAP / ScrollTrigger / IntersectionObserver via `gsap.context()` / `useEffect` cleanup.
- **Reduced Motion Fallback (`@media (prefers-reduced-motion: reduce)`)**:
  - Collapse all durations to `0.01ms`, disable scroll-linked parallax/pinning, stop 3D idle rotation, and render clean static visibility immediately.

---

## 8. Accessibility & Bilingual RTL/LTR Engineering Rules

1. **Document Direction Root**: Toggle `<html lang="ar" dir="rtl">` and `<html lang="en" dir="ltr">` dynamically at root; never rely on CSS `direction` hacks alone.
2. **100% CSS Logical Properties**:
   - Use `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `border-inline-start`, `text-align: start`.
   - **Banned**: `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right` in Tailwind/CSS (always use Tailwind logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`).
3. **Directional Icon Mirroring Policy**:
   - **MUST Mirror in RTL (`rtl:rotate-180` / `rtl:-scale-x-100`)**: Back/forward arrows, chevrons (`>`), breadcrumb separators, horizontal plant timeline progression arrows, pagination next/prev, drawer close-direction slides.
   - **MUST NEVER Mirror in RTL**: 3-Cube Isometric Brand Mark, Silo Illustrations, Checkmarks, Phone/WhatsApp icons, Download tray icons, Clock/SLA icons, 3D Axis gizmos (`X/Y/Z`), Search magnifying glass, Saudi Quality Mark / SASO badges.
4. **Mixed Bidirectional Text (`BiDi`) Isolation**:
   - Wrap mixed Latin/numeric codes inside Arabic sentences with `<bdi dir="ltr">` or `dir="auto"` (`unicode-bidi: isolate`): e.g., SKU `AD-V20-EPS`, dimensions `40×20×20 cm`, email `Info@Dahlawi.sa`, phone `+966 ...`, SASO `2875`.
5. **Locale Formatting (`Intl`)**:
   - Numbers/Specs: Standardize Saudi engineering metrics via `Intl.NumberFormat('en-US')` or `Intl.NumberFormat('ar-SA-u-nu-latn')` so engineering tables (`4.8 MPa`, `1,220 kg/m³`, `0.38 W/m²·K`, `SAR`) stay crisp and unambiguous across Arabic/English toggles.
   - Dates: `Intl.DateTimeFormat(locale, { dateStyle: 'medium' })`.
6. **Touch Targets & Ergonomics**: Every clickable button, filter pill, nav link, 3D HUD trigger, and accordion header enforces `min-block-size: 44px; min-inline-size: 44px`.

---

## 9. Explicit Visual Anti-Patterns (Banned)

To guarantee studio-grade originality and prevent AI/template regression, all implementation PRs fail review if they introduce:
- **Generic AI Gradients**: Zero purple, violet, indigo, or glowing cyan mesh/radial gradients anywhere.
- **Cloned Rounded Bento Card Grids**: Zero identical `rounded-2xl` / `rounded-3xl` floating white cards with blurry grey `box-shadow` washes.
- **Eyebrow & Meta-Dot Spam**: Zero gratuitous tracked-out ALL-CAPS eyebrow labels above every heading (`• QUALITY · SPEED · TRUST •`), and zero `→` ASCII arrows hardcoded inside button copy.
- **Arabic Typography Sabotage**: Zero positive `letter-spacing` on Arabic text, zero broken English-only fonts falling back to Arial/Tahoma in Arabic mode, zero mirrored logos.
- **Fake Previews & Placeholder Copy**: Zero Lorem Ipsum, zero fake `<div>` mockups pretending to be software dashboards, zero generic Western smiling-stock-contractor photos.
- **Scroll Hijacking & Unbounded WebGL**: Zero locked wheel hijacking (`overflow: hidden` scroll traps), zero mobile WebGL stages taller than `55svh` that block vertical page scrolling.
- **Incomplete States**: Zero static forms or filter bars lacking Loading, Empty, Error, or Success state styling.
