# Temasidene (tema/<tema>.html) og fagsidene (fysikk-1.html og fysikk-2.html). Brukes av bygg.py, og bygges sist.
#
# En temaside samler alt om ett tema: tre steg å starte med, og så simuleringer, filmer, forsøk, oppgaver, programmering,
# repetisjon og spill. Kortene hentes fra de ferdige oversiktssidene (simuleringer, undervisningsopplegg og programmering),
# så et nytt kort der kommer med på temasiden av seg selv. Det samme gjelder:
#   - kort med data-tema="A|B" (de vises på begge temaene)
#   - sider det lenkes til i «Mer til temaet» under et tema på oversiktssidene
#   - filmer: simuleringer med <h2 id="film">
#   - oppgavene: kapitlene i oppgaver.py
#   - oppdragene: tema i LISTE i js/spill/oppdrag.js. Hvert oppdrag får sin egen lenke (spill/oppdrag?oppdrag=<id>).
# Rekkefølgen på temaene er den samme som i årsplanen. TEMAER under har det som må velges for hånd.
import html, os, re, sys

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HER)
import filmer, oppgaver

FAGNAVN = {"f1": "Fysikk 1", "f2": "Fysikk 2"}
FAGSIDE = {"f1": "fysikk-1", "f2": "fysikk-2"}

# (fag, tema, beskrivelse, start, valg). Temaet er det samme navnet som i overskriftene på oversiktssidene.
#   start  de tre stegene under «Start her»: "film:<side>" (filmen på siden), "oppgaver/<id>" eller stien til et kort
#   valg   oppgaver: kapitlene i oppgavegeneratoren, bare: bare disse oppgavene i kapittelet, uten: ikke disse,
#          ogsaa: kort som står under et annet tema på oversiktssidene, eksternt: lenker til andre nettsteder
TEMAER = [
    ("f1", "Introduksjon til fysikk", "Måling, enheter, usikkerhet og hvor stort og smått alt er.",
     ["sim/maaleusikkerhet", "opplegg/reaksjonstid", "opplegg/begrep-maling"], dict(ogsaa=["programmering/python-ekte-data", "programmering/python-monte-carlo"])),
    ("f1", "Rettlinjet bevegelse", "Fart, akselerasjon, bevegelsesgrafer og bevegelseslikningene.",
     ["sim/bevegelsesgrafer", "opplegg/g-med-mobil", "oppgaver/bevegelsesgrafer"], dict(oppgaver=["Rettlinjet bevegelse"])),
    ("f1", "Krefter", "Newtons lover, friksjon, skråplan og luftmotstand.",
     ["film:sim/rekyl", "sim/heis", "oppgaver/newtons-lover"], dict(oppgaver=["Krefter"], ogsaa=["sim/skraaplan"])),
    ("f1", "Mekanisk energi", "Arbeid, kinetisk og potensiell energi, energibevaring og effekt.",
     ["film:sim/berg-og-dal", "sim/berg-og-dal", "oppgaver/mekanisk-energi"], dict(oppgaver=["Energi"])),
    ("f1", "Bevegelsesmengde og støt", "Impuls, bevaring av bevegelsesmengde, støt og rekyl.",
     ["film:sim/rekyl", "sim/vognstot", "oppgaver/stot"], dict(oppgaver=["Bevegelsesmengde"])),
    ("f1", "Termofysikk", "Temperatur, varme, faseoverganger, gasser og varmepumper.",
     ["film:sim/varmepumpe", "sim/partikkelmodell", "oppgaver/varmekapasitet"], dict(oppgaver=["Termofysikk"])),
    ("f1", "Elektrisitet", "Ladning, spenning, strøm og energi i elektriske kretser.",
     ["film:sim/kretsbygger", "sim/kretsbygger", "oppgaver/strom-spenning"], dict(oppgaver=["Elektrisitet"], ogsaa=["opplegg/statisk-elektrisitet"])),
    ("f1", "Atommodeller", "Rutherfords forsøk, Bohrs atommodell, fotoner og spektre.",
     ["film:sim/spektre", "sim/bohr-spekter", "oppgaver/bohr"], dict(oppgaver=["Atomfysikk"])),
    ("f1", "Stråling og klima", "Stråling fra varme legemer, jordas strålingsbalanse og drivhuseffekten.",
     ["film:sim/drivhuseffekten", "sim/energibalanse", "oppgaver/energibalanse"], dict(oppgaver=["Stråling og klima"])),
    ("f1", "Kjerner og stjerner", "Atomkjerner, radioaktivitet, fusjon og livet til stjernene.",
     ["film:sim/bindingsenergi", "sim/radioaktivt-henfall", "oppgaver/kjernefysikk"],
     dict(oppgaver=["Kjernefysikk"], eksternt=[("https://www.viten.no/kjerner-og-stjerner", "Kjerner og stjerner på viten.no")])),

    ("f2", "Tenke og gjøre fysikk", "Usikkerhet, regresjon, linearisering og analyse av egne målinger.",
     ["sim/usikkerhet-beregning", "sim/linearisering", "programmering/python-regresjon"], dict(ogsaa=["programmering/python-ekte-data"])),
    ("f2", "Bevegelse og krefter i to dimensjoner", "Vektorer, kast, skråplan og krefter i flere retninger.",
     ["sim/skratt-kast", "opplegg/treff-koppen", "oppgaver/kast"], dict(oppgaver=["Bevegelse i to dimensjoner"])),
    ("f2", "Sirkelbevegelse", "Sentripetalakselerasjon, svinger, kjeglependel og loddrette sirkler.",
     ["film:sim/sirkelbevegelse", "sim/sirkelbevegelse", "oppgaver/sirkelbevegelse"], dict(oppgaver=["Sirkelbevegelse"])),
    ("f2", "Spesiell relativitetsteori", "Samtidighet, tid og lengde, bevegelsesmengde og energi nær lysfarten.",
     ["film:sim/samtidighet", "sim/lysklokke", "oppgaver/tid-og-lengde"], dict(oppgaver=["Spesiell relativitetsteori"])),
    ("f2", "Elektriske felt og krefter", "Coulombs lov, feltstyrke, spenning og ladninger som akselereres.",
     ["sim/elektrisk-felt", "opplegg/statisk-elektrisitet", "oppgaver/coulomb"], dict(oppgaver=["Elektriske felt"])),
    ("f2", "Magnetiske felt og krefter", "Kraft på ladninger og ledere, og magnetfeltet rundt strømmer.",
     ["film:sim/magnetfelt-bane", "sim/magnetfelt-bane", "oppgaver/magnetisk-kraft"], dict(oppgaver=["Magnetiske felt"])),
    ("f2", "Elektromagnetisk induksjon", "Fluks, Faradays og Lenz' lov, generatoren og transformatoren.",
     ["film:sim/generator", "sim/magnet-og-spole", "oppgaver/induksjon"], dict(oppgaver=["Elektromagnetisk induksjon"])),
    ("f2", "Gravitasjon", "Gravitasjonsloven, satellittbaner, Keplers lover og energi i gravitasjonsfeltet.",
     ["film:sim/satellittbaner", "sim/satellittbaner", "oppgaver/gravitasjonsloven"], dict(oppgaver=["Gravitasjon"], uten=["generell-relativitet"], ogsaa=["programmering/python-satellittbane", "sim/gps"])),
    ("f2", "Generell relativitetsteori", "Ekvivalensprinsippet, krumt tidrom, avbøyning av lys og klokker i gravitasjonsfelt.",
     ["film:sim/ekvivalensprinsippet", "sim/lysavboyning", "oppgaver/generell-relativitet"], dict(oppgaver=["Gravitasjon"], bare=["generell-relativitet"], ogsaa=["sim/gps"])),
    ("f2", "Kvantefysikk", "Fotoelektrisk effekt, fotoner, materiebølger og uskarphet.",
     ["film:sim/fotoelektrisk", "sim/fotoelektrisk", "oppgaver/fotoelektrisk-effekt"], dict(oppgaver=["Kvantefysikk"])),
]
# Når filmene er skjult (filmer.py), begynner temaet med simuleringen, og dette forsøket eller denne simuleringen blir steg 2
UTEN_FILM = {
    "Krefter": "opplegg/heis-mobil", "Mekanisk energi": "opplegg/sprettball-energi", "Bevegelsesmengde og støt": "opplegg/rekyl-vogner", "Termofysikk": "opplegg/varmekapasitet-vannkoker",
    "Elektrisitet": "opplegg/polspenning-batteri", "Atommodeller": "opplegg/hydrogenspekteret", "Stråling og klima": "sim/drivhuseffekten", "Kjerner og stjerner": "opplegg/terning-henfall",
    "Sirkelbevegelse": "opplegg/sentripetal-mobil", "Spesiell relativitetsteori": "sim/samtidighet", "Magnetiske felt og krefter": "opplegg/magnetfelt-mobil",
    "Elektromagnetisk induksjon": "opplegg/fallende-magnet", "Gravitasjon": "opplegg/jupiters-maner", "Generell relativitetsteori": "sim/ekvivalensprinsippet", "Kvantefysikk": "opplegg/planck-lysdioder",
}
if not filmer.SYNLIGE:
    TEMAER = [(f, n, b, [s[1], UTEN_FILM[n], s[2]] if s[0].startswith("film:") else s, v) for f, n, b, s, v in TEMAER]
# Kortene under «For hele faget» på fagsidene (fra undervisningsopplegg.html)
HELE_FAGET = {"f1": ["oppgaver/prove", "opplegg/formelsamling", "opplegg/begrep-hva-skjer-naa"],
              "f2": ["oppgaver/prove", "oppgaver/eksamen", "opplegg/formelsamling"]}

KORT = re.compile(r'<li([^>]*)>(<a class="sim-kort" href="([^"]+)">.*?</a>)</li>', re.S)
REGN_IKON = ('<svg class="sim-ikon" viewBox="0 0 120 72" aria-hidden="true"><rect class="strek-dempet" x="14" y="10" width="92" height="52" rx="4"/>'
             '<path class="strek-f1" d="M24 24H56M24 36H56M24 48H56"/><path class="strek-f2" d="M64 24H96M64 36H96M64 48H84"/></svg>')

def slug(t):
    """Samme regel som i js/filter.js, så tema/<slug> og ?tema=<slug> er like."""
    t = t.lower().replace("æ", "ae").replace("ø", "o").replace("å", "a")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

def les(ROT, sti):
    return open(os.path.join(ROT, sti + ".html"), encoding="utf-8").read()

# Oversiktene kortene hentes fra
OVERSIKTER = ("spill/index", "simuleringer", "undervisningsopplegg", "programmering")
def oversikt(ROT, side):
    """HTML-en til en oversikt, der hvert kort står i sitt eget <li>."""
    if side == "spill/index":   # kilden, for den bygde siden kan være eldre. Temaene til spillene står i data-tema.
        s = open(os.path.join(HER, "kilder/spill/index.html"), encoding="utf-8").read()
        return s.replace('<a class="sim-kort" href="', '<a class="sim-kort" href="spill/').replace("<h2>Spillene</h2>", "<h2>Fysikkspill</h2>")
    # En 3D-modell kan dele kort med simuleringen om det samme
    return re.sub(r'</a><a class="sim-kort sim-3d" (href="[^"]+")[^>]*>', r'</a></li>\n<li><a class="sim-kort" \1>', les(ROT, side))

def ren(t):
    return html.unescape(re.sub(r"<[^>]+>", "", t)).strip()

def oppdrag(ROT):
    """[(id, navn, kort tekst, [temaer])] fra js/spill/oppdrag.js"""
    js = open(os.path.join(ROT, "js/spill/oppdrag.js"), encoding="utf-8").read()
    ut = [(i, n, k, t.split("|")) for i, t, n, k in re.findall(r'id: "(\w+)", fag: "[^"]+", tema: "([^"]+)", navn: "([^"]+)",\s*kort: "([^"]+)"', js)]
    assert len(ut) == len(re.findall(r'\bid: "\w+", fag:', js)), "temasider: et oppdrag i js/spill/oppdrag.js mangler tema"
    return ut

class Samling:
    """Alle kortene på oversiktssidene, og hvilke temaer de hører til."""
    def __init__(self, ROT):
        self.ROT, self.kort, self.typ, self.tema, self.eksternt = ROT, {}, {}, {}, {}
        lenker = {}
        for side in OVERSIKTER:
            for blokk in oversikt(ROT, side).split('<div class="tema-blokk"')[1:]:
                h2 = re.search(r"<h2>(.*?)</h2>", blokk)
                navn = ren(h2.group(1)).split(" · ")[-1] if h2 else ""
                for attr, a, sti in KORT.findall(blokk):
                    self.kort.setdefault(sti, a)
                    t = re.search(r'data-type="(\w+)"', attr)
                    self.typ[sti] = t.group(1) if t else sti.split("/")[0]
                    egne = re.search(r'data-tema="([^"]+)"', attr)
                    for n in {navn, *(html.unescape(egne.group(1)).split("|") if egne else [])}: self.legg(n, sti)
                for p in re.findall(r'<p class="tema-merknad">.*?</p>', blokk, re.S):
                    for h, t in re.findall(r'<a href="([^"]+)">(.*?)</a>', p):
                        if h.startswith("http"):
                            if not any(h == x for x, _ in self.eksternt.get(navn, [])): self.eksternt.setdefault(navn, []).append((h, ren(t)))
                        else: lenker.setdefault(navn, []).append(h.split("#")[0])
        for navn, l in lenker.items():       # etterpå, så kortene i temaets egen blokk kommer først
            for sti in l:
                if sti in self.kort: self.legg(navn, sti)

    def legg(self, tema, sti):
        l = self.tema.setdefault(tema, [])
        if sti not in l: l.append(sti)

    def tittel(self, sti): return ren(re.search(r'<span class="sim-kort-tittel">(.*?)</span>', self.kort[sti], re.S).group(1))
    def tekst(self, sti): return ren(re.search(r'<span class="sim-kort-tittel">.*?</span><span>(.*?)</span>', self.kort[sti], re.S).group(1))
    def ikon(self, sti): return re.search(r"<svg.*?</svg>", self.kort[sti], re.S).group(0)

    def film(self, sti): return filmer.info(sti)      # (spørsmålet, plakaten, minutter), eller None når filmene er skjult (filmer.py)

def kort(S, sti, rot, merke=""):
    a = re.sub(r'<span class="(?:fag|type)-merke[^"]*">.*?</span>', "", S.kort[sti]).replace(f'href="{sti}"', f'href="{rot}{sti}"', 1)
    if merke: a = a.replace('<span class="sim-kort-tekst">', f'<span class="sim-kort-tekst"><span class="type-merke">{merke}</span>', 1)
    return f"  <li>{a}</li>"

def kortliste(linjer):
    return '<ul class="sim-kort-liste">\n' + "\n".join(linjer) + "\n</ul>"

def startkort(S, nr, valg, navn):
    if valg.startswith("film:"):
        sti = valg[5:]
        sporsmaal, plakat, minutter = S.film(sti)
        return (f'  <li><a href="../{sti}#film"><span class="te-bilde"><img src="../{plakat}" alt="" width="1920" height="1080"></span><span class="te-tekst">'
                f'<b>{nr}. Se filmen ({minutter} min)</b><span class="sim-kort-tittel">{sporsmaal}</span></span></a></li>')
    if valg.startswith("oppgaver/"):
        tittel = navn[valg[9:]][1]
        tekst, ikon, merke = "Nye tall hver gang, med hint og løsning.", REGN_IKON, "Regn"
    else:
        tittel, tekst, ikon = S.tittel(valg), S.tekst(valg), S.ikon(valg)
        merke = {"sim": "Prøv selv", "forsok": "Gjør et forsøk", "programmering": "Programmer", "begrepstest": "Test deg selv", "repetisjon": "Repeter"}[S.typ[valg]]
    return (f'  <li><a href="../{valg}"><span class="te-bilde">{ikon}</span><span class="te-tekst">'
            f'<b>{nr}. {merke}</b><span class="sim-kort-tittel">{html.escape(tittel, quote=False)}</span><span>{html.escape(tekst, quote=False)}</span></span></a></li>')

def innhold(S, OPPDRAG, tema):
    """Alt som hører til temaet, sortert i seksjoner."""
    fag, navn, _, start, valg = tema
    stier = [s for s in S.tema.get(navn, []) if s != "spill/oppdrag"]
    stier += [s for s in valg.get("ogsaa", []) if s not in stier]
    assert all(s in S.kort for s in stier), f"temasider: ukjent kort under {navn}"
    typ = lambda *t: [s for s in stier if S.typ[s] in t]
    kapitler = dict(oppgaver.KAPITLER_F1 if fag == "f1" else oppgaver.KAPITLER_F2)
    regn = [t for k in valg.get("oppgaver", []) for t in kapitler[k]
            if t[0] not in valg.get("uten", []) and t[0] in valg.get("bare", [t[0]])]
    kjent = {s for t in ("sim", "forsok", "okt", "programmering", "repetisjon", "begrepstest", "spill") for s in typ(t)}
    assert kjent == set(stier), f"temasider: {set(stier) - kjent} under {navn} har en type som ikke er med"
    return dict(sim=typ("sim"), film=[s for s in typ("sim") if S.film(s)], forsok=typ("forsok"), okt=typ("okt"), regn=regn, prog=typ("programmering"),
                test=typ("repetisjon") + typ("begrepstest"), spill=typ("spill"), oppdrag=[o for o in OPPDRAG if navn in o[3]],
                eksternt=S.eksternt.get(navn, []) + valg.get("eksternt", []))

def temaside(S, OPPDRAG, i):
    fag, navn, beskrivelse, start, _ = TEMAER[i]
    d = innhold(S, OPPDRAG, TEMAER[i])
    regn = {t[0]: t[:3] for t in d["regn"]}
    deler = []      # (id, overskrift, kort navn, ingress, innhold)
    sim = [s for s in d["sim"] if s not in start]
    if sim: deler.append(("utforsk", "Utforsk", "Simuleringer med oppgaver og løsningsforslag.", kortliste(kort(S, s, "../", "3D" if s.startswith("sim/3d-") else "") for s in sim)))
    film = [s for s in d["film"] if "film:" + s not in start]
    if film:
        def filmkort(s):
            sporsmaal, plakat, minutter = S.film(s)
            return (f'  <li><a href="../{s}#film"><span class="te-bilde"><img src="../{plakat}" alt="" width="1920" height="1080" loading="lazy"></span><span class="te-tekst">'
                    f'<b>Film ({minutter} min)</b><span class="sim-kort-tittel">{sporsmaal}</span></span></a></li>')
        deler.append(("filmer", "Flere filmer" if start[0].startswith("film:") else "Filmer", "", '<ul class="te-start te-filmer">\n' + "\n".join(map(filmkort, film)) + "\n</ul>"))
    fo = [s for s in d["forsok"] + d["okt"] if s not in start]
    if fo:
        begge = [s for s in fo if s in d["okt"]] and [s for s in fo if s in d["forsok"]]
        tittel = "Forsøk og økter" if begge else "Økter" if fo[0] in d["okt"] else "Forsøk"
        deler.append(("forsok", tittel, "", kortliste(kort(S, s, "../", "Økt" if begge and s in d["okt"] else "") for s in fo)))
    if regn:
        deler.append(("regn", "Regn", "Oppgaver med nye tall hver gang, med hint og løsning.", '<ul class="te-oppg">\n' + "\n".join(
            f'  <li><a href="../oppgaver/{h}"><strong>{n}</strong><span>{t}</span></a></li>' for h, n, t in regn.values()) + "\n</ul>"))
    prog = [s for s in d["prog"] if s not in start]
    if prog: deler.append(("programmer", "Programmer", "Python rett i nettleseren.", kortliste(kort(S, s, "../") for s in prog)))
    test = [s for s in d["test"] if s not in start]
    if test: deler.append(("test", "Repeter og test deg selv", "", kortliste(kort(S, s, "../") for s in test)))
    spill = [kort(S, s, "../") for s in d["spill"]]
    for oid, onavn, tekst, _ in d["oppdrag"]:
        spill.append(f'  <li><a class="sim-kort" href="../spill/oppdrag?oppdrag={oid}">{S.ikon("spill/oppdrag")}<span class="sim-kort-tekst">'
                     f'<span class="sim-kort-tittel">Oppdrag: {onavn}</span><span>{tekst}</span></span></a></li>')
    if spill: deler.append(("spill", "Spill", "", kortliste(spill)))

    ut = [f'<div class="te {fag}">', f"<h1>{navn}</h1>", f'<p class="ingress">{beskrivelse}</p>',
          '<ol class="te-start" aria-label="Start her">', *(startkort(S, n + 1, v, regn) for n, v in enumerate(start)), "</ol>",
          '<nav class="te-hopp" aria-label="På denne siden">' + "".join(f'<a href="#{h}">{t}</a>' for h, t, _, _ in deler) + "</nav>"]
    for h, t, ingress, kropp in deler:
        ut += [f'<section class="te-del" id="{h}">', f"<h2>{t}</h2>"] + ([f"<p>{ingress}</p>"] if ingress else []) + [kropp, "</section>"]
    if d["eksternt"]:
        ut.append('<p class="tema-merknad">Andre steder: ' + " · ".join(f'<a href="{h}">{t if "viten.no" in t else t + " på viten.no"}</a>' for h, t in d["eksternt"]) + "</p>")
    ut.append('<nav class="te-naboer" aria-label="Andre temaer">')
    if i and TEMAER[i - 1][0] == fag: ut.append(f'<a href="{slug(TEMAER[i - 1][1])}">← {TEMAER[i - 1][1]}</a>')
    ut.append(f'<a href="../{FAGSIDE[fag]}">Alle temaene i {FAGNAVN[fag]}</a>')
    if i + 1 < len(TEMAER) and TEMAER[i + 1][0] == fag: ut.append(f'<a href="{slug(TEMAER[i + 1][1])}">{TEMAER[i + 1][1]} →</a>')
    ut += ["</nav>", "</div>"]
    return f"""tittel: {navn} – {FAGNAVN[fag]} – fysikklab.no
beskrivelse: {navn} i {FAGNAVN[fag]}: {beskrivelse} Simuleringer, forsøk, oppgaver og repetisjon samlet på én side.
fagside: {FAGSIDE[fag]}
fag: {FAGNAVN[fag]}
tema: {navn}
script: -
---
""" + "\n".join(ut) + "\n"

def antall(d, start):
    film = {*d["film"], *(v[5:] for v in start if v.startswith("film:"))}
    def n(tall, en, flere): return [f"{tall} {en if tall == 1 else flere}"] if tall else []
    return " · ".join(n(len(d["sim"]), "simulering", "simuleringer") + n(len(film), "film", "filmer") + n(len(d["forsok"]), "forsøk", "forsøk"))

def fagside(S, OPPDRAG, fag):
    navn, annet = FAGNAVN[fag], "f2" if fag == "f1" else "f1"
    temaer = [t for t in TEMAER if t[0] == fag]
    def flis(nr, t):
        ikon = S.ikon(next(v for v in t[3] if v.startswith("sim/")))
        return (f'  <li><a class="sim-kort" href="../tema/{slug(t[1])}">{ikon}<span class="sim-kort-tekst"><span class="sim-kort-tittel">{nr}. {t[1]}</span>'
                f'<span>{t[2]}</span><span class="te-antall">{antall(innhold(S, OPPDRAG, t), t[3])}</span></span></a></li>')
    alt = [("simuleringer", "simuleringer"), ("undervisningsopplegg", "undervisningsopplegg"), ("programmering", "programmering"), ("oppgaver/", "oppgaver"), ("spill/", "spill")]
    return f"""tittel: {navn} – temaer – fysikklab.no
beskrivelse: Alle temaene i {navn}, i samme rekkefølge som i årsplanen: simuleringer, forsøk, oppgaver, repetisjon og spill samlet for hvert tema.
fagside: {FAGSIDE[fag]}
fag: {navn}
tema: Temaer
script: -
---
<div class="te {fag}" data-fagside="{fag}">
<h1>{navn}</h1>
<p class="ingress">Velg et tema. Der finner du alt om temaet på én side.</p>
<ol class="sim-kort-liste te-temaer">
{chr(10).join(flis(i + 1, t) for i, t in enumerate(temaer))}
</ol>
<section class="te-del" id="hele-faget">
<h2>For hele faget</h2>
{kortliste(kort(S, s, "../") for s in HELE_FAGET[fag])}
<p class="tema-merknad">Se alt av én type: {" · ".join(f'<a href="../{h}?fag={fag}">{t}</a>' for h, t in alt)}</p>
</section>
<nav class="te-naboer" aria-label="Det andre faget"><a href="../laerer/arsplan">Årsplan for læreren</a><a href="../{FAGSIDE[annet]}">{FAGNAVN[annet]} →</a></nav>
</div>
"""

def til_rota(s, fag):
    """lag_side.py lager sider som ligger i en mappe. Fagsidene ligger i rota, så ../ fjernes, og brødsmulene trengs ikke."""
    s = re.sub(r'\n *<p class="brodsmuler">.*?</p>', "", s, count=1).replace('href="../"', 'href="./"')
    s = re.sub(r'(href|src)="\.\./', r'\1="', s)
    # fysikk-1.html og fysikk-2.html sendte tidligere videre til simuleringssiden. Lenker med et filter gjør det fortsatt.
    videre = f"""  <script>if (/[?&](tema|sok|type)=/.test(location.search)) location.replace("simuleringer?fag={fag}" + location.search.replace(/^\\?/, "&").replace(/&fag=[^&]*/, "") + location.hash);</script>\n"""
    return s.replace('  <script src="js/tema.js"></script>\n', videre + '  <script src="js/tema.js"></script>\n', 1)

FORSIDE = re.compile(r"(<!-- fagkort -->).*?(<!-- /fagkort -->)", re.S)
def forside(s):
    """De to fagene på forsiden, med lenke til hvert tema."""
    def ett(fag, niva):
        temaer = "\n".join(f'              <li><a href="tema/{slug(t[1])}">{t[1]}</a></li>' for t in TEMAER if t[0] == fag)
        return f"""          <div class="fag-kort {fag}">
            <span class="niva">{niva}</span>
            <h3><a href="{FAGSIDE[fag]}">{FAGNAVN[fag]} <span class="pil" aria-hidden="true">→</span></a></h3>
            <ol class="fag-temaer">
{temaer}
            </ol>
          </div>"""
    return FORSIDE.sub(lambda m: "\n".join([m.group(1), '        <div class="fag">', ett("f1", "VG2"), ett("f2", "VG3"), "        </div>", "        " + m.group(2)]), s)

def bygg(ROT, UT):
    """Skriver kildefilene til UT og gir [(mappe, navn)]. Mappa er tom for fagsidene."""
    S, OPPDRAG = Samling(ROT), oppdrag(ROT)
    ut = []
    for i, t in enumerate(TEMAER):
        open(os.path.join(UT, slug(t[1]) + ".html"), "w", encoding="utf-8").write(temaside(S, OPPDRAG, i))
        ut.append(("tema", slug(t[1])))
    for fag in FAGNAVN:
        open(os.path.join(UT, FAGSIDE[fag] + ".html"), "w", encoding="utf-8").write(fagside(S, OPPDRAG, fag))
        ut.append(("", FAGSIDE[fag]))
    return ut
