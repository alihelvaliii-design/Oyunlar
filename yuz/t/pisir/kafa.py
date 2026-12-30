# Bakes src/kafa_veri.js: control mesh of the head (to the shoulders), all shape keys, teeth, tongue. python3 -I t/pisir/kafa.py
import sys,os,base64,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from mh import *
b64=lambda a:base64.b64encode(a.tobytes()).decode()
C=(P0-PV)*10;bod=GR==ADLAR.index('body');c=C[FV]
ust=c[:,:,1]
sec=bod&(ust.min(1)>-10.2)&(abs(c[:,:,0]).max(1)<15.5)
# no arms, no chest: the cut is a slanted plane: lower at the back, higher at the front, so that nothing under the collar bones is in the data
on=np.clip((c[:,:,2].mean(1)+2)/9,0,1);sec&=ust.min(1)>-10.2+on*3.4-abs(c[:,:,0].mean(1))*.0
F=FV[sec];T=FT[sec];V=np.unique(F);yeni=-np.ones(len(C),int);yeni[V]=np.arange(len(V));F2=yeni[F]
# parts of the uv: what is skin outside, mouth inside, eye socket
uvn=np.unique(T);uy=-np.ones(len(UV),int);uy[uvn]=np.arange(len(uvn));T2=uy[T];U=UV[uvn]
par=np.arange(len(uvn))
def bul(i):
    while par[i]!=i: par[i]=par[par[i]];i=par[i]
    return i
for q in T2:
    a=bul(q[0])
    for k in q[1:]: par[bul(k)]=a
ada=np.array([bul(i) for i in range(len(uvn))]);kok,ada=np.unique(ada,return_inverse=True)
fada=ada[T2[:,0]]
print('verts',len(V),'quads',len(F2),'islands')
for i in range(len(kok)):
    m=fada==i;u=U[ada==i];p=C[V][np.unique(F2[m])];print(i,m.sum(),'uv',u.min(0).round(3),u.max(0).round(3),'cm',p.min(0).round(1),p.max(0).round(1))
np.savez(KOK+'o/kafa_ara.npz',F=F2,T=T2,U=U,ada=ada,fada=fada)
if len(sys.argv)>1: sys.exit()
# ---- atlas: where every island lies in our own skin picture (AW x AH px); source pictures are 2048
AW,AH=1104,1392
YER={4:(8,8,1.),1:(744,10,.6),3:(744,170,.85),0:(744,400,.7),2:(850,400,.7)}
A=np.zeros((len(U),2))
KUTU={}
for i,(x,y,s) in YER.items():
    u=U[ada==i];x0,x1,y1,y0=u[:,0].min()*2048,u[:,0].max()*2048,(1-u[:,1].min())*2048,(1-u[:,1].max())*2048
    A[ada==i]=np.c_[(x+(u[:,0]*2048-x0)*s)/AW,(y+((1-u[:,1])*2048-y0)*s)/AH];KUTU[i]=(x0,y0,x1,y1,x,y,s)
if __name__!='__main__': raise SystemExit
import pickle;pickle.dump(dict(AW=AW,AH=AH,KUTU=KUTU,T=T2,A=A,ada=ada,fada=fada),open(KOK+'o/atlas.pkl','wb'))
# ---- shape keys: ours ← theirs (+ and -)
def lr(a,b=None):
    f=lambda n:sum(hedef(n.replace('*',s)) for s in 'lr') if n else None
    return f(a),f(b) if b else None
def ik(a,b=None): return hedef(a),hedef(b) if b else None
K={}
for n,a in MAKRO.items(): K[n]=(a,None)
h='head/head-'
for n,a,b in [('kafaEn','scale-horiz-incr','scale-horiz-decr'),('kafaBoy','scale-vert-incr','scale-vert-decr'),('kafaDer','scale-depth-incr','scale-depth-decr'),('kafaYag','fat-incr','fat-decr'),('kafaArka','back-scale-depth-incr','back-scale-depth-decr')]: K[n]=ik(h+a,h+b)
for n,a in [('kafa_oval','oval'),('kafa_yuvar','round'),('kafa_kare','square'),('kafa_uzun','rectangular'),('kafa_ucgen','triangular'),('kafa_ters','invertedtriangular'),('kafa_elmas','diamond')]: K[n]=ik(h+a)
h='forehead/forehead-'
for n,a,b in [('alinBoy','scale-vert-incr','scale-vert-decr'),('alinCik','trans-forward','trans-backward'),('sakakEn','temple-incr','temple-decr'),('alinYuv','nubian-incr','nubian-decr')]: K[n]=ik(h+a,h+b)
h='eyebrows/eyebrows-'
for n,a,b in [('kasYer','trans-up','trans-down'),('kasAci','angle-up','angle-down'),('kasCik','trans-forward','trans-backward')]: K[n]=ik(h+a,h+b)
h='eyes/*-eye-'
for n,a,b in [('gozBoy','scale-incr','scale-decr'),('gozAra','trans-out','trans-in'),('gozYer','trans-up','trans-down'),('gozH1','height1-incr','height1-decr'),('gozH2','height2-incr','height2-decr'),('gozH3','height3-incr','height3-decr'),('gozIc','corner1-up','corner1-down'),('gozDis','corner2-up','corner2-down'),('gozKat','eyefold-up','eyefold-down'),('gozKatAci','eyefold-angle-up','eyefold-angle-down'),('gozKatYuv','eyefold-convex','eyefold-concave'),('gozItic','push1-out','push1-in'),('gozItid','push2-out','push2-in'),('gozTorba','bag-incr','bag-decr'),('gozTorbaC','bag-out','bag-in'),('cekik','epicanthus-in','epicanthus-out')]: K[n]=lr(h+a,h+b)
h='nose/nose-'
for n,a,b in [('burunEn1','width1-incr','width1-decr'),('burunEn2','width2-incr','width2-decr'),('burunEn3','width3-incr','width3-decr'),('burunBoy','scale-vert-incr','scale-vert-decr'),('burunH','scale-horiz-incr','scale-horiz-decr'),('burunDer','scale-depth-incr','scale-depth-decr'),('burunUc','point-up','point-down'),('burunUcEn','point-width-incr','point-width-decr'),('burunKemer','hump-incr','hump-decr'),('burunEgri','curve-convex','curve-concave'),('burunKok','greek-incr','greek-decr'),('burunKanat','flaring-incr','flaring-decr'),('burunDelik','nostrils-width-incr','nostrils-width-decr'),('burunYer','trans-up','trans-down'),('burunHac','volume-incr','volume-decr'),('burunAlt','base-up','base-down')]: K[n]=ik(h+a,h+b)
h='cheek/*-cheek-'
for n,a,b in [('yanakHac','volume-incr','volume-decr'),('yanakKem','bones-incr','bones-decr'),('yanakIc','inner-incr','inner-decr'),('yanakYer','trans-up','trans-down')]: K[n]=lr(h+a,h+b)
h='mouth/mouth-'
for n,a,b in [('agizEn','scale-horiz-incr','scale-horiz-decr'),('agizBoy','scale-vert-incr','scale-vert-decr'),('agizYer','trans-up','trans-down'),('agizCik','trans-forward','trans-backward'),('ustDudak','upperlip-volume-incr','upperlip-volume-decr'),('altDudak','lowerlip-volume-incr','lowerlip-volume-decr'),('ustDudakH','upperlip-height-incr','upperlip-height-decr'),('altDudakH','lowerlip-height-incr','lowerlip-height-decr'),('ustEn','upperlip-width-incr','upperlip-width-decr'),('altEn','lowerlip-width-incr','lowerlip-width-decr'),('agizKose','angles-up','angles-down'),('askYayi','cupidsbow-incr','cupidsbow-decr'),('gamze','dimples-in','dimples-out'),('gulCizgi','laugh-lines-in','laugh-lines-out'),('ustOrta','upperlip-middle-up','upperlip-middle-down'),('altOrta','lowerlip-middle-up','lowerlip-middle-down'),('filtrum','philtrum-volume-incr','philtrum-volume-decr')]: K[n]=ik(h+a,h+b)
h='chin/chin-'
for n,a,b in [('ceneEn','width-incr','width-decr'),('ceneBoy','height-incr','height-decr'),('ceneCik','prominent-incr','prominent-decr'),('cenePrg','prognathism-incr','prognathism-decr'),('ceneKem','bones-incr','bones-decr'),('ceneYarik','cleft-incr','cleft-decr'),('ceneDus','jaw-drop-incr','jaw-drop-decr')]: K[n]=ik(h+a,h+b)
K['ceneUcgen']=ik(h+'triangle')
h='ears/*-ear-'
for n,a,b in [('kulakBoy','scale-incr','scale-decr'),('kulakAcik','wing-incr','wing-decr'),('kulakMem','lobe-incr','lobe-decr')]: K[n]=lr(h+a,h+b)
h='neck/neck-'
for n,a,b in [('boyunEn','scale-horiz-incr','scale-horiz-decr'),('boyunDer','scale-depth-incr','scale-depth-decr'),('boyunBoy','scale-vert-incr','scale-vert-decr'),('gidi','double-incr','double-decr')]: K[n]=ik(h+a,h+b)
for n,a in [('asimKas','asym-brown-1'),('asimAgiz','asym-mouth-1'),('asimCene','asym-jaw-1'),('asimBurun','asym-nose-1'),('asimGoz','asym-eye-1')]: K[n]=ik('asym/'+a+'-l','asym/'+a+'-r')
h='expression/units/caucasian/'
for y,l in (('L','left'),('R','right')):
    for n,a in [('kapali',f'eye-{l}-closure'),('kisik',f'eye-{l}-slit'),('acik',f'eye-{l}-opened-up'),('kasAsa',f'eyebrows-{l}-down'),('kasYuk',f'eyebrows-{l}-up'),('kasIc',f'eyebrows-{l}-inner-up'),('kasDis',f'eyebrows-{l}-extern-up'),('burun',f'nose-{l}-elevation')]: K['x_'+n+y]=ik(h+a)
for n,a in [('gul','mouth-corner-puller'),('gerik','mouth-retraction'),('uzgun','mouth-depression'),('ac','mouth-open'),('arala','mouth-parling'),('buz','mouth-pursing'),('ileri','mouth-protusion'),('yukari','mouth-elevation'),('sik','mouth-compression'),('gulUst','mouth-upward-retraction'),('disUst','mouth-part-later')]: K['x_'+n]=ik(h+a)
# ---- anchors that the parts inside follow: upper teeth front/back, lower teeth front/back, tongue tip/root, eye balls
def capa(ad,on):
    i=np.unique(grup(ad));z=C[i][:,2];return i[z>=np.quantile(z,.7)] if on is True else i[z<=np.quantile(z,.3)] if on is False else i
CAP=[capa('helper-upper-teeth',True),capa('helper-upper-teeth',False),capa('helper-lower-teeth',True),capa('helper-lower-teeth',False),capa('helper-tongue',True),capa('helper-tongue',False),capa('helper-l-eye',None),capa('helper-r-eye',None),capa('helper-l-eye',True),capa('joint-neck',None),capa('joint-head',None)]
def noktalar(X): return np.array([X[i].mean(0) for i in CAP])
eb=C[np.unique(grup('helper-l-eye'))];GR_=(eb.max(0)-eb.min(0))/2;print('eye r',GR_)
OLC=400. # int16 per cm
KY={}
for n,(a,b) in K.items():
    for s,d in(('+',a),('-',b)):
        if d is None: continue
        D_=np.r_[d[V],noktalar(d)]*10;buy=abs(D_).max(1);i=np.where(buy>.004)[0]
        if not len(i): print('empty',n,s);continue
        m=abs(D_[i]).max();ge=n in MAKRO;t=np.int16 if ge else np.int8;o=m/(32000 if ge else 127);KY[n+(s if b is not None else '')]=[int(ge),float('%.6g'%o),len(i),b64(i.astype(np.uint16)),b64(np.round(D_[i]/o).astype(t))]
# ---- teeth and tongue, reduced: quads whose centre is never seen (back sides) stay out
def ic(klas,ad,az=None):
    t=giysi(klas,ad);X=(t['otur'](P0)-PV)*10;f=t['F'];cc=X[f].mean(1);nr=np.cross(X[f[:,2]]-X[f[:,0]],X[f[:,3]]-X[f[:,1]]);nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
    if az: f=f[az(cc,nr)]
    v=np.unique(f);y=np.zeros(len(X),int);y[v]=np.arange(len(v));return X[v],y[f]
dx,df=ic('teeth','teeth_base',lambda c,n:(n[:,2]>-.15)&(c[:,2]>5.4)&(c[:,1]>.1)&(c[:,1]<3.25)); orta=(noktalar(C)[0,1]+noktalar(C)[2,1])/2
lx,lf=ic('tongue','tongue01');print('teeth',len(dx),len(df),'tongue',len(lx),len(lf),'ust/alt',noktalar(C)[:4].round(2).tolist())
cd=dx[df].mean(1);par=np.arange(len(dx))
for q in df:
    a=bul(q[0])
    for k in q[1:]: par[bul(k)]=a
gr=np.array([bul(i) for i in range(len(dx))]);alt=np.zeros(len(dx),np.uint8)
et=np.zeros(len(dx),np.uint8) # gums are one big part for both jaws: alt = 0..255 goes with the lower jaw, et = 1 gum
for g in np.unique(gr):
    m=gr==g;p=dx[m]
    if m.sum()>200: et[m]=1;alt[m]=np.uint8(255*np.clip((orta+.25-p[:,1])/.5,0,1))
    else: alt[m]=255*(p[:,1].mean()<orta)
veri=dict(olc=OLC,n=len(V),nf=len(F2),P=b64(np.round(np.r_[C[V],noktalar(C)]*OLC).astype(np.int16)),F=b64(F2.astype(np.uint16)),T=b64(T2.astype(np.uint16)),nt=len(A),A=b64(np.round(A*65535).astype(np.uint16)),ada=b64(np.array([{4:0,1:1,3:2,0:3,2:3}[i] for i in fada],np.uint8)),gozR=float(GR_.mean()),dis=dict(n=len(dx),P=b64(np.round(dx*OLC).astype(np.int16)),F=b64(df.astype(np.uint16)),alt=b64(alt),et=b64(et)),dil=dict(n=len(lx),P=b64(np.round(lx*OLC).astype(np.int16)),F=b64(lf.astype(np.uint16))),K=KY)
s='// Baked by t/pisir/kafa.py from the CC0 data of MakeHuman. Do not edit\nconst KAFA_VERI = '+json.dumps(veri,separators=(',',':'))+';\n';open(KOK+'src/kafa_veri.js','w').write(s);print('keys',len(KY),'KB',len(s)//1024)
