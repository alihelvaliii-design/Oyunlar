P00=D['P0']
def yak(x,y,z,n=None):
    b=0;e=1e9
    for i in range(0,len(P00),3):
        d=(P00[i]-x)**2+(P00[i+1]-y)**2+(P00[i+2]-z)**2
        if d<e:e=d;b=i
    return b
PT=[yak(0,-2.3,5.4),yak(0,-7.6,3.2),yak(0,1.4,-3.6),yak(0,-6.,-5.2)]
print([[P00[i+c] for c in range(3)] for i in PT])
AY={}
def ayar(kid):
    if kid in AY:return AY[kid]
    K=D['kim'][kid]['kk'];g=[(K[i+2],K[i+1]) for i in PT];er=0
    for l in D['liste']:
        if str(l[0])==kid: er=1 if l[2]=='e' else 0
    o=dict(j=(g[0],g[2]),b=(g[1],g[3]),d=1.5 if er else 2.2,er=er);AY[kid]=o
    print(kid,D['kim'][kid]['id'],[tuple(round(v,1) for v in q) for q in g]);return o
def cizgi(p,z):
    (z0,y0),(z1,y1)=p;return y0+(y1-y0)*(z-z0)/(z1-z0)
def uza(P,_,kid):
    a=ayar(kid);o=list(P)
    for i in range(0,len(P),3):
        x,y,z=P[i:i+3];yj=cizgi(a['j'],z)-.25;yb=cizgi(a['b'],z);t=max(0,min(1,(yj-y)/max(1.5,yj-yb)))
        if abs(x)>20: t=1 if y<0 else 0
        w=.45*t+.55*t*t*(3-2*t);o[i+1]=y-a['d']*w
    return o
