# puts the smile module into src/kafa.js (between the marks), so that it can be tuned in t/gulus/gulus_alan.js
import re
p='src/kafa.js';s=open(p,encoding='utf8').read();n=open('t/gulus/gulus_alan.js',encoding='utf8').read()
A='  // ---------------------------------------------------------------- the smile';B='  // ---- end of the smile\n'
if A in s: s=s[:s.index(A)]+n+s[s.index(B)+len(B):]
else:
    m='  /** expression as differences on the fine mesh (the same for all people)';assert m in s;s=s.replace(m,n+m,1)
open(p,'w',encoding='utf8').write(s)
