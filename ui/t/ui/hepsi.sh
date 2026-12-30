#!/bin/bash
# all five sizes one after the other; results in o/tur_*.txt
cd "$(dirname "$0")/../.."; export URL=${URL:-http://localhost:8127/w/ui/t/ui/dene.html}
for s in ${1:-1280x720 390x844 844x390 360x640 1920x1080}; do T=; case $s in 390x844|844x390|360x640) T=1;; esac; TOUCH=$T SIZE=$s t/tar.sh timeout 1500 node t/oyna.js ${s%x*} ${s#*x} t_ t/ui/tur.js > o/tur_$s.txt 2>&1; done
