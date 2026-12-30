#!/bin/bash
# t/v3/tel.sh prefix KIM [GOR] [q] [W H]
cd "$(dirname "$0")/../.." && KIM=$2 GOR=${3:-on} TOUCH=1 URL="http://localhost:8127/w/v3yuz/${SF:-dev}.html?is=kas&kim=5&tohum=2&q=${4:-0}" ../../t/tar.sh timeout 280 node t/oyna.js ${5:-390} ${6:-844} $1 t/v3/tel.js
