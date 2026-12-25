'use strict';
const D2R = Math.PI / 180, R2D = 180 / Math.PI, FT = 0.3048, KT = 0.514444, NM = 1852, G0 = 9.80665;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap360 = a => ((a % 360) + 360) % 360;
const wrap180 = a => { a = wrap360(a); return a > 180 ? a - 360 : a; };
const approach = (v, target, step) => v < target ? Math.min(target, v + step) : Math.max(target, v - step);
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hizTr = kt => typeof UI !== 'undefined' && UI.opt && UI.opt.birim === 'kt' ? Math.round(kt / 5) * 5 + ' knot' : Math.round(kt * .1852) * 10 + ' km/sa';
const nfmt = (() => { const F = {}; return (v, d = 0) => (F[d] || (F[d] = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }))).format(Number(v)); })();
const BUS = { m: {}, on(n, f) { (this.m[n] = this.m[n] || []).push(f); return f; }, off(n, f) { const l = this.m[n]; if (l) this.m[n] = l.filter(g => g !== f); }, emit(n, d) { for (const f of this.m[n] || []) { try { f(d); } catch (e) { console.error('BUS ' + n, e); } } } };
const AIR = { rho: y => y < 11000 ? Math.pow(1 - 2.25577e-5 * Math.max(-100, y), 4.2559) : .2971 * Math.exp(-(y - 11000) / 6341.6), a: y => y < 11000 ? 20.0468 * Math.sqrt(288.15 - .0065 * Math.max(-100, y)) : 295.07 };
const JET = {
kaan:  { ad: 'KAAN', ulke: 'Türkiye', len: 21, span: 14, hgt: 6, S: 71.6, oew: 14500, fuel: 9500, thr: 262, dry: 152, nEng: 2, g: 9, clMax: 1.55, roll: 230, mach: 1.8, rcs: .06, ir: .8, radar: 120, tv: 0, sm: .35, hp: 110, ic: 6, dis: 6, yG: 2.2, gunN: 480, hiz: 8, cev: 8, giz: 8, sen: 9, yuk: 8, txt: 'Yerli beşinci nesil. Dengeli, görünmesi zor, gövde içinde altı füze.' },
f16:   { ad: 'F-16', ulke: 'ABD tasarımı', len: 15, span: 10, hgt: 4.9, S: 27.9, oew: 8900, fuel: 3200, thr: 129, dry: 78, nEng: 1, g: 9, clMax: 1.6, roll: 270, mach: 2.0, rcs: .3, ir: .7, radar: 85, tv: 0, sm: .15, hp: 85, ic: 0, dis: 8, yG: 1.75, gunN: 511, hiz: 7, cev: 8, giz: 3, sen: 6, yuk: 6, txt: 'Küçük, çevik, güvenilir. İlk savaşların sadık atı.' },
f22:   { ad: 'F-22', ulke: 'ABD', len: 18.9, span: 13.6, hgt: 5.1, S: 78, oew: 19700, fuel: 8200, thr: 312, dry: 208, nEng: 2, g: 9, clMax: 1.7, roll: 240, mach: 2.25, rcs: .02, ir: .75, radar: 130, tv: .8, sm: .8, hp: 115, ic: 8, dis: 4, yG: 2.1, gunN: 480, hiz: 10, cev: 10, giz: 10, sen: 9, yuk: 6, txt: 'Hava üstünlüğünün kralı. İtki yönlendirme ile burnunu istediği yere çevirir.' },
f35:   { ad: 'F-35', ulke: 'ABD', len: 15.7, span: 10.7, hgt: 4.4, S: 42.7, oew: 13300, fuel: 8300, thr: 191, dry: 125, nEng: 1, g: 9, clMax: 1.5, roll: 200, mach: 1.6, rcs: .03, ir: .9, radar: 140, tv: 0, sm: .25, hp: 100, ic: 4, dis: 6, yG: 2.0, gunN: 180, hiz: 6, cev: 6, giz: 9, sen: 10, yuk: 9, txt: 'Her şeyi gören göz. Yer hedeflerinde en iyisi.' },
su57:  { ad: 'Su-57', ulke: 'Rusya', len: 20.1, span: 14.1, hgt: 4.7, S: 78.8, oew: 18500, fuel: 10300, thr: 284, dry: 176, nEng: 2, g: 9, clMax: 1.7, roll: 240, mach: 2.0, rcs: .1, ir: .85, radar: 115, tv: 1, sm: .95, hp: 115, ic: 6, dis: 6, yG: 2.2, gunN: 150, hiz: 9, cev: 10, giz: 7, sen: 8, yuk: 8, txt: 'Geniş, hızlı ve inanılmaz kıvrak. Yakın dövüşte çok tehlikeli.' },
su35:  { ad: 'Su-35', ulke: 'Rusya', len: 21.9, span: 15.3, hgt: 5.9, S: 62, oew: 19000, fuel: 11500, thr: 284, dry: 176, nEng: 2, g: 9, clMax: 1.75, roll: 230, mach: 2.25, rcs: .45, ir: 1, radar: 125, tv: 1, sm: 1, hp: 120, ic: 0, dis: 12, yG: 2.5, gunN: 150, hiz: 9, cev: 10, giz: 2, sen: 7, yuk: 10, txt: 'Kobra hareketinin ustası. On iki silah taşır ama radarda parlar.' },
mig29: { ad: 'MiG-29', ulke: 'Rusya', len: 17.3, span: 11.4, hgt: 4.7, S: 38, oew: 11000, fuel: 3500, thr: 163, dry: 100, nEng: 2, g: 9, clMax: 1.65, roll: 250, mach: 2.25, rcs: .38, ir: .95, radar: 70, tv: 0, sm: .4, hp: 90, ic: 0, dis: 7, yG: 2.0, gunN: 150, hiz: 8, cev: 8, giz: 2, sen: 4, yuk: 5, txt: 'Yakın dövüş için doğmuş. Yakıtı az, menzili kısa.' },
j20:   { ad: 'J-20', ulke: 'Çin', len: 21.2, span: 13, hgt: 4.7, S: 73, oew: 17000, fuel: 12000, thr: 294, dry: 180, nEng: 2, g: 9, clMax: 1.6, roll: 220, mach: 2.0, rcs: .05, ir: .85, radar: 130, tv: 0, sm: .45, hp: 115, ic: 6, dis: 4, yG: 2.2, gunN: 0, hiz: 9, cev: 7, giz: 8, sen: 9, yuk: 7, txt: 'Uzun menzilli avcı. Uzaktan vurmayı sever, topu yoktur.' },
j35:   { ad: 'J-35', ulke: 'Çin', len: 17.3, span: 11.5, hgt: 4.8, S: 50, oew: 13000, fuel: 7000, thr: 200, dry: 120, nEng: 2, g: 9, clMax: 1.55, roll: 220, mach: 1.8, rcs: .05, ir: .85, radar: 110, tv: 0, sm: .3, hp: 100, ic: 6, dis: 4, yG: 2.0, gunN: 180, hiz: 7, cev: 7, giz: 8, sen: 8, yuk: 7, txt: 'Çift motorlu, görünmesi zor, gemiden de uçar.' },
j10:   { ad: 'J-10', ulke: 'Çin', len: 16.9, span: 9.8, hgt: 5.4, S: 33, oew: 9800, fuel: 4500, thr: 142, dry: 88, nEng: 1, g: 9, clMax: 1.6, roll: 270, mach: 1.8, rcs: .25, ir: .75, radar: 90, tv: 0, sm: .3, hp: 88, ic: 0, dis: 8, yG: 1.9, gunN: 200, hiz: 7, cev: 9, giz: 4, sen: 6, yuk: 6, txt: 'Ön kanatçıklı delta. Burnunu bir anda çevirir.' }
};
const HAVA = {
kizil:  { ad: 'Kızılelma', len: 14.5, span: 10, hgt: 3.3, S: 32, oew: 5000, fuel: 2500, thr: 75, dry: 50, nEng: 1, g: 7, clMax: 1.4, roll: 200, mach: .95, rcs: .06, ir: .6, radar: 80, tv: 0, sm: .1, hp: 70, ic: 4, dis: 2, yG: 1.6, gunN: 0 },
awacs:  { ad: 'Radar uçağı', len: 46, span: 44, hgt: 12.7, S: 283, hp: 260, mach: .75, g: 2, rcs: 1, ir: 1 }, bomber: { ad: 'Ağır bombardıman', len: 46, span: 50, hgt: 12, S: 290, hp: 320, mach: .8, g: 2.2, rcs: 1, ir: 1 },
tanker: { ad: 'Tanker', len: 45, span: 46, hgt: 12.7, S: 290, hp: 260, mach: .75, g: 2, rcs: 1, ir: 1 }, heli: { ad: 'Taarruz helikopteri', len: 17, span: 17, hgt: 4.5, hp: 70, mach: .24, g: 2, rcs: .4, ir: .6 }, iha: { ad: 'Kamikaze İHA', len: 3.5, span: 2.6, hgt: .9, hp: 18, mach: .18, g: 4, rcs: .1, ir: .3 }
};
for (const T of [JET, HAVA]) for (const k in T) { T[k].id = k; T[k].hava = T === HAVA; }
const SIL = {
isi:   { ad: 'Isı güdümlü', kisa: 'ISI', isim: 'Bozdoğan', tur: 'hava', gud: 'ir', menzil: 9000, min: 300, v: 900, don: 45, sure: 14, kilit: .9, pts: 85, r: 12, n: 1, kg: 95 },
radar: { ad: 'Radar güdümlü', kisa: 'RDR', isim: 'Gökdoğan', tur: 'hava', gud: 'radar', menzil: 32000, min: 900, v: 1250, don: 32, sure: 34, kilit: 1.6, pts: 95, r: 16, n: 1, kg: 160 },
uzun:  { ad: 'Uzun menzil', kisa: 'UZN', isim: 'Gökhan', tur: 'hava', gud: 'radar', menzil: 60000, min: 2500, v: 1450, don: 24, sure: 60, kilit: 2.4, pts: 110, r: 20, n: 1, kg: 210 },
hassas:{ ad: 'Güdümlü bomba', kisa: 'GBO', isim: 'HGK', tur: 'yer', gud: 'gps', menzil: 12000, min: 600, v: 330, don: 6, sure: 90, kilit: .8, pts: 260, r: 40, n: 1, kg: 500 },
bomba: { ad: 'Serbest bomba', kisa: 'BMB', isim: 'Mk', tur: 'yer', gud: 'yok', menzil: 6000, min: 200, v: 330, don: 0, sure: 60, kilit: 0, pts: 230, r: 45, n: 2, kg: 250 },
minik: { ad: 'Küçük güdümlü', kisa: 'MİN', isim: 'KGK', tur: 'yer', gud: 'gps', menzil: 17000, min: 800, v: 320, don: 7, sure: 120, kilit: .6, pts: 110, r: 18, n: 4, kg: 110 },
radarsav: { ad: 'Radar avcısı', kisa: 'RAV', isim: 'Akbaba', tur: 'yer', gud: 'arh', menzil: 45000, min: 1500, v: 1000, don: 18, sure: 60, kilit: 1, pts: 160, r: 25, n: 1, kg: 360 },
seyir: { ad: 'Seyir füzesi', kisa: 'SYR', isim: 'SOM', tur: 'yer', gud: 'gps', menzil: 90000, min: 5000, v: 290, don: 6, sure: 360, kilit: 1.5, pts: 420, r: 55, n: 1, kg: 620 },
gemi:  { ad: 'Gemisavar', kisa: 'GMS', isim: 'Atmaca', tur: 'gemi', gud: 'arh', menzil: 60000, min: 3000, v: 300, don: 8, sure: 240, kilit: 1.5, pts: 380, r: 40, n: 1, kg: 750 },
roket: { ad: 'Roket podu', kisa: 'RKT', isim: 'Cirit', tur: 'yer', gud: 'yok', menzil: 4500, min: 300, v: 750, don: 0, sure: 8, kilit: 0, pts: 46, r: 16, n: 14, kg: 250 },
tank:  { ad: 'Yakıt tankı', kisa: 'YKT', isim: 'Yakıt tankı', tur: 'tank', gud: 'yok', n: 1, kg: 1200 }
};
for (const k in SIL) SIL[k].id = k;
const TOP = { v: 1050, hizi: 75, pts: 4.2, menzil: 1300, sac: .0035 };
const YUK = { hava: ['isi', 'isi', 'radar', 'radar', 'radar', 'radar', 'uzun', 'uzun'], yakin: ['isi', 'isi', 'isi', 'isi', 'radar', 'radar'], yer: ['isi', 'isi', 'hassas', 'hassas', 'hassas', 'hassas', 'radar', 'radar'], sead: ['isi', 'isi', 'radarsav', 'radarsav', 'radarsav', 'radarsav', 'radar', 'radar'], deniz: ['isi', 'isi', 'gemi', 'gemi', 'radar', 'radar'], derin: ['isi', 'isi', 'seyir', 'seyir', 'radar', 'radar'] };
const ULKE = {
vatan:   { ad: 'Vatan', tr: 0, renk: '#e23b3b' },
orvan:   { ad: 'Orvan Adaları', tr: 1, renk: '#39b7a5', jet: ['f16', 'mig29', 'f35'], txt: 'Dik adalar ve sıcak deniz. Boğazları kapatan güçlü bir donanma.' },
karanya: { ad: 'Karanya', tr: 1, renk: '#7f8ff0', jet: ['mig29', 'su35', 'su57'], txt: 'Karlı dağlar, derin vadiler. Dağın içine gömülü sığınaklar.' },
zerhan:  { ad: 'Zerhan', tr: 1, renk: '#e0a43a', jet: ['j10', 'j35', 'j20'], txt: 'Kızıl kanyonlar, petrol sahaları, kum fırtınaları.' }
};
const YER = {
anka:    { ad: 'Anka Üssü', k: 'us', u: 'vatan', x: -96000, z: 88000, hdg: 70, len: 3200, w: 50, r: 2600 },
yunus:   { ad: 'Yunus Adası İleri Üssü', kisa: 'Yunus', k: 'us', u: 'vatan', tr: 0, ileri: 1, x: -78000, z: -14000, hdg: 40, len: 2300, w: 40, r: 1700 },
kardelen:{ ad: 'Kardelen İleri Üssü', kisa: 'Kardelen', k: 'us', u: 'vatan', tr: 0, ileri: 1, x: 55000, z: -10000, hdg: 120, len: 2400, w: 42, r: 1800 },
kumyol:  { ad: 'Kumyol Otoyol Pisti', kisa: 'Kumyol', k: 'us', u: 'vatan', tr: 0, ileri: 1, yol: 1, x: 32500, z: 85000, hdg: 135, len: 2400, w: 32, r: 1800 },
liman0:  { ad: 'Zeytinli Limanı', k: 'liman', u: 'vatan', x: -112000, z: 74000, r: 1500 },
kasaba0: { ad: 'Ihlamur', k: 'sehir', u: 'vatan', x: -84000, z: 98000, r: 2200 },
mercan:  { ad: 'Mercan Deniz Üssü', k: 'liman', u: 'orvan', x: -92000, z: -72000, r: 1800 },
marti:   { ad: 'Martı Adası Hava Üssü', k: 'us', u: 'orvan', x: -70000, z: -96000, hdg: 20, len: 2600, w: 45, r: 2200 },
orvan0:  { ad: 'Orvan', k: 'sehir', u: 'orvan', x: -104000, z: -100000, r: 3000 },
bogaz:   { ad: 'Kartal Boğazı Köprüsü', k: 'kopru', u: 'orvan', x: -84000, z: -86000, r: 900 },
fener:   { ad: 'Fener Radarı', k: 'radar', u: 'orvan', x: -62000, z: -58000, r: 500 },
buzul:   { ad: 'Buzul Hava Üssü', k: 'us', u: 'karanya', x: 74000, z: -92000, hdg: 110, len: 3000, w: 50, r: 2600 },
karagrad:{ ad: 'Demirkent', k: 'sehir', u: 'karanya', x: 104000, z: -70000, r: 4200 },
baraj:   { ad: 'Gümüş Barajı', k: 'baraj', u: 'karanya', x: 60000, z: -58000, r: 900 },
siginak: { ad: 'Kuzgun Sığınağı', k: 'siginak', u: 'karanya', x: 96000, z: -112000, r: 700 },
vadi:    { ad: 'Kuzgun Vadisi', k: 'vadi', u: 'karanya', x: 80000, z: -76000, r: 0, pts: [[48000, -40000], [60000, -58000], [70000, -74000], [84000, -88000], [92000, -104000], [96000, -112000]] },
komuta1: { ad: 'Kuzey Komutanlığı', k: 'komuta', u: 'karanya', x: 112000, z: -78000, r: 900 },
serap:   { ad: 'Serap Gölü Üssü', k: 'us', u: 'zerhan', x: 86000, z: 78000, hdg: 150, len: 3600, w: 60, r: 3200 },
petrol:  { ad: 'Alkum Petrol Sahası', k: 'petrol', u: 'zerhan', x: 60000, z: 56000, r: 2600 },
zer:     { ad: 'Zer', k: 'sehir', u: 'zerhan', x: 112000, z: 52000, r: 3600 },
kanyon:  { ad: 'Yılan Kanyonu', k: 'vadi', u: 'zerhan', x: 74000, z: 40000, r: 0, pts: [[36000, 24000], [52000, 32000], [66000, 34000], [80000, 46000], [98000, 50000]] },
depo:    { ad: 'Akrep Cephaneliği', k: 'depo', u: 'zerhan', x: 92000, z: 100000, r: 1400 },
karargah:{ ad: 'Pakt Karargâhı', k: 'komuta', u: 'zerhan', x: 118000, z: 84000, r: 1200 },
gokdelen:{ ad: 'Gökçe Füze Üssü', k: 'sam', u: 'karanya', x: 30000, z: -30000, r: 900 }
};
for (const k in YER) YER[k].id = k;
const W = {
t: 0, on: false, me: null, list: [], byId: {}, n: 1, rnd: rng(1),
add(e) { if (!e.id) e.id = this.n++; this.list.push(e); this.byId[e.id] = e; BUS.emit('spawn', e); return e; },
del(e) { const i = this.list.indexOf(e); if (i >= 0) this.list.splice(i, 1); delete this.byId[e.id]; e.alive = false; e.del = true; BUS.emit('del', e); },
clear() { for (const e of this.list.slice()) this.del(e); this.me = null; this.t = 0; this.on = false; },
near(e, r, f) { const o = []; for (const a of this.list) { if (a === e || !a.alive || f && !f(a)) continue; const d = dist(e, a); if (d < r) o.push(a); } return o.sort((a, b) => dist(e, a) - dist(e, b)); }
};
const dist = (a, b) => { const x = a.x - b.x, y = a.y - b.y, z = a.z - b.z; return Math.sqrt(x * x + y * y + z * z); };
const hostile = (a, b) => a.tr !== 2 && b.tr !== 2 && a.tr !== b.tr;
const mkE = o => Object.assign({ id: 0, k: 'kara', type: '', ad: '', tr: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, q: [0, 0, 0, 1], hp: 1, hpMax: 100, alive: true, r: 5, t0: W.t, lead: 0, grp: '' }, o);
const mkJet = (type, o = {}) => {
const J = JET[type] || HAVA[type], n = (J.ic || 0) + (J.dis || 0), L = [], src = Array.isArray(o.yuk) ? o.yuk : YUK[o.yuk] || YUK.hava;
for (const k of src.slice(0, n)) { const g = L.find(q => q.id === k); if (g) { g.n += SIL[k].n; g.max += SIL[k].n; } else L.push({ id: k, n: SIL[k].n, max: SIL[k].n }); }
return mkE(Object.assign({ k: 'jet', type, J, ad: J.ad, hpMax: J.hp, r: J.len * .45, ctl: { pit: 0, rol: 0, yaw: 0, thr: .8, brk: 0, gear: 0, hook: 0 }, ias: 350, tas: 200, mach: .6, alt: 0, ra: 9999, aoa: 0, g: 1, gLim: J.g, hdg: 0, pit: 0, rol: 0, fuel: (J.fuel || 5000), thrN: .8, ab: 0, gnd: false, vapor: 0, bay: 0, gearPos: 0, hasar: { motor: 0, kanat: 0, kuyruk: 0, sensor: 0 }, stealth: 1, blackout: 0, ai: null, pilotAd: '', skill: .5, sil: { gun: J.gunN || 0, list: L, sec: 0, fl: 24 }, kilit: { hedef: null, k: 'yok', p: 0, menzil: 0, iyi: false }, rwr: [], mws: [] }, o));
};
const Q = {
rot(q, x, y, z, o = [0, 0, 0]) { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; },
inv(q, x, y, z, o = [0, 0, 0]) { const a = -q[0], b = -q[1], c = -q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; },
mul(a, b, o = [0, 0, 0, 1]) { const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b; o[0] = aw * bx + ax * bw + ay * bz - az * by; o[1] = aw * by - ax * bz + ay * bw + az * bx; o[2] = aw * bz + ax * by - ay * bx + az * bw; o[3] = aw * bw - ax * bx - ay * by - az * bz; return o; },
norm(q) { const l = 1 / Math.hypot(q[0], q[1], q[2], q[3]); q[0] *= l; q[1] *= l; q[2] *= l; q[3] *= l; return q; },
hpr(h, p, r, o = [0, 0, 0, 1]) { const y = -h * D2R / 2, x = p * D2R / 2, z = -r * D2R / 2, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x), cz = Math.cos(z), sz = Math.sin(z); o[0] = cy * sx * cz + sy * cx * sz; o[1] = sy * cx * cz - cy * sx * sz; o[2] = cy * cx * sz - sy * sx * cz; o[3] = cy * cx * cz + sy * sx * sz; return o; },
att(e) { const q = e.q, f = Q.rot(q, 0, 0, -1, Q._a), u = Q.rot(q, 0, 1, 0, Q._b), r = Q.rot(q, 1, 0, 0, Q._c); e.pit = Math.asin(clamp(f[1], -1, 1)) * R2D; e.hdg = wrap360(Math.atan2(f[0], -f[2]) * R2D); e.rol = Math.atan2(-r[1], u[1]) * R2D; }, _a: [0, 0, 0], _b: [0, 0, 0], _c: [0, 0, 0]
};