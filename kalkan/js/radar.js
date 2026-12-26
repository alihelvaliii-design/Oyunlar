'use strict';
const RADAR = (() => {
const L = [[], []], H = [new Map(), new Map()], KC = new Map(), kar = [], AT = [60, 250, 1000, 4000, 15000], FF = { iha: .34, seyir: .42, gemisavar: .4, arh: .5, bomba: .3, balistik: 1, hiper: .9, ucak: 1, heli: .6, dost: 1 }, GIZLI = { j20: .4, j35: .42, su57: .45, f22: .35, f35: .38, kaan: .4 };
let no = 101, t0 = 0, butce = 0, sabit = null;
const sinifOf = e => e.k === 'fuze' ? ({ balistik: 'balistik', hiper: 'hiper', seyir: 'seyir', gemi: 'gemisavar', arh: 'arh', iha: 'iha', bomba: 'bomba' })[(TAR[e.type] || {}).tur] || 'bilinmeyen' : e.k === 'jet' ? 'ucak' : e.k;
const yer = (x, z) => Math.max(0, GEO.hz ? GEO.hz(x, z) : GEO.h(x, z));
function kapsama(r, alt = 1000) {
const F = RDR[r.rdr || r.key]; if (!F) return null; const A = AT.reduce((a, b) => Math.abs(b - alt) < Math.abs(a - alt) ? b : a), k = Math.round(r.x / 100) + '|' + Math.round(r.z / 100) + '|' + (r.rdr || r.key) + '|' + A + (F.sek < 360 ? '|' + Math.round((r.hdg || 0) / 4) : ''); let a = KC.get(k); if (a) return a;
let j = IS.get(k);
if (!j) { if (KC.size > 260) KC.clear(); j = { k, r: { x: r.x, z: r.z, hdg: r.hdg || 0 }, F, A, a: new Float32Array(180), i: 0, h0: yer(r.x, r.z) + Math.max(6, F.direk) }; IS.set(k, j); }
if (butce-- > 0 || W.t <= .1) isin(j, 180);
return j.i >= 180 ? j.a : null;
}
const IS = new Map();
function isin(j, n) {
const { F, A, r, a, h0 } = j;
for (; j.i < 180 && n > 0; j.i++, n--) {
const i = j.i;
if (F.sek < 360 && Math.abs(wrap180(i * 2 - r.hdg)) > F.sek / 2) continue;
const s = Math.sin(i * 2 * D2R), c = -Math.cos(i * 2 * D2R); let en = -1, m = 0;
for (let d = 500; d <= F.menzil; d *= 1.07) { const g = yer(r.x + s * d, r.z + c * d) - h0 - d * d / 1.7e7; if ((g + A) / d > en) m = d; else if (d > m * 1.5) break; if (g / d > en) en = g / d; }
a[i] = m;
}
if (j.i >= 180) { KC.set(j.k, a); IS.delete(j.k); }
}
function isler() { const t = performance.now(); for (const j of IS.values()) { while (j.i < 180 && performance.now() - t < 3) isin(j, 1); if (performance.now() - t >= 3) return; } }
const yon = (a, b) => wrap360(Math.atan2(b.x - a.x, a.z - b.z) * R2D);
function gor(r, e) {
const F = RDR[r.rdr]; if (!F || !F.menzil) return 0; const d = Math.hypot(e.x - r.x, e.z - r.z), b = yon(r, e), s = e.sinif0 || (e.sinif0 = sinifOf(e)); let f = FF[s] || 1; const g = GIZLI[e.type]; if (g) f = Math.max(g, F.giz * .85); let R = F.menzil * f;
for (const k of kar) if (k.rE === r && Math.abs(wrap180(b - k.brg)) < 14) R *= 1 - k.guc * .5; if (d > R) return 0; if (F.sek < 360 && Math.abs(wrap180(b - (r.hdg || 0))) > F.sek / 2) return 0;
const alt = e.y - yer(e.x, e.z); if (alt < 25000) { const a = kapsama(r, alt); if (a && d > a[Math.round(b / 2) % 180] * 1.02) return 0; } return clamp(R / d * .8, .4, 3);
}
function sabitler() { if (sabit) return sabit; sabit = [[], []]; for (const k in YER) { const y = YER[k]; if (y.k === 'radar' || y.k === 'komuta' && y.u === 'vatan') sabit[y.u === 'vatan' ? 0 : 1].push({ yer: k, x: y.x, y: yer(y.x, y.z), z: y.z, rdr: y.k === 'radar' ? 'alp300' : 'kalkan', hdg: 0, em: 1, alive: true, sabit: 1 }); } return sabit; }
const kopru = () => typeof UI === 'undefined' || !UI.opt || UI.opt.zorluk !== 'gercek' || OPS.S && OPS.S.kopru;
function algilar(tr) { const o = sabitler()[tr].filter(r => !(typeof TAARRUZ !== 'undefined' && TAARRUZ.yikik && TAARRUZ.yikik(r.yer))); for (const B of SAVUN.bat) { if (B.tr !== tr || !B.em || B.durum !== 'hazir') continue; for (const r of [B.radarE, B.aramaE]) if (r && r.alive && r.rdr && RDR[r.rdr].menzil) o.push(r); } return o; }
function bak(tr) {
const A = algilar(tr), M = H[tr], now = W.t; for (const e of W.list) {
if (!e.alive || e.tr === tr || e.tr === 2 || e.devriye || !(e.k === 'jet' || e.k === 'heli' || e.k === 'iha' || e.k === 'fuze' && e.rol === 'taarruz')) continue; if (e.type === 'yem' && e.t > 9) continue; let g = 0; const kay = []; for (const r of A) { const s = gor(r, e); if (s) { kay.push(r); if (s > g) g = s; } }
if (!kay.length && Math.random() < .25) for (const B of SAVUN.bat) if (B.tr === tr && B.durum === 'hazir' && Math.hypot(B.x - e.x, B.y - e.y, B.z - e.z) < 7000) { g = .5; kay.push(B.birim[0]); break; } // eyes and ears of the crews
let z = M.get(e.id); if (!g) continue; if (!z) { const F = TAR[e.type]; z = { id: e.id, no: 'T' + no++, x: e.x, y: e.y, z: e.z, vx: 0, vy: 0, vz: 0, h: 0, hdg: 0, sinif: 'bilinmeyen', guven: .1, tip: '', kal: .2, taze: 0, kay, atis: false, varis: null, tehdit: 20, hedefB: [], e, ilk: now, son: now, sap: Math.random() * 7, F }; M.set(e.id, z); L[tr].push(z); BUS.emit(tr ? 'iz1' : 'iz', { id: z.id, k: 'yeni' }); }
z.kay = kay; z.son = now; z.g = g; z.guven = Math.min(1, z.guven + .16 * g); z.kal = Math.min(1, .3 + g * .35); if (z.sinif === 'bilinmeyen' && z.guven > .42) { z.sinif = e.sinif0; if (!tr) BUS.emit('iz', { id: z.id, k: 'sinif' }); } if (z.guven > .8) z.tip = z.F ? z.F.ad : e.ad || '';
}
for (let i = L[tr].length - 1; i >= 0; i--) { const z = L[tr][i]; if (!z.e.alive || now - z.son > 9) { L[tr].splice(i, 1); M.delete(z.id); if (!tr) BUS.emit('iz', { id: z.id, k: 'kayip' }); } }
}
const TB = { hiper: 88, balistik: 84, arh: 78, gemisavar: 72, seyir: 62, bomba: 60, ucak: 40, iha: 34, heli: 30, bilinmeyen: 25 };
function izle(tr, dt) {
for (const z of L[tr]) { const e = z.e, s = (1 - z.kal) * 220; z.taze = W.t - z.son; if (z.taze < 2.5) { z.x = e.x + Math.sin(W.t * 1.3 + z.sap) * s; z.y = Math.max(1, e.y + Math.sin(W.t * .9 + z.sap * 2) * s * .4); z.z = e.z + Math.cos(W.t * 1.1 + z.sap) * s; z.vx = e.vx; z.vy = e.vy; z.vz = e.vz; } else { z.x += z.vx * dt; z.y += z.vy * dt; z.z += z.vz * dt; } z.h = Math.hypot(z.vx, z.vy, z.vz); z.hdg = e.hdg || 0; z.atis = z.guven > .35 && z.taze < 4;
if (e.hx !== undefined && e.egri && e.k === 'fuze' && z.guven > .4) { const t = Math.max(0, e.egri.T - e.et), v = z.varis || (z.varis = { x: 0, z: 0, t: 0, cep: 0, r: 0, ad: e.had || '', yer: e.hyer || null }); v.cep = v.r = 150 + t * (1.4 - z.guven) * 22; v.x = e.hx + Math.sin(z.sap) * v.cep * .4; v.z = e.hz + Math.cos(z.sap) * v.cep * .4; v.t = t; }
z.tehdit = clamp((TB[z.sinif] || 25) + (z.varis ? 16 * (1 - Math.min(1, z.varis.t / 120)) + (e.honem || 0) * 2 : 0), 0, 100); }
}
const api = {
kar, iz: (tr = 0) => L[tr], gor, kapsama, kapsamaHazir: () => true, menzil(r, b, alt) { const a = kapsama(r, alt || 1000); return a ? a[Math.round(wrap360(b) / 2) % 180] : 0; },
ping(r) { const F = RDR[r.rdr]; if (!F) return 0; const p = W.t / F.tur % 1; return F.sek >= 360 ? p * 360 : wrap360((r.hdg || 0) - F.sek / 2 + (p < .5 ? p * 2 : 2 - p * 2) * F.sek); },
ufuk: () => 40000, gurultu: 0, yayin(E, on) { E.em = on ? 1 : 0; }, sinifOf, yer, kopru,
isit() { const o = sabitler(), L = [...o[0]], t = Date.now(); for (const B of SAVUN.bat) if (!B.tr) for (const r of [B.radarE, B.aramaE]) if (r && r.rdr && RDR[r.rdr].menzil) L.push(r); for (const A of [250, 4000, 1000, 60]) for (const r of L) { if (Date.now() - t > 6000) return; butce = 1; kapsama(r, A); } },
clear() { L[0].length = L[1].length = 0; H[0].clear(); H[1].clear(); KC.clear(); IS.clear(); kar.length = 0; no = 101; t0 = 0; butce = 0; },
tick(dt) {
butce = 0; isler(); if ((t0 -= dt) <= 0) { t0 = .5; const k0 = kar.length; kar.length = 0; for (const e of W.list) if (e.alive && e.karis) for (const r of algilar(e.tr ? 0 : 1)) { const d = Math.hypot(e.x - r.x, e.z - r.z); if (!r.sabit && d < 140000) kar.push({ rE: r, brg: yon(r, e), guc: clamp(1.3 - d / 140000, .2, .9) * (1 - RDR[r.rdr].ec * .5), w: 7 }); } if (!k0 !== !kar.length) BUS.emit('karis', { on: !!kar.length, brg: kar[0] && kar[0].brg }); bak(0); bak(1); }
izle(0, dt); izle(1, dt);
}
}; return api;
})();