# starts tur1.sh in the background, waits up to 9.5 min for its end: LI=… bash t/tirnak/arka.sh columns scale name
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak; rm -f o/$3.log; nohup bash t/tirnak/tur1.sh $1 $2 $3 > o/$3.log 2>&1 &
