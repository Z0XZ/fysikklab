"""Bildene til «Det låste laboratoriet» (spill/det-laaste-laboratoriet): rommet, det som åpner seg, og nærbildene. bygg/laas.py gjør dem om til WebP i film/laas/.
3D-rommet lages av det samme rommet i laas3d.py.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas.py -- UTMAPPE [rom,bak,aapent,frakk,hylle,skuff,bronn,bane,vogn,skap,heis,kasse,motiv]

Alt lages fra det samme rommet, så lys og plassering stemmer. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import ast, os, sys
from mathutils import Matrix
sys.dont_write_bytecode = True; BL = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [BL, os.path.dirname(BL)]; __file__ = BL + "/tidsmaskin.py"
_t = open(__file__).read(); exec(_t.split("# ---------- Førerplassen")[0])
for _n in ast.parse(_t).body:
    if isinstance(_n, ast.FunctionDef) and _n.name in ("fjol", "murstein", "aarer"): exec(ast.get_source_segment(_t, _n))
D3 = lambda o, v: setattr(o, "rotation_euler", tuple(rad(q) for q in v)) or o

G = {}
class gruppe:
    """with gruppe(navn): alt som lages inni, kan skjules og vises samlet."""
    def __init__(s, n): s.n = n
    def __enter__(s): s.f = set(bpy.data.objects)
    def __exit__(s, *a): G.setdefault(s.n, []).extend(o for o in bpy.data.objects if o not in s.f)

def kontoret():
    s = sc(200, (.010, .012, .018)); s.S.view_settings.exposure = .3; g = np.random.default_rng(4); BY = 1.7
    eik = aarer(tekstur(s.stoff((.2, .1, .05), 0, .42), 3, (.150, .072, .030), (.30, .16, .072), .08), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .45), 4, (.055, .028, .014), (.125, .066, .033), .1); gulv = aarer(tekstur(s.stoff((.1, .06, .04), 0, .5), 2.2, (.060, .034, .020), (.140, .082, .046), .12), .7, 9, .8)
    messing = s.stoff((.80, .54, .20), 1, .26); papir = s.stoff((.86, .80, .66), 0, .8); gull = s.stoff((.95, .72, .30), .6, .35, .10, (1, .72, .3)); blekk = s.stoff((.03, .03, .05), 0, .5); mur = murstein(s, .52, .24, (.22, .20, .185), (.36, .325, .29), (.10, .092, .085)); puss = tekstur(s.stoff((.3, .3, .25), 0, .92), 1.4, (.205, .225, .200), (.285, .300, .262), .12); jern = tekstur(s.stoff((.06, .06, .065), .7, .45), 6, (.040, .040, .045), (.085, .082, .080), .06)
    gronn = tekstur(s.stoff((.03, .10, .07), .3, .38), 5, (.022, .075, .055), (.036, .108, .080), .04); tau = s.stoff((.42, .30, .16), 0, .9); rod = s.stoff((.50, .05, .03), 0, .4); hvit = s.stoff((.80, .79, .74), 0, .5); graa = s.stoff((.42, .38, .32), 0, .7); staalkule = s.stoff((.42, .44, .48), .95, .22)
    # Rommet: pusset vegg over steinmur, plankegulv, bjelker
    s.boks((9, .2, 1.05), (0, BY + .08, .52), mur, 0); s.boks((9, .2, 2.1), (0, BY + .12, 2.05), puss, 0); s.boks((9, .05, .06), (0, BY - .01, 1.07), mork, .01)
    for w in (-1, 1): s.boks((.2, 8, 3.2), (w * 4.15, -1.8, 1.6), puss, 0); s.boks((.05, 8, .06), (w * 4.04, -1.8, 1.07), mork, .01)
    for i in range(42): s.boks((.196, 8, .05), (-4.1 + .2 * i, -1.9, -.025), gulv, .006)
    s.boks((9, 8, .1), (0, -1.8, 3.12), mork, 0); [s.boks((.20, 8, .24), (x, -1.8, 2.96), mork, .02) for x in (-3.0, -1.0, 1.0, 3.0)]

    # 1 Brønnen med elektromagnet og klokke
    bx, by = -2.50, -.12; st = [tekstur(s.stoff(f, 0, .9), 6, tuple(q * .7 for q in f), f, .3) for f in ((.30, .285, .26), (.36, .33, .29), (.25, .245, .24))]
    for r in range(3):
        for i in range(14): a = 2 * pi * (i + .5 * (r % 2)) / 14; o = s.boks((.245, .20, .165), (bx + .60 * math.cos(a), by + .60 * math.sin(a), .085 + .17 * r), st[int(g.integers(3))], .03); o.rotation_euler = (0, 0, a + pi / 2)
    s.dreid([(0, .30), (.52, .30)], s.lys_stoff((.002, .003, .006), 1), 64, (bx, by, 0)); s.dreid([(.52, 0), (.52, .5)], s.svart, 64, (bx, by, 0))
    for w in (-1, 1): s.boks((.09, .09, 1.55), (bx + w * .66, by, .78), eik, .01)
    s.boks((1.56, .10, .11), (bx, by, 1.58), eik, .012); kant_(s.dreid([(0, 0), (.075, 0), (.075, .20), (0, .20)], s.kobber, 48, (bx, by, 1.28))); [s.dreid([(0, 0), (.095, 0), (.095, .018), (0, .018)], jern, 48, (bx, by, z)) for z in (1.27, 1.47)]; s.ror([(bx, by, 1.24), (bx, by, 1.54)], .022, jern);
    with gruppe("kule"): s.kule(.060, (bx, by, 1.180), staalkule, 40)
    kx, ky = -1.50, -.52; s.boks((.42, .36, .04), (kx, ky, .56), eik, .01); [s.boks((.04, .04, .54), (kx + i * .16, ky + j * .13, .27), eik, .006) for i in (-1, 1) for j in (-1, 1)]
    s.boks((.36, .22, .24), (kx, ky, .70), mork, .012); s.boks((.27, .012, .125), (kx, ky - .11, .725), messing, .006); s.boks((.24, .010, .095), (kx, ky - .116, .725), s.lys_stoff((.010, .007, .004), 1), 0); s.kule(.014, (kx + .10, ky - .115, .625), rod, 24); s.kule(.014, (kx - .10, ky - .115, .625), messing, 24); s.ror(boyd([(bx + .02, by, 1.52), (bx + .5, by - .02, 1.50), (bx + .72, by - .10, 1.2), (kx - .12, ky + .02, 1.0), (kx - .06, ky, .81)], .12), .007, s.svart); s.kule(.018, (kx + .11, ky - .02, .83), rod, 24)

    # 2 Bokhylla
    hx = -3.05; [s.boks((1.55, .34, .04), (hx, BY - .20, z), eik, .006) for z in (.08, .52, .96, 1.40, 1.84, 2.22)]; [s.boks((.045, .35, 2.2), (hx + w * .78, BY - .20, 1.12), eik, .006) for w in (-1, 1)]; fb = [tekstur(s.stoff(f, 0, .6), 14, tuple(q * .7 for q in f), f, .08) for f in ((.36, .10, .06), (.10, .16, .26), (.12, .22, .12), (.40, .27, .11), (.24, .12, .20), (.20, .17, .13))]
    for z in (.10, .54, .98, 1.42, 1.86):
        x = hx - .73
        if z == 1.42: continue
        while x < hx + .66:
            if g.random() < .10: x += .10; continue
            w = g.uniform(.030, .070); h = g.uniform(.22, .31); m = fb[int(g.integers(6))]; s.boks((w, .20, h), (x + w / 2, BY - .22, z + h / 2 + .012), m, .006)
            for q in (.22, .80): s.boks((w * .96, .002, .006), (x + w / 2, BY - .322, z + h * q), messing, 0)
            x += w + .003

    BOK = (("Formler", None, 5, .050, .24), ("Stukeley", "Minner om Newton", 1, .085, .27), ("Galilei", "1638", 0, .105, .30), ("Newton", "1687", 3, .115, .31), ("Viviani", "Galileis liv", 2, .085, .27), ("Halley", "Brev og regnskap", 4, .080, .26), ("Kikkerten", "Fra 1608", 1, .090, .28), ("Rettssaken", "Roma 1633", 0, .095, .29)); x = hx - .56; s.bok = {}
    for i, (n1, n2, m, w, h) in enumerate(BOK):
        w *= 1.22; z = 1.42; X_ = x + w / 2; s.boks((w, .22, h), (X_, BY - .22, z + h / 2 + .012), fb[m], .010); [s.boks((w * .97, .003, .005), (X_, BY - .332, z + h * q), messing, 0) for q in (.08, .92)]; s.bok[i] = (x, z, w, h)
        o = tall(s, n1, .046 if n2 else .034, gull); o.rotation_euler = (rad(90), rad(-90), 0); o.location = (X_ + (.002 if n2 else .012), BY - .3325, z + .012 + h / 2)
        if n2: o = tall(s, n2, .021, gull); o.rotation_euler = (rad(90), rad(-90), 0); o.location = (X_ + .030, BY - .3325, z + .012 + h / 2)
        x += w + .006
    s.boks((.03, .16, .20), (x + .05, BY - .22, 1.53), jern, .004); fjol(s, (.010, .15, .22), (hx - .635, BY - .25, 1.545), papir, .001, vri=(0, rad(-9), 0))
    with gruppe("lapp2"): s.boks((.05, .003, .10), (s.bok[2][0] + s.bok[2][2] + .002, BY - .30, 1.42 + .325), papir, 0)

    # Bakveggen er 5,6 m bak: alt som lages mellom snu() og snudd(), dreies en halv omdreining over dit
    YM = -1.95; [s.boks(st_, (0, 2 * YM - BY - .08 - k, z), m_, 0) for st_, k, z, m_ in (((9, .2, 1.05), 0, .52, mur), ((9, .2, 2.1), .04, 2.05, puss))]; s.boks((9, .05, .06), (0, 2 * YM - BY + .01, 1.07), mork, .01)
    snudd_ = lambda f: (bpy.context.view_layer.update(), [setattr(o, "matrix_world", Matrix.Translation((0, 2 * YM, 0)) @ Matrix.Rotation(pi, 4, "Z") @ o.matrix_world) for o in bpy.data.objects if o not in f and not o.parent])
    # 3 Frakken på knagg
    fx = -1.90; for_ = set(bpy.data.objects); s.boks((.46, .03, .10), (fx, BY - .02, 1.98), mork, .01); s.ror([(fx, BY - .03, 1.99), (fx, BY - .13, 1.98), (fx, BY - .14, 2.03)], .010, messing); fr = tekstur(s.stoff((.13, .10, .075), 0, .95), 40, (.085, .066, .050), (.150, .118, .086), .2); P, F_, n, m = [], [], 72, 26
    for j in range(m):
        t = j / (m - 1); z = 1.95 - 1.12 * t; b = .055 + .165 * min(1, t / .10) ** .7 + .045 * t; d = .035 + .045 * min(1, t / .12) + .03 * t
        for i in range(n): a = 2 * pi * i / n; f = 1 + .11 * t * math.sin(9 * a + 1.2) + .05 * t * math.sin(17 * a); P.append((fx + b * math.cos(a) * f, BY - .13 + d * math.sin(a) * f, z))
    s.flate(P, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)], fr, True)
    for w in (-1, 1): s.ror(boyd([(fx + w * .17, BY - .14, 1.86), (fx + w * .255, BY - .15, 1.62), (fx + w * .275, BY - .17, 1.22)], .1), .052, fr); s.boks((.12, .012, .13), (fx + w * .12, BY - .245, 1.26), fr, .008)
    with gruppe("lapp1"): s.boks((.085, .004, .10), (fx + .12, BY - .254, 1.345), papir, .001).rotation_euler = (0, rad(8), 0)
    s.ror([(fx, BY - .225, 1.84), (fx + .01, BY - .25, .86)], .005, blekk); [s.kule(.013, (fx - .03, BY - .228 - .009 * i, 1.70 - .16 * i), messing, 16) for i in range(4)]
    snudd_(for_)

    # 4 Skrivebordet med skuff, brev, bøker og lampe
    dx, dy, Z = -.24, 1.05, .80; s.boks((1.85, .82, .05), (dx, dy, Z), eik, .012); [s.boks((.50, .74, .68), (dx + w * .64, dy + .02, .42), mork, .01) for w in (-1, 1)]; s.boks((.80, .72, .13), (dx, dy + .02, .70), mork, .008)
    for w in (-1, 1): [(s.boks((.44, .02, h), (dx + w * .64, dy - .36, z), eik, .010), s.kule(.017, (dx + w * .64, dy - .385, z), messing, 20)) for z, h in ((.645, .17), (.43, .20), (.20, .20)) if (w, z) != (1, .645)]
    def skuff(y0): X_ = dx + .64; s.boks((.44, .02, .17), (X_, y0, .645), eik, .010); s.kule(.017, (X_, y0 - .025, .645), messing, 20); s.boks((.06, .008, .07), (X_ + .14, y0 - .014, .645), messing, .004); s.boks((.008, .006, .026), (X_ + .14, y0 - .019, .640), s.svart, 0); s.boks((.40, .50, .012), (X_, y0 + .26, .575), eik, 0); [s.boks((.012, .50, .13), (X_ + w * .20, y0 + .26, .635), eik, .002) for w in (-1, 1)]
    with gruppe("skuff"): skuff(dy - .36)
    with gruppe("skuff_ut"): skuff(dy - .72); s.boks((.40, .006, .15), (dx + .64, dy - .345, .645), s.svart, 0)
    with gruppe("skuff_inni"): s.kule(.060, (dx + .55, dy - .52, .641), staalkule, 48); q = D3(bpy.data.objects.new("kort", None), (0, 0, -9)); s.S.collection.objects.link(q); q.location = (dx + .72, dy - .53, .584); s.boks((.15, .21, .003), (0, 0, 0), papir, 0, q); [s.boks((.11 if i % 4 < 3 else .06, .005, .001), (0 if i % 4 < 3 else -.025, .07 - .022 * i, .0024), blekk, 0, q) for i in range(7)]
    q = D3(bpy.data.objects.new("ark", None), (0, 0, 6)); s.S.collection.objects.link(q); q.location = (dx - .02, dy - .16, Z + .027); s.boks((.30, .40, .003), (0, 0, 0), papir, 0, q); [s.boks((.23 if i % 5 < 4 else .12, .005, .001), (0 if i % 5 < 4 else -.055, .15 - .024 * i, .0024), blekk, 0, q) for i in range(12)]; s.ror([(.20, -.10, .012), (.24, .08, .012)], .006, mork, forelder=q)
    for i, (w, h, m) in enumerate(((.24, .045, 0), (.22, .035, 1), (.20, .040, 3))): o = s.boks((w + .06, w, h), (dx + .52, dy + .10, Z + .025 + (0, .045, .080)[i] + h / 2), fb[m], .006); o.rotation_euler = (0, 0, rad((8, -6, 14)[i]))
    lx, ly, lz = dx - .60, dy + .12, Z + .025; kant_(s.dreid([(0, 0), (.095, 0), (.095, .014), (.022, .034), (.013, .05), (.013, .40), (0, .40)], messing, 48, (lx, ly, lz))); gr = s.stoff((.015, .17, .07), 0, .2); kant_(s.dreid([(.030, .47), (.066, .46), (.140, .395), (.168, .335), (.164, .335), (.134, .39), (.064, .452), (.030, .462)], gr, 64, (lx, ly, lz))); s.kule(.032, (lx, ly, lz + .375), s.lys_stoff((1, .76, .42), 16), 24); s.lampe((lx, ly - .01, lz + .32), (lx + .15, ly - .3, Z), 13, .10, (1, .72, .42)).visible_camera = False

    # 5 De fire bildene
    def ramme_(x, y, z, vri=0):
        q = bpy.data.objects.new("ramme", None); s.S.collection.objects.link(q); q.location = (x - .23, y, z); q.rotation_euler = (0, 0, rad(vri)); s.boks((.46, .035, .56), (.23, 0, 0), mork, .012, q); s.boks((.40, .012, .50), (.23, -.016, 0), messing, .006, q); s.boks((.37, .010, .47), (.23, -.022, 0), papir, 0, q)
    BX = (-.86, -.32, .22, .76); [ramme_(x, BY - .015, 1.78) for x in BX[:3]]; [s.boks((.20, .012, .050), (x, BY - .019, 1.435), messing, .005) for x in BX]
    s.ror([(BX[0], BY - .05, 1.36), (.98, BY - .05, 1.36)], .006, messing); s.dreid([(0, 0), (.022, 0), (.022, .02), (0, .02)], jern, 24, (1.02, BY - .07, 1.35)); s.ror([(1.02, BY - .06, 1.36), (1.07, BY - .11, 1.45)], .009, jern); s.kule(.022, (1.075, BY - .115, 1.46), rod, 24)
    with gruppe("bilde4"): ramme_(BX[3], BY - .015, 1.78)
    with gruppe("bilde4_ut"):
        ramme_(BX[3], BY - .035, 1.78, -62); s.boks((.30, .006, .40), (BX[3], BY - .012, 1.78), s.svart, 0); s.ror([(BX[3] + .02, BY - .01, 1.86), (BX[3] + .02, BY - .05, 1.86)], .006, jern)

    # 6 Skapet med fire tallhjul
    sx, sy = 1.62, 1.25; [s.boks((.80, .05, 1.06), (sx, sy + .30, .60), gronn, .01), s.boks((.05, .66, 1.06), (sx - .375, sy, .60), gronn, .02), s.boks((.05, .66, 1.06), (sx + .375, sy, .60), gronn, .02), s.boks((.80, .66, .06), (sx, sy, 1.10), gronn, .02), s.boks((.80, .66, .06), (sx, sy, .10), gronn, .02)]; [s.boks((.10, .10, .08), (sx + i * .32, sy + j * .24, .04), jern, .01) for i in (-1, 1) for j in (-1, 1)]
    def skapdor(q):
        s.boks((.70, .06, .94), (.35, 0, 0), gronn, .02, q); s.boks((.40, .03, .15), (.36, -.035, .20), messing, .012, q); s.boks((.42, .07, .16), (.36, .045, .20), gronn, .01, q); [s.ror([(-.005, -.02, z - .07), (-.005, -.02, z + .07)], .020, messing, forelder=q) for z in (-.30, .30)]
        for i in range(4): o = kant_(s.dreid([(0, -.032), (.058, -.032), (.058, .032), (0, .032)], hvit, 40, (.225 + .09 * i, -.025, .20), q, akse="x"))
        s.ror([(.36 + .085 * math.cos(a), -.08, -.10 + .085 * math.sin(a)) for a in np.linspace(0, 2 * pi, 60)], .013, messing, True, forelder=q); [s.ror([(.36, -.08, -.10), (.36 + .085 * math.cos(a), -.08, -.10 + .085 * math.sin(a))], .009, messing, forelder=q) for a in (pi / 2, pi / 2 + 2.094, pi / 2 + 4.189)]; s.ror([(.36, -.03, -.10), (.36, -.10, -.10)], .020, messing, forelder=q)
    def hengsle(v): q = bpy.data.objects.new("skapdor", None); s.S.collection.objects.link(q); q.location = (sx - .35, sy - .32, .60); q.rotation_euler = (0, 0, rad(v)); return q
    with gruppe("skap"): skapdor(hengsle(0))
    with gruppe("skap_ut"): skapdor(hengsle(-108))
    s.boks((.70, .56, .02), (sx, sy + .01, .56), jern, .004); s.lampe((sx, sy - .06, 1.05), (sx, sy + .06, .5), 2.6, .18, (1, .82, .6)).visible_camera = False
    # Svinghjulet, sveiva og merkelappen
    hj = s.stoff((.86, .55, .18), 1, .22)
    with gruppe("skap_hjul"): ring(s, .135, .022, hj, (sx - .14, sy + .04, .735), "y"); [s.ror([(sx - .14, sy + .04, .735), (sx - .14 + .13 * math.cos(a), sy + .04, .735 + .13 * math.sin(a))], .010, hj) for a in np.arange(6) * pi / 3]; D3(s.dreid([(0, -.03), (.032, -.03), (.032, .03), (0, .03)], s.staal, 32, (sx - .14, sy + .04, .735)), (90, 0, 0)); s.boks((.16, .14, .020), (sx - .14, sy + .04, .580), mork, .004)
    with gruppe("skap_ting"): s.ror([(sx + .06, sy - .02, .60), (sx + .27, sy - .02, .60), (sx + .27, sy - .02, .75)], .012, s.staal); s.ror([(sx + .27, sy - .02, .75), (sx + .27, sy - .14, .75)], .018, eik); fjol(s, (.20, .003, .13), (sx + .02, sy - .08, .34), papir, .001, vri=(rad(-12), 0, rad(4))); [fjol(s, (.14 if i < 3 else .08, .001, .005), (sx + .02, sy - .085 - .004 * i, .375 - .022 * i), blekk, 0, vri=(rad(-12), 0, rad(4))) for i in range(4)]
    s.boks((.24, .16, .16), (sx + .02, sy + .04, .21), mork, .01)
    # Klokka har stoppet på 16.38
    cx, cz = 1.55, 1.95; for_ = set(bpy.data.objects); s.boks((.44, .14, .78), (cx, BY - .06, cz - .10), mork, .02); s.flate([(cx - .26, BY - .15, cz + .28), (cx + .26, BY - .15, cz + .28), (cx, BY - .15, cz + .42), (cx - .26, BY, cz + .28), (cx + .26, BY, cz + .28), (cx, BY, cz + .42)], [(0, 1, 2), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], mork); D3(s.dreid([(0, 0), (.165, 0), (.165, .012), (0, .012)], hvit, 64, (cx, BY - .13, cz + .07)), (90, 0, 0)); ring(s, .168, .011, messing, (cx, BY - .145, cz + .07), "y")
    [s.boks((.009, .004, .030), (cx + .138 * math.sin(rad(30 * i)), BY - .146, cz + .07 + .138 * math.cos(rad(30 * i))), blekk, 0).__setattr__("rotation_euler", (0, rad(30 * i), 0)) for i in range(12)]; [s.ror([(cx, BY - .150, cz + .07), (cx + L * math.sin(rad(v)), BY - .150, cz + .07 + L * math.cos(rad(v)))], r, blekk) for v, L, r in ((139, .082, .008), (228, .125, .005))]; s.ror([(cx, BY - .14, cz - .10), (cx, BY - .14, cz - .34)], .005, messing); D3(s.dreid([(0, 0), (.045, 0), (.045, .012), (0, .012)], messing, 40, (cx, BY - .138, cz - .36)), (90, 0, 0))
    # Resten av bakveggen er bare til pynt: tavle, skjenk, lenestol, kasser og paraplystativ
    s.boks((1.70, .04, .98), (-.15, BY - .02, 1.82), eik, .012); s.boks((1.58, .012, .86), (-.15, BY - .042, 1.82), tekstur(s.stoff((.02, .03, .03), 0, .85), 3, (.016, .026, .023), (.040, .054, .048)), 0); s.boks((1.50, .07, .02), (-.15, BY - .06, 1.32), eik, .004); [s.boks((.07, .012, .012), (x, BY - .07, 1.337), hvit, .003) for x in (-.62, -.50, .30)]
    kritt = s.stoff((.62, .64, .60), 0, 1); K_ = lambda p_, r=.0042, l=False: s.ror([(-.15 + x, BY - .049, 1.82 + z) for x, z in p_], r, kritt, l); sirk = lambda x, z, r, n=40: [(x + r * math.cos(2 * pi * i / n), z + r * math.sin(2 * pi * i / n)) for i in range(n)]
    K_(sirk(-.42, .04, .24), l=True); K_(sirk(-.42, .04, .035), l=True); [K_([(-.42 + .035 * math.cos(a), .04 + .035 * math.sin(a)), (-.42 + .24 * math.cos(a), .04 + .24 * math.sin(a))]) for a in np.arange(6) * pi / 3]; K_(sirk(.10, -.10, .10), l=True); K_([(-.34, .266), (.13, -.005)]); K_([(-.40, -.20), (.06, -.193)]); K_([(.10, -.10), (.34, -.10), (.34, .14), (.60, .14), (.60, -.22), (.34, -.22), (.34, -.10)]); K_([(.40, .20), (.40, .32), (.54, .32), (.54, .20)]); K_([(-.70, -.33), (.68, -.33)], .003)
    s.boks((1.60, .46, .72), (-.15, BY - .27, .46), mork, .012); s.boks((1.70, .50, .035), (-.15, BY - .27, .84), eik, .010); [(s.boks((.50, .02, .60), (-.15 + .53 * i, BY - .505, .47), eik, .010), s.kule(.015, (-.15 + .53 * i + (.19 if i < 1 else -.19), BY - .525, .50), messing, 16)) for i in (-1, 0, 1)]
    q_ = (-.70, BY - .28, .857); kant_(s.dreid([(0, 0), (.095, 0), (.095, .012), (.016, .030), (.012, .10)], messing, 40, q_)); hav = tekstur(s.stoff((.1, .2, .3), 0, .45), 5, (.020, .075, .125), (.20, .19, .085)); s.kule(.135, (q_[0], q_[1], q_[2] + .245), hav, 40); ring(s, .150, .006, messing, (q_[0], q_[1], q_[2] + .245), "y")
    for i, (w, h, m) in enumerate(((.24, .045, 2), (.22, .050, 0), (.21, .035, 1), (.18, .040, 5))): o = s.boks((w + .06, w, h), (.42, BY - .27, .857 + (0, .045, .095, .130)[i] + h / 2), fb[m], .006); o.rotation_euler = (0, 0, rad((4, -9, 12, -3)[i]))
    fl = s.stoff((.05, .13, .08), .1, .15); [kant_(s.dreid([(0, 0), (.042, 0), (.046, .03), (.046, .13), (.016, .18), (.016, .23), (.020, .235), (0, .235)], (fl, mork)[i % 2], 32, (-.20 + .13 * i, BY - .24 - .06 * (i % 2), .857))) for i in range(3)]
    skinn = tekstur(s.stoff((.2, .06, .03), 0, .5), 9, (.120, .040, .022), (.200, .075, .040), .08); q = bpy.data.objects.new("stol", None); s.S.collection.objects.link(q); q.location = (-3.10, BY - .95, 0); q.rotation_euler = (0, 0, rad(32)); [s.boks(a, b_, skinn, r_, q) for a, b_, r_ in (((.62, .62, .18), (0, -.03, .36), .06), ((.80, .20, .62), (0, .34, .62), .08), ((.16, .74, .40), (-.39, 0, .42), .07), ((.16, .74, .40), (.39, 0, .42), .07), ((.58, .10, .44), (0, .22, .66), .05), ((.78, .66, .12), (0, .02, .22), .03))]; [s.boks((.05, .05, .16), (i * .34, j * .30, .08), mork, .008, q) for i in (-1, 1) for j in (-1, 1)]
    kasse_ = lambda b_, h, x, y, z, v: [setattr(o, "rotation_euler", (0, 0, rad(v))) for o in (s.boks((b_, b_, h), (x, y, z + h / 2), eik, .010), *(s.boks((b_ + .02, b_ + .02, .06), (x, y, z + k), mork, .006) for k in (.05, h - .05)))]; kasse_(.62, .50, 3.45, BY - .45, 0, 4); kasse_(.50, .40, 3.48, BY - .42, .50, -11); kasse_(.48, .38, 2.75, BY - .40, 0, 9)
    kant_(s.dreid([(0, 0), (.11, 0), (.12, .02), (.12, .42), (.112, .42), (.112, .03), (0, .03)], messing, 40, (-1.40, BY - .24, 0))); [(s.ror([(-1.40 + a, BY - .24, .05), (-1.40 + 2.6 * a, BY - .22, .80)], .013, m_), s.ror(boyd([(-1.40 + 2.6 * a, BY - .22, .80), (-1.40 + 2.75 * a, BY - .22, .90), (-1.40 + 2.75 * a + .07, BY - .22, .90), (-1.40 + 2.75 * a + .07, BY - .22, .84)], .04), .012, eik)) for a, m_ in ((-.035, s.svart), (.030, mork))]
    snudd_(for_)
    # Foran: en stor globus på gulvet der frakken hang før, og et teppe midt i rommet
    G_ = (-1.72, 1.28); kant_(s.dreid([(0, 0), (.21, 0), (.21, .03), (.03, .07), (.022, .60)], mork, 40, (*G_, 0))); s.kule(.24, (*G_, .92), hav, 48); ring(s, .262, .011, messing, (*G_, .92), "y"); ring(s, .275, .016, eik, (*G_, .92), "z"); [s.ror([(G_[0] + .275 * math.cos(a), G_[1] + .275 * math.sin(a), .92), (G_[0] + .05 * math.cos(a), G_[1] + .05 * math.sin(a), .45)], .011, eik) for a in (.8, 2.35, 3.95, 5.5)]
    tp = tekstur(s.stoff((.3, .05, .04), 0, .95), 30, (.150, .028, .024), (.215, .046, .036), .1); s.boks((2.7, 1.9, .014), (.1, -3.15, .007), tp, .004); [s.boks((b_, d_, .002), (.1 + x, -3.15 + y, .0152), gull if g_ else s.stoff((.030, .046, .060), 0, .95), 0) for b_, d_, x, y, g_ in ((2.44, .03, 0, .80, 1), (2.44, .03, 0, -.80, 1), (.03, 1.63, 1.21, 0, 1), (.03, 1.63, -1.21, 0, 1), (1.5, .85, 0, 0, 0))]

    # 7 Vogna med kassa, skinner og trekkmotor
    ty = -.72
    with gruppe("skinner"): [s.boks((2.74, .035, .05), (1.66, ty + w * .20, .055), s.staal, .006) for w in (-1, 1)]; [s.boks((.09, .62, .03), (.38 + .325 * i, ty, .018), mork, .006) for i in range(9)]
    vx = .80
    with gruppe("vogn"): s.boks((.74, .50, .06), (vx, ty, .215), eik, .010); [D3(s.dreid([(0, 0), (.085, 0), (.085, .03), (0, .03)], jern, 40, (vx + i * .24, ty + j * .20 + .015, .165)), (90, 0, 0)) for i in (-1, 1) for j in (-1, 1)]
    with gruppe("last"): s.boks((.46, .42, .40), (vx, ty, .45), eik, .012); [s.boks((.49, .45, .045), (vx, ty, z), jern, .006) for z in (.31, .59)]; ring(s, .055, .010, jern, (vx, ty, .705), "y"); s.boks((.17, .004, .10), (vx, ty - .213, .45), papir, 0); [s.boks((.03, .46, .14), (vx + w * .245, ty, .30), messing, .004) for w in (-1, 1)]
    with gruppe("vogn"): s.ror([(vx + .37, ty, .235), (vx + .44, ty, .235)], .006, tau); D3(s.dreid([(0, 0), (.036, 0), (.036, .24), (0, .24)], messing, 40, (vx + .44, ty, .235)), (0, 90, 0)); s.boks((.18, .003, .026), (vx + .56, ty - .036, .238), hvit, 0)
    with gruppe("snor"): s.ror([(vx + .68, ty, .235), (2.90, ty, .235)], .006, tau)
    with gruppe("skinner"): s.boks((.30, .36, .34), (3.08, ty, .19), gronn, .02); D3(s.dreid([(0, 0), (.10, 0), (.10, .10), (0, .10)], jern, 48, (2.98, ty + .05, .24)), (90, 0, 0)); s.boks((.07, .02, .07), (3.04, ty - .19, .27), messing, .008)

    # 8 Heisen: talje i taket, tau og utløserplata som er koblet til døra
    ox, oy = 3.02, .35; ring(s, .115, .022, jern, (ox, oy, 2.72), "y"); s.dreid([(0, 0), (.03, 0), (.03, .05), (0, .05)], messing, 24, (ox, oy, 2.70)); s.boks((.05, .10, .26), (ox, oy + .05, 2.80), jern, .01); s.ror([(ox + .115, oy, 2.72), (3.86, oy, 1.10)], .012, tau); s.boks((.05, .22, .30), (3.98, oy, 1.02), jern, .01); ring(s, .10, .012, messing, (3.90, oy, 1.02), "x")
    with gruppe("krok"): s.ror([(ox - .115, oy, 2.72), (ox - .115, oy, 1.28)], .012, tau); s.ror([(ox - .115 + .05 * math.sin(a), oy, 1.20 - .05 * math.cos(a)) for a in np.linspace(-1.9, 2.6, 24)], .011, jern)
    kant_(s.dreid([(0, 0), (.27, 0), (.27, .05), (.23, .085), (0, .085)], jern, 64, (ox - .115, oy, 0))); ring(s, .20, .010, rod, (ox - .115, oy, .09), "z"); s.ror([(ox - .115, oy + .26, .05), (ox - .115, BY - .30, .05), (ox - .115, BY - .14, .05)], .022, jern)
    s.boks((.13, .035, 1.95), (3.42, oy + .30, 1.0), hvit, .004); [s.boks((.030 if k % 5 else .048, .004, .006), (3.372 if k % 5 else 3.381, oy + .281, .085 + .1 * k), blekk, 0) for k in range(1, 20)]; [D3(tall(s, t, .050, rod), (90, 0, 0)).__setattr__("location", (3.447, oy + .278, .085 + z - .017)) for t, z in (("1", 1.0), ("0,5", .5), ("1,5", 1.5))]

    # 9 Døra
    ux = 2.86; s.boks((1.12, .12, 2.22), (ux, BY - .02, 1.11), mork, .015)
    def dor(q):
        [s.boks((.182, .07, 2.02), (-.85 + .19 * i, 0, 1.03), eik, .010, q) for i in range(5)]; [s.boks((.94, .02, .085), (-.47, -.042, z), jern, .008, q) for z in (.42, 1.72)]
        for i in range(5):
            for z in (.42, 1.72): o = s.dreid([(0, 0), (.016, 0), (.011, .010), (0, .013)], messing, 12, (-.85 + .19 * i, -.052, z), q); o.rotation_euler = (pi / 2, 0, 0)
        s.boks((.36, .07, .24), (-.81, -.07, 1.06), jern, .012, q); s.ror([(-.69 + .055 * math.cos(a), -.125, 1.10 + .055 * math.sin(a)) for a in np.linspace(0, 2 * pi, 40)], .011, messing, True, forelder=q)
    def dorhengsle(v): q = bpy.data.objects.new("dor", None); s.S.collection.objects.link(q); q.location = (ux + .47, BY - .10, 0); q.rotation_euler = (0, 0, rad(v)); return q
    with gruppe("dor"): dor(dorhengsle(0)); s.boks((.30, .035, .055), (ux - .44, BY - .215, 1.06), messing, .008)
    with gruppe("dor_ut"): dor(dorhengsle(68)); s.boks((.94, .01, 2.04), (ux, BY - .085, 1.03), s.lys_stoff((.030, .017, .008), 1), 0); [s.boks((.94 - .018 * i, .001, 2.0 - .034 * i), (ux + .02, BY - .092 - .0005 * i, .98 - .005 * i), s.lys_stoff((1, .62, .28), .020, .11), 0) for i in range(48)]; s.lampe((ux, BY - .3, 1.3), (ux - .3, 0, 0), 14, .7, (1, .68, .36)).visible_camera = False
    with gruppe("dor"): s.ror([(ux - .16, BY - .17, .06), (ux - .27, BY - .17, .95)], .014, jern)

    # Det som står bak kameraet i nærbildene av banen og heisen
    bpy.context.view_layer.update(); BAKTING = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE") and (o.matrix_world @ (sum((Vector(c) for c in o.bound_box), Vector()) / 8)).y < -2 and max(o.dimensions) < 3]
    # Lyset
    pl = -.1; s.ror([(pl, -.35, 3.0), (pl, -.35, 2.56)], .008, s.svart); kant_(s.dreid([(.03, .20), (.05, .19), (.10, .13), (.24, .03), (.26, 0), (.255, 0), (.09, .115), (.03, .16)], gronn, 64, (pl, -.35, 2.42))); s.kule(.045, (pl, -.35, 2.46), s.lys_stoff((1, .80, .50), 20), 24)
    s.lampe((pl, -.35, 2.40), (pl, -.2, 0), 62, .3, (1, .76, .48)).visible_camera = False; s.lampe((-2.0, -2.9, 2.6), (-2.3, .4, .7), 58, 1.1, (.62, .76, 1)).visible_camera = False; s.lampe((2.0, -2.9, 2.6), (2.4, .5, .8), 62, 1.1, (1, .80, .58)).visible_camera = False; s.lampe((0, -3.35, 2.55), (0, 1.5, 1.3), 56, .9, (.95, .92, .95)).visible_camera = False
    P2 = (-.1, -3.75); s.ror([(*P2, 3.0), (*P2, 2.56)], .008, s.svart); kant_(s.dreid([(.03, .20), (.05, .19), (.10, .13), (.24, .03), (.26, 0), (.255, 0), (.09, .115), (.03, .16)], gronn, 64, (*P2, 2.42))); s.kule(.045, (*P2, 2.46), s.lys_stoff((1, .80, .50), 20), 24)
    s.lampe((*P2, 2.40), (-.1, -3.9, 0), 46, .3, (1, .76, .48)).visible_camera = False; s.lampe((2.0, -1.9, 2.6), (1.6, -5.4, 1.1), 34, 1.1, (1, .82, .62)).visible_camera = False; s.lampe((-2.0, -1.9, 2.6), (-1.8, -5.4, 1.1), 34, 1.1, (.70, .80, 1)).visible_camera = False
    AAPNE = ("bilde4_ut", "skuff_ut", "skap_ut", "dor_ut", "kule"); [vis(G[n], False) for n in (*AAPNE, "skuff_inni")]; TING = ("skap_hjul", "skap_ting")
    if "3d" in (hva or []): return s, locals()   # laas3d.py tar over her
    def felt(n, x0, x1, z0, z1, y): s.merker[n + "_a"], s.merker[n + "_b"] = (x0, y, z1), (x1, y, z0)   # øverst til venstre og nederst til høyre
    def rent(fil): s.ta(f"{ut}/{fil}"); s.merker = {}
    def sett(fra, mot, brenn=None, orto=None, bredde=1920, hoyde=1080):
        s.se(fra, mot, brenn or 50); s.kam.data.type = "ORTHO" if orto else "PERSP"; s.kam.data.ortho_scale = orto or 6; s.S.render.resolution_x, s.S.render.resolution_y = ((bredde // 2, hoyde // 2) if SNAR else (bredde, hoyde))
    har = lambda n: not hva or n in hva
    def rom(): sett((.05, -5.30, 1.66), (.05, 1.0, 1.24), 25)
    def felter():
        felt("brev", dx - .19, dx + .15, .79, .86, dy - .16); felt("hylle", hx - .80, hx + .80, .02, 2.26, BY - .36); felt("skuff", dx + .40, dx + .88, .545, .745, dy - .38); felt("bronn", bx - .72, bx + .72, .02, 1.66, by - .1); felt("vogn", vx - .40, 3.26, .0, .78, ty - .2); felt("skap", sx - .41, sx + .41, .02, 1.14, sy - .36); felt("heis", ox - .42, 3.60, .02, 2.86, oy); felt("dor", ux - .52, ux + .40, .04, 2.18, BY - .15); felt("bilder", -1.14, 1.12, 1.33, 2.08, BY - .05)
        for i, x in enumerate(BX): felt(f"ark{i}", x - .185, x + .185, 1.545, 2.015, BY - .042)
    if har("rom"): rom(); felter(); rent("rom")
    BAK = lambda x, y, z=0: (-x, 2 * YM - y, z); feltbak = lambda n, x0, x1, z0, z1, y: felt(n, -x0, -x1, z0, z1, 2 * YM - y)
    if har("bak"): sett((-.05, .30, 1.62), (-.05, -5, 1.30), 25); feltbak("frakk", fx - .33, fx + .33, .80, 2.04, BY - .2); feltbak("ur", cx - .25, cx + .25, 1.45, 2.38, BY - .14); feltbak("k_lapp1", fx + .05, fx + .19, 1.27, 1.42, BY - .254); rent("bak"); vis(G["lapp1"], False); rent("bak-tom"); vis(G["lapp1"], True)
    if har("aapent"):   # det samme bildet med alt åpent. bygg/laas.py klipper ut bitene
        rom(); [vis(G[n], False) for n in TING]; [vis(G[n], n in AAPNE) for n in ("bilde4", "bilde4_ut", "skuff", "skuff_ut", "skap", "skap_ut", "dor", "dor_ut", "kule", "lapp1", "lapp2")]
        felt("k_bilde4", BX[3] - .27, BX[3] + .30, 1.46, 2.10, BY - .1); felt("k_skuff", dx + .36, dx + .92, .50, .78, dy - .72); felt("k_skap", sx - .60, sx + .46, .02, 1.17, sy - .36); felt("k_dor", ux - .60, ux + .62, 0, 2.26, BY - .2); felt("k_kule", bx - .08, bx + .08, 1.10, 1.255, by); felt("k_lapp2", s.bok[2][0] + s.bok[2][2] - .03, s.bok[2][0] + s.bok[2][2] + .035, 1.68, 1.81, BY - .3); rent("aapent"); vis(G["last"], False); felt("k_vogn", vx - .30, vx + .33, .20, .80, ty - .24); rent("aapent2"); vis(G["last"], True)
        [vis(G[n], n not in AAPNE) for n in ("bilde4", "bilde4_ut", "skuff", "skuff_ut", "skap", "skap_ut", "dor", "dor_ut", "kule", "lapp1", "lapp2")]; [vis(G[n], True) for n in TING]
    if har("frakk"): sett(BAK(fx + .10, BY - 1.75, 1.45), BAK(fx + .02, BY, 1.42), 38); feltbak("lapp", fx + .06, fx + .19, 1.27, 1.42, BY - .254); rent("frakk"); vis(G["lapp1"], False); rent("frakk-tom"); vis(G["lapp1"], True)
    if har("hylle"):
        sett((hx - .02, BY - 1.55, 1.62), (hx - .02, BY, 1.57), 36)
        for i, (x, z, w, h) in s.bok.items(): felt(f"bok{i}", x, x + w, z, z + h + .012, BY - .335)
        felt("lapp", s.bok[2][0] + s.bok[2][2] - .035, s.bok[2][0] + s.bok[2][2] + .04, 1.70, 1.80, BY - .3); rent("hylle"); vis(G["lapp2"], False); rent("hylle-tom"); vis(G["lapp2"], True)
    if har("skuff"): vis(G["skuff"], False); vis(G["skuff_ut"], True); vis(G["skuff_inni"], True); sett((dx + .64, dy - 1.25, 1.42), (dx + .64, dy - .50, .60), 46); s.merker["kule"] = (dx + .55, dy - .52, .641); felt("kort", dx + .63, dx + .81, .584, .584, dy - .53); s.merker["kort_a"], s.merker["kort_b"] = (dx + .63, dy - .41, .59), (dx + .81, dy - .64, .59); rent("skuff"); vis(G["skuff_inni"], False); rent("skuff-tom"); vis(G["skuff"], True); vis(G["skuff_ut"], False)
    if har("bronn"):
        sett((bx + .42, by - 1.62, 2.42), (bx + .40, by + .10, .62), 27)
        for i, d in enumerate((0, .1, .2, .3, .45, .6, .8, 1.0, 1.4, 2, 3, 5, 8, 12, 20)): s.merker[f"k{i}"] = (bx, by, 1.18 - d); s.merker[f"r{i}"] = (bx + .06, by, 1.18 - d)
        for i in range(24): a = 2 * pi * i / 24; s.merker[f"o{i}"] = (bx + .50 * math.cos(a), by + .50 * math.sin(a), .50)
        felt("tid", kx - .12, kx + .12, .678, .772, ky - .122); s.lampe((bx + .5, by - 1.2, 2.6), (bx, by, .6), 16, .8, (1, .84, .62)).visible_camera = False; rent("bronn")
    if har("bane"): vis(BAKTING, False); vis(G["vogn"], False); vis(G["last"], False); vis(G["snor"], False); sett((1.85, -5, .62), (1.85, 0, .62), orto=3.2, hoyde=864); felt("ramme", .25, 3.45, -.1, 1.34, ty); s.merker.update(vogn=(vx, ty, 0), meter=(vx + 1, ty, 0), snor=(vx + .68, ty, .235), motor=(2.90, ty, .235)); rent("bane"); vis(BAKTING, True); vis(G["vogn"], True); vis(G["last"], True); vis(G["snor"], True)
    if har("heis"): vis(BAKTING, False); vis(G["krok"], False); vis(G["skinner"], False); vis(G["vogn"], False); vis(G["last"], False); vis(G["snor"], False); sett((3.02, -5, 1.46), (3.02, 0, 1.46), orto=3.04, bredde=1000, hoyde=1400); s.merker.update(tau=(ox - .115, oy, 2.72), plate=(ox - .115, oy, .085), meter=(ox - .115, oy, 1.085), stav=(3.42, oy, .085)); rent("heis"); vis(BAKTING, True); vis(G["krok"], True); vis(G["skinner"], True); vis(G["vogn"], True); vis(G["last"], True); vis(G["snor"], True)
    if har("skap"):
        sett((sx - .02, -1.4, .60), (sx - .02, 1, .60), orto=1.62, hoyde=1200); vis(G["vogn"], False); vis(G["snor"], False)
        for i in range(4): felt(f"hjul{i}", sx - .35 + .193 + .09 * i, sx - .35 + .257 + .09 * i, .742, .858, sy - .4)
        felt("ratt", sx - .10, sx + .12, .39, .61, sy - .4); rent("skap"); vis(G["skap"], False); vis(G["skap_ut"], True); felt("hjul", sx - .30, sx + .02, .57, .90, sy); felt("sveiv", sx + .04, sx + .31, .57, .80, sy); felt("lapp", sx - .10, sx + .14, .27, .42, sy - .1); rent("skap-aapent"); [vis(G[n], False) for n in TING]; rent("skap-tom"); [vis(G[n], True) for n in TING]; vis(G["skap"], True); vis(G["skap_ut"], False); vis(G["vogn"], True); vis(G["snor"], True)
    # Ting som flyttes, tas for seg med gjennomsiktig bakgrunn
    def alene(navn): [setattr(o, "hide_render", o.type != "LIGHT" and o not in navn) for o in bpy.data.objects]; s.S.render.film_transparent = True; s.S.render.image_settings.color_mode = "RGBA"
    if har("vogn"): alene([*G["vogn"], *G["last"]]); sett((vx + .15, -5, .39), (vx + .15, 0, .39), orto=1.2, bredde=900, hoyde=600); s.merker.update(midt=(vx, ty, 0), meter=(vx + .5, ty, 0)); rent("vogn")
    if har("kasse"):
        ny_ = set(bpy.data.objects); s.boks((.46, .42, .40), (0, -30, .20), eik, .012); [s.boks((.49, .45, .045), (0, -30, z), jern, .006) for z in (.06, .34)]; ring(s, .055, .010, jern, (0, -30, .455), "y"); s.ror([(.05 * math.sin(a), -30, .55 - .05 * math.cos(a)) for a in np.linspace(-1.9, 2.6, 24)], .011, jern); s.ror([(-.047, -30, .566), (0, -30, .62), (0, -30, .70)], .011, jern); alene([o for o in bpy.data.objects if o not in ny_]); s.lampe((-1.2, -32.5, 1.8), (0, -30, .3), 60, 1.4, (1, .86, .66)); s.lampe((1.6, -32.2, .9), (0, -30, .3), 24, 1.4, (.8, .88, 1)); sett((0, -35, .35), (0, 0, .35), orto=.76, bredde=600, hoyde=600); s.merker.update(bunn=(0, -30, 0), topp=(0, -30, .70)); rent("kasse")
    if har("motiv"): motiver(s, dict(rod=rod, mork=mork, gronn=gronn, messing=messing, papir=papir, blekk=blekk, hvit=hvit, graa=graa, eik=eik, bok=fb, jern=jern), alene, sett, rent)

def motiver(s, m, alene, sett, rent):
    """De åtte bildene i rammene: enkle figurer på papir, 0,37 × 0,47 m."""
    Y = -60; s.lampe((-.9, Y - 1.6, 1.2), (0, Y, 0), 24, 1.0, (1, .92, .8)); s.lampe((.9, Y - 1.8, -.2), (0, Y, 0), 10, 1.0, (.9, .94, 1)); B_ = lambda st, x, z, mt, vri=0, y=0, r=.003: D3(s.boks((st[0], .012, st[1]), (x, Y - .008 - y, z), mt, r), (0, vri, 0)); R_ = lambda p, r, mt: s.ror([(x, Y - .012, z) for x, z in p], r, mt)
    def eple(x, z, r): s.kule(r, (x, Y, z), m["rod"], 32); R_([(x, z + r * .9), (x + r * .25, z + r * 1.5)], r * .08, m["mork"]); B_((r * .8, r * .35), x + r * .65, z + r * 1.35, m["gronn"], -25, r * .3)
    def tre(x, z, k): R_([(x, z), (x, z + .20 * k)], .016 * k, m["mork"]); [s.kule(.075 * k * q, (x + a * k, Y + .02, z + (.24 + b) * k), m["gronn"], 24) for a, b, q in ((-.06, 0, 1), (.06, .01, 1), (0, .06, 1.1), (0, -.01, .9))]
    def hode(x, z, r): s.kule(r, (x, Y, z), s.stoff((.80, .56, .42), 0, .7), 32); [s.kule(r * .52, (x + a * r, Y + .01, z + b * r), m["hvit"], 20) for a, b in ((-.95, .45), (.95, .45), (-1.05, -.15), (1.05, -.15), (-1.0, -.75), (1.0, -.75), (-.55, .95), (.55, .95), (0, 1.1))]; [s.kule(r * .10, (x + w * r * .36, Y - r * .92, z + r * .12), m["blekk"], 12) for w in (-1, 1)]; B_((r * 1.9, r * 1.2), x, z - r * 1.55, m["bok"][1], 0, -.02, .02)
    def taarn(x, z):
        q = bpy.data.objects.new("taarn", None); s.S.collection.objects.link(q); q.location = (x, Y - .008, z); q.rotation_euler = (0, rad(7), 0); [(s.boks((.11, .012, .040), (0, 0, .025 + .048 * k), m["graa"], .002, q), s.boks((.128, .016, .008), (0, 0, .049 + .048 * k), m["mork"], 0, q)) for k in range(7)]
    def kikkert(): [B_((l, h), a, b, mt, 28) for l, h, a, b, mt in ((.15, .056, -.080, .085, s.blaa), (.14, .042, .040, .022, m["bok"][0]), (.05, .052, .118, -.019, m["messing"]))]; [R_([(.015, .02), (w * .09, -.17)], .007, m["mork"]) for w in (-1, 0, 1)]
    def bok(x, z, k, mt): B_((.17 * k, .22 * k), x, z, mt, 0, 0, .006); [B_((a * k, .010 * k), x, z + b * k, m["messing"], 0, .008) for a, b in ((.12, .06), (.09, .035))]
    def hus(): B_((.24, .15), 0, -.05, m["bok"][3]); s.flate([(-.145, Y - .014, .025), (.145, Y - .014, .025), (0, Y - .014, .135)], [(0, 1, 2)], m["bok"][0]); B_((.10, .10), 0, -.045, m["blekk"], 0, .008); [s.ror([(x, Y - .028, -.095), (x, Y - .028, .005)], .004, m["hvit"]) for x in (-.03, -.01, .01, .03)]
    def vann(): B_((.18, .11), -.05, .13, m["eik"]); R_([(.04, .10), (.075, .10), (.075, .06)], .009, m["messing"]); R_([(.075, .055), (.075, -.10)], .0035, s.blaa); [R_(p, .005, m["jern"]) for p in ([(.035, -.02), (.045, -.16), (.105, -.16), (.115, -.02)],)]; B_((.062, .055), .075, -.128, s.blaa, 0, -.004)
    def dommer(): [hode(x, .08, .040) for x in (-.115, 0, .115)]; B_((.35, .10), 0, -.06, m["mork"]); s.kule(.026, (0, Y, -.155), s.stoff((.25, .18, .12), 0, .8), 24); B_((.06, .06), 0, -.205, m["bok"][5], 0, 0, .01)
    M_ = {"eplefall": lambda: (tre(-.05, -.18, 1.25), eple(.10, -.02, .026), hode(.09, -.15, .030)), "eplehode": lambda: (hode(0, -.09, .062), eple(.01, .065, .045), [R_([(.01 + w * .035, .14), (.01 + w * .035, .19)], .003, m["blekk"]) for w in (-1, 0, 1)]), "halley": lambda: (bok(-.04, .03, 1.1, m["bok"][3]), [D3(kant_(s.dreid([(0, 0), (.034, 0), (.034, .010), (0, .010)], m["messing"], 32, (x, Y - .002, z))), (90, 0, 0)) for x, z in ((.09, -.13), (.035, -.15), (-.03, -.145), (.06, -.095))]), "husarrest": hus, "vann": vann, "kikkert": kikkert, "taarn": lambda: (taarn(-.04, -.17), s.kule(.012, (.10, Y - .01, .02), m["blekk"], 16), s.kule(.021, (.14, Y - .01, .02), m["blekk"], 20), [R_([(x, .05), (x, .11)], .0022, m["blekk"]) for x in (.10, .14)]), "dommer": dommer}
    for n, f in M_.items():
        for_ = set(bpy.data.objects); s.boks((.40, .01, .50), (0, Y + .03, 0), m["papir"], 0); f(); alene([o for o in bpy.data.objects if o not in for_]); sett((0, Y - 3, 0), (0, Y, 0), orto=.47, bredde=370, hoyde=470); rent("motiv-" + n)

def tall(s, t, h, mat):
    c = bpy.data.curves.new("tall", "FONT"); c.body = t; c.size = h; c.align_x = "CENTER"; c.extrude = .001; return s.nytt("tall", c, mat)
if "3d" not in (hva or []): kontoret()
