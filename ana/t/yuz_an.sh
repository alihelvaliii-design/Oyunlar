#!/bin/bash
# face sheet from the joined tree: t/yuz_an.sh prefix W H
cd "$(dirname "$0")/.." && URL="${URL:-http://localhost:8127/dev.html}" BEK=${BEK:-200} t/tar.sh timeout ${SURE:-560} node t/oyna.js ${2:-660} ${3:-740} $1 t/yuz/deney.js
