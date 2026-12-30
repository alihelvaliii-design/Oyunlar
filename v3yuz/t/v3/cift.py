# phone pictures before | after: python3 -I t/v3/cift.py out.jpg a0,a2 0,3,5 on,uc [scale] [y0 y1]
import sys,os;from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/../../o/';out,P,K,G=sys.argv[1],*[x.split(',') for x in sys.argv[2:5]];s=float(sys.argv[5]) if len(sys.argv)>5 else 1;y0,y1=(int(sys.argv[6]),int(sys.argv[7])) if len(sys.argv)>7 else (70,630)
W=390;h=y1-y0;o=Image.new('RGB',(W*len(P)*len(G),h*len(K)))
for r,k in enumerate(K):
  for g,q in enumerate(G):
    for i,p in enumerate(P):
      f=f'{D}{p}_{k}_{q}.png'
      if os.path.exists(f):o.paste(Image.open(f).convert('RGB').crop((0,y0,W,y1)),((g*len(P)+i)*W,r*h))
o.resize((int(o.width*s),int(o.height*s)),3).save(out,quality=88);print(o.size)
