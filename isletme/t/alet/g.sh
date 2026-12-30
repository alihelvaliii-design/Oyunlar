#!/bin/bash
# t/alet/g.sh name ids size columns [don]: contact sheet o/name.jpg
cd "$(dirname "$0")/../.."; URL=${URL:-http://localhost:8127/w/alet/dev.html} AD=$1 ID=$2 N=$3 SUT=$4 DON=$5 ../../t/tar.sh timeout 400 node t/oyna.js 800 600 a_ t/alet/levha.js 2>&1 | cut -c1-${KES:-900}
