import sys
p='src/ui.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!!',c,a[:110]); sys.exit(1)
    s=s.replace(a,b)
d("asagi: 'M5 9l7 7 7-7',","asagi: 'M5 9l7 7 7-7', el: 'M9 11V4.500a1.500 1.500 0 0 1 3 0V10l5.500 1.200a2 2 0 0 1 1.500 2.300l-.8 4A4 4 0 0 1 14.300 21H12a4 4 0 0 1-3.200-1.600L5 14.300c-.7-1.200.8-2.500 2-1.600l2 1.800z',")
# result list: the weakest row first, back to the top after counting
d("Ks = serb ? [] : (p.kalem || []),","Ks0 = serb ? [] : (p.kalem || []), zy = Ks0.length > 2 ? Ks0.reduce((a, q) => q.puan < a.puan ? q : a) : null, Ks = zy && zy.puan < 90 ? [zy, ...Ks0.filter(q => q !== zy)] : Ks0,")
d("Ks.map(q => `<li><span>${kac(q.ad)}</span>","Ks.map(q => `<li class=\"${q === zy && q.puan < 90 ? 'zy' : ''}\"><span>${kac(q.ad)}${q === zy && q.puan < 90 ? '<i>en zayıf yer</i>' : ''}</span>")
d("if (k) k.scrollTop = L[SN.g].offsetTop - k.clientHeight + 60; SN.g++; }","if (k && !SN.elK) k.scrollTop = L[SN.g].offsetTop - k.offsetTop - k.clientHeight + 60; SN.g++; } if (L.length && !SN.don && SN.t > 1 + L.length * .32) { SN.don = 1; const k = L[0].closest('.kay'); if (k && !SN.elK) k.scrollTo({ top: 0, behavior: 'smooth' }); }")
d("SN.t = 0; SN.g = 0; SN.x = 100; SN.el = false; aynaKoy(100);","SN.t = 0; SN.g = 0; SN.x = 100; SN.el = false; aynaKoy(100); { const k = $('.snk>.kay'); if (k) for (const n of ['wheel', 'pointerdown']) k.addEventListener(n, () => { if (SN) SN.elK = 1; }, { passive: true }); }")
# finishing: the apprentice has limits
d("""const y = !!T.yardim, r = await sor(""","""const ck = cirakVar(), y = ck.ok, r = await sor(""")
d("""(ek.length > 3 ? ' ve ' + (ek.length - 3) + ' adım daha.' : '.'), y ? ['Böyle bitsin', 'Çırak tamamlasın', 'Devam edeyim']""","""(ek.length > 3 ? ' ve ' + (ek.length - 3) + ' adım daha.' : '.') + (ck.soz ? ' ' + ck.soz : ''), y ? ['Böyle bitsin', 'Çırak tamamlasın', 'Devam edeyim']""")
a=s.index("  const cirak = async bit => {");b=s.index("  const isCik = () => {")
s=s[:a]+r'''  /** may the apprentice help now? In the shop a few times a day for half the fee (ISLETME.cirakKalan), not for the guest of the day */
  const cirakVar = () => { if (KIP === 'serbest' || KIP === 'gunun') return { ok: false, soz: '' }; if (!T || !T.yardim) return { ok: false, soz: 'Bu işte çırak yardım edemiyor.' }; if (KIP !== 'dukkan' || typeof ISLETME.cirakKalan !== 'function') return { ok: true, soz: '', kisa: 'En çok 80 puan' }; if (CRK) return { ok: true, soz: 'Çırak bu işte zaten yardım etti, ücret yarım.', kisa: 'Bu işte zaten yardım etti' }; const n = ISLETME.cirakKalan(); return n > 0 ? { ok: true, n, soz: `Çırak tamamlarsa ücret yarım, bahşiş yok. Bugün ${n} hakkın var.`, kisa: `Yarım ücret, bahşiş yok. Bugün ${n} hak` } : { ok: false, bitti: 1, soz: 'Çırak bugünlük yoruldu, yarın yine yardım eder.', kisa: 'Bugünlük yoruldu, yarın gel' }; };
  const cirak = async bit => { const c = cirakVar(); if (!c.ok) return ipucu(c.soz); await bekli('Çırak hallediyor', async () => { for (let i = 0; i < 60; i++) if (den(() => T.yardim(120), true)) break; }); if (!CRK) { CRK = true; if (KIP === 'dukkan') { if (ISLETME.cirakKullan) den(() => ISLETME.cirakKullan()); if (ISLETME.A && ISLETME.A.once) ISLETME.A.once.y = 1; } } isTik(1); if (bit) { adL = adL.map(a => Object.assign({}, a, { bitti: true })); bitti(); } };
'''+s[b:]
d("""${T.yardim && KIP !== 'serbest' ? dg('cirakYap', ik('cirak') + '<span>Çırak tamamlasın<small>En çok 80 puan</small></span>', 'tam') : ''}""","""${(c => c.kisa ? dg('cirakYap', ik('cirak') + `<span>Çırak tamamlasın<small>${c.kisa}</small></span>`, 'tam', c.ok ? '' : 'disabled') : c.soz ? `<p class="tam cky">${ik('cirak')}${c.soz}</p>` : '')(cirakVar())}""")
d("<p>${kac(SAHNE.IS.acik || '')}</p>${i.ipucu","<p>${kac(cumle(SAHNE.IS.acik))}</p>${i.ipucu")
d("  const cirakVar = () =>","  const cumle = q => { q = String(q || '').trim(); return !q || /[.!?…]$/.test(q) ? q : q + '.'; }, cirakVar = () =>")
d("ilkAd(SAHNE.M.kimlik) + ' sıraya döner, ücret ödemez.'","ilkAd(SAHNE.M.kimlik) + ' sıraya döner, ücret ödemez. Şimdiye kadar yaptıkların silinir.'")
d("if (T.geri() === false) break; SAY.slice()","if (T.geri() === false) break; CRK = false; SAY.slice()")
# shop
d("m < 1020 ? 'öğleden sonra' : 'akşam'","m < 1020 ? 'ikindi' : 'akşam'")
d("bek ? 'Sıradaki: ' + ilkAd((S.find(q => q.no === secili) || S[0]).kimlik) + '. Koltuğa al, işe başla.' :","bek ? (d.gun <= 3 || ayar().yardim === 0 ? 'Sıradaki: ' + ilkAd((S.find(q => q.no === secili) || S[0]).kimlik) + '. Koltuğa al, işe başla.' : '') :")
d("him = H.map(h => h.v + '/' + h.bitti).join()","him = H.map(h => h.id + h.n + h.v + '/' + h.bitti).join()")
d("h.n > 1 ? min(h.v, h.n) + ' / ' + h.n : tl(h.odul)}</small>","(h.n > 1 ? min(h.v, h.n) + ' / ' + h.n + '<em>' : '<em>') + tl(h.odul) + '</em>'}</small>")
d("' beklemekten sıkıldı, gitti.')","' beklemekten sıkıldı, gitti.')")
d("['Ellerine sağlık, tam demini almış.', 'İşte şimdi keyfim geldi.', 'Tavşan kanı, sağ olasın.'][(+a) % 3]","CAYS[cayN++ % CAYS.length]")
d("  const SABAH = [","  const CAYS = ['Ellerine sağlık, tam demini almış.', 'İşte şimdi keyfim geldi.', 'Tavşan kanı, sağ olasın.', 'Şekersiz içerim, iyi bildin.', 'Oh, içim ısındı.', 'Bu çay için bile gelinir buraya.', 'Bardağı bile güzelmiş.', 'Bir de simit olsaydı, neyse.', 'Beklemek böyle olsun.', 'Annemin çayı gibi, eline sağlık.', 'Acelem yok, keyfine bak.']; let cayN = floor(Math.random() * 11);\n  const SABAH = [")
# give to the team: say which part nobody knows
d("bil = q.isler.every(z => p.uzman.includes(z.id)); return { p, n: mes ? 'Şu an meşgul' : bil ? 'Hazır, ustalık ' + round(p.el * 100) : 'Bu işi bilmiyor', ok: !mes && bil }; }); gorl(b, L.map(","yok = q.isler.filter(z => !p.uzman.includes(z.id)), bil = !yok.length; return { p, n: !bil ? 'Bilmiyor: ' + yok.map(z => isAd(z.id)).join(', ') : mes ? 'Şu an meşgul' : 'Hazır, ustalık ' + round(p.el * 100), ok: !mes && bil }; }); gorl(b, (q.isler.length > 1 && !L.some(o => o.ok) ? '<p class=\"gn_\">İki işi birden bilen biri gerek.</p>' : '') + L.map(")
d("let x = clamp(r.left + r.width / 2 - w / 2, 6, innerWidth - w - 6), y = r.top - h - 8;","let x = clamp(r.left + r.width / 2 - w / 2, 6, innerWidth - w - 6), y = r.top - h - 8; const mk = yon === 'genis' && b.closest('.mk'); if (mk) { const q = mk.getBoundingClientRect(); x = q.left > innerWidth / 2 ? q.left - w - 8 : q.right + 8; y = q.top; }")
# designer
d("DK.ad = ($('.dzAd') ? $('.dzAd').value.trim() : '') || 'İsimsiz';","DK.ad = (($('.dzAd') ? $('.dzAd').value.trim() : '') || 'İsimsiz').replace(/(^|[\\s-])([a-zçğıöşüâîû])/g, (_, a, c) => a + c.toLocaleUpperCase('tr')); if ($('.dzAd')) $('.dzAd').value = DK.ad; dzSon = dzIz();")
d("  function dzKaydet() {","  let dzSon = ''; const dzIz = () => JSON.stringify([Object.assign({}, DK, { ad: 0 }), $('.dzAd') ? $('.dzAd').value : '']);\n  function dzKaydet() {")
d("dzIc(); dzKur(true); bekli(","dzIc(); dzKur(true); dzSon = dzIz(); bekli(")
d("async dzCik() { sahneBos();","async dzCik() { if (dzSon !== dzIz()) { const c = await sor('Kaydetmeden çıkalım mı?', 'Bu müşteride değiştirdiklerin silinir.', ['Kaydetmeden çık', 'Kaydet ve çık', 'Kalayım']); if (c < 0 || c === 2) return; if (c === 1) dzKaydet(); } sahneBos();")
# lesson: words that match the picture, two fingers on their own
a=s.index("  const DERS = [");b=s.index("  function dersBasla() {")
s=s[:a]+r'''  const FARE = () => matchMedia('(hover:hover)').matches, DERS0 = [{ soz: () => ilkAd(SAHNE.M.kimlik) + ' koltukta. Ne istediği bu kartta yazar.', yer: '.dilek', tamam: 1 },
    { soz: () => 'İşe uygun aletler önde durur, sıradaki adımınkinde kırmızı nokta var. Şimdilik cımbızla başla.', yer: '.at.on', sel: '.alg', tamam: 1, bit: () => DR.alet !== T.alet },
    { soz: () => FARE() ? 'Kesik çizginin dışında kalan tüyler fazlalık. Elin gösterdiği tüyün üstüne bas, dışa doğru çek.' : 'Kesik çizginin dışındaki tüyler fazlalık. Alet parmağının biraz üstünde durur: elin gösterdiği yere bas, dışa doğru çek.', cek: 1, bit: () => DR.is_ >= 2 || adL.reduce((a, q) => a + (q.oran || 0), 0) > DR.oran + .04 },
    { soz: () => FARE() ? 'Boş bir yerden sürükle, yüz dönsün. Tekerlek yaklaştırır.' : 'Boş bir yerden tek parmakla sürükle, yüz dönsün.', don: 1, bit: () => abs(SAHNE.K.a2 - DR.a) > .1 || FARE() && abs(SAHNE.K.yak - DR.y) > .08 },
    { soz: () => 'Şimdi iki parmağını yüzde aç, yakına gel. Kapatırsan uzaklaşır.', iki: 1, dok: 1, tamam: 1, bit: () => abs(SAHNE.K.yak - DR.y) > .08 },
    { soz: () => 'Yanlış mı oldu? Buradan geri al. Korkma, tüy yerine gelir.', yer: '.hz [data-b=geri]', tamam: 1 }, { soz: () => 'İş bitince buna bas, aynaya birlikte bakalım.', yer: '.bitti', tamam: 1 }]; let DERS = DERS0;
'''+s[b:]
d("DR = { i: -1, t: 0 }; dersIleri(); }","DR = { i: -1, t: 0 }; DERS = DERS0.filter(q => !q.dok || !FARE()); dersIleri(); }")
d("${q.cek || q.don ? `<div class=\"prm\">${EL}</div>` : ''}","${q.cek || q.don ? `<div class=\"prm\">${EL}</div>` : ''}${q.iki ? `<div class=\"prm\">${EL}</div><div class=\"prm iki\">${EL}</div>` : ''}")
d("const k = V.kes; p = [k.sol + (innerWidth - k.sol - k.sag) * (.32 + .36 * c), k.ust + (innerHeight - k.ust - k.alt) * .3]; }","const k = V.kes, W = innerWidth - k.sol - k.sag, H = innerHeight - k.ust - k.alt; if (q.iki) { p = [k.sol + W * (.46 - .2 * c), k.ust + H * (.4 + .12 * c)]; const z = $('.prm.iki'); z.style.transform = `translate(${k.sol + W * (.56 + .2 * c)}px,${k.ust + H * (.34 - .12 * c)}px)`; z.style.opacity = (sstep(0, .1, f) * (1 - s)).toFixed(2); } else p = [k.sol + W * (.32 + .36 * c), k.ust + H * .3]; }")
open(p,'w',encoding='utf8').write(s)
