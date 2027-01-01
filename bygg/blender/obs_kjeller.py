"""Magnetkjelleren, rom 3 i «Det stengte observatoriet» (spill/det-stengte-observatoriet). Se obs_felles.py for hvordan det kjøres."""
import os
exec(open(os.path.dirname(os.path.abspath(__file__)) + "/obs_felles.py").read())
stein_ = murstein(s, .30, .10, (.150, .145, .140), (.225, .215, .205), (.095, .090, .085)); murt = murstein(s, .24, .075, (.200, .105, .072), (.290, .155, .105), (.130, .120, .110)); magr, magb = tekstur(s.stoff((.5, .04, .03), .1, .4), 3, (.42, .035, .025), (.52, .055, .04), .05), tekstur(s.stoff((.05, .14, .36), .1, .4), 3, (.035, .11, .30), (.06, .16, .40), .05)
skall(stein_, murt, lambda: hellegulv(heller), taktak, 1.10, svartjern); [s.boks((7.0, .14, .16), (0, y, TAK - .08), svartjern, .01) for y in (-3.1, -1.3, .5)]; doerer(graa, svartjern, svartjern, stein_)
with gruppe("roer"): [s.ror(boyd([(-3.28, y, z), (x, y, z), (x, 1.62, z)], .12), r, m) for y, z, x, r, m in ((-3.6, 2.50, 3.1, .040, kobber), (-3.72, 2.50, 3.22, .026, staal))]
def rorlampe(i, x, y):
    with gruppe(f"taklampe{i}"): s.boks((.95, .16, .05), (x, y, 2.50), hvit, .01); [D3(s.dreid([(0, -.42), (.018, -.42), (.018, .42), (0, .42)], lysror, 16, (x, y + w * .045, 2.462)), (0, 90, 0)) for w in (-1, 1)]; [s.ror([(x + w * .35, y, 2.52), (x + w * .35, y, TAK)], .006, svartjern) for w in (-1, 1)]
lysror, lyktlys_ = s.lys_stoff((.93, .97, 1), 1.5), s.lys_stoff((1, .55, .18), 1.4); rorlampe(1, -1.1, -.3); rorlampe(2, 1.1, -2.4); GULV.update(taklampe1="foran", taklampe2="bak")
def rundmaaler(navn, x, y, z, R): D3(kant_(s.dreid([(0, 0), (R + .03, 0), (R + .03, .05), (R, .06), (R, .035), (0, .035)], svartjern, 64, (x, y, z))), (90, 0, 0)); rund(navn, R - .002, x, y - .037, z, skive, 64)

# ---------- Foran: strømvekta, generatoren og oljedråpene ----------
VX, VZ, GX, GZ, OX = -2.45, .88, .05, 1.28, 2.45
with vegg("foran"):
    with gruppe("vektbenk"): benk(-2.35, 1.90, .60, VZ)
    with gruppe("vekt"):
        s.boks((.40, .34, .10), (VX, -.32, VZ + .052), graa, .012); s.boks((.32, .26, .016), (VX, -.30, VZ + .112), staal, .004); s.boks((.26, .05, .08), (VX, -.475, VZ + .045), svartjern, .004); flat("vektskjerm", .22, .066, VX, -.5015, VZ + .046)
        s.boks((.24, .22, .035), (VX, -.30, VZ + .138), svartjern, .004); [s.boks((.24, .05, .13), (VX, -.30 + w * .075, VZ + .215), m, .006) for w, m in ((-1, magr), (1, magb))]
    with gruppe("vektstativ"): [s.ror([(VX + w * .30, -.14, VZ), (VX + w * .30, -.14, VZ + .55)], .012, staal) for w in (-1, 1)]; s.boks((.72, .03, .03), (VX, -.14, VZ + .55), mork, .004); [s.ror(boyd([(VX + w * .22, -.14, VZ + .55), (VX + w * .22, -.30, VZ + .50), (VX + w * .22, -.30, VZ + .245)], .03), .007, kobber) for w in (-1, 1)]; s.ror([(VX - .22, -.30, VZ + .245), (VX + .22, -.30, VZ + .245)], .008, kobber)
    with gruppe("vektskilt"): plakat("vektskilt", .62, .42, -1.72, 1.50)
    with gruppe("generator"):
        s.boks((1.50, .62, .10), (GX, -.36, .05), svartjern, .01); [s.boks((.16, .50, 1.10), (GX + w * .62, -.36, .65), svartjern, .012) for w in (-1, 1)]; [s.boks((.30, .46, .56), (GX + w * .47, -.36, GZ), m, .02) for w, m in ((-1, magr), (1, magb))]; [s.boks((.16, .50, .60), (GX + w * .70, -.36, GZ), svartjern, .012) for w in (-1, 1)]; s.boks((1.56, .50, .10), (GX, -.36, 1.62), svartjern, .012)
        [(s.boks((.06, .10, .78), (GX, y, .50), jern, .006), D3(kant_(s.dreid([(0, 0), (.055, 0), (.055, .05), (0, .05)], messing, 32, (GX, y + .025, GZ - .0))), (90, 0, 0))) for y in (-.64, -.08)]; skrift("N", .10, hvit, GX - .47, -.60, GZ + .14); skrift("S", .10, hvit, GX + .47, -.60, GZ + .14)
    with gruppe("rotor"): a = rad(28); [s.ror([(GX - q * math.cos(a) - .006 * k * math.sin(a), -.58, GZ - q * math.sin(a) + .006 * k * math.cos(a)), (GX + q * math.cos(a) - .006 * k * math.sin(a), -.58, GZ + q * math.sin(a) + .006 * k * math.cos(a)), (GX + q * math.cos(a) - .006 * k * math.sin(a), -.14, GZ + q * math.sin(a) + .006 * k * math.cos(a)), (GX - q * math.cos(a) - .006 * k * math.sin(a), -.14, GZ - q * math.sin(a) + .006 * k * math.cos(a)), (GX - q * math.cos(a) - .006 * k * math.sin(a), -.58, GZ - q * math.sin(a) + .006 * k * math.cos(a))], .007, kobber) for k, q in ((-3, .17), (-1, .18), (1, .18), (3, .17))]; s.ror([(GX, -.68, GZ), (GX, -.05, GZ)], .018, staal)   # spolen sett langs aksen
    with gruppe("genskilt"): plakat("genskilt", .56, .50, 1.22, 1.72)
    with gruppe("voltmeter"): rundmaaler("voltmeter", 1.22, -.0, 1.22, .145)
    with gruppe("oljebenk"): benk(OX, 1.30, .56, VZ, None, None, 0, False)
    with gruppe("olje"):
        s.boks((.40, .36, .05), (OX - .30, -.30, VZ + .025), svartjern, .006); D3(kant_(s.dreid([(0, -.02), (.215, -.02), (.215, .24), (0, .24)], graa, 64, (OX - .30, -.18, VZ + .30))), (90, 0, 0)); D3(kant_(s.dreid([(.185, .24), (.215, .24), (.215, .262), (.185, .262), (.185, .24)], messing, 64, (OX - .30, -.18, VZ + .30))), (90, 0, 0)); rund("oljevindu", .186, OX - .30, -.4215, VZ + .30, hvitark, 64); s.ror([(OX - .30, -.22, VZ + .51), (OX - .30, -.22, VZ + .60)], .012, glass); s.kule(.035, (OX - .30, -.22, VZ + .63), rod, 20)
    with gruppe("oljetabell"): plakat("oljetabell", .58, .44, OX + .30, 1.45)
    with gruppe("traadskap"): kasse(OX, -.02, .40, .92, .46, .62, petrol)
    def dor_(): s.boks((.90, .02, .60), (OX, -.492, .40), petrol, .005); s.boks((.16, .012, .07), (OX + .28, -.508, .50), svartjern, .003); s.ror([(OX + .36, -.50, .30), (OX + .36, -.53, .30), (OX + .36, -.53, .40), (OX + .36, -.50, .40)], .007, messing)
    with gruppe("traaddor"): dor_()
    with gruppe("traaddor_ut"): vri_ut(dor_, OX - .45, -.492, -105)
    with gruppe("sneller"): [(D3(kant_(s.dreid([(0, 0), (.13, 0), (.13, .015), (.09, .015), (.09, .115), (.13, .115), (.13, .13), (0, .13)], furu, 40, (OX + q, -.22, .235))), (0, 0, 0)), [ring(s, .096, .0062, kobber, (OX + q, -.22, .258 + .012 * k), "z", 40) for k in range(8)]) for q in (-.24, .10)]
    NED["traaddor_ut"] = "traaddor"; UTE.append("traaddor_ut"); HULE.append("traadskap"); HULE.append("sneller"); HENGSEL["traaddor"] = paa_vegg("foran", OX - .45, -.492, 0)

# ---------- Til høyre: elektronrøret og massespektrometeret ----------
RX_, RZ_ = -1.45, 1.42
with vegg("hoyre"):
    with gruppe("rorbenk"): benk(-1.25, 1.70, .62, .86, None, svartjern)
    with gruppe("ror"):
        s.boks((.50, .30, .06), (RX_, -.34, .89), mork, .006); s.ror([(RX_, -.34, .92), (RX_, -.34, RZ_ - .30)], .045, messing); o = s.kule(.31, (RX_, -.34, RZ_), s.stoff((.05, .08, .09), .1, .08), 48); [ring(s, .43, .030, kobber, (RX_, y, RZ_), "y", 96) for y in (-.13, -.58)]; [ring(s, .462, .010, mork, (RX_, y, RZ_), "y", 96) for y in (-.13, -.58)]; [s.boks((.05, .05, .14), (RX_ + w * .25, y, .95), mork, .004) for w in (-1, 1) for y in (-.13, -.58)]
    with gruppe("rorskilt"): plakat("rorskilt", .58, .50, -.66, 1.56)
    with gruppe("spek"): s.boks((1.78, .12, 1.14), (1.45, -.06, 1.52), svartjern, .012); flat("spekskjerm", 1.66, 1.02, 1.45, -.1215, 1.52)
    with gruppe("vakuum"): kant_(s.dreid([(0, 0), (.16, 0), (.16, .42), (.10, .48), (0, .48)], graa, 48, (1.00, -.26, 0))); s.ror(boyd([(1.00, -.26, .46), (1.00, -.26, .70), (1.00, -.10, .80), (1.00, -.06, .96)], .08), .035, staal); s.boks((.30, .24, .20), (1.42, -.24, .10), petrol, .01); s.ror([(1.14, -.24, .12), (1.30, -.24, .12)], .02, staal)
    with gruppe("gassflasker"): [(kant_(s.dreid([(0, 0), (.085, 0), (.085, .66), (.04, .76), (.04, .80), (0, .80)], m, 32, (2.05 + .22 * k, -.16, 0))), s.kule(.03, (2.05 + .22 * k, -.16, .82), messing, 16)) for k, m in enumerate((gronn, brun, graa))]

# ---------- Til venstre: brevet og tavla med ringene ----------
with vegg("venstre"):
    lesebord(-.62, -.42); BX, BZ = 1.35, 1.50
    with gruppe("lenztavle"): s.boks((2.06, .035, 1.06), (BX, -.018, BZ), graa, .008); [ramme(BX - .75 + .5 * k, BZ + .16, .42, .42, svartjern, .05, .016) for k in range(4)]; [flat(f"lenz{k}", .42, .42, BX - .75 + .5 * k, -.0375, BZ + .16, m=ark_) for k in range(4)]; flat("lenztekst", 1.90, .085, BX, -.0375, BZ + .455, m=ark_)
    with gruppe("vendere"): [(plate(.105, -.036, BX - .75 + .5 * k, BZ - .32, kobber, .02), rund(f"vender{k}", .092, BX - .75 + .5 * k, -.0575, BZ - .32, ark_, 40)) for k in range(4)]
    with gruppe("storspole"): D3(kant_(s.dreid([(.30, 0), (.33, 0), (.33, .24), (.30, .24), (.30, 0)], mork, 64, (1.05, -.16, .36))), (90, 0, 0)); [ring(s, .315, .012, kobber, (1.05, -.18 - .0235 * k, .36), "y", 72) for k in range(9)]; [s.boks((.10, .30, .06), (1.05 + w * .20, -.28, .03), mork, .005) for w in (-1, 1)]
    with gruppe("batterier"): [(s.boks((.17, .22, .24), (1.72 + .20 * k, -.20, .121), svart, .008), [s.kule(.014, (1.68 + .20 * k + .08 * i, -.20, .25), m, 12) for i, m in enumerate((rod, blaa))]) for k in range(4)]
    with gruppe("verneskap"): s.boks((.72, .30, 1.46), (-1.75, -.16, .73), graa, .012); [s.boks((.64, .012, .30), (-1.75, -.317, .24 + .34 * k), svartjern, .004) for k in range(4)]; [s.boks((.42, .004, .05), (-1.75, -.325, .30 + .34 * k), papir, 0) for k in range(4)]; [s.kule(.016, (-1.75 + .26, -.33, .20 + .34 * k), messing, 12) for k in range(4)]
    with gruppe("smaalapp1"): lapp("smaalapp1", -1.16, 1.50)
    with gruppe("lykt"): s.boks((.10, .07, .05), (-.05, -.035, 1.96), svartjern, .005); kant_(s.dreid([(0, 0), (.06, 0), (.06, .02), (0, .02)], svartjern, 24, (-.05, -.13, 1.80))); s.dreid([(0, .02), (.048, .02), (.055, .09), (.045, .15), (0, .15)], lyktlys_, 24, (-.05, -.13, 1.80))

# ---------- Bak ----------
with vegg("bak"):
    bokhylle(-1.12, 7); modulskap(1.42)
    with gruppe("konstanter"): plakat("konstanter", .64, .50, .36, 1.66)
    with gruppe("faradaybord"): benk(.36, 1.00, .46, .80, None, svartjern)
    with gruppe("jernring"): ring(s, .12, .026, jern, (.18, -.24, .95), "y", 64); [ring(s, .032, .006, kobber, (.18 + .12 * math.cos(a), -.24, .95 + .12 * math.sin(a)), "x", 20) for a in (.9, 1.2, 1.5, 1.9, 2.2, 4.1, 4.4, 4.7, 5.0, 5.3)]; s.boks((.12, .08, .012), (.18, -.24, .808), mork, .003)
    with gruppe("kompass"): kant_(s.dreid([(0, 0), (.06, 0), (.06, .022), (.052, .022), (.052, .014), (0, .014)], messing, 40, (.60, -.26, .802))); s.boks((.09, .010, .004), (.60, -.26, .820), rod, 0)
    brannapparat(1.95)
NAER.update(vekt=("foran", -2.13, 1.32, 1.72), generator=("foran", .42, 1.38, 2.5), olje=("foran", 2.45, 1.30, 1.60), kodeskap=("foran", 2.45, .46, 1.35), ror=("hoyre", -1.14, 1.42, 1.90), spek=("hoyre", 1.45, 1.50, 1.98), lenz=("venstre", 1.35, 1.47, 2.14), hylle=("bak", -1.12, 1.56, 1.45)); NAERSKJUL.update(generator=["rotor"], vekt=["taklampe1"])
lysene(r=grunnlys(8, (.72, .80, 1)) + [((-3.05, -1.35, 1.9), (-1, -1.2, .6), 40, .2, (1, .50, .18)), ((0, -1.3, 2.4), (0, -1.3, 0), 14, .8, (1, .62, .35))], g=grunnlys(27, (.94, .97, 1)) + [((-1.1, -.3, 2.40), (-1.1, -.3, 0), 60, .5, (.92, .97, 1)), ((1.1, -2.4, 2.40), (1.1, -2.4, 0), 60, .5, (.92, .97, 1))])
EMI += [(lysror, .06, 1.5), (lyktlys_, 1.5, .25)]
ferdig("magnetkjelleren")
