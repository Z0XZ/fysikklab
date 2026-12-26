"""Scenene til «Drivhuseffekten». Rendres av film_motor.py. Gult er sollys, rødt er infrarødt og fiolett er ultrafiolett i alle scenene."""
from f1_felles import *
from jord_stoff import jord
GULT, RODT, LILLA = (1.0, .60, .08), (1.0, .07, .02), (.42, .10, 1.0)
class Foton:
    """Bølgepakke som går i retningen d."""
    N = 72
    def __init__(f, s, mat, bolge=.34, amp=.13, lengde=1.5, r=.030): f.k = s.strek(f.N, r, mat); f.k.o.visible_shadow = False; f.b, f.a, f.L = bolge, amp, lengde; f.x = np.linspace(-.5, .5, f.N); f.env = np.cos(math.pi * f.x) ** 2
    def sett(f, sted, d, u=1.0, opp=(0, -1, .001)):
        d = Vector(d).normalized(); v = d.cross(Vector(opp)); v = (v if v.length > .01 else Vector((1, 0, 0))).normalized(); x = f.x * f.L * max(u, .01); f.k.sett(np.array(sted)[None] + x[:, None] * np.array(d)[None] + (f.a * u * f.env * np.sin(2 * math.pi * x / f.b))[:, None] * np.array(v)[None], .25 + .75 * f.env, u > .02)
class Strom:
    """Fotoner som går langs knekkede veier. En reise er (start, punkter, farge)."""
    def __init__(q, s, reiser, fart, stoff, **kw): q.r = reiser; q.v = fart; q.f = {}; q.s = s; q.st = stoff; q.kw = kw; q.p = {}
    def sett(q, t):
        bruk = dict.fromkeys(q.st, 0)
        for t0, pk, fa in q.r:
            pk = [Vector(p) for p in pk]; l = [(b - a).length for a, b in zip(pk, pk[1:])]; d = (t - t0) * q.v; L = sum(l)
            if not 0 < d < L: continue
            u = min(1, d / .5, (L - d) / .5); k = 0; e = d
            while e > l[k]: e -= l[k]; k += 1
            P = q.p.setdefault(fa, [])
            if bruk[fa] >= len(P): P.append(Foton(q.s, q.st[fa], **{**dict(bolge=dict(g=.26, r=.46, l=.15).get(fa, .3)), **q.kw}))
            P[bruk[fa]].sett(pk[k] + (pk[k + 1] - pk[k]) * (e / l[k]), pk[k + 1] - pk[k], u); bruk[fa] += 1
        for fa, P in q.p.items():
            for f in P[bruk[fa]:]: f.k.sett(None, None, False)
def stoffer(s): return dict(g=s.lys_stoff(GULT, 1.5), r=s.lys_stoff(RODT, 1.5), l=s.lys_stoff(LILLA, 1.6))
def luftkant(s, r, farge=((.02, .09, .30), (.12, .38, 1.0)), styrke=.7):
    m, l = nytt_stoff("luft"); v = node(m, "ShaderNodeLayerWeight", Blend=.25); c = rampe(m, (.0, (0, 0, 0)), (.55, farge[0]), (.85, farge[1]), (1, (0, 0, 0))); l.new(v.outputs["Facing"], c.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=styrke); l.new(c.outputs[0], e.inputs[0]); a = node(m, "ShaderNodeAddShader"); tr = node(m, "ShaderNodeBsdfTransparent"); l.new(e.outputs[0], a.inputs[0]); l.new(tr.outputs[0], a.inputs[1]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(a.outputs[0], ut.inputs[0]); o = s.kule(r, (0, 0, 0), m, 128); o.visible_shadow = False; return e
def kloden(o):
    S = o.S; n = o.navn(o.fra + .01); s = scene(26, (.0006, .0009, .0022), "None", .5); s.stjerner(1800, seed=18); jm = jord(s); prins(jm)["Roughness"].default_value = .95; prins(jm)["Specular IOR Level"].default_value = .12; j = s.kule(1, (0, 0, 0), jm, 160); luftkant(s, 1.035); s.lampe((-9, -5, 3), (0, 0, 0), 4.2, .01, (1, .97, .92), True); s.lampe((8, -6, -2), (0, 0, 0), .35, .4, (.5, .65, 1), True); st = stoffer(s); g = np.random.default_rng(5); R = []
    sol = Vector((-9, -3.2, 2.4)).normalized()
    if n in ("ozon", "husk"):
        v = sol.cross(Vector((0, 0, 1))).normalized(); w = sol.cross(v); lag = 1.22
        for k in range(150):
            a, b = g.uniform(-.92, .92, 2); 
            if a * a + b * b > .85: continue
            r = v * a + w * b; treff = lambda rad: r + sol * math.sqrt(rad ** 2 - a * a - b * b); lill = n == "ozon" and k % 2 == 0; t0 = o.fra - 1.5 + k * .115; slutt = treff(lag if lill else 1.01); R.append((t0, [slutt + sol * 3.6, slutt], "l" if lill else "g"))
        if n == "husk" or n == "ozon":
            for k in range(150):
                d = g.normal(size=3); d[1] = -.4 * abs(d[1]); d = Vector(d).normalized(); t0 = (o.fra + 6.2 if n == "ozon" else o.fra + 1.2) + k * (.10 if n == "ozon" else .08)
                R.append((t0, [d * 1.02, d * 3.4], "r"))
        q = s.kule(lag, (0, 0, 0), s.lys_stoff((.16, .03, .42), .5, .22), 96) if n == "ozon" else None
        if q: q.visible_shadow = False; luftkant(s, lag * 1.01, ((.08, .02, .25), (.45, .16, 1.0)), .9)
    fl = Strom(s, R, 1.15, st, amp=.045, lengde=.55, r=.0105)
    for f in ("b",): fl.kw["bolge"] = .13
    kam = dict(apning=[(o.fra, -62, 14, 3.1, .55, .30, 40), (o.til, -88, 10, 5.6, 0, 0, 40)], ozon=[(o.fra, -96, 10, 7.6, -.35, .05, 48), (o.til, -88, 8, 7.2, -.35, .05, 48)], husk=[(o.fra, -92, 12, 7.6, -.2, .05, 48), (o.til, -78, 8, 7.0, 0, 0, 48)])[n]
    def sett(t):
        i = t - o.fra; j.rotation_euler = (0, 0, math.radians(172 + 2.2 * i)); fl.sett(t); az, el, av, x, z, li = bane(kam, t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), li); s.merker = {"ozonlaget": (.62, -.5, 1.28, mellom(i, 3.2, 4.0))} if n == "ozon" else {}
    return s, sett
# ---------- Bakken og lufta sett fra siden ----------
def bakgrunn(s, *stopp, y=7, z=(-1, 9.5), x=22):
    m, l = nytt_stoff("himmel"); k = node(m, "ShaderNodeNewGeometry"); p = node(m, "ShaderNodeSeparateXYZ"); l.new(k.outputs["Position"], p.inputs[0]); q = matte(m, "MULTIPLY_ADD", p.outputs[2], 1 / (z[1] - z[0]), -z[0] / (z[1] - z[0])); r = rampe(m, *stopp); l.new(q.outputs[0], r.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=1); l.new(r.outputs[0], e.inputs[0]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], ut.inputs[0]); s.flate([(-x, y, z[0] - 6), (x, y, z[0] - 6), (x, y, z[1] + 8), (-x, y, z[1] + 8)], [(0, 1, 2, 3)], m); return r
def landskapet(s, seed=3):
    """Bølgete bakke med trær og et hus."""
    g = np.random.default_rng(seed); h = lambda x, y: .22 * math.sin(.55 * x + .4) + .16 * math.sin(.9 * x + 1.3 * y) + .10 * y; X, Y = np.linspace(-15, 15, 121), np.linspace(-2.6, 6.5, 40); p = [(x, y, h(x, y)) for y in Y for x in X]; nx = len(X); f = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(len(Y) - 1) for i in range(nx - 1)]; gress = s.stoff((.055, .16, .045), 0, .8, .0, (1, .08, .02)); s.flate(p, f, gress, True); jordm = s.stoff((.085, .045, .025), 0, .9, .0, (1, .08, .02)); q = [(x, -2.6, h(x, -2.6)) for x in X] + [(x, -2.6, -3) for x in X]; s.flate(q, [(i, i + 1, nx + i + 1, nx + i) for i in range(nx - 1)], jordm)
    st, kr = s.stoff((.10, .05, .025), 0, .8), s.stoff((.03, .12, .05), 0, .8)
    for _ in range(26):
        x, y = g.uniform(-12, 12), g.uniform(-1.2, 4.5); z = h(x, y); a = g.uniform(.55, 1.0)
        if abs(x - 3.6) < 1.3 and y < 2: continue
        s.ror([(x, y, z), (x, y, z + .3 * a)], .05 * a, st); [s.dreid([(0, 0), ((.36 - .09 * k) * a, 0), (0, .62 * a)], kr, 14, (x, y, z + (.22 + .30 * k) * a)) for k in range(3)]
    z = h(3.6, .2); s.boks((1.2, .9, .7), (3.6, .2, z + .30), s.stoff((.60, .10, .06), 0, .6), .02); t = s.stoff((.06, .065, .08), 0, .6); s.flate([(2.9, -.35, z + .62), (4.3, -.35, z + .62), (4.3, .75, z + .62), (2.9, .75, z + .62), (2.9, .2, z + 1.15), (4.3, .2, z + 1.15)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], t); [s.boks((.22, .02, .26), (3.6 + d, -.26, z + .34), s.lys_stoff((1, .62, .22), 1.6), 0) for d in (-.32, .32)]
    return h, prins(gress), prins(jordm)
def sky(s, sted, st, seed):
    g = np.random.default_rng(seed); m = s.stoff((.92, .94, 1), 0, .9, .10, (.8, .88, 1)); k = gruppe(s, sted)
    for a in range(16): x = g.uniform(-1.5, 1.5); r = (.62 - .22 * abs(x)) * g.uniform(.7, 1.05); s.kule(r, (x, g.uniform(-.3, .3), g.uniform(-.05, .25) + .3 * r), m, 24, k)
    k.scale = (st, st, st * .8); return k
def bakken(o):
    n0 = o.navn(o.fra + .01); s = scene(22, (.03, .05, .10), "None", .3); bakgrunn(s, (0, (.16, .32, .62)), (.42, (.05, .13, .36)), (.78, (.010, .024, .085)), (1, (.0015, .003, .010))); h, G, J = landskapet(s); s.lampe((-8, -9, 11), (0, 0, 0), 3.2, .02, (1, .95, .86), True); s.lampe((6, -10, 5), (0, 0, 2), 260, 7, (.6, .75, 1)); sk = [sky(s, (-3.9, .4, 4.3), 1.0, 1), sky(s, (6.4, 1.2, 4.9), .8, 2)]; st = stoffer(s); g = np.random.default_rng(8); R = []; T = {k: o.S[k]["fra"] for k in ("sol", "infra", "ned", "balanse")}; V = 3.4
    def ned(t0, x, slag):   # sollys: «bakke», «sky» eller «luft»
        d = Vector((.42, 0, -1)); 
        if slag == "sky": sx = g.choice([-3.9, 6.4]) + g.uniform(-.8, .8); q = Vector((sx, 0, 4.9 if sx < 0 else 5.3)); R.append((t0, [q - d * 5, q, q + Vector((.42, 0, 1)) * 5], "g"))
        elif slag == "luft": q = Vector((x, -.4, g.uniform(3, 4.6))); R.append((t0, [q - d * 6, q], "g"))
        else: q = Vector((x, -.6, h(x, -.6) + .05)); R.append((t0, [q - d * 9.5, q], "g"))
    slag = ["bakke", "sky", "bakke", "bakke", "luft", "bakke", "sky", "bakke", "sky", "luft"]   # tre av ti kastes tilbake
    def opp(t0, x): q = Vector((x, -.7, h(x, -.7) + .1)); R.append((t0, [q, q + Vector((g.uniform(-.25, .25), 0, 1)) * 10], "r"))
    blink = []
    def tatt(t0, x):   # stråling som tas opp i lufta. Lufta sender så ut ny stråling opp eller ned
        z = g.uniform(1.9, 4.4); q = Vector((x, -.7, h(x, -.7) + .1)); m = Vector((x + g.uniform(-.5, .5), -.7, z)); R.append((t0, [q, m], "r")); t1 = t0 + (m - q).length / V; blink.append((t1, m)); n_ = len(blink); d = Vector((g.uniform(-.7, .7), 0, 1 if n_ % 5 in (0, 2) else -1)); L = 9 if d.z > 0 else (z - h(m.x, -.7)) / 1.0; R.append((t1 + .5, [m, m + d * L], "r"))
    if n0 == "sol":
        for k in range(46): ned(T["sol"] - 1.2 + .26 * k, g.uniform(-8.5, 8.5), slag[k % 10])
        for k in range(48): opp(T["infra"] + 2.2 + .20 * k, g.uniform(-9, 9))
    else:
        for k in range(48): ned(T["ned"] - 2 + .46 * k, g.uniform(-8.5, 8.5), slag[k % 10])
        for k in range(110): (opp if k % 6 == 0 else tatt)(T["ned"] - 1.5 + .20 * k, g.uniform(-9, 9))
    fl = Strom(s, R, V, st, amp=.12, lengde=1.25, r=.030); gl = [Glod(s, (1, .14, .04), 3) for _ in range(10)]; pi = [s.vektor(.13, st["g"], 2.4), s.vektor(.13, st["r"], 2.4)]
    kam = [(o.fra, 0, 3.2, 25.5, 48), (o.til, .4, 3.0, 24.4, 48)]
    def sett(t):
        x, z, av, li = bane(kam, t); s.se((x, -av, z + .9), (x, 0, z - .05), li); fl.sett(t); inf = mellom(t, T["infra"] + .6, T["infra"] + 2.4) if n0 == "sol" else 1; G["Emission Strength"].default_value = .10 * inf * (1 + .1 * math.sin(3 * t)); J["Emission Strength"].default_value = .20 * inf; s.merker = {}
        ak = [(t - b, m) for b, m in blink if 0 <= t - b < .7][:10]
        for k, e in enumerate(gl): e.sett(ak[k][1] if k < len(ak) else (0, 0, -9), .34, .45 * math.sin(math.pi * ak[k][0] / .7) if k < len(ak) else 0)
        b = 0 if n0 == "sol" else mellom(t, T["balanse"] + .5, T["balanse"] + 1.5); u = mellom(t, T["balanse"] + 1.6, T["balanse"] + 2.4) if n0 != "sol" else 0; v = .62 + .38 * mellom(t, T["balanse"] + 4.2, T["balanse"] + 7.0) if n0 != "sol" else 0
        pi[0].sett((-7.4, -1.5, 6.6), (0, 0, -2.4 * b)); pi[1].sett((7.6, -1.5, 3.6), (0, 0, 2.6 * u * v)); s.merker = {"inn": (-6.6, -1.5, 5.6, b), "ut": (6.7, -1.5, 4.8, u)}
    return s, sett
# ---------- Molekylene ----------
class Molekyl:
    def __init__(m, s, slag, st, r=.36):
        m.g = gruppe(s); m.slag = slag; m.d = .52 if slag != "co2" else .86; m.a = [s.kule(r * (1.0 if slag != "co2" or k != 1 else 1.05), (0, 0, 0), st["c" if slag == "co2" and k == 1 else "o" if slag in ("o2", "co2") else "n"], 40, m.g) for k in range(2 if slag != "co2" else 3)]
        m.b = s.strek(5, .13, st["b"]) if slag == "co2" else None
        if m.b: m.b.o.parent = m.g
        m.boy(0)
    def boy(m, u, strekk=0):
        if m.slag != "co2": m.a[0].location, m.a[1].location = (-m.d / 2, 0, 0), (m.d / 2, 0, 0); return
        p = [(-m.d * (1 + strekk) * math.cos(u), 0, m.d * math.sin(u) * .62), (0, 0, -m.d * math.sin(u) * .62), (m.d * (1 + strekk) * math.cos(u), 0, m.d * math.sin(u) * .62)]
        for a, q in zip(m.a, p): a.location = q
        m.b.sett(p)
    def sett(m, sted, vri): m.g.location = sted; m.g.rotation_euler = vri
def gass(o):
    s = scene(24, (.006, .010, .022)); bakgrunn(s, (0, (.05, .018, .020)), (.5, (.018, .030, .075)), (1, (.010, .022, .070)), y=12, z=(-6, 6), x=30); s.lampe((-5, -8, 7), (0, 0, 0), 1100, 4, (1, .96, .9)); s.lampe((7, -4, -5), (0, 0, 0), 450, 5, (1, .55, .45)); s.lampe((2, 8, 6), (0, 0, 0), 700, 5, (.6, .78, 1)); st = dict(n=s.stoff((.10, .24, .85), 0, .25), o=s.stoff((.80, .055, .035), 0, .25), c=s.stoff((.045, .048, .058), .1, .25), b=s.stoff((.30, .32, .38), .3, .3)); g = np.random.default_rng(12); T = {k: o.S[k]["fra"] for k in ("luft", "molekyl", "alle")}; M = []
    for k in range(34): M.append((Molekyl(s, "o2" if k % 5 == 0 else "n2", st), Vector((g.uniform(-9, 9), g.uniform(-1.2, 7), g.uniform(-4, 4))), Vector((g.normal(), g.normal() * .3, g.normal())) * .5, g.uniform(0, 6, 3), g.uniform(-1, 1, 3)))
    co = Molekyl(s, "co2", st, .50); andre = [(Molekyl(s, "co2", st), Vector(q), g.uniform(0, 6, 3)) for q in ((-5.2, 1.5, 1.4), (4.9, 1.0, -1.3), (6.8, 3, 2.2), (-6.9, 3.5, -2.0))]; ir = stoffer(s); R = []
    for k in range(30): x = -8 + 16 * ((k * .618) % 1); R.append((T["luft"] + .3 + .29 * k, [(x, -1.6 if k % 2 else .6, -6), (x + .5, -1.6 if k % 2 else .6, 6.5)], "r"))
    V = 3.6; TR = T["molekyl"] + 4.4; EM = [(T["alle"] + 3.8, (0, 0, 0), (.25, 0, 1)), (T["alle"] + 5.2, (0, 0, 0), (-1, 0, -.55)), (T["alle"] + 6.4, (0, 0, 0), (1, 0, .25)), (T["alle"] + 7.7, (0, 0, 0), (.35, 0, -1)), (T["alle"] + 5.8, (4.9, 1.0, -1.3), (.2, 0, 1)), (T["alle"] + 4.6, (-5.2, 1.5, 1.4), (-.5, 0, 1)), (T["alle"] + 7.0, (-5.2, 1.5, 1.4), (.4, 0, -1)), (T["alle"] + 8.4, (4.9, 1.0, -1.3), (1, 0, -.8))]
    R.append((TR - 5.6 / V, [(-1.2, -.5, -5.5), (0, -.5, 0)], "r")); R += [(a, [Vector(p) + Vector((0, -.5, 0)), Vector(p) + Vector((0, -.5, 0)) + Vector(d).normalized() * 11], "r") for a, p, d in EM]
    fl = Strom(s, R, V, ir, amp=.26, lengde=2.5, r=.050); fl.kw["bolge"] = .85; gl = Glod(s, (1, .16, .05), 3); vis = lambda t: 1 - mellom(t, T["molekyl"] - .4, T["molekyl"] + 1.2) + mellom(t, T["alle"] - .2, T["alle"] + 1.2)
    kam = [(o.fra, 0, 15.5), (T["molekyl"], 0, 14.0), (T["molekyl"] + 2.4, 0, 9.0), (T["alle"], 0, 9.2), (T["alle"] + 2.6, 0, 14.6), (o.til, 0, 15.2)]
    def sett(t):
        x, av = bane(kam, t); s.se((x + .6, -av, 1.0), (0, 0, 0), 42); fl.sett(t); fart = 1 + 1.0 * mellom(t, T["alle"] + .6, T["alle"] + 2.6); v = vis(t); i = t - o.fra; ii = i + (max(0, t - T["alle"] - 1.6) * 1.0)
        for m, p, ve, f, w in M: q = p + ve * ii * 1.3; bak = p.y > 2.2; mitt = abs((q.x + 9) % 18 - 9) < 2.6 and not bak; q = Vector(((q.x + 9.5) % 19 - 9.5, q.y, (q.z + 5) % 10 - 5)); rr = math.hypot(q.x, q.z); q = q if bak or t < T["molekyl"] - .5 else Vector((q.x, q.y, q.z)) * (math.hypot(rr, 3.0) / max(rr, .05)); m.sett(q, [a + b * ii for a, b in zip(f, w)]); m.g.scale = [max(.01, (v if bak else v * (1 - .0)))] * 3; [setattr(a, "hide_render", v < .03) for a in m.a]
        u = mellom(t, T["molekyl"] - .1, T["molekyl"] + 1.0); boy = .52 * math.exp(-max(0, t - T["alle"] - 1.0) * .9) * math.sin(9.5 * (t - TR)) * mellom(t, TR - .05, TR + .15) if t > TR else 0; siste = max([a for a, *_ in EM[:4] if a < t] + [-9]); 
        neste = min([a for a, *_ in EM[:4] if a > t] + [1e9]); boy += .40 * math.sin(9.5 * t) * mellom(t, neste - .8, neste - .3) * (1 if t > T["alle"] else 0)
        co.boy(boy); co.sett((0, 0, 0), (.15 * math.sin(.6 * i), .12 * math.sin(.4 * i), .25 * math.sin(.35 * i))); co.g.scale = [max(u, .01)] * 3; [setattr(a, "hide_render", u < .03) for a in (*co.a, co.b.o)]
        for k, (m, p, f) in enumerate(andre): w = mellom(t, T["alle"] + .2, T["alle"] + 1.4); m.g.scale = [max(w, .01)] * 3; [setattr(a, "hide_render", w < .03) for a in (*m.a, m.b.o)]; m.boy(.30 * math.sin(8 * t + k) * w); m.sett(p + Vector((.2 * math.sin(t + k), 0, .2 * math.cos(.8 * t + k))), [a + .3 * i for a in f])
        gl.sett((0, .4, 0), 1.7, .20 * mellom(t, TR, TR + .25) * math.exp(-2.5 * (t - TR)) if t > TR else 0); s.merker = {}
        if t < T["molekyl"]: pass
        elif t < T["alle"]: s.merker = {"CO₂": (0, -.5, 1.35, mellom(t, T["molekyl"] + 1.2, T["molekyl"] + 2.0) * (1 - mellom(t, TR - .5, TR)))}
    return s, sett
# ---------- Høyden der strålingen slipper ut ----------
def soyle(o):
    s = scene(22, (.01, .012, .03), "None", .2); r = bakgrunn(s, (0, (.62, .17, .05)), (.22, (.42, .12, .10)), (.55, (.10, .07, .24)), (.80, (.018, .035, .14)), (1, (.002, .004, .014)), y=6, z=(0, 9.2)); h, G, J = landskapet(s, 9); G["Emission Strength"].default_value = .08; J["Emission Strength"].default_value = .16; s.lampe((-8, -9, 11), (0, 0, 0), 2.2, .02, (1, .93, .86), True); st = stoffer(s); g = np.random.default_rng(2); T = {k: o.S[k]["fra"] for k in ("hoyde", "mer")}; H0, H1 = 4.1, 5.5; hm = lambda t: H0 + (H1 - H0) * mellom(t, T["mer"] + 1.6, T["mer"] + 5.0)
    n1, n2 = 150, 150; ku = Kuler(s, n1 + n2, .085, s.stoff((.75, .80, .90), .1, .3, .10), 12); ku.skygge(False); P = [Vector((g.uniform(-11, 11), g.uniform(-1.4, 2.0), .5 + min(8.5, g.exponential(2.6 if k < n1 else 3.1)))) for k in range(n1 + n2)]; w = g.uniform(0, 6.28, (n1 + n2, 3)); flate = s.flate([(-14, -2.2, 0), (14, -2.2, 0), (14, 3, 0), (-14, 3, 0)], [(0, 1, 2, 3)], s.lys_stoff((.30, .75, 1.0), .5, .30)); kant = s.ror([(-14, -2.2, 0), (14, -2.2, 0)], .025, s.lys_stoff((.45, .85, 1), 1.0)); R = []; V = 3.6; blink = []
    for k in range(140):
        t = o.fra - 2 + k * .17; x = g.uniform(-9, 9); q = Vector((x, -.8, h(x, -.8) + .1)); hopp = 0
        while hopp < 9:
            topp = hm(t); 
            if q.z > topp - .35: R.append((t, [q, q + Vector((g.uniform(-.3, .3), 0, 1)) * 7], "r")); break
            d = Vector((g.uniform(-.8, .8), 0, 1 if g.random() < (.82 if hopp else 1) else -.8)); l = g.uniform(.9, 1.7); m = q + d * l; 
            if m.z < h(m.x, -.8): m.z = h(m.x, -.8) + .1; R.append((t, [q, m], "r")); break
            R.append((t, [q, m], "r")); t += (m - q).length / V; blink.append((t, m)); t += .28; q = m; hopp += 1
    fl = Strom(s, R, V, st, amp=.10, lengde=.95, r=.027); gl = [Glod(s, (1, .16, .05), 3) for _ in range(14)]
    def sett(t):
        i = t - o.fra; av, z, y = bane([(o.fra, 13, 1.2, 0), (o.fra + 4.5, 25.0, 3.6, .8), (o.til, 24.4, 3.7, .8)], t); s.se((0, -av, z + y), (0, 0, z), 48); fl.sett(t); e = mellom(t, T["hoyde"] + 2.4, T["hoyde"] + 3.6); H = hm(t)
        for ob in (flate, kant): ob.location = (0, 0, H); ob.hide_render = e < .5
        for k, p in enumerate(P): a = 1 if k < n1 else mellom(t, T["mer"] + .5 + 3.0 * (k - n1) / n2, T["mer"] + 1.1 + 3.0 * (k - n1) / n2); ku.flytt(k, p + Vector([.10 * math.sin(1.3 * i + w[k, j]) for j in range(3)]), a)
        ak = [(t - b, m) for b, m in blink if 0 <= t - b < .5][:14]
        for k, q in enumerate(gl): q.sett(ak[k][1] if k < len(ak) else (0, 0, -9), .25, .40 * math.sin(math.pi * ak[k][0] / .5) if k < len(ak) else 0)
        s.merker = {"kaldt": (-8.6, -1.5, 7.0, mellom(t, T["hoyde"] + 4.6, T["hoyde"] + 5.4)), "varmt": (-8.6, -1.5, 1.35, mellom(t, T["hoyde"] + 4.0, T["hoyde"] + 4.8)), "slipper ut": (7.6, -2.2, H + .38, e)}
    return s, sett
OPPTAK = [("apning", "apning", kloden), ("sol", "infra", bakken), ("luft", "alle", gass), ("ned", "balanse", bakken), ("hoyde", "mer", soyle), ("ozon", "ozon", kloden), ("husk", "husk", kloden)]
