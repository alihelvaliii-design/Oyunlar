def ed(f,L):
    s=open(f).read()
    for a,b in L:
        c=s.count(a); print(f,c,'x',a[:60]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/ui.js',[("else if (v.tur === 'kasa')","else if (v.tur === 'personel') { if (var_('HALK') && HALK.selam) HALK.selam(v.i); } else if (v.tur === 'kasa')"),("V.kes = k0; FOT = 0;","V.kes = k0; FOT = 0; try { SAHNE.adim(.001); } catch (e) { }")])
ed('src/isletme.js',[("k: 'gitti', no: A.no, puan: s.puan }","k: 'gitti', no: A.no, puan: s.puan, kim: A.m && A.m.kimlik }")])
ed('src/beden.js',[("EL_AD = { cimbiz: 'cimbiz',","EL_AD = { masa: 'sap', duzlestirici: 'sap', cizgi: 'makine', percem: 'makas', kuyruk: 'tarak', kontur: 'firca', aydinlatici: 'firca', dagitma: 'firca', kapatici: 'firca', boya: 'firca', pomat: 'kalem', acici: 'kalem', itici: 'kalem', ince: 'kalem', simtoz: 'kalem', cimbiz: 'cimbiz',")])
