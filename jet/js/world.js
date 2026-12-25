'use strict';
const WORLD = (() => {
const PI = Math.PI, P = 131072;                 // wrap period of all tiled detail (m): every tile size divides it
const I0 = 2.05;                                 // sun light intensity above the atmosphere
let V = null, GL2 = true, R = null, inited = false, frame = 0, qual = 1;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), c3 = (r = 0, g = 0, b = 0) => new THREE.Color(r, g, b);
const mod = (a, b) => { const r = a - Math.floor(a / b) * b; return r >= b || r < 0 ? 0 : r; }, idle = () => new Promise(r => setTimeout(r, 0));
const T = {}, trash = [], keep = o => { trash.push(o); return o; }, hash = GEO.hash;
THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('exp( - fogDensity * fogDensity * fogDepth * fogDepth )', 'exp( - fogDensity * fogDepth )');
for (const k in THREE.ShaderLib) { const l = THREE.ShaderLib[k]; if (l.fragmentShader) l.fragmentShader = l.fragmentShader.replace(/#include <tonemapping_fragment>\s*#include <encodings_fragment>\s*#include <fog_fragment>/, '#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <encodings_fragment>'); }
const HAVALAR = {
acik:    { ad: 'Açık', cu: [.10, 1900, 2700], ci: .22, vis: 95000, w: 4 },
parcali: { ad: 'Parçalı bulutlu', cu: [.36, 1600, 3500], ci: .34, vis: 75000, w: 6 },
kapali:  { ad: 'Kapalı', st: [1, 1500, 2500], vis: 28000, w: 8 },
yagmur:  { ad: 'Yağmurlu', st: [1, 1150, 3400], vis: 16000, rain: .75, w: 11 },
firtina: { ad: 'Fırtına', cb: [1, 1250, 3700], vis: 14000, rain: .95, th: 1, w: 17 },
kar:     { ad: 'Karlı', st: [1, 1500, 3100], vis: 9000, snow: .8, w: 7 },
kum:     { ad: 'Kum fırtınası', ci: .3, vis: 3800, sand: 1, w: 19 },
sis:     { ad: 'Sisli', ci: .2, vis: 1500, w: 2 }
};
const ES = { clear: 'acik', scattered: 'parcali', overcast: 'kapali', rain: 'yagmur', storm: 'firtina', thunder: 'firtina', snow: 'kar', sand: 'kum', fog: 'sis', parca: 'parcali', bulutlu: 'parcali', karli: 'kar', yagis: 'yagmur' }, SAAT = { safak: 5.9, sabah: 8, gunduz: 10.5, ogle: 12.5, ogleden: 15, ikindi: 16.6, aksam: 18.42, gece: 22.5, dawn: 5.9, morning: 8, noon: 12.5, day: 12.5, evening: 18.42, dusk: 18.6, night: 22.5 };
const env = { fog: 3e-5, cloud: .3, wind: [3, 1], vis: 75000, rain: 0, sand: 0, snow: 0, th: 0, tod: 10, wx: 'parcali', ad: 'Parçalı bulutlu', night: 0, el: 45, base: 1600, top: 3500, taban: 0 };
const WX = { vis: 75000, rain: 0, snow: 0, sand: 0, wet: 0, th: 0, wind: 6, wx: 5, wz: 2, night: 0, el: 45, x: 0, y: 1, z: 0, L: {}, cells: [], off: 0 };
function sunAt(tod) { const H = (tod - 12) * PI / 12, la = 38 * D2R, de = 14 * D2R, y = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H), e = -Math.cos(de) * Math.sin(H), n = Math.cos(la) * Math.sin(de) - Math.sin(la) * Math.cos(de) * Math.cos(H); WX.x = e; WX.y = y; WX.z = -n; WX.el = Math.asin(clamp(y, -1, 1)) * R2D; WX.night = sstep(-1, -9, WX.el); env.el = WX.el; env.night = WX.night; }
function grad(per, seed) {
const r = rng(seed), n = per * per, gx = new Float32Array(n), gy = new Float32Array(n); for (let i = 0; i < n; i++) { const a = r() * 2 * PI; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, x0 = mod(xi, per), x1 = (x0 + 1) % per, yp = mod(yi, per), y0 = yp * per, y1 = (yp + 1) % per * per, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
const a = gx[y0 + x0] * fx + gy[y0 + x0] * fy, b = gx[y0 + x1] * (fx - 1) + gy[y0 + x1] * fy, c = gx[y1 + x0] * fx + gy[y1 + x0] * (fy - 1), d = gx[y1 + x1] * (fx - 1) + gy[y1 + x1] * (fy - 1); return (a + (b - a) * u + (c - a + (a - b - c + d) * u) * v) * 1.5; };
}
function fbm(n, per, oct, seed, ridge = 0, gain = .5) {
const d = new Float32Array(n * n); let amp = 1, p = per;
for (let o = 0; o < oct && p <= n / 2; o++) {
const r = rng(seed + o * 77), m = p * p, gx = new Float32Array(m), gy = new Float32Array(m), k = p / n, X0 = new Int32Array(n), X1 = new Int32Array(n), FX = new Float64Array(n), UX = new Float64Array(n); for (let i = 0; i < m; i++) { const a = r() * 2 * PI; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
for (let e = 0; e < n; e++) { const x = e * k + .37, xi = Math.floor(x), fx = x - xi; X0[e] = mod(xi, p); X1[e] = (X0[e] + 1) % p; FX[e] = fx; UX[e] = fx * fx * fx * (fx * (fx * 6 - 15) + 10); }
for (let j = 0, i = 0; j < n; j++) { const y = j * k + .71, yi = Math.floor(y), fy = y - yi, yp = mod(yi, p), y0 = yp * p, y1 = (yp + 1) % p * p, v = fy * fy * fy * (fy * (fy * 6 - 15) + 10); for (let e = 0; e < n; e++, i++) { const fx = FX[e], u = UX[e], g0 = y0 + X0[e], g1 = y0 + X1[e], g2 = y1 + X0[e], g3 = y1 + X1[e], a = gx[g0] * fx + gy[g0] * fy, b = gx[g1] * (fx - 1) + gy[g1] * fy, c = gx[g2] * fx + gy[g2] * (fy - 1), q = gx[g3] * (fx - 1) + gy[g3] * (fy - 1), w = (a + (b - a) * u + (c - a + (a - b - c + q) * u) * v) * 1.5; d[i] += amp * (ridge ? 1 - 2 * Math.abs(w) * 1.15 : w); } } amp *= gain; p *= 2; }
let a = 1e9, b = -1e9; for (const v of d) { if (v < a) a = v; if (v > b) b = v; } for (let i = 0; i < d.length; i++) d[i] = (d[i] - a) / (b - a); return d;
}
function dataTex(d, w, h, o = {}) {
const t = keep(new THREE.DataTexture(d, w, h, THREE.RGBAFormat, o.type || THREE.UnsignedByteType)), pot = GL2 || ((w & (w - 1)) === 0 && (h & (h - 1)) === 0);
t.wrapS = t.wrapT = o.clamp || !pot ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = !o.nomip && pot; t.minFilter = t.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = o.nomip ? 1 : Math.min(qual > 1 ? 8 : 4, R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
}
function canTex(c, pm) { const t = keep(new THREE.CanvasTexture(c)); t.anisotropy = 2; t.premultiplyAlpha = !!pm; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
const B8 = v => v < 0 ? 0 : v > 1 ? 255 : (v * 255 + .5) | 0;
let noi, NOIn = 512, cov, COVn = 512;           // copies for the processor: noi = relief detail, cov = cloud field
const bil = (d, n, u, v) => { u = mod(u, 1) * n; v = mod(v, 1) * n; const i = u | 0, j = v | 0, i1 = (i + 1) % n, j1 = (j + 1) % n; u -= i; v -= j; return (d[j * n + i] * (1 - u) + d[j * n + i1] * u) * (1 - v) + (d[j1 * n + i] * (1 - u) + d[j1 * n + i1] * u) * v; };
function voronoi(c, seed, jit = .8) {
const r = rng(seed), px = [], py = []; for (let i = 0; i < c * c; i++) { px.push(.5 + (r() - .5) * jit); py.push(.5 + (r() - .5) * jit); }
const o = { id: 0, e: 0, dx: 0, dy: 0 }, K = new Int32Array(9), DX = new Float64Array(9), DY = new Float64Array(9);
return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let b = 1e9, bx = 0, by = 0, id = 0;
for (let j = -1, w = 0; j < 2; j++) { const R = mod(yi + j, c) * c; for (let i = -1; i < 2; i++, w++) { const k = R + mod(xi + i, c), dx = xi + i + px[k] - x, dy = yi + j + py[k] - y, d = dx * dx + dy * dy; K[w] = k; DX[w] = dx; DY[w] = dy; if (d < b) { b = d; bx = dx; by = dy; id = k; } } }
let e = 9; for (let w = 0; w < 9; w++) { if (K[w] === id) continue; const mx = DX[w] - bx, my = DY[w] - by, l = Math.sqrt(mx * mx + my * my); if (l > 1e-6) { const q = ((DX[w] + bx) * mx + (DY[w] + by) * my) * .5 / l; if (q < e) e = q; } }
o.id = id; o.e = e; o.dx = -bx; o.dy = -by; return o; };
}
function billow(n, C) { const d = new Float32Array(n * n); C.forEach(([c, a], o) => { const r = rng(300 + o), px = [], py = []; for (let i = 0; i < c * c; i++) { px.push(r()); py.push(r()); } for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * c, y = j / n * c, xi = x | 0, yi = y | 0; let b = 9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = mod(yi + q, c) * c + mod(xi + p, c), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, h = dx * dx + dy * dy; if (h < b) b = h; } d[i] += a * Math.max(0, 1 - b * 1.25); } }); return d; }
let covQ = null;
const covAt = (x, z) => .62 * bil(cov, COVn, x / 65536, z / 65536) + .38 * bil(cov, COVn, x / 16384 + .31, z / 16384 + .17);
const covTh = c => covQ ? covQ[clamp(((1 - c) * (covQ.length - 1)) | 0, 0, covQ.length - 1)] : 2;
function covMake() { if (cov) return; cov = fbm(COVn, 9, 6, 501, 0, .56); const r = rng(5), q = []; for (let i = 0; i < 6000; i++) q.push(covAt(r() * P, r() * P)); covQ = Float32Array.from(q).sort(); }
async function makeTextures() {
{ const n = NOIn; noi = fbm(n, 5, 6, 11, 1, .52); const a = fbm(n, 8, 6, 91, 0, .6), d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = noi[j * n + (e + 1) % n] - noi[j * n + (e + n - 1) % n], gz = noi[(j + 1) % n * n + e] - noi[(j + n - 1) % n * n + e]; d[i * 4] = B8(.5 + gx * 4); d[i * 4 + 1] = B8(.5 + gz * 4); d[i * 4 + 2] = B8(noi[i]); d[i * 4 + 3] = B8((a[i] - .5) * 1.35 + .5); } T.noi = dataTex(d, n, n); await idle(); }
{ covMake(); const n = COVn, s = fbm(n, 6, 6, 733, 0, .62), d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = cov[j * n + (e + 1) % n] - cov[j * n + (e + n - 1) % n], gz = cov[(j + 1) % n * n + e] - cov[(j + n - 1) % n * n + e]; d[i * 4] = B8(cov[i]); d[i * 4 + 1] = B8(.5 + gx * 4); d[i * 4 + 2] = B8(.5 + gz * 4); d[i * 4 + 3] = B8(s[((j * 3) % n) * n + (e + ((j / 5) | 0)) % n]); } T.cov = dataTex(d, n, n); T.cov.anisotropy = 1; await idle(); }
{ const n = 512, C = 13, vo = voronoi(C, 21, .85), d = new Uint8Array(n * n * 4), m = 4096 / n, cell = 4096 / C; for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) {
const o = vo((e + .5) / n * C, (j + .5) / n * C), h1 = hash(o.id, 1), h2 = hash(o.id, 2), h3 = hash(o.id, 3), th = h1 * PI, c = Math.cos(th), s = Math.sin(th), x = (o.dx * c + o.dy * s) * cell, y = (-o.dx * s + o.dy * c) * cell, w = 46 + h2 * 70, l = 110 + h3 * 230, a = Math.floor(x / w + 50), b = Math.floor(y / l + 50 + hash(a, o.id) * .6), fx = Math.abs(((x / w + 50) % 1) - .5) * w, fy = Math.abs(((y / l + 50 + hash(a, o.id) * .6) % 1) - .5) * l, ed = Math.min(w / 2 - fx, l / 2 - fy), road = 1 - sstep(1, 1 + m * 1.2, o.e * cell), hedge = (1 - sstep(.8, .8 + m, ed)) * (hash(a * 7, o.id + b) > .45 ? .55 : .18);
d[i * 4] = B8(.5 + (hash(o.id * 31 + a, b) - .5) * .95); d[i * 4 + 1] = B8(hash(o.id * 17 + a, b + 40)); d[i * 4 + 2] = B8(road > .3 ? .5 + road * .5 : hedge * .5); }
const r = rng(9), dn = (n * n / 60) | 0; for (let k = 0; k < dn; k++) { const x = (r() * n) | 0, y = (r() * n) | 0, b = .12 + .88 * r() ** 5; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const f = (mod(y + q, n) * n + mod(x + p, n)) * 4 + 3; d[f] = Math.min(255, d[f] + 255 * b * (p && q ? .08 : p || q ? .3 : 1)); } } T.fld = dataTex(d, n, n); await idle(); }
{ const n = 512, C = 34, r = rng(3), H = new Float32Array(n * n), U = new Float32Array(n * n), px = [], py = [], pr = [], ph = []; for (let i = 0; i < C * C; i++) { px.push(r()); py.push(r()); pr.push(.5 + r() * .55); ph.push(r()); }
for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * C, y = j / n * C, xi = x | 0, yi = y | 0; let b = 0, u = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = mod(yi + q, C) * C + mod(xi + p, C), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, h = (1 - (dx * dx + dy * dy) / (pr[k] * pr[k])) * (.6 + .4 * ph[k]); if (h > b) { b = h; u = ph[k]; } } H[i] = Math.sqrt(b); U[i] = u; }
const d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = H[j * n + (e + 1) % n] - H[j * n + (e + n - 1) % n], gz = H[(j + 1) % n * n + e] - H[(j + n - 1) % n * n + e]; d[i * 4] = B8(H[i]); d[i * 4 + 1] = B8(U[i]); d[i * 4 + 2] = B8(.5 + gx * 1.6); d[i * 4 + 3] = B8(.5 + gz * 1.6); } T.fo = dataTex(d, n, n); await idle(); }
{ const n = 256, W = [], r = rng(41); for (let k = 0; k < 40; k++) { const f = 2 + 34 * Math.pow(r(), 1.6), a = (r() + r() + r() - 1.5) * 1.5 + .6, x = Math.round(Math.cos(a) * f), y = Math.round(Math.sin(a) * f); if (x || y) W.push([x, y, r() * 2 * PI, 1 / Math.pow(Math.hypot(x, y), .95)]); }
const sx = new Float32Array(n * n), sy = new Float32Array(n * n), h = new Float32Array(n * n); let m = 0; for (const [x, y, p, a] of W) { const l = Math.hypot(x, y), ax = a * x / l, ay = a * y / l, ah = a / l * 6, sT = new Float32Array(n), cT = new Float32Array(n); for (let e = 0; e < n; e++) { sT[e] = Math.sin(e / n * 2 * PI); cT[e] = Math.cos(e / n * 2 * PI); } const cp = Math.cos(p), sp = Math.sin(p); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const k = (x * e + y * j) & (n - 1), c = cT[k] * cp - sT[k] * sp, s = sT[k] * cp + cT[k] * sp; h[i] += s * ah; sx[i] += c * ax; sy[i] += c * ay; } }
for (let i = 0; i < n * n; i++) m = Math.max(m, Math.abs(sx[i]), Math.abs(sy[i])); const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = B8(.5 + sx[i] / m * .5); d[i * 4 + 1] = B8(.5 + sy[i] / m * .5); d[i * 4 + 2] = B8(.5 + h[i] * .12); d[i * 4 + 3] = 255; } T.wav = dataTex(d, n, n); await idle(); }
{ const n = 512, f = billow(n, [[6, .50], [13, .28], [27, .15], [55, .07]]), a = fbm(n, 5, 4, 322, 0, .45), h = new Float32Array(n * n), d = new Uint8Array(n * n * 4); let m = 0; for (let i = 0; i < n * n; i++) { h[i] = f[i] * .85 + a[i] * .25; if (h[i] > m) m = h[i]; } const g = (j, e) => h[((j + n) % n) * n + (e + n) % n]; for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { d[i * 4] = B8(h[i] / m); d[i * 4 + 1] = B8(.5 + (g(j, e + 2) - g(j, e - 2)) * 1.3); d[i * 4 + 2] = B8(.5 + (g(j + 2, e) - g(j - 2, e)) * 1.3); d[i * 4 + 3] = B8(a[i]); } T.top = dataTex(d, n, n); await idle(); }
puffTex(); await idle(); treeTex(); digTex();
}
function puffTex() {
const S = V.q === 0 ? 128 : 256, n = S * 4, d = new Uint8Array(n * n * 4), Zf = new Float32Array(S * S), Nx = new Float32Array(S * S), Ny = new Float32Array(S * S), Nz = new Float32Array(S * S), Th = new Float32Array(S * S), Ao = new Float32Array(S * S);
for (let k = 0; k < 8; k++) {
const r = rng(700 + k * 13), wisp = k > 5, B = []; Zf.fill(-9); Th.fill(0); Nx.fill(0); Ny.fill(0); Nz.fill(1); Ao.fill(.6);
const core = wisp ? 7 : 5 + (r() * 3 | 0); for (let i = 0; i < core; i++) { const a = r() * 6.283, q = (wisp ? .62 : .36) * Math.sqrt(r()), R = wisp ? .12 + .14 * r() : .30 + .15 * r(); B.push([Math.cos(a) * q, Math.sin(a) * q * (wisp ? .45 : .72) - (wisp ? 0 : .06), (r() - .5) * .3, R, 0]); }
const grow = (from, to, cnt, s0, s1) => { for (let i = 0; i < cnt; i++) { const p = B[from + (r() * (to - from) | 0)], a = r() * 6.283, z = r() * 1.3 - .3, q = Math.sqrt(Math.max(0, 1 - z * z)), R = p[3] * (s0 + s1 * r()); B.push([p[0] + Math.cos(a) * q * p[3] * .86, p[1] + Math.sin(a) * q * p[3] * .86, p[2] + z * p[3] * .86, R, p[4] + 1]); } };
let a = 0, b = B.length; grow(a, b, 34, .34, .26); a = b; b = B.length; grow(a, b, 130, .36, .3); a = b; b = B.length; grow(a, b, 300, .36, .34);
for (const [x, y, z, R, l] of B) { const x0 = Math.max(0, ((x - R) * .5 + .5) * S | 0), x1 = Math.min(S - 1, ((x + R) * .5 + .5) * S + 1 | 0), y0 = Math.max(0, ((y - R) * .5 + .5) * S | 0), y1 = Math.min(S - 1, ((y + R) * .5 + .5) * S + 1 | 0); for (let j = y0; j <= y1; j++) for (let e = x0; e <= x1; e++) { const px = (e + .5) / S * 2 - 1 - x, py = (j + .5) / S * 2 - 1 - y, q = R * R - px * px - py * py; if (q <= 0) continue; const c = Math.sqrt(q), i = j * S + e; Th[i] += c * (l ? .55 : 1); if (z + c > Zf[i]) { Zf[i] = z + c; const s = l > 2 ? .72 : l > 1 ? .85 : 1; Nx[i] = lerp(x * 1.4, px / R, s * .75); Ny[i] = lerp(y * 1.4, py / R, s * .75); Nz[i] = lerp(.7, c / R, s * .75); Ao[i] = .55 + .45 * Math.min(1, c / R * 1.35); } } }
const soft = (f, m) => { const o = new Float32Array(f); for (let t = 0; t < m; t++) { for (let j = 1; j < S - 1; j++) for (let e = 1; e < S - 1; e++) { const i = j * S + e; o[i] = (f[i] * 4 + (f[i - 1] + f[i + 1] + f[i - S] + f[i + S]) * 2 + f[i - S - 1] + f[i - S + 1] + f[i + S - 1] + f[i + S + 1]) / 16; } f.set(o); } }; const sm = S > 128 ? 7 : 2; soft(Nx, sm); soft(Ny, sm); soft(Nz, sm); soft(Ao, sm + 2); soft(Th, sm + 2);
const ox = (k & 3) * S, oy = (k >> 2) * S; for (let j = 0; j < S; j++) for (let e = 0; e < S; e++) {
const U = e / S, W = j / S, n1 = bil(cov, COVn, U * .42 + k * .23, W * .42 + k * .41) - .5, n2 = bil(cov, COVn, U * .42 + k * .61 + .3, W * .42 + k * .17 + .6) - .5, w = bil(noi, NOIn, U * .55 + k * .137, W * .55 + k * .31), w2 = bil(noi, NOIn, U * 1.7 + k * .37, W * 1.7), m1 = bil(noi, NOIn, W * .8 + k * .53, U * .8 + k * .29), m2 = bil(noi, NOIn, W * 1.9 + k * .11 + .4, U * 1.9 + .7);
const X = U * 2 - 1, Y = W * 2 - 1, rr = Math.hypot(X, Y), sx = clamp(e + S * (n1 * .34 + (w - .5) * .11 + (w2 - .5) * .045), 0, S - 1.01), sy = clamp(j + S * (n2 * .34 + (m1 - .5) * .11 + (m2 - .5) * .045), 0, S - 1.01), si = sx | 0, sj = sy | 0, fu = sx - si, fv = sy - sj, i = sj * S + si, rd = F => (F[i] * (1 - fu) + F[i + 1] * fu) * (1 - fv) + (F[i + S] * (1 - fu) + F[i + S + 1] * fu) * fv;
let al = 1 - Math.exp(-Math.max(0, rd(Th) - (wisp ? .10 : .16) * (w * .5 + m1 * .5 + w2 * .5)) * (wisp ? 2.2 : 3.6)); al *= 1 - sstep(.66, .97, rr + (m1 - .5) * .22); if (wisp) al *= sstep(.25, .75, w * .7 + w2 * .3) * .9;
const Ax = rd(Nx) * .8 + X * .42 + (w2 - m2) * .55 + (w - m1) * .5, Ay = rd(Ny) * .8 + Y * .42 + (m2 - w) * .5 + (m1 - w2) * .4, Az = rd(Nz) + .22, l = Math.hypot(Ax, Ay, Az) || 1, nx = Ax / l, ny = Ay / l, nz = Az / l, ao = (.30 + .70 * rd(Ao)) * (.84 + .26 * w2), g = v => Math.pow(clamp(v * .46 + .56, 0, 1), 1.05) * ao;                 // row 0 is the upper rim of the sprite
const A = (oy + j) * n + ox + e, Bq = A + n * 2 * S; d[A * 4] = B8(g(nx)); d[A * 4 + 1] = B8(g(-nx)); d[A * 4 + 2] = B8(g(-ny)); d[A * 4 + 3] = 255; d[Bq * 4] = B8(g(ny) * .8); d[Bq * 4 + 1] = B8((1 - al) * .9 + .12); d[Bq * 4 + 2] = B8(al); d[Bq * 4 + 3] = 255; }
}
T.puff = dataTex(d, n, n); T.puff.anisotropy = 1; T.puff.wrapS = T.puff.wrapT = THREE.ClampToEdgeWrapping;
}
function treeTex() {
const c = document.createElement('canvas'), W = 128, H = 256; c.width = W * 8; c.height = H; const g = c.getContext('2d'), r = rng(31), col = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
const blob = (x, y, R, h, s, l0, l1, n, sq = 1, sz = 1) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * sq, t = clamp((y + R * sq - py) / (2 * R * sq), 0, 1), l = lerp(l0, l1, t * .75 + r() * .25); g.fillStyle = col(h + (r() - .5) * 16, s + (r() - .5) * 12, l); g.beginPath(); const e = (2 + r() * 4.5) * sz; g.ellipse(px, py, e, e * .8, r() * 3, 0, 7); g.fill(); } };
const trunk = (x, w, y0, y1, l = 20) => { g.fillStyle = col(28, 28, l); g.beginPath(); g.moveTo(x - w, H); g.lineTo(x - w * .6, y0); g.lineTo(x + w * .6, y0); g.lineTo(x + w, H); g.fill(); };
for (let k = 0; k < 2; k++) { const x = W * k + 64; trunk(x, 5, 190, H); const n = k ? 15 : 19; for (let i = 0; i < n; i++) { const t = i / (n - 1), y = 8 + t * 226, w = (k ? 5 + 46 * t : 4 + 36 * Math.pow(t, .8)) * (.86 + r() * .28); for (let q = 0; q < 34; q++) { const u = r() * 2 - 1, l = (10 + (1 - Math.abs(u)) * 7 + 9 * (1 - t) + r() * 8) * (u > 0 ? 1.12 : .94); g.strokeStyle = col(k ? 128 : 138, 30, l); g.lineWidth = 2 + r() * 2.5; g.beginPath(); const px = x + u * w; g.moveTo(x + u * w * .35, y - 5); g.lineTo(px, y + Math.abs(u) * 11 + r() * 5); g.stroke(); } } }
for (let k = 2; k < 4; k++) { const x = W * k + 64; trunk(x, 6, 120, H, 22); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, q = i ? 31 : 0; blob(x + Math.cos(a) * q, 98 + Math.sin(a) * 52, 26 + r() * 8, k === 2 ? 106 : 92, 36, 10, 29, 150, 1.05); } blob(x - 4, 70, 34, k === 2 ? 102 : 88, 40, 19, 35, 170); }
{ const x = W * 4 + 64; trunk(x, 4, 220, H); for (let i = 0; i < 26; i++) { const t = i / 25; blob(x, 16 + t * 218, 3 + 19 * Math.sin(Math.min(1, t * 1.25 + .06) * 2.6) ** .8, 122, 30, 10, 24, 60, 1, .7); } }
{ const x = W * 5 + 64; g.strokeStyle = col(32, 26, 32); g.lineWidth = 7; g.beginPath(); g.moveTo(x + 6, H); g.quadraticCurveTo(x - 10, 170, x, 78); g.stroke(); for (let i = 0; i < 19; i++) { const a = -PI * .5 + (i / 18 - .5) * 5.4, L = 46 + r() * 14, ex = x + Math.cos(a) * L, ey = 74 + Math.sin(a) * L * .75 + 16; for (let q = 0; q < 26; q++) { const t = q / 26, px = lerp(x, ex, t), py = lerp(72, ey, t) - Math.sin(t * PI) * 20; g.strokeStyle = col(86 + r() * 14, 38, 18 + r() * 18 + (a < -1.2 && a > -2 ? 8 : 0)); g.lineWidth = 1.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + (r() - .5) * 9, py + 6 + 12 * Math.sin(t * PI) * r() + 4); g.stroke(); } } }
{ const x = W * 6 + 64; trunk(x - 8, 6, 170, H, 26); trunk(x + 8, 5, 170, H, 24); for (let i = 0; i < 9; i++) blob(x + (r() - .5) * 66, 158 + (r() - .5) * 52, 24, 82, 16, 20, 46, 130); }
{ const x = W * 7 + 64; for (let i = 0; i < 9; i++) blob(x + (r() - .5) * 74, 214 + (r() - .3) * 34, 20, 58, 24, 18, 42, 90, .9); }
T.tree = canTex(c, true);
}
function digTex() { const c = document.createElement('canvas'); c.width = 640; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = 'bold 66px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 10; i++) g.fillText(i, i * 64 + 32, 36); T.dig = canTex(c); }
const SKY = (() => {
const Rg = 6371000, Ht = 70000, bR = [5.8e-6, 13.56e-6, 33.1e-6], bO = [.65e-6, 1.881e-6, .085e-6], HR = 8000, HM = 1500, W = 64, H = 48, TM = 48, TH = 20, MM = 14, MH = 6, g = .74;
let bM = 8e-5, tr = new Float32Array(TM * TH * 3), ms = new Float32Array(MM * MH * 3), lut = new Float32Array(W * H * 3), half = null, tex = null, row = 0; const cur = { mu: 2, h: 0, elH: 0, g: 1 }, o3 = [0, 0, 0], q3 = [0, 0, 0];
const f2h = (() => { const f = new Float32Array(1), i = new Int32Array(f.buffer); return v => { if (!(v > 0)) return 0; f[0] = v; const x = i[0], e = ((x >> 23) & 255) - 112; if (e <= 0) return 0; if (e > 30) return 0x7bff; return (e << 10) | ((x >> 13) & 1023); }; })();
const muOf = u => { const t = u * 2 - 1; return Math.sign(t) * t * t * (t < 0 ? .25 : 1); }, uOf = m => .5 + .5 * Math.sign(m) * Math.sqrt(Math.min(1, Math.abs(m) / (m < 0 ? .25 : 1)));
function buildT() {
for (let j = 0; j < TH; j++) { const h = Math.pow(j / (TH - 1), 2) * Ht, r = Rg + h; for (let i = 0; i < TM; i++) { const mu = muOf(i / (TM - 1)), k = (j * TM + i) * 3; let a = 0, b = 0, c = 0; const disc = r * r * (mu * mu - 1) + Rg * Rg, hit = mu < 0 && disc > 0 && -r * mu - Math.sqrt(disc) > 0; const L = -r * mu + Math.sqrt(r * r * (mu * mu - 1) + (Rg + Ht) * (Rg + Ht)); let low = 1e9; for (let s = 0, p = 0; s < 28; s++) { const e = L * Math.pow((s + 1) / 28, 2), t = (p + e) / 2, dt = e - p; p = e; let y = Math.sqrt(r * r + t * t + 2 * r * t * mu) - Rg; if (y < low) low = y; y = Math.max(y, 0); a += Math.exp(-y / HR) * dt; b += Math.exp(-y / HM) * dt; c += Math.max(0, 1 - Math.abs(y - 25000) / 15000) * dt; }
const sh = hit ? Math.exp(low / 700) : 1; for (let q = 0; q < 3; q++) tr[k + q] = Math.exp(-(bR[q] * a + bM * 1.1 * b + bO[q] * c)) * sh; } }
}
function trans(h, mu, o) { const u = uOf(mu) * (TM - 1), v = Math.sqrt(clamp(h / Ht, 0, 1)) * (TH - 1), i = Math.min(TM - 2, u | 0), j = Math.min(TH - 2, v | 0), a = u - i, b = v - j, k = (j * TM + i) * 3, w = TM * 3; for (let q = 0; q < 3; q++) o[q] = (tr[k + q] * (1 - a) + tr[k + 3 + q] * a) * (1 - b) + (tr[k + w + q] * (1 - a) + tr[k + w + 3 + q] * a) * b; return o; }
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
rows(n) { for (let i = 0; i < n && row < H; i++) doRow(row++); if (row < H) return false; row = 0; tex.needsUpdate = true; return true; }, get busy() { return row > 0; },
trans, /** sky radiance for elevation e (rad) and azimuth away from the sun a (rad) */
look(e, a, o) { const v = Math.sqrt(clamp((e - cur.elH) / (PI / 2 - cur.elH), 0, 1)) * (H - 1), u = Math.abs(a) / PI * (W - 1), i = Math.min(W - 2, u | 0), j = Math.min(H - 2, v | 0), s = u - i, t = v - j, k = (j * W + i) * 3; for (let q = 0; q < 3; q++) o[q] = (lut[k + q] * (1 - s) + lut[k + 3 + q] * s) * (1 - t) + (lut[k + W * 3 + q] * (1 - s) + lut[k + W * 3 + 3 + q] * s) * t; return o; }
};
})();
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
float hash2(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float pufN(vec2 p, float m){ vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(hash2(mod(i, m)), hash2(mod(i + vec2(1., 0.), m)), f.x), mix(hash2(mod(i + vec2(0., 1.), m)), hash2(mod(i + 1., m)), f.x), f.y); }
float puf(vec3 d){
float h = uCY - uHz.w - uHz.y * .45; if (uFg < .02 || h < 40. || d.y > -.004) return 1.;
float t = h / -d.y; vec2 q = d.xz * t + uOW + uT * vec2(7., 3.); q += 260. * (pufN(q / 1024., 128.) - .5);
float n = (pufN(q / 2048., 64.) - .5) * .9 + (pufN(q / 512., 256.) - .5) * .7 * smoothstep(40000., 9000., t) + (pufN(q.yx / 128., 1024.) - .5) * .35 * smoothstep(9000., 2000., t);
return 1. + uFg * n * .62 * smoothstep(40., 700., h) * smoothstep(90000., 20000., t);
}
vec3 aerial(vec3 c, vec3 d, float D, float y1){
float dy = y1 - uCY, a0 = exp(-max(uCY, 0.) / 1500.), a1 = exp(-max(y1, 0.) / 1500.);
float r = abs(dy) < 60. ? (a0 + a1) * .5 : 1500. * (a0 - a1) / dy, ra = .5 * (exp(-uCY / 8000.) + exp(-y1 / 8000.));
vec3 Te = exp(-D * (vec3(5.8e-6, 13.5e-6, 33.1e-6) * .55 * ra + uHz.x * r));
Te *= 1. - smoothstep(uEnd * .62, uEnd, D);
float sg = max(dot(d.xz, uSunH) / (length(d.xz) + 1e-4), 0.); sg *= sg; sg *= sg * (1. - smoothstep(.02, .16, uSun.y)) * smoothstep(.005, -.12, d.y - sin(uElH));
c = c * Te + skyF(normalize(vec3(d.x, max(d.y, sin(uElH)), d.z))) * mix(vec3(1.), vec3(.34, .46, .60), sg) * (1. - Te);
float rl = abs(dy) < 4. ? (lowF(y1 + 2.) - lowF(y1 - 2.)) * .25 : (lowF(y1) - lowF(uCY)) / dy, T = exp(-uHz.z * rl * D);
c = c * T + lowC(d) * puf(d) * (1. - T);
T = exp(-uIn * D); return c * T + uInC * (1. - T);
}
void finish(vec3 c, float a){ gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <encodings_fragment>
gl_FragColor.rgb += (hash2(gl_FragCoord.xy + uDi) - .5) / 255.;
}
`;
const VCOM = `
varying vec3 vP;
float curve(vec2 h){ float d = max(0., length(h) - 30000.); return d * d / 12742000.; }
`;
const mat = (vs, fs, uni, o = {}) => { const m = keep(new THREE.ShaderMaterial(Object.assign({ vertexShader: VCOM + vs, fragmentShader: 'varying vec3 vP;\n' + ATMO + fs, uniforms: Object.assign({}, U, uni), fog: false }, o))); m.defines = Object.assign({ QL: qual }, m.defines, SKY.half ? { HALFSKY: 1 } : {}); return m; };
const UT = { tReg: { value: null }, tNoi: { value: null }, tFld: { value: null }, tFo: { value: null }, tCov: { value: null }, tWav: { value: null }, uPix: { value: .002 }, uNight: { value: 0 }, uWet: { value: 0 }, uWind: { value: 5 }, uSnowK: { value: 0 }, uWO: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, uOG: { value: new THREE.Vector2() }, uCS: { value: new THREE.Vector4(0, 0, 2, 0) }, uCSh: { value: 1500 }, uTuz: { value: v3() }, uKar3: { value: v3(0, 0, 0) }, uSnowY: { value: 0 }, uUs: { value: new THREE.Vector4(0, 0, 1, 0) }, uUd: { value: new THREE.Vector2(1, 0) } };
const LITG = `
uniform sampler2D tCov; uniform vec4 uCS; uniform float uCSh;
float cloudSh(vec3 p){ if (uCS.w < .01 || p.y > uCSh) return 1.; vec2 q = p.xz + uSun.xz * (uCSh - p.y) / max(uSun.y, .12) + uCS.xy; float c = .62 * texture2D(tCov, q / 65536.).r + .38 * texture2D(tCov, q / 16384. + vec2(.31, .17)).r; return 1. - uCS.w * smoothstep(uCS.z + .004, uCS.z + .05, c); }
vec3 lit(vec3 alb, vec3 n, vec3 p, float yy, float sh, out float sunV){
float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)), cs = cloudSh(vec3(p.x, yy, p.z)); sunV = cs * sh * (1. - .97 * oc);
vec3 amb = mix(uAmb * (1. + .25 * (1. - cs)), uOvcC * 1.05, oc); float ndl = max(dot(n, uSun), 0.) * smoothstep(-.02, .06, uSun.y);
return alb * (uSunC * ndl * sunV + amb * (.62 + .38 * n.y) + uSunC * .10 * sunV * max(uSun.y, 0.) + vec3(.75, .8, 1.) * uFl.w * exp(-length(p - uFl.xyz) / 9000.) * .5);
}
`;
let spd = 0, hizli = false;                        // speed of the camera over the ground, m/s
const TER = (() => {
const NL = 10, T0 = 8, HR = 4080, H0 = -80, S = 24, LV = [], o7 = [0, 0, 0, 0, 0, 0, 0]; let NM = 0, WN = 200, IDX = null, pos = null, kLow = NL, nT = 0, nD = 0, pend = 0, stripC = null;
const TVS = `
uniform sampler2D uTA, uTC; uniform vec2 uOff; uniform float uC, uFade, uHalf, uCY; uniform vec4 uTx, uTy; varying float vM, vY; varying vec2 vG;
float dh(vec4 a){ return (a.r * 65280. + a.g * 255.) * ${(HR / 65535).toFixed(9)} + ${H0.toFixed(1)}; }
void main(){
vec2 g = position.xz, p = uOff + g * uC, e = abs(p) / uHalf; vM = max(smoothstep(.66, .985, max(e.x, e.y)), 1. - uFade); vG = g; float h = dh(texture2D(uTA, uTx.xy + g / 256.));
if (vM > 0.) { vec2 o = mod(g, 2.); float hc = .5 * (dh(texture2D(uTC, uTy.xy + (g - o) / 512.)) + dh(texture2D(uTC, uTy.xy + (g + o) / 512.))); h = mix(h, hc, vM); }
vY = h; vP = vec3(p.x, h - uCY, p.y); vec3 q = vP; q.y -= curve(p); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.);
}`;
const TFS = `
uniform sampler2D uTA, uTB, uTC, tReg, tNoi, tFld, tFo, tWav; uniform vec4 uTx, uTy, uUs; uniform float uPix, uNight, uWet, uWind, uSnowK, uTexel, uHalf; uniform vec2 uWO[4], uOG, uUd; uniform vec3 uTuz, uKar3; varying float vM, vY; varying vec2 vG;
float dh(vec4 a){ return (a.r * 65280. + a.g * 255.) * ${(HR / 65535).toFixed(9)} + ${H0.toFixed(1)}; }
${LITG}
void main(){
float D = length(vP), yy = vY; vec3 V = vP / D; vec2 w = vP.xz + uOW, wa = vP.xz + uOG, uv = uTx.xy + vG / 256., uc = uTy.xy + vG / 512.;
vec4 A = texture2D(uTA, uv), B = texture2D(uTB, uv), C = texture2D(uTC, uc); vec2 nn = (mix(A.ba, C.ba, vM) * 255. - 128.) / 127.; vec3 N = normalize(vec3(nn.x, sqrt(max(.02, 1. - dot(nn, nn))), nn.y));
float px = D * uPix, pg = px / max(sqrt(abs(dot(V, N))), .16), sd = (B.r * 255. - 128.) / 8.; vec3 R = texture2D(tReg, (wa + 153600.) / 308000. + .5 / 385.).rgb; float wH = sat(1. - R.r - R.g - R.b);
vec4 nL = texture2D(tNoi, w / 16384.), nA = texture2D(tNoi, w / 2048.), nB = texture2D(tNoi, w.yx / 256. + .3);
vec4 nC = texture2D(tNoi, w / 32. + .7);
#if QL > 0
vec4 nD = px < .45 ? mix(texture2D(tNoi, w / 5.3 + .2), vec4(.5), smoothstep(.16, .45, px)) : vec4(.5);
vec2 bw = abs(N.xz); float bx = smoothstep(.35, .65, bw.x / (bw.x + bw.y + 1e-4)); vec4 nR = nA, nS = nB; if (N.y < .985) { nR = mix(texture2D(tNoi, vec2(w.x, yy) / 420.), texture2D(tNoi, vec2(w.y, yy) / 420. + .4), bx); nS = mix(texture2D(tNoi, vec2(w.x, yy) / 61. + .1), texture2D(tNoi, vec2(w.y, yy) / 61. + .6), bx); }
#else
vec4 nD = vec4(.5), nR = nA, nS = nB;
#endif
float bxx = abs(N.x) > abs(N.z) ? 1. : 0., steep = smoothstep(.10, .28, 1. - N.y);
#if QL < 1
steep = 0.;
#endif
float slope = 1. - N.y, water = smoothstep(.06, -.06, sd), wood = B.a * (1. - R.g), wall = B.a * R.g, town = B.b, gloss = 0., warm = 0.; vec3 col = vec3(0.), glow = vec3(0.); float sunV = 1.;
float ts = 1.;
if (uSun.y < .72 && uSun.y > -.03) {
float tn = uSun.y / max(length(uSun.xz), .05), lim = .0; vec2 du = uSunH / (512. * uTexel);
#if QL > 0
float s1 = 3.5 * uTexel, s2 = 9. * uTexel, s3 = 21. * uTexel, s4 = 46. * uTexel;
lim = max(max((dh(texture2D(uTC, uc + du * s1)) - yy) / s1, (dh(texture2D(uTC, uc + du * s2)) - yy) / s2), max((dh(texture2D(uTC, uc + du * s3)) - yy) / s3, (dh(texture2D(uTC, uc + du * s4)) - yy) / s4));
#else
float s1 = 7. * uTexel, s2 = 24. * uTexel; lim = max((dh(texture2D(uTC, uc + du * s1)) - yy) / s1, (dh(texture2D(uTC, uc + du * s2)) - yy) / s2);
#endif
ts = 1. - .92 * smoothstep(-.02, .10, lim - tn);
}
if (water < .995) {
float rk, rough = 1.; vec2 dn = (nA.rg - .5) * 1.1 + (nB.gr - .5) * .9 + (nC.rg - .5) * .8;
vec2 bq = vP.xz - uUs.xy, bl = vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x))); float flat0 = uUs.w * (1. - smoothstep(0., 60., abs(bl.x) - uUs.z - 620. + (nL.a - .5) * 700.)) * (1. - smoothstep(0., 60., abs(bl.y - 250.) - 520. + (nL.b - .5) * 420.)); float strata = 0.;
if (R.g < .98) {
vec3 g1 = mix(vec3(.088, .142, .032), vec3(.165, .195, .052), smoothstep(.34, .66, nA.a)), dry = vec3(.29, .245, .105); g1 = mix(g1, dry, (R.b * .55 + wH * .42) * smoothstep(.45, .72, nL.a * .6 + nB.a * .25 + nA.b * .2));
g1 = mix(g1, mix(vec3(.105, .150, .055), vec3(.20, .195, .10), smoothstep(700., 1700., yy + (nA.a - .5) * 700.)), R.r); g1 = mix(g1, mix(vec3(.060, .128, .026), vec3(.125, .165, .040), nA.a), R.b * .7); g1 *= .80 + .40 * nB.a + (nC.b - .5) * .45 + (nC.a - .5) * .3 + (nD.b - .5) * .7 + (nD.a - .5) * .5; g1 = mix(g1, g1 * vec3(1.25, 1.02, .8), smoothstep(.5, .75, nD.a * .5 + nC.a * .5) * .5);
vec4 f = texture2D(tFld, w / 4096.); float farm = (wH * smoothstep(.40, .56, nL.b * .5 + nL.a * .55) + R.r * .75 * smoothstep(.58, .68, nL.a)) * (1. - smoothstep(.012, .05, slope)) * (1. - wood) * (1. - smoothstep(420., 800., yy)) * smoothstep(1.5, 5., sd) * (1. - flat0) * step(3., yy);
if (farm > .01) { vec3 k = f.g < .30 ? vec3(.085, .165, .030) : f.g < .52 ? vec3(.33, .255, .085) : f.g < .70 ? vec3(.205, .135, .075) : vec3(.150, .165, .070); k *= .68 + .64 * f.r; float fr = 1. - smoothstep(.6, 3., px); if (f.g >= .70) { vec2 q = fract(w / 9.) - .5; k = mix(k, vec3(.052, .072, .028), (1. - smoothstep(.22, .34, length(q))) * fr + .32 * (1. - fr)); } else if (fr > 0.) k *= 1. + .16 * sin((w.x * (f.r - .3) + w.y * .8) * 2.1) * fr; g1 = mix(g1, k, farm * .92); g1 = mix(g1, mix(vec3(.040, .064, .020), vec3(.25, .215, .145), smoothstep(.45, .6, f.b)), max(smoothstep(.10, .24, f.b) * (1. - smoothstep(.40, .55, f.b)) * mix(.8, .28, smoothstep(2.5, 11., px)), smoothstep(.70, .95, f.b + (nC.b - .5) * .25) * mix(.85, .5, smoothstep(3., 14., px))) * farm); }
if (wood > .02) { vec4 fo = texture2D(tFo, w / 256.); float d = smoothstep(.30, .62, wood + (nB.a - .5) * .5 + (fo.r - .5) * .4 * (1. - smoothstep(4., 20., px))); vec3 k = mix(mix(vec3(.034, .070, .018), vec3(.070, .100, .026), fo.g), vec3(.017, .040, .018) * (.8 + .5 * fo.g), sat(R.r * 1.1 + smoothstep(.5, .62, nA.b) * .5)); k *= mix(1., .32 + 1.05 * fo.r, 1. - smoothstep(3., 14., px)) * (.82 + .4 * nA.a); g1 = mix(g1, k, d); dn += (fo.ba - .5) * 2.2 * d * (1. - smoothstep(3., 14., px)); rough = mix(rough, .7, d); }
rk = smoothstep(.125, .27, slope + (nA.b - .5) * .13 + (nB.b - .5) * .10) ; rk = max(rk, R.r * smoothstep(1500., 2500., yy + (nA.a - .5) * 900.) * .75);
vec3 rc = mix(vec3(.190, .178, .160), vec3(.115, .108, .102), nA.b) ; rc = mix(rc, vec3(.44, .385, .29) * (.72 + .5 * nA.b), R.b * .85); rc = mix(rc, vec3(.27, .245, .20), wH * .5); rc *= .34 + .62 * nR.b + .55 * nS.b + (nC.b - .5) * .3; strata = (texture2D(tNoi, vec2(yy / 260. + nA.a * .12, w.x / 9000.)).b - .5); rc *= 1. + strata * .6; rc = mix(rc, g1 * .9, smoothstep(.56, .72, nR.a * .6 + nS.a * .4) * .55 * (1. - smoothstep(1500., 2000., yy)));
col = mix(g1, rc, rk); rough += rk * 1.6;
float be = (1. - smoothstep(2.2, 5.2, yy + (nB.a - .5) * 3.)) * (1. - rk) * smoothstep(-.8, .2, sd) * (1. - smoothstep(5., 14., sd)); col = mix(col, mix(vec3(.56, .455, .30), vec3(.33, .31, .275), R.r * .8) * (.84 + .3 * nB.a), be * (1. - town));
}
if (R.g > .02) {
vec3 s1 = mix(vec3(.50, .325, .155), vec3(.62, .43, .225), smoothstep(.35, .65, nA.a * .6 + nL.a * .4)); s1 = mix(s1, vec3(.36, .215, .115), smoothstep(.54, .74, nL.b * .6 + nA.b * .4) * .8); s1 *= .86 + .28 * nB.a + (nC.b - .5) * .3 + (nD.b - .5) * .4; float rp = (1. - smoothstep(.1, .8, px)); if (rp > 0.) s1 *= 1. + .10 * rp * sin((w.x * .9 + w.y * .35 + nB.a * 22.) * 1.5);
s1 = mix(s1, vec3(.17, .165, .075), smoothstep(.60, .74, nB.b * .55 + nA.b * .5) * (1. - smoothstep(.02, .07, slope)) * .55);
float r2 = smoothstep(.11, .22, slope + (nA.b - .5) * .10 + wall * .16), by = yy + (nA.a - .5) * 26. + (nB.a - .5) * 7.; vec4 st = texture2D(tNoi, vec2(by / 190., .37)), s3 = texture2D(tNoi, vec2(by / 46., .71)); strata = (st.a - .5) * 1.1 + (s3.a - .5) * .8;
vec3 rc = mix(vec3(.40, .165, .075), vec3(.58, .335, .185), smoothstep(-.32, .32, strata)); rc = mix(rc, vec3(.235, .095, .055), smoothstep(.12, .42, s3.b - .5 + strata * .2) * .7); rc *= .42 + .55 * nR.b + .5 * nS.b + (nC.b - .5) * .3;
float sl = 1. - smoothstep(uTuz.z * .82, uTuz.z * 1.25, length(vP.xz - uTuz.xy) + (nA.a - .5) * 2600.); vec3 tz = vec3(.72, .665, .555) * (.86 + .22 * nA.a); if (px < 3.) tz *= 1. - .22 * smoothstep(.62, .82, texture2D(tNoi, w / 90.).b) * (1. - smoothstep(.5, 3., px)); s1 = mix(s1, tz, sl);
vec3 z = mix(s1, rc, r2); z = mix(z, vec3(.075, .125, .035), (1. - smoothstep(.2, 2.6, sd)) * .75 * (1. - r2)); col = mix(col, z, R.g); rough = mix(rough, .55 + r2 * 1.5, R.g); rk = r2; warm = R.g;
float be = (1. - smoothstep(2., 5., yy)) * (1. - r2) * R.g; col = mix(col, vec3(.62, .50, .33), be * .7);
}
col = mix(col, mix(mix(vec3(.105, .150, .045), vec3(.19, .19, .075), nB.a) * (.55 + .5 * nC.b + .4 * nD.b) * (1. + (step(.5, fract(dot(w, vec2(.0157, .0062)))) - .5) * .10), col, R.g * .9), flat0 * .8);
if (town > .02) {
vec2 q = vec2(wa.x * ${GEO.SOKAK.c.toFixed(7)} + wa.y * ${GEO.SOKAK.s.toFixed(7)}, -wa.x * ${GEO.SOKAK.s.toFixed(7)} + wa.y * ${GEO.SOKAK.c.toFixed(7)}), bz = vec2(${GEO.SOKAK.w}., ${GEO.SOKAK.d}.); q += vec2(90. * sin(q.y / 740. + 1.) + 40. * sin(q.y / 310.), 80. * sin(q.x / 690.)); vec2 id = floor(q / bz), f = q - id * bz, e2 = min(f, bz - f); float e = min(e2.x, e2.y), tk = smoothstep(.10, .16, town + (nB.a - .5) * .04), aa = max(pg, .3), av = abs(mod(q.x + 240., 480.) - 240.), st = max(1. - smoothstep(4.2 - aa, 4.2 + aa, e), 1. - smoothstep(8. - aa, 8. + aa, av)), h = hash2(id + 7.3), pk = step(mod(id.x * 7. + id.y * 13., 17.), 1.5), nr = 1. - smoothstep(6., 24., px);
vec3 yard = mix(col * .9, mix(vec3(.21, .20, .185), vec3(.30, .275, .235), h), step(.52, h) * .62 + .10), walk = vec3(.27, .26, .25); yard = mix(yard, mix(vec3(.065, .115, .028), vec3(.12, .15, .05), nB.a), pk * (1. - R.g * .4)); yard = mix(yard, walk, (1. - smoothstep(6.2, 7., e)) * nr); vec3 street = vec3(.062, .063, .067) * (.85 + .3 * nB.a); if (px < 1.2) street += .28 * (1. - smoothstep(.10, .22, min(abs(e), abs(av - 4.)))) * step(.5, fract((e2.x < e2.y ? f.y : f.x) / 9.)) * (1. - smoothstep(.4, 1.2, px));
vec3 tc = mix(yard, street, st), mean = mix(vec3(.168, .152, .108), vec3(.33, .255, .175), R.g) * (.78 + .44 * nB.a); tc = mix(mean, tc, nr); col = mix(col, tc, tk * .94); rough *= 1. - tk * .85; N = normalize(mix(N, vec3(0., 1., 0.), tk * .4));
if (uNight > .01) { float al = e2.x < e2.y ? f.y : f.x, l = (exp(-(pow(abs(fract(al / 32.) - .5) * 32., 2.) + pow(e - 4., 2.)) / 26.) + 1.3 * exp(-(pow(abs(fract(q.y / 40.) - .5) * 40., 2.) + pow(av - 7., 2.)) / 50.)) * nr; vec4 pt = texture2D(tFld, w / 2048.), p2 = texture2D(tFld, w.yx / 700. + .3); glow += uNight * tk * (vec3(1., .62, .26) * (l * .30 + .022 * nr) + vec3(1., .70, .38) * (pt.a * .75 + p2.a * .5) * (1. - nr) * (.45 + town) + vec3(1., .64, .30) * .055 * (1. - nr)); }
}
{ float d = B.g * 6. * uTexel, we = max(5.2, .75 * uTexel), a = max(pg * .7, .5) + .12 * uTexel, c1 = (1. - smoothstep(we - a, we + a, d)) * min(1., 5.2 / we) * (1. - smoothstep(9., 40., px)) * step(uTexel, 200.) * (1. - town * .9); if (B.g > .97) c1 = 0.; vec3 rc = mix(vec3(.105, .104, .102), vec3(.30, .235, .155), R.g * .25); if (px < 1.) rc += .30 * (1. - smoothstep(.10, .24, d)) * step(.45, fract(dot(w, vec2(.08, .06)))) * (1. - smoothstep(.3, 1., px)); col = mix(col, rc, c1); col = mix(col, col * .8 + vec3(.05, .042, .03), (1. - smoothstep(we + a, we + a + 5., d)) * (1. - c1) * step(px, 6.) * .5 * (1. - town)); if (c1 > .3) N = normalize(mix(N, vec3(0., 1., 0.), .5)); }
{ float sl = 1780. + (nL.b - .5) * 420. + (nA.b - .5) * 300. - uSnowK * 500., sn = R.r * smoothstep(sl - 120., sl + 190., yy) * (1. - .85 * smoothstep(.22, .42, slope - (yy - sl) * .00006 + (nB.b - .5) * .16)); sn = max(sn, uSnowK * (R.r * .9 + (1. - R.r) * .55) * smoothstep(.55, .15, slope) * smoothstep(.3, .7, nB.a * .5 + uSnowK * .6)); if (uKar3.z > 0.) sn = max(sn, (.96 - .62 * smoothstep(.50, .74, nB.a * .5 + nL.b * .3 + nA.b * .2)) * smoothstep(uKar3.z, uKar3.z * .55, length(vP.xz - uKar3.xy) + (nA.a - .5) * 9000.) * smoothstep(.75, .3, slope)); col = mix(col, vec3(.80, .84, .90) * (.93 + .12 * nB.a) * (uKar3.z > 0. && yy < 900. ? .50 + .30 * nA.b + .16 * (nB.g - .5) : 1.), sn * (1. - .45 * wood)); rough = mix(rough, .75, sn); gloss += sn * .05; }
float wet = (1. - smoothstep(.1, 1.1, sd)) * .5 + uWet * .36; col *= 1. - sat(wet) * .75; gloss += sat(wet) * .4;
vec3 dr = mix(vec3(nR.r - .5, nR.g - .5, 0.), vec3(0., nR.g - .5, nR.r - .5), step(.5, bxx)) * 1.5 + mix(vec3(nS.r - .5, nS.g - .5, 0.), vec3(0., nS.g - .5, nS.r - .5), step(.5, bxx)) * 1.3; N = normalize(N + vec3(dn.x, 0., dn.y) * rough * mix(.62, .22, steep) + dr * steep * rough * .42); vec3 c = lit(col, N, vP, yy, ts, sunV);
if (warm > 0.) c += col * vec3(.50, .27, .12) * warm * (1. - .75 * N.y) * (uSunC.r * max(uSun.y, 0.) * .55 + uAmb.g * .30) * (1. - uOvc * .8);
if (gloss > 0.) { vec3 r = reflect(V, normalize(mix(N, vec3(0., 1., 0.), .7))); r.y = abs(r.y); c += gloss * .55 * pow(1. - abs(V.y), 4.) * skyF(r); }
col = c + glow;
} else { float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)); sunV = cloudSh(vec3(vP.x, yy, vP.z)) * (1. - .97 * oc) * ts; }
if (water > .004) {
float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)); vec3 amb = mix(uAmb, uOvcC * 1.05, oc); float dep = max(-sd, 0.), sea = 1. - smoothstep(.2, 1.2, yy), sp = clamp((uWind - 2.) / 16., 0., 1.4), f0 = 1. - smoothstep(60., 700., D), f1 = 1. - smoothstep(500., 5000., D), f2 = 1. - smoothstep(4000., 30000., D);
vec2 s0 = texture2D(tWav, w / 32. + uWO[0]).rg - .5, s1 = texture2D(tWav, w.yx / 128. + uWO[1]).rg - .5, s2 = (texture2D(tWav, w / 1024. + uWO[2]).rg + texture2D(tWav, vec2(w.x * .82 + w.y * .57, w.y * .82 - w.x * .57) / 2311. - uWO[2].yx).gr) * .62 - .62;
#if QL > 0
vec2 s3 = texture2D(tWav, w.yx / 512. + uWO[3]).gr - .5;
#else
vec2 s3 = vec2(0.);
#endif
float pt = .72 + .56 * nL.a, am = (.24 + .55 * sp) * pt * mix(.55, 1., sea); vec2 sl = (s0 * f0 * .9 + s1.yx * f1 * .42 + s3 * f1 * .24 + s2 * f2 * .34) * am; float s2v = (.0030 + .0050 * sp) * (2.6 - f0 - .6 * f1) * pt;
vec3 n = normalize(vec3(-sl.x, 1., -sl.y)); float cv = max(dot(-V, n), .03); vec3 r = reflect(V, n); r.y = abs(r.y) + sqrt(s2v) * .35; r = normalize(r); float F = .02 + .98 * pow(1. - cv, 5.) / (1. + 14. * sqrt(s2v));
vec3 H = normalize(uSun - V); vec2 dq = -H.xz / max(H.y, .05) - sl; float pr = exp(-dot(dq, dq) / (2. * s2v)) / (2. * PI * s2v), Fh = .02 + .98 * pow(1. - max(dot(H, uSun), 0.), 5.); vec3 spec = uSunC * min(Fh * pr / (4. * max(-V.y, .04) * pow(H.y, 4.)) * PI * .34, 16.) * smoothstep(-.01, .05, uSun.y) * sunV;
vec3 deep = mix(vec3(.0060, .040, .072), vec3(.0045, .062, .092), R.b), turq = mix(vec3(.022, .150, .150), vec3(.022, .300, .285), R.b), bot = mix(vec3(.34, .29, .19), vec3(.54, .47, .33), R.b) * (.75 + .5 * nB.a); float k = R.b * .55 + .45;
vec3 wc = mix(bot * vec3(.62, .92, .88), turq, 1. - exp(-dep * mix(1.5, .75, R.b))); wc = mix(wc, deep, 1. - exp(-pow(dep / mix(4.2, 8.5, R.b), 1.35))); wc = mix(wc, turq * .8, .30 * smoothstep(.55, .72, nA.a) * R.b * (1. - smoothstep(9., 15.5, dep))); wc = mix(vec3(.018, .062, .058) + bot * .2 * exp(-dep * .9), wc, sea);
vec3 o = mix(wc * (uSunC * max(uSun.y, 0.) * sunV * 1.05 + amb * .85), skyF(r) * mix(1., .93, uOvc), F) + spec; o += vec3(.6, .7, .9) * uFl.w * .05 * F;
float fo = 0., wind2 = smoothstep(.40, 1.1, sp); if (px < 60.) { float ph = dep * 2.6 + uT * .55 + (nB.a - .5) * 9. + s1.x * 2.; fo = (.5 + .5 * sin(ph)) * max(0., exp(-dep / .9) - .08) * smoothstep(.25, .62, nB.b * .6 + nC.b * .35); fo += max(0., exp(-dep / .22) - .05) * .85; fo *= (.45 + .6 * smoothstep(.1, .9, sp)) * (.5 + .9 * nL.b) * (1. - smoothstep(15., 60., px)) * mix(.12, 1., sea); }
if (wind2 > .01 && D < 9000.) { float t = uT * .9 + nA.a * 60., a1 = texture2D(tFld, w / 1500. + uWO[2]).a, a2 = texture2D(tFld, w.yx / 1500. + .37 - uWO[2]).a; fo += (smoothstep(.34, .7, a1) * max(sin(t), 0.) + smoothstep(.34, .7, a2) * max(-sin(t), 0.)) * wind2 * .9 * sea * (1. - smoothstep(3000., 9000., D)); }
o = mix(o, (uSunC * max(uSun.y, 0.) * sunV + amb) * .80, sat(fo * .9 + wind2 * .012 * smoothstep(1500., 6000., D))); col = mix(col, o, water);
}
finish(aerial(col, V, D, yy), 1.);
}`;
function mkLevel(k) {
const t = T0 * Math.pow(2, k), A = new Uint8Array(262144), B = new Uint8Array(262144), L = { k, t, A, B, H: new Float32Array(65536), tA: dataTex(A, 256, 256, { nomip: 1 }), tB: dataTex(B, 256, 256, { nomip: 1 }), x0: 0, x1: 0, z0: 0, z1: 0, job: null, fade: 0, max: 0, mesh: null, geo: null, u: null };
const u = L.u = { uTA: { value: L.tA }, uTB: { value: L.tB }, uTC: { value: null }, uOff: { value: new THREE.Vector2() }, uC: { value: t }, uFade: { value: 0 }, uHalf: { value: 1 }, uTx: { value: new THREE.Vector4() }, uTy: { value: new THREE.Vector4() }, uTexel: { value: t } };
L.geo = keep(new THREE.BufferGeometry()); L.mesh = new THREE.Mesh(L.geo, mat(TVS, TFS, Object.assign({}, UT, u))); L.mesh.frustumCulled = false; L.mesh.renderOrder = 20 + k; L.mesh.visible = false; L.mesh.matrixAutoUpdate = false; V.scene.add(L.mesh); return L;
}
function grid(n) {
NM = n; WN = Math.min(248, n + 40); const m = n + 1, p = new Int16Array(m * m * 3); for (let j = 0, i = 0; j < m; j++) for (let e = 0; e < m; e++, i += 3) { p[i] = e - n / 2; p[i + 2] = j - n / 2; } if (pos) pos.dispose && pos.dispose(); pos = new THREE.BufferAttribute(p, 3); IDX = [];
const cells = Array.from({ length: S }, () => []); for (let j = 0; j < n; j++) for (let e = 0; e < n; e++) { const a = Math.atan2(j + .5 - n / 2, e + .5 - n / 2); cells[Math.min(S - 1, Math.floor((a + PI) / (2 * PI) * S))].push(j * n + e); }
for (let v = 0; v < 5; v++) { const h0 = n / 4 + (v & 1), g0 = n / 4 + (v >> 1), one = [], st = [0]; for (let s = 0; s < S; s++) { for (const c of cells[s]) { const e = c % n, j = (c / n) | 0; if (v < 4 && e >= h0 && e < h0 + n / 2 && j >= g0 && j < g0 + n / 2) continue; const a = j * m + e; one.push(a, a + m, a + m + 1, a, a + m + 1, a + 1); } st.push(one.length); } const ix = new Uint16Array(one.length * 2); ix.set(one); ix.set(one, one.length); IDX.push({ at: new THREE.BufferAttribute(ix, 1), st, n: one.length }); }
for (const L of LV) { L.geo.setAttribute('position', pos); L.geo.setIndex(IDX[4].at); }
}
const src = (w, h, data) => ({ isDataTexture: true, image: { width: w, height: h, data } }), pt = new THREE.Vector2();
function upload(L, x0, x1, z0, z1) {
if (L.fresh) return; for (let a = x0; a < x1;) { const ae = Math.min(x1, (a | 255) + 1); for (let b = z0; b < z1;) { const be = Math.min(z1, (b | 255) + 1), w = ae - a, h = be - b, n = w * h * 4; for (let q = 0; q < 2; q++) { const s = q ? L.B : L.A, d = stripC && stripC.length === n ? stripC : (stripC = new Uint8Array(n)); for (let j = 0, i = 0; j < h; j++) { const r = (((b + j) & 255) * 256 + (a & 255)) * 4; for (let e = 0; e < w * 4; e++) d[i++] = s[r + e]; } R.copyTextureToTexture(pt.set(a & 255, b & 255), src(w, h, d), q ? L.tB : L.tA); } b = be; } a = ae; }
}
function sample(L, i, j) { const t = L.t, x = i * t, z = j * t; GEO.all(x, z, t, o7); const k = (j & 255) * 256 + (i & 255), q = k * 4, h = o7[0] > o7[1] ? o7[0] : o7[1]; L.H[k] = h; if (h > L.max) L.max = h; let v = (h - H0) / HR * 65535 + .5 | 0; v = v < 0 ? 0 : v > 65535 ? 65535 : v; L.A[q] = v >> 8; L.A[q + 1] = v & 255; const s = o7[1] < -1e8 ? 15.8 : o7[0] - o7[1]; L.B[q] = s > 15.8 ? 254 : s < -16 ? 0 : 128 + s * 8 + .5 | 0; const r = t > 300 ? 9e9 : GEO.road(x, z) / (6 * t); L.B[q + 1] = r > 1 ? 255 : r * 255 | 0; L.B[q + 2] = t > 1200 ? 0 : GEO.town(x, z) * 255 | 0; L.B[q + 3] = (o7[6] > .5 ? o7[4] : o7[5]) * 255 | 0; }
function normals(L, x0, x1, z0, z1, X0, X1, Z0, Z1) { const H = L.H, A = L.A; for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) { const a = i > X0 ? i - 1 : i, b = i < X1 - 1 ? i + 1 : i, c = j > Z0 ? j - 1 : j, d = j < Z1 - 1 ? j + 1 : j, r = (j & 255) * 256, gx = (H[r + (b & 255)] - H[r + (a & 255)]) / ((b - a) * L.t), gz = (H[(d & 255) * 256 + (i & 255)] - H[(c & 255) * 256 + (i & 255)]) / ((d - c) * L.t), l = 127 / Math.sqrt(1 + gx * gx + gz * gz), q = (r + (i & 255)) * 4; A[q + 2] = 128.5 - gx * l | 0; A[q + 3] = 128.5 - gz * l | 0; } }
const LINES = 4;
function plan(L, ex, ez) {
const cx = 2 * Math.floor(ex / (2 * L.t)), cz = 2 * Math.floor(ez / (2 * L.t)), h = WN / 2, X0 = cx - h, X1 = cx + h, Z0 = cz - h, Z1 = cz + h;
if (L.x1 <= L.x0 || L.x0 >= X1 - 8 || L.x1 <= X0 + 8 || L.z0 >= Z1 - 8 || L.z1 <= Z0 + 8) { L.x0 = X0; L.x1 = X1; L.z0 = L.z1 = cz; L.max = 0; L.fade = 0; L.fresh = true; }
const pad = 10; if (L.x0 < X0 - pad) L.x0 = X0 - pad; if (L.x1 > X1 + pad) L.x1 = X1 + pad; if (L.z0 < Z0 - pad) L.z0 = Z0 - pad; if (L.z1 > Z1 + pad) L.z1 = Z1 + pad;
const n = L.fresh ? 16 : LINES, a = X1 - L.x1, b = L.x0 - X0, c = Z1 - L.z1, d = L.z0 - Z0, m = Math.max(a, b, c, d); if (m <= 0 || !L.fresh && m < 2) { if (L.fresh) { L.fresh = false; L.tA.needsUpdate = L.tB.needsUpdate = true; } return null; }
if (a === m) return { x0: L.x1, x1: L.x1 + Math.min(n, a), z0: L.z0, z1: L.z1, i: 0 }; if (b === m) return { x0: L.x0 - Math.min(n, b), x1: L.x0, z0: L.z0, z1: L.z1, i: 0 }; if (c === m) return { x0: L.x0, x1: L.x1, z0: L.z1, z1: L.z1 + Math.min(n, c), i: 0 }; return { x0: L.x0, x1: L.x1, z0: L.z0 - Math.min(n, d), z1: L.z0, i: 0 };
}
function work(L, end) {
const J = L.job, w = J.x1 - J.x0, n = w * (J.z1 - J.z0); while (J.i < n) { const e = Math.min(n, J.i + 48); for (let i = J.i; i < e; i++) sample(L, J.x0 + i % w, J.z0 + (i / w | 0)); J.i = e; if (performance.now() > end && J.i < n) return false; }
const e = L.z1 <= L.z0; L.x0 = Math.min(L.x0, J.x0); L.x1 = Math.max(L.x1, J.x1); L.z0 = e ? J.z0 : Math.min(L.z0, J.z0); L.z1 = e ? J.z1 : Math.max(L.z1, J.z1); if (L.x1 - L.x0 > 256) { if (J.x0 === L.x0) L.x1 = L.x0 + 256; else L.x0 = L.x1 - 256; } if (L.z1 - L.z0 > 256) { if (J.z0 === L.z0) L.z1 = L.z0 + 256; else L.z0 = L.z1 - 256; }
const a = Math.max(L.x0, J.x0 - 1), b = Math.min(L.x1, J.x1 + 1), c = Math.max(L.z0, J.z0 - 1), d = Math.min(L.z1, J.z1 + 1); normals(L, a, b, c, d, L.x0, L.x1, L.z0, L.z1); upload(L, a, b, c, d); L.job = null; return true;
}
const ready = (L, ex, ez) => { if (L.fresh || L.x1 <= L.x0) return false; const cx = 2 * Math.floor(ex / (2 * L.t)), cz = 2 * Math.floor(ez / (2 * L.t)), h = NM / 2 + 1; return L.x0 <= cx - h && L.x1 > cx + h && L.z0 <= cz - h && L.z1 > cz + h; };
const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), PLN = []; let kMin = 0;
return {
LV, get low() { return kLow; }, get tris() { return nT; }, get draws() { return nD; }, get pending() { return pend; }, grid,
init() {
UT.tNoi.value = T.noi; UT.tFld.value = T.fld; UT.tFo.value = T.fo; UT.tCov.value = T.cov; UT.tWav.value = T.wav;
const r = GEO.raster, n = r.N, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = r.M[i * r.CH + 2] * 255; d[i * 4 + 1] = r.M[i * r.CH + 3] * 255; d[i * 4 + 2] = r.M[i * r.CH + 1] * 255; d[i * 4 + 3] = 255; } UT.tReg.value = dataTex(d, n, n, { clamp: 1, nomip: 1 });
for (let k = 0; k < NL; k++) LV.push(mkLevel(k)); LV.forEach((L, k) => { L.u.uTC.value = (LV[k + 1] || L).tA; }); grid([112, 160, 224][qual]);
},
fill(ex, ey, ez, agl, ms) {
const end = performance.now() + ms; kMin = clamp(Math.floor(Math.log2(Math.max(agl, 1) / (NM * .55) / T0)), qual < 1 && hizli ? 1 : 0, NL - 4); pend = 0; let guard = 0;
while (guard++ < 400) {
let b = null, bv = 0; for (let k = NL - 1; k >= kMin; k--) { const L = LV[k]; if (!L.job) L.job = plan(L, ex, ez); if (!L.job) continue; const rd = ready(L, ex, ez), v = rd ? 1 + Math.max(Math.abs(ex / L.t - (L.x0 + L.x1) / 2), Math.abs(ez / L.t - (L.z0 + L.z1) / 2)) : 1000 + k; if (v > bv) { bv = v; b = L; } }
if (!b) break; if (b.job.x1 - b.job.x0 > 0 && !work(b, end)) { pend = 1; break; } if (performance.now() > end) { pend = 1; break; }
}
},
update(dt, snap) {
const cam = V.cam, ox = V.org.x + cam.position.x, oy = V.org.y + cam.position.y, oz = V.org.z + cam.position.z; let k0 = NL; for (let k = NL - 1; k >= kMin; k--) { if (!ready(LV[k], ox, oz)) break; k0 = k; }
for (let k = 0; k < NL; k++) { const L = LV[k]; if (k < k0) L.fade = 0; else L.fade = snap || k === NL - 1 ? 1 : Math.min(1, L.fade + dt * 1.6); } kLow = k0; nT = nD = 0;
pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const vis = [];
for (let k = 0; k < NL; k++) {
const L = LV[k], M = L.mesh, u = L.u; if (k < k0) { M.visible = false; continue; } const t = L.t, cx = 2 * Math.floor(ox / (2 * t)), cz = 2 * Math.floor(oz / (2 * t)), kx = 2 * Math.floor(ox / (4 * t)), kz = 2 * Math.floor(oz / (4 * t)), H = NM / 2 * t;
u.uOff.value.set(cx * t - ox, cz * t - oz); u.uHalf.value = k === NL - 1 ? 1e9 : H - 2 * t; u.uFade.value = L.fade; u.uTx.value.set(((cx & 255) + .5) / 256, ((cz & 255) + .5) / 256, 0, 0); u.uTy.value.set((((cx / 2) & 255) + (cx / 2 - Math.floor(cx / 2)) + .5) / 256, (((cz / 2) & 255) + (cz / 2 - Math.floor(cz / 2)) + .5) / 256, 0, 0);
let I = IDX[4]; if (k > k0) { const f = LV[k - 1], fx = 2 * Math.floor(ox / (2 * f.t)), fz = 2 * Math.floor(oz / (2 * f.t)); I = IDX[(fx - 2 * cx) / 2 + (fz - 2 * cz) / 2 * 2]; }
const mg = t * 1.5 + 2, r0 = k > k0 ? H * .5 * .96 : 0, r1 = H * 1.4143, X = u.uOff.value.x, Z = u.uOff.value.y, lo = -oy - (H > 30000 ? H * H * 2 / 12742000 : 0), hi = Math.max(L.max, 1) - oy; let any = 0; for (let s = 0; s < S; s++) { const a0 = s / S * 2 * PI - PI, a1 = a0 + 2 * PI / S; let v = 1; for (let q = 0; q < 6 && v; q++) { const p = fr.planes[q], n = p.normal; let o = 0; for (let e = 0; e < 5; e++) { const a = e & 1 ? a1 : e === 4 ? (a0 + a1) / 2 : a0, r = e === 4 ? r1 * 1.01 : e > 1 ? r1 : r0, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r, y = n.y > 0 ? hi : lo; if (n.x * x + n.y * y + n.z * z + p.constant > -mg) { o = 1; break; } } if (!o) v = 0; } vis[s] = v; any += v; }
if (!any) { M.visible = false; continue; } let g = 0, gs = 0; if (any < S) for (let s = 0; s < S; s++) if (!vis[s] && vis[(s + S - 1) % S]) { let q = 1; while (!vis[(s + q) % S]) q++; if (q > g) { g = q; gs = s; } }
const a = (gs + g) % S, c = S - g; let i0 = I.st[a], i1 = a + c <= S ? I.st[a + c] : I.n + I.st[a + c - S]; if (g === 0) { i0 = 0; i1 = I.n; } if (L.geo.index !== I.at) L.geo.setIndex(I.at); L.geo.setDrawRange(i0, i1 - i0); M.visible = i1 > i0; if (M.visible) { nT += (i1 - i0) / 3; nD++; }
}
}
};
})();
const SK = GEO.SOKAK, a7 = [0, 0, 0, 0, 0, 0, 0], g2 = [0, 0];
const toGrid = (x, z) => { const u = x * SK.c + z * SK.s, v = -x * SK.s + z * SK.c; g2[0] = u + 90 * Math.sin(v / 740 + 1) + 40 * Math.sin(v / 310); g2[1] = v + 80 * Math.sin(u / 690); return g2; };
const fromGrid = (a, b) => { let u = a, v = b; for (let i = 0; i < 6; i++) { const w = v; v = b - 80 * Math.sin(u / 690); u = a - 90 * Math.sin(w / 740 + 1) - 40 * Math.sin(w / 310); } g2[0] = u * SK.c - v * SK.s; g2[1] = u * SK.s + v * SK.c; return g2; };
const park = (i, j) => ((i * 7 + j * 13) % 17 + 17) % 17 < 2;
function tiles(o) {
const MAP = new Map(), F = { x: 1e9, z: 1e9, y: 0, dx: 0, dy: 0, dz: 0, dirty: true }, tmp = new Float32Array(6000 * o.st), buf = new Float32Array(o.max * o.st), ib = new THREE.InstancedInterleavedBuffer(buf, o.st, 1), sp = new THREE.Sphere(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), dir = v3(); let ring = [], ringR = 0, n = 0, n2 = 0, wait = 0, rho = 1; const JB = { k: -1, st: null }; ib.setUsage(THREE.DynamicDrawUsage); const M2 = o.two || 0, buf2 = M2 ? new Float32Array(M2 * o.st) : null, ib2 = M2 ? new THREE.InstancedInterleavedBuffer(buf2, o.st, 1) : null; if (ib2) ib2.setUsage(THREE.DynamicDrawUsage);
const S = { ib, ib2, buf, anchor: { x: 0, z: 0 }, get n() { return n; }, get wait() { return wait; }, get rho() { return rho; }, clear() { MAP.clear(); JB.k = -1; F.dirty = true; },
update(ex, ey, ez, agl, ms, snap) {
const Rr = o.R(), t = o.size; if (ringR !== Rr) { ringR = Rr; ring = []; const m = Math.ceil(Rr / t) + 1; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const d = Math.hypot(i, j) * t; if (d < Rr + t * .7) ring.push([i, j, d]); } ring.sort((a, b) => a[2] - b[2]); F.dirty = true; }
if (agl > Rr * .8) { if (n || n2) { n = n2 = 0; S.count(0, 0); } wait = 0; return; }
const ti = Math.floor(ex / t), tj = Math.floor(ez / t), end = performance.now() + ms; wait = 0; let made = 0; for (const [i, j] of ring) { const k = (ti + i + 2000) * 4096 + tj + j + 2000; let c = MAP.get(k); if (c === undefined) { if (made && performance.now() > end) { wait++; if (wait > 40) break; continue; } const cx = (ti + i) * t, cz = (tj + j) * t; if (JB.k !== k) { JB.k = k; JB.st = { q: 0, n: 0, L: null, y: 0 }; } const m = o.gen(cx, cz, tmp, JB.st, made ? end : Math.max(end, performance.now() + .5)); if (m < 0) { made = 1; wait++; continue; } JB.k = -1; c = m ? { x: cx + t / 2, z: cz + t / 2, y: a7[0], n: m, f: tmp.slice(0, m * o.st), u: frame } : null; MAP.set(k, c); if (m) { made++; F.dirty = true; } } else if (c) c.u = frame; }
if (MAP.size > ring.length * 2.4) for (const [k, c] of MAP) { const i = Math.floor(k / 4096) - 2000 - ti, j = k % 4096 - 2000 - tj; if (Math.hypot(i, j) * t > Rr * 1.5) MAP.delete(k); }
V.cam.getWorldDirection(dir); const mv = Math.hypot(ex - F.x, ez - F.z, ey - F.y); if (!snap && !(F.dirty && frame % 4 === o.ph) && mv < o.step && dir.x * F.dx + dir.y * F.dy + dir.z * F.dz > .9965) return;
F.x = ex; F.y = ey; F.z = ez; F.dx = dir.x; F.dy = dir.y; F.dz = dir.z; F.dirty = false; pm.multiplyMatrices(V.cam.projectionMatrix, V.cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const ax = S.anchor.x = Math.round(ex), az = S.anchor.z = Math.round(ez), st = o.st; let q = 0, q2 = 0, all = 0; const cap = o.cap(), near2 = Rr * .7, Rh = Rr * rho;
for (const [i, j] of ring) { const c = MAP.get((ti + i + 2000) * 4096 + tj + j + 2000); if (!c) continue; const dx = c.x - ex, dz = c.z - ez, dy = c.y - ey, d = Math.max(0, Math.sqrt(dx * dx + dz * dz + dy * dy) - t * .5), s = o.frac(d / Rh); if (s <= 0) continue; sp.center.set(dx, dy, dz); sp.radius = t * .8 + d * .13; if (!fr.intersectsSphere(sp)) continue; all += Math.ceil(c.n * s); const m = Math.min(Math.ceil(c.n * s), cap - q); if (m <= 0) continue; const f = c.f, ox = c.x - ax, oz = c.z - az; for (let e = 0, a = 0, b = q * st; e < m; e++, a += st) { if (M2 && f[a + 4] > 7.5) { if (q2 < M2 && d < near2) { const h = q2++ * st; for (let g = 0; g < st; g++) buf2[h + g] = f[a + g]; buf2[h] += ox; buf2[h + 2] += oz; } continue; } for (let g = 0; g < st; g++) buf[b + g] = f[a + g]; buf[b] += ox; buf[b + 2] += oz; b += st; q++; } }
{ const w = clamp(all > cap ? Math.sqrt(cap * .93 / all) : all < cap * .8 ? 1.06 : 1, .5, 1.06); rho = clamp(rho * (snap ? w : clamp(w, .95, 1.04)), .3, 1); } n = q; ib.updateRange.offset = 0; ib.updateRange.count = Math.max(st, q * st); ib.needsUpdate = true; if (M2) { ib2.updateRange.count = Math.max(st, q2 * st); ib2.needsUpdate = true; } n2 = q2; S.count(q, q2);
}, count() { } }; return S;
}
const OBJ = (() => {
let veg, town, mv, mr, mt; const UV = { uGR: { value: 1 }, tTree: { value: null }, uAn: { value: v3() }, uRad: { value: 1 }, uPix: UT.uPix }, UH = { uAn: { value: v3() }, uRad: { value: 1 }, uNight: UT.uNight, uPix: UT.uPix, uSnowK: UT.uSnowY };
const USL = Object.keys(YER).filter(k => YER[k].k === 'us').map(k => { const y = YER[k], a = y.hdg * D2R; return { x: y.x, z: y.z, s: Math.sin(a), c: -Math.cos(a), l: y.len / 2, r: y.r }; });
function disari(x, z) { for (const b of USL) { const qx = x - b.x, qz = z - b.z; if (qx * qx + qz * qz > 1.6e7) continue; const f = Math.abs(qx * b.s + qz * b.c), r = -qx * b.c + qz * b.s; return !(f < b.l + 700 && r > -420 && r < 940) && Math.abs(r) > 260 + Math.max(0, f - b.l) * .06; } return false; }
const GR = () => [.85, 1.05, 1.2][qual];
function growTile(x0, z0, out, J, end) {
const G = 26, c = 512 / G; let n = J.n; const ix = Math.round(x0 / 512), iz = Math.round(z0 / 512); if (!J.q) { GEO.all(x0 + 256, z0 + 256, 60, a7); if (a7[2] < -1500) return 0; J.y = a7[0]; } const y0 = J.y, land = GEO.land(x0 + 256, z0 + 256);
for (let q = J.q; q < G * G; q++) { if ((q & 31) === 31 && q > J.q && performance.now() > end) { J.q = q; J.n = n; return -1; }                    // spread order: a prefix of the list is an even sample of the tile
const m = (q * 419 + 31) % (G * G), i = m % G, j = (m / G) | 0, h1 = hash(ix * G + i, iz * G + j), h2 = hash(iz * G + j + 7000, ix * G + i), h3 = hash(ix * 31 + m, iz * 17 + 5), x = x0 + (i + h1) * c, z = z0 + (j + h2) * c; GEO.all(x, z, 9, a7); const H = a7[0], w = a7[1], L = a7[2], U = a7[3], wd = a7[5], sd = H - w; if (sd < .7 || L < 4) continue; let k = -1, s = 1; const tw = GEO.town(x, z);
if (U > .55 && tw < .02 && !disari(x, z) && !(U < .92 && h3 < .1)) continue;
if (tw > .12) { if (h3 > .75) continue; toGrid(x, z); const pu = Math.floor(g2[0] / SK.w), pv = Math.floor(g2[1] / SK.d), fu = Math.abs(g2[0] / SK.w - pu - .5) * SK.w, fv = Math.abs(g2[1] / SK.d - pv - .5) * SK.d; if (h3 > (park(pu, pv) ? .75 : .13) || fu > SK.w / 2 - 6 || fv > SK.d / 2 - 6) continue; k = land === 'zerhan' ? 5 : land === 'karanya' ? (h3 < .05 ? 0 : 2) : h3 < .05 ? 4 : 2; s = .55 + h1 * .4; }
else if (land === 'zerhan') { const rv = sd < 9 && w > 1; if (rv && h3 < .4) { k = h3 < .16 ? 5 : 7; s = .8 + h2 * .5; } else if (a7[4] > .5 ? h3 < .16 : h3 < .02) { k = 8; s = .6 + h2 * h2 * 2.4; } else if (h3 > .94) { k = 7; s = .5 + h2 * .7; } }
else if (land === 'karanya') { if (wd > .5) { k = h3 < .5 ? 0 : 1; s = .8 + h2 * .8; if (h3 > .93 && H < 700) k = 3; } else if (h3 < .035) { k = H > 1300 ? 8 : 2 + (h2 > .5 ? 1 : 0); s = .7 + h2 * .8; } else if (h3 > .95 && H < 1600) { k = 0; s = .6 + h2 * .5; } }
else if (land === 'orvan') { if (H < 9 && L < 260) { if (h3 < .12) { k = 5; s = .8 + h2 * .5; } } else if (wd > .5) { k = h3 < .55 ? 2 : h3 < .8 ? 3 : h3 < .9 ? 4 : 1; s = .55 + h2 * .5; } else if (h3 < .3) { k = 7; s = .55 + h2 * .8; } else if (h3 > .97) { k = 8; s = .6 + h2 * 1.5; } }
else { if (wd > .5) { k = h3 < .42 ? 2 : h3 < .72 ? 3 : h3 < .94 ? 1 : 4; s = .65 + h2 * .6; } else if (sd < 7 && w > 2) { if (h3 < .3) { k = 3; s = .7 + h2 * .5; } } else if (H < 420 && h3 < .16) { k = h3 < .10 ? 6 : h3 < .13 ? 2 : 4; s = .7 + h2 * .5; } else if (h3 > .985) { k = 8; s = .5 + h2; } }
if (k < 0 || GEO.road(x, z) < 11 || n > 5990 ) continue; const o = n * 6; out[o] = x - x0 - 256; out[o + 1] = H; out[o + 2] = z - z0 - 256; out[o + 3] = s * [15, 17, 11, 12, 13, 9.5, 5.6, 2.2, 2.6][k]; out[o + 4] = k; out[o + 5] = Math.floor(h1 * 63); n++;
}
for (let i = 0; i < n; i++) out[i * 6 + 5] += i / n * .98; a7[0] = y0; return n;                          // fraction = place in the row: the last ones are left out first
}
function townTile(x0, z0, out, J, end) {
const S0 = 1024; let near = null; for (const t of GEO.towns) if (Math.abs(t.x - x0 - S0 / 2) < t.r * 1.3 + S0 / 2 && Math.abs(t.z - z0 - S0 / 2) < t.r * 1.3 + S0 / 2) { near = t; break; } if (!near) return 0; const L = J.L || (J.L = []), big = near.big, u = near.u, cx = x0 + S0 / 2, cz = z0 + S0 / 2, qq = toGrid(cx, cz), qx = qq[0], qz = qq[1], i0 = Math.floor((qx - 990) / SK.w), i1 = Math.ceil((qx + 990) / SK.w), j0 = Math.floor((qz - 860) / SK.d), j1 = Math.ceil((qz + 860) / SK.d);
for (let j = j0 + J.q; j <= j1; j++) { if (j > j0 + J.q && performance.now() > end) { J.q = j - j0; return -1; } for (let i = i0; i <= i1; i++) {
const bx = (i + .5) * SK.w, bz = (j + .5) * SK.d; fromGrid(bx, bz); const wx = g2[0], wz = g2[1]; if (wx < x0 - 60 || wx > x0 + S0 + 60 || wz < z0 - 60 || wz > z0 + S0 + 60) continue; const h = hash(i, j), D = GEO.town(wx, wz), dc = Math.hypot(wx - near.x, wz - near.z) / near.r; if (D < .13) continue; if (park(i, j) && (big || h > .5)) continue;
const put = (lx, lz, w, d, H, roof, ty, sd) => { fromGrid(bx + lx, bz + lz); const px = g2[0], pz = g2[1]; if (px < x0 || px >= x0 + S0 || pz < z0 || pz >= z0 + S0) return; if (GEO.town(px, pz) < .14 || GEO.sea(px, pz)) return; if (big < 1 && GEO.road(px, pz) < 14) return; L.push([px - x0 - S0 / 2, GEO.h(px, pz), pz - z0 - S0 / 2, H, w, d, roof, ty + sd * .98]); }, tower = big >= .5 && D > .62 && dc < (big > .9 ? .42 : .24), mid = big > .2 && D > .45 && dc < .72;
if (tower) { const H = (18 + 86 * Math.pow(h, 1.7)) * (big > .9 ? 1 : .55) * (1.2 - dc); if (h > .55) { put(0, 0, 66, 50, 12, 0, 1, h); put(-6 + h * 10, 0, 30 + h * 10, 28, H, 0, 2, h); } else { put(-20, 0, 32, 46, H * .8, 0, 2, h); put(21, -8, 30, 34, H * 1.15, 0, 1, hash(j, i)); } }
else if (mid && u !== 'zerhan' || mid && h < .4) { const n = 3; for (let e = 0; e < n; e++) { const q = hash(i * 5 + e, j); put((e - 1) * 27, (h - .5) * 14 - 13, 22, 19, 9 + q * 14, q < .45 ? 3.4 : 0, 1, q); put((e - 1) * 27, (h - .5) * 8 + 19, 21, 17, 8 + hash(j, i * 3 + e) * 12, q > .5 ? 3.2 : 0, 0, hash(e, j)); } }
else for (let e = 0; e < 8; e++) { const q = hash(i * 11 + e, j * 7), p = hash(j * 13 + e, i); if (q < (big ? .07 : .34)) continue; const w = 11.5 + p * 6.5, d = 9.5 + q * 6; put(((e & 3) - 1.5) * 19.5 + (p - .5) * 3, (e < 4 ? -1 : 1) * 19 + (q - .5) * 8, p > .5 ? w : d, p > .5 ? d : w, 4 + p * p * 6.5, u === 'zerhan' ? 0 : 2.2 + q * 1.4, 0, p); }
} }
L.sort((a, b) => b[3] * b[4] - a[3] * a[4]); const n = Math.min(L.length, 5990); for (let i = 0; i < n; i++) { L[i][6] += Math.floor(i / n * 99) * 10; out.set(L[i], i * 8); } a7[0] = n ? L[0][1] : 0; return n;
}
const inst = (g, ib, names) => { let o = 0; for (const [n, c] of names) { g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, c, o)); o += c; } };
return {
get n() { return [veg ? veg.n : 0, town ? town.n : 0]; }, get wait() { return veg ? veg.wait + town.wait : 0; }, clear() { veg.clear(); town.clear(); },
init() {
UV.tTree.value = T.tree; veg = tiles({ size: 512, st: 6, two: 700, max: 17000, ph: 1, step: 60, R: () => [2300, 3600, 5200][qual], cap: () => [3400, 8200, 17000][qual], gen: growTile, frac: d => d > 1 ? 0 : Math.min(1, Math.pow(1.04 - d, 1.5) * GR()) }); town = tiles({ size: 1024, st: 8, max: 12000, ph: 3, step: 160, R: () => [5200, 9500, 15000][qual], cap: () => [2000, 5000, 12000][qual], gen: townTile, frac: d => d > 1 ? 0 : clamp(1.25 - d * 1.15, .1, 1) });
const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); inst(g, veg.ib, [['iP', 4], ['iA', 2]]);
mv = new THREE.Mesh(g, mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn; uniform float uRad, uPix, uGR; varying vec2 vU; varying vec3 vN; varying float vS, vF;
void main(){ vec3 b = iP.xyz + uAn; float D = length(b); vec3 V = b / D; float hh = floor(iA.y) / 63., s = iP.w * (1. + .5 * smoothstep(.2, 1., D / uRad)), far = smoothstep(.0, .13, min(1.13, pow(max(1.04 - D / uRad, 0.), 1.5) * uGR + .012) - fract(iA.y)) * (1. - smoothstep(uRad * .86, uRad * .99, D)); if (iA.x > 7.5 || far <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; }
vec3 r = normalize(vec3(-V.z, 0., V.x)), u = normalize(mix(vec3(0., 1., 0.), cross(r, V), .25 + .65 * V.y * V.y)); float w = iA.x > 6.5 ? .62 : iA.x > 5.5 ? .72 : .5 ; vec2 q = position.xy; vec3 p = b + (r * q.x * w + u * (q.y - .015)) * s * (iA.x > 5.5 && iA.x < 6.5 ? 1.9 : iA.x > 6.5 ? 3.4 : 1.12) * far;
vU = vec2((iA.x + .5 + q.x * .96 * (hh > .5 ? 1. : -1.)) / 8., q.y); vN = normalize(r * q.x * 1.8 + vec3(0., q.y * 1.1 + .1, 0.) - V * .55); vS = hh; vF = q.y; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree; uniform float uSnowK; varying vec2 vU; varying vec3 vN; varying float vS, vF;
${LITG}
void main(){ vec4 t = texture2D(tTree, vU); if (t.a < .38) discard; vec3 c = lin(t.rgb / t.a); c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .78) * vec3(1.32, 1.2, 1.1) * (.95 + .5 * vS) * (.62 + .5 * vF) * (vU.x > .75 ? 1.9 : 1.); c = mix(c, vec3(.8, .84, .9), uSnowK * .55 * vF * step(.5, fract(t.g * 7.))); float D = length(vP), s; vec3 a0 = c; c = lit(c, normalize(vN), vP, vP.y + uCY, .55 + .45 * vF, s) + a0 * vec3(.42, .46, .20) * uSunC * (1. - uOvc) * (.35 + .65 * max(0., dot(vP / D, uSun))) * (.4 + .6 * vF); finish(aerial(c, vP / D, D, vP.y + uCY), 1.); }`, Object.assign({ uSnowK: UT.uSnowK, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV), { side: THREE.DoubleSide })); mv.renderOrder = 8;
const rg = keep(new THREE.InstancedBufferGeometry()), ic = new THREE.IcosahedronGeometry(1, 1), rp = ic.attributes.position, f3 = v3(); for (let i = 0; i < rp.count; i++) { f3.fromBufferAttribute(rp, i); const k = .72 + .5 * hash(Math.round(f3.x * 50) + 99, Math.round(f3.y * 70 + f3.z * 900)); rp.setXYZ(i, f3.x * k * 1.25, f3.y * k * .8, f3.z * k); } ic.computeVertexNormals(); rg.setAttribute('position', rp); rg.setAttribute('normal', ic.attributes.normal); inst(rg, veg.ib2, [['iP', 4], ['iA', 2]]);
mr = new THREE.Mesh(rg, mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn; uniform float uRad; varying vec3 vN; varying float vS;
void main(){ vec3 b = iP.xyz + uAn; if (iA.x < 7.5 || length(b) > uRad * .7) { gl_Position = vec4(0., 0., -9., 1.); return; } float a = floor(iA.y) * .635, c = cos(a), s = sin(a); vec3 q = position * iP.w; q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); vN = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c); vS = floor(iA.y) / 63.; vec3 p = b + q * smoothstep(uRad * .7, uRad * .5, length(b)) + vec3(0., iP.w * .2, 0.); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform vec3 uRC; varying vec3 vN; varying float vS;
${LITG}
void main(){ float D = length(vP), s; vec3 c = lit(uRC * (.7 + .6 * vS), normalize(vN), vP, vP.y + uCY, 1., s); finish(aerial(c, vP / D, D, vP.y + uCY), 1.); }`, Object.assign({ uRC: { value: c3(.3, .27, .23) }, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV))); mr.renderOrder = 9;
const p = [], nn = [], ix = [], q4 = (a, b, c, d, n) => { const k = p.length / 3; for (const v of [a, b, c, d]) p.push(...v); for (let i = 0; i < 4; i++) nn.push(...n); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }, t3 = (a, b, c, n) => { const k = p.length / 3; for (const v of [a, b, c]) p.push(...v); for (let i = 0; i < 3; i++) nn.push(...n); ix.push(k, k + 1, k + 2); }, e = .5;
q4([-e, 0, e], [e, 0, e], [e, 1, e], [-e, 1, e], [0, 0, 1]); q4([e, 0, -e], [-e, 0, -e], [-e, 1, -e], [e, 1, -e], [0, 0, -1]); q4([e, 0, e], [e, 0, -e], [e, 1, -e], [e, 1, e], [1, 0, 0]); q4([-e, 0, -e], [-e, 0, e], [-e, 1, e], [-e, 1, -e], [-1, 0, 0]);
const o = .54; q4([-o, 1, o], [o, 1, o], [o, 2, 0], [-o, 2, 0], [0, 1, 1]); q4([o, 1, -o], [-o, 1, -o], [-o, 2, 0], [o, 2, 0], [0, 1, -1]); t3([e, 1, e], [e, 1, -e], [e, 2, 0], [1, 0, 0]); t3([-e, 1, -e], [-e, 1, e], [-e, 2, 0], [-1, 0, 0]);
const hg = keep(new THREE.InstancedBufferGeometry()); hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); hg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3)); hg.setIndex(ix); inst(hg, town.ib, [['iP', 4], ['iA', 4]]);
mt = new THREE.Mesh(hg, mat(`
attribute vec4 iP, iA; uniform vec3 uAn; uniform float uRad; uniform vec2 uOG; varying vec3 vN, vQ; varying vec4 vA; varying float vR;
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), up = position.y > 1.5 ? 1. : 0., rf = mod(iA.z, 10.), k = (1. - smoothstep(uRad * .85, uRad, D)) * smoothstep(-.03, .07, clamp(1.25 - D / uRad * 1.15, .1, 1.) - floor(iA.z * .1) / 99.); if (k <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; } vec3 q = vec3(position.x * iA.x, position.y > .5 ? iP.w + up * rf : -3., position.z * iA.y); q.y *= k; vec3 n = abs(normal.y) > .5 ? normalize(vec3(0., iA.y * .5, normal.z * max(rf, .001))) : normal;
vec2 wa = b.xz + uOG; float gv = -wa.x * ${SK.s.toFixed(7)} + wa.y * ${SK.c.toFixed(7)}, an = .311 + .7 * atan(90. / 740. * cos(gv / 740. + 1.) + 40. / 310. * cos(gv / 310.)), cs = cos(an), sn = sin(an);
vN = vec3(n.x * cs - n.z * sn, n.y, n.x * sn + n.z * cs); vec3 p = b + vec3(q.x * cs - q.z * sn, q.y, q.x * sn + q.z * cs); vR = abs(normal.y); vQ = vec3(abs(normal.x) > .5 ? q.z : q.x, q.y, abs(normal.x) > .5 ? iA.y : iA.x); vA = vec4(iP.w, floor(iA.w), fract(iA.w), rf); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform float uNight, uPix, uSnowK, uDes; varying vec3 vN, vQ; varying vec4 vA; varying float vR;
${LITG}
void main(){
float D = length(vP), px = D * uPix, s, h = vA.z, flat0 = step(vA.w, .1), ty = vA.y; vec3 V = vP / D, N = normalize(vN), c, glow = vec3(0.); vec2 id = vec2(floor(h * 971.), ty * 17.);
if (vR > .5) { c = flat0 > .5 ? mix(vec3(.20, .195, .185), vec3(.33, .30, .26), fract(h * 7.3)) : mix(vec3(.30, .105, .055), vec3(.40, .185, .11), fract(h * 5.7)); c = mix(c, vec3(.13, .125, .13), step(.8, fract(h * 11.3)) * (1. - flat0)); if (px < .5 && flat0 < .5) c *= .9 + .2 * step(.5, fract(vQ.x * 1.6)); c = mix(c, vec3(.8, .84, .9), uSnowK * .75); }
else {
vec3 w = mix(mix(vec3(.56, .50, .42), vec3(.62, .60, .56), fract(h * 3.7)), vec3(.52, .36, .24), step(.72, fract(h * 9.1)) * .7); w = mix(w, mix(vec3(.55, .42, .28), vec3(.68, .58, .44), fract(h * 3.7)), uDes); if (ty > 1.5) w = mix(vec3(.20, .25, .30), vec3(.42, .42, .41), step(.5, fract(h * 13.)));
float fl = ty > .5 ? 3.3 : 2.9, cw = ty > 1.5 ? 2.2 : 3.2; vec2 q = vec2((vQ.x + vQ.z * .5) / cw, vQ.y / fl), k = floor(q), f = fract(q); float r = hash2(k + id), nr = 1. - smoothstep(.5, 1.8, px), wn = step(.18, f.x) * step(f.x, ty > 1.5 ? .92 : .72) * step(.24, f.y) * step(f.y, .80) * step(0., q.y) * step(vQ.y, vA.x - .6), area = ty > 1.5 ? .42 : .26; wn = mix(area, wn, nr);
vec3 gl = vec3(.035, .05, .065); c = mix(w * (.9 + .1 * smoothstep(0., 3., vQ.y)), gl, wn * .9); if (ty > 1.5) { vec3 rr = reflect(V, N); rr.y = abs(rr.y); c += wn * skyF(rr) * .10; }
float sh = mix(.10, .42, fract(h * 17.)), on = step(1. - sh, fract(r * 7.7 + h)), av = mix(sh * .62, on, nr); glow = uNight * wn * av * mix(vec3(1., .66, .32), vec3(.82, .90, 1.), step(.76, fract(r * 23.))) * (.55 + .7 * fract(r * 41.)) * 1.15;
}
vec3 a0 = c; c = lit(c, N, vP, vP.y + uCY, 1., s) + a0 * mix(vec3(.20, .18, .15), vec3(.46, .32, .19), uDes) * uSunC.r * max(uSun.y, 0.) * (1. - uOvc) * .45; c = c * (.62 + .38 * smoothstep(-1., 6., vQ.y)) + glow; if (ty > 1.5 && vR < .5 && vA.x > 40. && vQ.y > vA.x - 1.3 - px && abs(vQ.x) > vQ.z * .5 - 1.3 - px) c += vec3(1., .05, .03) * uNight * step(.5, fract(uT * .5 + h)) * 1.6;
finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({ uDes: { value: 0 }, uOG: UT.uOG, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UH))); mt.renderOrder = 7;
for (const m of [mv, mr, mt]) { m.frustumCulled = false; m.visible = false; V.scene.add(m); }
veg.count = (n, m) => { g.instanceCount = n; mv.visible = n > 0; rg.instanceCount = m; mr.visible = m > 0; }; town.count = n => { hg.instanceCount = n; mt.visible = n > 0; };
},
update(ex, ey, ez, agl, ms, snap) {
veg.update(ex, ey, ez, agl, ms, snap); town.update(ex, ey, ez, agl, ms * .7, snap); UV.uRad.value = [2300, 3600, 5200][qual] * veg.rho; UV.uGR.value = GR(); UH.uRad.value = [5200, 9500, 15000][qual] * town.rho; UV.uAn.value.set(veg.anchor.x - ex, -ey, veg.anchor.z - ez); UH.uAn.value.set(town.anchor.x - ex, -ey, town.anchor.z - ez);
const l = GEO.land(ex, ez), zr = l === 'zerhan'; mr.visible = mv.visible && qual > 0 && agl < 900 && l !== 'vatan'; mr.material.uniforms.uRC.value.setRGB(zr ? .42 : l === 'orvan' ? .42 : .20, zr ? .23 : l === 'orvan' ? .37 : .19, zr ? .13 : l === 'orvan' ? .28 : .175); mt.material.uniforms.uDes.value = zr ? 1 : 0;
}
};
})();
const BASE = (() => {
let m, lamp, cur = null, lg; const ids = Object.keys(YER).filter(k => YER[k].k === 'us'), UB = { uP: { value: v3() }, uDir: { value: new THREE.Vector2() }, uRw: { value: new THREE.Vector4() }, uNo: { value: new THREE.Vector4() }, tNoi: UT.tNoi, tDig: { value: null }, uPix: UT.uPix, uWet: UT.uWet, uSnowK: UT.uSnowY, uDes: { value: 0 }, uLam: { value: 0 }, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UL = { uP: UB.uP, uDir: UB.uDir, uOn: { value: 0 }, uPx: { value: 1 }, uH: { value: 700 } };
const HX = 1150;                                 // beyond the ends of the runway / sideways extent of the sheet
function lampsOf(b) {
const p = [], c = [], L = b.len / 2, W = b.w / 2 + 1.5, add = (f, r, y, R, G, B, s, d) => { p.push(f, y, r); c.push(R, G, B, s + (d || 0) * 10); };
for (let f = -L; f <= L; f += 60) for (const s of [-1, 1]) add(f, s * W, .5, 1, f > L - 600 ? .72 : .95, f > L - 600 ? .25 : .82, 1);
for (let r = -W; r <= W; r += b.w / 12) { add(-L - 2, r, .4, .1, 1, .35, 1.2, 1); add(L + 2, r, .4, 1, .08, .05, 1.2, 1); add(L + 4, r, .4, .1, 1, .35, 1.2, 2); add(-L - 4, r, .4, 1, .08, .05, 1.2, 2); }
for (let f = -L + 30; f < L; f += 30) add(f, 0, .15, 1, 1, .95, .55); for (const s of [-1, 1]) for (let q = 1; q <= 24; q++) { const f = s * (L + 30 * q); add(f, 0, 1.5, 1, .98, .9, 1.4, s < 0 ? 1 : 2); if (q % 5 === 0) for (let r = 4; r <= 16; r += 4) { add(f, r, 1.5, 1, .98, .9, 1.1, s < 0 ? 1 : 2); add(f, -r, 1.5, 1, .98, .9, 1.1, s < 0 ? 1 : 2); } }
if (typeof US3 === 'undefined') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(s * (L - 310), -s * (W + 14 + i * 9) * 1, .8, 1, i < 2 ? .95 : .06, i < 2 ? .9 : .04, 2.2, s < 0 ? 1 : 2);                                    // glide path lights: two white, two red
for (let f = -L + 30; f <= L - 30; f += 45) for (const s of [-13, 13]) add(f, 190 + s, .4, .12, .28, 1, .6); for (let f = -620; f <= 320; f += 50) add(f, 428, .5, .12, .28, 1, .6);
for (const [f, r] of [[-600, 434], [-280, 434], [40, 434], [320, 434], [640, 440], [960, 440]]) add(f, r, 17, 1, .82, .55, 5); for (let f = -1035; f < 1290; f += 90) add(f, 536, 7, 1, .74, .42, 1.5); return [p, c];
}
return {
get cur() { return cur; },
init() {
UB.tDig.value = T.dig; const g = keep(new THREE.PlaneGeometry(1, 1, 1, 1)); g.rotateX(-PI / 2);
m = new THREE.Mesh(g, mat(`
uniform vec3 uP; uniform vec2 uDir; uniform vec4 uRw; varying vec2 vL;
void main(){ vec2 l = vec2(position.x * (uRw.x * 2. + 600.), position.z * 1100. + 230.); vL = l; vec3 p = uP + vec3(uDir.x * l.x - uDir.y * l.y, .06, uDir.y * l.x + uDir.x * l.y); vP = p; p *= .9985; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform vec4 uRw, uNo; uniform sampler2D tNoi, tDig; uniform float uPix, uWet, uSnowK, uDes, uLam; varying vec2 vL; float aa;
${LITG}
float box(vec2 p, vec2 c, vec2 h){ vec2 q = abs(p - c) - h; float d = max(q.x, q.y); return 1. - smoothstep(-aa, aa, d); }
float line(float x, float w){ return (1. - smoothstep(w - aa * .5, w + aa * .5, abs(x))) * min(1., 2. * w / aa); }
float dig(vec2 q, float n){ if (n < 0. || q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 0.; return texture2D(tDig, vec2((n + .06 + q.x * .88) / 10., q.y)).a; }
void main(){
float D = length(vP), px = D * uPix; vec3 V = vP / D; aa = max(.06, px / max(sqrt(abs(V.y)), .12) * .7); vec2 l = vL; float L = uRw.x, W = uRw.y, rw = box(l, vec2(0.), vec2(L, W + 7.)), core = box(l, vec2(0.), vec2(L, W));
float tx = box(l, vec2(0., 190.), vec2(L - 25., 11.5)); vec2 a = abs(l); tx = max(tx, box(vec2(a.x, l.y), vec2(L - 36., 95.), vec2(11.5, 97.))); tx = max(tx, box(vec2(a.x, l.y), vec2(L * .36, 95.), vec2(11.5, 97.))); tx = max(tx, box(l, vec2(-450., 240.), vec2(11.5, 52.))); tx = max(tx, box(l, vec2(150., 240.), vec2(11.5, 52.)));
float ap = box(l, vec2(-150., 355.), vec2(470., 70.)), sh = max(box(l, vec2(858., 300.), vec2(300., 9.)), box(l, vec2(600., 245.), vec2(9., 58.))); for (int i = 0; i < 6; i++) { float f = float(i); sh = max(sh, box(l, vec2(620. + f * 95., 323. + mod(f, 2.) * 35.), vec2(13., 27. + mod(f, 2.) * 35.))); }
float yd = box(l, vec2(-195., 462.), vec2(425., 40.)); yd = max(yd, box(l, vec2(-860., 520.), vec2(34., 28.))); yd = max(yd, box(l, vec2(1252., 475.), vec2(56., 66.))); yd = max(yd, box(l, vec2(-394., 590.), vec2(84., 26.))); yd = max(yd, box(l, vec2(160., 606.), vec2(46., 52.))); yd = max(yd, box(l, vec2(420., 402.), vec2(24., 24.))); yd = max(yd, box(l, vec2(-1050., 560.), vec2(24., 24.))); yd = max(yd, box(l, vec2(-660., 580.), vec2(20., 18.)));
float yr = box(l, vec2(110., 530.), vec2(1180., 4.2)); yr = max(yr, box(l, vec2(-250., 660.), vec2(4.2, 124.))); yr = max(yr, box(l, vec2(420., 480.), vec2(4.2, 50.))); yr = max(yr, box(l, vec2(-1050., 545.), vec2(4.2, 18.))); yr = max(yr, box(l, vec2(1070., 420.), vec2(4.2, 114.)));
float al = max(max(max(rw, tx), max(ap, sh)), max(yd, yr)), ku = 0.; if (al < .01) discard; { float f = clamp(floor((l.x - 572.5) / 95.), 0., 5.); ku = box(l, vec2(620. + f * 95., 331.5 + mod(f, 2.) * 70.), vec2(10.8, 15.)); } vec4 n1 = texture2D(tNoi, l / 260.), n2 = texture2D(tNoi, l.yx / 37.), n3 = px < 1. ? texture2D(tNoi, l / 5.) : vec4(.5); float cr = core * (1. - 0.);
vec3 asph = vec3(.078, .079, .083), conc = vec3(.29, .28, .26); vec3 c = mix(mix(conc, vec3(.34, .29, .21), uDes * .6), asph, max(max(rw, tx * .82), yr * .7 * (1. - yd))); c *= .78 + .30 * n1.a + .20 * n2.a + (n3.a - .5) * .4; float jt = min(abs(mod(l.x, 7.5) - 3.75), abs(mod(l.y, 7.5) - 3.75)); c *= 1. - .35 * (1. - rw) * (1. - smoothstep(.05, .05 + aa, 3.75 - max(abs(mod(l.x, 7.5) - 3.75), abs(mod(l.y, 7.5) - 3.75)))) * (1. - smoothstep(.2, 1.2, px));
float tz = L - a.x, rb = exp(-pow((tz - 420.) / 230., 2.)) * exp(-pow(a.y / 9., 2.)) * (.6 + .8 * n2.b); c *= 1. - .55 * rb * core;
float wm = 0., s = l.x < 0. ? 1. : -1.; vec2 e = vec2(tz, l.y * s);                    // e.x metres from the threshold inwards, e.y to the right of a landing pilot
wm = max(wm, line(a.y - W + .9, .45) * step(a.x, L)); if (tz > 78.) wm = max(wm, line(l.y, .45) * step(mod(tz - 78., 50.), 30.) * step(130., tz) );
{ float y = mod(a.y, W / 6.) / (W / 6.); wm = max(wm, step(6., tz) * step(tz, 36.) * step(.18, y) * step(y, .82) * step(a.y, W - 2.) * step(.12, a.y / W * 6.)); }
{ vec2 q = vec2(e.y / 9. + 1.1, (e.x - 46.) / 18.); vec4 N = l.x < 0. ? uNo.xyxy : uNo.zwzw; wm = max(wm, dig(vec2(q.x, q.y), N.x)); wm = max(wm, dig(vec2(q.x - 1.2, q.y), N.y)); }
wm = max(wm, box(vec2(tz, a.y), vec2(335., W * .42), vec2(25., W * .11)) ); for (int i = 0; i < 4; i++) { float f = float(i), x = f < .5 ? 160. : f < 1.5 ? 485. : f < 2.5 ? 635. : 785.; float nb = f < 1.5 ? 3. : f < 2.5 ? 2. : 1.; float y = (a.y - W * .30) / 3.; wm = max(wm, box(vec2(tz, 0.), vec2(x, 0.), vec2(11., 9.)) * step(0., y) * step(y, nb) * step(fract(y), .62)); }
if (uRw.z > .5) { // a piece of motorway: two times three lanes with a flush strip in the middle, painted for cars; only the numbers and the bars of the ends were added for pilots
float ed = smoothstep(150., 190., tz) , my = line(a.y - 1.9, .11), ln = (line(a.y - 5.65, .10) + line(a.y - 9.4, .10)) * step(mod(l.x, 18.), 6.), so = line(a.y - 13.15, .16); wm = mix(wm * step(tz, 70.) + step(60., e.x) * 0., 0., ed) + max(so, ln) * ed + box(vec2(tz, a.y), vec2(335., W * .42), vec2(25., W * .11)) * .8; wm = min(wm, 1.);
c = mix(c, vec3(.30, .29, .26) * (.8 + .3 * n2.a), core * ed * (1. - smoothstep(1.7, 1.7 + aa, a.y))); c = mix(c, vec3(.62, .43, .05), my * ed * core); c *= 1. + .22 * core * step(13.3, a.y); c *= 1. - .16 * core * exp(-pow((mod(a.y - 1.9, 3.75) - 1.9) / 1.1, 2.)) * step(1.9, a.y) * step(a.y, 13.); }
c = mix(c, vec3(.74) * (.72 + .4 * n2.a), wm * core * (.88 - .5 * rb));
float yl = line(l.y - 190., .22) * step(a.x, L - 36.) ; yl = max(yl, line(a.x - (L - 36.), .22) * step(W, l.y) * step(l.y, 190.)); yl = max(yl, line(a.x - L * .36, .22) * step(W, l.y) * step(l.y, 190.)); yl = max(yl, max(line(l.x + 450., .22), line(l.x - 150., .22)) * step(190., l.y) * step(l.y, 330.)); yl = max(yl, line(l.y - 322., .22) * step(-600., l.x) * step(l.x, 300.)); yl = max(yl, line(l.y - 300., .18) * step(600., l.x) * step(l.x, 1140.)); yl = max(yl, (line(l.y - 72., .2) + line(l.y - 74., .2) + (line(l.y - 76., .2) + line(l.y - 78., .2)) * step(.5, fract(l.x / 1.8))) * tx * step(l.y, 90.));
{ float q = mod(l.x + 520. + 31., 62.) - 31.; yl = max(yl, line(q, .18) * step(-551., l.x) * step(l.x, 193.) * step(322., l.y) * step(l.y, 372.)); yl = max(yl, line(l.y - 372., .3) * step(abs(q), 5.) * step(-551., l.x) * step(l.x, 193.)); }
c = mix(c, vec3(.62, .43, .05), yl * (1. - core)); c = mix(c, vec3(.8, .84, .9), uSnowK * (1. - max(rw, tx)) * (1. - ku) * .55 * smoothstep(.55, .68, n1.b * .5 + n2.g * .5)); c *= 1. - .5 * uWet * (1. - .8 * ku); float q; vec3 alb = c; c = lit(c, vec3(0., 1., 0.), vP, vP.y + uCY, 1., q);
if (uLam > .01) { // light of the masts on the apron and of the lamps along the service road
float g = 0.; for (int i = 0; i < 6; i++) { float f = float(i); vec2 d = l - vec2(f < 4.5 ? -600. + f * 320. - step(2.5, f) * 40. + step(3.5, f) * 40. : 960., f < 3.5 ? 404. : 380.); d.y *= d.y > 0. ? 1.6 : .8; float s = dot(d, d); g += .8 * exp(-s / 9800.) + .7 * exp(-s / 1100.); }
vec2 r = vec2(mod(l.x, 90.) - 45., l.y - 530.); g += .8 * exp(-dot(r, r) / 420.) * step(-1070., l.x) * step(l.x, 1290.); c += alb * vec3(1., .74, .42) * g * uLam * (1. - .8 * rw) * .85; }
if (uWet > .02) { vec3 r = vec3(V.x, abs(V.y) + .02, V.z); c += uWet * (1. - .8 * ku) * .5 * pow(1. - abs(V.y), 4.) * skyF(normalize(r + vec3(n2.r - .5, 0., n2.g - .5) * .05)); }
finish(aerial(c, V, D, vP.y + uCY), al); }`, UB, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); m.frustumCulled = false; m.renderOrder = 40; m.visible = false; V.scene.add(m);
lg = keep(new THREE.BufferGeometry()); lamp = new THREE.Points(lg, mat(`
uniform vec3 uP; uniform vec2 uDir; uniform float uOn, uPx, uH; attribute vec4 aC; varying vec3 vC;
void main(){ vec3 l = position, p = uP + vec3(uDir.x * l.x - uDir.y * l.z, l.y, uDir.y * l.x + uDir.x * l.z); float D = length(p), k = floor(aC.w / 10.), s = mod(aC.w, 10.), f = -(p.x * uDir.x + p.z * uDir.y) / D, d = k < .5 ? 1. : k < 1.5 ? smoothstep(-.05, .25, -f) : smoothstep(-.05, .25, f); vC = aC.rgb * d * uOn; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); gl_Position.z -= .0006 * gl_Position.w * step(300., D); gl_PointSize = d < .02 ? 0. : clamp(s * uH * .9 / D, 1.6 * uPx + s * .35, 26. * uPx); vC *= clamp(5200. / D, .25, 1.); }`, `varying vec3 vC; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float D = length(vP), a = exp(-r * 5.) * 1.4 + exp(-r * 40.) * 2.; vec3 c = aerial(vec3(0.), vP / D, D, vP.y + uCY); gl_FragColor = vec4(vC * a * exp(-D * uHz.x - D * uHz.z * .35), 1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`, UL, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); lamp.frustumCulled = false; lamp.renderOrder = 44; lamp.visible = false; V.scene.add(lamp);
},
update(ex, ey, ez) {
let b = null, bd = 42000; for (const k of ids) { const d = Math.hypot(YER[k].x - ex, YER[k].z - ez); if (d < bd) { bd = d; b = k; } } if (b !== (cur && cur.id)) { cur = b ? GEO.us(b) : null; if (cur) { const [p, c] = lampsOf(cur); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); lg.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(c), 4)); const n1 = Math.round(cur.hdg / 10) || 36, n2 = (n1 + 17) % 36 + 1; UB.uNo.value.set(n1 / 10 | 0, n1 % 10, n2 / 10 | 0, n2 % 10); UB.uRw.value.set(cur.len / 2, cur.w / 2, 0, 0); UB.uDir.value.set(Math.sin(cur.hdg * D2R), -Math.cos(cur.hdg * D2R)); UB.uRw.value.z = YER[b].yolu || b === 'kumyol' ? 1 : 0; UB.uDes.value = YER[b].u === 'zerhan' || b === 'kumyol' ? 1 : 0; } }
m.visible = !!cur; const on = UL.uOn.value = Math.max(WX.night, sstep(9, -1, WX.el), sstep(9000, 3000, WX.vis) * .8, U.uOvc.value * .4); UB.uLam.value = on; lamp.visible = !!cur && on > .03; if (cur) { UB.uP.value.set(cur.x - ex, cur.y - ey, cur.z - ez); UL.uPx.value = V.px || 1; UL.uH.value = R.domElement.height || 700; UT.uUs.value.set(cur.x - ex, cur.z - ez, cur.len / 2, 1); UT.uUd.value.copy(UB.uDir.value); } else UT.uUs.value.w = 0; const s = YER.serap; UT.uTuz.value.set(s.x - ex, s.z - ez, 7600); { const k = YER.kardelen, d = k ? Math.hypot(k.x - ex, k.z - ez) : 1e9; if (k) UT.uKar3.value.set(k.x - ex, k.z - ez, 30000); UT.uSnowY.value = env.karY = Math.max(UT.uSnowK.value, .85 * sstep(24000, 12000, d)); }
}
};
})();
const IZ = (() => {
const NC = 96, ND = 40, N = NC + ND, a = new Float32Array(N * 12), ib = new THREE.InstancedInterleavedBuffer(a, 12, 1), src = []; let m, g, at = 0, used = 0, f = [0, 0, 0], r = [0, 0, 0]; const UI = { uO: { value: v3() }, tNoi: UT.tNoi, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, axo = { x: 0, y: 0, z: 0 };
const put = (i, x, y, z, k, ux, uy, uz, al, vx, vy, vz, s) => { const o = i * 12; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = k; a[o + 4] = ux; a[o + 5] = uy; a[o + 6] = uz; a[o + 7] = al; a[o + 8] = vx; a[o + 9] = vy; a[o + 10] = vz; a[o + 11] = s; };
return {
init() {
g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iU', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.setAttribute('iV', new THREE.InterleavedBufferAttribute(ib, 4, 8));
m = new THREE.Mesh(g, mat(`
attribute vec4 iP, iU, iV; varying vec2 vU; varying vec3 vA;
void main(){ vec3 p = iP.xyz + iU.xyz * position.x + iV.xyz * position.z; vU = position.xz; vA = vec3(iP.w, iU.w, iV.w); vP = p; p *= .9975; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tNoi; varying vec2 vU; varying vec3 vA;
${LITG}
float tri(vec2 p, vec2 a, vec2 b, vec2 c){ vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c; float s = sign(e0.x * e2.y - e0.y * e2.x); return min(min(s * (v0.x * e0.y - v0.y * e0.x) / length(e0), s * (v1.x * e1.y - v1.y * e1.x) / length(e1)), s * (v2.x * e2.y - v2.y * e2.x) / length(e2)); }
void main(){ float D = length(vP), r = length(vU), al, s; vec3 V = vP / D, c;
if (vA.x < .5) { vec4 n = texture2D(tNoi, vU * .23 + vA.z), n2 = texture2D(tNoi, vU * .06 + vA.z * 3.); float an = atan(vU.y, vU.x), ray = texture2D(tNoi, vec2(an * .5, vA.z)).a; al = (1. - smoothstep(.22 + .5 * ray, .60 + .42 * ray, r + (n.a - .5) * .35)) * vA.y; c = mix(vec3(.018, .016, .014), vec3(.10, .078, .055), smoothstep(.10, .42, r + (n.b - .5) * .3)); c = mix(c, vec3(.22, .17, .12), smoothstep(.12, .17, r) * (1. - smoothstep(.17, .27, r)) * .6); c = lit(c, normalize(vec3(-vU.x * smoothstep(.2, .1, r) * 5., 1., -vU.y * smoothstep(.2, .1, r) * 5.)), vP, vP.y + uCY, 1., s); }
else if (vA.x < 1.5) { vec2 p = vec2(abs(vU.x), vU.y); float b = vA.z, d = max(max(tri(p, vec2(0., -.34), vec2(.98, .40), vec2(0., .52)), tri(p, vec2(0., .5), vec2(.42, .92), vec2(0., .9))), .075 - max(p.x - .05, 0.) - max(abs(p.y + .02) - .84, 0.) * .6 - p.x * .5); al = smoothstep(-b, b * .6 + .03, d) * vA.y; c = lit(vec3(.05), vec3(0., 1., 0.), vP, vP.y + uCY, 0., s) * .2; al *= .62; }
else { float t = vU.y * .5 + .5, x = abs(vU.x), w = mix(.05, .9, t); vec4 n = texture2D(tNoi, vec2(vU.x * .5, vU.y * 1.4 - uT * .05 + vA.z)), n2 = texture2D(tNoi, vec2(vU.x * 1.7, vU.y * 3. + vA.z)); al = (smoothstep(.14, .0, abs(x - w)) * .75 * (1. - t * .6) + (1. - smoothstep(.04, .16 + t * .10, x)) * .95 * (1. - t * .75)) * smoothstep(.25, .75, n.a * .6 + n2.b * .55) * smoothstep(0., .03, t) * (1. - smoothstep(.55, 1., t)) * vA.y; c = lit(vec3(.80), vec3(0., 1., 0.), vP, vP.y + uCY, 1., s); }
if (al < .01) discard; finish(aerial(c, V, D, vP.y + uCY), al); }`, UI, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 42; m.visible = false; V.scene.add(m);
},
crater(x, z, rad) {
if (GEO.sea(x, z)) return; rad = clamp(rad || 8, 2, 90) * 2.1; const e = Math.max(2, rad * .5), y = GEO.h(x, z), gx = (GEO.h(x + e, z) - GEO.h(x - e, z)) / (2 * e), gz = (GEO.h(x, z + e) - GEO.h(x, z - e)) / (2 * e), l = hash(at, Math.round(x)) * 6.283, c = Math.cos(l), s = Math.sin(l); src[at] = { x, y: y + .12 + rad * .004, z, u: [c * rad, (gx * c + gz * s) * rad, s * rad], v: [-s * rad, (-gx * s + gz * c) * rad, c * rad], s: hash(at, 77), t: 0 }; at = (at + 1) % NC;
}, clear() { src.length = 0; at = 0; },
update(dt, ex, ey, ez) {
let n = 0; for (const q of src) { if (!q) continue; q.t += dt; const dx = q.x - ex, dz = q.z - ez; if (dx * dx + dz * dz > 6.4e8) continue; put(n++, dx, q.y - ey, dz, 0, q.u[0], q.u[1], q.u[2], .9 * Math.min(1, q.t * 5 + .2), q.v[0], q.v[1], q.v[2], q.s); }
const L = U.uSun.value, sunny = L.y > .06 && st.sv > .1, end = Math.min(N, n + ND); if (W.list) for (const e of W.list) {
if (n >= end) break; if (!e.alive) continue;
if (e.k === 'gemi') { const v = Math.hypot(e.vx, e.vz), d2 = (e.x - ex) * (e.x - ex) + (e.z - ez) * (e.z - ez); if (v < 1 || d2 > 9e8 || e.kendiIz) continue; const l = (e.r || 40) * (1.4 + v * .28), w = (e.r || 40) * (.22 + v * .035), ux = -e.vz / v, uz = e.vx / v, bx = -e.vx / v, bz = -e.vz / v, off = l * .82 - (e.r || 40) * .4; put(n++, e.x + bx * off - ex, .25 - ey, e.z + bz * off - ez, 2, ux * w, 0, uz * w, sstep(1, 7, v), bx * l, 0, bz * l, (e.id * .37) % 1); continue; }
const J = e.J; if (!J || !sunny) continue; const al = e.y - GEO.h(e.x, e.z); if (al > 1500) continue; const k = al / L.y, x = e.x - L.x * k, z = e.z - L.z * k, dx = x - ex, dz = z - ez; if (dx * dx + dz * dz > 1.6e7) continue; const h = GEO.h(x, z), en = 6, gx = (GEO.h(x + en, z) - GEO.h(x - en, z)) / 12, gz = (GEO.h(x, z + en) - GEO.h(x, z - en)) / 12; Q.rot(e.q, 1, 0, 0, r); Q.rot(e.q, 0, 0, 1, f); const S2 = J.span / 2, l2 = J.len / 2, pr = (v, s, o) => { const q = v[1] / L.y, x = (v[0] - L.x * q) * s, z = (v[2] - L.z * q) * s; o[0] = x; o[2] = z; o[1] = x * gx + z * gz; }; pr(r, S2, r); pr(f, l2, f); const blur = clamp(al / 420 + .015, .02, .7); put(n++, dx, h + .1 - ey, dz, 1, r[0] * (1 + blur * .5), r[1], r[2] * (1 + blur * .5), 1 - sstep(300, 1500, al) * .85, f[0] * (1 + blur * .4), f[1], f[2] * (1 + blur * .4), blur);
}
m.visible = n > 0; if (n || used) { g.instanceCount = n; ib.updateRange.count = Math.max(12, n * 12); ib.needsUpdate = true; } used = n;
}
};
})();
const DOME = (() => {
let m = null, st = null; const UD = { uIP: { value: new THREE.Matrix4() }, uStar: { value: 0 }, uMW: { value: new THREE.Matrix3() }, uMph: { value: 1 }, uRb: { value: 0 }, tNoi: { value: null } };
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
float mo = dot(d, uMoon); if (mo > .9996) { vec3 r = normalize(cross(uMoon, vec3(0., 1., .001))), u = cross(r, uMoon); vec2 q = vec2(dot(d, r), dot(d, u)) / .0082; float l = dot(q, q); if (l < 1.) { vec3 n = -uMoon * sqrt(1. - l) + r * q.x + u * q.y; float lit = smoothstep(-.03, .22, dot(n, uSunT)); float mar = texture2D(tNoi, q * .16 + .2).a; c = mix(c, vec3(1., .97, .9) * (.02 + lit * (.55 + .75 * smoothstep(.3, .62, mar))) + c * .5, up * (1. - smoothstep(.9, 1., l)) * sat(uMoonC.r * 60.)); } }
c += uMoonC * exp(-acos(clamp(mo, -1., 1.)) * 14.) * .55 * up;
c += vec3(.5, .6, .9) * uFl.w * .10 * exp(-length(uFl.xyz) / 14000.) * (1. + 2. * max(dot(d, normalize(uFl.xyz + vec3(0., 1., 0.))), 0.));
c = mix(c, ovcL(d), uOvc * .92);
if (uRb > .004 && s < -.55) { float ra = (acos(clamp(-s, -1., 1.)) - .7156) * 57.3, rb = ra - 9.6; vec3 q = exp(-pow((vec3(ra) - vec3(.55, -.25, -1.0)) / .62, vec3(2.))) + .30 * exp(-pow((vec3(rb) + vec3(.9, -.3, -1.4)) / 1.0, vec3(2.))); c += uSunR * uRb * (q * .075 + .012 * smoothstep(0., -3., ra)) * smoothstep(uElH - .01, uElH + .03, asin(clamp(d.y, -1., 1.))); }
float y1 = uHz.w + uHz.y; if (uCY < y1) { float T = exp(-uHz.z * (lowF(y1) - lowF(uCY)) / max(d.y, .004)); T *= smoothstep(-.02, .004, d.y); c = c * T + lowC(d) * (1. - T); }
c = mix(c, uInC, sat(uIn * 400.) * (1. - exp(-uIn * 6000.)));
finish(c, 1.);
}`, UD, { depthWrite: false })); m.frustumCulled = false; m.renderOrder = 1000; V.scene.add(m);
const n = 2400, r = rng(77), p = [], s = []; for (let i = 0; i < CAT.length; i += 3) { const e = eq(CAT[i], CAT[i + 1]); p.push(...e); s.push(CAT[i + 2], .5 + .5 * Math.sin(i)); } for (let i = 0; i < n; i++) { const z = r() * 2 - 1, a = r() * 2 * PI, q = Math.sqrt(1 - z * z); p.push(q * Math.cos(a), q * Math.sin(a), z); s.push(2.6 + 3.2 * Math.pow(r(), .45), r()); }
const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); sg.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 2));
st = new THREE.Points(sg, mat(`uniform mat3 uMW; uniform float uStar, uPx, uT; attribute vec2 aS; varying vec3 vC;
void main(){ vec3 d = uMW * position; vP = d; float f = pow(2.512, 2. - aS.x), h = clamp(d.y, 0., 1.), ext = exp(-.22 / max(h, .03)); float tw = 1. + .35 * sin(uT * (6. + aS.y * 7.) + aS.y * 90.) * (1. - h);
float b = f * ext * tw * uStar; gl_PointSize = d.y < 0. ? 0. : uPx * clamp(1.7 + 1.3 * sqrt(b), 1.7, 6.); vC = mix(vec3(1., .82, .62), vec3(.72, .84, 1.), aS.y) * min(b * 6., 4.); gl_Position = projectionMatrix * vec4((viewMatrix * vec4(d, 0.)).xyz * 1000., 1.); gl_Position.z = gl_Position.w * .99999; }`,
'varying vec3 vC; uniform float uSee;\nvoid main(){ vec2 q = gl_PointCoord * 2. - 1.; float a = exp(-dot(q, q) * 3.2) * uSee; if (a < .02 || vP.y < 0.) discard; gl_FragColor = vec4(vC * a, 1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}', Object.assign({ uPx: { value: 1 }, uSee: { value: 1 } }, UD), { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); st.frustumCulled = false; st.renderOrder = -40; V.scene.add(st); UD.stars = st;
},
update() { const c = V.cam; UD.uIP.value.copy(c.projectionMatrix).invert(); const e = UD.uIP.value, r = tmpM.extractRotation(c.matrixWorld); e.premultiply(r); st.visible = UD.uStar.value > .01 && U.uOvc.value < .97 && U.uIn.value < .003; if (st.visible) { st.material.uniforms.uPx.value = V.px || 1; st.material.uniforms.uSee.value = (1 - U.uOvc.value) * Math.exp(-U.uIn.value * 2000 - lowOD); } },
dispose() { V.scene.remove(m); V.scene.remove(st); }
};
})();
const tmpM = new THREE.Matrix4(); let lowOD = 0;
const CL = (() => {
const LY = {}; for (const k of ['cu', 'st', 'cb', 'ci']) LY[k] = { k, a: 0, base: 1500, top: 2500, cov: 0 };
const off = { x: 0, z: 0 }; let puffs = null, geo = null, sheet = null, cirrus = null, pt = 9; const ax = { x: 0, y: 0, z: 0 }, last = { x: 1e9, y: 0, z: 0 }, g7 = [0, 0, 0, 0, 0, 0, 0], gy = (x, z) => { GEO.all(x, z, 400, g7); return Math.max(0, g7[0], g7[1]); };
const MAXP = 4200, iP = new Float32Array(MAXP * 4), iA = new Float32Array(MAXP * 4), iN = new Float32Array(MAXP * 4), raw = new Float32Array(MAXP * 13), ord = new Uint16Array(MAXP), key = new Float32Array(MAXP); let nP = 0; const nearP = []; let bufs = [];
const UP = { tPuff: { value: null }, tNoi: { value: null }, uPO: { value: v3() }, uDark: { value: 0 }, uFar: { value: 40000 } };
const US = () => ({ tCov: { value: T.cov }, tNoi: { value: T.noi }, tTop: { value: T.top }, uL: { value: new THREE.Vector4() }, uM: { value: new THREE.Vector4() }, uCO: { value: new THREE.Vector2() } });
const SVS = `
uniform sampler2D tCov, tTop; uniform vec4 uL, uM; uniform vec2 uCO, uOW; varying float vH;
void main(){ vec3 p = position; vec2 q = p.xz + uCO; float D = length(p.xz), h = 0.;
if (uM.y > .5) { float c = .62 * texture2D(tCov, q / 65536.).r + .38 * texture2D(tCov, q / 16384. + vec2(.31, .17)).r, b = texture2D(tTop, q / 32768.).r; h = ((c - .5) * 1.5 + (b - .5) * 1.5 * exp(-D / 60000.)) * uL.w; }
vH = h; p.y = uL.x + h; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const SFS = `
uniform sampler2D tCov, tNoi, tTop; uniform vec4 uL, uM; uniform vec2 uCO; varying float vH;
void main(){
float D = length(vP); vec3 V = vP / D; vec2 q = vP.xz + uCO; float yy = vP.y + uCY; vec4 a = texture2D(tCov, q / 65536.), b = texture2D(tCov, q / 16384. + vec2(.31, .17)); float c = .62 * a.r + .38 * b.r, al; vec3 col;
if (uM.y < -.5) {                                    // cirrus
vec2 r = q / 65536.; float s = texture2D(tCov, vec2(r.x + r.y, (r.y - r.x) * 2.2) * .5).r, t = texture2D(tCov, vec2((r.x + r.y) * .9, (r.y - r.x) * 4.6) + (s - .5) * .35).r * .62 + texture2D(tCov, vec2((r.x + r.y) * 2.6, (r.y - r.x) * 11.) + (s - .5) * .7).r * .38, m = smoothstep(uL.z - .12, uL.z + .22, c);
al = m * smoothstep(.30, .80, s * .40 + t * .62) * uL.y * .75; float f = max(dot(V, uSun), 0.); col = uSunC * (.34 + .5 * f * f * f * f) + uAmb * .75; al *= smoothstep(.0, .06, abs(V.y)); float ha = acos(clamp(dot(V, uSun), -1., 1.)) - .384; col += uSunC * vec3(1.05, .98, .90) * (exp(-ha * ha * (ha < 0. ? 9000. : 900.)) * .55 + .06 * smoothstep(-.02, .01, ha) * exp(-max(ha, 0.) * 9.)) * step(.1, uSun.y);        // 22° halo
} else {
vec4 n1 = texture2D(tNoi, q / 8192.), n2 = texture2D(tNoi, q / 2048. + .2), t1 = texture2D(tTop, q / 32768.), t2 = texture2D(tTop, q.yx / 8192. + .3); float f2 = exp(-D / 38000.), cv = smoothstep(uL.z - .02, uL.z + .05, c + (uM.y > .5 ? (t1.r - .5) * .05 + (t2.r - .5) * .05 * f2 : 0.)); al = uL.y * cv;
if (uM.y > .5) {                                   // seen from above: a white sea of billows
vec4 t3 = texture2D(tTop, q / 2048. + .6); float f1 = exp(-D / 110000.), f3 = exp(-D / 5000.); vec2 g = ((a.gb - .5) * .62 * .05 + (b.gb - .5) * .38 * .2) * uL.w * .05 - (t1.gb - .5) * 3.0 * f1 - (t2.bg - .5) * 1.7 * f2 - (t3.gb - .5) * .5 * f3;
vec3 n = normalize(vec3(-g.x, 1., -g.y)); float l = dot(n, uSun), w = sat(l * .60 + .40), hg = t1.r * .55 + mix(.22, t2.r * .32, f2) + mix(.06, t3.r * .13, f3), crev = mix(.52, 1.06, smoothstep(.28, .72, hg));
float hv = .62 * texture2D(tCov, (q + uSunH * 2600.) / 65536.).r + .38 * texture2D(tCov, (q + uSunH * 2600.) / 16384. + vec2(.31, .17)).r + (texture2D(tTop, (q + uSunH * 1500.) / 32768.).r - t1.r) * .30, sd = sat(1. - max(0., (hv - c) * uL.w * 2.2 / 2600. - uSun.y * .35) * 3.2);
col = uSunC * (w * w * .56 + .05) * mix(.42, 1., sd) * smoothstep(-.06, .10, uSun.y) * mix(crev, 1., .12) + uAmb * (.86 * crev); float f = max(dot(V, uSun), 0.); col += uSunC * .20 * f * f * f * sd * crev;
float ga = acos(clamp(-dot(V, uSun), -1., 1.)); if (ga < .16) { vec3 q3 = cos((ga * 76. - vec3(0., .55, 1.25))) * .5 + .5; col += uSunC * (q3 - .35) * .13 * exp(-ga * 17.) * smoothstep(.010, .022, ga) * f2; }        // glory around our own shadow
} else {                                           // from below
float t = c - uL.z, lum = .80 + .55 * (n1.a - .5) + .32 * (n2.a - .5) * exp(-D / 9000.) - smoothstep(.0, .35, t) * .24; col = uOvcC * lum * uM.z; col *= 1. + (n1.a + a.a - 1.) * (1. - uM.z) * 3. * (1. - uM.y); float thin = (1. - cv) ; col += (uSunC * .5 + uAmb * .4) * thin * .7;
float f = max(dot(V, uSun), 0.); col += uSunC * .10 * f * f * f * f * f * f * (1. - uM.w);
}
al *= smoothstep(40., 700., D);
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
vec3 V = normalize(vP), w = vL * vL; float h = vA.y, fr = min(1., .24 + .66 * max(a.b, .5 * (a.r + a.g)) + .16 * b.r), li = w.x * (vL.x > 0. ? a.r : a.g) + w.y * (vL.y > 0. ? a.b : b.r) + w.z * (vL.z > 0. ? fr : b.g * .34 + .17);
float oc = vK.y, up = mix(b.r, a.b, .5 + .5 * vY.y), am = .42 * up + .22 * (a.r + a.g) + .20 * fr, f = max(dot(V, uSun), 0.);
float bs = vK.z > .2 && vK.z < .5 ? 1. : smoothstep(-.1, 1., vB / max(850., vA.z * 1.3)); vec3 c = uSunC * vK.x * mix(.42, 1., bs) * (li * 1.10 + f * f * f * f * b.g * (1. - al) * al * .5) + mix(uAmb, uOvcC, oc) * mix(.60, 1.05, h) * mix(.68, 1., bs) * (.14 + am * .92) + uSunC * (1. - oc) * max(uSun.y, 0.) * .07 * (1. - h);
if (vK.z > .5) c = c * vec3(.40, .33, .28) * (.55 + .5 * h) + vec3(1., .34, .07) * uGl * .5 * exp(-h * 14.) * (1. - al * .5);          // smoke of a wildfire
c *= 1. - uDark * (1. - h * .8) * .55 * smoothstep(-.4, .5, -vL.z + .4); float fl = length(vP - uFl.xyz); c += vec3(.72, .78, 1.) * uFl.w * (exp(-fl / 1500.) * 6. + exp(-fl / 4500.) * 1.4) * (.35 + am);
c = aerial(c, V, vA.w, vP.y + uCY); finish(c, al);
}`;
function radial(ns, nr, r1) { const p = [0, 0, 0], ix = []; for (let i = 1; i <= nr; i++) { const r = 150 * (Math.pow(r1 / 150 + 1, i / nr) - 1) + 60 * i; for (let k = 0; k < ns; k++) { const a = (k + (i & 1) * .5) / ns * 2 * PI; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let k = 0; k < ns; k++) ix.push(0, 1 + (k + 1) % ns, 1 + k); for (let i = 0; i < nr - 1; i++) for (let k = 0; k < ns; k++) { const a = 1 + i * ns + k, b = 1 + i * ns + (k + 1) % ns, c = a + ns, d = b + ns; ix.push(a, b, c, b, d, c); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }
const fcu = () => [24000, 40000, 52000][qual] * (V.org.y > 6000 ? 1.25 : 1), fcb = () => [60000, 100000, 130000][qual];
function add(x, y, z, r, a, nx, ny, nz, hf, far, base, t, rot, o, abs, soft, sq) {
if (nP >= MAXP) return; if (!abs) { x -= off.x; z -= off.z; } const d = Math.hypot(x - o.x, y - o.y, z - o.z); if (d > far) return; if (soft) { a *= sstep(-.35 * r, .45 * r, y - gy(x, z)); if (a < .02) return; }
const k = nP * 13; raw[k] = x - ax.x; raw[k + 1] = y; raw[k + 2] = z - ax.z; raw[k + 3] = rot < 0 ? -r : r; raw[k + 4] = Math.min(a, .99); raw[k + 5] = rot; raw[k + 6] = t + clamp(hf, 0, .98); raw[k + 7] = far + (sq || 0) * 1e6; raw[k + 8] = nx; raw[k + 9] = ny; raw[k + 10] = nz; raw[k + 11] = base; key[nP] = d; ord[nP] = nP; nP++; if (d < r * 2.5) nearP.push([x, y, z, r * .8, a]);
}
const lumpT = v => (v * 5.99) | 0;                // one of the six cauliflower sprites; 6 and 7 are torn wisps
function storm(c, o, far) {
const dd = Math.hypot(c.x - o.x, c.z - o.z); if (dd > far + c.r * 2 || c.k < .03) return; const h = (a, b) => hash((c.s * 1e4 | 0) + a * 7, b), gr = gy(c.x, c.z), b = Math.max(c.base, gr + 350), H = c.top - b, vis = sstep(.02, .2, c.k), R = Math.max(c.r * .62, (c.top - c.base) * .30) * (.55 + .45 * sstep(0, .6, c.k)), q = qual ? 1 : .6, near = dd < 45000, nT = Math.round((near ? 66 : 34) * q), nA = Math.round((near ? 26 : 15) * q), nB = Math.round((near ? 14 : 7) * q);
const wl = Math.hypot(WX.wx, WX.wz) || 1, dx = WX.wx / wl, dz = WX.wz / wl, an = sstep(.45, .85, c.k), F = far + 0;
for (let i = 0; i < nT; i++) {
const l = i % 5 < 2 ? 0 : 1 + i % 3, la = l * 2.1 + c.s, u = h(i, 1), v = h(i, 2), v2 = h(i, 3), Hl = l ? .30 + .42 * h(l, 77) : 1, ld = l ? R * (.62 + .3 * h(l, 78)) : 0, t = Math.pow((i + u) / nT * 1.02 % 1, .85), lr = R * (l ? .52 : .70) * (1.12 - .42 * t + .10 * Math.sin(t * 9 + l + c.s)), a = v * 6.283, rr = lr * (.56 + .24 * v2), px = Math.cos(la) * ld * (1 - t * .3) + Math.cos(a) * lr * .55 + dx * H * .10 * t * t, pz = Math.sin(la) * ld * (1 - t * .3) + Math.sin(a) * lr * .55 + dz * H * .10 * t * t;
add(c.x + px, b + rr * .5 + (H - rr * 1.3) * Hl * t, c.z + pz, rr, vis * .97, Math.cos(a) * .7 + Math.cos(la) * (l ? .4 : 0), (t - .25) * .8, Math.sin(a) * .7 + Math.sin(la) * (l ? .4 : 0), clamp(t * Hl * 1.05 + .06, 0, .98), F, b, lumpT(h(i, 5)), (u - .5) * 1.1, o, 1, 1);
}
for (let i = 0; i < nB; i++) { const u = h(i, 21), v = h(i, 22), a = u * 6.283, d = c.r * (.35 + .5 * v); add(c.x + Math.cos(a) * d, b + c.r * .10, c.z + Math.sin(a) * d, c.r * (.34 + .16 * v), vis * .9, Math.cos(a) * .7, -.3, Math.sin(a) * .7, .03, F, b - 200, lumpT(h(i, 23)), (v - .5) * .8, o, 1, 1, 4); }
if (an > .02) for (let i = 0; i < nA; i++) { const u = h(i, 31), v = h(i, 32), v2 = h(i, 33), a = u * 6.283, q = Math.sqrt(v), e = R * (.25 + 1.9 * q), ext = .5 * R + 1.8 * R * q; add(c.x + dx * ext * .8 + Math.cos(a) * e, c.top - 250 - 300 * v2 + 500 * (1 - q), c.z + dz * ext * .8 + Math.sin(a) * e, R * (.80 + .5 * v2), an * lerp(.92, .45, q), Math.cos(a) * .3, .55, Math.sin(a) * .3, .93, F, -9e3, i % 3 ? 6 + (i & 1) : lumpT(v2), a, o, 1, 0, 6 + (i & 1)); }
}
const GR = 1700, C = { h1: 0, x: 0, z: 0, s: 0, R: 0, H: 0, b: 0 };
function heap(i, j, th) {
const cu = LY.cu, h1 = C.h1 = hash(i, j), x = C.x = (i + .5 + (h1 - .5) * .9) * GR, z = C.z = (j + .5 + (hash(i, j + 555) - .5) * .9) * GR, s0 = (covAt(x, z) - th) / .16; if (s0 < 0) return false;
const s = C.s = clamp(.22 + s0, .22, 1) * (.66 + .62 * hash(i + 9, j)); C.R = 300 + 800 * s; C.H = Math.max(200, (cu.top - cu.base) * (.18 + .85 * s * s + .1 * h1)); C.b = 0; return true;
}
const heapBase = () => { const cu = LY.cu; return C.b = Math.max(cu.base, gy(C.x - off.x, C.z - off.z) + 420) + (C.h1 - .5) * 70; };
function gather() {
const o = V.org, cx = o.x + off.x, cz = o.z + off.z; nP = 0; nearP.length = 0; ax.x = Math.round(o.x); ax.z = Math.round(o.z); ax.y = 0;
const cb = fcb(), sh = main(), under = sh && sh.cov > .85 && o.y < sh.base; for (const c of WX.cells) { if (under && Math.hypot(c.x - o.x, c.z - o.z) > c.r * 1.6) continue; storm(c, o, cb); }
const cu = LY.cu; if (cu.a * cu.cov > .01) {
const far = fcu(), th = covTh(cu.cov), i0 = Math.floor((cx - far) / GR), i1 = Math.ceil((cx + far) / GR), j0 = Math.floor((cz - far) / GR), j1 = Math.ceil((cz + far) / GR);
for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
const ax2 = (i + .5) * GR - cx, az2 = (j + .5) * GR - cz, r2 = ax2 * ax2 + az2 * az2; if (r2 > far * far) continue; if (!heap(i, j, th)) continue; const { h1, x, z, R: Rr, H: Hc } = C, dd = Math.sqrt(r2), few = hash(i * 3 + 1, j * 5 + 2) > .5, lim = few ? Math.min(far, 27000) : far; if (dd > lim) continue; const b = heapBase();
const nb = dd < 9000 ? (qual ? 14 : 10) : dd < 20000 ? (qual ? 8 : 6) : 4, a0 = h1 * 47;
for (let q = 0; q < nb; q++) { const u = hash(i * 7 + q, j * 13 + 3), v = hash(i * 5 + q * 11, j + 77), w = hash(i + q * 3, j * 3 + 31), big = q < 4, an = big ? a0 + q * 2.2 + u : u * 6.283, hf = big ? [.42, .16, .24, .62][q] : v * v * .8, rad = Rr * (big ? [.08, .74, .66, .30][q] * (.8 + .4 * v) : (.45 + .75 * Math.sqrt(w)) * (1 - hf * .6)), rr = Math.min(big ? Rr * [.80, .56, .60, .52][q] * (.88 + .3 * w) : Rr * (.30 + .26 * u) * (1.1 - hf * .35), Hc * 1.6), y = b + Math.max(rr * .42, hf * Hc), wisp = !big && w > .72;
add(x + Math.cos(an) * rad, y, z + Math.sin(an) * rad, wisp ? rr * 1.25 : rr, cu.a * (big ? .98 : wisp ? .6 : .92), Math.cos(an) * rad / Rr * .8, (hf - .25) * 1.0, Math.sin(an) * rad / Rr * .8, clamp(hf * 1.1, .04, .95) * Math.min(1, .35 + Hc / 900), q < 4 ? lim : q < 8 ? 20500 : 9500, b, wisp ? 6 + (q & 1) : lumpT(v), (u - .5) * (wisp ? 5 : 1.2) || .01, o, 0, 0); }
}
}
if (sh && sh.a * sstep(.5, .9, sh.cov) > .02) { const top = sheetTop(sh), dy = Math.abs(o.y - top); if (dy < 3200) { const G = 1050, far = [4800, 8500, 10500][qual], th = covTh(sh.cov), i0 = Math.floor((cx - far) / G), i1 = Math.ceil((cx + far) / G), j0 = Math.floor((cz - far) / G), j1 = Math.ceil((cz + far) / G), amp = lump(sh); if (o.y > top - 300) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const h1 = hash(i, j), x = (i + h1) * G, z = (j + hash(i, j + 55)) * G, c = covAt(x, z), h2 = hash(i, j + 9), h3 = hash(i + 5, j); if (c < th + .02) continue; const y = top + (c - .5) * 1.5 * amp - 60, r = 340 + 520 * h2, wp = h3 > .2; add(x, y - r * (wp ? .02 : .34), z, r * (wp ? 1.6 : .8), sh.a * (wp ? .62 : .85), 0, .8, 0, .78 + .2 * h1, far * (.62 + .38 * h1), y - r * 1.3, wp ? 6 + (h2 > .5 ? 1 : 0) : lumpT(h3 * 2), (h1 - .5) * (wp ? 6 : .8) || .01, o, 0, 1, wp ? 5 : 1); } } }
const n = nP, L = ord.subarray(0, n); L.sort((a, b) => key[b] - key[a]);
for (let i = 0; i < n; i++) { const k = L[i] * 13, m = i * 4; iP[m] = raw[k]; iP[m + 1] = raw[k + 1]; iP[m + 2] = raw[k + 2]; iP[m + 3] = raw[k + 3]; iA[m] = raw[k + 4]; iA[m + 1] = raw[k + 5]; iA[m + 2] = raw[k + 6]; iA[m + 3] = raw[k + 7]; iN[m] = raw[k + 8]; iN[m + 1] = raw[k + 9]; iN[m + 2] = raw[k + 10]; iN[m + 3] = raw[k + 11]; }
geo.instanceCount = n; for (const b of bufs) { b.updateRange.count = Math.max(4, n * 4); b.needsUpdate = true; } puffs.visible = n > 0; last.x = o.x; last.y = o.y; last.z = o.z;
}
const HC = new Map(); let hTh = -1;
const puffs8 = (i, j) => { const o = new Float64Array(32), { h1, x, z, R: Rr, H: Hc } = C, b = heapBase(), a0 = h1 * 47; for (let q = 0; q < 8; q++) { const u = hash(i * 7 + q, j * 13 + 3), v = hash(i * 5 + q * 11, j + 77), w = hash(i + q * 3, j * 3 + 31), big = q < 4, an = big ? a0 + q * 2.2 + u : u * 6.283, hf = big ? [.42, .16, .24, .62][q] : v * v * .8, rad = Rr * (big ? [.08, .74, .66, .30][q] * (.8 + .4 * v) : (.45 + .75 * Math.sqrt(w)) * (1 - hf * .6)), rr = Math.min(big ? Rr * [.80, .56, .60, .52][q] * (.88 + .3 * w) : Rr * (.30 + .26 * u) * (1.1 - hf * .35), Hc * 1.6), k = q * 4; o[k] = x + Math.cos(an) * rad; o[k + 1] = b + Math.max(rr * .42, hf * Hc); o[k + 2] = z + Math.sin(an) * rad; o[k + 3] = !big && w > .72 ? 1 : rr * .85; } return o; };
const main = () => LY.cb.a > .02 && LY.cb.a * LY.cb.cov > LY.st.a * LY.st.cov ? LY.cb : LY.st.a > .01 ? LY.st : null, sheetTop = s => s.k === 'cb' ? Math.max(s.base + 1500, s.top - 500) : s.top, lump = s => clamp((sheetTop(s) - s.base) * .42, 60, 620);
return {
LY, off, main, sheetTop, lump, get n() { return nP; },
init() {
UP.tPuff.value = T.puff; UP.tNoi.value = T.noi; geo = keep(new THREE.InstancedBufferGeometry()); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); bufs = [iP, iA, iN].map(a => new THREE.InstancedBufferAttribute(a, 4)); bufs.forEach((b, i) => { b.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(['iP', 'iA', 'iN'][i], b); }); geo.instanceCount = 0;
puffs = new THREE.Mesh(geo, mat(PVS, PFS, UP, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); puffs.frustumCulled = false; puffs.renderOrder = -15; V.scene.add(puffs);
const g = radial(qual ? 96 : 64, qual ? 60 : 40, 250000); const mk = ro => { const m = new THREE.Mesh(g, mat(SVS, SFS, US(), { transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = ro; m.visible = false; V.scene.add(m); return m; }; sheet = mk(-20); cirrus = mk(-22);
},
ease(dt, snap) {
const k = snap ? 1 : 1 - Math.exp(-dt / 2.5); let chg = 0; for (const n in LY) { const l = LY[n], t = WX.L[n], want = t ? 1 : 0; if (t && l.a < .02) { l.base = t.base; l.top = t.top; l.cov = t.cov; } const a0 = l.a; l.a = snap ? want : approach(l.a, want, dt / 5); if (t) { l.base = lerp(l.base, t.base, k); l.top = lerp(l.top, t.top, k); chg += Math.abs(l.cov - t.cov); l.cov = lerp(l.cov, t.cov, k); } chg += Math.abs(l.a - a0); }
off.x = mod(off.x - WX.wx * dt * 1.3 + P * 8, P * 16) - P * 8; off.z = mod(off.z - WX.wz * dt * 1.3 + P * 8, P * 16) - P * 8; return chg;
},
update(dt, snap) {
const chg = this.ease(dt, snap), k = snap ? 1 : 1 - Math.exp(-dt / 2.5), o = V.org;
pt += dt; const mv = Math.hypot(o.x - last.x, o.y - last.y, o.z - last.z); if (snap || (pt > .25 && (mv > 260 || chg > .002)) || pt > 4 || mv > 3000) { pt = 0; gather(); }
UP.uPO.value.set(ax.x - o.x, -o.y, ax.z - o.z); UP.uDark.value = lerp(UP.uDark.value, WX.th > .3 ? .8 : WX.rain * .4, k); UP.uFar.value = 3e5;
let im = 0; for (const p of nearP) { const d = Math.hypot(p[0] - o.x, p[1] - o.y, p[2] - o.z); if (d < p[3]) im = Math.max(im, p[4] * (1 - sstep(.35, .95, d / p[3]))); }
const cox = mod(o.x + off.x, P), coz = mod(o.z + off.z, P), s = main(); sheet.visible = !!s && s.a > .01;
if (s) { const T1 = sheetTop(s), above = o.y > (s.base + T1) / 2, th = covTh(s.cov), am = lump(s), u = sheet.material.uniforms, c = covAt(o.x + off.x, o.z + off.z), h = T1 + (c - .5) * 1.5 * am; u.uL.value.set((above ? T1 : s.base) - o.y, s.a, th - .06 * sstep(.8, .95, s.cov), am); u.uM.value.set(0, above ? 1 : 0, s.k === 'cb' && !above ? .84 : 1, s.cov); u.uCO.value.set(cox, coz);
im = Math.max(im, s.a * Math.max(sstep(th - .02, th + .05, c), sstep(.78, .92, s.cov)) * sstep(s.base - 30, s.base + 90, o.y) * (1 - sstep(h - 110, h + 90, o.y))); sheet.material.visible = im < .97; }
const ci = LY.ci; cirrus.visible = ci.a > .01 && ci.cov > .01; if (cirrus.visible) { const u = cirrus.material.uniforms; u.uL.value.set(ci.base - o.y, ci.a * (1 - sstep(.9, 1, 1 - Math.abs(ci.base - o.y) / 400)), covTh(clamp(ci.cov * 1.8, 0, 1)), 0); u.uM.value.set(0, -1, 1, 0); u.uCO.value.set(cox, coz); cirrus.renderOrder = o.y > ci.base ? -12 : -22; }
const cu = LY.cu; UT.uCS.value.set(cox, coz, covTh(clamp(cu.cov, .01, .99)), .72 * cu.a * (cu.cov > .01 ? 1 : 0)); UT.uCSh.value = cu.base; return im;
},
shade(x, y, z, L) { const cu = LY.cu; if (cu.a < .05 || y > cu.base || L.y < .05) return 1; const k = (cu.base - y) / Math.max(L.y, .12), th = covTh(cu.cov); return 1 - .72 * cu.a * sstep(th + .012, th + .07, covAt(x + off.x + L.x * k, z + off.z + L.z * k)); },
at(x, y, z) {
covMake(); let r = 0; const s = main(); if (s && y > s.base - 40 && y < sheetTop(s) + 260) { const th = covTh(s.cov), c = covAt(x + off.x, z + off.z), h = sheetTop(s) + (c - .5) * 1.5 * lump(s); r = s.a * Math.max(sstep(th - .02, th + .05, c), sstep(.78, .92, s.cov)) * sstep(s.base - 30, s.base + 90, y) * (1 - sstep(h - 110, h + 90, y)); }
const cu = LY.cu; if (r < .99 && cu.a * cu.cov > .01 && y > cu.base - 100 && y < cu.top * 1.3 + 3500) { const X = x + off.x, Z = z + off.z, i0 = Math.floor(X / GR), j0 = Math.floor(Z / GR), th = covTh(cu.cov); for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const tag = Math.round(th * 1e4) * 1e5 + Math.round(cu.base / 40) + Math.round(off.x / 1500) * .01; if (tag !== hTh || HC.size > 4000) { HC.clear(); hTh = tag; } const key = (i + 32768) * 65536 + j + 32768; let K = HC.get(key); if (K === undefined) { K = heap(i, j, th) ? puffs8(i, j) : null; HC.set(key, K); } if (!K) continue; for (let p = 0; p < 32; p += 4) { const dx = X - K[p], dy = y - K[p + 1], dz = Z - K[p + 2], R = K[p + 3], e = dx * dx + dy * dy + dz * dz; if (e < R * R) r = Math.max(r, cu.a * (1 - sstep(.55, 1, Math.sqrt(e) / R))); } } }
for (const c of WX.cells) { const dx = x - c.x, dz = z - c.z, R = c.r * .8; if (dx * dx + dz * dz < R * R && y > c.base && y < c.top) r = Math.max(r, c.k * (1 - sstep(.7, 1, Math.sqrt(dx * dx + dz * dz) / R))); } return r;
}
};
})();
const FX = (() => {
let pr = null, wi = null, bo = null, am = 0, sn = 0, fT = 0, fN = 6, boT = 0; const UR = { uBox: { value: 0 }, uPO: { value: v3() }, uV: { value: v3() }, uSn: { value: 0 }, uA: { value: 0 }, uC: { value: c3() } }, UW = { uA: { value: 0 }, uS: { value: new THREE.Vector2() }, uAsp: { value: 1.7 }, tNoi: { value: null } }, UB = { uA: { value: 0 } };
const B = 28, ph = v3(), vel = v3(), prev = v3(1e9, 0, 0), fl = v3(); let flash = 0, seq = [];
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
const dd = Math.hypot(dist, fl.y); if (dd < 40000) BUS.emit('simsek', { d: dd, x: o.x + x, z: o.z + z });
},
update(dt, im, snap) {
const o = V.org; if (prev.x < 1e8 && dt > 1e-4) { const k = 1 / dt, x = (o.x - prev.x) * k, y = (o.y - prev.y) * k, z = (o.z - prev.z) * k; if (Math.hypot(x, y, z) < 1100) { const e = 1 - Math.exp(-dt * 8); vel.x += (x - vel.x) * e; vel.y += (y - vel.y) * e; vel.z += (z - vel.z) * e; } } prev.set(o.x, o.y, o.z);
const m = CL.main(), l = m || (CL.LY.cu.a > .1 ? CL.LY.cu : null), under = l ? 1 - sstep(l.base, CL.sheetTop(l), o.y) : 1, k = snap ? 1 : 1 - Math.exp(-dt / 1.5); am += (Math.max(WX.rain, WX.snow, WX.sand * .55 * (1 - sstep(700, 1500, o.y - st.gy))) * under - am) * k; sn = Math.max(WX.snow, WX.sand) > WX.rain ? 1 : 0; pr.visible = am > .02 && !(typeof US3 !== 'undefined' && US3.ic > .4);
if (pr.visible) { const w = WX, fall = sn ? 1.4 : 8.5, wx = w.wx * .8, wz = w.wz * .8; ph.x = mod(ph.x + (vel.x - wx) * dt, B); ph.y = mod(ph.y + (vel.y + fall) * dt, B); ph.z = mod(ph.z + (vel.z - wz) * dt, B); UR.uPO.value.copy(ph); UR.uV.value.set(wx - vel.x, -fall - vel.y, wz - vel.z); UR.uSn.value = sn; UR.uA.value = clamp(am * [.45, .75, 1][qual], 0, 1); const c = U.uOvcC.value, a = U.uAmb.value, q = U.uOvc.value; if (WX.sand > WX.snow) UR.uC.value.copy(U.uInC.value).multiplyScalar(.8); else UR.uC.value.setRGB(lerp(a.r, c.r, q) * 1.45 + .006, lerp(a.g, c.g, q) * 1.48 + .007, lerp(a.b, c.b, q) * 1.52 + .009).addScalar(flash > 0 ? .3 * U.uFl.value.w : 0); }
UW.uA.value = Math.max(im * .8, WX.sand * .34 * (1 - sstep(700, 1500, o.y - st.gy))); wi.visible = UW.uA.value > .03; UW.uAsp.value = V.cam.aspect; const sp = Math.hypot(vel.x, vel.y, vel.z); UW.uS.value.x = (UW.uS.value.x + dt * (.05 + sp / 260)) % 1; UW.uS.value.y = (UW.uS.value.y + dt * .01) % 1;
let nc = 0; for (const c of WX.cells) if (c.k > .5 && Math.abs(c.x - o.x) < 110000 && Math.abs(c.z - o.z) < 110000) nc++; if (WX.th > .3 || nc) { fN -= dt; if (fN <= 0) { this.strike(); fN = (2.5 + 11 * Math.random() ** 1.5) * (nc > 1 ? .7 : nc || WX.th > .7 ? 1 : 1.6); } }
let f = 0; if (flash > 0) { fT += dt; for (const [t, a] of seq) if (fT >= t) f = Math.max(f, a * Math.exp(-(fT - t) * 13)); if (fT > seq[seq.length - 1][0] + .5) flash = 0; } U.uFl.value.set(fl.x, fl.y, fl.z, f); bo.visible = boT > 0 && f > .05 && fT < boT; UB.uA.value = Math.min(1, f * 1.6);
},
dispose() { for (const m of [pr, wi, bo]) V.scene.remove(m); }
};
})();
const st = { clk: 0, b: 0, bl: 0, hc: 1500, w: 400, el: 90, gain: 1, G: 1, im: 0, sv: 1, gy: 0, key: 0, k: 0, a: [0, 0, 0] };
const GAIN = [[-90, 150], [-11, 150], [-8, 120], [-4.4, 36], [-2.5, 17], [-.6, 7.6], [1.2, 5.1], [3.3, 3.9], [7, 2.45], [11, 1.8], [15, 1.42], [20, 1.2], [30, 1.07], [42, 1], [90, 1]];
const gainOf = e => { for (let i = 1; i < GAIN.length; i++) if (e <= GAIN[i][0]) return lerp(GAIN[i - 1][1], GAIN[i][1], (e - GAIN[i - 1][0]) / (GAIN[i][0] - GAIN[i - 1][0])); return 1; };
const t3 = [0, 0, 0], a3 = [0, 0, 0], sunD = v3(), litD = v3(), tv = v3(), mirrors = [];
function sky(dt, snap) {
const o = V.org, el = WX.el * D2R, k = snap ? 1 : 1 - Math.exp(-dt / 2.5); sunD.set(WX.x, WX.y, WX.z).normalize();
st.gy += (GEO.h(o.x, o.z) - st.gy) * (snap ? 1 : 1 - Math.exp(-dt / 6)); const m = CL.main(), cu = CL.LY.cu, vis = Math.max(120, WX.vis * (1 + Math.max(0, WX.vis - 15000) / 24000)), bt = 3.3 / vis, bb = Math.min(bt, 3.3 / 85000), low = Math.max(0, bt - bb * Math.exp(-st.gy / 1500)), dust = WX.sand, hc = dust > .05 ? st.gy + 900 : m ? m.base + 60 : cu.a > .2 && cu.cov > .1 && vis > 4000 ? cu.base : st.gy + (vis < 4000 ? 260 : 1500);
st.b = lerp(st.b || bb, bb, k); st.bl = snap ? low : lerp(st.bl, low, k); st.hc = lerp(st.hc, hc, snap ? 1 : k * .4); const fg = Math.max(dust, sstep(4000, 1500, WX.vis) * (1 - dust)); U.uFg.value = snap ? fg : lerp(U.uFg.value, fg, k); st.w = lerp(st.w, dust > .05 ? 1100 : vis < 4000 ? 160 : 420, k); U.uHz.value.set(st.b, st.w, st.bl, st.hc);
const elH = -Math.acos(6371000 / (6371000 + Math.max(o.y, 0))), hz = SKY.haze(st.b);
if (snap || hz || Math.abs(WX.y - SKY.cur.mu) > .012 || Math.abs(o.y - SKY.cur.h) > 2500) { SKY.set(WX.y, o.y, elH); SKY.all(); st.key = 1; } else if (SKY.busy || Math.abs(WX.y - SKY.cur.mu) > 2e-4 || Math.abs(o.y - SKY.cur.h) > Math.max(30, o.y * .015)) { if (!SKY.busy) SKY.set(WX.y, o.y, elH); if (SKY.rows(V.q === 0 ? 2 : 4)) st.key = 1; }
U.uElH.value = SKY.cur.elH; st.el = WX.el; const g = st.gain = gainOf(WX.el), nig = WX.night; st.G = I0 * g * .86; U.uSkyK.value = st.G / SKY.cur.g; const hl = Math.hypot(sunD.x, sunD.z) || 1; U.uSunH.value.set(sunD.x / hl, sunD.z / hl); U.uSunT.value.copy(sunD);
const lst = (WX.tod + 4) * PI / 12, cl = Math.cos(lst), sl = Math.sin(lst), cp = Math.cos(38 * D2R), sp = Math.sin(38 * D2R); DOME.UD.uMW.value.set(-sl, cl, 0, cp * cl, cp * sl, sp, sp * cl, sp * sl, -cp);
const mh = (WX.tod - 23.4) * PI / 12, me = -Math.cos(.05) * Math.sin(mh), my = Math.sin(38 * D2R) * .05 + cp * Math.cos(mh), mz = .32 * Math.cos(mh) + .35, mo = U.uMoon.value.set(me, my * .9, mz).normalize(), mi = sstep(-.02, .18, mo.y) * sstep(-3, -9, WX.el); U.uMoonC.value.setRGB(.150, .175, .230).multiplyScalar(mi);
SKY.trans(Math.max(20, o.y), WX.y, t3); const di = I0 * Math.min(g, 3.3) * sstep(-1.8, 1.2, WX.el + (o.y > 3000 ? 1.5 : 0)); U.uSunR.value.setRGB(t3[0] * di, t3[1] * di, t3[2] * di);
if (WX.el < -2.5) { litD.copy(mo); U.uSunC.value.copy(U.uMoonC.value); } else { litD.copy(sunD); U.uSunC.value.copy(U.uSunR.value); } U.uSun.value.copy(litD);
if (st.key || !st.k) { st.key = 0; st.k = 1; let w = 0; const e = st.a; e[0] = e[1] = e[2] = 0; for (let q = 0; q < 4; q++) { const h = (q === 0 ? 6 : q === 1 ? 20 : q === 2 ? 40 : 65) * D2R; for (let a = 0; a < 6; a++) { SKY.look(h, (a + .5) / 6 * PI, a3); const s = Math.sin(h) * Math.cos(h); w += s; for (let i = 0; i < 3; i++) e[i] += a3[i] * s; } } for (let i = 0; i < 3; i++) e[i] /= w; }
const nf = nig * nig, am = U.uAmb.value.setRGB(st.a[0], st.a[1], st.a[2]).multiplyScalar(I0 * g * 1.12); U.uNig.value.setRGB(.0085 * nf + .010 * mi, .0135 * nf + .016 * mi, .0265 * nf + .030 * mi); am.r += U.uNig.value.r + .036 * nf; am.g += U.uNig.value.g + .040 * nf; am.b += U.uNig.value.b + .050 * nf; { const l = am.r * .3 + am.g * .59 + am.b * .11, F = lerp(.092, .062, nf) - l; if (F > 0) { am.r += F * .86; am.g += F * .98; am.b += F * 1.25; } }
const covr = m ? sstep(.5, .95, m.cov) * m.a : 0, T1 = m ? CL.sheetTop(m) : 0, thick = m ? T1 - m.base : 0, tr = lerp(.44, .25, sstep(200, 2600, thick)) * (WX.th ? .60 : 1) * (1 + .45 * clamp(WX.snow * 1.3, 0, 1)), sy = Math.max(litD.y, 0), sc = U.uSunC.value, oc = U.uOvcC.value; oc.setRGB((sc.r * sy * .92 + am.r) * tr + .040 * nf, (sc.g * sy * .96 + am.g) * tr + .037 * nf, (sc.b * sy + am.b) * tr + .037 * nf); { const l = oc.r * .3 + oc.g * .59 + oc.b * .11; oc.r = lerp(oc.r, l * .97, .6); oc.g = lerp(oc.g, l, .6); oc.b = lerp(oc.b, l * 1.05, .6); const F = .058 - l; if (F > 0) { oc.r += F * .92; oc.g += F; oc.b += F * 1.14; } }
{ const f = U.uFl.value.w * .18; oc.r += f * .82; oc.g += f * .88; oc.b += f; }
if (m) U.uLay.value.set(m.base, Math.max(m.base + 50, T1), covr); else U.uLay.value.set(1e6, 1.1e6, 0); const hin = m ? clamp((o.y - m.base) / Math.max(100, T1 - m.base), 0, 1) : 1; U.uOvc.value = covr * (1 - sstep(.35, 1, hin));
const br = m ? hin * hin : 1, ic = U.uInC.value; ic.setRGB(lerp(oc.r, sc.r * (.16 + .34 * sy) + am.r * .85, br), lerp(oc.g, sc.g * (.16 + .34 * sy) + am.g * .85, br), lerp(oc.b, sc.b * (.16 + .34 * sy) + am.b * .85, br)); { const l = ic.r * .3 + ic.g * .59 + ic.b * .11, k = .75 * sstep(6, -4, WX.el); ic.r = lerp(ic.r, l * .96, k); ic.g = lerp(ic.g, l, k); ic.b = lerp(ic.b, l * 1.08, k); }
if (WX.th) { const l = (ic.r * .3 + ic.g * .59 + ic.b * .11) * .52; ic.r = lerp(ic.r * .52, l * .96, .75); ic.g = lerp(ic.g * .52, l, .75); ic.b = lerp(ic.b * .52, l * 1.07, .75); const f = U.uFl.value.w * .25; ic.r += f; ic.g += f; ic.b += f * 1.1; }
if (dust > .01) { const l = (sc.r * .30 + sc.g * .42 + sc.b * .08) * (.24 + .5 * sy) + (am.r * .3 + am.g * .5 + am.b * .2) * .75; ic.r = lerp(ic.r, l * .60, dust); ic.g = lerp(ic.g, l * .345, dust); ic.b = lerp(ic.b, l * .155, dust); const u = dust * (1 - sstep(st.hc, st.hc + st.w * 1.5, o.y)); sc.r *= 1 - .62 * u; sc.g *= 1 - .74 * u; sc.b *= 1 - .86 * u; am.r *= 1 - .30 * u; am.g *= 1 - .48 * u; am.b *= 1 - .70 * u; }
U.uIn.value = st.im > .004 ? .0165 * st.im * st.im + .0006 * st.im : 0; U.uCY.value = o.y; U.uOW.value.set(mod(o.x, P), mod(o.z, P)); UT.uOG.value.set(o.x, o.z);
lowOD = st.bl * Math.max(0, st.hc + st.w * .5 - o.y) * 2; DOME.UD.uStar.value = sstep(-5, -13, WX.el) * (1 - .4 * mi); DOME.UD.uRb.value = lerp(DOME.UD.uRb.value, clamp(WX.rain * 3, 0, 1) * (1 - U.uOvc.value) * (m && o.y > m.base ? 0 : 1) * sstep(1, 6, WX.el) * (1 - st.im), k);
const ex = (1 + .30 * sstep(8, -8, WX.el)) * lerp(1, 1.16, U.uOvc.value * (1 - nig)); st.expo = st.expo ? lerp(st.expo, ex, snap ? 1 : 1 - Math.exp(-dt / 1.2)) : ex; R.toneMappingExposure = st.expo;
const L = V.sunLight, pm = W.me || o, sv = (1 - .97 * U.uOvc.value) * (1 - .85 * st.im) * CL.shade(pm.x, pm.y, pm.z, litD) * (1 - .55 * dust * U.uFg.value * (1 - sstep(st.hc, st.hc + st.w, o.y))); st.sv = lerp(st.sv, sv, snap ? 1 : 1 - Math.exp(-dt * 3)); const mx = Math.max(sc.r, sc.g, sc.b, 1e-4); L.color.setRGB(sc.r / mx, sc.g / mx, sc.b / mx); L.intensity = mx * st.sv * sstep(-.03, .02, litD.y); V.sunCol.copy(L.color); V.sunDir.copy(litD); V.sunI = L.intensity; api.sun.copy(litD);
const H = V.hemi, q = Math.max(U.uOvc.value, 0), fw = U.uFl.value.w * .35, gc = GEO.land(o.x, o.z) === 'zerhan' ? [.42, .30, .18] : [.20, .21, .17]; H.color.setRGB(lerp(am.r, oc.r, q) + fw, lerp(am.g, oc.g, q) + fw, lerp(am.b, oc.b, q) + fw * 1.2); H.groundColor.setRGB(gc[0], gc[1], gc[2]).multiplyScalar(1.25); H.groundColor.r *= H.color.r + sc.r * sy * st.sv; H.groundColor.g *= H.color.g + sc.g * sy * st.sv; H.groundColor.b *= H.color.b + sc.b * sy * st.sv; H.intensity = 1.25;
for (const p of mirrors) { p.sun.color.copy(L.color); p.sun.intensity = L.intensity; p.sun.position.copy(litD).multiplyScalar(50); p.hemi.color.copy(H.color); p.hemi.groundColor.copy(H.groundColor); p.hemi.intensity = H.intensity; }
shadow(L); fog(o);
}
const sx = v3(), sy2 = v3(), UPY = v3(0, 1, 0); let picOf = null;
function shadow(L) {
const me = W.me, on = qual > 0 && L.intensity > .05 && !!me && me.alive; if (L.shadow.autoUpdate !== on) { L.shadow.autoUpdate = on; }
if (me) tv.set(me.x - V.org.x, me.y - V.org.y, me.z - V.org.z); else tv.set(0, 0, 0); if (tv.lengthSq() > 1e8) tv.set(0, 0, 0); L.target.position.copy(tv); L.position.copy(tv).addScaledVector(litD, 60); L.target.updateMatrixWorld(); if (!on) { L.shadow.matrix.set(0, 0, 0, -9, 0, 0, 0, -9, 0, 0, 0, 0, 0, 0, 0, 1); return; }
const g = typeof MAIN !== 'undefined' && MAIN.pic ? MAIN.pic(me) : null; if (g && g !== picOf) { picOf = g; g.traverse(m => { if (m.isMesh && m.material && !m.material.transparent && m.userData.noShadow !== true) { m.castShadow = true; m.receiveShadow = true; } }); }
const o = V.org, c = L.shadow.camera, E = (me.J ? me.J.len : 20) * .62 + 3, size = qual > 1 ? 2048 : 1024; if (L.shadow.mapSize.x !== size) { L.shadow.mapSize.set(size, size); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
sx.crossVectors(UPY, litD).normalize(); sy2.crossVectors(litD, sx); if (c.right !== E) { c.left = -E; c.right = E; c.top = E; c.bottom = -E; c.near = 20; c.far = 100; c.updateProjectionMatrix(); L.shadow.bias = -.0006; L.shadow.normalBias = .05; }
}
function fog(o) {
const f = V.scene.fog; V.cam.getWorldDirection(tv); const e = Math.max(Math.asin(clamp(tv.y, -1, 1)), .02), az = Math.acos(clamp((tv.x * U.uSunH.value.x + tv.z * U.uSunH.value.y) / (Math.hypot(tv.x, tv.z) + 1e-5), -1, 1)), sk = SKY.look(e, az, a3), G = st.G, ov = U.uOvc.value, oc = U.uOvcC.value, am = U.uAmb.value, sc = U.uSunC.value, n = U.uNig.value, ic = U.uInC.value, ym = (o.y + Math.min(o.y, st.gy)) / 2;
const bA = st.b * Math.exp(-ym / 1500) + 1e-5, bL = st.bl * (1 - sstep(st.hc, st.hc + st.w, ym)), t = bL / (bA + bL + 1e-9), i = U.uIn.value, ti = i / (i + bA + bL), fg = U.uFg.value, one = (l, a, c, ovc, w, inc) => { const clear = lerp(l * G + w, lerp((l * G + w) * .55 + a * .55 + c * .1, inc, fg), t); return lerp(lerp(clear, ovc * .82, ov), inc, ti); };
f.density = bA + bL + i; f.color.setRGB(one(sk[0], am.r, sc.r, oc.r, n.r, ic.r), one(sk[1], am.g, sc.g, oc.g, n.g, ic.g), one(sk[2], am.b, sc.b, oc.b, n.b, ic.b)); env.fog = f.density;
}
let mapPix = null, mapRow = 0; const MP = 768;
function mapWork(ms) {
if (!mapPix) mapPix = new Uint8ClampedArray(MP * MP * 4); const s = 300000 / MP, q = [0, 0, 0, 0, 0, 0, 0], end = performance.now() + ms, hh = mapWork.h || (mapWork.h = [new Float32Array(MP + 1), new Float32Array(MP + 1), new Float32Array(MP * 4)]);
while (mapRow < MP && performance.now() < end) {
const j = mapRow++, z = -150000 + (j + .5) * s, H = hh[0], pv = hh[1], N = hh[2]; for (let i = 0; i < MP; i++) { GEO.all(-150000 + (i + .5) * s, z, s * .5, q); H[i] = Math.max(q[0], q[1]); N[i * 4] = q[0] - Math.max(q[1], -9999); N[i * 4 + 1] = q[5]; N[i * 4 + 2] = q[2]; N[i * 4 + 3] = q[6]; } H[MP] = H[MP - 1]; if (!j) pv.set(H);
for (let i = 0; i < MP; i++) { const x = -150000 + (i + .5) * s, h = H[i], w = N[i * 4], gx = (H[i + 1] - h) / s, gz = (h - pv[i]) / s, sh = clamp((.62 + 1.9 * (gx + gz)) / Math.sqrt(1 + gx * gx + gz * gz), .12, 1.35); let r, g, b;
if (w < 0) { const d = -w, k = Math.exp(-d / 9), e = Math.exp(-d / 60), or = GEO.land(x, z) === 'orvan' || N[i * 4 + 2] < -9000 ? 1 : 0; r = 16 + 40 * k; g = 52 + 34 * e + 78 * k * (.6 + .4 * or); b = 86 + 34 * e + 60 * k; if (h > 1) { r = 40; g = 100; b = 140; } }
else { const t = clamp(h / 3200, 0, 1); if (N[i * 4 + 3] > .5) { r = 202 + 30 * t; g = 158 + 10 * t; b = 104; if (h > 700) { r = 178; g = 116; b = 76; } } else { const f = N[i * 4 + 1]; r = lerp(122, 62, f); g = lerp(146, 98, f); b = lerp(82, 52, f); if (h > 900) { const u = sstep(900, 1600, h); r = lerp(r, 138, u); g = lerp(g, 130, u); b = lerp(b, 118, u); } if (h > 1650) { const u = sstep(1650, 2000, h); r = lerp(r, 240, u); g = lerp(g, 244, u); b = lerp(b, 250, u); } if (GEO.land(x, z) === 'orvan') { r += 14; g += 12; } } const e = .42 + .82 * sh; r *= e; g *= e; b *= e; if (N[i * 4 + 2] < 420) { r = lerp(r, 236, .35); g = lerp(g, 220, .35); b = lerp(b, 180, .35); } }
const k = (j * MP + i) * 4; mapPix[k] = r; mapPix[k + 1] = g; mapPix[k + 2] = b; mapPix[k + 3] = 255; } hh[0] = pv; hh[1] = H;
} return mapRow >= MP;
}
const mapC = {}; let map0 = null;
function harita(size = 768) {
size = Math.round(size); if (mapC[size]) return mapC[size]; if (!map0) { mapWork(1e9); map0 = document.createElement('canvas'); map0.width = map0.height = MP; const g = map0.getContext('2d'), im = g.createImageData(MP, MP); im.data.set(mapPix); g.putImageData(im, 0, 0); const k = MP / 300000, X = v => (v + 150000) * k; g.lineCap = 'round'; for (const [w, c] of [[2, 'rgba(30,24,16,.55)'], [.9, 'rgba(236,214,166,.9)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const r of GEO.roads) r.forEach((p, i) => i ? g.lineTo(X(p[0]), X(p[1])) : g.moveTo(X(p[0]), X(p[1]))); g.stroke(); } for (const t of GEO.towns) { g.fillStyle = 'rgba(212,190,170,.85)'; g.beginPath(); g.arc(X(t.x), X(t.z), Math.max(1.3, t.r * k * .9), 0, 7); g.fill(); } mapPix = null; }
const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(map0, 0, 0, size, size); return mapC[size] = c;
}
let todTo = null, over = null; const lastE = { x: 0, z: 0 }; let snapN = 2, ppos = v3(1e9, 0, 0), clock = 0, nProg = 0, warmT = 0;
function keepPrograms() { const l = R.info.programs; if (l.length === nProg) return; nProg = l.length; for (const p of l) if (!p.kept) { p.kept = true; p.usedTimes++; } }
const adv = (u, sz, sp, a, b, dt) => { u.x = mod(u.x - a * sp * dt / sz, 1); u.y = mod(u.y - b * sp * dt / sz, 1); };
function weather(name) {
const key = HAVALAR[name] ? name : ES[name] || 'parcali', w = HAVALAR[key], o = W.me || (V && V.org) || { x: 0, z: 0 }; env.wx = key; env.ad = w.ad; WX.key = key;
let s = 0; const q = [0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < 24; i++) { const r = 6000 + 1500 * i; GEO.all(o.x + Math.cos(i * 2.4) * r, o.z + Math.sin(i * 2.4) * r, 900, q); s += Math.max(0, q[0], q[1]); } const up = env.taban = Math.round(s / 24 * 1.4 / 100) * 100;
const mk = (c, k) => c ? { cov: c[0], base: c[1] + up * k, top: c[2] + up * k } : null; WX.L = { cu: mk(w.cu, .55), st: mk(w.st, 1), cb: mk(w.cb, 1), ci: w.ci ? { cov: w.ci, base: 10800, top: 11200 } : null }; for (const k in WX.L) if (!WX.L[k]) delete WX.L[k];
WX.vis = env.vis = w.vis; WX.rain = env.rain = w.rain || 0; WX.snow = env.snow = w.snow || 0; WX.sand = env.sand = w.sand || 0; WX.th = env.th = w.th || 0; WX.wet = Math.max(WX.rain, WX.snow * .4); WX.wind = w.w; const a = .5 + hash(key.length, 5) * 1.2; WX.wx = Math.sin(a) * w.w; WX.wz = Math.cos(a) * w.w; env.wind = [WX.wx, WX.wz]; const m = WX.L.st || WX.L.cb || WX.L.cu; env.cloud = m ? m.cov : 0; env.base = m ? m.base : 12000; env.top = m ? m.top : 12000;
WX.cells = []; if (WX.th) for (let i = 0; i < 6; i++) { const r = 9000 + 6500 * i, b = 1.1 + i * 2.2; WX.cells.push({ x: o.x + Math.cos(b) * r, z: o.z + Math.sin(b) * r, r: 5200 + 2600 * hash(i, 3), base: 1150 + up, top: 10800 + 2400 * hash(i, 9), k: .75 + .25 * hash(i, 4), s: hash(i, 8) }); }
}
const api = {
env, U, sun: v3(.4, .7, .3), HAVALAR, WX, get stats() { return { rings: TER.draws, tris: Math.round(TER.tris), low: TER.low, pending: TER.pending, puffs: CL.n, obj: OBJ.n, wait: OBJ.wait, im: st.im, ms: api.ms, last: api.last.map(v => +v.toFixed(2)), expo: st.expo }; }, ms: 0, last: [0, 0, 0],
get inCloud() { return st.im; },
async init(v) {
V = v; R = V.renderer; GL2 = R.capabilities.isWebGL2; qual = clamp(V.q === undefined ? 1 : V.q | 0, 0, 2); V.sunCol = c3(1, 1, 1); V.sunDir = v3(0, 1, 0); V.sunI = 1; SKY.init(); U.uSky.value = SKY.tex; await makeTextures();
V.sunLight = new THREE.DirectionalLight(0xffffff, 1.7); V.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x77756a, .6); V.scene.add(V.sunLight, V.sunLight.target, V.hemi); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; V.sunLight.castShadow = true; V.scene.fog = new THREE.FogExp2(0xbcd0e0, 6e-5); V.scene.background = null;
TER.init(); DOME.init(); CL.init(); FX.init(); OBJ.init(); BASE.init(); IZ.init(); await idle(); GEO.towns; sunAt(WX.tod); weather(env.wx); CL.ease(0, true); inited = true; snapN = 2;
},
lights(scene) { const p = { scene, sun: new THREE.DirectionalLight(0xffffff, 1), hemi: new THREE.HemisphereLight(0xffffff, 0x777777, 1) }; scene.add(p.sun, p.sun.target, p.hemi); mirrors.push(p); return p; },
set(o = {}) { const now = o.now !== undefined ? o.now : !(inited && typeof MAIN !== 'undefined' && MAIN.mode === 'fly'); if (o.tod !== undefined && o.tod !== null) { const t = typeof o.tod === 'number' ? mod(o.tod, 24) : SAAT[o.tod] || 10; if (now) { WX.tod = env.tod = t; todTo = null; sunAt(t); } else todTo = t; } else if (WX.tod === undefined) WX.tod = env.tod; if (o.wx) { weather(o.wx); over = null; } for (const k of ['rain', 'snow', 'sand', 'vis']) if (o[k] !== undefined) { WX[k] = env[k] = o[k]; (over = over || {})[k] = o[k]; } if (now) { CL.ease(0, true); if (inited) snapN = 2; } },
async warm(x, y, z) { if (!inited) return; const a = Math.max(0, y - GEO.h(x, z)); for (let i = 0; i < 200; i++) { TER.fill(x, y, z, a, 40); if (!TER.pending) break; await idle(); } for (let i = 0; i < 60; i++) { OBJ.update(x, y, z, a, 40, false); if (!OBJ.wait) break; await idle(); } snapN = Math.max(snapN, 1); },
update(dt) {
if (!inited) return; const t0 = performance.now(), o = V.org, cam = V.cam, ex = o.x + cam.position.x, ey = o.y + cam.position.y, ez = o.z + cam.position.z; frame++; const jump = Math.hypot(o.x - ppos.x, o.y - ppos.y, o.z - ppos.z) > 6000; ppos.set(o.x, o.y, o.z); if (jump) { snapN = Math.max(snapN, 1); weather(env.wx); if (over) for (const k in over) WX[k] = env[k] = over[k]; CL.ease(0, true); } const snap = snapN > 0; if (snap) snapN--; keepPrograms(); cam.updateMatrixWorld();
clock = (clock + dt) % 3600; st.clk = clock; U.uT.value = clock; U.uDi.value = (frame * 7.13) % 61; if (todTo !== null) { const d = mod(todTo - WX.tod + 12, 24) - 12, s = clamp(d, -dt * .7, dt * .7); WX.tod = env.tod = mod(WX.tod + s, 24); sunAt(WX.tod); if (Math.abs(d) < .01) todTo = null; } else { WX.tod = env.tod = mod(WX.tod + dt / 3600, 24); if (frame % 30 === 0) sunAt(WX.tod); } st.im = lerp(st.im, CL.update(dt, snap), snap ? 1 : 1 - Math.exp(-dt * 5)); sky(dt, snap); FX.update(dt, st.im, snap);
const wl = Math.hypot(WX.wx, WX.wz) || 1, dx = WX.wx / wl, dz = WX.wz / wl, w = UT.uWO.value; adv(w[0], 32, 3.2, dx, dz, dt); adv(w[1], 128, 6, dz, dx * .8, dt); adv(w[2], 1024, 11, dx, dz, dt); adv(w[3], 512, 4, dz * .9, dx, dt);
UT.uWind.value = lerp(UT.uWind.value, WX.wind, snap ? 1 : .02); UT.uWet.value = snap ? WX.wet : approach(UT.uWet.value, WX.wet, dt / 12); UT.uSnowK.value = snap ? WX.snow : approach(UT.uSnowK.value, WX.snow, dt / 20); UT.uNight.value = sstep(1, -5, WX.el); UT.uPix.value = 2 * Math.tan(cam.fov * D2R / 2) / Math.max(200, R.domElement.height || 720);
if (dt > 0 && !jump) { const v = Math.hypot(ex - lastE.x, ez - lastE.z) / dt; if (v < 1500) spd += (v - spd) * Math.min(1, dt * 2); if (spd > 150) hizli = true; else if (spd < 115) hizli = false; } lastE.x = ex; lastE.z = ez;
const t1 = performance.now(), agl = Math.max(0, ey - GEO.h(ex, ez)); TER.fill(ex, ey, ez, agl, snap && TER.low > 2 ? 520 : warmT > 0 ? 7 : [2, 2.2, 3][qual]); if (snap) warmT = 1.2; else warmT -= dt; TER.update(dt, snap); const t2 = performance.now(); OBJ.update(ex, ey, ez, agl, snap ? 12 : 1.1, snap); BASE.update(ex, ey, ez); IZ.update(dt, ex, ey, ez); DOME.update(); if (mapRow < MP && !map0 && !TER.pending && frame % 3 === 0 && !(typeof W !== 'undefined' && W.on)) mapWork(2); const t3 = performance.now(), l = api.last; l[0] = t1 - t0; l[1] = t2 - t1; l[2] = t3 - t2; api.ms = lerp(api.ms, t3 - t0, .1);
},
get hemi() { return V ? V.hemi : null; },
crater: (x, z, r) => { if (inited) IZ.crater(x, z, r); }, clearMarks() { IZ.clear(); },
strike(d) { if (inited) FX.strike(d); },
quality(q) { q = clamp(q | 0, 0, 2); if (q === qual) return; qual = q; if (!inited) return; for (const m of trash) if (m.isMaterial && m.defines && m.defines.QL !== undefined && m.defines.QL !== qual) { m.defines.QL = qual; m.needsUpdate = true; } TER.grid([112, 160, 224][qual]); snapN = 1; },
cloudAt: (x, y, z) => CL.at(x, y, z),
harita
};
WX.tod = env.tod; sunAt(env.tod); return api;
})();