'use strict';
const OLAY = { toplanti: [], halk: [], basin: [], telefon: [], cephe: [], muttefik: [], tatbikat: [], kesif: [], canli: [], manset: [], haber: [], kose: [], final: [], KISI: {}, AD: { e: [], k: [], soy: [] } };
const KOMUT = (() => {
const GOS = { halk: ['Halkın güveni', 'Yüksekken halk sığınağa daha çabuk iner, gördüğünü ihbar eder.'], moral: ['Birlik morali', 'Yüksekken ekipler geç yorulur, daha isabetli çalışır.'], destek: ['Başkent desteği', 'Yüksekken bütçen artar, istediğin silah daha kolay gelir.'], istih: ['İstihbarat', 'Yüksekken baskının ne zaman, nereden geleceğini önceden bilirsin.'], gerilim: ['Gerilim', 'Yükseldikçe düşman daha sert gelir. Düşükken ateşkes konuşulur.'] };
const ILK = { halk: 55, moral: 60, destek: 55, istih: 45, gerilim: 45 };
const yeni = () => ({ v: 1, gun: 1, hak: 3, bayrak: {}, gor: {}, kuyruk: [], kart: {}, gel: {}, yap: {}, son: null, arsiv: [], eskiGor: {}, sonlar: [], ekip: {}, tarih: 0, bit: 0, tohum: 1 + (Math.random() * 1e6 | 0), ...ILK });
let K = yeni(), O = null, C = null; const R = Math.random, cl = v => clamp(Math.round(v * 10) / 10, 0, 100), al = L => L[R() * L.length | 0];
const zor = () => W.on && !OPS.end && OPS.S.cfg && OPS.S.cfg.zorluk || typeof UI !== 'undefined' && UI.opt && UI.opt.zorluk || OPS.S.cfg && OPS.S.cfg.zorluk || 'kolay';
let gece = null;
function geriAl() {
if (W.on) return;
C = null; if (gece) { const g = gece; gece = null; K = JSON.parse(g); }
}
const sefer = () => !!(OPS.S.cfg && OPS.S.cfg.sefer);
const GEL = {
radar: ['Radar işlemcisi', 'İzler daha çabuk netleşir, vuruş ihtimali artar.', 9000],
dolum: ['Hızlı yükleme vinci', 'Rampalar daha çabuk dolar.', 8000],
bakim: ['Seyyar bakım aracı', 'Arıza daha az çıkar, daha çabuk biter.', 6000],
gizle: ['Ağ ve siper', 'Bataryaların isabet alınca daha az hasar görür.', 7000],
sigi: ['Sığınak yenileme', 'Halk daha çabuk iner, daha az kişi yaralanır.', 7000],
ikaz: ['Hava ikaz ağı', 'Her dalgadan önce hazırlık süren uzar.', 6500],
egitim: ['Simülatör odası', 'Mürettebat daha tecrübeli başlar, geç yorulur.', 8500],
sahra: ['Sahra hastanesi', 'Yaralananlar çabuk iyileşir, halkın güveni daha az düşer.', 6000],
onarim: ['Onarım taburu', 'Vurulan yerler dalga arasında daha çok onarılır.', 7500]
};
const gel = k => K.gel[k] | 0;
const gelFiyat = k => Math.round(GEL[k][2] * [1, 1.8, 3][gel(k)] / 100) * 100;
function gelistir(k) {
geriAl(); if (!GEL[k]) return 'Böyle bir iş yok';
if (gel(k) >= 3) return 'En üst seviyede';
const f = gelFiyat(k);
if (OPS.sefer.para < f) return 'Bütçen yetmiyor';
OPS.paraEkle(-f); K.gel[k] = gel(k) + 1; kaydet();
BUS.emit('komut', { k: 'gelistir', ad: GEL[k][0], sev: gel(k) });
return true;
}
const ETKI = {
pk: () => (gel('radar') * .015) + (K.moral - 60) * .001,
dolum: () => 1 - gel('dolum') * .09,
ariza: () => (1 - gel('bakim') * .22) * (1.3 - K.moral * .005),
onarHiz: () => 1 + gel('bakim') * .25,
bathasar: () => 1 - gel('gizle') * .13 - (K.kart.siper ? .12 : 0),
sigHiz: () => (.55 + K.halk * .009) * (1 + gel('sigi') * .22) * (K.kart.tahliye ? 1.5 : 1),
bek: () => gel('ikaz') * 3 + (K.istih > 60 ? 3 : 0) + (K.kart.erken ? 6 : 0),
tec: () => gel('egitim') * .08 + (K.moral - 60) * .003 + (K.kart.tatbikat ? .12 : 0),
yorgun: () => (1.35 - K.moral * .006) * (1 - gel('egitim') * .1),
yarali: () => (1 - gel('sigi') * .15) * (K.kart.tahliye ? .5 : 1),
onarim: () => 1 + gel('onarim') * .45,
seviye: () => (K.gerilim - 45) * .01 - (K.kart.ateskes ? .5 : 0) - (K.kart.bilgi ? .15 : 0) - (K.kart.devriye && S_().n < 2 ? .45 : 0),
takviye: () => Math.min(1.5, (K.ust || 0) * ({ orta: .25, gercek: .3 }[zor()] || .2)),
izin: () => (K.ust || 0) >= 3 ? 1 : 0,
yerhasar: () => (K.kart.kum && sefer() ? [.9, .85, .78][kartD('kum')] : 1) * (S_().karart && ['gece', 'safak'].includes(OPS.S.cfg.tod) ? .86 : 1),
para: () => Math.round((K.destek - 55) * .9) * 100
};
const S_ = () => OPS.S;
const kartD = k => clamp(Math.round(+K.kart[k] || 1), 1, 3) - 1;
const e = (k, d) => sefer() || k === 'yerhasar' && OPS.S.karart ? ETKI[k] ? ETKI[k]() : d : d;
const EKIP = {
demir: ['Yüzbaşı Selim Demir', 'e', 'uzun', 'sakin'], sezer: ['Yüzbaşı Ayla Sezer', 'k', 'uzun', 'keskin'], oral: ['Binbaşı Kenan Oral', 'e', 'uzun', 'tutumlu'],
karaca: ['Üsteğmen Deniz Karaca', 'k', 'orta', 'keskin'], tekin: ['Yüzbaşı Murat Tekin', 'e', 'orta', 'cabuk'], bulut: ['Üsteğmen Zehra Bulut', 'k', 'orta', 'tamirci'],
cetin: ['Üsteğmen Ozan Çetin', 'e', 'kisa', 'cabuk'], aksoy: ['Üsteğmen Melike Aksoy', 'k', 'kisa', 'tutumlu'], eren: ['Astsubay Hasan Eren', 'e', 'kisa', 'inatci'],
toprak: ['Başçavuş İdris Toprak', 'e', 'top', 'sakin'], akin: ['Astsubay Gülay Akın', 'k', 'top', 'tamirci'], sahin: ['Çavuş Baran Şahin', 'e', 'omuz', 'inatci']
};
const HUY = { sakin: ['Sakin', 'Ekip daha geç yorulur.'], cabuk: ['Çabuk el', 'Rampayı daha çabuk doldurur.'], keskin: ['Keskin göz', 'Biraz daha isabetli atar.'], tamirci: ['Tamirci', 'Arızayı kendi çözer, daha çabuk biter.'], tutumlu: ['Tutumlu', 'Arada bir füzeyi yedekten kurtarır.'], inatci: ['İnatçı', 'İsabet alınca daha az hasar görür.'] };
const LAKAP = [['Son Saniye', 'Bir gecede dört hedefi son altı saniyede düşürdü.', B => (B.sonAn | 0) >= 4], ['Göktaşı', 'Bir gecede altı balistik füze düşürdü.', B => (B.bal | 0) >= 6], ['Fırtına', 'Bir gecede yirmi hedef düşürdü.', B => B.vur >= 20], ['Tek Atış', 'Bir gecede sekiz hedefe sekiz füze yetti.', B => B.vur >= 8 && B.S.fuze.length && B.atis <= B.vur], ['Kaya', 'Vurulduğu hâlde sabaha kadar ateş etti.', B => B.vur >= 4 && B.birim.some(e => e.alive && e.hasar > .2)], ['Nöbetçi', 'On gece nöbet tuttu, bir kez bile yara almadı.', (B, E) => E.g >= 10 && !E.y]];
const YILDIZ = [15, 45, 110], ekipYildiz = n => YILDIZ.filter(v => n >= v).length, FAM = { ust: 'uzun', uzun: 'uzun', orta: 'orta', kisa: 'kisa', top: 'top', lazer: 'top', omuz: 'omuz' }, YAKINF = { uzun: ['orta', 'kisa'], orta: ['kisa', 'uzun'], kisa: ['orta', 'omuz'], top: ['omuz', 'kisa'], omuz: ['top', 'kisa'] };
const kisalt = ad => { const w = ad.split(' '); return w[0] + ' ' + w[w.length - 1]; }, sahip = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const ekipK = id => { const L = K.ekip || (K.ekip = {}); return L[id] || (L[id] = { g: 0, v: 0, l: 0, h: 0 }); };
const ekipO = (id, notr) => { const q = EKIP[id], E = !notr && K.ekip && K.ekip[id] || { g: 0, v: 0, l: 0, h: 0 }, l = LAKAP[E.l - 1]; return { id, ad: kisalt(q[0]), tam: q[0], cins: q[1], fam: q[2], huyId: notr ? '' : q[3], huy: notr ? '' : HUY[q[3]][0], huyTxt: notr ? '' : HUY[q[3]][1], yildiz: ekipYildiz(E.v), gece: E.g, isabet: E.v, sonraki: YILDIZ.find(v => v > E.v) || 0, lakap: l ? l[0] : '', lakapTxt: l ? l[1] : '', hastane: Math.max(0, E.h - K.gun) }; };
const ekipler = () => Object.keys(EKIP).map(id => ekipO(id));
function ekipSec(B, bat, o = {}) {
const f = FAM[B.S.sinif], dolu = new Set(bat.filter(b => !b.tr && b.ekip).map(b => b.ekip.id)), notr = !sefer(), yabanci = ad => ({ ad, tam: ad, huy: '', huyId: '', yildiz: 0, gece: 0, isabet: 0, lakap: '' });
if (!f) return yabanci('Radar ekibi'); if (o.misafir) return yabanci(bat.some(b => !b.tr && b.ekip && b.ekip.ad === 'Rahmi Çavuş') ? 'Misafir ekip' : 'Rahmi Çavuş'); /* the lent battery of the talks */
for (const g of [f, ...YAKINF[f]]) { const L = Object.keys(EKIP).filter(id => EKIP[id][2] === g && !dolu.has(id) && (notr || !(K.ekip && K.ekip[id] && K.ekip[id].h > K.gun))); if (!L.length) continue; if (!notr) L.sort((a, b) => ((K.ekip || {})[b] || { v: 0 }).v - ((K.ekip || {})[a] || { v: 0 }).v); return ekipO(L[0], notr); }
return yabanci('Yedek ekip');
}
function ekipSon() {
const L = []; for (const B of SAVUN.bat) { const e = B.ekip; if (B.tr || !e || !sahip(EKIP, e.id)) continue; const E = ekipK(e.id), y0 = ekipYildiz(E.v), yok = B.durum === 'yok'; E.g = Math.min(999, E.g + 1); E.v = Math.min(99999, E.v + B.vur); if (yok) { E.h = K.gun + 3; E.y = 1; } let l = ''; if (!E.l && !yok) { const al_ = new Set(Object.values(K.ekip).map(q => q.l)), i = LAKAP.findIndex((q, j) => !al_.has(j + 1) && q[2](B, E)); if (i >= 0) { E.l = i + 1; l = LAKAP[i][0]; } } L.push({ id: e.id, ad: e.ad, bat: B.ad, vur: B.vur, yildiz: ekipYildiz(E.v), yeni: ekipYildiz(E.v) > y0 ? 1 : 0, lakap: LAKAP[E.l - 1] ? LAKAP[E.l - 1][0] : '', yeniLakap: l ? 1 : 0, hastane: yok ? 1 : 0 }); }
return L.sort((a, b) => b.vur - a.vur);
}
const DRAV = { sabirli: ['Sabırlı', 'Az az gönderir, uykunu ve rampanı bitirmeyi bekler. Son dalgaya füze sakla.'], avci: ['Avcı', 'İki yandan gelir, bataryalarını arar. Hepsini aynı yöne çevirme.'], tuccar: ['Tüccar', 'Önce ucuzunu yollar, sana pahalı füze harcatır. İlk izlere topla karşılık ver.'], gosterisci: ['Gösterişçi', 'Hepsini birden, gürültüyle yollar. Rampalar ilk dakikada dolu olsun.'] };
const rakipK = () => { let q = K.rakip; if (!q) { const L = Object.keys(DRAV); q = K.rakip = { h: K.tohum % L.length | 0, b: 4, s: 0 }; } return q; };
function pakt(can, n) { if (can < .15) rakipK().s = Math.max(rakipK().s, n); }
function rakipGece() { const q = rakipK(); if (K.gun >= q.b) { const n = Object.keys(DRAV).length; q.h = (q.h + 1 + (R() * (n - 1) | 0)) % n; q.b = K.gun + 3 + (R() * 2 | 0); } }
function rakip() { const q = rakipK(), id = Object.keys(DRAV)[q.h], a = DRAV[id], bil = K.istih > 60 || K.kesif === K.gun || !!K.kart.bilgi, s = K.son || {}; return { ad: 'Orsan Drav', unvan: 'Demir Pakt baskın komutanı', huy: id, huyAd: a[0], txt: a[1], bilinir: bil && K.gun > 1 ? 1 : 0, sus: q.s > K.gun ? 1 : 0, olgu: s.olgu || [] }; }
BUS.on('harekat', d => { if (d && d.k === 'gece' && OPS.kir && OPS.kir.pakt !== undefined) pakt(OPS.kir.pakt, K.gun + 2); });
function olgular(S, vurulan) {
const B = SAVUN.bat.filter(b => !b.tr), O = [], T = B.filter(b => b.S.top || b.S.lazer), ek = (k, b) => { if (b) O.push(k); };
ek('temiz', !S.gecen && S.vur > 3); ek('top', T.length && !T.some(b => b.vur)); ek('bos', B.some(b => b.S.fuze.length && b.durum !== 'yok' && !b.muh)); ek('radar', B.some(b => b.radarE && !b.radarE.alive || b.aramaE && !b.aramaE.alive)); ek('batarya', B.some(b => b.durum === 'yok'));
for (const k of ['balistik', 'seyir', 'iha', 'gemi']) ek(k, gecT[k]); ek('israf', S.vur > 5 && S.atis > S.vur * 2.2); ek('komutan', typeof KOMUTAN !== 'undefined' && KOMUTAN.pay() > .3); ek('elle', S.elleV > 2); ek('vurus', vurulan > 0); return O;
}
let gecT = {}; const OLGU = ['temiz', 'top', 'bos', 'radar', 'batarya', 'balistik', 'seyir', 'iha', 'gemi', 'israf', 'komutan', 'elle', 'vurus'];
const KART = {
siper: ['Güçlendirilmiş siper', 'Bataryaların isabet alınca daha az hasar görür.'],
erken: ['Erken uyarı', 'Dalgalardan önce altı saniye fazladan süren var.'],
tahliye: ['Önceden tahliye', 'Halkın bir kısmı şimdiden sığınakta.'],
kum: ['Kum torbaları', 'Korunan yer daha az hasar alır.'],
uzun: ['Ödünç SİPER', 'Bir SİPER bataryası bu savaşta emrinde.'],
gozcu: ['Uydu görüntüsü', 'Karşı taraftaki seyyar rampaların yeri belli.'],
yedek: ['Fazladan mühimmat', 'Her batarya fazladan yedek füzeyle başlar.'],
batarya: ['Ödünç batarya', 'Bir HİSAR-A bataryası bu savaşta emrinde.'],
top: ['Ödünç KORKUT', 'Bir KORKUT bataryası bu savaşta emrinde.'],
tatbikat: ['Taze tatbikat', 'Ekipler ne yapacağını ezbere biliyor.'],
bilgi: ['Sızan plan', 'Düşmanın planı elinde, baskın biraz daha zayıf.'],
ateskes: ['Kırılgan ateşkes', 'Düşman bu sefer daha az kuvvet gönderiyor.'],
devriye: ['Müttefik devriyesi', 'Müttefik uçakları ilk dalganın bir kısmını karşılar.']
};
const ISTEK = {
odenek: ['Ek ödenek', 'Bütçene para eklenir.', 3], muhimmat: ['Mühimmat kolu', 'Her batarya fazladan yedek füze alır.', 2], batarya: ['Takviye batarya', 'Ordu bir bataryayı emrine verir.', 5],
onarim: ['İstihkâm taburu', 'Korunan yer onarılır, siperler güçlenir.', 2], kesif: ['Uydu görüntüsü', 'Seyyar rampaların yeri haritana işlenir.', 2]
};
const HIZLI = { destek: 62, ist: null }; // a quick game has no capital behind it that remembers
const istD = () => W.on && !OPS.end && !sefer() ? HIZLI : K;
const istK = () => W.on && !OPS.end && S_().m ? 'd' + S_().n : 'g' + K.gun;
const istL = () => { const D = istD(), k = istK(); if (!D.ist || D.ist[0] !== k) D.ist = [k, []]; return D.ist[1]; };
const cevapDer = () => { const d = istD().destek; return d >= 72 ? 2 : d >= 38 ? 1 : 0; };
const odMik = () => Math.round([18000, 32000, 48000][cevapDer()] * { kolay: 1.25, orta: 1, gercek: .75 }[zor()] / 500) * 500;
const BATS = { iha: ['top', 'top', 'batarya'], seyir: ['batarya', 'batarya', 'uzun'], gemi: ['batarya', 'batarya', 'uzun'], arh: ['batarya', 'batarya', 'uzun'], balistik: ['batarya', 'uzun', 'uzun'] };
const batSec = () => (BATS[W.on && !OPS.end ? S_().tur : durum().sonrakiTur] || ['top', 'batarya', 'uzun'])[cevapDer()];
const BATK = { top: 'korkut', batarya: 'hisara', uzun: 'siper' };
function istekler() {
const L = istL(), sv = W.on && !OPS.end && !!S_().m, faz = S_().faz, d = cevapDer();
return Object.entries(ISTEK).map(([id, q]) => {
const ne = id === 'odenek' ? nfmt(odMik()) + ' kr' : id === 'batarya' ? SIS[BATK[batSec()]].ad : id === 'muhimmat' ? ['Yarım yük', 'Tam yük', 'Çift yük'][d] : id === 'onarim' ? ['Bir bölük', 'Bir tabur', 'Bir tabur, iş makineleriyle'][d] : 'Taze görüntü';
const kart = { muhimmat: 'yedek', batarya: batSec(), onarim: 'kum', kesif: 'gozcu' }[id];
const kilit = L.includes(id) ? sv ? 'Bu arada istendi, sıradaki arayı bekle' : 'Bugün istendi' : sv && !['hazirlik', 'ara'].includes(faz) ? 'Dalga arasını bekle' : !sv && kart && K.kart[kart] ? 'Sıradaki savaş için zaten hazır' : sv && id === 'batarya' && SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok').length >= 9 ? 'Dokuz bataryadan fazlasını tek ağ taşımaz' : '';
return { id, ad: q[0], txt: q[1], ne, derece: d, bedel: sefer() || !sv ? q[2] + L.length * 2 : 0, kilit };
});
}
const ISTY = { odenek: ['Hazine sıkışık, bugün bu kadarını çıkarabildim. Yarın yine yazın komutanım.', 'Ödenek onaylandı, hesabınıza geçti. Mührü kurumadan yolladım.', 'Bakan kendisi imzaladı, istediğinizden fazlası yolda. Kalemi bana geri vermedi.'],
muhimmat: ['Depoda kalanı gönderiyorum, idareli kullanın.', 'Kamyonlar yola çıktı komutanım, yedekleriniz tamam olacak.', 'İki kol birden yolda. Rampalarınız boş kalmasın.'],
batarya: ['Elimde yedek olarak bu var, hemen yola çıkarıyorum.', 'Yedek batarya emrinize girdi, yerini siz gösterin.', 'Genelkurmay en iyisini ayırdı. Mürettebatı tecrübelidir, güvenebilirsiniz.'],
onarim: ['Bir bölük istihkâm ayırabildim, küreklerini de saydım.', 'İstihkâm taburu yolda, siperleri de onlar kazacak.', 'Tabur iş makineleriyle geliyor, sabaha yer tanınmaz hâle gelir.'],
kesif: ['Görüntü biraz eski ama iş görür.', 'Son geçişin görüntüsü haritanıza işlendi.', 'Uydu bu gece yalnız sizin üstünüzde.'] };
function iste(id) {
geriAl(); const q = istekler().find(a => a.id === id); if (!q) return 'Böyle bir istek yok'; if (q.kilit) return q.kilit;
const sv = W.on && !OPS.end && !!S_().m, d = q.derece, f = { fark: {}, para: 0 }, B = sv ? SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok') : [];
const nereye = batSec();
if (sv && id === 'batarya') { const r = OPS.takviye(BATK[nereye]); if (r !== true) return r; }
istL().push(id);
if (id === 'odenek') { const p = odMik(); OPS.paraEkle(p); f.para = p; }
else if (!sv) K.kart[{ muhimmat: 'yedek', batarya: nereye, onarim: 'kum', kesif: 'gozcu' }[id]] = id === 'muhimmat' || id === 'onarim' ? d + 1 : 1;
else if (id === 'muhimmat') for (const b of B) { if (b.S.fuze.length) b.yedek += Math.max(2, Math.round((b.S.yedek || 4) * [.5, 1, 1.6][d])); }
else if (id === 'onarim') { isle('guc:' + [.08, .15, .24][d]); isle('onar'); }
else if (id === 'kesif') isle('bul');
if (q.bedel) uygula({ destek: -q.bedel }, f);
const r = { id, ad: q.ad, ne: q.ne, derece: d, txt: ISTY[id][d], fark: f.fark, para: f.para }; BUS.emit('komut', { k: 'iste', r }); kaydet(); /* after the talks have noted it */ return r;
}
function durum() {
const L = OPS.sefer.liste, i = L.findIndex(q => q.durum === 'acik'), q = L[i < 0 ? L.length - 1 : i], s = K.son || {};
return { halk: K.halk, moral: K.moral, destek: K.destek, istih: K.istih, gerilim: K.gerilim, gun: K.gun, para: kasa(), bayrak: K.bayrak, kart: K.kart, gel: K.gel, bitti: L.filter(a => a.durum === 'bitti').length, gorev: q.id, sonraki: q.ad, sonrakiYer: q.yer, sonrakiTur: q.cfg.tur, sonrakiTod: q.cfg.tod, wx: q.cfg.wx, rutbe: OPS.kariyer.ad, son: s, yer: s.yer || 'Aydınkale', kazandi: s.kazandi, gecen: s.gecen || 0, vur: s.vur || 0, yarali: s.yarali || 0, kayip: s.kayip || 0, can: s.can === undefined ? 1 : s.can, karsilik: s.karsilik || 0, sivil: s.sivil || 0, faz: S_().faz, dalga: S_().n, savas: !!W.on,
olgu: s.olgu || [], get komutan() { const k = typeof KOMUTAN !== 'undefined' && KOMUTAN.kim; return k ? k.kisa : ''; }, get komutanId() { return typeof KOMUTAN !== 'undefined' && KOMUTAN.D.id || ''; }, get komutanGece() { return typeof KOMUTAN !== 'undefined' && KOMUTAN.D.id ? KOMUTAN.gece(KOMUTAN.D.id) : 0; }, get ekip() { const E = ekipler().sort((a, b) => b.isabet - a.isabet)[0]; return E.isabet ? E.ad : ''; }, get ekipVur() { return Math.max(0, ...ekipler().map(q => q.isabet)); }, get yaraliEkip() { const E = ekipler().find(q => q.hastane); return E ? E.ad : ''; }, get filo() { return typeof HAREKAT !== 'undefined' ? HAREKAT.filo() : null; }, get rakip() { return rakip(); }, get saka() { return hal().saka; }, get topHarc() { return hal().topHarc; }, get enAz() { return hal().enAz; } };
}
let vurT = -999;
function hal() {
const T = W.on ? SAVUN.bat.filter(b => !b.tr && b.key === 'korkut' && b.durum !== 'yok') : [], vurulali = W.on ? S_().t - vurT : 999; let enAz = 999; if (W.on) for (const e of W.list) if (e.alive && e.tr === 1 && e.k === 'fuze' && e.rol === 'taarruz' && e.egri) enAz = Math.min(enAz, e.egri.T - e.et);
return { topVar: T.length > 0, topHarc: T.length ? Math.max(0, ...T.map(b => 1 - b.mer / (b.S.top.mer * b.S.rampa))) : 0, vurulali, enAz, saka: vurulali > 40 && enAz > 20 ? 1 : 0 };
}
const yazi = (t, D) => String(typeof t === 'function' ? t(D) : t).replace(/\{(\w+)\}/g, (a, k) => k === 'YER' ? String(D.yer).toLocaleUpperCase('tr') : D[k] === undefined ? a : typeof D[k] === 'number' ? nfmt(D[k]) : D[k]);
const kisiler = new Map(), ozet = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
let BAG = null;
function zincirKok(id) {
if (!BAG) { BAG = {}; for (const k in OLAY) if (Array.isArray(OLAY[k])) for (const o of OLAY[k]) for (const s of o.sec || []) { const q = s.sonra && bul(s.sonra); if (q && q.kisi === o.kisi && !BAG[q.id]) BAG[q.id] = o.id; } }
let n = 0; while (BAG[id] && n++ < 9) id = BAG[id]; return id;
}
function kisi(k, oy) {
if (OLAY.KISI[k]) return Object.assign({ id: k }, OLAY.KISI[k]);
const id = k + '#' + (oy || 0), kok = zincirKok(oy), h = ozet(`${K.tohum}|${k}|${kok}`); if (kisiler.has(id + h)) return kisiler.get(id + h);
const r = rng(h); r(); const [tip, c, y] = String(k).split(' '), cins = c === 'e' || c === 'k' ? c : r() < .5 ? 'e' : 'k', L = OLAY.AD[cins], ad = L.length ? L[r() * L.length | 0] : cins === 'e' ? 'Ahmet' : 'Ayşe';
const p = { id, tip, cins, yas: +y || 25 + (r() * 40 | 0), ad, unvan: TIP[tip] || '', tohum: 1 + (r() * 1e6 | 0) }; if (kisiler.size > 300) kisiler.clear(); kisiler.set(id + h, p); return p;
}
const TIP = { esnaf: 'Esnaf', ogretmen: 'Öğretmen', ogrenci: 'Öğrenci', cocuk: 'Çocuk', yasli: 'Emekli', doktor: 'Doktor', hemsire: 'Hemşire', ciftci: 'Çiftçi', balikci: 'Balıkçı', isci: 'İşçi', sofor: 'Şoför', itfaiyeci: 'İtfaiyeci', anne: 'Mahalleli', muhtar: 'Muhtar', gazeteci: 'Gazeteci', er: 'Er', cavus: 'Çavuş', subay: 'Subay', gonullu: 'Gönüllü', firinci: 'Fırıncı' };
const YER_H = { meydan: ['Şehir meydanı', 'Dükkânlar açık, herkes bir şey soruyor.'], siginak: ['Metro sığınağı', 'Geceyi burada geçirenlerle konuş.'], hastane: ['Hastane bahçesi', 'Yaralıları ve çalışanları ziyaret et.'], okul: ['Okul bahçesi', 'Öğretmenler ve öğrenciler seni bekliyor.'], pazar: ['Balıkçı pazarı', 'Haber önce buraya düşer.'] };
const ETK = {
toplanti: { ad: 'Karargâh toplantısı', txt: 'Kurmaylar masada. Gündemi dinle, kararı sen ver.', mekan: 'karargah', hak: 0, n: 3, et: ['moral', 'istih'] },
telefon: { ad: 'Bekleyen telefon', txt: 'Hatta biri var.', mekan: 'makam', hak: 0, n: 1, et: ['destek'] },
halk: { ad: 'Halkla görüş', txt: 'Bir yere git, dinle, cevap ver.', mekan: 'meydan', hak: 1, n: 3, et: ['halk'], yer: YER_H },
basin: { ad: 'Basın toplantısı', txt: 'Gazeteciler son baskını soruyor.', mekan: 'basin', hak: 1, n: 4, et: ['halk', 'destek'] },
cephe: { ad: 'Mevzi ziyareti', txt: 'Bataryadaki ekiple çay iç, dertlerini dinle.', mekan: 'mevzi', hak: 1, n: 3, et: ['moral'] },
muttefik: { ad: 'Müttefikle görüntülü görüşme', txt: 'Destek iste, karşılığını konuş.', mekan: 'hat', hak: 1, n: 2, et: ['destek', 'gerilim'] },
tatbikat: { ad: 'Tatbikat', txt: 'Ekipleri yorar ama elleri alışır.', mekan: 'mevzi', hak: 1, n: 1, et: ['moral'] },
kesif: { ad: 'Keşif ve istihbarat', txt: 'Karşı tarafta ne var, gözlerini oraya çevir.', mekan: 'karargah', hak: 1, n: 1, et: ['istih'] },
komutan: { ad: 'Savunma komutanı', txt: 'Hava savunmasını kim yönetsin? Dört aday, dört huy.', mekan: 'makam', hak: 0, n: 0, et: [], ekran: 'komutan' },
hava: { ad: 'Hava Kuvvetleri', txt: 'Bu gece için bir uçuş planla: hedefi sen göster.', mekan: 'karargah', hak: 0, n: 0, et: [], ekran: 'hava' }
};
function ekranKarti(id, q) {
const E = typeof UI !== 'undefined' && (UI.ekranlar || UI.kit && UI.kit.EK); if (!E || !E[q.ekran]) return null; let d = 'acik', txt = q.txt;
if (id === 'komutan') { if (typeof KOMUTAN === 'undefined') return null; const A = KOMUTAN.kim; if (A) txt = `${A.ad} görevde. ${KOMUTAN.TAVIR[KOMUTAN.tavir()][0]} yönetiyor.`; }
else { if (typeof HAREKAT === 'undefined' || K.gun < 2) return null; const F = HAREKAT.filo(); if (F.gun === K.gun) { d = 'yapildi'; txt = F.son && F.son.gun === K.gun ? `${F.son.ad} döndü, sonucu oku.` : 'Bu gecenin uçuşu yapıldı.'; } else if (F.kayip) txt = `${F.f16 + F.kaan + F.kizil} uçak hazır. Bu gece için bir hedef göster.`; }
return { id, ad: q.ad, txt, mekan: q.mekan, hak: 0, durum: d, et: q.et, ekran: q.ekran, yer: undefined };
}
const acikMi = o => { const D = durum(); try { return !o.kos || !!o.kos(D); } catch (x) { console.warn('OLAY', o.id, x.message); return false; } };
function sec_(L, n, f) {
const A = L.filter(o => (!f || f(o)) && !(o.tek && K.gor[o.id]) && !(K.gor[o.id] && K.gun - K.gor[o.id] < 3) && !o.zincir && acikMi(o)).map(o => [Math.pow(R(), 1 / (o.agir || 1)) + (K.gor[o.id] ? 0 : K.eskiGor[o.id] ? .7 : 1.15), o]).sort((a, b) => b[0] - a[0]).map(q => q[1]), out = [];
for (const o of A) { if (out.length >= n) break; if (o.konu && out.some(q => q.konu === o.konu)) continue; out.push(o); }
return out;
}
const birileri = id => K.kuyruk.some(q => q.tur === id && q.gun <= K.gun) || sec_(OLAY[id], 1).length > 0;
function telefonlar() {
if (K.telGun === K.gun) return K.tel || [];
K.telGun = K.gun; const sira = K.kuyruk.filter(q => q.gun <= K.gun && q.tur === 'telefon').map(q => q.id);
K.tel = [...sira, ...sec_(OLAY.telefon, K.gun < 2 ? 0 : R() < .7 ? 1 : 2, o => !sira.includes(o.id)).map(o => o.id)].slice(0, 2); kaydet(); /* the page loaded anew rings the same calls */ return K.tel;
}
function plan() {
geriAl();
return Object.entries(ETK).map(([id, q]) => {
if (q.ekran) return ekranKarti(id, q);
let d = 'acik', txt = q.txt; const T = id === 'telefon' ? telefonlar() : null;
if (K.yap[id]) d = 'yapildi'; else if (q.hak > K.hak) d = 'kilit'; if (T) { if (!T.length) return null; d = 'acik'; const o = bul(T[0]), p = o && kisi(o.kisi, o.id); if (!o) return null; txt = p ? `${p.unvan ? p.unvan + ' ' : ''}${p.ad} hatta.` : txt; }
if (id === 'basin' && !K.son || !K.yap[id] && !T && !birileri(id)) return null;
return { id, ad: q.ad, txt, mekan: q.mekan, hak: q.hak, durum: d, et: q.et, yer: q.yer && Object.entries(q.yer).map(([k, v]) => ({ id: k, ad: v[0], txt: v[1] })) };
}).filter(Boolean);
}
const bul = id => { for (const k in OLAY) if (Array.isArray(OLAY[k])) { const o = OLAY[k].find(q => q && q.id === id); if (o) return o; } return null; };
function basla(id, yer) {
geriAl(); const q = ETK[id]; if (!q) return 'Böyle bir iş yok'; if (q.ekran) return 'Bunun kendi sayfası var'; if (O) return 'Önce süren görüşmeyi bitir';
if (id !== 'telefon' && K.yap[id]) return 'Bugün yapıldı'; if (q.hak > K.hak) return 'Bugün için vaktin kalmadı';
const D = durum(); let L; const mekan = id === 'halk' ? (YER_H[yer] ? yer : 'meydan') : q.mekan;
if (id === 'telefon') { L = telefonlar().slice(0, 1).map(bul).filter(Boolean); K.tel = K.tel.slice(1); }
else { const kq = K.kuyruk.filter(a => a.tur === id && a.gun <= K.gun).map(a => bul(a.id)).filter(Boolean).slice(0, q.n > 2 ? 2 : 1); L = [...kq, ...sec_(OLAY[id], q.n - kq.length, o => (id !== 'halk' || !o.yer || o.yer === mekan || o.yer.includes && o.yer.includes(mekan)) && !kq.includes(o))]; }
if (!L.length) return 'Bugün konuşacak kimse yok';
K.hak -= q.hak; if (id !== 'telefon') K.yap[id] = 1; K.yarim = [id, q.hak, id === 'telefon' ? L[0].id : ''];
O = { etk: id, ad: id === 'halk' ? YER_H[mekan][0] : q.ad, mekan, L, i: 0, n: L.length, fark: {}, para: 0, kart: [], log: [], bas: Object.assign({}, D), secildi: false, tod: K.gun % 3 === 0 ? 'aksam' : 'gunduz' };
O.kisiler = []; for (const o of L) { const p = kisi(o.kisi, o.id); if (!O.kisiler.some(a => a.id === p.id)) O.kisiler.push(p); }
if (id === 'toplanti') for (const k of ['kurmay', 'istihbarat', 'lojistik', 'halkla', 'tabip']) if (OLAY.KISI[k] && !O.kisiler.some(a => a.id === k)) O.kisiler.push(kisi(k));
BUS.emit('komut', { k: 'basla', O }); return O;
}
function soru() {
if (!O || O.i >= O.n) return null; const o = O.L[O.i], D = durum(), p = kisi(o.kisi, o.id);
return { id: o.id, i: O.i, n: O.n, kisi: p, konu: o.konuAd || '', duygu: o.duygu || 'notr', txt: yazi(o.txt, D), sec: o.sec.map((s, i) => ({ i, t: yazi(s.t, D), ses: s.ses || '', ip: ipucu(s), kilit: kilit(s, D, o) })), danis: (o.danis || []).map(d => ({ kisi: kisi(d[0], o.id), txt: yazi(d[1], D) })) };
}
const kilit1 = (s, D) => s.et && s.et.para < 0 && D.para + s.et.para < 0 ? 'Bütçen yetmiyor' : s.kos && !s.kos(D) ? s.kilit || 'Şu an mümkün değil' : '';
const kilit = (s, D, o) => { const q = kilit1(s, D); return q && o && o.sec.every(a => kilit1(a, D)) && s === o.sec[o.sec.length - 1] ? '' : q; };
function ipucu(s) { const z = zor(), L = Object.entries(s.et || {}).filter(q => q[1]).map(([k, v]) => [k, v > 0 ? 1 : -1, Math.abs(v)]); L.sort((a, b) => b[2] - a[2]); return (z === 'kolay' ? L : z === 'orta' ? L.slice(0, 1) : []).map(q => [q[0], q[1]]); }
const kasa = () => W.on && !OPS.end && S_().m ? Math.round(S_().para) : OPS.sefer.para;
function uygula(et, top, desk) {
const art = desk ? K.art = K.art || {} : null;
for (const k in et || {}) { if (k === 'para') { const p0 = kasa(); OPS.paraEkle(et.para); if (top) top.para += kasa() - p0; continue; } if (K[k] === undefined || !GOS[k]) continue; let v = et[k]; if (k === 'halk' && v < 0) v *= 1 - gel('sahra') * .12; const a = K[k]; /* the higher, the harder to win more */ const iyi = k === 'gerilim' ? v < 0 : v > 0, h = k === 'gerilim' ? 100 - a : a; if (v > 0 && k !== 'gerilim') v *= clamp((112 - a) / 52, .25, 1); if (art && iyi) { v /= 1 + (art[k] || 0) / 9; art[k] = (art[k] || 0) + Math.abs(v); } else if (art) v *= 1 + Math.max(0, h - 55) / 50; K[k] = cl(a + v); if (top) top.fark[k] = +((top.fark[k] || 0) + K[k] - a).toFixed(1); }
}
function cevapla(o, s, top) {
const D = durum(), f = { fark: {}, para: 0 }; let yanit = yazi(s.y || '', D), et = s.et;
if (s.risk && R() < s.risk[0]) { et = Object.assign({}, s.et, s.risk[1]); yanit = yazi(s.risk[2], D); f.risk = 1; }
const S1 = O || sefer(); if (S1) uygula(et, f, !!O); if (s.kart && S1) { K.kart[s.kart] = Math.max(1, +K.kart[s.kart] || 0); f.kart = { id: s.kart, ad: KART[s.kart] ? KART[s.kart][0] : s.kart, txt: KART[s.kart] ? KART[s.kart][1] : '' }; }
if (s.bayrak && S1) K.bayrak[s.bayrak] = K.gun; if (s.sonra && S1) { const q = bul(s.sonra); if (q && !K.kuyruk.some(a => a.id === s.sonra)) K.kuyruk.push({ id: s.sonra, tur: turu(q), gun: K.gun + (s.gun || 1) }); }
if (S1) K.gor[o.id] = K.gun; if (s.is) isle(s.is); f.yanit = yanit; f.duygu = s.duygu || (f.risk ? 'kizgin' : ''); return f;
}
const turu = o => Object.keys(OLAY).find(k => Array.isArray(OLAY[k]) && OLAY[k].includes(o));
function sec(i) {
if (!O || O.secildi || O.i >= O.n) return null; const o = O.L[O.i], s = o.sec[i], D = durum(); if (!s || kilit(s, D, o)) return null;
K.kuyruk = K.kuyruk.filter(a => a.id !== o.id); const f = cevapla(o, s); O.secildi = true; K.yarim = 0; for (const k in f.fark) O.fark[k] = +((O.fark[k] || 0) + f.fark[k]).toFixed(1); O.para += f.para; if (f.kart) O.kart.push(f.kart); O.log.push({ soru: yazi(o.txt, D), cevap: yazi(s.t, D), yanit: f.yanit }); f.kisi = kisi(o.kisi, o.id); f.son = O.i >= O.n - 1; BUS.emit('komut', { k: 'cevap', f }); kaydet(); return f;
}
function ileri() { if (!O) return null; if (O.secildi) { O.i++; O.secildi = false; } return O.i >= O.n ? null : soru(); }
function kapat() { if (!O) return null; const r = { ad: O.ad, etk: O.etk, fark: O.fark, para: O.para, kart: O.kart, log: O.log }; if (O.etk === 'kesif' && O.log.length) { const L = TAARRUZ.istih || []; r.txt = L.length ? 'Yeni görüntüler haritaya işlendi.' : ''; K.kesif = K.gun; } K.yarim = 0; O = null; kaydet(); BUS.emit('komut', { k: 'bitti', r }); return r; }
let cT = 0, cN = 0, sesT = -99, sirT = 0, sesN = {};
function isle(is) {
for (const x of [].concat(is)) {
const [a, v] = String(x).split(':'), B = SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok');
if (!W.on) continue;
if (a === 'ateskes') { S_().tut = +v || 12; for (const b of B) { if (b.kural !== 'tut') b.kural0 = b.kural; b.kural = 'tut'; } }
else if (a === 'siren') siren(true); else if (a === 'karart') karart(true); else if (a === 'isik') karart(false);
else if (a === 'yedek') for (const b of B) b.yedek += +v || 2;
else if (a === 'dinlen') for (const b of B) b.ekip.yorgun = Math.max(0, b.ekip.yorgun - (+v || .35));
else if (a === 'onar') for (const b of B) if (b.ariza) b.ariza.kalan = Math.min(b.ariza.kalan, 1);
else if (a === 'ariza') { const b = al(B); if (b) SAVUN.arizaVer(b); }
else if (a === 'sure') { if (S_().bek > 0) S_().bek = Math.max(2, S_().bek + (+v || 15)); }
else if (a === 'guc') { const m = S_().m.id, c = TAARRUZ.kir[m]; if (c !== undefined) TAARRUZ.kir[m] = Math.min(1, c + (+v || .05)); }
else if (a === 'para') S_().para = Math.max(0, S_().para + (+v || 0));
else if (a === 'siginak') S_().siginak = Math.min(1, S_().siginak + (+v || .25));
else if (a === 'bul') { for (const r of TAARRUZ.rampa) if (r.tr === 1 && r.e.alive) TAARRUZ.bul(r.e, 'Seyyar rampa'); }
}
}
function canliTik(dt) {
const S = S_(); if (S.tut > 0 && (S.tut -= dt) <= 0) for (const b of SAVUN.bat) if (b.kural0) { /* an order given meanwhile stands */ if (b.kural === 'tut') b.kural = b.kural0; delete b.kural0; }
if (S.karart) S.karartT = (S.karartT || 0) + dt;
if (S.sirElle) { // only a siren that was never followed by a raid is held against the player; after a raid it falls silent by itself
if (S.hal === 'kirmizi') S.sirBos = 0;
sirT = S.hal === 'beyaz' ? sirT + dt : 0;
if (sirT > (S.sirBos ? 70 : 12)) { const bos = S.sirBos; siren(false); if (bos) { if (sefer()) uygula({ halk: -1.5 }); BUS.emit('note', { txt: 'Boş yere çalan siren halkı yordu', k: 'uyari' }); } }
}
if (C) { C.kalan -= dt / Math.max(1, typeof TIME !== 'undefined' && TIME.k || 1); if (C.kalan <= 0) canliSec(C.sus); return; }
if (!['savunma', 'ara'].includes(S.faz) || S.t < 25 || S.cfg.sefer === 'ilk' && S.n < 2 && S.faz !== 'ara' || S.cfg.canli === 0) return;
if ((cT -= dt) > 0 || cN >= (S.N || 3) + 1 || SAVUN.elle.on || TAARRUZ.dizi || typeof FILM !== 'undefined' && FILM.on) return;
cT = 14; if (R() > .5) return; const F = S.faz === 'ara' ? 'ara' : DUSMAN.aktif ? 'baskin' : 'bekle';
const L = sec_(OLAY.canli, 1, o => (!o.faz || [].concat(o.faz).includes(F)) && (sefer() || !o.sefer) && (!o.saka || hal().saka)); if (!L.length) return; const o = L[0], D = durum(), T = o.sure || 22;
cN++; cT = 55 + R() * 40; C = { o, id: o.id, kisi: kisi(o.kisi, o.id), txt: yazi(o.txt, D), sec: o.sec.map((s, i) => ({ i, t: yazi(s.t, D), ip: ipucu(s), kilit: kilit(s, D, o) })), T, kalan: T, sus: o.sus === undefined ? o.sec.length - 1 : o.sus }; BUS.emit('canli', { on: true, kart: C });
}
function canliSec(i) {
if (!C) return null; const o = C.o, s = o.sec[i] || o.sec[o.sec.length - 1], neden = C.kalan > 0 && kilit(s, durum(), o);
if (neden) { BUS.emit('note', { txt: neden, k: 'uyari' }); return null; }
const f = cevapla(o, s); f.kisi = C.kisi; f.sustu = C.kalan <= 0; if (f.para) S_().para = Math.max(0, S_().para); C = null; BUS.emit('canli', { on: false, sonuc: f }); if (f.yanit) BUS.emit('radio', { who: 'k', ad: f.kisi.ad, txt: f.yanit, pr: 2 }); return f; }
function siren(b) { const S = S_(); b = b === undefined ? !S.sirElle : !!b; if (S.sirElle === b) return b; S.sirElle = b; sirT = 0; S.sirBos = b && S.hal !== 'kirmizi' ? 1 : 0; BUS.emit('siren', { on: b || DUSMAN.aktif, elle: 1 }); return b; }
function karart(b) { const S = S_(); b = b === undefined ? !S.karart : !!b; if (S.karart === b) return b; S.karart = b; BUS.emit('karartma', { on: b }); return b; }
const SES = { siginak: ['Sığınağa inin', 'Vatandaşlar, lütfen en yakın sığınağa inin. Yaşlılara ve çocuklara yardım edin.', { halk: .5 }, .22], sakin: ['Sakin olun', 'Hava savunması görevinin başında. Panik yapmayın, telefonları boş yere meşgul etmeyin.', { halk: 1 }, .08], tesekkur: ['Teşekkür et', 'Bu gece hepiniz çok iyiydiniz. Yanınızdayız.', { halk: 1.5, moral: .5 }, 0] };
function seslen(k) { const q = SES[k]; if (!q) return 'Böyle bir konuşma yok'; if (S_().t - sesT < 80) return `Hoparlörler ${Math.ceil(80 - S_().t + sesT)} saniye sonra hazır`; sesT = S_().t; /* the same words move people once a night */ if (sefer() && !sesN[k]) uygula(q[2]); sesN[k] = 1; S_().siginak = Math.min(1, S_().siginak + q[3] * (.5 + K.halk / 130)); BUS.emit('anons', { k, txt: q[1] }); BUS.emit('radio', { who: 'h', ad: 'Anons', txt: q[1], pr: 2 }); return true; }
function savasBasla(cfg) {
HIZLI.ist = null; gecT = {}; vurT = -999; if (gece) K = JSON.parse(gece); gece = cfg.sefer ? JSON.stringify(K) : null; if (cfg.sefer) delete K.ist; /* a new night: what was asked for in the pauses of the last one is over */ sesN = {};
cT = 30; cN = 0; C = null; sesT = -99; sirT = 0; const S = S_(); S.karart = false; S.sirElle = false; S.yarali = 0; S.tut = 0; if (!cfg.sefer) return; S.para = Math.max(4000, S.para + ETKI.para());
if (K.kart.yedek) for (const b of SAVUN.bat) if (!b.tr) b.yedek += Math.max(2, Math.round((b.S.yedek || 4) * [.5, 1, 1.6][kartD('yedek')])); const y = S.m, ek = [K.kart.batarya ? 'hisara' : '', K.kart.top ? 'korkut' : '', K.kart.uzun ? 'siper' : ''].filter(Boolean); ek.forEach((k, i) => { const ob = SAVUN.kur(k, y.x - 1700 - i * 500, y.z + 1500 - i * 1300, 320, { tr: 0, hazir: 1, tec: .3, misafir: 1 }); if (ob && ob.S) { ob.odunc = 1; ob.ad = 'Misafir ' + ob.ad; } }); if (K.kart.tahliye) S.siginak = .35; if (K.kart.gozcu || K.kesif === K.gun || K.istih > 70) for (const r of TAARRUZ.rampa) if (r.tr === 1) TAARRUZ.bul(r.e, 'Seyyar rampa');
}
function gunBitti(end) {
gece = null; if (C) { C = null; BUS.emit('canli', { on: false }); }
if (typeof KOMUTAN !== 'undefined') KOMUTAN.rapor(end); end.emir = Object.assign({}, SAVUN.emir);
const S = S_(); if (!sefer()) { if (typeof KOMUTAN !== 'undefined') KOMUTAN.bitti(); return; } const vurulan = TAARRUZ.rapor.filter(r => r.hasar > .95).length, g = OPS.sefer.liste.find(q => q.id === S.cfg.sefer) || {};
const s = K.son = { gorev: S.cfg.sefer, ad: g.ad, yer: S.m.kisa || S.m.ad, kazandi: !!end.kazandi, yildiz: end.yildiz || 0, vur: S.vur, gecen: S.gecen, kayip: S.kayip, yarali: Math.round(S.yarali || 0), can: S.can, karsilik: vurulan, sivil: S.sivil || 0, tur: S.tur, tod: S.cfg.tod, siginak: S.sigMax, elle: S.elleV, /* shot down by guns */ top: SAVUN.bat.some(b => b.tr === 0 && b.S.top) ? SAVUN.bat.reduce((n, b) => n + (b.tr === 0 && b.S.top ? b.vur | 0 : 0), 0) : 1, olgu: olgular(S, vurulan), kmt: typeof KOMUTAN !== 'undefined' && KOMUTAN.pay() > .3 ? KOMUTAN.D.id : '' }; end.ekip = ekipSon(); if (end.ekip[0] && end.ekip[0].vur > 1) end.satir.push(['Gecenin ekibi', `${end.ekip[0].ad}${end.ekip[0].lakap ? ' “' + end.ekip[0].lakap + '”' : ''}, ${end.ekip[0].vur} hedef`]); pakt(TAARRUZ.can('pakt'), K.gun + 3);
const f = { fark: {}, para: 0 }, y = s.yildiz; uygula(end.kazandi ? { halk: y * 1.7 - s.gecen * .5 - Math.min(6, s.yarali * .25), moral: y * 2 - s.kayip * 1.2, destek: y * 1.6 + vurulan * .8 - 1, gerilim: vurulan * 2.2 - 1.5 + s.sivil * 14, istih: -3 } : { halk: -5 - Math.min(5, s.yarali * .2), moral: -5, destek: -4, gerilim: 1 + s.sivil * 14, istih: -1 }, f); s.fark = f.fark;
for (const [k, o, h] of [['halk', 50, .15], ['moral', 50, .15], ['destek', 50, .1], ['istih', 40, .14], ['gerilim', 55, .08]]) K[k] = cl(K[k] + (o - K[k]) * h);
if (typeof KOMUTAN !== 'undefined') KOMUTAN.bitti(); if (typeof HAREKAT !== 'undefined') HAREKAT.sabah(); K.gun++; rakipGece(); K.hak = end.kazandi ? 3 : 1; K.yap = {}; K.art = {}; K.kart = {}; K.ust = end.kazandi ? 0 : Math.min(9, (K.ust || 0) + 1); /* after the second defeat in a row the capital sends ammunition, seen as a card on the desk */ if (K.ust > 1) K.kart.yedek = 1; K.gaz = null; O = null; if (end.kazandi && S.cfg.sefer === 'son') K.bit = K.gun; gazete(); if (K.bit === K.gun) final(); /* the ending that was reached stays in the book */ end.komut = { fark: f.fark, yarali: s.yarali }; if (s.yarali) end.satir.push(['Hafif yaralı', String(s.yarali)]);
}
function gazete() {
if (K.gaz) return K.gaz; if (!K.son) return null; const D = durum(), m = OLAY.manset.filter(o => o.agir >= 25 && acikMi(o)).sort((a, b) => b.agir - a.agir)[0] /* the end of the war is never left to chance */ || sec_(OLAY.manset, 1)[0], L = sec_(OLAY.haber, 3), k = sec_(OLAY.kose, 1)[0]; for (const o of [m, ...L, k]) if (o && o.id) K.gor[o.id] = K.gun; const t = new Date(Date.UTC(2031, 2, 5 + K.gun));
K.gaz = { gun: K.gun, tarih: t.toLocaleDateString('tr-TR', { timeZone: 'UTC', day: 'numeric', month: 'long', weekday: 'long' }), manset: m ? yazi(m.m, D) : D.kazandi ? 'HAT TUTULDU' : 'ZOR GECE', spot: m ? yazi(m.s, D) : '', resim: m && m.resim || (D.kazandi ? 'batarya' : 'duman'), yer: D.yer, tod: K.son.tod, haber: L.map(o => ({ b: yazi(o.b, D), t: yazi(o.t, D) })), kose: k ? { ad: k.ad, b: yazi(k.b, D), t: yazi(k.t, D) } : null }; K.arsiv.push({ gun: K.gun, m: K.gaz.manset }); if (K.arsiv.length > 20) K.arsiv.shift(); return K.gaz;
}
function final() { if (!K.bit) return null; const D = durum(), o = OLAY.final.filter(acikMi)[0]; if (o && o.id && K.gun === K.bit && !K.sonlar.includes(o.id)) K.sonlar.push(o.id); return o ? { id: o.id, ad: yazi(o.ad, D), txt: yazi(o.txt, D), satir: (o.satir || []).map(q => yazi(q, D)), resim: o.resim || '' } : { ad: 'Son hat tutuldu', txt: 'Cephe sustu.', satir: [] }; }
function defter() { const L = []; for (const k of ['toplanti', 'telefon', 'halk', 'basin', 'cephe', 'muttefik', 'tatbikat', 'kesif', 'canli']) L.push(...OLAY[k]); const D = durum(); return { bu: L.filter(o => K.gor[o.id]).length, toplam: L.length, kalan: L.filter(o => !K.gor[o.id] && !K.eskiGor[o.id]).length, eski: Object.keys(K.eskiGor).length, son: OLAY.final.filter(o => o.id).map(o => ({ id: o.id, gor: K.sonlar.includes(o.id) ? 1 : 0, ad: K.sonlar.includes(o.id) ? yazi(o.ad, D) : '' })) }; }
BUS.on('carp', d => { if (!W.on || OPS.end || d.tr !== 1) return; const t = d.e && TAR[d.e.type] && TAR[d.e.type].tur, k = t === 'hiper' ? 'balistik' : t; if (k) gecT[k] = (gecT[k] || 0) + 1; if (d.hedef && d.hedef.ad) vurT = S_().t; });
BUS.on('carp', d => { if (!W.on || OPS.end || d.tr !== 1 || !d.hedef || !(d.hedef.ad)) return; const S = S_(), dis = 1 - (S.siginak || 0); S.yarali = (S.yarali || 0) + dis * dis * (S.m.k === 'sehir' ? 9 : 4) * e('yarali', 1) * (.6 + R() * .8); });
const say = (v, y, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : y, nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, dizi = v => Array.isArray(v) ? v : [];
/* a text of the game never holds a mark of html: such a text was not written here and is left out whole */ const soz = (v, y = '', n = 700) => typeof v === 'string' && !/[<>`\\]/.test(v) ? v.replace(/[\u0000-\u001f\u007f]/g, '').replace(/"/g, '”').replace(/'/g, '’').slice(0, n) : y, basit = (v, y) => typeof v === 'string' && /^[a-z0-9_]{1,30}$/i.test(v) ? v : y;
let IDS = null; const bilinen = i => (IDS || (IDS = new Set(Object.values(OLAY).filter(Array.isArray).flat().map(o => o && o.id).filter(Boolean)))).has(i);
let miras = null;
const mirasAl = q => { if (q) { Object.assign(K.eskiGor, q.eskiGor); K.sonlar = q.sonlar.slice(); K.ekip = JSON.parse(JSON.stringify(q.ekip)); if (q.tec) K.kmt = { id: '', tec: Object.assign({}, q.tec), tavir: 'dengeli', yetki: { ates: 1, radar: 1, ikmal: 1, devam: 0 }, gun: 0 }; } };
function load(d) {
K = yeni(); O = C = null; gece = null; if (!d || typeof d !== 'object') { mirasAl(miras); return; } miras = null;
for (const k in ILK) K[k] = cl(say(d[k], ILK[k], 0, 100));
K.gun = Math.round(say(d.gun, 1, 1, 9999)); K.hak = Math.round(say(d.hak, 3, 0, 3)); K.tohum = say(d.tohum, K.tohum, 1, 1e9);
for (const k of ['telGun', 'bit', 'kesif', 'ust']) if (d[k]) K[k] = say(d[k], 0, 0, 9999);
const uyar = { bayrak: i => /^[\wçğıöşüÇĞİÖŞÜ.-]{1,40}$/.test(i) && !(i in {}), gor: bilinen, kart: i => sahip(KART, i), yap: i => sahip(ETK, i) };
for (const k in uyar) { const q = nesne(d[k]); for (const i of Object.keys(q)) if (uyar[k](i) && (typeof q[i] === 'boolean' || typeof q[i] === 'number' && isFinite(q[i]))) K[k][i] = q[i]; }
for (const i of Object.keys(nesne(d.eskiGor))) if (bilinen(i)) K.eskiGor[i] = 1; K.sonlar = [...new Set(dizi(d.sonlar).filter(i => OLAY.final.some(o => o.id === i)))];
{ const L = nesne(d.ekip), al_ = new Set(); for (const i in EKIP) if (sahip(L, i)) { const q = nesne(L[i]), l = Math.round(say(q.l, 0, 0, LAKAP.length)); K.ekip[i] = { g: Math.round(say(q.g, 0, 0, 999)), v: Math.round(say(q.v, 0, 0, 99999)), l: l && !al_.has(l) ? l : 0, h: Math.round(say(q.h, 0, 0, K.gun + 3)) }; if (q.y) K.ekip[i].y = 1; if (l) al_.add(l); } }
if (d.rakip) { const q = nesne(d.rakip); K.rakip = { h: Math.round(say(q.h, 0, 0, Object.keys(DRAV).length - 1)), b: Math.round(say(q.b, K.gun + 3, K.gun, K.gun + 5)), s: Math.round(say(q.s, 0, 0, K.gun + 3)) }; }
for (const k in ILK) { const v = say(nesne(d.art)[k], 0, 0, 100); if (v) (K.art = K.art || {})[k] = v; }
for (const k in GEL) { const v = Math.round(say(nesne(d.gel)[k], 0, 0, 3)); if (v) K.gel[k] = v; }
for (const q of dizi(d.kuyruk)) { const o = q && bul(q.id); if (o && !K.kuyruk.some(a => a.id === q.id)) K.kuyruk.push({ id: q.id, tur: turu(o), gun: say(q.gun, K.gun, 0, 9999) }); }
const hv = nesne(d.hava); if (d.hava) { K.hava = {}; for (const [k, n] of [['f16', 12], ['kaan', 4], ['kizil', 4]]) K.hava[k] = Math.round(say(hv[k], n, 0, n)); for (const k of ['sorti', 'vuran', 'kayip', 'gun']) K.hava[k] = Math.round(say(hv[k], 0, 0, 1e6)); const s0 = nesne(hv.son); if (soz(s0.ad)) K.hava.son = { gun: say(s0.gun, 1, 0, 9999), ad: soz(s0.ad, '', 60), hedef: dizi(s0.hedef).filter(q => Array.isArray(q) && soz(q[0])).map(q => [soz(q[0], '', 60), say(q[1], 0, 0, 1)]).slice(0, 2), kayip: say(s0.kayip, 0, 0, 9) }; }
const km = nesne(d.kmt); if (d.kmt && typeof KOMUTAN !== 'undefined') { const y = nesne(km.yetki), t = nesne(km.tec); K.kmt = { id: sahip(KOMUTAN.ADAY, km.id) ? km.id : '', tec: {}, tavir: sahip(KOMUTAN.TAVIR, km.tavir) ? km.tavir : 'dengeli', yetki: { ates: y.ates === 0 ? 0 : 1, radar: y.radar === 0 ? 0 : 1, ikmal: y.ikmal === 0 ? 0 : 1, devam: y.devam ? 1 : 0 }, gun: 0 }; for (const k in KOMUTAN.ADAY) { const v = Math.round(say(t[k], 0, 0, 999)); if (v) K.kmt.tec[k] = v; } }
if (Array.isArray(d.ist) && /^[dg]\d{1,5}$/.test(d.ist[0])) K.ist = [d.ist[0], dizi(d.ist[1]).filter(i => typeof i === 'string' && sahip(ISTEK, i))];
if (Array.isArray(d.tel)) K.tel = d.tel.filter(i => typeof i === 'string' && bul(i)); else K.telGun = 0;
K.arsiv = dizi(d.arsiv).filter(a => a && soz(a.m)).map(a => Object.assign({ gun: say(a.gun, 1, 0, 9999), m: soz(a.m, '', 120) }, /* the five values of that day, for the curves under the instruments */ Array.isArray(a.g) && a.g.length === 5 ? { g: a.g.map(v => say(v, 50, 0, 100)) } : 0)).slice(-20);
const s = nesne(d.son), sg = OPS.sefer.liste.find(q => q.id === s.gorev); if (sg) {
K.son = { gorev: sg.id, ad: sg.ad, kazandi: !!s.kazandi, yer: soz(s.yer, 'Aydınkale', 60), can: say(s.can, 1, 0, 1), tur: sahip(DUSMAN.AD, s.tur) ? s.tur : sg.cfg.tur, tod: basit(s.tod, sg.cfg.tod), olgu: OLGU.filter(k => dizi(s.olgu).includes(k)), kmt: typeof KOMUTAN !== 'undefined' && sahip(KOMUTAN.ADAY, s.kmt) ? s.kmt : '', fark: {} };
for (const k of ['yildiz', 'vur', 'gecen', 'kayip', 'yarali', 'karsilik', 'sivil', 'elle', 'siginak']) K.son[k] = say(s[k], 0, 0, 1e6); /* a save without them says nothing about the guns */ K.son.top = say(s.top, 1, 0, 1e6);
for (const k in ILK) { const v = say(nesne(s.fark)[k], 0, -100, 100); if (v) K.son.fark[k] = v; }
}
const g = nesne(d.gaz); if (g.manset && K.son) K.gaz = {
gun: say(g.gun, K.gun, 1, 9999), tarih: soz(g.tarih, '', 60), manset: soz(g.manset, 'ZOR GECE', 120), spot: soz(g.spot), resim: basit(g.resim, 'batarya'), yer: soz(g.yer, K.son.yer, 60), tod: basit(g.tod, 'gece'),
haber: dizi(g.haber).filter(h => h && h.b && h.t).slice(0, 5).map(h => ({ b: soz(h.b), t: soz(h.t) })).filter(h => h.b && h.t), kose: g.kose && soz(g.kose.b) && soz(g.kose.t) ? { ad: soz(g.kose.ad), b: soz(g.kose.b), t: soz(g.kose.t) } : null
};
const y = dizi(d.yarim); if (typeof y[0] === 'string' && sahip(ETK, y[0])) { if (y[0] === 'telefon') { if (bul(y[2]) && !K.tel.includes(y[2])) K.tel.unshift(y[2]); } else { K.hak = Math.min(3, K.hak + say(y[1], 0, 0, 1)); delete K.yap[y[0]]; } }
}
const kaydet = () => { try { localStorage.setItem('kh-kariyer', JSON.stringify(OPS.save())); } catch (x) { } };
return {
GOS, GEL, KART, ETK, YER: YER_H, TIP, e, get K() { geriAl(); return K; }, get O() { return O; }, get canli() { if (C && !W.on) C = null; return C; }, get gun() { return K.gun; }, get hak() { return K.hak; }, get son() { return K.son; }, durum, plan, basla, soru, sec, ileri, kapat, canliSec, siren, karart, SES, seslen, gel, gelFiyat, gelistir, istekler, iste, gazete, final, defter, bul, kisi, yazi, isle, uygula, kaydet, hal, /** the crews */ ekipler, ekipSec, ekipYildiz, HUY, /** the man over there: {ad, unvan, huy, huyAd, txt, bilinir, sus, olgu} */ rakip,
get acik() { return OPS.sefer.liste[0].durum === 'bitti' || !!K.son; },
kartlar: () => Object.keys(K.kart).filter(k => KART[k]).map(k => ({ id: k, ad: KART[k][0], txt: KART[k][1] })),
tick: canliTik, savasBasla, gunBitti, /** seconds until the loudspeakers are ready again, 0 = now */ get sesBek() { return Math.max(0, Math.ceil(80 - S_().t + sesT)); },
save() { geriAl(); return gece && W.on && !OPS.end ? JSON.parse(gece) : K; },
load, /** a save from before the commander's days: so many nights are already behind him */
eski(n, bit) { if (n > 0) { K.gun = n + 1; if (bit) K.bit = K.gun; } },
sifirla(hep) { const q = { eskiGor: Object.assign({}, K.eskiGor), sonlar: K.sonlar || [], ekip: {}, tec: K.kmt && K.kmt.tec }; for (const i of Object.keys(K.gor)) q.eskiGor[i] = 1; for (const i of Object.keys(K.ekip || {})) q.ekip[i] = Object.assign({}, K.ekip[i], { h: 0 }); K = yeni(); O = C = null; gece = null; miras = hep ? null : q; mirasAl(miras); }
};
})();