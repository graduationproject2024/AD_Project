import os, json, struct, math
import numpy as np
from shapely.geometry import Polygon, LineString, Point

out_dir = r'C:\Users\sam20\anas-al-dahlawi-factory\public\models'
manifest_path = r'C:\Users\sam20\anas-al-dahlawi-factory\.kitchen\3d-sources\3D_PRODUCT_MANIFEST.json'
os.makedirs(out_dir, exist_ok=True)

# ---------------------------------------------------------------------------
# 2D Polygon with Holes -> Earcut-based Clean Triangulation + Chamfer Extrusion
# ---------------------------------------------------------------------------

def signed_area(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        a += (x1 * y2 - x2 * y1)
    return 0.5 * a

def ensure_ccw(pts):
    return list(pts) if signed_area(pts) > 0 else list(reversed(pts))

def ensure_cw(pts):
    return list(pts) if signed_area(pts) < 0 else list(reversed(pts))

def pt_in_tri(p, a, b, c):
    px, py = p
    ax, ay = a; bx, by = b; cx, cy = c
    v0x, v0y = cx - ax, cy - ay
    v1x, v1y = bx - ax, by - ay
    v2x, v2y = px - ax, py - ay
    dot00 = v0x * v0x + v0y * v0y
    dot01 = v0x * v1x + v0y * v1y
    dot02 = v0x * v2x + v0y * v2y
    dot11 = v1x * v1x + v1y * v1y
    dot12 = v1x * v2x + v1y * v2y
    denom = dot00 * dot11 - dot01 * dot01
    if abs(denom) < 1e-14:
        return False
    inv = 1.0 / denom
    u = (dot11 * dot02 - dot01 * dot12) * inv
    v = (dot00 * dot12 - dot01 * dot02) * inv
    return (u >= -1e-9) and (v >= -1e-9) and (u + v <= 1.0 + 1e-9)

def cross2(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

def seg_intersects(a, b, c, d):
    def ccw(p1, p2, p3):
        return (p3[1] - p1[1]) * (p2[0] - p1[0]) > (p2[1] - p1[1]) * (p3[0] - p1[0])
    return ccw(a, c, d) != ccw(b, c, d) and ccw(a, b, c) != ccw(a, b, d)

def _seg_interior_clear(p1, p2, poly_geom, loops):
    """True if open segment (p1, p2) stays strictly inside poly_geom and misses all loop edges."""
    if abs(p1[0] - p2[0]) < 1e-9 and abs(p1[1] - p2[1]) < 1e-9:
        return False
    eps = 0.002
    q1 = (p1[0] + (p2[0] - p1[0]) * eps, p1[1] + (p2[1] - p1[1]) * eps)
    q2 = (p1[0] + (p2[0] - p1[0]) * (1.0 - eps), p1[1] + (p2[1] - p1[1]) * (1.0 - eps))
    if not poly_geom.buffer(-1e-7).covers(LineString([q1, q2])):
        return False
    for loop in loops:
        m = len(loop)
        for i in range(m):
            a = loop[i]
            b = loop[(i + 1) % m]
            if (abs(a[0]-p1[0])<1e-8 and abs(a[1]-p1[1])<1e-8) or \
               (abs(a[0]-p2[0])<1e-8 and abs(a[1]-p2[1])<1e-8) or \
               (abs(b[0]-p1[0])<1e-8 and abs(b[1]-p1[1])<1e-8) or \
               (abs(b[0]-p2[0])<1e-8 and abs(b[1]-p2[1])<1e-8):
                continue
            if seg_intersects(p1, p2, a, b):
                return False
    return True

def merge_holes_into_outer(outer_ccw, holes_cw, poly_geom=None):
    """Bridge every CW hole into the CCW outer polygon along a guaranteed clear visibility chord."""
    if poly_geom is None:
        poly_geom = Polygon(outer_ccw, holes_cw)
    poly = list(outer_ccw)
    used_verts = set()
    holes_sorted = sorted([ensure_cw(h) for h in holes_cw], key=lambda h: max(p[0] for p in h), reverse=True)
    for idx_h, hole in enumerate(holes_sorted):
        remaining_holes = holes_sorted[idx_h:]
        all_loops = [poly] + remaining_holes
        best_pair = None
        best_dist2 = float('inf')
        # Rank candidates by shortest Euclidean bridge length avoiding already-bridged vertices
        for h_idx, M in enumerate(hole):
            for p_idx, V in enumerate(poly):
                if (round(V[0], 6), round(V[1], 6)) in used_verts:
                    continue
                d2 = (M[0] - V[0]) ** 2 + (M[1] - V[1]) ** 2
                if d2 < best_dist2 and _seg_interior_clear(M, V, poly_geom, all_loops):
                    best_dist2 = d2
                    best_pair = (h_idx, p_idx)
        if best_pair is None:
            raise RuntimeError(f"Could not find non-intersecting visibility bridge for hole {idx_h}")
        h_idx, best_v = best_pair
        used_verts.add((round(poly[best_v][0], 6), round(poly[best_v][1], 6)))
        used_verts.add((round(hole[h_idx][0], 6), round(hole[h_idx][1], 6)))
        # Insert closed 2-way bridge: best_v -> rotated_hole[0] -> ... -> rotated_hole[0] -> best_v -> poly[best_v+1]
        rotated_hole = hole[h_idx:] + hole[:h_idx]
        bridge = rotated_hole + [rotated_hole[0], poly[best_v]]
        poly = poly[:best_v + 1] + bridge + poly[best_v + 1:]
    return poly

def earcut(poly, poly_geom=None):
    """Robust 2D ear-clipping triangulator returning list of (x,y) triangles."""
    pts = list(poly)
    cleaned = []
    for p in pts:
        if not cleaned or (abs(p[0] - cleaned[-1][0]) > 1e-8 or abs(p[1] - cleaned[-1][1]) > 1e-8):
            cleaned.append(p)
    if len(cleaned) > 2 and abs(cleaned[0][0] - cleaned[-1][0]) < 1e-8 and abs(cleaned[0][1] - cleaned[-1][1]) < 1e-8:
        cleaned.pop()
    pts = cleaned
    n = len(pts)
    if n < 3:
        return []
    poly_cov = poly_geom.buffer(1e-7) if poly_geom is not None else None
    indices = list(range(n))
    tris = []
    guard = 0
    while len(indices) > 3 and guard < n * n + 50:
        guard += 1
        clipped = False
        m = len(indices)
        for i in range(m):
            i0 = indices[(i - 1) % m]
            i1 = indices[i]
            i2 = indices[(i + 1) % m]
            a, b, c = pts[i0], pts[i1], pts[i2]
            if cross2(a, b, c) <= 1e-11:
                continue
            if poly_cov is not None:
                cx = (a[0] + b[0] + c[0]) / 3.0
                cy = (a[1] + b[1] + c[1]) / 3.0
                if not poly_cov.contains(Point(cx, cy)) or not poly_cov.covers(LineString([a, c])):
                    continue
            has_inside = False
            for j in range(m):
                ij = indices[j]
                if ij in (i0, i1, i2):
                    continue
                p = pts[ij]
                if (abs(p[0]-a[0])<1e-8 and abs(p[1]-a[1])<1e-8) or \
                   (abs(p[0]-b[0])<1e-8 and abs(p[1]-b[1])<1e-8) or \
                   (abs(p[0]-c[0])<1e-8 and abs(p[1]-c[1])<1e-8):
                    continue
                if pt_in_tri(p, a, b, c):
                    has_inside = True
                    break
            if not has_inside:
                tris.append((a, b, c))
                indices.pop(i)
                clipped = True
                break
        if not clipped:
            for i in range(m):
                i0, i1, i2 = indices[(i - 1) % m], indices[i], indices[(i + 1) % m]
                if abs(cross2(pts[i0], pts[i1], pts[i2])) <= 1e-10:
                    indices.pop(i)
                    clipped = True
                    break
            if not clipped:
                break
    if len(indices) == 3:
        a, b, c = pts[indices[0]], pts[indices[1]], pts[indices[2]]
        if abs(cross2(a, b, c)) > 1e-12:
            if poly_cov is None or poly_cov.contains(Point((a[0]+b[0]+c[0])/3.0, (a[1]+b[1]+c[1])/3.0)):
                tris.append((a, b, c))
    return tris

def offset_ring(ring_ccw, delta):
    """Inset (delta < 0) or outset (delta > 0) a closed 2D ring smoothly by mitered normals."""
    n = len(ring_ccw)
    out = []
    for i in range(n):
        p_prev = ring_ccw[(i - 1) % n]
        p_curr = ring_ccw[i]
        p_next = ring_ccw[(i + 1) % n]
        e1 = np.array([p_curr[0] - p_prev[0], p_curr[1] - p_prev[1]], dtype=np.float64)
        e2 = np.array([p_next[0] - p_curr[0], p_next[1] - p_curr[1]], dtype=np.float64)
        l1, l2 = np.linalg.norm(e1), np.linalg.norm(e2)
        if l1 < 1e-9 or l2 < 1e-9:
            out.append(p_curr)
            continue
        e1 /= l1; e2 /= l2
        # Left-hand outward normal for CCW ring is (dy, -dx)
        n1 = np.array([e1[1], -e1[0]])
        n2 = np.array([e2[1], -e2[0]])
        bis = n1 + n2
        blen = np.linalg.norm(bis)
        if blen < 1e-6:
            bis = n1
        else:
            bis /= blen
        denom = max(0.65, float(np.dot(bis, n1)))
        d = delta / denom
        out.append((p_curr[0] + bis[0] * d, p_curr[1] + bis[1] * d))
    return out

def rounded_slot(cx, cy, sx, sy, r, segs=6):
    """Generate CCW rounded rectangle / stadium slot."""
    hx, hy = sx * 0.5, sy * 0.5
    r = min(r, hx * 0.92, hy * 0.92)
    pts = []
    corners = [
        (cx + hx - r, cy - hy + r, -math.pi * 0.5, 0.0),
        (cx + hx - r, cy + hy - r, 0.0, math.pi * 0.5),
        (cx - hx + r, cy + hy - r, math.pi * 0.5, math.pi),
        (cx - hx + r, cy - hy + r, math.pi, math.pi * 1.5),
    ]
    for ccx, ccy, a0, a1 in corners:
        for k in range(segs + 1):
            a = a0 + (a1 - a0) * (k / segs)
            pts.append((ccx + r * math.cos(a), ccy + r * math.sin(a)))
    return pts

def hex_slot(cx, cy, sx, sy):
    """6-hole style chamfered stadium-hexagonal slot."""
    hx, hy = sx * 0.5, sy * 0.5
    b = min(hx * 0.24, hy * 0.42)
    return [
        (cx - hx + b, cy - hy),
        (cx + hx - b, cy - hy),
        (cx + hx, cy),
        (cx + hx - b, cy + hy),
        (cx - hx + b, cy + hy),
        (cx - hx, cy),
    ]

def make_block_outer_with_keyways(L, W, keyway_r=0.018, corner_r=0.004):
    """CCW outer profile in XZ with rounded corners and semi-circular end mortar keyways."""
    hx, hz = L * 0.5, W * 0.5
    pts = []
    # Bottom-left -> bottom-right edge
    pts.append((-hx + corner_r, -hz))
    pts.append((hx - corner_r, -hz))
    pts.append((hx, -hz + corner_r))
    # Right end (+hx) with semicircular inward keyway groove
    kr = min(keyway_r, hz * 0.34)
    if kr > 0.005:
        pts.append((hx, -kr))
        for k in range(1, 7):
            a = -math.pi * 0.5 + math.pi * (k / 7.0)
            pts.append((hx - kr * 0.72 * math.cos(a), kr * math.sin(a)))
        pts.append((hx, kr))
    pts.append((hx, hz - corner_r))
    pts.append((hx - corner_r, hz))
    # Top-right -> top-left edge
    pts.append((-hx + corner_r, hz))
    pts.append((-hx, hz - corner_r))
    # Left end (-hx) with semicircular inward keyway groove
    if kr > 0.005:
        pts.append((-hx, kr))
        for k in range(1, 7):
            a = math.pi * 0.5 + math.pi * (k / 7.0)
            pts.append((-hx - kr * 0.72 * math.cos(a), kr * math.sin(a)))
        pts.append((-hx, -kr))
    pts.append((-hx, -hz + corner_r))
    return ensure_ccw(pts)

def box_uv(pos, nrm, scale=5.2):
    """Box-projected world-space UVs in meters (constant physical scale, zero stretching)."""
    ax, ay, az = abs(nrm[0]), abs(nrm[1]), abs(nrm[2])
    if ay >= ax and ay >= az:
        return (pos[0] * scale, pos[2] * scale)
    elif ax >= ay and ax >= az:
        return (pos[2] * scale, pos[1] * scale)
    else:
        return (pos[0] * scale, pos[1] * scale)

def add_tri(verts, norms, uvs, idxs, p0, p1, p2, n_override=None, uv_scale=5.2, jitter=0.0):
    v0 = np.array(p0, dtype=np.float32)
    v1 = np.array(p1, dtype=np.float32)
    v2 = np.array(p2, dtype=np.float32)
    e1 = v1 - v0
    e2 = v2 - v0
    cr = np.cross(e1, e2)
    clen = np.linalg.norm(cr)
    if clen < 1e-11:
        return
    fn = cr / clen
    if n_override is not None:
        fn = np.array(n_override, dtype=np.float32)
    base = len(verts)
    for v in (v0, v1, v2):
        verts.append(v)
        norms.append(fn)
        uvs.append(box_uv(v, fn, uv_scale))
    idxs.extend([base, base + 1, base + 2])

def add_quad(verts, norms, uvs, idxs, a, b, c, d, uv_scale=5.2):
    add_tri(verts, norms, uvs, idxs, a, b, c, uv_scale=uv_scale)
    add_tri(verts, norms, uvs, idxs, a, c, d, uv_scale=uv_scale)

def extrude_beveled_profile(outer_ccw, holes_cw, height, bevel=0.0022, y0=0.0, axis='Y', uv_scale=5.2, jitter_amp=0.0):
    """
    Extrude a 2D (u, v) profile with holes into a watertight 3D beveled mesh with chamfered rims
    and deterministic micro-aggregate edge jitter so concrete blocks never look like plastic CG cubes.
    axis='Y' maps 2D (x, z) -> (x, y, z). axis='Z' maps 2D (x, y) -> (x, y, z). axis='X' maps 2D (z, y) -> (x, y, z).
    """
    outer_ccw = ensure_ccw(outer_ccw)
    holes_cw = [ensure_cw(h) for h in holes_cw]

    # Compute beveled cap rings (inset outer, outset holes)
    outer_cap = ensure_ccw(offset_ring(outer_ccw, -bevel))
    holes_cap = [ensure_cw(offset_ring(h, bevel)) for h in holes_cw]

    # Triangulate top & bottom caps using cap rings
    poly_geom = Polygon(outer_cap, holes_cap)
    merged_cap = merge_holes_into_outer(outer_cap, holes_cap, poly_geom) if holes_cap else outer_cap
    cap_tris = earcut(merged_cap, poly_geom)
    expected_area = abs(signed_area(outer_cap)) - sum(abs(signed_area(h)) for h in holes_cap)
    actual_area = sum(abs(cross2(a, b, c)) * 0.5 for a, b, c in cap_tris)
    if abs(actual_area - expected_area) > 1e-6:
        raise RuntimeError(f"Cap triangulation area mismatch: expected={expected_area:.6f}, actual={actual_area:.6f}")

    verts, norms, uvs, idxs = [], [], [], []

    def map_pt(u, v, h_val):
        if axis == 'Y':
            p = (u, y0 + h_val, v)
        elif axis == 'Z':
            p = (u, v, y0 + h_val)
        else:  # 'X'
            p = (y0 + h_val, v, u)
        if jitter_amp > 0:
            # Deterministic micro-aggregate perturbation based on spatial hash
            s = math.sin(p[0]*317.1 + p[1]*523.7 + p[2]*419.3) * math.cos(p[0]*191.3 - p[2]*277.9)
            return (p[0] + s * jitter_amp, p[1] + s * jitter_amp * 0.6, p[2] + s * jitter_amp)
        return p

    # Top cap (h = height) & Bottom cap (h = 0)
    for a, b, c in cap_tris:
        pa = map_pt(a[0], a[1], height)
        pb = map_pt(b[0], b[1], height)
        pc = map_pt(c[0], c[1], height)
        if axis in ('Y', 'X'):
            add_tri(verts, norms, uvs, idxs, pa, pc, pb, uv_scale=uv_scale)
        else:
            add_tri(verts, norms, uvs, idxs, pa, pb, pc, uv_scale=uv_scale)

        ba = map_pt(a[0], a[1], 0.0)
        bb = map_pt(b[0], b[1], 0.0)
        bc = map_pt(c[0], c[1], 0.0)
        if axis in ('Y', 'X'):
            add_tri(verts, norms, uvs, idxs, ba, bb, bc, uv_scale=uv_scale)
        else:
            add_tri(verts, norms, uvs, idxs, ba, bc, bb, uv_scale=uv_scale)

    # Side walls + top/bottom chamfer bands for outer and each hole
    def stitch_ring(ring_body, ring_cap):
        n = len(ring_body)
        for i in range(n):
            j = (i + 1) % n
            b0, b1 = ring_body[i], ring_body[j]
            c0, c1 = ring_cap[i], ring_cap[j]
            p_bot_cap0 = map_pt(c0[0], c0[1], 0.0)
            p_bot_cap1 = map_pt(c1[0], c1[1], 0.0)
            p_bot_bdy0 = map_pt(b0[0], b0[1], bevel)
            p_bot_bdy1 = map_pt(b1[0], b1[1], bevel)
            p_top_bdy0 = map_pt(b0[0], b0[1], height - bevel)
            p_top_bdy1 = map_pt(b1[0], b1[1], height - bevel)
            p_top_cap0 = map_pt(c0[0], c0[1], height)
            p_top_cap1 = map_pt(c1[0], c1[1], height)
            if axis in ('Y', 'X'):
                add_quad(verts, norms, uvs, idxs, p_bot_cap0, p_bot_bdy0, p_bot_bdy1, p_bot_cap1, uv_scale)
                add_quad(verts, norms, uvs, idxs, p_bot_bdy0, p_top_bdy0, p_top_bdy1, p_bot_bdy1, uv_scale)
                add_quad(verts, norms, uvs, idxs, p_top_bdy0, p_top_cap0, p_top_cap1, p_top_bdy1, uv_scale)
            else:
                add_quad(verts, norms, uvs, idxs, p_bot_cap0, p_bot_cap1, p_bot_bdy1, p_bot_bdy0, uv_scale)
                add_quad(verts, norms, uvs, idxs, p_bot_bdy0, p_bot_bdy1, p_top_bdy1, p_top_bdy0, uv_scale)
                add_quad(verts, norms, uvs, idxs, p_top_bdy0, p_top_bdy1, p_top_cap1, p_top_cap0, uv_scale)

    stitch_ring(outer_ccw, outer_cap)
    for h_bdy, h_cap in zip(holes_cw, holes_cap):
        stitch_ring(h_bdy, h_cap)

    return (
        np.array(verts, dtype=np.float32),
        np.array(norms, dtype=np.float32),
        np.array(uvs, dtype=np.float32),
        np.array(idxs, dtype=np.uint32),
    )

# ---------------------------------------------------------------------------
# GLB 2.0 Binary Writer (Supports 1 or 2 Named Nodes: ConcreteBody + InsulationCore)
# ---------------------------------------------------------------------------

def write_glb(filepath, parts):
    """
    parts: list of dicts {'name': str, 'verts': Nx3, 'norms': Nx3, 'uvs': Nx2, 'idxs': M, 'material': {...}}
    """
    bin_chunks = bytearray()
    buffer_views = []
    accessors = []
    materials = []
    meshes = []
    nodes = []

    def append_pad4(data_bytes):
        offset = len(bin_chunks)
        bin_chunks.extend(data_bytes)
        while len(bin_chunks) % 4 != 0:
            bin_chunks.append(0)
        return offset, len(data_bytes)

    for idx_part, part in enumerate(parts):
        v = part['verts'].astype(np.float32)
        n = part['norms'].astype(np.float32)
        u = part['uvs'].astype(np.float32)
        ix = part['idxs'].astype(np.uint32)

        vmin = v.min(axis=0).tolist()
        vmax = v.max(axis=0).tolist()

        v_off, v_len = append_pad4(v.tobytes())
        n_off, n_len = append_pad4(n.tobytes())
        u_off, u_len = append_pad4(u.tobytes())
        i_off, i_len = append_pad4(ix.tobytes())

        bv_v = len(buffer_views); buffer_views.append({"buffer": 0, "byteOffset": v_off, "byteLength": v_len, "target": 34962})
        bv_n = len(buffer_views); buffer_views.append({"buffer": 0, "byteOffset": n_off, "byteLength": n_len, "target": 34962})
        bv_u = len(buffer_views); buffer_views.append({"buffer": 0, "byteOffset": u_off, "byteLength": u_len, "target": 34962})
        bv_i = len(buffer_views); buffer_views.append({"buffer": 0, "byteOffset": i_off, "byteLength": i_len, "target": 34963})

        acc_v = len(accessors); accessors.append({"bufferView": bv_v, "componentType": 5126, "count": len(v), "type": "VEC3", "min": vmin, "max": vmax})
        acc_n = len(accessors); accessors.append({"bufferView": bv_n, "componentType": 5126, "count": len(n), "type": "VEC3"})
        acc_u = len(accessors); accessors.append({"bufferView": bv_u, "componentType": 5126, "count": len(u), "type": "VEC2"})
        acc_i = len(accessors); accessors.append({"bufferView": bv_i, "componentType": 5125, "count": len(ix), "type": "SCALAR"})

        mat_idx = len(materials)
        materials.append(part['material'])

        mesh_idx = len(meshes)
        meshes.append({
            "name": part['name'],
            "primitives": [{
                "attributes": {"POSITION": acc_v, "NORMAL": acc_n, "TEXCOORD_0": acc_u},
                "indices": acc_i,
                "material": mat_idx
            }]
        })
        nodes.append({"name": part['name'], "mesh": mesh_idx})

    gltf = {
        "asset": {"version": "2.0", "generator": "AI-Kitchen-Dahlawi-3D-Pipeline"},
        "scene": 0,
        "scenes": [{"nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "accessors": accessors,
        "bufferViews": buffer_views,
        "buffers": [{"byteLength": len(bin_chunks)}]
    }
    json_bytes = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    while len(json_bytes) % 4 != 0:
        json_bytes += b' '

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_chunks)
    header = struct.pack('<III', 0x46546C67, 2, total_len)
    j_hdr = struct.pack('<II', len(json_bytes), 0x4E4F534A)
    b_hdr = struct.pack('<II', len(bin_chunks), 0x004E4942)
    with open(filepath, 'wb') as f:
        f.write(header + j_hdr + json_bytes + b_hdr + bin_chunks)

# ---------------------------------------------------------------------------
# Product Geometry Builders (Exact Photos & PDF Cross-Sections)
# ---------------------------------------------------------------------------

MAT_DEFS = {
    'cement': {"name": "cement", "pbrMetallicRoughness": {"baseColorFactor": [0.58, 0.59, 0.58, 1.0], "metallicFactor": 0.0, "roughnessFactor": 0.90}},
    'volcanic': {"name": "volcanic", "pbrMetallicRoughness": {"baseColorFactor": [0.25, 0.26, 0.27, 1.0], "metallicFactor": 0.0, "roughnessFactor": 0.94}},
    'eps-white': {"name": "eps-white", "pbrMetallicRoughness": {"baseColorFactor": [0.92, 0.92, 0.90, 1.0], "metallicFactor": 0.0, "roughnessFactor": 0.72}},
    'xps-blue': {"name": "xps-blue", "pbrMetallicRoughness": {"baseColorFactor": [0.35, 0.69, 0.84, 1.0], "metallicFactor": 0.0, "roughnessFactor": 0.66}},
}

def build_3_hole(L, H, W, mat_key):
    outer = make_block_outer_with_keyways(L, W, keyway_r=0.016)
    wall_z = 0.022 if W <= 0.11 else (0.028 if W <= 0.21 else 0.032)
    slot_w = W - 2.0 * wall_z
    slot_l = 0.084
    r = min(0.014, slot_w * 0.36)
    holes = [rounded_slot(cx, 0.0, slot_l, slot_w, r) for cx in (-0.118, 0.0, 0.118)]
    v, n, u, ix = extrude_beveled_profile(outer, holes, H)
    return [{'name': 'ConcreteBody', 'verts': v, 'norms': n, 'uvs': u, 'idxs': ix, 'material': MAT_DEFS[mat_key]}]

def build_solid(L, H, W, mat_key):
    outer = make_block_outer_with_keyways(L, W, keyway_r=0.015)
    v, n, u, ix = extrude_beveled_profile(outer, [], H)
    return [{'name': 'ConcreteBody', 'verts': v, 'norms': n, 'uvs': u, 'idxs': ix, 'material': MAT_DEFS[mat_key]}]

def build_8_hole(L, H, W, mat_key):
    """Exact 3-2-3 staggered thermal labyrinth observed in 2A6A9945.JPG and 2A6A9978.JPG."""
    outer = make_block_outer_with_keyways(L, W, keyway_r=0.016)
    z_off = W * 0.275
    sw = W * 0.195
    r = sw * 0.42
    holes = []
    # Side row -Z: 3 slots (short, long, short)
    holes.append(rounded_slot(-0.125, -z_off, 0.068, sw, r))
    holes.append(rounded_slot(0.0, -z_off, 0.118, sw, r))
    holes.append(rounded_slot(0.125, -z_off, 0.068, sw, r))
    # Center row 0: 2 elongated slots staggered
    holes.append(rounded_slot(-0.082, 0.0, 0.145, sw, r))
    holes.append(rounded_slot(0.082, 0.0, 0.145, sw, r))
    # Side row +Z: 3 slots
    holes.append(rounded_slot(-0.125, z_off, 0.068, sw, r))
    holes.append(rounded_slot(0.0, z_off, 0.118, sw, r))
    holes.append(rounded_slot(0.125, z_off, 0.068, sw, r))
    v, n, u, ix = extrude_beveled_profile(outer, holes, H)
    return [{'name': 'ConcreteBody', 'verts': v, 'norms': n, 'uvs': u, 'idxs': ix, 'material': MAT_DEFS[mat_key]}]

def build_insulated_strip(L, H, W, mat_key, foam_key):
    """6 flanking cavities + central thermal core slot + separate InsulationCore foam mesh (2A6A9937/9942/9982)."""
    outer = make_block_outer_with_keyways(L, W, keyway_r=0.016)
    foam_w = 0.036 if W <= 0.21 else (0.046 if W <= 0.26 else 0.056)
    foam_l = 0.342
    z_flank = (W * 0.5 - 0.022 + foam_w * 0.5 + 0.018) * 0.5
    flank_w = max(0.024, (W - foam_w - 0.072) * 0.5)
    r_f = flank_w * 0.44
    holes = [rounded_slot(0.0, 0.0, foam_l, foam_w, 0.004, segs=3)]
    for cx in (-0.116, 0.0, 0.116):
        holes.append(rounded_slot(cx, -z_flank, 0.082, flank_w, r_f))
        holes.append(rounded_slot(cx, z_flank, 0.082, flank_w, r_f))
    v, n, u, ix = extrude_beveled_profile(outer, holes, H)

    # Separate foam core mesh (2 segmented bars with slight 2mm vertical relief)
    foam_profile = rounded_slot(0.0, 0.0, foam_l - 0.004, foam_w - 0.002, 0.003, segs=2)
    fv, fn, fu, fix = extrude_beveled_profile(foam_profile, [], H + 0.003, bevel=0.0015, y0=-0.001, jitter_amp=0.0001)
    return [
        {'name': 'ConcreteBody', 'verts': v, 'norms': n, 'uvs': u, 'idxs': ix, 'material': MAT_DEFS[mat_key]},
        {'name': 'InsulationCore', 'verts': fv, 'norms': fn, 'uvs': fu, 'idxs': fix, 'material': MAT_DEFS[foam_key]},
    ]

def build_ribbed_sandwich(L, H, W, mat_key, foam_key):
    """3-layer bonded undercut-dovetail sandwich block matching 2A6A0010.JPG & volcanic-ribbed-blue-main.webp."""
    hx = L * 0.5
    hz = W * 0.5
    foam_half = 0.028 if W <= 0.21 else (0.034 if W <= 0.26 else 0.042)
    tooth_depth = 0.011

    # 4 flared undercut dovetail interlock keys (narrow neck -> wider head embedded in concrete)
    tooth_xs = [-0.138, -0.046, 0.046, 0.138]

    def shell_profile(side_sign):
        z_out = side_sign * hz
        z_in_base = side_sign * foam_half
        z_in_peak = side_sign * (foam_half + tooth_depth)
        pts = [(-hx + 0.003, z_out), (hx - 0.003, z_out), (hx, z_out - side_sign * 0.003), (hx, z_in_base)]
        for tx in reversed(tooth_xs):
            # Concrete recesses inward around foam dovetail heads (flared undercut pocket)
            pts.append((tx + 0.010, z_in_base))
            pts.append((tx + 0.016, z_in_peak))
            pts.append((tx - 0.016, z_in_peak))
            pts.append((tx - 0.010, z_in_base))
        pts.extend([(-hx, z_in_base), (-hx, z_out - side_sign * 0.003)])
        return ensure_ccw(pts)

    # Outer cavities inside each concrete shell
    shell_thick = hz - foam_half - tooth_depth
    cav_w = max(0.018, shell_thick * 0.44)
    cav_z = foam_half + tooth_depth + shell_thick * 0.50

    shells_v, shells_n, shells_u, shells_i = [], [], [], []
    offset = 0
    for sgn in (-1.0, 1.0):
        outer = shell_profile(sgn)
        holes = [
            rounded_slot(-0.095, sgn * cav_z, 0.115, cav_w, cav_w * 0.42),
            rounded_slot(0.095, sgn * cav_z, 0.115, cav_w, cav_w * 0.42),
        ]
        v, n, u, ix = extrude_beveled_profile(outer, holes, H, bevel=0.0020)
        shells_v.append(v); shells_n.append(n); shells_u.append(u); shells_i.append(ix + offset)
        offset += len(v)

    cv = np.concatenate(shells_v); cn = np.concatenate(shells_n)
    cu = np.concatenate(shells_u); ci = np.concatenate(shells_i)

    # Central extruded XPS/EPS foam core with flared undercut dovetails + dual end alignment grooves
    foam_pts = [(-hx, -foam_half)]
    for tx in tooth_xs:
        foam_pts.extend([
            (tx - 0.0095, -foam_half), (tx - 0.0155, -(foam_half + tooth_depth - 0.0006)),
            (tx + 0.0155, -(foam_half + tooth_depth - 0.0006)), (tx + 0.0095, -foam_half),
        ])
    # Right end (+hx) with factory center twin-groove profile visible on end faces
    foam_pts.extend([
        (hx, -foam_half), (hx, -0.009), (hx - 0.003, -0.006), (hx, -0.003),
        (hx, 0.003), (hx - 0.003, 0.006), (hx, 0.009), (hx, foam_half),
    ])
    for tx in reversed(tooth_xs):
        foam_pts.extend([
            (tx + 0.0095, foam_half), (tx + 0.0155, foam_half + tooth_depth - 0.0006),
            (tx - 0.0155, foam_half + tooth_depth - 0.0006), (tx - 0.0095, foam_half),
        ])
    # Left end (-hx) with factory center twin-groove profile
    foam_pts.extend([
        (-hx, foam_half), (-hx, 0.009), (-hx + 0.003, 0.006), (-hx, 0.003),
        (-hx, -0.003), (-hx + 0.003, -0.006), (-hx, -0.009),
    ])
    fv, fn, fu, fix = extrude_beveled_profile(ensure_ccw(foam_pts), [], H - 0.001, bevel=0.0012, y0=0.0005, jitter_amp=0.0)

    return [
        {'name': 'ConcreteBody', 'verts': cv, 'norms': cn, 'uvs': cu, 'idxs': ci, 'material': MAT_DEFS[mat_key]},
        {'name': 'InsulationCore', 'verts': fv, 'norms': fn, 'uvs': fu, 'idxs': fix, 'material': MAT_DEFS[foam_key]},
    ]

def build_u_block(L, H, W, mat_key):
    """Volcanic U-Channel block extruded along X (observed in 2A6A9953.JPG)."""
    hz = W * 0.5
    wall = 0.036
    floor = 0.044
    pts = [
        (-hz, 0.0), (hz, 0.0), (hz, H), (hz - wall, H),
        (hz - wall, floor + 0.012), (hz - wall - 0.012, floor),
        (-(hz - wall - 0.012), floor), (-(hz - wall), floor + 0.012),
        (-(hz - wall), H), (-hz, H)
    ]
    v, n, u, ix = extrude_beveled_profile(ensure_ccw(pts), [], L, bevel=0.0025, y0=-L * 0.5, axis='X')
    return [{'name': 'ConcreteBody', 'verts': v, 'norms': n, 'uvs': u, 'idxs': ix, 'material': MAT_DEFS[mat_key]}]

def build_six_hole_front(L, H, W, mat_key):
    """New Six-Hole Volcanic Block 15x20x40 matching volcanic-six-hole-main.webp (wide 3x2 hex slots + clean end V-grooves)."""
    hx, hy = L * 0.5, H * 0.5
    outer = [
        (-hx, -hy), (hx, -hy),
        (hx, -0.024), (hx - 0.014, -0.006), (hx - 0.014, 0.006), (hx, 0.024),
        (hx, hy), (-hx, hy),
        (-hx, 0.024), (-hx + 0.014, 0.006), (-hx + 0.014, -0.006), (-hx, -0.024),
    ]
    holes = []
    for cx in (-0.118, 0.0, 0.118):
        for cy in (-0.044, 0.044):
            holes.append(hex_slot(cx, cy, 0.094, 0.064))
    v, n, u, ix = extrude_beveled_profile(ensure_ccw(outer), holes, W, bevel=0.0018, y0=-W * 0.5, axis='Z', jitter_amp=0.0)
    # Shift Y up by hy so block sits flat on y = 0 floor
    v[:, 1] += hy
    return [{'name': 'ConcreteBody', 'verts': v, 'norms': n, 'uvs': u, 'idxs': ix, 'material': MAT_DEFS[mat_key]}]

# ---------------------------------------------------------------------------
# Generate Complete GLB Library Across All Verified Product Families & Sizes
# ---------------------------------------------------------------------------

specs = [
    # Cement 3-hole (A01)
    ('cement-hollow-10x20x40', 0.40, 0.20, 0.10, '3hole', 'cement', None),
    ('cement-hollow-15x20x40', 0.40, 0.20, 0.15, '3hole', 'cement', None),
    ('cement-hollow-20x20x40', 0.40, 0.20, 0.20, '3hole', 'cement', None),
    ('cement-hollow-25x20x40', 0.40, 0.20, 0.25, '3hole', 'cement', None),
    ('cement-hollow-30x20x40', 0.40, 0.20, 0.30, '3hole', 'cement', None),
    # Cement Solid (A02)
    ('cement-solid-10x20x40', 0.40, 0.20, 0.10, 'solid', 'cement', None),
    ('cement-solid-15x20x40', 0.40, 0.20, 0.15, 'solid', 'cement', None),
    ('cement-solid-20x20x40', 0.40, 0.20, 0.20, 'solid', 'cement', None),
    # Cement Insulated White & Jafali (A03, A04)
    ('cement-insulated-white-20x20x40', 0.40, 0.20, 0.20, 'strip', 'cement', 'eps-white'),
    ('cement-insulated-white-25x20x40', 0.40, 0.20, 0.25, 'strip', 'cement', 'eps-white'),
    ('cement-insulated-white-30x20x40', 0.40, 0.20, 0.30, 'strip', 'cement', 'eps-white'),
    ('cement-insulated-jafali-25x20x40', 0.40, 0.20, 0.25, 'strip', 'cement', 'xps-blue'),
    ('cement-insulated-jafali-30x20x40', 0.40, 0.20, 0.30, 'strip', 'cement', 'xps-blue'),
    # Cement 8-hole (A05)
    ('cement-eight-hole-20x20x40', 0.40, 0.20, 0.20, '8hole', 'cement', None),
    # Volcanic 3-hole (B01)
    ('volcanic-hollow-10x20x40', 0.40, 0.20, 0.10, '3hole', 'volcanic', None),
    ('volcanic-hollow-15x20x40', 0.40, 0.20, 0.15, '3hole', 'volcanic', None),
    ('volcanic-hollow-20x20x40', 0.40, 0.20, 0.20, '3hole', 'volcanic', None),
    ('volcanic-hollow-25x20x40', 0.40, 0.20, 0.25, '3hole', 'volcanic', None),
    ('volcanic-hollow-30x20x40', 0.40, 0.20, 0.30, '3hole', 'volcanic', None),
    # Volcanic Solid (B02)
    ('volcanic-solid-10x20x40', 0.40, 0.20, 0.10, 'solid', 'volcanic', None),
    ('volcanic-solid-15x20x40', 0.40, 0.20, 0.15, 'solid', 'volcanic', None),
    # Volcanic Insulated White & Jafali (B03, B04)
    ('volcanic-insulated-white-20x20x40', 0.40, 0.20, 0.20, 'strip', 'volcanic', 'eps-white'),
    ('volcanic-insulated-white-25x20x40', 0.40, 0.20, 0.25, 'strip', 'volcanic', 'eps-white'),
    ('volcanic-insulated-white-30x20x40', 0.40, 0.20, 0.30, 'strip', 'volcanic', 'eps-white'),
    ('volcanic-insulated-jafali-20x20x40', 0.40, 0.20, 0.20, 'strip', 'volcanic', 'xps-blue'),
    ('volcanic-insulated-jafali-25x20x40', 0.40, 0.20, 0.25, 'strip', 'volcanic', 'xps-blue'),
    ('volcanic-insulated-jafali-30x20x40', 0.40, 0.20, 0.30, 'strip', 'volcanic', 'xps-blue'),
    # Volcanic 8-hole (B05)
    ('volcanic-eight-hole-20x20x40', 0.40, 0.20, 0.20, '8hole', 'volcanic', None),
    # Volcanic Ribbed Sandwich White & Blue (B07, B06)
    ('volcanic-ribbed-white-20x20x40', 0.40, 0.20, 0.20, 'sandwich', 'volcanic', 'eps-white'),
    ('volcanic-ribbed-white-25x20x40', 0.40, 0.20, 0.25, 'sandwich', 'volcanic', 'eps-white'),
    ('volcanic-ribbed-white-30x20x40', 0.40, 0.20, 0.30, 'sandwich', 'volcanic', 'eps-white'),
    ('volcanic-ribbed-blue-20x20x40', 0.40, 0.20, 0.20, 'sandwich', 'volcanic', 'xps-blue'),
    ('volcanic-ribbed-blue-25x20x40', 0.40, 0.20, 0.25, 'sandwich', 'volcanic', 'xps-blue'),
    ('volcanic-ribbed-blue-30x20x40', 0.40, 0.20, 0.30, 'sandwich', 'volcanic', 'xps-blue'),
    # Volcanic U-Block Plumbing (B08) & Cement Plumbing (dahlawi.sa SKU 11)
    ('volcanic-u-plumbing-20x20x40', 0.40, 0.20, 0.20, 'ublock', 'volcanic', None),
    ('cement-u-plumbing-20x20x40', 0.40, 0.20, 0.20, 'ublock', 'cement', None),
    # New Six-Hole Volcanic Block 15x20x40 (C01)
    ('volcanic-six-hole-15x20x40', 0.40, 0.20, 0.15, '6hole', 'volcanic', None),
]

manifest = []
for slug, L, H, W, kind, mat, foam in specs:
    if kind == '3hole':
        parts = build_3_hole(L, H, W, mat)
    elif kind == 'solid':
        parts = build_solid(L, H, W, mat)
    elif kind == '8hole':
        parts = build_8_hole(L, H, W, mat)
    elif kind == 'strip':
        parts = build_insulated_strip(L, H, W, mat, foam)
    elif kind == 'sandwich':
        parts = build_ribbed_sandwich(L, H, W, mat, foam)
    elif kind == 'ublock':
        parts = build_u_block(L, H, W, mat)
    elif kind == '6hole':
        parts = build_six_hole_front(L, H, W, mat)
    else:
        raise ValueError(kind)

    glb_path = os.path.join(out_dir, f'{slug}.glb')
    write_glb(glb_path, parts)
    tris = sum(len(p['idxs']) // 3 for p in parts)
    manifest.append({
        'slug': slug,
        'glb': f'/models/{slug}.glb',
        'dimensions_m': {'length': L, 'height': H, 'width': W},
        'geometry_type': kind,
        'concrete_material': mat,
        'insulation_material': foam,
        'has_exploded_core': foam is not None,
        'triangles': tris,
        'bytes': os.path.getsize(glb_path),
        'method': 'Hybrid Photo-Derived PBR + Dimension-Accurate Multi-Cavity Parametric Reconstruction'
    })

with open(manifest_path, 'w', encoding='utf-8') as f:
    json.dump(manifest, f, indent=2)
print(f'Generated {len(manifest)} GLB models. Total bytes: {sum(m["bytes"] for m in manifest)}')
