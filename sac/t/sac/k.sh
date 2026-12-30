#!/bin/bash
# blind player: env as kor.js
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/sac && DSF=1 URL='http://localhost:8127/w/sac/dev.html?q=2' ${TAR:-../../t/tar.sh} timeout ${ZM:-560} node t/oyna.js ${1:-1280} ${2:-720} r_ t/sac/kor.js 2>&1 | cut -c1-420
