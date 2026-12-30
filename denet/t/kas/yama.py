# exact replacements in src/kas.js: python3 -I t/kas/yama.py edits.txt   blocks: <<<\nold\n===\nnew\n>>>
import sys;p='src/kas.js';s=open(p,encoding='utf8').read();b=open(sys.argv[1],encoding='utf8').read().split('<<<\n')[1:];n=0
for q in b:
    a,c=q.split('\n>>>')[0].split('\n===\n') if '\n===\n' in q else (q.split('\n===')[0],'')
    k=s.count(a)
    if k!=1: print('NOT',k,a[:110]);continue
    s=s.replace(a,c);n+=1
open(p,'w',encoding='utf8').write(s);print(n,'of',len(b))
