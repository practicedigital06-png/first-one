"""Course 02: a phone playing a product advert, with video frames around it."""
import math
import os

import lib as L

L.reset()
L.setup(1400, 1214, samples=72, view="Khronos PBR Neutral")
L.world(top=(0.32, 0.13, 0.03), mid=(0.012, 0.004, 0.001), bottom=(0.1, 0.035, 0.008))
rad = math.radians
AMBER, ORANGE = L.srgb("#ffab3d"), L.srgb("#ff7a14")

# ------------------------------------------------------------------ the phone
titanium = L.mat(base=L.srgb("#8a6a52"), metallic=1.0, roughness=0.26)
black = L.mat(base=(0.004, 0.004, 0.004), roughness=0.06, coat=1.0)
body = L.slab(1.6, 3.36, 0.19, 0.28, titanium, bevel=0.055)
glass = L.card(1.545, 3.305, 0.255, black, z=0.0965)
screen = L.card(1.495, 3.255, 0.232,
                L.image_mat(os.path.join(L.TEX, "phone.png"), strength=1.0, specular=0.12, roughness=0.04), z=0.0985)
island = L.slab(0.4, 0.115, 0.012, 0.057, L.mat(base=(0, 0, 0), roughness=0.5, specular=0.05), bevel=0.0)
island.location = (0, 1.49, 0.103)
parts = [body, glass, screen, island]
for x, y, h in ((-0.805, 0.72, 0.24), (-0.805, 0.34, 0.4), (-0.805, -0.14, 0.4), (0.805, 0.45, 0.62)):
    btn = L.slab(0.035, h, 0.075, 0.016, titanium, bevel=0.01)
    btn.location = (x, y, 0)
    parts.append(btn)
L.group(parts, **L.upright((0.02, 0, 0.2), yaw=-17, tilt=-3, roll=4))

# ------------------------------------------------------------- video frames
edge = L.mat(base=L.srgb("#e0a36b"), metallic=1.0, roughness=0.22)


def frame(tex, w, ratio, pos, yaw, roll):
    L.group(L.panel(tex, w, ratio, edge=edge, strength=0.95), **L.upright(pos, yaw=yaw, tilt=-3, roll=roll))


frame("vf_hook", 1.45, 0.048, (-1.62, 0.35, 1.02), 27, -5)
frame("vf_scene", 0.8, 0.085, (-1.62, -0.35, -0.55), 24, 6)
frame("vf_offer", 1.36, 0.048, (1.66, -0.45, -0.5), -28, 5)
frame("vf_demo", 0.7, 0.085, (1.68, 0.85, 0.95), -24, -6)

# ------------------------------------------------------------ light and props
L.torus(1.74, 0.017, (0, 1.35, 0.28), (rad(90), 0, 0), L.glow_mat(ORANGE, 3.4))
L.torus(2.12, 0.0045, (0, 1.6, 0.28), (rad(90), 0, 0), L.glow_mat(AMBER, 1.4))
gold = L.mat(base=L.srgb("#ffc36b"), metallic=1.0, roughness=0.16)
for pos, r in (((-0.98, -1.0, 1.6), 0.12), ((1.08, -1.1, -1.42), 0.17), ((-2.15, 0.6, -1.3), 0.09),
               ((0.98, 0.9, 1.82), 0.075), ((-1.02, -0.9, -1.45), 0.07), ((2.28, 0.4, 0.2), 0.055)):
    L.sphere(r, pos, gold, sub=4)
L.dust(42, AMBER, 4.5, seed=9)

target = (0, 0, 0.05)
L.camera((0, -12, 0.55), target, lens=85, focus=(0.02, -0.15, 0.2), fstop=0.42)
L.area((-3.6, -4, 2.4), target, 150, (1.0, 0.86, 0.68), 2.6)
L.area((3.0, 2.4, 0.8), target, 480, (1.0, 0.42, 0.08), 1.0, 3.6)
L.area((-3.0, 2.4, -0.6), target, 230, (1.0, 0.58, 0.22), 0.8, 3.0)
L.area((0, -1, 4.2), target, 70, (1.0, 0.92, 0.82), 2.0)
L.area((4, -3.5, -2), target, 40, (1.0, 0.5, 0.2), 2.0)

L.finish(L.render("ugc"), "ugc", glow=0.75, thresh=0.66, radii=(4, 14, 36))
