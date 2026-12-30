#!/bin/bash
# two whole days in the joined game at the sizes given, one after the other: t/ui/boylar.sh 390x844 844x390 …  (RES=pictures); upright and lying phones by touch
cd "$(dirname "$0")/../.."; for s in "$@"; do w=${s%x*}; h=${s#*x}; T=; [ $w -lt 1000 ] && T=1; URL=${URL:-http://localhost:8127/w/ui/dev.html} TOUCH=$T DSF=${DSF:-1} ../../t/tar.sh timeout 1200 node t/oyna.js $w $h g${w}_ t/ui/gun.js 2>&1 | cut -c1-400; done
