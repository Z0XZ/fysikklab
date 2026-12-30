"""Scenene til filmen «Nordlys flyr», slutten på Fysikk 1-delen av Siste dråpe. Rendres av film_motor.py.
Skipene, månen og titanplata er de samme som i film_intro.py og film_sorlys.py. Lengder i meter."""
from f1_felles import *
from film_intro import nordlys, draapen, ny, brenn, lys_i, flakk, maane, sollys
from film_sorlys import gr, titanplate, SORLYS
from figurer import Astronaut
TITAN = (.56, .58, .63)
def plate_paa(s, g, x=-24, v=.62):
    """Titanplata der hullet var, sett på avstand. Samme sted som hull=True i nordlys()."""
    m = s.stoff(TITAN, .9, .30); r = 10 + 1.5 * (x + 45) / 63; n = Vector((0, -math.cos(v), math.sin(v))); q = gr(s); q.parent = g; q.location = Vector((x, 0, 0)) + n * (r - .02); q.rotation_mode = "QUATERNION"; q.rotation_quaternion = n.to_track_quat("Z", "X")
    a = s.boks((8.0, 9.2, .55), (0, 0, 0), m, .12, q); so = s.stoff((.16, .15, .15), .8, .5); [s.boks((8.3 if k else .22, .22 if k else 9.5, .5), ((0, y, 0) if k else (y, 0, 0)), so, .05, q) for k, L in ((1, 4.62), (0, 4.02)) for y in (-L, L)]; return a
def gnister(s, n, seed):
    """n gnister med faste retninger. Hver av dem flyr rett fram med jevn fart: Det er ingen tyngde og ingen luft her."""
    r = np.random.default_rng(seed); m = s.lys_stoff((1, .52, .14), 9); ut = []
    for k in range(n): v = Vector((-abs(r.normal(.9, .5)), r.normal(.15, .8), r.normal(.1, .8))).normalized(); ut.append((v, 1.4 + 3.2 * r.random(), r.random(), .35 + .55 * r.random(), s.strek(2, .006 + .007 * r.random(), m)))
    def sett(p, t, paa):
        for k, (v, fart, fase, liv, q) in enumerate(ut): i = ((t + fase * liv) % liv); a = fart * i; q.sett([p + v * a, p + v * (a + .10 + .05 * fart)], 1 - .75 * i / liv, bool(paa))
    return sett
def sveis(o):
    s = ny((.0009, .0014, .0042)); s.stjerner(1800, seed=12); titanplate(s); A = Astronaut(s); s.lampe((-7, 5, 6), (0, 0, 0), 2.0, .01, (1, .95, .88), True); s.lampe((-3, -6, -2), (0, 0, 0), .7, .5, (.35, .70, 1), True)
    X, Y = .955, 1.72; Z = lambda i: 1.36 - 1.55 * klem(i / (o.varighet - .6)); som = s.stoff((.22, .20, .19), .85, .45); so = s.strek(40, .034, som); varm = s.strek(30, .036, s.lys_stoff((1, .30, .04), 4)); fl = s.kule(.045, (0, 0, 0), s.lys_stoff((.75, .88, 1), 60), 20); ild = Glod(s, (.55, .75, 1), 2.2); gn = gnister(s, 70, 4); d = bpy.data.lights.new("sveis", "POINT"); d.color = (.70, .84, 1); d.shadow_soft_size = .05; L = s.nytt("sveis", d)
    haandtak = s.ror([(0, 0, 0), (0, 0, .34)], .030, s.stoff((.85, .30, .05), .2, .4)); spiss = s.ror([(0, 0, .34), (0, 0, .52)], .014, s.stoff((.7, .72, .76), .95, .25)); br = gr(s); br.rotation_mode = "QUATERNION"; haandtak.parent = spiss.parent = br
    # de andre sømmene er ferdige
    [s.ror([(X + .01, a, b), (X + .01, c, e)], .034, som) for a, b, c, e in ((-1.72, 1.51, 1.72, 1.51), (-1.72, -.81, 1.72, -.81), (-1.72, -.81, -1.72, 1.51))]
    def sett(t):
        i = t - o.fra; z = Z(i); p = Vector((X - .02, Y, z)); f = flakk(t, 1); paa = i < o.varighet - .6
        so.sett([(X + .01, Y, 1.51 + (z - 1.51) * k / 39) for k in range(40)], np.ones(40)); varm.sett([(X, Y, min(1.51, z + .42 * k / 29)) for k in range(30)], np.linspace(1.0, .05, 30))
        A.g.location = (-.02, 2.42, z - .42 + .02 * math.sin(.9 * i)); A.g.rotation_euler = (.03, .05, -.38); A.arm(.42, .35 * math.sin(.8 * i)); A.hj.rotation_euler = (0, .10, -.42)
        a = Vector((.50, 2.08, z - .20)); r = (p - a).normalized(); br.location = p - r * .54; br.rotation_quaternion = r.to_track_quat("Z", "Y"); fl.location = p; fl.hide_render = not paa; L.location = p + Vector((-.16, 0, 0)); d.energy = (55 + 60 * f) * paa; ild.sett(p, .34 + .10 * f, (1.6 + 1.2 * f) * paa); gn(p, t, paa)
        x, y, zz, u, v, w, l = bane([(o.fra - 1, -2.7, -1.7, 1.25, .6, 1.25, .75, 40), (o.til + 1, -3.9, -2.9, 1.35, .7, .65, .35, 37)], t); s.se((x, y, zz), (u, v, w), l); s.merker = {}
    return s, sett
def fart_opp(s, g, st):
    """Dråpen med to fulle drivstofftønner."""
    r, b = s.stoff((.50, .02, .03), .3, .35), s.stoff((.55, .60, .72), .8, .3)
    for m in (-1, 1): s.dreid([(0, 2.6), (.72, 2.6), (.80, 2.7), (.80, 4.7), (.72, 4.8), (0, 4.8)], r, 48, (m * 3.15, 0, 0), g); [s.dreid([(.80, z - .06), (.86, z), (.80, z + .06)], b, 48, (m * 3.15, 0, 0), g) for z in (3.05, 3.7, 4.35)]; s.boks((1.2, .3, .3), (m * 2.4, 0, 3.7), b, .05, g)
    return draapen(s, g, st)
def flammer(fl, li, t, st):
    for q, e in enumerate(fl): k = max(.001, st * (.9 + .2 * flakk(t, q))); e.scale = (1, 1, k); e.location = (0, 0, .9 * (1 - k)); e.hide_render = st < .02
    li.energy = 8000 * st
def buk(s, L=5200): return s.lampe((-5, 0, -11.9), (-5, 0, -30), L, 9, (1, .60, .25))
def lasta(o):
    s = ny(); s.stjerner(2600, seed=9, str_=1.15); g = gr(s); H = nordlys(s, g, 0, .3, False, 1.0); lys_i(H, .22); plate_paa(s, g); d = gr(s); fl, li = fart_opp(s, d, .8); maane(s, (-70, 460, -215), 250, 3); buk(s); sollys(s, 2.6, .5)
    def sett(t):
        i = t - o.fra; u = 1 - (1 - klem(i / (o.varighet + 1.5))) ** 1.7; p = Vector((27 - 30 * u, -34 + 31 * u, -59 + 29 * u)); d.location = p; d.rotation_euler = (math.radians(-10 * (1 - u)), math.radians(-24 * (1 - u)), math.radians(-14)); flammer(fl, li, t, .95 - .55 * u)
        k = i / o.varighet; s.se((44 - 14 * k, -92 + 8 * k, -52 + 8 * k), (6 - 6 * k, 0, -37 + 17 * k), 32); s.merker = {}
    return s, sett
def ombord(o):
    s = ny(); s.stjerner(2600, seed=9, str_=1.15); g = gr(s); H = nordlys(s, g, 0, 1, False, 1.0, hver=True); lys_i(H, .1); plate_paa(s, g); d = gr(s); fart_opp(s, d, 0); maane(s, (-110, 460, -235), 230, 3); L = buk(s); sollys(s, 1.7, .55); v = sorted(H["hver"], key=lambda q: q[0]); T = np.linspace(o.varighet - 4.4, o.varighet - 1.4, len(v))
    def sett(t):
        i = t - o.fra; f = mellom(i, -.6, 3.2); d.location = (-5, -1, -27 + 16.2 * f); d.rotation_euler = (0, 0, math.radians(-14 + 12 * f)); [setattr(b, "hide_render", f > .999) for b in d.children_recursive if b.type != "EMPTY"]
        u = mellom(i, 3.0, 4.6); [setattr(q.location, "x", -5 + m * (15.1 - 10 * u)) for m, q in H["dorer"]]; L.data.energy = 5200 * (1 - u)
        for (x, q), a in zip(v, T): w = i - a; q.default_value = .03 if w < 0 else 2.6 * (1 if w > .4 else (1.6 if int(w * 22) % 3 != 1 else .15))
        st = mellom(i, o.varighet - 2.0, o.varighet - .8); [setattr(q, "default_value", .15 + 1.6 * st) for q in H["stripe"]]; k = myk(i / o.varighet); s.se((26 + 12 * k, -52 - 44 * k, -34 + 26 * k), (-4 + 4 * k, 0, -13 + 11 * k), 32 + 1 * k); s.merker = {}
    return s, sett
def trekk(i, T0):
    """Hvor kraftig motoren brenner: to host, og så for fullt fra T0."""
    a = max(0, 1 - abs(i - T0 + 3.0) / .28) * .45; b = max(0, 1 - abs(i - T0 + 1.4) / .36) * .65; return max(a, b, 1.15 * mellom(i, T0, T0 + .25) - .15 * mellom(i, T0 + .25, T0 + 1.0))
def tenning(o):
    s = ny(); s.stjerner(2600, seed=4, str_=1.15); g = gr(s, (0, 0, 0), (0, 0, 0)); H = nordlys(s, g, 1, 1); plate_paa(s, g); maane(s, (110, 600, -215), 235, 5); sollys(s, 1.6, .5); T0 = 4.75; kjerner = [q for q in g.children if q.type == "MESH" and len(q.data.vertices) and abs(q.location.x) < 1e-6 and all(-47.6 < v.co.x + q.location.x < -47.3 for v in q.data.vertices)]
    ly = []
    for y, z in ((-5, -6), (-5, 6), (5, -6), (5, 6)): d = bpy.data.lights.new("m", "POINT"); d.color = (.35, .65, 1); d.shadow_soft_size = 1.5; q = s.nytt("m", d); q.location = (-58, y, z); ly.append(d)
    def sett(t):
        i = t - o.fra; st = trekk(i, T0); brenn(H, t, st); [setattr(q, "hide_render", st < .03) for q in kjerner]; [setattr(d, "energy", 26000 * st * (.8 + .4 * flakk(t, k))) for k, d in enumerate(ly)]; r = .5 * math.exp(-1.6 * max(0, i - T0)) * (i > T0); w = lambda n: r * math.sin(61 * t + 2 * n) * math.sin(37 * t + n)
        k = i / o.varighet; s.se((-108 - 4 * k + w(1), -62 + 6 * k + w(2), 17 - 4 * k + w(3)), (-50 + w(1), 2, -1 + w(3)), 34); s.merker = {}
    return s, sett
def flyr(o):
    s = ny(); s.stjerner(3000, seed=33, str_=1.15); g = gr(s); H = nordlys(s, g, 1, 1); plate_paa(s, g); m = maane(s, (50, 560, -190), 215, 3); sollys(s, 3.4, .45)
    def sett(t):
        i = t - o.fra; x = -118 + 9 * i + 3.4 * i * i; g.location = (x, 0, 0); g.rotation_euler = (math.radians(5), math.radians(-3), 0); brenn(H, t, 1); a = mellom(i, 0, 4.5); s.se((26, -104 + 10 * a, -20), (x * .80 - 2, 0, 4 + 8 * mellom(i, 3.8, 6.0)), 30 + 6 * mellom(i, 4, o.varighet)); s.merker = {}
    return s, sett
def natt(o):
    s = ny((.0008, .0013, .0045)); s.stjerner(2600, seed=9, str_=1.25); g = gr(s, (0, 0, 0), (2, 0, 6)); H = nordlys(s, g, 1, .2, hver=True); lys_i(H, .12); [setattr(e, "default_value", 3.0 if k >= len(H["hver"]) - 6 else .03) for k, (x, e) in enumerate(H["hver"])]; sollys(s, .75, .38); me = s.stoff((.5, .54, .66), .85, .3)
    # Antenna på taket av broa: mast, skål og lampe
    s.ror([(2.5, 0, 15), (2.5, 0, 24)], .16, me, forelder=g); [s.ror([(2.5, 0, 19), (2.5 + a, b, 15.2)], .07, me, forelder=g) for a, b in ((-2.2, -2), (2.2, -2), (0, 2.6))]; sk = s.dreid([(.0, 0), (1.4, .28), (2.5, .95), (2.6, .95), (1.45, .18), (0, -.12)], s.stoff((.70, .74, .84), .4, .35), 64, (-5, 0, 18.4), g); sk.rotation_euler = (math.radians(35), math.radians(38), 0); s.ror([(-5, 0, 15), (-5, 0, 18.3)], .22, me, forelder=g); r = s.kule(.42, (2.5, 0, 24.2), s.lys_stoff((1, .05, .03), 1), 24, g); e = emi(r.data.materials[0])[1]; d = bpy.data.lights.new("v", "POINT"); d.color = (1, .06, .03); d.shadow_soft_size = .4; q = s.nytt("v", d, None, g); q.location = (2.5, -1.6, 23.6); ild = Glod(s, (1, .07, .03), 7); T1 = o.varighet - 4.4
    def sett(t):
        i = t - o.fra; p = any(0 <= i - T1 - .62 * k < .26 for k in range(3)); e.default_value = 40 if p else .25; d.energy = 2600 * p; bpy.context.view_layer.update(); ild.sett(g.matrix_world @ Vector((2.5, 0, 24.2)), 4.2, .55 * p); brenn(H, t, .8); k = i / o.varighet; s.se((33 - 9 * k, -50 + 6 * k, 21 + 1.5 * k), (-3 + 2 * k, 0, 15.5 + 1.0 * k), 33); s.merker = {}
    return s, sett
def ordet(o):
    s = ny((.0008, .0013, .0045)); s.stjerner(3600, seed=21, str_=1.2); r = Vector((.35, 1, .10)).normalized(); g = gr(s); g.rotation_mode = "QUATERNION"; g.rotation_quaternion = r.to_track_quat("X", "Z"); H = nordlys(s, g, 1, .5); lys_i(H, .5); hoy = r.cross(Vector((0, 0, 1))).normalized(); opp = hoy.cross(r); M = r * 3400 + hoy * 420 + opp * 260; s.lampe((-300, -200, 160), (0, 0, 0), .9, .01, (.80, .88, 1), True); a = Glod(s, SORLYS[0], 9); b = Glod(s, SORLYS[2], 8)
    def sett(t):
        i = t - o.fra; u = myk(i / o.varighet); p = sum(math.exp(-((i - 1.7 - .62 * k) / .16) ** 2) for k in range(3)); svart = 1 - mellom(i, o.varighet - 1.1, o.varighet - .1); g.location = r * 90 + hoy * (-46) + opp * (-16); a.sett(M, 70 + 70 * p, (1.6 + 4.0 * p) * svart); b.sett(M * 1.02, 380 + 200 * p, (.02 + .035 * p) * svart); brenn(H, t, .9)
        s.se(-r * (60 - 95 * u) + opp * (14 - 4 * u) + hoy * (-6 * (1 - u)), r * 1000 + hoy * (30 + 80 * u) + opp * (30 + 40 * u), 32 + 6 * u); s.merker = {}
    return s, sett
OPPTAK = [(n, n, f) for n, f in (("sveis", sveis), ("lasta", lasta), ("ombord", ombord), ("tenning", tenning), ("flyr", flyr), ("natt", natt), ("ordet", ordet))]
