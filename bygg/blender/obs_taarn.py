"""Klokketårnet, rom 5 i «Det stengte observatoriet» (spill/det-stengte-observatoriet). Se obs_felles.py for hvordan det kjøres."""
import os
exec(open(os.path.dirname(os.path.abspath(__file__)) + "/obs_felles.py").read())
stein_ = murstein(s, .44, .16, (.190, .180, .165), (.280, .265, .240), (.120, .112, .100)); bjelke = planke((.12, .072, .036), (.19, .115, .060)); gulvplank = [planke(a, b) for a, b in (((.18, .11, .056), (.28, .175, .092)), ((.15, .092, .048), (.25, .155, .082)))]
skall(stein_, stein_, lambda: plankegulv(gulvplank, .24), bjelke, 1.00, bjelke); [s.boks((7.0, .16, .18), (0, y, TAK - .09), bjelke, .012) for y in (-3.3, -1.9, -.5, .9)]; [s.boks((.18, .18, TAK), (x, y, TAK / 2), bjelke, .012) for x in (-3.42, 3.42) for y in (1.62, -4.22)]; doerer(bjelke, svartjern, bjelke, stein_)
for i, (x, y) in enumerate(((-1.9, -.5), (1.9, -3.3)), 1): taklampe(i, x, y, 2.28, messing)
GULV.update(taklampe1="foran", taklampe2="bak")
def rundmaaler(navn, x, y, z, R): D3(kant_(s.dreid([(0, 0), (R + .03, 0), (R + .03, .05), (R, .06), (R, .035), (0, .035)], messing, 64, (x, y, z))), (90, 0, 0)); rund(navn, R - .002, x, y - .037, z, skive, 64)
def tannhjul(navn, x, z, r, n, y=-.16, m=messing, eiker=5, d=.05):   # et tannhjul på veggen, som nettleseren dreier om aksen sin
    with gruppe(navn):
        D3(kant_(s.dreid([(r * .80, -d / 2), (r, -d / 2), (r, d / 2), (r * .80, d / 2), (r * .80, -d / 2)], m, 72, (x, y, z))), (90, 0, 0)); [D3(s.boks((.030, d, .045), (x + (r + .016) * math.cos(a), y, z + (r + .016) * math.sin(a)), m, .002), (0, 90 - math.degrees(a), 0)) for a in np.arange(n) * math.tau / n]
        [s.ror([(x, y, z), (x + r * .84 * math.cos(a), y, z + r * .84 * math.sin(a))], .018, m) for a in np.arange(eiker) * math.tau / eiker]; D3(kant_(s.dreid([(0, -.05), (.05, -.05), (.05, .05), (0, .05)], svartjern, 32, (x, y, z))), (90, 0, 0))
    HENGSEL[navn] = paa_vegg("foran", x, y, z); LOSE.append(navn)

# ---------- Foran: urskiva sett innenfra, tannhjulene, lysklokka og klokka til Ravn ----------
UZ, UR = 1.66, .86
with vegg("foran"):
    with gruppe("urskive"): D3(kant_(s.dreid([(UR, 0), (UR + .09, 0), (UR + .09, .10), (UR + .03, .13), (UR, .10), (UR, 0)], svartjern, 128, (0, .0, UZ))), (90, 0, 0)); rund("urskive", UR + .002, 0, -.050, UZ, hvitark, 128); D3(kant_(s.dreid([(0, 0), (.06, 0), (.05, .07), (0, .07)], messing, 40, (0, -.03, UZ))), (90, 0, 0))
    with gruppe("klokkesokkel"): s.boks((1.96, .34, .50), (0, -.17, .25), bjelke, .012); [s.boks((.10, .10, .24), (w * .60, -.12, .61), svartjern, .006) for w in (-1, 1)]
    tannhjul("hjul1", 1.22, .96, .26, 22); tannhjul("hjul2", 1.24, 1.56, .25, 21, m=svartjern); tannhjul("hjul3", -1.20, .92, .22, 18, m=svartjern)
    with gruppe("klokkebrett"): plakat("klokkebrett", 1.10, 1.24, -2.42, 1.64)
    with gruppe("klokkebenk"): benk(-2.42, 1.30, .46, .80, None, svartjern)
    with gruppe("timeglass"): [kant_(s.dreid([(0, 0), (.07, 0), (.07, .015), (0, .015)], eik, 32, (-2.72, -.24, z))) for z in (.802, 1.0)]; s.dreid([(.055, .818), (.055, .86), (.008, .908), (.055, .956), (.055, 1.0)], glass, 32, (-2.72, -.24, 0)); s.dreid([(0, .818), (.05, .818), (.02, .850), (0, .858)], sand, 32, (-2.72, -.24, 0)); [s.ror([(-2.72 + .06 * math.cos(a), -.24 + .06 * math.sin(a), .81), (-2.72 + .06 * math.cos(a), -.24 + .06 * math.sin(a), 1.005)], .005, eik) for a in (.5, 2.6, 4.7)]
    with gruppe("lommeur"): kant_(s.dreid([(0, 0), (.045, 0), (.045, .014), (0, .016)], messing, 40, (-2.18, -.28, .802))); ring(s, .014, .003, messing, (-2.18, -.222, .808), "z", 20); s.dreid([(0, .0165), (.038, .0165)], skive, 32, (-2.18, -.28, .802))
    with gruppe("ravnbrett"): plakat("ravnbrett", 1.16, 1.24, 2.42, 1.64)
    with gruppe("ravnbenk"): benk(2.42, 1.30, .46, .80, None, svartjern)
    with gruppe("atomklokke"): s.boks((.44, .28, .22), (2.30, -.25, .915), petrol, .010); flat("atomklokke", .32, .10, 2.30, -.3915, .935); [D3(kant_(s.dreid([(0, 0), (.016, 0), (.014, .02), (0, .02)], bakelitt, 20, (2.20 + .10 * k, -.39, .845))), (90, 0, 0)) for k in range(3)]; s.boks((.16, .22, .30), (2.74, -.24, .95), svartjern, .008); s.ror([(2.52, -.26, .86), (2.66, -.26, .86)], .010, rod)

# ---------- Til høyre: senderen, telefonen og morsetavla ----------
SX, SZ = -.55, 1.50
with vegg("hoyre"):
    with gruppe("senderbenk"): benk(SX, 2.30, .62, .80, None, svartjern)
    with gruppe("sender"):
        s.boks((1.96, .30, 1.06), (SX, -.15, 1.40), petrol, .014); s.boks((1.80, .012, .32), (SX, -.303, 1.72), svartjern, .004); [flat(f"slott{k}", .31, .25, SX - .70 + .35 * k, -.3115, 1.72) for k in range(5)]; flat("senderskjerm", 1.28, .44, SX - .26, -.3015, 1.25); s.boks((1.34, .010, .50), (SX - .26, -.296, 1.25), svartjern, .004)
        D3(kant_(s.dreid([(.075, 0), (.095, 0), (.095, .03), (.075, .03), (.075, 0)], messing, 48, (SX + .68, -.30, 1.34))), (90, 0, 0)); rund("senderlampe", .076, SX + .68, -.3105, 1.34, hvitark, 48); [D3(kant_(s.dreid([(0, 0), (.022, 0), (.019, .024), (0, .024)], bakelitt, 24, (SX + .58 + .10 * k, -.30, 1.10))), (90, 0, 0)) for k in range(3)]
    with gruppe("nokkel"): s.boks((.20, .12, .02), (SX + .62, -.48, .812), mork, .004); s.ror([(SX + .55, -.48, .845), (SX + .71, -.48, .850)], .007, messing); kant_(s.dreid([(0, 0), (.022, 0), (.018, .018), (0, .018)], bakelitt, 24, (SX + .55, -.48, .852))); s.boks((.012, .05, .03), (SX + .64, -.48, .832), messing, .002)
    with gruppe("strimmel"): D3(kant_(s.dreid([(0, -.02), (.06, -.02), (.06, .02), (0, .02)], papir, 40, (SX - .88, -.46, .865))), (90, 0, 0)); s.boks((1.20, .002, .045), (SX - .24, -.46, .806), papir, 0)
    with gruppe("morsetavle"): plakat("morsetavle", 1.02, 1.00, 1.42, 1.62)
    with gruppe("telefonbord"): benk(1.55, .74, .42, .74, None, bjelke)
    with gruppe("telefon"):
        D3(s.boks((.24, .20, .09), (1.55, -.24, .785), bakelitt, .025), (0, 0, 0)); s.boks((.15, .11, .05), (1.55, -.22, .850), bakelitt, .015); D3(kant_(s.dreid([(0, 0), (.055, 0), (.050, .012), (0, .012)], hvit, 32, (1.55, -.335, .800))), (70, 0, 0)); [s.boks((.02, .05, .03), (1.55 + w * .065, -.22, .885), bakelitt, .004) for w in (-1, 1)]; s.ror(boyd([(1.55 - .13, -.22, .900), (1.55 - .07, -.22, .925), (1.55 + .07, -.22, .925), (1.55 + .13, -.22, .900)], .03), .018, bakelitt); [D3(kant_(s.dreid([(0, 0), (.036, 0), (.026, .035), (0, .035)], bakelitt, 24, (1.55 + w * .135, -.22, .872))), (0, 0, 0)) for w in (-1, 1)]

# ---------- Til venstre: brevet, toget og påstandene ----------
TX, PX = -.42, 1.56
with vegg("venstre"):
    lesebord(-1.55, -.42)
    with gruppe("togbenk"): benk(TX, 1.50, .46, .84, None, svartjern)
    with gruppe("togskilt"): plakat("togskilt", 1.10, .62, TX, 1.72)
    with gruppe("tog"):
        [s.boks((1.40, .010, .012), (TX, -.24 + w * .032, .852), staal, .002) for w in (-1, 1)]; [s.boks((.03, .13, .008), (TX - .66 + .12 * k, -.24, .846), mork, 0) for k in range(12)]
        D3(kant_(s.dreid([(0, 0), (.045, 0), (.045, .20), (.035, .215), (0, .215)], svartjern, 32, (TX - .30, -.24, .925))), (0, 90, 0)); s.boks((.11, .11, .12), (TX - .35, -.24, .945), rod, .005); s.boks((.13, .12, .012), (TX - .35, -.24, 1.010), svartjern, .002); kant_(s.dreid([(0, 0), (.014, 0), (.020, .05), (0, .05)], svartjern, 20, (TX - .14, -.24, .965)))
        [(s.boks((.24, .10, .09), (TX - .58 + .0 + w, -.24, .930), m, .006), [s.boks((.045, .003, .035), (TX - .58 + w - .08 + .055 * k, -.2915, .945), papir, 0) for k in range(4)]) for w, m in ((.0, BOKFARGER[1]),)]; [D3(kant_(s.dreid([(0, -.005), (.022, -.005), (.022, .005), (0, .005)], svart, 20, (TX + x, -.24 + w * .045, .880))), (90, 0, 0)) for x in (-.66, -.50, -.38, -.30, -.22, -.13) for w in (-1, 1)]
    with gruppe("paastandstavle"): s.boks((2.06, .035, 1.34), (PX, -.018, 1.56), bjelke, .010); flat("paastandstittel", 1.94, .14, PX, -.0375, 2.13, m=ark_); [flat(f"pst{k}", 1.58, .195, PX - .18, -.0375, 1.94 - .215 * k, m=ark_) for k in range(5)]
    with gruppe("paastandsvar"): [(s.boks((.345, .012, .200), (PX + .795, -.040, 1.94 - .215 * k), svartjern, .003), flat(f"psv{k}", .33, .185, PX + .795, -.048, 1.94 - .215 * k, m=ark_)) for k in range(5)]
    with gruppe("tau"): [s.ror([(2.72 + .03 * w, -.16, .02), (2.72 + .03 * w, -.16, .86)], .012, kremmal) for w in (-1, 1)]; ring(s, .10, .016, kremmal, (2.72, -.20, .10), "z", 40)
    with gruppe("klokke"): kant_(s.dreid([(0, .44), (.05, .43), (.09, .36), (.11, .20), (.15, .06), (.19, 0), (.17, 0), (.13, .06), (.09, .20), (.07, .34), (0, .40)], messing, 56, (1.20, -.30, 0)))

# ---------- Bak: myonene, bokhylla og dørene ----------
MX = .62
with vegg("bak"):
    bokhylle(-1.12, 8)
    with gruppe("myonbrett"): plakat("myonbrett", 1.44, 1.16, MX + .16, 1.60)
    with gruppe("myonteller"): benk(MX + .16, 1.30, .44, .78, None, svartjern); s.boks((.52, .30, .16), (MX - .10, -.24, .862), graa, .008); flat("myonteller", .36, .09, MX - .10, -.3915, .870); [s.boks((.36, .26, .03), (MX + .52, -.24, .80 + .06 * k), svart, .003) for k in range(3)]
    with gruppe("smaalapp1"): lapp("smaalapp1", 1.66, 1.30)
NAER.update(klokka=("foran", -2.14, 1.62, 2.28), ravnur=("foran", 2.14, 1.62, 2.28), signal=("hoyre", SX, 1.40, 2.24), tog=("venstre", TX, 1.44, 2.20), paastander=("venstre", PX, 1.53, 2.62), myon=("bak", MX + .16, 1.58, 2.20), hylle=("bak", -1.12, 1.56, 1.45)); NAERSKJUL.update(tog=["tog", "lesebord", "brev", "paastandstavle", "paastandsvar"], klokka=["hjul3", "urskive"], ravnur=["hjul1", "hjul2", "urskive"])
NATT, SOL = (.42, .55, 1), (1, .66, .36)
lysene(r=grunnlys(13, (.78, .80, 1)) + [((0, 1.2, 1.66), (0, -2, .9), 34, 1.5, NATT), ((-1.9, -.5, 2.22), (-1.9, -.5, 0), 46, .3, (1, .74, .44)), ((1.9, -3.3, 2.22), (1.9, -3.3, 0), 46, .3, (1, .74, .44))], g=grunnlys(34, (1, .90, .78)) + [((0, 1.2, 1.66), (0, -2.6, .2), 85, 1.5, SOL), ((-1.9, -.5, 2.22), (-1.9, -.5, 0), 20, .3, (1, .74, .44)), ((1.9, -3.3, 2.22), (1.9, -3.3, 0), 20, .3, (1, .74, .44))])
EMI += [(lampepaere, 1.4, .8)]
ferdig("klokketaarnet")
