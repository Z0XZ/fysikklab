#!/usr/bin/env python3
"""Lager bildene til rommene i «Det stengte observatoriet» (spill/det-stengte-observatoriet).

    python3 bygg/obs.py ROM BILDEMAPPE     ROM er verkstedet, kuppelen, magnetkjelleren, lysrommet eller klokketaarnet. Gjør bildene fra blender/obs_*.py om til WebP
                                         i film/laas/obs-ROM/, og skriver js/spill/obs-ROM-data.js. Rommet i 3D må ligge i BILDEMAPPE/3d

Bitene som viser at noe er åpnet, klippes ut der bildene som heter ut-, er annerledes enn de vanlige. Det er ikke en del av bygg.py. Trenger Pillow."""
import glob, json, os, shutil, sys
from PIL import Image, ImageChops
from laas_felles import bit, lagre_i, paa_bildet
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); ROM, INN = sys.argv[1:3]; UT = os.path.join(ROT, "film", "laas", "obs-" + ROM); os.makedirs(UT, exist_ok=True); lagre = lagre_i(UT)
for f in glob.glob(UT + "/*"): os.remove(f)   # bare det denne fila har laget
geo, r = json.load(open(INN + "/geo.json")), json.load(open(INN + "/3d/rom3d.json")); VEGGER = ["foran", "hoyre", "bak", "venstre"]; SYN = [(geo["syn"][v][:3], geo["syn"][v][3:]) for v in VEGGER]; LYS = geo["lys"]; bilde = lambda n: Image.open(f"{INN}/{n}.png").convert("RGB")
B = {f"{u}{v}-{l}": bilde(f"{u}{v}-{l}") for u in ("", "ut-") for v in VEGGER for l in LYS}; B.update({os.path.basename(f)[:-4]: Image.open(f).convert("RGB") for f in glob.glob(INN + "/tom-*.png")})
for v in VEGGER: [lagre(B[f"{v}-{l}"], f"{v}-{l}", 84) for l in LYS]
D = dict(lys=LYS, kameraer=[[*q, 19] for q in SYN], naer={}, flater={}, biter={}, steder={}, bok={int(k): v for k, v in geo["bok"].items()}, ned={b: a for a, b in geo["ned"].items()}, ute=geo["ute"], tas=geo["tas"])
def punkt(p, v):
    """Et punkt i rommet på bildet av vegg v, og hvor langt foran kameraet det er."""
    fra, mot = SYN[v]; f = [b - a for a, b in zip(fra, mot)]; l = sum(q * q for q in f) ** .5; f = [q / l for q in f]; l = (f[0] ** 2 + f[1] ** 2) ** .5; h = (f[1] / l, -f[0] / l, 0); o = (h[1] * f[2], -h[0] * f[2], h[0] * f[1] - h[1] * f[0]); w = [a - b for a, b in zip(p, fra)]; d = sum(a * b for a, b in zip(w, f)); k = 19 / 36 / max(d, .01)
    return round(.5 + sum(a * b for a, b in zip(w, h)) * k, 4), round(.5 - sum(a * b for a, b in zip(w, o)) * k * 16 / 9, 4), d
def synes(P):
    if min(p[2] for p in P) < .35: return False
    x0, x1, y0, y1 = (f(min(1, max(0, p[i])) for p in P) for i in (0, 1) for f in (min, max)); return x1 - x0 > .006 and y1 - y0 > .010
# ---------- Nærbildene, og hvor arkene er på dem ----------
for n, (v, x, z, b, *_) in geo["naer"].items(): im = bilde("n-" + n); lagre(im, "n-" + n, 86); D["naer"][n] = dict(vegg=v, x=x, z=z, b=b); D["n-" + n] = {"str": list(im.size)}
def i_veggen(p, v):
    """Et punkt i rommet som (x, z) på veggen."""
    from math import cos, sin, radians; a, x0, y0 = geo["vegg"][v]; a = radians(-a); return (p[0] - x0) * cos(a) - (p[1] - y0) * sin(a), p[2]
for n, q in geo["flater"].items():
    d = D["flater"][n] = dict(eier=q["eier"], str=[round(sum((a - b) ** 2 for a, b in zip(q["h"][i], q["h"][j])) ** .5, 3) for i, j in ((0, 1), (0, 3))], v=[[i, [P[:2] for P in (punkt(p, i) for p in q["h"])]] for i, v in enumerate(VEGGER) if v in q["vegger"] and synes([punkt(p, i) for p in q["h"]])], naer={})
    for k, (v, x, z, b, *_) in geo["naer"].items():
        if q["eier"] in geo.get("naerskjul", {}).get(k, ()): continue
        if geo["veggen"].get(q["eier"]) != v: continue
        H = [(round(.5 + (a - x) / b, 4), round(.5 - (c - z) / b * 16 / 9, 4)) for a, c in (i_veggen(p, v) for p in q["h"])]
        if max(a for a, _ in H) > .01 and min(a for a, _ in H) < .99 and max(c for _, c in H) > .01 and min(c for _, c in H) < .99 and max(a for a, _ in H) - min(a for a, _ in H) > .01: d["naer"][k] = H
# ---------- Hvor tingene er ----------
NODE = {q["n"]: q for q in r["noder"]}
def paa(boks, v):
    f = paa_bildet(boks, *SYN[v], 19); return f
for n, q in NODE.items():
    if n == "skall": continue
    v = VEGGER.index(geo["gulv"].get(n) or geo["veggen"].get(n) or "foran"); D["steder"][n] = [v, paa(q["boks"], v), [round(k, 2) for k in q["boks"]]]
# ---------- Det som åpner seg ----------
for n in [*geo["ned"], *geo["ute"], *geo["tas"]]:
    if n == "bakrom" or n not in NODE: continue
    D["biter"][n] = []
    for v, navn in enumerate(VEGGER):
        bokser = [NODE[k]["boks"] for k in (n, geo["ned"].get(n), "bakrom" if n == "doer_ut" else None) if k]; F = [paa(b, v) for b in bokser]; x0, y0 = min(f[0] for f in F), min(f[1] for f in F); x1, y1 = max(f[0] + f[2] for f in F), max(f[1] + f[3] for f in F)
        foer, etter = ("ut-", "tom-") if n in geo["tas"] else ("", "ut-")   # det som er tatt, er borte på bildene som heter tom-
        if f"{etter}{navn}-{LYS[0]}" not in B or x1 - x0 < .004 or y1 - y0 < .006 or (n in geo["gulv"] and geo["gulv"][n] != navn): continue
        W, H = B[f"{navn}-{LYS[0]}"].size; kl = (int(x0 * W), int(y0 * H), int(x1 * W + .99), int(y1 * H + .99)); bb = None
        for l in LYS:
            d = ImageChops.difference(B[f"{foer}{navn}-{l}"].crop(kl), B[f"{etter}{navn}-{l}"].crop(kl)).convert("L").point(lambda k: 255 if k > 14 else 0).getbbox()
            if d: bb = d if not bb else (min(bb[0], d[0]), min(bb[1], d[1]), max(bb[2], d[2]), max(bb[3], d[3]))
        if not bb or (bb[2] - bb[0]) * (bb[3] - bb[1]) < 120: continue
        f = ((kl[0] + bb[0]) / W, (kl[1] + bb[1]) / H, (bb[2] - bb[0]) / W, (bb[3] - bb[1]) / H); D["biter"][n].append([v, *[bit(B[f"{etter}{navn}-{l}"], f, f"b-{n}-{v}-{l}", lagre, .003) for l in LYS][:1]])
D["hinder"] = [[round(q["boks"][i], 2) for i in (0, 1, 3, 4)] for n, q in NODE.items() if q["boks"][2] < .45 and q["boks"][5] > .06 and n not in ("skall", "doer", "karm", "inngang", *geo["ned"], *geo["ute"])]
for n in ("skall", "ting", "aapent"): [lagre(bilde(f"3d/{n}-{l}"), f"3d-{n}-{l}", 86) for l in LYS]
for n in ("json", "bin"): shutil.copy(f"{INN}/3d/rom3d.{n}", UT)
open(os.path.join(ROT, f"js/spill/obs-{ROM}-data.js"), "w").write("// Laget av bygg/obs.py. Ikke rediger her. Felter er [venstre, topp, bredde, høyde] og punkter [x, y], som andeler av bildet. Resten er i meter.\n\"use strict\";\nOBS.data = " + json.dumps(D, separators=(",", ":"), ensure_ascii=False) + ";\n")
print(ROM, len(glob.glob(UT + "/*.webp")), "bilder,", sum(os.path.getsize(f) for f in glob.glob(UT + "/*")) // 1024, "kB")
