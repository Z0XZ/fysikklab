"""Scenene til «Ladd partikkel i magnetfelt». Rendres av film_motor.py.
For en positiv ladning er F = qv × B, så protonet går med klokka når feltet peker mot oss. Vinkelen φ avtar altså med tiden."""
import random
from felles_scene import *
from film_plan import *
from jord_stoff import jord
R0 = 1.55
def grunn(punkter=20):
    s = Scene(punkter=punkter, himmel=(.004, .006, .012)); felt = s.lys_stoff((0.10, 0.20, 0.42), 0.75)
    s.lampe((-3, -7, 7), (0, 0, 0), 420, 4); s.lampe((6, 5, 5), (0, 0, 0), 260, 5, (0.75, 0.85, 1)); s.lampe((0, -5, 1), (0, 0, -1), 60, 3); return s, felt
def proton(s, r=.13): return s.kule(r, (0, 0, 0), s.stoff((0.95, 0.30, 0.10), 0, 0.3, 0.75))
def paa(R, w, c=(0, 0, 0)): return Vector((c[0] + R * math.cos(w), c[1] + R * math.sin(w), c[2]))
def fartsretning(w): return Vector((math.sin(w), -math.cos(w), 0))
HALE = [0.12 + 0.88 * (i / 159) ** 1.5 for i in range(160)]
def hale(R, w, lengde, c=(0, 0, 0)): return [paa(R, w + lengde * (1 - i / 159), c) for i in range(160)]
def med(p, a): return (*p, a)
def felt(o):
    s, blaa = grunn(); s.boks((5.6, 5.6, 0.7), (0, 0, -1.75), s.stoff((0.72, 0.09, 0.012), 0, 0.35), 0.1); s.boks((60, 60, .1), (0, 0, -2.2), s.stoff((0.012, 0.017, 0.028), 0, 0.32), 0)
    for x in range(-2, 3):
        for y in range(-2, 3): s.ror([(x * 1.05, y * 1.05, -1.4), (x * 1.05, y * 1.05, 1.7)], 0.012, blaa); s.pil((x * 1.05, y * 1.05, 1.5), (x * 1.05, y * 1.05, 1.95), 0.012, blaa, 4.2)
    p, sp = proton(s), s.strek(160, .028, s.lys_stoff((1, .62, .15))); v, F = s.vektor(.036, s.lys_stoff(GRONN)), s.vektor(.036, s.lys_stoff(ORANSJE)); B = s.vektor(.030, s.lys_stoff((.30, .48, .95))); vink = [s.strek(3, .012, s.lys_stoff(HVIT, .8)) for _ in range(2)]; rad = s.strek(2, .018, s.lys_stoff(HVIT, .9)); midt = s.kule(.05, (0, 0, 0), s.lys_stoff(HVIT, .9), 16)
    spok = [s.vektor(.018, s.lys_stoff((.03, .30, .26))) for _ in range(6)]; S = o.S; husk = "husk" in S and o.fra >= S["husk"]["fra"] - .01; t0 = {n: q["fra"] for n, q in S.items()}; w0 = math.radians(-62); STEG, FORST, DT = math.radians(20), .9, .95
    if not husk:
        n = round((t0["kapplop"] - t0["sving"]) * FPS) + 2; w, vei = w0, []   # vinkelen fra «sving» og ut: seks små steg, så jevn fart
        for i in range(n):
            ti = i / FPS; k = (ti - FORST) / DT
            if k < 0: vei.append(w0)
            elif k < 6: vei.append(w0 - STEG * (int(k) + myk((k % 1) / .62))); w = w0 - 6 * STEG
            else: w -= 1.35 * mellom(ti, FORST + 6 * DT, FORST + 6 * DT + .8) / FPS; vei.append(w)
    kam = [(0, -60, 20, 13.8, -.2, 34), (t0["gaten"], -72, 25, 13.2, -.22, 34), (t0["ro"], -90, 28, 13.2, -.22, 34), (t0["ro"] + 2, -90, 24, 11, -.1, 36), (t0["fart"] + 1, -86, 23, 10.4, -.05, 37), (t0["storrelse"], -8, 30, 10.6, 0, 37), (t0["sving"], 8, 38, 11.4, 0, 36), (t0["sving"] + 5, -40, 55, 12.6, 0, 36), (t0["arbeid"], -84, 78, 13.2, 0, 36), (t0["arbeid"] + 2, -90, 89.9, 13.4, 0, 38), (t0["kapplop"], -90, 89.9, 12.6, 0, 38)]
    if husk: kam = [(o.fra, -120, 24, 12.6, -.1, 35), (o.til, -62, 40, 13.6, -.15, 35)]
    def sett(t):
        navn = o.navn(t); i = o.i(navn, t); a = lambda *q: mellom(t, t0[q[0]] + q[1], t0[q[0]] + q[2])   # hvor langt noe er kommet fra en scene og utover
        if husk: w = -1.35 * i; L, vv, ff, bb, vi, rr = 5.2, 1, 1, 0, 1, 0
        elif t < t0["ro"]: w = 1.2 - 1.35 * t; L, vv, ff, bb, vi, rr = min(5.2, 1.35 * t), a("gaten", .3, .9), 0, 0, 0, 0
        elif t < t0["sving"]: w = w0; L, vv, ff, bb, vi, rr = 0, a("fart", .9, 2.4), a("fart", 2.6, 4.0), a("fart", 4.6, 5.4) , a("fart", 5.4, 6.0), 0; k = 1 + .9 * (a("storrelse", 3.6, 5.0) - a("storrelse", 6.7, 7.7)); vv *= k; ff *= k
        else: w = vei[min(len(vei) - 1, round((t - t0["sving"]) * FPS))]; L, vv, ff, bb, vi, rr = min(5.2, w0 - w), 1, 1, 1 - a("sving", 0, .6), a("arbeid", 1.2, 2.0) * (1 - a("radius", .3, 1)), a("radius", .5, 1.4)
        q = paa(R0, w); p.location = q; e, inn = fartsretning(w), -q.normalized(); sp.sett(hale(R0, w, max(L, .001)), HALE, L > .01); a_ = v.sett(q, e * 1.35 * vv); b_ = F.sett(q, inn * 1.0 * ff * (1 - .0 * rr)); c_ = B.sett(q, Vector((0, 0, 1.25 * bb))); s.merker = {}
        opp = Vector((0, 0, 1)) if t < t0["arbeid"] or husk else Vector((0, 0, 0))
        if vv > .25: s.merker["v"] = med(a_ + e * .20 + opp * .10, min(1, (vv - .25) * 3))
        if ff > .25: s.merker["F"] = med(b_ + inn * .20 + opp * .12 + (e * -.16 if rr else Vector((0, 0, 0))), min(1, (ff - .25) * 3))
        if bb > .25: s.merker["B2"] = med(c_ + Vector((0, 0, .24)), min(1, (bb - .25) * 3))
        elif t < t0["ro"] - .4 and t > .8: s.merker["B"] = med(Vector((2.1, 2.1, 2.15)), 1)
        for st, (x, y) in zip(vink, ((e, inn), (e, Vector((0, 0, 1))))): st.sett([q + x * .26, q + (x + y) * .26, q + y * .26], None, vi > .02 and (y is inn or bb > .5))
        rad.sett([Vector((0, 0, 0)), q * max(rr, .01)], None, rr > .01); midt.hide_render = rr < .01
        if rr > .5: s.merker["r"] = med(q * .5 + e * -.24, rr)
        for j, m in enumerate(spok):
            wj = w0 - STEG * j; vis = not husk and t >= t0["sving"] + FORST + j * DT + .15 and t < t0["arbeid"]; m.sett(paa(R0, wj), fartsretning(wj) * 1.35, (1 - a("sving", 9.5, 11)) if vis else 0)
        if o.fra <= t < t0["ro"] or husk or navn: az, el, av, z, li = bane(kam, t); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), li)
    return s, sett
def kapplop(o):
    s, blaa = grunn(); s.boks((60, 60, .1), (0, 0, -.5), s.stoff((0.012, 0.017, 0.028), 0, 0.32), 0)
    for x in range(-7, 8):
        for y in range(-5, 4): s.pil((x * .8 + .8, y * .8 + .4, -.42), (x * .8 + .8, y * .8 + .4, -.12), 0.012, blaa, 4)
    LØP = [(R, proton(s, .12), s.strek(160, .028, s.lys_stoff(f)), s.vektor(.034, s.lys_stoff(GRONN)), n) for R, f, n in ((.95, (1, .62, .15), "v"), (1.9, (.95, .22, .07), "2v"))]
    for R, *_ in LØP: s.ror([paa(R, 2 * math.pi * i / 160, (R, 0, 0)) for i in range(160)], .006, s.lys_stoff((.25, .28, .36), .8), True)
    s.ror([(-.45, 0, 0), (.35, 0, 0)], .022, s.lys_stoff(HVIT)); start, maal = o.S["kapplop"]["fra"] + 2.7, o.S["uavgjort"]["fra"] + .8; T = maal - start; igjen = maal + 2.2
    def sett(t):
        g = (t - start) / T; g = 0 if g < 0 else g if g < 1 else 1 + max(0, (t - igjen) / T); s.merker = {"start": (-.86, 0, 0)}
        for R, p, sp, v, n in LØP:
            w = math.pi - 2 * math.pi * g; c = (R, 0, 0); q = paa(R, w, c); p.location = q + Vector((0, 0, .02 if R > 1 else .0)); L = min(5.6, 2 * math.pi * (g if g <= 1 else g)); sp.sett(hale(R, w, max(L, .001), c), HALE, L > .02); e = fartsretning(w); stor = mellom(t, o.fra + .5, o.fra + 1.3); b = v.sett(q, e * .62 * R * stor); s.merker[n] = med(b + e * .22 + (Vector((-.22, 0, 0)) if R < 1 and (g == 0 or g == 1) else Vector((.22, 0, 0)) if g in (0, 1) else Vector((0, 0, 0))), stor)
        k = (t - o.fra) / o.varighet; s.se((1.55, -5.4 + .8 * k, 11.8 - .5 * k), (1.55, -.05, 0), 35)
    return s, sett
def skrue(o):
    s, blaa = grunn()
    for y in range(-2, 3):
        for z in range(-1, 2): s.ror([(-14, y * .95, z * .95), (16, y * .95, z * .95)], .011, blaa); [s.pil((x, y * .95, z * .95), (x + .45, y * .95, z * .95), .011, blaa, 4.4) for x in (-3, 5.2)]
    R, VX, OM = 1.05, 1.25, 2.0; p = proton(s, .15); sp = s.strek(700, .028, s.lys_stoff((1, .62, .15))); g = s.lys_stoff(GRONN); v, vt, vl, F = s.vektor(.038, s.lys_stoff(HVIT)), s.vektor(.030, g), s.vektor(.030, g), s.vektor(.04, s.lys_stoff(ORANSJE)); hj = [s.strek(2, .009, s.lys_stoff((.4, .5, .6), .7)) for _ in range(2)]
    t0 = {n: o.S[n]["fra"] for n in ("skraa", "skrue", "langs")}; gaa = t0["skrue"] + .5; X0 = -5.4; punkt = lambda x: Vector((x, R * math.sin(OM * (x - X0) / VX + 1.2), R * math.cos(OM * (x - X0) / VX + 1.2)))
    kam = [(o.fra, -100, 12, 10.6, 42, -4.7, -.35), (t0["skrue"], -84, 15, 11.4, 42, -4.4, -.35), (t0["skrue"] + 3.2, -97, 15, 13.8, 42, -1.4, -.1), (t0["langs"] + .3, -92, 13, 14.6, 42, 1.2, 0)]
    def sett(t):
        x = X0 + VX * max(0, t - gaa); q = punkt(x); p.location = q; w = OM * (x - X0) / VX + 1.2; tv = Vector((0, math.cos(w), -math.sin(w))) * R * OM; lx = Vector((VX, 0, 0)); L = 1.7 / math.hypot(VX, R * OM); tv, lx = tv * L, lx * L; d = tv + lx; i = t - t0["skraa"]; l = t - t0["langs"]
        a = mellom(i, .5, 1.3); b, c = mellom(i, 4.3, 5.1), mellom(i, 6.9, 7.7); f = mellom(l, 2.6, 3.4); bort = 1 - mellom(l, .4, 1.6); s.merker = {}
        e = v.sett(q, d * a, bort); s.merker["v"] = med(e + d.normalized() * .24, a * bort); e2 = vt.sett(q, tv * b); s.merker["v⊥"] = med(e2 + tv.normalized() * .26 + Vector((0, 0, -.02)), b); e3 = vl.sett(q, lx * c, bort); s.merker["v∥"] = med(e3 + Vector((.30, 0, .0)), c * bort); F_ = Vector((0, -q.y, -q.z)); e4 = F.sett(q, F_ * .72 * f); s.merker["F"] = med(e4 + F_.normalized() * .17, f)
        for h, (m, n, k) in zip(hj, ((q + tv, q + d, b), (q + lx, q + d, c))): h.sett([m, n], None, k > .9 and t < t0["skrue"] + .4)
        n = 700; xs = np.linspace(max(X0, x - 12), x, n); sp.sett([punkt(k) for k in xs], .35 + .65 * np.linspace(0, 1, n) ** 1.3, x > X0 + .02)
        az, el, av, li, mx, mz = bane(kam, t); k = myk((l - .4) / 3.0); av, li = av * (60 / av) ** k, li * (225 / li) ** k; az, el, mx = az + (0 - az) * k, el * (1 - k), mx * (1 - k); s.se(rundt(az, el, av, (mx, 0, mz)), (mx, 0, mz), li)
    return s, sett
def nordlys(o):
    s = Scene(punkter=28, himmel=(0, 0, 0)); s.stjerner(900, seed=5); j = s.kule(1, (0, 0, 0), jord(s), 96); j.rotation_euler = (0, 0, math.radians(95))
    akse = Vector((math.sin(math.radians(10)), 0, math.cos(math.radians(10)))).normalized(); u = akse.cross(Vector((0, 1, 0))).normalized(); w = akse.cross(u); m = s.lys_stoff((.16, .30, .62), .8)
    def linje(L, la, a, b, n=140): return [(u * math.cos(la) + w * math.sin(la)) * r * math.cos(k) + akse * r * math.sin(k) for k in np.linspace(a, b, n + 1) for r in [L * math.cos(k) ** 2]]   # dipolfeltet: r = L cos²(bredde)
    for L in (2.6, 4.2):
        for la in range(0, 360, 30 if L < 3 else 45): b = math.acos(math.sqrt(1 / L)); s.ror(linje(L, math.radians(la), -b, b), .0045, m)
    el = []
    for la, forsinket in ((180, 0), (225, 1.7), (135, 3.0), (180, 4.6), (225, 6.0)):   # elektroner: går mot klokka når feltet peker mot oss, altså høyreskrudd rundt B
        L = 4.2; g = linje(L, math.radians(la), math.radians(-14), math.acos(math.sqrt(1 / L)), 2600); ut = []
        for i, q in enumerate(g[:-1]): t_ = (g[i + 1] - q).normalized(); a = t_.cross(Vector((0, 1, 0))).normalized(); c = t_.cross(a); r = .10 * min(1, (q.length / 2.6) ** 1.5) + .008; f = i * 2 * math.pi / 62; ut.append(q + a * r * math.cos(f) + c * r * math.sin(f))
        el.append((np.array(ut), s.strek(900, .010, s.lys_stoff((1, .72, .2))), s.kule(.035, (0, 0, 0), s.lys_stoff((1, .9, .6), 1.5), 16), forsinket))
    lag = []
    for h, farge, al in ((.035, (.10, 1.0, .42), .75), (.075, (.12, .85, .50), .30), (.12, (.55, .16, .62), .20)): n = 420; fl = s.flate([(0, 0, 0)] * (2 * n), [(2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1, 2 * i + 1) for i in range(n)], s.lys_stoff(farge, 1.2, al)); lag.append((h, al, fl, next(q for q in fl.data.materials[0].node_tree.nodes if q.type == "EMISSION")))
    s.lampe((9, -4, 2), (0, 0, 0), 3.6, .01, sol=True); s.lampe((-6, -8, 4), (0, 0, 0), .28, .3, (.6, .75, 1), sol=True)
    def sett(t):
        i = t - o.fra; treff = .10
        for ut, sp, ku, f in el:
            g = (i + .8 - f) / 4.2; n = int(klem(g) * (len(ut) - 1)); vis = 0 < g < 1.25; hale_ = ut[max(0, n - 900 + int(900 * klem((g - 1) / .25))):n + 1]; sp.sett(hale_ if len(hale_) > 2 else ut[:3], None, vis and len(hale_) > 2); ku.location = ut[n]; ku.hide_render = not 0 < g < 1; treff += .3 * mellom(g, .95, 1.15)
        treff = min(1, treff); a = np.linspace(0, 2 * math.pi, 420, endpoint=False); br = np.radians(61.5 + 1.1 * np.sin(3 * a + .15 * i) + .5 * np.sin(7 * a + 1 - .3 * i)); U, W, A = (np.array(q) for q in (u, w, akse)); e = (np.cos(a)[:, None] * U + np.sin(a)[:, None] * W) * np.cos(br)[:, None] + np.sin(br)[:, None] * A
        for h, al, fl, em in lag:
            hh = h * (1 + .30 * np.sin(9 * a + .9 * i) * np.sin(5 * a + 2 - .5 * i)) * (.5 + .5 * treff); q = np.empty((840, 3)); q[0::2] = e * 1.004; q[1::2] = e * (1.004 + hh)[:, None]; fl.data.vertices.foreach_set("co", q.astype(np.float32).ravel()); fl.data.update(); em.inputs[1].default_value = 1.2 * al * treff
        az, el_, av, z = bane([(o.fra, -112, 14, 12.5, .25), (o.til, -100, 33, 8.2, .42)], t); s.se(rundt(az, el_, av, (-.7, 0, z)), (-.7, 0, z), 45); s.merker = {}
    return s, sett
OPPTAK = [("apning", "radius", felt), ("kapplop", "uavgjort", kapplop), ("skraa", "langs", skrue), ("nordlys", "nordlys", nordlys), ("husk", "husk", felt)]
