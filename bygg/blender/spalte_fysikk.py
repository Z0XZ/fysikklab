"""Bølgen gjennom to spalter, regnet ut med Huygens' prinsipp. Brukes både til scenene og til figurene, så treffene, stripene og bølgen stemmer overens.
Lengdene er tegneenheter. Forholdet mellom bølgelengden og spaltene er tegnet mye større enn i forsøket (0,123 nm mot 0,25 µm), for ellers hadde ingen sett bølgene."""
import numpy as np
D, A, L, LAM = 1.8, .58, 6.0, .36        # avstand mellom spaltene, spaltebredde, vei til skjermen, bølgelengde
YS = 4.2                                 # halve bredden på skjermen
def kilder(c, n=15): return c - A / 2 + (np.arange(n) + .5) * A / n
def psi(x, y, lam=LAM, spalter=(1, 1)):
    """Bølgen (komplekst tall) bak spaltene, for en flat bølge rett mot veggen med utslag 1."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); u = np.zeros(x.shape, complex); k = 2 * np.pi / lam; n = 15
    for w, c in zip(spalter, (-D / 2, D / 2)):
        for y0 in kilder(c, n) if w else (): r = np.sqrt(x * x + (y - y0) ** 2 + 1e-4); u += np.exp(1j * (k * r - np.pi / 4)) / np.sqrt(r * lam) * (x / r) * (A / n)
    return u
Y = np.linspace(-YS, YS, 841)
def moenster(lam=LAM):
    """Sannsynligheten langs skjermen. Vi bruker formelen for stor avstand, som i forsøket, der skjermen står en meter unna."""
    return np.cos(np.pi * D * Y / (lam * L)) ** 2 * np.sinc(A * Y / (lam * L)) ** 2
def bredt(lam=LAM): return .5 * np.sinc(A * Y / (lam * L)) ** 2       # uten interferens: samme bredde, ingen striper
def trekk(I, n, seed=3): r = np.random.default_rng(seed); c = np.cumsum(I); return np.interp(r.random(n) * c[-1], c, Y)
def trekk_kuler(n, seed=4, kanon=5.4): r = np.random.default_rng(seed); return (r.choice([-1, 1], n) * D / 2 + r.uniform(-.5, .5, n) * (A - .14)) * (kanon + L) / kanon
HOYDE = lambda n, seed=8: np.random.default_rng(seed).uniform(.28, 2.42, n)
def tidspunkt(n, punkter):
    """Når treff nummer k kommer. punkter er (sekunder, antall), og antallet vokser jevnt i logaritmisk skala mellom dem."""
    t, a = np.array(punkter, float).T; return np.interp(np.log(np.arange(1, n + 1)), np.log(a), t)
MANGE = ((.7, 1), (2.2, 5), (5.0, 50), (8.4, 1200), (11.2, 5000)); N = 5000
