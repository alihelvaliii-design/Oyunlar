#!/bin/bash
# kr.sh name x0 y0 x1 y1 scale
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/denet; python3 -I -c "
from PIL import Image
import sys
n,a,b,c,d,s=sys.argv[1:];a,b,c,d,s=int(a),int(b),int(c),int(d),float(s)
i=Image.open('o/'+n+'.png').convert('RGB').crop((a,b,c,d));i.resize((int(i.width*s),int(i.height*s)),Image.LANCZOS).save('o/c1.png')" "$@"
