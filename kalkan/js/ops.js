'use strict';
const OPS = (() => {
const S = { t: 0, faz: '', m: null, para: 0, cfg: null, ad: '' }; let end = null, iSay = 0, sirVar = false; const ZS = ['kolay', 'orta', 'gercek'], zor = () => W.on && S.cfg && S.cfg.zorluk || typeof UI !== 'undefined' && UI.opt && UI.opt.zorluk || S.cfg && S.cfg.zorluk || 'kolay'; /* at the desk the setting counts, not the night that is over */
function zorIzle(c) {
const z = typeof UI !== 'undefined' && UI.opt && UI.opt.zorluk; if (c && ZS.includes(z) && c.zorluk !== z) c.zorluk = z;
if (c === S.cfg) S.zorAlt = Math.min(S.zorAlt === undefined ? 2 : S.zorAlt, Math.max(0, ZS.indexOf(zor())));
}
function sustur() {
S.sirElle = false; S.hal = 'beyaz';
if (S.karart) { S.karart = false; BUS.emit('karartma', { on: false }); }
if (sirVar) BUS.emit('siren', { on: false });
}
BUS.on('siren', d => { sirVar = !!(d && d.on); });
BUS.on('view', v => { if (v === 'menu' && !W.on) sustur(); });
const GOREV = [
['ilk', 'İlk uyarı', 'aydinkale', 'iha', 1, 'gunduz', 'acik', ['hisaro', 'korkut', 'sungur'], [], 2, 'Sınırdan motosiklet sesli küçük uçaklar geçti, Aydınkale yönüne geliyorlar. İlk gelenleri HİSAR-O ile karşıla, yaklaşanları KORKUT ile vur.'],
['alcak', 'Alçaktan gelenler', 'korfez', 'seyir', 1, 'aksam', 'parcali', ['hisaro', 'hisara', 'korkut'], ['atmaca'], 2, 'Seyir füzeleri vadilerin içinden limana süzülüyor. Radarların göremediği yerlere kısa menzilli batarya koy.'],
['uyku', 'Uykusuz gece', 'sahinkaya', 'balistik', 1, 'gece', 'acik', ['siper', 'patriot', 'korkut'], ['bora'], 2, 'Ana üsse balistik füze bekleniyor. Füzeyi atmak için otuz saniyen olacak. Her birine iki önleyici ayır.'],
['cevap', 'İlk cevap', 'santral', 'karma', 2, 'safak', 'parcali', ['siper', 'hisaro', 'korkut', 'pantsir'], ['tayfun', 'gezgin'], 3, 'Bu kez susmayacağız. Baskın durunca Karkapı Füze Alanı için TAYFUN hazırla. Vurduğun yer sonraki gecelerde de yaralı kalır.'],
['deniz', 'Ufuktaki gemiler', 'korfez', 'gemi', 2, 'gunduz', 'acik', ['siper', 'hisaro', 'pantsir', 'korkut'], ['atmaca', 'som'], 3, 'Düşman donanması batıda toplandı. Gemisavarlar suyun on metre üstünden gelir, geç görürsün. Kumburun limanını vurursan arkası kesilir.'],
['muttefik', 'Müttefik bataryası', 'rafineri', 'balistik', 2, 'aksam', 'kapali', ['patriot', 'thaad', 'avenger', 'korkut'], ['atacms', 'prsm'], 3, 'Patriot ve THAAD bu akşam senin emrinde. THAAD yüksekte, Patriot aşağıda vurur. Rafineri yanarsa cephe yakıtsız kalır.'],
['kor', 'Kör nokta', 'karasu', 'seyir', 3, 'safak', 'sis', ['siper', 'hisaro', 'hisara', 'korkut', 'alp'], ['gezgin'], 3, 'Sis indi, barajın çevresi dağ. Haritadaki koyu dilimler radarın kör noktası. ALP radarını tepeye çıkar.'],
['avci', 'Radar avcıları', 'kalkan', 'arh', 2, 'gece', 'acik', ['siper', 'hisaro', 'pantsir', 'sahte', 'korkut'], ['tayfun'], 3, 'Uçaklar radar yayınının üstüne gelen füzeler taşıyor. Füze yaklaşınca radarı sustur, sonra yeniden aç. Sahte batarya onları oyalar.'],
['kuzey', 'Kuzeyden alınanlar', 'aydinkale', 'karma', 3, 'gunduz', 'yagmur', ['s400', 'pantsir', 'pantsir', 'korkut'], ['iskender', 'kalibr'], 3, 'S-400 ve Pantsir bataryaları teslim alındı. Uzun kol S-400, dibine düşeni Pantsir toplar.'],
['dogu', 'Uzak doğu hattı', 'santral', 'hava', 3, 'aksam', 'parcali', ['hq9', 'hq16', 'hisara', 'korkut'], ['df15', 'cj10'], 3, 'HQ-9 ve HQ-16 ile savaş uçaklarını karşıla. Gölova ve Morkaya üslerini vurursan gelen uçak azalır.'],
['karistir', 'Beyaz gürültü', 'sahinkaya', 'hava', 4, 'gece', 'kapali', ['siper', 's400', 'hisaro', 'pantsir', 'korkut', 'gokberk'], ['tayfun', 'som'], 3, 'Karıştırıcı uçak ekranını beyaza boğacak. Önce onu düşür, sonra gerisi görünür.'],
['suru', 'Bin arı', 'rafineri', 'iha', 5, 'safak', 'acik', ['hisaro', 'korkut', 'korkut', 'gokberk', 'sungur', 'pantsir'], ['gezgin'], 3, 'Kalabalık bir kamikaze sürüsü geliyor. Füzen hepsine yetmez. Topla, lazerle, omuzdan atılanla karşıla.'],
['uzun', 'Uzun gece', 'korfez', 'doygun', 3, 'gece', 'firtina', ['siper', 'patriot', 'hisaro', 'hisara', 'korkut', 'pantsir'], ['tayfun', 'tomahawk'], 4, 'Her yönden, aynı anda. Aralarda doldur, füze alanlarını vur.'],
['son', 'Son hat', 'aydinkale', 'doygun', 4, 'safak', 'parcali', ['siper', 's400', 'patriot', 'hisaro', 'pantsir', 'korkut', 'gokberk'], ['tayfun', 'df17', 'gezgin'], 4, 'Demir Pakt her şeyini yolluyor. Bu sefer tutarsan bir daha gelemezler.']];
const KASA = 900000, ODENEK = { kolay: 26000, orta: 20000, gercek: 13000 }, odenek = i => Math.round((ODENEK[zor()] || 26000) + Math.max(0, i) * 1200);
const KR = { yildiz: {}, para: 60000, kir: {}, puan: 0, ist: { gorev: 0, vurulan: 0, atilan: 0, kayip: 0, hedef: 0, elle: 0 }, madalya: {} };
const cfgOf = g => ({ mod: 'sefer', sefer: g[0], merkez: g[2], tur: g[3], seviye: g[4], tod: g[5], wx: g[6], bat: g[7].map(k => [k]), rampa: g[8].slice(), dalga: g[9], hazirlik: 1, tohum: 100 + GOREV.indexOf(g) });
const sefer = { get para() { return Math.round(KR.para); }, get liste() { return GOREV.map((g, i) => { const y = YER[g[2]], b = KR.yildiz[g[0]] || 0; return { id: g[0], ad: g[1], yer: y.ad, x: y.x, z: y.z, txt: g[10], yildiz: b, durum: b ? 'bitti' : !i || KR.yildiz[GOREV[i - 1][0]] ? 'acik' : 'kilit', cfg: cfgOf(g) }; }); }, basla(id) { const g = GOREV.find(q => q[0] === id); return g ? Object.assign(cfgOf(g), { tohum: 1 + Math.floor(Math.random() * 1e6) }) : null; } };
const RUTBE = [['Teğmen', 0], ['Üsteğmen', 4000], ['Yüzbaşı', 12000], ['Binbaşı', 26000], ['Yarbay', 48000], ['Albay', 80000], ['Tuğgeneral', 125000], ['Tümgeneral', 190000]];
const MADALYA = [
['kalkan', 'Kalkan', 'Bir görevde tek bir hedefi bile geçirme.', () => S.gecen === 0 && S.vur >= 4],
['gece', 'Gece Kuşu', 'Bir gece görevini üç yıldızla bitir.', () => S.cfg.tod === 'gece' && S.can > .85],
['tutum', 'Tutumlu', 'En az sekiz hedefi, hedef başına bir füzeyle vur.', () => S.vur >= 8 && S.atis <= S.vur],
['nisanci', 'Nişancı', 'Kendi elinle on hedef düşür.', () => KR.ist.elle >= 10],
['uzunkol', 'Uzun Kol', 'Karşı tarafta beş askerî hedefi yık.', () => KR.ist.hedef >= 5],
['kayipsiz', 'Eksiksiz Tabur', 'Zor bir görevi araç kaybetmeden bitir.', () => S.kayip === 0 && (S.cfg.seviye || 1) >= 3],
['firtina', 'Fırtınada Nöbet', 'Fırtınalı bir görevi kazan.', () => S.cfg.wx === 'firtina'],
['yuzluk', 'Yüzler Kulübü', 'Toplam yüz hedef düşür.', () => KR.ist.vurulan >= 100],
['usta', 'Gerçekçi', 'Gerçekçi zorlukta bir görev kazan.', () => S.zorAlt === 2],
['cephe', 'Cephenin Bekçisi', 'Bütün seferi tamamla.', () => GOREV.every(g => KR.yildiz[g[0]])]];
const rutbeNo = () => { let i = 0; while (i < RUTBE.length - 1 && KR.puan >= RUTBE[i + 1][1]) i++; return i; };
function kariyerSon(k, puan) {
const I = KR.ist, r0 = rutbeNo();
I.vurulan += S.vur; I.atilan += S.atis; I.kayip += S.kayip; I.elle += S.elleV; I.hedef += TAARRUZ.rapor.filter(r => r.hasar > .95).length;
if (k) I.gorev++;
KR.puan += Math.round(max0(puan) * (k ? 1 : .3) * [1, 1.4, 1.9][S.zorAlt || 0]);
const yeni = k ? MADALYA.filter(m => !KR.madalya[m[0]] && m[3]()) : [];
for (const m of yeni) KR.madalya[m[0]] = 1;
end.terfi = rutbeNo() > r0 ? RUTBE[rutbeNo()][0] : '';
end.madalya = yeni.map(m => ({ id: m[0], ad: m[1], txt: m[2] }));
if (end.terfi) end.satir.push(['Terfi', end.terfi]);
if (yeni.length) end.satir.push(['Madalya', yeni.map(m => m[1]).join(', ')]);
}
const gunluk = [], yaz = (txt, tur) => { gunluk.push({ t: S.t, txt, tur: tur || 'bilgi' }); if (gunluk.length > 120) gunluk.shift(); };
function hal(k) {
if (S.hal === k) return;
S.hal = k; BUS.emit('hal', { k });
yaz({ beyaz: 'Beyaz: gökyüzü temiz', sari: 'Sarı: baskın bekleniyor', kirmizi: 'Kırmızı: saldırı altında' }[k]);
}
const SOZ = {
onle: ['Hedef düştü, tebrikler.', 'Temiz vuruş, ekranda parça kaldı.', 'İmha edildi.', 'Vuruldu, sıradakine bakıyoruz.', 'Gördüm, havada dağıldı.'],
kacti: ['Iskaladık, yeniden deneyelim.', 'Füze boşa gitti, hedef hâlâ geliyor.', 'Kaçırdık, sıradaki batarya baksın.'],
ara: ['Millet nefes alsın. Rampaları sayın, yaralıya bakın.', 'Bir süre sessiz. Çay demleyin ama kulaklıklar takılı kalsın.', 'Ekipler dinlensin, vinçler çalışsın.'],
sag: ['Şehirden haber var: sığınaktakiler iyi.', 'Belediye arıyor, ışıkları ne zaman yakalım diye soruyorlar.', 'Köylüler bataryaya ekmek getirmiş, teşekkür ettik.', 'Nöbet değişti, yeni ekip yerinde.', 'Hatları denedik, telsizler temiz.', 'Sahra mutfağından haber: çorba yola çıktı.', 'Gözcüler rahat, ufukta hareket yok.'] };
let sozT = 0; const sozS = {};
function soz(k, ad, pr = 0) { if (S.t >= sozT && S.t - sozT < 7) return; /* S.t begins again every night */ sozT = S.t; /* no line twice in a row, nobody asks for the lights at noon, nobody looks for wounded where nothing came down */ const L = SOZ[k].filter(t => !(/ışıkları/.test(t) && ['gunduz', 'safak'].includes(S.cfg.tod)) && !(/yaralıya/.test(t) && !S.gecen) && t !== sozS[k]); BUS.emit('radio', { who: 'b', ad: ad || 'Karargâh', txt: sozS[k] = L[Math.random() * L.length | 0], pr }); }
const canli = () => W.on && S.m && !end;
BUS.on('onle', d => { if (!canli() || !d.e || d.e.tr !== 1) return; S.vur++; if (SAVUN.elle.on && d.B === SAVUN.elle.on.B) S.elleV++; yaz(`${d.B ? d.B.ad : 'Batarya'}: ${(TAR[d.e.type] || JET[d.e.type] || d.e).ad || 'hedef'} düşürüldü`, 'vurus'); if (Math.random() < .4) soz('onle', d.B && d.B.ad); });
BUS.on('kacti', d => { if (!canli() || !d.e || d.e.tr !== 1) return; yaz(`${d.B ? d.B.ad : 'Batarya'} ıskaladı: ${d.neden || ''}`, 'atis'); if (Math.random() < .5) soz('kacti', d.B && d.B.ad); });
BUS.on('ates', d => { if (canli() && d.tr === 0 && !d.top && d.e && d.e.rol === 'onleme') S.atis++; });
BUS.on('carp', d => { if (!canli()) return; if (d.tr === 1) { S.gecen++; yaz(`${d.hedef && d.hedef.ad ? d.hedef.ad : 'Boş arazi'} vuruldu`, 'hasar'); } else yaz(`Füzemiz hedefe ulaştı${d.hedef && d.hedef.ad ? ': ' + d.hedef.ad : ''}`, 'vurus'); });
BUS.on('yok', d => { if (canli() && d.e && d.e.tr === 0) { S.kayip++; yaz(`${d.e.ad || 'Araç'} kaybedildi`, 'hasar'); } });
BUS.on('bat', d => { if (!canli() || !d.B || d.B.tr) return; const m = { ariza: 'arıza: ' + (d.B.ariza ? d.B.ariza.ad : ''), onarildi: 'onarıldı', hazir: 'göreve hazır', doldu: 'rampaları doldu' }[d.k]; if (m) yaz(`${d.B.ad} ${m}`); });
let DEV = [];
function devriye(dt) {
if (!DEV.length && S.hal !== 'kirmizi' && S.t > 3 && !S.devSon) {
const tip = ['f16', 'kaan', 'f16'][(S.m.x | 0) % 3], H = 3600 + Math.max(0, GEO.h(S.m.x, S.m.z)), R = 9000;
for (let i = 0; i < 2; i++) { const P = []; for (let k = 0; k <= 20; k++) { const a = k / 20 * 6.283 + i * .05 + 2; P.push([S.m.x + Math.sin(a) * (R + i * 70), H + i * 35 + Math.sin(a * 2) * 150, S.m.z - Math.cos(a) * (R + i * 70)]); } const g = EGRI.kur(P, 1); g.T = g.m / 215; const e = mkJet(tip, { tr: 0, x: P[0][0], y: P[0][1], z: P[0][2], egri: g, et: i * -.4, devriye: 1 }); e.thrN = .8; e.et = 0; if (typeof KOMUT !== 'undefined' && KOMUT.K.kart.devriye && S.cfg.sefer) { e.liv = 'kirik'; e.muttefik = 1; e.ad = 'Müttefik devriye'; } W.add(e); DEV.push(e); }
}
for (let i = DEV.length - 1; i >= 0; i--) {
const e = DEV[i];
if (!e.alive) { DEV.splice(i, 1); continue; }
if (S.hal === 'kirmizi' && !e.git) {
e.git = 1; S.devSon = 1; e.ab = .8;
const v = 330, h = Math.hypot(e.vx, e.vz) || 1, ux = e.vx / h, uz = e.vz / h, P = [[e.x, e.y, e.z]];
for (let k = 1; k < 7; k++) P.push([e.x + ux * k * 6500 + -uz * k * k * 700, e.y + k * 900, e.z + uz * k * 6500 + ux * k * k * 700]);
e.egri = EGRI.kur(P, 1); e.egri.T = e.egri.m / v; e.et = 0;
if (!i) BUS.emit('radio', { who: 'p', ad: 'Doğan 1', txt: 'Gökyüzü sizindir Kalkan, bölgeyi boşaltıyoruz.', pr: 1 });
}
if (EGRI.tas(e, dt)) { if (e.git) { W.del(e); DEV.splice(i, 1); } else e.et = 0; }
}
if (S.devSon && !DEV.length && S.hal !== 'kirmizi' && S.t - (S.halT || 0) > 25) S.devSon = 0;
}
function yasam(dt) {
const k = DUSMAN.aktif ? 'kirmizi' : S.faz === 'savunma' ? 'sari' : S.faz === 'ara' ? (S.t - (S.halT || 0) < 12 ? 'sari' : 'beyaz') : S.hal || 'beyaz';
if (DUSMAN.aktif) S.halT = S.t;
hal(k);
const h = { beyaz: .04, sari: .55, kirmizi: .97 }[S.hal];
S.siginak += clamp(Math.max(h, S.sirElle ? .9 : 0) - S.siginak, -dt * .02, dt * .05 * KOM('sigHiz', 1));
if (S.faz === 'ara' && S.hal === 'beyaz' && Math.random() < dt / 30) soz('sag', 'Karargâh');
if (S.faz === 'ara') { // the repair crews of the place use the pause
const v = TAARRUZ.kir[S.m.id];
const ok = KOM('onarim', 1); if (v !== undefined && v < 1 && S.onar < .14 * ok) { const d = Math.min(dt * .004 * ok, 1 - v); TAARRUZ.kir[S.m.id] = v + d; S.onar += d; }
} else S.onar = 0;
devriye(dt);
}
const TOD_AD = { safak: '05:40', gunduz: '13:20', aksam: '19:35', gece: '02:10' }, WX_AD = { acik: 'Açık', parcali: 'Parçalı bulutlu', kapali: 'Kapalı', yagmur: 'Yağmurlu', sis: 'Sisli', firtina: 'Fırtınalı', kar: 'Karlı' };
const IPUCU = { iha: 'Yavaş ve ucuzlar. Topu öne koy, varsa lazeri de. Pahalı füzeyi sakla.', seyir: 'Alçaktan gelirler, tepenin arkasını radar görmez. Kısa menzilliyi yollarına koy.', balistik: 'Yukarıdan ve çok hızlı inerler. Her birine iki önleyici ayır, beklemeden ateş et.', hava: 'Uçaklar silahını bırakmadan vurursan gerisi gelmez. Uzun menzilliyi onlara ayır.', arh: 'Radar yayınına gelen füzeler var. Füze yaklaşınca radarı sustur.', gemi: 'Suyu yalayarak gelirler, son anda görünürler. Bataryanı kıyıya yakın tut.', karma: 'Ucuz hedefe ucuz silah, balistiğe uzun menzilli. Sıralamayı süreye göre yap.', doygun: 'Hepsine yetişemezsin, önce süresi en az kalanı vur. Dalga arasında mutlaka doldur.' };
const TEH = [['balistik', 'Balistik füze', 'balistik'], ['ucak', 'Savaş uçağı', 'ucak'], ['avci', 'Radar avcısı uçak', 'ucak'], ['gemi', 'Gemisavar füze', 'gemisavar'], ['seyir', 'Seyir füzesi', 'seyir'], ['iha', 'Kamikaze İHA', 'iha'], ['karis', 'Karıştırıcı uçak', 'ucak']];
function tehditler(c) {
const N = c.dalga || 3, top = {}, can = k => c.sefer && KR.kir[k] !== undefined ? KR.kir[k] : 1;
for (let n = 1; n <= N; n++) { const Y = DUSMAN.tahmin(turu(c, n, N), seviye(c, n), n, can); for (const k in Y) top[k] = (top[k] || 0) + Y[k] / N; }
return TEH.map(q => ({ ad: q[1], sinif: q[2], adet: Math.round(top[q[0]] || 0) })).filter(q => q.adet > 0).slice(0, 5);
}
function brif(o) {
const g = typeof o === 'string' ? GOREV.find(q => q[0] === o) : o && o.sefer ? GOREV.find(q => q[0] === o.sefer) : null, c = g ? cfgOf(g) : o || S.cfg || {}, y = YER[c.merkez] || YER.aydinkale;
return { baslik: g ? g[1] : 'Hızlı savunma', yer: y.ad, saat: TOD_AD[c.tod] || '12:00', hava: WX_AD[c.wx] || 'Açık', durum: g ? g[10] : (y.txt || y.ad + ' hedefte.'), gorev: `${y.ad} ayakta kalsın. ${c.dalga || 3} dalga, her birinde yaklaşık:`, tehdit: tehditler(c), ipucu: IPUCU[c.tur] || IPUCU.karma };
}
const kariyer = { get rutbe() { return rutbeNo(); }, get ad() { return RUTBE[rutbeNo()][0]; }, get puan() { return KR.puan; }, get sonraki() { const q = RUTBE[rutbeNo() + 1]; return q ? { ad: q[0], puan: q[1], kalan: q[1] - KR.puan, oran: clamp((KR.puan - RUTBE[rutbeNo()][1]) / (q[1] - RUTBE[rutbeNo()][1]), 0, 1) } : null; }, get ist() { return Object.assign({}, KR.ist); }, get madalya() { return MADALYA.map(m => ({ id: m[0], ad: m[1], txt: m[2], var: !!KR.madalya[m[0]] })); } };
function seferSon(k, y) {
const c = S.cfg;
if (c && c.sefer) {
const i = GOREV.findIndex(g => g[0] === c.sefer), od = odenek(i); end.odenek = od;
if (k) { KR.yildiz[c.sefer] = Math.max(KR.yildiz[c.sefer] || 0, y); KR.para = Math.min(KASA, S.para + od + y * 3000); }
else KR.para = Math.min(KASA, Math.max(Math.round(KR.para / 200) * 100, S.para) + od);
for (const q in TAARRUZ.kir) if (YER[q].u !== 'vatan') { const v = Math.min(1, TAARRUZ.kir[q] + .2); if (v < 1) KR.kir[q] = +v.toFixed(2); else delete KR.kir[q]; }
}
try { localStorage.setItem('kh-kariyer', JSON.stringify(api.save())); } catch (e) { }
}
const HAFIF = { cevap: { gercek: .2 }, muttefik: { orta: .35, gercek: .3 }, dogu: { orta: .2, gercek: .4 }, kuzey: { orta: .3, gercek: .3 }, uzun: { kolay: 1, orta: .8, gercek: .4 }, son: { kolay: 1.1, orta: 1, gercek: .6 } };
const DUZEN = [[1500, 300], [2600, -1800], [-900, 700], [-2600, 1500], [900, 900], [3400, 1900], [-3000, -2200], [600, -3000], [-400, 3000]];
function faz(k, d = {}) { S.faz = k; BUS.emit('faz', Object.assign({ k }, d)); }
const sev0 = c => { const s = c.seviye || 1; return c.sefer || zor() !== 'kolay' ? s : 1 + (s - 1) * .7; };
const seviye = (c, n) => sev0(c) - ((HAFIF[c.sefer] || {})[zor()] || 0) + (n - 1) * { kolay: .36, orta: .5, gercek: .5 }[zor()], turu = (c, n, N) => { const t = c.tur || 'karma'; return n > 1 && t === 'karma' && n === N ? 'doygun' : t; };
const teselli = () => S.cfg.sefer && KOM('takviye', 0) > 0 ? ' Başkent mühimmat gönderiyor, sıradaki baskın daha hafif olacak.' + (zor() !== 'kolay' ? ' İstersen ayarlardan zorluğu düşür.' : '') : '';
function bitir(k, baslik, txt) { if (end) return; if (!k) txt += teselli(); const kal = S.can, y = !k ? 0 : kal > .85 ? 3 : kal > .55 ? 2 : 1; S.faz = 'bitti'; end = { kazandi: k, baslik, txt, puan: max0(S.puan), yildiz: y, satir: [[S.m.kisa || S.m.ad, '%' + Math.round(kal * 100) + ' sağlam'], ['Dalga', `${S.n} / ${S.N}`], ['Kalan bütçe', nfmt(S.para) + ' kr'], ['Yıkılan düşman hedefi', String(TAARRUZ.rapor.filter(r => r.hasar > .95).length)]] }; end.satir.push(['Sığınağa inenler', '%' + Math.round(S.sigMax * 100)]); if (S.kayip) end.satir.push(['Kaybedilen araç', String(S.kayip)]); kariyerSon(k, S.puan + y * 500 + (k ? S.N * 300 : 0)); seferSon(k, y); if (typeof KOMUT !== 'undefined') { KOMUT.gunBitti(end); try { localStorage.setItem('kh-kariyer', JSON.stringify(api.save())); } catch (e) { } } BUS.emit('end0', end); }
const max0 = v => Math.max(0, Math.round(v));
BUS.on('puan', d => { if (W.on) S.puan = (S.puan || 0) + d.n; }); BUS.on('onle', d => { if (W.on && d.e && d.e.tr === 1) S.para += zor() === 'gercek' ? 150 : 400; }); BUS.on('sivil', () => { S.sivil = (S.sivil || 0) + 1; if (S.sivil >= 2) bitir(false, 'Görevden alındın', 'Füzeler sivil yerleşime düştü. Komuta elinden alındı.'); else BUS.emit('radio', { who: 'k', ad: 'Karargâh', txt: 'Sivil yerleşim vuruldu! Bir daha olursa görev biter.', pr: 3 }); });
function ikmalKol() {
let n = 0; const o = { kolay: 1, orta: .8, gercek: .5 }[zor()] || 1;
for (const b of SAVUN.bat) if (b.tr === 0 && b.durum !== 'yok' && b.S.fuze.length) { const t = Math.ceil((b.S.yedek || 0) * o); if (b.yedek < t) { n += t - b.yedek; b.yedek = t; } }
if (n) { yaz(`İkmal kolu geldi: ${n} füze`); BUS.emit('ikmal', { n }); }
}
function yerlestir(k, s, odunc) {
const B = SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok'); if (s && B.length >= 9) return 'Dokuz bataryadan fazlasını tek ağ taşımaz';
for (let i = 0; i < 40; i++) {
const a = i * 2.4, d = (S.m.r || 800) * .6 + 1200 + i * 110, x = S.m.x + Math.sin(a) * d, z = S.m.z - Math.cos(a) * d;
if (GEO.h(x, z) < 2 || GEO.water(x, z) || SAVUN.kuru(x, z)[0] > 8 || B.some(b => Math.hypot(b.x - x, b.z - z) < 500) || TAARRUZ.rampa.some(r => r.tr === 0 && Math.hypot(r.e.x - x, r.e.z - z) < 400)) continue;
if (s) { const b = SAVUN.kur(k, x, z, 320, { tr: 0, hazir: S.faz === 'hazirlik' ? 1 : 0, tec: rutbeNo() / 9 }); if (odunc && b && b.S) { b.odunc = 1; b.ad = 'Takviye ' + b.ad; } } else TAARRUZ.kur(k, x, z, 0, { tr: 0, n: 1 });
return true;
}
return 'Yakında boş yer yok';
}
const api = {
odenek, KASA,
sefer, kariyer, brif, gunluk, get end() { return end; }, KAR: {}, hedefler: [], hint: '', S,
start(cfg = {}) {
sustur(); zorIzle(cfg); S.cfg = cfg; S.zorAlt = undefined; zorIzle(cfg);
end = null; W.clear(); RADAR.clear(); SAVUN.clear(); TAARRUZ.clear(); DUSMAN.clear(); W.rnd = rng(cfg.tohum || 7); W.on = true; const id = YER[cfg.merkez] ? cfg.merkez : 'aydinkale', y = YER[id]; if (!y.id) y.id = id; Object.assign(S, { t: 0, m: y, cfg, ad: y.ad, puan: 0, n: 0, N: cfg.dalga || 3, can: 1, para: cfg.para === undefined ? (cfg.sefer ? KR.para : { kolay: 90000, orta: 60000, gercek: 34000 }[zor()] || 90000) : cfg.para, tur: cfg.tur || 'karma', sivil: 0, bek: 0, kopru: false, hal: 'beyaz', halT: 0, siginak: 0, sigMax: 0, vur: 0, atis: 0, gecen: 0, kayip: 0, elleV: 0, devSon: 0, onar: 0, bas: 0, oy: 0, yarali: 0, karart: false, sirElle: false, tut: 0 }); gunluk.length = 0; DEV = []; sozT = 0; yaz(`${y.ad} savunması başladı`);
const L = cfg.bat && cfg.bat.length ? cfg.bat : [['siper'], ['hisaro'], ['korkut'], ['patriot'], ['pantsir']]; L.forEach((b, i) => { const q = DUZEN[i % 9], r = (y.r || 800) * .55, dx = b[1] === undefined ? q[0] + Math.sign(q[0]) * r : b[1], dz = b[2] === undefined ? q[1] + Math.sign(q[1]) * r : b[2]; SAVUN.kur(b[0], y.x + dx, y.z + dz, b[3] === undefined ? 320 : b[3], { tr: 0, hazir: 1, tec: rutbeNo() / 7 }); }); if (cfg.sefer) Object.assign(TAARRUZ.kir, KR.kir); DUSMAN.hazirla(); if (typeof KOMUT !== 'undefined') KOMUT.savasBasla(cfg); RADAR.isit(); if (cfg.hazirlik) S.faz = 'hazirlik'; else { S.faz = 'savunma'; S.bek = 7 + KOM('bek', 0); }
},
paraEkle(n) { if (W.on && !end && S.m) S.para = Math.max(0, S.para + n); else KR.para = clamp(KR.para + n, 0, KASA); },
hazir() { if (S.faz !== 'hazirlik') return; faz('savunma'); S.bek = 7 + KOM('bek', 0); BUS.emit('dalga', { n: 1, k: 'uyari', txt: 'İstihbarat: ' + (DUSMAN.AD[S.tur] || 'karışık baskın') }); },
devam() { if (S.faz !== 'ara') return; faz('savunma'); S.bek = 6 + KOM('bek', 0); BUS.emit('dalga', { n: S.n + 1, k: 'uyari' }); },
al(k) {
const s = SIS[k], F = TAR[k], f = s ? s.fiyat : F ? F.fiyat * 4 : 1e9; if (f > S.para) return 'Bütçen yetmiyor';
const r = yerlestir(k, s, 0); if (r === true) S.para -= f; return r;
},
takviye: k => yerlestir(k, SIS[k], 1),
oneriAl() {
if (S.faz !== 'ara' && S.faz !== 'hazirlik') return 'Bunun için dalga arasını bekle'; let doldu = 0; const p0 = S.para, alinan = [], B = () => SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok'), say = L => B().filter(b => L.includes(b.key)).length;
for (const b of B()) { let i = 0; while (i++ < 9 && SAVUN.doldur(b) === true) if (i === 1) doldu++; if (b.S.fuze.length && b.yedek < b.S.hucre * b.S.rampa) { const n = b.S.hucre * b.S.rampa, f = Math.round(n * ONL[b.S.fuze[0]].fiyat * .5); if (S.para - f > Math.max(4000, p0 * .4)) { /* spares never eat the purse */ S.para -= f; b.yedek += n; alinan.push(b.ad + ' için yedek füze'); } } }
const son = S.n + 1 >= S.N && S.tur === 'karma' ? 'doygun' : S.tur, UST = ['patriot', 'siper', 's400', 'hq9'], ORTA = ['hisaro', 'hq16'], YAKIN = ['korkut', 'pantsir', 'hisara', 'gokberk'], IST = { iha: [YAKIN, YAKIN, ORTA], seyir: [ORTA, YAKIN, ORTA], balistik: [UST, UST], hava: [UST, ORTA], arh: [ORTA, YAKIN], gemi: [ORTA, YAKIN, ORTA], karma: [ORTA, YAKIN, UST], doygun: [ORTA, YAKIN, UST, YAKIN] }[son] || [ORTA, YAKIN];
const sonra = S.n + 1 < S.N; let bat = 0;
for (const g of IST) { if (B().length >= 8 || bat && sonra && S.para < p0 * .3) break; const k = g.slice().sort((a, b) => say([a]) - say([b])).find(q => SIS[q].fiyat <= S.para * (g === UST ? 1 : .8)); if (k && api.al(k) === true) { alinan.push(SIS[k].ad); bat++; } }
if (!bat) for (const b of B()) { if (!b.S.fuze.length || !IST.some(g => g.includes(b.key))) continue; const n = b.S.hucre * b.S.rampa, f = Math.round(n * ONL[b.S.fuze[0]].fiyat * .5); if (b.yedek < n * 2 && S.para - f > Math.max(3000, p0 * .4)) { S.para -= f; b.yedek += n; const t = b.ad + ' için yedek füze'; if (!alinan.includes(t)) alinan.push(t); } }
return { doldu, alinan, kalan: S.para };
},
tick(dt) {
if (end || !S.m) return; zorIzle(S.cfg); S.t += dt; yasam(dt); if (typeof KOMUT !== 'undefined') KOMUT.tick(dt); S.sigMax = Math.max(S.sigMax, S.siginak); S.can = TAARRUZ.can(S.m.id); if (S.can <= .02) return bitir(false, 'Hat yarıldı', (S.m.kisa || S.m.ad) + ' artık çalışmıyor. En yakın hedefe önce ateş et, dalga arasında rampaları doldur ve ikmalden yeni batarya al.'); if (!SAVUN.bat.some(b => b.tr === 0 && b.durum !== 'yok')) return bitir(false, 'Batarya kalmadı', 'Bütün bataryalar vuruldu.');
if (S.faz === 'savunma' && !DUSMAN.aktif) { if (S.bek > 0) { if ((S.bek -= dt) <= 0) { S.n++; DUSMAN.dalga({ seviye: Math.min(10, seviye(S.cfg, S.n) + KOM('seviye', 0) - KOM('takviye', 0)), hedef: S.m, tur: turu(S.cfg, S.n, S.N) }); S.bas = 1; } }
else if (S.bas && (!TAARRUZ.mesgul() || (S.oy = (S.oy || 0) + dt) > 150)) { S.bas = 0; S.oy = 0; S.para += 2000 + 1500 * S.n; if (S.n < S.N) ikmalKol(); if (S.n >= S.N) bitir(true, 'Hat tutuldu', S.can > .995 && !S.gecen ? 'Gökyüzünden hiçbir şey geçemedi. Başkent seninle gurur duyuyor.' : S.can > .85 ? 'Ufak sıyrıklar dışında zarar yok. Ekiplerin yorgun ama memnun.' : 'Yara aldık ama hat ayakta.'); else { faz('ara', { txt: 'Rampaları doldur, istersen karşılık ver.' }); sozT = -99; soz('ara', 'Karargâh', 1); } } }
},
save: () => ({ v: 1, od: 1, yildiz: KR.yildiz, para: KR.para, kir: KR.kir, puan: KR.puan, ist: KR.ist, madalya: KR.madalya, kom: typeof KOMUT !== 'undefined' ? KOMUT.save() : undefined }), load(d) {
const say = (v, y, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : y, nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, kom = typeof KOMUT !== 'undefined';
d = nesne(d); if (kom) KOMUT.load(d.kom);
if (d.yildiz) { const q = nesne(d.yildiz); KR.yildiz = {}; for (const g of GOREV) { const v = Math.round(say(q[g[0]], 0, 0, 3)); if (v) KR.yildiz[g[0]] = v; } }
KR.para = say(d.para, KR.para, 0, KASA); if (d.yildiz && !d.od) KR.para = Math.min(KASA, KR.para + 40000); // a campaign from before the army had its allowance gets the first one now
const y = Object.values(KR.yildiz), eski = d.puan === undefined && d.yildiz;
KR.puan = eski ? y.reduce((a, b) => a + b * 700, 0) : say(d.puan, KR.puan, 0, 1e9);
const I = nesne(d.ist); for (const k in KR.ist) KR.ist[k] = say(I[k], KR.ist[k], 0, 1e9); if (!d.ist && d.yildiz) KR.ist.gorev = y.length;
const M = nesne(d.madalya); for (const m of MADALYA) if (M[m[0]]) KR.madalya[m[0]] = 1;
if (d.kir) { const q = nesne(d.kir); KR.kir = {}; for (const k in q) if (YER[k] && YER[k].u !== 'vatan') { const v = say(q[k], 1, 0, 1); if (v < 1) KR.kir[k] = v; } }
if (kom && !d.kom && y.length) KOMUT.eski(y.length, !!KR.yildiz.son);
}
}; return api;
})();