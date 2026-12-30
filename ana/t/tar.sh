#!/bin/bash
# one of three browser places for all teams: t/tar.sh timeout 100 node t/oyna.js …
L=/tmp/claude-0/s/258112302976/scratchpad/kuafor/.yer; mkdir -p $L
while :; do for i in 1 2 3; do exec 9>$L/$i; if flock -n 9; then "$@"; exit $?; fi; done; sleep 1; done
