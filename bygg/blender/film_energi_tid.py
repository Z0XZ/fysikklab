"""Hvor langt vogna er kommet i energi_fysikk.py til hvert sekund av scenene. Brukes av film_energi.py og av stolpene i film_paneler_f3.py."""
SAKTE, START = .34, 2.3
def fri(i, T2):
    """ned og sum: sakte film på vei ned, så nesten vanlig fart. T2 er lengden på scenen ned."""
    return max(0, min(i, T2) - START) * SAKTE + max(0, i - T2) * .92 if i > START else 0
def apning(i): return max(0, i - .3) * 2.6
def med(i): return max(0, i - 1.6) * 2.3
def snu(T): return next(k for k in range(1200, len(T.u)) if T.u[k, 4] <= 0) * .004
def topp(i, T): TT = snu(T); return .6 + max(0, i) * (TT - .6) / 5.2 if i < 5.2 else TT + (i - 5.2) * .8
def kval(i): return max(0, i - 1.4) * 3.0
