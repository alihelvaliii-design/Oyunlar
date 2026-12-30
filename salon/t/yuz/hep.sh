#!/bin/bash
# o/hep.html: our tree together with the present state of the other teams (copies in o/ek), only for looking
cd "$(dirname "$0")/../.."; mkdir -p o/ek; W=..; python3 -I build.py >/dev/null
for p in alet:alet alet:snd sac:sac kas:kas makyaj:makyaj tirnak:tirnak_veri tirnak:tirnak beden:beden_veri beden:beden salon:salon ui:ui; do t=${p%%:*}; m=${p##*:}; f=$W/$t/src/$m.js; rm -f o/ek/$m.js; [ -f $f ] && cp $f o/ek/$m.js && { node --check o/ek/$m.js 2>/dev/null || { echo "syntax $m"; rm o/ek/$m.js; }; }; done
python3 -I - <<'P'
import os,re
s=open('dev.html').read();M='core kafa_veri kdoku kafa isik kisiler alet snd sac kas makyaj tirnak_veri tirnak beden_veri beden salon sahne isletme halk ui'.split()
skip=os.environ.get('YOK','').split(',')
t=''.join(f'<script src="../src/{m}.js"></script>\n' if os.path.exists(f'src/{m}.js') else f'<script src="ek/{m}.js"></script>\n' for m in M if (os.path.exists(f'src/{m}.js') or os.path.exists(f'o/ek/{m}.js')) and m not in skip)
s=re.sub(r'(<script src="src/[a-z_]+\.js"></script>\n)+',lambda m:t,s).replace('src="three.min.js"','src="../three.min.js"');open('o/hep.html','w').write(s);print(t.count('script src'),[m for m in M if os.path.exists(f'o/ek/{m}.js')])
P
