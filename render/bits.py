"""Small floating 3D pieces, one set per theme, with soft focus on the far and near ones."""
import math
import os

import numpy as np
import bpy
from PIL import Image
from scipy.ndimage import gaussian_filter

import lib as L

THEMES = {
    "intro": ("#b7a6ff", "#2a2260"),
    "automation": ("#3d86ff", "#06246a"),
    "ugc": ("#ff932b", "#5c2102"),
    "content": ("#a36bff", "#2b1160"),
    "business": ("#1fd690", "#033a27"),
}
rad = math.radians


def material(hexcode, roughness=0.14, thin=0.0):
    return L.mat(base=L.srgb(hexcode), metallic=1.0, roughness=roughness, thin=thin, thin_ior=1.5)


def star(colour):
    o = L.star(1.0, 0.36, material(colour, 0.16, 430), bevel=0.09)
    o.rotation_euler = (rad(78), rad(12), rad(26))


def cube(colour):
    glass = L.mat(base=L.srgb(colour), roughness=0.04, transmission=0.94, ior=1.45, coat=0.5)
    o = L.slab(1.1, 1.1, 1.1, 0.26, glass, bevel=0.2)
    o.rotation_euler = (rad(48), rad(28), rad(34))
    core = L.sphere(0.24, (0, 0, 0), L.glow_mat(L.srgb(colour), 2.2), sub=4)
    core.location = (0, 0, 0)


def orb(colour):
    L.sphere(0.86, (0, 0, 0), material(colour, 0.1, 380), sub=6)


def far(colour):
    L.torus(0.72, 0.27, (0, 0, 0), (rad(52), rad(24), 0), material(colour, 0.2))


def near(colour):
    m = material(colour, 0.18)
    axis = L.tube([(-0.42, 0, -0.3), (0.42, 0, 0.3)], 0.42, m)
    axis.data.use_fill_caps = True
    for p in ((-0.42, 0, -0.3), (0.42, 0, 0.3)):
        L.sphere(0.42, p, m, sub=5)


KINDS = {"star": (star, 0), "cube": (cube, 0), "orb": (orb, 0), "far": (far, 4.0), "near": (near, 7.0)}

for theme, (colour, deep) in THEMES.items():
    for kind, (build, blur) in KINDS.items():
        L.reset()
        L.setup(280, 280, samples=36, view="Khronos PBR Neutral")
        L.world(top=(0.55, 0.55, 0.65), mid=tuple(c * 0.35 for c in L.srgb(deep)), bottom=L.srgb(deep), strength=1.0)
        build(colour)
        L.camera((0, -10, 0), (0, 0, 0), lens=108)
        L.area((-3, -3.5, 3), (0, 0, 0), 220, (1.0, 0.97, 0.95), 2.0)
        L.area((3, 1.5, 0.5), (0, 0, 0), 300, L.srgb(colour), 1.2, 3.0)
        L.area((-2, 2, -2.5), (0, 0, 0), 120, (0.7, 0.75, 1.0), 2.0)
        name = f"bit_{theme}_{kind}"
        path = L.render(name)
        if blur:
            im = np.asarray(Image.open(path).convert("RGBA"), np.float32) / 255
            prem = np.concatenate([im[..., :3] * im[..., 3:], im[..., 3:]], -1)
            prem = gaussian_filter(prem, sigma=(blur * L.SCALE, blur * L.SCALE, 0))
            rgb = prem[..., :3] / np.maximum(prem[..., 3:], 1e-4)
            out = np.concatenate([rgb, prem[..., 3:]], -1)
            Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA").save(path)
        L.finish(path, name, glow=0.35, thresh=0.75, radii=(3, 9, 20), quality=86)
