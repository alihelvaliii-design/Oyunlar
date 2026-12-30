#!/bin/bash
# c.sh name < code : sends a command and waits for the answer
D=$(dirname $0)/cmd; cat > $D/$1.tmp; mv $D/$1.tmp $D/$1.js; for i in $(seq 1 2300); do [ -f $D/$1.js.out ] && { cat $D/$1.js.out; rm $D/$1.js.out; exit; }; sleep .25; done; echo WAIT
