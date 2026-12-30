# Rendrer rommene i Siste dråpe, gjør dem om til WebP i film/spill/ og skriver punktene i bildene til js/spill/draape-punkter.js.
#   zsh bygg/blender/spill_rom.sh UTMAPPE [motor,hylle,hangar,kran,maanen,…]      Bare én Blender på skjermkortet om gangen.
R=${0:A:h:h:h}; U=$1; mkdir -p $U $R/film/spill
pgrep -x Blender > /dev/null && { echo "Blender går allerede"; exit 1; }
nice -n 5 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P $R/bygg/blender/spill_rom.py -- $U $2 > $U/logg.txt 2>&1; grep -E "Error|FERDIG" $U/logg.txt
python3 - $U $R <<'P'
import glob, json, os, sys
from PIL import Image
u, r = sys.argv[1:]; f = r + "/js/spill/draape-punkter.js"; ut = json.loads(open(f).read().split(" = ")[1].strip().rstrip(";")) if os.path.exists(f) else {}   # bilder som ikke er rendret nå, beholder punktene sine
for f in sorted(glob.glob(u + "/*.png")):
    n = os.path.basename(f)[:-4]; b = Image.open(f).convert("RGB"); b = b if n in ("hangar", "kran") else b.resize((1600, 900), Image.LANCZOS); b.save(f"{r}/film/spill/{n}.webp", quality=80, method=6)
    if n in ("motor-mork", "lab-tom") or n.startswith("lab-") and n != "lab-full": ut["motor" if n[0] == "m" else "hylle" if n == "lab-tom" else n[4:]] = {k: [round(v[0], 4), round(v[1], 4)] for k, v in json.load(open(f[:-3] + "json")).items()}
open(r + "/js/spill/draape-punkter.js", "w").write("// Laget av bygg/blender/spill_rom.sh. Hvor delene og apparatene er i bildene av motorrommet og laboratoriet: andel av bredden og høyden.\nwindow.DRAAPE_PUNKTER = " + json.dumps(ut, separators=(",", ":")) + ";\n")
P
ls -la $R/film/spill | awk '{print $5, $9}'
