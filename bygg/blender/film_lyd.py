"""Lyden i introfilmen til Siste dråpe. Alt er laget her med støy og sinustoner, så det er ingen opphavsrett å tenke på."""
import numpy as np
def bland(tale, P, takt):
    n = len(tale); g = np.random.default_rng(7); S = {q["navn"]: q for q in P}; t = np.arange(n) / takt; ut = np.zeros((n, 2), np.float32)
    def filtrert(m, lav, hoy, frø):   # støy mellom to frekvenser
        f = np.fft.rfftfreq(m, 1 / takt); s = np.fft.rfft(np.random.default_rng(frø).normal(size=m)); s *= (f > lav) * (f < hoy) / np.maximum(f, lav) ** .5; x = np.fft.irfft(s, m); return (x / np.abs(x).max()).astype(np.float32)
    def legg(x, fra, styrke, pan=0.0):
        a = round(fra * takt); x = np.asarray(x)[: max(0, n - a)] * styrke; ut[a:a + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.41; ut[a:a + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.41
    def ramme(m, inn, ute): u = np.arange(m) / takt; return np.clip(u / inn, 0, 1) * np.clip((m / takt - u) / ute, 0, 1)
    F = lambda navn, i=0.0: S[navn]["fra"] + i; tid = lambda s: round(s * takt); treff = F("treff", 1.0)
    # Brummingen om bord fram til treffet, og en mørk klang etterpå
    m = tid(treff); x = .5 * filtrert(m, 30, 160, 1) + .20 * np.sin(2 * np.pi * 55 * t[:m]) + .12 * np.sin(2 * np.pi * 82.5 * t[:m]); legg(x * ramme(m, 2.5, .02), 0, .16)
    for k, (f, v) in enumerate(((55, 1), (65.4, .7), (82.4, .6), (110, .3), (164.8, .18))): m = n - tid(treff + .6); u = np.arange(m) / takt; legg(np.sin(2 * np.pi * f * u + .6 * np.sin(2 * np.pi * (.11 + .03 * k) * u)) * ramme(m, 5, 3) * v, treff + .6, .055, (-1) ** k * .4)
    # Varsellyset piper
    for k in range(4): m = tid(.16); u = np.arange(m) / takt; legg((np.sin(2 * np.pi * 740 * u) + .4 * np.sin(2 * np.pi * 1480 * u)) * ramme(m, .01, .06), F("stille", 3.2 + .9 * k), .05, .25)
    # Meteoritten: sus, smell og rusk
    m = tid(.8); legg(filtrert(m, 300, 3000, 2) * np.linspace(0, 1, m) ** 3, treff - .8, .30, .4); m = tid(3.2); u = np.arange(m) / takt
    legg(filtrert(m, 25, 4000, 3) * np.exp(-3.2 * u), treff, .95); legg(np.sin(2 * np.pi * (38 * u + 34 * (1 - np.exp(-7 * u)) / 7)) * np.exp(-1.9 * u), treff, .75)
    for k in range(26): m = tid(.25); u = np.arange(m) / takt; f = g.uniform(500, 2600); legg(np.sin(2 * np.pi * f * u) * np.exp(-g.uniform(18, 45) * u) * g.uniform(.2, 1), treff + .15 + g.exponential(.7), .055, g.uniform(-.8, .8))
    m = tid(2.2); u = np.arange(m) / takt; legg(np.sin(2 * np.pi * (120 * u - 22 * u ** 2)) * np.exp(-1.2 * u) * ramme(m, .05, .5), treff + .4, .13)   # strømmen dør ut
    # Dråpene: små, myke klanger
    for k in range(15): m = tid(.5); u = np.arange(m) / takt; f = g.choice([659, 784, 988, 1175, 1319]); legg(np.sin(2 * np.pi * f * u * (1 + .02 * np.exp(-30 * u))) * np.exp(-9 * u), F("lekkasje", .4 + .47 * k + .1 * g.random()), .035, g.uniform(-.7, .7))
    # Luka, koblingen og motoren
    m = tid(2.3); u = np.arange(m) / takt; legg((.7 * filtrert(m, 60, 500, 4) + .35 * np.sin(2 * np.pi * 70 * u)) * ramme(m, .25, .3), F("draapen", .5), .15); m = tid(.5); u = np.arange(m) / takt
    for i in (2.85, 8.3): legg((filtrert(m, 60, 900, 5) + np.sin(2 * np.pi * 62 * u)) * np.exp(-14 * u), F("draapen", i), .24)
    a = F("pilot", 1.45); m = n - tid(a); u = np.arange(m) / takt; brus = .8 * filtrert(m, 40, 700, 6) + .28 * filtrert(m, 700, 3500, 8); kurve = np.interp(u, [0, .15, .8, S["maanen"]["fra"] - a, S["maanen"]["fra"] - a + 1.5, m / takt - 1, m / takt], [0, 1, .75, .55, .42, .36, 0]); legg(brus * kurve, a, .36)
    # Talen skal alltid høres: effektene dempes når noen snakker
    e = np.abs(tale); v = tid(.18); e = np.convolve(np.pad(e, (v, v), mode="edge")[::16], np.ones(2 * v // 16) / (2 * v // 16), mode="same"); e = np.interp(np.arange(n), (np.arange(len(e)) * 16) - v, e); demp = 1 - .55 * np.clip(e / .035, 0, 1); ut *= demp[:, None].astype(np.float32); x = ut * .8 + tale[:, None]; return np.tanh(x * 1.05) / 1.05
