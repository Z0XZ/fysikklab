# Oppgavegeneratoren på fysikklab.no/oppgaver: temaene og sidene. Brukes av bygg.py.
#
# Oppgavene selv (malene) ligger i js/oppgaver/f1-*.js og f2-*.js, og motoren i js/oppgaver/motor.js.
# Her står temaene: navn, kapittel og lenker til simuleringer og opplegg. Fra dette lages
#   oppgaver/index.html          oversikten over temaene
#   oppgaver/<tema>.html         én øvingsside per tema (elevene øver med nye tall hver gang)
#   oppgaver/laerer.html         lærerens generator: velg oppgaver, skriv ut med fasit eller del en lenke
#   oppgaver/sett.html           elevsiden for et oppgavesett som læreren har delt
#   oppgaver/heldag.html         øv til heldagsprøve: del 1 (flervalg) og del 2 (lengre oppgaver) fra kapitlene du velger
#   oppgaver/eksamen.html        eksamensøving i Fysikk 2: helt sett (del 1 + del 2) og enkeltoppgaver fra js/oppgaver/eksamen-f2.js
#   js/oppgaver/begrep.js        spørsmålene fra begrepstestene (bygg/begrep.py) med kapittel, til del 1 (skrives av skriv_js)
#   js/oppgaver/temaer.js        temaene for JavaScript-koden (skrives av skriv_js)
# IKKE endre id-en til et tema som er i bruk. Den står i adressen til temasiden.
import html, json, os, re

# Fysikk 1: (kapittel, [(tema-id, navn, beskrivelse, [lenker])])
KAPITLER_F1 = [
 ("Rettlinjet bevegelse", [
   ("fart", "Fart og gjennomsnittsfart", "Gjennomsnittsfart med pause og fram og tilbake, timer og minutter, og to biler som møtes.",
    ["sim/bevegelsesgrafer", "opplegg/repetisjon-bevegelse"]),
   ("bevegelsesgrafer", "Bevegelsesgrafer", "Akselerasjon, strekning og gjennomsnittsfart fra v,t-grafer og s,t-grafer.",
    ["sim/bevegelsesgrafer", "opplegg/folg-grafen-sensor", "opplegg/repetisjon-bevegelse"]),
   ("bevegelseslikningene", "Bevegelseslikningene", "Akselerasjon med og uten startfart, bremselengde, stopplengde, fritt fall, loddrett kast og innhenting.",
    ["sim/bevegelsesgrafer", "sim/bremselengde", "sim/fritt-fall", "opplegg/repetisjon-bevegelse"]),
 ]),
 ("Krefter", [
   ("newtons-lover", "Newtons lover", "Kraftsum og akselerasjon, konstant fart, heis og baderomsvekt, bremsekraft, trinser og klosser som dytter hverandre.",
    ["sim/heis", "sim/vogn-og-lodd", "opplegg/newton2-vogn", "opplegg/repetisjon-krefter"]),
   ("friksjon", "Friksjon", "Statisk og kinetisk friksjon, akselerasjon med friksjon, bremselengde, glidning til stopp og krefter på skrå.",
    ["sim/friksjon", "opplegg/friksjonsforsok", "opplegg/repetisjon-krefter"]),
   ("skraaplan", "Kloss på skråplan", "Akselerasjon med og uten friksjon, normalkraft, friksjonstall, vinkelen der klossen begynner å gli, og klosser som trekkes eller sendes oppover.",
    ["sim/skraaplan", "opplegg/energi-skraaplan", "opplegg/repetisjon-krefter"]),
   ("andre-krefter", "Fjærkraft, luftmotstand og oppdrift", "Hookes lov, terminalfart, akselerasjon med luftmotstand og oppdrift i vann.",
    ["sim/luftmotstand", "opplegg/repetisjon-krefter"]),
 ]),
 ("Energi", [
   ("arbeid", "Arbeid", "Arbeid ved løft og med kraft på skrå, arbeidet fra friksjon, tyngde og bremser, og arbeid og kinetisk energi.",
    ["opplegg/repetisjon-energi", "sim/trappelop"]),
   ("mekanisk-energi", "Mekanisk energi", "Bevaring av mekanisk energi i berg-og-dal-bane, kast, pendel og fjær, og energitap i akebakke og sprettball.",
    ["sim/berg-og-dal", "sim/sprettball", "opplegg/energi-skraaplan", "opplegg/repetisjon-energi"]),
   ("effekt", "Effekt og virkningsgrad", "Effekt ved løft og ved konstant fart, kilowattimer, heismotor, toppfart og virkningsgrad.",
    ["opplegg/effekt-trapp", "sim/trappelop", "opplegg/repetisjon-energi"]),
 ]),
 ("Bevegelsesmengde", [
   ("impuls", "Bevegelsesmengde og impuls", "Bevegelsesmengde, ball mot vegg, impuls fra en kraft som varierer og kollisjonspute.",
    ["sim/impuls", "opplegg/intro-bevegelsesmengde", "opplegg/repetisjon-bevegelsesmengde"]),
   ("stot", "Støt", "Vogner som henger sammen, kollisjon mot hverandre, rekyl, elastisk eller uelastisk støt og ballistisk pendel.",
    ["sim/vognstot", "sim/rekyl", "sim/ballistisk-pendel", "opplegg/repetisjon-bevegelsesmengde"]),
 ]),
 ("Termofysikk", [
   ("varmekapasitet", "Spesifikk varmekapasitet", "Energi til oppvarming, finn stoffet fra varmekapasiteten, og tid og virkningsgrad for en vannkoker.",
    ["sim/oppvarmingskurve", "sim/partikkelmodell"]),
   ("faseoverganger", "Faseoverganger", "Smeltevarme og fordampingsvarme, og hele veien fra is til varmt vann.",
    ["sim/oppvarmingskurve", "sim/partikkelmodell"]),
   ("blanding", "Blanding og felles temperatur", "Blanding av varmt og kaldt vann, metallblokk i vann og varmekapasitet fra et blandingsforsøk.",
    ["sim/oppvarmingskurve"]),
   ("termofysikkens-lover", "Gasser og termofysikkens lover", "Termofysikkens 1. lov, arbeid ved konstant trykk, lukket gassmengde, varmekraftmaskiner og varmepumper.",
    ["sim/partikkelmodell"]),
 ]),
 ("Elektrisitet", [
   ("strom-spenning", "Strøm, spenning og energi", "Strøm og ladning, antall elektroner, spenning og energi, vannkoker og strømregningen i kilowattimer.",
    ["sim/kretsbygger", "opplegg/statisk-elektrisitet"]),
   ("ohms-lov", "Ohms lov, resistivitet og effekt", "Resistans fra måling og fra U,I-graf, resistivitet og tynne ledninger, effekt i en resistor og lyspære på lavere spenning.",
    ["sim/resistans", "sim/kretsbygger"]),
   ("kretser", "Kretser", "Seriekobling, parallellkobling og blandet kobling, Kirchhoffs lover og lyspærer i serie og i parallell.",
    ["sim/kretsbygger", "sim/kretstegner"]),
   ("polspenning", "Polspenning og indre resistans", "Polspenning, kortslutningsstrøm, ems og indre resistans fra to målinger, og effekt og virkningsgrad.",
    ["sim/polspenning", "sim/kretsbygger"]),
 ]),
 ("Stråling og klima", [
   ("straling", "Stråling fra legemer", "Wiens forskyvningslov, Stefan–Boltzmanns lov, effekten fra sola, strålingstetthet og solarkonstanten lenger ute.",
    ["sim/svart-legeme", "sim/hr-diagram"]),
   ("energibalanse", "Jordas strålingsbalanse", "Temperaturen uten drivhuseffekt, endret albedo, temperaturen på Mars og effekten jorda tar opp.",
    ["sim/energibalanse", "sim/svart-legeme"]),
 ]),
 ("Atomfysikk", [
   ("fotoner", "Fotoner", "Frekvens, bølgelengde og fotonenergi i joule og elektronvolt, fotoner fra en laser og radiobølger.",
    ["sim/bohr-spekter", "opplegg/planck-lysdioder"]),
   ("bohr", "Bohrs atommodell", "Energinivåer i hydrogen, overganger og spektrallinjer, ionisering og absorpsjon.",
    ["sim/bohr-spekter", "sim/rutherford"]),
 ]),
 ("Kjernefysikk", [
   ("kjernefysikk", "Kjerner og bindingsenergi", "Protoner og nøytroner, bindingsenergi, energi fra fusjon og fisjon, og bevaring i kjernereaksjoner.",
    ["sim/bindingsenergi"]),
   ("henfall", "Radioaktivt henfall", "Halveringstid, hvor mye som er igjen, alder og tid, aktivitet, og alfa- og betahenfall.",
    ["sim/radioaktivt-henfall"]),
 ]),
]
# Fysikk 2
KAPITLER_F2 = [
 ("Bevegelse i to dimensjoner", [
   ("krefter-2d", "Krefter i to dimensjoner", "Kraftsum og akselerasjon i planet, lodd i to snorer, lampe på en vaier og kloss holdt av en vannrett kraft.",
    ["sim/lodd-i-snorer", "sim/kuler-i-snorer", "opplegg/repetisjon-mekanikk-2"]),
   ("kast", "Horisontalt og skrått kast", "Kast fra bord og klipper, skrått kast fra bakken og fra en høyde, posisjon og fart underveis, og å treffe et mål.",
    ["sim/skratt-kast", "opplegg/video-skratt-kast", "opplegg/treff-koppen", "opplegg/repetisjon-mekanikk-2"]),
   ("bevegelsesvektorer", "Fart og akselerasjon som vektorer", "Forflytning og gjennomsnittsfart, akselerasjon når farten skifter retning, båt over en elv og fart og akselerasjon fra posisjonsvektoren.",
    ["opplegg/begrep-kast-sirkel", "opplegg/repetisjon-mekanikk-2"]),
   ("variabel-kraft", "Arbeid fra en kraft som varierer", "Arbeid som arealet under en F,x-graf, arbeid mot en fjærkraft og integralet av en kraft som varierer.",
    ["opplegg/repetisjon-mekanikk-2"]),
 ]),
 ("Sirkelbevegelse", [
   ("sirkelbevegelse", "Jevn sirkelbevegelse", "Periode, fart og sentripetalakselerasjon, karusell, sentrifuge, jordrotasjonen og snorkraft på et vannrett bord.",
    ["sim/sirkelbevegelse", "opplegg/sentripetalkraft-snor", "opplegg/sentripetal-mobil", "opplegg/repetisjon-mekanikk-2"]),
   ("sving", "Svinger og kjeglependel", "Flat sving med friksjon, dosert sving, fly i sving og kjeglependel.",
    ["sim/dosert-sving", "sim/sirkelbevegelse", "opplegg/repetisjon-mekanikk-2"]),
   ("loddrett-sirkel", "Loddrett sirkelbevegelse", "Loop i berg-og-dal-bane, bil over en bakketopp, bøtte som svinges, pendel og snorkraft i bunnen og på toppen.",
    ["sim/loddrett-sirkel", "sim/pendel-pinne", "opplegg/repetisjon-mekanikk-2"]),
 ]),
 ("Gravitasjon", [
   ("gravitasjonsloven", "Gravitasjonsloven", "Gravitasjonskraft og feltstyrke i en høyde, tyngdeakselerasjon på andre kloder, punktet der feltene opphever hverandre og masse fra tyngdeakselerasjonen.",
    ["opplegg/gravitasjonsloven", "opplegg/repetisjon-gravitasjon"]),
   ("satellitter", "Satellitter og planetbaner", "Fart og omløpstid i sirkelbane, høyde fra omløpstiden, massen til en planet fra en månebane, Keplers tredje lov og vektløshet i romstasjonen.",
    ["sim/satellittbaner", "sim/to-baner", "opplegg/jupiters-maner", "opplegg/repetisjon-gravitasjon"]),
   ("gravitasjonsenergi", "Energi i gravitasjonsfelt", "Unnslipningsfart, rakett skutt loddrett opp, energi for å sende opp en satellitt og fra en lav til en høy bane.",
    ["sim/unnslipningsfart", "opplegg/energi-gravitasjonsfelt", "opplegg/repetisjon-gravitasjon"]),
   ("generell-relativitet", "Generell relativitetsteori", "Schwarzschild-radius, klokkene i GPS-satellittene og klokker høyt oppe i et gravitasjonsfelt.",
    ["sim/gps", "sim/ekvivalensprinsippet", "opplegg/generell-relativitet"]),
 ]),
 ("Spesiell relativitetsteori", [
   ("tid-og-lengde", "Tid og lengde", "Lorentzfaktoren, myoner fra kosmisk stråling, romreise til en stjerne og lengdekontraksjon.",
    ["sim/lysklokke", "sim/myoner", "sim/romreise", "sim/tog-og-tunnel", "opplegg/lengdekontraksjon", "opplegg/repetisjon-relativitet"]),
   ("relativistisk-energi", "Bevegelsesmengde og energi", "Relativistisk bevegelsesmengde, kinetisk energi for raske partikler, elektron akselerert gjennom høy spenning, E² = (pc)² + (mc²)² og masse og energi.",
    ["sim/relativistisk-bevegelsesmengde", "opplegg/relativistisk-bevegelsesmengde", "opplegg/repetisjon-relativitet"]),
 ]),
 ("Elektriske felt", [
   ("coulomb", "Coulombs lov og punktladninger", "Kraft mellom to ladninger, felt fra en og to punktladninger og alfapartikkel mot en gullkjerne.",
    ["sim/elektrisk-felt", "sim/ladd-kule", "sim/rutherford", "opplegg/repetisjon-felt"]),
   ("homogent-felt", "Homogene elektriske felt", "Felt mellom to plater, elektron akselerert fra ro, avbøyning mellom plater og svevende oljedråpe.",
    ["sim/elektrostatisk-pingpong", "sim/millikan", "opplegg/elektrisk-felt-vannbad", "opplegg/repetisjon-felt"]),
 ]),
 ("Magnetiske felt", [
   ("magnetisk-kraft", "Magnetisk kraft", "Kraft på en strømførende leder, strømvekt, ladd partikkel i sirkelbane, massespektrometer og fartsfilter.",
    ["sim/magnetfelt-bane", "sim/e-over-m", "sim/syklotron", "opplegg/stromvekt", "opplegg/e-over-m", "opplegg/repetisjon-felt"]),
   ("felt-rundt-leder", "Magnetfelt rundt strømførende ledere", "Feltet rundt en rett leder og to parallelle ledere.",
    ["sim/magnetfelt-ledere", "opplegg/magnetfelt-mobil", "opplegg/repetisjon-felt"]),
 ]),
 ("Elektromagnetisk induksjon", [
   ("induksjon", "Fluks og induksjon", "Magnetisk fluks, Faradays lov og Lenz' lov, stav som skyves på skinner og indusert spenning fra Φ(t).",
    ["sim/magnet-og-spole", "opplegg/faraday-lenz", "opplegg/fallende-magnet", "opplegg/repetisjon-induksjon"]),
   ("generator-transformator", "Generator og transformator", "Generator, effektivverdier, transformator og tap i kraftledninger.",
    ["sim/generator", "opplegg/generator-transformator", "opplegg/transformator", "opplegg/repetisjon-induksjon"]),
 ]),
 ("Kvantefysikk", [
   ("fotoelektrisk-effekt", "Fotoelektrisk effekt", "Kinetisk energi og bremsespenning, grensefrekvens og grensebølgelengde, Plancks konstant fra målinger og de raskeste fotoelektronene.",
    ["sim/fotoelektrisk", "opplegg/fotoner-fotoelektrisk", "opplegg/planck-lysdioder", "opplegg/repetisjon-kvantefysikk"]),
   ("fotoner-som-partikler", "Fotoner som partikler", "Bevegelsesmengden til et foton, comptonspredning, kraft fra lys, annihilasjon og pardanning.",
    ["opplegg/kvanteobjekter", "opplegg/fotoner-fotoelektrisk", "opplegg/repetisjon-kvantefysikk"]),
   ("de-broglie", "de Broglie-bølgelengde", "Bølgelengden til elektroner, ball og elektron med samme fart, og nøytroner til krystallundersøkelser.",
    ["sim/dobbeltspalte", "sim/elektron", "opplegg/kvanteobjekter", "opplegg/repetisjon-kvantefysikk"]),
   ("uskarphet", "Uskarphetsrelasjonene", "Elektron i et atom, energi og levetid for en eksitert tilstand og uskarphet for et støvkorn.",
    ["opplegg/kvanteobjekter", "opplegg/kvantetilstander", "opplegg/begrep-kvantefysikk", "opplegg/repetisjon-kvantefysikk"]),
 ]),
]
FAG = [("f1", "Fysikk 1", KAPITLER_F1), ("f2", "Fysikk 2", KAPITLER_F2)]
FAGNAVN = {f: n for f, n, _ in FAG}
# (fag, kapittel, tema-id, navn, beskrivelse, lenker)
TEMAER = [(f, kap, *t) for f, _, kapitler in FAG for kap, ts in kapitler for t in ts]

HER = os.path.dirname(os.path.abspath(__file__))
ROT = os.path.dirname(HER)
SKRIPT = "oppgaver/motor.js,oppgaver/figurer.js,oppgaver/temaer.js,oppgaver/f1-bevegelse.js,oppgaver/f1-krefter.js,oppgaver/f1-energi.js,oppgaver/f1-bevegelsesmengde.js,oppgaver/f1-termofysikk.js,oppgaver/f1-elektrisitet.js,oppgaver/f1-straling.js,oppgaver/f1-atomfysikk.js,oppgaver/f2-mekanikk.js,oppgaver/f2-gravitasjon.js,oppgaver/f2-relativitet.js,oppgaver/f2-elektromagnetisme.js,oppgaver/f2-kvantefysikk.js,oppgaver/side.js"

def tittel(sti):
    """Tittelen på en side på fysikklab.no, uten « – fysikklab.no»."""
    s = open(os.path.join(ROT, sti + ".html"), encoding="utf-8").read()
    return html.unescape(re.search(r"<title>(.*?)</title>", s).group(1)).replace(" – fysikklab.no", "")

def js():
    data = [{"id": i, "navn": n, "fag": f, "kapittel": k, "beskrivelse": b} for f, k, i, n, b, _ in TEMAER]
    return ("// Laget av bygg/oppgaver.py. Ikke rediger her, endre temaene i bygg/oppgaver.py og bygg på nytt.\n"
            "OPPG.temaer = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")

# Kapittelet i oppgavegeneratoren som hvert spørsmål i en begrepstest hører til (brukes i del 1 av heldagsprøven).
# Én verdi gjelder hele testen, en liste gir kapittelet for hvert spørsmål. MAALING finnes bare i del 1.
MAALING = "Målinger og usikkerhet"
BEGREP_KAPITTEL = {
    "begrep-maling": ("f1", MAALING),
    "begrep-bevegelse": ("f1", "Rettlinjet bevegelse"),
    "begrep-krefter": ("f1", "Krefter"),
    "begrep-energi": ("f1", "Energi"),
    "begrep-bevegelsesmengde": ("f1", "Bevegelsesmengde"),
    "begrep-termofysikk": ("f1", "Termofysikk"),
    "begrep-elektrisitet": ("f1", "Elektrisitet"),
    "begrep-straling-klima": ("f1", "Stråling og klima"),
    "begrep-atommodeller": ("f1", "Atomfysikk"),
    "begrep-kjerner-stjerner": ("f1", "Kjernefysikk"),
    "begrep-kast-sirkel": ("f2", ["Bevegelse i to dimensjoner", "Bevegelse i to dimensjoner", "Sirkelbevegelse", "Sirkelbevegelse",
                                  "Sirkelbevegelse", "Gravitasjon", "Sirkelbevegelse", "Sirkelbevegelse"]),
    "begrep-gravitasjon": ("f2", "Gravitasjon"),
    "begrep-relativitet": ("f2", "Spesiell relativitetsteori"),
    "begrep-felt": ("f2", ["Magnetiske felt", "Magnetiske felt", "Elektriske felt", "Elektriske felt",
                           "Magnetiske felt", "Magnetiske felt", "Magnetiske felt", "Elektriske felt"]),
    "begrep-induksjon": ("f2", "Elektromagnetisk induksjon"),
    "begrep-kvantefysikk": ("f2", "Kvantefysikk"),
    "begrep-sirkelbevegelse": ("f2", "Sirkelbevegelse"),
    "begrep-to-dimensjoner": ("f2", "Bevegelse i to dimensjoner"),
    "begrep-elektrisk-felt": ("f2", "Elektriske felt"),
    "begrep-magnetisk-kraft": ("f2", "Magnetiske felt"),
}

def begrep_js():
    """Spørsmålene i begrepstestene som data til del 1 av heldagsprøven. Alternativene står i opprinnelig rekkefølge."""
    import importlib.util
    spes = importlib.util.spec_from_file_location("begrep", os.path.join(HER, "begrep.py"))
    b = importlib.util.module_from_spec(spes); spes.loader.exec_module(b)
    kjente = {k for _, k, *_ in TEMAER} | {MAALING}
    data = []
    for navn, d in b.SETT.items():
        fag, kap = BEGREP_KAPITTEL[navn]   # ny begrepstest? Legg den til i BEGREP_KAPITTEL
        for i, (q, alt, r, f) in enumerate(d["sp"]):
            k = kap[i] if isinstance(kap, list) else kap
            assert k in kjente, (navn, k)
            data.append({"s": navn[7:], "i": i, "fag": fag, "kap": k, "sp": q, "alt": [list(a) for a in alt], "r": r - 1, "f": f})
    return ("// Laget av bygg/oppgaver.py fra bygg/begrep.py. Ikke rediger her, endre spørsmålene i bygg/begrep.py og bygg på nytt.\n"
            "OPPG.begrep = [\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in data) + "\n];\n")

def skriv_js(sjekk=False):
    """Skriver js/oppgaver/temaer.js og js/oppgaver/begrep.js. Med sjekk=True: sier bare fra om filene ville blitt endret."""
    endret = False
    for navn, ny in [("temaer.js", js()), ("begrep.js", begrep_js())]:
        sti = os.path.join(ROT, "js", "oppgaver", navn)
        gammel = open(sti, encoding="utf-8").read() if os.path.exists(sti) else ""
        if gammel != ny:
            endret = True
            if sjekk: print(f"--- js/oppgaver/{navn} ville blitt endret")
            else: open(sti, "w", encoding="utf-8").write(ny)
    return endret

def hode(tittel_, beskr, tema, robots="", ekstra_skript=""):
    return f"""tittel: {tittel_} – fysikklab.no
beskrivelse: {beskr}
fagside: oppgaver/index.html
fag: Oppgaver
tema: {tema}
script: {ekstra_skript}{SKRIPT}
meny: -
{f"robots: {robots}" + chr(10) if robots else ""}---
"""

def side_tema(fag, kap, tid, navn, beskr, lenker):
    li = "\n".join(f'    <li><a href="../{l}.html">{html.escape(tittel(l))}</a></li>' for l in lenker)
    return hode(f"Oppgaver: {navn}", f"Regneoppgaver i {FAGNAVN[fag]} om {navn.lower()}: {beskr} Nye tall hver gang, sjekk av svaret og løsningsforslag.", navn) + f"""<h1>{navn}</h1>
<p class="ingress">{beskr} Du får nye tall hver gang. Skriv svaret med enhet, og sjekk det. Står du fast, kan du få et hint eller se løsningsforslaget.</p>

<div id="opg-app" class="opg-app" data-modus="ov" data-tema="{tid}">
  <noscript><p class="jk-merknad">Oppgavene trenger JavaScript.</p></noscript>
</div>

<div class="tekst opplegg opg-under">
  <h2>Slik skriver du svaret</h2>
  <p>Skriv tallet med komma eller punktum, for eksempel 2,45. Store og små tall kan du skrive som 3,1 · 10^4 eller 3,1e4. Velg enhet, og prefiks hvis du vil (for eksempel k for kJ). Svaret er riktig når det stemmer med fasiten avrundet til riktig antall gjeldende siffer. Har du med flere siffer, får du en merknad.</p>
  <h2>Se også</h2>
  <ul>
{li}
  </ul>
  <p class="jk-dempet">Er du lærer? <a href="laerer.html?tema={tid}">Lag et oppgavesett</a> med disse oppgavene, skriv ut med fasit, eller del en lenke med klassen.</p>
</div>
"""

def side_oversikt():
    # Blokkene følger formatet til js/filter.js («Fysikk 1 · Krefter»), så siden får fag- og temafilter
    deler = []
    for f, fnavn, kapitler in FAG:
        for kap, ts in kapitler:
            kort = "\n".join(f'    <li><a class="{f}" href="{i}.html"><strong>{html.escape(n)}</strong><span>{html.escape(b)}</span></a></li>' for i, n, b, _ in ts)
            deler.append(f'<div class="tema-blokk">\n<h2>{fnavn} · {kap}</h2>\n<ul class="opg-temaliste">\n{kort}\n</ul>\n</div>')
    return hode("Oppgaver i fysikk", "Regneoppgaver i Fysikk 1 og Fysikk 2 med nye tall hver gang: hele Fysikk 1, og i Fysikk 2 mekanikk, gravitasjon, relativitet, felt, induksjon og kvantefysikk. Sjekk svaret med enhet og gjeldende siffer, og se løsningsforslaget.", "Oppgaver i fysikk", ekstra_skript="filter.js,") + f"""<h1>Oppgaver i fysikk</h1>
<p class="ingress" data-sokhint="For eksempel friksjon, kast eller halveringstid">Regneoppgaver med nye tall hver gang. Skriv svaret med enhet, og få beskjed med en gang om det er riktig. Mange vanlige feil får en egen tilbakemelding, for eksempel hvis du har byttet om sin og cos eller glemt å regne om til kelvin.</p>
<p class="opg-laererlenke"><a class="knapp" href="heldag.html">Øv til heldagsprøve</a> <a class="knapp" href="eksamen.html">Eksamensøving i Fysikk 2</a> <a class="knapp lys" href="laerer.html">For lærere: lag et oppgavesett</a></p>

{chr(10).join(deler)}

<div class="tekst opplegg opg-under">
  <h2>Om oppgavene</h2>
  <p>Oppgavene er laget for fysikklab.no. Tallene trekkes tilfeldig innenfor fornuftige grenser, og dataene har et bestemt antall gjeldende siffer. Svaret skal oppgis med like mange gjeldende siffer. Konstantene og stoffdataene er de samme som i <a href="../opplegg/formelsamling.html">formelsamlingen</a>. Fysikk 1 har oppgaver i hele faget. Fysikk 2 har oppgaver i mekanikk, gravitasjon, relativitetsteori, elektriske og magnetiske felt, induksjon og kvantefysikk.</p>
</div>
"""

def side_laerer():
    return hode("Lag oppgavesett", "Lærerside: lag oppgavesett i Fysikk 1 og Fysikk 2 med tilfeldige tall. Velg tema og oppgavetype, skriv ut oppgaver og løsningsforslag med flere varianter, eller del en lenke der elevene svarer og får tilbakemelding.", "Lag oppgavesett") + """<h1>Lag oppgavesett</h1>
<p class="ingress">Velg temaer og oppgavetyper, og lag et sett med tilfeldige tall. Skriv ut oppgaveark og løsningsforslag, gjerne i flere varianter med ulike tall, eller del en lenke der elevene svarer på nettet og får tilbakemelding med en gang.</p>

<div id="opg-app" class="opg-app" data-modus="laerer">
  <noscript><p class="jk-merknad">Generatoren trenger JavaScript.</p></noscript>
</div>

<div class="tekst opplegg opg-under">
  <h2>Slik virker det</h2>
  <ul>
    <li><strong>Tilfeldige tall med fasit.</strong> Hver oppgave lages fra en mal og et tilfeldig tall. Samme sett gir alltid de samme oppgavene, så fasiten passer til det elevene får.</li>
    <li><strong>Varianter.</strong> Med flere varianter får hver variant sine egne tall i de samme oppgavene. To varianter gir A og B til en prøve. Når du deler settet, får hver elev en tilfeldig variant (eleven kan også velge, for eksempel nummeret sitt på klasselista). Løsningsforslaget har en svaroversikt for alle variantene.</li>
    <li><strong>Gjeldende siffer.</strong> Dataene i hver oppgave har et bestemt antall gjeldende siffer. På nettet godtas svaret når det stemmer med fasiten avrundet til dette antallet. Flere siffer gir en merknad, færre siffer godtas ikke.</li>
    <li><strong>Enhet.</strong> Elevene velger enheten selv i en meny, og kan bruke prefiks (for eksempel kJ). Svaret regnes om, så 0,25 kJ og 250 J er like riktige.</li>
    <li><strong>Kjente feil.</strong> Mange oppgaver kjenner igjen vanlige feil, for eksempel sin i stedet for cos, kalkulatoren i radianer eller grader celsius i stedet for kelvin. Eleven får da en egen tilbakemelding. I flervalg blir disse feilene svaralternativene.</li>
    <li><strong>Løsningsforslag i lenken.</strong> Du velger om elevene skal kunne se løsningsforslaget. Hintene vises uansett. Lenken er ikke låst, så en elev som kan litt om nettadresser, kan finne fasiten. Bruk derfor utskrift til prøver.</li>
    <li><strong>Ingen lagring.</strong> Svarene til elevene lagres bare i nettleseren deres, ikke hos fysikklab.no. Du ser ikke hvordan elevene svarte.</li>
  </ul>
</div>
"""

def side_sett():
    return hode("Oppgavesett", "Oppgavesett fra læreren på fysikklab.no.", "Oppgavesett", robots="noindex") + """<h1 id="opg-sett-tittel">Oppgavesett</h1>

<div id="opg-app" class="opg-app" data-modus="sett">
  <noscript><p class="jk-merknad">Oppgavene trenger JavaScript.</p></noscript>
</div>
"""

def side_heldag():
    return hode("Øv til heldagsprøve", "Øv til heldagsprøve i Fysikk 1 og Fysikk 2: velg kapitlene dere har hatt, og få en prøve med del 1 uten formelsamling og del 2 med lengre oppgaver. Lever og få poeng og løsningsforslag, eller skriv ut med fasit.", "Øv til heldagsprøve", ekstra_skript="") .replace(SKRIPT, SKRIPT + ",oppgaver/begrep.js,oppgaver/prove.js") + """<h1>Øv til heldagsprøve</h1>
<p class="ingress">Velg faget og kapitlene dere har hatt, og få en øvingsprøve med to deler, som på en heldagsprøve. Del 1 har korte flervalgsoppgaver der du kan bruke kalkulator, men ikke formelsamling. Del 2 har lengre regneoppgaver der du kan bruke både formelsamling og kalkulator. Du ser ingen fasit før du har levert. Da får du poeng og fullt løsningsforslag.</p>

<div id="opg-app" class="opg-app" data-modus="heldag">
  <noscript><p class="jk-merknad">Prøven trenger JavaScript.</p></noscript>
</div>

<div class="tekst opplegg opg-under">
  <h2>Slik virker det</h2>
  <ul>
    <li><strong>Del 1</strong> har spørsmål fra <a href="../undervisningsopplegg.html">begrepstestene</a> og korte regneoppgaver med svaralternativer. Den skal løses uten formelsamling, men du kan bruke kalkulator, fordi tallene er tilfeldige. Som på eksamen i Fysikk 2 gir hvert riktig svar ½ poeng.</li>
    <li><strong>Del 2</strong> har lengre oppgaver på nivå 2 og 3. Du skriver svaret med enhet. Svaret er riktig når det stemmer med fasiten avrundet til riktig antall gjeldende siffer. Poengene følger arbeidsmengden: en regnedel gir 1–3 poeng etter hvor mange trinn løsningen har, og en deloppgave med svaralternativer gir ½ poeng. Poengene står ved hver deloppgave. Riktig verdi med for få siffer gir halve poengene.</li>
    <li><strong>Varighet.</strong> Velg hvor lang prøven skal være, fra en skoletime til fem timer som på eksamen, eller velg minuttene selv. Antallet oppgaver følger tiden: omtrent 5 minutter per oppgave i del 1 og 6 minutter per poeng i del 2. Når tiden er ute, får du beskjed, men du kan fortsette.</li>
    <li><strong>Lagring.</strong> Svarene lagres bare i nettleseren din, så du kan laste siden på nytt uten å miste dem. Ingenting sendes til fysikklab.no.</li>
    <li><strong>For lærere.</strong> Skriv ut prøven og løsningsforslaget, eller del lenken, så alle elevene får de samme oppgavene. Lenken er ikke låst, så bruk utskrift hvis prøven skal telle.</li>
  </ul>
</div>
"""

def side_eksamen():
    skript = SKRIPT.replace("oppgaver/side.js", "oppgaver/eksamen-f2.js,oppgaver/eksamen-udir.js,oppgaver/udir-v2026.js,oppgaver/udir-h2025.js,oppgaver/udir-v2025.js,oppgaver/udir-h2024.js,oppgaver/udir-v2024.js,oppgaver/udir-h2023.js,oppgaver/udir-v2023.js,oppgaver/side.js") + ",oppgaver/begrep.js,oppgaver/prove.js,oppgaver/eksamen.js"
    return hode("Eksamensøving i Fysikk 2", "Øv til eksamen i Fysikk 2 med sammensatte oppgaver som på eksamen: forsøksdata, programmering, forklar og drøft. Ta et helt sett med del 1 og del 2, eller øv på én oppgave om gangen.", "Eksamensøving i Fysikk 2").replace(SKRIPT, skript) + """<h1>Eksamensøving i Fysikk 2</h1>
<p class="ingress">Øv med sammensatte oppgaver som på eksamen: flere deloppgaver, gjerne fra flere kapitler, med forsøksdata, programmering og forklaringer. Ta et helt sett med del 1 og del 2 på tid, eller øv på én oppgave om gangen lenger ned på siden.</p>

<div id="opg-app" class="opg-app" data-modus="eksamen">
  <noscript><p class="jk-merknad">Eksamensøvingen trenger JavaScript.</p></noscript>
</div>

<section id="eks-bank" class="eks-bank" aria-labelledby="eks-bank-h"></section>

<div class="tekst opplegg opg-under">
  <h2>Slik virker det</h2>
  <ul>
    <li><strong>Del 1</strong> (2 timer) er uten hjelpemidler. Den har 20 flervalgsoppgaver fra <a href="../undervisningsopplegg.html">begrepstestene</a>, som gir ½ poeng hver, og noen korte oppgaver der tallene er valgt så du kan regne for hånd.</li>
    <li><strong>Del 2</strong> (3 timer) har sammensatte oppgaver med omtrent 34 poeng til sammen. Poengene står ved hver deloppgave. Regnesvar skriver du med enhet, og de rettes automatisk. Riktig verdi med for få gjeldende siffer gir halve poengene.</li>
    <li><strong>Forklar, vis at og programmering</strong> rettes med egenvurdering. Når du har levert, ser du løsningsforslaget og punktene i rettemanualen. Du krysser av for punktene svaret ditt har med, og får poeng for dem. Vær streng med deg selv: står det ikke i svaret, får du ikke poenget.</li>
    <li><strong>Kapitler.</strong> En oppgave er bare med når alle kapitlene den bruker, er krysset av. Har dere ikke hatt alle kapitlene ennå, blir det færre eksamensoppgaver å velge mellom, og del 2 fylles på med oppgaver fra oppgavegeneratoren.</li>
    <li><strong>Tidligere eksamener.</strong> Du kan ta en hel tidligere eksamen fra Utdanningsdirektoratet (velg den under «Sett»), eller øve på enkeltoppgaver fra den. Oppgaveteksten er hentet fra eksamenssettet, med kilde. Figurene er tegnet på nytt, og løsningsforslagene og rettemanualene er laget for fysikklab.no. Poengene for oppgave 2 og del 2 følger eksamenssettet, og hvert flervalgsspørsmål gir ½ poeng.</li>
    <li><strong>Egne oppgaver.</strong> De andre oppgavene er laget for fysikklab.no. Tallene trekkes tilfeldig, så du kan ta den samme oppgaven flere ganger med nye tall. Konstantene er de samme som i <a href="../opplegg/formelsamling.html">formelsamlingen</a>.</li>
    <li><strong>Lagring.</strong> Svarene lagres bare i nettleseren din. Ingenting sendes til fysikklab.no.</li>
    <li><strong>For lærere.</strong> Skriv ut settet og løsningsforslaget med rettemanual, eller del lenken, så alle elevene får de samme oppgavene.</li>
  </ul>
</div>
"""

def bygg(UT):
    """Skriver kildefilene til sidene i oppgaver/ i mappa UT."""
    sider = {"index": side_oversikt(), "laerer": side_laerer(), "sett": side_sett(), "heldag": side_heldag(), "eksamen": side_eksamen()}
    for fag, kap, tid, navn, beskr, lenker in TEMAER:
        sider[tid] = side_tema(fag, kap, tid, navn, beskr, lenker)
    for navn, s in sider.items():
        open(os.path.join(UT, navn + ".html"), "w", encoding="utf-8").write(s)
