"""Gjenstander som filmene i manus_f3.py og klippene deler: åpen bil, skinnebane, vogn, klokke, rom, og piler med navn."""
from f1_felles import *
from film_motkraft import jordklode, satellitt, uten, ORAP, BLAAP
from figurer import Person, Kropp, haand, stoff_toy, hud, HUD, ring
V = Vector
HVITP = (.80, .84, .92)
def lyspil(s, farge, r=.045): p = s.vektor(r, s.lys_stoff(farge, .95)); uten(p); return p
def loft(s, snitt, mat, forelder=None, glatt=2):
    """Flate gjennom like lange tverrsnitt [[(x, y, z), …], …]."""
    n = len(snitt[0]); p = [q for r in snitt for q in r]; f = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(snitt) - 1) for i in range(n - 1)]; o = s.flate(p, f, mat, True, forelder)
    if glatt: m = o.modifiers.new("glatt", "SUBSURF"); m.levels = m.render_levels = glatt
    return o
class Bil:
    """Åpen bil. x er framover og y til venstre, 1 enhet er 1 meter. kjor(vei) dreier hjulene, sving(v) dreier forhjulene."""
    def __init__(b, s, seter=True, farge=(.62, .035, .02)):
        g = b.g = gruppe(s); b.s = s; la = s.stoff(farge, .25, .24); prins(la)["Coat Weight"].default_value = .8; prins(la)["Coat Roughness"].default_value = .04; mo, gu, fe, inn = s.stoff((.02, .022, .028), .1, .5), s.stoff((.016, .017, .02), 0, .7), s.stoff((.66, .69, .74), .95, .2), s.stoff((.10, .105, .12), 0, .6); kr = s.stoff((.7, .72, .76), .95, .15)
        def sn(x, w, zb, zs, zt, aapen=False, gz=.34):      # halvt tverrsnitt, speilet
            h = [(w * .80, zb), (w * .97, zb + .05), (w, zb + .20), (w * .985, zs - .10), (w * .93, zs)] + ([(w * .84, zs - .01), (w * .815, gz + .03), (w * .78, gz), (0, gz)] if aapen else [(w * .80, zs + (zt - zs) * .55), (w * .60, zt - .01), (w * .30, zt), (0, zt)]); return [(x, -y, z) for y, z in h] + [(x, y, z) for y, z in h[::-1][1:]]
        A = lambda x, w: sn(x, w, .20, .80, .8, True)
        loft(s, [sn(2.12, .52, .34, .52, .53), sn(2.08, .70, .28, .56, .58), sn(1.95, .80, .23, .62, .65), sn(1.6, .88, .21, .69, .74), sn(1.0, .90, .20, .76, .84), sn(.78, .90, .20, .79, .88), sn(.74, .90, .20, .80, .88), A(.72, .90), A(.68, .90), A(0, .90), A(-.6, .90), A(-1.12, .90), A(-1.16, .90), sn(-1.18, .90, .20, .81, .87), sn(-1.24, .90, .20, .81, .87), sn(-1.7, .86, .24, .79, .83), sn(-1.98, .76, .30, .74, .77), sn(-2.08, .60, .36, .66, .68)], la, g)
        s.boks((3.7, 1.55, .12), (0, 0, .22), mo, .04, g); b.gulv = s.boks((1.80, 1.44, .02), (-.22, 0, .352), inn if seter else s.stoff((.42, .45, .52), .1, .22), .005, g)
        for x, y in ((2.03, -.52), (2.03, .52)): s.boks((.10, .26, .10), (x - .02, y, .56), s.lys_stoff((1, .95, .82), 1.6), .04, g)
        for y in (-.55, .55): s.boks((.05, .26, .08), (-2.03, y, .66), s.lys_stoff((1, .04, .02), 1.1), .02, g)
        s.boks((.06, .72, .14), (2.10, 0, .42), mo, .02, g); s.boks((.12, 1.42, .30), (-2.0, 0, .54), la, .05, g); s.boks((.06, 1.20, .12), (-2.05, 0, .42), mo, .02, g); s.boks((.03, .46, .10), (-2.075, 0, .56), s.stoff((.8, .8, .78), 0, .5), .01, g)
        fr = [(.70, -.76, .84), (.42, -.68, 1.28), (.42, .68, 1.28), (.70, .76, .84)]; fb = Bane(fr, .10, False); s.ror(fb.del_(0, fb.L, 60), .022, kr, forelder=g); gl = s.flate(fr, [(0, 1, 2, 3)], glass(s, alfa=.10), forelder=g); gl.visible_shadow = False
        for y in (-.955, .955): s.boks((.10, .14, .10), (.48, y, .92), la, .03, g)
        for y in (-.90, .90): s.boks((.16, .03, .03), (-.30, y * 1.005, .68), kr, .01, g)
        b.hj = []; b.for_ = []
        for x in (1.32, -1.32):
            for y in (-1, 1):
                s.dreid([(0, -.012), (.405, -.012), (.405, .012), (0, .012)], mo, 48, (x, y * .885, .335), g).rotation_euler = (math.pi / 2, 0, 0); st = gruppe(s, (x, y * .80, .33)); st.parent = g; h = gruppe(s); h.parent = st; s.dreid([(.20, -.10), (.30, -.115), (.33, -.08), (.33, .08), (.30, .115), (.20, .10)], gu, 56, forelder=h).rotation_euler = (math.pi / 2, 0, 0); s.dreid([(0, -.07), (.215, -.10), (.215, .10), (0, .07)], mo, 40, forelder=h).rotation_euler = (math.pi / 2, 0, 0)
                for k in range(5): w = 2 * math.pi * k / 5; e = s.boks((.20, .03, .055), (.115 * math.cos(w), y * .10, .115 * math.sin(w)), fe, .01, h); e.rotation_euler = (0, -w, 0)
                q = s.ror([(.215 * math.cos(a), y * .105, .215 * math.sin(a)) for a in np.linspace(0, 6.283, 40, endpoint=False)], .016, fe, True, forelder=h); b.hj.append(h); x > 0 and b.for_.append(st)
        b.ratt = None
        if seter:
            se = stoff_toy(s, (.50, .33, .20), .6, .12, 14)
            for y in (-.38, .38): s.boks((.50, .50, .16), (-.36, y, .44), se, .06, g); q = s.boks((.14, .50, .62), (-.70, y, .76), se, .06, g); q.rotation_euler = (0, -.22, 0); q = s.boks((.10, .26, .16), (-.80, y, 1.14), se, .05, g); q.rotation_euler = (0, -.22, 0)
            s.boks((.22, 1.44, .22), (.60, 0, .76), mo, .06, g); r = b.ratt = ring(s, .17, .017, mo, (.36, .38, .82), (-1, 0, .45), g, 40)
    def kjor(b, vei): [setattr(h, "rotation_euler", (0, vei / .33, 0)) for h in b.hj]
    def sving(b, v): [setattr(h, "rotation_euler", (0, 0, v)) for h in b.for_]
    def folk(b, passasjer=True):
        """Fører til venstre og passasjer til høyre. len(v) lener dem mot høyre dør."""
        b.p = []
        for y, k in ((.38, dict(genser=(.70, .30, .04), bukse=(.05, .06, .09), haar=(.02, .012, .008), hudf="b")), (-.38, dict(genser=(.05, .50, .43), hudf="c", frisyre=1, haar=(.16, .06, .02)))):
            if y < 0 and not passasjer: continue
            r = gruppe(b.s, (-.42, y, .40)); r.parent = b.g; p = Person(b.s, **k); p.g.parent = r; p.g.location = (0, 0, .38); p.g.rotation_euler = (0, 0, math.pi / 2); p.g.scale = (.88,) * 3; b.p.append((r, p, y)); e = 1 if y > 0 else -1; be = b.s.strek(24, .024, b.s.stoff((.03, .032, .04), 0, .6)); be.o.parent = p.g; be.sett([(e * x_, y_, z_) for x_, y_, z_ in Bane([(-.17, .10, .50), (-.13, -.13, .42), (-.02, -.235, .20), (.14, -.20, -.04), (.21, -.02, -.17)], .12, False).del_(0, 1.2, 24)])
    def len_(b, v, u=0.0, smil=1.0):
        for r, p, y in b.p:
            r.rotation_euler = (v, .12, 0); r.location.y = y - .06 * v
            if y > 0: h, f, bk = ((-.17, -.62, .20), (.17, -.62, .20)), ((.2, -.8, .5), (-.2, -.8, .5)), ((-1, 0, .3), (1, 0, .3))
            else: h, f, bk = ((-.40 - .06 * v, -.24, .06 + .12 * min(1, v * 3)), (.16, -.42, -.12)), ((-.2, -1, .1), (-.1, -1, -.1)), ((-.2, 0, 1), (0, .2, 1))
            p.still(hender=h, frem=f, bak=bk, fotter=((-.13, -.64, -.40), (.13, -.64, -.40)), knaer=((0, -.3, 1), (0, -.3, 1)), hode=(0, .55 * v, 0), smil=smil, aapen=u, krum=.7, svev=.25)
def vei(s, midt, bredde=7.0, asf=None, dosering=0.0, stripe=True, z=0.0, kant=True):
    """Vei langs punktene [(x, y)]. Dosering i radianer løfter høyre side."""
    if asf is None: asf = asfalt(s)
    P = np.array(midt, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); c, d = math.cos(dosering), math.sin(dosering); pk = lambda i, w, h=0.0: (*(P[i] + N[i] * (w * c)), z - w * d + h); n = len(P)
    def baand(a, b, h, m, bit=lambda i: True): s.flate([pk(i, w, h) for i in range(n) for w in (a, b)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n - 1) if bit(i)], m)
    baand(-bredde / 2, bredde / 2, 0, asf); hv = s.stoff((.80, .80, .76), 0, .6); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    if kant: baand(-bredde / 2 + .25, -bredde / 2 + .37, .006, hv); baand(bredde / 2 - .37, bredde / 2 - .25, .006, hv)
    if stripe: baand(-.06, .06, .006, hv, lambda i: L[i] % 6 < 3)
    return pk
def asfalt(s, farge=(.035, .038, .046)):
    m = s.stoff(farge, 0, .72); t = m.node_tree; nz = t.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 34; tc = t.nodes.new("ShaderNodeTexCoord"); t.links.new(tc.outputs["Object"], nz.inputs["Vector"]); r = rampe(m, (.35, tuple(.7 * f for f in farge)), (.70, tuple(1.7 * f for f in farge))); t.links.new(nz.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], prins(m)["Base Color"]); return m
class Skinner:
    """Skinnebane langs punkter i planet y = 0: to skinner, sviller og stolper. opp(i) er retningen vogna står på."""
    def __init__(k, s, P, vidde=.50, r=.055, opp=None, stolper=None, farge=(.05, .22, .72), svill=.55, gulv=0.0, bunn=None):
        k.P = np.array(P, float); d = np.linalg.norm(np.diff(k.P, axis=0), axis=1); k.d = np.concatenate([[0], np.cumsum(d)]); k.L = k.d[-1]; T = np.gradient(k.P, axis=0); k.T = T / np.linalg.norm(T, axis=1)[:, None]; k.N = np.array(opp) if opp is not None else np.stack([-k.T[:, 2], 0 * k.T[:, 0], k.T[:, 0]], 1); me = s.stoff((.62, .65, .70), .92, .24); la = s.stoff(farge, .2, .35); Y = np.array([0, vidde, 0]); k.me = me
        k.sk = [s.ror(list(k.P + e * Y), r, me) for e in (-1, 1)]; ry = k.P - k.N * .30; s.ror(list(ry), r * 1.9, la)
        for a in np.arange(svill / 2, k.L, svill): p, t, n = k.sted(a); s.ror([p + Y * 1.02 - n * r, p - n * .30, p - Y * 1.02 - n * r], r * .62, la)
        if stolper:
            for x in stolper:
                i = int(np.argmin(np.abs(k.P[:, 0] - x))); p = k.P[i] - k.N[i] * .32
                if p[2] - gulv > .35: [s.ror([p + (0, e * .05, 0), (p[0], e * (.35 + .16 * (p[2] - gulv)), gulv)], .075, la) for e in (-1, 1)]
    def sted(k, a): a = min(max(a, 0), k.L); f = lambda M: np.array([np.interp(a, k.d, M[:, j]) for j in range(3)]); t, n = f(k.T), f(k.N); return f(k.P), t / np.linalg.norm(t), n / np.linalg.norm(n)
class Vogn:
    """Vogn på skinner. Lengderetningen er x og hjulene står i z = 0."""
    def __init__(v, s, farge=(.90, .30, .03), vidde=.50, st=1.0, folk=False):
        g = v.g = gruppe(s); g.rotation_mode = "QUATERNION"; g.scale = (st,) * 3; la = s.stoff(farge, .15, .25); prins(la)["Coat Weight"].default_value = .7; mo, me, se = s.stoff((.03, .034, .045), .2, .45), s.stoff((.6, .62, .66), .95, .22), s.stoff((.10, .11, .14), 0, .7); v.la, v.st = la, st
        sn = lambda x, w, zb, zt, inn=0: [(x, -y, z) for y, z in ((0, zb), (w * .7, zb), (w, zb + .12), (w, zt - .06), (w * .97, zt), (w * .86, zt), (w * .84, zt - inn), (0, zt - inn))] + [(x, y, z) for y, z in ((w * .84, zt - inn), (w * .86, zt), (w * .97, zt), (w, zt - .06), (w, zb + .12), (w * .7, zb), (0, zb))]
        loft(s, [sn(1.235, .02, .41, .43), sn(1.23, .12, .36, .48), sn(1.22, .20, .34, .50), sn(1.18, .32, .28, .60), sn(1.0, .46, .24, .74), sn(.62, .55, .22, .86), sn(.58, .55, .22, .87, .02), sn(.54, .55, .22, .87, .50), sn(-.2, .55, .22, .87, .50), sn(-.94, .55, .22, .92, .52), sn(-.98, .55, .22, .92, .02), sn(-1.06, .52, .24, .90), sn(-1.10, .44, .30, .84), sn(-1.115, .30, .40, .74), sn(-1.12, .02, .56, .58)], la, g)
        s.boks((.16, .84, .62), (-.78, 0, .86), se, .07, g); s.boks((.5, .84, .12), (-.45, 0, .50), se, .05, g); s.ror([(.44, -.40, .86), (.36, -.40, 1.0), (.36, .40, 1.0), (.44, .40, .86)], .025, me, forelder=g); s.boks((2.0, .70, .10), (0, 0, .20), mo, .03, g); v.hj = []
        for x in (-.72, .72):
            for y in (-1, 1): h = gruppe(s, (x, y * vidde, .14)); h.parent = g; s.dreid([(0, -.04), (.14, -.04), (.14, .035), (.175, .04), (.175, .06), (0, .06)][::1], me, 40, forelder=h).rotation_euler = (math.pi / 2 * y, 0, 0); [s.boks((.05, .02, .05), (.08 * math.cos(w), -y * .045 * -1 * -1, .08 * math.sin(w)), mo, 0, h) for w in (0, 2.1, 4.2)]; s.boks((.10, .10, .10), (x, y * (vidde - .12), .16), mo, .02, g); v.hj.append(h)
    def sett(v, p, t, n, vei=0.0):
        from mathutils import Matrix
        t, n = V([float(q) for q in t]), V([float(q) for q in n]); y = n.cross(t); m = Matrix((t, y, n)).transposed(); v.g.location = [float(q) for q in p + np.array(n) * .055]; v.g.rotation_quaternion = m.to_quaternion(); [setattr(h, "rotation_euler", (0, vei / (.14 * v.st), 0)) for h in v.hj]
class Klokke:
    """Rund klokke som ser mot -y. vis(u) dreier viseren u runder."""
    def __init__(k, s, r=1.0, farge=(.05, .22, .72), merker=12, viser2=True):
        g = k.g = gruppe(s); hv, mo, ra = s.stoff((.86, .87, .90), 0, .4), s.stoff((.02, .025, .035), 0, .4), s.stoff(farge, .3, .28); sk = s.dreid([(0, 0), (r * .93, 0), (r * .93, .03), (0, .03)], hv, 80, forelder=g); sk.rotation_euler = (math.pi / 2, 0, 0); ra_ = s.dreid([(r * .90, -.10 * r), (r, -.10 * r), (r * 1.03, 0), (r, .11 * r), (r * .94, .11 * r), (r * .92, .035)], ra, 80, forelder=g); ra_.rotation_euler = (math.pi / 2, 0, 0)
        for i in range(merker): w = 2 * math.pi * i / merker; q = s.boks((.035 * r if i % 3 else .06 * r, .012, .12 * r if i % 3 else .17 * r), (.78 * r * math.sin(w), -.036, .78 * r * math.cos(w)), mo, 0, g); q.rotation_euler = (0, w, 0)
        def viser(L, b, f, y): h = gruppe(s, (0, y, 0)); h.parent = g; s.boks((b, .014, L * 1.2), (0, 0, L * .4), f, .004, h); return h
        k.v1 = viser(.66 * r, .035 * r, s.stoff((.90, .16, .02), 0, .4), -.075); k.v2 = viser(.42 * r, .06 * r, mo, -.055) if viser2 else None; s.dreid([(0, 0), (.06 * r, 0), (.06 * r, .10), (0, .10)], mo, 32, forelder=g).rotation_euler = (math.pi / 2, 0, 0)
    def vis(k, u): k.v1.rotation_euler = (0, 2 * math.pi * u, 0); k.v2 and setattr(k.v2, "rotation_euler", (0, 2 * math.pi * u / 12, 0))
def matt(s):
    """Lampene bak skal ikke speile seg i gulvet."""
    for o in bpy.data.objects:
        if o.type == "LIGHT" and o.location.y > 1: o.visible_glossy = False
def stiplet(s, a, b, r, mat, n=16, fyll=.55):
    a, b = V(a), V(b); return [s.ror([a.lerp(b, k / n), a.lerp(b, (k + fyll) / n)], r, mat) for k in range(n)]
