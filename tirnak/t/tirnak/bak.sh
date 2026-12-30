# pictures of the hand alone → o/bak.jpg   usage: KIM=0,1 AC=a,b sh t/tirnak/bak.sh [columns]
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; rm -f o/p_*.png; URL='http://localhost:8127/w/tirnak/dev.html' ../../t/tar.sh timeout 300 node t/oyna.js ${W:-900} ${H:-760} p_ t/tirnak/bak1.js; python3 -I t/grid.py o/bak.jpg ${1:-2} ${S:-1} $(ls o/p_*.png)
