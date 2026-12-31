"""Course 01: an automation network. A central AI chip wired to glass app tiles."""
import math
import os

import numpy as np

import lib as L

L.reset()
L.setup(1400, 1214, samples=72, view="Khronos PBR Neutral")
L.world(top=(0.05, 0.12, 0.34), mid=(0.003, 0.006, 0.022), bottom=(0.01, 0.04, 0.13))
rad = math.radians
BLUE, CYAN, ICE = L.srgb("#2f7bff"), L.srgb("#5fd0ff"), L.srgb("#cfe4ff")

# ------------------------------------------------------------ the core chip
body = L.mat(base=L.srgb("#122a66"), metallic=0.9, roughness=0.2, coat=0.8)
chip = L.slab(1.34, 1.34, 0.34, 0.3, body, bevel=0.08)
plate = L.slab(0.9, 0.9, 0.09, 0.2, L.mat(base=L.srgb("#2a6cf0"), metallic=0.4, roughness=0.16, coat=1.0,
                                           emission=L.srgb("#1b5cff"), estr=0.5), bevel=0.035)
plate.location = (0, 0, 0.2)
mark = L.card(0.66, 0.66, 0.01, L.image_mat(os.path.join(L.TEX, "icon_sparkles.png"), strength=1.6, use_alpha=True), z=0.252)
parts = [chip, plate, mark]
gold = L.mat(base=L.srgb("#cfdcff"), metallic=1.0, roughness=0.22)
for k in range(-2, 3):
    for x, y, w, h in ((k * 0.2, 0.75, 0.075, 0.2), (k * 0.2, -0.75, 0.075, 0.2),
                       (0.75, k * 0.2, 0.2, 0.075), (-0.75, k * 0.2, 0.2, 0.075)):
        pin = L.slab(w, h, 0.07, 0.025, gold, bevel=0.015)
        pin.location = (x, y, 0)
        parts.append(pin)
L.group(parts, **L.upright((0, 0, 0.12), yaw=-15, tilt=-7))

# ------------------------------------------------------------- the app tiles
glass = L.mat(base=L.srgb("#6aa8ff"), roughness=0.05, transmission=0.95, ior=1.45, coat=0.4)


def node(icon, pos, yaw, roll=0.0, scale=1.0):
    g = L.slab(0.7, 0.7, 0.18, 0.21, glass, bevel=0.06)
    core = L.slab(0.5, 0.5, 0.03, 0.14, L.mat(base=L.srgb("#1648c4"), roughness=0.25, emission=BLUE, estr=0.55))
    ic = L.card(0.4, 0.4, 0.01, L.image_mat(os.path.join(L.TEX, f"icon_{icon}.png"), strength=1.5, use_alpha=True), z=0.096)
    L.group([g, core, ic], **L.upright(pos, yaw=yaw, tilt=-4, roll=roll), scale=scale)


NODES = {
    "mail": ((-1.93, -0.3, 0.98), 24, -7, 1.0),
    "calendar-check": ((-1.56, 0.4, -0.8), 20, 6, 0.95),
    "table-2": ((1.78, 0.2, 1.17), -24, 8, 0.98),
    "message-circle": ((2.0, -0.4, -0.42), -26, -5, 1.0),
    "file-text": ((0.2, 1.3, 1.78), -8, 4, 0.82),
    "bell": ((-0.42, -0.9, -1.42), 14, -9, 0.82),
}
for icon, (pos, yaw, roll, s) in NODES.items():
    node(icon, pos, yaw, roll, s)

# --------------------------------------------------------- workflow wiring
wire, faint = L.glow_mat(BLUE, 3.2), L.glow_mat(BLUE, 1.0)
bead = L.glow_mat(ICE, 7.0)
STARTS = {
    "mail": ((-0.72, 0, 0.42), (-1.45, 0, 0.3)), "calendar-check": ((-0.72, 0, -0.18), (-1.3, 0, -0.2)),
    "table-2": ((0.72, 0, 0.45), (1.35, 0, 0.35)), "message-circle": ((0.72, 0, -0.14), (1.3, 0, -0.1)),
    "file-text": ((0.08, 0.1, 0.85), (0.1, 0.4, 1.5)), "bell": ((-0.12, 0, -0.62), (-0.1, -0.5, -1.0)),
}
for icon, (p0, p1) in STARTS.items():
    end = np.array(NODES[icon][0])
    lead = np.array([0.55 if end[0] < 0 else -0.55, 0, 0.0]) if abs(end[0]) > 1 else np.array([0, 0, 0.5 if end[2] < 0 else -0.5])
    pts = L.bezier(p0, p1, end + lead, end, n=90)
    L.tube(pts, 0.0135, wire)
    for t in (0.34, 0.66):
        L.sphere(0.042, tuple(pts[int(t * 89)]), bead, sub=3)
for a, b, bend in (("mail", "calendar-check", (-0.75, 0.3, 0)), ("table-2", "message-circle", (0.75, 0.3, 0)),
                   ("mail", "file-text", (0, 0.4, 0.9)), ("file-text", "table-2", (0, 0.4, 0.7))):
    s, e = np.array(NODES[a][0]), np.array(NODES[b][0])
    L.tube(L.bezier(s, s + np.array(bend), e + np.array(bend), e, n=60), 0.0055, faint)

for R, thick, y, strength in ((1.16, 0.007, 0.5, 1.8), (1.56, 0.0035, 0.8, 1.1)):
    L.torus(R, thick, (0, y, 0.1), (rad(78), rad(-12), 0), L.glow_mat(BLUE, strength))

# --------------------------------------------------------- dashboard panels
edge = L.mat(base=L.srgb("#5c86d8"), metallic=1.0, roughness=0.22)
L.group(L.panel("dash_auto", 1.6, 0.054, edge=edge, strength=0.95), **L.upright((-1.25, 1.25, 0.12), yaw=27, tilt=-3, roll=-3))
L.group(L.panel("stat_auto", 1.15, 0.071, edge=edge, strength=0.95), **L.upright((1.3, 0.95, 0.2), yaw=-28, tilt=-3, roll=4))

L.dust(46, CYAN, 5.0, seed=4)

target = (0, 0, 0.05)
L.camera((0, -12, 0.7), target, lens=85, focus=(0, -0.2, 0.1), fstop=0.42)
L.area((-4, -4, 3), target, 190, (0.82, 0.9, 1.0), 3.0)
L.area((3.2, 3.0, 2.0), target, 420, (0.15, 0.42, 1.0), 2.0)
L.area((4, -3, -1.5), target, 90, (0.35, 0.85, 1.0), 2.0)
L.area((-4, 1.5, -1.0), target, 160, (0.2, 0.3, 1.0), 1.0, 3.0)
L.point((0, -0.75, 0.1), 14, (0.25, 0.55, 1.0), 0.3)

L.finish(L.render("automation"), "automation", glow=0.85, thresh=0.6, radii=(4, 14, 36))
