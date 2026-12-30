"""Legger tekst, figurer og tale på bildene fra film_motor.py, og lager de ferdige filmene.

  python3 bygg/blender/film_sett.py FILM BILDEMAPPE UT.mp4 [--en]             hele filmen, med plakat ved siden av (UT.webp)
  python3 bygg/blender/film_sett.py FILM BILDEMAPPE UTMAPPE --tider 3,12.5     enkeltbilder [--en]

Talen hentes fra ~/Movies/fysikklab-tale/FILM/{no,en} (se film_tale.py). Krever ffmpeg."""
import argparse, json, os, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_plan import *
import film_tegn as T, film_paneler as FP
from film_tegn import *
LYD = os.path.expanduser("~/Movies/fysikklab-tale"); TAKT = 48000
def kutt_tider(film):
    S_ = {q["navn"]: q for q in plan(film)}; ut = []
    for k in FP.KUTT[film]: n, _, u = k.partition(":"); ut.append(round((S_[n]["fra"] + S_[n]["varighet"] * float(u or 0)) * FPS))
    return ut
def merke(d, x, tekst, ikon, u=1, hoyre=False):
    b = d.textlength(o(tekst), font=font(22)) / SS + 86; x = BR - 36 - b if hoyre else x; d.rounded_rectangle(s(x, 32, x + b, 86), 27 * SS, fill=FLATE, outline=STREK, width=2 * SS); d.text(s(x + 58, 59), o(tekst), font=font(22), fill=BLEKK, anchor="lm")
    if ikon == "pause": [d.rectangle(s(x + a, 49, x + a + 6, 69), fill=BLEKK) for a in (26, 38)]
    else: d.ellipse(s(x + 26, 49, x + 46, 69), outline=F1, width=4 * SS)
def hent(mappe, b): return Image.open(os.path.join(mappe, f"{b:05d}.png")).convert("RGB")
def scenebilde(film, mappe, b, kutt):
    im = hent(mappe, b); f = max((k for k in kutt if k <= b), default=None)
    if f and b - f < 15: im = Image.blend(hent(mappe, f - 1), im, myk((b - f + 1) / 16))   # myk overgang mellom opptakene
    return FP.GLOD[film](im) if film in FP.GLOD else im
def lag(film, mappe, b, en):
    T.sett_spraak(en, FP.ENGELSK); t = b / FPS; P = plan(film); q = finn(P, t); i = t - q["fra"]; V = P[-1]["fra"] + P[-1]["varighet"]; kutt = kutt_tider(film)
    if film in SPILL: return FP.intro_bilde(scenebilde(film, mappe, b, kutt), P, q, i, t, V)
    im = Image.new("RGB", (BR * SS, HO * SS), FLATE); im.paste(scenebilde(film, mappe, b, kutt).resize((BR * SS, SCENE * SS), Image.LANCZOS)); d = ImageDraw.Draw(im); mf = os.path.join(mappe, f"{b:05d}.json"); merker = json.load(open(mf)); ny = max((k for k in kutt if k <= b), default=-99); inn = myk((b - ny + 1) / 16) if b - ny < 15 else 1
    if film == "partikkel" and q["navn"] == "radius" and "r" in merker and "F" in merker:   # F ved pila og r ved resten av radien
        (rx, ry, rs), (fx, fy, fs) = merker["r"], merker["F"]; k = myk(i / .7); merker["F"] = (fx + (rx - fx) * k, fy + (ry - fy) * k, fs); merker["r"] = (fx, fy, min(rs, k))
    for k, (x, y, syn) in merker.items():
        L = FP.LAPP[film].get(k); syn *= inn
        if not L or syn < .03 or not (0 < x < 1 and 0 < y < 1): continue
        x, y = x * BR, max(26 if len(L[0]) > 3 else 66, y * SCENE); lag_ = im.crop((0, 0, BR * SS, SCENE * SS)) if syn < 1 else None; tekst, farge, vek = L
        hb = d.textlength(o(tekst), font=font(26 if len(tekst) > 3 else 42)) / SS / 2 + 18; x, y = min(max(x, hb), BR - hb), min(y, SCENE - 28)   # lappen holder seg inne i bildet
        if tekst[-1] in "∥⊥": skriv(d, x, y + 14, [tekst[0], "_" + tekst[1]], farge, 42, " Bold", "m", stroke_width=4 * SS, stroke_fill=PAPIR)
        elif tekst.endswith("_s"): skriv(d, x, y + 10, [tekst[:-2], "_s"], farge, 32, " Bold", "m", stroke_width=4 * SS, stroke_fill=PAPIR)
        else: d.text(s(x, y), o(tekst), font=font(26 if len(tekst) > 3 else 42, "" if len(tekst) > 3 else " Bold Italic" if vek else " Bold"), fill=farge, anchor="mm", stroke_width=4 * SS, stroke_fill=PAPIR)
        if vek: vektorpil(d, x, y - 29, farge, 12)
        if lag_: im.paste(Image.blend(lag_, im.crop((0, 0, BR * SS, SCENE * SS)), syn))
    for navn, (tekst, ikon, a, hoyre) in FP.MERKE[film].items():
        if q["navn"] == navn and i >= a: merke(d, 36, tekst, ikon, hoyre=hoyre)
    if (film, q["navn"]) in FP.OPPAA: FP.OPPAA[film, q["navn"]](d, dict(i=i, u=i / q["varighet"], d=q["varighet"], s=q, t=t), im)
    d.rectangle(s(0, SCENE, BR, HO), fill=FLATE); d.line(s(0, SCENE, BR, SCENE), fill=STREK, width=2 * SS)
    def panel(sc, ti): p = Image.new("RGB", (PB * SS, 356 * SS), FLATE); FP.PANEL[film][sc["navn"]](ImageDraw.Draw(p), dict(i=ti, u=ti / sc["varighet"], d=sc["varighet"], s=sc, t=sc["fra"] + ti)); return p
    h = panel(q, i); f = P[q["nr"] - 1] if q["nr"] else None
    if f and i < .5 and FP.PANEL[film][f["navn"]] is not FP.PANEL[film][q["navn"]]: h = Image.blend(panel(f, f["varighet"]), h, myk(i / .5))
    im.paste(h, tuple(s(BR - PB, SCENE + 2))); syn = max(0, min(1, i / .3, (q["varighet"] - i) / .25)); tekst = q["en" if en else "no"]; d.text(s(70, 772), o(q["overskrift"]), font=font(40, " Bold"), fill=ton(BLEKK, syn), anchor="lm")
    f, dl = (32, 47) if len(bryt(d, tekst, font(32), 850)) < 5 else (29, 42)
    for n, l in enumerate(bryt(d, tekst, font(f), 850)): d.text(s(70, 822 + dl * n), l, font=font(f), fill=ton(TEKSTF, syn))
    ut = im.resize((BR, HO), Image.LANCZOS); lys = min(1, (t + .02) / .6, (V - t) / .8); return Image.blend(Image.new("RGB", (BR, HO), PAPIR), ut, myk(lys)) if lys < 1 else ut
def jobb(a): im = lag(*a); return im.tobytes(), sorted(T.MANGLER)
def lydspor(film, sp, ut):
    P = plan(film); x = np.zeros(round(varighet(film) * TAKT), np.float32)
    for q in P: w = wave.open(os.path.join(LYD, film, sp, q["navn"] + ".wav")); y = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768; a = round((q["fra"] + q["start"]) * TAKT); y = y[:len(x) - a]; x[a:a + len(y)] += y
    if film in SPILL: import film_lyd; x = dict(intro=film_lyd.bland, hjem=film_lyd.bland_hjem, sorlys=film_lyd.bland_sorlys, fyret=film_lyd.bland_fyret, signalet=film_lyd.bland_signalet)[film](x, P, TAKT)
    kan = 1 if x.ndim == 1 else x.shape[1]
    with wave.open(ut, "wb") as w: w.setparams((kan, 2, TAKT, 0, "NONE", "")); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("film"); a.add_argument("mappe"); a.add_argument("ut"); a.add_argument("--en", action="store_true"); a.add_argument("--tider", default=""); a.add_argument("--traader", type=int, default=8); v = a.parse_args(); sp = "en" if v.en else "no"
    if v.tider:
        os.makedirs(v.ut, exist_ok=True); bl = [round(float(x) * FPS) for x in v.tider.split(",")]
        with ProcessPoolExecutor(v.traader) as e:
            for b, (r, m) in zip(bl, e.map(jobb, [(v.film, v.mappe, b, v.en) for b in bl])): Image.frombytes("RGB", (BR, HO), r).save(os.path.join(v.ut, f"{b:05d}.png")); m and print("Mangler engelsk:", m)
        sys.exit()
    N = round(varighet(v.film) * FPS); mangler = [b for b in range(N) if not os.path.exists(os.path.join(v.mappe, f"{b:05d}.json"))]
    if mangler: sys.exit(f"{len(mangler)} bilder mangler, det første er {mangler[0]}")
    wav = v.ut[:-4] + ".wav"; lydspor(v.film, sp, wav); plakat = round(FP.PLAKAT[v.film] * FPS); savn = set()
    f = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{BR}x{HO}", "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-crf", str(FP.CRF[v.film]), "-preset", "slower", "-tune", "animation", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "96k" if v.film not in SPILL else "160k", "-movflags", "+faststart", v.ut], stdin=subprocess.PIPE)
    with ProcessPoolExecutor(v.traader) as e:
        for fra in range(0, N, 160):   # i bolker, så minnet ikke fylles
            for b, (r, m) in enumerate(e.map(jobb, [(v.film, v.mappe, b, v.en) for b in range(fra, min(N, fra + 160))], chunksize=4), fra):
                f.stdin.write(r); savn |= set(m)
                if b == plakat: Image.frombytes("RGB", (BR, HO), r).resize((1280, 720), Image.LANCZOS).save(v.ut[:-4] + ".webp", quality=82)
    f.stdin.close(); f.wait(); os.remove(wav); savn and print("Mangler engelsk:", savn); print("Ferdig:", v.ut, round(os.path.getsize(v.ut) / 1e6, 1), "MB")
