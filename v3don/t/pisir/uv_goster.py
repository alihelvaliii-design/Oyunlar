# python3 -I uv_goster.py quads.json u0 v0 u1 v1 scale out.jpg cols skins… : picture turned so that the face is upright (x = v, y down = u)
import sys,json,numpy as np
from PIL import Image,ImageDraw
J,u0,v0,u1,v1,sc,out,cols,*ten=sys.argv[1:];u0,v0,u1,v1,sc=map(float,(u0,v0,u1,v1,sc));cols=int(cols);Q=json.load(open(J));D=__file__.rsplit('/t/',1)[0]+'/src/doku/';L=[]
ag='-' not in ten;ten=[t for t in ten if t!='-']
import os
E=json.load(open(os.environ['EGRI'])) if 'EGRI' in os.environ else {}
for t in ten:
    I=Image.open(D+t+'.webp').convert('RGB');w,h=I.size;I=I.crop((int(u0*w),int(v0*h),int(u1*w),int(v1*h))).transpose(Image.TRANSPOSE);W,H=int((v1-v0)*h*sc),int((u1-u0)*w*sc);I=I.resize((W,H),Image.BICUBIC);d=ImageDraw.Draw(I)
    X=lambda u,v:((v-v0)/(v1-v0)*W,(u-u0)/(u1-u0)*H)
    if ag:
        for q in Q:
            p=[X(q[1+k*5],q[2+k*5]) for k in range(4)]
            if q[0]<3 and all(-50<a<W+50 and -50<b<H+50 for a,b in p): d.line(p+[p[0]],fill=[(40,120,255),(0,200,0),(255,120,0)][q[0]],width=1)
    for ad,ps in E.items(): d.line([X(*p) for p in ps],fill=(0,255,120),width=1)
    st=.01
    for k in range(100):
        a=k*st
        if u0<a<u1: y=X(a,v0)[1];d.line([0,y,14,y],fill=(255,0,0));d.text((2,y),f'u{a:.2f}',fill=(255,0,0))
        if v0<a<v1: x=X(u0,a)[0];d.line([x,0,x,10],fill=(255,0,0));d.text((x+2,0),f'v{a:.2f}',fill=(255,0,0))
    d.text((W//2,H-12),t,fill=(255,0,255));L.append(I)
W,H=L[0].size;S=Image.new('RGB',(cols*W,-(-len(L)//cols)*H))
for i,im in enumerate(L): S.paste(im,(i%cols*W,i//cols*H))
S.save(out,quality=90)
