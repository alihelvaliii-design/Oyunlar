#!/bin/bash
# opens all ten benches: t/tezler.sh W H prefix [extra query]
cd "$(dirname "$0")/.."; W=${1:-1280} H=${2:-720} P=${3:-tz_} EK=$4 S=t/tez.js
go(){ URL="http://localhost:8127/dev.html?is=$1&kim=$2&tohum=$3${EK}" t/tar.sh timeout 400 node t/oyna.js $W $H ${P}$1_ $S > o/${P}$1.txt 2>&1; }
go kas 1 2 & go kesim 0 2 & go sakal 21 2 & go yikama 3 1 & go fon 2 1 & go makyaj 5 2 & go tirnak 6 2 & go boya 8 1 & go cilt 9 1 & go tuy 5 2 & go topuz 4 1 & wait
for k in kas kesim sakal yikama fon makyaj tirnak boya cilt tuy topuz; do echo "== $k"; cut -c1-700 o/${P}$k.txt; done
