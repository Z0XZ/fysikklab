"""Scenene til «Å falle eller å stå stille». Rendres av film_motor.py. Rommet er 3,0 m bredt og 2,5 m høyt, som i simuleringen.
Ballen faller med litt sakte film, og avbøyningen av lyset er overdrevet kraftig."""
from f3_felles import *
from film_vektlos import vipp, romlys
from film_utover import slette, traer
from film_stjerne import Overflate, SOL
B_, H_, D_ = 1.5, 2.5, 1.15          # halve bredden, høyden og halve dybden
HH, RB = 1.42, .12                   # høyden ballen slippes fra, og radien
class Rom:
    """Et lite rom med åpen front. Origo er midt på gulvet."""
    def __init__(r, s, farge=(.24, .29, .38), folk=True, lys=1.0, ball=(1, .55, .04)):
        r.s = s; g = r.g = gruppe(s); ve, gu, li = s.stoff(farge, 0, .7), s.stoff((.10, .115, .15), 0, .45), s.stoff(tuple(.5 * f for f in farge), .1, .5); T = .08
        s.boks((2 * B_ + 2 * T, 2 * D_ + T, T), (0, 0, -T / 2), gu, .01, g); s.boks((2 * B_ + 2 * T, 2 * D_ + T, T), (0, 0, H_ + T / 2), ve, .01, g); s.boks((2 * B_, T, H_), (0, D_, H_ / 2), ve, 0, g); [s.boks((T, 2 * D_ + T, H_), (x * (B_ + T / 2), 0, H_ / 2), ve, .01, g) for x in (-1, 1)]
        for x in (-.75, 0, .75): s.boks((.02, .02, H_), (x, D_ - .045, H_ / 2), li, 0, g)
        for z in (.12, H_ - .08): s.boks((2 * B_, .03, .10), (0, D_ - .05, z), li, 0, g)
        ra = s.stoff((.62, .65, .72), .7, .3)      # rammen foran viser hvor rommet slutter
        [s.boks((T + .03, .05, H_ + 2 * T), (x * (B_ + T / 2), -D_ - .04, H_ / 2), ra, .015, g) for x in (-1, 1)]; [s.boks((2 * B_ + 2 * T + .03, .05, T + .03), (0, -D_ - .04, z), ra, .015, g) for z in (-T / 2, H_ + T / 2)]
        s.boks((1.5, .7, .03), (0, 0, H_ - .02), s.lys_stoff((1, .96, .88), 2.4), .01, g); d = bpy.data.lights.new("tak", "AREA"); d.energy = 62 * lys; d.size = 1.3; d.color = (1, .95, .87); q = s.nytt("tak", d, forelder=g); q.location = (0, -.1, H_ - .06); d = bpy.data.lights.new("fyll", "AREA"); d.energy = 26 * lys; d.size = 1.6; d.color = (.72, .84, 1); q = s.nytt("fyll", d, forelder=g); q.location = (0, -D_ - 1.4, 1.7); q.rotation_euler = (math.radians(80), 0, 0); r.fyll = d
        r.b = s.kule(RB, (0, 0, HH), s.stoff(ball, 0, .3, .12), 36, g); s_ = s.stoff((.9, .92, .95), 0, .4); r.st = ring(s, RB * 1.001, .008, s_, (0, 0, 0), (.3, .2, 1), r.b, 40); r.p = None
        if folk: p = r.p = Person(s); p.g.parent = g; p.g.scale = (.84,) * 3; p.g.location = (-.42, .10, .885)
        r.X = .27; r.staa(0)
    def staa(r, slipp, ned=0.0):
        """slipp fra 0 (holder ballen) til 1 (hånda åpen). ned: blikket følger ballen."""
        if r.p: r.p.still(hender=((-.33, -.05, -.17), (.70, -.13, .80 + .04 * slipp)), frem=((0, -.15, -1), V((.55, -.2, -.75)).lerp(V((1, -.1, .2)), slipp)), bak=((-1, 0, 0), V((.75, .1, .55)).lerp(V((-.1, 0, 1)), slipp)), albuer=((-1, .6, -.2), (.3, .8, -.8)), hode=(.10 + .22 * ned, 0, .42), smil=.8, krum=.55 * (1 - slipp) + .1)
    def ball(r, z, x=None, y=-.02): r.b.location = (r.X if x is None else x, y, z)
    def sveve(r, i, f=0.0):
        """Vektløs: personen og ballen driver sakte rundt."""
        p = r.p; p.g.location = (-.40 + .05 * math.sin(.5 * i + f), .05, 1.22 + .07 * math.sin(.6 * i + f)); p.g.rotation_euler = (.10 * math.sin(.4 * i + f), .24 * math.sin(.33 * i + f) + .10, .28); w = .05 * math.sin(1.1 * i + f); p.still(hender=((-.52, -.16, .50 + w), (.55, -.20, .42 - w)), frem=((-.5, -.35, .7), (.9, -.2, .3)), bak=((0, 1, .3), (-.1, 0, 1)), fotter=((-.16, .12 + w, -.86), (.15, -.16 - w, -.88)), knaer=((0, -1, 0), (0, -1, 0)), hode=(.05, 0, .30), smil=1, aapen=.4, svev=1.0, taa=.5, krum=.2); r.ball(1.45 + .08 * math.sin(.45 * i + 1 + f), .72 + .06 * math.sin(.5 * i + f)); r.b.rotation_euler = (.5 * i, .3 * i, 0)
def fallhoyde(u):
    """Høyden til ballen u ganger falltiden etter at den slippes, med et lite sprett."""
    L = HH - RB
    if u <= 0: return HH
    if u <= 1: return HH - L * u * u
    v = u - 1; k = .30
    return RB + max(0, 4 * .09 * L * (v / (2 * k)) * (1 - v / (2 * k))) if v < 2 * k else RB
def flammestoff(s):
    m, l = nytt_stoff("flamme"); tc = node(m, "ShaderNodeTexCoord"); sp = node(m, "ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sp.inputs[0]); lw = node(m, "ShaderNodeLayerWeight", Blend=.5); x_ = matte(m, "MULTIPLY_ADD", sp.outputs[2], 1 / 3.2, 1.0); ram = rampe(m, (.0, (.9, .10, .01)), (.55, (1, .38, .05)), (1, (1, .85, .55))); l.new(x_.outputs[0], ram.inputs[0]); st = matte(m, "MULTIPLY", matte(m, "POWER", matte(m, "SUBTRACT", 1.0, lw.outputs["Facing"]).outputs[0], 1.6).outputs[0], matte(m, "POWER", matte(m, "MAXIMUM", x_.outputs[0], 0.0).outputs[0], 3.0).outputs[0]); sty = matte(m, "MULTIPLY", st.outputs[0], .85); e = node(m, "ShaderNodeEmission"); l.new(ram.outputs[0], e.inputs[0]); l.new(sty.outputs[0], e.inputs[1]); ad, tr, ut = node(m, "ShaderNodeAddShader"), node(m, "ShaderNodeBsdfTransparent"), node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], ut.inputs[0]); return m
class Rakett:
    """Rakett med rommet inni. Den nærmeste halvdelen av skroget er skåret bort foran rommet."""
    def __init__(k, s, rom, kort=False):
        g = k.g = rom.g; h, bl, mo, me = s.stoff((.80, .82, .86), .1, .35), s.stoff((.05, .22, .72), .1, .35), s.stoff((.05, .06, .09), .3, .4), s.stoff((.45, .47, .52), .95, .25); R = 2.06; k.fl = []
        s.dreid([(R - .04, -.10), (R, -.10), (R, H_ + .12), (R - .04, H_ + .12)], h, 90, forelder=g, fra=math.radians(4), til=math.radians(176))
        z0 = H_ + .12; s.dreid([(0, z0), (R, z0)], mo, 72, forelder=g); s.dreid([(R, z0), (R, z0 + .5)] + [(R * math.cos(a), z0 + .5 + 2.9 * math.sin(a)) for a in np.linspace(.06, math.pi / 2, 22)], h, 90, forelder=g); s.dreid([(R + .012, z0 + .06), (R + .012, z0 + .34)], bl, 90, forelder=g)
        s.dreid([(0, -.10), (R, -.10)][::-1], mo, 72, forelder=g); s.dreid([(R, -.10), (R, -1.5), (R * .82, -1.95), (0, -1.95)][::-1], h, 90, forelder=g); s.dreid([(R + .012, -.75), (R + .012, -.35)], bl, 90, forelder=g)
        for w in (-25, 90, 205): c, d = math.cos(math.radians(w)), math.sin(math.radians(w)); q = [(R - .05, .2 - .9), (R + 1.15, -1.9), (R + 1.15, -2.7), (R - .35, -1.9)]; N = V((-d, c, 0)) * .05; s.flate([V((r * c, r * d, z)) + N * e for e in (-1, 1) for r, z in q], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], bl, forelder=g)
        s.dreid([(.55, -1.93), (.62, -2.15), (1.05, -2.85), (1.0, -2.85), (.55, -2.2)], me, 56, forelder=g); k.f = s.dreid([(.92 + .75 * (j / 24) ** .8 * (1 - .3 * j / 24), -3.2 * j / 24) for j in range(25)], flammestoff(s), 64, forelder=g); k.f.location = (0, 0, -2.75); k.f.visible_shadow = False; d = bpy.data.lights.new("p", "POINT"); d.color = (1, .55, .2); d.shadow_soft_size = .6; d.energy = 700; q = s.nytt("p", d, forelder=g); q.location = (0, 0, -4.2); k.l = d
    def brenn(k, t, u=1.0): k.f.hide_render = bool(u < .02); k.f.scale = (1, 1, max(.01, u) * (1.15 + .05 * math.sin(45 * t) + .03 * math.sin(71 * t))); k.l.energy = 700 * u
def himmelrom(s): romlys(s, 2.4); [setattr(q, "visible_glossy", False) for q in bpy.data.objects if q.type == "LIGHT"]
def inne(o):
    """Åpningen inne i rommet, og så rommet på jorda."""
    n = o.navn(o.fra + .01); s = scene(24, (.0, .0, .0) if n == "apning" else (.055, .10, .20), "None", .35); r = Rom(s); TB = o.fra + (5.0 if n == "apning" else 3.0); g = lyspil(s, ORAP, .034)
    if n != "apning": slette(s, -.08, (.016, .042, .022)); traer(s, [(-6, 5), (-9, 8), (-4.4, 8), (5, 6), (8, 8), (11, 6), (-12, 6), (3.6, 10), (14, 9), (-15, 9), (0, 12), (-7, 13), (8, 14), (-3.5, 2.6)], 6); s.lampe((-12, -14, 18), (0, 0, 0), 2.4, .03, (1, .90, .76), True); s.lampe((10, -8, 8), (0, 0, 0), .5, .4, (.55, .72, 1), True)
    gl = Skive(s) if n == "jordlys" else None
    def sett(t):
        i = t - o.fra; s.merker = {}
        if n == "jordlys": g.sett((0, 0, 0), (0, 0, 0)); r.lys_i_bue(gl, klem((i - 2.6) / 3.0) if i < 6.4 else 1.0); r.holdt(); az, el, av, z = bane([(o.fra, -80, 5, 12.5, 1.5), (o.til, -92, 4, 9.0, 1.28)], t); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40); return
        f = t - TB; r.staa(mellom(f, -.12, .10), mellom(f, 0, .5)); z = fallhoyde(f / 1.35); r.ball(z if f > 0 else HH); q = mellom(f, 2.4, 3.2) if n == "jorda" else 0; g.sett((r.X + .75, -.6, 1.62), (0, 0, -.95 * mellom(f, .1, .9) * (n == "jorda"))); s.merker = {"g": (r.X + .98, -.6, 1.15, mellom(f, .3, 1.0))} if n == "jorda" else {}
        if n == "apning": az, el, av, z = bane([(o.fra, -84, 3, 6.2, 1.22), (o.til, -92, 2, 7.6, 1.12)], t)
        else: az, el, av, z = bane([(o.fra, -92, 2, 7.6, 1.12), (o.fra + 3.0, -86, 6, 13.0, 1.9), (o.til, -82, 7, 13.8, 1.9)], t)
        s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40)
    return s, sett
class Skive:
    """Lyspulsen: en lysende prikk med en stripe etter seg."""
    def __init__(k, s, farge=(1, .80, .25)): k.s = s; k.p = s.kule(.045, (0, 0, 0), s.lys_stoff((1, .95, .7), 3.5), 20); k.gl = Glod(s, farge, 4); k.sp = s.strek(90, .016, s.lys_stoff(farge, 1.3)); [setattr(q, "visible_shadow", False) for q in (k.p, k.sp.o)]
    def sett(k, pk, synlig=True): p = V(pk[-1]); k.p.location = p; k.p.hide_render = not synlig; k.gl.sett(p + V((0, -.05, 0)), .30, .9 if synlig else 0); k.sp.sett(pk, None, bool(synlig and (V(pk[0]) - p).length > .02))
LH, FALL = 1.95, .62      # høyden på lampa på veggen, og hvor mye lavere lyset treffer (overdrevet)
def _lyskilde(r):
    if getattr(r, "k", None): return
    s = r.s; mo = s.stoff((.05, .06, .09), .3, .4); r.k = s.boks((.16, .20, .20), (-B_ + .08, -.35, LH), mo, .03, r.g); s.boks((.02, .10, .10), (-B_ + .17, -.35, LH), s.lys_stoff((1, .85, .4), 2.0), .01, r.g); r.m = [s.boks((.03, .40, .035), (B_ - .012, -.35, z), s.lys_stoff(f, 1.0), 0, r.g) for z, f in ((LH, (.45, .62, .95)), (LH - FALL, (1, .70, .15)))]
def _bue(r, gl, u): _lyskilde(r); X = np.linspace(-B_ + .18, -B_ + .18 + (2 * B_ - .19) * max(u, .001), 90); w = (X + B_) / (2 * B_); g = r.g.location; gl.sett([(x + g.x, -.35 + g.y, LH - FALL * q * q + g.z) for x, q in zip(X, w)], u > .001)
def _holdt(r):
    if not getattr(r, "h", 0): r.h = 1; r.p.g.location = (-.10, .55, .885); r.b.hide_render = r.st.hide_render = True; r.p.still(hode=(-.02, 0, .30), smil=1, aapen=.5, hender=((-.33, -.05, -.17), (.33, -.05, -.17)))
Rom.lys_i_bue, Rom.holdt = _bue, _holdt
def rakett(o):
    """Rommet i raketten. rakett: trekker seg ut. utenfra: kameraet har konstant fart, så ballen henger stille mens gulvet kommer. lys og bue: lyspulsen."""
    n = o.navn(o.fra + .01); s = scene(24, (.0008, .0012, .003), "None", .4); himmelrom(s); r = Rom(s, lys=1.1); k = Rakett(s, r); a = lyspil(s, BLAAP if False else ORAP, .055); hv = s.lys_stoff((.55, .68, .95), .8); st = stiplet(s, (-2.6, -1.35, 0), (2.6, -1.35, 0), .012, hv, 26) if n in ("utenfra", "lys") else []; [setattr(q, "visible_shadow", False) for q in st]; gl = Skive(s) if n in ("lys", "bue") else None
    def sett(t):
        i = t - o.fra; s.merker = {}; z0 = 0.0; k.brenn(t)
        if n == "rakett":
            f = i - 5.6; r.staa(mellom(f, -.12, .10), mellom(f, 0, .5)); r.ball(fallhoyde(f / 1.35)); az, el, av, z = bane([(o.fra, -92, 2, 6.8, 1.25), (o.fra + 4.2, -80, 5, 28, .1), (o.til, -76, 6, 29, 0)], t); g = mellom(i, 6.4, 7.4); a.sett((3.6, -.3, .1), (0, 0, 2.0 * g)); s.merker["a"] = (4.15, -.3, 1.3, g)
        elif n == "utenfra":
            T0, TF = 2.6, 4.6; f = (i - T0) / TF; L = HH - RB; d = L * max(0, f) ** 2 if f <= 1 else L + 2 * L * (1 - math.exp(-(f - 1) * 1.6)) / 1.6 * .5; z0 = d; r.g.location.z = z0; r.staa(mellom(i, T0 - .12, T0 + .12), mellom(i, T0, T0 + .8)); r.ball((HH if f <= 0 else HH - d) if f <= 1 else RB); g = mellom(i, 3.4, 4.2); a.sett((2.35, -1.2, z0 - .1), (0, 0, 1.15 * g)); s.merker = {"a": (2.75, -1.2, z0 + .6, g), "samme fart": (-2.95, -1.35, HH + .22, mellom(i, 2.8, 3.6) * (1 - mellom(f, 1.0, 1.1)))}; [(setattr(q.location, "z", HH), setattr(q, "hide_render", bool(i < 2.7))) for q in st]
            az, el, av, z = bane([(o.fra, -88, 2, 12.5, 1.25), (o.fra + 2.4, -90, 1, 10.2, 1.35), (o.til, -91, 1, 10.4, 1.75)], t)
        elif n == "lys":
            r.holdt(); _lyskilde(r); T0, TF = 3.0, 5.6; u = klem((i - T0) / TF); d = FALL * (max(0, (i - T0) / TF) ** 2 if i < T0 + TF else 1 + .9 * (1 - math.exp(-(i - T0 - TF)))); z0 = d; r.g.location.z = z0; X = -B_ + .18 + (2 * B_ - .19) * u; gl.sett([(-B_ + .18, -.35, LH), (X, -.35, LH + (0 if u < 1 else 0))] if u < 1 else [(-B_ + .18, -.35, LH), (B_ - .01, -.35, LH)], u > 0); [(setattr(q.location, "z", LH), setattr(q, "hide_render", bool(i < 2.0))) for q in st]; g = mellom(i, 3.6, 4.4); a.sett((2.35, -1.2, z0 - .1), (0, 0, 1.15 * g)); s.merker = {"a": (2.75, -1.2, z0 + .6, g), "lyset går rett fram": (-2.95, -1.35, LH + .24, mellom(i, 4.0, 4.8))}
            if u >= 1: gl.p.location.z = gl.p.location.z; gl.gl.sett((B_ - .05, -.42, LH), .3, .9 * math.exp(-(i - T0 - TF) * 1.2))
            az, el, av, z = bane([(o.fra, -82, 4, 15.0, 1.2), (o.fra + 2.6, -90, 1, 9.6, 1.55), (o.til, -91, 1, 9.8, 1.95)], t)
        elif n == "bue": r.holdt(); r.lys_i_bue(gl, klem((i - .7) / 3.4)); az, el, av, z = bane([(o.fra, -88, 2, 8.2, 1.35), (o.til, -92, 1, 7.6, 1.40)], t); s.merker = {"her startet det": (1.0, -.6, LH + .20, 0)}
        else: r.sit = 0; f = -1; r.staa(0); a.sett((0, 0, 0), (0, 0, 0)); c = V((3.4 - .10 * i, 0, 0)); az, el, av, z = bane([(o.fra, -58, -6, 25, .3), (o.til, -76, 4, 30, 0)], t)
        if n in ("bue",): a.sett((0, 0, 0), (0, 0, 0))
        s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40)
    return s, sett
def toRom(o):
    """To rom ved siden av hverandre. likt: på jorda og i raketten. fall: fritt fall mot jorda og langt ute i rommet."""
    n = o.navn(o.fra + .01); s = scene(24, (.0008, .0012, .003), "None", .4); himmelrom(s); X = (-2.35, 2.35); R = [Rom(s, f) for f in ((.22, .32, .34), (.24, .29, .38))]; [setattr(q.g, "location", (x, 0, 0)) for q, x in zip(R, X)]; TF = 2.3; sk = []; NG = 6
    if n == "likt":
        gr = s.stoff((.020, .060, .028), 0, .9); s.dreid([(0, -.55), (1.6, -.50), (2.15, -.22), (2.2, -.09), (0, -.09)], gr, 72, (X[0], 0, 0)); traer(s, [], 1); k = Rakett(s, R[1])
        for q in R: gh = [s.kule(RB * .97, (q.X, -.02, HH - (HH - RB) * (j / (NG - 1)) ** 2), s.stoff((1, .55, .04), 0, .5, .25, None, .30), 24, q.g) for j in range(NG)]; [setattr(b, "visible_shadow", False) for b in gh]; sk.append(gh)
    else: vipp(jordklode(s, 26, (-13, 22, -30.5), 150))
    def sett(t):
        i = t - o.fra; s.merker = {}
        if n == "likt":
            k.brenn(t); f = (i - 2.4) / TF
            for q, gh in zip(R, sk): q.staa(mellom(i, 2.3, 2.55), mellom(i, 2.4, 3.0)); q.ball(fallhoyde(f)); [setattr(b, "hide_render", bool(f <= j / (NG - 1) + .02)) for j, b in enumerate(gh)]
            s.merker = {"på jorda": (X[0], -1.2, -.62, 1), "i raketten": (X[1], -1.9, -.62, 1)}; az, el, av, z = bane([(o.fra, -88, 3, 13.2, 1.00), (o.til, -92, 2, 12.2, 1.04)], t)
        else:
            for q, f in zip(R, (0, 2.1)): q.sveve(i, f)
            R[0].g.location.z = R[1].g.location.z = 0; s.merker = {"fritt fall mot jorda": (X[0], -1.2, -.42, 1), "langt ute i rommet": (X[1], -1.2, -.42, 1)}; az, el, av, z = bane([(o.fra, -92, 2, 13.2, .98), (o.til, -88, 3, 12.2, .98)], t)
        s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40)
    return s, sett
def sola(o):
    """Lyset fra en stjerne bøyes av ved sola. Månen dekker sola sett fra jorda. Vinkelen er overdrevet flere tusen ganger."""
    s = scene(24, (.0008, .0012, .003), "None", .4); s.stjerner(1500, seed=12); m = Overflate(*SOL, skala=2.4, styrke=1.0); s.kule(1.25, (0, 0, 0), m.m, 96); ko = Glod(s, (1, .55, .18), 5); j = vipp(jordklode(s, .42, (6.3, 0, -.52), 160)); mg = s.stoff((.32, .32, .34), 0, .9); s.kule(.12, (5.0, 0, -.41), mg, 32); s.lampe((-2, -9, 6), (6, 0, 0), 60, 2, (.7, .8, 1)); li = bpy.data.lights.new("p", "POINT"); li.color = (1, .85, .6); li.energy = 1500; li.shadow_soft_size = 1.2; s.nytt("p", li).location = (1.9, 0, .1); E = V((5.92, 0, -.36)); K = V((0, 0, 1.42)); A = V((-7.2, 0, 1.42)); ut = (E - K).normalized(); eks = K - ut * 6.6; stj = s.kule(.075, A, s.lys_stoff((.85, .92, 1), 4), 20); g1, g2 = Glod(s, (.6, .8, 1), 4), Glod(s, (1, .75, .3), 4); st2 = s.kule(.07, eks, s.lys_stoff((1, .85, .5), 3), 20); la = s.strek(240, .018, s.lys_stoff((1, .82, .30), 1.3)); b = 1.0
    x = np.linspace(-1, 1, 240); vei = [A.lerp(K, w / .5) if w < .5 else K.lerp(E, (w - .5) / .5) for w in np.linspace(0, 1, 240)]; vei = np.array(vei); ky = np.ones(41) / 41; pad = np.pad(vei, ((20, 20), (0, 0)), "edge"); my = np.stack([np.convolve(pad[:, c], ky, "valid") for c in range(3)], 1); my[:21], my[-21:] = vei[:21], vei[-21:]; dash = stiplet(s, E, eks, .012, s.lys_stoff((1, .72, .25), .8), 46)
    def sett(t):
        i = t - o.fra; ko.sett((0, -.1, 0), 2.7, .75); m.tid(t) if hasattr(m, "tid") else None; u = klem((i - 5.6) / 2.6); g1.sett(A, .34, .9); n_ = max(2, int(240 * u)); la.sett(my[:n_], None, u > .01); w = mellom(i, 8.6, 10.2); [setattr(q, "hide_render", bool(k_ / 46 >= w)) for k_, q in enumerate(dash)]; g2.sett(eks, .34, .8 * mellom(i, 10.0, 10.6)); st2.hide_render = bool(i < 10.0)
        s.merker = {"stjerna": (A.x + .2, 0, A.z - .50, mellom(i, .8, 1.6)), "ser ut til å stå her": (eks.x + 1.3, 0, eks.z + .42, mellom(i, 10.2, 11.0)), "sola": (0, 0, -1.65, mellom(i, .8, 1.6)), "jorda": (6.3, 0, -1.25, mellom(i, .8, 1.6)), "månen": (4.75, 0, -.80, mellom(i, .8, 1.6))}
        az, el, av = bane([(o.fra, -84, 7, 19.0), (o.til, -91, 3, 18.0)], t); s.se(rundt(az, el, av, (-.3, 0, .75)), (-.3, 0, .75), 40)
    return s, sett
OPPTAK = [("apning", "apning", inne), ("jorda", "jorda", inne), ("rakett", "rakett", rakett), ("utenfra", "utenfra", rakett), ("likt", "likt", toRom), ("fall", "fall", toRom), ("lys", "lys", rakett), ("bue", "bue", rakett), ("jordlys", "jordlys", inne), ("liten", "liten", sola), ("husk", "husk", rakett)]
