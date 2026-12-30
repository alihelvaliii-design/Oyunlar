# small replacements: python3 -I t/tuy/duz.py <file of pairs>  (python list of [old, new])
import sys
p='src/tuy.js';s=open(p,encoding='utf8').read()
L=eval(open(sys.argv[1],encoding='utf8').read())
for a,b in L:
    n=s.count(a)
    if n!=1: print('COUNT',n,a[:90]);sys.exit(1)
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s);print(len(L),'ok')
