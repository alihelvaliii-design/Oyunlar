# small helper for edits: reads pairs from a python file given as argument
import sys
p='src/sac.js';s=open(p,encoding='utf8').read()
ns={}
exec(open(sys.argv[1],encoding='utf8').read(),ns)
for a,b in ns['L']:
    c=s.count(a)
    if c!=1: print('COUNT',c,a[:90]);sys.exit(1)
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s);print('ok',len(ns['L']))
