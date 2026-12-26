"""Scenene til «Kraft og motkraft». Rendres av film_motor.py. Kraftpila har samme farge som gjenstanden den virker på:
blått på astronauten, raketten, boka og bilen (det vi ser på), og oransje på satellitten, gassen, bordet, veien og jorda."""
from f1_felles import *
from jord_stoff import jord
uten = lambda *v: [setattr(q, "visible_shadow", False) for p in v for q in (p.k, p.hode)]   # piler kaster ikke skygge
BLAAP, ORAP = (.03, .30, 1.0), (1.0, .20, .02)
def jordklode(s, r, sted, vri=172):
    jm = jord(s); prins(jm)["Roughness"].default_value = .95; prins(jm)["Specular IOR Level"].default_value = .12; j = s.kule(r, sted, jm, 200); j.rotation_euler = (0, 0, math.radians(vri)); m, l = nytt_stoff("luft"); v = node(m, "ShaderNodeLayerWeight", Blend=.25); c = rampe(m, (.0, (0, 0, 0)), (.55, (.02, .09, .30)), (.85, (.12, .38, 1.0)), (1, (0, 0, 0))); l.new(v.outputs["Facing"], c.inputs[0]); e = node(m, "ShaderNodeEmission", Strength=.7); l.new(c.outputs[0], e.inputs[0]); a = node(m, "ShaderNodeAddShader"); tr = node(m, "ShaderNodeBsdfTransparent"); l.new(e.outputs[0], a.inputs[0]); l.new(tr.outputs[0], a.inputs[1]); ut = node(m, "ShaderNodeOutputMaterial"); l.new(a.outputs[0], ut.inputs[0]); o = s.kule(r * 1.025, sted, m, 200); o.visible_shadow = False; return j
def kapsel(s, a, b, r, mat, g):
    a, b = Vector(a), Vector(b); s.ror([a, b], r, mat, forelder=g); s.kule(r, a, mat, 20, g); s.kule(r, b, mat, 20, g)
class Astronaut:
    """Ser mot +x. arm(u): 1 er strake armer framover, 0 er bøyde."""
    def __init__(a, s):
        g = a.g = gruppe(s); h = s.stoff((.80, .82, .86), 0, .55); mo = s.stoff((.10, .12, .17), .1, .5); bl = s.stoff((.05, .26, .80), 0, .4); gu = s.stoff((.95, .55, .10), 1, .08)
        s.boks((.52, .72, .86), (0, 0, 0), h, .20, g); s.boks((.34, .66, .92), (-.40, 0, .06), h, .10, g); s.boks((.06, .34, .22), (.27, 0, .04), mo, .02, g); [s.boks((.02, .05, .05), (.305, y, .06), s.lys_stoff(f, 1.2), 0, g) for y, f in ((-.09, (1, .2, .1)), (0, (.2, 1, .4)), (.09, (.2, .6, 1)))]
        s.kule(.36, (.02, 0, .70), h, 40, g); v = s.kule(.30, (.11, 0, .71), gu, 40, g); v.scale = (.95, .92, .82)
        for y in (-1, 1): s.ror([(0, y * .44, .20), (0, y * .30, .20)], .135, bl, forelder=g); s.boks((.05, .02, .30), (.02, y * .37, -.10), bl, 0, g)
        for y, k in ((-.19, .10), (.19, -.06)): kapsel(s, (0, y, -.44), (.14 + k, y, -.92), .165, h, g); kapsel(s, (.14 + k, y, -.92), (-.10 + k, y, -1.36), .15, h, g); s.boks((.38, .22, .16), (-.03 + k, y, -1.50), mo, .06, g)
        a.arm_ = [(s.strek(2, .125, h), s.strek(2, .115, h), s.kule(.125, (0, 0, 0), h, 20, g), s.kule(.135, (0, 0, 0), mo, 20, g), y) for y in (-.42, .42)]
        for o1, o2, *_ in a.arm_: o1.o.parent = o2.o.parent = g
        a.arm(1)
    def arm(a, u):
        for o1, o2, k, h, y in a.arm_:
            sk = Vector((.05, y, .22)); ha = Vector((.42 + .52 * u, y * .75, .16)); L = .50; d = (ha - sk).length; m = (sk + ha) / 2 + Vector((0, math.copysign(.35, y), -1)).normalized() * math.sqrt(max(0, L * L - d * d / 4)); o1.sett([sk, m]); o2.sett([m, ha]); k.location = m; h.location = ha
def satellitt(s):
    g = gruppe(s); fo = s.stoff((.90, .50, .12), .9, .22); mo = s.stoff((.06, .07, .10), .3, .4); s.boks((1.5, 1.5, 1.7), (0, 0, 0), fo, .05, g); [s.boks(b_, q_, mo, .01, g) for b_, q_ in [((1.56, 1.56, .10), (0, 0, z)) for z in (-.82, .82)] + [((.10, 1.56, 1.7), (x, 0, 0)) for x in (-.74, .74)]]; s.boks((.62, .04, .40), (.0, -.76, .28), s.stoff((.75, .78, .84), .3, .35), .02, g); [s.boks((.34, .04, .06), (-.14, -.76, -.25 - .14 * k), mo, 0, g) for k in range(3)]; pa = s.stoff((.02, .05, .24), .4, .18)
    for z in (-1, 1):
        s.ror([(0, 0, z * .85), (0, 0, z * 1.35)], .05, mo, forelder=g); s.boks((1.5, .06, 2.6), (0, 0, z * 2.65), pa, 0, g); [s.boks((1.52, .075, .025), (0, 0, z * (1.35 + .52 * k)), s.stoff((.6, .65, .75), .8, .3), 0, g) for k in range(6)]; s.boks((.025, .075, 2.6), (0, 0, z * 2.65), s.stoff((.6, .65, .75), .8, .3), 0, g)
    s.dreid([(.0, .02), (.30, .06), (.52, .20), (.60, .32), (.57, .32), (.50, .23), (.28, .10), (0, .06)], s.stoff((.85, .87, .9), .2, .35), 48, (.75, -.2, .1), g, akse="x"); s.ror([(.75, -.2, .1), (1.25, -.2, .1)], .025, mo, forelder=g); return g
def rom(o):
    n = o.navn(o.fra + .01); s = scene(24, (.0006, .0009, .0022), "None", .45); s.stjerner(1800, seed=12); jordklode(s, 30, (6, 34, -30.5), 150).rotation_euler = (1.05, 0, math.radians(20)); s.lampe((-7, -8, 7), (0, 0, 0), 3.6, .01, (1, .97, .92), True); s.lampe((6, -8, -5), (0, 0, 0), .55, .5, (.35, .55, 1), True); a, sat = Astronaut(s), satellitt(s); a.g.scale = (1.12,) * 3; p1, p2 = s.vektor(.060, s.lys_stoff(BLAAP, .95)), s.vektor(.060, s.lys_stoff(ORAP, .95)); uten(p1, p2); T = {k: o.S[k]["fra"] for k in ("dytt", "hver", "masse")}; A0, S0 = Vector((-1.40, 0, 0)), Vector((.0, 0, .1)); KA, KS = .80, .20   # 150 kg og 600 kg: fartene er som 4 til 1
    hl = [s.lampe((-4, -6, 4), (-1.85, 0, 0), 0, 2, (.5, .7, 1)), s.lampe((3, -6, 4), (.8, 0, 0), 0, 2, (1, .7, .4))]
    def sett(t):
        i = t - o.fra; s.merker = {}
        if n == "apning": f = max(0, i - 2.6); dy = min(f, .9); x = .25 * dy * dy + .45 * max(0, f - .9); az, el, av, mx, z = bane([(o.fra, -80, 8, 9.6, -.5, .1), (o.til, -96, 5, 12.5, -.9, 0)], t); u = klem(f / 1.0); g1 = g2 = 0
        elif n == "husk": x = .30 * i; u = 1; az, el, av, mx, z = bane([(o.fra, -84, 10, 11.5, -.9, .1), (o.til, -98, 6, 14.5, -1.4, 0)], t); g1 = g2 = 0
        else:
            f = max(0, t - T["masse"] - .5); dy = min(f, .9); x = .15 + .25 * dy * dy + .45 * max(0, f - .9); u = .2 + .8 * klem(f / .8); g2, g1 = mellom(t, T["dytt"] + .6, T["dytt"] + 1.8), mellom(t, T["dytt"] + 3.6, T["dytt"] + 4.8); b = 1 - mellom(f, .7, 1.1); g1, g2 = g1 * b, g2 * b; az, el, av, mx, z = bane([(o.fra, -96, 5, 10.2, -.5, .42), (T["hver"], -90, 7, 10.0, -.5, .42), (T["masse"], -88, 7, 10.2, -.5, .42), (o.til, -90, 6, 14.0, -1.4, 0)], t)
        pa, ps = A0 - Vector((KA * x * 1.35, 0, 0)), S0 + Vector((KS * x * 1.35, 0, 0)); a.g.location = pa; a.g.rotation_euler = (0, -.03 * x, 0); sat.location = ps + Vector((.05, 0, 0)); sat.rotation_euler = (0, .008 * x, 0); a.arm(min(1, 2.32 * x))   # hendene følger satellitten til armene er strake
        if n in ("dytt",):
            h1, h2 = puls(t, T["hver"] + 4.4, T["hver"] + 7.4, .4, .4), puls(t, T["hver"] + 2.0, T["hver"] + 4.6, .4, .4); st1, st2 = 1 + .35 * h1, 1 + .35 * h2; k = Vector((-.72, 0, .16)) + (pa - A0) * .5
            e1 = p1.sett(pa + Vector((-.1, -.75, 1.30)), Vector((-1.7 * g1, 0, 0)), st1); e2 = p2.sett(ps + Vector((-.35, -.95, 1.30)), Vector((1.7 * g2, 0, 0)), st2); s.merker = {"på astronauten": (*(e1 + Vector((.7, 0, .30))), g1), "på satellitten": (*(e2 + Vector((-.7, 0, .30))), g2)}; hl[0].data.energy = 420 * h1; hl[1].data.energy = 420 * h2
            if t > T["masse"] + 1.8: w = mellom(t, T["masse"] + 1.8, T["masse"] + 2.6); s.merker = {"150 kg": (*(pa + Vector((0, 0, -2.2))), w), "600 kg": (*(ps + Vector((1.9, 0, -1.5))), w)}
        else: p1.sett((0, 0, 0), (0, 0, 0)); p2.sett((0, 0, 0), (0, 0, 0))
        s.se(rundt(az, el, av, (mx, 0, z)), (mx, 0, z), 40)
    return s, sett
def rakett(o):
    s = scene(24, (.0006, .0009, .0022), "None", .4); s.stjerner(2200, seed=31); s.lampe((-5, -9, 6), (0, 0, 0), 3.4, .01, (1, .97, .92), True); s.lampe((5, -7, -5), (0, 0, 0), .5, .5, (.4, .55, 1), True); g = gruppe(s); h, bl, mo, me = s.stoff((.82, .84, .88), .1, .35), s.stoff((.05, .22, .72), .1, .35), s.stoff((.05, .06, .09), .4, .35), s.stoff((.45, .47, .52), .95, .25)
    pr = [(0, 2.55)] + [(.62 * math.sin(k * math.pi / 2), .9 + 1.65 * math.cos(k * math.pi / 2)) for k in np.linspace(.12, 1, 20)] + [(.62, -1.7), (.52, -1.9), (0, -1.9)]; s.dreid(pr[::-1], h, 72, forelder=g, akse="x"); [s.dreid([(.625, a), (.635, a), (.635, b), (.625, b)], bl, 72, forelder=g, akse="x") for a, b in ((-1.5, -1.25), (.55, .75))]
    for w in (90, 210, 330): c, d = math.cos(math.radians(w)), math.sin(math.radians(w)); q = [(-.75, .60), (-1.55, 1.25), (-2.05, 1.25), (-1.85, .55)]; N = Vector((0, -d, c)) * .035; s.flate([Vector((x, r * c, r * d)) + N * k for k in (-1, 1) for x, r in q], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], bl, forelder=g)
    s.dreid([(.20, -1.88), (.24, -2.05), (.42, -2.45), (.39, -2.45), (.20, -2.05)], me, 48, forelder=g, akse="x"); s.kule(.24, (1.15, -.50, .12), s.stoff((.03, .10, .22), .3, .06, .25, (.2, .55, 1)), 32, g); q = s.ror([(1.15 + .27 * math.cos(a), -.60, .12 + .27 * math.sin(a)) for a in np.linspace(0, 6.28, 40, endpoint=False)], .035, me, True, forelder=g)
    m, l = nytt_stoff("flamme"); tc = node(m, "ShaderNodeTexCoord"); sp = node(m, "ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sp.inputs[0]); lw = node(m, "ShaderNodeLayerWeight", Blend=.5); x_ = matte(m, "MULTIPLY_ADD", sp.outputs[0], 1 / 3.2, 1.0); ram = rampe(m, (.0, (.9, .10, .01)), (.55, (1, .38, .05)), (1, (1, .85, .55))); l.new(x_.outputs[0], ram.inputs[0]); st = matte(m, "MULTIPLY", matte(m, "POWER", matte(m, "SUBTRACT", 1.0, lw.outputs["Facing"]).outputs[0], 1.6).outputs[0], matte(m, "POWER", matte(m, "MAXIMUM", x_.outputs[0], 0.0).outputs[0], 3.0).outputs[0]); sty = matte(m, "MULTIPLY", st.outputs[0], 2.0); e = node(m, "ShaderNodeEmission"); l.new(ram.outputs[0], e.inputs[0]); l.new(sty.outputs[0], e.inputs[1]); ad, tr, ut = node(m, "ShaderNodeAddShader"), node(m, "ShaderNodeBsdfTransparent"), node(m, "ShaderNodeOutputMaterial"); l.new(e.outputs[0], ad.inputs[0]); l.new(tr.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], ut.inputs[0]); fl = s.dreid([(.36 + .50 * (k / 24) ** .8 * (1 - .25 * k / 24), -3.2 * k / 24) for k in range(25)], m, 64, forelder=g, akse="x"); fl.location = (-2.42, 0, 0); fl.visible_shadow = False
    rn = np.random.default_rng(6); n = 130; pk = Kuler(s, n, .055, s.lys_stoff((1, .42, .08), 1.6), 10); pk.skygge(False); r0 = rn.uniform(0, 6.28, n); ra = rn.uniform(0, 1, n) ** .5; li = bpy.data.lights.new("p", "POINT"); li.color = (1, .55, .2); li.shadow_soft_size = .3; lo = s.nytt("p", li, forelder=g); lo.location = (-3.2, 0, 0); p1, p2 = s.vektor(.075, s.lys_stoff(BLAAP, .95)), s.vektor(.075, s.lys_stoff(ORAP, .95)); uten(p1, p2); T1 = o.S["gass"]["fra"]
    def sett(t):
        i = t - o.fra; f = t - T1; u = mellom(f, .3, .8); x = -.6 + (.35 * max(0, f - .4) ** 2 * .22); g.location = (x, 0, 0); g.rotation_euler = (.25 * math.sin(.2 * i), 0, 0); fl.hide_render = u < .02; fl.scale = (u * (1 + .05 * math.sin(45 * t) + .03 * math.sin(71 * t)), 1, 1); sty.inputs[1].default_value = 2.0 * u; li.energy = 260 * u; s.merker = {}
        for k in range(n): a = (t * 1.35 + k / n * 1.0 * 7) % 1.0; af = f - .4 - a / 1.35; r = (.15 + 1.0 * a) * ra[k]; pk.flytt(k, (x - 2.5 - 8.5 * a, r * math.cos(r0[k]), r * math.sin(r0[k])), (1 - .5 * a) if af > 0 else 0)
        a, b = mellom(f, 1.0, 1.9), mellom(f, 3.2, 4.1); e2 = p2.sett((x - 2.9, -.6, 1.25), (-1.9 * a, 0, 0)); e1 = p1.sett((x - .2, -.6, 1.25), (1.9 * b, 0, 0)); s.merker = {"på gassen": (e2.x + .8, -.6, 1.62, a), "på raketten": (e1.x - .8, -.6, 1.62, b)}
        az, el, av, mx = bane([(o.fra, -58, 10, 10.5, .4), (T1 + .5, -84, 8, 12.4, -.6), (o.til, -94, 6, 13.6, -.9)], t); s.se(rundt(az, el, av, (mx + .8 * max(0, x + .6), 0, 0)), (mx + .8 * max(0, x + .6), 0, .12), 40)
    return s, sett
def bok(o):
    s = scene(24, (.010, .012, .018), "None", .25); s.lampe((-4, -5, 6), (0, 0, 0), 520, 3, (1, .93, .84)); s.lampe((5, -2, 4), (0, 0, 0), 220, 4, (.65, .8, 1)); s.lampe((0, 6, 4), (0, 0, 1), 200, 4, (.8, .88, 1)); T = {k: o.S[k]["fra"] for k in ("bok", "nei", "par1", "par2") if k in o.S}
    tre = s.stoff((.30, .13, .05), 0, .42); no = tre.node_tree; nz = no.nodes.new("ShaderNodeTexNoise"); mp = no.nodes.new("ShaderNodeMapping"); tc = no.nodes.new("ShaderNodeTexCoord"); no.links.new(tc.outputs["Object"], mp.inputs[0]); mp.inputs["Scale"].default_value = (.7, 9, 9); no.links.new(mp.outputs[0], nz.inputs["Vector"]); nz.inputs["Detail"].default_value = 6; rr = rampe(tre, (.35, (.16, .062, .022)), (.65, (.42, .20, .085))); no.links.new(nz.outputs[0], rr.inputs[0]); no.links.new(rr.outputs[0], prins(tre)["Base Color"])
    bo = gruppe(s); s.boks((6.4, 1.62, .16), (0, 0, -.08), tre, .04, bo); [s.boks((.20, .20, 2.4), (x, y, -1.36), tre, .03, bo) for x in (-2.95, 2.95) for y in (-.62, .62)]
    b = gruppe(s); per, ark = s.stoff((.045, .20, .72), 0, .38), s.stoff((.86, .82, .72), 0, .8); s.boks((1.9, 1.35, .05), (0, 0, .025), per, .015, b); s.boks((1.9, 1.35, .05), (0, 0, .395), per, .015, b); s.boks((1.80, 1.25, .32), (.03, .0, .21), ark, 0, b); s.boks((.05, 1.35, .42), (-.94, 0, .21), per, .02, b); [s.boks((1.802, 1.252, .004), (.03, 0, .08 + .035 * k), s.stoff((.55, .52, .45), 0, .9), 0, b) for k in range(8)]; s.boks((1.0, .10, .012), (.05, -.25, .425), s.stoff((.9, .75, .3), .7, .3), 0, b); s.boks((1.0, .06, .012), (.05, -.02, .425), s.stoff((.9, .75, .3), .7, .3), 0, b)
    mb, mo, mn = s.lys_stoff(BLAAP, .95), s.lys_stoff(ORAP, .95), s.lys_stoff((.80, .84, .92), 1.0); G, N, GN, NN, R, M = s.vektor(.048, mb), s.vektor(.048, mb), s.vektor(.048, mn), s.vektor(.048, mn), s.vektor(.048, mo), s.vektor(.048, mb)
    s.boks((60, 60, .1), (0, 0, -2.62), s.stoff((.022, .028, .042), 0, .4), 0)
    def sett(t):
        i = t - o.fra; loft = .50 * mellom(t, T["par1"] + .2, T["par1"] + 1.5); b.location = (0, 0, loft); b.rotation_euler = (0, 0, .06); g, n = mellom(t, o.fra + 1.6, o.fra + 2.5), mellom(t, o.fra + 3.0, o.fra + 3.9); k = mellom(t, T["nei"] + .6, T["nei"] + 1.4); bort = 1 - mellom(t, T["par1"], T["par1"] + .5); pa = t >= T["par1"]; y = -.92; L = 1.0; s.merker = {}
        c = Vector((-.30, y, .22 + loft)); d = Vector((.30, y, .02 + loft)); x1 = GN.sett(c, (0, 0, -L * g * (k < .5))); x2 = NN.sett(d, (0, 0, L * n * (k < .5))); G.sett(c, (0, 0, -L * g * bort * (k >= .5))); 
        a1, a2 = mellom(t, T["par1"] + 1.4, T["par1"] + 2.3), mellom(t, T["par1"] + 3.6, T["par1"] + 4.5)
        N.sett(d, (0, 0, L * n * (bort if not pa else 0) * (k >= .5))); M.sett((-.05, y, loft + .02), (0, 0, .90 * a1)); R.sett((-.05, -.92, -.04), (0, 0, -.90 * a2)); s.merker = {"G": (-.60, y, -.62, g * bort), "N": (.60, y, .90, n * bort)} if t < T["par1"] + .5 else {"på boka": (.42, y, loft + .78, a1), "på bordet": (.48, y, -.74, a2)}
        az, el, av, z = bane([(o.fra, -70, 18, 7.8, .08), (T["nei"], -88, 11, 7.5, .06), (T["par1"], -90, 8, 7.8, .16), (o.til, -94, 7, 8.2, .22)], t); s.se(rundt(az, el, av, (0, 0, z)), (0, 0, z), 40)
    return s, sett
def jorda(o):
    """Bordet krymper bort, og vi ser hele jorda. Boka og bordet er tegnet kolossalt mye større enn jorda tilsier."""
    s = scene(24, (.0006, .0009, .0022), "None", .4); s.stjerner(1800, seed=12); jordklode(s, 2.0, (0, 0, -2.0), 165); s.lampe((-7, -8, 7), (0, 0, 0), 3.4, .01, (1, .97, .92), True); s.lampe((6, -8, -5), (0, 0, 0), .45, .5, (.4, .6, 1), True); g = gruppe(s); tre = s.stoff((.32, .15, .06), 0, .45); s.boks((1.5, .8, .06), (0, 0, .62), tre, .015, g); [s.boks((.07, .07, .62), (x, y, .30), tre, .01, g) for x in (-.66, .66) for y in (-.32, .32)]; per, ark = s.stoff((.045, .20, .72), 0, .38), s.stoff((.86, .82, .72), 0, .8); s.boks((.62, .46, .03), (0, 0, .665), per, .008, g); s.boks((.58, .43, .10), (.01, 0, .73), ark, 0, g); s.boks((.62, .46, .03), (0, 0, .795), per, .008, g); g.scale = (.62,) * 3
    p1, p2 = s.vektor(.030, s.lys_stoff(BLAAP, .95)), s.vektor(.030, s.lys_stoff(ORAP, .95)); uten(p1, p2); sen = s.kule(.055, (0, -2.12, -2.0), s.lys_stoff(ORAP, .95), 20)
    def sett(t):
        i = t - o.fra; av, z, el = bane([(o.fra, 3.4, .42, 10), (o.fra + 1.2, 3.8, .35, 10), (o.fra + 4.6, 10.8, -1.12, 4), (o.til, 11.6, -1.15, 3)], t); s.se(rundt(-90, el, av, (0, 0, z)), (0, 0, z), 40); a, b = mellom(t, o.fra + 1.2, o.fra + 2.2), mellom(t, o.fra + 4.6, o.fra + 5.6); e1 = p1.sett((0, -.36, .44), (0, 0, -.95 * a)); e2 = p2.sett((0, -2.14, -2.0), (0, 0, .95 * b)); sen.hide_render = b < .05; s.merker = {"på boka": (.75, -.36, .22, a), "på jorda": (.55, -2.14, -1.35, b)}
    return s, sett
def bil(o):
    s = scene(24, (.03, .045, .08), "None", .2); s.lampe((-5, -7, 8), (0, 0, 0), 800, 4, (1, .95, .88)); s.lampe((6, -5, 3), (0, 0, 1), 260, 5, (.6, .78, 1)); s.lampe((0, 7, 5), (0, 0, 1), 420, 5, (.8, .88, 1)); R = 1.15; asf = s.stoff((.045, .048, .055), 0, .75); nt = asf.node_tree; nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 60; tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); nt.links.new(tc.outputs["Object"], mp.inputs[0]); nt.links.new(mp.outputs[0], nz.inputs["Vector"]); rr = rampe(asf, (.35, (.022, .024, .028)), (.70, (.13, .135, .15))); nt.links.new(nz.outputs[0], rr.inputs[0]); nt.links.new(rr.outputs[0], prins(asf)["Base Color"]); s.boks((60, 9, .3), (0, 1.5, -.15), asf, 0); st = [s.boks((1.6, .16, .012), (0, 2.6, .006), s.stoff((.85, .85, .8), 0, .6), 0) for _ in range(12)]
    gu = s.stoff((.018, .019, .022), 0, .65); fe = s.stoff((.62, .65, .70), .95, .2); la = s.stoff((.045, .20, .72), .35, .22); hj = []
    def hjul(x, y=0.0):
        g = gruppe(s, (x, y, R)); b = .36; s.dreid([(.74, -b * .8), (.80, -b), (1.06, -b), (R, -b * .72), (R, b * .72), (1.06, b), (.80, b), (.74, b * .8), (.74, -b * .8)], gu, 96, forelder=g).rotation_euler = (math.pi / 2, 0, 0)
        for k in range(44): w = 2 * math.pi * k / 44; q = s.boks((.10, .60, .035), (R * math.cos(w), 0, R * math.sin(w)), gu, .008, g); q.rotation_euler = (0, -w + math.pi / 2, .18)
        s.dreid([(.70, -.30), (.76, -.30), (.76, .30), (.70, .30), (.70, -.30)], fe, 72, forelder=g).rotation_euler = (math.pi / 2, 0, 0); s.dreid([(0, -.03), (.18, -.03), (.18, .30), (0, .34)], fe, 32, forelder=g).rotation_euler = (math.pi / 2, 0, 0)
        for k in range(5): w = 2 * math.pi * k / 5; q = s.boks((.60, .10, .15), (.42 * math.cos(w), -.24, .42 * math.sin(w)), fe, .03, g); q.rotation_euler = (0, -w, 0)
        hj.append(g)
    hjul(0); hjul(5.4); ka = s.nytt("bil", None); Y = .75
    pr = [(-4.2, .85), (-1.45, .75)] + [(1.42 * math.cos(w), R + 1.42 * math.sin(w)) for w in np.linspace(math.pi * 1.09, -.09 * math.pi, 26)] + [(3.98, .72)] + [(5.4 + 1.42 * math.cos(w), R + 1.42 * math.sin(w)) for w in np.linspace(math.pi * 1.09, -.09 * math.pi, 26)] + [(7.4, .8), (7.5, 1.7), (7.0, 2.35), (5.2, 2.85), (3.7, 4.0), (.4, 4.1), (-1.4, 3.0), (-4.2, 2.7)]; n = len(pr); s.flate([(x, y, z) for y in (-.30, 3.2) for x, z in pr], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)], la)
    p1, p2 = s.vektor(.060, s.lys_stoff(BLAAP, .95)), s.vektor(.060, s.lys_stoff(ORAP, .95)); uten(p1, p2)
    def sett(t):
        i = t - o.fra; f = max(0, i - .8); x = .5 * .9 * f * f if f < 4 else 7.2 + 3.6 * (f - 4); v = x; [setattr(g, "rotation_euler", (0, v / R, 0)) for g in hj]; mp.inputs["Location"].default_value = (v, 0, 0)
        for k, q in enumerate(st): q.location = ((k * 4 - v + 24) % 48 - 24, 2.6, .006)
        a, b = mellom(i, 1.6, 2.5), mellom(i, 4.0, 4.9); e2 = p2.sett((-.15, -.95, .10), (-1.7 * a, 0, 0)); e1 = p1.sett((.15, -.95, .36), (1.7 * b, 0, 0)); s.merker = {"på veien": (-2.28, -.95, .10, a), "på bilen": (2.28, -.95, .36, b)}; az, el, av, mx = bane([(o.fra, -72, 14, 9.5, .7), (o.til, -96, 8, 7.8, .15)], t); s.se(rundt(az, el, av, (mx, 0, 1.0)), (mx, 0, 1.0), 40)
    return s, sett
OPPTAK = [("apning", "apning", rom), ("dytt", "masse", rom), ("rakett", "gass", rakett), ("bok", "par1", bok), ("par2", "par2", jorda), ("bil", "bil", bil), ("husk", "husk", rom)]
