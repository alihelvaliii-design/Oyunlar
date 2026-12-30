#!/bin/bash
# two runs side by side: t/v2/kiyas.sh out.jpg cols scale prefixA "people" prefixB "people" [VAR=..]
cd "$(dirname "$0")/../.."; O=$1 C=$2 S=$3 A=$4 LA=$5 B=$6 LB=$7; shift 7; rm -f o/$A*.png o/$B*.png
t/v2/sac.sh $A $LA "$@" & t/v2/sac.sh $B $LB "$@" & wait; python3 -I t/grid.py $O $C $S o/$A*.png o/$B*.png
