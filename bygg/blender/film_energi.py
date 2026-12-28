"""Scenene til «Hvor ble energien av?». Rendres av film_motor.py. Vogna følger energi_fysikk.py, og stolpene i figuren bruker de samme tallene.
Blå pil er fart. Den stiplede linja er høyden vogna kan nå med den mekaniske energien den har igjen."""
from f3_felles import *
from film_utover import slette, traer
from energi_fysikk import Tur, bane as dalbane, FRI, MED, HB, H0
import film_energi_tid as ET
VG = (.90, .30, .03)
def park(s, lys=1.0, tre=True):
    """Bakke, trær og kveldslys rundt banen."""
    slette(s, 0, (.012, .026, .024)); s.stjerner(700, 300, str_=.7); s.lampe((-16, -22, 26), (0, 0, 2), 15000 * lys, 10, (1, .90, .78)); s.lampe((22, -8, 16), (0, 0, 3), 6500 * lys, 12, (.55, .72, 1)); s.lampe((0, 22, 14), (0, 0, 3), 5200 * lys, 10, (.7, .82, 1)); matt(s)
    if tre: traer(s, [(-19, 9), (-15, 12), (-11, 8), (-6, 11), (-2, 9), (3, 12), (6, 9), (10, 11), (15, 9), (19, 12), (23, 8), (-23, 11), (-8, 15), (12, 16), (0, 17), (-17, 17), (20, 18)], 8)
def skinnegang(s, topp2=8.6, **k): x, z = dalbane(topp2); return Skinner(s, np.stack([x, 0 * x, z], 1), stolper=list(np.arange(-13, 13.1, 2.6)), svill=.7, **k)
def folk(s, v):
    p = Person(s, genser=(.05, .50, .43), hudf="c", frisyre=1, haar=(.16, .06, .02)); p.g.parent = v.g; p.g.location = (-.30, 0, .86); p.g.rotation_euler = (0, 0, math.pi / 2); p.g.scale = (.88,) * 3
    def se(smil=1.0, aapen=0.0, svev=0.0, opp=0.0): h = [V(a).lerp(V(b), opp) for a, b in (((-.20, -.60, .10), (-.36, -.20, .98)), ((.20, -.60, .10), (.36, -.20, .98)))]; p.still(hender=h, frem=((0, -.8 + .6 * opp, -.3 + 1.2 * opp),) * 2, bak=((0, -.3, 1), (0, -.3, 1)) if opp < .5 else ((-.3, 1, 0), (.3, 1, 0)), fotter=((-.12, -.62, -.42), (.12, -.62, -.42)), knaer=((0, -.3, 1), (0, -.3, 1)), smil=smil, aapen=aapen, svev=svev, krum=.7 - .4 * opp)
    se(); return se
class Linje:
    """Stiplet, lysende linje som kan flyttes opp og ned."""
    def __init__(l, s, a, b, farge, styrke=.8, r=.035, n=34): l.g = gruppe(s); l.m = s.lys_stoff(farge, styrke); l.o = stiplet(s, (a, .9, 0), (b, .9, 0), r, l.m, n); [setattr(q, "parent", l.g) for q in l.o]; [setattr(q, "visible_shadow", False) for q in l.o]
    def sett(l, z, u=1.0): l.g.location.z = z; [setattr(q, "hide_render", bool(k / len(l.o) >= u)) for k, q in enumerate(l.o)]
def kjoring(o):
    """Vogna i dalen: åpningen, turen ned, uten friksjon, med friksjon."""
    n = o.navn(o.fra + .01); s = scene(24, (.012, .020, .042), "None", .45); park(s); sk = skinnegang(s); v = Vogn(s, VG); se = folk(s, v); med = n in ("apning", "friksjon"); T = Tur(**(MED if med else FRI)); gul = (1, .62, .14); li, spok = Linje(s, -11.6, 11.6, gul), Linje(s, -11.6, 11.6, (.35, .42, .55), .35, .022); p1 = lyspil(s, BLAAP, .085)
    tid = lambda t: ET.apning(t - o.fra) if n == "apning" else ET.med(t - o.fra) if n == "friksjon" else ET.fri(t - o.fra, o.S["ned"]["varighet"])
    def sett(t):
        i = t - o.fra; a = tid(t); d, x, z, f, Q = T.naa(a); ep, ek, q = T.energi(a); v.sett(*sk.sted(d), d); s.merker = {}; fart = abs(f) / 11.0; se(1, 1 if fart > .75 and not med else 0, min(1, fart), mellom(fart, .55, .9) if n == "ned" else 0); st = n in ("ned", "sum") and t < o.S["sum"]["fra"] if n == "ned" else False
        p, tt, nn = sk.sted(d); m = V([float(k) for k in p + nn * 1.0]) + V((0, -1.0, 0)); g = mellom(i, 2.6, 3.4) if st else 0; p1.sett(m, V([float(k) for k in tt]) * (.26 * f * g)); s.merker["v"] = (*(m + V([float(k) for k in tt]) * (.26 * f + .75)), g * mellom(f, 1.5, 3))
        if n == "ned": u = mellom(t, o.S["sum"]["fra"] + .4, o.S["sum"]["fra"] + 1.8); li.sett(H0, u); spok.sett(H0, 0); s.merker["8,0 m"] = (12.9, .9, H0, u); az, el, av, mz = bane([(o.fra, -100, 6, 25, 5.0), (o.S["sum"]["fra"], -90, 4, 32, 4.7), (o.til, -88, 4, 33, 4.7)], t); mx = bane([(o.fra, -4.5), (o.S["sum"]["fra"], 0), (o.til, 0)], t)[0]
        elif n == "friksjon": li.sett(HB + (1 - q) * (H0 - HB), mellom(i, .2, 1.2)); spok.sett(H0, 1); az, el, av, mz = bane([(o.fra, -90, 4, 33, 4.7), (o.til, -94, 6, 31, 4.2)], t); mx = 0
        else: li.sett(H0, 0); spok.sett(H0, 0); az, el, av, mz, mx = bane([(o.fra, -112, 7, 29, 4.6, -1), (o.fra + 5, -96, 6, 28, 4.2, 0), (o.til, -88, 6, 17, 2.4, 0)], t)
        s.se(rundt(az, el, av, (mx, 0, mz)), (mx, 0, mz), 40)
    return s, sett
def topp(o):
    s = scene(24, (.012, .020, .042), "None", .45); park(s); sk = skinnegang(s, 11.0); v = Vogn(s, VG); se = folk(s, v); T = Tur(topp2=11.0); li = Linje(s, -11.6, 11.6, (1, .62, .14))
    def sett(t):
        i = t - o.fra; a = ET.topp(i, T); d, x, z, f, Q = T.naa(a); v.sett(*sk.sted(d), d); se(1 if i < 4.6 else .2, 0, min(1, abs(f) / 11)); li.sett(H0, 1); s.merker = {"8,0 m": (-12.9, .9, H0, 1), "11,0 m": (15.4, 0, 11.0, mellom(i, 2.6, 3.4))}
        az, el, av, mx = bane([(o.fra, -92, 4, 36, .6), (o.til, -86, 5, 34, 1.4)], t); s.se(rundt(az, el, av, (mx, 0, 5.6)), (mx, 0, 5.6), 40)
    return s, sett
VARME = ((0, (.010, .004, .045)), (.25, (.10, .008, .16)), (.5, (.50, .03, .12)), (.75, (1.0, .24, .02)), (1, (1, .86, .35)))
def varmestoff(grunn):
    """Farger som i et varmekamera. inn er et tall fra 0 (kaldt) til 1 (varmt), og kantene er litt mørkere så formen synes."""
    m, l = nytt_stoff("varme"); lw = node(m, "ShaderNodeLayerWeight", Blend=.35); s_ = matte(m, "ADD", grunn, 0.0); f = matte(m, "MULTIPLY_ADD", lw.outputs["Facing"], -.16, .06); tot = matte(m, "ADD", s_.outputs[0], f.outputs[0]); r = rampe(m, *VARME); l.new(tot.outputs[0], r.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=.95); l.new(r.outputs[0], e.inputs[0]); u = node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], u.inputs[0]); return m, s_
def varme(o):
    """Ett hjul på skinna, sett med varmekamera. Sporet bak hjulet er varmt og kjølner sakte."""
    s = scene(24, (.004, .002, .018), "None", .1); R = 1.0
    m, l = nytt_stoff("skinne"); tc = node(m, "ShaderNodeTexCoord"); sp = node(m, "ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sp.inputs[0]); hx = matte(m, "SUBTRACT", sp.outputs[0], 0.0); bak = matte(m, "MULTIPLY", hx.outputs[0], .16); eks = matte(m, "EXPONENT", matte(m, "MINIMUM", bak.outputs[0], 0.0).outputs[0]); foran = matte(m, "EXPONENT", matte(m, "MULTIPLY", matte(m, "MAXIMUM", hx.outputs[0], 0.0).outputs[0], -9.0).outputs[0]); dy = matte(m, "EXPONENT", matte(m, "MULTIPLY", sp.outputs[2], 3.4).outputs[0]); sty = matte(m, "MULTIPLY", matte(m, "MULTIPLY", eks.outputs[0], foran.outputs[0]).outputs[0], dy.outputs[0]); kt = matte(m, "MULTIPLY_ADD", sty.outputs[0], .60, .15); lw = node(m, "ShaderNodeLayerWeight", Blend=.35); tot = matte(m, "ADD", kt.outputs[0], matte(m, "MULTIPLY_ADD", lw.outputs["Facing"], -.14, .05).outputs[0]); r = rampe(m, *VARME); l.new(tot.outputs[0], r.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=.95); l.new(r.outputs[0], e.inputs[0]); u = node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], u.inputs[0])
    s.flate([(x, y, z) for x in (-30, 30) for y, z in ((-.22, 0), (.22, 0), (.22, -.22), (.06, -.30), (.06, -.62), (.40, -.72), (.40, -.80), (-.40, -.80), (-.40, -.72), (-.06, -.62), (-.06, -.30), (-.22, -.22))], [(k, (k + 1) % 12, (k + 1) % 12 + 12, k + 12) for k in range(12)], m)
    mk, _ = varmestoff(.13); ms, gs = varmestoff(.13); [s.boks((.55, 3.2, .3), (x, 0, -.96), mk, .03) for x in np.arange(-20, 21, 1.7)]
    # hjulet: varmt i rullebanen, kaldere mot navet
    h, l = nytt_stoff("hjul"); tc = node(h, "ShaderNodeTexCoord"); sp = node(h, "ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sp.inputs[0]); rr = matte(h, "SQRT", matte(h, "ADD", matte(h, "MULTIPLY", sp.outputs[0], sp.outputs[0]).outputs[0], matte(h, "MULTIPLY", sp.outputs[1], sp.outputs[1]).outputs[0]).outputs[0]); hv = matte(h, "MULTIPLY", matte(h, "POWER", rr.outputs[0], 5.0).outputs[0], .3); tot = matte(h, "ADD", hv.outputs[0], .14); lw = node(h, "ShaderNodeLayerWeight", Blend=.35); tot = matte(h, "ADD", tot.outputs[0], matte(h, "MULTIPLY_ADD", lw.outputs["Facing"], -.16, .05).outputs[0]); rp = rampe(h, *VARME); l.new(tot.outputs[0], rp.inputs[0]); e = node(h, "ShaderNodeEmission", Strength=.95); l.new(rp.outputs[0], e.inputs[0]); u = node(h, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], u.inputs[0])
    hj = []
    for x0 in (0, -5.4):
        g = gruppe(s); d = s.dreid([(0, -.14), (.22, -.14), (.24, -.08), (.70, -.06), (.76, -.17), (R, -.17), (R, .17), (R + .13, .19), (R + .13, .27), (.76, .27), (.70, .06), (.24, .08), (.22, .14), (0, .14)][::-1], h, 96, forelder=g); d.rotation_euler = (math.pi / 2, 0, 0); [setattr(s.boks((.13, .16, .50), (.47 * math.cos(w), 0, .47 * math.sin(w)), mk, .03, g), "rotation_euler", (0, math.pi / 2 - w, 0)) for w in np.arange(5) * 2 * math.pi / 5]; hj.append((g, x0))
    ra = s.boks((6.6, .30, .34), (0, 0, 0), mk, .06); gl = Glod(s, (1, .45, .10), 3)
    def sett(t):
        i = t - o.fra; x = -5.2 + .95 * i; hx.inputs[1].default_value = x; w = mellom(i, .5, 5.5); hv.inputs[1].default_value = .20 + .38 * w; sty.inputs[1].default_value = 0; kt.inputs[1].default_value = .42 + .16 * w
        for g, x0 in hj: g.location = (x + x0, 0, R); g.rotation_euler = (0, (x + x0) / R, 0)
        ra.location = (x - 2.7, .62, 1.05); gl.sett((x, -.3, .02), .55, 0); s.merker = {"varmest her": (x + 1.35, 0, .30, puls(i, 2.6, o.til - o.fra - .3))}
        az, el, av, mx = bane([(o.fra, -66, 13, 8.2, -2.6), (o.til, -82, 9, 6.8, .9)], t); s.se(rundt(az, el, av, (mx, 0, .55)), (mx, 0, .55), 40)
    return s, sett
def atomer(o):
    """Et gitter av atomer. Vibrasjonene er regnet som tre sinusledd per atom, så ingen av dem går i takt."""
    n = o.navn(o.fra + .01); s = scene(24, (.006, .010, .022), "None", .3); s.lampe((-6, -8, 7), (0, 0, 0), 900, 4, (1, .94, .86)); s.lampe((7, -4, 3), (0, 0, 0), 480, 5, (.55, .72, 1)); s.lampe((0, 5, 6), (0, 0, 0), 420, 5, (.8, .88, 1)); NX, NY, NZ = 15, 3, 5; A = .62
    P0 = np.array([((i - (NX - 1) / 2) * A, j * A, -k * A) for i in range(NX) for j in range(NY) for k in range(NZ)]); N = len(P0); m = s.stoff((.30, .42, .62), .35, .28, .0); b = prins(m); inf = m.node_tree.nodes.new("ShaderNodeObjectInfo"); rm = rampe(m, (0, (.16, .30, .62)), (.5, (.85, .24, .06)), (1, (1.0, .62, .12))); m.node_tree.links.new(inf.outputs["Color"], rm.inputs[0]); m.node_tree.links.new(rm.outputs[0], b["Base Color"]); m.node_tree.links.new(rm.outputs[0], b["Emission Color"]); b["Emission Strength"].default_value = .12
    ku = Kuler(s, N, .215, m, 22); rn = np.random.default_rng(5); W, F = rn.uniform(5, 9, (N, 3, 3)), rn.uniform(0, 6.283, (N, 3, 3)); R = 5.0; h = s.dreid([(0, -2), (R, -2), (R, 2), (0, 2)], s.stoff((.30, .33, .40), .9, .32), 220); h.rotation_euler = (math.pi / 2, 0, 0); hj = n == "atomer"; h.hide_render = not hj
    bind = s.stoff((.10, .14, .22), .3, .5); pil = [lyspil(s, BLAAP, .030) for _ in range(NX * NZ)] if not hj else []; rt = rn.normal(size=(N, 3)); rt[:, 1] *= .35; rt /= np.linalg.norm(rt, axis=1)[:, None]
    def sett(t):
        i = t - o.fra; s.merker = {}; sam = 0
        if hj: x = -9 + 1.75 * max(0, i - 1.0); h.location = (x, A, R + .24); u = 1 / (1 + np.exp(-(x - P0[:, 0]) * 1.6)); amp = .035 + .055 * u * np.exp(P0[:, 2] * .20) + .05 * np.exp(-((x - P0[:, 0]) / 1.2) ** 2) * np.exp(P0[:, 2] * .5); farge = .10 + .50 * u * np.exp(P0[:, 2] * .22) + .4 * np.exp(-((x - P0[:, 0]) / 1.2) ** 2) * np.exp(P0[:, 2] * .5)
        else: amp = np.full(N, .085); farge = np.full(N, .52); sam = mellom(i, 5.6, 6.6) * (1 - mellom(i, 10.0, 10.7))
        q = np.sin(W * 1.0 * i + F).sum(2) / 1.7 * amp[:, None]; q = q * (1 - .85 * sam); fr = .30 * sam * np.sin(min(1, max(0, (i - 6.0) / 4)) * math.pi); pos = P0 + q + np.array([1, 0, .22]) * fr
        for k in range(N): ku.flytt(k, pos[k]); c = float(min(1, farge[k])); ku.o[k].color = (c, c, c, 1)
        if not hj:
            v = np.cos(W * 1.0 * i + F).sum(2); v[:, 1] *= .2; g = mellom(i, .8, 1.8); j = 0
            for k in range(N):
                if P0[k, 1] == 0: d = v[k] * .22 * (1 - sam) + np.array([.62, 0, .14]) * sam; L = np.linalg.norm(d); d = d * min(1, .60 / max(L, 1e-6)); pil[j].sett(V(pos[k]) + V((0, -.26, 0)), V([float(c) for c in d]) * g); j += 1
            s.merker = {"tenkt": (0, 0, .75, sam)}; az, el, av, z = bane([(o.fra, -96, 8, 9.2, -1.05), (o.til, -84, 6, 9.8, -1.0)], t)
        else: az, el, av, z = bane([(o.fra, -82, 9, 8.2, -.35), (o.til, -96, 4, 9.2, -.25)], t)
        s.se(rundt(az, el, av, (0, .3, z)), (0, .3, z), 40)
    return s, sett
def tall(o):
    """Vogna bak, og et glass med en halv liter vann og et termometer foran."""
    s = scene(24, (.008, .012, .022), "None", .3); studio(s, 2.0, 0, (.022, .032, .055), .4); matt(s); s.lampe((-3, -7, 3), (-1.4, -4, 1), 160, 2, (1, .95, .88)); v = Vogn(s, VG); v.sett(np.array([1.65, 0, .10]), np.array([1.0, 0, 0]), np.array([0, 0, 1.0])); v.g.rotation_quaternion = V((1, 0, 0)).rotation_difference(V((.93, -.36, 0))); me = s.stoff((.62, .65, .7), .95, .2); mo = s.stoff((.05, .06, .09), .2, .4)
    G = V((-1.35, -3.6, 0)); s.dreid([(0, 0), (.62, 0), (.64, .03), (.62, .06), (.10, .09), (.07, .16), (.07, .80), (.12, .86), (.66, .88), (.68, .91), (.66, .94), (0, .94)], mo, 72, G); B = G + V((0, 0, .945)); r, H = .235, .72      # større enn i virkeligheten, så vannet synes
    vg = s.dreid([(0, .02), (r - .02, .02), (r - .02, .54), (0, .54)], s.stoff((.06, .36, .90), 0, .06, .22, (.05, .36, .95), .62), 64, B); vg.visible_shadow = False; gl = s.dreid([(0, 0), (r, 0), (r + .008, H), (r - .012, H), (r - .018, .02), (0, .02)], glass(s, (.8, .9, 1), .16, .03), 72, B); gl.visible_shadow = False; ring(s, r - .001, .009, s.stoff((.75, .88, 1), .1, .1), B + V((0, 0, H)), (0, 0, 1), None, 64)
    tx = B + V((.09, -.05, 0)); hv = s.stoff((.88, .9, .93), 0, .4); s.ror([tx + V((0, 0, .06)), tx + V((.13, 0, 1.12))], .030, glass(s, (.9, .95, 1), .28)); bak = s.ror([tx + V((0, .012, .06)), tx + V((.13, .012, 1.12))], .020, hv); ro = s.lys_stoff((1, .10, .03), 1.0); s.kule(.046, tx + V((0, -.01, .06)), ro, 24); sp = s.strek(2, .012, ro)
    [s.ror([tx + V((.13 * z - .032, -.03, .06 + 1.06 * z)), tx + V((.13 * z - .006, -.03, .06 + 1.06 * z))], .003, mo) for z in np.arange(.3, .96, .08)]; gd = Glod(s, (1, .35, .08), 5)
    def sett(t):
        i = t - o.fra; u = mellom(i, 8.6, 12.6); a, b = V((0, -.022, .06)), V((.13, -.022, 1.12)); z = .30 + .012 * 30 * u; sp.sett([tx + a, tx + a.lerp(b, z)]); prins(vg.data.materials[0])["Emission Color"].default_value = (.10 + .55 * u, .45 - .15 * u, .95 - .65 * u, 1); prins(vg.data.materials[0])["Base Color"].default_value = (.12 + .5 * u, .45 - .15 * u, .85 - .5 * u, 1)
        gd.sett((1.6, 0, .7), 1.7, .10 * puls(i, 5.2, 9.4)); s.merker = {"500 kg": (1.9, -.4, 1.75, mellom(i, .8, 1.6)), "0,5 L vann": (*(B + V((0, 0, -.22))), mellom(i, 8.2, 9.0)), "temp": (*(tx + V((.42, 0, .98))), mellom(i, 8.4, 9.0))}
        az, el, av, mx = bane([(o.fra, -84, 8, 8.4, .7), (o.fra + 7.4, -88, 7, 7.8, .5), (o.fra + 9.4, -92, 5, 5.4, -.45), (o.til, -94, 5, 5.0, -.55)], t); z = 1.12 + .22 * mellom(i, 7.4, 9.4); s.se(rundt(az, el, av, (mx, -1.6, z)), (mx, -1.6, z), 40)
    return s, sett
def kvalitet(o):
    """260 lys er energien. De forlater vogna i takt med at mekanisk energi går over til indre energi, og sprer seg som i en tilfeldig vandring."""
    s = scene(24, (.006, .010, .022), "None", .35); park(s, .30); sk = skinnegang(s); v = Vogn(s, VG); folk(s, v); T = Tur(**MED); N = 260; ku = Kuler(s, N, .070, s.lys_stoff((1, .50, .10), 2.4), 10); ku.skygge(False); rn = np.random.default_rng(9); G = rn.normal(size=(N, 3)); G[:, 2] = np.abs(G[:, 2]) * .8; fri = np.sort(rn.uniform(0, 1, N)); q = T.u[:, 5] / T.E0; ti = np.array([T.u[min(np.searchsorted(q, f), len(q) - 1), 0] for f in fri]); st = np.array([[np.interp(a, T.u[:, 0], T.u[:, 2]), 0, np.interp(a, T.u[:, 0], T.u[:, 3])] for a in ti]); inne = rn.normal(size=(N, 3)) * (.75, .32, .26); gl = Glod(s, (1, .45, .10), 5); F = rn.uniform(0, 6.28, (N, 3)); li = bpy.data.lights.new("p", "POINT"); li.color = (1, .55, .2); li.shadow_soft_size = .5; lo = s.nytt("p", li)
    def sett(t):
        i = t - o.fra; a = ET.kval(i); d, x, z, f, _ = T.naa(a); p, tt, nn = sk.sted(d); v.sett(p, tt, nn, d); c = V([float(k) for k in p + nn * .9]); y = np.cross(nn, tt); igjen = float(np.mean(ti > a)); s.merker = {}
        for k in range(N):
            if ti[k] > a: e = inne[k]; ku.flytt(k, [float(w) for w in p + nn * (.95 + e[2]) + tt * e[0] + y * e[1]], 1.0)
            else: u = a - ti[k]; r = .16 * math.sqrt(u) * 1.25; w = st[k] + G[k] * r + .10 * np.sin(1.1 * i + F[k]); w[2] = max(w[2], .10); ku.flytt(k, w, .72)
        gl.sett(c, 2.3, .26 * igjen); lo.location = c + V((0, -1.2, .4)); li.energy = 500 * igjen; az, el, av, mz = bane([(o.fra, -104, 7, 25, 5.0), (o.til, -88, 5, 31, 4.4)], t); mx = bane([(o.fra, -4), (o.fra + 5, 0), (o.til, 0)], t)[0]; s.se(rundt(az, el, av, (mx, 0, mz)), (mx, 0, mz), 40)
    return s, sett
def husk(o):
    s = scene(24, (.030, .022, .034), "None", .4); slette(s, 0, (.018, .026, .022)); s.stjerner(500, 300, str_=.6); traer(s, [(-19, 9), (-15, 12), (-11, 8), (-6, 11), (-2, 9), (3, 12), (6, 9), (10, 11), (15, 9), (19, 12), (23, 8), (-23, 11), (28, 10), (-8, 15), (12, 16), (0, 17), (26, 16)], 8); s.lampe((30, 12, 9), (0, 0, 3), 2.6, .03, (1, .50, .22), True); s.lampe((-20, -20, 18), (0, 0, 3), 1.7, .4, (.62, .72, 1), True); sk = skinnegang(s); v = Vogn(s, VG); se = folk(s, v); T = Tur(**FRI)
    def sett(t):
        i = t - o.fra; a = 1.0 + i * .50; d, x, z, f, _ = T.naa(a); v.sett(*sk.sted(d), d); se(1, min(1, abs(f) / 13) if abs(f) > 9 else 0, min(1, abs(f) / 11), mellom(abs(f), 5, 9)); s.merker = {}
        c = V(bane([(o.fra, 4.2, -9.0, 1.6), (o.til, 7.5, -13.0, 2.6)], t)); m = V((x * .80, 0, z * .82 + 1.0)); s.se(c, m, 36)
    return s, sett
OPPTAK = [("apning", "apning", kjoring), ("ned", "sum", kjoring), ("topp", "topp", topp), ("friksjon", "friksjon", kjoring), ("varme", "varme", varme), ("atomer", "atomer", atomer), ("tall", "tall", tall), ("tilbake", "tilbake", atomer), ("kvalitet", "kvalitet", kvalitet), ("husk", "husk", husk)]
