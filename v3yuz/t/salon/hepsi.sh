#!/bin/bash
# page with the newest files of all trees round our own salon.js and halk.js → hepsi.html (tests only, not committed)
cd "$(dirname "$0")/../.."; W=..; y() { [ -f $W/$1/src/$2 ] && echo "<script src=\"/w/$1/src/$2\"></script>"; }
{ sed '/<script/,$d' dev.html; echo '<script src="three.min.js"></script><script src="src/core.js"></script>'; y yuz kafa_veri.js; y yuz kdoku.js; y yuz kafa.js; y yuz isik.js; y yuz kisiler.js; y sac sac.js; y kas kas.js; y beden beden_veri.js; y beden beden.js; y alet alet.js; y alet snd.js; [ -n "$TAM" ] && { y makyaj makyaj.js; y tirnak tirnak_veri.js; y tirnak tirnak.js; }
echo '<script src="src/salon.js"></script><script src="src/sahne.js"></script><script src="src/isletme.js"></script><script src="src/halk.js"></script><script>SAHNE.kur();</script></body></html>'; } > hepsi.html
