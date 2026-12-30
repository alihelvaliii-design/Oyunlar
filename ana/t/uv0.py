import numpy as np
from PIL import Image,ImageDraw
D='/tmp/claude-0/s/258112302976/scratchpad/kuafor/raw/deb/usr/share/makehuman/data/'
b=np.load(D+'3dobjs/base.npz');P=b['coord'];F=b['fvert'];T=b['fuvs'];uv=b['texco'];g=b['group']
s=b['fgstr'].tobytes().decode(); i=list(b['fgidx']); names=[s[a:c] for a,c in zip(i,i[1:]+[len(s)])]
def J(n):
    k=names.index(n); return P[np.unique(F[g==k])].mean(0)
for n in names:
    if n.startswith('joint') and any(q in n for q in ('head','neck','eye','jaw','mouth','spine-1','spine-2','clavicle','shoulder','tongue','ground')): print(n,J(n).round(3))
body=g==names.index('body'); 
FP=P[F]; h=body&(FP[:,:,1].min(1)>5.0)&(abs(FP[:,:,0]).max(1)<1.6); print('quads',h.sum(), P[np.unique(F[h])].min(0),P[np.unique(F[h])].max(0))
# connected parts of uv in head region
U=uv[T[h]]; c=FP[h].mean(1)
print('uv box',U.reshape(-1,2).min(0),U.reshape(-1,2).max(0))
im=Image.new('RGB',(1024,1024),'white');d=ImageDraw.Draw(im)
for q,cc in zip(U,c):
    d.polygon([(x*1024,(1-y)*1024) for x,y in q],outline=(200,0,0) if cc[2]>.6 else (0,0,200))
im.save('../o/uv0.png')
tri=(F[h][:,2]==F[h][:,3]).sum(); print('tri',tri, (F[h][:,0]==F[h][:,3]).sum())
