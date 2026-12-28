'use strict';
const HAREKAT = (() => {
const { sin, cos, min, max, hypot, abs, round } = Math, R2 = () => W.rnd();
const PAKET = {
kol: { ad: 'F-16 kolu', txt: 'Dört uçak, uçak başına iki güdümlü bomba. İki hedefe bölünebilir.', jet: 'f16', n: 4, h: 2, sil: 'bomba', adet: 2, d: 9000, H: 6200, risk: 1, insan: 1, yuk: ['hassas', 'hassas', 'isi', 'isi'] },
hayalet: { ad: 'KAAN çifti', txt: 'İki uçak, uçak başına iki SOM. Radarda zor görünür, uzaktan atar.', jet: 'kaan', n: 2, h: 1, sil: 'som', adet: 2, d: 42000, H: 8800, risk: .35, insan: 1, yuk: ['seyir', 'seyir', 'isi', 'isi'] },
kizil: { ad: 'Kızılelma çifti', txt: 'İki insansız uçak, uçak başına iki güdümlü bomba. Pilot riske girmez.', jet: 'kizil', n: 2, h: 1, sil: 'bomba', adet: 2, d: 9000, H: 5200, risk: .8, insan: 0, yuk: ['hassas', 'hassas'] },
onleme: { ad: 'Önleme devriyesi', txt: 'İki F-16 korunan yerin önünde döner, gelen uçak ve seyir füzelerini karşılar.', jet: 'f16', n: 2, h: 0, sil: '', adet: 0, d: 0, H: 6500, risk: 0, insan: 1, yuk: 'hava' }
};
for (const k in PAKET) PAKET[k].id = k;
const TAM = { f16: 12, kaan: 4, kizil: 4 }, L = [], UC = [], rapor = []; let no = 1, kul = 0, ek = 0, HIZLI = null, bek = [];
const zor = () => OPS.S.cfg && W.on && OPS.S.cfg.zorluk || typeof UI !== 'undefined' && UI.opt && UI.opt.zorluk || 'kolay', yer = (x, z) => max(0, GEO.h(x, z));
const sefer = () => !W.on || !!(OPS.S.cfg && OPS.S.cfg.sefer), savasta = () => W.on && !OPS.end && !!OPS.S.m;
const yeni = () => ({ f16: TAM.f16, kaan: TAM.kaan, kizil: TAM.kizil, sorti: 0, vuran: 0, kayip: 0, gun: 0 });
function filo() { if (!sefer()) return HIZLI || (HIZLI = yeni()); const K = KOMUT.K; return K.hava || (K.hava = yeni()); }
const dis = jet => !savasta() ? 0 : L.reduce((a, h) => a + (h.P.jet === jet && h.faz !== 'bitti' ? h.faz === 'hazirlik' ? h.P.n : h.J.filter(e => e.alive && !e.koruma).length : 0) + (jet === 'f16' && h.koruma && h.faz !== 'bitti' ? h.faz === 'hazirlik' ? 2 : h.J.filter(e => e.alive && e.koruma).length : 0), 0), hazir = jet => max(0, (filo()[jet] | 0) - dis(jet));
const HAK = { kolay: 4, orta: 3, gercek: 2 }, hak = () => savasta() ? max(0, HAK[zor()] + ek + (sefer() && KOMUT.durum().destek >= 72 ? 1 : 0) - kul) : filo().gun === KOMUT.gun ? 0 : 1;
const can = k => savasta() ? TAARRUZ.can(k) : OPS.kir[k] === undefined ? 1 : OPS.kir[k];
const NEDEN = { fuze: 'Susarsa her dalgada bir balistik füze eksilir.', us: 'Susarsa her dalgada bir savaş uçağı eksilir.', depo: 'Susarsa her dalgada bir seyir füzesi eksilir.', liman: 'Susarsa her dalgada bir gemisavar füze eksilir.', sam: 'Susarsa uçaklarımız bu yönden rahat geçer.', radar: 'Kör kalırsa her dalgadan önce beş saniye kazanırız.', komuta: 'Susarsa baskınlar düzensiz gelir.', siginak: 'Yıkılırsa son dalgaya yedek kuvvet gelmez. Sağlamdır, iki sefer ister.', saklak: 'Fırlatmadan yakalanırsa sıradaki dalgada bir balistik füze eksilir.' };
const UYGUN = ['fuze', 'us', 'depo', 'liman', 'sam', 'radar', 'komuta', 'siginak'], DEGER = { fuze: 95, us: 88, depo: 82, komuta: 85, liman: 78, siginak: 80, sam: 75, radar: 70 };
function ham() { // the bare list, cheap: the numbers of hedefler() count every raid that is still to come
const O = []; for (const k in YER) { const y = YER[k]; if (y.u === 'vatan' || !UYGUN.includes(y.k)) continue; const c = can(k); if (c < .06) continue; O.push({ id: 'h_' + k, yer: k, ad: y.kisa || y.ad, tur: TAARRUZ.TUR[y.k], k: y.k, x: y.x, z: y.z, can: c, ulke: y.u, deger: DEGER[y.k], neden: NEDEN[y.k] || '' }); }
if (savasta()) for (const i of TAARRUZ.istih) if (i.e && i.e.alive) O.push({ id: i.id, e: i.e, ad: i.ad, tur: i.tur, k: 'saklak', x: i.e.x, z: i.e.z, can: 1, ulke: '', deger: 90, neden: NEDEN.saklak }); return O;
}
function hedefler() {
const O = ham(); /* what helps tonight stands on top: the numbers come from the same table as the raids */ for (const o of O) { const e = o.etki = DUSMAN.etki(o.yer || o); o.fark = ['balistik', 'ucak', 'seyir', 'gemi'].includes(e.k) && !e.sustu ? max(0, e.simdi - e.sonra) : 0; o.oneri = o.fark > 0 ? 1 : 0; } return O.sort((a, b) => b.oneri - a.oneri || b.fark - a.fark || b.deger - a.deger || b.can - a.can);
}
const samL = () => { const O = []; for (const k in YER) { const y = YER[k]; if (y.u === 'vatan') continue; const c = can(k); if (y.k === 'sam' && c > .15) O.push({ yer: k, x: y.x, z: y.z, r: 26000, g: c }); else if (y.k === 'us' && c > .3) O.push({ yer: k, x: y.x, z: y.z, r: 13000, g: c * .45 }); } return O; };
const US = () => YER.sahinkaya, nokta = (P, x, y, z) => P.push([x, max(y, yer(x, z) + 700), z]);
function yolu(P, hd) {
const u = US(), a = u.hdg * D2R, ux = sin(a), uz = -cos(a), h0 = yer(u.x, u.z), Y = (JET[P.jet] || HAVA[P.jet]).yG, O = [], b = u.len * .46;
for (let i = 0; i <= 6; i++) { const s = -b + i / 6 * u.len * .78; O.push([u.x + ux * s, h0 + Y, u.z + uz * s]); } // take-off run
nokta(O, u.x + ux * 3600, h0 + 260, u.z + uz * 3600); O[O.length - 1][1] = h0 + 260; nokta(O, u.x + ux * 8500, h0 + 1500, u.z + uz * 8500);
const h = hd[hd.length - 1], h1 = hd[0], dx = h1.x - u.x, dz = h1.z - u.z, D = hypot(dx, dz) || 1, vx = dx / D, vz = dz / D, H = P.H + max(0, yer(h1.x, h1.z) * .6), sag = R2() < .5 ? 1 : -1, yk = P.d + 15000;
const s0 = max(16000, min(D * .3, 30000)); for (let i = 0; i <= 5; i++) { const s = lerp(s0, D - yk, i / 5), k = sin(i / 5 * 3.1416) * 5200 * sag; nokta(O, u.x + vx * s - vz * k, H, u.z + vz * s + vx * k); }
nokta(O, h1.x - vx * (P.d + 5000), H, h1.z - vz * (P.d + 5000)); const i0 = O.length; nokta(O, h1.x - vx * P.d, H, h1.z - vz * P.d);
if (P.d < 20000) { nokta(O, h1.x - vx * P.d * .45, H, h1.z - vz * P.d * .45); if (h !== h1) nokta(O, h.x, H, h.z); }
const e = O[O.length - 1], g = O.length > 1 ? O[O.length - 2] : e, l = hypot(e[0] - g[0], e[2] - g[2]) || 1, tx = (e[0] - g[0]) / l, tz = (e[2] - g[2]) / l;
nokta(O, e[0] + tx * 4200 - tz * 2600 * sag, H + 350, e[2] + tz * 4200 + tx * 2600 * sag); nokta(O, e[0] + tx * 3600 - tz * 9500 * sag, H + 600, e[2] + tz * 3600 + tx * 9500 * sag);
const q = O[O.length - 1], zx = u.x - ux * 15000, zz = u.z - uz * 15000; for (let i = 1; i <= 4; i++) nokta(O, lerp(q[0], zx, i / 5) , lerp(H, h0 + 1900, i / 5), lerp(q[2], zz, i / 5));
nokta(O, zx, h0 + 1250, zz); O.push([u.x - ux * 6500, max(h0 + 430, yer(u.x - ux * 6500, u.z - uz * 6500) + 160), u.z - uz * 6500]); const ik = O.length; O.push([u.x - ux * b, h0 + Y + 9, u.z - uz * b]); O.push([u.x - ux * (b - 320), h0 + Y, u.z - uz * (b - 320)]); for (let i = 1; i <= 4; i++) O.push([u.x - ux * (b - 320 - i * 420), h0 + Y, u.z - uz * (b - 320 - i * 420)]);
return { P: O, i0, ik };
}
function esle(Q0, i) {
const s = i % 2 ? 1 : -1, r = i ? Math.ceil(i / 2) : 0, y = i ? s * r : 0, n = Q0.P.length; return Q0.P.map((p, k) => { const a = Q0.P[max(0, k - 1)], b = Q0.P[min(n - 1, k + 1)], l = hypot(b[0] - a[0], b[2] - a[2]) || 1, w = k <= 6 || k >= Q0.ik ? 9 : 58, d = y * w + (k <= 6 || k >= Q0.ik ? -4 * (i ? 0 : 1) : 0); return [p[0] - (b[2] - a[2]) / l * d, p[1] + (k > 7 && k < Q0.ik ? -r * 9 : 0), p[2] + (b[0] - a[0]) / l * d]; });
}
const kayipZar = { kolay: .5, orta: .85, gercek: 1.2 };
function riskOf(P, hd, koruma) { let kal = 1; const h = hd[0], u = US(), dx = h.x - u.x, dz = h.z - u.z, D = hypot(dx, dz) || 1; for (const s of samL()) { let m = 1e9; const uc = max(0, 1 - P.d / D); for (let i = 0; i <= 24; i++) { const k = i / 24 * uc; m = min(m, hypot(u.x + dx * k - s.x, u.z + dz * k - s.z)); } for (const q of P.d < 20000 ? hd : []) m = min(m, hypot(q.x - s.x, q.z - s.z)); if (m < s.r) kal *= 1 - .17 * (1 - m / s.r * .7) * s.g * P.risk * (koruma ? .4 : 1) * kayipZar[zor()]; } return clamp(1 - kal, 0, .6); }
/** one flight can only split over two places that lie near each other */ const IKI = 60000, uzak = (a, b) => hypot(a.x - b.x, a.z - b.z) > IKI;
const bulH = id => typeof id === 'object' && id ? id : ham().find(h => h.id === id);
function plan(o) {
const P = PAKET[o && o.paket], no_ = n => ({ ok: false, neden: n, sure: 0, risk: 0, vurus: [], yol: [] }); if (!P) return no_('Uçuş türünü seç'); const kor = !!o.koruma && !!P.h, H = P.h ? (o.hedef || []).map(bulH).filter(Boolean).slice(0, P.h) : [];
if (can('sahinkaya') < .25) return no_('Şahinkaya pisti kullanılamıyor'); if (hak() <= 0) return no_(savasta() ? 'Bu savaş için uçuş hakkın doldu' : 'Bugünün uçuşu yapıldı'); if (savasta() && L.some(h => h.faz !== 'bitti' && h.P.id === P.id && P.id === 'onleme')) return no_('Devriye zaten havada'); if (savasta() && L.filter(h => h.faz !== 'bitti').length >= 2) return no_('Havada iki uçuş var, birinin dönmesini bekle');
const ger = { [P.jet]: P.n }; if (kor) ger.f16 = (ger.f16 || 0) + 2; for (const j in ger) if (hazir(j) < ger[j]) return no_(`${(JET[j] || HAVA[j]).ad} yetmiyor, hazır olan ${hazir(j)}`); if (P.h && !H.length) return no_('Hedef seç'); if (H.length > 1 && uzak(H[0], H[1])) return no_('İki hedef birbirine çok uzak');
if (!P.h) return { ok: true, neden: '', sure: 170, risk: .02, vurus: [], yol: [], gerek: ger }; const pts = TAR[P.sil].pts * P.adet * P.n / H.length, HZ = { kolay: 5, orta: 8, gercek: 12 }[zor()], SG = { us: 1500, liman: 1300, siginak: 1400, komuta: 900, fuze: 800, depo: 850, radar: 380, sam: 600, saklak: 130 }, q = yolu(P, H), risk = riskOf(P, H, kor), tt = vakit(cizgi({}, q));
return { ok: true, neden: '', sure: HZ + tt.eve, birak: HZ + tt.birak, risk, vurus: H.map(h => clamp(pts * .9 / (SG[h.k] || 900) * (1 - risk * .5), 0, 1)), yol: q.P, gerek: ger };
}
const de = (h, txt, pr = 1) => BUS.emit('radio', { who: 'p', ad: h.cagri, txt, pr }), CAGRI = ['Doğan', 'Şahin', 'Poyraz', 'Kartal', 'Pars', 'Bozkurt'];
function iste(o) {
if (!savasta()) return 'Bu emir savaşta verilir'; const c = plan(o); if (!c.ok) return c.neden; const P = PAKET[o.paket], H = P.h ? o.hedef.map(bulH).filter(Boolean).slice(0, P.h) : []; kul++; filo().sorti++;
const h = { id: 'U' + no++, P, ad: P.ad, cagri: CAGRI[no % CAGRI.length], hedef: H, koruma: !!o.koruma && !!P.h, faz: 'hazirlik', t: 0, T: { kolay: 5, orta: 8, gercek: 12 }[zor()], s: 0, J: [], risk: c.risk, pak: [], atti: 0, kayip: 0, kurtulan: 0, sam: [], sonuc: null }; L.push(h);
if (P.h) { h.yol = yolu(P, H); cizgi(h, h.yol); h.top = vakit(h); } BUS.emit('harekat', { k: 'onay', h }); de(h, P.h ? `Emir alındı. Hedef ${H.map(q => q.ad).join(' ve ')}, motorlar çalışıyor.` : 'Emir alındı, önleme devriyesi hazırlanıyor.', 2); return h;
}
function cizgi(h, y) { h.ana = EGRI.kur(y.P, 1); h.ana.T = h.ana.m / 250; h.sB = h.ana.L[y.i0]; h.sK = h.ana.L[7]; h.sI = h.ana.L[y.ik]; return h; }
function vakit(h, s0 = 0) { const g = { ana: h.ana, sB: h.sB, sK: h.sK, sI: h.sI, s: s0 }; let s = s0, t = 0, b = 0; while (s < h.ana.m - 2 && t < 500) { g.s = s; s += hiz(g) * 2; t += 2; if (!b && s >= h.sB) b = t; } return { birak: b, eve: t }; }
function kaldir(h) {
const P = h.P, N = P.n + (h.koruma ? 2 : 0), kir = OPS.S.m; h.faz = 'kalkis';
if (!P.h) { // two fighters circle on the side the raids come from
const D = DUSMAN.yollar(kir)[0], u = D ? D.yol[0] : [kir.x - 1e5, kir.z - 1e5], d = hypot(u[0] - kir.x, u[1] - kir.z) || 1, cx = kir.x + (u[0] - kir.x) / d * 15000, cz = kir.z + (u[1] - kir.z) / d * 15000, Y = P.H + yer(cx, cz) * .5; h.mer = { x: cx, y: Y, z: cz };
for (let i = 0; i < P.n; i++) { const O = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.2832 + 1; O.push([cx + sin(a) * (6500 + i * 90), Y + i * 40, cz - cos(a) * (6500 + i * 90)]); } const g = EGRI.kur(O, 1); g.T = g.m / 235; ucak(h, P, i, g, O[0]).et = -.45 * i; } h.faz = 'devriye'; h.T = 170; h.t = 0; h.zar = 6; h.fuze = 8; BUS.emit('harekat', { k: 'kalkis', h }); de(h, 'Bölgedeyiz, gökyüzünü tutuyoruz.', 2); return;
}
for (let i = 0; i < N; i++) { const g = EGRI.kur(esle(h.yol, i), 1); g.T = g.m / 250; const kor = i >= P.n; ucak(h, P, i, g, g.P[0], kor); } BUS.emit('harekat', { k: 'kalkis', h }); de(h, 'Pistteyiz, kalkıyoruz.', 2);
}
function ucak(h, P, i, g, p, kor) { const e = mkJet(kor ? 'f16' : P.jet, { tr: 0, x: p[0], y: p[1], z: p[2], egri: g, et: 0, yuk: kor ? 'sead' : P.yuk, devriye: 1, harekat: h.id, koruma: kor ? 1 : 0, ad: h.cagri + ' ' + (i + 1), insansiz: P.insan || kor ? 0 : 1, no: 200 + i }); e.sira = i; e.thrN = .9; W.add(e); h.J.push(e); return e; }
function hiz(h) { const s = h.s; if (s < h.sK + 2500) return 40 + 90 * sstep(0, 1900, s) + 120 * sstep(h.ana.L[6] - 200, h.sK, s); if (s > h.sI) return max(28, 78 - (s - h.sI) * .022); const a = min(abs(s - h.sB + 3000), 1e9), y = h.sI - s, son = sstep(500, 9000, y); const yakin_ = min(sstep(5000, 16000, a), sstep(0, 12000, s - h.sK - 2500)), v = lerp(250, 3300, yakin_ * sstep(3500, 15000, y)); return lerp(80, v, son); }
function uc(h, dt) {
const P = h.P, v = hiz(h); h.s += v * dt; h.v = v; h.t += dt; const u = h.s / h.ana.m, tl = h.s / 250; let yasar = 0;
for (const e of h.J) { if (!e.alive) continue; yasar++; const i = e.sira, yk = h.s < h.sK + 9000 ? 1 - sstep(h.sK, h.sK + 9000, h.s) : sstep(h.sI - 9000, h.sI, h.s) * .8, lag = (i >> 1) * (yk * 2.6 + .16) + (i % 2) * .1, T = clamp(e.egri.T * u - lag, .001, e.egri.T - .001); e.et = T - dt; EGRI.tas(e, dt); const a = e.y - yer(e.x, e.z), yG = e.J.yG; e.gnd = a < yG + 1.2; e.gearPos = clamp(1 - (a - 40) / 160, 0, 1); if (h.s > h.sB && a > 2600) e.gearPos = 0; e.ab = h.s < h.sK + 2500 ? 1 : h.faz === 'taarruz' ? .5 : .05; { const kv = v / 250; /* the path runs at 250 m/s, the picture at v */ e.vx *= kv; e.vy *= kv; e.vz *= kv; e.h = e.tas = v; } e.hk = max(1, v / 250); e.thrN = h.s > h.sI ? .35 : .9; if (e.gnd) { e.yat = 0; } }
if (!yasar && !h.pak.some(p => p.kalan > 0)) return bitir(h, 'kayip');
if (h.faz === 'kalkis' && h.s > h.sK + 6000) { h.faz = 'gidis'; BUS.emit('harekat', { k: 'hat', h }); de(h, 'Toplandık, sınıra yöneldik.'); }
if (h.faz === 'gidis') { samBak(h); if (h.s > h.sB - 9000) { h.faz = 'taarruz'; BUS.emit('harekat', { k: 'taarruz', h }); de(h, 'Hedef görüldü, yaklaşıyoruz.', 2); } }
if (h.faz === 'taarruz') { samBak(h); if (!h.atti && h.s >= h.sB) birak(h); if (h.atti && h.s > h.sB + 14000) { h.faz = 'donus'; BUS.emit('harekat', { k: 'donus', h }); de(h, h.kayip ? 'Dönüyoruz, eksiğimiz var.' : 'Yükümüzü bıraktık, eve dönüyoruz.'); } }
if (h.faz === 'donus' && h.s > h.sI && !h.kondu) { h.kondu = 1; BUS.emit('harekat', { k: 'inis', h }); } if (h.s >= h.ana.m - 2) bitir(h, 'indi');
}
const NOKTA = { golova: [-159, 546], aktuz: [-567, 37], morkaya: [-431, 371], kumburun: [240, 409], soguksu: [-222, -397], ustsam: [0, 70], dransam: [0, 70], brensam: [0, 70] };
function birak(h) {
h.atti = 1; const P = h.P, J = h.J.filter(e => e.alive && !e.koruma); if (!J.length) { h.iptal = 1; return; } const by = h.hedef.map(q => ({ q, J: [] })); J.forEach((e, i) => by[i % by.length].J.push(e));
for (const b of by) { const n = b.J.length * P.adet; if (!n) continue; const c0 = b.q.yer ? TAARRUZ.can(b.q.yer) : 1, pak = { n, kalan: n, vuran: 0, hedef: b.q, can0: c0, harekat: h.id }; h.pak.push(pak); b.J.forEach((e, i) => { for (let k = 0; k < P.adet; k++) bek.push({ t: i * .7 + k * .9, f: () => { if (!e.alive) return TAARRUZ.pakDus(pak); e.bay = 1; const no = NOKTA[b.q.yer] || [0, 0], f = TAARRUZ.firlat(P.sil, { x: e.x + (k ? 3 : -3), y: e.y - 2.5, z: e.z }, b.q.e && b.q.e.alive ? b.q.e : typeof HEDEF !== 'undefined' && HEDEF.nisan && b.q.yer && HEDEF.nisan(b.q.yer, i * P.adet + k) || Object.assign({}, b.q, { x: b.q.x + no[0], z: b.q.z + no[1] }), { tr: 0, by: e, pak, ad: b.q.ad, yer: b.q.yer || null, irt: P.sil === 'som' ? 'alcak' : undefined }); f.harekat = h.id; if (e.sil && e.sil.list[0]) e.sil.list[0].n = max(0, e.sil.list[0].n - 1); if (!h.ilk) { h.ilk = f; BUS.emit('harekat', { k: 'birak', h, e: f }); de(h, P.sil === 'som' ? 'Füzeler yolda.' : 'Bombalar yolda.', 2); } } }); }); }
}
function samBak(h) {
const l = h.J.find(e => e.alive); if (!l) return; for (const s of samL()) { if (h.sam.includes(s.yer) || hypot(l.x - s.x, l.z - s.z) > s.r * .92) continue; h.sam.push(s.yer); const p = .17 * s.g * h.P.risk * (h.koruma ? .4 : 1) * kayipZar[zor()] * (1 - hypot(l.x - s.x, l.z - s.z) / s.r * .3); let atis = 0;
for (const e of h.J) { if (!e.alive || e.vur) continue; const isabet = R2() < p; if (!isabet && atis > 1) continue; atis++; bek.push({ t: 1 + atis * 1.6, f: () => karsi(h, s, e, isabet) }); }
if (atis) { de(h, 'Füze uyarısı, kaçınma manevrası!', 3); BUS.emit('harekat', { k: 'tehlike', h, yer: s.yer }); } if (h.koruma && !h.sus) { h.sus = 1; const k = h.J.find(e => e.alive && e.koruma); if (k) { const y = YER[s.yer], f = TAARRUZ.firlat('akbaba', { x: k.x, y: k.y - 3, z: k.z }, { x: y.x, z: y.z, ad: y.kisa || y.ad }, { tr: 0, by: k, ad: y.kisa || y.ad, yer: s.yer }); f.harekat = h.id; de(h, 'Akbaba yolda, radarı susturuyoruz.', 2); } } }
}
function karsi(h, s, e, isabet) {
if (!e.alive || savasta() && h.faz === 'bitti') return; const T = 7.5, k = min(h.v || 250, 400) / 250, a = EGRI.at(e.egri, e.et + T * k, {}), sp = isabet ? 0 : 90 + R2() * 160, y0 = yer(s.x, s.z) + 6, f = mkE({ k: 'fuze', type: YER[s.yer].u === 'ustrak' ? 'hq9f' : 'n48', rol: 'onleme', ad: 'Hava savunma füzesi', tr: 1, x: s.x, y: y0, z: s.z, r: 2, yanma: 1, faz: 'cikis', isi: 0, t: 0, hedef: e, sabitH: 1 }); const D = hypot(a.x - s.x, a.z - s.z) || 1, X = a.x - (a.x - s.x) / D * min(D, 11000), Z = a.z - (a.z - s.z) / D * min(D, 11000);
f.x = X; f.z = Z; f.y = yer(X, Z) + 6; f.egri = EGRI.yay([X, f.y, Z], [X, f.y + (a.y - f.y) * .5, Z], [lerp(X, a.x, .6), a.y * .9, lerp(Z, a.z, .6)], [a.x + sp, a.y + sp * .4, a.z - sp], T, 1.25); W.add(f); UC.push({ f, e, h, isabet, x: 0 }); if (e.fl === undefined) e.fl = 0; e.fl = 1; BUS.emit('harekat', { k: 'fuze', h, e, f });
}
function fuzeler(dt) { for (let i = UC.length - 1; i >= 0; i--) { const q = UC[i], f = q.f; if (!f.alive) { UC.splice(i, 1); if (q.av && q.e) q.e.avda = 0; continue; } f.yanma = f.et < 4 ? 1 : 0; f.faz = f.et > 6 ? 'son' : 'yakit'; if (!EGRI.tas(f, dt)) continue; UC.splice(i, 1); const e = q.e; if (q.av) { W.del(f); av(q); continue; } if (q.isabet && e.alive) dustu(q.h, e, f); else BUS.emit('boom', { kind: 'kucuk', x: f.x, y: f.y, z: f.z, size: .8 }); W.del(f); if (e) e.fl = 0; } }
function dustu(h, e, f) {
if (!e.alive) return; h.kayip++; const F = filo(); F[e.type] = max(0, F[e.type] - 1); F.kayip++; const d = { e, by: f, B: null, x: e.x, y: e.y, z: e.z, tam: 1, harekat: h.id }; e.hp = 0; W.del(e); BUS.emit('onle', d); BUS.emit('harekat', { k: 'kayip', h, e, x: d.x, y: d.y, z: d.z });
if (e.insansiz) de(h, 'Bir Kızılelma ile bağlantı koptu.', 3); else { h.kurtulan++; de(h, `${e.ad} vuruldu, pilot atladı. Paraşütü açık!`, 3); bek.push({ t: 26, f: () => { BUS.emit('radio', { who: 'k', ad: 'Arama kurtarma', txt: 'Pilotu aldık, durumu iyi. Üsse dönüyoruz.', pr: 2 }); BUS.emit('harekat', { k: 'kurtar', h, e }); } }); if (OPS.S.cfg.sefer) KOMUT.uygula({ moral: -1.5 }); }
}
function devriye(h, dt) {
h.t += dt; let n = 0; for (const e of h.J) { if (!e.alive) continue; n++; if (EGRI.tas(e, dt)) e.et = 0; e.thrN = .8; e.ab = 0; e.gearPos = 0; } if (!n) return bitir(h, 'kayip'); if (h.t > h.T || h.fuze <= 0 && !UC.some(q => q.h === h)) { if (!h.bye) { h.bye = 1; de(h, h.fuze <= 0 ? 'Füzemiz bitti, üsse dönüyoruz.' : 'Yakıtımız azaldı, üsse dönüyoruz.', 2); } return bitir(h, 'indi'); }
if ((h.zar -= dt) > 0 || h.fuze <= 0) return; h.zar = { kolay: 6, orta: 7.5, gercek: 9 }[zor()]; const l = h.J.filter(e => e.alive), a = l[h.fuze % l.length]; let b = null, bd = 60000; for (const e of W.list) { if (!e.alive || e.tr !== 1 || e.avda || !(e.k === 'jet' || e.k === 'fuze' && e.rol === 'taarruz')) continue; const s = RADAR.sinifOf(e); if (['balistik', 'hiper', 'arh', 'bomba'].includes(s) || !RADAR.iz(0).some(z => z.e === e)) continue; const D0 = dist(e, a); if (D0 > 46000) continue; const d = D0 * (s === 'ucak' ? .6 : s === 'iha' ? 1.5 : 1); if (d < bd) { bd = d; b = e; } } if (!b) { h.zar = 1.5; return; }
h.fuze--; b.avda = 1; const D = dist(b, a), T = max(4, D / 1900), g = b.egri ? EGRI.at(b.egri, (b.et || 0) + T, {}) : b, vur = R2() < (b.k === 'jet' ? .7 : .8), sp = vur ? 0 : 140, f = mkE({ k: 'fuze', type: 'hisaro', rol: 'onleme', ad: 'Gökdoğan', tr: 0, x: a.x, y: a.y - 3, z: a.z, r: 2, yanma: 1, faz: 'cikis', isi: 0, t: 0, hedef: b, by: null }); f.egri = EGRI.yay([a.x, a.y - 3, a.z], [a.x + a.vx * 2, a.y - 20, a.z + a.vz * 2], [lerp(a.x, g.x, .7), lerp(a.y, g.y, .6) + D * .04, lerp(a.z, g.z, .7)], [g.x + sp, g.y + sp, g.z], T, 1.2); W.add(f); UC.push({ f, e: b, h, isabet: vur, av: 1 }); BUS.emit('harekat', { k: 'av', h, e: a, f, hedef: b }); de(h, b.k === 'jet' ? 'Düşman uçağı önümde, füze yolda.' : 'Alçaktan geleni gördüm, füze yolda.');
}
function av(q) { const e = q.e; e.avda = 0; if (!e.alive) return; if (q.isabet) { const d = { e, by: q.f, B: null, x: e.x, y: e.y, z: e.z, tam: 1, harekat: q.h.id }; e.hp = 0; W.del(e); q.h.vur = (q.h.vur || 0) + 1; BUS.emit('onle', d); BUS.emit('puan', { n: 60, txt: q.h.cagri + ' düşürdü' }); } else BUS.emit('kacti', { e, by: q.f, B: null, neden: 'füze yanından geçti' }); }
function bitir(h, k) { if (h.faz === 'bitti') return; h.faz = 'bitti'; h.sonuc0 = k; for (const e of h.J) if (e.alive) { if (h.P.h) W.del(e); else { bek.push({ t: 0, f: () => W.del(e) }); } } if (k === 'indi' && h.P.h) de(h, h.kayip ? 'İndik. Eksiğimizle döndük.' : 'Hepimiz indik.', 1); BUS.emit('harekat', { k: k === 'indi' ? 'indi' : 'bitti', h }); tamam(h); }
function tamam(h) { if (h.sonuc || h.faz !== 'bitti' || h.pak.some(p => p.kalan > 0) || UC.some(q => q.av && q.h === h)) return; h.sonuc = { ad: h.ad, cagri: h.cagri, hedef: h.r || [], kayip: h.kayip, pilot: h.kurtulan, vur: h.vur || 0, n: h.J.length }; rapor.unshift(h.sonuc); if (rapor.length > 8) rapor.pop(); BUS.emit('harekat', { k: 'sonuc', h, r: h.sonuc }); }
BUS.on('rapor', d => { const r = d.r, h = r && r.harekat && L.find(q => q.id === r.harekat); if (!h) return; (h.r = h.r || []).push(r); if (r.hasar > .95 && !r.yine) filo().vuran++; BUS.emit('harekat', { k: 'vurus', h, r }); de(h, r.hasar > .95 ? `${r.ad} imha edildi.` : r.vuran ? `${r.ad} vuruldu, ayakta kalan yerler var.` : `${r.ad} için isabet yok.`, 2); tamam(h); });
function geceUcusu(o) {
if (savasta()) return 'Savaş sürüyor'; if (!KOMUT.acik) return 'Önce ilk geceyi atlat'; const P = PAKET[o && o.paket]; if (!P || !P.h) return 'Uçuş türünü seç'; const c = plan(o); if (!c.ok) return c.neden; const H = o.hedef.map(bulH).filter(Boolean).slice(0, P.h), F = filo(), kor = !!o.koruma; F.gun = KOMUT.gun; F.sorti++;
let kayip = 0, pilot = 0; const N = P.n + (kor ? 2 : 0); for (let i = 0; i < N; i++) if (Math.random() < c.risk * .8) { kayip++; const j = i >= P.n ? 'f16' : P.jet; if (j !== 'kizil') pilot++; F[j] = max(0, F[j] - 1); } F.kayip += kayip; const sag = max(.25, 1 - kayip / N), O = H.map((h, i) => { const v = clamp(c.vurus[i] * sag * (.7 + Math.random() * .5), 0, 1), c0 = can(h.yer), c1 = clamp(c0 - v, 0, 1); OPS.kirYaz(h.yer, c1); if (c1 < .06) F.vuran++; return { ad: h.ad, yer: h.yer, k: h.k, can0: c0, can1: c1, hasar: clamp(1 - c1, 0, 1), txt: c1 < .06 ? 'Hedef tamamen yıkıldı.' : c1 < DUSMAN.SUS ? 'Ağır hasar var, uzun süre çalışamaz.' : v > .4 ? 'Ağır hasar var ama hâlâ çalışıyor. Bir uçuş daha gerekir.' : 'Hafif hasar. Bir uçuş daha gerekir.' }; });
const f = { fark: {}, para: 0 }; KOMUT.uygula({ gerilim: 1.5 + O.filter(q => q.can1 < .06).length * 1.5, moral: kayip ? -kayip * 1.5 : 1.5 }, f); const r = { gece: 1, ad: P.ad, paket: P.id, jet: P.jet, hedef: O, kayip, pilot, insansiz: !P.insan, n: N, fark: f.fark }; F.son = { gun: KOMUT.gun, ad: P.ad, hedef: O.map(q => [q.ad, +q.hasar.toFixed(2)]), kayip }; BUS.emit('harekat', { k: 'gece', r }); KOMUT.kaydet(); return r;
}
function sabah() { const F = filo(); for (const k in TAM) if (F[k] < TAM[k]) F[k]++; }
return {
PAKET, TAM, IKI, uzak, L, rapor, hedefler, /** how many of them, five times a second without a hitch */ hedefSay: () => ham().length, plan, iste, geceUcusu, filo, hazir, hak, can, sabah,
paketler: () => Object.values(PAKET).map(P => ({ id: P.id, ad: P.ad, txt: P.txt, jet: P.jet, n: P.n, h: P.h, sil: P.sil, adet: P.adet, insan: P.insan, hazir: hazir(P.jet), kilit: !savasta() && !P.h ? 'Devriye yalnız savaşta istenir' : hazir(P.jet) < P.n ? `Hazır uçak ${hazir(P.jet)}` : '' })),
get aktif() { return L.filter(h => h.faz !== 'bitti'); }, bul: id => L.find(h => h.id === id),
kalan(h) { if (!h.P.h) return { birak: 0, eve: h.faz === 'hazirlik' ? 170 : max(0, h.T - h.t) }; const v = vakit(h, h.s), e = h.faz === 'hazirlik' ? max(0, h.T - h.t) : 0; return { birak: h.atti ? 0 : v.birak + e, eve: v.eve + e }; },
geriCagir(id) { const h = L.find(q => q.id === id); if (!h || h.faz === 'bitti' || !savasta()) return 'Uçuş bitti'; if (h.faz === 'hazirlik') { h.faz = 'bitti'; h.sonuc = {}; kul--; filo().sorti--; BUS.emit('harekat', { k: 'iptal', h }); return true; } if (!h.P.h) { h.T = 0; return true; } if (h.atti) return 'Zaten dönüyorlar'; if (h.faz !== 'gidis' && h.faz !== 'kalkis') return 'Artık çok geç'; return 'Kol havada, emir geri alınamaz'; },
mesgul: () => L.some(h => h.P.h && (['hazirlik', 'kalkis', 'gidis', 'taarruz'].includes(h.faz) || h.pak.some(p => p.kalan > 0))),
clear() { L.length = UC.length = bek.length = rapor.length = 0; no = 1; kul = ek = 0; HIZLI = null; }, /** a gift of the endless night */ hakEkle(n) { ek += n; return hak(); },
tick(dt) {
if (!savasta()) return; for (let i = bek.length - 1; i >= 0; i--) if ((bek[i].t -= dt) <= 0) { const q = bek.splice(i, 1)[0]; try { q.f(); } catch (x) { console.error('harekat', x); } } fuzeler(dt);
for (const h of L) { if (h.faz === 'bitti') { tamam(h); continue; } if (h.faz === 'hazirlik') { if ((h.t += dt) >= h.T) { h.t = 0; kaldir(h); } continue; } if (h.P.h) uc(h, dt); else devriye(h, dt); }
}
};
})();