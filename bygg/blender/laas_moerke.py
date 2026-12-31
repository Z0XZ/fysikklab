"""Mørkerommet, rom 3 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet): rommet på fire bilder i rødt lys, hvitt lys og UV, det som åpner seg, og nærbildene. bygg/laas_moerke.py gjør dem om til WebP i film/laas/moerke/.
3D-rommet lages av det samme rommet i laas_moerke3d.py.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas_moerke.py -- UTMAPPE [vegger,ut,papirskap,hylle,forst,bad,lamper,mono,skap]

Alt som er trykt eller skrevet på papir (brevet, plakaten, fotografiene, plansjen, kurvene …), er blanke ark her. Nettleseren tegner innholdet (js/spill/laas-moerke-bilder.js), for det er ulikt for hver gruppe. FLATER er arkene.
Meter, x mot høyre, y mot veggen foran, z opp. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import os, sys
KILDE = os.path.dirname(os.path.abspath(__file__)); exec(open(KILDE + "/laas_tavle.py").read().split("# ---------- Rommet ----------")[0])
FY, BYK, SX, TAK = 1.7, -4.3, 3.4, 2.75; YM = (FY + BYK) / 2; vegg.T = {"foran": (0, (0, FY)), "venstre": (90, (-SX, YM)), "hoyre": (-90, (SX, YM)), "bak": (180, (0, BYK))}
s.S.view_settings.view_transform = "Standard"; s.S.view_settings.look = "None"   # ellers blandes fargene, og da virker ikke filtrene

# ---------- Stoffer ----------
oxblod = tekstur(s.stoff((.2, .05, .04), 0, .45), 3, (.115, .030, .026), (.180, .052, .042), .06); kalk = tekstur(s.stoff((.3, .3, .3), 0, .9), 1.5, (.30, .31, .29), (.40, .41, .38), .1); taktak = tekstur(s.stoff((.3, .3, .3), 0, .9), 1.5, (.20, .20, .20), (.26, .26, .255), .1)
gulvtre = aarer(tekstur(s.stoff((.12, .07, .04), 0, .5), 2.5, (.085, .048, .028), (.165, .098, .055), .08), vri=.6); brun = s.stoff((.16, .060, .018), 0, .10); emalje = s.stoff((.74, .75, .72), 0, .22); toy = tekstur(s.stoff((.02, .02, .022), 0, .95), 20, (.014, .014, .016), (.030, .030, .034)); laer = s.stoff((.12, .055, .03), 0, .5); vaeske = s.stoff((.05, .065, .07), 0, .05); lerret = s.stoff((.78, .79, .77), 0, .9); forkletoy = tekstur(s.stoff((.2, .2, .2), 0, .95), 9, (.10, .13, .17), (.14, .17, .215))
RF, GF, BF = (s.stoff(f, 0, .3) for f in ((.62, .03, .025), (.03, .42, .08), (.04, .10, .62)))
ark_ = s.stoff((.86, .82, .72), 0, .85); fotoark = s.stoff((.88, .86, .82), 0, .6); skive = s.stoff((.84, .83, .78), 0, .6); FLATER = {}
for m in (ark_, fotoark, skive): m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = .15
def blad(navn, b, h, x, y, z, vri=(0, 0, 0), m=None):
    """Et blankt ark som vender mot oss (minus y), med midten i (x, y, z). Nettleseren tegner på det."""
    o = D3(s.flate([(-b / 2, 0, -h / 2), (b / 2, 0, -h / 2), (b / 2, 0, h / 2), (-b / 2, 0, h / 2)], [(0, 1, 2, 3)], m or ark_), vri); o.location = (x, y, z); FLATER[navn] = o; return o
def vri_ut(lag, hx, hy, grader, z=0):
    """Lager det samme en gang til, svingt om et loddrett hengsel."""
    f = set(D); lag(); bpy.context.view_layer.update(); H = Matrix.Translation((hx, hy, 0)) @ Matrix.Rotation(rad(grader), 4, "Z") @ Matrix.Translation((-hx, -hy, 0)); [setattr(o, "matrix_world", H @ o.matrix_world) for o in D if o not in f and not o.parent]
def hjul(x, y, z, r, m, t="0"): D3(kant_(s.dreid([(0, -.026), (r, -.026), (r, .026), (0, .026)], hvit, 32, (x, y, z))), (0, 90, 0)); D3(kant_(s.dreid([(0, 0), (r + .0015, 0), (r + .0015, .009), (0, .009)], m, 32, (x - .035, y, z))), (0, 90, 0)); skrift(t, r * .95, blekk, x + .004, y - r - .0015, z - r * .32)
def flaske(x, y, z, r, h, m, etikett=True):
    kant_(s.dreid([(0, 0), (r, 0), (r, h * .66), (r * .36, h * .82), (r * .36, h * .95), (0, h * .95)], m, 28, (x, y, z))); s.dreid([(0, 0), (r * .44, 0), (r * .44, h * .09), (0, h * .09)], bakelitt, 20, (x, y, z + h * .92))
    if etikett: kant_(s.dreid([(r + .0012, h * .16), (r + .0012, h * .50)], papir, 20, (x, y, z), None, rad(-150), rad(-30)))

# ---------- Rommet ----------
UX = 2.58
def panel(b, x):   # brystpanel nederst, kalk over, lister og staver
    s.boks((b, .2, 1.10), (x, .10, .55), oxblod, 0); s.boks((b, .2, 1.70), (x, .10, 1.95), kalk, 0); s.boks((b, .035, .06), (x, -.008, 1.10), mork, .006); s.boks((b, .03, .12), (x, -.012, .06), mork, .006); [s.boks((.014, .012, .92), (x - b / 2 + .30 * i, -.004, .60), mork, .003) for i in range(1, int(b / .30))]
for v, b in (("bak", 7.0), ("venstre", 6.2), ("hoyre", 6.2)):
    with vegg(v): panel(b, 0)
with vegg("foran"):   # med åpning for døra til Blyrommet
    panel(UX - .49 + 3.5, (UX - .49 - 3.5) / 2); panel(3.5 - UX - .49, (UX + .49 + 3.5) / 2); s.boks((.98, .2, .70), (UX, .10, 2.45), kalk, 0)
    with gruppe("blyrom"):   # det man ser av neste rom: blyvegger, et bord og ei skål som lyser grønt
        bv = tekstur(s.stoff((.16, .17, .19), 0, .6), 3, (.12, .13, .15), (.20, .21, .235), .08); [s.boks(a, c, bv, 0) for a, c in (((2.2, .1, 3.0), (UX, 2.0, 1.5)), ((.1, 1.9, 3.0), (UX - .95, 1.05, 1.5)), ((.1, 1.9, 3.0), (UX + .95, 1.05, 1.5)), ((2.2, 1.9, .1), (UX, 1.05, -.05)), ((2.2, 1.9, .1), (UX, 1.05, 2.75)))]
        s.boks((1.3, .5, .05), (UX, 1.62, .86), bly, .008); [s.boks((.05, .4, .84), (UX + w * .6, 1.62, .42), bly, .006) for w in (-1, 1)]; [s.boks((.20, .10, .10), (UX - .3 + .205 * k + .1 * (j % 2), 1.60, .935 + .102 * j), bly, .006) for j in range(3) for k in range(3)]; s.boks((.34, .04, .34), (UX + .1, 1.93, 1.70), gul, .004); [plate(.030, 1.905, UX + .1, 1.70, svart, .004)]; [s.flate([(UX + .1 + r * math.cos(rad(a + d)), 1.903, 1.70 + r * math.sin(rad(a + d))) for r, d in ((.045, -30), (.13, -30), (.14, 0), (.13, 30), (.045, 30))], [(0, 1, 2, 3, 4)], svart) for a in (90, 210, 330)]
        _r = bpy.data.lights.new("bly", "POINT"); _r.energy = 22; _r.color = (.85, .95, 1); _r.shadow_soft_size = .15; BLYLYS = s.nytt("blylys", _r); BLYLYS.location = (UX, .95, 2.45); BLYLYS.visible_camera = False
[s.boks((.168, 6.2, .03), (-3.32 + .172 * i, YM, -.016), gulvtre, .003) for i in range(40)]; s.boks((7.0, 6.4, .06), (0, YM, -.06), svart, 0); s.boks((7.0, 6.4, .1), (0, YM, TAK + .05), taktak, 0); [s.boks((6.9, .14, .16), (0, y, TAK - .08), mork, .01) for y in (-2.9, .3)]

# ---------- Foran: forstørreren, våtbenken, bildene på snora og døra ut ----------
with vegg("foran"):
    fx = -2.62
    with gruppe("forstorrer"):
        s.boks((1.24, .66, .05), (fx, -.34, .80), eik, .010); bein(fx, -.34, 1.24, .66, .78, None, .07); s.boks((.62, .52, .035), (fx, -.33, .843), mork, .008); s.boks((.40, .32, .010), (fx, -.38, .866), hvit, .003); [s.boks((.42, .022, .014), (fx, -.38 + w * .165, .871), staal, .003) for w in (-1, 1)]
        s.ror([(fx, -.10, .86), (fx, -.10, 2.10)], .024, staal); s.boks((.055, .012, 1.05), (fx + .058, -.10, 1.45), messing, .002); [s.boks((.034 if k % 5 else .050, .003, .004), (fx + .058, -.108, .96 + .04 * k), blekk, 0) for k in range(25)];
    with gruppe("forsthode"):   # kan flyttes opp og ned. Her står linsa 30 cm over papiret
        ZH = -.044
        s.boks((.10, .10, .12), (fx, -.10, 1.42 + ZH), jern, .010); s.boks((.07, .26, .05), (fx, -.24, 1.42 + ZH), jern, .008); D3(kant_(s.dreid([(0, 0), (.040, 0), (.040, .03), (0, .03)], bakelitt, 28, (fx - .05, -.10, 1.42 + ZH))), (0, -90, 0))
        kant_(s.dreid([(0, 0), (.115, 0), (.120, .02), (.120, .22), (.085, .30), (.035, .33), (0, .33)], gronn, 48, (fx, -.38, 1.44 + ZH))); s.boks((.27, .27, .022), (fx, -.38, 1.425 + ZH), jern, .006); [s.boks((.20 - .018 * k, .20 - .018 * k, .020), (fx, -.38, 1.395 + ZH - .023 * k), toy, .004) for k in range(6)]; kant_(s.dreid([(0, 0), (.036, 0), (.042, .012), (.042, .05), (0, .05)], messing, 36, (fx, -.38, 1.215 + ZH))); s.dreid([(0, 0), (.026, 0)], glass, 24, (fx, -.38, 1.214 + ZH))
    with gruppe("ur"): s.boks((.34, .08, .34), (-3.06, -.045, 1.72), gronn, .020); blad("ur", .28, .28, -3.06, -.087, 1.72, m=skive); [s.dreid([(0, 0), (.014, 0), (.014, .02), (0, .02)], messing, 16, (-3.06 + w * .10, -.045, 1.888)) for w in (-1, 1)]
    with gruppe("prove"): blad("prove", .44, .34, -1.98, -.006, 1.73, (0, -2, 0)); s.kule(.010, (-1.98, -.012, 1.88), rod, 12)
    vx = -.35; s.boks((3.0, .03, .62), (vx, -.012, 1.36), fliser, 0)
    with gruppe("vaatbenk"):
        s.boks((3.0, .70, .06), (vx, -.36, .84), bly, .012); s.boks((3.0, .035, .16), (vx, -.70, .82), bly, .008); bein(vx, -.36, 2.9, .64, .81, None, .08); s.boks((2.8, .56, .03), (vx, -.36, .22), eik, .006); s.ror(boyd([(.72, -.03, 1.28), (.72, -.16, 1.28), (.72, -.30, 1.28), (.72, -.30, 1.14)], .06), .014, kobber); D3(s.dreid([(0, 0), (.030, 0), (.030, .02), (0, .02)], messing, 20, (.72, -.10, 1.315)), (0, 0, 0)); [flaske(vx - 1.1 + .24 * k, -.34, .236, .075, .30, (brun, bakelitt)[k % 3 == 2]) for k in range(9)]
    for i, n in enumerate(("Fremkaller", "Stopp", "Fiks", "Vann")):
        x = -1.46 + .73 * i
        with gruppe(f"skaal{i + 1}"): s.boks((.56, .42, .012), (x, -.35, .878), emalje, .004); [s.boks((.56, .018, .075), (x, -.35 + w * .205, .912), emalje, .006) for w in (-1, 1)]; [s.boks((.018, .42, .075), (x + w * .272, -.35, .912), emalje, .006) for w in (-1, 1)]; s.boks((.53, .39, .004), (x, -.35, .918), vaeske, 0); s.boks((.26, .008, .070), (x, -.722, .83), papir, .002); blad(f"badlapp{i + 1}", .25, .062, x, -.7275, .83); s_ = s.flate([(x + a, -.35 + c, .9205) for a, c in ((-.18, -.13), (.18, -.13), (.18, .13), (-.18, .13))], [(0, 1, 2, 3)], vaeske); FLATER[f"skaalark{i + 1}"] = s_
    with gruppe("spekterbilde"): blad("spekterbilde", .40, .28, -1.10, -.065, 1.035, (-12, 0, 0), fotoark)
    s.ror([(vx - 1.52, -.30, 1.965), (vx - .8, -.30, 1.945), (vx, -.30, 1.935), (vx + .8, -.30, 1.945), (vx + 1.52, -.30, 1.965)], .004, papir); [s.boks((.04, .32, .04), (vx + w * 1.52, -.15, 1.97), mork, .005) for w in (-1, 1)]
    for i in range(5):
        x = vx + .555 * (i - 2)
        with gruppe(f"foto{i + 1}"): blad(f"foto{i + 1}", .49, .40, x, -.302, 1.725, (0, (1.5, -1, .8, -1.6, 1)[i], 0), fotoark); [s.boks((.016, .022, .060), (x + w * .17, -.302, 1.925), eik, .003) for w in (-1, 1)]
    with gruppe("flasker"):
        s.boks((2.6, .20, .03), (vx, -.11, 2.20), eik, .006); [s.boks((.03, .16, .12), (vx + w * 1.1, -.09, 2.13), jern, .004) for w in (-1, 1)]; [flaske(vx - 1.18 + .197 * k, -.12, 2.216, (.070, .055, .080)[k % 3], (.30, .24, .34)[k % 3], (brun, brun, glass, brun)[k % 4]) for k in range(13)]
    with gruppe("oppskrift"): blad("oppskrift", .36, .45, 1.52, -.006, 1.86); [s.kule(.008, (1.52 + w * .15, -.010, 2.06), messing, 10) for w in (-1, 1)]
    ux = UX; HX, HY = ux + .47, -.07   # hengslene er på høyre side
    with gruppe("karm"): [s.boks((.11, .14, 2.24), (ux + w * .545, 0, 1.12), jern, .015) for w in (-1, 1)]; s.boks((.98, .14, .14), (ux, 0, 2.17), jern, .015)
    def dorblad(): s.boks((.96, .06, 2.04), (ux, -.09, 1.05), bly, .010); [s.boks((.96, .014, .035), (ux, -.122, z), jern, .004) for z in (.25, .75, 1.75)]; [plate(.013, -.120, ux + w * .44, .12 + .21 * k, staal, .012) for w in (-1, 1) for k in range(10)]; s.boks((.05, .06, .26), (ux - .36, -.15, 1.10), messing, .010); skilt("Blyrommet", ux, -.128, 1.48, .46, .09)
    with gruppe("doer"): dorblad()
    with gruppe("doer_ut"): vri_ut(dorblad, HX, HY, 74)
    with gruppe("fotocelle"):   # låsen: et øye som ser etter to farger
        lx = 1.60; s.boks((.28, .12, .44), (lx, -.06, 1.24), jern, .012); plate(.085, -.12, lx, 1.32, messing, .02); plate(.062, -.139, lx, 1.32, svart, .004); [plate(.020, -.12, lx + w * .06, 1.11, m, .016) for w, m in ((-1, grn), (1, bakelitt))]; s.ror(boyd([(lx + .14, -.06, 1.24), (lx + .24, -.06, 1.24), (ux - .60, -.08, 1.24)], .05), .012, kobber)

    with gruppe("fotooeye"): plate(.072, -.13, 1.60, 1.32, messing, .05); plate(.058, -.175, 1.60, 1.32, svart, .008); s.kule(.048, (1.60, -.158, 1.32), glass, 24)   # settes i når skapet er åpnet

BOKER = ("De første fotografiene", "Gamle mestere", "Newton", "Maxwell 1861", "Kirchhoff og Bunsen", "Stjernelys", "Röntgen", "Cannon og Payne", "Balmer og Bohr"); s.bok = {}
# ---------- Venstre: bokhylla, spektrallampene, spektroskopet og plansjen ----------
with vegg("venstre"):
    with gruppe("bokhylle"):
        hx = -2.05; [s.boks((.04, .32, 2.05), (hx + w * .60, -.17, 1.025), mork, .006) for w in (-1, 1)]; s.boks((1.20, .02, 2.05), (hx, -.02, 1.025), mork, 0); [s.boks((1.18, .31, .035), (hx, -.17, z), mork, .005) for z in (.08, .50, .92, 1.42, 2.04)]; x = hx - .56; FB = (petrol, rod, gronn, mork, blaa, laer, oxblod, bakelitt, grn)
        for i, n1 in enumerate(BOKER): b_ = .10; h = (.36, .33, .38, .35, .37, .34, .36, .39, .37)[i]; s.bok[i] = (x, b_, h); s.boks((b_, .21, h), (x + b_ / 2, -.20, 1.438 + h / 2), FB[i], .007); o = tall(s, n1, .038, s.stoff((.9, .72, .35), 0, .5)); o.rotation_euler = (rad(90), rad(-90), 0); o.location = (x + b_ / 2 + .012, -.3065, 1.438 + h / 2); x += b_ + .012
        for z in (.518, .098):
            x = hx - .56
            while x < hx + .46: b_, h = float(g.uniform(.035, .075)), float(g.uniform(.24, .34)); s.boks((b_, .20, h), (x + b_ / 2, -.18, z + h / 2), FB[int(g.integers(9))], .005); x += b_ + .004
    with gruppe("filmbokser"): [kant_(s.dreid([(0, 0), (.115, 0), (.115, .032), (0, .032)], staal, 40, (hx - .30 + .01 * (k % 2), -.18, .938 + .034 * k))) for k in range(5)]; [kant_(s.dreid([(0, 0), (.085, 0), (.085, .05), (0, .05)], m, 40, (hx + .02, -.18, .938 + .052 * k))) for k, m in enumerate((messing, jern, messing))]; s.boks((.30, .20, .20), (hx + .36, -.18, 1.038), laer, .010)
    lx0 = .42
    with gruppe("lampebenk"): s.boks((2.95, .66, .05), (lx0, -.35, .84), eik, .010); bein(lx0, -.35, 2.95, .66, .82, None, .08); s.boks((2.7, .04, .10), (lx0, -.64, .76), mork, .006)
    lampeglass_ = s.stoff((.60, .60, .60), 0, .15)   # fargen på lyset legges på i nettleseren
    for i in range(4):
        x = -.42 + .40 * i
        with gruppe(f"lampe{i + 1}"): s.boks((.17, .17, .10), (x, -.24, .915), bakelitt, .010); s.ror([(x - .055, -.20, .96), (x - .055, -.20, 1.33)], .009, messing); s.boks((.10, .06, .02), (x - .02, -.22, 1.325), messing, .004); [kant_(s.dreid([(0, 0), (.026, 0), (.026, .035), (0, .035)], messing, 24, (x, -.24, z))) for z in (.965, 1.28)]; (gl := gruppe(f"glass{i + 1}")).__enter__(); kant_(s.dreid([(.020, 0), (.012, .05), (.012, .23), (.020, .28)], lampeglass_, 28, (x, -.24, 1.0))); gl.__exit__(); s.boks((.075, .006, .055), (x, -.328, .915), papir, .002); skrift(str(i + 1), .045, blekk, x, -.332, .899)
    with gruppe("etiketter"): s.boks((.80, .15, .02), (.18, -.52, .875), mork, .005); [(s.boks((.115, .105, .008), (.18 - .3125 + .125 * i, -.52, .889), papir, .003), setattr(tall(s, t, .044, blekk), "location", (.18 - .3125 + .125 * i, -.535, .8945))) for i, t in enumerate(("H", "He", "Ne", "Na", "Hg", "Cd"))]
    with gruppe("spektroskop"):
        qx, qy = 1.47, -.34; kant_(s.dreid([(0, 0), (.12, 0), (.12, .02), (.03, .035), (.022, .05), (.022, .21), (.11, .22), (.11, .235), (0, .235)], messing, 48, (qx, qy, .866))); s.flate([(qx + .055 * math.cos(rad(a)), qy + .055 * math.sin(rad(a)), z) for z in (1.102, 1.185) for a in (90, 210, 330)], [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], glass)
        for a, L_ in ((198, .34), (-52, .36)): c, d_ = math.cos(rad(a)), math.sin(rad(a)); s.ror([(qx + .085 * c, qy + .085 * d_, 1.142), (qx + L_ * c, qy + L_ * d_, 1.142)], .024, messing); s.ror([(qx + (L_ - .02) * c, qy + (L_ - .02) * d_, 1.142), (qx + (L_ + .05) * c, qy + (L_ + .05) * d_, 1.142)], .032 if a < 0 else .029, bakelitt)
    with gruppe("uvholder"): hx_ = -.86; s.boks((.22, .26, .40), (hx_, -.26, 1.065), jern, .012); s.boks((.13, .01, .22), (hx_, -.392, 1.10), svart, .004); uvglass = s.lys_stoff((.32, .06, 1), .02); s.boks((.10, .008, .19), (hx_, -.398, 1.10), uvglass, .003); skilt("UV", hx_, -.395, .925, .13, .055); s.ror(boyd([(hx_, -.14, 1.26), (hx_, -.14, 1.36), (hx_, -.02, 1.36)], .04), .010, svart)
    with gruppe("uvlampe"): kant_(s.dreid([(0, 0), (.030, 0), (.030, .045), (.014, .06), (0, .06)], messing, 28, (hx_ + .05, -.26, 1.265))); s.boks((.03, .004, .02), (hx_ + .05, -.292, 1.29), papir, 0)   # lampa som er satt i holderen
    with gruppe("plansje"): blad("plansje", 1.46, 1.07, .55, -.012, 1.96); [s.boks((1.52, .03, .035), (.55, -.014, 1.96 + w * .545), mork, .008) for w in (-1, 1)]
    with gruppe("krakk"): kx, ky = .95, -1.0; kant_(s.dreid([(0, 0), (.17, 0), (.17, .035), (0, .035)], eik, 40, (kx, ky, .56))); [s.ror([(kx + .10 * math.cos(a), ky + .10 * math.sin(a), .56), (kx + .17 * math.cos(a), ky + .17 * math.sin(a), 0)], .016, mork) for a in (.8, 2.35, 3.95, 5.5)]

# ---------- Høyre: skjermen, monokromatoren, stjerneplatene og skapet ----------
with vegg("hoyre"):
    with gruppe("skjerm"): wx = -.95; s.boks((1.62, .012, 1.20), (wx, -.030, 1.70), lerret, 0); blad("skjult", 1.58, 1.14, wx, -.0375, 1.70, m=lerret); D3(kant_(s.dreid([(0, -.87), (.045, -.87), (.045, .87), (0, .87)], gronn, 28, (wx, -.05, 2.33))), (0, 90, 0)); s.boks((1.66, .03, .04), (wx, -.035, 1.09), mork, .006); s.ror([(wx, -.05, 1.07), (wx, -.05, .98)], .004, papir)
    with gruppe("monokromator"):
        s.boks((1.50, .56, .05), (wx, -.30, .76), eik, .010); bein(wx, -.30, 1.50, .56, .74, None, .07); s.boks((.50, .30, .20), (wx + .08, -.30, .885), gronn, .012); plate(.070, -.45, wx + .08, .895, hvit, .012); [s.ror([(wx + .08 + .052 * math.cos(a), -.464, .895 + .052 * math.sin(a)), (wx + .08 + .064 * math.cos(a), -.464, .895 + .064 * math.sin(a))], .0016, blekk) for a in np.linspace(0, math.tau, 25)[:-1]]; plate(.028, -.46, wx + .08, .895, bakelitt, .035); s.boks((.10, .008, .034), (wx + .24, -.454, .90), papir, .002); skrift("500", .030, blekk, wx + .24, -.4595, .889)
        s.boks((.26, .24, .24), (wx + .56, -.30, .905), jern, .012); s.ror([(wx + .34, -.30, .905), (wx + .43, -.30, .905)], .034, messing); s.ror([(wx - .18, -.30, .905), (wx - .34, -.30, .905)], .030, messing); s.ror([(wx - .34, -.30, .905), (wx - .37, -.30, .905)], .038, bakelitt)
    sx_ = .95
    with gruppe("lysbord"):
        s.boks((1.36, .50, .05), (sx_, -.27, .72), eik, .008); bein(sx_, -.27, 1.36, .50, .70, None, .07); hvelv = s.lys_stoff((.95, .97, 1), .75); q = D3(s.boks((1.30, .07, .52), (sx_, -.27, .985), jern, .010), (-24, 0, 0)); q = D3(s.boks((1.22, .006, .45), (sx_, -.27 - .0375 * math.cos(rad(24)), .985 + .0375 * math.sin(rad(24))), hvelv, 0), (-24, 0, 0))
    for i in range(3):
        with gruppe(f"stjerne{i + 1}"): blad(f"stjerne{i + 1}", .345, .431, sx_ + .40 * (i - 1), -.27 - .046 * math.cos(rad(24)), .985 + .046 * math.sin(rad(24)), (-24, 0, 0), skive)
    with gruppe("stjerneskap"):
        s.boks((.86, .02, .56), (sx_, -.01, 1.86), mork, .004); [s.boks((.02, .26, .56), (sx_ + w * .42, -.13, 1.86), mork, .004) for w in (-1, 1)]; [s.boks((.86, .26, .02), (sx_, -.13, 1.86 + w * .27), mork, .004) for w in (-1, 1)]; s.boks((.82, .22, .016), (sx_, -.12, 1.80), eik, .003)
    def skapdor():
        s.boks((.82, .02, .52), (sx_, -.265, 1.86), petrol, .008); [hjul(sx_ - .11 + .11 * k, -.262, 1.80, .046, messing) for k in range(3)]; s.boks((.46, .008, .060), (sx_, -.279, 1.69), messing, .002); skrift("Kaldest først", .042, blekk, sx_, -.2845, 1.676)
        for a, z in ((-.27, 2.02), (-.10, 1.97), (.05, 2.04), (.18, 1.98), (.30, 2.03)): o = D3(s.flate([(r * math.sin(math.pi * k / 5), r * math.cos(math.pi * k / 5), 0) for k in range(10) for r in ((.028, .011)[k % 2],)], [tuple(range(9, -1, -1))], messing), (90, 0, 0)); o.location = (sx_ + a, -.278, z)
    SHX, SHY = sx_ + .41, -.265
    with gruppe("skapdoer"): skapdor()
    with gruppe("skapdoer_ut"): vri_ut(skapdor, SHX, SHY, 112)
    with gruppe("fotocelle_loes"): plate(.060, -.13, sx_ - .17, 1.87, messing, .05); plate(.048, -.175, sx_ - .17, 1.87, svart, .008); s.kule(.040, (sx_ - .17, -.158, 1.87), glass, 24)
    with gruppe("linse"): D3(kant_(s.dreid([(.064, -.016), (.075, -.016), (.075, .016), (.064, .016), (.064, -.016)], messing, 48, (sx_ + .15, -.12, 1.885))), (90, 0, 0)); D3(s.dreid([(0, -.014), (.045, -.009), (.066, 0), (.045, .009), (0, .014)], s.stoff((.50, .66, .70), 0, .05), 48, (sx_ + .15, -.12, 1.885)), (90, 0, 0)); s.boks((.05, .05, .02), (sx_ + .15, -.12, 1.812), messing, .003)
    with gruppe("forkle"):
        s.ror([(2.18, 0, 1.86), (2.18, -.10, 1.87)], .012, messing); s.ror([(2.02, -.05, 1.62), (2.13, -.07, 1.86), (2.23, -.07, 1.86), (2.34, -.05, 1.62)], .008, forkletoy); p = [(2.18 + (u - .5) * (.34 + .34 * min(1, v * 2.2)), -.055 - .022 * math.sin(u * 15 + v * 2) * (.3 + v), 1.64 - .98 * v) for v in np.linspace(0, 1, 18) for u in np.linspace(0, 1, 30)]; s.flate(p, [(30 * j + i, 30 * j + 30 + i, 30 * j + 31 + i, 30 * j + 1 + i) for j in range(17) for i in range(29)], forkletoy, True); s.boks((.36, .030, .24), (2.18, -.095, 1.10), forkletoy, .012)
    with gruppe("fargelykt"): lz = 1.27; s.ror([(2.18, -.105, 1.08), (2.18, -.105, lz)], .030, staal); D3(kant_(s.dreid([(0, 0), (.058, 0), (.058, .055), (0, .055)], jern, 36, (2.18, -.080, lz + .04))), (90, 0, 0)); [D3(s.dreid([(0, 0), (.022, 0)], m, 24, (2.18 + .031 * math.cos(a), -.1365, lz + .04 + .031 * math.sin(a))), (90, 0, 0)) for m, a in ((RF, pi / 2), (GF, pi / 2 + 2.094), (BF, pi / 2 + 4.189))]
    with gruppe("papirkurv"): kant_(s.dreid([(0, 0), (.13, 0), (.17, .36), (.162, .36), (.122, .015)], jern, 32, (2.62, -.26, 0))); [s.kule(r, (2.62 + a, -.26 + b, .30), papir, 6) for a, b, r in ((-.05, .03, .065), (.06, -.02, .06), (0, -.07, .055))]
    with gruppe("smaa1"): fjol(s, (.09, .003, .07), (2.60, -.36, .385), papir, 0, vri=(rad(12), rad(-15), rad(12)))
    with gruppe("vifte"):
        vx_, vz = 2.30, 2.32; ring(s, .21, .020, jern, (vx_, -.08, vz), "y"); plate(.22, -.002, vx_, vz, svart, .01); plate(.045, -.05, vx_, vz, jern, .06)
    with gruppe("vifteblad"):
        for k in range(4): a = rad(20 + 90 * k); o = s.boks((.145, .012, .09), (0, 0, 0), staal, .005); o.matrix_world = Matrix.Translation((vx_ + .11 * math.cos(a), -.075, vz + .11 * math.sin(a))) @ Matrix.Rotation(-a, 4, "Y") @ Matrix.Rotation(rad(22), 4, "X")

# ---------- Bak: forhenget, plakaten, papirskapet, tonicflaska ----------
with vegg("bak"):
    with gruppe("inngang"):
        ix = -2.45; s.boks((1.20, .10, 2.20), (ix, .02, 1.10), mork, .012); s.ror([(ix - .66, -.16, 2.26), (ix + .66, -.16, 2.26)], .016, messing); n_ = 90; p = [(ix - .60 + 1.20 * i / n_, -.16 - .045 * math.sin(i * .82) - .012 * math.sin(i * .31), z) for z in (2.24, 1.2, .03) for i in range(n_ + 1)]; s.flate(p, [((n_ + 1) * j + i, (n_ + 1) * j + n_ + 1 + i, (n_ + 1) * j + n_ + 2 + i, (n_ + 1) * j + i + 1) for j in range(2) for i in range(n_)], toy, True); skilt("Tavlerommet", ix, -.03, 2.42, .46, .075)
    with gruppe("plakat"): blad("plakat", .84, 1.176, -.92, -.010, 1.76); [D3(kant_(s.dreid([(0, -.46), (.022, -.46), (.022, .46), (0, .46)], mork, 20, (-.92, -.022, 1.76 + w * .598))), (0, 90, 0)) for w in (-1, 1)]
    with gruppe("papirskap"):
        px = .42; s.boks((1.10, .52, 1.12), (px, -.27, .60), gronn, .012); [s.boks((1.0, .02, .225), (px, -.535, .22 + .245 * k), petrol, .008) for k in range(3)]; [s.boks((.16, .03, .025), (px, -.555, .26 + .245 * k), messing, .006) for k in range(3)];
        def skuff(y=0): s.boks((1.0, .02, .25), (px, -.535 + y, .985), oxblod, .008); [hjul(px - .13 + .13 * k, -.530 + y, 1.04, .048, messing) for k in range(3)]; s.boks((.40, .008, .046), (px, -.549 + y, .892), papir, .002); skrift("Fotopapir", .036, blekk, px, -.5545 + y, .880)
        s.boks((1.02, .02, .27), (px, -.528, .985), svart, 0)
    with gruppe("papirskuff"): skuff(); [blad(f"hjul{k + 1}", .10, .046, px - .13 + .13 * k, -.5475, .955) for k in range(3)]
    with gruppe("papirskuff_ut"): skuff(-.24); s.boks((.96, .24, .010), (px, -.655, .872), mork, 0); [s.boks((.012, .24, .16), (px + w * .48, -.655, .945), mork, 0) for w in (-1, 1)]
    with gruppe("papiresker"): [setattr(s.boks((.34, .27, .05), (px - .26, -.27, 1.188 + .053 * k), (oxblod, gul, svart)[k], .004), "rotation_euler", (0, 0, rad((-4, 6, -2)[k]))) for k in range(3)]; s.boks((.24, .20, .13), (px + .24, -.27, 1.228), laer, .008)
    with gruppe("husk"): blad("husk", .46, .40, px + .05, -.006, 1.80, (0, 1.5, 0)); s.kule(.010, (px + .05, -.012, 1.96), blaa, 12)
    tx = 1.85
    with gruppe("tonicbord"): s.boks((1.05, .46, .04), (tx, -.25, .76), eik, .008); bein(tx, -.25, 1.05, .46, .74)
    with gruppe("tonic"):
        flytende = s.stoff((.52, .56, .54), 0, .08, 0, (.10, .42, 1)); kant_(s.dreid([(0, 0), (.042, 0), (.042, .15), (.016, .21), (.016, .25), (0, .25)], flytende, 32, (tx - .30, -.24, .782))); s.dreid([(0, 0), (.019, 0), (.019, .018), (0, .018)], messing, 20, (tx - .30, -.24, 1.03)); kant_(s.dreid([(.0432, .05), (.0432, .115)], gul, 24, (tx - .30, -.24, .782), None, rad(-160), rad(-20))); kant_(s.dreid([(0, 0), (.032, 0), (.037, .09), (0, .09)], flytende, 28, (tx - .14, -.30, .782)))
    with gruppe("penn"): s.ror([(tx - .02, -.40, .79), (tx + .16, -.34, .80)], .006, mork); s.ror([(tx - .02, -.40, .79), (tx - .05, -.41, .786)], .004, messing)
    with gruppe("radio"): s.boks((.40, .20, .26), (tx + .28, -.20, .91), eik, .030); plate(.085, -.30, tx + .20, .925, toy, .008); s.boks((.12, .006, .05), (tx + .38, -.302, .98), papir, .003); [plate(.018, -.30, tx + .34 + .08 * k, .87, bakelitt, .025) for k in range(2)]
    with gruppe("koffert"): s.boks((.62, .20, .44), (2.90, -.20, .235), laer, .020); [s.boks((.03, .21, .45), (2.90 + w * .19, -.20, .235), mork, .006) for w in (-1, 1)]; s.ror(boyd([(2.82, -.20, .455), (2.82, -.20, .50), (2.98, -.20, .50), (2.98, -.20, .455)], .02), .011, mork); [s.boks((.05, .012, .04), (2.90 + w * .10, -.304, .33), messing, .004) for w in (-1, 1)]
    with gruppe("tresko"): [(s.boks((.10, .27, .05), (1.55 + w * .075, -.24, .028), eik, .015), s.boks((.10, .15, .075), (1.55 + w * .075, -.31, .070), laer, .030)) for w in (-1, 1)]
    with gruppe("smaa3"): fjol(s, (.055, .003, .08), (1.625, -.26, .115), papir, 0, vri=(rad(-14), rad(10), rad(-12)))
    with gruppe("toerkehylle"): s.boks((1.05, .22, .03), (tx, -.12, 1.55), eik, .006); [s.boks((.03, .16, .12), (tx + w * .42, -.09, 1.475), jern, .004) for w in (-1, 1)]; [kant_(s.dreid([(0, 0), (r, 0), (r, h), (r * .92, h), (r * .92, .01), (0, .01)], glass, 28, (tx - .40 + .16 * k, -.12, 1.566))) for k, (r, h) in enumerate(((.045, .22), (.055, .14), (.035, .28), (.060, .18)))]; kant_(s.dreid([(.012, 0), (.014, .09), (.085, .17), (.080, .17), (.010, .095)], emalje, 32, (tx + .34, -.12, 1.566)))

# ---------- Midt på gulvet: brevet og kameraet, lampene i taket ----------
TX, TY = -.10, -1.75
with gruppe("lesebord"): kant_(s.dreid([(0, 0), (.36, 0), (.36, .035), (0, .035)], eik, 64, (TX, TY, .80))); s.ror([(TX, TY, .05), (TX, TY, .80)], .035, mork); [s.ror(boyd([(TX, TY, .20), (TX + .20 * math.cos(a), TY + .20 * math.sin(a), .10), (TX + .32 * math.cos(a), TY + .32 * math.sin(a), .02)], .05), .022, mork) for a in (.5, 2.6, 4.7)]
with gruppe("brev"): q = D3(s.boks((.40, .018, .52), (TX, TY + .02, 1.035), mork, .006), (-32, 0, 0)); s.boks((.40, .05, .02), (TX, TY - .135, .845), mork, .005); blad("brev", .355, .497, TX, TY + .02 - .0105 * math.cos(rad(32)), 1.035 + .0105 * math.sin(rad(32)), (-32, 0, 0)); s.ror([(TX, TY + .04, 1.04), (TX, TY + .20, .84)], .010, mork)
KX, KY = -1.45, -2.15
with gruppe("kamera"):
    a0 = rad(-52); R_ = lambda x, y: (KX + x * math.cos(a0) - y * math.sin(a0), KY + x * math.sin(a0) + y * math.cos(a0)); [s.ror([(KX, KY, 1.12), (KX + .36 * math.cos(a), KY + .36 * math.sin(a), 0)], .018, eik) for a in (.3, 2.4, 4.5)]; boksv = lambda st, x, y, z, m: setattr(s.boks(st, (*R_(x, y), z), m, .008), "rotation_euler", (0, 0, a0)); boksv((.30, .40, .025), 0, 0, 1.14, eik); boksv((.30, .06, .32), 0, -.15, 1.315, mork); boksv((.24, .05, .26), 0, .17, 1.29, mork); [boksv((.25 - .008 * k, .018, .27 - .008 * k), 0, -.11 + .032 * k, 1.305, toy) for k in range(8)]; x, y = R_(0, .19); x2, y2 = R_(0, .28); s.ror([(x, y, 1.29), (x2, y2, 1.29)], .045, messing); x, y = R_(0, .283); s.ror([(x2, y2, 1.29), (x, y, 1.29)], .036, svart)
with gruppe("smaa2"): q = s.boks((.075, .003, .10), (*R_(-.02, .06), 1.20), papir, 0); q.rotation_euler = (rad(-18), rad(10), a0)
opal = s.lys_stoff((1, .95, .86), 1.4); roedlys = s.lys_stoff((1, .035, .012), 1.6); LAMPER = [(-1.55, -1.3), (1.55, -1.3)]
for i, (x, y) in enumerate(LAMPER):
    with gruppe(f"taklampe{i + 1}"): s.ror([(x, y, TAK), (x, y, 2.52)], .010, messing); kant_(s.dreid([(0, 0), (.07, 0), (.05, .05), (0, .05)], messing, 32, (x, y, 2.50))); s.kule(.13, (x, y, 2.40), opal, 32)
with gruppe("roedlampe"): s.ror([(0, -.35, TAK), (0, -.35, 2.42)], .008, svart); kant_(s.dreid([(.03, .15), (.06, .13), (.17, .02), (.175, 0), (.165, 0), (.05, .12)], jern, 48, (0, -.35, 2.30))); s.kule(.075, (0, -.35, 2.33), roedlys, 28)
with vegg("foran"):
    with gruppe("roedlampe2"): s.boks((.30, .12, .15), (2.58, -.06, 2.42), jern, .012); s.boks((.24, .02, .10), (2.58, -.125, 2.42), roedlys, .006)

# ---------- Lyset: rødt, hvitt og UV ----------
def lamper(l): return [s.lampe(a, m, w, st, f) for a, m, w, st, f in l]
KRYSS = [((-1.2, -2.3, 2.15), (-1.0, 1.7, 1.25)), ((1.3, -2.3, 2.15), (1.3, 1.7, 1.25)), ((1.0, -1.2, 2.15), (-3.4, -1.0, 1.1)), ((-1.0, -1.4, 2.15), (3.4, -1.5, 1.1)), ((-.9, -.6, 2.15), (-.8, -4.3, 1.1)), ((1.1, -.6, 2.15), (1.2, -4.3, 1.1))]
LYS = {"hvitt": lamper([((x, y, 2.24), (x, y - .001, 0), 62, .5, (1, .90, .76)) for x, y in LAMPER] + [(a, m, 27, .9, (1, .95, .88)) for a, m in KRYSS]),
       "roedt": lamper([((0, -.35, 2.28), (0, -.3501, 0), 60, .30, (1, .012, .004)), ((2.58, 1.45, 2.40), (1.9, -1.5, .3), 14, .25, (1, .012, .004))] + [(a, m, 11, .9, (1, .012, .004)) for a, m in KRYSS]),
       "uv": lamper([((-2.86, YM - .86, 1.10), (3.4, YM - .2, 1.3), 26, .16, (.20, .035, 1))] + [(a, m, 4.6, .9, (.14, .10, 1)) for a, m in KRYSS])}
for l in LYS.values():
    for o in l: o.visible_camera = False
    for o in l[-6:]: o.data.spread = rad(100)
UVST = flytende.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
_lf = {m.name: tuple(next(q for q in m.node_tree.nodes if q.type == "EMISSION").inputs[0].default_value) for m in [opal, hvelv]}
def lys(n):
    next(q for q in roedlys.node_tree.nodes if q.type == "EMISSION").inputs[0].default_value = (.35, .06, .5, 1) if n == "uv" else (1, .035, .012, 1)
    for m in [opal, hvelv]: next(q for q in m.node_tree.nodes if q.type == "EMISSION").inputs[0].default_value = _lf[m.name] if n == "hvitt" else (1, .02, .01, 1) if n == "roedt" else (.35, .22, 1, 1)   # slukkede lamper har fargen til lyset i rommet
    for k, l in LYS.items(): [setattr(o, "hide_render", k != n) for o in l]
    emi(opal).default_value = {"hvitt": 1.3, "roedt": .16, "uv": .07}[n]; emi(roedlys).default_value = {"hvitt": .35, "roedt": 1.6, "uv": .02}[n]; emi(hvelv).default_value = .70 if n == "hvitt" else .10; emi(uvglass).default_value = 2.2 if n == "uv" else .02; UVST.default_value = .85 if n == "uv" else 0; s.S.view_settings.exposure = 0

# ---------- Det som åpner seg, og stedene bildene er tatt fra ----------
UTE = ("doer_ut", "blyrom", "papirskuff_ut", "skapdoer_ut", "fotocelle_loes", "linse", "fotooeye", "uvlampe", "spekterbilde")   # vises ikke fra start
NED = {"doer_ut": "doer", "papirskuff_ut": "papirskuff", "skapdoer_ut": "skapdoer"}   # det som er åpent, erstatter det som er lukket
SYN = {"foran": ((0, -3.9, 1.62), (0, 1.7, 1.38)), "hoyre": ((-2.6, -1.35, 1.62), (3.4, -1.3, 1.30)), "bak": ((0, 1.0, 1.62), (0, -4.3, 1.30)), "venstre": ((2.6, -1.35, 1.62), (-3.4, -1.3, 1.30))}
def paa_vegg(v, x, y, z): return tuple(Matrix.Translation((*vegg.T[v][1], 0)) @ Matrix.Rotation(rad(vegg.T[v][0]), 4, "Z") @ Vector((x, y, z)))
PV = lambda v, a, c, f: (paa_vegg(v, *a), paa_vegg(v, *c), f)
NAER = {   # nærbildene: (fra, mot, brennvidde)
    "papirskap": PV("bak", (.42, -1.75, 1.18), (.42, -.53, 1.0), 48), "hylle": PV("venstre", (-2.05, -1.75, 1.66), (-2.05, 0, 1.60), 44), "forst": PV("foran", (-2.1, -2.2, 1.45), (-2.1, 0, 1.43), 32), "bad": PV("foran", (-.365, -1.75, 1.90), (-.365, -.36, .90), 19.5), "lamper": PV("venstre", (.72, -1.85, 1.34), (.72, -.2, 1.22), 22.5), "mono": PV("hoyre", (-.95, -1.75, 1.18), (-.95, -.25, .98), 32), "stjerneskap": PV("hoyre", (.95, -1.35, 1.88), (.95, -.26, 1.86), 48),
    "stjerner": PV("hoyre", (.95, -1.35, 1.45), (.95, -.27, .985), 34), "plakat": PV("bak", (-.92, -1.9, 1.76), (-.92, 0, 1.76), 46), "snor": PV("foran", (-.35, -2.3, 1.74), (-.35, -.3, 1.72), 26), "skjerm": PV("hoyre", (-.95, -2.0, 1.70), (-.95, 0, 1.70), 38), "plansje": PV("venstre", (.55, -1.9, 1.90), (.55, 0, 1.94), 40), "brev": ((TX, TY - 1.0, 1.55), (TX, TY, 1.04), 44)}
[vis(G[n], False) for n in UTE]
if __name__ == "__main__" and "3d" not in (hva or []):
    har = lambda n: not hva or n in hva
    def felt(n, v, x0, x1, z0, z1, y): s.merker[n + "_a"], s.merker[n + "_b"] = paa_vegg(v, x0, y, z1), paa_vegg(v, x1, y, z0)   # øverst til venstre og nederst til høyre
    def rent(fil): s.ta(f"{ut}/{fil}"); s.merker = {}
    def sett(fra, mot, brenn=50, orto=None, b=1920, h=1080): s.se(fra, mot, brenn); s.kam.data.type = "ORTHO" if orto else "PERSP"; s.kam.data.ortho_scale = orto or 6; s.S.render.resolution_x, s.S.render.resolution_y = (b // 2, h // 2) if SNAR else (b, h)
    def aapne(n, ja=True): vis(G[n], ja); n in NED and vis(G[NED[n]], not ja)
    def merk(n): bpy.context.view_layer.update(); o = FLATER[n]; s.merker.update({f"{n}_{i}": tuple(o.matrix_world @ v.co) for i, v in enumerate(o.data.vertices)})   # hjørnene til et ark: nede til venstre, nede til høyre, oppe til høyre, oppe til venstre
    IVEIEN = {"foran": ("kamera", "smaa2"), "hoyre": ("kamera", "smaa2", "lesebord", "brev"), "bak": ("kamera", "smaa2", "lesebord", "brev"), "venstre": ("lesebord", "brev")}   # det som står på gulvet, vises bare på bildet av veggen det hører til
    def mot(v): [vis(G[n], n not in IVEIEN[v]) for n in ("kamera", "smaa2", "lesebord", "brev")]; sett(*SYN[v], 19)
    vegg_ = lambda v: v in hva or not any(q in hva for q in SYN) if hva else True   # «vegger,ut,hoyre» lager bare bildene av veggen til høyre
    KORT = (("roedt", "r"), ("hvitt", "h"), ("uv", "u")); s.merker = {}
    # Rommet på fire bilder i hvert av de tre lysene. «ut» er det samme med alt åpent, og bygg/laas_moerke.py klipper ut bitene
    ALT = ("doer_ut", "blyrom", "papirskuff_ut", "skapdoer_ut", "fotooeye", "uvlampe", "spekterbilde"); BORT = ("fargelykt", "lampe1", "lampe2", "lampe3", "lampe4", "glass1", "glass2", "glass3", "glass4")
    for l, k in KORT:
        lys(l)
        if har("vegger"): [(mot(v), rent(f"{v}-{k}")) for v in SYN if vegg_(v)]
        if har("ut"):
            [aapne(n) for n in ALT]; [vis(G[n], False) for n in BORT]
            if vegg_("foran"): mot("foran"); felt("k_doer", "foran", 1.98, 3.28, 0, 2.26, -.1); felt("k_spekterbilde", "foran", -1.32, -.88, .90, 1.20, -.06); felt("k_fotooeye", "foran", 1.50, 1.70, 1.22, 1.42, -.16); merk("spekterbilde"); rent(f"ut-foran-{k}")
            if vegg_("venstre"): mot("venstre"); [felt(f"k_lampe{i + 1}", "venstre", -.42 + .4 * i - .115, -.42 + .4 * i + .115, .855, 1.38, -.32) for i in range(4)]; felt("k_uvlampe", "venstre", -.90, -.72, 1.24, 1.38, -.26); rent(f"ut-venstre-{k}")
            if vegg_("hoyre"): mot("hoyre"); felt("k_fargelykt", "hoyre", 2.08, 2.28, 1.02, 1.42, -.12); felt("k_skap", "hoyre", .46, 1.62, 1.50, 2.20, -.40); rent(f"ut-hoyre-{k}")
            if vegg_("bak"): mot("bak"); felt("k_papirskuff", "bak", -.14, .98, .82, 1.16, -.62); rent(f"ut-bak-{k}")
            [aapne(n, False) for n in ALT]; [vis(G[n], True) for n in BORT]
    [vis(G[n], True) for n in ("kamera", "smaa2", "lesebord", "brev")]
    lys("hvitt")   # nærbildene tas i hvitt lys. Nettleseren gjør dem røde med det samme filteret som fargelykta
    if har("papirskap"): sett(*NAER["papirskap"]); [felt(f"hjul{i}", "bak", .42 - .154 + .13 * i, .42 - .106 + .13 * i, .998, 1.082, -.575) for i in range(3)]; felt("skuff", "bak", -.08, .92, .86, 1.11, -.55); [merk(f"hjul{i + 1}") for i in range(3)]; rent("papirskap")
    if har("hylle"): sett(*NAER["hylle"]); [felt(f"bok{i}", "venstre", x, x + b, 1.438, 1.438 + h, -.305) for i, (x, b, h) in s.bok.items()]; rent("hylle")
    foran_ = [*G["lesebord"], *G["brev"], *G["kamera"], *G["smaa2"], *G["krakk"]]; vis(foran_, False)
    if har("forst"):   # veggen tatt rett på, uten hodet. Hodet er et eget bilde med gjennomsiktig bakgrunn
        bort = [*G["forsthode"], *[o for i in range(1, 6) for o in G[f"foto{i}"]]]; vis(bort, False); sett(paa_vegg("foran", -2.10, -1.0, 1.43), paa_vegg("foran", -2.10, 0, 1.43), orto=2.52); felt("papir", "foran", -2.82, -2.42, .871, .871, -.38); s.merker.update(linse0=paa_vegg("foran", -2.62, -.38, .871), linse60=paa_vegg("foran", -2.62, -.38, 1.471)); merk("prove"); merk("ur"); rent("forst"); vis(bort, True)
        s.S.render.film_transparent = True; s.S.render.image_settings.color_mode = "RGBA"; r_ = {o.name: o.hide_render for o in D}; [setattr(o, "hide_render", o.type != "LIGHT" and o not in G["forsthode"] or o.hide_render) for o in D]; sett(paa_vegg("foran", -2.62, -1.5, 1.40), paa_vegg("foran", -2.62, 0, 1.40), orto=.42, b=640, h=1000); s.kam.data.sensor_fit = "HORIZONTAL"; s.merker["linse"] = paa_vegg("foran", -2.62, -.38, 1.171); rent("forst-hode"); s.kam.data.sensor_fit = "AUTO"; [setattr(D[n], "hide_render", v) for n, v in r_.items()]; s.S.render.film_transparent = False; s.S.render.image_settings.color_mode = "RGB"
    if har("bad"): bort = [o for i in range(1, 6) for o in G[f"foto{i}"]]; vis(bort, False); sett(*NAER["bad"]); [merk(f"skaalark{i}") for i in range(1, 5)]; [merk(f"badlapp{i}") for i in range(1, 5)]; [felt(f"skaal{i + 1}", "foran", -1.46 + .73 * i - .28, -1.46 + .73 * i + .28, .80, 1.02, -.60) for i in range(4)]; rent("bad"); vis(bort, True)
    if har("lamper"): sett(*NAER["lamper"]); [(felt(f"lampe{i + 1}", "venstre", -.42 + .4 * i - .10, -.42 + .4 * i + .10, .86, 1.36, -.30), felt(f"glass{i + 1}", "venstre", -.42 + .4 * i - .020, -.42 + .4 * i + .020, 1.0, 1.28, -.24)) for i in range(4)]; merk("plansje"); rent("lamper")
    if har("mono"): sett(*NAER["mono"]); s.merker.update(ut=paa_vegg("hoyre", -1.32, -.30, .905), skive=paa_vegg("hoyre", -.87, -.47, .895), skiver=paa_vegg("hoyre", -.80, -.47, .895)); felt("vindu", "hoyre", -.765, -.655, .88, .92, -.46); merk("skjult"); rent("mono")
    if har("skap"):
        sett(*NAER["stjerneskap"]); [felt(f"hjul{i}", "hoyre", .95 - .134 + .11 * i, .95 - .086 + .11 * i, 1.762, 1.838, -.305) for i in range(3)]; felt("dor", "hoyre", .54, 1.36, 1.60, 2.12, -.27); rent("stjerneskap")
        for fil in ("skap-aapen", "skap-tom"): [aapne(n, fil == "skap-aapen" or n == "skapdoer_ut") for n in ("skapdoer_ut", "fotocelle_loes", "linse")]; sett(*NAER["stjerneskap"]); felt("fotocelle", "hoyre", .70, .86, 1.80, 1.95, -.17); felt("linse", "hoyre", 1.02, 1.18, 1.80, 1.965, -.12); rent(fil)
