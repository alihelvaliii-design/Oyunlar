#!/bin/bash
# k.sh N [timeout s] < code : gives command N and waits
D=/tmp/claude-0/s/258112302976/scratchpad/kuafor/w/denet/t/denet/uz/cmd; mkdir -p $D; cat > $D/$1.js; touch $D/$1.js.ok; for ((i=0;i<${2:-570}*2;i++)); do [ -f $D/$1.bitti ] && break; sleep .5; done; [ -f $D/$1.bitti ] || echo SÜRÜYOR; cat $D/$1.txt 2>/dev/null
