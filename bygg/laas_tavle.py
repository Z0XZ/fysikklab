#!/usr/bin/env python3
"""Lager bildene til Tavlerommet, rom 2 i «Det låste laboratoriet» (spill/det-laaste-laboratoriet).

    python3 bygg/laas_tavle.py BILDEMAPPE     gjør bildene fra blender/laas_tavle.py om til WebP i film/laas/tavle/, og skriver js/spill/laas-tavle-data.js.
                                         Rommet i 3D fra blender/laas_tavle3d.py må ligge i BILDEMAPPE/3d

Bitene som viser at noe er åpnet, klippes ut av bildene som heter ut- og -tom. Det er ikke en del av bygg.py. Trenger Pillow."""
import glob, json, os, shutil, sys
from PIL import Image
from laas_felles import bit, felter, lagre_i, paa_bildet
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); UT = os.path.join(ROT, "film", "laas", "tavle"); INN = sys.argv[1]; os.makedirs(UT, exist_ok=True); lagre = lagre_i(UT)
M = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob(INN + "/*.json")}; D = {}; bilde = lambda n: Image.open(f"{INN}/{n}.png").convert("RGB")
VEGGER = ("foran", "hoyre", "bak", "venstre")   # rekkefølgen når man snur seg med knappen
for n in [v + m for v in VEGGER for m in ("", "-m")] + ["sikring", "flis", "skuffer", "skuff", "hylle", "kasse", "kasse-aapen", "maal", "brett", "del-r", "del-b", "kompass"]:
    im = Image.open(f"{INN}/{n}.png"); gjennom = im.mode == "RGBA"; lagre(im if gjennom else im.convert("RGB"), n, 88 if n in ("hylle", "maal", "skuffer") else 84); D[n] = {k: v for k, v in felter(M[n]).items() if not k.startswith("k_")}; D[n]["str"] = list(im.size)
biter = {}
for n in ("foran", "hoyre", "bak"): im, f = bilde("ut-" + n), felter(M["ut-" + n]); biter.update({k[2:]: [bit(im, v, "bit-" + k[2:], lagre, .003), VEGGER.index(n)] for k, v in f.items() if k.startswith("k_")})
f = felter(M["skuffer-ut"]); biter["skuffer"] = [bit(bilde("skuffer-ut"), f["k_skuff"], "bit-skuffer", lagre, .004), 0]; D["biter"] = biter
s = D["sikring"]; tom = bilde("sikring-tom"); D["tomt"] = {"holder": bit(tom, s["holder"], "tom-holder", lagre, .004), **{f"sik{i}": bit(tom, s[f"sik{i}"], f"tom-sik{i}", lagre, .002) for i in range(5)}}
d = D["skuff"]["deler"]; D["tomt"]["deler"] = bit(bilde("skuff-tom"), d, "tom-deler", lagre, .02); [D["tomt"].__setitem__(k, bit(bilde("kasse-tom"), D["kasse-aapen"][k], "tom-" + k, lagre, .03)) for k in ("spole", "boeyler")]
k = felter(M["maal"])["k_del"]; D["tomt"]["i_r"], D["tomt"]["i_p"] = bit(bilde("maal-r"), k, "bit-i_r", lagre, .01), bit(bilde("maal-p"), k, "bit-i_p", lagre, .01)
# Hvor tingene er på de fire bildene: { navn: [vegg, felt, midtpunkt i meter] }. Kameraene er de samme som i blender/laas_tavle.py
SYN = (((0, -4.9, 1.62), (0, 1.7, 1.40)), ((-3.1, -2.3, 1.62), (4.05, -2.0, 1.30)), ((0, 1.0, 1.62), (0, -5.6, 1.40)), ((3.1, -2.3, 1.62), (-4.05, -2.0, 1.30)))
def vegg(b):
    x, y = (b[0] + b[3]) / 2, (b[1] + b[4]) / 2
    if -1.1 < x < .4 and -3.1 < y < -1.6: return 0   # det som står midt på gulvet
    return min(((1.7 - y, 0), (4.05 - x, 1), (y + 5.6, 2), (x + 4.05, 3)))[1]
r = json.load(open(INN + "/3d/rom3d.json")); D["steder"] = {}
for q in r["noder"]:
    if q["n"] in ("skall", "moerkrom"): continue
    # Flisveggen uten røret over den
    b = [-4.05, -3.84, .57, -4.0, -1.24, 2.3] if q["n"] == "rutevegg" else q["boks"]; v = vegg(b); v = {"taklampe1": 0, "taklampe2": 2, "taklampe3": 0}.get(q["n"], v); D["steder"][q["n"]] = [v, paa_bildet(b, *SYN[v], 20), [round((b[i] + b[i + 3]) / 2, 2) for i in range(3)]]
D["hinder"] = [[round(q["boks"][i], 2) for i in (0, 1, 3, 4)] for q in r["noder"] if q["lag"] == 1 and q["boks"][2] < .45 and q["boks"][5] > .05 and q["n"] not in ("doer", "karm", "smaa1", "smaa2")]   # det man ikke kan gå gjennom
open(os.path.join(ROT, "js/spill/laas-tavle-data.js"), "w").write("// Laget av bygg/laas_tavle.py. Ikke rediger her. Felter er [venstre, topp, bredde, høyde] og punkter [x, y], som andeler av bildet.\n\"use strict\";\nconst LAAS_TAVLE_DATA = " + json.dumps(D, separators=(",", ":")) + ";\n")
for n in ("skall", "ting", "aapent"):
    for p, q in (("paa", 88), ("av", 84)): lagre(Image.open(f"{INN}/3d/{n}-{p}.png").convert("RGB"), f"3d-{n}-{p}", q)
for n in ("json", "bin"): shutil.copy(f"{INN}/3d/rom3d.{n}", UT)
print(len(glob.glob(UT + "/*.webp")), "bilder,", sum(os.path.getsize(f) for f in glob.glob(UT + "/*")) // 1024, "kB")
