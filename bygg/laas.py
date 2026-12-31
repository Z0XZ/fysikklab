#!/usr/bin/env python3
"""Lager bildene til «Det låste laboratoriet» (spill/det-laaste-laboratoriet).

    python3 bygg/laas.py BILDEMAPPE     gjør bildene fra blender/laas.py om til WebP i film/laas/, og skriver js/spill/laas-data.js.
                                   Ligger rom3d.json fra blender/laas3d.py i mappa BILDEMAPPE/3d, tas 3D-rommet med

Bitene som viser at noe er åpnet eller tatt, klippes ut av «aapent» og «…-tom» og legges oppå bildene i spillet. Det er ikke en del av bygg.py. Trenger Pillow."""
import glob, json, os, shutil, sys
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); UT = os.path.join(ROT, "film", "laas"); INN = sys.argv[1]; os.makedirs(UT, exist_ok=True)
M = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(INN + "/*.json")}; D = {}
def lagre(im, n, q=84): im.save(f"{UT}/{n}.webp", "WEBP", quality=q, method=6)
def felter(m):
    """navn_a og navn_b er to hjørner: gjør dem om til [venstre, topp, bredde, høyde] som andeler av bildet."""
    ut = {}
    for k, v in m.items():
        if k.endswith("_a"): a, b = v, m[k[:-2] + "_b"]; x, y = min(a[0], b[0]), min(a[1], b[1]); ut[k[:-2]] = [round(q, 4) for q in (x, y, abs(a[0] - b[0]), abs(a[1] - b[1]))]
        elif not k.endswith("_b"): ut[k] = [round(v[0], 4), round(v[1], 4)]
    return ut
def bit(im, f, navn, marg=.006):
    """Klipper ut et felt med myke kanter. Gir feltet med margen."""
    B, H = im.size; x, y, b, h = f; m = round(marg * B); r = [max(0, round(x * B) - m), max(0, round(y * H) - m), min(B, round((x + b) * B) + m), min(H, round((y + h) * H) + m)]; u = im.crop(r); a = Image.new("L", u.size, 0); k = max(2, m // 2); a.paste(255, (0 if r[0] == 0 else k, 0 if r[1] == 0 else k, u.width - (0 if r[2] == B else k), u.height - (0 if r[3] == H else k))); u.putalpha(a.filter(ImageFilter.GaussianBlur(k / 2))); lagre(u, navn); return [round(q, 4) for q in (r[0] / B, r[1] / H, u.width / B, u.height / H)]
for f in sorted(glob.glob(INN + "/*.png")):
    n = os.path.basename(f)[:-4]
    if n.startswith("aapent") or n.endswith("-tom"): continue
    im = Image.open(f); lagre(im, n, 88 if n in ("rom", "hylle") else 84); D[n] = {**felter(M[n]), "str": list(im.size)}
aap, fa = Image.open(INN + "/aapent.png").convert("RGB"), felter(M["aapent"]); D["biter"] = {k[2:]: bit(aap, v, "bit-" + k[2:], .003) for k, v in fa.items() if k.startswith("k_")}; D["biter"]["vogn"] = bit(Image.open(INN + "/aapent2.png").convert("RGB"), felter(M["aapent2"])["k_vogn"], "bit-vogn", .003); D["biter"]["lapp1"] = bit(Image.open(INN + "/bak-tom.png").convert("RGB"), D["bak"].pop("k_lapp1"), "bit-lapp1", .003)
for n, deler in (("frakk", ("lapp",)), ("hylle", ("lapp",)), ("skuff", ("kule_", "kort")), ("skap", ("hjul", "sveiv", "lapp"))):
    tom = Image.open(f"{INN}/{n}-tom.png").convert("RGB"); kilde = D["skap-aapent" if n == "skap" else n]
    if n == "skuff": k, kort = kilde["kule"], kilde["kort"]; kilde["kule_"] = [round(k[0] - .085, 4), round(k[1] - .16, 4), .17, .32]; kilde["kort"] = [round(kort[0] - .01, 4), kort[1], round(kort[2] + .02, 4), kort[3]]
    D.setdefault("tomt", {})[n] = {d.strip("_"): bit(tom, kilde[d], f"tom-{n}-{d.strip('_')}", .012) for d in deler}
# Hvor tingene i 3D-rommet er på de to bildene, så de kan undersøkes der også: { navn: [vegg, felt, midtpunkt i meter] }. Kameraene er de samme som i blender/laas.py
def paa_bildet(boks, fra, mot, brenn=25):
    x0, y0, z0, x1, y1, z1 = boks; f = [b - a for a, b in zip(fra, mot)]; l = sum(q * q for q in f) ** .5; f = [q / l for q in f]; h = (f[1], -f[0], 0); l = (h[0] ** 2 + h[1] ** 2) ** .5; h = [q / l for q in h]; o = (h[1] * f[2] - h[2] * f[1], h[2] * f[0] - h[0] * f[2], h[0] * f[1] - h[1] * f[0]); P = []
    for p in ((x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)): v = [a - b for a, b in zip(p, fra)]; d = max(.3, sum(a * b for a, b in zip(v, f))); k = brenn / 36 / d; P.append((.5 + sum(a * b for a, b in zip(v, h)) * k, .5 - sum(a * b for a, b in zip(v, o)) * k * 16 / 9))
    X, Y = ([min(1, max(0, q[i])) for q in P] for i in (0, 1)); return [round(q, 4) for q in (min(X), min(Y), max(X) - min(X), max(Y) - min(Y))]
if os.path.exists(INN + "/3d/rom3d.json"): D["steder"] = {q["n"]: [int(q["boks"][4] < -2), paa_bildet(q["boks"], *(((-.05, .30, 1.62), (-.05, -5, 1.30)) if q["boks"][4] < -2 else ((.05, -5.30, 1.66), (.05, 1.0, 1.24)))), [round((q["boks"][i] + q["boks"][i + 3]) / 2, 2) for i in range(3)]] for q in json.load(open(INN + "/3d/rom3d.json"))["noder"] if q["n"] != "skall"}
open(os.path.join(ROT, "js/spill/laas-data.js"), "w").write("// Laget av bygg/laas.py. Ikke rediger her. Felter er [venstre, topp, bredde, høyde] og punkter [x, y], som andeler av bildet.\n\"use strict\";\nconst LAAS_DATA = " + json.dumps(D, separators=(",", ":")) + ";\n")
if os.path.exists(INN + "/3d/rom3d.json"):
    for n, q in (("skall", 90), ("ting", 90), ("aapent", 88)): lagre(Image.open(f"{INN}/3d/{n}.png").convert("RGB"), "3d-" + n, q)
    for n in ("json", "bin"): shutil.copy(f"{INN}/3d/rom3d.{n}", UT)
print(len(glob.glob(UT + "/*.webp")), "bilder,", sum(os.path.getsize(f) for f in glob.glob(UT + "/*.webp")) // 1024, "kB")
