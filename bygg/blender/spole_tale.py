"""Leser inn manuset i spole_plan.py med den frie stemmen Kokoro (Apache 2.0), og måler hvor lenge hver scene varer.

  python3.12 -m venv MILJO && MILJO/bin/pip install kokoro-onnx soundfile
  Last ned kokoro-v1.0.onnx og voices-v1.0.bin fra github.com/thewh1teagle/kokoro-onnx (Releases)
  MILJO/bin/python bygg/blender/spole_tale.py MODELL.onnx STEMMER.bin MAPPE [stemme]

Lager én lydfil per scene i MAPPE, og skriver lengdene til spole_tale.json, som styrer resten av filmen.
"""
import json, os, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
sys.dont_write_bytecode = True
import spole_plan as P
modell, stemmer, ut = sys.argv[1:4]; stemme = sys.argv[4] if len(sys.argv) > 4 else "af_heart"
os.makedirs(ut, exist_ok=True); k = Kokoro(modell, stemmer); lengder = {}
for m in P.MANUS:
    lyd, takt = k.create(m[6], voice=stemme, speed=0.92, lang="en-gb" if stemme[0] == "b" else "en-us")
    hores = np.flatnonzero(np.abs(lyd) > 0.01); lyd = lyd[max(0, hores[0] - takt // 20): hores[-1] + takt // 8]   # kutter stillhet i endene
    sf.write(os.path.join(ut, m[0] + ".wav"), lyd, takt); lengder[m[0]] = round(len(lyd) / takt, 3)
json.dump(lengder, open(os.path.join(P.HER, "spole_tale.json"), "w"), indent=1)
print(sum(lengder.values()), "sekunder tale")
