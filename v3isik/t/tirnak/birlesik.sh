# a page with the present state of the other teams (read only) and my bench: birlesik.html
cd /tmp/claude-0/s/258112302976/scratchpad/kuafor/w/tirnak && python3 -I - <<'P'
import re,os
W='/tmp/claude-0/s/258112302976/scratchpad/kuafor/w/'
S={'kafa':'yuz','kafa_veri':'yuz','kdoku':'yuz','isik':'yuz','kisiler':'yuz','alet':'alet','snd':'alet','isletme':'ui','ui':'ui','salon':'salon','halk':'salon'}
M=[m for m in 'core kafa_veri kdoku kafa isik kisiler alet snd tirnak_veri tirnak salon sahne isletme halk ui'.split()]
h=open(W+'ui/dev.html').read()
L=re.findall(r'<script src="[^"]*"></script>\s*',h);i=h.index(L[0]);j=h.index(L[-1])+len(L[-1])
t='<script src="three.min.js"></script>\n'+''.join('<script src="%ssrc/%s.js"></script>\n'%('../'+S[m]+'/' if m in S else '',m) for m in M if os.path.exists(W+(S.get(m) or 'tirnak')+'/src/'+m+'.js'))
# the small change asked of the lead: size of the tool in the hand (imlec().boy)
q=open(W+'tirnak/src/sahne.js').read();a='AL.g.lookAt(_v.copy(i.p).add(i.yon)); }';assert a in q;open(W+'tirnak/o/sahne2.js','w').write(q.replace(a,a+' AL.g.scale.setScalar(i.boy || 1);'));t=t.replace('src/sahne.js','o/sahne2.js')
open(W+'tirnak/birlesik.html','w').write(h[:i]+t+h[j:])
P
