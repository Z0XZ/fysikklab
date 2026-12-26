"""Figurene, navnelappene og de engelske tekstene til ekstrafilmene. Hentes inn av film_paneler.py."""
import film_tegn as T
from film_tegn import *
from film_paneler_f1 import tittel, rader, huskeliste, linjer, des, Lapp, BL, RO, GR, OR, BP, OP, RD, BB, FI
import halvering_data as H
from film_plan import plan
P = {f: {q["navn"]: q for q in plan(f)} for f in ("halvering", "vektlos", "foto")}
# ---------- Halveringstid ----------
def teller(n, tekst, hva="Kjerner igjen"):
    def p(d, q): v = n(q); midt(d, 66, hva); midt(d, 144, str(v), 74, F1, " Bold"); stolpe(d, 150, 206, 660, 26, max(.005, v / H.N0), F1); [midt(d, 268 + 40 * k, l, 27, u=mellom(q["i"], a, a + .8)) for k, (l, a) in enumerate(tekst(q))]
    return p
antall = lambda q: H.igjen(H.TAU, H.tid_brett(q["t"]))
def h_terning(d, q): v = H.terninger(q["i"]); midt(d, 66, "Terninger igjen"); midt(d, 144, str(v), 74, F1, " Bold"); stolpe(d, 150, 206, 660, 26, v / H.ANT, F1); midt(d, 268, "Sjansen for en sekser er 1/6 i hvert kast.", 28, BLEKK, u=mellom(q["i"], 3.4, 4.2)); midt(d, 310, "Terningen husker ikke de forrige kastene.", 27, u=mellom(q["i"], 7.4, 8.2))
def h_igjen(d, q):
    i = q["i"]; h = H.tid_brett(q["t"]); [venstre(d, x, 54, t, 25, DEMPET, " Bold", anker="mm") for x, t in ((230, "Halveringstider"), (510, "Igjen"), (760, "Forventet"))]
    for k, (n, f) in enumerate(((0, "400"), (1, "200"), (2, "100"), (3, "50"))): u = 1 if n < 2 else mellom(h, n - .02, n) if h < n else 1; [venstre(d, x, 112 + 56 * k, t, 34, F1 if x == 510 else BLEKK if x == 230 else DEMPET, " Bold" if x == 510 else "", u=u, anker="mm") for x, t in ((230, str(n)), (510, str(H.igjen(H.TAU, n))), (760, f))]
    midt(d, 332, "Tallene er trukket tilfeldig, så de treffer ikke helt.", 23)
def h_kurve(d, q): i = q["i"]; g = lambda a: mellom(i, a, a + .8); skriv(d, 480, 118, ["N  =  N", "_0", "  ·  "], str_=52, stil=" Bold", anker="m", u=0); skriv(d, 220, 132, ["N  =  N", "_0", " ·"], F1, 54, " Bold", u=g(3.2)); brok(d, 520, 114, ["1"], ["2"], 44, u=g(3.2)); u = g(3.2); u > .01 and [d.text(s(x, 114), t, font=font(96), fill=ton(BLEKK, u), anchor="mm") for x, t in ((482, "("), (558, ")"))]; skriv(d, 578, 76, ["t/T"], BLEKK, 32, " Bold", u=g(3.2)); midt(d, 222, "T er halveringstiden.", 28, u=g(3.8)); midt(d, 278, "Fra 400 til 200, eller fra 300 til 150:", 28, BLEKK, u=g(5.6)); midt(d, 316, "Det tar like lang tid.", 28, BLEKK, u=g(5.6))
def h_faa(d, q): h = H.tid_faa(q["i"]); v = H.igjen(H.FAA, h); fv = 8 * 2 ** -h; [(midt(d, 74, t, 27, x=x), midt(d, 148, w, 66, f, " Bold", x)) for x, t, w, f in ((270, "Igjen", str(v), F1), (690, "Forventet", tall(fv, 1), DEMPET))]; midt(d, 238, "Halveringstider: " + tall(h, 1) if not T.EN else "Half-lives: " + tall(h, 1), 28, BLEKK); midt(d, 300, "Vi kan ikke vite hvilken kjerne som er den neste.", 26, u=mellom(q["i"], 5.4, 6.2))
def h_ulike(d, q): i = q["i"]; [venstre(d, x, 54, t, 25, DEMPET, " Bold", anker="mm") for x, t in ((270, "Nuklide"), (640, "Halveringstid"))]; [(venstre(d, 270, y, a, 32, u=u, anker="mm"), venstre(d, 640, y, b, 34, F1, " Bold", u=u, anker="mm")) for y, a, b, t in ((122, "radon-222", "3,8 døgn", 2.0), (190, "karbon-14", "5700 år", 5.0), (258, "uran-238", "4,5 milliarder år", 8.2)) for u in [mellom(i, t, t + .8)]]; midt(d, 324, "Tida går ulikt fort for de tre glassene.", 24)
def h_klokke(d, q): h = 2 * klem((q["i"] - 3.4) / 6.2); v = round(100 * 2 ** -h); a = round(5700 * h / 100) * 100; [(midt(d, 62, t, 27, x=x), midt(d, 132, w, 52, f, " Bold", x)) for x, t, w, f in ((250, "Karbon-14 igjen", f"{v} %", F1), (700, "Tid siden treet døde", (f"{a:,}".replace(",", " ")) + (" years" if T.EN else " år"), BLEKK))]; stolpe(d, 150, 196, 660, 26, v / 100, F1); midt(d, 262, "2 · 5700 år = 11 400 år", 32, F2, " Bold", u=mellom(q["i"], 9.6, 10.4)); midt(d, 318, "Kulene er tegnet mye større enn atomer.", 23)
HALV = dict(apning=tittel("Hvordan blir tilfeldigheter", "forutsigbare?", 6.4), kjerne=lambda d, q: [skriv(d, 480, 124, ["^226", "Ra   →   ", "^222", "Rn  +  ", "^4", "He"], str_=50, stil=" Bold", anker="m", u=mellom(q["i"], 6.6, 7.4)), midt(d, 200, "Alfapartikkelen er en heliumkjerne.", 28, u=mellom(q["i"], 7.4, 8.2)), midt(d, 268, "Ingen kan forutsi øyeblikket.", 32, F1, " Bold", u=mellom(q["i"], 9.0, 9.8))], terning=h_terning,
 mange=teller(antall, lambda q: (("Etter én halveringstid venter vi omtrent 200.", 7.6),)), igjen=h_igjen, kurve=h_kurve, faa=h_faa, ulike=h_ulike, klokke=h_klokke, husk=huskeliste(("Hver kjerne: helt tilfeldig", .6), ("Mange kjerner: en jevn kurve", 3.2), ("Halvparten igjen hver gang", 5.6)))
# ---------- Vektløs i bane ----------
def v_tyngde(d, q): i = q["i"]; rader(d, (("På bakken", "g = 9,8 m/s²" if not T.EN else "g = 9.8 m/s²"), ("400 km oppe", "g = 8,7 m/s²" if not T.EN else "g = 8.7 m/s²")), x=420, y0=88, dy=66, str_=34, i=i, tid=(4.8, 6.0)); midt(d, 236, "89 %", 54, F1, " Bold", u=mellom(i, 7.0, 7.8)); midt(d, 304, "Høyden er tegnet i riktig målestokk.", 25, u=mellom(i, 2.6, 3.4))
def v_heis(d, q): i = q["i"]; f = mellom(i, 3.4, 4.0); midt(d, 66, "Kraften fra gulvet på personen"); midt(d, 140, "N = 0" if i >= 3.4 else "N = G", 66, F1 if i >= 3.4 else BLEKK, " Bold"); midt(d, 222, "Alle faller med a = g.", 30, BLEKK, u=mellom(i, 5.4, 6.2)); midt(d, 278, "Vi ser bort fra luftmotstand og friksjon.", 25, u=mellom(i, 6.4, 7.2)); midt(d, 316, "Ikke prøv dette! Ekte heiser har fangbremser.", 25, u=mellom(i, 8.6, 9.4))
def v_kanon(d, q):
    midt(d, 54, "Farten fra kanonen")
    for k, (v, a, f) in enumerate((("3,1 km/s", 2.2, (255, 190, 96)), ("4,9 km/s", 4.4, (255, 160, 80)), ("6,3 km/s", 6.6, (255, 128, 64)))): u = mellom(q["i"], a, a + .6); linje(d, 112 + 58 * k, f, "", x=250, pil=False, u=u); venstre(d, 400, 112 + 58 * k, des(v), 36, stil=" Bold", u=u)
    midt(d, 312, "Fjellet er tegnet over 80 ganger så høyt som Mount Everest.", 24)
def v_bane(d, q): i = q["i"]; linje(d, 84, F2, "7,5 km/s: Kula treffer ikke bakken" if not T.EN else "7.5 km/s: The ball misses the ground", u=mellom(i, .8, 1.6)); midt(d, 172, "Den er i fritt fall", 34, F1, " Bold", u=mellom(i, 4.6, 5.4)); midt(d, 220, "hele veien rundt jorda.", 34, F1, " Bold", u=mellom(i, 4.6, 5.4)); midt(d, 300, "Vi ser bort fra luftmotstand.", 25, u=mellom(i, 2.0, 2.8))
def v_kraft(d, q): i = q["i"]; a, b, c = (mellom(i, t, t + .8) for t in (.8, 2.4, 4.2)); brok(d, 230, 116, ["γMm"], ["r", "^2"], 46, u=a); skriv(d, 340, 134, ["="], str_=50, stil=" Bold", anker="m", u=b); brok(d, 440, 116, ["mv", "^2"], ["r"], 46, u=b); skriv(d, 560, 134, ["→"], DEMPET, 46, " Bold", "m", c); skriv(d, 610, 134, [("v", F1), " = "], str_=50, stil=" Bold", u=c); u = c; u > .01 and d.line(s(706, 124, 720, 118, 736, 170, 756, 62, 850, 62), fill=ton(BLEKK, u), width=4 * SS, joint="curve"); brok(d, 802, 116, ["γM"], ["r"], 42, u=c); midt(d, 240, "Tyngdekraften gir sentripetalakselerasjonen.", 28, u=b); midt(d, 296, "Massen til romstasjonen er strøket: Den spiller ingen rolle.", 25, u=c)
VEKT = dict(apning=tittel("Ingen tyngdekraft", "på romstasjonen?", 3.6), tyngde=v_tyngde, heis=v_heis, kanon=v_kanon, bane=v_bane, stasjon=lambda d, q: rader(d, (("Høyde", "400 km"), ("Fart", des("7,7 km/s")), ("Én runde", "92 minutter"), ("Runder per døgn", "nesten 16")), x=440, y0=72, dy=68, str_=34, i=q["i"], tid=(.8, 1.8, 5.0, 6.0)), sammen=linjer((OP, "a: samme akselerasjon for begge", 1.0, True), y0=110, note=("Tyngdekraften virker på begge, men ingenting presser dem sammen.", 5.6)),
 kraft=v_kraft, uten=linjer((OP, "Tyngdekraften skrus av", 3.0, False), (BP, "Farten fortsetter rett fram", 4.0, True), note=("Newtons 1. lov: Uten krefter er farten konstant.", 5.4)), husk=huskeliste(("Tyngdekraften virker fortsatt.", 1.0), ("Alt har samme akselerasjon.", 3.0), ("Ingenting presser mot gulvet.", 4.6)))
# ---------- Fotoelektrisk effekt ----------
def f_foton(d, q): i = q["i"]; skriv(d, 480, 112, [("E", F1), "  =  hf  =  ", "hc/λ"], str_=52, stil=" Bold", anker="m", u=mellom(i, 3.4, 4.2)); rader(d, (("Rødt, 650 nm", des("1,91 eV")), ("Blått, 450 nm", des("2,76 eV"))), x=440, y0=180, dy=54, str_=32, i=i, tid=(6.4, 7.6)); midt(d, 304, "Alle fotoner går med lysfarten.", 25, u=mellom(i, 8.6, 9.4))
def f_grop(d, q): i = q["i"]; midt(d, 60, "Løsrivingsenergien til cesium"); midt(d, 136, des("W = 2,1 eV"), 62, F1, " Bold", u=mellom(i, 5.6, 6.4)); skriv(d, 480, 232, [des("1 eV = 1,60 · 10"), "^−19", " J"], str_=30, anker="m", u=mellom(i, 6.8, 7.6)); midt(d, 286, "Høyden i gropa er energi, ikke avstand.", 26, u=mellom(i, 1.4, 2.2))
def regn(farge, ord_, e, svar, sf, a, b, slutt):
    def p(d, q): i = q["i"]; rader(d, ((ord_, des(e)), ("Løsrivingsenergi", des("2,1 eV"))), x=470, y0=70, dy=56, str_=33, i=i, tid=(a, a + .8)); midt(d, 210, des(svar), 44, sf, " Bold", u=mellom(i, b, b + .8)); [midt(d, 272 + 40 * k, l, 27, BLEKK, u=mellom(i, t, t + .8)) for k, (l, t) in enumerate(slutt)]
    return p
def f_flere(d, q): i = q["i"]; g = mellom(i, 2.4, 3.2); [(venstre(d, 330, y, n, 30, DEMPET, anker="rm"), stolpe(d, 360, y - 16, 420, 32, v, f)) for y, n, v, f in ((84, "Fotoner", .22 + .60 * g, BB), (148, "Elektroner", .22 + .60 * g, F2), (212, "Største fart", .5, F1))]; midt(d, 290, "Strømmen øker, men farten er den samme.", 28, BLEKK, u=mellom(i, 5.6, 6.4))
def f_frek(d, q): i = q["i"]; [venstre(d, x, 54, t, 25, DEMPET, " Bold", anker="mm") for x, t in ((190, "Lys"), (450, "Fotonenergi"), (740, "Største energi"))]; [(venstre(d, 190, y, n, 32, f, " Bold", u=u, anker="mm"), venstre(d, 450, y, des(e), 32, u=u, anker="mm"), venstre(d, 740, y, des(k), 34, F1, " Bold", u=u, anker="mm")) for y, n, e, k, f, t in ((122, "450 nm", "2,76 eV", "0,7 eV", BB, .6), (192, "300 nm", "4,13 eV", "2,0 eV", FI, 5.4)) for u in [mellom(i, t, t + .8)]]; midt(d, 272, "Tre ganger så mye energi gir 1,8 ganger så stor fart.", 26, u=mellom(i, 7.4, 8.2))
def f_graf(d, q): i = q["i"]; skriv(d, 480, 120, [("E", F1), "_k", "  =  hf  −  ", ("W", F2)], str_=60, stil=" Bold", anker="m", u=mellom(i, 1.0, 1.8)); skriv(d, 480, 210, [des("Stigningstallet er h = 6,63 · 10"), "^−34", " Js"], str_=30, anker="m", u=mellom(i, 6.6, 7.4)); midt(d, 262, "Linja starter der fotonene akkurat har nok energi.", 26, u=mellom(i, 3.0, 3.8))
FOTO = dict(apning=tittel("Hvorfor virker svakt blått lys", "når sterkt rødt ikke gjør det?", 6.0), bolge=lambda d, q: [midt(d, 66, "Elektroner som kommer løs"), midt(d, 148, "0", 80, F1, " Bold"), midt(d, 248, "Fire ganger så sterkt rødt lys: fortsatt ingen", 28, BLEKK, u=mellom(q["i"], 5.4, 6.2))][:0], foton=f_foton, grop=f_grop, rodt=regn(RD, "Rødt foton", "1,91 eV", "Mangler 0,19 eV", RD, 1.0, 3.2, (("Elektronet blir i metallet.", 4.4), ("Det rekker ikke å samle opp flere fotoner.", 8.4))), blaatt=regn(BB, "Blått foton", "2,76 eV", "Til overs: 0,66 eV", F2, 1.0, 3.4, (("Dette blir bevegelsesenergien til elektronet.", 6.0),)), flere=f_flere, frekvens=f_frek, graf=f_graf, husk=huskeliste(("Frekvensen: om de kommer løs", .6), ("Frekvensen: hvor fort de går", 3.0), ("Styrken: hvor mange det blir", 5.4)))
def f_bolge(d, q): i = q["i"]; g = mellom(i, 4.0, 5.0); venstre(d, 330, 90, "Styrken på lyset", 29, DEMPET, anker="rm"); stolpe(d, 360, 74, 420, 32, .28 + .60 * g, RD); venstre(d, 330, 170, "Løse elektroner", 29, DEMPET, anker="rm"); venstre(d, 360, 170, "0", 56, F1, " Bold"); midt(d, 270, "Flere røde fotoner hjelper ikke.", 28, BLEKK, u=mellom(i, 6.4, 7.2))
FOTO["bolge"] = f_bolge
PANEL = dict(halvering=HALV, vektlos=VEKT, foto=FOTO)
KUTT = dict(halvering=["kjerne", "terning", "mange", "kurve", "faa", "ulike", "klokke", "husk"], vektlos=["tyngde", "heis", "kanon", "stasjon", "sammen", "kraft", "husk"], foto=["bolge", "foton", "grop", "flere", "frekvens", "graf", "husk"])
LAPP = {f: Lapp() for f in PANEL}
LAPP["vektlos"].update({"a": ("a", OP, 1), "a ": ("a", OP, 1), "tyngdekraften": ("tyngdekraften", OP, 0), "farten": ("farten", BP, 0), "på bakken: 9,8 m/s²": ("på bakken: 9,8 m/s²", OP, 0), "i bane: 8,7 m/s²": ("i bane: 8,7 m/s²", OP, 0)})
LAPP["foto"].update({"f00": ("510 THz", OR, 0), "f01": ("700 THz", F2, 0), "f02": ("1040 THz", BL, 0), "cesium": ("cesium", OR, 0), "kalsium": ("kalsium", F2, 0), "sink": ("sink", BL, 0), "2,1 eV": ("2,1 eV", GUL, 0), "rødt: 650 nm": ("rødt: 650 nm", RD, 0), "blått: 450 nm": ("blått: 450 nm", BL, 0)})
MERKE = dict(halvering=dict(kjerne=("Sterkt forstørret", "", 0, 1)), vektlos=dict(heis=("Sakte film", "", 3.4, 1)), foto={})
OPPAA = {}; CRF = {f: 28 for f in PANEL}
PLAKAT = {f: P[f][n]["fra"] + a for f, n, a in (("halvering", "terning", 8.15), ("vektlos", "apning", 5.4), ("foto", "husk", 5))}
from film_engelsk_f1 import les
ENGELSK = les("""
Kjerner igjen|Nuclei left
Terninger igjen|Dice left
Sjansen for en sekser er 1/6 i hvert kast.|The chance of a six is 1/6 in every roll.
Terningen husker ikke de forrige kastene.|A die does not remember earlier rolls.
Halveringstider|Half-lives
Igjen|Left
Forventet|Expected
Tallene er trukket tilfeldig, så de treffer ikke helt.|The decays are random, so the numbers are not exact.
T er halveringstiden.|T is the half-life.
Fra 400 til 200, eller fra 300 til 150:|From 400 to 200, or from 300 to 150:
Det tar like lang tid.|It takes the same time.
Vi kan ikke vite hvilken kjerne som er den neste.|We cannot know which nucleus will be next.
Nuklide|Nuclide
Halveringstid|Half-life
radon-222|radon-222
radium-226|radium-226
karbon-14|carbon-14
uran-238|uranium-238
alfapartikkel|alpha particle
3,8 døgn|3.8 days
5700 år|5700 years
4,5 milliarder år|4.5 billion years
etter 3,8 døgn|after 3.8 days
etter 5700 år|after 5700 years
etter 4,5 milliarder år|after 4.5 billion years
Tida går ulikt fort for de tre glassene.|Time runs at a different rate for each jar.
Karbon-14 igjen|Carbon-14 left
Tid siden treet døde|Time since the tree died
2 · 5700 år = 11 400 år|2 · 5700 years = 11 400 years
Kulene er tegnet mye større enn atomer.|The spheres are drawn much larger than atoms.
Hvordan blir tilfeldigheter|How does randomness
forutsigbare?|become predictable?
Alfapartikkelen er en heliumkjerne.|The alpha particle is a helium nucleus.
Ingen kan forutsi øyeblikket.|Nobody can predict the moment.
Etter én halveringstid venter vi omtrent 200.|After one half-life, we expect about 200.
Hver kjerne: helt tilfeldig|Each nucleus: completely random
Mange kjerner: en jevn kurve|Many nuclei: a smooth curve
Halvparten igjen hver gang|Half of them left each time
alle|all
halvparten|half
en firedel|a quarter
en åttedel|an eighth
Ingen vet når|Nobody knows when
Helt tilfeldig|Completely random
Som å kaste terning|Like rolling dice
Halvparten er igjen|Half of them are left
Halvparten av resten|Half of the rest
En jevn kurve|A smooth curve
Med få kjerner|With only a few nuclei
Fra dager til milliarder av år|From days to billions of years
En klokke i treet|A clock in the wood
På bakken|On the ground
400 km oppe|400 km up
400 km|400 km
Høyden er tegnet i riktig målestokk.|The height is drawn to scale.
Kraften fra gulvet på personen|The force from the floor on the person
Alle faller med a = g.|Everything falls with a = g.
Vi ser bort fra luftmotstand og friksjon.|We ignore air resistance and friction.
Ikke prøv dette! Ekte heiser har fangbremser.|Do not try this! Real elevators have safety brakes.
Farten fra kanonen|Speed from the cannon
Fjellet er tegnet over 80 ganger så høyt som Mount Everest.|The mountain is drawn over 80 times as high as Mount Everest.
Den er i fritt fall|It is in free fall
hele veien rundt jorda.|all the way around the Earth.
Vi ser bort fra luftmotstand.|We ignore air resistance.
Tyngdekraften gir sentripetalakselerasjonen.|Gravity provides the centripetal acceleration.
Massen til romstasjonen er strøket: Den spiller ingen rolle.|The mass of the station cancels: It does not matter.
Ingen tyngdekraft|No gravity
på romstasjonen?|on the space station?
Høyde|Height
Fart|Speed
Én runde|One orbit
92 minutter|92 minutes
Runder per døgn|Orbits per day
nesten 16|almost 16
a: samme akselerasjon for begge|a: the same acceleration for both
Tyngdekraften virker på begge, men ingenting presser dem sammen.|Gravity acts on both, but nothing presses them together.
Tyngdekraften skrus av|Gravity is switched off
Farten fortsetter rett fram|The velocity stays the same
Newtons 1. lov: Uten krefter er farten konstant.|Newton's 1st law: Without forces, velocity is constant.
Tyngdekraften virker fortsatt.|Gravity still acts.
Alt har samme akselerasjon.|Everything has the same acceleration.
Ingenting presser mot gulvet.|Nothing presses against the floor.
tyngdekraften|gravity
farten|velocity
romstasjonen|the space station
på bakken: 9,8 m/s²|on the ground: 9.8 m/s²
i bane: 8,7 m/s²|in orbit: 8.7 m/s²
Sakte film|Slow motion
Hvorfor svever de?|Why do they float?
Tyngdekraften er der|Gravity is there
En heis i fritt fall|An elevator in free fall
Newtons kanon|Newton's cannon
Å falle uten å treffe|Falling without hitting
Åtte kilometer i sekundet|Eight kilometres per second
Alt faller sammen|Everything falls together
Bare én kraft|Only one force
Uten tyngdekraft|Without gravity
Rødt, 650 nm|Red, 650 nm
Blått, 450 nm|Blue, 450 nm
Alle fotoner går med lysfarten.|All photons travel at the speed of light.
Løsrivingsenergien til cesium|The work function of caesium
Høyden i gropa er energi, ikke avstand.|The height in the pit is energy, not distance.
Løsrivingsenergi|Work function
Rødt foton|Red photon
Blått foton|Blue photon
Mangler 0.19 eV|0.19 eV short
Til overs: 0.66 eV|Left over: 0.66 eV
Elektronet blir i metallet.|The electron stays in the metal.
Det rekker ikke å samle opp flere fotoner.|It has no time to collect more photons.
Dette blir bevegelsesenergien til elektronet.|This becomes the kinetic energy of the electron.
Fotoner|Photons
Elektroner|Electrons
Største fart|Greatest speed
Strømmen øker, men farten er den samme.|The current increases, but the speed is the same.
Lys|Light
Største energi|Greatest energy
Tre ganger så mye energi gir 1,8 ganger så stor fart.|Three times the energy gives 1.8 times the speed.
Linja starter der fotonene akkurat har nok energi.|The line starts where the photons have just enough energy.
Hvorfor virker svakt blått lys|Why does weak blue light work
når sterkt rødt ikke gjør det?|when strong red light does not?
Frekvensen: om de kommer løs|Frequency: whether they get loose
Frekvensen: hvor fort de går|Frequency: how fast they go
Styrken: hvor mange det blir|Intensity: how many there are
Styrken på lyset|Intensity of the light
Løse elektroner|Loose electrons
Flere røde fotoner hjelper ikke.|More red photons do not help.
rødt: 650 nm|red: 650 nm
blått: 450 nm|blue: 450 nm
utenfor metallet|outside the metal
inne i metallet|inside the metal
cesium|caesium
kalsium|calcium
sink|zinc
frekvens|frequency
bevegelsesenergi|kinetic energy
Rødt og blått lys|Red and blue light
Mer lys hjelper ikke|More light does not help
Lys kommer i pakker|Light comes in packets
Elektronene sitter fast|The electrons are bound
For lite energi|Too little energy
Mer enn nok|More than enough
Sterkere lys|Brighter light
Høyere frekvens|Higher frequency
Samme stigning for alle|The same slope for all
1,91 eV|1.91 eV
2,76 eV|2.76 eV
2,1 eV|2.1 eV
510 THz|510 THz
700 THz|700 THz
1040 THz|1040 THz
""")
ENGELSK.update({k: k for k in ("7.5 km/s: The ball misses the ground", "7.7 km/s", "3.1 km/s", "4.9 km/s", "6.3 km/s", "g = 9.8 m/s²", "g = 8.7 m/s²")}); ENGELSK["Stigningstallet er h = 6.63 · 10"] = "The slope is h = 6.63 · 10"
