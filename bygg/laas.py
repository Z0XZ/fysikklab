#!/usr/bin/env python3
"""Lager bildene til «Det låste laboratoriet» (spill/det-laaste-laboratoriet).

    python3 bygg/laas.py BILDEMAPPE     gjør bildene fra blender/laas.py om til WebP i film/laas/, og skriver js/spill/laas-data.js.
                                   Ligger rom3d.json fra blender/laas3d.py i mappa BILDEMAPPE/3d, tas 3D-rommet med

Bitene som viser at noe er åpnet eller tatt, klippes ut av «aapent» og «…-tom» og legges oppå bildene i spillet. Det er ikke en del av bygg.py. Trenger Pillow."""
import glob, json, os, shutil, sys
from PIL import Image
from laas_felles import bit as bit_, felter, lagre_i, paa_bildet
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); UT = os.path.join(ROT, "film", "laas"); INN = sys.argv[1]; os.makedirs(UT, exist_ok=True)
M = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(INN + "/*.json")}; D = {}
lagre = lagre_i(UT)
def bit(im, f, navn, marg=.006): return bit_(im, f, navn, lagre, marg)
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
if os.path.exists(INN + "/3d/rom3d.json"): D["steder"] = {q["n"]: [int(q["boks"][4] < -2), paa_bildet(q["boks"], *(((-.05, .30, 1.62), (-.05, -5, 1.30)) if q["boks"][4] < -2 else ((.05, -5.30, 1.66), (.05, 1.0, 1.24)))), [round((q["boks"][i] + q["boks"][i + 3]) / 2, 2) for i in range(3)]] for q in json.load(open(INN + "/3d/rom3d.json"))["noder"] if q["n"] != "skall"}
open(os.path.join(ROT, "js/spill/laas-data.js"), "w").write("// Laget av bygg/laas.py. Ikke rediger her. Felter er [venstre, topp, bredde, høyde] og punkter [x, y], som andeler av bildet.\n\"use strict\";\nconst LAAS_DATA = " + json.dumps(D, separators=(",", ":")) + ";\n")
if os.path.exists(INN + "/3d/rom3d.json"):
    for n, q in (("skall", 90), ("ting", 90), ("aapent", 88)): lagre(Image.open(f"{INN}/3d/{n}.png").convert("RGB"), "3d-" + n, q)
    for n in ("json", "bin"): shutil.copy(f"{INN}/3d/rom3d.{n}", UT)
print(len(glob.glob(UT + "/*.webp")), "bilder,", sum(os.path.getsize(f) for f in glob.glob(UT + "/*.webp")) // 1024, "kB")
