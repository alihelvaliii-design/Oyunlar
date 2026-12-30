#!/bin/bash
# calis.sh "query" W H prefix scenario [before]
cd "$(dirname $0)/../.."; Y=w/v3boyun/; [ "$6" ] && Y=; URL="http://localhost:8127/${Y}dev.html?$1" /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh timeout 170 node t/oyna.js $2 $3 $4 $5
