#!/bin/bash
# the washing bench from its five views, without UI: yik.sh name kim [query]
A='[["e","const s=document.createElement(\"style\");s.textContent=\"body>*:not(canvas){display:none!important}\";document.head.append(s)"],["t",1.5],["s",0]'; for i in 1 2 3 4; do A="$A,[\"e\",\"SAHNE.gorus(SAHNE.K.G[$i].id,1)\"],[\"t\",.2],[\"s\",$i]"; done
"$(dirname "$0")/a.sh" 960 640 $1 3 .7 "is=yikama&kim=$2&tohum=1$3" "$A,[\"e\",\"$4\"],[\"t\",.2],[\"s\",5]]"
