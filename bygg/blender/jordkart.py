"""Lager kart over jorda (4096 × 2048) fra de grove kystlinjene i Siste dråpe:  python3 jordkart.py land.json jord.png
land.json er lista LAND i js/spill/draape-landskap.js, lagret som JSON."""
import json,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
L=json.load(open(sys.argv[1])); B,H=4096,2048; r=np.random.default_rng(1)
def stoy(mn,mx,f=1.8):
    st=np.zeros((H,B),np.float32)
    for o in range(mn,mx): q=r.random((2**(o-1),2**o)).astype(np.float32); st+=np.asarray(Image.fromarray(np.hstack([q,q,q])).resize((3*B,H),Image.BICUBIC))[:,B:2*B]/f**(o-mn)
    return (st-st.min())/(st.max()-st.min())
m=Image.new("L",(B,H),0); d=ImageDraw.Draw(m)
for q in L: d.polygon([((a+180)/360*B,(90-b)/180*H) for a,b in q],fill=255)
m=np.asarray(m.filter(ImageFilter.GaussianBlur(16)),np.float32)/255; n=stoy(5,11,1.5); land=np.clip((m-.5+(n-.5)*.9)*14,0,1)[...,None]
la=np.abs(np.linspace(90,-90,H))[:,None]; n2=stoy(4,10); tr=np.clip(np.exp(-((la-22)/11)**2)*1.5*n2*1.3,0,1)[...,None]
gr=np.array([34,74,30])*(.7+.6*n2[...,None]); sa=np.array([176,142,88])*(.8+.4*n[...,None]); hav=np.array([8,34,84])*(.8+.5*n2[...,None]); f=hav*(1-land)+(gr*(1-tr)+sa*tr)*land
is_=np.clip((la+(n2-.5)*26-68)/6,0,1)[...,None]*np.maximum(land,(la>76)[...,None]); f=f*(1-is_)+np.array([228,236,244])*is_
s=np.clip((stoy(3,10,1.6)-.52)*4.2,0,.88)[...,None]; f=f*(1-s)+np.array([244,247,252])*s; Image.fromarray(np.clip(f,0,255).astype(np.uint8)).save(sys.argv[2])
