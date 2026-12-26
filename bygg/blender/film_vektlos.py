"""Scenene til «Vektløs i bane». Rendres av film_motor.py. Banene er regnet ut steg for steg med Newtons gravitasjonslov.
Blå pil er fart, oransje pil er tyngdekraft eller akselerasjon mot jorda."""
from f1_felles import *
from film_motkraft import jordklode, Astronaut, kapsel, uten, ORAP, BLAAP
VIPP = 1.05
def vipp(j, x=VIPP, z=20): j.rotation_euler = (x, 0, math.radians(z)); return j     # polen skal ikke ligge øverst, for der blir kartet strukket
def romlys(s, st=3.6): s.stjerner(1800, seed=12); s.lampe((-7, -8, 7), (0, 0, 0), st, .01, (1, .97, .92), True); s.lampe((6, -8, -5), (0, 0, 0), .5, .5, (.35, .55, 1), True)
def stasjon(s, skala=1.0):
    """En forenklet romstasjon med moduler, bærebjelke og solceller. Lengderetningen er x."""
    g = gruppe(s); g.scale = (skala,) * 3; h, me, mo, so, ra = s.stoff((.80, .82, .86), .15, .42), s.stoff((.55, .57, .62), .9, .3), s.stoff((.05, .06, .09), .3, .4), s.stoff((.035, .05, .20), .45, .20), s.stoff((.85, .86, .88), .1, .5); gu = s.stoff((.80, .50, .14), .8, .3)
    def modul(sted, L, r, akse): o = s.dreid([(0, -L / 2), (r * .55, -L / 2), (r, -L / 2 + r * .4)] + [(r * k, z) for z in np.linspace(-L / 2 + r * .5, L / 2 - r * .5, 5) for k in (1, 1.035, 1.035, 1)][0:0] + [(r, L / 2 - r * .4), (r * .55, L / 2), (0, L / 2)], h, 48, sted, g, akse="x" if akse != "z" else "z"); o.rotation_euler = (0, 0, math.pi / 2) if akse == "y" else (0, 0, 0); return o
    modul((0, 0, 0), 2.2, .42, "x"); modul((1.9, 0, 0), 1.5, .38, "x"); modul((-1.95, 0, 0), 1.6, .40, "x"); modul((.35, .0, -.85), 1.1, .30, "z"); modul((1.0, -.9, 0), 1.3, .34, "y"); modul((1.0, .9, 0), 1.3, .34, "y")
    for x in (-1.12, 1.12, 2.7): s.dreid([(.30, -.06), (.46, -.06), (.46, .06), (.30, .06)], me, 48, (x, 0, 0), g, akse="x")
    s.kule(.20, (1.0, -1.58, 0), gu, 24, g); s.boks((.28, .28, .28), (0, 0, .62), mo, .03, g)
    for z in (.88,): s.boks((.26, 9.0, .26), (0, 0, z), me, .02, g)
    for y in np.linspace(-4.3, 4.3, 18): s.boks((.30, .05, .30), (0, y, .88), mo, 0, g)
    for y in (-4.3, -3.1, 3.1, 4.3):
        for x in (-1, 1): s.boks((3.4, .92, .03), (x * 2.05, y, .88), so, 0, g); [s.boks((.02, .94, .045), (x * (.45 + .4 * k), y, .88), me, 0, g) for k in range(9)]; s.boks((3.4, .03, .045), (x * 2.05, y, .88), me, 0, g)
    for y in (-1.5, 1.5): s.boks((1.9, .75, .03), (-1.2, y, 1.02), ra, 0, g).rotation_euler = (0, .25, 0)
    return g
def svev(o):
    """Astronauten ved romstasjonen."""
    n = o.navn(o.fra + .01); s = scene(24, (.0006, .0009, .0022), "None", .45); vipp(jordklode(s, 30, (6, 34, -31.5), 150)); romlys(s); a = Astronaut(s); st = stasjon(s, 1.15); st.rotation_euler = (.25, .0, .60); stp = Vector((3.6, 4.2, .9)); mo = s.stoff((.75, .20, .05), .2, .4); sk = s.stoff((.7, .72, .76), .9, .25); vk = gruppe(s); s.ror([(-.24, 0, 0), (.16, 0, 0)], .045, mo, forelder=vk); s.ror([(.16, 0, 0), (.40, 0, 0)], .022, sk, forelder=vk); lin = s.strek(60, .018, s.stoff((.75, .75, .72), 0, .6)); p1, p2 = s.vektor(.060, s.lys_stoff(ORAP, .95)), s.vektor(.060, s.lys_stoff(ORAP, .95)); uten(p1, p2)
    def sett(t):
        i = t - o.fra; f = i if n != "sammen" else i + 3; pa = Vector((-1.5 + .10 * math.sin(.35 * f), -.6, .05 + .10 * math.sin(.5 * f))); a.g.location = pa; a.g.rotation_euler = (.12 * math.sin(.3 * f), -.18 + .12 * math.sin(.4 * f), .25 + .05 * f); a.arm(.45 + .3 * math.sin(.6 * f)); st.location = stp; vk.location = pa + Vector((1.75 + .03 * f, -.35, .55 + .05 * f)); vk.rotation_euler = (.5 * f, .35 * f, .2 * f)
        b, c = pa + Vector((-.45, .1, -.1)), stp + Vector((-1.6, -1.3, -.1)); lin.sett([b.lerp(c, u) + Vector((.25 * math.sin(6 * u + .5 * f), .3 * math.sin(4 * u), -.9 * u * (1 - u) + .15 * math.sin(9 * u + .4 * f))) * min(1, 6 * u, 6 * (1 - u)) for u in np.linspace(0, 1, 60)]); s.merker = {}
        p1.sett((0, 0, 0), (0, 0, 0)); p2.sett((0, 0, 0), (0, 0, 0))
        if n == "sammen":
            g, k = mellom(i, .8, 1.8), mellom(i, 2.0, 3.0); e = p1.sett(pa + Vector((-1.05, -.6, .3)), (0, 0, -1.5 * g)); q = Vector((2.5, pa.y - .6, pa.z + .3)); d = p2.sett(q, (0, 0, -1.5 * k)); s.merker = {"a": (*(pa + Vector((-1.32, -.6, -.7))), g), "a ": (*(q + Vector((.32, 0, -1.0))), k)}
            az, el, av, x, z = bane([(o.fra, -88, 5, 12.4, .3, -.1), (o.til, -96, 7, 13.0, .5, -.1)], t)
        elif n == "apning": az, el, av, x, z = bane([(o.fra, -74, 10, 8.0, -.7, .1), (o.til, -94, 5, 12.6, .5, 0)], t)
        else: az, el, av, x, z = bane([(o.fra, -96, 5, 12.0, .3, 0), (o.til, -76, 11, 14.5, .9, .1)], t)
        s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 40)
    return s, sett
RJ = 6371.0; GM = 9.81 * RJ ** 2 / 1000      # km³/s²
def tyngde(o):
    """Høyden til romstasjonen er i riktig målestokk: 400 km mot 6371 km."""
    s = scene(24, (.0006, .0009, .0022), "None", .4); R = 4.0; C = Vector((0, 0, -3.9)); vipp(jordklode(s, R, C, 165)); romlys(s); h = 400 / RJ * R; b = s.lys_stoff((.35, .60, 1.0), .7); s.ror([C + Vector((math.sin(w), -.02, math.cos(w))) * (R + h) for w in np.linspace(-1.5, 1.5, 200)], .010, b); st = stasjon(s, .040); st.rotation_euler = (0, 0, .5); p1, p2 = s.vektor(.015, s.lys_stoff(ORAP, .95)), s.vektor(.015, s.lys_stoff(ORAP, .95)); uten(p1, p2); w1, w2 = -.20, .16; hv = s.lys_stoff((.8, .86, .95), .9); ma = s.strek(2, .005, hv)
    pkt = lambda w, r: C + Vector((math.sin(w), 0, math.cos(w))) * r
    def sett(t):
        i = t - o.fra; q = pkt(w2, R + h); st.location = q; st.rotation_euler = (0, w2, .5); a, b_ = mellom(i, 4.6, 5.6), mellom(i, 5.8, 6.8); u = lambda w: (pkt(w, 1) - C).normalized(); L = 1.15
        az, el, av, z = bane([(o.fra, -84, 8, 13.0, -1.2), (o.fra + 3.4, -90, 5, 6.6, -.42), (o.til, -91, 4, 6.2, -.45)], t); cam = rundt(az, el, av, (0, 0, z)); s.se(cam, (0, 0, z), 40); inn = lambda v: cam + (v - cam) * .48     # pilene står nærmere kameraet, men ser ut som de står ved jordkanten
        v1, v2 = pkt(w1, R), q; p1.sett(inn(v1), -u(w1) * L * a * .48); p2.sett(inn(v2), -u(w2) * L * .886 * b_ * .48); e1, e2 = v1 - u(w1) * L, v2 - u(w2) * L * .886; m = mellom(i, 2.4, 3.2); x = pkt(.035, R); ma.sett([inn(x), inn(x + u(.035) * h * m)], None, m > .03); s.merker = {"400 km": (*(pkt(.035, R + h + .17)), m), "på bakken: 9,8 m/s²": (*(e1 + Vector((-.60, 0, -.16))), a), "i bane: 8,7 m/s²": (*(e2 + Vector((.55, 0, -.16))), b_), "romstasjonen": (*(q + Vector((.45, 0, .22))), mellom(i, 1.0, 1.8) * (1 - b_ * 0))}
    return s, sett
def heis(o):
    """Heisen faller 0,5·a·t², med litt sakte film. Personen og ballen har samme akselerasjon."""
    s = scene(24, (.006, .008, .014), "None", .25); s.lampe((-5, -8, 6), (0, 0, 0), 900, 4, (1, .95, .88)); s.lampe((6, -6, 2), (0, 0, 0), 420, 5, (.6, .75, 1)); s.lampe((0, 7, 6), (0, 0, 0), 380, 5, (.8, .88, 1)); me, mo, gu, gl = s.stoff((.52, .54, .60), .9, .3), s.stoff((.05, .06, .09), .2, .5), s.stoff((.95, .55, .08), .2, .4), glass(s, (.7, .85, 1), .08); sj = s.stoff((.035, .045, .07), .1, .6)
    kab = gruppe(s); s.boks((3.2, 2.4, .14), (0, 0, -1.6), me, .04, kab); s.boks((3.2, 2.4, .14), (0, 0, 1.75), me, .04, kab); [s.boks((.09, .09, 3.3), (x, y, .08), me, .02, kab) for x in (-1.55, 1.55) for y in (-1.15, 1.15)]; bak = s.boks((3.1, .05, 3.2), (0, 1.14, .08), s.stoff((.12, .15, .22), .1, .5), 0, kab); s.boks((.5, .5, .22), (0, 0, 1.92), mo, .04, kab); s.boks((1.6, 1.0, .03), (0, 0, 1.66), s.lys_stoff((1, .95, .85), 2.2), .01, kab)
    kabel = s.strek(2, .035, me); loes = s.strek(30, .035, me); trinn = [s.boks((9, .10, .16), (0, 1.75, 0), s.stoff((.16, .19, .27), .3, .4), 0) for _ in range(16)]; [s.boks((.22, .30, 80), (x, 1.6, 0), sj, 0) for x in (-2.3, 2.3)]
    hu, bu, tr, ha = s.stoff((.80, .52, .38), 0, .5), s.stoff((.04, .10, .28), 0, .7), s.stoff((.05, .52, .45), 0, .6), s.stoff((.10, .05, .03), 0, .7); p = gruppe(s); kapsel(s, (0, 0, -.05), (0, 0, .42), .24, tr, p); s.kule(.21, (0, 0, .92), hu, 32, p); hh = s.kule(.225, (0, .035, .965), ha, 32, p); hh.scale = (1, 1, .92); le = []
    for x in (-1, 1): le.append((x, s.strek(3, .075, tr), s.kule(.085, (0, 0, 0), hu, 16, p), s.strek(3, .10, bu), s.boks((.17, .32, .12), (0, 0, 0), mo, .04, p)))
    for q in le: q[1].o.parent = p; q[3].o.parent = p
    ba = s.kule(.20, (0, 0, 0), s.stoff((.95, .16, .04), 0, .35, .15), 40); TB = o.fra + 3.4
    def sett(t):
        f = max(0, t - TB); fall = .5 * 2.2 * min(f, 5) ** 2 + 11 * max(0, f - 5); n = mellom(f, .2, 2.4); v = -fall
        for k, q in enumerate(trinn): q.location.z = (k * 2.2 - v + 17.6) % 35.2 - 17.6     # kamera følger heisen, så sjakta går oppover
        kabel.sett([(0, 0, 2.0), (0, 0, 12)], None, f == 0); loes.sett([(.25 * math.sin(3 * u + 4 * f) * u * min(1, 2 * f), 0, 2.0 + 1.1 * u) for u in np.linspace(0, 1, 30)], None, f > 0)
        p.location = (-.55 + .10 * n * math.sin(.5 * f), -.1, -.42 + .42 * n + .05 * n * math.sin(.9 * f)); p.rotation_euler = (.10 * n * math.sin(.7 * f), .28 * n * math.sin(.45 * f), .25); ba.location = (.55 + .06 * f * n * .5, -.35, (-.25 + .30 * n + .06 * math.sin(.8 * f) * n) if f > 0 else -.25); 
        for x, arm, haand, ben, sko in le:
            hd = Vector((x * (.42 + .42 * n), -.12, .04 + .62 * n)) if x < 0 else Vector((.42 + .32 * n, -.20, .10 + .42 * n)); al = Vector((x * (.36 + .10 * n), -.02, .20 + .12 * n)); arm.sett([(x * .24, 0, .44), al, hd]); haand.location = hd; kn = Vector((x * (.13 + .10 * n), -.18 * n, -.52 + .06 * n)); fo = Vector((x * (.14 + .16 * n), .12 * n, -.98 + .12 * n)); ben.sett([(x * .11, 0, -.14), kn, fo]); sko.location = fo + Vector((0, -.06, -.04))
        if f == 0: ba.location = Vector((-.55, -.1, -.42)) + Vector((.42 + .10, -.42, .22))
        else: a0 = Vector((-.03, -.52, -.20)); ba.location = a0 + Vector((.50 * n, .1 * n, .42 * n + .05 * n * math.sin(.9 * f + 1)))
        s.merker = {}; az, el, av, z = bane([(o.fra, -74, 8, 10.6, .25), (TB, -84, 5, 11.6, .25), (o.til, -96, 3, 10.2, .05)], t); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 38)
    return s, sett
def kast(v, h=.0, dt=.0008, n=40000, R=1.0, r0=1.12):
    """Kulebane fra toppen av fjellet. Fart i enheter av sirkelbanefarten i den høyden. Lengder i jordradier, og tida slik at omløpstida er 2π."""
    x, w = np.array([0.0, r0]), np.array([v / math.sqrt(1), 0.0]) * 1.0; GM_ = r0; p = [x.copy()]      # sirkelfart = 1 når GM = r0
    for k in range(n):
        a = -GM_ * x / np.linalg.norm(x) ** 3; w = w + a * dt; x = x + w * dt
        if k % 4 == 3: p.append(x.copy())
        if np.linalg.norm(x) < R or (x[0] < 0 and x[0] + w[0] * dt >= 0 and x[1] > 0): p.append(x.copy()); break
    return np.array(p)
def kanon(o):
    """Newtons kanon. Fjellet er tegnet 760 km høyt, over 80 ganger så høyt som Mount Everest."""
    s = scene(24, (.0006, .0009, .0022), "None", .4); R = 2.6; jordklode(s, R, (0, 0, 0), 165); romlys(s); T = {k: o.S[k]["fra"] for k in ("kanon", "bane")}; fj = s.stoff((.30, .27, .25), 0, .9); rn = np.random.default_rng(4); vf = 40; pr = [(.33, .925), (.21, .995), (.125, 1.045), (.068, 1.085), (.045, 1.106), (0, 1.108)]; p = [(r * R * math.cos(2 * math.pi * k / vf) * (1 + rn.uniform(-.13, .13) * (0 < j < 4)), r * R * math.sin(2 * math.pi * k / vf) * (1 + rn.uniform(-.13, .13) * (0 < j < 4)), z * R) for j, (r, z) in enumerate(pr) for k in range(vf)]; s.flate(p, [(j * vf + k, j * vf + (k + 1) % vf, (j + 1) * vf + (k + 1) % vf, (j + 1) * vf + k) for j in range(len(pr) - 1) for k in range(vf)], fj, True); mo = s.stoff((.09, .10, .13), .7, .3); s.ror([(-.10, 0, 1.12 * R), (.13, 0, 1.12 * R)], .040, mo); s.dreid([(0, -.03), (.05, -.03), (.05, .03), (0, .03)], s.stoff((.35, .18, .07), 0, .6), 24, (-.03, 0, 1.109 * R), akse="x")
    fa = [(1.0, .60, .10), (1.0, .42, .08), (1.0, .26, .05), (.05, .80, .62)]; B = [kast(v) * R for v in (.42, .66, .84, 1.0)]; sp = [s.strek(260, .018, s.lys_stoff(f, .95)) for f in fa]; ku = [s.kule(.055, (0, 0, 0), s.lys_stoff(f, 1.3), 20) for f in fa]; TS = [T["kanon"] + 2.2, T["kanon"] + 4.4, T["kanon"] + 6.6, T["bane"] + .8]; V = 1.05; g = Glod(s, (1, .7, .35), 3)
    def sett(t):
        blink = 0
        for k, (b, q, z, t0) in enumerate(zip(B, sp, ku, TS)):
            u = (t - t0) * V / (.0032) * (1.0 if k < 3 else .62); m = min(len(b) - 1, max(0, u)); j = int(m); syn = t > t0; P = [(b[int(w)][0], 0, b[int(w)][1]) for w in np.linspace(0, m, 260)]; q.sett(P, None, bool(syn and j > 3)); e = b[j]
            if k == 3 and u > len(b): e = b[int(u) % len(b)]
            z.location = (e[0], 0, e[1]); z.hide_render = not syn; blink = max(blink, 1 - abs(t - t0 - .12) / .3)
        g.sett((.17, -.05, 1.12 * R), .30, 1.2 * max(0, blink)); s.merker = {}; az, el, av, x, z = bane([(o.fra, -84, 10, 5.0, .5, 2.5), (T["kanon"] + 2.4, -88, 8, 6.4, .8, 2.2), (T["bane"] - 1.0, -90, 6, 12.5, .7, 1.2), (T["bane"] + 1.8, -90, 6, 17.2, .0, .1), (o.til, -90, 8, 17.2, 0, 0)], t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 38)
    return s, sett
def omloep(o):
    """«stasjon»: tett på stasjonen. «kraft» og «uten»: banen sett utenfra."""
    n = o.navn(o.fra + .01); s = scene(24, (.0006, .0009, .0022), "None", .4); romlys(s)
    if n == "stasjon":
        jm = vipp(jordklode(s, 30, (0, 12, -33.0), 150)); g = stasjon(s, 1.0)
        def sett(t):
            i = t - o.fra; jm.rotation_euler = (VIPP + .010 * i, 0, math.radians(20)); g.rotation_euler = (.12, -.02 * i, .5 + .02 * i); s.merker = {}; az, el, av = bane([(o.fra, -112, 20, 15.5), (o.til, -76, 13, 12.5)], t); s.se(rundt(az, el, av, (0, 0, .2)), (0, 0, .2), 36)
        return s, sett
    R = 2.0; vipp(jordklode(s, R, (0, 0, 0), 165), -.90, 250); g = stasjon(s, .11); r = 2.95; T0 = o.S["uten"]["fra"]; TS = T0 + 3.0; w = .20; b = s.ror([(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 240, endpoint=False)], .012, s.lys_stoff((.30, .55, 1.0), .6), True); p1, p2 = s.vektor(.045, s.lys_stoff(ORAP, .95)), s.vektor(.045, s.lys_stoff(BLAAP, .95)); uten(p1, p2); rett = s.strek(2, .016, s.lys_stoff((.15, .55, 1.0), 1.0)); vin = lambda t: -1.35 + w * (min(t, TS) - TS)
    def sett(t):
        a = vin(t); e, f = Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)); d = max(0, t - TS) * w * r; q = e * r + f * d; g.location = q; g.rotation_euler = (0, 0, a + math.pi / 2); i = t - o.fra; k = mellom(i, .8, 1.7) * (1 - mellom(t, TS - .4, TS)); h = mellom(i, 3.0, 3.9); m = Vector((0, 0, .16)); e1 = p1.sett(q + m - e * .12, -e * .80 * k); e2 = p2.sett(q + m + f * .15, f * 1.05 * h); rett.sett([e * r, q], None, d > .05); s.merker = {"tyngdekraften": (*(e1 - e * .10 + Vector((0, 0, .26))), k), "farten": (*(e2 + f * .18 + Vector((0, 0, .20))), h)}
        az, el, av, x = bane([(o.fra, -90, 50, 16.6, 0), (T0, -90, 58, 17.6, 0), (o.til, -90, 60, 18.4, 1.6)], t); s.se(rundt(az, el, av, (x, -.25, 0)), (x, -.25, 0), 40)
    return s, sett
OPPTAK = [("apning", "apning", svev), ("tyngde", "tyngde", tyngde), ("heis", "heis", heis), ("kanon", "bane", kanon), ("stasjon", "stasjon", omloep), ("sammen", "sammen", svev), ("kraft", "uten", omloep), ("husk", "husk", svev)]
