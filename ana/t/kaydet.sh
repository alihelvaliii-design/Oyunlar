#!/bin/bash
# interim save: snapshots ana and every w/<team> into branch kuafor-yapim of the site repository (own clone in .save). No raw/, ref/, o/
K=$(cd "$(dirname "$0")/.." && pwd); H=$K/.save; U=https://github.com/alihelvaliii-design/Oyunlar.git; B=kuafor-yapim
exec 8>$K/.yer/kaydet; flock -n 8 || exit 0
if [ ! -d $H/.git ]; then git init -q -b $B $H; git -C $H remote add origin $U; git -C $H fetch -q origin $B 2>/dev/null && git -C $H reset -q --hard FETCH_HEAD; fi
al(){ rm -rf "$H/$2"; mkdir -p "$H/$2"; tar -C "$1" --exclude='*.png' --exclude='*.jpg' --exclude='*.webp' -cf - src t $(cd "$1"; ls -d KUAFOR.md build.py 2>/dev/null) | tar -C "$H/$2" -xf -; [ -d "$1/icons" ] && cp -r "$1/icons" "$H/$2/"; return 0; }
al $K ana; for w in $K/w/*/; do [ -d "$w/src" ] || continue; n=$(basename $w); al $w $n; (cd $H/$n/src && for f in *; do [ -f "$f" ] && cmp -s "$f" ../../ana/src/$f && rm "$f"; done; rm -rf doku; cd ../t && for f in *; do [ -f "$f" ] && cmp -s "$f" ../../ana/t/$f && rm "$f"; done); done
[ -f $H/README.md ] || printf '# İlay Kuaför: yapım ara kayıtları\n\nBitmemiş oyunun ara kayıtları. Bitmiş oyun ana dalda `kuafor/` klasöründe.\n' > $H/README.md
cd $H; git add -A; git diff --cached --quiet && { echo "degisiklik yok"; exit 0; }
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Ara kayıt $(date -u +%F' '%H:%M)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_018xasW5RyFcLL6d9G1bkSZt"
for i in 2 4 8 16 0; do git push -q -u origin $B && { echo "gonderildi $(git rev-parse --short HEAD) $(date -u +%H:%M)"; exit 0; }; sleep $i; done; echo "GONDERILEMEDI"; exit 1
