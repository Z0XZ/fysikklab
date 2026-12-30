# Rendrer stedene i kapittel 3 og 4 av Siste dråpe og gjør dem om til WebP i film/spill/.
#   zsh bygg/blender/spill_steder.sh UTMAPPE [fyret,ringen,mork,gul,blaa]      Bare én Blender på skjermkortet om gangen.
R=${0:A:h:h:h}; U=$1; mkdir -p $U
pgrep -x Blender > /dev/null && { echo "Blender går allerede"; exit 1; }
nice -n 5 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P $R/bygg/blender/spill_steder.py -- $U $2 > $U/logg.txt 2>&1; grep -E "Error|FERDIG" $U/logg.txt
python3 - $U $R <<'P'
import glob, os, sys
from PIL import Image
u, r = sys.argv[1:]
for f in sorted(glob.glob(u + "/*.png")): n = os.path.basename(f)[:-4]; b = Image.open(f).convert("RGBA"); b = b.resize((640, 640), Image.LANCZOS) if n.startswith("stjerne") else b.resize((560, 560), Image.LANCZOS); b.save(f"{r}/film/spill/{n}.webp", quality=84, method=6); print(n, os.path.getsize(f"{r}/film/spill/{n}.webp") // 1024, "kB")
P
