# skins seen on the map: python3 -I harita_goster.py in.bin W H u0 v0 u1 v1 out.jpg cols skin… ; draws a grid
import sys,numpy as np
from PIL import Image,ImageDraw
B,W,H,u0,v0,u1,v1,out,cols,*ten=sys.argv[1:];W,H,cols=int(W),int(H),int(cols);u0,v0,u1,v1=map(float,(u0,v0,u1,v1))
M=np.fromfile(B,np.float32).reshape(H,W,2);D=__file__.rsplit('/t/',1)[0]+'/src/doku/';L=[]
for t in ten:
    I=np.asarray(Image.open(D+t+'.webp').convert('RGB'));h,w=I.shape[:2];x=np.clip((M[...,0]*w).astype(int),0,w-1);y=np.clip((M[...,1]*h).astype(int),0,h-1);J=I[y,x].copy();J[M[...,0]<0]=(0,255,0)
    im=Image.fromarray(J);d=ImageDraw.Draw(im);st=.02 if u1-u0>.2 else .01
    for k in range(0,101):
        a=k*st
        if u0<=a<=u1: X=(a-u0)/(u1-u0)*W;d.line([X,0,X,H],fill=(0,0,255) if abs(a-.5)<1e-6 else (90,160,200),width=1);d.text((X+1,1),f'{a:.2f}'[1:],fill=(0,0,120))
        if v0<=a<=v1: Y=(v1-a)/(v1-v0)*H;d.line([0,Y,W,Y],fill=(90,160,200),width=1);d.text((1,Y+1),f'{a:.2f}'[1:],fill=(0,0,120))
    d.text((W//2,H-14),t,fill=(255,0,0));L.append(im)
r=-(-len(L)//cols);S=Image.new('RGB',(cols*W,r*H))
for i,im in enumerate(L): S.paste(im,(i%cols*W,i//cols*H))
S.save(out,quality=88)
