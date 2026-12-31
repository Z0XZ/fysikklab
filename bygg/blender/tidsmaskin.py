"""Bildene til tidsmaskinen (sim/tidsmaskinen): førerplassen, spaken og stedene. bygg/tidsmaskin.py gjør dem om til WebP i film/tid/.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/tidsmaskin.py -- UTMAPPE [maskin,spak,hage,verksted,renne1,renne2,lab,spole,ring,kjeller,joule,kar,hjul,lodd13,lodd5,manchester,boks,mikro,youngrom,youngbord,skjerm,sperre,sobral,ligo,hitachi,radiofelt,kungalv,hahnbord,teller,kristiania,terrella]

Alt som beveger seg, tegnes av js/tid/ oppå bildene. Merkene (s.merker) blir til punkter i bildet. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import os, sys
sys.dont_write_bytecode = True; HER = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HER, os.path.dirname(HER)]
from felles_scene import *
_f = HER + "/spill_rom.py"; exec(open(_f).read().split("# ---------- Motorrommet")[0].replace("__file__", "_f"))   # bare byggeklossene, ikke rommene
def rad(a): return a * pi / 180

# ---------- Førerplassen ----------
def rundt(cx, cz, a, b, n=160, e=4.0): return [(cx + a * abs(math.cos(t)) ** (2 / e) * np.sign(math.cos(t)), cz + b * abs(math.sin(t)) ** (2 / e) * np.sign(math.sin(t))) for t in [2 * pi * i / n for i in range(n)]]
def ramme(s, inn, utk, y0, y1, mat):   # plate med hull: innerkant og ytterkant med like mange punkter
    n = len(inn); p = [(x, y0, z) for x, z in inn] + [(x, y0, z) for x, z in utk] + [(x, y1, z) for x, z in inn] + [(x, y1, z) for x, z in utk]; f = []
    for i in range(n): j = (i + 1) % n; f += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
    return kant_(s.flate(p, f, mat, True))
SP = (2.62, -.55, 1.02)   # der spaken er festet
def maskin(bare_spak=False):
    s = sc(140, (.010, .014, .026)); s.S.render.film_transparent = True; s.S.render.image_settings.color_mode = "RGBA"; s.se((0, -6.4, 2.0), (0, 0, 2.0), 30)
    messing = tekstur(s.stoff((.78, .50, .18), 1, .30), 5, (.50, .29, .09), (.86, .58, .24)); tre = tekstur(s.stoff((.20, .09, .04), 0, .42), 3, (.10, .042, .018), (.26, .115, .05), .08); plate = tekstur(s.stoff((.12, .16, .22), .75, .42), 4, (.055, .075, .11), (.13, .17, .23), .05)
    for m in (tre,): m.node_tree.nodes["Noise Texture"].inputs["Distortion"].default_value = 1.6
    WX, WZ, WA, WB = 0, 2.62, 2.32, 1.02; inn = rundt(WX, WZ, WA, WB)
    ramme(s, inn, rundt(WX, WZ, 5.4, 3.2, e=30), 0, .35, plate); ramme(s, inn, rundt(WX, WZ, WA + .17, WB + .17), -.13, .02, messing); ramme(s, rundt(WX, WZ, WA - .03, WB - .03), inn, .02, .30, s.svart)
    for i in range(0, 160, 5): x, z = rundt(WX, WZ, WA + .085, WB + .085)[i]; o = s.dreid([(0, 0), (.034, 0), (.026, .026), (0, .03)], s.staal, 6, (x, -.13, z)); o.rotation_euler = (pi / 2, 0, 0)
    # Sprosser og rør på sidene
    for q in (-1, 1):
        s.boks((.34, .5, 5), (q * 3.05, -.12, 2.2), tre, .06); [s.boks((.38, .54, .07), (q * 3.05, -.13, z), messing, .02) for z in (1.5, 2.6, 3.7)]
        for k, (x, r, m) in enumerate(((2.74, .045, s.kobber), (2.62, .03, messing))): s.ror(boyd([(q * x, -.12, 4.4), (q * x, -.12, 1.75 + .12 * k), (q * (x + .5), -.12, 1.75 + .12 * k)], .12), r, m)
    # Pulten
    s.boks((8, .5, 1.5), (0, -.45, .52), tre, .05); s.boks((8, .62, .07), (0, -.45, 1.30), messing, .025); s.boks((8, .55, .06), (0, -.50, .22), messing, .02)
    # Årstallstelleren: fire vinduer i en messingkasse
    TZ, TY = 1.27, -.84; s.boks((1.95, .30, .46), (0, TY + .1, TZ), messing, .06)
    for i in range(4): x = -.63 + .42 * i; s.boks((.36, .04, .32), (x, TY - .05, TZ), s.svart, .015); s.merker[f"t{i}a"] = (x - .15, TY - .075, TZ + .135); s.merker[f"t{i}b"] = (x + .15, TY - .075, TZ - .135)
    # Kartskjermen
    KZ = .69; s.boks((4.1, .12, .56), (-.10, -.74, KZ), messing, .05); s.boks((3.94, .06, .42), (-.10, -.80, KZ), s.stoff((.006, .012, .018), 0, .25), .02); s.merker["k0"] = (-.10 - 1.95, -.835, KZ + .195); s.merker["k1"] = (-.10 + 1.95, -.835, KZ - .195)
    # Målere til venstre
    for x, z, r in ((-2.62, 1.02, .24), (-1.55, 1.30, .155), (1.55, 1.30, .155)):
        o = kant_(s.dreid([(0, 0), (r + .05, 0), (r + .05, .10), (r, .13), (r, .08), (0, .08)], messing, 72, (x, -.72, z))); o.rotation_euler = (pi / 2, 0, 0); sk = s.dreid([(0, 0), (r, 0)], s.stoff((.80, .74, .60), 0, .6, .06, (1, .85, .6)), 72, (x, -.815, z)); sk.rotation_euler = (pi / 2, 0, 0)
        for k in range(13): a = rad(220 - 260 * k / 12); s.ror([(x + r * .78 * math.cos(a), -.82, z + r * .78 * math.sin(a)), (x + r * .92 * math.cos(a), -.82, z + r * .92 * math.sin(a))], .004, s.svart)
        a = rad(130 if x < -2 else 75); s.ror([(x - .05 * math.cos(a), -.828, z - .05 * math.sin(a)), (x + r * .72 * math.cos(a), -.828, z + r * .72 * math.sin(a))], .008, s.rod)
    # Spaken: en bue med spor, og en arm som kan dreies
    x, y, z = SP; bue = [(y - .50 * math.cos(rad(a)), z + .50 * math.sin(rad(a))) for a in range(-62, 63, 4)]
    for q in (-.10, .10): s.ror([(x + q, b, c) for b, c in bue], .030, messing)
    [s.ror([(x - .10, b, c), (x - .055, b, c)], .012, s.staal) for b, c in bue[1::3]]; s.boks((.42, .22, .94), (x, -.62, z), s.mork, .04); s.merker["spak"] = SP
    arm = bpy.data.objects.new("arm", None); s.S.collection.objects.link(arm); arm.location = SP
    s.ror([(0, -.05, 0), (0, -.86, 0)], .030, s.staal, forelder=arm); k = s.kule(.105, (0, -.92, 0), s.stoff((.55, .03, .02), .1, .18), 40, arm); s.ror([(0, -.76, 0), (0, -.84, 0)], .055, messing, forelder=arm)
    # Lys: varmt fra taket, kaldt fra vinduet
    for a, m, w, st, f in (((-2.4, -4.2, 4.4), (-.6, 0, 1.2), 150, 1.2, (1, .74, .46)), ((2.6, -4.2, 4.4), (1.2, 0, 1.2), 150, 1.2, (1, .74, .46)), ((0, 1.6, 2.7), (0, -2, 1.1), 90, 2.4, (.45, .66, 1)), ((0, -5.5, .8), (0, 0, 1), 26, 2, (1, .85, .7))): s.lampe(a, m, w, st, f).visible_camera = False
    def vri(a): arm.rotation_euler = (-rad(a), 0, 0)
    return s, vri
VINKLER = [-39, -32.5, -26, -19.5, -13, -6.5, 0, 6.5, 13, 19.5, 26, 32.5, 39]
def m_(): s, vri = maskin(); vri(0); s.ta(f"{ut}/maskin")
def spak():
    s, vri = maskin(); r = s.S.render; r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = .80, .985, .0, .60
    for i, a in enumerate(VINKLER): vri(a); r.filepath = f"{ut}/spak{i:02d}.png"; bpy.ops.render.render(write_still=True)

# ---------- Padova, 7. januar 1610, en time etter solnedgang ----------
MIDT = 105   # retningen kameraet ser, i grader fra nord mot øst
def mot(az, alt, r=1): a, h = rad(az - MIDT), rad(alt); return Vector((r * math.cos(h) * math.sin(a), r * math.cos(h) * math.cos(a), r * math.sin(h)))
JUP, MAANE = (94, 36), (87, 27)
# Klare stjerner i øst: (rektasensjon i timer, deklinasjon, lysstyrke), J2000
STJ = [(4.599, 16.51, .87), (5.438, 28.61, 1.65), (5.627, 21.14, 3.0), (3.791, 24.11, 2.9), (3.75, 24.1, 3.6), (3.82, 24.05, 3.7), (5.919, 7.41, .5), (5.242, -8.20, .13), (5.419, 6.35, 1.64), (5.533, -.30, 2.2), (5.604, -1.20, 1.7), (5.679, -1.94, 1.8), (5.796, -9.67, 2.07), (5.278, 46.0, .08), (5.995, 44.95, 1.9), (5.995, 37.21, 2.6), (4.950, 33.17, 2.7), (6.629, 16.4, 1.9), (7.577, 31.89, 1.58), (7.755, 28.03, 1.14), (6.383, 22.51, 2.9), (6.732, 25.13, 3.0), (4.478, 15.87, 3.4), (4.330, 15.63, 3.65), (4.382, 17.54, 3.77), (4.477, 19.18, 3.5), (6.248, 22.51, 3.3), (3.038, 4.09, 2.5), (3.405, 49.86, 1.8), (3.136, 40.96, 2.1), (3.902, 31.88, 2.85), (3.964, 40.01, 2.9), (2.12, 23.46, 2.0), (1.911, 20.81, 2.64), (5.408, -20.76, 2.8), (4.83, 6.96, 3.2), (5.13, -5.09, 2.8)]
def stj_retning(ra, de):
    """Fra J2000 til høyde og retning over Padova kl. 16.45 UT 7. januar 1610."""
    T = -3.8998; e = rad(23.4393); a, d = rad(ra * 15), rad(de); l = math.atan2(math.sin(a) * math.cos(e) + math.tan(d) * math.sin(e), math.cos(a)) + rad(1.39697 * T); b = math.asin(math.sin(d) * math.cos(e) - math.cos(d) * math.sin(e) * math.sin(a)); e = rad(23.49)
    a = math.atan2(math.sin(l) * math.cos(e) - math.tan(b) * math.sin(e), math.cos(l)); d = math.asin(math.sin(b) * math.cos(e) + math.cos(b) * math.sin(e) * math.sin(l)); jd = 2309106.5 + 16.75 / 24 + .0
    th = rad(280.46061837 + 360.98564736629 * (JD - 2451545) + 11.88); H = th - a; p = rad(45.403)
    return (math.degrees(math.atan2(math.sin(H), math.cos(H) * math.sin(p) - math.tan(d) * math.cos(p))) + 180) % 360, math.degrees(math.asin(math.sin(p) * math.sin(d) + math.cos(p) * math.cos(d) * math.cos(H)))
from maaner import jd as _jd; JD = _jd(1610, 1, 7, 16.75)
def hage():
    s = sc(200, (.006, .011, .030)); KAM = Vector((0, 0, 1.38)); s.se(KAM, KAM + mot(MIDT, 14), 17); FJ = 3000
    def skive(az, alt, r, m): v = mot(az, alt); q = v.to_track_quat("Z", "Y"); o = s.dreid([(0, 0), (r, 0)], m, 32, KAM + v * FJ); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q; o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; return o
    s.stjerner(900, 2900, 5, .55)
    for ra, de, mag in STJ:
        az, alt = stj_retning(ra, de)
        if alt > 1: skive(az, alt, FJ * .00075 * 10 ** (-.10 * (mag - 1)), s.lys_stoff((.85, .92, 1), 5.0 * 10 ** (-.22 * mag)))
    skive(*JUP, FJ * .0017, s.lys_stoff((1, .90, .72), 14)); [skive(*JUP, FJ * r, s.lys_stoff((1, .86, .66), .05, .5)) for r in (.004, .007)]
    skive(*MAANE, FJ * .0047, tekstur_maane(s)); himmel(s)
    s.merker["jupiter"] = tuple(KAM + mot(*JUP, 50)); s.merker["maanen"] = tuple(KAM + mot(*MAANE, 50))
    # Månelyset kommer fra månen, skumringen svakt fra vest
    s.lampe(tuple(mot(*MAANE, 60)), (0, 0, 0), 1.5, .012, (.60, .72, 1), sol=True); s.lampe((0, -30, 12), (0, 10, 2), 6500, 24, (.34, .44, .80)).visible_camera = False
    mur = tekstur(s.stoff((.3, .26, .2), 0, .9), 3, (.13, .11, .085), (.34, .29, .22), .8); puss = tekstur(s.stoff((.4, .3, .2), 0, .9), 1.2, (.34, .24, .16), (.46, .34, .24), .2); tak = tekstur(s.stoff((.3, .1, .05), 0, .85), 5, (.13, .045, .022), (.30, .115, .055), .6); vindu = s.lys_stoff((1, .55, .18), 2.6); trev = tekstur(s.stoff((.2, .1, .05), 0, .55), 5, (.095, .045, .02), (.23, .115, .05), .2); lov = tekstur(s.stoff((.02, .05, .02), 0, .9), 4, (.006, .014, .008), (.03, .055, .025), 1)
    s.boks((200, 200, .2), (0, 60, -.1), tekstur(s.stoff((.05, .06, .04), 0, .95), 2, (.018, .024, .016), (.06, .065, .045), .8), 0)
    [s.boks((.9 + .1 * math.sin(i * 7), .62, .05), (.05 + .1 * math.sin(i * 3), 3.6 + i * .72, .01), mur, .03) for i in range(8)]
    s.boks((44, .45, 1.65), (0, 10.4, .82), murstein(s, .52, .23, (.15, .125, .09), (.36, .31, .23), (.07, .06, .045)), .04); [s.boks((.94, .62, .10), (-21 + i * .96, 10.4, 1.70), tak, .03) for i in range(45)]
    g = np.random.default_rng(4)
    def hus(x, y, b, d, h, v, lys=()):
        q = bpy.data.objects.new("hus", None); s.S.collection.objects.link(q); q.location = (x, y, 0); q.rotation_euler = (0, 0, v); s.boks((b, d, h), (0, 0, h / 2), puss, .03, q); u, t = .35, b * .22
        o = s.flate([(-b / 2 - u, -d / 2 - u, h), (b / 2 + u, -d / 2 - u, h), (b / 2 + u, d / 2 + u, h), (-b / 2 - u, d / 2 + u, h), (-b / 2 + t, 0, h + d * .30), (b / 2 - t, 0, h + d * .30)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], tak, forelder=q)
        for r in np.arange(-b / 2 + .2, b / 2, .42):   # takrenner av teglstein
            k = min(1, (b / 2 - abs(r)) / t); s.ror([(r, -d / 2 - u, h + .03), (r * (1 if abs(r) < b / 2 - t else 1), -d / 2 - u + (d / 2 + u) * k, h + .03 + d * .30 * k)], .075, tak, forelder=q)
        s.boks((.5, .5, 1.3), (b * .22, d * .12, h + d * .26), puss, .03, q); n = max(2, int(b / 2.1))
        for i in range(n):
            for e in range(int(h // 2.7)): a = -b / 2 + b * (i + .5) / n; c = 1.5 + 2.7 * e; tent = (i, e) in lys; s.boks((.80, .06, 1.15), (a, -d / 2 - .01, c), vindu if tent else s.svart, .01, q); [s.boks((.36, .05, 1.2), (a + w * .62, -d / 2 - .06, c), trev, .01, q) for w in (-1, 1)]; s.boks((.05, .05, 1.15), (a, -d / 2 - .05, c), trev, 0, q); s.boks((.8, .05, .05), (a, -d / 2 - .05, c), trev, 0, q)
    hus(-17.5, 21, 9.5, 7, 6.4, .30, ((3, 1),)); hus(-7.2, 27, 9, 7, 7.4, .06, ((1, 1),)); hus(3.4, 25, 8.6, 7, 5.6, -.05, ((2, 1), (0, 0))); hus(14.5, 23, 10, 8, 7.8, -.22, ((1, 2), (3, 1))); hus(25, 21, 9, 8, 6.2, -.45); hus(-1, 42, 14, 8, 9.2, .1); hus(16, 44, 14, 8, 10.5, -.1); hus(-20, 44, 14, 8, 10.4, .15); hus(33, 38, 12, 8, 10, -.4)
    # Et klokketårn langt borte. Husene og hagen er funnet på.
    s.boks((4.2, 4.2, 25), (27, 62, 12.5), puss, .05); s.boks((4.9, 4.9, .5), (27, 62, 25), mur, .05); [s.boks((.55, 4.0, 4), (27 + a, 62, 27), puss, .02) for a in (-1.8, 0, 1.8)]; s.dreid([(3.5, 0), (0, 4.4)], tak, 4, (27, 62, 29)).rotation_euler = (0, 0, pi / 4)
    import mathutils
    for x, y, h, r in ((-9.6, 12.8, 8.2, .85), (-11.4, 13.4, 6.6, .75), (9.8, 13.0, 7.4, .8), (19.5, 14.5, 8.4, .9)):
        o = s.dreid([(0, .2)] + [(r * math.sin(pi * min(1, (i / 40) ** .55)) ** .8 * (1 - .45 * i / 40) + .02, .3 + h * i / 40) for i in range(1, 40)] + [(0, h + .3)], lov, 72, (x, y, 0))
        for v in o.data.vertices: q = v.co; e = 1 + .30 * mathutils.noise.noise(Vector((q.x * 3, q.y * 3, q.z * 1.6 + x))) + .16 * mathutils.noise.noise(q * 7); q.x *= e; q.y *= e
    pot = tekstur(s.stoff((.4, .15, .06), 0, .8), 6, (.26, .09, .04), (.42, .17, .08), .2)
    for x, y, k in ((-4.6, 8.9, 1), (-2.9, 9.2, .8), (2.7, 9.0, .95), (5.3, 8.8, 1.1), (7.0, 9.1, .8)):   # krukker med busker langs muren
        kant_(s.dreid([(0, 0), (.20 * k, 0), (.30 * k, .42 * k), (.34 * k, .42 * k), (.34 * k, .50 * k), (.27 * k, .50 * k), (0, .46 * k)], pot, 48, (x, y, 0))); o = s.kule(.44 * k, (x, y, .92 * k), lov, 48)
        for v in o.data.vertices: v.co *= 1 + .34 * mathutils.noise.noise(v.co * 5 + Vector((x, 0, 0))) + .22 * mathutils.noise.noise(v.co * 14)
    # Bordet, boka, blekkhuset og lykta
    BX, BY, BZ = -.62, 2.62, .86; [s.boks((1.7, .19, .05), (BX, BY - .39 + .195 * i, BZ - .025), trev, .008) for i in range(5)]; [s.boks((.07, .07, BZ - .05), (BX + a, BY + b, (BZ - .05) / 2), trev, .01) for a in (-.76, .76) for b in (-.40, .40)]; s.boks((1.55, .04, .10), (BX, BY - .42, BZ - .10), trev, .01)
    papir = tekstur(s.stoff((.7, .6, .42), 0, .85), 6, (.55, .46, .31), (.74, .65, .48)); n = 16
    for q in (-1, 1):
        p = [(BX - .10 + q * .20 * i / n, BY - .16 + .30 * k, BZ + .012 + .030 * math.sin(pi * min(1, .12 + i / n)) ) for i in range(n + 1) for k in (0, 1)]; s.flate(p, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], papir, True)
        for r in range(7): y = BY + .10 - r * .036; s.ror([(BX - .10 + q * (.03 + .15 * i / 8), y, BZ + .0145 + .030 * math.sin(pi * min(1, .12 + (.03 + .15 * i / 8) / .20))) for i in range(9)], .0011, s.svart)
    s.boks((.43, .33, .012), (BX - .10, BY - .01, BZ + .006), s.stoff((.10, .03, .015), 0, .6), .004); s.merker["bok"] = (BX - .10, BY, BZ + .04)
    kant_(s.dreid([(0, 0), (.032, 0), (.036, .01), (.036, .04), (.016, .055), (.018, .062)], s.stoff((.02, .025, .03), 0, .1), 48, (BX + .22, BY - .05, BZ))); s.ror([(BX + .22, BY - .05, BZ + .04), (BX + .27, BY - .03, BZ + .13), (BX + .35, BY, BZ + .24)], .0035, papir); s.flate([(BX + .262, BY - .035, BZ + .11), (BX + .315, BY - .02, BZ + .15), (BX + .37, BY + .01, BZ + .262), (BX + .30, BY - .01, BZ + .21)], [(0, 1, 2, 3)], s.stoff((.75, .72, .66), 0, .8))
    LX, LY = BX + .56, BY + .08; jern = s.stoff((.045, .035, .03), .8, .5); kant_(s.dreid([(0, 0), (.095, 0), (.095, .02), (0, .02)], jern, 6, (LX, LY, BZ))); kant_(s.dreid([(.10, .245), (.03, .315), (.02, .335), (0, .335)], jern, 6, (LX, LY, BZ))); ring(s, .032, .004, jern, (LX, LY, BZ + .365), "y"); [s.ror([(LX + .085 * math.cos(a), LY + .085 * math.sin(a), BZ + .01), (LX + .085 * math.cos(a), LY + .085 * math.sin(a), BZ + .25)], .005, jern) for a in [pi / 3 * i for i in range(6)]]
    s.dreid([(0, .02), (.024, .02), (.024, .115), (0, .118)], s.stoff((.85, .72, .48), 0, .5, .5, (1, .55, .2)), 32, (LX, LY, BZ)); s.dreid([(0, .122), (.009, .135), (.0075, .155), (0, .185)], s.lys_stoff((1, .62, .22), 60), 24, (LX, LY, BZ))
    d = bpy.data.lights.new("flamme", "POINT"); d.energy = 13; d.color = (1, .55, .22); d.shadow_soft_size = .02; o = s.nytt("flamme", d); o.location = (LX, LY - .001, BZ + .21); s.merker["lykt"] = (LX, LY, BZ + .15)
    # Kikkerten: omtrent en meter lang, kledd med skinn, på et trestativ. Den peker mot Jupiter.
    v = mot(*JUP); P = Vector((1.12, 2.12, 1.33)); skinn = tekstur(s.stoff((.2, .07, .03), 0, .45), 14, (.13, .040, .018), (.26, .095, .04), .15); gull = s.stoff((.82, .55, .20), 1, .3); K = bpy.data.objects.new("kikkert", None); s.S.collection.objects.link(K); K.location = P; K.rotation_mode = "QUATERNION"; K.rotation_quaternion = v.to_track_quat("Z", "Y")
    kant_(s.dreid([(0, -.52), (.017, -.52), (.017, -.44), (.022, -.44), (.022, -.38), (.0255, -.375), (.0255, .40), (.034, .405), (.034, .47), (.027, .47), (.026, .44), (0, .44)], skinn, 64, forelder=K)); [s.dreid([(.0262, a), (.0275, a + .003), (.0275, a + .011), (.0262, a + .014)], gull, 64, forelder=K) for a in (-.365, -.33, -.10, .10, .33, .36)]; [s.dreid([(.0175, a), (.0195, a + .003), (.0195, a + .009), (.0175, a + .012)], gull, 64, forelder=K) for a in (-.518, -.46)]
    s.dreid([(.030, -.05), (.040, -.045), (.040, .045), (.030, .05)], trev, 48, forelder=K); topp = P - Vector((0, 0, .055)); s.dreid([(0, -.06), (.05, -.06), (.055, -.02), (.03, .02), (.02, .05), (0, .05)], trev, 40, tuple(topp))
    for a in (.4, .4 + 2 * pi / 3, .4 + 4 * pi / 3): s.ror([tuple(topp + Vector((.03 * math.cos(a), .03 * math.sin(a), -.03))), (P.x + .42 * math.cos(a), P.y + .42 * math.sin(a), 0)], .019, trev)
    s.merker["okular"] = tuple(P - v * .5); s.merker["linse"] = tuple(P + v * .46); s.ta(f"{ut}/hage")
def himmel(s):
    """Mørk himmel som er litt lysere ved horisonten, og måneskinn rundt månen."""
    n, l = s.verden.node_tree.nodes, s.verden.node_tree.links; k = n.new("ShaderNodeTexCoord"); m = lambda op, *v: (lambda q: ([l.new(x, q.inputs[i]) if hasattr(x, "links") else setattr(q.inputs[i], "default_value", x) for i, x in enumerate(v)], q.outputs[0])[1])(neu(n, op))
    d = n.new("ShaderNodeVectorMath"); d.operation = "DOT_PRODUCT"; l.new(k.outputs["Generated"], d.inputs[0]); d.inputs[1].default_value = tuple(mot(*MAANE)); c = m("MAXIMUM", d.outputs["Value"], 0.0); q = n.new("ShaderNodeSeparateXYZ"); l.new(k.outputs["Generated"], q.inputs[0])
    lav = m("POWER", m("SUBTRACT", 1.0, m("MAXIMUM", q.outputs["Z"], 0.0)), 5.0); styrke = m("ADD", m("ADD", 1.0, m("MULTIPLY", lav, 2.6)), m("ADD", m("MULTIPLY", m("POWER", c, 1400.0), 16.0), m("ADD", m("MULTIPLY", m("POWER", c, 160.0), 2.6), m("MULTIPLY", m("POWER", c, 14.0), 1.5))))
    e = n["Background"]; e.inputs[0].default_value = (.0085, .0165, .046, 1); l.new(styrke, e.inputs[1])
def neu(n, op): q = n.new("ShaderNodeMath"); q.operation = op; return q
def murstein(s, b, h, mork, lys, fuge):
    """Steinmur: steiner i rader med fuger mellom."""
    m = s.stoff(lys, 0, .92); n, l = m.node_tree.nodes, m.node_tree.links; k, x, c, q, r = (n.new("ShaderNode" + w) for w in ("TexCoord", "SeparateXYZ", "CombineXYZ", "TexBrick", "TexNoise")); l.new(k.outputs["Object"], x.inputs[0]); r.inputs["Scale"].default_value = 2.2; r.inputs["Detail"].default_value = 6
    f = n.new("ShaderNodeVectorMath"); f.operation = "MULTIPLY_ADD"; l.new(k.outputs["Object"], r.inputs["Vector"]); l.new(x.outputs[0], c.inputs[0]); l.new(x.outputs[2], c.inputs[1]); l.new(r.outputs["Color"], f.inputs[0]); f.inputs[1].default_value = (.10, .07, 0); l.new(c.outputs[0], f.inputs[2]); l.new(f.outputs[0], q.inputs["Vector"])
    for a, v in (("Color1", (*mork, 1)), ("Color2", (*lys, 1)), ("Mortar", (*fuge, 1)), ("Scale", 1.0), ("Mortar Size", .016), ("Mortar Smooth", .4), ("Brick Width", b), ("Row Height", h)): q.inputs[a].default_value = v
    u, B_ = n.new("ShaderNodeBump"), n["Principled BSDF"]; u.inputs["Strength"].default_value = .9; u.inputs["Distance"].default_value = .03; u.invert = True; l.new(q.outputs["Fac"], u.inputs["Height"]); l.new(u.outputs[0], B_.inputs["Normal"]); l.new(q.outputs["Color"], B_.inputs["Base Color"]); return m
def tekstur_maane(s):
    m = s.lys_stoff((1, .96, .86), 7); n, l = m.node_tree.nodes, m.node_tree.links; q, c, r = n.new("ShaderNodeTexNoise"), n.new("ShaderNodeTexCoord"), n.new("ShaderNodeValToRGB"); q.inputs["Scale"].default_value = .22; l.new(c.outputs["Object"], q.inputs["Vector"]); r.color_ramp.elements[0].position = .42; r.color_ramp.elements[1].position = .56; r.color_ramp.elements[0].color = (.42, .42, .44, 1); r.color_ramp.elements[1].color = (1, .96, .88, 1); l.new(q.outputs["Fac"], r.inputs[0]); l.new(r.outputs[0], n["Emission"].inputs[0]); return m

# ---------- 1638: verkstedet med renna. Rommet er funnet på, målene på renna er Galileis ----------
ALEN = .583   # én florentinsk alen (braccio) i meter
def fjol(s, str_, sted, mat, rund=.012, forelder=None, vri=(0, 0, 0)): o = s.boks(str_, sted, mat, rund, forelder); o.rotation_euler = vri; return o
def verksted(hoyde, fil, oversikt=False):
    s = sc(170, (.02, .024, .03)); s.S.render.resolution_x, s.S.render.resolution_y = (B, H) if oversikt else ((1200, 460) if SNAR else (2400, 920))
    puss = tekstur(s.stoff((.4, .3, .2), 0, .95), 1.1, (.36, .27, .18), (.50, .39, .27), .25); eik = tekstur(s.stoff((.2, .1, .05), 0, .5), 4, (.15, .075, .032), (.31, .165, .075), .12); mork = tekstur(s.stoff((.1, .05, .03), 0, .55), 4, (.055, .028, .014), (.13, .065, .03), .15); messing = s.stoff((.80, .54, .20), 1, .28); kobber = tekstur(s.stoff((.7, .3, .12), 1, .32), 4, (.50, .19, .075), (.80, .36, .15)); papir = tekstur(s.stoff((.7, .6, .42), 0, .85), 6, (.58, .48, .32), (.78, .69, .50)); jern = s.stoff((.05, .045, .04), .8, .5)
    # Rommet
    fl = murstein(s, .36, .36, (.21, .082, .04), (.34, .15, .075), (.10, .065, .045)); fl.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .55; n = fl.node_tree.nodes; l = fl.node_tree.links; sep = next(q for q in n if q.type == "SEPXYZ"); kom = next(q for q in n if q.type == "COMBXYZ"); l.new(sep.outputs[1], kom.inputs[1])
    s.boks((13, 9, .1), (0, -1.5, -.05), fl, 0); BY = 2.3
    VX, VB, VZ0, VZ1 = -2.55, 1.35, 1.55, 3.05; VX2 = 2.05   # to vinduer i bakveggen
    for a, b, c, d in ((-6.5, VX - VB / 2, 0, 4), (VX + VB / 2, VX2 - VB / 2, 0, 4), (VX2 + VB / 2, 6.5, 0, 4), (VX - VB / 2, VX + VB / 2, 0, VZ0), (VX - VB / 2, VX + VB / 2, VZ1, 4), (VX2 - VB / 2, VX2 + VB / 2, 0, VZ0), (VX2 - VB / 2, VX2 + VB / 2, VZ1, 4)): s.boks((b - a, .45, d - c), ((a + b) / 2, BY + .225, (c + d) / 2), puss, 0)
    for q in (VX, VX2):
        rute = s.lys_stoff((.80, .90, 1), 3.4); s.boks((VB, .02, VZ1 - VZ0), (q, BY + .42, (VZ0 + VZ1) / 2), rute, 0); s.boks((VB + .16, .30, .07), (q, BY - .02, VZ0 - .035), eik, .015)
        for i in range(5): x = q - VB / 2 + VB * i / 4; s.boks((.05 if i in (0, 2, 4) else .014, .05, VZ1 - VZ0), (x, BY + .36, (VZ0 + VZ1) / 2), mork, 0)
        for i in range(7): z = VZ0 + (VZ1 - VZ0) * i / 6; s.boks((VB, .05, .05 if i in (0, 6) else .012), (q, BY + .36, z), mork, 0)
        for w in (-1, 1): fjol(s, (.62, .05, VZ1 - VZ0), (q + w * (VB / 2 + .27), BY - .17, (VZ0 + VZ1) / 2), mork, .012, vri=(0, 0, -w * .5))
        s.lampe((q, BY + .30, 2.35), (q + .5, -2.2, .4), 150, 1.2, (.86, .93, 1)).visible_camera = False
    for x in (-6.5, 6.5): s.boks((.4, 10, 4), (x, -2, 2), puss, 0)
    for i in range(6): s.boks((.20, 8, .24), (-5 + 2 * i, -1.2, 3.72), mork, .02)
    s.boks((13, 9, .1), (0, -1.5, 3.9), eik, 0); s.boks((13, .05, .16), (0, BY - .02, .08), mork, .01)
    # Renna: en fjøl på høykant med et spor i overkanten. Klossene under gir helningen.
    L = 12 * ALEN; h = hoyde * ALEN; a = math.asin(h / L); X0, Z0 = -L / 2 * math.cos(a), .92 + h; d = Vector((math.cos(a), 0, -math.sin(a))); o = Vector((math.sin(a), 0, math.cos(a))); rot = (0, a, 0)
    P = lambda s_, op=0, y=0: Vector((X0, y, Z0)) + d * s_ + o * op
    def lang(b, ho, tyk, op, y, mat, ekstra=.10, rund=.006): return fjol(s, (b + 2 * ekstra, tyk, ho), tuple(P(b / 2, op, y)), mat, rund, vri=rot)
    lys = tekstur(s.stoff((.5, .3, .15), 0, .45), 3, (.36, .20, .085), (.56, .345, .165), .06); lang(L, .27, .030, -.150, 0, lys); [lang(L, .035, .017, -.0, q * .0215, lys) for q in (-1, 1)]; lang(L, .006, .026, -.012, 0, papir)
    for i in range(13): fjol(s, (.012 if i % 3 else .020, .004, .07 if i % 3 else .11), tuple(P(i * ALEN, -.05 if i % 3 else -.07, -.031)), s.svart, 0, vri=rot); s.merker[f"r{i}"] = tuple(P(i * ALEN, .060)); s.merker[f"b{i}"] = tuple(P(i * ALEN, .015)); s.merker[f"m{i}"] = tuple(P(i * ALEN, -.20, -.04))
    s.merker["kule"] = tuple(P(0, .115)); s.merker["kloss"] = tuple(P(6 * ALEN, .165))
    def bukk(sx):
        q = P(sx, -.285); x, z = q.x, q.z; fjol(s, (.16, .62, .08), (x, 0, z - .045), eik, .012, vri=rot)
        for w in (-1, 1):
            for u in (-1, 1): s.ror([(x + u * .05, w * .22, z - .06), (x + u * .17, w * .40, .0)], .030, eik)
            s.ror([(x - .12, w * .33, z * .36), (x + .12, w * .33, z * .36)], .020, eik)
    for q in (.10 * L, .5 * L, .92 * L): bukk(q)
    # Vannkaret høyt oppe, med et tynt rør i bunnen, og et glass under
    KX, KY = 4.02, .10; [s.ror([(KX + i * .24, KY + j * .24, 1.62), (KX + i * .30, KY + j * .30, 0)], .030, eik) for i in (-1, 1) for j in (-1, 1)]; s.boks((.66, .66, .06), (KX, KY, 1.64), eik, .012); s.boks((.60, .60, .04), (KX, KY, .74), eik, .01)
    kant_(s.dreid([(0, 0), (.21, 0), (.215, .02), (.245, .42), (.262, .44), (.250, .455), (.232, .43), (.205, .04), (0, .04)], kobber, 72, (KX, KY, 1.67))); [ring(s, r, .008, messing, (KX, KY, 1.67 + z), "z") for r, z in ((.224, .11), (.240, .33))]; s.dreid([(0, .37), (.236, .37)], s.stoff((.10, .20, .24), 0, .03), 48, (KX, KY, 1.67))
    s.ror(boyd([(KX - .06, KY - .20, 1.74), (KX - .06, KY - .35, 1.74), (KX - .06, KY - .35, 1.60)], .04), .012, messing); s.merker["tut"] = (KX - .06, KY - .35, 1.60); s.merker["glass"] = (KX - .06, KY - .35, .80); s.boks((.30, .24, .03), (KX - .06, KY - .36, .745), eik, .008)
    kant_(s.dreid([(0, 0), (.05, 0), (.062, .16), (.058, .16), (.047, .012), (0, .012)], s.stoff((.78, .92, .95), 0, .03, alfa=.28), 48, (KX - .06, KY - .35, .762)))
    # Bordet med vekta, bøker og papirer ved bakveggen
    TX, TY = -.25, 1.72; s.boks((2.3, .70, .06), (TX, TY, .92), eik, .012); [s.boks((.09, .09, .90), (TX + i * 1.02, TY + j * .26, .45), mork, .01) for i in (-1, 1) for j in (-1, 1)]; s.boks((2.1, .04, .14), (TX, TY - .28, .80), mork, .01)
    vx, vz = TX + .55, .95; kant_(s.dreid([(0, 0), (.12, 0), (.12, .02), (.03, .045), (.014, .07), (.012, .56), (.02, .58), (0, .60)], messing, 48, (vx, TY, vz))); s.ror([(vx - .27, TY, vz + .545), (vx, TY, vz + .57), (vx + .27, TY, vz + .545)], .008, messing)
    for w in (-1, 1): [s.ror([(vx + w * .27, TY, vz + .545), (vx + w * .27 + .09 * math.cos(v), TY + .09 * math.sin(v), vz + .19)], .0018, messing) for v in (.3, 2.4, 4.5)]; kant_(s.dreid([(0, 0), (.06, .006), (.10, .03), (.096, .032), (.058, .010), (0, .004)], messing, 48, (vx + w * .27, TY, vz + .165)))
    g = np.random.default_rng(3); bok = [tekstur(s.stoff(f, 0, .6), 9, tuple(q * .6 for q in f), f, .1) for f in ((.30, .075, .035), (.115, .14, .065), (.32, .21, .10), (.085, .075, .11), (.40, .32, .20))]
    def boker(x, y, z, b):
        t = 0
        while t < b: w, ho, dy = g.uniform(.035, .075), g.uniform(.24, .34), g.uniform(.17, .22); s.boks((w, dy, ho), (x + t + w / 2, y, z + ho / 2), bok[g.integers(5)], .006); [s.boks((w + .004, .004, .008), (x + t + w / 2, y - dy / 2, z + ho * k), messing, 0) for k in (.25, .75)]; t += w + .004
    for i, (b, dy, v) in enumerate(((.36, .27, .1), (.33, .25, -.15), (.30, .22, .3))): fjol(s, (b, dy, .055), (TX - .72, TY, .98 + .057 * i), bok[i], .006, vri=(0, 0, v))
    fjol(s, (.42, .30, .004), (TX - .12, TY - .08, .954), papir, 0, vri=(0, 0, .2)); fjol(s, (.38, .28, .004), (TX - .02, TY - .02, .958), papir, 0, vri=(0, 0, -.12)); s.kule(.045, (TX + .10, TY - .17, .996), messing, 32); [s.ror([(TX - .42 + .02 * i, TY + .20, .985 + .035 * (i % 2)), (TX + .05 + .02 * i, TY + .23, .985 + .035 * (i % 2))], .022, papir) for i in range(3)]
    # Hylla mellom vinduene, og penduler med bly og kork
    for z in (1.95, 2.52): s.boks((2.2, .28, .045), (-.25, BY - .15, z), eik, .01); [s.boks((.05, .24, .16), (-.25 + w, BY - .13, z - .10), mork, .01) for w in (-.85, .85)]
    boker(-1.28, BY - .15, 1.975, .82); boker(.30, BY - .15, 1.975, .42); boker(-.55, BY - .15, 2.545, 1.1); kant_(s.dreid([(0, 0), (.08, 0), (.10, .10), (.07, .19), (.04, .22), (.05, .25), (0, .25)], tekstur(s.stoff((.3, .2, .1), 0, .4), 5, (.13, .17, .20), (.24, .30, .33)), 48, (-.08, BY - .15, 1.975))); s.kule(.115, (-1.02, BY - .15, 2.70), tekstur(s.stoff((.4, .3, .1), 0, .4), 5, (.09, .16, .19), (.45, .33, .15)), 48); ring(s, .14, .008, messing, (-1.02, BY - .15, 2.70), "y"); s.dreid([(0, 0), (.07, 0), (.02, .03), (.012, .05), (0, .05)], mork, 32, (-1.02, BY - .15, 2.545))
    for x, m, r in ((3.42, s.stoff((.13, .13, .15), .7, .5), .055), (3.72, tekstur(s.stoff((.5, .3, .15), 0, .9), 20, (.32, .18, .08), (.55, .36, .18), .3), .055)): s.ror([(x, 1.75, 3.6), (x, 1.75, 1.42)], .004, papir); s.kule(r, (x, 1.75, 1.38), m, 32)
    # Kiste, krakk og kurv
    s.boks((1.05, .5, .46), (-4.15, 1.72, .23), mork, .02); kant_(s.dreid([(.25, -.525), (.25, .525)], eik, 48, (-4.15, 1.72, .46), akse="x", fra=0, til=pi)) if False else s.boks((1.09, .54, .06), (-4.15, 1.72, .49), eik, .02); [s.boks((.05, .53, .52), (-4.15 + w, 1.71, .25), jern, .004) for w in (-.32, .32)]; kant_(s.dreid([(0, 0), (.18, 0), (.18, .035), (0, .035)], eik, 40, (-3.0, -.95 if oversikt else 1.2, .50))); [s.ror([(-3.0 + .11 * math.cos(v), (-.95 if oversikt else 1.2) + .11 * math.sin(v), .50), (-3.0 + .19 * math.cos(v), (-.95 if oversikt else 1.2) + .19 * math.sin(v), 0)], .017, eik) for v in (.5, 2.6, 4.7)]
    kant_(s.dreid([(0, 0), (.17, 0), (.21, .36), (.19, .36), (.16, .02), (0, .02)], tekstur(s.stoff((.4, .3, .15), 0, .9), 26, (.20, .12, .05), (.42, .28, .13), .5), 48, (2.95, 1.55, 0))); [s.ror([(2.95 + .05 * i, 1.55 + .04 * (i % 2), .05), (2.98 + .10 * i, 1.55, .72 + .05 * i)], .020, papir) for i in (-1, 0, 1)]
    # Lys: dagslys fra vinduene, og fyll fra et vindu bak kameraet
    s.lampe((-1.5, -5.6, 3.3), (0, 1, 1), 210, 3.4, (1, .90, .76)).visible_camera = False; s.lampe((4.6, -3.5, 2.8), (2.5, 1, 1), 60, 2, (1, .86, .68)).visible_camera = False
    if oversikt: s.merker = {k: v for k, v in s.merker.items() if k in ("r0", "r12")}; s.kule(.05, tuple(P(0, .062)), messing, 48); s.se((4.75, -3.55, 2.02), (-.55, .75, 1.13), 21)
    else: s.se((0, -8.2, 1.92), (0, 0, 1.46), 31.5)
    s.ta(f"{ut}/{fil}")

# ---------- 1831: Faradays laboratorium. Rommet er funnet på, målene på ringen, spolen og magneten er hans ----------
def vikling(p0, u, v, w, r, L, n, m=26): return [tuple(Vector(p0) + Vector(u) * (L * i / (n * m)) + (Vector(v) * math.cos(2 * pi * i / m) + Vector(w) * math.sin(2 * pi * i / m)) * r) for i in range(n * m + 1)]
TZ = .84; MR, ML = .0095 * 1.35, .216
SPX0, SPX1, SPY, SPR = -.185, .065, 0, .0265; GX, GY, GR = .315, .02, .098
def aarer(m, sx=1.1, sy=16, vri=3.0):
    """Årringer i lengderetningen (x) i et stoff med tekstur()."""
    n, l = m.node_tree.nodes, m.node_tree.links; q = n["Noise Texture"]; k = n.new("ShaderNodeMapping"); k.inputs["Scale"].default_value = (sx, sy, sy); l.new(n["Texture Coordinate"].outputs["Object"], k.inputs["Vector"]); l.new(k.outputs[0], q.inputs["Vector"]); q.inputs["Distortion"].default_value = vri; q.inputs["Roughness"].default_value = .62; return m
def lab(del_):
    s = sc(170, (.016, .018, .024)); naer = del_ != "lab"; r = s.S.render
    if naer: r.resolution_x, r.resolution_y = (800, 400) if SNAR else (1800, 900)
    tre = aarer(tekstur(s.stoff((.2, .1, .05), 0, .46), 3, (.105, .050, .023), (.215, .112, .054), .06), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .5), 4, (.050, .026, .015), (.12, .062, .032), .12); messing = s.stoff((.80, .54, .20), 1, .26); kobber = s.stoff((.88, .40, .17), 1, .30); bomull = tekstur(s.stoff((.7, .65, .5), 0, .9), 60, (.52, .46, .34), (.76, .70, .56), .3); jern = tekstur(s.stoff((.1, .1, .1), .9, .45), 9, (.085, .080, .080), (.19, .18, .175), .1); papp = tekstur(s.stoff((.5, .4, .25), 0, .9), 8, (.36, .26, .15), (.50, .38, .23), .1); papir = tekstur(s.stoff((.8, .74, .6), 0, .8), 5, (.74, .67, .53), (.86, .80, .66)); staal = tekstur(s.stoff((.5, .5, .55), 1, .30), 6, (.30, .31, .34), (.46, .47, .51)); puss = tekstur(s.stoff((.4, .4, .35), 0, .95), 1.3, (.20, .21, .19), (.33, .335, .30), .25)
    [s.boks((2.2, .3165, .05), (0, .12 + .3167 * i, TZ - .025), tre, .003) for i in (-1, 0, 1)]; [s.boks((.09, .09, TZ - .05), (i * 1.0, .12 + j * .38, (TZ - .05) / 2), mork, .01) for i in (-1, 1) for j in (-1, 1)]; [s.boks((2.0, .03, .13), (0, .12 + j * .42, TZ - .12), mork, .008) for j in (-1, 1)]
    def galvanometer():
        """Nål over en skive, med en flat spole under. Nåla tegnes av nettsiden."""
        kant_(s.dreid([(0, 0), (GR + .022, 0), (GR + .022, .020), (GR + .014, .030), (0, .030)], mork, 96, (GX, GY, TZ))); s.dreid([(0, .0305), (GR, .0305)], papir, 96, (GX, GY, TZ)); ring(s, GR + .003, .0035, messing, (GX, GY, TZ + .033), "z", 96); z = TZ + .0312
        for i in range(-9, 10): v = rad(90 - 10 * i); u = GR * (.80 if i % 3 else .72); s.ror([(GX + u * math.cos(v), GY + u * math.sin(v), z), (GX + GR * .93 * math.cos(v), GY + GR * .93 * math.sin(v), z)], .0006 if i % 3 else .0011, s.svart)
        ring(s, GR * .94, .0006, s.svart, (GX, GY, z), "z", 96); kant_(s.dreid([(0, 0), (.007, 0), (.007, .004), (.002, .012), (0, .012)], messing, 32, (GX, GY, TZ + .030)))
        s.merker["g0"] = (GX, GY, TZ + .043); s.merker["gx"] = (GX + GR, GY, TZ + .043); s.merker["gy"] = (GX, GY + GR, TZ + .043); s.merker["gs"] = (GX, GY, TZ + .032)
        for w in (-1, 1): kant_(s.dreid([(0, 0), (.009, 0), (.009, .014), (.005, .018), (.007, .026), (0, .028)], messing, 24, (GX - GR - .030, GY + w * .030, TZ))); 
        s.boks((.040, .095, .012), (GX - GR - .028, GY, TZ + .003), mork, .003); return [(GX - GR - .030, GY + w * .030, TZ + .016) for w in (-1, 1)]
    def traad(p, m=None, r=.0021): return s.ror(boyd(p, .05, 14), r, m or kobber)
    def spole(tilkobling=None):
        n0 = ny(s); m = (SPX0 + SPX1) / 2; z = TZ + .034; o = s.dreid([(.0185, SPX0 - .012), (.0200, SPX0 - .012), (.0200, SPX1 + .012), (.0185, SPX1 + .012), (.0185, SPX0 - .012)], papp, 72, (0, SPY, z), akse="x"); kant_(o)
        s.ror(vikling((SPX0, SPY, z), (1, 0, 0), (0, 0, -1), (0, 1, 0), .0245, SPX1 - SPX0, 62), .0021, kobber); [kant_(s.dreid([(.0200, x - .003), (.030, x - .003), (.030, x + .003), (.0200, x + .003)], mork, 72, (0, SPY, z), akse="x")) for x in (SPX0 - .004, SPX1 + .004)]
        for x in (SPX0 + .035, SPX1 - .035): s.boks((.014, .070, .010), (x, SPY, TZ + .004), mork, .002)
        s.merker["sp0"] = (SPX0, SPY, z); s.merker["sp1"] = (SPX1, SPY, z); return n0()
    def magnet(x=-.32):
        n0 = ny(s); z = TZ + .034; liggende(s, MR, x - ML / 2, x + ML / 2, SPY, z, staal, .0015, 64); [ring(s, MR + .0002, .0009, s.svart, (x + w * (ML / 2 - .018), SPY, z), "x") for w in (-1, 1)]; return n0()
    def ringen(RX, RY, stor=1.0):
        R, q = .065 * stor, .0111 * stor; z = TZ + q + .006; ring(s, R, q, jern, (RX, RY, z), "z", 128)
        def halv(a, b, n, m, d): pk = 24; s.ror([((RX + (R + (q + d) * math.cos(2 * pi * i / pk)) * math.cos(v)), RY + (R + (q + d) * math.cos(2 * pi * i / pk)) * math.sin(v), z + (q + d) * math.sin(2 * pi * i / pk)) for i in range(n * pk + 1) for v in [rad(a + (b - a) * i / (n * pk))]], .0019 * stor, m)
        halv(108, 252, 34, kobber, .002); halv(-72, 72, 34, bomull, .002); s.merker["ra"] = (RX - R, RY, z + q); s.merker["rb"] = (RX + R, RY, z + q); return R, q, z
    def batteri(BX, BY, v=0):
        q = bpy.data.objects.new("b", None); s.S.collection.objects.link(q); q.location = (BX, BY, TZ); q.rotation_euler = (0, 0, v); [s.boks(m, p, mork, .003, q) for m, p in (((.32, .120, .010), (0, 0, .005)), ((.32, .010, .105), (0, .055, .055)), ((.32, .010, .105), (0, -.055, .055)), ((.010, .120, .105), (.155, 0, .055)), ((.010, .120, .105), (-.155, 0, .055)))]
        sink = tekstur(s.stoff((.4, .42, .45), .8, .6), 12, (.22, .235, .25), (.40, .42, .44)); s.boks((.30, .10, .004), (0, 0, .085), s.stoff((.05, .09, .09), 0, .05), 0, q)
        for i in range(10): x = -.135 + .030 * i; s.boks((.004, .094, .100), (x, 0, .072), sink, 0, q); s.boks((.003, .094, .100), (x + .010, 0, .072), kobber, 0, q); s.ror([(x + .010, .02, .121), (x + .020, .02, .128), (x + .030, .02, .121)], .003, kobber, forelder=q) if i < 9 else 0
        return [tuple(q.matrix_basis @ Vector((w * .150, 0, .122))) if False else (BX + w * .135 * math.cos(v), BY + w * .135 * math.sin(v), TZ + .122) for w in (-1, 1)]
    k1, k2 = galvanometer()
    # Bakgrunnen: hyller med flasker, vindu til venstre, og en ovn
    BY = 1.55; s.boks((7, .1, 3.4), (0, BY + .05, 1.7), puss, 0); s.boks((7, 6, .1), (0, -1, -.05), tekstur(s.stoff((.2, .2, .2), 0, .9), 2, (.075, .072, .066), (.15, .145, .135), .3), 0); s.boks((.1, 6, 3.4), (-3.0, -1, 1.7), puss, 0); s.boks((.1, 6, 3.4), (3.0, -1, 1.7), puss, 0); s.boks((7, 6, .1), (0, -1, 3.35), puss, 0)
    g = np.random.default_rng(8); gl = [s.stoff(f, 0, .05, alfa=a) for f, a in (((.55, .80, .62), .42), ((.62, .32, .10), .72), ((.80, .92, .95), .30), ((.10, .20, .42), .70), ((.35, .55, .30), .5))]; vaeske = [s.stoff(f, 0, .1) for f in ((.32, .10, .03), (.04, .16, .22), (.40, .33, .12), (.10, .24, .10), (.45, .42, .36))]
    for k, z in enumerate((1.22, 1.62, 2.02, 2.42)):
        s.boks((3.5, .24, .035), (.75, BY - .13, z), mork, .006); x = -.92
        while x < 2.35:
            r_ = g.uniform(.030, .058); h = g.uniform(.13, .27); hals = r_ * .38
            if g.random() < .12: x += .12; continue
            kant_(s.dreid([(0, 0), (r_, 0), (r_, h * .62), (hals, h * .78), (hals, h * .94), (hals * 1.35, h * .95), (hals * 1.35, h), (0, h)], gl[g.integers(5)], 40, (x + r_, BY - .14, z + .0175)), 50); s.dreid([(0, .004), (r_ * .92, .004), (r_ * .92, h * g.uniform(.2, .58))] + [(0, h * .4)], vaeske[g.integers(5)], 32, (x + r_, BY - .14, z + .0175))
            if g.random() < .6: e = s.dreid([(r_ + .0008, h * .2), (r_ + .0008, h * .45)], papir, 16, (x + r_, BY - .14, z + .0175), fra=rad(-130), til=rad(-50))
            s.kule(hals * 1.25, (x + r_, BY - .14, z + h + .02), gl[2], 16); x += 2 * r_ + g.uniform(.012, .05)
    for x in (-1.0, .75, 2.5): s.boks((.045, .26, 1.75), (x, BY - .13, 1.72), mork, .006)
    VZ, VX = 2.05, -1.95; s.boks((1.15, .06, 1.35), (VX, BY - .0, VZ), s.lys_stoff((.78, .88, 1), 3.2), 0)
    for i in range(4): s.boks((.05 if i in (0, 3) else .022, .07, 1.42), (VX - .575 + 1.15 * i / 3, BY - .04, VZ), mork, 0)
    for i in range(5): s.boks((1.2, .07, .05 if i in (0, 4) else .022), (VX, BY - .04, VZ - .675 + 1.35 * i / 4), mork, 0)
    s.boks((1.35, .22, .05), (VX, BY - .10, VZ - .72), mork, .008)
    s.lampe((-1.95, 1.2, 2.3), (-.1, 0, .85), 60, 1.0, (.80, .90, 1)).visible_camera = False; s.lampe((1.1, -1.7, 2.5), (.1, .1, .85), 42, 1.1, (1, .80, .56)).visible_camera = False; s.lampe((-1.0, -2.2, 2.0), (0, .4, 1.0), 26, 1.6, (1, .90, .78)).visible_camera = False
    def pynt():
        """Lampe, notatbok og blekk bakerst på bordet."""
        lx, ly = -.78, .36; kant_(s.dreid([(0, 0), (.060, 0), (.060, .012), (.020, .030), (.016, .085), (.046, .105), (.056, .140), (.044, .172), (.018, .182), (.018, .195), (0, .195)], messing, 56, (lx, ly, TZ))); s.dreid([(.030, .195), (.040, .245), (.026, .30), (.021, .40)], s.stoff((.9, .95, 1), 0, .03, alfa=.16), 48, (lx, ly, TZ)); s.dreid([(0, .200), (.009, .222), (.007, .245), (0, .275)], s.lys_stoff((1, .66, .26), 40), 24, (lx, ly, TZ)); d = bpy.data.lights.new("flamme", "POINT"); d.energy = 5; d.color = (1, .62, .28); d.shadow_soft_size = .02; o = s.nytt("flamme", d); o.location = (lx, ly - .001, TZ + .24)
        fjol(s, (.30, .22, .022), (.83, -.10, TZ + .011), s.stoff((.13, .045, .03), 0, .6), .004, vri=(0, 0, -.25)); fjol(s, (.28, .20, .006), (.83, -.10, TZ + .025), papir, .001, vri=(0, 0, -.25)); [fjol(s, (.10 - .02 * (i % 3), .0012, .0006), (.768 + .004 * i, -.055 - .016 * i + .015, TZ + .0285), s.svart, 0, vri=(0, 0, -.25)) for i in range(7)]; kant_(s.dreid([(0, 0), (.026, 0), (.026, .032), (.010, .040), (.012, .046), (0, .046)], s.stoff((.02, .03, .05), 0, .08), 40, (.72, .12, TZ)))
    if del_ == "lab":
        spole(); magnet(-.335); traad([(SPX1 - .004, 0, TZ + .010), (SPX1 + .05, -.02, TZ + .004), tuple(Vector(k1))]); traad([(SPX0 + .006, .02, TZ + .010), (-.10, .10, TZ + .003), (.08, .09, TZ + .003), tuple(Vector(k2))]); pynt(); ringen(-.52, -.16, 1.0); batteri(.03, .40, .05)
        o = s.kule(.045, (.62, .36, TZ + .07), gl[2], 40); s.ror([(.62, .36, TZ + .11), (.62, .36, TZ + .19)], .010, gl[2]); s.dreid([(.03, 0), (.045, .012), (.036, .030)], mork, 32, (.62, .36, TZ)); s.se((.62, -1.55, 1.62), (-.08, .28, 1.02), 26); s.ta(f"{ut}/lab"); return
    s.se((0, -.98, TZ + .80), (0, .035, TZ + .030), 47)
    if del_ == "spole":
        A = spole(); T = [traad([(SPX1 - .004, -.018, TZ + .012), (SPX1 + .03, -.035, TZ + .003), (GX - GR - .07, GY - .05, TZ + .003), k1]), traad([(SPX0 + .006, .022, TZ + .012), (SPX0 + .03, .085, TZ + .003), (.10, .085, TZ + .003), k2])]; M = magnet(-.32); s.merker["m0"] = (-.32, SPY, TZ + .034); s.merker["m1"] = (-.32 + ML, SPY, TZ + .034); s.merker["mh"] = (-.32, SPY, TZ + .034 + MR); vis(M, False); s.ta(f"{ut}/spole")
        alt = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE")]; r.film_transparent = True; r.image_settings.color_mode = "RGBA"
        for navn, D in (("spole-foran", A), ("magnet", M)):
            for o in alt: o.visible_camera = o in D; o.hide_render = False if o in D else (o in M)
            r.filepath = f"{ut}/{navn}.png"; bpy.ops.render.render(write_still=True)
    if del_ == "ring":
        RX, RY = .045, -.02; R, q, z = ringen(RX, RY, 1.15); p, m = batteri(-.32, .10, 0); KX, KY = -.215, -.115
        kant_(s.dreid([(0, 0), (.020, 0), (.020, .016), (.015, .018), (.013, .012), (0, .012)], messing, 40, (KX, KY, TZ))); s.dreid([(0, .0125), (.0135, .0125)], s.stoff((.75, .77, .80), 1, .06), 32, (KX, KY, TZ)); s.merker["kopp"] = (KX, KY, TZ + .014); s.merker["pol"] = p; s.merker["opp"] = (KX - .045, KY - .015, TZ + .085)
        a1, a2 = [(RX + R * math.cos(rad(v)) * 1.0, RY + R * math.sin(rad(v)), TZ + .012) for v in (110, 250)]; traad([(KX + .012, KY, TZ + .010), (KX + .10, KY - .012, TZ + .003), (a2[0] - .03, a2[1] - .035, TZ + .003), a2]); traad([m, (m[0] + .05, m[1], TZ + .10), (m[0] + .075, m[1] + .0, TZ + .004), (a1[0] - .03, a1[1] + .035, TZ + .003), a1])
        b1, b2 = [(RX + R * math.cos(rad(v)), RY + R * math.sin(rad(v)), TZ + .012) for v in (-70, 70)]; traad([b1, (b1[0] + .03, b1[1] - .02, TZ + .003), (GX - GR - .06, GY - .06, TZ + .003), k1], bomull, .0025); traad([b2, (b2[0] + .03, b2[1] + .02, TZ + .003), (GX - GR - .06, GY + .06, TZ + .003), k2], bomull, .0025); s.ta(f"{ut}/ring")

# ---------- 1845: Joules kjeller. Rommet er funnet på. Hjulene, loddene, fallhøyden og skovlhjulet har målene fra artikkelen fra 1850 ----------
TOMME = .0254
def kjeller(del_):
    s = sc(170, (.018, .019, .022)); r = s.S.render; naer = del_ != "kjeller"
    if naer: r.resolution_x, r.resolution_y = (840, 560) if SNAR else (1800, 1200)
    stein = murstein(s, .34, .13, (.145, .118, .095), (.23, .19, .152), (.118, .10, .083)); helle = murstein(s, .75, .55, (.105, .10, .095), (.17, .16, .15), (.05, .048, .045)); n = helle.node_tree.nodes; l = helle.node_tree.links; sep = next(q for q in n if q.type == "SEPXYZ"); kom = next(q for q in n if q.type == "COMBXYZ"); l.new(sep.outputs[1], kom.inputs[1])
    eik = aarer(tekstur(s.stoff((.2, .1, .05), 0, .5), 3, (.17, .085, .038), (.33, .18, .085), .08), vri=.5); mork = tekstur(s.stoff((.1, .05, .03), 0, .55), 4, (.060, .031, .016), (.14, .072, .036), .12); furu = tekstur(s.stoff((.5, .3, .15), 0, .5), 5, (.40, .25, .12), (.55, .37, .19), .06)
    messing = s.stoff((.80, .54, .20), 1, .26); kobber = s.stoff((.85, .40, .20), 1, .30); jern = s.stoff((.16, .16, .17), .9, .45); bly = tekstur(s.stoff((.3, .3, .32), .6, .55), 9, (.17, .175, .19), (.27, .28, .30), .08); papir = s.stoff((.74, .68, .54), 0, .8); hyssing = s.stoff((.62, .52, .36), 0, .9)
    BY = 1.05; s.boks((12, .2, 3.8), (0, BY + .1, 1.6), stein, 0); s.boks((12, 7, .1), (0, -2.4, -.05), helle, 0)
    HX, HZ, HR, RR = 1.02, 2.02, 6 * TOMME, 1 * TOMME   # hjulene: 1 fot i diameter, rullene 2 tommer
    LX = HX - RR; FALL = 63 * TOMME
    def lodd(kg, sted):
        """Blylodd med krok. Overkanten av kroken er i «sted»."""
        ra = (kg / 11340 / (2 * pi * 1.05)) ** (1 / 3); h = 2 * ra * 1.05; x, y, z = sted; kant_(s.dreid([(0, -.055 - h), (ra * .94, -.055 - h), (ra, -.055 - h + .006), (ra, -.061), (ra * .94, -.055), (0, -.055)], bly, 64, (x, y, z))); s.ror([(x, y, z - .058), (x, y, z - .024)] + [(x + .012 * math.sin(rad(180 - 15 * i)), y, z - .012 + .012 * math.cos(rad(180 - 15 * i))) for i in range(22)], .0030, jern); return h + .055
    def hjul(x, y, z):
        def d(p, m, n=128): kant_(s.dreid(p, m, n, (x, y, z))).rotation_euler = (pi / 2, 0, 0)   # z-aksen i profilen peker mot oss
        T = TOMME; d([(.018, -T), (HR - .010, -T), (HR, -T + .004), (HR - .008, 0), (HR, T - .004), (HR - .010, T), (.018, T)], furu); d([(0, T), (RR, T), (RR, .215), (0, .215)], eik, 48); d([(0, .215), (.004, .215), (.004, .235), (0, .235)], jern, 24)
        [s.ror([(x + .034 * math.cos(v), y - T - .0005, z + .034 * math.sin(v)), (x + (HR - .02) * math.cos(v), y - T - .0005, z + (HR - .02) * math.sin(v))], .0024, mork) for v in [rad(18 + 60 * i) for i in range(6)]]; [d([(q - .0022, T), (q + .0022, T), (q, T + .002)], mork) for q in (HR - .018, .034)]
    if del_ in ("hjul", "lodd13", "lodd5"):   # løse deler med gjennomsiktig bakgrunn
        for o in list(bpy.data.objects):
            if o.type in ("MESH", "CURVE"): bpy.data.objects.remove(o)
        r.film_transparent = True; r.image_settings.color_mode = "RGBA"; r.resolution_x = r.resolution_y = 220 if SNAR else 560; s.lampe((-.9, -3.4, 1.6), (0, 0, 0), 190, 3.2, (1, .92, .8)); s.lampe((2.2, -2.0, .8), (0, 0, 0), 26, 1.4, (.8, .9, 1))
        if del_ == "hjul": hjul(0, 0, 0); s.merker["r"] = (HR, 0, 0); s.merker["c"] = (0, 0, 0)
        else: h = lodd(13.16 if del_ == "lodd13" else 4.55, (0, 0, .09)); s.merker["topp"] = (0, 0, .09); s.merker["bunn"] = (0, 0, .09 - h); s.merker["m"] = (0, 0, -.91)
        s.se((0, -9.2, 0), (0, 0, 0), 900 if del_ == "hjul" else 1150); s.ta(f"{ut}/{del_}"); return
    # Bjelkene i veggen som bærer hjulene
    for w in (-1, 1): x = w * HX; s.boks((.14, .80, .12), (x, BY - .38, HZ - .20), eik, .008); s.boks((.14, .10, .62), (x, BY - .04, HZ - .30), eik, .008); s.ror([(x, BY - .08, HZ - .56), (x, BY - .58, HZ - .24)], .038, eik); [s.boks((.05, .012, .20), (x, y, HZ - .06), messing, .003) for y in (.50, .30)]; s.ror([(x, .26, HZ), (x, .62, HZ)], .0032 * 2, jern)
    s.boks((2 * HX + .5, .06, .13), (0, BY - .03, HZ + .32), eik, .008)
    HY = .40
    # Bordet, trekrakken med spalter, og karet av kobber som er skåret opp
    TZ1 = 1.12; s.boks((.92, .62, .06), (0, HY, TZ1 - .03), eik, .008); [s.boks((.08, .08, TZ1 - .06), (i * .38, HY + j * .24, (TZ1 - .06) / 2), mork, .008) for i in (-1, 1) for j in (-1, 1)]; [s.boks((.80, .04, .10), (0, HY + j * .24, .30), mork, .006) for j in (-1, 1)]
    KZ = TZ1 + .15; [s.boks((.34, .026, .026), (0, HY - .13 + .052 * i, KZ - .013), furu, .003) for i in range(6)]; [s.boks((.03, .30, .024), (w * .12, HY, KZ - .038), furu, .003) for w in (-1, 1)]; [s.boks((.03, .03, .10), (w * .12, HY + j * .12, TZ1 + .05), furu, .003) for w in (-1, 1) for j in (-1, 1)]
    KR, KH = .108, .20; a0, a1 = rad(-38), rad(218)   # åpent mot oss
    kant_(s.dreid([(0, 0), (KR, 0), (KR, KH), (KR + .012, KH), (KR + .012, KH + .005), (KR - .0035, KH + .005), (KR - .0035, .004), (0, .004)], kobber, 128, (0, HY, KZ), fra=a0, til=a1), 40); s.dreid([(0, 0), (KR, 0), (KR, .004), (0, .004)], kobber, 96, (0, HY, KZ)); kant_(s.dreid([(.014, KH + .006), (KR + .012, KH + .006), (KR + .012, KH + .011), (.014, KH + .011)], kobber, 128, (0, HY, KZ), fra=a0, til=a1), 40)
    for x, q in ((0, .014), (.062, .009)): kant_(s.dreid([(q, KH + .008), (q + .003, KH + .008), (q + .003, KH + .040), (q, KH + .040)], kobber, 48, (x, HY + (.03 if x else 0), KZ)))
    s.dreid([(0, .005), (KR - .005, .005), (KR - .005, KH - .012), (0, KH - .012)], s.stoff((.45, .70, .78), 0, .03, alfa=.13), 96, (0, HY, KZ), fra=a0, til=a1); s.dreid([(0, KH - .012), (KR - .005, KH - .012)], s.stoff((.55, .80, .88), 0, .03, alfa=.30), 96, (0, HY, KZ), fra=a0, til=a1)
    fast = s.stoff((.50, .33, .13), 1, .45)
    for v in (45, 135):   # fire sett faste skovler, festet i en ramme
        for w in (0, 180): c, q = math.cos(rad(v + w)), math.sin(rad(v + w)); s.boks((.006, .006, KH - .03), (.099 * c, HY + .099 * q, KZ + KH / 2 - .005), fast, 0); [fjol(s, (.066, .0022, .016), (.064 * c, HY + .064 * q, KZ + .030 + .044 * i), fast, 0, vri=(0, 0, rad(v))) for i in range(4)]
    dreies = bpy.data.objects.new("hjulet", None); s.S.collection.objects.link(dreies); dreies.location = (0, HY, KZ); RZ = HZ - HR + .004
    s.ror([(0, 0, .006), (0, 0, KH + .10)], .0055, messing, forelder=dreies); s.ror([(0, 0, KH + .10), (0, 0, KH + .135)], .0085, mork, forelder=dreies); s.ror([(0, 0, KH + .135), (0, 0, RZ - KZ + .10)], .0055, messing, forelder=dreies)
    lyst = s.stoff((.95, .72, .30), 1, .20)
    for i in range(8): v = rad(45 * i); c, q = math.cos(v), math.sin(v); [s.boks((.076, .0025, .018), (0, 0, 0), lyst, 0, dreies) for _ in ()]; [(lambda o: setattr(o, "rotation_euler", (0, 0, v)))(s.boks((.076, .0025, .016), (.047 * c, .047 * q, .052 + .044 * j + (.0 if i % 2 else .0)), lyst, 0, dreies)) for j in range(3)]
    kant_(s.dreid([(0, 0), (.030, 0), (.030, .004), (.024, .006), (.024, .058), (.030, .060), (.030, .064), (0, .064)], eik, 64, (0, 0, RZ - KZ - .034), forelder=dreies)); [ring(s, .0245, .0014, hyssing, (0, 0, RZ - KZ - .020 + .0032 * i), "z", 48, forelder=dreies) if False else s.dreid([(.0238 + .0016 * math.cos(q * pi / 4), .0016 * math.sin(q * pi / 4)) for q in range(9)], hyssing, 48, (0, 0, RZ - KZ - .020 + .0032 * i), forelder=dreies) for i in range(12)]
    kant_(s.dreid([(0, 0), (.012, 0), (.012, .018), (0, .018)], messing, 32, (0, 0, RZ - KZ + .10), forelder=dreies))
    s.ror([(.062, HY + .03, KZ + .05), (.062, HY + .03, KZ + .62)], .0034, s.stoff((.85, .93, .96), 0, .03, alfa=.45)); s.ror([(.062, HY + .03, KZ + .05), (.062, HY + .03, KZ + .40)], .0012, s.stoff((.75, .77, .80), 1, .1)); s.kule(.0055, (.062, HY + .03, KZ + .05), s.stoff((.75, .77, .80), 1, .1), 24)
    # Hyssingen fra hjulene til rullen på akselen, og målestavene ved loddene
    for w in (-1, 1): s.ror([(w * HX, HY, HZ - HR + .002), (w * .0, HY - w * .0255, RZ)], .0017, hyssing); s.boks((.055, .014, FALL + .16), (w * (LX + .22), BY - .06, FALL / 2 + .08), furu, .002); [s.boks((.024 if i % 5 else .042, .003, .0028), (w * (LX + .22) - w * (.0155 if i % 5 else .0065), BY - .069, .02 + .05 * i), s.svart, 0) for i in range(34)]
    for k, w in (("v", -1), ("h", 1)): s.merker[k] = (w * HX, HY - TOMME, HZ); s.merker[k + "r"] = (w * HX + HR, HY - TOMME, HZ); s.merker[k + "0"] = (w * LX, HY - .19, HZ); s.merker[k + "1"] = (w * LX, HY - .19, FALL + .19); s.merker[k + "2"] = (w * LX, HY - .19, .19); s.merker[k + "s"] = (w * (LX + .22), BY - .07, FALL + .19)
    s.merker["kar"] = (0, HY, KZ + KH / 2); s.merker["karv"] = (-KR, HY, KZ + KH / 2); s.merker["term"] = (.062, HY + .03, KZ + .56); s.merker["rull"] = (0, HY, RZ); s.merker["krakk"] = (-.16, HY - .13, KZ - .02)
    # Lys og litt rot langs veggen
    g = np.random.default_rng(5); s.boks((1.05, .30, .035), (-2.05, BY - .15, 1.42), mork, .006); s.boks((1.05, .30, .035), (2.05, BY - .15, 1.42), mork, .006)
    for k in (-1, 1):
        x = k * 2.05 - .45
        while x < k * 2.05 + .42: q = g.uniform(.030, .055); h = g.uniform(.12, .26); kant_(s.dreid([(0, 0), (q, 0), (q, h * .62), (q * .4, h * .80), (q * .4, h), (0, h)], s.stoff([(.30, .45, .35), (.45, .25, .10), (.60, .70, .72)][g.integers(3)], 0, .08, alfa=.55), 40, (x + q, BY - .15, 1.4375)), 50); x += 2 * q + g.uniform(.02, .08)
    def lampe(x, y, z): kant_(s.dreid([(0, 0), (.055, 0), (.055, .010), (.018, .028), (.014, .080), (.042, .10), (.050, .13), (.038, .16), (.016, .17), (0, .17)], messing, 56, (x, y, z))); s.dreid([(.026, .17), (.036, .215), (.024, .27), (.019, .36)], s.stoff((.9, .95, 1), 0, .03, alfa=.14), 48, (x, y, z)); s.dreid([(0, .175), (.008, .185), (.010, .205), (.004, .232), (0, .245)], s.lys_stoff((1, .62, .22), 26), 24, (x, y, z)); s.lampe((x, y - .25, z + .34), (0, 0, 1.3), 16, .25, (1, .72, .42)).visible_camera = False
    lampe(-.36, HY + .10, TZ1); lampe(2.30, BY - .16, 1.4375)
    fjol(s, (.24, .18, .018), (.33, HY - .16, TZ1 + .009), s.stoff((.13, .045, .03), 0, .6), .003, vri=(0, 0, -.15)); fjol(s, (.22, .165, .005), (.33, HY - .16, TZ1 + .020), papir, .001, vri=(0, 0, -.15))
    s.lampe((-2.4, -3.4, 3.1), (0, .4, 1.2), 210, 1.8, (1, .90, .76)).visible_camera = False; s.lampe((2.8, -3.0, 2.2), (.3, .4, 1.1), 52, 1.8, (.80, .88, 1)).visible_camera = False
    if not naer:
        for w in (-1, 1): hjul(w * HX, HY, HZ); lodd(13.16, (w * LX, HY - .19, FALL * .62 + .19)); s.ror([(w * LX, HY - .19, HZ), (w * LX, HY - .19, FALL * .62 + .19)], .0022, hyssing)
        s.merker = {"kar": s.merker["kar"], "bord": (0, HY - .31, TZ1)}; s.se((1.05, -2.75, 1.78), (.02, .45, 1.33), 26); s.ta(f"{ut}/kjeller"); return
    if del_ == "joule": s.se((0, -9.2, 1.20), (0, HY, 1.115), 99); s.ta(f"{ut}/joule"); return
    # Nærbildet av karet i seks stillinger av skovlhjulet. bygg/tidsmaskin.py setter dem sammen til kar.webp
    r.resolution_x = r.resolution_y = 240 if SNAR else 600; s.se((0, -1.55, KZ + .42), (0, HY, KZ + .115), 150)
    for i in range(6): dreies.rotation_euler = (0, 0, rad(7.5 * i)); r.filepath = f"{ut}/kar{i:02d}.png"; bpy.ops.render.render(write_still=True)

# ---------- 1911: Geiger og Marsdens boks. Avstandene er fra artikkelen fra 1913 (kilden 2,5 cm og skjermen 1,6 cm fra folien). Rommet er funnet på ----------
def gull(del_):
    s = sc(170, (.010, .012, .016)); r = s.S.render; g = np.random.default_rng(11); k = .1 if del_ != "manchester" else .034   # boksen: én centimeter er k enheter
    messing = s.stoff((.80, .54, .20), 1, .24); mmess = tekstur(s.stoff((.5, .33, .12), 1, .42), 14, (.36, .235, .085), (.58, .39, .15), .06); bly = tekstur(s.stoff((.3, .3, .32), .6, .55), 9, (.17, .175, .19), (.28, .29, .31), .08); svartm = s.stoff((.022, .022, .026), .6, .42); gullf = s.stoff((1, .74, .22), 1, .16); glass = s.stoff((.85, .95, 1), 0, .03, alfa=.22); jern = s.stoff((.13, .13, .14), .9, .4)
    groenn = s.lys_stoff((.35, 1, .52), 2.2)
    def boks_(o, z0):
        """Boksen uten lokk, med blyklossen, kilden og folien. o er midten (folien)."""
        x, y = o; kant_(s.dreid([(0, 0), (4.35 * k, 0), (4.35 * k, 2.2 * k), (4.05 * k, 2.2 * k), (4.05 * k, .16 * k), (0, .16 * k)], mmess, 160, (x, y, z0))); kant_(s.dreid([(4.05 * k, 2.2 * k), (4.70 * k, 2.2 * k), (4.70 * k, 2.36 * k), (4.05 * k, 2.36 * k)], messing, 160, (x, y, z0))); s.dreid([(0, .165 * k), (4.05 * k, .165 * k)], svartm, 128, (x, y, z0))
        for i in range(12): v = rad(30 * i + 15); kant_(s.dreid([(0, 0), (.13 * k, 0), (.13 * k, .10 * k), (0, .10 * k)], jern, 6, (x + 4.38 * k * math.cos(v), y + 4.38 * k * math.sin(v), z0 + 2.36 * k)))
        s.boks((1.55 * k, .95 * k, 1.5 * k), (x - 3.02 * k, y, z0 + .90 * k), bly, .010 if k == .1 else .004); s.boks((.30 * k, .42 * k, 1.2 * k), (x - 2.12 * k, y, z0 + .90 * k), bly, .006 if k == .1 else .002); s.ror([(x - 2.52 * k, y, z0 + .3 * k), (x - 2.52 * k, y, z0 + 1.72 * k)], .055 * k, glass); s.boks((.62 * k, .10 * k, .012 * k), (x - 2.24 * k, y, z0 + 1.66 * k), svartm, 0); s.kule(.06 * k, (x - 2.52 * k, y, z0 + 1.70 * k), groenn, 24)
        s.boks((.03 * k, 1.10 * k, .95 * k), (x, y, z0 + 1.0 * k), gullf, 0); [s.boks((.08 * k, .09 * k, 1.25 * k), (x, y + w * .58 * k, z0 + .85 * k), messing, .004 if k == .1 else .001) for w in (-1, 1)]; s.boks((.08 * k, 1.25 * k, .09 * k), (x, y, z0 + 1.48 * k), messing, .004 if k == .1 else .001)
    def mikro(o, v, z, rot_=1.6):
        """Mikroskopet med sinksulfidskjermen innerst, sett fra midten i retning v."""
        x, y = o; c, q = math.cos(v), math.sin(v); P = lambda d: (x + d * k * c, y + d * k * q, z); s.boks((.05 * k, .50 * k, .60 * k), P(rot_ + .025), groenn, 0).rotation_euler = (0, 0, v)
        for a, b, ra, m in ((1.66, 1.95, .22, jern), (1.95, 2.5, .30, messing), (2.5, 4.9, .36, mmess), (4.9, 5.2, .42, messing), (5.2, 7.6, .33, messing), (7.6, 7.9, .40, mmess), (7.9, 8.35, .30, svartm)): s.ror([P(a), P(b)], ra * k, m)
    if del_ == "boks" or del_ == "mikro":
        r.resolution_x = r.resolution_y = 640 if SNAR else 1500
        if del_ == "mikro":
            for o in list(bpy.data.objects):
                if o.type in ("MESH", "CURVE"): bpy.data.objects.remove(o)
            r.film_transparent = True; r.image_settings.color_mode = "RGBA"; mikro((0, 0), 0, 1.0 * k)
        else:
            bord = aarer(tekstur(s.stoff((.1, .05, .03), 0, .5), 3, (.045, .022, .012), (.095, .048, .026), .1), vri=.6); s.boks((4, 4, .06), (0, 0, -.13), bord, 0); kant_(s.dreid([(0, -.10), (6.9 * k, -.10), (6.9 * k, -.03), (0, -.03)], mmess, 200)); s.dreid([(5.5 * k, -.0295), (6.75 * k, -.0295)], s.stoff((.80, .75, .62), .1, .5), 200)
            for i in range(0, 72): v = rad(5 * i); a = 5.75 if i % 3 else 5.6; s.ror([(a * k * math.cos(v), a * k * math.sin(v), -.029), (6.05 * k * math.cos(v), 6.05 * k * math.sin(v), -.029)], .0010 if i % 3 else .0020, s.svart)
            boks_((0, 0), -.02)
        s.lampe((-1.2, 1.6, 2.6), (0, 0, 0), 60, 1.0, (1, .86, .68)); s.lampe((1.8, -1.4, 2.2), (0, 0, 0), 26, 1.4, (.62, .78, 1)); s.lampe((0, 0, 4), (0, 0, 0), 14, 2.5)
        for n, x in (("c", (0, 0, .08)), ("r", (1.6 * k, 0, .08)), ("kilde", (-2.52 * k, 0, .15)), ("yt", (6.4 * k, 0, -.029))): s.merker[n] = x
        s.se((0, 0, 12), (0, 0, 0), 285); s.kam.rotation_euler = (0, 0, 0); s.ta(f"{ut}/{del_}"); return
    # Det mørke rommet i Manchester
    puss = tekstur(s.stoff((.2, .22, .2), 0, .95), 1.4, (.085, .10, .095), (.145, .165, .155), .2); tre = aarer(tekstur(s.stoff((.2, .1, .05), 0, .46), 3, (.10, .048, .022), (.21, .11, .053), .06), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .5), 4, (.045, .023, .013), (.11, .056, .029), .12); papir = s.stoff((.80, .74, .60), 0, .7)
    BY = 1.3; s.boks((8, .1, 3.4), (0, BY + .05, 1.7), puss, 0); s.boks((8, .04, 1.05), (0, BY - .01, .52), mork, .01); [s.boks((.05, .05, 1.0), (-3 + .5 * i, BY - .03, .52), mork, .008) for i in range(13)]; s.boks((8, .07, .06), (0, BY - .03, 1.07), mork, .01); s.boks((8, 6, .1), (0, -1.6, -.05), mork, 0)
    TZ = .80; [s.boks((2.3, .30, .05), (0, .02 + .302 * i, TZ - .025), tre, .004) for i in (-1, 0, 1)]; [s.boks((.09, .09, TZ - .05), (i * 1.05, .02 + j * .36, (TZ - .05) / 2), mork, .01) for i in (-1, 1) for j in (-1, 1)]; [s.boks((2.1, .03, .13), (0, .02 + j * .40, TZ - .12), mork, .008) for j in (-1, 1)]
    o = (-.10, .05); kant_(s.dreid([(0, 0), (.135, 0), (.135, .012), (.05, .022), (.04, .055), (.24, .062), (.24, .078), (0, .078)], mmess, 128, (*o, TZ))); [s.ror([(o[0] + .225 * math.cos(rad(5 * i)), o[1] + .225 * math.sin(rad(5 * i)), TZ + .0785), (o[0] + .237 * math.cos(rad(5 * i)), o[1] + .237 * math.sin(rad(5 * i)), TZ + .0785)], .0006, s.svart) for i in range(72)]
    boks_(o, TZ + .080); mikro(o, rad(-62), TZ + .080 + 1.0 * k); s.dreid([(0, TZ + .080 + 2.40 * k), (4.45 * k, TZ + .080 + 2.40 * k)], glass, 96, (*o, 0)); s.merker["boks"] = (*o, TZ + .12)
    s.ror(boyd([(o[0] - .148, o[1] + .02, TZ + .11), (o[0] - .26, o[1] + .10, TZ + .11), (o[0] - .34, o[1] + .24, TZ + .02), (o[0] - .62, o[1] + .30, TZ + .02)], .05), .008, s.stoff((.24, .07, .04), 0, .5))
    # Pumpe av glass på stativ, krakk, notatbok og en lampe som er skrudd ned
    sx, sy = -.80, .33; s.ror([(sx, sy, TZ), (sx, sy, TZ + .78)], .009, jern); s.boks((.22, .14, .022), (sx, sy, TZ + .011), jern, .004); [s.ror([(sx, sy, TZ + z), (sx + .10, sy - .02, TZ + z)], .006, jern) for z in (.30, .60)]
    kant_(s.dreid([(0, .10), (.055, .12), (.075, .19), (.055, .26), (.014, .30), (.012, .52), (.045, .56), (.052, .62), (.04, .68), (0, .69)], glass, 64, (sx + .12, sy - .02, TZ)), 60); s.dreid([(0, .105), (.053, .125), (.072, .18), (0, .18)], s.stoff((.72, .74, .78), 1, .08), 48, (sx + .12, sy - .02, TZ)); s.ror(boyd([(sx + .12, sy - .02, TZ + .69), (sx + .12, sy - .02, TZ + .80), (sx + .28, sy - .02, TZ + .80), (sx + .28, sy - .02, TZ + .03)], .04), .005, glass)
    fjol(s, (.30, .22, .022), (.42, -.12, TZ + .011), s.stoff((.07, .05, .11), 0, .6), .004, vri=(0, 0, -.2)); fjol(s, (.28, .20, .006), (.42, -.12, TZ + .025), papir, .001, vri=(0, 0, -.2)); [fjol(s, (.10 - .02 * (i % 3), .0013, .0006), (.36 + .004 * i, -.07 - .017 * i, TZ + .0285), s.svart, 0, vri=(0, 0, -.2)) for i in range(7)]; s.ror([(.50, -.20, TZ + .034), (.60, -.10, TZ + .036)], .004, s.stoff((.45, .09, .05), 0, .4))
    lx, ly = .80, .22; kant_(s.dreid([(0, 0), (.060, 0), (.060, .012), (.020, .030), (.016, .085), (.046, .105), (.056, .140), (.044, .172), (.018, .182), (.018, .195), (0, .195)], messing, 56, (lx, ly, TZ))); s.dreid([(.030, .195), (.040, .245), (.026, .30), (.021, .40)], s.stoff((.9, .95, 1), 0, .03, alfa=.16), 48, (lx, ly, TZ)); s.dreid([(0, .20), (.006, .206), (.008, .218), (.003, .236), (0, .242)], s.lys_stoff((1, .52, .16), 9), 24, (lx, ly, TZ)); s.lampe((lx, ly - .12, TZ + .26), (0, 0, TZ), 5.5, .12, (1, .60, .28)).visible_camera = False
    kx, ky = -.02, -.72; kant_(s.dreid([(0, .52), (.17, .52), (.175, .545), (.16, .56), (0, .56)], mork, 64, (kx, ky, 0))); [s.ror([(kx + .11 * math.cos(v), ky + .11 * math.sin(v), .53), (kx + .19 * math.cos(v), ky + .19 * math.sin(v), 0)], .015, mork) for v in (.6, 2.2, 3.8, 5.4)]
    s.boks((2.4, .24, .035), (.9, BY - .13, 1.75), mork, .006); x = -.22
    while x < 1.98: q = g.uniform(.035, .06); h = g.uniform(.14, .28); kant_(s.dreid([(0, 0), (q, 0), (q, h * .62), (q * .4, h * .80), (q * .4, h), (0, h)], s.stoff([(.30, .45, .35), (.45, .22, .08), (.60, .70, .72), (.12, .2, .38)][g.integers(4)], 0, .06, alfa=.55), 40, (x + q, BY - .14, 1.7675)), 50); x += 2 * q + g.uniform(.02, .09)
    s.lampe((-2.4, -2.2, 3.0), (-.1, .1, .8), 64, 1.4, (.48, .66, 1)).visible_camera = False; s.lampe((1.6, -2.6, 2.6), (0, 0, .9), 26, 1.8, (1, .74, .48)).visible_camera = False; s.lampe((-.4, .1, 2.6), (*o, .8), 7, .5, (.85, .92, 1)).visible_camera = False
    s.se((.62, -1.32, 1.62), (.12, .22, .93), 27); s.ta(f"{ut}/manchester")

# ---------- 1801: Youngs mørke rom. Hullet i vinduslemmen, speilet utenfor, bordet og papirstrimmelen er slik han skrev. Rommet er funnet på ----------
def young(del_):
    """x langs strålen: hullet i vinduslemmen er i x = -2, strimmelen i x = 0 og skjermen fra x = 0,2 til 1,6. Strålen er i høyden Z."""
    s = sc(170, (.012, .014, .02)); r = s.S.render; Z = 1.10
    eik = aarer(tekstur(s.stoff((.2, .1, .05), 0, .48), 3, (.105, .050, .023), (.215, .112, .054), .08), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .5), 4, (.045, .024, .013), (.11, .058, .030), .12); messing = s.stoff((.80, .54, .20), 1, .26); papir = s.stoff((.86, .82, .72), 0, .75); jern = s.stoff((.13, .13, .14), .9, .4); puss = tekstur(s.stoff((.2, .22, .25), 0, .95), 1.2, (.085, .098, .125), (.135, .152, .185), .2)
    TZ = .86
    def fot(x, y, h, m=messing): kant_(s.dreid([(0, 0), (.042, 0), (.042, .008), (.014, .016), (.0045, .026), (.0045, h), (0, h)], m, 48, (x, y, TZ)))
    def strimmel(x=0): fot(x, 0, Z - TZ - .075); s.boks((.006, .060, .012), (x, 0, Z - .070), messing, .002); s.boks((.0012, .006, .15), (x, 0, Z + .010), papir, 0)
    def skjerm(x): fot(x, 0, Z - TZ - .10); s.boks((.008, .20, .010), (x, 0, Z - .10), messing, .002); s.boks((.003, .24, .19), (x, 0, Z), papir, 0)
    def sperre(x, w): fot(x, w * .062, Z - TZ - .05); s.boks((.002, .058, .10), (x, w * .031, Z), s.stoff((.20, .13, .08), 0, .7), 0)
    if del_ in ("skjerm", "sperre"):
        for o in list(bpy.data.objects):
            if o.type in ("MESH", "CURVE"): bpy.data.objects.remove(o)
        r.film_transparent = True; r.image_settings.color_mode = "RGBA"; r.resolution_x, r.resolution_y = (300, 300) if SNAR else (700, 700); skjerm(0) if del_ == "skjerm" else sperre(0, 1)
        s.lampe((-1.6, -1.6, 2.6), (0, 0, 1), 60, .8, (.80, .88, 1)); s.lampe((1.2, -2.4, 1.6), (0, 0, 1), 26, 1, (1, .80, .58)); s.merker["m"] = (0, 0, Z); s.merker["u"] = (0, 0, Z - .1); s.se((-7.2 * math.cos(rad(20)) * math.sin(rad(13)), -7.2 * math.cos(rad(20)) * math.cos(rad(13)), Z + 7.2 * math.sin(rad(20))), (0, 0, Z - .06), 560); s.ta(f"{ut}/{del_}"); return
    for i in range(3): s.boks((4.15, .26, .05), (-.02, -.26 + .262 * i, TZ - .025), eik, .003)
    [s.boks((.09, .09, TZ - .05), (i * 1.92, j * .32, (TZ - .05) / 2), mork, .01) for i in (-1, 1) for j in (-1, 1)]; [s.boks((3.9, .03, .13), (0, j * .37, TZ - .12), mork, .008) for j in (-1, 1)]
    # Vinduet med lemmen til venstre. Tykt papir med et nålestikk dekker hullet
    X = -2.0; s.boks((.12, 6, 3.4), (X - .10, 0, 1.7), puss, 0); [s.boks((.03, .235, 1.9), (X - .025, -.60 + .24 * i, 1.55), mork, .004) for i in range(6)]; [s.boks((.04, 1.5, .10), (X - .005, 0, z), mork, .006) for z in (.72, 2.35)]; [s.boks((.07, .07, 2.0), (X - .01, w * .76, 1.55), eik, .008) for w in (-1, 1)]; [s.boks((.07, 1.6, .08), (X - .01, 0, z), eik, .008) for z in (.56, 2.54)]
    s.boks((.004, .13, .13), (X + .012, 0, Z), papir, 0); kant_(s.dreid([(0, 0), (.004, 0), (.004, .002), (0, .002)], s.lys_stoff((1, .95, .82), 60), 24, (X + .014, 0, Z), akse="x"))
    BY = 1.25; s.boks((9, .1, 3.4), (1.5, BY + .05, 1.7), puss, 0); s.boks((9, .04, .95), (1.5, BY - .01, .47), mork, .01); s.boks((9, .07, .05), (1.5, BY - .03, .97), mork, .01); s.boks((9, 7, .1), (1.5, -2, -.05), mork, 0); s.boks((.1, 6, 3.4), (3.6, 0, 1.7), puss, 0)
    strimmel()
    # Bøker, papirer, nåler og en lysestake bakerst på bordet
    g = np.random.default_rng(4); bok = [tekstur(s.stoff(f, 0, .6), 9, tuple(q * .6 for q in f), f, .1) for f in ((.30, .075, .035), (.10, .13, .20), (.32, .21, .10))]
    for i, (b, d_, v) in enumerate(((.30, .22, .15), (.27, .20, -.12), (.24, .18, .3))): fjol(s, (b, d_, .045), (-1.25, .27, TZ + .023 + .046 * i), bok[i], .005, vri=(0, 0, v))
    fjol(s, (.30, .21, .003), (.75, .28, TZ + .002), papir, 0, vri=(0, 0, .15)); fjol(s, (.28, .20, .003), (.86, .26, TZ + .005), papir, 0, vri=(0, 0, -.2)); lx = -.72; kant_(s.dreid([(0, 0), (.055, 0), (.055, .006), (.016, .016), (.012, .10), (.018, .115), (.014, .12), (0, .12)], messing, 48, (lx, .30, TZ))); s.dreid([(0, .12), (.010, .12), (.010, .20), (0, .203)], papir, 32, (lx, .30, TZ))
    s.lampe((-1.4, -2.4, 3.0), (0, 0, .9), 82, 1.4, (.58, .72, 1)).visible_camera = False; s.lampe((2.4, -2.6, 2.4), (.6, 0, .9), 46, 1.6, (1, .78, .52)).visible_camera = False; s.lampe((-1.88, 0, Z), (0, 0, Z), .35, .02, (1, .95, .85)).visible_camera = False
    if del_ == "youngrom":
        skjerm(1.1); P = [(X + .015, 0, Z), (0, 0, Z), (1.1, 0, Z)]; m = s.lys_stoff((1, .93, .74), .55, alfa=.20); s.ror([(X + .015, 0, Z), (1.1, 0, Z)], 1, m, radier=[.002, .030]); s.dreid([(0, 0), (.032, 0)], s.lys_stoff((1, .95, .80), 1.6), 48, (1.097, 0, Z), akse="x").rotation_euler = (0, 0, 0)
        s.merker = {"kort": (0, 0, Z)}; s.se((1.95, -2.35, 1.95), (-.42, .10, 1.10), 27); s.ta(f"{ut}/youngrom"); return
    r.resolution_x, r.resolution_y = (1200, 380) if SNAR else (2400, 760); s.merker = {"hull": (X + .015, 0, Z), "kort": (0, 0, Z), "s0": (.2, 0, Z), "s1": (1.6, 0, Z), "sperre": (.07, 0, Z), "h": (0, 0, Z + .1)}; s.se((-.1 - 7.2 * math.cos(rad(20)) * math.sin(rad(13)), -7.2 * math.cos(rad(20)) * math.cos(rad(13)), Z + 7.2 * math.sin(rad(20))), (-.1, 0, Z - .02), 61); s.ta(f"{ut}/youngbord")

# ---------- 1919: Sobral. Den firkantede treskassa på 19 fot, stålrøret, speilene og veddeløpsbanen er fra artikkelen fra 1920. Plasseringen er funnet på ----------
def sobral():
    s = sc(170, (.010, .016, .040)); g = np.random.default_rng(29); ROT = os.path.dirname(os.path.dirname(HER))
    jord = tekstur(s.stoff((.3, .2, .12), 0, .95), .9, (.115, .070, .042), (.21, .135, .080), .2); tre = aarer(tekstur(s.stoff((.3, .2, .1), 0, .6), 3, (.26, .165, .085), (.40, .27, .145), .08), vri=.5); mork = tekstur(s.stoff((.1, .05, .03), 0, .6), 4, (.065, .036, .02), (.13, .075, .042), .12); staal = s.stoff((.30, .33, .37), .85, .38); messing = s.stoff((.8, .54, .2), 1, .28); duk = tekstur(s.stoff((.5, .47, .38), 0, .95), 5, (.36, .335, .27), (.50, .47, .385), .05); tegl = murstein(s, .24, .08, (.20, .075, .045), (.30, .13, .08), (.17, .15, .13)); speil = s.stoff((.85, .88, .92), 1, .02); svartm = s.stoff((.02, .02, .022), 0, .7); hvit = s.stoff((.62, .62, .60), 0, .6)
    s.boks((400, 400, .2), (0, 0, -.1), jord, 0)
    # Himmelen: natt over oss og skumringslys langs hele horisonten
    n, l = s.verden.node_tree.nodes, s.verden.node_tree.links; k = n.new("ShaderNodeTexCoord"); q = n.new("ShaderNodeSeparateXYZ"); l.new(k.outputs["Generated"], q.inputs[0]); r_ = n.new("ShaderNodeValToRGB"); l.new(q.outputs["Z"], r_.inputs["Fac"]); e = r_.color_ramp.elements; e[0].position = 0; e[0].color = (.62, .30, .10, 1); e[1].position = .62; e[1].color = (.010, .018, .055, 1); [setattr(r_.color_ramp.elements.new(p), "color", (*c, 1)) for p, c in ((.05, (.42, .235, .13)), (.14, (.12, .125, .19)), (.30, (.032, .052, .125)))]; l.new(r_.outputs[0], n["Background"].inputs[0]); n["Background"].inputs[1].default_value = .85
    KAM = Vector((1.5, -8.6, 1.55)); az, alt = rad(-17), rad(25.5); D = 90; ret = Vector((math.sin(az) * math.cos(alt), math.cos(az) * math.cos(alt), math.sin(alt))); C = KAM + ret * D
    b = bpy.data.images.load(ROT + "/film/tid/korona.webp"); m = bpy.data.materials.new("korona"); m.use_nodes = True; nn, ll = m.node_tree.nodes, m.node_tree.links; nn.clear(); u, T, E, M, O, uv = (nn.new("ShaderNode" + w) for w in ("OutputMaterial", "TexImage", "Emission", "MixShader", "BsdfTransparent", "TexCoord")); T.image = b; ll.new(uv.outputs["UV"], T.inputs[0]); ll.new(T.outputs[0], E.inputs[0]); E.inputs[1].default_value = 2.3; ll.new(T.outputs[1], M.inputs[0]); ll.new(O.outputs[0], M.inputs[1]); ll.new(E.outputs[0], M.inputs[2]); ll.new(M.outputs[0], u.inputs[0])
    Rs = 2.6; bpy.ops.mesh.primitive_plane_add(size=Rs * 8, location=C); p = bpy.context.object; p.rotation_euler = (-ret).to_track_quat("Z", "Y").to_euler(); p.data.materials.append(m); s.kule(Rs * .992, tuple(C + ret * .5), s.lys_stoff((.012, .018, .045), 1), 48); s.merker["sol"] = tuple(C)
    for i in range(26): v1, v2 = g.uniform(-.75, .75), g.uniform(.28, .85); d = Vector((math.sin(v1) * math.cos(v2), math.cos(v1) * math.cos(v2), math.sin(v2))); s.kule(g.uniform(.05, .13), tuple(KAM + d * D), s.lys_stoff((.85, .92, 1), 3), 10)
    # Åser, tribunen og hyttene med seilduk
    for i in range(9): s.kule(1, (0, 0, 0), s.stoff((.022, .026, .030), 0, 1), 24).matrix_world = __import__("mathutils").Matrix.Translation((-70 + 17 * i, 95 + g.uniform(-8, 8), -2)) @ __import__("mathutils").Matrix.Diagonal((g.uniform(16, 26), 8, g.uniform(3.5, 8), 1))
    X, Y = -11.5, 17; [s.boks((.16, .16, 3.6 + .5 * j), (X + 2.4 * i, Y + 2.2 * j, 1.8 + .25 * j), hvit, .01) for i in range(6) for j in (0, 1)]; fjol(s, (13.2, 3.6, .10), (X + 6, Y + 1.1, 3.95), mork, .01, vri=(rad(12), 0, 0)); [s.boks((12.4, .55, .30), (X + 6, Y + .2 + .55 * i, .35 + .32 * i), tre, .01) for i in range(4)]; [s.boks((12.4, .05, .10), (X + 6, Y - .15, z), hvit, .005) for z in (.75, 1.05)]
    for x0, y0, v in ((5.2, 3.6, -.12), (-6.8, 6.2, .10)):
        q = bpy.data.objects.new("hytte", None); s.S.collection.objects.link(q); q.location = (x0, y0, 0); q.rotation_euler = (0, 0, v); s.boks((3.0, 2.4, 2.1), (0, 0, 1.05), duk, .02, q); [s.boks((.07, .07, 2.25), (i * 1.52, j * 1.22, 1.12), tre, .005, q) for i in (-1, 0, 1) for j in (-1, 1)]; [s.boks((3.12, .06, .07), (0, j * 1.23, z), tre, .005, q) for j in (-1, 1) for z in (.05, 1.1, 2.15)]; [(lambda o: setattr(o, "rotation_euler", (w * rad(24), 0, 0)))(s.boks((3.3, 1.50, .05), (0, w * -.66, 2.42), duk, .01, q)) for w in (-1, 1)]; s.boks((.9, .02, 1.7), (.5, -1.215, .88), svartm, 0, q)
    # Treskassa på 19 fot, satt på høykant på bukker, og stålrøret ved siden av
    def roer(x0, y0, v, lang_, rund_, h):
        q = bpy.data.objects.new("r", None); s.S.collection.objects.link(q); q.location = (x0, y0, 0); q.rotation_euler = (0, 0, v)
        if rund_:
            o = s.ror([(0, 0, h), (lang_, 0, h)], .19, staal, forelder=q); [s.dreid([(.188, -.02), (.235, -.02), (.235, .02), (.188, .02), (.188, -.02)], staal, 64, (z, 0, h), q, akse="x") for z in (.02, lang_ / 2, lang_ - .02)]; s.boks((.42, .44, .44), (lang_ + .2, 0, h), tre, .01, q); s.dreid([(0, -.03), (.165, -.03)], svartm, 48, (0, 0, h), q, akse="x")
            for z in (.7, lang_ - .7): s.boks((.36, .62, h - .20), (z, 0, (h - .20) / 2), tegl, 0, q); [fjol(s, (.10, .30, .07), (z, w * .13, h - .16), mork, .006, q, (w * rad(38), 0, 0)) for w in (-1, 1)]
        else:
            o = s.boks((lang_, .23, .23), (lang_ / 2, 0, h), tre, .006, q); o.rotation_euler = (rad(45), 0, 0); [(lambda o: setattr(o, "rotation_euler", (rad(45), 0, 0)))(s.boks((.05, .25, .25), (z, 0, h), mork, .004, q)) for z in (.03, lang_ * .25, lang_ * .5, lang_ * .75, lang_ - .03)]; s.dreid([(0, -.012), (.055, -.012)], svartm, 32, (0, 0, h), q, akse="x"); ring(s, .06, .008, messing, (-.01, 0, h), "x") if False else None
            for z in (.8, lang_ / 2, lang_ - .8): [s.ror([(z + w * .05, i * .10, h - .16), (z + w * .30, i * .34, 0)], .032, mork, forelder=q) for w in (-1, 1) for i in (-1, 1)]; [fjol(s, (.14, .26, .05), (z, w * .10, h - .13), mork, .006, q, (w * rad(45), 0, 0)) for w in (-1, 1)]
        # Speilet på en teglsteinssøyle foran åpningen
        P = q; s.boks((.62, .62, h - .30), (-1.05, 0, (h - .30) / 2), tegl, 0, P); sr = .24 if rund_ else .13; [s.boks((.05, .06, 2 * sr + .12), (-1.05, w * (sr + .05), h), staal, .006, P) for w in (-1, 1)]; s.boks((.30, .60, .05), (-1.05, 0, h - .275), staal, .006, P)
        d = bpy.data.objects.new("sp", None); s.S.collection.objects.link(d); d.parent = P; d.location = (-1.05, 0, h + .02); d.rotation_euler = (0, rad(50), rad(18)); kant_(s.dreid([(0, -.03), (sr, -.03), (sr, .012), (sr - .015, .012), (sr - .015, .005), (0, .005)], staal, 64, (0, 0, 0), d)); s.dreid([(0, .006), (sr - .016, .006)], speil, 64, (0, 0, 0), d)
    roer(-3.0, .2, rad(8), 5.79, False, 1.02); roer(-2.2, 2.1, rad(8), 3.43, True, 1.16)
    # Kasser og en mann er utelatt: bare kassene med plater, en krakk og et bord
    for a, b_, c, x, y, v in ((.62, .42, .36, 3.4, -.9, .3), (.50, .40, .30, 3.5, -.85, .1), (.7, .45, .4, -4.9, -1.2, -.2)): z = .36 if a == .50 else 0; fjol(s, (a, b_, c), (x, y, z + c / 2), tre, .006, vri=(0, 0, v)); [fjol(s, (a + .01, .05, c + .01), (x + w * b_ * .3 * -math.sin(v), y + w * b_ * .3 * math.cos(v), z + c / 2), mork, .003, vri=(0, 0, v)) for w in (-1, 1)]
    for i in range(140): x, y = g.uniform(-14, 14), g.uniform(-6.5, 16); s.kule(g.uniform(.02, .07), (x, y, 0), jord, 8)
    s.lampe((-30, 60, 30), (0, 0, 1), 9000, 14, (.78, .86, 1)).visible_camera = False; s.lampe((-9, -9, 7), (0, 1, .8), 900, 6, (1, .70, .46)).visible_camera = False; s.lampe((9, -10, 5), (1, 1, 1), 380, 5, (.55, .68, 1)).visible_camera = False
    s.se(tuple(KAM), tuple(KAM + Vector((math.sin(rad(-1)), math.cos(rad(-1)), math.tan(rad(8.5))))), 22); s.ta(f"{ut}/sobral")

# ---------- 2015: LIGO ved Hanford. To rør på fire kilometer i rett vinkel. Én enhet er 10 meter. Bygningene er forenklet ----------
def ligo():
    s = sc(170, (.02, .03, .06)); g = np.random.default_rng(14)
    jord = tekstur(s.stoff((.3, .25, .18), 0, .95), .012, (.095, .080, .055), (.19, .16, .105), .2); betong = tekstur(s.stoff((.5, .5, .48), 0, .8), .3, (.34, .34, .33), (.46, .46, .44), .05); vei = s.stoff((.055, .055, .06), 0, .9); hvit = s.stoff((.60, .63, .68), 0, .5); blaa = s.stoff((.05, .12, .24), 0, .45); lys = s.lys_stoff((1, .74, .40), 9); tak = s.stoff((.28, .31, .36), .3, .5)
    n, l = s.verden.node_tree.nodes, s.verden.node_tree.links; k = n.new("ShaderNodeTexCoord"); q = n.new("ShaderNodeSeparateXYZ"); l.new(k.outputs["Generated"], q.inputs[0]); r_ = n.new("ShaderNodeValToRGB"); l.new(q.outputs["Z"], r_.inputs["Fac"]); e = r_.color_ramp.elements; e[0].position = 0; e[0].color = (.050, .066, .105, 1); e[1].position = .75; e[1].color = (.004, .008, .024, 1); [setattr(r_.color_ramp.elements.new(p), "color", (*c, 1)) for p, c in ((.06, (.036, .050, .088)), (.16, (.022, .034, .068)), (.34, (.010, .018, .044)))]; l.new(r_.outputs[0], n["Background"].inputs[0]); n["Background"].inputs[1].default_value = .8
    s.boks((6000, 6000, .2), (0, 0, -.1), jord, 0)
    for a in (rad(62), rad(152)):   # armene: et halvrundt betongtak over røret, og en vei ved siden av
        q = bpy.data.objects.new("arm", None); s.S.collection.objects.link(q); q.rotation_euler = (0, 0, a); o = s.dreid([(0, 0), (.24, 0), (.24, 400), (0, 400)], betong, 40, (0, 0, .06), q, akse="x"); s.boks((400, .55, .02), (200, -.95, .01), vei, 0, q); s.boks((400, 1.6, .012), (200, 0, .006), s.stoff((.20, .175, .13), 0, .95), 0, q); [s.boks((.03, .52, .03), (4 + 2 * i, 0, .30), betong, 0, q) for i in range(120)]
        for d in (200, 400): s.boks((3.2, 2.6, 1.0), (d, 0, .5), hvit, .02, q); s.boks((3.3, 2.7, .10), (d, 0, 1.03), blaa, .01, q); s.boks((.4, .02, .22), (d, -1.32, .5), lys, 0, q)
        s.boks((5.2, 3.0, 1.15), (2.2, 0, .57), hvit, .03, q); s.boks((5.3, 3.1, .10), (2.2, 0, 1.18), blaa, .01, q)
    q = bpy.data.objects.new("hus", None); s.S.collection.objects.link(q); q.rotation_euler = (0, 0, rad(62)); s.boks((4.6, 4.6, 1.75), (0, 0, .87), hvit, .03, q); s.boks((4.75, 4.75, .12), (0, 0, 1.78), blaa, .01, q); s.boks((6.0, 3.0, .75), (-5.0, -.6, .37), hvit, .03, q); s.boks((6.1, 3.1, .08), (-5.0, -.6, .78), tak, .01, q); [s.boks((.34, .02, .24), (-7.4 + .62 * i, -2.12, .40), lys, 0, q) for i in range(9)]; [s.boks((.02, .34, .24), (-8.02, -1.7 + .6 * i, .40), lys, 0, q) for i in range(4)]; [s.boks((.5, .5, .22), (x, y, 1.92), tak, .01, q) for x, y in ((-1, .8), (.9, -.9), (.6, 1.1))]
    s.boks((11, 7, .015), (-9.5, -9.5, .01), vei, 0).rotation_euler = (0, 0, rad(62)); bil = [s.stoff(f, .3, .3) for f in ((.45, .05, .04), (.6, .6, .6), (.05, .10, .25), (.10, .10, .11))]
    for i in range(16): x, y = -4.2 + .32 * (i % 8), -1.0 + 1.3 * (i // 8); v = rad(62); p = (-9.5 + x * math.cos(v) - y * math.sin(v), -9.5 + x * math.sin(v) + y * math.cos(v)); fjol(s, (.18, .44, .10), (*p, .08), bil[g.integers(4)], .02, vri=(0, 0, v)); fjol(s, (.15, .22, .08), (*p, .16), s.stoff((.05, .06, .08), .2, .1), .02, vri=(0, 0, v))
    s.ror(boyd([(-14, -14, .012), (-30, -26, .012), (-60, -34, .012)], 6), .5, vei).scale = (1, 1, .03); M = __import__("mathutils").Matrix; aas = tekstur(s.stoff((.1, .1, .12), 0, 1), .02, (.060, .055, .070), (.105, .090, .100), .1)
    for i in range(16): s.kule(1, (0, 0, 0), aas, 40).matrix_world = M.Translation((-1500 + 200 * i, 1500 + g.uniform(-150, 150), -10)) @ M.Diagonal((g.uniform(180, 330), 120, g.uniform(45, 105), 1))
    bu = s.stoff((.085, .095, .060), 0, 1)
    for i in range(900): x, y = g.uniform(-60, 60), g.uniform(-22, 130); s.kule(g.uniform(.05, .17), (x, y, 0), bu, 5) if min(abs(x * math.sin(a) - y * math.cos(a)) for a in (rad(62), rad(152))) > 1.8 and math.hypot(x, y) > 11 and math.hypot(x + 9.5, y + 9.5) > 7 else 0
    o = s.lampe((300, 900, 170), (0, 0, 0), .8, .12, (.55, .68, 1), sol=True); s.lampe((-200, -400, 500), (0, 0, 0), 1.1, .5, (.50, .64, 1), sol=True); s.merker["a1"] = (400 * math.cos(rad(62)), 400 * math.sin(rad(62)), 1); s.merker["a2"] = (400 * math.cos(rad(152)), 400 * math.sin(rad(152)), 1); s.merker["hus"] = (0, 0, 1.8)
    s.stjerner(2600, 4200, 14, .8); s.kam.data.clip_end = 9000; s.se((7.5, -31, 12.5), (3.2, 10, 3.2), 25); s.ta(f"{ut}/ligo")

# ---------- 1989: elektronmikroskopet hos Hitachi. Oppbygningen følger figur 3 i artikkelen, utseendet er funnet på ----------
def hitachi():
    s = sc(170, (.016, .020, .026)); hvit = s.stoff((.60, .60, .56), 0, .42); graa = s.stoff((.25, .27, .29), .1, .45); staal = s.stoff((.62, .64, .67), 1, .26); mork = s.stoff((.035, .037, .042), 0, .5); vegg = s.stoff((.27, .30, .31), 0, .9); gulv = tekstur(s.stoff((.2, .2, .2), 0, .4), 3, (.13, .14, .14), (.19, .20, .20), .05); kobber = s.stoff((.75, .38, .20), 1, .3)
    BY = 1.6; s.boks((9, .1, 3.4), (0, BY + .05, 1.7), vegg, 0); s.boks((9, 7, .1), (0, -1.8, -.05), gulv, 0); [s.boks((.012, .012, 3.4), (-4 + 1.0 * i, BY - .004, 1.7), graa, 0) for i in range(9)]
    X, Y = -.55, .45; s.boks((1.30, .95, .74), (X, Y, .37), hvit, .03); s.boks((1.55, 1.0, .06), (X, Y, .77), graa, .02); z = .80   # søylen: linser som skiver
    for h, r in ((.20, .21), (.02, .155), (.13, .19), (.02, .15), (.13, .19), (.02, .15), (.11, .175), (.05, .13), (.11, .175), (.02, .15), (.13, .185), (.02, .14), (.12, .17), (.03, .12), (.26, .145), (.05, .17), (.16, .12), (.03, .06)):
        kant_(s.dreid([(0, 0), (r - .008, 0), (r, .008), (r, h - .008), (r - .008, h), (0, h)], staal if r in (.155, .15, .13, .14, .12) else hvit, 96, (X, Y, z))); 
        if r >= .17: ring(s, r + .001, .004, staal, (X, Y, z + h * .5), "z", 96)
        z += h
    s.merker["topp"] = (X, Y, z); s.ror(boyd([(X, Y, z - .02), (X, Y, z + .16), (X + .10, Y + .5, z + .22), (X + .10, BY - .06, z + .05), (X + .10, BY - .06, .2)], .10, 12), .032, mork)
    for zz, w in ((1.42, 1), (1.86, -1), (2.06, 1)): s.ror([(X + w * .12, Y, zz), (X + w * .33, Y, zz)], .018, staal); kant_(s.dreid([(0, 0), (.035, 0), (.035, .05), (0, .05)], mork, 32, (X + w * .33 - (0 if w > 0 else .05), Y, zz), akse="x"))
    for i in range(5): s.ror(boyd([(X - .19, Y - .02, 1.05 + .16 * i), (X - .32 - .02 * i, Y + .05, 1.02 + .16 * i), (X - .36 - .03 * i, Y + .42, .82), (X - .36 - .03 * i, Y + .46, .3)], .06), .008, [mork, kobber, graa][i % 3])
    # Skjermen og telleren til høyre, på et bord
    BX = .78; s.boks((1.25, .75, .05), (BX, .55, .74), graa, .01); [s.boks((.05, .65, .72), (BX + w * .58, .55, .36), graa, .01) for w in (-1, 1)]; s.boks((.56, .46, .46), (BX - .12, .62, 1.0), hvit, .04); s.boks((.46, .02, .36), (BX - .12, .388, 1.02), mork, .015); s.boks((.40, .012, .30), (BX - .12, .380, 1.02), s.stoff((.010, .016, .013), 0, .08), .01)
    sk = s.lys_stoff((.55, 1, .68), 3.2); g = np.random.default_rng(7); n_ = 0
    while n_ < 900:
        x, z_ = g.uniform(-.185, .185), g.uniform(-.135, .135)
        if g.random() < math.cos(x / .185 * pi * 2.5) ** 2: s.boks((.0022, .0012, .0022), (BX - .12 + x, .3725, 1.02 + z_), sk, 0); n_ += 1
    s.lampe((BX - .12, .20, 1.02), (BX - .12, -1, .9), .9, .2, (.55, 1, .7)).visible_camera = False; s.merker["skjerm"] = (BX - .12, .37, 1.02); [s.kule(.012, (BX + .20, .385, .92 + .05 * i), staal, 16) for i in range(4)]
    s.boks((.42, .5, .16), (BX + .40, .62, .85), hvit, .01); s.boks((.42, .5, .16), (BX + .40, .62, 1.02), graa, .01); [s.boks((.012, .006, .012), (BX + .26 + .035 * i, .366, 1.04), s.lys_stoff((1, .30, .12) if i % 3 else (.3, 1, .4), 5), 0) for i in range(8)]; s.boks((.44, .17, .03), (BX - .10, .28, .78), hvit, .008); [s.boks((.022, .022, .012), (BX - .28 + .028 * i, .23 + .03 * j, .799), graa, .003) for i in range(14) for j in range(4)]
    s.boks((.9, .5, 1.9), (2.15, 1.25, .95), hvit, .02); [s.boks((.78, .02, .26), (2.15, .995, .35 + .32 * i), graa, .01) for i in range(5)]; [s.ror([(1.85 + .10 * i, .975, 1.0 + .32 * j), (1.85 + .10 * i, .965, 1.0 + .32 * j)], .02, mork) for i in range(6) for j in (0, 1, 2)]
    s.lampe((-1.8, -2.2, 3.0), (X, Y, 1.3), 95, 1.2, (.92, .97, 1)).visible_camera = False; s.lampe((2.2, -1.8, 2.8), (.4, .5, .9), 46, 1.0, (1, .86, .68)).visible_camera = False; s.lampe((-2.6, -.6, 2.6), (X, Y, 1.4), 26, .8, (.45, .68, 1)).visible_camera = False
    s.se((.86, -3.05, 1.60), (.74, .5, 1.36), 26.5); s.ta(f"{ut}/hitachi")

# ---------- 1687: Newtons rom i Cambridge, og hagen med epletreet. Rommet, treet og målestaven er funnet på ----------
def newton(del_):
    if del_ == "maane":
        s = sc(120, (0, 0, 0)); r = s.S.render; r.film_transparent = True; r.image_settings.color_mode = "RGBA"; r.resolution_x = r.resolution_y = 300 if SNAR else 600; m = tekstur(s.stoff((.4, .4, .4), 0, 1), 1.5, (.13, .13, .14), (.42, .41, .39), .5); o = s.kule(1, (0, 0, 0), m, 128); g = np.random.default_rng(3)
        for i in range(70):   # kratere som små ringer
            v = Vector(g.normal(size=3)).normalized(); v.y = -abs(v.y); q = s.ror([(math.cos(a) * 1, math.sin(a) * 1, 0) for a in np.linspace(0, 2 * pi, 24, endpoint=False)], .20, m, True); q.scale = [float(.010 + .055 * g.random() ** 3), ] * 2 + [.012]; q.location = v * .995; q.rotation_mode = "QUATERNION"; q.rotation_quaternion = v.to_track_quat("Z", "Y")
        s.lampe((-4, -6, 2.5), (0, 0, 0), 4.2, .02, (1, .97, .90), sol=True); s.se((0, -9, 0), (0, 0, 0), 152); s.ta(f"{ut}/maane"); return
    if del_ == "eple1":
        s = sc(120, (0, 0, 0)); r = s.S.render; r.film_transparent = True; r.image_settings.color_mode = "RGBA"; r.resolution_x = r.resolution_y = 200 if SNAR else 320; eple(s, (0, 0, 0), 1); s.lampe((-3, -5, 5), (0, 0, 0), 420, 2, (1, .96, .88)); s.lampe((4, -3, 1), (0, 0, 0), 90, 2, (.7, .8, 1)); s.se((0, -9, 1), (0, 0, .06), 130); s.ta(f"{ut}/eple1"); return
    if del_ == "eplehage":
        s = sc(170, (.30, .42, .62)); g = np.random.default_rng(8); n_, l = s.verden.node_tree.nodes, s.verden.node_tree.links; k = n_.new("ShaderNodeTexCoord"); q = n_.new("ShaderNodeSeparateXYZ"); l.new(k.outputs["Generated"], q.inputs[0]); r_ = n_.new("ShaderNodeValToRGB"); l.new(q.outputs["Z"], r_.inputs["Fac"]); e = r_.color_ramp.elements; e[0].position = 0; e[0].color = (.80, .72, .58, 1); e[1].position = .55; e[1].color = (.20, .36, .62, 1); l.new(r_.outputs[0], n_["Background"].inputs[0]); n_["Background"].inputs[1].default_value = .75
        gress = tekstur(s.stoff((.1, .2, .05), 0, .95), 3, (.045, .085, .020), (.12, .17, .045), .6); bark = tekstur(s.stoff((.2, .15, .1), 0, .95), 6, (.060, .042, .028), (.17, .125, .085), 1); blad = [s.stoff(f, 0, .6) for f in ((.060, .125, .025), (.085, .165, .035), (.040, .090, .020), (.13, .17, .035))]; kalk = murstein(s, .42, .20, (.30, .25, .17), (.50, .43, .31), (.20, .17, .12)); tre = tekstur(s.stoff((.3, .2, .1), 0, .7), 4, (.26, .17, .09), (.42, .29, .16), .1); mork = s.stoff((.05, .04, .035), 0, .7)
        s.boks((300, 300, .2), (0, 100, -.1), gress, 0)
        def gren(p, v, L, r, d):
            pk, rad_ = [p], [r]
            for i in range(5): v = (v + Vector(g.normal(size=3)) * .16 + Vector((0, 0, .03))).normalized(); p = p + v * L / 5; pk.append(p); rad_.append(r * (1 - .11 * (i + 1)))
            s.ror(pk, 1, bark, radier=rad_)
            if d == 0: spiss.extend(pk[2:]); return
            for i in range(3 if d > 1 else 4): a = Vector(g.normal(size=3)); a.z = abs(a.z) * .35; gren(pk[2 + i % 4], (v * .55 + a.normalized() * .85).normalized(), L * g.uniform(.58, .76), r * .52, d - 1)
        spiss = []; T = Vector((-2.9, 1.2, 0)); gren(T, Vector((.02, 0, 1)), 2.7, .20, 3); s.ror([(T.x, T.y, 0), (T.x, T.y, .25)], 1, bark, radier=[.34, .21]); hg = [(T.x + .10, T.y, 3.4), (-1.7, .7, 4.5), (-.8, .2, 5.20), (.12, 0, 5.36)]; s.ror(boyd(hg, .5, 8), 1, bark, radier=list(np.linspace(.09, .022, len(boyd(hg, .5, 8))))); spiss += [Vector(q) for q in hg[1:] for _ in range(10)] + [Vector((-.35, .1, 5.35))] * 16 + [Vector((.10, .05, 5.50))] * 8
        bm = []
        for w in range(4):   # bladene samles i fire flater, så scenen blir lett
            P_, F_ = [], []
            for c in spiss:
                for _ in range(34 if not SNAR else 20):
                    o = c + Vector(g.normal(size=3)) * .20; a = Vector(g.normal(size=3)).normalized(); b = a.cross(Vector(g.normal(size=3))).normalized(); L = g.uniform(.050, .085); i = len(P_); P_ += [tuple(o - a * L), tuple(o + b * L * .5), tuple(o + a * L), tuple(o - b * L * .5)]; F_.append((i, i + 1, i + 2, i + 3))
            s.flate(P_, F_, blad[w])
        for i in range(46): c = spiss[g.integers(len(spiss))]; eple(s, tuple(c + Vector(g.normal(size=3)) * .16 - Vector((0, 0, .1))), .042)
        for i in range(14): eple(s, (T.x + g.uniform(-2.2, 2.0), g.uniform(-.6, 2.6), .035), .040)
        # Målestaven: 5 meter, rød og hvit for hver halve meter
        rodt, hvitt = s.stoff((.50, .05, .03), 0, .5), s.stoff((.72, .70, .64), 0, .5); [s.boks((.075, .05, .5), (.55, 0, .25 + .5 * i), (rodt, hvitt)[i % 2], .003) for i in range(10)]
        # Huset i kalkstein og et gjerde bak
        HX, HY = 7.5, 15; s.boks((9, 6, 4.6), (HX, HY, 2.3), kalk, .02); s.flate([(HX - 4.8, HY - 3.3, 4.6), (HX + 4.8, HY - 3.3, 4.6), (HX + 4.8, HY, 7.6), (HX - 4.8, HY, 7.6), (HX - 4.8, HY + 3.3, 4.6), (HX + 4.8, HY + 3.3, 4.6)], [(0, 1, 2, 3), (3, 2, 5, 4)], tekstur(s.stoff((.3, .25, .2), 0, .9), 3, (.17, .145, .12), (.33, .28, .22), .5)); s.flate([(HX - 4.5, HY - 3, 4.6), (HX - 4.5, HY + 3, 4.6), (HX - 4.5, HY, 7.4)], [(0, 1, 2)], kalk); s.boks((.9, .9, 1.6), (HX + 3.6, HY, 8.0), kalk, .02)
        for x in (-3.1, 0, 3.1):
            for z in (1.35, 3.35): s.boks((1.25, .08, 1.15), (HX + x, HY - 3.0, z), s.stoff((.55, .48, .36), 0, .8), .01); s.boks((1.05, .10, .95), (HX + x, HY - 3.01, z), mork, 0); [s.boks((.05, .12, .95), (HX + x + w, HY - 3.02, z), s.stoff((.55, .48, .36), 0, .8), 0) for w in (-.18, .18)]
        for i in range(34): s.boks((.10, .10, 1.05), (-13 + .8 * i, 8.5, .52), tre, .01)
        [s.boks((27, .04, .09), (0, 8.44, z), tre, .005) for z in (.40, .80)]
        for w in range(3):   # trær og hekk i det fjerne, også av blader
            P_, F_ = [], []
            for t_ in range(16):
                x, y, r0 = -34 + 4.4 * t_ + 1.5 * math.sin(t_ * 5), 36 + 9 * (t_ % 3), 1.7 + .9 * (t_ * 7 % 5) / 5
                for _ in range(900 if SNAR else 2600): v = Vector(g.normal(size=3)); v = v.normalized() * r0 * (.82 + .22 * math.sin(4 * v.x) * math.cos(3 * v.z)) * g.uniform(.8, 1.05); o = Vector((x, y, 1.1 + r0 * .9)) + Vector((v.x * 1.25, v.y, v.z)); a = Vector(g.normal(size=3)).normalized(); b_ = a.cross(Vector(g.normal(size=3))).normalized(); L = g.uniform(.14, .26); i = len(P_); P_ += [tuple(o - a * L), tuple(o + b_ * L * .6), tuple(o + a * L), tuple(o - b_ * L * .6)]; F_.append((i, i + 1, i + 2, i + 3))
                s.boks((.35, .35, 1.6), (x, y, .8), bark, 0) if w == 0 else 0
            s.flate(P_, F_, blad[w])
        s.lampe((-30, -26, 30), (0, 0, 0), 4.4, .03, (1, .86, .66), sol=True); s.merker = {f"m{i}": (.55, 0, .5 * i) for i in range(11)}; s.merker["eple"] = (.12, 0, 5.05); s.merker["bakke"] = (.12, 0, .06); s.S.render.resolution_x, s.S.render.resolution_y = (900, 900) if SNAR else (1500, 1500); s.se((.15, -13.5, 2.75), (.15, 0, 2.78), 79); s.ta(f"{ut}/eplehage"); return
    # Rommet: skrivebord ved vinduet, speilteleskopet, boka og et eple. Månen står utenfor
    s = sc(180, (.010, .016, .036)); g = np.random.default_rng(6); Z = .78; eik = aarer(tekstur(s.stoff((.2, .1, .05), 0, .45), 3, (.115, .055, .025), (.235, .125, .060), .08), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .5), 4, (.040, .022, .012), (.095, .052, .028), .12); messing = s.stoff((.80, .54, .20), 1, .26); papir = s.stoff((.84, .78, .64), 0, .8); blekk = s.stoff((.02, .018, .02), 0, .4); puss = tekstur(s.stoff((.4, .35, .3), 0, .95), 1.2, (.25, .21, .165), (.36, .31, .24), .2); bly = s.stoff((.10, .10, .11), .7, .5); bok = [tekstur(s.stoff(f, 0, .6), 9, tuple(q * .6 for q in f), f, .1) for f in ((.30, .075, .035), (.10, .13, .20), (.32, .21, .10), (.09, .15, .09), (.18, .08, .05))]
    BY = 1.15; VX, VB, V0_, V1 = -.35, .62, 1.02, 2.62   # vinduet: midt, halv bredde, bunn og topp
    s.boks((3.4, .25, 3.4), (VX - VB - 1.7, BY + .12, 1.7), puss, 0); s.boks((4.6, .25, 3.4), (VX + VB + 2.3, BY + .12, 1.7), puss, 0); s.boks((2 * VB, .25, V0_), (VX, BY + .12, V0_ / 2), puss, 0); s.boks((2 * VB, .25, 3.4 - V1), (VX, BY + .12, (3.4 + V1) / 2), puss, 0); s.boks((9, 6, .1), (0, -1.6, -.05), mork, 0); s.boks((2 * VB + .16, .34, .05), (VX, BY + .02, V0_), eik, .01)
    for k in range(-3, 4):
        for w in (-1, 1): s.ror([(VX - VB, BY + .02, V0_ + .8 + w * k * .27 - w * .62), (VX + VB, BY + .02, V0_ + .8 + w * k * .27 + w * .62)], .008, bly) if abs(k) < 2 else 0
    [s.boks((.05, .07, V1 - V0_), (VX + w * VB, BY + .02, (V0_ + V1) / 2), mork, .006) for w in (-1, 0, 1)]; [s.boks((2 * VB + .05, .07, .05), (VX, BY + .02, z), mork, .006) for z in (V1, 1.86)]
    s.stjerner(700, 2600, 6, .5); m = s.dreid([(0, 0), (19, 0)], tekstur_maane(s), 64, (-262, 1000, 160)); m.rotation_mode = "QUATERNION"; m.rotation_quaternion = Vector((262, -1000, -160)).to_track_quat("Z", "Y"); m.visible_diffuse = m.visible_glossy = False; sil = s.stoff((.020, .024, .036), 0, 1); lys_ = s.lys_stoff((1, .62, .25), .9)
    for x, b, h, t in ((-19, 7, 6.0, 3.2), (-12.5, 5, 4.4, 2.6), (-7.2, 5, 5.2, 3.4), (-1, 6, 4.2, 2.4)): s.flate([(x - b / 2, 44, -4), (x + b / 2, 44, -4), (x + b / 2, 44, h), (x, 44, h + t), (x - b / 2, 44, h)], [(0, 1, 2, 3, 4)], sil); s.boks((.7, .5, 1.6), (x + b * .28, 44, h + t * .62), sil, 0); [s.boks((.42, .1, .8), (x + w * b * .2, 43.8, h - 1.4), lys_, 0) for w in (-1, 1) if (x * 7 + w) % 3 > 1]
    s.boks((2.3, .95, .05), (.05, .45, Z - .025), eik, .008); [s.boks((.08, .08, Z - .05), (.05 + i * 1.05, .45 + j * .38, (Z - .05) / 2), mork, .008) for i in (-1, 1) for j in (-1, 1)]; [s.boks((2.1, .03, .14), (.05, .45 + j * .40, Z - .12), mork, .006) for j in (-1, 1)]
    # Åpen bok med to buede sider, og figuren av en bane på den ene
    bx, by = -.12, .28
    for w in (-1, 1):
        n = 14; P_ = [(bx + w * .205 * i / n, by + j * .15, Z + .012 + .030 * math.sin(pi * min(1, i / n * 1.05)) ** .7) for i in range(n + 1) for j in (-1, 1)]; s.flate(P_, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], papir, True); s.boks((.212, .315, .010), (bx + w * .106, by, Z + .006), bok[0], .002)
        for r in range(13):
            if w > 0 and r < 7: continue
            y = by + .120 - .019 * r; s.ror([(bx + w * .205 * f, y, Z + .0135 + .030 * math.sin(pi * min(1, f * 1.05)) ** .7) for f in np.linspace(.14, .90 if r % 5 else .6, 12)], .0011, blekk)
    s.ror([(bx + .108 + .055 * math.cos(a), by + .070 + .042 * math.sin(a), Z + .0135 + .030 * math.sin(pi * min(1, (.108 + .055 * math.cos(a)) / .205 * 1.05)) ** .7) for a in np.linspace(0, 2 * pi, 40, endpoint=False)], .0011, blekk, True)
    eple(s, (.30, .20, Z + .036), .042); fjol(s, (.30, .21, .002), (.52, .34, Z + .001), papir, 0, vri=(0, 0, -.18)); fjol(s, (.28, .20, .002), (.58, .30, Z + .003), papir, 0, vri=(0, 0, .10)); kant_(s.dreid([(0, 0), (.032, 0), (.036, .03), (.014, .046), (.016, .055), (0, .055)], bly, 40, (.33, .52, Z))); s.ror([(.33, .52, Z + .04), (.37, .55, Z + .15), (.44, .58, Z + .27)], 1, papir, radier=[.0025, .006, .001])
    # Speilteleskopet på kula, slik det er på bilder av det andre han laget
    tx, ty = -.72, .55; s.boks((.24, .13, .02), (tx, ty, Z + .01), mork, .004); s.kule(.050, (tx + .02, ty, Z + .070), mork, 48); [s.ror([(tx + .02 + w * .055, ty, Z + .02), (tx + .02 + w * .058, ty, Z + .075), (tx + .02 + w * .040, ty, Z + .118)], .005, messing) for w in (-1, 1)]
    a = rad(24); q = bpy.data.objects.new("tel", None); s.S.collection.objects.link(q); q.location = (tx + .02, ty, Z + .155); q.rotation_euler = (0, -a, rad(18)); kant_(s.dreid([(0, 0), (.036, 0), (.036, .20), (.0, .20)], bok[4], 64, (-.15, 0, 0), q, akse="x")); kant_(s.dreid([(.033, 0), (.041, 0), (.041, .10), (.033, .10)], bok[3], 64, (.05, 0, 0), q, akse="x")); [s.dreid([(.030, 0), (.043, 0), (.043, .010), (.030, .010)], messing, 64, (x, 0, 0), q, akse="x") for x in (-.15, .045, .145)]
    # Lys, bokhylle og en stol
    lx, ly = .98, .55; kant_(s.dreid([(0, 0), (.055, 0), (.055, .006), (.016, .016), (.012, .13), (.020, .145), (.014, .15), (0, .15)], messing, 48, (lx, ly, Z))); s.dreid([(0, .15), (.011, .15), (.011, .25), (0, .252)], papir, 32, (lx, ly, Z)); s.dreid([(0, 0), (.006, .010), (.004, .024), (0, .042)], s.lys_stoff((1, .62, .22), 26), 24, (lx, ly, Z + .256)); s.lampe((lx, ly - .03, Z + .30), (lx - .4, ly - .4, Z), 7, .05, (1, .58, .26)).visible_camera = False
    for z in (1.42, 1.86, 2.30):
        s.boks((1.9, .26, .035), (1.75, BY - .13, z), eik, .006); x = .84
        while x < 2.6: w, ho = g.uniform(.03, .07), g.uniform(.22, .32); s.boks((w, .19, ho), (x + w / 2, BY - .13, z + .018 + ho / 2), bok[g.integers(5)], .005); [s.boks((w + .003, .003, .007), (x + w / 2, BY - .226, z + .018 + ho * k), messing, 0) for k in (.25, .75)]; x += w + .003
    s.boks((.035, .27, 1.3), (.80, BY - .13, 1.86), eik, .006); s.boks((9, .04, .9), (0, BY - .02, .45), mork, .01) if False else 0
    s.lampe((-2.2, -2.8, 2.6), (0, .4, 1), 58, 1.6, (1, .74, .48)).visible_camera = False; s.lampe((.4, -2.6, 2.9), (.1, .6, .9), 34, 1.8, (.80, .84, 1)).visible_camera = False; s.lampe((VX - .3, BY + .8, 2.7), (.1, .2, Z), 26, .8, (.55, .70, 1)).visible_camera = False; s.lampe((2.6, -2.0, 2.3), (1.4, 1, 1.6), 24, 1.2, (1, .70, .42)).visible_camera = False
    s.se((.60, -1.95, 1.52), (.27, .6, 1.20), 25); s.ta(f"{ut}/newton")
def eple(s, sted, r):
    rod = tekstur(s.stoff((.5, .1, .05), 0, .3), 1.6 / r, (.42, .035, .020), (.55, .26, .05)); x, y, z = sted; o = s.dreid([(0, -.80 * r), (.20 * r, -.88 * r), (.52 * r, -.80 * r), (.86 * r, -.40 * r), (1.0 * r, .12 * r), (.90 * r, .58 * r), (.60 * r, .86 * r), (.25 * r, .84 * r), (.06 * r, .66 * r), (0, .62 * r)], rod, 40, sted); m = o.modifiers.new("rund", "SUBSURF"); m.levels = m.render_levels = 2; s.ror([(x, y, z + .62 * r), (x + .03 * r, y, z + .95 * r), (x + .12 * r, y, z + 1.25 * r)], .045 * r, s.stoff((.08, .05, .025), 0, .8)); return o

# ---------- 1905: patentkontoret i Bern. Rommet og utsikten er funnet på, klokketårnet er en forenklet Zytglogge ----------
def patent():
    s = sc(180, (.05, .07, .12)); g = np.random.default_rng(9); Z = .80; eik = aarer(tekstur(s.stoff((.2, .1, .05), 0, .42), 3, (.150, .072, .030), (.29, .155, .070), .08), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .45), 4, (.055, .028, .014), (.125, .066, .033), .1); messing = s.stoff((.80, .54, .20), 1, .26); papir = s.stoff((.86, .82, .72), 0, .8); blekk = s.stoff((.03, .03, .06), 0, .5); vegg = s.stoff((.30, .33, .27), 0, .9); sand = tekstur(s.stoff((.4, .4, .3), 0, .9), 1.5, (.30, .28, .20), (.42, .38, .28), .2); tak = tekstur(s.stoff((.3, .1, .05), 0, .85), 5, (.15, .060, .035), (.27, .115, .070), .4); jern = s.stoff((.05, .05, .055), .6, .4); rute = s.lys_stoff((1, .72, .36), 1.8); gull_ = s.stoff((.80, .55, .16), 1, .3)
    n_, l = s.verden.node_tree.nodes, s.verden.node_tree.links; k = n_.new("ShaderNodeTexCoord"); q = n_.new("ShaderNodeSeparateXYZ"); l.new(k.outputs["Generated"], q.inputs[0]); r_ = n_.new("ShaderNodeValToRGB"); l.new(q.outputs["Z"], r_.inputs["Fac"]); e = r_.color_ramp.elements; e[0].position = 0; e[0].color = (.85, .56, .36, 1); e[1].position = .42; e[1].color = (.13, .22, .42, 1); l.new(r_.outputs[0], n_["Background"].inputs[0]); n_["Background"].inputs[1].default_value = .9
    BY = 1.3; VX, VB, V0_, V1 = -.45, .78, .98, 2.75
    s.boks((3.4, .25, 3.6), (VX - VB - 1.7, BY + .12, 1.8), vegg, 0); s.boks((5.0, .25, 3.6), (VX + VB + 2.5, BY + .12, 1.8), vegg, 0); s.boks((2 * VB, .25, V0_), (VX, BY + .12, V0_ / 2), vegg, 0); s.boks((2 * VB, .25, 3.6 - V1), (VX, BY + .12, (3.6 + V1) / 2), vegg, 0); s.boks((9, 6, .1), (0, -1.6, -.05), mork, 0); s.boks((2 * VB + .2, .34, .05), (VX, BY + .02, V0_), eik, .01)
    [s.boks((.12, .05, V1 - V0_ + .12), (VX + w * (VB + .05), BY - .02, (V0_ + V1) / 2), eik, .01) for w in (-1, 1)]; s.boks((2 * VB + .24, .05, .13), (VX, BY - .02, V1 + .05), eik, .01); [s.boks((.05, .06, V1 - V0_), (VX + w * (VB - .02), BY + .04, (V0_ + V1) / 2), papir, .006) for w in (-1, 0, 1)]; [s.boks((2 * VB, .06, .045), (VX, BY + .04, z), papir, .006) for z in (V0_ + .05, 2.12, V1 - .03)]
    # Tårnet og takene utenfor (i meter, vinduet er i tredje etasje)
    TX, TY, G = -17.5, 72, -9; s.boks((9, 9, 24), (TX, TY, G + 12), sand, .05); s.boks((9.6, 9.6, .5), (TX, TY, G + 24.1), sand, .05); s.boks((9.4, 9.4, .35), (TX, TY, G + 15), sand, .05)
    s.flate([(TX - 5.4, TY - 5.4, G + 24.3), (TX + 5.4, TY - 5.4, G + 24.3), (TX + 5.4, TY + 5.4, G + 24.3), (TX - 5.4, TY + 5.4, G + 24.3), (TX - 1.6, TY - 1.6, G + 33), (TX + 1.6, TY - 1.6, G + 33), (TX + 1.6, TY + 1.6, G + 33), (TX - 1.6, TY + 1.6, G + 33)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], tak); s.boks((2.6, 2.6, 2.4), (TX, TY, G + 34.2), sand, .05); s.dreid([(2.1, 0), (0, 4.6)], tak, 8, (TX, TY, G + 35.4)); s.ror([(TX, TY, G + 40), (TX, TY, G + 42)], .10, gull_)
    ur = s.lys_stoff((.95, .88, .70), .55); o = s.dreid([(0, 0), (2.9, 0), (2.9, .12), (0, .12)], ur, 64, (TX, TY - 4.55, G + 20)); o.rotation_euler = (rad(90), 0, 0); ring(s, 2.95, .20, gull_, (TX, TY - 4.7, G + 20), "y"); [s.boks((.16, .1, .55), (TX + 2.35 * math.sin(rad(30 * i)), TY - 4.75, G + 20 + 2.35 * math.cos(rad(30 * i))), blekk, 0).__setattr__("rotation_euler", (0, rad(30 * i), 0)) for i in range(12)]
    for v, L_, b in ((172.5, 1.35, .26), (270, 2.15, .18)): o = s.boks((b, .08, L_), (TX + L_ / 2 * math.sin(rad(v)), TY - 4.85, G + 20 + L_ / 2 * math.cos(rad(v))), blekk, 0); o.rotation_euler = (0, rad(v), 0)   # kvart på seks
    for i in range(15):
        x, y, b, h = -34 + 4.6 * i, 34 + 6 * (i % 3), 6.0, g.uniform(8.0, 10.4); 
        if abs(x - TX) < 6.2 and y > 30 and h > 9: h = 8.4
        s.boks((b, 8, h), (x, y, G + h / 2), sand, .03); s.flate([(x - 3.3, y - 4.5, G + h), (x + 3.3, y - 4.5, G + h), (x + 3.3, y, G + h + 3.6), (x - 3.3, y, G + h + 3.6)], [(0, 1, 2, 3)], tak); s.boks((.9, .9, 1.9), (x + 1.6, y - 1.6, G + h + 2.6), sand, .02)
        for j in range(3): s.boks((.95, .06, 1.35), (x - 1.9 + 1.9 * j, y - 4.02, G + h - 1.7), rute if g.random() < .45 else blekk, 0)
    # Skråpulten han sto ved, med ark, blekkhus og linjal
    H_, V_ = 1.02, rad(13); X0 = .18
    q = bpy.data.objects.new("plate", None); s.S.collection.objects.link(q); q.location = (X0, .50, H_); q.rotation_euler = (V_, 0, 0); s.boks((1.75, .78, .045), (0, 0, 0), eik, .008, q); s.boks((1.75, .03, .05), (0, -.385, .035), mork, .006, q)
    s.boks((1.70, .72, .20), (X0, .52, H_ - .17), mork, .01); [s.boks((.70, .02, .13), (X0 + w * .41, .155, H_ - .18), eik, .008) for w in (-1, 1)]; [s.kule(.016, (X0 + w * .41, .138, H_ - .18), messing, 24) for w in (-1, 1)]; [s.boks((.08, .08, H_ - .2), (X0 + i * .78, .50 + j * .30, (H_ - .2) / 2), mork, .01) for i in (-1, 1) for j in (-1, 1)]
    for x, y, v, tegn_ in ((-.30, -.02, .05, 1), (.13, .00, -.06, 2), (.52, .06, .16, 0)):
        o = fjol(s, (.30, .42, .002), (x, y, .025), papir, 0, q, (0, 0, v)); C = lambda a, b, h=.0275: (x + a * math.cos(v) - b * math.sin(v), y + a * math.sin(v) + b * math.cos(v), h)
        for r in range(15):
            if tegn_ == 2 and 4 < r < 12: continue
            p_ = [C(-.12 + .24 * f * (1 if r % 4 else .7), .175 - .025 * r + .0016 * math.sin(47 * f + r * 3)) for f in np.linspace(0, 1, 26)]; s.ror(p_, .0011, blekk, forelder=q)
        if tegn_ == 2: s.ror([C(-.09, .05), C(-.09, -.11), C(.10, -.11)], .0016, blekk, forelder=q); s.ror([C(-.05, -.105), C(.09, .04)], .0020, s.stoff((.45, .04, .03), 0, .5), forelder=q)
    s.ror([(.33, -.20, .034), (.40, .02, .036)], 1, mork, radier=[.002, .006], forelder=q); fjol(s, (.46, .035, .006), (-.02, -.29, .028), messing, .001, q, (0, 0, .03))
    s.boks((1.75, .20, .035), (X0, .98, H_ + .085), eik, .006); kant_(s.dreid([(0, 0), (.034, 0), (.036, .035), (.014, .050), (.016, .060), (0, .060)], s.stoff((.05, .08, .16), 0, .1), 40, (X0 - .10, .97, H_ + .10)))
    # Bordlampe med grønn skjerm
    lx, ly, lz = X0 + .62, .97, H_ + .10; kant_(s.dreid([(0, 0), (.085, 0), (.085, .012), (.020, .030), (.012, .05), (.012, .36), (0, .36)], messing, 48, (lx, ly, lz))); gr = s.stoff((.015, .16, .07), 0, .2); kant_(s.dreid([(.030, .44), (.060, .43), (.125, .37), (.150, .32), (.146, .32), (.120, .365), (.058, .422), (.030, .432)], gr, 64, (lx, ly, lz))); s.kule(.030, (lx, ly, lz + .355), s.lys_stoff((1, .78, .45), 14), 24); s.lampe((lx, ly - .02, lz + .30), (lx - .25, ly - .6, H_), 9, .10, (1, .74, .44)).visible_camera = False
    # Reoler med brune mapper, og en vegg med tegninger av oppfinnelser
    for z in (.62, 1.02, 1.42, 1.82, 2.22): s.boks((1.9, .32, .035), (2.05, BY - .16, z), eik, .006)
    [s.boks((.04, .33, 2.1), (2.05 + w * .95, BY - .16, 1.25), eik, .006) for w in (-1, 0, 1)]; map_ = [tekstur(s.stoff(f, 0, .8), 9, tuple(q_ * .7 for q_ in f), f, .1) for f in ((.42, .28, .14), (.30, .19, .10), (.20, .24, .20), (.36, .10, .06))]
    for z in (.62, 1.02, 1.42, 1.82):
        for x0 in (1.13, 2.09):
            x = x0
            while x < x0 + .80: w = g.uniform(.04, .09); ho = g.uniform(.25, .31); s.boks((w, .24, ho), (x + w / 2, BY - .17, z + .018 + ho / 2), map_[g.integers(4)], .004); s.boks((w * .6, .003, .06), (x + w / 2, BY - .292, z + .19), papir, 0); x += w + .004
    s.lampe((-2.0, -2.8, 2.7), (.1, .5, 1.0), 62, 1.8, (1, .82, .62)).visible_camera = False; s.lampe((VX, BY + 1.0, 2.6), (.1, .3, 1.0), 40, 1.2, (.72, .82, 1)).visible_camera = False; s.lampe((2.8, -2.0, 2.4), (1.8, 1, 1.4), 26, 1.2, (1, .78, .52)).visible_camera = False; s.lampe((60, -20, 26), (TX, TY, 5), 2.2, .03, (1, .66, .42), sol=True)
    s.se((.72, -2.15, 1.72), (.36, .7, 1.40), 25); s.ta(f"{ut}/patent")

# ---------- 1967: antennefeltet ved Cambridge. 2048 dipoler i 16 rader, 470 m langt. Her er det færre stolper, og hytta er funnet på ----------
def gradering(s, bunn, topp, mellom, styrke=.8):
    """Himmel som skifter farge fra horisonten og oppover."""
    n, l = s.verden.node_tree.nodes, s.verden.node_tree.links; k = n.new("ShaderNodeTexCoord"); q = n.new("ShaderNodeSeparateXYZ"); l.new(k.outputs["Generated"], q.inputs[0]); r_ = n.new("ShaderNodeValToRGB"); l.new(q.outputs["Z"], r_.inputs["Fac"]); e = r_.color_ramp.elements; e[0].position = 0; e[0].color = (*bunn, 1); e[1].position = .7; e[1].color = (*topp, 1); [setattr(r_.color_ramp.elements.new(p), "color", (*c, 1)) for p, c in mellom]; l.new(r_.outputs[0], n["Background"].inputs[0]); n["Background"].inputs[1].default_value = styrke
def radiofelt():
    s = sc(170, (.01, .02, .04)); g = np.random.default_rng(67); gradering(s, (.34, .20, .13), (.006, .012, .038), ((.045, (.17, .135, .15)), (.13, (.055, .070, .13)), (.30, (.016, .028, .072))), 1.0)
    gress = tekstur(s.stoff((.1, .13, .07), 0, .95), .8, (.030, .042, .022), (.085, .105, .052), .5); tre = aarer(tekstur(s.stoff((.3, .2, .12), 0, .8), 3, (.16, .11, .070), (.29, .21, .14), .1), vri=.4); traad = s.stoff((.86, .70, .50), .6, .4, .035); mork = s.stoff((.055, .05, .045), 0, .9); vegg = tekstur(s.stoff((.3, .26, .2), 0, .8), 2, (.15, .125, .095), (.24, .20, .15), .1); lys = s.lys_stoff((1, .70, .34), 5)
    s.boks((900, 900, .2), (0, 0, -.1), gress, 0); RA, ST = 9, 26; H_ = 2.7
    for i in range(RA):   # radene går mot øst. Trådene henger mellom stolpene, og dipolene er korte stykker på tvers
        y = 3.2 + 4.2 * i
        for j in range(ST):
            x = -48 + 4.0 * j; h = H_ + g.uniform(-.05, .05); s.boks((.075, .075, h), (x, y, h / 2), tre, .004).rotation_euler = (g.uniform(-.012, .012), g.uniform(-.012, .012), g.uniform(-.1, .1)); s.ror([(x, y - 1.05, h - .10), (x, y + 1.05, h - .10)], .022, tre)
            if j < ST - 1:
                for w in (-1, 0, 1): s.ror([(x + 4.0 * t, y + w * .95, h - .06 - .16 * (1 - (2 * t - 1) ** 2)) for t in np.linspace(0, 1, 9)], .011, traad)
                [s.ror([(x + d, y - .95, h - .06 - .16 * (1 - (d / 2 - 1) ** 2)), (x + d, y + .95, h - .06 - .16 * (1 - (d / 2 - 1) ** 2))], .010, traad) for d in (1.33, 2.66)]
    for j in range(ST): x = -48 + 4.0 * j; [s.ror([(x, 3.2 + 4.2 * i, H_ - .1), (x, 3.2 + 4.2 * (i + 1), H_ - .35)], .006, traad) for i in range(RA - 1) if j % 3 == 0]
    # Hytta med skriverne
    q = bpy.data.objects.new("hytte", None); s.S.collection.objects.link(q); q.location = (-6.4, 1.2, 0); q.rotation_euler = (0, 0, rad(16)); s.boks((4.6, 2.5, 2.35), (0, 0, 1.17), vegg, .02, q); [s.boks((4.62, .015, .012), (0, -1.255, z), mork, 0, q) for z in np.arange(.2, 2.3, .19)]; s.boks((5.0, 2.95, .10), (0, 0, 2.42), mork, .01, q).rotation_euler = (rad(4), 0, 0)
    s.boks((1.25, .03, .80), (.75, -1.262, 1.42), lys, 0, q); [s.boks((.05, .05, .86), (.75 + w * .65, -1.27, 1.42), tre, .004, q) for w in (-1, 0, 1)]; [s.boks((1.36, .05, .05), (.75, -1.27, z), tre, .004, q) for z in (1.0, 1.84)]; s.boks((.85, .04, 1.95), (-1.15, -1.265, 1.0), tre, .01, q); s.kule(.035, (-.82, -1.30, 1.0), traad, 16, q); s.merker["hytte"] = tuple(__import__("mathutils").Matrix.Rotation(rad(16), 3, "Z") @ Vector((.75, -1.3, 1.42)) + Vector((-6.4, 1.2, 0)))
    s.lampe((-5.0, -1.4, 1.45), (-3.6, -6.5, 0), 70, .9, (1, .66, .32)).visible_camera = False
    [s.ror(boyd([(-5.0 + .1 * i, 2.4, 1.9), (-4.6 + .1 * i, 3.0, 2.5), (-4 + .1 * i, 3.2, 2.6)], .2), .012, mork) for i in range(3)]
    for i in range(22): s.kule(1, (0, 0, 0), s.stoff((.010, .014, .012), 0, 1), 16).matrix_world = __import__("mathutils").Matrix.Translation((-230 + 22 * i, 190 + g.uniform(-12, 12), 0)) @ __import__("mathutils").Matrix.Diagonal((g.uniform(11, 21), 6, g.uniform(3, 8), 1))
    [s.ror([(x, y, 0), (x + g.uniform(-.05, .05), y + g.uniform(-.04, .04), g.uniform(.08, .30))], .005, gress) for x, y in zip(g.uniform(-9, 9, 2600), g.uniform(-6.2, 5, 2600))]
    s.stjerner(2400, 3000, 19, .62); s.lampe((-30, -30, 40), (0, 10, 0), 1.15, .2, (.55, .68, 1), sol=True); s.lampe((8, -10, 6), (0, 6, 1.6), 900, 6, (.52, .66, 1)).visible_camera = False
    s.se((.9, -8.6, 1.62), (-.7, 6, 2.75), 23); s.ta(f"{ut}/radiofelt")

# ---------- 1938: en tur i snøen ved Kungälv, og bordet i Berlin ----------
def gran(s, x, y, h, g, naal, sno, stamme):
    """Et grantre med snø på greinene."""
    s.ror([(x, y, 0), (x, y, h * .95)], h * .016, stamme, radier=[1, .25]); lag = int(9 + h)
    for i in range(lag):
        t = i / lag; z = h * (.10 + .86 * t); r = h * .235 * (1 - t) ** .85 + .05; n = 15; v0 = g.uniform(0, 6)
        for m, dz, f in ((naal, 0, 1), (sno, h * .010, .93)):
            p = [(x, y, z + h * .075 + dz)]; ft = []
            for k in range(2 * n): v = v0 + pi * k / n; q = r * f * (1 if k % 2 == 0 else .66) * (1 + .12 * math.sin(k * 2.4 + i)); p.append((x + q * math.cos(v), y + q * math.sin(v), z - q * .30 + dz))
            for k in range(2 * n): ft.append((0, 1 + k, 1 + (k + 1) % (2 * n)))
            s.flate(p, ft, m)
def kungalv():
    s = sc(170, (.3, .36, .45)); g = np.random.default_rng(38); gradering(s, (.78, .60, .44), (.20, .30, .48), ((.08, (.66, .60, .56)), (.25, (.40, .48, .60))), .75); N = __import__("mathutils").noise
    sno = s.stoff((.84, .87, .92), 0, .75); b = sno.node_tree.nodes["Principled BSDF"].inputs; b["Subsurface Weight"].default_value = .12; naal = tekstur(s.stoff((.04, .07, .05), 0, .9), 6, (.012, .026, .017), (.035, .062, .038), .3); bark = tekstur(s.stoff((.12, .08, .05), 0, .95), 6, (.050, .034, .024), (.135, .092, .062), .8); ved_ = tekstur(s.stoff((.5, .36, .2), 0, .8), 6, (.34, .23, .13), (.52, .38, .22), .1)
    hoy = lambda x, y: .34 * N.noise(Vector((x * .16, y * .16, 0))) + .07 * N.noise(Vector((x * .9, y * .9, 3))) + max(0, abs(x - vei(y)) - 1.5) * .10 * min(1, max(0, (abs(x - vei(y)) - 1.5))) * .35
    vei = lambda y: 1.0 * math.sin(y * .16) + .12 * y * .3
    NX, NY = 170, 230; X = np.linspace(-26, 26, NX); Y = np.linspace(-7, 62, NY); p = []
    skaret = lambda x, y: sum(-.055 * math.exp(-((x - vei(y) - d) / .055) ** 2) for d in (-.42, -.14))   # sporene etter skiene
    for y in Y: p += [(float(x), float(y), hoy(x, y)) for x in X]
    s.flate(p, [(j * NX + i, j * NX + i + 1, (j + 1) * NX + i + 1, (j + 1) * NX + i) for j in range(NY - 1) for i in range(NX - 1)], sno, True)
    # Finere snø der sporene går: to skispor og fotspor ved siden av
    U = np.linspace(-1.25, 1.35, 150); V = np.linspace(-6.4, 18, 760); fot = [(-6.2 + .36 * i, .52 + (.13 if i % 2 else -.13)) for i in range(68)]; p = []
    for y in V:
        n_ = [f for f in fot if abs(f[0] - y) < .3]
        for u in U: x = vei(y) + u; kant = min(1, (1.25 - abs(u - .05)) / .25); p.append((x, float(y), hoy(x, y) + .035 * kant + skaret(x, y) - sum(.075 * math.exp(-(((y - a) / .125) ** 4 + ((u - c) / .052) ** 4)) for a, c in n_) - (0 if kant > 0 else .02)))
    n = len(U); s.flate(p, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(V) - 1) for i in range(n - 1)], sno, True)
    for i in range(125):
        y = g.uniform(3.5, 60) if i > 14 else 4 + 2.6 * i; w = 1 if g.random() < .5 else -1; x = vei(y) + w * (g.uniform(2.6, 5.0) if i <= 14 else g.uniform(3.2, 24))
        if y > 14 or abs(x - vei(y)) > 2.4: gran(s, x, y, g.uniform(3.4, 8.8), g, naal, sno, bark)
    # Stokken ved stien, med snø og et sted som er børstet rent
    o = bpy.data.objects.new("stokk", None); s.S.collection.objects.link(o); z0 = hoy(-2.0, .9); o.location = (-2.05, .95, z0 + .20); o.rotation_euler = (0, rad(1), rad(24)); [setattr(v, "co", Vector((v.co.x, v.co.y * (1 + .05 * N.noise(Vector((v.co.x, 0, 0)) * 3)), v.co.z * (1 + .05 * N.noise(Vector((v.co.x, 0, 0)) * 3))))) for v in kant_(s.dreid([(0, -1.35), *[(.205, -1.35 + 2.7 * i / 40) for i in range(41)], (0, 1.35)], bark, 56, (0, 0, 0), o, akse="x"), 50).data.vertices]; [s.dreid([(0, w * 1.351), (.20, w * 1.351)], ved_, 40, (0, 0, 0), o, akse="x") for w in (-1, 1)]; [s.ror([(w * 1.353, r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, 6.28, 28)], .0022, bark, True, forelder=o) for w in (-1, 1) for r in (.05, .09, .13, .165)]
    for a, b_ in ((-1.32, -.62), (.52, 1.33)): l_ = b_ - a; q = s.kule(1, ((a + b_) / 2, 0, .13), sno, 40, o); q.scale = (l_ / 2 * 1.04, .205, .165)
    papir = s.stoff((.80, .77, .68), 0, .8); fjol(s, (.21, .148, .002), (-.05, 0, .212), papir, 0, o, (0, 0, .3)); [fjol(s, (.12 - .02 * (i % 3), .002, .001), (-.05 - .018 * i * .3, .04 - .018 * i, .2135), s.svart, 0, o, (0, 0, .3)) for i in range(5)]; s.ror([(.10, -.05, .213), (.20, .03, .216)], .004, s.stoff((.5, .32, .08), 0, .4), forelder=o); s.merker["papir"] = (-2.05, .95, z0 + .44)
    s.lampe((-40, 60, 17), (0, 0, 0), 3.4, .02, (1, .80, .58), sol=True); s.lampe((6, -10, 9), (0, 4, .5), 420, 8, (.66, .78, 1)).visible_camera = False
    s.se((.55, -4.6, 1.72), (-.35, 7, 1.62), 25); s.ta(f"{ut}/kungalv")
def hahnbord(del_):
    """Tre porselensskåler med barium- og radiumsalt sett ovenfra, og telleren for seg."""
    s = sc(170, (.02, .022, .028)); r = s.S.render; r.resolution_x, r.resolution_y = (750, 450) if SNAR else (1500, 900)
    tre = aarer(tekstur(s.stoff((.3, .19, .1), 0, .55), 3, (.185, .110, .055), (.30, .19, .10), .06), vri=.4); pors = s.stoff((.80, .80, .77), 0, .16); salt = s.stoff((.86, .87, .88), 0, .55); bly = tekstur(s.stoff((.3, .3, .32), .6, .55), 9, (.17, .175, .19), (.28, .29, .31), .08); messing = s.stoff((.80, .54, .20), 1, .26); jern = s.stoff((.13, .13, .14), .9, .4); papir = s.stoff((.80, .74, .60), 0, .7); alu = s.stoff((.62, .64, .66), 1, .34)
    XS = (-.17, 0, .17)
    if del_ == "hahnbord":
        g = np.random.default_rng(56); [s.boks((1.6, .148, .04), (0, -.45 + .15 * i, -.02), tre, .002) for i in range(7)]
        for i, x in enumerate(XS):
            kant_(s.dreid([(0, .004), (.030, .004), (.034, 0), (.037, .004), (.062, .030), (.066, .031), (.066, .034), (.060, .034), (.034, .010), (0, .009)], pors, 96, (x, 0, 0)), 60); hel = s.dreid([(0, .021), (.030, .020), (.046, .0165), (0, .014)], salt, 64, (x, 0, 0))
            for _ in range(420): a, q = g.uniform(0, 6.283), .046 * math.sqrt(g.random()); c = g.uniform(.0014, .0036); o = s.boks((c, c * g.uniform(.8, 1.5), c), (x + q * math.cos(a), q * math.sin(a), .0212 - .005 * (q / .046) ** 2), salt, 0); o.rotation_euler = tuple(g.uniform(0, 3, 3))
            fjol(s, (.050, .032, .0012), (x, -.098, .0008), papir, .0004, vri=(0, 0, g.uniform(-.06, .06))); s.merker[f"s{i + 1}"] = (x, 0, .02); s.merker[f"l{i + 1}"] = (x, -.098, .002)
        s.merker["kant"] = (XS[1] + .066, 0, .033)
        # Forsterkeren og tellerørets ledning i bakkant, og noen begerglass
        s.boks((.20, .10, .09), (.29, .205, .045), s.stoff((.05, .045, .04), .1, .45), .006); [kant_(s.dreid([(0, 0), (.013, 0), (.012, .012), (0, .012)], s.svart, 32, (.24 + .05 * i, .150, .062))).__setattr__("rotation_euler", (pi / 2, 0, 0)) for i in range(3)]; glass = s.stoff((.85, .95, 1), 0, .03, alfa=.22)
        for x, y, q, h in ((-.33, .19, .038, .10), (-.24, .215, .028, .075)): kant_(s.dreid([(0, .002), (q, .002), (q, h), (q + .003, h + .002), (q - .002, h), (q - .002, .004), (0, .004)], glass, 64, (x, y, 0)), 60); s.dreid([(0, .005), (q - .003, .005), (q - .003, h * .5), (0, h * .5)], s.stoff((.75, .86, .92), 0, .02, alfa=.28), 48, (x, y, 0))
    else:
        r.film_transparent = True; r.image_settings.color_mode = "RGBA"; z = .095
        kant_(s.dreid([(0, 0), (.0235, 0), (.0235, .115), (.018, .122), (.006, .124), (.006, .140), (0, .140)], alu, 72, (0, 0, z))); [s.dreid([(.0236, a), (.0262, a + .001), (.0262, a + .006), (.0236, a + .007)], messing, 72, (0, 0, z)) for a in (0, .108)]; s.boks((.022, .30, .014), (0, .165, z + .06), jern, .003); s.ror(boyd([(0, 0, z + .14), (0, .03, z + .17), (0, .30, z + .05)], .03), .0035, s.svart); s.merker["t"] = (0, 0, z)
    s.lampe((-.7, .5, 1.1), (0, 0, 0), 15, .5, (1, .90, .76)).visible_camera = False; s.lampe((.9, -.5, 1.0), (0, 0, 0), 5, .7, (.66, .80, 1)).visible_camera = False; s.lampe((0, .9, .7), (0, 0, 0), 4, .5).visible_camera = False
    s.se((0, -1.02, 1.32), (0, .035, .0), 92); s.ta(f"{ut}/{del_}")

# ---------- 1903: Birkelands terrella. Kula på 8,2 cm i en glasskasse med messing. Rommet er funnet på ----------
def birkeland(del_):
    s = sc(200, (.006, .008, .014)); g = np.random.default_rng(3); r = s.S.render
    messing = s.stoff((.80, .54, .20), 1, .26); mmess = tekstur(s.stoff((.5, .33, .12), 1, .42), 9, (.36, .235, .085), (.58, .39, .15), .05); jern = s.stoff((.11, .11, .12), .9, .4); glass = s.stoff((.80, .92, .95), 0, .02, alfa=.10); gkant = s.stoff((.30, .55, .50), 0, .1, alfa=.55); belegg = tekstur(s.stoff((.7, .72, .6), 0, .75), 22, (.52, .55, .45), (.68, .70, .58), .05); alu = s.stoff((.66, .68, .72), 1, .22)
    if del_ == "terrella":   # én enhet er 1 cm. Kula sett rett mot den magnetiske sørpolen
        r.resolution_x, r.resolution_y = (750, 600) if SNAR else (1500, 1200); R = 4.1; bak = tekstur(s.stoff((.05, .055, .07), 0, .9), .12, (.020, .024, .036), (.050, .058, .085), .1); s.boks((90, .5, 70), (0, 16, 0), bak, 0)
        s.kule(R, (0, 0, 0), belegg, 160); s.dreid([(R + .004, -.05), (R + .03, -.04), (R + .03, .04), (R + .004, .05)], messing, 160).rotation_euler = (0, 0, 0) if False else (pi / 2, 0, 0)
        s.ror([(0, 0, R - .05), (0, 0, 13)], .34, messing); kant_(s.dreid([(.34, 0), (.95, .02), (.95, .22), (.55, .45), (.34, .5)], mmess, 72, (0, 0, R - .12))); [s.ror(boyd([(w * .5, 0, R + .1), (w * .75, 0, R + .9), (w * .62, 0, 13)], .3), .07, s.stoff((.24, .07, .04), 0, .5)) for w in (-1, 1)]
        KX = -8.6; kant_(s.dreid([(0, 0), (2.5, 0), (2.62, .10), (2.62, .28), (2.5, .36), (0, .36)], alu, 96, (KX, 0, 0), akse="x")); s.ror([(KX, 0, 0), (KX - 6, 0, 0)], .20, messing); s.merker["kat"] = (KX + .36, 0, 0); s.merker["kt"] = (KX + .36, 0, 2.5)
        s.boks((60, .25, .8), (0, 8, 7.6), mmess, .06)
        s.boks((60, 16, .6), (0, 0, -7.4), mmess, .05)
        s.lampe((-14, -13, 15), (0, 6, 0), 1700, 6, (.62, .74, 1)).visible_camera = False; s.lampe((15, -12, 4), (0, 0, 0), 260, 5, (1, .76, .50)).visible_camera = False; s.lampe((-10.4, 0, 0), (0, 0, 0), 90, 4.6, (.60, .52, 1)).visible_camera = False
        s.merker["c"] = (0, 0, 0); s.merker["r"] = (R, 0, 0); s.se((0, -95, 0), (-.6, 0, .35), 208); s.ta(f"{ut}/terrella"); return
    puss = tekstur(s.stoff((.2, .22, .2), 0, .95), 1.4, (.060, .070, .090), (.105, .120, .150), .2); tre = aarer(tekstur(s.stoff((.2, .1, .05), 0, .46), 3, (.10, .048, .022), (.21, .11, .053), .06), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .5), 4, (.045, .023, .013), (.11, .056, .029), .12); papir = s.stoff((.80, .74, .60), 0, .7)
    BY = 1.45; s.boks((9, .1, 3.6), (0, BY + .05, 1.8), puss, 0); s.boks((9, .04, 1.0), (0, BY - .01, .5), mork, .01); [s.boks((.05, .05, .96), (-4 + .5 * i, BY - .03, .5), mork, .008) for i in range(17)]; s.boks((9, .07, .06), (0, BY - .03, 1.02), mork, .01); s.boks((9, 7, .1), (0, -1.8, -.05), mork, 0)
    TZ = .82; [s.boks((2.7, .30, .05), (0, .1 + .302 * i, TZ - .025), tre, .004) for i in (-1, 0, 1)]; [s.boks((.10, .10, TZ - .05), (i * 1.22, .1 + j * .36, (TZ - .05) / 2), mork, .01) for i in (-1, 1) for j in (-1, 1)]; [s.boks((2.5, .03, .14), (0, .1 + j * .40, TZ - .12), mork, .008) for j in (-1, 1)]
    # Glasskassa: 55 x 36 x 36 cm med plater på 2 cm, og kula i midten
    L, D, Z0 = .55, .36, TZ + .07; CX, CY = -.02, .08; CZ = Z0 + .19; s.boks((L + .12, D + .10, .035), (CX, CY, Z0 - .018), mmess, .006); s.boks((L + .12, D + .10, .035), (CX, CY, Z0 + .378), mmess, .006); [s.boks((L, .018, .36), (CX, CY + w * D / 2, Z0 + .18), glass, 0) for w in (-1, 1)]; [s.boks((.018, D, .36), (CX + w * L / 2, CY, Z0 + .18), glass, 0) for w in (-1, 1)]; [s.boks((.022, .022, .36), (CX + w * L / 2, CY + q * D / 2, Z0 + .18), mmess, .002) for w in (-1, 1) for q in (-1, 1)]
    for i in range(7): [kant_(s.dreid([(0, 0), (.009, 0), (.009, .008), (0, .008)], jern, 6, (CX - .27 + .09 * i, CY + w * .205, Z0 + .395))) for w in (-1, 1)]
    [s.boks((.05, .05, .055), (CX + w * .27, CY + q * .17, TZ + .027), mork, .004) for w in (-1, 1) for q in (-1, 1)]
    R = .041; s.kule(R, (CX + .05, CY, CZ), belegg, 72); s.ror([(CX + .05, CY, CZ + R), (CX + .05, CY, Z0 + .46)], .0035, messing); s.dreid([(0, 0), (.03, 0), (.03, .02), (.012, .03), (.012, .08), (0, .08)], mmess, 48, (CX + .05, CY, Z0 + .395)); s.merker["kula"] = (CX + .05, CY, CZ)
    kant_(s.dreid([(0, 0), (.036, 0), (.036, .005), (0, .005)], alu, 64, (CX - .20, CY, CZ), akse="x")); s.ror([(CX - .20, CY, CZ), (CX - .36, CY, CZ)], .004, messing); s.dreid([(0, 0), (.02, 0), (.02, .03), (.010, .05), (0, .05)], mmess, 40, (CX - .335, CY, CZ), akse="x")
    [s.dreid([(0, 0), (.036, 0), (.037 + .0016 * i, .02), (.030 + .0030 * i, .05 + .011 * i), (.012 + .0022 * i, .09 + .012 * i), (0, .10 + .012 * i)], s.lys_stoff((.42, .34, 1), .55, .055), 48, (CX - .194, CY, CZ), akse="x") for i in range(12)]
    gr = s.lys_stoff((.42, 1, .62), 3.4)   # lyset i to ringer på kula, her vist rett over og under
    for w in (-1, 1): z = w * R * math.cos(rad(34)); q = R * math.sin(rad(34)) + .0004; s.ror([(CX + .05 + q * math.cos(a), CY + q * math.sin(a), CZ + z) for a in np.linspace(0, 2 * pi, 60)], .0022, gr, True)
    s.lampe((CX - .05, CY - .02, CZ), (CX, CY - 1, CZ - .2), .9, .10, (.55, .52, 1)).visible_camera = False
    rk = s.stoff((.24, .07, .04), 0, .5); s.ror(boyd([(CX - .36, CY, CZ), (CX - .50, CY + .02, CZ), (CX - .62, CY + .06, TZ + .02), (CX - .86, CY + .10, TZ + .10)], .06), .006, rk); [s.ror(boyd([(CX + .05 + w * .012, CY, Z0 + .47), (CX + .05 + w * .05, CY, Z0 + .56), (CX + .50 + w * .03, CY + .16, Z0 + .52), (CX + .64 + w * .03, CY + .18, TZ + .02), (CX + .86, CY + .2, TZ + .06 + .02 * w)], .06), .004, rk) for w in (-1, 1)]
    # Induktoren til venstre, bryterbrettet til høyre, og den mekaniske pumpa bak
    ix, iy = -.88, .16; s.boks((.44, .24, .05), (ix, iy, TZ + .025), mork, .006); s.dreid([(0, -.17), (.075, -.17), (.075, .17), (0, .17)], s.stoff((.02, .018, .02), 0, .28), 64, (ix, iy, TZ + .15), akse="x"); [s.dreid([(0, w * .17), (.095, w * .17), (.095, w * .185), (0, w * .185)], s.svart, 64, (ix, iy, TZ + .15), akse="x") for w in (-1, 1)]; [(s.ror([(ix + w * .12, iy, TZ + .22), (ix + w * .12, iy, TZ + .29)], .007, messing), s.kule(.014, (ix + w * .12, iy, TZ + .30), messing, 24)) for w in (-1, 1)]
    bx, by = .98, .22; o = s.boks((.40, .03, .34), (bx, by, TZ + .20), s.stoff((.50, .50, .48), 0, .3), .004); [kant_(s.dreid([(0, 0), (.062, 0), (.062, .02), (.056, .024), (.056, .012), (0, .012)], messing, 64, (bx + w * .09, by - .018, TZ + .27))).__setattr__("rotation_euler", (pi / 2, 0, 0)) for w in (-1, 1)]; [s.dreid([(0, 0), (.055, 0)], papir, 48, (bx + w * .09, by - .034, TZ + .27)).__setattr__("rotation_euler", (pi / 2, 0, 0)) for w in (-1, 1)]; [s.ror([(bx + w * .09, by - .037, TZ + .245), (bx + w * .09 + .02 * w, by - .037, TZ + .31)], .0016, s.svart) for w in (-1, 1)]
    [s.ror([(bx - .10 + .10 * i, by - .02, TZ + .12), (bx - .10 + .10 * i, by - .075, TZ + .15)], .006, messing) for i in range(3)]; s.boks((.44, .16, .03), (bx, by, TZ + .015), mork, .004)
    fjol(s, (.30, .21, .006), (.55, -.20, TZ + .006), papir, .001, vri=(0, 0, .18)); [fjol(s, (.20 - .03 * (i % 3), .0016, .0008), (.55 - .003 * i, -.13 - .02 * i, TZ + .0098), s.svart, 0, vri=(0, 0, .18)) for i in range(7)]; s.ror([(.66, -.26, TZ + .012), (.76, -.16, TZ + .014)], .004, s.stoff((.45, .09, .05), 0, .4))
    # Vindu med natt og nordlys
    VX, VZ = .62, 2.02; s.boks((1.25, .06, 1.35), (VX, BY - .02, VZ), mork, .01); s.boks((1.10, .02, 1.20), (VX, BY - .055, VZ), s.lys_stoff((.012, .022, .050), 1), 0)
    for k, (a, f, st) in enumerate(((-.30, 1.0, 1.0), (.05, .8, .8), (.42, 1.1, .6))):   # slør av tynne striper som er sterkest nederst
        for i in range(210):
            x = VX - .54 + 1.08 * i / 209; z = VZ - .10 + .28 * a + .10 * math.sin(i * .034 + k * 2.1) + .04 * math.sin(i * .09 + k); st_ = st * (.62 + .22 * math.sin(i * .11 + 2 * k) + .16 * math.sin(i * .47 + k)); h = .30 * f * (.75 + .25 * math.sin(i * .07 + k))
            for q in range(5): b_ = h * (.16 + .21 * q + .05 * math.sin(i * .83 + q)); z1 = min(VZ + .60, z + b_); s.boks((.0075, .002, z1 - z), (x, BY - .068 - .003 * k - .0004 * q, (z + z1) / 2), s.aur[q] if hasattr(s, "aur") else s.__dict__.setdefault("aur", [s.lys_stoff((.08, 1, .34), .42 - .07 * _, .10) for _ in range(5)])[q], 0) if z1 > z and st_ > .16 * q else 0
    [s.boks((.035, .03, 1.2), (VX + w * .275, BY - .08, VZ), tre, .004) for w in (-1, 0, 1)]; [s.boks((1.10, .03, .035), (VX, BY - .08, VZ + z), tre, .004) for z in (-.2, .25)]
    s.lampe((-2.5, -2.3, 3.0), (-.1, .1, .9), 60, 1.4, (.46, .60, 1)).visible_camera = False; s.lampe((1.9, -2.4, 2.5), (.2, .1, .9), 44, 1.6, (1, .74, .46)).visible_camera = False; s.lampe((-.3, .5, 2.8), (0, 0, .9), 9, .6, (.8, .88, 1)).visible_camera = False
    s.se((.10, -1.86, 1.52), (.60, .30, 1.24), 27); s.ta(f"{ut}/kristiania")

for n, f in (("maskin", m_), ("hage", hage), ("spak", spak), ("verksted", lambda: verksted(1, "verksted", True)), ("renne1", lambda: verksted(1, "renne1")), ("renne2", lambda: verksted(2, "renne2")), *((q, lambda q=q: lab(q)) for q in ("lab", "spole", "ring")), *((q, lambda q=q: kjeller(q)) for q in ("kjeller", "joule", "kar", "hjul", "lodd13", "lodd5")), *((q, lambda q=q: gull(q)) for q in ("manchester", "boks", "mikro")), *((q, lambda q=q: young(q)) for q in ("youngrom", "youngbord", "skjerm", "sperre")), ("sobral", sobral), ("ligo", ligo), ("hitachi", hitachi), *((q, lambda q=q: newton(q)) for q in ("newton", "eplehage", "eple1", "maane")), ("patent", patent), ("radiofelt", radiofelt), ("kungalv", kungalv), *((q, lambda q=q: hahnbord(q)) for q in ("hahnbord", "teller")), *((q, lambda q=q: birkeland(q)) for q in ("kristiania", "terrella"))):
    if not hva or n in hva: f(); print("FERDIG", n)
