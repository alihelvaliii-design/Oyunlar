# two clay sheets column by column: old new | old new   python3 -I t/v3/yan2.py a.jpg b.jpg out.jpg W H cols scale
import sys;from PIL import Image
a,b=[Image.open(x) for x in sys.argv[1:3]];W,H,C=map(int,sys.argv[4:7]);n=min(a.height,b.height)//H;o=Image.new('RGB',(W*C*2,H*n))
for r in range(n):
  for c in range(C):
    for i,q in enumerate((a,b)):o.paste(q.crop((c*W,r*H,c*W+W,r*H+H)),((c*2+i)*W,r*H))
s=float(sys.argv[7]);o.resize((int(o.width*s),int(o.height*s)),3).save(sys.argv[3],quality=88)
