#!/bin/bash
# t/yuz/h.sh prefix list W H columns : fast sheet with captions (text after # in the list)
cd "$(dirname "$0")/../.." && sed 's/#.*//' $2 > o/_l.txt && t/yuz/hizli.sh $1 o/_l.txt ${3:-190} ${4:-225} ${5:-12} && python3 -I - $1 $2 ${3:-190} ${4:-225} ${5:-12} <<'P'
import sys
from PIL import Image,ImageDraw
p,l,w,h,c=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:6]);f='o/'+p+'hizli.jpg';im=Image.open(f);d=ImageDraw.Draw(im)
for i,s in enumerate(x for x in open(l).read().split('\n') if x):
  if '#' in s:d.text((i%c*w+3,i//c*h+2),s.split('#')[1],fill='white')
im.save(f,quality=90)
P
