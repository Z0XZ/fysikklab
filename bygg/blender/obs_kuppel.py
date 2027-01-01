"""Kuppelen, rom 2 i «Det stengte observatoriet» (spill/det-stengte-observatoriet). Se obs_felles.py for hvordan det kjøres."""
import os
exec(open(os.path.dirname(os.path.abspath(__file__)) + "/obs_felles.py").read())
ROMBOKS[1] = (4.4, 4.2, 5.4); blaa_, kuppelhvit = tekstur(s.stoff((.1, .15, .25), 0, .7), 1.8, (.085, .125, .20), (.120, .170, .255), .08), tekstur(s.stoff((.4, .42, .45), 0, .8), 2, (.34, .36, .40), (.44, .46, .50), .06)
skall(planke((.13, .085, .05), (.20, .13, .075)), blaa_, lambda: plankegulv([planke(a, b) for a, b in (((.14, .085, .046), (.22, .14, .078)), ((.11, .068, .037), (.19, .12, .066)))], .24), None, 1.05, taket=False)
# ---------- Kuppelen: et flatt tak med et rundt hull, og halvkula over ----------
CX, CY, CR, CH = 0, -1.30, 2.90, 1.95; n_ = 96
def kant_ut(a):   # der strålen ut fra midten treffer kanten av taket
    c, q = math.cos(a), math.sin(a); k = min(3.6 / abs(c) if abs(c) > 1e-6 else 1e9, 3.2 / abs(q) if abs(q) > 1e-6 else 1e9); return (CX + c * k, CY + q * k, TAK)
A_ = np.linspace(0, math.tau, n_ + 1)[:-1]; P_ = [(CX + CR * math.cos(a), CY + CR * math.sin(a), TAK) for a in A_] + [kant_ut(a) for a in A_]; s.flate(P_, [(k, (k + 1) % n_, n_ + (k + 1) % n_, n_ + k) for k in range(n_)], kuppelhvit)
ring(s, CR, .05, mork, (CX, CY, TAK + .02), "z", 96)
def kule_(a, e): return (CX + CR * math.cos(e) * math.cos(a), CY + CR * math.cos(e) * math.sin(a), TAK + .04 + CH * math.sin(e))
E_ = np.linspace(0, pi / 2, 17); M_ = np.linspace(0, math.tau, 73); SPALTE = [k for k in range(72) if abs(M_[k] + math.tau / 144 - pi / 2) < rad(13)]
def skalldel(utvalg, m): [s.flate([kule_(a, e) for a, e in ((M_[k], E_[j]), (M_[k + 1], E_[j]), (M_[k + 1], E_[j + 1]), (M_[k], E_[j + 1]))], [(0, 1, 2, 3)], m) for k, j in utvalg]
skalldel([(k, j) for k in range(72) for j in range(16) if not (k in SPALTE and 1 <= j <= 13)], kuppelhvit); [s.ror([kule_(a, e) for e in np.linspace(.02, pi / 2, 14)], .022, mork) for a in np.arange(12) * pi / 6 + pi / 12]
with gruppe("kuppelluke"): skalldel([(k, j) for k in SPALTE for j in range(1, 14)], tekstur(s.stoff((.3, .32, .35), .2, .6), 2, (.24, .26, .30), (.32, .34, .38), .05))
with gruppe("kuppelluke_ut"):
    natt, stjerne_, maane_ = s.lys_stoff((.030, .055, .13), 1), s.lys_stoff((1, .97, .88), 2.2), s.lys_stoff((1, .97, .88), 1.3); s.flate([(-1.6, 2.4, 2.6), (1.6, 2.4, 2.6), (1.6, -1.6, 5.3), (-1.6, -1.6, 5.3)], [(0, 1, 2, 3)], natt)
    for k in range(70): u, v = g.random() * 2.6 - 1.3, g.random(); s.kule(.006 + .010 * g.random() ** 3, (u, 2.35 - 3.9 * v, 2.62 + 2.64 * v - .05), stjerne_, 6)
    s.kule(.11, (.28, .9, 3.55), maane_, 24)
NED["kuppelluke_ut"] = "kuppelluke"; UTE.append("kuppelluke_ut"); VEGGEN.update(kuppelluke="foran", kuppelluke_ut="foran")
doerer(mork, svartjern, mork, kuppelhvit)
[taklampe(i + 1, x, y, 2.30, rod) for i, (x, y) in enumerate(((-2.6, .9), (2.6, -3.5)))]; GULV.update(taklampe1="foran", taklampe2="bak")

# ---------- Teleskopet midt i rommet ----------
with gruppe("teleskop"):
    kant_(s.dreid([(0, 0), (.34, 0), (.34, .06), (.20, .10), (.15, .95), (.19, 1.02), (0, 1.02)], svartjern, 56, (0, -.35, 0))); o = s.boks((.16, .34, .30), (0, -.35, 1.16), messing, .02)
    a = rad(52); R_ = lambda d, h=0: (0, -.35 + d * math.cos(a) - h * math.sin(a), 1.42 + d * math.sin(a) + h * math.cos(a)); s.ror([R_(-.75), R_(1.0)], .150, kremmal); [s.ror([R_(d), R_(d + .05)], .165, messing) for d in (-.78, -.20, .30, .98)]; s.ror([R_(-.78), R_(-.98)], .050, messing); s.ror([R_(-.98), R_(-1.06)], .035, svart); s.ror([R_(-.55, .22), R_(.10, .22)], .030, messing); [s.ror([R_(d, .14), R_(d, .22)], .010, messing) for d in (-.45, .0)]
    D3(kant_(s.dreid([(0, -.03), (.26, -.03), (.26, .03), (0, .03)], messing, 64, (.14, -.35, 1.30))), (0, 90, 0)); [s.ror([(.17, -.35 + .25 * math.cos(q), 1.30 + .25 * math.sin(q)), (.17, -.35 + .28 * math.cos(q), 1.30 + .28 * math.sin(q))], .006, messing) for q in np.arange(24) * pi / 12]
GULV["teleskop"] = "foran"
with gruppe("stige"): [s.ror([(.55 + w * .20, -.95, .02), (.55 + w * .18, -.55, .78)], .016, furu) for w in (-1, 1)]; [s.boks((.42, .16, .025), (.55, -.95 + .4 * u, .76 * u), furu, .004) for u in (.33, .66, 1.0)]; [s.ror([(.55 + w * .20, -.20, .02), (.55 + w * .18, -.50, .78)], .014, furu) for w in (-1, 1)]
GULV["stige"] = "foran"

# ---------- Foran: planetmaskinen og Newtons kanon ----------
PX, PZ = -2.0, 1.50
with vegg("foran"):
    with gruppe("maskinskive"):
        D3(kant_(s.dreid([(0, 0), (.78, 0), (.78, .05), (.74, .06), (.74, .035), (0, .035)], mork, 96, (PX, -.005, PZ))), (90, 0, 0)); rund("himmel", .735, PX, -.0415, PZ, hvitark, 96)
    with gruppe("maskin"): D3(kant_(s.dreid([(0, 0), (.055, 0), (.055, .03), (0, .05)], messing, 40, (PX, -.045, PZ))), (90, 0, 0))
    with gruppe("maskinskilt"): plakat("maskinskilt", .62, .26, PX, .52)
    with gruppe("kanonskjerm"): s.boks((1.50, .03, 1.10), (2.05, -.016, 1.66), svartjern, 0); ramme(2.05, 1.66, 1.46, 1.06, messing, .06, .05); flat("kanonskjerm", 1.46, 1.06, 2.05, -.033, 1.66)
    with gruppe("kanonskilt"): plakat("kanonskilt", .84, .30, 2.05, .80)



# ---------- Til høyre: platene av månen, og sonden ----------
with vegg("hoyre"):
    with gruppe("lysbord"): s.boks((1.86, .09, 1.16), (-1.25, -.045, 1.52), mork, .01); flat("maanekurve", 1.74, 1.04, -1.25, -.0915, 1.52)
    with gruppe("platehylle"): s.boks((1.30, .20, .03), (-1.25, -.11, .82), mork, .005); [s.boks((.012, .16, .17), (-1.80 + .05 * k, -.11, .92), (graa, svart, blaa_)[k % 3], .001) for k in range(21)]
    with gruppe("sondeskjerm"): s.boks((1.16, .09, 1.36), (1.25, -.045, 1.50), svartjern, .012); flat("sondeskjerm", 1.06, 1.26, 1.25, -.0915, 1.50)
    with gruppe("sondebord"): benk(1.25, 1.20, .40, .70, None, mork)
    with gruppe("rakett"): kant_(s.dreid([(0, .03), (.030, .03), (.036, .10), (.036, .24), (.020, .32), (0, .36)], hvit, 32, (1.66, -.22, .70))); [D3(s.boks((.05, .006, .07), (1.66 + .045 * math.cos(q), -.22 + .045 * math.sin(q), .755), rod, 0), (0, 0, math.degrees(q))) for q in np.arange(4) * pi / 2 + .5]
    with gruppe("sondelogg"): s.boks((.24, .18, .03), (1.05, -.22, .715), BOKFARGER[2], .004); s.boks((.22, .17, .012), (1.07, -.22, .736), papir, .002)



# ---------- Til venstre: brevet, skriveren med loggen fra Ravn, og stjernekartet ----------
with vegg("venstre"):
    lesebord(-1.62, -.42)
    with gruppe("konsoll"):
        s.boks((1.50, .46, .80), (.10, -.24, .40), petrol, .01); D3(s.boks((1.50, .42, .04), (.10, -.25, .86), svartjern, .006), (-14, 0, 0)); s.boks((1.50, .12, 1.0), (.10, -.06, 1.40), petrol, .01); flat("ravnlogg", 1.34, .80, .10, -.1215, 1.44)
        for k in range(8): D3(kant_(s.dreid([(0, 0), (.022, 0), (.020, .02), (0, .02)], (rod, gul, hvit, bakelitt)[k % 4], 24, (-.45 + .16 * k, -.33, .865))), (-14, 0, 0))
    with gruppe("varsellys"): s.boks((.10, .05, .10), (.10, -.10, 1.97), svartjern, .01); s.kule(.040, (.10, -.14, 1.97), roedlys, 24)
    with gruppe("stjernekart"): plakat("stjernekart", 1.16, 1.16, 2.05, 1.58)
    with gruppe("fotkurv"): s.boks((.50, .36, .30), (2.05, -.20, .15), eik, .006); [s.ror([(1.90 + .07 * k, -.24 + .03 * (k % 3), .12), (1.88 + .085 * k, -.20, .62 + .05 * (k % 2))], .024, papir) for k in range(5)]
    with gruppe("smaalapp1"): lapp("smaalapp1", 1.10, 1.25)

# ---------- Bak ----------
with vegg("bak"):
    bokhylle(-1.12, 7); modulskap(1.42)
    with gruppe("klodetabell"): plakat("klodetabell", .78, .62, .36, 1.62)
    with gruppe("skatoll"): skuffeseksjon(.38, .92, .80, 2, mork, d=.44)
    with gruppe("termos"): kant_(s.dreid([(0, 0), (.045, 0), (.045, .22), (.032, .25), (.032, .29), (0, .29)], petrol, 32, (.72, -.24, .802)))

with vegg("bak"): globus(.10, -.26, .80, .14)

NAER.update(maskin=("foran", -1.70, 1.34, 3.55), kanon=("foran", 1.95, 1.42, 2.90), plater=("hoyre", -1.25, 1.52, 2.06), sonde=("hoyre", 1.25, 1.49, 2.55), ravn=("venstre", .10, 1.42, 1.70), hylle=("bak", -1.12, 1.56, 1.45))
OYNE_ += [(0, -1.3, 2.9), (1.2, -2.2, 3.1), (-1.2, -.6, 3.1)]
ROED_, KALD = (1, .36, .22), (.62, .76, 1)
lysene(r=grunnlys(9, ROED_) + [((-2.6, .9, 2.2), (-2.6, .9, 0), 18, .3, (1, .30, .16)), ((2.6, -3.5, 2.2), (2.4, -3.4, 0), 18, .3, (1, .30, .16)), ((0, -1.3, 2.7), (0, -1.3, 5), 14, 1.2, (1, .34, .2)), *[(a, m, 5, .8, (.8, .85, 1)) for a, m in KRYSS]],
       g=grunnlys(20, (1, .86, .70)) + [((.1, .9, 4.4), (0, -2.0, 0), 190, .8, KALD), ((-2.6, .9, 2.2), (-2.2, .2, 0), 16, .3, (1, .72, .5)), ((2.6, -3.5, 2.2), (2.0, -2.6, 0), 16, .3, (1, .72, .5)), ((0, -1.3, 2.7), (0, -1.3, 5), 30, 1.2, (.6, .7, 1))])
EMI += [(lampepaere, .8, 1.3)]
ferdig("kuppelen")
