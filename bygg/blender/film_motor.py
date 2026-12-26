"""Rendrer filmene fra manus.py. Hver film har en modul med OPPTAK, en liste med (første scene, siste scene, byggefunksjon).

  B=/Applications/Blender.app/Contents/MacOS/Blender
  $B -b --factory-startup -P bygg/blender/film_motor.py -- FILM UTMAPPE --tider 3,12.5         enkeltbilder (sekunder i filmen)
  $B -b --factory-startup -P bygg/blender/film_motor.py -- FILM UTMAPPE --opptak 0,2 --del 0/2  alle bildene i noen av opptakene (bilder som finnes, hoppes over)

En scene kan deles: «dverg:0.5» betyr halvveis i scenen. Byggefunksjonen får et opptak o og gir tilbake en funksjon som setter scenen til tiden t
(sekunder i filmen). Kjør bare én prosess om gangen, og ikke mens Mac-en brukes til annet: To samtidige prosesser har låst skjermen. Bildene heter 00000.png osv., med navnelappene i 00000.json. film_sett.py legger på tekst, figurer og tale."""
import argparse, importlib, json, os, sys, time
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from felles_scene import *
from film_plan import *
class Opptak:
    def __init__(o, film, fra, til):
        o.scener = plan(film); o.S = {s["navn"]: s for s in o.scener}
        def tid(k, slutt): n, _, d = k.partition(":"); s = o.S[n]; return s["fra"] + s["varighet"] * (float(d) if d else slutt)
        o.fra, o.til = tid(fra, 0), tid(til, 1); o.varighet = o.til - o.fra
    def i(o, navn, t): return t - o.S[navn]["fra"]           # sekunder siden scenen startet
    def u(o, navn, t): return o.i(navn, t) / o.S[navn]["varighet"]
    def navn(o, t): return finn(o.scener, t)["navn"]
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("film"); a.add_argument("ut"); a.add_argument("--tider", default=""); a.add_argument("--opptak", default=""); a.add_argument("--del", dest="delt", default="0/1"); a.add_argument("--lapper", action="store_true", help="skriv bare navnelappene på nytt, uten å rendre"); v = a.parse_args(sys.argv[sys.argv.index("--") + 1:]); os.makedirs(v.ut, exist_ok=True)
    M = importlib.import_module("film_" + v.film); tider = [float(x) for x in v.tider.split(",") if x]; velg = [int(x) for x in v.opptak.split(",") if x]; k, n = map(int, v.delt.split("/"))
    for nr, (fra, til, bygg) in enumerate(M.OPPTAK):
        if bygg is None or velg and nr not in velg: continue
        o = Opptak(v.film, fra, til); b0, b1 = round(o.fra * FPS), round(o.til * FPS)
        bilder = [round(x * FPS) for x in tider if b0 <= round(x * FPS) < b1] if tider else range(b0, b1); bilder = [b for b in bilder if b % n == k or tider]; bilder = [b for b in bilder if tider or v.lapper or not os.path.exists(os.path.join(v.ut, f"{b:05d}.json"))]
        if not bilder: continue
        s, sett = bygg(o); s.S.render.use_persistent_data = True; t0 = time.time()
        for b in bilder: sett(b / FPS); s.ta(os.path.join(v.ut, f"{b:05d}"), not v.lapper); time.sleep(0 if v.lapper else float(os.environ.get("PUST", ".1")))   # skjermen må også få bruke skjermkortet
        print(f"OPPTAK {nr} {fra}–{til}: {len(bilder)} bilder, {(time.time() - t0) / len(bilder):.2f} s per bilde", flush=True)
