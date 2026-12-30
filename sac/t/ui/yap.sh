#!/bin/bash
# builds shell.html, dev.html and t/ui/dene.html (dev.html with the stand-ins of sahte.js in front of ui.js)
cd "$(dirname "$0")/../.." && python3 -I t/ui/kabuk.py && python3 -I build.py && sed -e 's#<head>#<head><base href="../../">#' -e 's#<script src="src/isletme.js#<script src="t/ui/sahte.js"></script>\n&#' dev.html > t/ui/dene.html
# birlik.html: this tree together with the newest modules of the other trees beside it (only read)
python3 -I - <<'P'
import os,re
s=open('dev.html',encoding='utf8').read().replace('<head>','<head><base href="../../">',1);sahip=dict(kafa_veri='yuz',kdoku='yuz',isik='yuz',kafa='yuz',kisiler='yuz',alet='alet',snd='alet',sac='sac',kas='kas',makyaj='makyaj',tirnak_veri='tirnak',tirnak='tirnak',beden_veri='beden',beden='beden',salon='salon',halk='salon')
sira='core kafa_veri kdoku kafa isik kisiler alet snd sac kas makyaj tirnak_veri tirnak beden_veri beden salon sahne isletme halk portre ui'.split();T=[]
for m in sira:
    t=sahip.get(m);p=f'../{t}/src/{m}.js' if t else f'src/{m}.js'
    if t and not os.path.exists(p): p=f'src/{m}.js'
    if os.path.exists(p): T.append(f'<script src="{"/w/"+p[3:] if p.startswith("../") else p}"></script>')
i=s.index('<script src="src/core.js"');j=s.index('<script>SAHNE.kur()');open('t/ui/birlik.html','w',encoding='utf8').write(s[:i]+'\n'.join(T)+'\n'+s[j:])
P
