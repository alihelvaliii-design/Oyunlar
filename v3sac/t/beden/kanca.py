# the wish for sahne.js, tried in the joined copy: python3 -I t/beden/kanca.py o/b/src/sahne.js
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
for a,b in [("S.add(AL.g); } catch","S.add(AL.g); if (V.q && has('BEDEN') && BEDEN.el) { AL.el = BEDEN.el({ ten: 'gk1', cins: 'k' }, { alet: i.id }); if (AL.el) (AL.g.children[0] || AL.g).add(AL.el.g); } } catch"),("S.remove(AL.g); AL.at && AL.at(); }","S.remove(AL.g); AL.el && AL.el.at(); AL.at && AL.at(); }"),("AL.poz && AL.poz(i.durum || {}, dt); }","AL.el && AL.el.solukluk(sstep(46, 60, C.position.distanceTo(i.p))); AL.poz && AL.poz(i.durum || {}, dt); }")]:
    assert s.count(a)==1,a
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
