#!/usr/bin/env python3
# Lager js/bindingsdata.js til simuleringen sim/bindingsenergi.html: atommassene til alle nuklider som finnes i naturen,
# og noen få radioaktive nuklider som brukes i oppgavene.
# Kilde: NIST, «Atomic Weights and Isotopic Compositions for All Elements» (ascii2, isotype=all), samme fil som lag_kjernedata.py bruker.
# Bruk: python3 bygg/lag_bindingsdata.py <nist_all.txt> js/bindingsdata.js
import re, sys
t = open(sys.argv[1], encoding="utf-8").read()
rader = re.findall(r"Atomic Number = (\d+)\s+Atomic Symbol = (\S+)\s+Mass Number = (\d+)\s+Relative Atomic Mass = (\S+)\s+Isotopic Composition = ([^\n]*)", t)
EKSTRA = {("H", 3), ("He", 3), ("C", 14), ("Co", 60), ("Sr", 90), ("Kr", 92), ("Ba", 141), ("I", 131), ("Cs", 137), ("Po", 210), ("Rn", 222), ("Ra", 226), ("Pu", 239)}
ut, sett = [], set()
for z, sym, a, m, komp in rader:
    z, a = int(z), int(a)
    if sym in ("D", "T"): sym = "H"
    naturlig = komp.strip() != ""
    if not (naturlig or (sym, a) in EKSTRA) or (z, a) in sett: continue
    sett.add((z, a))
    ut.append(f'[{z},{a},"{sym}",{re.sub(r"[()#].*", "", m)},{1 if naturlig else 0}]')
open(sys.argv[2], "w", encoding="utf-8").write(
    "// Laget av bygg/lag_bindingsdata.py fra NIST «Atomic Weights and Isotopic Compositions» (hentet 27.11.2026). Ikke rediger for hånd.\n"
    "// [Z, A, symbol, atommasse i u, 1 hvis nukliden finnes i naturen]\n"
    "const BINDINGSDATA = [" + ",".join(ut) + "];\n")
print(len(ut), "nuklider")
