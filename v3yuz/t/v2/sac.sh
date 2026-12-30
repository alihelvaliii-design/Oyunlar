#!/bin/bash
# t/v2/sac.sh prefix "3:kas,8:kas" [more env as VAR=..]  → o/prefix*.png
cd "$(dirname "$0")/../.."; P=$1; export KL=$2; shift 2; env "$@" true; for a in "$@"; do export "$a"; done
URL="http://localhost:8127/w/v2sac/dev.html${Q:+?q=$Q}" DSF=${DSF:-2} timeout ${TO:-300} /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh node t/oyna.js ${W:-340} ${HH:-420} $P t/v2/sac.js
