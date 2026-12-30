#!/bin/bash
# kirp.sh name x y w h scale : crop in css px (DSF 2)
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/denet/o; python3 -I -c "
from PIL import Image;import sys
n,x,y,w,h,s=sys.argv[1],*map(float,sys.argv[2:]);i=Image.open('dt_'+n+'.png');k=2;c=i.crop([int(x*k),int(y*k),int((x+w)*k),int((y+h)*k)]);c.resize((int(c.width*s),int(c.height*s)),3).convert('RGB').save('dt_crop.png')" "$@"
