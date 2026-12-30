import re,sys,subprocess
a,o,b,out=sys.argv[1:5]  # base ours theirs
def tok(p): return re.findall(r'\n|[A-Za-z0-9_.]+|[ \t]+|.',open(p).read())
def enc(t): return ''.join(('\\n' if x=='\n' else x)+'\n' for x in t)
for n,p in(('B',a),('O',o),('T',b)): open(out+'.'+n,'w').write(enc(tok(p)))
r=subprocess.run(['git','merge-file','-p','--diff3',out+'.O',out+'.B',out+'.T'],capture_output=True,text=True)
print('conflicts',r.returncode)
L=r.stdout.split('\n')[:-1]
s=''.join('\n' if x=='\\n' else ('\n'+x+'\n' if re.match(r'(<<<<<<<|\|\|\|\|\|\|\||=======|>>>>>>>)',x) else x) for x in L)
open(out,'w').write(s)
