#!/bin/bash
# t/v2/kor.sh job people skill(.4|1) out [page]   sloppy or careful player who sees only the screen
cd "$(dirname "$0")/../.."; export IS=$1 KIM=$2 BECERI=$3 LOGA=1 SABIR=${SABIR:-12}
URL="http://localhost:8127/w/v2sac/${5:-dev}.html?is=$1&kim=5&q=0" timeout ${TO:-560} ../../t/tar.sh node t/oyna.js 760 560 $4_ t/v2/kor.js > o/$4.txt 2>&1
