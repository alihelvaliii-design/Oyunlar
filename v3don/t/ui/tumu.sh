#!/bin/bash
# all click tests of the joined page: t/ui/tumu.sh prefix ; results o/<prefix>_*.txt
cd "$(dirname "$0")/../.."; P=$1; export URL=http://localhost:8127/dev.html
go(){ n=$1 w=$2 h=$3; shift 3; env "$@" t/tar.sh timeout 1500 node t/oyna.js $w $h ${P}_${n}_$w t/ui/$n.js > o/${P}_${n}_$w.txt 2>&1; }
go gun 1280 720 & go gun 390 844 TOUCH=1 & go gun 844 390 TOUCH=1 & go gun 360 640 TOUCH=1 & go gun 1920 1080 & go ek3 1280 720 & go ek 1280 720 & go ek2 390 844 TOUCH=1 & go iki 1280 720 & go r3 1280 720 & go isler 1280 720 & go isler 390 844 TOUCH=1 & wait
for f in o/${P}_*.txt; do echo "== $f"; tail -n 6 $f | cut -c1-500; done
