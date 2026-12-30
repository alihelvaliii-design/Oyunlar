#!/bin/bash
# t/sac/v3.sh prefix "3:kas,8:kas" [VAR=..]  → o/prefix*.png  (Q=0|1|2, AC=on,cap,yan,arka)
cd "$(dirname "$0")/../.."; P=$1; export KL=$2; shift 2; for a in "$@"; do export "$a"; done
URL="http://localhost:8127/w/v3sac/dev.html?q=${Q:-0}" DSF=${DSF:-1.5} timeout ${TO:-400} /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh node t/oyna.js ${W:-340} ${HH:-420} $P t/v2/sac.js
