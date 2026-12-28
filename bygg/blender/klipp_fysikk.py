"""Fysikken i klippene: tallene som står i forklaringene, regnet ut ett sted. Kjør filen for å se dem."""
import math, numpy as np
G = 9.81
# ---------- Hva skjer nå? ----------
HF, MB, RB_ = 3.0, .030, .125            # fallhøyde (m), massen til badeballen (kg) og radien til begge ballene (m)
def fall_i_luft(m, r=RB_, h=HF, rho=1.2, cd=.47, dt=1e-4):
    """Fall med luftmotstand, oppdrift og litt luft som dras med. Gir (tid, falt lengde)."""
    V = 4 / 3 * math.pi * r ** 3; A = math.pi * r * r; ma = .5 * rho * V; t = s = v = 0.0; ut = [(0, 0)]
    while s < h: a = ((m - rho * V) * G - .5 * rho * cd * A * v * v) / (m + ma); v += a * dt; s += v * dt; t += dt; ut.append((t, s))
    return np.array(ut)
VOGN = dict(v=1.6, h=1.62)                # farten til vogna (m/s) og høyden ballen slippes fra over plata (m)
ROR = dict(L=1.0, vt=.15)                 # rør av kobber på 1,0 m og grensefarten til magneten (m/s)
def magnet_fall(t): tau = ROR["vt"] / G; return ROR["vt"] * (t - tau * (1 - math.exp(-t / tau))) if t > 0 else 0.0
HEIS = dict(m=60.0, a=1.5)
def vekt(a): return HEIS["m"] * (G + a) / G
if __name__ == "__main__":
    print("fall: bowlingkule %.3f s, badeball %.3f s, uten luft %.3f s" % (fall_i_luft(7.0)[-1, 0], fall_i_luft(MB)[-1, 0], math.sqrt(2 * HF / G)))
    T = math.sqrt(2 * VOGN["h"] / G); print("vogn: falltid %.3f s, vogna går %.2f m" % (T, VOGN["v"] * T)); print("rør: lodd %.2f s, magnet %.1f s" % (math.sqrt(2 / G), ROR["L"] / ROR["vt"])); print("heis: %.1f kg oppover" % vekt(1.5))
