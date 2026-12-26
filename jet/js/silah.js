'use strict';
const SILAH = (() => {
const YAR = {
kolay:  { vur: 1.45, al: .34, fv: .74, fg: .62, fk: 2, ara: 6.5, bas: 11, yer: 2, nef: 26, flak: 2.6, ryi: .72, koni: 1.5, kil: 1.7, mik: 5, sac: .6, don: 1.35, fis: 1.2, iz: 2, oto: true, uclu: 2.6 },
orta:   { vur: 1.12, al: .56, fv: .9, fg: .76, fk: 3, ara: 4, bas: 8, yer: 4, nef: 16, flak: 1.6, ryi: .82, koni: 1.18, kil: 1.25, mik: 1.8, sac: .85, don: 1.12, fis: 1.12, iz: 1.3, oto: false, uclu: 1.5 },
gercek: { vur: 1, al: .8, fv: 1, fg: 1, fk: 4, ara: 2, bas: 5, yer: 12, nef: 9, flak: 1, ryi: .9, koni: 1, kil: 1, mik: 0, sac: 1, don: 1, fis: 1, iz: 1, oto: false, uclu: 1 }
};
const EK = {
isi:      { yan: 2.6, c: 1.25e-4, fov: 48, ucus: 'hava' },
radar:    { yan: 5.5, c: 6.2e-5, fov: 58, akt: 9000, ucus: 'hava', kav: .05 },
uzun:     { yan: 9, c: 4.2e-5, fov: 58, akt: 14000, ucus: 'hava', kav: .09 },
hassas:   { c: 1.7e-5, gl: 3.9, ucus: 'suzul' },
minik:    { c: 1.2e-5, gl: 5.4, ucus: 'suzul' },
bomba:    { k: .012, ucus: 'serbest' },
roket:    { yan: .9, c: 1.4e-4, ucus: 'roket' },
radarsav: { yan: 7, c: 4.4e-5, fov: 75, ucus: 'hava', kav: .07 },
seyir:    { alt: 75, ucus: 'alcak', dal: 1300, zipla: 3600 },
gemi:     { alt: 12, ucus: 'alcak', dal: 900, zipla: 0 },
tank:     { ucus: 'serbest', k: .05 }
};
const FZ = {
sam_k: { id: 'sam_k', ad: 'Kısa menzil SAM', kisa: 'SAM', tur: 'hava', gud: 'radar', menzil: 9500, min: 400, v: 900, don: 33, sure: 15, pts: 62, r: 14, yan: 2.6, c: 1.5e-4, fov: 70, ucus: 'hava', sarh: true, sam: true },
sam_u: { id: 'sam_u', ad: 'Uzun menzil SAM', kisa: 'SAM', tur: 'hava', gud: 'radar', menzil: 38000, min: 3000, v: 1350, don: 22, sure: 48, pts: 95, r: 22, yan: 9, c: 5e-5, fov: 70, ucus: 'hava', sarh: true, sam: true, kav: .05 },
sam_g: { id: 'sam_g', ad: 'Gemi SAM', kisa: 'SAM', tur: 'hava', gud: 'radar', menzil: 19000, min: 900, v: 1050, don: 25, sure: 26, pts: 72, r: 16, yan: 4.5, c: 8e-5, fov: 70, ucus: 'hava', sarh: true, sam: true }
};
const ATIS = {
sam_k: { r: 9000, min: 500, alt: 80, ust: 7000, ara: 18000, iz: 3, dol: 4.5, n: 4, yen: 24, fz: 'sam_k', anten: 5 },
sam_u: { r: 34000, min: 3500, alt: 300, ust: 24000, ara: 80000, iz: 5, dol: 6, n: 4, yen: 42, fz: 'sam_u', anten: 14 },
aaa:   { r: 3400, alt: 0, ust: 3600, ara: 9000, anten: 3, top: { r: 2600, hiz: 15, v: 960, pts: 4.6, sac: .021, flak: 3400 } },
radar: { r: 0, ara: 95000, anten: 16 },
ewr:   { r: 0, ara: 140000, anten: 24 },
gemi:  { r: 17000, min: 1100, alt: 14, ust: 15000, ara: 60000, iz: 4, dol: 6, n: 6, yen: 40, fz: 'sam_g', anten: 22, ciws: .085, yem: .3, top: { r: 2600, hiz: 18, v: 1000, pts: 4.2, sac: .019, flak: 3800 } },
tank:  { r: 1100, alt: 0, ust: 900, ara: 0, anten: 3, top: { r: 1100, hiz: 7, v: 800, pts: 2.4, sac: .05 } }
};
ATIS.sam_atar = Object.assign({}, ATIS.sam_u); ATIS.zpt = Object.assign({}, ATIS.tank, { top: { r: 1500, hiz: 9, v: 900, pts: 3, sac: .035 }, r: 1500 });
ATIS.gemi_f = ATIS.gemi; ATIS.gemi_k = Object.assign({}, ATIS.gemi, { n: 8, ciws: .1 }); ATIS.gemi_c = Object.assign({}, ATIS.gemi, { r: 9000, n: 4, ciws: .05, yem: .2 });
const RADARLI = { sam_k: 1, sam_u: 1, radar: 1, ewr: 1, gemi: 1, gemi_f: 1, gemi_k: 1, gemi_c: 1 };
const R = () => W.rnd(), gs = () => (R() + R() + R() - 1.5) * 1.15, T3 = [0, 0, 0], T4 = [0, 0, 0], T5 = [0, 0, 0], KM = { k: 'metal' }, KY = { k: 'yer' }, KS = { k: 'su' };
const isAir = e => e.k === 'jet' || e.k === 'heli' || e.k === 'iha', isYer = e => e.k === 'kara' || e.k === 'gemi' || e.k === 'bina', isMer = e => e.k === 'fuze' || e.k === 'bomba';
let A = YAR.kolay, dtN = 1 / 60, tik = 0, lastT = 0;
const JL = [], GL = [], ML = [], PL = [];               // living aircraft, ground units, flying weapons, parachutes: refilled every tick
const G = { son: -99, n: 0, sans: 1, yer: 0, yerT: -99, nef: -99 };                           // missiles at the player: last launch, number in the air; sans: after own misses the next one is better (kolay)
const fxOn = n => typeof FX !== 'undefined' && FX[n];
let kzN = 4711; const Z_ = () => (kzN = kzN * 16807 % 2147483647) / 2147483647, z2 = () => Z_() * 2 - 1;
const gen = e => (e.J && e.J.span || e.r * 1.4) / 2;
const yanOf = e => e.kopukYan || (rng((e.id || 1) * 977 + 5)() < .5 ? 1 : -1);
const YB = [0, 0, 0], yR = [0, 0, 0], yF = [0, 0, 0];
function yerle(t, dx, dy, dz, wx, wy, wz) { if (!t.q || !isAir(t)) return; const s = st(t); Q.rot(t.q, 1, 0, 0, yR); Q.rot(t.q, 0, 0, -1, yF); s.yx = clamp((dx * yR[0] + dy * yR[1] + dz * yR[2]) / gen(t), -1, 1); s.yz = -(dx * yF[0] + dy * yF[1] + dz * yF[2]); s.on = wx * yF[0] + wy * yF[1] + wz * yF[2] < 0; s.yT = W.t; }
const boom = (k, x, y, z, size, e) => { if (fxOn('boom')) FX.boom(k, x, y, z, { size, vx: e ? e.vx : 0, vy: e ? e.vy : 0, vz: e ? e.vz : 0 }); };
function st(e) {
return e._s || (e._s = { g0: -99, g1: -99, gb: -99, p: 0, hl: [], los: true, losT: -9, bulut: 0, tF: 0, bayT: -9, tFl: -9, flN: 0, flT: 0, elT: -99, elW: -99, yer: {}, taraf: 1, son: null, sonT: -9, acc: 0, cnd: [], cndT: -9, tp: 0, tpT: 0, tby: null, tw: 'top', yan: 0, vur: [], sonHit: -99, sonBy: null, h: null, iz: 0, ates: 0, atesT: 0, tFt: 0, kapali: -1, kay: 0, rw: [], rd: [], rdT: -9, hk: [], cc: null, ccT: -9, ld: { x: 0, y: 0, z: 0, t: 0 }, ryok: 0, dolT: 0, err: [0, 0, 0], lk: false, mw: false, magT: null, muz: 0 });
}
const PA = { x: 0, y: 0, z: 0 }, PB = { x: 0, y: 0, z: 0 };
function gorus(a, b, ha) {
if (a.y > 6500 && b.y > 6500) return true;
PA.x = a.x; PA.y = a.y + (ha || (isYer(a) ? 6 + (a.top || a.r) * .6 : 0)); PA.z = a.z; PB.x = b.x; PB.y = b.y + (isYer(b) ? 5 + (b.top || b.r) * .6 : 0); PB.z = b.z;
const x = PB.x - PA.x, y = PB.y - PA.y, z = PB.z - PA.z, L = Math.sqrt(x * x + z * z); if (L < 200) return true; let s = 50, n = 0; const E = L - 50;   // long steps where the line runs high above the ground
while (s < E && n++ < 70) { const k = s / L, c = PA.y + y * k - GEO.h(PA.x + x * k, PA.z + z * k); if (c < 0) return false; s += Math.max(70 + s * .004, c * 1.05); } return true;
}
const bulutVar = (a, b) => { if (typeof WORLD === 'undefined' || !WORLD.cloudAt) return 0; let m = 0; for (let i = 1; i < 4; i++) { const k = i / 4, c = WORLD.cloudAt(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k)); if (c > m) m = c; } return m; };
function yonQ(x, y, z, q) { return Q.hpr(Math.atan2(x, -z) * R2D, Math.atan2(y, Math.hypot(x, z)) * R2D, 0, q); }
const eldeki = e => { const g = e.sil && e.sil.list[e.sil.sec]; return g ? SIL[g.id] : null; };
const uygun = (w, t) => !w ? isAir(t) : w.tur === 'hava' ? isAir(t) : w.tur === 'gemi' ? t.k === 'gemi' : w.tur === 'yer' ? (w.gud === 'arh' ? !!RADARLI[t.type] || !!t.radarli : isYer(t)) : false;
const atisi = e => { if (e._at !== undefined) return e._at; const T = typeof HEDEF !== 'undefined' && HEDEF.TIP[e.type]; return e._at = ATIS[e.atis] || ATIS[e.type] || (T && T.sil && ATIS[T.sil]) || null; };
const mod = (e, k) => e && e.mod && e.mod[k] || 1;      // upgrades by OPS: e.mod = {vur, zirh, kilit, radar, fisek, top}
const parlak = t => { const J = t.J || HAVA[t.type] || JET[t.type]; return J ? J.rcs + (1 - (t.stealth === undefined ? 1 : t.stealth)) * .32 : .6; };
const gorunur = t => Math.pow(parlak(t) / .36, .42);
const isil = t => { const J = t.J || HAVA[t.type]; return (J ? J.ir : .3) * (.7 + .3 * (t.thrN || 0) + .9 * (t.ab || 0)); };
function karisik(t) { let k = t.jamOn ? .5 : 1; for (const a of JL) if (a.jammer && a.tr === t.tr && a !== t && Math.abs(a.x - t.x) < 40000 && Math.abs(a.z - t.z) < 40000) k = Math.min(k, .62); return k; }
function menzilR(e, t) { return (e.type === 'awacs' ? 260 : (e.J && e.J.radar || 25)) * 1000 * gorunur(t) * karisik(t) * mod(e, 'radar') * (1 - .65 * (e.hasar ? e.hasar.sensor : 0)); }
function algila(e) {
const f = Q.rot(e.q, 0, 0, -1, T3), aw = e.type === 'awacs', me = e === W.me, cone = me ? (A === YAR.kolay ? 0 : .34) : .42;
for (const t of JL) {
if (!hostile(e, t)) continue; const x = t.x - e.x, y = t.y - e.y, z = t.z - e.z, d = Math.sqrt(x * x + y * y + z * z) || 1, c = (x * f[0] + y * f[1] + z * f[2]) / d; let g = d < 2600;
if (!g && (aw || c > cone)) { let r = menzilR(e, t); if (t.ra < 250 && y < -600) r *= A === YAR.gercek ? .55 : .75; g = d < r || c > .5 && d < 17000 * isil(t); }
if (g && d > 2600 && !gorus(e, t)) g = false; if (!g && me && A === YAR.kolay && d < 45000) g = true;
if (g) { const s = st(t); if (me) s.gb = W.t; if (e.tr === 0) { if (me || !(e.ar && e.ar.link < .5)) s.g0 = W.t; } else s.g1 = W.t; }
}
}
const gorTaze = (e, t) => W.t - (e === W.me && e.ar && e.ar.link < .5 ? st(t).gb : e.tr === 0 ? st(t).g0 : st(t).g1);
const bilinir = (e, t) => isAir(t) ? gorTaze(e, t) < 4 : !(t.gizli && !t.radarOn);
function listele(e) {
const s = st(e), L = s.hl, w = eldeki(e), f = Q.rot(e.q, 0, 0, -1, T3); L.length = 0;
for (let k = 0; k < 2; k++) for (const t of k ? GL : JL) {
if (!hostile(e, t) || !t.alive || !bilinir(e, t)) continue; const x = t.x - e.x, y = t.y - e.y, z = t.z - e.z, d = Math.sqrt(x * x + y * y + z * z) || 1; if (d > 90000) continue;
const c = clamp((x * f[0] + y * f[1] + z * f[2]) / d, -1, 1), an = Math.acos(c) * R2D; let p = d / 1000 * (d < 12000 ? 1 : 1.3) + an * .16 + (an > 90 ? 12 : 0);
if (t.kilit && t.kilit.hedef === e && t.kilit.p > .2) p -= 7; if (k) { const a = atisi(t); p += a ? (a.r > d ? -4 : -1) : t.k === 'bina' ? 0 : 3; if (t.gorev) p -= 9; } if (!uygun(w, t)) p += 1000; if (t === e.kilit.hedef) p -= 2; st(t).p = p;
let i = L.length; L.push(t); while (i > 0 && st(L[i - 1]).p > p) { L[i] = L[i - 1]; i--; } L[i] = t;
}
s.hlT = W.t; return L;
}
function hedefler(e) { const s = st(e); if (!(W.t - s.hlT < .3)) listele(e); const L = s.hl; for (let i = L.length - 1; i >= 0; i--) if (!L[i].alive) L.splice(i, 1); return L; }
const Z = { max: 0, min: 0, d: 0, an: 0 };
function bolge(e, w, t) {
const x = t.x - e.x, y = t.y - e.y, z = t.z - e.z, d = Math.sqrt(x * x + y * y + z * z) || 1, u = EK[w.id], f = Q.rot(e.q, 0, 0, -1, T4); Z.d = d; Z.an = Math.acos(clamp((x * f[0] + y * f[1] + z * f[2]) / d, -1, 1)) * R2D; Z.min = w.min;
const vr = (t.vx * x + t.vy * y + t.vz * z) / d, vs = (e.vx * x + e.vy * y + e.vz * z) / d;
if (w.tur === 'hava') { const hf = .5 + .5 * clamp((e.y * .6 + t.y * .4) / 9000, 0, 1.15); Z.max = w.menzil * hf * (1 - (vr > 0 ? .62 : .22) * clamp(vr / 300, -.8, 1.1)) * (.78 + .22 * clamp(vs / 280, 0, 1.3)); }
else if (u.ucus === 'suzul') { const h = Math.max(0, -y); Z.max = Math.min(w.menzil, h * u.gl + Math.max(0, vs) * 6); Z.min = Math.max(w.min, h * .45); }
else if (w.id === 'radarsav') Z.max = w.menzil * (.5 + .5 * clamp(e.y / 9000, 0, 1)); else Z.max = w.menzil; return Z;
}
function engel(e, t, ir) { const s = st(e); if (W.t - s.losT > .24 || s.losH !== t) { s.losT = W.t; s.losH = t; s.los = gorus(e, t); s.bulut = ir ? bulutVar(e, t) : 0; } return !s.los ? 1 : ir && s.bulut > .62 ? 2 : 0; }
const SOZ = { ates: 'ATEŞ', yak: 'YAKLAŞ', uzak: 'ÇOK YAKIN', top: 'TOP KULLAN', burun: 'BURNUNU ÇEVİR', kil: 'KİLİT ALINIYOR', yok: 'HEDEF YOK', bos: 'CEPHANE BİTTİ', engel: 'ENGEL VAR', bulut: 'BULUT VAR', yolda: 'FÜZE YOLDA', nokta: 'NİŞANI GETİR', kapali: 'RADARI KAPALI' };
function silahSec(e, id) { const L = e.sil.list, i = L.findIndex(g => g.id === id && g.n > 0); if (i < 0) return false; if (L[e.sil.sec] !== L[i]) { e.sil.sec = i; st(e).hlT = -9; e.kilit.p = 0; } return true; }
const varMi = (e, id) => { for (const g of e.sil.list) if (g.id === id && g.n > 0) return true; return false; };
function otoSilah(e) {
const s = st(e), L = e.sil.list, g = L[e.sil.sec]; const bos = !g || g.n <= 0 || SIL[g.id].tur === 'tank', w = g && SIL[g.id];
if (bos) { const t = w ? w.tur : 'hava'; for (const q of L) if (q.n > 0 && SIL[q.id].tur === t && t !== 'tank') return silahSec(e, q.id); for (const q of L) if (q.n > 0 && SIL[q.id].tur !== 'tank') return silahSec(e, q.id); return false; }
if (e !== W.me || !A.oto || W.t - s.elW < 14) return true; const t = e.kilit.hedef;
if (w.tur === 'hava') {
if (t && isAir(t)) { const d = dist(e, t), ic = d < 5200; if (ic && w.id !== 'isi' && varMi(e, 'isi')) silahSec(e, 'isi'); else if (d > 6400 && w.id === 'isi') { if (d > 26000 && varMi(e, 'uzun')) silahSec(e, 'uzun'); else if (varMi(e, 'radar')) silahSec(e, 'radar'); else if (varMi(e, 'uzun')) silahSec(e, 'uzun'); } }
else { const h = hedefler(e); for (const a of h) if (isAir(a) && dist(a, e) < 22000) return true; if (h[0] && isYer(h[0]) && dist(h[0], e) < 16000) for (const id of ['hassas', 'minik', 'gemi', 'radarsav', 'seyir', 'bomba', 'roket']) if (uygun(SIL[id], h[0]) && silahSec(e, id)) return true; }
} else { const h = hedefler(e); let yerVar = false; for (const a of h) { if (isAir(a) && a.kilit && a.kilit.hedef === e && dist(a, e) < 7000) { silahSec(e, 'isi') || silahSec(e, 'radar'); return true; } if (uygun(w, a)) yerVar = true; } const I = typeof OPS !== 'undefined' && OPS.isaret; if (I && I.e && I.e.alive && isYer(I.e) && I.d < 16000 && uygun(w, I.e)) yerVar = true; /* a hill in between: the target of the mission still wants this weapon */ if (!yerVar && h.length && isAir(h[0])) silahSec(e, 'radar') || silahSec(e, 'isi'); }
return true;
}
function otoHedef(e) {
const s = st(e), K = e.kilit, w = eldeki(e), t = K.hedef, L = hedefler(e), me = e === W.me; if (t && (!t.alive || !hostile(e, t) || t.del)) K.hedef = null;
if (me && W.t - s.elT < 15 && K.hedef && !(isYer(K.hedef) && yeter(K.hedef, 1.15))) return;
if (K.hedef && !me) return;                                             // AI: the pilot chooses, we only help when there is none
if (K.hedef && A === YAR.gercek) return; if (me && K.hedef && isYer(K.hedef) && yeter(K.hedef, 1.15)) { const q = L.find(a => a !== K.hedef && uygun(w, a) && isYer(a) && !yeter(a)); if (q) { K.hedef = q; K.p = 0; s.elT = -99; return; } } if (!L.length) { if (K.hedef && !bilinir(e, K.hedef)) K.hedef = null; return; }
const b = L[0]; if (!uygun(w, b)) { const uz = q => me && isYer(q) && dist(e, q) > 25000; if (!K.hedef) { if (!uz(b)) K.hedef = b; } else if (uz(K.hedef)) K.hedef = null; /* a truck 60 km away is no help to a pilot with air missiles */ return; } if (!K.hedef || !uygun(w, K.hedef)) { K.hedef = b; K.p = 0; return; }
if (b !== K.hedef && s.son && s.son.alive && s.son.hedef === K.hedef) return;  // own missile is still on its way there
if (b !== K.hedef && st(b).p < st(K.hedef).p - (A.oto ? 3.5 : 7)) { bolge(e, w || SIL.isi, K.hedef); if (Z.an > (A.oto ? 40 : 70) || Z.d > Z.max * 1.4) { K.hedef = b; K.p = 0; } }
}
function kilitle(e, dt) {
const K = e.kilit, s = st(e), g = e.sil.list[e.sil.sec], w = g ? SIL[g.id] : null, me = e === W.me; let t = K.hedef; if (t && (!t.alive || t.del)) t = K.hedef = null;
K.iyi = false; let can = false, soz = '', hedefBuyuk = 1;
if (!w || w.tur === 'tank' || g.n <= 0) { K.p = 0; K.k = 'yok'; K.menzil = t ? 1 : 0; K.d = t ? dist(e, t) : 0; K.rmax = K.rmin = K.ryi = 0; soz = SOZ.bos; if (w && g.n <= 0 && e.sil.list.every(q => q.n <= 0 || SIL[q.id].tur === 'tank')) soz = t && K.d < TOP.menzil && e.sil.gun > 0 ? SOZ.top : SOZ.bos; }
else if (w.gud === 'yok') { const c = ccip(e); K.k = 'arama'; K.p = 0; K.d = t ? dist(e, t) : 0; K.rmax = w.menzil; K.rmin = w.min; K.ryi = w.menzil * .8; K.menzil = t ? clamp(K.d / w.menzil, 0, 1) : 0; if (c && c.ok) { K.k = 'kilit'; K.p = 1; K.iyi = true; soz = SOZ.ates; } else soz = t ? K.d > w.menzil * 1.3 ? SOZ.yak : SOZ.nokta : SOZ.yok; }
else if (!t || !uygun(w, t)) { K.k = 'yok'; K.p = Math.max(0, K.p - dt * 2); K.menzil = 0; K.d = t ? dist(e, t) : 0; soz = SOZ.yok; K.rmax = K.rmin = K.ryi = 0; }
else {
bolge(e, w, t); const ir = w.gud === 'ir', kon = (ir ? 27 + (e.J.giz > 6 ? 12 : 0) : w.gud === 'radar' ? 52 : w.gud === 'arh' ? 65 : 62) * (me ? A.koni : 1), aci = Z.an < Math.min(kon, 88), en = aci && Z.d < Z.max * 1.6 ? engel(e, t, ir) : 0, kap = w.id === 'radarsav' && t.radarOn === false;
let ok = aci && !kap && Z.d < Z.max * 1.5 && en === 0 && (bilinir(e, t) || Z.d < 4000); if (ok && w.gud === 'radar' && (Z.d > menzilR(e, t) * 1.05 && !(gorTaze(e, t) < 1.5) || parlak(t) < .12 && Z.d > 4000 && Z.d > menzilR(e, t) * (me ? A === YAR.gercek ? .5 : 1 : .32))) ok = false; can = ok; /* seeing a stealthy jet is easier than holding it for a missile */
let sure = w.kilit * (1 + (e.hasar ? e.hasar.sensor : 0) * 1.5) / mod(e, 'kilit'); if (me) sure /= A.kil; else { sure *= 1.7 - e.skill; if (t === W.me) sure *= A.iz; } if (w.gud === 'radar') sure *= 1 + clamp(.12 - parlak(t), 0, .12) * 8; if (e.J && e.J.sen) sure *= 1.32 - .045 * e.J.sen; if (t.jamOn && !ir) sure *= 1.7;
if (can) K.p = Math.min(1, K.p + dt / Math.max(.15, sure)); else K.p = Math.max(0, K.p - dt / (me ? A === YAR.kolay ? 2.2 : 1.1 : .9));
K.d = Z.d; K.rmax = Z.max; K.rmin = Z.min; K.ryi = Math.max(Z.min * 1.2, Z.max * (me ? A.ryi : .62 + .2 * e.skill)); K.menzil = clamp(Z.d / Z.max, 0, 1); K.an = Z.an; K.k = K.p >= 1 ? 'kilit' : K.p > 0 ? 'takip' : 'arama';
const yolda = me && A.oto && ucusta(e, t); K.iyi = K.p >= 1 && Z.d < K.ryi && Z.d > Z.min && !yolda;
soz = K.iyi ? SOZ.ates : yolda ? SOZ.yolda : kap ? SOZ.kapali : en === 1 ? SOZ.engel : en === 2 ? SOZ.bulut : Z.d < Z.min ? (e.sil.gun > 0 && w.tur === 'hava' ? SOZ.top : SOZ.uzak) : Z.d > K.ryi && (aci || Z.d > Z.max * 1.5) ? SOZ.yak : !aci ? SOZ.burun : SOZ.kil;
}
K.soz = soz; const lk = K.k === 'kilit'; if (lk !== s.lk) { s.lk = lk; BUS.emit('lock', { e, on: lk }); }
}
function yeter(t, k = 1) { if (!t || !t.alive || isAir(t)) return false; const e = W.me; let n = 0; for (const m of ML) if (m.by === e && m.hedef === t && m.alive) n += m.S.pts; for (const q of KUY) if (q.e === e && q.t === t) n += SIL[q.id].pts; return n * A.vur >= t.hp * t.hpMax * k; }
function ucusta(e, t) { let n = 0; for (const m of ML) if (m.by === e && m.hedef === t && m.alive) n += m.S.pts * (e === W.me ? A.vur : 1); return n > 0 && (n >= t.hp * t.hpMax * .95 || W.t - st(e).sonT < 1.1); }
function yerler(e) { const s = st(e); if (s.yerOk === e.sil.list) return s.yer; s.yerOk = e.sil.list; s.yer = {}; let i = 0; const ic = e.J.ic || 0; for (const g of e.sil.list) { s.yer[g.id] = i < ic ? 'ic' : 'dis'; i += Math.ceil(g.max / (SIL[g.id].n || 1)); } return s.yer; }
const KUY = [];
function nokta(e, s, t) { const yeni = W.t - (s.basT || -9) > .12; if (yeni) { s.ikinci = W.t - (s.redT || -9) < 4; s.basla = W.t; } s.basT = W.t; if (!t || s.ikinci) return false; s.redT = W.t; return true; }
BUS.on('kill', d => { if (d && d.by && d.by !== d.e) d.by.vurT = W.t; }); /* right after a kill 'no target' is no news */
const NEDEN = { bos: 'Bu silah bitti, başka silah seç', hedef: 'Bu silaha uygun hedef yok', kilit: 'Kilit bekleniyor, burnunu hedefte tut', uzak: 'Hedef uzak, biraz yaklaş', burun: 'Önce burnunu hedefe çevir', yakin: 'Hedef çok yakın, önce uzaklaş', ucus: 'Silahın zaten yolda', nokta: 'Basılı tut: nişan hedefe gelince kendi bırakır. Hemen bırakmak için bir daha bas' };
const bana = () => W.t >= A.bas && G.n < A.fk && W.t - G.son > A.ara;
const banaYer = () => W.t > G.nef && (A !== YAR.kolay || G.n < 1) && bana();
function yerAtti() { if (W.t - G.yerT > 45) G.yer = 0; G.yerT = W.t; if (++G.yer >= A.yer) { G.yer = 0; G.nef = W.t + A.nef; BUS.emit('nefes', { sn: A.nef }); } }
function fire(e) {
const r = atesle(e); if (e !== W.me) return r; const s = st(e), n = e.sil && e.sil.neden; if (r) { e.atesF = false; return r; } // the player always learns why nothing left (HUD: atesF; BUS 'neden')
if (n && n !== 'bekle') { e.atesF = true; s.nedT = W.t; if (!(n === 'ucus' && W.t - s.sonT < 1.5) && !(n === 'hedef' && W.t - (e.vurT || -9) < 4) && (n !== s.nedS || W.t - (s.nedB || -9) > 5)) { s.nedB = W.t; s.nedS = n; BUS.emit('neden', { e, k: n, txt: NEDEN[n] || '' }); } } return r;
}
function atesle(e) {
const S = e.sil; if (!e.alive || !S || !S.list) return false; const s = st(e); if (W.t < s.tF) { S.neden = 'bekle'; return false; }
const g = S.list[S.sec], me = e === W.me; if (!g || g.n <= 0 || SIL[g.id].tur === 'tank') { S.neden = 'bos'; if (!me || A.oto) otoSilah(e); s.tF = W.t + .3; return false; }
const w = SIL[g.id], K = e.kilit, t = K.hedef, kolay = me && A.oto; let n = 1, ara = .5, adim = .14;
if (w.gud !== 'yok') {
if (!t || !uygun(w, t)) { S.neden = 'hedef'; return false; } if (K.p < 1) { S.neden = 'kilit'; return false; } if (K.d < K.rmin && (kolay || !me)) { S.neden = 'yakin'; return false; } if (K.d > K.rmax * (kolay ? 1 : me ? 1.3 : .98)) { S.neden = K.an > 32 ? 'burun' : 'uzak'; return false; }
if (kolay && ucusta(e, t) || me && A === YAR.orta && isYer(t) && yeter(t, 1.15) || me && A === YAR.orta && w.tur === 'hava' && W.t - s.sonT < 3.2 && ucusta(e, t)) { S.neden = 'ucus'; return false; } if (!me && t === W.me && !bana()) { S.neden = 'bekle'; return false; } if (!me && w.tur === 'hava') { let c = 0; for (const m of ML) if (m.hedef === t && m.tr === e.tr) c++; if (c >= 2) { S.neden = 'ucus'; return false; } }
ara = kolay ? .7 : me ? (w.tur !== 'hava' ? .45 : A === YAR.orta ? 1.4 : .8) : 2.2 + (1 - e.skill) * 4;
} else if (kolay && !K.iyi && nokta(e, s, t && uygun(w, t) ? t : null)) { S.neden = dist(e, t) > 7000 ? 'uzak' : 'nokta'; return false;
} else if (w.id === 'roket') { n = Math.min(4, g.n); ara = .42; adim = .085; } else { n = Math.min(2, g.n); ara = kolay ? 1.4 : .5; adim = .1; }
S.neden = '';
if (w.id === 'minik') {                                                 // a salvo spreads over the targets around the chosen one
const P = [t]; for (const a of hedefler(e)) if (P.length < Math.min(4, g.n) && a !== t && isYer(a) && Math.hypot(a.x - t.x, a.z - t.z) < 1600) P.push(a); if (P.length === 1 && t.hp * t.hpMax > w.pts * 1.2 && g.n > 1) P.push(t); let i = 0; for (const a of P) KUY.push({ e, id: g.id, t: a, at: W.t + adim * i++ }); g.n -= P.length; ara = 1;
} else { g.n -= n; const ic = yerler(e)[g.id] === 'ic' && w.gud !== 'yok' && (e.bay || 0) < .5 ? .2 : 0; for (let i = 0; i < n; i++) KUY.push({ e, id: g.id, t: w.gud === 'yok' ? null : t, at: W.t + ic + adim * i }); }
if (yerler(e)[g.id] === 'ic') s.bayT = W.t + 1.3; s.tF = W.t + ara + n * adim; s.sonT = W.t; if (t === W.me && !me) G.son = W.t; kuyruk(); return true;
}
function kuyruk() { for (let i = 0; i < KUY.length; i++) { const k = KUY[i]; if (k.at > W.t + 1e-6) continue; KUY.splice(i--, 1); if (k.e.alive && !k.e.del) birak(k.e, k.id, k.t && k.t.alive ? k.t : k.t && k.e.kilit.hedef && uygun(SIL[k.id], k.e.kilit.hedef) ? k.e.kilit.hedef : k.t); } }
function birak(e, id, t) {
const w = SIL[id], X = EK[id], s = st(e), ic = yerler(e)[id] === 'ic', me = e === W.me; s.taraf = -s.taraf; const sx = s.taraf * (ic ? .55 : (e.J.span || 10) * .3), p = Q.rot(e.q, sx, -.9, ic ? .4 : -.6, T3), u = Q.rot(e.q, 0, -1, 0, T4), it = X.yan && X.ucus !== 'roket' || X.ucus === 'alcak' ? 7 : 3;
const m = mermi(w, X, id, e, t, e.x + p[0], e.y + p[1], e.z + p[2], e.vx + u[0] * it, e.vy + u[1] * it, e.vz + u[2] * it); m.q = e.q.slice(); m.no = s.taraf;
if (me) { m.guc = A.don; m.vk = 1; } else if (t === W.me) { m.guc = A.fg; m.vk = A.fv; }
if (X.ucus === 'serbest' || X.ucus === 'roket') miknatis(e, m, me); s.son = m; W.add(m); BUS.emit('fire', { e, w, hedef: t }); BUS.emit('launch', { e: m, by: e, at: t }); if (t && t.alive && id === 'radarsav') sustur(t, m); return m;
}
function mermi(w, X, id, by, t, x, y, z, vx, vy, vz) {
const m = mkE({ k: X.yan || X.ucus === 'alcak' ? 'fuze' : 'bomba', type: id, ad: w.ad, tr: by.tr, x, y, z, vx, vy, vz, r: 1, hpMax: 10, by, hedef: t, S: w, X, t: 0, mes: t ? dist(t, by) : 0, ttg: 99, guc: 1, vk: 1, aktif: false, motor: !!X.yan, gx: 0, gy: 0, gz: 0, yem: null, kay: 0, ck: 0, ncT: 0, by0: by, ilk: t, bitti: false, ax0: 0, ay0: 0, az0: 0, sx: 0, sz: 0 });
if (t) { m.gx = t.x; m.gy = t.y; m.gz = t.z; } return m;
}
function miknatis(e, m, me) {
const c = dus(e, m.type, CC); if (!c || c.t < .3) return; const lim = me ? A === YAR.kolay ? 150 : A === YAR.orta ? 45 : 0 : 30 + 60 * e.skill; if (!lim) return; let b = null, bd = 1e9; for (const t of GL) { if (!hostile(e, t)) continue; const d = Math.hypot(t.x + t.vx * c.t - c.x, t.z + t.vz * c.t - c.z) - t.r * .3; if (d < lim && d < bd) { bd = d; b = t; } }
if (!b) return; const k = Math.min(1, (m.type === 'roket' ? 45 : 16) / (Math.hypot(b.x - c.x, b.z - c.z) / c.t + 1e-6)) * (me ? 1 : .7); m.px = (b.x + b.vx * c.t - c.x) / c.t * k; m.pz = (b.z + b.vz * c.t - c.z) / c.t * k; m.ilk = b; if (m.X.ucus === 'serbest') { m.vx += m.px; m.vz += m.pz; m.px = m.pz = 0; }
}
function cek(m, dt) { const t = m.ilk; if (!t.alive || t.del) { m.ilk = null; return; } const T = Math.min(4, Math.hypot(t.x - m.x, t.z - m.z) / 600), x = t.x + t.vx * T - m.x, y = t.y + (t.top || t.r * .5) * .4 - m.y, z = t.z + t.vz * T - m.z, d = Math.sqrt(x * x + y * y + z * z) || 1, v = Math.sqrt(m.vx * m.vx + m.vy * m.vy + m.vz * m.vz) || 1, ux = m.vx / v, uy = m.vy / v, uz = m.vz / v, c = (x * ux + y * uy + z * uz) / d; if (c < .955 || d < 40) { return; } const px = x / d - ux * c, py = y / d - uy * c, pz = z / d - uz * c, l = Math.sqrt(px * px + py * py + pz * pz) || 1e-6, a = Math.min(l * 3, m.by === W.me ? A === YAR.kolay ? .24 : A === YAR.orta ? .13 : 0 : .13 * (m.by.skill === undefined ? .5 : m.by.skill)) * v * dt / l; m.vx += px * a; m.vy += py * a; m.vz += pz * a; m.dx = m.vx / v; m.dy = m.vy / v; m.dz = m.vz / v; }
const CC = { x: 0, y: 0, z: 0, t: 0, d: 0, ok: false };
function dus(e, id, o) {
const X = EK[id], u = Q.rot(e.q, 0, -1, 0, T5); let x = e.x, y = e.y - 1, z = e.z, vx = e.vx + u[0] * 3, vy = e.vy + u[1] * 3, vz = e.vz + u[2] * 3, t = 0;
if (X.ucus === 'serbest') {
const k = X.k; let px = x, py = y, pz = z, ph = GEO.h(x, z);
for (let i = 0; i < 90; i++) { const v = vy * Math.exp(-k * t) - G0 * t, st1 = clamp((py - ph) / (Math.abs(v) + 90) * .7, .04, 2.2); t += st1; const E = Math.exp(-k * t), F = (1 - E) / k; const nx = x + vx * F, nz = z + vz * F, ny = y + (vy + G0 / k) * F - G0 * t / k, nh = GEO.h(nx, nz);
if (ny <= nh) { const f = clamp((py - ph) / Math.max(.01, (py - ph) + (nh - ny)), 0, 1); o.x = lerp(px, nx, f); o.z = lerp(pz, nz, f); o.y = lerp(ph, nh, f); o.t = t - st1 * (1 - f); o.d = Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z); return o; } px = nx; py = ny; pz = nz; ph = nh; if (t > 60) return null; } return null;
}
const f = Q.rot(e.q, 0, 0, -1, T5), dt = 1 / 45; RK.x = x; RK.y = y; RK.z = z; RK.vx = vx; RK.vy = vy; RK.vz = vz; RK.t = 0; RK.dx = f[0]; RK.dy = f[1]; RK.dz = f[2];
for (let i = 0; i < 300; i++) { roketAdim(RK, X, SIL[id], dt); if (i % 3 === 0 || RK.y < 60) { const h = GEO.h(RK.x, RK.z); if (RK.y <= h) { const q = clamp((h - RK.y) / Math.max(1, -RK.vy), 0, dt * 3); o.x = RK.x - RK.vx * q; o.y = h; o.z = RK.z - RK.vz * q; o.t = RK.t - q; o.d = Math.hypot(RK.x - e.x, RK.y - e.y, RK.z - e.z); return o; } } } return null;
}
const RK = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, dx: 0, dy: 0, dz: 0 };
function roketAdim(m, X, S, dt) { const v = Math.sqrt(m.vx * m.vx + m.vy * m.vy + m.vz * m.vz) || 1; if (m.t < X.yan) { const a = S.v / X.yan * .85 * dt; m.vx += m.dx * a; m.vy += m.dy * a; m.vz += m.dz * a; } else { const k = 1 - X.c * v * dt; m.vx *= k; m.vy *= k; m.vz *= k; } m.vy -= G0 * .3 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.t += dt; }
function ccip(e) {
const s = st(e), w = eldeki(e); if (!w || w.gud !== 'yok' || w.tur === 'tank') return null; if (W.t - s.ccT < .07 && s.ccW === w.id) return s.cc && s.cc.var ? s.cc : null; s.ccT = W.t; s.ccW = w.id; const o = s.cc || (s.cc = { x: 0, y: 0, z: 0, t: 0, d: 0, ok: false, var: true, e: null }); o.var = !!dus(e, w.id, o); if (o.var && w.id === 'bomba') { o.x += e.vx * .05; o.z += e.vz * .05; } o.ok = false; o.e = null; if (!o.var) return null;
const pay = w.r * .55 + (e === W.me ? A === YAR.kolay ? 95 : A === YAR.orta ? 25 : 0 : 20); if (w.id === 'roket' ? o.t < 4.4 : o.t < 58) for (const t of GL) if (hostile(e, t) && Math.hypot(t.x + t.vx * o.t - o.x, t.z + t.vz * o.t - o.z) < pay + t.r * .5) { o.ok = true; o.e = t; break; } return o;
}
function kacir(m, why, tekrar) { if (!m.hedef) return; if (m.hedef === W.me) m.kil = 1; m.son = m.hedef; m.hedef = null; m.kay = tekrar ? W.t + .8 : 0; m.why = why; if (!tekrar) iska(m); BUS.emit('lost', { e: m, why, at: m.son }); }
function iska(m) { if (m.bitti) return; m.bitti = true; if (m.by === W.me && m.S.tur === 'hava') G.sans *= .45; BUS.emit('miss', m); }
function sil(m) { iska(m); W.del(m); }
function sustur(t, m) { if (R() < .22 + .5 * (t.skill === undefined ? .5 : t.skill)) { const s = st(t); s.kapaliAt = W.t + (.35 + .3 * R()) * dist(t, m) / 900; } }
const pay = (S, t, d) => { const q = Math.max(0, d - t.r * .62); return q > S.r ? 0 : 1 - .82 * q / S.r; };
function patlat(x, y, z, S, by, tr, why, direkt, dd) {
if (direkt && by === W.me && isAir(direkt)) G.sans = 1; if (direkt && direkt.alive) hasar(direkt, S.pts * pay(S, direkt, dd || 0), by, why);
for (let k = 0; k < 2; k++) { const L = k ? GL : JL; for (let i = 0; i < L.length; i++) { const t = L[i]; if (t === direkt || !t.alive) continue; const R0 = S.r + t.r, dx = t.x - x; if (dx > R0 || dx < -R0) continue; const dz = t.z - z; if (dz > R0 || dz < -R0) continue; const d = Math.sqrt(dx * dx + dz * dz + (k ? 0 : (t.y - y) * (t.y - y))), f = pay(S, t, d); if (f > 0) hasar(t, S.pts * f * (k ? .85 : .5), by, why === 'fuze' && !k ? 'fuze' : 'patlama'); } }
}
function patla(m, x, y, z, t, d) {
const S = m.S, hava = t && isAir(t), yer = !hava; m.x = x; m.y = y; m.z = z; m.bitti = true; if (hava) yerle(t, x - t.x, y - t.y, z - t.z, m.vx - t.vx, m.vy - t.vy, m.vz - t.vz); const deniz = yer && GEO.sea(x, z) && !(t && isYer(t)); boom(deniz ? 'su' : hava ? 'fuze' : S.pts > 330 ? 'agir' : S.pts > 100 ? 'bomba' : 'kucuk', x, y, z, S.r * (hava ? .8 : .9), hava ? t : null);
patlat(x, y, z, S, m.by, m.tr, m.k === 'bomba' ? 'bomba' : m.type === 'roket' ? 'roket' : 'fuze', t, d); W.del(m);
}
const LP = [0, 0, 0];
function fuzeAdim(m, dt) {
const S = m.S, X = m.X; m.t += dt; if (m.t > S.sure) { boom('kucuk', m.x, m.y, m.z, 6); sil(m); return; }
if (X.ucus === 'serbest') { const k = Math.exp(-X.k * dt); const F = (1 - k) / X.k; m.x += m.vx * F; m.z += m.vz * F; m.y += (m.vy + G0 / X.k) * F - G0 * dt / X.k; m.vx *= k; m.vz *= k; m.vy = (m.vy + G0 / X.k) * k - G0 / X.k; yonQ(m.vx, m.vy, m.vz, m.q); return yereDeg(m, dt); }
if (X.ucus === 'roket') { if (!m.dy && !m.dx) { const f = Q.rot(m.q, 0, 0, -1, T3); const q = .0035 * (m.by === W.me ? A.sac : 1); m.dx = f[0] + gs() * q; m.dy = f[1] + gs() * q; m.dz = f[2] + gs() * q; } m.motor = m.t < X.yan; const x = m.x, y = m.y, z = m.z; m.t -= dt; roketAdim(m, X, S, dt); if (m.px || m.pz) { m.x += m.px * dt; m.z += m.pz * dt; } if (m.ilk && m.t > .15) cek(m, dt); yonQ(m.x - x, m.y - y, m.z - z, m.q); if (m.t > 6.5) { boom('kucuk', m.x, m.y, m.z, 5); return sil(m); } return yereDeg(m, dt); }
const v = Math.sqrt(m.vx * m.vx + m.vy * m.vy + m.vz * m.vz) || 1, rho = AIR.rho(m.y); let ux = m.vx / v, uy = m.vy / v, uz = m.vz / v, t = m.hedef;
if (t && (!t.alive || t.del)) { const yr = !isAir(t); if (yr) { m.gx = t.x; m.gy = t.y; m.gz = t.z; m.hedef = null; m.nokta = true; t = null; } else { m.hedef = null; t = null; if (m.by === W.me && A.oto || R() < .35) { let b = null, bd = 5000; for (const a of JL) if (a.tr === (m.ilk ? m.ilk.tr : 1 - m.tr) && a.alive && hostile(m, a)) { const x = a.x - m.x, y = a.y - m.y, z = a.z - m.z, d = Math.sqrt(x * x + y * y + z * z); if (d < bd && (x * ux + y * uy + z * uz) / d > .8) { bd = d; b = a; } } m.hedef = t = b; } if (!t) iska(m); } }
if (t && m.t > .5 && (m.ck -= dt) < 0) { m.ck = .2; t = ara(m, t, ux, uy, uz); if (m.del) return; }
if (!t && m.kay && W.t > m.kay) { m.kay = 0; const a = m.son; if (a && a.alive) { const x = a.x - m.x, y = a.y - m.y, z = a.z - m.z, d = Math.sqrt(x * x + y * y + z * z) || 1; if ((x * ux + y * uy + z * uz) / d > Math.cos((X.fov || 60) * .7 * D2R) && R() < (m.by === W.me && A.oto ? .85 : .4) && gorus(m, a)) { m.hedef = t = a; } } if (!t) iska(m); }
let tx, ty, tz, wx = 0, wy = 0, wz = 0, var1 = true;
if (m.yem) { const f = m.yem; if (f.t <= 0) { m.yem = null; var1 = false; } else { tx = f.x; ty = f.y; tz = f.z; wx = f.vx; wy = f.vy; wz = f.vz; } }
else if (t) { tx = t.x; ty = t.y; tz = t.z; wx = t.vx; wy = t.vy; wz = t.vz; if (isYer(t)) { ty += (t.top || t.r * .5) * (t.k === 'gemi' ? .25 : .45); if (S.gud === 'arh' && t.radarOn === false && t.k !== 'gemi') { if (!m.sapma) { m.sapma = true; const q = 14 + 34 * R(), an = R() * 6.283; m.sx = Math.cos(an) * q; m.sz = Math.sin(an) * q; } tx += m.sx; tz += m.sz; } } m.gx = tx; m.gy = ty; m.gz = tz; }
else if (m.nokta) { tx = m.gx; ty = m.gy; tz = m.gz; } else if (m.kay && m.son) { tx = m.son.x; ty = m.son.y; tz = m.son.z; } else var1 = false;
if (m.yem && !var1) var1 = false;
let ax = 0, ay = 0, az = 0, rx = 0, ry = 0, rz = 0, d = 1e9, vc = 0; const at = X.ucus === 'alcak', lim = S.don * G0 * m.guc * (at ? 1 : clamp((v / (.8 * S.v * m.vk)) ** 2, m.by === W.me && A !== YAR.gercek ? .2 : .09, 1)) * clamp((m.t - .15) / .5, .05, 1);
if (var1) {
rx = tx - m.x; ry = ty - m.y; rz = tz - m.z; d = Math.sqrt(rx * rx + ry * ry + rz * rz) || 1; let qx = wx - m.vx, qy = wy - m.vy, qz = wz - m.vz; vc = -(rx * qx + ry * qy + rz * qz) / d; const ix = rx / d, iy = ry / d, iz = rz / d, co = ix * ux + iy * uy + iz * uz;
m.mes = d; m.ttg = vc > 20 ? d / vc : 99;
if (at) alcak(m, dt, d, ix, iy, iz, v, lim, X); if (!at || m.dalis) {
if (co < .55 || vc < 40) { const k = lim / Math.max(.05, Math.sqrt(1 - co * co)); ax = (ix - ux * co) * k; ay = (iy - uy * co) * k; az = (iz - uz * co) * k; }
else { const i2 = 1 / (d * d), ox = (ry * qz - rz * qy) * i2, oy = (rz * qx - rx * qz) * i2, oz = (rx * qy - ry * qx) * i2, N = 4; ax = N * (qy * oz - qz * oy); ay = N * (qz * ox - qx * oz); az = N * (qx * oy - qy * ox); if (X.kav && d > 11000 && m.t < 25) ay += (ix * ux + iz * uz) * X.kav * v * Math.min(1, (d - 11000) / 8000) * (iy < .55 ? 1 : 0) * 1.4 * (uy < .5 ? 1 : 0); }
if (X.ucus === 'suzul' || S.tur !== 'hava') ay += G0 * clamp(1 - uy * uy, 0, 1);
}
}
if (!at || m.dalis) {
if (X.ucus === 'hava' && m.t > .6) { const q = Math.min(1, dt / (m.by === W.me && A.oto ? .07 : S.tur === 'hava' ? .2 : .1)); ax = m.ax0 = m.ax0 + (ax - m.ax0) * q; ay = m.ay0 = m.ay0 + (ay - m.ay0) * q; az = m.az0 = m.az0 + (az - m.az0) * q; } const c = ax * ux + ay * uy + az * uz; ax -= ux * c; ay -= uy * c; az -= uz * c; let a = Math.sqrt(ax * ax + ay * ay + az * az); if (a > lim) { const k = lim / a; ax *= k; ay *= k; az *= k; a = lim; } m.gy2 = a / G0;
let nv = v; m.motor = X.yan ? m.t < X.yan : at; const top = S.v * m.vk;
if (at) nv = approach(v, top * 1.15, 40 * dt); else { if (m.motor) nv += (top * 1.12 / X.yan) * dt * (v < top ? 1 : 0); else if (m.vk < 1 && v > top) nv -= 60 * dt; if (X.gl && v < top) nv += (top - v) * .09 * dt; nv -= (X.c * rho * v * v * (1 + 1.6 * (a / (G0 * 26)) ** 2) + G0 * uy) * dt; }
let nx = m.vx + ax * dt, ny = m.vy + ay * dt, nz = m.vz + az * dt; const l = nv / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); m.vx = nx * l; m.vy = ny * l; m.vz = nz * l;
if (!m.motor && X.ucus === 'hava' && nv < 190) { boom('kucuk', m.x, m.y, m.z, 6); if (t) kacir(m, 'menzil'); sil(m); return; }
}
if (var1 && d < 900) {
const tg = m.yem || t || null, sx = tx - wx * dt - m.x, sy = ty - wy * dt - m.y, sz = tz - wz * dt - m.z, qx = wx - m.vx, qy = wy - m.vy, qz = wz - m.vz, vv = qx * qx + qy * qy + qz * qz || 1, raw = -(sx * qx + sy * qy + sz * qz) / vv, tc = clamp(raw, 0, dt), dx = sx + qx * tc, dy = sy + qy * tc, dz = sz + qz * tc, dm = Math.sqrt(dx * dx + dy * dy + dz * dz);
if (m.yem) { if (dm < 14 || raw < 0) { boom('fuze', m.x, m.y, m.z, S.r * .7); if (t || m.ilk && m.ilk.alive) patlat(m.x, m.y, m.z, S, m.by, m.tr, 'fuze', null, 0); return sil(m); } }
else if (tg) { const hv = isAir(tg), tem = hv ? tg.r * .45 : Math.min(9, tg.r * .5), fz = hv ? S.r * .8 + tg.r * .45 : tem; if (dm < tem || raw < dt && dm < fz && m.t > .25) { const px = m.x + m.vx * tc, py = m.y + m.vy * tc, pz = m.z + m.vz * tc; return patla(m, px, py, pz, tg, hv ? dm : Math.max(0, dm - 3)); } if (hv && raw < 0 && d > 60 && m.t > 1.2) { m.gec = (m.gec || 0) + dt; if (m.gec > .5) kacir(m, 'kacti'); } }
else if (m.nokta && dm < 8) return patla(m, tx, ty, tz, null, 0);
}
if (m.kil && !m.yem) kilPayi(m, dt); if (m.del) return;
m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; yonQ(m.vx, m.vy, m.vz, m.q); if (!m.hedef && !m.nokta && !m.kay && !m.yem) { m.bos = (m.bos || 0) + dt; if (m.bos > 3.2) { boom('kucuk', m.x, m.y, m.z, 6); return sil(m); } }
yereDeg(m, dt);
}
function kilPayi(m, dt) { const e = W.me; if (!e || !e.alive) { m.kil = 0; return; } const x = e.x - m.x, y = e.y - m.y, z = e.z - m.z, d = Math.sqrt(x * x + y * y + z * z), va = (x * (m.vx - e.vx) + y * (m.vy - e.vy) + z * (m.vz - e.vz)); if (d > 400) { if (va < 0) m.kil = 0; return; } if (d > 260 && va > 0 || va > 0 && va / d * dt * 2 < d - 60) return; m.kil = 0; m.bitti || iska(m); boom('fuze', m.x, m.y, m.z, m.S.r * .9); if (fxOn('shake')) FX.shake(clamp(.55 - d / 700, .15, .5)); BUS.emit('kilpayi', { e, m, d }); W.del(m); }
function yereDeg(m, dt) {
const h = GEO.h(m.x, m.z); if (m.y > h + 1) { if (m.X.ucus === 'serbest' || m.X.ucus === 'roket') carpan(m, h, dt); return; } if (m.del) return; const v = Math.abs(m.vy) || 1, b = clamp((h - m.y) / v, 0, dt * 1.5), x = m.x - m.vx * b, z = m.z - m.vz * b; let t = null, bd = 1e9;
if (m.S.tur !== 'hava') for (const a of GL) { const d = Math.hypot(a.x - x, a.z - z); if (d < a.r + m.S.r && d < bd && a.tr !== m.tr) { bd = d; t = a; } } if (m.S.tur === 'hava') { boom('kucuk', x, h, z, 8); return sil(m); }
if (!t) iska(m); patla(m, x, h, z, t, t ? bd : 0);
}
function carpan(m, h, dt) { if (m.y > h + 70) return; for (const a of GL) { const H = a.top || a.r * .5, dx = a.x - m.x, dz = a.z - m.z; if (m.y < a.y + H && dx * dx + dz * dz < a.r * a.r * .3 && a.tr !== m.tr) { patla(m, m.x, m.y, m.z, a, 0); return; } } }
function alcak(m, dt, d, ix, iy, iz, v, lim, X) {
const S = m.S, hd = Math.hypot(ix, iz) || 1, D = d * hd; if (!m.dalis && D < X.dal) m.dalis = true; if (m.dalis) return; const yc = Math.atan2(m.vx, -m.vz); let hv = Math.hypot(m.vx, m.vz) || 1, dh = Math.atan2(ix, -iz) - yc; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); const w = clamp(dh * 1.6, -lim / v, lim / v), nh = yc + w * dt;
const fx = Math.sin(nh), fz = -Math.cos(nh); let H = Math.max(0, GEO.h(m.x, m.z)); if ((m.yn = (m.yn || 0) - dt) < 0) { m.yn = .15; m.on1 = Math.max(0, GEO.h(m.x + fx * 420, m.z + fz * 420), GEO.h(m.x + fx * 900, m.z + fz * 900) - 40, GEO.h(m.x + fx * 1700, m.z + fz * 1700) - 190, GEO.h(m.x + fx * 3000, m.z + fz * 3000) - 480); }
H = Math.max(H, m.on1 || 0) + (m.t < 2.5 ? 60 : X.alt) + (D < X.zipla ? 190 : 0); m.dalis = false; const vyT = clamp((H - m.y) * .9, -70, 130); m.vy += clamp(vyT - m.vy, -45 * dt, 75 * dt); const sp = approach(v, S.v * m.vk, 25 * dt); hv = Math.sqrt(Math.max(2500, sp * sp - m.vy * m.vy)); m.vx = fx * hv; m.vz = fz * hv; m.motor = true;
}
function ara(m, t, ux, uy, uz) {
const S = m.S, X = m.X, x = t.x - m.x, y = t.y - m.y, z = t.z - m.z, d = Math.sqrt(x * x + y * y + z * z) || 1, co = (x * ux + y * uy + z * uz) / d, own = m.by === W.me, kol = own && A.oto; if (S.gud === 'gps') return t;
if (S.tur === 'hava') {
m.aktif = !X.akt && !X.sarh || !!X.akt && d < X.akt; if (m.t > 1.2 && co < Math.cos(X.fov * (kol ? 1.25 : 1) * D2R)) { kacir(m, 'kacti'); return null; }
if (m.ttg < 3.4 && d > 250 && Math.abs(t.g) > 4.5) { const vt = Math.sqrt(t.vx * t.vx + t.vy * t.vy + t.vz * t.vz) || 1, ca = (t.vx * x + t.vy * y + t.vz * z) / d / vt, us = t === W.me ? A.fis : own ? (kol ? .16 * G.sans : 1) : .6 + .8 * (t.skill === undefined ? .5 : t.skill); if (R() < .04 * Math.abs(t.g) / 8 * (.45 + .9 * Math.sqrt(Math.max(0, 1 - ca * ca))) * us) { kacir(m, 'kacti', R() < .3); return null; } }
if (S.gud === 'ir') { if (d > 900) { if (bulutVar(m, t) > .7 && R() < (kol ? .06 : .3)) { kacir(m, 'bulut', true); return null; } if (!gorus(m, t)) { if (++m.ncT > (kol ? 4 : 1)) { kacir(m, 'arazi', true); return null; } } else m.ncT = 0; } return t; }
if (X.sarh) { const b = m.by; if (!b.alive || b.radarOn === false) { kacir(m, 'kapali'); return null; } if (!gorus(b, t, (b.top || 8) + 3)) { if (++m.ncT > 3) { kacir(m, 'arazi'); return null; } } else m.ncT = 0; }
else if (!m.aktif) { const b = m.by, bil = b.alive && (gorTaze(m, t) < 2.5 || b.kilit && b.kilit.hedef === t); if (!bil) { if (++m.ncT > (kol ? 25 : 10)) { kacir(m, 'kacti'); return null; } } else m.ncT = 0; return t; }
else if (d > 700 && !gorus(m, t)) { if (++m.ncT > (kol ? 5 : 2)) { kacir(m, 'arazi', true); return null; } return t; }
if (d < 9000 && d > 500 && !kol) { const vr = Math.abs(t.vx * x + t.vy * y + t.vz * z) / d, us = t === W.me ? A.fis : 1; if (vr < 55 * Math.sqrt(us) && y < d * .12) { m.nt = (m.nt || 0) + .2; if (m.nt > 1 && R() < .035 * us * (t.jamOn ? 1.8 : 1)) { m.nt = 0; kacir(m, 'kacti', true); return null; } } else m.nt = 0; }
} else if (S.gud === 'arh') {
if (t.k === 'gemi') { const a = atisi(t); if (d < 3200 && !m.yemB && a && a.yem) { m.yemB = true; if (t._yemT === undefined || W.t - t._yemT > 9) { t._yemT = W.t; if (R() < a.yem * (.5 + (t.skill === undefined ? .5 : t.skill)) * (kol ? .35 : 1)) { if (fxOn('flare')) for (let i = 0; i < 4; i++) FX.flare(t.x + gs() * 30, t.y + 25, t.z + gs() * 30, gs() * 25, 30 + 10 * R(), gs() * 25, { t: 5 }); m.nokta = true; m.gx = t.x + (R() < .5 ? 1 : -1) * (150 + 80 * R()); m.gy = 2; m.gz = t.z + (R() < .5 ? 1 : -1) * (120 + 90 * R()); m.son = t; m.hedef = null; iska(m); BUS.emit('lost', { e: m, why: 'yem', at: t }); return null; } } } }
}
return t;
}
const FL = []; for (let i = 0; i < 24; i++) FL.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0 }); let fln = 0;
function flare(e) {
const S = e.sil; if (!e.alive || !S || !(S.fl > 0)) return false; const s = st(e); if (W.t < s.tFl) return false; S.fl--; s.tFl = W.t + .85; s.flN = 4; s.flT = 0; s.sonFl = W.t; BUS.emit('fisek', e);
const f = FL[fln = (fln + 1) % FL.length], u = Q.rot(e.q, 0, -1, 0, T3); f.x = e.x; f.y = e.y; f.z = e.z; f.vx = e.vx * .75 + u[0] * 30; f.vy = e.vy * .75 + u[1] * 30; f.vz = e.vz * .75 + u[2] * 30; f.t = 4.5; const us = (e === W.me ? A.fis : .7 + .6 * (e.skill || .5)) * mod(e, 'fisek');
for (const m of ML) {
if (m.hedef !== e || !m.S.don || m.S.tur !== 'hava' || m.mes > 7000) continue; const T = m.ttg, x = e.x - m.x, y = e.y - m.y, z = e.z - m.z, d = Math.sqrt(x * x + y * y + z * z) || 1, arka = (e.vx * x + e.vy * y + e.vz * z) / d / (Math.hypot(e.vx, e.vy, e.vz) || 1), za = T > 7 ? .3 : T > 4.5 ? .75 : T > .7 ? 1 : .35; let p;
if (m.S.gud === 'ir') p = .42 * za * (1 - .45 * (e.ab || 0)) * (arka > .6 ? .85 : 1.15); else p = .17 * za * (Math.abs(arka) < .35 ? 2.5 : 1) * (e.jamOn ? 1.5 : 1); if (Math.abs(e.g) > 4) p *= 1.25; if (m.by === W.me && A.oto) p *= .42 * G.sans;
if (R() < p * us) { const ir = m.S.gud === 'ir'; kacir(m, ir ? 'fisek' : 'saman'); m.yem = f; }
} return true;
}
function karistir(e) { const S = e.sil; if (!S || !e.alive) return false; if (S.jam === undefined) S.jam = 1; if (e.jamOn) return false; if (S.jam < .35) return false; e.jamOn = true; return true; }
const BN = 900, B = new Float32Array(BN * 8), BO = new Array(BN), BT = new Array(BN).fill(null); let bn = 0;   // x y z vx vy vz life points
function gun(e, on) { e.atesG = !!on; }
function lead(e, t, o) { o = o || st(e).ld; const x = t.x - e.x, y = t.y - e.y + (isYer(t) ? (t.top || t.r * .5) * .4 : 0), z = t.z - e.z, vx = t.vx - e.vx, vy = t.vy - e.vy, vz = t.vz - e.vz; let T = Math.sqrt(x * x + y * y + z * z) / TOP.v; for (let i = 0; i < 4; i++) { const a = x + vx * T, b = y + vy * T + .5 * G0 * T * T, c = z + vz * T; T = Math.sqrt(a * a + b * b + c * c) / TOP.v; } o.x = e.x + x + vx * T; o.y = e.y + y + vy * T + .5 * G0 * T * T; o.z = e.z + z + vz * T; o.t = T; return o; }
const LD = { x: 0, y: 0, z: 0, t: 0 };
function mermiAt(x, y, z, vx, vy, vz, life, pts, own, cand) { if (bn >= BN) return; const i = bn * 8; B[i] = x; B[i + 1] = y; B[i + 2] = z; B[i + 3] = vx; B[i + 4] = vy; B[i + 5] = vz; B[i + 6] = life; B[i + 7] = pts; BO[bn] = own; BT[bn] = cand; bn++; }
function top(e, dt) {
const S = e.sil, s = st(e); if (S.isi === undefined) { S.isi = 0; S.kizgin = false; } e.atesV = false; const me = e === W.me;
if (!e.atesG || !(S.gun > 0) || S.kizgin) { S.isi = Math.max(0, S.isi - dt * .22); if (S.kizgin && S.isi < .35) S.kizgin = false; return; }
S.isi += dt / (me && A.oto ? 11 : 6); if (S.isi >= 1) { S.isi = 1; S.kizgin = true; if (me) BUS.emit('kizgin', e); } e.atesV = true;
if (W.t - s.cndT > .2) { s.cndT = W.t; const C = s.cnd, f = Q.rot(e.q, 0, 0, -1, T3); C.length = 0; for (let k = 0; k < 2; k++) for (const t of k ? GL : JL) { if (t.tr === e.tr || t === e || C.length > 7) continue; const x = t.x - e.x, y = t.y - e.y, z = t.z - e.z, d = Math.sqrt(x * x + y * y + z * z); if (d < 2600 && (x * f[0] + y * f[1] + z * f[2]) / (d + 1) > .8 || d < 120) C.push(t); }
s.magT = null; let b = 1e9; for (const t of C) if (t.tr !== 2) { lead(e, t, LD); const x = LD.x - e.x, y = LD.y - e.y, z = LD.z - e.z, d = Math.sqrt(x * x + y * y + z * z) || 1, an = Math.acos(clamp((x * f[0] + y * f[1] + z * f[2]) / d, -1, 1)) * R2D + (t === e.kilit.hedef ? -1.5 : 0); if (an < b) { b = an; s.magT = t; } } }
s.acc += TOP.hizi * dt; const f = Q.rot(e.q, 0, 0, -1, T3); let fx = f[0], fy = f[1], fz = f[2]; const t = s.magT, mg = me ? A.mik : 1.2;
if (t && t.alive && mg) { lead(e, t, LD); let x = LD.x - e.x, y = LD.y - e.y, z = LD.z - e.z; const d = Math.sqrt(x * x + y * y + z * z) || 1; x /= d; y /= d; z /= d; const an = Math.acos(clamp(x * fx + y * fy + z * fz, -1, 1)) * R2D; if (an < mg && d < TOP.menzil * 1.15) { fx = x; fy = y; fz = z; } }
const p = Q.rot(e.q, .9, .35, -e.J.len * .32, T4), ss = TOP.sac * (me ? A.sac : 1.15 + (1 - e.skill) * 1.6) * (!me && t === W.me ? A.iz : 1), pts = TOP.pts * mod(e, 'top');
while (s.acc >= 1 && S.gun > 0) {
s.acc--; S.gun--; const a = fx + gs() * ss, b = fy + gs() * ss, c = fz + gs() * ss, k = R() * dt, vx = a * TOP.v + e.vx, vy = b * TOP.v + e.vy, vz = c * TOP.v + e.vz, X = e.x + p[0] + vx * k, Y = e.y + p[1] + vy * k, ZZ = e.z + p[2] + vz * k; mermiAt(X, Y, ZZ, vx, vy, vz, 1.75, pts, e, null);
if (fxOn('tracer') && (S.gun & (me ? 1 : 3)) === 0) FX.tracer(X, Y, ZZ, vx, vy, vz, TR[e.tr === 0 ? 0 : 1]);
}
if ((s.muz -= dt) < 0) { s.muz = .045; if (fxOn('muzzle')) FX.muzzle(e); }
}
const FLO = { t: 4 }, TR = [{ t: 1.7, tr: 0, big: false }, { t: 1.7, tr: 1, big: false }], TRA = { t: 3, tr: 1, big: true }, TRF = { t: 3, tr: 0, big: true };
function degdi(i, t, dt, k) { const wx = B[i + 3] - t.vx, wy = B[i + 4] - t.vy, wz = B[i + 5] - t.vz, sx = t.x - t.vx * dt - B[i], sy = t.y - t.vy * dt - B[i + 1], sz = t.z - t.vz * dt - B[i + 2], tc = clamp((sx * wx + sy * wy + sz * wz) / (wx * wx + wy * wy + wz * wz), 0, dt), dx = sx - wx * tc, dy = sy - wy * tc, dz = sz - wz * tc, r = isYer(t) ? t.r * .7 : t.r * .52 * k; YB[0] = -dx; YB[1] = -dy; YB[2] = -dz; return dx * dx + dy * dy + dz * dz < r * r; }
function vurgu(t, pts, by, why) { const s = st(t); s.tp += pts; s.tby = by; s.tw = why; if (!s.tpT) s.tpT = W.t; }
function mermiler(dt) {
for (let n = bn - 1; n >= 0; n--) {
const i = n * 8, o = BO[n], c = BT[n]; let hit = null, son = false; if (c) { if (c.alive && degdi(i, c, dt, 1)) hit = c; } else { const C = st(o).cnd, k = o === W.me ? (A.oto ? 1.45 : 1.1) : 1; for (let j = 0; j < C.length; j++) if (C[j].alive && degdi(i, C[j], dt, k)) { hit = C[j]; break; } }
if (hit) { son = true; yerle(hit, YB[0], YB[1], YB[2], B[i + 3], B[i + 4], B[i + 5]); vurgu(hit, B[i + 7] * (c ? 1 : clamp(.35 + (B[i + 6] - .5) * 1.1, .35, 1)), o, c ? 'ucaksavar' : 'top'); if (fxOn('hit')) { const u = R(), a = gs(), b = gs(); if (isAir(hit) && fxOn('vurus')) { const s = st(hit), g = gen(hit), L = (hit.J && hit.J.len || hit.r * 1.6) * .42, xx = clamp(s.yx * .9 + z2() * .22, -.92, .92), zz = L * (Math.abs(xx) > .3 ? .15 + .35 * Z_() : s.on ? -1 + 1.4 * Z_() : 1 - 1.3 * Z_()), p = Q.rot(hit.q, xx * g, .35 * z2() + .2, zz, T4); FX.vurus(hit, hit.x + p[0], hit.y + p[1], hit.z + p[2], hit === W.me ? 1.4 : 1); } else { const x = hit.x + a * hit.r * .3, y = Math.max(hit.y, 0) + u * (hit.top || hit.r * .5) * .8, z = hit.z + b * hit.r * .3; FX.hit(x, y, z, KM); if ((B[i + 4] < 0 || hit.k === 'gemi') && Z_() < .3 && fxOn('sekme')) FX.sekme(x, y, z, B[i + 3], B[i + 4], B[i + 5]); } } }
else {
B[i] += B[i + 3] * dt; B[i + 1] += B[i + 4] * dt; B[i + 2] += B[i + 5] * dt; B[i + 4] -= G0 * dt; if ((B[i + 6] -= dt) <= 0) son = true;
else if (((n + tik) & 3) === 0 && B[i + 1] < 5200) { const h = GEO.h(B[i], B[i + 2]); if (B[i + 1] < h) { son = true; if (fxOn('hit') && !c) { const su = GEO.sea(B[i], B[i + 2]); FX.hit(B[i], h, B[i + 2], su ? KS : KY); if (!su && fxOn('sekme') && Z_() < .09 && -B[i + 4] < .6 * Math.hypot(B[i + 3], B[i + 5])) FX.sekme(B[i], h, B[i + 2], B[i + 3], B[i + 4], B[i + 5]); } } }
}
if (son) { bn--; if (n !== bn) { const l = bn * 8; for (let q = 0; q < 8; q++) B[i + q] = B[l + q]; BO[n] = BO[bn]; BT[n] = BT[bn]; } BO[bn] = BT[bn] = null; }
}
}
const FK = []; for (let i = 0; i < 48; i++) FK.push({ t: -1, x: 0, y: 0, z: 0, by: null });
function flakAt(t, x, y, z, by) { for (const f of FK) if (f.t < 0) { f.t = t; f.x = x; f.y = y; f.z = z; f.by = by; return; } }
function flaklar(dt) { for (const f of FK) if (f.t >= 0 && (f.t -= dt) < 0) { f.t = -1; boom('flak', f.x, f.y, f.z, 9); for (const a of JL) if (hostile(a, f.by)) { const d = Math.hypot(a.x - f.x, a.y - f.y, a.z - f.z); if (d < 42) hasar(a, 11 * (1 - d / 42) + 1, f.by, 'ucaksavar'); } } }
const ISIM = ['motor', 'kanat', 'kuyruk', 'sensor']; let yerAd = '';
function kopma(e, k) { const s = st(e); if (s[k + 'K']) return; s[k + 'K'] = 1; const yan = yanOf(e) * (k === 'kanat' ? 1 : -1); if (e.hasar && !(e.hasar[k] > .8)) e.hasar[k] = .8; if (k === 'kanat') { e.kopukYan = yan; if (e.hasar) e.hasar.yan = yan; } if (fxOn('kopar')) FX.kopar(e, yan, { k }); BUS.emit('kopma', { e, k, yan }); }
function yonOf(e, by) { if (!by || by === e || by.x === undefined) return null; let a = Math.atan2(by.x - e.x, -(by.z - e.z)) * R2D - (e.hdg || 0); a = ((a + 540) % 360 + 360) % 360 - 180; return a; }
function hasar(e, pts, by, why) {
if (!e || !e.alive || !(pts > 0)) return false; const s = st(e), me = e === W.me, kaza = why === 'yer' || why === 'carpisma' || why === 'yangin';
if (by && by !== e && by.tr === e.tr && !kaza) { if (A.oto) return false; pts *= .3; }
if (!kaza) { if (me) pts *= A.al; else if (by && by === W.me) pts *= A.vur * mod(by, 'vur'); else if (e.tr === 0 && A.oto) pts *= .6; pts /= mod(e, 'zirh'); }
if (e.tr === 2 && e.k !== 'parasut' && by && !s.siv) { s.siv = true; BUS.emit('sivil', { e, by }); setTimeoutSim(s); }
yerAd = ''; let oran = pts / (e.hpMax || 100); if (!(e.hp >= 0)) e.hp = 1;
if (e.hasar && !kaza) {                                                // points go to a part; sometimes a critical hit
const r = R(), yT = s.yT > W.t - .2, lx = yT ? Math.abs(s.yx) : 0, k0 = why === 'fuze' && r < .45 ? 0 : r < .5 ? 1 : r < .72 ? 2 : r < .84 ? 3 : 0, /* where it struck decides: far out it can only be the wing, in the middle the hull */ k = !yT ? k0 : lx > .45 ? 1 : k0 === 1 && lx < .16 ? (s.on ? 3 : 2) : k0, n = ISIM[k]; yerAd = n; const once = e.hasar[n]; let kr = R() < (why === 'top' ? .05 : .12); if (me && A.oto) kr = false; e.hasar[n] = Math.min(1, e.hasar[n] + oran * (.7 + .7 * R()) * (kr ? 2 : 1)); if (k === 1 && yT && lx > .1 && !s.kanatK) e.hasar.yan = s.yx < 0 ? -1 : 1; /* fdm: this wing hangs */ if (me && A.oto && k > 0 && k < 3) e.hasar[n] = Math.min(e.hasar[n], .74); /* with help on the wing stays on */ if (once <= .75 && e.hasar[n] > .75 && (k === 1 || k === 2)) kopma(e, n); if (kr) { oran *= 1.3; BUS.emit('kritik', { e, by, n }); }
if (e.hasar.motor > .5 && !s.yan && R() < .35 + oran) { s.yan = me && A.oto ? 4 : 9; e.yanik = true; }
}
if (e.hpMin > 0 && why !== 'yer' && why !== 'carpisma') oran = Math.min(oran, Math.max(0, e.hp - e.hpMin)); /* a duel of the story: no salvo ends it before its time */
e.hp -= oran; s.sonHit = W.t; if (by && by !== e) { s.sonBy = by; let v = null; for (const q of s.vur) if (q.e === by) v = q; if (v) { v.p += pts; v.t = W.t; } else s.vur.push({ e: by, p: pts, t: W.t }); }
if (me && fxOn('shake') && why !== 'yangin') FX.shake(clamp(oran * 3, .15, 1)); if (why !== 'yangin') BUS.emit('hit', { e, by, pts, why, yer: yerAd, yan: s.yT > W.t - .2 ? s.yx : 0, yon: me ? yonOf(e, by) : null }); if (e.hp <= 1e-6) { oldur(e, by, why, oran); return true; } return false;
}
const setTimeoutSim = s => { s.sivT = W.t; };
const SEC = []; const sonra = (t, f) => { SEC.push({ t: W.t + t, f }); };
function oldur(e, by, why, oran) {
const s = st(e); e.hp = 0; e.alive = false; e.atesG = e.atesV = false; e.jamOn = false; if ((!by || by === e) && s.sonBy && W.t - s.sonHit < 25 || why === 'yangin') by = s.sonBy; const as = []; for (const q of s.vur) if (q.e !== by && W.t - q.t < 60 && q.p > e.hpMax * .15) as.push(q.e);
if (isAir(e)) havaOlum(e, why, oran, s); else if (isYer(e)) yerOlum(e, by, s); else if (isMer(e)) { boom('kucuk', e.x, e.y, e.z, 8); sonra(0, () => { if (!e.del) W.del(e); }); }
if (e.mws) { e.mws.length = 0; e.rwr.length = 0; } BUS.emit('kill', { e, by, why, asist: as });
}
const pilotsuz = e => e.k === 'iha' || e.type === 'kizil' || e.type === 'iha';
function havaOlum(e, why, oran, s) {
const buyuk = e.r > 14, me = e === W.me; if (why === 'yer') { const su = GEO.sea(e.x, e.z), h = Math.max(0, GEO.h(e.x, e.z)); boom(su ? 'su' : 'agir', e.x, h, e.z, e.r * 3); if (!su && fxOn('fire')) FX.fire(e.x, h, e.z, e.r); e.dus = null; sonra(.1, () => { if (!e.del && e !== W.me) W.del(e); }); return; }
const parca = !buyuk && (e.r < 3 || why === 'carpisma' || R() < (me ? .12 : oran > .9 ? .5 : why === 'fuze' ? .33 : .12)); boom('hava', e.x, e.y, e.z, e.r * (parca ? 4.2 : 2.7), e); if (fxOn('debris')) FX.debris(e);
if (parca) { e.dus = null; sonra(.1, () => { if (!e.del && e !== W.me) W.del(e); }); }
else {
const a = R() < .5 ? -1 : 1, g1 = gs(), g2 = gs(), r1 = R(), H = e.hasar, z = Z_(), jet = e.k === 'jet' && !!e.J, d = e.dus = { k: 'dus', t: 0, a, rx: g1 * .5 - .25, ry: g2 * .5, rz: a * (buyuk ? .3 + .25 * r1 : .9 + 2.2 * r1), wx: 0, wy: 0, wz: (e.pq || 0) * D2R, son: buyuk ? .8 : 99, kop: 0, al: .05, kl: .55 };
if (e.k === 'heli') { d.k = 'viril'; d.vir = a * 4.4; d.dal = .15; }
else if (jet && !buyuk) { const kn = H ? H.kanat : 0, ky = H ? H.kuyruk : 0; if (st(e).kanatK || z < .34 + kn * .3) { d.k = 'kanat'; d.a = yanOf(e); kopma(e, 'kanat'); d.rz = d.a * (3.4 + 3.2 * r1); d.al = .075; d.kl = .4; } else if (st(e).kuyrukK || z < .52 + ky * .2) { d.k = 'kuyruk'; kopma(e, 'kuyruk'); d.rx = (g1 < 0 ? -1 : 1) * (2.2 + 1.8 * r1); d.rz = a * .8; d.kl = .25; } else if (z < .74 && e.tas < 260) { d.k = 'viril'; d.vir = a * (1.9 + 1.1 * r1); d.dal = .3 + .25 * Z_(); d.kl = .1; } if (Z_() < .45) d.son = 1.1 + 3 * Z_(); }
if (fxOn('trail')) FX.trail(e, 'duman');
}
if (!pilotsuz(e) && e.k !== 'heli' && e.y - GEO.h(e.x, e.z) > 70 && (me || R() < .85)) sonra(parca ? .15 : .7 + .5 * R(), () => { if (e.del && !parca) return; const p = mkE({ k: 'parasut', type: 'parasut', ad: e.pilotAd || 'Pilot', tr: 2, kim: e, tr0: e.tr, x: e.x, y: e.y + 6, z: e.z, vx: e.vx * .5, vy: Math.max(8, e.vy * .3 + 22), vz: e.vz * .5, r: 3, hpMax: 1e9, t: 0 }); if (e.q) { const u = Q.rot(e.q, 0, 1, 0, T4), g = u[1] > -.2 ? 12 : 0; p.vx += u[0] * g; p.vz += u[2] * g; } W.add(p); if (fxOn('trail')) { FX.trail(p, 'bayrak'); p.rok = .55; } if (fxOn('light')) FX.light(p.x, p.y - 3, p.z, 0xffc080, 3, .4); BUS.emit('eject', e); });
}
function enkaz(e, dt) {
const d = e.dus, big = e.r > 14, q = e.q; d.t += dt; const v = Math.hypot(e.vx, e.vy, e.vz) || 1, rho = AIR.rho(e.y) / 1.225, rg = Q.rot(q, 1, 0, 0, T3), up = Q.rot(q, 0, 1, 0, T4), fw = Q.rot(q, 0, 0, -1, T5), vr = (e.vx * rg[0] + e.vy * rg[1] + e.vz * rg[2]) / v, vu = (e.vx * up[0] + e.vy * up[1] + e.vz * up[2]) / v, vf = (e.vx * fw[0] + e.vy * fw[1] + e.vz * fw[2]) / v, al = Math.atan2(-vu, vf), be = Math.atan2(vr, vf), vk = clamp(v * Math.sqrt(rho) / 170, .25, 1.5);
let hx = 0, hy = 0, hz = 0;
if (d.k === 'viril') { const c = d.vir; hx = c * rg[1] - 1.8 * (fw[1] + d.dal + .14 * Math.sin(d.t * 2.6)); hy = c * up[1]; hz = c * fw[1] + 1.8 * rg[1]; }
else if (d.k === 'kuyruk') { hx = d.rx * vk; hz = d.rz; hy = d.ry; }
else { const w = (big ? .55 : d.k === 'kanat' ? 1.5 : .95) * vk; hx = clamp(d.al - al, -1, 1) * w; hy = -clamp(be, -1, 1) * w; hz = d.rz * vk * Math.min(1, .35 + d.t * (big ? .12 : .5)); }
const kk = Math.min(1, dt * (big ? .9 : 2.4)); d.wx = (d.wx || 0) + (hx - (d.wx || 0)) * kk; d.wy = (d.wy || 0) + (hy - (d.wy || 0)) * kk; d.wz = (d.wz || 0) + (hz - (d.wz || 0)) * kk;
const sa = 1 - clamp(vf, 0, 1) ** 2, dr = rho * v * (.00016 + (big ? .0012 : .0017) * sa) * dt, L = clamp(rho * v * v * .0095 * clamp(al, -.35, .35) * (d.kl || .3), -40, 40) * dt; e.vx += up[0] * L - e.vx * dr; e.vy += up[1] * L - e.vy * dr - G0 * dt * (big ? .7 : .95); e.vz += up[2] * L - e.vz * dr;
e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; const f = dt * .5; DQ[0] = d.wx * f; DQ[1] = d.wy * f; DQ[2] = -d.wz * f; DQ[3] = 1; Q.mul(e.q, DQ, DR); e.q[0] = DR[0]; e.q[1] = DR[1]; e.q[2] = DR[2]; e.q[3] = DR[3]; Q.norm(e.q); Q.att(e); e.tas = v; e.ias = v / KT * Math.sqrt(AIR.rho(e.y)); e.alt = e.y / FT; e.ab = 0; e.g = 1; e.vort = 0; e.pq = d.wz * R2D; e.qq = d.wx * R2D;
if ((d.son -= dt) < 0) {
if (big) { d.son = .7 + R() * 1.4; boom('hava', e.x + gs() * e.r, e.y, e.z + gs() * e.r, e.r * .7, e); if (!d.kop && d.t > 3 && Z_() < .3) { d.kop = 1; d.rz = (d.a || 1) * 1.7; if (fxOn('kopar')) FX.kopar(e, d.a || 1, { k: 'kanat' }); } }
else { d.son = 99; const p = Q.rot(q, 0, 0, e.r * .4, T3); boom('hava', e.x + p[0], e.y + p[1], e.z + p[2], e.r * 1.5, e); if (fxOn('debris')) FX.debris(e); if (d.k !== 'kanat' && e.hasar && !st(e).kanatK) { d.k = 'kanat'; d.a = yanOf(e); kopma(e, 'kanat'); d.rz = d.a * (4 + 2 * Z_()); d.al = .07; } else if (d.k === 'kanat') { d.k = 'kuyruk'; d.rx = z2() < 0 ? -3.4 : 3.4; d.rz = (d.a || 1) * 2.5; } }
}
const h = GEO.h(e.x, e.z); e.ra = e.y - h; if (e.y < Math.max(0, h) + 1 || d.t > 80) { const su = GEO.sea(e.x, e.z); boom(su ? 'su' : 'agir', e.x, Math.max(0, h), e.z, e.r * 2.6); if (!su && fxOn('fire')) FX.fire(e.x, h, e.z, clamp(e.r * .9, 5, 16)); e.y = Math.max(0, h); e.dus = null; BUS.emit('dustu', e); if (e !== W.me) sonra(.05, () => { if (!e.del) W.del(e); }); }
}
const DQ = [0, 0, 0, 1], DR = [0, 0, 0, 1];
function yerOlum(e, by, s) {
const yk = /yakit|petrol|tanker/.test(e.type), mh = /depo|cephane|sam|gemi/.test(e.type), y = e.y + (e.top || e.r * .5) * .4; boom(yk ? 'yakit' : e.k === 'bina' ? 'yikim' : e.k === 'gemi' ? 'agir' : 'yer', e.x, y, e.z, clamp(e.r * 2.2, 14, 70)); if (fxOn('fire') && !GEO.sea(e.x, e.z)) FX.fire(e.x, e.y, e.z, clamp(e.r * .8, 5, 24));
if (yk || mh) { const n = 2 + (R() * 3 | 0); let t = 0; for (let i = 0; i < n; i++) { t += .45 + R() * 1.7; sonra(t, () => { const x = e.x + gs() * e.r, z = e.z + gs() * e.r; boom(yk ? 'yakit' : 'yer', x, y, z, clamp(e.r * (.9 + R()), 10, 45)); IK.pts = yk ? 75 : 55; IK.r = clamp(e.r * 1.6, 25, 75); patlat(x, y, z, IK, by, e.tr, 'patlama', null, 0); }); } }
if (mh || e.type === 'tank' || e.k === 'gemi') pisme(e, mh ? 16 : e.k === 'gemi' ? 12 : 6, y); if (e.k !== 'bina' && e.k !== 'gemi' && e.r < 14 && fxOn('debris')) FX.debris(e);
}
function pisme(e, n, y) { let t = .5; for (let i = 0; i < n; i++) { t += .12 + Z_() * Z_() * 1.5; sonra(t, () => { const m = W.me; if (m && Math.abs(m.x - e.x) + Math.abs(m.z - e.z) > 14000) return; const x = e.x + z2() * e.r * .5, z = e.z + z2() * e.r * .5, k = 1 + (Z_() * 3 | 0); if (fxOn('tracer')) for (let j = 0; j < k; j++) { const a = Z_() * 6.283, v = 90 + 190 * Z_(), el = .25 + 1.1 * Z_(); FX.tracer(x, y + 2, z, Math.cos(a) * Math.cos(el) * v, Math.sin(el) * v, Math.sin(a) * Math.cos(el) * v, PIS); } if (Z_() < .3) boom('kucuk', x, y + 1, z, 4 + 5 * Z_()); }); } }
const PIS = { t: 1.6, tr: 0, big: false };
const IK = { pts: 60, r: 40 };
function yaralar(e, dt) {
const s = st(e), me = e === W.me; if (s.yan > 0) { s.yan -= dt; if (!(me && A.oto && e.hp < .2)) { e.hp -= dt * .012; if (e.hp <= 0) { oldur(e, s.sonBy, 'yangin', 0); return; } } if (s.yan <= 0) { s.yan = 0; e.yanik = false; } }
if (me && A.oto && W.t - s.sonHit > 9 && e.hp < .8) { e.hp = Math.min(.8, e.hp + dt * .012); for (const n of ISIM) e.hasar[n] = Math.max(0, e.hasar[n] - dt * .015); }
}
const AG = [0, 0, 0];
function agiz(e, X) { AG[0] = e.x; AG[1] = e.y + (e.top || X.anten) * .7 + 1; AG[2] = e.z; if (typeof HEDEF !== 'undefined' && HEDEF.agiz) { AX.x = undefined; const r = HEDEF.agiz(e, AX) || AX; if (Array.isArray(r) || r[0] !== undefined) { AG[0] = r[0]; AG[1] = r[1]; AG[2] = r[2]; } else if (r.x !== undefined) { AG[0] = r.x; AG[1] = r.y; AG[2] = r.z; } } return AG; }
const AX = { x: 0, y: 0, z: 0 };
function birlik(e, X, d1) {
const s = st(e), sk = e.skill === undefined ? .5 : e.skill; if (!s.hz) { s.hz = true; e.fuzeN = X.fz ? X.n : 0; if (X.ara) e.radarOn = true; e.durum = X.ara ? 'arama' : 'bos'; s.err[0] = gs(); s.err[1] = gs(); s.err[2] = gs(); e.aim = null; } if (e.sus || e.yem) { e.durum = e.yem ? 'arama' : 'bos'; return; }
if (s.kapaliAt && W.t > s.kapaliAt) { s.kapaliAt = 0; s.kapali = W.t + 16 + 14 * R(); e.radarOn = false; e.durum = 'kapali'; } if (e.radarOn === false) { if (W.t < s.kapali) { s.h = e.hedef = null; s.iz = 0; s.ates = 0; if (!X.top) return; } else if (X.ara) { e.radarOn = true; e.durum = 'arama'; } }
if (X.fz && e.fuzeN <= 0) { if (!s.dolT) s.dolT = W.t + X.yen; if (W.t > s.dolT) { e.fuzeN = X.n; s.dolT = 0; } }
const reach = Math.max(X.r * 1.35, 5000), ant = (e.top || X.anten) + 3; let t = s.h; if (t && (!t.alive || t.del)) t = null; if (t) { const d = dist(e, t); if (d > reach * 1.15) t = null; }
s.sec1 = (s.sec1 || 0) + 1; if (s.sec1 % (t ? 10 : 3) === 0) { let b = null, bd = 1e9; for (const a of JL) { if (!hostile(e, a)) continue; const dx = a.x - e.x, dz = a.z - e.z; if (Math.abs(dx) > reach || Math.abs(dz) > reach) { if (X.r || !(Math.hypot(dx, dz) < X.ara)) continue; } const d = Math.sqrt(dx * dx + dz * dz + (a.y - e.y) ** 2), gr = X.ara ? X.ara * clamp(gorunur(a), .22, 1.5) * karisik(a) : 5000; if (d > Math.max(gr, 2200)) continue; const q = d * (a === t ? .7 : 1) + (X.fz && !X.top && (d < X.min || a.y - Math.max(0, GEO.h(a.x, a.z)) < X.alt) ? 40000 : 0); if (q < bd && gorus(e, a, ant)) { bd = q; b = a; const sa = st(a); if (e.radarOn) { if (e.tr === 0) sa.g0 = W.t; else sa.g1 = W.t; } } } if (b !== t) s.iz = 0; t = b; }
if (e.radarOn && W.me && hostile(e, W.me) && s.sec1 % 5 === 0) s.rp = t === W.me && s.gor || dist(e, W.me) < X.ara * .8 && gorus(e, W.me, ant); s.h = t; e.hedef = t; e.aim = t; if (!t || !X.r) { s.iz = 0; s.ates = 0; if (e.radarOn !== false) e.durum = X.ara ? 'arama' : 'bos'; return; }
const d = dist(e, t), ra = t.y - Math.max(0, GEO.h(t.x, t.z)), me = t === W.me, zor = me ? A.iz : 1.15; if (s.gorH !== t || s.sec1 % 2 === 0) { s.gorH = t; s.gor = gorus(e, t, ant); } const gor = s.gor; if (gor && e.radarOn) { const sa = st(t); if (e.tr === 0) sa.g0 = W.t; else sa.g1 = W.t; }
if (X.fz && e.radarOn !== false) {
const F = FZ[X.fz], alt = X.alt * (1.15 - .35 * sk), gr = X.ara * clamp(gorunur(t), .22, 1.5) * karisik(t) * .62, goz = gor && ra > alt && t.y - e.y < X.ust && d < Math.min(X.r * 1.25, Math.max(gr, 2500));
if (goz) s.iz += d1 / (X.iz * (1.35 - .7 * sk) * zor * (t.jamOn ? 1.8 : 1) * (destek(e) ? .8 : 1)); else s.iz = Math.max(0, s.iz - d1 / 2.2); s.iz = Math.min(s.iz, 1.2); e.durum = e.fuzeN <= 0 ? 'dolum' : s.iz > .15 ? 'takip' : 'arama';
if (s.iz >= 1 && goz && e.fuzeN > 0 && W.t > s.tF && d > X.min && d < X.r * (.94 - .2 * clamp((t.vx * (t.x - e.x) + t.vz * (t.z - e.z)) / d / 300, -.2, 1))) {
let c = 0; for (const m of ML) if (m.hedef === t && m.tr === e.tr) c++; if (me ? banaYer() : c < 2) { if (me) yerAtti(); firlat(e, F, t, X); e.fuzeN--; s.tF = W.t + X.dol * (1.4 - .6 * sk) * (me ? A.iz : 1); e.durum = 'ates'; if (me) G.son = W.t; }
}
}
const T = X.top; if (T) {
const rr = T.flak || T.r; if (gor && d < rr * 1.05 && t.y - e.y < (T.flak ? 3700 : T.r)) { if (s.ates <= 0 && W.t > s.atesT) { s.ates = .9 + .8 * R(); s.atesT = W.t + s.ates + (1.1 + 1.6 * R()) * (me ? A.iz : 1) * (1.4 - .7 * sk); s.err[0] = gs(); s.err[1] = gs(); s.err[2] = gs(); } if (!X.fz && s.ates > 0) e.durum = 'ates'; else if (!X.fz) e.durum = 'takip'; } else s.ates = 0;
}
if (X.ciws) yakinSavunma(e, X, sk);
}
const destek = e => { for (const a of GL) if ((a.type === 'radar' || a.type === 'ewr') && a.tr === e.tr && a.radarOn !== false && Math.abs(a.x - e.x) < 45000 && Math.abs(a.z - e.z) < 45000) return true; return false; };
function firlat(e, F, t, X) {
const x = t.x - e.x, y = t.y - e.y, z = t.z - e.z, h = Math.hypot(x, z) || 1, el = clamp(Math.atan2(y, h) + (F.id === 'sam_k' ? .22 : .5), .35, 1.35), c = Math.cos(el), v0 = 55, g = agiz(e, X), m = mermi(F, F, F.id, e, t, g[0], g[1], g[2], x / h * c * v0, Math.sin(el) * v0, z / h * c * v0); m.ad = F.ad; m.guc = t === W.me ? A.fg : .75 + .35 * (e.skill === undefined ? .5 : e.skill); m.vk = t === W.me ? A.fv : 1; yonQ(m.vx, m.vy, m.vz, m.q); W.add(m); BUS.emit('fire', { e, w: F, hedef: t }); BUS.emit('launch', { e: m, by: e, at: t }); return m;
}
function yakinSavunma(e, X, sk) { for (const m of ML) { if (!hostile(e, m) || m.S.tur === 'hava' || m.type === 'roket') continue; const x = m.x - e.x, y = m.y - e.y, z = m.z - e.z, d = Math.sqrt(x * x + y * y + z * z); if (d > 2100 || d < 60) continue; if (fxOn('tracer')) { const k = 1000 / d, T = d / 1000; for (let i = 0; i < 2; i++) FX.tracer(e.x, e.y + 10, e.z, (x + m.vx * T) * k + gs() * 14, (y + m.vy * T) * k + gs() * 14, (z + m.vz * T) * k + gs() * 14, TRA); } if (R() < X.ciws * (.4 + sk) * (m.by === W.me && A.oto ? .35 : 1)) { boom('fuze', m.x, m.y, m.z, 10); m.why = 'savunma'; BUS.emit('lost', { e: m, why: 'savunma', at: e }); sil(m); } return; } }
function birlikTop(e, X, dt) {
const s = st(e), T = X.top, t = s.h; if (!(s.ates > 0) || !t || !t.alive) return; s.ates -= dt; const me = t === W.me, sk = e.skill === undefined ? .5 : e.skill; s.acc += T.hiz * dt; if (s.acc < 1) return; s.acc--; const ag = agiz(e, X), x0 = ag[0], y0 = ag[1], z0 = ag[2];
const x = t.x - x0, y = t.y - y0, z = t.z - z0, d = Math.sqrt(x * x + y * y + z * z) || 1, tf = d / T.v, wx = t.vx, wy = t.vy, wz = t.vz, px = x + wx * tf, py = y + wy * tf + 4.9 * tf * tf, pz = z + wz * tf, L = Math.sqrt(px * px + py * py + pz * pz) || 1, sg = T.sac * (1.5 - sk) * (me ? A.iz : 1), e1 = s.err;
if (d < T.r) { const a = px / L + (e1[0] * .9 + gs() * .7) * sg, b = py / L + (e1[1] * .9 + gs() * .7) * sg, c = pz / L + (e1[2] * .9 + gs() * .7) * sg, vx = a * T.v, vy = b * T.v, vz = c * T.v; mermiAt(x0, y0, z0, vx, vy, vz, 3.4, T.pts, e, t); if (fxOn('tracer') && R() < .6) FX.tracer(x0, y0, z0, vx, vy, vz, e.tr === 0 ? TRF : TRA); if ((s.muz -= dt * 4) < 0) { s.muz = .3; if (fxOn('muzzle')) FX.muzzle(x0, y0, z0, 2); } }
if (T.flak && d < T.flak && R() < (d > T.r * .6 ? .3 : .1) * (me ? A.flak : 1)) { const q = d * sg * (me ? .9 : 1.5) + (me ? 34 : 12), rg = 1 + gs() * .07 * (me ? 1.4 : 1); flakAt(tf * rg * 1.1, e.x + px * rg + (e1[0] + gs()) * q, y0 + py * rg + (e1[1] + gs()) * q, e.z + pz * rg + (e1[2] + gs()) * q, e); }
}
const mesUyar = m => m.S.gud === 'ir' ? (A.oto ? 14000 : A === YAR.orta ? 7500 : 4500) : 60000, byMes = (a, b) => a.mes - b.mes;
function uyari(e) {
const M = e.mws; M.length = 0; for (const m of ML) if (m.hedef === e && m.S.tur === 'hava' && m.tr !== e.tr && m.mes < mesUyar(m) && (m.S.gud === 'ir' || m.aktif || m.X.sarh || m.mes < 16000)) M.push(m); if (M.length > 1) M.sort(byMes); const s = st(e), on = M.length > 0; if (on !== s.mw) { s.mw = on; BUS.emit('mws', { e, on }); }
e.mwsT = 99; e.mwsYon = 0; if (on) { const m = M[0]; let T = 99; for (const q of M) if (q.ttg < T) T = q.ttg; e.mwsT = T; const b = yonu(e, m), a = Math.abs(b); e.mwsYon = a > 68 && a < 112 ? 0 : a < 90 ? (b >= 0 ? -1 : 1) : (b >= 0 ? 1 : -1); if (m.S.gud === 'radar' && T < 7 && !e.jamOn && e.sil && (e === W.me ? A.oto : e.ai && R() < .12 * e.skill) && (e.sil.jam === undefined || e.sil.jam > .9)) karistir(e); if (e === W.me && A.oto && !e.elFisek && T < 2.3 && e.sil && e.sil.fl > 0 && W.t - (s.sonFl || -9) > 2.2) { flare(e); BUS.emit('otofisek', e); } }
}
const yonu = (e, a) => wrap180(Math.atan2(a.x - e.x, -(a.z - e.z)) * R2D - Math.atan2(e.vx, -e.vz) * R2D);
function rwr(e) {
const s = st(e), L = e.rwr, P = s.rw; L.length = 0; const ekle = (a, k) => { const n = L.length; if (n > 15) return; const o = P[n] || (P[n] = { e: null, brg: 0, k: '', d: 0 }); o.e = a; o.k = k; o.d = dist(e, a); o.brg = yonu(e, a); L.push(o); };
for (const m of ML) if (m.hedef === e && m.tr !== e.tr && m.S.gud === 'radar') ekle(m, 'fuze');
for (const a of JL) if (hostile(a, e) && a.J && a.J.radar) { const d = dist(a, e), K = a.kilit; if (K && K.hedef === e && K.p > .05) { const w = eldeki(a); if (w && w.gud === 'radar') { ekle(a, 'takip'); continue; } } if (d < a.J.radar * 700) { const f = Q.rot(a.q, 0, 0, -1, T3); if ((f[0] * (e.x - a.x) + f[1] * (e.y - a.y) + f[2] * (e.z - a.z)) / d > .5) ekle(a, 'tarama'); } }
for (const g of GL) { if (!hostile(g, e) || g.radarOn !== true) continue; const X = atisi(g), d = dist(g, e); if (!X || d > X.ara * 1.1) continue; const gs1 = st(g); if (gs1.h === e && gs1.iz > .15) ekle(g, 'takip'); else if (e === W.me && gs1.rp && d < X.ara) ekle(g, 'tarama'); }
}
function radar(e) {
const s = st(e); if (W.t - s.rdT < .1) return s.rl; s.rdT = W.t; const L = s.rl || (s.rl = []), P = s.rd; L.length = 0; const h = Math.atan2(e.vx, -e.vz), c = Math.cos(h), n = Math.sin(h); let i = 0;
const ekle = (t, k, tz) => { const o = P[i] || (P[i] = { e: null, x: 0, z: 0, d: 0, brg: 0, k: '', tr: 0, sec: false, taze: 1 }); i++; const x = t.x - e.x, z = t.z - e.z; o.e = t; o.x = x * c + z * n; o.z = x * n - z * c; o.d = Math.sqrt(x * x + z * z); o.brg = Math.atan2(o.x, o.z) * R2D; o.k = k; o.tr = t.tr; o.sec = e.kilit && e.kilit.hedef === t; o.taze = tz; L.push(o); };
for (const t of JL) if (t !== e) { if (!hostile(e, t)) ekle(t, 'air', 1); else { const q = gorTaze(e, t); if (q < 8) ekle(t, 'air', clamp(1 - (q - .5) / 7, .15, 1)); } } for (const t of GL) if (t.tr !== 2 && (t.tr === e.tr || bilinir(e, t)) && Math.abs(t.x - e.x) < 80000 && Math.abs(t.z - e.z) < 80000) ekle(t, t.k === 'gemi' ? 'gemi' : 'yer', 1);
for (const m of ML) if (m.k === 'fuze' && m.type !== 'roket' && (m.tr === e.tr || m.hedef === e)) ekle(m, 'fuze', 1); return L;
}
function halkalar(e) { const s = st(e), L = s.hkL || (s.hkL = []); L.length = 0; let i = 0; for (const g of GL) { const X = hostile(g, e) && atisi(g); if (!X || !X.r || X.r < 2000 || !bilinir(e, g)) continue; const o = s.hk[i] || (s.hk[i] = { e: null, x: 0, z: 0, r: 0, on: true, k: '' }); i++; o.e = g; o.x = g.x; o.z = g.z; o.r = X.r; o.on = g.radarOn !== false && !g.sus; o.k = X.fz || 'aaa'; L.push(o); } return L; }
function gizlilik(e, dt) {
const s = st(e), S = e.sil; const ac = W.t < s.bayT || W.t < (e.bomT || 0); e.bay = approach(e.bay || 0, ac ? 1 : 0, dt * (ac ? e.type === 'bomber' ? .8 : 6 : 2.2)); /* bomT: PILOT and OPS open the doors of a bomber before the drop */ let dis = 0; const J = e.J; if (S && S.list && J.ic) { const y = yerler(e); for (const g of S.list) if (g.n > 0 && y[g.id] === 'dis') dis += g.n / (SIL[g.id].n || 1); }
e.stealth = clamp(1 - .55 * e.bay - Math.min(.4, dis * .09) - .1 * (e.ab || 0) - (e.gearPos > .1 ? .25 : 0) - (e.jamOn ? .5 : 0) - .1 * (1 - e.hp), 0, 1);
}
function carpismalar() { for (let i = 0; i < JL.length; i++) for (let j = i + 1; j < JL.length; j++) { const a = JL[i], b = JL[j]; if (!hostile(a, b) || !a.alive || !b.alive) continue; const x = a.x - b.x, y = a.y - b.y, z = a.z - b.z, r = (a.r + b.r) * .42; if (x * x + y * y + z * z < r * r) { hasar(a, b.k === 'iha' ? 45 : A.oto && a === W.me ? 55 : 160, b, 'carpisma'); hasar(b, a.k === 'iha' ? 45 : 200, a, 'carpisma'); } }
for (const a of JL) if (a.k === 'iha' || a.type === 'iha') for (const g of GL) if (hostile(a, g) && Math.hypot(a.x - g.x, a.z - g.z) < g.r * .6 + 4 && a.y - g.y < (g.top || g.r) + 6) { IK.pts = 130; IK.r = 22; patlat(a.x, a.y, a.z, IK, a, a.tr, 'patlama', null, 0); hasar(a, 999, null, 'yer'); break; } }
function temizle() { bn = 0; KUY.length = 0; SEC.length = 0; for (const f of FK) f.t = -1; for (const f of FL) f.t = 0; G.son = G.yerT = G.nef = -99; G.n = G.yer = 0; G.sans = 1; JL.length = GL.length = ML.length = PL.length = 0; }
function tick(dt) {
if (!(dt > 0)) return; if (W.t < lastT) temizle(); lastT = W.t; dtN = dt; tik++; A = YAR[(typeof FDM !== 'undefined' && FDM.assist) || 'kolay'] || YAR.kolay; const me = W.me;
JL.length = GL.length = ML.length = PL.length = 0; G.n = 0; let ds = 0;
for (const e of W.list) { if (e.dus) ds++; if (!e.alive) continue; if (isAir(e)) JL.push(e); else if (isYer(e)) GL.push(e); else if (e.S && isMer(e)) { ML.push(e); if (e.hedef === me && me && e.tr !== me.tr && e.S.tur === 'hava') G.n++; } else if (e.k === 'parasut' && e.t !== undefined) PL.push(e); }
for (const f of FL) if (f.t > 0) { f.t -= dt; const k = 1 - 1.1 * dt; f.vx *= k; f.vz *= k; f.vy = f.vy * k - 5 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; }
for (let i = 0; i < JL.length; i++) {
const e = JL[i]; if (!e.alive) continue; const f = (tik + e.id * 7) % 15; if (e.J) gizlilik(e, dt); if (e.jamOn) { e.sil.jam -= dt / 10; if (e.sil.jam <= 0) { e.sil.jam = 0; e.jamOn = false; } } else if (e.sil && e.sil.jam < 1) e.sil.jam = Math.min(1, e.sil.jam + dt / 32);
if (f === 0 && e.J) algila(e); if (!e.sil || !e.kilit) continue; if (f === 4 || !(st(e).hlT >= 0)) listele(e); if (f === 8 || e.kilit.hedef && !e.kilit.hedef.alive) { otoHedef(e); otoSilah(e); } if (f % 5 === 2 && e.mws) uyari(e); if (f === 11 && e.rwr) rwr(e);
kilitle(e, dt); top(e, dt); const s = st(e); if (e.atesF && W.t - (s.nedT || 0) > .8) e.atesF = false; if (s.flN > 0 && (s.flT -= dt) <= 0) { s.flT = .13; s.flN--; if (fxOn('flare')) for (let q = -1; q < 2; q += 2) { const a = Q.rot(e.q, q * (30 + 16 * R()), (s.flN & 1 ? 10 : -8) + 6 * R(), 0, T3), p = Q.rot(e.q, q * 1.2, -.7, e.J ? e.J.len * .2 : 1, T4); FX.flare(e.x + p[0], e.y + p[1], e.z + p[2], e.vx * .97 + a[0], e.vy * .97 + a[1], e.vz * .97 + a[2], FLO); } } if (e.hasar && e.alive) yaralar(e, dt);
}
for (let i = 0; i < GL.length; i++) { const e = GL[i], X = atisi(e); if (!X || !e.alive) continue; if ((tik + e.id * 5) % 12 === 0) birlik(e, X, 12 * dt); if (X.top) birlikTop(e, X, dt); }
kuyruk(); for (let i = 0; i < ML.length; i++) if (ML[i].alive) fuzeAdim(ML[i], dt); if (bn) mermiler(dt); flaklar(dt);
if (tik % 5 === 0) for (let k = 0; k < 2; k++) for (const t of k ? GL : JL) { const s = t._s; if (s && s.tp > 0 && t.alive) { const p = s.tp; s.tp = 0; hasar(t, p, s.tby, s.tw); } }
if (tik % 3 === 0) carpismalar();
for (const p of PL) { p.t += dt; const g = Math.max(0, GEO.h(p.x, p.z)); if (p.y <= g + .5) { p.y = g; p.vx = p.vy = p.vz = 0; p.yerde = true; p.kal = (p.kal || 0) + dt; if (p.kal > 25) W.del(p); continue; } const w = typeof WORLD !== 'undefined' && WORLD.env && WORLD.env.wind || [0, 0], ac = clamp((p.t - .5) / 1.1, 0, 1), k = Math.min(1, dt * (p.t > .8 ? 1.6 : .4)); if (p.rok > 0 && (p.rok -= dt) <= 0 && fxOn('trail')) FX.trail(p, 'bayrak', false); p.vx += ((w[0] || 0) - p.vx) * k; p.vz += ((w[1] || 0) - p.vz) * k; p.vy += (-5.5 - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const sg = ac * (5 + 26 * Math.exp(-p.t * .22) + 3 * Math.sin(p.t * .37)), kk = (1 - ac) * 60; Q.hpr(p.t * 14, sg * Math.sin(p.t * 1.55) + kk * Math.sin(p.t * 5), sg * .8 * Math.sin(p.t * 1.31 + .7), p.q); }
if (ds) for (let i = W.list.length - 1; i >= 0; i--) { const e = W.list[i]; if (e && e.dus) enkaz(e, dt); } for (let i = SEC.length - 1; i >= 0; i--) if (SEC[i].t <= W.t) { const f = SEC[i].f; SEC.splice(i, 1); f(); }
}
function next(e, d) { const L = e.sil && e.sil.list; if (!L || !L.length) return; const s = st(e); let i = e.sil.sec; for (let q = 0; q < L.length; q++) { i = (i + (d || 1) + L.length) % L.length; if (L[i].n > 0 && SIL[L[i].id].tur !== 'tank') break; } if (i !== e.sil.sec) { e.sil.sec = i; e.kilit.p = 0; } s.elW = W.t; s.hlT = -9; const w = eldeki(e), t = e.kilit.hedef; if (w && w.tur !== 'tank' && (!t || !uygun(w, t))) { const h = listele(e)[0]; if (h && uygun(w, h)) { e.kilit.hedef = h; e.kilit.p = 0; s.elT = -99; } } BUS.emit('silah', { e, id: L[i].id }); }
function sonraki(e, d) { const L = listele(e), w = eldeki(e); if (!L.length) { e.kilit.hedef = null; return null; } let n = 0; for (const t of L) if (uygun(w, t)) n++; if (!n) n = L.length; const i = L.indexOf(e.kilit.hedef), t = i < 0 || i >= n ? L[0] : L[(i + (d || 1) + n) % n]; sec(e, t.id); return t; }
function sec(e, id) { const t = W.byId[id && id.id || id] || null, s = st(e); if (t && !hostile(e, t)) return false; if (t !== e.kilit.hedef) { e.kilit.hedef = t; e.kilit.p = 0; } s.elT = t ? W.t : -99; s.hlT = -9; if (t && e === W.me && A.oto && !uygun(eldeki(e), t)) { for (const id of isAir(t) ? ['radar', 'isi', 'uzun'] : t.k === 'gemi' ? ['gemi', 'hassas', 'minik', 'seyir', 'bomba', 'roket'] : ['hassas', 'minik', 'radarsav', 'seyir', 'bomba', 'roket']) if (uygun(SIL[id], t) && silahSec(e, id)) break; } BUS.emit('hedef', { e, hedef: t }); return true; }
return { tick, fire, /** the lesson helper lets one go: (jet, weapon id, target) */ at: birak, gun, next, sonraki, yolda: t => yeter(t), flare, karistir, sec, silahSec, hedefler, hasar, ccip, lead, radar, halkalar, bolge: (e, id, t) => { bolge(e, SIL[id], t); return { max: Z.max, min: Z.min, d: Z.d, an: Z.an }; }, algilama: (e, t) => menzilR(e, t), uygun: (id, t) => uygun(SIL[id], t), temizle, ATIS, FZ, YAR, EK, patlat, get seviye() { return A; }, get mermi() { return bn; } };
})();