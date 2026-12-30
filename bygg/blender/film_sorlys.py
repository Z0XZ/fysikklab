"""Scenene til sluttfilmen «Sørlys svarer» i Siste dråpe. Rendres av film_motor.py.
Sørlys er bygd som Nordlys (nordlys() i film_intro.py), men har fargene til sørlyset, varmere skrog og to solvinger. Lengder i meter."""
from f1_felles import *
import film_intro as FI
from film_intro import nordlys, draapen, ny, brenn, lys_i, flakk, maanestoff
import jord_stoff as J
from figurer import Astronaut
SORLYS = ((1.0, .42, .05), (1.0, .10, .12), (.95, .06, .42), (.42, .08, 1.0))
def gr(s, sted=(0, 0, 0), vri=(0, 0, 0)): return FI.gruppe(s, sted, vri)
def sorlys(s, g, motor=0.0, lys=0.0, hver=False):
    H = nordlys(s, g, motor, lys, navn="SØRLYS", farger=SORLYS, skrogf=(.60, .52, .47), finnef=(.42, .06, .05), hver=hver)
    pa, ra, ko = s.stoff((.012, .03, .15), .5, .16), s.stoff((.62, .55, .45), .8, .3), s.stoff((.10, .10, .13), .6, .4)
    for z in (-1, 1):   # solvingene
        s.ror([(27, 0, z * 9), (27, 0, z * 38)], .45, ko, forelder=g); s.boks((13, .35, 20), (27, 0, z * 27), pa, .05, g)
        for k in range(6): s.boks((13.3, .5, .28), (27, 0, z * (17 + 4 * k)), ra, 0, g)
        for x in (-6.5, -2.2, 2.2, 6.5): s.boks((.28, .5, 20), (27 + x, 0, z * 27), ra, 0, g)
    return H
def planet(s, sted, R, akse=(18, -14, 0), styrke=1.0):
    """Den magnetiske planeten: mørke, blågrønne skybelter, en tynn luft og sørlys i en ring rundt polen."""
    g = gr(s, sted, akse); m = s.stoff((1, 1, 1), 0, .85); n, l = m.node_tree.nodes, m.node_tree.links; tk = node(m, "ShaderNodeTexCoord"); mp = node(m, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.1 / R, 1.1 / R, 5.5 / R); no = node(m, "ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 1.0; no.inputs["Detail"].default_value = 9; no.inputs["Roughness"].default_value = .58; no.inputs["Distortion"].default_value = .9
    l.new(tk.outputs["Object"], mp.inputs[0]); l.new(mp.outputs[0], no.inputs["Vector"]); f = rampe(m, (.28, (.010, .035, .085)), (.44, (.025, .13, .20)), (.55, (.10, .30, .34)), (.66, (.045, .15, .26)), (.80, (.34, .46, .46))); l.new(no.outputs[0], f.inputs[0]); l.new(f.outputs[0], prins(m)["Base Color"]); k = s.kule(R, (0, 0, 0), m, 140, g)
    a, la = nytt_stoff("luft"); v = node(a, "ShaderNodeLayerWeight", Blend=.25); c = rampe(a, (.0, (0, 0, 0)), (.55, (.01, .07, .12)), (.85, (.08, .42, .62)), (1, (0, 0, 0))); la.new(v.outputs["Facing"], c.inputs[0]); e = node(a, "ShaderNodeEmission", Strength=.55); la.new(c.outputs[0], e.inputs[0]); q, tr, ut = node(a, "ShaderNodeAddShader"), node(a, "ShaderNodeBsdfTransparent"), node(a, "ShaderNodeOutputMaterial"); la.new(e.outputs[0], q.inputs[0]); la.new(tr.outputs[0], q.inputs[1]); la.new(q.outputs[0], ut.inputs[0]); o = s.kule(R * 1.022, (0, 0, 0), a, 140, g); o.visible_shadow = False
    rn = np.random.default_rng(5); lag_ = []
    for b, (pol, fa) in enumerate(((.34, (.01, 1.0, .22)), (.42, (1.0, .015, .10)), (.29, (.35, .02, 1.0)))):
        ph = rn.random(4) * 6.28; w = np.linspace(0, 2 * math.pi, 360, endpoint=False); th = pol + .030 * np.sin(3 * w + ph[0]) + .016 * np.sin(7 * w + ph[1]) + .008 * np.sin(17 * w + ph[2])
        for h in range(9):
            r0, r1 = R * 1.003, R * (1.006 + .0011 * (h + 1) ** 1.9); th = pol + .030 * np.sin(3 * w + ph[0]) + .016 * np.sin(7 * w + ph[1]) + .008 * np.sin(17 * w + ph[2]) + .0035 * (h - 4) * np.sin(2 * w + ph[3]) ** 2; p = [(r * math.sin(t) * math.cos(x), r * math.sin(t) * math.sin(x), r * math.cos(t)) for r in (r0, r1) for x, t in zip(w, th)]; N = len(w); st = s.lys_stoff(fa, .11 * styrke, .999); o = s.flate(p, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], st, True, g); o.visible_shadow = False; lag_.append((emi(st)[1], b, h))
    def blaff(t):
        for q, b, h in lag_: q.default_value = .11 * styrke * (.72 + .28 * math.sin(.9 * t + 2.1 * b + .4 * h))
    return g, k, blaff
def sol(s, a=3.2, b=.4, fra=(-260, -300, 260)): s.lampe(fra, (0, 0, 0), a, .01, (1, .95, .88), True); s.lampe((200, -100, -160), (0, 0, 0), b, .5, (.40, .65, 1), True)
P0 = ((150, 760, -330), 330)
def moerkt(o):
    s = ny(); s.stjerner(2600, seed=21, str_=1.15); g = gr(s, (0, 0, 0), (4, 3, 12)); H = sorlys(s, g, 0, 0); lys_i(H, 0); [setattr(q, "default_value", .02) for q in H["stripe"]]; _, k, blaff = planet(s, *P0, akse=(38, -10, 0)); sol(s, 1.3, .22, (300, -120, 160))
    def sett(t): i = t - o.fra; x, y, z, a, b, c, l = bane([(o.fra - 1, -40, -190, 26, 20, 0, 8, 34), (o.til + 1, 14, -150, 12, 6, 0, 3, 35)], t); g.rotation_euler = [math.radians(q) for q in (4 + .5 * i, 3, 12 + .5 * i)]; blaff(t); s.se((x, y, z), (a, b, c), l); s.merker = {}
    return s, sett
def tennes(o):
    s = ny(); s.stjerner(2600, seed=9, str_=1.15); g = gr(s); H = sorlys(s, g, 0, 0, True); _, _, blaff = planet(s, (420, 700, -420), 380, akse=(30, -20, 0)); sol(s, 1.5, .35, (220, -260, 220)); v = sorted(H["hver"], key=lambda q: -q[0]); T = np.linspace(.9, o.varighet - 3.0, len(v)); d = bpy.data.lights.new("v", "POINT"); d.color = (1, .7, .35); d.shadow_soft_size = 3; q0 = s.nytt("v", d); q0.location = (0, -26, 6)
    def sett(t):
        i = t - o.fra; u = i / o.varighet
        for (x, q), a in zip(v, T): f = i - a; q.default_value = 0 if f < 0 else 3.0 * (1 if f > .45 else (1.6 if int(f * 22) % 3 != 1 else .15))
        st = mellom(i, o.varighet - 3.2, o.varighet - 1.6); [setattr(q, "default_value", .02 + 1.9 * st) for q in H["stripe"]]; d.energy = 9000 * mellom(i, 1, o.varighet - 1); m = myk(u); s.se((52 - 58 * m, -46 - 62 * m, 13 + 3 * m), (30 - 26 * m, 0, 4 - 1 * m), 30 + 1 * m); blaff(t); s.merker = {}
    return s, sett
def mote(o):
    s = ny(); s.stjerner(2600, seed=21, str_=1.15); a, b = gr(s, (6, 46, 6), (2, 0, 4)), gr(s, (-150, -22, -14), (0, 0, 2)); H, N = sorlys(s, a, 0, 1), nordlys(s, b, .8, 1); _, _, blaff = planet(s, *P0, akse=(38, -10, 0)); sol(s, 2.9, .4)
    def sett(t):
        i = t - o.fra; u = 1 - (1 - klem(i / (o.varighet - 1.0))) ** 2.4; b.location = (-190 + 178 * u, -24 + 2 * u, -20 + 1 * u); br = max(0, .85 - 1.1 * mellom(i, 1.0, o.varighet * .62)); brenn(N, t, br); blaff(t); x, y, z, c, l = bane([(o.fra - 1, 70, -170, 34, 4, 33), (o.til + 1, 24, -196, 16, 2, 35)], t); s.se((x, y, z), (0, 10, c), l); s.merker = {}
    return s, sett
def hender(o):
    s = ny((.0009, .0014, .0042)); s.stjerner(2200, seed=12); SK = 30; sg = gr(s, (6, 130, 30), (3, 0, 8)); sorlys(s, sg, 0, 1); ng = gr(s, (-30, 120, -32), (0, 0, -4)); nordlys(s, ng, 0, 1); _, _, blaff = planet(s, (260, 900, -150), 300, akse=(34, -24, 0)); s.lampe((-5, -9, 6), (0, 0, 0), 3.0, .01, (1, .96, .9), True); s.lampe((6, 4, -3), (0, 0, 0), .8, .4, (.35, .75, 1), True)
    A, B = Astronaut(s), Astronaut(s); B.g.rotation_euler = (0, 0, math.pi)
    def sett(t):
        i = t - o.fra; T1 = o.varighet * .60; u = 1 - (1 - klem(i / T1)) ** 1.9; x = 3.1 - 2.12 * u; et = mellom(i, T1 - .2, T1 + 1.6); st = mellom(i, .5, T1 - .3)
        A.g.location = (-x, .06, -.05 + .05 * math.sin(.8 * i)); B.g.location = (x, -.06, .10 * (1 - u) + .05 * math.sin(.8 * i)); A.g.rotation_euler = (.10 * (1 - u), -.16 * (1 - u) - .03, .10 * (1 - et)); B.g.rotation_euler = (-.12 * (1 - u), .14 * (1 - u) + .03, math.pi - .10 * (1 - et)); A.arm(.25 + .72 * st - .10 * et, .5 * math.sin(1.0 * i)); B.arm(.20 + .77 * st - .10 * et, .5 * math.sin(1.1 * i + 1))
        az, el, av = bane([(o.fra - 1, -78, 3, 7.2), (o.til + 1, -98, 8, 5.4)], t); s.se(rundt(az, el, av, (0, 0, .15)), (0, 0, .15), 36); blaff(t); s.merker = {}
    return s, sett
def titanplate(s):
    """Skroget til Nordlys på nært hold, med titanplata fra Gruva. Gir tilbake gruppa med plata."""
    sk, mo, ti, me = s.stoff((.50, .55, .68), .55, .34), s.stoff((.045, .055, .12), .6, .4), s.stoff((.36, .37, .41), .9, .36), s.stoff((.62, .64, .68), .95, .25)
    m = prins(ti); n, l = ti.node_tree.nodes, ti.node_tree.links; tk = node(ti, "ShaderNodeTexCoord"); mp = node(ti, "ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1, 2, 60); no = node(ti, "ShaderNodeTexNoise"); no.inputs["Scale"].default_value = 3; no.inputs["Detail"].default_value = 6; l.new(tk.outputs["Object"], mp.inputs[0]); l.new(mp.outputs[0], no.inputs["Vector"]); r = rampe(ti, (.3, (.22, .22, .22)), (.7, (.50, .50, .50))); l.new(no.outputs[0], r.inputs[0]); l.new(r.outputs[0], m["Roughness"])   # børstet metall
    g = gr(s, (1.0, 0, 0)); R = 11.5; s.dreid([(R, -14), (R, 14)], sk, 200, (R, 0, 0), g).rotation_euler = (math.radians(90), 0, 0); [s.ror([(R - (R + .01) * math.cos(w), y, (R + .01) * math.sin(w)) for w in np.linspace(-.6, .6, 60)], .03, mo, forelder=g) for y in (-4.2, 3.6)]
    p = gr(s, (.985, .0, .35)); s.boks((.06, 3.4, 2.3), (.02, 0, 0), ti, .02, p); [s.kule(.06, (-.012, y, z), me, 20, p) for y in np.linspace(-1.55, 1.55, 6) for z in (-1.0, 1.0)]; [s.kule(.06, (-.012, y, z), me, 20, p) for y in (-1.55, 1.55) for z in (-.33, .33)]
    ri = s.stoff((.95, .93, .88), .7, .25, .55, (1, .80, .50)); ry = lambda a, b, w=.022: s.ror([(-.014, *a), (-.014, *b)], w, ri, forelder=p)   # sett fra −x peker +y mot høyre bare hvis vi speiler: høyre er −y
    ry((.95, .30), (-.75, .34)); ry((-.75, .34), (-.36, .60)); ry((-.75, .34), (-.38, .06)); ry((.93, .285), (.40, .305), .015)
    t = bpy.data.curves.new("hjem", "FONT"); t.body = "hjem"; t.size = .62; t.align_x = "CENTER"; t.align_y = "CENTER"; t.extrude = .004; t.offset = -.002; t.font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Bradley Hand Bold.ttf"); h = s.nytt("hjem", t, ri, p); h.location = (-.018, -.42, -.42); h.rotation_euler = (math.radians(90), 0, math.radians(-90))
    return p
def plata(o):
    s = ny((.0009, .0014, .0042)); s.stjerner(1800, seed=12); titanplate(s)
    A = Astronaut(s); s.lampe((-7, 5, 6), (0, 0, 0), 2.7, .01, (1, .95, .88), True); s.lampe((-3, -6, -2), (0, 0, 0), .8, .5, (.35, .70, 1), True); s.lampe((-2.4, 2.6, 2.0), (1, 0, .3), 60, 1.0, (1, .85, .6))
    def sett(t):
        i = t - o.fra; u = 1 - (1 - klem(i / 3.6)) ** 2; A.g.location = (-1.25 + 1.16 * u, 1.22, -.42 + .03 * math.sin(.9 * i)); A.g.rotation_euler = (.04, .03, -.12); A.arm(.35 + .45 * u, .4 * math.sin(.9 * i)); A.hj.rotation_euler = (0, -.12, -.40)
        x, y, z, a, b, c, l = bane([(o.fra - 1, -3.9, -3.9, 1.5, .5, .35, .30, 34), (o.til + 1, -3.3, -2.6, 1.0, .8, .12, .32, 38)], t); s.se((x, y, z), (a, b, c), l); s.merker = {}
    return s, sett
def avreise(o):
    s = ny(); s.stjerner(2600, seed=4, str_=1.15); a, b, d = gr(s), gr(s), gr(s); H, N = sorlys(s, a, 1, 1), nordlys(s, b, 1, 1); fl, li = draapen(s, d, .8); _, _, blaff = planet(s, (-420, 760, -300), 330, akse=(36, 16, 0)); sol(s, 3.0, .45)
    def sett(t):
        i = t - o.fra; st = mellom(i, .5, 1.8); f = max(0, i - 1.0); x = .9 * f ** 2; a.location = (-14 + x, 52, 12); b.location = (-4 + x, -6, -10); a.rotation_euler = (math.radians(2), math.radians(-2 * st), 0); b.rotation_euler = (0, math.radians(-2 * st), 0); brenn(H, t, st); brenn(N, t + 3, st)
        d.location = (62 + 1.08 * x + 3 * mellom(i, .3, 2), -16, 2); d.rotation_euler = (0, math.radians(90), 0); sd = mellom(i, .3, .8)
        for q, e in enumerate(fl): k = max(.001, sd * (.9 + .2 * flakk(t, q))); e.scale = (1, 1, k); e.location = (0, 0, .9 * (1 - k)); e.hide_render = sd < .02
        li.energy = 8000 * sd; kx = 24 + .86 * x; s.se((kx + 62 - 4 * i, -142 + 2 * i, 20 - 1.5 * i), (kx - 4, 4, 0), 33); blaff(t); s.merker = {}
    return s, sett
def hjemover(o):
    s = ny(); s.stjerner(3000, seed=33, str_=1.15); a, b, d = gr(s), gr(s), gr(s); H, N = sorlys(s, a, 1, 1), nordlys(s, b, 1, 1); fl, li = draapen(s, d, .8); M = Vector((1150, 5200, 700)); j = s.kule(250, M, J.jord(s), 96); j.rotation_euler = (math.radians(15), 0, math.radians(-100)); G = Glod(s, (.12, .40, 1), 4.0); G.sett(M * 1.12, 560, .32); s.lampe((-300, -260, 180), (0, 0, 0), 2.6, .01, (1, .95, .88), True); s.lampe((200, -100, -160), (0, 0, 0), .5, .5, (.40, .65, 1), True); r = Vector((.02, 1, .02)).normalized(); vri = r.to_track_quat("X", "Z"); hoy = r.cross(Vector((0, 0, 1))).normalized(); opp = hoy.cross(r)
    for q in (a, b, d): q.rotation_mode = "QUATERNION"
    a.rotation_quaternion = b.rotation_quaternion = vri; d.rotation_quaternion = r.to_track_quat("Z", "Y")
    def sett(t):
        i = t - o.fra; u = i / o.varighet; f = 62 + 14 * i + 5.0 * i * i; a.location = r * f + hoy * 34 + opp * 6; b.location = r * (f + 14) - hoy * 30 - opp * 8; d.location = r * (f + 92) + hoy * 2 + opp * 6; brenn(H, t, 1); brenn(N, t + 3, 1)
        for q, e in enumerate(fl): k = .9 + .2 * flakk(t, q); e.scale = (1, 1, k); e.location = (0, 0, .9 * (1 - k))
        li.energy = 8000; s.se(-hoy * (24 - 16 * u) + opp * (46 - 10 * u) - r * 120, r * 1500 + opp * (60 + 80 * u) + hoy * (40 + 60 * u), 34); s.merker = {}
    return s, sett
OPPTAK = [(n, n, f) for n, f in (("moerkt", moerkt), ("tennes", tennes), ("mote", mote), ("hender", hender), ("plata", plata), ("avreise", avreise), ("hjemover", hjemover))]
