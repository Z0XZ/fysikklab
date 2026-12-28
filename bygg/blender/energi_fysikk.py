"""Banene og energiene i «Hvor ble energien av?». Brukes både til scenene og til stolpene, så de stemmer overens.
Høydene og massen er fra simuleringen sim/berg-og-dal: start 8,0 m over bakken, dal 0,5 m, masse 500 kg."""
import numpy as np
G, M, H0, HB = 9.81, 500.0, 8.0, 0.5
def dal(x, topp=8.6, b=14.0):       # en dal mellom to topper, bunnen er i x = 0
    return HB + (topp - HB) * .5 * (1 - np.cos(np.pi * np.clip(np.abs(x) / b, 0, 1)))
def bane(topp2=8.6, b=14.0): x = np.linspace(-b, b, 721); return x, np.where(x < 0, dal(x, 8.6, b), dal(x, topp2, b))
def kjor(x, z, x0, mu=0.0, luft=0.0, T=60.0, dt=.004, stopp=True):
    """Vogna slippes i ro fra x0. Gir tid, sted, høyde, fart og energien som er gått over til indre energi (J)."""
    d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(z)))]); st = np.gradient(z, d); kr = np.gradient(np.arcsin(np.clip(st, -1, 1)), d); s = float(np.interp(x0, x, d)); v = 0.0; Q = 0.0; ut = []
    for k in range(int(T / dt)):
        si = float(np.interp(s, d, st)); ko = float(np.interp(s, d, kr)); N = max(0.0, G * np.sqrt(1 - si * si) + v * v * ko); f = mu * N + luft * v * v; a = -G * si
        ut.append((k * dt, s, float(np.interp(s, d, x)), float(np.interp(s, d, z)), v, Q))
        if v == 0 and abs(a) <= mu * N: a = 0; f = 0
        w = v + (a - np.sign(v if v else a) * f) * dt
        if v and np.sign(w) != np.sign(v) and abs(a) <= mu * N: w = 0
        Q += f * abs(v) * dt * M; v = w; s += v * dt
    return np.array(ut)
class Tur:
    def __init__(t, topp2=8.6, **k):
        t.x, t.z = bane(topp2); i = np.argmin(np.abs(t.z[:360] - H0)); t.x0 = float(t.x[i]); t.u = kjor(t.x, t.z, t.x0, **k); t.E0 = M * G * (float(np.interp(t.x0, t.x, t.z)) - HB)
    def naa(t, tid): return [float(np.interp(tid, t.u[:, 0], t.u[:, k])) for k in range(1, 6)]       # vei, x, z, fart, Q
    def energi(t, tid):
        """Andeler av energien ved start: potensiell (over dalbunnen), kinetisk og indre."""
        s, x, z, v, Q = t.naa(tid); ep = M * G * (z - HB) / t.E0; q = Q / t.E0; return ep, max(0.0, 1 - ep - q), q
FRI, MED = dict(mu=0.0, luft=0.0), dict(mu=.045, luft=.0016)
if __name__ == "__main__":
    t = Tur(); print("E0", t.E0, "omløp", t.u[np.argmax(t.u[:, 2]), 0], "største fart", t.u[:, 4].max()); f = Tur(**MED)
    for a in (0, 5, 10, 20, 30, 40, 50): print(a, [round(q, 2) for q in f.naa(a)], [round(q, 2) for q in f.energi(a)])
    k = Tur(topp2=11.0); print("høyeste punkt mot høy topp", k.u[:, 3].max(), k.u[np.argmax(k.u[:, 2]), 0])
    print("kJ", 500 * 9.81 * 7.5 / 1e3, "varmer 0,5 kg vann", 500 * 9.81 * 7.5 / (4180 * .5))
