# 3D Reference Comparisons — Factory Photo Fidelity (`A01–C01`)

This document maps all **15 masonry product families** (`37` SKUs) in Anas Al-Dahlawi Factory (`CF-006` Phase 5A) to their authoritative factory reference studio photos and summarizes the V1-to-V2 geometric & PBR reconstruction improvements.

---

## 1. Benchmark QA Progression (`f976ac8e`)

1. **V1 Failure Mode (`3D_DEFECT_INVENTORY.md`)**:
   - Uncompressed `~4.77 MB` geometry built procedurally in Node without `bmesh` edge bevels (`1.8 mm`) or weighted normals.
   - Texture crops over-magnified by `~5.5×`, stretching `1–2 mm` aggregate pores into blurry leopard/granite blotches; incorrect `C01` material & coarse cavity profiles; missing authentic `3-2-3` 8-hole staggered slots and `B06/B07` dovetail foam relief.
2. **V2 Benchmark Trio (`89/100` -> `97/100 APPROVED for --all`)**:
   - **Defect #1 (`C01`)**: Upgraded `pointed_stadium_slot_ccw` shoulder arc resolution (`steps=8`), calibrated ~25 mm top/bottom rails and center web (`cx = ±0.127, 0.0`, `cz = 0.054, 0.146`, `sx = 0.108`, `sy = 0.058`), and sharpened symmetric end V-notches (`v_mouth = 0.018 m`, `v_depth = 0.018 m`).
   - **Defect #2 (`cement` double-AO & tiling repeat)**: Switched `cement` synthesis to `10×10` rotated isotropic micro-quilting (`672` patches) calibrated to `15.0 cm` physical repeat (`uv_scale = 6.67 /m`), reduced `contrast_clamp` (`0.72`) and `ao_strength` (`0.35`), and lowered `cement` shader AO mix (`0.28`) so mineral pores read as dusty grey aggregate rather than black speckles.
   - **Defect #3 (`xps-blue` & dovetail undercut)**: Raised `xps-blue` normal relief (`0.34`) to capture extruded cellular lines and narrowed concrete-to-foam dovetail neck (`neck_half = 0.0095 m`, `head_half = 0.0170 m`) for crisp interlocking silhouette fidelity.

---

## 2. All 15 Families Mapped to Factory Reference Photos

| Family | Product Line & SKUs | Geometry Archetype | Material Set(s) | Primary Workspace Reference | Original Source File (`AD Project`, read-only) | Key Visual Fidelity Matches Verified in Cycles Renders |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **`A01`** | Cement Hollow 3-Hole (`10/15/20/25/30 cm`) — 5 SKUs | `3hole` | `cement` | `.kitchen/3d-sources/cement-hollow-3-hole.jpg` (`4,270,975 B`) | `drive-download-20261128T175732Z-1-001\2A6A9924.JPG` | Three square-corner rounded vertical cells (`10 cm` slim partition -> `30 cm` wide block), twin vertical semicircular end-ribs on ±X faces, dusty warm-neutral `#909395` cement mineral grain, clean `1.8 mm` beveled cavity rims. |
| **`A02`** | Cement Solid (`10/15/20 cm`) — 3 SKUs | `solid` | `cement` | `.kitchen/3d-sources/cement-solid.jpg` (`4,573,950 B`) | `drive-download-20261128T175732Z-1-001\2A6A9925.JPG` | Monolithic heavy block (`A02 Cement Solid (20x20x40)` in `size-variants-proof.png`), sharp-yet-beveled arrises (`1.8 mm`), twin semicircular mortar-key ribs at both ±X ends, natural `15.0 cm` non-repeating mineral grain. |
| **`A03`** | Cement Insulated White EPS (`20/25/30 cm`) — 3 SKUs | `strip` | `cement` + `eps-white` | `.kitchen/3d-sources/cement-insulated-white.jpg` (`4,664,412 B`) | `drive-download-20261128T175732Z-1-001\2A6A9937.JPG` | Staggered twin rows (`3+3` rounded air pockets) flanking a recessed central slot housing the `InsulationCore` (`eps-white`, `#ECECE9` beaded cellular texture) with three semicircular end-ribs on ±X faces (`A03 Cement White EPS` in `all-archetypes-proof-sheet.png`). |
| **`A04`** | Cement Insulated Jafali Blue XPS (`25/30 cm`) — 2 SKUs | `strip` | `cement` + `xps-blue` | `.kitchen/3d-sources/cement-insulated-jafali.jpg` (`5,077,119 B`) | `drive-download-20261128T175732Z-1-001\2A6A9942.JPG` | Same staggered twin-pocket masonry shell & triple end-rib geometry as `A03`, fitted with dense Jafali sky-blue extruded XPS insert (`#92BCD2`). |
| **`A05`** | Cement 8-Hole Thermal (`20 cm`) — 1 SKU | `8hole` | `cement` | `.kitchen/3d-sources/cement-eight-hole.jpg` (`5,880,091 B`) | `drive-download-20261128T175732Z-1-001\2A6A9945.JPG` | Authentic **`3-2-3` staggered thermal slot layout** (3 outer, 2 long offset middle, 3 inner rounded slots) + triple end-ribs matching `2A6A9945.JPG` (`A05 Cement 8-Hole` in `all-archetypes-proof-sheet.png`). |
| **`A06`** | Cement U-Channel / Plumbing (`20 cm`) — 1 SKU | `ublock` | `cement` | Shared U-channel geometry (`volcanic-u-plumbing.jpg`) + `cement-solid.jpg` | `drive-download-20261128T175732Z-1-001\2A6A9953.JPG` (profile) + `2A6A9925.JPG` (surface) | Clean monolithic U-channel trough (`ConcreteBody` only), uniform beveled top/inner lips, crisp `0.40×0.20×0.20 m` proportions (`A06 Cement U-Block` in `all-archetypes-proof-sheet.png`). |
| **`B01`** | Volcanic Hollow 3-Hole (`10/15/20/25/30 cm`) — 5 SKUs | `3hole` | `volcanic` | `.kitchen/3d-sources/volcanic-hollow-3-hole.jpg` (`4,649,609 B`) | `drive-download-20261128T175732Z-1-001\2A6A9965.JPG` | Dark basalt vesicular scoria (`#3E4145`, `normal_strength=0.80`), deep matte `11.0 cm` fine pore distribution, verified down to thin `10 cm` variant (`B01 Volcanic 3-Hole (10x20x40)` in `size-variants-proof.png`). |
| **`B02`** | Volcanic Solid (`10/15 cm`) — 2 SKUs | `solid` | `volcanic` | `.kitchen/3d-sources/volcanic-solid.jpg` (`4,372,391 B`) | `drive-download-20261128T175732Z-1-001\2A6A9963.JPG` | Dark scoria solid masonry units with crisp twin end-ribs and `1–2 mm` vesicular pore normal relief. |
| **`B03`** | Volcanic Insulated White EPS (`20/25/30 cm`) — 3 SKUs | `strip` | `volcanic` + `eps-white` | `.kitchen/3d-sources/volcanic-insulated-white.jpg` (`5,811,330 B`) | `drive-download-20261128T175732Z-1-001\2A6A9980.JPG` | Dark volcanic body with twin staggered thermal air pockets, triple end-ribs, and separate recessed beaded white `InsulationCore` node. |
| **`B04`** | Volcanic Insulated Jafali Blue XPS (`20/25/30 cm`) — 3 SKUs | `strip` | `volcanic` + `xps-blue` | `.kitchen/3d-sources/volcanic-insulated-jafali.jpg` (`6,391,694 B`) | `drive-download-20261128T175732Z-1-001\2A6A9982.JPG` | Verified on `25 cm` wide block (`B04 Volcanic Jafali XPS (25x20x40)` in `size-variants-proof.png`): crisp flush recessed Jafali blue XPS slab flanked by clean `3+3` cylindrical/rounded air cavities. |
| **`B05`** | Volcanic 8-Hole Thermal (`20 cm`) — 1 SKU | `8hole` | `volcanic` | `.kitchen/3d-sources/volcanic-eight-hole.jpg` (`5,286,125 B`) | `drive-download-20261128T175732Z-1-001\2A6A9978.JPG` | Crisp dark basalt `3-2-3` staggered thermal slots (`B05 Volcanic 8-Hole` in `all-archetypes-proof-sheet.png`), triple end-ribs, clean cavity bevels without shading pinches. |
| **`B06`** | Volcanic Ribbed Blue XPS Sandwich (`20/25/30 cm`) — 3 SKUs | `sandwich` | `volcanic` + `xps-blue` | `.kitchen/3d-sources/volcanic-ribbed-blue.jpg` (`6,135,093 B`) | `drive-download-20261128T175732Z-1-001\2A6A0016.JPG` | Two outer stepped volcanic shells clamping a full-height flared dovetail `InsulationCore` (4 interlocking dovetail tabs per shell side + extruded cellular grooves + flanking breather slits), matching `2A6A0016.JPG` (`side-by-side-compare.png`). |
| **`B07`** | Volcanic Ribbed White EPS Sandwich (`20/25/30 cm`) — 3 SKUs | `sandwich` | `volcanic` + `eps-white` | `.kitchen/3d-sources/volcanic-ribbed-white.jpg` (`6,613,215 B`) | `drive-download-20261128T175732Z-1-001\2A6A0010.JPG` (+ `2A6A0007.JPG`, `2A6A0004.JPG`) | Identical dual-shell dovetail sandwich interlock with beaded white EPS core + T-web breather slits (`B07 Volcanic Ribbed White` in `all-archetypes-proof-sheet.png`). |
| **`B08`** | Volcanic U-Channel / Plumbing (`20 cm`) — 1 SKU | `ublock` | `volcanic` | `.kitchen/3d-sources/volcanic-u-plumbing.jpg` (`3,442,950 B`) | `drive-download-20261128T175732Z-1-001\2A6A9953.JPG` | Dark volcanic scoria monolithic U-channel lintel/plumbing unit with crisp inner corner edges (`B08 Volcanic U-Block` in `all-archetypes-proof-sheet.png`). |
| **`C01`** | Volcanic 6-Hole Architectural (`15 cm`) — 1 SKU | `6hole` | `volcanic-ash` | `.kitchen/3d-sources/volcanic-six-hole.jpg` (`221,521 B`) | `WhatsApp Image 2026-11-29 at 3.54.30 PM.jpeg` | Light ash compacted scoria (`#7A7E82`), 6 smooth rounded horizontal stadium passages (`steps=8`), ~25 mm outer/center walls, and deep symmetrical end V-notches (`side-by-side-compare.png` + `all-archetypes-proof-sheet.png`). |

---

## 3. Visual Proof Gallery References

- `side-by-side-compare.png` — Direct factory photo vs Blender GLB Cycles comparison for benchmark trio `A01`, `B06`, `C01`.
- `all-archetypes-proof-sheet.png` — All distinct geometry & material combinations (`A01`, `A03`, `A05`, `A06`, `B05`, `B06`, `B07`, `B08`, `C01`).
- `size-variants-proof.png` — Remaining geometry/size variants (`A02` 20 cm solid, `B01` 10 cm slim, `A01` 30 cm wide, `B04` 25 cm Jafali XPS).
