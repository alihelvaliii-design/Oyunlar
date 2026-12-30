#!/bin/bash
# k.sh name W H "query" scenario-file : one play, log to o/<name>.log and to the screen
cd "$(dirname "$0")/../.."; N=$1; URL="http://localhost:8127/w/v3kas/dev.html?$4" SF=$5 timeout 3000 ../../t/tar.sh timeout ${SURE:-170} node t/oyna.js $2 $3 ${N}_ t/v3/el.js 2>&1 | tee ../../o/$N.log
