# sheet: yan.py out x0 y0 x1 y1 scale cols pictures…
import sys
from PIL import Image
a=sys.argv;b=tuple(int(v) for v in a[2:6]);s=float(a[6]);c=int(a[7]);I=[Image.open(f).convert('RGB').crop(b) for f in a[8:]]
w,h=int((b[2]-b[0])*s),int((b[3]-b[1])*s);o=Image.new('RGB',(w*c,h*-(-len(I)//c)))
for i,m in enumerate(I):o.paste(m.resize((w,h)),(i%c*w,i//c*h))
o.save(a[1])
