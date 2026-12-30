# cut a box out of pictures and put them together: kirp.py out cols x0 y0 x1 y1 (shares) scale files
import sys;from PIL import Image
o,c=sys.argv[1],int(sys.argv[2]);b=[float(x) for x in sys.argv[3:7]];s=float(sys.argv[7]);L=[Image.open(f).convert('RGB') for f in sys.argv[8:]]
L=[i.crop((int(i.width*b[0]),int(i.height*b[1]),int(i.width*b[2]),int(i.height*b[3]))) for i in L];L=[i.resize((int(i.width*s),int(i.height*s)),Image.LANCZOS) for i in L]
w=max(i.width for i in L);h=max(i.height for i in L);g=Image.new('RGB',(w*c,h*((len(L)+c-1)//c)))
for k,i in enumerate(L):g.paste(i,((k%c)*w,(k//c)*h))
g.save(o,quality=90);print(g.size)
