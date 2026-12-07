# Engineering Decision Record: CF-012 — 3D Thermal Gradient Feature (`THERMAL_FEATURE_DECISION.md`)

- **Document ID**: `ADR-012` / `CF-012`
- **Role**: V2 Chief Technology Officer (`kitchen-cto`)
- **Status**: **APPROVED — OPTION B ADOPTED (Complete Removal of Unscientific Thermal Shader & Toggle; Transparent Preservation of Verified Numeric Thermal Disclosures)**
- **Scope**: `src/lib/pbr-materials.ts`, `src/components/Product3DViewer.tsx`, `src/data/products-cement.ts`, `src/data/products-volcanic.ts`, `src/components/ProductDetailClient.tsx`, `src/app/showroom/page.tsx`, `src/app/compare/page.tsx`, `tests/e2e/verify-site.mjs`

---

## 1. Executive Decision Summary

The V1 `"التدرج الحراري"` / `"Thermal Gradient"` feature in the 3D Showroom and Product Detail Viewer MUST be **completely removed** (Option B). No synthetic or approximate 1D/2D heat-transfer shader (Option A) will be shipped in V2.

**Root Technical Justification**:
1. **The V1 shader (`createThermalOverlayMaterial`) is visually and physically fabricated**: it ignores geometry, thickness (`10–30 cm`), air cavities, material thermal conductivity, and boundary temperatures—painting every concrete mesh flat translucent orange (`#E85D24`, `opacity: 0.62`) and every foam insert flat blue (`#2E84B5`).
2. **Primary factory source datasheets (`ملف تعريفي انس الدهلوي.pdf1.pdf`, pp. 10–20) lack the physical inputs required for valid heat-transfer simulation**: across the 37 catalog SKUs, the PDF conflates overall `U-Value` (`W/m²·K`), thermal conductivity `λ` (`W/m·K`), and thermal resistance `R` (`m²·K/W`); prints placeholder/clipped values (`AD-A04-30`); lacks thermal values entirely (`null`) on 4 non-PDF SKUs; and supplies zero constituent `λ` values for concrete shells, volcanic aggregate, EPS/XPS foam grades, mortar joints, or cavity radiative/convective transfer coefficients (`h_i`, `h_o`, `ε`).
3. **Zero-Fabrication Engineering Policy (§15 / `PRODUCT_COVERAGE_MATRIX.md`)**: Publishing simulated surface temperature maps derived from invented boundary conditions and uncalibrated `λ` assumptions would mislead Saudi civil engineers and `SBC 601/602` compliance specifiers.

Verified numeric thermal specifications from the official company profile sheets remain preserved cleanly in product specification tables, comparison views, and engineering datasheets with explicit unit/source provenance disclosures.

---

## 2. Forensic Audit of V1 Thermal Implementation

### 2.1 Code Inspection (`src/lib/pbr-materials.ts` & `src/components/Product3DViewer.tsx`)

- **`src/lib/pbr-materials.ts` (lines 57–76)**:
  ```ts
  export function createThermalOverlayMaterial(part: 'concrete' | 'core'): THREE.MeshStandardMaterial {
    if (part === 'core') {
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2E84B5'),
        emissive: new THREE.Color('#134A6E'),
        emissiveIntensity: 0.35, ...
      });
    }
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E85D24'),
      emissive: new THREE.Color('#8C2908'),
      emissiveIntensity: 0.32, ...
      transparent: true, opacity: 0.62,
    });
  }
  ```
  - **Defect 1 — Zero Spatial Gradient**: Despite the UI label `"Thermal Gradient"` (`التدرج الحراري`), neither vertex position (`z` depth from exterior to interior wall face) nor temperature boundary conditions (`T_out`, `T_in`) are computed. Every concrete polygon receives the identical uniform orange color regardless of exposure side.
  - **Defect 2 — Zero Differentiation Across All 37 SKUs**: A `10 cm` solid block (`1.20 W/m·K`), a `20 cm` 8-hole thermal labyrinth (`0.78 W/m·K`), a `30 cm` dovetail Jafali sandwich (`0.54 W/m·K`), and an unmeasured `A06` plumbing block (`null`) all render identically as flat `#E85D24`.
  - **Defect 3 — Deceptive Non-Insulated Behavior**: On the `21` non-insulated SKUs (`coreNodes.length === 0`), activating the mode turns the entire solid/hollow block into translucent glowing orange glass, communicating zero engineering insight.

- **`src/components/Product3DViewer.tsx` (lines 100, 162–177, 500–507, 670–681)**:
  - Stores `thermalMode` state, lazily allocates `thermalConcreteMat` / `thermalCoreMat`, swaps node materials on click of the `"التدرج الحراري"` / `"Thermal Gradient"` toolbar button, and is explicitly clicked in `tests/e2e/verify-site.mjs` (lines 269–273).

---

## 3. Complete Audit of All 37 Catalog Thermal Entries (`pp. 10–20` + Live Sources)

Direct inspection of rendered 300 DPI profile pages (`.kitchen/evidence/pdf-pages/page-10.png` through `page-20.png`) and typed catalog modules (`src/data/products-cement.ts`, `src/data/products-volcanic.ts`, `.kitchen/PRODUCT_COVERAGE_MATRIX.md`) confirms **5 distinct data integrity anomalies** across the 37 SKUs:

### 3.1 Full 37-SKU Thermal Provenance Table

| # | SKU | Family | PDF Page | Raw PDF Row Label | Raw PDF Value & Unit | Catalog Value (`thermalUValue`) | Engineering Classification & Anomaly |
|---|---|---|---|---|---|---|---|
| 1 | `AD-A01-10` | `A01` 3-Hole Cement | p. 10 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | `U-Value` label paired with conductivity unit `W/m·K`; invariant across 10/15/20 cm |
| 2 | `AD-A01-15` | `A01` 3-Hole Cement | p. 10 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | Same `1.38 w/mk` across 15 cm thickness |
| 3 | `AD-A01-20` | `A01` 3-Hole Cement | p. 10 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | Same `1.38 w/mk` across 20 cm thickness |
| 4 | `AD-A01-25` | `A01` 3-Hole Cement | p. 12 | `Thermal Conductivity (1)` | `1.15 w/mk` | `1.15 W/m·K` | Labeled `Thermal Conductivity`, normalized into `thermalUValue` |
| 5 | `AD-A01-30` | `A01` 3-Hole Cement | p. 12 | `(Thermal Conductivity (2` | `1.15 w/mk` | `1.15 W/m·K` | Labeled `Thermal Conductivity`, identical `1.15` for 25 cm & 30 cm |
| 6 | `AD-A02-10` | `A02` Solid Cement | p. 11 | `U-Value` | `1.20 w/mk` | `1.20 W/m·K` | `U-Value` label with `w/mk`; invariant across 10/15/20 cm |
| 7 | `AD-A02-15` | `A02` Solid Cement | p. 11 | `U-Value` | `1.20 w/mk` | `1.20 W/m·K` | `U-Value` label with `w/mk` |
| 8 | `AD-A02-20` | `A02` Solid Cement | p. 11 | `U-Value` | `1.20 w/mk` | `1.20 W/m·K` | `U-Value` label with `w/mk` |
| 9 | `AD-A03-20` | `A03` Cement White EPS | p. 12 | `U-Value` | `085 w/mk` | `0.85 W/m·K` | Missing decimal (`085`) normalized to `0.85`; `w/mk` unit |
| 10 | `AD-A03-25` | `A03` Cement White EPS | p. 12 | `U-Value` | `0.73 w/mk` | `0.73 W/m·K` | `U-Value` label with `w/mk`; `dryDensityKgM3: null` |
| 11 | `AD-A03-30` | `A03` Cement White EPS | p. 13 | `U-Value` | `0.65 w/mk` | `0.65 W/m·K` | `U-Value` label with `w/mk`; `dryDensityKgM3: null` |
| 12 | `AD-A04-25` | `A04` Cement Jafali XPS | p. 13 | `U-Value` | `0.78 w/mk` | `0.78 W/m·K` | `U-Value` label with `w/mk`; `dryDensityKgM3: null` |
| 13 | `AD-A04-30` | `A04` Cement Jafali XPS | p. 13 | `Thermal Resistance (R)` / `Thermal Conductivity (2)` / `U-Value` | `.45 m2.K/W` / `.55 W/m•K` / `.65 W/m?•K` | `0.65 W/m·K` | **Left digits clipped** in PDF layout; only row distinguishing `R`, `λ`, `U` (`CLIENT_CONFIRMATION_REQUIRED`) |
| 14 | `AD-A05-20` | `A05` 8-Hole Cement | p. 13 | `U-Value` | `0.78w/mk` | `0.78 W/m·K` | `U-Value` label with `w/mk` |
| 15 | `AD-A06-20` | `A06` Cement Plumbing U | — | *(Absent from PDF)* | `null` | `null` | **No lab/thermal spec** (`CLIENT_CONFIRMATION_REQUIRED`; live CSV #11 only) |
| 16 | `AD-B01-10` | `B01` 3-Hole Volcanic | p. 15 | `U-Value` | `w/mk 1.38` | `1.38 W/m·K` | `U-Value` label with `w/mk`; invariant across 10/15/20/25 cm |
| 17 | `AD-B01-15` | `B01` 3-Hole Volcanic | p. 15 | `U-Value` | `w/mk 1.38` | `1.38 W/m·K` | Same `1.38 w/mk` across 15 cm thickness |
| 18 | `AD-B01-20` | `B01` 3-Hole Volcanic | p. 15 / 17 | `U-Value` | `w/mk 1.38` / `1.38 w/mk` | `1.38 W/m·K` | Duplicate PDF entries (p. 15 & p. 17) |
| 19 | `AD-B01-25` | `B01` 3-Hole Volcanic | p. 17 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | Same `1.38 w/mk` across 25 cm thickness |
| 20 | `AD-B01-30` | `B01` 3-Hole Volcanic | — | *(Absent from PDF)* | `null` | `null` | **No lab/thermal spec** (`CLIENT_CONFIRMATION_REQUIRED`; live CSV #16 only) |
| 21 | `AD-B02-10` | `B02` Solid Volcanic | p. 16 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | Identical `1.38` to hollow volcanic series |
| 22 | `AD-B02-15` | `B02` Solid Volcanic | p. 16 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | Identical `1.38` across 10/15 cm |
| 23 | `AD-B03-20` | `B03` Volcanic White EPS | p. 17 | `U-Value` | `0.71 w/mk` | `0.71 W/m·K` | Lower than `25 cm` (`0.76`) despite smaller width; `dryDensityKgM3: null` |
| 24 | `AD-B03-25` | `B03` Volcanic White EPS | p. 18 | `U-Value` | `0.76 w/mk` | `0.76 W/m·K` | Prints higher value than 20 cm variant; `dryDensityKgM3: null` |
| 25 | `AD-B03-30` | `B03` Volcanic White EPS | p. 18 | `U-Value` | `0.66w/mk` | `0.66 W/m·K` | `U-Value` label with `w/mk`; `dryDensityKgM3: null` |
| 26 | `AD-B04-20` | `B04` Volcanic Jafali XPS | p. 17 | `U-Value` | `0.70 w/mk` | `0.70 W/m·K` | Lower than `25 cm` (`0.75`); 12-bar core vs 35-bar on 25/30 cm; `dryDensityKgM3: null` |
| 27 | `AD-B04-25` | `B04` Volcanic Jafali XPS | p. 18 | `U-Value` | `0.75 w/mk` | `0.75 W/m·K` | Prints higher value than 20 cm variant; `dryDensityKgM3: null` |
| 28 | `AD-B04-30` | `B04` Volcanic Jafali XPS | p. 18 | `U-Value` | `w/mk 0.65` | `0.65 W/m·K` | `U-Value` label with `w/mk`; `dryDensityKgM3: null` |
| 29 | `AD-B05-20` | `B05` 8-Hole Volcanic | — | *(Absent from PDF)* | `null` | `null` | **No lab/thermal spec** (`CLIENT_CONFIRMATION_REQUIRED`; photo + CSV #17 only) |
| 30 | `AD-B06-20` | `B06` Ribbed Blue Sandwich | p. 20 | `U-Value` | `0.60 w/mk` | `0.60 W/m·K` | Decreases monotonically with thickness (`0.60 -> 0.57 -> 0.54`) |
| 31 | `AD-B06-25` | `B06` Ribbed Blue Sandwich | p. 20 | `U-Value` | `w/mk 0.57` | `0.57 W/m·K` | `U-Value` label with `w/mk` |
| 32 | `AD-B06-30` | `B06` Ribbed Blue Sandwich | p. 20 | `U-Value` | `0.54 w/mk` | `0.54 W/m·K` | `U-Value` label with `w/mk` |
| 33 | `AD-B07-20` | `B07` Ribbed White Sandwich | p. 19 | `U-Value` | `0.61 w/mk` | `0.61 W/m·K` | `U-Value` label with `w/mk` |
| 34 | `AD-B07-25` | `B07` Ribbed White Sandwich | p. 19 | `U-ValuB` | `0.58 w/mk` | `0.58 W/m·K` | PDF typo `U-ValuB`; `dryDensityKgM3: null` |
| 35 | `AD-B07-30` | `B07` Ribbed White Sandwich | p. 19 | `U-Value` | `0.55 w/mk` | `0.55 W/m·K` | `U-Value` label with `w/mk`; `dryDensityKgM3: null` |
| 36 | `AD-B08-20` | `B08` Volcanic Plumbing U | p. 16 | `U-Value` | `1.38 w/mk` | `1.38 W/m·K` | Heading printed `20*20*20`, table `200*200*400 mm` |
| 37 | `AD-C01-15` | `C01` 6-Hole Volcanic (New) | — | *(Absent from PDF)* | `null` | `null` | **No lab/thermal spec** (`CLIENT_CONFIRMATION_REQUIRED`; launch film + photo only) |

### 3.2 Aggregate Physical & Mathematical Findings

1. **`U-Value` vs. `Thermal Conductivity (λ)` Unit Conflict**:
   - **29 of 32** PDF-backed entries label the row `U-Value` (whose true SI unit is `W/(m²·K)`) while printing **`w/mk`** (`W/(m·K)`, thermal conductivity `λ`).
   - **2 entries** (`AD-A01-25`, `AD-A01-30`) explicitly label the row `Thermal Conductivity` with `1.15 w/mk`.
   - **1 entry** (`AD-A04-30`, p. 13) distinguishes `Thermal Resistance (R)` (`.45 m2.K/W`), `Thermal Conductivity (2)` (`.55 W/m•K`), and `U-Value` (`.65 W/m?•K`), with leftmost digits clipped by PDF artwork margins.
   - Note that `U` (`1 / R_total`, thickness-dependent) and `λ` (intrinsic material conductivity, thickness-independent) are physically incompatible quantities:
     - `A01-10/15/20` (`1.38`), `A02-10/15/20` (`1.20`), and `B01-10/15/20/25` (`1.38`) remain constant across `10–25 cm` thickness (behaving like material `λ`).
     - `A03` (`0.85 -> 0.73 -> 0.65`), `B06` (`0.60 -> 0.57 -> 0.54`), and `B07` (`0.61 -> 0.58 -> 0.55`) decrease with thickness (behaving like effective conductance `C` or assembly `U`), while `B03` (`0.71 -> 0.76 -> 0.66`) and `B04` (`0.70 -> 0.75 -> 0.65`) are non-monotonic.
2. **Missing Multi-Physics Boundary & Constituent Inputs**:
   - Even if the single number per SKU were unambiguously known, solving steady-state 2D/3D masonry heat flux (`∇ · (k∇T) = 0`) across multi-cavity blocks requires:
     - Individual material conductivities (`λ_cement`, `λ_scoria`, `λ_EPS_12bar`, `λ_EPS_18bar`, `λ_XPS_35bar`, `λ_mortar`) — none provided in catalog sheets.
     - Internal/external convective-radiative film coefficients (`h_i`, `h_o` / `R_si`, `R_so` per ISO 6946 / `SBC 601`).
     - Multi-zone cavity air convection + long-wave surface radiation (`h_c + h_r`, where radiation exceeds 50% of hollow-cavity heat transfer across Saudi `24 °C` indoor / `46–50 °C` exterior conditions per ISO 6946 Annex D / EN 1745).
3. **`5` Unconfirmed / `null` Thermal SKUs**: `AD-A04-30` (clipped) plus `AD-A06-20`, `AD-B01-30`, `AD-B05-20`, `AD-C01-15` (`null`) cannot be simulated without fabricating parameters.

---

## 4. Options Evaluation

| Dimension | Option A: Client-Side 1D/2D Steady-State Heat Transfer Simulation + Isotherm Shader | Option B (ADOPTED): Complete Removal of Fake Thermal Shader; Clean Numeric Datasheet Disclosure |
|---|---|---|
| **Physical Validity with Current Data** | **Fails.** Without constituent `λ` values, mortar-bridge thickness, cavity emissivity `ε`, and unclipped/non-null SKU lab data, any temperature colormap across 37 blocks relies on unverified assumptions and invents values for 5 `CLIENT_CONFIRMATION_REQUIRED` SKUs. | **100% Honest & Auditable.** Publishes only verified numbers directly traceable to PDF pages `10–20`, explicitly marking missing entries as pending factory confirmation. |
| **Regulatory & Specifier Risk (`SBC 601/602`)** | **High.** Structural/MEP engineers could mistake uncalibrated 3D heatmaps for SASO/SBC-compliant thermal bridging validation. | **Zero Misrepresentation.** Discloses PDF unit/nomenclature nuances clearly so engineers request official lab reports when performing SBC wall-assembly calculations. |
| **UX & 3D Viewport Clarity (`CF-005`)** | Adds solver complexity, thermal legend clutter, and boundary-condition disclaimers to an IKEA-style clean product inspection stage. | Simplifies Showroom HUD (`CF-005`), lowers WebGL shader complexity, and puts real material grain (`cement`, `volcanic`, `volcanic-ash`, `eps-white`, `xps-blue`) front and center. |
| **Implementation & Maintenance Cost** | High (`2D` FEM/FDM grid solver per cavity layout + custom GLSL colormap + provenance caveats per SKU). | Minimal, surgical removal (`~45` LOC removed across `pbr-materials.ts` & `Product3DViewer.tsx`) + datasheet disclosure polish. |

---

## 5. V2 Implementation Specification (Option B)

1. **Remove Fake Shader Function (`src/lib/pbr-materials.ts`)**:
   - Delete `createThermalOverlayMaterial(part: 'concrete' | 'core')` completely.
2. **Remove Thermal Mode & UI Toggle (`src/components/Product3DViewer.tsx`)**:
   - Remove `Flame` import from `lucide-react`.
   - Remove `thermalMode` state, `thermalConcreteMat` / `thermalCoreMat` refs, material-swap `useEffect`, disposal branches, and the `"التدرج الحراري"` / `"Thermal Gradient"` `<button>`.
3. **Preserve Verified Thermal Disclosures (`ProductDetailClient.tsx`, `showroom/page.tsx`, `compare/page.tsx`, `products/page.tsx`)**:
   - Retain all verified numeric `thermalUValue` figures (`0.54`–`1.38 W/m·K`) in product cards, spec sheets, Showroom collapsible inspection drawer, and `/compare` table.
   - Display `null` values cleanly as `"قيد التأكيد من المصنع"` / `"Pending factory confirmation"` (never `"0"` or fabricated estimates).
   - Rename row/label cleanly to reflect source provenance without misrepresenting `λ` vs `U`:
     - Label: `AR: "العزل الحراري الموثق (حسب بطاقة المصنع)"` / `EN: "Reported Thermal Rating (Factory Profile)"`
     - Subtle technical footnote beneath thermal spec tables (on `/products/[slug]` & `/compare`):
       - `AR`: `"القيم الحرارية منقولة نصياً كما وردت في بطاقات الملف التعريفي الرسمي للمصنع (بعض الصفحات تطبع القيمة بوحدة W/m·K تحت مسمى U-Value). لحسابات كود البناء السعودي SBC 601/602 للجدار الكامل شاملة المونة واللياسة، يُرجى طلب تقارير المختبر المعتمدة من فريق المبيعات."`
       - `EN`: `"Thermal figures reflect the official factory profile sheets verbatim (several sheets print W/m·K conductivity units under a U-Value label). For full SBC 601/602 wall-assembly transmittance calculations including mortar and plaster layers, request certified laboratory test reports from sales."`
   - Keep `AD-A04-30` flagged `CLIENT_CONFIRMATION_REQUIRED` due to PDF p. 13 left-margin clipping.
4. **Update Automated Verification (`tests/e2e/verify-site.mjs` & `tests/unit/catalog-and-quotes.test.mjs`)**:
   - Remove the V1 click test on `button:has-text("Thermal Gradient")` and add an explicit negative assertion confirming `button:has-text("Thermal Gradient")` and `button:has-text("التدرج الحراري")` count equals `0` on `/showroom` and `/products/[slug]`.

---

## 6. Future Re-Open Criteria (V3 Conditional)

Option A may only be reconsidered in a future release if the factory provides **all four** prerequisites in writing:
1. Accredited laboratory test reports (SASO / ASTM C1363 / ISO 8990 Guarded Hot Box or EN 1745) covering all 37 SKUs including `A04-30`, `A06-20`, `B01-30`, `B05-20`, and `C01-15`.
2. Separate certified constituent thermal conductivities (`λ_concrete`, `λ_volcanic_scoria`, `λ_EPS_12`, `λ_EPS_18`, `λ_XPS_35`, `λ_mortar`).
3. Explicit separation of intrinsic material `λ` (`W/m·K`) from assembly wall `U-Value` (`W/m²·K`) in `products-cement.ts` / `products-volcanic.ts`.
4. Approved steady-state 2D finite-difference isotherm solver calibrated within `±5%` against the measured hot-box `U-value` under specified indoor/outdoor Saudi boundary conditions (`24 °C` / `46 °C`).
