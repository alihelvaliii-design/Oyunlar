# Bakes the hand for the nail bench: src/tirnak_veri.js = control mesh (posed flat on a table, palm down, fingers to +z, cm), shape keys, weights, skin pictures (small colour + big detail)
# CC0 MakeHuman base mesh and skins through mh.py. Argument "bak": only a look at the pose (o/el_*.png)
import os,sys,base64,io,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mh import *;from PIL import Image,ImageDraw,ImageFilter
rng=np.random.default_rng(5)
SK=json.load(open(D+'rigs/default.mhskel'));B=SK['bones'];WG=json.load(open(D+'rigs/default_weights.mhw'))['weights']
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def JJ(P,b,e): return P[SK['joints'][B[b][e]]].mean(0)*10
F=grup('body');FTB=FT[GR==ADLAR.index('body')]
wr=JJ(P0,'wrist.L','head');el=JJ(P0,'lowerarm01.L','head');mc=JJ(P0,'finger3-1.L','head')
ax=nz(mc-wr);cen=P0[F].mean(1)*10;t=(cen-wr)@nz(wr-el);yk=np.linalg.norm(np.cross(cen-wr,nz(wr-el)),axis=1)
sec=(cen[:,0]>20)&(t>-11)&(yk<(9 if False else 15))&(np.linalg.norm(cen-wr,axis=1)<22)&((t>-3)|(yk<7));F=F[sec];FTB=FTB[sec]
VI=np.unique(F);yeni=-np.ones(len(HAM),int);yeni[VI]=np.arange(len(VI));F1=yeni[F];n=len(VI);TI=np.unique(FTB);ty=-np.ones(len(UV),int);ty[TI]=np.arange(len(TI));T1=ty[FTB];UV1=UV[TI]
kem=[f'finger{f}-{k}.L' for f in range(1,6) for k in(1,2,3)]
W=np.zeros((n,16)) # 0 hand, 1.. phalanges
for b,L in WG.items():
    if not b.endswith('.L'): continue
    k=kem.index(b)+1 if b in kem else 0
    for v,w in L:
        if yeni[int(v)]>=0: W[yeni[int(v)],k]+=w
W/=W.sum(1,keepdims=True)+1e-9
KN={tuple(sorted((int(q[k]),int(q[(k+1)%4])))) for q in F1 for k in range(4)};KN=np.array(sorted(KN))
def yay(A,it,w=.5):
    for _ in range(it):
        S=np.zeros_like(A);c=np.zeros(len(A));np.add.at(S,KN[:,0],A[KN[:,1]]);np.add.at(S,KN[:,1],A[KN[:,0]]);np.add.at(c,KN[:,0],1);np.add.at(c,KN[:,1],1);A=A*(1-w)+w*S/np.maximum(c,1)[:,None]
    return A
_w=yay(W,5);_k=np.clip((_w[:,1]+_w[:,0]*(yay((W[:,1:4].sum(1,keepdims=True)>.05).astype(float),3)[:,0]>.02))*1.,0,1)[:,None];W=W*(1-_k)+_w*_k;W/=W.sum(1,keepdims=True) # softer base of the thumb
# ---- pose: splay (deg, + = little finger side), pitch of the three phalanges (deg, down), roll
POZ={1:(-44,(24,-7,-6),52),2:(-11,(-1,13,9),13),3:(-1.5,(0,14,10),0),4:(8,(0,14,10),-4),5:(20,(1,13,9),-9)}
def rod(k,a,v): k=nz(k);return v*np.cos(a)+np.cross(k,v)*np.sin(a)+k*(v@k)*(1-np.cos(a))
YS={}
def tirnakYon(X,J,f):
    "where the nail looks: the flattest big patch round the end of the last phalanx"
    a=J(f,3);b=J(f,3,'tail');e=nz(b-a);L=np.linalg.norm(b-a);c=X[F1];m=c.mean(1);z=(m-a)@e/L;r=np.linalg.norm((m-a)-((m-a)@e)[:,None]*e,axis=1);s=(z>.55)&(z<.92)&(r<1.2);s=YS.setdefault(('s',f),s);v=np.cross(c[s][:,2]-c[s][:,0],c[s][:,3]-c[s][:,1]);w=np.linalg.norm(v,axis=1);N=v/w[:,None];k=(N@N.T>.97)@w;q=YS.setdefault(('n',f),N@N[k.argmax()]>.97);return nz((N*w[:,None])[q].sum(0)) # the same quads for every shape
def pozla(P):
    "whole body in dm → hand on the table in cm; origin on the table level under the middle knuckle"
    J=lambda f,k,e='head':JJ(P,f'finger{f}-{k}.L',e);w=JJ(P,'wrist.L','head');a=nz(J(3,1)-w);l=J(2,1)-J(5,1);l=nz(l-a*(l@a));u=np.cross(l,a);R0=np.stack([-l,u,a]);assert np.linalg.det(R0)>.99,np.linalg.det(R0)
    X=P[VI]*10;ha=np.radians(6);RX=np.array([[1,0,0],[0,np.cos(ha),-np.sin(ha)],[0,np.sin(ha),np.cos(ha)]]).T;R0=RX@R0;out=W[:,:1]*((X-J(3,1))@R0.T);jt={}
    for f in range(1,6):
        s,pt,ro=POZ[f];q=(J(f,1)-J(3,1))@R0.T;top=0;s=np.radians(s)
        # bend plane of the finger at rest gives its own "up"
        e=nz(J(f,3,'tail')-J(f,3));y=tirnakYon(X,J,f)
        sd=np.cross(y,e)
        for k in(1,2,3):
            top+=pt[k-1];ph=np.radians(top);d=np.array([np.sin(s)*np.cos(ph),-np.sin(ph),np.cos(s)*np.cos(ph)]);up=np.array([np.sin(s)*np.sin(ph),np.cos(ph),np.cos(s)*np.sin(ph)]);up=rod(d,np.radians(ro),up)
            e=nz(J(f,k,'tail')-J(f,k));y=np.cross(e,sd);y=nz(y);sx=np.cross(y,e);M0=np.stack([sx,y,e]);M1=np.stack([np.cross(up,d),up,d]);R=M1.T@M0
            if os.environ.get('DIN'): r=R@R0.T;e0=R0@e;print(f,k,'rest splay %.0f pitch %.0f'%(np.degrees(np.arctan2(e0[0],e0[2])),np.degrees(-np.arcsin(e0[1]))),'up',(R0@y).round(2),'turn %.0f'%np.degrees(np.arccos((np.trace(r)-1)/2)))
            jt[f,k]=(q.copy(),d,up);out+=W[:,(f-1)*3+k:(f-1)*3+k+1]*((X-J(f,k))@R.T+q);q=q+R@(J(f,k,'tail')-J(f,k))
        jt[f,4]=(q.copy(),d,up)
    w0=(w-J(3,1))@R0.T;k=np.clip((w0[2]+2.5-out[:,2])/6,0,1);k=np.radians(10)*k*k*(3-2*k);d=out-w0;out=w0+np.stack([d[:,0],d[:,1]*np.cos(k)-d[:,2]*np.sin(k),d[:,2]*np.cos(k)+d[:,1]*np.sin(k)],1);jt['bilek']=(w0,None,None);return out,jt
X0,JT=pozla(P0);yer=np.quantile(X0[:,1],.002)
SKL={}
for ad,dl in {**MAKRO,**{k:hedef(f'armslegs/l-hand-{v}') for k,v in {'uzunE':'fingers-length-incr','kisaE':'fingers-length-decr','kalinE':'fingers-diameter-incr','inceE':'fingers-diameter-decr'}.items()}}.items():
    x,_=pozla(P0+dl);d=x-X0;k=np.clip((X0[:,2]+13)/4,0,1)[:,None];d[:,2]*=.25+.75*k[:,0];SKL[ad]=d
# ---- nail frames: cuticle middle, end of the bed, left and right edge → nearest control corner + difference
TN={1:(0,.6,1.42,2.42),2:(.07,.52,1.03,2.28),3:(-.02,.54,1.04,2.2),4:(-.02,.51,1.08,2.28),5:(0,.41,1.03,1.68)};TIR=[]
for f in range(1,6):
    a,e,_=JT[f,3];y=tirnakYon(X0,lambda f,k,e='head':JT[f,k+(e=='tail')][0],f);x=nz(np.cross(y,e));y=np.cross(e,x);L=(X0-a)@np.stack([x,y,e],1);cx,hw,z0,z1=TN[f];q=[]
    for px,pz in((cx,z0),(cx,z1),(cx-hw,(z0+z1)/2),(cx+hw,(z0+z1)/2)):
        d=np.hypot(L[:,0]-px,L[:,2]-pz)+(L[:,1]<-.35)*9;k=np.argsort(d)[:4];w=1/(d[k]+.02);h=(L[k,1]*w).sum()/w.sum();j=int(k[0]);p=a+px*x+h*y+pz*e;q.append([j]+(p-X0[j]).round(4).tolist())
    TIR.append(q)
if __name__=='__main__' and 'bak' in sys.argv:
    im=Image.new('RGB',(1500,900),'white');d=ImageDraw.Draw(im)
    for k,(a,b,dep) in enumerate([(np.array([1,0,0]),np.array([0,0,1]),np.array([0,1,0])),(np.array([0,0,1]),np.array([0,-1,0]),np.array([-1,0,0]))]):
        for q in np.argsort(X0[F1].mean(1)@dep):
            p=X0[F1[q]];N=nz(np.cross(p[2]-p[0],p[3]-p[1]))
            if N@dep<0: continue
            g=int(80+160*(N@dep));d.polygon([(420+k*700+(v@a)*44,430+(v@b)*44) for v in p],fill=(g,g,g),outline=(180,60,60))
    im.save(KOK+'o/el_poz.png');im=Image.new('RGB',(1750,560),'white');d=ImageDraw.Draw(im)
    for f in range(1,6):
        a=JT[f,3][0];e=JT[f,3][1];q=tirnakYon(X0,lambda f,k,e='head':JT[f,k+(e=='tail')][0],f);x=nz(np.cross(q,e));y=np.cross(e,x);Q=lambda v:(175+350*(f-1)+(v@x)*150,20+(v@e)*180);c=X0[F1]-a
        for g in np.argsort(c.mean(1)@y):
            p=c[g];N=nz(np.cross(p[2]-p[0],p[3]-p[1]));m=p.mean(0)
            if N@y<.1 or m@e<-.3 or np.linalg.norm(m)>3.2: continue
            h=int(80+160*(N@y));d.polygon([Q(v) for v in p],fill=(h,h,h),outline=(180,60,60))
        for g in np.arange(0,3,.5): d.line([(20+350*(f-1),20+g*180),(330+350*(f-1),20+g*180)],fill=(0,0,255));d.line([(175+350*(f-1)+(g-1.5)*150,0),(175+350*(f-1)+(g-1.5)*150,540)],fill=(0,160,255) if g!=1.5 else (0,120,0))
    im.save(KOK+'o/el_tir.png');print(n,len(F1),X0.min(0),X0.max(0),{k:v[0].round(1).tolist() for k,v in JT.items()});sys.exit()

# ---- chart of the upper side: as-rigid-as-possible unrolling of the posed hand, start = the picture map of MakeHuman
UPB=np.zeros((16,3));UPB[0]=[0,1,0]
for (f,k),v in JT.items() if 0 else [(k,v) for k,v in JT.items() if k!='bilek' and k[1]<4]: UPB[(f-1)*3+k]=v[2]
c=X0[F1];FN=nz(np.cross(c[:,2]-c[:,0],c[:,3]-c[:,1]));up=nz(W[F1].mean(1)@UPB);ust=(FN*up).sum(1)>-.62
def komsu(sec):
    E={}
    for i in np.where(sec)[0]:
        for k in range(4): E.setdefault(tuple(sorted((int(F1[i,k]),int(F1[i,(k+1)%4])))),[]).append(int(i))
    return E
def parca(sec):
    E=komsu(sec);ad={i:[] for i in np.where(sec)[0]}
    for v in E.values():
        if len(v)==2: ad[v[0]].append(v[1]);ad[v[1]].append(v[0])
    L=[];g=set()
    for i in ad:
        if i in g: continue
        y=[i];g.add(i)
        for q in y:
            for r in ad[q]:
                if r not in g: g.add(r);y.append(r)
        L.append(y)
    return sorted(L,key=len,reverse=True)
q=np.zeros(len(F1),bool);q[parca(ust)[0]]=1;ust=q
for y in parca(~ust)[1:]: ust[y]=1            # holes belong to the upper side
for _ in range(3):                            # no single teeth at the border
    E=komsu(ust);say=np.zeros(len(F1),int)
    for v in E.values():
        if len(v)==2: say[v[0]]+=1;say[v[1]]+=1
    ust&=say>1
q=np.zeros(len(F1),bool);q[parca(ust)[0]]=1;ust=q
Fu=F1[ust];vu=np.unique(Fu);ru=-np.ones(n,int);ru[vu]=np.arange(len(vu));Fu=ru[Fu];Tu=T1[ust]
U=np.zeros((len(vu),2));U[Fu.ravel()]=UV1[Tu.ravel()]
TR=np.concatenate([Fu[:,[0,1,2]],Fu[:,[0,2,3]]]);X=X0[vu];fw=np.where(np.concatenate([X0[F1[ust]].mean(1)[:,2]]*2)<-9.5,.3,1.)
e1=X[TR[:,1]]-X[TR[:,0]];e2=X[TR[:,2]]-X[TR[:,0]];nn=nz(np.cross(e1,e2));ex=nz(e1);ey=np.cross(nn,ex);LC=np.stack([np.zeros((len(TR),2)),np.stack([(e1*ex).sum(1),(e1*ey).sum(1)],1),np.stack([(e2*ex).sum(1),(e2*ey).sum(1)],1)],1)
c2=lambda a,b:a[...,0]*b[...,1]-a[...,1]*b[...,0]
def yon(U): a=U[TR];q=c2(a[:,1]-a[:,0],a[:,2]-a[:,0]);return q
if np.median(yon(U))<0: U[:,0]*=-1
U*=np.sqrt(np.abs(c2(LC[:,1],LC[:,2])).sum()/np.abs(yon(U)).sum())
m=len(vu);A=np.zeros((m,m));cot=[]
for k in range(3):
    i,j,o=TR[:,k],TR[:,(k+1)%3],(k+2)%3;a=LC[:,k]-LC[:,o];b=LC[:,(k+1)%3]-LC[:,o];w=np.clip((a*b).sum(1)/np.abs(c2(a,b)+1e-9),.05,4)*.5*fw;cot.append(w);np.add.at(A,(i,j),-w);np.add.at(A,(j,i),-w);np.add.at(A,(i,i),w);np.add.at(A,(j,j),w)
A[0,0]+=1;Ai=np.linalg.inv(A)
for it in range(220):
    S=np.zeros((len(TR),2,2))
    for k in range(3): S+=cot[k][:,None,None]*np.einsum('ni,nj->nij',U[TR[:,(k+1)%3]]-U[TR[:,k]],LC[:,(k+1)%3]-LC[:,k])
    a=S[:,0,0]+S[:,1,1];b=S[:,1,0]-S[:,0,1];r=np.hypot(a,b)+1e-12;co,si=a/r,b/r;R=np.stack([np.stack([co,-si],-1),np.stack([si,co],-1)],-2);bb=np.zeros((m,2));bb[0]+=U[0]
    for k in range(3):
        q=cot[k][:,None]*np.einsum('nij,nj->ni',R,LC[:,(k+1)%3]-LC[:,k]);np.add.at(bb,TR[:,(k+1)%3],q);np.add.at(bb,TR[:,k],-q)
    U=Ai@bb
# turn it: middle finger down the page; the forearm is squeezed
i3=int(np.argmin(np.linalg.norm(X-JT[3,4][0],axis=1)));i0=int(np.argmin(np.linalg.norm(X-np.array([0,1.5,-7]),axis=1)));d=nz(U[i3]-U[i0]);U=(U-U[i0])@np.array([[d[1],d[0]],[-d[0],d[1]]])
print('chart',len(vu),'faces',ust.sum(),'flipped',(yon(U)<0).sum(),'box',U.min(0).round(1),U.max(0).round(1))
kol=U[:,1]<-3.2;U[kol,1]=-3.2+(U[kol,1]+3.2)*.3
AW,AH=2048,2048;lo,hi=U.min(0),U.max(0);PXC=min((AW-20)/(hi[0]-lo[0]),(AH-20)/(hi[1]-lo[1]));print('px/cm',PXC)
C0=(np.array([AW,AH])-(hi-lo)*PXC)/2-lo*PXC;UPX=U*PXC+C0
# all corners: chart corners first, then the palm (picture map, small, in a free corner)
Fp=~ust;ap=np.unique(T1[Fp]);rp=-np.ones(len(UV1),int);rp[ap]=np.arange(len(ap));UP=UV1[ap].copy();UP-=UP.min(0);UP=UP/UP.max()*430
TA=np.zeros_like(F1);TA[ust]=Fu;TA[Fp]=rp[T1[Fp]]+len(vu)
im=Image.new('L',(AW,AH));d=ImageDraw.Draw(im)
for q in Fu: d.polygon([tuple(UPX[i]) for i in q],fill=255)
dol=np.asarray(im)>0
from itertools import product
en=None;pw,ph=(UP.max(0)+8).astype(int)
for y,x in product(range(4,AH-ph-4,24),range(4,AW-pw-4,24)):
    if not dol[y:y+ph,x:x+pw].any(): en=(x,y);break
print('palm at',en,pw,ph);UP+=np.array(en)+4;UALL=np.concatenate([UPX,UP]);MHU=np.zeros((len(UALL),2));MHU[TA.ravel()]=UV1[T1.ravel()]
if 'harita' in sys.argv:
    im=Image.new('RGB',(AW,AH),'white');d=ImageDraw.Draw(im)
    for q in TA: d.polygon([tuple(UALL[i]) for i in q],outline=(180,40,40))
    im.resize((900,900)).save(KOK+'o/el_harita.png');sys.exit()
# ---- fine mesh for the pictures: Catmull-Clark twice (closed enough: border corners stay soft)
def bol(P,Fc,Uv,Tc,AT):
    nv=len(P);nf=len(Fc);E={};L=[];fe=np.zeros((nf,4),int)
    for f in range(nf):
        for k in range(4):
            a,b=int(Fc[f,k]),int(Fc[f,(k+1)%4]);q=(a,b) if a<b else (b,a);e=E.get(q)
            if e is None: E[q]=e=len(L);L.append([a,b,f,-1])
            else: L[e][3]=f
            fe[f,k]=e
    L=np.array(L);ne=len(L);sn=L[:,3]<0;val=np.zeros(nv);np.add.at(val,L[:,0],1);np.add.at(val,L[:,1],1);vb=np.zeros(nv,bool);vb[L[sn][:,:2].ravel()]=1
    def inc(Q,yum):
        fp=Q[Fc].mean(1);ep=(Q[L[:,0]]+Q[L[:,1]])/2
        if not yum: return np.concatenate([Q,ep,fp])
        en=ep.copy();i=~sn;en[i]=(ep[i]*2+fp[L[i,2]]+fp[L[i,3]])/4;R=np.zeros_like(Q);S=np.zeros_like(Q)
        for k in range(4): np.add.at(R,Fc[:,k],fp)
        u=np.where(sn)[0]
        for k in(0,1):
            j=np.where((~sn)&(~vb[L[:,k]]))[0];np.add.at(S,L[j,k],ep[j]);np.add.at(S,L[u,k],ep[u])
        v=val[:,None];return np.concatenate([np.where(vb[:,None],Q*.5+S*.25,(R/v+2*S/v+(v-3)*Q)/v),en,fp])
    F2=np.stack([np.stack([Fc[:,k],nv+fe[:,k],nv+ne+np.arange(nf),nv+fe[:,(k+3)%4]],1) for k in range(4)],1).reshape(-1,4)
    ue={};UL=[Uv];nu=len(Uv);eu=np.zeros((nf,4),int);ex=[]
    for f in range(nf):
        for k in range(4):
            a,b=int(Tc[f,k]),int(Tc[f,(k+1)%4]);q=(a,b) if a<b else (b,a);j=ue.get(q)
            if j is None: ue[q]=j=nu+len(ex);ex.append((Uv[a]+Uv[b])/2)
            eu[f,k]=j
    UL=np.concatenate([Uv,np.array(ex),Uv[Tc].mean(1)]);fu=nu+len(ex)+np.arange(nf);T2=np.stack([np.stack([Tc[:,k],eu[:,k],fu,eu[:,(k+3)%4]],1) for k in range(4)],1).reshape(-1,4)
    return inc(P,1),F2,UL,T2,inc(AT,0)
fw5=np.stack([W[:,(f-1)*3+1:(f-1)*3+4].sum(1) for f in range(1,6)],1);UU=np.concatenate([UALL,MHU],1);_p,_f,M2,Q2,_a=bol(X0,F1,UV1,T1,fw5);_p,_f,M2,Q2,_a=bol(_p,_f,M2,Q2,_a);P2,F2,U2,T2,A2=bol(X0,F1,UU,TA,fw5);P2,F2,U2,T2,A2=bol(P2,F2,U2,T2,A2)
N2=np.zeros_like(P2);q=np.cross(P2[F2[:,2]]-P2[F2[:,0]],P2[F2[:,3]]-P2[F2[:,1]])
for k in range(4): np.add.at(N2,F2[:,k],q)
N2=nz(N2);AT=np.concatenate([P2,N2,A2],1);BUF=np.zeros((AH,AW,13),np.float32);DOL=np.zeros((AH,AW),bool)
TEZ='tez' in sys.argv # reuse the drawn places
for t in [] if TEZ else np.concatenate([np.stack([F2[:,[0,1,2]],T2[:,[0,1,2]],Q2[:,[0,1,2]]],1),np.stack([F2[:,[0,2,3]],T2[:,[0,2,3]],Q2[:,[0,2,3]]],1)]):
    uv=U2[t[1]];a,b,c_=uv[:,:2];x0,y0=np.maximum(np.floor(uv[:,:2].min(0)).astype(int)-1,0);x1,y1=np.minimum(np.ceil(uv[:,:2].max(0)).astype(int)+2,AW);d=c2(b-a,c_-a)
    if abs(d)<1e-6: continue
    yy,xx=np.mgrid[y0:y1,x0:x1]+.5;w1=((xx-a[0])*(c_[1]-a[1])-(yy-a[1])*(c_[0]-a[0]))/d;w2=((yy-a[1])*(b[0]-a[0])-(xx-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2;m=(w0>-.02)&(w1>-.02)&(w2>-.02);m=m&(~DOL[y0:y1,x0:x1]|((w0>=0)&(w1>=0)&(w2>=0)))
    if not m.any(): continue
    w=np.stack([w0[m],w1[m],w2[m]],1);v=np.concatenate([AT[t[0]],M2[t[2]]],1);BUF[y0:y1,x0:x1][m]=w@v;DOL[y0:y1,x0:x1]|=m
if TEZ: q=np.load(KOK+'o/el_buf.npz');BUF,DOL=q['B'],q['D']
else: np.savez(KOK+'o/el_buf.npz',B=BUF,D=DOL)
# ---- big detail picture: R creases of the knuckles, G wrinkles of old skin, B veins and tendons (.5 = flat)
p=BUF[...,:3];nn_=BUF[...,3:6];fk=BUF[...,6:11];rn=np.random.default_rng(11)
def gur(cell,seed):
    "smooth value noise −1..1, cell in px (x, y)"
    r=np.random.default_rng(seed);cx,cy=cell if isinstance(cell,tuple) else (cell,cell);g=r.uniform(-1,1,(int(AH/cy)+4,int(AW/cx)+4)).astype(np.float32);return np.asarray(Image.fromarray(g,'F').resize((int(g.shape[1]*cx),int(g.shape[0]*cy)),Image.BICUBIC))[:AH,:AW]
n1,n2,n3=gur(60,1),gur(22,2),gur(150,3);H1=np.zeros((AH,AW),np.float32);KZ=np.zeros((AH,AW),np.float32)
def eklemk(f,k,yari,adet,guc,rad,kizil):
    "creases over one joint: lens shaped lines that meet at the sides"
    global H1,KZ
    J,d1,u1=JT[f,k];d0=JT[f,k-1][1] if k>1 else np.array([0,0,1.]);d=nz(d0+d1);u=nz(u1-d*(u1@d));sx=np.cross(u,d);q=p-J.astype(np.float32);a=q@d.astype(np.float32);h=q@u.astype(np.float32);l=q@sx.astype(np.float32)
    ph=np.arctan2(l,np.maximum(h,-.9)+.15);bn=ph/1.7+n3*.05;m=np.clip(fk[...,f-1]*2.2-(.2 if k>1 else -2),0,1)*(np.abs(bn)<1.5)*(np.abs(a)<yari*2.4)
    if not m.any(): return
    env=np.exp(-(a/yari/1.15)**2)*np.clip(1.25-np.abs(bn)**2.2,0,1)*m;H=np.zeros_like(H1)
    for i in range(adet):
        t=(i+.5)/adet*2-1;a0=t*yari+rn.uniform(-.03,.03);g=guc*rn.uniform(.55,1)*(1-.35*abs(t));w=rad*rn.uniform(.75,1.25);c0=rn.uniform(-.25,.25);ln=a-a0*(1-.5*np.clip(np.abs(bn-c0),0,1.1)**1.7)-n1*.045-n2*.022;kir=np.clip(.75+.9*gur(40,100+f*31+k*7+i),0,1);H-=g*kir*np.exp(-(ln/w)**2);H+=g*.25*np.exp(-(ln/w/3.2)**2)
    for i in range(adet*2):                 # thin ones, a little slanted
        a0=rn.uniform(-1,1)*yari*1.1;g=guc*rn.uniform(.12,.3);w=rad*.5;s=rn.uniform(-.16,.16);ln=a-a0*(1-.5*np.abs(bn)**1.6)-s*l-n1*.05-n2*.03;H-=g*np.clip(gur(26,900+f*17+k*5+i)*1.6,0,1)*np.exp(-(ln/w)**2)
    H1+=H*env;KZ+=np.exp(-(a/yari/.9)**2)*np.clip(1.1-np.abs(bn)**2,0,1)*m*kizil
for f in(2,3,4,5):
    o=.8 if f==5 else 1.;eklemk(f,2,.62*o,8,1.,.026,1.);eklemk(f,3,.3*o,5,.75,.02,.75);eklemk(f,1,.75*o,7,.3,.03,.8)
eklemk(1,3,.55,8,1.,.028,1.);eklemk(1,2,.6,6,.35,.03,.6)
def sirt(x): return 1-np.abs(x)         # ridge
kat=np.clip(fk.sum(-1),0,1);YK=np.zeros_like(H1)
for i,(c,g) in enumerate([((46,15),.5),((26,9),.32),((15,12),.18)]): YK-=g*np.clip(sirt(gur(c,40+i)*2.2)-.55,0,1)*2
YK*=1-.35*kat
xz=p[...,[0,2]]
def yol(P,w0,w1,s=0.):
    P=np.array(P,float);en=np.full((AH,AW),9.,np.float32);wt=np.ones((AH,AW),np.float32);X=xz+np.stack([n3*.22+n1*.09,n3[::-1]*.1],-1)*s
    # rounded path
    for _ in range(3): Q=[P[0]];[Q.extend([a*.75+b*.25,a*.25+b*.75]) for a,b in zip(P,P[1:])];Q.append(P[-1]);P=np.array(Q)
    L=len(P)-1
    for i,(a,b) in enumerate(zip(P,P[1:])):
        d=b-a;t=np.clip(((X-a.astype(np.float32))@d.astype(np.float32))/(d@d),0,1);r=np.hypot(X[...,0]-a[0]-t*d[0],X[...,1]-a[1]-t*d[1]);k=r<en;en[k]=r[k];wt[k]=(w0+(w1-w0)*(i+t[k])/L)
    return np.exp(-(en/wt)**2)
yu=np.clip(nn_[...,1]*2-.3,0,1);VN=np.zeros_like(H1);TE=np.zeros_like(H1)
for P,a,b in [([(-1.25,-.9),(-1.1,-2.6),(-.75,-4.4),(-1.05,-6.6),(-.8,-9),(-1.3,-13),(-1,-19)],.1,.19),([(1.,-1.),(1.15,-2.5),(.8,-3.9),(-.75,-5)],.09,.13),([(2.75,-1.6),(2.55,-3.4),(1.9,-5.2),(1.75,-7.4),(1.3,-9.6),(1.7,-14),(1.4,-19)],.1,.18),([(1.0,-3.1),(1.7,-4.3),(2.05,-5)],.08,.12),([(-2.9,-4.6),(-2.2,-6.4),(-1.05,-8)],.09,.13),([(3.6,-2.6),(3.1,-4.8),(1.9,-7)],.08,.11),([(-.8,-9),(.2,-10.2),(1.3,-10)],.07,.1),([(-2.4,1.),(-1.9,-.6),(-1.2,-1.6)],.06,.08),([(-.95,1.4),(-1.0,.1),(-1.2,-1.2)],.06,.08),([(.95,1.2),(.98,0),(1.,-1.2)],.06,.08),([(2.6,.7),(2.7,-.6),(2.75,-1.8)],.06,.08)]: VN=np.maximum(VN,yol(P,a,b,1.))
VN*=yu
for f,g in((2,.8),(3,1.),(4,1.),(5,.7)): J=JT[f,1][0];TE=np.maximum(TE,g*yol([(J[0],J[2]-.7),(J[0]*.75+.05,J[2]*.6-3.4),(J[0]*.35+.1,-7.2),(.15,-9)],.2,.13)*np.clip((-.6-p[...,2]+J[2])/1.2,0,1)*np.clip((p[...,2]+9)/2,0,1))
TE*=yu
def dolgu(a,m,bl=None):
    "fills everything outside the mask from its neighbours"
    a=a.astype(np.float32);a=a if a.ndim==3 else a[...,None];w=m.astype(np.float32);o=a*m[...,None];d=m.copy()
    for r in(4,8,16,32,64,256):
        s=(max(1,a.shape[1]//r),max(1,a.shape[0]//r));k=lambda c:np.asarray(Image.fromarray(c,'F').resize(s,Image.BOX).resize((a.shape[1],a.shape[0]),Image.BILINEAR));bw=k(w);b=np.stack([k(a[...,c]*w) for c in range(a.shape[2])],-1)/np.maximum(bw,1e-6)[...,None];y=(~d)&(bw>.02);o[y]=b[y];d|=y
    o[~d]=a[m].mean(0);return o
def G(a,r):
    a=a.astype(np.float32)
    for _ in range(3):
        for x in(0,1): q=np.concatenate([np.repeat(np.take(a,[0],x),r+1,x),a,np.repeat(np.take(a,[-1],x),r,x)],x).cumsum(x,dtype=np.float64);n_=a.shape[x];a=((np.take(q,np.arange(2*r+1,n_+2*r+1),x)-np.take(q,np.arange(0,n_),x))/(2*r+1)).astype(np.float32)
    return a
def webp(im,q): b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return b.getvalue()
ek=lambda a:Image.fromarray(np.clip(a,0,255).astype(np.uint8))
DE=np.stack([.8+H1*.55,.85+YK*.5,.12+VN*.8],-1)*255;DE=dolgu(DE,DOL);det=webp(ek(DE),86)
K5=lambda a:np.asarray(Image.fromarray(a.astype(np.float32),'F').resize((512,512),Image.BOX))
# places of the nails (they are cleaned from the skin pictures)
TK=np.zeros((AH,AW),bool);UCU=np.zeros_like(H1)
for f in range(1,6):
    a=JT[f,3][0];q=np.array([X0[r[0]]+r[1:] for r in TIR[f-1]]);z=nz(q[1]-q[0]);x=nz((q[3]-q[2])-z*((q[3]-q[2])@z));y=np.cross(z,x);d=p-q[0].astype(np.float32);hw=np.linalg.norm(q[3]-q[2])/2;lx,lz,ly=d@x,d@z,d@y;L=(q[1]-q[0])@z;s=(np.abs(ly)<.8)&(fk[...,f-1]>.4);TK|=s&(np.abs(lx-(q[2]-q[0])@x-hw)<hw+.12)&(lz>-.12)&(lz<L+.45);r=np.hypot(np.maximum(np.abs(lx)-hw,0),np.maximum(np.maximum(-lz,lz-L),0));UCU=np.maximum(UCU,s*np.exp(-(r/.22)**2))
KM=dolgu(np.stack([np.clip(KZ,0,1),TE,UCU],-1)*255,DOL);kiz=webp(ek(np.stack([K5(KM[...,c]) for c in range(3)],-1)),84)
SKN={'gk1':'young_lightskinned_female_diffuse','gk2':'young_lightskinned_female_diffuse2','gk3':'young_lightskinned_female_diffuse3','ge1':'young_lightskinned_male_diffuse','ge2':'young_lightskinned_male_diffuse2','ge3':'young_lightskinned_male_diffuse3','ok1':'middleage_lightskinned_female_diffuse','ok2':'middleage_lightskinned_female_diffuse2','oe1':'middleage_lightskinned_male_diffuse','oe2':'middleage_lightskinned_male_diffuse2','yk1':'old_lightskinned_female_diffuse','yk2':'old_lightskinned_female_diffuse2','ye1':'old_lightskinned_male_diffuse','ye2':'old_lightskinned_male_diffuse2','ak1':'young_darkskinned_female_diffuse','aok':'middleage_darkskinned_female_diffuse','ae1':'young_darkskinned_male_diffuse'}
R=[];top=0;kat5=[]
for k,f in SKN.items():
    s=np.asarray(Image.open(D+'skins/textures/'+f+'.png').convert('RGB')).astype(np.float32);uv=BUF[...,11:13];x=np.clip(uv[...,0]*2048-.5,0,2046);y=np.clip((1-uv[...,1])*2048-.5,0,2046);xi,yi=x.astype(int),y.astype(int);fx,fy=(x-xi)[...,None],(y-yi)[...,None];o=(s[yi,xi]*(1-fx)+s[yi,xi+1]*fx)*(1-fy)+(s[yi+1,xi]*(1-fx)+s[yi+1,xi+1]*fx)*fy
    o=dolgu(o,DOL&~TK);o=np.stack([K5(o[...,c]) for c in range(3)],-1);md=np.stack([K5((DOL&~TK)*1.),]*3,-1)>.9;ort=np.median(o[md].reshape(-1,3),0)
    kb=G(o,24);ku=G(o,3);lu=lambda a:a@np.array([.3,.59,.11],np.float32);kaba=ort*(1+np.clip(lu(kb)/lu(ort[None])-1,-.12,.1)[...,None]*.6);y=(ku-kb);yl=lu(y)[...,None];o=kaba+(kb-ort-(lu(kb)-lu(ort[None]))[...,None])*.35+yl*.55+(y-yl)*.3+(o-ku)*.5*(ort/200)
    m5=[K5(KM[...,c])[...,None]/255 for c in range(3)];sc=np.array([.02,-.085,-.075]) if k[0]!='a' else np.array([-.13,-.15,-.14]);o=o*(1+sc*m5[0]*1.1+np.array([.03,-.06,-.05])*m5[2]*(k[0]!='a'))
    yas={'y':1.,'o':.35}.get(k[0],0)*(k!='aok');r_=np.random.default_rng(len(R)+3);Y5,X5=np.mgrid[0:512,0:512];le=np.zeros((512,512))
    for _ in range(int(95*yas)+(14 if k in('gk3','ge2') else 0)): cx,cy,rr,g=r_.uniform(120,400),r_.uniform(20,350),r_.uniform(.8,1.6)+r_.exponential(1.1)*yas,r_.uniform(.25,.8);le=np.maximum(le,g*np.clip(1.6-1.6*np.hypot(X5-cx,(Y5-cy)*r_.uniform(.8,1.25))/rr/1.5,0,1))
    o=o*(1-le[...,None]*np.array([.2,.33,.42]));im=ek(o);b=webp(im,80);top+=len(b);R.append(f"{k}:'data:image/webp;base64,{base64.b64encode(b).decode()}'");kat5.append(im)
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();OLC=4000;KY={}
for ad,d in SKL.items(): m=np.abs(d).max();KY[ad]=[float(m/32000),b64(np.round(d/m*32000).astype('<i2'))]
JD={f'{f}':[JT[f,k][0].round(3).tolist() for k in(1,2,3,4)]+[JT[f,1][1].round(4).tolist(),JT[f,1][2].round(4).tolist()] for f in range(1,6)}
V=dict(olc=1400,n=n,P=b64(np.round(X0*1400).astype('<i2')),F=b64(F1.astype('<u2')),T=b64(TA.astype('<u2')),A=b64(np.round(np.clip(UALL/2048,0,1)*65535).astype('<u2')),W=b64(np.round(fw5*255).astype('<u1')),K=KY,J=JD,TIR=TIR,pxcm=float(PXC/2048))
js='// Baked by t/pisir/el.py from the CC0 MakeHuman base mesh and skins: hand on the table, palm down, fingers to +z\nconst TIRNAK_VERI = '+json.dumps(V,separators=(',',':'))[:-1]+",\ndetay:'data:image/webp;base64,"+base64.b64encode(det).decode()+"',\nmaske:'data:image/webp;base64,"+base64.b64encode(kiz).decode()+"',\nten:{\n"+',\n'.join(R)+'\n}};\n'
open(KOK+'src/tirnak_veri.js','w').write(js);print('KB: detail',len(det)//1024,'mask',len(kiz)//1024,'skins',top//1024,'file',len(js)//1024)
g=Image.new('RGB',(1536,1024));[g.paste(kat5[i].resize((384,384)),(j%4*384,j//4*384)) for j,i in enumerate((0,4,10,14))];g.paste(ek(DE).resize((768,768)),(768,384) if 0 else (0,384));g.paste(Image.open(io.BytesIO(kiz)).resize((640,640)),(800,384));g.save(KOK+'o/el_doku.jpg',quality=90)
