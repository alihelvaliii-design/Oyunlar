# Bakes the head skins (only head, neck top, mouth inside, eye sockets) into our atlas: src/doku/*.webp and src/kdoku.js. Needs o/atlas.pkl (kafa.py) and o/ao.bin, o/poz.bin, o/kiv.bin (ao.js)
import os,sys,pickle,base64,io;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mh import KOK,D;from PIL import Image,ImageDraw,ImageFilter;import numpy as np
a=pickle.load(open(KOK+'o/atlas.pkl','rb'));AW,AH=a['AW'],a['AH'];px=a['A']*[AW,AH]
m=Image.new('L',(AW,AH));d=ImageDraw.Draw(m)
for t in a['T']: d.polygon([tuple(px[i]) for i in t],fill=255)
mb=m.filter(ImageFilter.MaxFilter(3))
S={'gk1':'young_lightskinned_female_diffuse','gk2':'young_lightskinned_female_diffuse2','gk3':'young_lightskinned_female_diffuse3','ge1':'young_lightskinned_male_diffuse','ge2':'young_lightskinned_male_diffuse2','ge3':'young_lightskinned_male_diffuse3','ok1':'middleage_lightskinned_female_diffuse','ok2':'middleage_lightskinned_female_diffuse2','oe1':'middleage_lightskinned_male_diffuse','oe2':'middleage_lightskinned_male_diffuse2','yk1':'old_lightskinned_female_diffuse','yk2':'old_lightskinned_female_diffuse2','ye1':'old_lightskinned_male_diffuse','ye2':'old_lightskinned_male_diffuse2','ak1':'young_darkskinned_female_diffuse','aok':'middleage_darkskinned_female_diffuse','ae1':'young_darkskinned_male_diffuse'}
# mean colour of the cheeks wished for each skin (sRGB): warm and healthy, no chalk
HEDEF=dict(gk1=(224,174,152),gk2=(214,161,136),gk3=(205,154,122),ge1=(205,148,120),ge2=(195,140,112),ge3=(184,130,100),ok1=(214,164,142),ok2=(204,152,125),oe1=(193,138,111),oe2=(183,129,100),yk1=(210,163,143),yk2=(196,143,115),ye1=(194,142,115),ye2=(174,117,88),ak1=(134,84,61),aok=(120,73,53),ae1=(108,69,50))
W2,H2=AW//2,AH//2;yz=np.fromfile(KOK+'o/poz.bin','<f4').reshape(H2,W2,4);ao=np.fromfile(KOK+'o/ao.bin','<f4').reshape(H2,W2,4)
g1=lambda q:Image.fromarray(q.astype(np.float32),'F')
def blur(q,s): # soft with big radius: down, gauss, up
    if q.ndim==3: return np.stack([blur(q[...,c],s) for c in range(q.shape[2])],-1)
    k=max(1,int(s/3));h,w=q.shape;z=np.asarray(g1(q).resize((w//k,h//k),Image.BOX));R=int(3*s/k)+1;e=np.exp(-.5*(np.arange(-R,R+1)*k/s)**2);e/=e.sum()
    for x in(0,1): z=np.apply_along_axis(lambda c:np.convolve(np.pad(c,R,'edge'),e,'valid'),x,z)
    return np.asarray(g1(z).resize((w,h),Image.BICUBIC))
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dol(q,w,rs=(2,4,8,16,32,64,128,400)): # fill what is not covered with the nearest covered values
    q=q.copy();h_,w_=w.shape;sk=q.ndim==2;q=q[...,None] if sk else q;ac=q*w[...,None];son=q.copy();dolu=w>0
    for r in rs:
        rz=lambda z:np.asarray(g1(z).resize((max(1,w_//r),max(1,h_//r)),Image.BOX).resize((w_,h_),Image.BILINEAR));bw=rz(w);y=(~dolu)&(bw>.02);son[y]=np.stack([rz(ac[...,c]) for c in range(q.shape[2])],-1)[y]/bw[y][...,None];dolu|=y
    son[~dolu]=q[w>0].mean(0);return son[...,0] if sk else son
var=(yz[...,3]>.5).astype(float);ykr=lambda z:np.asarray(g1(z).resize((AW,AH),Image.BILINEAR));X,Y,Z=[ykr(dol(yz[...,c],var)) for c in range(3)];deri=ykr(dol(((yz[...,3]>.5)&(yz[...,3]<2.5)).astype(float),var))
m4=4*sst(-3,3,Y);q=Y+(1-sst(0,3,Y))*.5*(np.maximum(0,Z)-8);u=abs(np.arctan2(X,Z-m4)/6.2831853);v=np.where(q>3,(q+5)/24,(q+9)/36)
sac=np.interp(u,[0,.06,.12,.165,.19,.215,.25,.27,.3,.4,.5],[.755,.75,.735,.66,.53,.44,.52,.48,.30,.19,.16]);SAC=sst(-.06,.05,v-sac)*deri          # scalp
BOYUN=sst(.3,-2.2,Y+.25*np.maximum(0,Z-6.5))*deri                                                                                                 # neck and under the chin
KASM=np.exp(-((v-.592-.02*np.minimum(1,u/.05))/.034)**4)*sst(.003,.02,u)*(1-sst(.105,.135,u))*deri                                                              # brows
YANAK=np.exp(-((u-.095)/.04)**2-((v-.42)/.05)**2)*deri;AGIZ=np.exp(-(X/3.4)**4-((Y-2.75)/1.5)**4)*sst(8,9.5,Z)*deri
GOZC=np.exp(-((abs(X)-3.1)/2.7)**4-((Y-8.35)/1.75)**4)*sst(6.5,8,Z)*(1-np.exp(-((abs(X)-2.95)/1.45)**4-((Y-7.42)/.46)**4))*deri # round the eyes without the rims
KAPAK=np.exp(-((abs(X)-2.95)/1.75)**6)*sst(7.42,7.6,Y+.05*(abs(X)-2.95)**2)*(1-sst(8.25,8.65,Y))*sst(6.,7.4,Z)*deri
ACIK=ykr(dol(ao[...,0],var));BURUNK=np.exp(-(X/2.35)**6)*sst(3.5,4.3,Y)*(1-sst(7.7,8.6,Y))*sst(8.3,9.4,Z)*sst(.5,.72,ACIK)*deri # sides of the nose
SAKAK=sst(.128,.155,u)*(1-sst(.225,.25,u))*sst(.26,.36,v)*(1-sst(.6,.7,v))*deri
os.makedirs(KOK+'src/doku',exist_ok=True);J=[];top=0;dudak=None;lin=lambda c:(c/255)**2.2
for k,f in S.items():
    im=Image.open(D+'skins/textures/'+f+'.png').convert('RGB');o=Image.new('RGB',(AW,AH))
    for i,(x0,y0,x1,y1,x,y,s) in a['KUTU'].items():
        p=6;q=im.crop((int(x0)-p,int(y0)-p,int(x1)+p,int(y1)+p));fx,fy=x0-int(x0),y0-int(y0);w,h=q.size
        if s!=1: q=q.resize((round(w*s),round(h*s)),Image.LANCZOS)
        o.paste(q,(round(x-(p+fx)*s),round(y-(p+fy)*s)))
    n=dol(np.asarray(o).astype(float),(np.asarray(m)>0).astype(float));ort=(n*YANAK[...,None]).sum((0,1))/YANAK.sum()
    # brows: same skin as round about, only the fine structure stays
    dis=(1-KASM)*deri;gen=blur(n*(dis**4)[...,None],26)/np.maximum(blur(dis**4,26),1e-3)[...,None];alc=blur(n,9);n=n+((gen-alc)+(n-alc)*-.45)*np.clip(KASM*1.25,0,1)[...,None]*.92
    if k=='gk1': r=(n[...,0]-n[...,1])-blur((n[...,0]-n[...,1]),60);t=np.clip((r-12)/22,0,1)*AGIZ;dudak=np.clip(blur(t,2)*1.15,0,1);DU=np.asarray(g1(dudak).resize((W2,H2),Image.BOX))
    # colour: cheeks get the wished colour, everything else goes along; a little more life
    h=np.array(HEDEF[k],float);kz=lin(h)/lin(ort);n=255*np.clip(lin(np.clip(n,1,255))*kz,0,1)**(1/2.2);gr=n.mean(-1,keepdims=True);n=gr+(n-gr)*1.06
    # even out big light and dark areas of the old picture (light comes from our lamps); dark skins: no grey shine
    L=lambda z:(z*[.3,.55,.15]).sum(-1,keepdims=True)
    agz=np.maximum(AGIZ*.9,0)[...,None];genis=blur(n*(deri*(1-AGIZ)+1e-4)[...,None],55)/blur(deri*(1-AGIZ)+1e-4,55)[...,None];n=n*(h/np.clip(genis,20,255))**((.85 if k[0]=='a' else .62)*deri[...,None]*(1-agz))
    koyu=k[0]=='a';ck=L(n)/L(h)*h;n=n+(ck-n)*((.93 if koyu else .22)*deri[...,None]*(1-agz))
    if koyu: dk=np.array([158,92,84.])*(.95 if k[1]=='e' else 1.);n=n+(L(n)/L(dk)*dk-n)*(.75*np.maximum(0,ykr(DU))[...,None])
    if koyu: b_=blur(n,10);n=n+(b_+np.clip(n-b_,-6,6)-n)*np.maximum(sst(-.13,-.05,v-sac),sst(.12,.15,u))[...,None]*deri[...,None]
    # round the eyes: the old picture has shadows and make-up in it; the soft part goes, lines and lids stay
    alc=blur(n,9);n=n+(alc*(h/np.clip(alc,25,255))**.68*[1.,.985,.985]-alc)*(GOZC*(1-.0*SAC))[...,None]
    # skin under and round the brow: no darker band
    ka=np.exp(-((v-.583-.012*np.minimum(1,u/.05))/.052)**4)*(1-sst(.12,.15,u))*deri;alc=blur(n,5);n=n+(alc*(h*[.995,.985,.98]/np.clip(alc,25,255))**.9-alc)*ka[...,None]
    # sides of the nose and corners of the mouth: painted shadow goes, that is the work of our light; lips nearly as light as the skin, the colour comes from the shader
    alc=blur(n,11);n=n+(alc*(h*[.985,.95,.945]/np.clip(alc,25,255))**(.45 if koyu else .8)-alc)*BURUNK[...,None]
    if not koyu: dm=np.clip(ykr(DU)*1.05,0,1);alc=blur(n*dm[...,None],7)/np.maximum(blur(dm,7),.05)[...,None];n=n+(alc*(h*[.93,.885,.89]/np.clip(alc,25,255))**.86*1.-alc)*dm[...,None];e_=np.exp(-(X/4.1)**4-((Y-2.7)/1.9)**4)*sst(8,9.5,Z)*deri*(1-dm);alc=blur(n,9);n=n+(alc*(h*[.985,.955,.95]/np.clip(alc,25,255))**.7-alc)*e_[...,None]
    # upper lid from the lashes to the fold: gets long when the eye closes, so no old make-up and no streaks there
    ku=blur(n,16);n=n+(h*[.955,.90,.885]*.75+ku*.25+np.clip(n-blur(n,3),-4,4)-n)*(KAPAK*.94)[...,None]
    # temples to the ears: weak spots of the old picture (hair, patches) go, fine structure stays
    tb=blur(n,34);n=n+(tb+np.clip(n-blur(n,5),-7,7)*.8-n)*(SAKAK*.85)[...,None]
    # inside of the lids: flesh, not red
    et=h*[.74,.52,.48];n=n+(et+(n-blur(n,8))*.4-n)*(ykr(dol((yz[...,3]>3.5).astype(float),var))>.5)[...,None]*.85
    ag=(ykr(dol(((yz[...,3]>2.5)&(yz[...,3]<3.5)).astype(float),var))>.5)[...,None];n=n+(h*[.60,.29,.27]+(n-blur(n,8))*.4-n)*ag*.9
    # scalp and neck: the tone of the skin, own structure stays weak
    alc=blur(n,14);ince=n-alc;kafa=h*[.985,.965,.95];boy=h*[.985,.96,.94];ince=np.clip(ince,-9,9);n=n+(kafa+ince*.42-n)*(SAC*.93)[...,None];n=n+(boy+ince*.6-n)*(BOYUN*(1-SAC))[...,None]
    n=np.clip(n,0,255).astype(np.uint8);o=Image.fromarray(n);b=io.BytesIO();o.save(b,'WEBP',quality=88,method=6);open(KOK+f'src/doku/{k}.webp','wb').write(b.getvalue());top+=len(b.getvalue());J.append(f"{k}:'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}'")
# light map: R = open sky, G B = .5 + curvature / 2 (1/cm, + bulge, - hollow); alpha .5 + lips/2 - thin flesh/2
A1=dol(ao[...,0],var);A1=np.where(yz[...,3]>2.5,np.minimum(A1,.25),A1);ince=np.clip(dol(ao[...,1],var)*2.2,0,1)*((yz[...,3]>.5)&(yz[...,3]<2.5))*sst(.25,.6,A1);du=DU;al=np.clip(.5+.5*du-.46*ince*(1-du),0,1)
kv=dol(np.fromfile(KOK+'o/kiv.bin','<f4').reshape(H2,W2,4)[...,0],var);kv=np.uint8(np.clip(.5+.5*np.where(yz[...,3]>2.5,0,kv),0,1)*255);o=Image.fromarray(np.dstack([np.uint8(np.clip(A1,0,1)*255),kv,kv,np.uint8(al*255)]),'RGBA');b=io.BytesIO();o.save(b,'WEBP',quality=90,method=6,exact=True);o.save(KOK+'o/isikharita.png');print('light map KB',len(b.getvalue())//1024)
open(KOK+'src/kdoku.js','w').write('// Baked by t/pisir/ten.py from CC0 skins of MakeHuman: only head, neck and mouth. KDOKU_ISIK: R open sky, G .5 + curvature/2, alpha .5 + lips/2 - thin flesh/2\nconst KDOKU = {\n'+',\n'.join(J)+"\n};\nconst KDOKU_ISIK = 'data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n");print(len(J),'skins KB',top//1024)
