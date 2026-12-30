# contact sheet of icons: PYTHONPATH=o/py python3 t/alet/ikon3.py out.png [px] [zoom] [bench,…]
import sys,json,io,re,resvg_py
from PIL import Image,ImageDraw
out=sys.argv[1];px=int(sys.argv[2]) if len(sys.argv)>2 else 32;zo=int(sys.argv[3]) if len(sys.argv)>3 else 2;W=json.load(open('o/ikon3.json'));sec=sys.argv[4].split(',') if len(sys.argv)>4 else list(W)
W={k:W[k] for k in sec};n=max(len(v) for v in W.values());c=px*zo+26;im=Image.new('RGB',(n*c+60,len(W)*(c+8)),'#f6efe4');d=ImageDraw.Draw(im)
for j,(b,L) in enumerate(W.items()):
    d.text((3,j*(c+8)+10),b,fill='#1f3b39')
    for i,(k,s) in enumerate(L):
        s=re.sub(r'var\(--ik2,([^)]*)\)',r'\1',s).replace('currentColor','#1f3b39').replace('width="1em" height="1em"',f'width="{px}" height="{px}" xmlns="http://www.w3.org/2000/svg"')
        q=resvg_py.svg_to_bytes(svg_string=s);a=Image.open(io.BytesIO(bytes(q))).convert('RGBA').resize((px*zo,px*zo),Image.LANCZOS if zo<2 else Image.BICUBIC);im.paste(a,(60+i*c,j*(c+8)),a);d.text((60+i*c,j*(c+8)+px*zo-1),k[:11],fill='#555')
im.save(out)
