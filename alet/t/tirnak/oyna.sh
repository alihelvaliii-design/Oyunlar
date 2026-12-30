# plays: TUR=klasik,… [TOUCH=1] W H → prints points, o/oyun.jpg
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; rm -f o/y_*.png; URL='http://localhost:8127/w/tirnak/dev.html' ../../t/tar.sh timeout 560 node t/oyna.js ${W:-1280} ${H:-720} y_ t/tirnak/oyun.js; python3 -I t/grid.py o/oyun.jpg ${1:-3} ${2:-.5} $(ls -tr o/y_*.png)
