# enters the job 'tuy' in the files of the others: python3 -I t/tuy/giris.py <src dir> [list]   (list: prints file, old, new for the merge)
import sys
S=sys.argv[1];L=[
('isletme.js',"cilt: { sev: 5, uc: 1500, ort: 335, dk: 40, pay: 4 }","tuy: { sev: 2, uc: 450, ort: 270, dk: 20, pay: 5 }, cilt: { sev: 5, uc: 1500, ort: 335, dk: 40, pay: 4 }"),
('isletme.js',"['kas', 'tirnak']];","['kas', 'tirnak'], ['kas', 'tuy'], ['tuy', 'makyaj']];"),
('isletme.js',"    cilt: [['Yüzüm uyanmış gibi,","""    tuy: [['Yüzüm ipek gibi, elim kayıyor.', 'Cart dedi, bitti. Bıyıkla vedalaştık, gözyaşı yok.', 'O kadar hızlı çekti ki “ah” demeye fırsat bulamadım.', 'Şeftali girdim, nektarin çıktım.', 'Komşum yüzüme ne sürdüğümü sordu, hiçbir şey dedim.'],
      ['Tertemiz oldu, eli de hafifmiş.', 'Az kızardı, aloe sürünce geçti.', 'Bandı çekerken fıkra anlattı, acıyı unuttum.', 'Yüzüm hafifledi, yine gelirim.', 'Tüyler gitti, neşem kaldı.'],
      ['Fena değil, birkaç tüy el sallıyor.', 'Bir tarafı daha temiz oldu sanki.', 'Ağda biraz ılıktı, iki kere çekti.', 'Olmuş, ama aynaya yakından bakmıyorum.', 'Biraz pembe çıktım, yakışmış da olabilir.'],
      ['Yarısı bantta, yarısı bende kaldı.', 'Ağda soğuktu, yüzüm macun gibi oldu.', 'Yavaş yavaş çekti, ben de yavaş yavaş ağladım.', 'Çenemdeki üç tel yerinde duruyor.', 'Yüzümde ağda kalmış, atkıma yapıştım.'],
      ['Tüylerim olduğu gibi duruyor.', 'Ağda var, bant var, sonuç yok.', 'Girdiğim gibi çıktım, bir de yapış yapışım.', 'Bant bana değil, ben banda küstüm.', 'Evde iple kendim alırdım.']],
    cilt: [['Yüzüm uyanmış gibi,"""),
('isletme.js',"    [/cilt/, /buhar/i,","    [/tuy/, /dudak|çene|yanak|alın|kulak|elmacık|kaş ortası/i, ['Birkaç tüy yerinde duruyor.', 'Elimi sürünce hâlâ tüy geliyor.']], [/tuy/, /çekiş/i, ['Bandı yavaş çekti, biraz acıdı.', 'Tek hamlede çekseydi keşke.']], [/tuy/, /hazırlık/i, ['Hazırlığı aceleye geldi.', 'Sonunda aloe sürmedi.']], [/tuy/, /artığı/i, ['Yüzümde ağda kalmış.', 'Yanağım yapış yapış.']],\n    [/cilt/, /buhar/i,"),
('isletme.js',"    topuz: ['Geçen topuz düğünün","    tuy: ['Geçen ağdadan sonra üç hafta aynaya gülümsedim.', 'Geçen sefer tek hamlede almıştın, hâlâ anlatıyorum.', 'Tüyler geri geldi, ben de geri geldim.', 'O bandın sesi hâlâ kulağımda, ama yüzüm ipek gibiydi.', 'Geçen seferki aloe pek iyi gelmişti.', 'Kız kardeşim de elini övdüğümü duydu, sıraya girecek.'],\n    topuz: ['Geçen topuz düğünün"),
('isletme.js',"cilt: 'cilt bakımı', topuz: 'topuz' };","cilt: 'cilt bakımı', tuy: 'yüz ağdası', topuz: 'topuz' };"),
('isletme.js',"cilt: ['buhar ve bakım takımı', 'İnce buhar, serin rulo.'],","cilt: ['buhar ve bakım takımı', 'İnce buhar, serin rulo.'], tuy: ['ağda ısıtıcısı ve bant takımı', 'Ağda kıvamında, bant sıkı tutar.'],"),
('isletme.js',"cilt: 1.3, topuz: .8 };","cilt: 1.3, tuy: .7, topuz: .8 };"),
('ui.js',"boya: 'M4 11h16c0","tuy: 'M4 6.5C9 4.500 13 8.500 20 5.500V13c-3 1.300-5.500.900-8 .2-3-.900-5.500-1-8 .3zM20 13c-.300 3.500-3.500 5.500-6.500 4M6 17.500v3M9 17v3M12 17.500v3', boya: 'M4 11h16c0"),
('ui.js',"cilt: 'Cilt bakımı', topuz: 'Topuz' })","cilt: 'Cilt bakımı', tuy: 'Yüz ağdası', topuz: 'Topuz' })"),
('ui.js',"tut = /^(kas|makyaj|cilt)$/.test(id)","tut = /^(kas|makyaj|cilt|tuy)$/.test(id)"),
('ui.js',"if (/^(kas|makyaj|cilt)$/.test(SAHNE.IS.id)","if (/^(kas|makyaj|cilt|tuy)$/.test(SAHNE.IS.id)"),
('salon.js',"cilt: 1.3, topuz: 1.8 };","cilt: 1.3, tuy: .85, topuz: 1.8 };"),
('salon.js',"['Saç kesimi', 'kesim', 750],","['Yüz ağdası', 'tuy', 450], ['Saç kesimi', 'kesim', 750],"),
('salon.js',"const y = 116 + i * 32; yaz(a, 30","const y = 112 + i * 29.5; yaz(a, 30"),
('halk.js',"cilt: 'boya', yikama: 'tara'","cilt: 'boya', tuy: 'boya', yikama: 'tara'"),
('alet.js',"cilt: `M10 25q14 6","tuy: `M9 13q13 -7 30 -1v15q-9 3 -16 0t-14 1zM39 27q0 9 -9 8|M9 13q13 -7 30 -1M12 35v7M18 34v8M24 35v7|${PAR(41, 40, 4)}`, cilt: `M10 25q14 6"),
('alet.js',"""T.allik = F({ h: [1.35, 1.05, 3.1], c: '#5c4032', b: 18, sr: .5, n: 230, t: .75 }, '#d9707a');""","""T.allik = F({ h: [1.35, 1.05, 3.1], c: '#5c4032', b: 18, sr: .5, n: 230, t: .75 }, '#d9707a'); T.tuyPudra = F({ h: [1.15, .9, 2.8], c: '#cdb9a2', b: 16, sr: .5, n: 220, t: .7 }, '#fbf6ee');"""),
('sahne.js',"const YUZ = /^(kas|sakal|makyaj|cilt)$/","const YUZ = /^(kas|sakal|makyaj|cilt|tuy)$/"),
('sahne.js',"M.sac.geriTopla(/^(kas|makyaj|cilt)$/.test(isId))","M.sac.geriTopla(/^(kas|makyaj|cilt|tuy)$/.test(isId))"),
('sahne.js',"makyaj: 'yuz', cilt: 'yuz', tirnak: 'tirnak' }","makyaj: 'yuz', cilt: 'yuz', tuy: 'yuz', tirnak: 'tirnak' }"),
]
if len(sys.argv)>2:
    for f,a,b in L: print('##',f,'\nOLD',a,'\nNEW',b)
    sys.exit()
for f,a,b in L:
    p=S+'/'+f;s=open(p,encoding='utf8').read()
    if b in s: print('var',f);continue
    assert s.count(a)==1,(f,a,s.count(a));open(p,'w',encoding='utf8').write(s.replace(a,b))
