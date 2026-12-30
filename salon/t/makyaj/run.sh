#!/bin/bash
# t/makyaj/run.sh scenario W H prefix  (env goes through; Q=2)
cd "$(dirname "$0")/../.."; URL="http://localhost:8127/w/makyaj/dev.html?q=${Q:-2}" ../../t/tar.sh timeout 590 node t/oyna.js ${2:-900} ${3:-900} ${4:-m_} t/makyaj/$1.js 2>&1 | cut -c1-${N:-1200}
