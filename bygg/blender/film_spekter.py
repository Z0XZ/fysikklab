"""Scenene til «Fra atom til stjernelys». Rendres av film_motor.py.
Bølgelengdene er målte verdier i nm, og fargene er regnet ut fra bølgelengden. Avstandene mellom nivåene i atomet er ikke i riktig målestokk."""
from f1_felles import *
from film_drivhus import Foton
from film_stjerne import Overflate, SOL
def farge(l):
    """Omtrentlig lineær RGB for en bølgelengde i nm."""
    r = np.interp(l, [380, 410, 440, 490, 510, 580, 645, 700, 750], [.16, .20, .04, 0, 0, 1, 1, .8, .35]); g = np.interp(l, [440, 490, 510, 580, 645], [0, .75, .9, .75, 0]); b = np.interp(l, [380, 410, 440, 490, 510], [.45, .75, 1, .9, 0]); return tuple(float(max(0, x)) ** 1.5 for x in (r, g, b))
H = [656.3, 486.1, 434.0, 410.2]
LINJER = dict(H=[(656.3, 1), (486.1, .8), (434.0, .55), (410.2, .4)], He=[(706.5, .4), (667.8, .6), (587.6, 1), (501.6, .7), (492.2, .35), (471.3, .35), (447.1, .7), (402.6, .3)], Na=[(589.0, 1), (589.6, 1), (568.8, .25), (498.3, .15), (615.4, .15)], Hg=[(579.1, .7), (577.0, .7), (546.1, 1), (435.8, .9), (404.7, .6)])
SOLA_ = [(656.3, .9), (589.3, .8), (527.0, .6), (517.3, .8), (486.1, .85), (430.8, .7), (434.0, .5), (410.2, .5), (396.8, .9), (393.4, .9), (686.7, .6)]
class Band:
    """Spekter på en skjerm. Slått på med alfa u. Hver stripe er en egen flate, så den kan tennes og slukkes."""
    def __init__(b, s, x0, x1, z0, z1, y, l0=390, l1=710, n=160, hel=True, forelder=None):
        b.x = lambda l: x0 + (x1 - x0) * (l - l0) / (l1 - l0); b.s, b.y, b.z0, b.z1, b.g = s, y, z0, z1, forelder; b.m = []; s.flate([(x0 - .12, y + .02, z0 - .10), (x1 + .12, y + .02, z0 - .10), (x1 + .12, y + .02, z1 + .10), (x0 - .12, y + .02, z1 + .10)], [(0, 1, 2, 3)], s.stoff((.006, .007, .010), 0, .6), forelder=forelder)
        if hel:
            for k in range(n): l = l0 + (l1 - l0) * (k + .5) / n; m = s.lys_stoff(farge(l), 1.0); w = (x1 - x0) / n * .505; X = b.x(l); s.flate([(X - w, y, z0), (X + w, y, z0), (X + w, y, z1), (X - w, y, z1)], [(0, 1, 2, 3)], m, forelder=forelder); b.m.append((l, emi(m)))
    def styrke(b, f): [e[1].__setattr__("default_value", f(l)) for l, e in b.m]
    def linje(b, l, bredde=.035, morkt=False, dy=.02):
        X = b.x(l); m = b.s.lys_stoff((.001, .001, .002) if morkt else farge(l), 1.0); o = b.s.flate([(X - bredde, b.y - dy, b.z0), (X + bredde, b.y - dy, b.z0), (X + bredde, b.y - dy, b.z1), (X - bredde, b.y - dy, b.z1)], [(0, 1, 2, 3)], m, forelder=b.g); return o, emi(m)
def stjerne(o):
    """Stjerna med spekteret under. «stjerne»: mørke linjer. «helium»: den gule linja fra sola."""
    n = o.navn(o.fra + .01); s = scene(20, (.0010, .0014, .0035), "None", .2); s.stjerner(1800, seed=9); c = {"apning": (-2.2, 6, 1.35), "stjerne": (-7.2, 5, 0), "helium": (0, 9, 2.3), "husk": (0, 9, 2.1)}[n]; R = {"apning": 1.55, "stjerne": 3.2, "helium": 2.5, "husk": 2.2}[n]; ov = Overflate(*SOL, skala=2.6); k = s.kule(R, c, ov.m, 128); gl = Glod(s, (1, .50, .12), 4); s.lampe((0, -8, 5), (0, 0, 0), 120, 5)
    if n == "stjerne":
        b = Band(s, 1.2, 8.6, -.95, .95, 0); gass = s.kule(R * 1.22, c, s.lys_stoff((1, .22, .10), .5, .16), 96); gass.visible_shadow = False; M = [(b.linje(l, .016 + .026 * w, True), t0) for (l, w), t0 in zip(sorted(SOLA_), np.linspace(4.4, 7.4, len(SOLA_)))]; g = np.random.default_rng(3); fo = [(Foton(s, s.lys_stoff(farge(l), 1.2), bolge=.20 + .30 * (l - 390) / 320, amp=.10, lengde=1.1, r=.024), l) for l in np.linspace(400, 700, 22)]
    else:
        zb = {"apning": (-1.95, -1.0), "helium": (-1.65, -.25), "husk": (-1.65, -.35)}[n]; b = Band(s, -6.0 if n != "apning" else -3.4, 6.0 if n != "apning" else 6.4, *zb, 0); M = [(b.linje(l, .014 + .022 * w, True), 0) for l, w in SOLA_ if n != "helium" or l != 589.3] if n != "apning" else []; he = b.linje(587.6, .045, False, .05) if n == "helium" else None; na = [b.linje(l, .022, False, .05) for l in (589.6, 589.0)] if n == "helium" else None
        if n == "helium": s.flate([(-6.12, -.01, .02), (6.12, -.01, .02), (6.12, -.01, .02), (-6.12, -.01, .02)], [(0, 1, 2, 3)], s.stoff((0, 0, 0)))
    if n == "helium":   # utsnitt rundt det gule, øverst til høyre
        ut = Band(s, 3.6, 7.6, .55, 1.75, -.6, 583, 594, 2, False); L1 = [ut.linje(l, .035) for l in (589.0, 589.6)]; L2 = ut.linje(587.6, .045)
    def sett(t):
        i = t - o.fra; ov.tid(.06 * i); k.rotation_euler = (0, 0, .03 * i); s.merker = {}; c_ = Vector(c); gl.sett(c_ + (Vector(s.kam.location) - c_).normalized() * .1, R * 1.75, .30)
        if n == "apning":
            u = mellom(i, 2.8, 5.0); b.styrke(lambda l: 1.0 * klem(u * 1.6 - .6 * abs(l - 550) / 160)); az = bane([(o.fra, 12.5, -1.6, .9), (o.til, 15.6, .6, .05)], t); s.se((az[1], -az[0], az[2] + .5), (az[1], 0, az[2]), 42)
        elif n == "stjerne":
            for f, l in fo:
                ph = (l * .618) % 1; w = ((t * .33 + ph) % 1); z = 2.0 * math.sin(l * 1.7) * .55; tatt = min(abs(l - q) for q, _ in SOLA_[:6]) < 5; x = -5.0 + 6.0 * w; X1 = -3.05; f.sett((x, -.2, z * (1 - .55 * w)), (1, 0, -.55 * z / 6), (1 if not tatt else 1 - klem((x - X1) / .4)) * min(1, w * 8, (1 - w) * 6))
            for (ob, e), t0 in M: ob.hide_render = bool(i < t0) 
            b.styrke(lambda l: 1.0 * mellom(i, .8, 2.0)); s.se((1.7, -16.6 + .06 * i, .6), (1.7, 0, 0), 36); s.merker = {"gass": (-3.4, -.5, 2.35, mellom(i, 2.2, 3.0))}
        elif n == "helium":
            b.styrke(lambda l: 1.0); g1 = mellom(i, 1.6, 2.4); he[0].hide_render = True; [setattr(q[0], "hide_render", True) for q in na]; bl = .75 + .25 * math.sin(5 * i); L2[1][1].default_value = g1 * bl * 1.6; [e[1].__setattr__("default_value", .7) for _, e in L1]; s.merker = {"natrium": (6.75, -.6, 2.02, mellom(i, .6, 1.2)), "ukjent": (5.10, -.6, 2.02, g1 * (1 - mellom(i, 6.6, 7.2))), "helium": (5.10, -.6, 2.02, mellom(i, 7.2, 7.8))}; s.se((0, -15.0 + .05 * i, .75), (0, 0, .35), 40)
        else: b.styrke(lambda l: 1.0); s.se((0, -14.6 + .05 * i, .7), (0, 0, .30), 40)
    return s, sett
def prisme(o):
    """Hvitt lys og hydrogenlys gjennom et prisme. Vinklene ut er overdrevet, så fargene skilles tydelig."""
    s = scene(24, (.006, .008, .015), "None", .25); studio(s, .35, -1.6, (.018, .022, .034), .35); T1 = o.S["gass"]["fra"]; gl = s.stoff((.75, .88, 1), .0, .03, .05, (.5, .7, 1), .30); p = [(1.05 * math.cos(math.radians(90 + 120 * k)), 0, 1.05 * math.sin(math.radians(90 + 120 * k)) + .0) for k in range(3)]; pr = s.flate([(x, y, z) for y in (-.62, .62) for x, _, z in p], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], gl); pr.visible_shadow = False; b_ = pr.modifiers.new("r", "BEVEL"); b_.width = .03; b_.segments = 3; kant = s.lys_stoff((.45, .65, .9), .6)
    for y in (-.62, .62): s.ror([(x, y, z) for x, _, z in p], .010, kant, True)
    inn, X1 = Vector((-.50, 0, .12)), 6.6; ut = Vector((.42, 0, .22)); z_ = lambda l: -1.35 + 2.7 * (l - 390) / 320
    hvit = s.ror([(-6.2, 0, -.55), inn], .045, s.lys_stoff((1, 1, 1), 1.3)); st = []
    for l in np.linspace(392, 708, 64): m = s.lys_stoff(farge(l), .75, .85); w = .024; f = s.flate([tuple(inn), (*ut.xz[:1], 0, .22 - .10 + .20 * (l - 390) / 320), (X1, 0, z_(l) - w), (X1, 0, z_(l) + w), (ut.x, 0, .22 - .10 + .20 * (l - 390) / 320 + .004)], [(0, 1, 4), (1, 2, 3, 4)], m); f.visible_shadow = False; st.append((f, emi(m), l))
    sk = s.boks((.08, 2.4, 3.5), (X1 + .10, 0, 0), s.stoff((.62, .64, .68), 0, .8), .02); fl = [(s.flate([(X1 + .05, -.9, z_(l) - .024), (X1 + .05, .9, z_(l) - .024), (X1 + .05, .9, z_(l) + .024), (X1 + .05, -.9, z_(l) + .024)], [(0, 1, 2, 3)], m), emi(m)) for l in np.linspace(392, 708, 64) for m in [s.lys_stoff(farge(l), 1)]]
    li = []
    for l, w in LINJER["H"]: m, m2 = s.lys_stoff(farge(l), 1.1), s.lys_stoff(farge(l), 1.1); q = s.ror([inn, (.42, 0, .22 - .10 + .20 * (l - 390) / 320), (X1, 0, z_(l))], .020, m); q.visible_shadow = False; r = s.flate([(X1 + .045, -.9, z_(l) - .035), (X1 + .045, .9, z_(l) - .035), (X1 + .045, .9, z_(l) + .035), (X1 + .045, -.9, z_(l) + .035)], [(0, 1, 2, 3)], m2); li.append((q, r, emi(m), emi(m2), w))
    # lampene
    pg = gruppe(s, (-7.0, 0, -1.6)); pa = Paere(s, (-7.0, 0, -1.6), .95); rg = gruppe(s, (-7.0, 0, -.55)); rs = s.lys_stoff((1, .16, .30), 1.2); s.dreid([(0, -1.0), (.10, -1.0), (.10, 1.0), (0, 1.0)], rs, 32, forelder=rg); s.dreid([(.15, -1.05), (.17, -1.05), (.17, 1.05), (.15, 1.05)], glass(s, alfa=.14), 48, forelder=rg); mo = s.stoff((.05, .06, .08), .3, .35); [s.dreid([(0, 0), (.26, 0), (.26, .30), (0, .30)], mo, 48, (0, 0, z), rg) for z in (-1.32, 1.02)]; rh = Glod(s, (1, .12, .22), 4); rl = s.lampe((-7, -1.5, 0), (-7, 0, -1.5), 0, 1, (1, .2, .3))
    def sett(t):
        i = t - o.fra; g = mellom(t, T1, T1 + .9); av_ = 1 - mellom(t, T1 - .65, T1 - .05); a = mellom(i, .6, 1.6) * av_; u = mellom(i, 2.6, 4.4) * av_; h = mellom(t, T1 + 1.0, T1 + 1.8); v = mellom(t, T1 + 2.6, T1 + 4.0); s.merker = {}
        pa.g.location = (-7.0, 0, -1.6 - 4 * g); pa.lys(a); rg.location = (-7.0, 0, -.55 + 12 * (1 - g)); emi(rs.id_data if 0 else rs)[1].default_value = .1 + 1.2 * h; rh.sett((-7, -.3, -.55), 1.5, .28 * h if g > .9 else 0); rl.data.energy = 90 * h
        e = emi(hvit.data.materials[0]); q = max(a, h); e[1].default_value = 1.3 * q; e[0].default_value = (1, 1 - .72 * (g > .5), 1 - .55 * (g > .5), 1); hvit.hide_render = q < .05
        for f, e, l in st: e[1].default_value = .62 * u; f.hide_render = u < .02
        for f, e in fl: e[1].default_value = .95 * u; f.hide_render = u < .02
        for r1, r2, e1, e2, w in li: r1.hide_render = r2.hide_render = v < .02; e1[1].default_value = 1.1 * v * (.35 + .65 * w); e2[1].default_value = 1.2 * v * (.4 + .6 * w)
        az, el, av, x, z = bane([(o.fra, -78, 12, 20.5, -.4, .1), (T1, -96, 9, 20.0, -.1, .1), (o.til, -108, 10, 19.4, .1, .1)], t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 42)
    return s, sett
RN = {1: .75, 2: 1.45, 3: 2.35, 4: 3.05, 5: 3.60, 6: 4.0}
def atomet(o):
    n0 = o.navn(o.fra + .01); s = scene(22, (.003, .005, .012), "None", .25); s.stjerner(500, seed=2, str_=.4); s.lampe((-4, -7, 7), (0, 0, 0), 500, 4); s.lampe((6, 4, 5), (0, 0, 0), 300, 4, (.6, .75, 1)); kj = s.kule(.20, (0, 0, 0), s.stoff((1, .16, .03), 0, .3, .5), 40); kg = Glod(s, (1, .20, .05), 3); T = {k: o.S[k]["fra"] for k in ("atom", "hopp", "farger", "linjer", "opptak")}; bl = [s.lys_stoff((.16, .32, .62), .55) for _ in RN]; ri = {n: s.ror([(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 200, endpoint=False)], .016, bl[n - 1], True) for n, r in RN.items()}; el = s.kule(.125, (0, 0, 0), s.lys_stoff(ELEKTRON, 1.2), 28); eg = Glod(s, (.10, .42, 1), 3); sp = s.strek(80, .035, s.lys_stoff(ELEKTRON, .7))
    ops = n0 == "opptak"; st = {l: s.lys_stoff(farge(l), 1.4) for l in H}; bg = lambda l: .20 + .34 * (l - 390) / 320; fo = {l: Foton(s, st[l], bolge=bg(l), amp=.20, lengde=1.8, r=.036) for l in H}; FR = {3: 656.3, 4: 486.1, 5: 434.0, 6: 410.2}
    if not ops:   # (tid, fra, til); et hopp ned sender ut et foton
        HP = [(T["hopp"] + 3.6, 3, 2), (T["hopp"] + 7.4, 2, 3), (T["farger"] + 2.0, 3, 2), (T["farger"] + 3.7, 2, 4), (T["farger"] + 5.2, 4, 2), (T["farger"] + 6.7, 2, 5), (T["farger"] + 8.2, 5, 2), (T["farger"] + 9.7, 2, 3)]; n1 = 3; b = None
        ga = np.random.default_rng(7); land = []; k = 0
        for a in np.arange(T["linjer"] + .2, T["linjer"] + 10.4, .14): l = [656.3, 656.3, 486.1, 656.3, 434.0, 486.1, 656.3, 410.2][k % 8]; land.append((a, l, ga.uniform(-1, 1), ga.uniform(-1, 1))); k += 1
        b = Band(s, -3.2, 3.2, -.62, .62, 0, 390, 680, 1, False, gruppe(s, (12, 0, 0))); LI = {l: b.linje(l, .05) for l in H}; pool = [(Foton(s, st[l], bolge=bg(l) * .7, amp=.11, lengde=.9, r=.022), l) for l in H for _ in range(9)]
    else: HP = [(o.fra + 6.4, 2, 4)]; n1 = 2; alle = [(Foton(s, s.lys_stoff(farge(l), 1.3), bolge=bg(l), amp=.17, lengde=1.5, r=.030), l) for l in (486.1, 690, 620, 580, 540, 510, 460, 420, 640, 560)]
    vink = lambda t: -.9 * (t - o.fra) + .4
    def sett(t):
        n, r = n1, RN[n1]; akt = None; s.merker = {}
        for a, f, til in HP:
            if t >= a: n = til; k = mellom(t, a, a + .45); r = RN[f] + (RN[til] - RN[f]) * k; akt = (a, f, til)
            else: break
        i = t - o.fra; vis = 1 if ops else mellom(t, T["atom"] + 2.6, T["atom"] + 3.4); w = vink(t); q = Vector((r * math.cos(w), r * math.sin(w), 0)); el.location = q; el.hide_render = False; eg.sett(q, .42, .5); kg.sett((0, 0, 0), .55, .35); sp.sett([(r * math.cos(w + d), r * math.sin(w + d), 0) for d in np.linspace(.75, 0, 80)], .05 + .95 * np.linspace(0, 1, 80) ** 1.5, not akt or t > akt[0] + .7)
        for k, m in enumerate(bl): m_ = emi(m); tent = 1 if (k + 1 == n) else 0; m_[1].default_value = (.45 + (.9 if tent else 0)) * (mellom(t, T["atom"] + 3.0 + .55 * k, T["atom"] + 3.6 + .55 * k) if not ops else 1)
        for l, f in fo.items(): f.sett((0, 0, -99), (1, 0, 0), 0)
        if not ops:
            for a, f, til in HP:
                if til < f and 0 <= t - a - .15 < 3.2: d = t - a - .15; p0 = Vector((RN[2] * math.cos(vink(a)), RN[2] * math.sin(vink(a)), 0)); re = Vector((1, .15 if f == 3 else -.12 if f == 4 else .32, .10)).normalized(); fo[FR[f]].sett(p0 + re * (3.6 * d + .5), re, min(1, d / .25), (0, 0, 1))
            tl = T["linjer"]; x = 12 * mellom(t, tl - .7, tl + 1.0); ant = {l: 0 for l in H}; bruk = 0; i_ = {l: 0 for l in H}
            for f, l in pool: f.k.sett(None, None, False)
            for a, l, y, z in land:
                d = (t - a) / .95; X = b.x(l) + 12
                if d >= 1: ant[l] += 1
                elif d > 0: j = [p for p in pool if p[1] == l]; m = i_[l]; i_[l] += 1; m < len(j) and j[m][0].sett((X, -.25 - .5 * (1 - d), .42 * z - 4.4 * (1 - d)), (0, .11, 1), min(1, d * 5, (1 - d) * 7), (0, -1, 0))
            for l, (ob, e) in LI.items(): ob.hide_render = ant[l] == 0; e[1].default_value = 1.4 * (1 - math.exp(-ant[l] / 7)) + .04
            az, elv, av, z, li = bane([(o.fra, -80, 38, 7.5, 0, 42), (T["atom"] + 6, -90, 40, 14.6, -.25, 42), (T["hopp"], -92, 41, 14.2, -.25, 42), (T["farger"], -86, 38, 14.8, -.25, 42), (tl - .8, -90, 40, 14.4, -.25, 42), (tl + 1.0, -100, 22, 11.2, 0, 42), (o.til, -93, 12, 10.2, 0, 42)], t); s.se(rundt(az, elv, av, (x, 0, z)), (x, 0, z), li)
            for nn in (1, 2, 3, 4, 5, 6): u = mellom(t, T["atom"] + 3.2 + .55 * (nn - 1), T["atom"] + 3.8 + .55 * (nn - 1)) * (1 - mellom(t, tl - .9, tl - .3)); s.merker[f"n{nn}"] = (RN[nn] * math.cos(-2.2), RN[nn] * math.sin(-2.2), .16, u)
        else:
            for k, (f, l) in enumerate(alle):
                y = [(-1.45, 0), (-3.2, .3), (2.6, .2), (-2.3, .5), (1.5, .5), (3.4, 0), (-.4, .75), (.8, .9), (-3.9, .4), (2.1, -.4)][k]; a = o.fra + (6.4 if k == 0 else .5 + .95 * ((k * 3) % 10)); per = 5.0
                d = (t - a) if k == 0 else ((t - a) % per - 2.2 if t > a - 2.2 else -9)
                p = q if k == 0 and abs(t - a) < 0 else Vector((0, y[0], y[1])); X = 3.3 * d; slutt = Vector((RN[2] * math.cos(vink(a)), RN[2] * math.sin(vink(a)), 0)) if k == 0 else p; f.sett(Vector((slutt.x + X, slutt.y, slutt.z)) if k == 0 else Vector((X, p.y, p.z)), (1, 0, 0), (min(1, -d / .25) if d < 0 else 0) * (d > -3) if k == 0 else min(1, max(0, (d + 2.4) * 3), max(0, (2.7 - d) * 3)), (0, 0, 1))
            az, elv, av = bane([(o.fra, -84, 36, 14.8), (o.til, -96, 40, 14.4)], t); s.se(rundt(az, elv, av), (0, 0, 0), 42)
            for nn in (2, 4): s.merker[f"n{nn}"] = (RN[nn] * math.cos(-2.2), RN[nn] * math.sin(-2.2), .16, 1)
    return s, sett
def finger(o):
    s = scene(20, (.006, .008, .015), "None", .2); s.lampe((-4, -8, 6), (0, 0, 0), 300, 5); B = []
    for k, (n, L) in enumerate(LINJER.items()): z = 1.62 - 1.08 * k; g = gruppe(s); b = Band(s, -4.6, 6.4, z - .40, z + .40, 0, 390, 715, 1, False, g); B.append((g, [(b.linje(l, .022 + .022 * w), w) for l, w in L], z, n))
    def sett(t):
        i = t - o.fra; s.merker = {}
        for k, (g, L, z, n) in enumerate(B):
            u = mellom(i, .3 + .9 * k, 1.1 + .9 * k); g.location = (0, 2.5 * (1 - u), 0)
            for (ob, e), w in L: e[1].default_value = 1.4 * u * (.35 + .65 * w)
            s.merker[n] = (-5.9, -.1, z - .02, u)
        s.se((.55 + .5 * math.sin(.2 * i), -15.8 + .06 * i, .2), (.15, 0, 0), 40)
    return s, sett
OPPTAK = [("apning", "apning", stjerne), ("prisme", "gass", prisme), ("atom", "linjer", atomet), ("finger", "finger", finger), ("opptak", "opptak", atomet), ("stjerne", "stjerne", stjerne), ("helium", "helium", stjerne), ("husk", "husk", stjerne)]
