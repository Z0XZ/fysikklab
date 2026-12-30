"""Tidsplanen til filmene fra manus.py. Hver scene varer så lenge den lengste talen varer, pluss en pause.
Pausen er lengre der bildet trenger tid etter talen."""
import json, math, os
from manus import FILMER
FPS, START = 30, 0.5      # START: stille i starten av hver scene
HER = os.path.dirname(os.path.abspath(__file__))
PAUSE = dict(
 partikkel=dict(apning=1.2, gaten=1.2, storrelse=1.4, sving=1.0, arbeid=.8, radius=1.4, kapplop=1.6, uavgjort=1.2, skrue=3.6, langs=3.2, nordlys=1.6, husk=2.2),
 stjerne=dict(apning=1.2, varme=1.8, fusjon=1.6, sola=1.0, masse=1.4, kjempe=1.2, helium=1.4, supernova=2.0, husk=2.4),
 hull=dict(apning=1.4, flukt=1.4, radius=1.2, suger=1.2, boyning=1.4, ring=2.2, skive=1.2, tid=1.0, tall=1.6, fall=1.2, bilde=1.2, husk=2.4),
 intro=dict(hjem=2.6, stille=2.4, treff=2.6, lekkasje=1.0, draapen=1.2, pilot=3.2, maanen=4.2),
 hjem=dict(sveis=2.0, lasta=1.8, ombord=4.2, tenning=2.6, flyr=4.2, natt=2.2, ordet=3.0),
 sorlys=dict(moerkt=1.6, tennes=4.6, mote=2.2, hender=1.8, plata=1.6, avreise=3.0, hjemover=5.4))
START_INTRO = dict(hjem=1.6, stille=.9, treff=.5, lekkasje=.6, draapen=.8, pilot=1.2, maanen=.8,
 sveis=2.0, lasta=.9, ombord=2.4, tenning=1.0, flyr=1.4, natt=1.6, ordet=3.6,
 moerkt=2.4, tennes=.9, mote=1.6, hender=2.6, plata=.9, avreise=1.0, hjemover=2.0)
SPILL = ("intro", "hjem", "sorlys", "spillet", "fyret", "signalet")   # filmene i Siste dråpe: hele bildet, bare norsk tale og egne lydeffekter
def plan(film):
    fil = os.path.join(HER, f"film_tale-{film}.json"); ut, t = [], 0.0
    tale = json.load(open(fil)) if os.path.exists(fil) else {s[0]: dict(no=round(len(s[3]) / 16.3, 2), en=round(len(s[4]) / 16.3, 2)) for s in FILMER[film]["scener"]}   # før talen er lest inn: et anslag, bare til manus og prøvebilder
    for navn, ser, overskrift, no, en in FILMER[film]["scener"]:
        st = FILMER[film].get("start", START_INTRO)[navn] if film in SPILL else START; l = tale[navn]; d = round((st + (l["no"] if film in SPILL else max(l["no"], l["en"])) + FILMER[film].get("pause", PAUSE.get(film, {})).get(navn, .7)) * FPS) / FPS
        ut.append(dict(navn=navn, nr=len(ut), fra=round(t, 5), varighet=d, start=st, tale=l, overskrift=overskrift, no=no, en=en)); t += d
    return ut
def varighet(film): s = plan(film)[-1]; return s["fra"] + s["varighet"]
def finn(scener, t): return next(s for s in reversed(scener) if s["fra"] <= t + 1e-3)
def klem(u): return max(0.0, min(1.0, u))
def myk(u): u = klem(u); return u * u * (3 - 2 * u)
def mellom(t, a, b): return myk((t - a) / (b - a))      # 0 før a, 1 etter b
def puls(t, a, b, inn=.5, ut=.5): return mellom(t, a, a + inn) * (1 - mellom(t, b - ut, b))
if __name__ == "__main__":
    for f in FILMER: print(f, round(varighet(f), 1), "s", " ".join(f"{s['navn']}:{s['varighet']:.1f}" for s in plan(f)))
