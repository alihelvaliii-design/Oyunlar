# joins pictures of t/v2/yuzler.js: python3 -I t/v2/dizi.py out.jpg scale "prefix[,prefix2]" "kims" "views"  (one row of views for each person and prefix; T=1 persons as columns)
import sys,os
from PIL import Image,ImageDraw
o,s,pr,km,gr=sys.argv[1:6];s=float(s);pr=pr.split(',');km=km.split(',');gr=gr.split(',');sut=int(sys.argv[6]) if len(sys.argv)>6 else 0
L=[(p,k,g) for k in km for p in pr for g in gr] if not sut else [(p,k,g) for g in gr for i in range(0,len(km),sut) for p in pr for k in km[i:i+sut]]
n=sut or len(gr)*(len(pr) if len(sys.argv)>7 else 1);im=None
for i,(p,k,g) in enumerate(L):
  f=f'o/{p}{k}_{g}.jpg'
  if not os.path.exists(f): continue
  a=Image.open(f).convert('RGB');a=a.resize((int(a.width*s),int(a.height*s)),Image.LANCZOS)
  if im is None: im=Image.new('RGB',(a.width*n,a.height*((len(L)+n-1)//n)))
  im.paste(a,(i%n*a.width,i//n*a.height));ImageDraw.Draw(im).text((i%n*a.width+4,i//n*a.height+3),p+k,fill='yellow')
im.save(o,quality=90);print(im.size)
