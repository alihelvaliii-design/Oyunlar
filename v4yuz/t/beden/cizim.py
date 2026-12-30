# quick look at the baked cape without a browser: python3 -I t/beden/cizim.py → o/cizim.png
import numpy as np, os
from PIL import Image
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../o/');NA,NR=160,72;S=[]
for L in 'KE':
    X=np.fromfile(O+'cape%s.bin'%L,'<f4').reshape(NR,NA,3);u=6;X=np.concatenate([X,X[:,:1]],1)
    i=np.linspace(0,NR-1,(NR-1)*u+1);j=np.linspace(0,NA,NA*u+1);i0=np.minimum(i.astype(int),NR-2);j0=np.minimum(j.astype(int),NA-1);fi=(i-i0)[:,None,None];fj=(j-j0)[None,:,None]
    P=(X[i0][:,j0]*(1-fi)+X[i0+1][:,j0]*fi)*(1-fj)+(X[i0][:,j0+1]*(1-fi)+X[i0+1][:,j0+1]*fi)*fj
    N=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1));N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
    for a in(0,.6,1.5,-.6):
        c,s=np.cos(a),np.sin(a);R=lambda V:np.stack([V[...,0]*c-V[...,2]*s,V[...,1],V[...,0]*s+V[...,2]*c],-1);p=R(P).reshape(-1,3);n=R(N).reshape(-1,3);W,H=300,360;x=((p[:,0]+60)*2.5).astype(int);y=((125-p[:,1])*2.9).astype(int);ok=(x>=0)&(x<W)&(y>=0)&(y<H);o=np.argsort(p[ok,2]);im=np.full((H,W),30.);l=np.array([-.5,.55,.67]);sh=n[ok]@l;sh=np.where(n[ok][:,2]>0,sh,-sh) if n[:,2].mean()>0 else -np.where(n[ok][:,2]<0,sh,-sh);im[y[ok][o],x[ok][o]]=(60+185*np.clip(sh,0,1))[o];S.append(im)
Image.fromarray(np.concatenate([np.concatenate(S[:4],1),np.concatenate(S[4:],1)]).astype(np.uint8)).save(O+'cizim.png')
