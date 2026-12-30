# Bakes the head skins (only head, neck top, mouth inside, eye sockets) into our atlas: src/doku/*.webp and src/kdoku.js
import os,sys,pickle,base64,io;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mh import KOK,D;from PIL import Image,ImageDraw,ImageFilter;import numpy as np
a=pickle.load(open(KOK+'o/atlas.pkl','rb'));AW,AH=a['AW'],a['AH'];px=a['A']*[AW,AH]
m=Image.new('L',(AW,AH));d=ImageDraw.Draw(m)
for t in a['T']: d.polygon([tuple(px[i]) for i in t],fill=255)
mb=m.filter(ImageFilter.MaxFilter(3))
S={'gk1':'young_lightskinned_female_diffuse','gk2':'young_lightskinned_female_diffuse2','gk3':'young_lightskinned_female_diffuse3','ge1':'young_lightskinned_male_diffuse','ge2':'young_lightskinned_male_diffuse2','ge3':'young_lightskinned_male_diffuse3','ok1':'middleage_lightskinned_female_diffuse','ok2':'middleage_lightskinned_female_diffuse2','oe1':'middleage_lightskinned_male_diffuse','oe2':'middleage_lightskinned_male_diffuse2','yk1':'old_lightskinned_female_diffuse','yk2':'old_lightskinned_female_diffuse2','ye1':'old_lightskinned_male_diffuse','ye2':'old_lightskinned_male_diffuse2','ak1':'young_darkskinned_female_diffuse','aok':'middleage_darkskinned_female_diffuse','ae1':'young_darkskinned_male_diffuse'}
os.makedirs(KOK+'src/doku',exist_ok=True);J=[];top=0
for k,f in S.items():
    im=Image.open(D+'skins/textures/'+f+'.png').convert('RGB') if os.path.exists(D+'skins/textures/'+f+'.png') else None
    o=Image.new('RGB',(AW,AH))
    for i,(x0,y0,x1,y1,x,y,s) in a['KUTU'].items():
        p=6;q=im.crop((int(x0)-p,int(y0)-p,int(x1)+p,int(y1)+p));fx,fy=x0-int(x0),y0-int(y0);w,h=q.size
        if s!=1: q=q.resize((round(w*s),round(h*s)),Image.LANCZOS)
        o.paste(q,(round(x-(p+fx)*s),round(y-(p+fy)*s)))
    # everything outside the islands gets the nearest skin colour: no foreign parts, no bleeding
    n=np.asarray(o).astype(float);w=(np.asarray(m)>0).astype(float);ac=n*w[...,None];aw=w.copy();son=n.copy();dolu=w>0
    for r in (4,8,16,32,64,128,400):
        b=np.stack([np.asarray(Image.fromarray(ac[...,c].astype(np.float32),'F').resize((max(1,AW//r),max(1,AH//r)),Image.BOX).resize((AW,AH),Image.BILINEAR)) for c in range(3)],-1);bw=np.asarray(Image.fromarray(aw.astype(np.float32),'F').resize((max(1,AW//r),max(1,AH//r)),Image.BOX).resize((AW,AH),Image.BILINEAR));y=(~dolu)&(bw>.02);son[y]=(b/np.maximum(bw,1e-6)[...,None])[y];dolu|=y
    son[~dolu]=n[w>0].mean(0);o=Image.fromarray(np.clip(son,0,255).astype(np.uint8));b=io.BytesIO();o.save(b,'WEBP',quality=86,method=6);open(KOK+f'src/doku/{k}.webp','wb').write(b.getvalue());top+=len(b.getvalue());J.append(f"{k}:'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}'")
open(KOK+'src/kdoku.js','w').write('// Baked by t/pisir/ten.py from CC0 skins of MakeHuman: only head, neck and mouth\nconst KDOKU = {\n'+',\n'.join(J)+'\n};\n');print(len(J),'skins KB',top//1024)
