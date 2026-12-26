"""Figurer med myke former: astronaut og person. Kroppsdelene er kapsler som smeltes sammen til én flate, så ledd og klær får jevne overganger.
Astronauten ser mot +x, og personen ser mot -y. Alle stillinger settes i figurens egne koordinater."""
from f1_felles import *
V = Vector
def stoff_toy(s, farge, ruhet=.75, bulk=.25, skala=9.0, vev=0.0, spek=.25):
    """Tøy: små folder (støy) i overflaten, så lyset brytes ujevnt."""
    m = s.stoff(farge, 0, ruhet); b = prins(m); b["Specular IOR Level"].default_value = spek; n, l = m.node_tree.nodes, m.node_tree.links; k = n.new("ShaderNodeTexCoord"); t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = skala; t.inputs["Detail"].default_value = 3; t.inputs["Distortion"].default_value = .7; l.new(k.outputs["Object"], t.inputs["Vector"]); u = n.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bulk; u.inputs["Distance"].default_value = .06; l.new(t.outputs[0], u.inputs["Height"]); l.new(u.outputs[0], b["Normal"]); return m
def hud(s, farge):
    m = s.stoff(farge, 0, .48); b = prins(m); b["Subsurface Weight"].default_value = .18; b["Subsurface Radius"].default_value = (.10, .04, .02); b["Subsurface Scale"].default_value = .25; return m
class Kropp:
    """Kapsler som smeltes sammen. sett([(a, b, ra, rb, flat, side)]): fra a til b med radius ra og rb. flat < 1 gjør tverrsnittet smalere i retningen side."""
    N, M = 20, 7
    def __init__(k, s, n, mat, forelder=None, vox=.024, glatt=6):
        k.n = n; N, M = k.N, k.M; r = [(0, M_, i) for M_ in range(M) for i in range(N)]; d, sid = [], []
        for e in (0, 1):
            for j in range(M):
                w = math.pi / 2 * (j / (M - .5) if e == 0 else (j + .5) / (M - .5)); q = (-math.cos(w), math.sin(w)) if e == 0 else (math.sin(w - math.pi / (2 * (M - .5)) * .5), math.cos(w - math.pi / (2 * (M - .5)) * .5))
                for i in range(N): a = 2 * math.pi * i / N; d.append((q[1] * math.cos(a), q[1] * math.sin(a), q[0])); sid.append(e)
        k.d = np.array(d); k.e = np.array(sid); f = []
        for j in range(2 * M - 1):
            for i in range(N): a, b = j * N + i, j * N + (i + 1) % N; f.append((a, b, b + N, a + N))
        f += [tuple(range(N))[::-1], tuple(range((2 * M - 1) * N, 2 * M * N))]; m = 2 * M * N
        k.o = s.flate([tuple(p) for _ in range(n) for p in k.d], [tuple(v + m * g for v in q) for g in range(n) for q in f], mat, True, forelder)
        q = k.o.modifiers.new("smelt", "REMESH"); q.mode = "VOXEL"; q.voxel_size = vox; q.use_smooth_shade = True; g = k.o.modifiers.new("glatt", "SMOOTH"); g.factor = .5; g.iterations = glatt
    def sett(k, deler):
        ut = np.zeros((k.n, len(k.d), 3))
        for i in range(k.n):
            a, b, ra, rb, *r = deler[i] if i < len(deler) else deler[-1]; a, b = np.array(a, float), np.array(b, float); w = b - a; L = np.linalg.norm(w); w = w / L if L > 1e-6 else np.array([0, 0, 1.0]); si = np.array(r[1] if len(r) > 1 else (1, 0, 0) if abs(w[0]) < .9 else (0, 1, 0), float); u = si - si @ w * w; u /= max(1e-9, np.linalg.norm(u)); v = np.cross(w, u); fl = r[0] if r else 1
            P = np.where(k.e[:, None] == 0, a, b); R = np.where(k.e == 0, ra, rb)[:, None]; ut[i] = P + R * (k.d[:, :1] * u * fl + k.d[:, 1:2] * v + k.d[:, 2:] * w)
        k.o.data.vertices.foreach_set("co", ut.astype(np.float32).ravel()); k.o.data.update(); return k
def ring(s, r, tykk, mat, sted, retning, forelder=None, n=48):
    o = s.ror([(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)], tykk, mat, True, forelder=forelder); rett(o, sted, retning); return o
def rett(o, sted, retning): o.location = sted; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = V(retning).to_track_quat("Z", "Y")
def ledd(a, b, L, mot):
    """Albue eller kne mellom a og b når hele lemmet er L langt. Bøyes mot retningen mot."""
    a, b = V(a), V(b); d = b - a; h = math.sqrt(max(0, L * L / 4 - d.length_squared / 4)); m = V(mot); m = m - m.dot(d.normalized()) * d.normalized(); return (a + b) / 2 + (m.normalized() * h if m.length > 1e-6 else V((0, 0, 0)))
def haand(p, frem, opp, st=1.0, krum=.35, side=1):
    """En hånd med håndflate, fire fingre og tommel. frem er retningen fingrene peker, opp er håndbaken."""
    p, f, o = V(p), V(frem).normalized(), V(opp); o = (o - o.dot(f) * f).normalized(); t = f.cross(o) * side; D = [(p, p + f * .075 * st, .040 * st, .044 * st, .62, o)]
    for j in range(4): b = p + f * .085 * st + t * (.036 * (j - 1.5)) * st; l = (.062, .074, .070, .052)[j] * st; m = b + (f - o * krum * .5).normalized() * l; D += [(b, m, .0185 * st, .017 * st), (m, m + (f - o * krum * 1.6).normalized() * l * .85, .017 * st, .0145 * st)]
    b = p + f * .02 * st - t * .040 * st; m = b + (f * .7 - t * .8 - o * .3).normalized() * .055 * st; return D + [(b, m, .021 * st, .019 * st), (m, m + (f * .9 - t * .25 - o * .4).normalized() * .050 * st, .019 * st, .016 * st)]
class Astronaut:
    """Ser mot +x. arm(u): 1 er strake armer framover, 0 er bøyde. bein(u) gir myke bevegelser i beina."""
    def __init__(a, s):
        g = a.g = gruppe(s); a.s = s; hv = stoff_toy(s, (.80, .81, .84), .8, .42, 7); gr = s.stoff((.30, .32, .36), .1, .5); mo = s.stoff((.045, .05, .065), .1, .45); me = s.stoff((.62, .64, .68), .95, .22); bl = stoff_toy(s, (.03, .16, .62), .65, .25, 9); gu = s.stoff((1.0, .62, .16), 1, .045); hard = s.stoff((.84, .85, .88), .05, .30); ro = s.stoff((.85, .10, .04), 0, .45)
        a.dr = Kropp(s, 14, hv, g, .026, 7); a.ha = Kropp(s, 22, stoff_toy(s, (.16, .17, .20), .6, .2, 14), g, .0135, 3); a.st = Kropp(s, 6, stoff_toy(s, (.42, .44, .48), .6, .2, 10), g, .02, 5); a.saa = Kropp(s, 2, mo, g, .016, 4)
        # hjelm: hvitt skall, forgylt visir med ramme, og to lykter
        hj = a.hj = gruppe(s); hj.parent = g; hj.location = (.02, 0, .72); R = .365; vin = lambda r, a0, a1, n=40, sx=1.0: [(r * math.sin(w), sx * r * math.cos(w)) for w in np.linspace(a0, a1, n)]
        sk = s.dreid(vin(R, math.radians(62), math.pi) , hard, 80, forelder=hj, akse="x"); sk.modifiers.new("t", "SOLIDIFY").thickness = .035; vi = s.dreid(vin(R * .985, 0, math.radians(66), 30, 1.06), gu, 80, forelder=hj, akse="x"); sk.rotation_euler = vi.rotation_euler = (0, math.radians(-4), 0); w = math.radians(62); q = ring(s, R * math.sin(w) + .004, .026, hard, (R * math.cos(w) + .004, 0, .02), (1, 0, .07), hj, 80); ring(s, R * math.sin(w) - .022, .009, mo, (R * math.cos(w) + .030, 0, .02), (1, 0, .07), hj, 80)
        for y in (-1, 1): s.boks((.17, .055, .13), (.06, y * .385, .10), hard, .02, hj); s.dreid([(0, 0), (.042, 0), (.048, .03), (0, .03)], gr, 24, (.145, y * .385, .12), hj, akse="x"); s.dreid([(0, 0), (.034, 0), (0, .004)], s.lys_stoff((1, .95, .85), 2.2), 24, (.177, y * .385, .12), hj, akse="x")
        ring(s, .275, .040, me, (.0, 0, .43), (0, 0, 1), g, 64); ring(s, .285, .018, bl, (.0, 0, .385), (0, 0, 1), g, 64)
        # ryggsekk med luftrom, ribber og slanger
        s.boks((.36, .74, 1.02), (-.46, 0, .08), hard, .09, g); s.boks((.10, .60, .30), (-.62, 0, .34), hard, .04, g); s.boks((.05, .50, .34), (-.655, 0, -.10), gr, .02, g); [s.boks((.02, .44, .022), (-.685, 0, -.22 + .06 * k), mo, 0, g) for k in range(5)]; s.boks((.34, .62, .16), (-.45, 0, -.52), gr, .04, g); [s.boks((.24, .02, .80), (-.46, y * .375, .08), gr, .008, g) for y in (-1, 1)]; [s.boks((.10, .022, .10), (-.40, y * .384, -.18), ro, .008, g) for y in (-1, 1)]; s.ror([(-.55, .26, .60), (-.55, .26, .86)], .010, me, forelder=g); s.kule(.020, (-.55, .26, .87), ro, 16, g)
        # brystmodul med brytere
        s.boks((.13, .40, .26), (.31, 0, .05), hard, .03, g); s.boks((.02, .20, .10), (.376, -.05, .10), mo, .008, g); s.boks((.005, .17, .070), (.388, -.05, .10), s.lys_stoff((.10, .75, .62), .75), .0, g); [s.dreid([(0, 0), (.022, 0), (.022, .03), (0, .03)], f, 20, (.374, y, z), g, akse="x") for y, z, f in ((.11, .12, ro), (.16, .12, me), (.11, .06, me), (.16, .06, bl))]; [s.boks((.03, .026, .05), (.385, -.12 + .06 * k, -.02), me, .004, g) for k in range(4)]
        for y, f in ((-1, mo), (1, mo)):
            b = Bane([(.33, y * .16, -.05), (.44, y * .26, -.18), (.30, y * .43, -.20), (-.10, y * .46, -.08), (-.32, y * .36, .02)], .16, False); s.ror(b.del_(0, b.L, 40), .026, mo, forelder=g); ring(s, .030, .012, me, (.34, y * .165, -.055), (.5, y * .4, -.6), g, 20)
        ring(s, .300, .030, gr, (0, 0, -.33), (0, 0, 1), g, 64); s.boks((.05, .12, .06), (.30, .0, -.33), me, .012, g)
        a.b1 = [(s.dreid([(.176, -.045), (.184, -.045), (.184, .045), (.176, .045)], bl, 40, forelder=g), y) for y in (-1, 1)]; a.b2 = [(s.dreid([(.2, -.05), (.213, -.05), (.204, .05), (.19, .05)], bl, 40, forelder=g), y) for y in (-1, 1)]; a.mr = [ring(s, .096, .021, me, (0, 0, 0), (0, 0, 1), g, 40) for _ in range(2)]
        s.boks((.018, .13, .09), (.285, .23, .20), bl, .006, g); a.u, a.b, a.skyv = 1.0, 0.0, 0.0; a.arm(1)
    def arm(a, u, bein=None):
        a.u = u; a.b = a.b if bein is None else bein; D, H, S, Q = [((0, 0, -.20), (0, 0, .22), .325, .335, .86, (1, 0, 0)), ((0, -.13, .26), (0, .13, .26), .20, .20), ((0, -.14, -.44), (0, .14, -.44), .215, .215)], [], [], []
        for k, y in enumerate((-1, 1)):
            sk = V((.03, y * .40, .22)); ha = V((.42 + .52 * u, y * .315, .16)); m = ledd(sk, ha, 1.0, (0, y * .8, -1)); fr = (ha - m).normalized(); hl = ha - fr * .13; D += [((0, y * .26, .24), sk, .19, .185), (sk, m, .180, .150), (m, hl, .150, .110)]; w = a.skyv; H += haand(ha + V((-.10, 0, 0)).lerp(V((.07, 0, -.02)), w), V((1, -y * .12, .10 + .2 * u)).lerp(V((.12, -y * .10, 1)), w), V((.2 * (1 - u), 0, 1)).lerp(V((-1, 0, .1)), w), 1.75, (.30 + .5 * (1 - u)) * (1 - w) + .10 * w, -y); rett(a.mr[k], hl + fr * .02, fr); o, _ = a.b1[k]; rett(o, sk.lerp(m, .52), m - sk)
        for k, y in enumerate((-1, 1)):
            q = a.b * (1 if y > 0 else -.7); hf = V((0, y * .17, -.46)); kn = V((.16 + (.10 if y < 0 else -.06) + .10 * q, y * .20, -.92 + .03 * q)); an = V((-.08 + (.10 if y < 0 else -.06) - .10 * q, y * .20, -1.33 + .02 * q)); D += [(hf, kn, .215, .172), (kn, an, .172, .142)]; n = (an - kn).normalized(); fo = V((1, 0, 0)) - n * n.x; fo = (fo.normalized() * .92 + n * .38).normalized(); an2 = an + n * .10; S += [(an - n * .02, an2, .150, .145), (an2 + n * .05 - fo * .04, an2 + n * .05 + fo * .17, .125, .120), (an2 + n * .05 + fo * .10, an2 + n * .06 + fo * .22, .118, .105)]; Q += [(an2 + n * .125 - fo * .07, an2 + n * .135 + fo * .25, .118, .112, .38, n)]; o, _ = a.b2[k]; rett(o, hf.lerp(kn, .50), kn - hf)
        a.dr.sett(D); a.ha.sett(H); a.st.sett(S); a.saa.sett(Q)
HUD = dict(a=(.62, .36, .24), b=(.40, .205, .12), c=(.74, .47, .34))
class Person:
    """Ser mot -y, omtrent 2,1 høy med føttene ved z = -1,05. still(...) setter hender, føtter og uttrykk."""
    def __init__(p, s, genser=(.05, .50, .43), bukse=(.045, .09, .24), haar=(.055, .025, .012), hudf="a", frisyre=0, sko=(.80, .80, .82)):
        g = p.g = gruppe(s); p.s = s; p.fr = frisyre; ge = stoff_toy(s, genser, .85, .32, 11); p.ge = Kropp(s, 14, ge, g, .0165, 6); p.bu = Kropp(s, 7, stoff_toy(s, bukse, .8, .25, 13), g, .0165, 5); hu = hud(s, HUD[hudf]); p.hu = Kropp(s, 6, hu, g, .0105, 4); p.hd = Kropp(s, 22, hu, g, .0085, 2); p.sk = Kropp(s, 4, s.stoff(sko, 0, .5), g, .0125, 4); p.so = Kropp(s, 2, s.stoff((.88, .87, .84), 0, .6), g, .011, 3)
        hs = stoff_toy(s, haar, .68, .35, 26, spek=.25); p.hr = Kropp(s, 40, hs, g, .0095, 2); mo = s.stoff((.012, .010, .014), 0, .06); p.oy = [s.kule(1, (0, 0, 0), mo, 24, g) for _ in range(2)]; p.gl = [s.kule(1, (0, 0, 0), s.lys_stoff((1, 1, 1), 1.3), 10, g) for _ in range(2)]; p.br = Kropp(s, 2, hs, g, .0065, 1); p.mu = s.strek(12, .0095, s.stoff((.22, .045, .04), 0, .5)); p.mu.o.parent = g; p.mo = s.kule(1, (0, 0, 0), s.stoff((.10, .015, .015), 0, .5), 16, g); p.sno = [s.ror([(x * .045, -.172, .44), (x * .05, -.205, .36), (x * .047, -.212, .27)], .0065, s.stoff((.85, .85, .82), 0, .6), forelder=g) for x in (-1, 1)]; p.lo = s.strek(20, .0085, ge); p.lo.o.parent = g; p.still()
    def still(p, hender=((-.33, -.05, -.17), (.33, -.05, -.17)), fotter=((-.12, 0, -.98), (.12, 0, -.98)), knaer=((0, -1, 0), (0, -1, 0)), frem=((0, -.15, -1), (0, -.15, -1)), bak=((-1, 0, 0), (1, 0, 0)), albuer=((-1, .6, -.2), (1, .6, -.2)), hode=(0, 0, 0), smil=1.0, aapen=0.0, svev=0.0, blunk=0.0, hofte=(0, 0, 0), taa=0.0, krum=.4):
        hf = V(hofte); T = [((0, 0, -.06), (0, 0, .33), .200, .212, .74, (0, 1, 0)), ((-.09, 0, .40), (.09, 0, .40), .125, .125), ((-.075, .095, .50), (.075, .095, .50), .070, .070), ((-.12, .02, .485), (.12, .02, .485), .070, .070), ((-.085, 0, -.115), (.085, 0, -.115), .142, .142), ((-.115, 0, -.185), (.115, 0, -.185), .108, .108, 1.0), ((-.075, -.020, -.19), (.075, -.020, -.19), .118, .118), ((-.055, -.13, .06), (.055, -.13, .06), .055, .055)]; H = []; B = [((-.070, .0, -.23), (.070, .0, -.23), .128, .128, .92, (0, 1, 0))]; S, Q = [], []
        for k, x in enumerate((-1, 1)):
            sk = V((x * .215, 0, .405)); h = V(hender[k]); d = h - sk; h = sk + d * min(1, .615 / d.length); m = ledd(sk, h, .62, albuer[k]); f = V(frem[k]).normalized(); T += [(sk - V((x * .05, 0, 0)), sk, .098, .096), (sk, m, .094, .078), (m, h - (h - m).normalized() * .015, .078, .062)]; H += haand(h, f, bak[k], 1.0, krum, x)
            fo = V(fotter[k]); hh = V((x * .10, 0, -.24)); d = fo - hh; fo = hh + d * min(1, .765 / d.length); kn = ledd(hh, fo, .77, knaer[k]); B += [(hh, kn, .122, .092), (kn, fo, .092, .074), (fo - (fo - kn).normalized() * .03, fo, .082, .080)]; n = (fo - kn).normalized(); fr = V((x * .18, -1, 0)); fr = fr - n * fr.dot(n); fr = (fr.normalized() + n * (.12 + taa)).normalized(); a = fo + n * .055; S += [(a + fr * -.03, a + fr * .13, .066, .060), (a - n * .04 + fr * -.015, a + fr * .05, .064, .064)]; Q += [(a + n * .050 - fr * .055, a + n * .050 + fr * .165, .070, .066, .36, n)]
        p.ge.sett(T); p.bu.sett(B); p.hd.sett(H); p.sk.sett(S); p.so.sett(Q)
        # hodet dreies om halsen
        from mathutils import Euler
        R = Euler(hode).to_matrix(); c = V((0, 0, .56)); HS = 1.20; r = lambda q: c + R @ ((V(q) - V((0, 0, .735))) * HS + V((0, 0, .065))); K = lambda a, b, ra, rb, *e: (r(a), r(b), ra * HS, rb * HS, *([e[0], R @ V(e[1])] if e else [])); p.hu.sett([K((0, 0, .945), (0, .012, .965), .182, .188), K((0, -.040, .845), (0, -.020, .90), .118, .160), K((0, -.186, .895), (0, -.196, .880), .017, .024), ((0, .015, .44), r((0, .005, .80)), .082, .086), K((-.178, .012, .90), (-.186, .016, .925), .034, .040, .55, (1, 0, 0)), K((.178, .012, .90), (.186, .016, .925), .034, .040, .55, (1, 0, 0))])
        for k, x in enumerate((-1, 1)): q = p.oy[k]; q.location = r((x * .070, -.1755, .925)); q.scale = (.0255 * HS, .016 * HS, .037 * HS * (1 - .88 * blunk)); q.rotation_euler = hode; q = p.gl[k]; q.location = r((x * .070 + .008, -.1920, .938)); q.scale = (.0075, .0035, .009); q.hide_render = bool(blunk > .5)
        p.br.sett([K((x * .098, -.168, 1.003 + .012 * aapen), (x * .046, -.190, 1.002 + .024 * aapen), .0074, .0095) for x in (-1, 1)])
        p.mu.sett([r((x, -.1705 + 1.0 * x * x + .006 * abs(smil), .828 - .010 * smil + smil * 6.5 * x * x)) for x in np.linspace(-.046, .046, 12)], [math.sin(math.pi * (j + 1.2) / 13.4) ** .5 for j in range(12)], aapen < .3); p.mo.hide_render = bool(aapen < .3); p.mo.location = r((0, -.158, .824)); p.mo.scale = (.030 + .007 * aapen, .018, .014 + .030 * aapen); p.mo.rotation_euler = hode
        rn = np.random.default_rng(3); D = [K((0, .040, 1.000), (0, .050, 1.015), .191, .187), K((0, .085, .90), (0, .080, .97), .135, .165)]
        def tust(a, m, e, r0, r1, r2, l=1.0): e = V(e) + V((0, .02, .13)) * svev * l; m = V(m) + V((0, 0, .05)) * svev * l; D.append(K(a, m, r0, r1)); D.append(K(m, e, r1, r2))
        sk = V((.055, -.035, 1.168))      # skillen
        if p.fr == 0:      # kort hår med lugg gredd til siden
            for j in range(9): u = j / 8; x = .150 - .318 * u; z = 1.052 - .10 * abs(x) ** 1.3 - .012 * (j % 2); y = -math.sqrt(max(0, .186 ** 2 - x * x * .92)) + .006; e = V((x - .022, y + .004, z - .016)); m = (sk + e) / 2 + V((.02 * (.5 - u), -.040, .040)); tust(sk + V((-.05 * u, .02 * u, 0)), m, e, .040, .034, .010, .30)
            for j in range(7): a = -2.6 + 2.2 * j / 6 if j < 7 else 0; b = V((.06 * math.cos(a), .06 + .06 * math.sin(a) * -1, 1.165)); e = b + V((.085 * math.cos(a) - .02, .075 * -math.sin(a), .020 + .008 * (j % 3))); tust(b, (b + e) / 2 + V((0, 0, .018)), e, .046, .034, .011)
            for x in (-1, 1): tust((x * .165, .02, 1.02), (x * .188, -.020, .985), (x * .184, -.040, .930), .034, .026, .010, .2)
        else:              # langt hår samlet i en knute
            for j in range(9): u = j / 8; x = .172 - .346 * u; z = 1.050 - .62 * max(0, abs(x) - .05) ** 1.35 * 1.6; y = -math.sqrt(max(0, .187 ** 2 - x * x * .95)) + .012; e = V((x, y, z)); m = (sk + e) / 2 + V((.25 * x, -.030, .034)); tust(sk + V((-.10 * u + .03, .02, .002)), m, e, .044, .036, .014, .25)
            for x in (-1, 1): tust((x * .160, .04, 1.03), (x * .186, .02, .96), (x * .150, .10, .90), .044, .036, .020, .1)
            D += [K((0, .215, 1.05), (0, .245, 1.09), .060, .080), K((-.035, .255, 1.10), (.035, .262, 1.07), .068, .066)]
        p.hr.sett(D); p.lo.sett([(-.085 + .17 * u, -.158 - .018 * math.sin(math.pi * u), .15) for u in np.linspace(0, 1, 20)], None, True)
