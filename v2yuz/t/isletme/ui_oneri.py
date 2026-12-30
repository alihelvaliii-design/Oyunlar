# wishes of the rules to src/ui.js, as exact replacements: python3 -I t/isletme/ui_oneri.py  writes t/isletme/oneri.html (the game with them, for a look). `python3 -I t/isletme/ui_oneri.py yaz` puts them into src/ui.js itself
import os, sys
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../')
Y = [
# 1 thanks for the tea: ten and more, never twice a day, weak tea for those who like it weak
("['Ellerine sağlık, tam demini almış.', 'İşte şimdi keyfim geldi.', 'Tavşan kanı, sağ olasın.'][(+a) % 3]", "ISLETME.cayTesekkur(+a)"),
# 2 the ledger shows every line, so that the sum fits the till; news of the evening under it
("""<span>Hedef ödülü</span><b>${tl(r.hedefPara)}</b>` : ''}${r.gider.map(""", """<span>Hedef ödülü</span><b>${tl(r.hedefPara)}</b>` : ''}${(r.ek || []).map(g => `<span>${kac(g.ad)}</span><b>${tl(g.tutar)}</b>`).join('')}${r.gider.map("""),
("""${tl(r.net + r.hedefPara)}</b></div><div style="display:flex""", """${tl(r.net + r.hedefPara)}</b></div>${(r.notlar || []).map(n => `<p style="margin-top:.5rem">${kac(n)}</p>`).join('')}<div style="display:flex"""),
("""${r.sevler.length ? `<span class="rz b">${r.sev}. seviye</span>` : ''}""", """${r.sevler.length ? `<span class="rz b">${r.sev}. seviye</span>` : ''}${r.borc ? `<span class="rz r">Veresiye ${tl(r.borc)}</span>` : ''}${r.yaris ? `<span class="rz b">${kac(r.yaris.lig)} ligi, ${r.yaris.tur}. tur${r.yaris.sira ? ', ' + r.yaris.sira + '. sıra' : ''}</span>` : ''}"""),
("const r = ISLETME.gunBitir(); if (!r) return;", "ISLETME.notSus = true; /* the page itself shows r.notlar */ const r = ISLETME.gunBitir(); if (!r) return;"),
# 3 guest of the day: nothing for a job that was not done
("r.odul = p.puan >= 58 ? 750 : 300;", "r.odul = p.puan >= 58 ? 750 : p.puan >= 40 ? 300 : 0;"),
# 4 "Ekibe ver": says what is missing; a worker may do the part he knows
("""const mes = ISLETME.koltuklar.some(k => k.personel === p.id), bil = q.isler.every(z => p.uzman.includes(z.id)); return { p, n: mes ? 'Şu an meşgul' : bil ? 'Hazır, ustalık ' + round(p.el * 100) : 'Bu işi bilmiyor', ok: !mes && bil };""", """const v = ISLETME.verOlur(q.no, p.id); return { p, n: kac(v.neden), ok: v.ok };"""),
# 5 goals: progress and prize together
("h.n > 1 ? min(h.v, h.n) + ' / ' + h.n : tl(h.odul)", "(h.n > 1 ? min(h.v, h.n) + ' / ' + h.n + ', ' : '') + tl(h.odul)"),
# 6 hiring: what the first payment is, and which skills are not open yet
("""<p>Günlük ${tl(u.kisi.maas)}</p>""", """<p>Günlük ${tl(u.kisi.maas)}<br>${kac(u.acik)}</p>"""),
("""p.uzman.map(i => `<span class="rz">${ik(i)}${kac(isAd(i))}</span>`)""", """p.uzman.map(i => { const s = ISLETME.IS[i].sev, k = D().sev < s; return `<span class="rz"${k ? ' style="opacity:.55"' : ''}>${ik(i)}${kac(isAd(i))}${k ? ', ' + s + '. seviyede' : ''}</span>`; })"""),
# 7 the long game on one page: menu button "Şubeler ve kupalar"
("""<button data-b="rozet">Rozetler</button><button data-b="ayarlar">Ayarlar</button><button data-b="yardim">Nasıl oynanır</button>${d.acik""", """<button data-b="rozet">Rozetler</button><button data-b="buyuk">Şubeler ve kupalar</button><button data-b="ayarlar">Ayarlar</button><button data-b="yardim">Nasıl oynanır</button>${d.acik"""),
("""    salonMenu(a, b) {""", """    buyuk() {
      const Y = ISLETME.yaris(), P = ISLETME.prestij(), S = ISLETME.subeler(), A = ISLETME.antikalar(), h3 = t => `<h3 style="font-size:1.25rem;margin:.8rem 0 .5rem">${t}</h3>`; sayfa({ ad: 'buyuk', baslik: 'Şubeler ve kupalar', gen: 1, sag: `<span class="rz b">${kac(ISLETME.unvan())}</span>`, ic: `${h3('Şubeler')}<div class="izg">${S.map(s => `<div class="ur ${s.acik ? 'va' : ''}"><div class="bs">${ik('dukkan')}<div><h3>${kac(s.ad)}</h3><p>${kac(s.acik ? (s.mudur ? 'Başında ' + s.mudur.ad + ' var.' : 'Başında kimse yok.') + (s.top ? ' Dün ' + tl(s.net) + ', toplam ' + tl(s.top) + '.' : ' İlk kazancı bu akşam.') : s.soz)}</p></div></div>${s.acik ? `<div class="ozl"><span>Adı</span>${trk(s.un)}<b class="t">${round(s.un * 100)}</b></div><div class="dgl">${['Uygun', 'Normal', 'Yüksek'].map((f, i) => dg('sbF:' + s.id + '|' + i, f, i === s.fiyat ? 'al' : '')).join('')}</div>` : ''}<div class="fy"><b>${s.tutar ? tl(s.tutar) : ''}</b>${s.alinir ? dg('sbAc:' + s.id, s.acik ? 'Büyüt' : 'Aç', 'pr') : `<span class="nd">${kac(s.neden)}</span>`}</div></div>`).join('')}</div>
        ${h3('Altın Makas')}<p>${kac(!Y.acik ? 'Yarışma 4. seviyede açılır.' : (Y.bugun ? 'Yarışma bugün' : 'Yarışmaya ' + Y.kalan + ' gün var') + ': ' + Y.lig + ' ligi, ' + Y.isler.map(isAd).join(', ') + '. Birinciye ' + tl(Y.odul) + '.')}</p><p style="display:flex;gap:.35rem;flex-wrap:wrap;margin-top:.4rem">${Y.kupalar.slice(-8).reverse().map(k => `<span class="rz ${k.sira === 1 ? 'b' : ''}">${kac(k.lig)}, ${k.sira}. sıra, ${k.gun}. gün</span>`).join('') || '<span class="rz">Kupa rafı şimdilik boş</span>'}</p>
        ${h3('Eski ustaların takımları')}<div class="izg">${A.map(t => `<div class="ur ${t.tam ? 'va' : ''}"><div class="bs">${ik('ayna')}<div><h3>${kac(t.ad)}</h3><p>${kac(t.acik)}</p></div></div><div style="display:flex;flex-wrap:wrap;gap:.25rem">${t.parca.map(p => `<span class="rz ${p.var ? 'b' : ''}"${p.var ? '' : ' style="opacity:.55"'}>${p.var ? kac(p.ad) : '?'}</span>`).join('')}</div></div>`).join('')}</div><p style="margin-top:.5rem">90 puanı geçen işlerden sonra misafirler bazen eski bir parça bırakır.${P.yildiz || D().sev >= 20 ? ' Unvanın: ' + kac(P.ad) + ', ' + P.yildiz + ' yıldız' + (P.sonraki ? ', sırada ' + kac(P.sonraki.toLocaleLowerCase('tr')) : '') + '.' : ''}</p>` });
    }, sbAc(a) { const r = ISLETME.subeAc(a); if (r.neden) de(r.neden); else ses('kasa'); kapat('buyuk'); EY.buyuk(); }, sbF(a) { const [i, f] = a.split('|'); ISLETME.subeAyar(i, { fiyat: +f }); ses('sec'); kapat('buyuk'); EY.buyuk(); },
    salonMenu(a, b) {"""),
]
s = open(K + 'src/ui.js', encoding='utf8').read()
for a, b in Y:
    n = s.count(a)
    if n != 1: sys.exit('%d x  %s' % (n, a[:100]))
    s = s.replace(a, b)
if 'yaz' in sys.argv: open(K + 'src/ui.js', 'w', encoding='utf8').write(s)
else:
    open(K + 't/isletme/ui_oneri_son.js', 'w', encoding='utf8').write(s); h = open(K + 'dev.html', encoding='utf8').read().replace('src="src/ui.js"', 'src="t/isletme/ui_oneri_son.js"')
    i = h.lower().find('<head>'); h = h[:i + 6] + '<base href="../../">' + h[i + 6:] if i >= 0 else '<base href="../../">' + h; open(K + 't/isletme/oneri.html', 'w', encoding='utf8').write(h)
print('tamam', len(Y))
