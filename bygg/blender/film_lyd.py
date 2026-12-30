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

def bland_sorlys(tale, P, takt):
    """Lyden i sluttfilmen: myke akkorder som blir varmere, reléer som slår inn når vinduene tennes, og motorene til slutt."""
    n = len(tale); S = {q["navn"]: q for q in P}; ut = np.zeros((n, 2), np.float32); g = np.random.default_rng(11); tid = lambda s: round(s * takt); F = lambda navn, i=0.0: S[navn]["fra"] + i; slutt = n / takt
    def legg(x, fra, styrke, pan=0.0): a = round(fra * takt); x = np.asarray(x)[: max(0, n - a)] * styrke; ut[a:a + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.41; ut[a:a + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.41
    def ramme(m, inn, ute): u = np.arange(m) / takt; return np.clip(u / inn, 0, 1) * np.clip((m / takt - u) / ute, 0, 1)
    def stoy(m, lav, hoy, fro): f = np.fft.rfftfreq(m, 1 / takt); s = np.fft.rfft(np.random.default_rng(fro).normal(size=m)); s *= (f > lav) * (f < hoy) / np.maximum(f, lav) ** .5; x = np.fft.irfft(s, m); return (x / np.abs(x).max()).astype(np.float32)
    # Akkordene: (scene, tonene). Alene og mørkt først, så dur når lysene tennes
    A = [("moerkt", (110, 164.8, 261.6)), ("tennes", (87.3, 174.6, 261.6, 349.2)), ("mote", (130.8, 196, 329.6, 392)), ("hender", (98, 196, 293.7, 493.9)), ("plata", (110, 220, 329.6, 523.3)), ("avreise", (87.3, 220, 349.2, 523.3)), ("hjemover", (65.4, 196, 392, 523.3, 659.3))]
    for k, (navn, toner) in enumerate(A):
        a = max(0, F(navn) - .8); b = min(slutt, F(navn) + S[navn]["varighet"] + 1.4); m = tid(b - a); u = np.arange(m) / takt; r = ramme(m, 2.0, 2.0)
        for j, f in enumerate(toner):
            for d, p in ((-.0016, -.5), (.0016, .5)): legg((np.sin(2 * np.pi * f * (1 + d) * u + .5 * np.sin(2 * np.pi * (.13 + .02 * j) * u)) + .22 * np.sin(4 * np.pi * f * (1 + d) * u)) * r / (1 + .35 * j), a, .017 if k else .012, p)
    # Klokketoner, en liten melodi som kommer igjen
    for navn, i, toner in (("mote", 4.4, (659.3, 784, 1046.5)), ("hender", 5.4, (587.3, 784, 987.8)), ("avreise", 5.4, (698.5, 880, 1046.5)), ("hjemover", 4.2, (784, 1046.5, 1318.5, 1568))):
        for k, f in enumerate(toner): m = tid(2.6); u = np.arange(m) / takt; legg((np.sin(2 * np.pi * f * u) + .3 * np.sin(2 * np.pi * 2.76 * f * u) * np.exp(-6 * u)) * np.exp(-2.1 * u) * ramme(m, .006, .3), F(navn, i + .42 * k), .030, .5 * (-1) ** k)
    # Reléene: ett klikk og et lite brum for hvert vindu (samme tider som i film_sorlys.py)
    ant = 17
    for k, a in enumerate(np.linspace(.9, S["tennes"]["varighet"] - 3.0, ant)): m = tid(.22); u = np.arange(m) / takt; legg(stoy(m, 500, 5000, 40 + k) * np.exp(-60 * u) + .5 * np.sin(2 * np.pi * (180 + 9 * k) * u) * np.exp(-22 * u), F("tennes", a), .11, .8 - 1.6 * k / ant)
    a = F("tennes", S["tennes"]["varighet"] - 3.3); m = tid(2.4); u = np.arange(m) / takt; legg(np.sin(2 * np.pi * (70 * u + 24 * u ** 2)) * ramme(m, 1.4, .8), a, .07)
    a = F("tennes", 1.0); m = tid(F("hender") - a); legg((.5 * stoy(m, 40, 170, 1) + .2 * np.sin(2 * np.pi * 55 * np.arange(m) / takt)) * ramme(m, 7, 1.5), a, .075)   # maskinene om bord
    m = tid(7); legg(stoy(m, 40, 500, 3) * ramme(m, 1.2, 4.5), F("mote", .3), .10, -.4)   # Nordlys bremser
    for i in (1.4, 4.1): m = tid(3.0); u = np.arange(m) / takt; legg(stoy(m, 300, 2200, 9 + int(i)) * np.sin(np.pi * u / 3) ** 2, F("hender", i), .035)   # pusten i hjelmen
    m = tid(.4); u = np.arange(m) / takt; legg((stoy(m, 80, 1200, 21) + np.sin(2 * np.pi * 92 * u)) * np.exp(-17 * u), F("plata", 3.1), .15)   # hånda mot plata
    a = F("avreise", .5); m = n - tid(a); u = np.arange(m) / takt; legg((.8 * stoy(m, 35, 600, 6) + .25 * stoy(m, 600, 3000, 8)) * np.interp(u, [0, 1.4, 4, m / takt - 6, m / takt], [0, 1, .7, .35, 0]), a, .26)
    e = np.abs(tale); v = tid(.18); e = np.convolve(np.pad(e, (v, v), mode="edge")[::16], np.ones(2 * v // 16) / (2 * v // 16), mode="same"); e = np.interp(np.arange(n), (np.arange(len(e)) * 16) - v, e); ut *= (1 - .5 * np.clip(e / .035, 0, 1))[:, None].astype(np.float32); x = ut * 1.3 + tale[:, None]; return np.tanh(x * 1.05) / 1.05

def bland_hjem(tale, P, takt):
    """Lyden i «Nordlys flyr»: sveisebrus, luka, to host fra motoren og så brøl. Til slutt tre pip og ordet over radio."""
    n = len(tale); S = {q["navn"]: q for q in P}; ut = np.zeros((n, 2), np.float32); tid = lambda s: round(s * takt); F = lambda navn, i=0.0: S[navn]["fra"] + i; slutt = n / takt
    def legg(x, fra, styrke, pan=0.0): a = round(fra * takt); x = np.asarray(x)[: max(0, n - a)] * styrke; ut[a:a + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.41; ut[a:a + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.41
    def ramme(m, inn, ute): u = np.arange(m) / takt; return np.clip(u / inn, 0, 1) * np.clip((m / takt - u) / ute, 0, 1)
    def stoy(m, lav, hoy, fro): f = np.fft.rfftfreq(m, 1 / takt); s = np.fft.rfft(np.random.default_rng(fro).normal(size=m)); s *= (f > lav) * (f < hoy) / np.maximum(f, lav) ** .5; x = np.fft.irfft(s, m); return (x / np.abs(x).max()).astype(np.float32)
    A = [("sveis", (110, 164.8, 220)), ("lasta", (98, 196, 293.7)), ("ombord", (130.8, 196, 329.6, 392)), ("tenning", (87.3, 174.6, 261.6)), ("flyr", (65.4, 130.8, 196, 329.6, 523.3)), ("natt", (110, 164.8, 261.6)), ("ordet", (55, 110, 164.8, 246.9))]
    for k, (navn, toner) in enumerate(A):
        a = max(0, F(navn) - .8); b = min(slutt, F(navn) + S[navn]["varighet"] + 1.4); m = tid(b - a); u = np.arange(m) / takt; r = ramme(m, 2.0, 2.0)
        for j, f in enumerate(toner):
            for d, p in ((-.0016, -.5), (.0016, .5)): legg((np.sin(2 * np.pi * f * (1 + d) * u + .5 * np.sin(2 * np.pi * (.13 + .02 * j) * u)) + .22 * np.sin(4 * np.pi * f * (1 + d) * u)) * r / (1 + .35 * j), a, .017 if k else .012, p)
    for navn, i, toner in (("ombord", 4.0, (659.3, 784, 1046.5)), ("flyr", 4.4, (784, 1046.5, 1318.5, 1568))):
        for k, f in enumerate(toner): m = tid(2.6); u = np.arange(m) / takt; legg((np.sin(2 * np.pi * f * u) + .3 * np.sin(2 * np.pi * 2.76 * f * u) * np.exp(-6 * u)) * np.exp(-2.1 * u) * ramme(m, .006, .3), F(navn, i + .42 * k), .030, .5 * (-1) ** k)
    # Sveisingen: knitrende brus som slutter når sømmen er ferdig (samme tid som i film_hjem.py)
    m = tid(S["sveis"]["varighet"] - .6); u = np.arange(m) / takt; g = np.random.default_rng(3); sprak = np.repeat(g.random(m // 400 + 1), 400)[:m]; legg(stoy(m, 900, 7000, 12) * (.35 + .65 * sprak) * ramme(m, .4, .08), 0, .055, -.35); legg(np.sin(2 * np.pi * 100 * u) * ramme(m, .4, .08), 0, .014, -.35)
    m = tid(S["lasta"]["varighet"] + .6); legg(stoy(m, 40, 600, 6) * ramme(m, .8, 1.6), F("lasta"), .13, .25)   # motoren til Dråpen
    m = tid(1.7); u = np.arange(m) / takt; legg((.7 * stoy(m, 60, 500, 4) + .35 * np.sin(2 * np.pi * 70 * u)) * ramme(m, .25, .2), F("ombord", 3.0), .13); m = tid(.5); u = np.arange(m) / takt; legg((stoy(m, 60, 900, 5) + np.sin(2 * np.pi * 62 * u)) * np.exp(-14 * u), F("ombord", 4.6), .24)   # dørene
    v = S["ombord"]["varighet"]
    for k, a in enumerate(np.linspace(v - 4.4, v - 1.4, 17)): m = tid(.22); u = np.arange(m) / takt; legg(stoy(m, 500, 5000, 40 + k) * np.exp(-60 * u) + .5 * np.sin(2 * np.pi * (180 + 9 * k) * u) * np.exp(-22 * u), F("ombord", a), .09, 1.6 * k / 17 - .8)   # vinduene tennes
    # Motoren: samme tider som trekk() i film_hjem.py
    T0 = 4.75
    for i, st in ((T0 - 3.0, .16), (T0 - 1.4, .22)): m = tid(.9); u = np.arange(m) / takt; legg((stoy(m, 30, 700, 30 + int(10 * i)) + .6 * np.sin(2 * np.pi * (70 * u - 25 * u ** 2))) * np.exp(-5 * u) * ramme(m, .05, .2), F("tenning", i - .25), st)
    a = F("tenning", T0); b = F("natt") + .5; m = tid(b - a); u = np.arange(m) / takt; legg((.8 * stoy(m, 30, 700, 6) + .25 * stoy(m, 700, 3500, 8) + .25 * np.sin(2 * np.pi * 44 * u)) * np.interp(u, [0, .15, 1.0, F("flyr") - a, F("flyr") - a + 4, b - a - 1.2, b - a], [0, 1, .8, .55, .85, .35, 0]), a, .30)
    m = n - tid(F("natt")); legg(stoy(m, 35, 160, 9) * ramme(m, 1.5, 2.0), F("natt"), .05)   # skipet om natta
    # Tre pip, først på antenna og så fra lyset langt der ute
    for a, st in ((F("natt", S["natt"]["varighet"] - 4.4), .035), (F("ordet", 1.62), .055)):
        for k in range(3): m = tid(.24); u = np.arange(m) / takt; legg((np.sin(2 * np.pi * 880 * u) + .25 * np.sin(2 * np.pi * 1760 * u)) * ramme(m, .01, .05), a + .62 * k, st)
    # Ordet kommer over radio: bare mellomtonene og litt sus
    a = tid(F("ordet", 3.2)); tale = tale.copy(); x = tale[a:]; f = np.fft.rfftfreq(len(x), 1 / takt); s = np.fft.rfft(x); tale[a:] = np.tanh(1.8 * np.fft.irfft(s * (f > 260) * (f < 3800), len(x))) * .8
    m = tid(2.4); legg(stoy(m, 700, 4000, 17) * ramme(m, .08, .5), F("ordet", 3.35), .016)
    e = np.abs(tale); v = tid(.18); e = np.convolve(np.pad(e, (v, v), mode="edge")[::16], np.ones(2 * v // 16) / (2 * v // 16), mode="same"); e = np.interp(np.arange(n), (np.arange(len(e)) * 16) - v, e); ut *= (1 - .5 * np.clip(e / .035, 0, 1))[:, None].astype(np.float32); x = ut * 1.3 + tale[:, None]; return np.tanh(x * 1.05) / 1.05
