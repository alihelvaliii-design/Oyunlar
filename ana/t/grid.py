# puts pictures side by side: python3 -I t/grid.py out.jpg columns scale a.png b.png …
import sys;from PIL import Image
o,c,s,L=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),[Image.open(f).convert('RGB') for f in sys.argv[4:]]
L=[i.resize((max(1,int(i.width*s)),max(1,int(i.height*s))),Image.LANCZOS) for i in L];w=max(i.width for i in L);h=max(i.height for i in L);r=(len(L)+c-1)//c;g=Image.new('RGB',(w*c,h*r))
for k,i in enumerate(L):g.paste(i,((k%c)*w,(k//c)*h))
g.save(o,quality=88);print(g.size)
