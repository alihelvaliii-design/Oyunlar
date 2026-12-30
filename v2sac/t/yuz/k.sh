#!/bin/bash
# t/yuz/k.sh prefix scenario [W H]  runs one of our scenarios
cd "$(dirname "$0")/../.." && URL="${URL:-http://localhost:8127/w/yuz/dev.html}" BEK=${BEK:-200} ../../t/tar.sh timeout ${SURE:-560} node t/oyna.js ${3:-700} ${4:-800} $1 t/yuz/$2.js
