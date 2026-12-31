#!/usr/bin/env python3
"""Lager bildene til Blyrommet, rom 4 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet).

    python3 bygg/laas_bly.py BILDEMAPPE     gjør bildene fra blender/laas_bly.py om til WebP i film/laas/bly/, og skriver js/spill/laas-bly-data.js.
                                          Rommet i 3D fra blender/laas_bly3d.py må ligge i BILDEMAPPE/3d

Bitene som viser at noe er åpnet, klippes ut av bildene som heter ut-. Bildene som slutter på -o, er tatt i lyset fra ovnen, og der er alt åpnet. Det er ikke en del av bygg.py. Trenger Pillow."""
import glob, json, os, shutil, sys
from PIL import Image
from laas_felles import bit, felter, lagre_i, paa_bildet
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); UT = os.path.join(ROT, "film", "laas", "bly"); INN = sys.argv[1]; os.makedirs(UT, exist_ok=True); lagre = lagre_i(UT)
M = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(INN + "/*.json")}; D = {}; bilde = lambda n: Image.open(f"{INN}/{n}.png").convert("RGB")
VEGGER = ("foran", "hoyre", "bak", "venstre")   # rekkefølgen når man snur seg med knappen
def ark(m):
    """navn_0 til navn_3 er hjørnene til et blankt ark på bildet."""
    return {k[:-2]: [[round(q, 4) for q in m[f"{k[:-1]}{i}"][:2]] for i in range(4)] for k in m if k.endswith("_0")}
for v in VEGGER: [lagre(bilde(f"{v}-{k}"), f"{v}-{k}", 84) for k in "ho"]
for n in ("mur", "klokke", "loggskap", "borg", "pengeskap", "pengeskap-aapen", "teller-aapen", "mineralskap", "hylle"):
    im = bilde(n); lagre(im, n, 88 if n == "hylle" else 84); a = ark(M[n]); D[n] = {**felter({k: q for k, q in M[n].items() if not (k[-2] == "_" and k[-1] in "0123")}), "str": list(im.size), **({"ark": a} if a else {})}
D["tomt"] = {n: bit(bilde(f"{s}-tom"), D[f"{s}-aapen"][n], "tom-" + n, lagre, .012) for s, n in (("pengeskap", "blykapsel"), ("pengeskap", "sveiv"), ("teller", "teller"))}
# Hvor tingene er på de fire bildene: { navn: [vegg, felt, midtpunkt i meter] }. Kameraene er de samme som i blender/laas_bly.py
SYN = (((0, -3.9, 1.62), (0, 1.7, 1.38)), ((-2.6, -1.35, 1.62), (3.4, -1.3, 1.25)), ((0, 1.0, 1.62), (0, -4.3, 1.25)), ((2.6, -1.35, 1.62), (-3.4, -1.3, 1.25))); D["kameraer"] = [[*q, 19] for q in SYN]
def vegg(b):
    x, y = (b[0] + b[3]) / 2, (b[1] + b[4]) / 2
    return min(((1.7 - y, 0), (3.4 - x, 1), (y + 4.3, 2), (x + 3.4, 3)))[1]
FAST = {**{n: 0 for n in ("lesebord", "brev", "krakk", "tralle", "beholdere", "taklampe1", "taklampe2", "roer", "doer", "karm", "maskin", "varsel", "spredebord", "spredekammer", "pumpe", "brett", "maskinkasse", "modell1", "smaa3")}, "vask": 1, "forkle": 1, "tang": 1, "veggur": 1, "inngang": 2, "kost": 2, "bokhylle": 2, "loggskap": 3, "telefon": 3, "logg": 3, "loggdoer": 3, "hylle": 3, "kaktus": 3, "dosimetre": 3, "hansker": 3, "smaa1": 3, "jod": 3}
def punkt(p, v):
    """Et punkt i rommet på bildet av vegg v, og hvor langt foran kameraet det er."""
    fra, mot = SYN[v]; f = [b - a for a, b in zip(fra, mot)]; l = sum(q * q for q in f) ** .5; f = [q / l for q in f]; l = (f[0] ** 2 + f[1] ** 2) ** .5; h = (f[1] / l, -f[0] / l, 0); o = (h[1] * f[2], -h[0] * f[2], h[0] * f[1] - h[1] * f[0]); w = [a - b for a, b in zip(p, fra)]; d = sum(a * b for a, b in zip(w, f)); k = 19 / 36 / max(d, .01)
    return round(.5 + sum(a * b for a, b in zip(w, h)) * k, 4), round(.5 - sum(a * b for a, b in zip(w, o)) * k * 16 / 9, 4), d
def synes(P):
    """Feltet rundt punktene, hvis noe av det er på bildet."""
    if min(p[2] for p in P) < .35: return None
    x0, x1, y0, y1 = (f(min(1, max(0, p[i])) for p in P) for i in (0, 1) for f in (min, max)); return [round(q, 4) for q in (x0, y0, x1 - x0, y1 - y0)] if x1 - x0 > .004 and y1 - y0 > .008 else None
r = json.load(open(INN + "/3d/rom3d.json")); D["steder"] = {}; BOKS = {q["n"]: q["boks"] for q in r["noder"]}; D["boks"] = {n: [round(q, 2) for q in b] for n, b in BOKS.items() if n != "skall"}
# Bitene: { navn: [[fil, felt, vegg], …] }. På veggen der tingen er, er feltet merket i Blender. På de andre bildene regnes det ut fra boksen rundt noden
D["biter"] = {}; DELER = {"lokk": ("lokk", "klokke"), "loggdoer": ("loggskap", "loggdoer_ut"), "pdoer": ("pengeskap", "pdoer_ut"), "tellerdoer": ("tellerskap", "tellerdoer_ut"), "jodlokk": ("jod", "jodlokk", "jodlokk_ut"), **{f"pskuff{k}": (f"pskuff{k}_ut",) for k in (1, 2, 3)}}
for v0, v in enumerate(VEGGER):
    for k, q in felter({k: q for k, q in M[f"ut-{v}-h"].items() if k.startswith("k_")}).items():
        n = k[2:]; H = [(x, y, z) for d in DELER.get(n, (n,)) for c in (BOKS[d],) for x in (c[0], c[3]) for y in (c[1], c[4]) for z in (c[2], c[5])]; D["biter"][n] = []
        for i, w in enumerate(VEGGER):
            f = q if i == v0 else synes([punkt(p, i) for p in H]); fil = f"bit-{n}" + ("" if i == v0 else "-" + w)
            if f: D["biter"][n].append([fil, bit(bilde(f"ut-{w}-h"), f, fil, lagre, .003), i])
for q in r["noder"]:
    if q["n"] != "skall": b = q["boks"]; v = FAST.get(q["n"], vegg(b)); D["steder"][q["n"]] = [v, paa_bildet(b, *SYN[v], 19), [round((b[i] + b[i + 3]) / 2, 2) for i in range(3)]]
D["flater"] = {}   # { navn: [[vegg, fire hjørner], …] }
for n, h in r["flater"].items(): D["flater"][n] = [[v, [P[:2] for P in (punkt(p, v) for p in h)]] for v in range(4) if synes([punkt(p, v) for p in h]) and (n != "brev" or v == 0)]
D["hinder"] = [[round(q["boks"][i], 2) for i in (0, 1, 3, 4)] for q in r["noder"] if q["boks"][2] < .45 and q["boks"][5] > .05 and (q["lag"] == 1 or q["n"] in ("loggskap", "pengeskap", "platebord")) and q["n"] not in ("doer", "smaa3", "loggdoer", "pdoer")]   # det man ikke kan gå gjennom
open(os.path.join(ROT, "js/spill/laas-bly-data.js"), "w").write("// Laget av bygg/laas_bly.py. Ikke rediger her. Felter er [venstre, topp, bredde, høyde] og punkter [x, y], som andeler av bildet. boks er [x0, y0, z0, x1, y1, z1] i meter.\n\"use strict\";\nconst LAAS_BLY_DATA = " + json.dumps(D, separators=(",", ":")) + ";\n")
for n in ("skall", "ting", "aapent"):
    for k in "ho": lagre(bilde(f"3d/{n}-{k}"), f"3d-{n}-{k}", 88 if k == "h" else 84)
for n in ("json", "bin"): shutil.copy(f"{INN}/3d/rom3d.{n}", UT)
print(len(glob.glob(UT + "/*.webp")), "bilder,", sum(os.path.getsize(f) for f in glob.glob(UT + "/*")) // 1024, "kB")
