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
  const mod = (a, b) => { const r = a - Math.floor(a / b) * b; return r >= b || r < 0 ? 0 : r; }, idle = () => new Promise(r => setTimeout(r, 0));          // without the slow remainder of floats: runs millions of times at the start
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
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x0 = mod(xi, per), x1 = (x0 + 1) % per, yp = mod(yi, per), y0 = yp * per, y1 = (yp + 1) % per * per, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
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
    const o = { id: 0, id2: 0, e: 0, dx: 0, dy: 0 }, K = new Int32Array(9), DX = new Float64Array(9), DY = new Float64Array(9);
    const fn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let b = 1e9, bx = 0, by = 0, id = 0;
      for (let j = -1, w = 0; j < 2; j++) { const R = mod(yi + j, c) * c; for (let i = -1; i < 2; i++, w++) { const k = R + mod(xi + i, c), dx = xi + i + px[k] - x, dy = yi + j + py[k] - y, d = dx * dx + dy * dy; K[w] = k; DX[w] = dx; DY[w] = dy; if (d < b) { b = d; bx = dx; by = dy; id = k; } } }
      let e = 9; for (let w = 0; w < 9; w++) { const k = K[w]; if (k === id) continue; const dx = DX[w], dy = DY[w], mx = dx - bx, my = dy - by, l = Math.sqrt(mx * mx + my * my); if (l > 1e-6) { const q = ((dx + bx) * mx + (dy + by) * my) * .5 / l; if (q < e) { e = q; o.id2 = k; } } }
      o.id = id; o.e = e; o.dx = -bx; o.dy = -by; return o; }; fn.px = px; fn.py = py; return fn;
  }
  /** cauliflower noise: three octaves of round cells, 1 on the bumps, 0 in the creases */
  function billow(n, C = [[7, .55], [15, .29], [33, .16]]) { const d = new Float32Array(n * n); C.forEach(([c, a], o) => { const r = rng(300 + o), px = [], py = []; for (let i = 0; i < c * c; i++) { px.push(r()); py.push(r()); } for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * c, y = j / n * c, xi = x | 0, yi = y | 0; let b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = mod(yi + q, c) * c + mod(xi + p, c), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, h = dx * dx + dy * dy; if (h < b) b = h; } d[i] += a * Math.max(0, 1 - b * 1.25); } }); return d; }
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
    // cloud sheet seen from above: R height of the billows, GB slope, A finer second field
    { const n = 512, f = billow(n, [[6, .50], [13, .28], [27, .15], [55, .07]]), a = fbm(n, 5, 4, 322, 0, .45), h = new Float32Array(n * n), d = new Uint8Array(n * n * 4); let m = 0; for (let i = 0; i < n * n; i++) { h[i] = f[i] * .85 + a[i] * .25; if (h[i] > m) m = h[i]; } const g = (j, e) => h[mod(j, n) * n + mod(e, n)]; for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { d[i * 4] = B8(h[i] / m); d[i * 4 + 1] = B8(.5 + (g(j, e + 2) - g(j, e - 2)) * 1.3); d[i * 4 + 2] = B8(.5 + (g(j + 2, e) - g(j - 2, e)) * 1.3); d[i * 4 + 3] = B8(a[i]); } T.top = dataTex(d, n, n); await idle(); }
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
    /** the same integral as march() for all directions of one elevation: everything that does not depend on the azimuth is worked out once per step */
    const NS = 18, sR = new Float64Array(NS), sT = new Float64Array(NS), sV = new Float64Array(NS), sU = new Float64Array(NS), sK = new Float64Array(NS * 6), sP = Float64Array.from({ length: NS }, (_, s) => Math.pow((s + 1) / NS, 2.2));
    function rowOf(h0, dy) {
      const r0 = Rg + h0, d = r0 * r0 * (dy * dy - 1), hitD = d + Rg * Rg, hit = dy < 0 && hitD > 0, L = Math.min(hit ? -r0 * dy - Math.sqrt(hitD) : -r0 * dy + Math.sqrt(d + (Rg + Ht) * (Rg + Ht)), 900000); let a = 0, b = 0, c = 0, p = 0;
      for (let s = 0; s < NS; s++) { const e = L * sP[s], t = (p + e) / 2, dt = e - p; p = e; const r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * dy), y = Math.max(0, r - Rg), dR = Math.exp(-y / HR), dM = Math.exp(-y / HM), dO = Math.max(0, 1 - Math.abs(y - 25000) / 15000); sR[s] = r; sT[s] = t; sV[s] = Math.sqrt(clamp(y / Ht, 0, 1)) * (TH - 1); sU[s] = Math.sqrt(clamp(y / 30000, 0, 1)) * (MH - 1);
        for (let q = 0; q < 3; q++) { const ext = bR[q] * dR + bM * 1.1 * dM + bO[q] * dO, w = Math.exp(-(bR[q] * a + bM * 1.1 * b + bO[q] * c)) * (ext * dt > 1e-4 ? (1 - Math.exp(-ext * dt)) / ext : dt) * PI; sK[s * 6 + q] = w * bR[q] * dR; sK[s * 6 + 3 + q] = w * bM * dM; } a += dR * dt; b += dM * dt; c += dO * dt; }
      return r0;
    }
    function cell(r0, dy, dh, cosS, muS, sinS, o) {
      const pR = 3 / (16 * PI) * (1 + cosS * cosS), pM = (.93 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * cosS, 1.5) + .07) / (4 * PI), k1 = dy * muS + dh * sinS; let o0 = 0, o1 = 0, o2 = 0;
      for (let s = 0; s < NS; s++) {
        const mu = clamp((r0 * muS + sT[s] * k1) / sR[s], -1, 1), u = uOf(mu) * (TM - 1), v = sV[s], i = Math.min(TM - 2, u | 0), j = Math.min(TH - 2, v | 0), a = u - i, b = v - j, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, k = (j * TM + i) * 3, l = k + TM * 3;
        const U = (clamp(mu, -.3, 1) + .3) / 1.3 * (MM - 1), Y = sU[s], I = Math.min(MM - 2, U | 0), J = Math.min(MH - 2, Y | 0), c = U - I, d = Y - J, x0 = (1 - c) * (1 - d), x1 = c * (1 - d), x2 = (1 - c) * d, x3 = c * d, m = (J * MM + I) * 3, n = m + MM * 3, z = s * 6;
        let t = tr[k] * w0 + tr[k + 3] * w1 + tr[l] * w2 + tr[l + 3] * w3, M = ms[m] * x0 + ms[m + 3] * x1 + ms[n] * x2 + ms[n + 3] * x3; o0 += sK[z] * (pR * t + M) + sK[z + 3] * (pM * t + M);
        t = tr[k + 1] * w0 + tr[k + 4] * w1 + tr[l + 1] * w2 + tr[l + 4] * w3; M = ms[m + 1] * x0 + ms[m + 4] * x1 + ms[n + 1] * x2 + ms[n + 4] * x3; o1 += sK[z + 1] * (pR * t + M) + sK[z + 4] * (pM * t + M);
        t = tr[k + 2] * w0 + tr[k + 5] * w1 + tr[l + 2] * w2 + tr[l + 5] * w3; M = ms[m + 2] * x0 + ms[m + 5] * x1 + ms[n + 2] * x2 + ms[n + 5] * x3; o2 += sK[z + 2] * (pR * t + M) + sK[z + 5] * (pM * t + M);
      } o[0] = o0; o[1] = o1; o[2] = o2;
    }
    function doRow(j) { const e = elOf(j / (H - 1)), dy = Math.sin(e), dh = Math.cos(e), ss = Math.sqrt(Math.max(0, 1 - cur.mu * cur.mu)), dk = .5 * sstep(-.035, -.11, cur.mu), r0 = rowOf(cur.h, dy); for (let i = 0; i < W; i++) { const ca = Math.cos(i / (W - 1) * PI), cosS = dy * cur.mu + dh * ca * ss, k = j * W + i; cell(r0, dy, dh * ca, cosS, cur.mu, ss, o3); for (let q = 0; q < 3; q++) lut[k * 3 + q] = o3[q]; if (dk > 0) lut[k * 3] *= 1 - dk * (1 - Math.max(0, ca) ** 2 * (1 - .5 * j / H)); put(k); } }
    function put(k) { if (half) { half[k * 4] = f2h(lut[k * 3] * cur.g); half[k * 4 + 1] = f2h(lut[k * 3 + 1] * cur.g); half[k * 4 + 2] = f2h(lut[k * 3 + 2] * cur.g); } else for (let q = 0; q < 3; q++) u8[k * 4 + q] = B8(Math.sqrt(lut[k * 3 + q] * cur.g / 2)); }
    let u8 = null;
    return {
      W, H, cur, get tex() { return tex; }, get half() { return !!half; },
      init() { const ok = GL2 || (R.extensions.get('OES_texture_half_float') && R.extensions.get('OES_texture_half_float_linear')); if (ok) { half = new Uint16Array(W * H * 4).fill(0x3c00); tex = dataTex(half, W, H, { clamp: 1, nomip: 1, type: THREE.HalfFloatType }); } else { u8 = new Uint8Array(W * H * 4).fill(255); tex = dataTex(u8, W, H, { clamp: 1, nomip: 1 }); } },
      haze(b) { if (Math.abs(b / bM - 1) < .02 && cur.ok) return false; bM = b; buildT(); buildM(); cur.ok = 1; return true; },
      set(mu, h, elH) { cur.g = gainOf(Math.asin(mu) * R2D); cur.mu = mu; cur.h = Math.max(30, h); cur.elH = elH; },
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
vec3 lowC(vec3 d){ vec3 h = vec3(d.x, max(d.y, .02), d.z); float s = max(dot(d, uSun), 0.); return mix(mix(skyL(h) * .55 + uAmb * .55 + uSunC * .10 * smoothstep(-.02, .07, uSun.y) * (1. + 2. * s * s * s * s), uInC, uFg), ovcL(d), uOvc); }
/** haze between the camera and a point at distance D and height y1 in direction d */
vec3 aerial(vec3 c, vec3 d, float D, float y1){
  float dy = y1 - uCY, a0 = exp(-max(uCY, 0.) / 1500.), a1 = exp(-max(y1, 0.) / 1500.);
  float r = abs(dy) < 60. ? (a0 + a1) * .5 : 1500. * (a0 - a1) / dy, ra = .5 * (exp(-uCY / 8000.) + exp(-y1 / 8000.));
  vec3 Te = exp(-D * (vec3(5.8e-6, 13.5e-6, 33.1e-6) * .55 * ra + uHz.x * r));
  Te *= 1. - smoothstep(uEnd * .62, uEnd, D);
  float sg = max(dot(d.xz, uSunH) / (length(d.xz) + 1e-4), 0.); sg *= sg; sg *= sg * (1. - smoothstep(.02, .16, uSun.y)) * smoothstep(.005, -.12, d.y - sin(uElH));
  c = c * Te + skyF(normalize(vec3(d.x, max(d.y, sin(uElH)), d.z))) * mix(vec3(1.), vec3(.34, .46, .60), sg) * (1. - Te);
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
  const mat = (vs, fs, uni, o = {}) => { const m = keep(new THREE.ShaderMaterial(Object.assign({ vertexShader: VCOM + vs, fragmentShader: 'varying vec3 vP;\n' + ATMO + fs, uniforms: Object.assign({}, U, uni), fog: false }, o))); m.defines = Object.assign({ QL: qual }, m.defines, SKY.half ? { HALFSKY: 1 } : {}); return m; };

  // ================================================================ terrain
  const TER = (() => {
    const E = 1e-3; let mtl = null, grp = null, index = null, gridA = null, roots = [], count = 0, built = 0, now = 0; const pool = [], queue = []; let nC = null;   // nC: country normals on the CPU
    const UT = { tCol: { value: null }, tCls: { value: null }, tN: { value: null }, tACol: { value: null }, tACls: { value: null }, tAIn: { value: null }, tAN: { value: null }, tFld: { value: null }, tFor: { value: null }, tUrb: { value: null }, tNit: { value: null }, tNoi: { value: null }, tWav: { value: null }, tCov: { value: null },
      mCol: { value: new THREE.Vector4() }, mCls: { value: new THREE.Vector4() }, mN: { value: new THREE.Vector4() }, mACol: { value: new THREE.Vector4() }, mACls: { value: new THREE.Vector4() }, mAIn: { value: new THREE.Vector4() }, mAN: { value: new THREE.Vector4() }, uAF: { value: 0 }, uAFi: { value: 0 },
      uSnow: { value: new THREE.Vector4(3800, 0, 0, 0) }, uPeri: { value: new THREE.Vector2(1e6, 0) }, uKR: { value: 300 }, uWet: { value: 0 }, uNight: { value: 0 }, uWO: { value: [0, 1, 2, 3].map(() => new THREE.Vector2()) }, uWind: { value: 6 }, uCS: { value: new THREE.Vector4(0, 0, 1, 0) }, uCSh: { value: 1000 }, uCR: { value: 40000 }, uLL: { value: new THREE.Vector4() }, uLLd: { value: v3(0, 0, -1) }, uK: { value: KS * 2 }, uPix: { value: .001 } };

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
uniform vec4 mCol, mCls, mN, mACol, mACls, mAIn, mAN, uSnow, uCS, uLL; uniform float uAF, uAFi, uWet, uNight, uWind, uCSh, uPix, uKR; uniform float uCR; uniform vec2 uWO[4], uPeri; uniform vec3 uLLd, uMoonC;
vec2 un(vec2 e){ e = e * 2. - 1.; return e * abs(e) * 2.; }
/** smooth (B-spline) look-up: the coarse country raster shows no squares; a = shore distance code */
vec4 cub(sampler2D t, vec2 u, vec2 n){ vec2 p = u * n - .5, f = fract(p); p -= f; vec2 f2 = f * f, f3 = f2 * f, w0 = (1. - f) * (1. - f) * (1. - f) / 6., w1 = (4. - 6. * f2 + 3. * f3) / 6., w3 = f3 / 6., w2 = 1. - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3, a = (p - .5 + w1 / g0) / n, b = (p + 1.5 + w3 / g1) / n;
  return (texture2D(t, a) * g0.x + texture2D(t, vec2(b.x, a.y)) * g1.x) * g0.y + (texture2D(t, vec2(a.x, b.y)) * g0.x + texture2D(t, b) * g1.x) * g1.y; }
/** tufa valleys around Göreme: depth in metres, the same as GEO.vadi */
float vadi(vec2 p){ float r = sin(p.x / 41. + 2. * sin(p.y / 97.)) * sin(p.y / 37. + 2. * sin(p.x / 83.)) * .11 + .05 * sin(p.x / 230. + p.y / 170.), a = abs(sin(p.y / 430. + 1.9 * sin(p.x / 900. + .4) + .7 * sin(p.x / 370. + p.y / 1100.))) + r, b = abs(sin(p.x / 520. + 1.5 * sin(p.y / 760. + 1.3) + .6 * sin(p.y / 290. - p.x / 830.))) + r;
  return (1. - smoothstep(.55, .95, length(p) / 5200.)) * max(62. * (1. - smoothstep(.10, .42, a)), 38. * (1. - smoothstep(.06, .30, b))); }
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
  float sd = -300.;                                             // metres to the shore, + on water
  if (kA < 1.) {
    vec2 k = vP.xz * mCls.zw + mCls.xy + wob * 260. * mCls.zw; cls = texture2D(tCls, k).rgb;
    #if QL > 0
    vec4 c0 = px < 90. ? cub(tCol, uC, CSZ) : texture2D(tCol, uC);
    #else
    vec4 c0 = texture2D(tCol, uC);
    #endif
    sd = (c0.a * 2. - 1.) * 1200. + ((nA.a - .5) * 190. + (nB.a - .5) * 46.) * (1. - smoothstep(60., 300., px));                    // coarse raster: noise gives the line its small bays and capes
    vec2 off = mix(wob * 330., par2 * 330., near * (1. - cls.b) * (1. - cls.g) * .8 * step(sd, -400.));
    if (abs(sd) < 1100.) { vec2 e = mCol.zw * 500., q = vec2(texture2D(tCol, uC + vec2(e.x, 0.)).a - texture2D(tCol, uC - vec2(e.x, 0.)).a, texture2D(tCol, uC + vec2(0., e.y)).a - texture2D(tCol, uC - vec2(0., e.y)).a); off = off * .3 * smoothstep(100., 1100., abs(sd)) + q / (length(q) + .08) * (sd > 0. ? 1. : -1.) * max(0., 850. - abs(sd)); }   // colour from inside the sea or the land, not from the mixed pixels between
    col = lin(abs(sd) < 1100. || px > 90. ? texture2D(tCol, uC + off * mCol.zw).rgb : mix(c0.rgb, texture2D(tCol, uC + off * mCol.zw).rgb, .75)); g = un(texture2D(tN, vP.xz * mN.zw + mN.xy).rg);
  }
  if (kA > 0.) {
    vec3 k = texture2D(tACls, vP.xz * mACls.zw + mACls.xy + wob * 30. * mACls.zw).rgb; vec4 c0 = texture2D(tACol, uAc); float da = (c0.a * 2. - 1.) * uKR + ((nB.a - .5) * 22. + (nB.b - .5) * 9.) * (1. - smoothstep(6., 40., px)); if (kA < 1.) da = mix(clamp(sd, -300., 300.), da, kA); sd = kA < 1. && abs(sd) > 300. && abs(da) >= 299. ? sd : da;
    float pk = near * (1. - max(k.b, max(k.g, step(-60., sd)))), sh1 = 1. - smoothstep(20., 110., abs(sd)); vec2 q = uAc + mix(wob * 14. * (1. - sh1), par2 * 62., pk) * mACol.zw;
    if (sh1 > 0.) { vec2 e = mACol.zw * 60., h = vec2(texture2D(tACol, uAc + vec2(e.x, 0.)).a - texture2D(tACol, uAc - vec2(e.x, 0.)).a, texture2D(tACol, uAc + vec2(0., e.y)).a - texture2D(tACol, uAc - vec2(0., e.y)).a); q += h / (length(h) + .06) * (sd > 0. ? 1. : -1.) * sh1 * 62. * mACol.zw; }
    vec3 c = lin(texture2D(tACol, q).rgb);
    #if QL > 0
    if (px < 40.) c = mix(c, lin(texture2D(tACol, q, 2.).rgb), .45 * near * (1. - smoothstep(10., 40., px)) * (1. - sh1));
    #endif
    vec2 h = un(texture2D(tAN, vP.xz * mAN.zw + mAN.xy).rg); col = mix(col, c, kA); cls = mix(cls, k, kA); g = mix(g, h, kA); }
  if (kI > 0.) {                                                // 10 m pixels: ragged outlines from noise, more local contrast, and whole parcels in one tone when seen from low down
    float kn = 1. - smoothstep(4., 16., px); vec4 nC = texture2D(tNoi, w / 128. + .4); vec2 q = uI + (nC.ab - .5) * 24. * kn * mAIn.zw; vec3 ci = lin(texture2D(tAIn, q).rgb);
    #if QL > 0
    if (kn > 0.) { float pk = kn * (1. - smoothstep(.25, .7, max(cls.b, cls.g))) * step(sd, -60.) * smoothstep(.1, .5, vFoot); vec3 cm = lin(texture2D(tAIn, uI, 3.5).rgb); float li = dot(ci, vec3(.3, .59, .11)), lm = dot(cm, vec3(.3, .59, .11)); ci *= mix(1., clamp(1. + .6 * (li - lm) / max(li, .02), .72, 1.35) * (1. + .7 * smoothstep(.07, .015, li)), kn); if (pk > .01) ci = mix(ci, lin(texture2D(tAIn, uI + par2 * 62. * mAIn.zw, 1.5).rgb), pk * .75); ci *= 1. + (nC.b - .5) * .35 * kn; }
    #endif
    col = mix(col, ci, kI); }
  float foot = vFoot, fine = max(kA * .5, kI);                 // fine: how much the imagery already shows
  g *= smoothstep(0., .25, foot);
  vec2 vq = vP.xz - uPeri; float pd = length(vq) / 5200., vd = 0.; if (pd < 1.) { vec2 e = vec2(14., 0.); vd = vadi(vq); g -= vec2(vadi(vq + e.xy) - vadi(vq - e.xy), vadi(vq + e.yx) - vadi(vq - e.yx)) / 28.; }
  float slope = length(g);
  // ---- land cover masks sharpened with noise: at a distance the mean stays right
  float sh = mix(.13, .24, fine), tree = smoothstep(.5 - sh, .5 + sh, cls.b + nz * mix(1.25, .7, fine)) * smoothstep(.0, .12, cls.b);
  float urb = smoothstep(.42 - sh, .42 + sh, cls.g + nz * mix(.9, .5, fine)) * smoothstep(.02, .16, cls.g) * smoothstep(.0, .3, foot);
  tree *= smoothstep(.1, .7, foot) * (1. - urb * .8);
  float we = clamp(px * .55, 1.5, 420.), water = smoothstep(-we, we, sd - smoothstep(30., 0., abs(sd)) * 2.) * max(smoothstep(.02, .3, foot), smoothstep(.0002, .003, foot) * smoothstep(4., 30., sd)), beach = smoothstep(-16. - 46. * nB.a * (1. - .7 * sat(cls.g * 1.6)), -5., sd) * (1. - smoothstep(20., 70., px)) * smoothstep(.1, .5, foot);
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
    float edge = smoothstep(.52, .75, f.b), clr = smoothstep(.22, .42, foot), hedge = sat(f.b * 2.) * (1. - edge) * clr;   // clr: nothing grows high under the approach
    float arid = sat((col.r - col.g * .92) * 9.);                  // brown steppe or green land
    vec3 par = mix(vec3(1.10, 1.02, .84), mix(vec3(.80, 1.02, .72), vec3(.98, .97, .92), arid), f.g) * (.70 + .60 * f.r);
    float kf = farm * near * mix(.80, .56, fine) * mix(.62, 1., smoothstep(.32, .6, nL.a + nz * .3));
    float salt = smoothstep(.30, .40, bL) * (1. - smoothstep(.02, .1, cls.g)) * (1. - kI); farm *= 1. - salt; kf *= 1. - salt;
    alb *= mix(vec3(1.), par, kf); alb = mix(alb, alb * vec3(.42, .55, .36), sat(hedge * .8) * kf * (1. - .7 * arid)); alb = mix(alb, alb * 1.22 + .012, edge * .5 * kf);
    float gh = smoothstep(.13, .36, bL) * farm * near * (kA - kI * kA); if (gh > .01) { float q = smoothstep(f.r - .10, f.r + .10, gh * 1.05); alb = mix(alb, mix(alb * .62, vec3(.25, .26, .255) * (.75 + .5 * f.g), q), smoothstep(.02, .25, gh) * .85); }
    if (D < 5000.) { float th = f.a * PI, q = dot(w, vec2(-sin(th), cos(th))) * 1.15; alb *= 1. + (sin(q) * .16 + sin(q * .27) * .10) * kf * (1. - smoothstep(.8, 2.3, px)) * step(.3, fract(f.r * 7.3)); }
    float wild = (1. - farm) * (1. - urb) * foot;
    alb *= 1. + (nB.b - .5) * .8 * wild * mix(.9, .6, fine) + (nA.b - .5) * .35 * wild; if (D < 7000.) alb *= 1. + (texture2D(tNoi, w / 128. + .4).b - .5) * .5 * (1. - smoothstep(1500., 7000., D)) * (1. - urb) * foot;
    float rock = smoothstep(.46, .95, slope + (nA.b - .5) * .55) * foot * smoothstep(.85, 1., pd); vec3 rc = mix(vec3(bL), col, .35) * vec3(1.10, 1.03, .95) + .035;
    rc *= .78 + .44 * nB.b; rc *= .9 + .2 * sin(yy * .11 + nA.a * 14.); alb = mix(alb, rc, rock * .75 * (1. - tree * .7));
    alb = mix(alb, mix(vec3(.30, .34, .36), vec3(.46, .455, .44), smoothstep(.36, .60, nL.a * .55 + nA.a * .45)) * (.84 + .24 * nB.b), salt * .92); wild *= 1. - salt;
    if (pd < 1.) {                                                // Göreme: pale banded walls, gardens on the valley floors, vineyards and scrub above
      float in1 = 1. - smoothstep(.75, 1., pd), wall = smoothstep(.10, .30, slope + (nB.b - .5) * .10) * smoothstep(1., 5., vd), dg = smoothstep(26., 36., vd) * (1. - smoothstep(.10, .24, slope)), bd = yy + nA.a * 5. + nB.a * 2.;
      vec3 tuf = mix(vec3(.58, .49, .37), vec3(.60, .42, .32), smoothstep(.40, .62, nL.a * .7 + nL.b * .3)); tuf = mix(tuf, vec3(.70, .64, .53), smoothstep(-.2, .8, sin(bd * .33)) * .6); tuf *= (.74 + .46 * nB.b) * (.90 + .12 * sin(bd * 1.15 + nB.b * 3.) * (1. - smoothstep(1., 5., px)));
      float thinS = smoothstep(.46, .66, nA.a * .55 + nB.b * .45) * .55 * (1. - urb); alb = mix(alb, tuf * .54, max(wall * .94, thinS) * in1 * (1. - .6 * dg));
      alb = mix(alb, mix(vec3(.12, .13, .055), vec3(.045, .075, .025), smoothstep(.42, .58, nB.a)) * (.8 + .5 * nB.b), dg * in1 * .80 * (1. - urb)); wild *= 1. - wall * in1; farm *= 1. - max(wall, dg) * in1; }
    alb = mix(alb, mix(vec3(.36, .31, .23), vec3(.17, .16, .145), clamp(slope * 2.4 + cls.b * .5 + urb * .9 + (nA.b - .5), 0., 1.)) * (.8 + .4 * nB.b), beach * .72 * smoothstep(-.35, .25, nA.a - .5 + .22)); wild *= 1. - beach; farm *= 1. - beach;
    // forest canopy and single bushes
    float orch = kf * clr * step(.80, fract(f.r * 13.)) * .62 * (1. - arid * .5) * (1. - smoothstep(.02, .08, f.b)); vec4 fo = texture2D(tFor, w / 256.), fo2 = texture2D(tFor, w / 1024. + .43);
    float bush = wild * clr * (1. - rock) * smoothstep(.54, .80, fo2.r * .50 + nB.a * .62) * .9 * (1. - arid * .35), tr = max(max(tree, bush), orch), fo2k = near * smoothstep(400., 3000., D);
    float dt = 1. - smoothstep(2500., 14000., D); float thin = dt * (1. - smoothstep(.80, 1., tr)), tsh = 0.;
    if (thin > 0. && tr > .01) { if (D < 3500. && uSun.y > .05) { vec4 q = texture2D(tFor, (w + uSunH * min(7., 3.5 / uSun.y)) / 256.); tsh = step(q.g, tr) * smoothstep(.2, .5, q.r) * thin * (1. - smoothstep(2000., 3500., D)); } tr = mix(tr, smoothstep(fo.g - .03, fo.g + .03, tr) * smoothstep(.26, .50, fo.r), thin); }
    vec3 cd = col * min(1., .075 / max(bL, .001)); vec3 fc = mix(cd, vec3(.030, .046, .016) + cd * .26, mix(.70, .84, dt)) * (.80 + .4 * nA.a) * mix(vec3(1.), vec3(1.16, 1.03, .72), (fo2.g - .5) * .9);
    fc *= mix(1., .40 + 1.05 * fo.r + (fo2.g - .5) * .3, dt); fc *= mix(1., .62 + .62 * fo2.r, fo2k);
    fc = mix(fc, alb * .62, max(.65 * arid, .8 * near * (1. - smoothstep(0., .25, max(tree, orch)))) * (1. - tree));   // low scrub keeps the tone of its field
    alb *= 1. - .5 * tsh; alb = mix(alb, fc, tr); g += (fo.ba - .5) * 2.6 * tr * dt + (fo2.ba - .5) * .7 * tr * fo2k;
    alb *= mix(1., 1.10, (1. - tr) * smoothstep(.15, .5, cls.b) * (1. - fine) * near);  // clearings brighter, the mean colour stays
    // open ground inside the airport fence: worn soil and turf with ragged borders instead of the soft spots of the picture
    if (foot < .6 && px < 26.) { vec4 nD = texture2D(tNoi, w / 128. + .4); float k = (1. - smoothstep(.1, .6, foot)) * (1. - urb) * (1. - tr) * (1. - smoothstep(10., 26., px)), s = smoothstep(.15, .23, bL + (nB.a - .5) * .15 + (nD.b - .5) * .13);
      alb = mix(alb, mix(mix(alb, vec3(.092, .108, .050) * clamp(bL * 8., .7, 1.3), .45), alb * vec3(1.04, .97, .86), s) * (.86 + .28 * nD.a) * (.88 + .24 * nB.b), k * .8); }
    // grass close up
    float grass = (1. - tr) * (1. - urb) * (1. - rock) * (1. - smoothstep(250., 1400., D));
    float lawn = grass * (1. - smoothstep(.0, .5, foot)) * (1. - smoothstep(900., 2600., D)); alb = mix(alb, vec3(.105, .118, .055) * (.75 + .5 * nB.a) * clamp(bL * 8., .75, 1.35), lawn * .72);
    #if QL < 1
    if (grass > 0.) { alb *= 1. + grass * (texture2D(tNoi, w / 64. + .2).a - .5) * .34; if (D < 400.) { vec4 g0 = texture2D(tNoi, w / 5.); alb *= 1. + grass * ((g0.a - .5) * .55 + (g0.b - .5) * .45) * (1. - smoothstep(60., 400., D)); } }
    #else
    if (grass > 0.) { vec4 g1 = texture2D(tNoi, w / 16.), g2 = texture2D(tNoi, w / 64. + .2); alb *= 1. + grass * (((g1.a - .5) * .26 + (g1.b - .5) * .16) * (1. - smoothstep(120., 900., D)) + (g2.a - .5) * .24); alb = mix(alb, alb * vec3(.86, 1.08, .78), grass * smoothstep(.45, .7, g2.b) * .4); if (D < 260.) { vec4 g0 = texture2D(tNoi, w / 4.), gb = texture2D(tNoi, w / 1. + .3); float n0 = grass * (1. - smoothstep(60., 260., D)), n9 = grass * (1. - smoothstep(12., 70., D)); alb *= 1. + ((g0.a - .5) * .42 + (g0.b - .5) * .34) * n0 + ((gb.a - .5) * .7 + (gb.b - .5) * .6) * n9; alb = mix(alb, dot(alb, vec3(.4)) * vec3(1.16, 1.06, .62), smoothstep(.52, .8, gb.a * .5 + g0.a * .5) * .5 * n0); } }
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
    float s2v = (.0030 + .0050 * sp) * (2.6 - f0 - .6 * f1) * patchy;
    vec3 n = normalize(vec3(-sl.x, 1., -sl.y)); float cv = max(dot(-V, n), .03); vec3 r = reflect(V, n); r.y = abs(r.y) + sqrt(s2v) * .35; r = normalize(r);
    float F = .02 + .98 * pow(1. - cv, 5.) / (1. + 14. * sqrt(s2v)); 
    vec3 H = normalize(uSun - V); vec2 dh = -H.xz / max(H.y, .05) - sl; float pr = exp(-dot(dh, dh) / (2. * s2v)) / (2. * PI * s2v), Fh = .02 + .98 * pow(1. - max(dot(H, uSun), 0.), 5.);
    vec3 spec = uSunC * min(Fh * pr / (4. * max(-V.y, .04) * pow(H.y, 4.)) * PI * .30, 14.) * smoothstep(-.01, .05, uSun.y) * sunV;
    float shal = exp(-max(sd, 0.) / (26. + 40. * nA.b)) * (1. - lake * .75) * (1. - smoothstep(25., 120., px)); vec3 wc = col * vec3(1.1, 1.38, 1.5); wc = mix(wc, dot(col, vec3(.3, .59, .11)) * vec3(.32, 1.50, 2.85), (1. - lake) * .8); wc = mix(wc, vec3(.045, .150, .155) * (.8 + .5 * nB.a), shal * .55); vec3 body = wc * (uSunC * max(uSun.y, 0.) * sunV * 1.05 + amb * .85); 
    vec3 o = mix(body, skyF(r) * mix(1., .93, uOvc), F) + spec; o += vec3(.6, .7, .9) * uFl.w * .05 * F;
    // foam: lines along the shore and white horses
    float dist = sd, fo = 0., wind2 = smoothstep(.45, 1.1, sp);
    if (px < 60.) { float ph = dist * .16 + uT * .35 + (nB.a - .5) * 9. + s1.x * 2.; fo = (.5 + .5 * sin(ph)) * max(0., exp(-max(dist, 0.) / 12.) - .06) * step(0., dist) * smoothstep(.25, .7, texture2D(tNoi, w / 64.).b + .2); fo += max(0., exp(-max(dist, 0.) / 3.5) - .02) * .55; fo *= (.30 + .7 * smoothstep(.1, .9, sp)) * (.45 + .9 * nL.b) * (1. - smoothstep(15., 60., px)) * mix(1., .3, lake); }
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
    e *= mix(1., .16, (1. - smoothstep(.03, .11, abs(V.y))) * (1. - smoothstep(4000., 9000., D)));   // seen very flat from close by the points would smear into long streaks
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
    /** openness of the ground near an airport: 0 inside the fence, 1 from 3 km on, low under the approach paths where nothing tall may stand */
    const footF = (a, X, Z, e) => { let f = sstep(0, 700, e) * .55 + sstep(700, 3000, e) * .45; if (e > 0 && f > .2) for (const q of a.rwys) { const ux = (q.x2 - q.x) / q.len, uz = (q.z2 - q.z) / q.len, dx = X - q.x, dz = Z - q.z, l = dx * ux + dz * uz; if (l > 0 || l < -1860) continue; const o = Math.abs(dz * ux - dx * uz) - 90 + l * .06; if (o < 160) f = Math.min(f, lerp(.2, 1, sstep(0, 160, Math.max(o, -1700 - l)))); } return f; };
    let foots = {};                                  // icao → radius of the footprint
    const footR = a => foots[a.icao] || (foots[a.icao] = a.foot.reduce((m, p) => Math.max(m, Math.hypot(p[0], p[1])), 0));
    const near5 = (x, z, s) => { for (const k in APTS) { const a = APTS[k]; if (rectD(x, z, s, a) < footR(a) + 3100) return a; } return null; };
    /** airports whose 60 km circle touches a square: [] none, one, or several */
    const nearP = (x, z, s) => { const l = []; for (const k in APTS) if (rectD(x, z, s, APTS[k]) < 60000) l.push(APTS[k]); return l; };
    /** the same heights as GEO.h, with what is known about the chunk: J.ap airports within 60 km, J.ist touches the İstanbul heights, J.sea near the open sea */
    function height(X, Z, J) {
      let y = GEO.sample(GEO.dem, X, Z); if (J.ist) y = GEO.istH(y, X, Z); let a = null, b = 3.6e9; for (const q of J.ap) { const dx = X - q.x, dz = Z - q.z, d = dx * dx + dz * dz; if (d < b) { b = d; a = q; } }
      if (a) { const rs = GEO.aptDem[a.icao]; if (rs) { const q = Math.min(X - rs.x0, Z - rs.z0, rs.x0 + rs.mpp * (rs.w - 1) - X, rs.z0 + rs.mpp * (rs.h - 1) - Z); if (q > 0) y = lerp(y, GEO.sample(rs, X, Z), sstep(0, 4000, q)); } }
      if (J.sea) y = GEO.coast(y, X, Z); if (a && b < (footR(a) + 520) ** 2) { const e = GEO.footDist(a, X, Z); if (e < 500) y = lerp(GEO.plane(a, X, Z), y, sstep(0, GEO.footW(y), e)); } if (J.vad) y -= GEO.vadi(X, Z); return y > 0 ? y : 0;
    }
    /** does the shore line matter anywhere in this square? */
    function seaIn(x, z, s) { const m = GEO.dem, q = GEO.seaW; if (!q) return false; const i0 = clamp(Math.floor((x - m.x0) / m.mpp), 0, m.w - 1), i1 = clamp(Math.ceil((x + s - m.x0) / m.mpp), 0, m.w - 1), j0 = clamp(Math.floor((z - m.z0) / m.mpp), 0, m.h - 1), j1 = clamp(Math.ceil((z + s - m.z0) / m.mpp), 0, m.h - 1); for (let j = j0; j <= j1; j++) for (let i = i0, k = j * m.w + i0; i <= i1; i++, k++) if (q[k]) return true; return false; }
    const tmpH = new Float32Array(NV * NV), tmpF = new Float32Array(NV * NV); let job = null;
    /** heights of a chunk, row by row, until time t1; returns true when the chunk is complete */
    function fill(nd, t1) {
      if (!job || job.nd !== nd) { const ap = nearP(nd.x, nd.z, nd.s), a = near5(nd.x, nd.z, nd.s); const I = GEO.istDem; job = { nd, ap, a, sea: seaIn(nd.x, nd.z, nd.s), vad: rectD(nd.x, nd.z, nd.s, { x: GEO.VX, z: GEO.VZ }) < 5000, ist: !!I && nd.x + nd.s > I.x0 && nd.z + nd.s > I.z0 && nd.x < I.x0 + I.mpp * I.w && nd.z < I.z0 + I.mpp * I.h, fr: a ? (footR(a) + 3100) ** 2 : 0, j: 0, lo: 1e9, hi: -1e9 }; }
      const J = job, { x, z, s } = nd, g = s / N, a = J.a, A = nd.geo.attributes.aH, d = A.array;
      for (; J.j < NV; J.j++) {
        if (t1 && performance.now() > t1) return false;
        for (let i = 0, k = J.j * NV; i < NV; i++, k++) {
          const X = x + i * g, Z = z + J.j * g; let f = 1, e = 1e9; if (a) { const dx = X - a.x, dz = Z - a.z; if (dx * dx + dz * dz < J.fr) { e = GEO.footDist(a, X, Z); f = footF(a, X, Z, e); } }
          let h = height(X, Z, J);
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
      pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); let shown = 0; const lim = [31, 45, 56][qual], KM = qual ? .55 : .38; KS = clamp(KS * (api.shown > lim + 4 ? .97 : api.shown > lim ? .985 : api.shown < lim - 9 ? 1.006 : 1), KM, KQ); const b1 = st.b * 750 * (1 - Math.exp(-Math.max(o.y - 900, 60) / 750)) / Math.max(o.y - 900, 60) + 8e-6 + (o.y < st.hc ? st.bl * .6 : 0) + U.uIn.value * .5, span = clamp(4.6 / b1, 9000, 250000); U.uEnd.value = span;
      // select; far too many chunks (a sudden turn towards the ground) are coarsened within the same frame
      for (let pass = 0; pass < 6; pass++) {
        list.length = 0; want.length = 0; let c = 0; for (const r of roots) { if (r.stale) { r.q = 0; want.push(r); } visit(r, false); }
        for (const n of list) { const x = n.x - o.x, y = -o.y, z = n.z - o.z, cd = cdrop(x + n.s / 2, z + n.s / 2) + (n.s > 60000 ? 4000 : 0); box.min.set(x, n.lo + y - cd - 20, z); box.max.set(x + n.s, n.hi + y + 20, z + n.s); n.vis = box.distanceToPoint(ZERO) < span && fr.intersectsBox(box); if (n.vis) c++; }
        if (c <= lim + 6 || KS <= KM + .01) break; KS = Math.max(KM, KS * .93);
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
      mat: () => mtl, UT, slopeAt, footR, footF,
      /** height of the finest terrain mesh, visual relief included */
      surf(X, Z) { let h = GEO.h(X, Z); const a = GEO.near(X, Z, 26000); let f = 1; if (a && Math.hypot(X - a.x, Z - a.z) < footR(a) + 3100) f = footF(a, X, Z, GEO.footDist(a, X, Z)); return f > .55 && h > 1 ? Math.max(.6, h + relief(X, Z) * (f - .55) / .45) : h; },
      /** steepness of the ground as the shader sees it (p: airport patch or null) */
      slope2(X, Z, p) { let D = p && GEO.aptDem[p.icao]; if (D && GEO.istDem && !GEO._in(D, X, Z)) D = GEO.istDem; if (!D) return slopeAt(X, Z) * 1.25; const m = D.mpp; return Math.hypot(GEO.sample(D, X + m, Z) - GEO.sample(D, X - m, Z), GEO.sample(D, X, Z + m) - GEO.sample(D, X, Z - m)) / (2 * m); },
      shown: 0, tris: 0, pending: 0, get count() { return count; }, get built() { return built; },
      init() {
        const m = GEO.META, D = GEO.dem, w = D.w, h = D.h, d = D.d, b = new Uint8Array(w * h * 4), en = g => B8(.5 + .5 * Math.sign(g) * Math.sqrt(Math.min(1, Math.abs(g) / 2))), i2 = .5 / D.mpp; nC = { w, h, d: new Uint8Array(w * h) }; const tw = w > R.capabilities.maxTextureSize ? w >> 1 : w, th = tw < w ? h >> 1 : h;
        for (let j = 0, k = 0; j < h; j++) { const up = j ? w : 0, dn = j < h - 1 ? w : 0; for (let i = 0; i < w; i++, k++) { const gx = (d[k + (i < w - 1 ? 1 : 0)] - d[k - (i ? 1 : 0)]) * i2, gz = (d[k + dn] - d[k - up]) * i2; b[k * 4] = en(gx * 1.25); b[k * 4 + 1] = en(gz * 1.25); b[k * 4 + 2] = B8(d[k] / 5200); b[k * 4 + 3] = 255; nC.d[k] = Math.min(255, Math.hypot(gx, gz) * 60); } }
        if (tw < w) for (let j = 0, k = 0; j < th; j++) for (let i = 0; i < tw; i++, k += 4) for (let q = 0, s = (j * 2 * w + i * 2) * 4; q < 4; q++) b[k + q] = (b[s + q] + b[s + 4 + q] + b[s + w * 4 + q] + b[s + w * 4 + 4 + q] + 2) >> 2;
        T.nor = dataTex(tw < w ? b.slice(0, tw * th * 4) : b, tw, th, { clamp: 1 }); UT.tN.value = T.nor;
        const blank = dataTex(new Uint8Array(4), 1, 1, { nomip: 1 }); T.blank = blank; for (const k of ['tACol', 'tACls', 'tAIn', 'tAN']) UT[k].value = blank;
        UT.tFld.value = T.fld; UT.tFor.value = T.fo; UT.tUrb.value = T.urb; UT.tNit.value = T.nit; UT.tNoi.value = T.noi; UT.tWav.value = T.wav; UT.tCov.value = T.cov;
        grp = new THREE.Group(); grp.name = 'terrain'; V.scene.add(grp); grid();
        const L = THREE.UniformsUtils.clone(THREE.UniformsLib.lights); mtl = mat(VS, FS, Object.assign(UT, L), { lights: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 6 }); mtl.defines.QL = qual; mtl.defines.CSZ = `vec2(${m.col.w}., ${m.col.h}.)`;
        const x1 = D.x0 + D.mpp * w, z1 = D.z0 + D.mpp * h; for (let x = Math.floor(D.x0 / ROOT) * ROOT; x < x1; x += ROOT) for (let z = Math.floor(D.z0 / ROOT) * ROOT; z < z1; z += ROOT) { const n = node(x, z, ROOT, null); roots.push(n); build(n); n.birth = -9; }
      },
      update, prune() { roots.forEach(prune); while (pool.length > 160) scrap(); },
      /** heights of an airport patch arrived: rebuild what it touches */
      stale(icao) { const a = APTS[icao]; if (!a) return; foots = {}; const go = n => { if (rectD(n.x, n.z, n.s, a) > (ASSETS.inIst(icao) ? 82000 : 36000)) return; if (n.ok) n.stale = true; if (n.ch) n.ch.forEach(go); }; roots.forEach(go); },
      /** build everything the camera would need at a point, in slices */
      async warm(x, y, z) { const o = V.org, k = { x: o.x, y: o.y, z: o.z }; for (let i = 0; i < 4000; i++) { const s = { x: o.x, y: o.y, z: o.z }; o.x = x; o.y = y; o.z = z; list.length = 0; want.length = 0; for (const r of roots) visit(r, false); o.x = s.x; o.y = s.y; o.z = s.z; const w = want.filter(n => n.q < 1e6 || n.stale); if (!w.length) break; const t0 = performance.now(); for (const n of w) { build(n); n.birth = -9; if (performance.now() - t0 > 14) break; } await idle(); } },
      dispose() { roots.forEach(free); roots = []; for (const m of pool) m.geometry.dispose(); pool.length = 0; if (grp) V.scene.remove(grp); count = 0; last.length = 0; }
    };
    return api;
  })();

  // ================================================================ airport imagery: which patch is bound, fading in and out
  const PATCH = (() => {
    const A = {}, UT = TER.UT; let cur = null, fade = 0, fadeA = 0, ist = null;
    const tex = (img, srgb) => { const t = new THREE.Texture(img); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(qual > 1 ? 8 : 4, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
    const set = (u, m, o) => { const sx = 1 / (m.mpp * m.w), sz = 1 / (m.mpp * m.h); u.value.set((o.x - m.x0) * sx + .5 / m.w, (o.z - m.z0) * sz + .5 / m.h, sx, sz); };
    /** colour raster with the shore distance raster (same grid) in its alpha channel, put together in strips; salt = whiten the salt lake */
    const rgba = async (img, km, w, h, salt) => {
      const d = new Uint8Array(w * h * 4), H = 128, c = document.createElement('canvas'), k = document.createElement('canvas'); c.width = k.width = w; c.height = k.height = H; const x = c.getContext('2d', { willReadFrequently: true }), y = k.getContext('2d', { willReadFrequently: true }); let K = null; try { K = await ASSETS.img(km); } catch (e) { }
      for (let j = 0; j < h; j += H) { const n = Math.min(H, h - j); x.drawImage(img, 0, -j, w, h); const a = x.getImageData(0, 0, w, n).data; if (K) { y.drawImage(K, 0, -j, w, h); const b = y.getImageData(0, 0, w, n).data; for (let i = 3; i < a.length; i += 4) a[i] = b[i - 3]; } else for (let i = 3; i < a.length; i += 4) a[i] = 0;
        if (salt) for (let v = 0; v < n; v++) { const Z = salt.z0 + (j + v) * salt.mpp; if (Math.abs(Z - 24000) > 48000) continue; for (let u = ((-174000 - salt.x0) / salt.mpp) | 0; u < (-108000 - salt.x0) / salt.mpp; u++) { const i = (v * w + u) * 4, l = (a[i] + a[i + 1] + a[i + 2]) / 765, q = sstep(.60, .74, l) * .85; if (q > 0) { a[i] += (222 - a[i]) * q; a[i + 1] += (221 - a[i + 1]) * q; a[i + 2] += (218 - a[i + 2]) * q; } } }
        d.set(a, j * w * 4); await idle(); }
      const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat), pot = GL2 || ((w & (w - 1)) === 0 && (h & (h - 1)) === 0); t.magFilter = THREE.LinearFilter; t.generateMipmaps = pot; t.minFilter = pot ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = Math.min(qual > 1 ? 8 : 4, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; if (R.initTexture) { R.initTexture(t); t.image = { data: null, width: w, height: h }; } await idle(); return t;
    };
    /** slopes of a height raster as RG */
    const normals = async D => { const w = D.w, h = D.h, d = D.d, b = new Uint8Array(w * h * 4), i2 = .5 / D.mpp, en = g => B8(.5 + .5 * Math.sign(g) * Math.sqrt(Math.min(1, Math.abs(g) / 2)));
      for (let j = 0, k = 0; j < h; j++) { for (let i = 0; i < w; i++, k++) { b[k * 4] = en((d[k + (i < w - 1 ? 1 : 0)] - d[k - (i ? 1 : 0)]) * i2); b[k * 4 + 1] = en((d[k + (j < h - 1 ? w : 0)] - d[k - (j ? w : 0)]) * i2); b[k * 4 + 3] = 255; } if ((j & 63) === 63) await idle(); }
      const n = new THREE.DataTexture(b, w, h, THREE.RGBAFormat); n.magFilter = THREE.LinearFilter; n.minFilter = THREE.LinearMipmapLinearFilter; n.generateMipmaps = true; n.needsUpdate = true; return n; };
    const KEYS = ['col', 'cls', 'nor'], let3 = a => { for (const k of KEYS) if (a[k]) a[k].dispose(); };
    /** colour, classes and slopes around an airport; the İstanbul area is one picture for both of its airports */
    const area = async (icao, m) => { const o = {}, I = ASSETS.inIst(icao) && GEO.istDem ? ASSETS.IST : null, q = I || m; const im = await ASSETS.img(q.col.file), cl = await ASSETS.img(q.cls.file); o.m = { col: q.col, cls: q.cls, dem: I ? I.dem : m.dem, in: m.in }; o.col = await rgba(im, I ? I.kiyi : ASSETS.kiyi(icao), q.col.w, q.col.h); o.cls = tex(cl); await upload(o.cls); o.cd = VEG.readCls(cl, q.cls.w, q.cls.h); o.nor = await normals(I ? GEO.istDem : GEO.aptDem[icao]); await upload(o.nor); return o; };
    const upload = async t => { if (R.initTexture) R.initTexture(t); await idle(); };
    const api = {
      A, tex, set, rgba, get cur() { return cur; }, get fade() { return fade; },
      async load(icao) {
        const m = GEO.META.apt[icao]; if (!m || A[icao]) return A[icao]; const a = A[icao] = { icao, m, ready: false }; let im; try { [im] = await Promise.all([ASSETS.img(m.in.file), ASSETS.apt(icao), ASSETS.inIst(icao) ? 0 : ASSETS.img(m.col.file).catch(() => 0)]); } catch (e) { delete A[icao]; throw e; }
        const sh = ASSETS.inIst(icao) && GEO.istDem; let o; if (sh) { if (!ist) ist = area(icao, m); o = await ist; a.sh = 1; } else o = await area(icao, m); a.in = tex(im); await upload(a.in);
        if (A[icao] !== a) { a.in.dispose(); if (!sh) let3(o); return null; } for (const k in o) a[k] = o[k]; a.ready = true;
        for (let c; (c = Object.keys(A)).length > 3;) { let o = null, od = -1; for (const k of c) { const p = APTS[k], e = Math.hypot(p.x - S.x, p.z - S.z); if (k !== icao && A[k].ready && e > od) { od = e; o = k; } } if (!o) break; api.drop(o); }   // about 33 MB each: only the nearest stay
        return a;
      },
      drop(icao) { const a = A[icao]; if (!a) return; delete A[icao]; delete ASSETS.cache[a.m.in.file]; if (!ASSETS.inIst(icao)) delete ASSETS.cache[a.m.col.file]; if (a.in) a.in.dispose(); if (!a.sh) let3(a); else if (!A.LTFM && !A.LTFJ && ist) { ist.then(let3); ist = null; } if (cur === a) { cur = null; fade = fadeA = 0; for (const k of ['tACol', 'tACls', 'tAIn', 'tAN']) UT[k].value = T.blank; UT.uAF.value = UT.uAFi.value = 0; } },
      update(dt, snap) {
        const o = V.org; let b = null, bd = 260000; for (const k in A) { const a = A[k]; if (!a.ready) continue; const p = APTS[k], d = Math.hypot(p.x - o.x, p.z - o.z) * (a === cur ? .85 : 1); if (d < bd) { bd = d; b = a; } }
        if (b !== cur) { const same = b && cur && b.col === cur.col; fade -= dt / 1.2; fadeA = same ? fadeA : fade; if (fade <= 0 || snap || !cur) { cur = b; fade = 0; if (!same) fadeA = 0; if (b) { UT.tACol.value = b.col; UT.tACls.value = b.cls; UT.tAIn.value = b.in; UT.tAN.value = b.nor; } } } else if (cur) { fade = snap ? 1 : Math.min(1, fade + dt / 1.2); fadeA = snap ? 1 : Math.min(1, Math.max(fadeA, fade) + dt / 1.2); }
        fade = Math.max(0, fade); fadeA = Math.max(0, fadeA); UT.uAF.value = cur ? fadeA : 0; UT.uAFi.value = cur ? fade : 0; const M = GEO.META; set(UT.mCol, M.col, o); set(UT.mCls, M.cls, o); set(UT.mN, M.dem, o);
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
            const w1 = a1 - .5 + .5 * (rd(N1, 512, X + .37 * 512, Z + .37 * 512, 2) - .5), w2 = rd(N1, 2048, X, Z, 2) - .5 + .5 * (a2 - .5), r = ka < 1 ? cover(X + w1 * 260, Z + w2 * 260, null) : c4; let wa = GEO.kiy ? (GEO.shore(X, Z) > -14 ? 1 : 0) : r[0], ur = r[1], tr = r[2]; if (ka > 0) { cover(X + w1 * 50, Z + w2 * 50, p); if (!GEO.kiy) wa = lerp(wa, c4[0], ka); ur = lerp(ur, c4[1], ka); tr = lerp(tr, c4[2], ka); }
            let e = 1e9; if (J.a) e = GEO.footDist(J.a, X, Z); const foot = J.a ? TER.footF(J.a, X, Z, e) : 1, fi = Math.max(ka * .5, 0), sh = lerp(.13, .24, fi), U1 = sstep(.42 - sh, .42 + sh, ur + nz * lerp(.9, .5, fi)) * sstep(.02, .16, ur) * sstep(0, .3, foot), hx = TER.slope2(X, Z, ka > .5 ? p : null), farm = (1 - sstep(.10, .24, hx)) * (1 - U1) * sstep(0, .5, foot);
            mk[k] = wa > .35 ? 0 : sstep(.5 - sh, .5 + sh, tr + nz * lerp(1.25, .7, fi)) * sstep(0, .12, tr) * sstep(.1, .7, foot) * (1 - U1 * .8); mk[k + 1] = wa > .35 ? 0 : (1 - farm) * (1 - U1) * foot * sstep(.22, .42, foot) * (1 - sstep(.46, .95, hx)); mk[k + 2] = wa > .35 ? 0 : farm * sstep(.22, .42, foot) * lerp(.80, .56, fi); mk[k + 3] = wa > .35 ? 0 : U1; mk[k + 4] = e < 160 || (J.a && J.a.rwys.some(q => { const ux = (q.x2 - q.x) / q.len, uz = (q.z2 - q.z) / q.len, l = (X - q.x) * ux + (Z - q.z) * uz, o = Math.abs((X - q.x) * -uz + (Z - q.z) * ux); return l < 0 && l > -1700 && o < 90 - l * .06; })) ? 0 : 1; mk[k + 5] = a2; }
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
    let m = null, st = null; const UD = { uIP: { value: new THREE.Matrix4() }, uStar: { value: 0 }, uMW: { value: new THREE.Matrix3() }, uMph: { value: 1 }, uRb: { value: 0 }, tNoi: { value: null } };
    // brightest stars: right ascension (h), declination (deg), magnitude
    const CAT = [6.752, -16.7, -1.46, 6.399, -52.7, -.74, 14.261, 19.18, -.05, 18.616, 38.78, .03, 5.278, 46, .08, 5.242, -8.2, .13, 7.655, 5.22, .34, 5.919, 7.41, .5, 19.846, 8.87, .76, 4.599, 16.51, .86, 13.42, -11.16, .97, 16.49, -26.43, 1.0, 7.755, 28.03, 1.14, 22.961, -29.62, 1.16, 20.69, 45.28, 1.25, 10.139, 11.97, 1.4, 7.577, 31.89, 1.58, 5.418, 6.35, 1.64, 5.438, 28.61, 1.65, 5.603, -1.2, 1.7, 5.679, -1.94, 1.75, 5.533, -.3, 2.2, 5.796, -9.67, 2.06, 11.062, 61.75, 1.79, 11.031, 56.38, 2.37, 11.897, 53.69, 2.44, 12.257, 57.03, 3.31, 12.9, 55.96, 1.77, 13.399, 54.93, 2.23, 13.792, 49.31, 1.86, 2.53, 89.26, 1.98, 14.845, 74.16, 2.08, 15.345, 71.83, 3.0, .675, 56.54, 2.24, .153, 59.15, 2.27, .945, 60.72, 2.47, 1.43, 60.24, 2.68, 1.906, 63.67, 3.38, 3.405, 49.86, 1.8, 3.136, 40.96, 2.1, 2.12, 23.46, 2.0, 1.162, 35.62, 2.05, .14, 29.09, 2.06, 23.063, 15.2, 2.48, 23.079, 28.08, 2.42, .22, 15.18, 2.83, 15.578, 26.71, 2.23, 20.37, 40.26, 2.2, 19.512, 27.96, 3.1, 20.77, 33.97, 2.46, 19.75, 45.13, 2.87, 3.79, 24.1, 2.87, 3.77, 24.05, 3.6, 3.82, 24.05, 3.6, 3.75, 24.3, 3.7, 17.56, -37.1, 1.62, 18.403, -34.38, 1.85, 18.921, -26.3, 2.02, 17.582, 12.56, 2.07, 9.46, -8.66, 1.98, 11.817, 14.57, 2.13, 10.333, 19.84, 2.28, 17.943, 51.49, 2.23, 6.629, 16.4, 1.93, 8.745, -54.7, 1.95, 8.16, -47.34, 1.78];
    const eq = (ra, de) => { const a = ra * PI / 12, d = de * D2R; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; };
    return {
      UD,
      init() {
        UD.tNoi.value = T.noi; const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
        m = new THREE.Mesh(g, mat('uniform mat4 uIP;\nvoid main(){ vec4 p = uIP * vec4(position.xy, 1., 1.); vP = p.xyz / p.w; gl_Position = vec4(position.xy, .999999, 1.); }', `
uniform vec3 uSunT, uSunR, uMoon, uMoonC; uniform float uStar, uMph, uRb; uniform mat3 uMW; uniform sampler2D tNoi;
void main(){
  vec3 d = normalize(vP), c = skyL(d);
  if (uStar > .01) { vec3 e = d * uMW; float b = dot(e, vec3(-.868, -.198, .456)), a = atan(dot(e, vec3(-.055, -.873, -.484)), dot(e, vec3(.494, -.445, .747)));   // Milky Way in galactic coordinates
    float n = texture2D(tNoi, vec2(a * .32, b * .8)).a, n2 = texture2D(tNoi, vec2(a * .9 + .3, b * 2.2)).a; c += vec3(.55, .62, .8) * .05 * uStar * exp(-b * b * 26.) * (.35 + .65 * cos(a) * .5 + .3) * smoothstep(.15, .85, n * .6 + n2 * .5) * smoothstep(0., .35, d.y); }
  float s = dot(d, uSunT), an = acos(clamp(s, -1., 1.));
  float up = smoothstep(uElH - .012, uElH + .004, asin(clamp(d.y, -1., 1.)));
  vec3 sun = uSunR * (exp(-an * 26.) * .10 + exp(-an * 90.) * .5 + exp(-an * 420.) * 3.) + uSunR * 26. * (1. - smoothstep(.0052, .0066, an)); c += sun * up;
  float mo = dot(d, uMoon); if (mo > .9996) { vec3 r = normalize(cross(uMoon, vec3(0., 1., .001))), u = cross(r, uMoon); vec2 q = vec2(dot(d, r), dot(d, u)) / .0082; float l = dot(q, q); if (l < 1.) { vec3 n = -uMoon * sqrt(1. - l) + r * q.x + u * q.y; float lit = smoothstep(-.03, .22, dot(n, uSunT)); float mar = texture2D(tNoi, q * .16 + .2).a; c = mix(c, vec3(1., .97, .9) * (.02 + lit * (.55 + .75 * smoothstep(.3, .62, mar))) + c * .5, up * (1. - smoothstep(.9, 1., l)) * sat(uMoonC.r * 60. + .15)); } }
  c += uMoonC * exp(-acos(clamp(mo, -1., 1.)) * 14.) * .55 * up;
  c += vec3(.5, .6, .9) * uFl.w * .10 * exp(-length(uFl.xyz) / 14000.) * (1. + 2. * max(dot(d, normalize(uFl.xyz + vec3(0., 1., 0.))), 0.));
  c = mix(c, ovcL(d), uOvc * .92);
  if (uRb > .004 && s < -.55) { float ra = (acos(clamp(-s, -1., 1.)) - .7156) * 57.3, rb = ra - 9.6; vec3 q = exp(-pow((vec3(ra) - vec3(.55, -.25, -1.0)) / .62, vec3(2.))) + .30 * exp(-pow((vec3(rb) + vec3(.9, -.3, -1.4)) / 1.0, vec3(2.))); c += uSunR * uRb * (q * .075 + .012 * smoothstep(0., -3., ra)) * smoothstep(uElH - .01, uElH + .03, asin(clamp(d.y, -1., 1.))); }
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
  /** wildfires with their smoke columns {x,y,z,k}: at most one of our own on a summer flight, and those the water bombers of the traffic are working on */
  const YAN = { l: [], own: null, t: 0, P: [[36.86, 28.20], [37.07, 28.02], [36.90, 31.47], [36.43, 30.37], [38.52, 26.56], [38.14, 27.08], [36.69, 29.10], [36.33, 33.72], [40.17, 26.32], [37.04, 30.45], [37.10, 27.62], [36.62, 31.85], [39.55, 26.75]],
    start(F) { this.own = null; const f = F && APTS[F.from], t = F && APTS[F.to], q = WX.doy > 160 && WX.doy < 275 && WX.rain < .1 && WX.th < .5; if (!q || hash(WX.doy | 0, F && F.from ? F.from.charCodeAt(2) * 31 + F.from.charCodeAt(3) + (F.to || '').charCodeAt(3) * 7 : 5) > .45) return; let b = null, bd = 95000; for (const p of this.P) { const [x, z] = GEO.xz(p[0], p[1]); for (const a of [t, f, F ? null : S]) if (a) { const d = Math.hypot(a.x - x, a.z - z) + (a === f ? 20000 : 0); if (d < bd && d > 9000) { bd = d; b = [x, z]; } } } if (b) this.own = { x: b[0], y: GEO.h(b[0], b[1]), z: b[1], k: 1 }; },
    update(dt) { if ((this.t -= dt) > 0) return; this.t = 2; const l = this.l; for (const f of l) f.on = 0; const put = (x, y, z) => { let f = l.find(q => Math.hypot(q.x - x, q.z - z) < 3000); if (!f) { if (l.length > 2) return; l.push(f = { x, y, z, k: l.length || dt === 0 ? .1 : 1, on: 1 }); } f.on = 1; }; if (this.own) put(this.own.x, this.own.y, this.own.z); const T = typeof TRAFIK !== 'undefined' && TRAFIK.list; if (T) for (const q of T) if (q.kind === 'amfi' && q.ates) put(q.ates[0], q.ates[2], q.ates[1]); const w = 1 - WX.rain * .8; for (let i = l.length - 1; i >= 0; i--) { const f = l[i]; f.k = approach(f.k, f.on * w, f.on ? .05 : .01); if (f.k <= 0 && !f.on) l.splice(i, 1); } } };
  const CL = (() => {
    // one record per kind; everything eases towards WX.cl so that weather may change at any time
    const LY = {}; for (const k of ['cu', 'st', 'cb', 'ci']) LY[k] = { k, a: 0, base: 1500, top: 2500, cov: 0 };
    const off = { x: 0, z: 0 }; let puffs = null, geo = null, sheet = null, cirrus = null, pt = 9; const ax = { x: 0, y: 0, z: 0 }, last = { x: 1e9, y: 0, z: 0, key: '' };
    const MAXP = 4200, iP = new Float32Array(MAXP * 4), iA = new Float32Array(MAXP * 4), iN = new Float32Array(MAXP * 4), raw = new Float32Array(MAXP * 13), ord = new Uint16Array(MAXP), key = new Float32Array(MAXP); let nP = 0; const nearP = []; let bufs = [];
    const UP = { tPuff: { value: null }, tNoi: { value: null }, uPO: { value: v3() }, uDark: { value: 0 }, uFar: { value: 40000 } };
    const US = () => ({ tCov: { value: T.cov }, tNoi: { value: T.noi }, tTop: { value: T.top }, tN: { value: T.nor }, mN: TER.UT.mN, uL: { value: new THREE.Vector4() }, uM: { value: new THREE.Vector4() }, uCO: { value: new THREE.Vector2() } });
    const SVS = `
uniform sampler2D tCov, tTop; uniform vec4 uL, uM; uniform vec2 uCO, uOW; varying float vH;
void main(){ vec3 p = position; vec2 q = p.xz + uCO; float D = length(p.xz), h = 0.;
  if (uM.y > .5) { float c = .62 * texture2D(tCov, q / 65536.).r + .38 * texture2D(tCov, q / 16384. + vec2(.31, .17)).r, b = texture2D(tTop, q / 16384.).r; h = ((c - .5) * 1.5 + (b - .5) * .8 * exp(-D / 40000.)) * uL.w; }
  vH = h; p.y = uL.x + h; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const SFS = `
uniform sampler2D tCov, tNoi, tN, tTop; uniform vec4 uL, uM, mN; uniform vec2 uCO; varying float vH;
void main(){
  float D = length(vP); vec3 V = vP / D; vec2 q = vP.xz + uCO; float yy = vP.y + uCY; vec4 a = texture2D(tCov, q / 65536.), b = texture2D(tCov, q / 16384. + vec2(.31, .17)); float c = .62 * a.r + .38 * b.r, al; vec3 col;
  if (uM.y < -.5) {                                    // cirrus
    vec2 r = q / 65536.; float s = texture2D(tCov, vec2(r.x * 1.0 + r.y, (r.y - r.x) * 3.)).a, t = texture2D(tCov, vec2((r.x + r.y) * 4., (r.y - r.x) * 9.) + s * .06).a, m = smoothstep(uL.z - .12, uL.z + .22, c);
    al = m * smoothstep(.36, .82, s * .62 + t * .42) * uL.y * .75; float f = max(dot(V, uSun), 0.); col = uSunC * (.34 + .5 * f * f * f * f) + uAmb * .75; al *= smoothstep(.0, .06, abs(V.y)); float ha = acos(clamp(dot(V, uSun), -1., 1.)) - .384; col += uSunC * vec3(1.05, .98, .90) * (exp(-ha * ha * (ha < 0. ? 9000. : 900.)) * .55 + .06 * smoothstep(-.02, .01, ha) * exp(-max(ha, 0.) * 9.)) * step(.1, uSun.y);        // 22° halo
  } else {
    vec4 n1 = texture2D(tNoi, q / 8192.), n2 = texture2D(tNoi, q / 2048. + .2), t1 = texture2D(tTop, q / 16384.), t2 = texture2D(tTop, q / 4096. + .3); float f2 = exp(-D / 38000.), cv = smoothstep(uL.z - .02, uL.z + .05, c + (uM.y > .5 ? (t1.r - .5) * .05 + (t2.r - .5) * .05 * f2 : 0.)); al = uL.y * cv;
    if (uM.y > .5) {                                   // seen from above: a white sea of billows
      vec4 t3 = texture2D(tTop, q / 1024. + .6); float f1 = exp(-D / 110000.), f3 = exp(-D / 5000.); vec2 g = ((a.gb - .5) * .62 * .05 + (b.gb - .5) * .38 * .2) * uL.w * .05 - (t1.gb - .5) * 2.3 * f1 - (t2.gb - .5) * 2.6 * f2 - (t3.gb - .5) * 1.0 * f3;
      vec3 n = normalize(vec3(-g.x, 1., -g.y)); float l = dot(n, uSun), w = sat(l * .60 + .40), hg = t1.r * .55 + mix(.22, t2.r * .32, f2) + mix(.06, t3.r * .13, f3), crev = mix(.52, 1.06, smoothstep(.28, .72, hg));
      float hv = .62 * texture2D(tCov, (q + uSunH * 2600.) / 65536.).r + .38 * texture2D(tCov, (q + uSunH * 2600.) / 16384. + vec2(.31, .17)).r + (texture2D(tTop, (q + uSunH * 900.) / 16384.).r - t1.r) * .10, sd = sat(1. - max(0., (hv - c) * uL.w * 2.2 / 2600. - uSun.y * .35) * 3.2);
      col = uSunC * (w * w * w * .60 + .04) * mix(.42, 1., sd) * smoothstep(-.06, .10, uSun.y) * mix(crev, 1., .12) + uAmb * (.86 * crev); float f = max(dot(V, uSun), 0.); col += uSunC * .20 * f * f * f * sd * crev;
      float ga = acos(clamp(-dot(V, uSun), -1., 1.)); if (ga < .16) { vec3 q3 = cos((ga * 76. - vec3(0., .55, 1.25))) * .5 + .5; col += uSunC * (q3 - .35) * .13 * exp(-ga * 17.) * smoothstep(.010, .022, ga) * f2; }        // glory around our own shadow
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
attribute vec4 iP, iA, iN; uniform vec3 uPO, uSun, uLay; uniform float uFar, uCY; varying vec2 vU, vQ; varying vec4 vA; varying vec3 vL, vK; varying float vB; varying vec2 vY;
void main(){
  vec3 c = iP.xyz + uPO; float D = length(c), R = abs(iP.w), fl = sign(iP.w); vec3 V = c / D; vec3 r = normalize(cross(V, vec3(0., 1., 0.001))), u = cross(r, V); float s = sin(iA.y), k = cos(iA.y), far = mod(iA.w, 1e6), sq = mix(1. - floor(iA.w * 1e-6) * .1, 1., V.y * V.y);
  vec3 er = r * k + u * s, eu = u * k - r * s; vec2 q = position.xy, e = vec2(q.x * k - q.y * s, (q.x * s + q.y * k) * sq); vec3 p = c + (r * e.x + u * e.y) * R;
  float t = floor(iA.z), h = fract(iA.z); vQ = q; vU = vec2(mod(t, 4.) + .5 + q.x * fl * .488, floor(t / 4.) + .5 - q.y * .488) * .25;
  float lim = min(far, uFar); vA = vec4(iA.x, h, R, D); vA.x = fract(iA.x * .5) * 2. * (1. - smoothstep(lim * .72, lim, D)) * smoothstep(.45, 1.5, D / R);
  vL = vec3(dot(uSun, er) * fl, dot(uSun, eu), -dot(uSun, V)); vY = vec2(er.y * fl, eu.y); float n = dot(iN.xyz, uSun), oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, c.y + uCY));
  vK = vec3(mix(.34, 1.10, smoothstep(-.80, .95, n)) * mix(.58, 1.06, h) * (1. - .96 * oc), oc, floor(iA.x * .5) + .3 * step(.75, iN.y) * step(abs(iN.x), .001));
  vB = p.y - (iN.w + uPO.y); vP = p; p.y -= curve(p.xz);
  gl_Position = vA.x < .004 ? vec4(0., 0., -9., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const PFS = `
uniform sampler2D tPuff, tNoi; uniform float uDark; varying vec2 vU, vQ; varying vec4 vA; varying vec3 vL, vK; varying float vB; varying vec2 vY;
void main(){
  vec3 a = texture2D(tPuff, vU).rgb, b = texture2D(tPuff, vU + vec2(0., .5)).rgb; float al = b.b * vA.x * smoothstep(-.03, .34, vB / vA.z); if (al < .006) discard;
  #if QL > 0
  float nr = 1. - smoothstep(3., 9., vA.w / vA.z); if (nr > 0.) { float n = texture2D(tNoi, vU * 3.1 + vA.y).b; al = mix(al, sat(al * 1.25 - (1. - al) * (1. - n) * .9), nr); }
  #endif
  vec3 V = normalize(vP), w = vL * vL; float h = vA.y, fr = min(1., .24 + .66 * max(a.b, .5 * (a.r + a.g)) + .16 * b.r), li = w.x * (vL.x > 0. ? a.r : a.g) + w.y * (vL.y > 0. ? a.b : b.r) + w.z * (vL.z > 0. ? fr : b.g * .82);
  float oc = vK.y, up = mix(b.r, a.b, .5 + .5 * vY.y), am = .42 * up + .22 * (a.r + a.g) + .20 * fr, f = max(dot(V, uSun), 0.);
  float bs = vK.z > .2 && vK.z < .5 ? 1. : smoothstep(-.1, 1., vB / max(850., vA.z * 1.3)); vec3 c = uSunC * vK.x * mix(.42, 1., bs) * (li * 1.10 + f * f * f * f * b.g * (1. - al) * al * 1.2) + mix(uAmb, uOvcC, oc) * mix(.60, 1.05, h) * mix(.68, 1., bs) * (.14 + am * .92) + uSunC * (1. - oc) * max(uSun.y, 0.) * .07 * (1. - h);
  if (vK.z > .5) c = c * vec3(.40, .33, .28) * (.55 + .5 * h) + vec3(1., .34, .07) * uGl * .5 * exp(-h * 14.) * (1. - al * .5);          // smoke of a wildfire
  c *= 1. - uDark * (1. - h * .8) * .55 * smoothstep(-.4, .5, -vL.z + .4); float fl = length(vP - uFl.xyz); c += vec3(.72, .78, 1.) * uFl.w * (exp(-fl / 1500.) * 6. + exp(-fl / 4500.) * 1.4) * (.35 + am);
  c = aerial(c, V, vA.w, vP.y + uCY); finish(c, al);
}`;
    function radial(ns, nr, r1) { const p = [0, 0, 0], ix = []; for (let i = 1; i <= nr; i++) { const r = 150 * (Math.pow(r1 / 150 + 1, i / nr) - 1) + 60 * i; for (let k = 0; k < ns; k++) { const a = (k + (i & 1) * .5) / ns * 2 * PI; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let k = 0; k < ns; k++) ix.push(0, 1 + (k + 1) % ns, 1 + k); for (let i = 0; i < nr - 1; i++) for (let k = 0; k < ns; k++) { const a = 1 + i * ns + k, b = 1 + i * ns + (k + 1) % ns, c = a + ns, d = b + ns; ix.push(a, b, c, b, d, c); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }

    const fcu = () => [26000, 40000, 52000][qual] * (V.org.y > 6000 ? 1.25 : 1), fcb = () => [70000, 110000, 140000][qual], vary = { n: 0 };
    let far0 = 0, cx = 0, cz = 0, oy = 0, minD = 1e9;
    /** one sprite. x,z in cloud coordinates (drifting field) or, with abs, in the world; t sprite 0..7, rot radians, sq flattening 0..9, smoke 0/1; soft: hidden behind terrain */
    function add(x, y, z, r, a, nx, ny, nz, hf, far, base, t, rot, o, abs, soft, sq, smoke) {
      if (nP >= MAXP) return; if (!abs) { x -= off.x; z -= off.z; } const d = Math.hypot(x - o.x, y - o.y, z - o.z); if (d > far) return; if (soft) { const g = GEO.sample(GEO.dem, x, z); a *= sstep(-.35 * r, .45 * r, y - g); if (a < .02) return; }
      const k = nP * 13; raw[k] = x - ax.x; raw[k + 1] = y; raw[k + 2] = z - ax.z; raw[k + 3] = rot < 0 ? -r : r; raw[k + 4] = Math.min(a, .99) + (smoke ? 2 : 0); raw[k + 5] = rot; raw[k + 6] = t + clamp(hf, 0, .98); raw[k + 7] = far + (sq || 0) * 1e6; raw[k + 8] = nx; raw[k + 9] = ny; raw[k + 10] = nz; raw[k + 11] = base; key[nP] = d; ord[nP] = nP; nP++; if (d < r * 2.5) nearP.push([x, y, z, r * .8, a]);
    }
    const lumpT = v => (v * 5.99) | 0;                // one of the six cauliflower sprites; 6 and 7 are torn wisps
    /** a storm: tower of several boiling columns, dark base, anvil drawn out by the upper wind */
    function storm(c, o, far) {
      const dd = Math.hypot(c.x - o.x, c.z - o.z); if (dd > far + c.r * 2 || c.k < .03) return; const h = (a, b) => hash((c.s * 1e4 | 0) + a * 7, b), gr = Math.max(0, GEO.sample(GEO.dem, c.x, c.z)), b = Math.max(c.base, gr + 350), H = c.top - b, vis = sstep(.02, .2, c.k), R = Math.max(c.r * .62, (c.top - c.base) * .30) * (.55 + .45 * sstep(0, .6, c.k)), q = qual ? 1 : .6, near = dd < 45000, nT = Math.round((near ? 66 : 34) * q), nA = Math.round((near ? 26 : 15) * q), nB = Math.round((near ? 14 : 7) * q);
      const w = WX.at(c.top, tmpW), wl = Math.hypot(w.wx, w.wz) || 1, dx = w.wx / wl, dz = w.wz / wl, an = sstep(.45, .85, c.k), F = far + 0;
      for (let i = 0; i < nT; i++) {
        const l = i % 5 < 2 ? 0 : 1 + i % 3, la = l * 2.1 + c.s, u = h(i, 1), v = h(i, 2), v2 = h(i, 3), Hl = l ? .30 + .42 * h(l, 77) : 1, ld = l ? R * (.62 + .3 * h(l, 78)) : 0, t = Math.pow((i + u) / nT * 1.02 % 1, .85), lr = R * (l ? .52 : .70) * (1.12 - .42 * t + .10 * Math.sin(t * 9 + l + c.s)), a = v * 6.283, rr = lr * (.56 + .24 * v2), px = Math.cos(la) * ld * (1 - t * .3) + Math.cos(a) * lr * .55 + dx * H * .10 * t * t, pz = Math.sin(la) * ld * (1 - t * .3) + Math.sin(a) * lr * .55 + dz * H * .10 * t * t;
        add(c.x + px, b + rr * .5 + (H - rr * 1.3) * Hl * t, c.z + pz, rr, vis * .97, Math.cos(a) * .7 + Math.cos(la) * (l ? .4 : 0), (t - .25) * .8, Math.sin(a) * .7 + Math.sin(la) * (l ? .4 : 0), clamp(t * Hl * 1.05 + .06, 0, .98), F, b, lumpT(h(i, 5)), (u - .5) * 1.1, o, 1, 1);
      }
      for (let i = 0; i < nB; i++) { const u = h(i, 21), v = h(i, 22), a = u * 6.283, d = c.r * (.35 + .5 * v); add(c.x + Math.cos(a) * d, b + c.r * .10, c.z + Math.sin(a) * d, c.r * (.34 + .16 * v), vis * .9, Math.cos(a) * .7, -.3, Math.sin(a) * .7, .03, F, b - 200, lumpT(h(i, 23)), (v - .5) * .8, o, 1, 1, 4); }
      if (an > .02) for (let i = 0; i < nA; i++) { const u = h(i, 31), v = h(i, 32), v2 = h(i, 33), a = u * 6.283, q = Math.sqrt(v), e = R * (.25 + 1.9 * q), ext = .5 * R + 1.8 * R * q; add(c.x + dx * ext * .8 + Math.cos(a) * e, c.top - 250 - 300 * v2 + 500 * (1 - q), c.z + dz * ext * .8 + Math.sin(a) * e, R * (.80 + .5 * v2), an * lerp(.92, .45, q), Math.cos(a) * .3, .55, Math.sin(a) * .3, .93, F, -9e3, i % 3 ? 6 + (i & 1) : lumpT(v2), a, o, 1, 0, 6 + (i & 1)); }
    }
    /** fill the instance list: cumulus field, storms at WX.cells, lumps on top of a cloud sheet, smoke of the wildfire */
    function gather() {
      const o = V.org; cx = o.x + off.x; cz = o.z + off.z; nP = 0; nearP.length = 0; ax.x = Math.round(o.x); ax.z = Math.round(o.z); ax.y = 0;
      for (const f of YAN.l) if (f.k > .02 && Math.hypot(f.x - o.x, f.z - o.z) < 95000) smoke(f, o);
      const cb = fcb(), sheetSeen = main(), under = sheetSeen && sheetSeen.cov > .85 && o.y < sheetSeen.base; for (const c of WX.cells) { if (under && Math.hypot(c.x - o.x, c.z - o.z) > c.r * 1.6) continue; storm(c, o, cb); }
      const cu = LY.cu; if (cu.a * cu.cov > .01) {
        const G = 1700, far = fcu(), th = covTh(cu.cov), i0 = Math.floor((cx - far) / G), i1 = Math.ceil((cx + far) / G), j0 = Math.floor((cz - far) / G), j1 = Math.ceil((cz + far) / G), H = cu.top - cu.base;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const h1 = hash(i, j), x = (i + .5 + (h1 - .5) * .9) * G, z = (j + .5 + (hash(i, j + 555) - .5) * .9) * G, dd = Math.hypot(x - cx, z - cz); if (dd > far) continue; const s0 = (covAt(x, z) - th) / .16; if (s0 < 0) continue;
          const s = clamp(.22 + s0, .22, 1) * (.66 + .62 * hash(i + 9, j)), Rr = 300 + 800 * s, Hc = Math.max(200, H * (.18 + .85 * s * s + .1 * h1)), gr = GEO.sample(GEO.dem, x - off.x, z - off.z), b = Math.max(cu.base, gr + 420) + (h1 - .5) * 70, few = hash(i * 3 + 1, j * 5 + 2) > .5, lim = few ? Math.min(far, 27000) : far; if (dd > lim) continue;
          const nb = dd < 9000 ? 12 : dd < 20000 ? 7 : 4, a0 = h1 * 47;
          for (let q = 0; q < nb; q++) { const u = hash(i * 7 + q, j * 13 + 3), v = hash(i * 5 + q * 11, j + 77), w = hash(i + q * 3, j * 3 + 31), big = q < 4, an = big ? a0 + q * 2.2 + u : u * 6.283, hf = big ? [.42, .16, .24, .62][q] : v * v * .8, rad = Rr * (big ? [.08, .74, .66, .30][q] * (.8 + .4 * v) : (.45 + .75 * Math.sqrt(w)) * (1 - hf * .6)), rr = Math.min(big ? Rr * [.80, .56, .60, .52][q] * (.88 + .3 * w) : Rr * (.30 + .26 * u) * (1.1 - hf * .35), Hc * 1.6), y = b + Math.max(rr * .42, hf * Hc), wisp = !big && w > .72;
            add(x + Math.cos(an) * rad, y, z + Math.sin(an) * rad, wisp ? rr * 1.25 : rr, cu.a * (big ? .98 : wisp ? .6 : .92), Math.cos(an) * rad / Rr * .8, (hf - .25) * 1.0, Math.sin(an) * rad / Rr * .8, clamp(hf * 1.1, .04, .95) * Math.min(1, .35 + Hc / 900), q < 4 ? lim : q < 7 ? 20500 : 9500, b, wisp ? 6 + (q & 1) : lumpT(v), (u - .5) * (wisp ? 5 : 1.2) || .01, o, 0, 0); }
        }
      }
      const sh = main(); if (sh && sh.a * sstep(.5, .9, sh.cov) > .02) { const top = sheetTop(sh), dy = Math.abs(o.y - top); if (dy < 3200) { const G = 1050, far = [5200, 8500, 10500][qual], th = covTh(sh.cov), i0 = Math.floor((cx - far) / G), i1 = Math.ceil((cx + far) / G), j0 = Math.floor((cz - far) / G), j1 = Math.ceil((cz + far) / G), amp = lump(sh); if (o.y > top - 300) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h1 = hash(i, j), x = (i + h1) * G, z = (j + hash(i, j + 55)) * G, c = covAt(x, z), h2 = hash(i, j + 9), h3 = hash(i + 5, j); if (c < th + .02) continue; const y = top + (c - .5) * 1.5 * amp - 60, r = 340 + 520 * h2, wp = h3 > .2; add(x, y - r * (wp ? .02 : .34), z, r * (wp ? 1.6 : .8), sh.a * (wp ? .62 : .85), 0, .8, 0, .78 + .2 * h1, far * (.62 + .38 * h1), y - r * 1.3, wp ? 6 + (h2 > .5 ? 1 : 0) : lumpT(h3 * 2), (h1 - .5) * (wp ? 6 : .8) || .01, o, 0, 1, wp ? 5 : 1); } } }
      const n = nP, L = ord.subarray(0, n); L.sort((a, b) => key[b] - key[a]);
      for (let i = 0; i < n; i++) { const k = L[i] * 13, m = i * 4; iP[m] = raw[k]; iP[m + 1] = raw[k + 1]; iP[m + 2] = raw[k + 2]; iP[m + 3] = raw[k + 3]; iA[m] = raw[k + 4]; iA[m + 1] = raw[k + 5]; iA[m + 2] = raw[k + 6]; iA[m + 3] = raw[k + 7]; iN[m] = raw[k + 8]; iN[m + 1] = raw[k + 9]; iN[m + 2] = raw[k + 10]; iN[m + 3] = raw[k + 11]; }
      geo.instanceCount = n; for (const b of bufs) { b.updateRange.count = n * 4; b.needsUpdate = true; } puffs.visible = n > 0; last.x = o.x; last.y = o.y; last.z = o.z;
    }
    /** smoke column: rises over the fire, then bends into the wind and thins out */
    function smoke(f, o) { const w = WX.at(f.y + 900, tmpW), wl = Math.hypot(w.wx, w.wz) + 1.5, dx = w.wx / wl, dz = w.wz / wl, n = qual ? 46 : 26; for (let i = 0; i < n; i++) { const p = ((i + (st.clk / 38) % 1) / n), t = p * p * .8 + p * .2, id = i - Math.floor(st.clk / 38), h1 = hash(id, 9), h2 = hash(id, 11), H = 2900 * (1 - Math.exp(-t * 7)), X = 13000 * Math.pow(t, 1.45), r = 170 + 1000 * t + 260 * h1 * t, side = (h2 - .5) * 700 * t; add(f.x + dx * X - dz * side, f.y + H + r * .4, f.z + dz * X + dx * side, r, f.k * .96 * (1 - sstep(.45, 1, p)) * sstep(0, .02, p), (h1 - .5) * .8, .3, (h2 - .5) * .8, clamp(t * 2.2, 0, .95), 95000, f.y - 60, lumpT(h2), h1 - .5 || .01, o, 1, 0, 0, 1); } }
    const main = () => LY.cb.a > .02 && LY.cb.a * LY.cb.cov > LY.st.a * LY.st.cov ? LY.cb : LY.st.a > .01 ? LY.st : null, sheetTop = s => s.k === 'cb' ? Math.max(s.base + 1500, s.top - 500) : s.top, lump = s => clamp((sheetTop(s) - s.base) * .42, 60, 620);
    return {
      LY, off, main, sheetTop, lump, get n() { return nP; },
      init() {
        UP.tPuff.value = T.puff; UP.tNoi.value = T.noi; geo = keep(new THREE.InstancedBufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); bufs = [iP, iA, iN].map(a => new THREE.InstancedBufferAttribute(a, 4)); bufs.forEach((b, i) => { b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(['iP', 'iA', 'iN'][i], b); }); geo.instanceCount = 0;
        puffs = new THREE.Mesh(geo, mat(PVS, PFS, UP, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); puffs.frustumCulled = false; puffs.renderOrder = -15; V.scene.add(puffs);
        const g = radial(96, 60, 250000); const mk = ro => { const m = new THREE.Mesh(g, mat(SVS, SFS, US(), { transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = ro; m.visible = false; V.scene.add(m); return m; }; sheet = mk(-20); cirrus = mk(-22);
      },
      /** ease the layers towards WX.cl; wind drift; returns immersion 0..1 of the camera */
      update(dt, snap) {
        const tg = { cu: null, st: null, cb: null, ci: null }; for (const c of WX.cl) { const t = tg[c.k] || (tg[c.k] = { w: 0, base: 0, top: 0, cov: 0 }); t.w += c.cov; t.base += c.base * c.cov; t.top += c.top * c.cov; t.cov = Math.max(t.cov, c.cov); }
        const k = snap ? 1 : 1 - Math.exp(-dt / 2.5); let chg = 0; for (const n in LY) { const l = LY[n], t = tg[n]; const want = t ? 1 : 0; if (t && l.a < .02) { l.base = t.base / t.w; l.top = t.top / t.w; l.cov = t.cov; } const a0 = l.a; l.a = snap ? want : approach(l.a, want, dt / 5); if (t) { l.base = lerp(l.base, t.base / t.w, k); l.top = lerp(l.top, t.top / t.w, k); chg += Math.abs(l.cov - t.cov); l.cov = lerp(l.cov, t.cov, k); } chg += Math.abs(l.a - a0); }
        const w = WX.at(1500, tmpW), o = V.org; off.x = mod(off.x - w.wx * dt * 1.3 + P * 8, P * 16) - P * 8; off.z = mod(off.z - w.wz * dt * 1.3 + P * 8, P * 16) - P * 8;
        pt += dt; const mv = Math.hypot(o.x - last.x, o.y - last.y, o.z - last.z); if (snap || (pt > .25 && (mv > 260 || chg > .002)) || pt > (WX.cells.length || YAN.l.length ? 1 : 4) || mv > 3000) { pt = 0; gather(); }
        UP.uPO.value.set(ax.x - o.x, -o.y, ax.z - o.z); UP.uDark.value = lerp(UP.uDark.value, WX.th > .3 ? .8 : WX.rain * .4, k); UP.uFar.value = 3e5; TER.UT.uCR.value = fcu();
        let im = 0; for (const p of nearP) { const d = Math.hypot(p[0] - o.x, p[1] - o.y, p[2] - o.z); if (d < p[3]) im = Math.max(im, p[4] * (1 - sstep(.35, .95, d / p[3]))); }
        const cox = mod(o.x + off.x, P), coz = mod(o.z + off.z, P), s = main(); sheet.visible = !!s && s.a > .01;
        if (s) { const T1 = sheetTop(s), above = o.y > (s.base + T1) / 2, th = covTh(s.cov), am = lump(s), u = sheet.material.uniforms, c = covAt(o.x + off.x, o.z + off.z), h = T1 + (c - .5) * 1.5 * am; u.uL.value.set((above ? T1 : s.base) - o.y, s.a, th - .06 * sstep(.8, .95, s.cov), am); u.uM.value.set(0, above ? 1 : 0, s.k === 'cb' && !above ? .84 : 1, s.cov); u.uCO.value.set(cox, coz);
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
    /** a mature storm cell in sight, the near ones more often; sometimes none, when it storms all around us */
    const cell = o => { let b = null, m = WX.th > .3 ? .35 * Math.random() : 0; for (const c of WX.cells) { const d = Math.hypot(c.x - o.x, c.z - o.z); if (c.k < .5 || d > 110000) continue; const w = Math.random() * c.k / (1 + d / 30000); if (w > m) { m = w; b = c; } } return b; };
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
        const o = V.org; let l = CL.LY.cb.a > .3 ? CL.LY.cb : CL.main() || { base: 1500, top: 5000 }, dist = d || 1500 + 15000 * Math.random() ** 1.4, a = Math.random() * 2 * PI, x = Math.sin(a) * dist, z = Math.cos(a) * dist, hy = l.base + 500 + Math.random() * 2200; const c = d ? null : cell(o); if (c) { const e = Math.sqrt(Math.random()) * c.r * .55; x = c.x + Math.sin(a) * e - o.x; z = c.z + Math.cos(a) * e - o.z; dist = Math.hypot(x, z); l = c; hy = c.base + (c.top - c.base) * (.15 + .5 * Math.random()); } const gy = GEO.h(o.x + x, o.z + z), ground = Math.random() < (c ? .35 : .6) && dist < 45000; fl.set(x, hy - o.y, z); seq = []; let t = 0; for (let i = 0, n = 2 + (Math.random() * 3 | 0); i < n; i++) { seq.push([t, .55 + Math.random() * .6]); t += .05 + Math.random() * .13; } fT = 0; flash = 1; boT = ground ? t + .12 : 0;
        if (ground) { const P0 = bo.geometry.attributes.position, E = bo.geometry.attributes.aE; let q = 0; const side = v3(z, 0, -x).normalize(), seg = (A, C, w) => { if (q >= 160) return; const f = q++ * 6, S1 = side.clone().multiplyScalar(w), v = [A.clone().sub(S1), A.clone().add(S1), C.clone().add(S1), A.clone().sub(S1), C.clone().add(S1), C.clone().sub(S1)]; v.forEach((p, i) => { P0.setXYZ(f + i, p.x, p.y, p.z); E.setX(f + i, [-1, 1, 1, -1, 1, -1][i]); }); };
          const path = (p, top, bot, n, w, br) => { const h = (top - bot) / n; for (let i = 0; i < n && q < 158; i++) { const c = p.clone(); c.y -= h; c.x += (Math.random() - .5) * h * 1.5; c.z += (Math.random() - .5) * h * 1.5; seg(p, c, w * (br ? 1 - i / n : 1)); if (!br && Math.random() < .22) path(c, c.y, c.y - (c.y - bot) * (.25 + .4 * Math.random()), 8, w * .5, true); p = c; } }; const wd = Math.max(5, dist * .0011) * 3; path(v3(x, l.base + 60 - o.y, z), l.base + 60 - o.y, gy - o.y, 26, wd, false); bo.geometry.setDrawRange(0, q * 6); P0.needsUpdate = E.needsUpdate = true; }
        const dd = Math.hypot(dist, fl.y); if (dd < 40000) BUS.emit('lightning', { d: dd, x: o.x + x, z: o.z + z });
      },
      update(dt, im, snap) {
        const o = V.org; if (prev.x < 1e8 && dt > 1e-4) { const k = 1 / dt, x = (o.x - prev.x) * k, y = (o.y - prev.y) * k, z = (o.z - prev.z) * k; if (Math.hypot(x, y, z) < 420) { const e = 1 - Math.exp(-dt * 8); vel.x += (x - vel.x) * e; vel.y += (y - vel.y) * e; vel.z += (z - vel.z) * e; } } prev.set(o.x, o.y, o.z);
        const m = CL.main(), l = m || (CL.LY.cu.a > .1 ? CL.LY.cu : null), under = l ? 1 - sstep(l.base, CL.sheetTop(l), o.y) : 1, k = snap ? 1 : 1 - Math.exp(-dt / 1.5); am += (Math.max(WX.rain, WX.snow) * under - am) * k; sn = WX.snow > WX.rain ? 1 : 0; pr.visible = am > .02;
        if (pr.visible) { const w = WX.at(o.y, tmpW), fall = sn ? 1.4 : 8.5, wx = w.wx * .8, wz = w.wz * .8; ph.x = mod(ph.x + (vel.x - wx) * dt, B); ph.y = mod(ph.y + (vel.y + fall) * dt, B); ph.z = mod(ph.z + (vel.z - wz) * dt, B); UR.uPO.value.copy(ph); UR.uV.value.set(wx - vel.x, -fall - vel.y, wz - vel.z); UR.uSn.value = sn; UR.uA.value = clamp(am * [.45, .75, 1][qual], 0, 1); const c = U.uOvcC.value, a = U.uAmb.value, q = U.uOvc.value; UR.uC.value.setRGB(lerp(a.r, c.r, q) * 1.45 + .006, lerp(a.g, c.g, q) * 1.48 + .007, lerp(a.b, c.b, q) * 1.52 + .009).addScalar(flash > 0 ? .3 * U.uFl.value.w : 0); }
        UW.uA.value = im * .8; wi.visible = im > .03; UW.uAsp.value = V.cam.aspect; const sp = Math.hypot(vel.x, vel.y, vel.z); UW.uS.value.x = (UW.uS.value.x + dt * (.05 + sp / 260)) % 1; UW.uS.value.y = (UW.uS.value.y + dt * .01) % 1;
        let nc = 0; for (const c of WX.cells) if (c.k > .5 && Math.abs(c.x - o.x) < 110000 && Math.abs(c.z - o.z) < 110000) nc++; if (WX.th > .3 || nc) { fN -= dt; if (fN <= 0) { this.strike(); fN = (2.5 + 11 * Math.random() ** 1.5) * (nc > 1 ? .7 : nc || WX.th > .7 ? 1 : 1.6); } }
        let f = 0; if (flash > 0) { fT += dt; for (const [t, a] of seq) if (fT >= t) f = Math.max(f, a * Math.exp(-(fT - t) * 13)); if (fT > seq[seq.length - 1][0] + .5) flash = 0; } U.uFl.value.set(fl.x, fl.y, fl.z, f); bo.visible = boT > 0 && f > .05 && fT < boT; UB.uA.value = Math.min(1, f * 1.6);
      },
      dispose() { for (const m of [pr, wi, bo]) V.scene.remove(m); }
    };
  })();

  // ================================================================ places: bridges, skylines, mosques, wind turbines, ships, traffic at night, rock field
  const YER = (() => {
    const NT = TER.UT.uNight, PIX = TER.UT.uPix, W0 = { x: -500000, z: -244000 }; let on = false, city = null, cityHi = false, lamp = null, wake = null, ship = null, slamp = null, wt = null, rock = null, tick = 0, busy = false;
    const UO = { uPO: { value: v3() }, uNight: NT, uPix: PIX }, UL = { uPO: { value: v3() }, uNight: NT, uPix: PIX, uFar: { value: 60000 } }, UW = { uPO: { value: v3() }, uNight: NT, uPix: PIX, uYaw: { value: 0 }, uSpin: { value: 0 } }, UR = { uPO: { value: v3() }, uFar: { value: 14000 } }, US = { uNight: NT, uPix: PIX, tNoi: { value: null }, uSea: { value: 6 } }, UP = { uPO: { value: v3() }, uNight: NT, uPix: PIX, uFar: { value: 45000 } };
    const LIT = `
vec3 lit(vec3 alb, vec3 n){ float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, vP.y + uCY)), sv = (1. - .97 * oc) * smoothstep(-.02, .06, uSun.y), up = .5 + .5 * n.y; return alb * (uSunC * sv * (max(dot(n, uSun), 0.) + .08 * max(uSun.y, 0.)) + mix(uAmb, uOvcC * 1.05, oc) * (.42 + .58 * up) + vec3(.4, .43, .5) * uFl.w * exp(-length(vP - uFl.xyz) / 9000.)); }
`;
    /** collects flat shaded faces. Kind: 0 plain, 1 tower with windows, 2 floodlit stone, 3 lit steel, 4 road, 5 cable drawn as a ribbon */
    function builder() {
      const P = [], N = [], C = [], U2 = [], I = []; const col = h => [lr3(h >> 16), lr3(h >> 8 & 255), lr3(h & 255)];
      const quad = (a, b, c, d, cl, k, uv) => { const n = P.length / 3, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (!x && !y && !z) { const wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; x = uy * wz - uz * wy; y = uz * wx - ux * wz; z = ux * wy - uy * wx; } const l = Math.hypot(x, y, z) || 1; [a, b, c, d].forEach((q, i) => { P.push(q[0], q[1], q[2]); N.push(x / l, y / l, z / l); C.push(cl[0], cl[1], cl[2], k); U2.push(uv ? uv[i * 2] : 0, uv ? uv[i * 2 + 1] : 0); }); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
      const B = {
        P, N, C, U2, I, col,
        /** upright box: centre x,z, foot y, size, heading (rad); taper of the top */
        box(x, y, z, sx, sy, sz, a, h, k = 0, tp = 1) { const c = col(h), s = Math.sin(a), q = Math.cos(a), f = (u, v, w, t) => [x + (u * q - w * s) * t, y + v, z + (u * s + w * q) * t], X = sx / 2, Z = sz / 2, b = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]]; for (let i = 0; i < 4; i++) { const m = b[i], n = b[(i + 1) % 4], w = i & 1 ? sz : sx; quad(f(m[0], 0, m[1], 1), f(n[0], 0, n[1], 1), f(n[0], sy, n[1], tp), f(m[0], sy, m[1], tp), c, k, [0, 0, w, 0, w, sy, 0, sy]); } quad(f(-X, sy, Z, tp), f(X, sy, Z, tp), f(X, sy, -Z, tp), f(-X, sy, -Z, tp), c.map(v => v * .8), k === 1 ? 0 : k, [0, 0, 0, sy, 0, sy, 0, 0]); },
        /** beam between two points */
        beam(a, b, w, h, cl, k = 0) { const c = col(cl), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, L = Math.hypot(l, b[1] - a[1]), f = (p, s, y) => [p[0] + nx * s, p[1] + y, p[2] + nz * s]; quad(f(a, 1, 0), f(b, 1, 0), f(b, -1, 0), f(a, -1, 0), c, k, [0, 0, L, 0, L, w, 0, w]); quad(f(a, 1, -h), f(a, 1, 0), f(a, 1, 0), f(a, 1, -h), c, 0); quad(f(a, 1, -h), f(b, 1, -h), f(b, 1, 0), f(a, 1, 0), c, 3); quad(f(b, -1, -h), f(a, -1, -h), f(a, -1, 0), f(b, -1, 0), c, 3); quad(f(a, -1, -h), f(b, -1, -h), f(b, 1, -h), f(a, 1, -h), c, 0); },
        /** surface of revolution: list of [radius, height] */
        lathe(x, y, z, pr, n, h, k = 0) { const c = col(h); for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, r0 = pr[j][0], r1 = pr[j + 1][0], y0 = y + pr[j][1], y1 = y + pr[j + 1][1]; quad([x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0], [x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], c, k, [0, pr[j][1], 0, pr[j][1], 0, pr[j + 1][1], 0, pr[j + 1][1]]); } },
        dome(x, y, z, r, f, h, k = 2, n = 10) { const p = []; for (let i = 0; i <= 4; i++) { const a = i / 4 * PI / 2; p.push([r * Math.cos(a) + .01, r * f * Math.sin(a)]); } B.lathe(x, y, z, p, n, h, k); },
        cable(a, b, r, h, k2 = 0) { const c = col(h), n = P.length / 3, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1; for (const [p, s] of [[a, -1], [a, 1], [b, 1], [b, -1]]) { P.push(p[0], p[1], p[2]); N.push(dx / l, dy / l, dz / l); C.push(c[0], c[1], c[2], 5 + k2); U2.push(s, r); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); },
        geo() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('aC', f(C, 4)); g.setAttribute('aU', f(U2, 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); return g; }
      }; return B;
    }
    const lr3 = v => { v = (v & 255) / 255; return v * (v * (v * .305306011 + .682171111) + .012522878); };
    const CVS = `
attribute vec4 aC; attribute vec2 aU; uniform vec3 uPO; uniform float uPix, uNight; varying vec4 vC; varying vec3 vN; varying vec2 vU; varying float vF; varying vec3 vO;
void main(){ vec3 p = position + uPO; float D = length(p); vF = 1. - smoothstep(52000., 70000., D); vN = normal; vU = aU; vC = aC; vO = position;
  if (aC.w > 4.5) { vec3 s = normalize(cross(normal, p)); float w = max(aU.y, D * uPix * .62); vF *= min(1., aU.y * 1.35 / w); p += s * aU.x * w; vN = vec3(0., 1., 0.); }
  if (vF < .01) { gl_Position = vec4(0., 0., -9., 1.); return; } vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const CFS = `
uniform float uNight; varying vec4 vC; varying vec3 vN; varying vec2 vU; varying float vF; varying vec3 vO;` + LIT + `
void main(){ float D = length(vP); vec3 V = vP / D, n = normalize(vN), alb = vC.rgb, em = vec3(0.); float k = vC.w;
  if (k > .5 && k < 1.5) {                              // tower: strips of glass, lit offices
    vec2 q = vU / vec2(3.3, 3.7), f = fract(q), w = fwidth(q); float fr = 1. - smoothstep(.35, 1.1, max(w.x, w.y)), id = floor(dot(alb, vec3(91., 57., 33.)) * 40.), gl = mix(.62, smoothstep(.10, .16, f.y) * (1. - smoothstep(.84, .9, f.y)) * smoothstep(.05, .10, f.x) * (1. - smoothstep(.90, .95, f.x)), fr);
    vec3 r = reflect(V, n); r.y = abs(r.y) + .02; float F = .10 + .75 * pow(1. - max(-dot(V, n), 0.), 4.); vec3 c = lit(mix(alb, alb * .16, gl), n) + skyL(normalize(r)) * F * gl * (1. - .8 * uLay.z);
    float hh = hash2(floor(q) + id), on = mix(.10 + .28 * hash2(floor(q / vec2(5., 4.)) + id) * step(.35, hash2(floor(q / vec2(1e3, 5.)) + id)), step(.66, hh), fr); em = mix(vec3(1., .74, .42), vec3(.86, .93, 1.), fract(id * .37)) * gl * on * uNight * .75 * (.7 + .6 * hash2(vec2(id, 3.)));
    finish(aerial(c + em, V, D, vP.y + uCY), vF); return; }
  if (k > 1.5 && k < 2.5) em = alb * vec3(1., .66, .34) * uNight * (.85 + 1.1 * exp(-max(vU.y, 0.) / 14.));
  if (k > 2.5 && k < 3.5) em = alb * vec3(1., .82, .60) * uNight * .55;
  if (k > 3.5 && k < 4.5) { float a = abs(vU.y - 0.) ; alb = vec3(.075); em = vec3(1., .62, .26) * uNight * .20; }
  if (k > 5.5) { float t = uT * .11 + vO.x * .0012; vec3 h = mix(vec3(1., .10, .14), mix(vec3(.12, .25, 1.), vec3(.72, .10, 1.), .5 + .5 * sin(t * 1.7)), .5 + .5 * sin(t)); em = h * uNight * 3.2; }
  finish(aerial(lit(alb, n) + em, V, D, vP.y + uCY), vF); }`;

    // ------------------------------------------------ İstanbul and the straits
    const STEEL = 0x8f989c, CONC = 0xb9b4a8, STONE = 0xcfc3a6, LEAD = 0x7d878c;
    const BR = [ // tower a, tower b (world x,z), deck height, tower height, width, colour, kind of the cables (6 = coloured lights), stay cables, side span
      { a: [-500264, -244187], b: [-499664, -243324], y: 64, h: 165, w: 33, c: STEEL, k: 1, s: 240 }, { a: [-497965, -248691], b: [-496875, -248691], y: 64, h: 111, w: 39, c: STEEL, k: 1, s: 215 },
      { a: [-492989, -261249], b: [-491789, -260386], y: 70, h: 322, w: 58, c: 0xc9ccca, k: 0, s: 320, st: 1 }, { a: [-461400, -210279], b: [-461904, -207291], y: 66, h: 252, w: 36, c: 0xc4c8c8, k: 0, s: 560, mid: 1550 }, { a: [-708601, -182087], b: [-707023, -180833], y: 72, h: 318, w: 45, c: 0xb8483c, k: 0, s: 770 }];
    for (const b of BR) if (b.mid) { const x = (b.a[0] + b.b[0]) / 2, z = (b.a[1] + b.b[1]) / 2, l = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]), u = (b.b[0] - b.a[0]) / l, v = (b.b[1] - b.a[1]) / l; b.a = [x - u * b.mid / 2, z - v * b.mid / 2]; b.b = [x + u * b.mid / 2, z + v * b.mid / 2]; }
    const LOW = [[-505416, -241135, -505205, -241416, 12, 42], [-506001, -241416, -505720, -241744, 10, 26], [-506095, -241698, -505814, -241862, 20, 13]];
    const gh = (x, z) => GEO.wet(x, z) ? 0 : Math.max(0, GEO.h(x, z));
    function bridge(B, q) {
      const X = p => p[0] - W0.x, Z = p => p[1] - W0.z, ax = X(q.a), az = Z(q.a), bx = X(q.b), bz = Z(q.b), L = Math.hypot(bx - ax, bz - az), u = (bx - ax) / L, v = (bz - az) / L, nx = -v, nz = u, hw = q.w / 2, at = (s, o, y) => [ax + u * s + nx * o, y, az + v * s + nz * o], cam = s => q.y + 6 * (1 - Math.pow(s / L * 2 - 1, 2)) * (s > 0 && s < L ? 1 : 0);
      const ends = []; for (const d of [-1, 1]) { const s0 = d < 0 ? 0 : L; let s = 0; const S1 = q.s + (q.s > 500 ? 1300 : 700); let y0 = q.y; for (; s < S1; s += 60) { const p = at(s0 + d * s, 0, 0), g = gh(p[0] + W0.x, p[2] + W0.z); if (s > 0) { const y1 = lerp(q.y, Math.min(q.y, g + 2), sstep(q.s, S1 - 60, s)); B.beam(at(s0 + d * (s - 60), 0, y0), at(s0 + d * s, 0, y1), q.w * (s > q.s + 120 ? .8 : 1), 3, 0x55585a, 4); y0 = y1; if (g < y1 - 12 && s % 120 === 0 && (s > q.s || g > .5)) for (const o of [-.3, .3]) { const e = at(s0 + d * s, o * q.w, 0); B.box(e[0], g - 3, e[2], 4, y1 - g, 4, Math.atan2(v, u), CONC, 0); } if (g > y1 - 2.5) break; } } ends.push(d * s); }
      for (let i = 0; i < 24; i++) { const s = i / 24 * L, e = (i + 1) / 24 * L; B.beam(at(s, 0, cam(s)), at(e, 0, cam(e)), q.w, 4, 0x55585a, 4); }
      const tw = q.h > 200 ? 11 : 7, an = Math.atan2(v, u); for (const s of [0, L]) { const base = -2; for (const o of [-1, 1]) { const p = at(s, o * (hw + 2), 0); if (q.st) { const n = 10; for (let i = 0; i < n; i++) { const o0 = o * (hw + 6 - (hw - 2) * .9 * i / n), o1 = o * (hw + 6 - (hw - 2) * .9 * (i + 1) / n), r = at(s, (o0 + o1) / 2, 0); B.box(r[0], base + (q.h + 2) * i / n, r[2], 12, (q.h + 2) / n + .5, 13, an, q.c, 3); } } else B.box(p[0], base, p[2], tw, q.h + 2, tw * .8, an, q.c, 3, .8); } for (const h of q.st ? [.24, .9] : [.42, .70, .97]) { const p = at(s, 0, 0); B.box(p[0], q.h * h - 5, p[2], tw * .75, q.st ? 9 : 7, q.w * (q.st ? .9 - .55 * h : 1) + 4, an, q.c, 3); } }
      const top = q.h - 2, low = q.y + 9, K = q.k; for (const o of [-1, 1]) {
        const oo = o * (hw + 1.5), cy = s => low + (top - low) * Math.pow(s / L * 2 - 1, 2); for (let i = 0; i < 32; i++) { const s = i / 32 * L, e = (i + 1) / 32 * L; B.cable(at(s, oo, cy(s)), at(e, oo, cy(e)), .42, 0x9aa0a4, K); } const nh = Math.min(64, Math.round(L / 22)); for (let i = 1; i < nh; i++) { const s = i / nh * L; B.cable(at(s, oo, cam(s)), at(s, oo, cy(s)), .09, 0xa4a8aa, K); }
        for (const [s, d] of [[0, -1], [L, 1]]) { const f = at(s + d * q.s, oo, 0), g = Math.max(gh(f[0] + W0.x, f[2] + W0.z), q.y - 6); for (let i = 0; i < 6; i++) { const y = t => lerp(top, g, t) - 18 * t * (1 - t); B.cable(at(s + d * q.s * i / 6, oo, y(i / 6)), at(s + d * q.s * (i + 1) / 6, oo, y((i + 1) / 6)), .42, 0x9aa0a4, K); } }
        if (q.st) for (let i = 1; i <= 11; i++) for (const s of [0, L]) for (const d of [-1, 1]) B.cable(at(s, o * 6, q.h - 8 - i * 4), at(s + d * (70 + i * 26), o * hw * .9, q.y + 1), .16, 0xd8dadc, 0);
      }
    }
    /** a domed mosque with minarets; r = radius of the main dome, m = [[along, across, height]…] in radii */
    function mosque(B, lat, lon, r, m, hd, f = 1) {
      const [X, Z] = GEO.xz(lat, lon), g = gh(X, Z), x = X - W0.x, z = Z - W0.z, a = hd * D2R, s = Math.sin(a), c = Math.cos(a), at = (u, v) => [x + (u * c - v * s) * r, z + (u * s + v * c) * r]; B.box(x, g - 6, z, r * 3.1, r * 1.15 + 6, r * 3.1, a, STONE, 2); B.box(x, g + r * 1.15, z, r * 2.1, r * .55, r * 2.1, a, STONE, 2); B.lathe(x, g + r * 1.6, z, [[r * .98, 0], [r * .98, r * .28]], 12, STONE, 2); B.dome(x, g + r * 1.86, z, r, .82, LEAD, 2, 14); B.lathe(x, g + r * 2.66, z, [[r * .03, 0], [.05, r * .28]], 4, 0xd8b860, 2);
      if (f) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = at(u * .98, v * .98); B.dome(p[0], g + r * 1.12, p[1], r * .72, .82, LEAD, 2, 9); } for (const [u, v] of [[1.2, 1.2], [-1.2, 1.2], [1.2, -1.2], [-1.2, -1.2]]) { const p = at(u, v); B.dome(p[0], g + r * 1.1, p[1], r * .3, .85, LEAD, 2, 7); }
      const p0 = at(-2.7, 0); B.box(p0[0], g - 6, p0[1], r * 2.3, 6 + r * .55, r * 3, a, STONE, 2); for (const [u, v, h] of m) { const p = at(u, v), w = Math.max(1.5, r * .13); B.lathe(p[0], g - 4, p[1], [[w * 1.3, 0], [w * 1.3, h * .16], [w, h * .2], [w, h * .52], [w * 1.7, h * .54], [w * 1.7, h * .57], [w * .9, h * .57], [w * .9, h * .78], [w * 1.2, h * .8], [.08, h + 4]], 7, STONE, 2); }
    }
    const M4 = h => [[-1.7, -1.7, h], [-1.7, 1.7, h], [1.7, -1.7, h], [1.7, 1.7, h]], SKY1 = [ // centre lat, lon, radius (m), number, height from–to
      [41.0800, 29.0110, 520, 26, 90, 236], [41.1080, 29.0200, 700, 30, 80, 205], [41.0660, 28.9950, 900, 22, 70, 170], [40.9930, 29.1130, 650, 26, 80, 200], [40.9790, 29.0990, 800, 14, 60, 150], [41.0300, 29.1050, 1400, 16, 60, 130], [40.8990, 29.1900, 1500, 16, 60, 150], [41.0140, 28.8200, 1700, 20, 55, 135], [41.0130, 28.6900, 2200, 26, 55, 120], [41.0780, 28.8000, 2200, 16, 50, 110],
      [38.4530, 27.1760, 700, 14, 80, 200], [38.4680, 27.0900, 1200, 10, 45, 90], [39.9100, 32.7600, 1300, 24, 70, 180], [39.8950, 32.6900, 1500, 14, 60, 130], [39.9350, 32.8600, 900, 8, 50, 100], [37.0150, 35.2900, 1300, 14, 45, 90], [36.7950, 34.6200, 900, 9, 50, 175], [36.8850, 30.6500, 1800, 10, 35, 60], [38.3500, 38.3100, 1000, 0, 0, 0]];
    async function cityGeo() {
      const B = builder(), hi = (a, b) => hash(a, b); for (const q of BR) { bridge(B, q); await idle(); }
      for (const [x1, z1, x2, z2, y, w] of LOW) { B.beam([x1 - W0.x, y, z1 - W0.z], [x2 - W0.x, y, z2 - W0.z], w, 2.5, 0x55585a, 4); const L = Math.hypot(x2 - x1, z2 - z1), n = Math.round(L / 45); for (let i = 0; i <= n; i++) B.box(lerp(x1, x2, i / n) - W0.x, -3, lerp(z1, z2, i / n) - W0.z, 4, y + 1, w * .8, Math.atan2(z2 - z1, x2 - x1), CONC, 0); }
      { const [x1, z1, x2, z2] = LOW[2], a = Math.atan2(z2 - z1, x2 - x1); for (const t of [.32, .68]) { const x = lerp(x1, x2, t) - W0.x, z = lerp(z1, z2, t) - W0.z; B.box(x, 0, z, 3, 65, 3, a, 0xd8dadc, 3, .5); for (let i = 1; i < 7; i++) for (const d of [-1, 1]) B.cable([x, 62 - i * 4, z], [x + Math.cos(a) * d * i * 13, 20, z + Math.sin(a) * d * i * 13], .12, 0xd8dadc, 0); } }
      for (let c = 0; c < SKY1.length; c++) { if (c % 3 === 2) await idle(); const [lat, lon, R, n, h0, h1] = SKY1[c], [X, Z] = GEO.xz(lat, lon), put = []; for (let i = 0, t = 0; i < n && t < n * 12; t++) { const a = hi(t + c * 50, 1) * 6.283, d = R * Math.pow(hi(t + c * 50, 2), .7), x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; if (GEO.shore(x, z) > -70 || put.some(p => Math.hypot(p[0] - x, p[1] - z) < 62)) continue; put.push([x, z]); const q = hi(t, c + 7), h = lerp(h0, h1, Math.pow(hi(t + 9, c), 2.2) * (1 - .4 * d / R)), w = 24 + 16 * hi(t, c + 3), e = 22 + 18 * hi(t, c + 5), g = gh(x, z), hd = hi(c, 3) * 1.5 + (hi(t, 8) > .7 ? .5 : 0), cl = [0x8fa3ad, 0x6f8794, 0xb8bab4, 0xa79c8c, 0x7c8b98, 0xc8c4ba][(q * 6) | 0], k = h > 110; B.box(x - W0.x, g - 5, z - W0.z, w, (k ? h * .86 : h) + 5, e, hd, cl, 1); if (k) { B.box(x - W0.x, g + h * .86 - .5, z - W0.z, w * .72, h * .14, e * .72, hd, cl, 1); if (q > .45) B.lathe(x - W0.x, g + h, z - W0.z, [[.7, 0], [.15, 22]], 4, 0xd0d0d0, 0); } if (h > 95) reds.push(x, g + h + (k && q > .45 ? 23 : 3), z); i++; } } await idle();
      mosque(B, 41.0055, 28.9768, 12.5, [[-1.75, -1.75, 64], [-1.75, 1.75, 64], [1.75, -1.75, 64], [1.75, 1.75, 64], [-3.9, -1.6, 56], [-3.9, 1.6, 56]], 40); mosque(B, 41.0086, 28.9800, 16, M4(60), 35); mosque(B, 41.0162, 28.9640, 13.5, [[-1.8, -1.6, 72], [-1.8, 1.6, 72], [-3.9, -1.6, 54], [-3.9, 1.6, 54]], 42); mosque(B, 41.0197, 28.9497, 13, [[-1.7, -1.7, 60], [-1.7, 1.7, 60]], 45); mosque(B, 41.0171, 28.9717, 9, [[-1.7, -1.7, 50], [-1.7, 1.7, 50]], 40); mosque(B, 41.0344, 29.0711, 17.5, [[-1.8, -1.8, 107], [-1.8, 1.8, 107], [1.8, -1.8, 107], [1.8, 1.8, 107], [-4, -1.7, 90], [-4, 1.7, 90]], 30); mosque(B, 41.0370, 28.9856, 10.5, [[-1.7, -1.6, 60], [1.7, -1.6, 60]], 30);
      await idle(); mosque(B, 39.9165, 32.8607, 13, M4(88), 20); mosque(B, 36.9915, 35.3347, 16, [...M4(99), [-3.9, -1.7, 75], [-3.9, 1.7, 75]], 25); mosque(B, 41.6781, 26.5594, 15.6, M4(71), 35);
      const P = (lat, lon) => { const [x, z] = GEO.xz(lat, lon); return [x - W0.x, gh(x, z), z - W0.z, x, z]; };
      { const p = P(41.0256, 28.9742); B.lathe(p[0], p[1] - 4, p[2], [[8.4, 0], [8.2, 42], [8.9, 43], [8.9, 45], [7.4, 45], [7.4, 53], [8.4, 53.5], [.1, 67]], 14, STONE, 2); }
      { const p = P(41.0193, 29.0694); B.lathe(p[0], p[1] - 4, p[2], [[7, 0], [6.6, 135], [15, 150], [19, 175], [15, 200], [18, 215], [13, 232], [4, 240], [2.4, 290], [.3, 369]], 14, 0xe4e6e8, 3); reds.push(p[3], p[1] + 366, p[4], p[3], p[1] + 238, p[4]); }
      { const [X, Z] = GEO.xz(41.02112, 29.00412); B.lathe(X - W0.x, -2, Z - W0.z, [[24, 0], [24, 4.5], [.1, 4.6]], 12, 0x8a8478, 2); B.box(X - W0.x, 2, Z - W0.z, 22, 9, 12, .4, 0xe6dfcf, 2); B.lathe(X - W0.x + 7, 2, Z - W0.z, [[4.4, 0], [4.2, 16], [4.8, 16.5], [3.2, 17], [3.2, 20], [.1, 27]], 8, 0xe6dfcf, 2); }
      { const p = P(41.0847, 29.0563); for (const [dx, dz] of [[0, 0], [95, 40], [30, -130]]) { const g = gh(p[3] + dx, p[4] + dz); B.lathe(p[0] + dx, g - 5, p[2] + dz, [[11, 0], [10.6, 24], [11.2, 25], [11.2, 27], [8, 27], [.1, 28]], 12, 0x9a8d78, 2); } const W = [[0, 0], [95, 40], [120, -40], [30, -130], [0, 0]]; for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const x = lerp(W[i][0], W[i + 1][0], (k + .5) / 5), z = lerp(W[i][1], W[i + 1][1], (k + .5) / 5), g = gh(p[3] + x, p[4] + z), l = Math.hypot(W[i + 1][0] - W[i][0], W[i + 1][1] - W[i][1]) / 5; B.box(p[0] + x, g - 14, p[2] + z, l + 3, 24, 3, Math.atan2(W[i + 1][1] - W[i][1], W[i + 1][0] - W[i][0]), 0x9a8d78, 2); } }
      { const p = P(39.8862, 32.8557); B.lathe(p[0], p[1] - 4, p[2], [[5, 0], [4.6, 88], [15, 100], [16, 106], [10, 114], [1.5, 118], [.2, 129]], 14, 0xd8d6cf, 3); reds.push(p[3], p[1] + 126, p[4]); }
      await idle(); return B.geo();
    }
    const reds = [];

    // ------------------------------------------------ lights: cars on motorways, obstacle lights
    // spacing of the cars (m), then lat, lon …; a pair above 1000 is a world position (bridge ends)
    const YOL = [[42, 41.08, 28.25, 41.05, 28.42, 41.02, 28.58, 40.990, 28.72, 41.001, 28.77, 40.996, 28.82, 40.997, 28.87, 41.012, 28.905, 41.030, 28.925, 41.0425, 28.9415, 41.057, 28.965, 41.0665, 28.990, 41.060, 29.015, -500264, -244187, -499664, -243324, 41.0290, 29.0455, 41.012, 29.049, 40.998, 29.056, 40.982, 29.075, 40.963, 29.105, 40.940, 29.145, 40.910, 29.195, 40.885, 29.250, 40.850, 29.310, 40.795, 29.430, 40.770, 29.75, 40.765, 29.93],
      [48, 41.63, 26.65, 41.50, 27.0, 41.4, 27.35, 41.3, 27.6, 41.2, 27.95, 41.13, 28.2, 41.1, 28.4, 41.07, 28.6, 41.06, 28.70, 41.055, 28.81, 41.085, 28.87, 41.090, 28.91, 41.096, 28.955, 41.107, 29.0, 41.0965, 29.035, -497965, -248691, -496875, -248691, 41.0880, 29.0910, 41.055, 29.11, 41.022, 29.125, 40.995, 29.135, 40.985, 29.17, 40.978, 29.22, 40.93, 29.30, 40.885, 29.38, 40.82, 29.46, 40.795, 29.55, 40.78, 29.75, 40.785, 29.93, 40.745, 30.2, 40.74, 30.35, 40.76, 30.65, 40.80, 31.0, 40.745, 31.4, 40.72, 31.6, 40.75, 31.95, 40.74, 32.2, 40.5, 32.4, 40.2, 32.5, 40.05, 32.65],
      [90, 41.11, 28.55, 41.19, 28.65, 41.225, 28.75, 41.215, 28.88, 41.205, 28.98, 41.212, 29.06, -492989, -261249, -491789, -260386, 41.185, 29.17, 41.13, 29.24, 41.03, 29.34, 40.97, 29.42, 40.9, 29.5, 40.86, 29.7, 40.83, 30.0], [90, 40.82, 29.46, 40.777, 29.505, -461523, -209551, -461781, -208019, 40.68, 29.47, 40.6, 29.42, 40.5, 29.35, 40.4, 29.2, 40.25, 29.0, 40.2, 28.7, 40.19, 28.35, 39.9, 28.05, 39.65, 27.9, 39.3, 27.7, 38.92, 27.85, 38.62, 27.42, 38.48, 27.25],
      [55, 38.53, 27.05, 38.47, 27.17, 38.465, 27.23, 38.41, 27.22, 38.37, 27.17, 38.383, 27.08, 38.39, 27.02, 38.36, 26.9, 38.35, 26.75, 38.30, 26.6, 38.31, 26.45, 38.30, 26.35], [80, 38.37, 27.17, 38.29, 27.17, 38.15, 27.3, 37.95, 27.42, 37.86, 27.6, 37.86, 27.84], [55, 40.05, 32.65, 40.08, 32.85, 40.03, 33.0, 39.93, 33.03, 39.85, 32.95, 39.8, 32.8, 39.82, 32.65, 39.93, 32.58, 40.05, 32.65], [55, 39.94, 32.86, 40.0, 32.88, 40.06, 32.93, 40.115, 32.975], [50, 39.91, 32.60, 39.91, 32.75, 39.92, 32.85, 39.93, 32.97],
      [170, 39.8, 32.85, 39.5, 33.1, 39.2, 33.3, 38.9, 33.6, 38.45, 34.0, 38.1, 34.4, 37.9, 34.7, 37.6, 34.8, 37.4, 34.85, 37.1, 35.1], [80, 36.84, 34.6, 36.95, 34.85, 37.03, 35.1, 37.05, 35.32, 37.05, 35.5, 37.04, 35.8, 37.1, 36.1, 37.2, 36.5, 37.1, 37.0, 37.1, 37.35], [60, 36.62, 30.54, 36.8, 30.575, 36.875, 30.66, 36.91, 30.72, 36.912, 30.82, 36.93, 31.0, 36.92, 31.1, 36.85, 31.3, 36.79, 31.43, 36.65, 31.7, 36.55, 31.97],
      [70, 40.91, 38.39, 41.0, 38.8, 41.03, 39.2, 41.005, 39.6, 40.99, 39.72, 40.97, 39.85, 40.94, 40.05, 40.94, 40.27, 41.02, 40.5, 41.10, 40.72, 41.18, 40.90, 41.32, 41.25, 41.4, 41.42], [110, 37.22, 28.36, 37.28, 28.0, 37.31, 27.78, 37.24, 27.66, 37.14, 27.52, 37.04, 27.43, 37.03, 27.30], [120, 38.72, 35.48, 38.73, 35.1, 38.65, 34.85, 38.62, 34.72, 38.4, 34.05], [110, 38.35, 38.32, 38.40, 38.1, 38.45, 37.8], [110, 38.67, 39.22, 38.62, 39.0, 38.45, 38.75, 38.35, 38.42], [130, 36.88, 30.70, 37.05, 30.6, 37.3, 30.3, 37.6, 30.1, 37.78, 29.1], [110, 38.35, 34.03, 38.37, 34.4, 38.62, 34.72]];
    const pts = r => { const p = []; for (let i = 1; i < r.length; i += 2) { const a = r[i], b = r[i + 1]; if (Math.abs(a) > 1000) p.push([a, b, 1]); else { const q = GEO.xz(a, b); p.push([q[0], q[1], 0]); } } return p; };
    const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    /** curve through the points in steps of about s metres */
    function curveOf(p, s) { const o = []; for (let i = 0; i < p.length - 1; i++) { const b = p[i], c = p[i + 1], a = p[i - 1] || b, d = p[i + 2] || c, L = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(1, Math.round(L / s)), st = b[2] && c[2]; for (let j = 0; j < n; j++) { const t = j / n; o.push(st ? [lerp(b[0], c[0], t), lerp(b[1], c[1], t), 1] : [cat(a[0], b[0], c[0], d[0], t), cat(a[1], b[1], c[1], d[1], t), 0]); } } const e = p[p.length - 1]; o.push([e[0], e[1], e[2]]); return o; }
    function deckY(x, z) { for (const q of BR) { const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], L = Math.hypot(dx, dz), s = ((x - q.a[0]) * dx + (z - q.a[1]) * dz) / L, o = Math.abs(-(x - q.a[0]) * dz + (z - q.a[1]) * dx) / L; if (o < 90 && s > -900 && s < L + 900) return q.y + 6; } return 0; }
    const HUB = [[41.05, 29.0], [38.43, 27.14], [39.93, 32.85], [36.89, 30.7], [37.0, 35.3], [41.0, 39.72], [40.2, 29.05], [37.04, 27.43]].map(q => GEO.xz(q[0], q[1]));
    async function lampGeo() {
      const A = [], Bv = [], K = [], D = [], put = (a, b, k, d) => { A.push(...a); Bv.push(...b); K.push(...k); D.push(...d); }; let sd = 1; const rnd = () => hash(sd++, 77);
      for (const r of YOL) {
        const c = curveOf(pts(r), 450), y = []; for (const p of c) { if (!p[2]) { const s = GEO.shore(p[0], p[1]); if (s > -90 && s < 1100 && !deckY(p[0], p[1])) { const e = 120, gx = GEO.shore(p[0] + e, p[1]) - GEO.shore(p[0] - e, p[1]), gz = GEO.shore(p[0], p[1] + e) - GEO.shore(p[0], p[1] - e), l = Math.hypot(gx, gz); if (l > 1) { p[0] -= gx / l * (s + 110); p[1] -= gz / l * (s + 110); } } } const k = deckY(p[0], p[1]), g = gh(p[0], p[1]); p[3] = !k && GEO.shore(p[0], p[1]) > 40; y.push(k ? Math.max(k, g + 4) : g + 5); } await idle();
        for (let i = 0; i < c.length - 1; i++) { const a = c[i], b = c[i + 1]; if (a[3] || b[3]) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 5) continue; let ct = 1e9; for (const h of HUB) ct = Math.min(ct, Math.hypot(a[0] - h[0], a[1] - h[1])); const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = L / (Math.max(70, r[0]) * lerp(1, 4.5, sstep(14000, 40000, ct))), ur = r[0] < 60 ? 26 : 31; for (const s of [1, -1]) for (let k = 0; k < n; k++) { if (k + 1 > n && rnd() > n - k) break; const o = s * (6 + 4 * ((rnd() * 3) | 0)), v = ur * (.85 + .35 * rnd()) / L, P = [a[0] - uz * o, y[i], a[1] + ux * o], Q = [b[0] - uz * o, y[i + 1], b[1] + ux * o]; put(s > 0 ? P : Q, s > 0 ? Q : P, [1, .93, .80, 0], [rnd(), v, rnd(), 1]); } if (ct < 30000 && i % 2 === 0) { const m = [(a[0] + b[0]) / 2, (y[i] + y[i + 1]) / 2 + 7, (a[1] + b[1]) / 2]; put(m, m, [1, .66, .30, 1], [0, 0, rnd(), .55]); } } await idle();
      }
      for (let i = 0; i < reds.length; i += 3) { const p = [reds[i], reds[i + 1], reds[i + 2]]; put(p, p, [1, .06, .03, 2], [0, 0, hash(i, 5), 1.6]); } for (const q of BR) { for (const t of [q.a, q.b]) { const p = [t[0], q.h + 5, t[1]]; put(p, p, [1, .06, .03, 2], [0, 0, .3, 1.8]); } const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), n = Math.round(L / 45); for (let i = 0; i <= n; i++) for (const o of [-1, 1]) { const x = lerp(q.a[0], q.b[0], i / n) - (q.b[1] - q.a[1]) / L * o * q.w * .4, z = lerp(q.a[1], q.b[1], i / n) + (q.b[0] - q.a[0]) / L * o * q.w * .4, p = [x, q.y + 14, z]; put(p, p, [1, .80, .52, 1], [0, 0, .5, .8]); } }
      for (const t of turb) { const p = [t[0], t[1] + t[3] * 1.02, t[2]]; put(p, p, [1, .06, .03, 2], [0, 0, 0, 1.4]); }
      const n = K.length / 4, ord = new Uint32Array(n); for (let i = 0; i < n; i++) ord[i] = i; for (let i = n - 1; i > 0; i--) { const j = (hash(i, 3) * (i + 1)) | 0, t = ord[i]; ord[i] = ord[j]; ord[j] = t; } await idle(); const f = (a, k) => { const o = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) o[i * k + j] = a[ord[i] * k + j]; return new THREE.BufferAttribute(o, k); }, g = new THREE.BufferGeometry(); g.setAttribute('position', f(A, 3)); g.setAttribute('aB', f(Bv, 3)); await idle(); g.setAttribute('aK', f(K, 4)); g.setAttribute('aD', f(D, 4)); g.n = n; return g;
    }
    const LVS = `
attribute vec3 aB; attribute vec4 aK, aD; uniform vec3 uPO; uniform vec4 uHz; uniform float uNight, uPix, uFar, uT, uCY, uIn; varying vec3 vC;
void main(){ float m = aK.w; vec3 p = mix(position, aB, fract(aD.x + uT * aD.y)) + uPO; float D = length(p); vec3 c = aK.rgb;
  if (m < .5) { vec3 d = normalize(aB - position); float f = dot(d, p) / D; c = mix(vec3(1., .90, .72) * smoothstep(.15, -.55, f), vec3(1., .035, .02) * .55, step(-.05, f)) * (aD.z > .86 ? 1.5 : 1.); }
  if (m > 1.5) c *= m > 2.5 ? step(.93, fract(uT * .8 + aD.z)) * 2.5 : .25 + .75 * smoothstep(.0, .5, abs(fract(uT * .33 + aD.z * .15) * 2. - 1.) - .35);
  float k = uNight * (1. - smoothstep(uFar * .6, uFar, D)) * exp(-D * (uHz.x + uHz.z * step(p.y + uCY, uHz.w)) * .8 - uIn * D), z = max(.9, aD.w * 2.4 / (D * uPix)); if (k < .004) { gl_Position = vec4(0., 0., -9., 1.); gl_PointSize = 0.; return; }
  vC = c * k * min(2.6, aD.w * 1.5 * min(1.5, 1900. / (D + 700.) + .035)); vP = p; p.y += D * .0012 + 1.; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); vec4 q = projectionMatrix * viewMatrix * vec4(p * .985, 1.); gl_Position.z = q.z / q.w * gl_Position.w; gl_PointSize = clamp(z + .7, 1.6, 6.); }`;
    const LFS = `varying vec3 vC;\nvoid main(){ vec2 q = gl_PointCoord * 2. - 1.; float a = exp(-dot(q, q) * 2.6); if (a < .08) discard; gl_FragColor = vec4(vC * a, 1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}`;

    // ------------------------------------------------ wind turbines
    const RUZ = [[38.300, 26.450, 4500, 16], [38.265, 26.400, 3500, 12], [38.560, 26.520, 7000, 22], [38.225, 26.560, 5000, 12], [38.330, 26.640, 3500, 10], [38.830, 27.020, 6000, 14], [39.080, 27.120, 7000, 12], [39.200, 27.450, 8000, 16], [40.300, 27.950, 9000, 18], [40.080, 26.420, 9000, 12], [41.250, 28.330, 9000, 14], [36.500, 36.200, 7000, 18], [36.740, 27.520, 6000, 9], [37.400, 27.420, 7000, 10], [37.200, 36.150, 7000, 14], [39.550, 28.000, 9000, 12], [38.050, 35.350, 9000, 12], [41.020, 31.200, 9000, 0]], turb = [];
    async function turbines() {
      for (let s = 0; s < RUZ.length; s++) { const [la, lo, R, n] = RUZ[s], [X, Z] = GEO.xz(la, lo), c = []; for (let i = 0; i < 420; i++) { const a = hash(i, s * 7 + 1) * 6.283, d = R * Math.sqrt(hash(i, s * 7 + 2)), x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; if (GEO.shore(x, z) > -250) continue; const h = GEO.sample(GEO.dem, x, z); let m = 0; for (let k = 0; k < 6; k++) m += GEO.sample(GEO.dem, x + Math.cos(k * 1.047) * 1100, z + Math.sin(k * 1.047) * 1100) / 6; if (h > 40) c.push([h - m + h * .04, x, z, h]); } c.sort((a, b) => b[0] - a[0]); const o = []; for (const q of c) { if (o.length >= n) break; if (o.some(p => Math.hypot(p[1] - q[1], p[2] - q[2]) < 420)) continue; o.push(q); } for (const q of o) turb.push([q[1], GEO.h(q[1], q[2]), q[2], 84 + 26 * hash(q[1] | 0, 4), hash(q[2] | 0, 6)]); await idle(); }
    }
    function wtGeo() {
      const p = [], ix = [], k = [], add = (a, b, c, d) => { const n = p.length / 3; for (const q of [a, b, c, d]) { p.push(q[0], q[1], q[2]); k.push(q[3], q[4]); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }, S = 8; // k: part (0 tower, 1 nacelle, 2 blade), half width to widen at a distance
      for (let i = 0; i < S; i++) { const a = i / S * 2 * PI, b = (i + 1) / S * 2 * PI, v = (g, r, y) => [Math.cos(g) * r, y, Math.sin(g) * r, 0, r]; add(v(a, .024, 0), v(a, .014, 1), v(b, .014, 1), v(b, .024, 0)); }
      const c = (x, y, z) => [x * .021, 1 + y * .022, z * .05 - .012, 1, .02]; for (const f of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]]) add(...f.map(q => c(...q)));
      for (let b = 0; b < 3; b++) { const a = b * 2.0944, s = Math.sin(a), q = Math.cos(a), v = (r, w, z) => [s * r + q * w, q * r - s * w, z, 2, .012]; add(v(.01, -.010, -.07), v(.01, .012, -.064), v(.14, .026, -.066), v(.14, -.012, -.07)); add(v(.14, -.012, -.07), v(.14, .026, -.066), v(.55, .006, -.078), v(.55, -.004, -.078)); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(k), 2)); g.setIndex(ix); const n = turb.length, P = new Float32Array(n * 3), Q = new Float32Array(n * 2); turb.forEach((t, i) => { P.set([t[0], t[1], t[2]], i * 3); Q.set([t[3], t[4]], i * 2); }); g.setAttribute('iP', new THREE.InstancedBufferAttribute(P, 3)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(Q, 2)); g.instanceCount = n; return g;
    }
    const WVS = `
attribute vec2 aK, iR; attribute vec3 iP; uniform vec3 uPO; uniform float uPix, uYaw, uSpin; varying vec3 vN;
void main(){ vec3 c = iP + uPO; float D = length(c), H = iR.x, wd = clamp(D * uPix * .55 / (aK.y * H), 1., 3.5); if (D > 34000.) { gl_Position = vec4(0., 0., -9., 1.); vN = vec3(0., 1., 0.); return; }
  vec3 q = position; if (aK.x < .5) q.xz *= wd; else if (aK.x > 1.5) { float a = uSpin * (.9 + .25 * iR.y) + iR.y * 6.28, s = sin(a), k = cos(a); q.xy = vec2(q.x * k - q.y * s, q.x * s + q.y * k); q.y += 1.; }
  float y = uYaw + (iR.y - .5) * .3, s = sin(y), k = cos(y); vec3 p = c + vec3(q.x * k - q.z * s, q.y, q.x * s + q.z * k) * H; vP = p; vN = vec3(1.); p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const WFS = 'varying vec3 vN;\n' + LIT + 'void main(){ float D = length(vP); vec3 V = vP / D, n = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(n, V) > 0.) n = -n; finish(aerial(lit(vec3(.80, .81, .82), n), V, D, vP.y + uCY), 1.); }';

    // ------------------------------------------------ fairy chimneys
    const PERI = [[38.6430, 34.8290, 900, 130], [38.6580, 34.8170, 700, 110], [38.6770, 34.8560, 600, 130], [38.6740, 34.8860, 800, 90], [38.6690, 34.8680, 700, 90], [38.6480, 34.8480, 900, 110], [38.6320, 34.8130, 700, 60], [38.6340, 34.8950, 900, 70], [38.6230, 34.8350, 900, 80]], kaya = [];
    async function rocks() {
      for (let s = 0; s < PERI.length; s++) { const [la, lo, R, n] = PERI[s], [X, Z] = GEO.xz(la, lo), th = hash(s, 3) * 3.14; for (let i = 0; i < n; i++) { const a = hash(i, s + 40) - .5, b = hash(i, s + 60) + hash(i, s + 80) - 1, t = a * 2 * R, o = b * R * .42 + Math.sin(a * 9 + s) * R * .22, q = hash(i, s + 90), h = 13 + 32 * q * q; let x = X + Math.cos(th) * t - Math.sin(th) * o, z = Z + Math.sin(th) * t + Math.cos(th) * o; for (let k = 0; k < 24; k++) { const X1 = x + (hash(i * 5 + k, s) - .5) * k * 34, Z1 = z + (hash(i, s * 7 + k) - .5) * k * 34, d = GEO.vadi(X1, Z1); if (d > 9 && d < 50) { x = X1; z = Z1; break; } }          // they stand along the valley walls
        kaya.push([hash(i, s + 5), x, z, h, h * (.26 + .26 * hash(i, s + 7)), q > .3 && hash(i, s + 9) > .45 ? 1 : 0]); } await idle(); }
      for (const [la, lo, k] of [[38.6303, 34.8055, 1], [38.6243, 34.8655, .85]]) { const [X, Z] = GEO.xz(la, lo); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = i ? 14 + i * 3.6 : 0; kaya.push([0, X + Math.cos(a) * d, Z + Math.sin(a) * d, k * (i ? 58 - i * 2.2 : 74), k * (i ? 20 : 30), 0]); } } kaya.sort((a, b) => a[0] - b[0]);
    }
    function rockGeo() {
      const S = 9, pr = [[1, -.12], [.93, .04], [.72, .22], [.55, .42], [.44, .60], [.34, .74], [.26, .84], [.12, .97], [0, 1.0]], cp = [[.26, .80], [.52, .83], [.47, .93], [.20, 1.07], [0, 1.13]], p = [], ix = []; for (const [q, k] of [[pr, 0], [cp, 1]]) for (let j = 0; j < q.length; j++) for (let i = 0; i <= S; i++) { const n = p.length / 4; p.push(Math.cos(i / S * 2 * PI) * q[j][0], q[j][1], Math.sin(i / S * 2 * PI) * q[j][0], k); if (j < q.length - 1 && i < S) ix.push(n, n + S + 1, n + 1, n + 1, n + S + 1, n + S + 2); }
      const g = new THREE.InstancedBufferGeometry(), n = kaya.length, P = new Float32Array(n * 3), Q = new Float32Array(n * 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setIndex(ix); kaya.forEach((t, i) => { P.set([t[1], 0, t[2]], i * 3); Q.set([t[3], t[4], hash(i, 44), t[5]], i * 4); }); g.setAttribute('iP', new THREE.InstancedBufferAttribute(P, 3)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(Q, 4)); g.instanceCount = n; return g;
    }
    function rockY() { const a = rock.geometry.attributes.iP; for (let i = 0; i < kaya.length; i++) a.setY(i, TER.surf(kaya[i][1], kaya[i][2])); a.needsUpdate = true; }
    const RVS = `
attribute vec3 iP; attribute vec4 iR; uniform vec3 uPO; uniform float uFar; varying vec3 vQ; varying vec2 vS;
#define position pos4
void main(){ vec4 q = P4; vec3 c = iP + uPO; float D = length(c), k = 1. - smoothstep(uFar * .75, uFar, D); if (k < .02 || (q.w > .5 && iR.w < .5)) { gl_Position = vec4(0., 0., -9., 1.); return; }
  float a = atan(q.z, q.x) + iR.z * 30., w = 1. + .16 * sin(a * 3. + q.y * 5. + iR.z * 20.) + .10 * sin(a * 5. - q.y * 11. + iR.z * 70.); vec3 l = vec3(q.x * w * iR.y, q.y * iR.x * k, q.z * w * iR.y); l.x += sin(iR.z * 90. + q.y * 2.) * iR.y * .12 * q.y; float s = sin(iR.z * 60.), e = cos(iR.z * 60.); vQ = l; vS = vec2(q.w, q.y); vec3 p = c + vec3(l.x * e - l.z * s, l.y, l.x * s + l.z * e); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`.replace('#define position pos4\n', '').replace('P4', 'aP').replace('attribute vec3 iP;', 'attribute vec4 aP; attribute vec3 iP;');
    const RFS = 'uniform sampler2D tNoi; varying vec3 vQ; varying vec2 vS;\n' + LIT + `void main(){ float D = length(vP); vec3 V = vP / D, n = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(n, V) > 0.) n = -n; vec4 a = texture2D(tNoi, vec2(atan(vQ.z, vQ.x) * .16, vQ.y * .013)), b = texture2D(tNoi, vQ.xz * .05 + vQ.y * .031); n = normalize(n + (a.rgb - .5) * vec3(.9, .5, .9)); vec3 alb = mix(vec3(.47, .37, .26), vec3(.60, .50, .38), a.a); alb = mix(alb, vec3(.55, .36, .26), smoothstep(.45, .62, fract(vQ.y * .045 + a.a * .25)) * .35); alb *= .70 + .5 * b.a; alb *= .62 + .38 * smoothstep(-.05, .25, vS.y); alb = mix(alb, vec3(.23, .19, .16) * (.7 + .6 * b.a), vS.x); finish(aerial(lit(alb, n), V, D, vP.y + uCY), 1.); }`;

    // ------------------------------------------------ ships
    // spacing (m), kind (0 cargo, 3 ferry line: back and forth, 4 small boats), then lat, lon …
    const DENIZ = [[2600, 0, 41.42, 29.30, 41.27, 29.15, 41.215, 29.118, 41.170, 29.072, 41.143, 29.058, 41.115, 29.069, 41.091, 29.061, 41.075, 29.050, 41.045, 29.0345, 41.033, 29.010, 41.012, 28.995, 40.95, 28.95, 40.88, 28.70, 40.78, 28.2, 40.65, 27.6, 40.52, 27.1, 40.42, 26.72, 40.30, 26.56, 40.215, 26.44, 40.19, 26.378, 40.145, 26.390, 40.06, 26.26, 40.02, 26.15, 39.92, 25.85], [9000, 0, 38.44, 27.12, 38.42, 26.98, 38.50, 26.76, 38.68, 26.68, 38.80, 26.45, 39.0, 26.1], [9000, 0, 36.83, 30.61, 36.70, 30.70, 36.3, 30.9, 35.95, 31.2], [7000, 0, 36.77, 34.66, 36.55, 34.75, 36.1, 34.7], [11000, 0, 41.02, 39.74, 41.12, 39.70, 41.35, 39.2, 41.6, 38.4], [9000, 0, 41.06, 40.50, 41.18, 40.42, 41.4, 40.1], [5000, 0, 40.74, 29.75, 40.735, 29.55, 40.755, 29.40, 40.80, 29.15, 40.88, 28.95], [9000, 0, 40.38, 28.92, 40.42, 28.7, 40.6, 28.4],
      [1900, 3, 41.0175, 28.9790, 41.0145, 28.995, 40.9930, 29.0200], [1500, 3, 41.0395, 29.0055, 41.0275, 29.0130], [3000, 3, 41.0190, 28.982, 40.95, 29.04, 40.878, 29.09], [2500, 3, 40.765, 29.43, 40.705, 29.425], [2600, 3, 40.150, 26.400, 40.180, 26.362], [2700, 3, 40.408, 26.672, 40.350, 26.690], [2300, 3, 38.4560, 27.1190, 38.4190, 27.1260],
      [2200, 4, 36.98, 27.32, 36.96, 27.42, 36.99, 27.52, 36.95, 27.65, 36.99, 27.85], [2600, 4, 38.33, 26.28, 38.36, 26.20, 38.30, 26.22, 38.24, 26.33], [2500, 4, 36.83, 30.64, 36.78, 30.70, 36.82, 30.80, 36.83, 30.90], [2500, 4, 36.60, 29.02, 36.66, 28.88, 36.75, 28.72, 36.80, 28.45], [2200, 4, 41.06, 29.053, 41.10, 29.062, 41.14, 29.056, 41.165, 29.062], [2300, 4, 40.90, 29.04, 40.86, 29.05, 40.85, 29.13, 40.90, 29.16], [3500, 4, 37.86, 27.18, 37.92, 27.15, 38.0, 27.10]];
    const MAXS = 220, ships = [], act = []; const sA = new Float32Array(MAXS * 4), sB = new Float32Array(MAXS * 4), sC = new Float32Array(MAXS * 4), wA = new Float32Array(MAXS * 4), wB = new Float32Array(MAXS * 4), lA = new Float32Array(MAXS * 9), lK = new Float32Array(MAXS * 12), lD = new Float32Array(MAXS * 12); let sn = 0, bufS = null;
    const HULL = [0x1d3557, 0x7a1f1f, 0x1f3b2f, 0x22252a, 0x274c77, 0x8a4b1f];
    function lanes() {
      DENIZ.forEach((r, q) => { const c = curveOf(pts(r.slice(1)), r[1] === 0 ? 900 : 400), kd = r[1];
        for (const p of c) for (let it = 0; it < 24 && GEO.shore(p[0], p[1]) < 330; it++) { const e = 180, gx = GEO.shore(p[0] + e, p[1]) - GEO.shore(p[0] - e, p[1]), gz = GEO.shore(p[0], p[1] + e) - GEO.shore(p[0], p[1] - e), l = Math.hypot(gx, gz); if (l < 6) break; p[0] += gx / l * 30; p[1] += gz / l * 30; }
        for (let k = 0; k < 3; k++) for (let i = 1; i < c.length - 1; i++) { c[i][0] = (c[i - 1][0] + 2 * c[i][0] + c[i + 1][0]) / 4; c[i][1] = (c[i - 1][1] + 2 * c[i][1] + c[i + 1][1]) / 4; } let L = 0; const cum = [0]; for (let i = 1; i < c.length; i++) cum.push(L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const ln = { c, cum, L }, n = Math.max(1, Math.round(L / r[0]));
        for (let i = 0; i < n; i++) { const h = hash(i, q + 11), g = hash(i, q + 31), ty = kd === 3 ? 3 : kd === 4 ? 4 : h < .30 ? 0 : h < .55 ? 1 : 2, len = kd === 3 ? 62 + 40 * g : kd === 4 ? 11 + 16 * g * g : [170 + 130 * g, 140 + 110 * g, 95 + 75 * g][ty]; ships.push({ ln, s: (i + .2 + .6 * g) / n * L, v: (kd === 3 ? 7.5 : kd === 4 ? 3 + 7 * h : 5 + 2.6 * hash(i, q + 51)) * (i & 1 ? -1 : 1), off: kd === 0 ? 150 : kd === 4 ? (h - .5) * 500 : 45, ty, len, cl: kd === 4 ? 0xf0f0ee : kd === 3 ? 0xf2f2ee : HULL[(h * 97 % 1 * 6) | 0], x: 0, z: 0, h: 0, bk: kd === 3, g }); } });
    }
    const at2 = (l, s, o) => { let i = Math.min(l.c.length - 2, Math.max(0, (s / l.L * (l.c.length - 1)) | 0)); while (i > 0 && l.cum[i] > s) i--; while (i < l.c.length - 2 && l.cum[i + 1] < s) i++; const a = l.c[i], b = l.c[i + 1], t = clamp((s - l.cum[i]) / (l.cum[i + 1] - l.cum[i] || 1), 0, 1); o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; }, pA = {}, pB = {};
    function move(q, dt) { const l = q.ln; q.s += q.v * dt; if (q.s < 0 || q.s > l.L) { if (q.bk || q.ty === 4) { q.v = -q.v; q.s = clamp(q.s, 0, l.L); } else q.s = mod(q.s, l.L); } const d = q.v > 0 ? 1 : -1; at2(l, clamp(q.s - 160, 0, l.L), pA); at2(l, clamp(q.s + 160, 0, l.L), pB); let dx = (pB.x - pA.x) * d, dz = (pB.z - pA.z) * d; const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n; at2(l, q.s, pA); const o = q.off * (1 - (q.bk ? 1 - sstep(0, 400, Math.min(q.s, l.L - q.s)) : 0)); q.x = pA.x - dz * o; q.z = pA.z + dx * o; const h = Math.atan2(dx, -dz); let e = h - q.h; e -= Math.round(e / (2 * PI)) * 2 * PI; q.h += Math.abs(e) > 1 && q.bk ? e * Math.min(1, dt * .15) : Math.abs(e) > .6 ? e : e * Math.min(1, dt * .5 + (dt > 5 ? 1 : 0)); }
    /** unit ship, bow −z: length 1, half beam 1, height 1; part: 0 hull, 1 bridge house aft, 2 containers, 3 tanker deck, 4 hatches, 5 ferry decks, 6 boat cabin, 7 funnel */
    function shipGeo() {
      const p = [], ix = [], q4 = (a, b, c, d, k) => { const n = p.length / 4; for (const q of [a, b, c, d]) p.push(q[0], q[1], q[2], k); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }, sec = [[-.5, .03, 1.35], [-.46, .42, 1.28], [-.40, .78, 1.18], [-.30, .98, 1.05], [.0, 1, 1], [.36, 1, 1], [.47, .92, 1.02], [.5, .82, 1.05]];
      for (let i = 0; i < sec.length - 1; i++) { const [z0, w0, h0] = sec[i], [z1, w1, h1] = sec[i + 1], f = i < 2 ? .72 : .97; for (const s of [-1, 1]) { const a = [s * w0 * f, -.25, z0 + (i < 2 ? .025 : 0)], b = [s * w1 * f, -.25, z1], c = [s * w1, h1, z1], d = [s * w0, h0, z0]; s < 0 ? q4(a, b, c, d, 0) : q4(b, a, d, c, 0); } q4([-w0, h0, z0], [-w1, h1, z1], [w1, h1, z1], [w0, h0, z0], .5); } q4([-.82, -.25, .5], [.82, -.25, .5], [.82, 1.05, .5], [-.82, 1.05, .5], 0);
      const box = (x0, x1, y0, y1, z0, z1, k) => { q4([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], k); q4([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], k); q4([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], k); q4([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], k); q4([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], k + .5); };
      box(-.9, .9, 1, 2.5, .33, .43, 1); box(-1, 1, 2.5, 2.85, .335, .37, 1); box(-.25, .25, 2.4, 3.2, .41, .45, 7); for (let i = 0; i < 6; i++) box(-.94, .94, 1.05, 1.75 + .22 * (i * 3 % 4), -.36 + i * .112, -.262 + i * .112, 2); box(-.08, .08, 1.02, 1.25, -.4, .31, 3); box(-.7, .7, 1.02, 1.3, -.02, .02, 3); for (let i = 0; i < 5; i++) box(-.62, .62, 1.02, 1.22, -.36 + i * .132, -.26 + i * .132, 4); for (const z of [-.12, .14]) box(-.08, .08, 1, 2.2, z - .006, z + .006, 4); box(-.94, .94, 1, 1.75, -.36, .40, 5); box(-.80, .80, 1.75, 2.35, -.28, .33, 5); box(-.7, .7, 2.35, 2.8, -.27, -.17, 5); box(-.2, .2, 2.35, 3.2, .1, .16, 7.1); box(-.6, .6, 1, 1.9, -.12, .16, 6);
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setIndex(ix); return g;
    }
    const SVS = `
attribute vec4 aP, iA, iB, iC; uniform float uNight; varying vec3 vQ; varying vec4 vC; varying vec2 vK;
void main(){ float ty = iB.w, k = floor(aP.w); bool ok = k < .5 || (k < 1.5 && ty < 2.5) || (k > 1.5 && k < 2.5 && ty < .5) || (k > 2.5 && k < 3.5 && ty > .5 && ty < 1.5) || (k > 3.5 && k < 4.5 && ty > 1.5 && ty < 2.5) || (k > 4.5 && k < 5.5 && ty > 2.5 && ty < 3.5) || (k > 5.5 && k < 6.5 && ty > 3.5) || (k > 6.5 && (fract(aP.w) > .05 && fract(aP.w) < .2 ? ty > 2.5 && ty < 3.5 : ty < 2.5));
  if (!ok) { gl_Position = vec4(0., 0., -9., 1.); return; } vec3 q = vec3(aP.x * iB.y, aP.y * iB.z, aP.z * iB.x); vQ = q; vC = vec4(iC.rgb, k); vK = vec2(iC.w, step(.4, fract(aP.w))); float s = sin(iA.w), c = cos(iA.w); vec3 p = iA.xyz + vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
    const SFS = 'uniform float uNight; varying vec3 vQ; varying vec4 vC; varying vec2 vK;\n' + LIT + `void main(){ float D = length(vP); vec3 V = vP / D, n = normalize(cross(dFdx(vP), dFdy(vP))), em = vec3(0.); if (dot(n, V) > 0.) n = -n; float k = vC.w; vec3 alb = vC.rgb;
  if (k < .5) { if (vK.y > .5) alb = mix(vec3(.30, .13, .09), vec3(.33, .33, .31), step(.5, vK.x)); else alb = mix(alb, vec3(.30, .05, .04), 1. - step(1.6, vQ.y)); }
  else if (k > 1.5 && k < 2.5) { vec2 g = floor(vec2(vQ.z / 6.2, vQ.y / 2.7)) + floor(vQ.x / 2.5) * 7.; float h = hash2(g + vK.x * 50.); alb = h < .25 ? vec3(.36, .07, .05) : h < .5 ? vec3(.05, .13, .30) : h < .68 ? vec3(.42, .20, .05) : h < .84 ? vec3(.10, .26, .16) : vec3(.45); }
  else if (k > 2.5 && k < 4.5) alb = k < 3.5 ? vec3(.34, .15, .11) : vec3(.36, .36, .30);
  else if (k > 6.5) alb = mix(vec3(.55, .12, .06), vec3(.75, .60, .12), step(.5, vK.x));
  else { alb = vec3(.76); if (abs(n.y) < .5) { float w = step(.42, fract(vQ.y / 2.8)) * step(fract(vQ.y / 2.8), .78) * step(.3, fract((vQ.x + vQ.z) / 2.2)); alb = mix(alb, vec3(.06, .07, .09), w * .85); em = vec3(1., .76, .45) * w * uNight * .9 * step(.25, hash2(floor(vec2((vQ.x + vQ.z) / 2.2, vQ.y / 2.8)))); } em += alb * vec3(1., .8, .5) * uNight * .10; }
  finish(aerial(lit(alb, n) + em, V, D, vP.y + uCY), 1.); }`;
    const KVS = `
attribute vec4 iA, iB; varying vec2 vQ; varying vec3 vK;
void main(){ float L = iB.x, W = iB.y, s = sin(iA.w), c = cos(iA.w); vec2 q = position.xy; float z = mix(-.56 * L, L * .5 + iB.z, q.y), x = q.x * (W * 1.7 + max(0., z + L * .5) * .20); vQ = vec2(x, z + .5 * L); vK = vec3(L, W, iB.z); vec3 p = iA.xyz + vec3(x * c - z * s, .25, x * s + z * c); vP = p; p.y -= curve(p.xz); vec4 e = projectionMatrix * viewMatrix * vec4(p * .995 + vec3(0., .1, 0.), 1.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); gl_Position.z = e.z / e.w * gl_Position.w; }`;
    const KFS = 'uniform sampler2D tNoi; varying vec2 vQ; varying vec3 vK;\n' + LIT + `void main(){ float D = length(vP), L = vK.x, W = vK.y, z = vQ.y, x = abs(vQ.x), t = z / (L * .5 + vK.z); vec3 V = vP / D; vec2 q = vP.xz + 0.; float n = texture2D(tNoi, vQ / vec2(46., 190.) + vec2(0., -uT * .02)).a, n2 = texture2D(tNoi, vQ / vec2(17., 40.) + vec2(.3, -uT * .05)).a, fd = (1. - t) * (1. - t);
  float a = smoothstep(W * (1. + .0035 * max(z - L, 0.)), W * .35, x) * step(L * .9, z) * (.25 + .9 * smoothstep(.35, .7, n)) * fd * .85, e = W * .9 + z * .17; a += exp(-pow((x - e) / (1.6 + z * .012), 2.)) * smoothstep(.30, .70, n2) * .62 * fd; float h = W * smoothstep(-.02, .30, z / L); a += smoothstep(5. + W * .25, 0., abs(x - h - 1.5)) * smoothstep(L * 1.1, L * .1, z) * step(-W * .3, z) * (.35 + .6 * n2) * .8; a *= 1. - smoothstep(9000., 26000., D); if (a < .01) discard;
  finish(aerial(lit(vec3(.72), vec3(0., 1., 0.)), V, D, vP.y + uCY), sat(a) * .85); }`;
    function shipInit() {
      lanes(); const g = shipGeo(); g.setAttribute('aP', g.attributes.position); const d = (a, k) => { const b = new THREE.InstancedBufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); return b; }; const a = d(sA, 4), b = d(sB, 4), c = d(sC, 4); g.setAttribute('iA', a); g.setAttribute('iB', b); g.setAttribute('iC', c); g.instanceCount = 0; US.tNoi.value = T.noi; ship = add(g, mat(SVS, SFS, US, { extensions: { derivatives: true }, side: THREE.DoubleSide }), -4);
      const w = new THREE.InstancedBufferGeometry(), wp = [], wi = []; for (let j = 0; j <= 8; j++) for (let i = -1; i <= 1; i++) wp.push(i, j / 8, 0); for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) { const k = j * 3 + i; wi.push(k, k + 1, k + 4, k, k + 4, k + 3); } w.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wp), 3)); w.setIndex(wi); const e = d(wB, 4); w.setAttribute('iA', a); w.setAttribute('iB', e); w.instanceCount = 0; wake = add(w, mat(KVS, KFS, US, { transparent: true, depthWrite: false, side: THREE.DoubleSide }), -60);
      const l = new THREE.BufferGeometry(), dn = (a, k) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); return b; }, f = dn(lA, 3), h = dn(lK, 4), m = dn(lD, 4); l.setAttribute('position', f); l.setAttribute('aB', f); l.setAttribute('aK', h); l.setAttribute('aD', m); l.setDrawRange(0, 0); slamp = new THREE.Points(l, mat(LVS, LFS, UP, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); slamp.frustumCulled = false; slamp.renderOrder = -44; slamp.visible = false; V.scene.add(slamp); keep(l); bufS = [a, b, c, e]; bufS.l = [f, h, m];
    }
    const c1 = new THREE.Color();
    function shipUpdate(dt) {
      const o = V.org, far = [16000, 32000, 45000][qual], nt = NT.value > .05; if ((tick -= dt) <= 0) { tick = 1.2; act.length = 0; for (const q of ships) { move(q, q.t ? clock2 - q.t : 0); q.t = clock2; const d = Math.hypot(q.x - o.x, q.z - o.z); q.d = d; if (d < far + (nt ? 14000 : 0) && act.length < MAXS && !(q.ty === 4 && d > 9000 && qual < 2 && !nt)) act.push(q); } }
      sn = o.y > 9000 && !nt ? 0 : act.length; for (let i = 0; i < sn; i++) { const q = act[i], k = i * 4; move(q, dt); q.t = clock2; const bm = q.ty === 4 ? q.len * .17 : q.ty === 3 ? q.len * .115 : q.len * .075, hh = q.ty === 4 ? 1.1 + q.len * .05 : q.ty === 3 ? 4.6 : q.len * .040 + 1.5; const y = q.ty === 4 ? .12 * Math.sin(clock2 * 1.6 + q.g * 40) : 0; sA[k] = q.x - o.x; sA[k + 1] = y - o.y; sA[k + 2] = q.z - o.z; sA[k + 3] = q.h; sB[k] = q.len; sB[k + 1] = bm; sB[k + 2] = hh; sB[k + 3] = q.ty; c1.setHex(q.cl).convertSRGBToLinear(); sC[k] = c1.r; sC[k + 1] = c1.g; sC[k + 2] = c1.b; sC[k + 3] = q.g; wB[k] = q.len; wB[k + 1] = bm; wB[k + 2] = q.len * (q.ty === 4 ? 9 : 3.2) * Math.min(1.5, Math.abs(q.v) / 6); wB[k + 3] = 0;
        if (nt) { const s = Math.sin(q.h), c = Math.cos(q.h), kk = i * 9, hd = [[-.34, hh * 2.6, 1, .95, .82, 1.1], [.36, hh * (q.ty === 4 ? 2 : 3.1), 1, .93, .78, 1.3], [.34, hh * 2.2, 0, 0, 0, .8]], sx = -(o.x - q.x) * -c - (o.z - q.z) * -s; for (let m = 0; m < 3; m++) { const [z, h, r, g, b, w] = hd[m], f = m === 2 ? (sx < 0 ? -bm : bm) : 0; lA[kk + m * 3] = q.x - o.x + f * c - z * q.len * s; lA[kk + m * 3 + 1] = h - o.y; lA[kk + m * 3 + 2] = q.z - o.z + f * s + z * q.len * c; const e = i * 12 + m * 4; if (m === 2) { lK[e] = sx < 0 ? 1 : .05; lK[e + 1] = sx < 0 ? .05 : 1; lK[e + 2] = sx < 0 ? .04 : .25; } else { lK[e] = r; lK[e + 1] = g; lK[e + 2] = b; } lK[e + 3] = 1; lD[e] = 0; lD[e + 1] = 0; lD[e + 2] = 0; lD[e + 3] = w * (q.ty === 4 ? .55 : 1); } } }
      for (const b of bufS) { b.updateRange.count = sn * 4; b.needsUpdate = true; } ship.geometry.instanceCount = wake.geometry.instanceCount = sn; ship.visible = wake.visible = sn > 0; slamp.visible = nt && sn > 0; if (slamp.visible) { slamp.geometry.setDrawRange(0, sn * 3); bufS.l.forEach((b, i) => { b.updateRange.count = sn * (i ? 12 : 9); b.needsUpdate = true; }); }
    }
    let clock2 = 0;
    function add(g, m, ro, C = THREE.Mesh) { keep(g); const o = new C(g, m); o.frustumCulled = false; o.renderOrder = ro; o.visible = false; V.scene.add(o); return o; }
    async function lamps() { const g = await lampGeo(); if (!on) return g.dispose(); if (lamp) { const old = lamp.geometry; lamp.geometry = keep(g); old.dispose(); const i = trash.indexOf(old); if (i >= 0) trash.splice(i, 1); } else lamp = add(g, mat(LVS, LFS, UL, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), -45, THREE.Points); }
    /** heights changed (imagery of an airport arrived): put things back on the ground */
    const again = new Set();
    async function redo(icao) {
      if (!on) return; if (busy) { again.add(icao); return; } busy = true; try {
        const a = APTS[icao]; if (GEO.istDem && !cityHi && ASSETS.inIst(icao)) { cityHi = true; reds.length = 0; const g = await cityGeo(); if (!on) return g.dispose(); const old = city.geometry; city.geometry = keep(g); old.dispose(); const i = trash.indexOf(old); if (i >= 0) trash.splice(i, 1); await idle(); }
        if (a) { const t = wt.geometry.attributes.iP; turb.forEach((q, i) => { if (Math.hypot(q[0] - a.x, q[2] - a.z) < 60000) { q[1] = GEO.h(q[0], q[2]); t.setY(i, q[1]); } }); t.needsUpdate = true; if (Math.hypot(kaya[0][1] - a.x, kaya[0][2] - a.z) < 60000) rockY(); } await idle(); if (!again.size) await lamps();
      } finally { busy = false; if (on && again.size) { const k = again.values().next().value; again.delete(k); redo(k); } }
    }
    return {
      get n() { return { ships: sn, lamps: lamp ? lamp.geometry.n : 0, turb: turb.length, rock: kaya.length }; }, BR,
      async init() {
        on = true; turb.length = kaya.length = ships.length = reds.length = 0; cityHi = !!GEO.istDem; city = add(await cityGeo(), mat(CVS, CFS, UO, { transparent: true, side: THREE.DoubleSide, extensions: { derivatives: true } }), -48); await idle(); await turbines(); wt = add(wtGeo(), mat(WVS, WFS, UW, { side: THREE.DoubleSide, extensions: { derivatives: true } }), -4); await rocks(); const rg = rockGeo(); rg.setAttribute('aP', rg.attributes.position); rock = add(rg, mat(RVS, RFS, Object.assign({ tNoi: { value: T.noi } }, UR), { side: THREE.DoubleSide, extensions: { derivatives: true } }), -4); rockY(); shipInit(); await idle(); await lamps(); BUS.on('aptdem', redo);
      },
      update(dt) {
        if (!on || !lamp) return; const o = V.org; clock2 += dt; UO.uPO.value.set(W0.x - o.x, -o.y, W0.z - o.z); city.visible = true; const nt = NT.value; UL.uPO.value.set(-o.x, -o.y, -o.z); UL.uFar.value = [26000, 46000, 65000][qual]; lamp.visible = nt > .02; if (lamp.visible) lamp.geometry.setDrawRange(0, qual ? lamp.geometry.n : (lamp.geometry.n * .45) | 0);
        const w = WX.at(300, tmpW); let nr = false; for (const t of turb) if (Math.abs(t[0] - o.x) < 34000 && Math.abs(t[2] - o.z) < 34000) { nr = true; break; } wt.visible = nr; if (nr) { UW.uPO.value.set(-o.x, -o.y, -o.z); UW.uSpin.value = (UW.uSpin.value + dt * clamp(Math.hypot(w.wx, w.wz) * .22, .25, 1.7)) % 6283.185; UW.uYaw.value = Math.atan2(-w.wx, w.wz) || 0; }
        TER.UT.uPeri.value.set(-14300 - o.x, 38390 - o.z); const k = kaya[0], F = UR.uFar.value = [7000, 12000, 16000][qual]; rock.visible = Math.hypot(k[1] - o.x, k[2] - o.z) < F + 7000 && o.y < 9000; if (rock.visible) { UR.uPO.value.set(-o.x, -o.y, -o.z); rock.geometry.instanceCount = Math.min(kaya.length, [330, 700, 1000][qual]); }
        shipUpdate(dt);
      },
      dispose() { on = false; BUS.off('aptdem', redo); for (const m of [city, lamp, ship, wake, slamp, wt, rock]) if (m) V.scene.remove(m); city = lamp = ship = wake = slamp = wt = rock = null; }
    };
  })();

  // ================================================================ light of the day
  const mirrors = [];                              // lights added to other scenes
  const st = { clk: 0, b: 0, bl: 0, hc: 1500, w: 400, expo: 1, el: 90, gain: 1, im: 0, sv: 1, gy: 0, key: 0, k: 0 };
  // eye adaptation: the lower the sun, the stronger all daylight is shown, so that dusk stays readable
  const GAIN = [[-90, 150], [-11, 150], [-8, 120], [-4.4, 36], [-2.5, 17], [-.6, 7.6], [1.2, 5.1], [3.3, 3.9], [7, 2.45], [11, 1.8], [15, 1.42], [20, 1.2], [30, 1.07], [42, 1], [90, 1]];
  const gainOf = e => { for (let i = 1; i < GAIN.length; i++) if (e <= GAIN[i][0]) return lerp(GAIN[i - 1][1], GAIN[i][1], (e - GAIN[i - 1][0]) / (GAIN[i][0] - GAIN[i - 1][0])); return 1; };
  const t3 = [0, 0, 0], a3 = [0, 0, 0], sunD = v3(), litD = v3(), tv = v3(), tv2 = v3(), tq = new THREE.Quaternion();
  function sky(dt, snap) {
    const o = V.org, s = WX.sun, el = s.el * D2R, k = snap ? 1 : 1 - Math.exp(-dt / 2.5); sunD.set(s.x, s.y, s.z).normalize();
    st.gy += (GEO.h(o.x, o.z) - st.gy) * (snap ? 1 : 1 - Math.exp(-dt / 6)); const m = CL.main(), cu = CL.LY.cu, vis = Math.max(120, WX.vis * (1 + Math.max(0, WX.vis - 15000) / 24000)), bt = 3.3 / vis, bb = Math.min(bt, 3.3 / 85000), low = Math.max(0, bt - bb * Math.exp(-st.gy / 1500)), hc = m ? (vis < 1500 ? CL.sheetTop(m) - CL.lump(m) * .9 : m.base + 60) : cu.a > .2 && cu.cov > .1 ? cu.base : st.gy + 1500;
    st.b = lerp(st.b || bb, bb, k); st.bl = snap ? low : lerp(st.bl, low, k); st.hc = lerp(st.hc, hc, k); U.uFg.value = m ? 1 - sstep(1200, 3000, WX.vis) : 0; st.w = lerp(st.w, m && vis < 1500 ? 60 : 420, k); U.uHz.value.set(st.b, st.w, st.bl, st.hc);
    const elH = -Math.acos(6371000 / (6371000 + Math.max(o.y, 0))), hz = SKY.haze(st.b);
    if (snap || hz || Math.abs(s.y - SKY.cur.mu) > .012 || Math.abs(o.y - SKY.cur.h) > 1500) { SKY.set(s.y, o.y, elH); SKY.all(); st.key = 1; } else if (SKY.busy || Math.abs(s.y - SKY.cur.mu) > 2e-4 || Math.abs(o.y - SKY.cur.h) > Math.max(12, o.y * .008)) { if (!SKY.busy) SKY.set(s.y, o.y, elH); if (SKY.rows(V.q === 0 || typeof TIME !== 'undefined' && TIME.k > 2 ? 2 : 4)) st.key = 1; }
    U.uElH.value = SKY.cur.elH;
    st.el = s.el; const g = st.gain = gainOf(s.el), nig = WX.night; st.G = I0 * g * .86; U.uSkyK.value = st.G / SKY.cur.g; const hl = Math.hypot(sunD.x, sunD.z) || 1; U.uSunH.value.set(sunD.x / hl, sunD.z / hl); U.uSunT.value.copy(sunD);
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
    lowOD = st.bl * Math.max(0, st.hc + st.w * .5 - o.y) * 2; DOME.UD.uStar.value = sstep(-5, -13, s.el) * (1 - .55 * mi); DOME.UD.uRb.value = lerp(DOME.UD.uRb.value, clamp(WX.rain * 3, 0, 1) * (1 - U.uOvc.value) * sstep(1, 6, s.el) * (1 - st.im), k);
    st.expo = lerp(st.expo, (1 + .30 * sstep(8, -8, s.el)) * lerp(1, 1.12, U.uOvc.value * (1 - nig)), snap ? 1 : 1 - Math.exp(-dt / 1.2)); U.uGl.value = 1.0;
    // lamps and shadow
    const L = V.sunLight, sv = (1 - .97 * U.uOvc.value) * (1 - .85 * st.im) * CL.shade(S.x, S.y, S.z, litD); st.sv = lerp(st.sv, sv, snap ? 1 : 1 - Math.exp(-dt * 3)); const mx = Math.max(sc.r, sc.g, sc.b, 1e-4); L.color.setRGB(sc.r / mx, sc.g / mx, sc.b / mx); L.intensity = mx * st.sv * sstep(-.03, .02, litD.y); V.sunCol.copy(L.color); V.sunDir.copy(litD); V.sunI = L.intensity;
    const H = V.hemi, q = Math.max(U.uOvc.value, 0), fw = U.uFl.value.w * .35; H.color.setRGB(lerp(am.r, oc.r, q) + fw, lerp(am.g, oc.g, q) + fw, lerp(am.b, oc.b, q) + fw * 1.2); H.groundColor.setRGB(.24, .22, .18).multiplyScalar(1.25); H.groundColor.r *= H.color.r + sc.r * sy * st.sv; H.groundColor.g *= H.color.g + sc.g * sy * st.sv; H.groundColor.b *= H.color.b + sc.b * sy * st.sv; H.intensity = 1.25;
    for (const p of mirrors) { p.sun.color.copy(L.color); p.sun.intensity = L.intensity; p.sun.position.copy(litD).multiplyScalar(50); p.hemi.color.copy(H.color); p.hemi.groundColor.copy(H.groundColor); p.hemi.intensity = H.intensity; }
    shadow(L); fog(o); V.renderer.toneMappingExposure = st.expo;
  }
  /** one shadow camera around the player's aircraft, moving in whole texels so that the shadows of standing things do not crawl */
  const sx = v3(), sy = v3(), UPY = v3(0, 1, 0);
  // (inside the cabin, seen through small windows from the aisle, it is not worth a second drawing of airport and aircraft)
  function shadow(L) {
    const on = V.renderer.shadowMap.enabled && L.intensity > .03 && S.ra < 3000 && qual > 0 && (qual > 1 || V.view !== 'yolcu' && V.view !== 'kabin'); if (L.castShadow !== qual > 0) L.castShadow = qual > 0; L.shadow.autoUpdate = on; const o = V.org, c = L.shadow.camera, E = clamp(S.ac.len * (S.ra < 200 ? 1.15 : .72) + 14, 42, 100), size = [1024, 1536, 2048][qual];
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
    sceneFog: null, U, get stats() { return { chunks: TER.shown, tris: TER.tris, pool: TER.count, pending: TER.pending, puffs: CL.n, trees: VEG.n, im: st.im, ms: api.ms, expo: st.expo, patch: PATCH.cur && PATCH.cur.icao, yer: YER.n }; }, ms: 0, last: [0, 0, 0],   // last: ms for sky and clouds, terrain, trees and houses
    /** amount of cloud around the camera, 0..1, from the drawn clouds */
    get inCloud() { return st.im; },
    async init(v) {
      V = v; R = V.renderer; GL2 = R.capabilities.isWebGL2; api.setQuality(V.q === undefined ? 1 : V.q); if (!GL2) R.extensions.get('OES_standard_derivatives');
      SKY.init(); U.uSky.value = SKY.tex; const tt0 = performance.now(); await makeTextures(); try { T.puff = keep(PATCH.tex(await ASSETS.img('bulut.webp'))); T.puff.anisotropy = 1; } catch (e) { T.puff = dataTex(new Uint8Array(4), 1, 1, { nomip: 1 }); } api.tTex = performance.now() - tt0;
      const M = GEO.META, a = await ASSETS.img(M.col.file), b = await ASSETS.img(M.cls.file); TER.UT.tCol.value = keep(await PATCH.rgba(a, 'kiyi.webp', M.col.w, M.col.h, M.col)); TER.UT.tCls.value = keep(PATCH.tex(b)); if (R.initTexture) { R.initTexture(TER.UT.tCls.value); await idle(); }
      if (!V.sunLight) { V.sunLight = new THREE.DirectionalLight(0xffffff, 1.7); V.scene.add(V.sunLight, V.sunLight.target); } if (!V.hemi) { V.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x77756a, .6); V.scene.add(V.hemi); }
      V.sunLight.castShadow = qual > 0; V.scene.fog = api.sceneFog = new THREE.FogExp2(0xbcd0e0, 6e-5); TER.init(); DOME.init(); CL.init(); FX.init(); VEG.init(a, b); await YER.init(); BUS.on('aptdem', TER.stale); BUS.on('newflight', F => { snapN = 2; YAN.l.length = 0; YAN.t = 0; YAN.start(F); }); inited = true; snapN = 3;
    },
    /** adds a sun and a hemisphere light to another scene (the interior); they follow the outside light. No shadows. */
    lights(scene) { const p = { scene, sun: new THREE.DirectionalLight(0xffffff, 1), hemi: new THREE.HemisphereLight(0xffffff, 0x777777, 1) }; scene.add(p.sun, p.sun.target, p.hemi); mirrors.push(p); return p; },
    /** imagery and heights of an airport; also prepares the terrain around the aircraft. Call when a flight starts and when the destination comes near. */
    async load(icao) { if (!inited || !GEO.META.apt[icao]) return; await PATCH.load(icao); if (Math.hypot(S.x - V.org.x, S.z - V.org.z) > 8000) snapN = 3; const x = S.x, z = S.z; if (Math.hypot(x - V.org.x, z - V.org.z) > 8000 || TER.pending > 24) await TER.warm(x, Math.max(S.y, GEO.h(x, z)) + 6, z); },
    unload(icao) { PATCH.drop(icao); },
    update(dt) {
      if (!inited) return; const t0 = performance.now(), o = V.org; frame++; const jump = Math.hypot(o.x - ppos.x, o.y - ppos.y, o.z - ppos.z) > 9000; ppos.set(o.x, o.y, o.z); if (jump) snapN = Math.max(snapN, 2); const snap = snapN > 0; if (snap) snapN--; keepPrograms(snap && !snapN);
      clock = (clock + dt) % 3600; st.clk = clock; U.uT.value = clock; U.uDi.value = (frame * 7.13) % 61; YAN.update(dt); st.im = lerp(st.im, CL.update(dt, snap), snap ? 1 : 1 - Math.exp(-dt * 5)); FX.update(dt, st.im, snap); sky(dt, snap); PATCH.update(dt, snap);
      const Q = TER.UT, w = WX.at(20, tmpW), wl = Math.hypot(w.wx, w.wz) || 1, dx = w.wx / wl, dz = w.wz / wl, W = Q.uWO.value, adv = (u, sz, sp, a, b) => { u.x = mod(u.x - a * sp * dt / sz, 1); u.y = mod(u.y - b * sp * dt / sz, 1); }; adv(W[0], 32, 3.2, dx, dz); adv(W[1], 128, 6, dz, dx * .8); adv(W[2], 1024, 11, dx, dz); adv(W[3], 512, 4, dz * .9, dx);
      Q.uWind.value = lerp(Q.uWind.value, WX.wind + WX.gust * .4, snap ? 1 : .02); Q.uWet.value = snap ? WX.wet : approach(Q.uWet.value, WX.wet, dt / 12); Q.uNight.value = sstep(1, -5, st.el) * 1; Q.uK.value = KS * 2; Q.uPix.value = 2 * Math.tan(V.cam.fov * D2R / 2) / Math.max(200, R.domElement.height || 720);
      const yr = .5 + .5 * Math.cos((WX.doy - 35) / 365 * 2 * PI); Q.uSnow.value.set(lerp(3850, 1350, Math.pow(yr, 1.4)) - (WX.T < 3 ? (3 - WX.T) * 60 : 0), lerp(Q.uSnow.value.y, WX.snow > .02 ? clamp(.35 + WX.snow, 0, 1) : 0, snap ? 1 : 1 - Math.exp(-dt / 20)), 0, 0);
      const nl = S.lt && S.lt.land && S.ra < 900 ? (.10 + 3.6 * WX.night) * (1 - .8 * sstep(40, 450, S.ra)) : S.lt && S.lt.taxi && S.gnd ? .05 + 1.1 * WX.night : 0; Q.uLL.value.set(S.x - o.x, S.y - o.y, S.z - o.z, nl); if (nl) { tq.set(S.q.x, S.q.y, S.q.z, S.q.w); Q.uLLd.value.set(0, -.10, -1).normalize().applyQuaternion(tq); }
      const t1 = performance.now(); TER.update(dt, snap ? 12 : TER.pending > 60 ? 6 : 3); if (snap && !snapN) TER.prune(); const t2 = performance.now(); VEG.update(dt, snap ? 6 : 1.2); YER.update(dt); DOME.update(); const t3 = performance.now(), l = api.last; l[0] = t1 - t0; l[1] = t2 - t1; l[2] = t3 - t2; api.ms = lerp(api.ms, t3 - t0, .1);
    },
    setQuality(q) { qual = clamp(q | 0, 0, 2); for (const m of trash) if (m.isMaterial && m.defines && /\bQL\b/.test(m.fragmentShader) && m.defines.QL !== qual) { m.defines.QL = qual; m.needsUpdate = true; } KQ = [1, 1.2, 1.5][qual]; KS = Math.min(KS, KQ); },
    /** burning forests, [{x,y,z,k}]; yangin.own may be set to {x,y,z,k:1} by a scenario */
    yangin: YAN,
    /** thunder and lightning now, at a distance in metres (events of the game) */
    strike(d) { if (inited) FX.strike(d); },
    dispose() { if (!inited) return; inited = false; BUS.off('aptdem', TER.stale); for (const k in PATCH.A) PATCH.drop(k); TER.dispose(); VEG.dispose(); YER.dispose(); DOME.dispose(); CL.dispose(); FX.dispose(); for (const o of trash) o.dispose(); trash.length = 0; for (const p of mirrors) p.scene.remove(p.sun, p.sun.target, p.hemi); mirrors.length = 0; }
  };
  return api;
})();
