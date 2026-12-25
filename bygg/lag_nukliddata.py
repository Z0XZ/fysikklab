#!/usr/bin/env python3
# Lager js/nukliddata.js til simuleringen sim/grunnstoffene.html: halveringstid og viktigste henfallsmåte for kjente nuklider med Z = 1–100.
# Kilde: IAEA LiveChart of Nuclides, https://nds.iaea.org/relnsd/v1/data?fields=ground_states&nuclides=all (samme kilde som lag_kjernedata.py)
# Bruk: python3 bygg/lag_nukliddata.py <iaea.csv> js/nukliddata.js
import csv, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kjernedata import GRUNNSTOFF
HENFALL = {"B-": 1, "B-N": 1, "B-2N": 1, "2B-": 1, "B-A": 1, "EC": 2, "EC+B+": 2, "B+": 2, "2EC": 2, "2B+": 2, "B+P": 2, "ECP": 2, "ECSF": 2, "A": 3, "SF": 4, "N": 5, "2N": 5, "P": 6, "2P": 6,
           "IT": 1}   # gjelder bare Hf-183, der tabellen oppgir en overgang til grunntilstanden. Den henfaller med beta-minus.
NATUR = {(g["z"], a) for g in GRUNNSTOFF for a in [x[0] for x in g["stabile"] + g["naturlige"]]}
rader = {}
for r in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    z, n = int(r["z"]), int(r["n"])
    if not 1 <= z <= 100: continue
    # Naturlige nuklider der henfall aldri er målt (for eksempel Ce-142), regnes som stabile
    if r["half_life"] == "STABLE" or ((z, z + n) in NATUR and r["decay_1"] not in HENFALL): rader.setdefault(z, []).append((n, "0")); continue
    # Nuklider uten målt halveringstid eller henfallsmåte er ikke med
    if not r["half_life_sec"] or r["decay_1"] not in HENFALL: continue
    t = f'{float(r["half_life_sec"]):.2e}'.replace("e+0", "e").replace("e+", "e").replace("e-0", "e-").replace(".00e", "e")
    rader.setdefault(z, []).append((n, f'{HENFALL[r["decay_1"]]}:{t}'))
ut = []
for z in sorted(rader):
    ut.append(f'  "{" ".join(f"{n}:{v}" for n, v in sorted(rader[z]))}"')
navn = {g["z"]: (g["sym"], g["navn"]) for g in GRUNNSTOFF}
with open(sys.argv[2], "w", encoding="utf-8") as f:
    f.write("// Laget av bygg/lag_nukliddata.py fra IAEA LiveChart of Nuclides (hentet 25.12.2026). Ikke rediger for hånd.\n"
            "// Én linje per grunnstoff fra Z = 1. Hver nuklide er «nøytrontall:henfall:halveringstid i sekunder».\n"
            "// Henfall: 0 stabil, 1 beta-minus, 2 beta-pluss eller elektroninnfanging, 3 alfa, 4 spontan fisjon, 5 nøytron, 6 proton.\n"
            "const NUKLIDDATA = [\n" + ",\n".join(ut) + "\n];\n"
            "const GRUNNSTOFFNAVN = [" + ",".join(f'["{navn[z][0]}","{navn[z][1]}"]' for z in sorted(rader)) + "];\n")
print(sum(map(len, rader.values())), "nuklider,", os.path.getsize(sys.argv[2]) // 1024, "kB")
