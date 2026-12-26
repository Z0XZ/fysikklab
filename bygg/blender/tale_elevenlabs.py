#!/usr/bin/env python3
"""Norsk tale til filmene med ElevenLabs. Kjøres fra rotmappa:

  python3 bygg/blender/tale_elevenlabs.py nokkel             lagrer API-nøkkelen i nøkkelringen på Mac-en (én gang)
  python3 bygg/blender/tale_elevenlabs.py stemmer            viser norske stemmer, med lenke til en lydprøve (gratis)
  python3 bygg/blender/tale_elevenlabs.py prov ID [ID …]     leser tre vanskelige setninger med hver stemme og spiller dem av
  python3 bygg/blender/tale_elevenlabs.py les ID             leser hele manuset
  python3 bygg/blender/tale_elevenlabs.py les ID --om ved90  leser én scene på nytt (kommaskille for flere)
  python3 bygg/blender/tale_elevenlabs.py film ID            legger talen på ~/Movies/fysikklab-tale/spole-bilde.mp4, og lagrer filmen i Nedlastinger
                                                             (--ut film/spole.mp4 legger den rett på nettsiden)

Uten mer gjelder det spolefilmen (manus i spole_plan.py). De andre filmene står i manus.py og velges med --film partikkel, stjerne, hull eller intro:
  python3 bygg/blender/tale_elevenlabs.py --film hull les ID          (--ja leser uten å spørre, --maks 2000 setter et tak på kredittene)
Der legges talen på av film_sett.py, ikke av «film» her.

ID er stemmens ID fra «stemmer». Talen er den norske teksten i manuset, så tale og tekst alltid er like.
Setninger som er lest før, hentes fra disken og koster ingenting. Skriptet viser prisen og spør før det bruker kreditter.
Lyden lagres i ~/Movies/fysikklab-tale, utenfor repoet. Nøkkelen skal aldri inn i repoet.
"""
import argparse, getpass, hashlib, json, os, re, ssl, subprocess, sys, urllib.error, urllib.parse, urllib.request
sys.dont_write_bytecode = True
import spole_plan as P
from manus import FILMER

API = "https://api.elevenlabs.io"
MODELL = "eleven_v4"          # støtter norsk. eleven_multilingual_v2 gjør det ikke
INNSTILLING = dict(stability=0.5, similarity_boost=0.75, style=0.0, use_speaker_boost=True, speed=1.0)   # høyere stability gir roligere og jevnere stemme
# Ord som blir uttalt feil, kan skrives på en annen måte her. Lydskrift settes mellom skråstreker, for eksempel "indusert": "/ɪndʉˈseːʈ/"
UTTALE = {}
HJEM = os.path.expanduser("~/Movies/fysikklab-tale"); TAKT = 48000
PROVE = ["apning", "graf270", "graf360"]
TALL = {"14": "fjorten", "238": "to hundre og trettiåtte", "15": "femten", "75": "syttifem", "90": "nitti", "180": "hundre og åtti", "270": "to hundre og sytti", "3": "tre", "35": "trettifem", "4,6": "fire komma seks", "2019": "tjuenitten"}

def lest(tekst):
    """Teksten slik den skal leses: tall og tegn med bokstaver, og egne uttaler."""
    tekst = re.sub(r"\d+(?:,\d+)?", lambda m: TALL.get(m[0], m[0]), tekst.replace("\u00a0", " ").replace(" %", " prosent"))
    for ord_, uttale in UTTALE.items(): tekst = re.sub(rf"\b{re.escape(ord_)}\b", lambda m: uttale, tekst)
    return tekst
TEKST, NAVN, FILM = {}, [], ""
def velg_film(film):
    """Setter hvilket manus som gjelder. Spolefilmen har tomt navn, så filene som er lest før, fortsatt blir funnet."""
    global FILM; FILM = film; TEKST.clear(); TEKST.update({s[0]: lest(s[3]) for s in FILMER[film]["scener"]} if film else {s["navn"]: lest(s["tekst"]) for s in P.SCENER}); NAVN[:] = list(TEKST)
velg_film("")

# ---------- API-et ----------
def nokkel():
    n = os.environ.get("ELEVENLABS_API_KEY") or subprocess.run(["security", "find-generic-password", "-s", "elevenlabs-api", "-w"], capture_output=True, text=True).stdout.strip()
    return n or sys.exit("Fant ingen API-nøkkel. Kjør først: python3 bygg/blender/tale_elevenlabs.py nokkel")
def sertifikater():
    """Python fra python.org mangler ofte sertifikatlista. Da brukes den som følger med macOS. Sertifikatet blir alltid kontrollert."""
    c = ssl.create_default_context()
    if not c.cert_store_stats()["x509_ca"] and os.path.exists("/etc/ssl/cert.pem"): c.load_verify_locations("/etc/ssl/cert.pem")
    return c
class Feil(Exception):
    def __init__(self, kode, tekst): super().__init__(tekst); self.kode = kode
def kall(sti, data=None):
    b = urllib.request.Request(API + sti, data=json.dumps(data).encode() if data else None, headers={"xi-api-key": nokkel(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(b, timeout=120, context=sertifikater()) as r: return r.read()
    except urllib.error.HTTPError as e:
        svar = e.read().decode("utf-8", "replace")
        try: d = json.loads(svar)["detail"]; svar = d if isinstance(d, str) else d.get("message", svar) if isinstance(d, dict) else json.dumps(d)
        except (ValueError, KeyError): pass
        raise Feil(e.code, svar)
def forklar(e):
    rad = {401: "Nøkkelen er feil, eller den mangler tilgang til denne delen av API-et.", 402: "Dette krever trolig et betalt abonnement. Stemmebiblioteket kan ikke brukes fra skript med gratiskonto.",
           404: "Fant ikke stemmen. Sjekk ID-en.", 429: "For mange forespørsler. Vent litt og prøv igjen."}.get(e.kode, "")
    sys.exit(f"ElevenLabs svarte med feil {e.kode}: {e}\n{rad}".rstrip())

def lydfil(stemme, navn, forsok=0):
    """Filnavnet avhenger av alt som påvirker lyden, så en endret tekst blir lest på nytt og en uendret ikke."""
    h = hashlib.sha256(json.dumps([stemme, MODELL, INNSTILLING, TEKST[navn], forsok], sort_keys=True).encode()).hexdigest()[:10]
    return os.path.join(HJEM, re.sub(r"\W", "", stemme), f"{FILM + '-' if FILM else ''}{navn}-{h}.mp3")
def valg_fil(stemme): return os.path.join(HJEM, re.sub(r"\W", "", stemme), f"forsok{'-' + FILM if FILM else ''}.json")
def les_valg(stemme):
    try: return json.load(open(valg_fil(stemme)))
    except FileNotFoundError: return {}
def fil_for(stemme, navn): return lydfil(stemme, navn, les_valg(stemme).get(navn, 0))

def les(stemme, navn_liste, ja=False, maks=None):
    mangler = [n for n in navn_liste if not os.path.exists(fil_for(stemme, n))]; tegn = sum(len(TEKST[n]) for n in mangler)
    if not mangler: return print("Alt er lest fra før. Ingen kreditter brukt.")
    try: a = json.loads(kall("/v1/user/subscription")); igjen = a["character_limit"] - a["character_count"]; konto = f" Du har {igjen} igjen på planen «{a['tier']}»."
    except Feil as e:
        if e.kode != 401 and e.kode != 403: raise
        igjen, konto = None, " (Nøkkelen har ikke tilgang til å vise saldoen.)"
    print(f"{len(mangler)} scener, {tegn} tegn. Det koster omtrent {tegn} kreditter.{konto}")
    if igjen is not None and igjen < tegn: sys.exit("Du har for få kreditter igjen.")
    if maks is not None and tegn > maks: sys.exit(f"Det er mer enn taket på {maks}. Ingen kreditter brukt.")
    if not ja and input("Lese inn nå? (j/n) ").strip().lower() not in ("j", "ja"): sys.exit("Avbrutt. Ingen kreditter brukt.")
    valg = les_valg(stemme)
    for n in mangler:
        i = NAVN.index(n); data = dict(text=TEKST[n], model_id=MODELL, language_code="no", voice_settings=INNSTILLING, seed=1000 + valg.get(n, 0))
        rundt = {k: v for k, v in (("previous_text", TEKST[NAVN[i - 1]] if i else ""), ("next_text", TEKST[NAVN[i + 1]] if i + 1 < len(NAVN) else "")) if v}   # gir bedre flyt mellom scenene
        sti = f"/v1/text-to-speech/{urllib.parse.quote(stemme, safe='')}?output_format=mp3_44100_128"
        try: lyd = kall(sti, {**data, **rundt})
        except Feil as e:
            if e.kode not in (400, 422) or not re.search("previous_text|next_text", str(e)): raise
            lyd = kall(sti, data)   # modellen godtar ikke teksten rundt
        fil = fil_for(stemme, n); os.makedirs(os.path.dirname(fil), exist_ok=True)
        with open(fil + ".del", "wb") as f: f.write(lyd)
        os.replace(fil + ".del", fil); print("  lest:", n, flush=True)

# ---------- Lyden på filmen ----------
def bolger(fil, fart=1.0):
    import numpy as np
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", fil, "-af", f"atempo={fart:.4f}", "-ar", str(TAKT), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32); h = np.flatnonzero(abs(x) > 0.01)
    if not len(h): sys.exit(f"Lydfila er tom: {fil}")
    return x[max(0, h[0] - TAKT // 25): h[-1] + TAKT // 8]   # uten stillhet i endene
def film(stemme, inn, ut):
    import numpy as np, wave
    mangler = [n for n in NAVN if not os.path.exists(fil_for(stemme, n))]
    if mangler: sys.exit(f"Disse scenene er ikke lest inn med denne stemmen: {', '.join(mangler)}. Kjør først «les».")
    if os.path.realpath(inn) == os.path.realpath(ut): sys.exit("Den nye filmen kan ikke ha samme navn som den gamle.")
    spor = np.zeros(round(P.VARIGHET * TAKT), np.float32); trangt = []
    for s in P.SCENER:
        fil = fil_for(stemme, s["navn"]); x = bolger(fil); plass = s["varighet"] - 0.35; d = len(x) / TAKT
        if d > plass:   # litt raskere tale hvis den ikke får plass i scenen
            x = bolger(fil, d / plass); trangt.append((s["navn"], d / plass)); d = len(x) / TAKT
        start = min(P.START, max(0.15, s["varighet"] - 0.2 - d)); i = round((s["fra"] + start) * TAKT); x = x[: len(spor) - i]; spor[i:i + len(x)] += x
    lyd = os.path.join(os.path.dirname(fil), "tale.wav")
    with wave.open(lyd, "wb") as w: w.setparams((1, 2, TAKT, 0, "NONE", "")); w.writeframes((np.clip(spor, -1, 1) * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", inn, "-i", lyd, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", ut], check=True)
    for n, f in trangt: print(f"  {n}: talen er spilt av {100 * (f - 1):.0f} % raskere for å få plass." + ("  Dette høres nok. Kort ned teksten eller forleng scenen." if f > 1.12 else ""))
    print("Ferdig:", ut)

def stemmer(sok):
    egne = json.loads(kall("/v2/voices?" + urllib.parse.urlencode(dict(page_size=100, voice_type="saved"))))["voices"]
    print("STEMMENE DINE")
    for v in egne: print(f"  {v['voice_id']}  {v['name']}  ({', '.join(str(x) for x in (v.get('labels') or {}).values())})")
    sporring = dict(page_size=40, language="no", sort="usage_character_count_1y")
    if sok: sporring["search"] = sok
    print("\nNORSKE STEMMER I BIBLIOTEKET (mest brukt først)")
    for v in json.loads(kall("/v1/shared-voices?" + urllib.parse.urlencode(sporring)))["voices"]:
        print(f"  {v['voice_id']}  {v['name']}  ({', '.join(str(v[k]) for k in ('gender', 'age', 'accent', 'use_case') if v.get(k))})\n      lydprøve: {v.get('preview_url') or 'ingen'}")
    print("\nCmd-klikk på en lydprøve for å høre den. Legg stemmen til i «My Voices» på elevenlabs.io før du bruker den her.")

if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("--film", default="", choices=["", *FILMER]); u = a.add_subparsers(dest="hva", required=True)
    u.add_parser("nokkel"); q = u.add_parser("stemmer"); q.add_argument("sok", nargs="?")
    q = u.add_parser("prov"); q.add_argument("id", nargs="+"); q.add_argument("--stille", action="store_true", help="ikke spill av")
    q = u.add_parser("les"); q.add_argument("id"); q.add_argument("--om", default=""); q.add_argument("--ja", action="store_true"); q.add_argument("--maks", type=int)
    q = u.add_parser("film"); q.add_argument("id"); q.add_argument("--inn", default=os.path.join(HJEM, "spole-bilde.mp4"), help="filmen talen skal legges på"); q.add_argument("--ut", default=os.path.expanduser("~/Downloads/spole-elevenlabs.mp4"))
    v = a.parse_args(); velg_film(v.film)
    if v.film and v.hva in ("prov", "film"): sys.exit("Dette gjelder bare spolefilmen. Bruk film_sett.py for de andre filmene.")
    try:
        if v.hva == "nokkel":
            n = getpass.getpass("Lim inn API-nøkkelen (den vises ikke) og trykk Enter: ").strip()
            if not n: sys.exit("Ingen nøkkel skrevet inn.")
            if '"' in n or "\\" in n or any(c.isspace() for c in n): sys.exit("Dette ser ikke ut som en API-nøkkel.")
            # Sendes på standard inn, så nøkkelen ikke blir synlig i lista over programmer som kjører
            r = subprocess.run(["security", "-i"], input=f'add-generic-password -U -a "elevenlabs" -s "elevenlabs-api" -w "{n}"\n', text=True, capture_output=True)
            lagret = subprocess.run(["security", "find-generic-password", "-s", "elevenlabs-api", "-w"], capture_output=True, text=True).stdout.strip() == n
            print("Nøkkelen er lagret i nøkkelringen." if lagret else "Klarte ikke å lagre nøkkelen: " + r.stderr.strip())
        elif v.hva == "stemmer": stemmer(v.sok)
        elif v.hva == "prov":
            for i in v.id: print("Stemme", i); les(i, PROVE)
            for i in v.id:
                for n in PROVE:
                    print(f"{i}: {TEKST[n]}\n    {fil_for(i, n)}")
                    if not v.stille: subprocess.run(["afplay", fil_for(i, n)])
        elif v.hva == "les":
            om = [x.strip() for x in v.om.split(",") if x.strip()]; ukjent = [x for x in om if x not in TEKST]
            if ukjent: sys.exit(f"Ukjent scene: {', '.join(ukjent)}. Scenene heter: {', '.join(NAVN)}")
            if om:   # et nytt forsøk får et nytt nummer; de gamle filene blir liggende
                valg = les_valg(v.id); ny = {n: valg.get(n, 0) + 1 for n in om}; os.makedirs(os.path.dirname(valg_fil(v.id)), exist_ok=True); json.dump({**valg, **ny}, open(valg_fil(v.id), "w"))
                try: les(v.id, om, v.ja, v.maks)
                except BaseException: json.dump({**valg, **{n: k for n, k in ny.items() if os.path.exists(lydfil(v.id, n, k))}}, open(valg_fil(v.id), "w")); raise
            else: les(v.id, NAVN, v.ja, v.maks)
        else: film(v.id, v.inn, v.ut)
    except Feil as e: forklar(e)
    except urllib.error.URLError as e: sys.exit(f"Fikk ikke kontakt med ElevenLabs: {e.reason}")
