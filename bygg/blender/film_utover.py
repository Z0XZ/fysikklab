"""Scenene til «Den usynlige kraften utover». Rendres av film_motor.py. Blå pil er fart, oransje pil er kraft inn mot sentrum, hvit pil er andre krefter."""
from f3_felles import *
RS, VB = 9.0, 5.2          # svingens radius (m) og farten i filmen (m/s)
def kjorebane(d):
    """Rett fram langs x til origo, så en sving til venstre med radius RS. Gir sted og retning."""
    if d <= 0: return V((d, 0, 0)), 0.0
    w = d / RS; return V((RS * math.sin(w), RS * (1 - math.cos(w)), 0)), w
def slette(s, hoyde=0.0, f=(.012, .030, .022)): s.boks((400, 400, .2), (0, 0, hoyde - .12), s.stoff(f, 0, .9), 0)
def traer(s, steder, seed=5):
    st, bl = s.stoff((.10, .055, .03), 0, .8), [s.stoff(f, 0, .8) for f in ((.02, .10, .05), (.03, .13, .05), (.015, .08, .06))]; rn = np.random.default_rng(seed)
    for k, (x, y) in enumerate(steder): h = rn.uniform(.85, 1.35); s.ror([(x, y, 0), (x, y, 1.2 * h)], .10 * h, st); [s.dreid([(0, 1.9 * h), (.75 * h - .17 * j * h, (.9 + .0 * j) * h), (0, .9 * h)][::-1], bl[k % 3], 20, (x, y, (.72 * j) * h)) for j in range(3)]
def veibilde(s, lys=1.0):
    pk = [(x, 0) for x in np.arange(-40, 0, .5)] + [tuple(kjorebane(d)[0][:2]) for d in np.arange(0, RS * math.pi * 1.0, .25)]; vei(s, pk, 6.4); slette(s); s.lampe((-14, -16, 22), (2, 2, 0), 9000 * lys, 9, (1, .93, .84)); s.lampe((18, 14, 16), (2, 3, 0), 5200 * lys, 10, (.62, .76, 1)); s.lampe((-6, 18, 9), (0, 2, 0), 2200 * lys, 7, (.8, .88, 1))
def innenfra(o):
    n = o.navn(o.fra + .01); s = scene(24, (.018, .030, .055), "None", .35); veibilde(s); traer(s, [(-9, 6), (-4, 7.5), (1, 6.5), (4, 9), (-14, 7), (-19, 6), (-1, 11), (2.5, 12), (14, 6), (13, 1), (17, 9), (11, -6), (-7, -7), (3, -7), (-15, -8), (19, 2), (16, 14), (-10, 12), (-20, 12)]); b = Bil(s); b.folk()
    def sett(t):
        i = t - o.fra; d = -7.6 + VB * i * .62 if n == "apning" else -8.0 + 1.75 * i; TT = 7.6 / (VB * .62)
        if n == "apning": f = i - TT; d = VB * .62 * f if f < 0 else VB * .62 * f / (1 + .10 * max(0, f - 2.2))
        q, w = kjorebane(d); b.g.location = q; b.g.rotation_euler = (.03 * mellom(d, -.3, 1.2), 0, w); b.kjor(d); k = mellom(d, -.6, 1.4); b.sving(.22 * k); b.len_(.50 * k, .55 * k, 1 - .3 * k); s.merker = {}
        if n == "apning": m = q + V((0, 0, .85)); az, el, av = bane([(o.fra, -32, 14, 6.6), (o.fra + 3.6, -28, 15, 5.4), (o.til, -8, 20, 5.2)], t); az += math.degrees(w) * .75
        else: m = V((2.5, 2.2, .4)).lerp(q, .5); az, el, av = bane([(o.fra, -74, 34, 14.5), (o.til, -88, 52, 16.5)], t)
        s.se(rundt(az, el, av, m), m, 38)
    return s, sett
def ovenfra(o):
    """Bilen og ballen sett ovenfra. Ballen har konstant fart helt til den treffer døra."""
    s = scene(24, (.018, .030, .055), "None", .35); veibilde(s, 1.0); b = Bil(s, seter=False); r = .15; ba = s.kule(r, (0, 0, 0), s.stoff((1, .62, .04), 0, .3, .25), 40); D0 = -9.0; VV = 2.45; T0 = -D0 / VV; T2 = o.S["doera"]["fra"]; Y = -.70 + r; X0 = -.20
    spor = s.strek(2, .030, s.lys_stoff((1, .66, .10), .9)); vp = s.strek(120, .022, s.lys_stoff((.95, .12, .06), .7)); F = lyspil(s, ORAP, .055)
    lok = lambda tau: (lambda q, w, B: ((B - q).x * math.cos(w) + (B - q).y * math.sin(w), -(B - q).x * math.sin(w) + (B - q).y * math.cos(w)))(*kjorebane(VV * tau), V((VV * tau + X0, 0, 0)))
    tt = next(x for x in np.arange(0, 9, .005) if lok(x)[1] <= Y); lx = lok(tt)[0]; TIDER = [(o.fra, -9.0 / VV), (o.fra + 9.0 / VV, 0)]
    def tau(t):       # litt sakte film i svingen, og stans når døra skyver
        i = t - o.fra; T = 4.6; a = i - T if i < T else (i - T) * .62; return min(a, tt + .55 + .10 * max(0, a - tt - .55)) if a > tt else a
    def sett(t):
        a = tau(t); d = VV * a; q, w = kjorebane(d); b.g.location = q; b.g.rotation_euler = (0, 0, w); b.kjor(d); b.sving(.20 * mellom(d, -.5, .8)); e = V((-math.sin(w), math.cos(w), 0)); u = V((math.cos(w), math.sin(w), 0)); B = V((d + X0, 0, 0)) if a < tt else q + u * lx + e * Y; ba.location = B + V((0, 0, .365 + r)); mm = mellom(d, .3, .8)
        spl = (max(-.19, min(B.x, VV * tt + X0)), d > .3)
        vp.sett([kjorebane(x)[0] + V((0, 0, .02)) for x in np.linspace(0, max(.01, d - 2.2), 120)], None, bool(d > 2.6)); f = mellom(t, T2 + .4, T2 + 1.3); F.sett(ba.location + V((0, 0, .35)) + e * .05, e * 1.35 * f); s.merker = {"kraften fra døra": (*(ba.location + e * 1.72 + V((0, 0, .3))), f), "rett fram": (B.x - .9 if d > 3 else 1.0, -.42, 1.0, mm * (1 - f))} if t > o.fra + 3 else {}
        m = V((q.x, q.y, 0)); az, el, av, k = bane([(o.fra, -100, 62, 15.5, .9), (o.fra + 4.2, -90, 80, 12.5, .6), (T2, -90, 80, 11.0, .8), (T2 + 2.0, -90, 66, 6.8, 1), (o.til, -84, 60, 6.6, 1)], t); m = V((1.5, .8, 0)).lerp(m + V((.4, 0, .4)), k); cam = rundt(az, el, av, m); s.se(cam, m, 38); kz = (cam.z - 1.05) / (cam.z - .515); spor.sett([cam + (V((x, 0, .515)) - cam) * kz for x in (-.2, spl[0])], None, bool(spl[1]))
    return s, sett
def bord(s):
    studio(s, 1.15, 0.0, (.022, .032, .055), .34); matt(s)
def snorkule(s, sted, r, farge=(1, .62, .04), R=.20):
    c = gruppe(s, sted); mo, me = s.stoff((.04, .05, .07), .3, .35), s.stoff((.62, .65, .7), .95, .2); s.dreid([(0, 0), (.42, 0), (.42, .05), (.10, .10), (.07, .55), (0, .55)], mo, 56, forelder=c); s.kule(.095, (0, 0, .58), me, 28, c); k = s.kule(R, (0, 0, 0), s.stoff(farge, 0, .28, .15), 44); sn = s.strek(24, .016, s.stoff((.85, .83, .76), 0, .7)); return k, sn
def snor(o):
    s = scene(24, (.006, .009, .018), "None", .3); bord(s); R, Z = 2.6, .58; W = 1.35; k, sn = snorkule(s, (0, 0, 0), R); b = s.lys_stoff((.30, .45, .75), .5); s.ror([(R * math.cos(a), R * math.sin(a), .012) for a in np.linspace(0, 6.2832, 160, endpoint=False)], .012, b, True); v, F = lyspil(s, BLAAP, .050), lyspil(s, ORAP, .050); T2 = o.S["kutt"]["fra"]; TK = T2 + 2.2; AK = -1.78; U0 = .20; tab = np.arange(0, 60, .01); far = np.array([1 - (1 - U0) * mellom(x, T2 - o.fra - .3, TK - o.fra - .1) for x in tab]); vin = np.cumsum(far) * .01 * W; vin -= np.interp(TK - o.fra, tab, vin); gj = s.lys_stoff((.9, .12, .08), .8); sp = s.strek(80, .020, s.lys_stoff((.05, .62, .95), .9)); PK = V((R * math.cos(AK), R * math.sin(AK), Z)); fj = stiplet(s, V((PK.x, PK.y, .03)) * 1.08, V((PK.x * 1.72, PK.y * 1.72, .03)), .022, gj, 7)
    def sett(t):
        i = t - o.fra; a = AK + float(np.interp(i, tab, vin)); e, f = V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)); d = 0
        if t >= TK: e, f = V((math.cos(AK), math.sin(AK), 0)), V((-math.sin(AK), math.cos(AK), 0)); d = R * W * U0 * (t - TK)
        p = e * R + f * d + V((0, 0, Z)); k.location = p; c = V((0, 0, Z)); g1, g2 = mellom(i, 1.2, 2.1), mellom(i, 6.0, 7.0); v.sett(p + f * .2, f * 1.45 * g1); F.sett(p - e * .2, -e * 1.35 * g2 * (t < TK)); s.merker = {"v": (*(p + f * 1.85 + V((0, 0, .12))), g1), "S": (*(p - e * 1.05 + V((0, 0, .32))), g2 * (t < TK))}
        if t < TK: sn.sett([c.lerp(p - e * .19, u) for u in np.linspace(0, 1, 24)])
        else: h = min(1, (t - TK) * 1.6); q = c + e * R * .55 * (1 - .25 * h); sn.sett([c.lerp(q, u) + V((0, 0, -.50 * h * u ** 1.2 * (1.05 if u > 0 else 0))) + f * (.18 * math.sin(7 * u + 2 * min(1.5, t - TK)) * u * h) for u in np.linspace(0, 1, 24)])
        sp.sett([V((PK.x, PK.y, .02)) + f * d * u for u in np.linspace(0, 1, 80)], None, bool(d > .1)); g = mellom(t, TK + 1.0, TK + 1.7)
        for q in fj: q.hide_render = g < .5
        if t >= TK: s.merker["gjettet"] = (PK.x * 1.6 - 1.25, PK.y * 1.6, .1, g); s.merker["ekte"] = (*(PK + f * d * .5 + V((0, -.45, -.5))), mellom(t, TK + 1.4, TK + 2.2))
        az, el, av, x, y = bane([(o.fra, -78, 26, 9.6, 0, .1), (T2, -86, 38, 10.2, 0, 0), (TK, -90, 56, 12.4, .5, -.7), (o.til, -90, 62, 17.2, 2.6, -1.35)], t); s.se(rundt(az, el, av, (x, y, .2)), (x, y, .2), 38)
    return s, sett
def formel(o):
    s = scene(24, (.006, .009, .018), "None", .3); bord(s); R = 1.75; X = (-2.9, 2.9); W = .95; u_ = [snorkule(s, (x, 0, 0), R, f) for x, f in zip(X, ((1, .62, .04), (1, .62, .04)))]; m = s.lys_stoff((.30, .45, .75), .5); [s.ror([(x + R * math.cos(a), R * math.sin(a), .012) for a in np.linspace(0, 6.2832, 120, endpoint=False)], .011, m, True) for x in X]; v, F = [lyspil(s, BLAAP, .042) for _ in X], [lyspil(s, ORAP, .042) for _ in X]
    def sett(t):
        i = t - o.fra; g1, g2 = mellom(i, .8, 1.6), mellom(i, 5.4, 6.8); s.merker = {}
        for k, x in enumerate(X):
            h = k + 1; a = -2.2 + W * h * i; e, f = V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)); c = V((x, 0, .58)); p = c + e * R; ku, sn = u_[k]; ku.location = p; sn.sett([c.lerp(p - e * .19, q) for q in np.linspace(0, 1, 24)]); v[k].sett(p + f * .18, f * .72 * h * g1); F[k].sett(p - e * .18 + V((0, 0, .10)), -e * .36 * h * h * g2); s.merker[("v ", "2v")[k]] = (*(p + f * (.72 * h + .45)), g1); s.merker[("F", "4F")[k]] = (*(p - e * (.18 + .36 * h * h * .5) + V((0, 0, .42))), g2)
        az, el, av = bane([(o.fra, -84, 34, 11.4), (o.til, -94, 42, 11.0)], t); s.se(rundt(az, el, av, (0, 0, .1)), (0, 0, .1), 38)
    return s, sett
def navn(o):
    """Tre modeller på hver sin runde plate."""
    s = scene(24, (.006, .009, .018), "None", .3); studio(s, 1.25, -.30, (.016, .022, .036), .36); matt(s); X = (-4.3, 0, 4.3); pl = s.stoff((.05, .065, .10), .1, .45); [s.dreid([(0, -.30), (1.95, -.30), (2.0, -.25), (2.0, -.03), (1.96, 0), (0, 0)], pl, 96, (x, 0, 0)) for x in X]; k1, sn = snorkule(s, (X[0], 0, 0), 1.4, R=.17)
    asf = asfalt(s); s.dreid([(1.02, .008), (1.72, .008)], asf, 120, (X[1], 0, 0)); hv = s.stoff((.8, .8, .76), 0, .6); [s.dreid([(r, .012), (r + .025, .012)], hv, 120, (X[1], 0, 0)) for r in (1.06, 1.66)]; b = Bil(s); b.g.scale = (.27,) * 3; j = jordklode(s, .52, (X[2], 0, .85), 165); j.rotation_euler = (.35, 0, 2); mg = s.stoff((.42, .41, .40), 0, .9); nt = mg.node_tree; nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5; r_ = rampe(mg, (.4, (.20, .20, .20)), (.62, (.52, .51, .49))); nt.links.new(nz.outputs[0], r_.inputs[0]); nt.links.new(r_.outputs[0], prins(mg)["Base Color"]); mn = s.kule(.16, (0, 0, 0), mg, 40); m = s.lys_stoff((.30, .45, .75), .5); [s.ror([(x + r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, 6.2832, 120, endpoint=False)], .009, m, True) for x, r, z in ((X[0], 1.4, .012), (X[2], 1.5, .85))]; F = [lyspil(s, ORAP, .036) for _ in X]
    def sett(t):
        i = t - o.fra; s.merker = {}
        for k, (x, r, z, w, t0) in enumerate(((X[0], 1.4, .58, 1.5, 6.0), (X[1], 1.36, .30, .85, 7.4), (X[2], 1.5, .85, .55, 8.6))):
            a = -2.1 + .5 * k + w * i; e, f = V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)); c = V((x, 0, z)); p = c + e * r; g = mellom(i, t0, t0 + .8)
            if k == 0: k1.location = p; sn.sett([c.lerp(p - e * .16, q) for q in np.linspace(0, 1, 24)])
            elif k == 1: b.g.location = c + e * r + V((0, 0, -z + .01)); b.g.rotation_euler = (0, 0, a + math.pi / 2); b.kjor(w * i * r / .27); b.sving(.18)
            else: mn.location = p; j.rotation_euler = (.35, 0, 2 + 1.2 * i)
            F[k].sett(p - e * (.18 if k != 1 else .30) + V((0, 0, .06 if k != 1 else .16)), -e * .78 * g); s.merker[("snora", "friksjonen", "tyngdekraften")[k]] = (x, 0, (1.35, 1.0, 1.95)[k], g)
        az, el, av = bane([(o.fra, -95, 27, 13.4), (o.til, -87, 30, 13.4)], t); s.se(rundt(az, el, av, (0, 0, .5)), (0, 0, .5), 36)
    return s, sett
TH = math.radians(15)
def dosert(o):
    """Radius 50 m og helling 15 grader, som i simuleringen. Sentrum er til venstre."""
    s = scene(24, (.018, .030, .055), "None", .35); R = 50.0; ang = np.linspace(-.5, 1.25, 260); pk = [(R * math.cos(a), R * math.sin(a)) for a in ang]; f = vei(s, pk, 9.0, dosering=TH, z=1.4); 
    p = [(( R - 4.5 * math.cos(TH) - w) * math.cos(a), (R - 4.5 * math.cos(TH) - w) * math.sin(a), 1.4 - 4.5 * math.sin(TH) - .02) for a in ang for w in (0, 40)]; s.flate(p, [(2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1) for k in range(len(ang) - 1)], s.stoff((.012, .032, .022), 0, .9)); p = [((R + 4.5 * math.cos(TH) + w) * math.cos(a), (R + 4.5 * math.cos(TH) + w) * math.sin(a), 1.4 + 4.5 * math.sin(TH) - .02 - .35 * w) for a in ang for w in (0, 9)]; s.flate(p, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(ang) - 1)], s.stoff((.016, .040, .026), 0, .9)); re = s.stoff((.55, .58, .63), .8, .35); s.ror([((R + 4.2) * math.cos(a), (R + 4.2) * math.sin(a), 1.4 + 4.2 * math.sin(TH) + .75) for a in ang], .07, re); [s.ror([((R + 4.2) * math.cos(a), (R + 4.2) * math.sin(a), 1.4 + 4.2 * math.sin(TH)), ((R + 4.2) * math.cos(a), (R + 4.2) * math.sin(a), 1.4 + 4.2 * math.sin(TH) + .75)], .05, re) for a in ang[::4]]
    b = Bil(s); b.folk(False); b.len_(0); b.g.rotation_mode = "QUATERNION"; sol = s.lampe((R - 30, -30, 40), (R, 10, 0), 2.2, .05, (1, .92, .82), True); s.lampe((R + 30, -10, 20), (R, 10, 0), .8, .3, (.6, .75, 1), True); G, N, S = lyspil(s, HVITP, .022), lyspil(s, HVITP, .022), lyspil(s, ORAP, .024); from mathutils import Matrix
    def sett(t):
        i = t - o.fra; a = -.12 + .055 * i; e, f = V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)); z = V((0, 0, 1)); n = -e * math.sin(TH) + z * math.cos(TH); lat = n.cross(f); p = e * R + z * 1.41; b.g.location = p; b.g.rotation_quaternion = Matrix((f, lat, n)).transposed().to_quaternion(); b.kjor(.055 * i * R); b.sving(.06); m = p + n * .62; L = 1.55; g1, g2, g3 = mellom(i, .8, 1.6), mellom(i, 2.6, 3.6), mellom(i, 5.0, 6.2);         az, el, av, h = bane([(o.fra, 24, 15, 11.0, .80), (o.til, 4, 6, 10.6, .85)], t); bak = (-f * math.cos(math.radians(az)) + e * math.sin(math.radians(az)) * -1); c = p + z * h + bak * av * math.cos(math.radians(el)) + z * av * math.sin(math.radians(el)); s.se(c, p + z * h, 40); q = .42; mm = c + (m - c) * q; mf = c + (m - f * .1 - c) * q; G.sett(mm, -z * L * g1 * q); N.sett(mm, n * L / math.cos(TH) * g2 * q); S.sett(mf, -e * L * math.tan(TH) * g3 * q); s.merker = {"G": (*(mm + (-z * L * .82 + e * .26) * q), g1), "N": (*(mm + (n * L * .95 + e * .28) * q), g2), "ΣF": (*(mf + (-e * (L * math.tan(TH) + .30)) * q), g3)}
    return s, sett
def loopbane(R, x0, inn=5.0, ut=5.0, y=.55, n=140):
    """Rett inn, en sirkel med radius R (litt til siden, så skinnene ikke krasjer), og rett ut."""
    p, N = [], []
    for x in np.linspace(-inn, 0, 40, endpoint=False): p.append((x0 + x, -y, 0)); N.append((0, 0, 1))
    for w in np.linspace(0, 2 * math.pi, n): p.append((x0 + R * math.sin(w), -y + 2 * y * w / (2 * math.pi), R * (1 - math.cos(w)))); N.append((-math.sin(w), 0, math.cos(w)))
    for x in np.linspace(0, ut, 40)[1:]: p.append((x0 + x, y, 0)); N.append((0, 0, 1))
    return p, N
def loopfart(R, v0, g=9.81, dt=.002, slutt=3.6):
    """Vogna gjennom loopen. Når normalkraften blir null, følger den en kastebane. Gir tider, vinkler og steder."""
    w, t, ut = 0.0, 0.0, []; fri = None
    while t < slutt:
        if fri is None:
            v2 = v0 * v0 - 2 * g * R * (1 - math.cos(w)); 
            if v2 / R + g * math.cos(w) < 0 and w > math.pi / 2 or v2 <= 0: v = math.sqrt(max(v2, 0)); fri = [R * math.sin(w), R * (1 - math.cos(w)), v * math.cos(w), v * math.sin(w), w, t]; continue
            ut.append((t, w, R * math.sin(w), R * (1 - math.cos(w)), 0)); w += math.sqrt(v2) / R * dt
            if w > 2 * math.pi: break
        else: x, z, vx, vz, w_, _ = fri; x += vx * dt; vz -= g * dt; z += vz * dt; fri = [x, z, vx, vz, w_, _]; ut.append((t, w_, x, z, 1)); 
        if fri and math.hypot(fri[0], fri[1] - R) > R * .985 and fri[1] < R: break
        t += dt
    return np.array(ut)
def loop(o):
    n = o.navn(o.fra + .01); s = scene(24, (.010, .016, .032), "None", .35); R = 2.6; studio(s, 1.7, -.42, (.018, .026, .045), .40); matt(s); s.stjerner(500, 300, str_=.7); gu = -.42; G, N, S = lyspil(s, HVITP, .050), lyspil(s, ORAP, .050), None; st = .62
    if n == "loop":
        P_, Np = loopbane(R, 0, 9, 9, .42); sk = Skinner(s, P_, .31, .036, Np, svill=.36); v = Vogn(s, vidde=.50, st=st); B = loopfart(R, math.sqrt(6.6 * 9.81 * R)); iT = int(np.argmin(np.abs(B[:, 1] - math.pi))); tT = B[iT, 0]; v0 = math.sqrt(6.6 * 9.81 * R); [s.ror([(x, y, gu), (x, y, 2 * R + .45), ], .07, s.stoff((.05, .22, .72), .2, .35)) for x, y in ((0, 1.35),)]; s.ror([(0, 1.35, 2 * R + .45), (0, .02, 2 * R + .32)], .07, s.stoff((.05, .22, .72), .2, .35))
        def sett(t):
            i = t - o.fra; T = 3.0; a = tT + (i - T) * .55 if i < T else tT + .055 * (1 - math.exp(-(i - T) * 1.2)) * 0 + .012 * (i - T)
            if a < 0: d = 9 + v0 * a
            else: d = 9 + np.interp(a, B[:, 0], B[:, 1]) / (2 * math.pi) * (sk.L - 18)
            p, tt, nn = sk.sted(d); v.sett(p, tt, nn, d); m = V([float(q) for q in p + nn * .32]); g1, g2 = mellom(i, 3.4, 4.2), mellom(i, 4.6, 5.4); fr = V((0, -.62, 0)); G.sett(m + fr + V((-.22, 0, 0)), (0, 0, -1.15 * g1)); N.sett(m + fr + V((.22, 0, 0)), (0, 0, -1.80 * g2)); s.merker = {"G": (m.x - .56, m.y - .62, m.z - .75, g1), "N": (m.x + .58, m.y - .62, m.z - 1.2, g2)}
            az, el, av, x, z = bane([(o.fra, -66, 8, 14.5, -.6, 2.2), (o.fra + 2.6, -84, 4, 9.0, 0, 4.0), (o.til, -92, 2, 7.6, 0, 4.15)], t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 38)
        return s, sett
    X = (-4.4, 4.4); v0 = (math.sqrt(6.0 * 9.81 * R), math.sqrt(3.9 * 9.81 * R)); D = []
    for x, u, f in zip(X, v0, ((.90, .30, .03), (.05, .50, .43))): P_, Np = loopbane(R, x, 3.6, 3.6, .42); D.append((Skinner(s, P_, .31, .036, Np, svill=.36), Vogn(s, f, .50, st), loopfart(R, u), u))
    sp = s.strek(120, .022, s.lys_stoff((1, .66, .10), .9)); SA = .42; [G.sett((0, 0, 0), (0, 0, 0)), N.sett((0, 0, 0), (0, 0, 0))]
    def sett(t):
        i = t - o.fra; s.merker = {}; sp.sett([(0, 0, 0)] * 2, None, False)
        for k, (sk, v, B, u) in enumerate(D):
            tid = B[-1, 0]; T0 = 1.6; hel = tid + 7.0 / u; a = (i - T0) * SA; a = -2.35 / u + max(0, i - 4.8) * .235 if k else ((i - T0) * SA + 3.6 / u) % hel - 3.6 / u
            if a < 0: p, tt, nn = sk.sted(3.6 + u * a)
            elif k == 0: p, tt, nn = sk.sted(3.6 + np.interp(a, B[:, 0], B[:, 1]) / (2 * math.pi) * (sk.L - 7.2)) if a < tid else sk.sted(sk.L - 3.6 + u * (a - tid))
            else:
                j = min(int(a / .002), len(B) - 1); _, w, x, z, fri = B[j]
                if not fri: p, tt, nn = sk.sted(3.6 + w / (2 * math.pi) * (sk.L - 7.2))
                else: k0 = int(np.argmax(B[:, 4] > 0)); q, tt, nn = sk.sted(3.6 + w / (2 * math.pi) * (sk.L - 7.2)); p = np.array([X[1] + x, q[1], z]); r_ = min(1.0, (j - k0) * .002 * 1.1); c_, s_ = math.cos(r_), math.sin(r_); tt, nn = tt * c_ + nn * s_, nn * c_ - tt * s_
                sp.sett([(X[1] + B[m, 2], -.42, B[m, 3] + .02) for m in np.linspace(int(np.argmax(B[:, 4] > 0)), max(j, 1), 120).astype(int)], None, bool(fri and j > np.argmax(B[:, 4] > 0) + 8))
            v.sett(p, tt, nn, 3.6 + u * a)
        s.merker = {"stor nok fart": (X[0], 0, R, mellom(i, 3.0, 3.8)), "for liten fart": (X[1], 0, R - .9, mellom(i, 7.6, 8.4))}; az, el, av = bane([(o.fra, -86, 6, 19.5), (o.til, -94, 5, 18.6)], t); s.se(rundt(az, el, av, (0, 0, 2.45)), (0, 0, 2.45), 40)
    return s, sett
OPPTAK = [("apning", "apning", innenfra), ("ovenfra", "doera", ovenfra), ("snor", "kutt", snor), ("formel", "formel", formel), ("navn", "navn", navn), ("dosert", "dosert", dosert), ("loop", "loop", loop), ("topp", "topp", loop), ("husk", "husk", innenfra)]
