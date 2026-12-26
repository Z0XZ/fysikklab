"""Byggeklosser som filmene fra Fysikk 1 deler: like kuler, lukkede baner, glass, lampe, blikkfang og myke tall."""
import random
from felles_scene import *
from film_plan import *
from film_stjerne import Glod, node, matte, rampe, nytt_stoff
ELEKTRON, KOBBER, INFRA, SOLGUL = (.10, .42, 1.0), (.78, .30, .12), (1.0, .10, .03), (1.0, .66, .12)
AAPNING = dict(himmel=(.004, .006, .012), visning="AgX")
def scene(punkter=20, himmel=(.005, .008, .016), look="AgX - Punchy", eksponering=.2):
    s = Scene(punkter=punkter, himmel=himmel, visning="AgX"); s.S.view_settings.look = look; s.S.view_settings.exposure = eksponering; return s
def studio(s, styrke=1.0, gulv=None, farge=(.020, .028, .045), ruhet=.30):
    """Tre lamper og et mørkt, litt blankt gulv."""
    s.lampe((-5, -7, 8), (0, 0, 0), 900 * styrke, 5, (1, .96, .9)); s.lampe((8, 3, 6), (0, 0, 0), 600 * styrke, 6, (.65, .78, 1)); s.lampe((0, 9, 5), (0, 0, 1), 420 * styrke, 5, (.8, .88, 1))
    if gulv is not None: s.boks((200, 200, .2), (0, 0, gulv - .1), s.stoff(farge, 0, ruhet), 0)
class Kuler:
    """Mange like kuler som deler samme form. flytt(i, sted) flytter én av dem."""
    def __init__(k, s, n, r, mat, detalj=20):
        a = s.kule(r, (0, 0, 0), mat, detalj); k.o = [a]
        for _ in range(n - 1): b = bpy.data.objects.new("kule", a.data); s.S.collection.objects.link(b); k.o.append(b)
    def flytt(k, i, sted, skala=1.0): o = k.o[i]; o.location = sted; o.scale = [max(skala, 1e-4)] * 3; o.hide_render = bool(skala < .01)
    def skygge(k, paa):
        for o in k.o: o.visible_shadow = paa
class Bane:
    """Lukket eller åpen vei gjennom punkter, med avrundede hjørner. sted(d) er punktet d langs veien."""
    def __init__(b, hj, r=.6, lukket=True, n=14):
        hj = [Vector(q) for q in hj]; p = []; N = len(hj)
        for i, h in enumerate(hj):
            if not lukket and i in (0, N - 1): p.append(h); continue
            a, c = hj[i - 1], hj[(i + 1) % N]; k = min(r, (a - h).length * .49, (c - h).length * .49); u, v = h + (a - h).normalized() * k, h + (c - h).normalized() * k
            for j in range(n + 1): t = j / n; p.append(u * (1 - t) ** 2 + h * 2 * t * (1 - t) + v * t * t)
        if lukket: p.append(p[0].copy())
        p = [a.lerp(c, j / k) for a, c in zip(p, p[1:]) for k in [max(1, int((c - a).length / .05))] for j in range(k)] + [p[-1]]   # tett nok til at naer() treffer
        b.p = np.array(p); b.d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(b.p, axis=0), axis=1))]); b.L = float(b.d[-1]); b.lukket = lukket
    def sted(b, d): d = d % b.L if b.lukket else min(max(d, 0), b.L); return Vector([float(np.interp(d, b.d, b.p[:, k])) for k in range(3)])
    def ret(b, d, e=.02): return (b.sted(d + e) - b.sted(d - e)).normalized() if b.lukket else (b.sted(min(d + e, b.L)) - b.sted(max(d - e, 0))).normalized()
    def naer(b, q): return float(b.d[np.argmin(np.linalg.norm(b.p - np.array(q, float), axis=1))])
    def del_(b, a, c, n=60): return [b.sted(a + (c - a) * i / n) for i in range(n + 1)]
def glass(s, farge=(.75, .88, 1), alfa=.12, ruhet=.05):
    m = s.stoff(farge, 0, ruhet, alfa=alfa); return m
def emi(m): return next(n for n in m.node_tree.nodes if n.type == "EMISSION").inputs
def prins(m): return m.node_tree.nodes["Principled BSDF"].inputs
def gruppe(s, sted=(0, 0, 0)): o = s.nytt("gruppe", None); o.location = sted; return o
def plassvis(sted, u): return (*sted, u)
class Paere:
    """Lyspære som står på en sokkel. lys(u) fra 0 til 1."""
    def __init__(p, s, sted, st=1.0):
        g = p.g = gruppe(s, sted); g.scale = (st, st, st); me = s.stoff((.62, .60, .56), .9, .28); mo = s.stoff((.035, .04, .055), .2, .4)
        s.dreid([(0, 0), (.46, 0), (.48, .05), (.44, .16), (.30, .20), (0, .20)], mo, 64, forelder=g); s.dreid([(0, .18), (.21, .18)] + [(.21 + .018 * math.sin(i * math.pi / 2), .20 + .030 * i) for i in range(12)] + [(.16, .56), (0, .56)], me, 48, forelder=g)
        pr = [(.15, .54), (.17, .62), (.26, .78), (.40, .98), (.46, 1.18)] + [(.47 * math.cos(a), 1.20 + .47 * math.sin(a)) for a in np.linspace(.05, math.pi / 2, 14)]; gl = s.dreid(pr, glass(s, alfa=.10), 64, forelder=g); gl.visible_shadow = False
        for x in (-1, 1): s.ror([(x * .05, 0, .5), (x * .07, 0, .85), (x * .19, 0, 1.12)], .010, me, forelder=g)
        p.t = s.lys_stoff((1, .50, .14), 0); s.ror([(-.19 + .38 * i / 160, .030 * math.cos(i * .62), 1.12 + .030 * math.sin(i * .62) + .05 * math.sin(math.pi * i / 160)) for i in range(161)], .011, p.t, forelder=g)
        p.hal = Glod(s, (1, .50, .14), 4.5); p.st = st; p.sted = Vector(sted); d = bpy.data.lights.new("p", "POINT"); d.color = (1, .66, .34); d.shadow_soft_size = .15 * st; p.l = d; o = s.nytt("p", d); o.location = p.sted + Vector((0, 0, 1.15 * st)); p.s = s
    def lys(p, u):
        i = emi(p.t); i[0].default_value = (1, .28 + .42 * u, .05 + .30 * u, 1); i[1].default_value = .05 + 26 * u; p.l.energy = 130 * u * p.st ** 2; c = p.sted + Vector((0, 0, 1.17 * p.st)); f = (Vector(p.s.kam.location) - c).normalized(); p.hal.sett(c + f * .3 * p.st, 1.7 * p.st, .30 * u)
