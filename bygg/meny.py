# Hovedmenyen, lenkene i bunnteksten og brødsmulene. Den eneste kilden: bygg.py kjører sett() på alle sidene,
# også de håndskrevne, så en endring her slår gjennom på hele nettstedet.
#
# Hvilket punkt i menyen som er uthevet, avgjøres av hvor siden ligger. Sider i sim/, opplegg/ og programmering/ hører
# til faget i brødsmulene. aria-current er "page" på selve siden, og "true" på sidene under den.
import os, posixpath, re, sys

HER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HER)
import temasider

MENY = [("fysikk-1", "Fysikk 1"), ("fysikk-2", "Fysikk 2"), ("oppgaver/", "Oppgaver"), ("spill/", "Spill"), ("laerer/", "Til læreren")]
# Oversiktssidene, som viser alt av én type
BUNN = [("simuleringer", "Simuleringer"), ("undervisningsopplegg", "Undervisningsopplegg"), ("programmering", "Programmering")]
# Sider som hører til et annet punkt enn mappa tilsier
LAERER = {"opplegg/kompetansemaal", "avstemning/laerer", "sim/figurgenerator", "sim/kretstegner"}

NAV = re.compile(r'( *)<nav aria-label="Hovedmeny">.*?</nav>', re.S)
BUNNLENKER = re.compile(r'\n *<nav class="bunn-lenker".*?</nav>', re.S)
OM = re.compile(r'(\n *<span>© [^\n]*Om fysikklab\.no</a></span>)')
BROD = re.compile(r'<p class="brodsmuler"><a href="\.\./(?:simuleringer|undervisningsopplegg|programmering)">[^<]*</a> / (?:<a [^>]*>)?Fysikk ([12]) · ([^<]+?)(?:</a>)?</p>')
FAG = re.compile(r'<p class="brodsmuler"><a href="\.\./fysikk-([12])">')
TEMAER = {temasider.slug(t[1]) for t in temasider.TEMAER}

def brodsmuler(s):
    """«Simuleringer / Fysikk 1 · Krefter» blir «Fysikk 1 / Krefter», med lenker til fagsiden og temasiden."""
    def bytt(m):
        fag, navn = m.groups()
        tema = f'<a href="../tema/{temasider.slug(navn)}">{navn}</a>' if temasider.slug(navn) in TEMAER else navn
        return f'<p class="brodsmuler"><a href="../fysikk-{fag}">Fysikk {fag}</a> / {tema}</p>'
    return BROD.sub(bytt, s, count=1)

def aktiv(s, side):
    """(punktet i menyen siden hører til, verdien av aria-current)"""
    if side.endswith("index"): side = side[:-5]
    if side in [h for h, _ in MENY]: return side, "page"
    if side in LAERER: return "laerer/", "true"
    mappe = posixpath.dirname(side) + "/"
    if mappe in ("oppgaver/", "spill/", "laerer/"): return mappe, "true"
    m = FAG.search(s)
    return (f"fysikk-{m.group(1)}", "true") if m else ("", "")

def sett(s, sti):
    """sti: siden fra rota, for eksempel «sim/heis.html». Sider uten hovedmeny blir ikke endret."""
    if not NAV.search(s): return s
    side = sti.removesuffix(".html")
    rot = "/" if side == "404" else "../" * side.count("/")   # 404-siden vises på alle adresser, så lenkene må være absolutte
    s = brodsmuler(s)
    her, verdi = aktiv(s, side)
    punkter = "\n".join(f'        <li><a href="{rot}{h}"{f" aria-current={chr(34)}{verdi}{chr(34)}" if h == her else ""}>{n}</a></li>' for h, n in MENY)
    s = NAV.sub(lambda m: f'{m.group(1)}<nav aria-label="Hovedmeny"><ul class="meny">\n{punkter}\n      </ul></nav>', s, count=1)
    lenker = " · ".join(f'<a href="{rot}{h}">{n}</a>' for h, n in BUNN)
    return OM.sub(lambda m: f'{m.group(1)}\n      <nav class="bunn-lenker" aria-label="Alt av én type">{lenker}</nav>', BUNNLENKER.sub("", s), count=1)

def alle(ROT, skriv=True):
    """Menyen på alle sidene i nettstedet, og fagkortene på forsiden. Gir lista over sidene som ble endret."""
    endret = []
    for mappe, under, filer in os.walk(ROT):
        if mappe == ROT: under[:] = [u for u in under if u not in ("bygg", "jupyter", "jupyterlite", "node_modules") and not u.startswith(".")]
        for f in sorted(filer):
            if not f.endswith(".html"): continue
            p = os.path.join(mappe, f); sti = os.path.relpath(p, ROT)
            gammel = open(p, encoding="utf-8").read()
            ny = sett(gammel, sti)
            if sti == "index.html": ny = temasider.forside(ny)
            if ny != gammel:
                endret.append(sti)
                if skriv: open(p, "w", encoding="utf-8").write(ny)
    return endret
