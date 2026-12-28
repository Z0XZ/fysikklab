"""Lager generatoren og bilen til 3D-visningen på nettsiden (GLB). Hånda lages av hand.py.

  Blender -b --factory-startup -P modell3d.py -- UTMAPPE [generator,bil]"""
import sys, os
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figurer import *
ut = sys.argv[sys.argv.index("--") + 1]; os.makedirs(ut, exist_ok=True)
def eksporter(navn, maks):
    bpy.context.view_layer.update()
    for o in [q for q in bpy.context.scene.objects if q.type in ("MESH", "CURVE")]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n = bpy.data.objects.new(o.name, me); n.matrix_world = o.matrix_world.copy(); bpy.context.scene.collection.objects.link(n); n["fra"] = o.parent.name if o.parent else ""; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)) if o.name.startswith(("flate", "ror")) and not o.modifiers.get("runding") else None
        if o.parent and o.parent.get("rotor"): n.name = "rotor"
        bpy.data.objects.remove(o)
        T = sum(len(p.vertices) - 2 for p in me.polygons)
        if T > maks: q = n.modifiers.new("faerre", "DECIMATE"); q.ratio = maks / T
    [bpy.data.objects.remove(o) for o in list(bpy.context.scene.objects) if o.type in ("LIGHT", "CAMERA", "EMPTY")]
    f = os.path.join(ut, navn + ".glb"); bpy.ops.export_scene.gltf(filepath=f, export_format="GLB", export_apply=True, export_yup=True, export_animations=False, export_texcoords=False, export_lights=False, export_cameras=False); print("MODELL", navn, round(os.path.getsize(f) / 1000), "kB")
def generator():
    """Feltet går fra N til S langs x. Rotoren dreier om y-aksen."""
    s = Scene(punkter=8); g = gruppe(s); r = gruppe(s); r["rotor"] = 1; ro, bl, me, mo, ko, tr = s.stoff((.72, .05, .03), .1, .4), s.stoff((.04, .16, .68), .1, .4), s.stoff((.62, .65, .70), .9, .3), s.stoff((.05, .06, .09), .2, .5), s.stoff((.85, .36, .14), .85, .32), s.stoff((.30, .16, .07), 0, .6)
    for x, m in ((-1, ro), (1, bl)):      # polsko med buet flate
        w = np.linspace(-.62, .62, 18); p = [(x * 1.42 * math.cos(a), y, 1.42 * math.sin(a)) for a in w for y in (-.95, .95)] + [(x * 2.15, y, 1.42 * math.sin(a)) for a in w for y in (-.95, .95)]; n = 36; f = [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(17)] + [(n + 2 * k, n + 2 * k + 2, n + 2 * k + 3, n + 2 * k + 1) for k in range(17)] + [(2 * k + e, 2 * k + 2 + e, n + 2 * k + 2 + e, n + 2 * k + e)[::1 if e == 0 else -1] for k in range(17) for e in (0, 1)] + [(0, n, n + 1, 1), (34, 35, n + 35, n + 34)]; o = s.flate(p, f, m, False, g); o.modifiers.new("runding", "BEVEL").width = .02
    s.boks((5.0, 2.5, .14), (0, 0, -1.52), tr, .04, g); [s.boks((.72, 1.7, .62), (x * 1.78, 0, -1.15), mo, .03, g) for x in (-1, 1)]; [s.boks((.16, .14, 1.55), (0, y, -.70), me, .03, g) for y in (-1.32, 1.62)]
    s.ror([(0, -1.62, 0), (0, 2.10, 0)], .045, me, forelder=r); [s.boks((.14, 1.60, .14), (x, 0, 0), mo, .03, r) for x in ()]
    for k in range(7): e = (k - 3) * .055; h = 1.02; q = Bane([(-h, -.85, e), (h, -.85, e), (h, .85, e), (-h, .85, e)], .14); s.ror([q.sted(q.L * j / 90) for j in range(90)], .026, ko, True, forelder=r)
    s.boks((1.94, .10, .07), (0, 0, 0), mo, .02, r); [s.dreid([(.045, y), (.17, y), (.17, y + .10), (.045, y + .10)], ko, 48, forelder=r).__setattr__("rotation_euler", (math.pi / 2, 0, 0)) for y in (-1.98 + .02, -1.98 + .22)]; [s.ror([(x, .85 + .02, 0), (x * .3, 1.2, 0), (x * .17, 1.76 + .2 * (x > 0), 0)], .02, ko, forelder=r) for x in (-.3, .3)]; eksporter("generator", 5000)
def bil():
    """Bilen fra filmen «Den usynlige kraften utover», 0,3 av størrelsen. x er framover."""
    from f3_felles import Bil
    s = Scene(punkter=8); b = Bil(s); b.folk(False) if hasattr(b, "folk") else None; b.g.scale = (.3,) * 3; eksporter("bil", 1200)
if __name__ == "__main__":
    hva = sys.argv[-1].split(",") if len(sys.argv) - sys.argv.index("--") > 2 else ["generator", "bil"]
    if "generator" in hva: generator()
    if "bil" in hva: bil()
