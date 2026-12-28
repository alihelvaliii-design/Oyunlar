'use strict';
const SAVUN = (() => {
const { sin, cos, min, max, hypot, abs, atan2, PI } = Math, bat = [], UC = [], TOP = []; let no = 1, tO = 0; const zor = () => typeof UI !== 'undefined' && UI.opt && UI.opt.zorluk || 'kolay', yer = (x, z) => max(0, GEO.h(x, z)), say = (txt, k) => BUS.emit('note', { txt, k: k || 'bilgi' });
const yonB = (a, b) => wrap360(atan2(b.x - a.x, a.z - b.z) * R2D);
const DUZ = [[-34, -20], [36, -30], [-52, 34], [58, 26], [0, 66], [-84, 4]];
function koy(B, type, i, ex = {}) {
const a = B.hdg * D2R, [r, f] = ex.p || DUZ[i % DUZ.length]; let x = B.x + cos(a) * r + sin(a) * f, z = B.z + sin(a) * r - cos(a) * f, en = null; for (let k = 0; k < 25 && !(k > 8 && en[0] < 900); k++) { const R = [0, 14, 40, 75][Math.ceil(k / 8)], X = x + cos(k * .785) * R, Z = z + sin(k * .785) * R, h = GEO.h(X, Z), s = h < 1 ? 999 : abs(GEO.h(X + 6, Z) - h) + abs(GEO.h(X, Z + 6) - h) + (k ? .5 : 0) + (GEO.road(X, Z) < 9 ? 60 : 0); if (!en || s < en[0]) en = [s, X, Z]; }
const n = max(1, B.S.hucre || 1), e = W.add(mkE({ k: 'kara', type, tr: B.tr, x: en[1], z: en[2], y: yer(en[1], en[2]), hdg: B.hdg, r: 7, hpMax: 160, ad: B.ad, bat: B.id, B, dx: r, df: f, kur: ex.kur, namlu: [B.hdg, B.S.sinif === 'top' || B.S.sinif === 'kisa' ? 25 : 60], don: 0, em: ex.rdr ? 1 : 0, rdr: ex.rdr, hucre: Array(n).fill(1), kapak: Array(n).fill(0), ates: 99, hasar: 0, hiz: 0, ulke: B.S.ulke, no: 100 + ((B.id * 37 + i * 13) % 800) })); Q.hpr(B.hdg, 0, 0, e.q); B.birim.push(e); return e;
}
function kuru(x, z, hdg = 320) {
const ca = cos(hdg * D2R), sa = sin(hdg * D2R);
const kotu = (X, Z) => {
let en = 1e9, ust = -1e9, islak = 0, yol = 0;
for (const [r, f] of [[0, 0], [70, 0], [-90, 0], [0, 80], [0, -80], [104, -62], [-60, 60]]) {
const a = ca * r + sa * f, b = sa * r - ca * f;
const h = GEO.h(X + a, Z + b);
if (h < 2 || GEO.water(X + a, Z + b)) islak++;
if (GEO.town(X + a, Z + b) > .12) yol += 2; else if (GEO.road(X + a, Z + b) < 16) yol++;
en = min(en, h); ust = max(ust, h);
}
return islak * 60 + yol * 2 + max(0, ust - en - 14);
};
let b = [kotu(x, z), x, z];
for (let i = 1; i < 220 && b[0] > .01; i++) {
const a = i * 2.4, d = 60 * Math.sqrt(i) * (1 + i / 45), X = x + cos(a) * d, Z = z + sin(a) * d, k = kotu(X, Z) + d * .002;
if (k < b[0]) b = [k, X, Z];
if (k < d * .002 + .01) break;
}
return b;
}
const ISIM = ['Yüzbaşı Demir', 'Üsteğmen Aksoy', 'Yüzbaşı Kaya', 'Üsteğmen Tunç', 'Yüzbaşı Yalçın', 'Üsteğmen Ergin', 'Yüzbaşı Sezer', 'Üsteğmen Bulut', 'Yüzbaşı Oral', 'Üsteğmen Çetin'];
function kur(key, x, z, hdg = 0, o = {}) {
const S = SIS[key]; if (!S) return null; if (!o.tr) [, x, z] = kuru(x, z, hdg); const h = o.hazir !== undefined ? o.hazir : 1, a = S.arac, B = { id: no++, key, S, ad: o.ad || S.ad, tr: o.tr || 0, x, z, hdg, durum: h ? 'hazir' : 'kur', p: h ? 1 : 0, birim: [], rampa: [], radarE: null, aramaE: null, em: S.radar || S.arama ? 1 : 0, kural: o.kural || (S.sinif === 'uzun' || S.sinif === 'ust' ? 'siki' : 'serbest'), salvo: 1, sec: 'oto', yedek: o.yedek === undefined ? S.yedek : o.yedek, muh: 0, is: [], elleN: 0, vur: 0, atis: 0, isi: 0, can: 1, skill: o.skill || 0, t: 0, son: -9, grp: o.grp, ariza: null, ekip: { ad: ISIM[(no * 7 + 3) % 10], tec: clamp((o.tec || 0) + (o.tr ? 0 : KOM('tec', 0)), 0, 1), yorgun: 0 } };
if (B.tr) B.kural = 'serbest'; const kr = h ? 1 : 0; for (let i = 0; i < (S.rampa || 0); i++) { const e = koy(B, a.rampa, i, { kur: kr, rdr: !a.radar && S.radar ? S.radar : undefined }); B.rampa.push({ e, dolu: S.hucre, max: S.hucre, dol: 0 }); if (!a.radar && S.radar && !B.radarE) B.radarE = e; }
if (a.radar) B.radarE = koy(B, a.radar, 0, { p: [8, 8], kur: kr, rdr: S.radar || 'sahte' }); if (a.arama) B.aramaE = koy(B, a.arama, 0, { p: S.rampa ? [104, -62] : [0, 0], kur: kr, rdr: S.arama }); if (a.kkm) koy(B, a.kkm, 0, { p: [-10, -72], kur: kr });
if (S.top) { B.mer = S.top.mer * S.rampa; } say_(B); bat.push(B); BUS.emit('bat', { B, k: h ? 'hazir' : 'kur' }); return B;
}
const say_ = B => { let n = 0; for (const r of B.rampa) if (r.e.alive) n += r.dolu; B.muh = B.S.fuze.length ? n : B.S.top ? B.mer : B.S.lazer ? 1 : 0; };
const izOf = (B, id) => RADAR.iz(B.tr).find(q => q.id === id);
const topIcin = (B, d) => B.S.top && B.mer > 0 && d < B.S.top.menzil * 1.15;
function cozum(B, id, fuze) {
const z = izOf(B, id), S = B.S, no_ = n => ({ ok: false, neden: n, fuze: fuze || S.fuze[0], pk: 0, t: 0, yol: [] }); if (!z || !z.e.alive) return no_('İz kayboldu'); /* the list is cleaned twice a second: nobody shoots at what has just come down */ if (B.durum !== 'hazir') return no_(B.durum === 'yok' ? 'Batarya yok' : 'Kurulmadı'); if (B.ariza && B.ariza.dur) return no_('Arıza var: ' + B.ariza.ad.toLocaleLowerCase('tr')); if (S.sinif === 'radar' || S.sinif === 'sahte') return no_('Silahı yok'); const e = z.e, d = hypot(e.x - B.x, e.z - B.z), g = e.y - yer(e.x, e.z), c = z.sinif;
if (S.lazer) { const R = S.lazer.menzil * (typeof WORLD !== 'undefined' && WORLD.env && WORLD.env.rain > .2 ? .6 : 1); return d > R * 1.6 ? no_('Menzil dışı') : c === 'balistik' || c === 'hiper' ? no_('Çok hızlı') : B.is.length ? no_('Kanal dolu') : { ok: true, neden: '', fuze: null, pk: .8, t: 3, x: e.x, y: e.y, z: e.z, yol: [] }; }
if (S.sek < 360 && abs(wrap180(yonB(B, e) - B.hdg)) > S.sek / 2) return no_('Yön ters'); if (B.em === 0 && (S.radar || S.arama) && S.sinif !== 'omuz') return no_('Radar kapalı');
if (!RADAR.kopru() && !S.ag && !z.kay.includes(B.radarE) && !z.kay.includes(B.aramaE)) return no_('Radar görmüyor'); if (!z.atis) return no_('İz zayıf');
let en = null, ned = ''; for (const f of fuze ? [fuze] : B.sec !== 'oto' && S.fuze.includes(B.sec) ? [B.sec] : S.fuze) {
const F = ONL[f]; let t = 2 + d / F.v, a = z; for (let i = 0; i < 8; i++) { a = e.egri ? EGRI.at(e.egri, (e.et || 0) + t, {}) : { x: e.x, y: e.y, z: e.z }; const y = 2.2 + hypot(a.x - B.x, a.y, a.z - B.z) / (F.v * 1.05); t = i < 7 ? (t + y) / 2 : max(t, y); } const D = hypot(a.x - B.x, a.z - B.z), H = max(a.y - yer(a.x, a.z), 0), kal = e.egri ? e.egri.T - e.et : 999, sf = { balistik: F.bal, hiper: F.bal * .7, seyir: F.seyir, gemisavar: F.seyir * .9, bomba: F.seyir * .8, arh: F.seyir * .85, iha: F.iha, ucak: F.man, heli: 1 }[c]; const k = sf === undefined ? .6 : sf;
let n = ''; if (D > F.menzil || D > F.menzil * .96 && B.tr) n = 'Menzil dışı'; else if (D < F.min * .7 && H < F.min * .7) n = 'Çok yakın'; else if (a.y < F.irt[0] && H < F.irt[0] * .6) n = 'Çok alçak'; else if (a.y > F.irt[1]) n = 'Çok yüksek'; else if (k < .08) n = 'Bu hedefe uygun değil'; else if (t > kal - 1.2 && e.k === 'fuze') n = 'Yetişemez';
if (n) { ned = ned || n; continue; } const pk = clamp(F.pk * k * (1 - .28 * D / F.menzil) * (.82 + .18 * z.kal) * (B.tr ? .5 : { kolay: 1.12, orta: 1, gercek: .9 }[zor()] || 1) + B.skill * .02 + B.ekip.tec * .04 - B.ekip.yorgun * .07 + (B.tr ? 0 : KOM('pk', 0)), .05, .97); if (!en || pk > en.pk + .03) en = { ok: true, neden: '', fuze: f, pk, t, x: a.x, y: a.y, z: a.z, yol: [[B.x, yer(B.x, B.z), B.z], [(B.x + a.x) / 2, a.y * .7, (B.z + a.z) / 2], [a.x, a.y, a.z]] };
}
const dt = d; if (!en && topIcin(B, dt) && !['balistik', 'hiper'].includes(c)) en = { ok: true, neden: '', fuze: null, top: 1, pk: .7, t: 2, x: e.x, y: e.y, z: e.z, yol: [] }; if (!en) return no_(ned || (S.top ? 'Menzil dışı' : 'Menzil dışı')); if (!en.top && !B.rampa.some(r => r.dolu > 0 && r.e.alive)) return no_('Füze yok'); if (B.is.length >= max(1, S.kanal)) return no_('Kanal dolu'); return en;
}
const bedel = q => q.fuze ? ONL[q.fuze].fiyat : 60;
function oner(id) { const z = RADAR.iz(0).find(q => q.id === id), w = z ? 1 + z.tehdit / 45 : 1; return bat.filter(b => b.tr === 0 && b.durum !== 'yok' && b.S.sinif !== 'radar' && b.S.sinif !== 'sahte').map(B => Object.assign({ B }, cozum(B, id))).map(q => (q.not = q.ok ? q.pk * w * 1.6 - Math.log10(bedel(q)) * .24 : -1, q)).sort((a, b) => (b.ok - a.ok) || b.not - a.not); }
function agiz(e, i) { const o = { x: e.x, y: e.y + 4, z: e.z, dx: 0, dy: 1, dz: 0 }; try { if (typeof ARAC !== 'undefined' && ARAC.agiz) ARAC.agiz(e, i, o); } catch (x) { } return isFinite(o.x + o.y + o.z) ? o : { x: e.x, y: e.y + 4, z: e.z, dx: 0, dy: 1, dz: 0 }; }
function firlat(B, z, c, gec) {
const r = B.rampa.filter(q => q.e.alive && q.dolu > 0).sort((a, b) => b.dolu - a.dolu)[0]; if (!r) return null; const i = r.e.hucre.findIndex(v => v >= 1), e = r.e, F = ONL[c.fuze]; r.dolu--; if (i >= 0) { e.hucre[i] = 0; e.kapak[i] = 1; } B.atis++; B.son = W.t; say_(B); const pkz = W.rnd() < c.pk, f = mkE({ k: 'fuze', type: c.fuze, rol: 'onleme', ad: F.ad, tr: B.tr, by: B, hedef: z.e, r: 2, x: e.x, y: e.y + 4, z: e.z, yanma: 0, faz: 'cikis', isi: 0, t: 0, et: 0, bekle: gec, hi: max(0, i), ev: e, isabet: pkz, c }); B.is.length; UC.push(f); return f;
}
function kalk(f) {
const B = f.by, z = f.hedef, F = ONL[f.type], e = f.ev; if (!z || !z.alive || !e.alive) return false; const m = agiz(e, f.hi), T = max(2.5, f.c.t), a = z.egri ? EGRI.at(z.egri, z.et + T, {}) : { x: z.x + z.vx * T, y: z.y + z.vy * T, z: z.z + z.vz * T }, D = hypot(a.x - m.x, a.y - m.y, a.z - m.z), b = min(D * .3, 9000), S = f.isabet ? 0 : 1, sx = S * (W.rnd() - .5) * 260, sy = S * (70 + W.rnd() * 90);
f.egri = EGRI.yay([m.x, m.y, m.z], [m.x + m.dx * b, m.y + m.dy * b + b * .1, m.z + m.dz * b], [lerp(a.x, m.x, .3), lerp(a.y, m.y, .22) + D * .03, lerp(a.z, m.z, .3)], [a.x + sx, a.y + sy, a.z - sx], T, 1.32); f.x = m.x; f.y = m.y; f.z = m.z; f.vx = m.dx * 30; f.vy = m.dy * 30; f.vz = m.dz * 30; f.yanma = F.cikis === 'soguk' ? 0 : 1; e.ates = 0; W.add(f); BUS.emit('ates', { e: f, B, tr: B.tr }); return true;
}
function ates(B, id, o = {}) {
const c = cozum(B, id, o.fuze); if (!c.ok) return c.neden; const z = izOf(B, id); if (!c.fuze) { B.is.push({ iz: id, fz: [], t: 6, durum: B.S.lazer ? 'lazer' : 'top', z, x: c.x, y: c.y, z0: c.z, sarj: 0 }); ekle(z, B); if (B.S.lazer) BUS.emit('bat', { B, k: 'lazer' }); return true; }
const n = clamp(o.n || B.salvo || 1, 1, 2), fz = []; for (let i = 0; i < n; i++) { const f = firlat(B, z, c, .15 + i * 1.3); if (f) fz.push(f); } if (!fz.length) return 'Füze yok'; B.is.push({ iz: id, fz, t: c.t, durum: 'ucus', z, x: c.x, y: c.y, z0: c.z }); ekle(z, B); if (!B.muh) BUS.emit('bat', { B, k: 'bos' }); return true;
}
const ekle = (z, B) => { if (!z.hedefB.includes(B.id)) z.hedefB.push(B.id); }, cikar = (z, B) => { const i = z.hedefB.indexOf(B.id); if (i >= 0) z.hedefB.splice(i, 1); };
function dus(h, by, B, tam) { if (!h.alive) return; const d = { e: h, by, B, x: h.x, y: h.y, z: h.z, tam }; if (B) B.vur++; h.hp = 0; W.del(h); BUS.emit('onle', d); if (h.tr) BUS.emit('puan', { n: 100, txt: 'Vuruş' }); }
function ucur(dt) {
for (let i = UC.length - 1; i >= 0; i--) {
const f = UC[i]; if (f.bekle > 0) { if ((f.bekle -= dt) > 0) continue; if (!kalk(f)) { bitir(f, 'Hedef düştü'); UC.splice(i, 1); } continue; } if (f.del || !f.alive) { UC.splice(i, 1); continue; }
const F = ONL[f.type], h = f.hedef, son = EGRI.tas(f, dt), T = (f.hk = max(1, f.h / F.v / 1.1), f.egri.T), u = f.et / T; f.yanma = f.et > (F.cikis === 'soguk' ? .9 : 0) && f.et < max(2.5, min(F.tyan, T * .62)) ? 1 : 0; f.faz = f.et < 1.2 ? 'cikis' : f.yanma ? 'yakit' : u > .85 ? 'son' : 'ara'; if (!h.alive && u < .97 && !f.bos) { f.bos = 1; }
if (f.bos && f.et > 3 && W.rnd() < dt * .8) { BUS.emit('boom', { kind: 'kucuk', x: f.x, y: f.y, z: f.z, size: .6 }); W.del(f); UC.splice(i, 1); bitir(f); continue; }
if (son) { UC.splice(i, 1); if (h.alive && f.isabet) dus(h, f, f.by, W.rnd() < .85 ? 1 : 0); else if (h.alive) BUS.emit('kacti', { e: h, by: f, B: f.by, neden: ['hedef son anda döndü', 'füze yanından geçti', 'yem araya girdi'][W.rnd() * 3 | 0] }); W.del(f); bitir(f); }
}
}
function bitir(f) { const B = f.by; for (let i = B.is.length - 1; i >= 0; i--) { const s = B.is[i], k = s.fz.indexOf(f); if (k >= 0) { s.fz.splice(k, 1); if (!s.fz.length) { B.is.splice(i, 1); cikar(s.z, B); } } } }
function mermi(e, h, n, S, ex) { const o = agiz(e, 0), D = hypot(h.x - o.x, h.y - o.y, h.z - o.z) || 1, t = D / S.v, a = h.egri ? EGRI.at(h.egri, h.et + t, {}) : h; if (typeof FX === 'undefined' || !FX.tracer) return; for (let i = 0; i < n; i++) { const s = D * (ex || .008), X = a.x + (Math.random() - .5) * s - o.x, Y = a.y + (Math.random() - .5) * s - o.y, Z = a.z + (Math.random() - .5) * s - o.z, l = hypot(X, Y, Z) || 1; FX.tracer(o.x + X / l * 2, o.y + Y / l * 2, o.z + Z / l * 2, X / l * S.v, Y / l * S.v, Z / l * S.v, { t: t * (1 + Math.random() * .06), tr: e.tr, pat: S.parca ? .8 : 0, big: S.cap > 32 }); } if (FX.muzzle) FX.muzzle(o.x, o.y, o.z, 1, (a.x - o.x) / D, (a.y - o.y) / D, (a.z - o.z) / D); e.ates = 0; }
const cevir = (e, a, el, dt, v = 70) => { const n = e.namlu, d = wrap180(a - n[0]); n[0] = wrap360(n[0] + clamp(d, -v * dt, v * dt)); n[1] += clamp(el - n[1], -v * dt, v * dt); return abs(d) < 5; };
function yakin(B, s, dt) {
const h = s.z.e; s.t = max(.5, s.t - dt); if (!h.alive) return true; const d = dist(h, B.rampa[0].e), L = B.S.lazer, R = L ? L.menzil : B.S.top.menzil; if (d > R * 1.7 || B.durum !== 'hazir') return true; const a = yonB(B, h), el = Math.asin(clamp((h.y - B.rampa[0].e.y) / max(d, 1), -1, 1)) * R2D; let tam = false; for (const r of B.rampa) if (r.e.alive && api.elle.on && api.elle.on.e === r.e) return true; else if (r.e.alive) tam = cevir(r.e, a, el, dt) || tam; if (!tam || d > R) return false;
if (L) { if (B.isi > .98) return false; B.isi = min(1, B.isi + dt * .13); const e = B.rampa[0].e; s.sarj += dt * (h.k === 'jet' ? .1 : h.sinif0 === 'iha' ? .42 : .22); if (typeof FX !== 'undefined' && FX.lazer) { const o = agiz(e, 0); FX.lazer(o.x, o.y, o.z, h.x, h.y, h.z, .8, h); } if (s.sarj >= 1) { B.atis++; dus(h, 'lazer', B, 1); return true; } return false; }
s.a = (s.a || 0) - dt; if (s.a <= 0) { s.a = .5; if (B.mer <= 0) return true; const e = B.rampa.filter(r => r.e.alive); if (!e.length) return true; for (const r of e) { mermi(r.e, h, 5, B.S.top); B.mer = max(0, B.mer - (B.S.top.cap > 32 ? 9 : 30)); } if (!s.bas) { s.bas = 1; B.atis++; BUS.emit('ates', { e: e[0].e, B, tr: B.tr, top: 1 }); } say_(B); if (W.rnd() < (h.sinif0 === 'iha' ? .34 : h.k === 'jet' ? .1 : .16) * (1.2 - d / R)) { dus(h, 'top', B, 1); return true; } } return false;
}
const SURE = () => zor() === 'gercek' ? 1 : zor() === 'orta' ? .7 : .45;
const ARIZA = [['Jeneratör durdu', 1, 34], ['Radar soğutması ısındı', 1, 26], ['Yükleme vinci sıkıştı', 0, 40], ['Veri kablosu koptu', 1, 22], ['Hidrolik basıncı düştü', 0, 38]];
function arizaVer(B, i = W.rnd() * ARIZA.length | 0) {
if (B.ariza || B.durum !== 'hazir') return false;
const q = ARIZA[B.S.top || B.S.sinif === 'omuz' ? (B.S.sinif === 'omuz' ? 3 : i % 2 * 4) : i], T = q[2] * (zor() === 'kolay' ? .6 : 1);
B.ariza = { ad: q[0], dur: q[1], T, kalan: T, usta: 0 };
BUS.emit('bat', { B, k: 'ariza' });
BUS.emit('radio', { who: 'b', ad: B.ad, txt: q[0] + ', ekip bakıyor.', pr: 2 });
return true;
}
function onar(B) { if (!B.ariza) return 'Arıza yok'; if (B.ariza.usta) return 'Bakım ekibi zaten başında'; B.ariza.usta = 1; BUS.emit('bat', { B, k: 'onarim' }); return true; }
function ekipTik(B, dt) {
const E = B.ekip, is = typeof DUSMAN !== 'undefined' && DUSMAN.aktif;
E.yorgun = clamp(E.yorgun + (is ? dt / 420 * (1 - E.tec * .5) * (B.tr ? 1 : KOM('yorgun', 1)) : -dt / 60), 0, 1);
if (B.ariza && (B.ariza.kalan -= dt * (B.ariza.usta ? 2.4 : 1) * (B.tr ? 1 : KOM('onarHiz', 1))) <= 0) { B.ariza = null; BUS.emit('bat', { B, k: 'onarildi' }); BUS.emit('radio', { who: 'b', ad: B.ad, txt: 'Arıza giderildi, yeniden hazırız.', pr: 1 }); }
if (B.tr || B.ariza || !is || W.t < 40) return;
if (W.rnd() < dt * { kolay: .00025, orta: .0007, gercek: .0013 }[zor()] * (1 + E.yorgun * 2) * (B.isi > .8 ? 3 : 1) * KOM('ariza', 1)) arizaVer(B);
}
function tasi(B, x, z, hdg = B.hdg) { if (B.durum !== 'hazir') return 'Batarya şu an taşınamaz'; if (GEO.h(x, z) < 1 || GEO.water(x, z)) return 'Su üstüne kurulamaz'; if (B.ariza) return 'Önce arıza giderilsin'; if (api.elle.on && api.elle.on.B === B) api.elle.kapat(); B.durum = 'topla'; B.p = 0; B.git = [x, z, hdg]; for (let i = B.is.length - 1; i >= 0; i--) if (B.is[i].durum !== 'ucus') { cikar(B.is[i].z, B); B.is.splice(i, 1); } /* its mark is free for the others */ BUS.emit('bat', { B, k: 'yol' }); return true; }
function yerlestir(B, x, z, hdg = B.hdg) { B.x = x; B.z = z; B.hdg = hdg; const T = B.birim; const y = { S: B.S }; for (const e of T) { const a = hdg * D2R; e.x = x + cos(a) * e.dx + sin(a) * e.df; e.z = z + sin(a) * e.dx - cos(a) * e.df; e.y = yer(e.x, e.z); e.hdg = hdg; e.namlu[0] = hdg; Q.hpr(hdg, 0, 0, e.q); } return B; }
function hareket(B, dt) {
if (B.durum === 'topla') { B.p += dt / (B.S.topla * SURE() * .6); for (const e of B.birim) e.kur = max(0, 1 - B.p); if (B.p >= 1) { B.durum = 'yol'; const [x, z, h] = B.git, d = hypot(x - B.x, z - B.z); B.yolT = clamp(d / 22, 4, 45); B.p = 0; for (const e of B.birim) { const a = h * D2R; e.y0 = [e.x, e.z]; e.y1 = [x + cos(a) * e.dx + sin(a) * e.df, z + sin(a) * e.dx - cos(a) * e.df]; } } }
else if (B.durum === 'yol') { B.p = min(1, B.p + dt / B.yolT); const u = B.p, k = u * u * (3 - 2 * u); for (const e of B.birim) { if (!e.alive) continue; const X = lerp(e.y0[0], e.y1[0], k), Z = lerp(e.y0[1], e.y1[1], k), dx = X - e.x, dz = Z - e.z, l = hypot(dx, dz); e.hiz = min(24, l / max(dt, .001)); if (l > .01) { const h = atan2(dx, -dz) * R2D; e.hdg = wrap360(h); Q.hpr(h, 0, 0, e.q); } e.x = X; e.z = Z; e.y = yer(X, Z); } if (B.p >= 1) { const [x, z, h] = B.git; for (const e of B.birim) e.hiz = 0; yerlestir(B, x, z, h); B.durum = 'kur'; B.p = 0; } }
else if (B.durum === 'kur') { B.p += dt / (B.S.kur * SURE() * .6); for (const e of B.birim) e.kur = min(1, B.p); if (B.p >= 1) { B.durum = 'hazir'; B.p = 1; for (const e of B.birim) e.kur = 1; BUS.emit('bat', { B, k: 'hazir' }); } }
}
function doldur(B) { if (B.durum !== 'hazir') return 'Önce kurulsun'; if (B.S.top && B.mer < B.S.top.mer * B.S.rampa * .9 && !B.topD) { B.topD = 12; return true; } const r = B.rampa.filter(q => q.e.alive && q.dolu < q.max && !q.dol)[0]; if (!r) return B.rampa.some(q => q.dol) ? 'Yükleme sürüyor' : 'Rampalar dolu'; if (B.yedek <= 0) return 'Yedek füze kalmadı'; r.dol = .001; return true; }
function yukle(B, dt) { if (B.topD) { if ((B.topD -= dt) <= 0) { B.topD = 0; B.mer = B.S.top.mer * B.S.rampa; say_(B); BUS.emit('bat', { B, k: 'doldu' }); } } for (const r of B.rampa) if (r.dol && !(B.ariza && !B.ariza.dur)) { r.dol += dt / (B.S.dolum * SURE() * .6 * (B.tr ? 1 : KOM('dolum', 1)) * (1.12 - B.ekip.tec * .24 + B.ekip.yorgun * .25)); const i = r.e.hucre.findIndex(v => v < 1); if (i >= 0) r.e.hucre[i] = clamp(r.dol, 0, .95); if (r.dol >= 1) { r.dol = 0; const n = min(r.max - r.dolu, B.yedek); B.yedek -= n; r.dolu += n; let k = r.dolu; for (let j = 0; j < r.e.hucre.length; j++) { r.e.hucre[j] = k-- > 0 ? 1 : 0; r.e.kapak[j] = 0; } say_(B); BUS.emit('bat', { B, k: 'doldu' }); } } }
function kendi(B) {
if (B.kural === 'tut' || api.elle.on && api.elle.on.B === B) return; const L = RADAR.iz(B.tr), acil = B.kural === 'siki', ucuz = bat.some(b => b.tr === B.tr && b.durum === 'hazir' && (b.S.top || b.S.lazer)); let en = null; if (acil && (B.tr || zor() !== 'kolay')) return;
for (const z of L) { if (z.sinif === 'dost' || !z.atis || z.hedefB.length || B.tr && z.e.deneyen && z.e.deneyen[B.grp || B.id]) continue; /* the other side tries each missile once per place */ const pah = B.S.sinif === 'uzun' || B.S.sinif === 'ust'; if (pah && (z.sinif === 'iha' || z.sinif === 'bilinmeyen')) continue; if (acil && !(z.varis && z.varis.t < 34)) continue; if (B.S.sinif === 'orta' && z.sinif === 'iha' && ucuz && z.varis && z.varis.t > 38) continue; /* leave the cheap ones to the guns */ const c = cozum(B, z.id); if (!c.ok || c.pk < .28) continue; if (!en || z.tehdit > en.z.tehdit) en = { z, c }; }
const at = en && ates(B, en.z.id, { n: B.salvo }) === true; if (at && B.tr) (en.z.e.deneyen = en.z.e.deneyen || {})[B.grp || B.id] = 1; if (at && acil && (W.t < tO || W.t - tO > 25)) { tO = W.t; BUS.emit('radio', { who: 'k', ad: B.ad, txt: 'Süre doluyordu, ateş açtık komutanım.', pr: 1 }); }
}
function vur(x, z, pts, R, tr, by) { for (const B of bat) { if (B.tr === tr || B.durum === 'yok') continue; let v = 0; for (const e of B.birim) { if (!e.alive) continue; const d = hypot(e.x - x, e.z - z); if (d > R * 1.5) continue; e.hp -= pts / e.hpMax * (1.15 - d / R / 1.5) * .7 * (B.tr ? 1 : KOM('bathasar', 1)); e.hasar = clamp(1 - e.hp, 0, 1); v = 1; if (e.hp <= 0) { e.alive = false; e.dus = 1; e.em = 0; e.hasar = 1; BUS.emit('yok', { e, by }); } else BUS.emit('vuruldu', { e, by }); } if (!v) continue; say_(B); if (B.radarE && !B.radarE.alive && B.S.sinif !== 'omuz') B.em = 0; const n = B.birim.filter(e => e.alive).length; BUS.emit('bat', { B, k: 'vuruldu' }); if (!B.rampa.some(r => r.e.alive) && (B.S.rampa || !n)) { B.durum = 'yok'; for (const s of B.is) cikar(s.z, B); B.is.length = 0; if (api.elle.on && api.elle.on.B === B) api.elle.kapat(); } } }
const nerede = (o, h) => { const X = h.x - o.x, Y = h.y - o.y, Z = h.z - o.z, d = hypot(X, Y, Z) || 1; return { az: wrap360(atan2(X, -Z) * R2D), el: Math.asin(clamp(Y / d, -1, 1)) * R2D, d }; };
const elle = {
on: null, bas: 0, tk: 0, oto: 0,
ac(X) { const B = X && X.S ? X : X && X.B; if (!B || !B.S.elle) return 'Bu bataryada nişancı koltuğu yok'; if (B.durum !== 'hazir') return 'Batarya hazır değil'; const r = B.rampa.find(q => q.e.alive); if (!r) return 'Araç vurulmuş'; const e = r.e; let g = null; try { g = ARAC.goz && ARAC.goz(e); } catch (x) { } const o = { B, e, tip: B.S.elle, x: g ? g.x : e.x, y: (g ? g.y : e.y + 3.2), z: g ? g.z : e.z, az: B.hdg, el: 12, zoom: 1, izgara: null, isi: 0, kalan: 0, kilit: 0, ton: 0, hedef: null, d: 0, ates: false, sarj: 0 }; this.on = o; this.bas = this.oto = 0; this.sonraki(); if (o.hedef) { const n = nerede(o, o.hedef); o.az = n.az - 6; o.el = clamp(n.el - 2, 0, 80); } return true; },
kapat() { if (this.on) this.on.ates = false; this.on = null; this.bas = 0; }, nisan(a, l) { const o = this.on; if (o) { o.az = wrap360(o.az + a); o.el = clamp(o.el + l, -4, 86); } }, tetik(b) { const o = this.on; this.bas = b ? 1 : 0; if (o && b && o.tip === 'omuz') this.birak(); }, kilitle() { this.oto = 1.2; return !!(this.on && this.on.hedef); }, yakinlas(y) { const o = this.on; if (o) o.zoom = o.zoom >= 8 && y > 0 ? 1 : clamp(o.zoom * (y > 0 ? 2 : .5), 1, 8); },
adaylar() { const o = this.on; return W.list.filter(e => e.alive && e.tr === 1 && (e.k === 'fuze' && e.rol === 'taarruz' || e.k === 'jet' || e.k === 'heli' || e.k === 'iha') && dist(e, o) < 26000 && e.sinif0 !== 'balistik').sort((a, b) => dist(a, o) - dist(b, o)); },
sonraki() { const o = this.on; if (!o) return; const L = this.adaylar(), i = L.indexOf(o.hedef); o.hedef = L.length ? L[(i + 1) % L.length] : null; o.kilit = 0; o.sarj = 0; this.oto = zor() === 'kolay' ? .7 : 0; },
birak() { const o = this.on, h = o.hedef; if (!h || o.kilit < .98) { say('Kilit sesi kesintisiz olunca bırak', 'uyari'); return; } if (o.d > ONL[o.B.S.fuze[0]].menzil) { say('Hedef uzakta, biraz bekle', 'uyari'); return; } const r = o.B.rampa.find(q => q.e === o.e && q.dolu > 0) || o.B.rampa.find(q => q.dolu > 0 && q.e.alive); if (!r) { say('Tüpler boş', 'uyari'); return; } const F = o.B.S.fuze[0], c = { fuze: F, pk: .93, t: 1 + o.d / ONL[F].v * 1.3 }, z = RADAR.iz(0).find(q => q.e === h) || { e: h, hedefB: [], id: h.id }, f = firlat(o.B, z, c, .05); if (f) { o.B.is.push({ iz: z.id, fz: [f], t: c.t, durum: 'ucus', z }); ekle(z, o.B); o.kilit = 0; } },
tick(dt) {
const o = this.on; if (!o) return; const B = o.B, S = B.S; if (!o.e.alive || B.durum !== 'hazir') { this.kapat(); return; } if (!o.hedef || !o.hedef.alive) this.sonraki(); const h = o.hedef; o.e.namlu[0] = o.az; o.e.namlu[1] = max(0, o.el); if (this.bas === 0) o.ates = false; o.kalan = o.tip === 'top' ? B.mer : o.tip === 'omuz' ? B.muh : 1; let A = 99, n = null; if (h) { n = nerede(o, h); o.d = n.d; let m = n; if (o.tip === 'top') { const a = h.egri ? EGRI.at(h.egri, h.et + n.d / S.top.v, {}) : h; m = nerede(o, a); o.izgara = { az: m.az, el: m.el, ok: false }; } const da = wrap180(m.az - o.az) * cos(o.el * D2R), de = m.el - o.el; A = hypot(da, de); const yar = zor() === 'kolay' ? 1 : zor() === 'orta' ? .5 : .15; this.oto = max(0, this.oto - dt); if (this.oto > 0 || A < 5 * yar) { const k = min(1, dt * (this.oto > 0 ? 5 : 1.6 * yar)); o.az = wrap360(o.az + wrap180(m.az - o.az) * k); o.el += de * k; } if (o.izgara) o.izgara.ok = A < 1.6 && n.d < S.top.menzil; } else { o.izgara = null; o.d = 0; }
if (o.tip === 'top') { o.isi = clamp(o.isi + (this.bas && B.mer > 0 && !this.sic ? .14 : -.22) * dt, 0, 1); if (o.isi >= 1) this.sic = 1; if (o.isi < .5) this.sic = 0; o.ates = !!this.bas && B.mer > 0 && !this.sic; if (o.ates && (this.tk -= dt) <= 0) { this.tk = .11; B.mer = max(0, B.mer - 2); say_(B); const u = agiz(o.e, 0), a = o.az * D2R, l = o.el * D2R, v = S.top.v, j = () => (Math.random() - .5) * 9; if (typeof FX !== 'undefined' && FX.tracer) { FX.tracer(u.x, u.y, u.z, sin(a) * cos(l) * v + j(), sin(l) * v + j(), -cos(a) * cos(l) * v + j(), { t: h ? clamp(n.d / v, .2, 4) : 3.5, tr: 0, pat: S.top.parca ? .8 : 0, big: 1 }); if (FX.muzzle) FX.muzzle(u.x, u.y, u.z, 1, sin(a) * cos(l), sin(l), -cos(a) * cos(l)); } o.e.ates = 0; if (h && n.d < S.top.menzil * 1.1 && W.rnd() < .13 * sstep(2.6, .4, A) * (1.3 - n.d / S.top.menzil)) dus(h, 'top', B, 1); } }
else if (o.tip === 'omuz') { const F = ONL[S.fuze[0]], y = h && n.d < F.menzil * 1.6 ? sstep(9, .8, A) : 0; o.ton += (y - o.ton) * min(1, dt * 5); o.kilit = clamp(o.kilit + (A < 3.2 && y ? dt / (zor() === 'kolay' ? 1.1 : 1.9) : -dt * .9), 0, 1); o.ates = o.kalan > 0; }
else { o.isi = clamp(o.isi + (this.bas && !this.sic ? .1 : -.16) * dt, 0, 1); if (o.isi >= 1) this.sic = 1; if (o.isi < .45) this.sic = 0; o.ates = !!this.bas && !this.sic; const u = o.ates && agiz(o.e, 0); if (h && o.ates && A < 1.3 && n.d < S.lazer.menzil * 1.25) { o.sarj = min(1, o.sarj + dt * (h.sinif0 === 'iha' ? .5 : .25)); if (FX.lazer) FX.lazer(u.x, u.y, u.z, h.x, h.y, h.z, 1, h); if (o.sarj >= 1) { o.sarj = 0; dus(h, 'lazer', B, 1); } } else { o.sarj = max(0, o.sarj - dt * .4); if (o.ates && FX.lazer) { const a = o.az * D2R, l = o.el * D2R; FX.lazer(u.x, u.y, u.z, u.x + sin(a) * cos(l) * 5000, u.y + sin(l) * 5000, u.z - cos(a) * cos(l) * 5000, .7, null); } } }
}
};
const api = {
bat, elle, kur, kuru, arizaVer, onar, cozum, oner, ates, tasi, yerlestir, doldur, vur, kural(B, k) { B.kural = k; }, yayin(B, on) { if (!B.radarE && !B.aramaE) return 'Radarı yok'; B.em = on ? 1 : 0; for (const e of [B.radarE, B.aramaE]) if (e) e.em = B.em; BUS.emit('bat', { B, k: on ? 'yayin' : 'sus' }); return true; }, don(B, h) { if (B.durum !== 'hazir') return 'Batarya hazır değil'; B.donH = h; return true; }, iptal: () => 'Füze geri çağrılamaz', zarf(B, f) { const F = ONL[f || B.S.fuze[0]]; return F ? { r: F.menzil, rmin: F.min, h0: F.irt[0], h1: F.irt[1] } : { r: B.S.top ? B.S.top.menzil : B.S.lazer ? B.S.lazer.menzil : 0, rmin: 0, h0: 0, h1: 3000 }; },
clear() { elle.kapat(); bat.length = UC.length = 0; no = 1; tO = -99; },
tick(dt) {
ucur(dt); for (const B of bat) { if (B.durum === 'yok') continue; B.t -= dt; ekipTik(B, dt); for (const e of B.birim) { e.ates += dt; if (e.em && e.alive && e.rdr) e.don = (e.don + dt * 360 / max(1.5, RDR[e.rdr].tur)) % 360; if (e.ates > 4) for (let i = 0; i < e.kapak.length; i++) if (e.kapak[i] > 0) e.kapak[i] = max(0, e.kapak[i] - dt); } if (B.durum !== 'hazir') { hareket(B, dt); continue; } yukle(B, dt); if (B.S.lazer) B.isi = max(0, B.isi - dt * .05);
if (B.donH !== undefined) { const d = wrap180(B.donH - B.hdg), k = clamp(d, -14 * dt, 14 * dt); B.hdg = wrap360(B.hdg + k); for (const e of B.birim) { e.hdg = B.hdg; e.namlu[0] = B.hdg; Q.hpr(B.hdg, 0, 0, e.q); } if (abs(d) < .1) delete B.donH; }
for (let i = B.is.length - 1; i >= 0; i--) { const s = B.is[i]; if (s.durum === 'ucus') { s.t = max(0, s.t - dt); continue; } if (yakin(B, s, dt)) { B.is.splice(i, 1); cikar(s.z, B); } }
const f = B.S.sinif === 'kisa' || B.S.sinif === 'omuz' ? B.is.find(s => s.durum === 'ucus' && s.z.e.alive) : null; if (f) for (const r of B.rampa) if (r.e.alive) cevir(r.e, yonB(B, f.z.e), clamp(Math.atan2(f.z.e.y - r.e.y, hypot(f.z.e.x - B.x, f.z.e.z - B.z)) * R2D, 12, 70), dt);
if (B.t <= 0) { B.t = .5 + W.rnd() * .5; kendi(B); if (B.S.hucre && B.yedek > 0 && B.muh < B.S.rampa * B.S.hucre * .5 && (B.tr || zor() === 'kolay')) doldur(B); else if (B.S.top && B.mer < 80) doldur(B); } } elle.tick(dt);
}
}; return api;
})();