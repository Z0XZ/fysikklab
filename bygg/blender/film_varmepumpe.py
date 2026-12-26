"""Scenene til «Varmepumpa fra innsiden». Rendres av film_motor.py.
Fargen på kjølemediet viser temperaturen: −20 °C er blått og 45 °C er rødt. Vi går med klokka: fordamper (ute, venstre), kompressor (oppe),
kondensator (inne, høyre) og ventil (nede). Kulene i røret ligger spredt der det er gass, og tett der det er væske."""
from f1_felles import *
FARGE = [(-20, (.02, .16, 1.0)), (-5, (.05, .42, .95)), (15, (.45, .30, .45)), (30, (1.0, .22, .04)), (45, (1.0, .04, .01))]
def tf(T): return tuple(float(np.interp(T, [q[0] for q in FARGE], [q[1][k] for q in FARGE])) for k in range(3))
def snokk(x0, x1, z0, z1, n, y=0):   # rør i slynger, nedenfra og opp
    p = []
    for k in range(n): z = z0 + (z1 - z0) * k / (n - 1); a, b = (x0, x1) if k % 2 == 0 else (x1, x0); p += [(a, y, z), (b, y, z)]
    return p
V0, V1, Z0, Z1 = -5.5, -2.9, -1.35, 1.35
UTE = snokk(V1, V0, Z0, Z1, 6); INNE = [(-x, y, z) for x, y, z in reversed(snokk(V1, V0, Z0, Z1, 6))]
HJ = [(0, 0, -2.0), (-2.2, 0, -2.0), (-2.2, 0, Z0)] + UTE + [(V0 - .0, 0, 2.0)][:0] + [(-2.2, 0, Z1), (-2.2, 0, 2.0), (0, 0, 2.0), (2.2, 0, 2.0), (2.2, 0, Z1)] + INNE + [(2.2, 0, Z0), (2.2, 0, -2.0)]
class Krets:
    def __init__(k, s, stoffer_=True):
        b = k.b = Bane([Vector(q) for q in HJ], .16, True, 6); k.s = s; f = lambda q: b.naer(q); k.vent, k.fa, k.fb, k.komp, k.ka, k.kb = f((0, 0, -2.0)), f((V1, 0, Z0)), f((-2.2, 0, Z1)), f((0, 0, 2.0)), f((2.2, 0, Z1)), f((2.2, 0, Z0)); L = b.L
        k.d0 = k.vent; r = lambda q: (q - k.vent) % L; k.K = [(0, 30, 1.0), (.25, -20, .85), (r(k.fa), -20, .85), (r(k.fb), -18, 0), (r(k.komp) - .3, -15, 0), (r(k.komp) + .3, 48, 0), (r(k.ka), 45, 0), (r(k.kb), 32, 1), (L - .1, 30, 1), (L, 30, 1)]   # (avstand fra ventilen, temperatur, andel væske)
        n = 150; a = np.linspace(0, L, n + 1); k.m = []
        for i in range(n): d = (a[i] + a[i + 1]) / 2; T, v = k.ved(d); m = s.stoff(tf(T), .1, .2, .30, tf(T), .36); o = s.ror(b.del_(k.vent + a[i] - .002, k.vent + a[i + 1] + .002, 5), .105, m); o.visible_shadow = False
    def ved(k, r): x = [q[0] for q in k.K]; return float(np.interp(r, x, [q[1] for q in k.K])), float(np.interp(r, x, [q[2] for q in k.K]))
class Flyt:
    """Partikler med tetthet etter andelen væske: like mange passerer overalt hvert sekund, så gassen går fort og væsken sakte."""
    def __init__(f, k, n=330):
        f.k = k; L = k.b.L; r = np.linspace(0, L, 2000); tett = np.array([1 + 2.6 * k.ved(x)[1] for x in r]); c = np.concatenate([[0], np.cumsum((tett[1:] + tett[:-1]) / 2 * np.diff(r))]); f.r, f.c = r, c / c[-1]; f.n = n; g = np.random.default_rng(3); f.w = g.uniform(-1, 1, (n, 2)); f.o = []; f.fase = np.arange(n) / n; f.ku = []
        f.farger = [k.s.lys_stoff(tf(T), 1.1) for T in np.linspace(-20, 48, 12)]; a = k.s.kule(.042, (0, 0, 0), f.farger[0], 12)
        for i in range(n): o = bpy.data.objects.new("p", a.data); k.s.S.collection.objects.link(o); o.material_slots[0].link = "OBJECT"; o.visible_shadow = False; f.ku.append(o)
        a.hide_render = True
    def sett(f, t, fart=.030):
        for i, o in enumerate(f.ku):
            u = (f.fase[i] + fart * t) % 1; r = float(np.interp(u, f.c, f.r)); T, v = f.k.ved(r); d = f.k.vent + r; q = f.k.b.sted(d); re = f.k.b.ret(d); a = Vector((0, 1, 0)); b = re.cross(a); s_ = .052 * (1 + .1 * math.sin(9 * t + i)); q = q + a * f.w[i, 0] * s_ + b * f.w[i, 1] * s_; o.location = q; o.scale = [.85 + .45 * v] * 3; o.material_slots[0].material = f.farger[min(11, max(0, int(round((T + 20) / 68 * 11))))]
def maskin(s, k):
    me, mo = s.stoff((.55, .58, .64), .9, .28), s.stoff((.05, .06, .09), .3, .4); fin = s.stoff((.50, .56, .66), .6, .35, alfa=.30)
    for sx in (-1, 1): [setattr(s.boks((.025, .75, 3.1), (sx * (2.98 + .20 * j), .05, 0), fin, 0), "visible_shadow", False) for j in range(13)]
    s.dreid([(0, -.62), (.50, -.62), (.56, -.55), (.56, .55), (.50, .62), (0, .62)], mo, 64, (0, .06, 2.0)); s.dreid([(.565, -.12), (.575, -.12), (.575, .12), (.565, .12)], s.stoff((1, .42, .04), .3, .3), 64, (0, .06, 2.0)); v = s.boks((.52, .52, .52), (0, 0, -2.0), me, .06); v.rotation_euler = (0, math.pi / 4, 0); s.ror([(0, 0, -1.8), (0, 0, -1.35)], .06, me); s.boks((.62, .16, .10), (0, 0, -1.32), s.stoff((.75, .10, .05), .2, .35), .04)
def vegg(s, z=3.0):
    v = s.stoff((.20, .17, .15), 0, .9); s.boks((.36, 5, 9), (0, 3.4, 0), v, 0); s.boks((14, .1, 9), (-7.18, 5.9, 0), s.stoff((.035, .07, .16), 0, .95), 0); s.boks((14, .1, 9), (7.18, 5.9, 0), s.stoff((.20, .085, .04), 0, .95), 0)
def krets(o):
    N = o.navn(o.fra + .01); s = scene(22, (.010, .013, .022), "None", .35); s.lampe((-6, -8, 6), (-4, 0, 0), 520, 4, (.62, .78, 1)); s.lampe((6, -8, 6), (4, 0, 0), 520, 4, (1, .80, .58)); s.lampe((0, -9, -3), (0, 0, 0), 160, 5, (.9, .92, 1)); vegg(s); k = Krets(s); maskin(s, k); fl = Flyt(k); T = {n: o.S[n]["fra"] for n in ("krets", "fordamper", "kompressor", "kondensator", "ventil", "lov")}; g = np.random.default_rng(4)
    kald, varm = s.lys_stoff((.30, .62, 1.0), 1.0), s.lys_stoff((1.0, .42, .10), 1.0); luft = [Kuler(s, 60, .055, kald, 10), Kuler(s, 60, .055, varm, 10)]; [q.skygge(False) for q in luft]; H = g.uniform(-1, 1, (120, 3)); W = g.uniform(0, 6.28, (120, 3)); F_ = g.uniform(.8, 1.4, (120, 3)); pil = [[s.vektor(.050, s.lys_stoff((1, .16, .03), 1.0)) for _ in range(5)] for _ in range(2)]
    sp = [s.lampe(q, m, 0, 1.6, c) for q, m, c in (((-4.2, -4, 2), (-4.2, 0, 0), (.6, .8, 1)), ((0, -4, 4), (0, 0, 2), (1, .9, .8)), ((4.2, -4, 2), (4.2, 0, 0), (1, .8, .6)), ((0, -4, 0), (0, 0, -2), (.9, .95, 1)))]
    # sylinder som viser kompresjonen
    gl = glass(s, alfa=.14); sg = gruppe(s, (0, -1.7, .0)); cy = s.dreid([(.70, -1.15), (.72, -1.15), (.72, 1.0), (.70, 1.0)], gl, 64, forelder=sg); bu = s.dreid([(0, -1.25), (.76, -1.25), (.76, -1.12), (0, -1.12)], s.stoff((.5, .53, .6), .9, .25), 64, forelder=sg); st = gruppe(s); st.parent = sg; s.dreid([(0, 0), (.68, 0), (.68, .22), (0, .22)], s.stoff((.7, .72, .78), .9, .2), 64, forelder=st); s.ror([(0, 0, .2), (0, 0, 2.2)], .09, s.stoff((.7, .72, .78), .9, .2), forelder=st); gm = s.lys_stoff(tf(-15), 1.1); gk = Kuler(s, 70, .055, gm, 12); [setattr(q, "parent", sg) for q in gk.o]; P0 = g.uniform(-1, 1, (70, 3)); alt = [cy, bu, *st.children, *gk.o]
    if N == "lov": kam = [(o.fra, 0, 18.4, .1, 42), (o.til, 0, 17.6, .1, 42)]
    else: kam = [(T["krets"], 0, 19.5, .12, 42), (T["fordamper"] - .8, 0, 17.6, .12, 42), (T["fordamper"] + 1.2, -4.4, 11.4, .0, 42), (T["kompressor"] - .6, -4.4, 11.0, .05, 42), (T["kompressor"] + 1.2, 0, 13.4, .42, 42), (T["kondensator"] - .5, 0, 12.8, .42, 42), (T["kondensator"] + 1.2, 4.4, 11.4, 0, 42), (T["ventil"] - .5, 4.4, 11.0, 0, 42), (T["ventil"] + 1.2, 0, 7.2, -1.5, 42), (o.til - 2.6, 0, 7.0, -1.5, 42), (o.til, 0, 17.8, .1, 42)]
    def sett(t):
        i = t - o.fra; x, av, z, li = bane(kam, t); s.se((x + .5 * math.sin(.15 * i), -av, z + .06 * av), (x, 0, z), li); fl.sett(t); s.merker = {}
        for j in range(2):
            for q in range(60): n = j * 60 + q; c = (-1 if j == 0 else 1) * (4.2 + 2.4 * H[n, 0]); h = Vector((c, -.9 + .5 * H[n, 1], 2.3 * H[n, 2])) + Vector([(.22 if j == 0 else .36) * math.sin((1.4 if j == 0 else 2.3) * F_[n, a] * t + W[n, a]) for a in range(3)]); luft[j].flytt(q, h)
        a = [puls(t, T["krets"] + 4.0 + .9 * j, T["krets"] + 5.6 + .9 * j, .4, .5) if N != "lov" else 0 for j in range(4)]
        for l, u in zip(sp, a): l.data.energy = 260 * u
        if N != "lov":
            f, c = mellom(t, T["fordamper"] + 2.8, T["fordamper"] + 4.0) * (1 - mellom(t, T["kompressor"] - .3, T["kompressor"] + .6)), mellom(t, T["kondensator"] + 1.8, T["kondensator"] + 3.0) * (1 - mellom(t, T["ventil"] - .3, T["ventil"] + .6))
            s.merker = {"fordamper": (-4.2, 0, 2.05, a[0]), "kompressor": (0, 0, 2.95, a[1]), "kondensator": (4.2, 0, 2.05, a[2]), "ventil": (0, 0, -2.75, a[3])}
            u = mellom(t, T["fordamper"] + 2.0, T["fordamper"] + 2.8) * (1 - mellom(t, T["kompressor"] - .3, T["kompressor"] + .3)); s.merker |= {"−10 °C": (-6.7, -1, 1.7, u), "−20 °C": (-4.2, -.3, -1.75, u)} if u > .02 else {}
            w = mellom(t, T["kondensator"] + 1.4, T["kondensator"] + 2.2) * (1 - mellom(t, T["ventil"] - .3, T["ventil"] + .3)); s.merker |= {"21 °C": (6.6, -1, 1.7, w), "45 °C → 32 °C": (4.2, -.3, -1.75, w)} if w > .02 else {}
        else: f = c = mellom(i, .6, 1.6); v = mellom(i, .4, 1.2); s.merker = {"−10 °C": (-6.9, -1, 2.2, v), "−20 °C": (-4.2, -.3, 1.85, v), "21 °C": (6.9, -1, 2.2, v), "45 °C → 32 °C": (4.2, -.3, 1.85, v)}
        for j in range(5):
            b = .10 * math.sin(3 * t + j); z_ = -1.1 + .55 * j; pil[0][j].sett((-6.75 + b, -.75, z_), (1.0 * f, 0, 0)); pil[1][j].sett((5.65 + b, -.75, z_), (1.0 * c, 0, 0))
        k_ = t - T["kompressor"]; vis = 0 if N == "lov" else mellom(k_, .6, 1.4) * (1 - mellom(t, T["kondensator"] - .5, T["kondensator"] + .1)); sg.scale = [max(vis, .01)] * 3; [setattr(q, "hide_render", vis < .03) for q in alt]
        if vis > .02:
            p = mellom(k_, 3.4, 7.2); h = 1.55 - 1.05 * p; st.location = (0, 0, -1.10 + h + .06); e = emi(gm); Tn = -15 + 63 * p; e[0].default_value = (*tf(Tn), 1); fart = 1.4 + 1.6 * p
            for q in range(70): s_ = [math.sin(fart * F_[q, a] * 1.6 * t * (1 if a else 1) + W[q, a] + 3 * P0[q, a]) for a in range(3)] if 0 else [2 / math.pi * math.asin(math.sin(2.1 * F_[q, a] * (t + .55 * max(0, k_ - 3.4)) + W[q, a])) for a in range(3)]; r = .58; gk.o[q].location = (r * s_[0] * math.sqrt(1 - .5 * s_[1] ** 2), r * s_[1] * math.sqrt(1 - .5 * s_[0] ** 2), -1.05 + (h - .06) * (.5 + .5 * s_[2]))
            s.merker["T"] = (1.28, -1.7, -.3, vis) if 0 else (0, 0, 99, 0)
    return s, sett
# ---------- Huset ----------
def hus(o):
    n = o.navn(o.fra + .01); s = scene(26, (.008, .013, .032), "None", .35); s.stjerner(900, seed=4, str_=.6); g = np.random.default_rng(8); s.lampe((-10, -8, 12), (0, 0, 0), .55, .02, (.55, .70, 1), True); s.lampe((8, -12, 8), (0, 0, 1), 380, 6, (.5, .65, 1)); X, Y = np.linspace(-22, 22, 111), np.linspace(-9, 30, 90); h = lambda x, y: .10 * math.sin(.6 * x + .3 * y) + .07 * math.sin(1.3 * y + x) + max(0, y - 7) * .16 * (1 + .5 * math.sin(.35 * x)) ; snow = s.stoff((.74, .82, .94), 0, .75); s.flate([(x, y, h(x, y)) for y in Y for x in X], [(j * 111 + i, j * 111 + i + 1, (j + 1) * 111 + i + 1, (j + 1) * 111 + i) for j in range(89) for i in range(110)], snow, True)
    ve, ta, li, hv = s.stoff((.42, .055, .035), 0, .65), s.stoff((.80, .87, .97), 0, .7), s.lys_stoff((1, .60, .20), 2.2), s.stoff((.8, .8, .78), 0, .6); s.boks((4.6, 3.4, 2.5), (.6, 1.6, 1.25), ve, .02); [s.boks((4.62, .02, .02), (.6, -.11, .25 + .22 * k), s.stoff((.30, .035, .025), 0, .7), 0) for k in range(11)]; a = [(-2.0, -.55, 2.42), (3.2, -.55, 2.42), (3.2, 3.75, 2.42), (-2.0, 3.75, 2.42), (-2.0, 1.6, 4.1), (3.2, 1.6, 4.1)]; [s.flate([Vector(q) + Vector((0, 0, d)) for q in a], [(0, 1, 5, 4), (2, 3, 4, 5)], m) for d, m in ((0, s.stoff((.05, .05, .06), 0, .7)), (.14, ta))]; s.flate([(-1.7, -.1, 2.42), (-1.7, 3.3, 2.42), (-1.7, 1.6, 3.8), (2.9, -.1, 2.42), (2.9, 3.3, 2.42), (2.9, 1.6, 3.8)], [(0, 1, 2), (3, 4, 5)], ve); s.boks((.5, .5, 1.1), (1.8, 1.9, 4.2), s.stoff((.25, .10, .07), 0, .8), .02)
    for x in (.15, 1.75):
        s.boks((1.05, .06, 1.05), (x, -.13, 1.45), hv, .01); s.boks((.88, .06, .88), (x, -.15, 1.45), li, 0); [s.boks(b, (x, -.19, 1.45), hv, 0) for b in ((.05, .03, .88), (.88, .03, .05))]; q = s.lampe((x, -.3, 1.4), (x, -4, 0), 55, .9, (1, .62, .25))
    ut = gruppe(s, (-1.02, -.55, .30)); hvit = s.stoff((.80, .82, .85), .1, .4); s.boks((1.15, .50, .92), (0, 0, .50), hvit, .04, ut); s.dreid([(.36, 0), (.40, 0), (.40, .03), (.36, .03)], s.stoff((.05, .055, .07), .2, .4), 48, forelder=ut).rotation_euler = (math.pi / 2, 0, 0); ut.children[-1].location = (-.10, -.25, .50); mk = s.dreid([(0, 0), (.37, 0)], s.stoff((.03, .035, .05), .1, .6), 48, forelder=ut); mk.rotation_euler = (math.pi / 2, 0, 0); mk.location = (-.10, -.252, .50); vf = gruppe(s, (-.10, -.275, .50)); vf.parent = ut
    for k in range(3): w = 2.094 * k; q = s.boks((.31, .02, .15), (.17 * math.cos(w), 0, .17 * math.sin(w)), s.stoff((.25, .28, .34), .2, .4), .01, vf); q.rotation_euler = (.35, -w, 0)
    kr, stm = s.stoff((.035, .10, .075), 0, .85), s.stoff((.08, .045, .03), 0, .9)
    for _ in range(30):
        x, y = g.uniform(-17, 17), g.uniform(5, 20); a_ = g.uniform(1.5, 2.8); z = h(x, y); s.ror([(x, y, z), (x, y, z + .5 * a_)], .08 * a_, stm); [(s.dreid([(0, 0), ((.42 - .1 * k) * a_, 0), (0, .62 * a_)], kr, 14, (x, y, z + (.3 + .32 * k) * a_)), s.dreid([(0, .14 * a_), ((.31 - .075 * k) * a_, .15 * a_), (0, .64 * a_)], snow, 14, (x, y, z + (.31 + .32 * k) * a_))) for k in range(3)]
    fn = Kuler(s, 170, .022, s.lys_stoff((.85, .92, 1), .9), 8); fn.skygge(False); H = g.uniform(0, 1, (170, 4)); pi = [s.vektor(.050, s.lys_stoff((1, .22, .04), 1.0)) for _ in range(3)]
    def sett(t):
        i = t - o.fra; vf.rotation_euler = (0, 11 * t, 0); f = mellom(i, 3.8, 5.0) if n == "apning" else 1; s.merker = {}
        for k in range(170): a_ = H[k]; fn.flytt(k, (-9 + 18 * ((a_[0] + .012 * t) % 1) + .15 * math.sin(t + 9 * a_[3]), -6.5 + 6 * a_[1], 6.2 - 6.2 * ((a_[2] + .085 * t * (.7 + .6 * a_[3])) % 1)))
        for k, p in enumerate(pi): b = (t * .55 + k / 3) % 1; q = Vector((-4.3 + 1.5 * b, -.75, .55 + .28 * k)); p.sett(q, Vector((.95 * f * math.sin(math.pi * b) ** .5, 0, 0)))
        kam = [(o.fra, -108, 7, 15.5, .3, 1.75), (o.til, -96, 6, 11.8, -.2, 1.55)] if n == "apning" else [(o.fra, -92, 7, 12.0, 0, 1.6), (o.til, -76, 9, 15.0, .2, 1.75)]; az, el, av, x, z = bane(kam, t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 40); s.merker = {"−10 °C ute": (-5.2, -.75, 2.0, mellom(i, .8, 1.6))} if n == "apning" else {}
    return s, sett
def luft(o):
    """Kald luft til venstre, varm luft til høyre. Molekylene til høyre går fortere."""
    s = scene(22, (.006, .010, .022), "None", .3); s.lampe((-5, -8, 7), (0, 0, 0), 900, 4, (.8, .9, 1)); s.lampe((7, -6, 3), (0, 0, 0), 700, 4, (1, .8, .6)); g = np.random.default_rng(5); m = [s.stoff((.06, .30, .95), 0, .25, .12), s.stoff((1, .20, .04), 0, .25, .12)]; M = []; vg = s.boks((.16, 5.2, 7.2), (0, 0, 0), glass(s, alfa=.30), .02); N = 30
    for j in range(2):
        for k in range(N): a = gruppe(s); [s.kule(.24, (x, 0, 0), m[j], 28, a) for x in (-.17, .17)]; M.append((a, j, g.uniform(0, 1, 3), g.uniform(.7, 1.3, 3) * g.choice([-1, 1], 3), g.uniform(0, 6, 3)))
    pi = [s.vektor(.10, s.lys_stoff((1, .30, .05), 1.0), 2.6) for _ in range(3)]
    tri = lambda x: abs((x % 2) - 1)
    def sett(t):
        i = t - o.fra; f = mellom(i, 5.6, 7.0); s.merker = {"−10 °C": (-4.4, -2.6, 2.75, mellom(i, .4, 1.1)), "21 °C": (4.4, -2.6, 2.75, mellom(i, .4, 1.1))}
        for a, j, p, v, w in M: V = (.150 if j == 0 else .30); q = [tri(p[k] * 2 + V * v[k] * i * (1 if k != 1 else .8)) for k in range(3)]; a.location = ((-7.6 + 7.1 * q[0]) if j == 0 else (.5 + 7.1 * q[0]), -2.2 + 4.6 * q[1], -3.1 + 6.2 * q[2]); a.rotation_euler = [c + V * 5 * i * d for c, d in zip(w, v)]
        for k, p in enumerate(pi): p.sett((1.6, -2.7, 1.3 - 1.3 * k), (-3.2 * f, 0, 0))
        w = math.radians(-6 + 12 * i / o.varighet); s.se((15.4 * math.sin(w), -15.4 * math.cos(w), 1.4), (0, 0, 0), 42)
    return s, sett
def regnskap(o):
    """Søyler av klosser: 2 kJ fra utelufta og 1 kJ elektrisk energi blir 3 kJ varme. I «kulde» endres delene med temperaturen ute."""
    s = scene(22, (.012, .015, .025), "None", .3); studio(s, .55, 0, (.030, .036, .052), .32); mv, me = s.stoff((.95, .13, .03), 0, .28, .25), s.stoff((1, .62, .05), 0, .28, .30); T = {k: o.S[k]["fra"] for k in ("regnskap", "cop", "kulde")}; B = 1.05
    pl = [s.boks((1.9, 1.9, .06), (x, 0, .03), s.stoff((.07, .085, .13), .2, .35), .02) for x in (-4.0, -1.2, 3.6)]; ute, el, a2, a1 = (s.boks((1.3, 1.3, 1), (0, 0, -9), m, .05) for m in (mv, me, mv, me)); pi = s.vektor(.09, s.lys_stoff((.85, .9, 1), .9), 2.6); vp = gruppe(s, (1.15, .9, 0))
    def ko(b, x, z, h): b.scale = (1, 1, max(h, .001)); b.location = (x, 0, .06 + z + h / 2); b.hide_render = h < .02
    def sett(t):
        i = t - o.fra; a, b = mellom(i, .5, 1.6), mellom(i, 3.0, 4.0); c = mellom(i, 5.6, 7.2); k = mellom(t, T["kulde"] + 2.2, T["kulde"] + 7.0); cop = float(np.interp(k, [0, .5, 1], [3.0, 2.45, 2.03])) if k < 1 else 2.03; H = 3 * B; w = H / cop; ko(ute, -4.0, 0, (H - w) * a); ko(el, -1.2, 0, w * b); ko(a2, 3.6, 0, (H - w) * c); ko(a1, 3.6, (H - w) * c, w * c); pi.sett((.35, 0, 1.2), (1.75 * mellom(i, 4.8, 5.6), 0, 0)); r = mellom(t, T["kulde"], T["kulde"] + .6)
        s.merker = {"fra utelufta": (-4.0, -.7, .06 + (H - w) + .55, a), "elektrisk energi": (-1.2, -.7, .06 + w + .55, b), "varme i huset": (3.6, -.7, H + .62, c)}; az, e, av, x, z = bane([(o.fra, -98, 9, 14.6, 0, 1.75), (T["cop"], -90, 8, 13.6, 0, 1.75), (o.til, -82, 9, 14.0, 0, 1.75)], t); s.se(rundt(az, e, av, (x, 0, z)), (x, 0, z), 42)
    return s, sett
OPPTAK = [("apning", "apning", hus), ("kald", "kald", luft), ("krets", "ventil", krets), ("regnskap", "kulde", regnskap), ("lov", "lov", krets), ("husk", "husk", hus)]
