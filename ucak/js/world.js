// İlay Airlines — WORLD: terrain, water, sky, sun, moon, stars, clouds, precipitation, haze, lights of the cities, lightning.
//
// How it fits together
//  * Terrain: camera-relative quadtree of 41×41 chunks (CDLOD style: every vertex morphs to the height of the coarser level
//    before the level changes, skirts hide the rest). All shading detail is per pixel and comes from rasters and mip-mapped
//    tileable textures made at start-up, so nothing in the picture depends on the level of detail.
//  * Sky: single scattering + isotropic multiple scattering (Rayleigh, aerosol, ozone) integrated on the CPU into a small
//    half-float look-up texture, a few rows per frame. Dome, haze, water reflections, cloud and hemisphere light all read it.
//  * Haze: exponential aerosol + Rayleigh + a low layer that follows WX.vis, integrated analytically along each ray.
//  * Standard materials of the other modules get a matching THREE.FogExp2 whose shader chunk is replaced by plain exp(-density·d).
'use strict';
const WORLD = (() => {
  const PI = Math.PI, P = 131072;                 // wrap period of all tiled detail (m): every tile size divides it
  const I0 = 2.05;                                 // sun light intensity above the atmosphere (three.js units: white = 1 at π·…)
  const N = 40, NV = N + 1, LMIN = 1024, ROOT = 524288;
  let KS = 1.2, KQ = 1.2, V = null, GL2 = true, R = null, inited = false, frame = 0, qual = 1;
  const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), c3 = (r = 0, g = 0, b = 0) => new THREE.Color(r, g, b);
  const mod = (a, b) => ((a % b) + b) % b, idle = () => new Promise(r => setTimeout(r, 0));
  const T = {};                                    // textures
  const trash = [];                                // everything with dispose()
  const keep = o => { trash.push(o); return o; };

  // three's own fog becomes exp(-density·distance), the same law as the terrain haze (scene.fog.density = extinction per metre)
  THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('exp( - fogDensity * fogDensity * fogDepth * fogDepth )', 'exp( - fogDensity * fogDepth )');
  // r128 mixes the fog colour in after tone mapping, which turns distant aircraft black in haze: mix it in before, in linear light like the terrain
  for (const k in THREE.ShaderLib) { const l = THREE.ShaderLib[k]; if (l.fragmentShader) l.fragmentShader = l.fragmentShader.replace(/#include <tonemapping_fragment>\s*#include <encodings_fragment>\s*#include <fog_fragment>/, '#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <encodings_fragment>'); }

  // ================================================================ tileable noise and detail textures
  /** periodic gradient noise, returns f(x,y) with period per */
  function grad(per, seed) {
    const r = rng(seed), n = per * per, gx = new Float32Array(n), gy = new Float32Array(n); for (let i = 0; i < n; i++) { const a = r() * 2 * PI; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x0 = mod(xi, per), x1 = (x0 + 1) % per, y0 = mod(yi, per) * per, y1 = (mod(yi, per) + 1) % per * per, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
      const a = gx[y0 + x0] * fx + gy[y0 + x0] * fy, b = gx[y0 + x1] * (fx - 1) + gy[y0 + x1] * fy, c = gx[y1 + x0] * fx + gy[y1 + x0] * (fy - 1), d = gx[y1 + x1] * (fx - 1) + gy[y1 + x1] * (fy - 1); return (a + (b - a) * u + (c - a + (a - b - c + d) * u) * v) * 1.5; };
  }
  /** fractal sum on an n×n tile; ridge>0 gives sharp crests; result 0..1 */
  function fbm(n, per, oct, seed, ridge = 0, gain = .5) {
    const d = new Float32Array(n * n); let amp = 1, p = per;
    for (let o = 0; o < oct && p <= n / 2; o++) { const f = grad(p, seed + o * 77), k = p / n; for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const v = f(e * k + .37, j * k + .71); d[i] += amp * (ridge ? 1 - 2 * Math.abs(v) * 1.15 : v); } amp *= gain; p *= 2; }
    let a = 1e9, b = -1e9; for (const v of d) { if (v < a) a = v; if (v > b) b = v; } for (let i = 0; i < d.length; i++) d[i] = (d[i] - a) / (b - a); return d;
  }
  function dataTex(d, w, h, o = {}) {
    const t = keep(new THREE.DataTexture(d, w, h, THREE.RGBAFormat, o.type || THREE.UnsignedByteType)), pot = GL2 || ((w & (w - 1)) === 0 && (h & (h - 1)) === 0);
    t.wrapS = t.wrapT = o.clamp || !pot ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = !o.nomip && pot; t.minFilter = t.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = o.nomip ? 1 : Math.min(qual > 1 ? 8 : 4, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
  }
  const B8 = v => v < 0 ? 0 : v > 1 ? 255 : (v * 255 + .5) | 0;
  let noi, NOIn = 512, cov, COVn = 512;           // CPU copies: noi = relief detail, cov = cloud field
  const bil = (d, n, u, v) => { u = mod(u, 1) * n; v = mod(v, 1) * n; const i = u | 0, j = v | 0, i1 = (i + 1) % n, j1 = (j + 1) % n; u -= i; v -= j; return (d[j * n + i] * (1 - u) + d[j * n + i1] * u) * (1 - v) + (d[j1 * n + i] * (1 - u) + d[j1 * n + i1] * u) * v; };

  /** distance to the closest edge of a periodic jittered Voronoi grid of c×c cells: writes id, f1, edge distance (in cells) */
  function voronoi(c, seed, jit = .8) {
    const r = rng(seed), px = [], py = []; for (let i = 0; i < c * c; i++) { px.push(.5 + (r() - .5) * jit); py.push(.5 + (r() - .5) * jit); }
    const o = { id: 0, id2: 0, e: 0, dx: 0, dy: 0 };
    const fn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let b = 1e9, bx = 0, by = 0, id = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = mod(yi + j, c) * c + mod(xi + i, c), dx = xi + i + px[k] - x, dy = yi + j + py[k] - y, d = dx * dx + dy * dy; if (d < b) { b = d; bx = dx; by = dy; id = k; } }
      let e = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = mod(yi + j, c) * c + mod(xi + i, c); if (k === id) continue; const dx = xi + i + px[k] - x, dy = yi + j + py[k] - y, mx = dx - bx, my = dy - by, l = Math.hypot(mx, my); if (l > 1e-6) { const q = ((dx + bx) * mx + (dy + by) * my) * .5 / l; if (q < e) { e = q; o.id2 = k; } } }
      o.id = id; o.e = e; o.dx = -bx; o.dy = -by; return o; }; fn.px = px; fn.py = py; return fn;
  }
  /** cauliflower noise: three octaves of round cells, 1 on the bumps, 0 in the creases */
  function billow(n) { const d = new Float32Array(n * n); [[7, .55], [15, .29], [33, .16]].forEach(([c, a], o) => { const r = rng(300 + o), px = [], py = []; for (let i = 0; i < c * c; i++) { px.push(r()); py.push(r()); } for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * c, y = j / n * c, xi = x | 0, yi = y | 0; let b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = mod(yi + q, c) * c + mod(xi + p, c), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, h = dx * dx + dy * dy; if (h < b) b = h; } d[i] += a * Math.max(0, 1 - b * 1.25); } }); return d; }
  const hash = (a, b) => { let t = Math.imul(a + 1013, 374761393) ^ Math.imul(b + 7919, 668265263); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

  async function makeTextures() {
    // relief / generic noise: RG gradient of B, B ridged fractal, A smooth fractal
    { const n = NOIn; noi = fbm(n, 5, 6, 11, 1, .52); const a = fbm(n, 8, 6, 91, 0, .6), d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = noi[j * n + (e + 1) % n] - noi[j * n + (e + n - 1) % n], gz = noi[(j + 1) % n * n + e] - noi[(j + n - 1) % n * n + e]; d[i * 4] = B8(.5 + gx * 4); d[i * 4 + 1] = B8(.5 + gz * 4); d[i * 4 + 2] = B8(noi[i]); d[i * 4 + 3] = B8((a[i] - .5) * 1.35 + .5); } T.noi = dataTex(d, n, n); await idle(); }
    // cloud field: R amount, GB its gradient, A streaks for high cloud
    { const n = COVn; cov = fbm(n, 9, 6, 501, 0, .56); const s = fbm(n, 6, 6, 733, 0, .62), d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = cov[j * n + (e + 1) % n] - cov[j * n + (e + n - 1) % n], gz = cov[(j + 1) % n * n + e] - cov[(j + n - 1) % n * n + e]; const st = s[((j * 3) % n) * n + (e + ((j / 5) | 0)) % n]; d[i * 4] = B8(cov[i]); d[i * 4 + 1] = B8(.5 + gx * 4); d[i * 4 + 2] = B8(.5 + gz * 4); d[i * 4 + 3] = B8(st); } T.cov = dataTex(d, n, n); T.cov.anisotropy = 1;
      const r = rng(5), q = []; for (let i = 0; i < 6000; i++) q.push(covAt(r() * P, r() * P)); covQ = Float32Array.from(q).sort(); await idle(); }
    // fields: tile 4096 m. R tone, G hue, B hedge or track, A furrow direction
    { const n = qual ? 1024 : 512, C = 15, vo = voronoi(C, 21, .85), d = new Uint8Array(n * n * 4), m = 4096 / n, cell = 4096 / C; for (let j = 0, i = 0; j < n; j++) { for (let e = 0; e < n; e++, i++) {
        const o = vo((e + .5) / n * C, (j + .5) / n * C), h1 = hash(o.id, 1), h2 = hash(o.id, 2), h3 = hash(o.id, 3), th = h1 * PI, c = Math.cos(th), s = Math.sin(th), x = (o.dx * c + o.dy * s) * cell, y = (-o.dx * s + o.dy * c) * cell, w = 26 + h2 * 55, l = 90 + h3 * 210, a = Math.floor(x / w + 50), b = Math.floor(y / l + 50 + hash(a, o.id) * .6), fx = Math.abs(((x / w + 50) % 1) - .5) * w, fy = Math.abs(((y / l + 50 + hash(a, o.id) * .6) % 1) - .5) * l, ed = Math.min(w / 2 - fx, l / 2 - fy), road = 1 - sstep(1, 1 + m * 1.2, o.e * cell), hedge = (1 - sstep(.8, .8 + m, ed)) * (hash(a * 7, o.id + b) > .45 ? .55 : .18);
        d[i * 4] = B8(.5 + (hash(o.id * 31 + a, b) - .5) * .95); d[i * 4 + 1] = B8(hash(o.id * 17 + a, b + 40)); d[i * 4 + 2] = B8(road > .3 ? .5 + road * .5 : hedge * .5); d[i * 4 + 3] = B8(h1); } if ((j & 127) === 127) await idle(); } T.fld = dataTex(d, n, n); }
    // forest canopy: tile 256 m. R crown height (dark gaps), G hue, BA crown slope
    { const n = 512, C = 36, r = rng(3), H = new Float32Array(n * n), U = new Float32Array(n * n), px = [], py = [], pr = [], ph = []; for (let i = 0; i < C * C; i++) { px.push(r()); py.push(r()); pr.push(.5 + r() * .55); ph.push(r()); } CR = { px, py, pr, ph };
      for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * C, y = j / n * C, xi = x | 0, yi = y | 0; let b = 0, u = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = mod(yi + q, C) * C + mod(xi + p, C), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, h = (1 - (dx * dx + dy * dy) / (pr[k] * pr[k])) * (.6 + .4 * ph[k]); if (h > b) { b = h; u = ph[k]; } } H[i] = Math.sqrt(b); U[i] = u; }
      const d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = H[j * n + (e + 1) % n] - H[j * n + (e + n - 1) % n], gz = H[(j + 1) % n * n + e] - H[(j + n - 1) % n * n + e]; d[i * 4] = B8(H[i]); d[i * 4 + 1] = B8(U[i]); d[i * 4 + 2] = B8(.5 + gx * 1.6); d[i * 4 + 3] = B8(.5 + gz * 1.6); } T.fo = dataTex(d, n, n); await idle(); }
    // towns: tile 1024 m by day (RGB roof/street colour, A height) and by night (R street lamps, G windows, B avenues on an 8192 m tile, A loose light points)
    { const n = qual ? 1024 : 512, m = 1024 / n, C = 11, cell = 1024 / C, vo = voronoi(C, 77, .75), d = new Uint8Array(n * n * 4), g = new Uint8Array(n * n * 4), CA = 10, va = voronoi(CA, 191, .9), vb = voronoi(27, 193, .85);
      const n2 = n >> 1, AV = new Float32Array(n2 * n2), mw = 8192 / n2; for (let j = 0, i = 0; j < n2; j++) { for (let e = 0; e < n2; e++, i++) { const u = (e + .5) / n2, v = (j + .5) / n2, wx = (bil(cov, COVn, u, v) - .5) * .11 + (bil(noi, NOIn, u * 2, v * 2) - .5) * .012, wy = (bil(cov, COVn, u + .5, v + .3) - .5) * .11 + (bil(noi, NOIn, u * 2 + .4, v * 2) - .5) * .012;
        const a = va((u + wx) * CA, (v + wy) * CA), wa = hash(Math.min(a.id, a.id2), Math.max(a.id, a.id2)), la = (1 - sstep(2, 2 + 1.25 * mw, a.e * 8192 / CA)) * (wa < .3 ? .15 : .55 + .6 * wa), b = vb((u + wx * .8) * 27, (v + wy * .8) * 27), wb = hash(Math.min(b.id, b.id2) + 5, Math.max(b.id, b.id2)), lb = (1 - sstep(1, 1 + 1.1 * mw, b.e * 8192 / 27)) * (wb < .45 ? 0 : wb * .5); AV[i] = Math.max(la, lb); } if ((j & 63) === 63) await idle(); }
      const roofs = [[182, 98, 70], [168, 88, 64], [196, 118, 86], [204, 196, 184], [176, 172, 166], [150, 146, 142], [214, 208, 198], [122, 118, 116]];
      HS = Array.from({ length: 16 }, () => []); for (let id = 0; id < C * C; id++) { const th = (hash(id >> 1, 5) * .5 + ((id % C) >> 2) * .3) * PI, c = Math.cos(th), s = Math.sin(th), w = 15 + hash(id, 8) * 9, l = 13 + hash(id, 9) * 6, sx = id % C + vo.px[id], sy = ((id / C) | 0) + vo.py[id];
        for (let a = Math.floor(412 / w); a < 612 / w; a++) for (let b = Math.floor(412 / l); b < 612 / l; b++) { const x = (a + .5) * w - 512, y = (b + .5) * l - 512, dx = x * c - y * s, dy = x * s + y * c, o = vo(sx + dx / cell, sy + dy / cell); if (o.id !== id || o.e * cell < 11 || hash(a * 91 + id, b) <= .16) continue; const X = mod(sx * cell + dx, 1024), Z = mod(sy * cell + dy, 1024), q = Math.min(7, (hash(b + 7, a * 3 + id) ** 1.25 * 8) | 0); HS[(Z >> 8) * 4 + (X >> 8)].push([X % 256, Z % 256, w - 3.2, l - 2.6, th, hash(a + 3, b * 5 + id), q, hash(a, b + id)]); } }
      HS.roofs = roofs.map(k => k.map(v => { v /= 255; return v * (v * (v * .305306011 + .682171111) + .012522878); }));
      for (let j = 0, i = 0; j < n; j++) { for (let e = 0; e < n; e++, i++) {
        const o = vo((e + .5) / n * C, (j + .5) / n * C), E = o.e * cell, th = (hash(o.id >> 1, 5) * .5 + ((o.id % C) >> 2) * .3) * PI, c = Math.cos(th), s = Math.sin(th), x = (o.dx * c + o.dy * s) * cell + 512, y = (-o.dx * s + o.dy * c) * cell + 512, w = 15 + hash(o.id, 8) * 9, l = 13 + hash(o.id, 9) * 6, a = Math.floor(x / w), b = Math.floor(y / l), fx = (x / w - a - .5) * w, fy = (y / l - b - .5) * l, hh = hash(a * 91 + o.id, b), ins = Math.min(w / 2 - Math.abs(fx) - 1.6, l / 2 - Math.abs(fy) - 1.3), street = E < 4.5;
        let col, H = 0, win = 0; if (street) { col = Math.abs(E) < .5 ? [150, 148, 140] : [116, 114, 112]; } else if (E > 6.5 && ins > 0 && hh > .16) { const k = roofs[Math.min(7, (hash(b + 7, a * 3 + o.id) ** 1.25 * 8) | 0)], hip = hash(o.id, 1) < .75 ? (Math.abs(fx) / w > Math.abs(fy) / l ? Math.sign(fx) * .10 : Math.sign(fy) * -.07) : 0, v = .9 + hash(a, b + o.id) * .2 + hip; col = [k[0] * v, k[1] * v, k[2] * v]; H = .45 + hash(a + 3, b * 5 + o.id) * .55; win = ins < 1.8 && hash((x * .5) | 0, (y * .5) | 0) > .62 ? .5 + .5 * hash(a, b) : 0; } else { const gr = hash((x / 3) | 0, (y / 3) | 0); col = hh < .3 || gr > .55 ? [86 + gr * 20, 100 + gr * 16, 66] : [150, 142, 126]; }
        const lamp = E < 3.2 ? 1 : 0, along = Math.abs(o.dx) > Math.abs(o.dy) ? y : x, per = ((along / 30) % 1 + 1) % 1, L = lamp * Math.max(0, 1 - Math.abs(per - .5) * 30 / 5.5) * Math.max(0, 1 - Math.abs(E - 1.6) / 3);
        d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = B8(H);
                g[i * 4] = B8(L); g[i * 4 + 1] = B8(win * .8); g[i * 4 + 2] = B8(bil(AV, n2, (e + .5) / n - .5 / n2, (j + .5) / n - .5 / n2)); } if ((j & 63) === 63) await idle(); }
      const r = rng(9), dn = (n * n / 75) | 0; for (let k = 0; k < dn; k++) { const x = (r() * n) | 0, y = (r() * n) | 0, b = .12 + .88 * r() ** 5; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const f = (mod(y + q, n) * n + mod(x + p, n)) * 4 + 3; g[f] = Math.min(255, g[f] + 255 * b * (p && q ? .10 : p || q ? .34 : 1)); } }
      T.urb = dataTex(d, n, n); T.nit = dataTex(g, n, n); }
    // water: slopes of a random sea, integer wave numbers so that the tile repeats
    { const n = 256, W = [], r = rng(41); for (let k = 0; k < 46; k++) { const f = 2 + 34 * Math.pow(r(), 1.6), a = (r() + r() + r() - 1.5) * 1.5 + .6, x = Math.round(Math.cos(a) * f), y = Math.round(Math.sin(a) * f); if (x || y) W.push([x, y, r() * 2 * PI, 1 / Math.pow(Math.hypot(x, y), .95)]); }
      const sx = new Float32Array(n * n), sy = new Float32Array(n * n), h = new Float32Array(n * n); let m = 0; for (const [x, y, p, a] of W) for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const t = (x * e + y * j) / n * 2 * PI + p, c = Math.cos(t) * a; h[i] += Math.sin(t) * a / Math.hypot(x, y) * 6; sx[i] += c * x / Math.hypot(x, y); sy[i] += c * y / Math.hypot(x, y); }
      for (let i = 0; i < n * n; i++) m = Math.max(m, Math.abs(sx[i]), Math.abs(sy[i])); const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = B8(.5 + sx[i] / m * .5); d[i * 4 + 1] = B8(.5 + sy[i] / m * .5); d[i * 4 + 2] = B8(.5 + h[i] * .12); d[i * 4 + 3] = 255; } T.wav = dataTex(d, n, n); await idle(); }
    // cloud puffs: 2×2 atlas. RG bumps, B brightness, A opacity
    { const n = 512, H = n / 2, f = billow(n), f2 = fbm(n, 8, 5, 322, 0, .5), D = new Float32Array(n * n); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = (e % H + .5) / H * 2 - 1, y = (j % H + .5) / H * 2 - 1, r = Math.hypot(x, y); D[i] = clamp(1.0 - r * 1.22 + (f[i] - .5) * .85 + (f2[i] - .5) * .22, 0, 1.4) * sstep(1, .86, r); }
      const d = new Uint8Array(n * n * 4), at = (e, j, q) => D[clamp(j, q >> 1 ? H : 0, (q >> 1 ? n : H) - 1) * n + clamp(e, q & 1 ? H : 0, (q & 1 ? n : H) - 1)]; for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const q = (j >= H ? 2 : 0) + (e >= H ? 1 : 0), x = (e % H + .5) / H * 2 - 1, y = (j % H + .5) / H * 2 - 1; const gx = at(e - 3, j, q) - at(e + 3, j, q), gy = at(e, j - 3, q) - at(e, j + 3, q); d[i * 4] = B8(.5 + .30 * x + gx * 1.5); d[i * 4 + 1] = B8(.5 + .30 * y + gy * 1.5); d[i * 4 + 2] = B8(.25 + f[i] * .85); d[i * 4 + 3] = B8(sstep(.03, .36, D[i])); } T.puff = dataTex(d, n, n, { clamp: 1 }); await idle(); }
  }
  let covQ = null, CR = null, HS = null;           // CR: crowns of the canopy texture, HS: houses of the town texture by 256 m square
  const covAt = (x, z) => .62 * bil(cov, COVn, x / 65536, z / 65536) + .38 * bil(cov, COVn, x / 16384 + .31, z / 16384 + .17);
  /** threshold of the cloud field that leaves the share c of the sky covered */
  const covTh = c => covQ[clamp(((1 - c) * (covQ.length - 1)) | 0, 0, covQ.length - 1)];

  // ================================================================ sky: scattering look-up
  const SKY = (() => {
    const Rg = 6371000, Ht = 70000, bR = [5.8e-6, 13.56e-6, 33.1e-6], bO = [.65e-6, 1.881e-6, .085e-6], HR = 8000, HM = 1500, W = 64, H = 48, TM = 48, TH = 20, MM = 14, MH = 6, g = .74;
    let bM = 8e-5, tr = new Float32Array(TM * TH * 3), ms = new Float32Array(MM * MH * 3), lut = new Float32Array(W * H * 3), half = null, tex = null, row = 0; const cur = { mu: 2, h: 0, elH: 0, g: 1 }, o3 = [0, 0, 0], q3 = [0, 0, 0];
    const f2h = (() => { const f = new Float32Array(1), i = new Int32Array(f.buffer); return v => { if (!(v > 0)) return 0; f[0] = v; const x = i[0], e = ((x >> 23) & 255) - 112; if (e <= 0) return 0; if (e > 30) return 0x7bff; return (e << 10) | ((x >> 13) & 1023); }; })();
    // transmittance towards the top of the atmosphere from height h along the cosine mu; mu is stored non-linearly around the horizon
    const muOf = u => { const t = u * 2 - 1; return Math.sign(t) * t * t * (t < 0 ? .25 : 1); }, uOf = m => .5 + .5 * Math.sign(m) * Math.sqrt(Math.min(1, Math.abs(m) / (m < 0 ? .25 : 1)));
    function buildT() {
      for (let j = 0; j < TH; j++) { const h = Math.pow(j / (TH - 1), 2) * Ht, r = Rg + h; for (let i = 0; i < TM; i++) { const mu = muOf(i / (TM - 1)), k = (j * TM + i) * 3; let a = 0, b = 0, c = 0; const disc = r * r * (mu * mu - 1) + Rg * Rg, hit = mu < 0 && disc > 0 && -r * mu - Math.sqrt(disc) > 0; const L = -r * mu + Math.sqrt(r * r * (mu * mu - 1) + (Rg + Ht) * (Rg + Ht)); let low = 1e9; for (let s = 0, p = 0; s < 28; s++) { const e = L * Math.pow((s + 1) / 28, 2), t = (p + e) / 2, dt = e - p; p = e; let y = Math.sqrt(r * r + t * t + 2 * r * t * mu) - Rg; if (y < low) low = y; y = Math.max(y, 0); a += Math.exp(-y / HR) * dt; b += Math.exp(-y / HM) * dt; c += Math.max(0, 1 - Math.abs(y - 25000) / 15000) * dt; }
        const sh = hit ? Math.exp(low / 700) : 1; for (let q = 0; q < 3; q++) tr[k + q] = Math.exp(-(bR[q] * a + bM * 1.1 * b + bO[q] * c)) * sh; } }
    }
    function trans(h, mu, o) { const u = uOf(mu) * (TM - 1), v = Math.sqrt(clamp(h / Ht, 0, 1)) * (TH - 1), i = Math.min(TM - 2, u | 0), j = Math.min(TH - 2, v | 0), a = u - i, b = v - j, k = (j * TM + i) * 3, w = TM * 3; for (let q = 0; q < 3; q++) o[q] = (tr[k + q] * (1 - a) + tr[k + 3 + q] * a) * (1 - b) + (tr[k + w + q] * (1 - a) + tr[k + w + 3 + q] * a) * b; return o; }
    /** radiance along a ray for a sun of irradiance 1 (π-normalised); iso = only what the multiple scattering table needs */
    function march(h0, dy, dh, cosS, muS, sinS, o, steps, iso) {
      const r0 = Rg + h0, d = r0 * r0 * (dy * dy - 1), hitD = d + Rg * Rg; let L; const hit = dy < 0 && hitD > 0; if (hit) L = -r0 * dy - Math.sqrt(hitD); else L = -r0 * dy + Math.sqrt(d + (Rg + Ht) * (Rg + Ht)); L = Math.min(L, 900000);
      const pR = iso ? 1 / (4 * PI) : 3 / (16 * PI) * (1 + cosS * cosS), pM = iso ? 1 / (4 * PI) : (.93 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * cosS, 1.5) + .07) / (4 * PI); let a = 0, b = 0, c = 0; o[0] = o[1] = o[2] = 0;
      for (let s = 0, p = 0; s < steps; s++) { const e = L * Math.pow((s + 1) / steps, 2.2), t = (p + e) / 2, dt = e - p; p = e; const r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * dy), y = Math.max(0, r - Rg), dR = Math.exp(-y / HR), dM = Math.exp(-y / HM), dO = Math.max(0, 1 - Math.abs(y - 25000) / 15000); const mu = clamp((r0 * muS + t * (dy * muS + dh * sinS)) / r, -1, 1); trans(y, mu, q3); const mI = iso ? null : msAt(y, mu);
        for (let q = 0; q < 3; q++) { const od0 = bR[q] * a + bM * 1.1 * b + bO[q] * c, ext = bR[q] * dR + bM * 1.1 * dM + bO[q] * dO, S = bR[q] * dR * (pR * q3[q] + (iso ? 0 : mI[q])) + bM * dM * (pM * q3[q] + (iso ? 0 : mI[q])); o[q] += Math.exp(-od0) * S * (ext * dt > 1e-4 ? (1 - Math.exp(-ext * dt)) / ext : dt); } a += dR * dt; b += dM * dt; c += dO * dt; }
      if (hit && iso) { trans(0, muS, q3); for (let q = 0; q < 3; q++) o[q] += Math.exp(-(bR[q] * a + bM * 1.1 * b + bO[q] * c)) * q3[q] * Math.max(0, muS) * .2 / PI; } for (let q = 0; q < 3; q++) o[q] *= PI; return o;
    }
    const m3 = [0, 0, 0]; function msAt(h, mu) { const u = (clamp(mu, -.3, 1) + .3) / 1.3 * (MM - 1), v = Math.sqrt(clamp(h / 30000, 0, 1)) * (MH - 1), i = Math.min(MM - 2, u | 0), j = Math.min(MH - 2, v | 0), a = u - i, b = v - j, k = (j * MM + i) * 3, w = MM * 3; for (let q = 0; q < 3; q++) m3[q] = (ms[k + q] * (1 - a) + ms[k + 3 + q] * a) * (1 - b) + (ms[k + w + q] * (1 - a) + ms[k + w + 3 + q] * a) * b; return m3; }
    function buildM() { const D = 24; for (let j = 0; j < MH; j++) for (let i = 0; i < MM; i++) { const h = Math.pow(j / (MH - 1), 2) * 30000 + 20, mu = i / (MM - 1) * 1.3 - .3, si = Math.sqrt(1 - mu * mu), A = [0, 0, 0]; for (let k = 0; k < D; k++) { const y = 1 - 2 * (k + .5) / D, r = Math.sqrt(1 - y * y), ph = k * 2.39996; march(h, y, r * Math.cos(ph), 0, mu, si, o3, 9, true); for (let q = 0; q < 3; q++) A[q] += o3[q] / D; } for (let q = 0; q < 3; q++) ms[(j * MM + i) * 3 + q] = A[q] / PI / (1 - Math.min(.72, [.42, .5, .58][q] * Math.exp(-h / 9000) + .1)); } }
    const elOf = v => cur.elH + (PI / 2 - cur.elH) * v * v;
    function doRow(j) { const e = elOf(j / (H - 1)), dy = Math.sin(e), dh = Math.cos(e), ss = Math.sqrt(Math.max(0, 1 - cur.mu * cur.mu)), dk = .5 * sstep(-.035, -.11, cur.mu); for (let i = 0; i < W; i++) { const ca = Math.cos(i / (W - 1) * PI), cosS = dy * cur.mu + dh * ca * ss, k = j * W + i; march(cur.h, dy, dh * ca, cosS, cur.mu, ss, o3, 18, false); for (let q = 0; q < 3; q++) lut[k * 3 + q] = o3[q]; if (dk > 0) lut[k * 3] *= 1 - dk * (1 - Math.max(0, ca) ** 2 * (1 - .5 * j / H)); put(k); } }
    function put(k) { if (half) { half[k * 4] = f2h(lut[k * 3]); half[k * 4 + 1] = f2h(lut[k * 3 + 1]); half[k * 4 + 2] = f2h(lut[k * 3 + 2]); } else for (let q = 0; q < 3; q++) u8[k * 4 + q] = B8(Math.sqrt(lut[k * 3 + q] * cur.g / 2)); }
    let u8 = null;
    return {
      W, H, cur, get tex() { return tex; }, get half() { return !!half; },
      init() { const ok = GL2 || (R.extensions.get('OES_texture_half_float') && R.extensions.get('OES_texture_half_float_linear')); if (ok) { half = new Uint16Array(W * H * 4).fill(0x3c00); tex = dataTex(half, W, H, { clamp: 1, nomip: 1, type: THREE.HalfFloatType }); } else { u8 = new Uint8Array(W * H * 4).fill(255); tex = dataTex(u8, W, H, { clamp: 1, nomip: 1 }); } },
      haze(b) { if (Math.abs(b / bM - 1) < .02 && cur.ok) return false; bM = b; buildT(); buildM(); cur.ok = 1; return true; },
      set(mu, h, elH) { if (!half) cur.g = gainOf(Math.asin(mu) * R2D); cur.mu = mu; cur.h = Math.max(30, h); cur.elH = elH; },
      all() { for (let j = 0; j < H; j++) doRow(j); row = 0; tex.needsUpdate = true; },
      /** recompute n rows; returns true after the last one, when new input values may be set */
      rows(n) { for (let i = 0; i < n && row < H; i++) doRow(row++); if (row < H) return false; row = 0; tex.needsUpdate = true; return true; }, get busy() { return row > 0; },
      trans, /** sky radiance for elevation e (rad) and azimuth away from the sun a (rad) */
      look(e, a, o) { const v = Math.sqrt(clamp((e - cur.elH) / (PI / 2 - cur.elH), 0, 1)) * (H - 1), u = Math.abs(a) / PI * (W - 1), i = Math.min(W - 2, u | 0), j = Math.min(H - 2, v | 0), s = u - i, t = v - j, k = (j * W + i) * 3; for (let q = 0; q < 3; q++) o[q] = (lut[k + q] * (1 - s) + lut[k + 3 + q] * s) * (1 - t) + (lut[k + W * 3 + q] * (1 - s) + lut[k + W * 3 + 3 + q] * s) * t; return o; }
    };
  })();

  // ================================================================ shared shader code
  const U = {                                       // uniforms shared by all materials of this module (same objects)
    uSky: { value: null }, uSunH: { value: new THREE.Vector2(1, 0) }, uSun: { value: v3(0, 1, 0) }, uSunC: { value: c3() }, uSunR: { value: c3() }, uSkyK: { value: 1 }, uElH: { value: 0 }, uAmb: { value: c3() }, uNig: { value: c3() },
    uHz: { value: new THREE.Vector4() }, uCY: { value: 0 }, uIn: { value: 0 }, uInC: { value: c3(1, 1, 1) }, uOvc: { value: 0 }, uOvcC: { value: c3() }, uLay: { value: new THREE.Vector3(1e6, 1e6, 0) }, uGl: { value: 0 },
    uFl: { value: new THREE.Vector4(0, 0, 0, 0) }, uT: { value: 0 }, uOW: { value: new THREE.Vector2() }, uDi: { value: 0 }, uEnd: { value: 250000 }, uFg: { value: 0 }, uMoon: { value: v3(0, 1, 0) }, uMoonC: { value: c3() }, uSunT: { value: v3(0, 1, 0) }
  };
  const ATMO = `
#ifndef PI
#define PI 3.14159265
#endif
uniform sampler2D uSky; uniform vec2 uSunH; uniform vec3 uSun, uSunC, uAmb, uNig, uInC, uOvcC, uLay; uniform float uSkyK, uElH, uCY, uIn, uOvc, uGl, uT, uDi; uniform vec4 uHz, uFl; uniform float uEnd, uFg; uniform vec2 uOW;
float sat(float x){ return clamp(x, 0., 1.); }
vec3 lin(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 skyL(vec3 d){                                   // clear sky radiance from the look-up
  float el = asin(clamp(d.y, -1., 1.)), h = length(d.xz) + 1e-5, a = acos(clamp(dot(d.xz, uSunH) / h, -1., 1.));
  vec2 t = vec2((a / PI * 63. + .5) / 64., (sqrt(sat((max(el, uElH + .005) - uElH) / (1.5707963 - uElH))) * 47. + .5) / 48.);
  vec3 c = texture2D(uSky, t).rgb;
  #ifndef HALFSKY
  c = c * c * 2.;
  #endif
  return c * uSkyK * vec3(.90, 1., 1.03) + uNig * (.55 + .9 * exp(-max(d.y, 0.) * 5.));
}
vec3 ovcL(vec3 d){ return uOvcC * (.80 + .20 * sat(d.y * 1.6 + .15)); }
vec3 skyF(vec3 d){ return mix(skyL(d), ovcL(d), uOvc); }
float lowF(float y){ float w = uHz.y, e = clamp(y - uHz.w, 0., w); return min(y, uHz.w) + e - e * e / (2. * w); }
vec3 lowC(vec3 d){ vec3 h = vec3(d.x, max(d.y, .02), d.z); float s = max(dot(d, uSun), 0.); return mix(mix(skyL(h) * .55 + uAmb * .55 + uSunC * .10 * (1. + 2. * s * s * s * s), uInC, uFg), ovcL(d), uOvc); }
/** haze between the camera and a point at distance D and height y1 in direction d */
vec3 aerial(vec3 c, vec3 d, float D, float y1){
  float dy = y1 - uCY, a0 = exp(-max(uCY, 0.) / 1500.), a1 = exp(-max(y1, 0.) / 1500.);
  float r = abs(dy) < 60. ? (a0 + a1) * .5 : 1500. * (a0 - a1) / dy, ra = .5 * (exp(-uCY / 8000.) + exp(-y1 / 8000.));
  vec3 Te = exp(-D * (vec3(5.8e-6, 13.5e-6, 33.1e-6) * .55 * ra + uHz.x * r));
  Te *= 1. - smoothstep(uEnd * .62, uEnd, D);
  c = c * Te + skyF(normalize(vec3(d.x, max(d.y, sin(uElH)), d.z))) * (1. - Te);
  float rl = abs(dy) < 4. ? (lowF(y1 + 2.) - lowF(y1 - 2.)) * .25 : (lowF(y1) - lowF(uCY)) / dy, T = exp(-uHz.z * rl * D);
  c = c * T + lowC(d) * (1. - T);
  T = exp(-uIn * D); return c * T + uInC * (1. - T);
}
float hash2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
void finish(vec3 c, float a){ gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb += (hash2(gl_FragCoord.xy + uDi) - .5) / 255.;
}
`;
  const VCOM = `
varying vec3 vP;
/** the Earth falls away beyond 30 km */
float curve(vec2 h){ float d = max(0., length(h) - 30000.); return d * d / 12742000.; }
`;
  const mat = (vs, fs, uni, o = {}) => { const m = keep(new THREE.ShaderMaterial(Object.assign({ vertexShader: VCOM + vs, fragmentShader: 'varying vec3 vP;\n' + ATMO + fs, uniforms: Object.assign({}, U, uni), fog: false }, o))); m.defines = Object.assign({}, m.defines, SKY.half ? { HALFSKY: 1 } : {}); return m; };

  // ================================================================ terrain
  const TER = (() => {
    const E = 1e-3; let mtl = null, grp = null, index = null, gridA = null, roots = [], count = 0, built = 0, now = 0; const pool = [], queue = []; let nC = null;   // nC: country normals on the CPU
    const UT = { tCol: { value: null }, tCls: { value: null }, tN: { value: null }, tACol: { value: null }, tACls: { value: null }, tAIn: { value: null }, tAN: { value: null }, tFld: { value: null }, tFor: { value: null }, tUrb: { value: null }, tNit: { value: null }, tNoi: { value: null }, tWav: { value: null }, tCov: { value: null },
      mCol: { value: new THREE.Vector4() }, mCls: { value: new THREE.Vector4() }, mN: { value: new THREE.Vector4() }, mACol: { value: new THREE.Vector4() }, mACls: { value: new THREE.Vector4() }, mAIn: { value: new THREE.Vector4() }, mAN: { value: new THREE.Vector4() }, uAF: { value: 0 }, uAFi: { value: 0 },
      uSnow: { value: new THREE.Vector4(3800, 0, 0, 0) }, uWet: { value: 0 }, uNight: { value: 0 }, uWO: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) }, uWind: { value: 6 }, uCS: { value: new THREE.Vector4(0, 0, 1, 0) }, uCSh: { value: 1000 }, uCR: { value: 40000 }, uLL: { value: new THREE.Vector4() }, uLLd: { value: v3(0, 0, -1) }, uK: { value: KS * 2 }, uPix: { value: .001 } };

    const VS = `
attribute vec3 aH; uniform float uK; varying float vFoot;
#if NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS]; varying vec4 vDirectionalShadowCoord[NUM_DIR_LIGHT_SHADOWS];
#endif
void main(){
  float s = modelMatrix[0][0], birth = modelMatrix[0][1], hold = modelMatrix[0][2];
  vec3 p = vec3(position.x * s + modelMatrix[3][0], aH.x + modelMatrix[3][1], position.z * s + modelMatrix[3][2]);
  float d = length(p), m = max(clamp((d / (uK * s) - .74) / .24, 0., 1.), birth) * (1. - hold);
  p.y = mix(aH.x, aH.y, m) + modelMatrix[3][1];
  vP = p; vFoot = aH.z;
  p.y -= curve(p.xz) + position.y * (s * .035 + 6.);
  #if NUM_DIR_LIGHT_SHADOWS > 0
  vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(p, 1.);
  #endif
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
    const FS = `
varying float vFoot;
#include <packing>
#include <shadowmap_pars_fragment>
uniform sampler2D tCol, tCls, tN, tACol, tACls, tAIn, tAN, tFld, tFor, tUrb, tNit, tNoi, tWav, tCov;
uniform vec4 mCol, mCls, mN, mACol, mACls, mAIn, mAN, uSnow, uCS, uLL; uniform float uAF, uAFi, uWet, uNight, uWind, uCSh, uPix; uniform float uCR; uniform vec2 uWO[4]; uniform vec3 uLLd, uMoonC;
vec2 un(vec2 e){ e = e * 2. - 1.; return e * abs(e) * 2.; }
float inside(vec2 u, float w){ vec2 e = min(u, 1. - u); return smoothstep(0., w, min(e.x, e.y)); }
float covT(vec2 p){
  #if QL < 1
  return texture2D(tCov, p / 65536.).r * .62 + .19;
  #endif
  return .62 * texture2D(tCov, p / 65536.).r + .38 * texture2D(tCov, p / 16384. + vec2(.31, .17)).r; }
float cloudSh(vec3 p){ // shadow of the main cloud layer on a point
  if (uCS.w <= 0.) return 1.; vec2 q = p.xz + uCS.xy + uSun.xz / max(uSun.y, .12) * max(0., uCSh - p.y);
  return 1. - uCS.w * smoothstep(uCS.z + .012, uCS.z + .07, covT(q)) * (1. - smoothstep(uCR * .75, uCR, length(p.xz)));
}
void main(){
  float D = length(vP); vec3 V = vP / D; vec2 w = vP.xz + uOW; float yy = vP.y + uCY;
  float px = D * uPix / max(.06, abs(V.y));                       // metres per pixel along the ground, roughly
  vec4 nA = texture2D(tNoi, w / 2048.), nB = texture2D(tNoi, w / 512. + .37), nL = texture2D(tNoi, w / 16384.);
  float n1 = (nA.a * .55 + nB.a * .45), nz = n1 - .5;
  // ---- rasters: country → 48 km patch → inner patch; the look-up is jittered by noise so that coarse pixels get natural outlines
  vec2 wob = vec2(nA.a - .5, nA.b - .5) + .5 * vec2(nB.b - .5, nB.a - .5);
  vec2 uC = vP.xz * mCol.zw + mCol.xy, uAc = vP.xz * mACol.zw + mACol.xy, uI = vP.xz * mAIn.zw + mAIn.xy;
  float kA = uAF * inside(uAc, .07), kI = uAFi * inside(uI, .07);
  float near = 1. - smoothstep(9000., 26000., D); vec4 f = near > 0. ? texture2D(tFld, w / 4096.) : vec4(.5, .5, 0., 0.); vec2 par2 = (f.rg - .5) * 2.;
  vec3 col = vec3(0.); vec3 cls = vec3(0.); vec2 g = vec2(0.);
  #if QL > 0
  float wn = (texture2D(tNoi, w / 2048., 1.).a - .5) * .9 + (nB.a - .5) * .22;                                           // wobble of the shoreline
  #else
  float wn = (nA.a - .5) * .9;
  #endif
  if (kA < 1.) {
    vec2 k = vP.xz * mCls.zw + mCls.xy + wob * 260. * mCls.zw; cls = texture2D(tCls, k).rgb; vec2 off = mix(wob * 330., par2 * 330., near * (1. - cls.b) * (1. - cls.g) * .8 * step(cls.r, .3));
    if (cls.r > .02 && cls.r < .98) {                            // take the colour from inside the sea or the land, not from the mixed pixels between
      vec2 e = mCls.zw * 420.; vec2 q = vec2(texture2D(tCls, k + vec2(e.x, 0.)).r - texture2D(tCls, k - vec2(e.x, 0.)).r, texture2D(tCls, k + vec2(0., e.y)).r - texture2D(tCls, k - vec2(0., e.y)).r);
      off = off * .3 + q / (length(q) + .08) * (step(.5, cls.r + .06 + wn * .17 * smoothstep(.02, .25, cls.r) * (1. - smoothstep(.75, .98, cls.r))) * 2. - 1.) * 820. * (1. - .6 * abs(cls.r * 2. - 1.)); }
    col = lin(texture2D(tCol, uC + off * mCol.zw).rgb); g = un(texture2D(tN, vP.xz * mN.zw + mN.xy).rg);
  }
  if (kA > 0.) {
    vec3 k = texture2D(tACls, vP.xz * mACls.zw + mACls.xy + wob * 30. * mACls.zw).rgb; float pk = near * (1. - max(k.b, max(k.g, k.r))); vec2 q = uAc + mix(wob * 14., par2 * 62., pk) * mACol.zw;
    vec3 c = lin(texture2D(tACol, q).rgb);
    #if QL > 0
    if (px < 40.) c = mix(c, lin(texture2D(tACol, q, 2.).rgb), .45 * near * (1. - smoothstep(10., 40., px)));
    #endif
    vec2 h = un(texture2D(tAN, vP.xz * mAN.zw + mAN.xy).rg); col = mix(col, c, kA); cls = mix(cls, k, kA); g = mix(g, h, kA); }
  if (kI > 0.) col = mix(col, lin(texture2D(tAIn, uI).rgb), kI);
  float foot = vFoot, fine = max(kA * .5, kI);                 // fine: how much the imagery already shows
  g *= smoothstep(0., .25, foot);
  float slope = length(g);
  // ---- land cover masks sharpened with noise: at a distance the mean stays right
  float sh = mix(.13, .24, fine), tree = smoothstep(.5 - sh, .5 + sh, cls.b + nz * mix(1.25, .7, fine)) * smoothstep(.0, .12, cls.b);
  float urb = smoothstep(.42 - sh, .42 + sh, cls.g + nz * mix(.9, .5, fine)) * smoothstep(.02, .16, cls.g) * smoothstep(.0, .3, foot);
  tree *= smoothstep(.1, .7, foot) * (1. - urb * .8);
  float wm = cls.r + .06 * (1. - kA) * step(.03, cls.r) + wn * mix(.16, .09, kA) * (1. - smoothstep(15., 60., px) * .8) * smoothstep(.02, .25, cls.r) * (1. - smoothstep(.75, .98, cls.r)), we = clamp(px * mix(.0014, .010, kA), .02, .4), water = smoothstep(.5 - we, .5 + we, wm) * smoothstep(.02, .3, foot);
  col = mix(vec3(dot(col, vec3(.3, .59, .11))), col, 1.18) * .55; float bL = dot(col, vec3(.3, .59, .11));
  vec3 alb = col, nor; float emi = 0.;
  vec3 ND = vec3(0.); float gloss = 0.;
  if (water < .995) {
    // relief detail, the same field as the geometry (reliefAmp in the script)
    float ra = clamp((slope - .10) * 34., 0., 13.) * smoothstep(.55, 1., foot);
    vec2 gd = (nA.rg - .5) * ra * 1.05 * .0325 + (nB.rg - .5) * ra * .42 * .13;
    vec2 gl = (nL.rg - .5) * .16 * smoothstep(.08, .4, slope);
    g += gd * 1.5 + gl;
    // fields, scrub and rock
    float farm = (1. - smoothstep(.10, .24, slope)) * (1. - urb) * smoothstep(.0, .5, foot);
    float edge = smoothstep(.52, .75, f.b), hedge = sat(f.b * 2.) * (1. - edge);
    float arid = sat((col.r - col.g * .92) * 9.);                  // brown steppe or green land
    vec3 par = mix(vec3(1.10, 1.02, .84), mix(vec3(.80, 1.02, .72), vec3(.98, .97, .92), arid), f.g) * (.70 + .60 * f.r);
    float kf = farm * near * mix(.80, .32, fine) * mix(.62, 1., smoothstep(.32, .6, nL.a + nz * .3));
    alb *= mix(vec3(1.), par, kf); alb = mix(alb, alb * vec3(.42, .55, .36), sat(hedge * .8) * kf * (1. - .7 * arid)); alb = mix(alb, alb * 1.22 + .012, edge * .5 * kf);
    float gh = smoothstep(.13, .36, bL) * farm * near * (kA - kI * kA); if (gh > .01) { float q = smoothstep(f.r - .10, f.r + .10, gh * 1.05); alb = mix(alb, mix(alb * .62, vec3(.25, .26, .255) * (.75 + .5 * f.g), q), smoothstep(.02, .25, gh) * .85); }
    if (D < 5000.) { float th = f.a * PI, q = dot(w, vec2(-sin(th), cos(th))) * 1.15; alb *= 1. + (sin(q) * .16 + sin(q * .27) * .10) * kf * (1. - smoothstep(.8, 2.3, px)) * step(.3, fract(f.r * 7.3)); }
    float wild = (1. - farm) * (1. - urb) * foot;
    alb *= 1. + (nB.b - .5) * .8 * wild * mix(.9, .6, fine) + (nA.b - .5) * .35 * wild; if (D < 7000.) alb *= 1. + (texture2D(tNoi, w / 128. + .4).b - .5) * .5 * (1. - smoothstep(1500., 7000., D)) * (1. - urb) * foot;
    float rock = smoothstep(.46, .95, slope + (nA.b - .5) * .55) * foot; vec3 rc = mix(vec3(bL), col, .35) * vec3(1.10, 1.03, .95) + .035;
    rc *= .78 + .44 * nB.b; rc *= .9 + .2 * sin(yy * .11 + nA.a * 14.); alb = mix(alb, rc, rock * .75 * (1. - tree * .7));
    // forest canopy and single bushes
    float orch = kf * step(.80, fract(f.r * 13.)) * .62 * (1. - arid * .5) * (1. - smoothstep(.02, .08, f.b)); vec4 fo = texture2D(tFor, w / 256.), fo2 = texture2D(tFor, w / 1024. + .43);
    float bush = wild * (1. - rock) * smoothstep(.54, .80, fo2.r * .50 + nB.a * .62) * .9 * (1. - arid * .35), tr = max(max(tree, bush), orch), fo2k = near * smoothstep(400., 3000., D);
    float dt = 1. - smoothstep(2500., 14000., D); float thin = dt * (1. - smoothstep(.80, 1., tr)), tsh = 0.;
    if (thin > 0. && tr > .01) { if (D < 3500. && uSun.y > .05) { vec4 q = texture2D(tFor, (w + uSunH * min(7., 3.5 / uSun.y)) / 256.); tsh = step(q.g, tr) * smoothstep(.2, .5, q.r) * thin * (1. - smoothstep(2000., 3500., D)); } tr = mix(tr, smoothstep(fo.g - .03, fo.g + .03, tr) * smoothstep(.26, .50, fo.r), thin); }
    vec3 cd = col * min(1., .075 / max(bL, .001)); vec3 fc = mix(cd, vec3(.030, .046, .016) + cd * .26, mix(.70, .84, dt)) * (.80 + .4 * nA.a) * mix(vec3(1.), vec3(1.16, 1.03, .72), (fo2.g - .5) * .9);
    fc *= mix(1., .40 + 1.05 * fo.r + (fo2.g - .5) * .3, dt); fc *= mix(1., .62 + .62 * fo2.r, fo2k);
    fc = mix(fc, alb * .62, max(.65 * arid, .8 * near * (1. - smoothstep(0., .25, max(tree, orch)))) * (1. - tree));   // low scrub keeps the tone of its field
    alb *= 1. - .5 * tsh; alb = mix(alb, fc, tr); g += (fo.ba - .5) * 2.6 * tr * dt + (fo2.ba - .5) * .7 * tr * fo2k;
    alb *= mix(1., 1.10, (1. - tr) * smoothstep(.15, .5, cls.b) * (1. - fine) * near);  // clearings brighter, the mean colour stays
    // grass close up
    float grass = (1. - tr) * (1. - urb) * (1. - rock) * (1. - smoothstep(250., 1400., D));
    float lawn = grass * (1. - smoothstep(.0, .5, foot)) * (1. - smoothstep(900., 2600., D)); alb = mix(alb, vec3(.105, .118, .055) * (.75 + .5 * nB.a) * clamp(bL * 8., .75, 1.35), lawn * .72);
    #if QL < 1
    if (grass > 0.) alb *= 1. + grass * (texture2D(tNoi, w / 64. + .2).a - .5) * .5;
    #else
    if (grass > 0.) { vec4 g1 = texture2D(tNoi, w / 16.), g2 = texture2D(tNoi, w / 64. + .2); alb *= 1. + grass * (((g1.a - .5) * .45 + (g1.b - .5) * .3) * (1. - smoothstep(120., 900., D)) + (g2.a - .5) * .28); alb = mix(alb, alb * vec3(.86, 1.08, .78), grass * smoothstep(.45, .7, g2.b) * .4); if (D < 260.) { vec4 g0 = texture2D(tNoi, w / 4.); alb *= 1. + grass * ((g0.a - .5) * 1.1 + (g0.b - .5) * .5) * (1. - smoothstep(40., 260., D)); } }
    #endif
    // towns: roofs and streets near, their mean far away
    if (urb > .01) {
      vec4 u = texture2D(tUrb, w / 1024.); vec3 uc = lin(u.rgb); float ku = urb * (1. - smoothstep(7000., 18000., D)) * mix(.86, .66, fine) * smoothstep(.3, .8, foot);
      float occ = 0.;
      #if QL > 0
      if (D < 6000.) { vec2 so = -uSunH * min(2.2, 1. / max(uSun.y, .25)); occ = max(texture2D(tUrb, (w - so * 6.) / 1024.).a, texture2D(tUrb, (w - so * 12.) / 1024.).a * .8) - u.a; occ = smoothstep(.12, .3, occ) * (1. - smoothstep(3500., 6000., D)); }
      #endif
      uc *= mix(vec3(1.), clamp(col / vec3(.235, .205, .175), .5, 1.7), .55) * 1.02; uc *= 1. - .55 * occ * step(.02, uSun.y);
      vec4 av = texture2D(tNit, w / 8192. + .13); float dis = texture2D(tNoi, w / 4096. + .6).a; uc = mix(uc, vec3(.050, .068, .034) * (.7 + .6 * fo2.r), smoothstep(.66, .74, dis * .8 + nA.a * .3 + (nL.b - .5) * .25) * .8); uc *= .80 + .42 * nL.a;
      uc = mix(uc, vec3(.105, .102, .098), smoothstep(.25, .6, av.b) * .85); alb = mix(alb, uc * .92, ku);
    }
    // snow
    float sl = uSnow.x + (nL.b - .5) * 520. + (nA.b - .5) * 220., sn = smoothstep(sl - 90., sl + 160., yy) * (1. - .75 * smoothstep(.7, 1.25, slope)); sn = max(sn, uSnow.y * smoothstep(.25, .6, uSnow.y * 1.1 + nz * .8 + .1));
    sn *= 1. - .62 * tr; alb = mix(alb, vec3(.78, .82, .89), sn * mix(.94, .80, uSnow.y) * (1. - .5 * uSnow.y * max(sat(hedge * 1.2) * farm, urb * .5)));
    alb *= 1. - .36 * uWet * (1. - sn); gloss = uWet * .5 * (1. - sn);
    // light
    nor = normalize(vec3(-g.x, 1., -g.y));
  } else nor = vec3(0., 1., 0.);
  float below = 1. - smoothstep(uLay.x, uLay.y, yy), oc = uLay.z * below;
  float csh = cloudSh(vec3(vP.x, yy, vP.z)), sunV = csh * (1. - .97 * oc);
  #if NUM_DIR_LIGHT_SHADOWS > 0
  if (D < 4000.) sunV *= getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
  #endif
  vec3 amb = mix(uAmb * (1. + .25 * (1. - csh)), uOvcC * 1.05, oc), c;
  vec3 fl = vec3(.75, .8, 1.) * uFl.w * exp(-length(vP - uFl.xyz) / 9000.);
  float ndl = max(dot(nor, uSun), 0.); ndl *= smoothstep(-.02, .06, uSun.y);
  c = alb * (uSunC * ndl * sunV + amb * (.62 + .38 * nor.y) + uSunC * .10 * sunV * max(uSun.y, 0.) + fl * .5);
  if (gloss > 0.) { vec3 r = reflect(V, vec3(0., 1., 0.)); c += gloss * .55 * pow(1. - abs(V.y), 4.) * skyF(r); }
  // aircraft landing lights on the ground
  if (uLL.w > 0.) { vec3 q = vP - uLL.xyz; float dl = length(q); c += alb * vec3(1., .96, .88) * uLL.w * smoothstep(.80, .985, dot(q / dl, uLLd)) / (1. + dl * dl / 9000.); }
  // ---- water
  if (water > .005) {
    float sp = clamp((uWind - 2.) / 16., 0., 1.4), f0 = 1. - smoothstep(60., 700., D), f1 = 1. - smoothstep(500., 5000., D), f2 = 1. - smoothstep(4000., 30000., D);
    vec2 s0 = texture2D(tWav, w / 32. + uWO[0]).rg - .5, s1 = texture2D(tWav, w.yx / 128. + uWO[1]).rg - .5, s2 = texture2D(tWav, w / 1024. + uWO[2]).rg - .5;
    #if QL > 0
    vec4 s3 = texture2D(tWav, w.yx / 512. + uWO[3]);
    #else
    vec4 s3 = vec4(.5);
    #endif
   
    float patchy = .72 + .56 * nL.a;                               // wind lanes
    float lake = 1. - smoothstep(-.5, 3., -yy + 2.); float am = (.22 + .55 * sp) * patchy * mix(1., .6, lake);
    vec2 sl = (s0 * f0 * .9 + s1.yx * f1 * .40 + (s3.gr - .5) * f1 * .22 + s2 * f2 * .32) * am;
    float s2v = (.0022 + .0046 * sp) * (2.2 - f0 - .6 * f1) * patchy;
    vec3 n = normalize(vec3(-sl.x, 1., -sl.y)); float cv = max(dot(-V, n), .03); vec3 r = reflect(V, n); r.y = abs(r.y) + sqrt(s2v) * .35; r = normalize(r);
    float F = .02 + .98 * pow(1. - cv, 5.) / (1. + 14. * sqrt(s2v)); 
    vec3 H = normalize(uSun - V); vec2 dh = -H.xz / max(H.y, .05) - sl; float pr = exp(-dot(dh, dh) / (2. * s2v)) / (2. * PI * s2v), Fh = .02 + .98 * pow(1. - max(dot(H, uSun), 0.), 5.);
    vec3 spec = uSunC * min(Fh * pr / (4. * max(-V.y, .04) * pow(H.y, 4.)) * PI * .30, 14.) * smoothstep(-.01, .05, uSun.y) * sunV;
    vec3 wc = col * vec3(1.1, 1.38, 1.5), body = wc * (uSunC * max(uSun.y, 0.) * sunV * 1.05 + amb * .85); 
    vec3 o = mix(body, skyF(r) * mix(1., .93, uOvc), F) + spec; o += vec3(.6, .7, .9) * uFl.w * .05 * F;
    // foam: lines along the shore and white horses
    float dist = (wm - .5) * mix(700., 94., kA), fo = 0., wind2 = smoothstep(.45, 1.1, sp);
    if (px < 60.) { float ph = dist * .16 + uT * .35 + (nB.a - .5) * 9. + s1.x * 2.; fo = (.5 + .5 * sin(ph)) * max(0., exp(-max(dist, 0.) / 12.) - .06) * step(0., dist) * smoothstep(.25, .7, texture2D(tNoi, w / 64.).b + .2); fo += max(0., exp(-max(dist, 0.) / 3.5) - .02) * .55; fo *= mix(.3, 1., kA) * (1. - smoothstep(15., 60., px)) * mix(1., .3, lake); }
    float wh = wind2 * .010 * smoothstep(1500., 6000., D);
    if (QL > 0 && wind2 > .01 && D < 7000.) { float t = uT * .9 + nA.a * 60., k = sin(t), a = texture2D(tNit, w / 2048. + uWO[2]).a, a2 = texture2D(tNit, w.yx / 2048. + .37 - uWO[2]).a; wh += (smoothstep(.30, .62, a) * max(k, 0.) + smoothstep(.30, .62, a2) * max(-k, 0.)) * wind2 * smoothstep(.40, .62, nB.a * .6 + nL.a * .4 + .06 * wind2) * .8 * (1. - smoothstep(2500., 7000., D)); }
    o = mix(o, (uSunC * max(uSun.y, 0.) * sunV + amb) * .78, sat(fo * .75 + wh * (1. - lake * .6)));
    c = mix(c, o, water);
  }
  // ---- lights of towns and roads
  if (uNight > .01 && cls.g > .012) {
    vec4 l1 = texture2D(tNit, w / 1024.), l8 = texture2D(tNit, w / 8192. + .13); float lod = log2(max(px, .5) * 1.1) + 1., fl0 = floor(lod), fr = fract(lod), s = exp2(clamp(fl0, 1., 8.));
    float dots = mix(texture2D(tNit, w / (512. * s)).a, texture2D(tNit, w / (1024. * s) + .5).a, fr);       // points that keep their size on the screen
    float b = cls.g * (1. - water), core = smoothstep(.25, .95, b), town = smoothstep(.0, .5, b), hood = .45 + 1.1 * texture2D(tNoi, w / 8192. + .6).a, nr = 1. - smoothstep(900., 4500., D); dots *= mix(1., .35, nr);
    float ru = l1.r * 3.4 * mix(.55, 1., nr) + l1.g * 1.1 * nr, av = l8.b * (1. + dots * 1.6);
    vec3 warm = vec3(1., .50, .16), white = vec3(1., .78, .48), cool = vec3(.86, .93, 1.);
    float isR = smoothstep(.012, .05, b) * (1. - town), hue = texture2D(tNoi, w / 1024. + .3).a, big = smoothstep(.55, .95, dots);
    vec3 mixc = mix(warm, white, smoothstep(.42, .66, hue * .6 + nL.a * .4));
    vec3 e = mixc * town * (hood * (ru * mix(.55, .8, nr) + .022) + dots * (.75 + .9 * core) * hood) + mix(warm, white, .3) * av * town * (.30 + dots * 1.7) * (.5 + core) * mix(1., .30, nr) + mix(white, cool, step(.5, hue)) * big * town * hood * 1.6;
    e += mix(warm, white, .35) * (dots * dots * 1.6 + big + .012) * isR;
    c += e * uNight * uGl * smoothstep(.1, .6, vFoot) * mix(1., .55, smoothstep(0., 12000., D) * (1. - smoothstep(60000., 200000., D)));
  }
  c = aerial(c, V, D, yy);
  finish(c, 1.);
}`;
    // ---- heights
    /** gradient-based amplitude of the relief that is only drawn, not in GEO.h (m) */
    const slopeAt = (x, z) => { const m = GEO.META.dem, u = clamp(((x - m.x0) / m.mpp) | 0, 0, nC.w - 1), v = clamp(((z - m.z0) / m.mpp) | 0, 0, nC.h - 1); return nC.d[v * nC.w + u] / 60; };
    const relief = (x, z) => { const a = clamp((slopeAt(x, z) - .10) * 34, 0, 13); return a > 0 ? a * (1.05 * (bil(noi, NOIn, x / 2048, z / 2048) - .55) + .42 * (bil(noi, NOIn, x / 512 + .37, z / 512 + .37) - .55)) : 0; };
    const rectD = (x, z, s, a) => Math.hypot(Math.max(x - a.x, 0, a.x - x - s), Math.max(z - a.z, 0, a.z - z - s));
    let foots = {};                                  // icao → radius of the footprint
    const footR = a => foots[a.icao] || (foots[a.icao] = a.foot.reduce((m, p) => Math.max(m, Math.hypot(p[0], p[1])), 0));
    const near5 = (x, z, s) => { for (const k in APTS) { const a = APTS[k]; if (rectD(x, z, s, a) < footR(a) + 3100) return a; } return null; };
    /** airports whose 60 km circle touches a square: [] none, one, or several */
    const nearP = (x, z, s) => { const l = []; for (const k in APTS) if (rectD(x, z, s, APTS[k]) < 60000) l.push(APTS[k]); return l; };
    /** the same heights as GEO.h, for a point whose nearest airport is already known */
    function height(X, Z, a, rs, e) {
      let y = GEO.sample(GEO.dem, X, Z); const dx = X - a.x, dz = Z - a.z; if (dx * dx + dz * dz > 3.6e9) return y > 0 ? y : 0;
      if (rs) { const q = Math.min(X - rs.x0, Z - rs.z0, rs.x0 + rs.mpp * (rs.w - 1) - X, rs.z0 + rs.mpp * (rs.h - 1) - Z); if (q > 0) y = lerp(y, GEO.sample(rs, X, Z), sstep(0, 4000, q)); }
      if (e < 500) y = lerp(GEO.plane(a, X, Z), y, sstep(0, GEO.footW(y), e)); return y > 0 ? y : 0;
    }
    const tmpH = new Float32Array(NV * NV), tmpF = new Float32Array(NV * NV); let job = null;
    /** heights of a chunk, row by row, until time t1; returns true when the chunk is complete */
    function fill(nd, t1) {
      if (!job || job.nd !== nd) { const ap = nearP(nd.x, nd.z, nd.s), a = near5(nd.x, nd.z, nd.s); job = { nd, ap, a, one: ap.length === 1 ? ap[0] : null, fr: a ? (footR(a) + 3100) ** 2 : 0, j: 0, lo: 1e9, hi: -1e9 }; }
      const J = job, { x, z, s } = nd, g = s / N, a = J.a, D = GEO.dem, A = nd.geo.attributes.aH, d = A.array, rs = J.one && GEO.aptDem[J.one.icao];
      for (; J.j < NV; J.j++) {
        if (t1 && performance.now() > t1) return false;
        for (let i = 0, k = J.j * NV; i < NV; i++, k++) {
          const X = x + i * g, Z = z + J.j * g; let f = 1, e = 1e9; if (a) { const dx = X - a.x, dz = Z - a.z; if (dx * dx + dz * dz < J.fr) { e = GEO.footDist(a, X, Z); f = sstep(0, 700, e) * .55 + sstep(700, 3000, e) * .45; } }
          let h = J.one ? height(X, Z, J.one, rs, a === J.one ? e : 1e9) : J.ap.length ? GEO.h(X, Z) : Math.max(0, GEO.sample(D, X, Z));
          if (g > 40 && e < g * 1.6) h = Math.min(h, GEO.plane(a, X, Z)) - g * .004;
          if (f > .55 && h > 1) h = Math.max(.6, h + relief(X, Z) * (f - .55) / .45); tmpH[k] = h; tmpF[k] = f; if (h < J.lo) J.lo = h; if (h > J.hi) J.hi = h;
        }
      }
      job = null;
      for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NV; i++, k++) { const oi = i & 1, oj = j & 1; d[k * 3] = tmpH[k]; d[k * 3 + 1] = oi ? (oj ? (tmpH[k - NV - 1] + tmpH[k + NV + 1]) / 2 : (tmpH[k - 1] + tmpH[k + 1]) / 2) : oj ? (tmpH[k - NV] + tmpH[k + NV]) / 2 : tmpH[k]; d[k * 3 + 2] = tmpF[k]; }
      for (let q = 0; q < rim.length; q++) { const k = rim[q] * 3, m = (NV * NV + q) * 3; d[m] = d[k]; d[m + 1] = d[k + 1]; d[m + 2] = d[k + 2]; }
      A.needsUpdate = true; nd.lo = J.lo; nd.hi = J.hi; nd.ok = true; nd.stale = false; built++; return true;
    }
    const rim = [];                                  // vertices of the border, clockwise, doubled as skirt
    function grid() {
      const p = new Float32Array((NV * NV + 4 * N) * 3), ix = []; for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NV; i++, k++) { p[k * 3] = i / N; p[k * 3 + 2] = j / N; }
      for (let i = 0; i < N; i++) rim.push(i); for (let j = 0; j < N; j++) rim.push(j * NV + N); for (let i = N; i > 0; i--) rim.push(N * NV + i); for (let j = N; j > 0; j--) rim.push(j * NV);
      rim.forEach((k, q) => { const m = (NV * NV + q) * 3; p[m] = p[k * 3]; p[m + 1] = 1; p[m + 2] = p[k * 3 + 2]; });
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * NV + i; ix.push(k, k + NV, k + NV + 1, k, k + NV + 1, k + 1); }
      for (let q = 0; q < rim.length; q++) { const r = (q + 1) % rim.length, a = rim[q], b = rim[r], c = NV * NV + q, d = NV * NV + r; ix.push(a, b, d, a, d, c); }
      index = new THREE.BufferAttribute(new Uint16Array(ix), 1); gridA = new THREE.BufferAttribute(p, 3);
    }
    function mesh() { let m = pool.pop(); if (!m) { const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', gridA); const a = new THREE.BufferAttribute(new Float32Array((NV * NV + 4 * N) * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aH', a); m = new THREE.Mesh(g, mtl); m.matrixAutoUpdate = false; m.frustumCulled = false; m.receiveShadow = true; m.visible = false; grp.add(m); count++; } return m; }
    const node = (x, z, s, up) => ({ x, z, s, up, ch: null, m: null, geo: null, ok: false, stale: false, lo: 0, hi: 0, t: now, birth: 0, drawn: -9, q: 0 });
    const build = (n, t1) => { if (!n.m) { n.m = mesh(); n.geo = n.m.geometry; } const old = n.ok; if (!fill(n, t1)) return false; if (!old) n.birth = now; return true; };
    const free = n => { if (job && job.nd === n) job = null; if (n.ch) { n.ch.forEach(free); n.ch = null; } if (n.m) { n.m.visible = false; pool.push(n.m); n.m = n.geo = null; } n.ok = false; };
    const scrap = () => { const m = pool.pop(), g = m.geometry; g.setIndex(null); g.deleteAttribute('position'); g.dispose(); grp.remove(m); count--; };   // index and grid are shared, they stay
    /** forget at once what the last frame did not look at (after a jump to another place) */
    const prune = n => { if (!n.ch) return; if (n.ch[0].t < now) { n.ch.forEach(free); n.ch = null; } else n.ch.forEach(prune); };
    const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), box = new THREE.Box3(); let list = [], want = [], cyc = 0;
    const cdrop = (dx, dz) => { const d = Math.max(0, Math.hypot(dx, dz) - 30000); return d * d / 12742000; };
    function dist(n) { const o = V.org, dx = Math.max(n.x - o.x, 0, o.x - n.x - n.s), dz = Math.max(n.z - o.z, 0, o.z - n.z - n.s), dy = n.ok ? Math.max(0, o.y - n.hi - 15, n.lo - o.y) : Math.max(0, o.y - 5200); return Math.hypot(dx, dy, dz); }
    function forced(n, d) { if (d > 45000 || n.s <= 2048) return false; for (const k in APTS) { const a = APTS[k]; if (n.s > (d > 9000 ? 4096 : 2048) && rectD(n.x, n.z, n.s, a) < footR(a) + 200) return true; } return false; }
    function visit(n, hold) {
      n.t = now; const d = dist(n), far = d < KS * n.s, fc = !far && forced(n, d);
      if (n.s > LMIN && (far || fc || d < KS * n.s * 1.2)) {
        if (!n.ch) { const h = n.s / 2; n.ch = [node(n.x, n.z, h, n), node(n.x + h, n.z, h, n), node(n.x, n.z + h, h, n), node(n.x + h, n.z + h, h, n)]; }
        let ok = true; for (const c of n.ch) { c.t = now; if (!c.ok) { ok = false; c.q = (far || fc ? 0 : 1e6) + d / n.s; want.push(c); } else if (c.stale) { c.q = d / n.s + .1; want.push(c); } }
        if (ok && (far || fc)) { for (const c of n.ch) visit(c, fc || hold); return; }
      } else if (n.ch && now - n.ch[0].t > 6) { n.ch.forEach(free); n.ch = null; }
      list.push(n); n.hold = hold;
    }
    function update(dt, budget) {
      now += Math.max(dt, 1e-6); cyc++; if (pool.length > 160) scrap(); const o = V.org, cam = V.cam;
      pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); let shown = 0; const lim = [40, 50, 58][qual]; KS = clamp(KS * (api.shown > lim + 4 ? .97 : api.shown > lim ? .985 : api.shown < lim - 9 ? 1.006 : 1), .55, KQ); const b1 = st.b * 750 * (1 - Math.exp(-Math.max(o.y - 900, 60) / 750)) / Math.max(o.y - 900, 60) + 8e-6 + (o.y < st.hc ? st.bl * .6 : 0) + U.uIn.value * .5, span = clamp(4.6 / b1, 9000, 250000); U.uEnd.value = span;
      // select; far too many chunks (a sudden turn towards the ground) are coarsened within the same frame
      for (let pass = 0; pass < 6; pass++) {
        list.length = 0; want.length = 0; let c = 0; for (const r of roots) { if (r.stale) { r.q = 0; want.push(r); } visit(r, false); }
        for (const n of list) { const x = n.x - o.x, y = -o.y, z = n.z - o.z, cd = cdrop(x + n.s / 2, z + n.s / 2) + (n.s > 60000 ? 4000 : 0); box.min.set(x, n.lo + y - cd - 20, z); box.max.set(x + n.s, n.hi + y + 20, z + n.s); n.vis = box.distanceToPoint(ZERO) < span && fr.intersectsBox(box); if (n.vis) c++; }
        if (c <= lim + 6 || KS <= .56) break; KS = Math.max(.55, KS * .93);
      }
      for (const n of list) {
        if (!n.vis) continue; const x = n.x - o.x, y = -o.y, z = n.z - o.z, m = n.m, e = m.matrix.elements; if (n.drawn < cyc - 1 && now - n.birth > 1.2) n.birth = -9; const b = clamp(1 - (now - n.birth) / .9, 0, 1);
        e[0] = n.s; e[1] = b; e[2] = n.hold ? 1 : 0; e[5] = 1; e[10] = n.s; e[12] = x; e[13] = y; e[14] = z; m.matrixWorldNeedsUpdate = true; m.visible = true; n.drawn = cyc; m.renderOrder = -1e3 + n.s / 1e4; shown++;
      }
      for (const n of last) if (n.drawn !== cyc && n.m) n.m.visible = false; last.length = 0; for (const n of list) if (n.drawn === cyc) last.push(n);
      api.shown = shown; api.tris = shown * index.count / 3; api.pending = want.length;
      if (want.length) { want.sort((a, b) => a.q - b.q); const end = performance.now() + (want[0].q < 1e6 ? budget : budget * .5); if (job) { const c = job.nd; if (c.m && (!c.ok || c.stale) && now - c.t < .5) build(c, end); else job = null; } for (const n of want) { if (performance.now() > end) break; if ((!n.ok || n.stale) && !build(n, end)) break; } }
    }
    const last = [], ZERO = v3();
    const api = {
      mat: () => mtl, UT, slopeAt, footR,
      /** height of the finest terrain mesh, visual relief included */
      surf(X, Z) { let h = GEO.h(X, Z); const a = GEO.near(X, Z, 26000); let f = 1; if (a && Math.hypot(X - a.x, Z - a.z) < footR(a) + 3100) { const e = GEO.footDist(a, X, Z); f = sstep(0, 700, e) * .55 + sstep(700, 3000, e) * .45; } return f > .55 && h > 1 ? Math.max(.6, h + relief(X, Z) * (f - .55) / .45) : h; },
      /** steepness of the ground as the shader sees it (p: airport patch or null) */
      slope2(X, Z, p) { const D = p && GEO.aptDem[p.icao]; if (!D) return slopeAt(X, Z) * 1.25; const m = D.mpp; return Math.hypot(GEO.sample(D, X + m, Z) - GEO.sample(D, X - m, Z), GEO.sample(D, X, Z + m) - GEO.sample(D, X, Z - m)) / (2 * m); },
      shown: 0, tris: 0, pending: 0, get count() { return count; }, get built() { return built; },
      init() {
        const m = GEO.META, D = GEO.dem, w = D.w, h = D.h, d = D.d, b = new Uint8Array(w * h * 4), en = g => B8(.5 + .5 * Math.sign(g) * Math.sqrt(Math.min(1, Math.abs(g) / 2))), i2 = .5 / D.mpp; nC = { w, h, d: new Uint8Array(w * h) }; const tw = w > R.capabilities.maxTextureSize ? w >> 1 : w, th = tw < w ? h >> 1 : h;
        for (let j = 0, k = 0; j < h; j++) { const up = j ? w : 0, dn = j < h - 1 ? w : 0; for (let i = 0; i < w; i++, k++) { const gx = (d[k + (i < w - 1 ? 1 : 0)] - d[k - (i ? 1 : 0)]) * i2, gz = (d[k + dn] - d[k - up]) * i2; b[k * 4] = en(gx * 1.25); b[k * 4 + 1] = en(gz * 1.25); b[k * 4 + 2] = B8(d[k] / 5200); b[k * 4 + 3] = 255; nC.d[k] = Math.min(255, Math.hypot(gx, gz) * 60); } }
        if (tw < w) for (let j = 0, k = 0; j < th; j++) for (let i = 0; i < tw; i++, k += 4) for (let q = 0, s = (j * 2 * w + i * 2) * 4; q < 4; q++) b[k + q] = (b[s + q] + b[s + 4 + q] + b[s + w * 4 + q] + b[s + w * 4 + 4 + q] + 2) >> 2;
        T.nor = dataTex(tw < w ? b.slice(0, tw * th * 4) : b, tw, th, { clamp: 1 }); UT.tN.value = T.nor;
        const blank = dataTex(new Uint8Array(4), 1, 1, { nomip: 1 }); T.blank = blank; for (const k of ['tACol', 'tACls', 'tAIn', 'tAN']) UT[k].value = blank;
        UT.tFld.value = T.fld; UT.tFor.value = T.fo; UT.tUrb.value = T.urb; UT.tNit.value = T.nit; UT.tNoi.value = T.noi; UT.tWav.value = T.wav; UT.tCov.value = T.cov;
        grp = new THREE.Group(); grp.name = 'terrain'; V.scene.add(grp); grid();
        const L = THREE.UniformsUtils.clone(THREE.UniformsLib.lights); mtl = mat(VS, FS, Object.assign(UT, L), { lights: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 6 }); mtl.defines.QL = qual;
        const x1 = D.x0 + D.mpp * w, z1 = D.z0 + D.mpp * h; for (let x = Math.floor(D.x0 / ROOT) * ROOT; x < x1; x += ROOT) for (let z = Math.floor(D.z0 / ROOT) * ROOT; z < z1; z += ROOT) { const n = node(x, z, ROOT, null); roots.push(n); build(n); n.birth = -9; }
      },
      update, prune() { roots.forEach(prune); while (pool.length > 160) scrap(); },
      /** heights of an airport patch arrived: rebuild what it touches */
      stale(icao) { const a = APTS[icao]; if (!a) return; foots = {}; const go = n => { if (rectD(n.x, n.z, n.s, a) > 36000) return; if (n.ok) n.stale = true; if (n.ch) n.ch.forEach(go); }; roots.forEach(go); },
      /** build everything the camera would need at a point, in slices */
      async warm(x, y, z) { const o = V.org, k = { x: o.x, y: o.y, z: o.z }; for (let i = 0; i < 4000; i++) { const s = { x: o.x, y: o.y, z: o.z }; o.x = x; o.y = y; o.z = z; list.length = 0; want.length = 0; for (const r of roots) visit(r, false); o.x = s.x; o.y = s.y; o.z = s.z; const w = want.filter(n => n.q < 1e6 || n.stale); if (!w.length) break; const t0 = performance.now(); for (const n of w) { build(n); n.birth = -9; if (performance.now() - t0 > 14) break; } await idle(); } },
      dispose() { roots.forEach(free); roots = []; for (const m of pool) m.geometry.dispose(); pool.length = 0; if (grp) V.scene.remove(grp); count = 0; last.length = 0; }
    };
    return api;
  })();

  // ================================================================ airport imagery: which patch is bound, fading in and out
  const PATCH = (() => {
    const A = {}, UT = TER.UT; let cur = null, fade = 0;
    const tex = (img, srgb) => { const t = new THREE.Texture(img); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(qual > 1 ? 8 : 4, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
    const set = (u, m, o) => { const sx = 1 / (m.mpp * m.w), sz = 1 / (m.mpp * m.h); u.value.set((o.x - m.x0) * sx + .5 / m.w, (o.z - m.z0) * sz + .5 / m.h, sx, sz); };
    const upload = async t => { if (R.initTexture) R.initTexture(t); await idle(); };
    const api = {
      A, tex, set, get cur() { return cur; }, get fade() { return fade; },
      async load(icao) {
        const m = GEO.META.apt[icao]; if (!m || A[icao]) return A[icao]; const a = A[icao] = { icao, m, ready: false }, q = await Promise.all([ASSETS.img(m.col.file), ASSETS.img(m.cls.file), ASSETS.img(m.in.file), ASSETS.apt(icao)]);
        a.col = tex(q[0]); await upload(a.col); a.cls = tex(q[1]); await upload(a.cls); a.cd = VEG.readCls(q[1], m.cls.w, m.cls.h); a.in = tex(q[2]); await upload(a.in);
        const D = GEO.aptDem[icao], w = D.w, h = D.h, d = D.d, b = new Uint8Array(w * h * 4), i2 = .5 / D.mpp, en = g => B8(.5 + .5 * Math.sign(g) * Math.sqrt(Math.min(1, Math.abs(g) / 2)));
        for (let j = 0, k = 0; j < h; j++) { for (let i = 0; i < w; i++, k++) { b[k * 4] = en((d[k + (i < w - 1 ? 1 : 0)] - d[k - (i ? 1 : 0)]) * i2); b[k * 4 + 1] = en((d[k + (j < h - 1 ? w : 0)] - d[k - (j ? w : 0)]) * i2); b[k * 4 + 3] = 255; } if ((j & 127) === 127) await idle(); }
        const n = new THREE.DataTexture(b, w, h, THREE.RGBAFormat); n.magFilter = THREE.LinearFilter; n.minFilter = THREE.LinearMipmapLinearFilter; n.generateMipmaps = true; n.needsUpdate = true; a.nor = n; await upload(n); if (A[icao] !== a) { for (const k of ['col', 'cls', 'in', 'nor']) a[k].dispose(); return null; } a.ready = true;
        for (let c; (c = Object.keys(A)).length > 3;) { let o = null, od = -1; for (const k of c) { const p = APTS[k], e = Math.hypot(p.x - S.x, p.z - S.z); if (k !== icao && A[k].ready && e > od) { od = e; o = k; } } if (!o) break; api.drop(o); }   // about 33 MB each: only the nearest stay
        return a;
      },
      drop(icao) { const a = A[icao]; if (!a) return; delete A[icao]; for (const k of ['col', 'cls', 'in', 'nor']) if (a[k]) a[k].dispose(); if (cur === a) { cur = null; fade = 0; for (const k of ['tACol', 'tACls', 'tAIn', 'tAN']) UT[k].value = T.blank; UT.uAF.value = UT.uAFi.value = 0; } },
      update(dt, snap) {
        const o = V.org; let b = null, bd = 260000; for (const k in A) { const a = A[k]; if (!a.ready) continue; const p = APTS[k], d = Math.hypot(p.x - o.x, p.z - o.z) * (a === cur ? .85 : 1); if (d < bd) { bd = d; b = a; } }
        if (b !== cur) { fade -= dt / 1.2; if (fade <= 0 || snap || !cur) { cur = b; fade = 0; if (b) { UT.tACol.value = b.col; UT.tACls.value = b.cls; UT.tAIn.value = b.in; UT.tAN.value = b.nor; } } } else if (cur) fade = snap ? 1 : Math.min(1, fade + dt / 1.2);
        fade = Math.max(0, fade); UT.uAF.value = UT.uAFi.value = cur ? fade : 0; const M = GEO.META; set(UT.mCol, M.col, o); set(UT.mCls, M.cls, o); set(UT.mN, M.dem, o);
        if (cur) { const m = cur.m; set(UT.mACol, m.col, o); set(UT.mACls, m.cls, o); set(UT.mAIn, m.in, o); set(UT.mAN, m.dem, o); }
      }
    };
    return api;
  })();

  // ================================================================ trees and hedges with real height near the camera (low flight only)
  // The crowns stand exactly on the flat crowns of the canopy texture and follow the same masks as the ground shader, so they can
  // shrink into the ground with distance without a visible change. Tiles of 256 m are computed on the CPU a few rows per frame.
  const VEG = (() => {
    const SZ = 256, G = 17, HN = 11, F = 8, FH = 12, tiles = new Map(), anc = { x: 0, z: 0, ok: false }, want = [], CW = 36;
    let cls0 = null, ari = null, pt = 9, job = null, dirty = false, two = false, on = false; const L = [{ F, n: 0, den: 1, max: 0, mesh: null, geo: null }, { F: FH, n: 0, den: 1, max: 0, mesh: null, geo: null }]; const lp = { x: 1e9, z: 0 };
    const UV = { tTre: { value: null }, uAO: { value: v3() }, uDen: { value: 1 }, uDen2: { value: 1 } }, mk = new Float32Array(G * G * 6), hg = new Float32Array(HN * HN), rec = new Float32Array(6000 * F), reh = new Float32Array(400 * FH), key = new Float32Array(6000), idx = new Uint16Array(6000);
    const near = () => [220, 320, 420][qual], far = () => [900, 1500, 2100][qual];
    /** four sprites side by side: broad leaf, pine, poplar, shrub. RG = normal in the picture plane, B = light and shade of the foliage, A = cover */
    function atlas() {
      const H = 256, W = H * 4, d = new Uint8Array(W * H * 4), Z = new Float32Array(H * H), r = rng(19), put = [];
      const ball = (c, x, y, R, z) => put.push([c, x, y, R, z]);
      const crown = (c, cx, cy, rx, ry, nb, R0, R1) => { for (let i = 0; i < nb; i++) { const a = r() * 2 * PI, q = Math.sqrt(r()), x = Math.cos(a) * q, y = Math.sin(a) * q, z = Math.sqrt(Math.max(0, 1 - q * q)); ball(c, cx + x * rx, cy + y * ry, lerp(R0, R1, r()) * (1.1 - .35 * q), z * rx * .8); } };
      for (const [x, y, a, b] of [[128, 150, 74, 62], [86, 120, 46, 40], [172, 124, 48, 42], [128, 196, 50, 40]]) crown(0, x, y, a, b, 120, 7, 21); crown(0, 128, 140, 104, 92, 260, 4, 9);
      for (let i = 0; i < 13; i++) { const y = 28 + i * 17, w = 78 * (1 - i / 13.4) + 5; crown(1, 128, y, w, 13, 46, 5, 13); crown(1, 128, y - 5, w * 1.12, 10, 26, 3, 7); }
      for (let i = 0; i < 12; i++) { const y = 26 + i * 18, w = 34 * Math.pow(Math.sin(PI * clamp((i + 1.4) / 14, 0, 1)), .6); crown(2, 128, y, w, 16, 44, 5, 12); }
      for (const [x, y, a, b] of [[128, 92, 92, 74], [70, 74, 54, 56], [188, 76, 52, 58], [120, 140, 60, 46]]) crown(3, x, y, a, b, 100, 7, 20); crown(3, 128, 96, 116, 88, 200, 4, 9);
      const trunk = [[128, 0, 78, 7], [128, 0, 30, 6], [128, 0, 24, 5], [128, 0, 0, 0]];
      for (let c = 0; c < 4; c++) {
        Z.fill(-1e3); const [tx, , th, tw] = trunk[c]; for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { const i = (y * W + c * H + x) * 4; d[i] = d[i + 1] = 128; d[i + 2] = 90; d[i + 3] = 0; if (y < th && Math.abs(x - tx) < tw * (1.25 - .5 * y / th)) { d[i] = 128 + (x - tx) * 12; d[i + 2] = 60; d[i + 3] = 255; Z[y * H + x] = -500; } }
        for (const [k, bx, by, R, bz] of put) { if (k !== c) continue; const sh = .82 + .36 * r(), x0 = Math.max(2, Math.floor(bx - R)), x1 = Math.min(H - 3, Math.ceil(bx + R)), y0 = Math.max(1, Math.floor(by - R)), y1 = Math.min(H - 3, Math.ceil(by + R));
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = (x - bx) / R, dy = (y - by) / R, q = dx * dx + dy * dy, nz = bil(noi, NOIn, x / 90 + c * .3, y / 90); if (q > 1 - .75 * nz) continue; const h = bz + Math.sqrt(1 - q) * R; if (h < Z[y * H + x]) continue; Z[y * H + x] = h; const i = (y * W + c * H + x) * 4, ox = (x - 128) / 128, oy = (y - (c === 3 ? 70 : 130)) / 128;
            d[i] = B8(.5 + .5 * clamp(dx * .5 + ox * .62, -1, 1)); d[i + 1] = B8(.5 + .5 * clamp(dy * .5 + oy * .62, -1, 1)); d[i + 2] = B8(clamp((.34 + .30 * (y / H) + .0030 * h + .16 * dy) * sh * (.82 + .5 * nz), .05, 1)); d[i + 3] = 255; } }
        // colour under the transparent pixels stays green in the smaller mip levels
        for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) { const i = (y * W + c * H + x) * 4; if (!d[i + 3]) { d[i] = B8(.5 + .3 * (x - 128) / 128); d[i + 1] = B8(.5 + .3 * (y - 120) / 128); d[i + 2] = 105; } }
      }
      const t = dataTex(d, W, H, { clamp: 1 }); t.anisotropy = 1; return t;
    }
    const VS = `
attribute vec4 iP, iS; uniform vec3 uAO, uMoonC; uniform float uDen; uniform vec4 mCol, mACol, uCS, uSnow; uniform float uAF, uCSh, uCR, uNight; uniform sampler2D tCol, tACol, tCov, uSky; uniform vec3 uSun; uniform float uCY;
varying vec2 vU; varying vec3 vA, vR, vW; varying vec2 vS; varying float vC, vG;
vec3 ln(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
void main(){
  vec3 c = iP.xyz + uAO; float D = length(c), lim = iS.w * uDen, k = (1. - smoothstep(lim * .78, lim, D)) * smoothstep(3., 9., D);
  if (k < .02) { gl_Position = vec4(0., 0., -9., 1.); return; }
  float h = iP.w * k, w = iS.x * (.55 + .45 * k), sp = floor(iS.y), rn = fract(iS.y); vec3 V = c / D, r = normalize(vec3(-V.z, 0., V.x)), u = cross(r, V);
  float sn = abs(V.y), hh = h * sqrt(1. - sn * sn) + w * sn * .8; vec3 p = c + vec3(0., h * .5, 0.) + r * position.x * w * .5 + u * (position.y * hh * .5) - V * w * .25;
  vU = vec2((position.x * .49 * (rn > .5 ? 1. : -1.) + .5 + sp) * .25, position.y * .5 + .5); vR = r * (rn > .5 ? 1. : -1.); vW = u; vP = p; vS = vec2(fract(iS.z), uSnow.y); vG = step(1., iS.z) * uNight;
  vec3 col = mix(ln(texture2D(tCol, c.xz * mCol.zw + mCol.xy).rgb), ln(texture2D(tACol, c.xz * mACol.zw + mACol.xy).rgb), uAF) * .55; float bL = dot(col, vec3(.3, .59, .11)); vec3 cd = mix(vec3(bL), col, 1.18) * min(1., .075 / max(bL, .001));
  vA = (sp < .5 ? vec3(.036, .056, .018) : sp < 1.5 ? vec3(.022, .040, .017) : sp < 2.5 ? vec3(.034, .052, .017) : vec3(.040, .054, .022)) + cd * .30; vA *= .78 + .5 * rn; vA = mix(vA, vA * vec3(1.35, 1.1, .7), smoothstep(.55, 1., fract(iS.z)));
  vC = 1.; if (uCS.w > 0.) { vec2 q = c.xz + uCS.xy + uSun.xz / max(uSun.y, .12) * max(0., uCSh - c.y - uCY); float a = .62 * texture2D(tCov, q / 65536.).r + .38 * texture2D(tCov, q / 16384. + vec2(.31, .17)).r; vC = 1. - uCS.w * smoothstep(uCS.z + .012, uCS.z + .07, a); }
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
    const FS = `
uniform sampler2D tTre; varying vec2 vU; varying vec3 vA, vR, vW; varying vec2 vS; varying float vC, vG;
void main(){
  vec4 t = texture2D(tTre, vU); float D = length(vP); if (t.a < .5 - .28 * smoothstep(250., 1200., D)) discard; vec3 V = vP / D; vec2 e = t.rg * 2. - 1.;
  vec3 n = normalize(vR * e.x + vW * e.y - V * sqrt(max(.05, 1. - dot(e, e))) + vec3(0., .22, 0.));
  float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, vP.y + uCY)), l = dot(n, uSun), sv = vC * (1. - .97 * oc) * smoothstep(-.02, .06, uSun.y), up = .5 + .5 * n.y; vec3 alb = vA * (.42 + 1.25 * t.b);
  alb = mix(alb, vec3(.72, .76, .83), smoothstep(.42, .75, up * (.6 + .5 * t.b)) * vS.y * .75);
  vec3 c = alb * (uSunC * sv * (max(l * .85 + .15, 0.) + .22 * pow(max(dot(V, uSun), 0.), 3.) * (1. - t.b)) + mix(uAmb, uOvcC * 1.05, oc) * (.45 + .6 * up) * (.55 + .55 * t.b) + vec3(.4, .43, .5) * uFl.w * exp(-length(vP - uFl.xyz) / 9000.));
  c += vA * vec3(.95, .62, .30) * vG * t.b * smoothstep(1.1, .1, vU.y);
  finish(aerial(c, V, D, vP.y + uCY), 1.);
}`;
    const rd = (a, sz, x, z, c) => { const s = a.width, i = ((mod(x, sz) / sz * s) | 0) % s, j = ((mod(z, sz) / sz * s) | 0) % s; return a.data[(j * s + i) * 4 + c] / 255; };
    function readCls(img, w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; }
    const lr = c => c * (c * (c * .305306011 + .682171111) + .012522878);
    const c4 = [0, 0, 0];
    /** land cover (water, built, trees) at a point, bilinear */
    function cover(X, Z, pc) {
      const m = pc ? pc.m.cls : GEO.META.cls, d = pc ? pc.cd : cls0, w = m.w, u = clamp((X - m.x0) / m.mpp, 0, w - 1.01), v = clamp((Z - m.z0) / m.mpp, 0, m.h - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, st = pc ? 4 : 3, k = (j * w + i) * st, q = w * st;
      for (let c = 0; c < 3; c++) c4[c] = ((d[k + c] * (1 - a) + d[k + st + c] * a) * (1 - b) + (d[k + q + c] * (1 - a) + d[k + q + st + c] * a) * b) / 255; return c4;
    }
    const inPatch = (p, X, Z) => { if (!p || !p.cd) return 0; const m = p.m.cls, e = Math.min(X - m.x0, Z - m.z0, m.x0 + m.mpp * m.w - X, m.z0 + m.mpp * m.h - Z) / (m.mpp * m.w); return sstep(0, .07, e); };
    const sorted = (a, n, F) => { const I = idx.subarray(0, n), d = new Float32Array(n * F); I.sort((p, q) => key[p] - key[q]); for (let i = 0; i < n; i++) { const p = I[i] * F, b = i * F; for (let q = 0; q < F; q++) d[b + q] = a[p + q]; } return d; };
    const park = (X, Z) => rd(T.noi.image, 4096, X + 2457.6, Z + 2457.6, 3) * .8 + rd(T.noi.image, 2048, X, Z, 3) * .3 + (rd(T.noi.image, 16384, X, Z, 2) - .5) * .25 > .69;
    /** compute one tile in steps; returns true when finished */
    function build(t1) {
      const J = job, t = J.t, X0 = t.i * SZ, Z0 = t.j * SZ, N1 = T.noi.image, N2 = T.fo.image, FD = T.fld.image;
      while (J.s < HN + G + CW + 3) {
        if (t1 && performance.now() > t1) return false; const s = J.s++;
        if (s < HN) { for (let i = 0; i < HN; i++) hg[s * HN + i] = TER.surf(X0 + i * 25.6, Z0 + s * 25.6); continue; }
        if (s < HN + G) {                              // masks on a 16 m raster
          const j = s - HN; for (let i = 0; i < G; i++) { const X = X0 + i * 16, Z = Z0 + j * 16, k = (j * G + i) * 6, p = J.p, ka = inPatch(p, X, Z), a1 = rd(N1, 2048, X, Z, 3), a2 = rd(N1, 512, X + .37 * 512, Z + .37 * 512, 3), nz = a1 * .55 + a2 * .45 - .5;
            const w1 = a1 - .5 + .5 * (rd(N1, 512, X + .37 * 512, Z + .37 * 512, 2) - .5), w2 = rd(N1, 2048, X, Z, 2) - .5 + .5 * (a2 - .5), r = ka < 1 ? cover(X + w1 * 260, Z + w2 * 260, null) : c4; let wa = r[0], ur = r[1], tr = r[2]; if (ka > 0) { cover(X + w1 * 50, Z + w2 * 50, p); wa = lerp(wa, c4[0], ka); ur = lerp(ur, c4[1], ka); tr = lerp(tr, c4[2], ka); }
            let e = 1e9; if (J.a) e = GEO.footDist(J.a, X, Z); const foot = sstep(0, 700, e) * .55 + sstep(700, 3000, e) * .45, fi = Math.max(ka * .5, 0), sh = lerp(.13, .24, fi), U1 = sstep(.42 - sh, .42 + sh, ur + nz * lerp(.9, .5, fi)) * sstep(.02, .16, ur) * sstep(0, .3, foot), hx = TER.slope2(X, Z, ka > .5 ? p : null), farm = (1 - sstep(.10, .24, hx)) * (1 - U1) * sstep(0, .5, foot);
            mk[k] = wa > .35 ? 0 : sstep(.5 - sh, .5 + sh, tr + nz * lerp(1.25, .7, fi)) * sstep(0, .12, tr) * sstep(.1, .7, foot) * (1 - U1 * .8); mk[k + 1] = wa > .35 ? 0 : (1 - farm) * (1 - U1) * foot * (1 - sstep(.46, .95, hx)); mk[k + 2] = wa > .35 ? 0 : farm * lerp(.80, .32, fi); mk[k + 3] = wa > .35 ? 0 : U1; mk[k + 4] = e < 160 || (J.a && J.a.rwys.some(q => { const ux = (q.x2 - q.x) / q.len, uz = (q.z2 - q.z) / q.len, l = (X - q.x) * ux + (Z - q.z) * uz, o = Math.abs((X - q.x) * -uz + (Z - q.z) * ux); return l < 0 && l > -1700 && o < 90 - l * .06; })) ? 0 : 1; mk[k + 5] = a2; }
          continue;
        }
        const m = GEO.META.col, ar = ari[clamp(((Z0 + 128 - m.z0) / m.mpp / 4) | 0, 0, ari.h - 1) * ari.w + clamp(((X0 + 128 - m.x0) / m.mpp / 4) | 0, 0, ari.w - 1)] / 255, y0 = GEO.dem ? hg[60] : 0, conif = clamp(.30 + sstep(600, 1300, y0) * .5 + (rd(N1, 16384, X0, Z0, 3) - .5) * 1.6 - (Z0 < -150000 ? .15 : 0), .04, .9), RN = near(), RF = far();
        const get = (x, z, c) => { const u = x / 16, v = z / 16, i = Math.min(G - 2, u | 0), j = Math.min(G - 2, v | 0), a = u - i, b = v - j, k = (j * G + i) * 6 + c; return (mk[k] * (1 - a) + mk[k + 6] * a) * (1 - b) + (mk[k + G * 6] * (1 - a) + mk[k + G * 6 + 6] * a) * b; };
        const hy = (x, z) => { const u = x / 25.6, v = z / 25.6, i = Math.min(HN - 2, u | 0), j = Math.min(HN - 2, v | 0), a = u - i, b = v - j, k = j * HN + i; return b >= a ? hg[k] + (hg[k + HN] - hg[k]) * b + (hg[k + HN + 1] - hg[k + HN]) * a : hg[k] + (hg[k + 1] - hg[k]) * a + (hg[k + HN + 1] - hg[k + 1]) * b; };
        const add = (x, z, h, w, sp, r, r2, sparse) => { if (J.n >= 6000) return; const y = hy(x, z); if (y < 1.2) return; const o = J.n * F; rec[o] = X0 + x - anc.x; rec[o + 1] = y - h * .03 - .25; rec[o + 2] = Z0 + z - anc.z; rec[o + 3] = h; rec[o + 4] = w; rec[o + 5] = sp + clamp(r2, 0, .99); rec[o + 6] = Math.min(r, .99) + (J.ub > .35 ? 1 : 0); const L = RN + (RF - RN) * Math.pow(r, sparse ? 1.5 : 4.5); rec[o + 7] = L; key[J.n] = -L; idx[J.n] = J.n; J.n++; };
        if (s < HN + G + CW) {                         // one row of crowns
          const j = s - HN - G; for (let i = 0; i < CW; i++) { const c = j * CW + i, x = (i + CR.px[c]) / CW * SZ, z = (j + CR.py[c]) / CW * SZ; if (x >= SZ || z >= SZ || get(x, z, 4) < .99) continue; const tree = get(x, z, 0), wild = get(x, z, 1), kf = get(x, z, 2), ub = J.ub = get(x, z, 3), ph = CR.ph[c], X = X0 + x, Z = Z0 + z; let tr = tree, k = 0;
            if (wild > .05) { const b = wild * sstep(.54, .80, rd(N2, 1024, X + .43 * 1024, Z + .43 * 1024, 0) * .5 + rd(N1, 512, X + .37 * 512, Z + .37 * 512, 3) * .62) * .9 * (1 - ar * .35); if (b > tr) { tr = b; k = 1; } }
            if (kf > .1) { const q = (rd(FD, 4096, X, Z, 0) * 13) % 1; if (q > .8) { const b = kf * .62 * (1 - ar * .5) * (1 - sstep(.02, .08, rd(FD, 4096, X, Z, 2))); if (b > tr) { tr = b; k = 2; } } }
            if (ub > .1) { const pk = ub * (park(X, Z) ? .55 : .15); if (pk > tr) { tr = pk; k = 3; } } if (ph > tr) continue; const r = hash(c + t.i * 31, t.j * 7 + 5), r2 = hash(c * 3 + t.j, t.i * 13 + 1), R = CR.pr[c] * SZ / CW;
            if (k === 1) add(x, z, R * (.75 + .5 * r2), R * 1.5, 3, r, r2, tr < .4); else if (k === 2) add(x, z, R * (.85 + .2 * r2), R * 1.25, 3, r, r2, false); else { const sp = r2 * 7.3 % 1 < conif ? 1 : 0; add(x, z, R * (sp ? 2.5 : 1.75) * (.8 + .5 * r2), R * (sp ? 1.25 : 1.75), sp, r, r2, k === 3 || tr < .35); } }
          continue;
        }
        J.ub = 0; if (s === HN + G + CW) {                       // hedges and single trees along the borders of the fields
          const st = 4096 / FD.width, nn = SZ / st; for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) { const x = (i + .5) * st, z = (j + .5) * st, b = rd(FD, 4096, X0 + x, Z0 + z, 2) * 255; if (b < 48 || b > 104) continue; const r = hash(i + t.i * 64, j + t.j * 64), kf = get(x, z, 2) * (1 - .62 * ar); if (r > kf * 1.3 * st / 8 + .06 || kf < .06 || get(x, z, 4) < .99) continue; const r2 = hash(j - t.j * 3, i + t.i * 5 + 9), ta = r2 > .90; add(x + (r2 - .5) * 2, z + (hash(i, j + t.i) - .5) * 2, ta ? 7 + r2 * 4 : 2.2 + r2 * 2.6, ta ? 3.4 + r2 * 3.5 : 3.6 + r2 * 2.4, ta ? (r2 > .965 ? 2 : 0) : 3, hash(i * 5 + t.j, j * 3 + t.i), r2 * 9.7 % 1, true); }
          continue;
        }
        if (s === HN + G + CW + 1) { t.d[0] = sorted(rec, J.n, F); t.n[0] = J.n; J.n = 0;     // houses on the plots of the town texture
          for (const h of HS[mod(t.j, 4) * 4 + mod(t.i, 4)]) { const [x, z, w, d, th, hh, q, r2] = h; if (get(x, z, 3) < .5 || get(x, z, 4) < .99 || J.n >= 400 || park(X0 + x, Z0 + z)) continue; const y = Math.min(hy(x, z), hy(clamp(x + 6, 0, 255), z), hy(x, clamp(z + 6, 0, 255))); if (y < 2) continue; const o = J.n * FH, fl = 1 + Math.floor(hh * hh * (q > 2 ? 5 : 3) + .5), k = HS.roofs[q], r = hash((x * 9) | 0, (z * 9) | 0); reh[o] = X0 + x - anc.x; reh[o + 1] = y - .6; reh[o + 2] = Z0 + z - anc.z; reh[o + 3] = fl * 3 + .8; reh[o + 4] = w; reh[o + 5] = d; reh[o + 6] = th; reh[o + 7] = RN + (RF * .8 - RN) * Math.pow(r, 1.5); reh[o + 8] = k[0]; reh[o + 9] = k[1]; reh[o + 10] = k[2]; reh[o + 11] = (q < 3 ? 1 : 0) + clamp(r2, 0, .99); key[J.n] = -reh[o + 7]; idx[J.n] = J.n; J.n++; }
          continue;
        }
        t.d[1] = sorted(reh, J.n, FH); t.n[1] = J.n; t.ready = true; t.p = J.p ? J.p.icao : ''; dirty = true;
      }
      job = null; return true;
    }
    function start(t) { const x = t.i * SZ + SZ / 2, z = t.j * SZ + SZ / 2, a = GEO.near(x, z, 26000), p = PATCH.cur && PATCH.cur.ready && PATCH.cur.cd ? PATCH.cur : null; job = { t, s: 0, n: 0, a: a && Math.hypot(a.x - x, a.z - z) < TER.footR(a) + 3500 ? a : null, p }; }
    /** nearest tile that is missing or was made before the airport imagery arrived */
    function next(RF) {
      const o = V.org, i0 = Math.floor((o.x - RF) / SZ), i1 = Math.floor((o.x + RF) / SZ), j0 = Math.floor((o.z - RF) / SZ), j1 = Math.floor((o.z + RF) / SZ), pn = PATCH.cur && PATCH.cur.cd ? PATCH.cur.icao : ''; let bd = 1e9, bi = 0, bj = 0, bt = null;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot((i + .5) * SZ - o.x, (j + .5) * SZ - o.z); if (d > RF + 100) continue; const t = tiles.get((i + 65536) * 131072 + j + 65536); if (t && t.p === pn) continue; const e = d + (t ? 3000 : 0); if (e < bd) { bd = e; bi = i; bj = j; bt = t; } }
      return bd > 1e8 ? null : bt || { i: bi, j: bj, k: (bi + 65536) * 131072 + bj + 65536, d: [null, null], n: [0, 0], ready: false, p: '' };
    }
    /** choose the instances to draw: every tile is sorted by the distance up to which its trees or houses are shown */
    function pack(l, q) {
      const o = V.org, F = l.F; let n = 0; for (let pass = 0; pass < 4; pass++) { n = 0; let over = false; for (const t of tiles.values()) { if (!t.ready || !t.n[q]) continue; const dx = Math.max(t.i * SZ - o.x, 0, o.x - (t.i + 1) * SZ), dz = Math.max(t.j * SZ - o.z, 0, o.z - (t.j + 1) * SZ), lim = Math.max(0, Math.hypot(dx, dz) - 40) / l.den, d = t.d[q]; let a = 0, b = t.n[q]; while (a < b) { const m = (a + b) >> 1; if (d[m * F + 7] > lim) a = m + 1; else b = m; } if (!a) continue; if (n + a > l.max) { over = true; break; } l.big.set(a === t.n[q] ? d : d.subarray(0, a * F), n * F); n += a; }
        if (over) { l.den *= .86; continue; } if (pass === 0 && n < l.max * .75) l.den = Math.min(1, l.den * 1.05); break; }
      l.n = n; l.geo.instanceCount = n; l.buf.updateRange.count = n * F; l.buf.needsUpdate = true;
    }
    function quad() { return [[-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 1, 2, 0, 2, 3]]; }
    /** unit house: four walls, a hipped roof whose ridge height is 0 for flat roofs. x,z = -1..1, y: 0 foot, 1 eaves, 2 ridge */
    function house() { const p = [], ix = [], c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], k = p.length / 3; p.push(a[0], 0, a[1], b[0], 0, b[1], b[0], 1, b[1], a[0], 1, a[1]); ix.push(k, k + 2, k + 1, k, k + 3, k + 2); } const k = p.length / 3; for (const a of c) p.push(a[0], 1.01, a[1]); p.push(-.45, 2, 0, .45, 2, 0); ix.push(k, k + 4, k + 1, k + 1, k + 4, k + 5, k + 1, k + 5, k + 2, k + 2, k + 5, k + 4, k + 2, k + 4, k + 3, k + 3, k + 4, k); return [p, ix]; }
    function size() {
      L[0].max = [4500, 13000, 20000][qual]; L[1].max = [700, 2400, 5000][qual];
      L.forEach((l, q) => { if (l.geo) l.geo.dispose(); const [p, ix] = q ? house() : quad(), g = l.geo = new THREE.InstancedBufferGeometry(); l.big = new Float32Array(l.max * l.F); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); l.buf = new THREE.InstancedInterleavedBuffer(l.big, l.F, 1); l.buf.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', new THREE.InterleavedBufferAttribute(l.buf, 4, 0)); g.setAttribute('iS', new THREE.InterleavedBufferAttribute(l.buf, 4, 4)); if (q) g.setAttribute('iC', new THREE.InterleavedBufferAttribute(l.buf, 4, 8)); g.instanceCount = 0; l.n = 0; l.den = 1; if (l.mesh) l.mesh.geometry = g; });
      tiles.clear(); job = null; size.q = qual;
    }
    const HVS = `
attribute vec4 iP, iS, iC; uniform vec3 uAO; uniform float uDen2; varying vec4 vI; varying vec3 vQ; varying vec2 vS; varying float vT;
void main(){
  vec3 c = iP.xyz + uAO; float D = length(c), lim = iS.w * uDen2, k = 1. - smoothstep(lim * .82, lim, D); if (k < .02) { gl_Position = vec4(0., 0., -9., 1.); return; }
  float s = sin(iS.z), q = cos(iS.z), hip = step(1., iC.w), sw = step(iS.x, iS.y); vec2 l = position.y > 1.5 && sw > .5 ? position.zx : position.xz, z = l * iS.xy * .5 * (position.y > 1.005 && position.y < 1.5 ? 1. + .05 * hip : 1.);
  vT = position.y; float y = position.y > 1.5 ? iP.w + min(iS.x, iS.y) * .24 * hip : min(position.y, 1.) * iP.w;
  vec3 p = c + vec3(z.x * q - z.y * s, y * k, z.x * s + z.y * q); vQ = vec3(z.x, y, z.y); vI = iC; vS = iS.xy; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
    const HFS = `
varying vec4 vI; varying vec3 vQ; varying vec2 vS; varying float vT; uniform vec4 uSnow; uniform float uNight;
void main(){
  float D = length(vP), rn = fract(vI.w); vec3 V = vP / D, n = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(n, V) > 0.) n = -n; vec3 alb, em = vec3(0.);
  if (n.y > .35 && vT > .99) { alb = vI.rgb * (.92 + .16 * rn); alb *= 1. - .16 * step(.5, fract(vQ.y * 2.2)) * step(1., vI.w) * (1. - smoothstep(120., 400., D)); alb = mix(alb, vec3(.76, .79, .85), uSnow.y * .85); }
  else {
    alb = mix(vec3(.62, .55, .44), vec3(.66, .63, .58), fract(rn * 7.)); alb = mix(alb, vec3(.58, .43, .31), step(.75, fract(rn * 13.)) * .8); float along = abs(abs(vQ.x) - vS.x * .5) < .06 ? vQ.z : vQ.x;
    vec2 g = vec2(along / 2.9 + .5, (vQ.y - .8) / 3.), f = fract(g); float ww = step(.28, f.x) * step(f.x, .72) * step(.3, f.y) * step(f.y, .78) * step(.8, vQ.y), fr = 1. - smoothstep(250., 700., D); alb = mix(alb, vec3(.05, .06, .07), ww * mix(.35, .85, fr)); alb *= .72 + .28 * smoothstep(0., 3., vQ.y);
    float on = step(.62, hash2(floor(g) + floor(rn * 97.))); em = vec3(1., .66, .30) * ww * on * uNight * 1.1;
  }
  float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, vP.y + uCY)), sv = (1. - .97 * oc) * smoothstep(-.02, .06, uSun.y), up = .5 + .5 * n.y;
  vec3 am = mix(uAmb, uOvcC * 1.05, oc), c = alb * (uSunC * sv * (max(dot(n, uSun), 0.) + .10 * max(uSun.y, 0.)) + am * (.40 + .60 * up) + vec3(.4, .43, .5) * uFl.w * exp(-length(vP - uFl.xyz) / 9000.) + vec3(.30, .17, .07) * uNight * (1. - up * .7) * .35) + em;
  finish(aerial(c, V, D, vP.y + uCY), 1.);
}`;
    return {
      get n() { return L[0].mesh && L[0].mesh.visible ? [L[0].n, L[1].n] : 0; }, get tiles() { return tiles.size; }, readCls,
      init(col, cls) {
        if (R.capabilities.maxVertexTextures < 4) return; const m = GEO.META.cls, p = readCls(cls, m.w, m.h), w = GEO.META.col.w >> 2, h = GEO.META.col.h >> 2, q = readCls(col, w, h); cls0 = new Uint8Array(m.w * m.h * 3); for (let i = 0, k = 0; i < p.length; i += 4) { cls0[k++] = p[i]; cls0[k++] = p[i + 1]; cls0[k++] = p[i + 2]; }
        ari = new Uint8Array(w * h); ari.w = w; ari.h = h; for (let i = 0; i < w * h; i++) ari[i] = B8((lr(q[i * 4] / 255) - lr(q[i * 4 + 1] / 255) * .92) * 5.5);
        UV.tTre.value = atlas(); const uT = TER.UT, uni = Object.assign({}, UV); for (const k of ['mCol', 'mACol', 'uCS', 'uSnow', 'uAF', 'uCSh', 'uCR', 'uNight', 'tCol', 'tACol', 'tCov']) uni[k] = uT[k]; size(); const add = (l, m) => { l.mesh = new THREE.Mesh(l.geo, m); l.mesh.frustumCulled = false; l.mesh.renderOrder = -5; l.mesh.visible = false; V.scene.add(l.mesh); }; add(L[0], mat(VS, FS, uni, { side: THREE.DoubleSide })); add(L[1], mat(HVS, HFS, { uAO: UV.uAO, uDen2: UV.uDen2, uSnow: uT.uSnow, uNight: uT.uNight }, { side: THREE.DoubleSide, extensions: { derivatives: true } })); on = true;
      },
      /** t: ms that may be spent on new tiles */
      update(dt, ms) {
        if (!on) return; if (size.q !== qual) size(); const o = V.org, agl = o.y - Math.max(0, st.gy), RF = far(), vis = agl < RF * .75 && U.uIn.value < .01; if (!vis) { L[0].mesh.visible = L[1].mesh.visible = false; if (agl > RF * 2 && tiles.size) { tiles.clear(); job = null; L[0].n = L[1].n = 0; } return; }
        if (!anc.ok || Math.abs(o.x - anc.x) > 12000 || Math.abs(o.z - anc.z) > 12000) { anc.x = Math.round(o.x); anc.z = Math.round(o.z); anc.ok = true; tiles.clear(); job = null; L[0].n = L[1].n = 0; }
        pt += dt; const end = performance.now() + ms; let b = job ? null : next(RF);
        while (job || b) { if (!job) { tiles.set(b.k, b); start(b); } if (!build(end) || performance.now() > end) break; b = next(RF); }
        if (two) { two = false; pack(L[1], 1); UV.uDen2.value = L[1].den; }     // one buffer a frame
        else if ((dirty && pt > .3) || Math.hypot(o.x - lp.x, o.z - lp.z) > 40) { pt = 0; two = true; for (const [k, t] of tiles) if (Math.hypot((t.i + .5) * SZ - o.x, (t.j + .5) * SZ - o.z) > RF + 700 && !(job && job.t === t)) tiles.delete(k); pack(L[0], 0); UV.uDen.value = L[0].den; dirty = false; lp.x = o.x; lp.z = o.z; }
        UV.uAO.value.set(anc.x - o.x, -o.y, anc.z - o.z); for (const l of L) l.mesh.visible = l.n > 0;
      },
      dispose() { for (const l of L) { if (l.mesh) V.scene.remove(l.mesh); if (l.geo) l.geo.dispose(); l.mesh = l.geo = null; } tiles.clear(); on = false; job = null; }
    };
  })();

  // ================================================================ sky dome, sun, moon, stars
  const DOME = (() => {
    let m = null, st = null; const UD = { uIP: { value: new THREE.Matrix4() }, uStar: { value: 0 }, uMW: { value: new THREE.Matrix3() }, uMph: { value: 1 }, tNoi: { value: null } };
    // brightest stars: right ascension (h), declination (deg), magnitude
    const CAT = [6.752, -16.7, -1.46, 6.399, -52.7, -.74, 14.261, 19.18, -.05, 18.616, 38.78, .03, 5.278, 46, .08, 5.242, -8.2, .13, 7.655, 5.22, .34, 5.919, 7.41, .5, 19.846, 8.87, .76, 4.599, 16.51, .86, 13.42, -11.16, .97, 16.49, -26.43, 1.0, 7.755, 28.03, 1.14, 22.961, -29.62, 1.16, 20.69, 45.28, 1.25, 10.139, 11.97, 1.4, 7.577, 31.89, 1.58, 5.418, 6.35, 1.64, 5.438, 28.61, 1.65, 5.603, -1.2, 1.7, 5.679, -1.94, 1.75, 5.533, -.3, 2.2, 5.796, -9.67, 2.06, 11.062, 61.75, 1.79, 11.031, 56.38, 2.37, 11.897, 53.69, 2.44, 12.257, 57.03, 3.31, 12.9, 55.96, 1.77, 13.399, 54.93, 2.23, 13.792, 49.31, 1.86, 2.53, 89.26, 1.98, 14.845, 74.16, 2.08, 15.345, 71.83, 3.0, .675, 56.54, 2.24, .153, 59.15, 2.27, .945, 60.72, 2.47, 1.43, 60.24, 2.68, 1.906, 63.67, 3.38, 3.405, 49.86, 1.8, 3.136, 40.96, 2.1, 2.12, 23.46, 2.0, 1.162, 35.62, 2.05, .14, 29.09, 2.06, 23.063, 15.2, 2.48, 23.079, 28.08, 2.42, .22, 15.18, 2.83, 15.578, 26.71, 2.23, 20.37, 40.26, 2.2, 19.512, 27.96, 3.1, 20.77, 33.97, 2.46, 19.75, 45.13, 2.87, 3.79, 24.1, 2.87, 3.77, 24.05, 3.6, 3.82, 24.05, 3.6, 3.75, 24.3, 3.7, 17.56, -37.1, 1.62, 18.403, -34.38, 1.85, 18.921, -26.3, 2.02, 17.582, 12.56, 2.07, 9.46, -8.66, 1.98, 11.817, 14.57, 2.13, 10.333, 19.84, 2.28, 17.943, 51.49, 2.23, 6.629, 16.4, 1.93, 8.745, -54.7, 1.95, 8.16, -47.34, 1.78];
    const eq = (ra, de) => { const a = ra * PI / 12, d = de * D2R; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; };
    return {
      UD,
      init() {
        UD.tNoi.value = T.noi; const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
        m = new THREE.Mesh(g, mat('uniform mat4 uIP;\nvoid main(){ vec4 p = uIP * vec4(position.xy, 1., 1.); vP = p.xyz / p.w; gl_Position = vec4(position.xy, .999999, 1.); }', `
uniform vec3 uSunT, uSunR, uMoon, uMoonC; uniform float uStar, uMph; uniform mat3 uMW; uniform sampler2D tNoi;
void main(){
  vec3 d = normalize(vP), c = skyL(d);
  if (uStar > .01) { vec3 e = d * uMW; float b = dot(e, vec3(-.868, -.198, .456)), a = atan(dot(e, vec3(-.055, -.873, -.484)), dot(e, vec3(.494, -.445, .747)));   // Milky Way in galactic coordinates
    float n = texture2D(tNoi, vec2(a * .32, b * .8)).a, n2 = texture2D(tNoi, vec2(a * .9 + .3, b * 2.2)).a; c += vec3(.55, .62, .8) * .05 * uStar * exp(-b * b * 26.) * (.35 + .65 * cos(a) * .5 + .3) * smoothstep(.15, .85, n * .6 + n2 * .5) * smoothstep(0., .35, d.y); }
  float s = dot(d, uSunT), an = acos(clamp(s, -1., 1.));
  float up = smoothstep(uElH - .012, uElH + .004, asin(clamp(d.y, -1., 1.)));
  vec3 sun = uSunR * (exp(-an * 26.) * .10 + exp(-an * 90.) * .5 + exp(-an * 420.) * 3.) + uSunR * 26. * (1. - smoothstep(.0052, .0066, an)); c += sun * up;
  float mo = dot(d, uMoon); if (mo > .9996) { vec3 r = normalize(cross(uMoon, vec3(0., 1., .001))), u = cross(r, uMoon); vec2 q = vec2(dot(d, r), dot(d, u)) / .0082; float l = dot(q, q); if (l < 1.) { vec3 n = -uMoon * sqrt(1. - l) + r * q.x + u * q.y; float lit = smoothstep(-.03, .22, dot(n, uSunT)); float mar = texture2D(tNoi, q * .16 + .2).a; c = mix(c, vec3(1., .97, .9) * (.02 + lit * (.55 + .75 * smoothstep(.3, .62, mar))) + c * .5, up * (1. - smoothstep(.9, 1., l)) * sat(uMoonC.r * 60. + .15)); } }
  c += uMoonC * exp(-acos(clamp(mo, -1., 1.)) * 14.) * .55 * up;
  c += vec3(.5, .6, .9) * uFl.w * .10 * (1. + 2. * max(dot(d, normalize(uFl.xyz + vec3(0., 1., 0.))), 0.));
  c = mix(c, ovcL(d), uOvc * .92);
  // haze layer below the cloud base or the fog in which we stand
  float y1 = uHz.w + uHz.y; if (uCY < y1) { float T = exp(-uHz.z * (lowF(y1) - lowF(uCY)) / max(d.y, .004)); T *= smoothstep(-.02, .004, d.y); c = c * T + lowC(d) * (1. - T); }
  c = mix(c, uInC, sat(uIn * 400.) * (1. - exp(-uIn * 6000.)));
  finish(c, 1.);
}`, UD, { depthWrite: false })); m.frustumCulled = false; m.renderOrder = 1000; V.scene.add(m);
        const n = 2400, r = rng(77), p = [], s = []; for (let i = 0; i < CAT.length; i += 3) { const e = eq(CAT[i], CAT[i + 1]); p.push(...e); s.push(CAT[i + 2], .5 + .5 * Math.sin(i)); } for (let i = 0; i < n; i++) { const z = r() * 2 - 1, a = r() * 2 * PI, q = Math.sqrt(1 - z * z); p.push(q * Math.cos(a), q * Math.sin(a), z); s.push(2.6 + 3.2 * Math.pow(r(), .45), r()); }
        const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); sg.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 2));
        st = new THREE.Points(sg, mat(`uniform mat3 uMW; uniform float uStar, uPx, uT; attribute vec2 aS; varying vec3 vC;
void main(){ vec3 d = uMW * position; vP = d; float f = pow(2.512, 2. - aS.x), h = clamp(d.y, 0., 1.), ext = exp(-.22 / max(h, .03)); float tw = 1. + .35 * sin(uT * (6. + aS.y * 7.) + aS.y * 90.) * (1. - h);
  float b = f * ext * tw * uStar; gl_PointSize = d.y < 0. ? 0. : uPx * clamp(1.7 + 1.3 * sqrt(b), 1.7, 6.); vC = mix(vec3(1., .82, .62), vec3(.72, .84, 1.), aS.y) * min(b * 2.6, 3.); gl_Position = projectionMatrix * vec4((viewMatrix * vec4(d, 0.)).xyz * 1000., 1.); gl_Position.z = gl_Position.w * .99999; }`,
          'varying vec3 vC; uniform float uSee;\nvoid main(){ vec2 q = gl_PointCoord * 2. - 1.; float a = exp(-dot(q, q) * 3.2) * uSee; if (a < .02 || vP.y < 0.) discard; gl_FragColor = vec4(vC * a, 1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}', Object.assign({ uPx: { value: 1 }, uSee: { value: 1 } }, UD), { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); st.frustumCulled = false; st.renderOrder = -40; V.scene.add(st); UD.stars = st;
      },
      update() { const c = V.cam; UD.uIP.value.copy(c.projectionMatrix).invert(); const e = UD.uIP.value, r = tmpM.extractRotation(c.matrixWorld); e.premultiply(r); st.visible = UD.uStar.value > .01 && U.uOvc.value < .97 && U.uIn.value < .003; if (st.visible) { st.material.uniforms.uPx.value = V.px || 1; st.material.uniforms.uSee.value = (1 - U.uOvc.value) * Math.exp(-U.uIn.value * 2000 - lowOD); } },
      dispose() { V.scene.remove(m); V.scene.remove(st); }
    };
  })();
  const tmpM = new THREE.Matrix4(); let lowOD = 0;

  // ================================================================ clouds
  const CL = (() => {
    // one record per kind; everything eases towards WX.cl so that weather may change at any time
    const LY = {}; for (const k of ['cu', 'st', 'cb', 'ci']) LY[k] = { k, a: 0, base: 1500, top: 2500, cov: 0 };
    const off = { x: 0, z: 0 }; let puffs = null, geo = null, sheet = null, cirrus = null, pt = 9; const ax = { x: 0, y: 0, z: 0 }, last = { x: 1e9, y: 0, z: 0, key: '' };
    const MAXP = 4200, iP = new Float32Array(MAXP * 4), iA = new Float32Array(MAXP * 4), iN = new Float32Array(MAXP * 4), raw = new Float32Array(MAXP * 13), ord = new Uint16Array(MAXP), key = new Float32Array(MAXP); let nP = 0; const nearP = []; let bufs = [];
    const UP = { tPuff: { value: null }, uPO: { value: v3() }, uDark: { value: 0 }, uFar: { value: 40000 } };
    const US = () => ({ tCov: { value: T.cov }, tNoi: { value: T.noi }, tN: { value: T.nor }, mN: TER.UT.mN, uL: { value: new THREE.Vector4() }, uM: { value: new THREE.Vector4() }, uCO: { value: new THREE.Vector2() } });
    const SVS = `
uniform sampler2D tCov, tNoi; uniform vec4 uL, uM; uniform vec2 uCO, uOW; varying float vH;
void main(){ vec3 p = position; vec2 q = p.xz + uCO; float D = length(p.xz), h = 0.;
  if (uM.y > .5) { float c = .62 * texture2D(tCov, q / 65536.).r + .38 * texture2D(tCov, q / 16384. + vec2(.31, .17)).r, b = 1. - texture2D(tNoi, q / 8192.).b; h = ((c - .5) * 1.5 + (b - .5) * .55 * exp(-D / 30000.)) * uL.w; }
  vH = h; p.y = uL.x + h; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const SFS = `
uniform sampler2D tCov, tNoi, tN; uniform vec4 uL, uM, mN; uniform vec2 uCO; varying float vH;
void main(){
  float D = length(vP); vec3 V = vP / D; vec2 q = vP.xz + uCO; float yy = vP.y + uCY; vec4 a = texture2D(tCov, q / 65536.), b = texture2D(tCov, q / 16384. + vec2(.31, .17)); float c = .62 * a.r + .38 * b.r, al; vec3 col;
  if (uM.y < -.5) {                                    // cirrus
    vec2 r = q / 65536.; float s = texture2D(tCov, vec2(r.x * 1.0 + r.y, (r.y - r.x) * 3.)).a, t = texture2D(tCov, vec2((r.x + r.y) * 4., (r.y - r.x) * 9.) + s * .06).a, m = smoothstep(uL.z - .12, uL.z + .22, c);
    al = m * smoothstep(.36, .82, s * .62 + t * .42) * uL.y * .75; float f = max(dot(V, uSun), 0.); col = uSunC * (.34 + .5 * f * f * f * f) + uAmb * .75; al *= smoothstep(.0, .06, abs(V.y));
  } else {
    float cv = smoothstep(uL.z - .02, uL.z + .05, c); al = uL.y * cv; vec4 n1 = texture2D(tNoi, q / 8192.), n2 = texture2D(tNoi, q / 2048. + .2);
    if (uM.y > .5) {                                   // seen from above: a lumpy sea of clouds
      float f1 = exp(-D / 60000.), f2 = exp(-D / 16000.); vec2 g = (a.gb - .5) * .62 * .05 * uL.w * .11 + (b.gb - .5) * .38 * .2 * uL.w * .11 - (n1.rg - .5) * .85 * f1 - (n2.rg - .5) * .6 * f2;
      vec3 n = normalize(vec3(-g.x, 1., -g.y)); float l = dot(n, uSun), w = sat(l * .62 + .38), crev = mix(.62, 1.06, sat((1. - n1.b) * .8 + (1. - n2.b) * .35 * f2 + .12));
      float hv = .62 * texture2D(tCov, (q + uSunH * 2600.) / 65536.).r + .38 * texture2D(tCov, (q + uSunH * 2600.) / 16384. + vec2(.31, .17)).r, sd = sat(1. - max(0., (hv - c) * uL.w * 2.2 / 2600. - uSun.y * .35) * 3.2);
      col = uSunC * (w * w * .78 + .04) * sd * smoothstep(-.06, .10, uSun.y) * crev + uAmb * (.95 * crev); float f = max(dot(V, uSun), 0.); col += uSunC * .16 * f * f * f * sd;
    } else {                                           // from below
      float t = c - uL.z, lum = .80 + .55 * (n1.a - .5) + .32 * (n2.a - .5) * exp(-D / 9000.) - smoothstep(.0, .35, t) * .24; col = uOvcC * lum * uM.z; col *= 1. + (n1.a + a.a - 1.) * (1. - uM.z) * 3. * (1. - uM.y); float thin = (1. - cv) ; col += (uSunC * .5 + uAmb * .4) * thin * .7;
      float f = max(dot(V, uSun), 0.); col += uSunC * .10 * f * f * f * f * f * f * (1. - uM.w);
    }
    al *= smoothstep(40., 700., D);
    float ht = texture2D(tN, vP.xz * mN.zw + mN.xy).b * 5200.; al *= smoothstep(-60., 260., yy - ht + (uM.y > .5 ? 120. : 0.));
  }
  col += vec3(.7, .76, 1.) * uFl.w * (exp(-length(vP - uFl.xyz) / 3000.) * 1.3 + .02);
  col = aerial(col, V, D, yy); if (al < .004) discard; finish(col, al);
}`;
    const PVS = `
attribute vec4 iP, iA, iN; uniform vec3 uPO; uniform float uFar; varying vec2 vU, vQ; varying vec4 vA; varying vec3 vN; varying float vB; varying vec2 vR; varying vec3 vRi, vUp;
void main(){ vec3 c = iP.xyz + uPO; float D = length(c); vec3 V = c / D; vec3 r = normalize(cross(V, vec3(0., 1., 0.001))), u = cross(r, V); float s = sin(iA.y), k = cos(iA.y); vec2 q = position.xy; vec2 e = vec2(q.x * k - q.y * s, q.x * s + q.y * k);
  vec3 p = c + (r * e.x + u * e.y) * iP.w; float t = floor(iA.z); vQ = q; vU = (q * .492 + .5 + vec2(mod(t, 2.), floor(t / 2.))) * .5; vR = vec2(k, s); vRi = r; vUp = u;
  float lim = min(iA.w, uFar); vA = vec4(iA.x * (1. - smoothstep(lim * .72, lim, D)) * smoothstep(.45, 1.5, D / iP.w), fract(iA.z), iP.w, D); vN = iN.xyz; vB = p.y - (iN.w + uPO.y); vP = p; p.y -= curve(p.xz);
  gl_Position = vA.x < .004 ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const PFS = `
uniform sampler2D tPuff; uniform float uDark; varying vec2 vU, vQ; varying vec4 vA; varying vec3 vN; varying float vB; varying vec2 vR; varying vec3 vRi, vUp;
void main(){
  vec4 t = texture2D(tPuff, vU); float al = t.a * vA.x * smoothstep(-.04, .30, vB / vA.z); if (al < .006) discard;
  vec2 e = t.rg * 2. - 1.; e = vec2(e.x * vR.x - e.y * vR.y, e.x * vR.y + e.y * vR.x); float D = length(vP); vec3 V = vP / D; vec3 n = normalize(vRi * e.x + vUp * e.y - V * .45); n = normalize(n * .75 + vN);
  float l = dot(n, uSun), w = sat(l * .50 + .50), h = vA.y, f = max(dot(V, uSun), 0.); float up = smoothstep(uLay.x, uLay.y, vP.y + uCY), oc = uLay.z * (1. - up);
  vec3 s = uSunC * (1. - .96 * oc), c = s * (w * w * (.55 + .5 * t.b) * mix(.50, 1.05, h) + .04);
  c += s * f * f * f * f * (.10 + .75 * (1. - t.a)) * .55 + mix(uAmb, uOvcC, oc) * mix(.60, 1.02, h) * (.74 + .3 * n.y) * (.85 + .2 * t.b);
  c *= 1. - uDark * (1. - h * .75) * .62; float fl = length(vP - uFl.xyz); c += vec3(.72, .78, 1.) * uFl.w * (exp(-fl / 1800.) * 5. + exp(-fl / 6000.) * .7);
  c = aerial(c, V, D, vP.y + uCY); finish(c, al);
}`;
    function radial(ns, nr, r1) { const p = [0, 0, 0], ix = []; for (let i = 1; i <= nr; i++) { const r = 150 * (Math.pow(r1 / 150 + 1, i / nr) - 1) + 60 * i; for (let k = 0; k < ns; k++) { const a = (k + (i & 1) * .5) / ns * 2 * PI; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let k = 0; k < ns; k++) ix.push(0, 1 + (k + 1) % ns, 1 + k); for (let i = 0; i < nr - 1; i++) for (let k = 0; k < ns; k++) { const a = 1 + i * ns + k, b = 1 + i * ns + (k + 1) % ns, c = a + ns, d = b + ns; ix.push(a, b, c, b, d, c); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }

    const fcu = () => [26000, 38000, 48000][qual] * (V.org.y > 6000 ? 1.25 : 1);
    /** fill the instance list: cumulus field, towers of a thunderstorm, lumps on top of a cloud sheet */
    function gather() {
      const o = V.org, cx = o.x + off.x, cz = o.z + off.z; let n = 0; nearP.length = 0; ax.x = Math.round(o.x); ax.z = Math.round(o.z); ax.y = 0;
      const add = (x, y, z, r, a, nx, ny, nz, hf, far, base, s, soft) => { if (n >= MAXP) return; const X = x - cx, Z = z - cz, d = Math.hypot(X, y - o.y, Z); if (d > far) return; const wx = x - off.x, wz = z - off.z; if (soft) { const g = GEO.sample(GEO.dem, wx, wz); a *= sstep(-.35 * r, .45 * r, y - g); if (a < .02) return; }
        const k = n * 13; raw[k] = wx - ax.x; raw[k + 1] = y; raw[k + 2] = wz - ax.z; raw[k + 3] = r; raw[k + 4] = a; raw[k + 5] = s * 6.283; raw[k + 6] = ((s * 97) & 3) + clamp(hf, 0, .98); raw[k + 7] = far; raw[k + 8] = nx; raw[k + 9] = ny; raw[k + 10] = nz; raw[k + 11] = base; key[n] = d; ord[n] = n; n++; if (d < r * 2.5) nearP.push([wx, y, wz, r, a]); };
      const cu = LY.cu; if (cu.a * cu.cov > .01) {
        const G = 1700, far = fcu(), th = covTh(cu.cov), i0 = Math.floor((cx - far) / G), i1 = Math.ceil((cx + far) / G), j0 = Math.floor((cz - far) / G), j1 = Math.ceil((cz + far) / G), H = cu.top - cu.base;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h1 = hash(i, j), x = (i + .5 + (h1 - .5) * .8) * G, z = (j + .5 + (hash(i, j + 555) - .5) * .8) * G, dd = Math.hypot(x - cx, z - cz); if (dd > far) continue; const s0 = (covAt(x, z) - th) / .16; if (s0 < 0) continue; const s = clamp(.25 + s0, .25, 1) * (.72 + .5 * hash(i + 9, j)), Rr = 330 + 760 * s, Hc = Math.max(220, H * (.22 + .78 * s)), gr = GEO.sample(GEO.dem, x - off.x, z - off.z), b = Math.max(cu.base, gr + 420) + (h1 - .5) * 90, few = hash(i * 3 + 1, j * 5 + 2) > .5, lim = few ? Math.min(far, 25000) : far; if (dd > lim) continue;
          const nb = dd < 9000 ? 14 : dd < 19000 ? 8 : 4, a0 = h1 * 47; for (let q = 0; q < nb; q++) { const u = hash(i * 7 + q, j * 13 + 3), v = hash(i * 5 + q * 11, j + 77), w = hash(i + q * 3, j * 3 + 31), big = q < 4, an = big ? a0 + q * 2.3 + u : u * 6.283, hf = big ? [.34, .20, .30, .52][q] : Math.pow(v, 1.15), rad = Rr * (big ? [.12, .78, .66, .40][q] * (.75 + .5 * v) : (.25 + .75 * Math.sqrt(w)) * (1 - hf * .62)), rr = big ? Rr * [.70, .50, .56, .46][q] * (.85 + .3 * w) : Rr * (.30 + .28 * u) * (1.1 - hf * .35), y = b + Math.max(rr * .35, hf * Hc - rr * .15); add(x + Math.cos(an) * rad, y, z + Math.sin(an) * rad, rr, cu.a * (big ? .97 : .92), Math.cos(an) * rad / Rr * .9, (hf - .30) * 1.0, Math.sin(an) * rad / Rr * .9, hf * Math.min(1, Hc / 700), q < 4 ? lim : q < 8 ? 19500 : 9500, b, w); } }
      }
      const cb = LY.cb, seen = 1 - sstep(.5, .9, cb.cov) * (1 - sstep(cb.base - 100, cb.base + 900, o.y)); if (cb.a * seen > .02) { const G = 15000, far = 85000, top = Math.max(cb.top, cb.base + 5000) + 3200; const i0 = Math.floor((cx - far) / G), i1 = Math.ceil((cx + far) / G), j0 = Math.floor((cz - far) / G), j1 = Math.ceil((cz + far) / G);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (hash(i + 3, j + 8) > .62) continue; const x = (i + .2 + .6 * hash(i, j)) * G, z = (j + .2 + .6 * hash(j, i)) * G, dd = Math.hypot(x - cx, z - cz); if (dd > far) continue; const sc = .7 + .5 * hash(i, j + 4), g0 = GEO.sample(GEO.dem, x - off.x, z - off.z), b = Math.max(cb.base, g0 + 500), Hc = (top - b) * sc, nb = dd < 32000 ? 96 : 44, Rr = 3300 * sc, L = 7;
          for (let q = 0; q < nb; q++) { const u = hash(i * 7 + q, j * 13), v = hash(i + q * 3, j * 3 + 1), w = hash(i + q * 5, j * 7 + 9); let px, pz, y, rr, hf, nx, nz, al = .95; const l = q % 5 < 2 ? 0 : q % L, la = l * 2.4 + hash(i, j + l) * 1.5, anv = q % 6 === 5;
            if (anv) { const a = u * 6.283, d = Rr * (.3 + 1.9 * Math.sqrt(v)); px = Math.cos(a) * d + Rr * .7; pz = Math.sin(a) * d; y = b + Hc * (.95 + .07 * w); rr = Rr * (.42 + .3 * w); hf = .9; nx = Math.cos(a) * .5; nz = Math.sin(a) * .5; al = .5; }
            else { const lh = l === 0 ? 1 : .28 + .5 * hash(i * 3 + l, j), ld = l === 0 ? 0 : Rr * (.75 + .5 * hash(i + l, j * 3)), t = Math.pow(v, .9), lr = Rr * (l === 0 ? .85 : .62) * (1.05 - .55 * t + .12 * Math.sin(t * 11 + l)), a = u * 6.283; px = Math.cos(la) * ld * (1 - t * .35) + Math.cos(a) * lr * (.35 + .6 * w); pz = Math.sin(la) * ld * (1 - t * .35) + Math.sin(a) * lr * (.35 + .6 * w); y = b + 300 + Hc * lh * t; rr = lr * (.52 + .22 * u); hf = clamp(t * (.45 + .55 * lh) + .12, 0, .98); nx = Math.cos(a) * .8 + Math.cos(la) * .3; nz = Math.sin(a) * .8 + Math.sin(la) * .3; }
            add(x + px, y, z + pz, rr, cb.a * al * seen, nx, anv ? .5 : (hf - .2) * .9, nz, hf, far, b, w); } } }
      const sh = main(); if (sh && sh.a * sstep(.5, .9, sh.cov) > .02) { const top = sheetTop(sh), dy = Math.abs(o.y - top); if (dy < 2600) { const G = 950, far = 7000, th = covTh(sh.cov), i0 = Math.floor((cx - far) / G), i1 = Math.ceil((cx + far) / G), j0 = Math.floor((cz - far) / G), j1 = Math.ceil((cz + far) / G), amp = lump(sh); if (o.y > top - 300) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h1 = hash(i, j), x = (i + h1) * G, z = (j + hash(i, j + 55)) * G, c = covAt(x, z); if (c < th + .02) continue; const y = top + (c - .5) * 1.5 * amp - 60, r = 330 + 330 * hash(i, j + 9); add(x, y, z, r, sh.a * .85, 0, .75, 0, .8 + .18 * h1, far * (.7 + .3 * h1), y - r, h1, 1); } } }
      nP = n; const L = ord.subarray(0, n); L.sort((a, b) => key[b] - key[a]);
      for (let i = 0; i < n; i++) { const k = L[i] * 13, m = i * 4; iP[m] = raw[k]; iP[m + 1] = raw[k + 1]; iP[m + 2] = raw[k + 2]; iP[m + 3] = raw[k + 3]; iA[m] = raw[k + 4]; iA[m + 1] = raw[k + 5]; iA[m + 2] = raw[k + 6]; iA[m + 3] = raw[k + 7]; iN[m] = raw[k + 8]; iN[m + 1] = raw[k + 9]; iN[m + 2] = raw[k + 10]; iN[m + 3] = raw[k + 11]; }
      geo.instanceCount = n; for (const b of bufs) { b.updateRange.count = n * 4; b.needsUpdate = true; } puffs.visible = n > 0; last.x = o.x; last.y = o.y; last.z = o.z;
    }
    const main = () => LY.cb.a > .02 && LY.cb.a * LY.cb.cov > LY.st.a * LY.st.cov ? LY.cb : LY.st.a > .01 ? LY.st : null, sheetTop = s => s.k === 'cb' ? s.base + Math.max(1500, (s.top - s.base) * .42) : s.top, lump = s => clamp((sheetTop(s) - s.base) * .42, 60, 620);
    return {
      LY, off, main, sheetTop, lump, get n() { return nP; },
      init() {
        UP.tPuff.value = T.puff; geo = keep(new THREE.InstancedBufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); bufs = [iP, iA, iN].map(a => new THREE.InstancedBufferAttribute(a, 4)); bufs.forEach((b, i) => { b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(['iP', 'iA', 'iN'][i], b); }); geo.instanceCount = 0;
        puffs = new THREE.Mesh(geo, mat(PVS, PFS, UP, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); puffs.frustumCulled = false; puffs.renderOrder = -15; V.scene.add(puffs);
        const g = radial(96, 60, 250000); const mk = ro => { const m = new THREE.Mesh(g, mat(SVS, SFS, US(), { transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = ro; m.visible = false; V.scene.add(m); return m; }; sheet = mk(-20); cirrus = mk(-22);
      },
      /** ease the layers towards WX.cl; wind drift; returns immersion 0..1 of the camera */
      update(dt, snap) {
        const tg = { cu: null, st: null, cb: null, ci: null }; for (const c of WX.cl) { const t = tg[c.k] || (tg[c.k] = { w: 0, base: 0, top: 0, cov: 0 }); t.w += c.cov; t.base += c.base * c.cov; t.top += c.top * c.cov; t.cov = Math.max(t.cov, c.cov); }
        const k = snap ? 1 : 1 - Math.exp(-dt / 2.5); let chg = 0; for (const n in LY) { const l = LY[n], t = tg[n]; const want = t ? 1 : 0; if (t && l.a < .02) { l.base = t.base / t.w; l.top = t.top / t.w; l.cov = t.cov; } const a0 = l.a; l.a = snap ? want : approach(l.a, want, dt / 5); if (t) { l.base = lerp(l.base, t.base / t.w, k); l.top = lerp(l.top, t.top / t.w, k); chg += Math.abs(l.cov - t.cov); l.cov = lerp(l.cov, t.cov, k); } chg += Math.abs(l.a - a0); }
        const w = WX.at(1500, tmpW), o = V.org; off.x = mod(off.x - w.wx * dt * 1.3 + P * 8, P * 16) - P * 8; off.z = mod(off.z - w.wz * dt * 1.3 + P * 8, P * 16) - P * 8;
        pt += dt; const mv = Math.hypot(o.x - last.x, o.y - last.y, o.z - last.z); if (snap || (pt > .25 && (mv > 260 || chg > .002)) || pt > 4 || mv > 3000) { pt = 0; gather(); }
        UP.uPO.value.set(ax.x - o.x, -o.y, ax.z - o.z); UP.uDark.value = lerp(UP.uDark.value, WX.th ? .85 : WX.rain * .4, k); UP.uFar.value = LY.cb.a > .02 ? 85000 : fcu(); TER.UT.uCR.value = fcu();
        let im = 0; for (const p of nearP) { const d = Math.hypot(p[0] - o.x, p[1] - o.y, p[2] - o.z); if (d < p[3]) im = Math.max(im, p[4] * (1 - sstep(.35, .95, d / p[3]))); }
        const cox = mod(o.x + off.x, P), coz = mod(o.z + off.z, P), s = main(); sheet.visible = !!s && s.a > .01;
        if (s) { const T1 = sheetTop(s), above = o.y > (s.base + T1) / 2, th = covTh(s.cov), am = lump(s), u = sheet.material.uniforms, c = covAt(o.x + off.x, o.z + off.z), h = T1 + (c - .5) * 1.5 * am; u.uL.value.set((above ? T1 : s.base) - o.y, s.a, above ? th : th - .06 * sstep(.8, .95, s.cov), am); u.uM.value.set(0, above ? 1 : 0, s.k === 'cb' && !above ? .84 : 1, s.cov); u.uCO.value.set(cox, coz);
          im = Math.max(im, s.a * Math.max(sstep(th - .02, th + .05, c), sstep(.78, .92, s.cov)) * sstep(s.base - 30, s.base + 90, o.y) * (1 - sstep(h - 110, h + 90, o.y))); sheet.material.visible = im < .97; }
        const ci = LY.ci; cirrus.visible = ci.a > .01 && ci.cov > .01; if (cirrus.visible) { const u = cirrus.material.uniforms; u.uL.value.set(ci.base - o.y, ci.a * (1 - sstep(.9, 1, 1 - Math.abs(ci.base - o.y) / 400)), covTh(clamp(ci.cov * 1.8, 0, 1)), 0); u.uM.value.set(0, -1, 1, 0); u.uCO.value.set(mod(cox * 1, P), mod(coz, P)); cirrus.renderOrder = o.y > ci.base ? -12 : -22; }
        const cu = LY.cu, cs = TER.UT.uCS.value; cs.set(cox, coz, covTh(clamp(cu.cov, .01, .99)), .72 * cu.a * (cu.cov > .01 ? 1 : 0)); TER.UT.uCSh.value = cu.base; return im;
      },
      /** share of direct sun that reaches a point (cumulus field) */
      shade(x, y, z, L) { const cu = LY.cu; if (cu.a < .05 || y > cu.base || L.y < .05) return 1; const k = (cu.base - y) / Math.max(L.y, .12), th = covTh(cu.cov); return 1 - .72 * cu.a * sstep(th + .012, th + .07, covAt(x + off.x + L.x * k, z + off.z + L.z * k)); },
      dispose() { for (const m of [puffs, sheet, cirrus]) V.scene.remove(m); }
    };
  })();
  const tmpW = {};

  // ================================================================ rain, snow, wisps, lightning
  const FX = (() => {
    let pr = null, wi = null, bo = null, am = 0, sn = 0, fT = 0, fN = 6, boT = 0; const UR = { uBox: { value: 0 }, uPO: { value: v3() }, uV: { value: v3() }, uSn: { value: 0 }, uA: { value: 0 }, uC: { value: c3() } }, UW = { uA: { value: 0 }, uS: { value: new THREE.Vector2() }, uAsp: { value: 1.7 }, tNoi: { value: null } }, UB = { uA: { value: 0 } };
    const B = 28, ph = v3(), vel = v3(), prev = v3(1e9, 0, 0), fl = v3(); let flash = 0, seq = [];
    return {
      vel,
      init() {
        const n = 4200, r = rng(8), p = [], s = [], ix = []; for (let i = 0; i < n; i++) { const a = r(), b = r(), c = r(), d = r(); for (let k = 0; k < 4; k++) { p.push(a, b, c); s.push(k & 1 ? 1 : -1, k >> 1, d); } const q = i * 4; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); }
        const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 3)); g.setIndex(ix);
        pr = new THREE.Mesh(g, mat(`uniform vec3 uPO, uV; uniform float uSn, uA; attribute vec3 aS; varying vec3 vQ;
void main(){ vec3 r = mod(position * ${B}. - uPO, ${B}.) - ${B / 2}., t = uV * mix(.019, .007, uSn); float D = length(r), L = length(t); if (L > 3.2) t *= 3.2 / L; if (uSn > .5) t += normalize(uV) * .035; vec3 s = cross(normalize(t), r / D); float sl = length(s); s = sl > .02 ? s / sl : vec3(1., 0., 0.); float w = mix(.006 + D * .0013, .020 + D * .0034, uSn);
  vP = r + s * aS.x * w + t * (aS.y - .5); float keep = step(aS.z, uA); vQ = vec3(aS.x, aS.y * 2. - 1., smoothstep(1.2, 3., D) * (1. - smoothstep(${B * .33}, ${B / 2}., D)) * keep); gl_Position = keep > 0. ? projectionMatrix * viewMatrix * vec4(vP, 1.) : vec4(0., 0., -9., 1.); }`,
          `uniform vec3 uC; uniform float uSn; varying vec3 vQ;\nvoid main(){ float a = mix((1. - vQ.x * vQ.x) * (1. - vQ.y * vQ.y) * .46, smoothstep(1., .1, length(vQ.xy)) * .95, uSn) * vQ.z; if (a < .01) discard; finish(uC * mix(1., 1.35, uSn), a); }`, UR, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); pr.frustumCulled = false; pr.renderOrder = 40; pr.visible = false; V.scene.add(pr);
        const q = keep(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); UW.tNoi.value = T.noi;
        wi = new THREE.Mesh(q, mat('void main(){ vP = vec3(position.xy, 0.); gl_Position = vec4(position.xy, 0., 1.); }', `uniform float uA, uAsp; uniform vec2 uS; uniform sampler2D tNoi;
void main(){ vec2 p = vP.xy * vec2(uAsp, 1.); float r = length(p) + .12, a = atan(p.y, p.x) / 6.2831853; float z = uS.x; float n = 0.; for (int i = 0; i < 3; i++) { float k = fract(z + float(i) / 3.), w = 1. - abs(k * 2. - 1.); n += w * texture2D(tNoi, p * (1.15 - k) * .34 + float(i) * .37 + vec2(0., uS.y)).a; } float d = smoothstep(.34, .86, n * .72); finish(uInC * (1.14 - .34 * d), uA * (.12 + .62 * d)); }`, UW, { transparent: true, depthWrite: false, depthTest: false })); wi.frustumCulled = false; wi.renderOrder = 50; wi.visible = false; V.scene.add(wi);
        const bg = keep(new THREE.BufferGeometry()); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 6 * 160), 3)); bg.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(6 * 160), 1)); bo = new THREE.Mesh(bg, mat('attribute float aE; varying float vE; void main(){ vP = position; vE = aE; vec3 p = position; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', 'uniform float uA; varying float vE; void main(){ float a = exp(-vE * vE * 5.); vec3 c = aerial(vec3(7., 7.6, 9.5), normalize(vP), length(vP) * .35, vP.y + uCY); finish(c, a * uA); }', UB, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); bo.frustumCulled = false; bo.renderOrder = -16; bo.visible = false; V.scene.add(bo);
      },
      strike(d) {
        const o = V.org, l = CL.LY.cb.a > .3 ? CL.LY.cb : CL.main() || { base: 1500, top: 5000 }, dist = d || 1500 + 15000 * Math.random() ** 1.4, a = Math.random() * 2 * PI, x = Math.sin(a) * dist, z = Math.cos(a) * dist, gy = GEO.h(o.x + x, o.z + z), ground = Math.random() < .6; fl.set(x, l.base + 500 + Math.random() * 2200 - o.y, z); seq = []; let t = 0; for (let i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) { seq.push([t, .55 + Math.random() * .6]); t += .05 + Math.random() * .13; } fT = 0; flash = 1; boT = ground ? t + .12 : 0;
        if (ground) { const P0 = bo.geometry.attributes.position, E = bo.geometry.attributes.aE; let q = 0; const side = v3(z, 0, -x).normalize(), seg = (A, C, w) => { if (q >= 160) return; const f = q++ * 6, S1 = side.clone().multiplyScalar(w), v = [A.clone().sub(S1), A.clone().add(S1), C.clone().add(S1), A.clone().sub(S1), C.clone().add(S1), C.clone().sub(S1)]; v.forEach((p, i) => { P0.setXYZ(f + i, p.x, p.y, p.z); E.setX(f + i, [-1, 1, 1, -1, 1, -1][i]); }); };
          const path = (p, top, bot, n, w, br) => { const h = (top - bot) / n; for (let i = 0; i < n && q < 158; i++) { const c = p.clone(); c.y -= h; c.x += (Math.random() - .5) * h * 1.5; c.z += (Math.random() - .5) * h * 1.5; seg(p, c, w * (br ? 1 - i / n : 1)); if (!br && Math.random() < .22) path(c, c.y, c.y - (c.y - bot) * (.25 + .4 * Math.random()), 8, w * .5, true); p = c; } }; const wd = Math.max(5, dist * .0011) * 3; path(v3(x, l.base + 60 - o.y, z), l.base + 60 - o.y, gy - o.y, 26, wd, false); bo.geometry.setDrawRange(0, q * 6); P0.needsUpdate = E.needsUpdate = true; }
        BUS.emit('lightning', { d: Math.hypot(dist, fl.y), x: o.x + x, z: o.z + z });
      },
      update(dt, im, snap) {
        const o = V.org; if (prev.x < 1e8 && dt > 1e-4) { const k = 1 / dt, x = (o.x - prev.x) * k, y = (o.y - prev.y) * k, z = (o.z - prev.z) * k; if (Math.hypot(x, y, z) < 420) { const e = 1 - Math.exp(-dt * 8); vel.x += (x - vel.x) * e; vel.y += (y - vel.y) * e; vel.z += (z - vel.z) * e; } } prev.set(o.x, o.y, o.z);
        const m = CL.main(), l = m || (CL.LY.cu.a > .1 ? CL.LY.cu : null), under = l ? 1 - sstep(l.base, CL.sheetTop(l), o.y) : 1, k = snap ? 1 : 1 - Math.exp(-dt / 1.5); am += (Math.max(WX.rain, WX.snow) * under - am) * k; sn = WX.snow > WX.rain ? 1 : 0; pr.visible = am > .02;
        if (pr.visible) { const w = WX.at(o.y, tmpW), fall = sn ? 1.4 : 8.5, wx = w.wx * .8, wz = w.wz * .8; ph.x = mod(ph.x + (vel.x - wx) * dt, B); ph.y = mod(ph.y + (vel.y + fall) * dt, B); ph.z = mod(ph.z + (vel.z - wz) * dt, B); UR.uPO.value.copy(ph); UR.uV.value.set(wx - vel.x, -fall - vel.y, wz - vel.z); UR.uSn.value = sn; UR.uA.value = clamp(am * [.45, .75, 1][qual], 0, 1); const c = U.uOvcC.value, a = U.uAmb.value, q = U.uOvc.value; UR.uC.value.setRGB(lerp(a.r, c.r, q) * 1.45 + .006, lerp(a.g, c.g, q) * 1.48 + .007, lerp(a.b, c.b, q) * 1.52 + .009).addScalar(flash > 0 ? .3 * U.uFl.value.w : 0); }
        UW.uA.value = im * .8; wi.visible = im > .03; UW.uAsp.value = V.cam.aspect; const sp = Math.hypot(vel.x, vel.y, vel.z); UW.uS.value.x = (UW.uS.value.x + dt * (.05 + sp / 260)) % 1; UW.uS.value.y = (UW.uS.value.y + dt * .01) % 1;
        if (WX.th > 0) { fN -= dt; if (fN <= 0) { this.strike(); fN = 2.5 + 11 * Math.random() ** 1.5; } }
        let f = 0; if (flash > 0) { fT += dt; for (const [t, a] of seq) if (fT >= t) f = Math.max(f, a * Math.exp(-(fT - t) * 13)); if (fT > seq[seq.length - 1][0] + .5) flash = 0; } U.uFl.value.set(fl.x, fl.y, fl.z, f); bo.visible = boT > 0 && f > .05 && fT < boT; UB.uA.value = Math.min(1, f * 1.6);
      },
      dispose() { for (const m of [pr, wi, bo]) V.scene.remove(m); }
    };
  })();

  // ================================================================ light of the day
  const mirrors = [];                              // lights added to other scenes
  const st = { b: 0, bl: 0, hc: 1500, w: 400, expo: 1, el: 90, gain: 1, im: 0, sv: 1, gy: 0, key: 0, k: 0 };
  // eye adaptation: the lower the sun, the stronger all daylight is shown, so that dusk stays readable
  const GAIN = [[-90, 150], [-11, 150], [-8, 120], [-4.4, 36], [-2.5, 17], [-.6, 7.6], [1.2, 5.1], [3.3, 3.9], [7, 2.45], [11, 1.8], [15, 1.42], [20, 1.2], [30, 1.07], [42, 1], [90, 1]];
  const gainOf = e => { for (let i = 1; i < GAIN.length; i++) if (e <= GAIN[i][0]) return lerp(GAIN[i - 1][1], GAIN[i][1], (e - GAIN[i - 1][0]) / (GAIN[i][0] - GAIN[i - 1][0])); return 1; };
  const t3 = [0, 0, 0], a3 = [0, 0, 0], sunD = v3(), litD = v3(), tv = v3(), tv2 = v3(), tq = new THREE.Quaternion();
  function sky(dt, snap) {
    const o = V.org, s = WX.sun, el = s.el * D2R, k = snap ? 1 : 1 - Math.exp(-dt / 2.5); sunD.set(s.x, s.y, s.z).normalize();
    st.gy += (GEO.h(o.x, o.z) - st.gy) * (snap ? 1 : 1 - Math.exp(-dt / 6)); const m = CL.main(), cu = CL.LY.cu, vis = Math.max(120, WX.vis * (1 + Math.max(0, WX.vis - 15000) / 24000)), bt = 3.3 / vis, bb = Math.min(bt, 3.3 / 85000), low = Math.max(0, bt - bb * Math.exp(-st.gy / 1500)), hc = m ? (vis < 1500 ? CL.sheetTop(m) - CL.lump(m) * .9 : m.base + 60) : cu.a > .2 && cu.cov > .1 ? cu.base : st.gy + 1500;
    st.b = lerp(st.b || bb, bb, k); st.bl = snap ? low : lerp(st.bl, low, k); st.hc = lerp(st.hc, hc, k); U.uFg.value = m ? 1 - sstep(1200, 3000, WX.vis) : 0; st.w = lerp(st.w, m && vis < 1500 ? 60 : 420, k); U.uHz.value.set(st.b, st.w, st.bl, st.hc);
    const elH = -Math.acos(6371000 / (6371000 + Math.max(o.y, 0))), hz = SKY.haze(st.b);
    if (snap || hz || Math.abs(s.y - SKY.cur.mu) > .012 || Math.abs(o.y - SKY.cur.h) > 1500) { SKY.set(s.y, o.y, elH); SKY.all(); st.key = 1; } else if (SKY.busy || Math.abs(s.y - SKY.cur.mu) > 2e-4 || Math.abs(o.y - SKY.cur.h) > 12) { if (!SKY.busy) SKY.set(s.y, o.y, elH); if (SKY.rows(4)) st.key = 1; }
    U.uElH.value = SKY.cur.elH;
    st.el = s.el; const g = st.gain = gainOf(s.el), nig = WX.night; st.G = I0 * g * .86; U.uSkyK.value = st.G / (SKY.half ? 1 : SKY.cur.g); const hl = Math.hypot(sunD.x, sunD.z) || 1; U.uSunH.value.set(sunD.x / hl, sunD.z / hl); U.uSunT.value.copy(sunD);
    // moon: age from the day of the year, position on the ecliptic
    const [lat, lon] = GEO.ll(o.x, o.z), ut = WX.tod - 3, age = mod((WX.doy + ut / 24 - 10.4) / 29.53, 1), ls = (WX.doy + ut / 24 - 80) / 365.25 * 2 * PI, lm = ls + age * 2 * PI, lb = 5 * D2R * Math.sin(lm * 1.004 + 1), ce = Math.cos(23.44 * D2R), se = Math.sin(23.44 * D2R), X = Math.cos(lm) * Math.cos(lb), Y0 = Math.sin(lm) * Math.cos(lb), Z0 = Math.sin(lb), Y = Y0 * ce - Z0 * se, Z = Y0 * se + Z0 * ce;
    const lst = (6.6 + .0657098 * WX.doy + 1.00274 * ut + lon / 15) * PI / 12, cl = Math.cos(lst), sl = Math.sin(lst), cp = Math.cos(lat * D2R), sp = Math.sin(lat * D2R); DOME.UD.uMW.value.set(-sl, cl, 0, cp * cl, cp * sl, sp, sp * cl, sp * sl, -cp);
    const mo = U.uMoon.value.set(X, Y, Z).applyMatrix3(DOME.UD.uMW.value).normalize(), ph = (1 - Math.cos(age * 2 * PI)) / 2, mi = sstep(-.02, .18, mo.y) * Math.pow(ph, 1.3) * sstep(-3, -9, s.el); U.uMoonC.value.setRGB(.105, .122, .160).multiplyScalar(mi);
    // direct light at the camera's height, warm and weak near the horizon
    SKY.trans(Math.max(20, o.y), s.y, t3); const di = I0 * Math.min(g, 3.3) * sstep(-1.8, 1.2, s.el + (o.y > 3000 ? 1.5 : 0)); U.uSunR.value.setRGB(t3[0] * di, t3[1] * di, t3[2] * di);
    const useM = s.el < -2.5; if (useM) { litD.copy(mo); U.uSunC.value.copy(U.uMoonC.value); } else { litD.copy(sunD); U.uSunC.value.copy(U.uSunR.value); } U.uSun.value.copy(litD);
    if (st.key || !st.k) { st.key = 0; st.k = 1; const e = [0, 0, 0]; let w = 0; for (const h of [6, 20, 40, 65]) for (let a = 0; a < 6; a++) { SKY.look(h * D2R, (a + .5) / 6 * PI, a3); const q = Math.sin(h * D2R) * Math.cos(h * D2R); w += q; for (let i = 0; i < 3; i++) e[i] += a3[i] * q; } st.a = e.map(v => v / w); }
    const nf = nig * nig, am = U.uAmb.value.setRGB(st.a[0], st.a[1], st.a[2]).multiplyScalar(I0 * g * 1.12); U.uNig.value.setRGB(.0085 * nf + .008 * mi, .0135 * nf + .012 * mi, .0265 * nf + .021 * mi); am.r += U.uNig.value.r + .033 * nf; am.g += U.uNig.value.g + .035 * nf; am.b += U.uNig.value.b + .040 * nf;
    // under a closed cloud deck
    const cov = m ? sstep(.5, .95, m.cov) * m.a : 0, T1 = m ? CL.sheetTop(m) : 0, thick = m ? T1 - m.base : 0, tr = lerp(.44, .23, sstep(200, 2600, thick)) * (WX.th ? .46 : 1) * (1 + .45 * clamp(WX.snow * 1.3, 0, 1)), sy = Math.max(litD.y, 0), sc = U.uSunC.value, oc = U.uOvcC.value; oc.setRGB((sc.r * sy * .92 + am.r) * tr + .040 * nf, (sc.g * sy * .96 + am.g) * tr + .037 * nf, (sc.b * sy + am.b) * tr + .037 * nf); { const l = oc.r * .3 + oc.g * .59 + oc.b * .11; oc.r = lerp(oc.r, l * .97, .6); oc.g = lerp(oc.g, l, .6); oc.b = lerp(oc.b, l * 1.05, .6); }
    { const f = U.uFl.value.w * .18; oc.r += f * .82; oc.g += f * .88; oc.b += f; }
    if (m) U.uLay.value.set(m.base, Math.max(m.base + 50, T1), cov); else U.uLay.value.set(1e6, 1.1e6, 0); const hin = m ? clamp((o.y - m.base) / Math.max(100, T1 - m.base), 0, 1) : 1; U.uOvc.value = cov * (1 - sstep(.35, 1, hin));
    const br = m ? hin * hin : 1, ic = U.uInC.value; ic.setRGB(lerp(oc.r, sc.r * (.16 + .34 * sy) + am.r * .85, br), lerp(oc.g, sc.g * (.16 + .34 * sy) + am.g * .85, br), lerp(oc.b, sc.b * (.16 + .34 * sy) + am.b * .85, br)); { const l = ic.r * .3 + ic.g * .59 + ic.b * .11, k = .75 * sstep(6, -4, s.el); ic.r = lerp(ic.r, l * .96, k); ic.g = lerp(ic.g, l, k); ic.b = lerp(ic.b, l * 1.08, k); }
    U.uIn.value = st.im > .004 ? .0165 * st.im * st.im + .0006 * st.im : 0; U.uCY.value = o.y; U.uOW.value.set(mod(o.x, P), mod(o.z, P));
    lowOD = st.bl * Math.max(0, st.hc + st.w * .5 - o.y) * 2; DOME.UD.uStar.value = sstep(-5, -13, s.el) * (1 - .55 * mi);
    st.expo = lerp(st.expo, (1 + .30 * sstep(8, -8, s.el)) * lerp(1, 1.12, U.uOvc.value * (1 - nig)), snap ? 1 : 1 - Math.exp(-dt / 1.2)); U.uGl.value = 1.0;
    // lamps and shadow
    const L = V.sunLight, sv = (1 - .97 * U.uOvc.value) * (1 - .85 * st.im) * CL.shade(S.x, S.y, S.z, litD); st.sv = lerp(st.sv, sv, snap ? 1 : 1 - Math.exp(-dt * 3)); const mx = Math.max(sc.r, sc.g, sc.b, 1e-4); L.color.setRGB(sc.r / mx, sc.g / mx, sc.b / mx); L.intensity = mx * st.sv * sstep(-.03, .02, litD.y); V.sunCol.copy(L.color); V.sunDir.copy(litD); V.sunI = L.intensity;
    const H = V.hemi, q = Math.max(U.uOvc.value, 0), fw = U.uFl.value.w * .35; H.color.setRGB(lerp(am.r, oc.r, q) + fw, lerp(am.g, oc.g, q) + fw, lerp(am.b, oc.b, q) + fw * 1.2); H.groundColor.setRGB(.24, .22, .18).multiplyScalar(1.25); H.groundColor.r *= H.color.r + sc.r * sy * st.sv; H.groundColor.g *= H.color.g + sc.g * sy * st.sv; H.groundColor.b *= H.color.b + sc.b * sy * st.sv; H.intensity = 1.25;
    for (const p of mirrors) { p.sun.color.copy(L.color); p.sun.intensity = L.intensity; p.sun.position.copy(litD).multiplyScalar(50); p.hemi.color.copy(H.color); p.hemi.groundColor.copy(H.groundColor); p.hemi.intensity = H.intensity; }
    shadow(L); fog(o); V.renderer.toneMappingExposure = st.expo;
  }
  /** one shadow camera around the player's aircraft, moving in whole texels so that the shadows of standing things do not crawl */
  const sx = v3(), sy = v3(), UPY = v3(0, 1, 0);
  function shadow(L) {
    const on = V.renderer.shadowMap.enabled && L.intensity > .03 && S.ra < 3000 && qual > 0; if (L.castShadow !== qual > 0) L.castShadow = qual > 0; L.shadow.autoUpdate = on; const o = V.org, c = L.shadow.camera, E = clamp(S.ac.len * (S.ra < 200 ? 1.15 : .72) + 14, 42, 100), size = [1024, 1536, 2048][qual];
    if (L.shadow.mapSize.x !== size) { L.shadow.mapSize.set(size, size); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
    sx.crossVectors(UPY, litD).normalize(); sy.crossVectors(litD, sx); const tx = 2 * E / size, a = S.x * sx.x + S.y * sx.y + S.z * sx.z, b = S.x * sy.x + S.y * sy.y + S.z * sy.z, da = Math.round(a / tx) * tx - a, db = Math.round(b / tx) * tx - b, far = clamp((S.ra * FT + 90) / Math.max(.12, litD.y), 150, 9000);
    tv.set(S.x - o.x + sx.x * da + sy.x * db, S.y - o.y + sx.y * da + sy.y * db, S.z - o.z + sx.z * da + sy.z * db); L.target.position.copy(tv); L.position.copy(tv).addScaledVector(litD, 160); L.target.updateMatrixWorld(); if (c.right !== E || Math.abs(c.far - far) > far * .1) { c.left = -E; c.right = E; c.top = E; c.bottom = -E; c.near = 5; c.far = far + 160; c.updateProjectionMatrix(); L.shadow.bias = -.00035 * Math.min(4, 400 / c.far); L.shadow.normalBias = .06; }
    if (!on) { L.shadow.matrix.set(0, 0, 0, -9, 0, 0, 0, -9, 0, 0, 0, 0, 0, 0, 0, 1); }          // switched off by moving the map out of the picture: changing castShadow would compile every shader again in mid-flight
  }
  /** colour and density for the standard materials of the other modules, as seen in the direction of the view */
  function fog(o) {
    const f = V.scene.fog; V.cam.getWorldDirection(tv); const e = Math.max(Math.asin(clamp(tv.y, -1, 1)), .02), az = Math.acos(clamp((tv.x * U.uSunH.value.x + tv.z * U.uSunH.value.y) / (Math.hypot(tv.x, tv.z) + 1e-5), -1, 1)), sk = SKY.look(e, az, a3), G = st.G, ov = U.uOvc.value, oc = U.uOvcC.value, am = U.uAmb.value, sc = U.uSunC.value, n = U.uNig.value, ym = (o.y + Math.min(o.y, st.gy)) / 2;
    const bA = st.b * Math.exp(-ym / 1500) + 1e-5, bL = st.bl * (1 - sstep(st.hc, st.hc + st.w, ym)), t = bL / (bA + bL + 1e-9), i = U.uIn.value, ti = i / (i + bA + bL), one = (l, a, c, ovc, w, inc) => { const clear = lerp(l * G + w, lerp((l * G + w) * .55 + a * .55 + c * .1, inc, U.uFg.value), t); return lerp(lerp(clear, ovc * .82, ov), inc, ti); };
    f.density = bA + bL + i; f.color.setRGB(one(sk[0], am.r, sc.r, oc.r, n.r, U.uInC.value.r), one(sk[1], am.g, sc.g, oc.g, n.g, U.uInC.value.g), one(sk[2], am.b, sc.b, oc.b, n.b, U.uInC.value.b));
  }

  /** compiled shaders stay for the whole session, and everything in the scene is compiled when a flight starts, so that nothing has to be compiled in the air */
  let nProg = 0;
  function keepPrograms(all) { if (all) R.compile(V.scene, V.cam); const l = R.info.programs; if (l.length === nProg && !all) return; nProg = l.length; for (const p of l) if (!p.kept) { p.kept = true; p.usedTimes++; } }

  // ================================================================ public
  let snapN = 2, ppos = v3(1e9, 0, 0), clock = 0;
  const api = {
    /** colour and extinction (1/m) used for scene.fog, updated every frame */
    sceneFog: null, U, get stats() { return { chunks: TER.shown, tris: TER.tris, pool: TER.count, pending: TER.pending, puffs: CL.n, trees: VEG.n, im: st.im, ms: api.ms, expo: st.expo, patch: PATCH.cur && PATCH.cur.icao }; }, ms: 0, last: [0, 0, 0],   // last: ms for sky and clouds, terrain, trees and houses
    /** amount of cloud around the camera, 0..1, from the drawn clouds */
    get inCloud() { return st.im; },
    async init(v) {
      V = v; R = V.renderer; GL2 = R.capabilities.isWebGL2; api.setQuality(V.q === undefined ? 1 : V.q); if (!GL2) R.extensions.get('OES_standard_derivatives');
      SKY.init(); U.uSky.value = SKY.tex; const tt0 = performance.now(); await makeTextures(); api.tTex = performance.now() - tt0;
      const M = GEO.META, a = await ASSETS.img(M.col.file), b = await ASSETS.img(M.cls.file); TER.UT.tCol.value = keep(PATCH.tex(a)); TER.UT.tCls.value = keep(PATCH.tex(b)); if (R.initTexture) { R.initTexture(TER.UT.tCol.value); await idle(); R.initTexture(TER.UT.tCls.value); await idle(); }
      if (!V.sunLight) { V.sunLight = new THREE.DirectionalLight(0xffffff, 1.7); V.scene.add(V.sunLight, V.sunLight.target); } if (!V.hemi) { V.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x77756a, .6); V.scene.add(V.hemi); }
      V.sunLight.castShadow = qual > 0; V.scene.fog = api.sceneFog = new THREE.FogExp2(0xbcd0e0, 6e-5); TER.init(); DOME.init(); CL.init(); FX.init(); VEG.init(a, b); BUS.on('aptdem', TER.stale); BUS.on('newflight', () => { snapN = 2; }); inited = true; snapN = 3;
    },
    /** adds a sun and a hemisphere light to another scene (the interior); they follow the outside light. No shadows. */
    lights(scene) { const p = { scene, sun: new THREE.DirectionalLight(0xffffff, 1), hemi: new THREE.HemisphereLight(0xffffff, 0x777777, 1) }; scene.add(p.sun, p.sun.target, p.hemi); mirrors.push(p); return p; },
    /** imagery and heights of an airport; also prepares the terrain around the aircraft. Call when a flight starts and when the destination comes near. */
    async load(icao) { if (!inited || !GEO.META.apt[icao]) return; await PATCH.load(icao); if (Math.hypot(S.x - V.org.x, S.z - V.org.z) > 8000) snapN = 3; const x = S.x, z = S.z; if (Math.hypot(x - V.org.x, z - V.org.z) > 8000 || TER.pending > 24) await TER.warm(x, Math.max(S.y, GEO.h(x, z)) + 6, z); },
    unload(icao) { PATCH.drop(icao); },
    update(dt) {
      if (!inited) return; const t0 = performance.now(), o = V.org; frame++; const jump = Math.hypot(o.x - ppos.x, o.y - ppos.y, o.z - ppos.z) > 9000; ppos.set(o.x, o.y, o.z); if (jump) snapN = Math.max(snapN, 2); const snap = snapN > 0; if (snap) snapN--; keepPrograms(snap && !snapN);
      clock = (clock + dt) % 3600; U.uT.value = clock; U.uDi.value = (frame * 7.13) % 61; st.im = lerp(st.im, CL.update(dt, snap), snap ? 1 : 1 - Math.exp(-dt * 5)); FX.update(dt, st.im, snap); sky(dt, snap); PATCH.update(dt, snap);
      const Q = TER.UT, w = WX.at(20, tmpW), wl = Math.hypot(w.wx, w.wz) || 1, dx = w.wx / wl, dz = w.wz / wl, W = Q.uWO.value, adv = (u, sz, sp, a, b) => { u.x = mod(u.x - a * sp * dt / sz, 1); u.y = mod(u.y - b * sp * dt / sz, 1); }; adv(W[0], 32, 3.2, dx, dz); adv(W[1], 128, 6, dz, dx * .8); adv(W[2], 1024, 11, dx, dz); adv(W[3], 512, 4, dz * .9, dx);
      Q.uWind.value = lerp(Q.uWind.value, WX.wind + WX.gust * .4, snap ? 1 : .02); Q.uWet.value = snap ? WX.wet : approach(Q.uWet.value, WX.wet, dt / 12); Q.uNight.value = sstep(1, -5, st.el) * 1; Q.uK.value = KS * 2; Q.uPix.value = 2 * Math.tan(V.cam.fov * D2R / 2) / Math.max(200, R.domElement.height || 720);
      const yr = .5 + .5 * Math.cos((WX.doy - 35) / 365 * 2 * PI); Q.uSnow.value.set(lerp(3850, 1350, Math.pow(yr, 1.4)) - (WX.T < 3 ? (3 - WX.T) * 60 : 0), lerp(Q.uSnow.value.y, WX.snow > .02 ? clamp(.35 + WX.snow, 0, 1) : 0, snap ? 1 : 1 - Math.exp(-dt / 20)), 0, 0);
      const nl = S.lt && S.lt.land && S.ra < 900 ? (.10 + 3.6 * WX.night) * (1 - .8 * sstep(40, 450, S.ra)) : S.lt && S.lt.taxi && S.gnd ? .05 + 1.1 * WX.night : 0; Q.uLL.value.set(S.x - o.x, S.y - o.y, S.z - o.z, nl); if (nl) { tq.set(S.q.x, S.q.y, S.q.z, S.q.w); Q.uLLd.value.set(0, -.10, -1).normalize().applyQuaternion(tq); }
      const t1 = performance.now(); TER.update(dt, snap ? 12 : TER.pending > 60 ? 6 : 3); if (snap && !snapN) TER.prune(); const t2 = performance.now(); VEG.update(dt, snap ? 6 : 1.2); DOME.update(); const t3 = performance.now(), l = api.last; l[0] = t1 - t0; l[1] = t2 - t1; l[2] = t3 - t2; api.ms = lerp(api.ms, t3 - t0, .1);
    },
    setQuality(q) { qual = clamp(q | 0, 0, 2); const tm = TER.mat(); if (tm && tm.defines.QL !== qual) { tm.defines.QL = qual; tm.needsUpdate = true; } KQ = [1, 1.2, 1.5][qual]; KS = Math.min(KS, KQ); },
    /** thunder and lightning now, at a distance in metres (events of the game) */
    strike(d) { if (inited) FX.strike(d); },
    dispose() { if (!inited) return; inited = false; BUS.off('aptdem', TER.stale); for (const k in PATCH.A) PATCH.drop(k); TER.dispose(); VEG.dispose(); DOME.dispose(); CL.dispose(); FX.dispose(); for (const o of trash) o.dispose(); trash.length = 0; for (const p of mirrors) p.scene.remove(p.sun, p.sun.target, p.hemi); mirrors.length = 0; }
  };
  return api;
})();
