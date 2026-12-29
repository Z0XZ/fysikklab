#!/usr/bin/env python3
# Lager søkeindeksen (sok.json), sitemap.xml og robots.txt for hele fysikklab.no.
# Kjøres av bygg.py etter byggingen, men kan også kjøres alene: python3 bygg/indeks.py
# Med alle sidene menes alle .html-filer i repoet unntatt jupyter/, jupyterlite/, bygg/ og elevark/, sider med
# robots: noindex og sider som bare sender videre (meta refresh). Håndskrevne sider kommer altså også med.
import os, re, json, subprocess, html, datetime
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spilltips import sett_inn as spilltips
from html.parser import HTMLParser

HER = os.path.dirname(os.path.abspath(__file__))
ROT = os.path.dirname(HER)
DOMENE = "https://fysikklab.no/"
UTELAT = ("jupyter/", "jupyterlite/", "bygg/", "elevark/", "node_modules/", "js/")

class Les(HTMLParser):
    """Henter tittel, beskrivelse, robots, h1, h2/h3, brødsmuler og ingress fra en side."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.f = {"title": "", "h1": "", "h": [], "brod": "", "ingress": "", "desc": "", "robots": "", "refresh": False}
        self.stakk = []   # åpne elementer vi samler tekst fra: (felt, tag)
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == "meta":
            n = (a.get("name") or "").lower()
            if n == "description": self.f["desc"] = a.get("content", "")
            if n == "robots": self.f["robots"] = a.get("content", "")
            if (a.get("http-equiv") or "").lower() == "refresh": self.f["refresh"] = True
            return
        kl = (a.get("class") or "").split()
        felt = None
        if tag == "title": felt = "title"
        elif tag == "h1": felt = "h1"
        elif tag in ("h2", "h3"): felt = "h"
        elif tag == "p" and "brodsmuler" in kl: felt = "brod"
        elif tag == "p" and "ingress" in kl and not self.f["ingress"]: felt = "ingress"
        if felt: self.stakk.append([felt, tag, ""])
    def handle_endtag(self, tag):
        if self.stakk and self.stakk[-1][1] == tag:
            felt, _, tekst = self.stakk.pop()
            tekst = re.sub(r"\s+", " ", tekst).strip()
            if felt == "h": self.f["h"].append(tekst)
            elif not self.f[felt]: self.f[felt] = tekst
    def handle_data(self, d):
        if self.stakk: self.stakk[-1][2] += d

def sider():
    ut = subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard", "*.html"], cwd=ROT, capture_output=True, text=True).stdout.split()
    return sorted(set(s for s in ut if not s.startswith(UTELAT) and os.path.exists(os.path.join(ROT, s))))

def adresse(sti):
    """sim/heis.html → sim/heis, joulekalender/index.html → joulekalender/, index.html → (tom)"""
    if sti == "index.html": return ""
    if sti.endswith("/index.html"): return sti[:-len("index.html")]
    return sti[:-5]

KANON = re.compile(r'<link rel="canonical" href="[^"]*">')
def kanonisk(s, sti):
    """Setter inn (eller retter) <link rel="canonical"> med adressen uten .html, så Google ikke ser sim/heis,
    sim/heis.html og ?parametere som ulike sider. Sider med noindex eller meta refresh får ingen."""
    hode = s.split("</head>", 1)[0]
    if re.search(r'<meta name="robots" content="[^"]*noindex', hode, re.I) or re.search(r'http-equiv="refresh"', hode, re.I):
        return s
    tag = f'<link rel="canonical" href="{DOMENE}{adresse(sti)}">'
    if KANON.search(hode): return KANON.sub(tag, s, count=1)
    i = s.find("</head>")
    if i < 0: return s
    linje = s.rfind("\n", 0, i) + 1
    if s[linje:i].strip() == "": return s[:linje] + "  " + tag + "\n" + s[linje:]
    return s[:i] + tag + s[i:]

def seksjon(sti):
    if sti.startswith("sim/"): return "Simulering"
    if sti.startswith("opplegg/begrep-"): return "Begrepstest"
    if sti.startswith("opplegg/repetisjon-"): return "Repetisjon"
    if sti.startswith("opplegg/formelsamling"): return "Formelsamling"
    if sti.startswith("opplegg/kompetansemaal"): return "Kompetansemål"
    if sti.startswith("opplegg/"): return "Undervisningsopplegg"
    if sti.startswith("programmering/"): return "Programmering"
    if sti.startswith("joulekalender/"): return "Joulekalender"
    if sti.startswith("avstemning/"): return "Avstemning"
    if sti.startswith("tema/"): return "Tema"
    return "Oversikt"

def endret_dato(sti, skitne):
    """Datoen for siste commit som endret fila. Filer som er endret siden, får dagens dato."""
    if sti in skitne: return datetime.date.today().isoformat()
    d = subprocess.run(["git", "log", "-1", "--format=%cs", "--", sti], cwd=ROT, capture_output=True, text=True).stdout.strip()
    return d or datetime.date.today().isoformat()

def lag():
    status = subprocess.run(["git", "status", "--porcelain", "--untracked-files=all"], cwd=ROT, capture_output=True, text=True).stdout
    skitne = {l[3:].strip().strip('"') for l in status.splitlines()}
    indeks, kart = [], []
    for sti in sider():
        tekst = open(os.path.join(ROT, sti), encoding="utf-8").read()
        ny = kanonisk(spilltips(tekst, sti), sti)
        if ny != tekst: open(os.path.join(ROT, sti), "w", encoding="utf-8").write(ny)
        p = Les(); p.feed(ny)
        f = p.f
        if "noindex" in f["robots"].lower() or f["refresh"]: continue
        u = adresse(sti)
        kart.append((DOMENE + u, endret_dato(sti, skitne)))
        rein = re.sub(r"\s+[–|-]\s+fysikklab\.no$", "", f["title"])
        tittel = rein if seksjon(sti) == "Oversikt" or not f["h1"] else f["h1"]
        brod = f["brod"].split("/", 1)[-1].strip() if "/" in f["brod"] else ""
        if re.match(r"Fysikk [12] /", f["brod"]) and seksjon(sti) != "Tema": brod = f["brod"].replace(" / ", " · ", 1)   # vises i søket
        fag = "F1" if "Fysikk 1" in f["brod"] else "F2" if "Fysikk 2" in f["brod"] else ""
        overskrifter = [h for h in f["h"] if h and h not in ("Til læreren", "Oppgaver", "Løsningsforslag")]
        indeks.append({
            "u": u, "t": tittel, "d": f["desc"], "s": seksjon(sti), "f": fag, "tema": brod,
            "k": (" · ".join(overskrifter) + " " + f["ingress"])[:700].strip(),
        })
    json.dump(indeks, open(os.path.join(ROT, "sok.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(ROT, "sitemap.xml"), "w", encoding="utf-8") as ut:
        ut.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for url, dato in kart:
            ut.write(f"  <url><loc>{html.escape(url)}</loc><lastmod>{dato}</lastmod></url>\n")
        ut.write("</urlset>\n")
    open(os.path.join(ROT, "robots.txt"), "w", encoding="utf-8").write(f"User-agent: *\nAllow: /\n# JupyterLite er en app uten innhold å indeksere; Google finner ellers interne filer som gir 404\nDisallow: /jupyter/\nDisallow: /jupyterlite/\n\nSitemap: {DOMENE}sitemap.xml\n")
    return len(indeks)

if __name__ == "__main__":
    print(f"sok.json og sitemap.xml: {lag()} sider")
