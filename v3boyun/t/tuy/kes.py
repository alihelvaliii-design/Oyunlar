import sys
from PIL import Image
o,c,b,s,*L=sys.argv[1:];c=int(c);s=float(s);b=tuple(float(x) for x in b.split(','));I=[]
for p in L:
    i=Image.open(p).convert('RGB');W,H=i.size;i=i.crop((int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H)));I.append(i.resize((int(i.width*s),int(i.height*s)),Image.LANCZOS))
w,h=I[0].size;R=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for k,i in enumerate(I):R.paste(i,(k%c*w,k//c*h))
R.save(o,quality=90)
