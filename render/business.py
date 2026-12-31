"""Course 04: a glass business dashboard, rising bars and an AI assistant orb."""
import math
import os

import numpy as np

import bpy
from mathutils import Euler, Vector

import lib as L

L.reset()
L.setup(1400, 1214, samples=80, view="Khronos PBR Neutral")
L.world(top=(0.02, 0.26, 0.16), mid=(0.001, 0.012, 0.008), bottom=(0.004, 0.07, 0.045))
rad = math.radians
MINT, EMERALD, PALE = L.srgb("#3be3a3"), L.srgb("#0fbf7a"), L.srgb("#c9ffe9")

edge = L.mat(base=L.srgb("#79c9a8"), metallic=1.0, roughness=0.2)


def sheet(tex, w, ratio, pos, yaw, roll, tilt=-3):
    L.group(L.panel(tex, w, ratio, edge=edge, strength=0.95), **L.upright(pos, yaw=yaw, tilt=tilt, roll=roll))


sheet("dash_biz", 3.16, 0.036, (-0.2, 0.6, 0.5), 12, -1.5, tilt=-5)
sheet("chat", 1.34, 0.058, (1.6, -0.55, 0.92), -25, 4)
sheet("pill_biz", 1.34, 0.129, (-1.36, -0.55, 1.5), 22, -5)

# ------------------------------------------------------------- rising columns
glass = L.mat(base=L.srgb("#46e8a8"), roughness=0.04, transmission=0.96, ior=1.45, coat=0.3)
base = L.mat(base=L.srgb("#0a2a1f"), metallic=0.9, roughness=0.24, coat=0.6)


def block(size, loc, material, r=0.06, bevel=0.02):
    """Upright rounded box: size = (x, y, z)."""
    o = L.slab(size[0], size[1], size[2], r, material, bevel=bevel)
    o.location = loc
    return o


cols = []
for i, h in enumerate((0.34, 0.54, 0.46, 0.8, 1.08)):
    x = -0.56 + i * 0.28
    cols.append(block((0.2, 0.2, h), (x, 0, h / 2), glass, r=0.055, bevel=0.028))
    cols.append(block((0.12, 0.12, h * 0.82), (x, 0, h * 0.41), L.glow_mat(EMERALD, 0.85), r=0.035))
    cols.append(block((0.17, 0.17, 0.022), (x, 0, h + 0.014), L.glow_mat(MINT, 2.4), r=0.05, bevel=0.006))
cols.append(block((1.56, 0.44, 0.09), (0, 0, -0.05), base, r=0.1, bevel=0.03))
L.group(cols, loc=(-1.12, -0.85, -1.22), rot=(rad(-2), 0, rad(20)))

# -------------------------------------------------------------- AI assistant
centre = (1.2, -1.0, -0.6)
shell = L.mat(base=(0.9, 1.0, 0.96), roughness=0.02, transmission=1.0, ior=1.3, thin=480, thin_ior=1.5)
L.sphere(0.5, centre, shell, sub=6)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1.0)
core = bpy.context.object
me = core.data
co = np.empty(len(me.vertices) * 3, np.float32)
me.vertices.foreach_get("co", co)
co = co.reshape(-1, 3).astype(float)
d = co / np.linalg.norm(co, axis=1)[:, None]
n = L.perlin(d * 2.1 + 5 + np.stack([L.perlin(d * 1.4 + k * 3) for k in range(3)], 1))
me.vertices.foreach_set("co", (d * (0.29 * (1 + 0.55 * n))[:, None]).astype(np.float32).ravel())
me.materials.append(L.mat(base=L.srgb("#12b877"), metallic=0.85, roughness=0.16, emission=L.srgb("#064d33"), estr=0.45))
me.shade_smooth()
me.update()
core.location = centre
for R, tilt, spin, s in ((0.68, 72, 18, 3.0), (0.79, 104, -34, 1.6)):
    L.torus(R, 0.006, centre, (rad(tilt), rad(spin), 0), L.glow_mat(MINT, s))
ring_rot = Euler((rad(72), rad(18), 0)).to_matrix()
for ang in (0.6, 3.6):
    offset = ring_rot @ Vector((math.cos(ang) * 0.68, math.sin(ang) * 0.68, 0))
    L.sphere(0.035, tuple(Vector(centre) + offset), L.glow_mat(PALE, 8), sub=3)

# ------------------------------------------------------------- floating props
gold = L.mat(base=L.srgb("#e8c57a"), metallic=1.0, roughness=0.18)
jade = L.mat(base=L.srgb("#1fbf85"), metallic=0.8, roughness=0.14, thin=400)
for pos, r, m in (((2.22, 0.2, 0.0), 0.11, jade), ((-2.18, -0.3, 0.3), 0.14, jade), ((-2.0, 0.5, -0.45), 0.07, gold),
                  ((0.52, -0.9, 1.82), 0.075, gold), ((0.2, -1.1, -1.5), 0.1, jade), ((2.0, -0.6, -1.45), 0.065, gold)):
    L.sphere(r, pos, m, sub=4)
tick = L.slab(0.44, 0.44, 0.1, 0.219, jade, bevel=0.035)
ticon = L.card(0.27, 0.27, 0.01, L.image_mat(os.path.join(L.TEX, "icon_check.png"), strength=1.7, use_alpha=True), z=0.055)
L.group([tick, ticon], **L.upright((-2.0, -0.75, 1.02), yaw=24, tilt=-6, roll=-8))

L.dust(44, MINT, 4.2, seed=33)

target = (0, 0, 0.05)
L.camera((0, -12, 0.6), target, lens=85, focus=(0, 0.0, 0.3), fstop=0.45)
L.area((-3.4, -4, 3), target, 160, (0.85, 1.0, 0.94), 2.8)
L.area((3.2, 2.4, 1.6), target, 430, (0.1, 1.0, 0.6), 1.4, 3.2)
L.area((-3.4, 1.8, -1.2), target, 220, (0.1, 0.75, 0.85), 1.2, 3.0)
L.area((3.5, -3.5, -1.2), target, 80, (0.6, 1.0, 0.8), 2.0)
L.area((0, -1.5, 4), target, 60, (0.95, 1.0, 0.97), 2.0)

L.finish(L.render("business"), "business", glow=0.75, thresh=0.64, radii=(4, 14, 36))
