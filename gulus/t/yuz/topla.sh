#!/bin/bash
# t/yuz/topla.sh jobs.json [timeout]: many scenarios in one browser place
cd "$(dirname "$0")/../.." && IS=$1 DSF=${DSF:-2} URL=http://localhost:8127/w/yuz/t/yuz/bos.html BEK=10 ../../t/tar.sh timeout ${2:-1500} node t/oyna.js 500 500 x_ t/yuz/topla.js
