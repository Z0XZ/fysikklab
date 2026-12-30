"""Stedene i kapittel 3 og 4 av Siste dråpe: Fyret (mørkt og tent), Ringen, Mørkestasjonen og de to stjernene. Legges i film/spill/ som WebP med gjennomsiktig bakgrunn av spill_steder.sh.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/spill_steder.py -- UTMAPPE [fyret,ringen,mork,gul,blaa]

Kameraet har ikke perspektiv, og bildet er en firkant. Lykta i Fyret er 0,55 over midten når halve høyden er 1. SNAR=1 gir små prøvebilder."""
import os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from felles_scene import *
ut, hva = valg(); SNAR = bool(os.environ.get("SNAR")); pi = math.pi
def klar(px=900, meter=2.0, punkter=128, fra=(0, -10, 0)):
    s = Scene(px // (3 if SNAR else 1), px // (3 if SNAR else 1), 24 if SNAR else punkter, (.004, .006, .014), "AgX"); r = s.S.render; r.film_transparent = True; r.image_settings.color_mode = "RGBA"; s.S.view_settings.look = "AgX - Medium High Contrast"
    s.kam.data.type = "ORTHO"; s.kam.data.ortho_scale = meter; s.se(fra, (0, 0, 0)); s.kam.data.type = "ORTHO"
    s.hvit = s.stoff((.80, .83, .90), .1, .38); s.staal = s.stoff((.52, .56, .64), .9, .32); s.mork = s.stoff((.05, .06, .10), .5, .45); s.svart = s.stoff((.012, .014, .022), .1, .5); s.oransje = s.stoff((.80, .15, .03), .1, .4); s.vegg = s.stoff((.13, .17, .29), .35, .5); s.gul = s.stoff((.85, .48, .05), .1, .4); s.glass = s.stoff((.75, .90, 1), 0, .04, alfa=.16); return s
def kant_(o, v=35): m = o.modifiers.new("kant", "EDGE_SPLIT"); m.split_angle = math.radians(v); return o
def stein(s, r, sted, mat, seed=1, form=(1, 1, .8), ru=.24):
    import mathutils; g = mathutils.noise; o = s.kule(r, sted, mat, 72)
    for v in o.data.vertices: q = v.co / r; v.co *= 1 + ru * g.noise(q * 1.5 + Vector((seed * 7, 0, 0))) + .08 * g.noise(q * 5) + .03 * g.noise(q * 14) - .10 * max(0, 1 - 3.2 * abs(g.cell(q * 2.2 + Vector((seed, 0, 0))) - .5))
    o.scale = form; return o
def tekstur(m, skala, a, b, ruhet=0.0):
    t = m.node_tree; p = t.nodes["Principled BSDF"]; q = t.nodes.new("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = skala; q.inputs["Detail"].default_value = 9; k = t.nodes.new("ShaderNodeTexCoord"); t.links.new(k.outputs["Object"], q.inputs["Vector"]); e = t.nodes.new("ShaderNodeValToRGB"); e.color_ramp.elements[0].color, e.color_ramp.elements[1].color = (*a, 1), (*b, 1); e.color_ramp.elements[0].position, e.color_ramp.elements[1].position = .35, .68
    t.links.new(q.outputs["Fac"], e.inputs[0]); t.links.new(e.outputs[0], p.inputs["Base Color"])
    if ruhet: u = t.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = ruhet; u.inputs["Distance"].default_value = .02; t.links.new(q.outputs["Fac"], u.inputs["Height"]); t.links.new(u.outputs[0], p.inputs["Normal"])
    return m
def ring(s, R, r, mat, z=0, n=160): return s.ror([(R * math.cos(2 * pi * i / n), R * math.sin(2 * pi * i / n), z) for i in range(n)], r, mat, True)
def sol(s): s.lampe((-60, -70, 70), (0, 0, 0), 3.6, .02, (1, .95, .88), True); s.lampe((70, -20, -30), (0, 0, 0), .5, .5, (.40, .60, 1), True)
def fyret():
    s = klar(900, 2.0, fra=(0, -10, 1.3)); sol(s); b = tekstur(s.stoff((.3, .3, .34), 0, .9), 4, (.11, .10, .14), (.44, .40, .44), .9); stein(s, .62, (0, 0, -.62), b, 4, (1.18, .9, .50)); stein(s, .16, (.52, -.3, -.42), b, 9); stein(s, .10, (-.52, -.35, -.40), b, 6); [stein(s, .05 + .03 * (i % 3), (-.3 + .13 * i, -.52, -.42 - .03 * (i % 2)), b, 20 + i) for i in range(5)]
    z0, z1 = -.38, .42; r = lambda z: .165 - .075 * (z - z0) / (z1 - z0) + .03 * math.exp(-(z - z0) / .06); n = 6
    for i in range(n): a, c = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n; s.dreid([(r(a + (c - a) * j / 6), a + (c - a) * j / 6) for j in range(7)], s.oransje if i % 2 else s.hvit, 96)
    kant_(s.dreid([(0, z1), (.15, z1), (.16, z1 + .015), (.16, z1 + .035), (0, z1 + .035)], s.mork, 96)); ring(s, .15, .006, s.staal, z1 + .10, 64); [s.ror([(.15 * math.cos(a), .15 * math.sin(a), z1 + .03), (.15 * math.cos(a), .15 * math.sin(a), z1 + .10)], .004, s.staal) for a in np.arange(0, 2 * pi, pi / 8)]
    g = s.dreid([(.085, z1 + .035), (.085, z1 + .20)], s.glass, 48); g.visible_shadow = False; [s.ror([(.087 * math.cos(a), .087 * math.sin(a), z1 + .03), (.087 * math.cos(a), .087 * math.sin(a), z1 + .20)], .006, s.mork) for a in np.arange(0, 2 * pi, pi / 4)]; kant_(s.dreid([(.115, z1 + .195), (.12, z1 + .205), (.085, z1 + .26), (.02, z1 + .295), (.012, z1 + .36), (0, z1 + .365)], s.oransje, 64))
    lykt = s.lys_stoff((1, .82, .45), 0); s.kule(.05, (0, 0, z1 + .115), lykt, 24); vin = s.lys_stoff((1, .70, .30), 0); [s.boks((.035, .02, .05), (0, -r(z) - .002, z), vin, .006) for z in (-.17, .02, .22)]; s.boks((.075, .03, .12), (0, -r(z0 + .05) - .0, z0 + .05), s.mork, .01)
    s.boks((.30, .22, .15), (.36, -.12, -.33), s.hvit, .015); o = s.boks((.34, .26, .03), (.36, -.12, -.245), s.oransje, .01); [s.boks((.05, .02, .05), (.29 + .13 * i, -.235, -.32), vin, .006) for i in range(2)]; s.ror([(.46, -.05, -.25), (.46, -.05, -.02)], .006, s.staal); sk = s.dreid([(0, .01), (.05, .025), (.075, .05)], s.staal, 32, (.46, -.05, -.02)); sk.rotation_euler = (.5, .6, 0)
    s.ror([(-.62, -.42, -.55), (-.40, -.42, -.40), (-.25, -.28, -.37), (-.12, -.15, -.36)], .012, s.gul); [s.boks((.16, .012, .10), (-.42 + .17 * i, .15, -.24), s.stoff((.02, .06, .22), .4, .2), .004) for i in range(2)]
    e = [m.node_tree.nodes["Emission"].inputs[1] for m in (lykt, vin)]; d = bpy.data.lights.new("lykt", "POINT"); d.color = (1, .80, .45); d.shadow_soft_size = .05; o = s.nytt("lykt", d); o.location = (0, -.16, z1 + .16)
    for navn, v in (("fyret-mork", 0), ("fyret-lys", 1)): e[0].default_value = .25 + 30 * v; e[1].default_value = .15 + 6 * v; d.energy = 26 * v; s.ta(f"{ut}/{navn}")
def ringen():
    s = klar(1000, 2.2, fra=(3.1, -9.4, 2.6)); sol(s); A = ny_(s); R = .90
    kant_(s.dreid([(R - .075, -.105), (R + .075, -.105), (R + .10, -.08), (R + .10, .08), (R + .075, .105), (R - .075, .105), (R - .10, .08), (R - .10, -.08), (R - .075, -.105)], tekstur(s.stoff((.62, .66, .76), .4, .36), 9, (.40, .44, .54), (.70, .74, .84), .1), 256)); [ring(s, R + .101, .010, s.oransje, z, 200) for z in (-.055, .055)]
    v1, v2 = s.lys_stoff((1, .80, .46), 4.5), s.lys_stoff((.35, .80, 1), 4)
    for i in range(72):
        a = 2 * pi * i / 72
        if i % 6 == 0: o = s.boks((.05, .05, .23), ((R) * math.cos(a), (R) * math.sin(a), 0), s.vegg, .012); o.scale.x = 4.3; o.rotation_euler = (0, 0, a); continue
        for z, y in ((-.107, 0), (.107, 0)):
            if (i * 7) % 5: o = s.boks((.05, .035, .006), (R * math.cos(a), R * math.sin(a), z), v2 if i % 9 == 4 else v1, .002); o.rotation_euler = (0, 0, a)
    for i in range(6):
        a = i * pi / 3 + .2; c, q = math.cos(a), math.sin(a); s.ror([(.14 * c, .14 * q, 0), ((R - .09) * c, (R - .09) * q, 0)], .034, s.hvit); [ring_ for ring_ in ()]; s.boks((.06, .10, .10), (.46 * c, .46 * q, 0), s.vegg, .015).rotation_euler = (0, 0, a)
    kant_(s.dreid([(0, -.30), (.09, -.30), (.13, -.25), (.19, -.12), (.19, .12), (.13, .25), (.09, .30), (0, .30)], s.hvit, 96)); ring(s, .192, .014, s.oransje, 0, 80); ring(s, .10, .012, v2, .30, 60); ring(s, .10, .012, v2, -.30, 60); s.ror([(0, 0, .30), (0, 0, .62)], .02, s.staal); s.ror([(0, 0, -.30), (0, 0, -.55)], .02, s.staal); pa = tekstur(s.stoff((.02, .07, .26), .5, .2), 3, (.015, .05, .20), (.03, .10, .34)); [s.boks((.30, .012, .13), (m * .19, 0, z), pa, .004) for m in (-1, 1) for z in (.50,)]
    for o in A(): o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(Vector((-.16, -1, .30)).normalized()) @ o.rotation_euler.to_quaternion(); o.location = Vector((0, 0, 1)).rotation_difference(Vector((-.16, -1, .30)).normalized()) @ o.location
    s.ta(f"{ut}/ringen")
def ny_(s): n = set(bpy.data.objects); return lambda: [o for o in bpy.data.objects if o not in n]
def mork():
    s = klar(900, 2.2, fra=(-2.6, -9.5, 2.4)); sol(s); sk = tekstur(s.stoff((.10, .11, .20), .7, .4), 5, (.055, .06, .12), (.15, .15, .27), .15); li = s.lys_stoff((.46, .20, 1), 7); lj = s.lys_stoff((.60, .32, 1), 2.4)
    def okt(r0, r1, y0, y1, mat): p = [(r * math.cos(pi / 8 + i * pi / 4), y, r * math.sin(pi / 8 + i * pi / 4)) for r, y in ((r0, y0), (r1, y1)) for i in range(8)]; return s.flate(p, [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)] + [tuple(range(7, -1, -1)), tuple(range(8, 16))], mat)
    okt(.72, .86, -.42, -.30, sk); okt(.86, .86, -.30, .30, sk); okt(.86, .60, .30, .50, sk); okt(.50, .56, -.52, -.42, s.mork); okt(.60, .60, .5, .8, s.mork)
    for i in range(8): a, b = pi / 8 + i * pi / 4, pi / 8 + (i + 1) * pi / 4; s.ror([(.865 * math.cos(a), -.30, .865 * math.sin(a)), (.865 * math.cos(a), .30, .865 * math.sin(a))], .022, s.staal); s.ror([(.735 * math.cos(a), -.43, .735 * math.sin(a)), (.735 * math.cos(b), -.43, .735 * math.sin(b))], .012, lj)
    s.boks((.52, .10, .52), (0, -.55, 0), s.svart, .05); [s.boks(st, sted, li, .008) for st, sted in (((.46, .03, .03), (0, -.61, .23)), ((.46, .03, .03), (0, -.61, -.23)), ((.03, .03, .46), (-.23, -.61, 0)), ((.03, .03, .46), (.23, -.61, 0)))]; [s.boks((.20, .05, .42), (m * .105, -.60, 0), s.staal, .02) for m in (-1, 1)]; s.boks((.012, .03, .42), (0, -.625, 0), li, .002)
    for i in range(8):
        a = i * pi / 4; c, q = math.cos(a), math.sin(a)
        if i in (1, 3, 5, 7): o = s.boks((.16, .05, .09), (.62 * c, -.44, .62 * q), s.svart, .015); o.rotation_euler = (0, -a, 0); o = s.boks((.11, .02, .035), (.62 * c, -.475, .62 * q), lj, .006); o.rotation_euler = (0, -a, 0)
    s.ror([(.3, 0, .82), (.3, 0, 1.06)], .014, s.staal); s.ror([(-.2, 0, .82), (-.2, 0, .98)], .010, s.staal); s.kule(.022, (.3, 0, 1.06), s.lys_stoff((1, .12, .08), 9), 12); d = bpy.data.lights.new("v", "POINT"); d.color = (.55, .25, 1); d.energy = 40; d.shadow_soft_size = .1; s.nytt("v", d).location = (0, -1.0, 0); s.ta(f"{ut}/morkestasjonen")
def stjerne(navn, F):
    """Overflata på en stjerne: kornete, mørkere mot kanten, med noen flekker."""
    s = klar(800, 2.04, 24); s.S.view_settings.view_transform = "Standard"; s.S.view_settings.look = "None"; m = bpy.data.materials.new("sol"); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); N = lambda q: n.new("ShaderNode" + q)
    k = N("TexCoord"); a, b, v = N("TexNoise"), N("TexNoise"), N("TexVoronoi"); a.inputs["Scale"].default_value = 2.6; a.inputs["Detail"].default_value = 6; a.inputs["Distortion"].default_value = 1.2; b.inputs["Scale"].default_value = 16; b.inputs["Detail"].default_value = 7; v.inputs["Scale"].default_value = 26; [l.new(k.outputs["Object"], q.inputs["Vector"]) for q in (a, b, v)]
    def reg(op, x, y): q = N("Math"); q.operation = op; [(l.new(z, q.inputs[i]) if hasattr(z, "links") else setattr(q.inputs[i], "default_value", z)) for i, z in enumerate((x, y))]; return q.outputs[0]
    h = reg("ADD", reg("MULTIPLY", a.outputs["Fac"], .75), reg("ADD", reg("MULTIPLY", b.outputs["Fac"], .42), reg("MULTIPLY", v.outputs["Distance"], -.28))); w = N("LayerWeight"); w.inputs["Blend"].default_value = .5; h = reg("SUBTRACT", h, reg("MULTIPLY", reg("POWER", w.outputs["Facing"], 2.2), .42)); r = N("ValToRGB"); l.new(h, r.inputs[0]); e = r.color_ramp.elements; e[0].position, e[0].color = F[0][0], (*F[0][1], 1); e[1].position, e[1].color = F[-1][0], (*F[-1][1], 1)
    for p, f in F[1:-1]: q = e.new(p); q.color = (*f, 1)
    g, u = N("Emission"), N("OutputMaterial"); l.new(r.outputs[0], g.inputs[0]); l.new(g.outputs[0], u.inputs[0]); s.kule(1.0, (0, 0, 0), m, 96); s.ta(f"{ut}/{navn}")
SOL = {"gul": ("stjerne-gul", [(.10, (.55, .10, .01)), (.28, (.95, .32, .03)), (.42, (1, .62, .16)), (.56, (1, .86, .46)), (.70, (1, .98, .86))]), "blaa": ("stjerne-blaa", [(.10, (.06, .16, .62)), (.28, (.16, .36, .95)), (.42, (.40, .62, 1)), (.56, (.70, .85, 1)), (.70, (.97, .99, 1))])}
for h in hva or ["fyret", "ringen", "mork", "gul", "blaa"]: {"fyret": fyret, "ringen": ringen, "mork": mork}.get(h, lambda h=h: stjerne(*SOL[h]))(); print("FERDIG", h, flush=True)
