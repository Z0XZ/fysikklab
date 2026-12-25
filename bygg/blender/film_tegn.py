"""Tegneverktøy for feltet til høyre i filmene: formler, brøker, pillinjer og grafer. Feltet er 960 × 356, og alt tegnes dobbelt så stort."""
import math, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
from spole_film import BR, HO, SCENE, SS, PAPIR, FLATE, STREK, BLEKK, DEMPET, F1, F2, GUL, BLAA, font, s, blande, bryt, vektorpil
from film_plan import mellom, myk, klem, puls
EN = False; ENGELSK = {}; MANGLER = set()
LYS, TEKSTF = (225, 232, 250), (205, 209, 218)
PB = 960
TEGN = "/System/Library/Fonts/Supplemental/Arial Unicode.ttf"   # Arial mangler ∥ og ⊥
def sett_spraak(en, ordbok): global EN, ENGELSK; EN = en; ENGELSK = ordbok
def o(t):
    """Teksten på riktig språk. Tall og formler trenger ingen oversettelse."""
    if not EN: return t
    if t in ENGELSK: return ENGELSK[t]
    if sum(c.isalpha() for c in t) > 3: MANGLER.add(t)
    return t
def tall(x, des=0): t = f"{x:,.{des}f}".replace(",", " ").replace("-", "−"); return t if EN else t.replace(".", ",")
def ton(f, u): return blande(FLATE, f, klem(u))      # u = 0 er usynlig, 1 er helt fram
def _sm(b): return b[0][0] in "_^" and len(b[0]) > 1
def _font(b, str_, stil): return ImageFont.truetype(TEGN, round(str_ * .66) * SS) if b[0][-1] in "∥⊥" else font(round(str_ * .66) if _sm(b) else str_, stil)
def _biter(biter, f): return [(b if isinstance(b, tuple) else (b, f)) for b in biter]
def bredde(d, biter, str_=30, stil=""): return sum(d.textlength(o(b[0][1:] if _sm(b) else b[0]), font=_font(b, str_, stil)) for b in _biter(biter, None)) / SS
def skriv(d, x, y, biter, f=BLEKK, str_=30, stil="", anker="l", u=1, **kant):   # u ≤ 0,01 tegnes ikke, så teksten ikke dekker annen tekst
    """Tekst med grunnlinje i y. "_s" gir senket s og "^2" hevet 2. Hver bit kan være (tekst, farge)."""
    biter = _biter(biter, f); b_ = bredde(d, biter, str_, stil); x -= dict(l=0, m=b_ / 2, r=b_)[anker]
    for b in biter if u > .01 else ():
        t = o(b[0][1:] if _sm(b) else b[0]); dy = (.16 if b[0][0] == "_" else -.34) * str_ if _sm(b) else 0; fo = _font(b, str_, stil); d.text(s(x, y + dy), t, font=fo, fill=ton(b[1], u) if not kant else b[1], anchor="ls", **kant); x += d.textlength(t, font=fo) / SS
    return x
def brok(d, x, y, over, under, str_=52, f=BLEKK, u=1):
    if u <= .01: return
    b = max(bredde(d, r, str_, " Bold") for r in (over, under)) + 14; skriv(d, x, y - 16, over, f, str_, " Bold", "m", u); skriv(d, x, y + 14 + .74 * str_, under, f, str_, " Bold", "m", u); d.line(s(x - b / 2, y, x + b / 2, y), fill=ton(BLEKK, u), width=4 * SS); return b
def midt(d, y, t, str_=29, f=DEMPET, stil="", x=480, u=1): u > .01 and d.text(s(x, y), o(t), font=font(str_, stil), fill=ton(f, u), anchor="mm")
def venstre(d, x, y, t, str_=29, f=BLEKK, stil="", u=1, anker="lm"): u > .01 and d.text(s(x, y), o(t), font=font(str_, stil), fill=ton(f, u), anchor=anker)
def linje(d, y, farge, tekst, x=130, pil=True, u=1, str_=29):
    if u <= .01: return
    d.line(s(x, y, x + 74, y), fill=ton(farge, u), width=6 * SS)
    if pil: d.polygon(s(x + 96, y, x + 72, y - 11, x + 72, y + 11), fill=ton(farge, u))
    venstre(d, x + 122, y, tekst, str_, u=u)
def stolpe(d, x, y, b, h, andel, farge, u=1): d.rounded_rectangle(s(x, y, x + b, y + h), h / 2 * SS, fill=ton(PAPIR, u)); w = b * klem(andel); w > h and d.rounded_rectangle(s(x, y, x + w, y + h), h / 2 * SS, fill=ton(farge, u))
def hake(d, x, y, f, u=1): d.line(s(x, y, x + 9, y + 10, x + 28, y - 14), fill=ton(f, u), width=6 * SS, joint="curve")
def prikk(d, x, y, r, f, kant=None): d.ellipse(s(x - r, y - r, x + r, y + r), fill=f, outline=kant, width=3 * SS if kant else 0)
class Graf:
    def __init__(g, d, x0, x1, y0, y1, ax, bx, ay, by): g.d, g.x0, g.x1, g.y0, g.y1 = d, x0, x1, y0, y1; g.x = lambda v: x0 + (x1 - x0) * (v - ax) / (bx - ax); g.y = lambda v: y0 - (y0 - y1) * (v - ay) / (by - ay)
    def akser(g): g.d.line(s(g.x0, g.y1 - 8, g.x0, g.y0, g.x1, g.y0), fill=DEMPET, width=2 * SS)
    def kurve(g, pk, f, b=5): len(pk) > 1 and g.d.line([v for a, c in pk for v in s(g.x(a), g.y(c))], fill=f, width=b * SS, joint="curve")
