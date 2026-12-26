"""Scenene til «Hvor blir massen av?». Rendres av film_motor.py.
Røde kuler er protoner og blågrå er nøytroner. Bindingsenergiene er målte verdier i MeV per nukleon."""
from f1_felles import *
from film_drivhus import Foton, jord
from film_stjerne import Overflate, SOL, klynge
EB = {(1, 0): 0, (1, 1): 1.112, (1, 2): 2.827, (2, 2): 7.074, (3, 4): 5.606, (4, 5): 6.463, (5, 6): 6.928, (6, 6): 7.680, (7, 7): 7.476, (8, 8): 7.976, (9, 10): 7.779, (10, 10): 8.032, (12, 12): 8.261, (14, 14): 8.448, (16, 16): 8.493, (20, 20): 8.551, (26, 30): 8.790, (28, 34): 8.795, (36, 48): 8.717, (38, 50): 8.733, (40, 50): 8.710, (42, 56): 8.635, (47, 60): 8.554, (50, 70): 8.505, (56, 82): 8.393, (60, 82): 8.346, (64, 94): 8.202, (72, 106): 8.005, (79, 118): 7.916, (82, 126): 7.867, (92, 143): 7.591, (92, 146): 7.570}
R = .34
def stoffer(s): return s.stoff((.92, .11, .03), 0, .28, .10), s.stoff((.30, .40, .62), 0, .28, .06)
class Kjerne:
    """Nukleoner i en klynge. Hver kan flyttes for seg."""
    def __init__(k, s, z, n, st, skala=1.0):
        k.g = gruppe(s); a = z + n; k.p = np.array(klynge(a)) * R; k.p = k.p if a > 1 else np.zeros((1, 3)); typ = [i * z // a != (i + 1) * z // a for i in range(a)]; k.P, k.N = Kuler(s, max(z, 1), R, st[0], 22), Kuler(s, max(n, 1), R, st[1], 22); ip = in_ = 0; k.o = []
        for q, t in zip(k.p, typ):
            if t: o = k.P.o[ip]; ip += 1
            else: o = k.N.o[in_]; in_ += 1
            o.location = q; o.parent = k.g; k.o.append(o)
        for o in (*k.P.o[ip:], *k.N.o[in_:]): o.hide_render = True
    def sett(k, sted, vri=0.0, skala=1.0, uro=0.0, t=0.0):
        k.g.location = sted; k.g.rotation_euler = (vri, .7 * vri, .4 * vri); k.g.scale = [max(skala, 1e-3)] * 3
        for i, o in enumerate(k.o):
            o.hide_render = skala < .02
            if uro: o.location = Vector(k.p[i]) + Vector((math.sin(17 * t + 3 * i), math.sin(19 * t + 5 * i), math.sin(23 * t + 7 * i))) * uro
def lyssett(s): s.lampe((-5, -8, 7), (0, 0, 0), 950, 4, (1, .95, .88)); s.lampe((7, -5, -4), (0, 0, 0), 420, 5, (.55, .68, 1)); s.lampe((2, 8, 6), (0, 0, 0), 700, 5, (1, .75, .55))
def sola(o):
    n = o.navn(o.fra + .01); s = scene(20, (.0010, .0014, .0035), "None", .2); s.stjerner(1800, seed=14); ov = Overflate(*SOL, skala=2.8); R_ = 2.4 if n == "apning" else 3.4; c = Vector((0, 0, 0) if n == "apning" else (-6.2, 0, 0)); k = s.kule(R_, c, ov.m, 160); gl = Glod(s, (1, .50, .12), 4); g = np.random.default_rng(4); st = s.lys_stoff((1, .62, .12), 1.3); fo = [(Foton(s, st, bolge=.22, amp=.075, lengde=.9, r=.018), Vector(q).normalized(), g.uniform(0, 1)) for q in g.normal(size=(64, 3)) * (1, .35, 1)]; j = None
    if n == "sola": jm = jord(s); j = s.kule(.42, (5.6, 0, .1), jm, 64); s.lampe((-6, -5, 1), (5.6, 0, 0), 3.5, .02, (1, .95, .88), True); fo += [(Foton(s, st, bolge=.22, amp=.075, lengde=.9, r=.018), Vector((1, 0, .01 + .035 * k_)).normalized(), k_ * .37 + .1) for k_ in range(-2, 4)]
    def sett(t):
        i = t - o.fra; ov.tid(.07 * i); k.rotation_euler = (0, 0, .03 * i); gl.sett(c + Vector((0, -.3, 0)), R_ * 1.6, .32); s.merker = {}
        for f, d, ph in fo: u = (i * .16 + ph) % 1; q = c + d * (R_ * .98 + 8.4 * u); treff = j and (q - j.location).length < .5; f.sett(q, d, 0 if treff or (j and q.x > 5.6 and abs(q.z) < .5) else min(1, 8 * u, 5 * (1 - u)))
        if j: j.rotation_euler = (0, 0, 2.8 + .1 * i); s.merker = {"Jorda": (5.6, 0, -.72, mellom(i, 1.0, 1.8))}
        av = 14.5 - .12 * i; s.se((0, -av, 0), (0, 0, 0), 38)
    return s, sett
def vekt(o):
    """Skålvekt. Utslaget er sterkt overdrevet: forskjellen er 0,75 %."""
    s = scene(24, (.008, .010, .018), "None", .3); studio(s, .55, 0, (.024, .028, .042), .32); me, mo = s.stoff((.72, .60, .34), 1, .22), s.stoff((.05, .055, .08), .3, .35); s.dreid([(0, 0), (1.0, 0), (1.02, .06), (.95, .18), (.35, .26), (.12, .5), (.09, 3.5), (0, 3.56)], me, 72); s.kule(.16, (0, 0, 3.6), me, 32); bj = gruppe(s, (0, 0, 3.55)); s.ror([(-2.9, 0, 0), (-1.4, 0, .10), (0, 0, .13), (1.4, 0, .10), (2.9, 0, 0)], .065, me, forelder=bj); na = s.ror([(0, -.08, .05), (0, -.08, -1.15)], .022, s.lys_stoff((1, .25, .05), 1), forelder=bj); st = stoffer(s); sk = []
    for x in (-1, 1): g = gruppe(s); s.dreid([(0, 0), (.6, .03), (1.05, .16), (1.18, .30), (1.14, .30), (1.0, .20), (.55, .07), (0, .05)], me, 72, forelder=g); [s.ror([(1.15 * math.cos(w), 1.15 * math.sin(w), .29), (0, 0, 1.95)], .012, me, forelder=g) for w in (.5, 2.6, 4.71)]; sk.append(g)
    lo = [s.kule(R, (0, 0, 0), st[k % 2], 40) for k in range(4)]; P0 = [(-.52, -.25, .40), (.30, -.50, .39), (.52, .28, .40), (-.22, .46, .39)]; he = Kjerne(s, 2, 2, st)
    def sett(t):
        i = t - o.fra; f = mellom(i, 9.0, 9.9); v = math.radians(7.5) * (f + .22 * math.exp(-1.4 * max(0, i - 9.9)) * math.sin(3.6 * max(0, i - 9.9)) * (i > 9.9)); bj.rotation_euler = (0, -v, 0)
        for x, g in zip((-1, 1), sk): g.location = (x * 2.9 * math.cos(v), 0, 3.55 + x * 2.9 * math.sin(v) - 1.95)
        for k, (q, p) in enumerate(zip(lo, P0)): a = .8 + .75 * k; u = mellom(i, a, a + .7); q.location = Vector(sk[0].location) + Vector(p) + Vector((0, 0, 2.6 * (1 - u) ** 1.0)); q.hide_render = i < a
        u = mellom(i, 5.4, 6.3); he.sett(Vector(sk[1].location) + Vector((0, 0, .80 + 2.6 * (1 - u))), .5, 1 if i > 5.4 else 0); w = mellom(i, 9.8, 10.6); s.merker = {"to protoner og to nøytroner": (*(Vector(sk[0].location) + Vector((0, -.4, -.38))), mellom(i, 3.6, 4.3)), "heliumkjerne": (*(Vector(sk[1].location) + Vector((0, -.4, -.38))), mellom(i, 6.3, 7.0))}
        az, el, av, z = bane([(o.fra, -80, 9, 11.8, 2.15), (o.til, -94, 6, 10.6, 2.05)], t); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 36)
    return s, sett
def helium(o):
    """«svinn»: delene samles, og energi sendes ut. «emc»: en liten kule blir til lys. «binding»: kjernen dras fra hverandre."""
    n = o.navn(o.fra + .01); s = scene(22, (.004, .006, .014), "None", .25); s.stjerner(700, seed=5, str_=.5); lyssett(s); st = stoffer(s); he = Kjerne(s, 2, 2, st); p = [Vector(q) for q in he.p]; ut = [q.normalized() for q in p]; bl = [Glod(s, (1, .62, .22), 3) for _ in range(2)]; ga = [Foton(s, s.lys_stoff((1, .70, .20), 1.4), bolge=.34, amp=.20, lengde=2.0, r=.034) for _ in range(5)]; pi = [s.vektor(.055, s.lys_stoff((1, .62, .12), 1.0)) for _ in range(4)]; ku = s.kule(.10, (0, 0, 0), s.stoff((1, .72, .22), .2, .2, .8), 32); g = np.random.default_rng(3); ra = [(s.strek(2, .018, s.lys_stoff((1, .60 + .3 * g.random(), .16), 1.2)), Vector(q).normalized(), g.uniform(0, 1), g.uniform(.7, 1.3)) for q in g.normal(size=(90, 3)) * (1, .5, .8)] if n == "emc" else []; ku.hide_render = n != "emc"
    def sett(t):
        i = t - o.fra; s.merker = {}
        if n == "svinn":
            T = 6.0; f = i - T; d = 1.75 * (1 - mellom(i, 3.6, T)) ** 1.2 if f < 0 else 0; [setattr(q, "location", a + b * d) for q, a, b in zip(he.o, p, ut)]; he.g.rotation_euler = (.3 * i, .25 * i, 0); [setattr(q, "hide_render", False) for q in he.o]; bl[0].sett((0, -1.2, 0), .9 + 3.2 * max(0, f) ** .6, .62 * mellom(f, 0, .2) * klem(1 - f / 1.0) ** 2 if f > 0 else 0); bl[1].sett((0, 0, 0), 1, 0)
            for k, q in enumerate(ga): r = Vector((math.cos(1.257 * k + .5), -.15, math.sin(1.257 * k + .5))); q.sett(r * (.8 + 4.2 * max(0, f)), r, min(1, 3 * f) if 0 < f < 3.2 else 0)
            for q in pi: q.sett((0, 0, 0), (0, 0, 0))
        elif n == "binding":
            f = mellom(i, 2.0, 6.6); d = 1.45 * f; [setattr(q, "location", a + b * d) for q, a, b in zip(he.o, p, ut)]; he.g.rotation_euler = (.4 + .06 * i, .3 + .05 * i, .2); m = he.g.rotation_euler.to_matrix(); [setattr(q, "hide_render", False) for q in he.o]; a_ = mellom(i, 1.4, 2.2) * (1 - mellom(i, 6.4, 7.0))
            for q, a, b, v in zip(he.o, p, ut, pi): v.sett(m @ (a + b * (d + .42)), m @ b * 1.15 * a_)
            [q.sett((0, 0, 0), .5, 0) for q in bl]; [q.k.sett(None, None, False) for q in ga]
        else:
            he.sett((0, 0, -50), 0, 0); [q.k.sett(None, None, False) for q in ga]; [q.sett((0, 0, 0), (0, 0, 0)) for q in pi]; u = mellom(i, 5.4, 9.0); ku.scale = [1 + .15 * math.sin(3 * i) * u] * 3; bl[0].sett((0, 0, 0), .5 + 2.4 * u, .16 + .10 * u); bl[1].sett((0, -.5, 0), .30 + .55 * u, .4 + .2 * u)
            for q, r, ph, v in ra: w = (i * .55 * v + ph) % 1; a = .2 + 7 * w; q.sett([r * a, r * (a + 1.1 * u + .02)], [.4, 1], u > .02 and w < .97)
        s.se((1.2 * math.sin(.12 * i), -10.5 + .10 * i, 1.0), (0, 0, 0), 42)
    return s, sett
def fusjon(o):
    s = scene(24, (.020, .007, .002), "None", .3); pl = Overflate((.05, .010, .002), (.42, .13, .02), (1, 1, 1), skala=.13, styrke=.30, forvri=1.6); s.flate([(-30, 20, -14), (30, 20, -14), (30, 20, 14), (-30, 20, 14)], [(0, 1, 2, 3)], pl.m); lyssett(s); st = stoffer(s); d, tr, he, n = Kjerne(s, 1, 1, st), Kjerne(s, 1, 2, st), Kjerne(s, 2, 2, st), Kjerne(s, 0, 1, st); n.o[0].data = n.N.o[0].data; bl = [Glod(s, (1, .62, .25), 3) for _ in range(2)]; T = 4.6; hale_ = s.strek(40, .05, s.lys_stoff((.55, .72, 1), .9))
    def sett(t):
        i = t - o.fra; f = i - T; pl.tid(.1 * i); a = 4.6 * max(0, -f) / T * (1 + .35 * max(0, -f) / T); d.sett((-.45 - a, 0, .05), 1.1 * i, 1 if f < 0 else 0); tr.sett((.45 + a, 0, -.05), -.9 * i, 1 if f < 0 else 0); u = max(0, f); he.sett((-.42 * u, 0, -.06 * u), .8 * i, (1 + .3 * math.exp(-4 * u)) if f >= 0 else 0, .05 * math.exp(-2 * u), t); q = Vector((.6 + 2.6 * u, 0, .32 * u)); n.sett(q, 0, 1 if f >= 0 and q.x < 11 else 0); hale_.sett([q - Vector((2.6, 0, .32)) * .5 * w for w in np.linspace(1, 0, 40)], np.linspace(.05, 1, 40), f > .2 and q.x < 11)
        bl[0].sett((0, -1.2, 0), 1 + 3.4 * u ** .55, .70 * mellom(u, 0, .2) * klem(1 - u / 1.1) ** 2 if f >= 0 else 0); bl[1].sett((0, .3, 0), 2.2, .28 * mellom(u, 0, .25) * klem(1 - u / 4) if f >= 0 else 0); v0, v1 = mellom(i, .4, 1.1) * (f < -.7), mellom(f, .8, 1.5); s.merker = {"deuterium": (-.45 - a, 0, .95, v0), "tritium": (.45 + a, 0, .95, v0), "helium": (-.42 * u, 0, 1.0 - .06 * u, v1), "nøytron": (min(q.x, 5.0), 0, q.z + .65, v1 * (q.x < 5.0))}; s.se((.7 * math.sin(.15 * i), -11.0 + .12 * i, .7), (0, 0, 0), 40)
    return s, sett
def fisjon(o):
    s = scene(24, (.004, .007, .016), "None", .3); lyssett(s); st = stoffer(s); U = Kjerne(s, 92, 143, st); P = U.p.copy(); rek = np.argsort(P[:, 0]); nB = 141; Ba, Kr = np.array(klynge(141)) * R, np.array(klynge(92)) * R; iB, iK, iN = rek[:nB], rek[nB + 2:], rek[nB:nB + 2]; maal = np.zeros_like(P); maal[iB] = Ba[np.argsort(np.argsort(P[iB, 2]))[np.argsort(np.argsort(P[iB, 2]))] if 0 else np.arange(141)]; maal[iK] = Kr[np.arange(92)]
    for idx, F in ((iB, Ba), (iK, Kr)):   # nukleonene går til nærmeste ledige plass i biten sin
        ledig = list(range(len(F))); c = P[idx].mean(0)
        for q in idx: d = np.linalg.norm(F[ledig] - (P[q] - c), axis=1); maal[q] = F[ledig.pop(int(np.argmin(d)))]
    cB, cK = P[iB].mean(0), P[iK].mean(0); n0 = s.kule(R, (0, 0, 0), st[1], 32); n3 = s.kule(R, (0, 0, 0), st[1], 32); bl = [Glod(s, (1, .60, .22), 3) for _ in range(2)]; T1, T2 = 2.6, 5.0; hal = s.strek(40, .05, s.lys_stoff((.55, .72, 1), .9)); rN = [Vector((-.15, -.3, 1)).normalized(), Vector((.35, -.4, -1)).normalized(), Vector((.55, -.5, .85)).normalized()]; fN = 2.5
    def sett(t):
        i = t - o.fra; f = i - T2; x = -2.2 - 5.5 * max(0, T1 - i) / 1.0; n0.location = (x, 0, 0); n0.hide_render = i > T1 or x < -12; hal.sett([(x - 1.6 * w, 0, 0) for w in np.linspace(1, 0, 40)], np.linspace(.05, 1, 40), i < T1 and x > -12); k = mellom(i, T1, T2); u = max(0, f); sv = math.sin(7 * (i - T1)) * math.exp(-.8 * max(0, i - T1)) * (i > T1); L = 1 + .10 * sv + .55 * k ** 2; D = np.array([L, 1 / math.sqrt(L), 1 / math.sqrt(L)]); g = mellom(i, T2 - .9, T2 + .25); ur = .030 + .035 * k
        for j, ob in enumerate(U.o):
            a = P[j] * D; klem_ = 1 - .45 * k ** 3 * math.exp(-(a[0] - .5) ** 2 / .8); a = a * (1, klem_, klem_); w = np.array([math.sin(15 * t + 3 * j), math.sin(17 * t + 5 * j), math.sin(13 * t + 7 * j)]) * ur
            if j in sB: b = cB * (1.35, 1, 1) + maal[j] + np.array([-.85 * u - .35 * g, 0, -.10 * u])
            elif j in sK: b = cK * (1.35, 1, 1) + maal[j] + np.array([1.0 * u + .35 * g, 0, .15 * u])
            else: m = sN[j]; b = np.array([.6, 0, 0]) + np.array(rN[m]) * (.6 + fN * u)
            ob.location = a * (1 - g) + b * g + w
        n3.location = Vector((.6, 0, 0)) + rN[2] * (.6 + fN * u); n3.hide_render = f < 0; bl[0].sett((.4, -2.6, 0), 1.2 + 4.0 * u ** .55, .70 * mellom(u, 0, .2) * klem(1 - u / 1.0) ** 2 if f >= 0 else 0); bl[1].sett((.4, 0, 0), 3.0, .13 * mellom(f, -.2, .1) * klem(1 - u / 3.5) if f >= -.2 else 0); v = mellom(u, .7, 1.4); xb, xk = cB[0] * 1.35 - .85 * u - .35, cK[0] * 1.35 + 1.0 * u + .35
        s.merker = {"uran-235": (0, -.5, 2.95, mellom(i, .3, 1.0) * (1 - mellom(i, T1 + .8, T1 + 1.5))), "barium-141": (xb, -.5, 2.45 - .1 * u, v), "krypton-92": (min(xk, 7), -.5, 2.2 + .15 * u, v * (xk < 7))}; av = bane([(o.fra, 13.0), (o.fra + T2, 14.0), (o.til, 19.5)], t)[0]; s.se((.6 * math.sin(.2 * i), -av, .5), (0, 0, .10), 40)
    sB, sK, sN = set(iB.tolist()), set(iK.tolist()), {int(q): k for k, q in enumerate(iN)}
    return s, sett
def kjede(o):
    s = scene(22, (.004, .007, .016), "None", .25); lyssett(s); st = stoffer(s); sm = Kjerne(s, 14, 20, st); sm.sett((0, 0, -60), 0, 0); lite = Kjerne(s, 7, 10, st); lite.sett((0, 0, -60), 0, 0)
    def kopi(k): g = gruppe(s); [setattr(b, "parent", g) or setattr(b, "location", tuple(p)) or s.S.collection.objects.link(b) for a, p in zip(k.o, k.p) for b in [bpy.data.objects.new("n", a.data)]]; return g
    X = [-6.6, -2.9, .9, 5.0]; T = [1.4, 3.6, 5.8, 8.0]; K = []; NB = []
    for g_, x in enumerate(X):
        for k in range(2 ** g_): z = (k - (2 ** g_ - 1) / 2) * [0, 2.8, 1.42, .72][g_]; sk = [.56, .50, .41, .28][g_]; K.append((g_, Vector((x, 0, z)), sk, kopi(sm), kopi(lite), kopi(lite), Glod(s, (1, .58, .2), 3)))
    bane_ = [(T[0] - 1.6, T[0], Vector((-11, 0, 0)), K[0][1])]; i0 = 0
    for g_ in range(3):
        a = [k for k in K if k[0] == g_]; b = [k for k in K if k[0] == g_ + 1]
        for n, k in enumerate(a): [bane_.append((T[g_], T[g_ + 1], k[1], b[2 * n + m][1])) for m in (0, 1)]; bane_.append((T[g_], T[g_] + 3, k[1], k[1] + Vector((3, -4.5, (3 if n % 2 else -3)))))
    for n, k in enumerate(q for q in K if q[0] == 3): [bane_.append((T[3], T[3] + 2.6, k[1], k[1] + Vector((8, -1 + m, (n - 3.5) * .6 + 2 * (m - .5))))) for m in (0, 1)]
    nk = Kuler(s, len(bane_), .13, s.lys_stoff((.45, .66, 1), 1.0), 16); nk.skygge(False)
    def sett(t):
        i = t - o.fra; s.merker = {}
        for g_, c, sk, u, a, b, gl in K:
            f = i - T[g_]; u.location = c; u.scale = [sk if f < 0 else 1e-3] * 3; u.rotation_euler = (.3 * i, .4 * i + c.z, 0); [setattr(q, "hide_render", f >= 0) for q in u.children]; w = 1 - math.exp(-1.6 * max(0, f))
            for q, r in ((a, 1), (b, -1)): q.location = c + Vector((.15 * w, 0, r * sk * (.7 + .95 * w))); q.scale = [sk * .98 if f >= 0 else 1e-3] * 3; q.rotation_euler = (i, r * i, 0); [setattr(p, "hide_render", f < 0) for p in q.children]
            gl.sett(c + Vector((0, -1, 0)), sk * (1.4 + 3.2 * max(0, f) ** .5), .60 * mellom(f, 0, .15) * klem(1 - f / .9) ** 2 if f >= 0 else 0)
        for k, (a, b, p, q) in enumerate(bane_): u = (i - a) / (b - a); nk.flytt(k, p.lerp(q, min(max(u, 0), 1)), 1 if 0 < u < 1 else 0)
        av, x = bane([(o.fra, 9.0, -5.4), (o.fra + 3, 12.5, -3.2), (o.fra + 7.5, 17.6, -.4), (o.til, 18.0, -.2)], t); s.se((x + .4, -av, .8), (x, 0, 0), 42)
    return s, sett
def stolper(o):
    s = scene(22, (.010, .013, .022), "None", .3); studio(s, .55, 0, (.026, .032, .048), .32); B = [(-3.9, .012, (.05, .05, .055)), (0, .425, (.10, .42, 1)), (3.9, 3.3, (1, .42, .04))]; b = [(s.boks((1.5, 1.5, 1), (0, 0, 0), s.stoff(f, 0, .28, .22 if h > .1 else 0), 0), x, h) for x, h, f in B]; [s.boks((2.1, 2.1, .06), (x, 0, .03), s.stoff((.07, .085, .13), .2, .35), .02) for x, _, _ in B]; g = np.random.default_rng(3); [s.kule(g.uniform(.10, .19), (-3.9 + g.uniform(-.5, .5), g.uniform(-.6, .4), .14), s.stoff((.022, .022, .025), .2, .35), 7) for _ in range(16)]
    def sett(t):
        i = t - o.fra; tid = (.6, 1.8, 3.6)
        for (q, x, h), a in zip(b, tid): u = mellom(i, a, a + (1.0 if h < 1 else 3.2)); q.scale = (1, 1, max(h * u, .001)); q.location = (x, 0, .06 + h * u / 2)
        s.merker = {"kull": (-3.9, -.8, .75, mellom(i, .6, 1.3)), "fisjon": (0, -.8, 1.0, mellom(i, 1.8, 2.5)), "fusjon": (3.9, -.8, .45 + 3.3 * mellom(i, 3.6, 6.8), mellom(i, 3.6, 4.4))}; az, el, av = bane([(o.fra, -98, 9, 14.8), (o.til, -84, 8, 14.2)], t); s.se(rundt(az, el, av, (0, 0, 2.0)), (0, 0, 2.0), 42)
    return s, sett
def kurven(o):
    n = o.navn(o.fra + .01); s = scene(22, (.006, .008, .016), "None", .3); studio(s, .55, -.1, (.020, .025, .040), .35); st = stoffer(s); L = 13.2; X = lambda a: -L / 2 + L * a / 240; Z = lambda e: 4.3 * e / 8.8; N = sorted(EB.items(), key=lambda q: sum(q[0])); pk = [(X(sum(k)), 0, Z(e)) for k, e in N]; jev = [q for q, (k, _) in zip(pk, N) if k not in ((3, 4), (4, 5), (5, 6), (7, 7), (9, 10), (8, 8))]; linje = s.ror(jev, .035, s.lys_stoff((.30, .55, 1), .9)); kul = []
    for (k, e), q in zip(N, pk):
        a = sum(k); r = .055 + .050 * a ** (1 / 3); h = s.kule(r, q, s.stoff((1, .10, .02) if a != 56 else (.75, .80, .88), .0 if a != 56 else .9, .25, .15), 32); kul.append((h, a)); 
        if a > 30 and a not in (84, 90): s.ror([(q[0], 0, -.05), (q[0], 0, q[2])], .008, s.lys_stoff((.12, .18, .30), .7))
    s.ror([(-L / 2, 0, 0), (L / 2 + .3, 0, 0)], .02, s.lys_stoff((.45, .50, .60), .8)); s.ror([(-L / 2, 0, 0), (-L / 2, 0, 4.7)], .02, s.lys_stoff((.45, .50, .60), .8)); p1, p2 = s.strek(60, .075, s.lys_stoff((1, .42, .04), 1)), s.strek(60, .075, s.lys_stoff((.10, .42, 1), 1)); h1, h2 = (s.dreid([(0, 0), (.22, 0), (0, .46)], m, 32) for m in (p1.o.data.materials[0], p2.o.data.materials[0])); [setattr(h, "rotation_mode", "QUATERNION") for h in (h1, h2)]
    def kv(a, b, c, u, sp, ho):
        a, b, c = map(Vector, (a, b, c)); f = lambda v: a * (1 - v) ** 2 + b * 2 * v * (1 - v) + c * v * v; sp.sett([f(u * k / 59) for k in range(60)], None, u > .03); ho.hide_render = u < .03; d = (f(max(u, .04)) - f(max(u, .04) - .03)).normalized(); ho.location = f(u) - d * .05; ho.rotation_quaternion = d.to_track_quat("Z", "Y")
    hu = n == "husk"
    def sett(t):
        i = t - o.fra; v = 1 if hu else mellom(i, .6, 5.0); linje.data.bevel_factor_end = max(.001, v)
        for (h, a), q in zip(kul, pk): u = 1 if hu else mellom(v * 240 * 1.05, a - 4, a + 8); h.scale = [max(u, .001)] * 3; h.hide_render = u < .02
        a, b = (mellom(i, 1.0, 2.8), mellom(i, 3.6, 5.4)) if hu else (0, 0); kv((X(8), -.35, .9), (X(12), -.35, 4.6), (X(50), -.35, 4.95), a, p1, h1); kv((X(236), -.35, 4.15), (X(160), -.35, 5.1), (X(72), -.35, 4.95), b, p2, h2); w = lambda x, y=99: 1 if hu else mellom(i, x, x + .7); s.merker = {"jern": (X(56), -.1, 3.72, w(3.2)), "uran": (X(233), -.1, 3.05, w(5.2)), "helium": (X(4) + .62, -.1, Z(7.07) - .10, w(1.4)), "hydrogen": (X(1) + .72, -.1, .26, w(.8))}
        if hu: s.merker |= {"fusjon": (X(26) - .1, -.35, 5.12, a), "fisjon": (X(165), -.35, 5.12, b)}
        az, el, av = bane([(o.fra, -97, 7, 17.6), (o.til, -86, 6, 16.8)], t) if not hu else bane([(o.fra, -85, 6, 18.0), (o.til, -94, 7, 18.2)], t); s.se(rundt(az, el, av, (0, 0, 2.5 + .32 * hu)), (0, 0, 2.5 + .32 * hu), 40)
    return s, sett
OPPTAK = [("apning", "apning", sola), ("vekt", "vekt", vekt), ("svinn", "svinn", helium), ("emc", "emc", helium), ("binding", "binding", helium), ("kurve", "kurve", kurven), ("fusjon", "fusjon", fusjon), ("fisjon", "fisjon", fisjon), ("kjede", "kjede", kjede), ("sammen", "sammen", stolper), ("sola", "sola", sola), ("husk", "husk", kurven)]
