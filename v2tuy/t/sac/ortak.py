# joined test page from the trees of all teams (read only): o/ortak.html
import re,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../..');M=['alet','beden','kas','makyaj','sac','salon','tirnak','ui','yuz']
OW={'beden_veri':'beden','tirnak_veri':'tirnak','snd':'alet','alet':'alet','beden':'beden','kas':'kas','makyaj':'makyaj','sac':'sac','salon':'salon','halk':'salon','tirnak':'tirnak','ui':'ui','isletme':'ui','isik':'yuz','kafa':'yuz','kisiler':'yuz','kafa_veri':'yuz','kdoku':'yuz'}
s=open('../ui/dev.html',encoding='utf8').read();B=open('build.py',encoding='utf8').read();L=re.search(r"'(core [^']*)'\.split",B).group(1).split()
T='<script src="../three.min.js"></script>\n'
for m in L or []:
    o=OW.get(m,'sac');p=f'../{o}/src/{m}.js'
    if os.path.exists(p): T+=f'<script src="../{p}"></script>\n'
a=s.index('<script src="three.min.js">');b=s.index('<script>SAHNE.kur()');open('o/ortak.html','w',encoding='utf8').write(s[:a]+T+s[b:])
