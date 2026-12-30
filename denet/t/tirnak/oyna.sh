#!/bin/bash
# plays: t/tirnak/oyna.sh NAME ; TUR=klasik,… [TOUCH=1] W H DAG BITTI → o/NAME.txt, o/NAME.jpg
cd "$(dirname "$0")/../.."; P=$1_; rm -f o/$P*.png; URL='http://localhost:8127/w/makyaj/dev.html' ../../t/tar.sh timeout ${TO:-1500} node t/oyna.js ${W:-1280} ${H:-720} $P t/tirnak/oyun.js > o/$1.txt 2>&1; ls o/$P*.png >/dev/null 2>&1 && python3 -I t/grid.py o/$1.jpg ${COL:-3} ${SC:-.5} $(ls -tr o/$P*.png)
