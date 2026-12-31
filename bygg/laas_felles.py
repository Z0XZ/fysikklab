"""Felles for laas.py, laas_tavle.py, laas_moerke.py og laas_bly.py: fra merkene i Blender til felter på bildene i «Det låste laboratoriet»."""
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
def lagre_i(ut): return lambda im, n, q=84: im.save(f"{ut}/{n}.webp", "WEBP", quality=q, method=6)
def felter(m):
    """navn_a og navn_b er to hjørner: gjør dem om til [venstre, topp, bredde, høyde] som andeler av bildet."""
    ut = {}
    for k, v in m.items():
        if k.endswith("_a"): a, b = v, m[k[:-2] + "_b"]; x, y = min(a[0], b[0]), min(a[1], b[1]); ut[k[:-2]] = [round(q, 4) for q in (x, y, abs(a[0] - b[0]), abs(a[1] - b[1]))]
        elif not k.endswith("_b"): ut[k] = [round(v[0], 4), round(v[1], 4)]
    return ut
def bit(im, f, navn, lagre, marg=.006):
    """Klipper ut et felt med myke kanter. Gir feltet med margen."""
    B, H = im.size; x, y, b, h = f; m = round(marg * B); r = [max(0, round(x * B) - m), max(0, round(y * H) - m), min(B, round((x + b) * B) + m), min(H, round((y + h) * H) + m)]; u = im.crop(r); a = Image.new("L", u.size, 0); k = max(2, m // 2); a.paste(255, (0 if r[0] == 0 else k, 0 if r[1] == 0 else k, u.width - (0 if r[2] == B else k), u.height - (0 if r[3] == H else k))); u.putalpha(a.filter(ImageFilter.GaussianBlur(k / 2))); lagre(u, navn); return [round(q, 4) for q in (r[0] / B, r[1] / H, u.width / B, u.height / H)]
def paa_bildet(boks, fra, mot, brenn=25):
    x0, y0, z0, x1, y1, z1 = boks; f = [b - a for a, b in zip(fra, mot)]; l = sum(q * q for q in f) ** .5; f = [q / l for q in f]; h = (f[1], -f[0], 0); l = (h[0] ** 2 + h[1] ** 2) ** .5; h = [q / l for q in h]; o = (h[1] * f[2] - h[2] * f[1], h[2] * f[0] - h[0] * f[2], h[0] * f[1] - h[1] * f[0]); P = []
    for p in ((x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)): v = [a - b for a, b in zip(p, fra)]; d = max(.3, sum(a * b for a, b in zip(v, f))); k = brenn / 36 / d; P.append((.5 + sum(a * b for a, b in zip(v, h)) * k, .5 - sum(a * b for a, b in zip(v, o)) * k * 16 / 9))
    X, Y = ([min(1, max(0, q[i])) for q in P] for i in (0, 1)); return [round(q, 4) for q in (min(X), min(Y), max(X) - min(X), max(Y) - min(Y))]
