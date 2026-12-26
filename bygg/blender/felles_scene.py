"""Felles byggeklosser for filmscenene i Blender: stoffer, rør, piler, kamera og rendering. Brukes av film_*.py."""
import json, math, os, sys
import bpy, numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
ORANSJE, GRONN, GUL, BLAA, HVIT = (0.90, 0.22, 0.07), (0.05, 0.62, 0.52), (1.0, 0.70, 0.17), (0.10, 0.20, 0.42), (0.85, 0.9, 1.0)
class Scene:
    def __init__(s, bredde=1920, hoyde=720, punkter=64, himmel=(0.010, 0.016, 0.030), visning="Standard", volum=False):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.S = bpy.context.scene; r = s.S.render; s.merker = {}
        if "cycles" not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module="cycles")
        r.engine = "CYCLES"; c = s.S.cycles; c.samples = punkter; c.use_denoising = True; c.denoising_use_gpu = True; c.max_bounces = 6; c.transparent_max_bounces = 24
        try:
            p = bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices(); c.device = "GPU"
            for d in p.devices: d.use = d.type == "METAL"
        except Exception as e: print("Bruker prosessoren:", e)
        if os.environ.get("PROVE"): c.device = "CPU"; c.denoising_use_gpu = False; c.samples = max(6, punkter // 3); r.threads_mode = "FIXED"; r.threads = 8; r.resolution_percentage = 50   # prøvebilder på prosessoren, så skjermkortet bare får én jobb
        r.resolution_x, r.resolution_y = bredde, hoyde; r.image_settings.file_format = "PNG"; s.S.view_settings.view_transform = visning
        w = bpy.data.worlds.new("verden"); s.S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*himmel, 1); s.verden = w
        k = bpy.data.cameras.new("kamera"); k.clip_end = 1e5; s.kam = s.nytt("kamera", k); s.S.camera = s.kam
    # ---- stoffer ----
    def stoff(s, farge, metall=0.0, ruhet=0.45, lys=0.0, lysfarge=None, alfa=1.0):
        m = bpy.data.materials.new("stoff"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"].inputs
        b["Base Color"].default_value = (*farge, 1); b["Metallic"].default_value = metall; b["Roughness"].default_value = ruhet; b["Emission Color"].default_value = (*(lysfarge or farge), 1); b["Emission Strength"].default_value = lys; b["Alpha"].default_value = alfa
        return m
    def lys_stoff(s, farge, styrke=1.0, alfa=1.0):   # node "Emission" kan endres underveis
        m = bpy.data.materials.new("lys"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); ut = n.new("ShaderNodeOutputMaterial"); e = n.new("ShaderNodeEmission"); e.inputs[0].default_value = (*farge, 1); e.inputs[1].default_value = styrke
        if alfa < 1: b, t = n.new("ShaderNodeAddShader"), n.new("ShaderNodeBsdfTransparent"); e.inputs[1].default_value = styrke * alfa; l.new(t.outputs[0], b.inputs[0]); l.new(e.outputs[0], b.inputs[1]); l.new(b.outputs[0], ut.inputs[0])   # lys som legges oppå det bak
        else: l.new(e.outputs[0], ut.inputs[0])
        return m
    # ---- former ----
    def nytt(s, navn, data, mat=None, forelder=None):
        o = bpy.data.objects.new(navn, data); s.S.collection.objects.link(o)
        if mat: data.materials.append(mat)
        if forelder: o.parent = forelder
        return o
    def flate(s, p, f, mat=None, glatt=False, forelder=None):
        m = bpy.data.meshes.new("flate"); m.from_pydata([tuple(map(float, q)) for q in p], [], f); m.update()
        if glatt: m.polygons.foreach_set("use_smooth", [True] * len(m.polygons))
        return s.nytt("flate", m, mat, forelder)
    def ror(s, punkter, radius, mat, lukket=False, radier=None, forelder=None):
        c = bpy.data.curves.new("ror", "CURVE"); c.dimensions = "3D"; c.bevel_depth = radius; c.bevel_resolution = 4; c.use_fill_caps = True; q = c.splines.new("POLY"); q.points.add(len(punkter) - 1); q.use_cyclic_u = lukket
        for i, (a, b) in enumerate(zip(q.points, punkter)):
            a.co = (*map(float, b), 1)
            if radier is not None: a.radius = float(radier[i])
        return s.nytt("ror", c, mat, forelder)
    def kule(s, r, sted, mat, n=64, forelder=None): return s.dreid([(r * math.sin(math.pi * i / n), -r * math.cos(math.pi * i / n)) for i in range(n + 1)], mat, 2 * n, sted, forelder)
    def dreid(s, profil, mat, n=96, sted=(0, 0, 0), forelder=None, fra=0.0, til=2 * math.pi, akse="z"):
        """Dreier en profil [(radius, høyde)] rundt z- eller x-aksen."""
        hel = til - fra > 6.28; k = n if hel else n + 1; p, f = [], []
        for r, h in profil:
            for i in range(k):
                w = fra + (til - fra) * i / n; a, b = r * math.cos(w), r * math.sin(w); p.append((a, b, h) if akse == "z" else (h, a, b))
        for j in range(len(profil) - 1):
            for i in range(n): a, b = j * k + i, j * k + (i + 1) % k; f.append((a, b, b + k, a + k) if akse == "z" else (a, b, b + k, a + k))
        o = s.flate(p, f, mat, True, forelder); o.location = sted; return o
    def boks(s, str_, sted, mat, runding=0.08, forelder=None):
        x, y, z = (k / 2 for k in str_); o = s.flate([(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, forelder=forelder); o.location = sted
        if runding: b = o.modifiers.new("runding", "BEVEL"); b.width = runding; b.segments = 5
        return o
    def pil(s, fra, til, r, mat, hode=3.2):
        a, b = Vector(fra), Vector(til); d = (b - a); n = d.normalized(); h = min(hode * 2.2 * r, d.length * .6); s.ror([a, b - n * h * .9], r, mat); k = s.dreid([(0, 0), (hode * r, 0), (0, h)], mat, 32, b - n * h); k.rotation_mode = "QUATERNION"; k.rotation_quaternion = n.to_track_quat("Z", "Y"); return b
    # ---- former som kan endres fra bilde til bilde ----
    def strek(s, n, radius, mat): return Strek(s, n, radius, mat)
    def vektor(s, r, mat, hode=3.2): return Vektor(s, r, mat, hode)
    def lampe(s, sted, mot, styrke, str_, farge=(1, 1, 1), sol=False):
        d = bpy.data.lights.new("lys", "SUN" if sol else "AREA"); d.energy = styrke; d.color = farge
        if sol: d.angle = str_
        else: d.size = str_
        o = s.nytt("lys", d); o.location = sted; o.rotation_euler = (Vector(mot) - Vector(sted)).to_track_quat("-Z", "Y").to_euler(); return o
    def stjerner(s, n=1500, r=4000, seed=2, str_=1.0):
        g = np.random.default_rng(seed); p, f = [], []; v = g.normal(size=(n, 3)); v /= np.linalg.norm(v, axis=1)[:, None]; m = s.lys_stoff((0.8, 0.88, 1), 1.0)
        for q in v:
            b = r * 0.00032 * str_ * (1 + min(3.2, .5 * g.pareto(2.2))); u = np.cross(q, [0.3, 0.5, 0.81]); u /= np.linalg.norm(u); w = np.cross(q, u); i = len(p); p += [q * r + b * (math.cos(a) * u + math.sin(a) * w) for a in np.arange(6) * math.pi / 3]; f.append(tuple(range(i, i + 6)))
        o = s.flate(p, f, m); o.visible_shadow = False; o.visible_glossy = o.visible_diffuse = False; return o
    # ---- kamera og bilde ----
    def se(s, fra, mot, brennvidde=50): s.kam.location = fra; s.kam.rotation_euler = (Vector([float(q) for q in mot]) - Vector(fra)).to_track_quat("-Z", "Y").to_euler(); s.kam.data.lens = float(brennvidde)
    def ta(s, fil, bilde=True):
        if bilde: s.S.render.filepath = fil + ".png"; bpy.ops.render.render(write_still=True)
        bpy.context.view_layer.update()
        json.dump({k: [q.x, 1 - q.y, p[3] if len(p) > 3 else 1] for k, p in s.merker.items() for q in [world_to_camera_view(s.S, s.kam, Vector(p[:3]))]}, open(fil + ".json", "w"))   # et fjerde tall er hvor synlig merket er
class Strek:
    """Et rør med fast antall punkter. sett(punkter, radier) flytter det."""
    def __init__(s, sc, n, radius, mat): s.n = n; s.o = sc.ror([(i * 1e-3, 0, 0) for i in range(n)], radius, mat); s.k = s.o.data.splines[0]
    def sett(s, p, radier=None, synlig=True):
        s.o.hide_render = not synlig
        if not synlig: return
        p = np.asarray(p, float); q = np.linspace(0, len(p) - 1, s.n); i = np.minimum(q.astype(int), max(0, len(p) - 2)); f = (q - i)[:, None]; w = p[i] * (1 - f) + p[np.minimum(i + 1, len(p) - 1)] * f if len(p) != s.n else p
        s.k.points.foreach_set("co", np.hstack([w, np.ones((s.n, 1))]).astype(np.float32).ravel()); s.k.points.foreach_set("radius", np.broadcast_to(np.asarray(1.0 if radier is None else radier, np.float32), (s.n,)).copy()); s.o.data.update_tag()
class Vektor:
    """En pil som kan flyttes. Pila forsvinner når den er kortere enn hodet er tykt."""
    def __init__(s, sc, r, mat, hode): s.r, s.h = r, hode; s.k = sc.ror([(0, 0, 0), (0, 0, 1)], r, mat); s.hode = sc.dreid([(0, 0), (hode * r, 0), (0, hode * 2.2 * r)], mat, 32); s.hode.rotation_mode = "QUATERNION"
    def sett(s, fra, retning, stor=1.0):
        d = Vector(retning); L = d.length; vis = L > .02 and stor > .01
        for o in (s.k, s.hode): o.hide_render = not vis
        a = Vector(fra)
        if not vis: return a
        n = d / L; f = min(1, L * .6 / (s.h * 2.2 * s.r)) * stor; h = s.h * 2.2 * s.r * f; b = a + d; e = b - n * h * .9; pk = s.k.data.splines[0].points; pk[0].co = (*a, 1); pk[1].co = (*e, 1)
        for q in pk: q.radius = min(1, max(f, .35)) * stor
        s.k.data.update_tag(); s.hode.location = b - n * h; s.hode.scale = (f, f, f); s.hode.rotation_quaternion = n.to_track_quat("Z", "Y"); return b
def valg():
    a = sys.argv[sys.argv.index("--") + 1:]; os.makedirs(a[0], exist_ok=True); return a[0], a[1].split(",") if len(a) > 1 else None
def bane(nokler, t):
    """Myk kurve gjennom punktene [(tid, verdier …)]. Flat i endene."""
    T = [k[0] for k in nokler]; V = [np.array(k[1:], float) for k in nokler]
    if t <= T[0]: return V[0]
    if t >= T[-1]: return V[-1]
    i = max(j for j in range(len(T)) if T[j] <= t); h = T[i + 1] - T[i]; u = (t - T[i]) / h
    def m(j): return np.zeros_like(V[0]) if j in (0, len(T) - 1) else np.where((V[j + 1] - V[j]) * (V[j] - V[j - 1]) > 0, 2 * (V[j + 1] - V[j]) * (V[j] - V[j - 1]) / np.where(V[j + 1] - V[j - 1] == 0, 1, V[j + 1] - V[j - 1]) / ((T[j + 1] - T[j - 1]) / 2), 0)   # går aldri forbi punktene
    return (2 * u ** 3 - 3 * u ** 2 + 1) * V[i] + (u ** 3 - 2 * u ** 2 + u) * h * m(i) + (3 * u ** 2 - 2 * u ** 3) * V[i + 1] + (u ** 3 - u ** 2) * h * m(i + 1)
def rundt(az, el, avst, mot=(0, 0, 0)): a, e = math.radians(az), math.radians(el); return Vector([float(q) for q in mot]) + float(avst) * Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
