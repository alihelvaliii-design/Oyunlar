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
const KR = { yildiz: {}, para: 60000, kir: {}, puan: 0, ist: { gorev: 0, vurulan: 0, atilan: 0, kayip: 0, hedef: 0, elle: 0 }, madalya: {}, /* signs of nights won under hard conditions {night: [ids]} */ sart: {}, /* endless night {r {place|difficulty: [waves, hits, day]}, son [[waves, place, difficulty, day]], gun {t, d, p, z}, gunler [[day, waves, points]]} */ nobet: { r: {}, son: [], gun: null, gunler: [] } };
const cfgOf = g => ({ mod: 'sefer', sefer: g[0], merkez: g[2], tur: g[3], seviye: g[4], tod: g[5], wx: g[6], bat: g[7].map(k => [k]), rampa: g[8].slice(), dalga: g[9], hazirlik: 1, tohum: 100 + GOREV.indexOf(g) });
const sefer = { get para() { return Math.round(KR.para); }, get liste() { return GOREV.map((g, i) => { const y = YER[g[2]], b = KR.yildiz[g[0]] || 0; return { id: g[0], ad: g[1], yer: y.ad, x: y.x, z: y.z, txt: g[10], yildiz: b, durum: b ? 'bitti' : !i || KR.yildiz[GOREV[i - 1][0]] ? 'acik' : 'kilit', cfg: cfgOf(g) }; }); }, basla(id) { const g = GOREV.find(q => q[0] === id); return g ? Object.assign(cfgOf(g), { tohum: 1 + Math.floor(Math.random() * 1e6) }) : null; } };
const RUTBE = [['Teğmen', 0], ['Üsteğmen', 4000], ['Yüzbaşı', 12000], ['Binbaşı', 26000], ['Yarbay', 48000], ['Albay', 80000], ['Tuğgeneral', 125000], ['Tümgeneral', 190000]];
const emek = () => { const E = typeof SAVUN !== 'undefined' && SAVUN.emir; return !E || typeof E.sen !== 'number' || E.sen >= Math.min(5, Math.ceil(S.vur / 2)) || typeof KOMUTAN !== 'undefined' && KOMUTAN.say.atis > 0; };
const MADALYA = [
['kalkan', 'Kalkan', 'Bir görevde tek bir hedefi bile geçirme. En az beş emri sen ver ya da komutan ata.', () => S.gecen === 0 && S.vur >= 4 && emek()],
['gece', 'Gece Kuşu', 'Bir gece görevini üç yıldızla bitir. En az beş emri sen ver ya da komutan ata.', () => S.cfg.tod === 'gece' && S.can > .85 && emek()],
['tutum', 'Tutumlu', 'En az sekiz hedefi, hedef başına bir füzeyle vur. En az beş emri sen ver ya da komutan ata.', () => S.vur >= 8 && S.atis <= S.vur && emek()],
['nisanci', 'Nişancı', 'Kendi elinle on hedef düşür.', () => KR.ist.elle >= 10],
['uzunkol', 'Uzun Kol', 'Karşı tarafta beş askerî hedefi yık.', () => KR.ist.hedef >= 5],
['kayipsiz', 'Eksiksiz Tabur', 'Zor bir görevi araç kaybetmeden bitir.', () => S.kayip === 0 && (S.cfg.seviye || 1) >= 3],
['firtina', 'Fırtınada Nöbet', 'Fırtınalı bir görevi kazan.', () => S.cfg.wx === 'firtina'],
['yuzluk', 'Yüzler Kulübü', 'Toplam yüz hedef düşür.', () => KR.ist.vurulan >= 100],
['usta', 'Gerçekçi', 'Gerçekçi zorlukta bir görev kazan.', () => S.zorAlt === 2],
['cephe', 'Cephenin Bekçisi', 'Bütün seferi tamamla.', () => GOREV.every(g => KR.yildiz[g[0]])],
['celik', 'Çelik Tabur', 'Zor şartlarla kazan, yedi işaret topla.', () => sartSay() >= 7],
['nobet', 'Uzun Nöbet', 'Bitmeyen gecede on dalga tut.', () => 0]];
const rutbeNo = () => { let i = 0; while (i < RUTBE.length - 1 && KR.puan >= RUTBE[i + 1][1]) i++; return i; };
function kariyerSon(k, puan) {
const I = KR.ist, r0 = rutbeNo();
I.vurulan += S.vur; I.atilan += S.atis; I.kayip += S.kayip; I.elle += S.elleV; I.hedef += TAARRUZ.rapor.filter(r => r.hasar > .95).length;
if (k) I.gorev++;
const pay = typeof KOMUTAN !== 'undefined' ? KOMUTAN.pay() : 0; /* what the appointed commander shot down is written into his book, not into the player's */ KR.puan += Math.round(max0(puan) * (1 - pay * .4) * (k ? 1 : .3) * [1, 1.4, 1.9][S.zorAlt || 0] * (1 + (S.sartArti || 0)));
if (k && S.cfg.gece && S.sart.length) { const L = KR.sart[S.cfg.gece] = KR.sart[S.cfg.gece] || []; for (const q of S.sart) if (!L.includes(q)) L.push(q); }
const yeni = MADALYA.filter(m => !KR.madalya[m[0]] && (m[0] === 'nobet' ? S.nobet && S.tuttu >= 10 : k && !S.nobet && m[3]()));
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
sag: ['Şehirden haber var: sığınaktakiler iyi.', 'Belediye arıyor, ışıkları ne zaman yakalım diye soruyorlar.', 'Köylüler bataryaya ekmek getirmiş, teşekkür ettik.', 'Nöbet değişti, yeni ekip yerinde.', 'Hatları denedik, telsizler temiz.', 'Sahra mutfağından haber: çorba yola çıktı.', 'Gözcüler rahat, ufukta hareket yok.'],
ciddi: ['Dumanı görüyoruz, itfaiye yolda. Gözünüz ekranda kalsın.', 'Orası vuruldu. Sıradakini geçirmeyelim.', 'Hasarı sonra sayarız, şimdi hedefe bakın.', 'Ekipler yangına gidiyor. Bataryalar yerinde kalsın.'] };
const ciddi = () => W.on && !end && (S.t - (S.carpT === undefined ? -99 : S.carpT) < 40 || RADAR.iz(0).some(z => z.varis && z.varis.t < 20 && z.e.alive));
const SAKA = /[Çç]ay|çorba|ekmek|tebrikler/;
let sozT = 0; const sozS = {};
function soz(k, ad, pr = 0) { if (S.t >= sozT && S.t - sozT < 7) return; /* S.t begins again every night */ sozT = S.t; const agir = ciddi(); /* no line twice in a row, nobody asks for the lights at noon, nobody looks for wounded where nothing came down */ const L = (typeof OLAY !== 'undefined' && OLAY.SOZ && (k === 'sag' && OLAY.ciddi() ? OLAY.SOZ.vurus : k === 'ara' && S.gecen ? OLAY.SOZ.yara : 0) || SOZ[k]).filter(t => !(/ışıkları/.test(t) && ['gunduz', 'safak'].includes(S.cfg.tod)) && !(/yaralıya/.test(t) && !S.gecen) && !(/Şehirden|Belediye/.test(t) && S.m.k !== 'sehir') && !(SAKA.test(t) && agir) && t !== sozS[k]); if (!L.length) return; BUS.emit('radio', { who: 'b', ad: ad || 'Karargâh', txt: sozS[k] = L[Math.random() * L.length | 0], pr }); }
const canli = () => W.on && S.m && !end;
function bekKol() { if (typeof HAREKAT === 'undefined' || !HAREKAT.mesgul()) return false; if (S.kolN !== S.n && S.oy > 4) { S.kolN = S.n; BUS.emit('radio', { who: 'k', ad: 'Karargâh', txt: 'Gökyüzü temiz. Kolumuzun vuruşunu bekliyoruz, istersen zamanı hızlandır.', pr: 1 }); } return true; }
BUS.on('onle', d => { if (!canli() || !d.e || d.e.tr !== 1) return; S.vur++; if (d.e.egri && d.e.k === 'fuze') { const kal = d.e.egri.T - d.e.et; if (kal < (S.enYakin ? S.enYakin.kal : 12)) S.enYakin = { ad: (TAR[d.e.type] || {}).ad || 'Hedef', yer: d.e.had || S.m.kisa || S.m.ad, kal: Math.max(1, Math.round(kal)), t: S.t, B: d.B ? d.B.ad : d.harekat ? 'Devriye' : '' }; } if (SAVUN.elle.on && d.B === SAVUN.elle.on.B) S.elleV++; const kol = d.harekat && typeof HAREKAT !== 'undefined' && HAREKAT.bul(d.harekat), kim = d.B ? d.B.ad : kol ? kol.cagri : ''; yaz(`${kim || 'Batarya'}: ${(TAR[d.e.type] || JET[d.e.type] || d.e).ad || 'hedef'} düşürüldü`, 'vurus'); if (Math.random() < .4) soz('onle', kim); });
BUS.on('harekat', d => { if (d.k === 'onay') S.oy = 0; }); /* a flight ordered while the night waits gets its whole time */ BUS.on('kacti', d => { if (!canli() || !d.e || d.e.tr !== 1) return; yaz(`${d.B ? d.B.ad : 'Devriye'} ıskaladı: ${d.neden || ''}`, 'atis'); if (Math.random() < .5) soz('kacti', d.B && d.B.ad); });
BUS.on('ates', d => { if (canli() && d.tr === 0 && !d.top && d.e && d.e.rol === 'onleme') S.atis++; });
function sizanYaz(d) {
const e = d.e || {}, F = TAR[e.type] || {}, n = typeof SAVUN.neden === 'function' ? (() => { try { return SAVUN.neden(e); } catch (x) { return null; } })() : null, q = n && n.neden ? n : { neden: 'Kimse yetişemedi.', care: 'Bu yöne bir batarya daha.' };
if (S.sizan.length < 60) S.sizan.push({ ad: F.ad || e.ad || 'Hedef', sinif: e.sinif0 || RADAR.sinifOf(e), yer: d.hedef && d.hedef.ad || e.had || 'boş arazi', x: d.x, z: d.z, t: S.t, dalga: S.n, neden: q.neden, care: q.care || '', komutan: typeof KOMUTAN !== 'undefined' && KOMUTAN.gorevde ? 1 : 0 });
/* the place, an own battery, anything of ours with a name */ if (e.hyer === S.m.id || d.hedef || SAVUN.bat.some(b => b.tr === 0 && Math.hypot(d.x - b.x, d.z - b.z) < 600) || Math.hypot(d.x - S.m.x, d.z - S.m.z) < (S.m.r || 800) + 300) { S.carpT = S.t; if (Math.random() < .5) { sozT = -99; soz('ciddi', 'Karargâh', 2); } }
}
BUS.on('carp', d => { if (!canli()) return; if (d.tr === 1) { S.gecen++; sizanYaz(d); yaz(`${d.hedef && d.hedef.ad ? d.hedef.ad : 'Boş arazi'} vuruldu`, 'hasar'); } else yaz(`Füzemiz hedefe ulaştı${d.hedef && d.hedef.ad ? ': ' + d.hedef.ad : ''}`, 'vurus'); });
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
const ok = KOM('onarim', 1); if (v !== undefined && v < 1 && S.onar < (S.nobet ? Math.max(0, .06 - max0(S.n - 12) * .01) : .14) * ok) { const d = Math.min(dt * .004 * ok, 1 - v); TAARRUZ.kir[S.m.id] = v + d; S.onar += d; }
} else S.onar = 0;
devriye(dt);
}
const TOD_AD = { safak: '05:40', gunduz: '13:20', aksam: '19:35', gece: '02:10' }, WX_AD = { acik: 'Açık', parcali: 'Parçalı bulutlu', kapali: 'Kapalı', yagmur: 'Yağmurlu', sis: 'Sisli', firtina: 'Fırtınalı', kar: 'Karlı' };
const IPUCU = { iha: 'Yavaş ve ucuzlar. Topu öne koy, varsa lazeri de. Pahalı füzeyi sakla.', seyir: 'Alçaktan gelirler, tepenin arkasını radar görmez. Kısa menzilliyi yollarına koy.', balistik: 'Yukarıdan ve çok hızlı inerler. Her birine iki önleyici ayır, beklemeden ateş et.', hava: 'Uçaklar silahını bırakmadan vurursan gerisi gelmez. Uzun menzilliyi onlara ayır.', arh: 'Radar yayınına gelen füzeler var. Füze yaklaşınca radarı sustur.', gemi: 'Suyu yalayarak gelirler, son anda görünürler. Bataryanı kıyıya yakın tut.', karma: 'Ucuz hedefe ucuz silah, balistiğe uzun menzilli. Sıralamayı süreye göre yap.', doygun: 'Hepsine yetişemezsin, önce süresi en az kalanı vur. Dalga arasında mutlaka doldur.' };
const TEH = [['balistik', 'Balistik füze', 'balistik'], ['ucak', 'Savaş uçağı', 'ucak'], ['avci', 'Radar avcısı uçak', 'ucak'], ['gemi', 'Gemisavar füze', 'gemisavar'], ['seyir', 'Seyir füzesi', 'seyir'], ['iha', 'Kamikaze İHA', 'iha'], ['karis', 'Karıştırıcı uçak', 'ucak']];
const SART = {
tekkol: ['İkmalsiz', 'Dalga aralarında ikmal gelmez, yedek füzeyi bütçenden alırsın.', .15],
sessiz: ['Sessiz kurmay', 'Kurmay susar: tek tuşla ikmal ve batarya önerisi yok.', .1],
kisael: ['Kısa menzil', 'Uzun menzilli batarya yok, hedefi yakında karşılarsın.', .25],
ruzgar: ['Rüzgârlı gece', 'Fırtına var. Dalgayı dört saniye geç öğrenirsin, nasıl geleceği de bilinmez.', .1],
yorgun: ['Yorgun tabur', 'Ekipler geceye yorgun başlar, isabet ve yükleme düşer.', .15],
kalabalik: ['Kalabalık', 'Her dalga bir basamak daha büyük.', .25],
komutansiz: ['Komutansız', 'Atanmış komutan bu gece yok, bütün emirler senden.', .1] };
const S_sart = c => [...new Set([].concat(c && c.sart || []))].filter(k => SART[k]).slice(0, 3), sartSay = () => Object.values(KR.sart).reduce((a, L) => a + L.length, 0);
const sartKilit = (k, c) => !c ? '' : c.sefer && !KR.yildiz[c.sefer] ? 'Önce bu geceyi kazan' : k === 'kisael' && ['balistik', 'doygun'].includes(c.tur) ? 'Bu baskında balistik füze var, uzun menzilli batarya gerekir' : k === 'ruzgar' && c.wx === 'firtina' && !(c.sart || []).includes('ruzgar') ? 'Bu gece zaten fırtınalı' : '';
function sartla(cfg, ids) { const c = Object.assign({}, cfg); if (ids) c.sart = ids; c.sart = S_sart(c).filter(k => !sartKilit(k, c)); if (!c.sart.length) { delete c.sart; return c; } if (c.sefer) { c.gece = c.sefer; delete c.sefer; c.mod = 'hizli'; } if (c.sart.includes('ruzgar')) c.wx = 'firtina'; if (c.sart.includes('kisael')) { let i = 0; c.bat = (c.bat && c.bat.length ? c.bat : BATI).map(b => ['uzun', 'ust'].includes((SIS[b[0]] || {}).sinif) ? [['hisaro', 'hisara', 'hisaro'][i++ % 3], ...b.slice(1)] : b); } return c; }
const BATI = [['siper'], ['hisaro'], ['korkut'], ['patriot'], ['pantsir']];
/* one step a wave, bigger from the ninth on; past the eleventh or thirteenth it grows faster still, so that every endless night has an end */ const nobSev = n => n < 9 ? 2 + (n - 1) * .5 : 5.5 + (n - 8) * .8 + (zor() === 'kolay' ? max0(n - 11) * 1.8 : max0(n - 13) * .8), nobR = (n, k) => rng(((S.cfg.tohum || 7) * 31 + n * 9973 + k * 577) >>> 0);
const nobTur = n => { if (n < 2) return 'karma'; if (n % 5 === 0) return 'doygun'; const L = ['karma', 'seyir', 'balistik', 'iha', 'hava', 'karma', 'arh', ...(S.m && S.m.x < 72000 && S.m.z > 7e4 ? ['gemi'] : [])]; return L[nobR(n, 1)() * L.length | 0]; };
const nobBicim = n => { let o = 'daginik'; for (let i = 2; i <= n; i++) o = DUSMAN.bicimSec(nobR(i, 2), o, ''); return o; };
const bugun = () => { const d = new Date(), i = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${i(d.getMonth() + 1)}-${i(d.getDate())}`; }, tarih = t => t.split('-').reverse().join('.');
const nobAd = () => S.m.id + '|' + ZS[S.zorAlt || 0], NYER = () => Object.keys(YER).filter(k => YER[k].u === 'vatan' && YER[k].onem >= 2 && !['radar', 'depo', 'kopru'].includes(YER[k].k) && !YER[k].ileri);
function nobYaz(son) {
const N = KR.nobet, k = nobAd(), g = bugun(), d = S.tuttu, r0 = N.r[k], gd = S.cfg.gunluk; if (d > 0 && (!r0 || d > r0[0] || d === r0[0] && S.vur > r0[1])) N.r[k] = [d, S.vur, g];
if (gd && S.sayilir) { N.gun = { t: gd, d, p: max0(S.puan), v: S.vur, z: S.zorAlt || 0, s: S.isaret.join('') }; N.gunler = N.gunler.filter(q => q[0] !== gd); N.gunler.push([gd, d, max0(S.puan)]); while (N.gunler.length > 7) N.gunler.shift(); }
if (son && (d > 0 || S.n > 0)) { N.son.push([d, S.m.id, S.zorAlt || 0, g]); while (N.son.length > 10) N.son.shift(); }
try { localStorage.setItem('kh-kariyer', JSON.stringify(api.save())); } catch (x) { }
}
const HED = {
batarya: k => ['Yeni batarya', SIS[k].ad, 'Ordu bir batarya daha gönderiyor, hemen göreve girer.'], onarim: () => ['İstihkâm taburu', '%15', 'Korunan yer onarılır, bekleyen arızalar giderilir.'], ucus: () => ['Uçuş hakkı', '+1', 'Hava Kuvvetleri bir uçuş daha yapabilir.'],
ekip: () => ['Dinlenmiş ekip', '', 'Bütün ekiplerin yorgunluğu geçer, tecrübesi biraz artar.'], para: () => ['Ek ödenek', '25.000 kr', 'Bütçene hemen eklenir.'], muhimmat: () => ['Mühimmat', 'Tam yük', 'Her bataryaya bir takım daha yedek füze gelir.'] };
const nobBat = () => { const k = { balistik: 'siper', doygun: 'siper', hava: 'hq16', gemi: 'hisaro', seyir: 'hisaro', iha: 'pantsir', arh: 'hisara' }[nobTur(S.n + 1)] || 'hisaro'; return S.sart.includes('kisael') && ['uzun', 'ust'].includes(SIS[k].sinif) ? 'hisaro' : k; };
function hediyeler() {
const r = nobR(S.n, 3), L = ['para', 'ekip', 'muhimmat', 'batarya', 'ucus', 'onarim'].filter(k => k !== 'batarya' || SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok').length < 9).filter(k => k !== 'onarim' || S.can < .93).filter(k => k !== 'ucus' || typeof HAREKAT !== 'undefined'), al = [];
if (S.can < .7 && L.includes('onarim')) al.push(...L.splice(L.indexOf('onarim'), 1)); while (al.length < 3 && L.length) al.push(...L.splice(r() * L.length | 0, 1));
return al.map(id => { const q = HED[id](nobBat()); return { id, ad: q[0], ne: q[1], txt: q[2], bat: id === 'batarya' ? nobBat() : '' }; });
}
const nobet = {
/** open after the fifth night of the campaign */ get acik() { return !!KR.yildiz[GOREV[4][0]]; }, get kilit() { return this.acik ? '' : `Seferde "${GOREV[4][1]}" gecesini kazanınca açılır`; }, yerler: () => NYER().map(k => ({ id: k, ad: YER[k].kisa || YER[k].ad })),
basla(o = {}) {
const g = o.gunluk ? nobet.gunluk() : null, m = g ? g.merkez : NYER().includes(o.merkez) ? o.merkez : 'aydinkale';
const c = { mod: 'nobet', merkez: m, tur: 'karma', seviye: 2, tod: g ? g.tod : TOD_AD[o.tod] ? o.tod : 'gece', wx: g ? g.wx : WX_AD[o.wx] ? o.wx : 'acik', bat: BATI.map(b => b.slice()), rampa: ['tayfun'], dalga: 1, hazirlik: 1, para: 60000, tohum: g ? g.tohum : o.tohum || 1 + Math.floor(Math.random() * 1e6) }; if (g) c.gunluk = g.gun; return sartla(c, g ? g.sart : o.sart || []);
},
gunluk() {
const t = bugun(), n = +t.replace(/-/g, ''), r = rng(n * 7 + 3), al = L => L[r() * L.length | 0]; r(); const Y = NYER(), merkez = al(Y), tod = al(['safak', 'gunduz', 'aksam', 'gece']), wx = al(['acik', 'parcali', 'kapali', 'yagmur', 'sis']), sart = [al(['tekkol', 'yorgun', 'kalabalik', 'sessiz'])], y = YER[merkez], q = KR.nobet.gun, s = q && q.t === t ? q : null;
return { gun: t, tarih: tarih(t), merkez, yer: y.kisa || y.ad, tod, saat: TOD_AD[tod], wx, hava: WX_AD[wx], sart, sartAd: sart.map(k => SART[k][0]), tohum: n % 1e6 + 11, denendi: !!s, sonuc: s ? { dalga: s.d, puan: s.p, vur: s.v || 0, isaret: s.s || '' } : null, son7: KR.nobet.gunler.map(a => ({ gun: a[0], dalga: a[1], puan: a[2] })),
metin: s ? `Kalkan Hattı, günün baskını ${tarih(t)}\n${y.ad}, ${['kolay', 'orta', 'gerçekçi'][s.z || 0]}\n${s.d} dalga, ${s.v || 0} hedef, ${nfmt(s.p)} puan\n${s.s || ''}` : '' };
},
rekor(m, z) { const a = KR.nobet.r[(YER[m] ? m : 'aydinkale') + '|' + (ZS.includes(z) ? z : zor())]; return a ? { dalga: a[0], vur: a[1], gun: a[2], tarih: tarih(a[2]) } : null; }, get son() { return KR.nobet.son.map(a => ({ dalga: a[0], yer: YER[a[1]].kisa || YER[a[1]].ad, zorluk: ZS[a[2]], gun: a[3] })); }, get enIyi() { return Object.entries(KR.nobet.r).map(([k, a]) => ({ yer: YER[k.split('|')[0]].kisa || YER[k.split('|')[0]].ad, zorluk: k.split('|')[1], dalga: a[0], vur: a[1], gun: a[2] })).sort((a, b) => b.dalga - a.dalga); },
/** the gifts on the table [{id, ad, ne, txt}] or null */ get hediyeler() { return S.nobet && !end ? S.hediye : null; },
hediye(i) {
if (!canli() || !S.nobet || !S.hediye) return 'Şu an seçilecek hediye yok'; const h = S.hediye[i]; if (!h) return 'Böyle bir hediye yok'; const B = SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok');
if (h.id === 'batarya') { const q = yerlestir(h.bat, SIS[h.bat], 0); if (q !== true) return q; } else if (h.id === 'onarim') { TAARRUZ.kir[S.m.id] = Math.min(1, TAARRUZ.can(S.m.id) + .15); for (const b of B) if (b.ariza) b.ariza.kalan = Math.min(b.ariza.kalan, 1); } else if (h.id === 'ucus') HAREKAT.hakEkle(1); else if (h.id === 'para') S.para += 25000; else if (h.id === 'ekip') for (const b of B) { b.ekip.yorgun = 0; b.ekip.tec = Math.min(1, b.ekip.tec + .12); } else if (h.id === 'muhimmat') for (const b of B) if (b.S.fuze.length) b.yedek += b.S.yedek || 4;
S.hediye = null; yaz(`Hediye: ${h.ad}${h.ne ? ', ' + h.ne : ''}`); BUS.emit('nobet', { k: 'alindi', h }); return h;
},
birak() { if (!canli() || !S.nobet) return 'Nöbet sürmüyor'; if (S.faz !== 'ara') return 'Nöbet dalga arasında devredilir'; bitir(true, 'Nöbet devredildi', `${S.tuttu} dalga tuttun. Yeni ekip yerini aldı.`); return true; }
};
function tehditler(c) {
const N = c.dalga || 3, top = {}, tam = {}, can = k => c.sefer && KR.kir[k] !== undefined ? KR.kir[k] : 1;
for (let n = 1; n <= N; n++) { const a = [turu(c, n, N), seviye(c, n, N, can), n], Y = DUSMAN.tahmin(...a, can, n === N), T = DUSMAN.tahmin(turu(c, n, N), seviye(c, n, N, () => 1), n, () => 1, n === N); for (const k in Y) { top[k] = (top[k] || 0) + Y[k]; tam[k] = (tam[k] || 0) + T[k]; } }
return TEH.map(q => { const a = top[q[0]] || 0, b = tam[q[0]] || 0, o = { ad: q[1], sinif: q[2], adet: Math.max(a ? 1 : 0, Math.round(a / N)), hepsi: a }; if (b > a) { o.hepsiOnce = b; if (Math.round(b / N) > o.adet) o.once = Math.round(b / N); } return o; }).filter(q => q.adet > 0 || q.once).slice(0, 5);
}
function gelecek() {
const sv = canli(), c = sv ? S.cfg : (sefer.liste.find(q => q.durum === 'acik') || sefer.liste[0]).cfg, L = [], can = sv ? TAARRUZ.can : k => KR.kir[k] === undefined ? 1 : KR.kir[k];
if (sv && S.nobet) { for (let n = S.n + 1; n < S.n + 3; n++) L.push({ tur: nobTur(n), seviye: Math.min(10, nobSev(n)), n, son: 0 }); return L; }
const N = c.dalga || 3; for (let n = sv ? S.n + 1 : 1; n <= N; n++) L.push({ tur: turu(c, n, N), seviye: Math.min(10, seviye(c, n, N, can) + (sv ? KOM('seviye', 0) - KOM('takviye', 0) : 0)), n, son: n === N ? 1 : 0 }); return L;
}
const rakip = () => { try { return typeof KOMUT !== 'undefined' && KOMUT.rakip && KOMUT.rakip() || null; } catch (x) { return null; } };
function bicimler(c, N) {
const i = GOREV.findIndex(g => g[0] === c.sefer), L = []; if (c.bicim === 0 || c.sefer && i < 3) return Array(N).fill('daginik'); if (Array.isArray(c.bicim)) return Array.from({ length: N }, (a, k) => DUSMAN.BICIM[c.bicim[k % c.bicim.length]] ? c.bicim[k % c.bicim.length] : 'daginik');
const K = c.sefer && typeof KOMUT !== 'undefined' ? KOMUT.K : null, q = K && rakip(), r = rng((K ? K.tohum * 7 + K.gun * 131 + i * 977 : (c.tohum || 7) * 13 + 5) >>> 0); for (let n = 0; n < N; n++) L.push(DUSMAN.bicimSec(r, L[n - 1], q && !q.sus ? q.huy : '')); return L;
}
const bilgi = c => { if (S_sart(c).includes('ruzgar')) return 0; if (c.sefer && typeof KOMUT !== 'undefined') { const K = KOMUT.K; return K.istih > 60 || K.kart.bilgi || K.kesif === K.gun ? 2 : K.istih >= 35 ? 1 : 0; } return c.mod === 'nobet' ? 1 : { kolay: 2, orta: 1, gercek: 0 }[zor()]; };
function adlar(c, id, n) { const b = bilgi(c); if (!b) return []; const L = [id]; if (b < 2) { const Q = Object.keys(DUSMAN.BICIM).filter(k => k !== id), r = rng((c.tohum && !c.sefer ? c.tohum : 77) * 3 + n * 41 + id.length * 7); L.push(Q[r() * Q.length | 0]); if (r() < .5) L.reverse(); } return L.map(k => DUSMAN.bicimAd(k).ad); }
function bicimKur(n) { const L = S.bicimL, id0 = S.nobet ? nobBicim(n) : L && L[n - 1] || 'daginik', id = DUSMAN.susan('komuta', TAARRUZ.can).length ? 'daginik' : id0, A = S.cfg.sefer && GOREV.findIndex(g => g[0] === S.cfg.sefer) < 3 || S.cfg.bicim === 0 ? [] : adlar(S.cfg, id, n); S.bicim = Object.assign(DUSMAN.bicimAd(id), { n, bilinen: A, acik: A.length === 1 ? 1 : 0, sustu: id !== id0 ? 1 : 0 }); }
BUS.on('bicim', d => { if (canli() && S.bicim && d.k === 'belli') { S.bicim.acik = 1; S.bicim.bilinen = [S.bicim.ad]; } });
const uyariTxt = () => { const t = DUSMAN.AD[S.nobet ? nobTur(S.n + 1) : turu(S.cfg, S.n + 1, S.N)] || 'karışık baskın', A = S.bicim ? S.bicim.bilinen : [], b = A.map(a => a.toLocaleLowerCase('tr')); return 'İstihbarat: ' + t + (S.bicim && S.bicim.id === 'daginik' && A.length < 2 ? '' : b.length ? `, ${b.join(' ya da ')} bekleniyor` : ''); };
const bekle0 = v => v + KOM('bek', 0) + (DUSMAN.susan('radar', TAARRUZ.can).length ? 5 : 0) - (S.sart.includes('ruzgar') ? 4 : 0);
function brif(o) {
const g = typeof o === 'string' ? GOREV.find(q => q[0] === o) : o && (o.sefer || o.gece) ? GOREV.find(q => q[0] === (o.sefer || o.gece)) : null, c = g && !(o && o.gece) ? cfgOf(g) : o || S.cfg || {}, y = YER[c.merkez] || YER.aydinkale, N = c.dalga || 3, B = c.mod === 'nobet' ? [] : bicimler(c, N), ilk3 = !B.some(b => b !== 'daginik'), can = k => c.sefer && KR.kir[k] !== undefined ? KR.kir[k] : 1, sus = DUSMAN.susan('komuta', can).length, V = c.sefer ? Object.keys(KR.kir).filter(k => KR.kir[k] < DUSMAN.SUS).map(k => DUSMAN.etki(k).txt).filter(Boolean).concat(gergin(c) >= .25 ? ['Gerilim yüksek: dalgalar bir parça daha büyük gelecek. Görüşmeler ve sakin günler bunu düşürür.'] : []) : [], R = c.sefer ? rakip() : null;
if (c.mod === 'nobet') return { baslik: c.gunluk ? 'Günün baskını' : 'Bitmeyen gece', yer: y.ad, saat: TOD_AD[c.tod] || '12:00', hava: WX_AD[c.wx] || 'Açık', durum: `${y.ad} bu gece aralıksız baskın altında. Her dalga bir öncekinden büyük.`, gorev: 'Tutabildiğin kadar dalga tut. Her üçüncü dalgadan sonra bir hediye seçersin. İlk dalgada yaklaşık:', tehdit: tehditler(Object.assign({}, c, { dalga: 1 })), ipucu: 'Korunan yer dalga aralarında çok az onarılır. Füzeni ve bütçeni ilk dalgalarda bitirme.', bicim: [], bicimler: [], vurulan: [], rakip: null, sart: S_sart(c) };
return { baslik: g ? g[1] : 'Hızlı savunma', yer: y.ad, saat: TOD_AD[c.tod] || '12:00', hava: WX_AD[c.wx] || 'Açık', durum: g ? g[10] : (y.txt || y.ad + ' hedefte.'), gorev: `${y.ad} ayakta kalsın. ${c.dalga || 3} dalga, her birinde yaklaşık:`, tehdit: tehditler(c), ipucu: IPUCU[c.tur] || IPUCU.karma,
/* what is known of the shapes: of the first raid, and of every raid */ bicim: ilk3 || sus ? [] : adlar(c, B[0], 1), bicimler: ilk3 || sus ? [] : B.map((b, i) => adlar(c, b, i + 1)), /* what the strikes have brought, one sentence each */ vurulan: V, rakip: R && R.bilinir ? { ad: R.ad, huyAd: R.huyAd, txt: R.txt } : null, sart: S_sart(c) };
}
const kariyer = { get rutbe() { return rutbeNo(); }, get ad() { return RUTBE[rutbeNo()][0]; }, get puan() { return KR.puan; }, get sonraki() { const q = RUTBE[rutbeNo() + 1]; return q ? { ad: q[0], puan: q[1], kalan: q[1] - KR.puan, oran: clamp((KR.puan - RUTBE[rutbeNo()][1]) / (q[1] - RUTBE[rutbeNo()][1]), 0, 1) } : null; }, get ist() { return Object.assign({}, KR.ist); }, get madalya() { return MADALYA.map(m => ({ id: m[0], ad: m[1], txt: m[2], var: !!KR.madalya[m[0]] })); } };
const ONARIM = .12;
function seferSon(k, y) {
const c = S.cfg;
if (c && c.sefer) {
const i = GOREV.findIndex(g => g[0] === c.sefer), od = odenek(i); end.odenek = od;
if (k) { KR.yildiz[c.sefer] = Math.max(KR.yildiz[c.sefer] || 0, y); KR.para = Math.min(KASA, S.para + od + y * 3000); }
else KR.para = Math.min(KASA, Math.max(Math.round(KR.para / 200) * 100, S.para) + od);
for (const q in TAARRUZ.kir) if (YER[q].u !== 'vatan') { const v = Math.min(1, TAARRUZ.kir[q] + ONARIM); if (v < 1) KR.kir[q] = +v.toFixed(2); else delete KR.kir[q]; }
}
try { localStorage.setItem('kh-kariyer', JSON.stringify(api.save())); } catch (e) { }
}
const HAFIF = { cevap: { orta: -.4 }, muttefik: { orta: -.1, gercek: .1 }, uzun: { kolay: 1, orta: -.35, gercek: -.5 }, son: { kolay: 1.1, orta: -.1, gercek: -.3 }, /* below zero: nights that were a walk for who knows the game */ deniz: { orta: -.6, gercek: -.7 }, kor: { orta: -1, gercek: -1.1 }, avci: { orta: -1.1, gercek: -1.2 }, kuzey: { orta: -.8, gercek: -.6 }, dogu: { orta: -.6, gercek: -.2 }, karistir: { orta: -1.6, gercek: -1.4 }, suru: { orta: -1.4, gercek: -1.3 } };
const DUZEN = [[1500, 300], [2600, -1800], [-900, 700], [-2600, 1500], [900, 900], [3400, 1900], [-3000, -2200], [600, -3000], [-400, 3000]];
function faz(k, d = {}) { S.faz = k; BUS.emit('faz', Object.assign({ k }, d)); }
const sev0 = c => { const s = c.seviye || 1; return c.sefer || c.gece || zor() !== 'kolay' ? s : 1 + (s - 1) * .7; };
const gergin = c => { const i = c.sefer ? GOREV.findIndex(g => g[0] === c.sefer) : -1; return i < 3 || typeof KOMUT === 'undefined' ? 0 : Math.min(25, max0(KOMUT.K.gerilim - 55)) /* no spiral: above 80 it does not get worse */ * { kolay: 0, orta: .03, gercek: .04 }[zor()]; };
const seviye = (c, n, N, can) => sev0(c) + gergin(c) - ((HAFIF[c.sefer || c.gece] || {})[zor()] || 0) + (n - 1) * { kolay: .36, orta: .65, gercek: .6 }[zor()] + (S_sart(c).includes('kalabalik') ? 1 : 0) - /* no reserves from a broken bunker */ (N && n === N && can && DUSMAN.susan('siginak', can).length ? .4 : 0), turu = (c, n, N) => { const t = c.tur || 'karma'; return n > 1 && t === 'karma' && n === N ? 'doygun' : t; };
function ozet(k) {
const L = [S.gecen ? `${S.vur} hedef düştü, ${S.gecen} tanesi geçti.` : S.vur ? `${S.vur} hedef düştü, hiçbiri geçmedi.` : 'Bu gece hiçbir hedef düşürülemedi.'], q = S.enYakin; if (q) L.push(`En yakın an: ${q.yer} üzerine gelen hedef (${q.ad}) çarpmasına ${q.kal} saniye kala düşürüldü.${q.B ? ` Vuran: ${q.B}.` : ''}`); else if (S.sizan[0]) L.push(`${S.sizan[0].ad} geçti, ${S.sizan[0].yer === 'boş arazi' ? 'boş araziye düştü' : S.sizan[0].yer + ' vuruldu'}. ${S.sizan[0].neden}`);
const V = S.cfg.sefer || !S.kir0 ? Object.keys(TAARRUZ.kir).filter(i => YER[i].u !== 'vatan' && TAARRUZ.kir[i] < DUSMAN.SUS && !(S.kir0 && S.kir0[i] < DUSMAN.SUS)) : [], I = { fuze: 'balistik füze', us: 'savaş uçağı', depo: 'seyir füzesi', liman: 'gemisavar füze' };
if (V.length) { const y = YER[V[0]], n = V.length - 1; L.push(`${y.kisa || y.ad}${n ? ` ve ${n} yer daha` : ''} sustu${S.cfg.sefer && I[y.k] ? `, sıradaki gece daha az ${I[y.k]} gelir` : ''}.`); } return L.slice(0, 3);
}
const teselli = () => S.cfg.sefer && KOM('takviye', 0) > 0 ? ' Başkent mühimmat gönderiyor, sıradaki baskın daha hafif olacak.' + (zor() !== 'kolay' ? (KOMUT.K.ust >= 2 ? ' Uzun menzilli bataryalar da artık son saniyelerde emir beklemeden ateş açacak.' : '') + ' İstersen ayarlardan zorluğu düşür.' : '') : '';
function bitir(k, baslik, txt) { if (end) return; if (!k) txt += teselli(); const kal = S.can, y = !k ? 0 : kal > .85 ? 3 : kal > .55 ? 2 : 1; S.faz = 'bitti'; end = { kazandi: k, baslik, txt, puan: max0(S.puan), yildiz: y, satir: [[S.m.kisa || S.m.ad, '%' + Math.round(kal * 100) + ' sağlam'], ['Dalga', S.nobet ? String(S.tuttu) : `${S.n} / ${S.N}`], ['Kalan bütçe', nfmt(S.para) + ' kr'], ['Yıkılan düşman hedefi', String(TAARRUZ.rapor.filter(r => r.hasar > .95).length)]] }; end.satir.push(['Sığınağa inenler', '%' + Math.round(S.sigMax * 100)]); if (S.kayip) end.satir.push(['Kaybedilen araç', String(S.kayip)]); if (S.sart.length) { end.sart = S.sart.map(q => SART[q][0]); end.satir.push(['Zor şart', end.sart.join(', ')]); } end.ozet = ozet(k); if (S.nobet) { const a = S.rekor0; S.isaret.push(k ? '' : '✕'); end.nobet = { dalga: S.tuttu, vur: S.vur, rekor: S.tuttu > 0 && (!a || S.tuttu > a), eski: a || 0, gunluk: S.cfg.gunluk || '', sayildi: S.sayilir ? 1 : 0 }; } kariyerSon(k, S.puan + y * 500 + (k ? (S.nobet ? S.tuttu : S.N) * 300 : 0)); if (S.nobet) nobYaz(1); seferSon(k, y); if (typeof KOMUT !== 'undefined') { KOMUT.gunBitti(end); try { localStorage.setItem('kh-kariyer', JSON.stringify(api.save())); } catch (e) { } } BUS.emit('end0', end); }
const max0 = v => Math.max(0, Math.round(v));
BUS.on('puan', d => { if (W.on) S.puan = (S.puan || 0) + d.n; }); BUS.on('onle', d => { if (W.on && d.e && d.e.tr === 1) S.para += zor() === 'gercek' ? 150 : 400; }); BUS.on('sivil', () => { S.sivil = (S.sivil || 0) + 1; if (S.sivil >= 2) bitir(false, 'Görevden alındın', 'Füzeler sivil yerleşime düştü. Komuta elinden alındı.'); else BUS.emit('radio', { who: 'k', ad: 'Karargâh', txt: 'Sivil yerleşim vuruldu! Bir daha olursa görev biter.', pr: 3 }); });
function ikmalKol() {
if (S.sart.includes('tekkol')) return;
let n = 0; const o = { kolay: 1, orta: .8, gercek: .5 }[zor()] || 1;
for (const b of SAVUN.bat) if (b.tr === 0 && b.durum !== 'yok' && b.S.fuze.length) { const t = Math.ceil((b.S.yedek || 0) * o); if (b.yedek < t) { n += t - b.yedek; b.yedek = t; } }
if (n) { yaz(`İkmal kolu geldi: ${n} füze`); BUS.emit('ikmal', { n }); }
}
function yerlestir(k, s, odunc) {
const B = SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok'); if (s && B.length >= 9) return 'Dokuz bataryadan fazlasını tek ağ taşımaz';
for (let i = 0; i < 40; i++) {
const a = i * 2.4, d = (S.m.r || 800) * .6 + 1200 + i * 110, x = S.m.x + Math.sin(a) * d, z = S.m.z - Math.cos(a) * d;
if (GEO.h(x, z) < 2 || GEO.water(x, z) || SAVUN.kuru(x, z)[0] > 8 || B.some(b => Math.hypot(b.x - x, b.z - z) < 500) || TAARRUZ.rampa.some(r => r.tr === 0 && Math.hypot(r.e.x - x, r.e.z - z) < 400)) continue;
if (s) { const b = SAVUN.kur(k, x, z, 320, { tr: 0, hazir: S.faz === 'hazirlik' ? 1 : 0, tec: rutbeNo() / 9, misafir: odunc ? 1 : 0 }); if (odunc && b && b.S) { b.odunc = 1; b.ad = 'Takviye ' + b.ad; } } else TAARRUZ.kur(k, x, z, 0, { tr: 0, n: 1 });
return true;
}
return 'Yakında boş yer yok';
}
function ilkDakika(dt) {
if (S.ilkT >= 0 && S.n < 2 && S.faz === 'savunma') { const t = S.t - S.ilkT, a = S.ilkA | 0; if (!a && t > 1.4) { S.ilkA = 1; BUS.emit('radio', { who: 'r', ad: 'Radar', txt: 'Bütün radarlar açık, ufku tarıyoruz.', pr: 1 }); BUS.emit('bekleyis', { k: 'radar' }); } else if (a === 1 && t > 3.6) { S.ilkA = 2; BUS.emit('bekleyis', { k: 'ekip' }); } }
if (!DUSMAN.aktif || S.temas || (S.temasT -= dt) > 0) return; S.temasT = .4; const z = RADAR.iz(0).find(q => q.atis && !q.e.donen && SAVUN.oner(q.id).some(o => o.ok)); if (!z) return; S.temas = 1; BUS.emit('temas', { id: z.id, n: S.n }); if (S.n < 2) BUS.emit('radio', { who: 'r', ad: 'Radar', txt: `${S.vur ? 'Yeni iz' : 'İlk iz'} ${DUSMAN.yonAd(Math.atan2(z.x - S.m.x, -(z.z - S.m.z)))}, ${Math.max(1, Math.round(Math.hypot(z.x - S.m.x, z.z - S.m.z) / 1000))} kilometrede. Menzildeyiz.`, pr: 2 });
}
const api = {
nobet, gelecek, ciddi, /** hard conditions: list for a battle (kilit '' = can be chosen), sartla(cfg, ids) makes the battle out of it, signs won so far */ sartlar: c => Object.keys(SART).map(id => ({ id, ad: SART[id][0], txt: SART[id][1], arti: SART[id][2], kilit: sartKilit(id, c), var: c && (KR.sart[c.sefer || c.gece] || []).includes(id) ? 1 : 0 })), sartla, get sartIsaret() { return { say: sartSay(), gece: KR.sart }; },
/** 1 while there is something a battery may shoot at: the key that runs time forward stops here (BUS 'temas') */ get temas() { return S.temas ? 1 : 0; },
odenek, KASA, get kir() { return KR.kir; }, /** damage done between the nights */ kirYaz(k, v) { if (!YER[k] || YER[k].u === 'vatan') return; if (v < 1) KR.kir[k] = +clamp(v, 0, 1).toFixed(2); else delete KR.kir[k]; },
sefer, kariyer, brif, gunluk, get end() { return end; }, KAR: {}, hedefler: [], hint: '', S,
start(cfg = {}) {
if (cfg.sart) { const c = sartla(cfg); if (!c.sart) delete cfg.sart; Object.assign(cfg, c); if (cfg.gece) delete cfg.sefer; } sustur(); zorIzle(cfg); S.cfg = cfg; S.zorAlt = undefined; zorIzle(cfg);
end = null; W.clear(); RADAR.clear(); SAVUN.clear(); TAARRUZ.clear(); DUSMAN.clear(); if (typeof HAREKAT !== 'undefined') HAREKAT.clear(); W.rnd = rng(cfg.tohum || 7); W.on = true; const id = YER[cfg.merkez] ? cfg.merkez : 'aydinkale', y = YER[id]; if (!y.id) y.id = id; Object.assign(S, { t: 0, m: y, cfg, ad: y.ad, puan: 0, n: 0, N: cfg.dalga || 3, can: 1, para: cfg.para === undefined ? (cfg.sefer ? KR.para : { kolay: 90000, orta: 60000, gercek: 34000 }[zor()] || 90000) : cfg.para, tur: cfg.tur || 'karma', sivil: 0, bek: 0, kopru: false, hal: 'beyaz', halT: 0, siginak: 0, sigMax: 0, vur: 0, atis: 0, gecen: 0, kayip: 0, elleV: 0, devSon: 0, onar: 0, bas: 0, oy: 0, kolN: 0, yarali: 0, karart: false, sirElle: false, tut: 0, sizan: [], enYakin: null, carpT: undefined, bicim: null, bicimL: null, temas: 0, temasT: 0, ilkT: -1, sart: S_sart(cfg), nobet: cfg.mod === 'nobet' ? 1 : 0, tuttu: 0, isaret: [], hediye: null, sayilir: 0, rekor0: 0, kir0: null }); S.sartArti = S.sart.reduce((a, k) => a + SART[k][2], 0); if (S.nobet) { S.N = 0; const a = KR.nobet.r[nobAd()], q = KR.nobet.gun; S.rekor0 = a ? a[0] : 0; S.sayilir = cfg.gunluk && !(q && q.t === cfg.gunluk) ? 1 : 0; } gunluk.length = 0; DEV = []; sozT = 0; yaz(`${y.ad} savunması başladı`);
const L = cfg.bat && cfg.bat.length ? cfg.bat : BATI; L.forEach((b, i) => { const q = DUZEN[i % 9], r = (y.r || 800) * .55, dx = b[1] === undefined ? q[0] + Math.sign(q[0]) * r : b[1], dz = b[2] === undefined ? q[1] + Math.sign(q[1]) * r : b[2]; SAVUN.kur(b[0], y.x + dx, y.z + dz, b[3] === undefined ? 320 : b[3], { tr: 0, hazir: 1, tec: rutbeNo() / 7 }); }); if (cfg.sefer) { Object.assign(TAARRUZ.kir, KR.kir); S.kir0 = Object.assign({}, KR.kir); } if (!S.nobet) S.bicimL = bicimler(cfg, S.N); DUSMAN.hazirla(); if (typeof KOMUT !== 'undefined') KOMUT.savasBasla(cfg); if (S.sart.includes('yorgun')) for (const b of SAVUN.bat) if (!b.tr) b.ekip.yorgun = .6; bicimKur(1); if (typeof KOMUTAN !== 'undefined') KOMUTAN.basla(); RADAR.isit(); if (cfg.hazirlik) S.faz = 'hazirlik'; else { S.faz = 'savunma'; S.bek = bekle0(7); S.ilkT = 0; S.ilkA = 0; }
},
paraEkle(n) { if (W.on && !end && S.m) S.para = Math.max(0, S.para + n); else KR.para = clamp(KR.para + n, 0, KASA); },
hazir() { if (S.faz !== 'hazirlik') return; bicimKur(1); faz('savunma'); S.bek = bekle0(7); S.ilkT = S.t; S.ilkA = 0; if (S.nobet && S.sayilir) nobYaz(0); BUS.emit('dalga', { n: 1, k: 'uyari', txt: uyariTxt(), bicim: S.bicim }); },
devam() { if (S.faz !== 'ara') return; bicimKur(S.n + 1); faz('savunma'); S.bek = bekle0(6); BUS.emit('dalga', { n: S.n + 1, k: 'uyari', txt: uyariTxt(), bicim: S.bicim }); },
al(k) {
if (S.sart.includes('kisael') && SIS[k] && ['uzun', 'ust'].includes(SIS[k].sinif)) return 'Kısa menzil şartında uzun menzilli batarya alınmaz'; const s = SIS[k], F = TAR[k], f = s ? s.fiyat : F ? F.fiyat * 4 : 1e9; if (f > S.para) return 'Bütçen yetmiyor';
const r = yerlestir(k, s, 0); if (r === true) S.para -= f; return r;
},
takviye: k => { if (S.sart.includes('kisael') && ['uzun', 'ust'].includes(SIS[k].sinif)) k = 'hisaro'; return yerlestir(k, SIS[k], 1); },
oneriAl() {
if (S.faz !== 'ara' && S.faz !== 'hazirlik') return 'Bunun için dalga arasını bekle'; if (S.sart.includes('sessiz')) return 'Kurmay bu gece susuyor, ikmali sen yap'; let doldu = 0; const p0 = S.para, alinan = [], B = () => SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok'), say = L => B().filter(b => L.includes(b.key)).length;
for (const b of B()) { let i = 0; while (i++ < 9 && SAVUN.doldur(b) === true) if (i === 1) doldu++; if (b.S.fuze.length && b.yedek < b.S.hucre * b.S.rampa) { const n = b.S.hucre * b.S.rampa, f = Math.round(n * ONL[b.S.fuze[0]].fiyat * .5); if (S.para - f > Math.max(4000, p0 * .4)) { /* spares never eat the purse */ S.para -= f; b.yedek += n; alinan.push(b.ad + ' için yedek füze'); } } }
const son = S.nobet ? nobTur(S.n + 1) : S.n + 1 >= S.N && S.tur === 'karma' ? 'doygun' : S.tur, UST = ['patriot', 'siper', 's400', 'hq9'], ORTA = ['hisaro', 'hq16'], YAKIN = ['korkut', 'pantsir', 'hisara', 'gokberk'], IST = { iha: [YAKIN, YAKIN, ORTA], seyir: [ORTA, YAKIN, ORTA], balistik: [UST, UST], hava: [UST, ORTA], arh: [ORTA, YAKIN], gemi: [ORTA, YAKIN, ORTA], karma: [ORTA, YAKIN, UST], doygun: [ORTA, YAKIN, UST, YAKIN] }[son] || [ORTA, YAKIN];
const sonra = S.nobet || S.n + 1 < S.N; let bat = 0;
for (const g of IST) { if (B().length >= 8 || bat && sonra && S.para < p0 * .3) break; const k = g.slice().sort((a, b) => say([a]) - say([b])).find(q => SIS[q].fiyat <= S.para * (g === UST ? 1 : .8)); if (k && api.al(k) === true) { alinan.push(SIS[k].ad); bat++; } }
if (!bat) for (const b of B()) { if (!b.S.fuze.length || !IST.some(g => g.includes(b.key))) continue; const n = b.S.hucre * b.S.rampa, f = Math.round(n * ONL[b.S.fuze[0]].fiyat * .5); if (b.yedek < n * 2 && S.para - f > Math.max(3000, p0 * .4)) { S.para -= f; b.yedek += n; const t = b.ad + ' için yedek füze'; if (!alinan.includes(t)) alinan.push(t); } }
return { doldu, alinan, kalan: S.para };
},
tick(dt) {
if (end || !S.m) return; zorIzle(S.cfg); S.t += dt; yasam(dt); if (typeof KOMUT !== 'undefined') KOMUT.tick(dt); if (typeof HAREKAT !== 'undefined') HAREKAT.tick(dt); if (typeof KOMUTAN !== 'undefined') { if (S.sart.includes('komutansiz') && KOMUTAN.gorevde) { KOMUTAN.ver(false); BUS.emit('note', { txt: 'Bu gece komutansız oynuyorsun', k: 'uyari' }); } KOMUTAN.tick(dt); } ilkDakika(dt); S.sigMax = Math.max(S.sigMax, S.siginak); S.can = TAARRUZ.can(S.m.id); if (S.can <= .02 && S.nobet) return bitir(false, 'Nöbet bitti', `${S.tuttu ? S.tuttu + ' dalga tuttun' : 'İlk dalga yetti'}, ${S.m.kisa || S.m.ad} bu gece daha fazlasını taşıyamadı.${S.tuttu > S.rekor0 ? ' Bu senin rekorun.' : ''}`); if (S.can <= .02) return bitir(false, 'Hat yarıldı', (S.m.kisa || S.m.ad) + ' artık çalışmıyor. En yakın hedefe önce ateş et, dalga arasında rampaları doldur ve ikmalden yeni batarya al.'); if (!SAVUN.bat.some(b => b.tr === 0 && b.durum !== 'yok')) return bitir(false, 'Batarya kalmadı', 'Bütün bataryalar vuruldu.');
if (S.faz === 'savunma' && !DUSMAN.aktif) { if (S.bek > 0) { if ((S.bek -= dt) <= 0) { S.n++; S.temas = 0; S.gecen0 = S.gecen; S.can0 = S.can; if (!S.bicim || S.bicim.n !== S.n) bicimKur(S.n); if (S.nobet) { const v = nobSev(S.n); DUSMAN.dalga({ seviye: Math.min(10, v), hedef: S.m, tur: nobTur(S.n), bicim: S.bicim.id, yakin: S.n < 2, ek: v >= 10 ? [0, 9, 18].filter(q => v - 9 - q >= 1).map((q, j) => ({ tur: ['karma', 'seyir', 'iha', 'balistik'][(S.n + j) % 4], seviye: Math.min(10, v - 9 - q) })) : null }); } else DUSMAN.dalga({ seviye: Math.min(10, seviye(S.cfg, S.n, S.N, TAARRUZ.can) + KOM('seviye', 0) - KOM('takviye', 0)), hedef: S.m, tur: turu(S.cfg, S.n, S.N), bicim: S.bicim.id, son: S.n === S.N, yakin: S.n < 2 }); S.bas = 1; } }
else if (S.bas && (!TAARRUZ.mesgul() && !(typeof HAREKAT !== 'undefined' && HAREKAT.mesgul()) || (S.oy = (S.oy || 0) + dt) > (bekKol() ? 330 : 150))) { S.bas = 0; S.oy = 0; S.temas = 0; if (S.nobet) { S.tuttu = S.n; S.isaret.push(S.gecen === S.gecen0 ? '▲' : S.can0 - S.can < .12 ? '△' : '▽'); S.para += 5000; ikmalKol(); if (S.n % 3 === 0) S.hediye = hediyeler(); nobYaz(0); faz('ara', { txt: S.hediye ? 'Üç hediyeden birini seç.' : 'Rampaları doldur, nefes al.' }); if (S.hediye) BUS.emit('nobet', { k: 'hediye', L: S.hediye }); sozT = -99; soz('ara', 'Karargâh', 1); return; } S.para += 2000 + 1500 * S.n; if (S.n < S.N) ikmalKol(); if (S.n >= S.N) bitir(true, 'Hat tutuldu', S.can > .995 && !S.gecen ? 'Gökyüzünden hiçbir şey geçemedi. Başkent seninle gurur duyuyor.' : S.can > .85 ? 'Ufak sıyrıklar dışında zarar yok. Ekiplerin yorgun ama memnun.' : 'Yara aldık ama hat ayakta.'); else { faz('ara', { txt: 'Rampaları doldur, istersen karşılık ver.' }); sozT = -99; soz('ara', 'Karargâh', 1); } } }
},
save: () => ({ v: 1, od: 1, yildiz: KR.yildiz, para: KR.para, kir: KR.kir, puan: KR.puan, ist: KR.ist, madalya: KR.madalya, sart: KR.sart, nobet: KR.nobet, kom: typeof KOMUT !== 'undefined' ? KOMUT.save() : undefined }), load(d) {
const say = (v, y, a, b) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : y, nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, kom = typeof KOMUT !== 'undefined';
d = nesne(d); if (kom) KOMUT.load(d.kom);
if (d.yildiz) { const q = nesne(d.yildiz); KR.yildiz = {}; for (const g of GOREV) { const v = Math.round(say(q[g[0]], 0, 0, 3)); if (v) KR.yildiz[g[0]] = v; } }
KR.para = say(d.para, KR.para, 0, KASA); if (d.yildiz && !d.od) KR.para = Math.min(KASA, KR.para + 40000); // a campaign from before the army had its allowance gets the first one now
const y = Object.values(KR.yildiz), eski = d.puan === undefined && d.yildiz;
KR.puan = eski ? y.reduce((a, b) => a + b * 700, 0) : say(d.puan, KR.puan, 0, 1e9);
const I = nesne(d.ist); for (const k in KR.ist) KR.ist[k] = say(I[k], KR.ist[k], 0, 1e9); if (!d.ist && d.yildiz) KR.ist.gorev = y.length;
const M = nesne(d.madalya); for (const m of MADALYA) if (M[m[0]]) KR.madalya[m[0]] = 1;
if (d.sart) { const q = nesne(d.sart); KR.sart = {}; for (const g of GOREV) { const L = Array.isArray(q[g[0]]) ? [...new Set(q[g[0]].filter(k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(SART, k)))] : []; if (L.length) KR.sart[g[0]] = L; } }
if (d.nobet) { // the endless night: numbers clamped, places and difficulties only from the tables, dates only as dates
const q = nesne(d.nobet), N = KR.nobet = { r: {}, son: [], gun: null, gunler: [] }, gn = v => typeof v === 'string' && /^20\d\d-[01]\d-[0-3]\d$/.test(v) ? v : '', yr = k => typeof k === 'string' && NYER().includes(k), sy = (v, u) => Math.round(say(v, 0, 0, u)), dz = v => Array.isArray(v) ? v : [];
for (const k of NYER()) for (const z of ZS) { const a = dz(nesne(q.r)[k + '|' + z]), v = sy(a[0], 999); if (v && gn(a[2])) N.r[k + '|' + z] = [v, sy(a[1], 99999), a[2]]; } N.son = dz(q.son).filter(a => Array.isArray(a) && yr(a[1]) && gn(a[3])).map(a => [sy(a[0], 999), a[1], sy(a[2], 2), a[3]]).slice(-10);
const g = nesne(q.gun); if (gn(g.t)) N.gun = { t: g.t, d: sy(g.d, 999), p: sy(g.p, 1e7), v: sy(g.v, 99999), z: sy(g.z, 2), s: typeof g.s === 'string' ? g.s.replace(/[^▲△▽✕]/g, '').slice(0, 99) : '' }; N.gunler = dz(q.gunler).filter(a => Array.isArray(a) && gn(a[0])).map(a => [a[0], sy(a[1], 999), sy(a[2], 1e7)]).slice(-7);
}
if (d.kir) { const q = nesne(d.kir); KR.kir = {}; for (const k in q) if (YER[k] && YER[k].u !== 'vatan') { const v = say(q[k], 1, 0, 1); if (v < 1) KR.kir[k] = v; } }
if (kom && !d.kom && y.length) KOMUT.eski(y.length, !!KR.yildiz.son);
}
}; return api;
})();