'use strict';
const DUSMAN = (() => {
const { sin, cos, min, max, hypot, round, atan2 } = Math; let cizelge = [], n = 0, aktif = false, T0 = 0; const JL = [], RL = [];
const BAL = { dranova: ['iskender', 'df15'], brenok: ['iskender'], ustrak: ['df15', 'df17'] }, SEY = { dranova: 'kalibr', brenok: 'kalibr', ustrak: 'cj10' }, AD = { iha: 'İHA sürüsü', seyir: 'alçaktan gelen seyir füzeleri', balistik: 'balistik füzeler', hava: 'savaş uçakları', karma: 'karışık baskın', arh: 'radar avcıları', gemi: 'denizden gelen gemisavar füzeler', doygun: 'her yönden yoğun baskın' };
const yerler = k => Object.keys(YER).filter(i => YER[i].k === k && YER[i].u !== 'vatan' && TAARRUZ.can(i) > .15), al = L => L[W.rnd() * L.length | 0], yer = (x, z) => max(0, GEO.h(x, z)), yak = (L, h) => L.slice().sort((a, b) => hypot(YER[a].x - h.x, YER[a].z - h.z) - hypot(YER[b].x - h.x, YER[b].z - h.z));
const pay = (t, can) => { const L = Object.keys(YER).filter(k => YER[k].k === t && YER[k].u !== 'vatan'); return L.reduce((a, k) => a + can(k), 0) / L.length; };
const gucHes = can => ({ get fuze() { return pay('fuze', can); }, get ucak() { return pay('us', can); }, get depo() { return pay('depo', can); }, get liman() { return .7 * can('kumburun') + .3 * can('soguksu'); } }), guc = gucHes(k => TAARRUZ.can(k));
let yan = null; const yonu = (m, y) => atan2(y.x - m.x, -(y.z - m.z)), sapma = (a, b) => Math.abs(atan2(sin(a - b), cos(a - b)));
function yanlar(m) { const L = [...yerler('fuze'), ...yerler('us')]; if (!L.length) return [-1.2, -.2]; const o = yonu(m, { x: -4e4, z: -4e4 }), D = L.map(k => { const a = yonu(m, YER[k]) - o; return atan2(sin(a), cos(a)); }).sort((a, b) => a - b); let a = D[0], b = D[D.length - 1]; if (b - a < .9) { const c = (a + b) / 2; a = c - .45; b = c + .45; } return [o + a, o + b]; }
const YON = ['kuzeyden', 'kuzeydoğudan', 'doğudan', 'güneydoğudan', 'güneyden', 'güneybatıdan', 'batıdan', 'kuzeybatıdan'], yonAd = a => YON[round((a / 6.2832 + 2) * 8) % 8];
function hedefSec(m) { const r = W.rnd(), B = SAVUN.bat.filter(b => b.tr === 0 && b.durum !== 'yok'); if (r < .2 && B.length) { const b = al(B), e = b.birim.find(q => q.alive) || b; return { x: e.x + (W.rnd() - .5) * 60, z: e.z + (W.rnd() - .5) * 60, ad: b.ad, onem: 3 }; } const R = max(250, (m.r || 600) * .45), a = W.rnd() * 6.28, d = Math.sqrt(W.rnd()) * R; return { x: m.x + cos(a) * d, z: m.z + sin(a) * d, ad: m.kisa || m.ad, yer: m.id, onem: m.onem || 2 }; }
function yolsuz(y) { if (GEO.road(y.x, y.z) >= 25) return y; let b = y, bd = -1; for (let i = 0; i < 24; i++) { const a = i * .785, d = 30 + (i >> 3) * 25, x = y.x + sin(a) * d, z = y.z + cos(a) * d; if (GEO.water(x, z) || Math.abs(GEO.h(x + 8, z) - GEO.h(x - 8, z)) > 4) continue; const r = min(40, GEO.road(x, z)) - d * .05; if (r > bd) { bd = r; b = Object.assign({}, y, { x, z }); } } return b; }
function rampaKur() { const S = Object.keys(YER).filter(k => YER[k].k === 'saklak'); for (let i = 0; i < 4 && S.length; i++) { const k = S.splice(W.rnd() * S.length | 0, 1)[0], y = yolsuz(YER[k]), key = al(BAL[y.u] || ['iskender']), r = TAARRUZ.kur(key, y.x, y.z, wrap360(atan2(100000 - y.x, -(80000 - y.z)) * R2D), { tr: 1, n: 1, yedek: 0 }); if (r) { r.e.u = y.u; RL.push(r); } } }
function balistik(m, bas = 0) { const h = hedefSec(m), R = RL.filter(r => r.e.alive && (yan === null || sapma(yonu(m, r.e), yan) < .6)), r = R.length && W.rnd() < .45 ? al(R) : null; if (r) { r.e.kur = 1; r.e.ates = 0; TAARRUZ.firlat(r.key, { x: r.e.x, y: r.e.y + 6, z: r.e.z }, h, { tr: 1, ad: h.ad, yer: h.yer, onem: h.onem, by: r.e }); if (W.rnd() < .6) TAARRUZ.bul(r.e, 'Seyyar rampa'); return; } let L = yerler('fuze'); if (!L.length) L = Object.keys(YER).filter(i => YER[i].k === 'saklak' && BAL[YER[i].u]); /* every field is silent: what is left comes out of the woods */ if (yan !== null) L = L.sort((a, b) => sapma(yonu(m, YER[a]), yan) - sapma(yonu(m, YER[b]), yan)).slice(0, 2); const k = al(L), y = YER[k]; TAARRUZ.firlat(al(BAL[y.u]), { x: y.x + (W.rnd() - .5) * 500, y: yer(y.x, y.z) + 6, z: y.z + (W.rnd() - .5) * 500 }, h, { tr: 1, bas, ad: h.ad, yer: h.yer, onem: h.onem }); }
function yonden(m) { if (yan !== null) { const L = yak([...yerler('us'), ...yerler('fuze')], m).sort((a, b) => sapma(yonu(m, YER[a]), yan) - sapma(yonu(m, YER[b]), yan)), y = L.length ? YER[L[0]] : { x: m.x + sin(yan) * 1e5, z: m.z - cos(yan) * 1e5, u: 'dranova' }; return { y, a: yan + (W.rnd() - .5) * .3, d: max(9e4, hypot(m.x - y.x, m.z - y.z)) }; } const L = yak([...yerler('us'), ...yerler('fuze')], m); const y = L.length ? YER[L[W.rnd() * min(4, L.length) | 0]] : { x: m.x - 1e5, z: m.z - 1e5, u: 'dranova' }; const d = hypot(m.x - y.x, m.z - y.z) || 1; return { y, a: atan2(y.x - m.x, -(y.z - m.z)) + (W.rnd() - .5) * .7, d }; }
function alcak(m, key, uzak, kay = 0) { const q = yonden(m), h = hedefSec(m), F = key || SEY[q.y.u] || 'kalibr', D = min(uzak, q.d * .9), x = m.x + sin(q.a) * D + kay, z = m.z - cos(q.a) * D + kay * .4, b = q.a + (W.rnd() - .5) * .9, yol = [[m.x + sin(b) * D * .5, m.z - cos(b) * D * .5]]; TAARRUZ.firlat(F, { x, y: yer(x, z) + (F === 'sahin' ? 170 : 60), z }, h, { tr: 1, yol, bas: .002, ad: h.ad, yer: h.yer, onem: h.onem }); }
function gemi(m) { const h = hedefSec(m), q = { x: -20000 + W.rnd() * 20000, z: 118000 + W.rnd() * 14000 }; if (yan !== null) q.z += yan0 ? 12000 : -12000; TAARRUZ.firlat(W.rnd() < .5 ? 'oniks' : 'yj12', { x: q.x, y: 14, z: q.z }, h, { tr: 1, bas: .002, ad: h.ad, yer: h.yer, onem: h.onem }); }
function ucak(m, o = {}) {
const q = yonden(m), L = (ULKE[q.y.u] || ULKE.brenok).jet || ['su35'], D = min(q.d * .95, o.yakin ? 82000 : 125000), a = q.a, b = a + (W.rnd() < .5 ? -1 : 1) * (.5 + W.rnd() * .5), H = o.karis ? 9500 : o.tur === 'arh' ? 8500 : 5000 + W.rnd() * 4500, R = o.karis ? 70000 : o.tur === 'arh' ? 48000 : 24000, k = o.kay || 0, P = (r, c, y) => { const x = m.x + sin(c) * r + k, z = m.z - cos(c) * r + k * .5; return [x, max(y, yer(x, z) + 900), z]; };
const G = EGRI.kur(o.bos ? [P(76000, a, H), P(66000, a, H), P(56000, a, H + 200), P(53000, a + .12, H + 500), P(60000, a + .22, H + 700), P(80000, a + .26, H + 900)] : o.karis ? [P(D, a, H), P(R, a, H), P(R * 1.05, a + .3, H), P(R * 1.1, a + .05, H), P(R, a - .3, H), P(R * 1.05, a, H), P(D, a + .2, H)] : [P(D, a, H), P(D * .65, a, H), P(R * 1.15, a, H), P(R, a + (b - a) * .3, H), P(R * 1.35, b, H + 700), P(D, b, H + 900)], 1); G.T = G.m / 400;
const e = mkJet(o.karis ? 'su35' : al(L), { tr: 1, x: G.P[0][0], y: G.P[0][1], z: G.P[0][2], egri: G, et: 0, yuk: o.tur === 'arh' ? 'sead' : 'yer', gorev: o, birak: 0, hp: 1 }); let s = 0; for (let i = 1; i < 3; i++) s = G.L[i]; e.bt = s / G.m * G.T; e.hk = 1.5; e.m = m; e.karis = o.karis ? 1 : 0; if (o.bos) e.birak = e.donen = 1; W.add(e); JL.push(e); return e;
}
function birak(e) { const o = e.gorev, m = e.m; if (o.karis) return; for (let i = 0; i < 2; i++) { let h = hedefSec(m), F = 'bomba'; if (o.tur === 'arh') { const R = SAVUN.bat.filter(b => b.tr === 0 && b.em && b.radarE && b.radarE.alive); if (!R.length) { BUS.emit('radio', { who: 'r', ad: 'Radar', txt: 'Radarlar sustu, avcılar eli boş dönüyor.', pr: 1 }); return; } const b = al(R); h = b.radarE; h.had = b.ad; F = 'kh31'; } else if (W.rnd() < .5) F = 'cj10'; TAARRUZ.firlat(F, { x: e.x + i * 8, y: e.y - 3, z: e.z }, h, { tr: 1, by: e, ad: h.had || h.ad, yer: h.yer, onem: h.onem || 3, bas: F === 'cj10' ? .002 : 0 }); } }
const say = (a, s, g = 1) => max(1, round(a * (1 + (s - 1) * .5) * (.35 + .65 * g)));
const cok = (a, s) => a + round(max(0, s - 3) * 1.4);
function tablo(tur, s, n, g) {
const Y = { iha: 0, seyir: 0, balistik: 0, ucak: 0, avci: 0, karis: 0, gemi: 0 };
if (tur === 'iha') { Y.iha = say(4 + max(0, s - 3) * .8, s); if (s > 2) Y.seyir = cok(1, s); }
else if (tur === 'seyir') { Y.seyir = say(3, s, g.depo); if (s > 1) Y.iha = say(2, s); }
else if (tur === 'balistik') { Y.balistik = say(2, s, g.fuze); if (s > 2) Y.seyir = 2; }
else if (tur === 'hava') { Y.ucak = say(2, s, g.ucak); if (s > 2) Y.avci = 2; if (s > 3) Y.seyir = cok(1, s); if (s > 1) Y.karis = 1; }
else if (tur === 'arh') { Y.avci = say(2, s, g.ucak); Y.iha = say(2, s); }
else if (tur === 'gemi') Y.gemi = say(2, s, g.liman);
else if (tur === 'doygun') { Y.iha = say(6, s); Y.seyir = say(3, s, g.depo); Y.balistik = say(2, s, g.fuze); Y[s > 1 ? 'avci' : 'ucak'] = say(2, s, g.ucak); if (s > 1) Y.karis = 1; }
else { Y.iha = say(3, s); Y.seyir = say(2, s, g.depo); if (s > 1 || n > 1) Y.balistik = say(1, s, g.fuze); if (s > 1) Y[s > 2 ? 'avci' : 'ucak'] = 2; if (s > 3) Y.karis = 1; }
return Y;
}
const SUS = .15, EKS = { fuze: ['balistik', 1], us: ['ucak', 1], depo: ['seyir', 1], liman: ['gemi', 2] }, ASIL = { balistik: ['balistik'], hava: ['ucak'], arh: ['avci'], gemi: ['gemi'], seyir: ['seyir'], iha: ['iha'] };
const susan = (t, can) => Object.keys(YER).filter(k => YER[k].k === t && YER[k].u !== 'vatan' && can(k) < SUS);
function sayi(tur, s, n, can, son, seyyar) {
const Y0 = tablo(tur, s, n, TAMG), Y = tablo(tur, s, n, gucHes(k => can(k) < SUS ? 1 : can(k))) /* the damaged ones by their share, the silent ones by their number */, P = tablo(tur, s, n, gucHes(can)), dip = k => son || (ASIL[tur] || []).includes(k) ? min(1, Y0[k]) : 0, dus = (k, v) => { const a = Y[k]; Y[k] = max(min(dip(k), a), a - v); return v - (a - Y[k]); };
for (const t in EKS) { let v = susan(t, can).length * EKS[t][1] + (t === 'fuze' ? seyyar || 0 : 0); if (!v) continue; v = dus(EKS[t][0], v); if (t === 'us') dus('avci', v); }
for (const k in Y) Y[k] = max(min(dip(k), Y[k]), min(Y[k], P[k]));
const top = q => Object.values(q).reduce((a, b) => a + b, 0), izin = max(1, round(top(Y0) * ({ orta: .22, gercek: .15 }[typeof UI !== 'undefined' && UI.opt && UI.opt.zorluk] || .4))) /* never more than this share: the strikes help, they do not win the night alone */; let g = 99; while (top(Y0) - top(Y) > izin && g--) { const k = Object.keys(Y).sort((a, b) => (Y0[b] - Y[b]) - (Y0[a] - Y[a]))[0]; Y[k]++; } return Y;
}
const TAMG = { fuze: 1, ucak: 1, depo: 1, liman: 1 };
const tahmin = (tur, s, n, can, son) => sayi(tur, clamp(s, 1, 10), n, can, son, seyyarOlu());
const seyyarOlu = () => typeof W !== 'undefined' && W.on ? RL.filter(r => !r.e.alive).length : 0;
const TURAD = { balistik: 'balistik füze', ucak: 'savaş uçağı', seyir: 'seyir füzesi', gemi: 'gemisavar füze' };
function etki(yer) {
const h = yer && typeof yer === 'object' ? yer : null, id = h ? h.yer || h.id : String(yer || ''), k = YER[id] ? id : id.replace(/^h_/, ''), y = YER[k], G = OPS.gelecek ? OPS.gelecek() : [], sv = W.on && !OPS.end && !!OPS.S.m, can = q => sv ? TAARRUZ.can(q) : OPS.kir[q] === undefined ? 1 : OPS.kir[q], ne = sv ? 'kalan dalgalarda' : 'bu gece';
const sey = !y && /^e_/.test(id) || y && y.k === 'saklak', yok = { simdi: 0, sonra: 0, txt: '', k: '', sustu: 0 }; if (!y && !sey || y && y.u === 'vatan') return yok;
const t = sey ? 'fuze' : y.k, ad = sey ? 'Rampa' : y.kisa || y.ad, sustu = !sey && can(k) < SUS ? 1 : 0;
if (EKS[t]) {
const K = EKS[t][0], say = (c, s) => G.reduce((a, d) => { const Y = sayi(d.tur, clamp(d.seviye, 1, 10), d.n, c, d.son, seyyarOlu() + s); return a + Y[K] + (K === 'ucak' ? Y.avci : 0); }, 0), var1 = say(q => q === k ? 1 : can(q), 0), yok1 = say(q => q === k ? 0 : can(q), sey ? 1 : 0), simdi = sustu ? var1 : say(can, 0), f = simdi - yok1, A = TURAD[K];
if (sustu) return { simdi, sonra: yok1, k: K, sustu, txt: f > 0 ? `${ad} sustu: ${ne} ${f} ${A} eksik.` : `${ad} sustu.` };
return { simdi, sonra: yok1, k: K, sustu, txt: f > 0 ? `Yıkılırsa ${ne} ${simdi} yerine ${yok1} ${A} gelir.` : simdi ? `Yıkılırsa ${ne} sayı değişmez, sonraki geceler rahatlar.` : `${ne[0].toLocaleUpperCase('tr') + ne.slice(1)} ${A} beklenmiyor.` };
}
if (t === 'radar') { const a = susan('radar', can).length, s = n => n ? 5 : 0; return { simdi: sustu ? 0 : s(a), sonra: 5, k: 'sure', sustu, txt: sustu ? `${ad} kör: her dalgadan önce 5 saniye fazlan var.` : a ? 'Bir radarları zaten kör, ikincisi yalnız uçaklarımızı rahatlatır.' : 'Yıkılırsa her dalgadan önce 5 saniye fazlan olur.' }; }
if (t === 'komuta') { const a = susan('komuta', can).length; return { simdi: a && !sustu ? 0 : 1, sonra: 0, k: 'bicim', sustu, txt: sustu ? `${ad} sustu: baskınlar düzensiz geliyor.` : a ? 'Bir karargâhları zaten sustu, bu gece başka etkisi olmaz.' : 'Yıkılırsa baskınlar düzensiz gelir: tek yumruk, iki kol, oyalama olmaz.' }; }
if (t === 'siginak') return { simdi: sustu ? 0 : 1, sonra: 0, k: 'yedek', sustu, txt: sustu ? `${ad} yıkıldı: son dalgaya yedek kuvvet gelmiyor.` : 'Yıkılırsa son dalgaya yedek kuvvet gelmez, dalga hafifler.' };
if (t === 'sam') return { simdi: sustu ? 0 : 1, sonra: 0, k: 'risk', sustu, txt: sustu ? `${ad} sustu: uçaklarımız rahat geçer.` : 'Yıkılırsa uçaklarımız bu yönden rahat geçer.' };
return yok;
}
const BICIM = {
daginik: ['Dağınık', 'Aralıklı gelirler, her birine bakacak vaktin olur.'],
yumruk: ['Tek yumruk', 'Hepsi bir arada gelir, sonra gökyüzü susar. Rampalar baştan dolu olsun.'],
oyalama: ['Oyalama', 'Önce küçük bir kol gelir, asıl baskın az sonra başka yönden. Füzeni ilk kola bitirme.'],
sizma: ['Sızma', 'Uzun süre birer ikişer gelirler. Ekipler yorulur, topu ve kısa menzilliyi çalıştır.'],
ikikol: ['İki kol', 'Aynı anda iki yandan gelirler. Bütün bataryaları bir yana çevirme.'],
bosalarm: ['Boş alarm', 'İlk izler geri döner, asıl baskın onların ardından gelir. Uzaktaki uçağa füze harcama.'] };
const HUY = { sabirli: { sizma: 3, oyalama: 1.6, yumruk: .4 }, avci: { ikikol: 2.6, yumruk: 1.4, sizma: .5 }, tuccar: { oyalama: 3, sizma: 1.5, yumruk: .5 }, gosterisci: { yumruk: 2.6, bosalarm: 2, sizma: .3 } }, AGIR = { daginik: 1.3, yumruk: 1, oyalama: 1, sizma: .9, ikikol: 1, bosalarm: .8 };
function bicimSec(r, once, huy) { const w = HUY[huy] || {}, L = Object.keys(BICIM).filter(k => k !== once).map(k => [k, AGIR[k] * (w[k] || 1)]); let t = r() * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((t -= q[1]) <= 0) return q[0]; return 'daginik'; }
const bicimAd = id => { const q = BICIM[id] || BICIM.daginik; return { id: BICIM[id] ? id : 'daginik', ad: q[0], txt: q[1] }; };
let yan0 = 0;
const konus = (t, txt, b) => ({ t, k: 'soz', f: () => { BUS.emit('radio', { who: 'r', ad: 'Radar', txt, pr: 2 }); BUS.emit('bicim', { k: 'belli', b }); } });
function bicimle(id, L, m) {
const [A, B] = yanlar(m), y0 = W.rnd() < .5 ? 0 : 1, Y = y0 ? [B, A] : [A, B], sar = (q, i, t) => { q.t = t; q.yan = Y[i]; q.y0 = i ? 1 - y0 : y0; }, son = max(1, ...L.map(q => q.t)), b = bicimAd(id); L.sort((a, c) => a.t - c.t); const uc = L.length;
if (id === 'yumruk') { for (const q of L) q.t = 1 + q.t * .5; L.push(konus(max(5, son * .22), 'Hepsi birden kalkmış, tek yumruk geliyorlar.', b)); }
else if (id === 'oyalama') { const n1 = max(1, round(uc / 3)), S = L.slice().sort((a, c) => (KUCUK[a.k] || 0) - (KUCUK[c.k] || 0)), O = S.slice(0, n1), R = L.filter(q => !O.includes(q)); O.forEach((q, i) => sar(q, 0, 1 + i * 1.6)); const t0 = min(...R.map(q => q.t), 1e9); for (const q of R) sar(q, 1, 40 + (q.t - t0) * .8); if (R.length) L.push(konus(37, `Öndekiler oyalamaymış, asıl kol ${yonAd(Y[1])} geliyor!`, b)); }
else if (id === 'sizma') { const T = clamp(son * 1.7, uc * 5, uc * 11 + 20); L.forEach((q, i) => sar(q, W.rnd() * 2 | 0, 1 + i / max(1, uc - 1) * T)); L.push(konus(min(26, T * .4), 'Birer ikişer sızıyorlar. Uzun sürecek, füzeyi idareli harcayalım.', b)); }
else if (id === 'ikikol') { L.forEach((q, i) => sar(q, i % 2, i % 2 ? max(1, L[i - 1].t + .8) : q.t)); L.push(konus(5, `İki koldan geliyorlar, biri ${yonAd(A)}, öteki ${yonAd(B)}.`, b)); }
else if (id === 'bosalarm') { for (const q of L) sar(q, 1, q.t * .85 + 44); const c = 2 + (uc > 8 ? 2 : 0); for (let i = 0; i < c; i++) L.push({ t: (i >> 1) * 4, k: 'bos', yan: Y[0], y0, f: () => ucak(m, { bos: 1, kay: (i % 2) * 500 }) }); L.push(konus(41, 'İzler geri dönüyor, boş alarmmış.', b)); L.push({ t: 47, k: 'soz', f: () => BUS.emit('radio', { who: 'k', ad: 'Karargâh', txt: `Yerinizden ayrılmayın, ${yonAd(Y[1])} yeni izler var!`, pr: 2 }) }); }
return L;
}
const KUCUK = { iha: 0, karis: 9, seyir: 1, gemi: 1, ucak: 2, avci: 2, balistik: 3 };
function tarife(tur, s, Y, H, yakin) {
const L = [], h = () => al(H), sur = 36 + s * 7; let k0 = ''; const ek = (t, f) => L.push({ t, f, k: k0 });
const m1 = h(), iha = c => { k0 = 'iha'; for (let i = 0; i < c; i++) ek((yakin ? .5 : 2) + (i / 4 | 0) * 11 + (i % 4) * 1.1, () => alcak(m1, 'sahin', yakin && i < 4 ? 13500 : 17000 + (i / 4 | 0) * 1500, (i % 4) * 260)); }, seyir = c => { k0 = 'seyir'; for (let i = 0; i < c; i++) ek(yakin && !i ? 1 : 5 + i * sur / c * (.7 + W.rnd() * .5), () => alcak(h(), null, yakin && !i ? 38000 : 58000, (i % 3) * 700)); }, bal = c => { k0 = 'balistik'; for (let i = 0; i < c; i++) ek((yakin ? 1 : 6) + (i / 2 | 0) * sur / max(1, c / 2) + (i % 2) * 2.5, () => balistik(h(), yakin && i < 2 ? .45 : 0)); }, hava = (c, t) => { k0 = t ? 'avci' : 'ucak'; for (let i = 0; i < c; i++) ek(1 + (i / 2 | 0) * 14, () => ucak(m1, { tur: t, kay: (i % 2) * 420, yakin: yakin && i < 2 ? 1 : 0 })); };
const kar = () => { k0 = 'karis'; if (Y.karis) ek(0, () => ucak(m1, { karis: 1 })); }, gm = c => { k0 = 'gemi'; for (let i = 0; i < c; i++) ek(3 + i * 9, () => gemi(m1)); };
if (tur === 'seyir') { seyir(Y.seyir); iha(Y.iha); } else if (tur === 'hava') { hava(Y.ucak); hava(Y.avci, 'arh'); seyir(Y.seyir); kar(); } else if (tur === 'arh') { hava(Y.avci, 'arh'); iha(Y.iha); } else if (tur === 'gemi') gm(Y.gemi); else { iha(Y.iha); seyir(Y.seyir); bal(Y.balistik); hava(Y.ucak); hava(Y.avci, 'arh'); kar(); }
return L;
}
function dalga(o = {}) {
const s = clamp(o.seviye || 1, 1, 10), tur = o.tur || 'karma', H = [].concat(o.hedef || Object.values(YER).find(y => y.u === 'vatan')), can = k => TAARRUZ.can(k); n++; aktif = true; T0 = W.t; yan = null;
let L = tarife(tur, s, sayi(tur, s, n, can, o.son, seyyarOlu()), H, o.yakin); const top = L.length; L = bicimle(o.bicim, L, H[0]);
const EK = [].concat(o.ek || []); for (let j = 0; j < EK.length; j++) { const ek = EK[j], v = clamp(ek.seviye || 1, 1, 10), [A, B] = yanlar(H[0]), E = tarife(ek.tur || 'karma', v, sayi(ek.tur || 'karma', v, n + 1 + j, can, 0, seyyarOlu()), H); for (const q of E) { q.t += 8 + j * 14; q.yan = j ? A : B; q.y0 = 1; } for (const q of L) if (q.yan === undefined) { q.yan = A; q.y0 = 0; } L.push(...E); }
cizelge = L.sort((a, b) => a.t - b.t); BUS.emit('dalga', { n, k: 'bas', txt: AD[tur] ? AD[tur][0].toLocaleUpperCase('tr') + AD[tur].slice(1) : '', bicim: o.bicim || 'daginik' }); BUS.emit('siren', { on: true, yer: H[0].id || null }); BUS.emit('radio', { who: 'k', ad: 'Kalkan', txt: `${H[0].id === 'kalkan' ? 'Karargâhımıza doğru' : (H[0].kisa || H[0].ad) + ' yönüne'} ${AD[tur] || 'baskın'} geliyor.`, pr: 2 }); return top;
}
function yollar(m, tur) { m = m || OPS.S && OPS.S.m; if (!m) return []; const L = yak([...yerler('fuze'), ...yerler('us')], m).slice(0, 5); return L.map((k, i) => ({ sinif: i % 2 ? 'seyir' : 'balistik', yol: [[YER[k].x, YER[k].z], [(YER[k].x + m.x) / 2 + (i % 2 ? 9000 : 0), (YER[k].z + m.z) / 2 - (i % 2 ? 6000 : 0)], [m.x, m.z]] })); }
return {
dalga, tahmin, guc, yollar, AD, etki, susan, SUS, BICIM, bicimSec, bicimAd, HUY, yanlar, yonAd, plan: () => ({ yollar: yollar(), txt: 'İstihbarat: ' + (AD[OPS.S && OPS.S.tur] || 'karışık baskın') }), ucaklar: JL, get aktif() { return aktif; }, get kalan() { return cizelge.length; },
clear() { cizelge = []; n = 0; aktif = false; yan = null; JL.length = RL.length = 0; }, hazirla() { rampaKur(); TAARRUZ.istihKur(); for (const k of ['ustsam', 'dransam', 'brensam']) if (TAARRUZ.can(k) > .15) { const y = YER[k], B = SAVUN.kur(k === 'ustsam' ? 'hq9' : 's400', y.x, y.z, 135, { tr: 1, grp: k }); if (B) { B.kanalT = 2; for (const e of B.birim) e.boya = undefined; } } },
tick(dt) {
const t = W.t - T0; while (cizelge.length && cizelge[0].t <= t) { const c = cizelge.shift(); yan = c.yan === undefined ? null : c.yan; yan0 = c.y0 || 0; try { c.f(); } catch (x) { console.error('dalga', x); } yan = null; }
for (let i = JL.length - 1; i >= 0; i--) { const e = JL[i]; if (!e.alive) { JL.splice(i, 1); continue; } const son = EGRI.tas(e, dt); e.ab = e.et > e.bt ? .8 : .1; e.thrN = .9; if (!e.birak && e.et > e.bt) { e.birak = 1; birak(e); } if (son) { W.del(e); JL.splice(i, 1); } }
if (aktif && !cizelge.length && t > 6 && !JL.some(e => !e.birak) && !W.list.some(e => e.alive && e.tr === 1 && e.k === 'fuze' && e.rol === 'taarruz')) { if (!JL.length || t > 60 && JL.every(e => e.birak)) { aktif = false; BUS.emit('dalga', { n, k: 'bit' }); if (!(OPS.S && OPS.S.sirElle)) BUS.emit('siren', { on: false }); } }
}
};
})();