"""Scenene til introfilmen for Siste dråpe. Rendres av film_motor.py.
Skipene har samme form og farger som i spillet (nordlys() i draape-intro.js og skip() i draape-tegning.js). Lengder i meter."""
import random
from felles_scene import *
from film_plan import *
import jord_stoff as J
from film_stjerne import Glod
STRIPE = ((.014, .65, .32), (.037, .74, 1.0), (.10, .20, 1.0), (.46, .10, 1.0))
def gruppe(s, sted=(0, 0, 0), vri=(0, 0, 0)): o = s.nytt("gruppe", None); o.location = sted; o.rotation_euler = [math.radians(a) for a in vri]; return o
def nordlys(s, g, motor=1.0, lys=1.0, hull=False, luke=0.0, navn="NORDLYS", farger=STRIPE, skrogf=(.50, .55, .68), finnef=(.025, .11, .47), hver=False):
    """100 m langt med nesa mot +x. Vi ser det fra −y. Med hver=True har hvert vindu sitt eget lys (H["hver"]: x og styrken)."""
    H = dict(stripe=[], flammer=[], dorer=[], ruter=[], hver=[])
    skrog = s.stoff(skrogf, .55, .34); morkt = s.stoff((.045, .055, .12), .6, .4); fin = s.stoff(finnef, .3, .35); pr = [(0, -46.2), (9.2, -46.2), (10, -45)] + [(10 + 1.5 * (i / 10), -45 + 63 * i / 10) for i in range(1, 11)]
    pr += [(q[1], q[0]) for t in np.linspace(.04, 1, 26) for q in [((1 - t) ** 2 * 18 + 2 * t * (1 - t) * 42 + t * t * 51, (1 - t) ** 2 * 11.5 + 2 * t * (1 - t) * 10 + 0)]]; rad = lambda x: float(np.interp(x, [q[1] for q in pr], [q[0] for q in pr])); s.dreid(pr, skrog, 128, forelder=g, akse="x")
    for x in (-30, -12, 8, 26): s.ror([(x, rad(x) * 1.001 * math.cos(a), rad(x) * 1.001 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 96, endpoint=False)], .10, morkt, True, forelder=g)
    def paa(x, v, u=0.0): r = rad(x) + u; return (x, -r * math.cos(v), r * math.sin(v))   # punkt på skroget, v = 0 rett mot oss
    for side in (1, -1):   # nordlysstripa
        m = bpy.data.materials.new("stripe"); m.use_nodes = True; l = m.node_tree.links; n = m.node_tree.nodes; n.clear(); k, sp, mr, r, e, ut = (n.new("ShaderNode" + q) for q in ("TexCoord", "SeparateXYZ", "MapRange", "ValToRGB", "Emission", "OutputMaterial")); l.new(k.outputs["Object"], sp.inputs[0]); l.new(sp.outputs[0], mr.inputs[0]); mr.inputs[1].default_value = -45; mr.inputs[2].default_value = 45; l.new(mr.outputs[0], r.inputs[0]); el = r.color_ramp.elements; el.new(.33); el.new(.66)
        for q, (p_, f) in zip(el, zip((0, .33, .66, 1), farger)): q.position = p_; q.color = (*f, 1)
        l.new(r.outputs[0], e.inputs[0]); e.inputs[1].default_value = .25 + 1.5 * lys; H["stripe"].append(e.inputs[1]); l.new(e.outputs[0], ut.inputs[0]); p, f = [], []
        for x in np.linspace(-45, 46, 120):
            for v in (-.50, -.33): q = paa(x, v, .08); p.append((q[0], q[1] * side, q[2]))
        s.flate(p, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(119)], m, forelder=g)
    vindu, slukt = s.lys_stoff((1, .72, .32), 2.6 * lys), s.stoff((.03, .035, .06), .2, .2)
    H["vindu"] = next(q for q in vindu.node_tree.nodes if q.type == "EMISSION").inputs[1]
    def rute(x):
        if not hver: return vindu
        m = s.lys_stoff((1, .72, .32), 2.6 * lys); H["hver"].append((x, next(q for q in m.node_tree.nodes if q.type == "EMISSION").inputs[1])); return m
    for i in range(15):
        x = -39 + i * 4.6; m = rute(x) if i % 4 != 3 else slukt; c = Vector(paa(x, .34, .03)); n = Vector((0, c.y, c.z)).normalized(); a, b = Vector((1, 0, 0)), n.cross(Vector((1, 0, 0))); q = [c + (a * math.cos(w) + b * math.sin(w)) * .95 + n * .05 for w in np.arange(24) * 2 * math.pi / 24]; s.flate(q, [tuple(range(24))], m, forelder=g); s.ror(q, .16, morkt, True, forelder=g)
    s.boks((24, 9, 4.6), (-4, 0, 13.0), s.stoff((.17, .21, .34), .5, .35), 1.6, g)   # broa
    for i in range(6): s.boks((2.2, .3, 1.7), (-12.4 + i * 3.4, -4.5, 13.3), rute(-12.4 + i * 3.4), 0, g)
    fr = s.stoff((.006, .03, .13), .2, .08, .15, (.05, .2, .6))   # frontruta
    p, f = [], []
    for x in np.linspace(35, 46.5, 14):
        for v in np.linspace(.08, .75 - .4 * (x - 35) / 11.5, 8): p.append(paa(x, v, .07))
    s.flate(p, [(8 * i + j, 8 * i + j + 1, 8 * i + j + 9, 8 * i + j + 8) for i in range(13) for j in range(7)], fr, True, g)
    for z in (-6.0, 6.0):   # motorene
        for y in (-5.0, 5.0):
            s.dreid([(2.0, -44), (3.3, -51.5), (3.0, -51.5), (1.8, -46)], morkt, 48, (0, y, z), g, akse="x")
            if motor:
                s.dreid([(0, -47.5), (2.4, -47.5), (0, -47.4)], s.lys_stoff((.35, .75, 1), 9), 32, (0, y, z), g, akse="x")
                for rr, L, fa, al in ((2.7, 42, (.05, .22, 1), .10), (2.0, 30, (.12, .42, 1), .22), (1.2, 19, (.5, .85, 1), .65)): H["flammer"].append(s.dreid([(rr * (1 - t) ** .8 * (1 + .25 * math.sin(3 * t)), -51 - L * motor * t) for t in np.linspace(0, 1, 18)], s.lys_stoff(fa, 1.0, al), 32, (0, y, z), g, akse="x"))
    for vinkel in (90, -90, 0, 180):   # finnene
        w = math.radians(vinkel); u = (math.cos(w), math.sin(w)); q = [(-40, 9), (-47, 22), (-34, 22), (-19, 10)]; t = (-u[1] * .5, u[0] * .5); s.flate([(x, u[0] * r + k * t[0], u[1] * r + k * t[1]) for k in (-1, 1) for x, r in q], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], fin, forelder=g)
    t = bpy.data.curves.new("navn", "FONT"); t.body = navn; t.size = 6.6; t.align_x = "CENTER"; t.align_y = "CENTER"; t.shear = .25; t.extrude = .05; t.offset = .10; t.font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Black.ttf"); o = s.nytt("navn", t, s.stoff((.012, .02, .085), .2, .4), g); o.location = (9, -11.62, -.2); o.rotation_euler = (math.radians(90), 0, 0)
    # Luka i buken: mørk åpning, varmt lys og to dører som glir fra hverandre
    if luke: s.boks((20, 11, .4), (-5, 0, -11.2), s.stoff((.02, .015, .01), 0, .8, 1.6, (1, .55, .18)), 0, g); [s.boks((.7, 11.6, .9), (x, 0, -11.35), s.lys_stoff((1, .62, .12), 2.2), .1, g) for x in (-15.3, 5.3)]
    for m in (-1, 1): H["dorer"].append((m, s.boks((10.2, 11.4, .5), (-5 + m * (5.1 + 10 * luke), 0, -11.3), s.stoff((.09, .11, .20), .6, .4), .12, g)))
    if hull:
        c = Vector(paa(-24, .62, .12)); n = Vector((0, c.y, c.z)).normalized(); a, b = Vector((1, 0, 0)), n.cross(Vector((1, 0, 0))); random.seed(4); q = [c + (a * math.cos(w) + b * math.sin(w)) * (2.4 if i % 2 else 4.1 + random.random()) for i, w in enumerate(np.arange(18) * 2 * math.pi / 18)]; H["hull"] = [s.flate(q, [tuple(range(18))], s.lys_stoff((1, .30, .05), 2.0), forelder=g), s.flate([c + n * .1 + (x - c) * .8 for x in q], [tuple(range(18))], s.stoff((0, 0, 0), 0, 1), forelder=g)]; H["c"], H["n"] = c, n
    return H
def draapen(s, g, motor=0.0):
    """Landingsfartøyet, rundt 7 m høyt med beina i z = 0. Vinduet peker mot −y."""
    hv = s.stoff((.78, .81, .90), .35, .30); mo = s.stoff((.05, .06, .13), .7, .35); me = s.stoff((.55, .60, .75), .8, .3); pr = [(0, 1.9), (1.7, 1.9), (2.35, 2.5), (2.42, 3.6), (2.3, 4.8), (1.95, 6.0), (1.35, 7.0), (.65, 7.65), (0, 7.9)]
    xs = [q[1] for q in pr]; tett = [(max(0, float(np.interp(z, xs, [q[0] for q in pr]))), z) for z in np.linspace(1.9, 7.9, 60)]; o = s.dreid([(0, 1.9)] + tett, hv, 96, forelder=g); m = o.modifiers.new("glatt", "SMOOTH"); m.iterations = 6; rr = lambda z: float(np.interp(z, xs, [q[0] for q in pr])); s.dreid([(rr(z) + .035, z) for z in np.linspace(2.95, 3.65, 8)], s.stoff((.95, .24, .05), .1, .4, .15), 96, forelder=g); s.dreid([(rr(3.95) + .03, 3.9), (rr(3.95) + .03, 4.0)], mo, 96, forelder=g)
    v = gruppe(s, (0, -rr(5.2) + .20, 5.2), (0, 0, 0)); v.parent = g; ring = s.dreid([(1.02, 0), (1.38, 0), (1.38, .34), (1.02, .42), (1.02, 0)], mo, 64, forelder=v); ring.rotation_euler = (math.radians(90), 0, 0); gl = s.dreid([(1.05 * math.sin(a), .42 * math.cos(a) - .05) for a in np.linspace(math.pi / 2, 0, 14)], s.stoff((.02, .20, .50), .1, .05, .9, (.05, .40, .85)), 64, forelder=v); gl.rotation_euler = (math.radians(90), 0, 0)
    s.dreid([(.7, 2.1), (1.25, .85), (1.1, .85), (.6, 1.9)], mo, 48, forelder=g)
    for i in range(4):
        w = math.radians(45 + 90 * i); u = Vector((math.cos(w), math.sin(w), 0)); s.ror([u * 1.8 + Vector((0, 0, 3.4)), u * 3.3 + Vector((0, 0, .25))], .16, me, forelder=g); s.ror([u * 1.2 + Vector((0, 0, 2.0)), u * 2.7 + Vector((0, 0, 1.35))], .10, me, forelder=g); f = s.dreid([(0, 0), (.62, 0), (.55, .18), (0, .24)], me, 32, u * 3.35, g)
    for x, fa in ((-1, (1, .05, .05)), (1, (.05, 1, .25))): s.kule(.15, (x * 2.42, -.5, 3.0), s.lys_stoff(fa, 6), 16, g)
    fl = []
    if motor:
        for rr_, L, fa, al in ((1.25, 9.5, (1, .22, .03), .22), (.9, 7, (1, .50, .10), .45), (.5, 4.5, (1, .88, .6), 1.3)): fl.append(s.dreid([(rr_ * (1 - t) ** .7 * (1 + .5 * math.sin(math.pi * min(1, 2 * t))), .9 - L * motor * t) for t in np.linspace(0, 1, 20)], s.lys_stoff(fa, 1.3, al), 40, forelder=g))
        d = bpy.data.lights.new("m", "POINT"); d.energy = 9000 * motor; d.color = (1, .55, .25); d.shadow_soft_size = 1; o = s.nytt("m", d, None, g); o.location = (0, 0, -3); return fl, d
def krater(d, r):   # høydeprofil: skål med kant, d er avstanden fra sentrum
    t = d / r; return np.where(t < 1, .20 * r * (t ** 2 - 1) + .055 * r, .055 * r * np.exp(-((t - 1) / .28) ** 1.0 * 1.0)) * (t < 2.6)
def maane(s, sted, R, seed=1, n=420):
    g = np.random.default_rng(seed); la, lo = np.meshgrid(np.linspace(0, math.pi, n), np.linspace(0, 2 * math.pi, 2 * n, endpoint=False), indexing="ij"); p = np.stack([np.sin(la) * np.cos(lo), np.sin(la) * np.sin(lo), np.cos(la)], -1); h = np.zeros(la.shape); c = g.normal(size=(700, 3)); c /= np.linalg.norm(c, axis=1)[:, None]; r = np.clip(.010 * (g.pareto(1.5, 700) + 1), 0, .20)
    for q, k in zip(c, r): d = np.arccos(np.clip(p @ q, -1, 1)); h += krater(d, k) * .55
    p = p * (R * (1 + h))[..., None]; N = 2 * n; i = np.arange(n - 1)[:, None] * N + np.arange(N)[None]; j = np.arange(n - 1)[:, None] * N + (np.arange(N)[None] + 1) % N; o = s.flate(p.reshape(-1, 3), np.stack([i, i + N, j + N, j], -1).reshape(-1, 4).tolist(), maanestoff(s, 5 / R), True); o.location = sted; return o
def maanestoff(s, skala):
    m = s.stoff((.32, .32, .34), 0, .95); n, l = m.node_tree.nodes, m.node_tree.links; k, a, r, b = (n.new("ShaderNode" + q) for q in ("TexCoord", "TexNoise", "ValToRGB", "Bump")); l.new(k.outputs["Object"], a.inputs["Vector"]); a.inputs["Scale"].default_value = skala; a.inputs["Detail"].default_value = 14; a.inputs["Roughness"].default_value = .65; r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = (.10, .10, .115, 1); r.color_ramp.elements[1].position = .66; r.color_ramp.elements[1].color = (.40, .39, .40, 1); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], n["Principled BSDF"].inputs["Base Color"]); f = n.new("ShaderNodeTexNoise"); f.inputs["Scale"].default_value = skala * 14; f.inputs["Detail"].default_value = 10; l.new(k.outputs["Object"], f.inputs["Vector"]); l.new(f.outputs[0], b.inputs["Height"]); b.inputs["Strength"].default_value = .35; b.inputs["Distance"].default_value = .25 / skala; l.new(b.outputs[0], n["Principled BSDF"].inputs["Normal"]); return m
def ny(himmel=(.0012, .0020, .0065), punkter=36): s = Scene(1920, 1080, punkter, himmel, "AgX"); s.S.view_settings.look = "AgX - Punchy"; s.S.view_settings.exposure = .35; return s
def flakk(t, n=1): return .5 + .5 * math.sin(37 * t + n) * math.sin(23 * t + 2 * n) * math.sin(11 * t)
def brenn(H, t, st=1.0):
    for i, f in enumerate(H["flammer"]): k = max(.001, st * (.90 + .16 * flakk(t, i))); f.scale = (k, .3 + .7 * min(1, st), .3 + .7 * min(1, st)); f.location.x = -51 * (1 - k); f.hide_render = st < .03
def lys_i(H, v): H["vindu"].default_value = 2.6 * v; [setattr(q, "default_value", .25 + 1.5 * v) for q in H["stripe"]]
def sollys(s, a=3.4, b=.35): s.lampe((-260, -300, 260), (0, 0, 0), a, .01, (1, .96, .9), True); s.lampe((200, -100, -160), (0, 0, 0), b, .5, (.45, .6, 1), True)
def hjem(o):
    s = ny(); s.stjerner(2600, seed=4, str_=1.15); g = gruppe(s, (0, 0, 0), (3, -4, -20)); H = nordlys(s, g); m = maane(s, (128, 420, -118), 118); j = s.kule(15, (-20, 760, 178), J.jord(s), 64); j.rotation_euler = (math.radians(15), 0, math.radians(-105)); sollys(s)
    def sett(t): i = t - o.fra; x, y, z, a, b, c, l = bane([(o.fra - 1, 128, -112, -30, 34, -10, 4, 30), (o.til - 1.2, 66, -130, -8, 6, 0, 3, 37), (o.til + 1, 50, -132, -3, 0, 0, 3, 38)], t); brenn(H, t); g.location = (-14 + 2.6 * i, 0, 0); s.se((x, y, z), (a, b, c), l); s.merker = {}
    return s, sett
def stille(o):
    s = ny(); s.stjerner(2600, seed=9, str_=1.15); g = gruppe(s); H = nordlys(s, g); sollys(s, 2.6, .6); r = s.kule(.62, (13, -4.6, 10.7), s.lys_stoff((1, .04, .02), 1), 24, g); e = next(q for q in r.data.materials[0].node_tree.nodes if q.type == "EMISSION").inputs[1]; d = bpy.data.lights.new("v", "POINT"); d.color = (1, .05, .02); d.shadow_soft_size = .5; q = s.nytt("v", d); q.location = (13, -7.6, 13.2)
    def sett(t): i = t - o.fra; u = i / o.varighet; x = 40 - 26 * myk(u * .8 + .1); s.se((x + 7, -39 + 3 * u, 9 + 5 * u), (x - 7, -9, 2 + 1.6 * u), 30); p = klem((i - 3.2) / .1) * (1 if (i - 3.2) % .9 < .42 else .03); e.default_value = .15 + 14 * p; d.energy = 9000 * p; brenn(H, t); s.merker = {}
    return s, sett
def treff(o):
    s = ny(); s.stjerner(2600, seed=4, str_=1.15); g = gruppe(s, (0, 0, 0), (6, 5, 14)); H = nordlys(s, g, 1, 1, True); bpy.context.view_layer.update(); c, n = g.matrix_world @ H["c"], (g.matrix_world.to_3x3() @ H["n"]).normalized(); random.seed(8); v = lambda k: (n + Vector((random.gauss(0, k), random.gauss(0, k), random.gauss(0, k)))).normalized(); T0 = 1.0
    gn, gl, bi = s.lys_stoff((1, .50, .12), 7), s.stoff((1, .55, .08), .25, .15, .9, (1, .50, .06)), s.stoff((.35, .38, .5), .8, .35); gni = [(v(.55), random.expovariate(1 / 13) + 3, .6 + 2.6 * random.random(), s.strek(2, .05 + .06 * random.random(), gn)) for _ in range(150)]; dr = [(v(.17), 3 + 36 * random.random() ** 1.3, .16 + .55 * random.random() ** 2) for _ in range(130)]; dro = [s.kule(1, (0, 0, 0), gl, 14) for _ in dr]; biter = []
    for _ in range(26): q = s.boks((1.6 * random.random() + .4, 1.2 * random.random() + .3, .12), (0, 0, 0), bi, .02); biter.append((v(.7), 5 + 22 * random.random(), [6 * random.random() for _ in range(3)], q))
    ild = Glod(s, (1, .62, .25), 3); d = bpy.data.lights.new("p", "POINT"); d.color = (1, .50, .18); d.shadow_soft_size = 1.5; q = s.nytt("p", d); q.location = c + n * 7; met = s.kule(1.5, (0, 0, 0), s.stoff((.30, .22, .16), .1, .9, .5, (1, .35, .08)), 10); hale_ = s.strek(30, .9, s.lys_stoff((1, .55, .2), 2.5, .5)); inn = (n + Vector((-.25, -.35, .30))).normalized(); sollys(s, 1.5, .3); random.seed(5); rist = [(random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1)) for _ in range(400)]
    def sett(t):
        i = t - o.fra; f = i - T0; etter = f >= 0; a = max(0, -f) * 210; met.location = c + inn * a; met.hide_render = etter; hale_.sett([c + inn * (a + 26 * k) for k in np.linspace(0, 1, 30)], np.linspace(1.2, .05, 30), not etter); [setattr(q, "hide_render", not etter) for q in H["hull"]]; fram = lambda L, k=1.6: L * (1 - math.exp(-k * max(f, 0))) * 1.25
        for r, L, l, q in gni: y = fram(L, 2.4); q.sett([c + r * y, c + r * (y + l * math.exp(-.5 * max(f, 0)))], max(.05, 1 - max(f, 0) / (1.2 + L / 14)), bool(etter and f < 1.1 + L / 14))
        for (r, L, k), q in zip(dr, dro): y = fram(L, .9); q.location = c + r * y; q.scale = [k * min(1, max(f, .01) * 3)] * 3; q.hide_render = not etter
        for r, L, w, q in biter: q.location = c + r * fram(L, .8) * 1.3; q.rotation_euler = [x + 1.5 * f for x in w]; q.hide_render = not etter
        k = math.exp(-2.2 * f) if etter else 0; ild.sett(c + n * 2, 5 + 9 * (1 - math.exp(-6 * max(f, 0))), 5 * k if k > .02 else 0); d.energy = 260000 * (3.2 * k + .30 * etter * (.7 + .5 * flakk(t))); lys_i(H, 1 if f < .05 else max(.0, 1 - f / 2.4) * (.25 + .75 * (flakk(1.7 * t) > .45))); brenn(H, t, 1 if not etter else max(0, 1 - f / 1.2) * (.5 + .5 * flakk(2 * t))); x, y, z = rist[int(t * FPS) % 400]; w = 1.3 * math.exp(-3 * f) if etter else 0; g.rotation_euler = [math.radians(q) for q in (6 + 3 * (1 - math.exp(-max(f, 0))), 5 - 2 * (1 - math.exp(-max(f, 0))), 14)]; s.se((-72 + 3 * i + w * x, -78 + w * y, 30 + w * z), (-15 + w * x, 0, 11 + w * z), 34); s.merker = {}
    return s, sett
def lekkasje(o):
    s = ny(); s.stjerner(2600, seed=13, str_=1.15); g = gruppe(s, (0, 0, 0), (9, 3, 14)); H = nordlys(s, g, 0, 0, True); lys_i(H, .03); bpy.context.view_layer.update(); c, n = g.matrix_world @ H["c"], (g.matrix_world.to_3x3() @ H["n"]).normalized(); gl = s.stoff((1, .50, .05), .35, .08, .16, (1, .42, .03)); q = gl.node_tree.nodes["Principled BSDF"].inputs; q["Transmission Weight"].default_value = .65; q["IOR"].default_value = 1.25; q["Metallic"].default_value = 0; random.seed(12); side = n.cross(Vector((0, 0, 1))).normalized(); opp = side.cross(n); dr = []
    for k in range(230): dr.append((random.uniform(4, 150), random.gauss(0, .055), random.gauss(0, .055), .22 + .75 * random.random() ** 2, 6.28 * random.random(), s.kule(1, (0, 0, 0), gl, 20)))
    for q in dr[:]:
        if abs(q[0] - 46) < 14 and math.hypot(q[1], q[2]) * q[0] < 4.2 or q[0] > 50 and q[0] < 64: q[5].hide_render = True; dr.remove(q)   # ingen foran dråpen vi følger
    hoved = s.kule(1, (0, 0, 0), gl, 64); d = bpy.data.lights.new("p", "POINT"); d.color = (1, .45, .15); d.energy = 60000; d.shadow_soft_size = 1.5; q = s.nytt("p", d); q.location = c + n * 5; sollys(s, 2.8, .5)
    def sett(t):
        i = t - o.fra; av = 46 + 5.0 * i; p = c + n * av + side * .3 * i
        for L, a, b, r, f, q in dr: y = 4 + (L - 4 + 5.0 * i) % 150; q.location = c + n * y + side * a * y + opp * b * y; w = .10 * math.sin(3 * t + f); q.scale = (r * (1 + w), r * (1 - w), r)
        w = .07 * math.sin(3.2 * t); hoved.location = p; hoved.scale = (1.5 * (1 + w), 1.5 * (1 - w), 1.5 * (1 + .04 * math.sin(4 * t))); k = p + n * (11 - .3 * i) - side * (4.2 - .3 * i) + opp * (1.6); s.se(k, p.lerp(c, .16) + opp * .8, 31); d.energy = 60000 * (.7 + .5 * flakk(t)); s.merker = {}
    return s, sett
def slipp(o):
    s = ny(); s.stjerner(2600, seed=9, str_=1.15); g = gruppe(s); H = nordlys(s, g, 0, .30, False, 1.0); lys_i(H, .25); d = gruppe(s, (-5, -1, -27.5), (0, 0, 10)); draapen(s, d); maane(s, (-35, 330, -92), 84, 3); L = s.lampe((-5, 0, -11.9), (-5, 0, -30), 5200, 9, (1, .60, .25)); s.lampe((-200, -260, -30), (0, 0, 0), 1.5, .01, (.85, .92, 1), True); s.lampe((240, -60, -80), (0, 0, 0), .5, .4, (.45, .6, 1), True)
    def sett(t):
        i = t - o.fra; u = mellom(i, .5, 2.8); [setattr(q.location, "x", -5 + m * (5.1 + 10 * u)) for m, q in H["dorer"]]; L.data.energy = 5200 * u; f = mellom(i, 2.4, 8.2); d.location = (-5, -1, -10.8 - 16.7 * f); d.rotation_euler = (0, 0, math.radians(10 - 14 * f)); [setattr(b, "hide_render", f < .001) for b in d.children_recursive if b.type != "EMPTY"]; k = i / o.varighet; s.se((19 - 3 * k, -41 + 3 * k, -31 + 1.5 * k), (-2.5 + 1.0 * k, 0, -15.8 - 2.8 * k), 33); s.merker = {}
    return s, sett
def pilot(o):
    s = ny(); s.stjerner(2600, seed=9, str_=1.15); g = gruppe(s); H = nordlys(s, g, 0, .2, True, 1.0); lys_i(H, .12); d = gruppe(s); fl, li = draapen(s, d, .9); maane(s, (-35, 330, -92), 84, 3); s.lampe((-5, 0, -11.9), (-5, 0, -30), 5200, 9, (1, .60, .25)); s.lampe((-220, -260, 60), (0, 0, 0), 2.4, .01, (1, .96, .9), True); s.lampe((240, -160, -80), (0, 0, 0), .7, .4, (.45, .6, 1), True)
    def sett(t):
        i = t - o.fra; v = mellom(i, .2, 1.6); a = max(0, i - 1.5); st = mellom(i, 1.4, 1.8); y = 7 * i + 9 * a ** 2; p = Vector((-5 + 1.2 * i, -4 - y, -29 - .42 * y)); d.location = p; d.rotation_euler = (math.radians(62 * v), 0, math.radians(-16 * v)); [(setattr(f, "scale", (1, 1, max(.001, st * (.9 + .2 * flakk(t, n))))), setattr(f, "location", (0, 0, .9 * (1 - st * (.9 + .2 * flakk(t, n))))), setattr(f, "hide_render", st < .02)) for n, f in enumerate(fl)]; li.energy = 8000 * st
        k = p + Vector((14 - 1.0 * i, -21 - 1.5 * i, -4.5)); s.se(k, p + Vector((-1.5, 6 + 3 * a, 4.2 + 1.1 * a)), 30); s.merker = {}
    return s, sett
def maanen(o):
    s = ny(); s.stjerner(2600, seed=12, str_=1.15); r = np.random.default_rng(6); n = 620; X = np.linspace(-1, 1, n); Y = np.linspace(0, 1, n); x, y = np.meshgrid(X, Y); y = 420 * y ** 1.8 - 30; x = x * (55 + .85 * (y + 30)); h = np.zeros_like(x)
    for _ in range(520): a = 30 * r.random() ** .5; yy = -20 + 440 * r.random() ** 1.3; xx = (2 * r.random() - 1) * (55 + .85 * (yy + 30)); k = min(34, (1.1 + .012 * yy) * (r.pareto(1.6) + 1)); d = np.hypot(x - xx, y - yy); h += krater(d, k) * (np.hypot(xx, yy - 12) > k + 9)
    for q in range(7): f = .012 * 2 ** q; ph = r.random(6) * 6.28; h += 3.2 / 2 ** q * (np.sin(f * x * 6 + ph[0] + 1.7 * np.sin(f * y * 4 + ph[1])) * np.sin(f * y * 5 + ph[2] + 1.3 * np.sin(f * x * 3 + ph[3]))) * np.clip((np.hypot(x, y - 12) - 5) / 40, .02, 1)
    h += 46 * np.exp(-((x + 150) / 85) ** 2 - ((y - 330) / 60) ** 2) + 30 * np.exp(-((x - 60) / 70) ** 2 - ((y - 370) / 40) ** 2) + 34 * np.exp(-((x - 230) / 60) ** 2 - ((y - 340) / 50) ** 2); i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)[None]).reshape(-1); s.flate(np.stack([x, y, h], -1).reshape(-1, 3), np.stack([i, i + 1, i + n + 1, i + n], -1).tolist(), maanestoff(s, .07), True)
    d = gruppe(s, (0, 12, 9.5), (0, 0, -18)); fl, li = draapen(s, d, .85); j = s.kule(46, (225, 900, 262), J.jord(s), 96); j.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .7
    s.lampe((-300, -120, 130), (0, 0, 0), 3.2, .009, (1, .97, .92), True); s.lampe((100, -300, 200), (0, 0, 0), .10, .5, (.4, .6, 1), True)
    def sett(t):
        i = t - o.fra; u = 1 - (1 - klem(i / (o.varighet - .8))) ** 2.2; z = 58 - 48.5 * u; d.location = (-5 + 5 * u, 12, z); d.rotation_euler = (0, math.radians(7 * (1 - u) * math.sin(1.1 * i)), math.radians(-30 + 12 * u)); st = .55 + .45 * u
        for q, f in enumerate(fl): k = st * (.9 + .2 * flakk(t, q)); f.scale = (1, 1, k); f.location = (0, 0, .9 * (1 - k))
        li.energy = 9000 * st * (.85 + .3 * flakk(t)); j.location = (225, 900, 205 + 57 * u); j.rotation_euler = (math.radians(20), 0, math.radians(-112 + 1.2 * i)); s.se((3, -38, 9 - 2.5 * u), (3.4, 40, 40 - 24.4 * u), 27 + 3 * u); s.merker = {}
    return s, sett
OPPTAK = [("hjem", "hjem", hjem), ("stille", "stille", stille), ("treff", "treff", treff), ("lekkasje", "lekkasje", lekkasje), ("draapen", "draapen", slipp), ("pilot", "pilot", pilot), ("maanen", "maanen", maanen)]
