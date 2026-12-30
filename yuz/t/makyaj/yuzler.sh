#!/bin/bash
# t/makyaj/yuzler.sh NAME COL 'LI json' : sheet o/NAME.jpg, W H DSF SC
cd "$(dirname "$0")/../.."; PRE=$1 COL=$2 LI=$3 SC=${SC:-.45} DSF=${DSF:-2} URL=${SAYFA:-http://localhost:8127/w/makyaj/dev.html} ../../t/tar.sh timeout ${TO:-900} node t/oyna.js ${W:-620} ${H:-700} x_ t/makyaj/yuzler.js > o/$1.txt 2>&1
