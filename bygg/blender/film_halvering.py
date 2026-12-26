"""Scenene til «Halveringstid». Rendres av film_motor.py. Lysende kuler er kjerner som ikke har henfalt. Henfallene er trukket tilfeldig i halvering_data.py."""
from f1_felles import *
from film_masse import Kjerne, stoffer, lyssett
from mathutils import Quaternion
import halvering_data as H
GLO, DOD = (1.0, .26, .025), (.055, .075, .13)
class Prove:
    """Kjerner på faste steder. sett(h) viser hvem som har henfalt etter h halveringstider. Et henfall gir et glimt og en liten partikkel."""
    def __init__(p, s, steder, tau, r, lys=.62, glimt=26, fart=1.0):
        p.st = [Vector(q) for q in steder]; p.tau = tau; n = len(p.st); p.lev = Kuler(s, n, r, s.stoff(GLO, 0, .35, lys, GLO), 18); p.dod = Kuler(s, n, r * .80, s.stoff(DOD, .1, .45), 14); p.r, p.fart = r, fart; p.gl = [Glod(s, (1, .72, .34), 3) for _ in range(glimt)]; p.pa = Kuler(s, glimt, r * .26, s.lys_stoff((1, .85, .55), 3.0), 8); p.pa.skygge(False); g = np.random.default_rng(3); p.ret = [(Vector(q) + Vector((0, 0, 1.3))).normalized() for q in g.normal(size=(n, 3))]
    def sett(p, h, dt=lambda tau: 9, opp=True):
        """dt(tau) er sekunder siden henfallet, og brukes til glimtene."""
        k = 0
        for i, q in enumerate(p.st):
            a = dt(p.tau[i]) if p.tau[i] <= h else -1; p.lev.flytt(i, q, 1 if a < 0 else max(0, 1.25 - a / .22) if a < .3 else 0); p.dod.flytt(i, q, 0 if a < 0 else mellom(a, .05, .45))
            if 0 <= a < .9 and k < len(p.gl): p.gl[k].sett(q, p.r * (2.2 + 3.5 * a), .65 * (1 - a / .9) ** 2); p.pa.flytt(k, q + p.ret[i] * (p.r + 3.2 * p.fart * a), 1 - a / .9); k += 1
        for j in range(k, len(p.gl)): p.gl[j].sett((0, 0, -50), .1, 0); p.pa.flytt(j, (0, 0, -50), 0)
def brett(o):
    s = scene(20, (.005, .008, .016), "None", .15); studio(s, .30, -.34, (.018, .024, .040), .50); B, D = 32, 13
    rn = np.random.default_rng(1); ste = [((i % 32 - 15.5) * .46, (i // 32 - 6) * .50 + (.0), 0) for i in range(B * D)][:H.N0]; ste = [(x + rn.uniform(-.05, .05), y + rn.uniform(-.05, .05), 0) for x, y, _ in ste]; p = Prove(s, ste, H.TAU, .155); hist = [(k / 60, H.tid_brett(k / 60)) for k in range(int(o.fra * 60), int(o.til * 60) + 1)]; ht, hh = np.array([a for a, _ in hist]), np.array([b for _, b in hist])
    def sett(t):
        h = H.tid_brett(t); p.sett(h, lambda tau: t - ht[np.searchsorted(hh, tau)] if tau > hh[0] else 9); n = o.navn(t); i = t - o.fra; s.merker = {}
        kam = {"apning": [(o.fra, -90, 26, 5.6, -1.5, -1.0), (o.til, -90, 44, 16.6, 0, 0)], "mange": [(o.fra, -90, 46, 16.6, 0, 0), (o.til, -90, 54, 16.4, 0, 0)], "husk": [(o.fra, -90, 44, 15.8, 0, 0), (o.til, -84, 24, 9.0, .8, -.6)]}["mange" if n in ("mange", "igjen") else n]
        az, el, av, x, y = bane(kam, t); s.se(rundt(az, el, av, (x, y, 0)), (x, y, 0), 34)
    return s, sett
def kjerne(o):
    """Radium-226 sender ut en alfapartikkel og blir radon-222."""
    s = scene(24, (.004, .006, .014), "None", .25); s.stjerner(700, seed=5, str_=.5); lyssett(s); st = stoffer(s); k = Kjerne(s, 86, 136, st); a = Kjerne(s, 2, 2, st); g = Glod(s, (1, .55, .16), 3); TD = o.fra + 6.4; sp = s.strek(40, .05, s.lys_stoff((1, .60, .20), .8, .5)); r = Vector((.93, -.30, .10)).normalized()
    def sett(t):
        f = t - TD; uro = .018 + .035 * mellom(t, TD - 2.6, TD) * (f < 0); k.sett((-.35 * (1 - math.exp(-1.2 * max(0, f))) , 0, 0), .10 * (t - o.fra), 1, uro, t); d = 1.95 + 2.1 * max(0, f) if f > 0 else 1.62; q = r * d; a.sett(q, .6 * t, 1, .012, t); g.sett(r * 1.5, 1.0 + 3.6 * max(0, f), mellom(f, 0, .2) * .65 * max(0, 1 - f / .9) ** 2 if f > 0 else 0); sp.sett([r * (1.8 + (d - 1.9) * j / 39) for j in range(40)], [j / 39 for j in range(40)], f > .1 and d < 14)
        v = mellom(t, o.fra + .8, o.fra + 1.5); w = mellom(f, .6, 1.3); s.merker = {"radium-226": (-3.5, 0, -1.2, v * (1 - mellom(f, .1, .5))), "radon-222": (-3.5, 0, -1.2, w), "alfapartikkel": (*(q + Vector((0, -.3, -.95))), mellom(f, .15, .5) * (q.x < 5.6))}; av = bane([(o.fra, 13.0), (TD, 11.6), (o.til, 14.5)], t)[0]; s.se((.6 * math.sin(.2 * (t - o.fra)), -av, 1.2), (0, 0, -.25), 38)
    return s, sett
def terning(o):
    s = scene(24, (.010, .012, .018), "None", .2); studio(s, .55, 0, (.020, .050, .045), .55); hv, sv, gl = s.stoff((.86, .85, .80), 0, .28), s.stoff((.015, .018, .025), 0, .4), s.stoff(GLO, 0, .3, 1.3, GLO); a = .8
    kr = s.boks((a, a, a), (0, 0, -9), hv, .11); kr.modifiers[0].segments = 4; akt = [((0, 0, 1), 1), ((0, 0, -1), 6), ((1, 0, 0), 2), ((-1, 0, 0), 5), ((0, 1, 0), 3), ((0, -1, 0), 4)]; m_ = .24 * a; PR = {1: [(0, 0)], 2: [(-m_, -m_), (m_, m_)], 3: [(-m_, -m_), (0, 0), (m_, m_)], 4: [(x, y) for x in (-m_, m_) for y in (-m_, m_)], 5: [(x, y) for x in (-m_, m_) for y in (-m_, m_)] + [(0, 0)], 6: [(x, y) for x in (-m_, m_) for y in (-m_, 0, m_)]}; p, f = [], []
    for n, v in akt:
        n = Vector(n); u = Vector((n.y, n.z, n.x)); w = n.cross(u)
        for x, y in PR[v]: c = n * (a / 2 + .002) + u * x + w * y; b = len(p); p += [c + (u * math.cos(q) + w * math.sin(q)) * .085 * a for q in np.arange(18) * math.pi / 9]; f.append(tuple(range(b, b + 18)))
    ey = s.flate(p, f, sv); kl = kr.copy(); kl.data = kr.data.copy(); kl.data.materials[0] = gl; ut = []
    for j in range(H.ANT):
        g = gruppe(s); g.rotation_mode = "QUATERNION"; d = []
        for q in (kr, kl, ey): c = bpy.data.objects.new("t", q.data); [setattr(c.modifiers.new("b", "BEVEL"), *z) for z in ()]; s.S.collection.objects.link(c); c.parent = g; d.append(c)
        for c in d[:2]: b = c.modifiers.new("runding", "BEVEL"); b.width = .11; b.segments = 4
        ut.append((g, *d))
    for q in (kr, kl, ey): q.hide_render = True
    rn = np.random.default_rng(8); sted = [Vector(((j % 8 - 3.5) * 1.42 + rn.uniform(-.13, .13), (j // 8 - 1) * 1.42 + rn.uniform(-.13, .13), a / 2)) for j in range(H.ANT)]; yaw = rn.uniform(-.6, .6, (H.KAST + 1, H.ANT)); ak = rn.normal(size=(H.KAST, H.ANT, 3)); N = {v: Vector(n) for n, v in akt}; st0 = rn.integers(1, 6, H.ANT); Z = Vector((0, 0, 1))
    li = lambda v, w: Quaternion(Z, float(w)) @ N[int(v)].rotation_difference(Z)
    def sett(t):
        i = t - o.fra; k = min(H.KAST - 1, int(math.floor((i - H.T0) / H.DT))) if i > H.T0 else -1; b = i - H.T0 - H.DT * k
        for j, (g, x, y, e) in enumerate(ut):
            ue = H.UTE[j]; vis = 1; seks = False
            if k < 0: q, z = li(st0[j], yaw[H.KAST][j]), 0
            else:
                fl = klem((b - .012 * (j % 8)) / .80); q = li(H.KASTENE[k, j], yaw[k][j]); z = 1.5 * 4 * fl * (1 - fl); q = Quaternion(Vector(ak[k, j]).normalized(), (1 - fl) * 9.0) @ q
                seks = ue == k and fl >= 1; vis = 0 if ue < k else 1 - mellom(b, 1.30, 1.62) if ue == k else 1; z += .9 * mellom(b, 1.15, 1.62) if ue == k else 0
            g.location = sted[j] + Vector((0, 0, z)); g.rotation_quaternion = q; g.scale = [max(vis, 1e-3)] * 3; x.hide_render = seks or vis < .02; y.hide_render = not seks or vis < .02; e.hide_render = vis < .02
        s.merker = {}; az, el, av = bane([(o.fra, -96, 34, 14.2), (o.til, -86, 44, 14.6)], t); s.se(rundt(az, el, av, (0, .1, .2)), (0, .1, .2), 40)
    return s, sett
def kurve(o):
    s = scene(22, (.0012, .0018, .0036), "None", .15); studio(s, .55, 0, (.020, .026, .042), .30); n, M = 61, 5.0; X = lambda h: -5.2 + 10.4 * h / M; HO_ = 3.7; st = s.stoff(GLO, 0, .30, .35, GLO); so = [(s.boks((.125, .5, 1), (X(M * k / (n - 1)), 0, 0), st, 0), H.igjen(H.TAU, M * k / (n - 1)) / H.N0 * HO_) for k in range(n)]; g = s.lys_stoff((.04, .75, .60), 1.2); ku = s.strek(120, .035, g); hv = s.lys_stoff((.75, .82, .95), .9); nd = [(s.strek(2, .016, hv), s.strek(2, .016, hv)) for _ in range(3)]
    def sett(t):
        i = t - o.fra; u = 1.12 * mellom(i, .5, 4.6)
        for k, (b, h) in enumerate(so): a = mellom(u, .95 * k / n, .95 * k / n + .12); b.scale = (1, 1, max(h * a, .004)); b.location.z = h * a / 2 + .002
        v = mellom(i, 3.2, 5.2); ku.sett([(X(M * v * j / 119), -.34, HO_ * 2 ** (-M * v * j / 119)) for j in range(120)], None, v > .01); s.merker = {"alle": (X(0) - .1, -.3, HO_ + .32, mellom(i, 1.0, 1.7))}
        for k, (a, b) in enumerate(nd): w = mellom(i, 4.6 + .9 * k, 5.3 + .9 * k); h = k + 1; y = HO_ * 2 ** -h; a.sett([(X(h), -.36, y), (X(h), -.36, y + (.02 - y) * w)], None, w > .02); b.sett([(X(h - 1), -.36, y), (X(h - 1) + (X(h) - X(h - 1)) * w, -.36, y)], None, w > .02); s.merker[("halvparten", "en firedel", "en åttedel")[k]] = (X(h) + .75, -.4, y + .30, w)
        az, el, av = bane([(o.fra, -74, 14, 15.0), (o.til, -92, 9, 14.2)], t); s.se(rundt(az, el, av, (0, 0, 1.75)), (0, 0, 1.75), 38)
    return s, sett
def faa(o):
    s = scene(22, (.005, .008, .016), "None", .15); studio(s, .35, -.62, (.018, .024, .040), .45); p = Prove(s, [((k - 3.5) * 1.35, 0, 0) for k in range(8)], H.FAA, .46, .55, 6, 1.4); tv = lambda tau: o.fra + 1.2 + 7.6 * tau / 3.2
    def sett(t): p.sett(H.tid_faa(t - o.fra), lambda tau: t - tv(tau)); s.merker = {}; az, el, av = bane([(o.fra, -100, 12, 12.0), (o.til, -84, 18, 11.4)], t); s.se(rundt(az, el, av, (0, 0, .1)), (0, 0, .1), 36)
    return s, sett
def ulike(o):
    """Tre glass. I hvert av dem slukner halvparten når stoffet nevnes."""
    s = scene(24, (.0012, .0018, .0036), "None", .15); studio(s, .55, 0, (.020, .026, .042), .28); gl = glass(s, (.75, .88, 1), .10, .04); lo = s.stoff((.30, .32, .36), .9, .3); pr = []; rn = np.random.default_rng(4); TI = [(3.4, 5.4), (6.4, 9.0), (9.6, 12.4)]
    for k, x in enumerate((-3.9, 0, 3.9)):
        c = s.dreid([(0, .02), (1.05, .02), (1.12, .10), (1.12, 2.3), (.95, 2.48), (.80, 2.52), (.80, 2.62)], gl, 72, (x, 0, 0)); c.visible_shadow = False; s.dreid([(0, 2.60), (.86, 2.60), (.88, 2.63), (.88, 2.86), (.84, 2.90), (0, 2.90)], lo, 64, (x, 0, 0)); ste = []
        while len(ste) < 60:
            q = Vector(rn.uniform((-.9, -.9, .22), (.9, .9, 1.75)))
            if math.hypot(q.x, q.y) < .88 and all((q - r).length > .27 for r in ste): ste.append(q)
        tau = np.concatenate([np.sort(rn.uniform(0, 1, 30)), np.full(30, 99)]); rn.shuffle(tau); pr.append((Prove(s, [q + Vector((x, 0, 0)) for q in ste], tau, .13, .62, 8, .35), TI[k], x))
    def sett(t):
        i = t - o.fra; s.merker = {}
        for (p, (a, b), x), na, ti in zip(pr, ("radon-222", "karbon-14", "uran-238"), ("etter 3,8 døgn", "etter 5700 år", "etter 4,5 milliarder år")): p.sett(klem((i - a) / (b - a)), lambda tau: i - a - tau * (b - a)); s.merker[na] = (x, -1.1, 3.25, mellom(i, a - 1.6, a - .9)); s.merker[ti] = (x, -1.3, -.42, mellom(i, b - .4, b + .3))
        az, el, av = bane([(o.fra, -98, 10, 14.6), (o.til, -84, 8, 14.2)], t); s.se(rundt(az, el, av, (0, 0, 1.45)), (0, 0, 1.45), 38)
    return s, sett
def klokke(o):
    """Enden av en stokk med 64 karbon-14-kjerner. Etter to halveringstider lyser 16 av dem."""
    s = scene(24, (.0012, .0018, .0036), "None", .2); s.lampe((-5, -7, 6), (0, 0, 1.5), 620, 3, (1, .92, .82)); s.lampe((6, -3, 4), (0, 0, 1.5), 260, 4, (.6, .75, 1)); s.lampe((0, 7, 5), (0, 0, 2), 300, 4, (.8, .88, 1)); s.boks((200, 200, .2), (0, 0, -.1), s.stoff((.020, .026, .036), 0, .5), 0); R_ = 1.75; Zc = R_
    en = s.stoff((.5, .3, .15), 0, .7); nt = en.node_tree; tc = node(en, "ShaderNodeTexCoord"); vl = node(en, "ShaderNodeVectorMath"); vl.operation = "LENGTH"; nz = node(en, "ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nt.links.new(tc.outputs["Object"], vl.inputs[0]); nt.links.new(tc.outputs["Object"], nz.inputs["Vector"]); r1 = matte(en, "MULTIPLY_ADD", nz.outputs[0], .30, vl.outputs["Value"]); nt.links.new(vl.outputs["Value"], r1.inputs[2]); si = matte(en, "SINE", matte(en, "MULTIPLY", r1.outputs[0], 38.0).outputs[0]); rr = rampe(en, (.0, (.46, .27, .12)), (.62, (.40, .22, .09)), (1, (.17, .075, .025))); mr = matte(en, "MULTIPLY_ADD", si.outputs[0], .5, .5); nt.links.new(mr.outputs[0], rr.inputs[0]); nt.links.new(rr.outputs[0], prins(en)["Base Color"])
    ba = s.stoff((.075, .045, .028), 0, .9); L = 6.0; g = gruppe(s, (0, 0, Zc)); rn = np.random.default_rng(2); prf = 96; ru = 1 + .025 * np.convolve(rn.normal(size=prf * 3), np.ones(3) / 1.7, "same")[prf:2 * prf]; pk, fl = [], []
    for y in (0.0, L):
        for k in range(prf): w = 2 * math.pi * k / prf; pk.append((R_ * ru[k] * math.cos(w), y, R_ * ru[k] * math.sin(w)))
    s.flate(pk, [(k, (k + 1) % prf, prf + (k + 1) % prf, prf + k) for k in range(prf)], ba, forelder=g); s.flate(pk[:prf], [tuple(range(prf))], en, forelder=g); g.rotation_euler = (0, 0, .30); ste = []
    while len(ste) < 64:
        w, r = rn.uniform(0, 6.28), 1.55 * rn.uniform() ** .5; q = (r * math.cos(w), r * math.sin(w))
        if all(math.dist(q, z) > .30 for z in ste): ste.append(q)
    g.location = (0, 0, Zc); ro = lambda q: Vector((q[0] * math.cos(.30), q[0] * math.sin(.30), Zc + q[1])) + Vector((math.sin(.30), -math.cos(.30), 0)) * .07; tau = -np.log2((np.arange(64) + .5) / 64); rn.shuffle(tau); p = Prove(s, [ro(q) for q in ste], tau, .085, .9, 8, .5); A, B = 3.4, 9.6
    def sett(t):
        i = t - o.fra; h = 2 * klem((i - A) / (B - A)); p.sett(h, lambda q: i - A - q * (B - A) / 2); s.merker = {}; az, el, av, x = bane([(o.fra, -40, 15, 13.0, .3), (o.til, -62, 9, 11.6, .2)], t); s.se(rundt(az, el, av, (x, 1.2, 1.65)), (x, 1.2, 1.65), 38)
    return s, sett
OPPTAK = [("apning", "apning", brett), ("kjerne", "kjerne", kjerne), ("terning", "terning", terning), ("mange", "igjen", brett), ("kurve", "kurve", kurve), ("faa", "faa", faa), ("ulike", "ulike", ulike), ("klokke", "klokke", klokke), ("husk", "husk", brett)]
