"""Scenene til filmen «Noen svarer», slutten på kapittel 4 av Siste dråpe. Fyret og fjellet kommer fra film_fyret.py, og Ringen har samme form som på kartet (spill_steder.py).
Rendres av film_motor.py. Lengder i meter."""
from film_fyret import *
MO = (.42, .95, .90)   # fargen på lyset fra det fremmede skipet
SIGNAL = ((0, .28), (.62, .90), (1.24, 1.52), (1.90, 3.05))   # tre korte og én lang (samme tider som i film_lyd.py)
def signal(i, T0, myk_=.07): return max([0] + [mellom(i, T0 + a, T0 + a + myk_) * (1 - mellom(i, T0 + b, T0 + b + 2 * myk_)) for a, b in SIGNAL])
def ringen(s, g, R=150):
    """Ringen, med eikene og navet. Hjulet ligger i xy-planet i gruppa g, og gruppa som går rundt, kommer tilbake."""
    h = gr(s, f=g); h.scale = (R / .9,) * 3; hv, og, va, st, mo = s.stoff((.62, .67, .78), .35, .36), s.stoff((.80, .15, .03), .1, .4), s.stoff((.13, .17, .29), .35, .5), s.stoff((.52, .56, .64), .9, .32), s.stoff((.02, .05, .20), .5, .2); r = .9; pi = math.pi
    k = lambda o: setattr(o.modifiers.new("k", "EDGE_SPLIT"), "split_angle", .6); si = lambda q, t, m, z=0, n=160: s.ror([(q * math.cos(2 * pi * i / n), q * math.sin(2 * pi * i / n), z) for i in range(n)], t, m, True, forelder=h)
    k(s.dreid([(r - .075, -.105), (r + .075, -.105), (r + .10, -.08), (r + .10, .08), (r + .075, .105), (r - .075, .105), (r - .10, .08), (r - .10, -.08), (r - .075, -.105)], hv, 256, forelder=h)); [si(r + .101, .008, og, z, 200) for z in (-.055, .055)]; v1, v2 = s.lys_stoff((1, .76, .42), 5), s.lys_stoff((.35, .80, 1), 4)
    for i in range(144):
        a = 2 * pi * i / 144; o = None
        if i % 12 == 0: o = s.boks((.21, .03, .222), (r * math.cos(a), r * math.sin(a), 0), va, .008, h)
        elif (i * 7) % 5 and i % 12 != 6:
            for z in (-.107, .107): o = s.boks((.040, .018, .006), (r * math.cos(a), r * math.sin(a), z), v2 if i % 18 == 8 else v1, 0, h); o.rotation_euler = (0, 0, a)
            for z in (-.028, .028): q = s.boks((.006, .018, .022), ((r + .100) * math.cos(a), (r + .100) * math.sin(a), z), v1, 0, h); q.rotation_euler = (0, 0, a)
        if o: o.rotation_euler = (0, 0, a)
    for i in range(6): a = i * pi / 3 + .2; c, q = math.cos(a), math.sin(a); s.ror([(.14 * c, .14 * q, 0), ((r - .09) * c, (r - .09) * q, 0)], .026, hv, forelder=h); s.boks((.06, .08, .08), (.46 * c, .46 * q, 0), va, .015, h).rotation_euler = (0, 0, a)
    k(s.dreid([(0, -.30), (.09, -.30), (.13, -.25), (.19, -.12), (.19, .12), (.13, .25), (.09, .30), (0, .30)], hv, 96, forelder=h)); si(.192, .012, og, 0, 80); [si(.10, .010, v2, z, 60) for z in (-.30, .30)]; [s.ror([(0, 0, a), (0, 0, b)], .018, st, forelder=h) for a, b in ((.30, .62), (-.30, -.55))]; [s.boks((.30, .012, .13), (m * .19, 0, .5), mo, .004, h) for m in (-1, 1)]; return h
def planeten(s, K, R=150, n=420):
    m = maane(s, K, R, 6, n); next(q for q in m.data.materials[0].node_tree.nodes if q.type == "VALTORGB").color_ramp.elements[1].color = (.62, .68, .80, 1); return m
def fremmed(s, g):
    """Skipet ingen kjenner: rundt og blankt, med tre svevende buer og runde vinduer. Baugen peker langs +x, og skipet er 60 m langt."""
    pi = math.pi; sk, tq, mo, gu = s.stoff((.60, .80, .86), .45, .20, .5), s.stoff((.06, .30, .36), .55, .24, .3), s.stoff((.02, .04, .06), .4, .35), s.stoff((.75, .58, .30), .95, .22)
    prof = [(0, -28), (3.2, -27.6), (4.6, -25.5), (6.6, -20), (8.6, -12), (9.5, -4), (9.6, 3), (8.9, 11), (7.3, 18.5), (4.8, 25), (2.4, 29), (0, 30.5)]; P = [Vector((x, 0, r)) for r, x in prof]
    q = s.dreid(prof, sk, 128, forelder=g, akse="x"); q.modifiers.new("t", "SUBSURF").render_levels = 2; ra = lambda x: float(np.interp(x, [a[1] for a in prof], [a[0] for a in prof]))
    for x, t in ((-20, .42), (-4.2, .34), (11, .34), (20, .26)): r = ra(x) * .995; s.ror([(x, r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, 2 * pi, 100, endpoint=False)], t, gu if x in (-20, 20) else tq, True, forelder=g)
    vin = []
    for rad, (v, xs) in enumerate(((pi / 2 + .20, np.arange(-15, 17, 2.7)), (pi / 2 - .28, np.arange(-12.3, 15, 2.7)))):
        for m in (1, -1):
            for x in xs:
                r = ra(x) * .992; a = v * m if m > 0 else -v; y, z = -r * math.sin(a), r * math.cos(a); e = s.lys_stoff((.62, 1, .92), 0); o = s.kule(.62, (x, y, z), e, 24, g); o.scale = (1, 1, 1); vin.append((x, emi(e)[1])); c = s.dreid([(.62, -.1), (.84, -.1), (.84, .22), (.62, .22), (.62, -.1)], gu, 32, (x, y * 1.02, z * 1.02), g); c.rotation_mode = "QUATERNION"; c.rotation_quaternion = Vector((0, y, z)).to_track_quat("Z", "X")
    lk = s.lys_stoff((.45, 1, .92), 0); [s.ror([(x, (ra(x) + .06) * math.cos(a), (ra(x) + .06) * math.sin(a)) for x in np.linspace(-18, 24, 40)], .10, lk, forelder=g) for a in (pi / 2 + .02, -pi / 2 + .02, pi)]
    # Tre buer som står litt ut fra skroget
    buer = gr(s, f=g)
    for i in range(3):
        a = pi / 2 + 2 * pi * i / 3; c, q = math.cos(a), math.sin(a); pk = [(-27 + 44 * u, (9.2 + 4.2 * math.sin(pi * u) ** .8) * c, (9.2 + 4.2 * math.sin(pi * u) ** .8) * q) for u in np.linspace(0, 1, 40)]; s.ror(pk, .95, tq, forelder=buer); s.ror([(x, y * 1.055, z * 1.055) for x, y, z in pk[4:-4]], .13, lk, forelder=buer); s.kule(1.5, pk[0], gu, 32, buer); s.kule(1.25, pk[-1], gu, 32, buer)
    # Baugen er en lampe, og bak er det en myk, blågrønn motorring
    la = s.lys_stoff((.70, 1, .95), 0); s.kule(2.1, (29.2, 0, 0), la, 48, g); mt = s.lys_stoff((.30, .95, 1), 0); s.dreid([(0, -28.3), (3.0, -28.2), (3.1, -27.4), (0, -27.4)], mt, 64, forelder=g, akse="x"); s.dreid([(3.2, -28.8), (4.4, -28.6), (4.6, -26), (3.2, -26), (3.2, -28.8)], mo, 64, forelder=g, akse="x"); hb, hm = Glod(s, MO, 26), Glod(s, (.30, .90, 1), 22); pl = bpy.data.lights.new("m", "POINT"); pl.color = (.3, .9, 1); pl.shadow_soft_size = 2; o = s.nytt("m", pl, None, g); o.location = (-33, 0, 0)
    def sett(vindu, lampe, motor):
        """vindu: 0 til 1, tennes bakfra og forover"""
        for x, e in vin: e.default_value = .02 + 9 * klem(vindu * 5 - (x + 15) / 32 * 4)
        emi(lk)[1].default_value = .05 + 3.0 * vindu; emi(la)[1].default_value = .1 + 26 * lampe; emi(mt)[1].default_value = .3 + 9 * motor; pl.energy = 9000 * motor; bpy.context.view_layer.update()
        for h, x, r, st in ((hb, 29.5, 13, lampe * .7), (hm, -28.5, 14, motor * .55)): c = g.matrix_world @ Vector((x, 0, 0)); v = (Vector(s.kam.location) - c).normalized(); h.sett(c + v * 3, r, st)
    return sett
# ---------- Opptakene ----------
def rom(seed, a=2.2, b=.16):
    s = ny(); s.stjerner(3400, seed=seed, str_=1.2); s.lampe((-300, -60, 170), (0, 0, 0), a, .01, (.95, .96, 1), True); s.lampe((240, -160, -120), (0, 0, 0), b, .5, (.36, .52, 1), True); return s
def vakt(o):
    s = rom(23, 2.0, .22); g = gr(s, (105, 720, -6)); g.rotation_mode = "QUATERNION"; g.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector((-.52, -.78, .36)).normalized()); h = ringen(s, g); K = Vector((-560, 1500, -120)); planeten(s, K, 150); P = K + Vector((.30, -.72, .62)).normalized() * 151; a, b = Glod(s, LYS, 16), Glod(s, (1, .95, .82), 14)
    def sett(t):
        i = t - o.fra; u = i / o.varighet; h.rotation_euler = (0, 0, .256 * i); s.se((-14 + 20 * u, -10 + 26 * u, 26 - 8 * u), (-14 + 6 * u, 420, -4), 44); st = max(signal(i, .7), signal(i, 5.2)); v = (Vector(s.kam.location) - P).normalized(); a.sett(P + v * 6, 42 + 90 * st, .10 + .5 * st); b.sett(P + v * 8, 10 + 12 * st, .8 + 3.5 * st); s.merker = {}
    return s, sett
def beskjed(o):
    s = himmel(); s.stjerner(2600, seed=17, str_=1.2); fjell(s, 220, 540); natt(s, .75, .20); g = gr(s, (0, 0, .1)); F = fyr(s, g); T0 = o.varighet - 4.0; a = math.radians(-118); ret = Vector((math.cos(a), math.sin(a), 0))
    def sett(t):
        i = t - o.fra; u = i / o.varighet; on = signal(i, T0); s.se(ret * (25 - 7 * myk(u)) + Vector((0, 0, Z0 + 2.4 - 1.2 * u)), (0, 0, Z0 - .3), 30); F(.42 + .58 * on, -118 + 26 * (1 - mellom(i, 0, T0 - .3)), .8, .5 + .75 * on, 0, .12 + .55 * on); s.merker = {}
    return s, sett
def reise(o):
    """Vi farer bort fra Fyret. Det tomme rommet gjør at det er nok å la planeten bli mindre, mens isbitene flyr forbi."""
    s = rom(31, 1.7, .12); K = Vector((60, 900, -40)); q = gr(s, tuple(K)); m = planeten(s, Vector((0, 0, 0)), 150); m.parent = q; a, b = Glod(s, LYS, 16), Glod(s, (1, .95, .82), 14); r = np.random.default_rng(5); st_ = s.stoff((.5, .56, .66), .1, .5); bit = []
    for k in range(46): v = r.uniform(0, 2 * math.pi); d = r.uniform(9, 60); e = s.kule(r.uniform(.12, .7), (0, 0, 0), st_, 5); e.scale = (1, r.uniform(.6, 1.4), r.uniform(.6, 1.3)); bit.append((e, d * math.cos(v), d * math.sin(v) * .7, r.uniform(0, 1), r.uniform(-2, 2)))
    def sett(t):
        i = t - o.fra; u = i / o.varighet; f = math.exp(-5.4 * klem(u) ** 1.1); q.scale = (f,) * 3; q.rotation_euler = (0, 0, .1 * u); s.se((0, 0, 0), (60 - 34 * myk(u), 900, -40 + 16 * myk(u)), 40); bpy.context.view_layer.update(); P = q.matrix_world @ (Vector((-.10, -.80, .58)).normalized() * 151); on = max(signal(i, .5), signal(i, 4.6)); v = -P.normalized()
        a.sett(P + v * 6 * f, (36 + 90 * on) * max(f, .10), (.10 + .5 * on) * (1 - .5 * u)); b.sett(P + v * 8 * f, (9 + 12 * on) * max(f, .22), (.6 + 3.4 * on) * (1 - .55 * u))
        for e, x, z, p, w in bit: y = ((p + 1.15 * u) % 1) * 460 - 6; e.location = (x, y, z); e.rotation_euler = (w * i, .7 * w * i, 0)
        s.merker = {}
    return s, sett
def svar(o):
    s = himmel(); s.stjerner(3000, seed=17, str_=1.2); fjell(s); natt(s, .8, .20); so = s.lampe((420, 300, 34), (0, 0, 0), .0, .01, (1, .56, .30), True); g = gr(s, (0, 0, .1)); F = fyr(s, g); T0 = o.varighet - 5.2; L = Vector((560, 2600, 610)); a, b = Glod(s, MO, 14), Glod(s, (.75, 1, .95), 10)
    def sett(t):
        i = t - o.fra; u = i / o.varighet; on = signal(i, T0); s.se((-13 + 3 * u, -46 + 2 * u, 31 + 1.5 * u), (6 + 5 * myk(u), 40, 36 + 2 * myk(u)), 40); so.data.energy = .15 + 1.5 * myk(u); F(.60, 60 + 6 * i, .8, 1, .12, .35); v = (Vector(s.kam.location) - L).normalized(); a.sett(L + v * 10, 46 + 74 * on, .75 * on); b.sett(L + v * 20, 14 + 18 * on, 5 * on); s.merker = {}
    return s, sett
def komme(o):
    s = rom(47, .8, .16); g = gr(s); g.rotation_mode = "QUATERNION"; f = fremmed(s, g); s.lampe((120, 260, 160), (0, 0, 0), 2.6, .02, (.55, .85, 1), True); A, B = Vector((150, 330, -14)), Vector((22, 128, -5)); r = (Vector((-30, 40, -2)) - A).normalized()
    def sett(t):
        i = t - o.fra; u = i / o.varighet; w = 1 - (1 - klem(u)) ** 1.7; g.location = A.lerp(B, w); g.rotation_quaternion = r.to_track_quat("X", "Z"); g.rotation_quaternion = g.rotation_quaternion @ Vector((1, 0, 0)).rotation_difference(Vector((1, 0, 0))); s.se((0, 0, 0), (26 - 12 * myk(u) + 0 * w, 150, 2 - 1 * w), 42); f(mellom(i, 1.6, 4.6), max(.25, signal(i, .4), mellom(i, 4.2, 5.2)), .5 + .3 * u); s.merker = {}
    return s, sett
OPPTAK = [("vakt", "vakt", vakt), ("beskjed", "beskjed", beskjed), ("reise", "reise", reise), ("svar", "svar", svar), ("komme", "komme", komme)]
