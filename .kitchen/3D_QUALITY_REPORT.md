# 3D Reconstruction & PBR Material Quality Report — `anas-al-dahlawi-factory`

## 1. Pipeline Architecture

- **Geometry Generator**: `scripts/build-3d-models.py` (manifold-verified watertight parametric glTF 2.0 `.glb` builder outputting `public/models/*.glb` and `.kitchen/3d-sources/3D_PRODUCT_MANIFEST.json`).
- **Photo-Derived PBR Extractor**: `scripts/extract-pbr-textures.py` generating `512×512` concrete/volcanic and seamless foam PBR maps (`public/models/textures/*.webp|png` + `pbr-metadata.json`), visually verified in `.kitchen/3d-sources/pbr-previews/`.
- **WebGL Runtime**: Shared stage, PMREM `RoomEnvironment`, ShadowMap, PBR material cache, thermal overlay shaders, and deterministic resource disposal centralized in `src/lib/pbr-materials.ts` and consumed by `src/components/Product3DViewer.tsx` and `src/components/Comparison3DViewer.tsx`.

---

## 2. GLB Binary & Geometric Integrity Metrics

- **Total Models Generated**: `37 / 37` (`public/models/*.glb`)
- **Total Binary Footprint**: `4,771,480` bytes (~`4.55 MB` total across all 37 variants; `~76–2012` triangles per specimen)
- **Total Triangle Budget**: `43,636` triangles across all 37 models
- **Topology & Validation**:
  - 2-way hole bridge closure (`merge_holes_into_outer`) with visibility guard & strict per-face triangulation area conservation (`<= 1e-6`).
  - Independent glTF 2.0 binary audit across all `37` files confirmed: `0` NaNs, `0` degenerate triangles, positive signed volume (`minY = 0`), and `0` open/non-manifold directed edges (including X-axis extruded `build_u_block` models `A06` and `B08`).
  - Sharp rectilinear exterior dimensions matching true millimeter profiles (`0.4 m × 0.2 m × 0.1–0.3 m`) without synthetic edge wobble.
- **Specialized Masonry Geometries**:
  - `3hole`: Chamfered 3-hole masonry (`A01`, `B01`) with symmetrical end mortar keyways.
  - `solid`: High-mass rectilinear concrete/volcanic masonry (`A02`, `B02`).
  - `8hole`: Dual-row thermal labyrinth (`A05`, `B05`).
  - `insulated`: Concrete/volcanic body + separate `InsulationCore` node (`A03`, `A04`, `B03`, `B04`) supporting **Exploded Core** animation.
  - `ribbed_sandwich`: Dual volcanic shells featuring `4` flared undercut dovetail interlock teeth, shell air cavities, and dual vertical end alignment grooves on `InsulationCore` (`B06`, `B07`).
  - `u_block`: Asymmetric U-profile plumbing conduit blocks (`A06`, `B08`) correctly wound for both cement and volcanic series.
  - `6hole`: `C01` (`15×20×40`) dual-row `3×2` hexagonal cavities with open end V-notches flush at `y = 0`.

---

## 3. Photo-Derived Seamless PBR Texture Inventory

| Material ID | Source Photograph | Crop Box `[x, y, w, h]` | Generated Maps in `public/models/textures/` |
| --- | --- | --- | --- |
| `cement` | `cement-solid.jpg` | `[3924, 2248, 512, 512]` | `cement-albedo.webp`, `cement-normal.png`, `cement-roughness.png`, `cement-ao.png` |
| `volcanic` | `volcanic-solid.jpg` | `[1236, 2344, 512, 512]` | `volcanic-albedo.webp`, `volcanic-normal.png`, `volcanic-roughness.png`, `volcanic-ao.png` |
| `eps-white` | `cement-insulated-white.jpg` | `[3684, 1912, 220, 220]` | `eps-white-albedo.webp`, `eps-white-normal.png`, `eps-white-roughness.png`, `eps-white-ao.png` |
| `xps-blue` | `cement-insulated-jafali.jpg` | `[3865, 1192, 200, 200]` | `xps-blue-albedo.webp`, `xps-blue-normal.png`, `xps-blue-roughness.png`, `xps-blue-ao.png` |

---

## 4. Runtime Verification & Visual Inspection

- **Headless WebGL E2E Verification** (`tests/e2e/verify-site.mjs`, Chromium + SwiftShader):
  - Inspected `5 / 5` representative models in `/showroom` (`B06`, `C01`, `A01`, `A05`, `B08`) rendered on an `854×520` WebGL canvas with zero errors.
  - Verified interactive mode switching (`Explode Core`, `Thermal Gradient`, `3D Callouts`, `Studio / Warehouse / Daylight` lighting, camera presets, and `/compare` 1:1 scale rendering).
- **Direct Visual Evidence Inspected**:
  - `.kitchen/screenshots/showroom-3d.png`, `render-a01.png`, `render-b06.png`, `render-c01.png`, `product-detail-b06.png`, and `public/media/products/cement-u-plumbing-main.webp`.
  - `.kitchen/3d-sources/pbr-previews/{cement,volcanic,xps-blue}-pbr-strip.png` confirming seamless wrap margins.
