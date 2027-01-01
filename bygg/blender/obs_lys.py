"""Lysrommet, rom 4 i «Det stengte observatoriet» (spill/det-stengte-observatoriet). Se obs_felles.py for hvordan det kjøres."""
import os
exec(open(os.path.dirname(os.path.abspath(__file__)) + "/obs_felles.py").read())
svartvegg, brystning = tekstur(s.stoff((.06, .065, .08), 0, .8), 3, (.050, .055, .072), (.072, .078, .098), .05), aarer(tekstur(s.stoff((.1, .08, .06), 0, .5), 2.2, (.070, .050, .036), (.120, .085, .060), .06), vri=.7)
gulvplank = [aarer(tekstur(s.stoff((.1, .07, .05), 0, .5), 2.4, a, b, .06), vri=.7) for a, b in (((.075, .050, .034), (.120, .080, .055)), ((.085, .058, .040), (.130, .090, .060)))]
skall(brystning, svartvegg, lambda: plankegulv(gulvplank), s.stoff((.05, .05, .06), 0, .8), 1.05, mork); [s.boks((.05, .020, .95), (x, -.008, .53), mork, .004) for x in ()]; doerer(graa, svartjern, svartjern, brystning)
for i, (x, y) in enumerate(((-1.5, -.9), (1.5, -.9), (0, -2.7)), 1): taklampe(i, x, y, 2.36, svartjern)
GULV.update(taklampe1="foran", taklampe2="foran", taklampe3="bak")
def rundmaaler(navn, x, y, z, R): D3(kant_(s.dreid([(0, 0), (R + .03, 0), (R + .03, .05), (R, .06), (R, .035), (0, .035)], svartjern, 64, (x, y, z))), (90, 0, 0)); rund(navn, R - .002, x, y - .037, z, skive, 64)
mattsvart = s.stoff((.012, .012, .014), 0, .9); lilla_ = s.lys_stoff((.62, .45, 1), 1.2); klartglass = s.stoff((.10, .13, .15), .1, .06)

# ---------- Foran: gitteret, spekteret og fotontelleren ----------
BZ = .85; TX = 2.25
with vegg("foran"):
    with gruppe("gitterbenk"): benk(-2.08, 2.44, .58, BZ, mattsvart, svartjern)
    with gruppe("gitter"):
        s.boks((1.46, .06, 1.36), (-1.80, -.030, 1.55), svartjern, .006); flat("gitterbrett", 1.40, 1.30, -1.80, -.0615, 1.55)
        s.boks((.46, .16, .13), (-2.86, -.14, 1.08), svartjern, .010); D3(kant_(s.dreid([(0, 0), (.030, 0), (.030, .05), (.012, .055), (0, .055)], messing, 32, (-2.63, -.08, 1.08))), (0, 90, 0)); [s.ror([(-2.98 + .24 * k, -.14, BZ), (-2.98 + .24 * k, -.14, 1.03)], .016, staal) for k in range(2)]; [s.boks((.006, .17, .012), (-3.0 + .05 * k, -.14, 1.15), staal, 0) for k in range(5)]
        s.boks((.014, .09, .16), (-2.45, -.08, 1.08), messing, .002); s.boks((.016, .06, .11), (-2.45, -.08, 1.08), klartglass, 0); s.ror([(-2.45, -.08, BZ), (-2.45, -.08, 1.0)], .010, staal); s.boks((.10, .10, .02), (-2.45, -.08, BZ + .01), svartjern, .003)
    with gruppe("gitterskilt"): plakat("gitterskilt", .56, .50, -.72, 1.72)
    with gruppe("spekter"): plakat("spekter", 1.06, .46, .50, 1.70)
    with gruppe("linsebord"): benk(.50, 1.10, .46, .80, None, svartjern)
    with gruppe("prisme"): o = kant_(s.dreid([(0, 0), (.085, 0), (.085, .16), (0, .16)], s.stoff((.55, .70, .78), .1, .05), 3, (.30, -.24, .802))); [s.boks((.14, .02, .003), (.52 + .012 * k, -.20 - .020 * k, .803), m, 0) for k, m in enumerate((rod, gul, gronn, blaa))]
    with gruppe("linse"): D3(kant_(s.dreid([(0, -.012), (.05, -.008), (.075, 0), (.05, .008), (0, .012)], klartglass, 48, (.82, -.24, .98))), (90, 0, 0)); ring(s, .078, .008, messing, (.82, -.24, .98), "y", 48); s.ror([(.82, -.24, .80), (.82, -.24, .90)], .010, messing); kant_(s.dreid([(0, 0), (.06, 0), (.05, .015), (0, .015)], messing, 32, (.82, -.24, .802)))
    with gruppe("tellerbenk"): benk(TX, 1.64, .60, BZ, None, svartjern)
    with gruppe("teller"):
        s.boks((.66, .34, .44), (TX - .42, -.26, BZ + .22), petrol, .012); flat("tellerskjerm", .52, .20, TX - .42, -.4315, BZ + .28); [D3(kant_(s.dreid([(0, 0), (.024, 0), (.021, .025), (0, .025)], bakelitt, 24, (TX - .58 + .16 * k, -.43, BZ + .09))), (90, 0, 0)) for k in range(3)]
        D3(kant_(s.dreid([(0, 0), (.085, 0), (.085, .40), (.055, .46), (.055, .52), (0, .52)], mattsvart, 48, (TX - .42, -.22, BZ + .46))), (0, 0, 0)); ring(s, .060, .010, messing, (TX - .42, -.22, BZ + .98), "z", 40); s.ror(boyd([(TX - .42, -.22, BZ + .98), (TX - .42, -.22, 2.35), (TX - .42, -.05, 2.60), (TX - .42, -.05, TAK)], .15), .028, svartjern)
    with gruppe("tellerskilt"): plakat("tellerskilt", .68, .62, TX + .42, 1.62)

# ---------- Til høyre: fotocella og elektronrøret ----------
FX, EX = -1.35, 1.35
with vegg("hoyre"):
    with gruppe("fotobenk"): benk(FX, 2.10, .58, BZ, None, svartjern)
    with gruppe("fotolampe"): s.boks((.24, .26, .34), (FX - .82, -.26, BZ + .30), svartjern, .012); s.boks((.20, .22, .13), (FX - .82, -.26, BZ + .065), mork, .006); D3(kant_(s.dreid([(0, 0), (.05, 0), (.05, .09), (0, .09)], messing, 32, (FX - .70, -.26, BZ + .30))), (0, 90, 0)); D3(s.dreid([(0, .092), (.040, .092)], lilla_, 32, (FX - .70, -.26, BZ + .30)), (0, 90, 0)); [s.boks((.16, .01, .012), (FX - .82, -.395, BZ + .20 + .05 * k), staal, 0) for k in range(4)]
    with gruppe("fotocelle"): kant_(s.dreid([(0, 0), (.07, 0), (.07, .06), (0, .06)], bakelitt, 40, (FX - .30, -.26, BZ))); s.dreid([(.04, .06), (.085, .12), (.10, .22), (.085, .34), (.05, .40), (0, .42)], klartglass, 48, (FX - .30, -.26, BZ)); D3(s.boks((.11, .006, .20), (FX - .27, -.365, BZ + .24), s.stoff((.5, .48, .42), .7, .3), .002), (0, 0, 0)); ring(s, .026, .004, kobber, (FX - .36, -.368, BZ + .24), "y", 24)
    with gruppe("fotomaaler"): rundmaaler("fotomaaler", FX + .12, -.0, 1.45, .21); s.ror(boyd([(FX - .24, -.20, BZ + .03), (FX + .0, -.12, BZ + .02), (FX + .12, -.03, BZ + .10), (FX + .12, -.03, 1.20)], .06), .008, rod)
    with gruppe("fotoskilt"): plakat("fotoskilt", .62, .56, FX + .74, 1.55)
    with gruppe("elbenk"): benk(EX, 2.06, .62, BZ, None, svartjern)
    with gruppe("elektron"):
        D3(s.boks((.56, .36, .08), (EX - .42, -.32, BZ + .04), mork, .006), (0, 0, 0)); [s.ror([(EX - .42 + w * .16, -.32, BZ + .08), (EX - .42 + w * .16, -.32, BZ + .22)], .018, messing) for w in (-1, 1)]; D3(kant_(s.dreid([(0, -.18), (.10, -.18), (.10, .02), (.28, .20), (.285, .23), (.26, .23), (0, .23)], s.stoff((.04, .06, .06), .1, .10), 64, (EX - .42, -.34, 1.38))), (90, 0, 0)); D3(kant_(s.dreid([(.255, .23), (.290, .23), (.290, .25), (.255, .25), (.255, .23)], messing, 64, (EX - .42, -.34, 1.38))), (90, 0, 0)); rund("elskjerm", .257, EX - .42, -.5715, 1.38, hvitark, 64)
    with gruppe("elskilt"): plakat("elskilt", .68, .60, EX + .38, 1.60)
    with gruppe("spenningskilde"): s.boks((.50, .28, .22), (EX + .46, -.28, BZ + .115), petrol, .010); s.boks((.20, .01, .09), (EX + .36, -.424, BZ + .14), svartjern, .002); [D3(kant_(s.dreid([(0, 0), (.026, 0), (.022, .024), (0, .024)], bakelitt, 24, (EX + .54 + .10 * k, -.42, BZ + .14))), (90, 0, 0)) for k in range(2)]; s.ror(boyd([(EX + .22, -.30, BZ + .12), (EX + .10, -.26, BZ + .02), (EX - .10, -.26, BZ + .02), (EX - .16, -.30, BZ + .12)], .04), .010, rod)

# ---------- Til venstre: brevet, spaltetavla, lysbryteren og det blanke arket ----------
with vegg("venstre"):
    lesebord(-.86, -.42); SX, SZ = 1.32, 1.56
    with gruppe("spaltetavle"): s.boks((2.14, .035, 1.44), (SX, -.018, SZ), graa, .008); flat("spaltetekst", 2.02, .11, SX, -.0375, SZ + .635, m=ark_); [flat(f"spalte{k}", .64, .40, SX - .69 + .69 * (k % 3), -.0375, SZ + (.355 if k < 3 else -.285), m=ark_) for k in range(6)]
    with gruppe("spaltesvar"): [(s.boks((.645, .012, .165), (SX - .69 + .69 * (k % 3), -.040, SZ + (.065 if k < 3 else -.575)), svartjern, .003), flat(f"svar{k}", .62, .14, SX - .69 + .69 * (k % 3), -.0480, SZ + (.065 if k < 3 else -.575), m=ark_)) for k in range(6)]
    with gruppe("bryter"): s.boks((.12, .025, .17), (-1.66, -.012, 1.34), bakelitt, .008); D3(kant_(s.dreid([(0, 0), (.030, 0), (.026, .03), (0, .03)], messing, 24, (-1.66, -.025, 1.34))), (90, 0, 0)); s.boks((.012, .04, .07), (-1.66, -.05, 1.34), svartjern, .003); s.ror([(-1.66, -.008, 1.42), (-1.66, -.008, TAK)], .008, svartjern)
    with gruppe("blankark"): plakat("blankark", .62, .46, -2.28, 1.62)
    with gruppe("kamera"): [s.ror([(-2.25, -.50, 1.02), (-2.25 + .26 * math.cos(a), -.50 + .24 * math.sin(a), 0)], .012, eik) for a in (.6, 2.7, 4.7)]; s.boks((.20, .16, .16), (-2.25, -.50, 1.10), mork, .008); [D3(kant_(s.dreid([(0, 0), (r, 0), (r, d), (0, d)], m, 32, (-2.25, -.58, 1.10))), (90, 0, 0)) for r, d, m in ((.050, .06, messing), (.036, .075, klartglass))]
    with gruppe("speil"): D3(s.boks((.34, .02, .34), (.95, -.10, .18), messing, .004), (-8, 0, 0)); D3(s.boks((.30, .022, .30), (.95, -.103, .18), s.stoff((.7, .75, .8), 1, .05), 0), (-8, 0, 0))
    with gruppe("trekasse"): s.boks((.46, .34, .28), (1.66, -.20, .14), furu, .005); [s.boks((.40, .008, .03), (1.66, -.374, .08 + .09 * k), mork, 0) for k in range(2)]

# ---------- Bak ----------
with vegg("bak"):
    bokhylle(-1.12, 8); modulskap(1.42)
    with gruppe("konstanter"): plakat("konstanter", .64, .50, .36, 1.66)
    with gruppe("skatoll"): skuffeseksjon(.38, .92, .80, 3, mork, d=.44)
    with gruppe("lommelykt"): D3(kant_(s.dreid([(0, 0), (.026, 0), (.026, .15), (.040, .19), (.040, .21), (0, .21)], messing, 32, (.18, -.24, .828))), (0, 90, 20))
    with gruppe("smaalapp1"): lapp("smaalapp1", .96, 1.30)
with vegg("bak"): kopp(.68, -.26, .802, hvit)
NAER.update(gitter=("foran", -1.74, 1.50, 2.66), teller=("foran", 2.24, 1.46, 2.02), foto=("hoyre", FX + .02, 1.40, 2.36), elektron=("hoyre", EX, 1.42, 2.04), spalter=("venstre", SX - .44, 1.555, 3.06), hylle=("bak", -1.12, 1.56, 1.45))
NATT = (.45, .58, 1); lysene(r=grunnlys(9, NATT) + [((FX * 0 + 2.6, .2, 1.9), (3.2, -.6, 1.2), 12, .3, (.55, .42, 1)), ((0, -1.3, 2.4), (0, -1.3, 0), 10, .8, (.45, .6, 1))], g=grunnlys(36, (1, .93, .82)) + [((x, y, 2.30), (x, y, 0), 55, .3, (1, .88, .68)) for x, y in ((-1.5, -.9), (1.5, -.9), (0, -2.7))])
EMI += [(lampepaere, .02, 1.5), (lilla_, 1.6, 1.0)]
ferdig("lysrommet")
