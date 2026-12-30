#!/bin/bash
# oy.sh < command text
D=/tmp/claude-0/s/258112302976/scratchpad/kuafor/w/denet/t/denet/k; N=$(printf %04d $(( $(ls $D/*.js 2>/dev/null | wc -l)+1 ))); cat > $D/$N.t; mv $D/$N.t $D/$N.js; for i in $(seq 2900); do [ -f $D/$N.out ] && { cat $D/$N.out; exit; }; sleep .2; done; echo ZAMAN
