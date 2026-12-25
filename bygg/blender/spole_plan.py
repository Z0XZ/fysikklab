"""Manuset, tidsplanen og fysikken til filmen om spolen. Dette er stedet å endre tekst, vinkler og kamera.

Spolen roterer om en loddrett akse. Normalvektoren er n = (cos θ, sin θ, 0), og feltet peker langs +x.
Fluksen er Φ = Φmaks·cos θ, og den induserte spenningen er ε = −N·dΦ/dt = εmaks·sin θ (samme fortegn som i sim/generator).
Spenningen gjelder en spole med jevn fart. Filmen går i sakte film og stanser tiden, og det endrer ikke spenningen som vises.

Hver scene varer så lenge talen varer, pluss en liten pause. Lengden på talen ligger i spole_tale.json (lages av spole_tale.py).
"""
import json, math, os
FPS = 30
HER = os.path.dirname(os.path.abspath(__file__))

VID, FRA_NORDPOLEN = 0, 1      # kamerastillingene
# navn, vinkel fra og til, kamera, det som vises til høyre, overskrift, tale, norsk tekst, pause etter talen (s)
MANUS = [
 ("apning", 0, 360, VID, "tittel", "Generatoren",
  "When a coil turns in a magnetic field, a voltage is induced in the coil. This is the idea behind the generator.",
  "Når en spole dreier i et magnetfelt, blir det indusert en spenning i spolen. Slik virker en generator.", 0.4),
 ("gaten", 360, 450, VID, "tittel", "Hva er det som skjer her?",
  "But here is something strange. The voltage is greatest at the very moment when no field lines pass through the coil. Why?",
  "Men her er noe rart: Spenningen er størst akkurat når ingen feltlinjer går gjennom spolen. Hvorfor?", 0.9),
 ("til_start", 450, 360, VID, "tittel", "Først: fluksen",
  "To find out, we start with the magnetic flux.",
  "For å finne det ut begynner vi med den magnetiske fluksen.", 0.4),
 ("fluks", 0, 0, VID, "linjer", "Hva er fluks?",
  "The flux tells us how much of the field passes through the coil. The yellow lines go through. The blue lines miss it.",
  "Fluksen forteller hvor mye av feltet som går gjennom spolen. De gule feltlinjene går gjennom, og de blå går utenfor.", 0.5),
 ("normal", 0, 0, VID, "linjer", "Fluksen er størst",
  "The white arrow is the normal vector. It points straight out from the coil. When it points along the field, the flux is at its maximum.",
  "Den hvite pila er normalvektoren. Den står vinkelrett på spolen. Når den peker langs feltet, er fluksen størst.", 0.5),
 ("flytt", 0, 0, FRA_NORDPOLEN, "maaler", "Vi ser langs feltet",
  "Now, let us look along the field lines, from the north pole.",
  "Nå ser vi langs feltlinjene, fra nordpolen.", 0.6),
 ("forste15", 0, 15, FRA_NORDPOLEN, "maaler", "De første 15 gradene",
  "Turn the coil fifteen degrees. The opening hardly changes. Only about three percent of the flux is gone.",
  "Vi dreier spolen 15 grader. Åpningen endrer seg nesten ikke. Bare rundt 3 % av fluksen er borte.", 0.7),
 ("midten", 15, 75, FRA_NORDPOLEN, "maaler", "Fra 15 til 75 grader",
  "Keep turning, and the opening closes faster and faster.",
  "Vi dreier videre, og åpningen lukker seg raskere og raskere.", 0.6),
 ("siste15", 75, 90, FRA_NORDPOLEN, "maaler", "De siste 15 gradene",
  "The last fifteen degrees remove about a quarter of the maximum flux. The same turn, but a much greater change.",
  "De siste 15 gradene tar bort rundt en firedel av den største fluksen. Like stor dreining, men mye større endring.", 0.9),
 ("nokkel", 90, 90, VID, "formel", "Endringen er det som teller",
  "And that is the key. The induced voltage does not depend on how much flux there is. It depends on how fast the flux is changing.",
  "Det er dette som er nøkkelen. Spenningen avhenger ikke av hvor stor fluksen er, men av hvor raskt den endrer seg.", 0.9),
 ("tilbake", 90, 0, VID, "formel", "En gang til, med graf",
  "Let us go back to the start, and draw it as a graph.",
  "Vi går tilbake til start og tegner det som en graf.", 0.5),
 ("graf0", 0, 0, VID, "graf", "Kurven er flat",
  "At the start, the flux is at its maximum. But the curve is flat, so the voltage is zero.",
  "I starten er fluksen størst. Men kurven er flat, og da er spenningen null.", 0.6),
 ("graf90", 0, 90, VID, "graf", "Kurven blir brattere",
  "As the coil turns, the curve gets steeper, and the voltage grows.",
  "Når spolen dreier, blir kurven brattere, og spenningen øker.", 0.5),
 ("ved90", 90, 90, VID, "graf", "Fluksen er null, spenningen er størst",
  "Here, the flux is zero. But the curve is at its steepest, so the voltage is at its maximum. The orange arrows show the current, if the circuit is closed.",
  "Her er fluksen null. Men kurven er på sitt bratteste, så spenningen er størst. De oransje pilene viser strømmen når kretsen er sluttet.", 0.8),
 ("graf180", 90, 180, VID, "graf", "Fluksen blir negativ",
  "Past ninety degrees, the field passes through the coil from the other side. The flux is now negative.",
  "Etter 90 grader går feltet gjennom spolen fra den andre siden. Nå er fluksen negativ.", 0.4),
 ("ved180", 180, 180, VID, "graf", "Kurven er flat igjen",
  "Halfway around, the curve is flat again, and the voltage is back to zero.",
  "Etter en halv omdreining er kurven flat igjen, og spenningen er null.", 0.6),
 ("graf270", 180, 270, VID, "graf", "Spenningen skifter fortegn",
  "Then the voltage changes sign. Keep your eye on the white mark.",
  "Så skifter spenningen fortegn. Følg med på det hvite merket.", 0.5),
 ("ved270", 270, 270, VID, "graf", "Strømmen går motsatt vei",
  "On the marked side, the current went up before. Now, it goes down.",
  "Før gikk strømmen opp på den merkede siden. Nå går den ned.", 0.9),
 ("graf360", 270, 360, VID, "graf", "Vekselspenning",
  "This is an alternating voltage. One full turn gives one full period.",
  "Dette er en vekselspenning. Én omdreining gir én periode.", 0.5),
 ("husk", 0, 720, VID, "hel", "Husk dette",
  "So remember. When the flux is greatest, the voltage is zero. When the flux is zero, the voltage is greatest. What counts is how fast the flux is changing.",
  "Når fluksen er størst, er spenningen null. Når fluksen er null, er spenningen størst. Det som teller, er hvor raskt fluksen endrer seg.", 2.2),
]
OVERSKRIFT_EN = {
 "apning": "The generator", "gaten": "What is going on here?", "til_start": "First: the flux", "fluks": "What is flux?", "normal": "Maximum flux",
 "flytt": "Looking along the field", "forste15": "The first 15 degrees", "midten": "From 15 to 75 degrees", "siste15": "The last 15 degrees", "nokkel": "It is the change that counts",
 "tilbake": "Once more, with a graph", "graf0": "The curve is flat", "graf90": "The curve gets steeper", "ved90": "Zero flux, maximum voltage", "graf180": "The flux turns negative",
 "ved180": "The curve is flat again", "graf270": "The voltage changes sign", "ved270": "The current is reversed", "graf360": "Alternating voltage", "husk": "Remember this"}   # den engelske utgaven bruker talen som tekst
START = 0.5      # stille i starten av hver scene
STROM = {"graf90", "ved90", "graf180", "ved180", "graf270", "ved270", "graf360", "husk", "gaten"}   # her vises strømpilene
JEVN = {"apning", "husk"}   # her dreier spolen uten å bremse

def _tale():
    try: return json.load(open(os.path.join(HER, "spole_tale.json")))
    except FileNotFoundError: return {m[0]: len(m[6].split()) / 2.4 for m in MANUS}
TALE = _tale()
SCENER, _t = [], 0.0
for m in MANUS:
    d = round((START + TALE[m[0]] + m[8]) * FPS) / FPS
    SCENER.append(dict(navn=m[0], fra=_t, varighet=d, a=m[1], b=m[2], kamera=m[3], panel=m[4], overskrift=m[5], overskrift_en=OVERSKRIFT_EN[m[0]], tale=m[6], tekst=m[7])); _t += d
VARIGHET = _t
BILDER = round(VARIGHET * FPS)

def myk(u): u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)
def gang(u, r=0.15):
    """Jevn fart med myk start og stopp."""
    k = 1 / (1 - r)
    return k * u * u / (2 * r) if u < r else 1 - k * (1 - u) ** 2 / (2 * r) if u > 1 - r else k * (u - r / 2)

def tilstand(t):
    """Alt som avhenger av tiden: vinkelen, kameraet, hvor synlig strømmen er, og hvilken scene vi er i."""
    i = max(k for k, s in enumerate(SCENER) if s["fra"] <= t + 1e-6); s = SCENER[i]; u = min(1, (t - s["fra"]) / s["varighet"])
    grad = s["a"] + (s["b"] - s["a"]) * (u if s["navn"] in JEVN else gang(u))
    if s["navn"] == "apning": grad = 360 * gang(u, 0.08)
    forrige = SCENER[i - 1] if i else s
    kam = forrige["kamera"] + (s["kamera"] - forrige["kamera"]) * myk((t - s["fra"]) / 3.2)
    na, for_ = s["navn"] in STROM, forrige["navn"] in STROM
    strom = for_ + (na - for_) * myk((t - s["fra"]) / 0.5)
    return dict(i=i, scene=s, u=u, t_i=t - s["fra"], grad=grad, th=math.radians(grad), kamera=kam, strom=strom, stanset=s["a"] == s["b"],
                sakte=s["a"] != s["b"] and s["navn"] not in JEVN)
fluks = math.cos
spenning = math.sin
