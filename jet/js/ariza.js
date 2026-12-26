'use strict';
const ARIZA = (() => {
const { sin, cos, abs, max, min, sqrt, exp, hypot, atan2, PI } = Math, ISIM = ['motor', 'kanat', 'kuyruk', 'sensor'];
const ZOR = {
kolay:  { vur: .55, cok: 1, kendi: 0, sans: .25, bas: 100, yan: .006, sonN: 7, oto: 28, his: .45, enaz: .45, siz: .35, tut: 1, enazHp: .25 },
orta:   { vur: 1.35, cok: 3, kendi: .6, sans: .8, bas: 60, yan: .009, sonN: 30, oto: 0, his: .8, enaz: .12, siz: .7, tut: .9, enazHp: .06 },
gercek: { vur: 2.3, cok: 6, kendi: 1, sans: 2, bas: 0, yan: .0105, sonN: 60, oto: 0, his: 1, enaz: 0, siz: 1, tut: .75, enazHp: 0 }
};
const zor = () => ZOR[typeof FDM !== 'undefined' && FDM.assist] || ZOR.kolay;
const TIP = {
yangin:    { ad: 'Motorda yangın', ne: 'Motorun içinde alev var, söndürmezsen uçak yavaş yavaş hasar alır.', onem: 3, ses: 'yangin', parca: 'motor', yap: ['sondur', 'kapat', 'us'] },
motor:     { ad: 'Motor durdu', ne: 'Bir motorun itkisi gitti, uçak burnunu o yana çeker.', onem: 3, ses: 'motordurdu', parca: 'motor', yap: ['yeniden', 'yukat', 'us'] },
itkiyok:   { ad: 'İtki yok', ne: 'Hiçbir motor çalışmıyor, uçak şimdi bir planör gibi süzülüyor.', onem: 3, ses: 'motordurdu', parca: 'motor', yap: ['yeniden', 'suzul', 'atla'] },
oksuruk:   { ad: 'Motor öksürüyor', ne: 'Hava girişi bozuldu, motor boğuluyor. Gazı kısınca düzelir.', onem: 2, ses: 'motorisi', parca: 'motor', yap: ['gazkis'] },
isi:       { ad: 'Motor çok ısındı', ne: 'Art yakıcı uzun süre açık kaldı, motor dinlenmek istiyor.', onem: 2, ses: 'motorisi', parca: 'motor', yap: ['gazkis'] },
kacak:     { ad: 'Yakıt kaçağı', ne: 'Depo delindi, arkanda yakıt izi bırakıyorsun.', onem: 2, ses: 'kacak', parca: 'kanat', yap: ['capraz', 'us'] },
hidrolik:  { ad: 'Hidrolik basıncı düşüyor', ne: 'Kumandaları iten yağ azaldı, uçak çubuğa geç cevap verir.', onem: 2, ses: 'hidrolik', parca: 'kuyruk', yap: ['yedekhid', 'us'] },
ucus:      { ad: 'Uçuş kumandası arızalı', ne: 'Kumanda bilgisayarı şaşırdı, uçak hafifçe yalpalar.', onem: 3, ses: 'ucus', parca: 'kuyruk', yap: ['yedekucus', 'us'] },
elektrik:  { ad: 'Jeneratör durdu', ne: 'Uçak aküden besleniyor, akü bitince ekranlar kararır.', onem: 2, ses: 'elektrik', parca: 'sensor', yap: ['elkreset', 'us'] },
radar:     { ad: 'Radar kapandı', ne: 'Uzaktaki uçakları göremezsin, füzelerin geç kilitlenir.', onem: 2, ses: 'radarariza', parca: 'sensor', yap: ['radarreset'] },
link:      { ad: 'Veri bağlantısı koptu', ne: 'Arkadaşlarının gördüklerini artık ekranında göremezsin.', onem: 1, ses: 'link', parca: 'sensor', yap: ['linkreset'] },
takim:     { ad: 'İniş takımı takıldı', ne: 'Tekerlekler inmedi. Kilidi açarsan kendi ağırlığıyla iner.', onem: 3, ses: 'takim', parca: 'govde', yap: ['elletakim', 'us'] },
takimkirik:{ ad: 'İniş takımı kırık', ne: 'Tekerlekler inmeyecek. Yavaş ve düz gelirsen gövde üzerine inebilirsin.', onem: 3, ses: 'takim', parca: 'govde', us: 1, yap: ['govde', 'bosalt', 'atla'] },
lastik:    { ad: 'Lastik patladı', ne: 'Yerde uçak patlak lastiğin tarafına çeker, düz tutmaya çalış.', onem: 2, ses: 'lastik', parca: 'govde', us: 1, yap: ['parasut', 'kanca', 'anladim'] },
fren:      { ad: 'Fren tutmuyor', ne: 'Tekerlek frenleri boşaldı. Paraşüt ve pist sonundaki kablo durdurur.', onem: 2, ses: 'fren', parca: 'govde', us: 1, yap: ['parasut', 'kanca', 'anladim'] },
frenisi:   { ad: 'Frenler çok sıcak', ne: 'Frenler kızardı, soğuyana kadar zayıf tutar.', onem: 2, ses: 'fren', parca: 'govde', yap: ['parasut', 'kanca'] },
flap:      { ad: 'Flap takıldı', ne: 'Kanadın iniş parçası açılmıyor, inişte biraz daha hızlı gel.', onem: 1, ses: 'flap', parca: 'kanat', us: 1, yap: ['us', 'anladim'] },
kanopi:    { ad: 'Kabin camı çatladı', ne: 'İçeri rüzgâr giriyor, hava seyreliyor. Yavaşla ve alçal.', onem: 2, ses: 'kanopi', parca: 'govde', us: 1, yap: ['alcal', 'us', 'anladim'] },
oksijen:   { ad: 'Oksijen azaldı', ne: 'Yüksekte nefesin yetmez ve görüşün kararır.', onem: 3, ses: 'oksijen', parca: 'govde', yap: ['oksijen', 'alcal'] },
buz:       { ad: 'Buzlanma', ne: 'Kanatlarda buz birikti, uçak ağırlaştı ve yavaşladı.', onem: 2, ses: 'buz', parca: 'kanat', yap: ['deicing', 'alcal'] },
kum:       { ad: 'Motora kum doldu', ne: 'Hava filtresi tıkanıyor, motor güç kaybediyor.', onem: 2, ses: 'kum', parca: 'motor', yap: ['temizle', 'yuksel'] }
};
const YAP = {
sondur:    { ad: 'Söndür', txt: 'Bir söndürme tüpü boşaltır, alev söner.' },
kapat:     { ad: 'Motoru kapat', txt: 'Yakıtı keser, yangın kendi kendine söner.' },
yeniden:   { ad: 'Yeniden çalıştır', txt: 'Motoru havada tekrar ateşler, birkaç saniye sürer.' },
gazkis:    { ad: 'Gazı kıs', txt: 'Gazı yarıya indirir, motor rahatlar.' },
capraz:    { ad: 'Çapraz besle', txt: 'Delik depoyu önce yakar, sağlam depoyu ayırır.' },
bosalt:    { ad: 'Yakıtı boşalt', txt: 'Fazla yakıtı havada bırakır, uçak hafifler ve iniş yumuşar.' },
yukat:     { ad: 'Yükü bırak', txt: 'Bombaları ve tankları bırakır, uçak hafifler.' },
yedekhid:  { ad: 'Yedek pompa', txt: 'Yedek pompa basıncı ayakta tutar, uçak yeniden canlanır.' },
yedekucus: { ad: 'Yedek kumanda', txt: 'Yedek bilgisayara geçer. Uçak ağırlaşır ama söz dinler.' },
elkreset:  { ad: 'Jeneratörü aç', txt: 'Jeneratörü kapatıp yeniden açar.' },
radarreset:{ ad: 'Radarı yeniden aç', txt: 'Radar birkaç saniye kapanır ve yeniden açılır.' },
linkreset: { ad: 'Yeniden bağlan', txt: 'Veri bağlantısını baştan kurar.' },
elletakim: { ad: 'Elle indir', txt: 'Kilidi açar, tekerlekler ağırlığıyla iner. Bir daha toplanmaz.' },
govde:     { ad: 'Gövde inişi', txt: 'Kule piste köpük serer, itfaiye yanında bekler.' },
parasut:   { ad: 'Fren paraşütü', txt: 'Tekerlekler yere değince arkada paraşüt açılır.' },
kanca:     { ad: 'Kancayı indir', txt: 'Pist sonundaki kablo uçağı yakalar.' },
deicing:   { ad: 'Buz çöz', txt: 'Kanat ısıtıcıları buzu eritir.' },
temizle:   { ad: 'Filtreyi temizle', txt: 'Filtreye ters hava üfler, kum dışarı atılır.' },
oksijen:   { ad: 'Yedek oksijen', txt: 'Koltuğundaki yedek tüpü açar.' },
alcal:     { ad: 'Alçal', txt: 'Oto pilot seni rahat nefes alınan yüksekliğe indirir.' },
yuksel:    { ad: 'Yüksel', txt: 'Oto pilot kumun üstüne çıkar.' },
us:        { ad: 'En yakın üsse', txt: 'Oto pilot seni en yakın üsse götürür.' },
suzul:     { ad: 'Süzülerek in', txt: 'Oto pilot motorsuz süzülür ve üsse iner.' },
atla:      { ad: 'Koltuğu çek', txt: 'Paraşütle atlarsın, helikopter seni almaya gelir.' },
anladim:   { ad: 'Anladım', txt: 'Uyarıyı susturur. Üste tamir edilir.' }
};
const CHUTE = { kaan: 1, f16: 1, mig29: 1, su35: 1, su57: 1, j10: 1, j20: 1 };
const G = { duman: 0, alev: 0, dumanYer: [0, 0, 6], yakit: 0, yakitYer: [0, 0, 4], buhar: 0, buharYer: [0, 0, 5], kivilcim: 0, kivilcimYer: [0, -1, 2], ekran: 1, titre: 0, catlak: 0, ruzgar: 0, buz: 0, kum: 0, sarsinti: 0, takimAcik: 0, egik: 0, cekme: 0, kanca: 0, onem: 0,
kopuk: { on: false, f0: 0, f1: 0, x: 0, z: 0, y: 0, hdg: 0, len: 0, w: 0, id: '' }, simsek: 0, kus: 0 };
const AYAR = { acik: true, sans: true, oto: true, parasut: true, kablo: true };
let R = rng(77), LT = -1, hooked = false, SAG = null; const f = [0, 0, 0], u = [0, 0, 0], T3 = [0, 0, 0], T4 = [0, 0, 0];
const yeniS = n => ({ motor: Array.from({ length: n }, () => ({ ok: 1, isi: .3, yangin: 0, yt: 0, n: 1, k: 'calisiyor', bt: 0, oks: 0, kapali: false })), itki: 1, sise: 2, hid: 1, hidS: 0, hidY: false, elk: 1, aku: 1, jen: 1, jenN: 0, yakitS: 0, yan: 0, pay: .5, capraz: false, bosalt: 0, tekerlek: { on: 1, sol: 1, sag: 1 }, takim: 'ok', takimP: 0, takimN: 0, takimT: 0,
fren: 1, frenIsi: 0, flap: 1, kanopi: 1, radar: 1, radarT: 0, link: 1, linkT: 0, oksijen: 1, oksY: 0, oksT: 0, hip: 0, buz: 0, isit: 0, kum: 0, temiz: 0, ucus: 1, ucusY: false, cekme: 0, cekT: false, govde: null, govdeOk: false, yuk: 0, gT: 0, hizT: 0, abT: 0,
son: { motor: 0, kanat: 0, kuyruk: 0, sensor: 0 }, hp: 1, yakit: 0, n: 0, t0: W.t, p: 0, qr: 0, ac: 0, gp: 0, v: 0, modR: 0, modB: 1, uy: {}, L: [], sus: {}, otoT: 0, otoI: 0, suzT: 0, SZ: null, neden: '', temizT: 0, yerde: 0 });
function s(e) { e = e === undefined ? W.me : e; if (e && e.ar) return e.ar; if (e && e === W.me && e.J) return kur(e); return SAG || (SAG = yeniS(2)); }
function kur(e) { const q = e.ar = yeniS(e.J.nEng || 1); q.hp = e.hp; q.yakit = e.fuel; q.gp = e.gearPos || 0; if (e.hasar) for (const k of ISIM) q.son[k] = e.hasar[k] || 0; if (e.hasar && e.hasar.motor > 0) for (const m of q.motor) m.ok = 1 - e.hasar.motor; R = rng((e.id || 1) * 977 + 13); return q; }
function reset() { if (W.me) W.me.ar = null; K.v = null; LT = -1; gozSil(); }
const say = (txt, pr = 3, who = 'k') => BUS.emit('radio', { who, txt, pr });
const not = (txt, k = 'bilgi') => { if (typeof UI !== 'undefined' && UI.note) UI.note(txt, k); };
const ders = () => typeof OPS !== 'undefined' && !!OPS.gorev && OPS.gorev.tur === 'egitim';
const sayi = q => { let n = 0; for (const k in q.uy) if (q.uy[k] > 0 && TIP[k].onem > 1) n++; return n; };
function boz(e, k, yan) {
const q = s(e), Z = zor(), n = q.motor.length; if (q === SAG) return false; SZ.t = -1; const y = yan === undefined ? R() < .5 ? 0 : 1 : yan, m = q.motor[min(n - 1, y)];
switch (k) {
case 'yangin': if (!m.yangin) { m.yangin = .35; m.yt = 0; } break;
case 'motor': m.n = min(m.n, .6); m.k = 'durdu'; m.kapali = false; m.bt = 0; break;
case 'itkiyok': for (const a of q.motor) { a.k = 'durdu'; a.bt = 0; } break;
case 'bitik': m.ok = 0; m.k = 'bitik'; break;
case 'oksuruk': m.oks = 3; break;
case 'isi': m.isi = 1.08; break;
case 'kacak': q.yan = y; q.capraz = false; q.yakitS = max(q.yakitS, (e.J.fuel || 5000) / 1000 * (.8 + .8 * R()) * Z.siz); break;
case 'hidrolik': q.hidS = max(q.hidS, (.012 + .02 * R()) * (Z.oto ? .7 : 1)); q.hid = min(q.hid, .72); break;
case 'ucus': q.ucus = min(q.ucus, .35); q.ucusY = false; break;
case 'elektrik': q.jen = 0; break;
case 'radar': q.radar = 0; break;
case 'link': q.link = 0; break;
case 'takim': if (q.takim !== 'ok' || e.gearPos > .5) return false; q.takim = 'takildi'; q.takimP = R() < .5 ? 0 : .22; q.takimN = 0; break;
case 'takimkirik': if (e.gearPos > .5) return false; q.takim = 'kirik'; q.takimP = .12; break;
case 'lastik': { const w = yan === 2 || yan === undefined && R() < .2 ? 'on' : y ? 'sag' : 'sol'; q.tekerlek[w] = 0; break; }
case 'fren': q.fren = 0; break;
case 'frenisi': q.frenIsi = 1.15; break;
case 'flap': q.flap = 0; break;
case 'kanopi': q.kanopi = min(q.kanopi, .5); break;
case 'oksijen': q.oksijen = 0; break;
case 'buz': q.buz = max(q.buz, .75); break;
case 'kum': q.kum = max(q.kum, .7); break;
default: return false;
}
denetle(e, q); return true;
}
const PARCA = {
motor: [['yangin', 34], ['motor', 24], ['kacak', 16], ['hidrolik', 14], ['elektrik', 12]],
kanat: [['kacak', 36], ['hidrolik', 20], ['flap', 14], ['takim', 14], ['lastik', 10], ['fren', 6]],
kuyruk: [['hidrolik', 38], ['ucus', 32], ['elektrik', 14], ['fren', 8], ['motor', 8]],
sensor: [['radar', 34], ['link', 16], ['elektrik', 16], ['oksijen', 12], ['kanopi', 22]]
};
const TOPL = ['kacak', 'hidrolik', 'takim', 'motor', 'ucus', 'yangin'];
function sec(L, q, kolay) { let t = 0; for (const a of L) if (!(q.uy[a[0]] > 0)) t += a[1]; let r = R() * t; for (const a of L) if (!(q.uy[a[0]] > 0) && (r -= a[1]) <= 0) { return kolay && a[0] === 'motor' ? 'oksuruk' : a[0]; } return null; }
function vuruldu(d) {
const e = d.e; if (e !== W.me || !e.alive || !e.J || !e.hasar || !AYAR.acik || !(e.hp > 0) || d.why === 'yangin' || d.why === 'yer') return; const q = s(e), Z = zor(), x = (d.pts || 0) / (e.hpMax || 100); let par = null, art = 0;
for (const k of ISIM) { const a = (e.hasar[k] || 0) - q.son[k]; if (a > art) { art = a; par = k; } } let yan; if (d.by && d.by.x !== undefined) { const b = Q.inv(e.q, d.by.x - e.x, d.by.y - e.y, d.by.z - e.z, T3), l = hypot(b[0], b[2]) || 1; yan = b[0] / l > .25 ? 1 : b[0] / l < -.25 ? 0 : undefined; if (-b[2] / l > .8 && par !== 'motor' && R() < .5) par = 'sensor'; }
if (yan === undefined) yan = R() < .5 ? 0 : 1; esle(e, q, yan); if (ders() || W.t - q.t0 < Z.bas * .5 || sayi(q) >= Z.cok) return;
if (d.why === 'sert') return; if (R() > 1 - exp(-x * Z.vur)) return; const k = sec(PARCA[par] || PARCA.kanat, q, Z.oto > 0); if (k) { q.neden = 'vurus'; boz(e, k, yan); }
if (!Z.oto && x > .3 && sayi(q) < Z.cok && R() < x * .8) { const z = TOPL[R() * TOPL.length | 0]; if (!(q.uy[z] > 0)) boz(e, z, yan); } if (Z.enaz === 0 && x > .45 && par === 'kanat' && q.takim === 'ok' && e.gearPos < .5 && R() < .22) boz(e, 'takimkirik');
}
function esle(e, q, yan) {
const H = e.hasar, a = H.motor - q.son.motor, n = q.motor.length, Z = zor(); if (a > 1e-6) { const m = q.motor[yan === undefined ? 0 : min(n - 1, yan)]; let rest = a * n; const w = min(rest, m.ok - Z.enaz); m.ok -= max(0, w); rest -= max(0, w); if (n > 1 && rest > 0) { const o = q.motor[m === q.motor[0] ? 1 : 0]; o.ok = max(Z.enaz, o.ok - rest); } if (Z.enaz === 0 && m.ok < .06 && m.k === 'calisiyor') { m.k = 'bitik'; } }
else if (a < -1e-6) { const t = H.motor <= 0 ? 1 : -a / max(1e-6, q.son.motor); for (const m of q.motor) { m.ok = min(1, m.ok + (1 - m.ok) * t); if (m.k === 'bitik' && m.ok > .3) m.k = 'durdu'; } }
for (const k of ISIM) q.son[k] = H[k];
if (e.hp > q.hp + .15) { q.hp = e.hp; onar(e); } q.hp = e.hp;   // refuel ring, revive: everything is new again
}
function tick(dt) {
if (!(dt > 0)) return; if (!hooked) kanca(); if (W.t < LT) { K.v = null; } LT = W.t; K.tick(dt); const e = W.me; if (!e || !e.J || !e.F || !e.alive || e.ray || !FDM.K[e.type]) { if (G.onem || G.duman || G.yakit || G.ekran < 1 || G.kivilcim) gozSil(); return; }
const q = s(e), Z = zor(); if (!AYAR.acik) { esle(e, q); hatirla(e, q); return; }
esle(e, q); sistem(e, q, dt, Z); if (!e.alive) return; if (e.gnd) yerde(e, q, dt, Z); else havada(e, q, dt, Z); ucus(e, q, dt, Z);
if (q.n++ % 10 === 0) { hava(e, q, dt * 10, Z); denetle(e, q); otomat(e, q, dt * 10, Z); goz(e, q); } hatirla(e, q);
}
function hatirla(e, q) { const F = e.F; q.p = F.p; q.qr = F.qr; q.ac = F.ac; q.gp = e.gearPos; q.v = e.tas; q.yakit = e.fuel; }
function sistem(e, q, dt, Z) {
const M = q.motor, n = M.length, H = e.hasar, thr = e.thrN || 0, S = e._s; let itki = 0, ates = 0;
if (S && S.yan > 0) { S.yan = 0; e.yanik = false; let m = M[0]; for (const a of M) if (a.ok < m.ok) m = a; if (W.t - q.t0 > Z.bas * .5 && !m.yangin && m.k !== 'bitik') { m.yangin = .3; m.yt = 0; } }  // the fire of SILAH becomes a fire with a place and a button
for (let i = 0; i < n; i++) {
const m = M[i]; if (m.ok < Z.enaz) m.ok = Z.enaz;
if (m.yangin > 0) { m.yt += dt; const kes = m.k !== 'calisiyor' && m.k !== 'basliyor'; m.yangin = kes ? m.yangin - dt / 9 : min(1, m.yangin + dt * .06); if (m.yt > Z.sonN) m.yangin -= dt * .25; if (m.yangin <= 0) m.yangin = 0; else { ates = max(ates, m.yangin); if (e.hp > Z.enazHp) e.hp -= dt * Z.yan * (.4 + m.yangin); m.ok = max(Z.enaz, m.ok - dt * Z.yan * .5); if (!Z.oto && m.yt > 22 && R() < dt * .03 * m.yangin && sayi(q) < Z.cok) boz(e, R() < .5 ? 'hidrolik' : 'elektrik'); } }
if (m.ok <= .04 && m.k !== 'bitik') m.k = 'bitik'; if (m.k === 'bitik' && Z.enaz > 0 && m.ok > .1) m.k = 'durdu';
if (m.k === 'basliyor') { m.n = min(1, m.n + dt / 6); if (m.n >= .7) { m.k = 'calisiyor'; m.kapali = false; BUS.emit('ariza', { e, k: 'motor', ad: 'Motor çalışıyor', on: false, onem: 1, ne: 'İtki geri geldi.' }); } } else if (m.k === 'calisiyor') m.n = min(1, m.n + dt * .3); else m.n = max(0, m.n - dt * .35);
if (m.oks > 0) { m.oks -= dt * (e.ctl.thr < .72 ? 4 : .35); if (m.oks <= 0) m.oks = 0; }
const ab = (e.ab || 0) * (m.k === 'calisiyor' ? 1 : 0); m.isi += ((.3 + .42 * thr * m.n + ab * (.5 + .22 * (1 - m.ok) + .2 * q.kum) + m.yangin * .5) - m.isi) * dt / (ab > .1 ? Z.kendi >= 1 ? 95 : 160 : 40); if (!Z.kendi) m.isi = min(m.isi, .98);
if (m.isi > 1 && Z.kendi) { m.ok = max(Z.enaz, m.ok - dt * .0016 * Z.kendi); if (m.isi > 1.12 && R() < dt * .004 * Z.kendi && !m.yangin) boz(e, 'yangin', i); }
itki += m.n * (.35 + .65 * m.ok) * (m.oks > 0 && sin(W.t * 19) > -.2 ? .35 : 1) * (m.isi > 1 ? .9 : 1) / n;
}
q.itki = itki * (1 - .25 * q.kum) * (1 - .12 * q.buz); if (ates > 0) { e.yanik = true; if (e.hp <= 0) { SILAH.hasar(e, 99999, null, 'yangin'); return; } } else if (e.yanik) e.yanik = false;
if (e.fuel > q.yakit + 1 || !(q.pay >= 0)) q.pay = .5; if (q.yakitS > 0 && e.fuel > 0) { let a = q.yakitS * dt; if (q.capraz) { const use = max(0, q.yakit - e.fuel), own = q.yan ? (1 - q.pay) * e.fuel : q.pay * e.fuel; a = min(a, own); const left = max(0, own - a - use), t = e.fuel - a; e.fuel = max(0, t); q.pay = e.fuel > 1 ? clamp(q.yan ? 1 - left / e.fuel : left / e.fuel, 0, 1) : .5; if (left < 1) { q.yakitS = 0; q.capraz = false; q.pay = q.yan ? 1 : 0; } } else e.fuel = max(0, e.fuel - a); }
else q.pay += (.5 - q.pay) * min(1, dt * .02); if (q.bosalt > 0) { const lim = (e.J.fuel || 5000) * .3; e.fuel = e.fuel > lim ? e.fuel - min(e.fuel - lim, (e.J.fuel || 5000) * dt / 40) : e.fuel; if (e.fuel <= lim + 1) q.bosalt = 0; }
if (q.hidS > 0) q.hid = max(0, q.hid - q.hidS * dt); if (q.hidY) q.hid = max(q.hid, .62); if (q.itki < .05 && e.ias < 160 && !e.gnd && !q.hidY) q.hid = max(.35, q.hid - dt * .02);
if (q.jen <= 0 && !e.gnd) q.aku = max(0, q.aku - dt / (Z.oto ? 900 : Z.kendi < 1 ? 480 : 260)); else if (q.jen > 0) q.aku = min(1, q.aku + dt / 40); q.elk = q.jen > 0 ? 1 : .16 + .84 * clamp(q.aku * 2.2, 0, 1) * .9;
if (q.radarT > 0 && (q.radarT -= dt) <= 0) { q.radar = H.sensor > .75 ? .5 : 1; } if (q.linkT > 0 && (q.linkT -= dt) <= 0) q.link = 1;
{ const w = (q.radar < .5 || q.elk < .3 ? .12 : q.radar), b = e.mod; if (w < 1 || q.modR) { const o = b || (e.mod = {}); if (o.radar !== q.modR) q.modB = o.radar || 1; q.modR = w < 1 ? max(.05, q.modB * w) : 0; o.radar = w < 1 ? q.modR : q.modB; } }
const y = e.y, kab = q.kanopi < .6 || q.oksijen < .3 ? y : 0; if (q.oksY > 0) q.oksY = max(0, q.oksY - dt); q.hip = clamp(q.hip + (kab > 4200 && !(q.oksY > 0) ? (kab - 4200) / 4000 * dt / (Z.oto ? 60 : 26) : -dt / 7), 0, 1); if (q.hip > .02) e.blackout = max(e.blackout || 0, sstep(.25, 1, q.hip) * (Z.oto ? .2 : Z.kendi < 1 ? .55 : .85));
}
function ucus(e, q, dt, Z) {
const F = e.F, k = FDM.K[e.type], H = e.hasar, m = F.m || k.mc, c = e.ctl, rho = 1.225 * AIR.rho(e.y), qS = .5 * rho * e.tas * e.tas * k.S; Q.rot(e.q, 0, 0, -1, f);
const hp0 = (1 - .85 * H.motor) * (H.motor > .35 && sin(W.t * 17 + e.id) > .8 ? .5 : 1), T0 = (e.thrK || 0) * 1000, T1 = T0 / hp0 * q.itki, dT = T1 - T0; if (abs(dT) > 1) { const a = dT / m * dt; e.vx += f[0] * a; e.vy += f[1] * a; e.vz += f[2] * a; const r = hp0 / max(.05, q.itki), t = F.trm; F.trm = min(1.1, t * r <= 1 ? t * r : 1 + .15 * (t * r - 1)); const d = q.yakit - e.fuel; if (d > 0 && d < 3) e.fuel += d * (1 - min(1, q.itki / hp0)) * .9; e.thrK = T1 / 1000; }
let cd = .022 * q.buz; for (const a of q.motor) if (a.n < .3) cd += .0025; if (cd > 0 && e.tas > 20) { const a = -cd * qS / m * dt / e.tas; e.vx += e.vx * a; e.vy += e.vy * a; e.vz += e.vz * a; }
if (e.gnd) return;
if (q.motor.length > 1 && qS > 1) { const a = q.motor[0], b = q.motor[1], d = (b.n * (.35 + .65 * b.ok) - a.n * (.35 + .65 * a.ok)) * .5 * T0 / hp0, y = clamp(d / qS * 2.2, -.5, .5) * Z.his * (c.vek ? .25 : 1); if (abs(y) > .0005) { F.yr -= y * dt / .12; F.p -= y * dt * 1.6; } }
const hid = q.hid < .98 ? lerp(Z.oto ? .55 : .24, 1, sstep(.05, .9, q.hid)) : 1, uc = q.ucus < .9 ? q.ucusY ? .72 : .8 : 1, g = hid * uc * (1 - .25 * q.buz * Z.his); if (g < .99) { F.p = q.p + (F.p - q.p) * g; F.qr = q.qr + (F.qr - q.qr) * lerp(g, 1, .4); F.ac = q.ac + (F.ac - q.ac) * lerp(g, 1, .3); const lim = k.roll * lerp(.08, 1, g); F.p = clamp(F.p, -lim, lim); }
if (q.ucus < .9 && !q.ucusY && F.kb <= 0) { const w = (1 - q.ucus) * Z.his, t = W.t; F.p += w * dt * 3.2 * (sin(t * 2.6) + .6 * sin(t * 4.7 + 1)); F.qr += w * dt * .9 * sin(t * 3.4 + 2); }
if (q.yakitS > 0 && q.capraz && !Z.oto) F.p += (q.pay - .5) * -.05 * dt * 8; // the heavier side sinks a little
if (q.flap < .5 && e.gearPos > .5) { const v = FDM.vref(e), w = sstep(v * 1.12, v * .86, e.ias) * 1.2 * Z.his; e.vy -= w * dt; }
}
function havada(e, q, dt, Z) {
const c = e.ctl, F = e.F, k = FDM.K[e.type]; q.yerde = 0; q.temizT = max(0, q.temizT - dt);
if (q.takim === 'takildi' || q.takim === 'kirik') { if (e.gearPos > q.takimP) e.gearPos = min(e.gearPos, max(q.takimP, q.gp - dt / 2.6)); if (q.takimT > 0 && (q.takimT -= dt) <= 0) { q.takimT = 0; if (q.takimN < 2 && R() > Z.tut + .15) not('Kilit açılmadı. Bir daha dene.', 'uyari'); else { q.takim = 'elle'; q.takimP = max(.02, e.gearPos); not('Kilit açıldı, tekerlekler iniyor', 'iyi'); } } }
else if (q.takim === 'elle') { q.takimP = min(1, q.takimP + dt / 7); e.gearPos = q.takimP; c.gear = 1; } else if (q.hid < .12 && !q.hidY && c.gear > .5 && e.gearPos < .3) { q.takim = 'takildi'; q.takimP = e.gearPos; }
if (Z.kendi) { // own mistakes
const lim = k.vl * .42; if (e.gearPos > .25 && e.ias > lim) { q.hizT += dt * (e.ias - lim) / 60; if (q.hizT > 4 / Z.kendi) { q.hizT = 0; q.neden = 'hiz'; if (q.flap > .5) boz(e, 'flap'); else boz(e, 'hidrolik'); not('Tekerlekler bu hıza dayanmadı', 'kotu'); } } else q.hizT = max(0, q.hizT - dt * .3);
if (e.g > max(8.1, (e.gLim || 9) * .93)) { q.gT += dt; if (q.gT > 18 / Z.kendi) { q.gT = 0; q.neden = 'g'; e.hasar.kanat = min(1, e.hasar.kanat + .06); if (R() < .5) boz(e, R() < .6 ? 'hidrolik' : 'kacak'); else not('Uçak bu kadar sert dönüşlerden yoruldu', 'uyari'); } }
if (e.aoa > k.as * .92 && c.thr > .95 && F.thr > .9 && !k.tv && F.kb <= 0 && R() < dt * .02 * Z.kendi * (2 - q.motor[0].ok)) { let ok = true; for (const m of q.motor) if (m.oks > 0) ok = false; if (ok && !q.uy.oksuruk) boz(e, 'oksuruk'); }
if (q.kanopi < .6 && e.ias > 480) q.kanopi = max(.1, q.kanopi - dt * .02);
}
if (e.gearPos <= .5 && e.vy < 0 && (q.takim !== 'ok' || q.govdeOk || !Z.oto) && F.td <= 0) { const top = F.hg + k.yG * .45, a = e.y + e.vy * dt * 1.6 - top; if (a <= .12 && !F.sea) { const sl = GEO.slope ? GEO.slope(e.x, e.z) : 0, sink = -e.vy, v = FDM.vref(e) * KT; if (sink < (Z.oto ? 11 : Z.kendi < 1 ? 8 : 6.5) && abs(e.rol) < 20 && sl < 5 && e.tas < v * 1.75) { q.govde = { t: 0, dur: false, x: e.x, z: e.z, sink }; e.gnd = true; F.gnd = 1; e.y = top; e.vy = 0; F.gp = clamp(e.pit, 0, 7); F.ti = W.t; for (const m of q.motor) if (m.k !== 'bitik') { m.k = 'durdu'; m.kapali = true; } SILAH.hasar(e, e.hpMax * (Z.oto ? .04 : .06 + .012 * sink), null, 'yer'); if (!e.alive) return; const kp = kopukte(e); if (!kp && Z.kendi >= 1 && sink > 4 && R() < .35) boz(e, 'yangin'); BUS.emit('govde', { e, k: 'temas', sink }); BUS.emit('teker', { e, sink, r: FDM.runway(e), govde: true }); } } }
}
const kopukte = e => { const k = G.kopuk; if (!k.on) return false; const h = k.hdg * D2R, x = e.x - k.x, z = e.z - k.z; return abs(x * sin(h) - z * cos(h)) < k.len / 2 && abs(x * cos(h) + z * sin(h)) < k.w; };
function cevir(e, a) { const c = cos(a), s0 = sin(a), x = e.vx, z = e.vz; e.vx = x * c - z * s0; e.vz = x * s0 + z * c; Q.hpr(e.hdg + a * R2D, e.F.gp, e.rol, e.q); Q.att(e); }
function yerde(e, q, dt, Z) {
const c = e.ctl, F = e.F, k = FDM.K[e.type], m = F.m || k.mc; let v = hypot(e.vx, e.vz), v0 = v, dec = 0; const lift = clamp(e.g || 0, 0, 1), yk = max(0, 1 - lift); q.yerde += dt; if (q.takim === 'elle') { q.takimP = 1; e.gearPos = 1; c.gear = 1; }
if (q.govde) {
const g = q.govde; g.t += dt; F.gp = max(0, F.gp - dt * 4); e.gearPos = min(e.gearPos, q.takimP); if (v > .5) dec += ((kopukte(e) ? .26 : .4) - .42 * (c.brk || 0) * (c.thr > .9 ? .3 : 1)) * G0 * max(.35, yk); /* no wheels, no brakes */ for (const a of q.motor) if (a.k === 'calisiyor' || a.k === 'basliyor') { a.k = 'durdu'; a.kapali = true; }
if (e.vy > 0) e.vy = 0; if (v < .6 && !g.dur) { g.dur = true; e.vx = e.vz = 0; for (const a of q.motor) a.yangin = min(a.yangin, .3); BUS.emit('govde', { e, k: 'durdu' }); say('Durdun, tebrikler! İtfaiye yanında, kabinden rahatça çıkabilirsin.', 4); } if (g.dur) { e.vx = e.vz = 0; return; }
} else {
const b = (c.brk || 0) * (c.thr > .9 ? .3 : 1), fr = .42 * b * G0 * yk, hidF = q.hid > .2 || q.hidY ? 1 : .35; if (v > 2 && b > .05) q.frenIsi += fr * v * dt / (Z.kendi >= 1 ? 3300 : Z.kendi ? 4200 : 9000) * q.fren; const iyi = max(v < 15 ? .3 : 0, q.fren * hidF * (1 - .6 * sstep(.8, 1.25, q.frenIsi))); if (v > 2) dec -= fr * (1 - iyi);
if (q.frenIsi > 1.2 && Z.kendi && R() < dt * .08 * Z.kendi) { boz(e, 'lastik', R() < .5 ? 0 : 1); q.frenIsi = 1.05; }
const L = 1 - q.tekerlek.sol, Rg = 1 - q.tekerlek.sag, O = 1 - q.tekerlek.on; if (L + Rg + O > 0 && v > 1) { dec += (.05 * (L + Rg) + .02 * O) * G0; const w = (Rg - L) * .22 / (1 + v * v / 420) * clamp(v / 6, 0, 1) * Z.his; if (w) cevir(e, w * dt); }
}
q.frenIsi = max(0, q.frenIsi - dt * q.frenIsi / (e.tas < 3 ? 60 : 150));
if (AYAR.parasut) { if (q.cekT && v > 14 && CHUTE[e.type]) { if (q.cekme === 0) BUS.emit('parasut', { e, on: true }); if (v < 118) q.cekme = min(1, q.cekme + dt / 1.1); else if (Z.kendi) { q.cekT = false; q.cekme = 0; not('Paraşüt bu hızda koptu', 'kotu'); BUS.emit('parasut', { e, on: false }); } } else if (q.cekme > 0 && v < 9) { q.cekme = 0; q.cekT = false; q.yokP = true; BUS.emit('parasut', { e, on: false }); } if (q.cekme > 0) dec += .5 * 1.225 * v * v * 24 * sqrt(k.S / 60) * q.cekme / m; }
if (AYAR.kablo && c.hook > .5 && v > 2) { const r = FDM.runway(e); if (r.on && r.al > r.len - 420 || q.kab) { if (!q.kab) { q.kab = true; BUS.emit('kablo', { e }); } dec += min(20, v * 1.6 + 5); } }
if (dec && v > .01) { v = dec < 0 ? min(q.v || v, v - dec * dt) : max(0, v - dec * dt); const w = v / v0; e.vx *= w; e.vz *= w; } if (v < .5) q.kab = false;
}
function hava(e, q, dt, Z) {
const E = typeof WORLD !== 'undefined' && WORLD.env || null; let bul = 0; if (E && WORLD.cloudAt && !e.gnd && e.y > 300) bul = WORLD.cloudAt(e.x, e.y, e.z) || 0; const derece = 15 - .0065 * e.y - (E ? 14 * (E.snow || 0) : 0); q.derece = derece;
if (q.isit > 0) { q.isit -= dt; q.buz = max(0, q.buz - dt / 9); } else if (derece < 1 && derece > -32 && !e.gnd && (bul > .35 || E && E.snow > .25 && e.y < 5000)) q.buz = min(Z.oto ? .45 : 1, q.buz + dt * max(bul, .5 * (E ? E.snow || 0 : 0)) * (1 + (E ? E.snow || 0 : 0)) / (Z.oto ? 260 : Z.kendi < 1 ? 170 : 110)); else q.buz = max(0, q.buz - dt / (derece > 3 ? 35 : 120));
if (q.temiz > 0) { q.temiz -= dt; q.kum = max(0, q.kum - dt / 9); } else if (E && E.sand > .15 && e.ra < 3000) q.kum = min(Z.oto ? .45 : 1, q.kum + dt * E.sand * (.4 + e.thrN) / (Z.oto ? 420 : Z.kendi < 1 ? 220 : 140)); else q.kum = max(0, q.kum - dt / 90);
if (!AYAR.sans || W.t - q.t0 < Z.bas || q.govde || ders()) return; const sakin = !(e.mws && e.mws.length) && !(e.kilit && e.kilit.hedef && dist(e, e.kilit.hedef) < 12000);
if (E && (E.th > .5 || E.rain > .8) && bul > .4 && R() < dt / 260) { G.simsek = 1; BUS.emit('simsek', { e }); if (Z.kendi && R() < .4 * Z.kendi && sayi(q) < Z.cok) { q.neden = 'simsek'; boz(e, R() < .6 ? 'elektrik' : 'link'); } else not('Şimşek çarptı ama uçağın sapasağlam', 'bilgi'); }
if (!e.gnd && e.ra < 220 && e.tas > 55 && !GEO.sea(e.x, e.z) && R() < dt / (Z.oto ? 9000 : Z.kendi < 1 ? 3000 : 1200)) { G.kus = 1; BUS.emit('kus', { e }); q.neden = 'kus'; if (sayi(q) < Z.cok) boz(e, Z.oto ? 'oksuruk' : R() < .5 ? 'motor' : R() < .6 ? 'oksuruk' : 'kanopi'); not('Kuş çarptı!', 'uyari'); }
if (!e.gnd && (sakin || Z.kendi >= 1) && sayi(q) < (Z.oto ? 1 : 2) && R() < Z.sans * dt / 3600) { q.neden = 'sans'; const L = Z.oto ? ['radar', 'link', 'elektrik', 'hidrolik'] : ['radar', 'link', 'elektrik', 'hidrolik', 'oksijen', 'takim', 'flap', 'ucus', 'oksuruk', 'motor']; boz(e, L[R() * L.length | 0]); }
}
function otomat(e, q, dt, Z) {
const pil = AYAR.oto && e.ai && e.ai.oto; if (pil && !e.gnd && e.ra < 230 && e.vy < -3 && (q.itki < .1 || e.fuel <= 0) && !(e.ai.fin && e.ai.k === 'suzul') && !Z.oto && !e.gorevsiz) { const z = suzulme(e); if (!z.en || z.en.d > 2600 && e.y - z.en.y < z.en.d / max(4, z.oran)) { say('Koltuk seni kurtardı. Helikopter yola çıktı!', 4); atla(e, q); return; } } q.otoT -= dt; if (q.otoT > 0) return; const L = liste(e);
for (let i = 0; i < L.length; i++) { const w = L[i], yas = W.t - q.uy[w.k]; if (!(Z.oto && yas > (w.k === 'itkiyok' ? 7 : Z.oto)) && !(pil && yas > 2.5)) continue; for (const b of w.yap) { if (!b.hazir || b.k === 'us' || b.k === 'atla' || b.k === 'alcal' || b.k === 'yuksel' || b.k === 'anladim' || b.k === 'govde' && q.govdeOk || b.k === 'kapat' || b.k === 'gazkis' && pil && !Z.oto || b.k === 'yukat' || b.k === 'suzul' && !(pil || !Z.oto)) continue; if (b.k === 'kanca' && !pil) continue; if ((b.k === 'suzul') && e.ai && e.ai.k === 'suzul') continue; q.otoT = 1.5; q.otoI = 1; const r = yap(e, b.k); q.otoI = 0; if (r.ok) { if (Z.oto && !pil) not(b.k === 'parasut' && !e.gnd ? w.ad + '. Sen in, paraşüt kendiliğinden açılır' : w.ad + ': ' + YAP[b.k].ad.toLocaleLowerCase('tr') + ', senin için yapıldı', 'iyi'); return; } } }
if (Z.oto) { if (q.kanopi < 1 && q.uy.kanopi && W.t - q.uy.kanopi > Z.oto * 2) q.kanopi = 1; if (q.flap < 1 && W.t - (q.uy.flap || W.t) > Z.oto) q.flap = 1; if (q.fren < 1 && W.t - (q.uy.fren || W.t) > Z.oto) q.fren = 1; if (!e.gnd && W.t - (q.uy.lastik || W.t) > Z.oto) q.tekerlek.on = q.tekerlek.sol = q.tekerlek.sag = 1; if (q.yakitS > 0 && W.t - (q.uy.kacak || W.t) > Z.oto * 2) { q.yakitS = 0; q.capraz = false; } if (q.uy.hidrolik && W.t - q.uy.hidrolik > Z.oto * 1.5) { q.hidS = 0; q.hid = 1; } if (q.uy.motor && W.t - q.uy.motor > Z.oto) for (const m of q.motor) if (m.k === 'bitik') { m.ok = max(m.ok, .45); m.k = 'durdu'; } }
}
function denetle(e, q) {
const M = q.motor, n = M.length; let yan = false, dur = 0, oks = false, isi = false; for (const m of M) { if (m.yangin > 0) yan = true; if (m.k !== 'calisiyor' && !q.govde) dur++; if (m.oks > 0) oks = true; if (m.isi > 1) isi = true; }
if (e.gnd && q.yerde > 3) dur = 0; const gk = e.ctl.gear > .5 && !e.gnd, T = q.tekerlek; // stuck wheels are noticed when they are wanted
uy(e, q, 'yangin', yan); uy(e, q, 'itkiyok', dur > 0 && dur === n || e.fuel <= 0 && !zor().oto && !e.gnd); uy(e, q, 'motor', dur > 0 && dur < n); uy(e, q, 'oksuruk', oks); uy(e, q, 'isi', isi && !yan);
uy(e, q, 'kacak', q.yakitS > 0 && !q.capraz); uy(e, q, 'hidrolik', q.hid < .8 && !q.hidY); uy(e, q, 'ucus', q.ucus < .9 && !q.ucusY); uy(e, q, 'elektrik', q.jen <= 0); uy(e, q, 'radar', q.radar < .3 && q.elk > .3); uy(e, q, 'link', q.link < .5);
uy(e, q, 'takim', q.takim === 'takildi' && (gk || q.uy.takim > 0)); uy(e, q, 'takimkirik', q.takim === 'kirik' && !q.govde && (gk || q.uy.takimkirik > 0)); uy(e, q, 'lastik', T.on < .5 || T.sol < .5 || T.sag < .5); uy(e, q, 'fren', q.fren < .5); uy(e, q, 'frenisi', q.frenIsi > (q.uy.frenisi > 0 ? .8 : 1) && q.fren > .5 && e.gnd);
uy(e, q, 'flap', q.flap < .5); uy(e, q, 'kanopi', q.kanopi < .6); uy(e, q, 'oksijen', q.oksijen < .3 && !(q.oksY > 0) && (e.y > 3200 || q.uy.oksijen > 0 && e.y > 2800)); uy(e, q, 'buz', q.buz > (q.uy.buz > 0 ? .15 : .4)); uy(e, q, 'kum', q.kum > (q.uy.kum > 0 ? .15 : .4)); q.LT = -9;
}
function uy(e, q, k, on) {
if (on === q.uy[k] > 0) return; q.uy[k] = on ? max(W.t, 1e-6) : 0; if (!on) q.sus[k] = 0; const w = TIP[k]; let ad = w.ad; if (k === 'yangin' || k === 'motor') ad = adla(q, k); BUS.emit('ariza', { e, k, ad, on, onem: w.onem, ne: w.ne }); if (on && typeof SND !== 'undefined' && SND.betty) SND.betty(w.ses, 8);
if (on && k === 'takimkirik') say('Kule: Tekerlek açılmadıysa telaş yok. Piste köpük serelim, itfaiye hazır bekliyor.', 3); if (on && k === 'yangin' && q.motor.length > 1 && !zor().oto) say('Motorunda duman var, yangın düğmesine bas.', 3);
}
const YANAD = ['Sol', 'Sağ'];
function adla(q, k) { if (q.motor.length < 2) return TIP[k].ad; const i = k === 'yangin' ? (q.motor[0].yangin >= q.motor[1].yangin ? 0 : 1) : q.motor[0].k !== 'calisiyor' ? 0 : 1; return YANAD[i] + (k === 'yangin' ? ' motorda yangın' : ' motor durdu'); }
const TAMAM = { k: 'anladim', ad: YAP.anladim.ad, txt: YAP.anladim.txt, hazir: true, neden: '' }, HAV = {}; // one object per warning, filled again and again
function liste(e = W.me) {
const q = s(e); if (q === SAG) return BOS; if (W.t - (q.LT || -9) < .16 && q.LT <= W.t) return q.L; q.LT = W.t; const L = q.L; L.length = 0; let bir = null;
for (const k in TIP) {
if (!(q.uy[k] > 0) || q.sus[k]) continue; const T = TIP[k], w = HAV[k] || (HAV[k] = { k, ad: '', ne: T.ne, onem: T.onem, ses: T.ses, t: 0, yap: T.yap.map(y => ({ k: y, ad: YAP[y].ad, txt: YAP[y].txt, hazir: true, neden: '' })), hep: null, tav: '', oto: 0, us: !!T.us }); if (!w.hep) w.hep = w.yap;
w.ad = k === 'yangin' || k === 'motor' ? adla(q, k) : T.ad; w.t = q.uy[k]; const z = zor(); w.oto = z.oto ? max(0, Math.ceil((k === 'itkiyok' ? 7 : z.oto) - (W.t - w.t))) : 0; w.yap = []; for (const b of w.hep) { const r = uygun(e, q, b.k, k); if (r === null) continue; b.hazir = r === ''; b.neden = r; w.yap.push(b); } if (!w.yap.length) w.yap.push(TAMAM);
w.tav = tavsiye(e, q, k); let i = L.length; L.push(w); while (i > 0 && (L[i - 1].onem < w.onem || L[i - 1].onem === w.onem && L[i - 1].t < w.t)) { L[i] = L[i - 1]; i--; } L[i] = w;
}
return L;
}
const BOS = [];
function uygun(e, q, k, w) {
switch (k) {
case 'sondur': return q.sise > 0 ? '' : 'Söndürme tüpü bitti'; case 'kapat': { if (q.motor.length < 2) return null; const m = enYan(q); return m && m.k === 'calisiyor' ? '' : null; }
case 'yeniden': { let ok = false, yan = false; for (const m of q.motor) { if (m.k === 'durdu') ok = true; if (m.k === 'basliyor') yan = true; if (m.yangin > 0 && m.k === 'durdu') return 'Önce yangın sönsün'; } if (yan) return 'Motor dönüyor, az kaldı'; if (e.fuel <= 0) return null; if (!ok) return null; return e.gnd ? '' : e.y > 10500 ? 'Hava çok ince, biraz alçal' : e.ias < 150 && q.itki < .1 && !zor().oto ? 'Burnu biraz indir, ' + hizTr(200) + ' gerek' : ''; }
case 'suzul': { const z = suzulme(e); return e.gnd || e.ai && e.ai.k === 'suzul' ? null : z.en && z.en.ulasir ? '' : 'Süzülerek yetişen üs yok'; } case 'atla': return e.gnd ? null : ''; case 'us': return e.gnd || e.ai && e.ai.oto && (e.ai.k === 'don' || e.ai.k === 'in') ? null : usL(e).length ? '' : 'Yakında açık üs yok';
case 'yukat': return agir(e) > 700 ? '' : null; case 'bosalt': return e.fuel > (e.J.fuel || 5000) * .35 && !q.bosalt ? '' : null; case 'elletakim': return q.takimT > 0 ? 'Kilit açılıyor' : e.ias > 330 ? 'Önce yavaşla, en çok ' + hizTr(300) : ''; case 'radarreset': return q.radarT > 0 ? 'Radar açılıyor' : ''; case 'linkreset': return q.linkT > 0 ? 'Bağlantı kuruluyor' : '';
case 'govde': return q.govdeOk || e.gnd ? null : ''; case 'parasut': return !CHUTE[e.type] || q.yokP || q.cekT ? null : ''; case 'kanca': return e.ctl.hook > .5 ? null : ''; case 'alcal': return e.gnd || e.y < 3000 && w !== 'buz' ? null : ''; case 'yuksel': return e.gnd || e.y > 3500 ? null : ''; case 'anladim': return e.gnd && w === 'lastik' ? '' : ''; case 'oksijen': return q.oksN > 1 ? 'Yedek tüp bitti' : ''; case 'deicing': return q.isit > 0 ? 'Isıtıcı çalışıyor' : ''; case 'temizle': return q.temiz > 0 ? 'Filtre temizleniyor' : '';
} return '';
}
const enYan = q => { let m = null; for (const a of q.motor) if (a.yangin > 0 && (!m || a.yangin > m.yangin)) m = a; return m; };
const agir = e => { let kg = 0; for (const a of e.sil.list) if (SIL[a.id].tur !== 'hava') kg += a.n * SIL[a.id].kg; return kg; };
function tavsiye(e, q, k) {
if (e.gnd) return q.govde ? 'Kabinden çıkmadan önce uçağın durmasını bekle.' : 'Usta Bora serviste bakar.'; const z = suzulme(e), b = z.en; if (k === 'isi' || k === 'oksuruk' || k === 'link') return 'Tehlikeli değil, uçmaya devam edebilirsin.'; if (k === 'radar') return 'Isı güdümlü füzelerin ve topun çalışıyor.'; if (!b) return 'Yakında açık üs yok, yükseklik kazan.'; const km = nfmt(b.d / 1000);
if (!z.guc && e.ai && e.ai.k === 'suzul') return b.ad + ' ' + km + ' km. Uçak süzülerek piste gidiyor, sen izle.'; const dz = !z.guc && !b.ulasir && e.y - b.y > b.d / max(4, z.oran) + 60; if (dz) return b.ad + ' ' + km + ' km. Doğrudan piste dönersen süzülerek yetişirsin.'; if (!z.guc && !b.ulasir && e.ra < 900) return 'Yükseklik bitiyor, şimdi atla! Kurtarma helikopteri seni alır.'; if (!z.guc) return b.ulasir ? b.ad + ' ' + km + ' km. Süzülerek yetişirsin, ' + hizTr(z.kt) + ' tut.' : b.ad + ' ' + km + ' km, süzülerek yetişmez. Motoru çalıştır ya da atla, seni alırlar.'; return b.ad + ' ' + km + ' km uzakta' + (b.ulasir ? ', motorsuz bile yetişirsin.' : '.');
}
const C_ = (ok, txt) => ({ ok, txt }), L0 = q => q.L.slice();
function yap(e, k, a) {
e = e || W.me; const q = s(e); if (!e || q === SAG || !e.alive || !YAP[k]) return C_(false, ''); const Z = zor(), ne = uygun(e, q, k, k === 'alcal' ? 'buz' : ''); if (ne === null) { if (k === 'parasut' && q.cekT) return C_(true, ''); if (!(k === 'us' && a && !e.gnd)) return C_(false, 'Şimdi gerek yok'); } if (ne) { not(ne, 'uyari'); return C_(false, ne); } let ok = true, txt = '';
switch (k) {
case 'sondur': { const m = enYan(q); if (!m) return C_(false, 'Yangın yok'); q.sise--; q.sonT = (q.sonT || 0) + 1; if (q.motor.length > 1 && !Z.oto) { m.k = 'durdu'; m.kapali = true; } if (R() < Z.tut + (m.k === 'durdu' ? .15 : 0) || q.sonT > 1) { m.yangin = 0; m.yt = 0; q.sonT = 0; txt = 'Yangın söndü'; } else { m.yangin *= .5; ok = false; txt = 'Alev küçüldü, bir tüp daha kaldı'; } break; }
case 'kapat': { const m = enYan(q) || q.motor[q.motor[0].ok < q.motor[1].ok ? 0 : 1]; m.k = 'durdu'; m.kapali = true; txt = 'Motor kapandı, alev azalıyor'; break; }
case 'yeniden': { let m = null; for (const x of q.motor) if (x.k === 'durdu' && (!m || x.ok > m.ok)) m = x; if (!m) return C_(false, 'Çalıştırılacak motor yok'); m.bt++; if (m.ok < .12 && m.bt > 0) { m.ok = max(m.ok, .15); } if (R() < Z.tut + .1 * m.bt || m.bt > 1) { m.k = 'basliyor'; m.n = max(m.n, .1); m.bt = 0; txt = 'Motor dönüyor, birkaç saniye bekle'; } else { ok = false; txt = 'Ateşlemedi. Hızlan ve bir daha dene.'; } break; }
case 'gazkis': e.ctl.thr = min(e.ctl.thr, .55); for (const m of q.motor) { m.isi = min(m.isi, 1.02); m.oks = min(m.oks, .4); m.isi -= .04; } txt = 'Gaz kısıldı, motor rahatlıyor'; break;
case 'capraz': q.capraz = true; q.pay = .5; txt = 'Sağlam depo ayrıldı, delik depo önce yanıyor'; break;
case 'bosalt': q.bosalt = 1; txt = 'Fazla yakıt boşalıyor'; break;
case 'yukat': for (const x of e.sil.list) if (SIL[x.id].tur !== 'hava') x.n = 0; e.F.kgT = 0; BUS.emit('yukat', { e }); txt = 'Yük bırakıldı, uçak hafifledi'; break;
case 'yedekhid': q.hidY = true; q.hidS = 0; q.hid = max(q.hid, .62); txt = 'Yedek pompa devrede'; break;
case 'yedekucus': q.ucusY = true; txt = 'Yedek kumanda devrede'; break;
case 'elkreset': q.jenN++; if (R() < Z.tut || q.jenN > 1) { q.jen = 1; q.jenN = 0; txt = 'Jeneratör çalışıyor'; } else { ok = false; txt = 'Açılmadı, bir daha dene'; } break;
case 'radarreset': q.radarT = Z.oto ? 3 : 6; txt = 'Radar yeniden açılıyor'; break;
case 'linkreset': q.linkT = 3; txt = 'Bağlantı kuruluyor'; break;
case 'elletakim': if (q.takim !== 'takildi') return C_(false, 'Tekerlek takılı değil'); q.takimN++; q.takimT = 1.2; e.ctl.gear = 1; txt = 'Kilit açılıyor'; break;
case 'govde': { q.govdeOk = true; const y = usL(e)[0]; if (y) kopukSer(e, y); say('Köpük seriliyor, itfaiye yanında. Yavaş ve düz gel, sana güveniyoruz.', 4); txt = 'Kule piste köpük seriyor'; break; }
case 'parasut': q.cekT = true; txt = e.gnd ? 'Paraşüt açıldı' : 'Paraşüt tekerlek değince açılacak'; break;
case 'kanca': e.ctl.hook = 1; txt = 'Kanca indi, pist sonundaki kablo yakalayacak'; break;
case 'deicing': q.isit = 14; txt = 'Isıtıcılar çalışıyor'; break; case 'temizle': q.temiz = 12; txt = 'Filtre temizleniyor'; break;
case 'oksijen': q.oksN = (q.oksN || 0) + 1; q.oksY = Z.oto ? 600 : 300; txt = 'Yedek oksijen açık, 5 dakika yeter'; if (Z.oto) q.oksijen = 1; break;
case 'alcal': case 'yuksel': if (!PILOT.oto(true, 'duz')) return C_(false, ''); { const g = max(e.F.hg, FDM.gh(e.x + e.vx * 20, e.z + e.vz * 20)); e.ai.y0 = k === 'alcal' ? max(g + 700, 2400) : max(g + 3300, 4200); } txt = k === 'alcal' ? 'Oto pilot alçalıyor' : 'Oto pilot yükseliyor'; break;
case 'us': { const y = a ? usL(e).find(o => o.id === a) : suzulme(e).en; if (!y) return C_(false, 'Yakında açık üs yok'); if (typeof US !== 'undefined' && US.iste && !y.gemi) { try { US.iste(y.id); } catch (x) { } } if (!PILOT.oto(true, y.d < 14000 ? 'in' : 'don', y.id)) return C_(false, ''); if (YER[y.id]) e.ai.us = YER[y.id]; txt = y.ad + ' yolundayız'; break; }
case 'suzul': { const y = a ? { id: a } : suzulme(e).en; if (!y || !PILOT.oto(true, 'suzul', y.id)) return C_(false, ''); txt = 'Oto pilot süzülüyor'; break; }
case 'atla': atla(e, q); return C_(true, 'Paraşüt açıldı');
case 'anladim': for (const w of L0(q)) if (a ? w.k === a : w.yap.some(b => b.k === 'anladim')) q.sus[w.k] = 1; txt = 'Tamam'; break;
}
BUS.emit('ariza_yap', { e, k, ok, txt }); if (!q.otoI && txt) not(txt, ok ? 'iyi' : 'uyari'); denetle(e, q); return C_(ok, txt);
}
function atla(e, q) { const alt = e.y - max(0, GEO.h(e.x, e.z)); BUS.emit('ariza_yap', { e, k: 'atla', ok: true, txt: 'Paraşüt açıldı' }); e.atladi = true; SILAH.hasar(e, 99999, null, 'yangin'); if (alt <= 71) { const p = mkE({ k: 'parasut', type: 'parasut', ad: e.pilotAd || 'Pilot', tr: 2, kim: e, tr0: e.tr, x: e.x, y: e.y + 45, z: e.z, vx: e.vx * .3, vy: 14, vz: e.vz * .3, r: 3, hpMax: 1e9, t: 0 }); W.add(p); BUS.emit('eject', e); } }
function kopukSer(e, y) { const k = G.kopuk, Y = YER[y.id]; if (!Y || !Y.len) return; const uv = typeof US !== 'undefined' && US.v, a = uv && uv.us === y.id && uv.pist || (PILOT.inis ? PILOT.inis(e, y.id) : null), h = (a ? a.hdg : Y.hdg), r = h * D2R; k.on = true; k.id = y.id; k.hdg = h; k.len = min(1100, Y.len * .45); k.w = min(26, Y.w * .6); const o = -Y.len / 2 + 230 + k.len / 2; k.x = Y.x + sin(r) * o; k.z = Y.z - cos(r) * o; k.y = FDM.gh(Y.x, Y.z); const g = cos(r - Y.hdg * D2R) < 0 ? -1 : 1; k.f0 = g * (o - k.len / 2); k.f1 = g * (o + k.len / 2); kopukResim(true); }
function kopukResim(on) { if (typeof US3 === 'undefined' || !US3.kopuk) return; try { US3.kopuk(null); if (on) US3.kopuk(G.kopuk.id, G.kopuk.f0, G.kopuk.f1, 0); if (US3.itfaiye) US3.itfaiye(on ? 1 : 0); } catch (x) { } }
const UL = [];
function usL(e) {
if (UL.t === W.t && UL.e === e) return UL; UL.t = W.t; UL.e = e; UL.length = 0; let L = null; if (typeof US !== 'undefined' && US.list) { try { L = US.list(); } catch (x) { L = null; } } if (L) { let kara = false; for (const y of L) if (!y.gemi && !y.kapali) kara = true; for (const y of L) if (!y.kapali && !(y.gemi && kara)) ekle(e, y.id, y.ad, y.x, y.z, y.y === undefined ? FDM.gh(y.x, y.z) : y.y, y.gemi); } else for (const id in YER) { const y = YER[id]; if (y.k === 'us' && ULKE[y.u].tr === e.tr) ekle(e, id, y.ad, y.x, y.z, FDM.gh(y.x, y.z)); }
UL.sort((a, b) => a.d - b.d); return UL;
}
const UO = {}; function ekle(e, id, ad, x, z, y, gemi) { const o = UO[id] || (UO[id] = { id, ad, x, z, y, d: 0, brg: 0, ulasir: false, pay: 0, gemi: !!gemi }); o.ad = ad; o.x = x; o.z = z; o.y = y; o.d = hypot(x - e.x, z - e.z); o.brg = wrap360(atan2(x - e.x, -(z - e.z)) * R2D); UL.push(o); }
const GL = { oran: 8, v: 120, cd: 0 };
function planor(e, gear) { const k = FDM.K[e.type], F = e.F, q = s(e), cd = k.cd0 + (F.st || 0) + .02 * e.hasar.kanat + .022 * q.buz + .0025 * q.motor.length + .034 * (gear === undefined ? e.gearPos : gear), cl = min(sqrt(cd / k.ki), k.clM * .72); GL.oran = cl / (cd + k.ki * cl * cl); GL.cd = cd; const W1 = (F.m || k.mc) * G0; GL.v = max(sqrt(W1 / (.5 * 1.225 * AIR.rho(e.y) * k.S * cl)), FDM.vref(e) * KT * 1.25 / sqrt(AIR.rho(e.y))); return GL; }
const SZ = { d: 0, oran: 0, kt: 0, guc: true, us: UL, en: null, txt: '' };
function suzulme(e = W.me) {
if (!e || !e.F || SZ.t === W.t && SZ.e === e) return SZ; SZ.t = W.t; SZ.e = e; const q = s(e), g = planor(e), k = FDM.K[e.type], sig = AIR.rho(e.y), L = usL(e), V2 = e.tas * e.tas, h = e.y + max(0, V2 - g.v * g.v) / (2 * G0) * .75, W1 = (e.F.m || k.mc) * G0; SZ.oran = g.oran; SZ.kt = g.v * sqrt(sig) / KT; SZ.d = max(0, h - e.F.hg) * g.oran * .88;
SZ.guc = e.fuel > 0 && k.dry * Math.pow(sig, .72) * .95 * q.itki + (q.itki > .2 ? (k.ab - k.dry) * Math.pow(sig, .72) * q.itki * .6 : 0) > W1 / g.oran * 1.15; SZ.en = null;
for (const o of L) { const dh = h - o.y, don = abs(wrap180(o.brg - atan2(e.vx, -e.vz) * R2D)) / 180 * max(3200, V2 / 5), need = (o.d + don) / (g.oran * .85) + 420; o.pay = dh - need; o.ulasir = o.pay > 0 && !engel(e, o, h); if (!SZ.en && (SZ.guc || o.ulasir)) SZ.en = o; } if (!SZ.en && L.length) SZ.en = L[0]; const b = SZ.en; SZ.txt = !b ? '' : SZ.guc ? b.ad + ' ' + nfmt(b.d / 1000) + ' km' : b.ulasir ? b.ad + ' süzülme menzilinde' : 'Süzülerek yetişen üs yok'; return SZ;
}
function engel(e, o, h) { const eg = 1 / (GL.oran * .85); for (let i = 1; i < 25; i++) { const t = i / 25, d = o.d * t; if (o.d - d < 2500) break; if (h - d * eg < FDM.gh(lerp(e.x, o.x, t), lerp(e.z, o.z, t)) + 120) return true; } return false; }
function kanca() { hooked = true; if (typeof PILOT === 'undefined' || !PILOT.tick || PILOT.tick.ariza) return; const eski = PILOT.tick, yeni = (e, dt) => { const a = e.ai; if (a && a.k === 'suzul' && e.F && !e.ray) suz(e, a, dt, eski); else eski(e, dt); }; yeni.ariza = true; PILOT.tick = yeni; }
function turKay(e, r, V) { const k = FDM.K[e.type], g = GL, n2 = 1 + (V * V / (r * G0)) ** 2, cl = (e.F.m || k.mc) * G0 / (.5 * 1.225 * AIR.rho(e.y) * V * V * k.S); return 2 * PI * r * (g.cd + k.ki * cl * cl * n2) / cl * 1.08; }
function yon(e, dx, dz, sp) { const tk = atan2(e.vx, -e.vz), w = atan2(dx, -dz) - tk, h = tk + clamp(atan2(sin(w), cos(w)), -1.2, 1.2), V = max(40, e.tas); if (e.ra < 900 && !(e.ai && e.ai.fin)) for (let i = 1; i < 4; i++) { const t = i * 2.6, g = FDM.gh(e.x + sin(h) * V * t, e.z - cos(h) * V * t) + 90; if (e.y + sp * V * t < g) sp = min(.25, (g - e.y) / (V * t)); } const c = sqrt(max(.1, 1 - sp * sp)); PILOT.steer(e, e.x + sin(h) * c * 4000, e.y + sp * 4000, e.z - cos(h) * c * 4000); }
const HZ = { h: 0, ax: 0, az: 0, cx: 0, cz: 0, lt: 0, hd: 0, yay: 0, d: 0 };
function yolu(e, y, q, sd, r, DF) {
const h = (y.hdg + (q ? 180 : 0)) * D2R, sx = sin(h), sz = -cos(h), o = HZ; o.h = h; o.ax = y.x - sx * (y.len / 2 - 120); o.az = y.z - sz * (y.len / 2 - 120); o.cx = o.ax - sx * DF - sz * r * sd; o.cz = o.az - sz * DF + sx * r * sd;
const dx = o.cx - e.x, dz = o.cz - e.z, d = o.d = hypot(dx, dz) || 1, bc = atan2(dx, -dz), tk = atan2(e.vx, -e.vz); if (d > r * 1.02) { o.lt = sqrt(d * d - r * r); o.hd = bc - sd * Math.asin(r / d); } else { o.lt = 0; o.hd = bc - sd * PI / 2; } let w = ((h - o.hd) * sd) % (PI * 2); if (w < 0) w += PI * 2; if (w > PI * 1.92) w -= PI * 2; o.yay = w; o.don = abs(atan2(sin(o.hd - tk), cos(o.hd - tk))); return o;
}
function planla(e, y, a, alt, LD, V, tut) {
let en = 1e12; const tK = turKay(e, a.hr, V), ld = LD * .93; for (let q = 0; q < 2; q++) for (let sd = -1; sd < 2; sd += 2) { if (tut && (q !== a.rv || sd !== a.yn)) continue; for (let df = 1700; df <= 7000; df += 900) { const o = yolu(e, y, q, sd, a.hr, df); for (let n = 0; n < 7; n++) { const P = o.lt / ld + (max(0, o.yay) / (PI * 2) + n) * tK + o.don * 1200 / ld + df * .13, art = alt - P, c = art < 0 ? 4000 - art * 6 : abs(art - P * .16) + max(0, art - P * .5) * 4 + n * 60 + abs(df - 4000) * .12; if (c < en) { en = c; a.rv = q; a.yn = sd; a.df = df; a.tur = n; } if (art < 0) break; } } }
a.pT = W.t;
}
function suz(e, a, dt, eski) {
const c = e.ctl, F = e.F, y = a.us || (a.us = YER[a.arg] || null); a.t += dt; a.mt += dt; if (!y || !y.len) { a.k = 'in'; eski(e, dt); return; } if (e.gnd) { a.k = 'in'; a.ph = 1; a.us = y; eski(e, dt); return; } if (!c.nv) c.nv = [0, 0, 0]; c.vek = 1; c.ps = 0; a.gm = 4.2; c.thr = 0; c.brk = 0;
if (e.ra > 120 && suzulme(e).guc) { a.k = 'in'; a.ph = 0; a.us = y; not('Motor geri geldi, normal iniyoruz', 'iyi'); eski(e, dt); return; }
const gy = FDM.gh(y.x, y.z), g = planor(e, 0), vr = FDM.vref(e) * KT / sqrt(AIR.rho(e.y)), LD = g.oran, V = max(30, e.tas), alt = e.y - gy, hiz = (vt, l) => clamp(-1 / l + (V - vt) * .007, -.3, .1);
if (!a.hr) { a.hr = clamp(g.v * g.v / (G0 * .75), 1300, 2400); a.ph = 0; planla(e, y, a, alt, LD, g.v); }
const o = yolu(e, y, a.rv, a.yn, a.hr, a.df), h = o.h, sx = sin(h), sz = -cos(h), rx = e.x - o.ax, rz = e.z - o.az, al = rx * sx + rz * sz, ac = -rx * sz + rz * sx, sd = a.yn;
if (a.ph < 2) {
const tK = turKay(e, a.hr, g.v), ld = LD * .93, geri = (e.vx * sx + e.vz * sz) / V, hf = a.df * .13; c.gear = 0;
if (a.ph === 0) { // straight leg to the circle
const P = o.lt / ld + (max(0, o.yay) / (PI * 2) + a.tur) * tK + o.don * 1200 / ld + hf, art = alt - P; yon(e, sin(o.hd), -cos(o.hd), hiz(g.v, LD)); c.brk = art > P * .12 ? clamp(art / (P * .5), .15, 1) : 0; a.art = art;
if (W.t - a.pT > 6 && (art < -40 || art > P * .55) && o.lt > 900) planla(e, y, a, alt, LD, g.v, o.lt < 5000); if (o.lt < 350) { a.ph = 1; a.y0a = -1; } return; }
const ox = e.x - o.cx, oz = e.z - o.cz, D = hypot(ox, oz) || 1, tx = -oz / D * sd, tz = ox / D * sd, w = clamp((D - a.hr) / a.hr * 1.8, -1, 1), kv = ((h - atan2(e.vx, -e.vz)) * sd % (PI * 2) + PI * 2) % (PI * 2); if (a.y0a < 0 && kv > PI * 1.8 && o.yay < 1 && alt < -al * .13 + turKay(e, 1250, g.v) * .95) { a.ph = 2; return; } if (a.y0a >= 0 && a.y0a < 1.5 && kv > 4.7) { if (a.tur > 0 && alt > -al * .13 + tK * .8) a.tur--; else if (alt > -al * .13 + turKay(e, 1250, g.v) * .95) { while (a.hr > 1150 && turKay(e, a.hr, g.v) > alt - hf * .9) a.hr -= 50; a.tur = 0; } else { a.ph = 2; return; } } a.y0a = kv;
const P = (kv / (PI * 2) + a.tur) * tK + hf, art = alt - P; a.art = art; a.kal = kv;
yon(e, tx - ox / D * w, tz - oz / D * w, hiz(g.v * 1.03, 2 * PI * a.hr / tK)); c.brk = art > P * .12 ? clamp(art / (P * .45), .15, 1) : 0; if (art > P * .3 && kv > 2.4 && geri < -.3 && a.df < 9000) a.df += V * .95 * dt; if (art < -tK * .4 && a.tur > 0) a.tur--; else if (art > tK * 1.05) a.tur++;
if (geri > .985 && a.tur < 1 && kv < .3 && alt < -al * .13 + turKay(e, 1250, g.v) * .95 || alt < hf * .75 && geri > .4 && al < -700) a.ph = 2; return; }
const to = max(60, -al), eg = clamp((alt - 6) / to, .02, .32), cok = alt > to * .2 + 90 && to > 2300, la = cok ? .95 * (a.sy = ac > 650 ? 1 : ac < -650 ? -1 : a.sy || (ac > 0 ? 1 : -1)) : clamp(ac / max(700, to * .4), -.6, .6), hd = h - la, vt = vr * (to > 1500 ? 1.35 : 1.25); if (al > -900 || al > -2600 && eg > .1 || alt > to * .19 + 60) a.tk = 1; else if (eg < .1 || V < vt - 4) a.tk = 0; if (a.t - (a.tP || -9) > 9 && alt > to * .3 + 380 && alt > turKay(e, 1250, g.v)) { a.tP = a.t; a.ph = 0; a.hr = clamp(g.v * g.v / (G0 * .75), 1300, 2400); planla(e, y, a, alt, LD, g.v); return; } c.gear = a.tk ? 1 : 0;
let sp = -eg; if (V < vr * 1.08) sp = eg > .19 ? -.32 : max(sp, -.16) - .02; const agl = e.y - F.hg - (e.gearPos > .5 ? (e.J.yG || 2) : 1); if (agl < 35) { sp = -clamp(agl * .24 + .8, .9, 9) / V; if (V < vr * .8) sp -= .01; } c.brk = agl > 35 && V > vt + 3 ? clamp((V - vt - 3) / 14, 0, 1) : agl <= 35 && V > vr * 1.08 ? .8 : 0; a.fin = to < 2600 ? 1 : 0; yon(e, sin(hd), -cos(hd), sp);
}
function gozSil() { G.duman = G.alev = G.yakit = G.buhar = G.kivilcim = G.titre = G.catlak = G.ruzgar = G.buz = G.kum = G.sarsinti = G.takimAcik = G.egik = G.cekme = G.kanca = G.onem = G.simsek = G.kus = 0; G.ekran = 1; if (G.kopuk.on) { G.kopuk.on = false; kopukResim(false); } }
function goz(e, q) {
if (G.kopuk.on && !e.gnd && typeof US !== 'undefined' && US.v && US.v.pist && !US.v.gemi && (US.v.us !== G.kopuk.id || cos((US.v.pist.hdg - G.kopuk.hdg) * D2R) < 0) && YER[US.v.us] && YER[US.v.us].len) kopukSer(e, { id: US.v.us });
const J = e.J, M = q.motor, L = J.len, two = M.length > 1; let y = 0, i0 = 0, bit = 0; for (let i = 0; i < M.length; i++) { if (M[i].yangin > y) { y = M[i].yangin; i0 = i; } bit = max(bit, (1 - M[i].ok) * .5 * (M[i].k === 'calisiyor' ? 1 : .6)); if (M[i].k === 'bitik') bit = max(bit, .6); if (!y && M[i].ok < M[i0].ok) i0 = i; } G.alev = y; G.duman = max(y > 0 ? .55 + .45 * y : 0, bit > .2 ? bit : 0); const o = two ? (i0 ? 1 : -1) * L * .055 : 0; G.dumanYer[0] = o; G.dumanYer[1] = .1; G.dumanYer[2] = L * .42;
G.yakit = q.yakitS > 0 && e.fuel > 0 ? clamp(q.yakitS / ((J.fuel || 5000) / 1000 * 1.2), .3, 1) : q.bosalt ? 1 : 0; G.yakitYer[0] = q.bosalt ? 0 : (q.yan ? 1 : -1) * J.span * .22; G.yakitYer[1] = -.1; G.yakitYer[2] = L * .12; G.buhar = q.hidS > 0 && q.hid > .02 ? clamp(q.hidS * 40, .3, 1) : 0; G.buharYer[2] = L * .3;
const v = e.gnd ? typeof GEMI !== 'undefined' && GEMI.on && GEMI.e && GEMI.guverte(e.x, e.z) !== null ? hypot(e.vx - (GEMI.e.vx || 0), e.vz - (GEMI.e.vz || 0)) : e.tas : 0, T = q.tekerlek, p = min(T.on, T.sol, T.sag); G.kivilcim = v > 4 ? q.govde ? clamp(v / 45, .15, 1) : p < .5 ? clamp(v / 70, .1, .6) : 0 : 0; G.kivilcimYer[0] = q.govde ? 0 : T.sol < .5 ? -L * .1 : T.sag < .5 ? L * .1 : 0; G.kivilcimYer[1] = q.govde ? -(J.yG || 2) * .42 : -(J.yG || 2); G.kivilcimYer[2] = T.on < .5 && !q.govde ? -L * .25 : L * .06;
G.ekran = q.jen > 0 ? 1 : clamp(q.elk, .16, 1); G.titre = q.jen <= 0 && q.aku < .35 ? 1 - q.aku * 2.5 : 0; G.catlak = 1 - q.kanopi; G.ruzgar = q.kanopi < 1 ? (1 - q.kanopi) * clamp(e.ias / 450, 0, 1) : 0; G.buz = q.buz; G.kum = q.kum; G.sarsinti = max(v > 5 && (q.govde || p < .5) ? .3 + .4 * clamp(v / 60, 0, 1) : 0, M.some(oksu) ? .3 : 0, q.ucus < .9 && !q.ucusY ? .1 : 0); G.takimAcik = e.gearPos; G.egik = T.sol < .5 ? -1 : T.sag < .5 ? 1 : 0; G.cekme = q.cekme; G.kanca = e.ctl.hook || 0; G.simsek = max(0, G.simsek - .5); G.kus = max(0, G.kus - .5);
let m = 0; for (const k in q.uy) if (q.uy[k] > 0 && !q.sus[k]) m = max(m, TIP[k].onem); G.onem = m;
}
const oksu = m => m.oks > 0;
function isler(e = W.me) {
const q = s(e), H = e && e.hasar || {}, L = [], M = q.motor, ek = (k, ad, p, parca, t, n) => { if (p > .02) L.push({ k, ad, p: clamp(p, 0, 1), sure: Math.round(t * (.4 + .6 * clamp(p, 0, 1))), parca, not: n }); }; let mo = 0, isi = 0; for (const m of M) { mo = max(mo, 1 - m.ok, m.k === 'bitik' ? 1 : 0, m.yangin); isi = max(isi, m.isi > .9 ? .3 : 0); }
ek('motor', 'Motor bakımı', max(mo, H.motor || 0, isi), 'motor', 24, mo > .7 ? 'Bu motor çok çekmiş. Yenisini takıyoruz.' : 'Motoru dinledim, birkaç parça değişecek.'); ek('sondurme', 'Söndürme tüpü', (2 - q.sise) / 2, 'motor', 6, 'Tüp boşalmış, iyi ki varmış.'); ek('filtre', 'Hava filtresi', q.kum, 'motor', 8, 'Filtreden bir kova kum çıktı.');
ek('kanat', 'Kanat yamaları', H.kanat || 0, 'kanat', 18, 'Kanattaki delikleri kapatıyoruz.'); ek('depo', 'Yakıt deposu', q.yakitS > 0 || q.pay < .3 || q.pay > .7 ? .7 : 0, 'kanat', 14, 'Depoyu yamadık, damla sızmaz.'); ek('flap', 'Flap', 1 - q.flap, 'kanat', 8, 'Flap mili eğilmiş, düzelttik.'); ek('buz', 'Buz çözme', q.buz, 'kanat', 9, 'Sıcak suyla yıkıyoruz, buz kalmasın.');
ek('kuyruk', 'Kuyruk onarımı', H.kuyruk || 0, 'kuyruk', 16, 'Kuyrukta şarapnel izleri var, temizliyoruz.'); ek('hidrolik', 'Hidrolik hattı', q.hidY || q.hid < .98 ? max(.3, 1 - q.hid) : 0, 'kuyruk', 12, 'Hidrolik yağı bitmek üzereymiş, doldurduk.'); ek('ucus', 'Kumanda bilgisayarı', 1 - q.ucus, 'kuyruk', 10, 'Bilgisayarı değiştirdik, artık şaşırmaz.'); ek('parasut', 'Fren paraşütü', q.yokP || q.cekT ? .4 : 0, 'kuyruk', 6, 'Yeni paraşüt katlandı ve yerinde.');
ek('sensor', 'Burun ve sensörler', H.sensor || 0, 'sensor', 14, 'Burun kapağını yeniliyoruz.'); ek('radar', 'Radar', 1 - q.radar, 'sensor', 9, 'Radar kartını değiştirdik.'); ek('elektrik', 'Jeneratör ve akü', q.jen <= 0 ? 1 : (1 - q.aku) * .6, 'sensor', 9, 'Aküyü doldurduk, jeneratör yeni gibi.'); ek('link', 'Veri bağlantısı', 1 - q.link, 'sensor', 5, 'Anten kopmuş, yenisi takıldı.');
const T = q.tekerlek; ek('lastik', 'Lastikler', 1 - (T.on + T.sol + T.sag) / 3, 'govde', 10, 'Lastik parça parça olmuş. Yenisi şişti bile.'); ek('fren', 'Frenler', max(1 - q.fren, q.frenIsi > .7 ? .5 : 0), 'govde', 8, 'Balataları yeniledik.'); ek('takim', 'İniş takımı', q.takim === 'ok' ? 0 : q.takim === 'kirik' || q.govde ? 1 : .5, 'govde', 16, q.govde ? 'Karnı çizilmiş ama gövde sağlam. Aferin sana.' : 'Takımı kaldırıp indirdik, kilit tamam.'); ek('kanopi', 'Kabin camı', 1 - q.kanopi, 'govde', 10, 'Camı değiştirdik, pırıl pırıl.'); ek('oksijen', 'Oksijen', q.oksijen < 1 || q.oksN ? .8 : 0, 'govde', 5, 'Tüpler dolu, derin nefes al.');
if (e) ek('govde', 'Gövde ve boya', 1 - e.hp, 'govde', 20, e.hp < .4 ? 'Bununla nasıl uçtun, ustam? Eline sağlık.' : 'Birkaç delik, hemen kapanır.'); return L;
}
const ONAR = {
motor(e, q) { for (const m of q.motor) { m.ok = 1; m.yangin = 0; m.yt = 0; m.isi = .3; m.oks = 0; m.bt = 0; m.kapali = false; m.k = 'calisiyor'; m.n = 1; } }, sondurme(e, q) { q.sise = 2; q.sonT = 0; }, filtre(e, q) { q.kum = 0; }, kanat() { }, depo(e, q) { q.yakitS = 0; q.capraz = false; q.pay = .5; q.bosalt = 0; }, flap(e, q) { q.flap = 1; }, buz(e, q) { q.buz = 0; },
kuyruk() { }, hidrolik(e, q) { q.hid = 1; q.hidS = 0; q.hidY = false; }, ucus(e, q) { q.ucus = 1; q.ucusY = false; }, parasut(e, q) { q.yokP = false; q.cekT = false; q.cekme = 0; }, sensor() { }, radar(e, q) { q.radar = 1; q.radarT = 0; }, elektrik(e, q) { q.jen = 1; q.jenN = 0; q.aku = 1; q.elk = 1; }, link(e, q) { q.link = 1; q.linkT = 0; },
lastik(e, q) { q.tekerlek.on = q.tekerlek.sol = q.tekerlek.sag = 1; ONAR.parasut(e, q); }, fren(e, q) { q.fren = 1; q.frenIsi = 0; }, takim(e, q) { q.takim = 'ok'; q.takimP = 0; q.takimN = 0; q.takimT = 0; q.govdeOk = false; if (q.govde) { q.govde = null; e.gearPos = 1; e.ctl.gear = 1; for (const m of q.motor) if (m.k === 'durdu' && m.ok > .04) { m.k = 'calisiyor'; m.kapali = false; m.n = 1; m.bt = 0; } /* the belly landing had stopped the healthy engines: back on wheels they run again */ } if (G.kopuk.on) { G.kopuk.on = false; kopukResim(false); } }, kanopi(e, q) { q.kanopi = 1; }, oksijen(e, q) { q.oksijen = 1; q.oksY = 0; q.oksN = 0; q.hip = 0; }, govde() { }
};
const BOL = { motor: ['motor', 'sondurme', 'filtre'], kanat: ['kanat', 'depo', 'flap', 'buz'], kuyruk: ['kuyruk', 'hidrolik', 'ucus', 'parasut'], sensor: ['sensor', 'radar', 'elektrik', 'link'], govde: ['lastik', 'fren', 'takim', 'kanopi', 'oksijen', 'govde'] };
function onar(e = W.me, k) { const q = s(e); if (q === SAG) return false; SZ.t = -1; if (!k) { for (const a in ONAR) ONAR[a](e, q); } else if (BOL[k]) { for (const a of BOL[k]) ONAR[a](e, q); if (e.hasar && k in e.hasar) e.hasar[k] = 0; } else if (ONAR[k]) ONAR[k](e, q); else return false; if (e.hasar) { if (k === 'motor' && e.hasar.motor > 0) e.hasar.motor = 0; for (const a of ISIM) q.son[a] = e.hasar[a]; } if (!q.motor.some(m => m.yangin > 0)) e.yanik = false; if (e._s && (!k || k === 'motor')) e._s.yan = 0; q.sus = {}; denetle(e, q); goz(e, q); return true; }
const K = {
v: null,
basla(e) {
const p = W.list.find(o => o.k === 'parasut' && o.kim === e) || e, b = usL(e)[0], v = K.v = { ph: 'parasut', t: 0, sure: 0, txt: 'Paraşüt açıldı, iyisin', e, par: p === e ? null : p, pilot: { x: p.x, y: max(p.y, FDM.gh(p.x, p.z) + 2), z: p.z, k: 'parasut', sal: 0 }, heli: null, duman: { x: 0, y: 0, z: 0, on: false }, vinc: 0, su: false, us: b ? b.id : '', usAd: b ? b.ad : 'Üs', kes: false, son: false, a: R() * PI * 2 };
faz('parasut', 'Paraşüt açıldı, iyisin'); say('Paraşütünü görüyoruz. Rahat ol, helikopter havalandı.', 4); return v;
},
atla() { const v = K.v; if (!v || v.son) return false; v.t = 99; v.hizli = true; return true; },
tick(dt) {
const v = K.v; if (!v) return; v.kes = false; if (v.son) return; v.t += dt; v.sure += dt; const p = v.pilot, g = FDM.gh(p.x, p.z);
if (v.ph === 'parasut') { if (v.t > 9 && p.y - g > 130) { p.y = g + 110; v.kes = true; v.par = null; } if (v.par && !v.par.del && v.par.alive) { p.x = v.par.x; p.y = v.par.y; p.z = v.par.z; } else { p.y -= 6.2 * dt; p.x += 1.5 * dt; } p.sal = sin(v.sure * 1.1) * .2; if (p.y <= FDM.gh(p.x, p.z) + .6 || v.hizli && v.t > 90) { konum(v); v.par = null; } return; }
if (v.ph === 'yerde' || v.ph === 'bot') { if (v.su) p.y = .25 * sin(v.sure * .9); if (v.t > 4) { v.duman.on = true; v.duman.x = p.x + 7; v.duman.z = p.z + 4; v.duman.y = v.su ? 0 : FDM.gh(p.x + 7, p.z + 4); heliGel(v); faz('duman', 'Helikopter dumanını gördü'); say('Dumanını gördük, bir dakikaya yanındayız.', 4); } return; }
const h = v.heli; if (v.ph === 'duman') { const D = hypot(p.x - h.x, p.z - h.z), hv = clamp(D * .22, 1.2, 52); ucurH(h, p.x, p.z, max(p.y, FDM.gh(h.x, h.z)) + 16 + min(70, D * .12), hv, dt); if (v.su) p.y = .25 * sin(v.sure * .9); if (D < 3.2 && abs(h.y - p.y - 16) < 5 || v.t > 45) { if (v.t > 45) { h.x = p.x; h.z = p.z; h.y = p.y + 16; h.vx = h.vy = h.vz = 0; v.kes = true; } v.vy0 = p.y; faz('vinc', 'Vinç seni yukarı çekiyor'); } return; }
if (v.ph === 'vinc') { ucurH(h, p.x, p.z, v.vy0 + 16, 1, dt); v.vinc = v.t < 3 ? v.t / 3 : v.t < 4.5 ? 1 : max(0, 1 - (v.t - 4.5) / 4.5); if (v.t > 4.5) { p.k = 'vinc'; p.x += (h.x - p.x) * min(1, dt * 2); p.z += (h.z - p.z) * min(1, dt * 2); p.y = lerp(v.vy0, h.y - 1.6, 1 - v.vinc); } if (v.t > 9) { p.k = 'heli'; v.duman.on = false; faz('donus', 'Kabindesin, ' + v.usAd + ' yolunda'); say('Pilotumuz kabinde ve sağlığı yerinde. Eve dönüyoruz.', 4); } return; }
if (v.ph === 'donus') { const y = YER[v.us], tx = y ? y.x : h.x + 9000, tz = y ? y.z : h.z; ucurH(h, tx, tz, max(FDM.gh(h.x + h.vx * 6, h.z + h.vz * 6), FDM.gh(h.x, h.z)) + 70, 58, dt); p.x = h.x; p.y = h.y; p.z = h.z; if (v.t > 11) { v.son = true; faz('bitti', 'Sağ salim döndün'); say('Hoş geldin! Uçak yenilenir, pilot yenilenmez. Çayın hazır.', 4); } }
}
};
function faz(ph, txt) { const v = K.v; v.ph = ph; v.t = 0; v.txt = txt; v.hizli = false; BUS.emit('kurtarma', { k: ph, v }); }
function konum(v) { const p = v.pilot; v.su = !!(GEO.water ? GEO.water(p.x, p.z) : GEO.sea(p.x, p.z)); if (!v.su && GEO.slope) { let b = GEO.slope(p.x, p.z), X = p.x, Z = p.z; for (let r = 40; r <= 400 && b > 14; r += 60) for (let i = 0; i < 8; i++) { const x = p.x + cos(i * .785) * r, z = p.z + sin(i * .785) * r; if (GEO.sea(x, z)) continue; const a = GEO.slope(x, z); if (a < b) { b = a; X = x; Z = z; } } if (X !== p.x || Z !== p.z) v.kes = true; p.x = X; p.z = Z; } p.y = v.su ? 0 : FDM.gh(p.x, p.z); p.k = v.su ? 'bot' : 'yerde'; p.sal = 0; faz(p.k, v.su ? 'Bota çıktın, işaret fişeği elinde' : 'Yere indin, sapasağlamsın'); }
function heliGel(v) { const p = v.pilot; let a = v.a; for (let i = 0; i < 12; i++) { const c = v.a + i * .52, x = p.x + cos(c) * 1500, z = p.z + sin(c) * 1500; if (FDM.gh(x, z) < p.y + 90) { a = c; break; } } const x = p.x + cos(a) * 1500, z = p.z + sin(a) * 1500; v.heli = mkE({ id: -7, k: 'heli', type: 'heli', ad: 'Kurtarma helikopteri', tr: 0, J: HAVA.heli, x, z, y: max(FDM.gh(x, z), p.y) + 90, hasar: { motor: 0, kanat: 0, kuyruk: 0, sensor: 0 }, ctl: {}, r: 8, tas: 50, kurtarma: true, hdg: wrap360(atan2(p.x - x, -(p.z - z)) * R2D), pit: 0, rol: 0, thrN: .8, gearPos: 0 }); }
function ucurH(h, x, z, y, v, dt) { const dx = x - h.x, dz = z - h.z, D = hypot(dx, dz) || 1, V = min(v, D * .5), ax = clamp((dx / D * V - h.vx) * .7, -5, 5), az = clamp((dz / D * V - h.vz) * .7, -5, 5); h.vx += ax * dt; h.vz += az * dt; h.vy += clamp((clamp((y - h.y) * .5, -8, 8) - h.vy) * 1.2, -4, 4) * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; const g = FDM.gh(h.x, h.z) + 6; if (h.y < g) { h.y = g; h.vy = max(0, h.vy); } const sp = hypot(h.vx, h.vz); if (sp > 4) h.hdg = wrap360(h.hdg + clamp(wrap180(atan2(h.vx, -h.vz) * R2D - h.hdg), -40 * dt, 40 * dt)); const r = h.hdg * D2R, fw = ax * sin(r) - az * cos(r), rt = ax * cos(r) + az * sin(r), k = min(1, dt * 2); h.pit += (clamp(-fw * 4 - sp * .1, -16, 14) - h.pit) * k; h.rol += (clamp(rt * 4, -18, 18) - h.rol) * k; Q.hpr(h.hdg, h.pit, h.rol, h.q); h.tas = sp; }
BUS.on('hit', vuruldu);
BUS.on('eject', e => { if (e && e === W.me && !e.gorevsiz) K.basla(e); });
BUS.on('teker', d => { const e = d.e; if (!e || e !== W.me || d.govde || !AYAR.acik) return; const q = s(e), Z = zor(), v = d.sink || 0; if (Z.kendi && v > (Z.kendi >= 1 ? 4.2 : 5.2) && R() < (v - 3) * .3 * Z.kendi) boz(e, 'lastik'); if (Z.kendi >= 1 && v > 6 && R() < .5) boz(e, 'fren'); if (AYAR.oto && e.ai && e.ai.oto && CHUTE[e.type] && !q.yokP && (e.ias > FDM.vref(e) * 1.15 || q.fren < .5 || q.uy.lastik > 0 || q.hid < .3)) q.cekT = true; });
return { TIP, YAP, ZOR, ayar: AYAR, g: G, s, tick, reset, liste, yap, onar, isler, boz, suzulme, vref: e => FDM.vref(e) * (s(e).flap < .5 ? 1.1 : 1), kurtarma: K, parasutVar: t => !!CHUTE[t] };
})();