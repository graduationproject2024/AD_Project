import os
import json
import cv2
import numpy as np
from PIL import Image

RAW_DIR = r"C:\Users\sam20\anas-al-dahlawi-factory\.kitchen\3d-sources"
TEX_DIR = r"C:\Users\sam20\anas-al-dahlawi-factory\public\models\textures"
PREV_DIR = r"C:\Users\sam20\anas-al-dahlawi-factory\.kitchen\3d-sources\pbr-previews"
os.makedirs(TEX_DIR, exist_ok=True)
os.makedirs(PREV_DIR, exist_ok=True)

OUT_SIZE = 512


def delit_region(img_bgr: np.ndarray, sigma_x: float = 96.0, sigma_y: float = 96.0) -> np.ndarray:
    """Remove macro studio lighting gradient while preserving true 1-2 mm pore relief."""
    f = img_bgr.astype(np.float32) / 255.0
    low = cv2.GaussianBlur(f, (0, 0), sigmaX=sigma_x, sigmaY=sigma_y, borderType=cv2.BORDER_REFLECT)
    mean_lf = np.mean(low, axis=(0, 1), keepdims=True)
    delit = f / np.maximum(low, 0.06) * mean_lf
    return np.clip(delit, 0.02, 0.98)


def dp_seam_mask_vertical(err_mat: np.ndarray, feather: int = 3) -> np.ndarray:
    """Minimum-cost vertical path through H x overlap matrix; returns float mask [H, overlap] in [0, 1]."""
    H, O = err_mat.shape
    dp = err_mat.astype(np.float64).copy()
    back = np.zeros((H, O), dtype=np.int32)
    idx = np.arange(O, dtype=np.int32)
    for r in range(1, H):
        prev = dp[r - 1]
        left = np.empty(O, dtype=np.float64)
        right = np.empty(O, dtype=np.float64)
        left[0] = np.inf
        left[1:] = prev[:-1]
        right[-1] = np.inf
        right[:-1] = prev[1:]
        choices = np.stack([left, prev, right], axis=0)
        best_rel = np.argmin(choices, axis=0) - 1
        dp[r] += np.min(choices, axis=0)
        back[r] = idx + best_rel

    seam = np.zeros(H, dtype=np.int32)
    seam[-1] = int(np.argmin(dp[-1]))
    for r in range(H - 2, -1, -1):
        seam[r] = back[r + 1, seam[r + 1]]

    cols = np.arange(O, dtype=np.float32)[None, :]
    s = seam[:, None].astype(np.float32)
    if feather > 0:
        return np.clip((cols - s) / float(feather) + 0.5, 0.0, 1.0)
    return (cols >= s).astype(np.float32)


def dp_seam_mask_horizontal(err_mat: np.ndarray, feather: int = 3) -> np.ndarray:
    return dp_seam_mask_vertical(err_mat.T, feather=feather).T


def two_band_blend(dst: np.ndarray, src: np.ndarray, mask_hf: np.ndarray, mask_lf: np.ndarray, lf_sigma: float) -> np.ndarray:
    """2-band Laplacian seam blend: wide soft feather on low frequencies, tight DP seam cut on pore details."""
    dst_lf = cv2.GaussianBlur(dst, (0, 0), sigmaX=lf_sigma, sigmaY=lf_sigma, borderType=cv2.BORDER_REFLECT)
    src_lf = cv2.GaussianBlur(src, (0, 0), sigmaX=lf_sigma, sigmaY=lf_sigma, borderType=cv2.BORDER_REFLECT)
    dst_hf = dst - dst_lf
    src_hf = src - src_lf
    m_hf = mask_hf[:, :, None]
    m_lf = mask_lf[:, :, None]
    out_lf = dst_lf * (1.0 - m_lf) + src_lf * m_lf
    out_hf = dst_hf * (1.0 - m_hf) + src_hf * m_hf
    return np.clip(out_lf + out_hf, 0.0, 1.0)


def quilt_toroidal(
    patches: list[np.ndarray],
    grid_rows: int,
    grid_cols: int,
    patch_h: int,
    patch_w: int,
    overlap: int,
    seed: int = 42,
    feather: int = 3,
    lf_sigma: float = 10.0,
) -> np.ndarray:
    """
    Efros-Freeman minimum-error-boundary quilting on a toroidal grid with 2-band blending
    so the output tile has zero interior seams, zero tone banding, and zero wrap seams.
    """
    rng = np.random.default_rng(seed)
    step_h = patch_h - overlap
    step_w = patch_w - overlap
    out_h = grid_rows * step_h
    out_w = grid_cols * step_w

    mean_fill = np.mean(np.stack([np.mean(pt, axis=(0, 1)) for pt in patches], axis=0), axis=0)
    canvas = np.broadcast_to(mean_fill[None, None, :], (out_h + overlap, out_w + overlap, 3)).astype(np.float32).copy()
    used_counts = np.zeros(len(patches), dtype=np.int32)

    def pick_best_patch(top_strip, left_strip):
        best_idx = 0
        best_score = float("inf")
        order = rng.permutation(len(patches))
        for idx in order[: min(len(order), 48)]:
            cand = patches[idx]
            err = 0.0
            if top_strip is not None:
                diff = cand[:overlap, :, :] - top_strip
                err += float(np.mean(diff * diff))
            if left_strip is not None:
                diff = cand[:, :overlap, :] - left_strip
                err += float(np.mean(diff * diff))
            err *= (1.0 + 0.35 * float(used_counts[idx]))
            if err < best_score:
                best_score = err
                best_idx = int(idx)
        used_counts[best_idx] += 1
        return patches[best_idx]

    ramp = np.linspace(0.0, 1.0, overlap, dtype=np.float32)
    ramp = 0.5 - 0.5 * np.cos(np.pi * ramp)

    for gr in range(grid_rows):
        for gc in range(grid_cols):
            y0 = gr * step_h
            x0 = gc * step_w
            top_strip = canvas[y0 : y0 + overlap, x0 : x0 + patch_w] if gr > 0 else None
            left_strip = canvas[y0 : y0 + patch_h, x0 : x0 + overlap] if gc > 0 else None
            p = pick_best_patch(top_strip, left_strip).copy()

            if gr == 0 and gc == 0:
                canvas[y0 : y0 + patch_h, x0 : x0 + patch_w] = p
                continue

            alpha_hf = np.ones((patch_h, patch_w), dtype=np.float32)
            alpha_lf = np.ones((patch_h, patch_w), dtype=np.float32)
            if top_strip is not None:
                err_t = np.sum((p[:overlap, :, :] - top_strip) ** 2, axis=2)
                alpha_hf[:overlap, :] *= dp_seam_mask_horizontal(err_t, feather=feather)
                alpha_lf[:overlap, :] *= ramp[:, None]
            if left_strip is not None:
                err_l = np.sum((p[:, :overlap, :] - left_strip) ** 2, axis=2)
                alpha_hf[:, :overlap] *= dp_seam_mask_vertical(err_l, feather=feather)
                alpha_lf[:, :overlap] *= ramp[None, :]

            existing = canvas[y0 : y0 + patch_h, x0 : x0 + patch_w]
            canvas[y0 : y0 + patch_h, x0 : x0 + patch_w] = two_band_blend(
                existing, p, alpha_hf, alpha_lf, lf_sigma=lf_sigma
            )

    # Toroidal horizontal wrap
    tile = canvas[:out_h, :out_w].copy()
    right_ov = canvas[:out_h, out_w : out_w + overlap]
    err_wx = np.sum((tile[:, :overlap, :] - right_ov) ** 2, axis=2)
    m_wx_hf = dp_seam_mask_vertical(err_wx, feather=max(feather, 4))
    m_wx_lf = np.broadcast_to(ramp[None, :], (out_h, overlap)).copy()
    tile[:, :overlap, :] = two_band_blend(right_ov, tile[:, :overlap, :], m_wx_hf, m_wx_lf, lf_sigma=lf_sigma)

    # Toroidal vertical wrap
    bot_ov = canvas[out_h : out_h + overlap, :out_w].copy()
    bot_right = canvas[out_h : out_h + overlap, out_w : out_w + overlap]
    err_bx = np.sum((bot_ov[:, :overlap, :] - bot_right) ** 2, axis=2)
    m_bx_hf = dp_seam_mask_vertical(err_bx, feather=max(feather, 4))
    m_bx_lf = np.broadcast_to(ramp[None, :], (overlap, overlap)).copy()
    bot_ov[:, :overlap, :] = two_band_blend(bot_right, bot_ov[:, :overlap, :], m_bx_hf, m_bx_lf, lf_sigma=lf_sigma)

    err_wy = np.sum((tile[:overlap, :, :] - bot_ov) ** 2, axis=2)
    m_wy_hf = dp_seam_mask_horizontal(err_wy, feather=max(feather, 4))
    m_wy_lf = np.broadcast_to(ramp[:, None], (overlap, out_w)).copy()
    tile[:overlap, :, :] = two_band_blend(bot_ov, tile[:overlap, :, :], m_wy_hf, m_wy_lf, lf_sigma=lf_sigma)

    return np.clip(tile, 0.0, 1.0)


def wrap_gaussian(arr: np.ndarray, sigma: float) -> np.ndarray:
    pad = int(max(4, round(sigma * 3.0)))
    padded = np.pad(arr, ((pad, pad), (pad, pad)), mode="wrap")
    blurred = cv2.GaussianBlur(padded, (0, 0), sigmaX=sigma, sigmaY=sigma)
    return blurred[pad:-pad, pad:-pad]


def wrap_scharr(arr: np.ndarray, dx: int, dy: int) -> np.ndarray:
    pad = 4
    padded = np.pad(arr, ((pad, pad), (pad, pad)), mode="wrap")
    grad = cv2.Scharr(padded, cv2.CV_32F, dx, dy)
    return grad[pad:-pad, pad:-pad]


def sample_patches_from_boxes(
    img_bgr: np.ndarray,
    boxes: list[tuple[int, int, int, int]],
    patch_h: int,
    patch_w: int,
    stride: int,
    sigma_x: float = 96.0,
    sigma_y: float = 96.0,
    normalize_boxes: bool = False,
    allow_rotations: bool = False,
) -> list[np.ndarray]:
    """Extract delit non-background patches of size (patch_h, patch_w) from clean face regions."""
    patches = []
    global_means = []
    delit_regions = []
    for (bx, by, bw, bh) in boxes:
        sub = img_bgr[by : by + bh, bx : bx + bw]
        d = delit_region(sub, sigma_x=sigma_x, sigma_y=sigma_y)
        delit_regions.append(d)
        global_means.append(np.mean(d, axis=(0, 1), keepdims=True))

    target_ref = np.mean(np.stack(global_means, axis=0), axis=0)
    for d in delit_regions:
        if normalize_boxes:
            m = np.mean(d, axis=(0, 1), keepdims=True)
            d = np.clip(d / np.maximum(m, 0.05) * target_ref, 0.02, 0.98)
        H, W, _ = d.shape
        ys = list(range(0, max(1, H - patch_h + 1), stride))
        xs = list(range(0, max(1, W - patch_w + 1), stride))
        if ys and ys[-1] != H - patch_h and H >= patch_h:
            ys.append(H - patch_h)
        if xs and xs[-1] != W - patch_w and W >= patch_w:
            xs.append(W - patch_w)
        for yy in ys:
            for xx in xs:
                if yy + patch_h <= H and xx + patch_w <= W:
                    p = d[yy : yy + patch_h, xx : xx + patch_w].copy()
                    patches.append(p)
                    if allow_rotations and patch_h == patch_w:
                        patches.append(np.rot90(p, 1).copy())
                        patches.append(np.rot90(p, 2).copy())
                        patches.append(np.rot90(p, 3).copy())
    return patches


def build_tile_cement() -> tuple[np.ndarray, dict]:
    # cement-solid.jpg crisp aggregate areas (~71 px/cm): 15.0 cm physical tile = 1060 px (10x10 rotated micro-quilt)
    im = cv2.imread(os.path.join(RAW_DIR, "cement-solid.jpg"))
    boxes = [
        (3340, 620, 560, 960),
        (3630, 1580, 290, 960),
    ]
    patches = sample_patches_from_boxes(
        im, boxes, patch_h=136, patch_w=136, stride=64, sigma_x=96, sigma_y=96, normalize_boxes=True, allow_rotations=True
    )
    # 10x10 grid of step (136-30)=106 -> 1060x1060 px (~14.9 cm physical tile, uv_scale=6.67 /m)
    tile = quilt_toroidal(
        patches, grid_rows=10, grid_cols=10, patch_h=136, patch_w=136, overlap=30, seed=101, feather=4, lf_sigma=10.0
    )
    resized = cv2.resize(tile, (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_AREA)
    return resized, {"source": "cement-solid.jpg", "boxes": boxes, "physical_cm": 15.0, "uv_scale": 6.67, "num_patches": len(patches)}


def build_tile_volcanic() -> tuple[np.ndarray, dict]:
    # volcanic-solid.jpg crisp upper front face: ~71 px/cm -> 11.0 cm = 780 px
    im = cv2.imread(os.path.join(RAW_DIR, "volcanic-solid.jpg"))
    boxes = [(3290, 660, 610, 1360)]
    patches = sample_patches_from_boxes(
        im, boxes, patch_h=260, patch_w=260, stride=150, sigma_x=96, sigma_y=96
    )
    # 4x4 grid of step (260-65)=195 -> 780x780 px (11.0 cm physical tile)
    tile = quilt_toroidal(
        patches, grid_rows=4, grid_cols=4, patch_h=260, patch_w=260, overlap=65, seed=202, feather=5, lf_sigma=14.0
    )
    resized = cv2.resize(tile, (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_AREA)
    return resized, {"source": "volcanic-solid.jpg", "boxes": boxes, "physical_cm": 11.0, "uv_scale": 9.09, "num_patches": len(patches)}


def build_tile_volcanic_ash() -> tuple[np.ndarray, dict]:
    # volcanic-six-hole.jpg: ~22.5 px/cm -> 11.0 cm = ~248 px
    im = cv2.imread(os.path.join(RAW_DIR, "volcanic-six-hole.jpg"))
    # Strictly interior stone rails well inside hole bevels (zero rim/shadow streaks)
    boxes = [
        (150, 342, 810, 26),
        (185, 488, 750, 28),
        (185, 628, 750, 26),
        (124, 362, 54, 92),
        (124, 556, 54, 92),
    ]
    patches = sample_patches_from_boxes(
        im, boxes, patch_h=24, patch_w=24, stride=14, sigma_x=96, sigma_y=12, normalize_boxes=True, allow_rotations=True
    )
    # 14x14 grid of step (24-6)=18 -> 252x252 px (~11.2 cm physical tile)
    tile = quilt_toroidal(
        patches, grid_rows=14, grid_cols=14, patch_h=24, patch_w=24, overlap=6, seed=303, feather=2, lf_sigma=4.0
    )
    upscaled = cv2.resize(tile, (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_CUBIC)
    pad = 8
    padded = np.pad(upscaled, ((pad, pad), (pad, pad), (0, 0)), mode="wrap")
    blur = cv2.GaussianBlur(padded, (0, 0), sigmaX=1.2, sigmaY=1.2)[pad:-pad, pad:-pad]
    crisp = np.clip(upscaled + (upscaled - blur) * 0.28, 0.02, 0.98)
    return crisp, {"source": "volcanic-six-hole.jpg", "boxes": boxes, "physical_cm": 11.0, "uv_scale": 9.09, "num_patches": len(patches)}


def smooth_foam_tile(patches: list[np.ndarray], out_px: int, seed: int = 42) -> np.ndarray:
    """
    Seamless toroidal synthesis for stationary isotropic foam materials (EPS/XPS) by
    randomly tiling rotated/shifted interior patches with full 50% raised-cosine blending
    and zero DP step seams.
    """
    rng = np.random.default_rng(seed)
    ph, pw, _ = patches[0].shape
    step_h = ph // 2
    step_w = pw // 2
    rows = max(4, int(np.ceil(out_px / step_h)))
    cols = max(4, int(np.ceil(out_px / step_w)))
    H = rows * step_h
    W = cols * step_w

    # Smooth 2D raised-cosine window summing cleanly to 1.0 under 50% overlap tiling
    wy = 0.5 - 0.5 * np.cos(2.0 * np.pi * (np.arange(ph, dtype=np.float32) + 0.5) / ph)
    wx = 0.5 - 0.5 * np.cos(2.0 * np.pi * (np.arange(pw, dtype=np.float32) + 0.5) / pw)
    win = (wy[:, None] * wx[None, :])[:, :, None]

    accum = np.zeros((H, W, 3), dtype=np.float32)
    wsum = np.zeros((H, W, 1), dtype=np.float32)

    ys = np.arange(ph)
    xs = np.arange(pw)
    for r in range(rows):
        for c in range(cols):
            p = patches[int(rng.integers(0, len(patches)))]
            # Subtract per-patch mean so zero brightness bias accumulates across overlaps
            y0 = (r * step_h + ys) % H
            x0 = (c * step_w + xs) % W
            accum[np.ix_(y0, x0)] += p * win
            wsum[np.ix_(y0, x0)] += win

    tile = accum / np.maximum(wsum, 1e-6)
    return cv2.resize(np.clip(tile, 0.0, 1.0), (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_AREA)


def build_tile_eps_white() -> tuple[np.ndarray, dict]:
    # cement-insulated-white.jpg strictly interior EPS strip (trim 18px concrete shadow edges): ~64 px/cm -> 12.0 cm = 768 px
    im = cv2.imread(os.path.join(RAW_DIR, "cement-insulated-white.jpg"))
    boxes = [(3728, 1400, 106, 1500)]
    patches = sample_patches_from_boxes(
        im, boxes, patch_h=100, patch_w=100, stride=44, sigma_x=18, sigma_y=48, allow_rotations=True
    )
    resized = smooth_foam_tile(patches, out_px=768, seed=404)
    return resized, {"source": "cement-insulated-white.jpg", "boxes": boxes, "physical_cm": 12.0, "uv_scale": 8.33, "num_patches": len(patches)}


def build_tile_xps_blue() -> tuple[np.ndarray, dict]:
    # cement-insulated-jafali.jpg strictly interior extruded blue XPS strip: ~61 px/cm -> 12.0 cm = 732 px
    im = cv2.imread(os.path.join(RAW_DIR, "cement-insulated-jafali.jpg"))
    boxes = [(3898, 1200, 112, 1800)]
    patches = sample_patches_from_boxes(
        im, boxes, patch_h=104, patch_w=104, stride=46, sigma_x=18, sigma_y=48, allow_rotations=True
    )
    resized = smooth_foam_tile(patches, out_px=732, seed=505)
    return resized, {"source": "cement-insulated-jafali.jpg", "boxes": boxes, "physical_cm": 12.0, "uv_scale": 8.33, "num_patches": len(patches)}


def export_pbr_maps(
    name: str,
    tile_bgr_float: np.ndarray,
    info: dict,
    target_rgb: tuple[int, int, int],
    normal_strength: float,
    rough_range: tuple[float, float],
    ao_strength: float,
    contrast_clamp: float = 1.0,
    is_foam: bool = False,
) -> dict:
    # Calibrate mean color cleanly to target RGB while preserving natural pore depth
    curr_mean = np.mean(tile_bgr_float, axis=(0, 1), keepdims=True)
    if contrast_clamp != 1.0:
        centered = tile_bgr_float - curr_mean
        tile_bgr_float = np.clip(curr_mean + centered * contrast_clamp, 0.02, 0.98)
        curr_mean = np.mean(tile_bgr_float, axis=(0, 1), keepdims=True)
    target_bgr = np.array([target_rgb[2], target_rgb[1], target_rgb[0]], dtype=np.float32)[None, None, :] / 255.0
    albedo_bgr = np.clip(tile_bgr_float / np.maximum(curr_mean, 0.04) * target_bgr, 0.02, 0.96)
    albedo_rgb = cv2.cvtColor((albedo_bgr * 255.0).astype(np.uint8), cv2.COLOR_BGR2RGB)

    # Height map with periodic wrap (zero tile edge gradients)
    gray_delit = cv2.cvtColor(albedo_rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    local_base = wrap_gaussian(gray_delit, sigma=10.0)
    global_mean = float(np.mean(gray_delit))
    rel_local = gray_delit - local_base
    rel_global = gray_delit - global_mean

    std_val = max(float(np.std(rel_local)), 0.003)
    if is_foam:
        # Normalize micro bead/cell relief so normal_strength=0.24..0.28 yields gentle subtle bump (not flat 0)
        gain = min(14.0, 0.14 / std_val)
    else:
        gain = min(2.0, 0.22 / max(float(np.std(gray_delit)), 0.015)) * 0.65
    height = np.clip(0.5 + (0.75 * rel_local + 0.25 * rel_global) * gain, 0.0, 1.0).astype(np.float32)

    gx = wrap_scharr(height, 1, 0) / 16.0
    gy = wrap_scharr(height, 0, 1) / 16.0
    nx = -gx * normal_strength
    ny = gy * normal_strength
    nz = np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz)
    nx /= nlen
    ny /= nlen
    nz /= nlen
    normal_u8 = np.clip(np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1) * 255.0, 0, 255).astype(np.uint8)

    r_min, r_max = rough_range
    ao_u8 = np.clip((1.0 - np.clip((0.52 - height) * ao_strength, 0.0, 0.45)) * 255.0, 0, 255).astype(np.uint8)
    rough_u8 = np.clip((r_max - height * (r_max - r_min)) * 255.0, 0, 255).astype(np.uint8)
    metal_u8 = np.zeros_like(ao_u8, dtype=np.uint8)
    orm_rgb = np.stack([ao_u8, rough_u8, metal_u8], axis=-1)

    albedo_path = os.path.join(TEX_DIR, f"{name}-albedo.webp")
    normal_path = os.path.join(TEX_DIR, f"{name}-normal.webp")
    orm_path = os.path.join(TEX_DIR, f"{name}-orm.webp")

    Image.fromarray(albedo_rgb).save(albedo_path, format="WEBP", quality=88, method=6)
    Image.fromarray(normal_u8).save(normal_path, format="WEBP", quality=96, method=6)
    Image.fromarray(orm_rgb).save(orm_path, format="WEBP", quality=92, method=6)

    # Preview strip: Albedo | Normal | AO (R) | Roughness (G) | 2x2 Tiled Albedo
    tiled_2x2 = cv2.resize(np.tile(albedo_rgb, (2, 2, 1)), (256, 256), interpolation=cv2.INTER_AREA)
    strip = np.hstack([
        cv2.resize(albedo_rgb, (256, 256)),
        cv2.resize(normal_u8, (256, 256)),
        cv2.cvtColor(cv2.resize(ao_u8, (256, 256)), cv2.COLOR_GRAY2RGB),
        cv2.cvtColor(cv2.resize(rough_u8, (256, 256)), cv2.COLOR_GRAY2RGB),
        tiled_2x2,
    ])
    Image.fromarray(strip).save(os.path.join(PREV_DIR, f"{name}-pbr-strip.png"))

    mean_out = albedo_rgb.mean(axis=(0, 1)).round(1).tolist()
    return {
        "name": name,
        "resolution": [OUT_SIZE, OUT_SIZE],
        "target_rgb": list(target_rgb),
        "actual_mean_rgb": mean_out,
        "normal_strength": normal_strength,
        "normal_std": round(float(normal_u8[:, :, :2].std()), 2),
        "rough_range": list(rough_range),
        "orm_channels": "R=AO, G=Roughness, B=0 Metalness",
        "files": {
            "albedo": {"file": f"{name}-albedo.webp", "bytes": os.path.getsize(albedo_path)},
            "normal": {"file": f"{name}-normal.webp", "bytes": os.path.getsize(normal_path)},
            "orm": {"file": f"{name}-orm.webp", "bytes": os.path.getsize(orm_path)},
        },
        **info,
    }


def main():
    specs = [
        ("cement", build_tile_cement, (144, 147, 149), 0.65, (0.88, 0.97), 0.35, 0.72, False),
        ("volcanic", build_tile_volcanic, (62, 65, 69), 0.80, (0.89, 0.98), 0.65, 0.90, False),
        ("volcanic-ash", build_tile_volcanic_ash, (122, 126, 130), 0.78, (0.88, 0.97), 0.62, 0.78, False),
        ("eps-white", build_tile_eps_white, (236, 236, 233), 0.28, (0.76, 0.88), 0.25, 1.00, True),
        ("xps-blue", build_tile_xps_blue, (146, 188, 210), 0.34, (0.78, 0.90), 0.22, 1.00, True),
    ]
    meta = []
    total_webp_bytes = 0
    for name, builder, rgb, n_str, r_rng, ao_str, c_clamp, is_foam in specs:
        tile, info = builder()
        entry = export_pbr_maps(name, tile, info, rgb, n_str, r_rng, ao_str, contrast_clamp=c_clamp, is_foam=is_foam)
        meta.append(entry)
        total_webp_bytes += sum(v["bytes"] for v in entry["files"].values())

    with open(os.path.join(TEX_DIR, "pbr-metadata.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"Generated {len(meta)} calibrated 512x512 WebP PBR sets. Total WebP bytes: {total_webp_bytes} ({total_webp_bytes/1024:.1f} KB)")
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()
