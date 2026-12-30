# every wish once; log in o/hepsi_$1.log  (args: name W H touch wishes…)
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; n=$1 w=$2 h=$3 t=$4; shift 4; : > o/hepsi_$n.log
for x in "$@"; do URL=http://localhost:8127/w/tirnak/dev.html env ${t:+TOUCH=$t} TUR=$x ../../t/tar.sh timeout 900 node t/oyna.js $w $h h${n}_ t/tirnak/oyun.js 2>&1 | grep -v İstenen | cut -c1-420 >> o/hepsi_$n.log; done; echo BITTI >> o/hepsi_$n.log
