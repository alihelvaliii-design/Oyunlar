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
const YUK = { hava: ['isi', 'isi', 'radar', 'radar', 'radar', 'radar', 'uzun', 'uzun'], yakin: ['isi', 'isi', 'isi', 'isi', 'radar', 'radar'], yer: ['isi', 'isi', 'hassas', 'hassas', 'hassas', 'hassas', 'radar', 'radar'], sead: ['isi', 'isi', 'radarsav', 'radarsav', 'radarsav', 'radarsav', 'radar', 'radar'], deniz: ['isi', 'isi', 'gemi', 'gemi', 'radar', 'radar'], derin: ['isi', 'isi', 'seyir', 'seyir', 'radar', 'radar'] };
const ULKEAD = { TR: 'Türkiye', US: 'ABD', RU: 'Rusya', CN: 'Çin' };
const RDR = {
alp300:  { ad: 'ALP-300G', ulke: 'TR', is: 'arama', menzil: 330000, sek: 360, tur: 10, iz: 200, el: [0, 45], direk: 9, has: 180, alcak: .5, giz: .55, ec: .8, guc: 160000 },
kalkan:  { ad: 'KALKAN', ulke: 'TR', is: 'arama', menzil: 95000, sek: 360, tur: 4, iz: 60, el: [0, 60], direk: 8, has: 90, alcak: .8, giz: .35, ec: .7, guc: 70000 },
sipercf: { ad: 'SİPER atış kontrol', ulke: 'TR', is: 'atis', menzil: 190000, sek: 360, tur: 2, iz: 40, el: [0, 75], direk: 9, has: 35, alcak: .7, giz: .5, ec: .85, guc: 120000 },
hisarcf: { ad: 'HİSAR atış kontrol', ulke: 'TR', is: 'atis', menzil: 80000, sek: 360, tur: 2, iz: 24, el: [0, 70], direk: 7, has: 30, alcak: .85, giz: .35, ec: .7, guc: 60000 },
mpq65:   { ad: 'AN/MPQ-65', ulke: 'US', is: 'atis', menzil: 180000, sek: 120, tur: 1.2, iz: 50, el: [1, 80], direk: 5, has: 25, alcak: .6, giz: .5, ec: .85, guc: 130000 },
tpy2:    { ad: 'AN/TPY-2', ulke: 'US', is: 'atis', menzil: 420000, sek: 120, tur: 1, iz: 60, el: [5, 85], direk: 4, has: 15, alcak: .1, giz: .6, ec: .9, guc: 200000 },
sentinel:{ ad: 'Sentinel', ulke: 'US', is: 'arama', menzil: 90000, sek: 360, tur: 2, iz: 60, el: [0, 55], direk: 5, has: 70, alcak: .8, giz: .3, ec: .7, guc: 60000 },
bigbird: { ad: '91N6 arama', ulke: 'RU', is: 'arama', menzil: 390000, sek: 360, tur: 6, iz: 180, el: [0, 55], direk: 8, has: 150, alcak: .45, giz: .5, ec: .8, guc: 190000 },
gravestone:{ ad: '92N6 atış kontrol', ulke: 'RU', is: 'atis', menzil: 230000, sek: 120, tur: 1.2, iz: 40, el: [0, 75], direk: 7, has: 25, alcak: .65, giz: .45, ec: .8, guc: 150000 },
pantsirr:{ ad: 'Pantsir radarı', ulke: 'RU', is: 'atis', menzil: 38000, sek: 360, tur: 1, iz: 20, el: [0, 82], direk: 4, has: 12, alcak: .85, giz: .3, ec: .6, guc: 30000 },
ht233:   { ad: 'HT-233', ulke: 'CN', is: 'atis', menzil: 170000, sek: 120, tur: 1.4, iz: 50, el: [0, 70], direk: 6, has: 30, alcak: .6, giz: .45, ec: .75, guc: 120000 },
yaogan:  { ad: 'JY-27', ulke: 'CN', is: 'arama', menzil: 300000, sek: 360, tur: 10, iz: 120, el: [0, 40], direk: 12, has: 420, alcak: .2, giz: .95, ec: .55, guc: 170000 },
ly80r:   { ad: 'HQ-16 radarı', ulke: 'CN', is: 'atis', menzil: 85000, sek: 360, tur: 2, iz: 24, el: [0, 65], direk: 6, has: 32, alcak: .75, giz: .3, ec: .65, guc: 60000 },
topr:    { ad: 'Kule radarı', ulke: 'TR', is: 'atis', menzil: 30000, sek: 360, tur: 1, iz: 12, el: [0, 85], direk: 3.5, has: 8, alcak: .9, giz: .3, ec: .7, guc: 22000 },
awacsr:  { ad: 'Radar uçağı', ulke: 'TR', is: 'arama', menzil: 300000, sek: 360, tur: 6, iz: 150, el: [-20, 30], direk: 0, has: 200, alcak: .9, giz: .4, ec: .8, guc: 220000 },
sahte:   { ad: 'Sahte radar', ulke: 'TR', is: 'sahte', menzil: 0, sek: 360, tur: 4, iz: 0, el: [0, 60], direk: 5, has: 0, alcak: 0, giz: 0, ec: 0, guc: 120000 }
};
const ONL = {
siper1:  { ad: 'SİPER Blok-1', ulke: 'TR', min: 6000, menzil: 110000, irt: [100, 25000], v: 1700, tyan: 16, g: 32, gud: 'aktif', pk: .84, bal: .45, seyir: .85, man: .85, iha: .9, cikis: 'sicak', r: 18, boy: 5.6, cap: .3, fiyat: 1900 },
siper2:  { ad: 'SİPER Blok-2', ulke: 'TR', min: 6000, menzil: 160000, irt: [100, 30000], v: 2050, tyan: 20, g: 36, gud: 'aktif', pk: .87, bal: .68, seyir: .87, man: .88, iha: .9, cikis: 'sicak', r: 18, boy: 6.4, cap: .33, fiyat: 2600 },
hisaro:  { ad: 'HİSAR-O+', ulke: 'TR', min: 2500, menzil: 27000, irt: [15, 11000], v: 1100, tyan: 9, g: 38, gud: 'ir', pk: .87, bal: .12, seyir: .95, man: .9, iha: .95, cikis: 'sicak', r: 11, boy: 4.2, cap: .23, fiyat: 620 },
hisara:  { ad: 'HİSAR-A+', ulke: 'TR', min: 1200, menzil: 15000, irt: [10, 8000], v: 950, tyan: 6, g: 40, gud: 'ir', pk: .87, bal: .05, seyir: .95, man: .9, iha: .95, cikis: 'sicak', r: 9, boy: 3.2, cap: .19, fiyat: 420 },
sungur:  { ad: 'SUNGUR', ulke: 'TR', min: 500, menzil: 8000, irt: [5, 4000], v: 760, tyan: 5, g: 34, gud: 'ir', pk: .82, bal: 0, seyir: .85, man: .8, iha: .8, cikis: 'ray', r: 4, boy: 1.85, cap: .08, fiyat: 130 },
pac2:    { ad: 'PAC-2 GEM', ulke: 'US', min: 4000, menzil: 120000, irt: [60, 24000], v: 1650, tyan: 12, g: 30, gud: 'yari', pk: .84, bal: .6, seyir: .82, man: .85, iha: .8, cikis: 'sicak', r: 20, boy: 5.3, cap: .41, fiyat: 2300 },
pac3:    { ad: 'PAC-3 MSE', ulke: 'US', min: 3000, menzil: 55000, irt: [50, 32000], v: 1750, tyan: 10, g: 50, gud: 'vurkac', pk: .88, bal: .95, seyir: .92, man: .95, iha: .7, cikis: 'sicak', r: 1, boy: 5.3, cap: .29, fiyat: 3900 },
thaadf:  { ad: 'THAAD', ulke: 'US', min: 25000, menzil: 200000, irt: [40000, 150000], v: 2800, tyan: 17, g: 12, gud: 'vurkac', pk: .9, bal: 1, seyir: 0, man: 0, iha: 0, cikis: 'sicak', r: 1, boy: 6.2, cap: .37, fiyat: 9500 },
stinger: { ad: 'Stinger', ulke: 'US', min: 300, menzil: 5500, irt: [5, 3500], v: 740, tyan: 4, g: 30, gud: 'ir', pk: .78, bal: 0, seyir: .8, man: .75, iha: .8, cikis: 'ray', r: 3, boy: 1.5, cap: .07, fiyat: 100 },
n48:     { ad: '48N6', ulke: 'RU', min: 5000, menzil: 220000, irt: [50, 30000], v: 2000, tyan: 14, g: 24, gud: 'yari', pk: .82, bal: .6, seyir: .72, man: .75, iha: .65, cikis: 'soguk', r: 22, boy: 7.5, cap: .52, fiyat: 2500 },
n96:     { ad: '9M96', ulke: 'RU', min: 2000, menzil: 110000, irt: [10, 30000], v: 1500, tyan: 11, g: 48, gud: 'aktif', pk: .86, bal: .7, seyir: .9, man: .92, iha: .85, cikis: 'soguk', r: 8, boy: 5.6, cap: .24, fiyat: 1700 },
pan57:   { ad: '57E6', ulke: 'RU', min: 1200, menzil: 19000, irt: [10, 14000], v: 1300, tyan: 3, g: 30, gud: 'komuta', pk: .78, bal: .05, seyir: .9, man: .75, iha: .92, cikis: 'ray', r: 7, boy: 3.2, cap: .17, fiyat: 210 },
hq9f:    { ad: 'HQ-9B', ulke: 'CN', min: 6000, menzil: 200000, irt: [100, 28000], v: 1850, tyan: 14, g: 26, gud: 'yari', pk: .82, bal: .55, seyir: .75, man: .78, iha: .7, cikis: 'soguk', r: 20, boy: 6.8, cap: .47, fiyat: 2000 },
hq16f:   { ad: 'HQ-16', ulke: 'CN', min: 3000, menzil: 42000, irt: [15, 18000], v: 1200, tyan: 9, g: 32, gud: 'yari', pk: .81, bal: .15, seyir: .88, man: .82, iha: .85, cikis: 'soguk', r: 14, boy: 5.2, cap: .34, fiyat: 700 }
};
for (const k in ONL) ONL[k].id = k;
const SIS = {
siper:   { ad: 'SİPER', ulke: 'TR', sinif: 'uzun', fuze: ['siper1', 'siper2'], rampa: 4, hucre: 6, radar: 'sipercf', arama: 'alp300', kanal: 8, kur: 55, topla: 40, dolum: 70, yedek: 24, sek: 360, ag: 1, fiyat: 42000, arac: { rampa: 'siper_r', radar: 'siper_cf', arama: 'alp_r', kkm: 'kkm_tr' }, menz: 9, isab: 8, ates: 7, har: 7, txt: 'Yerli uzun menzilli kalkan. Dikey atar, her yöne bakar, kendi arayıcısıyla vurur.' },
hisaro:  { ad: 'HİSAR-O', ulke: 'TR', sinif: 'orta', fuze: ['hisaro'], rampa: 3, hucre: 6, radar: 'hisarcf', arama: 'kalkan', kanal: 6, kur: 30, topla: 22, dolum: 45, yedek: 18, sek: 360, ag: 1, fiyat: 14500, arac: { rampa: 'hisaro_r', radar: 'hisar_cf', arama: 'kalkan_r', kkm: 'kkm_tr' }, menz: 5, isab: 8, ates: 8, har: 8, txt: 'Seyir füzesi ve İHA avcısı. Isı arayıcısı karıştırmadan etkilenmez.' },
hisara:  { ad: 'HİSAR-A', ulke: 'TR', sinif: 'kisa', fuze: ['hisara'], rampa: 2, hucre: 4, radar: 'topr', kanal: 3, kur: 6, topla: 5, dolum: 35, yedek: 8, sek: 360, ag: 1, fiyat: 6800, arac: { rampa: 'hisara_r' }, menz: 3, isab: 8, ates: 7, har: 10, txt: 'Paletli zırhlı. Durduğu an atışa hazır, birlikle beraber yürür.' },
korkut:  { ad: 'KORKUT', ulke: 'TR', sinif: 'top', fuze: [], top: { cap: 35, hizi: 18, v: 1100, menzil: 4000, mer: 600, parca: 1, pts: 11, namlu: 2 }, rampa: 2, hucre: 0, radar: 'topr', kanal: 2, kur: 5, topla: 4, dolum: 40, yedek: 1200, sek: 360, elle: 'top', ag: 1, fiyat: 3900, arac: { rampa: 'korkut_r' }, menz: 1, isab: 9, ates: 10, har: 10, txt: 'Çift namlulu 35 mm. Parçacıklı mermi hedefin önünde patlar, İHA sürüsünü biçer. İstersen nişancı sen ol.' },
sungur:  { ad: 'SUNGUR', ulke: 'TR', sinif: 'omuz', fuze: ['sungur'], rampa: 2, hucre: 4, radar: '', kanal: 2, kur: 3, topla: 3, dolum: 12, yedek: 12, sek: 360, elle: 'omuz', ag: 1, fiyat: 1500, arac: { rampa: 'sungur_r' }, menz: 2, isab: 7, ates: 6, har: 10, txt: 'Araç üstünden ya da omuzdan atılır. Radarı yok: gözünle bul, kilit sesini bekle, bırak gitsin.' },
gokberk: { ad: 'GÖKBERK', ulke: 'TR', sinif: 'lazer', fuze: [], lazer: { menzil: 3200, guc: 26 }, rampa: 1, hucre: 0, radar: 'topr', kanal: 1, kur: 8, topla: 6, dolum: 0, yedek: 0, sek: 360, elle: 'lazer', ag: 1, fiyat: 5200, arac: { rampa: 'gokberk_r' }, menz: 1, isab: 10, ates: 5, har: 9, txt: 'Lazer silahı. Mermisi bitmez ama ısınır; sis ve yağmurda zayıflar. Işını hedefin üstünde tut.' },
patriot: { ad: 'Patriot PAC-3', ulke: 'US', sinif: 'uzun', fuze: ['pac3', 'pac2'], rampa: 4, hucre: 8, radar: 'mpq65', kanal: 9, kur: 60, topla: 45, dolum: 80, yedek: 16, sek: 120, ag: 0, fiyat: 52000, arac: { rampa: 'patriot_r', radar: 'patriot_cf', kkm: 'kkm_us' }, menz: 8, isab: 10, ates: 8, har: 5, txt: 'Balistik füzenin tam gövdesine çarpar. Radarı yalnızca 120 derece görür, yönünü doğru seç.' },
thaad:   { ad: 'THAAD', ulke: 'US', sinif: 'ust', fuze: ['thaadf'], rampa: 2, hucre: 8, radar: 'tpy2', kanal: 6, kur: 90, topla: 70, dolum: 120, yedek: 8, sek: 120, ag: 0, fiyat: 98000, arac: { rampa: 'thaad_r', radar: 'tpy2_r', kkm: 'kkm_us' }, menz: 10, isab: 10, ates: 5, har: 3, txt: 'Balistik füzeyi havanın bittiği yerde vurur. Alçaktakine karşı hiçbir işe yaramaz.' },
avenger: { ad: 'Avenger', ulke: 'US', sinif: 'omuz', fuze: ['stinger'], rampa: 2, hucre: 8, radar: '', kanal: 2, kur: 3, topla: 3, dolum: 20, yedek: 16, sek: 360, elle: 'omuz', ag: 1, fiyat: 1900, arac: { rampa: 'avenger_r' }, menz: 1, isab: 6, ates: 7, har: 10, txt: 'Sekiz Stinger taşıyan hafif araç. Çabuk kurulur, çabuk kaçar.' },
s400:    { ad: 'S-400', ulke: 'RU', sinif: 'uzun', fuze: ['n48', 'n96'], rampa: 4, hucre: 4, radar: 'gravestone', arama: 'bigbird', kanal: 10, kur: 50, topla: 35, dolum: 90, yedek: 16, sek: 360, ag: 0, fiyat: 46000, arac: { rampa: 's400_r', radar: 's400_cf', arama: 's400_ar', kkm: 'kkm_ru' }, menz: 10, isab: 7, ates: 6, har: 7, txt: 'Çok uzağı görür ve vurur. Füzesi kovandan soğuk fırlar, motor havada yanar. Bizim ağa kendiliğinden girmez.' },
pantsir: { ad: 'Pantsir-S1', ulke: 'RU', sinif: 'kisa', fuze: ['pan57'], top: { cap: 30, hizi: 80, v: 960, menzil: 3500, mer: 1400, parca: 0, pts: 3, namlu: 2 }, rampa: 2, hucre: 12, radar: 'pantsirr', kanal: 4, kur: 8, topla: 6, dolum: 60, yedek: 24, sek: 360, elle: 'top', ag: 0, fiyat: 8800, arac: { rampa: 'pantsir_r' }, menz: 3, isab: 6, ates: 9, har: 9, txt: 'Hem füze hem top. Uzun menzilli bataryanın dibinde son bekçi.' },
hq9:     { ad: 'HQ-9B', ulke: 'CN', sinif: 'uzun', fuze: ['hq9f'], rampa: 4, hucre: 4, radar: 'ht233', arama: 'yaogan', kanal: 6, kur: 55, topla: 40, dolum: 85, yedek: 16, sek: 360, ag: 0, fiyat: 34000, arac: { rampa: 'hq9_r', radar: 'hq9_cf', arama: 'jy27_r', kkm: 'kkm_cn' }, menz: 9, isab: 7, ates: 6, har: 6, txt: 'Fiyatı uygun uzun menzil. Metre dalga radarı görünmez uçağı bile sezer, ama yerini kaba bilir.' },
hq16:    { ad: 'HQ-16', ulke: 'CN', sinif: 'orta', fuze: ['hq16f'], rampa: 3, hucre: 6, radar: 'ly80r', kanal: 4, kur: 35, topla: 25, dolum: 55, yedek: 12, sek: 360, ag: 0, fiyat: 11000, arac: { rampa: 'hq16_r', radar: 'hq16_cf' }, menz: 5, isab: 7, ates: 7, har: 7, txt: 'Alçak uçan seyir füzesine karşı orta kat.' },
alp:     { ad: 'ALP-300G radarı', ulke: 'TR', sinif: 'radar', fuze: [], rampa: 0, hucre: 0, radar: '', arama: 'alp300', kanal: 0, kur: 40, topla: 30, dolum: 0, yedek: 0, sek: 360, ag: 1, fiyat: 16000, arac: { arama: 'alp_r' }, menz: 10, isab: 0, ates: 0, har: 6, txt: 'Uzaktan erken uyarı. Ağdaki bütün bataryaların gözü.' },
sahte:   { ad: 'Sahte batarya', ulke: 'TR', sinif: 'sahte', fuze: [], rampa: 2, hucre: 0, radar: 'sahte', kanal: 0, kur: 12, topla: 10, dolum: 0, yedek: 0, sek: 360, ag: 1, fiyat: 700, arac: { rampa: 'sahte_r', radar: 'sahte_cf' }, menz: 0, isab: 0, ates: 0, har: 9, txt: 'Şişme rampa ve ucuz yayıcı. Radar avcısı füzeler buna gider.' }
};
for (const k in SIS) SIS[k].id = k;
const TAR = {
atmaca:  { ad: 'Atmaca', ulke: 'TR', tur: 'gemi', menzil: 250000, min: 5000, v: 290, irt: 6, pts: 420, r: 40, cep: 3, rcs: .08, ir: .35, g: 7, hazir: 12, rampa: 4, elle: 1, arac: 'atmaca_r', boy: 5.2, cap: .35, fiyat: 1500, txt: 'Denizin üç metre üstünden gelir. Kara hedefini de vurur, yolda rotası değişir.' },
som:     { ad: 'SOM', ulke: 'TR', tur: 'seyir', menzil: 250000, min: 8000, v: 275, irt: 45, pts: 430, r: 45, cep: 4, rcs: .04, ir: .3, g: 5, hazir: 10, rampa: 2, elle: 1, arac: 'jet', boy: 4, cap: .5, fiyat: 1300, txt: 'Uçaktan bırakılır. Vadilerin içinden süzülür, görünmesi zordur.' },
gezgin:  { ad: 'GEZGİN', ulke: 'TR', tur: 'seyir', menzil: 900000, min: 15000, v: 255, irt: 50, pts: 520, r: 50, cep: 5, rcs: .06, ir: .3, g: 4, hazir: 18, rampa: 4, elle: 1, arac: 'gezgin_r', boy: 6, cap: .53, fiyat: 1900, txt: 'Çok uzun menzilli seyir füzesi. Yolunu sen çizersin.' },
bora:    { ad: 'BORA', ulke: 'TR', tur: 'balistik', menzil: 280000, min: 60000, v: 1650, irt: .22, pts: 520, r: 70, cep: 25, rcs: .4, ir: 1, g: 2, hazir: 35, rampa: 1, arac: 'bora_r', boy: 8, cap: .61, fiyat: 1700, txt: 'Tek füzelik rampa. Beş dakikada cepheyi aşar.' },
tayfun:  { ad: 'TAYFUN', ulke: 'TR', tur: 'balistik', menzil: 560000, min: 90000, v: 2100, irt: .24, pts: 720, r: 85, cep: 10, rcs: .35, ir: 1, g: 6, bas: 1, hazir: 45, rampa: 1, arac: 'tayfun_r', boy: 9.5, cap: .75, fiyat: 3200, txt: 'En uzağa giden yerli balistik füze. Beş katı ses hızıyla dalar.' },
tomahawk:{ ad: 'Tomahawk', ulke: 'US', tur: 'seyir', menzil: 1600000, min: 15000, v: 245, irt: 40, pts: 520, r: 50, cep: 4, rcs: .05, ir: .3, g: 4, hazir: 20, rampa: 4, elle: 1, arac: 'typhon_r', boy: 6.2, cap: .52, fiyat: 2200, txt: 'Seyir füzelerinin en bilineni. Hedef üstünde bekleyip yeni hedefe dönebilir.' },
atacms:  { ad: 'ATACMS', ulke: 'US', tur: 'balistik', menzil: 300000, min: 70000, v: 1500, irt: .17, pts: 430, r: 65, cep: 9, rcs: .3, ir: 1, g: 4, hazir: 25, rampa: 1, arac: 'himars_r', boy: 4, cap: .61, fiyat: 1900, txt: 'HIMARS üstünden çıkar. At, kaç, saklan.' },
prsm:    { ad: 'PrSM', ulke: 'US', tur: 'balistik', menzil: 480000, min: 60000, v: 1750, irt: .17, pts: 380, r: 50, cep: 5, rcs: .2, ir: 1, g: 6, hazir: 25, rampa: 2, arac: 'himars_r', boy: 4, cap: .43, fiyat: 2600, txt: 'Yeni nesil. Bir rampada iki füze, daha uzak, daha isabetli.' },
iskender:{ ad: 'İskender-M', ulke: 'RU', tur: 'balistik', menzil: 480000, min: 50000, v: 2050, irt: .13, pts: 620, r: 80, cep: 8, rcs: .25, ir: 1, g: 18, yem: 6, hazir: 30, rampa: 2, arac: 'iskender_r', boy: 7.3, cap: .92, fiyat: 3000, txt: 'Alçak ve kıvrak balistik. Dalışta zikzak yapar, yem bırakır.' },
kalibr:  { ad: 'Kalibr', ulke: 'RU', tur: 'seyir', menzil: 1500000, min: 15000, v: 240, irt: 50, pts: 500, r: 50, cep: 5, rcs: .07, ir: .3, g: 4, hazir: 20, rampa: 4, elle: 1, arac: 'kalibr_r', boy: 6.2, cap: .53, fiyat: 1800, txt: 'Gemiden de karadan da çıkar.' },
oniks:   { ad: 'Oniks', ulke: 'RU', tur: 'gemi', menzil: 300000, min: 10000, v: 760, irt: 14, pts: 480, r: 45, cep: 4, rcs: .25, ir: .9, g: 12, hazir: 15, rampa: 2, arac: 'bastion_r', boy: 8, cap: .67, fiyat: 2700, txt: 'Sesin iki buçuk katı hızla suya yapışık gelir. Savunmaya otuz saniye bırakır.' },
df15:    { ad: 'DF-15', ulke: 'CN', tur: 'balistik', menzil: 600000, min: 80000, v: 2000, irt: .25, pts: 560, r: 80, cep: 25, rcs: .4, ir: 1, g: 3, bas: 1, hazir: 40, rampa: 1, arac: 'df15_r', boy: 9.1, cap: 1, fiyat: 1900, txt: 'Kalabalık gelir. Ucuzluğuyla rampaları boşaltır.' },
df17:    { ad: 'DF-17', ulke: 'CN', tur: 'hiper', menzil: 1500000, min: 120000, v: 2300, irt: .16, pts: 600, r: 70, cep: 8, rcs: .12, ir: 1, g: 14, bas: 1, hazir: 50, rampa: 1, arac: 'df17_r', boy: 11, cap: 1, fiyat: 6500, txt: 'Havanın üstünde kayan süzülücü. Nereye gideceğini son ana kadar saklar.' },
cj10:    { ad: 'CJ-10', ulke: 'CN', tur: 'seyir', menzil: 1500000, min: 15000, v: 235, irt: 60, pts: 480, r: 50, cep: 7, rcs: .08, ir: .3, g: 4, hazir: 20, rampa: 3, elle: 1, arac: 'cj10_r', boy: 6.4, cap: .75, fiyat: 1500, txt: 'Üçlü rampadan çıkan uzun menzilli seyir füzesi.' },
yj12:    { ad: 'YJ-12', ulke: 'CN', tur: 'gemi', menzil: 280000, min: 10000, v: 900, irt: 20, pts: 440, r: 42, cep: 5, rcs: .3, ir: .95, g: 13, hazir: 15, rampa: 2, arac: 'yj12_r', boy: 7, cap: .75, fiyat: 2500, txt: 'Ses üstü gemi avcısı.' },
akbaba:  { ad: 'AKBABA', ulke: 'TR', tur: 'arh', menzil: 110000, min: 5000, v: 1100, irt: 9000, pts: 170, r: 25, cep: 5, rcs: .06, ir: .8, g: 16, hazir: 5, rampa: 2, arac: 'jet', boy: 4.2, cap: .25, fiyat: 800, txt: 'Yayın yapan radarın üstüne gider.' },
harm:    { ad: 'HARM', ulke: 'US', tur: 'arh', menzil: 110000, min: 5000, v: 1000, irt: 9000, pts: 160, r: 25, cep: 6, rcs: .07, ir: .8, g: 14, hazir: 5, rampa: 2, arac: 'jet', boy: 4.2, cap: .25, fiyat: 700, txt: 'Radar avcısı. Yayını kesersen yolunu şaşırır.' },
kh31:    { ad: 'Kh-31P', ulke: 'RU', tur: 'arh', menzil: 100000, min: 6000, v: 950, irt: 11000, pts: 170, r: 26, cep: 6, rcs: .1, ir: .9, g: 13, hazir: 5, rampa: 2, arac: 'jet', boy: 4.7, cap: .36, fiyat: 750, txt: 'Ses üstü radar avcısı.' },
sahin:   { ad: 'Kamikaze İHA', ulke: 'RU', tur: 'iha', menzil: 900000, min: 2000, v: 52, irt: 180, pts: 110, r: 18, cep: 6, rcs: .05, ir: .15, g: 3, hazir: 8, rampa: 5, arac: 'iha_r', boy: 3.5, cap: .5, fiyat: 60, txt: 'Yavaş, ucuz, kalabalık. Ona pahalı füze harcama.' },
bomba:   { ad: 'Güdümlü bomba', ulke: 'US', tur: 'bomba', menzil: 60000, min: 2000, v: 300, irt: 8000, pts: 260, r: 40, cep: 5, rcs: .03, ir: .05, g: 3, hazir: 3, rampa: 4, arac: 'jet', boy: 3.9, cap: .3, fiyat: 90, txt: 'Uçaktan bırakılan süzülen bomba.' }
};
for (const k in TAR) TAR[k].id = k;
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
const EGRI = {
kur(P, T, us = 1) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); return { P, L, T, us, m: L[L.length - 1] || 1 }; },
yay(a, b, c, d, T, us = 1, n = 28) { const P = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u, p = v * v * v, q = 3 * v * v * u, r = 3 * v * u * u, s = u * u * u; P.push([a[0] * p + b[0] * q + c[0] * r + d[0] * s, a[1] * p + b[1] * q + c[1] * r + d[1] * s, a[2] * p + b[2] * q + c[2] * r + d[2] * s]); } return EGRI.kur(P, T, us); },
at(g, t, o = { x: 0, y: 0, z: 0 }) {
const P = g.P, L = g.L, n = P.length - 1, s = Math.pow(clamp(t / g.T, 0, 1), g.us) * g.m; let a = 0, b = n; while (b - a > 1) { const c = (a + b) >> 1; if (L[c] <= s) a = c; else b = c; }
const l = L[b] - L[a] || 1, u = (s - L[a]) / l, p = P[a], q = P[b], m0 = a > 0 ? P[a - 1] : p, m1 = b < n ? P[b + 1] : q, l0 = a > 0 ? L[b] - L[a - 1] : l, l1 = b < n ? L[b + 1] - L[a] : l, u2 = u * u, u3 = u2 * u, h0 = u3 - 2 * u2 + u, h1 = u3 - u2, w0 = 3 * u2 - 2 * u3;
o.x = p[0] + (q[0] - p[0]) * w0 + ((q[0] - m0[0]) / l0 * h0 + (m1[0] - p[0]) / l1 * h1) * l; o.y = p[1] + (q[1] - p[1]) * w0 + ((q[1] - m0[1]) / l0 * h0 + (m1[1] - p[1]) / l1 * h1) * l; o.z = p[2] + (q[2] - p[2]) * w0 + ((q[2] - m0[2]) / l0 * h0 + (m1[2] - p[2]) / l1 * h1) * l; return o;
},
_a: { x: 0, y: 0, z: 0 }, _b: { x: 0, y: 0, z: 0 },
tas(e, dt) {
const g = e.egri; e.et = (e.et || 0) + dt; e.t = (e.t || 0) + dt; const a = EGRI.at(g, e.et, EGRI._a), b = EGRI.at(g, Math.min(g.T, e.et + .12), EGRI._b), c = e.et + .12 >= g.T; e.x = a.x; e.y = a.y; e.z = a.z;
if (!c) { e.vx = (b.x - a.x) / .12; e.vy = (b.y - a.y) / .12; e.vz = (b.z - a.z) / .12; } const v = Math.hypot(e.vx, e.vy, e.vz); if (v > .5) { const h = Math.atan2(e.vx, -e.vz) * R2D, y = wrap180(h - (e.hdg || h)); e.yat = (e.yat || 0) + (clamp(y / Math.max(dt, .001) * 3, -55, 55) - (e.yat || 0)) * Math.min(1, dt * 1.5); Q.hpr(h, Math.asin(clamp(e.vy / v, -1, 1)) * R2D, e.k === 'jet' ? e.yat : 0, e.q); e.hdg = wrap360(h); } e.h = v; e.tas = v; e.mach = v / 330; return e.et >= g.T;
}
};
const KOM = (k, d) => { if (typeof KOMUT === 'undefined') return d; const v = KOMUT.e(k, d); return typeof v === 'number' && isFinite(v) ? v : d; };