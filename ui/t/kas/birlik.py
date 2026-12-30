# joined page for looking only: t/kas/birlik.html takes the modules of the other trees as they are now. python3 -I t/kas/birlik.py [teams…]
import os,sys;B='/tmp/claude-0/s/258112302976/scratchpad/kuafor/w/';s=open(B+'kas/dev.html',encoding='utf8').read();i=s.index('<script src="three');bas=s[:i]
own={'kafa_veri':'yuz','kdoku':'yuz','kafa':'yuz','isik':'yuz','kisiler':'yuz','alet':'alet','snd':'alet','sac':'sac','kas':'kas','makyaj':'makyaj','beden_veri':'beden','beden':'beden'};W=set(sys.argv[1:]) or {'yuz','alet','sac','makyaj','beden','kas'}
L=[];
for m in 'core kafa_veri kdoku kafa isik kisiler alet snd sac kas makyaj beden_veri beden sahne isletme halk'.split():
    t=own.get(m,'kas');t=t if t in W else 'kas';p=f'{B}{t}/src/{m}.js'
    if os.path.exists(p):L.append(f'<script src="/w/{t}/src/{m}.js"></script>')
open(B+'kas/t/kas/birlik.html','w',encoding='utf8').write(bas+'<script src="/w/kas/three.min.js"></script>\n'+'\n'.join(L)+'\n<script>SAHNE.kur();</script></body></html>');print(len(L))
