#!/bin/bash
# my module on the newest head of team yuz (read only): t/makyaj/ortak.sh
cd "$(dirname "$0")/../.."; python3 -I build.py >/dev/null; sed 's#src/kafa.js#../yuz/src/kafa.js#; s#src/kafa_veri.js#../yuz/src/kafa_veri.js#; s#src/kdoku.js#../yuz/src/kdoku.js#; s#src/isik.js#../yuz/src/isik.js#; s#<head>#<head><base href="/w/makyaj/">#' dev.html > o/ortak.html
URL='http://localhost:8127/w/makyaj/o/ortak.html?q=2' ../../t/tar.sh timeout 590 node t/oyna.js ${W:-640} ${H:-760} o_ t/makyaj/${1:-ortak}.js 2>&1 | cut -c1-400
