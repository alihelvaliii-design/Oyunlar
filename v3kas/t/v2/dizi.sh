#!/bin/bash
# dizi.sh name "env…" W H : one run in the background queue, log in o/<name>.log
cd "$(dirname "$0")/../.."; N=$1; shift
env $1 URL="http://localhost:8127/w/v2kas/dev.html?tohum=2&$4" timeout 900 ../../t/tar.sh timeout 150 node t/oyna.js $2 $3 ${N}_ ${5:-t/v2/kas1.js} >o/$N.log 2>&1; echo bitti >>o/$N.log
