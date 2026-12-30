import sys
from PIL import Image
o,k,*f=sys.argv[1:];I=[Image.open(x).convert('RGB') for x in f];s=Image.new('RGB',(sum(i.width for i in I),max(i.height for i in I)));x=0
for i in I:s.paste(i,(x,0));x+=i.width
s.resize((int(s.width*float(k)),int(s.height*float(k)))).save(o,quality=90)
