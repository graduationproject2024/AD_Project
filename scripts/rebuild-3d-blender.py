import sys
import os
import json
import math
import struct
import argparse
import bpy
import bmesh
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

PROJECT_ROOT = r"C:\Users\sam20\anas-al-dahlawi-factory"
OUT_DIR = os.path.join(PROJECT_ROOT, "public", "models")
TEX_DIR = os.path.join(OUT_DIR, "textures")
SOURCES_DIR = os.path.join(PROJECT_ROOT, ".kitchen", "3d-sources")
RENDER_DIR = os.path.join(SOURCES_DIR, "blender-renders")
MANIFEST_PATH = os.path.join(SOURCES_DIR, "3D_PRODUCT_MANIFEST.json")

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(RENDER_DIR, exist_ok=True)

# Material specifications calibrated with extract-pbr-textures.py
MATERIAL_SPECS = {
    "cement": {
        "base_srgb": (144 / 255.0, 147 / 255.0, 149 / 255.0),
        "roughness": 0.93,
        "normal_strength": 0.65,
        "uv_scale": 6.67,
    },
    "volcanic": {
        "base_srgb": (62 / 255.0, 65 / 255.0, 69 / 255.0),
        "roughness": 0.94,
        "normal_strength": 0.80,
        "uv_scale": 9.09,
    },
    "volcanic-ash": {
        "base_srgb": (122 / 255.0, 126 / 255.0, 130 / 255.0),
        "roughness": 0.93,
        "normal_strength": 0.78,
        "uv_scale": 9.09,
    },
    "eps-white": {
        "base_srgb": (236 / 255.0, 236 / 255.0, 233 / 255.0),
        "roughness": 0.82,
        "normal_strength": 0.28,
        "uv_scale": 8.33,
    },
    "xps-blue": {
        "base_srgb": (146 / 255.0, 188 / 255.0, 210 / 255.0),
        "roughness": 0.84,
        "normal_strength": 0.34,
        "uv_scale": 8.33,
    },
}


def srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def signed_area_2d(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]
        x2, y2 = pts[(i + 1) % n]
        a += x1 * y2 - x2 * y1
    return 0.5 * a


def clean_ring_2d(pts, tol=1e-7):
    out = []
    for p in pts:
        if not out or (abs(p[0] - out[-1][0]) > tol or abs(p[1] - out[-1][1]) > tol):
            out.append((float(p[0]), float(p[1])))
    if len(out) > 2 and abs(out[0][0] - out[-1][0]) <= tol and abs(out[0][1] - out[-1][1]) <= tol:
        out.pop()
    return out


def ensure_ccw(pts):
    pts = clean_ring_2d(pts)
    return pts if signed_area_2d(pts) > 0 else list(reversed(pts))


def ensure_cw(pts):
    pts = clean_ring_2d(pts)
    return pts if signed_area_2d(pts) < 0 else list(reversed(pts))


# ---------------------------------------------------------------------------
# 2D Profile Primitives
# ---------------------------------------------------------------------------


def rounded_rect_ccw(cx, cy, sx, sy, r, segs=5):
    hx, hy = sx * 0.5, sy * 0.5
    r = min(r, hx * 0.92, hy * 0.92)
    if r < 1e-5:
        return ensure_ccw([
            (cx - hx, cy - hy),
            (cx + hx, cy - hy),
            (cx + hx, cy + hy),
            (cx - hx, cy + hy),
        ])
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
    return ensure_ccw(pts)


def pointed_stadium_slot_ccw(cx, cy, sx, sy):
    """
    C01 6-hole profile observed in volcanic-six-hole.jpg:
    Flat horizontal top & bottom rails transitioning smoothly through 8-step curved stadium shoulders
    into crisp rounded-tapered tips at (cx +/- hx, cy).
    """
    hx, hy = sx * 0.5, sy * 0.5
    flat_x = hx * 0.46

    def qb(p0, p1, p2, steps=8):
        res = []
        for i in range(1, steps + 1):
            t = i / steps
            u = 1.0 - t
            res.append((
                u * u * p0[0] + 2.0 * u * t * p1[0] + t * t * p2[0],
                u * u * p0[1] + 2.0 * u * t * p1[1] + t * t * p2[1],
            ))
        return res

    pts = [(cx - flat_x, cy - hy), (cx + flat_x, cy - hy)]
    pts.extend(qb((cx + flat_x, cy - hy), (cx + hx * 0.88, cy - hy * 0.94), (cx + hx, cy), 8))
    pts.extend(qb((cx + hx, cy), (cx + hx * 0.88, cy + hy * 0.94), (cx + flat_x, cy + hy), 8))
    pts.append((cx - flat_x, cy + hy))
    pts.extend(qb((cx - flat_x, cy + hy), (cx - hx * 0.88, cy + hy * 0.94), (cx - hx, cy), 8))
    pts.extend(qb((cx - hx, cy), (cx - hx * 0.88, cy - hy * 0.94), (cx - flat_x, cy - hy), 8))
    return ensure_ccw(pts)


def make_outer_with_double_flutes(L, W, corner_r=0.0035):
    """
    A01 / A02 / A03 / A04 / A05 outer profile in XY with double-fluted twin concave mortar keyways
    separated by a central ridge on both +/- X end faces (matching 2A6A9924.JPG).
    """
    hx, hz = L * 0.5, W * 0.5
    pts = [(-hx + corner_r, -hz), (hx - corner_r, -hz), (hx, -hz + corner_r)]

    if W >= 0.14:
        # Twin concave flutes + central ridge (20 mm ridge on 20 cm, scaled mildly for 15..30 cm)
        ridge_half = min(0.011, hz * 0.14)
        flute_outer = min(0.046, hz * 0.48)
        flute_depth = 0.0115
        flute_mid = 0.5 * (ridge_half + flute_outer)
        flute_rad = 0.5 * (flute_outer - ridge_half)

        def add_end_flutes(x_sign):
            # Walking upward along +X (y goes - -> +) or downward along -X (y goes + -> -)
            y_seq = [(-flute_outer, -ridge_half), (ridge_half, flute_outer)] if x_sign > 0 else [(flute_outer, ridge_half), (-ridge_half, -flute_outer)]
            for y_a, y_b in y_seq:
                yc = 0.5 * (y_a + y_b)
                r_y = 0.5 * abs(y_b - y_a)
                pts.append((x_sign * hx, y_a))
                for k in range(1, 6):
                    ang = -math.pi * 0.5 + math.pi * (k / 6.0)
                    # sin(ang) spans -1 -> +1 across arc; cos(ang) spans 0 -> 1 -> 0 inward
                    y_val = y_a + (y_b - y_a) * (0.5 + 0.5 * math.sin(ang))
                    x_val = x_sign * (hx - flute_depth * math.cos(ang))
                    pts.append((x_val, y_val))
                pts.append((x_sign * hx, y_b))

        add_end_flutes(+1.0)
        pts.extend([(hx, hz - corner_r), (hx - corner_r, hz), (-hx + corner_r, hz), (-hx, hz - corner_r)])
        add_end_flutes(-1.0)
        pts.append((-hx, -hz + corner_r))
    else:
        # Narrow 10 cm block: centered single concave trough so outer cheeks remain thick
        kr = min(0.016, hz * 0.34)
        pts.append((hx, -kr))
        for k in range(1, 7):
            a = -math.pi * 0.5 + math.pi * (k / 7.0)
            pts.append((hx - 0.011 * math.cos(a), kr * math.sin(a)))
        pts.extend([(hx, kr), (hx, hz - corner_r), (hx - corner_r, hz), (-hx + corner_r, hz), (-hx, hz - corner_r)])
        pts.append((-hx, kr))
        for k in range(1, 7):
            a = math.pi * 0.5 + math.pi * (k / 7.0)
            pts.append((-hx - 0.011 * math.cos(a), kr * math.sin(a)))
        pts.extend([(-hx, -kr), (-hx, -hz + corner_r)])

    return ensure_ccw(pts)


def make_outer_with_single_trough(L, W, corner_r=0.0035):
    """Volcanic B01-B05 outer profile with centered vertical concave mortar trough on +/- X."""
    hx, hz = L * 0.5, W * 0.5
    kr = min(0.024, hz * 0.36)
    depth = 0.012
    pts = [(-hx + corner_r, -hz), (hx - corner_r, -hz), (hx, -hz + corner_r), (hx, -kr)]
    for k in range(1, 7):
        a = -math.pi * 0.5 + math.pi * (k / 7.0)
        pts.append((hx - depth * math.cos(a), kr * math.sin(a)))
    pts.extend([(hx, kr), (hx, hz - corner_r), (hx - corner_r, hz), (-hx + corner_r, hz), (-hx, hz - corner_r), (-hx, kr)])
    for k in range(1, 7):
        a = math.pi * 0.5 + math.pi * (k / 7.0)
        pts.append((-hx - depth * math.cos(a), kr * math.sin(a)))
    pts.extend([(-hx, -kr), (-hx, -hz + corner_r)])
    return ensure_ccw(pts)


# ---------------------------------------------------------------------------
# Blender bmesh Builder + Box-Projected UVs + Weighted Normals
# ---------------------------------------------------------------------------


def map_2d_to_blender(u: float, v: float, h_val: float, axis: str, h0: float) -> Vector:
    """
    Map 2D profile coordinates (u, v) + extrusion height h_val into Blender Z-up coordinates.
    Note glTF export (export_yup=True) maps Blender (X, Y, Z) -> glTF (X, Z, -Y).
    """
    if axis == "Z":
        # Vertical extrusion: u=X, v=Y (becomes -Z in glTF), Z=h0+h_val (becomes +Y in glTF)
        return Vector((u, v, h0 + h_val))
    elif axis == "Y":
        # Front-to-back extrusion (C01): u=X, v=Z (height), Y=h0+h_val (depth)
        return Vector((u, h0 + h_val, v))
    elif axis == "X":
        # Lengthwise extrusion (U-block): u=Y (depth), v=Z (height), X=h0+h_val
        return Vector((h0 + h_val, u, v))
    raise ValueError(f"Unsupported axis: {axis}")


def point_in_ring_2d(px: float, py: float, ring) -> bool:
    inside = False
    n = len(ring)
    j = n - 1
    for i in range(n):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi + 1e-30) + xi):
            inside = not inside
        j = i
    return inside


def extrude_profile_to_bmesh(
    outer_ccw,
    holes_cw,
    extrude_len: float,
    h0: float = 0.0,
    axis: str = "Z",
    bevel_offset: float = 0.0018,
    bevel_segments: int = 2,
    bevel_angle_rad: float = 0.38,
) -> bmesh.types.BMesh:
    """
    Create a watertight bmesh extrusion of outer_ccw with holes_cw:
    1) triangle_fill + point-in-hole filtering (eliminates collinear zero-area cap slivers)
    2) join flat cap faces into minimal bridge-NGons BEFORE beveling
    3) extrude_face_region -> bmesh.ops.bevel -> triangulate remaining NGons
    """
    outer = ensure_ccw(outer_ccw)
    holes = [ensure_cw(h) for h in holes_cw]

    bm = bmesh.new()

    if not holes:
        bot_outer = [bm.verts.new(map_2d_to_blender(p[0], p[1], 0.0, axis, h0)) for p in outer]
        top_outer = [bm.verts.new(map_2d_to_blender(p[0], p[1], extrude_len, axis, h0)) for p in outer]
        n = len(bot_outer)
        for i in range(n):
            j = (i + 1) % n
            bm.faces.new((bot_outer[i], bot_outer[j], top_outer[j], top_outer[i]))
        bm.faces.new(top_outer)
        bm.faces.new(list(reversed(bot_outer)))
    else:
        all_edges = []
        for ring in [outer] + holes:
            vs = [bm.verts.new(Vector((p[0], p[1], 0.0))) for p in ring]
            all_edges.extend([bm.edges.new((vs[i], vs[(i + 1) % len(vs)])) for i in range(len(vs))])

        bmesh.ops.triangle_fill(bm, edges=all_edges, use_beauty=True, use_dissolve=False)
        del_faces = []
        for f in bm.faces:
            c = f.calc_center_median()
            if (not point_in_ring_2d(c.x, c.y, outer)) or any(point_in_ring_2d(c.x, c.y, h) for h in holes):
                del_faces.append(f)
        if del_faces:
            bmesh.ops.delete(bm, geom=del_faces, context="FACES_ONLY")

        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        interior = [e for e in bm.edges if not e.is_boundary]
        for e in interior:
            if e.is_valid and len(e.link_faces) == 2:
                f0, f1 = e.link_faces[0], e.link_faces[1]
                if len(set(f0.edges) & set(f1.edges)) == 1 and len(set(f0.verts) & set(f1.verts)) == 2:
                    try:
                        bmesh.utils.face_join((f0, f1), remove=True)
                    except Exception:
                        pass

        for v in bm.verts:
            v.co = map_2d_to_blender(v.co.x, v.co.y, 0.0, axis, h0)
        bm.normal_update()

        geom = bmesh.ops.extrude_face_region(bm, geom=list(bm.faces))
        extruded_verts = [g for g in geom["geom"] if isinstance(g, bmesh.types.BMVert)]
        delta = map_2d_to_blender(0.0, 0.0, extrude_len, axis, 0.0)
        bmesh.ops.translate(bm, verts=extruded_verts, vec=delta)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()

    if bevel_offset > 0.0:
        bm.edges.ensure_lookup_table()
        sharp_edges = [
            e for e in bm.edges
            if len(e.link_faces) == 2 and e.calc_face_angle(0.0) > bevel_angle_rad
        ]
        if sharp_edges:
            bmesh.ops.bevel(
                bm,
                geom=sharp_edges,
                offset=bevel_offset,
                offset_type="OFFSET",
                segments=bevel_segments,
                profile=0.5,
                affect="EDGES",
                clamp_overlap=True,
                miter_outer="ARC",
                miter_inner="SHARP",
                harden_normals=False,
            )

    ngons = [f for f in bm.faces if len(f.verts) > 4]
    if ngons:
        bmesh.ops.triangulate(bm, faces=ngons, quad_method="BEAUTY", ngon_method="BEAUTY")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.normal_update()
    return bm


def apply_box_uvs_to_bmesh(bm: bmesh.types.BMesh, uv_scale: float):
    """
    Write deterministic world-metric box-projected UVs into BOTH UVMap (TEXCOORD_0)
    and UVMap_AO (TEXCOORD_1) in glTF metric space (X, Z, -Y) so grain scale is
    identical across all faces and block thicknesses.
    """
    uv_main = bm.loops.layers.uv.get("UVMap") or bm.loops.layers.uv.new("UVMap")
    uv_ao = bm.loops.layers.uv.get("UVMap_AO") or bm.loops.layers.uv.new("UVMap_AO")

    bm.faces.ensure_lookup_table()
    for f in bm.faces:
        # Map Blender normal (nx, ny, nz) to glTF axes (nx, nz, -ny)
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.z), abs(-n.y)
        for loop in f.loops:
            co = loop.vert.co
            gx, gy, gz = co.x, co.z, -co.y
            if ay >= ax and ay >= az:
                u, v = gx * uv_scale, gz * uv_scale
            elif ax >= ay and ax >= az:
                u, v = gz * uv_scale, gy * uv_scale
            else:
                u, v = gx * uv_scale, gy * uv_scale
            loop[uv_main].uv = (u, v)
            loop[uv_ao].uv = (u, v)


def join_bmeshes(bms: list[bmesh.types.BMesh]) -> bmesh.types.BMesh:
    if len(bms) == 1:
        return bms[0]
    merged = bmesh.new()
    for bm in bms:
        temp_mesh = bpy.data.meshes.new("_tmp_join")
        bm.to_mesh(temp_mesh)
        merged.from_mesh(temp_mesh)
        bpy.data.meshes.remove(temp_mesh)
        bm.free()
    bmesh.ops.recalc_face_normals(merged, faces=merged.faces)
    merged.normal_update()
    return merged


def get_or_create_export_material(mat_key: str) -> bpy.types.Material:
    spec = MATERIAL_SPECS[mat_key]
    mat = bpy.data.materials.get(mat_key) or bpy.data.materials.new(name=mat_key)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        r, g, b = spec["base_srgb"]
        bsdf.inputs["Base Color"].default_value = (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), 1.0)
        bsdf.inputs["Metallic"].default_value = 0.0
        bsdf.inputs["Roughness"].default_value = spec["roughness"]
    return mat


def create_mesh_object(name: str, bm: bmesh.types.BMesh, mat_key: str, collection) -> bpy.types.Object:
    uv_scale = MATERIAL_SPECS[mat_key]["uv_scale"]
    apply_box_uvs_to_bmesh(bm, uv_scale)

    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    # Smooth polygon shading + WeightedNormal modifier keeps flat faces optically planar
    # while preserving silky-smooth specular highlights on the 1.8 mm beveled chamfers
    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    obj.data.materials.append(get_or_create_export_material(mat_key))

    wn = obj.modifiers.new(name="WeightedNormal", type="WEIGHTED_NORMAL")
    wn.mode = "FACE_AREA"
    wn.weight = 100
    wn.keep_sharp = False
    return obj


# ---------------------------------------------------------------------------
# Parametric Archetype Builders (All 7 Production Types)
# ---------------------------------------------------------------------------


def build_3hole(L, H, W, mat_key):
    outer = make_outer_with_double_flutes(L, W) if mat_key == "cement" else make_outer_with_single_trough(L, W)
    wall_y = 0.022 if W <= 0.11 else (0.028 if W <= 0.21 else 0.032)
    slot_w = W - 2.0 * wall_y
    slot_l = 0.090
    r = min(0.024, slot_w * 0.36)
    holes = [rounded_rect_ccw(cx, 0.0, slot_l, slot_w, r, segs=5) for cx in (-0.118, 0.0, 0.118)]
    bm = extrude_profile_to_bmesh(outer, holes, H, h0=0.0, axis="Z", bevel_offset=0.0018, bevel_segments=2)
    return [("ConcreteBody", bm, mat_key)]


def build_solid(L, H, W, mat_key):
    outer = make_outer_with_double_flutes(L, W) if mat_key == "cement" else make_outer_with_single_trough(L, W)
    bm = extrude_profile_to_bmesh(outer, [], H, h0=0.0, axis="Z", bevel_offset=0.0018, bevel_segments=2)
    return [("ConcreteBody", bm, mat_key)]


def build_8hole(L, H, W, mat_key):
    outer = make_outer_with_double_flutes(L, W) if mat_key == "cement" else make_outer_with_single_trough(L, W)
    y_off = W * 0.275
    sw = W * 0.195
    r = sw * 0.42
    holes = [
        rounded_rect_ccw(-0.125, -y_off, 0.068, sw, r, segs=4),
        rounded_rect_ccw(0.0, -y_off, 0.118, sw, r, segs=4),
        rounded_rect_ccw(0.125, -y_off, 0.068, sw, r, segs=4),
        rounded_rect_ccw(-0.082, 0.0, 0.145, sw, r, segs=4),
        rounded_rect_ccw(0.082, 0.0, 0.145, sw, r, segs=4),
        rounded_rect_ccw(-0.125, y_off, 0.068, sw, r, segs=4),
        rounded_rect_ccw(0.0, y_off, 0.118, sw, r, segs=4),
        rounded_rect_ccw(0.125, y_off, 0.068, sw, r, segs=4),
    ]
    bm = extrude_profile_to_bmesh(outer, holes, H, h0=0.0, axis="Z", bevel_offset=0.0018, bevel_segments=2)
    return [("ConcreteBody", bm, mat_key)]


def build_insulated_strip(L, H, W, mat_key, foam_key):
    outer = make_outer_with_double_flutes(L, W) if mat_key == "cement" else make_outer_with_single_trough(L, W)
    foam_w = 0.036 if W <= 0.21 else (0.046 if W <= 0.26 else 0.056)
    foam_l = 0.340
    y_flank = (W * 0.5 - 0.022 + foam_w * 0.5 + 0.018) * 0.5
    flank_w = max(0.024, (W - foam_w - 0.072) * 0.5)
    r_f = flank_w * 0.44
    holes = [rounded_rect_ccw(0.0, 0.0, foam_l, foam_w, 0.0, segs=1)]
    for cx in (-0.116, 0.0, 0.116):
        holes.append(rounded_rect_ccw(cx, -y_flank, 0.082, flank_w, r_f, segs=4))
        holes.append(rounded_rect_ccw(cx, y_flank, 0.082, flank_w, r_f, segs=4))
    bm_concrete = extrude_profile_to_bmesh(outer, holes, H, h0=0.0, axis="Z", bevel_offset=0.0018, bevel_segments=2)

    foam_outer = rounded_rect_ccw(0.0, 0.0, foam_l - 0.0016, foam_w - 0.0014, 0.0, segs=1)
    bm_foam = extrude_profile_to_bmesh(foam_outer, [], H - 0.0005, h0=0.0005, axis="Z", bevel_offset=0.0012, bevel_segments=2)
    return [("ConcreteBody", bm_concrete, mat_key), ("InsulationCore", bm_foam, foam_key)]


def build_sandwich(L, H, W, mat_key, foam_key):
    """
    B06 / B07 Ribbed Dovetail Sandwich Block:
    - ConcreteBody: two symmetric outer shells with 2 flanking elongated cavities +
      perpendicular transverse breather relief slit across the central T-web +
      4 flared undercut dovetail pockets per side.
    - InsulationCore: matching 4 dovetail interlocking teeth + twin vertical end
      alignment grooves on +/- X faces.
    """
    hx = L * 0.5
    hy = W * 0.5
    foam_half = 0.028 if W <= 0.21 else (0.034 if W <= 0.26 else 0.042)
    tooth_depth = 0.011
    tooth_xs = [-0.140, -0.046, 0.046, 0.140]
    neck_half = 0.0095
    head_half = 0.0170
    cr = 0.003

    def build_shell_bmesh(sgn: float) -> bmesh.types.BMesh:
        y_out = sgn * hy
        y_in_base = sgn * foam_half
        y_in_peak = sgn * (foam_half + tooth_depth)
        pts = [
            (-hx + cr, y_out),
            (hx - cr, y_out),
            (hx, y_out - sgn * cr),
            (hx, y_in_base),
        ]
        for tx in reversed(tooth_xs):
            pts.append((tx + neck_half, y_in_base))
            pts.append((tx + head_half, y_in_peak))
            pts.append((tx - head_half, y_in_peak))
            pts.append((tx - neck_half, y_in_base))
        pts.extend([(-hx, y_in_base), (-hx, y_out - sgn * cr)])
        outer = ensure_ccw(pts)

        shell_thick = hy - foam_half - tooth_depth
        cav_w = max(0.018, min(0.028, shell_thick * 0.42))
        cav_y = foam_half + tooth_depth + shell_thick * 0.50
        # 2 elongated flanking slots + 1 perpendicular transverse breather relief slit across T-web
        breather_len_y = max(0.028, min(0.042, (hy - foam_half) * 0.50))
        breather_center_y = foam_half + (hy - foam_half) * 0.50
        holes = [
            rounded_rect_ccw(-0.096, sgn * cav_y, 0.128, cav_w, cav_w * 0.44, segs=4),
            rounded_rect_ccw(0.096, sgn * cav_y, 0.128, cav_w, cav_w * 0.44, segs=4),
            rounded_rect_ccw(0.0, sgn * breather_center_y, 0.010, breather_len_y, 0.0, segs=1),
        ]
        return extrude_profile_to_bmesh(outer, holes, H, h0=0.0, axis="Z", bevel_offset=0.0018, bevel_segments=2)

    bm_concrete = join_bmeshes([build_shell_bmesh(-1.0), build_shell_bmesh(+1.0)])

    # InsulationCore with 0.4 mm clearance + twin vertical end alignment grooves on +/- X
    c_half = foam_half - 0.0004
    c_peak = foam_half + tooth_depth - 0.0005
    c_neck = neck_half - 0.0004
    c_head = head_half - 0.0004
    groove_off = 0.010
    groove_hw = 0.0030
    groove_depth = 0.0045

    foam_pts = [(-hx, -c_half)]
    for tx in tooth_xs:
        foam_pts.extend([
            (tx - c_neck, -c_half),
            (tx - c_head, -c_peak),
            (tx + c_head, -c_peak),
            (tx + c_neck, -c_half),
        ])
    # +X end face with twin vertical alignment grooves
    foam_pts.extend([
        (hx, -c_half),
        (hx, -groove_off - groove_hw),
        (hx - groove_depth, -groove_off),
        (hx, -groove_off + groove_hw),
        (hx, groove_off - groove_hw),
        (hx - groove_depth, groove_off),
        (hx, groove_off + groove_hw),
        (hx, c_half),
    ])
    for tx in reversed(tooth_xs):
        foam_pts.extend([
            (tx + c_neck, c_half),
            (tx + c_head, c_peak),
            (tx - c_head, c_peak),
            (tx - c_neck, c_half),
        ])
    # -X end face with twin vertical alignment grooves
    foam_pts.extend([
        (-hx, c_half),
        (-hx, groove_off + groove_hw),
        (-hx + groove_depth, groove_off),
        (-hx, groove_off - groove_hw),
        (-hx, -groove_off + groove_hw),
        (-hx + groove_depth, -groove_off),
        (-hx, -groove_off - groove_hw),
    ])
    bm_foam = extrude_profile_to_bmesh(
        ensure_ccw(foam_pts), [], H - 0.001, h0=0.0005, axis="Z", bevel_offset=0.0010, bevel_segments=2, bevel_angle_rad=0.45
    )
    return [("ConcreteBody", bm_concrete, mat_key), ("InsulationCore", bm_foam, foam_key)]


def build_ublock(L, H, W, mat_key):
    hy = W * 0.5
    wall = 0.036
    floor = 0.044
    pts = [
        (-hy, 0.0),
        (hy, 0.0),
        (hy, H),
        (hy - wall, H),
        (hy - wall, floor + 0.012),
        (hy - wall - 0.012, floor),
        (-(hy - wall - 0.012), floor),
        (-(hy - wall), floor + 0.012),
        (-(hy - wall), H),
        (-hy, H),
    ]
    bm = extrude_profile_to_bmesh(ensure_ccw(pts), [], L, h0=-L * 0.5, axis="X", bevel_offset=0.0018, bevel_segments=2)
    return [("ConcreteBody", bm, mat_key)]


def build_6hole_front(L, H, W, mat_key):
    """
    C01 15x20x40 Six-Hole Volcanic Block matching volcanic-six-hole.jpg:
    Front-extruded (Y-axis depth = W) 3x2 smooth rounded-stadium cavities +
    crisp deep symmetrical horizontal end V-notches on +/- X faces + volcanic-ash material.
    """
    hx = L * 0.5
    hz_mid = H * 0.5
    cr = 0.003
    v_mouth = 0.018
    v_apex = 0.004
    v_depth = 0.018

    outer = [
        (-hx + cr, 0.0),
        (hx - cr, 0.0),
        (hx, cr),
        (hx, hz_mid - v_mouth),
        (hx - v_depth, hz_mid - v_apex),
        (hx - v_depth, hz_mid + v_apex),
        (hx, hz_mid + v_mouth),
        (hx, H - cr),
        (hx - cr, H),
        (-hx + cr, H),
        (-hx, H - cr),
        (-hx, hz_mid + v_mouth),
        (-hx + v_depth, hz_mid + v_apex),
        (-hx + v_depth, hz_mid - v_apex),
        (-hx, hz_mid - v_mouth),
        (-hx, cr),
    ]
    holes = []
    # cx = +/-0.127 with sx = 0.108 -> >= 19 mm vertical interior webs & end walls, 25 mm top/bottom rails
    for cx in (-0.127, 0.0, 0.127):
        for cz in (0.054, 0.146):
            holes.append(pointed_stadium_slot_ccw(cx, cz, 0.108, 0.058))
    bm = extrude_profile_to_bmesh(outer, holes, W, h0=-W * 0.5, axis="Y", bevel_offset=0.0018, bevel_segments=2)
    return [("ConcreteBody", bm, mat_key)]


# ---------------------------------------------------------------------------
# Catalog Definition & Draco GLB Exporter
# ---------------------------------------------------------------------------

ALL_SPECS = [
    ("cement-hollow-10x20x40", 0.40, 0.20, 0.10, "3hole", "cement", None),
    ("cement-hollow-15x20x40", 0.40, 0.20, 0.15, "3hole", "cement", None),
    ("cement-hollow-20x20x40", 0.40, 0.20, 0.20, "3hole", "cement", None),
    ("cement-hollow-25x20x40", 0.40, 0.20, 0.25, "3hole", "cement", None),
    ("cement-hollow-30x20x40", 0.40, 0.20, 0.30, "3hole", "cement", None),
    ("cement-solid-10x20x40", 0.40, 0.20, 0.10, "solid", "cement", None),
    ("cement-solid-15x20x40", 0.40, 0.20, 0.15, "solid", "cement", None),
    ("cement-solid-20x20x40", 0.40, 0.20, 0.20, "solid", "cement", None),
    ("cement-insulated-white-20x20x40", 0.40, 0.20, 0.20, "strip", "cement", "eps-white"),
    ("cement-insulated-white-25x20x40", 0.40, 0.20, 0.25, "strip", "cement", "eps-white"),
    ("cement-insulated-white-30x20x40", 0.40, 0.20, 0.30, "strip", "cement", "eps-white"),
    ("cement-insulated-jafali-25x20x40", 0.40, 0.20, 0.25, "strip", "cement", "xps-blue"),
    ("cement-insulated-jafali-30x20x40", 0.40, 0.20, 0.30, "strip", "cement", "xps-blue"),
    ("cement-eight-hole-20x20x40", 0.40, 0.20, 0.20, "8hole", "cement", None),
    ("volcanic-hollow-10x20x40", 0.40, 0.20, 0.10, "3hole", "volcanic", None),
    ("volcanic-hollow-15x20x40", 0.40, 0.20, 0.15, "3hole", "volcanic", None),
    ("volcanic-hollow-20x20x40", 0.40, 0.20, 0.20, "3hole", "volcanic", None),
    ("volcanic-hollow-25x20x40", 0.40, 0.20, 0.25, "3hole", "volcanic", None),
    ("volcanic-hollow-30x20x40", 0.40, 0.20, 0.30, "3hole", "volcanic", None),
    ("volcanic-solid-10x20x40", 0.40, 0.20, 0.10, "solid", "volcanic", None),
    ("volcanic-solid-15x20x40", 0.40, 0.20, 0.15, "solid", "volcanic", None),
    ("volcanic-insulated-white-20x20x40", 0.40, 0.20, 0.20, "strip", "volcanic", "eps-white"),
    ("volcanic-insulated-white-25x20x40", 0.40, 0.20, 0.25, "strip", "volcanic", "eps-white"),
    ("volcanic-insulated-white-30x20x40", 0.40, 0.20, 0.30, "strip", "volcanic", "eps-white"),
    ("volcanic-insulated-jafali-20x20x40", 0.40, 0.20, 0.20, "strip", "volcanic", "xps-blue"),
    ("volcanic-insulated-jafali-25x20x40", 0.40, 0.20, 0.25, "strip", "volcanic", "xps-blue"),
    ("volcanic-insulated-jafali-30x20x40", 0.40, 0.20, 0.30, "strip", "volcanic", "xps-blue"),
    ("volcanic-eight-hole-20x20x40", 0.40, 0.20, 0.20, "8hole", "volcanic", None),
    ("volcanic-ribbed-white-20x20x40", 0.40, 0.20, 0.20, "sandwich", "volcanic", "eps-white"),
    ("volcanic-ribbed-white-25x20x40", 0.40, 0.20, 0.25, "sandwich", "volcanic", "eps-white"),
    ("volcanic-ribbed-white-30x20x40", 0.40, 0.20, 0.30, "sandwich", "volcanic", "eps-white"),
    ("volcanic-ribbed-blue-20x20x40", 0.40, 0.20, 0.20, "sandwich", "volcanic", "xps-blue"),
    ("volcanic-ribbed-blue-25x20x40", 0.40, 0.20, 0.25, "sandwich", "volcanic", "xps-blue"),
    ("volcanic-ribbed-blue-30x20x40", 0.40, 0.20, 0.30, "sandwich", "volcanic", "xps-blue"),
    ("volcanic-u-plumbing-20x20x40", 0.40, 0.20, 0.20, "ublock", "volcanic", None),
    ("cement-u-plumbing-20x20x40", 0.40, 0.20, 0.20, "ublock", "cement", None),
    ("volcanic-six-hole-15x20x40", 0.40, 0.20, 0.15, "6hole", "volcanic-ash", None),
]

BENCHMARK_SLUGS = {
    "cement-hollow-20x20x40",
    "volcanic-ribbed-blue-20x20x40",
    "volcanic-six-hole-15x20x40",
}


def build_parts_for_spec(L, H, W, kind, mat, foam):
    if kind == "3hole":
        return build_3hole(L, H, W, mat)
    elif kind == "solid":
        return build_solid(L, H, W, mat)
    elif kind == "8hole":
        return build_8hole(L, H, W, mat)
    elif kind == "strip":
        return build_insulated_strip(L, H, W, mat, foam)
    elif kind == "sandwich":
        return build_sandwich(L, H, W, mat, foam)
    elif kind == "ublock":
        return build_ublock(L, H, W, mat)
    elif kind == "6hole":
        return build_6hole_front(L, H, W, mat)
    raise ValueError(f"Unknown geometry kind: {kind}")


def inspect_glb_json(filepath: str) -> dict:
    with open(filepath, "rb") as f:
        magic, version, total_len = struct.unpack("<III", f.read(12))
        assert magic == 0x46546C67 and version == 2, f"Invalid GLB header in {filepath}"
        jlen, jtype = struct.unpack("<II", f.read(8))
        assert jtype == 0x4E4F534A
        return json.loads(f.read(jlen).decode("utf-8"))


def export_sku_glb(slug, L, H, W, kind, mat, foam):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    col = bpy.context.scene.collection
    parts = build_parts_for_spec(L, H, W, kind, mat, foam)

    objs = []
    for node_name, bm, mkey in parts:
        non_manifold = sum(1 for e in bm.edges if not e.is_manifold)
        zero_faces = sum(1 for f in bm.faces if f.calc_area() < 1e-9)
        if non_manifold > 0:
            raise RuntimeError(f"{slug}/{node_name} has {non_manifold} non-manifold edges")
        if zero_faces > 0:
            raise RuntimeError(f"{slug}/{node_name} has {zero_faces} zero-area faces")
        obj = create_mesh_object(node_name, bm, mkey, col)
        objs.append(obj)

    # Verify & enforce exact grounding in Blender Z (which exports as glTF +Y)
    min_z = min(min((o.matrix_world @ v.co).z for v in o.data.vertices) for o in objs)
    if abs(min_z) > 1e-6:
        for o in objs:
            o.location.z -= min_z
        bpy.context.view_layer.update()

    glb_path = os.path.join(OUT_DIR, f"{slug}.glb")
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_apply=True,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
    )

    # Roundtrip audit: re-import actual GLB to verify decoded vertices, triangles, UVs, and glTF bounds
    gltf_meta = inspect_glb_json(glb_path)
    has_draco = "KHR_draco_mesh_compression" in gltf_meta.get("extensionsRequired", [])
    if not has_draco:
        raise RuntimeError(f"Expected KHR_draco_mesh_compression in {slug}.glb")

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_path)

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    total_tris = 0
    total_verts = 0
    xs, ys, zs = [], [], []
    node_names = []
    for o in mesh_objs:
        node_names.append(o.name)
        total_verts += len(o.data.vertices)
        total_tris += sum(len(p.vertices) - 2 for p in o.data.polygons)
        zero_reimp = sum(1 for p in o.data.polygons if p.area < 1e-9)
        if zero_reimp > 0:
            raise RuntimeError(f"{slug}/{o.name} has {zero_reimp} zero-area faces after Draco decode")
        uv_count = len(o.data.uv_layers)
        if uv_count < 2:
            raise RuntimeError(f"{slug}/{o.name} missing UVMap_AO (TEXCOORD_1): found {uv_count}")
        for v in o.data.vertices:
            wco = o.matrix_world @ v.co
            if math.isnan(wco.x) or math.isnan(wco.y) or math.isnan(wco.z):
                raise RuntimeError(f"NaN vertex in {slug}/{o.name}")
            # Imported glTF Y-up back into Blender Z-up -> glTF (x, y, z) == Blender (wco.x, wco.z, -wco.y)
            xs.append(wco.x)
            ys.append(wco.z)
            zs.append(-wco.y)

    bbox = {
        "min_x": round(min(xs), 5),
        "max_x": round(max(xs), 5),
        "min_y": round(min(ys), 5),
        "max_y": round(max(ys), 5),
        "min_z": round(min(zs), 5),
        "max_z": round(max(zs), 5),
        "length": round(max(xs) - min(xs), 5),
        "height": round(max(ys) - min(ys), 5),
        "width": round(max(zs) - min(zs), 5),
    }
    assert abs(bbox["min_y"]) <= 0.0005, f"{slug} min_y={bbox['min_y']} != 0"
    assert abs(bbox["length"] - L) <= 0.001, f"{slug} length={bbox['length']} != {L}"
    assert abs(bbox["height"] - H) <= 0.001, f"{slug} height={bbox['height']} != {H}"
    assert abs(bbox["width"] - W) <= 0.001, f"{slug} width={bbox['width']} != {W}"
    assert abs(bbox["min_x"] + bbox["max_x"]) <= 0.0005, f"{slug} not centered X"
    assert abs(bbox["min_z"] + bbox["max_z"]) <= 0.0005, f"{slug} not centered Z"

    return {
        "slug": slug,
        "glb": f"/models/{slug}.glb",
        "dimensions_m": {"length": L, "height": H, "width": W},
        "geometry_type": kind,
        "concrete_material": mat,
        "insulation_material": foam,
        "has_exploded_core": foam is not None,
        "nodes": sorted(node_names),
        "vertices": total_verts,
        "triangles": total_tris,
        "bytes": os.path.getsize(glb_path),
        "draco": True,
        "bbox_gltf_m": bbox,
        "method": "Blender 4.3 bmesh + WeightedNormals + 11cm Box-UV + KHR_draco_mesh_compression",
    }


# ---------------------------------------------------------------------------
# Headless Studio Verification Renderer (Loads Actual Exported GLB!)
# ---------------------------------------------------------------------------


def build_blender_pbr_shader(mat: bpy.types.Material, mat_key: str):
    """Wire exported 512x512 WebP Albedo + Normal + ORM onto imported GLB material slot."""
    spec = MATERIAL_SPECS[mat_key]
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    uv_node = nt.nodes.new("ShaderNodeUVMap")
    uv_node.uv_map = "UVMap"

    albedo_img = bpy.data.images.load(os.path.join(TEX_DIR, f"{mat_key}-albedo.webp"), check_existing=True)
    albedo_img.colorspace_settings.name = "sRGB"
    tex_albedo = nt.nodes.new("ShaderNodeTexImage")
    tex_albedo.image = albedo_img
    nt.links.new(uv_node.outputs["UV"], tex_albedo.inputs["Vector"])

    orm_img = bpy.data.images.load(os.path.join(TEX_DIR, f"{mat_key}-orm.webp"), check_existing=True)
    orm_img.colorspace_settings.name = "Non-Color"
    tex_orm = nt.nodes.new("ShaderNodeTexImage")
    tex_orm.image = orm_img
    nt.links.new(uv_node.outputs["UV"], tex_orm.inputs["Vector"])

    sep = nt.nodes.new("ShaderNodeSeparateColor")
    nt.links.new(tex_orm.outputs["Color"], sep.inputs["Color"])

    # Mix subtle AO (ORM.R) into Base Color; keep cement light (0.28) to avoid black pore speckling
    ao_mix = nt.nodes.new("ShaderNodeMix")
    ao_mix.data_type = "RGBA"
    ao_mix.blend_type = "MULTIPLY"
    if mat_key == "cement":
        ao_mix.inputs["Factor"].default_value = 0.28
    elif mat_key in ("eps-white", "xps-blue"):
        ao_mix.inputs["Factor"].default_value = 0.35
    else:
        ao_mix.inputs["Factor"].default_value = 0.55
    nt.links.new(tex_albedo.outputs["Color"], ao_mix.inputs[6])
    nt.links.new(sep.outputs["Red"], ao_mix.inputs[7])
    nt.links.new(ao_mix.outputs[2], bsdf.inputs["Base Color"])

    # Roughness from ORM.G
    nt.links.new(sep.outputs["Green"], bsdf.inputs["Roughness"])

    # Tangent-space normal from WebP
    norm_img = bpy.data.images.load(os.path.join(TEX_DIR, f"{mat_key}-normal.webp"), check_existing=True)
    norm_img.colorspace_settings.name = "Non-Color"
    tex_norm = nt.nodes.new("ShaderNodeTexImage")
    tex_norm.image = norm_img
    nt.links.new(uv_node.outputs["UV"], tex_norm.inputs["Vector"])

    norm_map = nt.nodes.new("ShaderNodeNormalMap")
    norm_map.space = "TANGENT"
    norm_map.uv_map = "UVMap"
    norm_map.inputs["Strength"].default_value = spec["normal_strength"]
    nt.links.new(tex_norm.outputs["Color"], norm_map.inputs["Color"])
    nt.links.new(norm_map.outputs["Normal"], bsdf.inputs["Normal"])


def configure_studio_scene(bg_hex="#EFECE6"):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons.get("cycles")
    configured_gpu = False
    if prefs:
        cp = prefs.preferences
        cp.refresh_devices()
        for backend in ("OPTIX", "CUDA"):
            try:
                cp.compute_device_type = backend
                cp.refresh_devices()
                if any(d.type == backend for d in cp.devices):
                    for d in cp.devices:
                        d.use = (d.type == backend)
                    scene.cycles.device = "GPU"
                    configured_gpu = True
                    break
            except Exception:
                pass
    if not configured_gpu:
        scene.cycles.device = "CPU"

    scene.cycles.samples = 64
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 3

    scene.render.resolution_x = 1024
    scene.render.resolution_y = 768
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"

    # Calibrated Filmic / AgX tone mapping matching Three.js ACESFilmicToneMapping
    for vt, lk in (("AgX", "AgX - Medium Contrast"), ("Filmic", "Medium Contrast"), ("Standard", "None")):
        try:
            scene.view_settings.view_transform = vt
            scene.view_settings.look = lk
            break
        except Exception:
            continue
    scene.view_settings.exposure = -0.15

    # #EFECE6 neutral warm mineral studio backdrop (exact #EFECE6 to camera, soft ambient bounce to scene)
    r = int(bg_hex[1:3], 16) / 255.0
    g = int(bg_hex[3:5], 16) / 255.0
    b = int(bg_hex[5:7], 16) / 255.0
    bg_lin = (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), 1.0)

    world = bpy.data.worlds.new("StudioWorld")
    scene.world = world
    world.use_nodes = True
    wnodes = world.node_tree.nodes
    wlinks = world.node_tree.links
    wnodes.clear()
    wout = wnodes.new("ShaderNodeOutputWorld")
    lp = wnodes.new("ShaderNodeLightPath")
    bg_cam = wnodes.new("ShaderNodeBackground")
    bg_cam.inputs["Color"].default_value = bg_lin
    bg_cam.inputs["Strength"].default_value = 1.42  # Compensates AgX highlight roll-off so backdrop reads ~#EFECE6
    bg_amb = wnodes.new("ShaderNodeBackground")
    bg_amb.inputs["Color"].default_value = bg_lin
    bg_amb.inputs["Strength"].default_value = 0.42
    mix_sh = wnodes.new("ShaderNodeMixShader")
    wlinks.new(lp.outputs["Is Camera Ray"], mix_sh.inputs["Fac"])
    wlinks.new(bg_amb.outputs["Background"], mix_sh.inputs[1])
    wlinks.new(bg_cam.outputs["Background"], mix_sh.inputs[2])
    wlinks.new(mix_sh.outputs["Shader"], wout.inputs["Surface"])

    # Ground shadow catcher plane at z = -0.0001
    bpy.ops.mesh.primitive_plane_add(size=4.0, location=(0.0, 0.0, -0.0001))
    ground = bpy.context.active_object
    ground.name = "StudioGround"
    ground.is_shadow_catcher = True

    # Softbox 3-point neutral lighting calibrated to true physical albedo (zero blowout, zero orange tint)
    def add_area(name, loc, target, energy, size, color_lin):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color_lin
        lo = bpy.data.objects.new(name, ld)
        scene.collection.objects.link(lo)
        lo.location = loc
        direction = Vector(target) - Vector(loc)
        lo.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        return lo

    add_area("KeySoftbox", (1.1, -1.2, 1.5), (0.0, 0.0, 0.10), 26.0, 1.3, (1.0, 0.99, 0.97))
    add_area("FillSoftbox", (-1.3, -0.8, 0.9), (0.0, 0.0, 0.10), 12.0, 1.8, (0.86, 0.91, 0.98))
    add_area("RimSoftbox", (0.1, 1.5, 0.9), (0.0, 0.0, 0.10), 7.5, 1.5, (0.96, 0.97, 1.0))

    return scene


def render_benchmark_shot(slug: str, out_png: str, concrete_mat: str, foam_mat: str | None, cam_loc, cam_target, lens_mm=58.0):
    glb_path = os.path.join(OUT_DIR, f"{slug}.glb")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = configure_studio_scene("#EFECE6")

    # Load actual exported Draco GLB back into Blender
    bpy.ops.import_scene.gltf(filepath=glb_path)

    for obj in bpy.data.objects:
        if obj.type != "MESH" or obj.name == "StudioGround":
            continue
        # Verify UVMap & UVMap_AO survived export
        uv_names = [u.name for u in obj.data.uv_layers]
        assert len(uv_names) >= 2, f"Missing second UV layer on imported {slug}/{obj.name}: {uv_names}"
        # Bind real WebP PBR maps onto the imported material slots
        for slot in obj.material_slots:
            if not slot.material:
                continue
            mname = slot.material.name.split(".")[0]
            if mname in MATERIAL_SPECS:
                build_blender_pbr_shader(slot.material, mname)
            elif obj.name == "InsulationCore" and foam_mat:
                build_blender_pbr_shader(slot.material, foam_mat)
            else:
                build_blender_pbr_shader(slot.material, concrete_mat)

    cam_data = bpy.data.cameras.new("StudioCam")
    cam_data.lens = lens_mm
    cam_data.clip_start = 0.02
    cam_data.clip_end = 10.0
    cam_obj = bpy.data.objects.new("StudioCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = cam_loc
    cam_obj.rotation_euler = (Vector(cam_target) - Vector(cam_loc)).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam_obj

    scene.render.filepath = out_png
    bpy.ops.render.render(write_still=True)


def compose_side_by_side():
    """Assemble top row real studio photos vs bottom row Blender GLB renders using Python 3.10 OpenCV."""
    import subprocess

    py310 = r"C:\Users\sam20\AppData\Local\Programs\Python\Python310\python.exe"
    script = rf"""
import os, cv2, numpy as np
sources = r"{SOURCES_DIR}"
renders = r"{RENDER_DIR}"
pairs = [
    ("A01 Cement 3-Hole (20x20x40)", os.path.join(sources, "cement-hollow-3-hole.jpg"), os.path.join(renders, "A01-benchmark.png")),
    ("B06 Volcanic Ribbed Blue (20x20x40)", os.path.join(sources, "volcanic-ribbed-blue.jpg"), os.path.join(renders, "B06-benchmark.png")),
    ("C01 Volcanic 6-Hole (15x20x40)", os.path.join(sources, "volcanic-six-hole.jpg"), os.path.join(renders, "C01-benchmark.png")),
]
cw, ch = 640, 480
bg = (230, 236, 239)
def fit_cell(img, title):
    ih, iw = img.shape[:2]
    scale = min((cw - 24) / iw, (ch - 56) / ih)
    nw, nh = int(round(iw * scale)), int(round(ih * scale))
    res = cv2.resize(img, (nw, nh), interpolation=cv2.INTER_AREA)
    cell = np.full((ch, cw, 3), bg, dtype=np.uint8)
    ox = (cw - nw) // 2
    oy = 44 + (ch - 48 - nh) // 2
    cell[oy:oy+nh, ox:ox+nw] = res
    cv2.putText(cell, title, (14, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.56, (35, 38, 42), 2, cv2.LINE_AA)
    return cell
top_cells, bot_cells = [], []
for title, rpath, bpath in pairs:
    top_cells.append(fit_cell(cv2.imread(rpath), "REF PHOTO: " + title))
    bot_cells.append(fit_cell(cv2.imread(bpath), "BLENDER GLB: " + title))
grid = np.vstack([np.hstack(top_cells), np.hstack(bot_cells)])
out_cmp = os.path.join(renders, "side-by-side-compare.png")
cv2.imwrite(out_cmp, grid)
print("Saved comparison sheet:", out_cmp)
"""
    subprocess.run([py310, "-c", script], check=True)


def run_benchmark_renders():
    # Camera angles in Blender Z-up (Y-front is -Y, +Y is back, +Z is up) with full-silhouette margin
    render_benchmark_shot(
        "cement-hollow-20x20x40",
        os.path.join(RENDER_DIR, "A01-benchmark.png"),
        "cement",
        None,
        cam_loc=(0.56, -0.52, 0.40),
        cam_target=(0.0, 0.0, 0.10),
        lens_mm=55.0,
    )
    render_benchmark_shot(
        "volcanic-ribbed-blue-20x20x40",
        os.path.join(RENDER_DIR, "B06-benchmark.png"),
        "volcanic",
        "xps-blue",
        cam_loc=(0.56, -0.52, 0.42),
        cam_target=(0.0, 0.0, 0.10),
        lens_mm=55.0,
    )
    render_benchmark_shot(
        "volcanic-six-hole-15x20x40",
        os.path.join(RENDER_DIR, "C01-benchmark.png"),
        "volcanic-ash",
        None,
        cam_loc=(0.44, -0.62, 0.28),
        cam_target=(0.0, 0.0, 0.10),
        lens_mm=58.0,
    )
    compose_side_by_side()


def run_multi_family_proof_sheet():
    """Render 9 representative GLBs covering every archetype & material into a 3x3 proof sheet."""
    import subprocess

    tiles = [
        ("A01 Cement 3-Hole", "cement-hollow-20x20x40", "cement", None, (0.56, -0.52, 0.40)),
        ("A03 Cement White EPS", "cement-insulated-white-20x20x40", "cement", "eps-white", (0.56, -0.52, 0.40)),
        ("A05 Cement 8-Hole", "cement-eight-hole-20x20x40", "cement", None, (0.56, -0.52, 0.40)),
        ("A06 Cement U-Block", "cement-u-plumbing-20x20x40", "cement", None, (0.56, -0.52, 0.40)),
        ("B05 Volcanic 8-Hole", "volcanic-eight-hole-20x20x40", "volcanic", None, (0.56, -0.52, 0.40)),
        ("B06 Volcanic Ribbed Blue", "volcanic-ribbed-blue-20x20x40", "volcanic", "xps-blue", (0.56, -0.52, 0.42)),
        ("B07 Volcanic Ribbed White", "volcanic-ribbed-white-20x20x40", "volcanic", "eps-white", (0.56, -0.52, 0.42)),
        ("B08 Volcanic U-Block", "volcanic-u-plumbing-20x20x40", "volcanic", None, (0.56, -0.52, 0.40)),
        ("C01 Volcanic 6-Hole", "volcanic-six-hole-15x20x40", "volcanic-ash", None, (0.44, -0.62, 0.28)),
    ]
    tile_paths = []
    for idx, (label, slug, cmat, fmat, cam_loc) in enumerate(tiles):
        out_tile = os.path.join(RENDER_DIR, f"proof-{slug}.png")
        render_benchmark_shot(slug, out_tile, cmat, fmat, cam_loc=cam_loc, cam_target=(0.0, 0.0, 0.10), lens_mm=56.0)
        tile_paths.append((label, out_tile))

    py310 = r"C:\Users\sam20\AppData\Local\Programs\Python\Python310\python.exe"
    pairs_repr = repr(tile_paths)
    out_sheet = os.path.join(RENDER_DIR, "all-archetypes-proof-sheet.png")
    script = rf"""
import cv2, numpy as np
tiles = {pairs_repr}
tw, th = 640, 480
cells = []
for label, p in tiles:
    im = cv2.imread(p)
    res = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA)
    cv2.putText(res, label, (16, 32), cv2.FONT_HERSHEY_SIMPLEX, 0.72, (28, 30, 34), 2, cv2.LINE_AA)
    cells.append(res)
grid = np.vstack([np.hstack(cells[0:3]), np.hstack(cells[3:6]), np.hstack(cells[6:9])])
cv2.imwrite(r"{out_sheet}", grid)
print("Saved multi-family proof sheet:", r"{out_sheet}")
"""
    subprocess.run([py310, "-c", script], check=True)


def main():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Anas Al-Dahlawi Factory Blender 4.3 3D Builder")
    parser.add_argument("--benchmark", action="store_true", help="Build & verify ONLY the 3 benchmark GLBs (A01, B06, C01)")
    parser.add_argument("--all", action="store_true", help="Build & verify all 37 catalog GLBs")
    parser.add_argument("--render-only", action="store_true", help="Only render benchmark GLB verification shots")
    parser.add_argument("--proof-sheet", action="store_true", help="Render 9-archetype multi-family proof sheet")
    args = parser.parse_args(argv)

    if args.render_only:
        run_benchmark_renders()
        return
    if args.proof_sheet:
        run_multi_family_proof_sheet()
        return

    run_all = bool(args.all)
    specs_to_build = ALL_SPECS if run_all else [s for s in ALL_SPECS if s[0] in BENCHMARK_SLUGS]

    results = []
    for slug, L, H, W, kind, mat, foam in specs_to_build:
        res = export_sku_glb(slug, L, H, W, kind, mat, foam)
        results.append(res)
        print(
            f"[GLB OK] {slug:36s} bytes={res['bytes']:6d} verts={res['vertices']:5d} tris={res['triangles']:5d} "
            f"bbox=({res['bbox_gltf_m']['length']:.4f}x{res['bbox_gltf_m']['height']:.4f}x{res['bbox_gltf_m']['width']:.4f}) min_y={res['bbox_gltf_m']['min_y']:.5f}"
        )

    if run_all:
        with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
            json.dump(results, f, indent=2)
        print(f"All {len(results)} GLBs written. Total bytes: {sum(r['bytes'] for r in results)}")
    else:
        run_benchmark_renders()


if __name__ == "__main__":
    main()
