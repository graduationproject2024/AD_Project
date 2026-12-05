import os, json
import cv2
import numpy as np
from PIL import Image

raw_dir = r'C:\Users\sam20\anas-al-dahlawi-factory\.kitchen\3d-sources'
tex_dir = r'C:\Users\sam20\anas-al-dahlawi-factory\public\models\textures'
prev_dir = r'C:\Users\sam20\anas-al-dahlawi-factory\.kitchen\3d-sources\pbr-previews'
os.makedirs(tex_dir, exist_ok=True)
os.makedirs(prev_dir, exist_ok=True)

def find_flat_face_patch(img_bgr, target_w=512, target_h=512, mode='cement', margin=96):
    H, W, _ = img_bgr.shape
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
    best_score = -1e9
    best_crop = None
    best_box = (0, 0, target_w, target_h)
    step = 48
    total_w = target_w + margin
    total_h = target_h + margin
    for y in range(int(H * 0.25), H - total_h - int(H * 0.12), step):
        for x in range(int(W * 0.15), W - total_w - int(W * 0.15), step):
            pg = gray[y:y+total_h, x:x+total_w]
            ph = hsv[y:y+total_h, x:x+total_w]
            if mode in ('cement', 'volcanic') and (float((pg > 230).mean()) > 0.004 or float((pg < 18).mean()) > 0.01):
                continue
            q_means = [
                pg[:total_h//2, :total_w//2].mean(),
                pg[:total_h//2, total_w//2:].mean(),
                pg[total_h//2:, :total_w//2].mean(),
                pg[total_h//2:, total_w//2:].mean(),
            ]
            quad_spread = max(q_means) - min(q_means)
            if mode in ('cement', 'volcanic') and quad_spread > 8:
                continue
            mean_g = float(pg.mean())
            std_g = float(pg.std())
            if mode == 'cement':
                if not (95 <= mean_g <= 170): continue
                score = 40 - quad_spread * 1.8 - abs(std_g - 18) * 0.6
            elif mode == 'volcanic':
                if not (45 <= mean_g <= 115): continue
                score = 40 - quad_spread * 1.8 - abs(std_g - 24) * 0.5
            elif mode == 'eps_white':
                if float((pg < 185).mean()) > 0.02 or float((pg > 252).mean()) > 0.25: continue
                score = 50 - std_g * 0.5 - abs(mean_g - 225) * 0.4
            elif mode == 'xps_blue':
                sat = float(ph[:, :, 1].mean())
                hue = float(ph[:, :, 0].mean())
                if sat < 55 or not (85 <= hue <= 115): continue
                score = sat * 1.5 - std_g * 0.8 - float((ph[:, :, 1] < 35).mean()) * 200
            else:
                score = 0
            if score > best_score:
                best_score = score
                best_crop = img_bgr[y:y+target_h, x:x+target_w]
                best_box = (x, y, target_w, target_h)
    return best_crop, best_box, best_score

def extract_margin_seamless(img_bgr, box, target_rgb, out_size=1024):
    """Wrap-blend a generous margin beyond the tile edges so there are ZERO interior seams and ZERO wrap seams."""
    x, y, w, h = box
    margin = min(160, w // 4)
    H, W, _ = img_bgr.shape
    x0 = max(0, min(W - (w + margin), x))
    y0 = max(0, min(H - (h + margin), y))
    patch = img_bgr[y0:y0+h+margin, x0:x0+w+margin].astype(np.float32) / 255.0

    # Smooth macro lighting variation while preserving authentic stone aggregate micro-tone
    low_freq = cv2.GaussianBlur(patch, (0, 0), sigmaX=48, sigmaY=48)
    mean_lf = np.mean(low_freq, axis=(0, 1), keepdims=True)
    delit = np.clip(patch / np.maximum(low_freq, 0.08) * mean_lf, 0.0, 1.0)
    curr_mean = np.mean(delit, axis=(0, 1), keepdims=True)
    target_bgr = np.array([target_rgb[2], target_rgb[1], target_rgb[0]], dtype=np.float32)[None, None, :] / 255.0
    delit = np.clip(delit / np.maximum(curr_mean, 0.05) * target_bgr, 0.03, 0.96)

    # Wrap right margin [w:w+margin] into left [0:margin]
    tile = delit[:h, :w].copy()
    wx = np.linspace(0.0, 1.0, margin, dtype=np.float32)[None, :, None]
    wx = 0.5 - 0.5 * np.cos(np.pi * wx)
    tile[:, :margin] = delit[:h, w:w+margin] * (1.0 - wx) + tile[:, :margin] * wx

    # Wrap bottom margin [h:h+margin] (similarly blended horizontally) into top [0:margin]
    bot_strip = delit[h:h+margin, :w].copy()
    bot_strip[:, :margin] = delit[h:h+margin, w:w+margin] * (1.0 - wx) + bot_strip[:, :margin] * wx
    wy = np.linspace(0.0, 1.0, margin, dtype=np.float32)[:, None, None]
    wy = 0.5 - 0.5 * np.cos(np.pi * wy)
    tile[:margin, :] = bot_strip * (1.0 - wy) + tile[:margin, :] * wy

    return cv2.resize(tile, (out_size, out_size), interpolation=cv2.INTER_CUBIC).astype(np.float32)

def generate_pbr_set(name, src_file, patch_size, mode, target_rgb, normal_strength, rough_range, ao_strength):
    im_bgr = cv2.imread(os.path.join(raw_dir, src_file))
    margin = min(112, patch_size[0] // 4)
    crop, box, score = find_flat_face_patch(im_bgr, patch_size[0], patch_size[1], mode=mode, margin=margin)
    if crop is None:
        raise RuntimeError(f'Failed to find {mode} patch in {src_file}')

    albedo = np.clip(extract_margin_seamless(im_bgr, box, target_rgb, out_size=1024), 0.02, 0.96).astype(np.float32)

    gray_delit = cv2.cvtColor((albedo * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    local_base = cv2.GaussianBlur(gray_delit, (0, 0), sigmaX=12, sigmaY=12)
    height = np.clip(0.5 + (gray_delit - local_base) * 1.45, 0.0, 1.0).astype(np.float32)

    gx = cv2.Scharr(height, cv2.CV_32F, 1, 0) / 16.0
    gy = cv2.Scharr(height, cv2.CV_32F, 0, 1) / 16.0
    nx = -gx * normal_strength
    ny = gy * normal_strength
    nz = np.ones_like(height)
    norm_len = np.sqrt(nx*nx + ny*ny + nz*nz)
    nx /= norm_len; ny /= norm_len; nz /= norm_len
    normal_u8 = np.clip(np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, nz * 0.5 + 0.5], axis=-1) * 255.0, 0, 255).astype(np.uint8)

    r_min, r_max = rough_range
    rough_u8 = np.clip((r_max - height * (r_max - r_min)) * 255.0, 0, 255).astype(np.uint8)
    ao_u8 = np.clip((1.0 - np.clip((0.55 - height) * ao_strength, 0.0, 0.58)) * 255.0, 0, 255).astype(np.uint8)
    albedo_rgb = cv2.cvtColor(np.clip(albedo * 255.0, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)

    Image.fromarray(albedo_rgb).save(os.path.join(tex_dir, f'{name}-albedo.webp'), quality=90)
    Image.fromarray(normal_u8).save(os.path.join(tex_dir, f'{name}-normal.png'))
    Image.fromarray(rough_u8).save(os.path.join(tex_dir, f'{name}-roughness.png'))
    Image.fromarray(ao_u8).save(os.path.join(tex_dir, f'{name}-ao.png'))

    strip = np.hstack([
        cv2.resize(albedo_rgb, (256, 256)),
        cv2.resize(normal_u8, (256, 256)),
        cv2.cvtColor(cv2.resize(rough_u8, (256, 256)), cv2.COLOR_GRAY2RGB),
        cv2.cvtColor(cv2.resize(ao_u8, (256, 256)), cv2.COLOR_GRAY2RGB),
    ])
    Image.fromarray(strip).save(os.path.join(prev_dir, f'{name}-pbr-strip.png'))
    return {'name': name, 'source': src_file, 'crop_box': box, 'score': round(score, 2)}

meta = [
    generate_pbr_set('cement', 'cement-solid.jpg', (512, 512), 'cement', (150, 150, 148), normal_strength=1.55, rough_range=(0.86, 0.98), ao_strength=0.72),
    generate_pbr_set('volcanic', 'volcanic-solid.jpg', (512, 512), 'volcanic', (72, 74, 78), normal_strength=1.95, rough_range=(0.88, 0.99), ao_strength=0.85),
    generate_pbr_set('eps-white', 'cement-insulated-white.jpg', (220, 220), 'eps_white', (236, 236, 233), normal_strength=0.85, rough_range=(0.74, 0.88), ao_strength=0.45),
    generate_pbr_set('xps-blue', 'cement-insulated-jafali.jpg', (200, 200), 'xps_blue', (154, 194, 213), normal_strength=0.70, rough_range=(0.78, 0.92), ao_strength=0.35),
]
with open(os.path.join(tex_dir, 'pbr-metadata.json'), 'w', encoding='utf-8') as f:
    json.dump(meta, f, indent=2)
print(json.dumps(meta, indent=2))
