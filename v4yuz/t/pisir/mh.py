# Reads the CC0 MakeHuman data (raw/deb, Ubuntu package makehuman-data 1.1.1) and makes OUR template: young woman, average. Used by kafa.py, beden.py, el.py
import numpy as np, os
KOK=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/'
RAW=KOK+'raw/' if os.path.isdir(KOK+'raw/deb') else KOK+'../../raw/'
D=RAW+'deb/usr/share/makehuman/data/'
_b=np.load(D+'3dobjs/base.npz');HAM=_b['coord'].astype(float);FV=_b['fvert'].astype(int);FT=_b['fuvs'].astype(int);UV=_b['texco'].astype(float);GR=_b['group']
_s=_b['fgstr'].tobytes().decode();_i=list(_b['fgidx']);ADLAR=[_s[a:c] for a,c in zip(_i,_i[1:]+[len(_s)])]
_z=np.load(D+'targets.npz')
def hedef(ad):
    "one target by its path under data/targets → (n,3) in dm"
    r=np.zeros_like(HAM);r[_z['targets/'+ad+'.index']]=_z['targets/'+ad+'.vector'].astype(float)*(1e-3 if _z['targets/'+ad+'.vector'].dtype.kind=='i' else 1);return r
def grup(ad): return FV[GR==ADLAR.index(ad)]
def eklem(ad,P): return P[np.unique(grup('joint-'+ad))].mean(0)
M='macrodetails/'
def makro(cins,yas,kas='averagemuscle',kilo='averageweight',irk='caucasian'): return hedef(M+f'{irk}-{cins}-{yas}')+hedef(M+f'universal-{cins}-{yas}-{kas}-{kilo}')
_t=makro('female','young');P0=HAM+_t                       # template in dm
GOZ=(eklem('l-eye',P0)+eklem('r-eye',P0))/2
PV=np.array([0,GOZ[1]-.745,GOZ[2]-.815])                   # origin of the head space; cm = (P0-PV)*10
_e=makro('male','young')
MAKRO={'erkek':_e-_t,'yasli':makro('female','old')-_t,'yasliE':makro('male','old')-_e,'kilo':makro('female','young',kilo='maxweight')-_t,'zayif':makro('female','young',kilo='minweight')-_t,'kasli':makro('male','young','maxmuscle')-_e,'afrika':(hedef(M+'african-female-young')-hedef(M+'caucasian-female-young')),'asya':(hedef(M+'asian-female-young')-hedef(M+'caucasian-female-young'))}
def giysi(klas,ad):
    "fitted thing (.mhclo): → refs (n,3), weights (n,3), offsets as function of P, faces, uv faces, uv, delete list"
    R=[];W=[];O=[];sc={};mod='';sil=[]
    for l in open(f'{D}{klas}/{ad}/{ad}.mhclo',encoding='utf8',errors='ignore'):
        q=l.split()
        if not q or q[0]=='#': continue
        if q[0] in('x_scale','y_scale','z_scale'): sc['xyz'.index(q[0][0])]=(int(q[1]),int(q[2]),float(q[3]));continue
        if q[0]=='verts': mod='v';continue
        if q[0]=='delete_verts': mod='d';continue
        if q[0][0].isalpha(): mod='' if R or mod=='d' else mod;continue
        if mod=='v':
            if len(q)==1: R.append([int(q[0])]*3);W.append([1,0,0]);O.append([0.,0.,0.])
            else: R.append([int(x) for x in q[:3]]);W.append([float(x) for x in q[3:6]]);O.append([float(x) for x in q[6:9]] if len(q)>=9 else [0.,0.,0.])
        elif mod=='d':
            k=0
            while k<len(q):
                if k+2<len(q) and q[k+1]=='-': sil+=range(int(q[k]),int(q[k+2])+1);k+=3
                else: sil.append(int(q[k]));k+=1
    R=np.array(R);W=np.array(W);O=np.array(O,float)
    n=np.load(f'{D}{klas}/{ad}/{ad}.npz')
    def otur(P):
        o=O.copy()
        for a,(i,j,d) in sc.items(): o[:,a]*=abs(P[i,a]-P[j,a])/d
        return (P[R]*W[:,:,None]).sum(1)+o
    return dict(R=R,W=W,otur=otur,F=n['fvert'].astype(int),FT=n['fuvs'].astype(int),UV=n['texco'].astype(float),sil=np.array(sil,int),npz=n)
if __name__=='__main__':
    print(_z['targets/head/head-oval.vector'].dtype,abs(hedef('head/head-oval')).max(),{k:abs(v).max().round(3) for k,v in MAKRO.items()});print('eye',GOZ,'PV',PV,'top',P0[np.unique(grup('body'))][:,1].max(),'ground',P0[np.unique(grup('body'))][:,1].min());t=giysi('teeth','teeth_base');q=(t['otur'](P0)-PV)*10;print('teeth cm',q.min(0),q.max(0),len(t['F']));t=giysi('tongue','tongue01');q=(t['otur'](P0)-PV)*10;print('tongue',q.min(0),q.max(0),len(t['F']))
    b=(P0[np.unique(grup('body'))]-PV)*10;print('crown',b[:,1].max());print('neck joint',(eklem('neck',P0)-PV)*10,'head',(eklem('head',P0)-PV)*10,'shoulder',(eklem('l-shoulder',P0)-PV)*10); e=(P0[np.unique(grup('helper-l-eye'))]-PV)*10;print('eye ball',e.min(0),e.max(0))
