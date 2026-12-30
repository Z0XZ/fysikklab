"""Engelsk tale med den frie stemmen Kokoro, og lengden på all tale i filmene fra manus.py.

  MILJO/bin/python bygg/blender/film_tale.py FILM MODELL.onnx STEMMER.bin        (miljøet er beskrevet i spole_tale.py)

Den norske talen må være lest inn først med tale_elevenlabs.py --film FILM les ID. Lyden havner i ~/Movies/fysikklab-tale/FILM/{no,en},
og lengdene i film_tale-FILM.json, som styrer hvor lenge hver scene varer. Begge språk bruker de samme bildene, så scenen må romme den lengste talen."""
import json, os, sys, wave
import numpy as np
sys.dont_write_bytecode = True
import tale_elevenlabs as T
STEMME = "Nx71NdDPCA3mcaxfmnWj"   # Sander
def skriv(fil, x):
    x = np.asarray(x, np.float32)
    with wave.open(fil, "wb") as w: w.setparams((1, 2, T.TAKT, 0, "NONE", "")); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    return round(len(x) / T.TAKT, 3)
def bare_norsk(film):
    """Filmer uten engelsk manus (spillet) trenger verken Kokoro eller eget miljø: python3 bygg/blender/film_tale.py spillet"""
    T.velg_film(film); ut = os.path.join(T.HJEM, film, "no"); os.makedirs(ut, exist_ok=True)
    l = {s[0]: dict(no=(n := skriv(os.path.join(ut, s[0] + ".wav"), T.bolger(T.fil_for(STEMME, s[0])))), en=n) for s in T.FILMER[film]["scener"]}
    json.dump(l, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"film_tale-{film}.json"), "w"), indent=1); print(film, round(sum(q["no"] for q in l.values()), 1), l)
if __name__ == "__main__" and len(sys.argv) == 2: bare_norsk(sys.argv[1])
elif __name__ == "__main__":
    import soundfile as sf
    from kokoro_onnx import Kokoro
    film, modell, stemmer = sys.argv[1:4]; T.velg_film(film); k = Kokoro(modell, stemmer); ut = os.path.join(T.HJEM, film); [os.makedirs(os.path.join(ut, l), exist_ok=True) for l in ("no", "en")]; lengder = {}
    for s in T.FILMER[film]["scener"]:
        lyd, takt = k.create(s[4].replace("Dråpen", "Drawpen"), voice="af_heart", speed=0.92, lang="en-us"); r = os.path.join(ut, "en", s[0] + ".raa.wav"); sf.write(r, lyd, takt)
        lengder[s[0]] = dict(no=skriv(os.path.join(ut, "no", s[0] + ".wav"), T.bolger(T.fil_for(STEMME, s[0]))), en=skriv(os.path.join(ut, "en", s[0] + ".wav"), T.bolger(r))); os.remove(r)
    json.dump(lengder, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f"film_tale-{film}.json"), "w"), indent=1); print(film, {l: round(sum(q[l] for q in lengder.values()), 1) for l in ("no", "en")})
