#!/bin/bash
# t/makyaj/oyna0.sh NAME scenario.js 'query' : plays without drawing, W H TOUCH → o/NAME.txt
cd "$(dirname "$0")/../.."; URL="http://localhost:8127/w/makyaj/dev.html$3" ../../t/tar.sh timeout ${TO:-900} node t/makyaj/oyna0.js ${W:-1280} ${H:-720} $1_ $2 > o/$1.txt 2>&1
