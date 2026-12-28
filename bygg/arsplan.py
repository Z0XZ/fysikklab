# Lærersiden laerer/arsplan.html: en veiledende årsplan for Fysikk 1 og Fysikk 2 med ressurser per uke. Brukes av bygg.py.
#
# Rekkefølgen og antall uker per kapittel følger tempoplanene til læreverket Kraft (bare rekkefølge og tid, ikke innhold).
# Navnene, kompetansemålene og ressursene er fysikklab.no sine egne. Ressursene hentes fra de ferdige oversiktssidene
# (simuleringer, undervisningsopplegg, programmering og spillblokka) og fra temaene i oppgavegeneratoren (oppgaver.py),
# så nye kort kommer med i planen av seg selv. Derfor bygges siden sist, etter de andre.
#
# Hver enhet i planen:
#   navn       det som står i planen
#   uker       veiledende antall undervisningsuker (læreren kan endre det på siden)
#   kap        nummeret til kapittelet i Kraft (None for oppstart, vurdering og eksamen)
#   blokker    temablokkene på oversiktssidene ressursene hentes fra («Fysikk 1 · <blokk>»)
#   oppgaver   kapitlene i oppgavegeneratoren (KAPITLER_F1/F2 i oppgaver.py)
#   km         kompetansemålene (indekser i F1/F2 i kompetansemaal.py)
#   vurdering  forslag til vurdering den siste uka i enheten (vises bare for læreren)
#   type       tema (standard), oppstart, vurdering (repetisjon av enhetene i «dekker»), eksamen eller fyll
#              (fyll tar resten av ukene fram til siste skoleuke)
#   lenker     faste lenker (sti, tittel, type), for eksempel til prøvesidene
# Læreren kan låse vurderingene til en uke og legge inn egne prøver. Da skalerer js/arsplan.js temaene foran prøven,
# så pensum er ferdig uka før. pk (kapitlene på «Lag prøve») brukes i lenken til prøven.
# Js-koden i js/arsplan.js fordeler ressursene på ukene og plasserer ukene i kalenderen.
import html, json, os, re, sys

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HER)
import kompetansemaal, oppgaver, temasider

REP = {"type": "vurdering", "uker": 1}

F1 = [
    {"navn": "Oppstart", "type": "oppstart", "uker": 1, "tekst": "Bli kjent, sikkerhet på laben og hvordan dere jobber i faget."},
    {"navn": "Introduksjon til fysikk", "kap": 1, "uker": 1, "blokker": ["Introduksjon til fysikk"], "km": [0, 1]},
    {"navn": "Rettlinjet bevegelse", "kap": 2, "uker": 4, "blokker": ["Rettlinjet bevegelse"], "oppgaver": ["Rettlinjet bevegelse"], "km": [3, 5], "vurdering": "kapittel 1–2"},
    {"navn": "Krefter", "kap": 3, "uker": 5, "blokker": ["Krefter"], "oppgaver": ["Krefter"], "km": [4, 5], "vurdering": "kapittel 1–3"},
    {"navn": "Mekanisk energi", "kap": 4, "uker": 3, "blokker": ["Mekanisk energi"], "oppgaver": ["Energi"], "km": [4, 7]},
    {"navn": "Bevegelsesmengde og støt", "kap": 5, "uker": 2, "blokker": ["Bevegelsesmengde og støt"], "oppgaver": ["Bevegelsesmengde"], "km": [6]},
    dict(REP, navn="Halvårsvurdering", dekker=[1, 2, 3, 4, 5]),
    {"navn": "Termofysikk", "kap": 6, "uker": 3, "blokker": ["Termofysikk"], "oppgaver": ["Termofysikk"], "km": [9, 7], "vurdering": "kapittel 4–6"},
    {"navn": "Elektrisitet", "kap": 7, "uker": 4, "blokker": ["Elektrisitet"], "oppgaver": ["Elektrisitet"], "km": [8], "vurdering": "kapittel 5–7"},
    {"navn": "Atommodeller", "kap": 8, "uker": 2, "blokker": ["Atommodeller"], "oppgaver": ["Atomfysikk"], "km": [12]},
    {"navn": "Stråling og klima", "kap": 9, "uker": 3, "blokker": ["Stråling og klima"], "oppgaver": ["Stråling og klima"], "km": [10, 11, 2]},
    dict(REP, navn="Repetisjon og vurdering", dekker=[8, 9, 10]),
    {"navn": "Kjerner og stjerner", "kap": 10, "uker": 3, "blokker": ["Kjerner og stjerner"], "oppgaver": ["Kjernefysikk"], "km": [13]},
    dict(REP, navn="Helårsvurdering", dekker=[1, 2, 3, 4, 5, 7, 8, 9, 10, 12]),
    {"navn": "Utforske og vurdere med fysikk", "kap": 11, "uker": 1, "km": [0, 1, 2],
     "tekst": "Et lite prosjekt der elevene planlegger et forsøk eller lager en modell, og vurderer påstander om energi og klima.",
     "lenker": [("programmering/python-ekte-data", None, "Programmering"), ("programmering/python-regresjon", None, "Programmering")]},
    {"navn": "Ekstra tid, repetisjon og muntlig eksamen", "type": "fyll", "uker": 3, "dekker": [1, 2, 3, 4, 5, 7, 8, 9, 10, 12],
     "tekst": "Buffer til det som tok lengre tid enn planlagt, repetisjon og muntlig eksamen."},
]

F2 = [
    {"navn": "Oppstart", "type": "oppstart", "uker": 1, "tekst": "Repetisjon av det viktigste fra Fysikk 1 og hvordan dere jobber i faget."},
    {"navn": "Tenke og gjøre fysikk", "kap": 1, "uker": 1, "blokker": ["Tenke og gjøre fysikk"], "km": [0, 2, 1]},
    {"navn": "Bevegelse og krefter i to dimensjoner", "kap": 2, "uker": 4, "blokker": ["Bevegelse og krefter i to dimensjoner"], "oppgaver": ["Bevegelse i to dimensjoner"], "km": [3, 2]},
    dict(REP, navn="Repetisjon og vurdering", dekker=[1, 2]),
    {"navn": "Sirkelbevegelse", "kap": 3, "uker": 3, "blokker": ["Sirkelbevegelse"], "oppgaver": ["Sirkelbevegelse"], "km": [4], "vurdering": "kapittel 1–3"},
    {"navn": "Spesiell relativitetsteori", "kap": 4, "uker": 3, "blokker": ["Spesiell relativitetsteori"], "oppgaver": ["Spesiell relativitetsteori"], "km": [9, 1]},
    {"navn": "Elektriske felt og krefter", "kap": 5, "uker": 3, "blokker": ["Elektriske felt og krefter"], "oppgaver": ["Elektriske felt"], "km": [5]},
    dict(REP, navn="Halvårsvurdering", dekker=[1, 2, 4, 5, 6]),
    {"navn": "Magnetiske felt og krefter", "kap": 6, "uker": 2, "blokker": ["Magnetiske felt og krefter"], "oppgaver": ["Magnetiske felt"], "km": [5]},
    {"navn": "Elektromagnetisk induksjon", "kap": 7, "uker": 3, "blokker": ["Elektromagnetisk induksjon"], "oppgaver": ["Elektromagnetisk induksjon"], "km": [7, 8], "vurdering": "kapittel 5–7"},
    {"navn": "Gravitasjon og generell relativitetsteori", "kap": 8, "uker": 4, "blokker": ["Gravitasjon", "Generell relativitetsteori"], "oppgaver": ["Gravitasjon"], "km": [5, 6, 9], "vurdering": "kapittel 4 og 8"},
    {"navn": "Kvantefysikk", "kap": 9, "uker": 3, "blokker": ["Kvantefysikk"], "oppgaver": ["Kvantefysikk"], "km": [10]},
    dict(REP, navn="Helårsvurdering", dekker=[1, 2, 4, 5, 6, 8, 9, 10, 11]),
    {"navn": "Utforske og vurdere med fysikk", "kap": 10, "uker": 2, "km": [11, 1, 2],
     "tekst": "Elevene utforsker en selvvalgt problemstilling, teoretisk eller praktisk, og presenterer den.",
     "lenker": [("programmering/python-ekte-data", None, "Programmering"), ("programmering/python-monte-carlo", None, "Programmering")]},
    {"navn": "Eksamensøving", "type": "eksamen", "uker": 1, "dekker": [1, 2, 4, 5, 6, 8, 9, 10, 11],
     "tekst": "Repetisjon og øving med tidligere eksamener. Del 1 er uten hjelpemidler, del 2 med.",
     "lenker": [("oppgaver/eksamen", "Tidligere eksamener i Fysikk 2", "Eksamen"), ("oppgaver/prove", "Lag prøve: øv på eksamen", "Prøve")]},
    {"navn": "Skriftlig eksamen", "type": "eksamen", "uker": 2, "dekker": [1, 2, 4, 5, 6, 8, 9, 10, 11],
     "tekst": "Skriftlig eksamen i Fysikk 2 er i løpet av disse ukene. Sjekk datoen i eksamensplanen hos Udir.",
     "lenker": [("oppgaver/eksamen", "Tidligere eksamener i Fysikk 2", "Eksamen"), ("oppgaver/prove", "Lag prøve: øv på eksamen", "Prøve")]},
    {"navn": "Muntlig eksamen og avslutning", "type": "fyll", "uker": 3, "tekst": "Muntlig eksamen for dem som kommer opp, og avslutning av faget."},
]

SIDER = ["simuleringer.html", "undervisningsopplegg.html", "programmering.html"]
OPPLEGGTYPE = {"forsok": "Forsøk", "okt": "Økt", "repetisjon": "Repetisjon", "begrepstest": "Begrepstest"}

def kort_i_blokker(ROT):
    """{("f1", "Krefter"): [(sti, tittel, type)], ("spill", ...)}: kortene på oversiktssidene, i rekkefølgen på sidene."""
    ut = {}
    oppdrag = temasider.oppdrag(ROT)
    for side in SIDER:
        s = open(os.path.join(ROT, side), encoding="utf-8").read()
        for blokk in s.split('<div class="tema-blokk"')[1:]:
            h2 = re.search(r"<h2>(.*?)</h2>", blokk)
            if not h2: continue
            overskrift = html.unescape(h2.group(1))
            for attr, sti, tittel in re.findall(r'<li([^>]*)><a class="sim-kort" href="([^"]+)">.*?<span class="sim-kort-tittel">(.*?)</span>', blokk, re.S):
                tittel = html.unescape(re.sub(r"<[^>]+>", "", tittel)).strip()
                sti = sti.replace(".html", "")
                if sti.startswith("sim/"): typ = "Simulering"
                elif sti.startswith("programmering/"): typ = "Programmering"
                elif sti.startswith("spill/"): typ = "Spill"
                else:
                    m = re.search(r'data-type="(\w+)"', attr)
                    typ = OPPLEGGTYPE.get(m.group(1), "Opplegg") if m else "Opplegg"
                if overskrift == "Fysikkspill":
                    fag = re.search(r'data-fag="(\w+)"', attr).group(1)
                    for t in re.search(r'data-tema="([^"]+)"', attr).group(1).split("|"):
                        for f in (["f1", "f2"] if fag == "begge" else [fag]):
                            # Hvert oppdrag har sin egen lenke, så temaet får det oppdraget som handler om det
                            nye = [(f"{sti}?oppdrag={i}", "Oppdrag: " + n, typ) for i, n, _, temaer in oppdrag if t in temaer] if sti == "spill/oppdrag" else [(sti, tittel, typ)]
                            ut.setdefault((f, t), []).extend(nye)
                elif " · " in overskrift:
                    fagnavn, t = overskrift.split(" · ", 1)
                    f = {"Fysikk 1": "f1", "Fysikk 2": "f2"}[fagnavn]
                    ut.setdefault((f, t), []).append((sti, tittel, typ))
    return ut

def tittel(ROT, sti):
    s = open(os.path.join(ROT, sti + ".html"), encoding="utf-8").read()
    return html.unescape(re.sub(r"<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S).group(1))).strip()

def enheter(fag, plan, ROT, kort):
    mal = kompetansemaal.F1 if fag == "f1" else kompetansemaal.F2
    kapitler = dict(oppgaver.KAPITLER_F1 if fag == "f1" else oppgaver.KAPITLER_F2)
    ut = []
    for e in plan:
        ress, sett = [], set()
        def legg(sti, t, typ):
            if sti in sett: return
            assert os.path.exists(os.path.join(ROT, sti.split("?")[0] + ".html")), f"årsplan: {sti} finnes ikke"
            sett.add(sti); ress.append({"h": sti, "t": t or tittel(ROT, sti), "type": typ})
        for sti, t, typ in e.get("lenker", []): legg(sti, t, typ)
        for b in e.get("blokker", []):
            assert (fag, b) in kort, f"årsplan: fant ikke blokka «{b}» i {fag}"
            for sti, t, typ in kort[(fag, b)]: legg(sti, t, typ)
        for k in e.get("oppgaver", []):
            for tid, navn, *_ in kapitler[k]: legg("oppgaver/" + tid, "Oppgaver: " + navn, "Oppgaver")
        # pk: kapitlene på «Lag prøve» (oppgaver/prove) som hører til temaet. Kapittel 1 har bare begrepsspørsmålene om målinger.
        pk = e.get("oppgaver", []) or (["Målinger og usikkerhet"] if e.get("kap") == 1 else [])
        d = {"navn": e["navn"], "type": e.get("type", "tema"), "uker": e["uker"],
             "km": [mal[i][0] for i in e.get("km", [])], "ressurser": ress, "pk": pk}
        for n in ("kap", "tekst", "vurdering", "dekker"):
            if n in e: d[n] = e[n]
        ut.append(d)
    for e in ut:
        for i in e.get("dekker", []): assert ut[i]["type"] == "tema", (fag, e["navn"], i)
    return ut

def bygg(ROT, UT):
    kort = kort_i_blokker(ROT)
    data = {"f1": enheter("f1", F1, ROT, kort), "f2": enheter("f2", F2, ROT, kort)}
    js = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    side = f"""tittel: Årsplan for Fysikk 1 og Fysikk 2 – fysikklab.no
beskrivelse: Veiledende årsplan for Fysikk 1 og Fysikk 2 med kompetansemål og ressurser fra fysikklab.no for hver uke. Velg startuke og ferier, og del ukens eller månedens plan med elevene.
fagside: laerer/
fag: Til læreren
tema: Årsplan
script: jk-api.js,arsplan.js
meny: laerer/
---
<h1>Årsplan</h1>
<p class="ingress arsplan-laerer">En veiledende plan for skoleåret, med kompetansemål og ressurser fra fysikklab.no for hver uke. Tilpass startuka, feriene og antall uker per tema, og del ukens eller månedens plan med elevene.</p>
<p class="ingress arsplan-elev" hidden>Planen for faget, med ressurser fra fysikklab.no for hver uke. Læreren din kan ha gjort endringer i timene.</p>

<div id="arsplan" class="arsplan">
  <noscript><p class="jk-merknad">Årsplanen trenger JavaScript.</p></noscript>
</div>

<div class="tekst opplegg arsplan-laerer">
  <h2>Om planen</h2>
  <p>Rekkefølgen og antall uker per tema følger kapitlene i læreverket Kraft (Fysikk 1 og Fysikk 2), slik at planen passer for dem som bruker den boka. Bruker dere en annen bok, kan dere endre antall uker per tema under «Tilpass planen». Ukeantallene er bare veiledende. Kompetansemålene er fra <a href="https://www.udir.no/lk20/fys01-02">læreplanen i fysikk</a> (FYS01-02). Hvilke mål og ressurser som hører til hvert tema, er vår egen vurdering. Se også <a href="../opplegg/kompetansemaal">ressurser etter kompetansemål</a>.</p>
  <p>Feriene er forslag: høstferie i uke 40, juleferie, vinterferie i uke 8 og påske. Skolerutene varierer mellom fylkene, så sjekk dem og endre ukene. Innstillingene lagres i nettleseren og står i adressen, så du kan lagre lenken eller dele den med en kollega.</p>
  <p>«Del med elevene» lager en lenke uten innstillingene og lærernotatene. Lenken til «Denne uken» eller «Denne måneden» viser alltid uka eller måneden eleven åpner den, så du kan legge den fast i læringsplattformen.</p>
  <h2>Prøver</h2>
  <p>Under «Tilpass planen» kan du låse vurderingene i planen til en uke, for eksempel halvårsvurderingen til uke 50, eller legge inn egne prøver. Hele prøveuka er satt av til prøven. Temaene før prøven får flere eller færre uker, så pensum er ferdig uka før, og tabellen viser hvilke temaer som er tilpasset. En kapittelprøve «midt i et tema» tar bare uka si. Hver prøve får en lenke til «Lag prøve» med pensum ferdig krysset av, og elevene ser prøven og pensum i planen sin.</p>
  <h2>Lagre planen</h2>
  <p>«Lagre planen» gir planen en kode, for eksempel K7X2QM, og den lagres på serveren til fysikklab.no. Da ser elevene alltid den siste versjonen, og du kan skrive en kort melding til elevene for hver uke, for eksempel «Prøve torsdag». Du trenger ingen konto. I stedet får du en redigeringslenke. Den huskes i nettleseren du lagret med, og med den kan du endre planen fra en annen maskin. Mister du den, kan du ikke endre planen, men du kan lage en ny.</p>
  <p>Alle som har koden, kan lese planen. Ikke skriv elevnavn eller andre personopplysninger i navnet eller meldingene. Planer som ingen har åpnet på to år, kan bli slettet.</p>
</div>
<script type="application/json" id="arsplan-data">{js}</script>
"""
    open(os.path.join(UT, "arsplan.html"), "w", encoding="utf-8").write(side)
