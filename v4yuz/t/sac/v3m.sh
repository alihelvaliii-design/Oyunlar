#!/bin/bash
# t/sac/v3m.sh out prefix "0:kesim,2:fon" on,cap,yan,arka [scale] [VAR=..]: pictures and one sheet o/out.jpg
cd "$(dirname "$0")/../.."; O=$1; P=$2; K=$3; A=$4; S=${5:-1}; shift 5; t/sac/v3.sh $P "$K" AC=$A "$@"; L=(); for k in ${K//,/ }; do for a in ${A//,/ }; do L+=(o/$P${k/:/_}_$a.png); done; done; n=$(echo $A | tr ',' '\n' | wc -l); python3 -I t/grid.py o/$O.jpg $n $S "${L[@]}"
