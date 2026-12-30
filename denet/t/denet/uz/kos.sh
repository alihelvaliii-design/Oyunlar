#!/bin/bash
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/denet; export URL=${URL:-http://localhost:8127/w/denet/dev.html}; /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh timeout ${TS:-900} node t/oyna.js 1366 768 uz_$1_ t/denet/uz/$1.js > o/uz_$1.log 2>&1; tail -c 300 o/uz_$1.log
