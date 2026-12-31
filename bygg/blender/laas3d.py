"""Kontoret i «Det låste laboratoriet» som 3D-rom: det samme rommet som i laas.py, med lyset bakt inn i bilder, så nettleseren slipper å regne lys.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/laas3d.py -- UTMAPPE 3d

Skriver rom3d.json og rom3d.bin (flatene) og skall.png, ting.png og aapent.png (lyset). bygg/laas.py UTMAPPE gjør dem om til filene i film/laas/. SNAR=1 gir små prøvebilder."""
import os, sys, json, time
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "laas.py")).read())
import bmesh
from mathutils.bvhtree import BVHTree
s, L = kontoret(); g = lambda n: L[n]; t0 = time.time(); fram = lambda *a: print("LAAS3D", round(time.time() - t0), *a, flush=True)
BX, BY, YM, sx, sy, ux, ox, oy, dx, dy = (g(n) for n in ("BX", "BY", "YM", "sx", "sy", "ux", "ox", "oy", "dx", "dy")); D = bpy.data.objects

# ---------- Hva hver ting heter ----------
# Kassa i taljen: på plata, med tau opp til trinsa
with gruppe("kasseheis"):
    x, y, z = ox - .115, oy, .09; s.boks((.46, .42, .40), (x, y, z + .20), g("eik"), .012); [s.boks((.49, .45, .045), (x, y, z + q), g("jern"), .006) for q in (.06, .34)]; ring(s, .055, .010, g("jern"), (x, y, z + .455), "y"); s.ror([(x + .05 * math.sin(a), y, z + .55 - .05 * math.cos(a)) for a in np.linspace(-1.9, 2.6, 24)], .011, g("jern")); s.ror([(x, y, z + .62), (x, y, 2.72)], .012, g("tau"))
# Hjørnene av Falks smålapper, som stikker fram der de er gjemt: under puta i stolen, i den nederste skuffen til venstre og under lokket på den lille trekassa
with gruppe("smaa1"): s.boks((.11, .09, .004), (.12, -.355, .276), g("papir"), 0, D["stol"]).rotation_euler = (0, 0, rad(17))
with gruppe("smaa2"): s.boks((.045, .003, .034), (dx - .76, dy - .3725, .292), g("papir"), 0).rotation_euler = (0, rad(9), 0)
with gruppe("smaa3"): a = rad(9); s.boks((.055, .003, .050), (-2.75 - .243 * math.sin(a) - .07 * math.cos(a), 2 * YM - g("BY") + .40 + .243 * math.cos(a) - .07 * math.sin(a), .285), g("papir"), 0).rotation_euler = (0, rad(-7), a)
bpy.context.view_layer.update(); FORM = ("MESH", "CURVE", "FONT"); hvor = {o.name: k for k, l in G.items() for o in l}
def midt(o): q = [o.matrix_world @ Vector(c) for c in o.bound_box]; a, b = (Vector([f(p[i] for p in q) for i in range(3)]) for f in (min, max)); return (a + b) / 2, b - a
def navn(o):
    if o.name in hvor:
        k = hvor[o.name]
        if k == "skap_ting": m, _ = midt(o); return "sveiv" if m.z > .55 else "merkelapp"
        return {"skap": "skapdor", "skap_ut": "skapdor_ut", "skap_hjul": "hjul"}.get(k, k)
    p = o.parent.name if o.parent else ""
    if p.startswith("ark"): return "brev"
    if p.startswith("stol"): return "stol"
    (x, y, z), d = midt(o); rund = lambda r: max(abs(q - 2 * r) for q in d) < .012
    if max(d) > 3: return "skall"
    if z > 2.3 and abs(x) < .5: return "taklampe1" if y > -2 else "taklampe2"
    if z < .03 and -4.2 < y < -2: return "teppe"
    if y < -4.6:   # veggen bak. Sett derfra er venstre mot større x
        if 1.56 < x < 2.3 and z > .8: return "frakk"
        if -1.9 < x < -1.2 and z > 1.3: return "ur"
        if x < -2.4: return "kasse2" if z > .5 else "kasse3" if x > -3.05 else "kasse1"
        if 1.2 < x < 1.56: return "paraply"
        if z > 1.28: return "tavle"
        if z > .86: return ("smaakule" if rund(.135) else "smaaglobus") if x > .5 else "skjenkbok" if x < -.2 else "flasker"
        return "skjenk" if y < -5.11 else "skjenk1" if x > .42 else "skjenk3" if x < -.12 else "skjenk2"
    if x < -2.2 and y > 1.2: return "hylle"
    if x < -1.2 and -.95 < y < .6: return "bronn"
    if -2.1 < x < -1.3 and y > .9: return "globuskule" if rund(.24) else "globus"
    if y > 1.5 and abs(x) < 1.2 and z > 1.3: return "bilder"
    if 1.1 < x < 2.15 and y > .8 and z < 1.2: return "skapkropp"
    if x > 2.2 and y > 1.45 and z > .3: return "karm"
    if 3.3 < x < 3.6 and .5 < y < .8: return "stav"
    if x > 2.5 and y > .1: return "heis"
    if -1.25 < x < .8 and .5 < y < 1.6 and z < 1.4:
        if z > .83: return "lampe" if x < -.5 else "bordbok"
        return ("skuff_v" if x < dx else "skuff_h") + ("1" if z > .55 else "2" if z > .32 else "3") if y < .70 else "bord"
    return "pynt"
alle = [o for o in D if o.type in FORM]; grupper = {}; [grupper.setdefault(navn(o), []).append(o) for o in alle if not (o.name in hvor and hvor[o.name] == "dor_ut" and midt(o)[1].y < .0012)]; print({k: len(v) for k, v in grupper.items()})
glo = [o for o in G["dor_ut"] if o.type in FORM and midt(o)[1].y < .0012]; vis(glo, False)   # lyset i døråpningen lages av nettleseren
SKARP = {"hylle": 1.5, "brev": 2.4, "bilder": 1.1, "frakk": 1.2, "ur": 1.8, "skapdor": 1.5, "skapdor_ut": 1.2, "merkelapp": 2, "kort": 2, "bronn": .95, "bord": 1.1, **{k: .8 for k in ("pynt", "stol", "teppe", "kasse1", "kasse2", "kasse3", "skjenk", "skjenk1", "skjenk2", "skjenk3", "globus", "globuskule", "taklampe1", "taklampe2")}, "last": 1.2, "lapp1": .8, "lapp2": .8, "skuff": 1.3, "karm": .8}
for o in alle:   # færre flater: runde kanter med to trinn er nok
    if o.type == "CURVE": o.data.bevel_resolution = 1
    if o.type == "FONT": o.data.resolution_u = 2; o.data.extrude = 0
    for m in o.modifiers:
        if m.type == "BEVEL": m.segments = 2 if m.width > .015 else 1

# ---------- Stoffene bruker punktene slik de var før tingene ble slått sammen ----------
for m in bpy.data.materials:
    n, l = m.node_tree.nodes, m.node_tree.links
    for k in [q for q in n if q.type == "TEX_COORD"]:
        a = n.new("ShaderNodeAttribute"); a.attribute_name = "koord"
        for e in list(k.outputs["Object"].links): l.new(a.outputs["Vector"], e.to_socket)

# Globusene kan snurres, så de får litt eget lys. Ellers er siden mot veggen svart
for m in {q.material for k in ("globuskule", "smaakule") for o in grupper[k] for q in o.material_slots}:
    p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Emission Strength"].default_value = .22
    for e in list(p.inputs["Base Color"].links): m.node_tree.links.new(e.from_socket, p.inputs["Emission Color"])

# ---------- Flatene ----------
OYNE = [Vector((x, y, z)) for z in (1.62, .5, 2.75) for x, y in ((0, -.9), (-1.0, .1), (.6, .2), (2.2, .1), (-3.3, .9), (-2.4, .9), (3.4, 1.2), (3.6, -1.6), (0, -2.6), (2.4, -3.6), (-2.4, -3.6), (-3.4, -1.6), (.2, -4.7))]
HELE = ("globuskule", "smaakule")   # kan snurres rundt, så baksiden må være med
def les(o, dg):
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, depsgraph=dg); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return me
def tre():
    """Alt som er synlig akkurat nå, som ett søketre for stråler."""
    dg = bpy.context.evaluated_depsgraph_get(); P, F = [], []
    for o in D:
        if o.type not in FORM or o.hide_render: continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); k = len(P); M = o.matrix_world; P += [M @ v.co for v in me.vertices]; F += [[k + i for i in p.vertices] for p in me.polygons]; bpy.data.meshes.remove(me)
    return BVHTree.FromPolygons(P, F)
def samle(navnene, T):
    """Slår sammen tingene til ett nett. Flater ingen kan se, tas bort, og resten snus så de vender mot den som ser."""
    dg = bpy.context.evaluated_depsgraph_get(); V, K, FL, FN, FM, FG, FW, mat, bort = [], [], [], [], [], [], [], [], 0
    def ser(p, n):
        q = p + n * .0015
        for o in OYNE:
            r = o - q; a = r.length
            if r.dot(n) > 0 and T.ray_cast(q, r / a, a - .002)[0] is None: return True
        return False
    for i, nv in enumerate(navnene):
        for o in grupper[nv]:
            me = les(o, dg); M = o.matrix_world; R = M.to_3x3().inverted().transposed(); k = len(V); lok = [v.co.copy() for v in me.vertices]; V += [M @ v for v in lok]; K += lok; ms = [q for q in me.materials]; ix = []
            for q in ms:
                if q not in mat: mat.append(q)
                ix.append(mat.index(q))
            for p in me.polygons:
                c = M @ p.center; n = (R @ p.normal).normalized(); pr = [c] + ([c.lerp(V[k + j], u) for u in ((.85,) if p.area < .01 else (.12, .35, .62, .85, .97)) for j in p.vertices] if p.area > .0004 else []); f = nv in HELE or any(ser(q, n) for q in pr); b_ = not f and any(ser(q, -n) for q in pr)
                if not f and not b_: bort += 1; continue
                w = [k + j for j in p.vertices]; FL.append(w[::-1] if b_ else w); FN.append(i); FM.append(ix[p.material_index] if ix else 0); FG.append(p.use_smooth); FW.append(SKARP.get(nv, 1) * (1 if nv != "skall" else .55 if c.z > 2.75 else 1.35 if c.z < .05 else 1))
            bpy.data.meshes.remove(me)
    bruk = sorted({j for f in FL for j in f}); ny_ = {j: i for i, j in enumerate(bruk)}; me = bpy.data.meshes.new("samlet"); me.from_pydata([V[j] for j in bruk], [], [[ny_[j] for j in f] for f in FL]); [me.materials.append(m) for m in mat]
    me.polygons.foreach_set("material_index", FM); me.polygons.foreach_set("use_smooth", FG); a = me.attributes.new("koord", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", np.array([K[j] for j in bruk], np.float32).ravel()); a = me.attributes.new("nr", "INT", "FACE"); a.data.foreach_set("value", FN); me.update(); o = D.new("samlet", me); s.S.collection.objects.link(o); fram("flater", len(FL), "borte", bort); return o, np.array(FW)
def pakk(o, FW, form):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; o.data.uv_layers.new(name="uv"); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0, area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT")
    me = o.data; n = len(me.loops); uv = np.empty(n * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); ls = np.empty(len(me.polygons), np.int32); lt = ls.copy(); me.polygons.foreach_get("loop_start", ls); me.polygons.foreach_get("loop_total", lt); w = np.zeros(n); w[np.concatenate([np.arange(a, a + b) for a, b in zip(ls, lt)])] = np.repeat(FW, lt); uv *= w[:, None]; me.uv_layers[0].data.foreach_set("uv", uv.astype(np.float32).ravel())
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.pack_islands(rotate=True, rotate_method="CARDINAL", scale=True, margin_method="FRACTION", margin=.0009, shape_method=form); bpy.ops.object.mode_set(mode="OBJECT"); fram("pakket")
def bak(o, fil, str_):
    im = bpy.data.images.new(fil, str_, str_, float_buffer=True); im.colorspace_settings.name = "Linear Rec.709"
    for m in o.data.materials: n = m.node_tree.nodes; q = n.get("bakt") or n.new("ShaderNodeTexImage"); q.name = "bakt"; q.image = im; n.active = q
    b = s.S.render.bake; b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_glossy = b.use_pass_transmission = b.use_pass_emit = True; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o; s.S.cycles.samples = 24 if SNAR else 512; s.S.cycles.use_denoising = True
    bpy.ops.object.bake(type="COMBINED", margin=8, margin_type="EXTEND", use_clear=True); r = s.S.render.image_settings; r.file_format = "PNG"; r.color_mode = "RGB"; im.save_render(f"{ut}/{fil}.png", scene=s.S); fram("bakt", fil)

# ---------- Tre sett: rommet, tingene slik de står fra start, og det som åpnes eller flyttes ----------
AAPENT = ["bilde4_ut", "skuff_ut", "skapkropp", "skapdor_ut", "hjul", "sveiv", "merkelapp", "dor_ut", "kule", "lapp1", "lapp2", "vogn_tom", "kasseheis"]; grupper["vogn_tom"] = grupper["vogn"]; TING = [k for k in grupper if k not in AAPENT and k not in ("skall", "skuff_inni")]
alt = lambda n: [o for k in n for o in grupper[k]]; STR = (1024, 1024, 512) if SNAR else (4096, 4096, 2048); noder, biter, lag = [], [], 0
for fil, navnene, str_ in (("skall", ["skall"], STR[0]), ("ting", TING, STR[1]), ("aapent", AAPENT, STR[2])):
    if fil == "aapent": vis(alt(TING), True); vis(alt([k for k in AAPENT if k != "vogn_tom"]), True); vis(alt(["skuff", "skapdor", "bilde4", "dor", "last", "krok", "snor"]), False); vis(alt(["vogn"]), True)
    else: vis(alt(AAPENT), False); vis(alt(["skapkropp", "vogn"]), True)
    vis(alt(["skuff_inni"]), False); T = tre(); o, FW = samle(navnene, T); vis(alt(navnene), False); pakk(o, FW, "CONCAVE" if fil == "skall" else "AABB"); bak(o, fil, str_)
    # Flatene til nettleseren: punkter med samme plass og samme sted i bildet slås sammen
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); lt = np.empty(n * 3, np.int32); me.loop_triangles.foreach_get("loops", lt); pt = np.empty(n, np.int32); me.loop_triangles.foreach_get("polygon_index", pt); nr = np.empty(len(me.polygons), np.int32); me.attributes["nr"].data.foreach_get("value", nr); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", lv); P = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", P); P = P.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); lt = lt.reshape(-1, 3)
    for i, nv in enumerate(navnene):
        t = lt[nr[pt] == i].ravel()
        if len(t): q = np.hstack([P[lv[t]], uv[t]]); u, inv = np.unique(np.round(q, 5), axis=0, return_inverse=True); biter.append((nv, lag, u, inv.ravel()))
    vis([o], False); vis(alt(navnene), True); lag += 1

LO, HI = np.array([-4.8, -6.2, -.4]), np.array([4.8, 2.4, 3.4]); ut_ = open(f"{ut}/rom3d.bin", "wb"); pos = 0
def skriv(a):
    global pos
    b = a.tobytes(); b += b"\0" * (-len(b) % 4); ut_.write(b); p = pos; pos += len(b); return p
for nv, lag, u, inv in biter:
    p = np.clip(np.round((u[:, :3] - LO) / (HI - LO) * 65535), 0, 65535).astype(np.uint16); p = p[:, [0, 2, 1]]; p[:, 2] = 65535 - p[:, 2]; a, b = u[:, :3].min(0), u[:, :3].max(0)   # y opp i nettleseren
    noder.append(dict(n=nv, lag=lag, p=skriv(np.hstack([p, np.zeros((len(p), 1), np.uint16)])), t=skriv(np.clip(np.round(u[:, 3:] * 65535), 0, 65535).astype(np.uint16)), antall=len(u), i=skriv(inv.astype(np.uint32)), flater=len(inv), boks=[round(float(q), 3) for q in (*a, *b)]))
ut_.close(); BAK = lambda x, y, z: (-x, 2 * YM - y, z); hx, bx, by, fx = g("hx"), g("bx"), g("by"), g("fx")
json.dump(dict(fra=LO.tolist(), til=HI.tolist(), noder=noder, hengsler=dict(skapdor=[sx - .35, sy - .32, 0], dor=[ux + .47, BY - .10, 0], bilde4=[BX[3] - .23, BY - .015, 0]), ark=[[x, BY - .046, 1.78] for x in BX], lamper=[[-.1, -.35, 2.46], [-.1, -3.75, 2.46], [dx - .60, dy + .12, 1.20]],
    kamera=dict(frakk=[*BAK(fx + .10, BY - 1.75, 1.45), *BAK(fx + .02, BY, 1.42), 38], hylle=[hx - .02, BY - 1.55, 1.62, hx - .02, BY, 1.57, 36], skuff=[dx + .64, dy - 1.25, 1.42, dx + .64, dy - .50, .60, 46], bronn=[bx + .42, by - 1.62, 2.42, bx + .40, by + .10, .62, 27])), open(f"{ut}/rom3d.json", "w")); fram("ferdig", pos // 1024, "kB", sum(q["flater"] for q in noder) // 3, "trekanter")
