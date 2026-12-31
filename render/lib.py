"""Shared helpers for the AIVORA 3D renders (Blender's `bpy` module, Cycles CPU)."""
import math
import os

import bpy
import numpy as np
from mathutils import Vector
from PIL import Image
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
TEX = os.path.join(HERE, "textures")
OUT = os.path.join(HERE, "..", "src", "assets", "renders")
for d in (RAW, TEX, OUT):
    os.makedirs(d, exist_ok=True)

SCALE = float(os.environ.get("RENDER_SCALE", "1"))
SAMPLE_SCALE = float(os.environ.get("SAMPLE_SCALE", "1"))


# ---------------------------------------------------------------- scene setup
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup(w, h, samples=96, transparent=True, view="AgX", look=None, exposure=0.0):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    sc.cycles.samples = max(8, int(samples * SAMPLE_SCALE))
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.transparent_max_bounces = 16
    sc.render.resolution_x = int(w * SCALE)
    sc.render.resolution_y = int(h * SCALE)
    sc.render.film_transparent = transparent
    sc.cycles.film_transparent_glass = transparent
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    sc.view_settings.view_transform = view
    if look:
        try:
            sc.view_settings.look = look
        except TypeError:
            print("look not available:", look)
    sc.view_settings.exposure = exposure
    return sc


def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def world(top=(0.05, 0.06, 0.09), mid=(0.004, 0.005, 0.008), bottom=(0.02, 0.018, 0.02), strength=1.0):
    """Gradient environment: only seen in reflections when the film is transparent."""
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -1
    mr.inputs["From Max"].default_value = 1
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, (*bottom, 1)
    els[1].position, els[1].color = 1.0, (*top, 1)
    e = els.new(0.52)
    e.color = (*mid, 1)
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def area(loc, target, energy, color=(1, 1, 1), size=2.0, size_y=None, through_glass=True):
    lt = bpy.data.lights.new("area", "AREA")
    lt.energy = energy
    lt.color = color
    lt.size = size
    if size_y:
        lt.shape = "RECTANGLE"
        lt.size_y = size_y
    o = link(bpy.data.objects.new("area", lt))
    o.location = loc
    look_at(o, target)
    o.visible_transmission = through_glass
    return o


def point(loc, energy, color=(1, 1, 1), radius=0.2):
    lt = bpy.data.lights.new("point", "POINT")
    lt.energy = energy
    lt.color = color
    lt.shadow_soft_size = radius
    o = link(bpy.data.objects.new("point", lt))
    o.location = loc
    return o


def camera(loc, target, lens=85, focus=None, fstop=2.8):
    cam = bpy.data.cameras.new("cam")
    cam.lens = lens
    o = link(bpy.data.objects.new("cam", cam))
    o.location = loc
    look_at(o, target)
    bpy.context.scene.camera = o
    if focus is not None:
        cam.dof.use_dof = True
        cam.dof.focus_distance = (Vector(focus) - Vector(loc)).length
        cam.dof.aperture_fstop = fstop
    return o


# ---------------------------------------------------------------- materials
def mat(base=(0.8, 0.8, 0.8), metallic=0.0, roughness=0.4, transmission=0.0, ior=1.45,
        emission=None, estr=0.0, coat=0.0, thin=0.0, thin_ior=1.4, alpha=1.0, specular=None):
    m = bpy.data.materials.new("m")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    i = b.inputs
    i["Base Color"].default_value = (*base, 1)
    i["Metallic"].default_value = metallic
    i["Roughness"].default_value = roughness
    i["Transmission Weight"].default_value = transmission
    i["IOR"].default_value = ior
    i["Coat Weight"].default_value = coat
    i["Alpha"].default_value = alpha
    if specular is not None:
        i["Specular IOR Level"].default_value = specular
    if thin:
        i["Thin Film Thickness"].default_value = thin
        i["Thin Film IOR"].default_value = thin_ior
    if emission is not None:
        i["Emission Color"].default_value = (*emission, 1)
        i["Emission Strength"].default_value = estr
    return m


def image_mat(path, strength=1.0, roughness=0.12, use_alpha=False, specular=0.25):
    m = mat(base=(0, 0, 0), roughness=roughness, specular=specular)
    nt = m.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    tex.extension = "EXTEND"
    tex.interpolation = "Cubic"
    b = nt.nodes["Principled BSDF"]
    nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = strength
    if use_alpha:
        nt.links.new(tex.outputs["Alpha"], b.inputs["Alpha"])
    return m


def tex_mat(path, roughness=0.55, specular=0.4):
    """Lit (not emissive) image texture, for printed labels."""
    m = mat(base=(1, 1, 1), roughness=roughness, specular=specular)
    nt = m.node_tree
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(path)
    nt.links.new(tex.outputs["Color"], nt.nodes["Principled BSDF"].inputs["Base Color"])
    return m


# ---------------------------------------------------------------- geometry
def mesh_obj(name, verts, faces, material=None, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = link(bpy.data.objects.new(name, me))
    if material:
        me.materials.append(material)
    if smooth:
        me.shade_smooth()
    return o


def rr_points(w, h, r, seg=14):
    r = min(r, w / 2 - 1e-4, h / 2 - 1e-4)
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def slab(w, h, d, r, material, bevel=0.012):
    """Rounded-rectangle extrusion. Front face points to +Z."""
    pts = rr_points(w, h, r)
    n = len(pts)
    verts = [(x, y, d / 2) for x, y in pts] + [(x, y, -d / 2) for x, y in pts]
    faces = [list(range(n)), list(range(2 * n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        faces.append([i, i + n, j + n, j])
    o = mesh_obj("slab", verts, faces, material)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL")
        mod.width = min(bevel, d * 0.45)
        mod.segments = 4
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
        for p in o.data.polygons:
            p.use_smooth = True
        o.data.set_sharp_from_angle(angle=math.radians(60))
    return o


def card(w, h, r, material, z=0.0):
    """Flat rounded rectangle with 0..1 UVs, facing +Z."""
    pts = rr_points(w, h, r)
    o = mesh_obj("card", [(x, y, z) for x, y in pts], [list(range(len(pts)))], material)
    uv = o.data.uv_layers.new()
    for li, loop in enumerate(o.data.loops):
        x, y, _ = o.data.vertices[loop.vertex_index].co
        uv.data[li].uv = (x / w + 0.5, y / h + 0.5)
    return o


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = link(bpy.data.objects.new("grp", None))
    for o in objs:
        o.parent = e
    e.location = loc
    e.rotation_euler = rot
    e.scale = (scale, scale, scale)
    return e


def upright(loc, yaw=0.0, tilt=0.0, roll=0.0):
    """Rotation for a +Z-facing slab so it faces the camera on -Y."""
    return dict(loc=loc, rot=(math.radians(90 + tilt), math.radians(roll), math.radians(yaw)))


def sphere(r, loc, material, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object
    o.data.materials.append(material)
    o.data.shade_smooth()
    return o


def torus(R, r, loc, rot, material, seg=160):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=seg,
                                     minor_segments=24, location=loc, rotation=rot)
    o = bpy.context.object
    o.data.materials.append(material)
    o.data.shade_smooth()
    return o


def bezier(p0, p1, p2, p3, n=64):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = (np.array(p, float) for p in (p0, p1, p2, p3))
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3


def tube(points, radius, material, taper=None):
    cu = bpy.data.curves.new("c", "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for i, p in enumerate(points):
        sp.points[i].co = (float(p[0]), float(p[1]), float(p[2]), 1)
        if taper is not None:
            sp.points[i].radius = float(taper[i])
    cu.bevel_depth = radius
    cu.bevel_resolution = 8
    cu.use_fill_caps = True
    o = link(bpy.data.objects.new("tube", cu))
    cu.materials.append(material)
    return o


def star(r, depth, material, p=0.55, bevel=0.02):
    """Four-point sparkle (superellipse with concave sides), facing +Z."""
    pts = []
    for k in range(240):
        a = 2 * math.pi * k / 240
        c, s = math.cos(a), math.sin(a)
        rad = r / (abs(c) ** p + abs(s) ** p) ** (1 / p)
        pts.append((rad * c, rad * s))
    n = len(pts)
    verts = [(x, y, depth / 2) for x, y in pts] + [(x, y, -depth / 2) for x, y in pts]
    faces = [list(range(n)), list(range(2 * n - 1, n - 1, -1))]
    for i in range(n):
        j = (i + 1) % n
        faces.append([i, i + n, j + n, j])
    o = mesh_obj("star", verts, faces, material)
    mod = o.modifiers.new("b", "BEVEL")
    mod.width = bevel
    mod.segments = 4
    mod.limit_method = "ANGLE"
    for poly in o.data.polygons:
        poly.use_smooth = True
    return o


def panel(tex, w, radius_ratio=0.055, d=0.05, edge=None, strength=1.0, gloss=0.2):
    """A floating screen: thin metal-edged slab with a textured, self-lit face.

    `tex` is a file in textures/ (or an absolute path); height follows its aspect.
    """
    path = tex if os.path.isabs(tex) else os.path.join(TEX, tex + ".png")
    iw, ih = Image.open(path).size
    h, r = w * ih / iw, w * radius_ratio
    edge = edge or mat(base=(0.35, 0.38, 0.5), metallic=1.0, roughness=0.24)
    back = slab(w, h, d, r, edge, bevel=d * 0.45)
    face = card(w - 0.014, h - 0.014, max(r - 0.007, 0.001),
                image_mat(path, strength=strength, use_alpha=True, specular=gloss, roughness=0.08),
                z=d / 2 + 0.0016)
    return [back, face]


def glow_mat(color, strength):
    return mat(base=(0, 0, 0), emission=color, estr=strength, specular=0.0)


def dust(n, color, strength, seed=1, spread=(2.4, 1.4, 2.0), size=(0.005, 0.014)):
    """Small glowing motes scattered through the scene."""
    rng = np.random.default_rng(seed)
    m = glow_mat(color, strength)
    for _ in range(n):
        loc = tuple(rng.uniform(-s, s) for s in spread)
        sphere(rng.uniform(*size), loc, m, sub=2)


# ---------------------------------------------------------------- noise
_rng = np.random.default_rng(7)
_PERM = np.concatenate([_rng.permutation(256)] * 2)
_GRADS = np.array([[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1],
                   [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]], float)


def perlin(p):
    """Vectorised 3D gradient noise for an (N, 3) array, roughly in [-1, 1]."""
    pi = np.floor(p).astype(np.int64)
    pf = p - pi
    pi &= 255
    f = pf * pf * pf * (pf * (pf * 6 - 15) + 10)

    def g(dx, dy, dz):
        h = _PERM[_PERM[_PERM[pi[:, 0] + dx] + pi[:, 1] + dy] + pi[:, 2] + dz] % 12
        return np.einsum("ij,ij->i", _GRADS[h], pf - np.array([dx, dy, dz]))

    x00 = g(0, 0, 0) * (1 - f[:, 0]) + g(1, 0, 0) * f[:, 0]
    x10 = g(0, 1, 0) * (1 - f[:, 0]) + g(1, 1, 0) * f[:, 0]
    x01 = g(0, 0, 1) * (1 - f[:, 0]) + g(1, 0, 1) * f[:, 0]
    x11 = g(0, 1, 1) * (1 - f[:, 0]) + g(1, 1, 1) * f[:, 0]
    y0 = x00 * (1 - f[:, 1]) + x10 * f[:, 1]
    y1 = x01 * (1 - f[:, 1]) + x11 * f[:, 1]
    return y0 * (1 - f[:, 2]) + y1 * f[:, 2]


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def srgb(hexcode):
    """'#rrggbb' -> linear RGB tuple for Blender."""
    h = hexcode.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out)


# ---------------------------------------------------------------- output
def render(name):
    path = os.path.join(RAW, name + ".png")
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


def finish(path, name, glow=0.0, thresh=0.62, radii=(5, 16, 44), quality=88, opaque=False):
    """Add a soft bloom that survives transparency, then save as WebP."""
    im = np.asarray(Image.open(path).convert("RGBA"), np.float32) / 255
    rgb, a = im[..., :3], im[..., 3:]
    if glow:
        k = SCALE
        lum = rgb.max(-1, keepdims=True)
        bright = rgb * a * np.clip((lum - thresh) / (1 - thresh), 0, 1)
        g = sum(gaussian_filter(bright, sigma=(r * k, r * k, 0)) for r in radii) / len(radii) * glow
        if opaque:
            rgb = 1 - (1 - rgb) * (1 - np.clip(g, 0, 1))
        else:
            prem = rgb * a + g * (1 - 0.35 * a)
            a2 = np.clip(a + g.max(-1, keepdims=True) * (1 - a), 0, 1)
            rgb = np.clip(prem / np.maximum(a2, 1e-4), 0, 1)
            a = a2
    out = os.path.join(OUT, name + ".webp")
    if opaque:
        Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB").save(out, "WEBP", quality=quality, method=6)
    else:
        arr = (np.clip(np.concatenate([rgb, a], -1), 0, 1) * 255 + 0.5).astype(np.uint8)
        Image.fromarray(arr, "RGBA").save(out, "WEBP", quality=quality, method=6, alpha_quality=92)
    print("saved", out, os.path.getsize(out) // 1024, "KB")
    return out
