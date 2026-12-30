import re
def ed(f,L):
    s=open(f).read()
    for a,b,*n in L:
        c=s.count(a); print(f,c,'x',a[:70]); 
        if c: s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/sahne.js',[("AL.el && AL.el.solukluk(sstep(46, 60, C.position.distanceTo(i.p)));","if (AL.el) { const u = C.position.distanceTo(i.p); AL.elAc = u > (AL.elAc ? 48 : 54); AL.elK = lerp(AL.elK || 0, AL.elAc ? 1 : 0, yumus(10, dt)); AL.el.solukluk(AL.elK); }")])
ed('src/makyaj.js',[("ses('zil')","ses('sureBitti')"),("ad: 'Maskeyi soy', ikon: 'el'","ad: 'Maskeyi soy', ikon: 'soy'"),("ad: 'Tonikli pamuk', ikon: 'pamuk'","ad: 'Tonikli pamuk', ikon: 'tonik'"),("ad: 'Nem kremi', ikon: 'krem'","ad: 'Nem kremi', ikon: 'nem'"),("ad: 'Yelpaze', ikon: 'fon'","ad: 'Soğuk üfleme', ikon: 'fon'")])
ed('src/tirnak.js',[("SESD = { torpu: 'torpu', pamuk: 'sil', parlat: 'torpu', tozal: 'firca', nem: 'krem' }","SESD = { torpu: 'torpu', pamuk: 'sil', parlat: 'torpu', tozal: 'firca', nem: 'krem', itici: 'itici', oje: 'oje', baz: 'baz', ust: 'ust', fransiz: 'fransiz', simtoz: 'simtoz', kina: 'kina', nokta: 'nokta' }")])
