#!/bin/bash
# plays benches with real touch: t/sac/v3dok.sh prefix IS TUR KIM TOHUM [VAR=..]
cd "$(dirname "$0")/../.."; for a in "${@:6}"; do export "$a"; done
URL="http://localhost:8127/w/v3sac/dev.html?q=${Q:-0}" TOUCH=1 IS=$2 TUR=$3 KIM=$4 TOHUM=$5 FOTO=1 FT=1 $PWD/../../t/tar.sh timeout 600 node t/oyna.js 390 844 $1 t/v2/sacbot.js
