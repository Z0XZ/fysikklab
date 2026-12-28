"""Høyre hånd til 3D-visningen: setter skjelett i hånda fra hand.blend (lages av hand_klipp.py), bøyer fingrene og lagrer hand-flat.glb og hand-grip.glb.

  Blender -b --factory-startup -P hand.py -- hand.blend UTMAPPE [flat,grip,spole,telefon]

Håndens system (cm): x mot lillefingeren, y mot fingertuppene, z ut av håndbaken.
Flat hånd på nettsiden: tommelen peker langs +z, fingrene langs -x, og håndflaten vender mot -y. Tommel × fingre = z × (-x) = -y, altså ut av håndflaten.
Gripende hånd: lederen er z-aksen, tommelen peker langs +z, og fingrene går mot klokka sett ovenfra (fra +z).
Spole: som gripende hånd, men rundt en sylinder med radius 4,6 cm (0,495 i modellen).
Telefon: høyre hånd som holder en mobil i filmen «Hvorfor trenger GPS Einstein?». Lagres i cm i mobilens system: x mot høyre på skjermen, y oppover og z ut av skjermen, med origo midt i mobilen."""
import bpy,sys,math,numpy as np,bmesh
from mathutils import Vector as V, Matrix, Quaternion, noise
from mathutils.bvhtree import BVHTree
bl,ut,*r=sys.argv[sys.argv.index('--')+1:]; hva=(r[0] if r else 'flat,grip').split(',')
CM=1/9.3; Y0=-3.0; R=.13/CM      # 9,3 cm fra håndleddet til fingerfestet er 1,0 på nettsiden; lederen har radius 0,13
LEDD=dict(peke=((-2.15,4.4),(-3.2,8.35),(-3.7,10.5),(-3.98,12.2)), lang=((-.15,4.8),(-.4,9.0),(-.7,11.5),(-.82,13.9)), ring=((1.55,4.5),(2.25,8.6),(2.2,11.0),(2.1,13.1)), lille=((3.45,3.9),(5.05,7.3),(5.9,9.2),(6.35,10.6)), tom=((-1.7,-1.9),(-4.95,.25),(-6.35,3.1),(-7.7,5.2)))
ROT=dict(peke=(-.5,-2.2),lang=(.4,-2.2),ring=(1.2,-2.2),lille=(1.9,-2.2))

def last():
    bpy.ops.wm.open_mainfile(filepath=bl); o=bpy.data.objects['hand']; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<-12.5],context='VERTS'); bm.to_mesh(o.data); bm.free(); return o
def dybde(T,x,y):
    a=T.ray_cast(V((x,y,20)),V((0,0,-1)))[0]; b=T.ray_cast(V((x,y,-20)),V((0,0,1)))[0]; return (a.z+b.z)/2,(a.z-b.z)/2
def skjelett(o):
    T=BVHTree.FromObject(o,bpy.context.evaluated_depsgraph_get()); J={}; tykk={}
    for f,P in LEDD.items():
        q=[dybde(T,*p) for p in P]; J[f]=[V((*p,d[0])) for p,d in zip(P,q)]; tykk[f]=[d[1] for d in q]
    J['tom'][0].z=-.7
    A=bpy.data.armatures.new('A'); a=bpy.data.objects.new('A',A); bpy.context.scene.collection.objects.link(a); bpy.context.view_layer.objects.active=a; bpy.ops.object.mode_set(mode='EDIT'); E=A.edit_bones
    def ny(n,p,q,mor=None,z=None):
        b=E.new(n); b.head,b.tail=p,q; b.parent=mor
        if z is not None: b.align_roll(z)
        return b
    arm=ny('arm',V((.9,-13,-.3)),V((.9,-3.6,-.2))); hand=ny('hand',V((.9,-3.6,-.2)),V((.9,-2.2,-.1)),arm)
    for f,P in J.items():
        if f=='tom': m=hand; bak=V((-.45,-.35,.8))      # tommelneglen vender skrått utover
        else: m=ny(f+'0',V((*ROT[f],.2)),P[0],hand,V((0,0,1))); bak=V((0,0,1))
        for k in range(3): m=ny(f'{f}{k+1}',P[k],P[k+1],m,bak)
    bpy.ops.object.mode_set(mode='OBJECT'); [x.select_set(False) for x in bpy.context.scene.objects]; o.select_set(True); a.select_set(True); bpy.context.view_layer.objects.active=a
    print(bpy.ops.object.parent_set(type='ARMATURE_AUTO')); uten=[v.index for v in o.data.vertices if not v.groups]; print('uten vekt',len(uten)); m=o.modifiers[0]; m.use_deform_preserve_volume=True
    return a,J,tykk
def retning(a,navn,maal,vri=0):
    """Dreier beinet kortest mulig vei slik at det peker langs maal (i håndens system)."""
    p=a.pose.bones[navn]; bpy.context.view_layer.update(); M=p.matrix.copy(); d=M.to_3x3()@V((0,1,0)); q=d.rotation_difference(V(maal).normalized()); 
    if vri: q=Quaternion(V(maal).normalized(),vri)@q
    N=(q.to_matrix()@M.to_3x3()).to_4x4(); N.translation=M.translation; p.matrix=N; bpy.context.view_layer.update()
def rett_opp(a,J):
    p,l=J['peke'][0],J['lille'][0]; t=math.atan2(l.z-p.z,l.x-p.x); G=Matrix.Rotation(t,4,'Y'); b=a.pose.bones['arm']; b.matrix=G@b.matrix; bpy.context.view_layer.update(); print('vridd',round(math.degrees(t),1)); return {f:[G@q for q in P] for f,P in J.items()},G
def flat(a,J,tk):
    J,_=rett_opp(a,J)
    for f,(s,b) in dict(peke=(-.075,.03),lang=(-.012,.02),ring=(.045,.05),lille=(.13,.07)).items():
        for k in range(3): w=(b,b+.07,b+.12)[k]; retning(a,f'{f}{k+1}',(math.sin(s*(1-.25*k)),math.cos(s*(1-.25*k)),-math.sin(w)))
    for n,d in (('tom1',(-.86,.50,-.22)),('tom2',(-.97,.25,-.06)),('tom3',(-.995,.05,.09))): retning(a,n,d)
def spole(a,J,tk): grip(a,J,tk,4.6,3.6,(np.arange(4,70,3),np.arange(8,80,4),np.arange(4,60,4)),.75,.7,((-.87,.42,-.14),(-.985,.17,.02),(-.985,.03,.17)))
def grip(a,J,tk,R=R,yc=4.9,omr=(np.arange(20,95,3),np.arange(40,112,4),np.arange(15,75,4)),pip=1.35,luft=0,tom=((-.80,.52,-.42),(-.97,.20,-.12),(-.99,.02,.10))):
    """Hånda griper om en sylinder med radius R cm som ligger langs x-aksen."""
    global SENTER
    # lederen ligger langs x-aksen ved roten av fingrene, tett mot håndflaten
    J,G=rett_opp(a,J); o=[x for x in bpy.context.scene.objects if x.type=='MESH'][0]; e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); P=np.array([v.co for v in e.data.vertices]); N=np.array([v.normal for v in e.data.vertices])
    q=P[(abs(P[:,1]-yc)<.35)&(N[:,2]<-.6)&(P[:,0]>-2.6)&(P[:,0]<4)]; print('håndflata z',np.percentile(q[:,2],[0,10,50,100]).round(2)); zc=np.percentile(q[:,2],12)-R-luft; SENTER=(yc,zc,R)
    from itertools import product
    for f in ('peke','lang','ring','lille'):
        P=J[f]; L=[(P[k+1]-P[k]).length for k in range(3)]; t=tk[f]; best=None
        s=dict(peke=-.02,lang=0,ring=.02,lille=.05)[f]
        y0,zz=P[0].y,P[0].z
        for g in product(*map(np.radians,omr)):
            y,z,w,e=y0,zz,0,0
            for k in range(3):
                w+=g[k]; y1,z1=y+L[k]*math.cos(w),z-L[k]*math.sin(w); u=max(0,min(1,((yc-y)*(y1-y)+(zc-z)*(z1-z))/L[k]**2)); rr=(t[k]+t[k+1])/2; d=math.hypot(y+u*(y1-y)-yc,z+u*(z1-z)-zc)-(R+rr*.97); e+=(d*d if d>0 else 6*d*d); y,z=y1,z1
            e+=.02*(g[1]-pip)**2+.05*(g[2]-g[1]*.6)**2
            if best is None or e<best[0]: best=(e,g)
        print('grep',f,round(best[0],3),[round(math.degrees(x)) for x in best[1]]); w=0
        for k in range(3): w+=best[1][k]; retning(a,f'{f}{k+1}',(math.sin(s),math.cos(w)*math.cos(s),-math.sin(w)*math.cos(s)))
    for n,d in zip(('tom1','tom2','tom3'),tom): retning(a,n,d)
SENTER=None
TLF=dict(b=10.0,h=19.7,t=1.2,fi=math.radians(37),yb=3.7,kant=-1.0,ned=-7.0,arm=(-.61,.79,-.08))      # mobilens mål, hvor skrått hånda ligger, hvor den ligger mot hånda, og retningen til underarmen
def telefon(a,J,tk):
    """Fingrene ligger bak mobilen, og tommelen foran. Mobilens akser i håndens system: x = z, y = -x cos fi + y sin fi, z = -x sin fi - y cos fi."""
    global TIL_TLF
    J,_=rett_opp(a,J); c,s=math.cos(TLF['fi']),math.sin(TLF['fi']); A=Matrix(((0,0,1),(-c,s,0),(-s,-c,0))); O=V((.6,TLF['yb'],0)); bak=(A@O).z; foran=bak+TLF['t']
    TIL_TLF=Matrix.Translation(V((TLF['b']/2-TLF['kant'],TLF['ned']-(A@O).y,-TLF['t']/2-bak)))@A.to_4x4()
    ned=lambda q: bak-(A@q).z      # hvor langt bak mobilen et punkt ligger
    from itertools import product
    for f,sp in dict(peke=-.10,lang=.0,ring=.06,lille=.12).items():
        P=J[f]; L=[(P[k+1]-P[k]).length for k in range(3)]; t=tk[f]; best=None
        for g in product(np.radians(np.arange(40,110,3)),np.radians(np.arange(8,80,4)),np.radians(np.arange(4,40,4))):
            q,w,e=P[0],0,0
            for k in range(3):
                w+=g[k]; q0=q; q=q+L[k]*V((math.sin(sp)*math.cos(w*.5),math.cos(w)*math.cos(sp),-math.sin(w))); d=ned(q)-t[k+1]*.92; e+=(1,2,2)[k]*(d*d if d>0 else 8*d*d)
                if k==0 and q.z<TLF['kant']<q0.z: d=ned(q0.lerp(q,(q0.z-TLF['kant'])/(q0.z-q.z)))-t[0]*.80; e+=10*d*d if d<0 else 0      # forbi kanten
            e+=.10*(g[1]-.60)**2+.10*(g[2]-.30)**2
            if best is None or e<best[0]: best=(e,g)
        print('tlf',f,round(best[0],3),[round(math.degrees(x)) for x in best[1]]); w=0
        for k in range(3): w+=best[1][k]; retning(a,f'{f}{k+1}',(math.sin(sp)*math.cos(w*.5),math.cos(w)*math.cos(sp),-math.sin(w)))
    B=A.transposed(); q=J['tom'][0]; r=[tk['tom'][k]*.9 for k in range(4)]; L=[(J['tom'][k+1]-J['tom'][k]).length for k in range(3)]
    for k,(x,y,z) in enumerate(TOMMEL):      # retningene står i mobilens system; z velges så tommelen kommer ned på skjermen
        h=(A@q).z-foran; dz=max(-.9,min(.4,(z-h)/L[k])); m=math.sqrt(max(.05,1-dz*dz)); n=math.hypot(x,y); d=B@V((x/n*m,y/n*m,dz)); retning(a,f'tom{k+1}',d,RULL[k]); q=q+L[k]*d; print('tommel',k+1,'høyde over skjermen',round((A@q).z-foran,2))
    # underarmen peker mot albuen, og hånda blir stående
    arm,hand=a.pose.bones['arm'],a.pose.bones['hand']; M=hand.matrix.copy(); d=(B@V(TLF['arm'])).normalized(); hv=hand.head.copy(); R0=arm.matrix.to_3x3(); R1=(R0@V((0,1,0))).rotation_difference(d).to_matrix()@R0; N=R1.to_4x4(); N.translation=hv-d*arm.bone.length; arm.matrix=N; bpy.context.view_layer.update(); hand.matrix=M; bpy.context.view_layer.update(); print('håndledd i mobilens system',[round(x,2) for x in TIL_TLF@hv])
TOMMEL=((-.50,.85,2.4),(-.30,.95,1.15),(-.14,.99,.80)); RULL=(.5,0,0)

def farge(o,J,tk):
    """Hudfarge per punkt: rødere fingertupper og knoker, lysere håndflate, rosa negler, og mørkere der huden ligger i skygge."""
    # regnes ut før bøyingen, i hvilestillingen
    me=o.data; n=len(me.vertices); C=np.tile(np.array((.76,.47,.34)),(n,1)); P=np.array([v.co for v in me.vertices]); N=np.array([v.normal for v in me.vertices]); g=lambda d,s: np.exp(-(d/s)**2)
    bland=lambda w,c: C*(1-w[:,None])+np.array(c)*w[:,None]
    ned=np.clip(-N[:,2],0,1)*(P[:,1]>-3); C=bland(.45*ned,(.83,.53,.41))
    for f,q in J.items():
        tupp=q[3]; d=np.linalg.norm(P-np.array(tupp),axis=1); C=bland(.42*g(d,1.3),(.86,.44,.34))
        for k in ((0,1,2) if f!='tom' else (1,2)): d=np.linalg.norm(P-np.array(q[k]),axis=1); C=bland(.28*g(d,1.25)*np.clip(N[:,2]+.2,0,1),(.80,.41,.31))
    w=negler(o); print('neglepunkter',int((w>.5).sum())); C=bland(.75*w,(.93,.66,.58))
    st=np.array([noise.noise(V(p)*.55) for p in P]); C*=1+.035*st[:,None]
    return C
NEGL=dict(peke=((-3.93,11.93),(.50,.50),.03),lang=((-.80,13.50),(.56,.52),.0),ring=((2.16,12.72),(.50,.52),.0),lille=((6.45,10.28),(.36,.40),-.25))      # midtpunkt, halve mål og dreining
def negler(o):
    me=o.data; P=np.array([v.co for v in me.vertices]); N=np.array([v.normal for v in me.vertices]); w=np.zeros(len(P))
    def form(u,v,ok): d=(np.abs(u)**2.6+np.abs(v)**2.6)**(1/2.6); return np.where(ok,np.clip((1.12-d)/.22,0,1),0)
    for f,((cx,cy),(a,b),t) in NEGL.items():
        x,y=P[:,0]-cx,P[:,1]-cy; u=(x*math.cos(t)+y*math.sin(t))/a; v=(-x*math.sin(t)+y*math.cos(t))/b; w=np.maximum(w,form(u,v,N[:,2]>.25))
    w=np.maximum(w,form((P[:,2]+1.86)/.62,(P[:,1]-4.55)/.52,(N[:,0]<-.3)&(P[:,0]<-6.6)))
    return w
def ao(o):
    C=bpy.context.scene; C.render.engine='CYCLES'; C.cycles.device='CPU'; C.cycles.samples=48; me=o.data
    at=me.color_attributes.new('ao','FLOAT_COLOR','POINT'); me.color_attributes.active_color=at; [x.select_set(False) for x in C.objects]; o.select_set(True); bpy.context.view_layer.objects.active=o
    if not C.world: C.world=bpy.data.worlds.new('w')
    C.world.light_settings.distance=4; C.render.bake.target='VERTEX_COLORS'; bpy.ops.object.bake(type='AO'); return np.array([at.data[i].color[0] for i in range(len(me.vertices))])
def stoff(n,f,r):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*f,1); p.inputs['Roughness'].default_value=r; return m
def erme(o):
    """Et strikket erme: ribbekant ved håndleddet og litt løsere stoff bak, formet etter underarmen."""
    P=np.array([v.co for v in o.data.vertices]); K=96
    def tverr(y):
        q=P[abs(P[:,1]-max(y,-11.9))<.55][:,[0,2]]; c=(q.max(0)+q.min(0))/2; t=2*np.pi*np.arange(K)/K; h=(q-c)@np.array((np.cos(t),np.sin(t))); return c,np.max(h,0)      # støttefunksjonen: hvor langt ut armen når i hver retning
    TV={}
    def tv(y):
        k=round(y,2)
        if k not in TV: TV[k]=tverr(y)
        return TV[k]
    def ror(navn,rader,mat):
        vs,fs=[],[]
        for y,ut_,form in rader:
            c,h=tv(y); dh=(np.roll(h,-1)-np.roll(h,1))/(4*math.pi/K)
            for k in range(K): t=2*math.pi*k/K; r=max(0,h[k]+ut_+form(t)) if ut_>-5 else 0; g=dh[k] if ut_>-5 else 0; vs.append((c[0]+r*math.cos(t)-g*math.sin(t),y,c[1]+r*math.sin(t)+g*math.cos(t)))
        for i in range(len(rader)-1):
            for k in range(K): fs.append((i*K+k,(i+1)*K+k,(i+1)*K+(k+1)%K,i*K+(k+1)%K))
        me=bpy.data.meshes.new(navn); me.from_pydata(vs,[],fs); me.materials.append(mat); q=bpy.data.objects.new(navn,me); bpy.context.scene.collection.objects.link(q); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); [setattr(f,'use_smooth',True) for f in me.polygons]; return q
    rib=lambda s: (lambda t: s*.05*math.cos(24*t)); y0,y1,y2=-5.6,-8.1,-13.2
    kant=[(y0-.35,.05,rib(0)),(y0-.1,.08,rib(0)),(y0,.20,rib(.5)),(y0-.08,.33,rib(1)),(y0-.3,.38,rib(1))]+[(y0-.3-(y0-.3-y1)*k/6,.38+.03*math.sin(k),rib(1)) for k in range(1,7)]
    def fold(y): return lambda t: .16*noise.noise(V((math.cos(t)*1.1,y*.75,math.sin(t)*1.1)))+.07*math.sin(y*2.6+1.3*math.sin(t))
    n=16; st=[(y1+.35,.18,rib(0)),(y1+.33,.40,rib(0)),(y1+.2,.50,rib(0))]+[(y1-(y1-y2)*k/n,.50+.36*math.sin(math.pi*min(1,k/n*1.35)*.5),fold(y1-(y1-y2)*k/n)) for k in range(n+1)]+[(y2-.25,.72,fold(y2)),(y2-.42,.35,rib(0)),(y2-.47,-9,rib(0))]
    return [ror('kant',kant,stoff('kant',(.030,.33,.285),.9)),ror('erme',st,stoff('erme',(.045,.46,.40),.92))]
def lag(navn,pose):
    o=last(); a,J,tk=skjelett(o); C=farge(o,J,tk); pose(a,J,tk); bpy.context.view_layer.update()
    m=o.modifiers.new('g','CORRECTIVE_SMOOTH'); m.iterations=6; m.factor=.5; m.use_only_smooth=False
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); q=bpy.data.objects.new('hud',me); bpy.context.scene.collection.objects.link(q)
    if pose in (grip,spole):
        y,z,R=SENTER; P=np.array([v.co for v in me.vertices]); d=np.hypot(P[:,1]-y,P[:,2]-z); inne=(d<R)&(P[:,0]<4.5)&(P[:,0]>(-3 if pose is grip else -9))&(P[:,1]>-3); print('inni lederen',int(inne.sum()),'dypest',round(float((R-d[inne]).max()) if inne.any() else 0,2),'cm')
        for v,i,dd in zip(me.vertices,inne,d):      # skyv ut huden som ligger inni lederen
            if i: v.co.y=y+(v.co.y-y)*(R*1.004)/dd; v.co.z=z+(v.co.z-z)*(R*1.004)/dd
    ENDE={f:[a.pose.bones[f+'1'].head.copy()]+[a.pose.bones[f'{f}{k}'].tail.copy() for k in (1,2,3)] for f in J}
    for x in (o,a): bpy.data.objects.remove(x)
    A=ao(q); print('AO',A.min(),A.mean()); A=np.clip(A/.95,0,1)
    F=C*(.42+.58*A[:,None]**.9)*np.where(A[:,None]<.8,np.array((1.0,.96,.94)),1); me.color_attributes.remove(me.color_attributes['ao'])
    at=me.color_attributes.new('Color','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[np.clip(F,0,1),np.ones(len(F))].ravel().astype('f4')); me.color_attributes.active_color=at; me.color_attributes.render_color_index=0
    hud=stoff('hud',(1,1,1),.52); nt=hud.node_tree; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Color'; nt.links.new(vc.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); me.materials.clear(); me.materials.append(hud); [setattr(f,'use_smooth',True) for f in me.polygons]
    if pose is telefon:
        me.transform(TIL_TLF); P=np.array([v.co for v in me.vertices]); h=np.array((TLF['b'],TLF['h'],TLF['t']))/2; d=h-np.abs(P); inne=(d>0).all(1); print('inni mobilen',int(inne.sum()),'dypest',round(float(d[inne].min(1).max()) if inne.any() else 0,2),'cm')
        for v,i,e in zip(me.vertices,inne,d):      # skyv huden ut av mobilen, korteste vei gjennom kanten eller flaten
            if i: k=2 if e[2]<=e[0] else 0; v.co[k]=math.copysign(h[k]*1.002,v.co[k])
        for x in list(bpy.context.scene.objects):
            if x is not q: bpy.data.objects.remove(x)
        q.name=navn; bpy.ops.wm.save_as_mainfile(filepath=f'{ut}/{navn}.blend',copy=True); print('MODELL',navn); return
    delar=[q]+erme(q)
    if pose is flat: M=Matrix(((0,-1,0),(0,0,1),(-1,0,0))).to_4x4()@Matrix.Translation(-V((0,Y0,0)))
    else:
        fi=math.radians(202); u,d=V((math.cos(fi),math.sin(fi),0)),V((-math.sin(fi),math.cos(fi),0)); M=Matrix((V((0,0,-1)),d,u)).transposed().to_4x4()@Matrix.Translation(-V((0,*SENTER[:2])))
    Q=Matrix.Scale(CM,4)@M
    if pose is not flat: Q=Q@Matrix.Translation(V((-.4,0,0)))
    else: Q=Q@Matrix.Translation(V((-.9,0,0)))
    for f in ('peke','lang','ring','lille','tom'): print('LEDD',f,[tuple(round(c,2) for c in Q@q) for q in ENDE[f]])
    for x in delar: x.data.transform(Q); x.data.update()
    for x in list(bpy.context.scene.objects):
        if x not in delar: bpy.data.objects.remove(x)
    print('MODELL',navn,sum(len(p.vertices)-2 for x in delar for p in x.data.polygons)); bpy.ops.wm.save_as_mainfile(filepath=f'{ut}/{navn}.blend',copy=True)
    bpy.ops.export_scene.gltf(filepath=f'{ut}/{navn}.glb',export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_lights=False,export_cameras=False,export_vertex_color='MATERIAL')
if 'flat' in hva: lag('hand-flat',flat)
if 'grip' in hva: lag('hand-grip',grip)
if 'telefon' in hva: lag('hand-telefon',telefon)
if 'spole' in hva: lag('hand-spole',spole)
