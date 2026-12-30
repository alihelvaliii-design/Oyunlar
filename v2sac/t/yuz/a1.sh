#!/bin/bash
# t/yuz/a1.sh prefix ids views WxH [columns] : sheet o/<p>portre.jpg
cd "$(dirname "$0")/../.." && KIM=$2 G=$3 WH=$4 SUT=${5:-6} DSF=${DSF:-2} BEK=1200 URL="${URL:-http://localhost:8127/w/yuz/dev.html}" ../../t/tar.sh timeout ${T:-900} node t/oyna.js 640 640 $1 t/yuz/portre.js 2>&1 | cut -c1-300
