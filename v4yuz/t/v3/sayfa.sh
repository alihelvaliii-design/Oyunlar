#!/bin/bash
# real pictures without a bench (head and hair), q2: t/v3/sayfa.sh prefix KIM [GOR] [q]   env SF=dev_eski WH=400x460
cd "$(dirname "$0")/../.." && KIM=$2 GOR=${3:-on,uc} WH=${WH:-400x460} URL="http://localhost:8127/w/v3yuz/${SF:-dev}.html?is=kas&kim=5&tohum=2&q=${4:-2}" ../../t/tar.sh timeout 400 node t/oyna.js 560 560 $1 t/v2/yuzler.js
