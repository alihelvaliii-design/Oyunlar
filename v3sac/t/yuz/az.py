# o/az.html: light page for face studies (no salon, body, ui): python3 -I t/yuz/az.py [modules to add]
import re,sys
s=open('dev.html').read();M='core kafa_veri kdoku kafa isik kisiler sac kas sahne'.split()+sys.argv[1:]
f=lambda m:m.group(0).replace('src/','../src/') if re.search(r'src/([a-z_]+)\.js',m.group(0)).group(1) in M else ''
s=re.sub(r'<script src="src/[a-z_]+\.js"></script>\n?',f,s).replace('src="three.min.js"','src="../three.min.js"');open('o/az.html','w').write(s);print(len(s),s.count('../src/'))
