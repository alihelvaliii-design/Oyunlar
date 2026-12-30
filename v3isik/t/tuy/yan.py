import sys
from PIL import Image
o,c,s,*L=sys.argv[1:];c=int(c);s=float(s);I=[Image.open(p).convert('RGB') for p in L];I=[i.resize((int(i.width*s),int(i.height*s)),Image.LANCZOS) for i in I];w=max(i.width for i in I);h=max(i.height for i in I);R=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for k,i in enumerate(I):R.paste(i,(k%c*w,k//c*h))
R.save(o,quality=90)
