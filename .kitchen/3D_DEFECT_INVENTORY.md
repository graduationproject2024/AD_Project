# 3D Defect Inventory — V1 Pre-Rebuild Audit (`CF-006`, `CF-012`)

Inspection of `.kitchen/screenshots/render-a01.png`, `render-b06.png`, `render-c01.png`, `product-detail-b06.png`, `scripts/extract-pbr-textures.py`, `scripts/build-3d-models.py`, and `src/lib/pbr-materials.ts` compared directly against original studio photographs (`drive-download-20261128T175732Z-1-001/` & `C01` studio photos).

## 1. Root Causes Across All 37 V1 Models

1. **Macro-Stretched Granite/Leopard Texture Scale (Critical Visual Defect — Affects 100% of Concrete & Volcanic Models)**:
   - `extract-pbr-textures.py` cropped `512×512` pixels (~`3.5 cm` of physical block face on a `6000×4000` photo), applied high-radius Gaussian division `sigmaX=48`, boosted height deltas `×1.45` -> Scharr normal `strength=1.55..1.95`, and then mapped it with UV scale `5.2` (~`19 cm` tile, magnifying tiny pores ~`5.5×`) + dark studio lighting + `normalScale=0.8..1.05`.
   - **Observed visual failure (`render-a01.png`, `render-b06.png`, `render-c01.png`)**: Blocks appear mottled, speckled, shiny granite/marble rather than tight **1–2 mm** vibro-compacted sand-cement (`#8E9193`) and fine dark charcoal basalt scoria (`#3A3D40`).
2. **Dark Engineering HUD Viewport & Excessive Contrast Lighting (`Product3DViewer.tsx`, `pbr-materials.ts`)**:
   - `bg-[#2B2E33]`, dark `GridHelper`, `#E0521E` origin crosshair, rim terracotta directional light (`#E85D24`), and dark `ShadowMaterial` turned the viewer into an intimidating CAD viewport rather than a clean studio showcase matching the neutral studio photography (`CF-005`, `§11.7`).
3. **Per-Family Geometric Discrepancies vs Real Studio Photos**:
   - **`A01` / `B01` (3-Hole, `2A6A9924.JPG` / `2A6A9965.JPG`)**: V1 used a single circular arc keyway on end faces; real blocks show sharp double-fluted vertical mortar alignment grooves / concave crescent recesses (`A01` narrow groove pair, `B01` centered vertical trough) and more authentic corner radii/hole filleted profiles.
   - **`B06` / `B07` (Ribbed Sandwich, `2A6A0016.JPG` / `2A6A0010.JPG`)**: Real photographs show thin rectangular breather relief slits cutting perpendicular between the 2 side slots on each concrete shell face (`T-web`), plus subtle horizontal mold seam & foam pin marks — V1 modeled two oval holes without the transverse breather slit and oversized granite bumps on shells.
   - **`C01` (`15×20×40` 6-Hole New Launch, `WhatsApp Image 2026-11-29 at 3.54.30 PM.jpeg`)**: V1 mapped `C01` to dark charcoal volcanic noise and sharp angular 6-sided hexagons (`hex_slot`). Real `C01` photos clearly reveal **medium cool-ash grey (`#7A7E82`) coarse compacted scoria** and **6 wide rounded stadium/pill cavities (`3×2`)** with smooth semicylindrical horizontal ends and sharp symmetrical V-grooves on left/right mortar faces.
   - **`A05` / `B05` (8-Hole, `2A6A9945.JPG` / `2A6A9978.JPG`)**: Need tighter chamfered rims matching the visible pointed/pill 3-2-3 staggered labyrinth slots and crisp web thicknesses (`~16–18 mm`).
   - **Fake Thermal Gradient Shader (`CF-012`)**: `createThermalOverlayMaterial` ignores cavities, U-values, thicknesses, and materials—merely painting concrete orange `#E85D24` (`opacity: 0.62`) and foam blue `#2E84B5`. Must be scientifically resolved or removed completely.

## 2. Photogrammetry Assessment (§11.4)
- **Evaluated Coverage**: Available studio photos in `drive-download-20261128T175732Z-1-001/` consist of 1–3 curated hero 3/4 views (standing upright + lying block) on pure white backgrounds without 360° turntable overlapping rings or checkerboard scale targets.
- **Decision**: COLMAP/Meshroom multi-view dense SfM cannot reconstruct concealed underside/internal cavity geometry reliably from 2 white-cyclorama views; therefore we execute **Blender 4.3 (`bmesh`) metric CAD reconstruction** coupled with **high-frequency physical-scale photo-derived seamless PBR micro-aggregate textures** sampled directly from the raw studio photos (`2A6A9925.JPG`, `2A6A9963.JPG`, `2A6A0016.JPG`, `2A6A9982.JPG`), transparently documenting hidden back-face assumptions.

