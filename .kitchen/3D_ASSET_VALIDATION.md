# 3D Asset Validation Report — Phase 5A (`CF-006`)

**Status**: `PASSED — 37/37 GLBs + 5×3 WebP PBR Maps + Self-Hosted Draco Decoders`
**Generator Pipeline**: `scripts/extract-pbr-textures.py` (Python 3.10 + OpenCV/NumPy/Pillow) + `scripts/rebuild-3d-blender.py` (Blender `4.3.1` `bmesh` + Cycles OptiX QA)
**Total 37-GLB Footprint**: `800,152 B` (`781.40 KB`, `-83.6%` vs V1 `~4.77 MB` baseline, well under `< 1.5 MB` budget)
**Total WebP PBR Footprint**: `675,858 B` (`660.02 KB` across 15 `512×512` WebP files, well under `< 950 KB` budget)

---

## 1. Self-Hosted Draco Decoders (`public/draco/`)

Copied directly from `node_modules/three/examples/jsm/libs/draco/gltf/`:

| File | Path | Bytes |
| :--- | :--- | ---: |
| `draco_decoder.js` | `public/draco/draco_decoder.js` | `512,465 B` |
| `draco_decoder.wasm` | `public/draco/draco_decoder.wasm` | `192,420 B` |
| `draco_wasm_wrapper.js` | `public/draco/draco_wasm_wrapper.js` | `58,456 B` |
| **Subtotal** | **3 files** | **`763,341 B` (`745.45 KB`)** |

---

## 2. Calibrated 5×3 WebP PBR ORM Material Sets (`public/models/textures/`)

All textures were synthesized from clean orthographic macro crops of factory studio photos, de-lit at wide radius, tiled with seamless toroidal quilting (`cement`, `volcanic`, `volcanic-ash`) or stationary raised-cosine tiling (`eps-white`, `xps-blue`), and packed to Three.js 0.172 ORM convention (**R = AO**, **G = Roughness**, **B = 0 Metalness**).

> **Note on Legacy PNGs**: 12 V1 legacy `*.png` files (`3,997,363 B`) remain temporarily alongside the 15 new `*.webp` maps in `public/models/textures/` strictly to avoid touching out-of-scope V1 runtime/test references during Phase 5A; Phase 4 code integration switches consumers exclusively to `.webp`.

| Material Key | Source Reference Photo | Physical Scale / `uv_scale` | Target RGB -> Actual Mean RGB | Normal Strength (`Std`) | Roughness Range | Albedo WebP | Normal WebP | ORM WebP | Material Subtotal |
| :--- | :--- | :---: | :---: | :---: | :---: | ---: | ---: | ---: | ---: |
| `cement` | `cement-solid.jpg` (`2A6A9925.JPG`) | `15.0 cm` / `6.67 /m` (`672` patches) | `(144,147,149)` -> `(143.5,146.5,148.5)` | `0.65` (`8.02`) | `[0.88, 0.97]` | `79,636 B` | `94,034 B` | `18,010 B` | **`191,680 B`** |
| `volcanic` | `volcanic-solid.jpg` (`2A6A9963.JPG`) | `11.0 cm` / `9.09 /m` (`36` patches) | `(62,65,69)` -> `(61.5,64.5,68.5)` | `0.80` (`7.85`) | `[0.89, 0.98]` | `60,742 B` | `86,364 B` | `28,726 B` | **`175,832 B`** |
| `volcanic-ash` | `volcanic-six-hole.jpg` (`WhatsApp ... 3.54.30 PM`) | `11.0 cm` / `9.09 /m` (`1,504` patches) | `(122,126,130)` -> `(121.5,125.5,129.5)` | `0.78` (`10.34`) | `[0.88, 0.97]` | `60,814 B` | `79,566 B` | `31,774 B` | **`172,154 B`** |
| `eps-white` | `cement-insulated-white.jpg` (`2A6A9937.JPG`) | `12.0 cm` / `8.33 /m` (`264` patches) | `(236,236,233)` -> `(235.5,235.5,232.5)` | `0.28` (`2.64`) | `[0.76, 0.88]` | `5,288 B` | `30,922 B` | `10,842 B` | **`47,052 B`** |
| `xps-blue` | `cement-insulated-jafali.jpg` (`2A6A9942.JPG`) | `12.0 cm` / `8.33 /m` (`304` patches) | `(146,188,210)` -> `(145.5,187.5,209.4)` | `0.34` (`4.76`) | `[0.78, 0.90]` | `11,198 B` | `60,618 B` | `17,324 B` | **`89,140 B`** |
| **Total (15 files)** | — | — | — | — | — | **`217,678 B`** | **`351,504 B`** | **`106,676 B`** | **`675,858 B`** |

Preview verification strips stored under `.kitchen/3d-sources/pbr-previews/`:
- `cement-pbr-strip.png` (`455,137 B`)
- `eps-white-pbr-strip.png` (`260,057 B`)
- `volcanic-ash-pbr-strip.png` (`485,299 B`)
- `volcanic-pbr-strip.png` (`444,020 B`)
- `xps-blue-pbr-strip.png` (`332,517 B`)

---

## 3. Standalone Validation Protocol (All 37 GLBs)

Every `.glb` in `public/models/` passed both build-time verification and independent post-export verification:

1. **Binary & glTF 2.0 Container Audit (Python `struct` + `json`)**:
   - `37 / 37` files exist on disk (`Bad magic: []`, `Missing Draco: []`).
   - Exact `glTF` v2 binary magic header + total byte length match.
   - `KHR_draco_mesh_compression` present in `extensionsUsed` / `extensionsRequired`.
   - Both `TEXCOORD_0` (`UVMap`) and `TEXCOORD_1` (`UVMap_AO`) present on every mesh primitive.
   - Binary `POSITION` accessor min/max bounds satisfy `min_y == 0.0` (`±1e-4 m`) and nominal `(length, height, width)` within `< 5e-4 m`.
2. **Blender 4.3.1 Draco Decode & Mesh Topology Audit (`import_scene.gltf` + `bmesh`)**:
   - Decoded vertices & triangles match `.kitchen/3d-sources/3D_PRODUCT_MANIFEST.json` (`83,232` vertices / `113,252` triangles total across 37 SKUs).
   - `zero_area == 0` (`face.calc_area() < 1e-9`) directly on decoded glTF triangles for all 37 SKUs.
   - `non_manifold == 0` after welding split UV/hard-edge seam vertices within 14-bit Draco quantization tolerance (`dist = 1e-4 m`) — proving watertight closed manifold shells.
   - All insulated SKUs (`A03`, `A04`, `B03`, `B04`, `B06`, `B07`) export separate `ConcreteBody` and `InsulationCore` scene nodes with calibrated material slot names (`cement`/`volcanic` + `eps-white`/`xps-blue`).

---

## 4. Complete 37-SKU GLB Metrics Table

| Family | Slug | Kind | Materials | Nodes | Nominal (m) | Measured Bounds (m) | `min_y` | Verts | Tris | Bytes | Non-Manifold | Zero-Area |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :---: | ---: | ---: | ---: | :---: | :---: |
| `A01` | `cement-hollow-10x20x40` | `3hole` | `cement` | `ConcreteBody` | `0.40×0.20×0.10` | `0.40000×0.20001×0.10001` | `0.0` | 1,146 | 1,544 | `12,280` | `0` | `0` |
| `A01` | `cement-hollow-15x20x40` | `3hole` | `cement` | `ConcreteBody` | `0.40×0.20×0.15` | `0.40000×0.20001×0.15001` | `0.0` | 1,506 | 2,040 | `14,864` | `0` | `0` |
| `A01` | `cement-hollow-20x20x40` ★ | `3hole` | `cement` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 1,450 | 1,944 | `14,964` | `0` | `0` |
| `A01` | `cement-hollow-25x20x40` | `3hole` | `cement` | `ConcreteBody` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 1,458 | 1,944 | `14,740` | `0` | `0` |
| `A01` | `cement-hollow-30x20x40` | `3hole` | `cement` | `ConcreteBody` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 1,440 | 1,944 | `14,564` | `0` | `0` |
| `A02` | `cement-solid-10x20x40` | `solid` | `cement` | `ConcreteBody` | `0.40×0.20×0.10` | `0.40000×0.20001×0.10001` | `0.0` | 514 | 668 | `6,296` | `0` | `0` |
| `A02` | `cement-solid-15x20x40` | `solid` | `cement` | `ConcreteBody` | `0.40×0.20×0.15` | `0.40000×0.20001×0.15001` | `0.0` | 882 | 1,164 | `9,136` | `0` | `0` |
| `A02` | `cement-solid-20x20x40` | `solid` | `cement` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 816 | 1,068 | `8,796` | `0` | `0` |
| `A03` | `cement-insulated-white-20x20x40` | `strip` | `cement`, `eps-white` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 3,232 | 4,516 | `29,716` | `0` | `0` |
| `A03` | `cement-insulated-white-25x20x40` | `strip` | `cement`, `eps-white` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 3,234 | 4,516 | `30,260` | `0` | `0` |
| `A03` | `cement-insulated-white-30x20x40` | `strip` | `cement`, `eps-white` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 3,232 | 4,516 | `30,496` | `0` | `0` |
| `A04` | `cement-insulated-jafali-25x20x40` | `strip` | `cement`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 3,234 | 4,516 | `30,260` | `0` | `0` |
| `A04` | `cement-insulated-jafali-30x20x40` | `strip` | `cement`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 3,232 | 4,516 | `30,492` | `0` | `0` |
| `A05` | `cement-eight-hole-20x20x40` | `8hole` | `cement` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 3,760 | 5,324 | `31,708` | `0` | `0` |
| `A06` | `cement-u-plumbing-20x20x40` | `ublock` | `cement` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 248 | 308 | `3,960` | `0` | `0` |
| `B01` | `volcanic-hollow-10x20x40` | `3hole` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.10` | `0.40000×0.20001×0.10001` | `0.0` | 1,146 | 1,544 | `12,580` | `0` | `0` |
| `B01` | `volcanic-hollow-15x20x40` | `3hole` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.15` | `0.40000×0.20001×0.15001` | `0.0` | 1,074 | 1,448 | `11,784` | `0` | `0` |
| `B01` | `volcanic-hollow-20x20x40` | `3hole` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 1,082 | 1,448 | `11,900` | `0` | `0` |
| `B01` | `volcanic-hollow-25x20x40` | `3hole` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 1,090 | 1,448 | `11,980` | `0` | `0` |
| `B01` | `volcanic-hollow-30x20x40` | `3hole` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 1,072 | 1,448 | `11,812` | `0` | `0` |
| `B02` | `volcanic-solid-10x20x40` | `solid` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.10` | `0.40000×0.20001×0.10001` | `0.0` | 514 | 668 | `6,348` | `0` | `0` |
| `B02` | `volcanic-solid-15x20x40` | `solid` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.15` | `0.40000×0.20001×0.15001` | `0.0` | 450 | 572 | `5,956` | `0` | `0` |
| `B03` | `volcanic-insulated-white-20x20x40` | `strip` | `eps-white`, `volcanic` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 2,864 | 4,020 | `26,828` | `0` | `0` |
| `B03` | `volcanic-insulated-white-25x20x40` | `strip` | `eps-white`, `volcanic` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 2,866 | 4,020 | `27,324` | `0` | `0` |
| `B03` | `volcanic-insulated-white-30x20x40` | `strip` | `eps-white`, `volcanic` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 2,864 | 4,020 | `27,568` | `0` | `0` |
| `B04` | `volcanic-insulated-jafali-20x20x40` | `strip` | `volcanic`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 2,864 | 4,020 | `26,832` | `0` | `0` |
| `B04` | `volcanic-insulated-jafali-25x20x40` | `strip` | `volcanic`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 2,866 | 4,020 | `27,312` | `0` | `0` |
| `B04` | `volcanic-insulated-jafali-30x20x40` | `strip` | `volcanic`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 2,864 | 4,020 | `27,568` | `0` | `0` |
| `B05` | `volcanic-eight-hole-20x20x40` | `8hole` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 3,392 | 4,828 | `28,972` | `0` | `0` |
| `B06` | `volcanic-ribbed-blue-20x20x40` ★ | `sandwich` | `volcanic`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 4,048 | 5,276 | `37,996` | `0` | `0` |
| `B06` | `volcanic-ribbed-blue-25x20x40` | `sandwich` | `volcanic`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 4,048 | 5,276 | `37,888` | `0` | `0` |
| `B06` | `volcanic-ribbed-blue-30x20x40` | `sandwich` | `volcanic`, `xps-blue` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 4,048 | 5,276 | `38,064` | `0` | `0` |
| `B07` | `volcanic-ribbed-white-20x20x40` | `sandwich` | `eps-white`, `volcanic` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 4,048 | 5,276 | `37,996` | `0` | `0` |
| `B07` | `volcanic-ribbed-white-25x20x40` | `sandwich` | `eps-white`, `volcanic` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.25` | `0.40000×0.20001×0.24999` | `0.0` | 4,048 | 5,276 | `37,884` | `0` | `0` |
| `B07` | `volcanic-ribbed-white-30x20x40` | `sandwich` | `eps-white`, `volcanic` | `ConcreteBody`, `InsulationCore` | `0.40×0.20×0.30` | `0.40000×0.20001×0.29999` | `0.0` | 4,048 | 5,276 | `38,056` | `0` | `0` |
| `B08` | `volcanic-u-plumbing-20x20x40` | `ublock` | `volcanic` | `ConcreteBody` | `0.40×0.20×0.20` | `0.40000×0.20001×0.20001` | `0.0` | 248 | 308 | `3,964` | `0` | `0` |
| `C01` | `volcanic-six-hole-15x20x40` ★ | `6hole` | `volcanic-ash` | `ConcreteBody` | `0.40×0.20×0.15` | `0.40000×0.20001×0.15001` | `0.0` | 2,304 | 3,236 | `21,008` | `0` | `0` |
| **TOTAL** | **37 SKUs across 15 Families** | **6 types** | **5 PBR sets** | **1–2 nodes** | — | **All within `±0.01 mm`** | **`0.0`** | **83,232** | **113,252** | **`800,152 B`** | **`0`** | **`0`** |

> ★ Indicates the 3 Benchmark Visual QA archetypes (`97/100` `APPROVED for --all`).

---

## 5. Rendered Verification Evidence (`.kitchen/3d-sources/blender-renders/`)

Cycles OptiX studio proof renders (imported directly from the compressed `.glb` binaries onto the calibrated `#EFECE6` neutral mineral studio sweep):

- `side-by-side-compare.png` (`1,971,806 B`) — Benchmark trio (`A01`, `B06`, `C01`) rendered beside reference factory photography.
- `all-archetypes-proof-sheet.png` (`3,829,385 B`) — 3×3 multi-family proof sheet (`A01`, `A03`, `A05`, `A06`, `B05`, `B06`, `B07`, `B08`, `C01`).
- `size-variants-proof.png` (`2,478,400 B`) — 2×2 size-extreme & remaining-family proof (`A02` 20 cm solid, `B01` 10 cm partition, `A01` 30 cm wide hollow, `B04` 25 cm Jafali blue XPS insulated).
- Individual per-shot PNGs: `A01-benchmark.png`, `B06-benchmark.png`, `C01-benchmark.png`, `proof-*.png` (9 files), `variant-*.png` (4 files).
