"""Scenene til «Svart hull» som lages i Blender. Bildene av selve hullet lages av hull_straaler.py. Rendres av film_motor.py."""
from felles_scene import *
from film_plan import *
from film_stjerne import Overflate, Glod, SOL
from jord_stoff import jord
import film_stjerne
def flukt(o):
    """En ball kastes fra jorda. Farten følger av tyngdekraften: r'' = −GM/r². Så presses jorda sammen, og unnslipningsfarten øker som 1/√r."""
    s = Scene(punkter=24, himmel=(.0010, .0014, .0035)); s.stjerner(1800, seed=31); R = 1.7; X = -4.6; j = s.kule(1, (X, 0, 0), jord(s), 128); s.lampe((-4, -9, 4), (X, 0, 0), 3.2, .02, sol=True); s.lampe((6, -4, -3), (X, 0, 0), .25, .4, (.5, .7, 1), sol=True); ball = s.kule(.13, (0, 0, 0), s.stoff((1, .50, .10), 0, .3, .8), 24); sp = s.strek(120, .022, s.lys_stoff((1, .62, .15))); ring = s.strek(120, .012, s.lys_stoff((.30, .36, .5))); VE = 5.6; GM = VE ** 2 * R / 2
    def kast(v0):
        r, v, ut, dt = R + .13, v0, [], 1 / 240
        for _ in range(2400): a = -GM / r ** 2; r2 = r + v * dt + a * dt * dt / 2; v += (a - GM / r2 ** 2) / 2 * dt; r = r2; ut.append(r); 0
        k = next((i for i, q in enumerate(ut) if q < R + .13), None); return np.array(ut if k is None else ut[:k] + [R + .13] * (2400 - k)), k
    K1, slutt1 = kast(VE * .76); K2, _ = kast(VE * 1.01); T1, T2, KR = .5, 3.3, 5.6
    def sett(t):
        i = t - o.fra; g = mellom(i, KR, KR + 2.8); rj = R * .25 ** g; j.scale = (rj, rj, rj); j.rotation_euler = (0, 0, -1.9 + .04 * i); f, t_ = (K1, i - T1) if i < T2 else (K2, i - T2); n = int(max(0, t_) * 240); vis = 0 <= t_ and n < 2399 and not (f is K1 and n > slutt1 + 20); r = f[min(n, 2399)]; ball.location = (X + r, 0, 0); ball.hide_render = not vis; a = f[max(0, n - 160)] if t_ > 0 else R; sp.sett([(X + a + (r - a) * q, 0, 0) for q in np.linspace(0, 1, 120)], np.linspace(.1, 1, 120), vis and abs(r - a) > .05)
        ring.sett([(X + R * math.cos(a), -.02, R * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 120)], None, g > .02); s.merker = {"Slik er jorda i dag": (X, 0, -R - .32, mellom(i, KR + .6, KR + 1.4))}; s.se((0, -15, 1.1), (0, 0, 0), 36 * 15 / 14.5)
    return s, sett
def mynt(o):
    """Jorda presses sammen til 8,9 mm radius ved siden av en tjuekroning med diameter 27,5 mm (lengder i cm)."""
    s = Scene(punkter=32, himmel=(.006, .009, .016)); s.boks((80, 80, .2), (0, 0, -.1), s.stoff((.02, .027, .042), 0, .35), 0); s.lampe((-5, -7, 9), (0, 0, 1), 900, 4); s.lampe((8, -3, 6), (1, 0, 1), 500, 4, (.8, .9, 1)); s.lampe((0, 8, 6), (0, 0, 1), 500, 6, (.7, .82, 1)); gull = s.stoff((.83, .52, .16), 1, .26); g = s.nytt("mynt", None); g.location = (2.9, .1, 1.375); g.rotation_euler = (math.radians(-6), 0, math.radians(-16)); r = 1.375; s.dreid([(0, -.10), (r - .14, -.10), (r - .11, -.14), (r - .02, -.14), (r, -.11), (r, .11), (r - .02, .14), (r - .11, .14), (r - .14, .10), (0, .10)], gull, 128, forelder=g).rotation_euler = (math.radians(90), 0, 0)
    t_ = bpy.data.curves.new("tall", "FONT"); t_.body = "20"; t_.size = 1.35; t_.align_x = "CENTER"; t_.align_y = "CENTER"; t_.extrude = .035; t_.bevel_depth = .012; t_.font = bpy.data.fonts.load("/System/Library/Fonts/Supplemental/Arial Bold.ttf"); q = s.nytt("tall", t_, gull, g); q.location = (0, -.115, 0); q.rotation_euler = (math.radians(90), 0, 0)
    j = s.kule(1, (0, 0, 0), jord(s), 128); n = j.data.materials[0].node_tree; b = n.nodes["Principled BSDF"]; sv = s.kule(1, (0, 0, 0), s.stoff((0, 0, 0), 0, 1), 96); gl = Glod(s, (1, .72, .38), 4); ri = s.strek(140, .018, s.lys_stoff((1, .85, .6), 1.2)); X = -1.6
    maal = [s.strek(2, .012, s.lys_stoff(HVIT, .9)) for _ in range(3)]
    def sett(t):
        i = t - o.fra; g_ = mellom(i, .8, 4.6); r = 4.6 * (.89 / 4.6) ** g_; m = mellom(i, 4.5, 5.0); j.scale = (r, r, r); j.location = (X, .2, r); j.rotation_euler = (0, 0, -1.9 + .05 * i + 2 * g_); j.hide_render = m > .5; sv.hide_render = m <= .5; sv.scale = (r, r, r); sv.location = (X, .2, r); kam = Vector((.4, -13, 2.6)); e = (Vector((X, .2, r)) - kam).normalized(); a, b_ = e.cross(Vector((0, 0, 1))).normalized(), None; b_ = a.cross(e); ri.sett([Vector((X, .2, r)) + (a * math.cos(w) + b_ * math.sin(w)) * (r + .02) - e * .02 for w in np.linspace(0, 2 * math.pi, 140)], None, m > .5); gl.sett((X, -.9, r), 1.2 + 1.6 * m, .55 * m * (1 - mellom(i, 4.9, 6.0)))
        u = mellom(i, 5.2, 5.9); [q.sett(p, None, u > .3) for q, p in zip(maal, (((X, -.8, r), (X + r * u, -.8, r)), ((X, -.8, r - .09), (X, -.8, r + .09)), ((X + r, -.8, r - .09), (X + r, -.8, r + .09))))]; s.merker = {"8,9 mm": (X, -.8, 2 * r + .42, u), "27,5 mm": (2.9, .1, 3.12, u)}; s.se(kam, (.4, 0, 1.55), 36 * 13 / 11.4)
    return s, sett
def suger(o):
    s = Scene(punkter=24, himmel=(.0010, .0014, .0035)); s.stjerner(2000, seed=32); ov = Overflate(*SOL, skala=2.6); sol = s.kule(1, (0, 0, 0), ov.m, 96); sv = s.kule(.17, (0, 0, 0), s.stoff((0, 0, 0), 0, 1), 32); ri = s.strek(80, .016, s.lys_stoff((1, .80, .5), 1.2)); hal = Glod(s, (1, .55, .18), 5); R = 5.2; s.ror([(R * math.cos(a), R * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 240, endpoint=False)], .010, s.lys_stoff((.10, .15, .27)), True); j = s.kule(.34, (0, 0, 0), jord(s), 64); sp = s.strek(200, .022, s.lys_stoff((.12, .42, 1))); F = s.vektor(.030, s.lys_stoff(ORANSJE)); p = bpy.data.lights.new("p", "POINT"); p.shadow_soft_size = .8; p.color = (1, .92, .8); s.nytt("p", p); s.lampe((0, -9, 6), (0, 0, 0), 1.3, .4, (.8, .88, 1), sol=True)
    def sett(t):
        i = t - o.fra; k = mellom(i, 3.6, 4.6); r = .95 * (1 - k) + .001; ov.tid(.08 * i); sol.scale = (r, r, r); sol.hide_render = k > .97; sv.hide_render = k < .9; hal.sett((0, 0, 0), 2.3 * (1 - k) + .01, .7 * (1 - k)); kam = Vector((0, -14.5, 6.6)); e_ = -kam.normalized(); a_ = e_.cross(Vector((0, 0, 1))).normalized(); b_ = a_.cross(e_); ri.sett([(a_ * math.cos(v) + b_ * math.sin(v)) * .20 for v in np.linspace(0, 2 * math.pi, 80)], None, k > .9); p.energy = 2600 * (1 - k) + 40; w = -2.2 + .52 * i; q = Vector((R * math.cos(w), R * math.sin(w), 0)); j.location = q; j.rotation_euler = (0, 0, 1.5 * i); sp.sett([(R * math.cos(a), R * math.sin(a), 0) for a in np.linspace(w - 1.5, w - .08, 200)], np.linspace(.05, 1, 200)); u = mellom(i, 5.4, 6.2); e = F.sett(q - q.normalized() * .36, -q.normalized() * 1.5 * u)
        s.merker = {"F": (*(e + Vector((-q.y, q.x, 0)).normalized() * -.55 + Vector((0, 0, .1))), u), "Jorda": (*(q + Vector((0, 0, .72))), mellom(i, .3, .9) * (1 - u)), "Sola": (0, 0, 1.45, mellom(i, .3, .9) * (1 - mellom(i, 3.4, 3.9))), "Svart hull": (0, 0, .75, mellom(i, 4.8, 5.4))}; s.se((0, -14.5, 6.6), (0, .2, -.15), 36 * 15.9 / 17.6)
    return s, sett
def straale(b, x0=-11.0, slutt=11.5, tett=1.0):
    """Lysstråle rundt et svart hull: d²x/dλ² = −(3/2)·h²·x/r⁵ (lengder i Schwarzschild-radier).
    Grensen for å bli fanget er b = 2,592 når strålen starter i r = 11 (2,598 når den kommer langt utenfra)."""
    p, d = np.array([x0, b]), np.array([1.0, 0.0]); h2 = (p[0] * d[1] - p[1] * d[0]) ** 2; f = lambda q: -1.5 * h2 * q / np.linalg.norm(q) ** 5; ut = [p.copy()]
    for _ in range(int(9000 * tett)):
        dt = .008 / tett * max(.4, np.linalg.norm(p)); k1 = f(p); k2 = f(p + d * dt / 2 + k1 * dt * dt / 8); pn = p + d * dt + k2 * dt * dt / 2; d = d + (k1 + 4 * k2 + f(pn)) * dt / 6; p = pn; ut.append(p.copy()); r = np.linalg.norm(p)
        if r < 1.0: return np.array(ut), True
        if r > slutt and p @ d > 0: return np.array(ut), False
    return np.array(ut), False
def boyning(o):
    s = Scene(punkter=20, himmel=(.0015, .002, .005)); s.stjerner(1600, seed=8); s.kule(1, (0, 0, 0), s.stoff((0, 0, 0), 0, 1.0), 96); sirk = lambda r: [(r * math.cos(a), r * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 160, endpoint=False)]; s.ror(sirk(1.012), .010, s.lys_stoff((.45, .5, .62), .8), True); fr = s.strek(161, .012, s.lys_stoff((.05, .62, .52))); gul, roed = (1, .72, .2), (.95, .20, .06); L = []; TR = o.S["ring"]["fra"]
    def ny(b, start, fart, tykk=.020, tett=1.0, fjern=True):
        p, inn = straale(b, tett=tett); q = np.hstack([p, np.zeros((len(p), 1))]); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); print("b =", round(b, 4), "fanget" if inn else "slipper unna", "nærmest r = %.4f" % np.linalg.norm(p, axis=1).min(), "runder %.2f" % (abs(np.unwrap(np.arctan2(p[:, 1], p[:, 0]))[-1] - math.pi) / 2 / math.pi)); m = s.lys_stoff(roed if inn else gul); L.append((q, l, inn, s.strek(500, tykk, m), s.kule(.07 if fjern else .10, (0, 0, 0), s.lys_stoff((1, .92, .7) if not inn else (1, .5, .3), 1.5), 16), start, fart, fjern))
    for b in (4.6, 3.9, 3.3, 2.9, 2.68, 2.2, 1.5, .7, -.7, -1.5, -2.2, -2.75, -3.3, -3.9, -4.6): ny(b, o.fra + 1.0, 3.4)
    ny(2.592053 + 1.5e-4, TR + .5, 6.0, .030, 2.0, False)
    def sett(t):
        bort = 1 - mellom(t, TR - .3, TR + .5)
        for q, l, inn, sp, ku, st, fart, fjern in L:
            v = (t - st) * fart; n = np.searchsorted(l, v); vis = v > .05 and (not fjern or bort > .02); ferdig = n >= len(l); n = min(n, len(l) - 1); sp.sett(q[:max(3, n + 1)], bort if fjern else 1, bool(vis)); ku.location = q[n]; ku.hide_render = bool(not vis or ferdig or bort < .9 and fjern)
        u = mellom(t, TR + .2, TR + 1.0); fr.sett(sirk(1.5) + [(1.5, 0, 0)], .8 + .6 * u, t > o.fra + 8.5); k = mellom(t, TR - .2, TR + 2.2); s.merker = {"1,5 r": (1.95, -1.35, 0, u)}; br = 21.5 - 9.5 * k; s.se((0, -8.6 + 1.6 * k, 13.0 + .8 * k), (.1 * (1 - k), -.05, 0), 36 * 15.6 / br)
    return s, sett
OPPTAK = [("apning", "apning", None), ("flukt", "flukt", flukt), ("radius", "radius", mynt), ("suger", "suger", suger), ("boyning", "ring", boyning)]
