#!/bin/bash
# bot in the joined game; is:kim:tur list as arguments; pictures collected in o/s.jpg (cols, scale from C, O)
cd "$(dirname "$0")/../.."; rm -rf o/jj; mkdir -p o/jj; n=0
for a in "$@"; do IFS=: read i k t th <<<"$a"; n=$((n+1)); IS=$i KIM=$k TUR=$t TOHUM=${th:-1} ZOR=${ZOR:-.6} FOTO=1 SEN=t/sac/bot.js KES=${KES:-520} t/sac/j.sh ${W:-1100} ${H:-760} 4 .3 | grep "SON\|HATA\|ERR\|SENA"; for f in $(ls -tr o/j_*.png); do cp $f o/jj/$(printf %02d $n)_$(basename $f); done; done
python3 -I t/grid.py o/s.jpg ${C:-4} ${O:-.5} $(ls o/jj/*.png)
