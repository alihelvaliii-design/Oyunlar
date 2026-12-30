#!/bin/bash
# whole cast with the modules of the others if they exist: t/yuz/cast.sh prefix "KIM" cols WxH
R=/tmp/claude-0/s/258112302976/scratchpad/kuafor/w; e=""; for m in sac kas makyaj; do f=$R/$m/src/$m.js; [ -f $f ] && { cp $f /tmp/claude-0/s/258112302976/scratchpad/ek_$m.js; node --check /tmp/claude-0/s/258112302976/scratchpad/ek_$m.js 2>/dev/null && [ "$m" != makyaj ] && e=$e,/tmp/claude-0/s/258112302976/scratchpad/ek_$m.js; }; done
EK=${e#,} KIM=$2 SUT=$3 WH=$4 "$(dirname "$0")/k.sh" $1 sayfa 900 700
