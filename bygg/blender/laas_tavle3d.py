"""Tavlerommet i «Det låste laboratoriet» som 3D-rom: det samme rommet som i laas_tavle.py, med lyset bakt inn to ganger, med strømmen av og på.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas_tavle3d.py -- UTMAPPE 3d

Skriver rom3d.json og rom3d.bin (flatene), og seks bilder: skall, ting og aapent, hvert med -paa og -av. bygg/laas_tavle.py UTMAPPE gjør dem om til filene i film/laas/tavle/. SNAR=1 gir små prøvebilder."""
import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "laas_tavle.py")).read())
import bmesh
from mathutils.bvhtree import BVHTree
t0 = time.time(); fram = lambda *a: print("TAVLE3D", round(time.time() - t0), *a, flush=True); bpy.context.view_layer.update()
FORM = ("MESH", "CURVE", "FONT"); hvor = {o.name: k for k, l in G.items() for o in l}; alle = [o for o in D if o.type in FORM]; grupper = {}
for o in alle: k = hvor.get(o.name); grupper.setdefault("kassekropp" if k == "verktoykasse" and "KROPP" in o else k or "skall", []).append(o)
for k in ("i_klemma_r", "i_klemma_p"): grupper.pop(k)
SKARP = {"brev": 2.2, "koblingsbord": 1.4, "tavle": 1.3, "bryter": 1.2, "sikring": 1.4, "sikringsskrin": 1.8, "kompassbord": 1.5, "koblingsbrett": 1.3, "motstander": 1.8, "verktoykasse": 1.3, "batteri": .7, "trommel": .8, "stige": .7, "skuffdeler": 1.4, "spole": 1.2, "smaa1": 1.4, "smaa2": 1.4, "smaa3": 1.4, "kalender": 1.3, "moerkrom": .6, "doer_ut": .9, "vifteblad": 1.1, **{f"sik{i}": 1.8 for i in range(5)}, **{f"kabel{i}": .7 for i in (1, 2, 3)}, "matte": .7}
for o in alle:
    if o.type == "CURVE": o.data.bevel_resolution = 1
    if o.type == "FONT": o.data.resolution_u = 2; o.data.extrude = 0
    for m in o.modifiers:
        if m.type == "BEVEL": m.segments = 2 if m.width > .015 else 1
_f = open(REPO + "/laas3d.py").read(); del_ = lambda a, b: _f[_f.index(a):_f.index(b)]
exec(del_("# ---------- Stoffene bruker", "# Globusene kan")); exec(del_("# ---------- Flatene", "# ---------- Tre sett"))
HELE = ("vifteblad", "viser_a", "viser_kw"); OYNE = [Vector((x, y, z)) for z in (1.62, .5, 2.6) for x, y in ((0, -.5), (0, -4.6), (-2.8, .4), (2.6, .2), (-3.0, -2.0), (3.0, -2.0), (-3.0, -4.6), (2.9, -4.6), (1.2, -.9), (-1.4, .6))]
noder, biter, lag = [], [], 0; AAPENT = [k for k in grupper if k in UTE or k == "kassekropp"]; TING = [k for k in grupper if k != "skall" and k not in AAPENT]; alt = lambda n: [o for k in n for o in grupper[k]]
ROEDT = [o for o in G["moerkrom"] if o.type == "LIGHT"]
for fil, navnene in (("skall", ["skall"]), ("ting", TING), ("aapent", AAPENT)):
    apent = fil == "aapent"; vis(alle, True); vis(ROEDT, apent); vis(alt([k for k in AAPENT if k != "kassekropp"]), apent); vis(alt([k for k in NED.values() if k in grupper]), not apent); vis([*G["i_klemma_r"], *G["i_klemma_p"]], False); T = tre(); o, FW = samle(navnene, T); vis(alt(navnene), False); pakk(o, FW, "CONCAVE" if fil == "skall" else "AABB")
    for paa in (True, False): lys(paa); bak(o, f"{fil}-{'paa' if paa else 'av'}", (1024 if SNAR else 4096) // (1 if paa else 2) // (2 if apent else 1))
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); lt = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get("loops", lt); pt = np.empty(n, np.int32); me.loop_triangles.foreach_get("polygon_index", pt); nr = np.empty(len(me.polygons), np.int32); me.attributes["nr"].data.foreach_get("value", nr); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); lt = lt.reshape(-1, 3)
    for i, nv in enumerate(navnene):
        t = lt[nr[pt] == i].ravel()
        if len(t): q = np.hstack([P[lv[t]], uv[t]]); u, inv = np.unique(np.round(q, 5), axis=0, return_inverse=True); biter.append((nv, lag, u, inv.ravel()))
    vis([o], False); lag += 1
LO, HI = np.array([-4.8, -6.2, -.4]), np.array([4.8, 4.2, 3.4]); ut_ = open(f"{ut}/rom3d.bin", "wb"); pos = 0
def skriv(a):
    global pos
    b = a.tobytes(); b += b"\0" * (-len(b) % 4); ut_.write(b); p = pos; pos += len(b); return p
for nv, lag, u, inv in biter:
    p = np.clip(np.round((u[:, :3] - LO) / (HI - LO) * 65535), 0, 65535).astype(np.uint16); p = p[:, [0, 2, 1]]; p[:, 2] = 65535 - p[:, 2]; a, b = u[:, :3].min(0), u[:, :3].max(0)
    noder.append(dict(n=nv, lag=lag, p=skriv(np.hstack([p, np.zeros((len(p), 1), np.uint16)])), t=skriv(np.clip(np.round(u[:, 3:] * 65535), 0, 65535).astype(np.uint16)), antall=len(u), i=skriv(inv.astype(np.uint32)), flater=len(inv), boks=[round(float(q), 3) for q in (*a, *b)]))
ut_.close(); mid = lambda v, x, y, z: [round(k, 4) for k in paa_vegg(v, x, y, z)]
json.dump(dict(fra=LO.tolist(), til=HI.tolist(), noder=noder, hengsler=dict(doer=mid("foran", HX, HY, 0), viser_a=mid("foran", -.70, -.25, 2.14), viser_kw=mid("foran", 0, -.25, 2.14), vifteblad=mid("hoyre", .25, -.09, 2.42)), lamper=[[x, y, 2.5] for x, y in LAMPER], lykt=list(LYKT), skaplampe=mid("hoyre", 1.35, -.39, 2.125), kamera={k: [round(p, 3) for p in (*v[0], *v[1], v[2])] for k, v in NAER.items()}), open(f"{ut}/rom3d.json", "w")); fram("ferdig", pos // 1024, "kB", sum(q["flater"] for q in noder) // 3, "trekanter")
