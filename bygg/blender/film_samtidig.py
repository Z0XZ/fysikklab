"""Scenene til «Samtidighet». Rendres av film_motor.py. Én enhet er 20 m, og tiden måles i ct (enheter), så lyset går én enhet per enhet ct.
Alt er regnet med Lorentz-transformasjonen for v = 0,60c: toget er 15 enheter (300 m) i sitt eget system og 12 (240 m) sett fra perrongen.
Bildet viser hva som MÅLES i hvert system (hvor alt er til samme tid der), ikke det øyet ville sett. Oransje er lyset forfra og grønt er lyset bakfra."""
from figurer import *
B_, GA, L0 = .60, 1.25, 15.0; LP = L0 / GA; ORA, GRO, BLK = (1.0, .24, .02), (.06, .85, .22), (.62, .74, 1.0)
YL = -.92      # lysringene ligger i dette planet: rett foran toget og bak P
# Hendelsene: (x, ct) i perrongens system og i togets
FORAN, BAK = (LP / 2, 0.0), (-LP / 2, 0.0)
def lor(x, ct): return GA * (x - B_ * ct), GA * (ct - B_ * x)
FORAN_T, BAK_T = lor(*FORAN), lor(*BAK)       # (7,5, −4,5) og (−7,5, 4,5)
P_SER, T_SER_F, T_SER_B = LP / 2, LP / 2 / (1 + B_), LP / 2 / (1 - B_)       # ct i perrongens system
def togkasse(s, x0, x1, mats, g, topp=lambda x: 2.0, br=lambda x: .75, bunn=.36, vindu=True):
    v = [0, .015, .06, .14, .215, .30, .36, .475, .76, .83, .90, .955, .985, 1]; K = len(v); X = [x0]; 
    while X[-1] < x1 - 1e-6: X.append(min(x1, X[-1] + .075))
    p, f, mi = [], [], []; n = 4.2
    for x in X:
        h, b = topp(x) - bunn, br(x)
        for sd in (-1, 1): p += [(x, sd * b * max(0, 1 - abs(2 * q - 1) ** n) ** (1 / n), bunn + h * q) for q in (v if sd < 0 else v[::-1])]
    R = 2 * K
    for i in range(len(X) - 1):
        xm = (X[i] + X[i + 1]) / 2
        for j in range(R):
            a, b = i * R + j, i * R + (j + 1) % R; f.append((a, b, b + R, a + R)); q = (v[j] + v[min(j + 1, K - 1)]) / 2 if j < K - 1 else (v[2 * K - 1 - j] + v[max(0, 2 * K - 2 - j)]) / 2 if K <= j < R - 1 else 0; m = 0
            if .215 < q < .30: m = 1
            if .475 < q < .76 and vindu and abs(xm) < 5.55 and .13 < (abs(xm) - 1.75) % .95 < .84: m = 2
            if .475 < q < .90 and vindu and 6.05 < abs(xm) < 7.0: m = 3
            mi.append(m)
    f += [tuple(range(R))[::-1], tuple(range((len(X) - 1) * R, len(X) * R))]; mi += [0, 0]; o = s.flate(p, f, None, True, g); [o.data.materials.append(m) for m in mats]; o.data.polygons.foreach_set("material_index", mi); o.data.update(); return o
class Tog:
    """Et lyntog, 15 enheter langt, med glasskuppel i midten der T sitter. g flyttes og forkortes (skala i x)."""
    def __init__(q, s, forelder=None, fin=True, vanlig=False):
        g = q.g = gruppe(s); g.parent = forelder; hv, bl, mo, me = s.stoff((.78, .80, .84), .25, .22), s.stoff((.02, .10, .42), .2, .25), s.stoff((.03, .035, .05), .2, .4), s.stoff((.50, .52, .56), .95, .25); vi, ru = s.lys_stoff((1.0, .52, .16), 1.0), s.stoff((.010, .013, .02), .3, .04); mats = [hv, bl, vi, ru]
        ne = lambda x: max(0, (abs(x) - 5.6) / 1.9); topp = lambda x: 2.02 - 1.12 * min(1, ne(x)) ** 2.2; br = lambda x: .75 * (1 - .62 * min(1, ne(x)) ** 2.6)
        togkasse(s, -7.5, -1.62, mats, g, topp, br); togkasse(s, 1.62, 7.5, mats, g, topp, br); togkasse(s, -1.64, 1.64, [hv, bl, vi, ru], g, lambda x: 1.12, lambda x: .75, vindu=False)
        ku = s.flate(*q.kuppel(), glass(s, (.70, .84, 1), .07, .03), True, g); ku.visible_shadow = False
        for x in (-1.62, -.81, 0, .81, 1.62): b = [(x, y, z) for y, z in q.bue(x)]; s.ror(b, .026 if abs(x) < 1.6 else .05, me, forelder=g)
        s.ror([(-1.62, 0, 2.40), (1.62, 0, 2.40)], .024, me, forelder=g); s.boks((3.24, 1.40, .04), (0, 0, 1.10), mo, 0, g)
        for x in (-6.0, -4.6, -2.6, 2.6, 4.6, 6.0): s.boks((1.0, 1.1, .20), (x, 0, .28), mo, .03, g); [s.dreid([(0, -.05), (.17, -.05), (.17, .05), (0, .05)], me, 28, (x + d, y, .19), g, akse="x").__setattr__("rotation_euler", (0, 0, math.pi / 2)) for d in (-.3, .3) for y in (-.58, .58)]
        for x in (-3.55, 3.55): s.boks((.03, 1.53, 1.5), (x, 0, 1.12), mo, 0, g)
        for y in (-.17, .17): s.dreid([(0, 0), (.075, 0), (.05, .03), (0, .035)], s.lys_stoff((1, .95, .82), 3.0), 24, (7.455, y, .66), g, akse="x"); e = s.dreid([(0, 0), (.06, 0), (.04, .03), (0, .035)], s.lys_stoff((1, .06, .03), 1.6), 24, (-7.455, y, .66), g, akse="x"); e.rotation_euler = (0, 0, math.pi)
        d = bpy.data.lights.new("k", "POINT"); d.energy = 13; d.color = (1, .80, .55); d.shadow_soft_size = .25; l = s.nytt("k", d, forelder=g); l.location = (0, -.35, 2.18); q.T = Person(s, genser=(.60, .045, .11), bukse=(.05, .06, .10), haar=(.018, .012, .012), hudf="b", frisyre=1); q.T.g.parent = g; q.T.g.scale = (.60,) * 3; q.T.g.location = (0, -.12, 1.20)
    def bue(q, x, n=26): h = 1.27; return [(.74 * math.copysign(abs(math.cos(a)) ** .62, math.cos(a)), 1.13 + h * abs(math.sin(a)) ** .72) for a in np.linspace(math.pi, 0, n)]
    def kuppel(q): X = np.linspace(-1.62, 1.62, 12); n = 26; p = [(x, y, z) for x in X for y, z in q.bue(x, n)]; return p, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(X) - 1) for j in range(n - 1)]
class Perrong:
    """Perrong, spor, lyktestolper og P. Rutene er like brede, så forkortingen synes når perrongen beveger seg."""
    def __init__(q, s, forelder=None, L=30, lykt=True, bakgrunn=True):
        g = q.g = gruppe(s); g.parent = forelder; st, ka, gu, mo, me, sv = s.stoff((.105, .115, .145), 0, .32), s.stoff((.20, .22, .27), 0, .5), s.stoff((.80, .46, .05), 0, .5, .10), s.stoff((.02, .024, .034), .2, .5), s.stoff((.42, .44, .50), .95, .25), s.stoff((.055, .04, .03), 0, .8)
        s.boks((2 * L, 3.6, .30), (0, -2.80, .15), st, 0, g); s.boks((2 * L, .16, .05), (0, -1.05, .29), ka, 0, g); [s.boks((.86, .10, .012), (x, -1.30, .304), gu, 0, g) for x in range(-L, L + 1)]; [s.boks((.022, 3.6, .008), (x + .5, -2.80, .302), mo, 0, g) for x in range(-L, L)]; [s.boks((2 * L, .018, .008), (0, y, .302), mo, 0, g) for y in (-2.0, -3.0, -4.0)]
        for y in (-.42, .42): s.boks((2 * L, .06, .08), (0, y, .06), me, 0, g)
        [s.boks((.22, 1.7, .05), (x * .55, 0, .01), sv, 0, g) for x in range(-int(L / .55), int(L / .55))]
        q.ly = s.lys_stoff((1.0, .72, .40), 3.2); q.lam = []
        for k, x in enumerate(range(-24, 25, 4)) if lykt else (): s.ror([(x + 2, 2.1, 0), (x + 2, 2.1, 3.35), (x + 2, 1.95, 3.55), (x + 2, 1.55, 3.62)], .045, mo, forelder=g); s.boks((.34, .40, .07), (x + 2, 1.42, 3.60), mo, .02, g); s.boks((.26, .32, .02), (x + 2, 1.42, 3.555), q.ly, 0, g)
        s.boks((2 * L, .05, .06), (0, 2.4, .85), mo, 0, g); s.boks((2 * L, .05, .06), (0, 2.4, .45), mo, 0, g); [s.boks((.06, .06, .9), (x * 1.0, 2.4, .45), mo, 0, g) for x in range(-L, L + 1)]
        q.P = Person(s, genser=(.17, .13, .62), bukse=(.10, .085, .07), haar=(.10, .045, .015), hudf="a", frisyre=0); q.P.g.parent = g; q.P.g.scale = (.64,) * 3; q.P.g.location = (0, -2.05, .30 + 1.11 * .64)
        # merkene etter lynene
        q.me = []
        for x, f in ((LP / 2, ORA), (-LP / 2, GRO)): a = s.lys_stoff(f, 0); o = s.dreid([(0, 0), (.20, 0), (.20, .012), (0, .012)], a, 32, (x, -1.16, .315), g); b = Glod(s, f, 2.2); b.o.parent = g; b.o.location = (x, -1.16, .34); q.me.append((o, emi(a), b, x))
    def merk(q, u, v):
        for (o, e, b, x), w in zip(q.me, (u, v)): o.hide_render = bool(w < .01); e[1].default_value = 1.7 * w; b.sett((x, -1.16, .34), .42, .30 * w)
class Lysring:
    """Lyset fra en hendelse: en kuleflate med radius ct. Randen er tegnet som en ring i planet foran toget."""
    def __init__(q, s, farge, tykk=.040):
        q.e = s.lys_stoff(farge, 1.5); q.k = s.strek(161, tykk, q.e); q.k.o.visible_shadow = False; m, l = nytt_stoff("skall"); v = node(m, "ShaderNodeLayerWeight", Blend=.5); a = matte(m, "POWER", v.outputs["Facing"], 3.2); q.st = matte(m, "MULTIPLY", a.outputs[0], .2); e = node(m, "ShaderNodeEmission"); e.inputs[0].default_value = (*farge, 1); l.new(q.st.outputs[0], e.inputs[1]); ad, tr, ut = node(m, "ShaderNodeAddShader"), node(m, "ShaderNodeBsdfTransparent"), node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], ut.inputs[0]); q.o = s.kule(1, (0, 0, 0), m, 64); q.o.visible_shadow = False; q.w = np.linspace(-.12 * math.pi, 1.12 * math.pi, 161); q.f = farge
    def sett(q, x, r, u=1.0, z=.95, z0=0.0, y=YL, skall=1.0):
        vis = r > .05 and u > .01; q.o.hide_render = not vis; q.k.o.hide_render = not vis
        if not vis: return
        u *= min(1, r / .5); q.k.sett(np.stack([x + r * np.cos(q.w), np.full(161, y), np.maximum(z0 - .1, z + r * np.sin(q.w))], 1)); emi(q.e)[1].default_value = 1.5 * u; q.o.location = (x, y, z); q.o.scale = (r,) * 3; q.st.inputs[1].default_value = .13 * u * skall
class Lyn:
    """Et lyn med grener. sett(sted, f) der f er sekunder siden nedslaget."""
    def __init__(q, s, seed, h=9.0, forelder=None):
        g = q.g = gruppe(s); g.parent = forelder; r = np.random.default_rng(seed); q.m = s.lys_stoff((.72, .80, 1.0), 6); n = 26; z = np.linspace(0, h, n); x = np.cumsum(r.normal(0, .17, n)) * np.minimum(1, z / 1.0); x -= x[0]; y = np.cumsum(r.normal(0, .05, n)); y -= y[0]; q.p = np.stack([x, y + .02, z], 1); a = [s.ror(q.p, .040, q.m, radier=.75 + .25 * r.random(n), forelder=g)]
        for k in (8, 13, 17, 21): m = 9; d = r.choice([-1, 1]); b = np.stack([np.cumsum(np.abs(r.normal(.14, .10, m))) * d, r.normal(0, .06, m), -np.cumsum(np.abs(r.normal(.17, .10, m)))], 1); b = np.vstack([[0, 0, 0], b]) + q.p[k]; a.append(s.ror(b, .022, q.m, radier=np.linspace(1, .15, m + 1), forelder=g))
        q.o = a; [setattr(b, "visible_shadow", False) for b in a]; q.gl = Glod(s, (.55, .68, 1.0), 4.5); q.gl.o.parent = g; d = bpy.data.lights.new("lyn", "POINT"); d.color = (.70, .80, 1.0); d.shadow_soft_size = .4; q.l = d; o = s.nytt("lyn", d, forelder=g); o.location = (0, -1.2, 2.2)
    def sett(q, sted, f, st=1.0):
        q.g.location = sted; u = mellom(f, -.02, .06) * math.exp(-3.2 * max(0, f - .10)) * (1 + .25 * math.sin(38 * f) * math.exp(-4 * max(0, f))) if f > -.02 else 0; vis = u > .02
        for b in q.o: b.hide_render = not vis
        emi(q.m)[1].default_value = 7 * u; q.l.energy = 900 * u * st; q.gl.sett((0, -.15, .15), .9, .30 * u)
class Blink:
    """Lampene over hodet: lyser når personen har sett blinket."""
    def __init__(q, s): q.d = [(s.kule(.095, (0, 0, 0), s.lys_stoff(f, 1.7), 24), Glod(s, f, 3)) for f in (ORA, GRO)]
    def sett(q, x, y, z, f, b, kx=1.0):
        """f og b: sekunder siden personen så det oransje og det grønne lyset."""
        for (o, g), t, d in zip(q.d, (f, b), (.15, -.15)): u = mellom(t, -.02, .16) if t > 0 else 0; o.location = (x + d * kx, y, z); o.scale = [max(1e-3, u * (1 + .45 * math.exp(-5 * max(0, t)) * math.sin(min(9 * max(0, t), 3.1))))] * 3; o.hide_render = bool(u < .02); g.sett((x + d * kx, y - .02, z), .34 + .4 * math.exp(-4 * max(0, t)), .28 * u)
def natt(s, styrke=1.0, morgen=False):
    if not morgen: s.stjerner(900, seed=9, str_=.45)
    s.lampe((-7, -13, 9), (0, 0, 1), 1500 * styrke, 6, (.55, .68, 1) if not morgen else (1, .80, .62)); s.lampe((9, -11, 7), (0, 0, 1), 900 * styrke, 6, (.80, .86, 1)); s.lampe((0, 9, 9), (0, 0, 1), 700 * styrke, 8, (.45, .58, 1) if not morgen else (1, .62, .35))
    s.boks((400, 400, .2), (0, 0, -.12), s.stoff((.010, .013, .022) if not morgen else (.07, .055, .05), .0, .22 if not morgen else .5), 0)
class Aaser:
    """Åser og husvinduer langt bak. De står fast i perrongens system, men er så langt unna at de knapt flytter seg."""
    def __init__(q, s, farge=(.008, .013, .028), g=None, vinduer=True):
        r = np.random.default_rng(12); q.g = gruppe(s)
        for y, h, sk, fk in ((60, 5.2, .05, 1.0), (44, 3.0, .085, .72)):
            X = np.linspace(-90, 90, 240); fa = r.uniform(0, 6.28, 7); Z = h * (.62 + .16 * np.sin(sk * 1.0 * X + fa[0]) + .12 * np.sin(sk * 2.3 * X + fa[1]) + .07 * np.sin(sk * 5.1 * X + fa[2]) + .03 * np.sin(sk * 13 * X + fa[3])); p = [(x, y, z) for x, z in zip(X, Z)] + [(x, y, -1) for x in X]; n = len(X); s.flate(p, [(i, i + n, i + n + 1, i + 1) for i in range(n - 1)], s.lys_stoff(tuple(c * fk for c in farge), 1.0), False, q.g)
        m = s.lys_stoff((1, .70, .34), 1.0)
        for _ in range(70 if vinduer else 0): x, z = r.normal(0, 26), abs(r.normal(.25, .45)); s.boks((.10, .02, .12), (x, 43.5, .25 + z), m, 0, q.g)
def verden(s, forelder=None, L=30, lykt=True): return Perrong(s, forelder, L, lykt), Tog(s, forelder)
def rolig(p, t, fase=0, **kw):
    """Små bevegelser, så figurene ikke står helt stille."""
    q = (t + fase) % 3.7; bl = max(0, 1 - abs(q - 3.2) / .09); kw = {"hode": (.03 * math.sin(.7 * t + fase), .03 * math.sin(.5 * t + fase), .10 * math.sin(.43 * t + fase)), "blunk": bl, **kw}; p.still(**kw)
SITTER = dict(hender=((-.24, -.30, -.10), (.24, -.30, -.10)), frem=((.3, -1, -.1), (-.3, -1, -.1)), bak=((-.2, 0, 1), (.2, 0, 1)))
class Forsok:
    """Hele forsøket i ett av systemene. sett(ct, …) plasserer alt slik det måles der til tiden ct. fart er enheter ct per sekund i filmen."""
    def __init__(f, s, system, fart, forelder=None, L=30, lykt=True, z0=0.0, h=9.0):
        f.s, f.sy, f.v, f.z0 = s, system, fart, z0; f.p, f.t = verden(s, forelder, L, lykt); f.lf, f.lb = Lyn(s, 5, h), Lyn(s, 11, h); f.rf, f.rb = Lysring(s, ORA), Lysring(s, GRO); f.bP, f.bT = Blink(s), Blink(s); f.gt = [(Glod(s, c, 2.4), x) for c, x in ((ORA, 7.42), (GRO, -7.42))]
    def sett(f, ct, tid, skall=1.0, ring=1.0, se=(.0, .0)):
        P, T, z0, v = f.p, f.t, f.z0, f.v
        if f.sy == "P": xp, kp, xt, kt = 0, 1, B_ * ct, 1 / GA; F, B = FORAN, BAK; Ps, Tf, Tb = P_SER, T_SER_F, T_SER_B
        else: xp, kp, xt, kt = -B_ * ct, 1 / GA, 0, 1; F, B = FORAN_T, BAK_T; Ps, Tf, Tb = lor(0, P_SER)[1], F[1] + F[0], B[1] - B[0]
        P.g.location = (xp, 0, z0); P.g.scale = (kp, 1, 1); T.g.location = (xt, 0, z0); T.g.scale = (kt, 1, 1); s_ = lambda c: (ct - c) / v; mf, mb = mellom(s_(F[1]), 0, .25), mellom(s_(B[1]), 0, .25); P.merk(mf, mb)
        f.lf.sett((F[0], YL + .1, z0 + .9), s_(F[1])); f.lb.sett((B[0], YL + .1, z0 + .9), s_(B[1])); f.rf.sett(F[0], ct - F[1], ring, z0 + .95, z0, skall=skall); f.rb.sett(B[0], ct - B[1], ring, z0 + .95, z0, skall=skall)
        for (g, x), w in zip(f.gt, (mf, mb)): g.sett((xt + x * kt, -.40, z0 + .72), .34, .55 * w)
        f.zP, f.zT = z0 + 1.98, z0 + 2.66; f.bP.sett(xp, -2.05, f.zP, s_(Ps), s_(Ps), kp); f.bT.sett(xt, -.12, f.zT, s_(Tf), s_(Tb), kt); f.xp, f.xt = xp, xt; rolig(P.P, tid, 0, smil=1); rolig(T.T, tid, 1.7, **SITTER)
        return xp, xt
    def navn(f, u=1.0): return {"P": (f.xp + .62, -2.05, f.z0 + 1.42, u), "T": (f.xt + .66, -.12, f.z0 + 2.05, u)}
def maal(s, farge=(.85, .90, 1.0), r=.018):
    """Målelinje med endestreker."""
    m = s.lys_stoff(farge, .95); a, b, c = s.strek(2, r, m), s.strek(2, r, m), s.strek(2, r, m)
    def sett(x0, x1, y, z, u, h=.13): x = x0 + (x1 - x0) * u; v = u > .02; a.sett([(x0, y, z), (x, y, z)], None, v); b.sett([(x0, y, z - h), (x0, y, z + h)], None, v); c.sett([(x, y, z - h), (x, y, z + h)], None, u > .97)
    return sett
HIM = (.0045, .0075, .020)
def forst(o):
    """«apning» og «husk»: lynene slår ned i begge ender av toget, sett fra perrongen."""
    n = o.navn(o.fra + .01); s = scene(24, HIM, "None", .35); natt(s); Aaser(s); F = Forsok(s, "P", 1.25); T0 = 2.5 if n == "apning" else -1.2
    def sett(t):
        i = t - o.fra; ct = (i - T0) * 1.25; F.sett(ct, t, ring=1 if n == "apning" else 1 - .3 * mellom(i, 6, 9)); s.merker = {}
        if n == "apning": az, el, av, x, z = bane([(o.fra, -128, 7, 13.5, 1.5, 1.7), (o.fra + 2.6, -112, 7, 15.2, .8, 2.0), (o.til, -90, 9, 19.0, .6, 2.1)], t)
        else: az, el, av, x, z = bane([(o.fra, -90, 9, 19.0, 2.0, 2.2), (o.til, -66, 13, 25.0, 6.5, 2.6)], t)
        s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 40)
    return s, sett
def regel(o):
    s = scene(24, HIM, "None", .35); natt(s); Aaser(s); p, tg = verden(s); LYS_ = (1.0, .80, .45); r = Lysring(s, LYS_); mo = s.stoff((.03, .035, .05), .3, .4); s.ror([(-1.5, -1.45, .30), (-1.5, -1.45, 1.55)], .035, mo, forelder=p.g); e = s.lys_stoff(LYS_, .3); s.kule(.13, (-1.5, -1.45, 1.66), e, 28, p.g); g = Glod(s, LYS_, 3); d = bpy.data.lights.new("l", "POINT"); d.color = LYS_; d.shadow_soft_size = .12; l = s.nytt("l", d); l.location = (-1.5, -1.6, 1.8); T0 = 2.2; v = 1.35
    p.merk(0, 0)
    def sett(t):
        i = t - o.fra; ct = (i - T0) * v; f = i - T0; tg.g.location = (-1.5 + B_ * ct, 0, 0); tg.g.scale = (1 / GA, 1, 1); u = mellom(f, 0, .1) * math.exp(-1.6 * max(0, f - .1)) if f > 0 else 0; emi(e)[1].default_value = .3 + 5 * u; d.energy = 260 * u; g.sett((-1.5, -1.5, 1.66), .9, .9 * u); r.sett(-1.5, ct, 1, 1.66, y=YL); rolig(p.P, t); rolig(tg.T, t, 1.7, **SITTER); a, b = mellom(i, 4.0, 4.8), mellom(i, 5.0, 5.8)
        s.merker = {"P måler c": (1.15, -2.7, .42, a), "T måler c": (tg.g.location.x, -.12, 2.72, b)}; az, el, av, x = bane([(o.fra, -101, 9, 11.5, -.4), (o.til, -86, 9, 14.5, .4)], t); s.se(rundt(az, el, av, (x, 0, 1.75)), (x, 0, 1.75), 40)
    return s, sett
def perrong(o):
    """Sett fra perrongen. «perrong»: tiden stanser idet begge ringene når P. «moter»: hele forløpet, til T har sett begge."""
    n = o.navn(o.fra + .01); s = scene(24, HIM, "None", .35); natt(s); Aaser(s); v = 1.32; F = Forsok(s, "P", v); T0 = 1.5 if n == "perrong" else .7; m1, m2 = maal(s, ORA), maal(s, GRO)
    def sett(t):
        i = t - o.fra; ct = (i - T0) * v; stopp = P_SER + .10
        if n == "perrong": k = max(0, ct - stopp + .6); ct = ct if ct < stopp - .6 else stopp - .6 + .7 * (1 - math.exp(-k / .7))     # bremser mykt
        F.sett(ct, t); s.merker = F.navn(mellom(i, .3, .9)); a, b = (mellom(i, 7.4, 8.6), mellom(i, 8.0, 9.2)) if n == "perrong" else (0, 0); m1(LP / 2, .10, -2.5, .42, a); m2(-LP / 2, -.10, -2.5, .42, b)
        if n == "perrong": s.merker |= {"120 m": (3.3, -3.3, .32, mellom(i, 8.2, 8.9)), "120 m ": (-3.3, -3.3, .32, mellom(i, 8.8, 9.5))}; az, el, av, x, z = bane([(o.fra, -90, 9, 17.6, 0, 2.0), (o.fra + 6.5, -90, 9, 16.4, 0, 1.9), (o.til, -88, 10, 15.6, 0, 1.75)], t)
        else: az, el, av, x, z = bane([(o.fra, -90, 9, 17.4, .3, 2.0), (o.fra + 3.6, -91, 9, 15.6, 1.6, 2.0), (o.fra + 7.5, -91, 9, 18.6, 3.2, 2.2), (o.til, -91, 9, 20.0, 4.8, 2.3)], t)
        s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 40)
    return s, sett
def bytte(o):
    """Kameraet står først stille på perrongen, og følger så toget. Lengdene endrer seg med hvem som er i ro."""
    s = scene(24, HIM, "None", .35); natt(s); Aaser(s); p, tg = verden(s); p.merk(0, 0); w = lambda t: mellom(t - o.fra, 3.2, 6.4); ts = np.linspace(o.fra, o.til, 900); dt = ts[1] - ts[0]; W = np.array([w(x) for x in ts]); v = 1.05; XT = -3.6 + np.cumsum((1 - W) * v) * dt; XP = -np.cumsum(W * v) * dt
    def sett(t):
        i = t - o.fra; u = w(t); xt, xp = float(np.interp(t, ts, XT)), float(np.interp(t, ts, XP)); tg.g.location = (xt, 0, 0); p.g.location = (xp, 0, 0); tg.g.scale = (1 / GA + (1 - 1 / GA) * u, 1, 1); p.g.scale = (1 - (1 - 1 / GA) * u, 1, 1); rolig(p.P, t); rolig(tg.T, t, 1.7, **SITTER); xs = float(XT[-1])
        s.merker = {"P": (xp + .62, -2.05, 1.42, 1), "T": (xt + .66, -.12, 2.05, 1), "i ro": (xt, -.12, 2.80, mellom(i, 6.6, 7.4)), "i ro ": (xp + .62, -2.7, .42, mellom(i, .8, 1.5) * (1 - mellom(i, 3.0, 3.6)))}; az, el, av, x = bane([(o.fra, -90, 9, 17.5, 0), (o.fra + 3.0, -90, 9, 16.8, 0), (o.fra + 6.8, -90, 10, 15.0, xs * .9), (o.til, -88, 10, 17.0, xs)], t); s.se(rundt(az, el, av, (x, 0, 1.9)), (x, 0, 1.9), 40)
    return s, sett
def toget(o):
    """Sett fra toget. «tog»: hele forløpet. «tall»: mål på toget og de to nedslagene. «aarsak»: tiden stanser idet lynet bak slår ned."""
    n = o.navn(o.fra + .01); s = scene(24, HIM, "None", .35); natt(s); Aaser(s); v = dict(tog=1.65, tall=3.0, aarsak=1.5)[n]; F = Forsok(s, "T", v); T0 = dict(tog=1.0, tall=6.4, aarsak=.9)[n]; m1, m2 = maal(s, ORA, .024), maal(s, (.85, .90, 1.0), .020)
    def sett(t):
        i = t - o.fra; ct = -4.5 + (i - T0) * v; st = 4.5 + .22
        if n == "aarsak": k = max(0, ct - st + .15); ct = ct if ct < st - .15 else st - .15 + .15 * (1 - math.exp(-k / .15))
        if n == "tall": ct = min(ct, 6.6)
        F.sett(ct, t, ring=1 if n != "tall" else .8); s.merker = F.navn(); s.merker["P"] = (*s.merker["P"][:3], klem((F.xp + 7.9) / .7))
        if n == "aarsak": a, b = mellom(i, 7.4, 8.6), mellom(i, 5.0 - 3, 3.0); m1(7.5, 7.5 - 9.0, -1.35, .62, a); m2(0, 0, 0, 0, 0); s.merker |= {"180 m": (3.0, -2.3, .32, mellom(i, 8.2, 8.9)), "ikke framme": (-3.0, YL, 2.95, mellom(i, 8.2, 8.9))}; m2(-1.62, -7.5, -1.35, .62, mellom(i, 8.2, 9.0)); s.merker["120 m igjen"] = (-4.6, -2.3, .32, mellom(i, 8.6, 9.2))
        if n == "tall": a = mellom(i, .5, 1.8); m2(-7.5, 7.5, -1.35, .62, a); s.merker |= {"300 m": (3.6, -2.3, .32, mellom(i, 1.4, 2.1)), "−0,3 µs": (6.3, YL, 3.3, mellom(i, T0 + .1, T0 + .6)), "+0,3 µs": (-5.5, YL, 3.3, mellom(i, T0 + 3.1, T0 + 3.6))}
        else: a = 0; n == "tog" and m2(0, 0, 0, 0, 0); n == "tog" and m1(0, 0, 0, 0, 0)
        if n == "tall": m1(0, 0, 0, 0, 0)
        az, el, av, z = dict(tog=lambda: bane([(o.fra, -90, 9, 20.4, 2.3), (o.fra + 6, -90, 9, 19.6, 2.2), (o.til, -89, 9, 20.6, 2.4)], t), tall=lambda: bane([(o.fra, -104, 10, 21.5, 1.9), (o.til, -86, 9, 20.0, 2.1)], t), aarsak=lambda: bane([(o.fra, -88, 9, 20.4, 2.3), (o.til, -91, 10, 19.2, 2.0)], t))[n](); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40)
    return s, sett
def modeller(o):
    """Begge systemene samtidig, som to modeller over hverandre. Øverst perrongens system, nederst togets."""
    n = o.navn(o.fra + .01); s = scene(24, (.005, .008, .018), "None", .30); s.lampe((-7, -13, 9), (0, 0, 3), 1700, 6, (.75, .84, 1)); s.lampe((9, -12, 6), (0, 0, 2), 1100, 6, (1, .92, .84)); s.lampe((0, 9, 9), (0, 0, 2), 700, 8, (.5, .62, 1)); v = 1.55 if n == "rett" else 2.5; ZO = 4.15; A = Forsok(s, "P", v, L=26, lykt=False, z0=ZO, h=2.5); B = Forsok(s, "T", v, L=26, lykt=False, z0=0, h=2.5); T0 = .9 if n == "rett" else .5; bo = s.stoff((.022, .030, .050), .2, .35); [s.boks((70, 6.0, .16), (0, -1.4, z - .10), bo, .06) for z in (ZO, 0)]
    def sett(t):
        i = t - o.fra; ct = -4.5 + (i - T0) * v; ct = min(ct, 15.6); g = 1 - mellom(ct, 7.6, 9.5); A.sett(ct, t, .6, g); B.sett(ct, t, .6, g); u = mellom(i, .2, .8); s.merker = {"perrongens system": (-8.1, -2.4, ZO + 2.35, u), "togets system": (4.7, -.9, 2.60, u)}
        if n == "enige": w = mellom(i, 5.2, 6.0); s.merker |= {"P": (A.xp + .62, -2.05, ZO + 1.42, 1), "T": (A.xt + .66, -.12, ZO + 2.05, 1), "P ": (B.xp + .62, -2.05, 1.42, 1), "T ": (B.xt + .66, -.12, 2.05, 1)}
        az, el, av, x = bane([(o.fra, -93, 8, 25.6, 0), (o.til, -87, 8, 24.4, .6)], t); s.se(rundt(az, el, av, (x, -1, 3.35)), (x, -1, 3.35), 40)
    return s, sett
def hverdag(o):
    """Morgen: et vanlig tog triller inn. Ingen forkorting, for farten er bitte liten mot c."""
    s = scene(24, (.42, .27, .20), "None", .15); natt(s, .75, True); s.lampe((14, 22, 5), (0, 0, 1), 3.2, .03, (1, .62, .32), True); Aaser(s, (.30, .16, .15), vinduer=False); p, tg = verden(s); p.merk(0, 0); emi(p.ly)[1].default_value = .8; so = s.kule(3.2, (15, 58, 4.2), s.lys_stoff((1.0, .62, .26), 2.2), 48); g = Glod(s, (1, .55, .22), 3); g.sett((15, 57, 4.2), 11, .5)
    def sett(t):
        i = t - o.fra; x = -6.4 * (1 - mellom(i, -2.0, 6.0)) + 1.25; tg.g.location = (x, 0, 0); h, k = mellom(i, 4.6, 5.4) * (1 - mellom(i, 11.6, 12.3)), mellom(i, 5.8, 6.6) * (1 - mellom(i, 11.8, 12.5)); w = lambda f: .13 * math.sin(7.5 * t + f); mk = lambda a, c, n: Vector(a).lerp(Vector(c), n)
        rolig(p.P, t, hender=((-.33, -.05, -.17), mk((.33, -.05, -.17), (.52 + w(0), -.16, .82), h)), frem=((0, -.15, -1), mk((0, -.15, -1), (.25 + 2.2 * w(0), -.1, 1), h)), bak=((-1, 0, 0), mk((1, 0, 0), (0, 1, 0), h)), albuer=((-1, .6, -.2), (1, .2, -.8)), hode=(-.06 * h, .06 * math.sin(.8 * t), .42 * h)); a = mk((-.24, -.30, -.10), (-.50 + w(1), -.26, .80), k)
        rolig(tg.T, t, 1.7, hender=(a, (.24, -.30, -.10)), frem=(mk((.3, -1, -.1), (-.2 + 2.2 * w(1), -.1, 1), k), (-.3, -1, -.1)), bak=(mk((-.2, 0, 1), (0, 1, 0), k), (.2, 0, 1)), hode=(.10 * k, .05 * math.sin(.7 * t), -.35 * k)); s.merker = {}
        az, el, av, cx, z = bane([(o.fra, -112, 8, 13.0, -1.0, 1.7), (o.fra + 6, -98, 7, 9.0, .5, 1.45), (o.til, -92, 7, 8.2, .6, 1.42)], t); s.se(rundt(az, el, av, (cx, 0, z)), (cx, 0, z), 38)
    return s, sett
OPPTAK = [("apning", "apning", forst), ("regel", "regel", regel), ("perrong", "perrong", perrong), ("moter", "moter", perrong), ("innvending", "innvending", bytte), ("tog", "tog", toget), ("tall", "tall", toget), ("rett", "rett", modeller), ("enige", "enige", modeller), ("aarsak", "aarsak", toget), ("hverdag", "hverdag", hverdag), ("husk", "husk", forst)]
