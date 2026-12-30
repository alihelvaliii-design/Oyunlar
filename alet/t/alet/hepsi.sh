#!/bin/bash
# all benches: t/alet/hepsi.sh "kas sakal" [kim]
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/alet
for i in $1; do IS=$i URL="http://localhost:8127/w/alet/dev.html?is=$i&kim=${2:-1}&tohum=2&serbest" /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh timeout 560 node t/oyna.js ${EN:-1280} ${BOY:-720} pre_ t/alet/oyun.js > o/oy_$i.txt 2>&1 & done; wait
