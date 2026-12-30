# crops: python3 -I kes.py out.jpg cols scale x0 y0 x1 y1 files…
import sys;from PIL import Image
o,c,s=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]);B=tuple(map(int,sys.argv[4:8]));L=[Image.open(f).convert('RGB').crop(B) for f in sys.argv[8:]];L=[i.resize((int(i.width*s),int(i.height*s)),Image.LANCZOS) for i in L];w,h=L[0].size;g=Image.new('RGB',(w*c,h*((len(L)+c-1)//c)))
for k,i in enumerate(L):g.paste(i,((k%c)*w,(k//c)*h))
g.save(o,quality=90)
