#!/bin/bash
# last look at the joined page, everything by real touch: t/kabul.sh prefix ; results o/<prefix>_*.txt
cd "$(dirname "$0")/.."; P=$1; B=http://localhost:8127/dev.html; rm -f o/$P.bitti
go(){ n=$1 w=$2 h=$3 q=$4 s=$5; shift 5; env TOUCH=1 URL="$B?$q" "$@" t/tar.sh timeout 900 node t/oyna.js $w $h ${P}_${n}_ $s > o/${P}_$n.txt 2>&1; }
go agda 390 844 "is=kas&kim=5&tohum=2&q=0" t/v3/el.js SF=t/v3/b6.js &
go hepsi 390 844 "is=kas&kim=5&tohum=2&q=0&serbest=1" t/v3/el.js SF=t/v3/f1.js &
go cimbiz 390 844 "is=kas&kim=1&tohum=2&q=0" t/v2/dene1.js AL=jilet,cimbiz &
go don 390 844 "q=0" t/v3/don2.js J=kas:5,kesim:5,sakal:21 &
go eski1 390 844 "q=2" t/v3/eskioku.js IDS=sakal,kesim,gece &
go eski2 390 844 "q=2" t/v3/eskioku.js IDS=makyaj,topuz,agda &
go ilk 390 844 "q=0" t/v3/ilk.js &
B=http://localhost:8127/dev.html; go gun1 390 844 "" t/ui/gun.js &
go gun2 1280 720 "" t/ui/gun.js TOUCH= &
wait; touch o/$P.bitti
