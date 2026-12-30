# crops: kes.py out.jpg columns width x0,y0,x1,y1 a.png …   (crop in parts of the picture)
import sys;from PIL import Image
o,c,w,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),[float(v) for v in sys.argv[4].split(',')];L=[]
for f in sys.argv[5:]:
    i=Image.open(f).convert('RGB');i=i.crop((int(b[0]*i.width),int(b[1]*i.height),int(b[2]*i.width),int(b[3]*i.height)));L.append(i.resize((w,int(i.height*w/i.width)),Image.LANCZOS))
h=L[0].height;r=(len(L)+c-1)//c;g=Image.new('RGB',(w*c,h*r))
for k,i in enumerate(L):g.paste(i,((k%c)*w,(k//c)*h))
g.save(o,quality=90);print(g.size)
