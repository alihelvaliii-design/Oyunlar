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
const nfmt = (v, d = 0) => Number(v).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });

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
    flaps: [0, 17, 19, 25, 30, 35], flapN: ['0', '1', '1+F', '2', '3', 'FULL'], vfe: [340, 255, 220, 212, 195, 186], toFlap: 2, ldFlap: 5, vref: 140, vr: 149, zM: 1.7, zN: -27.0, trk: 10.6, yG: 5.2, fbw: true, stick: 'side', fiyat: 158e6, saat: 13100 }
};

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
    sample(r, x, z) { let u = clamp((x - r.x0) / r.mpp, 0, r.w - 1.001), v = clamp((z - r.z0) / r.mpp, 0, r.h - 1.001); const i = u | 0, j = v | 0, k = j * r.w + i; u -= i; v -= j; const d = r.d; return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + r.w] * (1 - u) + d[k + r.w + 1] * u) * v; },
    /** Ground height in metres MSL. Blends country DEM → airport DEM patch → the airport's own flat plane. Never below 0 on the open sea. */
    h(x, z) {
      let y = g.dem ? g.sample(g.dem, x, z) : 0;
      const a = g.near(x, z, 60000);
      if (a) {
        const r = g.aptDem[a.icao];
        if (r) { const e = Math.min(x - r.x0, z - r.z0, r.x0 + r.mpp * (r.w - 1) - x, r.z0 + r.mpp * (r.h - 1) - z); if (e > 0) y = lerp(y, g.sample(r, x, z), sstep(0, 4000, e)); }
        const d = g.footDist(a, x, z); if (d < 500) y = lerp(g.plane(a, x, z), y, sstep(0, g.footW(y), d));
      }
      return Math.max(0, y);
    },
    /** width (m) of the slope between the airport plane and the terrain: 500 m on land, a short embankment where the airport stands on the shore (world.js uses the same) */
    footW(y) { return lerp(110, 500, sstep(0, 12, y)); },
    plane(a, x, z) { return a.plane[0] + a.plane[1] * (x - a.x) + a.plane[2] * (z - a.z); },
    /** nearest airport within r metres, or null */
    near(x, z, r = 1e9) { let b = null, bd = r; for (const k in APTS) { const a = APTS[k], d = Math.hypot(x - a.x, z - a.z); if (d < bd) { bd = d; b = a; } } return b; },
    /** 0 inside the airport footprint polygon (a.foot, offsets from a.x,a.z), otherwise the distance to it */
    footDist(a, x, z) { const p = a.foot, X = x - a.x, Z = z - a.z; let inside = false, m = 1e18; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > Z) !== (zj > Z) && X < (xj - xi) * (Z - zi) / (zj - zi) + xi) inside = !inside; const dx = xj - xi, dz = zj - zi, t = clamp(((X - xi) * dx + (Z - zi) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(X - xi - dx * t, Z - zi - dz * t)); } return inside ? 0 : m; },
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
      let r = null; for (const k in g.aptWat) { const q = g.aptWat[k]; if (x > q.x0 && z > q.z0 && x < q.x0 + q.mpp * (q.w - 1) && z < q.z0 + q.mpp * (q.h - 1)) { r = q; break; } } r = r || g.wat;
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
  img(name) { return this.cache[name] = this.cache[name] || new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete ASSETS.cache[name]; no(new Error('asset ' + name)); }; i.src = (typeof ASSET_URI !== 'undefined' && ASSET_URI[name]) || 'a/' + name; }); },
  raster(img, m) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const p = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = (p[i * 4] * 256 + p[i * 4 + 1]) * m.q + m.o; return { x0: m.x0, z0: m.z0, mpp: m.mpp, w: c.width, h: c.height, d }; },
  /** red channel (water share) of a class raster */
  water(img, m) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const p = x.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height, d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = p[i * 4]; return { x0: m.x0, z0: m.z0, mpp: m.mpp, w: c.width, h: c.height, d }; },
  /** country-wide height and water rasters; call once at boot */
  async boot() { GEO.META = META; GEO.dem = this.raster(await this.img(META.dem.file), META.dem); try { GEO.wat = this.water(await this.img(META.cls.file), META.cls); } catch (e) { } GEO.ready = true; },
  /** height patch of one airport; WORLD loads the matching colour textures itself */
  async apt(icao) { if (GEO.aptDem[icao]) return; const m = META.apt[icao]; GEO.aptDem[icao] = this.raster(await this.img(m.dem.file), m.dem); try { GEO.aptWat[icao] = this.water(await this.img(m.cls.file), m.cls); } catch (e) { } BUS.emit('aptdem', icao); }
};

// ---------------------------------------------------------------- weather and time
const WX_PRESETS = {
  acik: { ad: 'Açık', wind: 6, gust: 0, turb: .05, vis: 45000, cl: [{ base: 1800, top: 2300, cov: .15, k: 'cu' }], rain: 0, snow: 0, th: 0, T: 22, qnh: 1018 },
  parcali: { ad: 'Parçalı bulutlu', wind: 11, gust: 4, turb: .18, vis: 25000, cl: [{ base: 1300, top: 2300, cov: .45, k: 'cu' }, { base: 7000, top: 7400, cov: .3, k: 'ci' }], rain: 0, snow: 0, th: 0, T: 18, qnh: 1014 },
  kapali: { ad: 'Kapalı', wind: 13, gust: 4, turb: .22, vis: 9000, cl: [{ base: 700, top: 2100, cov: .92, k: 'st' }], rain: 0, snow: 0, th: 0, T: 12, qnh: 1009 },
  yagmur: { ad: 'Yağmurlu', wind: 17, gust: 8, turb: .35, vis: 5000, cl: [{ base: 450, top: 3000, cov: .97, k: 'st' }], rain: .65, snow: 0, th: 0, T: 10, qnh: 1003 },
  firtina: { ad: 'Fırtına', wind: 25, gust: 14, turb: .75, vis: 4000, cl: [{ base: 500, top: 6500, cov: .95, k: 'cb' }], rain: 1, snow: 0, th: 1, T: 14, qnh: 996 },
  sis: { ad: 'Sisli', wind: 3, gust: 0, turb: .02, vis: 700, cl: [{ base: 60, top: 350, cov: 1, k: 'st' }], rain: 0, snow: 0, th: 0, T: 6, qnh: 1022 },
  kar: { ad: 'Karlı', wind: 12, gust: 5, turb: .25, vis: 2500, cl: [{ base: 400, top: 2600, cov: .98, k: 'st' }], rain: 0, snow: .8, th: 0, T: -2, qnh: 1007 },
  yanruzgar: { ad: 'Sert yan rüzgâr', wind: 26, gust: 9, turb: .4, vis: 20000, cl: [{ base: 1400, top: 2200, cov: .4, k: 'cu' }], rain: 0, snow: 0, th: 0, T: 16, qnh: 1010 }
};
const WX = {
  id: 'acik', wind: 6, wdir: 320, gust: 0, turb: .05, vis: 45000, cl: [], rain: 0, snow: 0, th: 0, T: 22, qnh: 1018, wet: 0, area: 0,
  /** local clock in hours (0..24), advances with simulated time; day of year drives the sun */
  tod: 10, doy: 172, seaT: 0, gx: 0, gy: 0, gz: 0, _n: 0,
  sun: { x: 0, y: 1, z: 0, el: 60, az: 180 }, night: 0,
  /** id: preset; o: overrides {wdir (magnetic-free grid degrees the wind blows FROM), tod, doy, wind…} */
  set(id, o = {}) { const p = WX_PRESETS[id] || WX_PRESETS.acik; Object.assign(this, JSON.parse(JSON.stringify(p)), { id, area: 0 }, o); this.wet = this.rain > .1 ? 1 : 0; this.tick(0, 0, 0, 0); BUS.emit('wx', this); },
  /** Air at altitude y (m MSL): T (K), p (Pa), rho, a (speed of sound), wx,wz mean wind velocity in world axes (m/s, direction it blows TO) */
  at(y, o = {}) { const T0 = 288.15 + (this.T - 15) * .6, h = Math.max(-200, y), T = Math.max(216.65, T0 - .0065 * h), p = h < 11000 ? this.qnh * 100 * Math.pow(1 - .0065 * h / 288.15, 5.2559) : this.qnh * 100 * .22336 * Math.exp(-(h - 11000) / 6341.6); o.T = T; o.p = p; o.rho = p / (287.05 * T); o.a = Math.sqrt(1.4 * 287.05 * T); const k = 1 + Math.min(2.6, h / 3500), v = this.wind * KT * k, d = (this.wdir + Math.min(35, h / 250)) * D2R; o.wx = -Math.sin(d) * v; o.wz = Math.cos(d) * v; return o; },
  /** advance time by dt simulated seconds; x,y,z = aircraft position, for the gust field and the sun */
  tick(dt, x, y, z) {
    this.tod = (this.tod + dt / 3600) % 24; this._n += dt;
    // band-limited gusts: sums of sines with irrational periods, scaled by turbulence, stronger low down, in cloud and in storms
    const t = this._n, s = (a, b, c) => Math.sin(t * a) + .7 * Math.sin(t * b + 1.7) + .5 * Math.sin(t * c + 4.1);
    let k = this.turb; for (const c of this.cl) if (y > c.base && y < c.top) k += c.k === 'cb' ? .8 : c.k === 'cu' ? .25 * c.cov : .05; if (y > 8000) k = Math.min(k, this.area ? .9 : .5) * .6;
    const g = this.gust * KT; this.gx = (s(.61, 1.37, 2.9) * k * 2.2 + g * .35 * s(.17, .43, .9)); this.gz = (s(.53, 1.19, 3.3) * k * 2.2 + g * .3 * s(.13, .39, 1.1)); this.gy = s(.83, 1.9, 4.3) * k * 1.6; this.k = k;
    const [lat, lon] = GEO.ll(x, z), dec = 23.44 * D2R * Math.sin(2 * Math.PI * (this.doy + 284) / 365), H = (this.tod - 3 + lon / 15 - 12) * 15 * D2R, la = lat * D2R;
    const sy = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H), sx = -Math.cos(dec) * Math.sin(H), sn = Math.cos(la) * Math.sin(dec) - Math.sin(la) * Math.cos(dec) * Math.cos(H);
    const u = this.sun; u.x = sx; u.y = sy; u.z = -sn; u.el = Math.asin(clamp(sy, -1, 1)) * R2D; u.az = wrap360(Math.atan2(sx, sn) * R2D); this.night = 1 - sstep(-9, 3, u.el);
  },
  /** cloud amount (0..1) around a point: 1 = fully inside cloud */
  inCloud(y) { let m = 0; for (const c of this.cl) m = Math.max(m, c.cov * sstep(c.base - 40, c.base + 60, y) * (1 - sstep(c.top - 60, c.top + 60, y))); return m; }
};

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
    ctl: { ail: 0, ele: 0, rud: 0, thr: [0, 0], rev: 0, brk: 0, park: 1, flap: 0, gear: 1, spd: 0, arm: 0, trim: 0, abrk: 0, steer: 0 },
    flapPos: 0, slatPos: 0, gearPos: 1, spoil: 0, surf: { ailL: 0, ailR: 0, ele: 0, rud: 0, stab: 0 }, stall: 0,
    eng: Array.from({ length: ac.nEng }, () => ({ n1: 0, n2: 0, egt: 20, ff: 0, on: 0, fail: 0, fire: 0, rev: 0 })),
    apu: 0, elec: 1, hyd: 1, fuel: 6000, zfw: ac.oew + 12000, mass: ac.oew + 18000,
    gnd: true, wow: [1, 1, 1], comp: [0, 0, 0], surfK: 'apron',
    lt: { beacon: 0, nav: 1, strobe: 0, land: 0, taxi: 0, logo: 1, cabin: 1 }, belts: 1, door: 1, push: 0,
    ap: { on: 0, athr: 0, fd: 1, lat: 'HDG', ver: 'VS', armLoc: 0, armGs: 0, selHdg: 0, selAlt: 5000, selSpd: 200, selVs: 0, wp: 0, note: '' },
    warn: {}, crash: null, td: null, mu: 1
  };
}
let S = newState('b738');
