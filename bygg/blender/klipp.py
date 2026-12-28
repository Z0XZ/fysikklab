"""Korte klipp uten tale, 1920 × 1080. «Hva skjer nå?» stopper rett før svaret.

  Blender -b --factory-startup -P klipp.py -- NAVN UTMAPPE [--tider 1,2.5]

Bokstavene A, B og C legges på etterpå av klipp_sett.py, så klippene er like på alle språk."""
import sys, os, argparse, time
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from f3_felles import *
from klipp_fysikk import *
from film_plan import FPS
def hd(s): s.S.render.resolution_x, s.S.render.resolution_y = 1920, 1080; return s
def tekst(s, t, str_, mat, sted, forelder=None, rot=(math.pi / 2, 0, 0)):
    c = bpy.data.curves.new("tekst", "FONT"); c.body = t; c.size = str_; c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = .002 * str_; o = s.nytt("tekst", c, mat, forelder); o.location = sted; o.rotation_euler = rot; return o
GULB, ROD = (1, .55, .04), (.75, .06, .03)
def badeball(s, r, g):
    f = [s.stoff(q, 0, .35) for q in ((.85, .86, .88), (.80, .07, .04), (.85, .86, .88), (.04, .25, .80), (.85, .86, .88), (.95, .60, .05))]
    for k in range(6): s.dreid([(r * math.sin(math.pi * i / 40), -r * math.cos(math.pi * i / 40)) for i in range(41)], f[k], 12, forelder=g, fra=k * math.pi / 3, til=(k + 1) * math.pi / 3)
# ---------- 1. Ballen fra vogna ----------
def vogn():
    s = hd(scene(32, (.006, .009, .018), "None", .35)); studio(s, 1.5, 0, (.022, .032, .055), .4); matt(s); st = .40; TS = 3.2; la, mo, me = s.stoff((.05, .22, .72), .2, .3), s.stoff((.03, .034, .045), .2, .45), s.stoff((.62, .65, .70), .95, .22); [s.boks((14, .05, .05), (0, y, .035), me, .01) for y in (-.32, .32)]; [s.boks((.10, .9, .03), (x, 0, .012), mo, .01) for x in np.arange(-6.8, 7, .4)]
    g = gruppe(s); s.boks((2.0, .80, .10), (0, 0, .36), la, .03, g); [s.boks((2.0, .03, .05), (0, y, .43), la, .01, g) for y in (-.385, .385)]; [s.boks((.03, .80, .05), (x, 0, .43), la, .01, g) for x in (-.985, .985)]; HJ = []
    for x in (-.72, .72):
        for y in (-.33, .33): h = gruppe(s, (x, y, .20)); h.parent = g; s.dreid([(0, -.045), (.14, -.045), (.14, .045), (0, .045)], me, 40, forelder=h).rotation_euler = (math.pi / 2, 0, 0); [s.boks((.045, .10, .045), (.08 * math.cos(w), 0, .08 * math.sin(w)), mo, 0, h) for w in (0, 2.1, 4.2)]; HJ.append(h)
    fe = [s.stoff(f, 0, .5) for f in ((.10, .16, .30), (.13, .20, .36), (.10, .16, .30))]; [s.boks((.62, .72, .012), (x, 0, .416), f, 0, g) for x, f in zip((-.65, 0, .65), fe)]; r = .10; Z = .422 + r; s.ror([(0, .26, .40), (0, .26, Z + VOGN["h"] + .16)], .035, me, forelder=g); s.ror([(0, .26, Z + VOGN["h"] + .14), (0, 0, Z + VOGN["h"] + .14)], .022, me, forelder=g); kl = [s.boks((.02, .05, .15), (0, 0, 0), mo, .005, g) for _ in range(2)]; b = s.kule(r, (0, 0, 0), s.stoff(GULB, 0, .3, .15), 40); sp = [s.kule(r * .96, (0, 0, 0), s.stoff(GULB, 0, .5, .25, None, .22), 24) for _ in range(6)]; [setattr(q, "visible_shadow", False) for q in sp]; v, h = VOGN["v"], VOGN["h"]; T = math.sqrt(2 * h / G)
    pil = lyspil(s, BLAAP, .035)
    def sett(t):
        a = (t - TS) * st; x = v * a - .35; g.location = (x, 0, 0); [setattr(q, "rotation_euler", (0, x / .14, 0)) for q in HJ]; u = mellom(t, TS - .12, TS + .02)
        for k, q in zip((-1, 1), kl): q.location = (k * (r + .012 + .05 * u), 0, Z + h + .07); q.rotation_euler = (0, k * .35 * u, 0)
        f = max(0, a); z = Z + h - .5 * G * min(f, T) ** 2; b.location = (x, 0, z)
        for k, q in enumerate(sp): tk = T * k / 6; q.location = (v * tk - .35, 0, Z + h - .5 * G * tk * tk); q.hide_render = bool(f < tk + .06)
        pil.sett((x + 1.15, 0, .36), (.75, 0, 0)); e = mellom(t, 1.0, 1.6); s.merker = {k: (x + d, -.40, .20, e) for k, d in (("A", -.65), ("B", 0), ("C", .65))}; c = (.10 * x, 0, 1.30); s.se(rundt(-90, 9, 8.6, c), c, 42)
    return s, sett
# ---------- 2. Snora ryker ----------
def snor():
    from film_utover import snorkule
    s = hd(scene(32, (.006, .009, .018), "None", .3)); studio(s, 1.3, 0, (.022, .032, .055), .36); matt(s); R, Z, W, TS = 2.2, .58, 2.1, 4.4; AK = -1.05; k, sn = snorkule(s, (0, 0, 0), R); b = s.lys_stoff((.30, .45, .75), .5); s.ror([(R * math.cos(a), R * math.sin(a), Z) for a in np.linspace(0, 6.2832, 160, endpoint=False)], .012, b, True).visible_shadow = False; e0, f0 = V((math.cos(AK), math.sin(AK), 0)), V((-math.sin(AK), math.cos(AK), 0)); P = e0 * R + V((0, 0, Z)); hv = s.lys_stoff((.75, .82, .95), .8); L = 2.1
    veier = {"A": [P + f0 * L * u for u in np.linspace(.12, 1, 12)], "B": [P + e0 * L * .80 * u for u in np.linspace(.15, 1, 12)], "C": [V((R * math.cos(AK + w) * (1 + .13 * w), R * math.sin(AK + w) * (1 + .13 * w), Z)) for w in np.linspace(.12, .98, 12)]}; dr = {n: [s.ror([p[j], p[j].lerp(p[j + 1], .55)], .020, hv) for j in range(11)] for n, p in veier.items()}; [setattr(q, "visible_shadow", False) for v_ in dr.values() for q in v_]; sp = s.strek(60, .028, s.lys_stoff((.05, .62, .95), .9)); sp.o.visible_shadow = False; gn = s.lys_stoff((1, .85, .4), 0); kn = s.kule(.05, tuple(e0 * R * .52 + V((0, 0, Z))), gn, 16)
    def sett(t):
        i = t; SAK = lambda q: q if q < TS else TS + (q - TS) * .55; a = AK + W * (min(i, TS) - TS); e, f = V((math.cos(a), math.sin(a), 0)), V((-math.sin(a), math.cos(a), 0)); d = R * W * max(0, i - TS) * .34; p = e * R + f * d + V((0, 0, Z)); k.location = p; c = V((0, 0, Z))
        if i <= TS: sn.sett([c.lerp(p - e * .19, u) for u in np.linspace(0, 1, 24)])
        else: h = min(1, (i - TS) * 1.6); q = c + e * R * .55 * (1 - .25 * h); sn.sett([c.lerp(q, u) + V((0, 0, -.50 * h * u ** 1.2)) + f * (.18 * math.sin(7 * u + 2 * min(1.5, i - TS)) * u * h) for u in np.linspace(0, 1, 24)])
        kn.hide_render = not (TS - .02 <= i < TS + .15); emi(gn)[1].default_value = 3; vis = mellom(i, 2.6, 3.0); [setattr(q, "hide_render", vis < .5) for v_ in dr.values() for q in v_]; sp.sett([P, P + f0 * max(d, .01)], None, d > .1); s.merker = {n: (*(v_[-1] + (v_[-1] - v_[-2]).normalized() * .26), vis * (1 - mellom(i, TS + .5, TS + .9))) for n, v_ in veier.items()}; c = (.45, -.80, .3); s.se(rundt(-90, 62, 12.4, c), c, 40)
    return s, sett
# ---------- 3. Fall med og uten luft ----------
def luft():
    s = hd(scene(32, (.006, .009, .018), "None", .35)); studio(s, 1.7, 0, (.022, .032, .055), .4); matt(s); r = RB_; me, mo, gu = s.stoff((.62, .65, .70), .95, .22), s.stoff((.03, .034, .045), .2, .45), s.stoff((.02, .022, .028), 0, .6); X = (-.24, .24); R, H = .62, 3.75; Z0 = .22; s.dreid([(0, 0), (.80, 0), (.80, .10), (.70, .16), (0, .16)], me, 96); s.dreid([(0, .16), (R - .02, .16), (R - .02, .22), (0, .22)], gu, 96); s.dreid([(0, H + .16), (.80, H + .16), (.80, H + .06), (.70, H), (0, H)][::-1], me, 96); gl = s.dreid([(R, .16), (R, H)], glass(s, (.7, .85, 1), .035), 96); gl.visible_shadow = False; [s.ror([(R * math.cos(a), R * math.sin(a), .16), (R * math.cos(a), R * math.sin(a), H)], .016, me) for a in (.45, math.pi - .45)]
    A, B = gruppe(s), gruppe(s); bow = s.stoff((.42, .02, .03), .1, .12); prins(bow)["Coat Weight"].default_value = 1; s.kule(r, (0, 0, 0), bow, 48, A); [s.kule(.020, (r * .93 * a, -r * .93 * math.sqrt(1 - a * a - c * c), r * .93 * c), mo, 12, A) for a, c in ((-.18, .35), (.10, .42), (-.02, .12))]; badeball(s, r, B); B.rotation_euler = (.5, .35, .3); ZT = Z0 + r + HF; [s.ror([(x, 0, H), (x, 0, ZT + r + .06)], .014, me) for x in X]; kl = [[s.boks((.018, .05, .12), (0, 0, 0), mo, .004) for _ in range(2)] for x in X]
    # trykkmåler
    mg = gruppe(s, (1.45, 0, 1.9)); s.dreid([(0, 0), (.34, 0), (.34, .02), (0, .02)], s.stoff((.86, .87, .9), 0, .4), 64, forelder=mg).rotation_euler = (math.pi / 2, 0, 0); ring(s, .35, .030, me, (0, 0, 0), (0, 1, 0), mg, 64); [setattr(s.boks((.014 if k % 5 else .022, .01, .05 if k % 5 else .08), (.27 * math.sin(w), -.028, .27 * math.cos(w)), mo, 0, mg), "rotation_euler", (0, w, 0)) for k in range(11) for w in [-2.2 + 4.4 * k / 10]]; vi = gruppe(s, (0, -.045, 0)); vi.parent = mg; s.boks((.022, .012, .30), (0, 0, .09), s.stoff((.9, .10, .03), 0, .4), .004, vi); s.ror([(1.45, .03, 1.55), (1.45, .03, .10), (.75, .03, .10)], .035, me); tekst(s, "0", .085, mo, (-.13, -.03, -.17), mg); tekst(s, "1 bar", .085, mo, (.13, -.03, -.17), mg)
    st = .42; LU, TU = fall_i_luft(MB), fall_i_luft(7.0); T1, TP, T2 = 1.2, 4.6, 7.2; fri = math.sqrt(2 * HF / G)
    def sett(t):
        runde = t >= TP - .4; t0 = T2 if runde else T1; a = max(0, (t - t0) * st)
        if not runde: dA, dB = [min(HF, float(np.interp(a, q[:, 0], q[:, 1]))) for q in (TU, LU)]
        else: dA = dB = min(HF, .5 * G * a * a)
        u = mellom(t, t0 - .1, t0 + .02)
        for g_, x, d, k in zip((A, B), X, (dA, dB), kl): g_.location = (x, 0, ZT - d); [(setattr(q, "location", (x + e * (.055 + .05 * u), 0, ZT + r + .02)), setattr(q, "rotation_euler", (0, -e * .5 + e * .5 * u, 0))) for e, q in zip((-1, 1), k)]
        vi.rotation_euler = (0, 2.2 - 4.4 * mellom(t, TP - .3, TP + 2.0), 0); c = (.35, 0, 2.02); s.se(rundt(-90, 3, 10.4, c), c, 48); s.merker = {}
    return s, sett
# ---------- 4. Magneten i kobberrøret ----------
def magnet():
    s = hd(scene(32, (.006, .009, .018), "None", .35)); studio(s, 1.0, 0, (.022, .032, .055), .36); matt(s); s.lampe((-2.5, -7, 5), (0, 0, 2.2), 420, 2.5, (1, .95, .88)); s.lampe((4, -6, 3), (0, 0, 2.2), 260, 2.5, (.8, .9, 1)); SK = 3.0; L = ROR["L"] * SK; ZB = .62; X = (-1.1, 1.1); RI, RO = .165, .20; me, mo = s.stoff((.62, .65, .70), .95, .22), s.stoff((.03, .034, .045), .2, .45); kob = [s.stoff((.90, .40, .20), .80, .30) for _ in X]
    for x, k in zip(X, kob): o = s.dreid([(RI, 0), (RO, 0), (RO, L), (RI, L), (RI, 0)][::-1], k, 72, (x, 0, ZB)); s.boks((.12, .12, ZB + L * .8), (x + .55, .35, (ZB + L * .8) / 2), mo, .02); [s.boks((.48, .10, .07), (x + .36, .30, ZB + L * q), mo, .015) for q in (.2, .7)]; [ring(s, RO + .015, .022, mo, (x, 0, ZB + L * q), (0, 0, 1)) for q in (.2, .7)]; s.dreid([(0, .02), (.30, .02), (.32, .10), (.30, .10), (.28, .05), (0, .05)], s.stoff((.10, .14, .24), 0, .7), 48, (x, 0, 0))
    r, h = .125, .26; mg = gruppe(s); s.dreid([(0, 0), (r, 0), (r, h / 2), (0, h / 2)], s.stoff((.75, .05, .03), .2, .3), 48, forelder=mg); s.dreid([(0, -h / 2), (r, -h / 2), (r, 0), (0, 0)], s.stoff((.05, .20, .75), .2, .3), 48, forelder=mg); lo = gruppe(s); s.dreid([(0, -h / 2), (r, -h / 2), (r, h / 2), (0, h / 2)], me, 48, forelder=lo); hv = s.stoff((.9, .92, .95), 0, .5); tekst(s, "N", .13, hv, (0, -r - .004, .065), mg); tekst(s, "S", .13, hv, (0, -r - .004, -.065), mg); VR = [(s.lys_stoff((1, .62, .12), 1), k) for k in (-1, 1) for _ in range(3)]; vr = [ring(s, RO + .01, .012, m, (X[0], 0, 0), (0, 0, 1), None, 64) for m, _ in VR]; TS = 1.6; Z1 = ZB + L + .42
    def d_lodd(a): return .5 * G * a * a * SK
    def d_mag(a):      # fritt fall fram til røret, så raskt ned mot grensefarten
        t1 = math.sqrt(2 * .42 / SK / G)
        if a < t1: return .5 * G * a * a * SK
        v1, vt = G * t1, ROR["vt"]; k = G / vt; b = a - t1; q = .42 + SK * (vt * b + (v1 - vt) / k * (1 - math.exp(-k * b))); ut = .42 + L + h * .3
        if q < ut: return q
        lo_, hi = 0, 20
        for _ in range(40): m_ = (lo_ + hi) / 2; lo_, hi = (m_, hi) if .42 + SK * (vt * m_ + (v1 - vt) / k * (1 - math.exp(-k * m_))) < ut else (lo_, m_)
        c = b - lo_; return ut + SK * (vt * c + .5 * G * c * c)
    def sett(t):
        a = max(0, t - TS); zm, zl = max(.05 + h / 2, Z1 - d_mag(a)), max(.05 + h / 2, Z1 - d_lodd(a)); mg.location, lo.location = (X[0], 0, zm), (X[1], 0, zl); u = mellom(t, 2.6, 3.3)
        for k in kob: prins(k)["Alpha"].default_value = 1 - .74 * u
        i_ror = ZB + .1 < zm < ZB + L
        for j, ((m, k), q) in enumerate(zip(VR, vr)): dz = k * (.17 + .085 * (j % 3)); q.location = (X[0], 0, zm + dz); q.hide_render = bool(u < .05 or not i_ror or not ZB + .02 < zm + dz < ZB + L - .02); emi(m)[1].default_value = u * (2.4, 1.5, .8)[j % 3]
        c = (.15, 0, 2.16); s.se(rundt(-90, 3, 11.0, c), c, 48); s.merker = {}
    return s, sett
# ---------- 5. Vekta i heisen ----------
def heis():
    from film_ekvivalens import Rom
    s = hd(scene(32, (.006, .009, .018), "None", .3)); r = Rom(s); r.b.hide_render = r.st.hide_render = True; g = r.g; me, mo = s.stoff((.62, .65, .70), .95, .22), s.stoff((.03, .034, .045), .2, .45); r.p.g.location = (-.35, .05, .885 + .10); r.p.still(hode=(.05, 0, .25), smil=1); s.boks((.62, .55, .09), (-.35, .0, .045), mo, .03, g); s.boks((.54, .47, .012), (-.35, 0, .092), s.stoff((.5, .53, .58), .4, .4), .003, g); s.ror([(.20, .30, .02), (.20, .30, 1.12)], .025, me, forelder=g); s.ror([(-.1, .20, .04), (.20, .30, .04)], .02, me, forelder=g); s.boks((.98, .08, .50), (.55, .24, 1.32), mo, .04, g); s.boks((.86, .01, .38), (.55, .195, 1.32), s.lys_stoff((.02, .06, .05), 1), 0, g); gr = s.lys_stoff((.25, 1.0, .72), 1.6); tall = {n: tekst(s, n, .30, gr, (.47, .185, 1.32), g) for n in ("60", "61", "62", "63", "64", "65", "66", "67", "68", "69")}; tekst(s, "kg", .13, gr, (.86, .185, 1.27), g)
    kab = s.ror([(0, 0, H_ + .1), (0, 0, 30)], .03, me, forelder=g); s.boks((.5, .5, .2), (0, 0, H_ + .2), mo, .03, g); bj = [s.boks((9, .12, .14), (0, 1.9, 0), s.stoff((.16, .19, .27), .3, .4), 0) for _ in range(14)]; et = [s.boks((.5, .06, .06), (x, 1.4, 0), s.lys_stoff((1, .72, .25), 1.6), .01) for _ in range(14) for x in (-2.05, 2.05)]; [s.boks((.16, .22, 60), (x, 1.5, 0), s.stoff((.035, .045, .07), .1, .6), 0) for x in (-1.95, 1.95)]; s.lampe((0, -7, 4), (0, 0, 1.3), 260, 4, (.8, .88, 1)); s.lampe((-6, -3, 3), (0, 2, 1), 300, 4, (.5, .65, 1)); s.lampe((6, -3, 3), (0, 2, 1), 300, 4, (.5, .65, 1)); a_ = lyspil(s, ORAP, .055); T1, T2 = 2.5, 5.6; ac = HEIS["a"]
    def sett(t):
        b = min(max(0, t - T1), T2 - T1); y = .5 * ac * b * b + ac * (T2 - T1) * max(0, t - T2)
        for k, q in enumerate(bj): q.location.z = (k * 2.6 - y + 18.2) % 36.4 - 18.2 + 1.2
        for k, q in enumerate(et): q.location.z = (k // 2 * 2.6 - y + 18.2) % 36.4 - 18.2 + 2.5
        a = ac * mellom(t, T1, T1 + .35) * (1 - mellom(t, T2, T2 + .35)); n = str(round(vekt(a))); [setattr(q, "hide_render", k != n) for k, q in tall.items()]; a_.sett((2.62, -.3, .75), (0, 0, 1.3 * a / ac)); s.merker = {}; c = (0, 0, 1.28); s.se(rundt(-90, 2, 7.6, c), c, 42)
    return s, sett
H_ = 2.5
# navn: (byggefunksjon, lengde i sekunder, stoppested i sekunder eller None)
KLIPP = {"vogn": (vogn, 7.0, 3.3), "snor": (snor, 8.0, 4.4), "luft": (luft, 10.6, 7.1), "magnet": (magnet, 10.6, 1.9), "heis": (heis, 8.0, 2.5)}
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("navn"); a.add_argument("ut"); a.add_argument("--tider", default=""); v = a.parse_args(sys.argv[sys.argv.index("--") + 1:]); os.makedirs(v.ut, exist_ok=True); f, L, _ = KLIPP[v.navn]; N = round(L * FPS); bl = [round(float(x) * FPS) for x in v.tider.split(",")] if v.tider else [b for b in range(N) if not os.path.exists(os.path.join(v.ut, f"{b:05d}.json"))]; s, sett = f(); s.S.render.use_persistent_data = True; t0 = time.time()
    for b in bl: sett(b / FPS); s.ta(os.path.join(v.ut, f"{b:05d}")); time.sleep(float(os.environ.get("PUST", ".1")))
    print(f"KLIPP {v.navn}: {len(bl)} av {N} bilder, {(time.time() - t0) / max(1, len(bl)):.2f} s per bilde", flush=True)
