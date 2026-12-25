"""3D-scenen: en spole som roterer mellom to magnetpoler. Kjøres av Blender (laget i versjon 5.3):

  B=/Applications/Blender.app/Contents/MacOS/Blender
  $B -b --factory-startup -P bygg/blender/spole.py -- --ut MAPPE --tider 1.5,40      enkeltbilder (sekunder i filmen)
  $B -b --factory-startup -P bygg/blender/spole.py -- --ut MAPPE --alle               alle bildene (de som finnes i mappa, hoppes over)
  $B --factory-startup -P bygg/blender/spole.py                                       åpner scenen i Blender, så du kan se på den

Etterpå legger spole_film.py på grafen og teksten. Bildene skal ikke inn i repoet.
"""
import argparse, json, math, os, sys
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spole_plan as P

a = argparse.ArgumentParser()
a.add_argument("--ut"); a.add_argument("--tider", default=""); a.add_argument("--alle", action="store_true")
a.add_argument("--fra", type=int, default=0); a.add_argument("--til", type=int, default=P.BILDER)
a.add_argument("--bredde", type=int, default=1920); a.add_argument("--punkter", type=int, default=40)
v = a.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

ORANSJE, GRONN, KOBBER = (0.72, 0.09, 0.012), (0.012, 0.30, 0.26), (0.95, 0.42, 0.20)
B, H, VIND = 2.5, 1.9, 4   # bredden, høyden og antall vindinger som tegnes
YS, ZS = [i * 0.33 for i in range(-4, 5)], [-0.66, -0.22, 0.22, 0.66]   # feltlinjene

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

# ---------- Materialer ----------
def stoff(navn, farge, metall=0.0, ruhet=0.45, lys=0.0):
    m = bpy.data.materials.new(navn); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*farge, 1); b.inputs["Metallic"].default_value = metall; b.inputs["Roughness"].default_value = ruhet
    b.inputs["Emission Color"].default_value = (*farge, 1); b.inputs["Emission Strength"].default_value = lys
    return m
def lysende(navn, gjennomsiktig=False):
    """Fargen og styrken kommer fra obj.color, så hvert objekt kan endres uten eget materiale."""
    m = bpy.data.materials.new(navn); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear()
    ut, em, info = n.new("ShaderNodeOutputMaterial"), n.new("ShaderNodeEmission"), n.new("ShaderNodeObjectInfo")
    l.new(info.outputs["Color"], em.inputs["Color"])
    if gjennomsiktig:
        bl, tr = n.new("ShaderNodeMixShader"), n.new("ShaderNodeBsdfTransparent")
        l.new(info.outputs["Alpha"], bl.inputs[0]); l.new(tr.outputs[0], bl.inputs[1]); l.new(em.outputs[0], bl.inputs[2]); l.new(bl.outputs[0], ut.inputs[0])
    else:
        l.new(info.outputs["Alpha"], em.inputs["Strength"]); l.new(em.outputs[0], ut.inputs[0])
    return m
FELT, FLATE = lysende("felt"), lysende("flate", True)
kobber = stoff("kobber", KOBBER, 1.0, 0.28)

# ---------- Former ----------
def nytt(navn, data, mat=None, forelder=None):
    o = bpy.data.objects.new(navn, data); S.collection.objects.link(o)
    if mat: data.materials.append(mat)
    if forelder: o.parent = forelder
    return o
def ror(navn, punkter, radius, mat, lukket=False, forelder=None):
    c = bpy.data.curves.new(navn, "CURVE"); c.dimensions = "3D"; c.bevel_depth = radius; c.bevel_resolution = 5; c.use_fill_caps = True
    s = c.splines.new("POLY"); s.points.add(len(punkter) - 1); s.use_cyclic_u = lukket
    for p, q in zip(s.points, punkter): p.co = (*q, 1)
    return nytt(navn, c, mat, forelder)
def gjennomsiktig(m):
    """Lar obj.color[3] styre hvor synlig objektet er."""
    n, l = m.node_tree.nodes, m.node_tree.links; l.new(n.new("ShaderNodeObjectInfo").outputs["Alpha"], n["Principled BSDF"].inputs["Alpha"]); return m
def boks(navn, str_, sted, mat, runding=0.08):
    x, y, z = (k / 2 for k in str_); m = bpy.data.meshes.new(navn)
    m.from_pydata([(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = nytt(navn, m, mat); o.location = sted
    if runding: b = o.modifiers.new("runding", "BEVEL"); b.width = runding; b.segments = 5
    return o
def kjegle(navn, r, h, mat, forelder=None):
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=0, depth=h); o = bpy.context.object
    o.name = navn; o.data.materials.append(mat); o.parent = forelder
    return o
def rett(o, retning): o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector(retning).to_track_quat("Z", "Y")

# Polene, og gulvet
nordpol = boks("nordpol", (1.3, 3.5, 2.3), (-3.75, 0, 0), gjennomsiktig(stoff("nord", ORANSJE, 0.0, 0.35)))
boks("sørpol", (1.3, 3.5, 2.3), (3.75, 0, 0), stoff("sør", GRONN, 0.0, 0.35))
boks("gulv", (4000, 4000, 0.1), (0, 0, -1.75), stoff("gulv", (0.012, 0.017, 0.028), 0.0, 0.32), 0)

# Feltlinjene, med ett pilhode hver
linjer = []
for y in YS:
    for z in ZS:
        o = ror("feltlinje", [(-3.08, y, z), (3.08, y, z)], 0.013, FELT); p = kjegle("pilhode", 0.045, 0.15, FELT); p.location = (2.2, y, z); rett(p, (1, 0, 0))
        linjer.append((y, z, o, p))

# Spolen: Alt i den er barn av «rotor», som dreies om z-aksen. I rotoren er normalen +x, bredden +y og høyden +z.
rotor = nytt("rotor", None)
def ramme(x, b=B, h=H, r=0.22):
    """Avrundet rektangel i planet y–z. Gjennomløpes mot klokka sett mot normalen (positiv retning etter høyrehåndsregelen)."""
    ut = []
    for (sy, sz, v0) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for k in range(9): w = math.radians(v0 + k * 11.25); ut.append((x, sy * (b / 2 - r) + r * math.cos(w), sz * (h / 2 - r) + r * math.sin(w)))
    return ut
for i in range(VIND): ror("vinding", ramme((i - (VIND - 1) / 2) * 0.095), 0.04, kobber, True, rotor)
fm = bpy.data.meshes.new("flate"); fm.from_pydata(ramme(0, B - 0.06, H - 0.06), [], [list(range(36))]); flate = nytt("flate", fm, FLATE, rotor)
aksel = stoff("aksel", (0.35, 0.38, 0.43), 1.0, 0.3)
for z0, z1 in ((H / 2, 1.5), (-1.7, -H / 2)): ror("aksel", [(0, 0, z0), (0, 0, z1)], 0.05, aksel, forelder=rotor)
# Hvitt merke på den ene siden. Uten det ser strømmen ut til å gå samme vei ved 90° og 270°, siden spolen også er snudd.
merke = boks("merke", (0.44, 0.13, 0.5), (0, B / 2, 0), stoff("merke", (0.9, 0.9, 0.88), 0.0, 0.4, 0.25), 0.03); merke.parent = rotor
# Normalvektoren
normal = [ror("normal", [(0.2, 0, 0), (1.05, 0, 0)], 0.045, FELT, forelder=rotor), kjegle("normalhode", 0.13, 0.32, FELT, rotor)]
normal[1].location = (1.2, 0, 0); rett(normal[1], (1, 0, 0))
for o in normal: o.color = (0.9, 0.95, 1.0, 1.0)
# Strømpilene følger rammen
bane = ramme(0, B + 0.2, H + 0.2, 0.3); bane.append(bane[0])
lengder = [0]
for p, q in zip(bane, bane[1:]): lengder.append(lengder[-1] + math.dist(p, q))
def paa_bane(s):
    s %= lengder[-1]; i = max(k for k in range(len(bane) - 1) if lengder[k] <= s); u = (s - lengder[i]) / (lengder[i + 1] - lengder[i]); p, q = Vector(bane[i]), Vector(bane[i + 1])
    return p.lerp(q, u), (q - p).normalized()
piler = [kjegle("strøm", 0.085, 0.24, FELT, rotor) for _ in range(12)]

# ---------- Lys og kamera ----------
w = bpy.data.worlds.new("verden"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.010, 0.016, 0.030, 1)
def lampe(sted, mot, styrke, str_, farge=(1, 1, 1)):
    d = bpy.data.lights.new("lys", "AREA"); d.energy = styrke; d.size = str_; d.color = farge; o = nytt("lys", d); o.location = sted; o.rotation_euler = (Vector(mot) - Vector(sted)).to_track_quat("-Z", "Y").to_euler()
lampe((-2, -6, 6), (0, 0, 0), 330, 4); lampe((6, -3, 4), (1, 0, 0), 110, 3, (0.8, 0.9, 1)); lampe((0, 6, 5), (0, 0, 0), 230, 5, (0.75, 0.85, 1))
kd = bpy.data.cameras.new("kamera"); kd.lens = 50; kd.clip_end = 5000; kam = nytt("kamera", kd); S.camera = kam

KAMTID = [0.0]   # kameraet svinger bare rolig når tiden går, så stillestående bilder kan brukes om igjen
for sc in P.SCENER: KAMTID.append(KAMTID[-1] + (0 if sc["a"] == sc["b"] else sc["varighet"]))
def blikk(q):
    """Kameraet: retning, høyde, avstand, brennvidde. Kameraet flyttes mellom oversikten (0) og utsikten fra nordpolen (1)."""
    k, sc = q["kamera"], q["scene"]; f = KAMTID[q["i"]] + (q["t_i"] if sc["a"] != sc["b"] else 0)
    inn = 1 - P.myk(f / 14); az, el = -73 - 30 * inn + 5 * math.sin(f / 9), 27 - 9 * inn + 3 * math.sin(f / 7)
    bl = lambda x, y: x + (y - x) * k
    return math.radians(bl(az, -180)), math.radians(bl(el, 2.5)), 19.8 * (60 / 19.8) ** k, 50 * (215 / 50) ** k, bl(-0.28, 0)

def nokkel(t):
    """Det som bestemmer bildet. Tider med samme nøkkel får samme bilde."""
    q = P.tilstand(t); return str([round(x, 4) for x in (q["grad"] % 360, q["strom"], q["kamera"], *blikk(q))])

def oppdater(t):
    """Setter hele scenen til tiden t i filmen."""
    q = P.tilstand(t); th, k = q["th"], q["kamera"]; fl, sp = P.fluks(th), P.spenning(th)
    rotor.rotation_euler = (0, 0, th)
    halv = B / 2 * abs(fl)   # bredden på spolen sett langs feltet
    for y, z, o, p in linjer:
        g = max(0, min(1, (halv - abs(y)) / 0.10 + 0.5)) if halv > 0.02 else 0
        for d in (o, p): d.color = (0.10 + 0.90 * g, 0.20 + 0.52 * g, 0.42 - 0.24 * g, 0.5 + 0.5 * g)
    flate.color = (1.0, 0.72, 0.18, 0.20 * abs(fl) * (1 - k) + 0.42 * k ** 4)
    nordpol.color = (1, 1, 1, 1 - P.myk((k - 0.05) / 0.35)); nordpol.hide_render = nordpol.color[3] < 0.004
    for i, o in enumerate(piler):
        # Farten er proporsjonal med spenningen, så tilbakelagt vei er integralet av sin θ
        sted, retn = paa_bane(lengder[-1] * i / len(piler) + 0.9 * (1 - math.cos(th))); st = abs(sp) * q["strom"]
        o.location = sted; rett(o, retn if sp >= 0 else -retn); o.scale = [max(0.001, st)] * 3; o.color = (1.0, 0.16, 0.03, 1.0); o.hide_render = st < 0.01
    az, el, av, kd.lens, hoyde = blikk(q)
    kam.location = (av * math.cos(el) * math.cos(az), av * math.cos(el) * math.sin(az), av * math.sin(el)); kam.rotation_euler = (Vector((0, 0, hoyde)) - kam.location).to_track_quat("-Z", "Y").to_euler()

def merker(t):
    """Hvor navnelappene skal stå, som andel av bredden og høyden (fra øverst til venstre)."""
    bpy.context.view_layer.update(); th = P.tilstand(t)["th"]; n = Vector((math.cos(th), math.sin(th), 0))
    pkt = {"N": (-3.75, 0, 1.17), "S": (3.75, 0, 1.17), "n": n * 1.62, "B": (2.2, 1.32, 1.0)}
    return {k: [round(q.x, 5), round(1 - q.y, 5)] for k, p in pkt.items() for q in [world_to_camera_view(S, kam, Vector(p))]}

# ---------- Rendering ----------
r = S.render; r.engine = "CYCLES" if "cycles" in bpy.context.preferences.addons or not bpy.ops.preferences.addon_enable(module="cycles") == {"CANCELLED"} else r.engine
c = S.cycles; c.samples = v.punkter; c.use_denoising = True; c.denoising_use_gpu = True; c.max_bounces = 6; c.transparent_max_bounces = 16
try:
    pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "METAL"; pr.get_devices()
    for d in pr.devices: d.use = d.type == "METAL"
    c.device = "GPU"
except Exception as e: print("Bruker prosessoren:", e)   # andre maskiner enn Mac
r.resolution_x, r.resolution_y, r.fps = v.bredde, v.bredde * 3 // 8, P.FPS
r.use_persistent_data = True; r.image_settings.file_format = "PNG"; S.view_settings.view_transform = "Standard"   # gir de samme fargene som på nettsiden
S.frame_start, S.frame_end = 0, P.BILDER - 1
if v.ut:
    os.makedirs(v.ut, exist_ok=True)
    nr = range(v.fra, v.til) if v.alle else [round(float(x) * P.FPS) for x in v.tider.split(",") if x]
    if v.alle:   # hvert ulikt bilde rendres én gang; bruk.json sier hvilket bilde som hører til hvert tidspunkt
        sett = {}; bruk = [sett.setdefault(nokkel(i / P.FPS), i) for i in range(P.BILDER)]; json.dump(bruk, open(os.path.join(v.ut, "bruk.json"), "w"))
        nr = sorted({b for b in bruk if v.fra <= b < v.til}); print("Ulike bilder:", len(nr), flush=True)
    for i in nr:
        oppdater(i / P.FPS); fil = os.path.join(v.ut, f"{i:04d}")
        if v.alle and os.path.exists(fil + ".json"): continue
        r.filepath = fil + ".png"; bpy.ops.render.render(write_still=True); json.dump(merker(i / P.FPS), open(fil + ".json", "w"))   # json til slutt: da er bildet ferdig
else:
    bpy.app.handlers.frame_change_pre.append(lambda s, *_: oppdater(s.frame_current / P.FPS)); oppdater(0)
