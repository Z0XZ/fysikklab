"""Tavlerommet, rom 2 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet): rommet på fire bilder, lyst og mørkt, det som åpner seg, og nærbildene. bygg/laas_tavle.py gjør dem om til WebP i film/laas/tavle/.
3D-rommet lages av det samme rommet i laas_tavle3d.py.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas_tavle.py -- UTMAPPE [foran,venstre,hoyre,bak,moerk,ut,sikring,flis,skuffer,skuff,hylle,kasse,maal,brett,deler]

Meter, x mot høyre, y mot veggen foran, z opp. SNAR=1 gir små prøvebilder. Kjør bare én Blender om gangen."""
import os, sys, json, time
REPO = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [REPO, os.path.dirname(REPO)]; __file__ = REPO + "/laas.py"
_l = open(__file__).read(); exec(_l.split("\ndef kontoret")[0]); exec("def tall" + _l.split("\ndef tall")[1].split("\nif ")[0])
from mathutils import Matrix
class gruppe:
    """with gruppe(navn): alt som lages inni, hører sammen og kan skjules, flyttes og klikkes på samlet. En gruppe inni en annen går foran."""
    def __init__(q, n): q.n = n
    def __enter__(q): q.f = set(bpy.data.objects)
    def __exit__(q, *a): tatt = {o for l in G.values() for o in l}; G.setdefault(q.n, []).extend(o for o in bpy.data.objects if o not in q.f and o not in tatt)
s = sc(200, (.004, .006, .010)); s.S.view_settings.exposure = .25; g = np.random.default_rng(7); D = bpy.data.objects
FY, BYK, SX, TAK, DORVINKEL = 1.7, -5.6, 4.05, 3.05, 72

# ---------- Stoffer ----------
eik = aarer(tekstur(s.stoff((.2, .1, .05), 0, .42), 3, (.150, .072, .030), (.30, .16, .072), .08), vri=.6); mork = tekstur(s.stoff((.1, .05, .03), 0, .45), 4, (.055, .028, .014), (.125, .066, .033), .1)
messing = s.stoff((.80, .54, .20), 1, .26); kobber = s.stoff((.80, .34, .15), 1, .28); papir = s.stoff((.86, .80, .66), 0, .8); hvit = s.stoff((.80, .79, .74), 0, .4); porselen = s.stoff((.82, .82, .78), 0, .16); blekk = s.stoff((.03, .03, .05), 0, .5); jern = tekstur(s.stoff((.06, .06, .065), .7, .45), 6, (.040, .040, .045), (.085, .082, .080), .06); staal = s.stoff((.42, .44, .48), .95, .28); bly = s.stoff((.20, .21, .23), .5, .5)
gronn = tekstur(s.stoff((.03, .10, .07), .3, .38), 5, (.030, .090, .066), (.048, .130, .096), .04); petrol = tekstur(s.stoff((.03, .10, .12), 0, .55), 2, (.030, .085, .095), (.045, .115, .125), .05); puss = tekstur(s.stoff((.3, .3, .25), 0, .92), 1.4, (.27, .26, .22), (.36, .345, .29), .12); betong = tekstur(s.stoff((.2, .2, .2), 0, .75), 1.6, (.13, .13, .128), (.20, .197, .19), .15)
marmor = tekstur(s.stoff((.5, .5, .5), 0, .22), 2.6, (.36, .37, .37), (.62, .62, .60), .03); marmor.node_tree.nodes["Noise Texture"].inputs["Distortion"].default_value = 3.2; bakelitt = s.stoff((.030, .022, .018), 0, .22); glass = s.stoff((.24, .40, .34), 0, .12)
FARGE = [s.stoff(f, 0, .4) for f in ((.44, .045, .035), (.62, .36, .04), (.05, .25, .10), (.045, .14, .37))]; rod, gul, grn, blaa = FARGE; ledn = [s.stoff(f, 0, .55) for f in ((.40, .04, .03), (.55, .33, .03), (.04, .22, .09), (.04, .11, .33))]; svart = s.svart
fliser = murstein(s, .20, .20, (.52, .55, .52), (.60, .63, .59), (.24, .25, .24)); _n = fliser.node_tree.nodes; next(q for q in _n if q.type == "TEX_BRICK").offset = 0; next(q for q in _n if q.type == "TEX_BRICK").inputs["Mortar Size"].default_value = .006; _n["Principled BSDF"].inputs["Roughness"].default_value = .18; next(q for q in _n if q.type == "VECT_MATH").inputs[1].default_value = (0, 0, 0)

class vegg:
    """Alt som lages inni, er tegnet som om veggen var rett foran oss i y = 0 (mot oss er minus). Så flyttes det til veggen v: foran, venstre, hoyre eller bak."""
    T = {"foran": (0, (0, FY)), "venstre": (90, (-SX, -1.95)), "hoyre": (-90, (SX, -1.95)), "bak": (180, (0, BYK))}
    def __init__(q, v): q.v, q.p = vegg.T[v]
    def __enter__(q): q.f = set(D)
    def __exit__(q, *a): bpy.context.view_layer.update(); M = Matrix.Translation((*q.p, 0)) @ Matrix.Rotation(rad(q.v), 4, "Z"); [setattr(o, "matrix_world", M @ o.matrix_world) for o in D if o not in q.f and not o.parent]
def skrift(t, h, m, x, y, z, vri=0): o = D3(tall(s, t, h, m), (90, vri, 0)); o.location = (x, y, z); return o
def skilt(t, x, y, z, b=.30, h=.055, m=None): s.boks((b, .010, h), (x, y, z), m or messing, .003); skrift(t, h * .62, blekk, x, y - .0065, z - h * .21)
def plate(R, y, x, z, m, d=.02): return D3(kant_(s.dreid([(0, 0), (R, 0), (R, d), (0, d)], m, 56, (x, y, z))), (90, 0, 0))   # rund plate på veggen
def maaler(x, y, z, R, bokstav, utslag, tekst, viser=None):
    plate(R + .025, y, x, z, messing, .06); plate(R, y - .055, x, z, hvit, .008)
    for k in range(21): a = rad(215 - 250 * k / 20); r0 = R * (.74 if k % 5 == 0 else .82); s.ror([(x + r0 * math.cos(a), y - .066, z + r0 * math.sin(a)), (x + R * .92 * math.cos(a), y - .066, z + R * .92 * math.sin(a))], .0035 if k % 5 == 0 else .002, blekk)
    for k in range(5): a = rad(215 - 250 * k / 4); skrift(tekst[k], R * .17, blekk, x + R * .56 * math.cos(a), y - .065, z + R * .56 * math.sin(a) - R * .06)
    skrift(bokstav, R * .34, blekk, x, y - .065, z - R * .62); a = rad(215 - 250 * utslag); nal = lambda: s.ror([(x - R * .16 * math.cos(a), y - .070, z - R * .16 * math.sin(a)), (x + R * .78 * math.cos(a), y - .070, z + R * .78 * math.sin(a))], .0045, rod); plate(R * .07, y - .066, x, z, blekk, .010)
    if viser:
        with gruppe(viser): nal()
    else: nal()
def klemme(x, y, z, m): s.dreid([(0, 0), (.020, 0), (.020, .012), (.008, .014), (.008, .030), (.016, .032), (.016, .048), (0, .050)], messing, 20, (x, y, z)); s.kule(.011, (x, y, z + .056), m, 12)
def motstand(x, y, z, L_, vri=0):   # keramisk rør med tråd rundt og en klemme i hver ende
    o = D3(kant_(s.dreid([(0, -L_ / 2), (L_ * .17, -L_ / 2), (L_ * .17, L_ / 2), (0, L_ / 2)], porselen, 32, (x, y, z), None)), (90, 0, 0)); l = [ring(s, L_ * .183, L_ * .017, kobber, (x, y - L_ * .36 + L_ * .0555 * k, z), "y", 28) for k in range(14)] + [s.ror([(x, y + w * L_ * .5, z), (x, y + w * L_ * .68, z)], L_ * .04, messing) for w in (-1, 1)]; return [o, *l]
SKUFF = (1, 1); HJUL = (3, 0, 2, 1)   # rekkefølgen på fargene: blå, rød, grønn, gul
paeren = s.stoff((.75, .72, .60), 0, .08); lampeglass = s.stoff((.05, .20, .08), 0, .15)
def bein(x, y, b, d, h, m=None, t=.06): [s.boks((t, t, h), (x + i * (b / 2 - t / 2 - .02), y + j * (d / 2 - t / 2 - .02), h / 2), m or mork, .006) for i in (-1, 1) for j in (-1, 1)]

# ---------- Rommet ----------
with vegg("foran"):   # med åpning for ståldøra (x fra 2,54 til 3,56 og 2,11 høy)
    for b_, x in ((6.74, -.83), (.64, 3.88)): s.boks((b_, .2, 1.32), (x, .10, .66), fliser, 0); s.boks((b_, .2, 1.80), (x, .10, 2.22), puss, 0); s.boks((b_, .035, .05), (x, -.005, 1.34), petrol, .006)
    s.boks((1.02, .2, 1.01), (3.05, .10, 2.615), puss, 0)
    with gruppe("moerkrom"):   # det man ser av neste rom: rødt lys, et bord med tre skåler og bilder til tørk
        rm = s.stoff((.10, .07, .07), 0, .8); [s.boks(a, c, rm, 0) for a, c in (((3.0, .1, 3.0), (3.05, 2.3, 1.5)), ((.1, 2.2, 3.0), (1.7, 1.25, 1.5)), ((.1, 2.2, 3.0), (4.4, 1.25, 1.5)), ((3.0, 2.2, .1), (3.05, 1.25, -.05)), ((3.0, 2.2, .1), (3.05, 1.25, 2.75)))]
        s.boks((1.9, .55, .05), (3.05, 1.90, .86), mork, .008); [s.boks((.42, .34, .07), (3.05 + .55 * k, 1.86, .92), hvit, .012) for k in (-1, 0, 1)]; [s.boks((.36, .28, .01), (3.05 + .55 * k, 1.86, .955), svart, 0) for k in (-1, 0, 1)]; s.ror([(1.75, 1.95, 1.92), (3.05, 1.95, 1.84), (4.35, 1.95, 1.92)], .004, papir); [s.boks((.17, .004, .23), (2.45 + .25 * k, 1.945, 1.72), papir if k % 2 else hvit, 0) for k in range(6)]; [s.boks((.13, .003, .18), (2.45 + .25 * k, 1.940, 1.72), svart, 0) for k in range(6)]; s.kule(.07, (3.05, 1.6, 2.42), s.lys_stoff((1, .05, .02), 14), 24); s.ror([(3.05, 1.6, 2.5), (3.05, 1.6, 2.7)], .008, svart); _r = bpy.data.lights.new("rodt", "POINT"); _r.energy = 26; _r.color = (1, .04, .015); _r.shadow_soft_size = .07; _q = s.nytt("rodtlys", _r); _q.location = (3.05, 1.45, 2.25); _q.visible_camera = False
with vegg("bak"): s.boks((8.4, .2, 1.32), (0, .10, .66), fliser, 0); s.boks((8.4, .2, 1.80), (0, .10, 2.22), puss, 0); s.boks((8.4, .035, .05), (0, -.005, 1.34), petrol, .006)
for v in ("venstre", "hoyre"):
    with vegg(v): s.boks((7.7, .2, 1.32), (0, .10, .66), fliser, 0); s.boks((7.7, .2, 1.80), (0, .10, 2.22), puss, 0); s.boks((7.7, .035, .05), (0, -.005, 1.34), petrol, .006)
moerk_fl = tekstur(s.stoff((.1, .1, .1), 0, .38), 2.4, (.060, .062, .060), (.090, .092, .088), .08); lys_fl = tekstur(s.stoff((.3, .3, .3), 0, .38), 2.4, (.215, .205, .180), (.285, .270, .235), .08); s.boks((8.4, 7.6, .06), (0, -1.95, -.032), moerk_fl, 0)
[s.boks((.60, .60, .004), (-3.9 + .6 * i, -5.25 + .6 * j, .0), lys_fl, 0) for i in range(14) for j in range(12) if (i + j) % 2 == 0]
s.boks((8.4, 7.6, .1), (0, -1.95, TAK + .05), betong, 0); [s.boks((.16, 7.4, .20), (x, -1.95, TAK - .10), jern, .01) for x in (-2.0, 0.0, 2.0)]

# ---------- Foran: tavla, batteriene, låsen og døra ----------
with vegg("foran"):
    with gruppe("tavle"):
        s.boks((3.0, .05, 1.62), (-.35, -.16, 1.70), marmor, .010); [s.boks((.07, .16, 2.55), (-.35 + w * 1.54, -.09, 1.275), jern, .008) for w in (-1, 1)]; s.boks((3.15, .08, .07), (-.35, -.12, 2.54), jern, .008); s.boks((3.15, .08, .07), (-.35, -.12, .86), jern, .008)
        maaler(-1.40, -.185, 2.14, .24, "V", .55, ("0", "50", "100", "150", "200")); maaler(-.70, -.185, 2.14, .24, "A", .0, ("0", "5", "10", "15", "20"), "viser_a"); maaler(0, -.185, 2.14, .24, "kW", 0, ("0", "0,5", "1", "1,5", "2"), "viser_kw"); skilt("110 V likestrøm", .72, -.19, 2.32, .52, .075)
        [s.ror([(-1.70, -.075, z), (1.0, -.075, z)], .016, kobber) for z in (1.10, 1.02)]; [s.kule(.030, (.50 + .22 * i, -.205, 2.10), m, 24) for i, m in enumerate((rod, gul, grn))]; [plate(.042, -.185, .50 + .22 * i, 2.10, messing, .015) for i in range(3)]
    NAVN = ("Lading", "Vegg", "Lys og varme", "Dør")
    with gruppe("bryter"):   # knivbryterne
        for i, n in enumerate(NAVN):
            x = -1.45 + .72 * i; s.boks((.20, .03, .30), (x, -.20, 1.56), bakelitt, .008); [s.boks((.030, .05, .035), (x + w * .055, -.235, z), messing, .004) for w in (-1, 1) for z in (1.47, 1.65)]; skilt(n, x, -.19, 1.355, .34 if i == 2 else .26, .055)
        def kniv(x, opp):
            for w in (-1, 1): p = [(x + w * .055, -.245, 1.47), (x + w * .055, -.255, 1.68)] if opp else [(x + w * .055, -.245, 1.47), (x + w * .055, -.41, 1.60)]; s.ror(p, .012, kobber)
            a, b = ((-.262, 1.69) if opp else (-.42, 1.605)); s.ror([(x - .075, a, b), (x + .075, a, b)], .017, bakelitt); s.kule(.026, (x, a - .02, b + .02), rod if x > -.2 and x < .2 else bakelitt, 20)
        [kniv(-1.45 + .72 * i, True) for i in (0, 1, 3)]
        with gruppe("kniv"): kniv(-.01, False)
        with gruppe("kniv_inne"): kniv(-.01, True)
    with gruppe("sikring"):   # porselenssikringer, og den tomme holderen
        for i in range(4):
            x = -1.45 + .72 * i; s.boks((.16, .05, .20), (x, -.20, 1.17), porselen, .018)
            if i != 2: plate(.050, -.225, x, 1.17, porselen, .055); plate(.020, -.28, x, 1.17, (grn, rod, 0, blaa)[i], .006)
            else:
                plate(.052, -.224, x, 1.17, messing, .010); plate(.043, -.2335, x, 1.17, svart, .003)
                with gruppe("sikring_ny"): plate(.050, -.225, x, 1.17, porselen, .055); plate(.020, -.28, x, 1.17, messing, .006)
    with gruppe("sikringsskrin"):   # skrinet med fem sikringer, på ei lita hylle under tavla
        s.boks((.80, .26, .03), (.10, -.26, .70), eik, .006); [s.boks((.03, .20, .14), (.10 + w * .34, -.22, .62), jern, .005) for w in (-1, 1)]; s.boks((.62, .20, .05), (.10, -.27, .74), mork, .006)
        for i, (t, m) in enumerate((("4", hvit), ("6", grn), ("10", rod), ("16", blaa), ("20", gul))): x = -.14 + .12 * i; gr = gruppe(f"sik{i}"); gr.__enter__(); kant_(s.dreid([(0, 0), (.040, 0), (.040, .035), (.026, .05), (.026, .085), (0, .085)], porselen, 32, (x, -.28, .765))); s.dreid([(0, 0), (.018, 0)], m, 24, (x, -.28, .852)); skrift(t, .040, blekk, x, -.3205, .775); gr.__exit__()
    s.ror(boyd([(-1.1, -.05, 2.55), (-1.1, -.05, 2.92), (-3.3, -.05, 2.92)], .1), .020, kobber); s.ror(boyd([(-.35, -.05, 2.55), (-.35, -.05, 3.05)], .1), .020, kobber); s.ror(boyd([(.6, -.05, 2.55), (.6, -.05, 2.86), (2.0, -.05, 2.86), (2.0, -.05, 1.72)], .1), .020, kobber)
    with gruppe("batteri"):   # batteribanken
        for z in (.12, .74, 1.36): s.boks((1.50, .42, .05), (-3.10, -.24, z), eik, .008)
        [s.boks((.07, .07, 1.42), (-3.10 + i * .72, -.24 + j * .17, .71), mork, .006) for i in (-1, 1) for j in (-1, 1)]
        for z in (.145, .765, 1.385):
            for i in range(6): x = -3.68 + .232 * i; s.boks((.19, .24, .30), (x, -.25, z + .15), glass, .014); s.boks((.175, .225, .04), (x, -.25, z + .315), bakelitt, .006); [s.ror([(x + w * .05, -.25, z + .33), (x + w * .05, -.25, z + .375)], .014, bly) for w in (-1, 1)]
            [s.ror([(x_, -.25, z + .37), (x_ + .13, -.25, z + .37)], .009, bly) for x_ in [-3.63 + .232 * i for i in range(5)]]
    ux = 3.05; HX, HY = ux + .51, -.06   # hengslene er på høyre side
    with gruppe("karm"): [s.boks((.11, .14, 2.28), (ux + w * .565, .0, 1.14), jern, .015) for w in (-1, 1)]; s.boks((1.02, .14, .17), (ux, .0, 2.195), jern, .015)
    def dorblad():   # ståldøra til Mørkerommet
        s.boks((1.02, .06, 2.08), (ux, -.09, 1.07), gronn, .012); [s.boks((.86, .02, h), (ux, -.125, z), gronn, .008) for z, h in ((.55, .80), (1.62, .72))]
        for x_ in (-.46, .46):
            for k in range(9): plate(.014, -.12, ux + x_, .16 + .23 * k, staal, .012)
        ring(s, .13, .016, messing, (ux - .25, -.20, 1.08), "y"); [s.ror([(ux - .25, -.20, 1.08), (ux - .25 + .13 * math.cos(a), -.20, 1.08 + .13 * math.sin(a))], .010, messing) for a in (pi / 2, pi / 2 + 2.094, pi / 2 + 4.189)]; s.ror([(ux - .25, -.12, 1.08), (ux - .25, -.21, 1.08)], .022, messing); skilt("Mørkerom", ux, -.138, 1.62, .42, .085)
    with gruppe("doer"): dorblad()
    with gruppe("doer_ut"): _f = set(D); dorblad(); bpy.context.view_layer.update(); H = Matrix.Translation((HX, HY, 0)) @ Matrix.Rotation(rad(DORVINKEL), 4, "Z") @ Matrix.Translation((-HX, -HY, 0)); [setattr(o, "matrix_world", H @ o.matrix_world) for o in D if o not in _f and not o.parent]
    with gruppe("laas"):   # elektromagneten som holder bolten
        lx = 2.02; s.boks((.36, .10, .62), (lx, -.05, 1.38), jern, .010); [D3(kant_(s.dreid([(0, -.11), (.062, -.11), (.062, .11), (0, .11)], kobber, 40, (lx, -.17, z))), (0, 90, 0)) for z in (1.50,)]; [ring(s, .064, .006, kobber, (lx - .10 + .0133 * k, -.17, 1.50), "x", 40) for k in range(16)]; [D3(s.dreid([(0, 0), (.080, 0), (.080, .014), (0, .014)], bakelitt, 40, (lx + x_, -.17, 1.50)), (0, 90, 0)) for x_ in (-.128, .114)]; (gr := gruppe("bolt")).__enter__(); s.ror([(lx + .12, -.17, 1.50), (lx + .56, -.17, 1.50)], .022, staal); gr.__exit__(); s.boks((.24, .012, .14), (lx, -.108, 1.22), papir, .002); [s.boks((.17 - .05 * (k == 2), .002, .008), (lx - .025 * (k == 2), -.1155, 1.255 - .032 * k), blekk, 0) for k in range(3)]
        s.ror(boyd([(lx - .05, -.12, 1.08), (lx - .05, -.15, .98), (lx + .02, -.42, .92), (1.985, -.55, .845), (1.945, -.55, .845)], .05), .007, blaa); s.ror(boyd([(lx + .05, -.12, 1.08), (lx + .05, -.16, .95), (1.90, -.25, .815), (1.40, -.25, .815), (1.25, -.30, .92), (1.25, -.38, 1.02)], .05), .007, svart)
    with gruppe("koblingsbrett"):   # bordet der motstandene kobles
        bx_, by_ = 1.62, -.52; s.boks((.92, .60, .04), (bx_, by_, .78), eik, .008); bein(bx_, by_, .92, .60, .77); s.boks((.66, .40, .03), (bx_ + .08, by_ - .03, .815), bakelitt, .006)
        KX_, KY_ = bx_ + .08, by_ - .03; [s.boks((.028, .30, .010), (KX_ + w * .24, KY_, .834), kobber, .002) for w in (-1, 1)]; [klemme(KX_ - .24 + .16 * i, KY_ + .13 * (1 - j), .836 if i in (0, 3) else .83, (rod, hvit, hvit, blaa)[i]) for i in range(4) for j in range(3)]
        s.ror(boyd([(bx_ - .37, by_ + .02, 1.01), (bx_ - .30, by_ + .02, 1.02), (KX_ - .29, KY_ + .02, .87), (KX_ - .24, KY_ + .065, .842)], .03), .006, rod)
        s.boks((.13, .24, .19), (bx_ - .37, by_ + .08, .895), gronn, .010); skrift("12 V", .05, hvit, bx_ - .37, by_ - .0425, .875); [s.ror([(bx_ - .37, by_ + .08 + w * .06, .99), (bx_ - .37, by_ + .08 + w * .06, 1.02)], .014, bly) for w in (-1, 1)]
    with gruppe("fareskilt"): q = s.flate([(-.17, 0, 0), (.17, 0, 0), (0, 0, .295)], [(0, 1, 2)], gul); q.location = (1.55, -.012, 2.02); s.ror([(1.38, -.014, 2.02), (1.72, -.014, 2.02), (1.55, -.014, 2.315)], .010, svart, True); o = s.flate([(.02, 0, .21), (-.045, 0, .115), (0, 0, .115), (-.02, 0, .03), (.05, 0, .14), (.005, 0, .14)], [(0, 1, 2, 5), (2, 3, 4, 5)], svart); o.location = (1.55, -.016, 2.02)

# ---------- Venstre: flisveggen med den skjulte ledningen ----------
with vegg("venstre"):
    RX, RZ, RB, RH = -.55, .62, .40, .40   # midten av ruta, bunnen, og bredden og høyden av hver rute
    with gruppe("rutevegg"):
        s.boks((6 * RB + .10, .030, 4 * RH + .10), (RX, -.010, RZ + 2 * RH), mork, .006)
        [s.boks((RB - .012, .020, RH - .012), (RX - 2.5 * RB + RB * i, -.026, RZ + RH * (j + .5)), hvit, .006) for i in range(6) for j in range(4)]
        [s.boks((.07, .024, RH - .012), (RX - 3 * RB - .10, -.014, RZ + RH * (3 - j + .5)), m, .006) for j, m in enumerate(FARGE)]; [skrift(str(i + 1), .15, blekk, RX - 2.5 * RB + RB * i, -.004, RZ + 4 * RH + .085) for i in range(6)]
        s.ror(boyd([(RX, -.03, RZ + 4 * RH + .05), (RX, -.03, 2.92), (3.0, -.03, 2.92), (3.6, -.03, 2.92)], .1), .020, kobber)
    with gruppe("kompassbord"):   # høyt bord på hjul med kompasset
        kx, ky = 1.42, -.42; s.boks((.56, .46, .035), (kx, ky, .92), eik, .008); bein(kx, ky, .56, .46, .90, None, .045); s.dreid([(0, 0), (.115, 0), (.120, .010), (.120, .050), (.108, .050), (.108, .030), (0, .030)], messing, 64, (kx, ky, .938)); s.dreid([(0, 0), (.106, 0)], hvit, 48, (kx, ky, .9695)); a = rad(24)
        for w, m in ((1, rod), (-1, staal)): s.flate([(kx + w * .092 * math.cos(a), ky + w * .092 * math.sin(a), .984), (kx - .014 * math.sin(a), ky + .014 * math.cos(a), .984), (kx + .014 * math.sin(a), ky - .014 * math.cos(a), .984)], [(0, 1, 2)], m)
        for t, x, y in (("N", 0, .070), ("S", 0, -.094), ("Ø", .080, -.012), ("V", -.080, -.012)): o = tall(s, t, .032, blekk); o.location = (kx + x, ky + y, .971)
    for i, m in enumerate((ledn[0], ledn[3], svart)):   # kabelkveiler på knagger
        with gruppe(f"kabel{i + 1}"): x = 2.15 + .52 * i; s.ror([(x, 0, 1.98), (x, -.12, 1.99)], .012, jern); [ring(s, .185 - .006 * (k % 3), .013, m, (x + .008 * (k % 2), -.035 - .017 * k, 1.80 - .006 * (k % 3)), "y", 48) for k in range(5)]
    with gruppe("stige"): [s.ror([(-2.55 + w * .20, -.46, 0), (-2.55 + w * .16, -.04, 2.35)], .024, eik) for w in (-1, 1)]; [s.ror([(-2.55 - .19 + .015 * k / 2, -.46 + .42 * (k + 1) / 9, 2.35 * (k + 1) / 9), (-2.55 + .19 - .015 * k / 2, -.46 + .42 * (k + 1) / 9, 2.35 * (k + 1) / 9)], .016, eik) for k in range(8)]
    with gruppe("sandboette"): kant_(s.dreid([(0, 0), (.13, 0), (.17, .30), (.160, .30), (.125, .02)], rod, 40, (2.55, -.35, 0))); s.dreid([(0, .02), (.155, 0)], tekstur(s.stoff((.5, .4, .25), 0, 1), 30, (.34, .26, .15), (.50, .40, .24)), 40, (2.55, -.35, .26)); s.ror([(2.55 + .165 * math.cos(a), -.35, .29 + .20 * math.sin(a)) for a in np.linspace(0, pi, 20)], .007, jern); skrift("SAND", .07, hvit, 2.55, -.512, .13)
    with gruppe("smaa1"): fjol(s, (.075, .003, .06), (2.62, -.475, .305), papir, 0, vri=(rad(-12), rad(14), rad(22)))
    with gruppe("telefon"):   # veggtelefon uten nummerskive
        s.boks((.20, .09, .27), (1.42, -.045, 1.62), bakelitt, .02); [plate(.032, -.09, 1.42 + w * .05, 1.70, messing, .018) for w in (-1, 1)]; s.boks((.16, .05, .03), (1.42, -.11, 1.80), bakelitt, .008); s.ror(boyd([(1.29, -.13, 1.80), (1.29, -.17, 1.84), (1.55, -.17, 1.84), (1.55, -.13, 1.80)], .03), .017, bakelitt); [s.kule(.034, (x, -.135, 1.785), bakelitt, 20) for x in (1.29, 1.55)]; s.ror(boyd([(1.30, -.12, 1.76), (1.27, -.10, 1.52), (1.34, -.10, 1.42), (1.40, -.05, 1.49)], .05), .006, svart); s.ror([(1.52, -.05, 1.60), (1.56, -.05, 1.60), (1.56, -.09, 1.60)], .008, jern)

# ---------- Høyre: skapet med motstandene, målebenken og vifta ----------
with vegg("hoyre"):
    with gruppe("komponentskap"):
        cx = 1.35; s.boks((1.22, .36, 1.32), (cx, -.18, 1.50), mork, .010); s.boks((1.32, .46, .80), (cx, -.23, .42), gronn, .012); 
        for k, w in ((1, -1), (2, 1)):
            with gruppe(f"skapdor{k}"): s.boks((.60, .02, .66), (cx + w * .32, -.468, .42), gronn, .010); s.boks((.02, .03, .12), (cx + w * .06, -.49, .46), messing, .005)
        for i in range(5):
            for j in range(6):
                x, z = cx - .464 + .232 * i, .965 + .212 * j; front = lambda y: (s.boks((.212, .02, .192), (x, y, z), eik, .006), s.boks((.10, .006, .045), (x, y - .012, z + .045), papir, 0), s.kule(.012, (x, y - .023, z - .035), messing, 14))
                if (i, j) != SKUFF: front(-.365); continue
                with gruppe("skuff"): front(-.365)
                with gruppe("skuff_ut"):
                    front(-.565); s.boks((.196, .20, .010), (x, -.46, z - .085), mork, 0); [s.boks((.010, .20, .16), (x + w * .096, -.46, z - .01), mork, 0) for w in (-1, 1)]
                    with gruppe("skuffdeler"):
                        for k in range(3): motstand(x - .06 + .045 * k, -.455, z - .058, .11)
                        s.kule(.024, (x + .068, -.44, z - .050), paeren, 24); s.dreid([(0, 0), (.014, 0), (.014, .03), (0, .03)], messing, 20, (x + .068, -.49, z - .078))
        s.kule(.022, (cx, -.38, 2.125), lampeglass, 20); plate(.030, -.355, cx, 2.125, messing, .012)
    with gruppe("maalebenk"):
        mx = -1.05; s.boks((2.30, .74, .05), (mx, -.38, .86), eik, .010); bein(mx, -.38, 2.30, .74, .84, None, .08); s.boks((2.0, .04, .10), (mx, -.70, .78), mork, .006); s.boks((1.50, .20, .52), (mx, -.14, 1.145), mork, .012); maaler(mx - .42, -.245, 1.16, .185, "V", 0, ("0", "3", "6", "9", "12"), "benkviser_v"); maaler(mx + .10, -.245, 1.16, .185, "A", 0, ("0", "0,5", "1", "1,5", "2"), "benkviser_a"); plate(.075, -.245, mx + .55, 1.20, bakelitt, .035); s.ror([(mx + .55, -.283, 1.20), (mx + .55 + .045, -.283, 1.25)], .006, hvit); skilt("Spenning", mx + .55, -.243, 1.06, .20, .042)
        s.boks((.44, .20, .03), (mx + .05, -.50, .90), bakelitt, .006); [klemme(mx + .05 + w * .17, -.50, .915, m) for w, m in ((-1, rod), (1, blaa))]; [s.ror(boyd([(mx + .05 + w * .17, -.49, .94), (mx + .05 + w * .20, -.40, .93), (mx + .05 + w * .26, -.25, .96)], .05), .007, m) for w, m in ((-1, rod), (1, blaa))]
    with gruppe("motstander"):   # tre trådmotstander og ei lyspære
        [motstand(x, -.52, .913, .15) for x in (mx - .86, mx - .70, mx - .54)]
        kant_(s.dreid([(0, 0), (.030, 0), (.030, .025), (.018, .03), (.018, .055), (0, .055)], bakelitt, 32, (mx + .70, -.52, .885))); s.kule(.042, (mx + .70, -.52, .975), paeren, 32)
    with gruppe("i_klemma_r"): [setattr(o, "matrix_world", Matrix.Translation((mx + .05, -.50, .955)) @ Matrix.Rotation(rad(90), 4, "Z") @ o.matrix_world) for o in (motstand(0, 0, 0, .24), bpy.context.view_layer.update())[0]]
    with gruppe("i_klemma_p"): kant_(s.dreid([(0, 0), (.036, 0), (.036, .03), (.022, .036), (.022, .066), (0, .066)], bakelitt, 32, (mx + .05, -.50, .915))); s.kule(.050, (mx + .05, -.50, 1.022), paeren, 32); [s.ror([(mx + .05 + w * .03, -.50, .93), (mx + .05 + w * .165, -.50, .955)], .006, kobber) for w in (-1, 1)]
    with gruppe("termos"): kant_(s.dreid([(0, 0), (.045, 0), (.045, .20), (.034, .225), (.034, .235), (0, .235)], petrol, 40, (mx + .98, -.30, .885))); kant_(s.dreid([(0, 0), (.036, 0), (.033, .055), (0, .055)], staal, 40, (mx + .98, -.30, 1.12)))
    with gruppe("papirkurv"): kant_(s.dreid([(0, .01), (.12, 0), (.155, .34), (.148, .34), (.115, .015)], jern, 40, (-2.60, -.30, 0))); [fjol(s, (.10, .09, .07), (-2.60 + a, -.30 + c, .27 + d), papir, .03, vri=(a * 9, c * 7, d * 30)) for a, c, d in ((.03, .04, .02), (-.05, -.02, 0), (.04, -.06, .01), (-.02, .06, .05))]
    with gruppe("kalender"): s.boks((.30, .012, .40), (2.55, -.008, 1.72), papir, .002); s.boks((.30, .016, .10), (2.55, -.009, 1.88), rod, .002); [s.boks((.028, .002, .022), (2.55 - .108 + .036 * i, -.016, 1.79 - .05 * j), blekk, 0) for i in range(7) for j in range(5) if (i + j * 7) not in (0, 1, 33, 34)]; s.kule(.010, (2.55, -.02, 1.935), messing, 14)
    with gruppe("radio"):   # på toppen av skapet
        rx, rz = cx + .22, 2.16; s.boks((.46, .22, .27), (rx, -.16, rz + .135), eik, .03); s.boks((.24, .012, .18), (rx - .08, -.272, rz + .14), papir, .004); [s.boks((.24, .006, .006), (rx - .08, -.280, rz + .07 + .024 * k), mork, 0) for k in range(7)]; [plate(.026, -.27, rx + .14, rz + z, bakelitt, .03) for z in (.08, .19)]
    with gruppe("krakk"): kant_(s.dreid([(0, 0), (.17, 0), (.17, .035), (0, .035)], eik, 40, (mx + .1, -1.05, .56))); [s.ror([(mx + .1 + .10 * math.cos(a), -1.05 + .10 * math.sin(a), .56), (mx + .1 + .17 * math.cos(a), -1.05 + .17 * math.sin(a), 0)], .016, mork) for a in (.8, 2.35, 3.95, 5.5)]
    with gruppe("vifte"):
        vx, vz = .25, 2.42; ring(s, .27, .022, jern, (vx, -.10, vz), "y"); plate(.29, -.002, vx, vz, svart, .01); plate(.055, -.06, vx, vz, jern, .07)
        with gruppe("vifteblad"):
          for k in range(4): a = rad(20 + 90 * k); o = s.boks((.19, .012, .11), (0, 0, 0), staal, .005); o.matrix_world = Matrix.Translation((vx + .14 * math.cos(a), -.09, vz + .14 * math.sin(a))) @ Matrix.Rotation(-a, 4, "Y") @ Matrix.Rotation(rad(22), 4, "X")
        [ring(s, r, .004, jern, (vx, -.135, vz), "y", 48) for r in (.08, .15, .21)]; s.boks((.20, .008, .09), (vx, -.004, 2.02), messing, .002); [s.boks((.14 if k else .10, .002, .007), (vx, -.0095, 2.035 - .026 * k), blekk, 0) for k in range(2)]
    with gruppe("smaa3"): fjol(s, (.085, .003, .07), (-.395, -.05, 2.005), papir, 0, vri=(0, rad(-13), rad(-8)))
    with gruppe("isolatorer"):
        s.boks((1.5, .22, .035), (-1.1, -.12, 1.94), eik, .006); [s.boks((.03, .16, .12), (-1.1 + w * .6, -.09, 1.865), jern, .004) for w in (-1, 1)]
        for i in range(6): x = -1.68 + .235 * i; r = (.075, .055, .065)[i % 3]; kant_(s.dreid([(0, 0), (r * .55, 0), (r * .55, .02), (r, .03), (r, .05), (r * .5, .07), (r * .85, .085), (r * .85, .105), (r * .4, .12), (r * .45, .17), (r * .25, .19), (0, .19)], (porselen, glass, bakelitt)[(i * 2) % 3], 36, (x, -.12, 1.958)))

# ---------- Bak: inngangen, koblingsbordet, verktøykassa, ovnen og hylla ----------
with vegg("bak"):
    with gruppe("inngang"):
        ix = -2.95; s.boks((1.12, .12, 2.22), (ix, .0, 1.11), mork, .015); [s.boks((.182, .07, 2.02), (ix - .38 + .19 * i, -.06, 1.03), eik, .010) for i in range(5)]; [s.boks((.94, .02, .085), (ix, -.105, z), jern, .008) for z in (.42, 1.72)]; s.boks((.30, .035, .055), (ix + .44, -.115, 1.06), messing, .008); skilt("Kontoret", ix, -.115, 1.50, .36, .075)
    with gruppe("koblingsbord"):   # fire navn til venstre, fire oppdagelser til høyre, og ledninger imellom
        px = -.55; s.boks((2.0, .10, 1.36), (px, -.05, 1.66), mork, .014); s.boks((1.88, .02, 1.24), (px, -.105, 1.66), eik, .006); s.boks((2.0, .30, .05), (px, -.14, .95), mork, .008)
        for j in range(4):   # kortene er blanke: navnene og tegningene legges på i nettleseren
            z = 2.12 - .30 * j; s.boks((.46, .012, .15), (px - .66, -.120, z), papir, .003); plate(.030, -.115, px - .36, z, messing, .022); plate(.017, -.138, px - .36, z, svart, .003)
            s.boks((.62, .012, .20), (px + .58, -.120, z), papir, .003); plate(.030, -.115, px + .20, z, messing, .022); plate(.017, -.138, px + .20, z, svart, .003)
        for i, m in enumerate(ledn): x = px - .72 + .48 * i; s.ror(boyd([(x, -.20, .975), (x, -.22, .90), (x + .05, -.23, .66 - .05 * i), (x + .13, -.22, .62 - .05 * i), (x + .16, -.21, .90), (x + .17, -.20, .975)], .05), .010, m); [s.dreid([(0, 0), (.013, 0), (.013, .05), (.005, .055), (.005, .085), (0, .085)], (m, messing)[0], 16, (x + k, -.20, .975)) for k in (0, .17)]
    with gruppe("verktoykasse"):   # kassa med fire fargede tallhjul, på en benk
        wx, wy = 1.28, -.40; s.boks((.90, .50, .045), (wx, wy, .56), eik, .008); bein(wx, wy, .90, .50, .54); kropp = [s.boks((.62, .012, .24), (wx, wy + w * .164, .705), rod, .004) for w in (-1, 1)] + [s.boks((.012, .34, .24), (wx + w * .304, wy, .705), rod, .004) for w in (-1, 1)] + [s.boks((.60, .32, .012), (wx, wy, .592), rod, 0)]; [o.__setitem__("KROPP", 1) for o in kropp]; s.boks((.40, .02, .11), (wx, wy - .175, .72), jern, .005)
        def lokk(): s.boks((.64, .36, .07), (wx, wy, .860), rod, .014); s.ror(boyd([(wx - .14, wy, .89), (wx - .14, wy, .96), (wx + .14, wy, .96), (wx + .14, wy, .89)], .03), .011, jern)
        with gruppe("lokk"): lokk()
        with gruppe("lokk_ut"): _f = set(D); lokk(); bpy.context.view_layer.update(); H = Matrix.Translation((0, wy + .18, .825)) @ Matrix.Rotation(rad(-105), 4, "X") @ Matrix.Translation((0, -wy - .18, -.825)); [setattr(o, "matrix_world", H @ o.matrix_world) for o in D if o not in _f and not o.parent]
        with gruppe("boeyler"):   # koblingsbøylene
            for k in range(6): x, y = wx + .07 + .045 * k, wy - .02 + .03 * (k % 2); s.ror(boyd([(x - .05, y - .07, .612), (x - .05, y - .07, .66), (x + .02, y + .08, .66), (x + .02, y + .08, .612)], .02), .007, kobber)
        with gruppe("spole"):   # den andre delen av Falks maskin
            D3(kant_(s.dreid([(0, -.085), (.060, -.085), (.060, .085), (0, .085)], kobber, 40, (wx - .15, wy, .68))), (0, 90, 0)); [ring(s, .062, .005, kobber, (wx - .15 - .078 + .0104 * k, wy, .68), "x", 40) for k in range(16)]; [D3(kant_(s.dreid([(0, 0), (.080, 0), (.080, .012), (0, .012)], messing, 40, (wx - .15 + x_, wy, .68))), (0, 90, 0)) for x_ in (-.098, .086)]
        for i, m in enumerate([FARGE[k] for k in HJUL]): x = wx - .135 + .09 * i; D3(kant_(s.dreid([(0, -.030), (.045, -.030), (.045, .030), (0, .030)], hvit, 32, (x, wy - .165, .72))), (0, 90, 0)); D3(kant_(s.dreid([(0, 0), (.0465, 0), (.0465, .012), (0, .012)], m, 32, (x - .042, wy - .165, .72))), (0, 90, 0))
    with gruppe("oljekanne"): kant_(s.dreid([(0, 0), (.075, 0), (.075, .09), (.020, .17), (.016, .20), (0, .20)], gronn, 40, (wx + .10, wy - .02, 0))); s.ror([(wx + .10, wy - .02, .17), (wx - .02, wy - .10, .27)], .007, messing); s.ror(boyd([(wx + .17, wy - .02, .08), (wx + .24, wy, .12), (wx + .13, wy - .02, .17)], .03), .007, gronn)
    with gruppe("hjelm"): hz = 1.86; s.ror([(wx + .02, 0, hz), (wx + .02, -.10, hz + .02)], .010, messing); D3(kant_(s.dreid([(0, .15), (.07, .135), (.115, .09), (.135, 0), (.175, -.01), (.172, 0), (.128, .005)], gul, 48, (wx + .02, -.05, hz - .06))), (72, 0, 0))
    with gruppe("lysbryter"): plate(.045, -.002, -2.12, 1.22, porselen, .022); s.boks((.014, .030, .044), (-2.12, -.035, 1.22), porselen, .005)
    with gruppe("koffert"): s.boks((.50, .16, .34), (-1.86, -.16, .17), mork, .03); [s.boks((.045, .168, .346), (-1.86 + w * .15, -.16, .17), eik, .006) for w in (-1, 1)]; s.ror(boyd([(-1.93, -.16, .34), (-1.93, -.16, .385), (-1.79, -.16, .385), (-1.79, -.16, .34)], .02), .009, mork)
    with gruppe("ovn"):
        ox = 2.55; s.boks((.94, .20, .08), (ox, -.22, .07), jern, .01); s.boks((.94, .20, .06), (ox, -.22, .79), jern, .01); [s.boks((.05, .18, .66), (ox + w * .44, -.22, .43), jern, .008) for w in (-1, 1)]; s.boks((.84, .02, .66), (ox, -.15, .43), bly, 0); [s.ror([(ox - .40, -.23, .17 + .085 * k), (ox + .40, -.23, .17 + .085 * k)], .020, porselen) for k in range(7)]; [ring(s, .023, .003, kobber, (ox - .37 + .037 * i, -.23, .17 + .085 * k), "x", 14) for i in range(21) for k in range(7)]; s.boks((.22, .008, .10), (ox + .25, -.322, .79), messing, .002); [s.boks((.15 if k else .11, .002, .008), (ox + .25, -.3275, .808 - .028 * k), blekk, 0) for k in range(2)]
    with gruppe("bokhylle"):
        s.bok = {}; hx = 2.55; s.boks((1.30, .24, .035), (hx, -.13, 1.62), eik, .006); [s.boks((.03, .18, .14), (hx + w * .52, -.10, 1.535), jern, .004) for w in (-1, 1)]; x = hx - .58
        for i, (n1, b_, h, m) in enumerate((("Håndbok for tavler", .080, .27, petrol), ("Galvani", .078, .28, rod), ("Volta 1800", .078, .26, gul), ("Ørsted 1820", .078, .27, blaa), ("Ampère 1820", .078, .25, grn), ("Ohm 1827", .082, .30, mork), ("Faraday 1831", .080, .27, jern), ("Joule 1840", .078, .26, rod), ("Hammerfest 1891", .084, .285, bakelitt))): s.boks((b_, .17, h), (x + b_ / 2, -.13, 1.638 + h / 2), m, .007); o = tall(s, n1, .032, s.stoff((.9, .72, .35), .3, .4)); o.rotation_euler = (rad(90), rad(-90), 0); o.location = (x + b_ / 2 + .010, -.2165, 1.638 + h / 2); s.bok[i] = (x, b_, h); x += b_ + .008
        fjol(s, (.05, .16, .24), (x + .06, -.13, 1.755), papir, .003, vri=(0, rad(-14), 0))
    with gruppe("stoevler"): [(kant_(s.dreid([(0, 0), (.052, 0), (.060, .30), (.052, .30), (.045, .02)], bakelitt, 28, (3.45 + w * .10, -.26, .03))), s.boks((.10, .26, .08), (3.45 + w * .10, -.33, .045), bakelitt, .03)) for w in (-1, 1)]
    with gruppe("smaa2"): fjol(s, (.055, .003, .09), (3.35, -.275, .335), papir, 0, vri=(rad(10), rad(-12), rad(15)))

with vegg("foran"):
    with gruppe("matte"): s.boks((2.5, .85, .012), (-.35, -.72, .006), tekstur(s.stoff((.05, .05, .055), 0, .7), 30, (.020, .020, .022), (.045, .045, .048), .2), .004); [s.boks((2.5, .012, .004), (-.35, -1.10 + .076 * k, .013), svart, 0) for k in range(11)]

# ---------- Midt på gulvet: kabeltrommelen med lykta og brevet, taklampene ----------
TX, TY = -.35, -2.35
with gruppe("trommel"): [kant_(s.dreid([(0, 0), (.52, 0), (.52, .05), (0, .05)], eik, 64, (TX, TY, z))) for z in (.02, .66)]; s.dreid([(.24, .07), (.24, .66)], mork, 48, (TX, TY, 0)); [ring(s, .27 + .012 * (k % 2), .020, svart, (TX, TY, .10 + .036 * k), "z", 48) for k in range(16)]
with gruppe("lykt"):
    x, y, z = TX + .24, TY + .16, .71; kant_(s.dreid([(0, 0), (.085, 0), (.085, .03), (.060, .05), (0, .05)], rod, 40, (x, y, z))); [s.ror([(x + .062 * math.cos(a), y + .062 * math.sin(a), z + .04), (x + .062 * math.cos(a), y + .062 * math.sin(a), z + .22)], .005, jern) for a in (.4, 1.97, 3.54, 5.11)]; kant_(s.dreid([(0, 0), (.080, 0), (.050, .05), (0, .06)], rod, 40, (x, y, z + .21))); s.ror([(x + .085 * math.cos(a), y, z + .25 + .085 * math.sin(a)) for a in np.linspace(0, pi, 20)], .005, jern); lyktglass = s.lys_stoff((1, .70, .32), 9); s.dreid([(.030, .06), (.044, .10), (.044, .15), (.030, .20)], lyktglass, 32, (x, y, z)); LYKT = (x, y, z + .125)
with gruppe("brev"): q = D3(D.new("ark", None), (0, 0, -14)); s.S.collection.objects.link(q); q.location = (TX - .12, TY - .16, .7125); s.boks((.21, .28, .003), (0, 0, 0), papir, 0, q); [s.boks((.16 if i % 5 < 4 else .09, .005, .001), (0 if i % 5 < 4 else -.035, .11 - .021 * i, .0024), blekk, 0, q) for i in range(10)]
PAERE = s.lys_stoff((1, .80, .50), 20); LAMPER = [(-1.75, -1.95), (0.0, -3.9), (1.75, -1.95)]
for i, (x, y) in enumerate(LAMPER):
    with gruppe(f"taklampe{i + 1}"): s.ror([(x, y, TAK), (x, y, 2.62)], .008, svart); kant_(s.dreid([(.03, .17), (.05, .16), (.10, .11), (.25, .02), (.27, 0), (.265, 0), (.09, .095), (.03, .13)], (gronn, petrol, gronn)[i], 64, (x, y, 2.46))); s.kule(.050, (x, y, 2.50), PAERE, 24)
roer_ = [s.ror(boyd(p, .1), .020, kobber) for p in ([(-SX + .05, .4, 2.92), (-SX + .05, FY - .06, 2.92), (-3.3, FY - .06, 2.92)], [(-1.75, FY - .05, 2.98), (-1.75, -1.95, 2.98)], [(1.75, FY - .05, 2.98), (1.75, -1.95, 2.98)])]

# ---------- Lyset: på og av ----------
PAA = [s.lampe((x, y, 2.44), (x, y - .001, 0), 60, .30, (1, .78, .50)) for x, y in LAMPER] + [s.lampe(a, m, w, 1.1, f) for a, m, w, f in (((-1.6, -3.0, 2.85), (-1.2, 1.5, 1.5), 62, (.90, .95, 1)), ((1.6, -3.0, 2.85), (1.5, 1.5, 1.5), 62, (1, .86, .68)), ((-1.2, -1.1, 2.85), (-1.0, -5.6, 1.3), 48, (1, .88, .70)), ((1.4, -1.1, 2.85), (1.6, -5.6, 1.3), 48, (.80, .88, 1)), ((.6, -2.0, 2.85), (-4.0, -2.2, 1.3), 54, (.95, .95, 1)), ((-.6, -2.0, 2.85), (4.0, -2.2, 1.3), 54, (1, .88, .72)))]
_pl = bpy.data.lights.new("lykt", "POINT"); _pl.energy = 40; _pl.color = (1, .62, .28); _pl.shadow_soft_size = .035; _o = s.nytt("lyktlys", _pl); _o.location = (LYKT[0], LYKT[1], LYKT[2] + .22); AV = [_o, s.lampe((2.4, -2.0, 2.9), (0, -1.5, .5), 5, 1.6, (.45, .60, 1)), s.lampe((-2.4, -2.6, 2.9), (0, -2.2, .5), 5, 1.6, (.45, .60, 1))]
for o in PAA + AV: o.visible_camera = False
for o in PAA[3:]: o.location.z = 2.62; o.data.size = .8; o.data.spread = rad(105); o.data.energy *= .8   # smal kjegle, så taket ikke får lyse flekker
def lys(paa): [setattr(o, "hide_render", not paa) for o in PAA]; [setattr(o, "hide_render", paa) for o in AV]; emi(PAERE).default_value = 20 if paa else .02; emi(lyktglass).default_value = 1.2 if paa else 9; s.S.view_settings.exposure = .25 if paa else .5

# ---------- Det som åpner seg, og stedene bildene er tatt fra ----------
UTE = ("doer_ut", "moerkrom", "sikring_ny", "kniv_inne", "skuff_ut", "skuffdeler", "lokk_ut", "boeyler", "spole", "motstander", "i_klemma_r", "i_klemma_p")   # vises ikke fra start
NED = {"kniv_inne": "kniv", "skuff_ut": "skuff", "lokk_ut": "lokk", "doer_ut": "doer"}   # det som er åpent, erstatter det som er lukket
SYN = {"foran": ((0, -4.9, 1.62), (0, 1.7, 1.40)), "bak": ((0, 1.0, 1.62), (0, -5.6, 1.40)), "venstre": ((3.1, -2.3, 1.62), (-4.05, -2.0, 1.30)), "hoyre": ((-3.1, -2.3, 1.62), (4.05, -2.0, 1.30))}
def paa_vegg(v, x, y, z): return tuple(Matrix.Translation((*vegg.T[v][1], 0)) @ Matrix.Rotation(rad(vegg.T[v][0]), 4, "Z") @ Vector((x, y, z)))
KX, KY = 1.70, -.55   # midten av koblingsbrettet på veggen foran
NAER = {   # nærbildene: (fra, mot, brennvidde), og bredden på bildet i meter der det er tatt rett på
    "sikring": (paa_vegg("foran", .04, -2.15, 1.20), paa_vegg("foran", .04, 0, 1.13), 38), "flis": (paa_vegg("venstre", -.08, -2.3, 1.50), paa_vegg("venstre", -.08, 0, 1.46), 24), "skuffer": (paa_vegg("hoyre", 1.35, -2.2, 1.52), paa_vegg("hoyre", 1.35, 0, 1.50), 40), "skuff": (paa_vegg("hoyre", 1.118, -.93, 1.86), paa_vegg("hoyre", 1.118, -.45, 1.13), 44), "hylle": (paa_vegg("bak", 2.36, -1.45, 1.82), paa_vegg("bak", 2.36, 0, 1.76), 42),
    "kasse": (paa_vegg("bak", 1.28, -1.55, 1.05), paa_vegg("bak", 1.28, -.40, .74), 40), "maal": (paa_vegg("hoyre", -1.05, -1.85, 1.45), paa_vegg("hoyre", -1.05, -.30, 1.05), 36), "brett": (paa_vegg("foran", KX, KY - .30, 1.75), paa_vegg("foran", KX, KY, .83), 40), "bord": (paa_vegg("bak", -.55, -2.2, 1.68), paa_vegg("bak", -.55, 0, 1.62), 34)}
[vis(G[n], False) for n in UTE]
if __name__ == "__main__" and "3d" not in (hva or []):
    har = lambda n: not hva or n in hva; ledig = lambda: setattr(s, "merker", {})
    def felt(n, v, x0, x1, z0, z1, y): s.merker[n + "_a"], s.merker[n + "_b"] = paa_vegg(v, x0, y, z1), paa_vegg(v, x1, y, z0)   # øverst til venstre og nederst til høyre
    def rent(fil): s.ta(f"{ut}/{fil}"); ledig()
    def sett(fra, mot, brenn=50, orto=None, b=1920, h=1080): s.se(fra, mot, brenn); s.kam.data.type = "ORTHO" if orto else "PERSP"; s.kam.data.ortho_scale = orto or 6; s.S.render.resolution_x, s.S.render.resolution_y = (b // 2, h // 2) if SNAR else (b, h)
    aapne = lambda n, ja=True: (vis(G[n], ja), n in NED and vis(G[NED[n]], not ja)); vri = lambda n, a, x, z: [setattr(o, "matrix_world", Matrix.Translation((x, FY, z)) @ Matrix.Rotation(rad(a), 4, "Y") @ Matrix.Translation((-x, -FY, -z)) @ o.matrix_world) for o in G[n]]; ledig(); lys(True)
    # Rommet på fire bilder: slik det er når strømmen er på, og i mørket. «ut» er det samme med alt åpent, og bygg/laas_tavle.py klipper ut bitene
    if har("moerk"): lys(False); [(sett(*SYN[n], 20), rent(n + "-m")) for n in SYN]; lys(True)
    aapne("kniv_inne"); aapne("sikring_ny"); bpy.context.view_layer.update(); vri("viser_a", 250 * .56, -.70, 2.14); vri("viser_kw", 250 * .62, 0, 2.14)
    for n in SYN:
        if har(n):
            sett(*SYN[n], 20)
            if n == "bak":
                for j in range(4): z = 2.12 - .30 * j; felt(f"navn{j}", "bak", -1.44, -.98, z - .075, z + .075, -.126); felt(f"tegn{j}", "bak", -.28, .34, z - .10, z + .10, -.126)
            rent(n)
    if har("ut"):
        [aapne(n) for n in ("doer_ut", "moerkrom", "skuff_ut", "skuffdeler", "lokk_ut", "motstander")]; vis(G["bolt"], False)
        sett(*SYN["foran"], 20); felt("k_doer", "foran", 1.90, 3.75, 0, 2.35, -.2); rent("ut-foran"); sett(*SYN["hoyre"], 20); felt("k_skuff", "hoyre", .98, 1.26, 1.02, 1.32, -.5); felt("k_motstander", "hoyre", -1.98, -.28, .87, 1.03, -.55); rent("ut-hoyre"); sett(*SYN["bak"], 20); felt("k_lokk", "bak", .92, 1.64, .55, 1.28, -.40); rent("ut-bak")
        [aapne(n, False) for n in ("doer_ut", "moerkrom", "skuff_ut", "skuffdeler", "lokk_ut", "motstander")]; vis(G["bolt"], True)
    if har("sikring"):   # i mørket, med en lommelykt rettet mot holderen
        aapne("kniv_inne", False); aapne("sikring_ny", False); lys(False); q = s.lampe(paa_vegg("foran", .35, -1.9, 1.75), paa_vegg("foran", .02, 0, 1.15), 6.5, .12, (1, .92, .78)); q.data.spread = rad(70); q.visible_camera = False; sett(*NAER["sikring"])
        def f(): felt("holder", "foran", -.10, .08, 1.08, 1.26, -.23); [felt(f"sik{i}", "foran", -.186 + .12 * i, -.094 + .12 * i, .755, .865, -.28) for i in range(5)]; felt("kniv", "foran", -.14, .12, 1.42, 1.76, -.25)
        f(); rent("sikring"); [vis(G[f"sik{i}"], False) for i in range(5)]; aapne("sikring_ny"); f(); rent("sikring-tom"); [vis(G[f"sik{i}"], True) for i in range(5)]; aapne("kniv_inne"); bpy.data.objects.remove(q); lys(True)
    if har("flis"):   # veggen med rutene, tatt rett på
        vis([*G["trommel"], *G["lykt"], *G["brev"], *G["stige"], *G["taklampe1"]], False); sett(paa_vegg("venstre", -.20, -3, 1.47), paa_vegg("venstre", -.20, 0, 1.47), orto=3.55, h=1080); s.merker = {"r00": paa_vegg("venstre", RX - 3 * RB, -.03, RZ + 4 * RH), "r11": paa_vegg("venstre", RX + 3 * RB, -.03, RZ)}; rent("flis"); vis([*G["trommel"], *G["lykt"], *G["brev"], *G["stige"], *G["taklampe1"]], True)
    if har("skuffer"):
        sett(*NAER["skuffer"], b=1400, h=1500); [felt(f"s{i}{j}", "hoyre", 1.35 - .464 + .232 * i - .104, 1.35 - .464 + .232 * i + .104, .965 + .212 * j - .094, .965 + .212 * j + .094, -.375) for i in range(5) for j in range(6)]; rent("skuffer"); aapne("skuff_ut"); aapne("skuffdeler"); felt("k_skuff", "hoyre", .98, 1.26, 1.00, 1.32, -.5); sett(*NAER["skuffer"], b=1400, h=1500); rent("skuffer-ut"); aapne("skuff_ut", False); aapne("skuffdeler", False)
    if har("skuff"): ql = s.lampe(paa_vegg("hoyre", 1.0, -.85, 1.75), paa_vegg("hoyre", 1.13, -.45, 1.10), 2.2, .15, (1, .90, .76)); ql.visible_camera = False; aapne("skuff_ut"); aapne("skuffdeler"); sett(*NAER["skuff"]); felt("deler", "hoyre", 1.03, 1.21, 1.13, 1.13, 0); s.merker["deler_a"], s.merker["deler_b"] = paa_vegg("hoyre", 1.02, -.37, 1.13), paa_vegg("hoyre", 1.215, -.55, 1.10); rent("skuff"); aapne("skuffdeler", False); rent("skuff-tom"); aapne("skuff_ut", False); bpy.data.objects.remove(ql)
    if har("hylle"): vis(G["smaa2"], False); sett(*NAER["hylle"]); [felt(f"bok{i}", "bak", x, x + b, 1.638, 1.638 + h, -.215) for i, (x, b, h) in s.bok.items()]; rent("hylle"); vis(G["smaa2"], True)
    if har("kasse"): sett(*NAER["kasse"]); [felt(f"hjul{i}", "bak", 1.28 - .162 + .09 * i, 1.28 - .110 + .09 * i, .685, .755, -.61) for i in range(4)]; felt("lokk", "bak", .97, 1.59, .83, .97, -.55); rent("kasse"); [aapne(n) for n in ("lokk_ut", "boeyler", "spole")]; sett(paa_vegg("bak", 1.28, -1.15, 1.62), paa_vegg("bak", 1.28, -.38, .66), 42); s.merker.update(spole_a=paa_vegg("bak", 1.02, -.30, .70), spole_b=paa_vegg("bak", 1.24, -.49, .66), boeyler_a=paa_vegg("bak", 1.28, -.28, .66), boeyler_b=paa_vegg("bak", 1.58, -.51, .62)); mk = dict(s.merker); rent("kasse-aapen"); aapne("boeyler", False); aapne("spole", False); s.merker = mk; rent("kasse-tom"); aapne("lokk_ut", False)
    if har("maal"):   # viserne tegnes i nettleseren
        [vis(G[n], False) for n in ("benkviser_v", "benkviser_a", "krakk")]; mx = -1.05
        for fil in ("maal", "maal-r", "maal-p"):
            if fil != "maal": vis(G["i_klemma_" + fil[-1]], True)
            sett(*NAER["maal"]); [s.merker.update({k + "0": paa_vegg("hoyre", x, -.31, 1.16), k + "x": paa_vegg("hoyre", x + .185, -.31, 1.16), k + "z": paa_vegg("hoyre", x, -.31, 1.345)}) for k, x in (("v", mx - .42), ("a", mx + .10))]; s.merker["paere"] = paa_vegg("hoyre", mx + .05, -.50, 1.022); felt("knapp", "hoyre", mx + .46, mx + .64, 1.11, 1.29, -.28); felt("k_del", "hoyre", mx - .16, mx + .26, .90, 1.10, -.50); rent(fil)
            if fil != "maal": vis(G["i_klemma_" + fil[-1]], False)
        [vis(G[n], True) for n in ("benkviser_v", "benkviser_a", "krakk")]
    if har("brett"): ql = s.lampe(paa_vegg("foran", KX - .5, KY - .5, 2.0), paa_vegg("foran", KX, KY, .83), 7, .5, (1, .90, .76)); ql.visible_camera = False; sett(paa_vegg("foran", KX, KY - .02, 2.2), paa_vegg("foran", KX, KY, .83), orto=.72, h=1230); s.kam.rotation_euler = (0, 0, 0); s.kam.location = paa_vegg("foran", KX, KY, 2.2); [s.merker.update({f"n{i}{j}": paa_vegg("foran", KX - .24 + .16 * i, KY + .13 * (1 - j), .87)}) for i in range(4) for j in range(3)]; rent("brett"); bpy.data.objects.remove(ql)
    # Delene til koblingsbrettet, hver for seg med gjennomsiktig bakgrunn og sett ovenfra
    if har("deler"):
        f_ = set(D); Z = -30; r_ = motstand(0, 0, Z, .098); by_ = [s.ror(boyd([(0, -.080, Z), (0, -.066, Z + .02), (0, .066, Z + .02), (0, .080, Z)], .012), .0065, kobber)]; kp = [s.dreid([(0, 0), (.112, 0), (.120, .012), (.120, .050), (.106, .050), (.106, .030), (0, .030)], messing, 96, (1, 0, Z)), s.dreid([(0, .0305), (.105, .0305)], hvit, 64, (1, 0, Z))]; nye = [o for o in D if o not in f_]
        for x in (0, 1): s.lampe((x - .5, .6, Z + 1.2), (x, 0, Z), 9, .5, (1, .90, .76)); s.lampe((x + .6, -.3, Z + 1.0), (x, 0, Z), 4, .5, (.85, .92, 1))
        s.S.render.film_transparent = True; s.S.render.image_settings.color_mode = "RGBA"
        for fil, l, x, o_, b, h in (("del-r", [*r_], 0, .20, 400, 1000), ("del-b", by_, 0, .20, 400, 1000), ("kompass", kp, 1, .26, 800, 800)):
            [setattr(o, "hide_render", o.type != "LIGHT" and o not in l) for o in D]; s.se((x, -.001, Z + 1.5), (x, 0, Z), 50); s.kam.location = (x, 0, Z + 1.5); s.kam.rotation_euler = (0, 0, 0); s.kam.data.type = "ORTHO"; s.kam.data.ortho_scale = o_; s.S.render.resolution_x, s.S.render.resolution_y = (b // 2, h // 2) if SNAR else (b, h); rent(fil)
