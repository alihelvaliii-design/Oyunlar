# one-off edit helper of round 3: replaces exact texts, each must occur once
import sys,json
f=sys.argv[1];s=open(f,encoding='utf8').read()
for a,b in json.load(open(sys.argv[2],encoding='utf8')):
    n=s.count(a)
    if n!=1: print('NOT ONCE',n,a[:80]);sys.exit(1)
    s=s.replace(a,b)
open(f,'w',encoding='utf8').write(s);print('ok')
