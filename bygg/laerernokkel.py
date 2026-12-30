"""Lærernøkkelen til Siste dråpe: lag den, kopier den, og last opp fasiten. Se bygg/supabase/draape-nokkel.sql.

    python3 bygg/laerernokkel.py ny        lager en ny nøkkel, og gir linja som skal kjøres i SQL Editor i Supabase
    python3 bygg/laerernokkel.py kopier    kopierer nøkkelen, så du kan lime den inn på fysikklab.no/laerer/siste-draape
    python3 bygg/laerernokkel.py vis       skriver nøkkelen, hvis du må skrive den av til en annen maskin
    python3 bygg/laerernokkel.py fasit     laster opp fasiten på nytt (gjør det når den er endret)

Nøkkelen ligger i nøkkelringen på Mac-en. Den skrives aldri til en fil og skal aldri inn i repoet. Fasiten hentes fra OneDrive, som i vis.py."""
import hashlib, json, os, re, secrets, subprocess, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vis import FASIT, ROT

TJENESTE, TEGN = "fysikklab-laerernokkel", "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
ren = lambda n: re.sub(r"[^A-Z0-9]", "", n.upper())
kopier = lambda t: subprocess.run(["pbcopy"], input=t, text=True, check=True)

def hent():
    n = os.environ.get("LAERERNOKKEL") or subprocess.run(["security", "find-generic-password", "-s", TJENESTE, "-w"], capture_output=True, text=True).stdout.strip()
    return n or sys.exit("Fant ingen nøkkel. Lag en med: python3 bygg/laerernokkel.py ny")

def ny():
    if subprocess.run(["security", "find-generic-password", "-s", TJENESTE], capture_output=True).returncode == 0:
        if input("Du har en nøkkel fra før. Lages en ny, slutter den gamle å virke. Skriv ja for å fortsette: ").strip().lower() != "ja": sys.exit("Ingenting er endret.")
    n = "-".join("".join(secrets.choice(TEGN) for _ in range(4)) for _ in range(7))
    # Sendes på standard inn, så nøkkelen ikke blir synlig i lista over programmer som kjører
    r = subprocess.run(["security", "-i"], input=f'add-generic-password -U -a "fysikklab" -s "{TJENESTE}" -w "{n}"\n', text=True, capture_output=True)
    if hent() != n: sys.exit("Klarte ikke å lagre nøkkelen: " + r.stderr.strip())
    sql = f"delete from fl_draape_laerer; insert into fl_draape_laerer (hash) values ('{hashlib.sha256(ren(n).encode()).hexdigest()}');"; kopier(sql)
    print(f"Nøkkelen er lagret i nøkkelringen.\n\nLim inn denne linja i SQL Editor i Supabase og trykk Run (den er kopiert):\n\n{sql}\n\nLinja inneholder bare et kontrolltall, ikke nøkkelen. Etterpå: python3 bygg/laerernokkel.py fasit")

def pakk():
    """Fasitmodulene som { filnavn: kode }, fra spillfasit.mjs og alt den henter. Nettleseren setter dem sammen (js/spill/draape-nokkel.js)."""
    if not os.path.isfile(os.path.join(FASIT, "spillfasit.mjs")): sys.exit("Fant ikke fasiten. Sett mappa med miljøvariabelen DRAAPE_FASIT.")
    les = lambda f: open(os.path.join(FASIT, f), encoding="utf-8").read()
    ut, ko = {}, ["spillfasit.mjs"]
    while ko:
        f = ko.pop()
        if f in ut: continue
        # Datafiler settes rett inn i koden, for en modul uten adresse kan ikke hente filer ved siden av seg
        t = re.sub(r'await \(await fetch\(new URL\("\./([\w-]+\.json)", import\.meta\.url\)\)\)\.json\(\)', lambda m: "(" + json.dumps(json.loads(les(m[1])), ensure_ascii=False) + ")", les(f))
        if "import.meta" in t or re.search(r'from "(?!\./[\w-]+\.mjs")', t): sys.exit(f"{f} henter noe som ikke kan pakkes.")
        ut[f] = t; ko += re.findall(r'from "\./([\w-]+\.mjs)"', t)
    return ut

def rpc(navn, data):
    api = open(os.path.join(ROT, "js/jk-api.js"), encoding="utf-8").read(); adr = os.environ.get("SUPABASE_ADRESSE") or re.search(r'ADRESSE = "([^"]+)"', api)[1]; anon = re.search(r'NOKKEL = "([^"]+)"', api)[1]
    r = subprocess.run(["curl", "-sS", "--max-time", "60", "-w", "\n%{http_code}", "-H", "Content-Type: application/json", "-H", "apikey: " + anon, *([] if anon.startswith("sb_") else ["-H", "Authorization: Bearer " + anon]), "--data-binary", "@-", f"{adr}/rest/v1/rpc/{navn}"], input=json.dumps(data), capture_output=True, text=True)
    if r.returncode: sys.exit("Fikk ikke kontakt med Supabase: " + r.stderr.strip())
    svar, kode = r.stdout.rsplit("\n", 1)
    if kode != "200":
        m = (json.loads(svar) if svar.startswith("{") else {}).get("message", svar); sys.exit("Kjør bygg/supabase/draape-nokkel.sql i Supabase først." if "schema cache" in m else m)
    return json.loads(svar)

def fasit():
    filer = pakk(); rpc("fl_draape_fasit_lagre", {"p_nokkel": hent(), "p_tekst": json.dumps(filer, ensure_ascii=False)})
    print(f"Fasiten er lastet opp ({len(filer)} filer). Nå vises den på fysikklab.no/spill/siste-draape?aapne=alt når du er logget inn.")

if __name__ == "__main__":
    hva = sys.argv[1] if len(sys.argv) == 2 else ""
    if hva == "ny": ny()
    elif hva == "kopier": kopier(hent()); print("Nøkkelen er kopiert. Lim den inn på fysikklab.no/laerer/siste-draape.")
    elif hva == "vis": print(hent())
    elif hva == "fasit": fasit()
    elif hva == "pakk": print(json.dumps(pakk(), ensure_ascii=False))   # til testene
    else: sys.exit(__doc__)
