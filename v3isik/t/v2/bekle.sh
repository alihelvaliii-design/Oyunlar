#!/bin/bash
# waits until all the given output files hold the end mark of a run (or 9 min)
for i in $(seq 110); do ok=1; for f in "$@"; do grep -q "HATA\|SENARYO" $f 2>/dev/null || ok=0; done; [ $ok = 1 ] && break; sleep 5; done; for f in "$@"; do echo "== $f"; cat $f; done
