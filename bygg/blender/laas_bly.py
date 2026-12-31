"""Blyrommet, rom 4 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet): rommet på fire bilder i vanlig lys og i lyset fra ovnen, det som åpner seg, og nærbildene. bygg/laas_bly.py gjør dem om til WebP i film/laas/bly/.
3D-rommet lages av det samme rommet i laas_bly3d.py.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas_bly.py -- UTMAPPE [vegger,ut,ovn,mur,klokke,loggskap,borg,penge,teller,mineral,hylle]

Alt som er trykt, skrevet eller ulikt fra gruppe til gruppe (nøklene, platene, filmen, etikettene, kortene …), er blanke ark her. Nettleseren tegner innholdet (js/spill/laas-bly-bilder.js). FLATER er arkene.
Meter, x mot høyre, y mot veggen foran, z opp. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import os, sys
KILDE = os.path.dirname(os.path.abspath(__file__)); exec(open(KILDE + "/laas_moerke.py").read().split("\n# ---------- Rommet ----------")[0])
BRIKKER = ("n", "¹H", "²H", "³H", "³He", "⁴He", "¹²C", "¹⁶O", "²⁰Ne", "²⁴Mg")

# ---------- Stoffer ----------
blyplate = tekstur(s.stoff((.2, .2, .2), .35, .55), 1.6, (.150, .162, .185), (.235, .250, .278), .10); blykloss = tekstur(s.stoff((.2, .2, .2), .4, .5), 5, (.155, .165, .185), (.265, .280, .305), .08); maling = tekstur(s.stoff((.4, .4, .3), 0, .9), 1.5, (.46, .48, .40), (.56, .58, .49), .08)
lys1 = tekstur(s.stoff((.4, .4, .3), 0, .35), 3, (.40, .39, .32), (.50, .49, .41), .05); moerk1 = tekstur(s.stoff((.1, .1, .1), 0, .35), 3, (.045, .085, .080), (.070, .120, .110), .05)
uranglass = s.stoff((.42, .74, .10), 0, .08, 0, (.30, .75, .05)); emi_ = uranglass.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]; emi_.default_value = .10; gull = s.stoff((1, .66, .18), 1, .18); alu = s.stoff((.66, .67, .69), .9, .35); stein = tekstur(s.stoff((.1, .1, .1), .2, .6), 14, (.030, .032, .030), (.30, .24, .06), .3); terra = s.stoff((.42, .15, .07), 0, .8); kaktus = tekstur(s.stoff((.1, .3, .1), 0, .7), 12, (.05, .19, .06), (.09, .30, .10), .1); krystall = [s.stoff(f, 0, .12) for f in ((.45, .20, .62), (.75, .70, .62), (.10, .38, .30), (.70, .42, .08), (.16, .26, .60))]
urgrunn = s.stoff((.013, .013, .014), 0, .6); urgrunn_hvit = s.stoff((.86, .82, .72), 0, .9); urgrunn_hvit.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = .1; glod = s.lys_stoff((1, .42, .10), .55); lampelys = s.lys_stoff((.93, .97, 1), 1.5); skjermlys = s.lys_stoff((.80, .90, 1), .8)
def noekkel(x, y, z, t, m, k=1.):   # henger etter hodet, med tennene mot høyre
    o = [ring(s, .020 * k, .0045 * k, m, (x, y, z), "y"), s.boks((.007 * k, .005, .105 * k), (x, y, z - .072 * k), m, .001)]; return o + [s.boks((.007 * k + .0085 * n * k, .005, .010 * k), (x + (.0035 + .00425 * n) * k, y, z - (.086 + .017 * i) * k), m, .0008) for i, n in enumerate(t)]
def krystaller(x, y, z, m, n, r, fro):
    q = np.random.default_rng(fro)
    for _ in range(n): h, a, b_ = r * q.uniform(1.2, 2.4), q.uniform(-24, 24), q.uniform(-24, 24); o = s.dreid([(0, 0), (r * .36, 0), (r * .36, h * .72), (0, h)], m, 6, (0, 0, 0)); o.rotation_euler = (rad(a), rad(b_), q.uniform(0, 3)); o.location = (x + q.uniform(-.6, .6) * r, y + q.uniform(-.5, .5) * r, z)
def kasse(x, y, z, B, D_, H, m, d=.02):   # et åpent skap: bakvegg, sider, bunn og topp. y er bakveggen, og åpningen vender mot oss
    s.boks((B, d, H), (x, y - d / 2, z), m, 0); [s.boks((d, D_, H - 2 * d), (x + w * (B - d) / 2, y - D_ / 2, z), m, .003) for w in (-1, 1)]; [s.boks((B, D_, d), (x, y - D_ / 2, z + w * (H - d) / 2), m, .003) for w in (-1, 1)]
def blyboks(x, y, z, r, h): kant_(s.dreid([(0, 0), (r, 0), (r, h), (r * .42, h), (r * .42, h * .45), (0, h * .45)], blykloss, 32, (x, y, z)))

# ---------- Rommet ----------
UX = 2.58
for v, b in (("foran", 7.0), ("bak", 7.0), ("venstre", 6.2), ("hoyre", 6.2)):
    with vegg(v):
        n_ = 8 if b == 7 else 7; w_ = b / n_; hull = v == "foran"; BIT = ((-3.5, UX - .49), (UX + .49, 3.5)) if hull else ((-b / 2, b / 2),)
        for a, c in BIT: s.boks((c - a, .2, 1.0), ((a + c) / 2, .11, 2.30), maling, 0); s.boks((c - a, .2, 1.92), ((a + c) / 2, .125, .96), svart, 0); s.boks((c - a, .04, .13), ((a + c) / 2, -.012, .065), jern, .006); s.boks((c - a, .05, .05), ((a + c) / 2, .005, 1.87), staal, .008)
        if hull: s.boks((.98, .2, .70), (UX, .11, 2.45), maling, 0)
        for i in range(n_):
            x0, x1 = -b / 2 + w_ * i, -b / 2 + w_ * (i + 1); x1, x0 = (UX - .49 if hull and i == 6 else x1), (UX + .49 if hull and i == 7 else x0); x = (x0 + x1) / 2; [s.boks((x1 - x0 - .012, .05, h - .012), (x, .025, z), blyplate, .008) for h, z in ((1.0, .62), (.72, 1.48))]; hull and i > 5 or [s.kule(.012, (x + dx * (w_ / 2 - .05), .001, z), staal, 8) for dx in (-1, 1) for z in (.18, .62, 1.06, 1.18, 1.48, 1.78)]
[s.boks((.498, .498, .03), (-3.25 + .5 * i, -4.05 + .5 * j, -.016), (lys1, moerk1)[(i + j) % 2], .002) for i in range(14) for j in range(12)]; s.boks((7.0, 6.4, .06), (0, YM, -.06), svart, 0); s.boks((7.0, 6.4, .1), (0, YM, TAK + .05), maling, 0); [s.boks((6.9, .14, .15), (0, y, TAK - .075), jern, .01) for y in (-2.9, .3)]
with gruppe("roer"): [s.ror(boyd([(-3.2, y, 2.52), (2.2, y, 2.52), (2.2, 1.55, 2.52)], .12), r, m) for y, r, m in ((-3.35, .045, staal), (-3.22, .030, kobber))]; [s.boks((.05, .24, .02), (x, -3.29, 2.575), jern, .003) for x in (-2.6, -.8, 1.0)]

# ---------- Foran: spredekammeret, atommodellene, reaksjonskortene, stjerneovnen og døra ut ----------
with vegg("foran"):
    fx = -2.45
    for i in range(3):
        with gruppe(f"modell{i + 1}"): blad(f"modell{i + 1}", .47, .577, fx + .54 * (i - 1), -.012, 2.18); [s.kule(.008, (fx + .54 * (i - 1) + w * .20, -.018, 2.43), messing, 10) for w in (-1, 1)]
    with gruppe("spredebord"): s.boks((1.70, .62, .05), (fx, -.33, .78), eik, .010); bein(fx, -.33, 1.70, .62, .76, None, .07)
    with gruppe("brett"): s.boks((.70, .05, .70), (fx - .42, -.05, 1.42), jern, .012); blad("brett", .64, .64, fx - .42, -.0785, 1.42); [s.kule(.012, (fx - .42 + a * .325, -.080, 1.42 + b * .325), messing, 12) for a in (-1, 1) for b in (-1, 1)]
    with gruppe("spredekammer"):
        cx, cy, cz = fx - .30, -.34, .806; kant_(s.dreid([(0, 0), (.25, 0), (.25, .15), (.262, .15), (.262, .172), (0, .172)], messing, 64, (cx, cy, cz))); [s.dreid([(0, 0), (.011, 0), (.011, .012), (0, .012)], staal, 12, (cx + .24 * math.cos(a), cy + .24 * math.sin(a), cz + .170)) for a in np.linspace(0, math.tau, 13)[:-1]]; s.dreid([(0, 0), (.13, 0), (.13, .006), (0, .006)], glass, 40, (cx, cy, cz + .172)); s.ror([(cx - .25, cy, cz + .09), (cx - .40, cy, cz + .09)], .030, blykloss)
        a = rad(-38); s.ror([(cx + .24 * math.cos(a), cy + .24 * math.sin(a), cz + .09), (cx + .36 * math.cos(a), cy + .36 * math.sin(a), cz + .09)], .022, bakelitt); s.ror([(cx + .24, cy + .05, cz + .07), (fx + .30, cy + .05, cz + .07)], .012, kobber)
    with gruppe("pumpe"):
        px = fx + .52; s.boks((.36, .34, .045), (px, -.34, .828), jern, .008); kant_(s.dreid([(0, 0), (.075, 0), (.075, .26), (.082, .26), (.082, .285), (0, .285)], gronn, 36, (px - .06, -.34, .85))); s.ror([(px - .06, -.34, 1.13), (px - .06, -.34, 1.24)], .010, staal); D3(kant_(s.dreid([(0, -.022), (.125, -.022), (.125, .022), (0, .022)], jern, 40, (px + .13, -.34, .99))), (0, 90, 0)); s.boks((.05, .06, .15), (px + .09, -.34, .92), jern, .006); s.ror([(px + .15, -.34, .99), (px + .20, -.34, .99)], .014, messing); maaler(px - .06, -.13, 1.36, .085, "p", .92, ("0", "", "", "", "1"))
    with gruppe("sveiv_paa"): s.ror(boyd([(px + .14, -.34, .99), (px + .235, -.34, .99), (px + .235, -.44, .90), (px + .30, -.44, .90)], .015), .011, staal); s.ror([(px + .27, -.44, .90), (px + .37, -.44, .90)], .018, eik)
    with gruppe("maskinkasse"): s.boks((.62, .42, .40), (fx + .42, -.28, .22), eik, .012); [s.boks((.64, .025, .05), (fx + .42, -.497, z), jern, .004) for z in (.12, .32)]
    with gruppe("smaa3"): fjol(s, (.10, .003, .08), (fx + .30, -.4995, .425), papir, 0, vri=(rad(4), rad(9), 0))
    kx = -.92
    with gruppe("binding"): blad("binding", .72, .4985, kx, -.010, 2.245)
    with gruppe("kort"): s.boks((.62, .03, .86), (kx, -.02, 1.50), mork, .008); [blad(f"kort{i + 1}", .54, .18, kx, -.040, 1.80 - .20 * i) for i in range(4)]
    with gruppe("brikker"):
        s.boks((.74, .34, .035), (kx, -.19, .86), eik, .008); bein(kx, -.19, .74, .34, .845, None, .05); s.boks((.68, .25, .018), (kx, -.20, .886), mork, .004)
        for i, t in enumerate(BRIKKER): x, y = kx - .264 + .132 * (i % 5), -.145 - .11 * (i // 5); kant_(s.dreid([(0, 0), (.046, 0), (.046, .014), (0, .014)], (hvit, gul, gul, gul, blaa, blaa, grn, petrol, terra, rod)[i], 32, (x, y, .896))); setattr(tall(s, t, .034, blekk), "location", (x, y - .012, .9115))
    ox = .42
    with gruppe("ovn"):
        s.boks((1.16, .62, .34), (ox, -.32, .19), jern, .015); s.boks((1.00, .54, .30), (ox, -.31, .50), blyplate, .012); D3(kant_(s.dreid([(0, 0), (.50, 0), (.52, .03), (.52, .46), (.47, .50), (0, .50)], kobber, 80, (ox, -.05, 1.22))), (90, 0, 0)); [ring(s, .505, .020, messing, (ox, -.05 - d, 1.22), "y") for d in (.09, .27, .44)]
        ring(s, .27, .040, messing, (ox, -.56, 1.22), "y"); [plate(.018, -.55, ox + .40 * math.cos(a), 1.22 + .40 * math.sin(a), messing, .025) for a in np.linspace(0, math.tau, 13)[:-1]]; s.ror([(ox, -.30, 1.70), (ox, -.30, TAK)], .11, kobber); [kant_(s.dreid([(0, 0), (.15, 0), (.15, .04), (0, .04)], messing, 40, (ox, -.30, z))) for z in (1.74, 2.30)]
        [s.ror(boyd([(ox + w * .50, -.30, 1.22), (ox + w * .64, -.30, 1.22), (ox + w * .64, -.30, .42), (ox + w * .52, -.30, .42)], .07), .030, staal) for w in (-1, 1)]; maaler(ox + .36, -.02, 2.05, .10, "K", .04, ("0", "", "", "", ""))
    with gruppe("ovnskilt"): s.boks((.94, .012, .19), (ox, -.634, .235), messing, .003); blad("ovnskilt", .90, .16, ox, -.6415, .235)
    with gruppe("ovnsglugge"): plate(.255, -.548, ox, 1.22, glod, .006); [s.ror([(ox + .25 * math.cos(a), -.562, 1.22 + .25 * math.sin(a)), (ox - .25 * math.cos(a), -.562, 1.22 - .25 * math.sin(a))], .007, jern) for a in (0, pi / 2)]
    with gruppe("energihjul"): s.boks((.56, .04, .17), (ox, -.60, .55), gronn, .008); [hjul(ox - .16 + .105 * k + (.03 if k else 0), -.605, .555, .046, messing) for k in range(3)]; skrift(",", .07, hvit, ox - .092, -.6225, .53); blad("eksp", .135, .0608, ox + .205, -.6215, .555)
    with gruppe("masser"): blad("masser", .50, .689, 1.47, -.010, 1.52); [s.kule(.008, (1.47 + w * .21, -.016, 1.83), messing, 10) for w in (-1, 1)]
    with gruppe("brannslukker"): kant_(s.dreid([(0, 0), (.075, 0), (.075, .38), (.030, .46), (0, .46)], rod, 32, (1.52, -.14, .02))); s.boks((.10, .03, .03), (1.52, -.17, .50), bakelitt, .006); s.ror(boyd([(1.55, -.15, .48), (1.64, -.16, .48), (1.64, -.16, .20)], .05), .010, svart)
    ux = UX; HX, HY = ux + .47, -.07
    with gruppe("maskin"):   # det man ser av neste rom: en stor maskin av messing med plass til noe som mangler
        tegl = tekstur(s.stoff((.2, .1, .06), 0, .8), 3, (.16, .075, .045), (.25, .125, .075), .1); [s.boks(a, c, tegl, 0) for a, c in (((2.4, .1, 3.0), (UX, 2.4, 1.5)), ((.1, 2.3, 3.0), (UX - 1.05, 1.25, 1.5)), ((.1, 2.3, 3.0), (UX + 1.05, 1.25, 1.5)), ((2.4, 2.3, .1), (UX, 1.25, -.05)), ((2.4, 2.3, .1), (UX, 1.25, 2.75)))]
        s.boks((1.5, .5, .55), (UX, 1.85, .28), jern, .015); [s.ror([(UX + w * .62, 1.72, .5), (UX + w * .62, 1.72, 2.3)], .035, messing) for w in (-1, 1)]; s.ror([(UX - .62, 1.72, 2.3), (UX + .62, 1.72, 2.3)], .035, messing); ring(s, .46, .045, messing, (UX, 1.80, 1.45), "y"); [s.ror([(UX - .46 * math.cos(a), 1.80, 1.45 - .46 * math.sin(a)), (UX + .46 * math.cos(a), 1.80, 1.45 + .46 * math.sin(a))], .018, messing) for a in (.3, 1.35, 2.4)]
        [s.boks((.11, .06, .16), (UX + .49 * math.cos(a), 1.80, 1.45 + .49 * math.sin(a)), messing, .006).__setattr__("rotation_euler", (0, pi / 2 - a, 0)) for a in np.linspace(0, math.tau, 17)[:-1]]; [(s.boks((.20, .12, .20), (UX - .42 + .28 * k, 1.62, .66), eik, .008), plate(.065, 1.555, UX - .42 + .28 * k, .66, svart, .004), ring(s, .068, .008, messing, (UX - .42 + .28 * k, 1.555, .66), "y")) for k in range(4)]
        _r = bpy.data.lights.new("maskin", "POINT"); _r.energy = 40; _r.color = (1, .82, .58); _r.shadow_soft_size = .15; MASKLYS = s.nytt("masklys", _r); MASKLYS.location = (UX, .9, 2.45); MASKLYS.visible_camera = False
    with gruppe("karm"): [s.boks((.11, .14, 2.24), (ux + w * .545, 0, 1.12), jern, .015) for w in (-1, 1)]; s.boks((.98, .14, .14), (ux, 0, 2.17), jern, .015)
    def dorblad(): s.boks((.96, .06, 2.04), (ux, -.09, 1.05), kobber, .010); [s.boks((.96, .014, .05), (ux, -.122, z), messing, .004) for z in (.22, 1.05, 1.88)]; [plate(.014, -.120, ux + w * .44, .12 + .21 * k, messing, .012) for w in (-1, 1) for k in range(10)]; ring(s, .10, .014, messing, (ux - .28, -.17, 1.05), "y"); [s.ror([(ux - .28 - .1 * math.cos(a), -.17, 1.05 - .1 * math.sin(a)), (ux - .28 + .1 * math.cos(a), -.17, 1.05 + .1 * math.sin(a))], .008, messing) for a in (.3, 1.35, 2.4)]; skilt("Maskinen", ux, -.128, 1.52, .46, .09)
    with gruppe("doer"): dorblad()
    with gruppe("doer_ut"): vri_ut(dorblad, HX, HY, 74)
    with gruppe("varsel"): s.boks((.46, .10, .16), (2.58, -.05, 2.42), jern, .012); s.boks((.40, .012, .11), (2.58, -.105, 2.42), glod, .003)

# ---------- Venstre: loggskapet, blymuren med klokka, blyborgen og halveringstidene ----------
with vegg("venstre"):
    with gruppe("loggskap"):
        gx = -2.35; kasse(gx, -.01, .53, 1.00, .46, 1.02, gronn, .03); s.boks((.92, .40, .02), (gx, -.22, .55), eik, .004)
    def loggdor(): s.boks((.93, .02, .95), (gx, -.475, .53), petrol, .008); [hjul(gx - .195 + .11 * k + (.06 if k > 1 else 0), -.472, .70, .046, messing) for k in range(4)]; [s.kule(.007, (gx, -.495, .70 + q), messing, 10) for q in (-.018, .018)]; s.boks((.44, .008, .060), (gx, -.489, .585), messing, .002); skrift("Klokka", .042, blekk, gx, -.4945, .571); s.boks((.05, .03, .16), (gx + .34, -.495, .52), messing, .008)
    LHX, LHY = gx - .465, -.475
    with gruppe("loggdoer"): loggdor()
    with gruppe("loggdoer_ut"): vri_ut(loggdor, LHX, LHY, -104)
    with gruppe("logg"): D3(s.boks((.46, .014, .36), (gx - .16, -.24, 1.13), laer, .005), (-58, 0, 0)); blad("logg", .43, .3268, gx - .16, -.24 - .0085 * math.cos(rad(58)), 1.13 + .0085 * math.sin(rad(58)), (-58, 0, 0)); s.boks((.30, .04, .16), (gx - .16, -.16, 1.11), mork, .004)
    with gruppe("telefon"): s.boks((.20, .17, .07), (gx + .32, -.24, 1.075), bakelitt, .020); plate(.055, -.328, gx + .32, 1.09, hvit, .006); [s.ror(boyd([(gx + .20, -.22, 1.155), (gx + .24, -.22, 1.175), (gx + .40, -.22, 1.175), (gx + .44, -.22, 1.155)], .03), .016, bakelitt)]
    bx = -.45
    with gruppe("blybord"): s.boks((4.05 - .15, .66, .06), (.62, -.34, .78), eik, .010); bein(.62, -.34, 3.9, .66, .75, None, .09); s.boks((.09, .50, .75), (.62, -.34, .375), mork, .006)
    with gruppe("blymur"):   # klosser i forband, med et hull der den løse satt
        b_, h_ = .20, .10; LOKK = []
        for j in range(9):
            for i in range(8):
                x = bx - .72 + b_ * i + (b_ / 2 if j % 2 else 0); z = .862 + (h_ + .003) * j
                if x > bx + .75 or x < bx - .75: continue
                if j in (4, 5, 6) and abs(x - bx - .02) < .175: LOKK.append((x, z)); continue
                s.boks((b_ - .004, .12, h_ - .002), (x, -.10, z), blykloss, .006)
        s.boks((.40, .02, .34), (bx + .02, -.015, 1.375), svart, 0)
    with gruppe("lokk"): [s.boks((b_ - .004, .12, h_ - .002), (x, -.10, z), blykloss, .006) for x, z in LOKK]   # seks klosser som henger sammen, foran klokka
    with gruppe("lokk_ut"): [setattr(s.boks((b_ - .004, .12, h_ - .002), (bx + .15 + .205 * (k % 3), -.46 + .02 * (k % 2), .862 + .101 * (k // 3)), blykloss, .006), "rotation_euler", (0, 0, rad((5, -7, 3, -4, 6, -2)[k]))) for k in range(6)]
    with gruppe("klokke"): D3(kant_(s.dreid([(0, 0), (.128, 0), (.128, .05), (.112, .058), (0, .058)], messing, 56, (bx + .02, -.05, 1.365))), (90, 0, 0)); plate(.112, -.1085, bx + .02, 1.365, urgrunn, .001); blad("urskive", .176, .176, bx + .02, -.1105, 1.365, m=urgrunn_hvit); ring(s, .118, .010, messing, (bx + .02, -.108, 1.365), "y")
    with gruppe("smaa1"): fjol(s, (.085, .11, .003), (2.09, -.545, .8505), papir, 0, vri=(rad(-8), 0, rad(12)))
    with gruppe("kikkhull"): s.boks((.10, .10, .10), (bx - .28, -.40, .863), blykloss, .006); s.boks((.05, .006, .05), (bx - .28, -.453, .863), messing, .002); plate(.007, -.455, bx - .28, .863, svart, .004)
    qx = .95
    for i in range(4):
        with gruppe(f"kilde{i + 1}"): x = .37 + .22 * i; blyboks(x, -.20, .812, .080, .13); s.boks((.07, .006, .055), (x, -.283, .875), papir, .002); skrift("ABCD"[i], .045, blekk, x, -.287, .859)
    with gruppe("stoppere"):
        rx = 1.36; s.boks((.56, .14, .025), (rx, -.52, .824), mork, .004)
        for k, (m, t, n) in enumerate(((papir, .003, "papir"), (alu, .010, "5 mm Al"), (blykloss, .030, "2 cm Pb"))): x = rx - .19 + .19 * k; s.boks((.13, t, .13), (x, -.50, .902), m, .001); s.boks((.15, .008, .035), (x, -.594, .826), papir, .002); skrift(n, .024, blekk, x, -.5985, .819)
    with gruppe("telleverk"): s.boks((.42, .26, .30), (1.86, -.22, .96), jern, .014); maaler(1.77, -.35, 1.00, .075, "/min", .25, ("0", "", "", "", "")); [plate(.016, -.35, 1.95 + .055 * k, .90, bakelitt, .02) for k in range(2)]; s.boks((.13, .006, .05), (1.975, -.352, 1.03), svart, .002); blad("tellevindu", .122, .044, 1.975, -.3565, 1.03)
    with gruppe("jod"): blyboks(2.28, -.34, .812, .085, .17); s.boks((.10, .006, .06), (2.28, -.427, .895), papir, .002); blad("jodlapp", .098, .058, 2.28, -.4315, .895); s.ror([(2.28, -.34, .88), (2.28, -.34, .97)], .016, glass)
    def jodlokk(x, y, z): kant_(s.dreid([(0, 0), (.090, 0), (.090, .028), (.03, .034), (0, .034)], blykloss, 40, (x, y, z))); s.ror([(x, y, z + .03), (x, y, z + .06)], .014, messing); s.kule(.020, (x, y, z + .065), messing, 16)
    with gruppe("jodlokk"): jodlokk(2.28, -.34, .984); s.boks((.05, .022, .045), (2.28, -.440, .972), messing, .004)
    with gruppe("jodlokk_ut"): jodlokk(2.455, -.545, .812)
    with gruppe("halv"): s.boks((.62, .012, .685), (.95, -.024, 1.52), papir, 0); blad("halv", .62, .689, .95, -.032, 1.52); [s.boks((.66, .02, .025), (.95, -.034, 1.52 + w * .355), mork, .004) for w in (-1, 1)]
    with gruppe("hylle"): s.boks((1.20, .24, .03), (2.10, -.13, 1.50), eik, .006); [s.boks((.03, .18, .12), (2.10 + w * .48, -.10, 1.43), jern, .004) for w in (-1, 1)]
    with gruppe("uranglass"): kant_(s.dreid([(0, 0), (.045, 0), (.022, .03), (.022, .06), (.075, .16), (.068, .16), (.016, .065), (0, .06)], uranglass, 36, (1.68, -.13, 1.516))); kant_(s.dreid([(0, 0), (.035, 0), (.055, .09), (.030, .20), (.045, .25), (.038, .25), (.022, .20), (0, .19)], uranglass, 36, (1.86, -.13, 1.516)))
    with gruppe("salt"): kant_(s.dreid([(0, 0), (.055, 0), (.055, .15), (0, .15)], hvit, 32, (2.09, -.13, 1.516))); kant_(s.dreid([(0, 0), (.058, 0), (.058, .025), (0, .025)], blaa, 32, (2.09, -.13, 1.666))); s.boks((.075, .004, .06), (2.09, -.187, 1.585), papir, .001); skrift("KCl", .036, blekk, 2.09, -.1905, 1.573)
    with gruppe("kaktus"): kant_(s.dreid([(0, 0), (.045, 0), (.060, .09), (.052, .09), (0, .08)], terra, 28, (2.32, -.13, 1.516))); s.dreid([(0, 0), (.032, .01), (.040, .06), (.036, .13), (.018, .165), (0, .17)], kaktus, 20, (2.32, -.13, 1.595)); s.kule(.022, (2.355, -.14, 1.70), kaktus, 14); s.kule(.011, (2.32, -.13, 1.77), s.stoff((.75, .12, .35), 0, .6), 10)
    with gruppe("dosimetre"): s.boks((.24, .02, .20), (2.54, -.10, 1.625), mork, .004); [s.boks((.045, .012, .065), (2.47 + .07 * (k % 3), -.118, 1.67 - .085 * (k // 3)), (blaa, rod, gul)[k % 3], .003) for k in range(6)]
    with gruppe("hansker"): [s.boks((.10, .16, .035), (2.02 + .13 * k, -.52, .828), laer, .015) for k in range(2)]; [s.boks((.035, .07, .03), (1.955 + .26 * k, -.49, .828), laer, .012) for k in range(2)]

# ---------- Høyre: tåkekammeret, filmen, nuklidekartet og skapet med mineraler ----------
with vegg("hoyre"):
    tx = -1.55
    with gruppe("taakebord"): s.boks((2.45, .66, .05), (tx, -.35, .78), eik, .010); bein(tx, -.35, 2.45, .66, .76, None, .08)
    with gruppe("taakekammer"):
        cx = tx - .78; kant_(s.dreid([(0, 0), (.24, 0), (.24, .06), (0, .06)], jern, 56, (cx, -.36, .806))); s.dreid([(0, .062), (.215, .062)], svart, 48, (cx, -.36, .806)); ring(s, .222, .006, messing, (cx, -.36, .872), "z"); ring(s, .222, .009, messing, (cx, -.36, .985), "z"); [s.ror([(cx + .222 * math.cos(a), -.36 + .222 * math.sin(a), .87), (cx + .222 * math.cos(a), -.36 + .222 * math.sin(a), .985)], .004, messing) for a in np.linspace(.3, .3 + math.tau, 9)[:-1]]; s.ror([(cx - .01, -.35, .872), (cx + .07, -.41, .872)], .0045, hvit); s.ror(boyd([(cx - .01, -.35, .871), (cx - .08, -.30, .871), (cx - .13, -.33, .871), (cx - .19, -.27, .871)], .03), .0018, hvit)
        s.boks((.10, .10, .14), (cx + .33, -.36, .90), bakelitt, .010); D3(s.dreid([(0, 0), (.035, 0)], lampelys, 24, (cx + .279, -.36, .91)), (0, -90, 0))
    with gruppe("fremviser"): x = tx - .16; s.boks((.24, .34, .20), (x, -.33, .925), gronn, .012); s.ror([(x, -.50, .95), (x, -.60, .95)], .032, messing); [D3(kant_(s.dreid([(0, -.012), (.085, -.012), (.085, .012), (0, .012)], staal, 36, (x + .10, -.33 + w * .10, 1.12))), (0, 90, 0)) for w in (-1, 1)]
    with gruppe("film"): fx_ = tx + .62; D3(s.boks((1.06, .05, .34), (fx_, -.34, .985), jern, .008), (-28, 0, 0)); D3(s.boks((1.02, .006, .30), (fx_, -.34 - .027 * math.cos(rad(28)), .985 + .027 * math.sin(rad(28))), skjermlys, 0), (-28, 0, 0)); blad("film", 1.00, .262, fx_, -.34 - .033 * math.cos(rad(28)), .985 + .033 * math.sin(rad(28)), (-28, 0, 0), skjermlys)
    with gruppe("filmlapp"): D3(s.boks((.86, .012, .095), (fx_, -.595, .852), mork, .003), (-24, 0, 0)); blad("filmlapp", .84, .078, fx_, -.595 - .0075 * math.cos(rad(24)), .852 + .0075 * math.sin(rad(24)), (-24, 0, 0))
    with gruppe("kart"): blad("kart", 1.94, 1.24, tx + .10, -.036, 1.92); s.boks((1.94, .012, 1.24), (tx + .10, -.029, 1.92), papir, 0); [s.boks((2.00, .03, .035), (tx + .10, -.036, 1.92 + w * .635), mork, .008) for w in (-1, 1)]
    mx = .62
    with gruppe("mineralskap"): s.boks((1.22, .46, 1.10), (mx, -.24, .57), mork, .012); s.boks((1.26, .50, .04), (mx, -.25, 1.14), eik, .008); [(s.boks((.375, .02, .225), (mx - .39 + .39 * (k % 3), -.475, .98 - .25 * (k // 3)), eik, .006), s.boks((.21, .008, .075), (mx - .39 + .39 * (k % 3), -.488, 1.015 - .25 * (k // 3)), messing, .002), blad(f"skuff{k + 1}", .20, .065, mx - .39 + .39 * (k % 3), -.4925, 1.015 - .25 * (k // 3)), s.kule(.014, (mx - .39 + .39 * (k % 3), -.497, .935 - .25 * (k // 3)), messing, 14)) for k in range(12)]
    with gruppe("mineraler"): [krystaller(mx - .48 + .19 * k, -.20, 1.158, m, 7, .055, k) for k, m in enumerate(krystall)]

    with gruppe("husk"): s.boks((.50, .012, .625), (mx, -.024, 1.80), staal, 0); blad("husk", .50, .625, mx, -.032, 1.80); [s.kule(.009, (mx + w * .22, -.036, 2.08), staal, 10) for w in (-1, 1)]
    with gruppe("veggur"): plate(.17, 0, 1.62, 2.18, mork, .05); plate(.155, -.050, 1.62, 2.18, s.stoff((.84, .83, .78), 0, .85), .004); blad("veggur", .212, .212, 1.62, -.0555, 2.18); ring(s, .160, .012, messing, (1.62, -.05, 2.18), "y")
    with gruppe("tang"): [s.ror([(1.50 + w * .015, -.03, 1.86), (1.50 - w * .035, -.03, 1.30), (1.50 - w * .012, -.03, 1.12)], .008, staal) for w in (-1, 1)]; [ring(s, .030, .007, staal, (1.50 + w * .030, -.03, 1.885), "y") for w in (-1, 1)]; s.kule(.013, (1.50, -.035, 1.55), messing, 12)
    with gruppe("forkle"):
        s.ror([(2.20, 0, 1.76), (2.20, -.10, 1.77)], .012, messing); p = [(2.20 + (u - .5) * (.30 + .34 * min(1, v * 2.4)), -.065 - .020 * math.sin(u * 13 + v * 2) * (.3 + v), 1.74 - 1.10 * v) for v in np.linspace(0, 1, 16) for u in np.linspace(0, 1, 26)]; s.flate(p, [(26 * j + i, 26 * j + 26 + i, 26 * j + 27 + i, 26 * j + 1 + i) for j in range(15) for i in range(25)], tekstur(s.stoff((.1, .1, .1), 0, .7), 9, (.05, .075, .11), (.075, .105, .15)), True)
    with gruppe("vask"): s.boks((.62, .46, .20), (2.62, -.24, .84), porselen, .030); s.boks((.50, .34, .02), (2.62, -.25, .935), staal, .008); s.ror(boyd([(2.62, -.02, 1.12), (2.62, -.22, 1.12), (2.62, -.22, 1.02)], .05), .013, messing); s.ror([(2.62, -.12, .75), (2.62, -.12, .02)], .028, staal)

# ---------- Bak: døra inn, nøklene, fotoplatene, telleren, pengeskapet og bøkene ----------
with vegg("bak"):
    with gruppe("inngang"): ix = -2.55; s.boks((1.20, .14, 2.24), (ix, 0, 1.12), jern, .015); s.boks((.98, .06, 2.04), (ix, -.09, 1.05), bly, .010); [s.boks((.98, .014, .035), (ix, -.122, z), jern, .004) for z in (.25, .75, 1.75)]; [plate(.013, -.120, ix + w * .45, .12 + .21 * k, staal, .012) for w in (-1, 1) for k in range(10)]; s.boks((.05, .06, .26), (ix + .36, -.15, 1.10), messing, .010); skilt("Mørkerommet", ix, -.128, 1.48, .50, .09)
    nx = -1.12
    with gruppe("noekkeltavle"): s.boks((.92, .03, .56), (nx, -.015, 1.62), petrol, .008); s.boks((.96, .02, .03), (nx, -.02, 1.90), messing, .004)
    with gruppe("noekler"): blad("noekler", .88, .50, nx, -.0315, 1.62)
    with gruppe("platebord"): s.boks((1.10, .52, .05), (nx, -.28, .80), eik, .010); bein(nx, -.28, 1.10, .52, .78, None, .07); s.boks((1.00, .44, .18), (nx, -.28, .69), mork, .008); s.boks((.98, .004, .15), (nx, -.501, .69), svart, 0)
    def pskuff(k, y=0): x = nx + .33 * (k - 1); s.boks((.31, .02, .14), (x, -.512 + y, .69), eik, .006); s.kule(.014, (x, -.532 + y, .69), messing, 14); y and (s.boks((.29, -y, .010), (x, -.505 + y / 2, .632), mork, 0), [s.boks((.010, -y, .10), (x + w * .145, -.505 + y / 2, .680), mork, 0) for w in (-1, 1)])
    for k in range(3):
        with gruppe(f"pskuff{k + 1}"): pskuff(k)
        with gruppe(f"pskuff{k + 1}_ut"): pskuff(k, -.17)
        with gruppe(f"plate{k + 1}"): x = nx - .385 + .295 * k; D3(s.boks((.285, .010, .220), (x, -.33, .915), bakelitt, .002), (-34, 0, 0)); blad(f"plate{k + 1}", .27, .2052, x, -.33 - .0065 * math.cos(rad(34)), .915 + .0065 * math.sin(rad(34)), (-34, 0, 0), fotoark); s.boks((.20, .05, .012), (x, -.37, .832), svart, .003)
    with gruppe("stein"):
        o = s.kule(.075, (0, 0, 0), stein, 14); q = np.random.default_rng(5)
        for v in o.data.vertices: v.co *= 1 + q.uniform(-.13, .13); v.co.z *= .72
        o.data.shade_flat(); o.location = (nx + .45, -.34, .872)
    kx_ = .02
    with gruppe("tellerskap"): kasse(kx_, -.005, 1.52, .70, .26, .72, jern, .025); s.boks((.64, .006, .66), (kx_, -.031, 1.52), hvit, 0); s.ror([(kx_ - .21, -.03, 1.70), (kx_ - .21, -.12, 1.70)], .008, messing); s.ror([(kx_ + .04, -.03, 1.72), (kx_ + .04, -.14, 1.72)], .008, messing)
    def tellerdor(): s.boks((.68, .02, .70), (kx_, -.275, 1.52), gul, .006); [s.boks(a, (kx_ + c, -.288, 1.52 + d), messing, .004) for a, c, d in (((.68, .012, .03), 0, .335), ((.68, .012, .03), 0, -.335), ((.03, .012, .70), .325, 0), ((.03, .012, .70), -.325, 0))]; skilt("Geigerteller", kx_, -.291, 1.72, .42, .075); plate(.026, -.285, kx_ + .27, 1.50, messing, .010); s.boks((.007, .004, .022), (kx_ + .27, -.297, 1.496), svart, 0); plate(.030, -.285, kx_, 1.49, svart, .004); [s.flate([(kx_ + r * math.cos(rad(a + d)), -.2875, 1.49 + r * math.sin(rad(a + d))) for r, d in ((.045, -30), (.15, -30), (.16, 0), (.15, 30), (.045, 30))], [(0, 1, 2, 3, 4)], svart) for a in (90, 210, 330)]
    THX, THY = kx_ - .34, -.275
    with gruppe("tellerdoer"): tellerdor()
    with gruppe("tellerdoer_ut"): vri_ut(tellerdor, THX, THY, -108)
    with gruppe("teller"):
        s.boks((.30, .10, .19), (kx_ + .04, -.140, 1.50), gul, .018); maaler(kx_ + .10, -.192, 1.52, .058, "/s", .06, ("0", "", "", "", "")); s.boks((.09, .006, .07), (kx_ - .055, -.192, 1.53), svart, .003); [plate(.010, -.192, kx_ - .08 + .04 * k, 1.45, bakelitt, .014) for k in range(2)]; s.ror(boyd([(kx_ - .06, -.14, 1.60), (kx_ - .06, -.14, 1.70), (kx_ + .14, -.14, 1.70), (kx_ + .14, -.14, 1.60)], .025), .010, bakelitt)
        s.ror([(kx_ - .21, -.12, 1.36), (kx_ - .21, -.12, 1.64)], .024, staal); s.ror([(kx_ - .21, -.12, 1.64), (kx_ - .21, -.12, 1.68)], .027, bakelitt); s.ror(boyd([(kx_ - .21, -.12, 1.36), (kx_ - .21, -.12, 1.29), (kx_ + .04, -.14, 1.27), (kx_ + .04, -.14, 1.40)], .04), .006, svart)
    with gruppe("pengeskap"): sx_ = .62; kasse(sx_, -.02, .50, .76, .56, .92, gronn, .05); s.boks((.66, .46, .02), (sx_, -.29, .48), jern, .003)
    def pdor(): s.boks((.66, .03, .80), (sx_, -.590, .50), petrol, .012); [hjul(sx_ - .11 + .11 * k, -.595, .62, .048, messing) for k in range(3)]; s.boks((.36, .008, .060), (sx_, -.609, .49), messing, .002); skrift("Døgn", .044, blekk, sx_, -.6145, .476); ring(s, .070, .010, messing, (sx_ + .18, -.635, .30), "y"); [s.ror([(sx_ + .18 - .07 * math.cos(a), -.635, .30 - .07 * math.sin(a)), (sx_ + .18 + .07 * math.cos(a), -.635, .30 + .07 * math.sin(a))], .006, messing) for a in (.2, 1.25, 2.3)]
    PHX, PHY = sx_ - .33, -.59
    with gruppe("pdoer"): pdor()
    with gruppe("pdoer_ut"): vri_ut(pdor, PHX, PHY, -110)
    with gruppe("blykapsel"): cx_ = sx_ - .15; kant_(s.dreid([(0, 0), (.060, 0), (.060, .17), (.069, .17), (.069, .21), (0, .21)], blykloss, 40, (cx_, -.40, .491))); ring(s, .061, .005, messing, (cx_, -.40, .57), "z"); skrift("1896", .034, messing, cx_, -.4635, .598); skrift("1911", .034, messing, cx_, -.4635, .515)
    with gruppe("sveiv"): s.ror(boyd([(sx_ + .02, -.36, .505), (sx_ + .14, -.36, .505), (sx_ + .14, -.46, .505), (sx_ + .22, -.46, .505)], .015), .011, staal); s.ror([(sx_ + .18, -.46, .512), (sx_ + .28, -.46, .512)], .018, eik)
    hx = 1.95; BOKER = ("Becquerel 1896", "Marie Curie", "Gleditsch", "De lysende viserne", "Wilsons tåke", "Alfa, beta, gamma", "Rutherford 1911", "Meitner", "Stjernenes støv"); s.bok = {}
    with gruppe("bokhylle"):
        [s.boks((.04, .30, 2.02), (hx + w * .60, -.16, 1.01), mork, .006) for w in (-1, 1)]; s.boks((1.20, .02, 2.02), (hx, -.02, 1.01), mork, 0); [s.boks((1.18, .29, .035), (hx, -.16, z), mork, .005) for z in (.08, .50, .92, 1.42, 2.01)]; x = hx - .56; FB = (petrol, rod, gronn, laer, blaa, mork, oxblod, bakelitt, grn)
        for i, n1 in enumerate(BOKER): b_ = .10; h = (.36, .34, .37, .38, .35, .36, .39, .34, .37)[i]; s.bok[i] = (x, b_, h); s.boks((b_, .20, h), (x + b_ / 2, -.19, 1.438 + h / 2), FB[i], .007); o = tall(s, n1, .038, s.stoff((.9, .72, .35), 0, .5)); o.rotation_euler = (rad(90), rad(-90), 0); o.location = (x + b_ / 2 + .012, -.2915, 1.438 + h / 2); x += b_ + .012
        for z in (.518, .098):
            x = hx - .56
            while x < hx + .46: b_, h = float(g.uniform(.035, .075)), float(g.uniform(.24, .34)); s.boks((b_, .19, h), (x + b_ / 2, -.17, z + h / 2), FB[int(g.integers(9))], .005); x += b_ + .004
    with gruppe("eske"): s.boks((.34, .22, .22), (hx - .34, -.17, 1.05), laer, .010); skilt("Ferien 1975", hx - .34, -.283, 1.06, .22, .05)
    with gruppe("smaa2"): fjol(s, (.10, .003, .08), (hx - .42, -.20, 1.185), papir, 0, vri=(rad(-10), rad(-12), 0))
    with gruppe("termos"): kant_(s.dreid([(0, 0), (.048, 0), (.048, .22), (.036, .25), (0, .25)], rod, 32, (hx + .10, -.17, .938))); kant_(s.dreid([(0, 0), (.040, 0), (.034, .06), (0, .06)], staal, 28, (hx + .10, -.17, 1.188))); kant_(s.dreid([(0, 0), (.032, 0), (.038, .08), (.033, .08), (0, .01)], hvit, 28, (hx + .24, -.20, .938)))
    with gruppe("kost"): s.ror([(2.74, -.10, .20), (2.77, -.03, 1.55)], .013, eik); s.boks((.30, .07, .06), (2.74, -.11, .19), mork, .008); s.boks((.29, .06, .13), (2.74, -.11, .10), gul, .010)
    with gruppe("boette"): kant_(s.dreid([(0, 0), (.11, 0), (.15, .28), (.142, .28), (.13, .22), (0, .23)], staal, 36, (-.18, -.22, 0))); s.dreid([(0, .235), (.133, .225)], s.stoff((.50, .38, .20), 0, .95), 32, (-.18, -.22, 0))

# ---------- Midt på gulvet: brevet, tralla og krakken, lampene i taket ----------
TX, TY = -.10, -1.75
with gruppe("lesebord"): kant_(s.dreid([(0, 0), (.36, 0), (.36, .035), (0, .035)], eik, 64, (TX, TY, .80))); s.ror([(TX, TY, .05), (TX, TY, .80)], .035, jern); [s.ror(boyd([(TX, TY, .20), (TX + .20 * math.cos(a), TY + .20 * math.sin(a), .10), (TX + .32 * math.cos(a), TY + .32 * math.sin(a), .02)], .05), .022, jern) for a in (.5, 2.6, 4.7)]
with gruppe("brev"): q = D3(s.boks((.40, .018, .52), (TX, TY + .02, 1.035), mork, .006), (-32, 0, 0)); s.boks((.40, .05, .02), (TX, TY - .135, .845), mork, .005); blad("brev", .355, .497, TX, TY + .02 - .0105 * math.cos(rad(32)), 1.035 + .0105 * math.sin(rad(32)), (-32, 0, 0)); s.ror([(TX, TY + .04, 1.04), (TX, TY + .20, .84)], .010, mork)
VX, VY = 1.35, -.55
with gruppe("tralle"): [s.boks((.62, .42, .025), (VX, VY, z), staal, .006) for z in (.22, .62)]; [s.ror([(VX + a * .29, VY + b * .19, .07), (VX + a * .29, VY + b * .19, .80 if a > 0 else .62)], .012, staal) for a in (-1, 1) for b in (-1, 1)]; s.ror([(VX + .29, VY - .19, .80), (VX + .29, VY + .19, .80)], .014, bakelitt); [D3(s.dreid([(0, -.014), (.045, -.014), (.045, .014), (0, .014)], svart, 24, (VX + a * .29, VY + b * .19, .046)), (90, 0, 0)) for a in (-1, 1) for b in (-1, 1)]
with gruppe("beholdere"): [blyboks(VX - .18 + .17 * k, VY + .03 * (-1) ** k, .634, .062, .13) for k in range(3)]; [s.boks((.20, .10, .10), (VX - .12 + .21 * k, VY, .284), blykloss, .006) for k in range(2)]
with gruppe("krakk"): kx, ky = -1.55, -.62; kant_(s.dreid([(0, 0), (.17, 0), (.17, .035), (0, .035)], eik, 40, (kx, ky, .56))); [s.ror([(kx + .10 * math.cos(a), ky + .10 * math.sin(a), .56), (kx + .17 * math.cos(a), ky + .17 * math.sin(a), 0)], .016, jern) for a in (.8, 2.35, 3.95, 5.5)]
LAMPER = [(-1.55, -1.3), (1.55, -1.3)]
for i, (x, y) in enumerate(LAMPER):
    with gruppe(f"taklampe{i + 1}"): s.ror([(x, y, TAK), (x, y, 2.50)], .010, jern); kant_(s.dreid([(.04, .17), (.07, .15), (.24, .02), (.245, 0), (.232, 0), (.06, .13)], gronn, 56, (x, y, 2.36))); s.kule(.085, (x, y, 2.39), lampelys, 28)

# ---------- Lyset ----------
def lamper(l): return [s.lampe(a, m, w, st, f) for a, m, w, st, f in l]
KRYSS = [((-1.2, -2.3, 2.15), (-1.0, 1.7, 1.25)), ((1.3, -2.3, 2.15), (1.3, 1.7, 1.25)), ((1.0, -1.2, 2.15), (-3.4, -1.0, 1.1)), ((-1.0, -1.4, 2.15), (3.4, -1.5, 1.1)), ((-.9, -.6, 2.15), (-.8, -4.3, 1.1)), ((1.1, -.6, 2.15), (1.2, -4.3, 1.1))]
LYS = {"hvitt": lamper([((x, y, 2.30), (x, y - .001, 0), 64, .45, (.92, .97, 1)) for x, y in LAMPER] + [(a, m, 30, .9, (.96, .98, 1)) for a, m in KRYSS]),
       "ovn": lamper([((x, y, 2.30), (x, y - .001, 0), 12, .45, (.80, .90, 1)) for x, y in LAMPER] + [(a, m, 5, .9, (.80, .90, 1)) for a, m in KRYSS] + [((ox, 1.02, 1.22), (ox, -2, .9), 95, .42, (1, .52, .16))])}
for l in LYS.values():
    for o in l: o.visible_camera = False
for k in ("hvitt", "ovn"): [setattr(o.data, "spread", rad(100)) for o in LYS[k][2:8]]
def lys(n):
    for k, l in LYS.items(): [setattr(o, "hide_render", k != n) for o in l]
    emi(lampelys).default_value = 1.5 if n == "hvitt" else .7; emi(glod).default_value = .16 if n == "hvitt" else 2.6; s.S.view_settings.exposure = 0

# ---------- Det som åpner seg, og stedene bildene er tatt fra ----------
NED = {"doer_ut": "doer", "lokk_ut": "lokk", "loggdoer_ut": "loggdoer", "jodlokk_ut": "jodlokk", "tellerdoer_ut": "tellerdoer", "pdoer_ut": "pdoer", **{f"pskuff{k}_ut": f"pskuff{k}" for k in (1, 2, 3)}}   # det som er åpent, erstatter det som er lukket
UTE = (*NED, "maskin", "klokke", "logg", "teller", "blykapsel", "sveiv", "sveiv_paa", "stein", "plate1", "plate2", "plate3")   # vises ikke fra start
SYN = {"foran": ((0, -3.9, 1.62), (0, 1.7, 1.38)), "hoyre": ((-2.6, -1.35, 1.62), (3.4, -1.3, 1.25)), "bak": ((0, 1.0, 1.62), (0, -4.3, 1.25)), "venstre": ((2.6, -1.35, 1.62), (-3.4, -1.3, 1.25))}
def paa_vegg(v, x, y, z): return tuple(Matrix.Translation((*vegg.T[v][1], 0)) @ Matrix.Rotation(rad(vegg.T[v][0]), 4, "Z") @ Vector((x, y, z)))
PV = lambda v, a, c, f: (paa_vegg(v, *a), paa_vegg(v, *c), f)
NAER = {   # nærbildene: (fra, mot, brennvidde). De nederste er bare for kameraet i 3D, for der tegner nettleseren hele nærbildet
    "loggskap": PV("venstre", (-2.35, -1.75, .92), (-2.35, -.47, .66), 46), "borg": PV("venstre", (1.17, -1.80, 1.42), (1.17, -.30, .92), 27), "pengeskap": PV("bak", (.62, -1.85, .95), (.62, -.59, .56), 44), "tellerskap": PV("bak", (.02, -1.55, 1.56), (.02, -.2, 1.52), 44), "mineralskap": PV("hoyre", (.62, -1.95, .95), (.62, -.47, .64), 26.5), "hylle": PV("bak", (1.95, -1.75, 1.66), (1.95, 0, 1.60), 44),
    "mur": PV("venstre", (-.45, -1.7, 1.30), (-.45, 0, 1.29), 34), "klokke": PV("venstre", (-.43, -.9, 1.37), (-.43, 0, 1.365), 48), "noekler": PV("bak", (-1.12, -1.6, 1.62), (-1.12, 0, 1.62), 50), "plate": PV("bak", (-1.12, -1.35, 1.45), (-1.12, -.36, .92), 40), "film": PV("hoyre", (-.93, -1.45, 1.55), (-.93, -.34, .98), 38), "kart": PV("hoyre", (-1.45, -1.9, 1.90), (-1.45, 0, 1.92), 34), "taake": PV("hoyre", (-2.33, -1.3, 1.65), (-2.33, -.36, .86), 46), "brett": PV("foran", (-2.87, -1.6, 1.45), (-2.87, 0, 1.42), 50), "ovn": PV("foran", (-.35, -2.0, 1.40), (-.35, 0, 1.25), 27),
    "logg": PV("venstre", (-2.51, -1.0, 1.75), (-2.51, -.24, 1.13), 48), "halv": PV("venstre", (.95, -1.7, 1.55), (.95, 0, 1.52), 50), "jod": PV("venstre", (2.1, -1.5, 1.35), (2.1, -.3, .92), 46), "masser": PV("foran", (1.47, -1.7, 1.55), (1.47, 0, 1.52), 50), "binding": PV("foran", (-.92, -1.7, 1.95), (-.92, 0, 2.24), 48), "modeller": PV("foran", (-2.45, -1.8, 1.9), (-2.45, 0, 2.18), 34), "husk": PV("hoyre", (.62, -1.6, 1.78), (.62, 0, 1.80), 50), "brev": ((TX, TY - 1.0, 1.55), (TX, TY, 1.04), 44)}
[vis(G[n], False) for n in UTE]; vis([MASKLYS], False)
if __name__ == "__main__" and "3d" not in (hva or []):
    har = lambda n: not hva or n in hva
    def felt(n, v, x0, x1, z0, z1, y): s.merker[n + "_a"], s.merker[n + "_b"] = paa_vegg(v, x0, y, z1), paa_vegg(v, x1, y, z0)   # øverst til venstre og nederst til høyre
    def rent(fil): s.ta(f"{ut}/{fil}"); s.merker = {}
    def sett(fra, mot, brenn=50, orto=None, b=1920, h=1080): s.se(fra, mot, brenn); s.kam.data.type = "ORTHO" if orto else "PERSP"; s.kam.data.ortho_scale = orto or 6; s.S.render.resolution_x, s.S.render.resolution_y = (b // 2, h // 2) if SNAR else (b, h)
    def aapne(n, ja=True): vis(G[n], ja); n in NED and vis(G[NED[n]], not ja)
    def merk(n): bpy.context.view_layer.update(); o = FLATER[n]; s.merker.update({f"{n}_{i}": tuple(o.matrix_world @ v.co) for i, v in enumerate(o.data.vertices)})   # hjørnene til et ark: nede til venstre, nede til høyre, oppe til høyre, oppe til venstre
    GULV = ("lesebord", "brev", "tralle", "beholdere", "krakk"); mot = lambda v: ([vis(G[n], v == "foran") for n in GULV], sett(*SYN[v], 19))   # det som står på gulvet, vises bare på bildet av veggen foran
    vegg_ = lambda v: v in hva or not any(q in hva for q in SYN) if hva else True   # «vegger,ut,hoyre» lager bare bildene av veggen til høyre
    s.merker = {}; ALT = [n for n in UTE if n not in ("doer_ut", "maskin", "blykapsel", "sveiv", "teller")]; lys("hvitt")
    if har("vegger"): [(mot(v), rent(f"{v}-h")) for v in SYN if vegg_(v)]
    # «ut» er det samme med alt åpent. bygg/laas_bly.py klipper ut bitene. I lyset fra ovnen er alt åpnet, også døra
    [aapne(n) for n in ALT]; vis(G["tang"], False)
    if har("ut"):
        if vegg_("foran"): mot("foran"); felt("k_sveiv_paa", "foran", -1.82, -1.53, .85, 1.04, -.42); rent("ut-foran-h")
        if vegg_("hoyre"): mot("hoyre"); felt("k_tang", "hoyre", 1.42, 1.58, 1.08, 1.96, -.03); rent("ut-hoyre-h")
        if vegg_("bak"): mot("bak"); [felt(f"k_pskuff{k + 1}", "bak", -1.12 + .33 * (k - 1) - .162, -1.12 + .33 * (k - 1) + .162, .59, .775, -.69) for k in range(3)]; [felt(f"k_plate{k + 1}", "bak", -1.505 + .295 * k - .146, -1.505 + .295 * k + .146, .83, 1.03, -.34) for k in range(3)]; felt("k_stein", "bak", -.77, -.57, .82, .95, -.36); felt("k_tellerdoer", "bak", -.62, .42, 1.06, 1.98, -.30); felt("k_pdoer", "bak", -.02, 1.06, .0, 1.02, -.62); rent("ut-bak-h")
        if vegg_("venstre"): mot("venstre"); felt("k_lokk", "venstre", -.70, -.16, 1.20, 1.54, -.16); felt("k_lokk_ut", "venstre", -.44, .24, .80, 1.02, -.50); felt("k_loggdoer", "venstre", -3.0, -1.82, .0, 1.05, -.50); felt("k_logg", "venstre", -2.76, -2.26, 1.045, 1.24, -.32); felt("k_jodlokk", "venstre", 2.17, 2.56, .80, 1.10, -.42); rent("ut-venstre-h")
    if har("ovn"): lys("ovn"); [aapne(n) for n in ("doer_ut", "maskin")]; vis([MASKLYS], True); [(mot(v), rent(f"{v}-o")) for v in SYN if vegg_(v)]; [aapne(n, False) for n in ("doer_ut", "maskin")]; vis([MASKLYS], False); lys("hvitt")
    [aapne(n, False) for n in ALT]; vis([o for n in (*GULV, "tang") for o in G[n]], True); vis([o for n in GULV for o in G[n]], False)
    if har("mur"): sett(paa_vegg("venstre", -.45, -1.2, 1.31), paa_vegg("venstre", -.45, 0, 1.31), orto=1.92); felt("mur", "venstre", -1.27, .30, .81, 1.74, -.16); felt("lokk", "venstre", -.67, -.17, 1.225, 1.53, -.16); rent("mur")
    if har("klokke"): [aapne(n) for n in ("lokk_ut", "klokke")]; sett(paa_vegg("venstre", -.43, -1.2, 1.365), paa_vegg("venstre", -.43, 0, 1.365), orto=.56); merk("urskive"); rent("klokke"); [aapne(n, False) for n in ("lokk_ut", "klokke")]
    if har("loggskap"): sett(*NAER["loggskap"]); [felt(f"hjul{k}", "venstre", -2.35 - .195 + .11 * k + (.06 if k > 1 else 0) - .024, -2.35 - .195 + .11 * k + (.06 if k > 1 else 0) + .024, .658, .742, -.515) for k in range(4)]; rent("loggskap")
    if har("borg"): sett(*NAER["borg"]); [felt(f"kilde{i + 1}", "venstre", .37 + .22 * i - .085, .37 + .22 * i + .085, .80, .955, -.28) for i in range(4)]; felt("stoppere", "venstre", 1.08, 1.64, .80, .975, -.52); [felt(f"stopp{k}", "venstre", 1.17 + .19 * k - .075, 1.17 + .19 * k + .075, .80, .975, -.52) for k in range(3)]; felt("telleverk", "venstre", 1.66, 2.06, .82, 1.11, -.36); merk("tellevindu"); merk("jodlapp"); rent("borg")
    if har("penge"):
        sett(*NAER["pengeskap"]); [felt(f"hjul{i}", "bak", .62 - .134 + .11 * i, .62 - .086 + .11 * i, .578, .662, -.640) for i in range(3)]; rent("pengeskap")
        for fil in ("pengeskap-aapen", "pengeskap-tom"): [aapne(n, fil == "pengeskap-aapen" or n == "pdoer_ut") for n in ("pdoer_ut", "blykapsel", "sveiv")]; sett(*NAER["pengeskap"]); felt("blykapsel", "bak", .39, .55, .49, .715, -.42); felt("sveiv", "bak", .62, .915, .49, .565, -.42); rent(fil)
        [aapne(n, False) for n in ("pdoer_ut", "blykapsel", "sveiv")]
    if har("teller"):
        for fil in ("teller-aapen", "teller-tom"): [aapne(n, fil == "teller-aapen" or n == "tellerdoer_ut") for n in ("tellerdoer_ut", "teller")]; sett(*NAER["tellerskap"]); felt("teller", "bak", -.23, .24, 1.25, 1.75, -.15); rent(fil)
        [aapne(n, False) for n in ("tellerdoer_ut", "teller")]
    if har("mineral"): sett(*NAER["mineralskap"]); [(felt(f"rute{k + 1}", "hoyre", .62 - .39 + .39 * (k % 3) - .187, .62 - .39 + .39 * (k % 3) + .187, .98 - .25 * (k // 3) - .112, .98 - .25 * (k // 3) + .112, -.485), merk(f"skuff{k + 1}")) for k in range(12)]; rent("mineralskap")
    if har("hylle"): sett(*NAER["hylle"]); [felt(f"bok{i}", "bak", x, x + b, 1.438, 1.438 + h, -.29) for i, (x, b, h) in s.bok.items()]; rent("hylle")
