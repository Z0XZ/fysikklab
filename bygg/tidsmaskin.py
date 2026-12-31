#!/usr/bin/env python3
"""Lager bildene og tallene til tidsmaskinen (sim/tidsmaskinen).

    python3 bygg/tidsmaskin.py BILDEMAPPE     gjør bildene fra blender/tidsmaskin.py om til WebP i film/tid/, og skriver js/tid/data.js
    python3 bygg/tidsmaskin.py korona         lager koronaen til 1919 (blender/tidsmaskin.py bruker den også)
    python3 bygg/tidsmaskin.py                skriver bare js/tid/data.js på nytt (punktene i bildene leses fra bygg/tidsmaskin-merker.json)

Det er ikke en del av bygg.py. Måneposisjonene regnes ut med maaner.py. Trenger Pillow når bildene skal lages."""
import glob, json, os, sys
HER = os.path.dirname(os.path.abspath(__file__)); ROT = os.path.dirname(HER); sys.path.insert(0, HER); sys.dont_write_bytecode = True
from maaner import jd, maaner
MERKER = os.path.join(HER, "tidsmaskin-merker.json")
RADER = ("spak", "kar")   # bilder med flere stillinger: spak00.png, spak01.png …
KVALITET = {"maskin": 88, "spak": 84, "magnet": 90, "spole-foran": 90}

def bilder(mappe):
    from PIL import Image
    ut = os.path.join(ROT, "film", "tid"); os.makedirs(ut, exist_ok=True); m = json.load(open(MERKER)) if os.path.exists(MERKER) else {}
    for navn in RADER:   # alle stillingene ved siden av hverandre i ett bilde
        rad = [Image.open(f) for f in sorted(glob.glob(f"{mappe}/{navn}[0-9][0-9].png"))]
        if not rad: continue
        b, h = rad[0].size; ark = Image.new("RGBA" if rad[0].mode == "RGBA" else "RGB", (b * len(rad), h))
        for i, q in enumerate(rad): ark.paste(q, (b * i, 0))
        ark.save(f"{ut}/{navn}.webp", "WEBP", quality=KVALITET.get(navn, 84), method=6); print(f"{navn}: {os.path.getsize(f'{ut}/{navn}.webp') // 1024} kB")
    for f in sorted(glob.glob(f"{mappe}/*.png")):
        n = os.path.basename(f)[:-4]
        if n[-2:].isdigit() and n[:-2] in RADER: continue
        Image.open(f).save(f"{ut}/{n}.webp", "WEBP", quality=KVALITET.get(n, 84), method=6); print(f"{n}: {os.path.getsize(f'{ut}/{n}.webp') // 1024} kB")
    for f in sorted(glob.glob(f"{mappe}/*.json")): m[os.path.basename(f)[:-5]] = {k: [round(v[0], 5), round(v[1], 5)] for k, v in json.load(open(f)).items()}
    json.dump(m, open(MERKER, "w"), separators=(",", ":"), sort_keys=True)

def korona():
    """Koronaen rundt den formørkede sola: film/tid/korona.webp. Månen har radius 1/8 av bredden. Formen er funnet på, etter bilder av slike formørkelser."""
    import numpy as np
    from PIL import Image
    n = 1200; g = np.random.default_rng(19); y, x = np.mgrid[0:n, 0:n]; x = (x + .5 - n / 2) / (n / 8); y = (y + .5 - n / 2) / (n / 8); r = np.hypot(x, y); v = np.arctan2(y, x)
    def glatt(k, s): a = g.random(k); return np.interp((v + np.pi) / (2 * np.pi) * k, np.arange(k + 1), np.r_[a, a[0]]) * s
    form = .55 + .55 * np.abs(np.cos(v + .35)) ** 1.6 + glatt(9, .35) + glatt(23, .22); fin = 1 + (glatt(140, .5) + glatt(310, .5) - .5) * np.clip((r - 1) * 1.4, 0, 1)
    I = np.where(r > .985, (1.15 / np.maximum(r, 1) ** 7 + .42 / np.maximum(r, 1) ** (3.4 / form)) * fin * form, 0) * np.clip((3.95 - r) / 1.2, 0, 1); I = 1 - np.exp(-2.1 * I)
    f = np.stack([.93 + .07 * I, .95 + .04 * I, np.ones_like(I)], -1)
    for a, h, b in ((-2.2, .13, .11), (.55, .05, .05), (2.7, .06, .04)):   # protuberanser
        d = np.exp(-(((v - a + np.pi) % (2 * np.pi) - np.pi) / b) ** 2) * np.clip(1 - (r - 1) / h, 0, 1) * (r > .99); f = f * (1 - d[..., None]) + np.array([1, .30, .34]) * d[..., None]; I = np.maximum(I, np.clip(d * 1.6, 0, 1))
    k = np.clip((r - .985) * n / 8 / 1.5, 0, 1); I = I * k; os.makedirs(os.path.join(ROT, "film", "tid"), exist_ok=True); Image.fromarray((np.dstack([f, I]) * 255).clip(0, 255).astype("uint8"), "RGBA").save(os.path.join(ROT, "film/tid/korona.webp"), "WEBP", quality=88, method=6)

# Kveldene i januar 1610: (dag, klokkeslett i Padova, når, stjernene slik Galilei noterte dem: avstand fra Jupiter i bueminutter, positiv mot vest)
NETTER = [(7, 17.74, "en time etter solnedgang", [-10.4, -4.2, 4.4]), (8, 17.77, "en time etter solnedgang", [2.8, 5.7, 8.7]), 9, (10, 17.80, "en time etter solnedgang", [-7.5, -3.6]), (11, 17.83, "en time etter solnedgang", [-9.0, -6.6]), (12, 17.85, "en time etter solnedgang", [-2, 2]), (13, 17.88, "en time etter solnedgang", [-2, 1, 2, 3]), 14, (15, 19.92, "tre timer etter solnedgang", [2, 4, 6, 10]), (16, 17.95, "en time etter solnedgang", [-.67, .67, 8]), (17, 17.47, "en halv time etter solnedgang", [-3, 11])]
ETTER = {11: "Nå er det bare to, og begge er i øst. Galilei trodde den tredje var gjemt bak Jupiter.", 12: "To i øst, men avstandene er nye. Denne kvelden bestemte Galilei seg for hva han så. Hva tror du?", 15: "Fire på én gang. Dette var første kveld Galilei så alle."}
def jupiter():
    rad = maaner(jd(1610, 1, 12, 17))[0]; A = [round(k * rad, 2) for k in (5.9057, 9.3966, 14.9883, 26.3627)]; ut = []
    for n in NETTER:
        if isinstance(n, int): ut.append({"dag": n, "sky": 1}); continue
        d, kl, naar, gal = n; m = [[round(x, 3), round(y, 3), round((1 if foran else -1) * max(0, R * R - x * x) ** .5, 2)] for (x, y, foran), R in zip(maaner(jd(1610, 1, d, kl - 1))[1], A)]   # x mot vest, y mot nord, z mot oss
        ut.append({"dag": d, "naar": naar, "gal": gal, "m": m, **({"etter": ETTER[d]} if d in ETTER else {})})
    kurve = [{"t": round(t / 12, 3), "x": [round(q[0], 2) for q in maaner(jd(1610, 1, 0, 16.8) + t / 12)[1]]} for t in range(78, 211)]
    # jupiterflytt: hvor mange bueminutter Jupiter gikk mot øst fra dagen før (negativt = mot vest)
    return {"netter": ut, "kurve": kurve, "radier": A, "navn": ["Io", "Europa", "Ganymedes", "Callisto"], "farger": ["#ffb454", "#6fd0ff", "#b6e06a", "#e69aff"], "lys": [.95, .85, 1.1, .75], "jupiterflytt": [0, -5.3, -5.2, -5.0, -4.8, -4.6, -4.5, -4.3, -4.1, -3.9, -3.7]}

if __name__ == "__main__":
    if sys.argv[1:] == ["korona"]: korona()
    elif len(sys.argv) > 1: bilder(sys.argv[1])
    D = {"spaker": 13, "merker": json.load(open(MERKER)), "jupiter": jupiter()}
    for f in sorted(glob.glob(os.path.join(HER, "tidsmaskin-*.json"))):   # tall til andre stopp, for eksempel tidsmaskin-ligo.json
        n = os.path.basename(f)[11:-5]
        if n != "merker": D[n] = json.load(open(f))
    open(os.path.join(ROT, "js/tid/data.js"), "w").write("// Laget av bygg/tidsmaskin.py. Ikke rediger her.\n\"use strict\";\n// De store stoppene melder seg her (tid/1610.js og så videre), og tid/maskin.js bruker dem.\nconst TM = { store: [], stopp(d) { this.store.push(d); } };\nconst TID = " + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("js/tid/data.js", os.path.getsize(os.path.join(ROT, "js/tid/data.js")) // 1024, "kB")
