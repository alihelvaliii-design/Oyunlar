# LI=person:kind:view[:0] W H DSF sh t/tirnak/tur1.sh columns scale out → o/out.jpg
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; n=${3:-tur}; rm -f o/${n}_t*.png; DSF=${DSF:-2} URL="http://localhost:8127/w/tirnak/dev.html" ../../t/tar.sh timeout ${SN:-560} node t/oyna.js ${W:-640} ${H:-560} ${n}_ t/tirnak/tur1.js; python3 -I t/grid.py o/$n.jpg ${1:-2} ${2:-.8} $(ls o/${n}_t*.png)
