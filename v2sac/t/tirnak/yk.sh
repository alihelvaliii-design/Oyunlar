# LI=9:kedi:0:orta+bas bash t/tirnak/yk.sh columns scale out
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; n=${3:-yk}; rm -f o/${n}_*.png; DSF=${DSF:-2} URL="http://localhost:8127/w/tirnak/dev.html?is=tirnak&kim=9${Q}" ../../t/tar.sh timeout 560 node t/oyna.js ${W:-480} ${H:-420} ${n}_ t/tirnak/yk.js | cut -c1-500; python3 -I t/grid.py o/$n.jpg ${1:-3} ${2:-.7} $(ls o/${n}_*.png)
