#!/bin/bash
# saves every ten minutes for two hours (stops when .yer/dur exists)
cd "$(dirname "$0")/.."; for i in $(seq 1 11); do [ -f .yer/dur ] && exit 0; t/kaydet.sh 2>&1 | grep -v "^remote\|warning\|fatal: expected" | tail -2; sleep 600; done
