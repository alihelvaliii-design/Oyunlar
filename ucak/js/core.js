// İlay Airlines — shared core: units, event bus, aircraft table, projection, terrain height, weather, state.
// Every other module depends on this file and only on the interfaces written in SPEC.md.
'use strict';
const D2R = Math.PI / 180, R2D = 180 / Math.PI, FT = 0.3048, KT = 0.514444, NM = 1852, G0 = 9.80665;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrap360 = a => ((a % 360) + 360) % 360;
const wrap180 = a => { a = wrap360(a); return a > 180 ? a - 360 : a; };
const approach = (v, target, step) => v < target ? Math.min(target, v + step) : Math.max(target, v - step);
/** Deterministic random generator: const r = rng(42); r() → 0..1 */
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const nfmt = (() => { const F = {}; return (v, d = 0) => (F[d] || (F[d] = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }))).format(Number(v)); })();          // one formatter per number of digits: making them is slow

/** Tiny event bus. Events are listed in SPEC.md. */
const BUS = { m: {}, on(n, f) { (this.m[n] = this.m[n] || []).push(f); return f; }, off(n, f) { const l = this.m[n]; if (l) this.m[n] = l.filter(g => g !== f); }, emit(n, d) { for (const f of this.m[n] || []) { try { f(d); } catch (e) { console.error('BUS ' + n, e); } } } };

// ---------------------------------------------------------------- aircraft
// Metres, kilograms, kilonewtons. zM/zN: main and nose gear distance behind (+) / ahead (−) of the CG along the body.
// yG: height of the CG above the ground when the aircraft stands on its wheels.
const AC = {
  b738: { id: 'b738', ad: 'Boeing 737-800', kisa: '737-800', uretici: 'Boeing', len: 39.5, span: 35.8, hgt: 12.5, fw: 3.76, fh: 4.01, S: 124.6, mtow: 79015, mlw: 66360, oew: 41413, mzfw: 62732, fuelMax: 20890, nEng: 2, thr: 117.3, engY: -1.9, engX: 4.83, seats: 186, abreast: 6, aisles: 1, vmo: 340, mmo: 0.82, crzM: 0.785, crzFL: 350, ceil: 41000,
    flaps: [0, 1, 5, 10, 15, 25, 30, 40], flapN: ['UP', '1', '5', '10', '15', '25', '30', '40'], vfe: [340, 250, 250, 210, 200, 190, 175, 162], toFlap: 2, ldFlap: 6, vref: 142, vr: 143, zM: 1.1, zN: -14.5, trk: 5.72, yG: 3.3, fbw: false, stick: 'yoke', fiyat: 48e6, saat: 5200 },
  a20n: { id: 'a20n', ad: 'Airbus A320neo', kisa: 'A320neo', uretici: 'Airbus', len: 37.57, span: 35.8, hgt: 11.76, fw: 3.95, fh: 4.14, S: 122.6, mtow: 79000, mlw: 67400, oew: 44300, mzfw: 64300, fuelMax: 19000, nEng: 2, thr: 120.6, engY: -1.95, engX: 5.75, seats: 180, abreast: 6, aisles: 1, vmo: 350, mmo: 0.82, crzM: 0.78, crzFL: 360, ceil: 39800,
    flaps: [0, 18, 20, 25, 30, 35], flapN: ['0', '1', '1+F', '2', '3', 'FULL'], vfe: [350, 230, 215, 200, 185, 177], toFlap: 2, ldFlap: 5, vref: 136, vr: 141, zM: 1.05, zN: -11.6, trk: 7.59, yG: 3.6, fbw: true, stick: 'side', fiyat: 52e6, saat: 4900 },
  b77w: { id: 'b77w', ad: 'Boeing 777-300ER', kisa: '777-300ER', uretici: 'Boeing', len: 73.9, span: 64.8, hgt: 18.5, fw: 6.2, fh: 6.2, S: 436.8, mtow: 351534, mlw: 251290, oew: 167829, mzfw: 237682, fuelMax: 145500, nEng: 2, thr: 514, engY: -3.0, engX: 9.61, seats: 349, abreast: 10, aisles: 2, vmo: 330, mmo: 0.89, crzM: 0.84, crzFL: 350, ceil: 43100,
    flaps: [0, 1, 5, 15, 20, 25, 30], flapN: ['UP', '1', '5', '15', '20', '25', '30'], vfe: [330, 265, 245, 230, 225, 200, 180], toFlap: 3, ldFlap: 6, vref: 149, vr: 158, zM: 1.9, zN: -29.3, trk: 10.97, yG: 5.4, fbw: true, stick: 'yoke', fiyat: 165e6, saat: 14800 },
  a359: { id: 'a359', ad: 'Airbus A350-900', kisa: 'A350-900', uretici: 'Airbus', len: 66.8, span: 64.75, hgt: 17.05, fw: 5.96, fh: 6.09, S: 442, mtow: 280000, mlw: 207000, oew: 142400, mzfw: 195700, fuelMax: 110500, nEng: 2, thr: 374.5, engY: -2.9, engX: 10.5, seats: 316, abreast: 9, aisles: 2, vmo: 340, mmo: 0.89, crzM: 0.85, crzFL: 380, ceil: 43100,
    flaps: [0, 17, 19, 25, 30, 35], flapN: ['0', '1', '1+F', '2', '3', 'FULL'], vfe: [340, 255, 220, 212, 195, 186], toFlap: 2, ldFlap: 5, vref: 140, vr: 149, zM: 1.7, zN: -27.0, trk: 10.6, yG: 5.2, fbw: true, stick: 'side', fiyat: 158e6, saat: 13100 },
  // four engines, double deck nose; engPos = lateral engine positions, engine 1 (left outer) first; engX/engY = inner pair
  b748: { id: 'b748', ad: 'Boeing 747-8', kisa: '747-8', uretici: 'Boeing', len: 76.3, span: 68.4, hgt: 19.4, fw: 6.5, fh: 7.8, S: 554, mtow: 447696, mlw: 312072, oew: 220128, mzfw: 295289, fuelMax: 191000, nEng: 4, thr: 296, engY: -2.6, engX: 11.7, engPos: [-20.8, -11.7, 11.7, 20.8], seats: 410, abreast: 10, aisles: 2, vmo: 365, mmo: 0.90, crzM: 0.855, crzFL: 340, ceil: 43100,
    flaps: [0, 1, 5, 10, 20, 25, 30], flapN: ['UP', '1', '5', '10', '20', '25', '30'], vfe: [365, 285, 265, 245, 235, 210, 185], toFlap: 3, ldFlap: 6, vref: 152, vr: 162, zM: 2.4, zN: -27.2, trk: 11.0, yG: 5.9, fbw: false, stick: 'yoke', fiyat: 185e6, saat: 21500 },
  // turboprop: prop = true (thr is the static thrust of one propeller, kN), high wing, engines above the cabin
  at76: { id: 'at76', ad: 'ATR 72-600', kisa: 'ATR 72', uretici: 'ATR', len: 27.17, span: 27.05, hgt: 7.65, fw: 2.87, fh: 2.87, S: 61, mtow: 23000, mlw: 22350, oew: 13500, mzfw: 21000, fuelMax: 5000, nEng: 2, prop: true, thr: 38, engY: 1.1, engX: 4.05, seats: 72, abreast: 4, aisles: 1, vmo: 250, mmo: 0.55, crzM: 0.44, crzFL: 190, ceil: 25000,
    flaps: [0, 15, 25, 30], flapN: ['0', '15', '25', '30'], vfe: [250, 185, 170, 150], toFlap: 1, ldFlap: 3, vref: 108, vr: 107, zM: 0.55, zN: -10.2, trk: 4.1, yG: 2.6, fbw: false, stick: 'yoke', fiyat: 11e6, saat: 1500 },
  // double deck, four engines
  a388: { id: 'a388', ad: 'Airbus A380-800', kisa: 'A380', uretici: 'Airbus', len: 72.7, span: 79.75, hgt: 24.1, fw: 7.14, fh: 8.41, S: 845, mtow: 575000, mlw: 394000, oew: 285000, mzfw: 369000, fuelMax: 254000, nEng: 4, thr: 334, engY: -3.2, engX: 14.9, engPos: [-25.7, -14.9, 14.9, 25.7], seats: 519, abreast: 10, aisles: 2, vmo: 340, mmo: 0.89, crzM: 0.85, crzFL: 380, ceil: 43000,
    flaps: [0, 17, 19, 22, 26, 33], flapN: ['0', '1', '1+F', '2', '3', 'FULL'], vfe: [340, 263, 222, 220, 196, 182], toFlap: 3, ldFlap: 5, vref: 138, vr: 150, zM: 2.2, zN: -28.0, trk: 12.5, yG: 6.3, fbw: true, stick: 'side', fiyat: 210e6, saat: 27000 },
  // business jet, engines at the tail
  glf6: { id: 'glf6', ad: 'Gulfstream G650', kisa: 'G650', uretici: 'Gulfstream', len: 30.4, span: 30.36, hgt: 7.72, fw: 2.74, fh: 2.74, S: 119.2, mtow: 45178, mlw: 37875, oew: 24494, mzfw: 27442, fuelMax: 20049, nEng: 2, thr: 75.2, engY: 0.75, engX: 2.55, seats: 14, abreast: 2, aisles: 1, vmo: 340, mmo: 0.925, crzM: 0.85, crzFL: 430, ceil: 51000,
    flaps: [0, 10, 20, 39], flapN: ['0', '10', '20', '39'], vfe: [340, 250, 220, 180], toFlap: 2, ldFlap: 3, vref: 120, vr: 126, zM: 1.2, zN: -12.4, trk: 4.4, yG: 2.2, fbw: true, stick: 'yoke', fiyat: 32e6, saat: 3900 },
  // light trainer: one piston engine and propeller, fixed gear (gearFix)
  c172: { id: 'c172', ad: 'Cessna 172', kisa: 'Cessna 172', uretici: 'Cessna', len: 8.28, span: 11.0, hgt: 2.72, fw: 1.1, fh: 1.4, S: 16.2, mtow: 1157, mlw: 1157, oew: 767, mzfw: 1120, fuelMax: 144, nEng: 1, prop: true, piston: true, gearFix: true, thr: 3.0, engY: 0, engX: 0, engPos: [0], seats: 4, abreast: 2, aisles: 0, vmo: 163, mmo: 0.3, crzM: 0.18, crzFL: 75, ceil: 14000,
    flaps: [0, 10, 20, 30], flapN: ['0', '10', '20', '30'], vfe: [163, 110, 85, 85], toFlap: 0, ldFlap: 3, vref: 61, vr: 55, zM: 0.4, zN: -1.25, trk: 2.5, yG: 1.1, fbw: false, stick: 'yoke', fiyat: 0.4e6, saat: 180 },
  // unarmed display jet: afterburner (ab), one seat, no cabin; thr = with afterburner, thrDry without
  f16: { id: 'f16', ad: 'F-16 gösteri jeti', kisa: 'F-16', uretici: 'General Dynamics', len: 15.03, span: 9.96, hgt: 4.88, fw: 1.5, fh: 1.8, S: 27.87, mtow: 17000, mlw: 14500, oew: 8900, mzfw: 9400, fuelMax: 3200, nEng: 1, ab: true, thr: 129, thrDry: 78, engY: -0.1, engX: 0, engPos: [0], seats: 1, abreast: 1, aisles: 0, vmo: 780, mmo: 1.9, crzM: 0.85, crzFL: 300, ceil: 50000, gMax: 9,
    flaps: [0, 20], flapN: ['0', 'TAM'], vfe: [780, 300], toFlap: 1, ldFlap: 1, vref: 142, vr: 145, zM: 0.7, zN: -3.3, trk: 2.36, yG: 1.75, fbw: true, stick: 'side', fiyat: 40e6, saat: 9000 }
};
for (const k in AC) { const a = AC[k]; if (!a.engPos) a.engPos = [-a.engX, a.engX]; a.sinif = k === 'glf6' ? 'is' : k === 'c172' ? 'egitim' : k === 'f16' ? 'gosteri' : 'yolcu'; }          // class: airliner, business, training, display

// ---------------------------------------------------------------- geography
// World plane: Lambert conformal conic on a sphere, centred on 39°N 35°E. x = east, z = south (−z = grid north), metres.
const GEO = (() => {
  const R = 6371000, p1 = 37.3 * D2R, p2 = 40.7 * D2R, p0 = 39 * D2R, l0 = 35 * D2R, T = p => Math.tan(Math.PI / 4 + p / 2);
  const n = Math.log(Math.cos(p1) / Math.cos(p2)) / Math.log(T(p2) / T(p1)), F = Math.cos(p1) * Math.pow(T(p1), n) / n, r0 = R * F / Math.pow(T(p0), n);
  const g = {
    n, MAGVAR: 5.9, META: null, ready: false,
    xz(lat, lon) { const r = R * F / Math.pow(T(lat * D2R), n), th = n * (lon * D2R - l0); return [r * Math.sin(th), -(r0 - r * Math.cos(th))]; },
    ll(x, z) { const y = -z, d = r0 - y, r = Math.sign(n) * Math.hypot(x, d), th = Math.atan2(x, d); return [(2 * Math.atan(Math.pow(R * F / r, 1 / n)) - Math.PI / 2) * R2D, (th / n + l0) * R2D]; },
    /** degrees to add to a grid heading to get the true heading at x,z */
    conv(x, z) { return Math.atan2(x, r0 + z) * R2D; },
    /** grid heading (0 = −z) → magnetic heading as shown in the cockpit, and back */
    mag(x, z, h) { return wrap360(h + g.conv(x, z) - g.MAGVAR); },
    unmag(x, z, m) { return wrap360(m - g.conv(x, z) + g.MAGVAR); },
    /** grid bearing from a to b */
    brg(x1, z1, x2, z2) { return wrap360(Math.atan2(x2 - x1, -(z2 - z1)) * R2D); },
    dist(x1, z1, x2, z2) { return Math.hypot(x2 - x1, z2 - z1); },
    // height rasters, filled by ASSETS.boot() / ASSETS.apt(): {x0,z0,mpp,w,h,d:Float32Array} (x0,z0 = centre of the first cell)
    dem: null, aptDem: {},
    // water share 0..255 from the class rasters: country, and per airport the 48 km patch (same layout as the height rasters)
    wat: null, aptWat: {},
    // signed distance to the shore (m, + on water) as bytes: country, airports, İstanbul; {x0,z0,mpp,w,h,r (m),d:Uint8Array}
    kiy: null, aptKiy: {}, istDem: null, istKiy: null, seaW: null,
    /** signed distance to the nearest shore in metres, + on water, limited to about ±1200 m (±300 m where the fine rasters are) */
    shore(x, z) {
      let r = g.kiy; if (g.istKiy && g._in(g.istKiy, x, z)) r = g.istKiy; else for (const k in g.aptKiy) if (g._in(g.aptKiy[k], x, z)) { r = g.aptKiy[k]; break; }
      if (!r) return -999; g._r = r.r; const u = clamp((x - r.x0) / r.mpp, 0, r.w - 1.001), v = clamp((z - r.z0) / r.mpp, 0, r.h - 1.001), i = u | 0, j = v | 0, k = j * r.w + i, a = u - i, b = v - j, d = r.d;
      return (((d[k] * (1 - a) + d[k + 1] * a) * (1 - b) + (d[k + r.w] * (1 - a) + d[k + r.w + 1] * a) * b) / 127.5 - 1) * r.r;
    },
    _r: 1200, _in: (r, x, z) => x > r.x0 && z > r.z0 && x < r.x0 + r.mpp * (r.w - 1) && z < r.z0 + r.mpp * (r.h - 1),
    /** fits a raster height to the drawn shore line: the open sea is flat up to the shore, land next to it stands above the water. Lakes keep their level */
    coast(y, x, z) {
      if (!g.seaW || y > 420) return y; const m = g.dem, u = clamp((x - m.x0) / m.mpp, 0, m.w - 1.001), v = clamp((z - m.z0) / m.mpp, 0, m.h - 1.001), i = u | 0, j = v | 0, k = j * m.w + i, a = u - i, b = v - j, q = g.seaW, w = ((q[k] * (1 - a) + q[k + 1] * a) * (1 - b) + (q[k + m.w] * (1 - a) + q[k + m.w + 1] * a) * b) / 255; if (w <= 0) return y;
      const d = g.shore(x, z), c = d > 0 ? 0 : clamp(y, Math.min(2, -d * .06), 1.2 - d * .42 + Math.max(0, -d / g._r - .6) * 1100); return y + (c - y) * w;
    },
    /** weights for coast(): 1 within two cells of the open sea in the country raster */
    seaMask() { const r = g.dem, { w, h, d } = r, a = new Uint8Array(w * h), b = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) a[i] = d[i] <= 0 ? 255 : 0; for (let j = 0; j < h; j++) for (let i = 2, k = j * w + 2; i < w - 2; i++, k++) b[k] = a[k] | a[k - 1] | a[k + 1] | a[k - 2] | a[k + 2]; for (let j = 0; j < h; j++) for (let i = 0, k = j * w; i < w; i++, k++) { const u = j > 1 ? 2 * w : 0, v = j < h - 2 ? 2 * w : 0; a[k] = b[k] | b[k - (u >> 1)] | b[k + (v >> 1)] | b[k - u] | b[k + v]; } g.seaW = a; },
    sample(r, x, z) { let u = clamp((x - r.x0) / r.mpp, 0, r.w - 1.001), v = clamp((z - r.z0) / r.mpp, 0, r.h - 1.001); const i = u | 0, j = v | 0, k = j * r.w + i; u -= i; v -= j; const d = r.d; return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + r.w] * (1 - u) + d[k + r.w + 1] * u) * v; },
    /** depth (m) of the tufa valleys around Göreme, too narrow for the height raster. world.js has the same formula in its ground shader */
    VX: -14300, VZ: 38390,
    vadi(x, z) {
      const u = x + 14300, v = z - 38390, q = u * u + v * v; if (q > 24.4e6) return 0; const s = Math.sin, r = s(u / 41 + 2 * s(v / 97)) * s(v / 37 + 2 * s(u / 83)) * .11 + .05 * s(u / 230 + v / 170), a = Math.abs(s(v / 430 + 1.9 * s(u / 900 + .4) + .7 * s(u / 370 + v / 1100))) + r, b = Math.abs(s(u / 520 + 1.5 * s(v / 760 + 1.3) + .6 * s(v / 290 - u / 830))) + r;
      return a > .42 && b > .30 ? 0 : (1 - sstep(.55, .95, Math.sqrt(q) / 5200)) * Math.max(62 * (1 - sstep(.10, .42, a)), 38 * (1 - sstep(.06, .30, b)));
    },
    /** Ground height in metres MSL. Blends country DEM → airport DEM patch → the airport's own flat plane. Never below 0 on the open sea. */
    h(x, z) {
      const a = g.near(x, z, 60000), d = a ? g.footDist(a, x, z) : 1e9; if (d === 0) return Math.max(0, g.plane(a, x, z) - g.vadi(x, z));
      let y = g.dem ? g.sample(g.dem, x, z) : 0; if (g.istDem) y = g.istH(y, x, z);
      if (a) {
        const r = g.aptDem[a.icao];
        if (r) { const e = Math.min(x - r.x0, z - r.z0, r.x0 + r.mpp * (r.w - 1) - x, r.z0 + r.mpp * (r.h - 1) - z); if (e > 0) y = lerp(y, g.sample(r, x, z), sstep(0, 4000, e)); }
        y = g.coast(y, x, z); if (d < 500) y = lerp(g.plane(a, x, z), y, sstep(0, g.footW(y), d));
      } else y = g.coast(y, x, z);
      return Math.max(0, y - g.vadi(x, z));
    },
    /** blends the 94 m heights of the İstanbul area into the country heights */
    istH(y, x, z) { const r = g.istDem, e = Math.min(x - r.x0, z - r.z0, r.x0 + r.mpp * (r.w - 1) - x, r.z0 + r.mpp * (r.h - 1) - z); return e > 0 ? lerp(y, g.sample(r, x, z), sstep(0, 5000, e)) : y; },
    /** width (m) of the slope between the airport plane and the terrain: 500 m on land, a short embankment where the airport stands on the shore (world.js uses the same) */
    footW(y) { return lerp(110, 500, sstep(0, 12, y)); },
    plane(a, x, z) { return a.plane[0] + a.plane[1] * (x - a.x) + a.plane[2] * (z - a.z); },
    /** nearest airport within r metres, or null */
    near(x, z, r = 1e9) { const L = g._al || (g._al = Object.values(APTS)); let b = null, bd = r * r; for (let i = 0; i < L.length; i++) { const a = L[i], dx = x - a.x, dz = z - a.z, d = dx * dx + dz * dz; if (d < bd) { bd = d; b = a; } } return b; }, _al: null,
    /** 0 inside the airport footprint polygon (a.foot, offsets from a.x,a.z), otherwise the distance to it. More than 4 km away a lower bound is good enough.
        Called for every terrain vertex and tree, so: flat numbers, no roots inside the loop */
    footDist(a, x, z) {
      let q = g._fp.get(a); if (!q) { const p = a.foot, n = p.length; q = new Float64Array(n * 5 + 1); for (let i = 0, j = n - 1; i < n; j = i++) { const dx = p[j][0] - p[i][0], dz = p[j][1] - p[i][1]; q.set([p[i][0], p[i][1], dx, dz, 1 / (dx * dx + dz * dz || 1)], i * 5); q[n * 5] = Math.max(q[n * 5], Math.hypot(p[i][0], p[i][1])); } g._fp.set(a, q); }
      const X = x - a.x, Z = z - a.z, n = q.length - 1, R = q[n] + 4000, c = X * X + Z * Z; if (c > R * R) return Math.sqrt(c) - R + 4000; let inside = false, m = 1e18;
      for (let i = 0; i < n; i += 5) { const u = X - q[i], v = Z - q[i + 1], dx = q[i + 2], dz = q[i + 3]; if ((v < 0) !== (dz > v) && u < dx * v / dz) inside = !inside; let t = (u * dx + v * dz) * q[i + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const e = u - dx * t, f = v - dz * t, d = e * e + f * f; if (d < m) m = d; }
      return inside ? 0 : Math.sqrt(m);
    }, _fp: new Map(),
    rwy(a, id) { return a.rwys.find(r => r.id === id); },
    /** surface under a wheel: 'rwy' | 'twy' | 'apron' | 'grass' | 'water' | 'land' */
    surface(x, z) {
      const a = g.near(x, z, 9000);
      if (a) {
        for (const r of a.rwys) { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, s = (x - r.x) * ux + (z - r.z) * uz, t = Math.abs((x - r.x) * -uz + (z - r.z) * ux); if (s > -60 && s < r.len + 60 && t < r.w / 2 + 7) return 'rwy'; }
        const X = x - a.x, Z = z - a.z;
        for (const w of a.twys) for (let i = 1; i < w.pts.length; i++) { const [x1, z1] = w.pts[i - 1], [x2, z2] = w.pts[i], dx = x2 - x1, dz = z2 - z1, t = clamp(((X - x1) * dx + (Z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(X - x1 - dx * t, Z - z1 - dz * t) < w.w / 2 + 8) return 'twy'; }
        for (const p of a.aprons) if (g.inPoly(p, X, Z)) return 'apron';
        if (g.footDist(a, x, z) === 0) return 'grass';
      }
      return g.wet(x, z) ? 'water' : 'land';
    },
    /** open water under a point: sea, lake or wide river, from the class rasters (falls back to the height when they are missing) */
    wet(x, z) {
      if (g.kiy) return g.shore(x, z) > 0; let r = null; for (const k in g.aptWat) { const q = g.aptWat[k]; if (x > q.x0 && z > q.z0 && x < q.x0 + q.mpp * (q.w - 1) && z < q.z0 + q.mpp * (q.h - 1)) { r = q; break; } } r = r || g.wat;
      if (!r) return g.h(x, z) <= .5; const i = Math.round((x - r.x0) / r.mpp), j = Math.round((z - r.z0) / r.mpp); if (i < 0 || j < 0 || i >= r.w || j >= r.h) return g.h(x, z) <= .5; return r.d[j * r.w + i] > 127;
    },
    inPoly(p, X, Z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > Z) !== (zj > Z) && X < (xj - xi) * (Z - zi) / (zj - zi) + xi) c = !c; } return c; },
    /** Taxi route on the airport graph between two world points: [[x,z],…] in world coordinates, start and end included. */
    taxi(a, x1, z1, x2, z2) {
      const N = a.graph.nodes, E = a.graph.edges, adj = N.map(() => []);
      for (const [i, j] of E) { const d = Math.hypot(N[i][0] - N[j][0], N[i][1] - N[j][1]); adj[i].push([j, d]); adj[j].push([i, d]); }
      // nearest node that can be reached in a straight line over pavement (plain nearest when there is none)
      const paved = (x, z, p, d) => { for (let u = 25; u < d - 12; u += 20) { const k = g.surface(x + (p[0] + a.x - x) * u / d, z + (p[1] + a.z - z) * u / d); if (k === 'grass' || k === 'land' || k === 'water') return false; } return true; };
      const nr = (x, z) => { const l = N.map((p, i) => [Math.hypot(p[0] + a.x - x, p[1] + a.z - z), i]).filter(q => adj[q[1]].length).sort((p, q) => p[0] - q[0]).slice(0, 10); return (l.find(q => q[0] < 30 || paved(x, z, N[q[1]], q[0])) || l[0] || [0, 0])[1]; };
      const s = nr(x1, z1), t = nr(x2, z2), D = N.map(() => 1e18), P = N.map(() => -1), done = N.map(() => false); D[s] = 0;
      for (;;) { let u = -1; for (let i = 0; i < N.length; i++) if (!done[i] && D[i] < 1e17 && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || u === t) break; done[u] = true; for (const [v, d] of adj[u]) if (D[u] + d < D[v]) { D[v] = D[u] + d; P[v] = u; } }
      const out = []; for (let u = t; u >= 0; u = P[u]) out.unshift([N[u][0] + a.x, N[u][1] + a.z]); return [[x1, z1], ...out, [x2, z2]];
    }
  };
  return g;
})();

// ---------------------------------------------------------------- assets
// META (src/meta.js, written by the data pipeline) describes the rasters. Files live in a/<name>; the offline build inlines them in ASSET_URI.
const ASSETS = {
  cache: {},
  /** a lost file is asked for three times before it counts as missing */
  img(name) { return this.cache[name] = this.cache[name] || new Promise((ok, no) => { let n = 0; const go = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { if (n++ < 2) return void setTimeout(go, n * 600); delete ASSETS.cache[name]; no(new Error('asset ' + name)); }; i.src = (typeof ASSET_URI !== 'undefined' && ASSET_URI[name]) || 'a/' + name + (typeof ASSET_V !== 'undefined' && ASSET_V[name] ? '?v=' + ASSET_V[name] : ''); }; go(); }); },
  raster(img, m) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const p = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = (p[i * 4] * 256 + p[i * 4 + 1]) * m.q + m.o; return { x0: m.x0, z0: m.z0, mpp: m.mpp, w: c.width, h: c.height, d }; },
  /** red channel (water share) of a class raster */
  water(img, m) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const p = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = p[i * 4]; return { x0: m.x0, z0: m.z0, mpp: m.mpp, w: c.width, h: c.height, d }; },
  /** shore distance raster (grey, 0..255 = −r..+r metres) on the grid m */
  shore(img, m, r) { const w = this.water(img, m); w.r = r; return w; },
  /** imagery, heights and shore of the İstanbul area (96 km); shared by LTFM and LTFJ, see world.js */
  IST: { cls: { file: 'ist_cls.webp', x0: -547603.125, z0: -296213.125, mpp: 93.75, w: 1024, h: 1024 }, dem: { file: 'ist_dem.webp', x0: -547603.125, z0: -296213.125, mpp: 93.75, w: 1024, h: 1024, q: 1, o: -1 }, col: { file: 'ist_col.webp', x0: -547626.562, z0: -296236.562, mpp: 46.875, w: 2048, h: 2048 }, kiyi: 'ist_kiyi.webp' },
  inIst: icao => icao === 'LTFM' || icao === 'LTFJ', kiyi: icao => icao === 'LTFM' || icao === 'LTFJ' ? 'ist_kiyi.webp' : icao.toLowerCase() + '_kiyi.webp',
  /** country-wide height and water rasters; call once at boot */
  async boot() { GEO.META = META; GEO.dem = this.raster(await this.img(META.dem.file), META.dem); try { GEO.kiy = this.shore(await this.img('kiyi.webp'), META.col, 1200); GEO.seaMask(); } catch (e) { try { GEO.wat = this.water(await this.img(META.cls.file), META.cls); } catch (e2) { } } GEO.ready = true; },
  /** height patch of one airport; WORLD loads the matching colour textures itself */
  apt(icao) { return this._ap[icao] = this._ap[icao] || this._apt(icao).catch(e => { delete this._ap[icao]; throw e; }); }, _ap: {},
  async _apt(icao) { if (GEO.aptDem[icao]) return; const m = META.apt[icao]; const br = () => new Promise(r => setTimeout(r, 0)), dem = this.raster(await this.img(m.dem.file), m.dem); await br(); try { if (this.inIst(icao)) { if (!GEO.istDem) { const I = this.IST, d = this.raster(await this.img(I.dem.file), I.dem); await br(); GEO.istKiy = this.shore(await this.img(I.kiyi), I.col, 300); GEO.istDem = d; } } else GEO.aptKiy[icao] = this.shore(await this.img(this.kiyi(icao)), m.col, 300); } catch (e) { try { GEO.aptWat[icao] = this.water(await this.img(m.cls.file), m.cls); } catch (e2) { } } await br(); GEO.aptDem[icao] = dem; BUS.emit('aptdem', icao); }
};

// ---------------------------------------------------------------- weather and time
const WX_PRESETS = {
  acik: { ad: 'Açık', wind: 6, gust: 0, turb: .05, vis: 45000, cl: [{ base: 1800, top: 2300, cov: .15, k: 'cu' }], rain: 0, snow: 0, th: 0, T: 22, qnh: 1018 },
  parcali: { ad: 'Parçalı bulutlu', wind: 11, gust: 4, turb: .18, vis: 25000, cl: [{ base: 1300, top: 2300, cov: .45, k: 'cu' }, { base: 7000, top: 7400, cov: .3, k: 'ci' }], rain: 0, snow: 0, th: 0, T: 18, qnh: 1014 },
  kapali: { ad: 'Kapalı', wind: 13, gust: 4, turb: .22, vis: 9000, cl: [{ base: 700, top: 2100, cov: .92, k: 'st' }], rain: 0, snow: 0, th: 0, T: 12, qnh: 1009 },
  yagmur: { ad: 'Yağmurlu', wind: 17, gust: 8, turb: .35, vis: 5000, cl: [{ base: 450, top: 3000, cov: .97, k: 'st' }], rain: .65, snow: 0, th: 0, T: 10, qnh: 1003 },
  firtina: { ad: 'Fırtına', wind: 25, gust: 14, turb: .75, vis: 5500, cl: [{ base: 500, top: 5400, cov: .95, k: 'cb' }], rain: 1, snow: 0, th: 1, T: 14, qnh: 996 },
  sis: { ad: 'Sisli', wind: 3, gust: 0, turb: .02, vis: 700, cl: [{ base: 60, top: 350, cov: 1, k: 'st' }], rain: 0, snow: 0, th: 0, T: 6, qnh: 1022 },
  kar: { ad: 'Karlı', wind: 12, gust: 5, turb: .25, vis: 2500, cl: [{ base: 400, top: 2600, cov: .98, k: 'st' }], rain: 0, snow: .8, th: 0, T: -2, qnh: 1007 },
  yanruzgar: { ad: 'Sert yan rüzgâr', wind: 26, gust: 9, turb: .4, vis: 20000, cl: [{ base: 1400, top: 2200, cov: .4, k: 'cu' }], rain: 0, snow: 0, th: 0, T: 16, qnh: 1010 }
};
const WX = {
  id: 'acik', wind: 6, wdir: 320, gust: 0, turb: .05, vis: 45000, cl: [], rain: 0, snow: 0, th: 0, T: 22, qnh: 1018, wet: 0, area: 0,
  /** local clock in hours (0..24), advances with simulated time; day of year drives the sun */
  tod: 10, doy: 172, seaT: 0, gx: 0, gy: 0, gz: 0, _n: 0,
  sun: { x: 0, y: 1, z: 0, el: 60, az: 180 }, night: 0,
  /** moving storm cells {x,z,r (m), base, top (m MSL), k 0..1 strength, vx,vz (m/s), s seed}; made and removed by tick() around the aircraft */
  cells: [],
  /** what the air does at the aircraft now; same fields as atPos() */
  loc: { turb: 0, rain: 0, ice: 0, th: 0, cloud: 0, dolu: 0 }, shear: 0, ice: 0,
  /** wind by height for charts: [{ft, dir (grid degrees, from), kt, T}] */
  layers: [],
  /** low-level microburst or null: {x,z,r (m), k 0..1.5, t, life}; made by mikro() or under a strong cell */
  burst: null,
  up: { dir: 275, kt: 50 }, _el: 0, _a: 9, _new: true, _px: 0, _pz: 0, _seed: 1, _w: { x: 0, y: 0, z: 0 },
  /** id: preset; o: overrides {wdir (magnetic-free grid degrees the wind blows FROM), tod, doy, wind…, cells: false for none} */
  set(id, o = {}) {
    const p = WX_PRESETS[id] || WX_PRESETS.acik; Object.assign(this, JSON.parse(JSON.stringify(p)), { id, area: 0, nocell: o.cells === false }, o); if (!Array.isArray(o.cells)) this.cells = []; else for (const c of this.cells) this._fix(c); this.wet = this.rain > .1 ? 1 : 0; this._rB = this._vB = this._rO = this._vO = undefined; this.burst = null; this.shear = this.ice = 0;
    // upper flow of the day: westerly, stronger in winter
    let h = this.doy * 131 + 7; for (const c of id) h = (h * 33 + c.charCodeAt(0)) | 0; this._seed = h >>> 0; const r = rng(this._seed), win = .5 + .5 * Math.cos((this.doy - 20) / 365 * 2 * Math.PI); this.up = { dir: 235 + 75 * r(), kt: 28 + 22 * r() + 32 * win };
    this._new = true; this._a = 9; this.tick(0, 0, 0, 0); this._new = !Array.isArray(o.cells); BUS.emit('wx', this);
  },
  /** Air at altitude y (m MSL): T (K), p (Pa), rho, a (speed of sound), wx,wz mean wind velocity in world axes (m/s, direction it blows TO).
      Near the ground the wind of the preset, veering with height; above about 5 km the westerly flow of the day with its jet near 10 km. */
  at(y, o = {}) {
    const h = Math.max(-200, y), dT = this.T + .0065 * this._el - 15, T = Math.max(212, 288.15 - .0065 * Math.min(h, 11600) + dT * (1 - .5 * Math.min(1, h / 9000))), p = h < 11000 ? this.qnh * 100 * Math.pow(1 - .0065 * h / 288.15, 5.2559) : this.qnh * 100 * .22336 * Math.exp(-(h - 11000) / 6341.6);
    o.T = T; o.p = p; o.rho = p / (287.05 * T); o.a = Math.sqrt(1.4 * 287.05 * T);
    const w = sstep(1500, 6000, h), v = this.wind * KT * (1 + Math.min(.75, h / 3500)), d = (this.wdir + Math.min(28, h / 100)) * D2R; let wx = -Math.sin(d) * v, wz = Math.cos(d) * v;
    if (w > 0) { const q = (h - 10400) / 4600, V = this.up.kt * KT * (.42 + .58 * Math.exp(-q * q)), e = this.up.dir * D2R; wx += (-Math.sin(e) * V - wx) * w; wz += (Math.cos(e) * V - wz) * w; }
    o.wx = wx; o.wz = wz; return o;
  },
  /** outside air temperature in °C */
  oat(y) { return this.at(y, this._o).T - 273.15; }, _o: {},
  /** cell radius in a direction: storms are not circles */
  _rad(c, dx, dz) { const a = Math.atan2(dz, dx); return c.r * (1 + .20 * Math.sin(2 * a + c.s) + .13 * Math.sin(3 * a + c.s * 2.3) + .08 * Math.sin(7 * a + c.s * 5.1)); },
  /** echo strength of the weather radar at a point, 0..1 (green from .12, yellow from .35, red from .6) */
  radar(x, z) {
    let e = 0; for (const c of this.cells) { const dx = x - c.x, dz = z - c.z, R = c.r * 1.75; if (dx > R || dx < -R || dz > R || dz < -R) continue; const d = Math.sqrt(dx * dx + dz * dz) / this._rad(c, dx, dz), q = c.k * (1.06 - .06 * Math.sin(dx / 900 + c.s) - .05 * Math.sin(dz / 700 + c.s * 3)) * (1 - sstep(.18, 1.25, d)); if (q > e) e = q; }
    const r = this._rB === undefined ? this.rain : this._rB; if (r > .05) { const t = this._n, w = this._w, u = (x - w.x * t) / 5200, v = (z - w.z * t) / 5200; e = Math.max(e, r * clamp(.30 + .17 * Math.sin(u + 1.3 * Math.sin(v * .7)) + .13 * Math.sin(v * 1.3 + 2 * Math.sin(u * .43)) + .07 * Math.sin(u * 3.1 + v * 2.3), 0, .5)); }
    return e > 1 ? 1 : e;
  },
  /** weather at any point: {turb, rain, ice, th, cloud, dolu (hail)}, all 0..1 (turb up to about 1.5) */
  atPos(x, y, z, o = {}) {
    let tb = 0, th = 0, rn = 0, cd = 0, hl = 0, low = 1e9; for (const c of this.cl) { if (c.base < low && c.k !== 'ci') low = c.base; }
    for (const c of this.cells) {
      const dx = x - c.x, dz = z - c.z, R = c.r * 3; if (dx > R || dx < -R || dz > R || dz < -R) continue; const d = Math.sqrt(dx * dx + dz * dz) / this._rad(c, dx, dz), hi = 1 - sstep(c.top - 300, c.top + 1500, y);
      const n = c.k * (1 - sstep(.35, 1.7, d)) * hi; if (n > tb) tb = n; if (y < c.top) { const q = c.k * (1 - sstep(.45, 1.1, d)) * (y > c.base + 3000 ? .75 : 1); if (q > rn) rn = q; if (c.k > .5) { const e = sstep(.5, .85, c.k) * (1 - sstep(.3, .72, d)); if (e > hl) hl = e; } } const l = c.k > .4 ? 1 - sstep(1.2, 3, d) : 0; if (l > th) th = l;
      if (y > c.base && y < c.top) { const q = 1 - sstep(.75, 1.02, d); if (q > cd) cd = q; }
    }
    const rb = this._rB === undefined ? this.rain : this._rB, fl = this._layer(y); o.cloud = Math.max(cd, fl); o.turb = this.turb + tb * 1.05; o.th = Math.max(th, this.th); let top = -1e9; for (const c of this.cl) if (c.k !== 'ci' && c.top > top) top = c.top; o.rain = Math.max(rn, y < top ? rb : 0);
    const T = this.oat(y); o.dolu = hl > 0 ? hl * (.25 + .75 * sstep(13, 1, T)) * (1 - sstep(-28, -45, T)) : 0; const f = sstep(1, -3, T) * (1 - sstep(-13, -26, T)); o.ice = f > 0 ? f * clamp(Math.max(cd * 1.0, fl * .62, o.rain * .5, y < top ? this.snow * .22 : 0), 0, 1) : 0; return o;
  },
  _layer(y) { let m = 0; for (const c of this.cl) if (c.k !== 'ci') m = Math.max(m, (c.k === 'cu' ? c.cov * .45 : c.cov) * sstep(c.base - 40, c.base + 60, y) * (1 - sstep(c.top - 60, c.top + 60, y))); return m; },
  _fix(c) { if (c.r === undefined) c.r = 6000; if (c.base === undefined) c.base = 1200; if (c.tm === undefined) c.tm = c.top || 11500; c.top = c.tm; if (c.k === undefined) c.k = .8; c.km = c.k; c.vx = c.vx || 0; c.vz = c.vz || 0; if (c.s === undefined) c.s = (Math.abs(c.x * 7 + c.z * 13) % 628) / 100; if (c.age === undefined) c.age = 700; if (c.life === undefined) c.life = 3000; return c; },
  /** put a storm cell somewhere (scenarios): {x,z,r,top,k,vx,vz,life}; returns it */
  addCell(o) { const c = this._fix(Object.assign({}, o)); this.cells.push(c); return c; },
  /** start a microburst (scenarios): {x,z,r = 1500, k = 1, life = 420}; it grows within half a minute */
  mikro(o) { this.burst = Object.assign({ r: 1500, k: 1, life: 420, t: 0 }, o); return this.burst; },
  /** would a cell here (moving with vx,vz) come too close to an airport or to the way of a flight in quiet weather? */
  _bad(x, z, r, vx, vz, calm) {
    const seg = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(px - ax - dx * t, pz - az - dz * t); }, x2 = x + vx * 1500, z2 = z + vz * 1500, f = typeof FLT !== 'undefined' && FLT ? FLT : null, P = this;
    for (const k in APTS) { const a = APTS[k]; if (seg(a.x, a.z, x, z, x2, z2) < r + (calm ? 16000 : 8000)) return true; }
    if (calm && f && APTS[f.to]) { const b = APTS[f.to]; for (let i = 0; i < 4; i++) if (seg(x + vx * 500 * i, z + vz * 500 * i, P._px, P._pz, b.x, b.z) < r + 11000) return true; } return false;
  },
  /** how many cells belong into the present weather, and how strong they get */
  _want() {
    if (this.nocell) return [0, 0]; const sum = Math.cos((this.doy - 200) / 365 * 2 * Math.PI), pm = sstep(12, 15, this.tod) * (1 - sstep(20, 22.5, this.tod)); if (this.th >= .5) return [6, 1]; if (this.rain > .5 && this.T > 4) return [2, .55];
    if (this.id === 'parcali' && sum > .2) return [pm > .3 ? 3 : 1, .8]; if (this.id === 'acik' && sum > .4 && pm > .3 && this._seed % 3 === 0) return [1, .75]; return [0, 0];
  },
  _spawn(first, r) {
    const [n, km] = this._want(); if (this.cells.length >= n) return; const calm = this.th < .5, w = this.at(4000, this._o), vx = w.wx * .65, vz = w.wz * .65;
    for (let q = 0; q < 14; q++) {
      const a = r() * 6.2832, d = (calm ? 38000 : 16000) + (calm ? 72000 : 70000) * r(), x = this._px + Math.cos(a) * d, z = this._pz + Math.sin(a) * d, R = (calm ? 3800 : 4600) + 3600 * r(), g = GEO.dem ? GEO.h(x, z) : 0; if (calm && first === false && d < 55000) continue;
      if (this._bad(x, z, R, vx, vz, calm)) continue; let near = false; for (const c of this.cells) if (Math.hypot(c.x - x, c.z - z) < c.r + R + 3000) near = true; if (near) continue;
      let b = 1e9; for (const c of this.cl) if (c.k !== 'ci' && c.base < b) b = c.base; b = Math.max(g + 500, b > 5000 ? 1400 : b); const sun = Math.cos((this.doy - 200) / 365 * 2 * Math.PI); this.cells.push({ x, z, r: R, base: b, tm: b + 6200 + 2600 * r() + 1700 * Math.max(0, sun), top: 0, k: 0, km: km * (.72 + .28 * r()), vx, vz, s: r() * 6.28, age: first ? (calm || this.cells.length > 2 ? 200 + 1500 * r() : 620 + 900 * r()) : 0, life: 2400 + 1500 * r() }); this._grow(this.cells[this.cells.length - 1], 0); return;
    }
  },
  _grow(c, dt) { c.age += dt; c.x += c.vx * dt; c.z += c.vz * dt; const g = sstep(0, 620, c.age) * (1 - sstep(c.life - 700, c.life, c.age)); c.k = c.km * g; c.top = c.base + (c.tm - c.base) * (.22 + .78 * sstep(.05, .7, g)); },
  /** advance time by dt simulated seconds; x,y,z = aircraft position, for the gust field, the cells and the sun */
  tick(dt, x, y, z) {
    this.tod = (this.tod + dt / 3600) % 24; this._n += dt; this._a += dt;
    if (this._a > .4 || dt === 0) { this._slow(this._a > 8 ? 0 : this._a, x, y, z); this._a = 0; }
    // band-limited gusts: sums of sines with irrational periods, scaled by turbulence, stronger low down, in cloud and in storms
    const t = this._n, k = this.k, g = this.gust * KT, s = Math.sin; let gx = (s(t * .61) + .7 * s(t * 1.37 + 1.7) + .5 * s(t * 2.9 + 4.1)) * k * 2.2 + g * .35 * (s(t * .17) + .7 * s(t * .43 + 1.7) + .5 * s(t * .9 + 4.1)), gz = (s(t * .53) + .7 * s(t * 1.19 + 1.7) + .5 * s(t * 3.3 + 4.1)) * k * 2.2 + g * .3 * (s(t * .13) + .7 * s(t * .39 + 1.7) + .5 * s(t * 1.1 + 4.1)), gy = (s(t * .83) + .7 * s(t * 1.9 + 1.7) + .5 * s(t * 4.3 + 4.1)) * k * 1.6 + this._lift;
    const b = this.burst; if (b) {        // outflow of a microburst: a ring of wind away from its centre, sinking air inside
      b.t += dt; if (b.t > b.life) { this.burst = null; this.shear = 0; } else { const dx = x - b.x, dz = z - b.z, d = Math.sqrt(dx * dx + dz * dz) + 1, q = d / b.r, h = Math.max(0, y - this._gy), f = b.k * sstep(0, 30, b.t) * (1 - sstep(b.life - 90, b.life, b.t)), v = 13.5 * f * q * Math.exp(.5 * (1 - q * q)) * Math.exp(-h / 420) * (.55 + .45 * Math.min(1, h / 40)); gx += dx / d * v; gz += dz / d * v; gy -= 7.5 * f * Math.exp(-q * q) * (1 - Math.exp(-h / 130)) * (1 - sstep(900, 1800, h)); this.shear = h < 620 ? clamp(f * (1 - sstep(1.1, 2.8, q)) * (1 - sstep(400, 620, h)), 0, 1) : 0; }
    } else this.shear = 0;
    this.gx = gx; this.gy = gy; this.gz = gz;
  },
  k: 0, _lift: 0, _gy: 0,
  /** the part that may run about twice a second: sun, storm cells, local weather, turbulence level */
  _slow(dt, x, y, z) {
    const [lat, lon] = GEO.ll(x, z), dec = 23.44 * D2R * Math.sin(2 * Math.PI * (this.doy + 284) / 365), H = (this.tod - 3 + lon / 15 - 12) * 15 * D2R, la = lat * D2R;
    const sy = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H), sx = -Math.cos(dec) * Math.sin(H), sn = Math.cos(la) * Math.sin(dec) - Math.sin(la) * Math.cos(dec) * Math.cos(H);
    const u = this.sun; u.x = sx; u.y = sy; u.z = -sn; u.el = Math.asin(clamp(sy, -1, 1)) * R2D; u.az = wrap360(Math.atan2(sx, sn) * R2D); this.night = 1 - sstep(-9, 3, u.el);
    const here = x !== 0 || z !== 0, jump = Math.hypot(x - this._px, z - this._pz) > 60000; this._px = x; this._pz = z;
    if (here && typeof APTS !== 'undefined') {
      const a = GEO.near(x, z, 70000), e = a ? a.el : this._el; this._el = this._new || jump ? e : lerp(this._el, e, 1 - Math.exp(-dt / 60)); this._gy = GEO.h(x, z);
      const r = this._r || rng(this._seed); if (this._new) { this._r = rng(this._seed); this._new = false; for (let i = 0; i < 8; i++) this._spawn(true, this._r); }
      else { for (let i = this.cells.length; i--;) { const c = this.cells[i]; this._grow(c, dt); const d = Math.hypot(c.x - x, c.z - z); if (c.age > c.life || d > 190000) this.cells.splice(i, 1); } if (jump) for (let i = 0; i < 8; i++) this._spawn(true, r); else if (r() < dt / 25) this._spawn(false, r); if (this.cells.length > this._want()[0]) for (const c of this.cells) if (c.age < c.life - 700 && this._want()[0] === 0) c.age = c.life - 700; }
    }
    // local rain and visibility: other modules write the values of the airport weather, the cells add to them
    if (this.rain !== this._rO) this._rB = this.rain; if (this.vis !== this._vO) this._vB = this.vis; const L = this.atPos(x, y, z, this.loc), w2 = this.at(3000, this._o); this._w.x = w2.wx; this._w.z = w2.wz;
    let cr = 0, lift = 0; for (const c of this.cells) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) > c.r * 2 || Math.abs(dz) > c.r * 2 || y > c.top + 300) continue; const d = Math.hypot(dx, dz) / this._rad(c, dx, dz), q = c.k * (1 - sstep(.45, 1.1, d)); if (q > cr) cr = q; if (y > c.base * .6) lift += c.k * (5.5 * Math.exp(-d * d * 6) - 2.4 * Math.exp(-(d - .85) * (d - .85) * 14)) * (1 - sstep(c.top - 1500, c.top, y)); } this._lift = lift; const cold = this.oat(y) < -1;
    this.rain = this._rO = Math.max(this._rB, cold ? cr * .35 : cr); this.vis = this._vO = cr > .05 ? Math.min(this._vB, lerp(this._vB, 3500, sstep(.05, .6, cr))) : this._vB; if (this.rain > .1) { this.wet = 1; this._dry = 400; } else if (this.wet && this._rB <= .1) { this._dry = (this._dry || 0) - dt; if (this._dry <= 0) this.wet = 0; }
    // turbulence: air mass, layers, wind over hills, cells
    let k = this.turb; for (const c of this.cl) if (y > c.base && y < c.top) k += c.k === 'cb' ? .8 : c.k === 'cu' ? .25 * c.cov : .05; if (y > 8000) k = Math.min(k, this.area ? .9 : .5) * .6;
    const ag = y - this._gy; if (here && GEO.dem && this.wind > 14 && ag > 250 && ag < 2200) { const m = 2200, s = Math.hypot(GEO.sample(GEO.dem, x + m, z) - GEO.sample(GEO.dem, x - m, z), GEO.sample(GEO.dem, x, z + m) - GEO.sample(GEO.dem, x, z - m)) / (2 * m); k += Math.min(.28, s * 1.1) * sstep(14, 30, this.wind) * sstep(250, 500, ag) * (1 - sstep(1400, 2200, ag)); }
    this.k = Math.min(1.7, k + Math.max(0, L.turb - this.turb)); this.ice = L.ice;
    // a strong cell drops a microburst now and then
    if (!this.burst && this.th >= .5 && dt > 0) for (const c of this.cells) if (c.k > .8 && Math.hypot(c.x - x, c.z - z) < 14000 && this._r && this._r() < dt / 240) { this.mikro({ x: c.x, z: c.z, r: 1400, k: .7 }); break; }
    if (!this.layers.length || (this._lt = (this._lt || 0) + dt) > 20 || dt === 0) { this._lt = 0; const o = this._o; this.layers = [0, 2000, 5000, 10000, 18000, 24000, 30000, 34000, 39000].map(ft => { this.at(ft * FT, o); return { ft, dir: Math.round(wrap360(Math.atan2(-o.wx, o.wz) * R2D)), kt: Math.round(Math.hypot(o.wx, o.wz) / KT), T: Math.round(o.T - 273.15) }; }); }
  },
  /** cloud amount (0..1) around a height: 1 = fully inside cloud. With x,z also inside storm cells there; without, those at the aircraft count */
  inCloud(y, x, z) { let m = 0; for (const c of this.cl) m = Math.max(m, c.cov * sstep(c.base - 40, c.base + 60, y) * (1 - sstep(c.top - 60, c.top + 60, y))); if (x !== undefined) { for (const c of this.cells) if (y > c.base && y < c.top) { const dx = x - c.x, dz = z - c.z; m = Math.max(m, 1 - sstep(.75, 1.02, Math.hypot(dx, dz) / this._rad(c, dx, dz))); } } else if (this.cells.length && this.loc.cloud > m && this.loc.cloud > .5) m = this.loc.cloud; return m; }
};
// the aircraft was put somewhere (start of a flight, skipping): sun, storm cells and local weather are there before the first picture
BUS.on('placed', () => { WX.tick(0, S.x, S.y, S.z); });

// ---------------------------------------------------------------- aircraft state (one player aircraft: S)
/** Units: metres, seconds, radians for rates; the display fields (ias, alt, vs, hdg …) are in cockpit units. */
function newState(type) {
  const ac = AC[type];
  return {
    type, ac, t: 0, x: 0, y: ac.yG, z: 0, vx: 0, vy: 0, vz: 0,
    q: { x: 0, y: 0, z: 0, w: 1 },               // body → world; body axes: +x right wing, +y up, −z nose
    wp: 0, wq: 0, wr: 0,                          // roll right +, pitch up +, yaw right + (rad/s)
    pit: 0, rol: 0, hdg: 0, mag: 0,               // degrees; hdg = grid, mag = shown in the cockpit; rol + = right wing down
    ias: 0, tas: 0, gs: 0, mach: 0, vs: 0, alt: 0, ra: 0, aoa: 0, beta: 0, nz: 1, nx: 0, ny: 0, trk: 0, gam: 0,
    ctl: { ail: 0, ele: 0, rud: 0, thr: Array(ac.nEng).fill(0), rev: 0, brk: 0, park: 1, flap: 0, gear: 1, spd: 0, arm: 0, trim: 0, abrk: 0, steer: 0 },
    flapPos: 0, slatPos: 0, gearPos: 1, spoil: 0, surf: { ailL: 0, ailR: 0, ele: 0, rud: 0, stab: 0 }, stall: 0,
    eng: Array.from({ length: ac.nEng }, () => ({ n1: 0, n2: 0, egt: 20, ff: 0, on: 0, fail: 0, fire: 0, rev: 0 })),
    apu: 0, elec: 1, hyd: 1, fuel: 6000, zfw: ac.oew + 12000, mass: ac.oew + 18000,
    gnd: true, wow: [1, 1, 1], comp: [0, 0, 0], surfK: 'apron',
    lt: { beacon: 0, nav: 1, strobe: 0, land: 0, taxi: 0, logo: 1, cabin: 1 }, belts: 1, door: 1, push: 0,
    ap: { on: 0, athr: 0, fd: 1, lat: 'HDG', ver: 'VS', armLoc: 0, armGs: 0, selHdg: 0, selAlt: 5000, selSpd: 200, selVs: 0, wp: 0, note: '' },
    warn: {}, crash: null, td: null, mu: 1, sys: null
  };
}
let S = newState('b738');
