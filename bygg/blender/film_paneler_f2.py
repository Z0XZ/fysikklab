"""Figurene, navnelappene og de engelske tekstene til «samtidig» og «spalte» (manus_f2.py). Hentes inn av film_paneler.py."""
import film_tegn as T
from film_tegn import *
from film_paneler_f1 import tittel, rader, huskeliste, linjer, des, Lapp, BL, OR, GR
from film_plan import plan
P = {f: {q["navn"]: q for q in plan(f)} for f in ("samtidig", "spalte")}
OL, GL, PF, TF = (255, 150, 84), (110, 226, 140), (166, 156, 255), (255, 122, 140)      # lyset forfra, lyset bakfra, P og T
g_ = lambda q: (lambda a, d=.8: mellom(q["i"], a, a + d))
# ---------- Samtidighet ----------
def tabell(d, hoder, rader_, x, y0=54, dy=62, u=lambda k, n: 1, str_=33):
    [venstre(d, a, y0, h, 25, DEMPET, " Bold", anker="mm") for a, h in zip(x, hoder)]
    for k, (f, *r) in enumerate(rader_): [venstre(d, a, y0 + 64 + dy * k, des(v), str_, f if n == 0 else BLEKK, " Bold" if n else "", u=u(k, n), anker="mm") for n, (a, v) in enumerate(zip(x, r))]
def s_regel(d, q): g = g_(q); skriv(d, 480, 126, [("c", F1), des(" = 3,00 · 10"), "^8", " m/s"], str_=60, stil=" Bold", anker="m", u=g(2.6)); linje(d, 206, PF, "P måler c, og står på perrongen", x=200, pil=False, u=g(4.0)); linje(d, 254, TF, "T måler c, og sitter i toget", x=200, pil=False, u=g(5.0)); midt(d, 318, "Toget går med farten 0,60c." if not T.EN else "The train moves at 0.60c.", 25, u=g(5.8))
def s_perrong(d, q): g = g_(q); tabell(d, ("Lyset fra", "Avstand til P", "Tid"), ((OL, "lynet foran", "120 m", "0,40 µs"), (GL, "lynet bak", "120 m", "0,40 µs")), (210, 490, 760), u=lambda k, n: g(.6 if n == 0 else 8.2 + .6 * k if n == 1 else 9.6)); midt(d, 262, "For P: samtidig", 40, F1, " Bold", u=g(11.0)); midt(d, 322, "Alle mål og tider her gjelder i perrongens system.", 24, u=g(1.6))
def s_moter(d, q): g = g_(q); tabell(d, ("Lyset fra", "Når T, målt fra perrongen"), ((OL, "lynet foran", "0,25 µs"), (GL, "lynet bak", "1,00 µs")), (270, 640), u=lambda k, n: g(.6) if n == 0 else g((3.6, 12.0)[k]), str_=36); midt(d, 256, "T kjører mot det oransje lyset", 28, BLEKK, u=g(4.6)); midt(d, 296, "og fra det grønne.", 28, BLEKK, u=g(4.6))
def s_innvending(d, q): g = g_(q); tabell(d, ("Hvem måler?", "I ro", "Togets lengde"), ((PF, "P på perrongen", "perrongen", "240 m"), (TF, "T i toget", "toget", "300 m")), (220, 510, 770), dy=66, u=lambda k, n: g(.8 if k == 0 else 6.2)); midt(d, 278, "Også lengder avhenger av hvem som måler:", 26, u=g(7.8)); midt(d, 314, "Det som beveger seg, blir målt kortere.", 26, u=g(7.8))
def s_tog(d, q): g = g_(q); tabell(d, ("Lyset fra", "Når T", "Lynet slo ned"), ((OL, "lynet foran", "0,20 µs", "−0,30 µs"), (GL, "lynet bak", "0,80 µs", "+0,30 µs")), (200, 470, 750), u=lambda k, n: g(.6) if n == 0 else g((5.6, 11.0)[k]) if n == 1 else g((8.8, 11.6)[k])); midt(d, 262, "Begge går 150 m, og bruker 0,50 µs." if not T.EN else "Both travel 150 m, which takes 0.50 µs.", 30, BLEKK, u=g(7.4)); midt(d, 316, "Alle tider her er målt i togets system.", 24, u=g(1.6))
def s_tall(d, q):
    g = g_(q); X = lambda v: 480 + 620 * v; u = g(4.4); d.line(s(X(-.55), 92, X(.55), 92), fill=ton(DEMPET, u), width=3 * SS); [d.line(s(X(v), 84, X(v), 100), fill=ton(DEMPET, u), width=2 * SS) for v in (-.45, -.3, -.15, 0, .15, .3, .45)]; midt(d, 126, "0", 22, x=X(0), u=u); venstre(d, X(.55) + 16, 92, "tid for T" if not T.EN else "time for T", 23, DEMPET, u=u)
    for v, f, t, a in ((-.3, OL, "−0,30 µs", 6.4), (.3, GL, "+0,30 µs", 9.4)): w = g(a, .3); w > .01 and prikk(d, X(v), 92, 13 * w, f); midt(d, 48, des(t), 28, f, " Bold", X(v), w)
    w = g(9.8); skriv(d, 244, 236, [("Δt", F1), "  ="], str_=48, stil=" Bold", anker="m", u=w); brok(d, 370, 218, ["vL", "_0"], ["c", "^2"], 42, u=w); skriv(d, 440, 236, [des("=  0,60 µs")], str_=48, stil=" Bold", u=g(10.6)); skriv(d, 480, 334, [des("v = 0,60c"), "   " + des("og") + "   " if not T.EN else "   and   ", "L", "_0", " = 300 m"], DEMPET, 25, anker="m", u=w)
def s_rett(d, q): g = g_(q); venstre(d, 130, 84, "Perrongens system", 30, PF, " Bold", g(.6)); venstre(d, 520, 84, "samtidig", 34, stil=" Bold", u=g(3.6)); venstre(d, 130, 150, "Togets system", 30, TF, " Bold", g(.6)); venstre(d, 520, 150, "foran først", 34, stil=" Bold", u=g(6.6)); midt(d, 240, "Begge beskrivelsene er riktige.", 34, F1, " Bold", u=g(7.8)); midt(d, 304, "Det finnes ingen felles klokke for alle.", 27, u=g(8.8))
def s_enige(d, q):
    g = g_(q); venstre(d, 90, 56, "Alle er enige om", 28, F2, " Bold", g(.8)); venstre(d, 540, 56, "Uenige om", 28, F1, " Bold", g(7.6))
    for k, (t, a) in enumerate((("P ser begge samtidig", 3.4), ("T ser det oransje først", 5.0))): hake(d, 92, 122 + 62 * k, F2, g(a)); venstre(d, 138, 120 + 62 * k, t, 29, u=g(a))
    for k, t in enumerate(("hva som skjer samtidig", "hvor langt toget er", "hvor lang tid det tar")): venstre(d, 540, 120 + 62 * k, t, 29, u=g(7.8 + .5 * k))
def s_aarsak(d, q): g = g_(q); rader(d, (("Avstand mellom lynene", "300 m"), ("Så langt rakk lyset", "180 m")), x=500, y0=84, dy=66, str_=34, i=q["i"], tid=(6.6, 8.0)); midt(d, 226, "Ingenting går fortere enn lyset.", 28, BLEKK, u=g(8.3)); midt(d, 270, "Da kan ikke det ene lynet ha utløst det andre.", 28, BLEKK, u=g(8.3))
def s_hverdag(d, q):
    g = g_(q); [venstre(d, x, 54, t, 25, DEMPET, " Bold", anker="mm") for x, t in ((280, "Farten til toget"), (670, "Forskjell i tid"))]; venstre(d, 280, 122, "180 km/t" if not T.EN else "180 km/h", 36, u=g(3.0), anker="mm"); skriv(d, 670, 134, [des("1,7 · 10"), "^−13", " s"], F1, 36, " Bold", "m", g(4.4)); venstre(d, 280, 192, des("0,60c"), 36, u=g(8.6), anker="mm"); skriv(d, 670, 204, [des("6,0 · 10"), "^−7", " s"], F1, 36, " Bold", "m", g(8.6)); midt(d, 282, "Begge togene er 300 m lange.", 26, u=g(5.4))
SAMT = dict(apning=tittel("Slo de ned", "samtidig?", 4.6), regel=s_regel, perrong=s_perrong, moter=s_moter, innvending=s_innvending, tog=s_tog, tall=s_tall, rett=s_rett, enige=s_enige, aarsak=s_aarsak, hverdag=s_hverdag, husk=huskeliste(("Lysfarten er lik for alle.", .6), ("Samtidighet avhenger av hvem som måler.", 3.0), ("Det som skjer på ett sted, er alle enige om.", 5.0)))
# ---------- Dobbeltspalten ----------
import numpy as np, spalte_fysikk as F
from bisect import bisect_right
EB, KO, BO = (110, 190, 255), (255, 150, 84), (60, 214, 176)
def kurve(d, I, y0, h, f, u=1.0, x0=140, x1=820, fram=1.0):
    """Fordelingen langs skjermen, tegnet som en fylt kurve med grunnlinje i y0."""
    if u < .01: return
    n = max(2, int(len(I) * klem(fram))); p = [(x0 + (x1 - x0) * k / (len(I) - 1), y0 - h * float(I[k])) for k in range(0, n, 3)]; d.polygon([c for q in p + [(p[-1][0], y0), (x0, y0)] for c in s(*q)], fill=ton(blande(FLATE, f, .32), u)); d.line([c for q in p for c in s(*q)], fill=ton(f, u), width=3 * SS, joint="curve"); d.line(s(x0, y0, x1, y0), fill=ton(DEMPET, .7 * u), width=2 * SS)
KULER = sum(1 / (1 + np.exp((np.abs(F.Y - c) - .47) * 14)) for c in (-1.9, 1.9))
def e_kuler(d, q): g = g_(q); midt(d, 48, "Hvor kulene treffer", 28); kurve(d, KULER, 232, 140, KO, g(2.6)); midt(d, 272, "bak den ene spalten", 26, x=480 - 154, u=g(4.6)); midt(d, 272, "bak den andre", 26, x=480 + 154, u=g(4.6)); midt(d, 326, "Midt mellom spaltene treffer ingen.", 25, u=g(6.2))
def sinus(d, x0, b, y, a, fase, f, u): u > .01 and d.line([c for k in range(61) for c in s(x0 + b * k / 60, y - a * math.sin(4 * math.pi * k / 60 + fase))], fill=ton(f, u), width=4 * SS, joint="curve")
def e_bolger(d, q):
    g = g_(q)
    for y, fa, a, t0, t in ((82, 0, 40, 3.2, "sterkere"), (222, math.pi, 0, 6.4, "slukkes ut")): u = g(t0); sinus(d, 70, 190, y, 22, 0, BL, u); midt(d, y, "+", 36, BLEKK, x=292, u=u); sinus(d, 324, 190, y, 22, fa, F1, u); midt(d, y, "=", 36, BLEKK, x=546, u=u); w = g(t0 + .8); sinus(d, 578, 190, y, a, 0, F2, w); venstre(d, 792, y, t, 27, F2, " Bold", w)
    midt(d, 150, "Topp møter topp", 25, u=g(3.2)); midt(d, 284, "Topp møter bunn", 25, u=g(6.4)); midt(d, 332, "På skjermen blir det striper.", 26, BLEKK, u=g(7.6))
def e_ett(d, q): g = g_(q); midt(d, 66, "Antall treff på skjermen"); midt(d, 142, "1" if q["i"] > 2.9 else "0", 78, EB, " Bold"); midt(d, 236, "Vi ser hvor elektronet traff,", 28, BLEKK, u=g(4.6)); midt(d, 276, "men ikke veien dit.", 28, BLEKK, u=g(4.6))
Y_, T_ = F.trekk(F.moenster(), F.N), F.tidspunkt(F.N, F.MANGE); T_[0] = -5
def e_mange(d, q):
    n = bisect_right(T_, q["i"]); venstre(d, 140, 48, "Antall treff", 28, DEMPET); venstre(d, 820, 48, tall(n), 48, EB, " Bold", anker="rm"); K = 56; h, _ = np.histogram(Y_[:n], K, (-F.YS, F.YS)); m = max(4, h.max()); b = 680 / K
    for k, v in enumerate(h): v and d.rectangle(s(140 + b * k + 1, 268 - 180 * v / m, 140 + b * (k + 1) - 1, 268), fill=EB)
    d.line(s(140, 268, 820, 268), fill=DEMPET, width=2 * SS); midt(d, 306, "Hvor på skjermen elektronene treffer", 25)
def e_alene(d, q): g = g_(q); rader(d, (("Fra spaltene til skjermen", des("0,17 µs")), ("Til neste elektron kommer", des("0,1 s"))), x=540, y0=72, dy=64, str_=32, i=q["i"], tid=(1.6, 3.2)); midt(d, 212, "Apparatet er tomt nesten hele tiden.", 30, F1, " Bold", u=g(4.8)); midt(d, 286, "Eksempel: 100 V, 1,0 m fra spaltene til skjermen" if not T.EN else "Example: 100 V, 1.0 m from the slits to the screen", 24, u=g(1.6)); midt(d, 320, "og 10 elektroner per sekund.", 24, u=g(1.6))
def e_sjanse(d, q): i = q["i"]; g = g_(q); midt(d, 44, "Hvor sannsynlig det er å treffe", 28, u=g(4.6)); kurve(d, F.moenster(), 246, 168, BO, g(4.6, .3), fram=(i - 4.6) / 2.2); midt(d, 284, "sted på skjermen", 24, u=g(5.4)); midt(d, 328, "Bølgelengden er tegnet mye større enn den er.", 24, u=g(1.0))
def e_maal(d, q): g = g_(q); venstre(d, 60, 78, "Uten måling:", 27, EB, " Bold", g(.6)); venstre(d, 60, 112, "striper", 27, u=g(.6)); kurve(d, F.moenster(), 126, 100, EB, g(.6), 320, 880); venstre(d, 60, 192, "Med måling:", 27, F1, " Bold", g(6.4)); venstre(d, 60, 226, "ett bredt felt,", 27, u=g(6.4)); venstre(d, 60, 260, "tettest på midten", 27, u=g(6.4)); kurve(d, 2 * F.bredt(), 268, 106, F1, g(6.4), 320, 880); midt(d, 322, "Hver spalte gir ett bredt felt. De to feltene ligger oppå hverandre.", 25, u=g(6.9))
def e_lengde(d, q):
    g = g_(q); skriv(d, 128, 92, [("λ", F1), "  ="], str_=50, stil=" Bold", anker="m", u=g(1.6)); brok(d, 232, 76, ["h"], ["p"], 46, u=g(1.6)); venstre(d, 330, 56, "h: Plancks konstant", 25, DEMPET, u=g(1.6)); venstre(d, 330, 96, "p: bevegelsesmengde", 25, DEMPET, u=g(1.6))
    tabell(d, ("Spenning", "Bølgelengde", "Mellom stripene"), ((EB, "100 V", "0,123 nm", "0,49 mm"), (F1, "400 V", "0,061 nm", "0,25 mm")), (200, 460, 740), y0=176, dy=54, u=lambda k, n: g((3.6, 6.8)[k]), str_=32)
def e_stor(d, q): g = g_(q); skriv(d, 236, 112, [("λ", F1), "  ="], str_=50, stil=" Bold", anker="m", u=g(1.4)); brok(d, 356, 94, ["h"], ["mv"], 46, u=g(1.4)); skriv(d, 430, 112, [des("=  1,3 · 10"), "^−31", " m"], str_=50, stil=" Bold", u=g(3.6)); midt(d, 214, des("0,") + "000 " * 10 + "13 m", 29, BLEKK, u=g(4.8)); midt(d, 296, "En klinkekule på 5 g med farten 1 m/s", 25, u=g(1.4))
SPALTE = dict(apning=tittel("Ett og ett elektron", "blir til striper", 5.6), kuler=e_kuler, bolger=e_bolger, ett=e_ett, mange=e_mange, alene=e_alene, sjanse=e_sjanse, maal=e_maal, spor=huskeliste(("Det er ingen i rommet som ser på.", .8), ("Molekylet viser hvilken vei elektronet gikk.", 5.6), ("Da blir det ingen striper.", 8.4)), lengde=e_lengde, stor=e_stor, husk=huskeliste(("Hvert elektron treffer i ett punkt.", .6), ("Bølgen gir sjansen for å treffe hvert sted.", 4.0), ("Et spor etter veien fjerner stripene.", 6.4)))
PANEL = dict(samtidig=SAMT, spalte=SPALTE)
KUTT = dict(samtidig=["regel", "perrong", "moter", "innvending", "tog", "tall", "rett", "enige", "aarsak", "hverdag", "husk"], spalte=["kuler", "bolger", "ett", "alene", "sjanse", "maal", "spor", "lengde", "stor", "husk"])
LAPP = {f: Lapp() for f in ("samtidig", "spalte")}
LAPP["samtidig"].update({"P": ("P", PF, 0), "P ": ("P", PF, 0), "T": ("T", TF, 0), "T ": ("T", TF, 0), "P måler c": ("P måler c", PF, 0), "T måler c": ("T måler c", TF, 0), "180 m": ("180 m", OL, 0), "120 m": ("120 m", OL, 0), "120 m ": ("120 m", GL, 0), "−0,3 µs": ("−0,3 µs", OL, 0), "+0,3 µs": ("+0,3 µs", GL, 0), "perrongens system": ("perrongens system", PF, 0), "togets system": ("togets system", TF, 0), "i ro": ("i ro", TF, 0), "i ro ": ("i ro", PF, 0)})
LAPP["spalte"].update({"her": ("her traff det", EB, 0), "tomt": ("ingen her nå", GR, 0), "sterk": ("sterk", EB, 0), "svak": ("slukket ut", GR, 0), "stor sjanse": ("stor sjanse", BO, 0), "nesten ingen": ("nesten ingen", GR, 0), "luftmolekyl": ("luftmolekyl", BL, 0), "dyttet": ("dyttet av elektronet", F1, 0)})
MERKE = dict(spalte=dict(apning=("Hurtigfilm", "", 5.0, 1), mange=("Hurtigfilm", "", 3.0, 1), maal=("Hurtigfilm", "", 6.6, 1), alene=("Ekstremt sakte film", "", 0, 1), sjanse=("Ekstremt sakte film", "", 0, 1), spor=("Ekstremt sakte film", "", 0, 1)), samtidig=dict(perrong=("Tiden er stanset", "pause", 6.3, 1), moter=("Ekstremt sakte film", "", 0, 1), tog=("Ekstremt sakte film", "", 0, 1), aarsak=("Tiden er stanset", "pause", 7.1, 1)))
OPPAA = {}; CRF = dict(samtidig=28, spalte=28); PLAKAT = dict(samtidig=P["samtidig"]["perrong"]["fra"] + 5.2, spalte=P["spalte"]["sjanse"]["fra"] + 9.0)
from film_engelsk_f1 import les
ENGELSK = les("""
Slo de ned|Did they strike
samtidig?|at the same time?
P måler c, og står på perrongen|P measures c, standing on the platform
T måler c, og sitter i toget|T measures c, sitting on the train
Lyset fra|Light from
lynet foran|the front strike
lynet bak|the rear strike
Avstand til P|Distance to P
Tid|Time
For P: samtidig|For P: simultaneous
Alle mål og tider her gjelder i perrongens system.|All lengths and times here are in the platform frame.
Når T, målt fra perrongen|Reaches T, measured from the platform
T kjører mot det oransje lyset|T moves towards the orange light
og fra det grønne.|and away from the green light.
Hvem måler?|Who measures?
I ro|At rest
Togets lengde|Length of the train
P på perrongen|P on the platform
T i toget|T on the train
perrongen|the platform
toget|the train
Også lengder avhenger av hvem som måler:|Lengths also depend on who is measuring:
Det som beveger seg, blir målt kortere.|Moving things are measured to be shorter.
Når T|Reaches T
Lynet slo ned|The strike happened
Alle tider her er målt i togets system.|All times here are measured in the train frame.
Perrongens system|Platform frame
Togets system|Train frame
perrongens system|platform frame
togets system|train frame
samtidig|simultaneous
foran først|front first
Begge beskrivelsene er riktige.|Both descriptions are correct.
Det finnes ingen felles klokke for alle.|There is no common clock for everyone.
Alle er enige om|Everyone agrees that
Uenige om|They disagree on
P ser begge samtidig|P sees both together
T ser det oransje først|T sees orange first
hva som skjer samtidig|what is simultaneous
hvor langt toget er|how long the train is
hvor lang tid det tar|how much time passes
Avstand mellom lynene|Distance between the strikes
Så langt rakk lyset|The light has come
Ingenting går fortere enn lyset.|Nothing is faster than light.
Da kan ikke det ene lynet ha utløst det andre.|So one strike cannot have caused the other.
Farten til toget|Speed of the train
Forskjell i tid|Difference in time
Begge togene er 300 m lange.|Both trains are 300 m long.
Lysfarten er lik for alle.|The speed of light is the same for all.
Samtidighet avhenger av hvem som måler.|Simultaneity depends on who measures.
Det som skjer på ett sted, er alle enige om.|What happens at one place, all agree on.
P måler c|P measures c
T måler c|T measures c
i ro|at rest
ikke framme|not there yet
120 m igjen|120 m to go
180 m|180 m
120 m|120 m
300 m|300 m
240 m|240 m
−0,3 µs|−0.3 µs
+0,3 µs|+0.3 µs
Ekstremt sakte film|Extreme slow motion
To lyn og et tog|Two strikes and a train
Lysfarten er lik for alle|The speed of light is the same for all
Sett fra perrongen|Seen from the platform
T ser det fremste først|T sees the front one first
Er det ikke bare lyset?|Is it not just the light?
Sett fra toget|Seen from the train
0,6 mikrosekunder|0.6 microseconds
Hvem har rett?|Who is right?
Det alle er enige om|What everyone agrees on
Årsaken kommer alltid først|The cause always comes first
Hvorfor merker vi det ikke?|Why do we not notice?
Ett og ett elektron|One electron at a time
blir til striper|turns into stripes
Hvor kulene treffer|Where the balls hit
bak den ene spalten|behind one slit
bak den andre|behind the other
Midt mellom spaltene treffer ingen.|None hit midway between the slits.
sterkere|stronger
slukkes ut|cancels out
Topp møter topp|Crest meets crest
Topp møter bunn|Crest meets trough
På skjermen blir det striper.|Stripes appear on the screen.
Antall treff på skjermen|Hits on the screen
Vi ser hvor elektronet traff,|We see where the electron hit,
men ikke veien dit.|but not the way it got there.
Antall treff|Number of hits
Hvor på skjermen elektronene treffer|Where on the screen the electrons hit
Fra spaltene til skjermen|From the slits to the screen
Til neste elektron kommer|Until the next electron
Apparatet er tomt nesten hele tiden.|The apparatus is empty almost all the time.
og 10 elektroner per sekund.|and 10 electrons per second.
Hvor sannsynlig det er å treffe|How likely a hit is
sted på skjermen|place on the screen
Bølgelengden er tegnet mye større enn den er.|The wavelength is drawn much larger than it is.
Uten måling:|Not measured:
striper|stripes
Med måling:|Measured:
ett bredt felt,|one broad band,
tettest på midten|densest at center
Hver spalte gir ett bredt felt. De to feltene ligger oppå hverandre.|Each slit gives one broad band. The two bands lie on top of each other.
Det er ingen i rommet som ser på.|Nobody in the room is watching.
Molekylet viser hvilken vei elektronet gikk.|The molecule shows which way the electron went.
Da blir det ingen striper.|Then there are no stripes.
h: Plancks konstant|h: Planck's constant
p: bevegelsesmengde|p: momentum
Spenning|Voltage
Bølgelengde|Wavelength
Mellom stripene|Between the stripes
En klinkekule på 5 g med farten 1 m/s|A 5 g marble moving at 1 m/s
Hvert elektron treffer i ett punkt.|Each electron hits a single point.
Bølgen gir sjansen for å treffe hvert sted.|The wave gives the chance of a hit at each place.
Et spor etter veien fjerner stripene.|A trace of the path removes the stripes.
her traff det|it hit here
ingen her nå|nobody here now
sterk|strong
slukket ut|cancelled out
stor sjanse|likely
nesten ingen|almost none
luftmolekyl|air molecule
dyttet av elektronet|pushed by the electron
Hurtigfilm|Fast forward
Kuler: to felt|Balls: two bands
Bølger: striper|Waves: stripes
Ett elektron, ett punkt|One electron, one point
Tusenvis av punkter|Thousands of points
Alltid alene|Always alone
En bølge av sannsynlighet|A wave of probability
Når vi måler veien|When we measure the path
Et spor er nok|A trace is enough
Bølgelengden|The wavelength
Hvorfor ikke klinkekuler?|Why not marbles?
""")
ENGELSK.update({k: k for k in ("0.40 µs", "0.25 µs", "1.00 µs", "0.20 µs", "0.80 µs", "−0.30 µs", "+0.30 µs", "The train moves at 0.60c.", "Both travel 150 m, which takes 0.50 µs.", "time for T", "180 km/h", "Example: 100 V, 1.0 m from the slits to the screen", "0.123 nm", "0.061 nm", "0.49 mm", "0.25 mm", "0.17 µs", "0.1 s", "1", "0", "+", "=", "100 V", "400 V", "0." + "000 " * 10 + "13 m")})
