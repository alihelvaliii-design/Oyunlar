#!/bin/bash
# t/beden/kos.sh W H scenario prefix : runs a scenario of this folder
cd "$(dirname "$0")/../.."; URL="${URL:-http://localhost:8127/w/beden/dev.html}" /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh timeout 560 node t/oyna.js $1 $2 "$4" t/beden/$3.js 2>&1 | cut -c1-900
