#!/bin/bash
# t/yuz/hizli.sh prefix list W H columns → o/<p>hizli.jpg, no browser
cd "$(dirname "$0")/../.." && read w h n < <(node t/yuz/hizli.js o/ham/c.raw $2 ${3:-300} ${4:-350} ${5:-6}) && python3 -I -c "
from PIL import Image;Image.frombytes('RGB',($w,$h),open('o/ham/c.raw','rb').read()).save('o/$1hizli.jpg',quality=90)" && echo $n
