# python3 -I t/v3/ed.py file edits.txt : blocks "<<<<\nold\n====\nnew\n>>>>", every old text must stand there exactly once
import sys,re
f,e=sys.argv[1:3];s=open(f,encoding='utf8').read()
for a,b in re.findall(r'<<<<\n(.*?)\n====\n(.*?)\n?>>>>',open(e,encoding='utf8').read(),re.S):
  n=s.count(a)
  if n!=1: print('COUNT',n,a[:90]);sys.exit(1)
  s=s.replace(a,b)
open(f,'w',encoding='utf8').write(s);print('ok')
