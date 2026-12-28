"""Skjærer høyre hånd ut av Blender sin «GEO-body_male_realistic» (CC0) og legger den i håndens eget system, i cm.

  Blender -b --factory-startup -P hand_klipp.py -- human_base_meshes_bundle.blend hand.blend

Modellen er «Body Male - Realistic» av Dan Ulrich i Human Base Meshes 1.4.1 fra Blender Studio, med lisensen CC0:
https://download.blender.org/demo/asset-bundles/human-base-meshes/
x = mot lillefingeren, y = mot fingertuppene, z = ut av håndbaken. Origo er i håndleddet."""
import bpy,sys,bmesh,numpy as np
from mathutils import Vector as V, Matrix
bl,ut=sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context.scene
with bpy.data.libraries.load(bl) as (x,b): b.objects=['GEO-body_male_realistic']; b.collections=[c for c in x.collections if 'ody' in c]
for c in b.collections: print('SAML',c.name,c.asset_data and (c.asset_data.license,c.asset_data.author))
o=b.objects[0]; C.collection.objects.link(o); m=o.modifiers[0]; m.levels=2; bpy.context.view_layer.update()
me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); R=o.matrix_world.copy(); bpy.data.objects.remove(o); me.transform(R)
P=np.array([v.co for v in me.vertices]); xmin=P[:,0].min(); tupp=P[P[:,0]<xmin+.05].mean(0); keep=np.linalg.norm(P-tupp,axis=1)<.33
bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not keep[v.index] or P[v.index][0]>xmin+.25],context='VERTS'); bm.to_mesh(me); bm.free()
P=np.array([v.co for v in me.vertices]); m0=P.mean(0); Vt=np.linalg.svd(P-m0,full_matrices=False)[2]; e1,e3=V(Vt[0]),V(Vt[2])
if e1.z>0: e1=-e1
y=e1.normalized(); z=e3
# håndbaken: tommelen ligger på -x-siden når x = y × z
x=y.cross(z); L=np.array([(V(p-m0).dot(x),V(p-m0).dot(y),V(p-m0).dot(z)) for p in P]); print('L',L.min(0),L.max(0))
mid=L[(L[:,1]>-.02)&(L[:,1]<.03)]; print('x-spenn midt',mid[:,0].min(),mid[:,0].max())
me.transform(Matrix((x,y,z)).to_4x4()@Matrix.Translation(-V(m0))); me.transform(Matrix.Scale(100,4))
q=bpy.data.objects.new('hand',me); C.collection.objects.link(q); [setattr(f,'use_smooth',True) for f in me.polygons]; me.materials.clear(); print('HAND',len(me.vertices),len(me.polygons)); bpy.ops.wm.save_as_mainfile(filepath=ut)
