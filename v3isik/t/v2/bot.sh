#!/bin/bash
# t/v2/bot.sh prefix job person [VAR=..]
cd "$(dirname "$0")/../.."; P=$1; export IS=$2 KIM=$3; shift 3; for a in "$@"; do export "$a"; done
URL="http://localhost:8127/w/v2sac/dev.html?is=$IS&kim=5&q=0" timeout 560 ../../t/tar.sh node t/oyna.js ${W:-420} ${HH:-420} $P t/v2/sacbot.js
