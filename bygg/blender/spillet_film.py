"""Setter sammen filmen «Slik er Siste dråpe» av opptakene fra spillet, noen bilder fra introfilmen, talen og egne lydeffekter.

  python3 bygg/blender/tale_elevenlabs.py --film spillet les Nx71NdDPCA3mcaxfmnWj     talen (koster kreditter bare når teksten er endret)
  python3 bygg/blender/film_tale.py spillet                                           lengden på talen
  node bygg/blender/spillet_opptak.mjs                                                opptakene (~/Movies/fysikklab-film/raa/spillet)
  python3 bygg/blender/spillet_film.py film/draape-spillet.mp4                        filmen, med plakat ved siden av (.webp)
  python3 bygg/blender/spillet_film.py UTMAPPE --tider 3,12.5                         enkeltbilder"""
import argparse, functools, json, os, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_plan import plan, varighet, FPS, klem, myk, mellom
from film_paneler import glod
from film_tegn import font, bryt
RAA = os.path.expanduser("~/Movies/fysikklab-film/raa"); LYD = os.path.expanduser("~/Movies/fysikklab-tale/spillet/no"); TAKT, B, H, M = 48000, 1920, 1080, (3, 5, 14)
P = plan("spillet"); S = {q["navn"]: q for q in P}; V = varighet("spillet")
# (scene, sekunder inn i scenen, klipp, første bilde, fart, utsnitt (x, y, forstørrelse), overgang i sekunder)
HELE = (.5, .5, 1)
KLIPP = [("starten", 0, "intro", 372, 1, HELE, 0), ("starten", 4.5, "intro", 575, 1, HELE, 0), ("pilot", 0, "krasj", 24, 1, HELE, .3), ("regn", 0, "regn", 8, 1, HELE, .4), ("riktig", 0, "regn", 331, 1.5, HELE, 0), ("riktig", 3.35, "regn", 482, 1, HELE, 0),
 ("kartet", 0, "kart1", 0, 1, HELE, .4), ("kartet", 1.1, "kart2", 0, 1, HELE, .5), ("kartet", 3.5, "hangar", 0, 1, HELE, .3),
 ("verdener", 0, "gruve", 75, 1, (.5, .45, 1.35), .3), ("verdener", 3.0, "storm", 25, 1, HELE, .2), ("verdener", 5.3, "rom", 105, 1, (.62, .5, 1.55), .2), ("verdener", 7.6, "is", 22, 1, HELE, .2), ("verdener", 9.2, "magnet", 15, 1.8, (.62, .55, 1.3), .2), ("verdener", 10.85, "bane", 30, 2, (.56, .5, 1.45), .2),
 ("ombord", 0, "skip", 0, 1, HELE, .3), ("ombord", 2.8, "krana", 40, 1, HELE, .3), ("ombord", 5.0, "motor", 60, 1, HELE, .3), ("ombord", 7.2, "lab", 25, 1, HELE, .3), ("eget", 0, "bygg", 8, 1, HELE, .3), ("slutt", 0, "intro", 1238, 1, HELE, .6)]
START = [S[k[0]]["fra"] + k[1] for k in KLIPP]
def merker(klipp): return dict(json.load(open(os.path.join(RAA, "spillet", klipp, "merker.json")))["merker"])
def naar(klipp, bilde):   # tidspunktet i filmen der et bilde i et klipp vises
    for n, k in enumerate(KLIPP):
        t = START[n] + (bilde - k[3]) / FPS / k[4]
        if k[2] == klipp and START[n] - .01 <= t < (START[n + 1] if n + 1 < len(KLIPP) else V): return t
@functools.lru_cache(4)
def antall(klipp): return json.load(open(os.path.join(RAA, "spillet", klipp, "merker.json")))["antall"]
def klippbilde(n, t):
    _, _, klipp, a, fart, (x, y, z), _ = KLIPP[n]; b = a + round((t - START[n]) * FPS * fart)
    if klipp == "intro": return glod(Image.open(os.path.join(RAA, "intro", f"{b:05d}.png")).convert("RGB"), 185, .6)
    im = Image.open(os.path.join(RAA, "spillet", klipp, f"{min(b, antall(klipp) - 1):05d}.jpg")).convert("RGB")
    if z > 1: w, h = B / z, H / z; x0, y0 = min(max(x * B - w / 2, 0), B - w), min(max(y * H - h / 2, 0), H - h); im = im.resize((B, H), Image.LANCZOS, (x0, y0, x0 + w, y0 + h))
    return im
def lag2(tegn):   # et gjennomsiktig lag tegnet i dobbel størrelse
    im = Image.new("RGBA", (B * 2, H * 2), (3, 5, 14, 0)); tegn(ImageDraw.Draw(im), im); return im.resize((B, H), Image.LANCZOS)
@functools.lru_cache(12)
def undertekst(t, midt):
    def tegn(d, im):
        L = bryt(d, t, font(38), 1300); L = next(l for w in range(500, 1301, 20) for l in [bryt(d, t, font(38), w)] if len(l) == len(L))
        for n, l in enumerate(L): d.text((2 * midt, 2 * (H - 62 - 52 * (len(L) - 1 - n))), l, font=font(38), fill=(245, 247, 255, 255), anchor="mm", stroke_width=5, stroke_fill=(3, 5, 14, 255))
    return lag2(tegn)
@functools.lru_cache(1)
def skygge(): a = np.zeros((H, B), np.uint8); a[-230:] = (225 * np.linspace(0, 1, 230) ** .8)[:, None]; im = Image.new("RGBA", (B, H), (*M, 0)); im.putalpha(Image.fromarray(a)); return im
@functools.lru_cache(1)
def tittel():
    def tegn(d, im):
        f = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Black.ttf", 224); a = d.textlength("Siste ", font=f); d.text((520, 200), "Siste ", font=f, fill=(255, 255, 255, 255)); d.text((520 + a, 200), "dråpe", font=f, fill=(255, 205, 90, 255))
        im.paste(im.transform(im.size, Image.AFFINE, (1, .18, -90, 0, 1, 0), Image.BICUBIC))
    return lag2(tegn)
@functools.lru_cache(1)
def adresse(): return lag2(lambda d, im: d.text((530, 590), "fysikklab.no", font=font(44, " Bold"), fill=(205, 222, 255, 255), anchor="lm"))
@functools.lru_cache(1)
def tast():
    def tegn(d, im): d.rounded_rectangle((200, 1190, 440, 1430), 44, fill=(150, 165, 200, 255)); d.rounded_rectangle((200, 1180, 440, 1408), 44, fill=(245, 247, 255, 255)); d.text((320, 1294), "F", font=font(78, " Bold"), fill=(16, 26, 60, 255), anchor="mm")
    return lag2(tegn)
PANEL = ("regn", "riktig", "ombord", "eget")   # scener med et panel til høyre: teksten står midt i resten av bildet
DELT = dict(verdener=("Du kobler", 5.0))        # lang tale deles i to: der andre del begynner, og når den leses
def deler(q):
    a, b = q["start"], q["start"] + q["tale"]["no"] + .9
    if q["navn"] not in DELT: return [(q["no"], a, b)]
    ord_, t = DELT[q["navn"]]; k = q["no"].index(ord_); return [(q["no"][:k].strip(), a, a + t - .25), (q["no"][k:], a + t, b)]
def legg(im, lag, u):
    if u <= .01: return
    im.paste(lag.convert("RGB"), (0, 0), lag.getchannel("A").point(lambda v: int(v * min(1, u))))
def bilde(b):
    t = b / FPS; n = max(i for i, s in enumerate(START) if s <= t + 1e-6); im = klippbilde(n, t); o = KLIPP[n][6]
    if n and o and t - START[n] < o: im = Image.blend(klippbilde(n - 1, t), im, myk((t - START[n]) / o))
    q = next(q for q in reversed(P) if q["fra"] <= t + 1e-6); i = t - q["fra"]; legg(im, skygge(), 1 if t < V - 3 else 1 - mellom(t, V - 3, V - 2.4))
    for tekst, fra, til in deler(q): legg(im, undertekst(tekst, 700 if q["navn"] in PANEL else 960), klem(min((i - fra + .25) / .3, (til - i) / .3)))
    if q["navn"] == "regn": legg(im, tast(), mellom(i, .55, .8) * (1 - mellom(i, 2.3, 2.7)))
    if q["navn"] == "slutt": legg(im, tittel(), mellom(i, 4.0, 5.0)); legg(im, adresse(), mellom(i, 5.2, 6.0))
    lys = min(1, (t + .02) / .8, (V - t) / .9); return Image.blend(Image.new("RGB", (B, H), M), im, myk(lys)) if lys < 1 else im
def jobb(b): return bilde(b).tobytes()
def lyd(ut_):
    """Rolig bakgrunnsmusikk, motoren, smellet, klikkene og små klokker der noe lykkes. Alt er laget her."""
    n = round(V * TAKT); ut = np.zeros((n, 2), np.float32); tale = np.zeros(n, np.float32); tid = lambda s: round(s * TAKT); g = np.random.default_rng(5)
    for q in P: w = wave.open(os.path.join(LYD, q["navn"] + ".wav")); y = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768; a = tid(q["fra"] + q["start"]); y = y[:n - a]; tale[a:a + len(y)] += y
    def legg_(x, fra, styrke, pan=0.): a = max(0, tid(fra)); x = np.asarray(x)[:max(0, n - a)] * styrke; ut[a:a + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.41; ut[a:a + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.41
    def ramme(m, inn, ute): u = np.arange(m) / TAKT; return np.clip(u / inn, 0, 1) * np.clip((m / TAKT - u) / ute, 0, 1)
    def stoy(m, lav, hoy, fro): f = np.fft.rfftfreq(m, 1 / TAKT); s = np.fft.rfft(np.random.default_rng(fro).normal(size=m)); s *= (f > lav) * (f < hoy) / np.maximum(f, lav) ** .5; x = np.fft.irfft(s, m); return x / np.abs(x).max()
    def motor(a, b, v=.10): m = tid(b - a); legg_(stoy(m, 40, 700, 6) * ramme(m, .1, .25), a, v)
    def smell(t, v): m = tid(2.6); u = np.arange(m) / TAKT; legg_(stoy(m, 25, 3500, 3) * np.exp(-3.4 * u), t, .5 * v); legg_(np.sin(2 * np.pi * (38 * u + 34 * (1 - np.exp(-7 * u)) / 7)) * np.exp(-2.2 * u), t, .5 * v)
    def klokke(t, toner, v=.04, d=.12):
        for k, f in enumerate(toner): m = tid(1.6); u = np.arange(m) / TAKT; legg_((np.sin(2 * np.pi * f * u) + .3 * np.sin(2 * np.pi * 2.76 * f * u) * np.exp(-7 * u)) * np.exp(-3 * u) * ramme(m, .004, .2), t + d * k, v, .4 * (-1) ** k)
    def klikk(t, v=.05): m = tid(.05); u = np.arange(m) / TAKT; legg_(stoy(m, 800, 5000, 9) * np.exp(-110 * u), t, v)
    # Musikken: fire akkorder om igjen, ett slag per halve sekund i en stille arpeggio etter starten
    A = [(110, 164.8, 220, 261.6), (87.3, 174.6, 220, 349.2), (130.8, 196, 261.6, 329.6), (98, 196, 246.9, 293.7)]; a0 = S["pilot"]["fra"]; k = 0; t = 0.
    while t < V:
        L = 4.; m = tid(L + 1.2); u = np.arange(m) / TAKT; toner = A[k % 4]; r = ramme(m, 1.0, 1.2)
        for j, f in enumerate(toner):
            for d, p in ((-.0015, -.5), (.0015, .5)): legg_((np.sin(2 * np.pi * f * (1 + d) * u) + .2 * np.sin(4 * np.pi * f * (1 + d) * u)) * r / (1 + .4 * j), t, .013, p)
        if t >= a0 - .1:
            for i in range(8): f = toner[(0, 1, 2, 3, 2, 1, 2, 3)[i]] * 2; m = tid(.7); u = np.arange(m) / TAKT; legg_((np.sin(2 * np.pi * f * u) + .25 * np.sin(4 * np.pi * f * u)) * np.exp(-6 * u) * ramme(m, .006, .1), t + i * .5, .016, .35 * (-1) ** i)
        t += L; k += 1
    treff = naar("intro", 442); m = tid(.8); legg_(stoy(m, 300, 3000, 2) * np.linspace(0, 1, m) ** 3, treff - .8, .18, .4); smell(treff, 1.1)
    K, R = merker("krasj"), merker("regn"); motor(naar("krasj", K["gass"]), naar("krasj", K["krasj"]), .14); smell(naar("krasj", K["krasj"]), 1)
    tF = naar("regn", R["F"]); klikk(tF, .10); m = tid(.9); u = np.arange(m) / TAKT; legg_(np.sin(2 * np.pi * (420 * u - 190 * u ** 2)) * np.exp(-4 * u), tF, .05)   # tida stanser
    for i in range(4): klikk(naar("regn", R["skriv"] + 6 * i), .06)
    klikk(naar("regn", R["kjor"]), .08); land = naar("regn", R["landet"]); motor(naar("regn", R["kjor"]) + 1.9, land, .13); klokke(land + .25, (659.3, 784, 1046.5), .05, .22)
    klokke(S["kartet"]["fra"] + 1.2, (784, 1046.5), .035)
    for t in (S["kartet"]["fra"] + 3.5 + 1.15, S["kartet"]["fra"] + 3.5 + 2.75, S["ombord"]["fra"] + 2.7, S["eget"]["fra"] + 1.2): klikk(t, .06)
    f = S["verdener"]["fra"]; motor(f, f + 1.6, .09); motor(f + 3, f + 5.4, .10); m = tid(2.5); legg_(stoy(m, 250, 1500, 12) * ramme(m, .3, .4), f + 3, .05); motor(f + 7.6, f + 8.3, .08); m = tid(1.); u = np.arange(m) / TAKT; legg_(stoy(m, 1200, 7000, 14) * np.exp(-5 * u), f + 8.3, .10); klokke(f + 6.4, (523.3,), .04)
    klokke(naar("krana", merker("krana")["framme"]) or f, (784, 1046.5), .035); klokke(naar("motor", merker("motor")["inn"]) + .1, (659.3, 987.8), .035)
    a = S["slutt"]["fra"]; motor(a, V, .11); klokke(a + 4.4, (523.3, 659.3, 784, 1046.5), .05, .2)
    e = np.abs(tale); v = tid(.18); e = np.convolve(np.pad(e, (v, v), mode="edge")[::16], np.ones(2 * v // 16) / (2 * v // 16), mode="same"); e = np.interp(np.arange(n), (np.arange(len(e)) * 16) - v, e); ut *= (1 - .5 * np.clip(e / .035, 0, 1))[:, None].astype(np.float32)
    x = np.tanh((ut * 1.25 + tale[:, None]) * 1.05) / 1.05 * ramme(n, .05, .9)[:, None]
    with wave.open(ut_, "wb") as w: w.setparams((2, 2, TAKT, 0, "NONE", "")); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("ut"); a.add_argument("--tider", default=""); a.add_argument("--traader", type=int, default=7); v = a.parse_args()
    if v.tider:
        os.makedirs(v.ut, exist_ok=True); T = [float(x) for x in v.tider.split(",")]
        with ProcessPoolExecutor(v.traader) as e: [Image.frombytes("RGB", (B, H), r).save(os.path.join(v.ut, f"{t:05.1f}.jpg"), quality=90) for t, r in zip(T, e.map(jobb, [round(t * FPS) for t in T]))]
        sys.exit()
    N = round(V * FPS); wav = v.ut[:-4] + ".wav"; lyd(wav); plakat = round((S["slutt"]["fra"] + 7) * FPS)
    f = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{B}x{H}", "-r", str(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-crf", "24", "-preset", "medium", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", v.ut], stdin=subprocess.PIPE)
    with ProcessPoolExecutor(v.traader) as e:
        for fra in range(0, N, 140):
            for b, r in enumerate(e.map(jobb, range(fra, min(N, fra + 140)), chunksize=4), fra):
                f.stdin.write(r)
                if b == plakat: Image.frombytes("RGB", (B, H), r).resize((1280, 720), Image.LANCZOS).save(v.ut[:-4] + ".webp", quality=82)
    f.stdin.close(); f.wait(); os.remove(wav); print("Ferdig:", v.ut, round(V, 1), "s", round(os.path.getsize(v.ut) / 1e6, 1), "MB")
