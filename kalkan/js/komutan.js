'use strict';
const KOMUTAN = (() => {
const { min, max, abs } = Math, R = Math.random;
const ADAY = {
nermin: { ad: 'Albay Nermin Karataş', kisa: 'Albay Karataş', cins: 'k', yas: 51, lakap: 'Sabırlı', txt: 'Otuz yıldır radar başında. Füzeyi sayarak atar, pahalısını balistiğe saklar.', arti: 'Mühimmatı en az harcar', eksi: 'Ateş emri biraz geç gelir', hiz: 4.9, gec: 6, goz: 6, cift: [.6, 0], esik: .48, ucuz: .9, sakla: .35, hata: .04, radar: .8, dolum: .5, onar: 1, birak: 20 },
cemal: { ad: 'Yarbay Cemal Duru', kisa: 'Yarbay Duru', cins: 'e', yas: 44, lakap: 'Atak', txt: 'İzi gördüğü anda ateş açar. Rampaları boşaltır ama geçen az olur.', arti: 'En hızlı emir onda', eksi: 'Füzeyi bol harcar', hiz: 4.3, gec: 2.8, goz: 3, cift: [1, .7], esik: .12, ucuz: 0, sakla: 0, hata: .7, radar: .35, dolum: .1, onar: 1, birak: 24 },
selin: { ad: 'Binbaşı Selin Aksu', kisa: 'Binbaşı Aksu', cins: 'k', yas: 36, lakap: 'Avcı avcısı', txt: 'Elektronik harpten geldi. Radar avcılarını oyalamayı herkesten iyi bilir.', arti: 'Radarları korur', eksi: 'Kalabalık sürüde zorlanır', hiz: 4.4, gec: 4.2, goz: 3, cift: [.7, .1], esik: .4, ucuz: .5, sakla: .1, hata: .12, radar: 1, dolum: .5, onar: 1, birak: 18 },
rauf: { ad: 'Yarbay Rauf Ertem', kisa: 'Yarbay Ertem', cins: 'e', yas: 47, lakap: 'Ustabaşı', txt: 'Bakımdan yetişme. Rampalar onun elinde boş kalmaz, arıza uzun sürmez.', arti: 'Yükleme ve onarım hiç beklemez', eksi: 'Tehlikeli hedefte tek füzeyle yetinir', hiz: 4.8, gec: 5, goz: 4, cift: [.2, 0], esik: .38, ucuz: .55, sakla: .1, hata: .14, radar: .65, dolum: .85, onar: .45, usta: 1, birak: 17 }
};
for (const k in ADAY) ADAY[k].id = k;
const TAVIR = { tutumlu: ['Tutumlu', 'Füzeyi saklar, emin olunca atar.'], dengeli: ['Dengeli', 'Tehlikeye göre karar verir.'], sert: ['Sert', 'Hiçbir şeyi geçirmemeye bakar, çok harcar.'] };
const ZOR = { kolay: [.8, 0, 60], orta: [1, 0, 38], gercek: [1.75, 1, 25] }, zor = () => ZOR[OPS.S.cfg && OPS.S.cfg.zorluk] || ZOR.kolay;
const SOZ = {
nermin: {
ilk: ['Komuta bende komutanım. Önce sayarım, sonra atarım.'], devral: ['Komuta bende. Her füzenin hesabını sabah veririm.', 'Komuta bende. Rampalarda {N} füze var, yazdım.'], birak: ['Komuta sizde komutanım. Rampalarda {N} füze bıraktım.'],
balistik: ['Balistik. Bunun için saklamıştım, {B} atıyor.', 'Pahalı füze bu iş içindi. {B}, ateş.'], iha: ['İHA için {B} yeter.', 'Küçük işe küçük füze. {B}.', 'Bunlara pahalısını harcamam, {B} baksın.', '{B}, sıradaki senin. Teker teker.'], ucak: ['Uçak menzile girdi, {B} bakıyor.', 'Uçağı bekledim, şimdi yakın. {B}.', 'Uçak yaklaştı. {B}, bir füze yeter.'], seyir: ['Alçaktan geliyor. Bekledim, şimdi {B}.', 'Seyir füzesi yeterince yaklaştı, {B} atıyor.'], gemi: ['Denizden gelen var, {B} karşılıyor.'],
sus: ['{B} radarını kapattım. Avcı geçsin, açarım.', '{B} biraz karanlıkta kalsın. Saati ben tutuyorum.'], ikmal: ['Sayım tamam: {L}.'], ikmal0: ['Sayım tamam, alınacak bir şey yok.'], hazir: ['Ekipler hazır. Acelem yok ama bekletmeyelim.'], yetis: ['Hepsine birden bakamıyorum komutanım, {Y} yönü sizde olsun.'], vurul: ['Geçen oldu. Yazdım, unutmam.'],
temiz: ['Dalga bitti. {A} füze gitti, geçen yok.'], gecti: ['Dalga bitti, geçen {G}. Fazla beklemişim.'], ekip: ['{E} sekizinci hedefi düşürdü. Deftere geçtim.', '{E}: sekiz hedef. Kalemi yeniden açtım.'], ucus: ['Uçaklarımız kalktı. Bizim izleri ayırdım, onlara atılmaz.'],
yumruk: 'Hepsi bir arada. En yakından başlıyorum, sırayla.', oyalama: 'Öndekiler yemdi. Büyük füzelere dokunmadım.', sizma: 'Teker teker gelene teker teker atarım.', ikikol: 'İki yandan geliyorlar. Bataryaları ikiye böldüm.', bosalarm: 'Dönüyorlar. Beklemek bazen işe yarıyor.',
rTemiz: 'Geçen yok, {A} füze harcadık. Sayımı deftere yazdım.', rAz: '{G} hedef geçti. Birinde beklemeyecektim, sorumluluk benim.', rCok: '{G} hedef geçti. Kalabalığa sayarak yetişilmiyor, bunu da yazdım.', rKayip: 'Hat yarıldı komutanım. Geç kalan emirler benimdi.'
},
cemal: {
ilk: ['Bende komutanım! Gördüğümü bekletmem, baştan söyleyeyim.'], devral: ['Bende! Rampalar ısınsın.', 'Aldım komutanım! Oturmuyorum, ayakta daha iyi görüyorum.'], birak: ['Sizde komutanım. Kulaklığı çıkarmıyorum ama.'],
balistik: ['Balistik! {B}, durma, gönder!', '{B}, yukarıdaki senin! Ateş!'], iha: ['Sürü geldi! {B}, topla şunları!', '{B}, vızıldayanlar sende!', 'Küçükler geliyor! {B}, hepsini istiyorum!', '{B}, sivrisinekleri kov!'], ucak: ['Uçak burnunu gösterdi, {B} attı bile!', 'Uçak var! {B}, selam ver!', '{B}, şu uçağı geri çevir!'], seyir: ['Alçaktan biri! {B}, şimdi!', 'Tepeyi aştı! {B}, bırakma!'], gemi: ['Sudan gelen var! {B}, bekletme!'],
sus: ['{B}, kapat radarı! Kapat, kapat!', 'Avcı geliyor! {B}, ışıkları söndür!'], ikmal: ['Kamyonlar geldi: {L}. Ben yine boşaltırım.'], ikmal0: ['Rampalar doluyor. Yerimde duramıyorum.'], hazir: ['Hazırız, gelsinler artık!'], yetis: ['Çok geldiler! {Y} yönünü siz alın, burası bende!'], vurul: ['Kaçırdım! Sıradakini kaçırmam.'],
temiz: ['Bitti! {A} füze gitti ama kimse geçemedi.'], gecti: ['Bitti. Aradan {G} tane kaçtı, canım sıkıldı.'], ekip: ['{E} sekiz etti! O ekibe çay benden.', '{E} sekizinciyi indirdi! Yetişemiyorum onlara!'], ucus: ['Uçaklar kalktı! Ah, bir de yanlarında olsaydım.'],
yumruk: 'Hepsi birden mi? İyi, uzun sürmez!', oyalama: 'Oyalamaymış! Olsun, onları da vurduk sayılır.', sizma: 'Birer birer geliyorlar, sabrımı deniyorlar.', ikikol: 'İki kol mu? Benim de iki elim var!', bosalarm: 'Döndüler! Tam da ısınmıştım.',
rTemiz: 'Kimse geçemedi! {A} füze attık, faturasını bana yazın.', rAz: '{G} tanesi geçti. Hızlıydım ama yetmedi.', rCok: '{G} hedef geçti. Erken attım, sonra rampanın dolmasını bekledim.', rKayip: 'Hat yarıldı. Elimdekini attım komutanım, fazlası yoktu.'
},
selin: {
ilk: ['Komuta bende. Biraz sessizlik rica ediyorum, onları dinliyorum.'], devral: ['Komuta bende. Hangi radar ne zaman susacak, ben söyleyeceğim.', 'Komuta bende. Kulaklığımı taktım, gerisi gürültü.'], birak: ['Komuta sizde komutanım. Kulağım yine açık.'],
balistik: ['Balistiğin sesi tepeden gelir. {B} ateş ediyor.', 'Yukarıdaki temiz duyuluyor, {B} aldı.'], iha: ['İHA’ların sesi hep aynı. {B} karşılıyor.', 'Arı kovanı gibi geliyorlar, {B} aldı.', 'İnce bir vızıltı var. {B}, sende.'], ucak: ['Uçak radarını açtı, yerini ele verdi. {B} ateş ediyor.', 'Pilot telsizde çok konuştu. {B} ateş ediyor.', 'Uçağı duydum, {B} aldı.'], seyir: ['Alçaktan bir fısıltı var, {B} aldı.', 'Vadide biri geliyor, {B} duydu.'], gemi: ['Denizde bir ses var, {B} karşılıyor.'],
sus: ['{B} sustu. Avcı sağır kaldı, yolunu şaşıracak.', '{B}, sessizlik. Seni arıyorlar.'], ikmal: ['İkmal tamam: {L}. Kabloları da denettim.'], ikmal0: ['Rampalar doluyor. Ben yayın sırasını hazırlıyorum.'], hazir: ['Hazırız. Frekansları değiştirdim, bizi baştan arasınlar.'], yetis: ['Çok ses var, ayıramıyorum. {Y} yönünü siz alır mısınız?'], vurul: ['Onu duydum ama yetişemedim.'],
temiz: ['Sustular. Geçen olmadı.'], gecti: ['Sustular. {G} tanesini gürültüde kaçırdım.'], ekip: ['{E} sekizinci hedefi düşürdü. Sesi titremiyor artık.', '{E}, sekizinci. Telsizde gülümsediğini duydum.'], ucus: ['Uçaklarımız kalktı. Onların sesini tanırım, merak etmeyin.'],
yumruk: 'Hepsi aynı anda konuşuyor. Bir gözünüz de bende olsun.', oyalama: 'Öndekiler fazla gürültülüydü, belliydi.', sizma: 'Birer birer fısıldıyorlar. Bu bana uyar.', ikikol: 'Bir kulağım birinde, öteki kulağım ötekinde.', bosalarm: 'Dönüyorlar. Bizi konuşturmak istemişler.',
rTemiz: 'Geçen yok. Radarlar yerinde sustu, yerinde konuştu.', rAz: '{G} hedef geçti. Kalabalıkta seslerini ayıramadım.', rCok: '{G} hedef geçti. Kalabalık sürüde zorlanıyorum komutanım, açık söyleyeyim.', rKayip: 'Hat yarıldı. Hepsini duydum, hepsine yetişemedim.'
},
rauf: {
ilk: ['Bende komutanım. Önce yağına, suyuna bakarım, gerisi gelir.'], devral: ['Bende. Vinçler çalışıyor, rampa boş beklemez.', 'Bende komutanım. Alet çantası da yanımda.'], birak: ['Sizde komutanım. Rampaları elden geçirdim.'],
balistik: ['Balistik geliyor. {B} sağlam makinedir, atıyor.', 'Tepeden inene {B} bakıyor. Tek füze, yerinde.'], iha: ['Küçükleri {B} süpürüyor.', 'Ufak tefek işler {B} başında.', 'Küçüklere {B} bakıyor, makine zorlanmaz.'], ucak: ['Uçağa {B} bakıyor, makine ısındı.', 'Uçak geldi, {B} hazırdı.', '{B} uçağa kilitlendi, füze yolda.'], seyir: ['Alçaktan gelene {B} bakıyor.', 'Tepeyi aşanı {B} karşılıyor, rampası dolu.', '{B}, alçaktaki sende. Acele etme, makineyi dinle.'], gemi: ['Sudan gelene {B} bakıyor.'],
sus: ['{B}, anteni biraz dinlendir. Avcı geçiyor.', '{B}, şalteri indir. Geçince kaldırırız.'], ikmal: ['Ambar tamam: {L}. Cıvatasına kadar baktım.'], ikmal0: ['Rampalar doluyor, ambarda eksik yok.'], hazir: ['Her şey yağlandı, hazırız.'], yetis: ['İki elim dolu komutanım, {Y} yönüne siz bakın.'], vurul: ['Vurdular. Onarılır, ama içime oturdu.'],
temiz: ['Dalga bitti, geçen yok. Vinçler hemen başlıyor.'], gecti: ['Dalga bitti, geçen {G}. Tek füzeye güvendim, olmadı.'], ekip: ['{E} sekizinci hedefi düşürdü. O rampaya ben baktım, ondandır.', '{E} sekiz etti. Rampası saat gibi çalışıyor.'], ucus: ['Uçaklar kalktı. Motor sesleri temiz.'], onar: ['{B} arızalandı, ekibi yolladım. Uzun sürmez.', '{B} için tornavida yolda. Bu sesi tanırım, küçük iş.'],
yumruk: 'Hepsi bir arada geliyor. İyi ki rampalar baştan dolu.', oyalama: 'Bize füze harcatıyorlar. Biz de doldura doldura gideriz.', sizma: 'Uzun sürecek. Makine dayanır da, ekibe su yollayın.', ikikol: 'İki yandan geliyorlar, iki vinç birden çalışsın.', bosalarm: 'Boşuna ısındı makineler. Olsun, sıcak dursunlar.',
rTemiz: 'Geçen yok. Hiçbir rampa boş beklemedi, içim rahat.', rAz: '{G} hedef geçti. İkinci füzeyi esirgedim, ondandır.', rCok: '{G} hedef geçti. Rampalar doluydu, benim elim ağır kaldı.', rKayip: 'Hat yarıldı komutanım. Makineler dayandı, ben yetişemedim.'
}
};
const ILK = () => ({ id: '', tec: {}, tavir: 'dengeli', yetki: { ates: 1, radar: 1, ikmal: 1, devam: 0 }, gun: 0 }), SIFIR = () => ({ vur: 0, atis: 0, sure: 0, emir: 0, sus: 0, terfi: 0 });
let HIZLI = null, gorevde = false, t = 0, tA = 0, tS = 0, tK = 0, sus = [], S = SIFIR(), konT = -99, yetT = -99, kol = null, son = {}, gec0 = 0, sira = [], rap = null; /** tracks he has in his head: id → time from which he can act on it */ const KAFA = new Map();
const sefer = () => !W.on || !!(OPS.S.cfg && OPS.S.cfg.sefer), savasta = () => W.on && !OPS.end && !!OPS.S.m;
function D() { if (!sefer()) return HIZLI || (HIZLI = ILK()); const K = KOMUT.K; return K.kmt || (K.kmt = ILK()); }
const gece = id => D().tec[id] | 0, usta = id => { const n = gece(id); return n >= 15 ? 5 : n >= 10 ? 4 : n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0; };
const bizim = () => SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok'), dolu = () => bizim().reduce((a, b) => a + (b.S.fuze.length ? b.muh : 0), 0);
const yaz = (s, o) => s.replace(/\{(\w)\}/g, (a, k) => o && o[k] !== undefined ? o[k] : k === 'N' ? dolu() : k === 'A' ? S.atis - atis0 : k === 'V' ? S.vur : a).replace(/(^| )0 füze (git|harca|at)(?:ti|dık|tık)/, (a, b, c) => b + 'hiç füze ' + { git: 'gitmedi', harca: 'harcamadık', at: 'atmadık' }[c]).replace(/(^|[.!?] )(\p{Ll})/gu, (a, b, c) => b + c.toLocaleUpperCase('tr'));
function de(k, o, pr = 1) { const A = ADAY[D().id], L = A && (k[0] === '=' ? k.slice(1) : SOZ[A.id][k]); if (!L) return; const M = [].concat(L), C = M.length > 1 ? M.filter(q => q !== son[k]) : M, s = son[k] = C[R() * C.length | 0]; BUS.emit('radio', { who: 'k', ad: A.kisa, kim: A.id, txt: yaz(s, o), pr }); }
function ata(id) { const d = D(); if (id && !Object.prototype.hasOwnProperty.call(ADAY, id)) return 'Böyle bir subay yok'; if (d.id === (id || '')) return true; d.id = id || ''; if (!id) gorevde = false; KAFA.clear(); BUS.emit('komutan', { k: id ? 'ata' : 'al', id }); if (sefer() && !savasta()) KOMUT.kaydet(); return true; }
function ver(b) { const d = D(); if (!W.on) gorevde = false; b = b === undefined ? !gorevde : !!b; if (b === gorevde) return b; if (b && !d.id) return 'Önce bir komutan ata'; if (b && !savasta()) return 'Komuta savaşta devredilir'; if (b && (OPS.S.sart || []).includes('komutansiz')) return 'Bu gece komutansız oynuyorsun'; gorevde = b; t = 1.2; KAFA.clear(); if (!b) radarAc(); else gec0 = OPS.S.gecen; BUS.emit('komutan', { k: b ? 'devral' : 'birak', id: d.id }); de(b ? S.sure || gece(d.id) ? 'devral' : 'ilk' : 'birak', null, 2); return b; }
const goz = () => max(2, ADAY[D().id].goz + Math.round(usta(D().id) * .6) - zor()[1]), agir = z => z.sinif === 'balistik' || z.sinif === 'hiper', kalan = z => z.varis ? z.varis.t : 60, SAYILIR = z => z.sinif !== 'dost' && z.e.alive && !z.e.avda && !z.e.donen;
const YON = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'], yon = z => { const m = OPS.S.m, a = Math.atan2(z.x - m.x, m.z - z.z); return YON[Math.round((a / 6.2832 + 2) * 8) % 8]; };
function kafaTik() {
const A = ADAY[D().id], u = usta(A.id), L = RADAR.iz(0).filter(SAYILIR), V = new Set(L.map(z => z.id)); for (const id of KAFA.keys()) if (!V.has(id)) KAFA.delete(id);
const B = L.filter(z => z.atis && !KAFA.has(z.id) && !z.hedefB.length).sort((a, b) => b.tehdit - a.tehdit), yer = goz();
/* something much worse pushes out what can wait */ if (B.length && KAFA.size >= yer) { const w = L.filter(z => KAFA.has(z.id) && !z.hedefB.length).sort((a, b) => a.tehdit - b.tehdit)[0]; if (w && B[0].tehdit > w.tehdit + 14) KAFA.delete(w.id); }
while (B.length && KAFA.size < yer) KAFA.set(B.shift().id, W.t + A.gec * (1 - u * .1) * zor()[0] * (.6 + R() * .8));
const dis = B.filter(z => kalan(z) < 45); if (dis.length > 1 && W.t - yetT > 50) { yetT = W.t; const q = dis.sort((a, b) => kalan(a) - kalan(b))[0]; BUS.emit('komutan', { k: 'yetis', id: A.id, iz: dis.map(z => z.id) }); de('yetis', { Y: yon(q) }, 2); }
}
function atesTik() {
const d = D(), A = ADAY[d.id], u = usta(d.id), tv = d.tavir, L = RADAR.iz(0).filter(z => KAFA.has(z.id) && KAFA.get(z.id) <= W.t && z.atis && !z.hedefB.length && SAYILIR(z)).sort((a, b) => b.tehdit - a.tehdit);
for (const z of L) {
const ag = agir(z), kal = kalan(z), esik = clamp(A.esik + (tv === 'tutumlu' ? .12 : tv === 'sert' ? -.14 : 0) - (kal < 22 ? .3 : 0), .1, .8);
let O = SAVUN.oner(z.id).filter(q => q.ok && q.pk >= esik && !(SAVUN.elle.on && SAVUN.elle.on.B === q.B) && q.B.kural !== 'tut'); if (!O.length) continue;
const uc = A.ucuz + (tv === 'tutumlu' ? .25 : tv === 'sert' ? -.4 : 0), buyuk = q => q.B.S.sinif === 'uzun' || q.B.S.sinif === 'ust', kucuk = ['iha', 'bilinmeyen'].includes(z.sinif);
if (!ag && uc > .3) { const c = O.filter(q => !buyuk(q)); if (c.length) O = c; else if (kal > 28 && (uc > .5 && kucuk || uc > .8)) continue; else if (uc > .3) { const e = O.filter(q => q.B.muh > q.B.S.rampa * q.B.S.hucre * A.sakla); if (e.length) O = e; else if (kucuk || kal > 18) continue; } }
const q = O[O.length > 1 && R() < A.hata * (1 - u * .14) ? 1 : 0], c = A.cift[ag ? 0 : 1] + (ag ? u * .1 : 0) + (tv === 'sert' ? .4 : tv === 'tutumlu' ? -.4 : 0), n = q.fuze && R() < c ? 2 : 1;
if (SAVUN.ates(q.B, z.id, { n, fuze: q.fuze, kim: 'komutan' }) !== true) continue;
S.emir++; if (q.fuze) S.atis += n; z.e.kmt = 1; if (W.t - konT > 24) { konT = W.t; de({ balistik: 'balistik', hiper: 'balistik', iha: 'iha', bilinmeyen: 'iha', ucak: 'ucak', heli: 'ucak', gemisavar: 'gemi' }[z.sinif] || 'seyir', { B: q.B.ad }); } return;
}
}
function radarTik() {
const A = ADAY[D().id]; for (const e of W.list) { if (!e.alive || e.tr !== 1 || e.k !== 'fuze' || !TAR[e.type] || TAR[e.type].tur !== 'arh' || !e.hedef || !e.egri || e.kmtB) continue; const k = e.egri.T - e.et; if (k > 16 || k < 4.5) continue; e.kmtB = 1; if (R() > A.radar + usta(D().id) * .05 - (zor()[0] > 1 ? .1 : 0) && A.radar < 1) continue; const B = bizim().find(b => b.radarE === e.hedef || b.aramaE === e.hedef); if (!B || !B.em || B.is.some(s => s.durum === 'ucus') && A.radar < 1) continue; SAVUN.yayin(B, 0); S.sus++; sus.push({ B, t: k + 2.5 }); de('sus', { B: B.ad }, 2); }
}
function radarAc() { for (const s of sus) if (s.B.durum !== 'yok' && !s.B.em) SAVUN.yayin(s.B, 1); sus = []; }
function bakimTik() { const A = ADAY[D().id]; for (const B of bizim()) { if (B.ariza && !B.ariza.usta) { SAVUN.onar(B); B.ariza.kalan *= A.onar; de('onar', { B: B.ad }); } if (B.durum !== 'hazir') continue; const bos = B.S.hucre && B.yedek > 0 && B.muh <= B.S.rampa * B.S.hucre * A.dolum || B.S.top && B.mer < B.S.top.mer * B.S.rampa * A.dolum; if (bos) { SAVUN.doldur(B); if (A.usta) SAVUN.doldur(B); /* both cranes at work */ } } }
function araTik(dt) {
const d = D(); if (OPS.S.faz !== 'ara') { kol = null; tA = 0; return; } tA += dt; if (kol !== OPS.S.n && tA > 7) { kol = OPS.S.n; if (d.yetki.ikmal) { const r = OPS.oneriAl(); if (r && typeof r === 'object') { const L = r.alinan.slice(0, 2).join(', '); de(L ? 'ikmal' : 'ikmal0', { L }); } } }
if (d.yetki.devam && tA > 26 && !KOMUT.canli && !TAARRUZ.dizi) { tA = -999; de('hazir'); OPS.devam(); }
}
/** his missiles before this raid: after a raid he tells what that raid cost, in the report what the night cost */ let atis0 = 0; BUS.on('dalga', d => { if (d && d.k === 'bas') atis0 = S.atis; });
const ses = (sn, k, o, pr) => sira.push({ t: sn, k, o, pr });
BUS.on('onle', q => { if (!savasta() || !q.e || q.e.tr !== 1) return; if (q.kim === 'komutan') S.vur++; if (gorevde && q.B && !q.B.tr && q.B.vur === 8 && q.B.ekip.id && W.t - (son.eT === undefined ? -999 : son.eT) > 150 && (son.eT = W.t + .01)) ses(2.5, 'ekip', { E: q.B.ekip.ad }, 0); });
BUS.on('carp', d => { if (gorevde && savasta() && d.tr === 1 && d.hedef && d.hedef.ad && W.t - (son.vT || -99) > 60) { son.vT = W.t; ses(3, 'vurul', null, 1); } });
BUS.on('dalga', d => { if (!gorevde || !savasta() || !d) return; if (d.k === 'bas') { gec0 = OPS.S.gecen; sira = sira.filter(q => q.k !== 'temiz' && q.k !== 'gecti'); /* the word about the last raid does not come after the next one has started */ } else if (d.k === 'bit') { const g = OPS.S.gecen - gec0; ses(2, g ? 'gecti' : 'temiz', { G: g }, 1); } });
BUS.on('bicim', d => { const b = d && d.b && d.b.id, i = D().id; if (!(gorevde && savasta() && b && d.k === 'belli' && SOZ[i][b])) return; const q = typeof OLAY !== 'undefined' && OLAY.BICIM && OLAY.BICIM[b], t = q && q.kmt && q.kmt[i]; /* one of his two sentences about the shape, once, when the radar has named it */ ses(5, t && b !== 'bosalarm' && R() < .5 ? '=' + t : b, null, 1); });
BUS.on('harekat', d => { if (gorevde && savasta() && d && d.k === 'kalkis') ses(4, 'ucus', null, 0); });
function rapor(end) { rap = null; const A = ADAY[D().id]; if (!A || S.sure < 30) return null; const g = OPS.S.gecen; rap = Object.assign({ id: A.id, ad: A.ad, kisa: A.kisa, txt: yaz(SOZ[A.id][!end.kazandi ? 'rKayip' : !g ? 'rTemiz' : g < 4 ? 'rAz' : 'rCok'], { G: g, A: S.atis }) }, S, { usta: usta(A.id), gece: gece(A.id) }); if (end) end.komutan = rap; return rap; }
return {
ADAY, TAVIR, get D() { return D(); }, get kim() { return ADAY[D().id] || null; }, get gorevde() { return gorevde && W.on; }, get S() { return S; }, get say() { return S; }, usta, gece, rapor,
adaylar: () => Object.values(ADAY).map(A => ({ id: A.id, ad: A.ad, kisa: A.kisa, cins: A.cins, yas: A.yas, lakap: A.lakap, txt: A.txt, arti: A.arti, eksi: A.eksi, gece: gece(A.id), usta: usta(A.id), secili: D().id === A.id })),
ata, ver, tavir(k) { if (Object.prototype.hasOwnProperty.call(TAVIR, k)) { D().tavir = k; if (!savasta() && sefer()) KOMUT.kaydet(); } return D().tavir; }, yetki(k, b) { const y = D().yetki; if (!Object.prototype.hasOwnProperty.call(y, k)) return 0; y[k] = b === undefined ? y[k] ? 0 : 1 : b ? 1 : 0; if (k === 'radar' && !y[k]) radarAc(); if (!savasta() && sefer()) KOMUT.kaydet(); return y[k]; },
/** tracks he follows now, and how many he can follow: for a mark on the picture */ get izler() { return gorevde ? [...KAFA.keys()] : []; }, get goz() { return ADAY[D().id] ? goz() : 0; },
/** a battery asks: does he want to decide about this track himself? Nobody waits longer than the last seconds */ tutar: z => gorevde && D().yetki.ates && kalan(z) > (KAFA.has(z.id) ? min(ADAY[D().id].birak + usta(D().id) * 2, zor()[2]) : zor()[2]) && z.e.k === 'fuze',
/** his share of what came down this night, 0..1 */ pay: () => OPS.S.vur ? clamp(S.vur / OPS.S.vur, 0, 1) : 0,
basla() { HIZLI = null; gorevde = false; t = tA = tS = tK = 0; sus = []; sira = []; son = {}; KAFA.clear(); kol = null; konT = yetT = -99; gec0 = 0; rap = null; S = SIFIR(); },
bitti() { const d = D(); if (d.id && S.sure > 60) { const a = usta(d.id); d.tec[d.id] = min(999, (d.tec[d.id] | 0) + 1); S.terfi = usta(d.id) > a ? 1 : 0; if (rap) Object.assign(rap, { terfi: S.terfi, usta: usta(d.id), gece: gece(d.id) }); } gorevde = false; },
tick(dt) {
if (!gorevde || !savasta()) return; const d = D(), A = ADAY[d.id]; if (!A) { gorevde = false; return; } if (OPS.S.faz === 'savunma') S.sure += dt;
for (let i = sus.length - 1; i >= 0; i--) if ((sus[i].t -= dt) <= 0) { const B = sus.splice(i, 1)[0].B; if (B.durum !== 'yok') SAVUN.yayin(B, 1); }
if (sira.length && (sira[0].t -= dt) <= 0) { const q = sira.shift(); de(q.k, q.o, q.pr); if (sira.length) sira[0].t = max(sira[0].t, 5); }
if (d.yetki.radar) radarTik(); if ((tS -= dt) <= 0) { tS = 2; if (d.yetki.ikmal) bakimTik(); } if (d.yetki.ates) { if ((tK -= dt) <= 0) { tK = .5; kafaTik(); } if ((t -= dt) <= 0) { t = A.hiz * (1 - usta(d.id) * .08) * zor()[0] * (.8 + R() * .4); atesTik(); } } araTik(dt);
}
};
})();