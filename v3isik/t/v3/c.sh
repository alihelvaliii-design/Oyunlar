#!/bin/bash
# t/v3/c.sh prefix KIM GOR q page W H
cd "$(dirname "$0")/../.." && KIM=$2 GOR=${3:-i} URL="http://localhost:8127/w/v3isik/${5:-dev}.html?is=kas&kim=5&tohum=2&q=${4:-0}" DSF=${DSF:-1.5} ../../t/tar.sh timeout 400 node t/oyna.js ${6:-390} ${7:-844} $1 t/v3/isik.js
