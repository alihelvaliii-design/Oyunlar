# usage: TUR=klasik,french GOR=el,dort W=1280 H=720 sh t/tirnak/ac.sh columns scale → o/ac.jpg
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; rm -f o/r_*.png; URL='http://localhost:8127/w/tirnak/${SAYFA:-dev}.html'${Q:-} ../../t/tar.sh timeout 500 node t/oyna.js ${W:-1100} ${H:-800} r_ ${SC:-t/tirnak/ac.js}; python3 -I t/grid.py o/${O:-ac}.jpg ${1:-2} ${2:-.8} $(ls o/r_*.png)
