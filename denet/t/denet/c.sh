#!/bin/bash
D=/tmp/claude-0/s/258112302976/scratchpad/kuafor/w/denet/t/denet/${CMD:-cmd}; n=$(date +%s%N); cat > $D/$n.tmp; mv $D/$n.tmp $D/$n.js; for i in $(seq 1 5700); do [ -f $D/$n.js.out ] && { cat $D/$n.js.out; exit; }; sleep .1; done; echo TIMEOUT
