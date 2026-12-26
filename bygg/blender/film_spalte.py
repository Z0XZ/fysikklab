"""Scenene til «Ett elektron om gangen». Rendres av film_motor.py. Bølgen og treffene er regnet ut i spalte_fysikk.py.
Kanonen står til venstre, veggen med to spalter ligger i x = 0 og skjermen i x = 6. Spaltene står opp og ned, og ligger etter hverandre langs y."""
from f1_felles import *
import spalte_fysikk as F
EL, BO, KU = (.07, .44, 1.0), (.03, .80, .62), (1.0, .30, .04)
XG, HV, XS = -5.4, 1.35, F.L        # munningen, høyden på veggen, skjermen
def sett_attr(o, navn, v): o.data.attributes[navn].data.foreach_set("value", np.asarray(v, np.float32)); o.data.update()
def lys_attr(farge, styrke=1.0, tillegg=True):
    """Stoff som lyser så sterkt som tallet «u» i hvert punkt."""
    m, l = nytt_stoff("felt"); a = node(m, "ShaderNodeAttribute"); a.attribute_name = "u"; g = matte(m, "MULTIPLY", a.outputs["Fac"], styrke); e = node(m, "ShaderNodeEmission"); e.inputs[0].default_value = (*farge, 1); l.new(g.outputs[0], e.inputs[1]); ut = node(m, "ShaderNodeOutputMaterial")
    if tillegg: q, tr = node(m, "ShaderNodeAddShader"), node(m, "ShaderNodeBsdfTransparent"); l.new(e.outputs[0], q.inputs[0]); l.new(tr.outputs[0], q.inputs[1]); l.new(q.outputs[0], ut.inputs[0])
    else: l.new(e.outputs[0], ut.inputs[0])
    return m, g
def rutenett(s, X, Y, z, mat, glatt=False):
    """Et nett i xy-planet med tallet «u» i hvert punkt."""
    n, k = len(X), len(Y); o = s.flate([(x, y, z) for x in X for y in Y], [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n - 1) for j in range(k - 1)], mat, glatt); o.data.attributes.new("u", "FLOAT", "POINT"); o.visible_shadow = False; return o
class Bolge:
    """Bølgen på vei gjennom begge spaltene. fase går med tiden. Fronten har kommet r langt fra veggen (negativ er før veggen)."""
    def __init__(b, s, z=.68, farge=BO, vann=False, spalter=(1, 1), x0=-5.2):
        b.vann = vann; dx = .036 if not vann else .045; b.X = np.arange(x0, XS + (.001 if not vann else .9), dx); b.Y = np.linspace(-F.YS, F.YS, 260); gx, gy = np.meshgrid(b.X, b.Y, indexing="ij"); bak = gx > .06
        b.psi = np.where(bak, 0, np.exp(2j * np.pi * gx / F.LAM)); b.psi[bak] = F.psi(gx[bak], gy[bak], F.LAM, spalter); b.r = np.where(bak, np.minimum(np.hypot(gx, gy - F.D / 2), np.hypot(gx, gy + F.D / 2)), gx); b.inn = np.where(bak, 1, np.exp(-(np.abs(gy) / (2.1 if not vann else 9)) ** 6)); b.ut = np.clip((F.YS - np.abs(gy)) / .5, 0, 1)
        if vann: m = s.stoff((.012, .10, .20), 0, .09); b.o = rutenett(s, b.X, b.Y, z, m, True); b.co = np.stack([gx, gy, np.full(gx.shape, z)], 2); b.z = z
        else: m, b.g = lys_attr(farge); b.o = rutenett(s, b.X, b.Y, z, m)
    def sett(b, fase, front=99, bak=-99, styrke=1.0, kant=.5):
        v = np.clip((front - b.r) / kant, 0, 1) * np.clip((b.r - bak) / kant, 0, 1); v = v * v * (3 - 2 * v); p = b.psi * np.exp(-1j * fase)
        if b.vann: b.co[..., 2] = b.z + .058 * np.clip(p.real, -1.5, 1.5) * v * styrke; b.o.data.vertices.foreach_set("co", b.co.astype(np.float32).ravel()); b.o.data.update(); return
        i = np.abs(p) ** 2; c = p.real / np.sqrt(i + 1e-6); b.o.hide_render = bool(styrke < .01); sett_attr(b.o, "u", (np.minimum(i, 1.6) ** .75 * (.30 + .70 * (.5 + .5 * c) ** 2) * v * b.inn * b.ut * .85 * styrke).ravel())
class Skjermlys:
    """Jevnt lys på skjermen, med styrke etter tallene langs y."""
    def __init__(k, s, farge):
        m, k.g = lys_attr(farge); n = len(F.Y); Z = (.18, .34, 2.36, 2.52); k.u = np.repeat(np.array((0, 1, 1, 0))[None], n, 0); o = k.o = s.flate([(XS - .05, y, z) for y in F.Y for z in Z], [(i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4) for i in range(n - 1) for j in range(3)], m); o.data.attributes.new("u", "FLOAT", "POINT"); o.visible_shadow = False
    def sett(k, I, u): k.o.hide_render = bool(u < .01); sett_attr(k.o, "u", (np.asarray(I)[:, None] * k.u * u).ravel())
class Treff:
    """Punktene på skjermen i ett eneste nett. Hvert punkt kommer til sin tid, lyser kraftig opp og blir så stående."""
    def __init__(p, s, y, z, tid, farge=EL, r=.024, hvile=1.0):
        p.t = np.asarray(tid, float); p.n = n = len(y); w = np.arange(6) * np.pi / 3; p.d = np.stack([np.zeros(6), np.cos(w), np.sin(w)], 1); p.c = np.stack([np.full(n, XS - .06), y, z], 1); p.r, p.h = r, hvile; m, _ = lys_attr(farge, 1.0, False)
        o = p.o = s.flate([(0, 0, 0)] * (6 * n), [tuple(range(6 * i, 6 * i + 6)) for i in range(n)], m); o.data.attributes.new("u", "FLOAT", "POINT"); o.visible_shadow = False; p.gl = [Glod(s, farge, 3) for _ in range(6)]
    def sett(p, t, u=1.0):
        a = t - p.t; paa = a >= 0; f = np.where(paa, 1 + 1.0 * np.exp(-6 * np.maximum(a, 0)), 0); co = p.c[:, None] + p.d[None] * (p.r * f * (u > .01))[:, None, None]; p.o.data.vertices.foreach_set("co", co.astype(np.float32).ravel()); sett_attr(p.o, "u", np.repeat(p.h * u * (1 + 2.2 * np.exp(-5 * np.maximum(a, 0))), 6)); tett = min(1, 5 / max(1, int((paa & (a < .5)).sum()))); ny = [k for k in np.nonzero(paa & (a < .6))[0][::-1][:6]]      # svakere skinn når treffene kommer tett, så bildet ikke flimrer
        for k, g in enumerate(p.gl): g.sett(p.c[ny[k]] - (.1, 0, 0), .34, .55 * u * tett * math.exp(-5 * a[ny[k]])) if k < len(ny) else g.sett((0, 0, -30), .1, 0)
        return int(paa.sum())
def rom(s, st=1.0, reol=True):
    """Mørk lab: bord, lys og noen skap med små lamper langt bak."""
    s.lampe((-6, -9, 9), (0, 0, 0), 950 * st, 5, (1, .95, .88)); s.lampe((3, 9, 8), (2, 0, 0), 620 * st, 6, (.62, .76, 1)); s.lampe((-10, 4, 7), (0, 0, 0), 330 * st, 5, (.8, .88, 1))
    s.boks((13.6, 10.4, .24), (.35, 0, -.12), s.stoff((.030, .038, .058), .3, .30), .06); s.boks((200, 200, .2), (0, 0, -2.4), s.stoff((.010, .013, .022), 0, .5), 0); r = np.random.default_rng(6); sk = s.stoff((.012, .016, .028), .3, .45); f = [s.lys_stoff(c, 1.2) for c in ((.05, .8, .5), (.2, .5, 1), (1, .5, .1))]
    for k, y in enumerate(np.arange(-17, 24, 3.3)) if reol else ():
        h = 5.2 + 1.6 * r.random(); s.boks((1.6, 2.7, h), (17, y, h / 2 - 2.3), sk, .05)
        for _ in range(11): s.boks((.02, .09, .05), (16.18, y + r.uniform(-1.1, 1.1), r.uniform(-.8, h - 2.8)), f[r.integers(3)], 0)
class Apparat:
    """Veggen, skjermen og elektronkanonen."""
    def __init__(q, s, kanon=True, bred=4.4, skjerm=True, kule=False):
        q.s = s; me, mo = s.stoff((.50, .54, .62), .75, .32), s.stoff((.035, .042, .062), .3, .4); d, a = F.D / 2, F.A / 2; b = lambda y0, y1, z0, z1: s.boks((.16, y1 - y0, z1 - z0), (0, (y0 + y1) / 2, (z0 + z1) / 2), me, 0)
        b(-bred, -d - a, 0, HV); b(-d + a, d - a, 0, HV); b(d + a, bred, 0, HV); kl = s.lys_stoff((.40, .60, 1.0), .55); [s.boks((.17, .022, HV), (0, sg * d + e * (a + .008), HV / 2), kl, 0) for sg in (-1, 1) for e in (-1, 1)]
        if skjerm: s.boks((.10, 2 * F.YS + .1, 2.52), (XS + .02, 0, 1.36), s.stoff((.010, .014, .024), 0, .38), 0); [s.boks((.20, 2 * F.YS + .4, .10), (XS + .03, 0, z), mo, .02) for z in (.08, 2.66)]; [s.boks((.20, .12, 2.68), (XS + .03, y, 1.37), mo, .02) for y in (-F.YS - .14, F.YS + .14)]
        q.gl = Glod(s, KU if kule else EL, 3); q.pa = Glod(s, EL, 2.2)
        if kanon:
            ko, st = s.stoff((.75, .33, .13), .95, .28), s.stoff((.60, .62, .67), .95, .25); s.dreid([(0, -1.9), (.44, -1.9), (.50, -1.82), (.50, -.62), (.44, -.52), (.26, -.40), (.26, -.06), (.20, 0), (.12, 0), (.10, -.30), (0, -.30)], st, 64, (XG, 0, .68), akse="x")
            for x in (-1.62, -1.30, -.98, -.72): s.dreid([(.50, -.055), (.56, -.045), (.56, .045), (.50, .055)], ko, 64, (XG + x, 0, .68), akse="x")
            for x in (-1.45, -.70): s.boks((.22, .62, .30), (XG + x, 0, .12), mo, .03)
            s.ror([(XG - 1.9, 0, .68), (XG - 2.3, 0, .66), (XG - 2.7, .3, .3), (XG - 3.0, .9, .05), (XG - 3.4, 1.8, .04)], .06, mo)
    def avfyr(q, i, t0=None, styrke=1.0, reise=.55):
        """Glimt i munningen og en utydelig sky som går fram til veggen. i er sekunder siden skuddet."""
        u = math.exp(-7 * i) if i >= 0 else 0; q.gl.sett((XG + .05, 0, .68), .55, .9 * u * styrke); v = klem(i / reise); w = min(1, 8 * max(i, 0)) * klem((reise + .12 - i) / .12) if i >= 0 else 0; q.pa.sett((XG + (-.35 - XG) * v, 0, .68), .30 + .40 * v, .55 * w * styrke)
def kam(s, o, t, *n):
    """Kamerabane: (tid, vinkel, høyde, avstand, x, z)."""
    az, el, av, x, z = bane(list(n), t); s.se(rundt(az, el, av, (x, 0, z)), (x, 0, z), 40)
REISE, FLUKT = .55, .30       # sekunder fra kanonen til veggen, og fra veggen til skjermen (i filmen)
def forste(q, tider, t):
    """Skyt slik at hvert av treffene i tider kommer etter REISE + FLUKT. Tett ildgivning gir et jevnt skinn i munningen."""
    k = int(np.searchsorted(tider, t - .001 - 0)); n = np.searchsorted(tider - REISE - FLUKT, t) - 1
    if n < 0: q.avfyr(-1); return
    rate = 1 / max(1e-3, tider[min(n + 1, len(tider) - 1)] - tider[max(n - 1, 0)]) * 2 if len(tider) > 2 else 1
    if rate < 3: q.avfyr(t - tider[n] + REISE + FLUKT)
    else: u = .72 + .03 * math.sin(9 * t); q.gl.sett((XG + .05, 0, .68), .42, .55 * u if t < tider[-1] - .8 else 0); q.pa.sett((0, 0, -30), .1, 0)
def skudd(o):
    """«apning», «ett», «mange», «alene» og «husk»: elektroner ett for ett, med punkter på skjermen."""
    n = o.navn(o.fra + .01); s = scene(20, (.0016, .0022, .0045), "None", .25); rom(s, .85); q = Apparat(s); y, z = F.trekk(F.moenster(), F.N), F.HOYDE(F.N)
    if n == "apning": y, z = F.trekk(F.moenster(), 1500, 12), F.HOYDE(1500, 13); T = o.fra + F.tidspunkt(1500, ((1.0, 1), (4.2, 7), (7.0, 120), (9.6, 1500)))
    elif n == "ett": y, z, T = y[:1], z[:1], np.array([o.fra + 2.9])
    elif n == "mange": T = o.fra + F.tidspunkt(F.N, F.MANGE); T[0] = o.fra - 5       # det første er det fra forrige scene
    elif n == "alene": T = np.concatenate([np.full(2600, o.fra - 5), o.fra + np.array([2.2, 5.0, 7.8, 10.6])]); y, z = y[:2604], z[:2604]
    else: T = np.full(F.N, o.fra - 5.0); T[-1] = o.fra + 2.4; y[-1], z[-1] = 1.16, 1.62
    tr = Treff(s, y, z, T, r=.030 if n in ("apning", "alene") else .024); hal = Glod(s, EL, 3)
    def sett(t):
        i = t - o.fra; tr.sett(t); forste(q, T[T > o.fra], t) if n != "mange" else forste(q, T, t); s.merker = {}; hal.sett((XS - .12, float(y[0]), float(z[0])), .22, .40 * mellom(t, T[0] + .1, T[0] + .5) * (1 - mellom(i, o.varighet - 1.6, o.varighet - .2)) if n == "ett" else 0)
        kam(s, o, t, *{"apning": [(o.fra, -160, 13, 12.0, -2.2, 1.0), (o.til, -134, 20, 20.5, .4, .95)], "ett": [(o.fra, -138, 20, 19.5, .6, .95), (o.til, -152, 17, 13.5, 3.7, 1.2)], "mange": [(o.fra, -152, 17, 13.5, 3.7, 1.2), (o.til, -168, 15, 11.6, 4.7, 1.3)], "alene": [(o.fra, -130, 19, 20.0, .1, .9), (o.til, -122, 17, 19.0, .2, .9)], "husk": [(o.fra, -170, 13, 11.6, 4.7, 1.3), (o.til, -140, 20, 20.4, .5, .95)]}[n])
        if n == "ett": s.merker = {"her": (XS - .1, float(y[0]) - .0, float(z[0]) + .36, mellom(t, T[0] + .5, T[0] + 1.1))}
        if n == "alene": s.merker = {"tomt": (-2.7, 0, .75, max(mellom(i, h + .3, h + .7) * (1 - mellom(i, h + 1.5, h + 1.85)) for h in (2.2, 5.0, 7.8)))}
    return s, sett
def kuler(o):
    """Små kuler flyr rett fram. De fleste treffer veggen og spretter tilbake."""
    s = scene(20, (.0016, .0022, .0045), "None", .25); rom(s, .95); q = Apparat(s, kule=True); n = 190; y, z = F.trekk_kuler(n), F.HOYDE(n, 21); r = np.random.default_rng(5); T = o.fra + np.sort(r.uniform(.6, o.varighet - .3, n)); tr = Treff(s, y, z, T, KU, .055, .8); V = 13.0; k = Kuler(s, 60, .075, s.stoff(KU, 0, .35, .35, KU), 16); mu = Vector((XG, 0, .68)); ut = [Vector((XS - .06, a, b)) for a, b in zip(y, z)]; m = 120; Tm = o.fra + np.sort(r.uniform(.3, o.varighet, m)); ym = np.where(r.random(m) < .5, r.uniform(-.48, .48, m), r.choice([-1, 1], m) * r.uniform(1.32, 1.9, m)); zm = r.uniform(.25, 1.2, m)
    def sett(t):
        tr.sett(t); j = 0; s.merker = {}
        for T0, p in zip(T, ut):
            f = t - T0; L = (p - mu).length / V
            if -L < f < 0 and j < 60: k.flytt(j, p.lerp(mu, -f / L)); j += 1
        for T0, a, b in zip(Tm, ym, zm):
            f = t - T0; p = Vector((-.12, a, b)); L = (p - mu).length / V
            if -L < f <= 0 and j < 60: k.flytt(j, p.lerp(mu, -f / L)); j += 1
            elif 0 < f < .8 and j < 60: h = b + .9 * f - 4.9 * f * f; k.flytt(j, (-.12 - 2.3 * f, a * (1 + .5 * f), h if h > .08 else .08), klem((.8 - f) / .25)); j += 1
        for i in range(j, 60): k.flytt(i, (0, 0, -30), 0)
        q.gl.sett((XG + .05, 0, .68), .34, .32 + .03 * math.sin(9 * t)); q.pa.sett((0, 0, -30), .1, 0); kam(s, o, t, (o.fra, -134, 20, 20.5, .4, .95), (o.til, -141, 22, 19.6, .8, .95))
    return s, sett
def vann(o):
    """Et kar med vann. En plate som svinger, lager rette bølger."""
    s = scene(24, (.0016, .0022, .0045), "None", .25); rom(s, 1.0); s.lampe((9, 0, 5.5), (0, 0, .4), 340, 7, (.55, .78, 1)); q = Apparat(s, kanon=False); b = Bolge(s, .52, vann=True, x0=-6.2); ly = Skjermlys(s, (.12, .50, 1.0)); mo = s.stoff((.05, .06, .09), .4, .35); pl = s.boks((.12, 8.5, .9), (-5.6, 0, .62), s.stoff((.60, .62, .67), .95, .25), .03); I = F.moenster(); q.gl.sett((0, 0, -30), .1, 0); q.pa.sett((0, 0, -30), .1, 0)
    for y in (-4.32, 4.32): g = s.boks((13.2, .06, .80), (.35, y, .40), glass(s, (.6, .8, 1), .10), 0); g.visible_shadow = False
    s.boks((.10, 8.7, .74), (-6.25, 0, .37), mo, .02); w = 2 * math.pi * 1.6 / F.LAM * .55
    def sett(t):
        i = t - o.fra; f = -5.6 + 1.9 * i; b.sett(w * t, front=f, kant=1.0); pl.location.x = -5.6 + .05 * math.sin(w * t); ly.sett(I, .75 * mellom(i, 6.2, 8.6)); u = mellom(i, 6.6, 7.4); s.merker = {"sterk": (XS - .1, 0, 2.95, u), "svak": (XS - .1, -1.85, 2.95, u)}; kam(s, o, t, (o.fra, -148, 26, 19.5, .4, .9), (o.fra + 4, -146, 29, 19.4, 1.8, 1.35), (o.til, -156, 28, 18.4, 2.8, 1.65))
    return s, sett
def sjanse(o):
    """Bølgen som gir sannsynligheten, og lyset på skjermen der den er sterk."""
    s = scene(20, (.0012, .0018, .0036), "None", .25); rom(s, .55); q = Apparat(s); b = Bolge(s); ly = Skjermlys(s, BO); I = F.moenster(); T = o.fra + 7.2 + np.sort(np.random.default_rng(3).uniform(0, 6.4, 90)); tr = Treff(s, F.trekk(I, 90, 31), F.HOYDE(90, 32), T, EL, .040, 1.0); w = 2 * math.pi * 1.5 / F.LAM * .55
    def sett(t):
        i = t - o.fra; b.sett(w * t, front=-5.4 + 2.6 * max(0, i - .5), kant=1.2, styrke=mellom(i, .3, 1.2)); ly.sett(I, .50 * mellom(i, 5.0, 7.0)); tr.sett(t); q.avfyr(-1); q.gl.sett((XG + .05, 0, .68), .40, .45); s.merker = {"stor sjanse": (XS - .1, 0, 2.95, mellom(i, 6.4, 7.2)), "nesten ingen": (XS - .1, -1.85, 2.95, mellom(i, 9.4, 10.2))}
        kam(s, o, t, (o.fra, -146, 24, 19.5, .6, .9), (o.fra + 5, -146, 30, 19.4, 2.0, 1.35), (o.til, -160, 26, 17.6, 3.1, 1.6))
    return s, sett
class Maaler:
    """En liten ramme rundt spalten med en lampe på toppen. Lampen lyser når elektronet blir funnet der."""
    def __init__(m, s, y):
        mo = s.stoff((.05, .06, .09), .5, .3); [s.boks((.16, .07, HV + .10), (.16, y + d, (HV + .10) / 2), mo, .015) for d in (-.36, .36)]; s.boks((.20, .84, .12), (.16, y, HV + .14), mo, .02); m.e = s.lys_stoff((1.0, .55, .05), .1); m.sted = Vector((.16, y, HV + .32)); s.kule(.11, m.sted, m.e, 28); m.g = Glod(s, (1.0, .50, .05), 3); m.a = Glod(s, (1.0, .50, .05), 2.5); m.y = y
    def sett(m, f): u = min(1, max(0, f) * 14) * math.exp(-7 * max(0, f - .12)) if f >= 0 else 0; emi(m.e)[1].default_value = .10 + 2.4 * u; m.g.sett(m.sted, .50, .8 * u); m.a.sett((.18, m.y, .68), .55, .55 * u)
def maaling(o):
    s = scene(20, (.0014, .0020, .0040), "None", .25); rom(s, .8); q = Apparat(s); m = [Maaler(s, -F.D / 2), Maaler(s, F.D / 2)]; g = Treff(s, F.trekk(F.moenster(), 2600), F.HOYDE(2600), np.full(2600, -9.0)); N = 1900; T = o.fra + F.tidspunkt(N, ((3.0, 1), (6.4, 6), (8.2, 120), (10.0, N))); tr = Treff(s, F.trekk(F.bredt(), N, 41), F.HOYDE(N, 42), T); vei = np.random.default_rng(17).integers(0, 2, N); vei[:4] = (1, 0, 0, 1); sl = [(T[k] - FLUKT, vei[k]) for k in range(6)]; sl += [(sl[-1][0] + .45 * (k + 1), int(v)) for k, v in enumerate(np.random.default_rng(23).integers(0, 2, 14))]      # i hurtigfilmen viser lampene bare hvert så mange elektron, så de ikke blinker for fort
    def sett(t):
        i = t - o.fra; g.sett(t, 1 - mellom(i, 1.0, 2.2)); tr.sett(t); forste(q, T, t); s.merker = {}
        na = [x for x in sl if x[0] <= t]
        for k, a in enumerate(m): a.sett(t - na[-1][0] if na and na[-1][1] == k else -1)
        kam(s, o, t, (o.fra, -140, 20, 15.0, 1.4, 1.05), (o.fra + 5.5, -146, 21, 15.5, 2.2, 1.15), (o.til, -164, 18, 14.4, 3.6, 1.25))
    return s, sett
def spor(o):
    """Nærbilde av den ene spalten: et luftmolekyl (N₂) blir dyttet når elektronet går forbi. Krakken bak er tom."""
    s = scene(24, (.0020, .0028, .0055), "None", .30); rom(s, .9, False); q = Apparat(s, kanon=False, bred=2.7); q.gl.sett((0, 0, -30), .1, 0); q.pa.sett((0, 0, -30), .1, 0); mo, tr = s.stoff((.06, .07, .10), .6, .3), s.stoff((.34, .17, .07), 0, .5); k0 = Vector((.9, 8.4, -2.3)); s.boks((1.25, .10, .62), k0 + Vector((.05, .78, 3.42)), tr, .04); [s.ror([k0 + Vector((x, .72, 2.3)), k0 + Vector((x, .80, 3.6))], .045, mo) for x in (-.42, .52)]; s.dreid([(0, 2.2), (.72, 2.2), (.78, 2.26), (.78, 2.36), (.70, 2.42), (0, 2.42)], tr, 64, k0); [s.ror([k0 + Vector((.5 * math.cos(a), .5 * math.sin(a), 2.2)), k0 + Vector((.95 * math.cos(a), .95 * math.sin(a), 0))], .05, mo) for a in (.6, 2.17, 3.74, 5.31)]; s.dreid([(.66, .88), (.70, .84), (.74, .88), (.70, .92), (.66, .88)], mo, 64, k0); l = s.lampe(k0 + Vector((-1, -2, 7)), k0 + Vector((0, 0, 2)), 260, 1.2, (1, .82, .6)); s.boks((30, .2, 9), (0, 13, 2), s.stoff((.028, .036, .058), 0, .7), 0)
    bl = s.stoff((.10, .32, .95), 0, .22, .16, (.06, .25, 1)); g = gruppe(s); [s.kule(.150, (d, 0, 0), bl, 48, g) for d in (-.105, .105)]; e = Glod(s, EL, 2.0); ke = s.kule(.045, (0, 0, 0), s.lys_stoff((.65, .88, 1), 2.4), 24); pu = Glod(s, (1, .55, .08), 3); T1 = 5.2; y0 = -F.D / 2; p0 = Vector((.62, y0 - .02, .62)); hv = s.lys_stoff((1, .55, .08), 1.0); pil = s.vektor(.018, hv)
    def sett(t):
        i = t - o.fra; f = i - T1; x = -3.6 + 3.4 * (i - T1 + 1.25); a = max(0, f); v = Vector((.16, -.24, .20)); p = p0 + Vector((.02 * math.sin(1.3 * i), .02 * math.sin(1.1 * i + 1), .025 * math.sin(.9 * i))) + v * (1.25 * (1 - math.exp(-a / 1.25))); g.location = p; g.rotation_euler = (.3 + .15 * i, .5 + .2 * i + 3.4 * a, .4 + .25 * i + 2.2 * a); vis = min(1, max(0, (x + 3.4) * 2)) * klem((5.6 - x) * 1.5); st = Vector((x, y0 + .14 + .10 * a, .80 + .06 * a)); e.sett(st, .24, .6 * vis); ke.location = st; ke.scale = [max(1e-3, vis)] * 3; ke.hide_render = bool(vis < .01); pu.sett(p, .55, .8 * math.exp(-3.5 * a) if f > 0 else 0); w = mellom(f, .5, 1.1); pil.sett(p + v.normalized() * .30, v.normalized() * .55 * w, 1 if w > .02 else 0)
        s.merker = {"luftmolekyl": (p.x, p.y, p.z + .36, mellom(i, .8, 1.6) * (1 - mellom(i, T1 - .3, T1))), "dyttet": (p.x + .35, p.y - .2, p.z + .72, mellom(f, .9, 1.5))}
        az, el, av = bane([(o.fra, -58, 11, 7.0), (o.til, -66, 10, 5.8)], t); m = Vector((.35, y0 + .1, .92)); s.se(rundt(az, el, av, m), m, 36)
    return s, sett
def lengde(o):
    """Spenningen går fra 100 V til 400 V. Bølgelengden blir halvparten, og da blir avstanden mellom stripene det også."""
    s = scene(20, (.0014, .0020, .0040), "None", .25); rom(s, .8); q = Apparat(s); ly = Skjermlys(s, EL); mo, me = s.stoff((.05, .06, .09), .5, .3), s.stoff((.62, .64, .70), .95, .25); g = gruppe(s, (-2.9, 3.1, 0)); g.rotation_euler = (0, 0, .70); s.boks((.9, 1.7, 1.05), (0, 0, .55), mo, .06, g); kn = gruppe(s, (-.47, 0, .56)); kn.parent = g; s.dreid([(0, -.16), (.30, -.16), (.33, -.12), (.33, 0), (0, 0)], me, 48, (0, 0, 0), kn, akse="x"); s.boks((.02, .05, .26), (-.17, 0, .17), s.lys_stoff((1, .35, .05), 1.4), 0, kn)
    [s.boks((.02, .03, .09), (-.46, .47 * math.sin(a), .56 + .47 * math.cos(a)), s.lys_stoff((.7, .78, .95), .8), 0, g) for a in np.linspace(-2.2, 2.2, 9)]; T1 = 6.2; s.ror([(-3.3, 3.4, .2), (-4.4, 3.2, .05), (-5.9, 2.2, .05), (-6.5, 1.0, .10), (-6.5, .40, .5)], .05, mo)
    def sett(t):
        i = t - o.fra; u = mellom(i, T1, T1 + 2.0); U = 100 + 300 * u; ly.sett(F.moenster(F.LAM * math.sqrt(100 / U)), .95); kn.rotation_euler = (1.5 - 3.0 * (.12 + .76 * u), 0, 0); q.avfyr(-1); q.gl.sett((XG + .05, 0, .68), .32 + .10 * u, .32 + .20 * u); s.merker = {}; kam(s, o, t, (o.fra, -138, 19, 19.5, .0, .95), (o.til, -148, 19, 18.0, 1.1, 1.0))
    return s, sett
def stor(o):
    """En klinkekule triller gjennom en av to porter i en vegg av byggeklosser."""
    s = scene(28, (.020, .019, .022), "None", .35); s.lampe((-4, -6, 7), (0, 0, 0), 780, 3, (1, .92, .80)); s.lampe((5, -4, 5), (0, 0, 0), 260, 5, (.65, .78, 1)); s.lampe((2, 8, 5), (0, 0, 0), 360, 5, (1, .86, .70)); s.boks((60, 60, .2), (0, 0, -.1), s.stoff((.115, .070, .042), 0, .30), 0); K = lambda f: s.stoff(f, 0, .42)
    for y, b, f in ((-2.35, 1.5, (.70, .07, .05)), (0, 1.0, (.80, .50, .05)), (2.35, 1.5, (.03, .30, .62))): s.boks((.8, b, 1.25), (0, y, .625), K(f), .05)
    s.boks((.8, 6.2, .5), (0, 0, 1.50), K((.05, .42, .28)), .05); s.boks((.7, 1.2, .5), (0, -1.6, 2.0), K((.80, .50, .05)), .05); s.boks((.7, 1.2, .5), (0, 1.6, 2.0), K((.70, .07, .05)), .05); R = .40; g = gruppe(s); m = s.stoff((.62, .84, .96), 0, .02, alfa=.30); prins(m)["Coat Weight"].default_value = 1; s.kule(R, (0, 0, 0), m, 64, g); c = [K((.02, .16, .55)), K((.80, .22, .03)), K((.02, .42, .34))]
    for k in range(3): a = np.linspace(-1.35, 1.35, 60); fi = 2.0944 * k + 1.1 * a; b = .30 * np.cos(a / 1.35 * math.pi / 2); pts = np.stack([R * np.cos(a) * np.cos(fi), R * np.cos(a) * np.sin(fi), R * np.sin(a)], 1) * .80; s.ror(pts, .085, c[k], radier=.15 + b / .30, forelder=g)
    y1 = -1.05
    def sett(t):
        i = t - o.fra; x = -4.4 + .52 * i; y = -1.75 + .70 * mellom(x, -4.4, -.8) if x < -.8 else y1; g.location = (x, y, R); g.rotation_mode = "XYZ"; g.rotation_euler = (.35, x / R, .1); s.merker = {}; az, el, av, mx = bane([(o.fra, -138, 14, 10.2, -1.5), (o.til, -122, 13, 11.2, .1)], t); s.se(rundt(az, el, av, (mx, -.3, 1.12)), (mx, -.3, 1.12), 40)
    return s, sett
OPPTAK = [("apning", "apning", skudd), ("kuler", "kuler", kuler), ("bolger", "bolger", vann), ("ett", "ett", skudd), ("mange", "mange", skudd), ("alene", "alene", skudd), ("sjanse", "sjanse", sjanse), ("maal", "maal", maaling), ("spor", "spor", spor), ("lengde", "lengde", lengde), ("stor", "stor", stor), ("husk", "husk", skudd)]
