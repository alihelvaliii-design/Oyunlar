#!/bin/bash
# t/v2/cek.sh prefix KIM [GOR] [q]: real pictures of faces into o/ (env WH, JSK, JSH, IS pass through)
cd "$(dirname "$0")/../.." && KIM=$2 GOR=${3:-on,uc,yan,yakin} URL="http://localhost:8127/w/v2yuz/dev.html?is=kas&kim=5&tohum=2&q=${4:-2}" timeout 900 ../../t/tar.sh node t/oyna.js 760 760 $1 t/v2/yuzler.js
