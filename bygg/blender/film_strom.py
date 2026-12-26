"""Scenene til «Inne i ledningen». Rendres av film_motor.py.
Batteriet står foran med pluss til høyre. Strømmen går mot klokka sett ovenfra, og elektronene går med klokka."""
from f1_felles import *
HJ = [(-3.7, -1.5, .22), (-3.7, 1.5, .22), (3.7, 1.5, .22), (3.7, -1.5, .22)]   # elektronenes vei: opp på venstre side, bak til høyre, ned på høyre side
BRYT, BATT = (1.9, -1.5), (-1.2, -1.5)
def krets(o):
    S = o.S; aapen = "apning" == o.scener[0]["navn"] and o.fra < .01; kj = abs(o.fra - S["kjede"]["fra"]) < .02; br = abs(o.fra - S["brukes"]["fra"]) < .02; re = abs(o.fra - S["retning"]["fra"]) < .02; hu = not (aapen or kj or br or re)
    s = scene(22); studio(s, .55, 0, (.030, .036, .050), .38); b = Bane(HJ, .7); vis = not aapen
    ror = glass(s, (1, .62, .38), .22, .12) if vis else s.stoff(KOBBER, 1, .25)
    x0, x1 = b.naer((BATT[0] + 1.05, -1.5, .22)), b.naer((BATT[0] - 1.05, -1.5, .22)); y0, y1 = b.naer((BRYT[0] + .55, -1.5, .22)), b.naer((BRYT[0] - .55, -1.5, .22)); l0, l1 = b.naer((-.30, 1.5, .22)), b.naer((.30, 1.5, .22))
    for a, c in ((x1 - b.L, l0), (l1, y0), (y1, x0)): q = s.ror(b.del_(a, c, 90), .10 if vis else .055, ror); q.visible_shadow = not vis
    # batteri
    s.dreid([(0, -.98), (.36, -.98), (.38, -.94), (.38, .34), (0, .34)], s.stoff((.05, .06, .09), .3, .35), 64, (BATT[0], -1.5, .40), akse="x"); s.dreid([(0, .34), (.38, .34), (.38, .90), (.36, .94), (0, .94)], s.stoff((.85, .30, .06), .6, .28), 64, (BATT[0], -1.5, .40), akse="x"); s.dreid([(0, .93), (.13, .93), (.13, 1.04), (0, 1.04)], s.stoff((.7, .7, .7), 1, .2), 32, (BATT[0], -1.5, .40), akse="x")
    lm = s.lys_stoff((1, .95, .9), .9); s.boks((.20, .02, .045), (BATT[0] + .64, -1.885, .46), lm, 0); s.boks((.045, .02, .20), (BATT[0] + .64, -1.885, .46), lm, 0); s.boks((.20, .02, .045), (BATT[0] - .70, -1.885, .46), lm, 0)
    # bryter
    me = s.stoff((.75, .66, .45), 1, .22); s.boks((1.5, .55, .12), (*BRYT, .06), s.stoff((.05, .055, .08), .1, .4), .05)
    for x in (-.5, .5): s.dreid([(0, 0), (.09, 0), (.09, .20), (.05, .24), (0, .24)], me, 32, (BRYT[0] + x, BRYT[1], .10))
    arm = gruppe(s, (BRYT[0] - .5, BRYT[1], .28)); s.boks((1.08, .10, .05), (.52, 0, 0), me, .02, arm); s.kule(.085, (1.14, 0, .02), s.stoff((.85, .12, .06), 0, .3), 24, arm)
    p = Paere(s, (0, 1.5, .02), 1.35); n = 74; el = Kuler(s, n, .062, s.lys_stoff(ELEKTRON, 1.0), 16) if vis else None
    if el: el.skygge(False)
    maalere = []
    if br:
        for x in (-3.7, 3.7):
            g = gruppe(s, (x, 0, .62)); g.rotation_euler = (math.radians(38), 0, 0); s.dreid([(0, 0), (.80, 0), (.84, .05), (.84, .26), (.78, .32), (.74, .32), (.74, .27), (0, .27)], s.stoff((.05, .06, .09), .4, .3), 72, forelder=g); s.dreid([(0, .275), (.72, .275)], s.stoff((.86, .88, .90), 0, .5, .25), 64, forelder=g); mk = s.stoff((.02, .02, .03), 0, .5)
            for k in range(11): w = math.radians(145 - 11 * k); q = s.boks((.13 if k % 5 == 0 else .07, .022, .01), (.58 * math.cos(w), -.18 + .72 * math.sin(w), .285), mk, 0, g); q.rotation_euler = (0, 0, w)
            na = gruppe(s, (0, -.30, .30)); na.parent = g; s.boks((.80, .030, .015), (.36, 0, 0), s.lys_stoff((.95, .12, .03), 1.2), 0, na); maalere.append(na)
    piler = []
    if re:
        so, sb = s.lys_stoff(ORANSJE, 1.0), s.lys_stoff(ELEKTRON, 1.0)
        for d in (b.naer((-3.7, .1, .22)), b.naer((-2.0, 1.5, .22)), b.naer((2.0, 1.5, .22)), b.naer((3.7, .1, .22))): piler.append((d, s.vektor(.050, so), s.vektor(.050, sb)))
    kam = dict(apning=[(0, -80, 24, 14.5, 0, 42), (o.til, -70, 28, 13.6, -.1, 42)], kjede=[(o.fra, -98, 34, 12.6, 0, 39), (o.til, -82, 38, 12.6, 0, 39)], brukes=[(o.fra, -90, 36, 13.8, 0, 40), (o.til, -90, 38, 13.0, 0, 40)], retning=[(o.fra, -84, 42, 13.8, 0, 40), (o.til, -94, 46, 13.4, 0, 40)], husk=[(o.fra, -110, 26, 14.0, -.1, 42), (o.til, -74, 30, 14.0, -.1, 42)])[o.navn(o.fra + .01)]
    TID = o.fra + (2.6 if aapen else 4.6 if kj else -9)
    def sett(t):
        i = t - o.fra; k = mellom(t, TID - .35, TID); arm.rotation_euler = (0, -math.radians(38) * (1 - k), 0); u = klem((t - TID) / .10) if k >= 1 else 0; d = max(0, t - TID) if aapen or kj else 3 + i; az, el_, av, z, li = bane(kam, t); s.se(rundt(az, el_, av, (0, 0, z + .88)), (0, 0, z + .88), li); p.lys(u * (1 + .02 * math.sin(40 * t))); s.merker = {}
        if el:
            for j in range(n):
                w = b.L * j / n + .34 * d + .035 * math.sin(9 * t + 2.4 * j); w %= b.L; q = b.sted(w); inne = (min(x0, x1) < w < max(x0, x1)) or l0 < w < l1 or (y0 < w < y1); el.flytt(j, q + Vector((0, .02 * math.sin(7 * t + j), .025 * math.sin(11 * t + 1.7 * j))), 0 if inne else 1)
        for na in maalere: na.rotation_euler = (0, 0, math.radians(145 - 110 * .5 * mellom(i, .4, 1.3) + .4 * math.sin(6 * t)))
        if br: v = mellom(i, 1.4, 2.0); s.merker = {"foer": (3.7, 0, 1.85, v), "etter": (-3.7, 0, 1.85, v)}
        if re:
            a, c = mellom(i, .6, 1.4), mellom(i, 3.8, 4.6)
            for dd, x, y in piler: r = b.ret(dd); q = b.sted(dd); ut = Vector((q.x, q.y, 0)); ut = Vector((np.sign(q.x), 0, 0)) if abs(q.x) > 3.4 else Vector((0, 1, 0)); x.sett(q + ut * -.42 + Vector((0, 0, .1)) + r * .6 * 1, r * -1.2 * a); y.sett(q + ut * .42 + Vector((0, 0, .1)) - r * .6, r * 1.2 * c)
            s.merker = {"I": (2.75, -.05, .5, a), "e": (4.75, .1, .5, c), "+": (.25, -1.5, 1.15, a), "−": (-2.6, -1.5, 1.15, a)}
        if hu: pass
    return s, sett
# ---------- Inne i kobberet ----------
def gitter(o):
    glo = abs(o.fra - o.S["glo"]["fra"]) < .02; s = scene(18, (.010, .006, .005) if not glo else (.012, .004, .001)); s.lampe((-4, -9, 7), (0, 0, 0), 1500, 5, (1, .93, .84)); s.lampe((7, -6, -4), (0, 0, 0), 500, 6, (.5, .65, 1)); s.lampe((0, 8, 3), (0, 0, 0), 900, 6, (1, .7, .45)); [s.lampe((x, -9, 6), (x, 0, 0), 1100, 5, (1, .9, .8)) for x in (9, 19)]; a = 1.62; R = 3.3; p = []
    for i in range(-15, 16):
        for j in range(-3, 4):
            for k in range(-3, 4):
                q = Vector((i * a, j * a, k * a)) + (Vector((a / 2, a / 2, a / 2)) if 0 else Vector((0, 0, 0)))
                if math.hypot(q.y, q.z) < R: p.append(q)
    mk = s.stoff(KOBBER, .55, .34, 0.02, (1, .30, .06)); at = Kuler(s, len(p), .40, mk, 28); g = np.random.default_rng(4); fas = g.uniform(0, 6.28, (len(p), 3)); fr = g.uniform(17, 25, (len(p), 3))
    n = 130; L = 24.0; es = s.lys_stoff(ELEKTRON, 1.0); el = Kuler(s, n, .115, es, 16); el.skygge(False); hjem = np.stack([g.uniform(-L / 2, L / 2, n), g.uniform(-2.7, 2.7, n), g.uniform(-2.7, 2.7, n)], 1); hjem[0] = (3.2, -2.35, .75); W = g.uniform(-1, 1, (n, 160, 3)) * (1.25, .85, .85); W[0] *= .55; tau = g.uniform(.30, .46, n); fa = g.uniform(0, 1, n)
    spor = s.strek(260, .030, s.lys_stoff((1, .62, .10), 2.2)); hel = s.kule(.17, (0, 0, 0), s.lys_stoff((1, .70, .16), 3), 24); t0 = {k: o.S[k]["fra"] for k in ("inni", "kaos", "drift", "tall")}
    def sted(j, t, d): v = (t - o.fra) / tau[j] + fa[j]; k = int(v) % 158; f = v - int(v); q = hjem[j] + W[j, k] * (1 - f) + W[j, k + 1] * f; return np.array([q[0] - d, q[1], q[2]])
    def drift(t): return 0 if glo else .95 * max(0, t - t0["drift"] - 3.2) * mellom(t, t0["drift"] + 3.0, t0["drift"] + 4.2) if t < t0["tall"] else .95 * (t - t0["drift"] - 3.2)
    kam = [(o.fra, -78, 6, 11, 0, 0, 40), (o.til, -90, 3, 8.2, 0, 0, 40)] if glo else [(t0["inni"], -38, 12, 21, 21, 0, 34), (t0["inni"] + 2.2, -36, 10, 15, 17, 0, 34), (t0["inni"] + 6.2, -82, 6, 11.6, 0, 0, 38), (t0["kaos"], -88, 5, 10.6, 0, 0, 38), (t0["drift"], -92, 4, 10.4, 0, 0, 38), (t0["tall"], -90, 5, 10.6, 0, 0, 38), (o.til, -90, 3, 9.6, 0, 0, 38)]
    def sett(t):
        i = t - o.fra; h = mellom(i, 1.0, o.varighet - 2.0) if glo else 0; am = .02 + .20 * h
        for m, q in enumerate(p): at.o[m].location = q + Vector([am * math.sin(fr[m, k] * i + fas[m, k]) for k in range(3)])
        e = prins(mk); e["Emission Color"].default_value = (1, .10 + .16 * h, .01 + .02 * h, 1); e["Emission Strength"].default_value = .02 + 1.5 * h ** 1.7; d = drift(t) if not glo else 1.5 * i; foelg = not glo and t >= t0["tall"]
        for j in range(n): q = sted(j, t, d); x = (q[0] + L / 2) % L - L / 2; el.flytt(j, (x, q[1], q[2]), 0 if (j == 0 and foelg) else 1)
        az, elv, av, mx, z, li = bane(kam, t); s.merker = {}
        hel.hide_render = not foelg
        if foelg:
            f = lambda t_: sted(0, t_, .95 * (t_ - t0["tall"])); hel.location = f(t); ts = np.linspace(max(t0["tall"], t - 9), t, 260); spor.sett([f(x) for x in ts], .25 + .75 * np.linspace(0, 1, 260), t - t0["tall"] > .1)
        else: spor.sett([(0, 0, 0)] * 2, None, False)
        s.se(rundt(az, elv, av, (mx, 0, z)), (mx, 0, z), li)
        if not glo and t0["inni"] + 5.4 < t < t0["kaos"] + .1: v = mellom(t, t0["inni"] + 5.4, t0["inni"] + 6.2); s.merker = {"kobberatom": (0, -2.9, -1.0, v)}
    return s, sett
# ---------- Energilandskapet ----------
def landskap(o):
    s = scene(22); studio(s, .6, -.02, (.022, .028, .042), .35); H = 2.3; b = Bane([(-3.6, -1.6, .12), (-3.6, -.2, .12), (-3.6, -.05, H), (-3.6, 1.6, H), (1.9, 1.6, H), (2.9, 1.6, H), (3.7, 1.6, H - .02), (3.7, -.9, .14), (3.7, -1.6, .12)], .28, True, 10)
    for u in (-.13, .13):   # to skinner
        q = []
        for i in range(361): d = b.L * i / 360; r = b.ret(d); q.append(b.sted(d) + Vector((-r.y, r.x, 0)).normalized() * u if abs(r.z) < .95 else b.sted(d) + Vector((u, 0, 0)))
        s.ror(q, .030, s.stoff((.50, .55, .66), .9, .25), True)
    for x, y in ((-3.6, 1.6), (-1.2, 1.6), (1.4, 1.6), (3.7, 1.6)): s.ror([(x, y, 0), (x, y, H - .08)], .035, s.stoff((.16, .19, .27), .6, .4))
    st = [(-4.35, -.12)]; s.dreid([(0, 0), (.50, 0), (.52, .04), (.52, 1.55), (0, 1.55)], s.stoff((.05, .06, .09), .3, .35), 72, (*st[0], 0)); s.dreid([(0, 1.55), (.52, 1.55), (.52, 2.28), (.49, 2.32), (0, 2.32)], s.stoff((.85, .30, .06), .6, .28), 72, (*st[0], 0)); s.dreid([(0, 2.30), (.17, 2.30), (.17, 2.44), (0, 2.44)], s.stoff((.7, .7, .7), 1, .2), 32, (*st[0], 0))
    lm = s.lys_stoff((1, .95, .9), .9); s.boks((.26, .02, .06), (st[0][0] + .0, st[0][1] - .53, 1.95), lm, 0); s.boks((.06, .02, .26), (st[0][0], st[0][1] - .53, 1.95), lm, 0); s.boks((.26, .02, .06), (st[0][0], st[0][1] - .53, .32), lm, 0)
    p = Paere(s, (4.75, .25, 0), 1.25); n = 26; ku = Kuler(s, n, .165, s.lys_stoff((1, .56, .10), 1.0), 28); m = s.stoff((1, .52, .08), .1, .25, .55); [setattr(q, "active_material", m) for q in ku.o[:1]]; ku.o[0].data.materials[0] = m
    hpil = [s.vektor(.045, s.lys_stoff(GRONN, 1.0)) for _ in range(2)]; T0 = o.S["begreper"]["fra"]; port = s.boks((.05, .9, .02), (0, -1.6, .02), s.lys_stoff((.4, .7, 1), 1.6), 0)
    def sett(t):
        i = t - o.fra; j_ = t - T0; az, el, av, z, li = bane([(o.fra, -118, 20, 15.0, .9, 42), (T0, -92, 20, 14.2, .95, 42), (o.til, -82, 18, 13.6, .95, 42)], t); s.se(rundt(az, el, av, (.1, 0, z)), (.1, 0, z), li)
        for j in range(n): q = b.sted(b.L * j / n + .95 * i); ku.flytt(j, q + Vector((0, 0, .15)))
        p.lys(.9 + .05 * math.sin(6 * i)); a = mellom(j_, .5, 1.4); c = Vector((-2.6, -.6, 1.2)); hpil[0].sett(c, Vector((0, 0, 1.12 * a))); hpil[1].sett(c, Vector((0, 0, -1.12 * a))); v = mellom(j_, 4.4, 5.2); port.hide_render = v < .05; s.merker = {"U": (-2.25, -.6, 1.25, a), "I": (0, -2.0, .42, v)}
        if j_ < 0: s.merker = {"lampa": (4.75, .25, 2.55, mellom(i, 5.0, 5.8)), "batteriet": (-4.35, -.12, 2.80, mellom(i, 3.0, 3.8))}
    return s, sett
OPPTAK = [("apning", "apning", krets), ("inni", "tall", gitter), ("kjede", "kjede", krets), ("glo", "glo", gitter), ("brukes", "brukes", krets), ("energi", "begreper", landskap), ("retning", "retning", krets), ("husk", "husk", krets)]
