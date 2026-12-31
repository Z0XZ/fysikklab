"""Maskinen, rom 5 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet): rommet på fire bilder før og etter at maskinen går, det som åpner seg, og nærbildene. bygg/laas_maskin.py gjør dem om til WebP i film/laas/maskin/.
3D-rommet lages av det samme rommet i laas_maskin3d.py.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas_maskin.py -- UTMAPPE [vegger,ut,gang,hjertet,sjakt,skinne,tank,ringen,pult,hylle,reserve,deler]

Alt som er trykt, skrevet eller ulikt fra gruppe til gruppe (skiltene, lysbildene, viserne, vannet, vinduet …), er blanke ark her. Nettleseren tegner innholdet (js/spill/laas-maskin-bilder.js). FLATER er arkene.
Meter, x mot høyre, y mot veggen foran, z opp. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import os, sys
KILDE = os.path.dirname(os.path.abspath(__file__)); exec(open(KILDE + "/laas_moerke.py").read().split("\n# ---------- Rommet ----------")[0])

# ---------- Stoffer ----------
mur = murstein(s, .24, .075, (.150, .062, .040), (.235, .105, .066), (.105, .095, .085)); next(q for q in mur.node_tree.nodes if q.type == "TEX_BRICK").inputs["Mortar Size"].default_value = .007
blaamal = tekstur(s.stoff((.05, .09, .13), .1, .42), 2, (.034, .070, .100), (.050, .095, .132), .05); heller = [tekstur(s.stoff((.1, .1, .1), 0, .55), 2.2, a, b, .1) for a, b in (((.070, .072, .078), (.108, .110, .115)), ((.090, .090, .094), (.130, .130, .132)))]
bronse = tekstur(s.stoff((.45, .25, .10), .9, .38), 3, (.36, .19, .075), (.52, .30, .12), .05); blykloss = tekstur(s.stoff((.2, .2, .2), .4, .5), 5, (.155, .165, .185), (.265, .280, .305), .08); alu = s.stoff((.66, .67, .69), .9, .35); tau = s.stoff((.46, .36, .22), 0, .9); vannb = s.stoff((.10, .30, .46), 0, .10); gress = s.stoff((.05, .16, .05), 0, .7); terra = s.stoff((.42, .15, .07), 0, .8)
glod = s.lys_stoff((1, .72, .30), .5); lampelys = s.lys_stoff((1, .90, .72), 1.5); bordlys = s.lys_stoff((.96, .98, 1), 1.0); gronnlys = s.lys_stoff((.25, 1, .35), .4); lyspaere = s.lys_stoff((1, .93, .78), .6)
statuslys = s.lys_stoff((.25, 1, .35), .06)
def egetlys(f): m = s.stoff((.86, .85, .80), 0, .85); p = m.node_tree.nodes["Principled BSDF"].inputs; p["Specular IOR Level"].default_value = .15; p["Emission Color"].default_value = (*f, 1); p["Emission Strength"].default_value = 0; return m
sporlys, vinduslys = egetlys((1, .98, .92)), egetlys((1, .86, .58))   # arkene i ringen og vinduet lyser når maskinen går
MAAL = dict(ringskilt=(900, 460), skala=(200, 2100), proeve=(700, 860), spoleskilt=(1000, 560), vannglass=(240, 1000), termometer=(220, 900), hoyde=(200, 900), skinneskilt=(1000, 420), tegning=(2000, 1080), dato=(1000, 420), regler=(1300, 1000), kalender=(800, 1000), brev=(1000, 1400))
def ark(navn, b, x, y, z, vri=(0, 0, 0), m=None): B, H = MAAL.get(navn, (1, 1)); return blad(navn, b, b * H / B, x, y, z, vri, m)
def usynlig(navn, b, h, x, y, z):   # bare fire hjørner. Nettleseren tegner på det som ligger bak
    o = s.flate([(-b / 2, 0, -h / 2), (b / 2, 0, -h / 2), (b / 2, 0, h / 2), (-b / 2, 0, h / 2)], []); o.location = (x, y, z); FLATER[navn] = o; return o
def rund(navn, R, x, y, z, m, n=64): o = s.flate([(R * math.cos(q), 0, R * math.sin(q)) for q in np.linspace(0, math.tau, n + 1)[:-1]], [tuple(range(n))], m); o.location = (x, y, z); usynlig(navn, 2 * R, 2 * R, x, y - .001, z)
def maaler_(navn, x, y, z, R, *a):   # måler uten viser
    with gruppe("_" + navn): maaler(x, y, z, R, *a, viser="_viser")
    [D.remove(o, do_unlink=True) for o in G.pop("_viser")]; l = G.pop("_" + navn); usynlig(navn, 2 * R, 2 * R, x, y - .075, z); return l
def kasse(x, y, z, B, D_, H, m, d=.02):   # et åpent skap: bakvegg, sider, bunn og topp. y er bakveggen, og åpningen vender mot oss
    s.boks((B, d, H), (x, y - d / 2, z), m, 0); [s.boks((d, D_, H - 2 * d), (x + w * (B - d) / 2, y - D_ / 2, z), m, .003) for w in (-1, 1)]; [s.boks((B, D_, d), (x, y - D_ / 2, z + w * (H - d) / 2), m, .003) for w in (-1, 1)]
def delen(n, x, z, dy, m=None):
    """En av de fire delene, sett forfra. m: støpejern, for reservedelene."""
    a = m or messing
    if n == "hjul": ring(s, .086, .013, a, (x, dy - .012, z), "y"); [s.ror([(x, dy - .012, z), (x + .08 * math.cos(q), dy - .012, z + .08 * math.sin(q))], .007, a) for q in np.arange(6) * pi / 3]; flens([(0, 0), (.022, 0), (.022, .04), (0, .04)], a, x, dy + .005, z, 24)
    if n == "spole": [D3(kant_(s.dreid([(0, 0), (.085, 0), (.085, .012), (0, .012)], a, 48, (x + q, dy - .045, z))), (0, 90, 0)) for q in (-.078, .066)]; [ring(s, .060, .0062, m or kobber, (x - .0605 + .0121 * k, dy - .045, z), "x") for k in range(11)]; s.ror([(x - .10, dy - .045, z), (x + .10, dy - .045, z)], .012, a)
    if n == "linse": ring(s, .084, .011, a, (x, dy - .010, z), "y"); o = s.kule(.078, (x, dy - .010, z), linseglass, 24); o.scale = (1, .28, 1)
    if n == "kapsel": kant_(s.dreid([(0, 0), (.044, 0), (.044, .13), (.052, .13), (.052, .165), (0, .165)], m or blykloss, 36, (x, dy - .040, z - .085))); ring(s, .045, .004, a, (x, dy - .040, z - .03), "z")
linseglass = s.stoff((.45, .62, .70), .1, .05)
def flens(profil, m, x, y, z, n=96): return D3(kant_(s.dreid(profil, m, n, (x, y, z))), (90, 0, 0))   # dreid form som stikker ut fra veggen. Høyden i profilen måles mot oss
def bolter(R, n, x, y, z, m, r=.014, fra=0.): [plate(r, y, x + R * math.cos(a), z + R * math.sin(a), m, .018) for a in np.linspace(fra, fra + math.tau, n + 1)[:-1]]
def papirlapp(navn, b, x, y, z, vri=0): h = b * MAAL[navn][1] / MAAL[navn][0]; D3(s.boks((b, .004, h), (x, y, z), papir, 0), (0, vri, 0)); ark(navn, b, x, y - .0035, z, (0, vri, 0)); s.kule(.008, (x, y - .008, z + h * .44), rod, 10)

# ---------- Rommet ----------
UX = 2.62   # døra til trappa
for v, b in (("foran", 7.0), ("bak", 7.0), ("venstre", 6.2), ("hoyre", 6.2)):
    with vegg(v):
        for a, c in ((-3.5, UX - .49), (UX + .49, 3.5)) if v == "bak" else ((-b / 2, b / 2),): x, w = (a + c) / 2, c - a; s.boks((w, .2, 1.70), (x, .11, 1.95), mur, 0); s.boks((w, .2, 1.12), (x, .09, .55), blaamal, 0); s.boks((w, .05, .05), (x, -.015, 1.125), messing, .006); s.boks((w, .04, .12), (x, -.026, .061), jern, .006)
        if v == "bak": s.boks((.98, .2, .60), (UX, .11, 2.50), mur, 0)
[s.boks((.677, .597, .03), (-3.06 + .68 * i, -4.0 + .60 * j, -.016), heller[(i + j) % 2], .003) for i in range(10) for j in range(10)]; s.boks((7.0, 6.4, .06), (0, YM, -.06), svart, 0); s.boks((7.0, 6.4, .1), (0, YM, TAK + .05), taktak, 0); [s.boks((6.9, .12, .15), (0, y, TAK - .076), jern, .01) for y in (-2.9, .3)]
with gruppe("gulvring"): [ring(s, R, .011, messing, (0, -1.3, .001), "z") for R in (1.25, 1.02)]; [s.boks((.17, .016, .008), (1.135 * math.cos(a), -1.3 + 1.135 * math.sin(a), .004), messing, 0).__setattr__("rotation_euler", (0, 0, a)) for a in np.arange(8) * pi / 4]
with gruppe("roer"): [s.ror(boyd([(-3.25, y, z), (x, y, z), (x, 1.62, z)], .12), r, m) for y, z, x, r, m in ((-2.3, 2.62, 2.4, .035, kobber), (-2.42, 2.62, 2.3, .024, staal))]

# ---------- Foran: drivhjulet, porten med årsringen, spolen med kjølevannet ----------
PZ = 1.40
with vegg("foran"):
    with gruppe("port"):
        flens([(.93, 0), (1.29, 0), (1.29, .15), (1.25, .20), (.97, .20), (.93, .15)], jern, 0, .02, PZ, 128); ring(s, 1.272, .022, messing, (0, -.178, PZ), "y"); ring(s, .955, .022, messing, (0, -.178, PZ), "y"); bolter(1.205, 32, 0, -.176, PZ, messing, .010, .098)
        flens([(.76, 0), (.94, 0), (.94, .10), (.90, .13), (.78, .13), (.76, .10)], bronse, 0, .0, PZ, 128); [s.boks((.12, .14, .22), (-.935, -.17, PZ + q), messing, .015) for q in (-.42, .42)]; bolter(.85, 16, 0, -.128, PZ, jern, .015, .19)
    with gruppe("vindu"): rund("vindu", .765, 0, -.055, PZ, vinduslys, 96)
    with gruppe("rattet"): RX, RZ = .83, PZ - .344; ring(s, .105, .013, messing, (RX, -.235, RZ), "y"); [s.ror([(RX - .1 * math.cos(a), -.235, RZ - .1 * math.sin(a)), (RX + .1 * math.cos(a), -.235, RZ + .1 * math.sin(a))], .008, messing) for a in (.3, 1.35, 2.4)]; s.ror([(RX, -.12, RZ), (RX, -.245, RZ)], .018, staal)
    SP = [(1.11 * math.cos(a), PZ + 1.11 * math.sin(a)) for a in [pi / 2 + k * pi / 4 for k in range(8)]]   # ruta øverst er nummer 0, så mot klokka
    with gruppe("aarsring"): [(plate(.112, -.182, x, z, svart, .008), rund(f"spor{k}", .108, x, -.1925, z, sporlys, 40), ring(s, .118, .012, messing, (x, -.190, z), "y")) for k, (x, z) in enumerate(SP)]
    with gruppe("merket"): [(plate(.062, -.130, .85 * math.cos(a), PZ + .85 * math.sin(a), messing, .006), rund(f"merke{k}", .054, .85 * math.cos(a), -.1375, PZ + .85 * math.sin(a), ark_, 32)) for k in range(8) for a in (pi / 2 + k * pi / 4,)]   # et lite emaljeskilt innenfor hver rute
    with gruppe("trinn"): s.boks((1.46, .50, .10), (0, -.47, .051), jern, .008); [s.boks((1.40, .022, .012), (0, -.27 - .066 * k, .104), staal, .002) for k in range(7)]
    with gruppe("ringskilt"): s.boks((.36, .012, .19), (1.62, -.012, .80), messing, .003); ark("ringskilt", .35, 1.62, -.0195, .80)
    hx, hz, HR = -2.12, 1.02, .55
    with gruppe("hjulstativ"): [(s.ror([(hx + w * .34, y, .05), (hx, y, hz)], .030, jern), s.boks((.86, .09, .05), (hx, y, .026), jern, .006)) for y in (-.20, -.56) for w in (-1, 1)]; s.ror([(hx, -.02, hz), (hx, -.66, hz)], .030, staal); [flens([(0, 0), (.06, 0), (.06, .05), (0, .05)], bronse, hx, y, hz, 32) for y in (-.175, -.535)]
    with gruppe("drivhjul"):
        flens([(.49, 0), (HR, 0), (HR, .11), (.49, .11), (.49, 0)], jern, hx, -.32, hz, 96); ring(s, HR - .004, .012, messing, (hx, -.375, hz), "y"); flens([(0, 0), (.09, 0), (.09, .15), (0, .15)], messing, hx, -.30, hz, 40); [s.ror([(hx + .07 * math.cos(a), -.375, hz + .07 * math.sin(a)), (hx + .50 * math.cos(a), -.375, hz + .50 * math.sin(a))], .021, bronse) for a in np.arange(6) * pi / 3 + .26]; flens([(0, 0), (.035, 0), (.035, .07), (.055, .072), (.055, .08), (0, .08)], eik, hx, -.455, hz, 32)
    lx, LH = -3.12, 1.80
    with gruppe("sjakt"): [s.boks((.03, .03, 2.52), (lx - .058 + w * .13, -.42, 1.26), staal, .003) for w in (-1, 1)]; s.boks((.42, .30, .05), (lx, -.42, .030), jern, .006); s.boks((.42, .10, .05), (lx, -.42, 2.545), jern, .006); [flens([(0, 0), (.06, 0), (.045, .015), (.06, .03), (0, .03)], messing, x, -.445, 2.45, 36) for x in (lx, hx + .06)]; s.boks((1.40, .05, .04), ((lx + hx) / 2, -.42, 2.60), jern, .006); s.boks((.04, .42, .04), (hx + .16, -.21, 2.60), jern, .004)
    with gruppe("tauet"): s.ror([(hx + .035, -.46, hz + .02), (hx + .118, -.46, 2.45), *[(hx + .06 + .058 * math.cos(a), -.46, 2.45 + .058 * math.sin(a)) for a in np.linspace(0, pi / 2, 7)], *[(lx + .058 * math.cos(a), -.46, 2.45 + .058 * math.sin(a)) for a in np.linspace(pi / 2, pi, 7)], (lx - .058, -.46, 2.425)], .007, tau)
    with gruppe("snor"): s.ror([(lx - .058, -.46, 2.425), (lx - .058, -.46, LH + .385)], .007, tau)
    with gruppe("lodd"): kant_(s.dreid([(0, 0), (.095, 0), (.095, .24), (.06, .27), (0, .27)], bly, 36, (lx - .058, -.46, LH + .055))); ring(s, .030, .008, staal, (lx - .058, -.46, LH + .35), "y"); s.boks((.11, .006, .07), (lx - .058, -.5575, LH + .17), papir, .001); blad("loddlapp", .11, .07, lx - .058, -.5612, LH + .17)
    with gruppe("skala"): s.boks((.215, .012, 2.10), (lx + .29, -.055, 1.055), eik, .003); ark("skala", .20, lx + .29, -.063, 1.055)
    with gruppe("proeve"): papirlapp("proeve", .25, -1.50, -.006, 2.02, 2)
    with gruppe("energimaaler"): maaler_("energi", -2.42, -.01, 2.05, .13, "J", .0, ("0", "100", "200", "300", "400"))
    with gruppe("proevelodd"): kant_(s.dreid([(0, 0), (.07, 0), (.07, .15), (.045, .17), (0, .17)], bly, 32, (-1.52, -.36, .002))); ring(s, .024, .006, staal, (-1.52, -.36, .19), "y"); s.boks((.09, .006, .055), (-1.52, -.433, .085), papir, .001); blad("proevelapp", .09, .055, -1.52, -.4365, .085)
    cx, cy = 1.98, -.44
    with gruppe("spole"):
        s.boks((.82, .70, .28), (cx, cy, .145), jern, .012); s.ror([(cx, cy, .29), (cx, cy, 1.34)], .13, staal); [kant_(s.dreid([(0, 0), (.335, 0), (.335, .04), (0, .04)], bakelitt, 64, (cx, cy, z))) for z in (.30, 1.24)]; [ring(s, .262, .0225, kobber, (cx, cy, .364 + .0445 * k), "z") for k in range(20)]; [s.kule(.026, (cx + w * .22, cy - .10, 1.30), m, 16) for w, m in ((-1, rod), (1, blaa))]
        [s.ror(boyd([(cx + w * .22, cy - .10, 1.30), (cx + w * .22, cy - .10, 1.52), (cx + w * .22, -.10, 1.52), (cx + w * .22, -.10, 1.80)], .06), .010, ledn[0 if w < 0 else 3]) for w in (-1, 1)]
    with gruppe("spoleskilt"): s.boks((.40, .012, .224), (cx, cy - .356, .150), messing, .002); ark("spoleskilt", .39, cx, cy - .3635, .150)
    with gruppe("maalere"): s.boks((.76, .05, .40), (cx, -.03, 1.98), mork, .010); maaler_("volt", cx - .18, -.055, 1.98, .125, "V", .55, ("0", "50", "100", "150", "200")); maaler_("ampere", cx + .18, -.055, 1.98, .125, "A", .50, ("0", "", "5", "", "10"))
    vx = 2.95
    with gruppe("vanntank"): s.boks((.50, .46, .06), (vx, -.32, 1.00), jern, .008); [s.boks((.05, .05, .97), (vx + a * .20, -.32 + b * .18, .485), jern, .004) for a in (-1, 1) for b in (-1, 1)]; kant_(s.dreid([(0, 0), (.19, 0), (.19, .56), (.15, .62), (0, .62)], kobber, 64, (vx, -.32, 1.031))); [ring(s, .191, .008, messing, (vx, -.32, z), "z") for z in (1.08, 1.54)]; s.ror([(vx, -.32, 1.64), (vx, -.32, 1.70)], .03, messing)
    with gruppe("vannglass"): s.boks((.125, .03, .47), (vx - .05, -.517, 1.31), messing, .004); ark("vannglass", .105, vx - .05, -.5335, 1.31)
    with gruppe("termometer"): s.boks((.095, .02, .36), (vx + .085, -.510, 1.31), eik, .003); ark("termometer", .085, vx + .085, -.5215, 1.31)
    with gruppe("spring"): s.ror(boyd([(vx - .02, 0, 2.02), (vx - .02, -.32, 2.02), (vx - .02, -.32, 1.80)], .05), .016, messing); ring(s, .045, .008, rod, (vx - .02, -.17, 2.09), "z"); s.ror([(vx - .02, -.17, 2.02), (vx - .02, -.17, 2.09)], .008, messing)
    with gruppe("pumpe"): s.boks((.30, .26, .05), (vx, -.32, .14), jern, .005); D3(kant_(s.dreid([(0, -.10), (.085, -.10), (.085, .10), (0, .10)], gronn, 40, (vx, -.32, .27))), (0, 90, 0)); D3(kant_(s.dreid([(0, 0), (.055, 0), (.055, .05), (0, .05)], messing, 32, (vx - .10, -.32, .27))), (0, -90, 0)); s.ror(boyd([(vx - .15, -.32, .27), (vx - .36, -.32, .27), (vx - .36, -.32, .45), (cx + .27, -.42, .45)], .05), .016, kobber); s.ror([(vx + .02, -.32, .35), (vx + .02, -.32, .98)], .016, kobber)

# ---------- Venstre: skinna med lampevogna, og arbeidstegningen ----------
with vegg("venstre"):
    SZ, SY = .98, -.40; RX0, RX1, RH = -2.55, -1.35, .42   # skinna er flat fra RX1 og stiger mykt mot venstre
    zr = lambda x: SZ + (0 if x >= RX1 else RH * (lambda u: u * u * (3 - 2 * u) * .55 + .45 * u * u)((RX1 - x) / (RX1 - RX0)))
    with gruppe("skinne"):
        X = [*np.linspace(RX0, RX1, 30), 2.15]; P = [(x, SY + w * .07, zr(x) + q) for x in X for w, q in ((-1, -.10), (1, -.10), (0, 0))]; s.flate(P, [f for i in range(len(X) - 1) for k in range(3) for f in [(3 * i + k, 3 * i + (k + 1) % 3, 3 * i + 3 + (k + 1) % 3, 3 * i + 3 + k)]] + [(0, 2, 1), (3 * len(X) - 3, 3 * len(X) - 2, 3 * len(X) - 1)], alu)
        for x in (-2.35, -1.25, .4, 1.95): h = zr(x) - .10; s.ror([(x, SY, .02), (x, SY, h + .01)], .024, jern); s.boks((.10, .42, .035), (x, SY, .019), jern, .004)
    def vogn(x, L, m, navn):
        a, z, f_ = 0, zr(x), set(D)
        for w in (-1, 1): D3(s.boks((L, .012, .13), (x, SY + w * .048, z - .035), m, .003), (w * 35, -a, 0))
        D3(s.boks((L, .10, .025), (x, SY, z + .035), m, .004), (0, -a, 0)); D3(s.boks((.10, .006, .05), (x, SY - .103, z - .02), papir, .001), (0, -a, 0)); blad(navn, .10, .05, x, SY - .1065, z - .02)
        return lambda: (bpy.context.view_layer.update(), [setattr(o, "matrix_world", Matrix.Translation((x, SY, z)) @ Matrix.Rotation(-math.atan2(zr(x + .02) - zr(x - .02), .04), 4, "Y") @ Matrix.Translation((-x, -SY, -z)) @ o.matrix_world) for o in D if o not in f_])   # legger vogna langs skinna
    VA = next(x for x in np.arange(RX1, RX0, -.002) if zr(x) >= SZ + .204)   # 20,4 cm over den flate delen
    with gruppe("vogna"): vogn(VA, .24, rod, "vognlapp")()
    with gruppe("lampevogn"):
        x = .15; vogn(x, .30, blaa, "lampelapp"); s.boks((.10, .09, .08), (x, SY, SZ + .088), bakelitt, .006); s.kule(.050, (x, SY, SZ + .180), lyspaere, 24); D3(s.dreid([(.03, -.06), (.085, .0), (.10, .06), (.092, .06), (.078, .004), (.03, -.05)], messing, 40, (x - .02, SY, SZ + .180)), (0, 90, 0))
    with gruppe("dokk"): dx_ = 1.92; s.boks((.10, .26, .42), (dx_ + .12, SY, SZ + .14), jern, .010); s.boks((.05, .16, .16), (dx_ + .05, SY, SZ + .17), s.stoff((.42, .26, .12), 0, .95), .01); [s.boks((.16, .02, .03), (dx_ - .02, SY + w * .10, SZ + .05), messing, .004) for w in (-1, 1)]; s.ror(boyd([(dx_ + .17, SY, SZ + .20), (dx_ + .55, SY, SZ + .20), (dx_ + .55, -.06, SZ + .20)], .08), .026, kobber)
    with gruppe("hoydeskala"): s.boks((.115, .012, .47), (VA - .22, -.012, SZ + .20), eik, .002); ark("hoyde", .10, VA - .22, -.0195, SZ + .20)
    with gruppe("skinneskilt"): s.boks((.60, .012, .252), (1.20, -.012, 1.36), hvit, .002); ark("skinneskilt", .59, 1.20, -.0195, 1.36)
    with gruppe("blaaser"): s.boks((.36, .30, .30), (-.55, -.34, .165), gronn, .02); [s.boks((.26, .006, .014), (-.55, -.494, .10 + .035 * k), svart, .001) for k in range(5)]; s.ror(boyd([(-.42, -.34, .31), (-.42, -.34, .60), (-.20, -.40, .60), (-.20, -.40, .885)], .07), .022, svart)
    with gruppe("tegning"): s.boks((2.04, .02, 1.12), (.05, -.012, 2.04), mork, .004); ark("tegning", 1.98, .05, -.024, 2.04)
    with gruppe("verktoy"):
        s.boks((.92, .025, .60), (-1.95, -.014, 2.02), petrol, .006); [s.ror([(-2.32 + .13 * k, -.045, 2.22), (-2.32 + .13 * k, -.045, 2.02 - .03 * k)], .011, staal) for k in range(4)]; [s.boks((.03, .03, .13), (-2.32 + .13 * k, -.045, 1.95 - .03 * k), (rod, eik)[k % 2], .008) for k in range(4)]; s.ror([(-1.72, -.045, 1.84), (-1.72, -.045, 2.16)], .013, eik); s.boks((.15, .04, .05), (-1.72, -.05, 2.18), jern, .006); ring(s, .05, .009, staal, (-1.58, -.04, 2.16), "y"); s.ror([(-1.58, -.04, 2.11), (-1.58, -.04, 1.86)], .010, staal)
    with gruppe("trekasse"): s.boks((.52, .34, .34), (1.18, -.36, .175), eik, .008); [s.boks((.54, .36, .035), (1.18, -.36, z), mork, .004) for z in (.07, .28)]
    with gruppe("spann"): [(kant_(s.dreid([(0, 0), (.085, 0), (.085, .17), (0, .17)], m, 32, (x, y, .001))), s.dreid([(0, 0), (.075, 0), (.075, .006), (0, .006)], m2, 32, (x, y, .172))) for x, y, m, m2 in ((-1.62, -.30, staal, blaamal), (-1.84, -.24, staal, rod))]

# ---------- Høyre: Hjertet, styrepulten, datoverket og kalenderen ----------
with vegg("hoyre"):
    H0, HZ = -1.62, 1.50; HB = .272
    with gruppe("hjertet"): s.boks((2.12, .16, 1.00), (H0, -.08, HZ), blaamal, .015); [s.boks(a, (H0 + c, -.175, HZ + d), messing, .004) for a, c, d in (((2.14, .03, .035), 0, .49), ((2.14, .03, .035), 0, -.49), ((.035, .03, .94), 1.052, 0), ((.035, .03, .94), -1.052, 0))]; s.boks((2.06, .006, .024), (H0, -.1635, HZ + .21), kobber, 0); s.boks((HB * 2, .006, .024), (H0 + .02, -.1635, HZ - .22), kobber, 0); skilt("Hjertet", H0 - .70, -.167, HZ - .30, .40, .085, papir)
    X = [H0 + HB * (k - 3) for k in range(7)]
    with gruppe("hjertelys"): [plate(.026, -.16, H0 + .62 + .11 * k, HZ - .30, statuslys, .014) for k in range(3)]
    with gruppe("energiskilt"): [(s.boks((.232, .016, .232), (x, -.172, z), messing, .003), blad(f"rute{k}", .222, .222, x, -.1815, z)) for k, (x, z) in enumerate(((X[0], HZ + .21), (X[2], HZ + .21), (X[4], HZ + .21), (X[6], HZ + .21), (X[2] + .02, HZ - .22), (X[4] + .02, HZ - .22)))]
    with gruppe("plasser"): [flens([(0, 0), (.122, 0), (.122, .022), (.108, .022), (.108, .008), (0, .008)], staal, x, -.1605, z, 48) for x, z in ((X[1], HZ + .21), (X[3], HZ + .21), (X[5], HZ + .21), (X[3] + .02, HZ - .22))]
    dy = -.19
    PLASS = dict(hjul=(X[1], HZ + .21), spole=(X[3], HZ + .21), linse=(X[5], HZ + .21), kapsel=(X[3] + .02, HZ - .22))
    for n, (x, z) in PLASS.items():
        with gruppe("del_" + n): delen(n, x, z, dy)
    with gruppe("brikkebrett"): s.boks((2.00, .17, .03), (H0, -.255, .955), mork, .004); s.boks((2.00, .02, .05), (H0, -.332, .975), mork, .003); [s.boks((.03, .20, .05), (H0 + w * .8, -.17, .925), jern, .003) for w in (-1, 1)]
    for k in range(8):
        with gruppe(f"brikke{k}"): x = H0 - .84 + .24 * k; D3(s.boks((.19, .012, .17), (x, -.235, 1.058), messing, .002), (-14, 0, 0)); blad(f"brikke{k}", .18, .16, x, -.235 - .0085 * math.cos(rad(14)), 1.058 + .0085 * math.sin(rad(14)), (-14, 0, 0))
    PX = .85
    with gruppe("pult"): s.boks((1.60, .56, .84), (PX, -.31, .43), blaamal, .012); [s.boks((.72, .012, .60), (PX + w * .39, -.592, .44), petrol, .004) for w in (-1, 1)]; s.flate([(PX - .80, -.62, .88), (PX + .80, -.62, .88), (PX + .80, -.05, 1.10), (PX - .80, -.05, 1.10), (PX - .80, -.62, .852), (PX + .80, -.62, .852), (PX + .80, -.05, .852), (PX - .80, -.05, .852)], [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], mork)
    T_ = math.degrees(math.atan2(.22, .57)); zp = lambda y: .88 + (y + .62) * .22 / .57
    with gruppe("returhjul"): s.boks((.40, .10, .13), (PX - .53, -.27, zp(-.27) + .045), gronn, .010); [hjul(PX - .645 + .115 * k, -.310, zp(-.27) + .055, .046, messing) for k in range(3)]; s.boks((.36, .006, .055), (PX - .53, -.4585, zp(-.44) + .012), messing, .001); skrift("Døgn borte", .036, blekk, PX - .53, -.4625, zp(-.44) + .002)
    with gruppe("brytere"): [(kant_(s.dreid([(0, 0), (.030, 0), (.030, .020), (0, .020)], messing, 28, (PX - .20 + .155 * k, -.27, zp(-.27) - .002))), s.boks((.135, .012, .042), (PX - .20 + .155 * k, -.45, zp(-.45) + .015), papir, .001), skrift(n, .030, blekk, PX - .20 + .155 * k, -.4575, zp(-.45) + .006)) for k, n in enumerate(("Kapsel", "Pumpe", "Hjul", "Lampe", "Spole"))]
    for k, n in enumerate(("kapsel", "pumpe", "hjul", "lampe", "spole")):
        with gruppe("bryter_" + n): x = PX - .20 + .155 * k; s.ror([(x, -.27, zp(-.27)), (x, -.31, zp(-.27) + .085)], .009, staal); s.kule(.017, (x, -.313, zp(-.27) + .092), bakelitt, 16)
    with gruppe("spakefot"): x = PX + .68; s.boks((.12, .30, .07), (x, -.32, zp(-.32) + .03), jern, .008)
    with gruppe("spake"): s.ror([(x, -.30, zp(-.30) + .04), (x, -.16, zp(-.30) + .42)], .017, staal); s.kule(.040, (x, -.155, zp(-.30) + .44), rod, 24)
    with gruppe("statuslamper"): s.boks((.70, .05, .12), (PX - .02, -.10, 1.165), jern, .006); [skrift(n, .022, hvit, PX - .29 + .18 * k, -.1275, 1.124) for k, n in enumerate(("Energi", "Vann", "Lys", "Tid"))]
    for k in range(4):
        with gruppe(f"status{k}"): plate(.024, -.128, PX - .29 + .18 * k, 1.180, statuslys, .012)
    with gruppe("datoverk"): s.boks((.62, .12, .30), (PX - .42, -.06, 1.78), messing, .012); ark("dato", .56, PX - .42, -.1225, 1.78); [s.ror([(PX - .42 + w * .33, -.06, 1.78), (PX - .42 + w * .31, -.06, 1.78)], .035, bronse) for w in (-1, 1)]
    with gruppe("regler"): s.boks((.66, .012, .51), (PX + .32, -.012, 1.72), messing, .002); ark("regler", .65, PX + .32, -.0195, 1.72)
    with gruppe("kalender"): s.boks((.36, .025, .45), (PX + .96, -.014, 1.72), papir, .003); ark("kalender", .355, PX + .96, -.028, 1.72); s.kule(.008, (PX + .96, -.034, 1.96), jern, 10)
    with gruppe("stumtjener"): x = 2.62; s.ror([(x, -.32, .03), (x, -.32, 1.80)], .022, mork); [s.ror([(x, -.32, .16), (x + .24 * math.cos(a), -.32 + .24 * math.sin(a), .02)], .017, mork) for a in (.4, 1.97, 3.54, 5.1)]; [s.ror([(x, -.32, 1.64), (x + .13 * math.cos(a), -.32 + .13 * math.sin(a), 1.76)], .012, messing) for a in (.8, 2.37, 3.94, 5.5)]
    with gruppe("skjerf"): s.ror(boyd([(2.53, -.445, 1.05), (2.53, -.445, 1.77), (2.50, -.50, 1.77), (2.50, -.50, 1.16)], .03), .034, rod)

# ---------- Bak: døra inn, lysbordet, bøkene, reservedelene og trappa opp ----------
with vegg("bak"):
    with gruppe("inngang"): ix = -2.60; s.boks((1.16, .14, 2.24), (ix, -.01, 1.12), jern, .015); s.boks((.94, .06, 2.04), (ix, -.10, 1.05), kobber, .010); [s.boks((.94, .014, .05), (ix, -.132, z), messing, .004) for z in (.22, 1.05, 1.88)]; [plate(.013, -.130, ix + w * .43, .12 + .21 * k, messing, .012) for w in (-1, 1) for k in range(10)]; s.boks((.05, .06, .26), (ix + .34, -.16, 1.20), messing, .010); skilt("Blyrommet", ix, -.138, 1.52, .46, .09, papir)
    bx = -1.02
    with gruppe("lysbord"): s.boks((1.46, .60, .05), (bx, -.35, .80), eik, .008); bein(bx, -.35, 1.46, .60, .775, None, .07); D3(s.boks((1.36, .05, .64), (bx, -.33, 1.05), jern, .008), (-38, 0, 0)); D3(s.boks((1.30, .006, .58), (bx, -.33 - .029 * math.cos(rad(38)), 1.05 + .029 * math.sin(rad(38))), bordlys, 0), (-38, 0, 0)); s.boks((1.20, .20, .04), (bx, -.18, .846), mork, .004)
    c, d_ = math.cos(rad(38)), math.sin(rad(38))
    for k in range(12):
        with gruppe(f"lb{k}"): u, v, q = bx - .525 + .21 * (k % 6), .140 - .275 * (k // 6), .036; blad(f"lb{k}", .185, .185, u, -.33 - q * c + v * d_, 1.05 + q * d_ + v * c, (-38, 0, 0), fotoark)
    with gruppe("lupe"): ring(s, .055, .008, messing, (bx + .56, -.56, .834), "z"); s.dreid([(0, 0), (.050, 0)], glass, 32, (bx + .56, -.56, .832)); s.ror([(bx + .50, -.56, .834), (bx + .38, -.585, .834)], .010, mork)
    with gruppe("veggur"): plate(.15, 0, bx - .30, 1.98, mork, .05); plate(.135, -.050, bx - .30, 1.98, s.stoff((.84, .83, .78), 0, .85), .004); [s.ror([(bx - .30 + .112 * math.sin(a), -.057, 1.98 + .112 * math.cos(a)), (bx - .30 + .125 * math.sin(a), -.057, 1.98 + .125 * math.cos(a))], .003, blekk) for a in np.arange(12) * pi / 6]; [s.ror([(bx - .30, -.060, 1.98), (bx - .30 + l * math.sin(a), -.060, 1.98 + l * math.cos(a))], w, blekk) for l, w, a in ((.065, .005, 2.426), (.105, .0035, 3.98))]; ring(s, .140, .010, messing, (bx - .30, -.05, 1.98), "y")
    with gruppe("bilde"): s.boks((.44, .03, .34), (bx + .34, -.016, 1.98), eik, .006); rundt = s.boks((.38, .006, .28), (bx + .34, -.0335, 1.98), papir, 0); [s.ror([(bx + .34 - .10 + .05 * k, -.038, 1.90), (bx + .34 - .10 + .05 * k, -.038, 1.98 + .012 * (k % 3))], .010, blekk) for k in range(5)]; [s.kule(.013, (bx + .34 - .10 + .05 * k, -.038, 2.01 + .012 * (k % 3)), blekk, 10) for k in range(5)]
    kx = .52
    with gruppe("bokhylle"):
        [s.boks((.04, .30, 2.02), (kx + w * .56, -.17, 1.01), mork, .006) for w in (-1, 1)]; s.boks((1.08, .02, 2.00), (kx, -.031, 1.01), mork, 0); [s.boks((1.08, .27, .035), (kx, -.18, z), mork, .004) for z in (.08, .50, .92, 1.42, 2.01)]; x = kx - .52; s.bok = {}; FB = (petrol, rod, gronn, laer, blaa, mork, oxblod, bakelitt, grn)
        for i, n1 in enumerate(("Årboka", "Joules gryte", "Du Châtelets kuler", "Støt", "Det store svinghjulet", "Energi har kvalitet", "Klokker på reise", "Vann")): b_ = .108; h = (.38, .34, .37, .33, .39, .37, .36, .32)[i]; s.boks((b_, .20, h), (x + b_ / 2, -.20, 1.439 + h / 2), FB[i], .007); o = tall(s, n1, .036, s.stoff((.9, .72, .35), 0, .5)); o.rotation_euler = (rad(90), rad(-90), 0); o.location = (x + b_ / 2 + .012, -.3015, 1.439 + h / 2); s.bok[i] = (x, b_, h); x += b_ + .013
        for z in (.519, .099):
            x = kx - .52
            while x < kx + .42: b_, h = float(g.uniform(.035, .075)), float(g.uniform(.24, .34)); s.boks((b_, .19, h), (x + b_ / 2, -.18, z + h / 2), FB[int(g.integers(9))], .005); x += b_ + .004
    with gruppe("globus"): s.dreid([(0, 0), (.055, 0), (.055, .012), (.010, .02), (.010, .06), (0, .06)], messing, 32, (kx + .30, -.18, .939)); s.kule(.085, (kx + .30, -.18, 1.085), tekstur(s.stoff((.1, .2, .3), 0, .4), 9, (.05, .14, .26), (.18, .26, .12), .06), 32)
    with gruppe("kaffe"): kant_(s.dreid([(0, 0), (.034, 0), (.040, .085), (.035, .085), (0, .07)], hvit, 28, (kx - .30, -.20, .939))); s.dreid([(0, .076), (.0345, .076)], brun, 24, (kx - .30, -.20, .939)); ring(s, .022, .005, hvit, (kx - .25, -.20, .985), "y")
    sx = 1.52
    with gruppe("reserveskap"): kasse(sx, -.01, .57, .62, .33, 1.10, gronn, .025); s.boks((.57, .28, .02), (sx, -.17, .56), gronn, .002)
    for k, (n, bokst) in enumerate((("hjul", "G  N"), ("spole", "Ø  O"), ("linse", "K  B"), ("kapsel", "B  R"))):
        with gruppe("res_" + n): x, z = sx + (.13 if k % 2 else -.13), (.69, .16)[k // 2]; delen(n, x, z, -.15, jern); s.boks((.15, .012, .055), (x, -.245, z - .087), papir, .001); skrift(bokst, .040, blekk, x, -.2525, z - .101)
    def reservedor(): s.boks((.61, .02, 1.09), (sx, -.352, .57), petrol, .006); s.boks((.03, .04, .14), (sx + .22, -.383, .62), messing, .006); skilt("Reservedeler", sx, -.367, .92, .44, .085, papir)
    RHX, RHY = sx - .305, -.352
    with gruppe("reservedoer"): reservedor()
    with gruppe("reservedoer_ut"): vri_ut(reservedor, RHX, RHY, -112)
    with gruppe("radio"): s.boks((.42, .22, .27), (sx - .02, -.19, 1.262), eik, .025); s.boks((.20, .008, .17), (sx - .10, -.303, 1.265), laer, .004); plate(.045, -.300, sx + .10, 1.29, hvit, .008); [plate(.018, -.300, sx + .05 + .09 * k, 1.195, bakelitt, .022) for k in range(2)]
    ux = UX; HX, HY = ux + .46, -.07
    with gruppe("trapp"):   # det man ser bak døra: ei trapp opp mot dagslyset
        [s.boks(a, c, mur if k < 3 else jern, 0) for k, (a, c) in enumerate((((2.0, .1, 4.4), (UX, 2.7, 2.2)), ((.1, 2.6, 4.4), (UX - .62, 1.40, 2.2)), ((.1, 2.6, 4.4), (UX + .62, 1.40, 2.2)), ((1.2, .3, .1), (UX, .24, -.05))))]; [s.boks((1.14, .30, .04), (UX, .50 + .27 * k, .17 + .19 * k), eik, .006) for k in range(8)]; [s.boks((1.14, .02, .17), (UX, .36 + .27 * k, .075 + .19 * k), mork, 0) for k in range(8)]; s.ror([(UX - .53, .3, 1.0), (UX - .53, 2.4, 2.5)], .022, messing)
        _r = bpy.data.lights.new("trapp", "AREA"); _r.energy = 60; _r.size = .9; _r.color = (.90, .96, 1); TRAPPLYS = s.nytt("trapplys", _r); TRAPPLYS.location = (UX, 1.6, 4.0); TRAPPLYS.visible_camera = False
    with gruppe("karm"): [s.boks((.11, .14, 2.24), (ux + w * .545, 0, 1.12), jern, .015) for w in (-1, 1)]; s.boks((.98, .14, .14), (ux, 0, 2.17), jern, .015)
    def dorblad(): s.boks((.96, .06, 2.04), (ux, -.09, 1.05), gronn, .010); [s.boks((.80, .014, .86), (ux, -.122, z), petrol, .012) for z in (.56, 1.54)]; s.boks((.14, .07, .20), (ux - .36, -.15, 1.05), jern, .010); s.boks((.05, .06, .18), (ux - .36, -.205, 1.05), messing, .010); skilt("Trappa opp", ux, -.137, 1.76, .46, .09, papir)
    with gruppe("doer"): dorblad()
    with gruppe("doer_ut"): vri_ut(dorblad, HX, HY, 74)
    with gruppe("utlampe"): s.boks((.42, .10, .15), (ux, -.05, 2.42), jern, .012)
    with gruppe("utlys"): s.boks((.36, .012, .10), (ux, -.105, 2.42), gronnlys, .003)

# ---------- Midt på gulvet ----------
TX, TY = 1.85, -3.05
with gruppe("lesebord"): kant_(s.dreid([(0, 0), (.34, 0), (.34, .035), (0, .035)], eik, 64, (TX, TY, .80))); s.ror([(TX, TY, .05), (TX, TY, .80)], .035, jern); [s.ror(boyd([(TX, TY, .20), (TX + .20 * math.cos(a), TY + .20 * math.sin(a), .10), (TX + .32 * math.cos(a), TY + .32 * math.sin(a), .02)], .05), .022, jern) for a in (.5, 2.6, 4.7)]
with gruppe("brev"): D3(s.boks((.40, .018, .52), (TX, TY + .02, 1.035), mork, .006), (-32, 0, 0)); s.boks((.40, .05, .02), (TX, TY - .135, .845), mork, .005); ark("brev", .355, TX, TY + .02 - .0105 * math.cos(rad(32)), 1.035 + .0105 * math.sin(rad(32)), (-32, 0, 0)); s.ror([(TX, TY + .04, 1.04), (TX, TY + .20, .84)], .010, mork)
with gruppe("krakk"): kx_, ky_ = -1.75, -2.35; kant_(s.dreid([(0, 0), (.17, 0), (.17, .035), (0, .035)], eik, 40, (kx_, ky_, .56))); [s.ror([(kx_ + .10 * math.cos(a), ky_ + .10 * math.sin(a), .56), (kx_ + .17 * math.cos(a), ky_ + .17 * math.sin(a), 0)], .016, jern) for a in (.8, 2.35, 3.95, 5.5)]
LAMPER = [(-1.55, -1.3), (1.55, -1.3)]
for i, (x, y) in enumerate(LAMPER):
    with gruppe(f"taklampe{i + 1}"): s.ror([(x, y, TAK - .16), (x, y, 2.50)], .010, jern); kant_(s.dreid([(.04, .17), (.07, .15), (.24, .02), (.245, 0), (.232, 0), (.06, .13)], bronse, 56, (x, y, 2.36))); s.kule(.085, (x, y, 2.39), lampelys, 28)

# ---------- Lyset ----------
def lamper(l): return [s.lampe(a, m, w, st, f) for a, m, w, st, f in l]
KRYSS = [((-1.2, -2.3, 2.15), (-1.0, 1.7, 1.25)), ((1.3, -2.3, 2.15), (1.3, 1.7, 1.25)), ((1.0, -1.2, 2.15), (-3.4, -1.0, 1.1)), ((-1.0, -1.4, 2.15), (3.4, -1.5, 1.1)), ((-.9, -.6, 2.15), (-.8, -4.3, 1.1)), ((1.1, -.6, 2.15), (1.2, -4.3, 1.1))]
VARM = (1, .90, .74)
LYS = {"rolig": lamper([((x, y, 2.30), (x, y - .001, 0), 64, .45, VARM) for x, y in LAMPER] + [(a, m, 34, .9, (1, .93, .82)) for a, m in KRYSS]),
       "gang": lamper([((x, y, 2.30), (x, y - .001, 0), 12, .45, (.60, .76, 1)) for x, y in LAMPER] + [(a, m, 6, .9, (.60, .76, 1)) for a, m in KRYSS] + [((0, 1.60, PZ), (0, -2, 1.0), 120, 1.3, (1, .74, .36))])}
for l in LYS.values():
    for o in l: o.visible_camera = False
for k in LYS: [setattr(o.data, "spread", rad(100)) for o in LYS[k][2:8]]
def lys(n):
    p = n == "gang"
    for k, l in LYS.items(): [setattr(o, "hide_render", k != n) for o in l]
    emi(lampelys).default_value = .6 if p else 1.5; emi(gronnlys).default_value = 1.7 if p else .10; emi(statuslys).default_value = 1.4 if p else .06; emi(lyspaere).default_value = 2.4 if p else .5; emi(bordlys).default_value = .8 if p else 1.0
    for m, k in ((sporlys, .95), (vinduslys, 1.15)): m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = k if p else 0

# ---------- Det som åpner seg, og stedene bildene er tatt fra ----------
DEL = ("hjul", "spole", "linse", "kapsel"); NED = {"doer_ut": "doer", "reservedoer_ut": "reservedoer"}   # det som er åpent, erstatter det som er lukket
UTE = (*NED, "trapp", *("del_" + n for n in DEL), *("res_" + n for n in DEL))   # vises ikke fra start
SYN = {"foran": ((0, -3.9, 1.62), (0, 1.7, 1.38)), "hoyre": ((-2.6, -1.35, 1.62), (3.4, -1.3, 1.25)), "bak": ((0, 1.0, 1.62), (0, -4.3, 1.25)), "venstre": ((2.6, -1.35, 1.62), (-3.4, -1.3, 1.25))}
def paa_vegg(v, x, y, z): return tuple(Matrix.Translation((*vegg.T[v][1], 0)) @ Matrix.Rotation(rad(vegg.T[v][0]), 4, "Z") @ Vector((x, y, z)))
PV = lambda v, a, c, f: (paa_vegg(v, *a), paa_vegg(v, *c), f)
NAER = {   # nærbildene: (fra, mot, brennvidde). De nederste er bare for kameraet i 3D, for der tegner nettleseren hele nærbildet
    "pult": PV("hoyre", (PX + .05, -1.72, 1.72), (PX + .05, -.28, 1.04), 32), "hylle": PV("bak", (kx, -1.75, 1.66), (kx, 0, 1.60), 44), "reserve": PV("bak", (sx, -1.9, .88), (sx, -.2, .45), 37),
    "hjertet": PV("hoyre", (H0, -2.2, 1.50), (H0, 0, 1.42), 34), "hjul": PV("foran", (-2.30, -2.9, 1.40), (-2.30, 0, 1.32), 36), "vann": PV("foran", (2.45, -2.6, 1.40), (2.45, 0, 1.20), 38), "vogn": PV("venstre", (0, -2.6, 1.45), (0, -.4, 1.20), 22), "ring": PV("foran", (0, -2.9, 1.42), (0, 0, 1.40), 38), "tegning": PV("venstre", (.05, -1.7, 1.90), (.05, 0, 2.04), 28), "proeve": PV("foran", (-1.50, -1.1, 1.90), (-1.50, 0, 2.02), 44), "regler": PV("hoyre", (PX + .32, -1.2, 1.70), (PX + .32, 0, 1.72), 44), "dager": PV("hoyre", (PX + .28, -1.8, 1.72), (PX + .28, 0, 1.74), 34), "spoleskilt": PV("foran", (cx, -1.6, .95), (cx, -.8, .15), 40), "skinneskilt": PV("venstre", (1.20, -1.5, 1.45), (1.20, 0, 1.36), 44), "ringskilt": PV("foran", (1.62, -1.2, 1.1), (1.62, 0, .80), 50), "brev": ((TX, TY - 1.0, 1.55), (TX, TY, 1.04), 44)}
[vis(G[n], False) for n in UTE]; vis([TRAPPLYS], False)
if __name__ == "__main__" and "3d" not in (hva or []):
    har = lambda n: not hva or n in hva
    def felt(n, v, x0, x1, z0, z1, y): s.merker[n + "_a"], s.merker[n + "_b"] = paa_vegg(v, x0, y, z1), paa_vegg(v, x1, y, z0)   # øverst til venstre og nederst til høyre
    def rent(fil): s.ta(f"{ut}/{fil}"); s.merker = {}
    def sett(fra, mot, brenn=50, orto=None, b=1920, h=1080): s.se(fra, mot, brenn); s.kam.data.type = "ORTHO" if orto else "PERSP"; s.kam.data.ortho_scale = orto or 6; s.S.render.resolution_x, s.S.render.resolution_y = (b // 2, h // 2) if SNAR else (b, h)
    def rett_paa(v, x, z, bredde, b, h, y=-1.3): sett(paa_vegg(v, x, y, z), paa_vegg(v, x, 0, z), orto=bredde * max(1, h / b), b=b, h=h)   # uten perspektiv, så det som beveger seg, kan legges oppå
    def aapne(n, ja=True): vis(G[n], ja); n in NED and vis(G[NED[n]], not ja)
    def merk(n): bpy.context.view_layer.update(); o = FLATER[n]; s.merker.update({f"{n}_{i}": tuple(o.matrix_world @ v.co) for i, v in enumerate(o.data.vertices)})   # hjørnene til et ark: nede til venstre, nede til høyre, oppe til høyre, oppe til venstre
    def flytt(n, d): [setattr(o, "matrix_world", Matrix.Translation(d) @ o.matrix_world) for o in G[n] if not o.parent]; bpy.context.view_layer.update()
    def vri(n, p, akse, a): [setattr(o, "matrix_world", Matrix.Translation(p) @ Matrix.Rotation(rad(a), 4, akse) @ Matrix.Translation(-Vector(p)) @ o.matrix_world) for o in G[n] if not o.parent]; bpy.context.view_layer.update()
    GULV = dict(lesebord="hoyre", brev="hoyre", krakk="venstre"); mot = lambda v: ([vis(G[n], v == w) for n, w in GULV.items()], sett(*SYN[v], 19))   # det som står på gulvet, vises bare på ett av bildene
    BRYT = ("kapsel", "pumpe", "hjul", "lampe", "spole"); zb = zp(-.27)
    def brytere(ja): [vri("bryter_" + n, paa_vegg("hoyre", PX - .20 + .155 * k, -.27, zb), "Y", -58 if ja else 58) for k, n in enumerate(BRYT)]
    def spaken(ja): vri("spake", paa_vegg("hoyre", PX + .68, -.30, zp(-.30) + .04), "Y", -70 if ja else 70)
    DX, LX = 1.92, .15; DV, DL = (0, DX - .15 - .27 - VA, SZ - zr(VA)), (0, DX - .15 - LX, 0)   # vognene nede ved klinka. På veggen til venstre er x langs veggen y i rommet
    def ved_dokk(ja):
        a = math.degrees(math.atan2(zr(VA + .02) - zr(VA - .02), .04)); p = paa_vegg("venstre", VA, SY, zr(VA))
        if ja: vri("vogna", p, "X", -a); flytt("vogna", DV); flytt("lampevogn", DL)
        else: flytt("vogna", [-q for q in DV]); vri("vogna", p, "X", a); flytt("lampevogn", [-q for q in DL])
    s.merker = {}; lys("rolig")
    if har("vegger"): [(mot(v), rent(f"{v}-r")) for v in SYN]
    if har("ut"):   # det samme med delene på plass, lampene tent, vognene i klinka og skapet åpent. bygg/laas_maskin.py klipper ut bitene
        [aapne("del_" + n) for n in DEL]; emi(statuslys).default_value = 1.4; aapne("reservedoer_ut"); [vis(G["res_" + n], True) for n in DEL]; ved_dokk(True)
        mot("hoyre"); [felt("k_del_" + n, "hoyre", x - .125, x + .125, z - .125, z + .125, -.22) for n, (x, z) in PLASS.items()]; felt("k_hjertelys", "hoyre", H0 + .57, H0 + .89, HZ - .35, HZ - .25, -.165); [felt(f"k_status{k}", "hoyre", PX - .33 + .18 * k, PX - .25 + .18 * k, 1.145, 1.215, -.13) for k in range(4)]; rent("ut-hoyre")
        mot("bak"); felt("k_reservedoer", "bak", sx - .60, sx + .36, .0, 1.13, -.36); rent("ut-bak")
        mot("venstre"); felt("k_vogna", "venstre", VA - .17, VA + .17, zr(VA) - .16, zr(VA) + .13, SY); felt("k_lampevogn", "venstre", LX - .20, LX + .20, SZ - .12, SZ + .30, SY); felt("k_dokk", "venstre", DX - .60, DX + .05, SZ - .12, SZ + .30, SY); rent("ut-venstre")
        [aapne("del_" + n, False) for n in DEL]; aapne("reservedoer_ut", False); [vis(G["res_" + n], False) for n in DEL]; ved_dokk(False)
    if har("gang"):
        LOS = [*(f"lb{k}" for k in range(12)), *(f"brikke{k}" for k in range(8))]; lys("gang"); [aapne("del_" + n) for n in DEL]; aapne("doer_ut"); aapne("trapp"); vis([TRAPPLYS], True); ved_dokk(True); brytere(True); spaken(True); flytt("lodd", (0, 0, -1.72)); vis(G["snor"], False); [vis(G[n], False) for n in LOS]
        [(mot(v), rent(f"{v}-g")) for v in SYN]
        lys("rolig"); [aapne("del_" + n, False) for n in DEL]; aapne("doer_ut", False); aapne("trapp", False); vis([TRAPPLYS], False); ved_dokk(False); brytere(False); spaken(False); flytt("lodd", (0, 0, 1.72)); vis(G["snor"], True); [vis(G[n], True) for n in LOS]
    [vis(G[n], False) for n in GULV]
    REK = list(G); VEGG = dict(foran=REK[REK.index("port"):REK.index("skinne")], venstre=REK[REK.index("skinne"):REK.index("hjertet")], hoyre=REK[REK.index("hjertet"):REK.index("inngang")], bak=REK[REK.index("inngang"):REK.index("lesebord")])
    class bare:   # skjuler tingene på de andre veggene, så de ikke stikker inn i bildet
        def __init__(q, v): q.l = [o for w, l in VEGG.items() if w != v for n in (*l, "roer") for o in G[n] if not o.hide_render]
        def __enter__(q): vis(q.l, False)
        def __exit__(q, *a): vis(q.l, True)
    if har("hjertet"):
        with bare("hoyre"): rett_paa("hoyre", H0, 1.455, 2.30, 1920, 1080); [merk(f"rute{k}") for k in range(6)]; [merk(f"brikke{k}") for k in range(8)]; [felt("plass_" + n, "hoyre", x - .125, x + .125, z - .125, z + .125, -.2) for n, (x, z) in PLASS.items()]; felt("lys", "hoyre", H0 + .57, H0 + .89, HZ - .35, HZ - .25, -.165); rent("hjertet")
    if har("sjakt"):
        with bare("foran"): [vis(G[n], False) for n in ("lodd", "snor", "drivhjul", "tauet")]; rett_paa("foran", -2.31, 1.30, 2.20, 1056, 1248, -1.0); merk("skala"); merk("energi"); [s.merker.__setitem__(n, paa_vegg("foran", *p)) for n, p in dict(nav=(hx, -.4, hz), trinse=(lx - .058, -.46, 2.425), bunn=(lx - .058, -.46, 0), topp=(lx - .058, -.46, 2), tau0=(hx + .035, -.46, hz + .02), tau1=(hx + .118, -.46, 2.45)).items()]; rent("sjakt"); [vis(G[n], True) for n in ("lodd", "snor", "drivhjul", "tauet")]
    if har("skinne"):
        with bare("venstre"): [vis(G[n], False) for n in ("vogna", "lampevogn")]; rett_paa("venstre", -.02, 1.42, 5.10, 1920, 1080, -1.6); merk("hoyde"); merk("skinneskilt"); [s.merker.__setitem__(f"s{k:02d}", paa_vegg("venstre", x, SY, zr(x))) for k, x in enumerate(np.linspace(RX0, 2.15, 60))]; s.merker["klinke"] = paa_vegg("venstre", DX - .02, SY, SZ); rent("skinne"); [vis(G[n], True) for n in ("vogna", "lampevogn")]
    if har("tank"):
        with bare("foran"): rett_paa("foran", 2.46, 1.14, 1.86, 1008, 1200, -1.2); [merk(n) for n in ("spoleskilt", "vannglass", "termometer", "volt", "ampere")]; rent("tank")
    if har("ringen"): rett_paa("foran", 0, PZ, 2.64, 1200, 1200, -1.2); [(merk(f"spor{k}"), merk(f"merke{k}")) for k in range(8)]; merk("vindu"); rent("ringen")
    if har("pult"):
        for ja in (False, True):
            if ja: brytere(True); spaken(True); emi(statuslys).default_value = 1.4
            sett(*NAER["pult"]); [felt(f"hjul{k}", "hoyre", PX - .645 + .115 * k - .024, PX - .645 + .115 * k + .024, zp(-.27) + .012, zp(-.27) + .098, -.357) for k in range(3)]; [(felt("bryter_" + n, "hoyre", PX - .20 + .155 * k - .055, PX - .20 + .155 * k + .055, zb - .02, zb + .13, -.31)) for k, n in enumerate(BRYT)]; [felt(f"status{k}", "hoyre", PX - .33 + .18 * k, PX - .25 + .18 * k, 1.145, 1.215, -.13) for k in range(4)]; felt("spake", "hoyre", PX + .60, PX + .78, zp(-.30) - .06, zp(-.30) + .50, -.30); merk("regler"); rent("ut-pult" if ja else "pult")
        brytere(False); spaken(False); emi(statuslys).default_value = .06
    if har("hylle"): sett(*NAER["hylle"]); [felt(f"bok{i}", "bak", x, x + b, 1.438, 1.438 + h, -.29) for i, (x, b, h) in s.bok.items()]; rent("hylle")
    if har("reserve"):
        aapne("reservedoer_ut")
        for fil in ("reserve", "reserve-tom"): [vis(G["res_" + n], fil == "reserve") for n in DEL]; sett(*NAER["reserve"]); [felt(n, "bak", sx + (.13 if k % 2 else -.13) - .10, sx + (.13 if k % 2 else -.13) + .10, (.69, .16)[k // 2] - .12, (.69, .16)[k // 2] + .10, -.20) for k, n in enumerate(DEL)]; rent(fil)
        aapne("reservedoer_ut", False)
    if har("deler"):   # løse ting på gjennomsiktig bunn
        r = s.S.render; r.film_transparent = True; r.image_settings.color_mode = "RGBA"; alt = [o for o in D if o.type in ("MESH", "CURVE", "FONT") and not o.hide_render]; vis(alt, False)
        for fil, n, v, p, m, b, h in [*((f"del-{n}", "del_" + n, "hoyre", (x, -1, z), .24, 480, 480) for n, (x, z) in PLASS.items()), ("lodd", "lodd", "foran", (lx - .058, -1.2, LH + .215), .24, 420, 760), ("drivhjul", "drivhjul", "foran", (hx, -1.2, hz), 1.16, 1160, 1160), ("vogn2", "lampevogn", "venstre", (LX, -1.4, SZ + .11), .36, 720, 720)]: vis(G[n], True); rett_paa(v, p[0], p[2], m, b, h, p[1]); rent(fil); vis(G[n], False)
        a = math.degrees(math.atan2(zr(VA + .02) - zr(VA - .02), .04)); p = paa_vegg("venstre", VA, SY, zr(VA)); vri("vogna", p, "X", -a); vis(G["vogna"], True); rett_paa("venstre", VA, zr(VA) + .11, .36, 720, 720, -1.4); rent("vogn1"); vis(alt, True); r.film_transparent = False; r.image_settings.color_mode = "RGB"
