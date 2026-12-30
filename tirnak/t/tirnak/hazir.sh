# joins the parts of the source: src/tirnak.js is what the game loads; parts live in t/tirnak/p*.js
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak && cat t/tirnak/p1.js t/tirnak/p2.js t/tirnak/p3.js t/tirnak/p4.js t/tirnak/p5.js t/tirnak/p6.js t/tirnak/p7.js t/tirnak/p8.js > src/tirnak.js && node --check src/tirnak.js && python3 -I build.py
