"""Scenene til «Stjernas liv». Rendres av film_motor.py."""
import random
from felles_scene import *
from film_plan import *
from jord_stoff import jord
def node(m, type_, **inn):
    n = m.node_tree.nodes.new(type_)
    for k, v in inn.items(): n.inputs[k.replace("_", " ")].default_value = v
    return n
def nytt_stoff(navn): m = bpy.data.materials.new(navn); m.use_nodes = True; m.node_tree.nodes.clear(); return m, m.node_tree.links
def rampe(m, *stopp, brått=False):
    r = m.node_tree.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements
    while len(e) < len(stopp): e.new(.5)
    for q, (p, f) in zip(e, stopp): q.position = p; q.color = (*f, 1)
    return r
def matte(m, op, x, y=0.0, z=None):
    n = node(m, "ShaderNodeMath"); n.operation = op
    for i, q in enumerate((x, y) if z is None else (x, y, z)):
        if hasattr(q, "is_linked"): m.node_tree.links.new(q, n.inputs[i])
        else: n.inputs[i].default_value = q
    return n
class Overflate:
    """Glødende overflate med granulasjon, og mørkere mot kanten (randfordunkling). tid(w) får gassen til å bevege seg."""
    def __init__(o, mork, lys_, kant, skala=5, styrke=1.0, forvri=1.5):
        m, l = nytt_stoff("stjerne"); o.m = m; k = node(m, "ShaderNodeTexCoord"); a = node(m, "ShaderNodeTexNoise"); a.noise_dimensions = "4D"; [setattr(a.inputs[n], "default_value", v) for n, v in (("Scale", skala), ("Detail", 9), ("Roughness", .62), ("Distortion", forvri))]; b = node(m, "ShaderNodeTexVoronoi"); b.voronoi_dimensions = "4D"; b.inputs["Scale"].default_value = skala * 7; o.a, o.b = a, b; l.new(k.outputs["Object"], a.inputs["Vector"]); l.new(k.outputs["Object"], b.inputs["Vector"])
        q = matte(m, "MULTIPLY_ADD", b.outputs["Distance"], -.16, a.outputs[0]); o.r = rampe(m, (.30, mork), (.62, lys_)); l.new(q.outputs[0], o.r.inputs[0]); v = node(m, "ShaderNodeLayerWeight", Blend=.42); x = m.node_tree.nodes.new("ShaderNodeMixRGB"); x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; o.kr = rampe(m, (0, (1, 1, 1)), (.95, kant)); l.new(v.outputs["Facing"], o.kr.inputs[0]); l.new(o.r.outputs[0], x.inputs[1]); l.new(o.kr.outputs[0], x.inputs[2]); o.e = node(m, "ShaderNodeEmission", Strength=styrke); l.new(x.outputs[0], o.e.inputs[0]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(o.e.outputs[0], ut.inputs[0])
    def tid(o, w): o.a.inputs["W"].default_value = w; o.b.inputs["W"].default_value = 3 * w
    def farge(o, a, b, u):
        for e, x, y in ((o.r.color_ramp.elements[0], a[0], b[0]), (o.r.color_ramp.elements[1], a[1], b[1]), (o.kr.color_ramp.elements[1], a[2], b[2])): e.color = (*[p + (q - p) * u for p, q in zip(x, y)], 1)
class Glod:
    """Lysende kule uten kant: sterkest i midten, borte ytterst."""
    def __init__(g, s, farge, spiss=2.5):
        m, l = nytt_stoff("glod"); v = node(m, "ShaderNodeLayerWeight", Blend=.5); a = matte(m, "POWER", matte(m, "SUBTRACT", 1.0, v.outputs["Facing"]).outputs[0], spiss); g.m = matte(m, "MULTIPLY", a.outputs[0], 1.0); l.new(a.outputs[0], g.m.inputs[0]); e = node(m, "ShaderNodeEmission"); e.inputs[0].default_value = (*farge, 1); l.new(g.m.outputs[0], e.inputs[1]); q = node(m, "ShaderNodeAddShader"); tr = node(m, "ShaderNodeBsdfTransparent"); l.new(e.outputs[0], q.inputs[0]); l.new(tr.outputs[0], q.inputs[1]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(q.outputs[0], ut.inputs[0]); g.o = s.kule(1, (0, 0, 0), m, 48); g.o.visible_shadow = False
    def sett(g, sted, r, styrke): g.o.location = sted; g.o.scale = [max(r, 1e-3)] * 3; g.o.hide_render = bool(styrke <= .002); g.m.inputs[1].default_value = styrke
SOL = ((1.0, .42, .05), (1.0, .86, .38), (.75, .30, .08)); ROD = ((.50, .035, .004), (1.0, .34, .05), (.50, .10, .03)); BLA = ((.30, .52, 1.0), (.78, .90, 1.0), (.22, .40, .95))
def himmel(o):
    """Orion med riktige retninger (rektascensjon og deklinasjon), og så inn mot Betelgeuse."""
    s = Scene(punkter=16, himmel=(.0010, .0014, .0035)); s.stjerner(2600, seed=11, str_=.55); D = 1000; st = dict(Betelgeuse=(88.79, 7.41, 3.4, (1, .42, .14)), Rigel=(78.63, -8.20, 3.6, (.62, .78, 1)), Bellatrix=(81.28, 6.35, 2.4, (.70, .82, 1)), Mintaka=(83.0, -.30, 2.0, (.72, .84, 1)), Alnilam=(84.05, -1.20, 2.4, (.72, .84, 1)), Alnitak=(85.19, -1.94, 2.2, (.72, .84, 1)), Saiph=(86.94, -9.67, 2.2, (.72, .84, 1)))
    ret = lambda ra, de: Vector((math.cos(math.radians(de)) * math.cos(math.radians(ra)), math.cos(math.radians(de)) * math.sin(math.radians(ra)), math.sin(math.radians(de)))); p = {n: ret(a, b) * D for n, (a, b, *_) in st.items()}; sm = Overflate(*ROD, skala=2.0, styrke=1.15); BET = s.kule(1, p["Betelgeuse"], sm.m, 64)
    for n, (_, _, r, f) in st.items():
        if n != "Betelgeuse": s.kule(r, p[n], s.lys_stoff(f, 1.6), 24)
    m = s.lys_stoff((.05, .085, .17)); lin = [(s.strek(2, .30, m), p[a].lerp(p[b], .04), p[a].lerp(p[b], .96)) for a, b in (("Betelgeuse", "Bellatrix"), ("Betelgeuse", "Alnitak"), ("Bellatrix", "Mintaka"), ("Mintaka", "Alnilam"), ("Alnilam", "Alnitak"), ("Alnitak", "Saiph"), ("Mintaka", "Rigel"))]
    gl = {n: Glod(s, f, 4) for n, (_, _, _, f) in st.items()}
    c = ret(83.7, -1.0) * D
    def sett(t):
        i = t - o.fra; k = mellom(i, 2.2, o.varighet + .6); mot = c.lerp(p["Betelgeuse"], myk(k * 2.0)); s.se((0, 0, 0), mot, 34.5 * (620 / 34.5) ** k); [q.sett([x, y], (1 - mellom(k, .1, .45)), k < .45) for q, x, y in lin]; [g.sett(p[n] * .97, st[n][2] * 4.2, (.55 + .15 * math.sin(3 * i + 5 * st[n][0])) * (1 - .8 * k)) for n, g in gl.items()]; BET.scale = [3.6 + 6.5 * k] * 3; sm.tid(.06 * i); bort = 1 - mellom(k, .25, .5); s.merker = {"Betelgeuse": (*(p["Betelgeuse"] + Vector((0, 0, 17 - 6 * k))), mellom(i, .6, 1.3)), "Rigel": (*(p["Rigel"] - Vector((0, 0, 17))), mellom(i, .6, 1.3) * bort), "Orion": (*(ret(88.6, -2.5) * D), mellom(i, .6, 1.3) * bort)}
    return s, sett
def sky(o):
    """Gassky som trekker seg sammen. I «stov» er det en ny sky, dannet av restene."""
    ny_ = o.scener[0]["navn"] and o.fra >= o.S["stov"]["fra"] - .01; s = Scene(punkter=26, himmel=(.0010, .0014, .0035), visning="AgX"); s.S.cycles.volume_step_rate = 1.6; s.S.cycles.volume_max_steps = 110; s.stjerner(2200, seed=11 + 6 * ny_, str_=.9)
    m, l = nytt_stoff("sky"); k = node(m, "ShaderNodeTexCoord"); st = node(m, "ShaderNodeMapping"); l.new(k.outputs["Object"], st.inputs[0]); a = node(m, "ShaderNodeTexNoise"); a.noise_dimensions = "4D"; [setattr(a.inputs[n], "default_value", v) for n, v in (("Scale", 1.25), ("Detail", 9), ("Roughness", .60), ("Distortion", .9))]; l.new(st.outputs[0], a.inputs["Vector"])
    ln = node(m, "ShaderNodeVectorMath"); ln.operation = "LENGTH"; ek = node(m, "ShaderNodeMapping"); l.new(k.outputs["Object"], ek.inputs[0]); l.new(ek.outputs[0], ln.inputs[0]); tett = matte(m, "MAXIMUM", matte(m, "SUBTRACT", a.outputs[0], matte(m, "MULTIPLY_ADD", ln.outputs["Value"], .34, .36).outputs[0]).outputs[0], 0).outputs[0]
    fr = rampe(m, (.42, (.10, .22, .75)), (.50, (.62, .13, .42)), (.60, (1.0, .38, .14))) if not ny_ else rampe(m, (.42, (.05, .50, .62)), (.50, (.20, .30, .85)), (.60, (1.0, .42, .20))); b = node(m, "ShaderNodeTexNoise", Scale=.42, Detail=3); l.new(k.outputs["Object"], b.inputs["Vector"]); l.new(b.outputs[0], fr.inputs[0])
    p = node(m, "ShaderNodeVolumePrincipled", Anisotropy=.35); l.new(matte(m, "MULTIPLY", tett, 9.0).outputs[0], p.inputs["Density"]); p.inputs["Color"].default_value = (.62, .55, .60, 1); l.new(fr.outputs[0], p.inputs["Emission Color"]); em = matte(m, "MULTIPLY", tett, .55); l.new(em.outputs[0], p.inputs["Emission Strength"]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(p.outputs[0], ut.inputs["Volume"]); s.boks((17, 6.5, 7.5), (0, 0, 0), m, 0); C = (.3, -.6, .1); L = []
    for sted, w, f, r in ((C, 520, (1, .62, .30), .10), ((-3.6, .5, .8), 170, (.55, .70, 1), .05), ((3.9, .3, -.6), 130, (1, .5, .55), .05)): d = bpy.data.lights.new("p", "POINT"); d.energy = w; d.color = f; d.shadow_soft_size = r; q = s.nytt("p", d); q.location = sted; L.append(d)
    gl = s.lys_stoff((1, .85, .6), 30); ku = s.kule(1, C, gl, 32); V0 = o.S["varme"]["fra"]
    def sett(t):
        i = t - o.fra; k = klem(i / o.varighet); g = mellom(t, V0 - .8, V0 + 4.8) if not ny_ else mellom(i, 1.0, o.varighet); z = 1 + .42 * myk(k); st.inputs["Scale"].default_value = (.30 * z, .42 * z, .42 * z); ek.inputs["Scale"].default_value = (.120 * z, .33 * z, .30 * z); a.inputs["W"].default_value = .05 * i + 7 * ny_; L[0].energy = 5 + 640 * g; em.inputs[1].default_value = .75 - .2 * g; r = .012 + .09 * g; ku.scale = (r, r, r); ku.hide_render = g < .15; av = 15.5 - 4.2 * myk(k); w = .10 * (k - .5); s.se((av * math.sin(w), -av * math.cos(w), .4), (.15 * k, 0, 0), 48); s.merker = {}
    return s, sett
# ---------- Atomkjerner ----------
def klynge(n):
    """Tett pakkede kuler rundt sentrum."""
    if n == 1: return [Vector((0, 0, 0))]
    if n == 4: return [Vector(q) * .60 for q in ((1, 1, 1), (-1, -1, 1), (-1, 1, -1), (1, -1, -1))]
    g = np.random.default_rng(n); p = g.normal(size=(n, 3)) * 2
    for _ in range(4000):
        d = p[:, None] - p[None]; a = np.linalg.norm(d, axis=2) + np.eye(n) * 9; k = np.clip(1.72 - a, 0, None); p += .25 * (d / a[..., None] * k[..., None]).sum(1) - .02 * p
    return [Vector(q) for q in p - p.mean(0)]
class Kjerne:
    R = .34
    def __init__(k, s, prot, noyt, P_, N_):
        n = prot + noyt; k.o = s.nytt("kjerne", None); typ = [i * prot // n != (i + 1) * prot // n for i in range(n)]
        for q, p in zip(klynge(n), typ): s.kule(k.R, q * k.R, P_ if p else N_, 20, k.o)
    def sett(k, sted, vri=0.0, skala=1.0): k.o.location = sted; k.o.rotation_euler = (vri, .7 * vri, .4 * vri); k.o.scale = [max(skala, 1e-4)] * 3; [setattr(b, "hide_render", skala < .01) for b in k.o.children]
def kjernen(o):
    he = o.S["helium"]["fra"] - .01 <= o.fra; s = Scene(punkter=24, himmel=(.03, .009, .002)); pl = Overflate((.10, .018, .002), (.62, .20, .03), (1, 1, 1), skala=.13, styrke=.33, forvri=1.6); s.flate([(-30, 20, -14), (30, 20, -14), (30, 20, 14), (-30, 20, 14)], [(0, 1, 2, 3)], pl.m); s.lampe((-6, -9, 8), (0, 0, 0), 900, 6, (1, .85, .6)); s.lampe((7, -4, -5), (0, 0, 0), 500, 6, (1, .55, .25)); P_, N_ = s.stoff((.92, .17, .05), 0, .32, .35), s.stoff((.42, .48, .62), 0, .32, .12); random.seed(5)
    bak = []
    for i in range(46): k = Kjerne(s, *((2, 2) if he else (1, 0)), P_, N_); bak.append((k, Vector((random.uniform(-9, 9), random.uniform(3, 15), random.uniform(-4, 4))), Vector((random.gauss(0, 1.5), random.gauss(0, .5), random.gauss(0, 1.2)))))
    blink = [Glod(s, (1, .60, .22), 3.5) for _ in range(2)]
    def reaksjon(tid, sted, inn, ut, fart=3.2, slutt=None): return dict(tid=tid, sted=Vector(sted), inn=[(Kjerne(s, *q, P_, N_), Vector(r).normalized()) for q, r in inn], ut=Kjerne(s, *ut, P_, N_), fart=fart, slutt=slutt)
    if he: R = [reaksjon(2.6, (-1.6, 0, 0), [((2, 2), (-1, -.1, .5)), ((2, 2), (1, .1, .55)), ((2, 2), (.05, -.1, -1))], (6, 6)), reaksjon(4.9, (1.3, 0, 0), [((2, 2), (1, -.05, .25))], (8, 8))]
    else: R = [reaksjon(3.2, (-1.7, 0, .2), [((1, 0), q) for q in ((-1, 0, .6), (1, .1, .7), (-.6, -.1, -1), (.9, 0, -.7))], (2, 2)), reaksjon(6.4, (2.3, .6, -.2), [((1, 0), q) for q in ((-1, 0, -.6), (1, .1, .5), (-.4, -.1, 1), (.6, 0, -1))], (2, 2))]
    def sett(t):
        i = t - o.fra; s.merker = {}; pl.tid(.12 * i)
        for k, p, v in bak: q = p + v * i * .55; k.sett(Vector(((q.x + 9) % 18 - 9, q.y, (q.z + 4) % 8 - 4)), i * .8)
        for n, r in enumerate(R):
            d = r["tid"] - i; c = r["sted"].copy()
            if he and n == 1: c = Vector((1.3, 0, 0))
            for j, (k, ret) in enumerate(r["inn"]): av = .40 + r["fart"] * max(0, d) ** 1.05; k.sett(c + ret * av + ret.cross(Vector((0, 1, 0))) * .35 * math.sin(2 * d + j), 1.4 * i + j, 1 if d > 0 else 0)
            u = r["ut"]; vis = d <= 0
            if he and n == 0: sted = Vector((-1.6, 0, 0)).lerp(Vector((1.0, 0, 0)), mellom(i, 3.2, 4.85)); vis = vis and i < 4.9
            else: sted = c + Vector((.12, -.1, .06)) * max(0, -d)
            u.sett(sted, .9 * i, 1 + .25 * math.exp(4 * d) if vis else 0); f = -d
            blink[n].sett(c - Vector((0, 1.2, 0)), 1.1 + 2.4 * max(f, 0) ** .6, 2.2 * klem(1 - f / .9) ** 2 if f >= 0 else 0)
            if vis and -d > .3: s.merker["O" if he and n else "C" if he else "He" if n == 0 else "He2"] = (*(sted + Vector((0, 0, 1.45 if he else .95))), mellom(-d, .3, .8))
        k = i / o.varighet; s.se((-.6 + 1.2 * k, -11.5 + 1.0 * k, .5), (.2, 0, 0), 40)
    return s, sett
# ---------- Oppskåret stjerne ----------
W0, W1 = math.radians(-32), math.radians(-32 - 90 + 360); PROF = lambda R: [(R * math.sin(math.pi * i / 90), -R * math.cos(math.pi * i / 90)) for i in range(91)]
def snitt(s, R, stopp, uro=.07, bratt=False):
    m, l = nytt_stoff("snitt"); k = node(m, "ShaderNodeTexCoord"); ln = node(m, "ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(k.outputs["Object"], ln.inputs[0]); a = node(m, "ShaderNodeTexNoise"); a.noise_dimensions = "4D"; [setattr(a.inputs[n], "default_value", v) for n, v in (("Scale", 5), ("Detail", 8), ("Distortion", 2.0))]; l.new(k.outputs["Object"], a.inputs["Vector"]); q = matte(m, "MULTIPLY_ADD", a.outputs[0], uro, matte(m, "MULTIPLY_ADD", ln.outputs["Value"], 1 / R, -uro / 2).outputs[0]); r = rampe(m, *stopp)
    if bratt: r.color_ramp.interpolation = "CONSTANT"
    l.new(q.outputs[0], r.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=1); l.new(r.outputs[0], e.inputs[0]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], ut.inputs[0]); prof = PROF(R); fl = [s.flate([(0, 0, 0)] + [(b * math.cos(w), b * math.sin(w), h) for b, h in prof], [(0, i, i + 1) for i in range(1, 91)], m) for w in (W0, W1)]; return a, e, fl
KAM = Vector((3.0, -13.4, 2.6)); SE = (-KAM).normalized(); HY = SE.cross(Vector((0, 0, 1))).normalized(); OP = HY.cross(SE)
def likevekt(o):
    s = Scene(punkter=20, himmel=(.0015, .002, .005)); s.stjerner(1500, seed=7); R = 2.0; ov = Overflate(*SOL, skala=2.6); s.dreid(PROF(R), ov.m, 260, fra=W0, til=W1); a, _, _ = snitt(s, R, ((0, (1, 1, .92)), (.20, (1, .95, .62)), (.29, (1, .70, .16)), (.68, (.95, .36, .03)), (.73, (.80, .22, .02)), (1, (.62, .13, .01)))); inn, utp = s.lys_stoff((.16, .50, 1.0)), s.lys_stoff((1, 1, .9)); IN = [(HY * math.cos(v) + OP * math.sin(v), s.vektor(.042, inn)) for v in np.radians(22.5 + 45 * np.arange(8))]; UT = [(Vector((math.cos(w) * math.cos(v), math.sin(w) * math.cos(v), math.sin(v))), s.vektor(.042, utp)) for w in (W0, W1) for v in np.radians((38, -38))]
    def sett(t):
        i = t - o.fra; ov.tid(.07 * i); a.inputs["W"].default_value = .10 * i; g1, g2 = mellom(i, .6, 1.5), mellom(i, 2.3, 3.2); p = 1 + .05 * math.sin(2.2 * i)
        for n, v in IN: v.sett(n * (3.02 * p) - SE * .55, n * -.80 * g1)
        for n, v in UT: v.sett(n * (.72 * p) - SE * .10, n * .90 * g2)
        s.merker = {}; s.se(KAM, (0, 0, 0), 36 * 14 / 16.4)
    return s, sett
def lok(o):
    """Tung stjerne med lag som i en løk. Så faller jernkjernen sammen."""
    s = Scene(punkter=20, himmel=(.0010, .0014, .0035)); s.stjerner(2200, seed=21); R = 2.0; ov = Overflate(*ROD, skala=1.6); sk = s.dreid(PROF(R), ov.m, 260, fra=W0, til=W1); a, e, fl = snitt(s, R, ((0, (.50, .56, .66)), (.20, (.80, .30, .75)), (.34, (.20, .55, 1.0)), (.49, (.16, .80, .45)), (.65, (1.0, .85, .25)), (.82, (.95, .28, .06))), .012, True); jern = s.kule(1, (0, 0, 0), s.stoff((.42, .47, .55), .8, .3, .35, (.6, .7, .9)), 48); s.lampe((3, -12, 6), (0, 0, 0), 700, 4); S0 = o.S["supernova"]["fra"]; glod = Glod(s, (.80, .90, 1), 2)
    def sett(t):
        i = t - o.fra; f = t - S0; ov.tid(.05 * i); k = mellom(f, 2.5, 3.2) ** 2; r = .40 * (1 - .93 * k); jern.scale = (r, r, r); a.inputs["W"].default_value = .02 * i; glod.sett(-SE * .5, .34 + 7 * mellom(f, 4.0, 5.0), 1.6 * k + 6 * mellom(f, 4.2, 5.0)); z = 1 - .06 * mellom(f, 2.9, 4.2); [setattr(q, "scale", (z, z, z)) for q in (sk, *fl)]; s.merker = {"Jern": (0, -.75, -.12, mellom(i, 1.0, 1.7) * (1 - mellom(f, 1.8, 2.4)))}; av = 1 - .10 * mellom(f, -2, 2.4); s.se(KAM * av, (0, 0, 0), 36 * 14 / 16.4)
    return s, sett
def skall(o):
    """Utkastet gass: supernova og planetarisk tåke."""
    tåke = o.S["dverg"]["fra"] - .01 <= o.fra < o.S["dverg"]["fra"] + 1; s = Scene(punkter=26, himmel=(.0010, .0014, .0035), visning="AgX"); s.stjerner(2200, seed=21 + 4 * tåke); s.S.view_settings.look = "AgX - Punchy" if tåke else "None"; s.S.cycles.volume_max_steps = 120; s.S.cycles.volume_step_rate = 1.5; m, l = nytt_stoff("skall"); k = node(m, "ShaderNodeTexCoord"); ln = node(m, "ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(k.outputs["Object"], ln.inputs[0]); no = node(m, "ShaderNodeVectorMath"); no.operation = "NORMALIZE"; l.new(k.outputs["Object"], no.inputs[0])
    M = lambda *q: matte(m, *q).outputs[0]
    a = node(m, "ShaderNodeTexNoise", Scale=1.9 if not tåke else 1.0, Detail=8 if not tåke else 3, Roughness=.55, Distortion=.6); l.new(no.outputs[0], a.inputs["Vector"]); b = node(m, "ShaderNodeTexNoise"); b.noise_dimensions = "4D"; [setattr(b.inputs[n], "default_value", v) for n, v in (("Scale", 2.6), ("Detail", 10), ("Roughness", .68), ("Distortion", 1.3))]; l.new(k.outputs["Object"], b.inputs["Vector"]); r = ln.outputs["Value"]
    rad = M("MULTIPLY_ADD", a.outputs[0], 1.7 if not tåke else .8, 1.05 if not tåke else 1.5); av = M("DIVIDE", M("SUBTRACT", r, rad), .24 if not tåke else .34); sk = M("EXPONENT", M("MULTIPLY", M("MULTIPLY", av, av), -1.0)); tr = M("POWER", M("MAXIMUM", M("MULTIPLY", M("SUBTRACT", b.outputs[0], .50 if not tåke else .40), 5.2 if not tåke else 3.0), 0.0), 1.6 if not tåke else 1.1); indre = M("EXPONENT", M("MULTIPLY", M("MULTIPLY", r, r), -1.5 if not tåke else -.55)); styrke = matte(m, "MULTIPLY", M("ADD", M("MULTIPLY", M("MULTIPLY", sk, M("ADD", tr, .035)), 4.2 if not tåke else 1.6), M("MULTIPLY", M("MULTIPLY", indre, M("ADD", tr, .16)), 1.3 if not tåke else .55)), 1.0)
    f = rampe(m, (.0, (.75, .90, 1)), (.26, (.12, .55, .95)), (.48, (.50, .22, .75)), (.66, (1, .30, .06)), (.90, (.85, .05, .02))) if not tåke else rampe(m, (.0, (.25, .55, 1)), (.40, (.05, .75, .70)), (.62, (.15, .85, .45)), (.76, (1, .45, .10)), (.95, (.90, .08, .05))); l.new(M("DIVIDE", r, 2.6), f.inputs[0]); e = node(m, "ShaderNodeEmission"); l.new(f.outputs[0], e.inputs[0]); l.new(styrke.outputs[0], e.inputs[1]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], ut.inputs["Volume"]); bo = s.boks((5.8, 5.8, 5.8), (0, 0, 0), m, 0); kj = s.kule(1, (0, 0, 0), s.lys_stoff((.8, .9, 1), 60 if not tåke else 8), 32); bl = Glod(s, (.85, .93, 1), 2)
    def sett(t):
        i = t - o.fra; g = klem(i / o.varighet)
        if tåke: z = .45 + .70 * (1 - (1 - g) ** 1.6); styrke.inputs[1].default_value = .75 * z ** -2; r = .16 * (1 - .75 * g)
        else: z = .16 + 1.16 * (1 - math.exp(-1.0 * i)); styrke.inputs[1].default_value = min(6, .85 * z ** -2.2); r = .05
        bo.scale = (z, z, z); b.inputs["W"].default_value = .10 * i; kj.scale = (r, r, r); q = klem(1 - i / 1.6) if not tåke else 0; bl.sett((0, -3, 0), 7, 8 * q ** 3); w = math.radians(8 * g); s.se((14 * math.sin(w), -14 * math.cos(w), 1.2), (0, 0, 0), 36 * 14 / 14.6); s.merker = {}
    return s, sett
# ---------- Stjerner på rad, og sammenligninger ----------
def sola(o):
    s = Scene(punkter=20, himmel=(.0010, .0014, .0035)); s.stjerner(1800, seed=3); ov = Overflate(*SOL, skala=3.2); k = s.kule(2, (0, 0, 0), ov.m, 128)
    def sett(t): i = t - o.fra; ov.tid(.06 * i); k.rotation_euler = (0, 0, .03 * i); s.se((0, -14 + .10 * i, 0), (0, 0, 0), 36 * 14 / 15.5); s.merker = {}
    return s, sett
def masse(o):
    """Sola og en stjerne med 20 solmasser. Den store har rundt seks ganger så stor radius."""
    s = Scene(punkter=20, himmel=(.0010, .0014, .0035)); s.stjerner(1800, seed=6); a, b = Overflate(*SOL, skala=3.2), Overflate(*BLA, skala=2.0, forvri=2.0); s.kule(.42, (-4.2, 0, 0), a.m, 96); k = s.kule(2.52, (1.8, 0, 0), b.m, 160)
    def sett(t): i = t - o.fra; a.tid(.05 * i); b.tid(.12 * i); k.rotation_euler = (0, 0, .05 * i); u = mellom(i, .3, 1.0); s.se((0, -14, .0), (0, 0, 0), 36 * 14 / (16.2 - .6 * i / o.varighet)); s.merker = {"Sola": (-4.2, 0, -.95, u), "20 solmasser": (5.9, 0, -1.7, u)}
    return s, sett
def kjempe(o):
    """Sola vokser til 200 ganger radien. Sola i dag står ved siden av, i samme målestokk."""
    s = Scene(punkter=20, himmel=(.0010, .0012, .003)); s.stjerner(2200, seed=3, r=9000); ov = Overflate(*SOL, skala=3.2, forvri=2.2); k = s.kule(1, (0, 0, 0), ov.m, 200); p = (9.2, 0, 1.6); ov2 = Overflate(*SOL, skala=3.2, forvri=2.2); s.kule(1, p, ov2.m, 96).scale = (.2, .2, .2)
    def sett(t):
        i = t - o.fra; g = mellom(i, 3.0, o.varighet - 1.6); R = .2 * 200 ** g; hoyre = 8.2 - 2.8 * g; k.scale = (R, R, R); k.location = (hoyre - R, 0, 1.6 - (.24 * R)); ov.farge(SOL, ROD, mellom(g, .15, .8)); ov.tid(.05 * i); ov2.tid(.05 * i); br = 3.2 * (29 / 3.2) ** mellom(g, .0, .72); mx = 8.6 * (1 - mellom(g, .05, .72)); mz = 1.6 * (1 - mellom(g, .1, .72)); s.se((mx, -85, mz), (mx, 0, mz), 36 * 85 / br); s.merker = {"sol": (p[0], 0, p[2] - .2 - .032 * br, mellom(i, .5, 1.2)), "kjempe": (hoyre - R, 0, 1.6 - .2 - .032 * br, mellom(i, .5, 1.2) * (1 - mellom(g, .02, .12)))}
    return s, sett
def hvitdverg(o):
    s = Scene(punkter=28, himmel=(.0008, .0011, .003)); s.stjerner(1800, seed=8); j = s.kule(1, (-1.9, 0, 0), jord(s), 96); m = Overflate((.72, .84, 1), (1, 1, 1), (.60, .76, 1), skala=1.5, styrke=1.15); s.kule(1.25, (1.9, 0, 0), m.m, 96); s.lampe((6, -9, 3), (-1.9, 0, 0), 2.6, .02, sol=True); s.lampe((1.9, 0, 0), (-1.9, 0, 0), 60, 1, (.8, .9, 1))
    def sett(t): i = t - o.fra; j.rotation_euler = (0, 0, -2.2 + .08 * i); m.tid(.04 * i); u = mellom(i, .4, 1.0); s.merker = {"Jorda": (-1.9, 0, -1.42, u), "Hvit dverg": (1.9, 0, -1.62, u)}; s.se((0, -13.4, 4), (0, 0, -.15), 36 * 14 / (11.6 - .1 * i))
    return s, sett
def noytron(o):
    """Nøytronstjerne med 24 km diameter over lysene fra en by (lengder i km)."""
    s = Scene(punkter=24, himmel=(.0008, .0012, .0035)); s.stjerner(1500, seed=15); g = np.random.default_rng(3); s.boks((400, 400, .2), (0, 0, -.1), s.stoff((.004, .006, .012), 0, .6), 0); p, f, p2, f2 = [], [], [], []; sent = g.normal(size=(9, 2)) * (20, 16) + (0, 6); vei = g.uniform(0, math.pi, 9)
    for n in range(7000):
        c = g.integers(9); r = g.exponential(6.5); q = np.array([math.cos(vei[c]), math.sin(vei[c])]); n_ = np.array([-q[1], q[0]]); a, b = g.normal() * r, g.normal() * r
        if g.random() < .8: a, b = (round(a / 1.2) * 1.2, b) if g.random() < .5 else (a, round(b / 1.2) * 1.2)
        x, y = sent[c] + q * a + n_ * b; r = .075 * (1 + min(3, g.pareto(3))); P_, F_ = (p, f) if g.random() < .8 else (p2, f2); i = len(P_); P_ += [(x + r, y, .05), (x, y + r, .05), (x - r, y, .05), (x, y - r, .05)]; F_.append((i, i + 1, i + 2, i + 3))
    s.flate(p, f, s.lys_stoff((1, .55, .18), 2.0)); s.flate(p2, f2, s.lys_stoff((.8, .9, 1), 2.0)); m = Overflate((.35, .60, 1), (.92, .97, 1), (.45, .66, 1), skala=1.4, styrke=1.25); k = s.kule(12, (0, 8, 21), m.m, 128); s.lampe((0, 8, 8), (0, 8, 0), 9000, 18, (.6, .8, 1))
    def sett(t): i = t - o.fra; m.tid(.10 * i); k.rotation_euler = (0, 0, 1.2 * i); w = math.radians(-6 + 3 * i); s.se((95 * math.sin(w), -95 * math.cos(w), 22), (0, 4, 14.5), 36 * 95 / 100); s.merker = {"24 km": (15.5, 8, 21, mellom(i, .4, 1.0))}
    return s, sett
def morgen(o):
    """Jorda i soloppgang."""
    s = Scene(punkter=28, himmel=(.0006, .0009, .0022)); s.stjerner(1800, seed=18); j = s.kule(1, (0, 0, 0), jord(s), 160); m, l = nytt_stoff("luft"); v = node(m, "ShaderNodeLayerWeight", Blend=.25); r = rampe(m, (.0, (0, 0, 0)), (.55, (.02, .09, .30)), (.85, (.12, .38, 1.0)), (1, (0, 0, 0))); l.new(v.outputs["Facing"], r.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=.55); l.new(r.outputs[0], e.inputs[0]); a = node(m, "ShaderNodeAddShader"); tr = node(m, "ShaderNodeBsdfTransparent"); l.new(e.outputs[0], a.inputs[0]); l.new(tr.outputs[0], a.inputs[1]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(a.outputs[0], ut.inputs[0]); s.kule(1.025, (0, 0, 0), m, 128); sol = s.lampe((8, 6, 2), (0, 0, 0), 4.0, .01, (1, .95, .88), True); s.lampe((-4, -8, 2), (0, 0, 0), .05, .5, (.5, .7, 1), True)
    def sett(t): i = t - o.fra; u = i / o.varighet; w = math.radians(28 - 82 * myk(u)); sol.rotation_euler = (-Vector((math.cos(w), math.sin(w), .25))).to_track_quat("-Z", "Y").to_euler(); j.rotation_euler = (0, 0, -1.95 + .05 * i); s.se((0, -6.7 + .5 * u, 2.7), (0, 0, .06), 36 * 7.2 / 6.4); s.merker = {}
    return s, sett
def rader(o):
    """Livet til en lett og en tung stjerne, side om side. Størrelsene er ikke i samme målestokk."""
    s = Scene(punkter=20, himmel=(.0012, .0016, .004)); s.stjerner(1500, seed=14); L = {}
    for navn, x, z, r, f, st in (("Sola", -5.0, 1.55, .55, SOL, 1), ("Rød kjempe", -.6, 1.55, 1.06, ROD, 1), ("Hvit dverg", 4.4, 1.55, .16, ((.72, .84, 1), (1, 1, 1), (.6, .76, 1)), 1.3), ("Tung stjerne", -5.0, -1.45, .85, BLA, 1), ("Superkjempe", -1.6, -1.45, 1.14, ROD, 1), ("Nøytronstjerne", 4.4, -1.45, .10, ((.35, .6, 1), (.9, .96, 1), (.45, .66, 1)), 1.4)): m = Overflate(*f, skala=2.6, styrke=st); L[navn] = (s.kule(1, (x, 0, z), m.m, 96), m, r, x, z)
    gs = Glod(s, (1, .60, .25), 2.2); g = [s.lys_stoff((1, .62, .22), 2, .8), s.lys_stoff((.75, .88, 1), 2.4, .9)]; random.seed(2); sn = [s.strek(2, .008 + .012 * random.random(), g[i % 2]) for i in range(70)]; ret = [(math.cos(a), math.sin(a), .35 + .75 * random.random()) for a in np.linspace(0, 2 * math.pi, 70, endpoint=False)]; pil = [(s.vektor(.022, s.lys_stoff((.30, .36, .50))), a, b, z) for a, b, z in ((-4.0, -2.2, 1.55), (1.0, 3.8, 1.55), (-3.8, -3.25, -1.45), (.0, .75, -1.45), (3.1, 3.9, -1.45))]; TID = {"Sola": .5, "Rød kjempe": 1.5, "Hvit dverg": 2.5, "Tung stjerne": 3.3, "Superkjempe": 4.1, "Supernova": 4.8, "Nøytronstjerne": 5.5}; PT = (1.2, 2.2, 3.8, 4.6, 5.3)
    def sett(t):
        i = t - o.fra; s.merker = {}
        for n, (k, m, r, x, z) in L.items(): u = mellom(i, TID[n], TID[n] + .7); m.tid(.06 * i + x); k.scale = [max(1e-3, r * u)] * 3; k.hide_render = u < .01; s.merker[n] = (x, 0, z - max(r, .45) - .36, u)
        u = mellom(i, TID["Supernova"], TID["Supernova"] + .5); s.merker["Supernova"] = (1.95, 0, -1.45 - 1.66, u)
        gs.sett((1.95, -.3, -1.45), 1.15 * u, 1.9 * u)
        for q, (a, b, l) in zip(sn, ret): v = u * (1 + .05 * math.sin(3 * i + 9 * l)); q.sett([(1.95 + a * .10 * v, 0, -1.45 + b * .10 * v), (1.95 + a * l * 1.1 * v, 0, -1.45 + b * l * 1.1 * v)], None, u > .02)
        for (v, a, b, z), pt in zip(pil, PT): v.sett((a, 0, z), ((b - a) * mellom(i, pt, pt + .5), 0, 0))
        s.se((0, -14, -.15), (0, 0, -.15), 36 * 14 / 16.8)
    return s, sett
OPPTAK = [("apning", "apning", himmel), ("sky", "varme", sky), ("fusjon", "fusjon", kjernen), ("likevekt", "likevekt", likevekt), ("sola", "sola", sola), ("masse", "masse", masse), ("kjempe", "kjempe", kjempe), ("helium", "helium", kjernen), ("dverg", "dverg:0.42", skall), ("dverg:0.42", "dverg", hvitdverg), ("jern", "supernova:0.5", lok), ("supernova:0.5", "supernova", skall), ("rest", "rest:0.55", noytron), ("rest:0.55", "rest", None), ("stov", "stov:0.5", sky), ("stov:0.5", "stov", morgen), ("husk", "husk", rader)]
