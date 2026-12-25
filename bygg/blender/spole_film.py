"""Legger navnelapper, tekst, graf og tale på bildene fra spole.py, og setter alt sammen til en film.

  python3 bygg/blender/spole_film.py MAPPE                      enkeltbildene i mappa får graf og tekst (skrives til MAPPE/ferdig)
  python3 bygg/blender/spole_film.py MAPPE LYDMAPPE film.mp4    lager hele filmen og plakat (film.webp). Krever ffmpeg.
  FILMSPRAAK=en python3 bygg/blender/spole_film.py …           samme, med engelsk tekst i bildet (skrives til MAPPE/ferdig-en)
"""
import glob, json, math, os, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
import spole_plan as P

EN = os.environ.get("FILMSPRAAK") == "en"
ENGELSK = {"Hvorfor er spenningen størst": "Why is the voltage greatest", "når fluksen er null?": "when the flux is zero?", "Går gjennom spolen": "Passes through the coil", "Går utenfor spolen": "Misses the coil",
 "Normalvektoren": "Normal vector", "der θ er vinkelen mellom": "where θ is the angle between", "normalvektoren og feltet": "the normal vector and the field", "Fluks": "Flux", "av den største": "of maximum", "Dreid": "Turned",
 "0° til 15°: 3 % borte": "0° to 15°: 3% gone", "75° til 90°: 26 % borte": "75° to 90°: 26% gone", "Spenningen følger endringen i fluksen per tid.": "The voltage follows the rate of change of the flux.", "N er antall vindinger.": "N is the number of turns.",
 "Spenning": "Voltage", "Hvor bratt flukskurven er": "Slope of the flux curve", "Tiden er stanset": "Time is stopped", "Spoler tilbake": "Rewinding", "Sakte film": "Slow motion", "Sett fra nordpolen": "Seen from the north pole", " %": "%"}
def o(t): return ENGELSK[t] if EN else t   # teksten på riktig språk
BR, HO, SCENE, SS = 1920, 1080, 720, 2     # scenen fyller de øverste 720 linjene; alt tegnes dobbelt så stort og krympes
PAPIR, FLATE, STREK, BLEKK, DEMPET, F1, F2 = (16, 21, 31), (23, 30, 43), (58, 69, 92), (236, 233, 224), (170, 178, 196), (255, 146, 89), (84, 210, 195)
GUL, BLAA = (255, 221, 118), (89, 124, 173)
@lru_cache(None)
def font(str_, stil=""): return ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial" + stil + ".ttf", str_ * SS)
s = lambda *k: [x * SS for x in k]
def blande(a, b, u): return tuple(round(x + (y - x) * u) for x, y in zip(a, b))
def bryt(d, tekst, f, bredde):
    ut, linje = [], ""
    for o in tekst.split():
        if d.textlength((linje + " " + o).strip(), font=f) > bredde * SS: ut.append(linje); linje = o
        else: linje = (linje + " " + o).strip()
    return ut + [linje]
def norsk(x, des=0): return f"{x:.{des}f}".replace(".", ",").replace("-", "−")
def vektorpil(d, x, y, f, b=15):   # pila over en vektorbokstav
    d.line(s(x - b, y, x + b, y), fill=f, width=4 * SS); d.polygon(s(x + b + 7, y, x + b - 5, y - 6, x + b - 5, y + 6), fill=f)

# ---------- Det som vises til høyre. Alt tegnes i et felt på 960 × 360, med origo øverst til venstre ----------
PB, PH = 960, HO - SCENE
GX, GB, GY, GH = 50, 800, 186, 100         # grafen: venstre kant, bredde, midtlinje og halv høyde
def p_tittel(d, q):
    if q["scene"]["navn"] == "apning": return
    u = P.myk((q["t_i"] - 0.6) / 0.8) if q["scene"]["navn"] == "gaten" else 1; f = blande(FLATE, BLEKK, u)
    for i, (l, farge) in enumerate(((o("Hvorfor er spenningen størst"), F1), (o("når fluksen er null?"), F2))): d.text(s(PB / 2, 145 + 66 * i), l, font=font(50, " Bold"), fill=blande(FLATE, farge, u), anchor="mm")
def p_linjer(d, q):
    for y, farge, l in ((80, GUL, o("Går gjennom spolen")), (135, BLAA, o("Går utenfor spolen"))): d.line(s(150, y, 240, y), fill=farge, width=6 * SS); d.polygon(s(262, y, 238, y - 11, 238, y + 11), fill=farge); d.text(s(290, y), l, font=font(30), fill=BLEKK, anchor="lm")
    if q["scene"]["navn"] == "normal":
        u = P.myk(q["t_i"] / 0.6); f = blande(FLATE, BLEKK, u); d.line(s(150, 190, 240, 190), fill=f, width=9 * SS); d.polygon(s(264, 190, 236, 176, 236, 204), fill=f)
        d.text(s(290, 190), o("Normalvektoren"), font=font(30), fill=f, anchor="lm"); x = 290 + d.textlength(o("Normalvektoren") + " ", font=font(30)) / SS + 9; d.text(s(x, 190), "n", font=font(32, " Italic"), fill=f, anchor="mm"); vektorpil(d, x, 170, f, 9)
        d.text(s(150, 270), "Φ = B · A · cos θ", font=font(44, " Bold"), fill=blande(FLATE, F2, u), anchor="lm"); d.text(s(560, 272), o("der θ er vinkelen mellom"), font=font(23), fill=blande(FLATE, DEMPET, u), anchor="ls")
        d.text(s(560, 302), o("normalvektoren og feltet"), font=font(23), fill=blande(FLATE, DEMPET, u), anchor="ls")
def p_maaler(d, q):
    navn, g, fl = q["scene"]["navn"], q["grad"], max(0, P.fluks(q["th"])); x0, b, y = 60, 780, 205
    d.text(s(x0, 76), o("Fluks"), font=font(30), fill=DEMPET, anchor="ls"); d.text(s(x0 + 92, 76), norsk(100 * fl) + o(" %"), font=font(62, " Bold"), fill=F2, anchor="ls")
    d.text(s(x0 + 305, 76), o("av den største"), font=font(26), fill=DEMPET, anchor="ls")
    d.text(s(x0 + b, 76), f"{norsk(g)}°", font=font(62, " Bold"), fill=BLEKK, anchor="rs"); d.text(s(x0 + b - 135, 76), o("Dreid"), font=font(30), fill=DEMPET, anchor="rs")
    d.rectangle(s(x0, y - 45, x0 + b, y + 45), fill=PAPIR); d.rectangle(s(x0, y - 45, x0 + b * fl, y + 45), fill=F2)
    c15, c75 = math.cos(math.radians(15)), math.cos(math.radians(75))
    def tap(fra, til, tekst, u, anker):   # den delen av fluksen som forsvant i denne dreiningen
        if u <= 0: return
        d.rectangle(s(x0 + b * til, y - 45, x0 + b * fra, y + 45), fill=blande(PAPIR, F1, u)); d.text(s(x0 + b * (fra if anker == "rt" else til), y + 60), tekst, font=font(27, " Bold"), fill=blande(FLATE, F1, u), anchor=anker)
    if g > 0: tap(1, max(c15, fl), o("0° til 15°: 3 % borte"), P.myk(g / 6), "rt")
    if g > 75: tap(c75, fl, o("75° til 90°: 26 % borte"), P.myk((g - 75) / 4), "lt")
    d.rectangle(s(x0, y - 45, x0 + b, y + 45), outline=DEMPET, width=2 * SS)
def p_formel(d, q):
    y = 145; f = font(76, " Bold"); d.text(s(250, y), "ε", font=f, fill=F1, anchor="mm"); d.text(s(320, y), "=", font=f, fill=BLEKK, anchor="mm"); d.text(s(440, y), "−N ·", font=f, fill=BLEKK, anchor="mm")
    b = font(62, " Bold"); d.text(s(600, y - 46), "dΦ", font=b, fill=F2, anchor="mm"); d.text(s(600, y + 46), "dt", font=b, fill=BLEKK, anchor="mm"); d.line(s(545, y, 655, y), fill=BLEKK, width=5 * SS)
    d.text(s(450, 275), o("Spenningen følger endringen i fluksen per tid."), font=font(28), fill=DEMPET, anchor="mm"); d.text(s(450, 313), o("N er antall vindinger."), font=font(24), fill=DEMPET, anchor="mm")
def p_graf(d, q, hel=False):
    g1 = q["grad"] % 360 if hel else q["grad"]; th = math.radians(g1); gx = lambda g: GX + GB * g / 360
    for g in range(0, 361, 90): d.line(s(gx(g), GY - GH - 6, gx(g), GY + GH + 6), fill=STREK, width=SS); d.text(s(gx(g), GY + GH + 14), f"{g}°", font=font(25), fill=DEMPET, anchor="mt")
    d.line(s(GX, GY, GX + GB, GY), fill=DEMPET, width=2 * SS)
    for x, l, farge in ((GX, "Fluks", F2), (GX + 170, "Spenning", F1), (GX + 385, "Hvor bratt flukskurven er", BLEKK)):
        if l == "Fluks": d.line(s(x, 36, x + 17, 36), fill=farge, width=5 * SS); d.line(s(x + 27, 36, x + 44, 36), fill=farge, width=5 * SS)
        else: d.line(s(x, 36, x + 44, 36), fill=farge, width=5 * SS if farge != BLEKK else 3 * SS)
        d.text(s(x + 56, 36), o(l), font=font(25), fill=BLEKK, anchor="lm")
    slutt = 360 if hel else g1; prikk = []
    for navn, funk, farge in (("fluks", P.fluks, F2), ("spenning", P.spenning, F1)):
        punkt = [(gx(g / 2) * SS, (GY - GH * funk(math.radians(g / 2))) * SS) for g in range(int(slutt * 2) + 1)] + [(gx(slutt) * SS, (GY - GH * funk(math.radians(slutt))) * SS)]
        if navn == "spenning": d.line(punkt, fill=farge, width=5 * SS, joint="curve")
        else:
            vei = 0
            for p, r in zip(punkt, punkt[1:]):
                if vei % (26 * SS) < 16 * SS: d.line([p, r], fill=farge, width=5 * SS)
                vei += math.dist(p, r)
        prikk.append((gx(g1), GY - GH * funk(th), farge))
    stig = GH * math.sin(th) * math.radians(1) * 360 / GB; l = 78 / math.hypot(1, stig); x, y, _ = prikk[0]; d.line(s(x - l, y - l * stig, x + l, y + l * stig), fill=BLEKK, width=3 * SS)   # tangenten
    for x, y, farge in prikk: d.ellipse(s(x - 10, y - 10, x + 10, y + 10), fill=farge, outline=FLATE, width=3 * SS)
PANEL = dict(tittel=p_tittel, linjer=p_linjer, maaler=p_maaler, formel=p_formel, graf=p_graf, hel=lambda d, q: p_graf(d, q, True))
def panel(q):
    im = Image.new("RGB", (PB * SS, PH * SS), FLATE); PANEL[q["scene"]["panel"]](ImageDraw.Draw(im), q); return im

def ferdig(bilde, merker, t):
    q = P.tilstand(t); sc, k = q["scene"], q["kamera"]
    im = Image.new("RGB", (BR * SS, HO * SS), FLATE); im.paste(bilde.convert("RGB").resize((BR * SS, SCENE * SS), Image.LANCZOS)); d = ImageDraw.Draw(im)
    def lapp(k_, synlig, farge):
        if synlig <= 0.02: return
        lag = im.crop((0, 0, BR * SS, SCENE * SS)) if synlig < 1 else None; x, y = merker[k_][0] * BR, merker[k_][1] * SCENE
        if k_ in "NS": d.text(s(x, y), k_, font=font(46, " Bold"), fill=farge, anchor="mm")
        else: d.text(s(x, y), k_, font=font(40, " Bold Italic"), fill=farge, anchor="mm", stroke_width=5 * SS, stroke_fill=PAPIR); vektorpil(d, x, y - 27, farge)
        if lag: im.paste(Image.blend(lag, im.crop((0, 0, BR * SS, SCENE * SS)), synlig))
    synlig = 1 - P.myk(k / 0.12); inn = P.myk((t - 0.8) / 0.8)
    for l in "NSB": lapp(l, synlig * inn, BLEKK if l == "B" else (255, 255, 255))
    if q["i"] >= 4: lapp("n", synlig * (P.myk(q["t_i"] / 0.5) if q["i"] == 4 else 1), BLEKK)
    def merke(x, tekst, bredde, ikon):
        d.rounded_rectangle(s(x, 32, x + bredde, 86), 27 * SS, fill=FLATE, outline=STREK, width=2 * SS); d.text(s(x + 58, 59), o(tekst), font=font(22), fill=BLEKK, anchor="lm")
        if ikon == "pause": [d.rectangle(s(x + a, 49, x + a + 6, 69), fill=BLEKK) for a in (26, 38)]
        elif ikon == "sakte": d.polygon(s(x + 28, 48, x + 28, 70, x + 46, 59), fill=BLEKK)
        else: d.ellipse(s(x + 26, 49, x + 46, 69), outline=ORANSJE, width=4 * SS)
    ORANSJE = F1
    if q["stanset"]: merke(36, "Tiden er stanset", 256, "pause")
    elif sc["navn"] == "tilbake": merke(36, "Spoler tilbake", 236, "")
    elif q["sakte"] and q["i"] > 2: merke(36, "Sakte film", 196, "sakte")
    if k > 0.97: merke(BR - 36 - (330 if EN else 290), "Sett fra nordpolen", 330 if EN else 290, "")
    d.line(s(0, SCENE, BR, SCENE), fill=STREK, width=2 * SS)
    hoyre = panel(q); forrige = P.SCENER[q["i"] - 1] if q["i"] else None
    if forrige and forrige["panel"] != sc["panel"] and q["t_i"] < 0.5: hoyre = Image.blend(panel(P.tilstand(sc["fra"] - 1e-3)), hoyre, P.myk(q["t_i"] / 0.5))
    im.paste(hoyre, tuple(s(BR - PB, SCENE + 2)))
    syn = max(0, min(1, q["t_i"] / 0.3, (sc["varighet"] - q["t_i"]) / 0.25))
    d.text(s(70, 772), sc["overskrift_en" if EN else "overskrift"], font=font(40, " Bold"), fill=blande(FLATE, BLEKK, syn))
    for i, l in enumerate(bryt(d, sc["tale" if EN else "tekst"], font(32), 830)): d.text(s(70, 840 + 47 * i), l, font=font(32), fill=blande(FLATE, (205, 209, 218), syn))
    ut = im.resize((BR, HO), Image.LANCZOS); lys = min(1, (t + 0.02) / 0.6, (P.VARIGHET - t) / 0.8)
    return Image.blend(Image.new("RGB", (BR, HO), PAPIR), ut, P.myk(lys)) if lys < 1 else ut

def lag(jobb):
    kilde, i, ut = jobb; ferdig(Image.open(kilde + ".png"), json.load(open(kilde + ".json")), i / P.FPS).save(ut, compress_level=1)
if __name__ == "__main__":
    mappe = sys.argv[1]; ut = os.path.join(mappe, "ferdig-en" if EN else "ferdig"); os.makedirs(ut, exist_ok=True)
    if len(sys.argv) == 2: jobber = [(f[:-4], int(os.path.basename(f)[:-4]), os.path.join(ut, os.path.basename(f))) for f in glob.glob(os.path.join(mappe, "[0-9]*.png"))]
    else: jobber = [(os.path.join(mappe, f"{b:04d}"), i, os.path.join(ut, f"{i:04d}.png")) for i, b in enumerate(json.load(open(os.path.join(mappe, "bruk.json"))))]
    with ProcessPoolExecutor(8) as e: list(e.map(lag, jobber, chunksize=8))
    if len(sys.argv) > 2:
        lyd, film = sys.argv[2:4]; takt = 24000; spor = bytearray(2 * round(P.VARIGHET * takt))
        for sc in P.SCENER:
            w = wave.open(os.path.join(lyd, sc["navn"] + ".wav")); assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (takt, 1, 2); b = w.readframes(w.getnframes()); fra = 2 * round((sc["fra"] + P.START) * takt); spor[fra:fra + len(b)] = b
        with wave.open(os.path.join(mappe, "tale.wav"), "wb") as w: w.setparams((1, 2, takt, 0, "NONE", "")); w.writeframes(bytes(spor))
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(P.FPS), "-i", os.path.join(ut, "%04d.png"), "-i", os.path.join(mappe, "tale.wav"), "-c:v", "libx264", "-crf", "26", "-preset", "slower", "-tune", "animation",
                        "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", film], check=True)
        plakat = next(sc for sc in P.SCENER if sc["navn"] == "ved90"); Image.open(os.path.join(ut, f"{round((plakat['fra'] + 3) * P.FPS):04d}.png")).resize((1280, 720), Image.LANCZOS).save(film[:-4] + ".webp", quality=82)
