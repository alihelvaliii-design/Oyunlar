#!/bin/bash
# a private joined copy of the game in o/b (reads the newest files of the other teams): http://localhost:8127/w/beden/o/b/dev.html
B="$(cd "$(dirname "$0")/../.." && pwd)"; W="$B/.."; O=$B/o/b; mkdir -p $O/src; cp $B/build.py $B/three.min.js $O/; cp $B/src/*.js $B/src/shell.html $O/src/
for x in "yuz kafa.js kafa_veri.js kdoku.js isik.js kisiler.js" "sac sac.js" "kas kas.js" "makyaj makyaj.js" "tirnak tirnak.js tirnak_veri.js" "salon salon.js halk.js" "alet alet.js snd.js" "ui ui.js isletme.js shell.html"; do set -- $x; t=$1; shift; for f in "$@"; do [ -f $W/$t/src/$f ] && if [[ $f != *.js ]] || node --check $W/$t/src/$f 2>/dev/null; then cp $W/$t/src/$f $O/src/; else echo "not ready $t/$f"; fi; done; done; cd $O && python3 -I build.py
