#!/bin/bash
# kos.sh name "query" W H scenario [env…]: one run of this copy, log o/name.log
cd "$(dirname "$0")/../.."; N=$1 Q=$2 W=$3 H=$4 S=$5; shift 5
env "$@" URL="http://localhost:8127/w/v3don/dev.html?$Q" ../../t/tar.sh timeout ${SN:-300} node t/oyna.js $W $H ${N}_ $S >o/$N.log 2>&1; cat o/$N.log
