# sections of head and body neck before/after the stretch: python3 -I t/boyun/kesit.py out.png ids
import sys,json,math
from PIL import Image,ImageDraw
D=json.load(open('o/dok.json'));F=D['F'];ada=D['ada'];S=24
def ss(a,b,x):
    t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
exec(open('t/boyun/alan.py').read()) if len(sys.argv)>3 else None
def sec(P,tris,ax,c):
    o=[];b=2 if ax==0 else 0
    for t in tris:
        pts=[]
        n=len(t)
        for k in range(n):
            a=t[k]*3;d=t[(k+1)%n]*3;u=P[a+ax]-c;v=P[d+ax]-c
            if u*v>0 or u==v: continue
            s=u/(u-v);pts.append((P[a+b]+(P[d+b]-P[a+b])*s,P[a+1]+(P[d+1]-P[a+1])*s))
        if len(pts)>=2:o.append((pts[0],pts[1]))
    return o
Q=[F[i:i+4] for i in range(0,len(F),4) if ada[i//4]<2]
BT=[[D['boyVi'][i] for i in D['boyI'][k:k+3]] for k in range(0,len(D['boyI']),3)]
ims=[]
for kid in sys.argv[2].split(','):
    K=D['kim'][kid];row=[]
    P=K['kk'];B=K['boyun']
    vs=[(P,B,(40,40,40),(230,120,40))]
    if len(sys.argv)>3: vs.append((uza(P,D['P0'],kid),uza(B,None,kid),(30,60,220),(20,160,60)))
    for ax,c in [(0,.01),(2,0.),(2,4.),(2,-3.)]:
        im=Image.new('RGB',(620,560),'white');d=ImageDraw.Draw(im);ox,oy=(250,190) if ax==0 else (310,190)
        for y in range(-14,8):
            d.line([(0,oy-y*S),(620,oy-y*S)],fill=(225,225,225) if y%5 else (180,180,180))
        for x in range(-12,13): d.line([(ox+x*S,0),(ox+x*S,560)],fill=(238,238,238) if x%5 else (200,200,200))
        for PP,BB,c1,c2 in vs:
            for a,b in sec(PP,Q,ax,c): d.line([(ox+a[0]*S,oy-a[1]*S),(ox+b[0]*S,oy-b[1]*S)],fill=c1,width=2)
            for a,b in sec(BB,BT,ax,c): d.line([(ox+a[0]*S,oy-a[1]*S),(ox+b[0]*S,oy-b[1]*S)],fill=c2,width=2)
        d.text((4,4),f"{kid} {K['id']} ax{ax} c{c}",fill='red');row.append(im)
    ims.append(row)
W=Image.new('RGB',(620*4,560*len(ims)))
for j,r in enumerate(ims):
    for i,m in enumerate(r): W.paste(m,(i*620,j*560))
W=W.resize((W.width*3//4,W.height*3//4),Image.LANCZOS);W.save(sys.argv[1]);print(W.size)
