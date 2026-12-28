"""Legger bokstavene A, B og C på bildene fra klipp.py, og lager de ferdige klippene.

  python3 klipp_sett.py NAVN BILDEMAPPE UTMAPPE --tider 1,2.5     enkeltbilder
  python3 klipp_sett.py NAVN BILDEMAPPE UT.mp4                   hele klippet, 30 bilder i sekundet, uten lyd"""
import argparse, json, os, subprocess, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from film_tegn import font, SS, F1, PAPIR, BLEKK
from film_plan import FPS
FARGE = {"A": (255, 138, 80), "B": (80, 214, 190), "C": (255, 205, 90)}
def bilde(navn, mappe, b):
    im = Image.open(os.path.join(mappe, f"{b:05d}.png")).convert("RGB"); m = json.load(open(os.path.join(mappe, f"{b:05d}.json"))); q = 2; lag = None
    for k, (x, y, u) in m.items():
        if u < .02 or k not in FARGE: continue
        lag = im.resize((im.width * q, im.height * q), Image.LANCZOS) if lag is None else lag; o = lag.copy(); d = ImageDraw.Draw(o); x, y, r = x * lag.width, y * lag.height, 31 * q; d.ellipse((x - r, y - r, x + r, y + r), fill=PAPIR, outline=FARGE[k], width=5 * q); d.text((x, y), k, font=font(38 * q / SS, " Bold"), fill=FARGE[k], anchor="mm"); lag = Image.blend(lag, o, min(1, u))
    im = im if lag is None else lag.resize(im.size, Image.LANCZOS)
    return im
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("navn"); a.add_argument("mappe"); a.add_argument("ut"); a.add_argument("--tider", default=""); v = a.parse_args()
    if v.tider:
        os.makedirs(v.ut, exist_ok=True)
        for t in v.tider.split(","): b = round(float(t) * FPS); bilde(v.navn, v.mappe, b).save(os.path.join(v.ut, f"{b:05d}.png"))
        sys.exit()
    N = len([f for f in os.listdir(v.mappe) if f.endswith(".json")]); f = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-g", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart", v.ut], stdin=subprocess.PIPE)
    for b in range(N): f.stdin.write(bilde(v.navn, v.mappe, b).tobytes())
    f.stdin.close(); f.wait(); print("Ferdig:", v.ut, N, "bilder", round(os.path.getsize(v.ut) / 1e6, 1), "MB")
