#!/bin/bash
# t/kas/s.sh W H prefix scenario 'query'   (TOUCH=1, KIM=…)
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/kas; URL="http://localhost:8127/w/kas/${SAYFA:-dev.html}$5" /tmp/claude-0/s/258112302976/scratchpad/kuafor/t/tar.sh timeout ${ZAMAN:-500} node t/oyna.js $1 $2 $3 t/kas/$4
