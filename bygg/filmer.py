#!/usr/bin/env python3
# Fagfilmene med tale: én bryter for om de vises på nettsiden, og siden laerer/filmer der alle ligger til gjennomsyn.
#
# SYNLIGE = False  Filmene er i en testfase. De er borte fra simuleringssidene, temasidene, oppleggene og Nytt, og finnes bare på laerer/filmer.
#                  Den siden er ikke lenket fra noe sted og er skjult for søkemotorer (noindex), men alle som har adressen, kan åpne den.
# SYNLIGE = True   Alt kommer tilbake der det sto. Bygg sidene etterpå: python3 bygg/bygg.py
#
# Filmdelene ligger i kilder/filmer/<film>.html og skrives av blender/film_side.py (spole.html er skrevet for hånd). På sidene står det bare
#   <!-- film:rekyl -->  <!-- /film -->        hele filmdelen kommer inn mellom disse
#   <!--film: med <a …>film</a> -->            en lenke eller et ord om filmen. Vises som <!--film-->…<!--/film--> når filmene er synlige
# Dette gjelder ikke klippene uten lyd i film/klipp/ (avstemning) og filmene i spillet Siste dråpe.
import os, re, textwrap

SYNLIGE = False
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); MAPPE = os.path.join(HER, "kilder", "filmer")
# (film, siden den hører til), i samme rekkefølge som temaene i årsplanen
FILMER = {
    "Fysikk 1": [("motkraft", "sim/rekyl"), ("energi", "sim/berg-og-dal"), ("varmepumpe", "sim/varmepumpe"), ("strom", "sim/kretsbygger"), ("spekter", "sim/spektre"),
                 ("drivhus", "sim/drivhuseffekten"), ("masse", "sim/bindingsenergi"), ("halvering", "sim/radioaktivt-henfall"), ("stjerne", "sim/hr-diagram")],
    "Fysikk 2": [("utover", "sim/sirkelbevegelse"), ("samtidig", "sim/samtidighet"), ("partikkel", "sim/magnetfelt-bane"), ("spole", "sim/generator"), ("vektlos", "sim/satellittbaner"),
                 ("ekvivalens", "sim/ekvivalensprinsippet"), ("gps", "sim/gps"), ("hull", "sim/lysavboyning"), ("foto", "sim/fotoelektrisk"), ("spalte", "sim/dobbeltspalte")],
}
PAA = {side: film for l in FILMER.values() for film, side in l}

def del_(film): return open(os.path.join(MAPPE, film + ".html"), encoding="utf-8").read().rstrip("\n")

def info(side):
    """(spørsmålet, plakaten, minutter) for filmen på siden, eller None når den ikke har noen eller filmene er skjult"""
    if not SYNLIGE or side not in PAA: return None
    s = del_(PAA[side]); tid = re.search(r"varer i (\d+) minutt(?:er)?(?: og (\d+) sekunder)?", s)
    return re.search(r'<h2 id="film">Film: (.*?)</h2>', s).group(1), re.search(r'poster="\.\./(film/[^"]+)"', s).group(1), round(int(tid.group(1)) + int(tid.group(2) or 0) / 60)

def sett(s):
    """Setter inn eller tar bort filmene på en ferdig side. Kan kjøres flere ganger."""
    def blokk(m): return f"{m[1]}<!-- film:{m[2]} -->\n" + (textwrap.indent(del_(m[2]), m[1]) + "\n" if SYNLIGE else "") + f"{m[1]}<!-- /film -->"
    s = re.sub(r"( *)<!-- film:([a-z]+) -->\n.*?<!-- /film -->", blokk, s, flags=re.S)
    s = re.sub(r"<!--film:(.*?)-->", r"<!--film-->\1<!--/film-->", s) if SYNLIGE else re.sub(r"<!--film-->(.*?)<!--/film-->", r"<!--film:\1-->", s)
    if "<!-- film:" in s:
        js = '  <script src="../js/film.js"></script>\n'; s = s.replace(js, "")
        if SYNLIGE: s = s.replace("</body>", js + "</body>")
    return s

def handskrevne(skriv=True):
    """Sidene som ikke bygges fra kilder/. Gir lista over dem som ble endret."""
    ut = []
    for mappe in ("sim", "opplegg"):
        for f in sorted(os.listdir(os.path.join(ROT, mappe))):
            sti = os.path.join(ROT, mappe, f)
            if not f.endswith(".html") or os.path.exists(os.path.join(HER, "kilder", mappe, f)): continue
            a = open(sti, encoding="utf-8").read()
            if "<!-- film:" not in a and "<!--film" not in a: continue
            b = sett(a)
            if a != b:
                ut.append(f"{mappe}/{f}")
                if skriv: open(sti, "w", encoding="utf-8").write(b)
    return ut

def bygg(utmappe):
    """laerer/filmer: alle filmene på én side, til gjennomsyn"""
    assert all(os.path.exists(os.path.join(ROT, "film", f + e)) for l in FILMER.values() for f, _ in l for e in (".mp4", "-en.mp4", ".webp")), "filmer.py: en film mangler"
    antall = sum(map(len, FILMER.values()))
    ut = [f"""tittel: Filmene til gjennomsyn – fysikklab.no
beskrivelse: {antall} filmer om fysikk, i en testfase.
robots: noindex
fagside: laerer/index.html
fag: Til læreren
tema: Filmene
script: film.js
---
<h1>Filmene til gjennomsyn</h1>
<p class="ingress">{antall} animasjoner i 3D på rundt to minutter hver, med norsk og engelsk tale.</p>
<p class="jk-merknad"><strong>Testfase:</strong> Filmene er ikke ferdig kvalitetssikret, og de er derfor tatt bort fra resten av nettsiden. Stemmene er datagenerert. Innholdet kan bli endret, lest inn på nytt eller fjernet.</p>"""]
    titler = {f: re.search(r'<h2 id="film">Film: (.*?)</h2>', del_(f)).group(1) for l in FILMER.values() for f, _ in l}
    for fag, l in FILMER.items(): ut.append(f"<h2>{fag}</h2>\n<ol>\n" + "\n".join(f'  <li><a href="#{f}">{titler[f]}</a></li>' for f, _ in l) + "\n</ol>")
    for fag, l in FILMER.items():
        for f, side in l:
            s = del_(f).replace('<h2 id="film">Film: ', f'<h2 id="{f}">'); assert f'id="{f}"' in s
            s = re.sub(r"<p>(?:[^<]*? )?((?:Filmen|Den) varer i .*?</p>)", lambda m: f'<p>{fag}. Hører til <a href="../{side}">{side_tittel(side)}</a>. {m[1]}', s, count=1)
            ut.append(f'<section class="film-gjennomsyn">\n{textwrap.indent(s, "  ")}\n</section>')
    open(os.path.join(utmappe, "filmer.html"), "w", encoding="utf-8").write("\n".join(ut) + "\n")

def side_tittel(side): return re.sub(r"<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", open(os.path.join(ROT, side + ".html"), encoding="utf-8").read(), re.S).group(1)).strip()
