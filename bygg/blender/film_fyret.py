"""Scenene til filmen «Fyret er tent», slutten på kapittel 3 av Siste dråpe, og modellene den deler med film_signalet.py: fjellet, Fyret og strålen.
Rendres av film_motor.py. Lengder i meter. Fyret har samme form og farger som på kartet (spill_steder.py)."""
from f1_felles import *
import film_intro as FI
from film_intro import nordlys, draapen, ny, brenn, lys_i, flakk, maane
from film_hjem import flammer
from figurer import Astronaut, ring
from mathutils import noise
def gr(s, sted=(0, 0, 0), vri=(0, 0, 0), f=None):
    g = FI.gruppe(s, sted, vri); g.parent = f; return g
LYS, Z0 = (1, .80, .46), 28.9   # fargen på lyset, og høyden til lykta over bakken
# ---------- Fjellet ----------
PLASS = (-11.3, 1.0)   # her står Dråpen. Toppen er flat ut til 15 m fra midten, og beina rekker 3,4 m ut
def hoyde(x, y, seed=0.0):
    r = math.hypot(x, y); q = Vector((x / 430 + 7.3 + seed, y / 430 - 2.1, .4)); a = klem((r - 15) / 170); f = noise.ridged_multi_fractal(q, 1.0, 2.1, 6, 1.0, 2.0)
    return -215 * (1 - math.exp(-max(0, r - 15) / 210)) + a * (150 * (f - .85)) + min(1, r / 60) * 1.6 * noise.noise(Vector((x / 11, y / 11, 3))) + .22 * noise.noise(Vector((x / 2.6, y / 2.6, 9)))
def snostoff(s):
    """Snø der det er slakt, og mørk stein der det er bratt."""
    m = s.stoff((.7, .75, .85), 0, .62); n, l = m.node_tree.nodes, m.node_tree.links; p = n["Principled BSDF"]; p.inputs["Subsurface Weight"].default_value = 0
    g, x, k, no, a, r, b, u = (n.new("ShaderNode" + q) for q in ("NewGeometry", "SeparateXYZ", "TexCoord", "TexNoise", "Math", "ValToRGB", "TexNoise", "Bump"))
    l.new(g.outputs["Normal"], x.inputs[0]); l.new(k.outputs["Object"], no.inputs["Vector"]); no.inputs["Scale"].default_value = .06; no.inputs["Detail"].default_value = 9; a.operation = "MULTIPLY_ADD"; l.new(no.outputs[0], a.inputs[0]); a.inputs[1].default_value = .34; l.new(x.outputs[2], a.inputs[2])
    e = r.color_ramp.elements; e[0].position, e[0].color = .80, (.045, .040, .060, 1); e[1].position, e[1].color = .93, (.70, .78, .92, 1); l.new(a.outputs[0], r.inputs[0]); l.new(r.outputs[0], p.inputs["Base Color"])
    l.new(k.outputs["Object"], b.inputs["Vector"]); b.inputs["Scale"].default_value = .7; b.inputs["Detail"].default_value = 10; u.inputs["Strength"].default_value = .45; u.inputs["Distance"].default_value = .5; l.new(b.outputs[0], u.inputs["Height"]); l.new(u.outputs[0], p.inputs["Normal"]); return m
def fjell(s, n=300, m=720, R=5200):
    r = np.concatenate([np.linspace(.2, 16, 26), 16 * (R / 16) ** np.linspace(0, 1, n - 25)[1:]]); w = np.linspace(0, 2 * math.pi, m, endpoint=False); P = [(a * math.cos(b), a * math.sin(b)) for a in r for b in w]; N = len(r)
    p = [(x, y, hoyde(x, y)) for x, y in P]; f = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(N - 1) for i in range(m)] + [tuple(range(m))[::-1]]; return s.flate(p, f, snostoff(s), True)
# ---------- Fyret ----------
def straale(s, f, L=1500, r0=.9, spredning=.034, styrke=.15):
    """Lyskjegle langs +x. Den er svakere lenger ute og mot kanten. Gir gruppa og styrken."""
    g = gr(s, (0, 0, 0), (0, 0, 0), f); ut = []
    for k, st in ((1.0, 1.0), (.55, 1.4)):
        m, l = nytt_stoff("straale"); c, x, a, b, w, q, e, z, t, o = (node(m, "ShaderNode" + n) for n in ("TexCoord", "SeparateXYZ", "Math", "Math", "LayerWeight", "Math", "Emission", "AddShader", "BsdfTransparent", "OutputMaterial"))
        l.new(c.outputs["Object"], x.inputs[0]); a.operation = "DIVIDE"; a.inputs[0].default_value = 60; b.operation = "ADD"; b.inputs[1].default_value = 60; l.new(x.outputs[0], b.inputs[0]); l.new(b.outputs[0], a.inputs[1])
        w.inputs["Blend"].default_value = .5; i = node(m, "ShaderNodeMath"); i.operation = "SUBTRACT"; i.inputs[0].default_value = 1; l.new(w.outputs["Facing"], i.inputs[1]); j = node(m, "ShaderNodeMath"); j.operation = "POWER"; j.inputs[1].default_value = 1.6; l.new(i.outputs[0], j.inputs[0])
        q.operation = "MULTIPLY"; l.new(a.outputs[0], q.inputs[0]); l.new(j.outputs[0], q.inputs[1]); v = node(m, "ShaderNodeMath"); v.operation = "MULTIPLY"; v.inputs[1].default_value = 0; l.new(q.outputs[0], v.inputs[0]); l.new(v.outputs[0], e.inputs[1]); e.inputs[0].default_value = (*LYS, 1)
        l.new(e.outputs[0], z.inputs[0]); l.new(t.outputs[0], z.inputs[1]); l.new(z.outputs[0], o.inputs[0]); d = s.dreid([(k * (r0 + spredning * x_), x_) for x_ in np.concatenate([[0], np.geomspace(3, L, 30)])], m, 64, forelder=g, akse="x"); d.visible_shadow = d.visible_diffuse = d.visible_glossy = False; ut.append((v.inputs[1], styrke * st, d))
    def sett(u):
        for i, st, d in ut: i.default_value = st * u; d.hide_render = u < .003
    return g, sett
def fyr(s, g, spot=True):
    """Fyrtårnet med huset. Gir funksjonen lys(u, vinkel): u er 0 (av) til 1, og linsene med de to strålene står i vinkelen."""
    hv, og, mo, st = s.stoff((.78, .80, .86), .05, .42), s.stoff((.80, .15, .03), .1, .42), s.stoff((.035, .042, .075), .55, .42), s.stoff((.50, .54, .62), .9, .32); r = lambda z: 3.9 - 1.55 * z / 26 + .8 * math.exp(-z / 1.6)
    s.dreid([(0, -3), (5.6, -3), (5.4, .5), (0, .5)], s.stoff((.24, .25, .30), 0, .85), 64, forelder=g)
    for i in range(6): a, b = 26 * i / 6, 26 * (i + 1) / 6; s.dreid([(r(a + (b - a) * j / 8), a + (b - a) * j / 8) for j in range(9)], og if i % 2 else hv, 96, forelder=g)
    q = s.dreid([(0, 26), (4.1, 26), (4.3, 26.3), (4.3, 26.8), (0, 26.8)], mo, 96, forelder=g); q.modifiers.new("k", "EDGE_SPLIT").split_angle = .6
    for z in (27.4, 28.0): s.ror([(4.1 * math.cos(a), 4.1 * math.sin(a), z) for a in np.linspace(0, 2 * math.pi, 80, endpoint=False)], .055, st, True, forelder=g)
    [s.ror([(4.1 * math.cos(a), 4.1 * math.sin(a), 26.7), (4.1 * math.cos(a), 4.1 * math.sin(a), 28.0)], .05, st, forelder=g) for a in np.arange(0, 2 * math.pi, math.pi / 10)]
    gl = s.dreid([(2.45, 26.8), (2.45, 31.4)], glass(s, (.8, .9, 1), .07), 64, forelder=g); gl.visible_shadow = False
    for a in np.arange(0, 2 * math.pi, math.pi / 5) + .31: s.ror([(2.5 * math.cos(a), 2.5 * math.sin(a), 26.7), (2.5 * math.cos(a), 2.5 * math.sin(a), 31.4)], .075, mo, forelder=g).visible_shadow = False
    q = s.dreid([(0, 31.2), (3.1, 31.3), (3.2, 31.7), (2.2, 32.9), (.7, 33.8), (.5, 34.7), (0, 34.8)], og, 72, forelder=g); q.modifiers.new("k", "EDGE_SPLIT").split_angle = .7; s.ror([(0, 0, 34.6), (0, 0, 37.6)], .07, st, forelder=g)
    # Lykta: en glødespiral, og to runde linser med ringer på hver side
    tr = s.lys_stoff((1, .5, .15), 0); s.ror([(.24 * math.cos(.9 * i), .24 * math.sin(.9 * i), Z0 - .45 + .9 * i / 60) for i in range(61)], .05, tr, forelder=g); k = s.kule(.42, (0, 0, Z0), s.stoff((.9, .95, 1), 0, .02, alfa=.08), 32, g); k.visible_shadow = False
    o = gr(s, (0, 0, Z0), (0, 0, 0), g); li = s.stoff((.80, .90, 1), .1, .05, .0, LYS, .34); ra = s.stoff((.70, .48, .18), .95, .25); le = prins(li)["Emission Strength"]
    for m in (1, -1):
        for a, b in ((0, .34), (.40, .68), (.74, .98), (1.04, 1.24), (1.30, 1.46)): q = s.dreid([(a, m * .95), (b, m * .95), (b, m * 1.02), (a if a else .001, m * (1.02 + .32 * (b - a) + (.10 if not a else .06)))], li, 72, forelder=o, akse="x"); q.visible_shadow = False
        s.dreid([(1.50, m * .90), (1.62, m * .90), (1.62, m * 1.12), (1.50, m * 1.12), (1.50, m * .90)], ra, 72, forelder=o, akse="x").visible_shadow = False
    for z in (-1.75, 1.75): s.dreid([(0, z - .05), (1.25, z - .05), (1.25, z + .05), (0, z + .05)], ra, 48, forelder=o).visible_shadow = False
    st_, lamper = [], []
    for m in (0, 180):
        h, f = straale(s, o); h.rotation_euler = (0, 0, math.radians(m)); st_.append(f)
        if spot: d = bpy.data.lights.new("spot", "SPOT"); d.color = (1, .86, .60); d.spot_size = math.radians(6.5); d.spot_blend = .8; d.shadow_soft_size = .8; q = s.nytt("spot", d, None, h); q.location = (3.2, 0, 0); q.rotation_euler = (0, math.radians(-90), 0); lamper.append(d)
    d = bpy.data.lights.new("lykt", "POINT"); d.color = LYS; d.shadow_soft_size = .3; q = s.nytt("lykt", d, None, g); q.location = (0, 0, Z0)
    # Huset, vinduer, dør og skålen
    vin = s.lys_stoff((1, .66, .28), 0); [s.boks((.9, .2, 1.3), (0, -r(z) - .02, z), vin, .06, g) for z in (8.5, 14.6, 21)]; s.boks((1.7, .3, 2.9), (0, -r(1.6) - .08, 2.0), mo, .1, g)
    s.boks((9.5, 6.5, 4.0), (10.5, 2.5, 1.7), hv, .15, g); s.boks((10.4, 7.4, .6), (10.5, 2.5, 3.9), og, .15, g); [s.boks((1.5, .2, 1.4), (x, -.82, 2.0), vin, .05, g) for x in (8.2, 10.8, 13.2)]; sn = s.stoff((.75, .82, .95), 0, .6); s.boks((10.2, 7.2, .35), (10.5, 2.5, 4.3), sn, .16, g)
    s.ror([(13.8, 4, 4.2), (13.8, 4, 8.2)], .12, st, forelder=g); sk = s.dreid([(0, 0), (.9, .2), (1.6, .75), (1.68, .75), (.95, .1), (0, -.1)], hv, 48, (13.8, 4, 8.2), g); sk.rotation_euler = (math.radians(35), math.radians(-25), 0); hd = bpy.data.lights.new("hus", "POINT"); hd.color = (1, .62, .28); hd.shadow_soft_size = .6; q = s.nytt("hus", hd, None, g); q.location = (10.5, -3.6, 2.4)
    hal = Glod(s, LYS, 15)
    def lys(u, vinkel=0.0, hus=1.0, stor=1.0, mot=1.0, dis=.55):
        """u: glødetråden. mot: hvor mye av lyset som går i strålene."""
        i = emi(tr); i[0].default_value = (1, .16 + .62 * min(1, u), .02 + .46 * min(1, u) ** 1.5, 1); i[1].default_value = .04 + 60 * u ** 2; le.default_value = 1.5 * u ** 1.5; d.energy = 5200 * u ** 1.6; o.rotation_euler = (0, 0, math.radians(vinkel)); emi(vin)[1].default_value = .05 + 4.5 * hus; hd.energy = 260 * hus
        for f in st_: f(u ** 2 * mot)
        for q in lamper: q.energy = 1.1e8 * u ** 2 * mot
        bpy.context.view_layer.update(); c = g.matrix_world @ Vector((0, 0, Z0)); v = Vector(s.kam.location) - c; v.normalize(); hal.sett(c + v * 3.4, 9 * stor, dis * u ** 1.5)
    lys.sentrum = lambda: g.matrix_world @ Vector((0, 0, Z0)); lys.linser = o; return lys
def kabel(s, p, r=.16): return s.ror([(x, y, max(hoyde(x + a, y + c) for a in (-.5, 0, .5) for c in (-.5, 0, .5)) + r * .8) for x, y in p], r, s.stoff((.95, .55, .04), 0, .45, .05))
def natt(s, a=.42, b=.10): s.lampe((-300, 180, 210), (0, 0, 0), a, .02, (.50, .66, 1), True); s.lampe((200, -260, 120), (0, 0, 0), b, .6, (.42, .50, 1), True)
def himmel(): return ny((.0016, .0028, .0085), 40)
# ---------- Opptakene ----------
def toppen(o):
    s = himmel(); s.stjerner(3000, seed=17, str_=1.2); fjell(s); natt(s, .55, .14); g = gr(s, (0, 0, .1)); F = fyr(s, g); kabel(s, [(-6 - 1.5 * i, -7 - 2.2 * i + 3 * math.sin(i / 5)) for i in range(60)] + []); d = gr(s); fl, li = draapen(s, d, .8); L = PLASS; zb = hoyde(*L)
    def sett(t):
        i = t - o.fra; u = 1 - (1 - klem(i / (o.varighet - 1.4))) ** 2.1; d.location = (L[0] - 16 * (1 - u), L[1] - 8 * (1 - u), zb + 34 * (1 - u)); d.rotation_euler = (0, math.radians(9 * (1 - u) ** 1.5), math.radians(20)); flammer(fl, li, t, .85 * (i < o.varighet - 1.4) * (1 - .0 * u)); li.energy *= 1.6; k = myk(i / o.varighet)
        s.se((-52 + 5 * k, -74 + 5 * k, 7 + 2.5 * k), (-4, 0, 15.5 - 1.5 * k), 33); F(0, 25, .8); s.merker = {}
    return s, sett
def bryter(o):
    s = himmel(); s.stjerner(2200, seed=17, str_=1.2); fjell(s, 170, 420, 2600); natt(s, .8, .2); T0 = o.varighet - 1.5; A = Astronaut(s); zf = hoyde(0, -14) + 1.52; A.g.location = (-1.15, -14, zf); mo, me, gu, hv = s.stoff((.05, .065, .12), .5, .42), s.stoff((.66, .68, .72), .95, .22), s.stoff((.90, .50, .04), .1, .4), stoffet(s)
    lue(s, A.hj, hv); kx, zk = .62, zf - .60; s.boks((.85, 1.5, 1.15), (kx + .30, -14, zk - .12), mo, .06); s.boks((.06, 1.2, .22), (kx - .14, -14, zk + .22), s.stoff((.02, .025, .04), .3, .3), .02); piv = Vector((kx - .02, -14, zk + .40)); s.boks((.60, .26, .05), (kx + .12, -14, zk + .47), s.stoff((.012, .014, .02), .3, .4), .02)
    staenger = [s.strek(2, .034, me) for _ in range(2)]; tverr = s.strek(2, .048, gu); la = [s.lys_stoff((1, .05, .03), 5) for _ in range(5)]; [s.kule(.040, (kx - .17, -14 + .22 * (k - 2), zk + .22), m, 20) for k, m in enumerate(la)]; tavle = s.boks((.05, 1.5, .55), (kx + .66, -14, zk + .95), mo, .03); mb = s.lys_stoff((1, .12, .04), 1.0); s.boks((.012, 1.2, .10), (kx + .628, -14, zk + 1.02), mb, .0)
    pl = bpy.data.lights.new("l", "POINT"); pl.shadow_soft_size = .3; pq = s.nytt("l", pl); pq.location = (kx - .55, -14, zk + .55); s.lampe((-1.0, -18.5, zf + 2.6), (0, -14, zf + .3), 190, 1.2, (1, .84, .62)); s.lampe((-4.2, -11, zf + 2.2), (-1, -14, zf + .3), 120, 1.2, (.45, .62, 1)); ta = gr(s, (15, 9, hoyde(15, 9))); F = fyr(s, ta, False)
    def sett(t):
        i = t - o.fra; gr_ = mellom(i, 1.0, 2.4); du = mellom(i, T0 - .75, T0) ; uu = .02 + .30 * gr_ - .0 + .62 * du; A.arm(uu, .15); A.g.rotation_euler = (0, .02 + .10 * du, 0); A.g.location = (-1.15 + .06 * du, -14, zf); A.hj.rotation_euler = (.0, .16 - .10 * du, .10 * math.sin(.7 * i)); bpy.context.view_layer.update()
        ha = lambda y, u=max(uu, .32): A.g.matrix_world @ Vector((.42 + .52 * u + .015, y, .155)); a, b = ha(-.42), ha(.42); tverr.sett([a, b]); [q.sett([piv + Vector((0, y, 0)), (a if y < 0 else b) + Vector((0, -math.copysign(.18, y), 0))]) for q, y in zip(staenger, (-.24, .24))]
        for k, m in enumerate(la): paa = i > T0 + .10 + .12 * k; emi(m)[0].default_value = ((.05, 1, .30, 1) if paa else (1, .05, .03, 1)); emi(m)[1].default_value = 7
        paa = mellom(i, T0 + .1, T0 + .7); emi(mb)[0].default_value = (1 - .95 * paa, .12 + .85 * paa, .04 + .30 * paa, 1); emi(mb)[1].default_value = 1.0 + 3 * paa; pl.color = (1 - .9 * paa, .10 + .8 * paa, .05 + .28 * paa); pl.energy = 7 + 8 * paa
        k = myk(i / o.varighet); s.se((-.9 + 1.1 * k, -19.2 + .3 * k, zf + .85 - .1 * k), (-.18 + .16 * k, -14, zf + .20), 42); F(.0, 10, .8); s.merker = {}
    return s, sett
def stoffet(s):
    from figurer import stoff_toy
    return stoff_toy(s, (.86, .87, .90), .85, .35, 6)
def lue(s, hj, m):
    """Kokkelua: et bånd rundt hjelmen og en luftig topp."""
    s.dreid([(.255, .26), (.262, .27), (.262, .47), (.255, .48), (0, .48)], m, 64, forelder=hj); p, n = [], 96
    for j, (r, z) in enumerate([(.25, .46), (.33, .50), (.375, .57), (.36, .65), (.27, .70), (.12, .715), (.001, .71)]): p += [(r * (1 + .055 * math.cos(9 * a) * (j < 5)) * math.cos(a), r * (1 + .055 * math.cos(9 * a) * (j < 5)) * math.sin(a), z + .012 * math.cos(9 * a) * (0 < j < 5)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    q = s.flate(p, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(6) for i in range(n)], m, True, hj); q.modifiers.new("t", "SUBSURF").render_levels = 1
def klikk(o):
    s = himmel(); s.stjerner(2600, seed=17, str_=1.2); g = gr(s); F = fyr(s, g, False); natt(s, .5, .16); T0 = o.start_
    def sett(t):
        i = t - o.fra; u = .30 * mellom(i, T0, T0 + .5) + .25 * mellom(i, T0 + .9, T0 + 1.6) + .45 * mellom(i, T0 + 2.0, T0 + 3.3); w = 40 + 34 * max(0, i - T0 - 1.6) ** 1.35; k = myk(i / o.varighet)
        s.se((-8.6 - 2.6 * k, -11.6 - 3.6 * k, Z0 - 1.0 - .8 * k), (0, 0, Z0 + .1), 36); F(u, w, .8, .42 + .12 * u, mellom(i, T0 + 2.4, T0 + 3.8) * .8, .40); s.merker = {}
    return s, sett
def feier(o):
    s = himmel(); s.stjerner(3000, seed=17, str_=1.2); fjell(s); natt(s, .95, .26); g = gr(s, (0, 0, .1)); F = fyr(s, g); d = gr(s, (*PLASS, hoyde(*PLASS)), (0, 0, 20)); draapen(s, d); F.linser.rotation_mode = "XYZ"
    def sett(t):
        i = t - o.fra; k = myk(i / o.varighet); a = math.radians(-112 + 20 * k); R = 175 + 25 * k; s.se((R * math.cos(a), R * math.sin(a), 62 + 16 * k), (30 - 12 * k, 40, 12), 27); F(1, 205 + 36 * i, 1, 1.6, 1.5, .8); F.linser.rotation_euler[1] = math.radians(3.2); s.merker = {}
    return s, sett
def utsikt(o):
    """Langt ute. Ingen luft her, så strålen synes ikke. Vi ser bare et glimt hver gang den peker mot oss."""
    s = ny(); s.stjerner(3400, seed=41, str_=1.2); K = Vector((-150, 1500, -170)); m = maane(s, K, 150, 6, 380); next(q for q in m.data.materials[0].node_tree.nodes if q.type == "VALTORGB").color_ramp.elements[1].color = (.62, .68, .80, 1); s.lampe((-300, 120, 160), (0, 0, 0), 1.5, .01, (.80, .88, 1), True); s.lampe((260, -200, -60), (0, 0, 0), .10, .5, (.4, .55, 1), True)
    P = K + Vector((.30, -.62, .72)).normalized() * 151; ild, sto, kj = Glod(s, LYS, 8), Glod(s, LYS, 16), Glod(s, (1, .95, .82), 14); a, b = gr(s), gr(s); H, d = nordlys(s, a, 1, 1), gr(s, f=b); a.scale = (.42,) * 3; fl, li = draapen(s, d, .8); b.scale = (1.5,) * 3; per = 2.6
    for q in (a, b): q.rotation_mode = "QUATERNION"
    def sett(t):
        i = t - o.fra; f = ((i + 1.1) % per) / per; g_ = math.exp(-((f - .5) * per / .16) ** 2); v = (Vector(s.kam.location) - P).normalized(); u = i / o.varighet; s.se((0, 0, 30 - 8 * u), (-70 + 26 * myk(u), 1500, 10), 42 - 3 * u)
        ild.sett(P + v * 4, 34 + 66 * g_, .5 + 1.6 * g_); sto.sett(P + v * 6, 44 + 62 * g_, .02 + .26 * g_); kj.sett(P + v * 8, 9 + 12 * g_, 1.6 + 3 * g_)
        ra = (P + Vector((60, 0, 60)) - Vector((88, 330, -14))).normalized(); a.location = Vector((88, 330, -14)) + ra * (10 + 20 * i); a.rotation_quaternion = ra.to_track_quat("X", "Z"); brenn(H, t, .9); rb = (P - Vector((-78, 215, 66))).normalized(); b.location = Vector((-78, 215, 66)) + rb * (16 * i); b.rotation_quaternion = rb.to_track_quat("Z", "Y"); flammer(fl, li, t, .8); s.merker = {}
    return s, sett
def med_start(f, navn):
    def g(o): o.start_ = o.S[navn]["start"] + .15; return f(o)
    return g
OPPTAK = [("toppen", "toppen", toppen), ("bryter", "bryter", bryter), ("klikk", "klikk", med_start(klikk, "klikk")), ("feier", "feier", feier), ("utsikt", "utsikt", utsikt)]
