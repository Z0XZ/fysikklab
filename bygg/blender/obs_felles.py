"""Felles for de fem rommene i «Det stengte observatoriet» (spill/det-stengte-observatoriet): stoffene, møblene, bildene og 3D-rommet. Hvert rom er sin egen fil (obs_verksted.py, obs_kuppel.py, obs_kjeller.py, obs_lys.py, obs_taarn.py), som kjører denne først og kaller ferdig() til slutt.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/obs_verksted.py -- UTMAPPE [vegger,ut,naer,geo]      bildene av veggene og nærbildene
  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/obs_verksted.py -- UTMAPPE/3d 3d                     rommet i 3D

Alt som er trykt, skrevet eller ulikt fra gruppe til gruppe, er blanke ark (FLATER) her. Nettleseren tegner innholdet (js/spill/obs-<rom>.js). Nærbildene er tatt rett forfra uten perspektiv, så et punkt på veggen er like lett å finne i nettleseren.
Meter, x mot høyre, y mot veggen foran, z opp. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import os, sys
KILDE = os.path.dirname(os.path.abspath(__file__)); exec(open(KILDE + "/laas_maskin.py").read().split("\n# ---------- Rommet ----------")[0])
MAAL.clear(); VEGGEN = {}   # hvilken vegg hver gruppe står ved
class vegg(vegg):
    def __enter__(q): q.g = set(G); super().__enter__()
    def __exit__(q, *a): super().__exit__(*a); VEGGEN.update({n: q.navn for n in G if n not in q.g})
    def __init__(q, v): q.navn = v; super().__init__(v)
VB = {"foran": 7.0, "bak": 7.0, "venstre": 6.2, "hoyre": 6.2}; UX, IX = 2.45, -2.45   # bredden på veggene, og hvor døra ut og døra inn er på veggen bak

# ---------- Stoffer som flere rom bruker ----------
planke = lambda a, b, r=.06: aarer(tekstur(s.stoff((.2, .1, .05), 0, .55), 2.4, a, b, r), vri=.7)
furu, graa, svartjern = planke((.30, .17, .075), (.46, .285, .14)), s.stoff((.30, .31, .32), .3, .5), tekstur(s.stoff((.04, .04, .045), .6, .42), 5, (.028, .028, .032), (.060, .060, .066), .05)
kremmal, rust = tekstur(s.stoff((.6, .55, .42), 0, .5), 2, (.52, .47, .35), (.64, .59, .46), .04), tekstur(s.stoff((.3, .12, .05), .3, .75), 7, (.16, .07, .035), (.34, .15, .07), .15); hvitark = s.stoff((.90, .89, .86), 0, .8); skjermark = s.lys_stoff((1, 1, 1), .95); sand = tekstur(s.stoff((.5, .4, .25), 0, .95), 40, (.42, .33, .20), (.60, .48, .31), .15)
lampepaere = s.lys_stoff((1, .90, .72), 1.5); roedlys = s.lys_stoff((1, .10, .05), .9); groenlys = s.lys_stoff((.25, 1, .40), .05); skumgummi = s.stoff((.05, .05, .055), 0, .95)
BOKFARGER = [tekstur(s.stoff(f, 0, .6), 8, tuple(q * .75 for q in f), f) for f in ((.30, .045, .035), (.05, .12, .24), (.05, .17, .09), (.42, .27, .07), (.16, .06, .14), (.25, .22, .17), (.06, .16, .18), (.36, .13, .05))]
def flat(navn, b, h, x, y, z, vri=(0, 0, 0), m=None): return blad(navn, b, h, x, y, z, vri, m or hvitark)   # et blankt ark på b × h meter

# ---------- Det som åpner seg, og nærbildene. Se ferdig() ----------
MODUL = None; NED, UTE, TAS, LOSE, HULE, HELE, HENGSEL, GULV, NAER, SKARP = {"doer_ut": "doer"}, ["doer_ut", "bakrom"], [], [], ["karm"], [], {}, {}, {}, {}; NAERSKJUL = {}; NAERFRA = {}   # NAERFRA: { nærbilde: hvor mange meter fra veggen kameraet står, hvis ikke 1,6 }. NAERSKJUL: { nærbilde: [grupper som ikke skal være med, for nettleseren tegner dem] }

# ---------- Skallet ----------
def skall(nede, oppe, gulv, tak, skille=1.10, list_=None, hull={"bak": (UX,)}, taket=True, H=TAK):
    """Fire vegger i to høyder, med åpninger for dører, gulv og tak."""
    l = list_ or mork
    for v, b in VB.items():
        with vegg(v):
            kanter = [-b / 2]
            for x in sorted(hull.get(v, ())): kanter += [x - .49, x + .49]
            kanter.append(b / 2)
            for a, c in zip(kanter[::2], kanter[1::2]): x, w = (a + c) / 2, c - a; s.boks((w, .2, H - skille + .05), (x, .11, (H + skille) / 2 + .025), oppe, 0); s.boks((w, .2, skille + .02), (x, .10, skille / 2), nede, 0); s.boks((w, .045, .05), (x, -.012, skille), l, .006); s.boks((w, .035, .12), (x, -.016, .061), l, .006)
            for x in hull.get(v, ()): s.boks((.98, .2, H - 2.08 + .05), (x, .11, (H + 2.08) / 2 + .025), oppe, 0)
    gulv()
    if taket: s.boks((7.0, 6.4, .1), (0, YM, H + .05), tak, 0)
def plankegulv(m, b=.20):
    for i in range(int(7.0 / b) + 1): s.boks((b - .004, 6.3, .03), (-3.5 + b * (i + .5), YM, -.016), m[i % len(m)], .003)
    s.boks((7.0, 6.4, .05), (0, YM, -.06), svart, 0)
def hellegulv(m, b=.60):
    for i in range(12):
        for j in range(11): s.boks((b - .004, b - .004, .03), (-3.3 + b * i, -4.3 + b * j, -.016), m[(i + j) % len(m)], .003)
    s.boks((7.0, 6.4, .05), (0, YM, -.06), svart, 0)
def doerblad(x, m, beslag, vindu=None):
    s.boks((.88, .055, 2.03), (x, .0, 1.03), m, .008); [s.boks((.90, .012, .06), (x, -.033, z), beslag, .003) for z in (.28, 1.78)]; [(plate(.016, -.038, x + w * .38, z, beslag, .008)) for w in (-1, 1) for z in (.28, 1.78)]
    s.ror(boyd([(x - .36, -.03, 1.05), (x - .36, -.085, 1.05), (x - .24, -.085, 1.05)], .02), .012, messing); plate(.035, -.029, x - .36, 1.05, messing, .008)
def doerer(m, beslag, karm, bakvegg, baklys=(1, .86, .62), navn="DØR"):
    """Døra inn er låst. Døra ut er «doer», og når den er åpen, vises «doer_ut» og «bakrom» i stedet. Den henger på høyre side."""
    global BAKLYS
    with vegg("bak"):
        for n, x in (("karm", UX), ("inngang", IX)):
            with gruppe(n):
                [s.boks((.07, .16, 2.16), (x + w * .485, -.02, 1.07), karm, .008) for w in (-1, 1)]; s.boks((1.10, .18, .09), (x, -.02, 2.125), karm, .008)
                if n == "inngang": doerblad(x, m, beslag); s.boks((.62, .05, .06), (x, -.06, 1.34), svartjern, .006); [s.boks((.05, .07, .12), (x + w * .27, -.045, 1.34), svartjern, .005) for w in (-1, 1)]
        with gruppe("doer"): doerblad(UX, m, beslag); plate(.050, -.030, UX - .36, 1.28, svartjern, .03); s.kule(.014, (UX - .36, -.066, 1.28), roedlys, 12)
        with gruppe("doer_ut"): doerblad(UX, m, beslag); plate(.050, -.030, UX - .36, 1.28, svartjern, .03); s.kule(.014, (UX - .36, -.066, 1.28), groenlys, 12)
        with gruppe("bakrom"):   # en trapp opp i lyset
            [s.boks(a, c, bakvegg, 0) for a, c in (((.06, 2.6, 3.3), (UX - .52, 1.35, 1.6)), ((.06, 2.6, 3.3), (UX + .52, 1.35, 1.6)), ((1.1, .06, 3.3), (UX, 2.62, 1.6)), ((1.1, 2.6, .06), (UX, 1.35, 3.2)))]; [s.boks((1.0, .30, .03), (UX, .36 + .28 * k, .17 * (k + 1)), m, .004) for k in range(8)]; [s.boks((1.0, .02, .17), (UX, .22 + .28 * k, .17 * k + .085), bakvegg, 0) for k in range(8)]; s.boks((1.0, .3, .02), (UX, .12, -.012), bakvegg, 0)
            q = bpy.data.lights.new("bak", "AREA"); q.energy = 70; q.size = .7; q.color = baklys; BAKLYS = s.nytt("baklys", q); BAKLYS.location = (UX, 1.9, 3.1); BAKLYS.visible_camera = False
    H_ = paa_vegg("bak", UX + .44, -.0, 0); HENGSEL["doer"] = H_; M = Matrix.Translation(H_) @ Matrix.Rotation(rad(104), 4, "Z") @ Matrix.Translation(-Vector(H_)); bpy.context.view_layer.update(); [setattr(o, "matrix_world", M @ o.matrix_world) for o in G["doer_ut"] if not o.parent]

# ---------- Møbler ----------
def benk(x, b, d=.62, h=.88, plate_=None, m=None, y=0, hylle=True):
    s.boks((b, d, .05), (x, y - d / 2 - .01, h - .025), plate_ or eik, .008); [s.boks((.07, .07, h - .05), (x + i * (b / 2 - .08), y - d / 2 - .01 + j * (d / 2 - .07), (h - .05) / 2), m or mork, .006) for i in (-1, 1) for j in (-1, 1)]; s.boks((b - .1, .03, .10), (x, y - d + .05, h - .10), m or mork, .005)
    if hylle: s.boks((b - .12, d - .12, .025), (x, y - d / 2 - .01, .20), m or mork, .004)
def skuffeseksjon(x, b, h, n, m, knott=None, y=0, d=.55):
    s.boks((b, d, h), (x, y - d / 2 - .01, h / 2), m, .008); k = (h - .10) / n; [(s.boks((b - .05, .02, k - .02), (x, y - d - .018, .06 + k * (i + .5)), m, .005), s.kule(.014, (x, y - d - .040, .06 + k * (i + .5)), knott or messing, 14)) for i in range(n)]
def bokhylle(x, n, b=1.36, m=None):
    """Hylla med bøkene man kan lese øverst. s.bok: hvor hver bok er."""
    q = m or mork; s.bok = {}
    with gruppe("bokhylle"):
        [s.boks((.035, .30, 2.02), (x + w * b / 2, -.16, 1.01), q, .005) for w in (-1, 1)]; s.boks((b, .015, 2.0), (x, -.012, 1.01), q, 0); [s.boks((b - .03, .29, .03), (x, -.16, z), q, .004) for z in (.10, .55, .98, 1.40, 2.0)]
        bredder = [.085 + .030 * ((k * 7) % 3) / 2 for k in range(n)]; X = x - b / 2 + .06
        for k, w in enumerate(bredder): h = .27 + .035 * ((k * 5) % 4) / 3; s.boks((w - .006, .21, h), (X + w / 2, -.17, 1.416 + h / 2), BOKFARGER[k % 8], .006); [s.boks((w - .004, .006, .008), (X + w / 2, -.277, 1.416 + h * u), messing, 0) for u in (.14, .86)]; s.bok[k] = (X, w, h); X += w + .004
        s.kule(.075, (x + b / 2 - .15, -.16, 1.49), BOKFARGER[1], 24)
        for z, t in ((1.0, .3), (.57, .6), (.12, .2)):   # bøker som bare er til pynt
            X = x - b / 2 + .05
            while X < x + b / 2 - .12:
                w, h = .03 + .035 * g.random(), .22 + .11 * g.random()
                if g.random() < t * .25: X += .12; continue
                s.boks((w - .003, .20, h), (X + w / 2, -.16, z + h / 2 - .003), BOKFARGER[int(g.integers(8))], .004); X += w
def lesebord(x, y, m=None):   # brevet ligger skrått på et lite bord
    q = m or mork
    with gruppe("lesebord"): s.boks((.62, .48, .03), (x, y, .80), q, .006); s.ror([(x, y, .03), (x, y, .79)], .032, svartjern); [s.ror(boyd([(x, y, .20), (x + .20 * math.cos(a), y + .20 * math.sin(a), .10), (x + .30 * math.cos(a), y + .30 * math.sin(a), .02)], .05), .020, svartjern) for a in (.5, 2.6, 4.7)]
    with gruppe("brev"): D3(s.boks((.36, .016, .46), (x, y + .02, 1.01), q, .006), (-32, 0, 0)); s.boks((.36, .05, .02), (x, y - .115, .825), q, .005); flat("brev", .31, .41, x, y + .02 - .0095 * math.cos(rad(32)), 1.01 + .0095 * math.sin(rad(32)), (-32, 0, 0), ark_); s.ror([(x, y + .04, 1.02), (x, y + .18, .82)], .010, q)
def taklampe(i, x, y, z=2.34, m=None, kabel=TAK):
    with gruppe(f"taklampe{i}"): s.ror([(x, y, kabel), (x, y, z + .14)], .008, svartjern); kant_(s.dreid([(.03, .17), (.06, .15), (.21, .02), (.215, 0), (.203, 0), (.05, .13)], m or gronn, 56, (x, y, z))); s.kule(.075, (x, y, z + .03), lampepaere, 28)
def krakk(x, y, m=None):
    with gruppe("krakk"): kant_(s.dreid([(0, 0), (.17, 0), (.17, .035), (0, .035)], m or eik, 40, (x, y, .56))); [s.ror([(x + .10 * math.cos(a), y + .10 * math.sin(a), .56), (x + .17 * math.cos(a), y + .17 * math.sin(a), 0)], .016, svartjern) for a in (.8, 2.35, 3.95, 5.5)]
def ramme(x, z, b, h, m=None, d=.03, k=.035):   # en ramme på veggen rundt et felt på b × h
    q = m or mork; [s.boks((b + 2 * k, d, k), (x, -d / 2, z + w * (h + k) / 2), q, .004) for w in (-1, 1)]; [s.boks((k, d, h), (x + w * (b + k) / 2, -d / 2, z), q, .004) for w in (-1, 1)]
def panel(navn, x, z, b, h, m=None, d=.05, k=.045, ark=None, skruer=True):   # en flat kasse på veggen med et ark foran
    q = m or svartjern; s.boks((b + 2 * k, d, h + 2 * k), (x, -d / 2, z), q, .010); flat(navn, b, h, x, -d - .0015, z, m=ark)
    if skruer: [plate(.010, -d - .001, x + i * (b / 2 + k * .5), z + j * (h / 2 + k * .5), messing, .004) for i in (-1, 1) for j in (-1, 1)]
def knappene(x, z, n, y=-.05, m=None): [D3(kant_(s.dreid([(0, 0), (.022, 0), (.020, .022), (0, .022)], m or bakelitt, 24, (x + .075 * (k - (n - 1) / 2), y, z))), (90, 0, 0)) for k in range(n)]
def kasse_med_hank(x, y, z, b, d, h, m): s.boks((b, d, h), (x, y, z + h / 2), m, .008); s.boks((b + .01, d + .01, .03), (x, y, z + h * .72), svartjern, .003); ring(s, .035, .006, messing, (x, y - d / 2 - .012, z + h * .5), "y", 24)

# ---------- Småting som bare er der for å bli undersøkt, og det alle rommene har ----------
def modulskap(x, z=1.42):   # et lite stålskap på veggen. Modulen ligger inni
    with gruppe("modulskap"): kasse(x, -.0, z, .46, .24, .46, petrol); s.boks((.50, .03, .05), (x, -.245, z + .245), svartjern, .004)
    def dor(): s.boks((.44, .022, .44), (x, -.253, z), petrol, .006); ring(s, .055, .008, messing, (x - .10, -.285, z), "y"); s.ror([(x - .10, -.26, z), (x - .10, -.295, z)], .010, messing); [s.ror([(x - .10 - .05 * math.cos(a), -.285, z - .05 * math.sin(a)), (x - .10 + .05 * math.cos(a), -.285, z + .05 * math.sin(a))], .004, messing) for a in (.5, 2.1)]; flat_ = s.boks((.20, .004, .07), (x + .06, -.266, z + .13), messing, .001)
    with gruppe("luke"): dor()
    with gruppe("luke_ut"): vri_ut(dor, x + .22, -.253, 112)
    with gruppe("modul"): s.boks((.27, .13, .17), (x, -.12, z - .125), messing, .010); [s.boks((.012, .135, .175), (x + w * .10, -.12, z - .125), svartjern, .002) for w in (-1, 1)]; [s.ror([(x - .06 + .04 * k, -.10, z - .04), (x - .06 + .04 * k, -.10, z + .0)], .007, kobber) for k in range(4)]; flat("modul", .17, .085, x, -.1865, z - .125, m=ark_)
    NED["luke_ut"] = "luke"; UTE.append("luke_ut"); HULE.append("modulskap"); HENGSEL["luke"] = None; TAS.append("modul"); global MODUL; MODUL = (x, z)
def veggur(x, z, r=.15, tid=(4, 5)):
    with gruppe("veggur"): kant_(D3(s.dreid([(0, 0), (r + .025, 0), (r + .025, .05), (r, .06), (r, .035), (0, .035)], mork, 64, (x, -.005, z)), (90, 0, 0))); D3(s.dreid([(0, .036), (r, .036)], skive, 64, (x, -.005, z)), (90, 0, 0)); [s.ror([(x + r * .86 * math.sin(a), -.044, z + r * .86 * math.cos(a)), (x + r * .95 * math.sin(a), -.044, z + r * .95 * math.cos(a))], .0035, blekk) for a in np.arange(12) * pi / 6]; [s.ror([(x, -.048, z), (x + l * r * math.sin(a), -.048, z + l * r * math.cos(a))], w, blekk) for l, w, a in ((.52, .006, (tid[0] + tid[1] / 60) * pi / 6), (.80, .004, tid[1] * pi / 30))]
def radiator(x, b=.9):
    with gruppe("radiator"): [s.boks((.060, .11, .58), (x - b / 2 + .07 * (k + .5), -.12, .42), kremmal, .018) for k in range(int(b / .07))]; s.ror([(x - b / 2 - .06, -.12, .62), (x + b / 2 + .02, -.12, .62)], .014, kremmal); s.kule(.028, (x - b / 2 - .06, -.12, .62), rod, 14)
def kopp(x, y, z, m=None): kant_(s.dreid([(0, 0), (.036, 0), (.040, .085), (.036, .085), (.033, .010), (0, .010)], m or hvit, 32, (x, y, z))); ring(s, .024, .005, m or hvit, (x + .050, y, z + .045), "y", 24); s.dreid([(0, .070), (.035, .070)], brun, 24, (x, y, z))
def brannapparat(x, y=-.14):
    with gruppe("brannapparat"): kant_(s.dreid([(0, 0), (.075, 0), (.075, .40), (.03, .47), (0, .47)], rod, 40, (x, y, .42))); s.ror([(x, y, .88), (x, y, .94), (x + .07, y, .96)], .012, svartjern); s.ror(boyd([(x - .02, y, .92), (x - .11, y, .90), (x - .11, y, .62)], .05), .010, svart); s.boks((.08, .005, .12), (x, y - .077, .62), papir, 0)
def potteplante(x, y, z):
    with gruppe("plante"):
        kant_(s.dreid([(0, 0), (.06, 0), (.085, .14), (.075, .14), (.07, .12), (0, .12)], terra, 32, (x, y, z)))
        for k in range(11): a, l = k * 2.4, .10 + .05 * (k % 3); s.ror([(x, y, z + .12), (x + .5 * l * math.cos(a), y + .5 * l * math.sin(a), z + .22 + .02 * (k % 4)), (x + l * math.cos(a), y + l * math.sin(a), z + .17 + .03 * (k % 4))], .008, gress)
def trekasser(x, y, z=0, n=2):
    with gruppe("trekasser"):
        for k in range(n): q = z + .36 * k; X = x + .04 * k; [s.boks((.50 - .05 * k, .018, .105), (X, y - .19, q + .07 + .115 * i), furu, .003) for i in range(3)]; [s.boks((.05, .02, .35), (X + w * (.22 - .025 * k), y - .205, q + .18), furu, .003) for w in (-1, 1)]; s.boks((.48 - .05 * k, .36, .33), (X, y, q + .18), furu, .004)
def globus(x, y, z, r=.15):
    with gruppe("globus"): kant_(s.dreid([(0, 0), (.09, 0), (.08, .02), (.015, .03), (.015, .07), (0, .07)], mork, 32, (x, y, z))); s.kule(r, (x, y, z + .09 + r), tekstur(s.stoff((.1, .2, .3), 0, .4), 9, (.05, .14, .24), (.25, .27, .14), .05), 40); s.ror([(x + (r + .02) * math.sin(a), y, z + .09 + r - (r + .02) * math.cos(a)) for a in np.linspace(0, pi * .93, 20)], .006, messing)
def radio(x, y, z):
    with gruppe("radio"): s.boks((.40, .17, .24), (x, y, z + .125), eik, .015); s.boks((.20, .01, .17), (x - .07, y - .087, z + .125), toy, .003); [D3(kant_(s.dreid([(0, 0), (.022, 0), (.019, .02), (0, .02)], bakelitt, 24, (x + .12, y - .085, z + .07 + .09 * k))), (90, 0, 0)) for k in range(2)]; s.ror([(x + .16, y + .04, z + .24), (x + .26, y + .04, z + .58)], .003, staal)
def kappstokk(x, z=1.75):
    with gruppe("kappe"): s.boks((.44, .025, .09), (x, -.013, z), mork, .005); [s.ror(boyd([(x + q, -.02, z), (x + q, -.08, z - .01), (x + q, -.09, z + .04)], .02), .007, messing) for q in (-.14, .0, .14)]; o = kant_(s.dreid([(.03, 0), (.10, -.06), (.15, -.35), (.19, -.86), (.17, -.86), (.13, -.35), (.02, -.03)], forkletoy, 28, (x, -.13, z + .02))); o.scale = (1, .5, 1)
def plakat(navn, b, h, x, z, kant=True): (ramme(x, z, b, h) if kant else None); s.boks((b, .008, h), (x, -.006, z), ark_, 0); flat(navn, b, h, x, -.0115, z, m=ark_)
def lapp(navn, x, z, b=.13, h=.13, vri=4, y=0): D3(s.boks((b, .003, h), (x, y - .004, z), papir, 0), (0, vri, 0)); flat(navn, b, h, x, y - .0072, z, (0, vri, 0), ark_); s.kule(.007, (x, y - .010, z + h * .42), rod, 10)

# ---------- Lyset ----------
LYS, EMI = {}, []   # LYS: { navn: lamper }. EMI: (stoff, styrke i det første lyset, styrke i det andre)
KRYSS = [((-1.2, -2.3, 2.15), (-1.0, 1.7, 1.25)), ((1.3, -2.3, 2.15), (1.3, 1.7, 1.25)), ((1.0, -1.2, 2.15), (-3.4, -1.0, 1.1)), ((-1.0, -1.4, 2.15), (3.4, -1.5, 1.1)), ((-.9, -.6, 2.15), (-.8, -4.3, 1.1)), ((1.1, -.6, 2.15), (1.2, -4.3, 1.1))]
def grunnlys(W, f): return [(a, m, W, .9, f) for a, m in KRYSS]   # mykt lys mot hver vegg
def lysene(**l):
    """To slags lys: { navn: [(fra, mot, styrke, størrelse, farge)] }."""
    for n, q in l.items():
        LYS[n] = [s.lampe(a, m, w, st, f) for a, m, w, st, f in q]
        for o in LYS[n]: o.visible_camera = False; o.data.spread = rad(110)
def lys(n):
    nr = list(LYS).index(n)
    for k, l in LYS.items(): [setattr(o, "hide_render", k != n) for o in l]
    for m, a, b in EMI: emi(m).default_value = (a, b)[nr]

# ---------- Det som åpner seg, og stedene bildene er tatt fra ----------
SYN = {"foran": ((0, -3.9, 1.62), (0, 1.7, 1.38)), "hoyre": ((-2.6, -1.35, 1.62), (3.4, -1.3, 1.25)), "bak": ((0, 1.0, 1.62), (0, -4.3, 1.25)), "venstre": ((2.6, -1.35, 1.62), (-3.4, -1.3, 1.25))}
ROMBOKS = [(-4.4, -7.2, -.4), (4.4, 4.2, 3.4)]; OYNE_ = [(x, y, z) for z in (1.62, .5, 2.4) for x, y in ((0, -.2), (0, -3.6), (-1.9, .5), (1.6, .8), (-2.4, -1.2), (2.3, -1.2), (-2.3, -3.6), (2.4, -3.4), (.8, -2.4), (-.8, .5), (-2.2, -.1), (2.2, -.1), (1.2, -3.1))]
def paa_vegg(v, x, y, z): a, p = vegg.T[v]; return tuple(Matrix.Translation((*p, 0)) @ Matrix.Rotation(rad(a), 4, "Z") @ Vector((x, y, z)))
FORM = ("MESH", "CURVE", "FONT")
def hjorner(n): bpy.context.view_layer.update(); return [[round(q, 4) for q in FLATER[n].matrix_world @ v.co] for v in FLATER[n].data.vertices]
def ferdig(navn):
    """NED: { åpen: lukket }. UTE: det som ikke vises fra start. TAS: det som blir borte når det tas. LOSE: det nettleseren flytter på, så skyggen ikke blir bakt inn. HULE: det som bakes sammen med det åpne. HENGSEL: punktet noe dreies om. GULV: { gruppe på gulvet: veggen den skal være med på bildet av }. NAER: { navn: (vegg, x, z, bredde) }."""
    MODUL and HENGSEL.__setitem__("luke", paa_vegg(VEGGEN["luke"], MODUL[0] + .22, -.253, 0)); [vis(G[n], False) for n in UTE]; vis([BAKLYS], False); lys(list(LYS)[0]); bpy.context.view_layer.update()
    if "3d" in (hva or []): bak3d(navn); return
    har = lambda n: not hva or n in hva
    def sett(fra, mot, brenn=50, orto=None, b=1920, h=1080): s.se(fra, mot, brenn); s.kam.data.type = "ORTHO" if orto else "PERSP"; s.kam.data.ortho_scale = orto or 6; s.S.render.resolution_x, s.S.render.resolution_y = (b // 2, h // 2) if SNAR else (b, h)
    def rent(fil): s.merker = {}; s.ta(f"{ut}/{fil}"); os.remove(f"{ut}/{fil}.json")
    def mot(v): [vis(G[n], w == v and n not in UTE) for n, w in GULV.items()]; sett(*SYN[v], 19)
    def sluttbilde(ja):
        for n in UTE: vis(G[n], ja)
        for n in NED.values(): vis(G[n], not ja)
        vis([BAKLYS], ja)
    if har("geo"):   # hvilke ark som synes på hvert bilde, og hva nærbildene dekker
        from mathutils.bvhtree import BVHTree
        dg, hvor, biter_, syn = bpy.context.evaluated_depsgraph_get(), {o: k for k, l in G.items() for o in l}, {}, {}
        for o in D:
            if o.type not in FORM or o.hide_render or any(o == q for q in FLATER.values()): continue
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); P, F = biter_.setdefault(GULV.get(hvor.get(o)), ([], [])); k = len(P); P += [o.matrix_world @ v.co for v in me.vertices]; F += [[k + i for i in p.vertices] for p in me.polygons]; bpy.data.meshes.remove(me)
        def tre_(v): P, F = [], []; [(F.extend([[len(P) + i for i in p] for p in f]), P.extend(q)) for k, (q, f) in biter_.items() if k in (None, v)]; return BVHTree.FromPolygons(P, F)   # det som står på gulvet, er bare med på ett av bildene
        T = {v: tre_(v) for v in SYN}
        for n, o in FLATER.items():
            h = [Vector(q) for q in hjorner(n)]; m = sum(h, Vector()) / 4; r = (h[1] - h[0]).cross(h[3] - h[0]).normalized(); syn[n] = []; eier = hvor.get(o)
            for v, (fra, _) in SYN.items():
                if eier in GULV and GULV[eier] != v: continue
                f = Vector(fra)
                if r.dot(f - m) < .12 * (f - m).length: continue
                fri = sum(T[v].ray_cast(f, (q - f).normalized(), (q - f).length - .012)[0] is None for q in (m, *(m.lerp(p, .8) for p in h)))
                if fri >= 4: syn[n].append(v)
        json.dump(dict(rom=navn, lys=list(LYS), syn={k: [*a, *b] for k, (a, b) in SYN.items()}, flater={n: dict(h=hjorner(n), vegger=syn[n], eier=hvor.get(FLATER[n])) for n in FLATER}, veggen=VEGGEN, gulv=GULV, ned=NED, ute=[n for n in UTE if n not in NED], tas=TAS, naer={k: list(v) for k, v in NAER.items()}, naerskjul=NAERSKJUL, vegg={v: [a, *p] for v, (a, p) in vegg.T.items()}, bok=getattr(s, "bok", {})), open(f"{ut}/geo.json", "w"))
    for ja in (False, True):
        if ja: sluttbilde(True)
        for l in LYS:
            if har("ut" if ja else "vegger"): lys(l); [(mot(v), ja and [vis(G[n], GULV.get(n) == v) for n in UTE if n in GULV], rent(f"{'ut-' if ja else ''}{v}-{l}")) for v in SYN]
        if ja and har("ut"):   # når det som kan tas, er tatt
            [vis(G[n], False) for n in TAS]; [(lys(l), mot(v), [vis(G[n], GULV.get(n) == v) for n in UTE if n in GULV], rent(f"tom-{v}-{l}")) for l in LYS for v in SYN if v in [VEGGEN.get(n) for n in TAS]]; [vis(G[n], True) for n in TAS]
        if ja: sluttbilde(False)
    if har("naer"):
        for n, (v, x, z, b, *l) in NAER.items():
            bort = [o for k, q in G.items() for o in q if (VEGGEN.get(k) != v or k in NAERSKJUL.get(n, ())) and not o.hide_render]; vis(bort, False); lys(l[0] if l else list(LYS)[-1]); sett(paa_vegg(v, x, -NAERFRA.get(n, 1.6), z), paa_vegg(v, x, 0, z), orto=b); rent("n-" + n); vis(bort, True)

# ---------- 3D ----------
def bak3d(navn):
    """Som laas_maskin3d.py: lyset bakes inn to ganger, og flatene skrives til rom3d.json og rom3d.bin."""
    global fram, hvor, alle, grupper, OYNE, t0, bmesh, BVHTree
    import bmesh as bmesh_; from mathutils.bvhtree import BVHTree as BVHTree_
    bmesh, BVHTree, t0 = bmesh_, BVHTree_, time.time(); fram = lambda *a: print("OBS3D", navn, round(time.time() - t0), *a, flush=True); hvor = {o.name: k for k, l in G.items() for o in l}; alle = [o for o in D if o.type in FORM and o not in FLATER.values()]; grupper = {}
    for o in alle: grupper.setdefault(hvor.get(o.name) or "skall", []).append(o)
    vis(list(FLATER.values()), False)   # arkene legges oppå av nettleseren, så under dem bakes det hvitt
    under = {}
    for n, o in FLATER.items(): o.hide_render = n in USYNLIGE; o.hide_render or (alle.append(o), grupper.setdefault(hvor.get(o.name) or "skall", []).append(o))
    for o in alle:
        if o.type == "CURVE": o.data.bevel_resolution = 1
        if o.type == "FONT": o.data.resolution_u = 2; o.data.extrude = 0
        for m in o.modifiers:
            if m.type == "BEVEL": m.segments = 2 if m.width > .015 else 1
    _f = open(REPO + "/laas3d.py").read(); del_ = lambda a, b: _f[_f.index(a):_f.index(b)]; exec(del_("# ---------- Stoffene bruker", "# Globusene kan"), globals()); exec(del_("# ---------- Flatene", "# ---------- Tre sett"), globals()); globals()["OYNE"] = [Vector(q) for q in OYNE_]; globals()["HELE"] = [*HELE_, *LOSE]
    noder, biter, lag = [], [], 0; AAPENT = [k for k in grupper if k in UTE]; TING = [k for k in grupper if k != "skall" and k not in AAPENT]; alt = lambda n: [o for k in n for o in grupper[k]]; [vis(alt(AAPENT), False)]
    LOS = [k for k in (*LOSE, *TAS) if k in grupper]; HUL = [k for k in HULE if k in grupper and k not in LOS]; N1 = list(LYS)
    for fil, navnene in (("skall", ["skall"]), ("ting", [k for k in TING if k not in (*HUL, *LOS)]), ("aapent", [*AAPENT, *HUL, *LOS])):
        apent = fil == "aapent"; vis([o for o in alle], True); vis([BAKLYS], apent); vis(alt(AAPENT), apent); vis(alt([k for k in NED.values() if k in grupper]), not apent); vis(alt(LOS), apent); bpy.context.view_layer.update()
        T = tre(); o, FW = samle(navnene, T); vis(alt(navnene), False); pakk(o, FW, "CONCAVE" if fil == "skall" else "AABB")
        for k_, l_ in enumerate(N1): lys(l_); bak(o, f"{fil}-{l_}", (1024 if SNAR else 4096) // (2 if apent else 1) // (2 if k_ == 0 else 1))   # det lyse bildet er størst
        me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); lt = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get("loops", lt); pt = np.empty(n, np.int32); me.loop_triangles.foreach_get("polygon_index", pt); nr = np.empty(len(me.polygons), np.int32); me.attributes["nr"].data.foreach_get("value", nr); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); lt = lt.reshape(-1, 3)
        for i, nv in enumerate(navnene):
            t = lt[nr[pt] == i].ravel()
            if len(t): q = np.hstack([P[lv[t]], uv[t]]); u, inv = np.unique(np.round(q, 5), axis=0, return_inverse=True); biter.append((nv, lag, u, inv.ravel()))
        vis([o], False); lag += 1
    LO, HI = (np.array(q) for q in ROMBOKS); ut_ = open(f"{ut}/rom3d.bin", "wb"); pos = [0]
    def skriv(a): b = a.tobytes(); b += b"\0" * (-len(b) % 4); ut_.write(b); p = pos[0]; pos[0] += len(b); return p
    for nv, lag, u, inv in biter:
        p = np.clip(np.round((u[:, :3] - LO) / (HI - LO) * 65535), 0, 65535).astype(np.uint16); p = p[:, [0, 2, 1]]; p[:, 2] = 65535 - p[:, 2]; a, b = u[:, :3].min(0), u[:, :3].max(0)
        noder.append(dict(n=nv, lag=lag, p=skriv(np.hstack([p, np.zeros((len(p), 1), np.uint16)])), t=skriv(np.clip(np.round(u[:, 3:] * 65535), 0, 65535).astype(np.uint16)), antall=len(u), i=skriv(inv.astype(np.uint32)), flater=len(inv), boks=[round(float(q), 3) for q in (*a, *b)]))
    ut_.close(); kam = {}
    for n, (v, x, z, b, *_) in NAER.items(): a = b * 30 / 36; kam[n] = [round(q, 3) for q in (*paa_vegg(v, x, -min(a, 2.6) - .1, min(2.5, max(.5, z))), *paa_vegg(v, x, 0, z), 30)]
    json.dump(dict(fra=LO.tolist(), til=HI.tolist(), noder=noder, flater={n: hjorner(n) for n in FLATER}, hengsler={k: [round(float(q), 4) for q in v] for k, v in HENGSEL.items()}, lamper=[], kamera=kam), open(f"{ut}/rom3d.json", "w")); fram("ferdig", pos[0] // 1024, "kB", sum(q["flater"] for q in noder) // 3, "trekanter")
HELE_, USYNLIGE = [], []   # HELE_: det som dreies rundt, så baksiden må være med. USYNLIGE: ark som bare er hjørner
