#!/bin/bash
# t/v2/k.sh W H prefix scenario [query]   (phone when W<900) one browser run on this tree
cd "$(dirname "$0")/../.."; [ "$1" -lt 900 ] && export TOUCH=1
export URL="http://localhost:8127/w/v2dokun/dev.html?${5:-is=kas&kim=5&tohum=2}"; exec timeout 1500 ../../t/tar.sh timeout ${SN:-200} node t/oyna.js $1 $2 $3 $4
