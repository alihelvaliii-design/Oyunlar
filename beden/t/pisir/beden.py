# Bakes src/beden_veri.js: clothes, shoes, hands, skeleton from the CC0 data of MakeHuman. Everything a garment hides is not in the data. python3 -I t/pisir/beden.py [no pictures: hizli]
import sys,os,base64,json,zlib,io;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from mh import *;from sade import sade;from PIL import Image,ImageFilter
CM=lambda P:(P-PV)*10
Pm=P0+MAKRO['erkek'];KEY=['erkek','yasli','yasliE','kilo','zayif','kasli','afrika','asya'];ERK={'yasliE','kasli'}
# ================================================================ skeleton: 163 bones → 44
sk=json.load(open(D+'rigs/default.mhskel'));AGR=json.load(open(D+'rigs/default_weights.mhw'))['weights']
KEM=['kok','bel','sirt','gogus','boyun','kafa'];ANA={'kok':None,'bel':'kok','sirt':'bel','gogus':'sirt','boyun':'gogus','kafa':'boyun'}
for y in 'LR':
    for a,b in [('kop','gogus'),('ust','kop'),('on','ust'),('bil','on'),('el','bil')]+[(f'p{i}a','el') for i in range(1,6)]+[(f'p{i}b',f'p{i}a') for i in range(1,6)]+[('uyl','kok'),('bal','uyl'),('aya','bal'),('par','aya')]: KEM.append(a+y);ANA[a+y]=b+y if b not in('gogus','kok') else b
BA={'root':'kok','pelvis':'kok','spine05':'bel','spine04':'bel','spine03':'sirt','spine02':'sirt','breast':'sirt','spine01':'gogus','neck01':'boyun','neck02':'boyun','neck03':'boyun','clavicle':'kop','shoulder01':'kop','upperarm01':'ust','upperarm02':'ust','lowerarm01':'on','lowerarm02':'bil','wrist':'el','upperleg01':'uyl','upperleg02':'uyl','lowerleg01':'bal','lowerleg02':'bal','foot':'aya'}
def bizim(b):
    a,_,y=b.partition('.')
    if a.startswith('metacarpal'): r='el'
    elif a.startswith('finger'): r=f'p{a[6]}'+('a' if a[8]=='1' else 'b')
    elif a.startswith('toe'): r='par'
    elif a in BA: r=BA[a]
    else: return 'kafa'
    return r+y if r+y in ANA else r
NB=len(KEM);W=np.zeros((len(HAM),NB))
for b,L in AGR.items():
    j=KEM.index(bizim(b))
    for i,w in L: W[int(i),j]+=w
BAS={'kok':'root','bel':'spine05','sirt':'spine03','gogus':'spine01','boyun':'neck01','kafa':'head','kop':'clavicle','ust':'upperarm01','on':'lowerarm01','bil':'lowerarm02','el':'wrist','uyl':'upperleg01','bal':'lowerleg01','aya':'foot','par':'toe3-1'}
def uc(b,P,son='head'): return P[np.array(sk['joints'][sk['bones'][b][son]])].mean(0)
def eklemler(P):
    J=[]
    for k in KEM:
        y=k[-1] if k[-1] in 'LR' else '';a=k[:-1] if y else k;b=BAS.get(a) or f"finger{a[1]}-{1 if a[2]=='a' else 2}";J.append(uc(b+('.'+y if y else ''),P))
    # extra points: neck joint of the head mesh, finger ends (thumb .. small), sole, toe end
    J.append(eklem('neck',P))
    for y in 'LR':
        for i in range(1,6): J.append(uc(f'finger{i}-3.{y}',P,'tail'))
        J.append(uc(f'toe2-3.{y}',P,'tail'))
    return CM(np.array(J))
J0=eklemler(P0);JK={k:(eklemler(P0+MAKRO[k]) if k not in ERK else J0+eklemler(Pm+MAKRO[k])-eklemler(Pm))-J0 for k in KEY}
# ================================================================ pieces
def comps(n,F):
    p=np.arange(n)
    while 1:
        q=p.copy();np.minimum.at(q,F.ravel(),np.repeat(p[F].min(1),F.shape[1]));q=q[q]
        if (q==p).all(): return p
        p=q
SK={};
def suit(k):
    if k not in SK:
        g=giysi('clothes',k);F=g['F'];c=comps(len(g['R']),F);P=CM(g['otur'](P0));g['fy']=np.array([P[c==i][:,1].mean() for i in c]) [F[:,0]];g['c']=c[F[:,0]];g['ust']=np.array([P[c==i][:,1].max() for i in c])[F[:,0]];g['w']=np.stack([(W[g['R'],b]*g['W']).sum(1) for b in range(NB)],1);SK[k]=g
    return SK[k]
class Parca: pass
def dikler(P,F):
    n=np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,-1]]-P[F[:,1]]);N=np.zeros_like(P)
    for k in range(F.shape[1]): np.add.at(N,F[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-9)
def giy(ad,k,sec,bol,tile,tri1,tri0,uvs=None):
    "one garment out of a suit: sec(g) → faces, bol(g, faces) → region per face"
    g=suit(k);m=sec(g);q=Parca();q.ad=ad;q.kay=k;F=g['F'][m];v=np.unique(F);y=-np.ones(len(g['R']),int);y[v]=np.arange(len(v));q.F=y[F];q.w=g['w'][v];q.UV=g['UV'];q.FT=g['FT'][m];q.bol=bol(g,m);q.ot=lambda P:CM(g['otur'](P))[v];q.tile=tile;q.tri=(tri1,tri0);return q
ustte=lambda g:g['ust']>-20;altta=lambda g:g['ust']<-30;R1=lambda g,m:np.full(m.sum(),1);R3=lambda g,m:np.full(m.sum(),3)
def doku(k,s='diffuse',n=1024):
    p=f'{D}clothes/{k}/{k}_{s}.png'
    if not os.path.exists(p): return None
    im=Image.open(p);im=im.convert('RGBA').convert('RGB') if s!='ao' else im.convert('L');return np.asarray(im.resize((n,n),Image.LANCZOS)).astype(float)/255
def yuzrenk(g,m,k):
    d=doku(k);u=g['UV'][g['FT'][m]].mean(1);return d[np.clip(((1-u[:,1])*1024).astype(int),0,1023),np.clip((u[:,0]*1024).astype(int),0,1023)]
def adalar(FT,n): return comps(n,FT)[FT[:,0]]
def bolTakim(g,m):
    r=yuzrenk(g,m,'male_elegantsuit01');a=adalar(g['FT'][m],len(g['UV']));o=np.full(m.sum(),1);L=r.mean(1)
    for i in np.unique(a):
        if L[a==i].mean()>.33: o[a==i]=2
    c=CM(g['otur'](P0))[g['F'][m]].mean(1);uv=g['UV'][g['FT'][m]].mean(1)
    kr=(o==2)&(uv[:,1]>.8)&(uv[:,0]>.37)&(uv[:,0]<.5)&(L<.6);o[kr]=4;return o
def bolCeket(g,m):
    r=yuzrenk(g,m,'male_casualsuit05');a=adalar(g['FT'][m],len(g['UV']));o=np.full(m.sum(),1)
    for i in np.unique(a):
        q=r[a==i].mean(0)
        if q[0]-q[1]>.06: o[a==i]=2
    return o
# hem of loose tops a little lower and wider, so that no skin shows when a person sits; layers: tops stay outside of the trousers
PARCA=[
 giy('tisort','male_casualsuit06',ustte,R1,'tisort',3000,940),
 giy('kazak','male_casualsuit02',ustte,R1,'kazak',2408,900),
 giy('gomlek','male_casualsuit03',ustte,R1,'gomlek',2700,940),
 giy('bluz','female_elegantsuit01',ustte,R1,'bluz',2800,940),
 giy('ceket','male_casualsuit05',ustte,bolCeket,'ceket',3600,1150),
 giy('takim','male_elegantsuit01',lambda g:g['c']!=0,bolTakim,'takim',4200,1250),
 giy('jean','male_casualsuit06',altta,R3,'jean',1712,560),
 giy('jeanK','female_casualsuit01',altta,R3,'jean',1712,560),
 giy('kumas','male_elegantsuit01',lambda g:g['c']==0,R3,'takim',1800,560),
 giy('etek','female_elegantsuit01',altta,R3,'bluz',728,360),
]
def ayak(ad,k,t1,t0):
    def bol(g,m):
        u=g['UV'][g['FT'][m]].mean(1);P=CM(g['otur'](P0));c=P[g['F'][m]].mean(1);N=dikler(P,g['F'])[g['F'][m]].mean(1);y=P[:,1].min();return np.where((c[:,1]<y+2.2)|(N[:,1]<-.5)&(c[:,1]<y+4),6,5)
    return giy(ad,k,lambda g:np.array([ (g['c']==i).sum()!=126 for i in g['c']]),bol,ad,t1,t0)
PARCA+=[ayak('bot','shoes01',1500,300),ayak('spor','shoes02',1500,300),ayak('klasik','shoes03',1500,320)]
# ---- skin: only what clothes leave free: arms from the sleeve on, neck line, lower legs
bf=FV[GR==ADLAR.index('body')];bt=FT[GR==ADLAR.index('body')];C0=CM(P0);BN=dikler(C0,bf);jn=lambda a:J0[KEM.index(a)]
def tenP(ad,m,sira,t1,t0):
    q=Parca();q.ad=ad;F=bf[m];o=np.argsort(sira[m],kind='stable');F=F[o];v=np.unique(F);y=-np.ones(len(C0),int);y[v]=np.arange(len(v));q.F=y[F];q.w=W[v];q.UV=UV;q.FT=bt[m][o];q.bol=np.zeros(len(F),int);q.ot=lambda P:CM(P)[v];q.tile='ten';q.kay=None;q.tri=(t1,t0);q.sira=sira[m][o];return q
c=C0[bf].mean(1);koldur=W[bf][:,:,[KEM.index(a+y) for y in 'LR' for a in ['ust','on','bil','el']+[f'p{i}{s}' for i in range(1,6) for s in 'ab']]].sum(2).mean(1)
d=lambda y:((c-jn('ust'+y))@(jn('el'+y)-jn('ust'+y)))/((jn('el'+y)-jn('ust'+y))**2).sum();KS=np.where(c[:,0]>0,d('L'),d('R')) # 0 shoulder .. 1 wrist
PARCA.append(tenP('kol',(koldur>.9)&(KS>.2),-KS,3400,520))
PARCA.append(tenP('bacak',(c[:,1]<jn('balL')[1]+13),c[:,1],1500,360))
# neck line: the ring just under the edge of the head mesh, no lower than an open top button
on_=np.clip((c[:,2]+2)/9,0,1);sec=(C0[bf][:,:,1].min(1)>-10.2+on_*3.4)&(abs(C0[bf][:,:,0]).max(1)<15.5);PARCA.append(tenP('boyun',(c[:,1]>-14.5)&(c[:,1]<-4.5)&(abs(c[:,0])<8.5+0*c[:,0])&(c[:,2]>2)&(BN[bf].mean(1)[:,2]>.2)&~sec|sec&(c[:,1]<-5)&(abs(c[:,0])<9)&(c[:,2]>2),-c[:,1],400,120))
if __name__=='__main__' and 'bak' in sys.argv:
    for q in PARCA: print(q.ad,len(q.F),'quads',np.bincount(q.bol).tolist(),q.ot(P0).min(0).round(),q.ot(P0).max(0).round())
# ================================================================ layers: tops stay outside of trousers and skirts
ALT=[q for q in PARCA if q.ad in('jean','jeanK','kumas','etek')];UST=PARCA[:6]
def zarf(P):
    "how far trousers reach, by angle and height"
    G=np.zeros((72,40))
    for q in ALT:
        X=q.ot(P);X=np.concatenate([X,X[q.F].mean(1),(X[q.F]+X[np.roll(q.F,1,1)]).reshape(-1,3)/2]);r=np.hypot(X[:,0],X[:,2]-1);a=((np.arctan2(X[:,0],X[:,2]-1)/(2*np.pi)+.5)*72).astype(int)%72;h=np.round((X[:,1]+80)).astype(int);m=(h>=0)&(h<40);np.maximum.at(G,(a[m],h[m]),r[m])
    H=G
    for s in(1,-1): H=np.maximum(H,np.roll(G,s,0));H[:,1:-1]=np.maximum(H[:,1:-1],G[:,2:] if s>0 else G[:,:-2])
    return H
ZK={}
def disari(q,P,X):
    k=hash(P.tobytes());
    if k not in ZK: ZK[k]=zarf(P)
    G=ZK[k];el=q.w[:,[KEM.index(a+y) for y in 'LR' for a in('on','bil','el')]].sum(1)>.05;dx,dz=X[:,0],X[:,2]-1;r=np.hypot(dx,dz);a=((np.arctan2(dx,dz)/(2*np.pi)+.5)*72);h=np.clip(X[:,1]+80,0,38.99);i=np.floor(a-.5).astype(int);fa=a-.5-i;j=h.astype(int);fh=h-j
    g=lambda i,j:G[i%72,j];R=(g(i,j)*(1-fa)+g(i+1,j)*fa)*(1-fh)+(g(i,j+1)*(1-fa)+g(i+1,j+1)*fa)*fh;y=np.clip((-47-X[:,1])/2,0,1);it=np.maximum(0,(R+.65)-r)*y*(~el)*(R>0)*(X[:,1]<-47);X=X.copy();X[:,0]+=dx/r*it;X[:,2]+=dz/r*it;return X
for q in UST:
    q.o0=q.ot;q.ot=(lambda q:lambda P:disari(q,P,q.o0(P)))(q)
# ---- the apron of the staff: a cloth in front of everything, hangs from the belly down
def onlukP():
    q=Parca();q.ad='onluk';q.kay=None;q.tile=None;nx,ny=17,27;ys=np.linspace(-20,-93,ny)
    def en(y): return np.interp(y,[-93,-52,-46,-40,-20],[20.5,19.5,17.5,12.5,9.2]) # half width along the cloth
    T=[p for p in PARCA if p.ad in('gomlek','kazak','jean','jeanK','kumas','tisort')]
    def nok(P):
        kl=lambda p:p.w[:,[KEM.index(a+y) for y in 'LR' for a in('on','bil','el','ust')]].sum(1)<.35
        S=np.concatenate([p.ot(P)[kl(p)] for p in T]);s=(eklem('neck',P)-PV)[1]*10+(J0[KEM.index('kok')][1]*0);kv=CM(eklem('neck',P)[None])[0][1]-CM(eklem('neck',P0)[None])[0][1];O=np.zeros((ny,nx,3));on=0
        X=np.linspace(-30,30,61)
        for i,y in enumerate(ys):
            Y=y+kv*np.interp(y,[-93,-20],[.35,1]);m=abs(S[:,1]-Y)<3.2;Q=S[m];z=np.full(61,-99.)
            for k,x in enumerate(X):
                n=abs(Q[:,0]-x)<2.2
                if n.any(): z[k]=Q[n,2].max()
            ok=z>-90;z=np.interp(X,X[ok],z[ok]);w=np.abs(X)>16
            # cloth does not go into hollows: upper hull of the outline; below the belly it hangs
            h=[]
            for k in range(61):
                while len(h)>1 and (z[h[-1]]-z[h[-2]])*(X[k]-X[h[-1]])<=(z[k]-z[h[-1]])*(X[h[-1]]-X[h[-2]]): h.pop()
                h.append(k)
            z=np.interp(X,X[h],z[h])+.9
            if y<-52: on=np.maximum(on-.12,z);z=np.maximum(z,on-.03*abs(X)*0);z=on=np.maximum(z,on)
            else: on=z
            l=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(z)))];l-=np.interp(0,X,l);u=np.linspace(-1,1,nx)*en(y);O[i,:,0]=np.interp(u,l,X);O[i,:,2]=np.interp(u,l,z);O[i,:,1]=Y
        for _ in range(2): O[1:-1]=(O[:-2]+2*O[1:-1]+O[2:])/4+np.c_[0,0,.12]
        return O.reshape(-1,3)
    q.ot=nok;ix=np.arange(nx*ny).reshape(ny,nx);q.F=np.stack([ix[:-1,:-1],ix[1:,:-1],ix[1:,1:],ix[:-1,1:]],-1).reshape(-1,4);u=np.stack(np.meshgrid(np.arange(nx)/(nx-1),np.arange(ny)/(ny-1)),-1).reshape(-1,2);q.UV=u;q.FT=q.F.copy();q.bol=np.full(len(q.F),7);q.tri=(832,208)
    X=nok(P0);w=np.zeros((len(X),NB));B=np.concatenate([p.ot(P0) for p in T]);BW=np.concatenate([p.w for p in T]);kol=[KEM.index(a+y) for y in 'LR' for a in('kop','ust','on','bil','el')];BW=BW.copy();BW[:,kol]*=0;BW/=BW.sum(1)[:,None]+1e-9
    for i,x in enumerate(X):
        r2=((B-x)**2).sum(1);g=np.exp(-r2/40);w[i]=(BW*g[:,None]).sum(0)/(g.sum()+1e-12)
    q.w=w/(w.sum(1)[:,None]+1e-9);return q
q_=onlukP()
def aski(q):
    "neck loop and waist strings as narrow bands that lie on the clothes"
    T=[p for p in PARCA if p.ad in('gomlek','kazak','jean','jeanK','tisort','boyun')];no0=q.ot;n0=len(q.w);m=14
    def uz(P):
        S=[];N=[]
        for p in T:
            k=p.w[:,[KEM.index(a+y) for y in 'LR' for a in('on','bil','el')]].sum(1)<.1;X=p.ot(P);S.append(X[k]);N.append(dikler(X,p.F)[k])
        S=np.concatenate(S);N=np.concatenate(N);A=no0(P);ny,nx=27,17;A3=A.reshape(ny,nx,3);kv=CM(eklem('neck',P)[None])[0]-CM(eklem('neck',P0)[None])[0];O=[]
        def otur(p,ek=.75):
            d=((S-p)**2).sum(1);i=np.argsort(d)[:10];g=np.exp(-d[i]/(d[i[0]]+4));g/=g.sum();c=(S[i]*g[:,None]).sum(0);n=(N[i]*g[:,None]).sum(0);n/=np.linalg.norm(n)+1e-9;h=(S[i]-c)@n;return c+n*(max(0,h.max())*.6+ek),n
        def bant(K,en):
            K=np.array(K);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))];Q=np.stack([np.interp(np.linspace(0,l[-1],m),l,K[:,c]) for c in range(3)],1);R=[otur(p) for p in Q];C=np.array([r[0] for r in R]);C[0]=K[0]
            for _ in range(2): C[1:-1]=(C[:-2]+2*C[1:-1]+C[2:])/4
            for i in range(m):
                t=C[min(m-1,i+1)]-C[max(0,i-1)];b=np.cross(t,R[i][1]);b/=np.linalg.norm(b)+1e-9;O.extend([C[i]-b*en,C[i]+b*en])
        for y in(1,-1):
            a=A3[0,-1 if y>0 else 0]+[-1.2*y,-1.,.1];bant([a,kv+[y*8.2,-9.5,1.5],kv+[y*7,-6.5,-4],kv+[0,-7.,-8.5]],.9)
            i=int(np.argmin(abs(A3[:,0,1]-(-48.5+kv[1]*.7))));b=A3[i,-1 if y>0 else 0]+[-.8*y,0,.1];h=b[1];bant([b,[y*18,h,-1],[y*12,h-.5,-11],[0,h-1,-13]],1.)
        return np.concatenate([A,np.array(O)])
    q.ot=uz;F=[]
    for k in range(4):
        o=n0+k*m*2
        for i in range(m-1): F.append([o+2*i,o+2*i+1,o+2*i+3,o+2*i+2])
    F=np.array(F);X=uz(P0);fl=np.cross(X[F[:,2]]-X[F[:,0]],X[F[:,3]]-X[F[:,1]]);c=X[F].mean(1)-[0,0,-1.];c[:,1]=0;ters=(fl*c).sum(1)<0;F[ters]=F[ters][:,::-1];q.F=np.concatenate([q.F,F]);q.FT=q.F.copy();q.UV=np.concatenate([q.UV,np.tile([[.03,.5]],(4*m*2,1))]);q.UV[n0:,0]=.2;q.UV[n0:,1]=.33;q.bol=np.full(len(q.F),7);q.tri=(960,312)
    B_=np.concatenate([p.ot(P0) for p in T]);BW=np.concatenate([p.w for p in T]).copy();BW[:,[KEM.index(a+y) for y in 'LR' for a in('ust','on','bil','el')]]=0;ek=[]
    for x in X[n0:]: g=np.exp(-((B_-x)**2).sum(1)/6);w=(BW*g[:,None]).sum(0);ek.append(w/(w.sum()+1e-12))
    q.w=np.concatenate([q.w,ek]);return q
PARCA.append(aski(q_))
# ================================================================ reduce
for q in PARCA:
    X=q.ot(P0);Xm=q.ot(Pm);q.K={}
    for k in KEY: q.K[k]=(q.ot(P0+MAKRO[k])-X) if k not in ERK else (q.ot(Pm+MAKRO[k])-Xm)
    F,FT_=q.F,q.FT;T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]],1).reshape(-1,3);U=np.concatenate([FT_[:,[0,1,2]],FT_[:,[0,2,3]]],1).reshape(-1,3);bo=np.repeat(q.bol,2);ek2=lambda a,b:sum(np.minimum(q.w[:,KEM.index(a+y)],q.w[:,KEM.index(b+y)]) for y in 'LR');dg=1+18*np.minimum(1,3*(ek2('ust','on')+ek2('uyl','bal')))+6*np.minimum(1,3*ek2('kop','ust'));k,T1,U1=sade(X,T,U,q.UV,q.tri[0],bo,kk=30,deger=dg);b1=bo[k]
    k0,T0_,U0=sade(X,T1,U1,q.UV,q.tri[1],b1,kk=30,deger=dg);b0=b1[k0]
    s1=np.repeat(q.sira,2)[k] if hasattr(q,'sira') else (X[T1].mean(1)[:,1] if q in ALT else None)
    s0=s1[k0] if s1 is not None else None
    if s1 is None: # neighbours one after the other
        o=np.lexsort((T1.min(1),b1));o0=np.lexsort((T0_.min(1),b0))
    else: o=np.argsort(s1,kind='stable');o0=np.argsort(s0,kind='stable')
    q.T1,q.U1,q.b1,q.T0,q.U0,q.b0=T1[o],U1[o],b1[o],T0_[o0],U0[o0],b0[o0];q.X=X
    q.sirali=None if s1 is None else (s1[o],s0[o0])
    # smooth weights of skirts between the legs
    if q.ad in('etek','onluk'):
        L=[KEM.index('uylL'),KEM.index('uylR'),KEM.index('balL'),KEM.index('balR'),0];w=q.w
        if q.ad=='etek':
            t=w[:,L[0]]+w[:,L[1]]+w[:,L[2]]+w[:,L[3]];u=1/(1+np.exp(-X[:,0]/3.));w[:,L[2]]=w[:,L[3]]=0;w[:,L[0]]=t*u;w[:,L[1]]=t*(1-u)
        else:
            y=np.clip((-50-X[:,1])/18,0,1);u=1/(1+np.exp(-X[:,0]/5.));w*=(1-y)[:,None];w[:,L[0]]+=y*u*.92;w[:,L[1]]+=y*(1-u)*.92;w[:,0]+=y*.08
    print(q.ad,len(T),'→',len(T1),len(T0_),'places',len(np.unique(T1)))
# ================================================================ picture: Y = light and dark of the cloth (0.5 = as the colour), Cb Cr = normals
AW,AH=2048,1024;YOG=float(os.environ.get('YOG',3.42))
def tilekaynak(q): return q.kay if q.tile!='ten' else 'ten'
RECT=[];AD={}
for q in PARCA:
    if q.tile is None: continue
    key=(tilekaynak(q),q.tile)
    a=comps(len(q.UV),q.FT);T=q.FT;A3=lambda P,F:np.linalg.norm(np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,3]]-P[F[:,1]]),axis=1).sum()/2
    if q.ad=='jeanK': continue
    for i in np.unique(a[T[:,0]]):
        m=a[T[:,0]]==i;u=q.UV[T[m]];x0,y0=u.min((0,1));x1,y1=u.max((0,1));g1=u[:,2]-u[:,0];g2=u[:,3]-u[:,1];A2=np.abs(g1[:,0]*g2[:,1]-g1[:,1]*g2[:,0]).sum()/2;s=np.sqrt(A3(q.X,q.F[m])/max(A2,1e-9)) # cm per uv
        s*=YOG*{'ten':1.9,'bot':1.25,'spor':1.25,'klasik':1.25}.get(q.tile,1.)
        if q.tile=='ten' and q.ad!='kol': s*=.4
        if q.ad!='kol' and x1-x0>0 and (x1-x0)*s*(y1-y0)*s<60: s*=2
        RECT.append([q,i,x0,y0,x1,y1,s,0,0])
RECT.sort(key=lambda r:-(r[5]-r[3])*r[6]);x=y=h=0;PAY=3
for r in RECT:
    w_,h_=(r[4]-r[2])*r[6]+2*PAY,(r[5]-r[3])*r[6]+2*PAY
    if x+w_>AW: x=0;y+=h;h=0
    r[7],r[8]=x,y;x+=w_;h=max(h,h_)
print('picture height used',y+h,'of',AH,'islands',len(RECT))
def kon(q):
    "uv numbers → place in our picture 0..1 (v downwards)"
    if q.tile is None: return q.UV
    s=next(p for p in PARCA if p.ad=='jean') if q.ad=='jeanK' else q;a=comps(len(q.UV),q.FT);O=np.zeros_like(q.UV)
    for r in RECT:
        if r[0] is not s: continue
        if s is q: m=a==r[1]
        else:
            m=np.zeros(len(a),bool)
            for i in np.unique(a[q.FT[:,0]]):
                c=q.UV[a==i].mean(0)
                if r[2]<=c[0]<=r[4] and r[3]<=c[1]<=r[5]: m|=a==i
        O[m,0]=(r[7]+PAY+(q.UV[m,0]-r[2])*r[6])/AW;O[m,1]=(r[8]+PAY+(r[5]-q.UV[m,1])*r[6])/AH
    return O
def kutu(M,r):
    P=np.pad(M,r+1,mode='constant').cumsum(0).cumsum(1);n=2*r+1;Q=P[n:,n:]-P[:-n,n:]-P[n:,:-n]+P[:-n,:-n];return Q[:M.shape[0],:M.shape[1]]/n/n
def resim():
    from PIL import ImageDraw
    Yc=np.full((AH,AW),.5);Nx=np.zeros((AH,AW));Ny=np.zeros((AH,AW));src={}
    for r in RECT:
        q=r[0];k=q.kay
        if q.tile=='ten':
            if 'ten' not in src: d=np.asarray(Image.open(D+'skins/textures/young_lightskinned_female_diffuse.png').convert('RGB')).astype(float)/255;src['ten']=(d@[.35,.5,.15],None,None)
            L,ao,nm=src['ten']
        else:
            if k not in src: d=doku(k,'diffuse',2048);src[k]=(d@[.3,.59,.11],doku(k,'ao',2048),doku(k,'normal',2048))
            L,ao,nm=src[k]
        n=L.shape[0];x0,x1=r[2]*n,r[4]*n;y0,y1=(1-r[5])*n,(1-r[3])*n;w,h=max(1,round((r[4]-r[2])*r[6])),max(1,round((r[5]-r[3])*r[6]))
        def al(A,pay=PAY): 
            px=pay*(x1-x0)/w;py=pay*(y1-y0)/h;return np.asarray(Image.fromarray(A.astype(np.float32),'F').resize((w+2*pay,h+2*pay),Image.BOX if (x1-x0)/w>2 else Image.BILINEAR,box=(max(0,x0-px),max(0,y0-py),min(n,x1+px),min(n,y1+py))))
        mk=Image.new('L',(w+2*PAY,h+2*PAY));dr=ImageDraw.Draw(mk);a=comps(len(q.UV),q.FT)
        for t in q.FT[a[q.FT[:,0]]==r[1]]: dr.polygon([(PAY+(u[0]-r[2])*r[6],PAY+(r[5]-u[1])*r[6]) for u in q.UV[t]],fill=255)
        ic=np.asarray(mk.filter(ImageFilter.MinFilter(3)))>0 if min(w,h)>14 else np.asarray(mk)>0
        l=al(L);A=al(ao) if ao is not None else 1.;
        if ao is not None: # black in their shadow picture means 'hidden under another cloth': no shadow for us
            A=np.asarray(A).copy();koy=np.asarray(Image.fromarray(((A<.2)*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2)))/255.;A=A*(1-koy)+(np.median(A[ic&(A>.2)]) if (ic&(A>.2)).any() else 1)*koy;A=np.clip(A,.5,1)
        if q.ad in('tisort','kazak','gomlek','bluz','etek'): s=A
        elif q.ad=='kumas': s=np.maximum(l,np.median(l[ic])*.9)
        else: s=l*(A if q.ad in('jean',) else 1.)
        if q.ad=='ceket': # black there means 'under the lapel'
            md_=np.median(s[ic]) if ic.any() else 1.;kb=s<md_*.3;kb=np.asarray(Image.fromarray((kb*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)))>0;s=np.where(kb,md_*.92,s)
        s=np.broadcast_to(s,l.shape).copy();md=np.median(s[ic]) if ic.any() else 1;s=s/max(md,.02)
        if q.tile in('spor','klasik','bot'): s=1+(s-1)*.8
        s=np.clip(s,.15,1.75);
        def doldur(Z):
            if not ic.any() or ic.all(): return Z
            Z=np.where(ic,Z,0.);w_=ic.astype(float);O=Z.copy();dolu=ic.copy()
            for rr in(1,2,4,8,16):
                g=lambda M:np.asarray(Image.fromarray(M.astype(np.float32),'F').filter(ImageFilter.BoxBlur(rr)) if False else kutu(M,rr));a_,b_=g(Z),g(w_);y=(~dolu)&(b_>1e-4);O[y]=a_[y]/b_[y];dolu|=y
            O[~dolu]=Z[ic].mean();return O
        s=doldur(s)
        if False: s[~ic]=np.where(np.asarray(mk.filter(ImageFilter.MaxFilter(7)))[~ic]>0,s[~ic],1.)
        X,Y=int(round(r[7])),int(round(r[8]));hh,ww=min(s.shape[0],AH-Y),min(s.shape[1],AW-X);Yc[Y:Y+hh,X:X+ww]=(.5*s)[:hh,:ww]
        if nm is not None and q.ad not in('bot','klasik','spor'):
            gx,gy,gz=[al(nm[...,c])*2-1 for c in range(3)];ko=ic|True;g=1/np.maximum(gz,.35);kot=gz<.2;gx=np.where(kot,0,gx*g);gy=np.where(kot,0,gy*g);Nx[Y:Y+hh,X:X+ww]=doldur(gx)[:hh,:ww];Ny[Y:Y+hh,X:X+ww]=doldur(gy)[:hh,:ww]
    e=lambda A:np.clip(128+A*110,20,235).astype(np.uint8);im=Image.merge('YCbCr',[Image.fromarray(np.clip(Yc*255,8,247).astype(np.uint8)),Image.fromarray(e(Nx)),Image.fromarray(e(Ny))]).convert('RGB');return im
# ================================================================ skin tones of the hands for all head skins
def tonlar():
    t=open(os.path.dirname(os.path.abspath(__file__))+'/ten.py',encoding='utf8').read();i=t.index("S={");S=eval(t[i+2:t.index('}',i)+1]);O={};kq=next(q for q in PARCA if q.ad=='kol');bq=next(q for q in PARCA if q.ad=='boyun')
    for k,f in S.items():
        d=np.asarray(Image.open(D+'skins/textures/'+f+'.png').convert('RGB').resize((1024,1024),Image.BOX)).astype(float);u=kq.UV[kq.FT].mean(1)[::3];p=d[np.clip(((1-u[:,1])*1024).astype(int),0,1023),np.clip((u[:,0]*1024).astype(int),0,1023)];u=bq.UV[bq.FT].mean(1);p2=d[np.clip(((1-u[:,1])*1024).astype(int),0,1023),np.clip((u[:,0]*1024).astype(int),0,1023)]
        O[k]=['#%02x%02x%02x'%tuple(np.median(a,0).round().astype(int)) for a in(p,p2)]
    return O
# ================================================================ write: byte planes of differences, packed
B=io.BytesIO();SAY={}
def yz(ad,a): b=np.asarray(a).astype(np.uint8).tobytes();B.write(b);SAY[ad]=SAY.get(ad,0)+len(zlib.compress(b,9))
def zz(a): a=np.asarray(a).astype(int);return np.where(a>=0,2*a,-2*a-1)
def y16(ad,a): d=zz(np.diff(np.r_[0,a]));assert d.max()<65536;yz(ad,d&255);yz(ad,d>>8)
def ind(ad,a): # numbers that count up when a new one comes
    o=[];h=0
    for i in a: i=int(i);o.append(h-i);h=max(h,i+1)
    o=np.array(o);assert o.min()>=0;yz(ad,o&255);yz(ad,o>>8)
OLC=40;L_=[]
for q in PARCA:
    A=kon(q);mp={};cor=[];vp=[];vu=[];vb=[];pm={};pl=[]
    def ek(T,U,b):
        I=[]
        for t,u,r in zip(T,U,b):
            for i,j in zip(t,u):
                k=(int(i),int(j),int(r))
                if k not in mp: mp[k]=len(mp);vp.append(pm.setdefault(k[0],len(pm)));vu.append(A[k[1]]);vb.append(k[2])
                I.append(mp[k])
        return I
    I1=ek(q.T1,q.U1,q.b1);I0=ek(q.T0,q.U0,q.b0);pl=np.array(list(pm));X=q.X[pl];vu=np.array(vu);kk={}
    ind('vi',vp);y16('uv',np.round(vu[:,0]*4095));y16('uv',np.round(vu[:,1]*4095));yz('bol',np.diff(np.r_[0,vb])&255);ind('ind1',I1);y16('ind0',I0)
    for c in range(3): y16('yer',np.round(X[:,c]*OLC))
    for k in KEY:
        d=q.K[k][pl];m=max(abs(d).max(),1e-3);kk[k]=float('%.4g'%(m/127));r=np.round(d/m*127).astype(int)
        for c in range(3): yz('key',np.diff(np.r_[0,r[:,c]])&255)
    w=q.w[pl];o=np.argsort(-w,1)[:,:3];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1)[:,None];b=np.round(ww*255).astype(int)
    for i in range(3): yz('kemik',np.diff(np.r_[0,np.where(b[:,i]>0,o[:,i],o[:,0])])&255)
    yz('agir',np.diff(np.r_[0,b[:,1]])&255);yz('agir',np.diff(np.r_[0,b[:,2]])&255)
    e=dict(ad=q.ad,np=len(pl),nv=len(vp),n1=len(I1),n0=len(I0),k=[kk[k] for k in KEY])
    if q.sirali: # how many triangles up to a measure: legs and trousers by height, arms by the way from the shoulder
        lo,hi=q.sirali[0].min(),q.sirali[0].max();e['s']=[round(float(lo),3),round(float(hi),3)];e['p1']=[int(np.searchsorted(q.sirali[0],lo+(hi-lo)*t/16)) for t in range(17)];e['p0']=[int(np.searchsorted(q.sirali[1],lo+(hi-lo)*t/16)) for t in range(17)];e['p1'][-1]=len(I1)//3;e['p0'][-1]=len(I0)//3
    if q in UST: X0=q.X;kl=q.w[:,[KEM.index(a+y) for y in 'LR' for a in('on','bil','el','ust')]].sum(1);e['etekY']=round(float(np.percentile(X0[kl<.1][:,1],3)),1);e['kolS']=round(float(max((x-jn('ustL'))@(jn('elL')-jn('ustL'))/((jn('elL')-jn('ustL'))**2).sum() for x in X0[(X0[:,0]>0)&(kl>.5)])),3)
    L_.append(e)
ham=B.getvalue();z=zlib.compressobj(9,zlib.DEFLATED,-15,9);pk=z.compress(ham)+z.flush();b64=lambda b:base64.b64encode(b).decode()
print('raw KB',len(ham)//1024,'packed KB',len(pk)//1024,{k:v//1024 for k,v in SAY.items()})
im=resim();im.save(KOK+'o/kumas.png');bb=io.BytesIO();im.save(bb,'WEBP',quality=int(os.environ.get('KAL',62)),method=6);print('picture KB',len(bb.getvalue())//1024)
r2=lambda A:[[round(float(x),2) for x in v] for v in A]
veri=dict(olc=OLC,boy=len(ham),kemik=KEM,ana=[KEM.index(ANA[k]) if ANA[k] else -1 for k in KEM],J=r2(J0),JK={k:r2(JK[k]) for k in KEY},key=KEY,parca=L_,ton=tonlar(),Z=b64(pk),resim='data:image/webp;base64,'+b64(bb.getvalue()))
s='// Baked by t/pisir/beden.py from the CC0 data of MakeHuman. Do not edit\nconst BEDEN_VERI = '+json.dumps(veri,separators=(',',':'))+';\n';f_=KOK+'src/beden_veri.js';es=[l for l in open(f_,encoding='utf8') if l.startswith('const BEDEN_ONLUK')] if os.path.exists(f_) else [];open(f_,'w').write(s+''.join(es));print('file KB',len(s)//1024)
