"""Rommene i Siste dråpe som er laget i Blender: motorrommet, prøvehylla i laboratoriet og forsøkene. Legges i film/spill/ som WebP av spill_rom.sh.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/spill_rom.py -- UTMAPPE [motor,hylle,hangar,kran,maanen,gruva,…]

Alt som beveger seg, tegnes av spillet oppå bildene (js/spill/draape-motor.js og draape-lab.js). Merkene (s.merker) blir til punkter i bildet, så
tegningen treffer. Motorrommet og hylla rendres både med og uten delene, og spillet setter sammen det eleven har funnet. SNAR=1 gir små prøvebilder."""
import os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from felles_scene import *
ut, hva = valg(); SNAR = bool(os.environ.get("SNAR")); pi = math.pi
B, H = (960, 540) if SNAR else (1920, 1080)
def sc(punkter=160, himmel=(.004, .006, .014)):
    s = Scene(B, H, 32 if SNAR else punkter, himmel, "AgX"); s.S.view_settings.look = "AgX - Medium High Contrast"; s.S.cycles.max_bounces = 8; s.S.cycles.sample_clamp_indirect = 4
    s.staal = s.stoff((.52, .56, .64), .9, .32); s.lyst = s.stoff((.62, .66, .76), .25, .4); s.mork = s.stoff((.05, .06, .10), .5, .45); s.svart = s.stoff((.012, .014, .022), .1, .5); s.kobber = s.stoff((.85, .36, .14), 1, .25); s.oransje = s.stoff((.80, .17, .035), .1, .35)
    s.vegg = s.stoff((.13, .17, .29), .35, .5); s.gul = s.stoff((.85, .48, .05), .1, .4); s.glass = s.stoff((.75, .90, 1), 0, .04, alfa=.13); s.skjerm = s.stoff((.004, .02, .03), 0, .15, .16, (.01, .10, .13)); s.rod = s.stoff((.55, .02, .03), .1, .35); s.blaa = s.stoff((.02, .08, .50), .1, .35); return s
def liggende(s, r, a, b, y, z, mat, kant=.0, n=96):
    k = kant; o = s.dreid([(0, a), (r - k, a), (r, a + k), (r, b - k), (r - k, b), (0, b)] if k else [(0, a), (r, a), (r, b), (0, b)], mat, n, (0, y, z), akse="x"); kant_(o); return o
def kant_(o, v=40): m = o.modifiers.new("kant", "EDGE_SPLIT"); m.split_angle = math.radians(v); return o
def staaende(s, r, h, sted, mat, kant=.0, n=96): k = kant; return kant_(s.dreid([(0, 0), (r - k, 0), (r, k), (r, h - k), (r - k, h), (0, h)] if k else [(0, 0), (r, 0), (r, h), (0, h)], mat, n, sted))
def ring(s, R, r, mat, sted, akse="x", n=72):
    x, y, z = sted; f = {"x": lambda c, q: (x, y + c, z + q), "y": lambda c, q: (x + c, y, z + q), "z": lambda c, q: (x + c, y + q, z)}[akse]; return s.ror([f(R * math.cos(2 * pi * i / n), R * math.sin(2 * pi * i / n)) for i in range(n)], r, mat, True)
def bolter(s, R, n, sted, mat, r=.05, akse="y", fram=-.05):
    x, y, z = sted
    for i in range(n): a = 2 * pi * (i + .5) / n; c, q = R * math.cos(a), R * math.sin(a); o = s.dreid([(0, 0), (r, 0), (r * .8, r), (0, r)], mat, 6, (x + c, y + fram, z + q) if akse == "y" else (x + fram, y + c, z + q)); o.rotation_euler = (pi / 2, 0, 0) if akse == "y" else (0, -pi / 2, 0)
def boyd(p, r=.35, n=8):
    """Rør med runde hjørner gjennom punktene."""
    p = [Vector(q) for q in p]; u = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]): v, w = (a - b).normalized(), (c - b).normalized(); q = min(r, (a - b).length / 2, (c - b).length / 2); A, C = b + v * q, b + w * q; u += [(1 - t) ** 2 * A + 2 * t * (1 - t) * b + t * t * C for t in [i / n for i in range(n + 1)]]
    return u + [p[-1]]
def stein(s, r, sted, mat, seed=1, flat=.8, ru=.22):
    import mathutils; g = mathutils.noise; o = s.kule(r, sted, mat, 40); [setattr(v, "co", v.co * (1 + ru * g.noise(v.co * (1.6 / r) + Vector((seed * 7, 0, 0))) + .07 * g.noise(v.co * (6 / r)) + .10 * g.cell(v.co * (2.4 / r)))) for v in o.data.vertices]; o.scale = (1, .9, flat); return o
def tekstur(m, skala, mork, lys, ruhet=0.0):
    t = m.node_tree; b = t.nodes["Principled BSDF"]; q = t.nodes.new("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = skala; q.inputs["Detail"].default_value = 8; c = t.nodes.new("ShaderNodeTexCoord"); t.links.new(c.outputs["Object"], q.inputs["Vector"]); r = t.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position, e[1].position = .34, .68; e[0].color, e[1].color = (*mork, 1), (*lys, 1); t.links.new(q.outputs["Fac"], r.inputs[0]); t.links.new(r.outputs[0], b.inputs["Base Color"])
    if ruhet: u = t.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = ruhet; u.inputs["Distance"].default_value = .05; t.links.new(q.outputs["Fac"], u.inputs["Height"]); t.links.new(u.outputs[0], b.inputs["Normal"])
    return m
def ny(s): n = set(bpy.data.objects); return lambda: [o for o in bpy.data.objects if o not in n]
def vis(l, v): [setattr(o, "hide_render", not v) for o in l]
def emi(m): n = m.node_tree.nodes; return (n["Emission"].inputs[1] if "Emission" in n else n["Principled BSDF"].inputs["Emission Strength"])

# ---------- Motorrommet ----------
def motor():
    s = sc(); s.se((0, -12.2, 3.15), (0, 0, 2.35), 32); Y = 3.4
    gulv = s.stoff((.10, .13, .21), .6, .3); s.boks((20, 14, .2), (0, -1, -.1), gulv, 0); [s.boks((.035, 14, .02), (x, -1, .005), s.svart, 0) for x in np.arange(-9, 9.1, 1.5)]; [s.boks((20, .035, .02), (0, y, .005), s.svart, 0) for y in np.arange(-6, 3.5, 1.5)]
    [s.boks((.5, .16, .012), (x, -3.35, .008), s.gul, 0) for x in np.arange(-9, 9.1, .9)]
    for i in range(-5, 6):
        for j in range(3): s.boks((1.72, .12, 1.72), (i * 1.8, Y + .1, .95 + j * 1.8), s.vegg, .05); [s.kule(.03, (i * 1.8 + a, Y + .03, .95 + j * 1.8 + b), s.staal, 8) for a in (-.76, .76) for b in (-.76, .76)]
    s.boks((20, .1, 6), (0, Y + .3, 3), s.svart, 0); s.boks((20, 14, .2), (0, -1, 5.9), s.mork, 0); [s.boks((.32, 8, .4), (x, 0, 5.6), s.lyst, .06) for x in (-7.2, -3.6, 0, 3.6, 7.2)]
    for x in (-8.1, 8.1): s.boks((.5, 1.0, 6), (x, 2.6, 3), s.lyst, .08); s.boks((.12, .06, 5.4), (x, 2.08, 3), s.oransje, .02)
    tak = s.lys_stoff((.80, .90, 1), 1.0); [s.boks((2.4, .22, .06), (x, y, 5.36), tak, .02) for x in (-5.4, -1.8, 1.8, 5.4) for y in (-2.2, 1.4)]
    nod = s.lys_stoff((1, .10, .03), 1.0); [(s.boks((.34, .12, .22), (x, Y - .02, 4.75), nod, .05), s.boks((.44, .08, .32), (x, Y + .02, 4.75), s.svart, .04)) for x in (-7.2, -2.7, 2.7, 7.2)]
    for z, r, m in ((5.05, .11, s.kobber), (4.72 + .02, .07, s.lyst)): s.ror([(-9, 3.05, z), (9, 3.05, z)], r, m); [ring(s, r * 1.25, .03, s.staal, (x, 3.05, z)) for x in np.arange(-8, 8.1, 2)]
    # Reaktoren: en liggende trykktank med glass på midten, der flammen vises
    zc, yc, DX = 2.55, 1.1, .75; M_ = ny(s); hvit = s.stoff((.72, .76, .86), .3, .26); [liggende(s, 1.0, a, b, yc, zc, hvit, .12) for a, b in ((-4.0, -1.55), (1.55, 3.7))]; [liggende(s, 1.10, a, a + .22, yc, zc, s.oransje, .03) for a in (-3.7, -1.8, 1.58, 3.3)]
    for x in (-1.69, 1.69): bolter(s, 1.02, 18, (x, yc, zc), s.staal, .06, "x", -.14 if x < 0 else .02)
    g = s.dreid([(.86, -1.6), (.86, 1.6)], s.glass, 96, (0, yc, zc), akse="x"); g.visible_shadow = False; [ring(s, .87, .035, s.staal, (x, yc, zc)) for x in (-1.5, 1.5)]
    plasma = s.lys_stoff((.16, .62, 1), 5); kjerne = s.lys_stoff((.85, .96, 1), 12); P = ny(s); s.dreid([(0, -1.58), (.20, -1.5), (.34, -.8), (.40, 0), (.34, .8), (.20, 1.5), (0, 1.58)], s.lys_stoff((.10, .50, 1), 2.2, .55), 64, (0, yc, zc), akse="x"); s.dreid([(0, -1.58), (.07, -1.5), (.15, 0), (.07, 1.5), (0, 1.58)], kjerne, 48, (0, yc, zc), akse="x"); pl = P()
    d = kant_(s.dreid([(.55, -4.0), (.62, -4.4), (.98, -5.15), (1.04, -5.2), (.94, -5.2), (.5, -4.4)], s.staal, 96, (0, yc, zc), akse="x")); [ring(s, .63 + .36 * k, .04, s.mork, (-4.4 - .75 * k, yc, zc)) for k in (.15, .4, .65, .9)]
    for x in (-3.0, 2.7): s.boks((.5, 1.3, 1.6), (x, yc, .8), s.lyst, .08); s.boks((.9, 1.6, .16), (x, yc, .08), s.mork, .04)
    for x, m in ((-2.4, s.kobber), (-3.4, s.staal), (2.2, s.kobber), (3.1, s.staal)): s.ror(boyd([(x, yc, zc + .9), (x, yc, 4.3), (x + .5 * np.sign(x), 2.9, 4.3), (x + .5 * np.sign(x), 3.0, 5.0)]), .10, m)
    for o in M_(): o.location.x += DX
    # Styrepulten i midten foran er lav, så den ikke dekker reaktoren
    s.boks((1.7, .7, .75), (.35, -2.2, .375), s.mork, .06); q = s.boks((1.6, .62, .06), (.35, -2.25, .82), s.skjerm, .02); q.rotation_euler = (.5, 0, 0)
    # Røroppleggene står alltid. Delene kobles på dem.
    s.ror(boyd([(-6.0, .2, .45), (-7.6, .2, .45), (-9, .2, .45)]), .13, s.staal); s.ror(boyd([(-4.55, .2, .9), (-3.0, .2, .9), (-3.0, .9, .9), (-3.0, 1.0, 1.8)]), .11, s.kobber); s.ror(boyd([(4.3, yc, zc), (4.72, yc, zc), (4.72, 1.2, 1.0), (5.0, 1.2, 1.0)]), .12, s.kobber)
    s.boks((2.2, 1.6, .14), (-5.4, .1, .07), s.lyst, .03); s.boks((2.3, 2.1, .14), (5.9, 1.2, .07), s.lyst, .03); s.boks((1.8, 1.3, .12), (-2.0, -1.5, .06), s.lyst, .03); s.boks((2.1, 1.1, .12), (3.0, -1.5, .06), s.lyst, .03)
    # Uten plata: et hull i skroget, med en nødplate av teip
    tom = ny(s); hu = s.dreid([(0, 0), (.62, 0)], s.lys_stoff((.004, .006, .015), 1), 11, (-6.35, 3.2, 3.55)); hu.rotation_euler = (pi / 2, 0, .2); [s.boks((1.9, .02, .22), (-6.35 + a, 3.17, 3.55 + b), s.stoff((.35, .36, .40), 0, .6), 0).__setattr__("rotation_euler", (0, v, 0)) for a, b, v in ((0, .25, .3), (.1, -.2, -.35), (-.05, .02, 1.2))]; uten = tom()
    n = ny(s); titan = s.stoff((.66, .68, .74), .95, .28); pl_ = kant_(s.dreid([(0, 0), (.98, 0), (1.05, .07), (0, .12)], titan, 96, (-6.35, 3.32, 3.55))); pl_.rotation_euler = (pi / 2, 0, 0); ring(s, .80, .02, s.mork, (-6.35, 3.21, 3.55), "y"); bolter(s, .91, 10, (-6.35, 3.22, 3.55), s.staal, .075); s.merker["plata"] = (-6.35, 3.2, 3.55)
    # Pumpa
    liggende(s, .52, -5.95, -5.0, .1, .72, s.stoff((.04, .42, .36), .3, .3), .08); [liggende(s, .55, x, x + .05, .1, .72, s.mork) for x in np.arange(-5.8, -5.1, .14)]; o = kant_(s.dreid([(0, -.28), (.62, -.28), (.70, -.18), (.70, .18), (.62, .28), (0, .28)], s.lyst, 72, (-4.72, .1, .75), akse="y" if False else "x")); bolter(s, .55, 8, (-4.42, .1, .75), s.staal, .05, "x", 0); s.boks((1.6, .8, .16), (-5.3, .1, .22), s.mork, .03); s.boks((.4, .3, .34), (-5.45, .1, 1.34), s.oransje, .04)
    m = s.dreid([(0, 0), (.27, 0), (.27, .08), (0, .08)], s.stoff((.9, .92, .96), 0, .3), 48, (-4.72, -.42, 1.62)); m.rotation_euler = (pi / 2, 0, 0); ring(s, .28, .035, s.gul, (-4.72, -.5, 1.62), "y"); s.ror([(-4.72, -.40, 1.4), (-4.72, -.40, 1.2), (-4.72, 0, 1.2)], .04, s.kobber); s.merker["pumpa"] = (-5.2, -.3, .8); s.merker["maaler"] = (-4.72, -.52, 1.62); s.merker["maaler-r"] = (-4.46, -.52, 1.62)
    # Tanken
    kant_(s.dreid([(0, .2), (.55, .2), (.95, .55), (.95, 3.5), (.55, 3.85), (0, 3.9)], hvit, 96, (5.9, 1.2, 0))); [ring(s, .97, .05, s.oransje, (5.9, 1.2, z), "z") for z in (.75, 3.3)]; s.boks((.34, .1, 2.0), (5.9, .24, 2.0), s.mork, .04); s.boks((.20, .06, 1.8), (5.9, .19, 2.0), s.skjerm, .02); s.ror(boyd([(5.9, 1.2, 3.8), (5.9, 1.2, 4.6), (5.9, 3.0, 4.6)]), .1, s.kobber); s.merker["tanken"] = (5.9, .2, 2.0); s.merker["tank0"] = (5.9, .15, 1.12); s.merker["tank1"] = (5.9, .15, 2.88)
    # Spolen rundt glasset
    for x in (DX - 1.12, DX - .56, DX, DX + .56, DX + 1.12): [ring(s, 1.02 + .07 * k, .045, s.kobber, (x + e, yc, zc)) for k in range(2) for e in (-.09, 0, .09)]; ring(s, 1.17, .03, s.staal, (x, yc, zc))
    for a in (.5, 2.64, 3.9, 5.5): s.ror([(DX - 1.4, yc + 1.2 * math.cos(a), zc + 1.2 * math.sin(a)), (DX + 1.4, yc + 1.2 * math.cos(a), zc + 1.2 * math.sin(a))], .04, s.staal)
    s.merker["spolen"] = (DX, .1, zc); s.merker["glass0"] = (DX - 1.5, yc, zc); s.merker["glass1"] = (DX + 1.5, yc, zc)
    # Drivstoffet: røde flasker på rad
    for x in (2.35, 2.78, 3.22, 3.65): kant_(s.dreid([(0, 0), (.19, 0), (.20, .03), (.20, .92), (.14, 1.06), (.06, 1.12), (.06, 1.22), (0, 1.22)], s.rod, 48, (x, -1.5, .12))); ring(s, .205, .02, s.staal, (x, -1.5, .75), "z"); s.dreid([(0, 0), (.08, 0), (.08, .06), (0, .06)], s.gul, 20, (x, -1.5, 1.32))
    s.boks((1.75, .06, .10), (3.0, -1.73, .72), s.staal, .02); s.merker["drivstoff"] = (3.0, -1.6, .75)
    # Generatoren: en spole mellom to magneter
    s.boks((1.5, .9, .12), (-2.0, -1.5, .18), s.mork, .03); s.boks((.36, .8, .95), (-2.6, -1.5, .70), s.rod, .06); s.boks((.36, .8, .95), (-1.4, -1.5, .70), s.blaa, .06); s.ror([(-2.0, -2.05, .72), (-2.0, -.95, .72)], .05, s.staal); [s.ror([(-2.0 + a * .30, -1.5 - .34 - k * .02, .72 + a * .12), (-2.0 + a * .30, -1.5 + .34, .72 + a * .12), (-2.0 - a * .30, -1.5 + .34, .72 - a * .12), (-2.0 - a * .30, -1.5 - .34 - k * .02, .72 - a * .12)], .022, s.kobber, True) for k in range(4) for a in (1 - .1 * k,)]; s.dreid([(0, 0), (.13, 0), (.13, .12), (0, .12)], s.kobber, 32, (-2.0, -1.98, .72)).rotation_euler = (pi / 2, 0, 0); s.merker["generator"] = (-2.0, -1.9, .72)
    med = n(); s.merker["pult"] = (.35, -2.3, .85)
    # Lysene i de tre tilstandene
    ov = [s.lampe((x, -3.5, 5.2), (x * .8, 1, 1.5), 1, 2.6, (.80, .90, 1)) for x in (-5, 0, 5)]; ma = s.lampe((-7, -7, 4.5), (0, 1, 2), 1, 4, (.30, .45, 1)); ro = [s.lampe((x, 2.7, 4.6), (x * .8, 0, 0), 1, .5, (1, .16, .05)) for x in (-7.2, -2.7, 2.7, 7.2)]; fl = s.lampe((DX, -.2, zc), (DX, -6, 1), 1, 1.6, (.25, .65, 1)); fl2 = s.lampe((DX, yc, zc - .9), (DX, yc, 0), 1, 1.6, (.25, .65, 1))
    for o in ov + ro + [ma, fl, fl2]: o.visible_camera = False
    emi(plasma)
    def lys(tak_, mane, rode, flamme, farge):
        emi(tak).default_value = .05 + 3.2 * tak_; emi(nod).default_value = .2 + 5 * rode
        for o in ov: o.data.energy = 330 * tak_
        ma.data.energy = mane
        for o in ro: o.data.energy = 70 * rode
        for o in (fl, fl2): o.data.energy = 330 * flamme; o.data.color = farge
        for o in pl: o.hide_render = not flamme
        for o, f, k in zip(pl, (farge, (.9, .97, 1)), (.9, 2.6)): e = o.data.materials[0].node_tree.nodes["Emission"].inputs; e[0].default_value = (*f, 1); e[1].default_value = k * (.55 if k == .9 else 1) * flamme
        bpy.data.worlds["verden"].node_tree.nodes["Background"].inputs[1].default_value = 1 + 14 * tak_
    for navn, l in (("mork", (0.10, 420, 1, 0, (.1, .5, 1))), ("lys", (1, 260, .06, 1, (.10, .50, 1)))): lys(*l); vis(med, False); vis(uten, True); s.ta(f"{ut}/motor-{navn}-tom"); vis(med, True); vis(uten, False); s.ta(f"{ut}/motor-{navn}")
    lys(1, 260, .06, 1.9, (.62, .28, 1)); s.ta(f"{ut}/motor-full")

# ---------- Prøvene fra verdenene. Hver av dem er omtrent 1 høy og står i (x, y, z). ----------
def prove(s, id, x, y, z, k=1.0):
    p = lambda a, b, c: (x + a * k, y + b * k, z + c * k)
    if id == "maanen": m = tekstur(s.stoff((.3, .3, .32), 0, .9), 3 / k, (.10, .10, .12), (.46, .46, .49), .9); stein(s, .42 * k, p(0, 0, .32), m, 3); stein(s, .16 * k, p(.46, -.22, .12), m, 5); stein(s, .12 * k, p(-.44, -.25, .09), m, 9)
    elif id == "gruva":
        for a, c in ((-.24, .13), (.24, .13), (0, .39)): o = s.boks((.44 * k, .75 * k, .24 * k), p(a, 0, c), s.stoff((.60, .63, .70), .95, .24), .05 * k); o.scale = (1, 1, 1)
    elif id == "stormen": kant_(s.dreid([(r * k, h * k) for r, h in ((0, 0), (.34, 0), (.40, .06), (.40, .32), (.12, .68), (.12, .92), (.15, .95))], s.glass, 64, p(0, 0, 0))); s.dreid([(r * k, h * k) for r, h in ((0, .03), (.33, .03), (.37, .08), (.37, .31), (.10, .66), (0, .66))], s.stoff((1, .36, .02), 0, .3, .55, (1, .36, .01), .75), 64, p(0, 0, 0)); s.dreid([(0, 0), (.13 * k, 0), (.15 * k, .16 * k), (0, .16 * k)], s.stoff((.32, .17, .08), 0, .8), 32, p(0, 0, .86))
    elif id == "rommet": [ring(s, (.36 - .05 * (i % 2)) * k, .055 * k, s.staal, p(0, 0, .06 + .105 * i), "z") for i in range(5)]; s.ror([p(.36, 0, .5), p(.45, -.3, .4), p(.5, -.42, .06)], .05 * k, s.staal); kant_(s.dreid([(0, 0), (.09 * k, 0), (.09 * k, .1 * k), (0, .1 * k)], s.gul, 24, p(.5, -.42, .02)))
    elif id in ("gul", "blaa"):   # is fra Frostmånen: kantete krystaller i en kald skål
        a, c, e = ((.62, .50, .10), (1, .95, .55), (1, .85, .2)) if id == "gul" else ((.02, .12, .62), (.35, .62, 1), (.1, .4, 1)); m = tekstur(s.stoff(c, 0, .10, .10, e, .86), 3 / k, a, c, .3)
        for u, w, h, r, v in ((-.12, .05, .74, .17, .12), (.16, -.02, .58, .15, -.25), (-.30, -.10, .40, .12, .38), (.34, .06, .38, .11, -.5), (.02, -.20, .34, .12, .05), (.02, .20, .52, .13, -.05)): o = kant_(s.dreid([(0, 0), (r * k, 0), (r * k, h * .74 * k), (r * .45 * k, h * k), (0, h * k)], m, 5 if id == "gul" else 6, p(u, w, .10)), 15); o.rotation_euler = (-w * .6, v * .7, u * 9)
        kant_(s.dreid([(0, .02 * k), (.42 * k, .02 * k), (.50 * k, .17 * k), (.47 * k, .17 * k), (.40 * k, .06 * k), (0, .06 * k)], s.staal, 72, p(0, 0, 0)))
    elif id == "isen": m = tekstur(s.stoff((.55, .82, 1), 0, .08, .12, (.3, .7, 1), .82), 2.5 / k, (.10, .42, .80), (.62, .86, 1), .25); [setattr(s.boks((a * k,) * 3, p(b, c, d), m, .07 * k), "rotation_euler", (0, 0, v)) for a, b, c, d, v in ((.46, -.2, 0, .23, .2), (.38, .29, -.08, .19, -.35), (.34, .0, .02, .63, .7))]
    elif id == "magnet":
        m = s.stoff((.02, .10, .07), .5, .14, .25, (.05, .9, .5)); s.kule(.38 * k, p(0, 0, 0), s.svart, 24).scale = (1, .8, .35)
        for a, b, h, r in ((0, 0, .95, .13), (.2, -.08, .66, .10), (-.2, -.05, .72, .11), (.08, -.22, .46, .09), (-.12, .15, .8, .09), (.32, .08, .4, .08), (-.34, .06, .42, .08)): o = kant_(s.dreid([(0, 0), (r * k, 0), (r * k, h * .8 * k), (0, h * k)], m, 6, p(a, b, .02)), 20); o.rotation_euler = (-b * .9, a * .9, a)
    elif id == "planet": m = s.stoff((.80, .50, .30), 1, .16); o = kant_(s.dreid([(0, 0), (.40 * k, 0), (.42 * k, .02 * k), (.42 * k, .1 * k), (.40 * k, .12 * k), (0, .12 * k)], m, 96, p(0, .06, .45))); o.rotation_euler = (pi / 2 - .2, 0, 0); s.boks((.6 * k, .3 * k, .08 * k), p(0, .05, .04), s.mork, .02 * k)
    elif id == "vrak": [ring(s, .30 * k, .035 * k, s.kobber, p(0, 0, .14 + .068 * i), "z") for i in range(9)]; [kant_(s.dreid([(0, 0), (.40 * k, 0), (.40 * k, .06 * k), (0, .06 * k)], s.svart, 64, p(0, 0, h))) for h in (.02, .74)]; s.ror([p(.3, 0, .2), p(.48, -.2, .1), p(.5, -.35, .03)], .025 * k, s.kobber)
    elif id == "ekstra": m = s.stoff((.05, .10, .03), 0, .5, .9, (.30, 1, .10)); stein(s, .25 * k, p(0, 0, .30), m, 12, .9, .5); kant_(s.dreid([(r * k, h * k) for r, h in ((0, 0), (.36, 0), (.38, .03), (.38, .72), (.30, .80))], s.glass, 64, p(0, 0, .04))); kant_(s.dreid([(0, 0), (.33 * k, 0), (.33 * k, .14 * k), (0, .14 * k)], s.mork, 48, p(0, 0, .82))); kant_(s.dreid([(0, 0), (.42 * k, 0), (.42 * k, .06 * k), (0, .06 * k)], s.mork, 48, p(0, 0, 0)))
    # Prøvene fra kapittel 3 og 4
    if id == "kraft":   # et gammelt batteri
        s.boks((.80 * k, .52 * k, .72 * k), p(0, 0, .36), s.stoff((.07, .10, .16), .1, .45), .05 * k); s.boks((.82 * k, .54 * k, .12 * k), p(0, 0, .72), s.oransje, .04 * k); [kant_(s.dreid([(0, 0), (.075 * k, 0), (.065 * k, .15 * k), (0, .15 * k)], m, 32, p(a, 0, .78))) for a, m in ((-.23, s.rod), (.23, s.staal))]; s.boks((.56 * k, .02 * k, .30 * k), p(0, -.265, .36), s.gul, .02 * k); [s.boks((.10 * k, .02 * k, .03 * k), p(a, -.28, .36), s.svart, 0) for a in (-.16, .16)]; s.boks((.03 * k, .02 * k, .10 * k), p(-.16, -.28, .36), s.svart, 0)
    elif id == "skred":   # en bit av meien og en snøklump
        sn = tekstur(s.stoff((.9, .95, 1), 0, .7), 6 / k, (.78, .86, .95), (1, 1, 1), .5); stein(s, .34 * k, p(.10, .1, .22), sn, 21, .7, .16); stein(s, .16 * k, p(-.32, -.12, .11), sn, 5, .8, .16); s.ror(boyd([p(-.45, -.28, .05), p(.30, -.28, .05), p(.50, -.28, .42)], .3 * k), .045 * k, s.oransje); [s.ror([p(a, -.28, .05), p(a, -.28, .28)], .03 * k, s.staal) for a in (-.25, .12)]; s.ror([p(-.40, -.28, .28), p(.30, -.28, .28)], .035 * k, s.oransje)
    elif id == "stjerna": o = s.boks((.74 * k, .06 * k, .74 * k), p(0, .08, .42), tekstur(s.stoff((.10, .11, .14), .7, .38), 4 / k, (.05, .06, .08), (.42, .20, .10), .15), .02 * k); o.rotation_euler = (-.22, 0, .15); s.boks((.7 * k, .4 * k, .07 * k), p(0, .05, .035), s.mork, .02 * k); [kant_(s.dreid([(0, 0), (.035 * k, 0), (.03 * k, .02 * k), (0, .02 * k)], s.staal, 16, p(a, -.03 + .07 * (c > .4), c))).__setattr__("rotation_euler", (pi / 2 - .2, 0, 0)) for a in (-.29, .29) for c in (.14, .70)]
    elif id == "ringen": s.boks((.62 * k, .40 * k, .34 * k), p(0, 0, .17), s.staal, .05 * k); ring(s, .20 * k, .045 * k, s.staal, p(0, 0, .46), "y"); s.boks((.64 * k, .10 * k, .36 * k), p(0, 0, .17), s.oransje, .03 * k)
    elif id == "mork": m = s.stoff((.05, .05, .07), .85, .22); [setattr(kant_(s.dreid([(0, 0), (r * k, 0), (r * k, h * k), (0, h * k)], m, 6, p(a, b, c)), 20), "rotation_euler", (v, w, u)) for r, h, a, b, c, v, w, u in ((.34, .16, 0, 0, .06, 0, 0, .3), (.27, .13, .06, .02, .24, .08, -.05, .9), (.20, .13, -.04, 0, .38, -.06, .10, 1.6), (.13, .30, .02, 0, .48, .1, .1, .2))]; stein(s, .13 * k, p(.38, -.22, .09), m, 8)
    elif id == "rela":   # lysklokka: to speil og en lyspuls
        [kant_(s.dreid([(0, 0), (.30 * k, 0), (.32 * k, .03 * k), (.30 * k, .06 * k), (0, .06 * k)], s.staal, 64, p(0, 0, c))) for c in (.04, .86)]; g = s.dreid([(.24 * k, .10 * k), (.24 * k, .86 * k)], s.glass, 64, p(0, 0, 0)); g.visible_shadow = False; s.ror([p(0, 0, .12), p(0, 0, .84)], .012 * k, s.lys_stoff((.3, .8, 1), 5)); s.kule(.055 * k, p(0, 0, .56), s.lys_stoff((.8, .96, 1), 14), 20)
REKKE = ["maanen", "gruva", "stormen", "rommet", "isen", "ekstra", "magnet", "planet", "vrak", "gul", "blaa", "kraft", "skred", "stjerna", "ringen", "mork", "rela"]
def hylle():   # tre hyller med seks plasser
    s = sc(); s.se((0, -10.5, 2.75), (0, 0, 2.66), 31); s.boks((16, 8, .2), (0, -1, -.1), s.stoff((.10, .13, .21), .5, .25), 0)
    for i in range(-4, 5):
        for j in range(3): s.boks((1.72, .12, 1.72), (i * 1.8, 1.3, .95 + j * 1.8), s.vegg, .05)
    s.boks((10.9, .7, 4.55), (0, 1.0, 2.75), s.stoff((.045, .06, .12), .3, .5), .08); lh = s.lys_stoff((.55, .80, 1), 2.6); hy = s.lyst
    X, Z = [1.8 * (i - 2.5) for i in range(6)], (3.58, 2.20, .82); n = len(X)
    s.boks((11.1, 1.25, .12), (0, .55, 5.02), hy, .04); [s.boks((.12, 1.25, 4.5), (1.8 * i, .55, 2.75), hy, .04) for i in range(-3, 4)]
    for z in Z: s.boks((11.0, 1.25, .10), (0, .55, z - .05), hy, .03); [s.boks((1.45, .06, .035), (x, .02, z + 1.16), lh, .01) for x in X]; [s.boks((1.25, .02, .24), (x, -.10, z - .22), s.skjerm, .02) for x in X]
    for z in Z:
        for x in X: o = s.lampe((x, .1, z + 1.12), (x, .5, z), 26, 1.5, (.78, .90, 1)); o.visible_camera = False
    # Benken på sidene, med et mikroskop og noen kolber
    E_ = ny(s)
    for m in (-1, 1): s.boks((2.2, 1.2, .14), (m * 6.0, -.2, 1.5), s.lyst, .04); s.boks((2.0, 1.0, 1.4), (m * 6.0, -.2, .72), s.mork, .04); [s.boks((.9, .03, .5), (m * 6.0 + a, -.72, .75), s.vegg, .03) for a in (-.48, .48)]
    for x, f, h in ((-6.5, (.05, .9, .45), .8), (-5.9, (1, .25, .6), 1.0), (-5.35, (.1, .6, 1), .7)): kant_(s.dreid([(r * h, z * h) for r, z in ((0, 0), (.36, 0), (.40, .06), (.10, .70), (.10, 1.1), (.13, 1.12))], s.glass, 64, (x, -.25, 1.57))); s.dreid([(0, .03 * h), (.35 * h, .03 * h), (.37 * h, .07 * h), (.23 * h, .40 * h), (0, .40 * h)], s.lys_stoff(f, .9, .6), 48, (x, -.25, 1.57))
    s.boks((.9, .6, .08), (6.0, -.3, 1.61), s.mork, .03); s.ror(boyd([(6.3, -.3, 1.6), (6.4, -.3, 2.3), (5.95, -.3, 2.75)], .4), .09, s.lyst); s.ror([(5.75, -.3, 2.05), (6.05, -.3, 2.95)], .12, s.lyst); s.ror([(6.04, -.3, 2.92), (6.10, -.3, 3.1)], .08, s.mork); s.boks((.5, .4, .05), (5.8, -.3, 1.95), s.staal, .02)
    for o in E_(): o.location.x += 1.35 if (o.location.x or sum(v[0] for v in o.bound_box) / 8) > 0 else -1.35
    s.lampe((-5, -6, 5.5), (0, 1, 2), 420, 3.5, (.72, .84, 1)); s.lampe((6, -5, 5), (3, 1, 2), 220, 3, (1, .80, .62)); s.lampe((0, -4, 6.5), (0, 0, 0), 160, 4, (.6, .75, 1))
    for i, id in enumerate(REKKE): s.merker[id] = (X[i % n], .3, Z[i // n] + .5); s.merker["navn-" + id] = (X[i % n], -.12, Z[i // n] - .22); s.merker["hoyre-" + id] = (X[i % n] + .84, -.1, Z[i // n] + 1.2); s.merker["nede-" + id] = (X[i % n] - .84, -.1, Z[i // n] - .36)
    s.ta(f"{ut}/lab-tom"); [prove(s, id, X[i % n], .35, Z[i // n], .98) for i, id in enumerate(REKKE)]; s.ta(f"{ut}/lab-full")

# ---------- Forsøkene. Benken er z = 0, og oppstillingen står mellom x = −1,9 og 1,9. ----------
def benk(id):
    s = sc(); s.se((0, -9.4, 2.35), (0, 0, 1.52), 48); s.S.camera.data.dof.use_dof = True; s.S.camera.data.dof.focus_distance = 9.4; s.S.camera.data.dof.aperture_fstop = .55
    s.boks((16, 3.6, .25), (0, .4, -.125), s.stoff((.30, .34, .44), .4, .22), .05); s.boks((16, .05, .05), (0, -1.42, -.05), s.oransje, 0)
    for i in range(-4, 5):
        for j in range(3): s.boks((1.72, .12, 1.72), (i * 1.8, 4.4, .4 + j * 1.8), s.vegg, .05)
    for x, z in ((-4.6, 1.5), (4.6, 1.5)): s.boks((2.6, .9, .1), (x, 3.7, z), s.lyst, .03); [kant_(s.dreid([(0, 0), (.22, 0), (.22, .6), (0, .7)], s.lys_stoff(f, .5), 32, (x + a, 3.6, z + .05))) for a, f in ((-.7, (.1, .7, .5)), (0, (.9, .3, .15)), (.6, (.15, .4, .9)))]
    s.boks((2.2, .06, .16), (0, 4.2, 3.7), s.lys_stoff((.6, .82, 1), 4), .02); s.lampe((-4.5, -5, 6), (0, 0, 1), 520, 2.4, (.86, .93, 1)); s.lampe((5, -3, 4), (0, 0, 1), 210, 2, (1, .78, .58)); s.lampe((0, 3.2, 4.5), (0, 0, .8), 330, 2.5, (.45, .65, 1)); return s
def skap(s, x, y, b=1.1, h=.75, navn="skjerm"):   # apparat med skjerm
    s.boks((b, .7, h), (x, y, h / 2), s.lyst, .06); s.boks((b * .80, .05, h * .46), (x, y - .345, h * .60), s.skjerm, .02); [s.dreid([(0, 0), (.055, 0), (.045, .06), (0, .06)], s.oransje if i else s.mork, 24, (x - b * .3 + i * b * .2, y - .35, h * .18)).__setattr__("rotation_euler", (pi / 2, 0, 0)) for i in range(4)]; s.merker[navn] = (x, y - .38, h * .60); s.merker[navn + "-b"] = (x + b * .40, y - .38, h * .60)
def vekt(s, x=0, y=0, b=2.0, navn="skjerm"):
    s.boks((b, 1.3, .34), (x, y, .17), s.lyst, .07); s.boks((b * .46, .05, .22), (x, y - .655, .18), s.skjerm, .02); kant_(s.dreid([(0, 0), (.08, 0), (.08, .1), (b * .36, .1), (b * .38, .13), (b * .38, .16), (0, .16)], s.staal, 72, (x, y, .34))); s.merker[navn] = (x, y - .69, .18); s.merker[navn + "-b"] = (x + b * .23, y - .69, .18)
def stativ(s, x, h, arm, y=.5): s.boks((1.2, .8, .1), (x, y, .05), s.mork, .03); s.ror([(x, y, 0), (x, y, h)], .055, s.staal); s.ror([(x, y, h - .15), (arm, y if y < .3 else 0, h - .15)], .05, s.staal); s.boks((.18, .18, .2), (x, y, h - .15), s.oransje, .03)
def forsok(id):
    s = benk(id); M = s.merker
    if id == "maanen":
        vekt(s, 0); kant_(s.dreid([(0, 0), (.50, 0), (.50, .07), (.36, .10), (.36, 2.3), (.40, 2.34)], s.glass, 72, (0, 0, .50))); [s.boks((.16 if i % 5 else .26, .012, .014), (-.20, -.35, .70 + i * .076), s.stoff((.9, .95, 1), 0, .4), 0) for i in range(21)]; M["bunn"] = (0, 0, .62); M["topp"] = (0, 0, 2.7); M["kant"] = (.34, 0, .62); m = tekstur(s.stoff((.3, .3, .32), 0, .9), 6, (.10, .10, .12), (.46, .46, .49), .8); [stein(s, r, (x, y, r * .7), m, i) for i, (x, y, r) in enumerate(((1.45, -.2, .2), (1.75, .1, .17), (1.62, -.45, .13), (1.3, -.5, .1), (1.9, -.35, .11)))]
    elif id == "gruva":
        s.boks((1.9, 1.2, .12), (.35, 0, .06), s.stoff((.35, .22, .12), 0, .9), .03); s.boks((1.35, .9, 1.0), (.35, 0, .62), s.stoff((.60, .63, .70), .95, .26), .06); s.ror([(.1, 0, 1.0), (.1, 0, 1.85)], .06, s.kobber); s.dreid([(0, 0), (.11, 0), (.11, .25), (0, .25)], s.svart, 24, (.1, 0, 1.75)); s.ror(boyd([(.1, 0, 1.95), (.1, 0, 2.3), (-1.0, .2, 2.0), (-1.4, .2, .7)], .4), .03, s.rod); s.ror([(.65, 0, 1.0), (.65, 0, 2.2)], .035, s.staal); s.ror(boyd([(.65, 0, 2.2), (.65, 0, 2.5), (1.7, .2, 2.2), (1.75, .2, .8)], .4), .025, s.svart); skap(s, -1.4, .1, 1.0, .8, "effekt"); skap(s, 1.7, .1, .9, .7, "skjerm"); M["blokk"] = (.35, -.46, .62); M["blokk-b"] = (1.02, -.46, .62); M["blokk-t"] = (.35, -.46, 1.12)
    elif id == "stormen":
        kant_(s.dreid([(0, 0), (.75, 0), (.75, .16), (0, .16)], s.mork, 64)); g = s.dreid([(.52, .16), (.52, 3.0)], s.glass, 96); s.dreid([(0, .17), (.50, .17), (.50, 2.98), (0, 2.98)], s.lys_stoff((1, .55, .08), .34, .30), 64); kant_(s.dreid([(0, 0), (.58, 0), (.58, .12), (0, .12)], s.mork, 64, (0, 0, 3.0))); [ring(s, .53, .015, s.gul, (0, 0, z), "z") for z in (.8, 1.5, 2.2)]; [s.ror([(x, .35, .1), (x, .35, 3.05)], .035, s.staal) for x in (-.65, .65)]; skap(s, 1.55, .1); M["topp"] = (0, 0, 2.85); M["bunn"] = (0, 0, .28); M["kant"] = (.5, 0, .28); [s.kule(r, (x, -.5, r), s.staal, 32) for x, r in ((-1.0, .16), (-1.35, .13), (-1.65, .10))]
    elif id == "rommet":
        stativ(s, -1.1, 3.25, .1, .45); s.boks((.16, .05, 2.9), (.75, .1, 1.45), s.gul, .02); [s.boks((.10 if i % 5 else .16, .012, .012), (.75, .07, .2 + i * .1), s.svart, 0) for i in range(26)]; M["feste"] = (.1, 0, 3.05); M["ned"] = (.1, 0, .35); [kant_(s.dreid([(0, 0), (.24, 0), (.24, .14), (0, .14)], s.staal, 40, (x, -.35, z))) for x, z in ((1.35, 0), (1.35, .15), (1.35, .30), (1.8, .0), (1.8, .15))]; s.boks((.24, .24, .16), (.1, 0, 3.08), s.oransje, .03)
    elif id in ("isen", "gul", "blaa"):
        s.boks((1.7, 1.3, .3), (0, 0, .15), s.lyst, .06); kant_(s.dreid([(0, 0), (.62, 0), (.62, .05), (0, .05)], s.svart, 64, (0, 0, .30))); kant_(s.dreid([(0, 0), (.55, 0), (.58, .04), (.58, 1.55), (.62, 1.6)], s.glass, 72, (0, 0, .36))); skap(s, 1.6, .1, 1.0, .75, "skjerm"); skap(s, -1.6, .1, 1.0, .75, "effekt"); s.ror(boyd([(.2, 0, 1.0), (.2, 0, 2.5), (1.5, .2, 2.4), (1.6, .2, .8)], .4), .028, s.staal); M["bunn"] = (0, 0, .42); M["topp"] = (0, 0, 1.6); M["kant"] = (.55, 0, .42); M["plate"] = (0, -.62, .33)
        if id != "isen": prove(s, id, -.95, -.75, 0, .62)
    elif id == "ekstra":
        for a in (((1.7, .22, 1.1), (-.5, .62, .55)), ((.22, 1.2, 1.1), (-1.25, .0, .55)), ((.22, 1.2, 1.1), (.25, .0, .55)), ((1.7, 1.4, .14), (-.5, .0, .07))): s.boks(*a, s.stoff((.16, .17, .20), .7, .55), .04)
        prove(s, "ekstra", -.5, -.05, .14, .85); s.ror([(-.05, -.75, 1.35), (.8, -.75, 1.75)], .11, s.staal); s.ror([(-.12, -.75, 1.32), (.0, -.75, 1.38)], .125, s.gul); s.ror(boyd([(.8, -.75, 1.75), (1.2, -.6, 1.9), (1.5, 0, .9)], .4), .03, s.svart); skap(s, 1.45, .1, 1.2, .9); M["stein"] = (-.5, -.05, .42); M["ror"] = (-.08, -.75, 1.34)
    elif id == "magnet":
        vekt(s, 0, 0, 2.2); s.boks((1.3, .9, .16), (0, 0, .58), s.mork, .03); s.boks((1.3, .2, .8), (0, .36, 1.0), s.rod, .04); f = s.boks((1.3, .2, .30), (0, -.36, .80), s.blaa, .04); prove(s, "magnet", 0, .34, 1.38, .5); [stativ(s, m * 1.75, 1.75, m * 1.75, .0) for m in (-1, 1)]; s.ror([(-1.75, 0, 1.18), (1.75, 0, 1.18)], .045, s.kobber); [s.boks((.16, .2, .2), (m * 1.75, 0, 1.18), s.svart, .03) for m in (-1, 1)]; M["w0"] = (-1.7, 0, 1.18); M["w1"] = (1.7, 0, 1.18)
    elif id == "planet":
        s.boks((.8, .7, .6), (-1.6, 0, 1.25), s.mork, .08); s.ror([(-1.6, 0, 0), (-1.6, 0, 1.0)], .06, s.staal); s.boks((.7, .6, .08), (-1.6, 0, .04), s.mork, .02); o = kant_(s.dreid([(.14, 0), (.20, .3)], s.staal, 32, (-1.2, 0, 1.25), akse="x")); g = s.dreid([(0, -.85), (.4, -.80), (.55, -.6), (.55, .6), (.4, .80), (0, .85)], s.glass, 72, (.35, 0, 1.25), akse="x"); [s.ror([(x, 0, .1), (x, 0, .75)], .05, s.staal) for x in (-.1, .8)]; s.boks((1.6, .8, .1), (.35, 0, .05), s.mork, .03); liggende(s, .38, .92, 1.0, 0, 1.25, s.stoff((.80, .50, .30), 1, .16)); ring(s, .34, .035, s.staal, (-.15, 0, 1.25)); skap(s, 1.75, -.15, .95, .7); M["lampe"] = (-.9, 0, 1.25); M["plate"] = (.90, 0, 1.25); M["ring"] = (-.15, 0, 1.25); M["plate-t"] = (.90, 0, 1.62)
    elif id == "vrak":
        s.boks((4.0, .5, .12), (0, 0, .16), s.staal, .02); [s.boks((.3, .7, .1), (x, 0, .05), s.mork, .02) for x in (-1.7, 1.7)]; s.boks((1.1, .16, 1.15), (.35, .42, .80), s.rod, .04); skap(s, 1.5, -.75, 1.0, .65); M["bane0"] = (-1.7, 0, .75); M["bane1"] = (1.7, 0, .75); M["felt0"] = (-.2, 0, .75); M["felt1"] = (.9, 0, .75); M["hoyde"] = (0, 0, 1.15); M["skinne"] = (0, 0, .24)
    elif id == "kraft":
        prove(s, "kraft", -1.55, 0, 0, 1.35); s.boks((1.7, .5, .12), (.25, -.35, .06), s.mork, .03); [s.boks((.08, .44, .62), (.25 + m * .78, -.35, .37), s.svart, .02) for m in (-1, 1)]; liggende(s, .17, -.5, 1.0, -.35, .40, s.stoff((.80, .74, .62), 0, .5)); [ring(s, .18, .014, s.kobber, (x, -.35, .40), "x", 32) for x in np.arange(-.46, .97, .042)]; s.ror([(-.53, -.35, .70), (1.03, -.35, .70)], .025, s.staal); M["skyv0"] = (-.42, -.38, .70); M["skyv1"] = (.92, -.38, .70)
        skap(s, 1.72, .25, .95, .72, "skjerm"); skap(s, .62, .95, 1.0, 1.15, "volt"); s.ror(boyd([(-1.86, 0, 1.28), (-1.86, .1, 1.75), (-.2, 1.0, 1.9), (.3, 1.0, 1.1)], .4), .026, s.rod); s.ror(boyd([(-1.24, 0, 1.28), (-1.2, -.2, 1.6), (-.75, -.35, 1.1), (-.53, -.35, .72)], .3), .026, s.svart); s.ror(boyd([(1.03, -.35, .70), (1.25, -.3, .9), (1.5, 0, .95), (1.6, .25, .7)], .3), .026, s.rod)
    elif id == "skred":
        sno = tekstur(s.stoff((.80, .88, .95), 0, .55), 9, (.62, .74, .86), (.95, .98, 1), .35); s.boks((3.9, 1.0, .16), (-.25, 0, .08), s.staal, .03); s.boks((3.8, .86, .10), (-.25, 0, .19), sno, .03); [s.boks((.04, .9, .03), (-2.1 + .37 * i, 0, .15), s.mork, 0) for i in range(11)]
        s.boks((.55, .7, .75), (1.95, 0, .375), s.lyst, .06); s.dreid([(0, -.12), (.24, -.12), (.24, .12), (0, .12)], s.oransje, 48, (1.62, 0, .52), akse="y"); skap(s, 1.35, .95, 1.15, 1.35, "skjerm"); M["is0"] = (-1.75, -.25, .24); M["is1"] = (1.2, -.25, .24); M["vinsj"] = (1.62, -.25, .52)
    elif id == "stjerna":
        stativ(s, 1.75, 3.15, 0, .6); o = kant_(s.dreid([(.10, .55), (.16, .50), (.42, .05), (.44, 0), (.40, .02), (.14, .46)], s.staal, 72, (0, 0, 2.45))); s.kule(.15, (0, 0, 2.62), s.lys_stoff((1, .86, .58), 14), 24); s.lampe((0, 0, 2.55), (0, 0, 0), 60, .3, (1, .82, .55)); M["lampe"] = (0, 0, 2.45)
        s.boks((1.5, 1.1, .10), (0, 0, .05), s.mork, .02); [s.ror([(x, y, .1), (x, y, .34)], .035, s.lyst) for x in (-.5, .5) for y in (-.3, .3)]; prove(s, "stjerna", 0, 0, .34, .01); s.boks((1.3, .95, .07), (0, 0, .38), tekstur(s.stoff((.10, .11, .14), .7, .38), 5, (.06, .07, .09), (.20, .19, .20), .15), .015); M["plate"] = (0, -.3, .42); M["plate-b"] = (.62, -.3, .42); skap(s, -1.65, .1, 1.05, .8, "skjerm"); s.ror(boyd([(-.6, .1, .38), (-.85, .1, .5), (-1.0, .1, .5), (-1.2, .1, .3)], .15), .022, s.kobber)
        s.boks((.09, .05, 2.3), (.95, .25, 1.35), s.gul, .02); [s.boks((.09 if i % 5 else .15, .012, .012), (.95, .22, .38 + i * .1), s.svart, 0) for i in range(22)]
    elif id == "ringen":
        s.boks((1.0, .9, .5), (0, 0, .25), s.lyst, .07); s.boks((.5, .05, .22), (0, -.46, .28), s.skjerm, .02); M["skjerm"] = (0, -.49, .28); M["skjerm-b"] = (.25, -.49, .28); kant_(s.dreid([(0, 0), (.20, 0), (.20, .22), (.09, .28), (.09, .75), (0, .75)], s.staal, 48, (0, 0, .5))); M["akse"] = (0, 0, 1.18); M["ute"] = (1.55, 0, 1.18); ring(s, 1.95, .03, s.staal, (0, 0, 1.0), "z", 120); g = s.dreid([(1.95, .55), (1.95, 1.75)], s.glass, 128); g.visible_shadow = False; ring(s, 1.95, .03, s.staal, (0, 0, 1.75), "z", 120); ring(s, 1.95, .045, s.mork, (0, 0, .55), "z", 120); [s.ror([(1.95 * math.cos(a), 1.95 * math.sin(a), 0), (1.95 * math.cos(a), 1.95 * math.sin(a), .55)], .05, s.staal) for a in (.5, 2.64, 3.7, 5.72)]
    elif id == "mork":
        liggende(s, .13, -2.15, -1.0, .1, 1.35, s.glass); g = s.dreid([(.13, -1.0), (.30, -.75), (.62, .05), (.66, .15), (.66, .18), (0, .18)], s.glass, 96, (0, .1, 1.35), akse="x"); g.visible_shadow = False; liggende(s, .19, -2.45, -2.1, .1, 1.35, s.mork, .03); s.kule(.05, (-2.0, .1, 1.35), s.lys_stoff((1, .35, .08), 12), 16); [liggende(s, .11, x, x + .04, .1, 1.35, s.staal) for x in (-1.8, -1.6)]; liggende(s, .11, -1.15, -1.13, .1, 1.35, s.gul); [s.ror([(x, .1, .1), (x, .1, z)], .05, s.staal) for x, z in ((-2.1, 1.18), (0, .75))]; s.boks((2.8, .8, .1), (-1.05, .1, .05), s.mork, .03)
        o = kant_(s.dreid([(0, 0), (.92, 0), (.98, -.05), (1.02, 0), (1.02, .22), (0, .22)], s.staal, 128, (1.45, .25, 1.45), akse="z")); o.rotation_euler = (-pi / 2, 0, 0); q = s.dreid([(0, 0), (.92, 0)], s.stoff((.003, .02, .012), 0, .2, .1, (.0, .06, .03)), 128, (1.45, .24, 1.45)); q.rotation_euler = (-pi / 2, 0, 0); s.boks((.5, .5, .5), (1.45, .5, .25), s.lyst, .05); M["skjerm-m"] = (1.45, .22, 1.45); M["skjerm-r"] = (2.37, .22, 1.45); M["kanon"] = (-2.0, .1, 1.35); M["krystall"] = (-1.14, .1, 1.35); M["glass"] = (.17, .1, 1.35); M["glass-t"] = (.17, .1, 1.9); s.boks((.9, .6, .42), (-1.3, -.75, .21), s.lyst, .05); s.boks((.7, .04, .24), (-1.3, -1.06, .23), s.skjerm, .02); M["skjerm"] = (-1.3, -1.09, .23); M["skjerm-b"] = (-.95, -1.09, .23)
    elif id == "rela":
        s.boks((4.5, .35, 2.35), (0, .5, 1.45), s.mork, .10); s.boks((4.2, .04, 2.05), (0, .31, 1.45), s.skjerm, .04); [s.boks((.1, .06, 1.6), (m * 2.17, .30, 1.45), s.lys_stoff((.15, .55, 1), 2.5), .02) for m in (-1, 1)]; s.boks((1.6, .9, .14), (0, .4, .07), s.lyst, .04); s.boks((.6, .3, .4), (0, .55, .28), s.staal, .04); M["r0"] = (-2.05, .28, 2.44); M["r1"] = (2.05, .28, .46); s.boks((1.5, .7, .12), (0, -.85, .06), s.lyst, .04); [s.boks((.12, .12, .05), (-.55 + .22 * i, -1.0 + .22 * j, .14), s.lys_stoff(((.1, .5, 1), (1, .5, .1), (.1, .9, .5))[(i + j) % 3], 1.2), .02) for i in range(6) for j in range(2)]
        prove(s, "rela", -1.75, -.75, 0, .75)
    s.ta(f"{ut}/lab-{id}")
# ---------- Hangaren og kranhallen ----------
# Bakgrunner til js/spill/draape-interior.js (hangar og hall). Kameraet ser rett fram, så meterne i spillet stemmer i planet y = 0, der skipet og lasta tegnes.
def bred(meter, hoyde, midt, avstand):
    """Et bredt bilde som dekker meter × hoyde i planet y = 0, med midten i høyden midt."""
    s = sc(); r = s.S.render; r.resolution_y = 600 if SNAR else 1200; r.resolution_x = round(r.resolution_y * meter / hoyde); s.kam.location = (0, -avstand, midt); s.kam.rotation_euler = (pi / 2, 0, 0); s.kam.data.lens = 36 * avstand / meter; return s
def plater(s, a, b, z0, z1, y, B=4.0, H=5.0, hull=()):
    """Veggplater med nagler. hull er firkanter (x0, x1, z0, z1) uten plater."""
    m = [s.stoff(tuple(c * k for c in (.13, .17, .29)), .35, .48) for k in (.82, 1, 1.16)]; ri = 0
    for i in range(math.floor(a / B), math.ceil(b / B)):
        for j in range(math.floor(z0 / H), math.ceil(z1 / H)):
            x, z = (i + .5) * B, (j + .5) * H
            if any(p < x < q and u < z < v for p, q, u, v in hull): continue
            k = (i * 7 + j * 13) % 11; s.boks((B - .10, .3, H - .10), (x, y, z), m[k % 3], .07)
            for e in (-1, 1): [s.kule(.075, (x + e * (B / 2 - .3), y - .16, z + f * H), s.staal, 8) for f in (-.44, -.15, .15, .44)]
            if k in (2, 9): s.boks((2.0, .12, 1.3), (x, y - .15, z + .8), s.mork, .05); [s.boks((1.8, .10, .09), (x, y - .22, z + .35 + .22 * q), s.lyst, .02) for q in range(5)]
            if k == 5: s.boks((1.6, .16, 1.0), (x, y - .15, z + .3), s.svart, .06); [s.boks((.16, .06, .12), (x - .5 + .33 * q, y - .25, z + .1 + .36 * w), s.lys_stoff(((.05, .8, .9), (1, .55, .1), (.1, .9, .4))[(q + w) % 3], 1.6), .02) for q in range(4) for w in range(2)]
def himmel_ute(s, seed=5, st_=1.0):
    m = bpy.data.materials.new("natt"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); k, no, r, e, u = (n.new("ShaderNode" + q) for q in ("TexCoord", "TexNoise", "ValToRGB", "Emission", "OutputMaterial")); no.inputs["Scale"].default_value = .020; no.inputs["Detail"].default_value = 5; l.new(k.outputs["Object"], no.inputs[0]); l.new(no.outputs[0], r.inputs[0]); q = r.color_ramp.elements; q[0].position, q[1].position = .38, .72; q[0].color, q[1].color = (.002, .004, .016, 1), (.020, .035, .13, 1); l.new(r.outputs[0], e.inputs[0]); l.new(e.outputs[0], u.inputs[0]); s.flate([(-400, 260, -250), (400, 260, -250), (400, 260, 250), (-400, 260, 250)], [(0, 1, 2, 3)], m)
    g = np.random.default_rng(seed); st = s.lys_stoff((.85, .92, 1), 5)
    for _ in range(420 if st_ == 1 else 1100): s.kule(st_ * (.16 + .30 * g.random() ** 4), (g.uniform(-130, 130), 250, g.uniform(-60, 90)), st, 6)
def maane_ute(s, sted, R, styrke):
    import film_intro as FI; o = FI.maane(s, sted, R, 3); x, y, z = sted; s.lampe((x - 2.6 * R, y - 2.2 * R, z + 2.2 * R), sted, styrke * R * R, R * .1, (1, .96, .90)); return o
def tonne(s, x, y, z, f, r=.8, h=2.2): kant_(s.dreid([(0, 0), (r - .05, 0), (r, .05), (r, h - .05), (r - .05, h), (0, h)], f, 48, (x, y, z))); [ring(s, r + .01, .06, f, (x, y, z + h * q), "z", 40) for q in (.03, .35, .65, .97)]
def kasse(s, x, y, z, a=1.7):
    t = tekstur(s.stoff((.42, .22, .09), 0, .7), 5 / a, (.25, .12, .045), (.52, .29, .12), .3); d = s.stoff((.24, .12, .05), 0, .7); s.boks((a * .94, a * .94, a * .94), (x, y, z + a / 2), t, .03); e = a / 2; w = a * .12
    for u in (-1, 1): [s.boks(st, (x + p, y + q, z + e + r), d, .02) for st, p, q, r in (((a, w, w), 0, -e + w / 3, u * (e - w / 2)), ((w, w, a), u * (e - w / 2), -e + w / 3, 0), ((w, a, w), u * (e - w / 2), 0, e - w / 2))]
    q = s.boks((a * 1.15, w * .7, w), (x, y - e + w / 3, z + e), d, .02); q.rotation_euler = (0, .78, 0)
def hangar():
    """Porten ut mot rommet, hyller til venstre og benk til høyre. Golvet ligger i z = 2 i spillet, og Dråpen henger over ringen."""
    s = bred(64, 26, 11, 44); G, Y = 2.0, 13.0; himmel_ute(s); maane_ute(s, (62, 200, -8), 44, 75)
    P = [(-10.2, 4.0), (-10.2, 17.4), (-7, 20.6), (7, 20.6), (10.2, 17.4), (10.2, 4.0)]; k = 1.32   # porten er lenger bak enn skipet, så den må være større for å se like stor ut
    P = [(x * k, 11 + (z - 11) * k + (.9 if z < 5 else 0)) for x, z in P]; plater(s, -48, 48, 0, 30, Y, hull=[(-15, 15, 0, 25)])
    def rundt(ut, y0, y1, mat):
        c = Vector((0, 0, 12)); A = [Vector((x, y0, z)) for x, z in P]; U = [Vector((x * (1 + ut / 13.4), y0, 12 + (z - 12) * (1 + ut / 11))) for x, z in P]; n = len(P); p = [*A, *U] + [q + Vector((0, y1 - y0, 0)) for q in (*A, *U)]; f = []
        for i in range(n): j = (i + 1) % n; f += [(i, j, n + j, n + i), (2 * n + i, 2 * n + j, j, i), (n + i, n + j, 3 * n + j, 3 * n + i)]
        o = s.flate(p, f, mat); return o
    rundt(3.6, Y - .6, Y + 2, s.mork); rundt(1.5, Y - 1.5, Y + 2, s.lyst); rundt(.35, Y - 1.8, Y + 2, s.svart); blaa = s.lys_stoff((.12, .55, 1), 3.2)
    s.ror([(x * .985, Y - 1.75, 12 + (z - 12) * .985) for x, z in P], .10, blaa, True)
    for m in (-1, 1): [(s.boks((.5, .3, .9), (m * 14.35, Y - 1.6, z), s.svart, .08), s.boks((.26, .2, .6), (m * 14.35, Y - 1.75, z), blaa, .06)) for z in np.arange(5.5, 18, 2.6)]
    # gulvet med ring, skinner og gule felt
    go = tekstur(s.stoff((.08, .10, .17), .55, .34), .5, (.055, .072, .125), (.105, .13, .21), .05); s.boks((100, 60, .4), (0, -14, G - .2), go, 0); [s.boks((.08, 60, .02), (x, -14, G + .005), s.svart, 0) for x in range(-48, 49, 4)]; [s.boks((100, .08, .02), (0, y, G + .005), s.svart, 0) for y in range(-24, 13, 4)]
    ring(s, 6.0, .10, s.gul, (0, 0, G + .03), "z", 96); ring(s, 4.6, .05, s.lys_stoff((1, .62, .12), 1.6), (0, 0, G + .03), "z", 96)
    for i in range(-30, 31): o = s.boks((.75, 1.1, .02), (i * 1.6, Y - 3.0, G + .012), s.gul, 0); o.rotation_euler = (0, 0, -.5)
    # taket med dragere, kranbanen og rør
    for x in (-24, -12, 12, 24): s.boks((1.1, 1.4, 30), (x * 1.18, Y - .9, 14), s.lyst, .12); s.boks((.28, .1, 22), (x * 1.18, Y - 1.65, 12), s.oransje, .03)
    s.boks((100, 1.0, 1.1), (0, 2.4, 22.6), s.lyst, .08); s.boks((100, .3, .25), (0, 1.8, 22.9), s.gul, .03); s.boks((100, .3, .25), (0, 1.8, 22.2), s.gul, .03)
    for z, r, m in ((26.0, .42, s.kobber), (24.8, .28, s.lyst)): s.ror([(-50, Y - 1.8, z), (50, Y - 1.8, z)], r, m); [ring(s, r * 1.2, .09, s.staal, (x, Y - 1.8, z)) for x in range(-48, 49, 6)]
    # Venstre: reol. Høyre: benk og verktøy. Lenger ut: flere kasser, for brede skjermer
    ro_, gr_ = s.stoff((.42, .03, .05), .3, .35), s.stoff((.03, .27, .24), .3, .35); X = -20.5; yr = 6
    for z in (G + 3.9, G + 7.8, G + 11.7): s.boks((9.4, 3, .25), (X, yr, z), s.lyst, .04)
    for x in (-4.6, 0, 4.6): [s.boks((.3, .3, 12.4), (X + x, yr + y, G + 6.2), s.oransje, .04) for y in (-1.4, 1.4)]
    for z, L in ((G, (kasse, tonne, tonne, kasse)), (G + 4.03, (tonne, kasse, kasse, tonne)), (G + 7.93, (kasse, kasse, tonne))):
        for i, q in enumerate(L): x = X - 3.4 + 2.25 * i; kasse(s, x, yr - .3, z, 1.75) if q is kasse else tonne(s, x, yr - .3, z, (ro_, gr_)[(i + int(z)) % 2], .85, 2.3)
    kasse(s, -12.6, 3, G, 2.1); tonne(s, -15.2, 1.6, G, ro_, .9, 2.4)
    X = 20.5; s.boks((9.6, 2.6, .35), (X, yr, G + 3.4), s.staal, .05); s.boks((9.2, 2.2, 3.2), (X, yr + .1, G + 1.6), s.mork, .06); [s.boks((2.8, .14, .85), (X - 3 + 3 * i, yr - 1.05, G + .7 + 1.0 * j), s.vegg, .05) for i in range(3) for j in range(3)]; [s.boks((1.0, .12, .10), (X - 3 + 3 * i, yr - 1.18, G + .9 + 1.0 * j), s.staal, .03) for i in range(3) for j in range(3)]
    s.boks((9.2, .2, 5.2), (X, yr + 1.5, G + 7.2), s.svart, .08)
    for i, h in enumerate((2.6, 2.0, 3.1, 1.8, 2.5, 2.1)): x = X - 3.8 + 1.5 * i; s.ror([(x, yr + 1.2, G + 9.2), (x, yr + 1.2, G + 9.2 - h * .55)], .13, s.staal); s.ror([(x, yr + 1.2, G + 9.2 - h * .55), (x, yr + 1.2, G + 9.2 - h)], .22, s.oransje if i % 2 else s.gul)
    q = s.boks((3.0, .25, 2.0), (X + 1.6, yr, G + 4.8), s.svart, .08); s.boks((2.7, .06, 1.7), (X + 1.6, yr - .15, G + 4.8), s.lys_stoff((.02, .16, .20), 1.2), .03); s.ror([(X + .5 + .2 * i, yr - .22, G + 4.8 + .5 * math.sin(1.1 * i) * math.exp(-.12 * i)) for i in range(12)], .035, s.lys_stoff((.2, 1, .5), 4)); kasse(s, X - 2.6, yr, G + 3.58, 1.4)
    [kasse(s, m * (28.5 + 2.4 * i), 5, G + 2.2 * j, 2.1) for m in (-1, 1) for i in range(3) for j in range(3 - i)]
    # lys: varme spotter ned i ringen, kaldt lys fra porten
    s.lampe((0, -9, 24.5), (0, 0, G), 2300, 3, (1, .90, .76)); [s.lampe((x, -9, 24), (x * 1.05, 5, G + 3), 2600, 3.5, (.80, .88, 1)) for x in (-24, -12, 12, 24)]; s.lampe((0, Y + 3, 12), (0, -10, 8), 1500, 12, (.30, .55, 1)); s.lampe((0, -40, 20), (0, 10, 8), 3200, 16, (.45, .58, 1)); s.ta(f"{ut}/hangar")
def kran():
    """Veggen i kranhallen, med to koøyer. Gulv, bjelker, last og mål tegnes av spillet, for de er ulike i hvert løft."""
    s = bred(52, 20, 10, 60); Y = 2.4; R = 2.75; himmel_ute(s, 8, .55); KO = (-5.4, 5.4); Z = 12.0; maane_ute(s, (19.5, 120, 14.5), 8.5, 75)
    # veggplata med to runde hull: to striper av firkanter rundt hvert hull
    m = tekstur(s.stoff((.13, .17, .29), .35, .48), .35, (.105, .14, .25), (.155, .20, .335), .04); n = 64
    for x0 in KO:
        A = [(R * math.cos(2 * pi * i / n), R * math.sin(2 * pi * i / n)) for i in range(n)]; K = [(3.6 * a / max(abs(a), abs(b)), 3.6 * b / max(abs(a), abs(b))) for a, b in A]; s.flate([(x0 + a, Y, Z + b) for a, b in A] + [(x0 + a, Y, Z + b) for a, b in K], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
        o = s.dreid([(R - .25, -.5), (R + .55, -.5), (R + .62, -.40), (R + .62, 0), (R - .25, .9), (R - .32, .9), (R - .32, -.4), (R - .25, -.5)], s.lyst, 96, (x0, Y, Z), akse="z"); o.rotation_euler = (-pi / 2, 0, 0); bolter(s, R + .18, 16, (x0, Y - .5, Z), s.staal, .13); ring(s, R - .34, .06, s.lys_stoff((.12, .50, 1), 1.6), (x0, Y - .1, Z), "y"); gl = s.dreid([(0, 0), (R, 0)], s.stoff((.55, .75, 1), 0, .03, alfa=.05), 64, (x0, Y + .3, Z)); gl.rotation_euler = (pi / 2, 0, 0)
    for a, b, c, d in ((-40, KO[0] - 3.6, -4, 26), (KO[0] + 3.6, KO[1] - 3.6, -4, 26), (KO[1] + 3.6, 40, -4, 26), (KO[0] - 3.6, KO[0] + 3.6, -4, Z - 3.6), (KO[0] - 3.6, KO[0] + 3.6, Z + 3.6, 26), (KO[1] - 3.6, KO[1] + 3.6, -4, Z - 3.6), (KO[1] - 3.6, KO[1] + 3.6, Z + 3.6, 26)): s.flate([(a, Y, c), (b, Y, c), (b, Y, d), (a, Y, d)], [(0, 1, 2, 3)], m)
    plater(s, -36, 36, -2, 24, Y - .02, 3.6, 4.0, [(x - 3.7, x + 3.7, Z - 3.9, Z + 3.9) for x in KO])
    for x in (-23, -12.6, 12.6, 23): s.boks((1.1, 1.0, 30), (x, Y - .7, 10), s.lyst, .10); s.boks((.26, .1, 30), (x, Y - 1.25, 10), s.mork, .02); [s.kule(.10, (x + e, Y - 1.22, z), s.staal, 8) for e in (-.38, .38) for z in np.arange(.5, 20, 1.5)]
    for z, r, q in ((6.6, .30, s.lyst), (5.75, .18, s.kobber)): s.ror([(-40, Y - 1.5, z), (40, Y - 1.5, z)], r, q); [ring(s, r * 1.2, .07, s.staal, (x, Y - 1.5, z)) for x in np.arange(-36, 37, 4.5)]
    lys_ = s.lys_stoff((.85, .93, 1), 5)
    for x in (-17.8, -9, 0, 9, 17.8): s.boks((2.6, .5, .25), (x, -.4, 19.3), s.svart, .05); s.boks((2.3, .4, .08), (x, -.4, 19.14), lys_, .02); s.lampe((x, -.8, 19.0), (x, Y + .3, 9), 330, 1.6, (.80, .89, 1))
    s.lampe((0, -40, 14), (0, 0, 9), 1500, 18, (.42, .55, 1)); s.lampe((0, -6, -2), (0, Y, 5), 260, 9, (1, .62, .30)); s.ta(f"{ut}/kran")
for h in hva or ["motor", "hylle", "hangar", "kran"] + REKKE: {"motor": motor, "hylle": hylle, "hangar": hangar, "kran": kran}.get(h, lambda h=h: forsok(h))(); print("FERDIG", h, flush=True)
