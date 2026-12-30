# mean skin colour (linear) of the face picture (cheeks, brow) and of the hand picture for every skin
import re,base64,io,numpy as np
from PIL import Image
f=open('src/kdoku.js').read();h=open('src/tirnak_veri.js').read()
lin=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def al(s,pat):
    o={}
    for m in re.finditer(pat,s): o[m.group(1)]=np.asarray(Image.open(io.BytesIO(base64.b64decode(m.group(2)))).convert('RGB'))/255.
    return o
A=al(f,r'"?(\w+)"?:\s*[\'"]data:image/\w+;base64,([^\'"]+)');B=al(h,r'"?(\w+)"?:\s*[\'"]data:image/\w+;base64,([^\'"]+)')
print({k:v.shape for k,v in A.items()});print({k:v.shape for k,v in B.items()})
np.save('o/ton.npy',np.array([A,B],object),allow_pickle=True)
out={}
for k in A:
    a=A[k];H,W=a.shape[:2];s=W/370;P=[(165,185,193,212),(165,185,254,272),(108,122,215,250)]
    m=np.mean([np.median(lin(a[int(y0*s):int(y1*s),int(x0*s):int(x1*s)]).reshape(-1,3),0) for x0,x1,y0,y1 in P],0)
    b=B[k];q=512/370;h_=np.median(lin(b[int(80*q):int(190*q),int(110*q):int(240*q)]).reshape(-1,3),0)
    r=m/h_*np.array([1.01,.965,.95]);out[k]=[round(float(x),2) for x in r];print(k,m.round(3),h_.round(3),out[k], 'deck',(np.clip(m,0,1)**(1/2.2)*255).astype(int))
print(out)
