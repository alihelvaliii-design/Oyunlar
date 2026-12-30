#!/bin/bash
# t/makyaj/is.sh '{"ad":…}' … : puts jobs into the queue and starts the session when none runs
cd "$(dirname "$0")/../.."; mkdir -p o/kuyruk; for j in "$@"; do n=$(date +%s%N); echo "$j" > o/kuyruk/$n.tmp; mv o/kuyruk/$n.tmp o/kuyruk/$n.json; done
exec 8>o/oturum.kilit; if flock -n 8; then setsid nohup ../../t/tar.sh node t/makyaj/oturum.js > o/oturum.txt 2>&1 & fi
