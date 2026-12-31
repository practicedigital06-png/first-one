"""The sample 'creations' shown in cards and on the phone: four artworks and a product shot.

Usage: python3 gallery.py [bloom|dunes|arches|glass|serum ...]
"""
import math
import os
import sys

import bpy
import numpy as np

import lib as L

W, H = 720, 900


def displaced_sphere(sub, fn, material, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1.0)
    o = bpy.context.object
    me = o.data
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3).astype(float)
    d = co / np.linalg.norm(co, axis=1)[:, None]
    me.vertices.foreach_set("co", (d * fn(d)[:, None]).astype(np.float32).ravel())
    me.materials.append(material)
    me.shade_smooth()
    me.update()
    o.location = loc
    return o


def bloom():
    """Liquid chrome flower."""
    L.reset()
    L.setup(W, H, samples=64, transparent=False, view="Khronos PBR Neutral")
    L.world(top=(0.35, 0.18, 0.75), mid=(0.035, 0.012, 0.11), bottom=(0.45, 0.06, 0.22))
    m = L.mat(base=(0.75, 0.72, 0.85), metallic=1.0, roughness=0.12, thin=520, thin_ior=1.6)

    def shape(d):
        w = np.stack([L.perlin(d * 1.3 + k * 4.0) for k in range(3)], 1)
        n = L.perlin(d * 1.7 + w * 1.4)
        return 1.0 + 0.62 * n

    displaced_sphere(7, shape, m)
    L.camera((0, -7.0, 0.3), (0, 0, 0), lens=80, focus=(0, -0.9, 0), fstop=1.4)
    L.area((-3, -3, 3), (0, 0, 0), 250, (1.0, 0.85, 0.95), 2.0)
    L.area((3.5, -1, -1.5), (0, 0, 0), 260, (0.25, 0.55, 1.0), 2.0)
    L.area((0, 3, 2.5), (0, 0, 0), 300, (1.0, 0.35, 0.65), 3.0)
    L.finish(L.render("art_bloom"), "art_bloom", glow=0.35, thresh=0.8, opaque=True, quality=84)


def sky(stops):
    """Camera-visible vertical gradient sky. stops: [(elevation, linear rgb)]."""
    w = bpy.data.worlds.new("sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -0.2
    mr.inputs["From Max"].default_value = 0.8
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    lo, hi = -0.2, 0.8
    els[0].position, els[0].color = (stops[0][0] - lo) / (hi - lo), (*stops[0][1], 1)
    els[1].position, els[1].color = (stops[-1][0] - lo) / (hi - lo), (*stops[-1][1], 1)
    for z, c in stops[1:-1]:
        e = els.new((z - lo) / (hi - lo))
        e.color = (*c, 1)
    bg = nt.nodes.new("ShaderNodeBackground")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])


def dunes():
    """Desert dunes under a huge pale moon."""
    L.reset()
    L.setup(W, H, samples=48, transparent=False, view="Khronos PBR Neutral")
    sky([(-0.2, L.srgb("#ff9a62")), (0.0, L.srgb("#ff8f70")), (0.09, L.srgb("#c4548c")),
         (0.22, L.srgb("#4b2a78")), (0.8, L.srgb("#0d0a2a"))])
    n = 420
    xs = np.linspace(-30, 30, n)
    ys = np.linspace(-6, 60, n)
    X, Y = np.meshgrid(xs, ys)
    p = np.stack([X.ravel(), Y.ravel(), np.zeros(n * n)], 1)
    warp = L.perlin(p * 0.07 + 3.1) * 5.0
    ridge = 1 - np.abs(np.sin((p[:, 0] * 0.55 + p[:, 1] * 0.22 + warp) * 0.62))
    z = (ridge ** 2.2) * (0.9 + 0.9 * L.perlin(p * 0.05 + 8)) + 0.5 * L.perlin(p * 0.11)
    z *= 0.35 + 0.65 * L.smooth(0, 14, p[:, 1])
    verts = np.stack([p[:, 0], p[:, 1], z - 1.0], 1)
    idx = np.arange(n * n).reshape(n, n)
    faces = np.stack([idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]], -1).reshape(-1, 4)
    L.mesh_obj("sand", verts.tolist(), faces.tolist(),
               L.mat(base=L.srgb("#b8603f"), roughness=0.9, specular=0.1), smooth=True)
    moon = L.mat(base=(0, 0, 0), emission=L.srgb("#ffe9d2"), estr=1.0, specular=0)
    L.sphere(5.2, (3.5, 70, 8.2), moon, sub=6)
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 4.2
    sun.color = (1.0, 0.62, 0.42)
    sun.angle = math.radians(2)
    s = L.link(bpy.data.objects.new("sun", sun))
    s.rotation_euler = (math.radians(70), 0, math.radians(68))
    L.camera((0, -13, 2.3), (0, 8, 2.1), lens=44)
    L.finish(L.render("art_dunes"), "art_dunes", glow=0.55, thresh=0.82, opaque=True, quality=84)


def arches():
    """A corridor of arches leading to a glowing doorway, reflected in water."""
    L.reset()
    L.setup(W, H, samples=72, transparent=False, view="Khronos PBR Neutral")
    sky([(-0.2, L.srgb("#1c0f3a")), (0.0, L.srgb("#ff9d6b")), (0.12, L.srgb("#b45fa8")),
         (0.35, L.srgb("#3a2a7a")), (0.8, L.srgb("#110c33"))])
    plaster = L.mat(base=L.srgb("#e8b7a0"), roughness=0.85, specular=0.15)

    def arch(y, inner=1.25, thick=0.52, depth=0.55, leg=1.7):
        seg = 48
        outline_in, outline_out = [], []
        for r, store in ((inner, outline_in), (inner + thick, outline_out)):
            store.append((r, -1.0))
            for k in range(seg + 1):
                a = math.pi * k / seg
                store.append((r * math.cos(a), leg - 1.0 + r * math.sin(a)))
            store.append((-r, -1.0))
        n = len(outline_in)
        verts = []
        for dy in (0, depth):
            verts += [(x, y + dy, z) for x, z in outline_in]
            verts += [(x, y + dy, z) for x, z in outline_out]
        faces = []
        for i in range(n - 1):
            a, b = i, i + 1
            faces.append([a, b, n + b, n + a])
            faces.append([2 * n + a, 3 * n + a, 3 * n + b, 2 * n + b])
            faces.append([a, 2 * n + a, 2 * n + b, b])
            faces.append([n + a, n + b, 3 * n + b, 3 * n + a])
        L.mesh_obj("arch", verts, faces, plaster)

    for k in range(7):
        arch(k * 2.3)
    door = L.mat(base=(0, 0, 0), emission=L.srgb("#ffd9b0"), estr=1.35, specular=0)
    L.card(2.4, 3.6, 1.19, door).parent = L.group([], loc=(0, 17.0, 0.55), rot=(math.radians(90), 0, 0))
    water = L.mat(base=L.srgb("#171033"), roughness=0.06, metallic=0.0, ior=1.33, specular=0.9)
    L.mesh_obj("water", [(-60, -20, -1), (60, -20, -1), (60, 80, -1), (-60, 80, -1)], [[0, 1, 2, 3]], water)
    L.area((-6, -3, 5), (0, 6, 0), 650, (1.0, 0.72, 0.62), 3.0)
    L.area((6, 7, 3), (0, 7, 0), 500, (0.45, 0.42, 1.0), 2.5)
    L.point((0, 15.5, 1.0), 450, (1.0, 0.75, 0.5), 0.8)
    L.camera((0, -7.4, 0.85), (0, 8, 0.85), lens=46)
    L.finish(L.render("art_arches"), "art_arches", glow=0.7, thresh=0.82, opaque=True, quality=84)


def glass():
    """Glass petals."""
    L.reset()
    L.setup(W, H, samples=96, transparent=False, view="Khronos PBR Neutral")
    sky([(-0.2, L.srgb("#04140f")), (0.0, L.srgb("#06231a")), (0.35, L.srgb("#0b3a30")),
         (0.8, L.srgb("#031210"))])

    def petal(angle, lift, length, width, tint):
        nu, nv = 40, 24
        verts, faces = [], []
        for i in range(nu + 1):
            u = i / nu
            half = width * math.sin(math.pi * min(u * 0.93 + 0.03, 1)) ** 0.8
            for j in range(nv + 1):
                v = j / nv * 2 - 1
                x = v * half
                y = u * length
                z = lift * u * u * length + 0.28 * (v * v) * half
                verts.append((x, y, z))
        for i in range(nu):
            for j in range(nv):
                a = i * (nv + 1) + j
                faces.append([a, a + 1, a + nv + 2, a + nv + 1])
        m = L.mat(base=tint, roughness=0.06, transmission=1.0, ior=1.45, thin=420, thin_ior=1.5)
        o = L.mesh_obj("petal", verts, faces, m, smooth=True)
        mod = o.modifiers.new("s", "SOLIDIFY")
        mod.thickness = 0.035
        o.rotation_euler = (0, 0, angle)
        return o

    ps = []
    for ring, (count, lift, length, width, tint) in enumerate((
            (9, 0.22, 2.0, 0.52, (0.45, 0.95, 0.8)), (7, 0.55, 1.45, 0.42, (0.7, 1.0, 0.92)),
            (5, 1.05, 0.95, 0.3, (0.95, 0.98, 0.85)))):
        for k in range(count):
            ps.append(petal(2 * math.pi * k / count + ring * 0.33, lift, length, width, tint))
    L.group(ps, loc=(0, 0, -0.2), rot=(math.radians(52), 0, math.radians(8)))
    L.sphere(0.2, (0, -0.25, 0.02), L.mat(base=(0, 0, 0), emission=L.srgb("#ffe7a8"), estr=4), sub=5)
    L.camera((0, -9.2, 0.6), (0, 0, 0.15), lens=80)
    L.area((-3, -2.5, 3), (0, 0, 0), 260, (0.8, 1.0, 0.95), 1.5)
    L.area((3, 1, 1), (0, 0, 0), 320, (0.15, 1.0, 0.65), 1.2)
    L.area((0, 3, -1), (0, 0, 0), 250, (0.3, 0.6, 1.0), 3.0, through_glass=False)
    L.finish(L.render("art_glass"), "art_glass", glow=0.8, thresh=0.7, opaque=True, quality=84)


def serum():
    """Product shot for the sample ad: an amber dropper bottle on a stone plinth."""
    L.reset()
    L.setup(W, 1400, samples=110, transparent=False, view="Khronos PBR Neutral")
    sky([(-0.2, L.srgb("#4a1c06")), (0.0, L.srgb("#8a3a0c")), (0.28, L.srgb("#d8741f")),
         (0.8, L.srgb("#2a0f04"))])

    def lathe(profile, material, seg=96):
        n = len(profile)
        verts, faces = [], []
        for k in range(seg):
            a = 2 * math.pi * k / seg
            verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
        for k in range(seg):
            b = (k + 1) % seg
            for i in range(n - 1):
                faces.append([k * n + i, b * n + i, b * n + i + 1, k * n + i + 1])
        o = L.mesh_obj("lathe", verts, faces, material, smooth=True)
        o.data.set_sharp_from_angle(angle=math.radians(40))
        return o

    amber = L.mat(base=L.srgb("#ffa63d"), roughness=0.04, transmission=0.96, ior=1.45)
    body = [(0.0, 0.0), (0.66, 0.0), (0.72, 0.05), (0.72, 1.55), (0.68, 1.72), (0.5, 1.86), (0.3, 1.93), (0.27, 2.08)]
    lathe(body, amber)
    liquid = L.mat(base=L.srgb("#ff8c1a"), roughness=0.1, transmission=0.85, ior=1.36,
                   emission=L.srgb("#ff7a00"), estr=0.12)
    lathe([(0.0, 0.09), (0.63, 0.09), (0.63, 1.38), (0.0, 1.38)], liquid)
    gold = L.mat(base=L.srgb("#e9bd72"), metallic=1.0, roughness=0.2)
    lathe([(0.27, 2.06), (0.35, 2.08), (0.35, 2.44), (0.31, 2.48), (0.0, 2.48)], gold)
    rubber = L.mat(base=(0.012, 0.009, 0.007), roughness=0.35, coat=0.4)
    lathe([(0.19, 2.46), (0.2, 2.62), (0.22, 2.82), (0.17, 2.96), (0.0, 3.0)], rubber)
    seg = 96
    verts, faces = [], []
    for k in range(seg + 1):
        a = -1.5 * math.pi + 2 * math.pi * k / seg  # texture centre faces the camera
        verts += [(0.727 * math.cos(a), 0.727 * math.sin(a), 0.42), (0.727 * math.cos(a), 0.727 * math.sin(a), 1.22)]
    for k in range(seg):
        faces.append([2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1])
    label = L.mesh_obj("label", verts, faces, L.tex_mat(os.path.join(L.TEX, "label.png")), smooth=True)
    uv = label.data.uv_layers.new()
    for li, loop in enumerate(label.data.loops):
        vi = loop.vertex_index
        uv.data[li].uv = ((vi // 2) / seg, float(vi % 2))
    stone = L.mat(base=L.srgb("#c98a5e"), roughness=0.82, specular=0.2)
    lathe([(0.0, -2.6), (1.5, -2.6), (1.5, -0.05), (1.45, 0.0), (0.0, 0.0)], stone)
    for loc, r in (((1.12, -0.55, 0.2), 0.2), ((-1.1, 0.25, 0.14), 0.14)):
        L.sphere(r, loc, gold, sub=5)
    L.torus(2.0, 0.035, (0, 2.4, 2.0), (math.radians(90), 0, 0),
            L.mat(base=(0, 0, 0), emission=L.srgb("#ffc16b"), estr=3.0))
    L.camera((0, -11.6, 3.0), (0, 0, 1.2), lens=78, focus=(0, -0.7, 1.0), fstop=1.2)
    L.area((-3.2, -2.4, 3.6), (0, 0, 1), 300, (1.0, 0.86, 0.68), 1.6)
    L.area((3.0, 1.2, 1.8), (0, 0, 1), 340, (1.0, 0.55, 0.2), 0.8, 3.0)
    L.area((-2.4, 2.0, 1.4), (0, 0, 1), 200, (1.0, 0.7, 0.4), 0.7, 3.0)
    L.finish(L.render("art_serum"), "art_serum", glow=0.6, thresh=0.8, opaque=True, quality=86)


ALL = {"bloom": bloom, "dunes": dunes, "arches": arches, "glass": glass, "serum": serum}
if __name__ == "__main__":
    for key in (sys.argv[1:] or ALL):
        ALL[key]()
