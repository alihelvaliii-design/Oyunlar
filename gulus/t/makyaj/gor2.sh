#!/bin/bash
# t/makyaj/gor2.sh W H "KIM IS LOOKS" … : plays in parallel, prints only what is not full. Q=2 TOUCH= SON=1
cd "$(dirname "$0")/../.."; W=$1; H=$2; shift 2; for c in "$@"; do set -- $c; (URL="http://localhost:8127/w/makyaj/dev.html?q=${Q:-2}" AYR=1 KIM=$1 IS=$2 B=$3 ../../t/tar.sh timeout 590 node t/oyna.js $W $H m$1_ t/makyaj/oyun.js 2>&1 | grep -E "${G:-PUAN|HATA|SENARYO|PAGEERR|Error|\[0\.[0-8]}" | cut -c1-600) & done; wait
