"""Svart hull uten rotasjon, regnet ut lysstråle for lysstråle (lengder i Schwarzschild-radier, r_s = 1).

  python hull_straaler.py FILM UTMAPPE [--tider 3,12.5] [--del 0/2]        krever numpy, torch og Pillow

En lysstråle holder seg i et plan. Med u = 1/r og vinkelen φ i planet følger den  u'' = −u + (3/2)·u².  Banen avhenger bare av hvor nær hullet
strålen sikter (b), så alle banene regnes ut én gang og legges i en tabell. For hver piksel slår vi opp hvor strålen krysser skiva
(opptil tre ganger) og hvilken retning den kommer fra. Stråler med b under 3√3/2 ≈ 2,598 havner i hullet.
Skiva er flat og går fra 3 r_s (den innerste stabile sirkelbanen) og utover. Lysstyrken bruker dopplereffekten og tidsforskyvningen:
g = √(1 − 1,5/r) / (1 − Ω·L), med Ω = √(1/(2r³)), og lysstyrken går som g⁴. Fargen er valgt for å se godt ut; ekte skiver er mye varmere.
"""
import argparse, json, math, os, sys
import numpy as np, torch
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_plan import *
D = "mps" if torch.backends.mps.is_available() else "cpu"; SS = 2; T = torch.float32; BC = 1.5 * math.sqrt(3); AVST = 26.0; EPS = 1e-3; NB, NF, FMAX = 6000, 3000, 3.4 * math.pi; BMAX = 25.9
def himmel(b=8192, seed=4):
    """Stjernehimmel som kart (lengde × bredde), med et svakt lysende bånd."""
    r = np.random.default_rng(seed); h = b // 2; im = np.zeros((h, b, 3), np.float32); n = 26000
    z = r.uniform(-1, 1, n); la = np.arccos(z) / math.pi; lo = r.uniform(0, 1, n); l = 0.10 * r.pareto(1.5, n).clip(0, 22) + 0.05
    f = np.stack([r.normal(1, .16, n), r.normal(.95, .07, n), r.normal(1, .16, n)], 1).clip(.5, 1.35)
    for x, y, q, k in zip((lo * b).astype(int), (la * h).astype(int).clip(1, h - 2), l, f):
        im[y, x] += q * k * 3
        if q > .5:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): im[y + dy, (x + dx) % b] += q * k
    st = np.zeros((h, b), np.float32)
    for o in range(3, 9):
        q = r.random((2 ** (o - 1), 2 ** o)).astype(np.float32); g = Image.fromarray(np.hstack([q, q, q])).resize((3 * b, h), Image.BICUBIC); st += np.asarray(g)[:, b:2 * b] / 1.8 ** (o - 3)   # sammenhengende rundt hele himmelen
    st = (st - st.min()) / (st.max() - st.min()); y = np.linspace(-1, 1, h)[:, None]; x = np.linspace(0, 2 * math.pi, b)[None]; baand = np.exp(-((y - .28 * np.sin(x + 1)) / .17) ** 2)
    im += (baand * (st ** 2.2))[..., None] * np.array([.13, .12, .20], np.float32) + np.array([.0008, .0011, .0022], np.float32); return torch.tensor(im, device=D)
def slaa_opp(kart, u, w):   # bilineært oppslag; u går rundt, w fra topp til bunn
    h, b, _ = kart.shape; x = u * b - .5; y = (w * h - .5).clamp(0, h - 1.001); x0 = x.floor(); y0 = y.floor().long(); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]; x0 = x0.long() % b; x1 = (x0 + 1) % b; y1 = (y0 + 1).clamp(max=h - 1)
    return (kart[y0, x0] * (1 - fx) + kart[y0, x1] * fx) * (1 - fy) + (kart[y1, x0] * (1 - fx) + kart[y1, x1] * fx) * fy
def ringer():   # striper i skiva: støy som er strukket langs banen
    r = np.random.default_rng(9); im = np.zeros((512, 2048), np.float32)
    for o in range(6): g = r.random((8 * 2 ** o, 3 * 2 ** max(0, o - 1) + 1)).astype(np.float32); g[:, -1] = g[:, 0]; im += np.asarray(Image.fromarray(g).resize((2048, 512), Image.BICUBIC)) / 1.45 ** o
    im = (im - im.mean()) / im.std(); return torch.tensor(np.clip(.62 + .30 * im, .04, 1.7)[..., None].repeat(3, 2), device=D)
# ---------- Tabellen: u(b, φ) for stråler som starter i avstanden AVST. Tett med verdier rundt b = 2,598 ----------
_q = lambda b: np.sign(b - BC) * np.log1p(np.abs(b - BC) / EPS); Q0, Q1 = _q(np.array(1e-3)), _q(np.array(BMAX))
def tabell():
    q = np.linspace(Q0, Q1, NB); b = BC + np.sign(q) * EPS * np.expm1(np.abs(q)); u = np.full(NB, 1 / AVST); du = np.sqrt(1 - (b / AVST) ** 2) / b; dp = FMAX / NF; tab = np.zeros((NB, NF + 1), np.float32); slutt = np.full(NB, FMAX); fanget = np.zeros(NB, bool); lever = np.ones(NB, bool); tab[:, 0] = u; f = lambda x: -x + 1.5 * x * x; M = 8; h = dp / M
    for j in range(NF):
        for m in range(M):
            k1, l1 = du, f(u); k2, l2 = du + h / 2 * l1, f(u + h / 2 * k1); k3, l3 = du + h / 2 * l2, f(u + h / 2 * k2); k4, l4 = du + h * l3, f(u + h * k3); un = u + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); dn = du + h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); p = (j + m / M) * dp
            ut, inn = lever & (un <= 0), lever & (un >= 1); slutt[ut] = p + h * (u[ut] / (u[ut] - un[ut])); slutt[inn] = p + h * ((1 - u[inn]) / (un[inn] - u[inn])); fanget |= inn; lever &= ~(ut | inn); u = np.where(lever, un, u); du = np.where(lever, dn, du)
        tab[:, j + 1] = np.where(lever, u, np.where(fanget, 1.0, 0.0))
    fanget |= lever; return tab, slutt.astype(np.float32), fanget   # de få som fortsatt går rundt, regnes som svarte
TAB = None
def start():
    global TAB, SL, FA, STJ, STR
    a, b, c = tabell(); TAB, SL, FA = torch.tensor(a, device=D), torch.tensor(b, device=D), torch.tensor(c.astype(np.float32), device=D); STJ, STR = himmel(), ringer()
def slor(im, rad):   # gaussisk uskarphet, én retning om gangen. im er 3 × h × b
    n = int(3 * rad) + 1; k = torch.exp(-torch.arange(-n, n + 1, dtype=T) ** 2 / (2 * rad ** 2)); k = (k / k.sum()).to(D); q = im[:, None]; m = lambda p: torch.nn.functional.pad(q, p, mode="replicate"); q = torch.nn.functional.conv2d(m((n, n, 0, 0)), k.view(1, 1, 1, -1)); q = torch.nn.functional.conv2d(m((0, 0, n, n)), k.view(1, 1, -1, 1)); return q[:, 0]
def bilde(hoyde=8, vri=0, skive=1.0, synsfelt=11.5, uskarp=0, tid=0, dx=0, B_=1920, H_=720):
    if TAB is None: start()
    B, H = B_ * SS, H_ * SS; el, az = math.radians(hoyde), math.radians(vri); K = np.array([math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), math.sin(el)]); fr = -K; ho = np.cross(fr, [0, 0, 1]); ho /= np.linalg.norm(ho); op = np.cross(ho, fr); t = lambda q: torch.tensor(q, dtype=T, device=D); e1 = t(K)
    yy, xx = torch.meshgrid(torch.arange(H, device=D, dtype=T), torch.arange(B, device=D, dtype=T), indexing="ij"); s = synsfelt / AVST / H; d = t(fr) + ((xx + .5 - B / 2) * s - dx / AVST)[..., None] * t(ho) - ((yy + .5 - H / 2) * s)[..., None] * t(op); d = d / d.norm(dim=-1, keepdim=True)
    c = (d * e1).sum(-1, keepdim=True); e2 = d - c * e1; si = e2.norm(dim=-1).clamp(min=1e-6); e2 = e2 / si[..., None]; b = (AVST * si).clamp(1e-3, BMAX); L = -(e1[0] * d[..., 1] - e1[1] * d[..., 0]) * AVST
    q = torch.sign(b - BC) * torch.log1p((b - BC).abs() / EPS); y = ((q - float(Q0)) / float(Q1 - Q0) * (NB - 1)).clamp(0, NB - 1.001); i0 = y.long(); fy = y - i0; sl = SL[i0] * (1 - fy) + SL[i0 + 1] * fy; fanget = b < BC; farge = torch.zeros(*b.shape, 3, device=D); igjen = torch.ones_like(b)
    if skive > 0:
        fc = torch.atan2(-e1[2] * torch.ones_like(b), e2[..., 2]) % math.pi
        for k in range(3):
            fi = fc + k * math.pi; x = (fi / FMAX * NF).clamp(0, NF - .001); j0 = x.long(); fx = x - j0; u = (TAB[i0, j0] * (1 - fx) + TAB[i0, j0 + 1] * fx) * (1 - fy) + (TAB[i0 + 1, j0] * (1 - fx) + TAB[i0 + 1, j0 + 1] * fx) * fy; r = 1 / u.clamp(min=1e-3); inn = (fi < sl) & (r > 3) & (r < 11); r = r.clamp(3, 11); p = torch.cos(fi)[..., None] * e1 + torch.sin(fi)[..., None] * e2
            om = (.5 / r ** 3).sqrt(); g = (1 - 1.5 / r).sqrt() / (1 - om * L).clamp(min=.2); st = slaa_opp(STR, (torch.atan2(p[..., 1], p[..., 0]) - 5.0 * om * tid) / (2 * math.pi) + 1 + 1.1 / r, ((r - 3) / 8).clamp(0, .999))[..., 0]; kant = ((r - 3) / .35).clamp(0, 1) * ((11 - r) / 4.5).clamp(0, 1) ** 1.3; temp = g * (3 / r) ** .55; lys = 3.0 * g ** 4 * (3 / r) ** 1.7 * st * kant * skive
            f = torch.stack([lys, lys * (.16 + .62 * temp ** 1.5).clamp(max=1), lys * (.62 * temp ** 3.4).clamp(max=1.1)], -1); dekk = .93 * kant * (.45 + .55 * st.clamp(max=1)) * inn * skive; farge += f * (igjen * inn)[..., None]; igjen = igjen * (1 - dekk)
    e = torch.cos(sl)[..., None] * e1 + torch.sin(sl)[..., None] * e2; farge += slaa_opp(STJ, torch.atan2(e[..., 1], e[..., 0]) / (2 * math.pi) + 1, torch.arccos(e[..., 2].clamp(-1, 1)) / math.pi) * (igjen * ~fanget)[..., None]
    ut = farge.permute(2, 0, 1); ut = torch.nn.functional.avg_pool2d(ut[None], SS)[0]
    if uskarp > .3: ut = slor(ut, uskarp)
    k = (ut - .5).clamp(0, 4); lite = torch.nn.functional.avg_pool2d(k[None], 4)[0]; st = torch.nn.functional.interpolate(slor(lite, 14)[None], size=(H_, B_), mode="bilinear")[0]; ut = ut + .20 * slor(k, 14) + .10 * st; ut = 1 - torch.exp(-1.25 * ut)
    return Image.fromarray((255 * ut.clamp(0, 1) ** .5).permute(1, 2, 0).round().to(torch.uint8).cpu().numpy())
# ---------- Kameraet i filmene ----------
def valg(film, P, t):
    q = finn(P, t); n, i, u = q["navn"], t - q["fra"], (t - q["fra"]) / q["varighet"]; S = {x["navn"]: x["fra"] for x in P}
    if film == "stjerne": return dict(hoyde=12, vri=40 + 2 * i, synsfelt=17 - .6 * i, tid=t) if n == "rest" and round(t * FPS) >= round((q["fra"] + .55 * q["varighet"]) * FPS) else None
    if n == "apning": return dict(hoyde=9 - 2 * myk(u), vri=2.6 * i, synsfelt=17 - 5 * myk(u), tid=t)
    if n in ("skive", "lys_side"): k = myk((t - S["skive"] - 2.6) / 5.6); m = myk((t - S["lys_side"]) / 5); return dict(hoyde=66 - 59.5 * k, vri=60 + 1.5 * (t - S["skive"]), synsfelt=19 - 6.5 * k - 1.3 * m, tid=t)
    if n in ("tid", "tall"): return dict(skive=0, hoyde=8, vri=200 + .55 * (t - S["tid"]), synsfelt=12)
    if n == "fall": return dict(skive=0, hoyde=8, vri=230 + .4 * i, synsfelt=12, dx=-7.0)
    if n == "bilde": k = myk((i - .3) / 3.2); m = myk((i - 3.2) / 3.4); return dict(hoyde=7 + 66 * k, vri=20 + i, synsfelt=13 + 11 * k, uskarp=26 * m, tid=t)
    if n == "husk": return dict(hoyde=11 - 5 * myk(u), vri=100 + 2.0 * i, synsfelt=11 + 7 * myk(u), tid=t)
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("film"); a.add_argument("ut"); a.add_argument("--tider", default=""); a.add_argument("--del", dest="delt", default="0/1"); v = a.parse_args(); os.makedirs(v.ut, exist_ok=True); P = plan(v.film); k, n = map(int, v.delt.split("/")); import time; t0 = time.time(); ant = 0
    for b in [round(float(x) * FPS) for x in v.tider.split(",")] if v.tider else range(k, round(varighet(v.film) * FPS), n):
        fil = os.path.join(v.ut, f"{b:05d}"); o = valg(v.film, P, b / FPS)
        if o is None or not v.tider and os.path.exists(fil + ".json"): continue
        bilde(**o).save(fil + ".png", compress_level=2); json.dump({}, open(fil + ".json", "w")); ant += 1
    print(ant, "bilder", round((time.time() - t0) / max(1, ant), 2), "s per bilde")
