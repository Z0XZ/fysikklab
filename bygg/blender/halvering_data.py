"""Tilfeldige henfall til filmen om halveringstid. Bildet og tallene ved siden av henter begge herfra, så de alltid stemmer overens."""
import numpy as np
from film_plan import plan, mellom, klem
def henfall(n, seed): return -np.log2(np.random.default_rng(seed).uniform(size=n))     # tida til hver kjerne henfaller, i halveringstider
N0 = 400; TAU = henfall(N0, 7); FAA = henfall(8, 5)
igjen = lambda tau, h: int((tau > h).sum())
S = {q["navn"]: q for q in plan("halvering")}
def tid_brett(t):
    """Halveringstider gått på det store brettet ved tiden t i filmen."""
    t += 1e-3   # avrundingen i planen må ikke gi forrige scene
    n = next(k for k, q in S.items() if q["fra"] <= t + 1e-6 < q["fra"] + q["varighet"] or k == "husk"); i = t - S[n]["fra"]; d = S[n]["varighet"]
    if n == "apning": return .34 * klem((i - .8) / (d - .8))
    if n == "mange": return klem((i - 2.2) / 5.2)
    if n == "igjen": return 1 + klem((i - .6) / 3.6) + klem((i - 6.0) / 2.6)
    if n == "husk": return 3 + 1.6 * klem((i - .6) / (d - 1.4))
    return 0.0
def tid_faa(i): return 3.2 * klem((i - 1.2) / 7.6)
# ---- terningene ----
ANT, KAST, T0, DT = 24, 6, 1.6, 1.72       # antall terninger, antall kast, første kast (s) og tid mellom kastene
KASTENE = np.random.default_rng(11).integers(1, 7, size=(KAST, ANT))
UTE = np.array([next((k for k in range(KAST) if KASTENE[k, j] == 6), 99) for j in range(ANT)])     # kastet der terningen viste seks
def terninger(i): return int((UTE >= sum(i > T0 + DT * k + 1.15 for k in range(KAST))).sum())
if __name__ == "__main__": print([igjen(TAU, h) for h in (0, .34, 1, 2, 3, 4, 4.6)], [igjen(FAA, h) for h in (0, 1, 2, 3)], [int((UTE >= k).sum()) for k in range(KAST + 1)])
