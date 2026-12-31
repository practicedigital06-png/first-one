"""Hero object: an obsidian AI brain whose folds glow in the four course colours."""
import math

import bpy
import numpy as np

import lib as L

L.reset()
L.setup(1500, 1300, samples=80, view="AgX", look="AgX - Medium High Contrast", exposure=0.15)
L.world(top=(0.10, 0.11, 0.16), mid=(0.006, 0.007, 0.012), bottom=(0.03, 0.022, 0.035))


def fold_field(p, freq, warp, width, seed):
    """Winding grooves: the zero set of warped noise reads as sulci."""
    off = np.array([seed * 3.1, seed * 1.7, seed * 2.3])
    w = np.stack([L.perlin(p * 1.9 + off + k * 5.2) for k in range(3)], 1)
    n = L.perlin(p * freq + w * warp + off)
    groove = np.exp(-(n / width) ** 2)
    pillow = np.sqrt(np.clip(np.sqrt(n * n + (width * 0.45) ** 2) / (width * 3.4), 0, 1))
    return groove, pillow


COLS = np.array([L.srgb("#ff8a1f"), L.srgb("#9b5cff"), L.srgb("#2f7bff"), L.srgb("#17d68c")])


def lobe_colour(p):
    t = np.clip((p[:, 1] + 0.95) / 1.75 + 0.16 * L.perlin(p * 1.4 + 9.0) - 0.05 * p[:, 2], 0, 0.999) * 3
    i = np.floor(t).astype(int)
    f = L.smooth(0.2, 0.8, t - i)[:, None]
    return COLS[i] * (1 - f) + COLS[np.minimum(i + 1, 3)] * f


def make(name, sub, shape, material):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1.0)
    o = bpy.context.object
    o.name = name
    me = o.data
    d = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", d)
    d = d.reshape(-1, 3).astype(float)
    d /= np.linalg.norm(d, axis=1)[:, None]
    co, glow, col = shape(d)
    me.vertices.foreach_set("co", co.astype(np.float32).ravel())
    ga = me.attributes.new("glow", "FLOAT", "POINT")
    ga.data.foreach_set("value", glow.astype(np.float32))
    ca = me.attributes.new("tint", "FLOAT_VECTOR", "POINT")
    ca.data.foreach_set("vector", col.astype(np.float32).ravel())
    me.materials.append(material)
    me.shade_smooth()
    me.update()
    return o


def cortex(d):
    p = d * np.array([0.84, 1.13, 0.86])
    low = p[:, 2] < 0
    p[low, 2] *= 0.70
    # taper the frontal pole, fill out the back
    p[:, 0] *= 1 - 0.13 * L.smooth(0.25, 1.1, -p[:, 1])
    p[:, 2] *= 1 - 0.08 * L.smooth(0.3, 1.1, -p[:, 1])
    # temporal lobes
    side = L.smooth(0.25, 0.6, np.abs(d[:, 0]))
    temporal = np.exp(-(((p[:, 1] + 0.12) / 0.46) ** 2 + ((p[:, 2] + 0.33) / 0.22) ** 2)) * side
    p[:, 0] *= 1 + 0.12 * temporal
    p[:, 2] -= 0.13 * temporal

    groove, pillow = fold_field(p, 3.7, 0.95, 0.085, 1)
    fine, _ = fold_field(p, 7.6, 0.5, 0.07, 4)

    # lateral (Sylvian) fissure and the gap between the hemispheres
    line = p[:, 2] - (-0.24 + 0.30 * (p[:, 1] + 0.55) + 0.035 * np.sin(p[:, 1] * 11))
    sylvian = np.exp(-(line / 0.035) ** 2) * side * L.smooth(-0.75, -0.55, p[:, 1]) * (1 - L.smooth(0.25, 0.55, p[:, 1]))
    fissure = np.exp(-(p[:, 0] / 0.045) ** 2) * L.smooth(-0.25, 0.3, p[:, 2])

    r = 1 + 0.078 * (pillow - 0.55) - 0.035 * groove - 0.014 * fine * (1 - groove)
    r *= (1 - 0.09 * sylvian) * (1 - 0.15 * fissure)
    co = p * r[:, None]

    pulse = 0.10 + 0.90 * L.smooth(-0.12, 0.42, L.perlin(p * 2.6 + 3.3))
    glow = np.maximum(L.smooth(0.42, 0.99, groove) * pulse, L.smooth(0.3, 0.9, sylvian) * 0.8)
    glow = np.maximum(glow, fissure * 0.35)
    return co, glow, lobe_colour(p)


def cerebellum(d):
    p = d * np.array([0.60, 0.44, 0.33])
    stripes = np.sin((p[:, 2] + 0.05 * L.perlin(p * 4) + 0.09 * p[:, 0] ** 2) * 62)
    groove = np.exp(-(stripes / 0.34) ** 2)
    r = 1 - 0.045 * groove - 0.10 * np.exp(-(p[:, 0] / 0.05) ** 2)
    co = p * r[:, None] + np.array([0, 0.60, -0.47])
    glow = L.smooth(0.7, 1.0, groove) * L.smooth(-0.25, 0.3, L.perlin(p * 5 + 1)) * 1.0
    return co, glow, lobe_colour(co)


def shell():
    m = L.mat(base=(0.016, 0.019, 0.034), metallic=0.82, roughness=0.27, coat=0.6, thin=270, thin_ior=1.3)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    glow = nt.nodes.new("ShaderNodeAttribute")
    glow.attribute_name = "glow"
    tint = nt.nodes.new("ShaderNodeAttribute")
    tint.attribute_name = "tint"
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = 4.2
    nt.links.new(glow.outputs["Fac"], mul.inputs[0])
    nt.links.new(tint.outputs["Vector"], b.inputs["Emission Color"])
    nt.links.new(mul.outputs[0], b.inputs["Emission Strength"])
    return m


skin = shell()
make("cortex", 9, cortex, skin)
make("cerebellum", 8, cerebellum, skin)

stem = L.bezier((0, 0.22, -0.34), (0, 0.34, -0.62), (0, 0.33, -0.82), (0, 0.44, -1.04))
L.tube(stem, 0.17, L.mat(base=(0.02, 0.022, 0.035), metallic=0.85, roughness=0.3, coat=0.5, thin=430),
       taper=np.linspace(1.0, 0.55, len(stem)))

target = (0, 0.02, -0.08)
az, el, dist = math.radians(-66), math.radians(9), 8.6
cam = (dist * math.sin(az) * math.cos(el), -dist * math.cos(az) * math.cos(el), dist * math.sin(el))
L.camera(cam, target, lens=108)

L.area((-4.5, -3.5, 3.8), target, 190, (0.92, 0.95, 1.0), 3.0)
L.area((-2.0, 4.6, 1.8), target, 420, (0.22, 0.45, 1.0), 1.6, 3.2)
L.area((4.2, 1.0, 0.6), target, 260, (0.62, 0.3, 1.0), 2.0)
L.area((-1.0, -4.5, -2.6), target, 24, (1.0, 0.55, 0.25), 2.5)
L.area((0.0, 0.2, 4.6), target, 90, (1.0, 0.98, 0.95), 2.2)
L.area((-4.0, 2.5, 3.0), target, 170, (0.75, 0.82, 1.0), 1.4, 3.0)

path = L.render("brain")
L.finish(path, "brain", glow=1.25, thresh=0.5, radii=(4, 14, 40))
