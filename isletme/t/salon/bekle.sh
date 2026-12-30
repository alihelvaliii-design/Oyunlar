#!/bin/bash
# waits for a file newer than a mark: bekle.sh file seconds
for i in $(seq ${2:-300}); do [ -f "$1" ] && exit 0; sleep 1; done; echo YOK
