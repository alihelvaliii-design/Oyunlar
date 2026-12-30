# small software drawing of meshes for the bake: textured, shaded, z-buffer
import numpy as np
def ciz(P,F,W=260,H=520,yon=0,merkez=None,olc=2.7,tex=None,UV=None,FT=None,renk=None,im=None,zb=None):
    "P cm, F quads/tris; returns image, zbuffer"
    if im is None: im=np.full((H,W,3),225.);zb=np.full((H,W),-1e9)
    a=np.radians(yon);X=P[:,0]*np.cos(a)-P[:,2]*np.sin(a);Z=P[:,0]*np.sin(a)+P[:,2]*np.cos(a);m=merkez or (0,P[:,1].mean());sx=W/2+(X-m[0])*olc;sy=H/2-(P[:,1]-m[1])*olc
    T=[];TT=[]
    for t in ((0,1,2),(0,2,3)) if F.shape[1]==4 else ((0,1,2),): T.append(F[:,t]);TT.append(FT[:,t] if FT is not None else F[:,t])
    T=np.concatenate(T);TT=np.concatenate(TT);Q=np.c_[X,P[:,1],Z]
    n=np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    for i,(t,u) in enumerate(zip(T,TT)):
        x=sx[t];y=sy[t];x0,x1,y0,y1=int(max(0,x.min())),int(min(W-1,x.max()+1)),int(max(0,y.min())),int(min(H-1,y.max()+1))
        if x1<x0 or y1<y0: continue
        d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0])
        if abs(d)<1e-9: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));b=((gx-x[0])*(y[2]-y[0])-(x[2]-x[0])*(gy-y[0]))/d;c=((x[1]-x[0])*(gy-y[0])-(gx-x[0])*(y[1]-y[0]))/d;ok=(b>=-.01)&(c>=-.01)&(b+c<=1.01)
        z=Z[t[0]]*(1-b-c)+Z[t[1]]*b+Z[t[2]]*c;s=zb[y0:y1+1,x0:x1+1];ok&=z>s
        if not ok.any(): continue
        s[ok]=z[ok];l=.35+.65*max(0,n[i]@np.array([.35,.45,.82]));col=np.array(renk if renk is not None else (200,170,150),float)
        if n[i,2]<0: col=np.array((255,0,255.))
        if tex is not None:
            w=np.stack([1-b-c,b,c],-1)@UV[u];h,wd=tex.shape[:2];col=tex[np.clip(((1-w[...,1])*h).astype(int),0,h-1),np.clip((w[...,0]*wd).astype(int),0,wd-1)][ok] if n[i,2]>=0 else col
        im[y0:y1+1,x0:x1+1][ok]=col*l
    return im,zb
