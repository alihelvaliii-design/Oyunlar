# sheet: sayfa.py out.jpg scale "pre1,pre2" "id1,id2" "p,k"  -> one column per person and view, one row per prefix
import sys;from PIL import Image,ImageDraw
o,s,P,I,G=sys.argv[1],float(sys.argv[2]),sys.argv[3].split(','),sys.argv[4].split(','),sys.argv[5].split(',');import os
R=[[f'o/{p}{i.replace(":","-")}_{g}.png' for i in I for g in G] for p in P];a=Image.open(next(f for r in R for f in r if os.path.exists(f)));w,h=int(a.width*s),int(a.height*s);S=Image.new('RGB',(w*len(R[0]),h*len(R)))
for y,r in enumerate(R):
    for x,f in enumerate(r):
        if os.path.exists(f): S.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),(x*w,y*h))
S.save(o,quality=93);print(S.size)
