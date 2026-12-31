"""Course 03: a floating creative workspace of images, posts and liquid chrome."""
import math
import os

import numpy as np

import bpy
import lib as L

L.reset()
L.setup(1400, 1214, samples=72, view="Khronos PBR Neutral")
L.world(top=(0.17, 0.07, 0.42), mid=(0.008, 0.004, 0.025), bottom=(0.09, 0.015, 0.12))
rad = math.radians
VIOLET, LILAC, PINK = L.srgb("#8b4dff"), L.srgb("#c29bff"), L.srgb("#ff7ad9")

edge = L.mat(base=L.srgb("#b79cf0"), metallic=1.0, roughness=0.2)


def sheet(tex, w, ratio, pos, yaw, roll, tilt=-3):
    L.group(L.panel(tex, w, ratio, edge=edge, strength=0.95), **L.upright(pos, yaw=yaw, tilt=tilt, roll=roll))


sheet("canvas", 1.74, 0.06, (-0.08, 0, 0.3), -11, -2)
sheet("card_dunes", 1.06, 0.069, (-1.68, 0.85, 0.66), 30, -8)
sheet("post", 1.16, 0.067, (1.55, -0.4, -0.2), -27, 5)
sheet("card_glass", 0.9, 0.069, (-1.42, -0.7, -0.66), 23, 9)
sheet(os.path.join(L.RAW, "art_arches.png"), 0.82, 0.069, (1.82, 1.0, 0.92), -28, -7)

# --------------------------------------------------------- liquid chrome forms
chrome = L.mat(base=L.srgb("#b58cff"), metallic=1.0, roughness=0.09, thin=520, thin_ior=1.6)


def blob(pos, r, freq, amp, seed, sub=6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1.0)
    o = bpy.context.object
    me = o.data
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3).astype(float)
    d = co / np.linalg.norm(co, axis=1)[:, None]
    n = L.perlin(d * freq + seed + np.stack([L.perlin(d * 1.2 + seed + k * 4) for k in range(3)], 1))
    me.vertices.foreach_set("co", (d * (r * (1 + amp * n))[:, None]).astype(np.float32).ravel())
    me.materials.append(chrome)
    me.shade_smooth()
    me.update()
    o.location = pos


blob((1.1, -1.0, 1.45), 0.26, 1.7, 0.75, 2.0)
blob((-2.2, 0.0, -0.02), 0.13, 1.6, 0.7, 7.0, sub=5)

t = np.linspace(0, 2 * math.pi, 260)
knot = np.stack([(2 + np.cos(3 * t)) * np.cos(2 * t), (2 + np.cos(3 * t)) * np.sin(2 * t), np.sin(3 * t)], 1) * 0.12
k = L.tube(knot, 0.062, chrome)
k.location = (-1.12, -0.95, 1.45)
k.rotation_euler = (rad(62), rad(14), rad(20))

# ------------------------------------------------------- sparkles and swatches
for pos, r, colour, s in (((-0.68, -0.9, -1.38), 0.15, LILAC, 2.4), ((2.2, 0.3, 0.82), 0.11, PINK, 2.6),
                          ((-2.05, -0.3, 1.45), 0.085, LILAC, 2.4), ((0.55, -0.7, 1.78), 0.065, PINK, 2.6)):
    st = L.star(r, r * 0.28, L.mat(base=colour, metallic=0.4, roughness=0.2, emission=colour, estr=s * 0.55), bevel=r * 0.08)
    st.location = pos
    st.rotation_euler = (rad(90), rad(8), 0)

for i, hexcode in enumerate(("#6a2fe0", "#ff7ad9", "#ffab7a", "#8ef0d0")):
    puck = L.slab(0.3, 0.3, 0.09, 0.149, L.mat(base=L.srgb(hexcode), roughness=0.18, coat=1.0, emission=L.srgb(hexcode), estr=0.12), bevel=0.03)
    L.group([puck], **L.upright((-0.1 + i * 0.25, -0.95 - i * 0.03, -1.22 - 0.05 * math.sin(i * 1.3)), yaw=-12, tilt=-16))

# a designer's cursor with its tag
cursor = [(0, 0), (0, -0.46), (0.11, -0.36), (0.18, -0.52), (0.27, -0.48), (0.2, -0.33), (0.34, -0.32)]
n = len(cursor)
verts = [(x, y, 0.035) for x, y in cursor] + [(x, y, -0.035) for x, y in cursor]
faces = [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, (i + 1) % n + n, i + n] for i in range(n)]
white = L.mat(base=(0.9, 0.9, 0.95), roughness=0.14, coat=1.0, emission=(1, 1, 1), estr=0.16)
arrow = L.mesh_obj("cursor", verts, faces, white)
bev = arrow.modifiers.new("b", "BEVEL")
bev.width = 0.014
bev.segments = 3
L.group([arrow], **L.upright((0.66, -1.1, -0.34), yaw=-14, tilt=-5, roll=-4), scale=0.82)

L.dust(44, LILAC, 4.5, seed=21)

target = (0, 0, 0.05)
L.camera((0, -12, 0.55), target, lens=85, focus=(-0.08, -0.1, 0.3), fstop=0.42)
L.area((-3.4, -4, 3), target, 170, (0.92, 0.85, 1.0), 2.8)
L.area((3.2, 2.4, 1.6), target, 420, (0.55, 0.22, 1.0), 1.4, 3.2)
L.area((-3.2, 2.0, -1.4), target, 240, (1.0, 0.25, 0.75), 1.2, 3.0)
L.area((3.5, -3.5, -1.5), target, 70, (0.35, 0.5, 1.0), 2.0)
L.area((0, -1.5, 4), target, 60, (1.0, 0.9, 1.0), 2.0)

L.finish(L.render("studio"), "studio", glow=0.7, thresh=0.68, radii=(4, 14, 36))
