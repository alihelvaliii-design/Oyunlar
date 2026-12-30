# small helper: python3 -I t/ui/degis.py file < json [[old,new],...]; every old text must be there exactly once
import json,sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
for a,b in json.load(sys.stdin):
    n=s.count(a)
    if n!=1: print('NOT ONCE',n,a[:90]);continue
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
