"""Scenene til «Lys som slår løs elektroner». Rendres av film_motor.py. Metallet er cesium (2,1 eV). Rødt lys er 650 nm (1,91 eV), blått 450 nm (2,76 eV)
og ultrafiolett 300 nm (4,13 eV). Farten til elektronene ut fra plata er som roten av energien som er til overs."""
from f1_felles import *
from film_drivhus import Foton
W, ER, EB, EU = 2.1, 1.91, 2.76, 4.13
FR, FB, FU = (1.0, .035, .015), (.05, .22, 1.0), (.42, .08, 1.0); EL = (.05, .75, .60)
fart = lambda E: 2.6 * math.sqrt(max(0, E - W) / (EB - W))
def lys3(s, st=1.0): s.lampe((-5, -7, 7), (0, 0, 0), 620 * st, 4, (1, .95, .88)); s.lampe((6, -5, 3), (0, 0, 0), 300 * st, 5, (.6, .75, 1)); s.lampe((0, 7, 6), (0, 0, 0), 380 * st, 5, (.8, .88, 1))
class Plate:
    """Metallplata ligger flatt. Lyset kommer ned fra venstre, og elektronene går opp mot høyre."""
    def __init__(p, s, n=90):
        me = s.stoff((.62, .60, .56), .95, .26); s.boks((7.6, 3.4, .34), (0, 0, -.17), me, .05); mo = s.stoff((.04, .05, .08), .2, .5); s.boks((8.1, 3.9, .20), (0, 0, -.45), mo, .06); s.boks((200, 200, .2), (0, 0, -.72), s.stoff((.016, .021, .036), 0, .45), 0)
        p.s = s; p.f = [Foton(s, s.lys_stoff(f, 1.7), bolge=b, amp=.085, lengde=.85, r=.024) for f, b in ((FR, .34), (FB, .235), (FU, .155)) for _ in range(n // 3)]; p.n = n // 3; p.e = Kuler(s, 40, .085, s.stoff(EL, 0, .3, .9, EL), 18); p.g = [Glod(s, (.45, .75, 1), 3) for _ in range(10)]
        rn = np.random.default_rng(5); p.xy = rn.uniform((-2.6, -1.1), (2.2, 1.1), (400, 2)); p.ut = rn.normal(size=(400, 3)) * (.22, .22, .10) + (.42, -.05, 1.0); p.inn = Vector((.55, -.05, -.83)).normalized(); D = bpy.data.lights.new("s", "SPOT"); D.spot_size = .75; D.spot_blend = .7; D.shadow_soft_size = .2; p.l = D; o = s.nytt("s", D); o.location = Vector((0, 0, 0)) - p.inn * 8; o.rotation_euler = p.inn.to_track_quat("-Z", "Y").to_euler()
        kr = s.stoff((.10, .11, .14), .7, .35); p.lampe = s.dreid([(0, 1.3), (.30, 1.3), (.42, 1.2), (.46, .2), (.62, 0), (.56, 0), (.40, .22), (0, .25)], kr, 48, Vector((0, 0, .2)) - p.inn * 6.2); p.lampe.rotation_euler = (-p.inn).to_track_quat("Z", "Y").to_euler()
    def sett(p, t, kilder):
        """kilder: [(farge 0–2, foton per sekund, fra tid, til tid)]. Hvert blå eller ultrafiolett foton som er trukket ut, slår løs ett elektron."""
        nf, ne, ng = [0, 0, 0], 0, 0; T_, V = 1.15, 5.2; ef = [0, 0, 0]
        for c, r, a, b in kilder:
            u = mellom(t, a, a + .4) * (1 - mellom(t, b - .3, b)); ef[c] = max(ef[c], u * r)
            for k in range(max(0, int((t - a - 4) * r)), int((min(t, b) - a) * r) + 1):
                t0 = a + k / r; f = t - t0
                if f < 0 or t0 > b: continue
                x, y = p.xy[(k * 7 + 31 * c) % 400]; m = Vector((x, y, 0))
                if f < T_ + .16 and nf[c] < p.n: p.f[c * p.n + nf[c]].sett(m - p.inn * (T_ - f) * V, p.inn, min(1, f * 6) * klem((T_ + .16 - f) / .16)); nf[c] += 1
                E = (ER, EB, EU)[c]; g = f - T_
                if E > W and g > 0:
                    d = Vector(p.ut[(k * 5 + 3) % 400]).normalized(); q = m + d * fart(E) * g
                    if q.length < 9 and g < 3 and ne < 40: p.e.flytt(ne, q + Vector((0, 0, .06)), min(1, g * 10)); ne += 1
                    if g < .35 and ng < 10: p.g[ng].sett(m, .16 + .5 * g, .8 * (1 - g / .35)); ng += 1
        for c in range(3):
            for k in range(nf[c], p.n): p.f[c * p.n + k].sett((0, 0, -30), (1, 0, 0), 0)
        for k in range(ne, 40): p.e.flytt(k, (0, 0, -30), 0)
        for k in range(ng, 10): p.g[k].sett((0, 0, -30), .1, 0)
        s_ = sum(ef) or 1; p.l.energy = min(2600, 110 * sum(ef)); p.l.color = [min(1, sum(ef[c] * f[j] for c, f in enumerate(((1, .06, .03), (.10, .30, 1), (.40, .12, 1)))) / s_) for j in range(3)]
def plate(o):
    s = scene(24, (.0012, .0018, .0036), "None", .25); lys3(s, .75); p = Plate(s); T = {k: o.S[k]["fra"] for k in o.S}; sl = lambda k: T[k] + o.S[k]["varighet"]; n = o.navn(o.fra + .01)
    ki = {"apning": [(0, 11, .6, T["apning"] + 4.2), (1, 3.2, T["apning"] + 4.9, sl("apning"))], "bolge": [(0, 7, T["bolge"] - 1, T["bolge"] + 4.2), (0, 20, T["bolge"] + 4.0, sl("bolge") + 2)], "flere": [(1, 3.2, T["flere"] - 2, T["flere"] + 2.6), (1, 10, T["flere"] + 2.4, sl("flere"))], "frekvens": [(1, 5, T["frekvens"] - 2, T["frekvens"] + 5.0), (2, 5, T["frekvens"] + 5.0, sl("frekvens") + 2)], "husk": [(1, 7, T["husk"] - 3, sl("husk") + 2)]}[n]
    def sett(t):
        p.sett(t, ki); s.merker = {}; az, el, av, z = bane({"apning": [(o.fra, -66, 14, 9.5, .8), (o.til, -84, 11, 11.4, 1.3)], "bolge": [(o.fra, -84, 11, 11.6, 1.3), (o.til, -94, 13, 10.6, 1.2)], "flere": [(o.fra, -96, 12, 11.4, 1.3), (o.til, -84, 9, 12.0, 1.45)], "frekvens": [(o.fra, -84, 9, 12.0, 1.45), (o.til, -94, 11, 12.4, 1.5)], "husk": [(o.fra, -94, 11, 11.2, 1.3), (o.til, -70, 15, 13.0, 1.4)]}[n], t); s.se(rundt(az, el, av, (.2, 0, z)), (.2, 0, z), 38)
    return s, sett
def foton(o):
    """Ett rødt og ett blått foton. Den blå har kortest bølgelengde og mest energi. Begge går like fort."""
    s = scene(24, (.0012, .0018, .0036), "None", .25); s.stjerner(500, seed=5, str_=.4); lys3(s, .5); f = [[Foton(s, s.lys_stoff(c, 1.7), bolge=b, amp=.30, lengde=2.3, r=.055) for _ in range(4)] for c, b in ((FR, .65), (FB, .45))]; st = [s.boks((.42, .42, 1), (0, 0, 0), s.stoff(c, 0, .3, .8, c), .04) for c in (FR, FB)]
    def sett(t):
        i = t - o.fra; s.merker = {}
        for r, (l, z) in enumerate(zip(f, (.95, -.95))):
            for k, q in enumerate(l): x = -11 + ((i * 2.4 + k * 4.6 + .0 * r) % 18.4); q.sett((min(x, 9), 0, z), (1, 0, 0), min(1, max(0, (x + 7.4) * .8), max(0, (3.4 - x) * .9)))
        for r, (b, E, z) in enumerate(zip(st, (ER, EB), (.95, -.95))): u = mellom(i, 4.2, 5.4); h = E * .42 * u; b.scale = (1, 1, max(h, .002)); b.location = (4.7, 0, z - .62 + h / 2); b.hide_render = bool(u < .01)
        a, b_ = mellom(i, 1.6, 2.4), mellom(i, 5.0, 5.8); s.merker = {"rødt: 650 nm": (-5.2, 0, 1.62, a), "blått: 450 nm": (-5.2, 0, -.28, a), "1,91 eV": (4.7, -.2, 1.42, b_), "2,76 eV": (4.7, -.2, -.14, b_)}; s.se((.5 * math.sin(.2 * i), -12.6 + .1 * i, .3), (0, 0, 0), 38)
    return s, sett
def grop(o):
    """Energigropa. Høyden er energien, og kanten ligger 2,1 eV over de øverste elektronene."""
    H, r0 = 2.1, 1.0; s = scene(24, (.0012, .0018, .0036), "None", .2); lys3(s, .95); me = s.stoff((.34, .37, .46), .75, .34); dyp = -H * r0; L = 4.6
    pr = [(-9, 0), (-2.35, 0)] + [(-2.35 + .30 * math.sin(w), -.30 + .30 * math.cos(w)) for w in np.linspace(.1, math.pi / 2, 8)] + [(-2.05, dyp - .15), (2.05, dyp - .15)] + [(2.35 - .30 * math.sin(w), -.30 + .30 * math.cos(w)) for w in np.linspace(math.pi / 2, .1, 8)] + [(2.35, 0), (9, 0)]; p = [(x, y, z) for y in (-.9, 1.6) for x, z in pr]; n = len(pr); s.flate(p, [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)], me); s.flate([(x, -.9, z) for x, z in pr] + [(9, -.9, -4), (-9, -.9, -4)], [tuple(range(n + 2))], s.stoff((.055, .065, .10), .2, .5)); s.flate([(x, 1.6, z) for x, z in ((-2.3, dyp - .2), (2.3, dyp - .2), (2.3, 0), (-2.3, 0))], [(0, 1, 2, 3)], s.stoff((.03, .04, .07), .1, .6))
    em = s.stoff(EL, 0, .28, .55, EL); ro = [(x, y) for y in (-.45, .15, .75, 1.25) for x in np.arange(-1.72, 1.75, .43)]; ku = [s.kule(.19, (x, y, dyp + .05), em, 28) for x, y in ro]; HO = min(range(len(ro)), key=lambda k: abs(ro[k][0] + .0) + abs(ro[k][1] + .45)); fo = Foton(s, s.lys_stoff(FR, 1.8), bolge=.34, amp=.16, lengde=1.6, r=.042); fb = Foton(s, s.lys_stoff(FB, 1.8), bolge=.235, amp=.16, lengde=1.6, r=.042); g = Glod(s, (1, .35, .2), 3); g2 = Glod(s, (.3, .55, 1), 3); T = {k: o.S[k]["fra"] for k in ("grop", "rodt", "blaatt")}; hv = s.lys_stoff((1, .62, .10), 1.0); pi = s.vektor(.045, hv); st = s.strek(2, .014, s.lys_stoff((.7, .78, .95), .8)); x0, y0 = ro[HO]; z0 = dyp + .05
    st.sett([(-2.2, y0, .0), (2.2, y0, .0)]); sp = [s.strek(2, .020, s.lys_stoff(c, .9)) for c in (FR, FB)]
    RT = [T["rodt"] + a for a in (1.6, 5.2, 7.4, 9.0)]; BT = [T["blaatt"] + a for a in (1.6, 5.6)]; A = Vector((-.62, -.10, .78)).normalized()
    def sett(t):
        z = z0; x = x0; vis = 1; s.merker = {}; g.sett((0, 0, -30), .1, 0); g2.sett((0, 0, -30), .1, 0); fo.sett((0, 0, -30), (1, 0, 0), 0); fb.sett((0, 0, -30), (1, 0, 0), 0); mx = 0
        for a in RT:
            f = t - a
            if -1.0 < f < .12: fo.sett(Vector((x0, y0, z0)) + A * max(0, -f) * 6.0, -A, min(1, 5 * (f + 1)) * klem((.12 - f) / .12))
            if 0 < f < 1.5: z = z0 + ER * r0 * max(0, 1 - ((f - .75) / .75) ** 2); g.sett((x0, y0, z0), .3 + .9 * f, .8 * mellom(f, 0, .10) * max(0, 1 - f / .5))
        for a in BT:
            f = t - a
            if -1.0 < f < .12: fb.sett(Vector((x0, y0, z0)) + A * max(0, -f) * 6.0, -A, min(1, 5 * (f + 1)) * klem((.12 - f) / .12))
            if 0 < f < 3.0: u = min(f / .75, 1); z = z0 + EB * r0 * (1 - (1 - u) ** 2); x = x0 + (2.6 * max(0, f - .55) ** 1.0 * mellom(f, .5, .9)); g2.sett((x0, y0, z0), .3 + .9 * f, .8 * mellom(f, 0, .10) * max(0, 1 - f / .5)); vis = 1 - mellom(f, 2.5, 2.9)
            if 3.0 <= f < 3.4: vis = mellom(f, 3.0, 3.4)
        ku[HO].location = (x, y0, z); ku[HO].scale = [max(vis, 1e-3)] * 3
        for k, q in enumerate(ku):
            if k != HO: q.location.z = z0 + .02 * math.sin(3 * t + 1.7 * k)
        u = mellom(t, T["grop"] + 5.4, T["grop"] + 6.8); xp = 1.35; pi.sett((xp, -.95, z0), (0, 0, (H - .05) * u)); s.merker = {"2,1 eV": (xp + .62, -1.0, z0 + H * .52, u), "utenfor metallet": (4.2, -.9, .42, mellom(t, T["grop"] + 1.2, T["grop"] + 2.0)), "inne i metallet": (-3.85, -.9, -1.35, mellom(t, T["grop"] + 1.2, T["grop"] + 2.0))}
        k = mellom(t, RT[0] + .7, RT[0] + 1.0) * (1 - mellom(t, T["blaatt"] - .4, T["blaatt"])); zt = z0 + ER * r0; sp[0].sett([(-.55, -.6, zt), (.55, -.6, zt)], None, k > .02); s.merker["1,91 eV"] = (-1.15, -.9, zt, k); k = mellom(t, BT[0] + .7, BT[0] + 1.0); zt = z0 + EB * r0; sp[1].sett([(-.55, -.6, zt), (.55, -.6, zt)], None, k > .02); s.merker["2,76 eV"] = (-1.15, -.9, zt + .1, k)
        az, el, av, zz = bane([(o.fra, -72, 20, 11.0, -.95), (T["rodt"], -88, 11, 11.4, -.80), (o.til, -94, 9, 11.8, -.72)], t); s.se(rundt(az, el, av, (.1, 0, zz)), (.1, 0, zz), 40)
    return s, sett
def graf(o):
    """Største bevegelsesenergi mot frekvens for tre metaller. 1 enhet er 1 eV og 1·10¹⁴ Hz er .413 eV."""
    s = scene(22, (.0012, .0018, .0036), "None", .2); studio(s, .5, -.62, (.018, .024, .040), .32); h = .4136; X = lambda f: (f - 9) * .92; Z = lambda E: E * .95; hv = s.lys_stoff((.6, .68, .85), .8); s.ror([(X(3), 0, 0), (X(16.5), 0, 0)], .022, hv); s.ror([(X(3), 0, 0), (X(3), 0, Z(3.9))], .022, hv); ME = [("cesium", 2.1, (1.0, .24, .03)), ("natrium", 2.3 + .0, None), ("kalsium", 2.9, (.04, .75, .60)), ("sink", 4.3, (.10, .40, 1.0))]; ME = [m for m in ME if m[2]]; l = [(s.strek(2, .048, s.lys_stoff(c, .95)), W_, Kuler(s, 6, .10, s.stoff(c, 0, .3, .5, c), 18), n) for n, W_, c in ME]; tr = s.strek(3, .018, s.lys_stoff((.9, .93, 1), .9))
    def sett(t):
        i = t - o.fra; s.merker = {}
        for k, (q, W_, ku, n) in enumerate(l):
            a = .8 + 1.4 * k + (1.2 if k else 0); u = mellom(i, a + .8, a + 2.2); f0 = W_ / h; f1 = min(16.2, (W_ + 3.7) / h); f = f0 + (f1 - f0) * u; q.sett([(X(f0), 0, 0), (X(f), 0, Z(h * f - W_))], None, u > .01)
            for j in range(6): fj = f0 + (f1 - f0) * (j + .5) / 6; ku.flytt(j, (X(fj), -.02, Z(h * fj - W_)), mellom(i, a + .15 * j, a + .15 * j + .4))
            s.merker[n] = (X(f1) + .1, 0, Z(h * f1 - W_) + .30, mellom(i, a + 2.0, a + 2.6)); s.merker["f0" + str(k)] = (X(f0), -.1, -.32, mellom(i, a + 2.0, a + 2.6))
        u = mellom(i, 6.6, 7.6); fa, fb = 9.2, 11.8; tr.sett([(X(fa), -.05, Z(h * fa - 2.1)), (X(fa + (fb - fa) * u), -.05, Z(h * fa - 2.1)), (X(fa + (fb - fa) * u), -.05, Z(h * (fa + (fb - fa) * u) - 2.1))], None, u > .02); s.merker["h"] = (X(fb) + .30, -.1, Z(h * (fa + fb) / 2 - 2.1), u); s.merker["frekvens"] = (X(15.6), 0, -.34, mellom(i, .3, 1)); s.merker["bevegelsesenergi"] = (X(3) + .3, 0, Z(3.9) + .28, mellom(i, .3, 1))
        az, el, av = bane([(o.fra, -78, 8, 15.6), (o.til, -92, 6, 15.4)], t); s.se(rundt(az, el, av, (.75, 0, 1.75)), (.75, 0, 1.75), 38)
    return s, sett
OPPTAK = [("apning", "apning", plate), ("bolge", "bolge", plate), ("foton", "foton", foton), ("grop", "blaatt", grop), ("flere", "flere", plate), ("frekvens", "frekvens", plate), ("graf", "graf", graf), ("husk", "husk", plate)]
