# Lenkesjekk for hele nettstedet: døde interne lenker, lenker til mapper uten / og interne lenker med .html,
# og at alle adressene i sitemap.xml finnes. Avslutter med feilkode hvis noe er galt.
import collections, os, re, sys
from urllib.parse import unquote, urljoin, urlparse

ROT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROT)
sider = [os.path.join(d, f)[2:] for d, ds, fs in os.walk(".") for f in fs if f.endswith(".html")
         and not d.startswith(("./jupyterlite", "./jupyter", "./bygg", "./node_modules", "./.git"))]

def finnes(sti):
    s = sti.lstrip("/")
    if s == "": return "index.html"
    if s.endswith("/"): return s + "index.html" if os.path.isfile(s + "index.html") else None
    if os.path.isfile(s): return s
    if os.path.isfile(s + ".html"): return s + ".html"
    if os.path.isdir(s) and os.path.isfile(s + "/index.html"): return "MAPPE"
    return None

kat = collections.defaultdict(collections.Counter)
for side in sider:
    tekst = open(side, encoding="utf-8", errors="ignore").read()
    url = "https://fysikklab.no/" + side
    for h in re.findall(r'<a\b[^>]*href="([^"#][^"]*)"', tekst):
        if h.startswith(("mailto:", "javascript:", "tel:", "data:")) or "${" in h: continue
        a = urlparse(urljoin(url, h))
        if a.netloc not in ("fysikklab.no", "www.fysikklab.no"): continue
        r = finnes(unquote(a.path))
        if r is None: kat["død lenke"][f"{side} → {h}"] += 1
        elif r == "MAPPE": kat["mappe uten /"][f"{side} → {h}"] += 1
        elif a.path.endswith(".html"): kat["intern lenke med .html"][f"{side} → {h}"] += 1
for l in re.findall(r"<loc>https://fysikklab.no(/[^<]*)</loc>", open("sitemap.xml").read()):
    r = finnes(l)
    if r is None or r == "MAPPE": kat["feil i sitemap.xml"][l] += 1

for k, c in kat.items():
    print(f"  FEIL: {k}: {sum(c.values())}")
    for x in list(c)[:15]: print("    ", x)
print(f"lenker: {len(sider)} sider sjekket, " + ("OK" if not kat else f"{sum(sum(c.values()) for c in kat.values())} feil"))
sys.exit(1 if kat else 0)
