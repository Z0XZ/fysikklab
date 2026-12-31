"""Mørkerommet i «Det låste laboratoriet» som 3D-rom: det samme rommet som i laas_moerke.py, med lyset bakt inn tre ganger: rødt, hvitt og UV.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas_moerke3d.py -- UTMAPPE 3d

Skriver rom3d.json og rom3d.bin (flatene), og ni bilder: skall, ting og aapent, hvert med -h (hvitt), -r (rødt) og -u (UV). bygg/laas_moerke.py UTMAPPE gjør dem om til filene i film/laas/moerke/. SNAR=1 gir små prøvebilder."""
import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "laas_moerke.py")).read())
import bmesh
from mathutils.bvhtree import BVHTree
t0 = time.time(); fram = lambda *a: print("MOERKE3D", round(time.time() - t0), *a, flush=True); bpy.context.view_layer.update()
FORM = ("MESH", "CURVE", "FONT"); hvor = {o.name: k for k, l in G.items() for o in l}; alle = [o for o in D if o.type in FORM]; grupper = {}
for o in alle: k = hvor.get(o.name); grupper.setdefault(k or "skall", []).append(o)
SKARP = {"stjerneskap": 1, "skapdoer": 1.5, "skapdoer_ut": 1.3, "fargelykt": 1.6, "etiketter": 1.7, "papirskuff": 1.6, "bokhylle": 1.0, "monokromator": 1.3, "fotocelle_loes": 1.4, "linse": 1.4, "fotooeye": 1.5, "uvlampe": 1.4, "koffert": .7, "lesebord": .8, "kamera": .8, "inngang": .7, "blyrom": .5, "doer_ut": .8, "papirskuff_ut": 1.1, "smaa1": 1.3, "smaa2": 1.3, "smaa3": 1.3, "vifteblad": 1.1}   # arkene er blanke, så de trenger ikke skarpe bilder
for o in alle:
    if o.type == "CURVE": o.data.bevel_resolution = 1
    if o.type == "FONT": o.data.resolution_u = 2; o.data.extrude = 0
    for m in o.modifiers:
        if m.type == "BEVEL": m.segments = 2 if m.width > .015 else 1
_f = open(REPO + "/laas3d.py").read(); del_ = lambda a, b: _f[_f.index(a):_f.index(b)]
exec(del_("# ---------- Stoffene bruker", "# Globusene kan")); exec(del_("# ---------- Flatene", "# ---------- Tre sett"))
HELE = ("vifteblad", "forsthode"); OYNE = [Vector((x, y, z)) for z in (1.62, .5, 2.4) for x, y in ((0, -.4), (0, -3.6), (-2.2, .6), (1.6, .8), (-2.4, -1.2), (2.4, -1.2), (-2.6, -3.7), (2.4, -3.4), (.8, -2.4), (-.8, .5))]
noder, biter, lag = [], [], 0; AAPENT = [k for k in grupper if k in UTE]; TING = [k for k in grupper if k != "skall" and k not in AAPENT]; alt = lambda n: [o for k in n for o in grupper[k]]
for fil, navnene in (("skall", ["skall"]), ("ting", [k for k in TING if k != "stjerneskap"]), ("aapent", [*AAPENT, "stjerneskap"])):   # skapet bakes med døra åpen, ellers er det svart inni
    apent = fil == "aapent"; vis(alle, True); vis([BLYLYS], apent); vis(alt(AAPENT), apent); vis(alt([k for k in NED.values() if k in grupper]), not apent); T = tre(); o, FW = samle(navnene, T); vis(alt(navnene), False); pakk(o, FW, "CONCAVE" if fil == "skall" else "AABB")
    for l_, k_ in (("hvitt", "h"), ("roedt", "r"), ("uv", "u")): lys(l_); bak(o, f"{fil}-{k_}", (1024 if SNAR else 4096) // (1 if k_ == "h" else 2) // (2 if apent else 1))
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); lt = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get("loops", lt); pt = np.empty(n, np.int32); me.loop_triangles.foreach_get("polygon_index", pt); nr = np.empty(len(me.polygons), np.int32); me.attributes["nr"].data.foreach_get("value", nr); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); lt = lt.reshape(-1, 3)
    for i, nv in enumerate(navnene):
        t = lt[nr[pt] == i].ravel()
        if len(t): q = np.hstack([P[lv[t]], uv[t]]); u, inv = np.unique(np.round(q, 5), axis=0, return_inverse=True); biter.append((nv, lag, u, inv.ravel()))
    vis([o], False); lag += 1
LO, HI = np.array([-4.4, -5.4, -.4]), np.array([4.4, 4.2, 3.2]); ut_ = open(f"{ut}/rom3d.bin", "wb"); pos = 0
def skriv(a):
    global pos
    b = a.tobytes(); b += b"\0" * (-len(b) % 4); ut_.write(b); p = pos; pos += len(b); return p
for nv, lag, u, inv in biter:
    p = np.clip(np.round((u[:, :3] - LO) / (HI - LO) * 65535), 0, 65535).astype(np.uint16); p = p[:, [0, 2, 1]]; p[:, 2] = 65535 - p[:, 2]; a, b = u[:, :3].min(0), u[:, :3].max(0)
    noder.append(dict(n=nv, lag=lag, p=skriv(np.hstack([p, np.zeros((len(p), 1), np.uint16)])), t=skriv(np.clip(np.round(u[:, 3:] * 65535), 0, 65535).astype(np.uint16)), antall=len(u), i=skriv(inv.astype(np.uint32)), flater=len(inv), boks=[round(float(q), 3) for q in (*a, *b)]))
ut_.close(); mid = lambda v, x, y, z: [round(k, 4) for k in paa_vegg(v, x, y, z)]; vis(alle, True); bpy.context.view_layer.update()
json.dump(dict(fra=LO.tolist(), til=HI.tolist(), noder=noder, flater={n: [[round(q, 4) for q in o.matrix_world @ v.co] for v in o.data.vertices] for n, o in FLATER.items()}, hengsler=dict(doer=mid("foran", HX, HY, 0), skapdoer=mid("hoyre", SHX, SHY, 0), vifteblad=mid("hoyre", 2.30, -.075, 2.32)), lamper=[], kamera={k: [round(p, 3) for p in (*v[0], *v[1], v[2])] for k, v in NAER.items()}), open(f"{ut}/rom3d.json", "w")); fram("ferdig", pos // 1024, "kB", sum(q["flater"] for q in noder) // 3, "trekanter")
