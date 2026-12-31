#!/usr/bin/env python3
"""Lager bildene til Maskinen, rom 5 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet).

    python3 bygg/laas_maskin.py BILDEMAPPE     gjør bildene fra blender/laas_maskin.py om til WebP i film/laas/maskin/, og skriver js/spill/laas-maskin-data.js.
                                             Rommet i 3D fra blender/laas_maskin3d.py må ligge i BILDEMAPPE/3d

Bitene som viser at noe er satt inn, tent eller åpnet, klippes ut av bildene som heter ut-. Bildene som slutter på -g, er tatt mens maskinen går, og der er alt på plass. Det er ikke en del av bygg.py. Trenger Pillow."""
import glob, json, os, shutil, struct, sys
from PIL import Image, ImageDraw
from laas_felles import bit, felter, lagre_i, paa_bildet
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); UT = os.path.join(ROT, "film", "laas", "maskin"); INN = sys.argv[1]; os.makedirs(UT, exist_ok=True); lagre = lagre_i(UT)
M = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(INN + "/*.json")}; D = {}; bilde = lambda n: Image.open(f"{INN}/{n}.png").convert("RGB")
VEGGER = ("foran", "hoyre", "bak", "venstre")   # rekkefølgen når man snur seg med knappen
def ark(m):
    """navn_0 til navn_3 er hjørnene til et blankt ark på bildet."""
    return {k[:-2]: [[round(q, 4) for q in m[f"{k[:-1]}{i}"][:2]] for i in range(4)] for k in m if k.endswith("_0") and f"{k[:-1]}3" in m}
for v in VEGGER: [lagre(bilde(f"{v}-{k}"), f"{v}-{k}", 84) for k in "rg"]
for n in ("hjertet", "sjakt", "skinne", "tank", "ringen", "pult", "hylle", "reserve"):
    im = bilde(n); lagre(im, n, 88 if n == "hylle" else 84); a = ark(M[n]); D[n] = {**felter({k: q for k, q in M[n].items() if k[:-2] not in a}), "str": list(im.size), **({"ark": a} if a else {})}
D["skinne"]["bane"] = [D["skinne"].pop(k) for k in sorted(k for k in D["skinne"] if k[0] == "s" and k[1:].isdigit())]
D["tomt"] = {n: bit(bilde("reserve-tom"), D["reserve"][n], "tom-" + n, lagre, .012) for n in ("hjul", "spole", "linse", "kapsel")}
D["paa"] = {n: bit(bilde("ut-pult"), q, "paa-" + n, lagre, .004) for n, q in D["pult"].items() if n.startswith(("bryter", "status"))}
for n in ("del-hjul", "del-spole", "del-linse", "del-kapsel", "lodd", "drivhjul", "vogn1", "vogn2"): Image.open(f"{INN}/{n}.png").convert("RGBA").save(f"{UT}/{n}.webp", "WEBP", quality=88, method=6)
D["lapp"] = {n: q for f in ("lodd", "vogn1", "vogn2") for n, q in ((f, ark(M[f]).get({"lodd": "loddlapp", "vogn1": "vognlapp", "vogn2": "lampelapp"}[f])),)}
# Hvor tingene er på de fire bildene: { navn: [vegg, felt, midtpunkt i meter] }. Kameraene er de samme som i blender/laas_maskin.py
SYN = (((0, -3.9, 1.62), (0, 1.7, 1.38)), ((-2.6, -1.35, 1.62), (3.4, -1.3, 1.25)), ((0, 1.0, 1.62), (0, -4.3, 1.25)), ((2.6, -1.35, 1.62), (-3.4, -1.3, 1.25))); D["kameraer"] = [[*q, 19] for q in SYN]
def vegg(b):
    x, y = (b[0] + b[3]) / 2, (b[1] + b[4]) / 2
    return min(((1.7 - y, 0), (3.4 - x, 1), (y + 4.3, 2), (x + 3.4, 3)))[1]
FAST = {**{n: 0 for n in ("gulvring", "roer", "taklampe1", "taklampe2", "sjakt", "lodd", "snor", "tauet", "trinn", "spole", "spoleskilt", "vanntank", "vannglass", "termometer", "spring", "pumpe")}, **{n: 2 for n in ("trapp", "doer", "karm", "utlys", "utlampe", "inngang", "reserveskap", "radio")}, **{n: 1 for n in ("lesebord", "brev", "stumtjener", "skjerf", "kalender", "pult")}, **{n: 3 for n in ("krakk", "skinne", "hoydeskala", "vogna", "verktoy", "spann", "dokk", "lampevogn", "blaaser", "trekasse")}}
def punkt(p, v):
    """Et punkt i rommet på bildet av vegg v, og hvor langt foran kameraet det er."""
    fra, mot = SYN[v]; f = [b - a for a, b in zip(fra, mot)]; l = sum(q * q for q in f) ** .5; f = [q / l for q in f]; l = (f[0] ** 2 + f[1] ** 2) ** .5; h = (f[1] / l, -f[0] / l, 0); o = (h[1] * f[2], -h[0] * f[2], h[0] * f[1] - h[1] * f[0]); w = [a - b for a, b in zip(p, fra)]; d = sum(a * b for a, b in zip(w, f)); k = 19 / 36 / max(d, .01)
    return round(.5 + sum(a * b for a, b in zip(w, h)) * k, 4), round(.5 - sum(a * b for a, b in zip(w, o)) * k * 16 / 9, 4), d
def synes(P):
    """Om arket er på bildet, og ikke sett så skrått at det blir en strek."""
    if min(p[2] for p in P) < .35: return False
    x0, x1, y0, y1 = (f(min(1, max(0, p[i])) for p in P) for i in (0, 1) for f in (min, max)); return x1 - x0 > .004 and y1 - y0 > .008
r = json.load(open(INN + "/3d/rom3d.json")); D["steder"] = {}; D["hengsler"] = r["hengsler"]; D["bane"] = r["skinne"]; D["plass"] = r["plass"]
D["biter"] = {n[2:]: [["bit-" + n[2:], bit(bilde("ut-" + VEGGER[v]), q, "bit-" + n[2:], lagre, .003), v]] for v in (1, 2, 3) for n, q in felter({k: q for k, q in M["ut-" + VEGGER[v]].items() if k.startswith("k_")}).items()}
for q in r["noder"]:
    if q["n"] != "skall": b = q["boks"]; v = FAST.get(q["n"], vegg(b)); D["steder"][q["n"]] = [v, paa_bildet(b, *SYN[v], 19), [round((b[i] + b[i + 3]) / 2, 2) for i in range(3)]]
D["flater"] = {}   # { navn: [[vegg, fire hjørner], …] }. Lappene på det som flytter seg, er bare med på veggen der tingen står
EN = {"brev": (1,), "loddlapp": (0,), "proevelapp": (0,), "vognlapp": (3,), "lampelapp": (3,), "vannglass": (0, 1), "termometer": (0, 1), "spoleskilt": (0, 1), "skala": (0,), "hoyde": (3,), **{f"rute{k}": (0, 1) for k in range(6)}, **{f"brikke{k}": (0, 1) for k in range(8)}, **{f"lb{k}": (1, 2) for k in range(12)}}
for n, h in r["flater"].items(): D["flater"][n] = [[v, [P[:2] for P in (punkt(p, v) for p in h)]] for v in EN.get(n, range(4)) if synes([punkt(p, v) for p in h])]
def vedsiden(n, kjente, nye, i):
    """Ark i bakgrunnen på et nærbilde. Bildet er tatt rett forfra, så to kjente ark på samme vegg gir målestokken. i: om x på bildet følger x (0) eller y (1) i rommet."""
    par = [(p, q) for k in kjente for p, q in zip(r["flater"][k], D[n]["ark"][k])]; (p0, q0), (p1, q1) = min(par, key=lambda z: z[0][i] + z[0][2]), max(par, key=lambda z: z[0][i] + z[0][2])
    for k in nye: D[n]["ark"][k] = [[round(q0[0] + (p[i] - p0[i]) * (q1[0] - q0[0]) / (p1[i] - p0[i]), 4), round(q0[1] + (p[2] - p0[2]) * (q1[1] - q0[1]) / (p1[2] - p0[2]), 4)] for p in r["flater"][k]]
vedsiden("skinne", ("hoyde", "skinneskilt"), ("tegning",), 1); vedsiden("sjakt", ("skala", "energi"), ("proeve",), 0); vedsiden("tank", ("volt", "ampere", "termometer"), ("ringskilt", "spoleskilt"), 0)
D["hinder"] = [[round(q["boks"][i], 2) for i in (0, 1, 3, 4)] for q in r["noder"] if q["boks"][2] < .45 and q["boks"][5] > .06 and q["n"] not in ("skall", "gulvring", "doer", "doer_ut", "trapp", "reservedoer", "reservedoer_ut", "karm", "inngang", "res_linse", "res_kapsel", "trinn", "pumpe")]   # det man ikke kan gå gjennom
D["boks"] = {n: [round(k, 2) for k in q["boks"]] for q in r["noder"] for n in (q["n"],) if n in ("skinne", "sjakt", "port", "merket", "bokhylle", "lysbord", "hjulstativ", "pult", "lodd")}
open(os.path.join(ROT, "js/spill/laas-maskin-data.js"), "w").write("// Laget av bygg/laas_maskin.py. Ikke rediger her. Felter er [venstre, topp, bredde, høyde] og punkter [x, y], som andeler av bildet. boks er [x0, y0, z0, x1, y1, z1] i meter.\n\"use strict\";\nconst LAAS_MASKIN_DATA = " + json.dumps(D, separators=(",", ":")) + ";\n")
def dempet(im, node):
    """Skinna av aluminium blir helt hvit når lyset bakes inn. Her blir den lys grå, og skyggene blir som før."""
    q = next(k for k in r["noder"] if k["n"] == node); d = open(INN + "/3d/rom3d.bin", "rb").read(); W, H = im.size; uv = [(u / 65535 * W, (1 - v / 65535) * H) for u, v in struct.iter_unpack("<HH", d[q["t"]:q["t"] + 4 * q["antall"]])]; ix = struct.unpack(f"<{q['flater']}I", d[q["i"]:q["i"] + 4 * q["flater"]]); maske = Image.new("L", im.size); g = ImageDraw.Draw(maske)
    for i in range(0, len(ix), 3): p = [uv[k] for k in ix[i:i + 3]]; g.polygon(p, 255); g.line([*p, p[0]], 255, 4)
    im.paste(im.point(lambda v: round(v if v < 60 else 60 + (v - 60) * .62)), (0, 0), maske); return im
for n in ("skall", "ting", "aapent"):
    for k in "rg": im = bilde(f"3d/{n}-{k}"); lagre(dempet(im, "skinne") if (n, k) == ("ting", "r") else im, f"3d-{n}-{k}", 88 if k == "r" else 84)
for n in ("json", "bin"): shutil.copy(f"{INN}/3d/rom3d.{n}", UT)
print(len(glob.glob(UT + "/*.webp")), "bilder,", sum(os.path.getsize(f) for f in glob.glob(UT + "/*")) // 1024, "kB")
