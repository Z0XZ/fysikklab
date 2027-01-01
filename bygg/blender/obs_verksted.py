"""Verkstedet, rom 1 i «Det stengte observatoriet» (spill/det-stengte-observatoriet). Se obs_felles.py for hvordan det kjøres."""
import os
exec(open(os.path.dirname(os.path.abspath(__file__)) + "/obs_felles.py").read())
panel_, gulv_ = [planke(a, b) for a, b in (((.16, .20, .19), (.22, .27, .25)), ((.18, .22, .21), (.24, .29, .27)))], [planke(a, b) for a, b in (((.16, .095, .050), (.27, .17, .095)), ((.13, .078, .042), (.22, .14, .078)), ((.18, .108, .060), (.30, .19, .108)))]
skall(panel_[0], kalk, lambda: plankegulv(gulv_), taktak, 1.0); [s.boks((.16, 6.2, .18), (x, YM, TAK - .09), mork, .01) for x in (-1.9, 1.9)]
doerer(petrol, svartjern, mork, kalk)
[taklampe(i + 1, x, y) for i, (x, y) in enumerate(((-1.3, -.7), (1.3, -2.3)))]; GULV.update(taklampe1="foran", taklampe2="bak")

# ---------- Foran: loopen på benken, regulatoren på generatoren ----------
LX, LZ, LR, LY = -1.10, .93, .20, -.34   # bunnen av loopen er (LX, LZ), og radien er LR
with vegg("foran"):
    with gruppe("loopbenk"): benk(-1.62, 3.25, .62, .88)
    with gruppe("loop"):
        rampe = [(-3.02, LZ + 1.0), (-2.86, LZ + .83), (-2.2, LZ + .30), (-1.9, LZ + .10), (-1.6, LZ + .012), (-1.45, LZ), (LX, LZ)]; sirkel = [(LX + LR * math.sin(a), LZ + LR - LR * math.cos(a)) for a in np.linspace(0, math.tau, 49)]; ut_ = [(LX, LZ), (-.5, LZ), (-.18, LZ)]
        [s.ror([(x, LY + w * .030 + d, z) for x, z in p], .0065, staal) for w in (-1, 1) for p, d in ((rampe, .035), (ut_, -.035))]; [s.ror([(x, LY + w * .030 + .035 - .07 * k / 48, z) for k, (x, z) in enumerate(sirkel)], .0065, staal) for w in (-1, 1)]
        [s.ror([(x, LY + .035, .88), (x, LY + .035, z)], .010, svartjern) for x, z in ((-3.02, LZ + .98), (-2.53, LZ + .56), (-2.0, LZ + .17))]; [s.boks((.10, .14, .014), (x, LY + .035, .887), svartjern, .003) for x in (-3.02, -2.53, -2.0)]; s.boks((.05, .14, .12), (-.16, LY - .035, .94), rod, .006); s.ror([(LX, LY + .11, .88), (LX, LY + .11, LZ + 2 * LR + .10)], .012, svartjern)
    with gruppe("loopsensor"): s.boks((.12, .18, .05), (LX, LY + .01, LZ + 2 * LR + .045), rod, .006); s.ror(boyd([(LX + .05, LY + .06, LZ + 2 * LR + .06), (LX + .30, LY + .1, LZ + 2 * LR + .10), (LX + .42, -.05, 1.62)], .08), .005, svart)
    with gruppe("loopmaaler"): panel("loopmaaler", -.62, 1.72, .30, .15, rod)
    with gruppe("loopskala"): s.boks((.10, .015, 1.04), (-3.17, -.06, LZ + .50), eik, .002); flat("loopskala", .09, 1.0, -3.17, -.069, LZ + .50, m=ark_)
    with gruppe("loopskilt"): plakat("loopskilt", .62, .40, -1.95, 2.05)
    RX, RH = 1.12, 1.88   # aksen til regulatoren, og høyden på festet
    with gruppe("generator"):
        s.boks((.90, .52, .08), (RX, -.30, .04), svartjern, .01); D3(kant_(s.dreid([(0, -.30), (.24, -.30), (.24, .22), (0, .22)], gronn, 64, (RX, -.30, .36))), (0, 90, 0)); [D3(kant_(s.dreid([(0, 0), (.255, 0), (.255, .04), (0, .04)], messing, 64, (RX + q, -.30, .36))), (0, 90, 0)) for q in (-.32, .20)]; [s.boks((.05, .44, .03), (RX + .05 * k - .15, -.30, .60), svartjern, .004) for k in range(7)]
        s.boks((.30, .30, .22), (RX, -.30, .72), svartjern, .012); [s.boks((.05, .05, 1.12), (RX + w * .42, -.14, 1.36), mork, .005) for w in (-1, 1)]; s.boks((.94, .09, .07), (RX, -.16, RH + .10), mork, .006); s.ror([(RX, -.16, RH + .08), (RX, -.30, RH + .08)], .016, svartjern); s.ror([(RX, -.30, .80), (RX, -.30, RH + .09)], .014, staal); kant_(s.dreid([(0, -.02), (.035, -.02), (.035, .03), (0, .03)], messing, 32, (RX, -.30, RH)))
    def armer(a, L=.34):
        for w in (-1, 1): p = (RX + w * L * math.sin(a), -.30, RH - L * math.cos(a)); s.ror([(RX, -.30, RH), p], .007, staal); s.kule(.045, p, messing, 32); s.ror([p if 0 else (RX + w * .6 * L * math.sin(a), -.30, RH - .6 * L * math.cos(a)), (RX + w * .035, -.30, RH - 1.2 * L * math.cos(a))], .005, staal)
        kant_(s.dreid([(.016, -.03), (.045, -.03), (.045, .03), (.016, .03)], rod, 32, (RX, -.30, RH - 1.2 * L * math.cos(a))))
    with gruppe("armer"): armer(.16)
    with gruppe("armer_ut"): armer(.95)
    with gruppe("gradskive"): s.boks((.80, .012, .62), (RX, -.055, 1.66), skive, .003); flat("gradskive", .78, .60, RX, -.0625, 1.66, m=ark_)
    with gruppe("regskilt"): panel("regskilt", RX + .78, 1.66, .40, .46, petrol)
    with gruppe("sikringsskap"): s.boks((.44, .15, .62), (2.62, -.075, 1.72), graa, .01); [s.boks((.045, .03, .08), (2.62 + .07 * (k - 2), -.16, 1.84), svart if k % 2 else hvit, .004) for k in range(5)]; [s.boks((.045, .03, .08), (2.62 + .07 * (k - 2), -.16, 1.68), svart, .004) for k in range(5)]; s.boks((.34, .004, .05), (2.62, -.153, 1.95), papir, 0); s.ror([(2.62, -.07, 2.03), (2.62, -.07, TAK)], .012, staal)
    radiator(2.55, .84)
    with gruppe("vindu"): s.boks((.80, .03, .62), (.02, -.005, 2.16), s.lys_stoff((.05, .09, .18), .55), 0); [s.boks((.04, .06, .70), (.02 + q, -.02, 2.16), hvit, .004) for q in (-.42, 0, .42)]; [s.boks((.88, .06, .04), (.02, -.02, 2.16 + q), hvit, .004) for q in (-.33, .33)]; s.boks((.94, .12, .03), (.02, -.05, 1.80), hvit, .005)

# ---------- Til høyre: kanonen, sandkassa og platene ----------
KX, KZ, KY = -2.25, 1.16, -.46   # munningen
with vegg("hoyre"):
    with gruppe("kanonstativ"): [s.ror([(KX - .02, KY, .98), (KX - .02 + dx, KY + dy, .01)], .020, mork) for dx, dy in ((-.34, -.16), (.30, -.16), (-.02, .34))]; kant_(s.dreid([(0, 0), (.09, 0), (.09, .04), (0, .04)], svartjern, 40, (KX - .02, KY, .97))); [s.boks((.05, .015, .20), (KX - .02, KY + w * .06, 1.10), svartjern, .004) for w in (-1, 1)]
    with gruppe("kanon"):
        D3(kant_(s.dreid([(.034, -.50), (.048, -.50), (.048, .0), (.034, .0), (.034, -.50)], messing, 48, (KX, KY, KZ))), (0, 90, 0)); [D3(kant_(s.dreid([(.034, 0), (.056, 0), (.056, .02), (.034, .02)], svartjern, 48, (KX + q, KY, KZ))), (0, 90, 0)) for q in (-.50, -.25, -.02)]; s.ror([(KX - .50, KY, KZ), (KX - .62, KY, KZ)], .008, staal); s.kule(.022, (KX - .63, KY, KZ), rod, 20)
    with gruppe("sandkasse"): s.boks((4.55, .46, .05), (.10, KY, .025), furu, .004); [s.boks((4.55, .02, .085), (.10, KY + w * .23, .043), furu, .003) for w in (-1, 1)]; s.boks((4.50, .43, .02), (.10, KY, .052), sand, 0); flat("maaleband", 4.50, .060, .0, KY - .2415, .043, m=ark_)
    PLATER = [(2.3, .55), (2.7, .80), (3.0, .40), (3.3, .65), (3.7, .45), (4.0, .75)]
    with gruppe("plater"):
        for k, (x, z) in enumerate(PLATER): X, Z = KX + x, KZ + z; s.ror([(X, -.0, Z), (X, KY + .03, Z)], .012, staal); D3(kant_(s.dreid([(0, 0), (.090, 0), (.090, .018), (0, .018)], svartjern, 48, (X, KY + .03, Z))), (90, 0, 0)); rund(f"plate{k}", .080, X, KY + .011, Z, ark_, 40)
    with gruppe("kastskilt"): plakat("kastskilt", .66, .44, -2.45, 2.02)
    with gruppe("rakettplakat"): plakat("rakettplakat", .44, .62, 2.55, 1.62)
    with gruppe("stige"): [s.ror([(2.72 + w * .17, -.42, .02), (2.72 + w * .15, -.06, 1.18)], .016, furu) for w in (-1, 1)]; [s.ror([(2.56, -.42 + .36 * u, .02 + 1.16 * u), (2.88, -.42 + .36 * u, .02 + 1.16 * u)], .012, furu) for u in (.18, .40, .62, .84)]

# ---------- Bak: bokhylla, bildet fra 1989 og skapet med modulen ----------
with vegg("bak"):
    bokhylle(-1.12, 7); modulskap(1.42)
    with gruppe("foto"): plakat("foto", .58, .42, .32, 1.72)
    with gruppe("kommode"): skuffeseksjon(.42, .95, .86, 3, mork, d=.42)
    with gruppe("fotball"): s.kule(.11, (.20, -.24, .972), hvit, 32); [s.kule(.032, (.20 + .092 * math.cos(a) * math.cos(b), -.24 + .092 * math.sin(a) * math.cos(b), .972 + .092 * math.sin(b)), svart, 12) for a, b in ((4.7, .1), (5.7, .5), (3.8, .5), (4.3, -.7), (5.2, -.7), (4.7, 1.3))]
    with gruppe("kopp"): kopp(.66, -.26, .862)
    trekasser(1.45, -.24)

# ---------- Til venstre: brettet med kreftene, brevet og arbeidsbenken ----------
with vegg("venstre"):
    lesebord(-.62, -.42); BX, BZ = 1.35, 1.50
    with gruppe("kraftbrett"): s.boks((2.06, .035, 1.06), (BX, -.018, BZ), furu, .008); [ramme(BX - .75 + .5 * k, BZ + .16, .42, .42, mork, .05, .016) for k in range(4)]
    with gruppe("kraftark"): [flat(f"kraft{k}", .42, .42, BX - .75 + .5 * k, -.0375, BZ + .16, m=ark_) for k in range(4)]; flat("krafttekst", 1.90, .085, BX, -.0375, BZ + .455, m=ark_)
    with gruppe("piler"): [(plate(.105, -.036, BX - .75 + .5 * k, BZ - .32, messing, .02), rund(f"pil{k}", .092, BX - .75 + .5 * k, -.0575, BZ - .32, ark_, 40)) for k in range(4)]
    with gruppe("kuleskap"): s.boks((.52, .40, .62), (BX, -.21, .32), mork, .008); s.boks((.44, .012, .20), (BX, -.417, .18), eik, .004); s.kule(.014, (BX, -.435, .18), messing, 14)
    def skuff(d): s.boks((.44, .016, .20), (BX, -.418 - d, .48), eik, .004); s.kule(.016, (BX, -.440 - d, .48), messing, 14); [s.boks((.012, d, .14), (BX + w * .20, -.41 - d / 2, .48), eik, .002) for w in (-1, 1) if d > .05]; d > .05 and s.boks((.40, d, .010), (BX, -.41 - d / 2, .415), eik, .002)
    with gruppe("skuff"): skuff(.0)
    with gruppe("skuff_ut"): skuff(.26); s.boks((.36, .20, .03), (BX, -.55, .435), rod, .01); s.kule(.030, (BX + .09, -.57, .478), staal, 32); s.kule(.030, (BX - .08, -.53, .478), staal, 32)
    NED["skuff_ut"] = "skuff"; UTE.append("skuff_ut")
    with gruppe("arbeidsbenk"): benk(-1.62, 1.10, .58, .88)
    with gruppe("skrustikke"): s.boks((.12, .16, .05), (-1.32, -.42, .905), petrol, .006); [s.boks((.11, .04, .09), (-1.32, -.42 + q, .97), petrol, .005) for q in (-.035, .045)]; s.ror([(-1.32, -.40, .955), (-1.32, -.60, .955)], .010, staal); s.ror([(-1.40, -.595, .955), (-1.24, -.595, .955)], .005, staal)
    with gruppe("boks"): [kant_(s.dreid([(0, 0), (.055, 0), (.055, .13), (0, .13)], m, 32, (-1.92 + .13 * k, -.18, .882))) for k, m in enumerate((rod, BF, gul))]
    with gruppe("verktoy"):
        s.boks((1.10, .02, .66), (-1.62, -.011, 1.62), furu, .004); [(s.ror([(-2.04 + .13 * k, -.035, 1.84), (-2.04 + .13 * k, -.035, 1.84 - l)], .008, staal), s.ror([(-2.04 + .13 * k, -.035, 1.84 - l), (-2.04 + .13 * k, -.035, 1.74 - l)], .014, m)) for k, (l, m) in enumerate(((.10, rod), (.13, rod), (.16, gul), (.19, gul)))]; s.boks((.15, .03, .05), (-1.42, -.035, 1.82), staal, .005); s.ror([(-1.42, -.035, 1.80), (-1.42, -.035, 1.55)], .012, eik); ring(s, .07, .010, staal, (-1.22, -.035, 1.78), "y"); s.ror([(-1.22, -.035, 1.71), (-1.22, -.035, 1.52)], .010, staal)
    with gruppe("smaalapp1"): lapp("smaalapp1", -1.20, 1.40, y=-.021)
with gruppe("ravnmodell"):   # satellitten henger i taket, som modell
    P = (.15, -1.5, 2.18); s.ror([(P[0], P[1], TAK), (P[0], P[1], P[2] + .10)], .003, staal); o = s.dreid([(0, -.10), (.13, -.10), (.13, .10), (0, .10)], s.stoff((.05, .07, .16), .3, .25), 8, P); [s.ror([(P[0] + .13 * math.cos(a), P[1] + .13 * math.sin(a), P[2]), (P[0] + .46 * math.cos(a), P[1] + .46 * math.sin(a), P[2] - .05)], .004, messing) for a in np.arange(4) * pi / 2 + .4]; [ring(s, .131, .004, messing, (P[0], P[1], P[2] + q), "z") for q in (-.10, .10)]
GULV.update(ravnmodell="foran"); krakk(.45, -.85); GULV["krakk"] = "foran"
NED["armer_ut"] = "armer"; UTE.append("armer_ut")

NAER.update(loop=("foran", -1.60, 1.42, 3.45), regulator=("foran", 1.30, 1.55, 1.75), kanon=("hoyre", -.35, 1.367, 4.86), kraft=("venstre", 1.35, 1.47, 2.14), hylle=("bak", -1.12, 1.56, 1.45))
NAERSKJUL.update(regulator=["armer"], kanon=["kanon"]); NAERFRA.update(kanon=1.35)   # foran takbjelken
lysene(r=grunnlys(8, (.62, .74, 1)) + [((-1.3, -.7, 2.24), (-1.3, .4, 0), 20, .3, (1, .62, .34)), ((1.3, -2.3, 2.24), (1.8, -2.3, 0), 16, .3, (1, .62, .34)), ((0, 1.2, 2.3), (0, -1.5, .6), 10, .6, (.45, .62, 1))], g=grunnlys(30, (1, .88, .72)) + [((-1.3, -.7, 2.24), (-1.3, -.2, 0), 70, .3, (1, .84, .62)), ((1.3, -2.3, 2.24), (1.3, -2.2, 0), 70, .3, (1, .84, .62))])
EMI += [(lampepaere, .35, 1.6)]; HELE_ += ["ravnmodell"]
ferdig("verkstedet")
