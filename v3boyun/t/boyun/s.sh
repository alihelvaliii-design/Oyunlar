#!/bin/bash
# s.sh prefix KIMS VIEWS q [before]: BEFORE = the tree at the root (state of the merge)
cd "$(dirname $0)/../.."; Y=w/v3boyun/; [ "$5" ] && Y=; KIM=$2 GOR=$3 URL="http://localhost:8127/${Y}dev.html?is=kas&kim=5&tohum=2&q=${4:-0}" /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh timeout 280 node t/oyna.js ${WHP:-400 400} $1 t/boyun/yuz.js
