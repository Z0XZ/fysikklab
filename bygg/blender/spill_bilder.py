"""Bildene i Siste dråpe som er laget i Blender: Sørlys ved dokken (mørk og med lys) og den magnetiske planeten. Legges i film/spill/ som WebP.

  /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P bygg/blender/spill_bilder.py -- UTMAPPE [sorlys,planet]

Rendres på prosessoren. Sørlys er rendret uten perspektiv, så bildet passer til meterne i spillet: 64 m × 128 m, og porten er i (4, 62) fra hjørnet nede til venstre."""
import os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_sorlys import *
ut, hva = sys.argv[sys.argv.index("--") + 1], (sys.argv + ["sorlys,planet"])[sys.argv.index("--") + 2].split(",")
def klar(b, h, meter, punkter=48):
    s = ny(punkter=punkter); r = s.S.render; r.resolution_x, r.resolution_y = b, h; r.film_transparent = True; r.image_settings.color_mode = "RGBA"; c = s.S.cycles; c.device = "CPU"; c.denoising_use_gpu = False; r.threads_mode = "FIXED"; r.threads = 6; s.kam.data.type = "ORTHO"; s.kam.data.ortho_scale = meter; return s
def ta(s, navn): s.S.render.filepath = os.path.join(ut, navn + ".png"); bpy.ops.render.render(write_still=True)
if "sorlys" in hva:
    s = klar(768, 1536, 128); g = gr(s, (0, 0, 0)); g.rotation_mode = "QUATERNION"; H = sorlys(s, g, 0, 1); g.scale = (1, -1, 1)
    from mathutils import Matrix
    # Nesa opp og buken mot venstre. Speilvendt, så vinduene er på sida vi ser. Navnet settes på nytt, så det ikke blir speilskrift.
    g.matrix_world = Matrix(((0, 0, 1, 19.5), (0, 1, 0, 0), (1, 0, 0, 5), (0, 0, 0, 1)))
    for o in list(g.children):
        if o.type == "FONT": t = o; t.scale = (1, -1, 1)
        if o.location.z < -20 or o.type == "CURVE" and o.data.splines[0].points[-1].co[2] < -30: o.hide_render = True   # solvingen mot skinnene er tatt av
        elif o.type == "MESH" and all((v.co.z + o.location.z) < -9 for v in o.data.vertices) and abs(o.location.x - 27) < 7: o.hide_render = True
    mo, ka = s.stoff((.10, .11, .15), .6, .4), s.stoff((.55, .57, .62), .7, .32); lu = s.lys_stoff((1, .72, .25), 2.2); e = emi(lu)[1]
    s.boks((7, 13, 21), (4.2, 0, 0), mo, .6); [s.boks((1.0, 14, 21.6), (x, 0, 0), ka, .3) for x in (1.2, 4.2, 7.0)]; [s.boks((1.6, 14.4, 1.6), (.8, 0, z), lu, .2) for z in (-9.4, 9.4)]; s.boks((.8, 10, 11), (.6, 0, 0), s.stoff((.01, .012, .02), 0, .6), .2); [s.boks((.5, .5, 10), (.1, y, 0), lu, .1) for y in (-5.2,)]
    s.lampe((-260, -300, 200), (0, 0, 0), 2.4, .01, (1, .95, .88), True); s.lampe((250, -120, -120), (0, 0, 0), .5, .5, (.35, .75, 1), True); s.kam.location = (28, -300, -2 + 4); s.kam.rotation_euler = (math.radians(90), 0, 0)
    fl = [bpy.data.lights.new("v", "POINT") for _ in range(3)]
    for d, z in zip(fl, (-26, 8, 38)): d.color = (1, .68, .34); d.shadow_soft_size = 2; o = s.nytt("v", d); o.location = (14, -30, z)
    for navn, v in (("sorlys-mork", 0), ("sorlys-lys", 1)):
        H["vindu"].default_value = 3.2 * v; [setattr(q, "default_value", .02 + 1.9 * v) for q in H["stripe"]]; e.default_value = .12 + 3 * v; [setattr(d, "energy", 9000 * v) for d in fl]; ta(s, navn)
if "planet" in hva:
    s = klar(1000, 1000, 2.32); _, _, blaff = planet(s, (0, 0, 0), 1.0, akse=(34, -20, 0), styrke=1.5); s.lampe((-260, -300, 260), (0, 0, 0), 3.4, .01, (1, .95, .88), True); s.kam.location = (0, -10, 0); s.kam.rotation_euler = (math.radians(90), 0, 0); ta(s, "vrakplanet")
