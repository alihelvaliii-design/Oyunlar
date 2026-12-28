'use strict';
const dunyaAtes = (x, y, z, s, o) => typeof FX !== 'undefined' && FX.fire ? FX.fire(x, y, z, s, o) : null;
const dunyaEfekt = () => typeof FX !== 'undefined' && FX.U ? FX.U : null;
const WORLD = (() => {
const PI = Math.PI, P = 131072;                 // wrap period of all tiled detail (m): every tile size divides it
const I0 = 2.05;                                 // sun light intensity above the atmosphere
let V = null, GL2 = true, R = null, inited = false, frame = 0, qual = 1;
let ult = 0, ulk = 0, kd = 1, genis = false;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), c3 = (r = 0, g = 0, b = 0) => new THREE.Color(r, g, b);
const mod = (a, b) => { const r = a - Math.floor(a / b) * b; return r >= b || r < 0 ? 0 : r; }, idle = () => new Promise(r => setTimeout(r, 0));
const T = {}, trash = [], keep = o => { trash.push(o); return o; }, hash = GEO.hash;
THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('exp( - fogDensity * fogDensity * fogDepth * fogDepth )', 'exp( - fogDensity * fogDepth )');
for (const k in THREE.ShaderLib) { const l = THREE.ShaderLib[k]; if (l.fragmentShader) l.fragmentShader = l.fragmentShader.replace(/#include <tonemapping_fragment>\s*#include <encodings_fragment>\s*#include <fog_fragment>/, '#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <encodings_fragment>'); }
const HAVALAR = {
acik:    { ad: 'Açık', cu: [.10, 1900, 2700], ci: .22, vis: 62000, w: 4 },
parcali: { ad: 'Parçalı bulutlu', cu: [.36, 1600, 3500], ci: .34, vis: 56000, w: 6 },
kapali:  { ad: 'Kapalı', st: [1, 1500, 2500], vis: 23000, w: 8 },
yagmur:  { ad: 'Yağmurlu', st: [1, 1150, 3400], vis: 12500, rain: .75, w: 11 },
firtina: { ad: 'Fırtına', cb: [1, 1250, 3700], vis: 14000, rain: .95, th: 1, w: 17 },
kar:     { ad: 'Karlı', st: [1, 1500, 3100], vis: 9000, snow: .8, w: 7 },
kum:     { ad: 'Kum fırtınası', ci: .3, vis: 6200, sand: 1, w: 19 },
sis:     { ad: 'Sisli', ci: .2, vis: 3200, w: 2 }
};
const MEVSIM = { ilkbahar: [-.30, 0, 0], yaz: [0, 0, 0], sonbahar: [.08, 1, 0], kis: [-.05, .2, 1] };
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
t.wrapS = t.wrapT = o.clamp || !pot ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.generateMipmaps = !o.nomip && pot; t.minFilter = t.generateMipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = o.nomip ? 1 : Math.min([4, 4, 8, 16][kd], R.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t;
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
const covAt = (x, z) => bil(cov, COVn, x / 65536 - .5 / COVn, z / 65536 - .5 / COVn);
const covTh = c => covQ ? covQ[clamp(((1 - c) * (covQ.length - 1)) | 0, 0, covQ.length - 1)] : 2;
function veil(n) { const f = fbm(n, 40, 4, 733, 0, .75), a = fbm(n, 4, 3, 735, 0, .5), b = fbm(n, 6, 4, 737, 0, .55), m = n >> 1, g = new Float32Array(m * m), o = new Float32Array(n * n); let hi = 0, lo = 9; for (let j = 0, i = 0; j < m; j++) for (let e = 0; e < m; e++, i++) { const u = e / m, v = j / m, k = (bil(a, n, u, v) - .5) * 1.5; let s = 0, w = 0; for (let q = -11; q < 12; q++) { const t = q / 11, c = 1 - t * t; s += c * f[(((v + t * k * .07 + t * t * k * .03) * n | 0) & (n - 1)) * n + (((u + t * .10) * n | 0) & (n - 1))]; w += c; } s = (s / w - .5) * 2.4 + bil(b, n, u, v) * .75; g[i] = s; if (s > hi) hi = s; if (s < lo) lo = s; } for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) o[i] = clamp((bil(g, m, e / n, j / n) - lo) / (hi - lo), 0, 1); return o; }
function covField(n) { const a = fbm(n, 9, 4, 501, 0, .5), b = fbm(n, 5, 3, 509, 0, .55), h = billow(n, [[26, .50], [44, .34], [90, .16]]); let lo = 9, hi = -9; for (let i = 0; i < a.length; i++) { const v = a[i] = .36 * a[i] + .22 * b[i] + .42 * h[i]; if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < a.length; i++) a[i] = (a[i] - lo) / (hi - lo); return a; }
function covMake() { if (cov) return; cov = covField(COVn); const r = rng(5), q = []; for (let i = 0; i < 6000; i++) q.push(covAt(r() * P, r() * P)); covQ = Float32Array.from(q).sort(); }
async function makeTextures() {
{ const n = NOIn; noi = fbm(n, 5, 6, 11, 1, .52); const a = fbm(n, 8, 6, 91, 0, .6), d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = noi[j * n + (e + 1) % n] - noi[j * n + (e + n - 1) % n], gz = noi[(j + 1) % n * n + e] - noi[(j + n - 1) % n * n + e]; d[i * 4] = B8(.5 + gx * 4); d[i * 4 + 1] = B8(.5 + gz * 4); d[i * 4 + 2] = B8(noi[i]); d[i * 4 + 3] = B8((a[i] - .5) * 1.35 + .5); } T.noi = dataTex(d, n, n); await idle(); }
{ covMake(); const n = COVn, s = veil(n), d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = cov[j * n + (e + 1) % n] - cov[j * n + (e + n - 1) % n], gz = cov[(j + 1) % n * n + e] - cov[(j + n - 1) % n * n + e]; d[i * 4] = B8(cov[i]); d[i * 4 + 1] = B8(.5 + gx * 4); d[i * 4 + 2] = B8(.5 + gz * 4); d[i * 4 + 3] = B8(s[i]); } T.cov = dataTex(d, n, n); T.cov.anisotropy = 1; await idle(); }
{ const n = 1024, C = 13, vo = voronoi(C, 21, .85), d = new Uint8Array(n * n * 4), d2 = new Uint8Array(n * n * 4), h = n / 2, d3 = new Uint8Array(h * h * 4), m = 4096 / n, cell = 4096 / C;
const KR = [[.300, .228, .105], [.262, .214, .128], [.098, .128, .042], [.158, .108, .070], [.128, .124, .066], [.150, .138, .074], [.165, .150, .080], [.265, .275, .268]], HE = [.050, .062, .030], TR = [.285, .238, .165], pc = [];
for (let i = 0; i < C * C; i++) { const a = hash(i, 1) * PI, h2 = hash(i, 2), h3 = hash(i, 3), k = v => v < .27 ? 0 : v < .42 ? 1 : v < .60 ? 2 : v < .74 ? 3 : v < .87 ? 4 : v < .93 ? 5 : 6; pc.push([Math.cos(a), Math.sin(a), 44 + h2 * 62, 120 + h3 * 230, k(hash(i, 5)), k(hash(i, 6)), hash(i, 7) < .025 ? 1 : 0, hash(i, 9) < .22 ? 255 : 0, a / PI * 255 | 0]); }
for (let j = 0, i = 0; j < n; j++) { for (let e = 0; e < n; e++, i++) {
const o = vo((e + .5) / n * C, (j + .5) / n * C), q = pc[o.id], c = q[0], s = q[1], w = q[2], l = q[3], x = (o.dx * c + o.dy * s) * cell / w + 50, y = (-o.dx * s + o.dy * c) * cell / l + 50, a = Math.floor(x), v = y + hash(a, o.id) * .6, b = Math.floor(v), ed = Math.min((.5 - Math.abs(x - a - .5)) * w, (.5 - Math.abs(v - b - .5)) * l), tr = o.e * cell;
const h1 = hash(o.id * 31 + a, b), h2 = hash(o.id * 17 + a, b + 40), k = q[6] ? (h2 < .8 ? 7 : 6) : h2 < .46 ? q[4] : h2 < .74 ? q[5] : (h2 * 977 | 0) % 7, K = KR[k], hv = hash(a * 7, o.id + b), he = hv > .52 ? 1 : 0, hb = he * (1 - sstep(1.2, 5, ed)), tb = 1 - sstep(1.6, 5.2, tr), g = (.74 + .52 * h1) * (k === 7 ? .9 + .2 * h1 : 1), wr = (h1 - .5) * .16;
for (let u = 0; u < 3; u++) { let z = K[u] * g * (1 + wr * (1 - u)); z = z + (HE[u] - z) * hb * .8; z = z + (TR[u] - z) * tb * .75; d[i * 4 + u] = B8(Math.sqrt(z)); }
d2[i * 4] = q[8]; d2[i * 4 + 1] = k * 32 + he * 16 + 8; d2[i * 4 + 2] = h1 * 255; d2[i * 4 + 3] = clamp((-o.dx * cell / 60 + 8) | 0, 0, 15) * 16 + clamp((-o.dy * cell / 60 + 8) | 0, 0, 15);
if (!(j & 1) && !(e & 1)) { const p = ((j >> 1) * h + (e >> 1)) * 4; d3[p] = B8(ed / 24); d3[p + 1] = B8(tr / 24); d3[p + 2] = q[7]; d3[p + 3] = 255; } } if ((j & 255) === 255) await idle(); }
const r = rng(9), dn = (n * n / 240) | 0; for (let k = 0; k < dn; k++) { const x = ((r() * n) | 0) & ~1, y = ((r() * n) | 0) & ~1, b = .12 + .88 * r() ** 5; for (let q = -2; q < 4; q++) for (let p = -2; p < 4; p++) { const D = Math.hypot(p - .5, q - .5), f = (mod(y + q, n) * n + mod(x + p, n)) * 4 + 3; d[f] = Math.min(255, d[f] + 255 * b * (D < 1 ? 1 : D < 2 ? .3 : D < 3 ? .08 : 0)); } }
T.fld = dataTex(d, n, n); T.fl2 = dataTex(d2, n, n, { nomip: 1 }); T.fl2.minFilter = T.fl2.magFilter = THREE.NearestFilter; T.fl3 = dataTex(d3, h, h, { nomip: 1 }); await idle(); }
{ const n = 512, H = new Float32Array(n * n), S = new Float32Array(n * n), r = rng(77), d = new Uint8Array(n * n * 4), dome = (F, x, y, R, h, rough) => { const m = Math.ceil(R); for (let q = -m; q <= m; q++) for (let p = -m; p <= m; p++) { const u = 1 - (p * p + q * q) / (R * R); if (u <= 0) continue; const f = mod(y + q, n) * n + mod(x + p, n), v = h * Math.sqrt(u) * (1 - rough + rough * noi[(mod((y + q) * 5, n)) * n + mod((x + p) * 5, n)]); if (v > F[f]) F[f] = v; } };
const cl = Array.from({ length: 60 }, () => [r() * n, r() * n]); for (let i = 0; i < 5200; i++) { const c = cl[i % 60], k = i % 3, x = k ? c[0] + (r() + r() + r() - 1.5) * 70 : r() * n, y = k ? c[1] + (r() + r() + r() - 1.5) * 70 : r() * n, R = 1.6 + 5.6 * r() ** 3; dome(H, x | 0, y | 0, R, .35 + .13 * R, .5); }
for (let i = 0; i < 1500; i++) { const R = 1.2 + 4 * r() ** 4; dome(S, (r() * n) | 0, (r() * n) | 0, R, .3 + .2 * R, .25); }
for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const a = j * n + (e + 1) % n, b = j * n + (e + n - 1) % n, c = (j + 1) % n * n + e, f = (j + n - 1) % n * n + e; d[i * 4] = B8(.5 - (H[a] + S[a] - H[b] - S[b]) * .30); d[i * 4 + 1] = B8(.5 - (H[c] + S[c] - H[f] - S[f]) * .30); d[i * 4 + 2] = B8(S[i]); d[i * 4 + 3] = B8(H[i]); } T.det = dataTex(d, n, n); await idle(); }
{ const W = 1024, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), r = rng(515), sx = W / 960, sy = W / 780, box = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x * sx, y * sy, w * sx, h * sy); }, pick = a => a[(r() * a.length) | 0], ROOF = ['#9c5a3f', '#8f4d36', '#a86a4a', '#8a5a48', '#9d7a62', '#8c8a86', '#a39b90', '#7d6a60'], FLAT = ['#8f8c86', '#a19c92', '#7c7b7a', '#b3aca0', '#6f7072', '#958a7c', '#a88f7c'], tree = (x, y, R) => { for (let k = 0; k < 3; k++) { g.fillStyle = ['#2b3520', '#3a4628', '#4b5733'][k]; g.beginPath(); g.arc((x - k * R * .18) * sx, (y - k * R * .2) * sy, R * (1 - k * .27) * sx, 0, 7); g.fill(); } };
box(0, 0, 960, 780, '#55565a'); for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const X = i * 96, Y = j * 78, den = j > 4, x0 = X + 6, y0 = Y + 6, bw = 84, bh = 66; box(x0, y0, bw, bh, '#8f8a80'); const pk = r() < .10; box(x0 + 2, y0 + 2, bw - 4, bh - 4, pk ? '#59663a' : den ? '#827a6c' : pick(['#6c6c48', '#7a7355', '#66683f', '#857a62']));
for (let k = 0; k < (pk ? 34 : den ? 10 : 20); k++) tree(x0 + 5 + r() * (bw - 10), y0 + 5 + r() * (bh - 10), 1.8 + r() * 2.2); if (pk) { g.strokeStyle = '#a79a80'; g.lineWidth = 2; g.strokeRect((x0 + 16) * sx, (y0 + 14) * sy, 52 * sx, 38 * sy); continue; }
const house = (x, y, w, h, flat) => { box(x + 2.2, y + 2.6, w, h, 'rgba(18,20,26,.55)'); if (flat) { const f = pick(FLAT); box(x, y, w, h, f); box(x + 1.4, y + 1.4, w - 2.8, h - 2.8, 'rgba(255,255,255,.10)'); for (let k = 0; k < 3; k++) box(x + 2 + r() * (w - 6), y + 2 + r() * (h - 6), 2.5, 2, r() < .5 ? '#d9dad6' : '#4c4e52'); } else { const f = pick(ROOF); box(x, y, w, h, f); if (w > h) { box(x, y + h / 2, w, h / 2, 'rgba(20,10,10,.28)'); box(x, y + h / 2 - .5, w, 1, 'rgba(255,230,210,.35)'); } else { box(x + w / 2, y, w / 2, h, 'rgba(20,10,10,.28)'); box(x + w / 2 - .5, y, 1, h, 'rgba(255,230,210,.35)'); } } };
if (den) { const t = r(); if (t < .22) { house(x0 + 8, y0 + 8, 66, 48, true); house(x0 + 24, y0 + 18, 30, 26, true); } else for (let k = 0; k < 6; k++) house(x0 + 3 + (k % 3) * 27 + r() * 2, y0 + 3 + (k > 2 ? 33 : 0) + r() * 3, 22 + r() * 3, 22 + r() * 5, r() < .7); }
else for (let k = 0; k < 8; k++) { if (r() < .12) continue; const a = r() < .5; house(x0 + 3 + (k & 3) * 20 + r() * 3, y0 + 5 + (k > 3 ? 34 : 0) + r() * 6, a ? 14 : 11, a ? 11 : 15, r() < .12); } }
for (let i = 0; i < 260; i++) { const v = r() < .5, l = (r() * 10 | 0), p = r() * 900; const col = pick(['#c9ccd0', '#2c2f34', '#8d2f2a', '#dfe0dd', '#3d5876']); if (v) box(l * 96 + (r() < .5 ? -4 : 2.2), p * .84, 1.9, 4.4, col); else box(p, l * 78 + (r() < .5 ? -4 : 2.2), 4.4, 1.9, col); }
T.seh = canTex(c); T.seh.flipY = false; T.seh.wrapS = T.seh.wrapT = THREE.RepeatWrapping; T.seh.anisotropy = 4; await idle(); }
{ const n = 512, C = 34, r = rng(3), H = new Float32Array(n * n), U = new Float32Array(n * n), px = [], py = [], pr = [], ph = []; for (let i = 0; i < C * C; i++) { px.push(r()); py.push(r()); pr.push(.45 + r() ** 2 * .75); ph.push(r()); }
for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * C, y = j / n * C, xi = x | 0, yi = y | 0; let b = 0, u = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = mod(yi + q, C) * C + mod(xi + p, C), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, h = (1 - (dx * dx + dy * dy) / (pr[k] * pr[k])) * (.6 + .4 * ph[k]); if (h > b) { b = h; u = ph[k]; } } H[i] = Math.sqrt(b) * (.86 + .28 * noi[(j * 3 % n) * n + e * 3 % n]); U[i] = u; }
const d = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const gx = H[j * n + (e + 1) % n] - H[j * n + (e + n - 1) % n], gz = H[(j + 1) % n * n + e] - H[(j + n - 1) % n * n + e]; d[i * 4] = B8(H[i]); d[i * 4 + 1] = B8(U[i]); d[i * 4 + 2] = B8(.5 - gx * 1.6); d[i * 4 + 3] = B8(.5 - gz * 1.6); } T.fo = dataTex(d, n, n); await idle(); }
{ const n = 256, W = [], r = rng(41); for (let k = 0; k < 40; k++) { const f = 2 + 34 * Math.pow(r(), 1.6), a = (r() + r() + r() - 1.5) * 1.5 + .6, x = Math.round(Math.cos(a) * f), y = Math.round(Math.sin(a) * f); if (x || y) W.push([x, y, r() * 2 * PI, 1 / Math.pow(Math.hypot(x, y), .95)]); }
const sx = new Float32Array(n * n), sy = new Float32Array(n * n), h = new Float32Array(n * n); let m = 0; for (const [x, y, p, a] of W) { const l = Math.hypot(x, y), ax = a * x / l, ay = a * y / l, ah = a / l * 6, sT = new Float32Array(n), cT = new Float32Array(n); for (let e = 0; e < n; e++) { sT[e] = Math.sin(e / n * 2 * PI); cT[e] = Math.cos(e / n * 2 * PI); } const cp = Math.cos(p), sp = Math.sin(p); for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const k = (x * e + y * j) & (n - 1), c = cT[k] * cp - sT[k] * sp, s = sT[k] * cp + cT[k] * sp; h[i] += s * ah; sx[i] += c * ax; sy[i] += c * ay; } }
for (let i = 0; i < n * n; i++) m = Math.max(m, Math.abs(sx[i]), Math.abs(sy[i])); const d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = B8(.5 + sx[i] / m * .5); d[i * 4 + 1] = B8(.5 + sy[i] / m * .5); d[i * 4 + 2] = B8(.5 + h[i] * .12); d[i * 4 + 3] = 255; } T.wav = dataTex(d, n, n); await idle(); }
{ const n = 512, Y = yakinTex(n), L = [T.det.image.data, T.fo.image.data, Y.cim, Y.toprak, Y.cakil]; await idle();
if (GL2) {
const a = new Uint8Array(n * n * 4 * L.length); L.forEach((d, i) => a.set(d, n * n * 4 * i));
const t = keep(new THREE.DataTexture2DArray(a, n, n, L.length)); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping;
t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = [4, 4, 8, 16][kd]; t.needsUpdate = true; T.uc = t;
}
await idle(); }
treeTex(); await idle(); digTex(); otTex(); caliTex(); await idle(); dalTex();
}
const BOY = [.52, .60, 1.02, 1.10, .27, .95, 1.22, 1.75];             // width of a single plant for a height of one
function treeTex() {
const n = 1024, d = new Uint8Array(n * n * 4), Zb = new Float32Array(512 * 256), r = rng(31); let ox = 0, oy = 0, W = 128, sx = 0, X0 = 0;
const cell = (x, y, w, asp) => { ox = x; oy = y; W = w; sx = w / asp; X0 = asp / 2; Zb.fill(-9); for (let j = 0; j < 256; j++) for (let e = 0; e < w; e++) { const k = ((oy + j) * n + ox + e) * 4; d[k] = 128; d[k + 1] = 168; d[k + 2] = 110; d[k + 3] = 0; } };
const YAP = []; for (let q = 0; q < 14; q++) { const y = { M: new Uint8Array(1024), L: new Float32Array(1024), A: new Float32Array(1024), B: new Float32Array(1024) }, m = 6 + (r() * 3 | 0), f0 = r() * 6.283; for (let e = 0; e < m; e++) { const a = f0 + e / m * 6.283 + (r() - .5) * .7, c = Math.cos(a), s = Math.sin(a), l = .72 + .32 * r(), w = .20 + .13 * r(), sh = .68 + .50 * r(), ti = (r() - .5) * 1.1; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const u = (i + .5) / 16 - 1, v = (j + .5) / 16 - 1, t = (u * c + v * s) / l, d = -u * s + v * c, b = t > 0 && t < 1 ? w * Math.sin(Math.pow(t, .7) * PI) : t > -.2 && t <= 0 ? .13 : 0; if (Math.abs(d) >= b) continue; const k = j * 32 + i; y.M[k] = 1; y.L[k] = sh * (.80 + .32 * t) * (Math.abs(d) < .05 ? .82 : 1); y.A[k] = c * .5 - s * (d > 0 ? ti : -ti); y.B[k] = s * .5 + c * (d > 0 ? ti : -ti); } } YAP.push(y); }
let yap = null;
const yaprak = (x, y, z, R, mx, my, mz, ao) => { yap = YAP[r() * 14 | 0]; dab(x, y, z, R, mx, my, mz, ao); yap = null; };
const dab = (x, y, z, R, mx, my, mz, ao) => { const cx = (x + X0) * sx, cy = (1 - y) * 254 + 1, rx = Math.max(.8, R * sx), ry = Math.max(.8, R * 254), x0 = Math.max(0, cx - rx | 0), x1 = Math.min(W - 1, cx + rx + 1 | 0), y0 = Math.max(0, cy - ry | 0), y1 = Math.min(255, cy + ry + 1 | 0); for (let j = y0; j <= y1; j++) for (let e = x0; e <= x1; e++) { const u = (e + .5 - cx) / rx, v = (j + .5 - cy) / ry, q = 1 - u * u - v * v; if (q < 0) continue; const c = Math.sqrt(q), Z = z + c * R, i = j * W + e, s = yap ? ((v + 1) * 16 | 0) * 32 + ((u + 1) * 16 | 0) : 0; if (Z < Zb[i] || yap && !yap.M[s]) continue; Zb[i] = Z; const ax = mx * .72 + (yap ? yap.A[s] * .6 : u * .45), ay = my * .72 - (yap ? yap.B[s] * .6 : v * .45), az = mz * .72 + (yap ? .32 : c * .45), l = Math.hypot(ax, ay, az) || 1, k = ((oy + j) * n + ox + e) * 4; d[k] = 127.5 + ax / l * 126; d[k + 1] = 127.5 + ay / l * 126; d[k + 2] = clamp(ao * (yap ? yap.L[s] : .78 + .30 * c), 0, 1) * 255; d[k + 3] = 255; } };
const stem = (x, z, w, y0, y1, bend = 0) => { for (let i = 0; i <= 60; i++) { const t = i / 60; dab(x + bend * t * t, lerp(y0, y1, t), z, w * (1 - .45 * t), 0, .1, 1, .26); } };
const lobe = (x, y, z, R, m, s, gy, H, dark = 1) => { dab(x, y, z - R * .15, R * .66, 0, .2, 1, .24 * dark); m = m * (qual > 1 ? 2.3 : 1.5) | 0; s *= qual > 1 ? 1.2 : 1.35; for (let i = 0; i < m; i++) { const a = r() * 6.283, v = r() * 2 - 1, q = Math.sqrt(1 - v * v), nx = Math.cos(a) * q, nz = Math.sin(a) * q, k = R * (.80 + .28 * r()), Y = y + v * k * .92; if (nz < -.35) continue; yaprak(x + nx * k, Y, z + nz * k, s * (.6 + .8 * r()), nx, v, nz, dark * (.40 + .60 * sstep(gy - H * .55, gy + H * .6, Y)) * (.72 + .32 * r()) * (.80 + .20 * v)); } };
const fir = (x, z, h, w, sp) => { stem(x, z, .013 * h, 0, h * .4); for (let i = 0; i < 24; i++) { const t = i / 23, y = h * (.985 - .90 * t), R = w * .5 * h * Math.pow(t, sp) * (.82 + .36 * r()) + .006; for (let k = 0; k < 12 + 40 * t; k++) { const a = r() * 6.283, q = .25 + .75 * Math.sqrt(r()), nx = Math.cos(a), nz = Math.sin(a); yaprak(x + nx * R * q, y - R * q * .34 + (r() - .5) * .018, z + nz * R * q, h * (.013 + .013 * r()), nx * .85, .42, nz * .85, (.36 + .62 * q) * (.72 + .36 * (1 - t))); } } };
const broad = (x, z, h, w, m) => { stem(x, z, .02 * h, 0, h * .4); const cy = h * .56, L = 9 + (r() * 3 | 0); for (let i = 0; i < L; i++) { const a = i / L * 12.566 + r(), q = i ? w * h * (.20 + .12 * r()) : 0, v = i ? (i / L - .5) * 1.5 : 1, y = cy + v * h * .24, k = Math.sqrt(Math.max(.2, 1 - v * v * .8)); lobe(x + Math.cos(a) * q * k, y, z + Math.sin(a) * q * k, h * (.15 + .06 * r()), m, h * .021, cy, h * .50); } };
const pine = (x, z, h, w, m) => { stem(x, z, .014 * h, 0, h * .7, .02); for (let i = 0; i < 11; i++) { const a = r() * 6.283, t = i / 10, y = h * (.42 + .48 * t), q = w * h * .42 * Math.sqrt(r()) * (1 - .62 * t); lobe(x + Math.cos(a) * q, y, z + Math.sin(a) * q, h * (.095 + .045 * r()), m, h * .017, h * .66, h * .42, .95); } };
cell(0, 0, 128, BOY[0]); fir(0, 0, 1, .50, .80); cell(128, 0, 128, BOY[1]); fir(0, 0, 1, .57, 1.05); cell(256, 0, 128, BOY[2]); broad(0, 0, .93, 1, 230); cell(384, 0, 128, BOY[3]); broad(0, 0, .90, 1.14, 230);
cell(512, 0, 128, BOY[4]); for (let i = 0; i < 2600; i++) { const t = r(), y = .03 + .96 * t, R = .115 * Math.sin(Math.min(1, (1 - t) * 1.5 + .05) * 2.3) * (.7 + .35 * r()), a = r() * 6.283; yaprak(Math.cos(a) * R, y, Math.sin(a) * R, .017 + .010 * r(), Math.cos(a), .15, Math.sin(a), (.45 + .55 * r()) * (.7 + .3 * t)); }
cell(640, 0, 128, BOY[5]); stem(0, 0, .022, 0, .74, .02); for (let k = 0; k < 26; k++) { const a = r() * 6.283, el = 1.1 - 1.5 * r(), L = .30 + .14 * r(), px = Math.cos(a) * Math.cos(el), pz = Math.sin(a) * Math.cos(el), py = Math.sin(el); for (let i = 0; i < 34; i++) { const t = i / 33, dr = -.36 * t * t * (1.1 - py * .4); for (let q = -1; q < 2; q++) dab(.02 + px * L * t + q * .016 * Math.sin(t * PI) * -pz, .745 + py * L * t + dr - Math.abs(q) * .020 * Math.sin(t * PI), pz * L * t + q * .016 * px, .0085, px * .4, .75 - t * .5, pz * .4, .45 + .5 * t); } }
cell(768, 0, 128, BOY[6]); stem(-.05, 0, .035, 0, .4, -.05); stem(.06, .02, .03, 0, .42, .08); for (let i = 0; i < 9; i++) { const a = r() * 6.283, q = .30 * Math.sqrt(r()); lobe(Math.cos(a) * q * 1.2, .60 + (r() - .4) * .34, Math.sin(a) * q, .15 + .06 * r(), 120, .026, .6, .5); }
cell(896, 0, 128, BOY[7]); for (let i = 0; i < 11; i++) { const a = r() * 6.283, q = .52 * Math.sqrt(r()); lobe(Math.cos(a) * q, .30 + .30 * r() * (1 - q), Math.sin(a) * q * .7, .20 + .10 * r(), 90, .040, .35, .6); }
for (let c = 0; c < 6; c++) { cell((c & 1) * 512, 256 + (c >> 1) * 256, 512, 1.7); const m = [15, 13, 11, 10, 13, 12][c]; for (let i = 0; i < m; i++) { const f = i / (m - 1), x = ((i * 7 % m + r()) / m - .5) * 1.22, z = -.5 + f, h = (.62 + .37 * r()) * (1 - .10 * f), kind = c < 2 ? (r() < .9 ? 0 : 1) : c < 4 ? (r() < .88 ? 1 : 0) : c < 5 ? (r() < .5 ? 0 : 1) : 2; if (kind === 0) fir(x, z, h, .38 + .14 * r(), .75 + .3 * r()); else if (kind === 1) broad(x, z, h * .98, .80 + .3 * r(), 95); else pine(x, z, h, .80 + .3 * r(), 80); }
for (let i = 0; i < 300; i++) { const x = (r() - .5) * 1.6; yaprak(x, .02 + .10 * r() * (1 - x * x), .3 * r(), .022 + .02 * r(), (r() - .5), .6, .6, .20 + .22 * r()); } }
T.tree = dataTex(d, n, n, { clamp: 1 }); T.tree.anisotropy = 1;
}
function otTex() {
const w = 1024, h = 256, d = new Uint8Array(w * h * 4), r = rng(909); for (let i = 0; i < w * h; i++) { d[i * 4] = 110; d[i * 4 + 1] = 120; }
const dot = (X, x, y, b, sh, st) => { const y0 = 255 - y | 0; if (y0 < 0 || y0 > 255) return; for (let e = Math.max(0, x - b | 0); e <= Math.min(255, x + b | 0); e++) { const k = (y0 * w + X * 256 + e) * 4; d[k] = clamp(sh * (.82 + .3 * (e - x + b) / (2 * b + .01)), 0, 1) * 255; d[k + 1] = st * 255; d[k + 3] = 255; } };
const blade = (X, x, L, le, b, sh, st, ear) => { for (let y = 0; y < L; y += .6) { const t = y / L, q = x + le * t * t * L, f = t * (1 - .10 * Math.abs(le)); dot(X, q, f * L, Math.max(.55, b * (1 - t * t)), sh * (.38 + .66 * t), st * (.4 + .6 * t)); if (ear && t > .80) dot(X, q + Math.sin(y * 1.3) * 1.2, f * L, 1.9 * Math.sin((t - .8) * 5 * 3.0) + .7, sh * (.8 + .4 * r()), 1); } };
const mid = () => 128 + (r() + r() + r() - 1.5) * 84;
for (let i = 0; i < 460; i++) { const f = i / 460, x = mid(); blade(0, x, (44 + 190 * r() * r()) * (1 - .60 * Math.abs(x - 128) / 128) * (1.05 - .4 * f), (x - 128) / 128 * .55 + (r() - .5) * .8, 1.2 + 1.1 * r(), .42 + .55 * f * (.5 + r() * .6), r() * r() * .9); }
for (let b = 0; b < 5; b++) { const m = 128 + (b - 2) * 30 + (r() - .5) * 16, n = b === 2 ? 34 : 20, g = 1 - .16 * Math.abs(b - 2); for (let i = 0; i < n; i++) { const f = i / n, k = r() * 2 - 1, e = r() < .40; blade(1, m + k * 9, (e ? 120 + 118 * r() : 45 + 95 * r()) * g * (1 - .28 * Math.abs(k)), k * .42 + (m - 128) / 128 * .30 + (r() - .5) * (e ? .16 : .5), e ? 1.1 : 1.7 + .7 * r(), .32 + .68 * f, .45 + .55 * r(), e); } }
for (let i = 0; i < 46; i++) { const x = 128 + (r() + r() - 1) * 84, L = 70 + 150 * r(), le = (r() - .5) * .5; blade(2, x, L, le, 1.5, .4, .3, 0); for (let q = 0; q < 15; q++) { const t = .15 + .85 * r(), a = r() < .5 ? -1 : 1, l = (10 + 17 * r()) * (1.15 - t * .7), sh = .4 + .6 * r(); for (let u = 0; u < l; u += .5) dot(2, x + le * t * t * L + a * u, t * L + u * .55 - u * u * .018, 3.6 * Math.sin(u / l * 3) + .4, sh * (.6 + .5 * t), r() < .1 ? .7 : .12); } }
for (let i = 0; i < 60; i++) { const x = 128 + (i / 59 - .5) * 210 + (r() - .5) * 9, L = 128 + 92 * r(), le = (r() - .5) * .16; blade(3, x, L, le, 1.7, .55 + .4 * r(), .75, 0); for (let q = 0; q < 6; q++) { const t = .2 + .65 * r(), a = r() < .5 ? -1 : 1, l = 18 + 20 * r(), sh = .5 + .5 * r(); for (let u = 0; u < l; u += .5) dot(3, x + a * u, t * L + u * .8 - u * u * .035, 1.5, sh, .5 + .4 * r()); } for (let y = 0; y < 26; y += .5) dot(3, x + le * L, L - 22 + y, 1.9 * Math.sin((y + 2) / 30 * 3.1) + .4, .8 + .25 * r(), 1); }
T.ot = dataTex(d, w, h, { clamp: 1 }); T.ot.anisotropy = 2;
}
function caliTex() {
const w = 1024, h = 512, d = new Uint8Array(w * h * 4), Z = new Float32Array(w * h).fill(-1e4), r = rng(4242);
for (let i = 0; i < w * h; i++) { d[i * 4] = 128; d[i * 4 + 1] = 170; d[i * 4 + 2] = 100; }
const put = (X, x, y, z, nx, ny, sh) => {
x = x + 256 | 0; y = 511 - y | 0; if (x < 2 || x > 509 || y < 2 || y > 511) return; const i = y * w + X * 512 + x; if (Z[i] > z) return; Z[i] = z;
const l = Math.max(1, Math.hypot(nx, ny)), k = i * 4; d[k] = 127.5 + nx / l * 124; d[k + 1] = 127.5 + ny / l * 124; d[k + 2] = clamp(sh, 0, 1) * 255; d[k + 3] = 255; };
const leaf = (X, x, y, z, a, L, b, nx, ny, sh) => {
const c = Math.cos(a), s = Math.sin(a), ti = .15 + .35 * r();
for (let u = 0; u < L; u += .8) { const m = b * Math.sin(Math.pow(u / L, .8) * 3.1); for (let v = -m; v <= m; v += .8) { const e = v > 0 ? ti : -ti; put(X, x + c * u - s * v, y + s * u + c * v, z + u * .1, nx - s * e, ny + c * e, sh * (.82 + .30 * u / L) * (Math.abs(v) < .45 ? .84 : 1)); } } };
const twig = (X, x, y, a, L, b) => { for (let u = 0; u < L; u += .7) { a += (r() - .5) * .10; x += Math.cos(a) * .7; y += Math.sin(a) * .7; for (let v = -b; v <= b; v += .6) put(X, x + v, y, -40, v / (b + .5) * .7, .2, .30 + .14 * (v / (b + .1))); if (b > .7 && r() < .018) twig(X, x, y, a + (r() < .5 ? -1 : 1) * (.4 + .5 * r()), L * .5, b * .55); b *= .9985; } };
for (let X = 0; X < 2; X++) {
for (let i = 0; i < (X ? 15 : 9); i++) twig(X, (r() - .5) * 90, 0, PI / 2 + (r() - .5) * 1.25, 130 + 190 * r(), 2.6);
const n = X ? 20 : 26, top = X ? 430 : 400;
for (let q = 0; q < n; q++) {
const f = q / n, a = q * 2.4, e = Math.sqrt(f), alt = q % 3 === 2, R = (X ? 48 : 70) + 34 * r(), cx = alt ? ((q / 3 | 0) / (n / 3 - 1) - .5) * 330 : Math.cos(a) * e * (X ? 168 : 150), cz = alt ? 60 + 60 * r() : Math.sin(a) * e * 120, cy = alt ? R * (.42 + .4 * r()) : Math.max(R * .55, (top - R) * (1 - .55 * f) * (.72 + .30 * r()));
if (!X) for (let y = -R * .7; y < R * .7; y += 1) for (let x = -R * .7; x < R * .7; x += 1) if (x * x + y * y < R * R * .40) put(X, cx + x, cy + y, cz - 20, x / R * .5, .3, .11 + .05 * r());
for (let i = 0; i < (X ? 170 : 330) * (qual > 1 ? 1 : .6); i++) {
const b = r() * 6.283, v = r() * 1.9 - .9, s = Math.sqrt(Math.max(0, 1 - v * v)), k = R * (.62 + .46 * r()), nx = Math.cos(b) * s, nz = Math.sin(b) * s, y = cy + v * k * .9; if (y < 6 || nz < -.45) continue;
leaf(X, cx + nx * k, y, cz + nz * k, r() * 6.283, 11 + 9 * r(), (qual > 1 ? 2.6 : 3.8) + 2 * r(), nx * .8 + cx / 420, v * .7 + .25, (.40 + .60 * sstep(20, top * .85, y)) * (.55 + .50 * r()) * (.80 + .22 * nz)); } } }
T.cali = dataTex(d, w, h, { clamp: 1 }); T.cali.anisotropy = 2;
}
function dalTex() {
const w = 512, h = 256, d = new Uint8Array(w * h * 4), r = rng(717); for (let i = 0; i < w * h; i++) { d[i * 4] = d[i * 4 + 1] = 128; d[i * 4 + 2] = 120; }
const put = (X, x, y, nx, ny, sh) => { x |= 0; y |= 0; if (x < 1 || y < 1 || x > 254 || y > 254) return; const k = (y * w + X * 256 + x) * 4; d[k] = 127.5 + nx * 120; d[k + 1] = 127.5 + ny * 120; d[k + 2] = clamp(sh, 0, 1) * 255; d[k + 3] = 255; };
const leaf = (x, y, a, L, b, sh, tx, ty) => { const c = Math.cos(a), q = Math.sin(a); for (let u = 0; u < L; u += .5) { const m = b * Math.pow(Math.sin(Math.pow(u / L, .8) * 3.1), .8); for (let v = -m; v <= m; v += .5) put(0, x + c * u - q * v, y + q * u + c * v, tx + (v > 0 ? -.35 : .35) * -q, ty + (v > 0 ? -.35 : .35) * c, sh * (.80 + .20 * Math.abs(v) / (m + .1)) * (Math.abs(v) < .4 ? 1.18 : 1)); } };
const dal = (x, y, a, L, dep, f) => { let c = a; for (let u = 0; u < L; u += .7) { c += (r() - .5) * .09; x += Math.cos(c) * .7; y += Math.sin(c) * .7; for (let b = -dep; b <= dep; b++) put(0, x + b * .5, y, 0, 0, .22); if (r() < .27) leaf(x, y, c + (r() < .5 ? -1 : 1) * (.5 + r() * .7), 8 + 6.5 * r(), 2.5 + 1.6 * r(), (.42 + .58 * r()) * f, (r() - .5) * 1.1, (r() - .5) * 1.1); if (dep > 0 && r() < .055) dal(x, y, c + (r() < .5 ? -1 : 1) * (.4 + .6 * r()), L * .5, dep - 1, f); } leaf(x, y, c, 11, 3.4, f, 0, 0); };
for (let i = 0; i < 17; i++) dal(128 + (r() - .5) * 34, 128 + (r() - .5) * 34, i / 17 * 12.566 + r() * .5, 34 + 44 * r(), 2, .62 + .38 * i / 17);
const ign = (x, y, a, L, f) => { const c = Math.cos(a), q = Math.sin(a); for (let u = 0; u < L; u += .6) { const X = x + c * u, Y = y + q * u + u * u * .0016; put(1, X, Y, 0, 0, .25); for (let k = 0; k < 2; k++) { const s = k ? 1 : -1, n = a + s * (.75 + r() * .5), l = (7 + 8 * r()) * (1 - .45 * u / L); const sh = f * (.45 + .55 * r()); for (let v = 0; v < l; v += .6) put(1, X + Math.cos(n) * v, Y + Math.sin(n) * v, Math.cos(n) * .4, Math.sin(n) * .4, sh * (.75 + .4 * v / l)); } } };
for (let i = 0; i < 34; i++) ign(128 + (r() - .5) * 26, 40 + 60 * r(), .15 + 2.84 * r(), 70 + 60 * r(), .6 + .4 * i / 34); for (let i = 0; i < 16; i++) ign(128, 110 + 40 * r(), i / 16 * 6.283, 70 + 45 * r(), .75 + .25 * i / 16);
T.dal = dataTex(d, w, h, { clamp: 1 }); T.dal.anisotropy = 2;
}
function yakinTex(n) {
const m = n - 1, r = rng(6161), O = {};
const cik = (H, S, k, amp) => { // height + shade -> picture; the slope is stretched so that it fills the bytes
const d = new Uint8Array(n * n * 4); let av = 0; for (let i = 0; i < n * n; i++) av += S[i]; av /= n * n;
for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) {
const gx = H[j * n + ((e + 1) & m)] - H[j * n + ((e - 1) & m)], gz = H[((j + 1) & m) * n + e] - H[((j - 1) & m) * n + e];
d[i * 4] = B8(.5 - gx * k); d[i * 4 + 1] = B8(.5 - gz * k); d[i * 4 + 2] = B8(H[i]); d[i * 4 + 3] = B8(.5 + (S[i] - av) * amp);
} return d; };
{ // grass: tufts, every blade a bent stroke that rises and falls over again
const H = new Float32Array(n * n), S = new Float32Array(n * n).fill(.12), lo = fbm(n, 6, 4, 611, 0, .55); for (let i = 0; i < n * n; i++) H[i] = lo[i] * .22;
const K = []; for (let i = 0; i < 230; i++) K.push([r() * n, r() * n, r(), r() * 6.283]);
for (let q = 0; q < 12500; q++) {
const c = K[q % 230], fr = q % 5 === 0, a = fr ? r() * 6.283 : c[3] + (r() - .5) * 5.2, d = r() * r() * 26, L = (16 + 34 * r()) * (.7 + .6 * c[2]), w = 1 + (r() < .35 ? 1 : 0), top = .45 + .55 * r(), li = .30 + .70 * r() * (.55 + .45 * c[2]), be = (r() - .5) * .07;
let x = fr ? r() * n : c[0] + Math.cos(r() * 6.283) * d, y = fr ? r() * n : c[1] + Math.sin(r() * 6.283) * d, u = Math.cos(a), v = Math.sin(a);
for (let t = 0; t < L; t++) {
const f = t / L, h = top * Math.sin(Math.min(1, .12 + f * 1.05) * 2.5) + .05, ww = f > .75 ? 1 : w + 1;
for (let b = 0; b < ww; b++) { const i = (((y + u * b) | 0) & m) * n + (((x - v * b) | 0) & m); if (h >= H[i]) { H[i] = h; S[i] = li * (.35 + .75 * f) * (b === ww - 1 ? .72 : 1); } }
const u2 = u - v * be; v += u * be; u = u2; x += u; y += v;
}
}
O.cim = cik(H, S, 1.0, 1.25);
}
{ // earth: lumps and crumbs, a few stones, hair cracks, bits of straw
const H = new Float32Array(n * n), S = new Float32Array(n * n), a = fbm(n, 5, 6, 621, 0, .58), b = fbm(n, 40, 3, 623, 0, .6), c = fbm(n, 9, 4, 627, 1, .5);
for (let i = 0; i < n * n; i++) { H[i] = .10 + .42 * a[i] + .16 * b[i] - .10 * sstep(.86, .97, c[i]); S[i] = .34 + .32 * a[i] + .26 * b[i] - .16 * sstep(.86, .97, c[i]); }
const lump = (x, y, R, h, tone, hard) => { const q = Math.ceil(R * 1.3), an = r() * 3.14, ca = Math.cos(an), sa = Math.sin(an), as = .62 + .38 * r(); for (let j = -q; j <= q; j++) for (let e = -q; e <= q; e++) { const X = (e * ca + j * sa) / R, Y = (-e * sa + j * ca) / (R * as), z = 1 - (hard ? Math.pow(Math.abs(X), 2.6) + Math.pow(Math.abs(Y), 2.6) : X * X + Y * Y); if (z <= 0) continue; const i = ((y + j) & m) * n + ((x + e) & m), v = .16 + .30 * a[i] + h * Math.sqrt(z); if (v > H[i]) { H[i] = v; S[i] = tone * (.80 + .3 * b[i]); } } };
for (let q = 0; q < 5200; q++) lump((r() * n) | 0, (r() * n) | 0, .8 + 3.4 * r() ** 3, .10 + .16 * r(), .36 + .34 * r(), 0);
for (let q = 0; q < 260; q++) lump((r() * n) | 0, (r() * n) | 0, 1.8 + 7 * r() ** 4, .2 + .26 * r(), .72 + .35 * r(), 1);
for (let q = 0; q < 620; q++) { let x = r() * n, y = r() * n; const an = r() * 6.283, L = 5 + 15 * r(), v = .75 + .4 * r(); for (let t = 0; t < L; t++) { const i = ((y | 0) & m) * n + ((x | 0) & m); H[i] = Math.max(H[i], .42 + .1 * a[i]); S[i] = v; x += Math.cos(an); y += Math.sin(an); } }
O.toprak = cik(H, S, 1.5, 1.15);
}
{ // gravel: thrown in from large to small, each lies where there is room; sharp edges, every stone its own shade
const H = new Float32Array(n * n), S = new Float32Array(n * n), a = fbm(n, 30, 4, 631, 0, .6); for (let i = 0; i < n * n; i++) { H[i] = .12 * a[i]; S[i] = .40 + .26 * a[i]; }
for (let q = 0; q < 11000; q++) {
const f = q / 11000, R = Math.pow(1 - f, 4) * 6.5 * (.5 + .7 * r()) + 1.5 + 1.7 * r(), x = (r() * n) | 0, y = (r() * n) | 0, i0 = y * n + x; if (H[i0] > .30 && r() < .93) continue;
const an = r() * 3.14, ca = Math.cos(an), sa = Math.sin(an), as = .55 + .45 * r(), e1 = r() * 6.283, h = .22 + .055 * R + .10 * r(), tone = r() < .10 ? 1 : .42 + .40 * r(), tx = (r() - .5) * .5, ty = (r() - .5) * .5, Q = Math.ceil(R * 1.25);
for (let j = -Q; j <= Q; j++) for (let e = -Q; e <= Q; e++) { const X = (e * ca + j * sa) / R, Y = (-e * sa + j * ca) / (R * as), t = Math.atan2(Y, X), z = 1 - Math.hypot(X, Y) * (1 + .13 * Math.cos(3 * t + e1) + .09 * Math.cos(5 * t - e1 * 2)); if (z <= 0) continue;
const i = ((y + j) & m) * n + ((x + e) & m), v = h * Math.min(1, z * 3.2) * (1 + tx * X + ty * Y); if (v > H[i]) { H[i] = v; S[i] = tone * (.72 + .36 * a[i]) * (.74 + .26 * Math.min(1, z * 4)); } }
}
O.cakil = cik(H, S, 1.5, 1.2);
}
return O;
}
function digTex() { const c = document.createElement('canvas'); c.width = 640; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = 'bold 66px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 10; i++) g.fillText(i, i * 64 + 32, 36); T.dig = canTex(c); T.dig.wrapS = T.dig.wrapT = THREE.ClampToEdgeWrapping; if (V.renderer && !V.renderer.capabilities.isWebGL2) { T.dig.generateMipmaps = false; T.dig.minFilter = THREE.LinearFilter; } /* 640 points are no power of two */ }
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
uSky: { value: null }, uSunH: { value: new THREE.Vector2(1, 0) }, uSun: { value: v3(0, 1, 0) }, uSunC: { value: c3() }, uSunR: { value: c3() }, uSkyK: { value: 1 }, uSkT: { value: v3(.90, 1, 1.03) }, uElH: { value: 0 }, uAmb: { value: c3() }, uNig: { value: c3() },
uHz: { value: new THREE.Vector4() }, uCY: { value: 0 }, uIn: { value: 0 }, uInC: { value: c3(1, 1, 1) }, uOvc: { value: 0 }, uKrI: { value: 0 }, uOvcC: { value: c3() }, uLay: { value: new THREE.Vector3(1e6, 1e6, 0) }, uGl: { value: 0 },
uFl: { value: new THREE.Vector4(0, 0, 0, 0) },
uLm: { value: [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)] }, uLmC: { value: [v3(0, 0, 0), v3(0, 0, 0)] }, // lamps of the effects: motors and explosions (FX writes them)
uMs: { value: 0 },                               // samples of the picture: more than one = leaves and grass get soft edges from them
uUl: { value: 0 },                               // 1 = Ultra in full: finer clouds, ground and water. A number and no new shader, so the step can change in the middle of a battle
uT: { value: 0 }, uOW: { value: new THREE.Vector2() }, uDi: { value: 0 }, uEnd: { value: 250000 }, uFg: { value: 0 }, uMoon: { value: v3(0, 1, 0) }, uMoonC: { value: c3() }, uRag: { value: new THREE.Vector4(0, 0, 90, 0) }, uSunT: { value: v3(0, 1, 0) }
};
const ATMO = `
#ifndef PI
#define PI 3.14159265
#endif
uniform sampler2D uSky; uniform vec2 uSunH; uniform vec3 uSun, uSunC, uAmb, uNig, uInC, uOvcC, uLay; uniform vec3 uSkT, uSunT; uniform vec4 uRag; uniform float uUl, uSkyK, uElH, uCY, uIn, uOvc, uGl, uT, uDi; uniform vec4 uHz, uFl; uniform float uEnd, uFg; uniform vec2 uOW;
float sat(float x){ return clamp(x, 0., 1.); }
vec3 lin(vec3 c){ return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec3 skyL(vec3 d){                                   // clear sky radiance from the look-up
float el = asin(clamp(d.y, -1., 1.)), h = length(d.xz) + 1e-5, a = acos(clamp(dot(d.xz, uSunH) / h, -1., 1.));
vec2 t = vec2((a / PI * 63. + .5) / 64., (sqrt(sat((max(el, uElH + .005) - uElH) / (1.5707963 - uElH))) * 47. + .5) / 48.);
vec3 c = texture2D(uSky, t).rgb;
#ifndef HALFSKY
c = c * c * 2.;
#endif
float lo = smoothstep(.30, .05, uSunT.y) * smoothstep(-.10, .0, uSunT.y); if (lo > 0.) { float t2 = .5 - .5 * dot(d.xz, uSunH) / h * (h / sqrt(h * h + .04)); c *= mix(vec3(1.), mix(vec3(1.10, 1., .88), vec3(.50, .66, .96), smoothstep(.15, .85, t2)), lo); }
return c * uSkyK * uSkT + uNig * (.55 + .9 * exp(-max(d.y, 0.) * 5.));
}
uniform float uKrI;                                  // snow on the ground throws the light of the deck back
vec3 ovcL(vec3 d){ float h = sat(1. - abs(d.y) * 3.2); return uOvcC * mix(vec3(.76, .82, .89), vec3(1.10, 1.13, 1.08), h * h); }
vec3 skyF(vec3 d){ return uOvc < .001 ? skyL(d) : uOvc > .999 ? ovcL(d) : mix(skyL(d), ovcL(d), uOvc); }
float lowF(float y){ float w = uHz.y, e = clamp(y - uHz.w, 0., w); return min(y, uHz.w) + e - e * e / (2. * w); }
vec3 lowC(vec3 d){ vec3 h = vec3(d.x, max(d.y, .02), d.z); float s = max(dot(d, uSun), 0.); if (uOvc > .999) return uOvcC * mix(mix(vec3(.50, .60, .72), vec3(.90, .945, .985), uKrI), vec3(.92, .97, 1.), smoothstep(-.20, .02, d.y)); return mix(mix(skyL(h) * .55 + uAmb * .55 + uSunC * .10 * smoothstep(-.02, .07, uSun.y) * (1. + 2. * s * s * s * s), uInC, uFg), uOvcC * mix(mix(vec3(.50, .60, .72), vec3(.90, .945, .985), uKrI), vec3(.92, .97, 1.), smoothstep(-.20, .02, d.y)), uOvc); }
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
float r = abs(dy) < 60. ? (a0 + a1) * .5 : 1500. * (a0 - a1) / dy, ra = abs(dy) < 200. ? .5 * (exp(-uCY / 8000.) + exp(-y1 / 8000.)) : 8000. * (exp(-max(uCY, 0.) / 8000.) - exp(-max(y1, 0.) / 8000.)) / dy;
vec3 Te = exp(-D * (vec3(5.8e-6, 13.5e-6, 33.1e-6) * .55 * ra + uHz.x * r));
Te *= 1. - smoothstep(uEnd * .62, uEnd, D / (1. + uCY * 5e-5));
float sg = max(dot(d.xz, uSunH) / (length(d.xz) + 1e-4), 0.); sg *= sg; sg *= sg * (1. - smoothstep(.02, .16, uSun.y)) * smoothstep(.005, -.12, d.y - sin(uElH));
vec3 sf = skyF(normalize(vec3(d.x, max(d.y, sin(uElH)), d.z))) * mix(vec3(1.), vec3(.62, .70, .80), sg); if (uKrI > 0.) sf = mix(sf, vec3(dot(sf, vec3(.3, .59, .11))) * vec3(1.02, 1.05, 1.10), .85 * uKrI * smoothstep(.02, -.15, d.y));
c = c * Te + sf * (1. - Te);
float rl = abs(dy) < 4. ? (lowF(y1 + 2.) - lowF(y1 - 2.)) * .25 : (lowF(y1) - lowF(uCY)) / dy, T = exp(-uHz.z * rl * D);
if (T < .9998) c = c * T + lowC(d) * puf(d) * (1. - T);
if (uRag.x > .01 && D > 260.) { float hz = (y1 - uRag.y) / uRag.z, hk = exp(-hz * hz); if (hk > .06) { vec2 rp = d.xz * D + uOW + uT * vec2(5., 2.); float n = pufN(rp / 1024., 64.) * .50 + pufN(rp / 256. + y1 / 210., 256.) * .32;
#if defined(QL) && QL > 1
n += pufN(rp / 64. + y1 / 70., 1024.) * .18;
#else
n += .09;
#endif
c = mix(c, uOvcC * vec3(.93, .97, 1.), uRag.x * (hk - .06) * 1.06 * smoothstep(.46, .74, n) * smoothstep(260., 1100., D)); } }
T = exp(-uIn * D); return c * T + uInC * (1. - T);
}
uniform float uMs;
float kenar(float a, float e){
#if __VERSION__ >= 300
if (uMs > 1.5) { float k = clamp((a - e) / max(fwidth(a), .03) + .5, 0., 1.); if (k < .05) discard; return k; }
#endif
if (a < e) discard; return 1.; }
void finish(vec3 c, float a){ gl_FragColor = vec4(c, a);
#include <tonemapping_fragment>
#include <encodings_fragment>
#ifdef TONE_MAPPING
gl_FragColor.rgb += (hash2(gl_FragCoord.xy + uDi) - .5) / 255.;
#endif
}
`;
const VCOM = `
varying vec3 vP;
float curve(vec2 h){ float d = max(0., length(h) - 30000.); return d * d / 12742000.; }
`;
const mat = (vs, fs, uni, o = {}) => { const m = keep(new THREE.ShaderMaterial(Object.assign({ vertexShader: VCOM + vs, fragmentShader: 'varying vec3 vP;\n' + ATMO + fs, uniforms: Object.assign({}, U, uni), fog: false }, o))); m.defines = Object.assign({ QL: qual, NGO: [5, 9, 13][qual] }, m.defines, SKY.half ? { HALFSKY: 1 } : {}); return m; };
const PLAN = (() => {
const D1 = [Math.cos(.31 + .70), Math.sin(.31 + .70)], D2 = [Math.cos(.31 - .62), Math.sin(.31 - .62)]; let son = null;
const kent = (x, z) => { if (son && Math.hypot(x - son.x, z - son.z) < son.r * 1.35) return son; for (const t of GEO.towns) if (t.big >= .7 && Math.hypot(x - t.x, z - t.z) < t.r * 1.35) return son = t; return null; };
const tip = (A, B) => { const k = mod(A * A * 5 + B * B * 3 + A * B * 11 + A * 3 + B * 7, 13); return k < 5 ? 1 : k < 8 ? 2 : 0; };
return { D1, D2, kent, tip,
yok: (yon, s, j) => { if (yon) { const a = mod(s, 5); return (a === 1 || a === 3) && tip(Math.floor(s / 5), Math.floor(j / 6)) === 2; } return mod(s, 2) === 1 && tip(Math.floor(j / 5), Math.floor(s / 6)) === 1; },
cad: (yon, s) => yon ? mod(s, 5) === 0 : mod(s, 6) === 0, bul: (yon, s) => yon ? mod(s, 10) === 0 : mod(s, 12) === 0,
pay: (yon, s) => yon ? mod(s, 5) ? 0 : mod(s, 10) ? 7.5 : 24 : mod(s, 6) ? 0 : mod(s, 12) ? 7 : 23,
ana: (t, x, z) => { x -= t.x; z -= t.z; const l = Math.hypot(x, z), R = t.r * 1.35; let d = Math.abs(l - R * .34); if (l < R * .70) d = Math.min(d, Math.abs(x * D1[1] - z * D1[0]), Math.abs(x * D2[1] - z * D2[0])); return Math.min(d, Math.max(0, l - 46)); }
};
})();
const PLANG = `
float tipK(vec2 A){ return floor(mod(A.x * A.x * 5. + A.y * A.y * 3. + A.x * A.y * 11. + A.x * 3. + A.y * 7. + .5, 13.)); }
const vec2 AN1 = vec2(${PLAN.D1.map(n => n.toFixed(6)).join()}), AN2 = vec2(${PLAN.D2.map(n => n.toFixed(6)).join()});
vec2 anaYol(vec2 p, float R){ float l = length(p); vec2 o = vec2(abs(l - R * .34), atan(p.y, p.x) * R * .34); if (l < R * .70) { float a = abs(p.x * AN1.y - p.y * AN1.x), b = abs(p.x * AN2.y - p.y * AN2.x); if (a < o.x) o = vec2(a, dot(p, AN1)); if (b < o.x) o = vec2(b, dot(p, AN2)); } float m = abs(l - 46.); if (m < o.x || l < 46.) o = vec2(m, atan(p.y, p.x) * 46.); return o; }
`;
const UT = { uEnvC: { value: null }, uEnvE: { value: 0 }, uEnvM: { value: 0 }, uWn: { value: new THREE.Vector2(1, 0) }, tReg: { value: null }, tNoi: { value: null }, tFld: { value: null }, tFo: { value: null }, tFl2: { value: null }, tFl3: { value: null }, tDet: { value: null }, tSeh: { value: null }, uTR: { value: 7000 }, tCov: { value: null }, tWav: { value: null }, uPix: { value: .002 }, uNight: { value: 0 }, uWet: { value: 0 }, uWind: { value: 5 }, uSnowK: { value: 0 }, uWO: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, uOG: { value: new THREE.Vector2() }, uCS: { value: new THREE.Vector4(0, 0, 2, 0) }, uCSh: { value: 1500 }, uTuz: { value: v3() }, uKar3: { value: v3(0, 0, 0) }, uSnowY: { value: 0 }, tUc: { value: null }, uYol: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(1e6, 0, 1, 0)) }, uYl: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector2()) }, uKo: { value: v3(0, 0, -1) }, uMv: { value: v3() }, uUs: { value: new THREE.Vector4(0, 0, 1, 0) }, uUd: { value: new THREE.Vector2(1, 0) }, uSon: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(1e6, 0, 0, 0)) } };
const LITG = `
uniform vec4 uLm[2]; uniform vec3 uLmC[2];
vec3 lambaF(vec3 p, vec3 n){ vec3 s = vec3(0.); for (int i = 0; i < 2; i++) { if (uLmC[i].r + uLmC[i].g + uLmC[i].b < 1e-5) continue; vec3 r = uLm[i].xyz - p; float d2 = dot(r, r), a = 1. / (1. + d2 * uLm[i].w); s += uLmC[i] * mix(vec3(1.1, .62, .30), vec3(1.), a) * a * (.18 + .82 * max(dot(n, r) / sqrt(d2 + 4.), 0.)); } return s; }
uniform sampler2D tCov; uniform vec4 uCS; uniform float uCSh;
float cloudSh(vec3 p){ if (uCS.w < .01 || p.y > uCSh) return 1.; vec2 q = p.xz + uSun.xz * (uCSh - p.y) / max(uSun.y, .12) + uCS.xy; return 1. - uCS.w * smoothstep(uCS.z + .012, uCS.z + .11, texture2D(tCov, q / 65536.).r); }
vec3 lit(vec3 alb, vec3 n, vec3 p, float yy, float sh, out float sunV){
float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)), cs = cloudSh(vec3(p.x, yy, p.z)); sunV = cs * sh * (1. - .97 * oc);
vec3 amb = mix(uAmb * (1. + .25 * (1. - cs)), uOvcC * 1.05, oc); amb = mix(amb, vec3(dot(amb, vec3(.30, .59, .11))) * vec3(1.03, 1., .96), .38) * (1. + .14 * (1. - smoothstep(.04, .28, uSun.y)) * (1. - oc)); float ndl = max(dot(n, uSun), 0.) * smoothstep(-.02, .06, uSun.y);
float nk = sat(uNig.b * 26.); amb = mix(amb, vec3(dot(amb, vec3(.30, .59, .11))) * vec3(.98, 1.01, 1.07), .80 * nk) * (1. + .30 * nk);                       // at night the ground is grey, not ink
vec3 gs = mix(uSunC, vec3(dot(uSunC, vec3(.30, .59, .11))), max(.20 * (1. - smoothstep(.06, .34, uSun.y)), .50 * nk));                       // a low sun colours the clouds more than the ground
return alb * (gs * ndl * sunV + amb * (.62 + .38 * n.y) + gs * .10 * sunV * max(uSun.y, 0.) + gs * .12 * sunV * smoothstep(-.02, .06, uSun.y) * (1. - uSun.y) * (1. - uSun.y) + (uFl.w > 0. ? vec3(.75, .8, 1.) * uFl.w * exp(-length(p - uFl.xyz) / 9000.) * .5 : vec3(0.)) + lambaF(p, n));
}
`;
const HU = { uHA: { value: null }, uHB: { value: null }, uHC: { value: null }, uHD: { value: null }, uBA: { value: null }, uBB: { value: null }, uHo: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uHt: { value: v3(8, 16, 32) }, uHq: { value: new THREE.Vector4() }, uXh: { value: new THREE.Vector2(400, 64) }, uHh: { value: v3(1, 1, 1) } };
const YERH = `
uniform sampler2D uHA, uHB, uHC, uBA, uBB; uniform vec4 uHo[3]; uniform vec3 uHt, uHh;
float dhV(vec4 a){ return (a.r * 65280. + a.g * 255.) * ${(4080 / 65535).toFixed(9)} - 80.; }
float yerH(vec2 p){ float e = max(abs(p.x), abs(p.y)), a = e / uHh.x, b = e / uHh.y; vec2 q = (p - uHo[1].zw) / (uHt.y * 256.) + uHo[1].xy; if (a < .985) { float h = dhV(texture2D(uHA, (p - uHo[0].zw) / (uHt.x * 256.) + uHo[0].xy)), m = smoothstep(.66, .985, a); return m > 0. ? mix(h, dhV(texture2D(uHB, q)), m) : h; } float c = dhV(texture2D(uHC, (p - uHo[2].zw) / (uHt.z * 256.) + uHo[2].xy)); return b < .985 ? mix(dhV(texture2D(uHB, q)), c, smoothstep(.66, .985, b)) : c; }
float yerU(vec2 p, vec2 h, float y){ float l = (yerH(p + h * 1100.) - y) / 1100.; vec2 q = p + h * 2500.; if (max(abs(q.x), abs(q.y)) < uHt.z * 122.) l = max(l, (yerH(q) - y) / 2500.); return l; }
vec4 yerB(vec2 p){ return max(abs(p.x), abs(p.y)) < uHh.x * .97 ? texture2D(uBA, (p - uHo[0].zw) / (uHt.x * 256.) + uHo[0].xy) : texture2D(uBB, (p - uHo[1].zw) / (uHt.y * 256.) + uHo[1].xy); }
`;
const SONUK = 'uniform vec4 uSon[6]; float sonuk(vec2 b, float k){ vec2 q = floor((b + .5) / vec2(5., 6.)); float a = fract(dot(mod(q, 64.), vec2(.7549, .5698)) + .13), c = fract(dot(mod(b, 128.), vec2(.7549, .5698)) + .41); float s = 1.; for (int i = 0; i < 6; i++) s = min(s, step(uSon[i].z * (.72 + .42 * c), length((b + .5 - uSon[i].xy) * vec2(96., 78.)))); return s * (1. - smoothstep(0., .035, k * 1.04 - .03 - .62 * a - .36 * c)); }'; /* uSon: quarters that lost their light after a hit: block, block, metres */
const GU = { tGol: { value: null }, uGM: { value: new THREE.Matrix4() }, uGo: { value: new THREE.Vector4(0, 0, 0, 0) }, uCam: { value: v3() }, /* finer shadow picture, more points for the same softness */ uGk: { value: 1 } };
const GOL = `
#define GOLGE 1
uniform sampler2D tGol; uniform float uGk; uniform mat4 uGM; uniform vec4 uGo; uniform vec3 uCam;
float gd(vec2 u){ return dot(texture2D(tGol, u), vec4(255. / 256. / 16777216., 255. / 256. / 65536., 255. / 256. / 256., 255. / 256.)); }
float golge(vec3 p){ if (uGo.x < .01) return 1.; vec4 q = uGM * vec4(p + uCam, 1.); vec3 u = q.xyz / q.w; vec2 e = abs(u.xy - .5); float m = max(e.x, e.y); if (m > .495 || u.z > 1. || u.z < 0.) return 1.; float b = uGo.z, an = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, bl = 0., n = 0.;
for (int i = 0; i < 4; i++) { float a = an + float(i) * 1.571; float d = gd(u.xy + vec2(cos(a), sin(a)) * uGo.y * 9. * uGk); if (d < u.z - b) { bl += u.z - d; n += 1.; } }
float d0 = gd(u.xy); if (d0 < u.z - b) { bl += u.z - d0; n += 1.; } if (n < .5) return 1.; float w = clamp(bl / n * uGo.w, 1.2, 16. * uGk) * uGo.y, s = 0.; for (int i = 0; i < NGO; i++) { float k = float(i), a = an + k * 2.39996; s += step(u.z - b, gd(u.xy + vec2(cos(a), sin(a)) * w * sqrt((k + .5) / float(NGO)))); }
return mix(1., s / float(NGO), uGo.x * (1. - smoothstep(.42, .495, m))); }
`;
const ZEM = (() => {
const UZ = { tZem: { value: null }, uZ: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] } }, A = [{ m: .3, x: 1e9, z: 0, d: 1 }, { m: 3, x: 1e9, z: 0, d: 1 }], iz = [], ped = new Map(), son = new Map(); let N = 0, tex = null, cv = null, g = null, src = null, clk = 0, sites = null, izD = false, PX = 1e9, PZ = 0, acl = 0; const pt = new THREE.Vector2();
function size() { const n = qual > 1 ? 1024 : 512; if (n === N) return; N = n; A[0].m = n > 512 ? .3 : .5; A[1].m = n > 512 ? 3 : 6; const d = new Uint8Array(n * n * 8); for (let i = 3; i < d.length; i += 4) d[i] = 255; if (tex) tex.dispose(); tex = new THREE.DataTexture(d, n, n * 2, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true; UZ.tZem.value = tex; cv = document.createElement('canvas'); cv.width = cv.height = n; g = cv.getContext('2d', { willReadFrequently: false }); src = { image: cv, isTexture: true }; A[0].x = A[1].x = 1e9; UZ.uZ.value[0].z = UZ.uZ.value[1].z = 0; }
const list = () => { if (!sites) { sites = []; for (const k in YER) { const y = YER[k]; if (y.k === 'mevzi' || y.k === 'saklak') sites.push({ x: y.x, z: y.z, h: (y.hdg || y.yon || hash(sites.length, 4) * 360) * D2R, k: y.k === 'mevzi' ? 1 : 0, s: sites.length }); } for (const t of GEO.tali) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of t) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } t.kutu = [x0, x1, z0, z1]; } } return sites; };
const KARE = []; for (const a of [-120, 0, 120]) for (const b of [-120, 0, 120]) KARE.push([a, b]); const SAHA = { rafineri: KARE, santral: KARE, sam: [[0, 0]], fuze: [[0, 0]], radar: [[0, 0]], petrol: [[0, 0], [-120, 0], [160, 0], [160, 120], [0, -120], [-120, -120]], depo: [[-60, 0], [60, 0], [-20, 150], [180, 130], [-190, 20]], komuta: [[40, 0], [-80, 0], [40, -120], [-80, -120], [80, 100]] };
let slab = null; const slabs = () => { if (slab) return slab; slab = []; for (const k in YER) { const y = YER[k]; let L = SAHA[y.k], h = (y.hdg || 0) * D2R; if (y.k === 'liman' && GEO.kiyi[k]) { const o = GEO.kiyi[k].off; h = GEO.kiyi[k].yon * D2R; L = []; for (let i = -2; i < 3; i++) L.push([o - 94, i * 120]); L.push([o - 214, -120], [o - 214, 0], [o - 334, 60]); } if (!L) continue; const s = Math.sin(h), c = -Math.cos(h); slab.push({ x: y.x, z: y.z, h, L: L.map(q => [y.x + s * q[0] - c * q[1], y.z + c * q[0] + s * q[1]]) }); } return slab; };
const saha = (x, z, m) => { for (const q of slabs()) { const X = x - q.x, Z = z - q.z; if (X * X + Z * Z > 6.4e5) continue; const s = Math.sin(q.h), c = Math.cos(q.h); for (const p of q.L) { const a = x - p[0], b = z - p[1]; if (Math.abs(a * c + b * s) < 60 + m && Math.abs(-a * s + b * c) < 60 + m) return true; } } return false; };
const col = (r, q, b, a) => 'rgba(' + r + ',' + q + ',' + b + ',' + a + ')';
function spot(x, y, r, R, G, B, in0 = .55) { const q = g.createRadialGradient(x, y, r * in0, x, y, r); q.addColorStop(0, col(R, G, B, 1)); q.addColorStop(1, col(0, 0, 0, 1)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
const line = (p, ox, oz, s, H, off, w, c) => { g.strokeStyle = c; g.lineWidth = Math.max(w * s, 1); g.beginPath(); for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (p[i][0] - (b[1] - a[1]) / l * off - ox) * s + H, y = (p[i][1] + (b[0] - a[0]) / l * off - oz) * s + H; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); };
function izle(q, L, H) { const s = 1 / L.m, x0 = (q[0] - L.x) * s + H, y0 = (q[1] - L.z) * s + H, x1 = (q[2] - L.x) * s + H, y1 = (q[3] - L.z) * s + H; if (Math.max(x0, x1) < -9 || Math.min(x0, x1) > N + 9 || Math.max(y0, y1) < -9 || Math.min(y0, y1) > N + 9) return; const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * q[4] * s, ny = (x1 - x0) / l * q[4] * s; g.lineWidth = Math.max(1, .55 * s); g.strokeStyle = col(0, L.m < 1 ? 215 : 120, 0, 1); g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.moveTo(x0 - nx, y0 - ny); g.lineTo(x1 - nx, y1 - ny); g.stroke(); }
function yama(q, L, H) { const s = 1 / L.m, x = (q.x - L.x) * s + H, y = (q.z - L.z) * s + H, bu = q.l > 6 ? 1 : 0, r = (q.l * .5 + 5 + bu * 4) * s; if (x < -r || x > N + r || y < -r || y > N + r) return; g.save(); g.translate(x, y); g.rotate(q.h); g.scale(clamp((q.w + 7 + bu * 8) / (q.l + 10 + bu * 8), .3, 1), 1); spot(0, 0, r, 105 + bu * 25, 95, 0, bu ? .72 : .5); g.restore(); if (L.m < 1) { g.save(); g.translate(x, y); g.rotate(q.h); for (let i = 0; i < 4; i++) spot((hash(q.s, i) - .5) * q.w * .7 * s, (hash(q.s, i + 9) - .5) * q.l * .7 * s, (.3 + hash(q.s, i + 20) * .7) * s, 90, 70, 190, .2); g.restore(); } }
function draw(i, ex, ez) {
const L = A[i], H = N / 2, st = i ? 60 : 6; L.x = Math.round(ex / st) * st; L.z = Math.round(ez / st) * st; L.d = 0; const s = 1 / L.m, R = H * L.m, X = v => (v - L.x) * s + H, Z = v => (v - L.z) * s + H; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighten'; g.lineCap = g.lineJoin = 'round';
for (const t of (list(), GEO.tali)) { const k = t.kutu; if (k[0] > L.x + R + 8 || k[1] < L.x - R - 8 || k[2] > L.z + R + 8 || k[3] < L.z - R - 8) continue; if (i) line(t, L.x, L.z, s, H, 0, 4.4, col(50, 190, 0, 1)); else { line(t, L.x, L.z, s, H, 0, 5.2, col(26, 34, 0, 1)); line(t, L.x, L.z, s, H, 0, 3.4, col(46, 76, 0, 1)); line(t, L.x, L.z, s, H, .95, .66, col(60, 235, 0, 1)); line(t, L.x, L.z, s, H, -.95, .66, col(60, 235, 0, 1)); } }
for (const q of sites) { if (Math.abs(q.x - L.x) > R + 130 || Math.abs(q.z - L.z) > R + 130) continue; const h = (a, b) => hash(q.s * 31 + a, b + 5);
if (q.k) { const n = 7, P0 = []; for (let e = 0; e < n; e++) { const a = q.h + e / n * 2 * PI + (h(e, 1) - .5) * .4, r = 46 + 16 * h(e, 2), x = q.x + Math.sin(a) * r, z = q.z - Math.cos(a) * r; P0.push([x, z]); } for (let e = 0; e < n; e++) for (let w = 0; w < 9; w++) { const a = P0[e], b = P0[(e + 1) % n], t = w / 9, k = 1 + .10 * Math.sin(t * PI); P0['r' + e] = 1; spot(X(q.x + (lerp(a[0], b[0], t) - q.x) * k), Z(q.z + (lerp(a[1], b[1], t) - q.z) * k), (5 + 1.5 * h(e * 9 + w, 3)) * s, 120, 60, 0, .3); }
for (let e = 0; e < n; e++) { spot(X(P0[e][0]), Z(P0[e][1]), (15 + 5 * h(e, 4)) * s, 255, 0, 0, .68); if (e % 2 === 0) for (let w = 0; w < 6; w++) spot(X(lerp(q.x, P0[e][0], w / 6)), Z(lerp(q.z, P0[e][1], w / 6)), 5 * s, 130, 50, 0, .3); } spot(X(q.x), Z(q.z), 21 * s, 255, 0, 0, .7); }
else { for (let e = 0; e < 3; e++) spot(X(q.x + (h(e, 1) - .5) * 40), Z(q.z + (h(e, 2) - .5) * 40), (10 + 4 * h(e, 3)) * s, 120, 110, 0, .4); } }
for (const q of slabs()) { if (Math.abs(q.x - L.x) > R + 700 || Math.abs(q.z - L.z) > R + 700) continue; for (const p of q.L) { g.save(); g.translate(X(p[0]), Z(p[1])); g.rotate(q.h); for (let e = 0; e < 6; e++) { const a = (74 - e * 2.6) * s; g.fillStyle = col(45 + e * 42, 0, 0, 1); g.fillRect(-a, -a, 2 * a, 2 * a); } g.restore(); } }
for (const q of ped.values()) yama(q, L, H); for (const q of iz) izle(q, L, H); up(i);
}
function up(i) { R.copyTextureToTexture(pt.set(0, i * N), src, tex); const L = A[i]; L.up = 1; }
return {
UZ, glsl: `uniform sampler2D tZem; uniform vec4 uZ[2];
vec3 zem(vec2 p){ vec2 q = (p - uZ[0].xy) * uZ[0].z; float e = max(abs(q.x), abs(q.y)); vec3 a = vec3(0.); if (uZ[0].z <= 0.) e = 1.; if (e < .496) { a = texture2D(tZem, vec2(q.x + .5, (q.y + .5) * .5)).rgb; if (e < .44) return a; } q = (p - uZ[1].xy) * uZ[1].z; if (uZ[1].z <= 0. || max(abs(q.x), abs(q.y)) > .496) return a; return mix(a, texture2D(tZem, vec2(q.x + .5, (q.y + 1.5) * .5)).rgb, smoothstep(.44, .49, e)); }
`,
init() { size(); }, size, saha,
ped(id, x, z, h, l, w) { const o = ped.get(id); if (o && Math.abs(o.x - x) + Math.abs(o.z - z) < 1.5) return; if (ped.size > 400) ped.delete(ped.keys().next().value); ped.set(id + '@' + Math.round(x) + ',' + Math.round(z), { x, z, h, l, w, s: Math.round(x * 7 + z) }); izD = true; },
iz(x0, z0, x1, z1, w = 1) { iz.push([x0, z0, x1, z1, w]); if (iz.length > 2200) iz.splice(0, 300); izD = true; }, clear() { iz.length = 0; ped.clear(); son.clear(); A[0].d = A[1].d = 1; },
update(dt, ex, ey, ez, agl, snap) {
const zip = Math.hypot(ex - PX, ez - PZ) > 120 || snap; PX = ex; PZ = ez; acl = zip ? 1.6 : acl - Math.max(dt, .012);
if (zip && agl < 900 && typeof MEVZI !== 'undefined' && MEVZI.onden) MEVZI.onden(ex, ez);
if (acl > 0 && izD) clk = 9;
const o = V.org; clk += dt; if (typeof W !== 'undefined' && W.list && (clk > .22 || snap)) { clk = 0; for (const e of W.list) { if (e.k !== 'kara' || !e.alive) continue; const q = son.get(e.id), t = typeof ARAC !== 'undefined' && ARAC.TIP && ARAC.TIP[e.type]; const w = t && t.wid || 2.6, l = t && t.len || 8; if (!q) { const du = !(l < 2.5) && !(e.hiz > .3); son.set(e.id, { x: e.x, z: e.z, n: du ? 4 : 0 }); if (du) this.ped(e.id, e.x, e.z, (e.hdg || 0) * D2R, l, w); continue; } const d = Math.hypot(e.x - q.x, e.z - q.z); if (d > 2.2) { if (d < 40) this.iz(q.x, q.z, e.x, e.z, w * .4); q.x = e.x; q.z = e.z; q.n = 0; } else if (++q.n === 3 && !(l < 2.5) && !(e.hiz > .3)) this.ped(e.id, e.x, e.z, (e.hdg || 0) * D2R, l, w); } if (izD) { izD = false; A[0].d = 1; if (Math.random() < .3 || snap || acl > 0) A[1].d = 1; } }
for (let i = 0; i < 2; i++) { const L = A[i], q = UZ.uZ.value[i], lim = i ? 9000 : 420; if (agl > lim) { q.z = 0; continue; } const far = Math.max(Math.abs(ex - L.x), Math.abs(ez - L.z)); if (far > N * L.m * (i ? .2 : .16) || L.d && (snap || (L.t = (L.t || 0) + dt) > (i ? acl > 0 ? .4 : 1.5 : acl > 0 ? 0 : .3))) { L.t = 0; draw(i, ex, ez); } q.set(L.x - ex, L.z - ez, 1 / (N * L.m), 0); }
}
};
})();
let spd = 0, hizli = false;                        // speed of the camera over the ground, m/s
const YERC = `
uniform sampler2D uHD; uniform vec4 uHq; uniform vec2 uXh;
float blH(sampler2D s, vec2 u){ u = u * 256. - .5; vec2 i = floor(u), f = u - i; i = (i + .5) / 256.; vec2 e = vec2(1. / 256., 0.); return mix(mix(dhV(texture2D(s, i)), dhV(texture2D(s, i + e)), f.x), mix(dhV(texture2D(s, i + e.yx)), dhV(texture2D(s, i + e.xx)), f.x), f.y); }
float yerC(vec2 p, float h){ float e = max(abs(p.x), abs(p.y)), x = smoothstep(uXh.x * .80, uXh.x * .97, e); if (x <= 0.) return h; float a = e / uHh.x, b = e / uHh.y, y; vec2 qc = (p - uHo[2].zw) / (uHt.z * 256.) + uHo[2].xy;
if (a < .985) { y = blH(uHB, (p - uHo[1].zw) / (uHt.y * 256.) + uHo[1].xy); float m = smoothstep(.66, .985, a); if (m > 0.) y = mix(y, blH(uHC, qc), m); }
else { y = b < .985 ? blH(uHC, qc) : 0.; float m = smoothstep(.66, .985, b); if (m > 0.) y = mix(y, blH(uHD, (p - uHq.zw) / (uXh.y * 256.) + uHq.xy), m); }
return mix(h, y, x); }
`;
const TER = (() => {
const NL = 10, T0 = 8, HR = 4080, H0 = -80, S = 24, LV = [], o7 = [0, 0, 0, 0, 0, 0, 0]; let NM = 0, NC = 0, ST = 1, X = null, xf = 0, k1 = -1, WN = 200, IDX = null, pos = null, kLow = NL, nT = 0, nD = 0, pend = 0, stripC = null;
const TVS = `
uniform sampler2D uTA, uTC, uTD; uniform vec2 uOff; uniform vec3 uTz; uniform float uC, uFade, uHalf, uCY, uSt, uSm, uXm; uniform vec4 uTx, uTy; varying float vM, vY; varying vec2 vG;
float dh(vec4 a){ return (a.r * 65280. + a.g * 255.) * ${(HR / 65535).toFixed(9)} + ${H0.toFixed(1)}; }
void main(){
vec2 g = position.xz, p = uOff + g * uC, e = abs(p) / uHalf; vM = max(smoothstep(.66, .985, max(e.x, e.y)), 1. - uFade); vG = g * uSt; float h = uSm > .5 ? dh(texture2D(uTC, uTy.xy + vG / 512.)) : dh(texture2D(uTA, uTx.xy + vG / 256.));
if (vM > 0.) { vec2 o = mod(g, 2.) * uSt; float hc = uSm > .5 ? .5 * (dh(texture2D(uTD, uTz.xy + (vG - o) / uTz.z)) + dh(texture2D(uTD, uTz.xy + (vG + o) / uTz.z))) : .5 * (dh(texture2D(uTC, uTy.xy + (vG - o) / 512.)) + dh(texture2D(uTC, uTy.xy + (vG + o) / 512.))); h = mix(h, hc, vM); }
if (uXm > .5) vM = 0.;
vY = h; vP = vec3(p.x, h - uCY, p.y); vec3 q = vP; q.y -= curve(p); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.);
}`;
const TFS = `
uniform sampler2D uTA, uTB, uTC, tReg, tNoi, tFld, tWav; uniform sampler2D tFl2, tFl3, tSeh; uniform vec3 uMv;
#if __VERSION__ >= 300
uniform mediump sampler2DArray tUc;
#define DET(u) texture(tUc, vec3(u, 0.))
#define FOR(u) texture(tUc, vec3(u, 1.))
#define CIMK(u) texture(tUc, vec3(u, 2.))
#define TOP(u) texture(tUc, vec3(u, 3.))
#define CAK(u) texture(tUc, vec3(u, 4.))
#else
uniform sampler2D tDet, tFo;
#define DET(u) texture2D(tDet, u)
#define FOR(u) texture2D(tFo, u)
#endif
const float KC = ${GEO.SOKAK.c.toFixed(7)}, KS = ${GEO.SOKAK.s.toFixed(7)};
${ZEM.glsl} uniform vec4 uTx, uTy, uUs; uniform float uPix, uNight, uWet, uWind, uSnowK, uTexel, uHalf, uTR; uniform vec3 uKo; uniform vec2 uWO[4], uOG, uUd; uniform samplerCube uEnvC; uniform float uEnvE, uEnvM; uniform vec2 uWn;
uniform float uKar;
#if __VERSION__ >= 300
#define PT0(u) textureLod(tFld, u, 0.).a
#else
#define PT0(u) texture2D(tFld, u).a
#endif
uniform vec3 uTuz, uKar3; varying float vM, vY; varying vec2 vG;
#if QL > 0
uniform vec4 uYol[6]; uniform vec2 uYl[6];
#endif
float dh(vec4 a){ return (a.r * 65280. + a.g * 255.) * ${(HR / 65535).toFixed(9)} + ${H0.toFixed(1)}; }
${LITG}
#if QL > 0
${GOL}
#endif
float koruK(vec2 A){ return floor(mod(A.x * A.x * 3. + A.y * A.y * 5. + A.x * A.y * 7. + A.x * 11. + A.y * 2. + .5, 31.)); }
float koru(vec2 i){ vec2 A = floor((i + .5) / vec2(5., 6.)), a = i - A * vec2(5., 6.) + .5; float k = koruK(A); vec4 r = k < .5 ? vec4(0., 4., 0., 4.) : k < 2.5 ? vec4(1., 4., 0., 3.) : k < 4.5 ? vec4(2., 4., 1., 3.) : vec4(9.); return step(r.x, a.x) * step(a.x, r.y) * step(r.z, a.y) * step(a.y, r.w); }
${PLANG}
#define fo2(w, px) mix(.5, texture2D(tNoi, (w) / 9.).a, 1. - smoothstep(.5, 3., px))
float golet(vec2 q){ vec2 A = floor(q / vec2(480., 468.)); float k = koruK(A); return k > 2.5 ? 9. : length((q - A * vec2(480., 468.) - (k < .5 ? vec2(192., 156.) : vec2(240., 117.))) / vec2(62., 36.)); }
float dere(vec2 w, float v){ float a = texture2D(tNoi, (w + vec2(96., 0.)) / 16384.).a, b = texture2D(tNoi, (w + vec2(0., 96.)) / 16384.).a; float g = length(vec2(a, b) - v); return abs(v - .47) * 96. / max(g, .012) + 60. * smoothstep(.022, .012, g); }
vec3 ayna(vec3 r){ vec3 a = skyF(r); if (uEnvM > .5) {
#if __VERSION__ >= 300
vec3 e = textureLod(uEnvC, normalize(vec3(r.x, r.y + .05, r.z)), 2.).rgb;
#else
vec3 e = uEnvE > .5 ? sqrt(max(a, 0.) * .25) : a; /* old phones read 16 pictures at most: plain sky here */
#endif
if (uEnvE > .5) e = e * e * 4.; a = mix(a, e, .80 * smoothstep(.015, .09, r.y)); } return a; }
${SONUK}
float beyaz(vec2 w, vec2 cell, float big, float px, float p, float n1, float n2){
vec2 q = vec2(dot(w, uWn), dot(w, vec2(-uWn.y, uWn.x))) / cell; q.x += .37 * floor(q.y); vec2 id = floor(q); float h = hash2(id + 3.7), tt = uT * (.13 - .05 * big) + h * 9., ph = fract(tt), h2 = hash2(id + floor(tt) * vec2(7.3, 3.1)); if (h2 > p) return 0.;
float k = h2 / max(p, .01), h3 = fract(h * 57.3 + h2 * 13.), L = (3.5 + 6. * h3) * (1. + 1.6 * big), W = (1.0 + .8 * k) * (1. + 1.2 * big); vec2 f = (q - id - vec2(.62, .5 + (h3 - .5) * .3)) * cell; f += (vec2(n1, n2) - .5) * vec2(5., 4.) * (1. + big); f.x -= ph * 5. + f.y * f.y * .035 / (1. + big);
float a = px * .7, W2 = W + a, L2 = L + a, th = W * L / (W2 * L2), c = exp(-(f.x * f.x / (W2 * W2) + pow(abs(f.y / L2), 3.))) * smoothstep(0., .08, ph) * (1. - smoothstep(.28, .55, ph)) * 1.25;
float tl = 3. + 26. * ph * (1. + big), x = -f.x / tl, t = x > 0. && x < 1. ? (1. - x) * exp(-pow(abs(f.y / (L2 * .9)), 4.)) * smoothstep(.42 + .3 * ph, .78, n2 * .6 + n1 * .4 + a * .02) * (1. - ph) * .7 : 0.;
return (c + t) * th * (1. - smoothstep(9., 26., px));
}
void main(){
float D = length(vP), yy = vY; vec3 V = vP / D; vec2 w = vP.xz + uOW, wa = vP.xz + uOG, uv = uTx.xy + vG / 256., uc = uTy.xy + vG / 512.;
vec4 A = texture2D(uTA, uv), B = texture2D(uTB, uv), C = texture2D(uTC, uc); vec2 nn = (mix(A.ba, C.ba, vM) * 255. - 128.) / 127.; vec3 N = normalize(vec3(nn.x, sqrt(max(.02, 1. - dot(nn, nn))), nn.y));
float px = D * uPix, pg = px / max(sqrt(abs(dot(V, N))), .16), sd = (B.r * 255. - 128.) / 8.; vec3 R = texture2D(tReg, (wa + 153600.) / 308000. + .5 / 385.).rgb; float wH = sat(1. - R.r - R.g - R.b);
#if QL > 1
if (abs(sd) < 7. && px < uTexel * .45) { float e = .5 / 256.; sd = ((texture2D(uTB, uv + vec2(e, e)).r + texture2D(uTB, uv + vec2(-e, e)).r + texture2D(uTB, uv + vec2(e, -e)).r + texture2D(uTB, uv - vec2(e, e)).r) * 63.75 - 128.) / 8.; }
#endif
vec4 nL = texture2D(tNoi, w / 16384.), nA = texture2D(tNoi, w / 2048.), nB = texture2D(tNoi, w.yx / 256. + .3);
vec4 nC = texture2D(tNoi, w / 32. + .7);
#if QL > 0
nC = mix(nC, texture2D(tNoi, vec2(w.x * 11. + w.y * 5., w.y * 11. - w.x * 5.) * 32. / 16384. + .2), smoothstep(.44, .56, nB.b * .5 + nA.b * .5) * smoothstep(.05, .3, px));
#endif
float vn = abs(dot(V, N)), dpx = px / max(vn, .004), yat = smoothstep(.12, .035, vn); { float q = yat * smoothstep(1.2, 6., dpx); nC = mix(nC, vec4(.5), q * .9); nB = mix(nB, vec4(.5), .75 * yat * smoothstep(12., 60., dpx)); }
#if QL > 0
vec2 bw = abs(N.xz); float bx = smoothstep(.35, .65, bw.x / (bw.x + bw.y + 1e-4)); vec4 nR = nA, nS = nB; if (N.y < .975) { nR = mix(texture2D(tNoi, vec2(w.x, yy) / 420.), texture2D(tNoi, vec2(w.y, yy) / 420. + .4), bx); nS = mix(texture2D(tNoi, vec2(w.x, yy) / 61. + .1), texture2D(tNoi, vec2(w.y, yy) / 61. + .6), bx); }
#else
vec4 nR = nA, nS = nB;
#endif
vec4 dt = vec4(.5, .5, .10, .22); if (px < 1.3) { dt = mix(DET(w / 64.), dt, smoothstep(.5, 1.3, px));
#if QL > 0
if (px < .16) dt = mix(max(dt, DET(w.yx / 8. + .37)), dt, smoothstep(.06, .16, px));
#endif
dt = mix(dt, vec4(.5, .5, .10, .22), yat * smoothstep(.5, 3., dpx));
}
float bxx = abs(N.x) > abs(N.z) ? 1. : 0., steep = smoothstep(.10, .28, 1. - N.y);
#if QL < 1
steep = 0.;
#endif
float slope = 1. - N.y, water = smoothstep(.06, -.06, sd), wood = B.a * (1. - R.g), wall = B.a * R.g, town = B.b, gloss = 0., warm = 0.; vec3 col = vec3(0.), glow = vec3(0.); float sunV = 1.;
float ts = 1., cav = 0.;
float kap = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy));   // under a closed deck the sun throws no shadow worth its price
if (uSun.y < .80 && uSun.y > -.03 && kap < .96) {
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
float rk = 0., rough = 1., ao = 1., tufts = 1., ort = .8, su = 0.; vec3 top = vec3(.19, .145, .098); vec2 dn = (nA.rg - .5) * 1.0 + (nB.gr - .5) * .9 + (nC.rg - .5) * .7;
#if QL > 0
{ float r = 7. * uTexel * (1. + vM), k = r / (512. * uTexel); cav = (.25 * (dh(texture2D(uTC, uc + vec2(k, 0.))) + dh(texture2D(uTC, uc - vec2(k, 0.))) + dh(texture2D(uTC, uc + vec2(0., k))) + dh(texture2D(uTC, uc - vec2(0., k)))) - yy) / r; ao = 1. - .55 * smoothstep(.0, .22, cav); cav = clamp(cav, -.12, .12); }
#endif
vec2 bq = vP.xz - uUs.xy, bl = vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x))); float flat0 = uUs.w * (1. - smoothstep(0., 60., abs(bl.x) - uUs.z - 620. + (nL.a - .5) * 700.)) * (1. - smoothstep(0., 60., abs(bl.y - 250.) - 520. + (nL.b - .5) * 420.)); float strata = 0.;
if (R.g < .98) {
float dry = sat(.50 + (nA.a - .5) * 1.5 + (nB.a - .5) * .9 + (nL.b - .5) * 1.3 - cav * 4.5 + wH * .10 + R.b * .16 - R.r * .20 + slope * .5 + uMv.x);
vec3 g1 = mix(mix(vec3(.070, .088, .032), vec3(.122, .124, .055), sat(dry * 2.)), vec3(.232, .192, .112), sat(dry * 2. - 1.));
float al = R.r * smoothstep(900., 1700., yy + (nA.a - .5) * 700.); g1 = mix(g1, mix(vec3(.118, .108, .064), vec3(.205, .178, .118), nB.a), al);
g1 = mix(g1, vec3(.105, .078, .050) * (.8 + .5 * nB.a), R.r * smoothstep(.55, .72, nA.b * .55 + nL.a * .35 + nC.b * .15) * .75);                            // heath
g1 *= .80 + .24 * nB.a + .34 * nC.a;
ort = mix(1.02, .60, smoothstep(.35, .95, dry)); top = mix(vec3(.158, .120, .082), vec3(.236, .190, .134), sat(dry * .8 + (nL.a - .5) * .8)) * (.80 + .4 * nB.a); top = mix(top, vec3(.30, .262, .205) * (.8 + .4 * nB.a), R.b * .7);
float scr = smoothstep(.56, .68, nB.b * .42 + nC.b * .34 + nA.b * .16 + (nL.a - .5) * .5 + cav * 1.2 + slope * .9 + .06); g1 = mix(g1, mix(vec3(.040, .050, .023), vec3(.066, .074, .034), nC.a), scr * (wH * .72 + R.b * .85 + R.r * .25) * (1. - al));
g1 = mix(g1, vec3(.215, .165, .112) * (.75 + .5 * nC.a), smoothstep(.62, .76, nB.a * .5 + nC.b * .32 + slope * 1.3 - cav) * .65 * (1. - R.r * .6));               // bare earth
vec4 f2 = vec4(0.), nF = nL; if (px < 22.) { f2 = texture2D(tFl2, (w + (nC.rg - .5) * 7. * smoothstep(1.5, .3, px)) / 4096.); float o8 = floor(f2.a * 255. + .5), ox = floor(o8 / 16.); nF = mix(texture2D(tNoi, (w + (vec2(ox, o8 - ox * 16.) - 7.5) * 60.) / 16384., 4.2), nL, smoothstep(12., 22., px)); }
float farm = (wH * smoothstep(.36, .45, nF.b * .5 + nF.a * .55) + R.r * .9 * smoothstep(.49, .57, nF.a) + R.b * .8 * smoothstep(.53, .61, nF.b)) * (1. - smoothstep(.016, .05, slope)) * (1. - wood) * (1. - smoothstep(560., 900., yy)) * smoothstep(1.5, 5., sd) * (1. - flat0) * step(3., yy);
if (farm > .01) {
vec4 f = texture2D(tFld, w / 4096., 4. * smoothstep(20., 70., px)); vec3 k = f.rgb * f.rgb * (.74 + .30 * nB.a) * mix(vec3(1.), vec3(.86, .96, .84), R.r); { float kl = dot(k, vec3(.3, .59, .11)); k *= mix(vec3(1.), vec3(.76, 1.10, .74), sat(-uMv.x * 4.)); k = mix(k, k * vec3(1.02, .84, .70), uMv.y); k = mix(k, kl * vec3(.98, .86, .70), .62 * sat(uMv.z)); }
if (px < 6.) {
vec4 f3 = texture2D(tFl3, (w + 2. + (nC.rg - .5) * 5. * smoothstep(1.5, .3, px)) / 4096.); vec2 q = mod(w, 4096.) - 2048.; float an = f2.r * PI, c1 = cos(an), s1 = sin(an), rw = q.x * c1 + q.y * s1, lo = -q.x * s1 + q.y * c1, kd = floor(f2.g * 8.), E = f3.r * 24., Tr = f3.g * 24., pq = sqrt(px * pg), kz = yat * smoothstep(1.5, 7., dpx), fr = (1. - smoothstep(1., 5., pq)) * (1. - kz), f1 = (1. - smoothstep(.5, 1.7, pq)) * (1. - kz), ins = smoothstep(1.5, 4., E), he = step(.5, fract(f2.g * 7.96875));
tufts = mix(1., .35, farm);
float oc = kd < .5 ? .92 : kd < 1.5 ? .50 : kd < 2.5 ? .78 : kd < 3.5 ? .10 : kd < 4.5 ? .56 : kd < 5.5 ? .42 : .74, yk1 = 1. - smoothstep(.05, .22, px);
float kir = smoothstep(.36, .62, nC.b * .55 + nB.b * .45), yp1 = 1. - smoothstep(.015, .070, px), lek = nB.a * .55 + nC.a * .45; if (kd < 3. || kd > 5.5) { k *= .84 + .32 * nC.b; k = mix(k, k * vec3(1.42, 1.12, .82), .42 * smoothstep(.52, .70, lek)); k = mix(k, k * vec3(.70, .80, .74), .42 * smoothstep(.46, .30, lek)); }
if (kd > .5 && kd < 2.5) oc += (abs(fract(rw / (kd < 1.5 ? .52 : .78)) - .5) * 2. - .5) * .62 * yp1; if (kd > 2.5 && kd < 3.5) { top = mix(top, k, farm); dn += vec2(c1, s1) * cos(rw * 9.7) * .55 * yp1 * farm; } ort = mix(ort, oc, farm);
if (kd < 3.) { float tm = abs(mod(rw, 21.) - 10.5); k *= 1. - (.10 + .16 * kir) * (1. - smoothstep(.30, .55 + px * .9, abs(tm - .95))) * min(1., .8 / max(px, .4)) * fr * ins; k *= 1. + .040 * kir * sin(rw * 3.3 + nC.a * 5.) * (1. - smoothstep(.12, .4, px)); }
else if (kd < 4.) { float s = sin(rw * 1.9 + nC.b * 2.); k *= 1. + (.03 + .09 * kir) * s * f1; dn += vec2(c1, s1) * cos(rw * 1.9 + nC.b * 2.) * (.10 + .22 * kir) * f1 * farm; k *= .86 + .3 * nC.a; }
else if (kd < 5.) { vec2 g = mod(vec2(rw, lo), 9.) - 4.5; g += (nC.rg - .5) * 1.2; vec2 sh = vec2(uSunH.x * c1 + uSunH.y * s1, -uSunH.x * s1 + uSunH.y * c1) * 1.5; float t = 1. - smoothstep(1.7, 2.3 + px, length(g)), t2 = 1. - smoothstep(1.7, 2.4 + px, length(g + sh)); vec3 so = vec3(.205, .175, .115) * (.8 + .4 * f2.b); float dik = smoothstep(.10, .34, -V.y) * smoothstep(.10, .45, px); /* crowns only from above; from the side real trees stand there */ so = mix(so, so * .42, t2 * ins * max(dik, .35)); k = mix(k, mix(so, vec3(.056, .068, .036) * (1. + .9 * sat(-dot(g, sh) * .25 + .2)), t * ins * dik), 1. - smoothstep(.7, 2.6, px)); }
else if (kd < 6.) { float s = abs(mod(rw, 3.) - 1.5); k = mix(k, mix(vec3(.215, .165, .110), vec3(.058, .080, .030), (1. - smoothstep(.5, .75 + px, s)) * ins), 1. - smoothstep(.5, 1.6, px)); }
else if (kd > 6.5) { float s = mod(rw, 8.); k *= mix(1., .90 + .15 * sin(s * .785), fr) * (1. - .30 * (1. - smoothstep(.3, .6 + px, s)) * f1); gloss += .10 * farm * ins; }
float ha = (1. - smoothstep(1.1 + nC.b * 1.6, 1.7 + nC.b * 1.6 + px * .8, E)) * fr * (1. - .72 * smoothstep(1300., 3800., D)), gm = (1. - smoothstep(.7, 1.3 + px, E)) * fr; k = mix(k, mix(vec3(.175, .160, .085), mix(vec3(.034, .043, .020), vec3(.072, .084, .034), nC.a), he), mix(gm * .8, ha, he));
float tk = (1. - smoothstep(2., 2.5 + px * .7, Tr)) * fr; k = mix(k, mix(vec3(.300, .252, .178), vec3(.150, .148, .080), (1. - smoothstep(.35, .7 + px, abs(Tr - .2))) * .55 * f1) * (.82 + .36 * nC.a), tk);
#if QL > 0
if (px < 2.6) { vec4 f4 = texture2D(tFl3, (w + 2. + (nB.rg - .5) * 5.) / 4096.); f3.b = f4.b; Tr = f4.g * 24.; }        // a canal has straight banks
#endif
float cn = step(.5, f3.b) * smoothstep(2.9 - px, 3.1, Tr) * (1. - smoothstep(6.2, 6.4 + px, Tr)) * fr * (1. - smoothstep(1., 2.6, px)) * (1. - .88 * smoothstep(1500., 3800., D)); k = mix(k, mix(vec3(.165, .152, .125), vec3(.034, .056, .052), smoothstep(3.5, 3.9, Tr) * (1. - smoothstep(5.4, 5.8, Tr))), cn); { float kw = cn * farm * smoothstep(3.6, 3.9, Tr) * (1. - smoothstep(5.3, 5.6, Tr)); ort = mix(ort, .04, cn * farm); top = mix(top, vec3(.165, .152, .125), cn * farm);
#if QL > 0
su = kw * (1. - smoothstep(.7, 1.6, px)); kw *= 1. - su;
#endif
gloss += kw * .5; } dn *= mix(1., .35, farm * (1. - cn * .8));
} else dn *= mix(1., .35, farm);
{ float lk = dot(k, vec3(.3, .59, .11)); k = mix(k, lk * mix(vec3(1.22, 1.03, .66), vec3(.78, 1.15, .60), smoothstep(.40, .60, nL.a)), .34 * smoothstep(.04, .14, abs(nL.a - .5)) * (1. - .5 * R.g)); k *= mix(vec3(1.), vec3(1.10, .93, .80), smoothstep(.52, .64, nL.b * .7 + nA.a * .3)) * (.90 + .22 * nA.a); }
g1 = mix(g1, k, farm);
}
if (px < 60. && wH + R.r > .2 && slope < .06) { float de = dere(w, nL.a) + (nB.b - .5) * 16., dm = (1. - smoothstep(.03, .06, slope)) * smoothstep(.2, .5, wH + R.r) * (1. - flat0) * (1. - al) * smoothstep(.30, .42, nA.a) * smoothstep(3., 9., sd) * (1. - smoothstep(600., 900., yy)), be = (1. - smoothstep(8., 14. + px * 1.2, de)) * dm * min(1., 26. / (px + 14.)), ca = (1. - smoothstep(18., 60., de)) * dm;
g1 = mix(g1, vec3(.072, .098, .034) * (.8 + .4 * nC.a), ca * .55); g1 = mix(g1, mix(vec3(.105, .088, .055), vec3(.036, .050, .021), max(smoothstep(.3, 1.5, px), .35)) * (.70 + .7 * nC.a), be); if (px < 1.5) { float su2 = (1. - smoothstep(.9, 1.3 + px, de + (nC.b - .5) * .8 + (nB.b - .5) * 1.4)) * dm * (1. - smoothstep(.018, .040, slope)); g1 = mix(g1, vec3(.034, .044, .034), su2 * .9);
#if QL > 0
su = max(su, smoothstep(.35, .75, su2) * (1. - smoothstep(.7, 1.5, px))); gloss += su2 * .32 * (1. - su);
#else
gloss += su2 * .32;
#endif
} }
g1 = mix(g1, g1 * vec3(.62, .70, .55), smoothstep(.12, .55, dt.a) * .85 * tufts * smoothstep(.004, .05, px)); g1 = mix(g1, vec3(.255, .235, .205) * (.7 + .6 * dt.b), smoothstep(.18, .42, dt.b) * (.05 + .22 * smoothstep(.35, .8, dry)) * tufts * smoothstep(.03, .12, px) * (1. - .6 * smoothstep(.15, .5, px)));
#if QL > 1
if (px < .9 && tufts > .3) { vec4 nD = texture2D(tNoi, vec2(w.x * .8 + w.y * .6, w.y * .8 - w.x * .6) / 11. + .37); float kn2 = (1. - smoothstep(.35, .9, px)) * tufts * (1. - wood); g1 *= 1. + kn2 * ((nD.a - .5) * .62 + (nD.b - .5) * .30); g1 = mix(g1, dot(g1, vec3(.3, .59, .11)) * mix(vec3(1.26, 1.02, .58), vec3(.86, 1.12, .50), smoothstep(.40, .62, nD.b)), .42 * kn2); }
#endif
#if QL > 1
if (uUl > .5 && px < 2.6) { float tu = max(tufts, .75 * farm) * (1. - wood) * smoothstep(.006, .03, px), y1 = (1. - smoothstep(.10, .55, px)) * tu, y2 = (1. - smoothstep(.8, 2.6, px)) * tu; vec2 u1 = vec2(w.x * .92 - w.y * .39, w.y * .92 + w.x * .39), us = vec2(uSunH.x * .92 - uSunH.y * .39, uSunH.y * .92 + uSunH.x * .39);
vec4 e0 = texture2D(tNoi, u1 / 7.3), e1 = texture2D(tNoi, (u1 + us * .22) / 7.3), e2 = texture2D(tNoi, u1.yx / 47. + .19), e3 = texture2D(tNoi, u1 / 163. + .53); float ku = (e2.a * .6 + e3.b * .4 - .5) * 2.4;
g1 *= 1. + y1 * (clamp((e0.b - e1.b) * 3.2, -.42, .34) + (e0.a - .5) * .50); g1 = mix(g1, dot(g1, vec3(.3, .59, .11)) * vec3(1.42, 1.06, .52), y2 * .55 * smoothstep(.02, .45, ku)); g1 *= 1. - y2 * .30 * smoothstep(.0, .45, -ku); g1 = mix(g1, vec3(.21, .165, .10) * (.7 + .6 * e0.a), y2 * .55 * smoothstep(.60, .74, e2.b * .6 + e0.b * .4)); }
#endif
dn += (dt.rg - .5) * 1.5 * tufts * smoothstep(.01, .08, px);
if (wood > .02 && wood < .98 && uTexel < 40. && uSun.y > .02) { float s = texture2D(uTB, uv + uSunH * min(15. / max(uSun.y, .25), 40.) / (256. * uTexel)).a; ts *= 1. - .55 * smoothstep(.45, .75, s) * (1. - smoothstep(.45, .75, wood)); }
if (wood > .02) {
vec4 fo = FOR(w / 256.), fp = FOR(w.yx / 610. + .3); float fn = 1. - smoothstep(3., 13., px), d = smoothstep(.34, .60, wood + (nB.a - .5) * .45 + (fo.r - .5) * .5 * fn), con = sat(R.r * 1.15 + smoothstep(.50, .66, nA.b * .7 + nL.a * .3) * .75 * (1. - R.b * .5));
vec3 k = mix(mix(vec3(.038, .052, .018), vec3(.080, .088, .032), fo.g * .6 + fp.g * .4), mix(vec3(.018, .031, .017), vec3(.036, .050, .024), fo.g), con); k *= mix(1., .30 + 1.05 * fo.r, fn) * mix(1., .62 + .58 * fp.r, .75) * (.78 + .5 * nA.a); k = mix(k, vec3(.13, .12, .05), smoothstep(.80, .95, fo.g) * .35 * (1. - con)); k = mix(k, mix(vec3(.20, .115, .030), vec3(.155, .062, .022), fo.g) * (.5 + .8 * fo.r), uMv.y * (1. - con) * .8); k = mix(k, vec3(.095, .082, .066) * (.5 + .8 * fo.r), uMv.z * (1. - con) * .75); g1 = mix(g1, k, d); dn = mix(dn, (fo.ba - .5) * 2.4 * fn + (fp.ba - .5) * 1.6 + dn * .5, d); float un = 1. - smoothstep(.35, 1.1, px); g1 = mix(g1, mix(vec3(.040, .050, .021), vec3(.074, .072, .036), nC.b) * (.8 + .5 * nC.a), d * un * .85); dn *= mix(1., .4, d * un); rough = mix(rough, .8, d); ao = min(ao, 1.); }
rk = smoothstep(.135 + R.r * .045, .27 + R.r * .06, slope + (nA.b - .5) * .13 + (nB.b - .5) * .10 - cav * .5); rk = max(rk, R.r * smoothstep(1700., 2600., yy + (nA.a - .5) * 1100. + cav * -2500.) * .75);
vec3 rc = mix(vec3(.205, .192, .172), vec3(.112, .106, .100), nA.b); rc = mix(rc, vec3(.40, .355, .285) * (.70 + .5 * nA.b), R.b * .85); rc = mix(rc, vec3(.290, .250, .196), wH * .7); rc *= .30 + .66 * nR.b + .62 * nS.b + (nC.b - .5) * .35; strata = (texture2D(tNoi, vec2(yy / 260. + nA.a * .12, w.x / 9000.)).b - .5); rc *= 1. + strata * .6;
rc = mix(rc, mix(vec3(.066, .070, .036), vec3(.150, .134, .074), nS.a), smoothstep(.50, .68, nR.a * .55 + nS.a * .35 + nC.b * .10 + cav) * .75 * (1. - smoothstep(1500., 2100., yy)) * (1. - smoothstep(.34, .5, slope)));                // green ledges
float sc = smoothstep(.075, .13, slope + (nB.a - .5) * .06) * (1. - rk) * smoothstep(.44, .60, nR.b * .5 + nA.b * .3 + nC.b * .2 + cav * 1.6 + R.r * .06) * (1. - wood); g1 = mix(g1, mix(vec3(.175, .164, .148), vec3(.33, .30, .25), max(R.b, wH * .5)) * (.55 + .6 * nC.b + .5 * dt.b), sc * .85);                  // scree below the rock
col = mix(g1, rc, rk); rough += rk * 1.6 + sc * .5;
float ya = smoothstep(.065, .15, slope) * (1. - wood) * smoothstep(20., 60., yy) * (1. - smoothstep(14., 40., px)) * (1. - al * .5); if (ya > .01) {
float hb = yy + (nA.a - .5) * 34. + (nB.a - .5) * 9. + (nC.b - .5) * 2.5, kt = hb / 31., kf = fract(kt), kd2 = floor(kt), on = smoothstep(.50, .62, texture2D(tNoi, w / 700. + kd2 * .173).b + (nC.b - .5) * .12) * smoothstep(.11, .17, slope) * ya * (1. - smoothstep(4., 14., px)), oy = abs(texture2D(tNoi, w.yx / 2600. + .41).a - .5), dv = (1. - smoothstep(.0, .055, oy)) * ya;
#if QL > 1
vec4 ak = mix(texture2D(tNoi, vec2(w.x / 130., yy / 1100.)), texture2D(tNoi, vec2(w.y / 130., yy / 1100. + .3)), bx);
#else
vec4 ak = nB;
#endif
vec3 tas = mix(vec3(.300, .262, .208), vec3(.190, .166, .138), nR.b) * (.55 + .5 * nS.b + .4 * nC.b); if (R.b > .4) tas *= 1.25;
col = mix(col, mix(vec3(.168, .142, .072), vec3(.096, .118, .044), smoothstep(.35, .65, nB.a)) * (.75 + .5 * nC.a), .85 * ya * smoothstep(.30, .52, nB.b * .5 + nA.a * .5));   // dry grass on the treads
col = mix(col, vec3(.290, .268, .232) * (.62 + .7 * nC.b), .75 * ya * smoothstep(.55, .72, ak.b) * smoothstep(.03, .10, oy) * (1. - smoothstep(.12, .2, oy)));             // scree beside the gullies
float yz = smoothstep(.0, .06, kf) * (1. - smoothstep(.36, .46, kf)) * on; col = mix(col, tas * (.52 + .55 * kf), yz * .92); col *= 1. - .55 * on * exp(-kf * 16.) - .30 * on * smoothstep(.93, 1., kf);
vec4 fo = FOR(w / 210.); float mk = smoothstep(.46, .54, nA.a * .40 + nB.a * .40 + nL.a * .20 + dv * .16 + (fo.r - .5) * .20) * ya * (1. - yz * .8) * (1. - smoothstep(1300., 1800., yy)); col = mix(col, mix(vec3(.030, .042, .018), vec3(.076, .084, .036), fo.g) * mix(.75, .30 + 1.15 * fo.r, 1. - smoothstep(3., 13., px)), mk * .92); dn = mix(dn, (fo.ba - .5) * 2.2, mk * .7); ort = mix(ort, .1, yz);
rk = max(rk * (1. - mk), yz); float ak2 = smoothstep(.52, .70, ak.a) * (1. - mk); col *= 1. - .34 * uWet * ak2 * ya; gloss += uWet * ya * (.30 * yz + .75 * ak2 + .25 * dv); }
float be = (1. - smoothstep(2.2, 5.2, yy + (nB.a - .5) * 3.)) * (1. - rk) * smoothstep(-.8, .2, sd) * (1. - smoothstep(5., 14., sd)); col = mix(col, mix(vec3(.405, .338, .232), vec3(.27, .255, .228), R.r * .8) * (.80 + .3 * nB.a + .16 * nC.a), be * (1. - town));
ort = mix(ort, .04, be * (1. - town)); top = mix(top, col, be * (1. - town));
#if QL > 0
if (yy < 2.5 && sd < 1.6 && px < 6. && be > .05) { float ko = (nB.b - .5) * .34 + (nC.a - .5) * .10, ru = .15 + .10 * sin(uT * .42 + nB.a * 9.) + ko * .5, is = 1. - smoothstep(ru + .06, ru + .30, sd), hat = exp(-pow((sd - ru) * 26., 2.)) * smoothstep(.3, .55, nC.b) * (1. - smoothstep(1., 5., px)); col *= 1. - .46 * is; gloss += is * .55; col = mix(col, vec3(.60, .61, .60), hat * .75);
float yo2 = exp(-pow((sd - .74 - ko * 1.6) * 9., 2.)) * smoothstep(.45, .62, nC.a) * (1. - smoothstep(1., 5., px)); col = mix(col, vec3(.085, .066, .040), yo2 * .75); top = mix(top, col, .9); }
#endif
float gv = (1. - smoothstep(1.2, 2.8, sd + (nC.b - .5) * 1.6)) * smoothstep(3., 6., yy) * (1. - R.g) * (.35 + .65 * R.r); col = mix(col, vec3(.140, .134, .118) * (.65 + .7 * nC.a), gv * .7);
}
if (R.g > .02) {
vec3 s1 = mix(vec3(.365, .252, .148), vec3(.490, .362, .226), smoothstep(.30, .68, nA.a * .6 + nL.a * .4)); float pv = smoothstep(.50, .66, nL.b * .5 + nA.b * .35 + nB.b * .18 - cav * 2.2); s1 = mix(s1, mix(vec3(.250, .172, .118), vec3(.180, .128, .096), nB.a), pv * .85); s1 = mix(s1, vec3(.515, .425, .305), smoothstep(.028, .085, cav + (nB.a - .5) * .03) * (1. - pv * .6) * .8);
{ float du = smoothstep(.41, .50, nL.a * .7 + nA.a * .3) * (1. - smoothstep(.02, .06, slope)) * (1. - pv * .6) * (1. - town); if (du > .01) { float ph = dot(w, vec2(1190., 530.) / 131072.) + (nL.a - .5) * 3. + (nL.b - .5) * 2.4 + .30 * sin(w.y * .0143814 + 2. * sin(w.x * .0052249)) + (nB.a - .5) * .10, f = fract(ph), h = .15 + .85 * smoothstep(.36, .58, nA.b), dq = 1. - smoothstep(6., 22., px), lee = smoothstep(.70, .73 + px * .012, f) * (1. - smoothstep(.86, 1., f)); vec2 wd = vec2(.913, .407); dn += wd * mix(-.34 * smoothstep(.0, .5, f) * (1. - smoothstep(.70, .74, f)), 1.05, lee) * du * h * dq; s1 = mix(s1, vec3(.485, .335, .188) * (.86 + .26 * smoothstep(.1, .7, f) * h * dq - .10 * lee * h * dq), du * .92); pv *= 1. - du; } }
s1 *= vec3(.84, .80, .76) * (.80 + .26 * nB.a + .20 * nC.a); float rp = 1. - smoothstep(.15, 1.1, px); if (rp > 0.) { float ph = w.x * .9 + w.y * .35 + nB.a * 26. + nC.a * 3.; s1 *= 1. + .13 * rp * (1. - pv) * sin(ph * 1.2); dn += vec2(.9, .35) * cos(ph * 1.2) * .28 * rp * (1. - pv); }
s1 = mix(s1, vec3(.120, .115, .062), smoothstep(.62, .74, nB.b * .42 + nC.b * .30 + nA.b * .2 + cav * 3.) * (1. - smoothstep(.02, .07, slope)) * .60); s1 = mix(s1, vec3(.135, .125, .070), smoothstep(.25, .6, dt.a) * .45 * (1. - pv * .3)); s1 = mix(s1, vec3(.235, .165, .118) * (.7 + .8 * dt.b), smoothstep(.16, .4, dt.b) * (.35 + .65 * pv)); dn += (dt.rg - .5) * 1.3;
{ vec2 cc = floor(w / 1024.), q = w - (cc + .5) * 1024.; float hh = hash2(cc + 3.1), on = step(hh, .52) * smoothstep(.56, .60, nL.a) * (1. - smoothstep(.012, .03, slope)) * (1. - town) * step(uTuz.z * 1.3, length(vP.xz - uTuz.xy)); if (on > .01) { float r = length(q), Rr = 330. + 140. * hh, ins = 1. - smoothstep(Rr - pg, Rr + pg, r), an = atan(q.y, q.x), am = fract(an / 6.2832 + hh * 7.); vec3 k = hh < .22 ? vec3(.300, .245, .130) : hh < .32 ? vec3(.225, .165, .110) : mix(vec3(.056, .076, .032), vec3(.098, .106, .048), am); k *= .85 + .3 * nB.a; k *= 1. + .14 * sin(r * .42) * (1. - smoothstep(3., 9., px)); k = mix(k, vec3(.30, .30, .30), (1. - smoothstep(.6, .6 + pg, abs(q.x * sin(hh * 40.) - q.y * cos(hh * 40.)))) * step(0., q.x * cos(hh * 40.) + q.y * sin(hh * 40.)) * min(1., 1. / pg)); s1 = mix(s1, k, ins * on); } }
float r2 = smoothstep(.10, .20, slope + (nA.b - .5) * .10 + wall * .16), by = yy + (nA.a - .5) * 26. + (nB.a - .5) * 7.; vec4 st = texture2D(tNoi, vec2(by / 190., .37)), s3 = texture2D(tNoi, vec2(by / 46., .71)); strata = (st.a - .5) * 1.1 + (s3.a - .5) * .8;
vec3 rc = mix(vec3(.300, .142, .084), vec3(.430, .280, .182), smoothstep(-.32, .32, strata)); rc = mix(rc, vec3(.180, .082, .055), smoothstep(.12, .42, s3.b - .5 + strata * .2) * .75); rc *= .36 + .60 * nR.b + .56 * nS.b + (nC.b - .5) * .35; float tl = smoothstep(.055, .11, slope) * (1. - r2) * smoothstep(-.02, .06, cav + .03); s1 = mix(s1, vec3(.36, .195, .118) * (.5 + .7 * nC.b + .5 * dt.b), tl * .75);
float sl = 1. - smoothstep(uTuz.z * .82, uTuz.z * 1.25, length(vP.xz - uTuz.xy) + (nA.a - .5) * 2600.); vec3 tz = mix(vec3(.350, .328, .292), vec3(.272, .230, .182), smoothstep(.34, .70, nA.a * .55 + nL.b * .45)) * (.72 + .30 * nB.a + .20 * nC.a); { vec4 z0 = texture2D(tNoi, w / 5200. + .23); float k = abs(z0.b - .5); tz *= 1. - .30 * (1. - smoothstep(.02, .10, k)); tz = mix(tz, vec3(.150, .128, .104), smoothstep(.60, .76, z0.a * .7 + nL.a * .3) * .6); } if (px < 6.) { vec4 z1 = texture2D(tNoi, w / 512. + .11), z2 = texture2D(tNoi, w.yx / 90.); float k = min(abs(z1.b - .5), abs(z1.a - .5)) + .02 * z2.a; tz *= 1. - .34 * (1. - smoothstep(.016, .034 + px * .006, k)) * (1. - smoothstep(2., 6., px)); tz *= 1. - .20 * smoothstep(.56, .78, z2.b) * (1. - smoothstep(.5, 3., px)); } s1 = mix(s1, tz, sl);
vec3 z = mix(s1, rc, r2); z = mix(z, mix(vec3(.060, .078, .030), vec3(.115, .125, .055), nC.a), (1. - smoothstep(.6, 4.2, sd + (nB.a - .5) * 3.)) * .85 * (1. - r2)); col = mix(col, z, R.g); rough = mix(rough, .55 + r2 * 1.5, R.g); rk = mix(rk, r2, R.g); warm = R.g;
float be = (1. - smoothstep(2., 5., yy)) * (1. - r2) * R.g; col = mix(col, vec3(.58, .48, .33), be * .7);
}
if (flat0 > .01) { float mw = smoothstep(.44, .56, abs(fract((bl.x + (nC.r - .5) * 5. + (nB.r - .5) * 16.) / 44.) - .5) * 2.) - .5, near2 = (1. - smoothstep(2., 26., abs(bl.y) - 26.)) * step(abs(bl.x), uUs.z + 60.); vec3 g = mix(mix(vec3(.088, .102, .038), vec3(.185, .165, .082), sat(nB.a * 1.3 - .15 + (nA.a - .5) * .8)), vec3(.205, .172, .112), sat(smoothstep(.60, .75, nC.b * .5 + nB.b * .5) * .8 + near2 * .35 * nC.a)) * (1. + mw * .08 * (1. - near2)) * (.78 + .44 * nC.a); g = mix(g, g * .72, smoothstep(.15, .5, dt.a) * .6); col = mix(col, mix(g, col, R.g * .9), flat0 * .92); dn *= mix(1., .5, flat0); ort = mix(ort, .86 - near2 * .4 * nC.a, flat0); }
{ vec2 pz = vP.xz + (nC.rg - .5) * 1.5 * min(1., .15 / max(px, .01) + .35) + (nB.rg - .5) * 2.5; vec3 Z = zem(pz);
float sol = 1. - smoothstep(.2, .6, water), cak = smoothstep(.20, .62, Z.r + (nC.a - .5) * .55 + (nB.a - .5) * .25), izi = smoothstep(.16, .75, Z.g + (nC.b - .5) * .34) * (1. - cak * .45), ck = max(cak, izi);
vec3 cr = mix(vec3(.225, .200, .164), vec3(.36, .27, .185), R.g) * (.62 + .38 * nB.a + .42 * nC.a), tr = mix(vec3(.232, .186, .132), vec3(.43, .325, .212), R.g) * (.72 + .55 * nC.a); tr *= 1. - .45 * smoothstep(.55, .8, nC.b * .6 + nB.b * .4) * izi * (1. - R.g);
ort = mix(ort, .16, R.g) * (1. - rk); float wG = ort * (1. - .92 * izi) * (1. - .97 * cak), yo = 1. - smoothstep(.8, 3.2, px), M1 = nC.b, M2 = nC.a; top = mix(top, col, max(R.g, rk)); top = mix(top, tr, izi);
#if __VERSION__ >= 300
float fi = (1. - smoothstep(.030, .085, px)) * sol, or2 = (1. - smoothstep(.22, .85, px)) * sol * (1. - yat * smoothstep(.4, 2.5, dpx)); vec4 M = vec4(.5);
if (or2 > .01) { M = TOP(w / 17.); vec4 m2 = CIMK(w.yx / 9.3 + .4); M1 = mix(M1, M.b + .12, or2 * .7); M2 = mix(M2, M.a * .6 + m2.a * .4, or2 * .75); dn += (M.rg - .5) * 1.1 * or2 * (1. - .7 * fi) + (m2.gr - .5) * .9 * or2 * (1. - fi) * wG; }
#else
float fi = 0., or2 = 0.;
#endif
float gm = wG + (M1 - .5) * .55 + (M2 - .5) * .55, kc = cak * 1.02 + (M2 - .5) * .7 + (nB.b - .5) * .55 - .22 * smoothstep(.52, .68, nC.a * .6 + nA.a * .4), mg = smoothstep(.30, .62, gm), mk = smoothstep(.52, .78, kc); vec3 tG = vec3(1.), tE = vec3(.72 + .56 * M2), tK = vec3(.80 + .4 * M2);
#if __VERSION__ >= 300
if (fi > .01) {
vec2 wp = w;
#if QL > 1
if (px < .014) { float h0 = mix(TOP(w / 3.1).b, CIMK(w / 2.4).b, sat(wG)); wp -= V.xz / max(-V.y, .24) * h0 * .055 * (1. - smoothstep(.006, .014, px)); }
#endif
float se = smoothstep(.44, .56, nC.a * .45 + nB.g * .55); vec4 a = CIMK(wp / 2.4), e = TOP(wp / 3.1);
#if QL > 0
a = mix(a, CIMK(wp.yx / 3.4 + .37).grba, se); e = mix(e, TOP(wp.yx / 4.7 + .21).grba, 1. - se);
#endif
vec4 g = cak > .02 ? CAK(wp / 1.1) : vec4(.5, .5, .3, .5); if (cak > .02) { vec4 g2 = CAK(wp.yx / 1.7 + .3).grba; g = mix(g, g2, smoothstep(.42, .60, nB.b * .5 + nC.b * .5)); }
mg = mix(mg, smoothstep(-.09, .09, gm - .47 + (a.b - .42) * 1.0 - (e.b - .38) * .45), fi); mk = mix(mk, smoothstep(-.10, .10, kc - .62 + (g.b - .34) * 1.1 - (e.b - .4) * .4), fi);
tG = mix(tG, vec3(.44 + 1.14 * a.a) * mix(vec3(1.), vec3(1.16, 1.03, .74), smoothstep(.55, .9, a.a)) * (.72 + .66 * a.b), fi); tE = mix(tE, vec3(.60 + .82 * e.a), fi); tK = mix(tK, vec3(.52 + .92 * g.a) * mix(vec3(1.06, 1., .90), vec3(.97, 1., 1.05), fract(g.a * 7.)), fi * .95);
vec2 ng = mix(mix(e.rg - .5, a.rg - .5, mg), g.rg - .5, mk); dn = dn * (1. - .55 * fi) + ng * 2.3 * fi; ao *= mix(1., .58 + .95 * mix(mix(e.b, a.b, mg), .30 + .5 * g.b, mk), fi * .75);
#if QL > 1
{ float h1 = mix(mix(e.b, a.b, mg), g.b, mk), h2 = mk > .5 ? CAK((wp + uSunH * .018) / 1.7).b : mg > .5 ? CIMK((wp + uSunH * .030) / 2.4).b : TOP((wp + uSunH * .026) / 3.1).b; ts *= 1. - .52 * fi * sat((h2 - h1) * mix(2.4, 1.5, mk) - uSun.y * .25) * (1. - smoothstep(.02, .05, px)); }
if (px < .05 && Z.g > .01) { vec2 zg = vec2(zem(pz + vec2(.3, 0.)).g, zem(pz + vec2(0., .3)).g) - Z.g; dn += zg * 1.9 * (1. - smoothstep(.02, .05, px)); }
#endif
}
#endif
vec3 yer = mix(mix(top * tE, col * tG, mix(1., mg, yo)), cr * tK, mix(cak * .93, mk, yo)); col = mix(col, yer, max(sol, .3)); col *= 1. - .62 * smoothstep(.1, .8, Z.b); wood *= 1. - ck; rk *= 1. - ck; gloss += uWet * .35 * izi;
#if QL > 0
if (uWet > .02 && px < 1.2) { float du = 1. - smoothstep(.02, .06, slope), le = nC.b * .34 + nB.b * .30 + M1 * .30 + .10 * izi * Z.g + .05 * cak - .20 * mg * (1. - ck) + uWet * .07; su = max(su, smoothstep(.715, .785, le) * .90 * du * smoothstep(.05, .35, uWet) * (1. - smoothstep(.5, 1.2, px))); col *= 1. - .42 * smoothstep(.59, .70, le) * du * uWet; }
#endif
}
float asf = 0.;                                      // share of asphalt: snow is driven off it
if (town > .02) {
vec2 q = vec2(wa.x * ${GEO.SOKAK.c.toFixed(7)} + wa.y * ${GEO.SOKAK.s.toFixed(7)}, -wa.x * ${GEO.SOKAK.s.toFixed(7)} + wa.y * ${GEO.SOKAK.c.toFixed(7)}), bz = vec2(${GEO.SOKAK.w}., ${GEO.SOKAK.d}.); q += vec2(90. * sin(q.y / 740. + 1.) + 40. * sin(q.y / 310.), 80. * sin(q.x / 690.)); vec2 id = floor(q / bz), f = q - id * bz, e2 = min(f, bz - f); float tk = smoothstep(.10, .16, town + (nB.a - .5) * .04), aa = max(pg, .05), av = abs(mod(q.x + 240., 480.) - 240.), ko = 0., ki = 0., cy = 99., bd = 99., bw = 0., bg = 99., al = 0.; int anY = 0;
if (length(vP.xz - uKo.xy) < uKo.z) { // the plan of the big town (PLAN): courts instead of lanes, avenues, boulevards, diagonals and the ring
float kb = tipK(floor((id + .5) / vec2(5., 6.))), lx = mod(floor(q.x / bz.x + .5) + .5, 5.) - .5; if (kb < 4.5 && mod(floor(q.y / bz.y + .5), 2.) > .5) { cy = e2.y; e2.y = 60.; } else if (kb > 4.5 && kb < 7.5 && abs(abs(lx - 2.) - 1.) < .2) { cy = e2.x; e2.x = 60.; }
float av2 = abs(mod(q.y + 234., 468.) - 234.), g1 = mod(floor(q.x / 480. + .5), 2.) < .5 ? 30. : 13.4, g2 = mod(floor(q.y / 468. + .5), 2.) < .5 ? 29.4 : 13.4; vec2 an = anaYol(vP.xz - uKo.xy, uKo.z);
bd = av; bw = g1; if (av2 - g2 < bd - bw) { bd = av2; bw = g2; } if (an.x - 23. < bd - bw) { bd = an.x; bw = 23.; } bg = min(min(g1 > 20. ? av : 99., g2 > 20. ? av2 : 99.), an.x); anY = an.x < min(av, av2) ? 3 : av2 < av ? 2 : 1; av = min(min(av, av2), an.x); al = an.y;
ko = koru(id); if (ko > .5) ki = step(.5, koru(id + (e2.x < e2.y ? vec2(f.x < bz.x * .5 ? -1. : 1., 0.) : vec2(0., f.y < bz.y * .5 ? -1. : 1.)))); }
float e = min(e2.x, e2.y) + ki * 60.;
float st = max((1. - smoothstep(4.2 - aa, 4.2 + aa, e)) * min(1., 6. / aa), (1. - smoothstep(8. - aa, 8. + aa, av)) * min(1., 14. / aa)), h = hash2(id + 7.3), pk = step(mod(id.x * 7. + id.y * 13., 17.), 1.5), nr = 1. - smoothstep(6., 24., px), fa = smoothstep(.76, 1., D / uTR);
float cd2 = step(av, 8.5); bool dik = cd2 > .5 && anY > 0 ? anY != 2 : e2.x < e2.y; if (anY < 3 || cd2 < .5) al = dik ? f.y : f.x; float lo = cd2 > .5 && anY > 2 ? 30. : dik ? e2.y - 4.2 : e2.x - 4.2; if (cd2 < .5) lo = min(lo, av - 8.); float nk0 = 1. - smoothstep(.35, 1.1, px), bh = fract(h * 17.31); vec2 c0 = abs(f - bz * .5);
vec3 walk = vec3(.25, .24, .225) * (.86 + .28 * nC.b), yesil = mix(vec3(.050, .064, .026), vec3(.105, .112, .046), nB.a), beton = mix(vec3(.17, .162, .145), vec3(.25, .225, .185), h), yard = mix(col * .9, beton, .62); yard = mix(yard, yesil * 1.1, (1. - R.g) * smoothstep(.36, .56, nC.a * .55 + nB.b * .45 + .16 * bh) * .85);
if (bh < .34) { yard = mix(yard, vec3(.082, .080, .080) * (.8 + .4 * nC.a), nr * step(e, 34.) * step(c0.x, 34.) * step(c0.y, 13.)); yard = mix(yard, vec3(.42), nk0 * step(c0.x, 32.) * step(abs(c0.y - 9.), 2.4) * (1. - smoothstep(.05, .12 + px * .5, abs(fract(f.x / 2.6) - .5) * 2.6))); }
else if (bh < .46) { vec2 g = c0; float al2 = step(g.x, 20.) * step(g.y, 9.4), cz = min(min(abs(g.x - 19.), abs(g.y - 8.4) + 20. * step(19.05, g.x)), min(f.x - bz.x * .5 < 1e4 ? abs(g.x) : 9., abs(length(g) - 3.))); yard = mix(yard, bh < .42 ? vec3(.070, .125, .045) * (.84 + .3 * step(.5, fract(f.x / 5.))) : vec3(.26, .10, .065), nr * al2); yard = mix(yard, vec3(.60), nk0 * al2 * step(g.x, 19.1) * step(g.y, 8.5) * (1. - smoothstep(.06, .14 + px * .5, cz))); }
else if (bh < .74) { yard = mix(yard, yesil * (.9 + .5 * nC.a), nr * (1. - R.g) * step(9., e) * .85); yard = mix(yard, walk, nr * (1. - smoothstep(.7, .8 + aa, min(c0.x, abs(c0.y - 6. * sin(f.x * .13)))))); }
yard = mix(yard, yesil, pk * (1. - R.g * .4)); if (pk > .5) yard = mix(yard, vec3(.30, .26, .20), nr * (1. - smoothstep(1.2, 1.3 + aa, min(abs(length(c0) - 17.), abs(c0.x * .63 - c0.y + 4. * sin(c0.x * .12)))))); yard = mix(yard, walk, (1. - smoothstep(6.2 + 3.8 * cd2, 7. + 3.8 * cd2, cd2 > .5 ? av : e)) * nr); { float mk = smoothstep(.62, .84, town) * (1. - pk) * step(mix(.72, .20, smoothstep(.80, .97, town)), h) * nr; vec2 pl = abs(fract(f / 4.) - .5); yard = mix(yard, vec3(.165, .155, .142) * (.76 + .44 * nC.b) * mix(1., .80, step(.485, max(pl.x, pl.y)) * nk0) * mix(1., .78, step(.5, fract((floor(f.x / 4.) + floor(f.y / 4.)) * .5)) * .6 * (1. - smoothstep(1., 3., px))), mk); } yard *= .70 + .36 * nC.a;
vec3 street = vec3(.066, .066, .070) * (.80 + .4 * nC.a); if (px < 1.4) { float yama = hash2(floor(vec2(al / 6.5, e / 2.1)) + id * 3.1); street *= 1. + nk0 * (.30 * step(.90, yama) - .26 * step(yama, .10)); street *= 1. - nk0 * .28 * smoothstep(.8, 0., abs(e - 3.2)) * (1. - cd2); street *= 1. + .14 * nk0 * (1. - cd2) * smoothstep(.5, .0, abs(abs(e - 1.25) - .72)); vec2 km = vec2(fract(al / 37.) * 37. - 15., (cd2 > .5 ? av : e) - 1.3); street = mix(street, vec3(.035), nk0 * step(length(km), .36) * step(.27, abs(length(km) - .0)));
float m = 0., in1 = step(0., lo), zb = step(1.6, lo) * step(lo, 4.6), wx = px * .5; if (cd2 < .5) { m = (1. - smoothstep(.07, .13 + wx, e)) * step(.62, fract(al / 8.)) * step(8., lo); m = max(m, (1. - smoothstep(.04, .09 + wx, abs(e - 2.18))) * step(9., lo) * .8); m = max(m, step(2.18, e) * (1. - smoothstep(.04, .09 + wx, abs(fract(al / 6.2) - .5) * 6.2)) * step(9., lo) * .8); m = max(m, zb * step(e, 3.7) * step(.5, fract(e / 1.05 + .25))); m = max(m, step(abs(lo - 5.6), .2) * step(e, 2.1) * .9); }
else if (dik || anY > 0) { m = (1. - smoothstep(.07, .13 + wx, abs(av - 4.5))) * step(.62, fract(al / 8.)) * step(6., lo); m = max(m, (1. - smoothstep(.06, .11 + wx, abs(av - 7.7))) * in1); m = max(m, zb * step(1.1, av) * step(av, 7.7) * step(.5, fract(av / 1.05))); m = max(m, step(abs(lo - 5.6), .2) * step(1.1, av) * step(av, 7.6)); }
street = mix(street, vec3(.42, .41, .39) * (.72 + .5 * nC.b), m * nk0 * .85); }
{ float rf = cd2 * (dik || anY > 0 ? step(4.4, lo) : 0.); street = mix(street, yesil * 1.2, rf * (1. - smoothstep(.72, .80 + aa, av))); street = mix(street, vec3(.36, .355, .34), nr * rf * (1. - smoothstep(.10, .16 + aa, abs(av - .88))) * min(1., .3 / aa)); }
#if QL > 0 && __VERSION__ >= 300
if (px < .13) { float nk = 1. - smoothstep(.03, .13, px); vec4 yy1 = CAK(w / 1.2), yy2 = TOP(w.yx / 5.3); street *= 1. + nk * (.34 * (yy1.a - .5) + .40 * (yy2.a - .5)); vec2 kr = abs(fract(q / .5) - .5); walk = walk * (1. - nk * .35 * smoothstep(.45, .49, max(kr.x, kr.y))) * (1. + nk * .5 * (yy2.a - .5)); yard = mix(yard, walk, nk * (1. - smoothstep(6.9, 7., e))); }
#endif
yard = mix(yard, vec3(.36, .355, .34), nr * (1. - smoothstep(.16, .22 + aa, abs(cd2 > .5 ? av - 8.2 : e - 4.4))) * min(1., .3 / aa));
if (cy < 40.) { // a court between the rows: lawn, a path round it, trees
vec2 cc = floor(q / 10.5), cf = q - (cc + .5) * 10.5; float ch = hash2(cc + 5.1), cr = length(cf + (vec2(ch, fract(ch * 7.3)) - .5) * 4.) - (2.1 + 1.7 * fract(ch * 13.)), kc = 1. - smoothstep(24., 30., cy); vec3 k = mix(yesil * 1.25, walk, (1. - smoothstep(1., 1.2 + aa, abs(cy - 17. - 2. * sin(f.x * .2)))) * nr); k = mix(k, mix(vec3(.028, .042, .015), vec3(.070, .088, .030), fo2(w, px)), (1. - smoothstep(-aa * .5, aa * .5 + .2, cr)) * step(ch, .62) * smoothstep(.04, .3, px)); yard = mix(yard, k, kc * (1. - R.g * .7)); }
if (bd < bw) { // beside the carriageway: pavement, a strip of lawn with trees, a lane for the houses, pavement
vec3 k = walk * 1.12; if (bw > 20.) { float ys = smoothstep(11.2 - aa * .5, 11.2 + aa * .5, bd) * (1. - smoothstep(17. - aa * .5, 17. + aa * .5, bd)), sv = bw > 25. ? smoothstep(17.8 - aa * .5, 17.8 + aa * .5, bd) * (1. - smoothstep(23.2 - aa * .5, 23.2 + aa * .5, bd)) : 0.; k = mix(k, yesil * 1.35, ys); k = mix(k, vec3(.085, .085, .088), sv);
float ta = mod(al, 11.) - 5.5, tr = length(vec2(ta, bd - 14.1)) - 3.1; vec3 tkr = mix(vec3(.026, .040, .014), vec3(.066, .084, .028), fo2(w, px)); k = mix(k, k * .45, (1. - smoothstep(-aa * .4, aa * .4 + .3, length(vec2(ta - 1.8, bd - 15.6)) - 3.)) * smoothstep(.5, 1.2, px) * (1. - uOvc)); k = mix(k, tkr, max((1. - smoothstep(-aa * .4, aa * .4 + .3, tr)) * smoothstep(.5, 1.2, px) * (1. - smoothstep(2., 5., px)), .55 * ys * smoothstep(2., 5., px))); }
yard = mix(yard, k, (1. - ko) * mix(1., .75, R.g)); }
if (anY > 2 && length(vP.xz - uKo.xy) < 38.) yard = mix(yesil * 1.4, vec3(.40, .38, .34), smoothstep(12. + aa, 12. - aa, length(vP.xz - uKo.xy)));
vec3 tc = mix(yard, street, st);
if (ko > .5) { // a large park: groves, lawns, winding paths, a pond
vec4 fo = FOR(w / 256.); float ag = sin(q.x / 41. + 2. * sin(q.y / 67.)) + sin(q.y / 37. + 1.5 * sin(q.x / 59.)) + (nB.a - .5) * .5, gr = smoothstep(.0, .25, ag), p1 = min(abs(mod(q.x + 23. * sin(q.y / 38.), 120.) - 60.), abs(mod(q.y + 19. * sin(q.x / 51.), 104.) - 52.)), fr1 = 1. - smoothstep(4., 14., px);
vec3 k = mix(vec3(.082, .108, .036), vec3(.150, .150, .066), nB.a) * (.8 + .4 * nC.a); k = mix(k, mix(vec3(.030, .043, .016), vec3(.072, .082, .030), fo.g) * mix(1., .35 + 1.0 * fo.r, fr1), gr * mix(.45, .95, smoothstep(.4, 2., px))); k = mix(k, vec3(.30, .26, .20) * (.85 + .3 * nC.b), (1. - smoothstep(1.5 - aa, 1.6 + aa, p1)) * min(1., 1.6 / aa));
float gl0 = golet(q) + (nB.b - .5) * .3; k = mix(k, vec3(.27, .25, .21), 1. - smoothstep(1.10, 1.12 + aa / 40., gl0)); float gs = 1. - smoothstep(1., 1.02 + aa / 40., gl0); k = mix(k, vec3(.016, .042, .044), gs); gloss += gs * .9;
float kn = smoothstep(4.2, 7.5 + aa, e) * smoothstep(8., 11.5 + aa, av); tc = mix(tc, k, kn); }
if (px < .8 && uSun.y > .04) { vec2 sg = vec2(uSun.x * KC + uSun.z * KS, uSun.z * KC - uSun.x * KS) / max(uSun.y, .16), qs = q + sg * 4.1, is = floor(qs / bz), fs = qs - is * bz, e3 = min(fs, bz - fs); bool dk = e3.x < e3.y; float a3 = dk ? fs.y : fs.x, l3 = dk ? bz.y : bz.x, ee = dk ? e3.x : e3.y, cv = dk ? abs(mod(qs.x + 240., 480.) - 240.) : 99., kn = cv < 48. ? 10. : 5.9; float t3 = fract(a3 / 16.) * 16. - 8.; vec2 d3 = vec2(t3, ee - kn); float sl = length(sg), r3 = length(d3 * vec2(1., 1.)) + (nC.a - .5) * 1.6; if (mod(is.x * 3. + is.y * 5., 7.) < 3.5 && a3 > 16. && a3 < l3 - 16. && pk < .5) tc *= 1. - .52 * (1. - smoothstep(1.7, 2.5, r3)) * (1. - uOvc) * (1. - smoothstep(.4, .8, px)); }
if (fa * (1. - ko) > 0.) { // the picture repeats every 10 x 5 blocks: each repeat starts at another block, quarters differ in colour, and far out the blocks melt into them
vec2 sb = floor((id + .5) / vec2(10., 5.)), kay = floor(vec2(hash2(sb + 1.7) * 9.99, hash2(sb + 9.2) * 4.99)), sq = vec2((q.x + kay.x * bz.x) / 960., fract((q.y + kay.y * bz.y) / 390.) * .496 + (town > .62 ? .502 : .002)); vec3 sh = lin(texture2D(tSeh, sq).rgb) * mix(vec3(1.02, .90, .78), vec3(1.25, 1.05, .82), R.g);
float hq = hash2(floor((id + .5) / vec2(5., 6.)) + 3.7), h3 = hash2(floor((id + .5) / vec2(2., 3.)) + 8.1), m1 = nA.b * .6 + nL.a * .4; vec3 sem = hq < .40 ? vec3(.172, .120, .088) : hq < .62 ? vec3(.158, .150, .138) : hq < .80 ? vec3(.222, .200, .170) : hq < .90 ? vec3(.128, .146, .166) : vec3(.120, .128, .070); sem = mix(sem, mix(vec3(.168, .132, .102), vec3(.140, .137, .112), smoothstep(24., 70., px)), .35 + .45 * smoothstep(24., 70., px)) * (.80 + .40 * h3); sem = mix(sem, vec3(.088, .096, .046), .75 * smoothstep(.50, .62, m1) * (1. - R.g) * (1. - smoothstep(.45, .8, town))); sem *= .86 + .28 * nB.a;
sh = mix(sh * sh * 2.6 + sh * .30, sem, .16 + .56 * smoothstep(6., 26., px)); { float b1 = abs(mod(q.x + 480., 960.) - 480.), b2 = abs(mod(q.y + 468., 936.) - 468.); sh = mix(sh, vec3(.088, .087, .086), max(.55 * (1. - smoothstep(8. - aa, 8. + aa, av)) * min(1., 14. / aa), .7 * (1. - smoothstep(11. - aa, 11. + aa, min(b1, b2))) * min(1., 24. / aa))); } tc = mix(tc, sh, fa * (1. - ko) * (1. - .85 * step(bd, bw))); } col = mix(col, tc, max(tk, st * (1. - ko) * smoothstep(.10, .45, tk)) * .96); /* asphalt keeps its colour where the town fades into the fields */ rough *= 1. - tk * .85; dn *= 1. - tk * .7; N = normalize(mix(N, vec3(0., 1., 0.), tk * .4)); asf = st * tk * (1. - ko);
float LL = 0.; if (uNight > .01) {                   // street lamps: both directions on their own, faded into one lamp over the crossing, so that no edge runs through the light
vec2 sg = floor(q / bz + .5), n1 = vec2(sg.x, id.y), n2 = vec2(id.x, sg.y); float uz = smoothstep(1.2, 5., px), al1 = f.y, al2 = f.x, s1 = hash2(n1 + .7), s2 = hash2(n2 + 5.3);
float i1 = floor(al1 / 32.), i2 = floor(al2 / 32.), d1 = min(abs(al1 - 16.), min(abs(al1 - 48.), min(94. - al1, al1 + 30.))), d2 = min(abs(mod(al2, 32.) - 16.), 99.);
float p1 = mix(exp(-d1 * d1 / 95.) * (.62 + .62 * hash2(n1 + i1 * 7.3 + 1.9)) + .20, .46, uz), p2 = mix(exp(-d2 * d2 / 95.) * (.62 + .62 * hash2(n2 + i2 * 5.1 + 8.2)) + .20, .46, uz);
p1 *= mix(.70 + .45 * s1, .25 + 1.9 * s1 * s1, uz); p2 *= mix(.70 + .45 * s2, .25 + 1.9 * s2 * s2, uz); vec2 en = max(e2 - 3.4, 0.); p1 *= exp(-en.x * en.x / mix(22., 60., uz)); p2 *= exp(-en.y * en.y / mix(22., 60., uz));
LL = (1. - ki) * (1.05 * sqrt(p1 * p1 + p2 * p2) + 1.5 * (1. - smoothstep(1., 3., px)) * (exp(-(d1 * d1 + (e2.x - 5.) * (e2.x - 5.)) / 3.5) + exp(-(d2 * d2 + (e2.y - 5.) * (e2.y - 5.)) / 3.5)));
}
if (uNight > .01) { float ks = mix(sonuk(id, uKar), 1. - uKar, smoothstep(9., 40., px)), ny = 1. - smoothstep(3., 15., px), mah = hash2(floor((id + .5) / vec2(5., 6.)) + 2.9), l = (LL + 1.3 * exp(-(pow(abs(fract((anY > 0 ? al : q.y) / 40.) - .5) * 40., 2.) + pow(av - 7., 2.)) / 50.)) * ny; mah = mix(1., .42 + 1.6 * mah * mah, smoothstep(.8, 4., px)); l *= mah; float lg = max(log2(px / 3.), 0.), ls = floor(lg), lf = lg - ls, le = exp2(-ls); vec2 wl = w / 2048. * le; float pa = mix(PT0(wl), PT0(wl * .5), lf), pb = mix(PT0(wl.yx * 1.7 + .3), PT0(wl.yx * .85 + .3), lf), cz = .45 + town * 1.1; float mh = smoothstep(.34, .66, nA.a * .6 + nL.a * .4), cd = smoothstep(8. + aa, 5., av) * (1. - smoothstep(30., 90., px)) * (1. + 1.6 * smoothstep(1., 6., px)), by = (1. - smoothstep(11. - aa, 11. + aa, anY > 0 ? bg : min(abs(mod(q.x + 960., 1920.) - 960.), abs(mod(q.y + 702., 1404.) - 702.)))) * smoothstep(1., 4., px) * min(1., 26. / aa) * (1. - ko); glow += ks * uNight * tk * vec3(1., .64, .30) * by * (anY > 0 ? .62 : .30); vec3 tone = mix(vec3(1., .50, .17), vec3(.95, .90, .82), step(.80, fract(h * 91.7)) * .7); l *= .55 + .75 * mh; glow += ks * uNight * tk * vec3(1., .60, .24) * cd * (.05 + .20 * nB.a * nB.a) * (.30 + 1.1 * mh) * min(1., 9. / max(pg, 1.)); glow += ks * uNight * tk * (mix(vec3(1., .52, .17), vec3(.90, .88, .80), step(.84, hash2(floor(id / 9.) + 3.)) * .7) * (l * mix(.17, .62, smoothstep(.25, 2.5, px)) + (.016 * ny + .030 * ny * smoothstep(9., 2., e)) * (1. - ko)) + (tone * (pa * pa * 1.7 + pb * .60) * (.35 + .95 * mh) + vec3(1., .58, .25) * .038) * (1. - ny) * cz * mah * (1. - .9 * ko));
glow *= mix(vec3(1.), vec3(.92, .94, 1.16) * clamp(dot(tc, vec3(.3, .59, .11)) * 8., .30, 2.) * (.72 + .56 * nC.a), 1. - smoothstep(.3, 1.5, px)); }
}
{ float d = B.g * 6. * uTexel, we = max(5.4, .75 * uTexel), a = max(pg * .7, .25) + .10 * uTexel, ciz = 0.;
#if QL > 0
if (px < .4 && d < 26.) { float ds = 1e4, al = 0., yn = 0.; for (int i = 0; i < 6; i++) { vec4 y = uYol[i]; vec2 q = vP.xz - y.xy; float t = clamp(dot(q, y.zw), 0., uYl[i].x), e = length(q - y.zw * t); if (e < ds) { ds = e; al = t + uYl[i].y; yn = abs(dot(q, vec2(-y.w, y.z))); } } if (ds < 20.) { float k = 1. - smoothstep(.22, .4, px); d = mix(d, ds, k); a = mix(a, max(pg * .7, .05), k); float w1 = max(.075, pg * .5); ciz = k * min(1., .075 / w1 * 1.2) * (.45 + .5 * nC.a) * max(1. - smoothstep(w1 * .7, w1 * 1.3, abs(ds - 4.95)), (1. - smoothstep(w1 * .7, w1 * 1.3, yn)) * step(.55, fract(al / 10.))); } }
#endif
float c1 = (1. - smoothstep(we - a, we + a, d)) * min(1., 5.4 / we) * (1. - smoothstep(9., 40., px)) * step(uTexel, 200.) * (1. - .9 * smoothstep(.42, .60, town)), sh = (1. - smoothstep(we + a * .5, we + a + 7., d + (nC.b - .5) * 4.)) * step(px, 9.); if (B.g > .97) c1 = 0.; vec3 rc = mix(vec3(.098, .097, .096), vec3(.26, .215, .150), R.g * .25) * (.86 + .28 * nC.a); rc *= 1. - .22 * (1. - smoothstep(.6, 1.5, abs(d - 2.4))) * (1. - smoothstep(.8, 2.4, px));
#if QL > 0 && __VERSION__ >= 300
if (px < .13) { vec4 yy1 = CAK(w / 1.2), yy2 = TOP(w.yx / 5.3); rc *= 1. + (1. - smoothstep(.03, .13, px)) * (.36 * (yy1.a - .5) + .45 * (yy2.a - .5)); }
#endif
rc = mix(rc, vec3(.52, .51, .48), ciz); c1 *= 1. - smoothstep(.3, .6, flat0); sh *= 1. - smoothstep(.3, .6, flat0); col = mix(col, mix(vec3(.26, .220, .155), vec3(.40, .31, .20), R.g) * (.7 + .5 * nC.a), sh * (1. - c1) * .6 * (1. - town) * (1. - rk * .6)); col = mix(col, rc, c1); asf = max(asf, c1); if (c1 > .3) { N = normalize(mix(N, vec3(0., 1., 0.), .5)); dn *= .25; } }
if (uNight > .05 && px < 22. && town < .3 && D > 420.) { float kr = uNight * (1. - .93 * uKar) * smoothstep(420., 900., D), r0 = max(34., px * px * 2.4), dy = B.g * 6. * uTexel;
if (dy < 60. && B.g < .97 && R.r < .7) { float t = (fract(dot(w, vec2(.0163, .0098))) - .5) * 52.6; glow += kr * vec3(1., .60, .25) * smoothstep(.47, .56, nL.b * .45 + nA.a * .55) * (1.5 * exp(-(t * t + max(dy - 3., 0.) * max(dy - 3., 0.)) / r0) * min(1., 60. / r0) + .10 * exp(-dy * dy / 160.)); }
vec2 cc = floor(w / 512.); float ch = hash2(cc + 11.3); if (ch < .62 && slope < .06 && R.r < .6) { vec2 c0 = (cc + .28 + .44 * vec2(fract(ch * 71.3), fract(ch * 193.7))) * 512.; vec2 vh = normalize(V.xz + 1e-5); float vk = 1. - pow(max(vn, .035), 2.); if (length(w - c0) < 190.) for (int i = 0; i < 5; i++) { float fi = float(i); vec2 q = w - c0 - (vec2(hash2(cc + fi * 3.1), hash2(cc.yx + fi * 5.7 + 2.)) - .5) * vec2(150., 120.); float qv = dot(q, vh), l2 = max(dot(q, q) - qv * qv * vk, 0.); glow += kr * mix(vec3(1., .62, .26), vec3(.92, .95, 1.), step(.8, fract(ch * 31. + fi * .37))) * (.34 * smoothstep(0., .14, vn) * exp(-dot(q, q) / 420.) + 4.2 * exp(-l2 / max(5., px * px * 1.1)) * min(1., 14. / max(5., px * px * 1.1))); } } }
if (uSnowK > .0005 || uKar3.z > 0. || R.r > .002 && yy > 870. - uSnowK * 500. - uMv.z * 750.) { float sl = 1780. + (nL.b - .5) * 420. + (nA.b - .5) * 340. + (nB.a - .5) * 150. - uSnowK * 500. - uMv.z * 750. - cav * 2600., sn = R.r * smoothstep(sl - 90., sl + 170., yy + (nC.a - .5) * 90.) * (1. - .94 * smoothstep(.20, .36, slope - (yy - sl) * .00005 + (nR.b - .5) * .20 + (nS.b - .5) * .12 - cav * .4));
float kl = dot(col, vec3(.3, .59, .11)), dr = smoothstep(.0, .62, uSnowK) * smoothstep(.62, .24, slope + (nS.b - .5) * .16) * smoothstep(.10, .62, nB.a * .5 + uSnowK * .75);
dr *= 1. - .42 * smoothstep(.055, .018, kl) - .30 * smoothstep(.56, .74, nC.a * .55 + nB.b * .45) * (1. - smoothstep(2., 9., px)); dr *= 1. - asf * (.66 + .22 * nC.b); sn = max(sn, dr);
if (uKar3.z > 0.) sn = max(sn, (.97 - .70 * smoothstep(.48, .64, nB.a * .34 + nC.a * .2 + nL.b * .25 + nA.b * .2 - cav * 1.5)) * smoothstep(uKar3.z, uKar3.z * .55, length(vP.xz - uKar3.xy) + (nA.a - .5) * 9000.) * smoothstep(.75, .3, slope));
float sg = smoothstep(.30, .70, texture2D(tNoi, vec2(dot(w, vec2(.82, .57)) / 900., dot(w, vec2(-.57, .82)) / 150.)).a * .6 + nB.a * .4), sf = 1. - smoothstep(4., 30., px); dn += vec2(-.57, .82) * (nC.a - .5) * .9 * sn * (1. - smoothstep(.4, 2., px)) + (nA.rg - .5) * 1.1 * sn; vec3 sk = mix(vec3(.560, .625, .730), vec3(.800, .840, .900), sat(sg * .75 * sf + .55 * (1. - sf) + (nA.a - .5) * .9 - cav * 2.2)) * (.86 + .14 * nB.a + .08 * nR.b) * mix(1., .56 + .44 * smoothstep(.03, .17, kl), min(1., .32 + .42 * smoothstep(1.5, 9., px) + .55 * town)) * (1. - .12 * smoothstep(.2, .6, dt.a) * (1. - smoothstep(1500., 2000., yy))); col = mix(col, sk, sn * (1. - .46 * wood)); rough = mix(rough, 1.15, sn * .8); gloss += sn * .05; }
float wet = (1. - smoothstep(.1, 1.3, sd + (nC.b - .5) * .8)) * .55 + uWet * .36; col *= 1. - sat(wet) * .75; gloss += sat(wet) * .4;
vec3 dr = mix(vec3(nR.r - .5, nR.g - .5, 0.), vec3(0., nR.g - .5, nR.r - .5), step(.5, bxx)) * 1.5 + mix(vec3(nS.r - .5, nS.g - .5, 0.), vec3(0., nS.g - .5, nS.r - .5), step(.5, bxx)) * 1.3; N = normalize(N + vec3(dn.x, 0., dn.y) * rough * mix(.62, .22, steep) + dr * steep * rough * .50);
#if QL > 0
if (kap < .96) ts *= golge(vP);
#endif
/* from very far above: the relief is drawn a little stronger, or the land looks like a flat cloth */ { float ku = 2.4 * smoothstep(18., 70., px) * smoothstep(.10, .60, uSun.y); N = normalize(vec3(N.x * (1. + ku), N.y, N.z * (1. + ku))); }
/* from far above the eye sees woods, fields and dry land as clear colours */ float yk = smoothstep(14000., 45000., D) * (1. - uOvc) * smoothstep(.0, .45, uSun.y); if (yk > 0.) { float l = dot(col, vec3(.3, .59, .11)); col = mix(vec3(l), col, 1. + .15 * yk) * (1. + .10 * yk); col = max(col, 0.); }
float yan = -dot(V.xz, uSunH) * (1. - V.y * V.y); ts *= 1. + .26 * yan * (1. - rk) * sat(ort + .2);
if (uNight > .3) { float l = dot(col, vec3(.3, .59, .11)); float ka = uNight * (1. - town) * (1. - uOvc); col = mix(col, vec3(l), .72 * ka) * mix(1., .46 + 3.5 * min(l, .19), .8 * ka); } /* the moon shows stubble and tracks bright, ploughed land dark */
if (su > 0.) { col = mix(col, vec3(.030, .027, .020), su * .85); N = normalize(mix(N, vec3(0., 1., 0.), su * .985)); ao = mix(ao, 1., su); }
vec3 c = lit(col, N, vP, yy, ts, sunV) * mix(1., ao, .62);
if (warm > 0.) c += col * vec3(.50, .27, .12) * warm * (1. - .75 * N.y) * (uSunC.r * max(uSun.y, 0.) * .55 + uAmb.g * .30) * (1. - uOvc * .8);
if (gloss > 0.) { vec3 r = reflect(V, normalize(mix(N, vec3(0., 1., 0.), .7))); r.y = abs(r.y); c += gloss * .55 * pow(1. - abs(V.y), 4.) * skyF(r); }
#if QL > 0
if (su > 0.) { vec2 rq = w * 4.6, ri = floor(rq), rf = rq - ri - .5; float rh = hash2(ri), rt = fract(uT * 1.3 + rh * 7.), rr = length(rf + (vec2(rh, fract(rh * 7.1)) - .5) * .4), rw = exp(-pow((rr - rt * .5) * 11., 2.)) * (1. - rt) * (1. - smoothstep(9., 26., D)) * step(.25, uWet) * step(rh, .55); vec3 pn = normalize(vec3(rf.x * rw * .55 + (nC.r - .5) * .03, 1., rf.y * rw * .55 + (nC.g - .5) * .03)), r = reflect(V, pn); r.y = abs(r.y);
float ufk = smoothstep(.015, .46, r.y + (nB.b - .5) * .20 + (nC.b - .5) * .10) * (.62 + .40 * nC.a); vec3 ky = mix(uAmb, uOvcC, uOvc) * vec3(.105, .120, .095); vec3 yn = mix(ky, ayna(r), .10 + .90 * ufk);
c = mix(c, yn, su * (.035 + .965 * pow(1. - sat(dot(-V, pn)), 4.2))); vec3 hv = normalize(uSun - V); c += uSunC * ts * su * pow(max(dot(hv, pn), 0.), 900.) * 6.; }
#endif
col = c + glow;
} else { float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)); sunV = cloudSh(vec3(vP.x, yy, vP.z)) * (1. - .97 * oc) * ts; }
if (water > .004) {
vec4 nZ = px < 1.2 ? texture2D(tNoi, w / 5.3 + .2) : vec4(.5);
float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)); vec3 amb = mix(uAmb, uOvcC * 1.05, oc); float dep = max(-sd, 0.), kk = max(uTexel - 16., 0.) * .6 /* wide meshes lift the sea at a steep shore: it stays sea */, sea = 1. - smoothstep(.2 + kk, 1.2 + kk * 1.5, yy), sp = clamp((uWind - 2.) / 16., 0., 1.4), f0 = 1. - smoothstep(60., 700., D), f1 = 1. - smoothstep(500., 5000., D), f2 = 1. - smoothstep(4000., 30000., D);
vec4 wa0 = texture2D(tWav, w / 32. + uWO[0]), wa1 = texture2D(tWav, w.yx / 128. + uWO[1]), wa2 = texture2D(tWav, w / 1024. + uWO[2]); vec2 s0 = wa0.rg - .5, s1 = wa1.rg - .5, s2 = (wa2.rg + texture2D(tWav, vec2(w.x * .82 + w.y * .57, w.y * .82 - w.x * .57) / 2311. - uWO[2].yx).gr) * .62 - .62;
#if QL > 0
vec4 wa3 = texture2D(tWav, w.yx / 512. + uWO[3]); vec2 s3 = wa3.gr - .5;
#else
vec4 wa3 = vec4(.5); vec2 s3 = vec2(0.);
#endif
vec2 wq = vec2(w.x * .77 + w.y * .64, w.y * .77 - w.x * .64); float k1 = texture2D(tWav, wq / 211. + uWO[1].yx).b, k2 = texture2D(tNoi, wq / 1370. + uWO[2] * .5).b, k3 = texture2D(tNoi, wq.yx / 173. - uWO[1] * .7).b;
float gust = smoothstep(.30, .72, nA.a * .45 + nL.a * .55), lane = texture2D(tNoi, vec2(dot(w, vec2(.8, .6)) / 9000., dot(w, vec2(-.6, .8)) / 1500.)).a; float pt = .50 + .75 * gust + .35 * (lane - .5), am = (.24 + .55 * sp) * pt * mix(.55, 1., sea); vec2 sl = (mix(s0, texture2D(tWav, wq / 47. + uWO[0].yx).rg - .5, .5) * (1. - smoothstep(60., 480., D)) * .95 + s1.yx * (1. - smoothstep(180., 1100., D)) * .46 + (texture2D(tWav, wq / 211. + uWO[1].yx).rg - .5) * (1. - smoothstep(600., 3200., D)) * .24 + s3 * f1 * .20 + s2 * f2 * .24) * am; if (D < 130.) sl += (texture2D(tWav, w / 6.4 + uWO[0] * 2.).rg - .5) * (1. - smoothstep(25., 130., D)) * .55 * am; float kr = 0.;
#if QL > 1
if (uUl > .5) { float pw = sqrt(px * pg), g0 = 1. - smoothstep(.45, 2.8, pw), g1 = 1. - smoothstep(2., 11., pw); vec2 wd = normalize(uWn + 1e-4), wx = vec2(dot(w, wd), dot(w, vec2(-wd.y, wd.x))); vec4 d0 = texture2D(tWav, wx / vec2(37., 90.) + uWO[0]), d1 = texture2D(tWav, wx / vec2(149., 330.) + uWO[1].yx); vec2 v = (d0.rg - .5) * vec2(1., .42) * g0 * 1.15 + (d1.rg - .5) * vec2(1., .45) * g1 * .80; sl += (wd * v.x + vec2(-wd.y, wd.x) * v.y) * am; kr = ((d0.b - .5) * g0 + (d1.b - .5) * g1) * am * 2.2; }
#endif
float s2v = (.0028 + .0050 * sp) * (2.6 - f0 - .6 * f1) * pt;
#if QL > 0
if (uWet > .1 && D < 70.) { vec2 rq = w * 1.3, ri = floor(rq), rf = rq - ri - .5; float rh = hash2(ri), rt = fract(uT * 1.1 + rh * 7.), rr = length(rf + (vec2(rh, fract(rh * 7.1)) - .5) * .4), rw = exp(-pow((rr - rt * .55) * 16., 2.)) * (1. - rt) * (1. - smoothstep(25., 70., D)); sl += rf / max(rr, .05) * rw * .5 * uWet; }
#endif
vec3 n = normalize(vec3(-sl.x, 1., -sl.y)); float cv = max(dot(-V, n), .03); vec3 r = reflect(V, n); r.y = abs(r.y) + sqrt(s2v) * .35; r = normalize(r); float F = .02 + .98 * pow(1. - cv, 5.) / (1. + 10. * sqrt(s2v));
vec3 H = normalize(uSun - V); vec2 dq = -H.xz / max(H.y, .05) - sl; float pr = exp(-dot(dq, dq) / (2. * s2v)) / (2. * PI * s2v), Fh = .02 + .98 * pow(1. - max(dot(H, uSun), 0.), 5.); vec3 spec = uSunC * min(Fh * pr / (4. * max(-V.y, .04) * pow(H.y, 4.)) * PI * .34, 16.) * smoothstep(-.01, .05, uSun.y) * sunV;
float road = min(pr * s2v * 6.28, 1.); spec *= mix(1., .35 + 2.2 * smoothstep(.50, .82, wa0.b * f0 + mix(k3, k1, .45) * (1. - f0) + (k2 - .5) * .3), .7 * (1. - smoothstep(1.2, 5., px)));
F /= 1. + .85 * F * sea;                            // waves never mirror like glass, not even far out
vec3 rfl = skyF(r); rfl = min(mix(rfl, ayna(r), .58), rfl * 1.22 + .01);              // ripples smear the clouds: sharp white ones look like ice
vec3 deep = mix(vec3(.0058, .0300, .0560), vec3(.0050, .0460, .0720), R.b) * (.72 + .56 * nL.a) * (.86 + .28 * nA.a), turq = mix(vec3(.022, .140, .140), vec3(.022, .290, .275), R.b), bot = mix(vec3(.205, .176, .118), vec3(.33, .29, .205), R.b) * (.75 + .5 * nB.a);
vec3 wc = mix(bot * vec3(.62, .92, .88), turq, 1. - exp(-dep * mix(1.5, .75, R.b))); wc = mix(wc, deep, 1. - exp(-pow(dep / mix(4.2, 8.5, R.b), 1.35))); wc = mix(wc, turq * .8, .30 * smoothstep(.55, .72, nA.a) * R.b * (1. - smoothstep(9., 15.5, dep))); wc = mix(vec3(.018, .062, .058) + bot * .2 * exp(-dep * .9), wc, sea);
wc *= clamp(1. + kr * sea, .55, 1.7);
wc += vec3(.004, .030, .028) * max(mix(.5, wa1.b * .6 + k1 * .4, f1) - .45, 0.) * (1. + 2.5 * pow(max(dot(V.xz, uSunH), 0.), 3.)) * sea * (.6 + sp);
vec3 o = mix(wc * (uSunC * max(uSun.y, 0.) * sunV * 1.05 + amb * .85), rfl * mix(1., .93, uOvc), F) + spec; o += vec3(.6, .7, .9) * uFl.w * .05 * F;
float fo = 0.; if (px < 60.) { float ph = dep * 2.6 + uT * .55 + (nB.a - .5) * 9. + s1.x * 2.; fo = pow(.5 + .5 * sin(ph), 5.) * max(0., exp(-dep / .75) - .10) * 1.1 * smoothstep(.34, .62, nB.b * .55 + nC.b * .45); fo += max(0., exp(-dep / .10) - .05) * .70 * smoothstep(.25, .6, nC.a); fo *= (.45 + .6 * smoothstep(.1, .9, sp)) * (.5 + .9 * nL.b) * (1. - smoothstep(15., 60., px)) * mix(.12, 1., sea); }
float ww = smoothstep(.10, 1.05, sp) * (.55 + .8 * gust); if (ww > .02 && D < 12000.) { fo += (beyaz(w, vec2(57., 41.), 0., px, ww * .55 + max(sp - .6, 0.) * .5, nC.b, nZ.b) + beyaz(w, vec2(139., 97.), 1., px, ww * .8 - .16 + max(sp - .6, 0.) * .5, nC.b, nZ.b)) * sea; }
o = mix(o, (uSunC * max(uSun.y, 0.) * sunV + amb) * .80, sat(fo * .9 + ww * .020 * smoothstep(1500., 7000., D) * sea)); col = mix(col, o, water);
}
vec3 so = aerial(col, V, D, yy); { float k = .62 * smoothstep(9000., 32000., D) * smoothstep(5000., 16000., uCY) * (1. - smoothstep(.12, .5, uSun.y)); if (k > 0.) so = mix(so, vec3(dot(so, vec3(.3, .59, .11))) * vec3(.98, .97, 1.10), k); }   // evening from great height: grey blue, not ink
finish(so, 1.);
}`;
function mkLevel(k) {
const t = T0 * Math.pow(2, k), A = new Uint8Array(262144), B = new Uint8Array(262144), L = { k, t, A, B, H: new Float32Array(65536), tA: dataTex(A, 256, 256, { nomip: 1 }), tB: dataTex(B, 256, 256, { nomip: 1 }), x0: 0, x1: 0, z0: 0, z1: 0, job: null, fade: 0, max: 0, mesh: null, geo: null, u: null };
const u = L.u = { uTA: { value: L.tA }, uTB: { value: L.tB }, uTC: { value: null }, uOff: { value: new THREE.Vector2() }, uC: { value: t }, uSt: { value: 1 }, uXm: { value: 0 }, uSm: { value: 0 }, uTD: { value: null }, uTz: { value: v3(0, 0, 1024) }, uFade: { value: 0 }, uHalf: { value: 1 }, uTx: { value: new THREE.Vector4() }, uTy: { value: new THREE.Vector4() }, uTexel: { value: t } };
L.geo = keep(new THREE.BufferGeometry()); L.mesh = new THREE.Mesh(L.geo, mat(TVS, TFS, Object.assign({}, UT, u, ZEM.UZ, GU))); L.mesh.frustumCulled = false; L.mesh.renderOrder = 20 + k; L.mesh.visible = false; L.mesh.matrixAutoUpdate = false; V.scene.add(L.mesh); return L;
}
function grid(n, step) {
NC = n; ST = step; NM = n * step; WN = Math.min(248, NM + 40); const m = n + 1, p = new Int16Array(m * m * 3); for (let j = 0, i = 0; j < m; j++) for (let e = 0; e < m; e++, i += 3) { p[i] = e - n / 2; p[i + 2] = j - n / 2; } if (pos) pos.dispose && pos.dispose(); pos = new THREE.BufferAttribute(p, 3); IDX = [];
const cells = Array.from({ length: S }, () => []); for (let j = 0; j < n; j++) for (let e = 0; e < n; e++) { const a = Math.atan2(j + .5 - n / 2, e + .5 - n / 2); cells[Math.min(S - 1, Math.floor((a + PI) / (2 * PI) * S))].push(j * n + e); }
for (let v = 0; v < 5; v++) { const h0 = n / 4 + (v & 1), g0 = n / 4 + (v >> 1), one = [], st = [0]; for (let s = 0; s < S; s++) { for (const c of cells[s]) { const e = c % n, j = (c / n) | 0; if (v < 4 && e >= h0 && e < h0 + n / 2 && j >= g0 && j < g0 + n / 2) continue; const a = j * m + e; one.push(a, a + m, a + m + 1, a, a + m + 1, a + 1); } st.push(one.length); } const ix = new Uint16Array(one.length * 2); ix.set(one); ix.set(one, one.length); IDX.push({ at: new THREE.BufferAttribute(ix, 1), st, n: one.length }); }
{ const B = [], one = [], st = [0]; for (let j = 0; j < n; j++) for (let e = 0; e < n; e++) { const b = Math.ceil(Math.hypot(e + .5 - n / 2, j + .5 - n / 2) + .71); (B[b] = B[b] || []).push(j * m + e); } for (let b = 1; b < B.length; b++) { for (const a of B[b] || []) one.push(a, a + m, a + m + 1, a, a + m + 1, a + 1); st.push(one.length); } IDX.push({ at: new THREE.BufferAttribute(new Uint16Array(one), 1), st, n: one.length }); }
for (const L of X ? LV.concat(X) : LV) { L.geo.setAttribute('position', pos); L.geo.setIndex(IDX[4].at); } k1 = -1;
}
const src = (w, h, data) => ({ isDataTexture: true, image: { width: w, height: h, data } }), pt = new THREE.Vector2();
function upload(L, x0, x1, z0, z1) {
if (L.fresh) return; for (let a = x0; a < x1;) { const ae = Math.min(x1, (a | 255) + 1); for (let b = z0; b < z1;) { const be = Math.min(z1, (b | 255) + 1), w = ae - a, h = be - b, n = w * h * 4; for (let q = 0; q < 2; q++) { const s = q ? L.B : L.A, d = stripC && stripC.length === n ? stripC : (stripC = new Uint8Array(n)); for (let j = 0, i = 0; j < h; j++) { const r = (((b + j) & 255) * 256 + (a & 255)) * 4; for (let e = 0; e < w * 4; e++) d[i++] = s[r + e]; } R.copyTextureToTexture(pt.set(a & 255, b & 255), src(w, h, d), q ? L.tB : L.tA); } b = be; } a = ae; }
}
function sample(L, i, j) { const t = L.t, x = i * t, z = j * t; GEO.all(x, z, t, o7); const k = (j & 255) * 256 + (i & 255), q = k * 4, h = o7[0] > o7[1] ? o7[0] : o7[1]; L.H[k] = h; if (h > L.max) L.max = h; let v = (h - H0) / HR * 65535 + .5 | 0; v = v < 0 ? 0 : v > 65535 ? 65535 : v; L.A[q] = v >> 8; L.A[q + 1] = v & 255; let s = o7[1] < -1e8 ? 15.8 : o7[0] - o7[1]; if (t > 60 && t < 600) { const d = GEO.nehir(x, z, t); if (d < 2 * t && (s > 0 || d < 0)) s = d < 0 ? Math.max(-16, d / t * 28 - 1) : d / t * 8; } /* a river narrower than the points would fall apart into beads */ L.B[q] = s > 15.8 ? 254 : s < -16 ? 0 : 128 + s * 8 + .5 | 0; const r = t > 300 ? 9e9 : GEO.road(x, z) / (6 * t); L.B[q + 1] = r > 1 ? 255 : r * 255 | 0; L.B[q + 2] = t > 1200 ? 0 : GEO.town(x, z) * 255 | 0; L.B[q + 3] = (o7[6] > .5 ? o7[4] : o7[5]) * 255 | 0; }
function normals(L, x0, x1, z0, z1, X0, X1, Z0, Z1) { const H = L.H, A = L.A; for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) { const a = i > X0 ? i - 1 : i, b = i < X1 - 1 ? i + 1 : i, c = j > Z0 ? j - 1 : j, d = j < Z1 - 1 ? j + 1 : j, r = (j & 255) * 256, gx = (H[r + (b & 255)] - H[r + (a & 255)]) / ((b - a) * L.t), gz = (H[(d & 255) * 256 + (i & 255)] - H[(c & 255) * 256 + (i & 255)]) / ((d - c) * L.t), l = 127 / Math.sqrt(1 + gx * gx + gz * gz), q = (r + (i & 255)) * 4; A[q + 2] = 128.5 - gx * l | 0; A[q + 3] = 128.5 - gz * l | 0;
if (L.t >= 32 && L.B[q] > 127) { const r1 = (c & 255) * 256, r2 = (d & 255) * 256, a1 = a & 255, b1 = b & 255, i1 = i & 255, h = .52 * H[r + i1] + .08 * (H[r + a1] + H[r + b1] + H[r1 + i1] + H[r2 + i1]) + .04 * (H[r1 + a1] + H[r1 + b1] + H[r2 + a1] + H[r2 + b1]); let v = (h - H0) / HR * 65535 + .5 | 0; v = v < 0 ? 0 : v > 65535 ? 65535 : v; A[q] = v >> 8; A[q + 1] = v & 255; } } }
const sinir = () => acil > 0 ? 4 : 24; let acil = 0, tN = 0, agl0 = 0;
let tEnd = 0, gec = 0; const sira = () => { if (tN++ && (acil <= 0 || performance.now() > tEnd)) { gec = 1; return false; } return true; };
const LINES = 4, o8 = 8, tH = new Float32Array(35 * 35), tM = new Float32Array(35 * 35 * 4);
const tG = new Float32Array(35 * 35), tW = new Float32Array(35 * 35);   // ground and level of the water (-1e9: dry) of the drafted points
let sicrama = false;                             // the camera has just jumped: new rings are shown at once, not faded in
const bak = v3(); function taslak(L, X0, X1, Z0, Z1) {
V.cam.getWorldDirection(bak); { const l = Math.hypot(bak.x, bak.z) || 1; if (l > .5) { bak.x /= l; bak.z /= l; } }
const x0 = Math.floor(X0 / o8) * o8, z0 = Math.floor(Z0 / o8) * o8, nx = Math.ceil((X1 - x0) / o8) + 1, nz = Math.ceil((Z1 - z0) / o8) + 1; L.x0 = X0; L.x1 = X1; L.z0 = Z0; L.z1 = Z1; L.max = 0;
for (let j = 0, c = 0; j < nz; j++) for (let i = 0; i < nx; i++, c++) { sample(L, x0 + i * o8, z0 + j * o8); const k = ((z0 + j * o8) & 255) * 256 + ((x0 + i * o8) & 255); tH[c] = L.H[k]; tG[c] = o7[0]; tW[c] = o7[1] > o7[0] ? o7[1] : -1e9;
for (let q = 0; q < 4; q++) tM[c * 4 + q] = L.B[k * 4 + q]; }
for (let z = Z0; z < Z1; z++) { const v = (z - z0) / o8, j = Math.min(nz - 2, v | 0), b = v - j; for (let x = X0; x < X1; x++) {
const u = (x - x0) / o8, i = Math.min(nx - 2, u | 0), a = u - i, c = j * nx + i, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, k = (z & 255) * 256 + (x & 255); let h = tH[c] * w0 + tH[c + 1] * w1 + tH[c + nx] * w2 + tH[c + nx + 1] * w3, su = -1;
{ const a0 = tW[c], a1 = tW[c + 1], a2 = tW[c + nx], a3 = tW[c + nx + 1], Wm = Math.max(a0, a1, a2, a3); if (Wm > -1e8 && Math.min(a0, a1, a2, a3) < Wm - 3) { let W0 = -1e9, y = -1; if (a0 > -1e8) { W0 = a0; y = w0; } if (a1 > -1e8 && w1 > y) { W0 = a1; y = w1; } if (a2 > -1e8 && w2 > y) { W0 = a2; y = w2; } if (a3 > -1e8 && w3 > y) W0 = a3; /* level of the nearest wet corner */ const g = tG[c] * w0 + tG[c + 1] * w1 + tG[c + nx] * w2 + tG[c + nx + 1] * w3; h = Math.max(g, W0); su = clamp(128 + (g - W0) * 8, 0, 254); } }
L.H[k] = h; const e = (h - H0) / HR * 65535 + .5 | 0; L.A[k * 4] = e >> 8; L.A[k * 4 + 1] = e & 255; for (let q = 0; q < 4; q++) L.B[k * 4 + q] = tM[c * 4 + q] * w0 + tM[(c + 1) * 4 + q] * w1 + tM[(c + nx) * 4 + q] * w2 + tM[(c + nx + 1) * 4 + q] * w3 + .5 | 0; if (su >= 0) L.B[k * 4] = su; } }
for (let j = 0, kal = 28; j < nz - 1; j++) for (let i = 0; i < nx - 1 && kal; i++) {
const c = j * nx + i; let a = 1e9, b = -1e9; for (const q of [c, c + 1, c + nx, c + nx + 1]) if (tW[q] > -1e8) { a = Math.min(a, tW[q]); b = Math.max(b, tW[q]); } if (!(b - a > 5) || a > 1e8) continue; kal--;
for (let z = Math.max(Z0, z0 + j * o8); z < Math.min(Z1, z0 + j * o8 + o8); z++) for (let x = Math.max(X0, x0 + i * o8); x < Math.min(X1, x0 + i * o8 + o8); x++) sample(L, x, z);
}
normals(L, X0, X1, Z0, Z1, X0, X1, Z0, Z1); L.fade = sicrama ? 1 : 0; L.tA.needsUpdate = L.tB.needsUpdate = true;
const Q = L.ince = []; for (let z = Z0; z < Z1; z += 32) for (let x = X0; x < X1; x += 32) Q.push([x, z, Math.hypot(x + 16 - (X0 + X1) / 2 - bak.x * 24, z + 16 - (Z0 + Z1) / 2 - bak.z * 24)]); Q.sort((a, b) => b[2] - a[2]);
}
function ince(L) { const Q = L.ince; while (Q && Q.length) { const q = Q.pop(), x0 = Math.max(L.x0, q[0]), x1 = Math.min(L.x1, q[0] + 32), z0 = Math.max(L.z0, q[1]), z1 = Math.min(L.z1, q[1] + 32); if (x1 > x0 && z1 > z0) return { x0, x1, z0, z1, i: 0, ic: 1 }; } return null; }
const geri = (L, ex, ez) => { const cx = 2 * Math.floor(ex / (2 * L.t)), cz = 2 * Math.floor(ez / (2 * L.t)), h = WN / 2; return L.x1 <= L.x0 ? 999 : Math.max(cx + h - L.x1, L.x0 - cx + h, cz + h - L.z1, L.z0 - cz + h); };
function plan(L, ex, ez) {
const cx = 2 * Math.floor(ex / (2 * L.t)), cz = 2 * Math.floor(ez / (2 * L.t)), h = WN / 2, X0 = cx - h, X1 = cx + h, Z0 = cz - h, Z1 = cz + h;
if (L.x1 <= L.x0 || L.x0 >= X1 - 8 || L.x1 <= X0 + 8 || L.z0 >= Z1 - 8 || L.z1 <= Z0 + 8) { if (!sira()) return null; taslak(L, X0, X1, Z0, Z1); return null; }
const pad = 10; if (L.x0 < X0 - pad) L.x0 = X0 - pad; if (L.x1 > X1 + pad) L.x1 = X1 + pad; if (L.z0 < Z0 - pad) L.z0 = Z0 - pad; if (L.z1 > Z1 + pad) L.z1 = Z1 + pad;
const n = LINES, a = X1 - L.x1, b = L.x0 - X0, c = Z1 - L.z1, d = L.z0 - Z0, m = Math.max(a, b, c, d); if (m < 2) return null; if (m > sinir()) { if (!sira()) return null; /* one draft a frame while flying */ taslak(L, X0, X1, Z0, Z1); return null; }   // too much is missing to add it line by line
if (a === m) return { x0: L.x1, x1: L.x1 + Math.min(n, a), z0: L.z0, z1: L.z1, i: 0 }; if (b === m) return { x0: L.x0 - Math.min(n, b), x1: L.x0, z0: L.z0, z1: L.z1, i: 0 }; if (c === m) return { x0: L.x0, x1: L.x1, z0: L.z1, z1: L.z1 + Math.min(n, c), i: 0 }; return { x0: L.x0, x1: L.x1, z0: L.z0 - Math.min(n, d), z1: L.z0, i: 0 };
}
function work(L, end) {
const J = L.job, w = J.x1 - J.x0, n = w * (J.z1 - J.z0); while (J.i < n) { const e = Math.min(n, J.i + 48); for (let i = J.i; i < e; i++) sample(L, J.x0 + i % w, J.z0 + (i / w | 0)); J.i = e; if (performance.now() > end && J.i < n) return false; }
const e = L.z1 <= L.z0; L.x0 = Math.min(L.x0, J.x0); L.x1 = Math.max(L.x1, J.x1); L.z0 = e ? J.z0 : Math.min(L.z0, J.z0); L.z1 = e ? J.z1 : Math.max(L.z1, J.z1); if (L.x1 - L.x0 > 256) { if (J.x0 === L.x0) L.x1 = L.x0 + 256; else L.x0 = L.x1 - 256; } if (L.z1 - L.z0 > 256) { if (J.z0 === L.z0) L.z1 = L.z0 + 256; else L.z0 = L.z1 - 256; }
const a = Math.max(L.x0, J.x0 - 1), b = Math.min(L.x1, J.x1 + 1), c = Math.max(L.z0, J.z0 - 1), d = Math.min(L.z1, J.z1 + 1); normals(L, a, b, c, d, L.x0, L.x1, L.z0, L.z1); upload(L, a, b, c, d); L.job = null; return true;
}
const ready = (L, ex, ez) => { if (L.fresh || L.x1 <= L.x0) return false; const cx = 2 * Math.floor(ex / (2 * L.t)), cz = 2 * Math.floor(ez / (2 * L.t)), h = NM / 2 + (ST > 1 ? 3 : 1); return L.x0 <= cx - h && L.x1 > cx + h && L.z0 <= cz - h && L.z1 > cz + h; };
let fX = 1e9, fY = 0, fZ = 0;
const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), vis = new Uint8Array(S), RG = [[72, 2], [108, 2], [116, 2]]; let kMin = 0, mmLo = 0, mmHi = 0, mxLo = 0, mxHi = 0, foot = 1e9;
function mima(L, ox, oz) { const H = L.H, X = Math.round(ox / L.t), Z = Math.round(oz / L.t), q = NC / 2 + 5; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let j = L.z0; j < L.z1; j += 4) for (let i = L.x0, r = (j & 255) * 256; i < L.x1; i += 4) { const h = H[r + (i & 255)]; if (h < a) a = h; if (h > b) b = h; if (i > X - q && i < X + q && j > Z - q && j < Z + q) { if (h < c) c = h; if (h > d) d = h; } } const m = Math.min(3, .2 + (b - a) * .02) * L.t; mmLo = Math.max(-1, a - m); mmHi = b + m; if (c > d) { mxLo = mmLo; mxHi = mmHi; } else { mxLo = Math.max(-1, c - m); mxHi = d + m; } }
function reach(cam, oy) { const P = cam.projectionMatrix.elements, e = cam.matrixWorld.elements; let m = 0; for (let q = 0; q < 4; q++) { const x = ((q & 1 ? 1 : -1) + P[8]) / P[0], y = ((q & 2 ? 1 : -1) + P[9]) / P[5], dx = e[0] * x + e[4] * y - e[8], dy = e[1] * x + e[5] * y - e[9], dz = e[2] * x + e[6] * y - e[10]; if (dy > -.03) return 1e9; const r = (oy - mmLo) * Math.hypot(dx, dz) / -dy; if (r > m) m = r; } return m; }
function part(M, geo, I, s, r0, r1, X0, Z0, lo, hi) {
M.visible = false; if (foot < r0 - 3 * s) return;
const mg = s * 1.5 + 2; let any = 0; for (let q = 0; q < S; q++) { const a0 = q / S * 2 * PI - PI, a1 = a0 + 2 * PI / S; let v = 1; for (let w = 0; w < 6 && v; w++) { const p = fr.planes[w], n = p.normal; let o = 0; for (let e = 0; e < 5; e++) { const a = e & 1 ? a1 : e === 4 ? (a0 + a1) / 2 : a0, r = e === 4 ? r1 * 1.01 : e > 1 ? r1 : r0, x = X0 + Math.cos(a) * r, z = Z0 + Math.sin(a) * r, y = n.y > 0 ? hi : lo; if (n.x * x + n.y * y + n.z * z + p.constant > -mg) { o = 1; break; } } if (!o) v = 0; } vis[q] = v; any += v; }
if (!any) return; let g = 0, gs = 0; if (any < S) for (let q = 0; q < S; q++) if (!vis[q] && vis[(q + S - 1) % S]) { let w = 1; while (!vis[(q + w) % S]) w++; if (w > g) { g = w; gs = q; } }
const a = (gs + g) % S, c = S - g; let i0 = I.st[a], i1 = a + c <= S ? I.st[a + c] : I.n + I.st[a + c - S]; if (g === 0) { i0 = 0; i1 = I.n; }
if (I === IDX[4]) { const b = Math.ceil(foot / s) + 3, Q = IDX[5]; if (b < Q.st.length && Q.st[b] < i1 - i0) { I = Q; i0 = 0; i1 = Q.st[b]; } }
if (geo.index !== I.at) geo.setIndex(I.at); geo.setDrawRange(i0, i1 - i0); M.visible = i1 > i0; if (M.visible) { nT += (i1 - i0) / 3; nD++; }
}
return {
LV, get low() { return kLow; }, get tris() { return nT; }, get draws() { return nD; }, get pending() { return pend; }, /** seconds after a jump in which the ground may take more time per frame */ acele(dt) { return acil > 0 ? (acil -= dt, true) : false; }, get taslak() { return LV.reduce((a, L) => a + (L.ince ? L.ince.length : 0), 0); }, grid,
init() {
UT.tNoi.value = T.noi; UT.tFld.value = T.fld; UT.tFo.value = T.fo; UT.tFl2.value = T.fl2; UT.tFl3.value = T.fl3; UT.tDet.value = T.det; UT.tUc.value = T.uc || null; UT.tSeh.value = T.seh; UT.tCov.value = T.cov; UT.tWav.value = T.wav;
const r = GEO.raster, n = r.N, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = r.M[i * r.CH + 2] * 255; d[i * 4 + 1] = r.COL[i] * 255; d[i * 4 + 2] = r.M[i * r.CH + 1] * 255; d[i * 4 + 3] = 255; } UT.tReg.value = dataTex(d, n, n, { clamp: 1, nomip: 1 }); if (GL2) UT.tReg.value.wrapS = UT.tReg.value.wrapT = THREE.MirroredRepeatWrapping;
for (let k = 0; k < NL; k++) LV.push(mkLevel(k)); LV.forEach((L, k) => { L.u.uTC.value = (LV[k + 1] || L).tA; L.u.uTD.value = LV[Math.min(NL - 1, k + 2)].tA; });
{ const u = {}; for (const k in LV[0].u) { const v = LV[0].u[k].value; u[k] = { value: v && v.clone && !v.isTexture ? v.clone() : v }; } u.uXm.value = 1; const geo = keep(new THREE.BufferGeometry()), M = new THREE.Mesh(geo, mat(TVS, TFS, Object.assign({}, UT, u, ZEM.UZ, GU))); M.frustumCulled = false; M.renderOrder = 19; M.visible = false; M.matrixAutoUpdate = false; V.scene.add(M); X = { geo, mesh: M, u }; }
this.size();
},
size() { grid(...RG[qual]); },
fill(ex, ey, ez, agl, ms) {
{ const a = Math.hypot(ex - fX, ez - fZ, ey - fY); sicrama = a > 260 + agl * .5; fX = ex; fY = ey; fZ = ez; if (sicrama) acil = 1.5; }
const kesme = sicrama && agl < 600, t0 = performance.now(), end = t0 + (kesme ? Math.max(ms, 20) : ms); tEnd = kesme ? t0 + 700 : end; gec = 0; kMin = clamp(Math.floor(Math.log2(Math.max(agl, 1) / (NM * .55) / T0)), qual < 1 && hizli ? 1 : 0, NL - 4); pend = 0; let guard = 0; tN = 0; agl0 = agl;
for (let k = NL - 1; k >= kMin; k--) { const L = LV[k]; if (!L.job) continue; const g = geri(L, ex, ez), J = L.job; if (g > sinir() || J.ic && g > 1) { if (J.ic) L.ince.push([J.x0, J.z0, 0]); L.job = null; plan(L, ex, ez); } }
if (kesme) { for (let k = NL - 1; k >= kMin; k--) if (!LV[k].job) LV[k].job = plan(LV[k], ex, ez); const L = LV[kMin]; for (let n = 0; n < 8 && !L.job && (L.job = ince(L)); n++) work(L, Infinity); }
while (guard++ < 400) {
let b = null, bv = 0; for (let k = NL - 1; k >= kMin; k--) { const L = LV[k]; if (!L.job) L.job = plan(L, ex, ez) || ince(L); if (!L.job) continue; const rd = ready(L, ex, ez), v = L.job.ic ? .9 - k * .05 : rd ? 1 + Math.max(Math.abs(ex / L.t - (L.x0 + L.x1) / 2), Math.abs(ez / L.t - (L.z0 + L.z1) / 2)) : 1000 + k; if (v > bv) { bv = v; b = L; } }
if (!b) { if (gec) pend = 1; break; } if (b.job.x1 - b.job.x0 > 0 && !work(b, end)) { pend = 1; break; } if (performance.now() > end) { pend = 1; break; }
}
},
update(dt, snap, agl) {
const cam = V.cam, ox = V.org.x + cam.position.x, oy = V.org.y + cam.position.y, oz = V.org.z + cam.position.z; let k0 = NL; for (let k = NL - 1; k >= kMin; k--) { if (!ready(LV[k], ox, oz)) break; k0 = k; }
for (let k = 0; k < NL; k++) { const L = LV[k]; if (k < k0) L.fade = 0; else L.fade = snap || k === NL - 1 ? 1 : Math.min(1, L.fade + dt * 1.6); } kLow = k0; nT = nD = 0;
pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const K = LV[Math.min(k0, NL - 1)]; if (k0 !== k1 || snap || acil > 1.3 || frame % 8 === 0) mima(K, ox, oz); /* after a cut the heights of the old place would hide the ground */
foot = reach(cam, oy); if (foot > NM / 2 * K.t * .92) foot = 1e9; X.mesh.visible = false; const showX = ST > 1 && k0 < NL && K.fade >= 1 && agl < K.t * 45; if (k0 !== k1 || !showX) xf = 0; if (showX) xf = snap || acil > 0 ? 1 : Math.min(1, xf + dt * 1.6); /* after a cut at once: fading in it lies on the height of the coarse ring, metres off */ k1 = k0;
for (let k = 0; k < NL; k++) {
const L = LV[k], M = L.mesh, u = L.u; if (k < k0) { M.visible = false; continue; } const t = L.t, s = t * ST, cx = 2 * Math.floor(ox / (2 * s)), cz = 2 * Math.floor(oz / (2 * s)), CX = cx * ST, CZ = cz * ST, H = NM / 2 * t; u.uC.value = s; u.uSt.value = ST;
u.uOff.value.set(cx * s - ox, cz * s - oz); u.uHalf.value = k === NL - 1 ? 1e9 : H - 2 * s; u.uFade.value = L.fade; u.uTx.value.set(((CX & 255) + .5) / 256, ((CZ & 255) + .5) / 256, 0, 0); u.uTy.value.set((((CX / 2) & 255) + .5) / 256, (((CZ / 2) & 255) + .5) / 256, 0, 0); u.uSm.value = ST > 1 && k < NL - 1 ? 1 : 0; if (k < NL - 2) u.uTz.value.set((((CX / 4) & 255) + .5) / 256, (((CZ / 4) & 255) + .5) / 256, 1024); else u.uTz.value.set(u.uTy.value.x, u.uTy.value.y, 512);
const hole = f => IDX[(2 * Math.floor(ox / (2 * f)) - 2 * cx) / 2 + (2 * Math.floor(oz / (2 * f)) - 2 * cz) / 2 * 2]; let I = IDX[4], r0 = 0; const hi0 = Math.max(L.max, 1) - oy, lo = k === k0 ? mmLo - oy : -oy - (H > 30000 ? H * H * 2 / 12742000 : 0), hi = k === k0 ? Math.min(hi0, mmHi - oy) : hi0; if (k > k0) { I = hole(s / 2); r0 = H * .5 * .96; }
if (k === k0 && showX) {                 // the patch with full steps in the middle of the finest ring
I = hole(t); r0 = H * .5 * .96; const w = X.u, x = 2 * Math.floor(ox / (2 * t)), z = 2 * Math.floor(oz / (2 * t)); w.uTA.value = L.tA; w.uTB.value = L.tB; w.uTC.value = u.uTC.value; w.uTexel.value = t; w.uC.value = t; w.uSt.value = 1; w.uFade.value = xf; w.uHalf.value = NC / 2 * t - 2 * t; w.uOff.value.set(x * t - ox, z * t - oz); w.uTx.value.set(((x & 255) + .5) / 256, ((z & 255) + .5) / 256, 0, 0); w.uTy.value.set((((x / 2) & 255) + .5) / 256, (((z / 2) & 255) + .5) / 256, 0, 0);
part(X.mesh, X.geo, IDX[4], t, 0, NC / 2 * t * 1.4143, w.uOff.value.x, w.uOff.value.y, mxLo - oy, Math.min(hi0, mxHi - oy));
}
part(M, L.geo, I, s, r0, H * 1.4143, u.uOff.value.x, u.uOff.value.y, lo, hi);
}
for (let i = 0; i < 3; i++) { const L = LV[Math.min(NL - 1, k0 + i)], s = i ? i > 1 ? 'uHC' : 'uHB' : 'uHA'; HU[s].value = L.tA; if (i < 2) HU[i ? 'uBB' : 'uBA'].value = L.tB; HU.uHo.value[i].set(L.u.uTx.value.x, L.u.uTx.value.y, L.u.uOff.value.x, L.u.uOff.value.y); HU.uHt.value.setComponent(i, L.t); HU.uHh.value.setComponent(i, L.u.uHalf.value); }
{ const L = LV[Math.min(NL - 1, k0 + 3)]; HU.uHD.value = L.tA; const cx = 2 * Math.floor(ox / (2 * L.t * ST)) * ST, cz = 2 * Math.floor(oz / (2 * L.t * ST)) * ST; HU.uHq.value.set(((cx & 255) + .5) / 256, ((cz & 255) + .5) / 256, cx * L.t - ox, cz * L.t - oz); HU.uXh.value.set(NC / 2 * LV[Math.min(NL - 1, k0)].t, L.t); }
}
};
})();
const SK = GEO.SOKAK, a7 = [0, 0, 0, 0, 0, 0, 0], g2 = [0, 0];
const toGrid = (x, z) => { const u = x * SK.c + z * SK.s, v = -x * SK.s + z * SK.c; g2[0] = u + 90 * Math.sin(v / 740 + 1) + 40 * Math.sin(v / 310); g2[1] = v + 80 * Math.sin(u / 690); return g2; };
const fromGrid = (a, b) => { let u = a, v = b; for (let i = 0; i < 6; i++) { const w = v; v = b - 80 * Math.sin(u / 690); u = a - 90 * Math.sin(w / 740 + 1) - 40 * Math.sin(w / 310); } g2[0] = u * SK.c - v * SK.s; g2[1] = u * SK.s + v * SK.c; return g2; };
let siteMi = null;                                    // inside a big single building of a town (set by SEH)
const MEVZI = [], mevziMi = (x, z, m) => { for (let i = 0; i < MEVZI.length; i += 2) { const a = x - MEVZI[i], b = z - MEVZI[i + 1]; if (a * a + b * b < m * m) return true; } return false; }, acikMi = (x, z, m) => siteMi && siteMi(x, z) || mevziMi(x, z, m); let mevS = '', mevT = 0;
function mevziBak() { if (typeof SAVUN === 'undefined' || !SAVUN.bat || performance.now() - mevT < 700) return false; mevT = performance.now(); let g = ''; const L = []; for (const B of SAVUN.bat) { if (B.tr || B.durum === 'yol') continue; for (const e of B.birim) { L.push(e.x, e.z); g += Math.round(e.x / 12) + ',' + Math.round(e.z / 12) + ';'; } } if (typeof TAARRUZ !== 'undefined' && TAARRUZ.rampa) for (const q of TAARRUZ.rampa) if (!q.tr && q.e) { L.push(q.e.x, q.e.z); g += Math.round(q.e.x / 12) + ',' + Math.round(q.e.z / 12) + ';'; }
if (typeof window !== 'undefined' && window.MEVZI_YER) for (const p of window.MEVZI_YER) { L.push(p[0], p[1]); g += Math.round(p[0] / 12) + ',' + Math.round(p[1] / 12) + ';'; }
if (g === mevS) return false; mevS = g; const E = MEVZI.concat(L); MEVZI.length = 0; MEVZI.push(...L); return E; }
const park = (i, j) => ((i * 7 + j * 13) % 17 + 17) % 17 < 2;
const koru = (i, j) => { const A = Math.floor(i / 5), B = Math.floor(j / 6), k = mod(A * A * 3 + B * B * 5 + A * B * 7 + A * 11 + B * 2, 31), a = i - A * 5, b = j - B * 6; return k < 1 ? a < 4 && b < 4 : k < 3 ? a > 0 && a < 4 && b < 3 : k < 5 && a > 1 && a < 4 && b > 0 && b < 3; };
const koruluk = (u, v) => Math.sin(u / 41 + 2 * Math.sin(v / 67)) + Math.sin(v / 37 + 1.5 * Math.sin(u / 59));
const golet = (u, v) => { const A = Math.floor(u / 480), B = Math.floor(v / 468), k = mod(A * A * 3 + B * B * 5 + A * B * 7 + A * 11 + B * 2, 31), a = (u - A * 480 - (k < 1 ? 192 : 240)) / 62, b = (v - B * 468 - (k < 1 ? 156 : 117)) / 36; return k < 3 ? Math.sqrt(a * a + b * b) : 9; };
function tiles(o) {
const MAP = new Map(), F = { x: 1e9, z: 1e9, y: 0, dx: 0, dy: 0, dz: 0, dirty: true }, tmp = new Float32Array(6000 * o.st), buf = new Float32Array(o.max * o.st), ib = new THREE.InstancedInterleavedBuffer(buf, o.st, 1), sp = new THREE.Sphere(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), dir = v3(); let ring = [], ringR = 0, n = 0, n2 = 0, wait = 0, rho = 1; const JB = { k: -1, st: null }; ib.setUsage(THREE.DynamicDrawUsage); const M2 = o.two || 0, buf2 = M2 ? new Float32Array(M2 * o.st) : null, ib2 = M2 ? new THREE.InstancedInterleavedBuffer(buf2, o.st, 1) : null; if (ib2) ib2.setUsage(THREE.DynamicDrawUsage);
const S = { ib, ib2, buf, anchor: { x: 0, z: 0 }, get n() { return n; }, get n2() { return n2; }, get wait() { return wait; }, get rho() { return rho; }, yik(L) { const t = o.size; for (let q = 0; q < L.length; q += 2) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) MAP.delete((Math.floor((L[q] + i * 45) / t) + 2000) * 4096 + Math.floor((L[q + 1] + j * 45) / t) + 2000); JB.k = -1; F.dirty = true; }, clear() { MAP.clear(); JB.k = -1; F.dirty = true; },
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
UT.uKar = { value: 0 }; UT.uGecY = { value: 0 };          // … and the night for the lamps outside the towns: headlights are covered in a blackout
let karB = null; if (typeof BUS !== 'undefined' && BUS.on) BUS.on('karartma', d => { karB = { S: typeof OPS !== 'undefined' ? OPS.S : null, on: !!(d && d.on) }; });
const sonSira = (i, j) => { const f = v => v - Math.floor(v), a = f(mod(Math.floor((i + .5) / 5), 64) * .7549 + mod(Math.floor((j + .5) / 6), 64) * .5698 + .13), c = f(mod(i, 128) * .7549 + mod(j, 128) * .5698 + .41); return (.045 + .62 * a + .36 * c) / 1.04; };
const sonMu = (i, j) => { const f = v => v - Math.floor(v), c = f(mod(i, 128) * .7549 + mod(j, 128) * .5698 + .41); for (const q of UT.uSon.value) if (Math.hypot((i + .5 - q.x) * 96, (j + .5 - q.y) * 78) < q.z * (.72 + .42 * c)) return true; return false; };
const SEH = (() => {
let algak = false; /* eye near the ground: the first rows hide the far ones */
const RN = [1700, 2700, 4700, 6500], RB = [6500, 10000, 15000, 24000], RD = [0, 130, 240, 340], NCAP = [1400, 2900, 9800, 18000], BCAP = [600, 850, 2700, 6000], DCAP = [16, 1900, 8200, 14000], HS = 8;
const uHs = { value: Array.from({ length: HS }, () => new THREE.Vector4(0, 0, 1, 0)) }, UH = { uAn: { value: v3() }, uRad: { value: 1 }, uDe: { value: 0 }, uHs, uSon: UT.uSon, uKar: UT.uKar, uNight: UT.uNight, uKo: UT.uKo, uPix: UT.uPix, uSnowK: UT.uSnowY, tNoi: UT.tNoi, uDes: { value: 0 }, uOG: UT.uOG, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh, uWet: UT.uWet }, UB = Object.assign({}, UH, { uAn: { value: v3() }, uRad: { value: 1 }, uKule: { value: 1 }, uIc: UH.uRad });
const fx = n => n.toFixed(7);
const DOLU = new Map();                                                             // blocks taken by the big single buildings
function tur(i, j, D, dc, big, h) {
if (D < .13 || DOLU.has(i * 8192 + j)) return -1; if (park(i, j) && (big || h > .5)) return -1;
if (big > .6 && big < .9 && D > .5 && dc < .30 && hash(Math.floor(i / 3) + 13, Math.floor(j / 3) + 41) < (dc < .13 ? .75 : .13)) return 4; /* the harbour town has a small centre of towers too */
if (big > .9 && D > .5 && (dc < .17 || dc < .62 && hash(Math.floor(i / 5) + 31, Math.floor(j / 5) + 77) < .10)) return 4;
if (big >= .4 && dc > .5 && D > .24 && hash(Math.floor(i / 4) + 90, Math.floor(j / 4) + 17) < .15) return 3;
if (big >= .25 && dc > .34 && hash(Math.floor(i / 6) + 50, Math.floor(j / 6) - 50) < .16) return 5;
if (big > .2 && D > .42 && dc < .74) return dc < .52 ? 1 : 2;
if (big > .6 && D > .26 && hash(Math.floor(i / 5) + 9, Math.floor(j / 6) + 4) < .40) return h < .5 ? 1 : 2; /* whole quarters of flats also farther out, or the edge of the town is one carpet of equal little houses */ return 0;
}
siteMi = (x, z) => { if (GEO.town(x, z) < .2) return false; for (const t of GEO.towns) if (Math.abs(t.x - x) < t.r * 1.3 && Math.abs(t.z - z) < t.r * 1.3) { if (!SIM.has(t.id)) simge(t); break; } const q = toGrid(x, z); return DOLU.get(Math.floor(q[0] / SK.w) * 8192 + Math.floor(q[1] / SK.d)) === 1; };
const kat = (big, dc) => (big > .9 ? 20 : big > .6 ? 15.5 : 11.5) * (1.25 - dc * .8), boy = (i, j) => .66 + .72 * hash(Math.floor(i / 5) + 7, Math.floor(j / 6) + 23);           // usual height of a closed row, and of its quarter
function ocak(o) {
const MAP = new Map(), buf = new Float32Array(o.max * o.st), ib = new THREE.InstancedInterleavedBuffer(buf, o.st, 1), sp = new THREE.Sphere(), fr = new THREE.Frustum(), pm = new THREE.Matrix4(), dir = v3(), F = { x: 1e9, y: 0, z: 0, dx: 0, dy: 0, dz: 0, k: 1 }; ib.setUsage(THREE.DynamicDrawUsage);
let ring = [], rr = 0, n = 0, wait = 0, rho = 1, tam = 0, J = null; const anc = { x: 0, z: 0 };
return {
ib, buf, anc, get n() { return n; }, get wait() { return wait; }, get rho() { return rho; }, get tam() { return tam; }, clear() { MAP.clear(); J = null; F.k = 1; },
yik(L) { const t = o.size; for (let q = 0; q < L.length; q += 2) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) MAP.delete((Math.floor((L[q] + i * 55) / t) + 2000) * 4096 + Math.floor((L[q + 1] + j * 55) / t) + 2000); J = null; F.k = 1; },
her(x, z, R, f) { const t = o.size, a = Math.floor((x - R) / t), b = Math.floor((x + R) / t), c = Math.floor((z - R) / t), d = Math.floor((z + R) / t); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const c = MAP.get((i + 2000) * 4096 + j + 2000); if (!c) continue; for (let e = 0; e < c.n; e++) { const q = e * o.st, X = c.f[q] + c.x, Z = c.f[q + 2] + c.z; if ((X - x) * (X - x) + (Z - z) * (Z - z) < R * R) f(X, Z, c.f, q); } } },
update(ex, ey, ez, agl, ms, snap) {
const R = o.R(), t = o.size, m = Math.ceil(R / t) + 1; if (rr !== R) { rr = R; ring = []; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const d = Math.hypot(i, j) * t; if (d < R + t * .7) ring.push([i, j, d]); } ring.sort((a, b) => a[2] - b[2]); F.k = 1; }
if (agl > R * .85) { n = 0; wait = 0; tam = R; return n; } const ti = Math.floor(ex / t), tj = Math.floor(ez / t), end = performance.now() + ms; let ilk = true; wait = 0; tam = R * 1.5;
for (const [i, j, d] of ring) {
const k = (ti + i + 2000) * 4096 + tj + j + 2000; if (MAP.has(k)) continue; if (!ilk && performance.now() > end) { wait++; tam = Math.min(tam, Math.max(0, d - t * 1.1)); if (wait > 40) break; continue; }
const cx = (ti + i) * t, cz = (tj + j) * t; if (!J || J.k !== k) J = { k, q: 0, L: [] }; const f = o.gen(cx, cz, J, ilk ? Math.max(end, performance.now() + .5) : end); ilk = false; if (f === undefined) { wait++; tam = Math.min(tam, Math.max(0, d - t * 1.1)); continue; } J = null; MAP.set(k, f && { x: cx + t / 2, z: cz + t / 2, y: f[1], n: f.length / o.st, f }); if (f) F.k = 1;
}
if (MAP.size > ring.length * 2.6) for (const k of MAP.keys()) if (Math.hypot(Math.floor(k / 4096) - 2000 - ti, k % 4096 - 2000 - tj) * t > R * 1.6) MAP.delete(k);
V.cam.getWorldDirection(dir); if (!snap && !(F.k && frame % 4 === o.ph) && Math.hypot(ex - F.x, ez - F.z, ey - F.y) < o.step && dir.x * F.dx + dir.y * F.dy + dir.z * F.dz > .9965) return n;
F.x = ex; F.y = ey; F.z = ez; F.dx = dir.x; F.dy = dir.y; F.dz = dir.z; F.k = 0; pm.multiplyMatrices(V.cam.projectionMatrix, V.cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const st = o.st, cap = o.cap(), ax = anc.x = Math.round(ex), az = anc.z = Math.round(ez); let q = 0, all = 0;
const PL = fr.planes, ic = o.ic ? o.ic() - 40 : 0; let say = snap ? 7 : 1;
while (say-- > 0) {                              // every house on its own: distance and the sides of the picture, so that nothing of the budget is spent out of sight
q = all = 0; const Rk = R * rho; for (const [i, j] of ring) {
const c = MAP.get((ti + i + 2000) * 4096 + tj + j + 2000); if (!c) continue; const dx = c.x - ex, dz = c.z - ez, dy = c.y - ey, dc = Math.hypot(dx, dy, dz), d = dc - t * .72; if (d > (o.kule ? R : Rk) || ic > 0 && dc + t * .75 < ic) continue;
sp.center.set(dx, dy, dz); sp.radius = t * .75 + 60 + Math.max(0, d) * .10; if (!fr.intersectsSphere(sp)) continue; const ox = c.x - ax, oz = c.z - az, f = c.f; let b = q * st;
for (let e = 0, a = 0; e < c.n; e++, a += st) {
const X = f[a] + dx, Y = f[a + 1] - ey, Z = f[a + 2] + dz, D2 = X * X + Y * Y + Z * Z; if (D2 > Rk * Rk && !(o.kule && f[a + 4] >= 4 && f[a + 4] < 5 && D2 < R * R) || ic > 0 && D2 < ic * ic) continue; const D = Math.sqrt(D2), g = -(70 + D * .10); let ok = 1;
for (let k = 0; k < 4; k++) { const p = PL[k], N = p.normal; if (N.x * X + N.y * (k > 1 ? Y + (k === 2 ? 60 : 0) : Y) + N.z * Z + p.constant < g) { ok = 0; break; } } if (!ok) continue; all++; if (q >= cap) continue;
buf[b] = f[a] + ox; for (let k = 1; k < st; k++) buf[b + k] = f[a + k]; buf[b + 2] += oz; b += st; q++;
}
}
const w = all > cap ? Math.sqrt(cap * .95 / all) : all < cap * .82 && rho < 1 ? Math.sqrt(cap * .93 / Math.max(all, cap * .1)) : 1;
rho = clamp(rho * (snap ? clamp(w, .4, 1.8) : clamp(w, .92, 1.07)), .15, 1); if (w !== 1) F.k = 1; else say = 0;
}
n = q; ib.updateRange.offset = 0; ib.updateRange.count = Math.max(st, q * st); ib.needsUpdate = true; return n;
}
};
}
const kasaba = (x, z, S0, L) => { for (const t of GEO.towns) if (Math.abs(t.x - x) < t.r * 1.3 + S0 / 2 && Math.abs(t.z - z) < t.r * 1.3 + S0 / 2) return t; return null; };
function evler(x0, z0, J, end) {
const S0 = 1024, near = J.t === undefined ? J.t = kasaba(x0 + S0 / 2, z0 + S0 / 2, S0) : J.t; if (!near) return null; const L = J.L, big = near.big, u = near.ik || (near.ik = GEO.iklim(near.x, near.z)), cx = x0 + S0 / 2, cz = z0 + S0 / 2, qq = toGrid(cx, cz), qx = qq[0], qz = qq[1], i0 = Math.floor((qx - 990) / SK.w), i1 = Math.ceil((qx + 990) / SK.w), j0 = Math.floor((qz - 860) / SK.d), j1 = Math.ceil((qz + 860) / SK.d); simge(near);
for (let j = j0 + J.q; j <= j1; j++) { if (j > j0 + J.q && performance.now() > end) { J.q = j - j0; return undefined; } for (let i = i0; i <= i1; i++) {
const bx = (i + .5) * SK.w, bz = (j + .5) * SK.d; fromGrid(bx, bz); const wx = g2[0], wz = g2[1]; if (wx < x0 - 60 || wx > x0 + S0 + 60 || wz < z0 - 60 || wz > z0 + S0 + 60) continue; const h = hash(i, j), D = GEO.town(wx, wz), dc = Math.hypot(wx - near.x, wz - near.z) / near.r, T = tur(i, j, D, dc, big, h); if (T < 0) continue;
const BT = big >= .7, cl = BT ? PLAN.pay(1, i) : 0, cr = BT ? PLAN.pay(1, i + 1) : 0, ct = BT ? PLAN.pay(0, j) : 0, cb = BT ? PLAN.pay(0, j + 1) : 0, SX = (84 - cl - cr) / 84, SZ = (66 - ct - cb) / 66, MX = (cl - cr) / 2, MZ = (ct - cb) / 2, avlu = BT ? PLAN.yok(0, j, i) ? -1 : PLAN.yok(0, j + 1, i) ? 1 : 0 : 0; fromGrid(bx + 40, bz); const ax = (g2[0] - wx) / 40, az = (g2[1] - wz) / 40; fromGrid(bx, bz + 32); const cx1 = (g2[0] - wx) / 32, cz1 = (g2[1] - wz) / 32, yol = (big < 1 || D < .5) && GEO.road(wx, wz) < 140;
const put = (lx, lz, w, d, H, roof, ty, sd) => { lx = lx * SX + MX; lz = lz * SZ + MZ; w *= SX; d *= SZ; const px = wx + ax * lx + cx1 * lz, pz = wz + az * lx + cz1 * lz; if (px < x0 || px >= x0 + S0 || pz < z0 || pz >= z0 + S0) return; if (D < .3 && GEO.town(px, pz) < .14 || GEO.sea(px, pz) || mevziMi(px, pz, 34 + Math.max(w, d) * .6)) return; if (yol && GEO.road(px, pz) < Math.max(14, Math.max(w, d) * .5 + 8)) return; if (BT && PLAN.ana(near, px, pz) < 15 + (w + d) * .27) return; L.push(px - x0 - S0 / 2, GEO.h(px, pz), pz - z0 - S0 / 2, H, w, d, roof, ty + Math.floor(sd * 4000) / 4096); };
if (T === 5) { for (let e = 0; e < 2; e++) { const q = hash(i * 3 + e, j * 5 + 1); if (q < .12) continue; if (q > .82) { for (let t = 0; t < 3; t++) put((e - .5) * 42 + (t - 1) * 12, (q - .9) * 60, 9.5, 9.5, 10 + q * 5, .8, 4, q); continue; } put((e - .5) * 42, (h - .5) * 8, 36, 40 + q * 16, 7.5 + q * 5, 2.4, 3, q); if (q > .5) put((e - .5) * 42 + 6, 28, 14, 8, 6.6, 0, 1, q); } }
else if (T === 3) { const a = hash(Math.floor(i / 4), Math.floor(j / 4)), H = 27 + Math.floor(a * 6) * 3.15, sd = hash(Math.floor(i / 4), 7); if (h < .82) { put(-24, -10, 21, 20, H, 0, 1, sd); put(24, 8, 21, 20, H, 0, 1, sd); put(-24, -10, 8, 8, H + 3.4, 0, 1, .02); put(24, 8, 8, 8, H + 3.4, 0, 1, .02); if (h < .3) put(0, 25, 16, 9, 6.6, 2.2, 0, h); } else { put(0, 0, 46, 17, H * .7, 0, 1, sd); put(0, 0, 9, 7, H * .7 + 3.2, 0, 1, .02); } }
else if (T === 1) { const n = big > .9 ? 4 : 3, W0 = 84 / n, hm = kat(big, dc) * boy(i, j); if (avlu) for (let e = -1; e < 2; e += 2) { const q = hash(i * 7 + e, j * 3 + 41), H = 4.25 + Math.max(1, Math.round((hm * (.62 + .60 * q) - 4) / 3.15)) * 3.15; if (q > .08) { put(e * 33.6, avlu * 14, 16.6, 49, H, 0, 1, hash(j * 11 + e, i * 5 + 3)); if (q > .4) put(e * 33.6, avlu * (6 + q * 12), 5, 5.4, H + 2.7, 0, 1, .02); } }
for (let e = 0; e < n; e++) for (let s = -1; s < 2; s += 2) { if (s === avlu) continue; const q = hash(i * 7 + e, j * 3 + s), p = hash(j * 11 + e, i * 5 + s); if (q < .05) continue; const H = 4.25 + Math.max(1, Math.round((hm * (.62 + .75 * q) - 4) / 3.15)) * 3.15, rf = u === 'col' ? 0 : p < .5 ? 2.4 + p : 0, w = W0 - .6 - (p > .86 ? 5 : 0), d = 16 + q * 5, X = (e - (n - 1) / 2) * W0, Z = s * (32.4 - d / 2); put(X, Z, w, d, H, rf, 1, p); if (!rf && q > .3) put(X + (q - .5) * 6, Z - s * 1.5, 5.2, 4.6, H + 2.7, 0, 1, .02); } }
else if (T === 4) {
const a = .62 + .38 * D, v = hash(j + 5, i - 9), H = 30 + (h > .86 ? 118 : 74) * Math.pow(h, 1.5) * a * (1.15 - dc * .8), r = v < .30 ? 0 : v < .55 ? 1 : v < .8 ? 2 : 3;
if (r === 0) { put(0, 0, 70, 52, 9, 0, 2, .06); put(-8 + h * 14, 0, 34, 27, H, 0, 2, h * .24); put(-8 + h * 14, 0, 26, 19, H + 7, 0, 2, h * .24); }
else if (r === 1) { const k = Math.round(H * .72 / 3.15) * 3.15; put(-22, -9, 24, 23, k, 0, 2, .26 + h * .2); put(-22, -9, 11, 10, k + 4, 0, 2, .26 + h * .2); put(20, 10, 24, 23, k * .86, 0, 2, .26 + h * .2); put(20, 10, 11, 10, k * .86 + 4, 0, 2, .26 + h * .2); put(8, -24, 30, 11, 6.4, 0, 1, h); }
else if (r === 2) { put(0, 0, 60, 46, 14, 0, 2, .78); put(0, 0, 44, 34, H * .55, 0, 2, .52 + h * .2); put(0, 0, 34, 26, H * .82, 0, 2, .52 + h * .2); put(0, 0, 22, 17, H, 0, 2, .52 + h * .2); }
else { put(-14, 0, 40, 18, H * .62, 0, 2, .77 + h * .2); put(24, -8, 26, 28, H * 1.05, 0, 2, .77 + h * .2); put(24, -8, 18, 20, H * 1.05 + 5, 0, 2, .77 + h * .2); put(20, 20, 40, 14, 8, 0, 2, .3); }
}
else if (T === 2) { for (let e = 0; e < 3; e++) { const q = hash(i * 5 + e, j), p = hash(j, i * 3 + e); put((e - 1) * 28, -21 + (h - .5) * 5, 21, 18, 4.25 + Math.round(1 + q * 4) * 3.15, q < .5 && u !== 'col' ? 3.2 : 0, 1, q); put((e - 1) * 28, 21 + (h - .5) * 5, 20, 17, 4.25 + Math.round(p * 4) * 3.15, p > .45 && u !== 'col' ? 3.1 : 0, p < .2 ? 0 : 1, p); } }
else for (let e = 0; e < 8; e++) { const q = hash(i * 11 + e, j * 7), p = hash(j * 13 + e, i); if (q < (big ? .07 : .34)) continue; const w = 11.5 + p * 5.5, d = 9.5 + q * 5; put(((e & 3) - 1.5) * 21 + (p - .5) * 2, (e < 4 ? -1 : 1) * (19.5 + (q - .5) * 6), p > .5 ? w : d, p > .5 ? d : w, 3.2 + (p > .42 ? 2.9 : 0) + (p > .93 ? 2.9 : 0), u === 'col' ? 0 : 2.1 + q * 1.3, 0, p); }
} }
return L.length ? Float32Array.from(L) : null;
}
function bloklar(x0, z0, J, end) {
const S0 = 2048, near = J.t === undefined ? J.t = kasaba(x0 + S0 / 2, z0 + S0 / 2, S0) : J.t; if (!near) return null; const L = J.L, big = near.big, u = near.ik || (near.ik = GEO.iklim(near.x, near.z)), qq = toGrid(x0 + S0 / 2, z0 + S0 / 2), i0 = Math.floor((qq[0] - 1650) / SK.w), i1 = Math.ceil((qq[0] + 1650) / SK.w), j0 = Math.floor((qq[1] - 1600) / SK.d), j1 = Math.ceil((qq[1] + 1600) / SK.d); simge(near);
for (let j = j0 + J.q; j <= j1; j++) { if (j > j0 + J.q && performance.now() > end) { J.q = j - j0; return undefined; } for (let i = i0; i <= i1; i++) {
fromGrid((i + .5) * SK.w, (j + .5) * SK.d); const x = g2[0], z = g2[1]; if (x < x0 || x >= x0 + S0 || z < z0 || z >= z0 + S0) continue; const dc = Math.hypot(x - near.x, z - near.z) / near.r; if (dc > 1.25) continue; const h = hash(i, j), D = GEO.town(x, z), T = tur(i, j, D, dc, big, h); if (T < 0 || GEO.sea(x, z) || GEO.road(x, z) < (big < 1 ? 34 : 0)) continue;
const v = hash(j + 5, i - 9), a = hash(Math.floor(i / 4), Math.floor(j / 4)), H = T === 0 ? 5.2 : T === 1 ? kat(big, dc) * boy(i, j) : T === 2 ? 11 : T === 3 ? 27 + Math.floor(a * 6) * 3.15 : T === 4 ? 30 + (h > .86 ? 118 : 74) * Math.pow(h, 1.5) * (.62 + .38 * D) * (1.15 - dc * .8) : 10;
L.push(x - x0 - S0 / 2, GEO.h(x, z), z - z0 - S0 / 2, H, T + Math.floor(h * 4000) / 4096, v, T === 3 ? hash(Math.floor(i / 4), 7) : big ? .93 : .66, u === 'col' ? 1 : 0);
} } return L.length ? Float32Array.from(L) : null;
}
const SIM = new Map();
function simge(t) {
if (SIM.has(t.id)) return SIM.get(t.id); const L = []; SIM.set(t.id, L);
if (t.big >= .7) { const c = toGrid(t.x, t.z), a = Math.round(c[0] / SK.w), b = Math.round(c[1] / SK.d), m = Math.ceil(t.r * 1.35 / SK.d); for (let j = b - m; j <= b + m; j++) for (let i = a - m; i <= a + m; i++) if (koru(i, j)) DOLU.set(i * 8192 + j, 2); }
if (t.big < .35) return L; const q = toGrid(t.x, t.z), i0 = Math.round(q[0] / SK.w), j0 = Math.round(q[1] / SK.d), WANT = t.big > .9 ? [['belediye', 2, 1, 1], ['tvkule', 1, 1, 6], ['stat', 2, 2, 9], ['avm', 2, 1, 5], ['gar', 3, 1, 8], ['okul', 1, 1, 4], ['okul', 1, 1, 11], ['avm', 2, 1, 16], ['okul', 1, 1, 17]] : t.big > .6 ? [['belediye', 2, 1, 1], ['avm', 2, 1, 5], ['stat', 2, 2, 8], ['okul', 1, 1, 4], ['gar', 3, 1, 9]] : [['belediye', 2, 1, 1], ['okul', 1, 1, 4]];
const uy = (i, j, w, d) => { for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) { if (DOLU.has((i + a) * 8192 + j + b)) return false; if (park(i + a, j + b) && hash(i + a + 11, j + b + 5) <= .92) return false; fromGrid((i + a + .5) * SK.w, (j + b + .5) * SK.d); const x = g2[0], z = g2[1]; if (GEO.town(x, z) < .22 || GEO.water(x, z) || GEO.road(x, z) < 55 || GEO.slope(x, z) > 5 || t.big >= .7 && PLAN.ana(t, x, z) < 66) return false; } return true; };
for (const [tip, w, d, r0] of WANT) { let ok = false; for (let r = r0; r < r0 + 9 && !ok; r++) for (let n = 0; n < r * 8 && !ok; n++) { const s = r * 2, p = (n * 5 + r * 3) % (r * 8), e = Math.floor(p / s), k = p % s - r, i = i0 + (e === 0 ? k : e === 1 ? r : e === 2 ? -k : -r), j = j0 + (e === 0 ? -r : e === 1 ? k : e === 2 ? r : -k); if (!uy(i, j, w, d)) continue; let lo = 1e9, hi = -1e9; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const c = fromGrid((i + .06 + (w - .12) * a / 3) * SK.w, (j + .08 + (d - .16) * b / 3) * SK.d), H = GEO.h(c[0], c[1]); lo = Math.min(lo, H); hi = Math.max(hi, H); } if (hi - lo > 4.5) continue; ok = true; for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) DOLU.set((i + a) * 8192 + j + b, 1); const o = fromGrid((i + w / 2) * SK.w, (j + d / 2) * SK.d), x = o[0], z = o[1], e2 = fromGrid((i + w / 2 + .1) * SK.w, (j + d / 2) * SK.d); L.push({ tip, x, z, y: hi + .12, hdg: Math.atan2(e2[0] - x, -(e2[1] - z)) * R2D - 90 }); } } return L;
}
const IZG = `const float KC = ${fx(SK.c)}, KS = ${fx(SK.s)};
vec2 izg(vec2 w){ float u = w.x * KC + w.y * KS, v = -w.x * KS + w.y * KC; return vec2(u + 90. * sin(v / 740. + 1.) + 40. * sin(v / 310.), v + 80. * sin(u / 690.)); }
float aci(vec2 w){ float g = -w.x * KS + w.y * KC; return .311 + .7 * atan(90. / 740. * cos(g / 740. + 1.) + 40. / 310. * cos(g / 310.)); }
${SONUK}
${PLANG}
float isikVar(vec2 b){ return sonuk(b, uKar); }
`;
const EVV = `uniform vec3 uAn, uKo; uniform float uRad, uCY, uKar; uniform vec2 uOG, uSunH; uniform vec3 uSun; uniform vec4 uHs[${HS}]; varying vec4 vN, vQ, vA, vT, vX;
${YERH}
${IZG}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 4., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
float hasar(vec2 p){ float m = 0.; for (int i = 0; i < ${HS}; i++) { vec4 h = uHs[i]; if (h.w > 0.) m = max(m, h.w * (1. - smoothstep(h.z * .35, h.z, length(p - h.xy)))); } return m; }
const vec4 YOK = vec4(0., 0., -9., 1.);
void ev(vec3 b, vec2 sz, float H, float rf, float ty, float sd, float k, float an, float kr, float ds){
float cs = cos(an), sn = sin(an), up = position.y > 1.5 ? 1. : 0., hs = hasar(b.xz); float yk = fract(sd * 37.); if (hs > .72) { float z = smoothstep(.72, 1., hs); H *= 1. - z * (.30 + .45 * yk); rf *= 1. - z; }
vec3 mi = vec3(b.x * cs + b.z * sn > 0. ? -1. : 1., 1., b.z * cs - b.x * sn > 0. ? -1. : 1.), po = position * mi, no = normal * mi, q = vec3(po.x * sz.x, po.y > .5 ? H + up * rf : -4., po.z * sz.y); if (ty > 3.5 && po.y > 1.5) q.x *= .2; if (rf < .1) q.xz = clamp(po.xz, -.5, .5) * sz; if (q.y > 0.) q.y *= k; vec3 n = abs(no.y) > .5 ? normalize(vec3(0., sz.y * .5, no.z * max(rf, .001))) : no; float yan = abs(normal.x) > .5 ? 1. : 0., cati = abs(normal.y) > .5 ? 1. : 0.;
vec3 T = yan > .5 ? vec3(0., 0., 1.) : vec3(1., 0., 0.); vN = vec4(n.x * cs - n.z * sn, n.y, n.x * sn + n.z * cs, hs); vT = vec4(T.x * cs - T.z * sn, fract(sin(dot(floor(izg(b.xz + uOG) / vec2(${SK.w * 5}., ${SK.d * 6}.)), vec2(12.9898, 78.233))) * 4375.85), T.x * sn + T.z * cs, yerG(b)); vec3 p = b + vec3(q.x * cs - q.z * sn, q.y, q.x * sn + q.z * cs);
vQ = vec4(yan > .5 ? q.z : q.x, cati > .5 ? q.z : q.y, yan > .5 ? sz.y : sz.x, sz.y); vA = vec4(H, ty, sd, rf); vX = vec4(cati, kr, yan, ds); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }
`;
const EVF = `uniform float uWet; uniform float uNight, uPix, uSnowK, uDes, uDe; uniform sampler2D tNoi; varying vec4 vN, vQ, vA, vT, vX;
${LITG}
void main(){
float D = length(vP), px = D * uPix, s, h = floor(vA.z * 4096. + .5) / 4096., ty = floor(vA.y + .5), hs = vN.w, dl = 1., H = vA.x, kr = vX.y * (1. - smoothstep(.25, .5, hs)); vec3 V = vP / D, N = normalize(vN.xyz), T = vec3(vT.x, 0., vT.z), c, gl = vec3(0.); float mh = vT.y; float det = 1. - smoothstep(uDe * .80, uDe * .97, D), f1 = 1. - smoothstep(.7, 2.4, px), yk = 1. - smoothstep(.03, .10, px);
vec4 nz = texture2D(tNoi, (vQ.xy + h * 211.) / 19.);
if (vX.x > .5) {
if (ty > 2.5) { c = ty > 3.5 ? vec3(.42, .42, .40) : mix(mix(vec3(.25, .27, .28), vec3(.40, .40, .38), fract(h * 7.)), mix(vec3(.165, .205, .240), vec3(.245, .150, .112), step(.6, fract(h * 23.))), step(.74, fract(h * 11.))); c *= .82 + .18 * smoothstep(.15, .3, abs(fract(vQ.x / 1.2) - .5)) * (1. - smoothstep(.3, 1., px)); c *= .80 + .40 * nz.b; c = mix(c, vec3(.20, .11, .065), smoothstep(.60, .85, texture2D(tNoi, vec2(vQ.x * .11 + h * 7., vQ.y * .012)).b) * .55); if (px < 2. && ty < 3.5) c = mix(c, vec3(.46, .50, .52), step(.82, fract(vQ.x / 9.)) * .8); }
else if (vA.w < .1) { // felt, gravel or tiles inside a parapet; far out painted huts and coolers, near by they are real
c = mix(vec3(.150, .145, .135), vec3(.30, .27, .235), fract(h * 7.)); c = mix(c, vec3(.25, .13, .09), step(.80, fract(h * 31.)) * step(ty, 1.5) * .7); if (ty < 1.5) c = mix(c, mh < .30 ? vec3(.42, .40, .365) : mh < .52 ? vec3(.33, .20, .145) : mh < .76 ? vec3(.24, .245, .25) : vec3(.36, .315, .245), .62) * (.80 + .4 * fract(h * 47.)); vec2 q = vQ.xy, e2 = vec2(vQ.z, vQ.w) * .5 - abs(q); float ed = min(e2.x, e2.y); c *= .74 + .52 * nz.b; c = mix(c, c * .55, smoothstep(.52, .60, nz.a) * .45 * f1);
if (px < 2.4) { vec2 g = floor(q / 4.6), u = q - (g + .5) * 4.6; float f2 = f1 * (1. - det), hh = hash2(g + h * 57.), z = .55 + .9 * fract(hh * 13.); vec2 bs = hh > .90 ? vec2(1.9, 1.5) : vec2(z, z * .7); if (hh > .66 && ed > 2.6 && f2 > 0.) { vec2 a = abs(u) - bs, b = abs(u - vec2(.8, -.6)) - bs; c *= 1. - .55 * f2 * (1. - smoothstep(-.1, .1 + px * .5, max(b.x, b.y))); c = mix(c, hh > .90 ? vec3(.36, .33, .29) : fract(hh * 29.) > .55 ? (u.y < -bs.y * .3 ? vec3(.55, .56, .56) : vec3(.035, .055, .10)) : fract(hh * 29.) > .3 ? vec3(.44, .45, .45) : vec3(.12, .14, .17), f2 * (1. - smoothstep(-.1, .1 + px * .5, max(a.x, a.y)))); }
c *= 1. - .40 * f1 * step(.40, ed) * (1. - smoothstep(.4, 1.5, ed)); c = mix(c, vec3(.42, .40, .37), f1 * (1. - smoothstep(.32, .36 + px * .4, ed))); if (px < .05) c *= .9 + .2 * hash2(floor(q * 9.)); } }
else { // clay tiles: rows and gutters, older roofs with darker patches and moss
c = mix(mix(vec3(.248, .118, .074), vec3(.312, .180, .120), fract(h * 5.)), vec3(.195, .124, .094), step(.62, fract(h * 19.))); c = mix(c, vec3(.125, .120, .125), step(.88, fract(h * 11.))); c = mix(c, mh < .36 ? vec3(.385, .150, .080) : mh < .60 ? vec3(.330, .205, .130) : mh < .74 ? vec3(.165, .150, .145) : vec3(.275, .120, .078), .60) * (.84 + .32 * fract(h * 29.)); c *= .66 + .68 * nz.b; c = mix(c, vec3(.10, .095, .055), smoothstep(.56, .70, nz.a) * .35); float sl = abs(vQ.y) * 1.12, tl = 1. - smoothstep(.05, .22, px); if (tl > 0.) { vec2 r = vec2(vQ.x / .24, sl / .36), e = fract(r); float wv = sin(e.x * 6.2832); N = normalize(N + T * wv * .42 * tl); c *= 1. - tl * (.42 * smoothstep(.72, 1., e.y) + .20 * smoothstep(.0, -1., wv)); c *= 1. + tl * .30 * (hash2(floor(r) + h * 77.) - .5); } c *= 1. - .3 * f1 * (1. - smoothstep(.10, .18 + px, sl)) + .0; }
{ float kz = smoothstep(0., .62, uSnowK) * (.97 - .55 * smoothstep(.60, .76, nz.a * .6 + nz.b * .4)); c = mix(c, vec3(.81, .85, .91) * (.92 + .10 * nz.b), kz); } if (hs > .05) { float bz = nz.b * .6 + nz.a * .4, e = 1. - hs * .62; c = mix(c, vec3(.022, .020, .019), smoothstep(e - .22, e, bz) * min(1., hs * 1.6)); { float ko = texture2D(tNoi, vQ.xy / 4.3 + h * 5.).a; gl += vec3(1.5, .30, .04) * smoothstep(.86, 1., hs) * smoothstep(.60, .76, ko * .6 + bz * .5) * (.35 + .25 * sin(uT * 3. + ko * 30.)); } }
} else {
float L = vQ.z, x = vQ.x + L * .5, y = vQ.y, nr = 1. - smoothstep(.45, 1.5, px), ao = 1.; bool yan = vX.z > .5, kor = ty == 1. && yan && fract(h * 7.) < .55; float tv = floor(fract(h * 1.) * 4.); /* kinds of towers: glass, flats, grid, fins */ if (ty != 2.) tv = -1.;
float g = ty == 1. ? 3.9 : ty == 2. ? 5. : 0., nf = max(1., floor((H - g) / (ty == 0. ? 2.9 : ty == 2. ? 3.6 : 3.15) + .5)); if (ty == 3.) nf = 1.; float fl = max(1., (H - g - (ty == 0. ? 0. : .35)) / nf), nc = max(1., floor(L / (ty == 0. ? 3.1 : ty == 2. ? (tv < .5 ? 1.7 : tv > 2.5 ? 1.5 : 2.9) : 3.2) + .5)), cw = L / nc; vec2 q = vec2(x / cw, (y - g) / fl), k = floor(q), f = q - k, p = vec2((f.x - .5) * cw, f.y * fl); float r = hash2(k + vec2(floor(h * 971.), ty * 17. + vX.z * 31.)), r2 = fract(r * 57.31), r3 = fract(r * 311.7), zemin = step(y, g);
float pq = fract(h * 9.) * 8.; vec3 w = pq < 1.7 ? vec3(.52, .465, .365) : pq < 3.2 ? vec3(.58, .56, .515) : pq < 4.1 ? vec3(.49, .345, .200) : pq < 4.8 ? vec3(.48, .300, .230) : pq < 5.4 ? vec3(.355, .405, .320) : pq < 6.2 ? vec3(.37, .425, .465) : pq < 7.1 ? vec3(.42, .405, .38) : vec3(.55, .42, .30); w *= .84 + .24 * fract(h * 3.); if (ty < 1.5) w *= mh < .30 ? vec3(1.10, 1.09, 1.07) : mh < .52 ? vec3(1.05, .94, .80) : mh < .76 ? vec3(.86, .90, .95) : vec3(1.02, .99, .90); w = mix(w, mix(vec3(.47, .365, .25), vec3(.58, .50, .385), fract(h * 3.)), uDes); vec3 w0 = w;
if (ty == 1. && !kor) { float b = fract(h * 27.); vec3 w2 = b < .3 ? w * .55 : b < .55 ? vec3(.30, .16, .11) : b < .75 ? vec3(.20, .24, .28) : w * 1.12; if (fract(h * 21.) < .55) w = mix(w, w2, step(.5, fract((k.x + floor(h * 60.)) * .5)) * step(g, y)); else if (fract(h * 21.) < .75) w = mix(w, w2, step(g, y) * (1. - smoothstep(.10, .12, abs(fract(q.x) - .02))) * step(y, H - .5)); }
if (ty == 2.) w = tv < .5 ? vec3(.10, .12, .13) : tv < 1.5 ? mix(vec3(.60, .59, .56), vec3(.44, .40, .35), step(.5, fract(h * 23.))) : tv < 2.5 ? mix(vec3(.50, .47, .41), vec3(.36, .27, .20), step(.6, fract(h * 23.))) : vec3(.34, .35, .36); if (ty > 2.5) w = ty > 3.5 ? vec3(.50, .49, .47) : mix(vec3(.36, .37, .37), vec3(.25, .30, .34), fract(h * 13.)) * (.86 + .14 * step(.5, fract(x / .5)) * nr);
{ float st = texture2D(tNoi, vec2(x * .21 + h * 13., y * .017 + h * 5.)).b, yas = fract(h * 43.); w *= .84 + .30 * nz.b; w *= 1. - (.12 + .34 * yas) * smoothstep(.46, .74, st) * (.35 + .65 * smoothstep(H * .2, H, y)); w = mix(w, w * vec3(.60, .54, .48), (1. - smoothstep(.0, 1.6, y + nz.a * 1.4)) * .7); if (ty < 1.5 && yas > .62 && px < .3) w = mix(w, vec3(.33, .30, .27), smoothstep(.655, .70, nz.a) * .7); }
float hw = ty == 0. ? .58 : .78, y0 = .92, y1 = 2.3, rec = .17, bl = 0.; bool cam = false; if (ty == 1.) { float b = floor(fract(h * 13.) * 4.); bl = yan ? 0. : b < .5 ? 1. - min(1., abs(mod(k.x, 3.) - 1.)) : b < 1.5 ? 1. - mod(k.x, 2.) : b < 2.5 ? (k.x < .5 || k.x > nc - 1.5 ? 1. : 0.) : 1. - min(1., abs(k.x - floor(nc * .5))); bl *= step(0., k.y) * step(1.5, nc) * step(6., H - g * .5); if (bl > .5) { hw = min(1.15, cw * .40); y0 = .06; y1 = 2.36; } if (kor) { hw = .32; y0 = 1.35; y1 = 2.1; } }
if (ty == 2.) { if (tv < .5) { hw = cw * .475; y0 = .12; y1 = fl - .06; rec = .05; cam = true; } else if (tv < 1.5) { hw = cw * .46; y0 = .95; y1 = fl - .25; rec = 1.1; } else if (tv < 2.5) { hw = cw * .36; y0 = .7; y1 = fl - .35; rec = .45; } else { hw = cw * .40; y0 = .3; y1 = fl - .02; rec = .35; cam = true; } } if (ty == 3.) { hw = cw * .5; y0 = fl * .70; y1 = fl * .86; rec = .06; }
y1 = min(y1, fl - .12); float N0 = max(dot(-V, N), .10); vec2 vl = vec2(dot(V, T), V.y) / N0; float aa = px * .75 + .004, on = 1.; if (kor && abs(k.x - floor(nc * .5)) > .5) on = 0.; if (ty > 3.5 || k.y < 0. || y > H - .3 && ty > .5) on = 0.;
float area = 2. * hw * (y1 - y0) / (cw * fl) * on; if (kor) area = .02; vec2 mc = vec2(0., (y0 + y1) * .5), hb = vec2(hw, (y1 - y0) * .5), a0 = hb - abs(p - mc), p2 = p + vl * rec * yk, a1 = hb - abs(p2 - mc); float wn = smoothstep(-aa, aa, min(a0.x, a0.y)) * on, dp = min(a1.x, a1.y);
float sn = dot(uSun, N), ta = uSun.y / max(sn, .02); if (sn > 0. && ty < 3.5) { float dt = vX.w * (yan ? .55 : 1.), xs = x + dt * dot(uSun, T) / max(sn, .05), ho = hash2(vec2(floor(xs / 23.), h * 57.)), yS = min(H, 34.) * (.62 + .60 * ho) * step(.12, ho) - dt * ta; dl = smoothstep(yS - .35 - px, yS + .35 + px, y); if (bl > .5 && det < .99 || bl > .5) dl *= 1. - (1. - smoothstep(-.1, .1, fl - 1.25 * ta - p.y)) * nr * .85; if (vA.w > .1) dl *= 1. - (1. - smoothstep(-.06, .10 + px, H - .45 * ta - y)) * .85; dl *= mix(1., smoothstep(-.02, .04, mc.y + hb.y - rec * ta - p.y), wn * yk * step(.05, rec)); }
ao *= mix(1., .62 + .38 * smoothstep(0., .9, fl - f.y * fl), bl * nr); if (vA.w > .1) ao *= .7 + .3 * smoothstep(0., .8, H - y);
if (nr > 0. && ty < 2.5) { w *= 1. - .18 * nr * (1. - smoothstep(.05 + aa, .16 + aa, p.y)) * step(g, y); float pb = bl * nr * (1. - det) * step(abs(p.x), cw * .46); w = mix(w, w * .55, pb * step(1., p.y)); wn *= 1. - pb * step(p.y, 1.02); w = mix(w, fract(h * 17.) < .4 ? w0 * 1.1 : mix(w0 * .5, vec3(.32, .33, .34), step(.5, fract(p.x * 4.5)) * (1. - smoothstep(.05, .2, px)) + .3), pb * step(p.y, 1.02)); w = mix(w, vec3(.52, .50, .46), pb * step(p.y, .18)); w = mix(w, vec3(.50, .48, .45), yk * on * (1. - bl) * step(abs(p.x), hw + .07) * step(abs(p.y - y0 + .05), .05) * step(ty, 1.5)); if (tv > .5 && tv < 1.5) w = mix(w, w * 1.15, step(p.y, .95)); if (tv > 2.5) w = mix(w, vec3(.62, .62, .60), smoothstep(cw * .5 - .12 - aa, cw * .5 - .12 + aa, abs(p.x))); }
if (y > H - 1.1 && ty == 2.) { w *= .8; wn *= .3; }
vec3 room = vec3(.05); float kt = hash2(vec2(k.y, floor(h * 971.))); /* offices: some storeys at work, most dark */ float isik = step(r3, ty > 2.5 ? .12 : ty > 1.5 && tv != 1. ? (kt > .80 ? .86 : kt > .62 ? .30 : .05) : .40) * (.45 + .75 * r2), per = 0.; vec3 ton = r2 < .74 ? vec3(1., .53, .20) : r2 < .93 ? vec3(1., .72, .42) : vec3(.70, .86, 1.);
if (yk > 0.) { float dz = 3.6; vec3 d = vec3(vl, 1.), o = vec3(p2, 0.); vec3 t3 = vec3(((d.x > 0. ? cw * .5 : -cw * .5) - o.x) / (abs(d.x) < .001 ? .001 : d.x), ((d.y > 0. ? fl - .15 : .08) - o.y) / (abs(d.y) < .001 ? .001 : d.y), dz); float t = min(t3.x, min(t3.y, t3.z)); vec3 u = o + d * t; vec3 rc = mix(vec3(.40, .36, .30), .25 + .35 * fract(vec3(r * 5., r * 11., r * 23.)), .5); if (t == t3.y) rc = d.y > 0. ? vec3(.55) : vec3(.20, .13, .08); else if (t == t3.z) { rc *= 1. - .55 * step(u.y, .95 + .5 * r2) * step(abs(u.x - (r3 - .5) * 1.5), .8); rc = mix(rc, fract(vec3(r * 7., r * 13., r * 29.)) * .6, step(abs(u.y - 1.65), .32) * step(abs(u.x + (r3 - .5) * 1.8), .42)); } float lm = 1. / (.55 + dot(u - vec3(0., fl - .55, 1.7), u - vec3(0., fl - .55, 1.7)) * .55);
vec3 icA = mix(vec3(dot(uAmb, vec3(.3, .55, .15))) * vec3(1.04, 1., .93), uAmb, .25); room = rc * (icA * .16 + .01); vec3 lit1 = rc * ton * lm * 1.25; per = smoothstep(hw * (r2 < .3 ? .0 : .35 + .5 * r3) - .02, hw * (r2 < .3 ? .0 : .35 + .5 * r3) + .02, abs(p2.x)); if (cam) per *= .15; vec3 pc = mix(vec3(.50, .47, .41), .20 + .5 * fract(vec3(r * 17., r * 19., r * 37.)), .28) * (.80 + .20 * sin(p2.x * 38. + r * 40.)); room = mix(room, pc * (icA * .42 + uSunC * max(sn, 0.) * dl * .30 + .012), per); gl += uNight * kr * isik * wn * yk * mix(lit1, pc * ton * 1.05, per) * 1.35; }
vec3 gc = mix(vec3(.040, .040, .036), vec3(.20, .185, .155), step(.45, r2) * (.3 + .6 * r) * (cam ? .25 : 1.)); gc = mix(gc * (uAmb * .8 + uSunC * max(sn, 0.) * dl * .35), room, yk);
{ vec3 gn = normalize(N + (T * (r - .5) * .045 + vec3(0., (r2 - .5) * .035, 0.)) * (cam ? 1. : .5)), rr = reflect(V, gn); float up = rr.y + y / 90.; rr.y = abs(rr.y) * mix(1., .38, smoothstep(.3, 3., px)); float fr = (cam ? .30 : .07) + .62 * pow(1. - max(dot(-V, gn), 0.), 4.); vec3 sk = skyF(rr); if (cam) { float g0 = dot(sk, vec3(.3, .55, .15)), t0 = fract(h * 77.); sk = mix(sk, vec3(g0), .80) * (t0 < .3 ? vec3(.62, .72, .78) : t0 < .55 ? vec3(.66, .80, .74) : t0 < .75 ? vec3(.84, .70, .52) : vec3(.66, .68, .70)) * (.88 + .24 * r); } else sk = mix(sk, vec3(dot(sk, vec3(.3, .55, .15))) * vec3(.96, 1.0, 1.05), .74); gc += (sk * mix(vec3(.30, .28, .25), vec3(1.), smoothstep(-.02, .16, up)) * 1. + uSunC * dl * pow(max(dot(rr, uSun), 0.), 700.) * 14. * step(0., up)) * fr; }
float cer = yk * smoothstep(-aa, aa, min(a0.x, a0.y)) * on, pen = smoothstep(-aa, aa, dp - (cam ? .02 : .055)) * (cam || ty == 3. ? 1. : smoothstep(.028 - aa, .028 + aa, abs(p2.x))); vec3 fc = cam ? vec3(.10) : fract(h * 41.) < .6 ? vec3(.62, .61, .58) : vec3(.16, .10, .06);
vec3 wc = w; float gm = mix(area, wn, nr); if (nr > 0.) { wc = mix(w, w * (.42 + .25 * step(a1.y, a1.x)), cer * (1. - smoothstep(-aa, aa, dp))); wc = mix(wc, fc, cer * smoothstep(-aa, aa, dp) * (1. - pen)); gm = mix(area, wn * mix(1., pen * step(0., dp), yk), nr); }
if (yk < 1.) { float lv = max(0., floor(log2(max(px, .01) / 1.1))), z = exp2(lv), a = hash2(floor(k / z) + vec2(h * 631., vX.z * 9. + lv)); float ac = mix(isik, step(a, .34) * (.35 + 1.1 * fract(a * 91.)), step(.5, lv)); gl += uNight * kr * (1. - yk) * mix(area * 1.7 * ac, wn * isik * 1.05, nr) * ton * on * (ty > 1.5 ? .46 : .60); }
if (ty == 1. && !kor && y < g && nr > 0. && H > 8.) { float su = L / max(1., floor(L / 5. + .5)), i1 = floor(x / su), sx = fract(x / su) * su, z = hash2(vec2(i1 + vX.z * 5., h * 300.)), z2 = fract(z * 37.7), en = step(z, .13), kp = step(.80, z); vec3 sc = .06 + .50 * fract(vec3(z * 3.1, z * 5.7, z * 9.1)); sc = mix(sc, vec3(dot(sc, vec3(.33))), .25); float ic = step(.18, sx) * step(sx, su - .18), vt = ic * step(.12, y) * step(y, 2.75), tb = ic * step(2.86, y) * step(y, 3.62); vec2 sp = vec2(sx, y) + vl * .22 * yk; vec3 in1 = mix(vec3(.24, .22, .19), vec3(.34, .30, .25) * (.4 + fract(vec3(floor(sp.x * 2.6) * .37 + z * 7., floor(sp.x * 2.6) * .73 + z * 13., floor(sp.x * 2.6) * .19 + z * 19.))), step(fract(sp.y * 1.35), .62) * step(sp.y, 2.1) * step(.35, sp.y));
vec3 vz = in1 * (uAmb * .85 + uSunC * .06 * max(uSun.y, 0.) + .02) + skyF(reflect(V, N)) * .05; wc = mix(wc * .8, vec3(.09, .09, .095), nr * vt * (1. - step(abs(fract(sx / su * 3.) - .5), .485)) * 1.); float gv = vt * (1. - en) * (1. - kp); wc = mix(wc, vec3(.30, .31, .31) * (.75 + .25 * step(.4, fract(y * 6.))), nr * vt * kp); wc = mix(wc, vec3(.13, .075, .04) * (1. + .3 * step(.5, fract(sx * 2.))), nr * vt * en * step(abs(sx - su * .5), 1.)); float hf = step(.35, hash2(vec2(floor(sx * 4.2), floor((y - 2.9) * 5.) + z * 50.))) * step(abs(y - 3.24), .20) * step(.5, sx) * step(sx, su - .7 - z2) * step(.18, fract(sx * 2.1)); tb *= 1. - en; vec3 tc = mix(sc, sc.g > .33 ? vec3(.05) : vec3(.85, .83, .78), hf * step(px, .16)); wc = mix(wc, tc, nr * tb); gm = mix(gm, gv, nr); gc = mix(gc, vz, nr * gv); vec3 sn2 = mix(vec3(1., .72, .42), vec3(.85, .94, 1.), step(.55, z2)); gl += uNight * kr * nr * (gv * step(z2, .80) * in1 * sn2 * 1.5 + tb * step(.25, z2) * (tc * .80 + sc * .12)); }
else if (ty == 2. && y < g) { gm = nr * step(.3, fract(x / 4.)) * step(.2, y) * step(y, 4.3); float b1 = hash2(vec2(floor(x / 4.), floor(h * 733.))), b2 = hash2(vec2(floor(x / 12.) + 9., floor(h * 311.))); gl += uNight * kr * gm * mix(vec3(1., .62, .32), vec3(.80, .86, .92), step(.72, b2)) * (.05 + .42 * step(.42, b2) * (.4 + .6 * b1)) * (.45 + .75 * smoothstep(1.4, 4.2, y)) * (.55 + .45 * step(.25 + .5 * b1, fract(x * .7 + b1) + step(2.4, y)));
gc = mix(gc, (uAmb * .60 + uSunC * .05 * max(uSun.y, 0.)) * mix(vec3(.34, .30, .24), vec3(.12, .125, .13), smoothstep(.6, 3.8, y)) * (.7 + .6 * b1) + skyF(reflect(V, N)) * .15, .8 * nr); gm *= 1. - .85 * nr * step(.46, abs(fract(x * .75) - .5)); }
if (ty == 3. && nr > 0.) { float gw = step(abs(fract(x / 12. ) - .5) * 12., 2.3) * step(y, 4.6); wc = mix(wc, mix(vec3(.20, .24, .27), vec3(.30, .17, .08), fract(h * 5.)) * (.8 + .2 * step(.3, fract(y * 2.))), gw * nr); wc = mix(wc, vec3(.45, .36, .10), nr * step(abs(abs(fract(x / 12.) - .5) * 12. - 2.42), .12) * step(y, 4.6)); gl += uNight * kr * vec3(1., .72, .40) * .10 * exp(-dot(vec2(fract(x / 12.) * 12. - 6., y - 5.4), vec2(fract(x / 12.) * 12. - 6., y - 5.4)) * .16); gm *= 1. - gw; }
if (kor && fract(h * 11.) < .10 && nr > 0.) { vec2 m = vec2(x - L * .5, y - H * .55); if (abs(m.x) < L * .36 && abs(m.y) < H * .26) { vec2 u = m / H * 6.; float a = sin(u.x * 1.7 + h * 40. + sin(u.y * 2.1)), b = sin(u.y * 2.3 - u.x + h * 70.); wc = mix(wc, a > .3 ? vec3(.55, .16, .07) : b > .2 ? vec3(.10, .26, .36) : vec3(.58, .50, .34), .8 * nr); } }
if (hs > .05) { float bz = nz.b * .55 + nz.a * .45, is = smoothstep(.05, .5, hs) * (.45 + .55 * step(.0, y0)); gm *= 1.; float ka = clamp(hs * 1.35 - .25 + (bz - .5) * 1.6 + smoothstep(H * .3, H, y) * hs * .5, 0., 1.); wc = mix(wc, vec3(.030, .027, .025), ka * .9); wc = mix(wc, vec3(.28, .22, .17), smoothstep(.62, .70, nz.a + hs * .08) * hs * .6); gc = mix(gc, vec3(.004), min(1., hs * 2.)); gl += vec3(1.6, .42, .07) * wn * smoothstep(.80, .95, hs) * step(.55, r) * (.5 + .5 * sin(uT * (5. + 4. * r) + r * 40.)) * nr; }
wc *= 1. - uWet * (.22 + .22 * smoothstep(.45, .65, nz.b)); c = wc; float gd = clamp(gm, 0., 1.); vec3 a = c; c = lit(c, N, vP, vP.y + uCY, vT.w * dl * (1. - .97 * uOvc), s) + a * vT.w * (.35 + .65 * dl) * mix(vec3(.20, .18, .15), vec3(.46, .32, .19), uDes) * uSunC.r * max(uSun.y, 0.) * (1. - uOvc) * .34; c = mix(c, gc, gd); float cu = ty == 0. ? 5. : 12.; c *= ao * (.50 + .50 * smoothstep(-1., cu, y));
c += a * (1. - gd) * uNight * vX.y * (ty == 0. ? .5 : 1.) * vec3(1., .56, .24) * .20 * exp(-max(y - 2., 0.) / 7.) * (1. - smoothstep(.3, 1.2, hs)); c += gl;
if (ty == 2. && H > 40. && y > H - 1.3 - px && abs(vQ.x) > L * .5 - 1.3 - px) c += vec3(1., .05, .03) * uNight * step(.5, fract(uT * .5 + h)) * 1.6 * min(1., .5 / px) * step(.4, fract(h * 53.)); finish(aerial(c, V, D, vP.y + uCY), 1.); return;
}
float gol = uWet * (vA.w < .1 ? .25 + .75 * smoothstep(.50, .62, nz.b) : .30); c *= 1. - .45 * uWet; vec3 a0 = c; if (uWet > .01) { vec3 r = reflect(V, normalize(vN.xyz)); r.y = abs(r.y) + .02; gl += min(skyF(r), vec3(mix(6., .5, uNight))) * gol * (.10 + .90 * pow(1. - max(dot(-V, normalize(vN.xyz)), 0.), 4.)); }
c = lit(c, N, vP, vP.y + uCY, vT.w, s) + a0 * vT.w * mix(vec3(.20, .18, .15), vec3(.46, .32, .19), uDes) * uSunC.r * max(uSun.y, 0.) * (1. - uOvc) * .20; c += gl; finish(aerial(c, V, D, vP.y + uCY), 1.); }`;
const PV = `attribute vec4 aP, aS, aC; attribute vec2 aY; uniform vec3 uAn; uniform float uDe; varying vec3 vN, vO, vC; varying vec4 vK;
void main(){ vec3 b = aP.xyz + uAn, q = position; float tp = floor(aP.w), k = 1. - smoothstep(uDe * .86, uDe, length(b)); if (k <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; } vO = tp == 10. ? q * aS.xyz : q; q *= aS.xyz; vec3 n = normal; float c = cos(aS.w), s = sin(aS.w); q.yz = vec2(q.y * c - q.z * s, q.y * s + q.z * c); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c); q *= mix(.6, 1., k); vN = vec3(n.x * aY.x - n.z * aY.y, n.y, n.x * aY.y + n.z * aY.x); vC = aC.rgb; vK = vec4(tp, fract(aP.w), aC.w, atan(aY.y, aY.x)); vec3 p = b + vec3(q.x * aY.x - q.z * aY.y, q.y, q.x * aY.y + q.z * aY.x); if (tp == 15.) { vec3 V = normalize(b), rt = normalize(vec3(-V.z, 0., V.x)); p = position.z > 0. || abs(normal.z) < .5 ? vec3(0., 0., 1e4) : b + rt * position.x * aS.x * k + (vec3(0., 1., 0.) * (1. - .4 * V.y * V.y) + vec3(V.x, 0., V.z) * V.y * -.8) * position.y * aS.y * k; } vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const PF = `uniform float uNight, uPix, uSnowK, uKar; uniform sampler2D tNoi; varying vec3 vN, vO, vC; varying vec4 vK;
${LITG}
void main(){ float D = length(vP), px = D * uPix, s, tp = floor(vK.x + .5), sd = vK.y; vec3 V = vP / D, N = normalize(vN), c = vC, o = vO, gl = vec3(0.); float yuz = abs(o.y - .5) > .499 ? 1. : 0., sp = 0.;
if (tp == 1. || tp == 9.) { if (yuz > .5 && tp < 2.) discard; if (tp < 2. && o.z > .49) discard; float u = abs(o.x) > .49 ? o.z : o.x, len = abs(o.x) > .49 ? .5 : 1.; if (tp > 8. || sd > .42) { if (sd > .84 && tp < 2.) { c = mix(vec3(.30, .38, .38), vec3(.55), step(.93, o.y)); sp = .35; } else { float cu = max(step(.90, o.y), step(o.y, .07) ), b = step(.62, fract(u * len * 26. + .5)); if (px < .05 && b + cu < .5) discard; c = tp > 8. ? vC : mix(vec3(.12, .12, .13), vec3(.24, .24, .23), smoothstep(.03, .10, px)); } } else c *= .9 + .1 * step(.92, o.y); }
else if (tp == 2.) { c = mix(vec3(.014, .024, .050), vec3(.45), max(step(.47, abs(o.x)), step(.46, abs(o.z)))); c *= 1. + .8 * step(.44, abs(fract(o.x * 6.) - .5)); sp = .5; }
else if (tp == 3.) { vec2 e = vec2(o.y * 2. - 1., o.z * 2.); if (dot(e, e) > 1. && abs(o.x) > .49) discard; float l = max(length(e), .01); vec3 yv = vec3(vN.x, 0., vN.z); N = normalize(vec3(N.x * .05, e.x / l + .001, 0.) + yv / max(length(yv), .01) * abs(e.y) / l); sp = .12; }
else if (tp == 4.) { float r = length(o.xz) * 2.; if (r > 1. || abs(o.y - .5) < .4) discard; N = normalize(N + vec3(o.x, 0., o.z) * 1.2); c *= .85 + .25 * r; }
else if (tp == 5.) { c = mix(c, vec3(.60, .58, .52), step(.5, fract(o.x * 7.))); c *= .82 + .25 * abs(fract(o.x * 14.) - .5); }
else if (tp == 7.) { gl = vec3(1., .66, .34) * uNight * step(uKar, sd / .98) * 7.; }
else if (tp == 8.) { if (abs(vO.z) > .49) { float r = length((o.xy - vec2(-.12, .5)) * vec2(1.5, 1.)); c = mix(c, vec3(.05) + .10 * step(.5, fract(r * 14.)), step(r, .38)); } }
else if (tp == 10.) { vec2 u = abs(vN.y) > .6 ? o.xz : vec2(o.x + o.z, o.y); vec4 q1 = texture2D(tNoi, u * .21 + sd * 7.3), q2 = texture2D(tNoi, u * .85 + sd * 3.1); c *= (.38 + .95 * q2.a) * (.70 + .60 * q1.b); N = normalize(N + (vec3(q2.r, q2.g, q2.b) - .5) * 1.5); } // cut hedge: leaves in metres, whatever the size of the box
else if (tp == 11.) { float hf = step(.4, hash2(floor(vec2(o.x * 3., o.y * 9.) + sd * 60.))) * step(abs(o.x), .36) * step(abs(o.y - .5), .42); c = mix(c, vec3(.9), hf); gl = c * uNight * step(uKar, .02 + .9 * sd) * 1.6; }
else if (tp == 12.) { float n = floor(o.x * 7. + 9.), z = hash2(vec2(n, sd * 99.)); if (yuz > .5 || o.y < .15 + .5 * z || fract(o.x * 7.) < .12) discard; c = .16 + .55 * fract(vec3(z * 7.7, z * 13.1, z * 23.9)); }
else if (tp == 13.) { vec2 e = o.xz * 2.; float l = max(length(e), .01); if (yuz > .5 && l > 1.) discard; if (yuz < .5) { float ca = cos(vK.w), sa = sin(vK.w); N = normalize(vec3(e.x * ca - e.y * sa, 0., e.x * sa + e.y * ca)); } }
else if (tp == 14.) { c = mix(vec3(.10, .11, .12), c, step(.86, o.y)); sp = .25; if (o.y < .86 && abs(o.x) < .46) { float ax = abs(o.x), bant = step(abs(o.y - .47), .035) * step(.35, fract(o.x * 26.)); if (o.y > .06 && ax > .008 && abs(ax - .23) > .006 && bant < .5) discard; c = mix(c, vec3(.42, .47, .48), bant); } } // clear panes in thin frames with a frosted band
else if (tp == 15.) { vec2 e = vec2(o.x * 2., o.y * 2. - 1.); vec4 q1 = texture2D(tNoi, o.xy * .55 + sd * 7.3), q2 = texture2D(tNoi, o.yx * 2.3 + sd * 3.1); float r = length(e * vec2(1., e.y < 0. ? 1.25 : 1.)) + (q1.a - .5) * .75 + (q2.b - .5) * .55; if (r > .90 || px < .12 && r > .45 && q2.a < .42) discard; vec3 rt = normalize(vec3(-V.z, 0., V.x)); vec2 l = e + (vec2(q1.r, q1.g) - .5) * 1.3 + (vec2(q2.r, q2.g) - .5) * .8; N = normalize(rt * l.x + vec3(0., 1., 0.) * (l.y + .25) - V * sqrt(max(.05, 1. - dot(l, l)))); c *= (.40 + .95 * q2.a) * (.55 + .55 * smoothstep(-.9, .7, e.y)) * (.7 + .6 * q1.b); }
c = mix(c, vec3(.81, .85, .91), smoothstep(0., .7, uSnowK) * .92 * smoothstep(.4, .8, N.y)); vec3 a = c; if (dot(N, V) > 0. && tp != 15.) N = -N; float gn = vK.z * (1. - .97 * uOvc); c = lit(c, N, vP, vP.y + uCY, gn, s); c += a * uNight * step(uKar, .5) * vec3(1., .60, .28) * .10; if (sp > 0.) { vec3 r = reflect(V, N); r.y = abs(r.y); c += min(skyF(r), vec3(mix(6., .25, uNight))) * sp * (.25 + .75 * pow(1. - max(dot(-V, N), 0.), 3.)) + uSunC * pow(max(dot(r, uSun), 0.), 250.) * 4. * sp * gn * (1. - .94 * uNight); } finish(aerial(c + gl, V, D, vP.y + uCY), 1.); }`;
let near, far, mt, mb, mh, mp, pg, PA, pib, np = 0, dx0 = 1e9, dz0 = 0, dNo = -1, dSun = 0, kar = 0, siren = 0, sonNo = 0; const VR = []; BUS.on('yara', d => SEH.sondur(d.x, d.z, 190 + d.H * .4));
const PC = (x, z) => { const a = -(-x * SK.s + z * SK.c); return .311 + .7 * Math.atan(90 / 740 * Math.cos(-a / 740 + 1) + 40 / 310 * Math.cos(-a / 310)); };
function parca(ex, ez) {
const R = RD[kd], cap = Math.min(DCAP[kd], PA.length / 14), S = U.uSun.value, ax = near.anc.x, az = near.anc.z; let n = 0;
const koy = (x, y, z, tp, sx, sy, sz, eg, r, g, b, sh, c, s) => { if (n >= cap) return; const o = n++ * 14; PA[o] = x - ax; PA[o + 1] = y; PA[o + 2] = z - az; PA[o + 3] = tp; PA[o + 4] = sx; PA[o + 5] = sy; PA[o + 6] = sz; PA[o + 7] = eg; PA[o + 8] = r; PA[o + 9] = g; PA[o + 10] = b; PA[o + 11] = sh; PA[o + 12] = c; PA[o + 13] = s; };
const L = []; near.her(ex, ez, R, (x, z, f, q) => L.push([Math.hypot(x - ex, z - ez), x, z, f, q])); L.sort((a, b) => a[0] - b[0]); const fr = v => v - Math.floor(v);
const lamba = Math.min(700, cap * .12); let nl = 0;
{ toGrid(ex, ez); const gu = g2[0], gv = g2[1], RS = Math.min(R, 200), KB = PLAN.kent(ex, ez), BT = !!KB; for (let yon = 0; yon < 2; yon++) { const w = yon ? SK.w : SK.d, w2 = yon ? SK.d : SK.w, cc = yon ? gu : gv, u0 = yon ? gv : gu; for (let s = Math.ceil((cc - RS) / w); s * w < cc + RS; s++) for (let b = Math.floor((u0 - RS) / w2); b * w2 < u0 + RS; b++) { const cad = yon ? mod(s, 5) === 0 : BT && mod(s, 6) === 0;
const nk = (al, e) => { const u = b * w2 + al; if (BT && PLAN.yok(yon, s, b)) return null; if (yon ? DOLU.has((s - 1) * 8192 + b) && DOLU.has(s * 8192 + b) : DOLU.has(b * 8192 + s - 1) && DOLU.has(b * 8192 + s)) return null; if (yon) fromGrid(s * w + e, u); else fromGrid(u, s * w + e); const x = g2[0], z = g2[1]; if ((x - ex) * (x - ex) + (z - ez) * (z - ez) > RS * RS || GEO.town(x, z) < .16 || GEO.water(x, z) || BT && PLAN.ana(KB, x, z) < 10.5 || acikMi(x, z, 14)) return null; const T = PC(x, z) + (yon ? PI / 2 : 0); return [x, GEO.h(x, z), z, Math.cos(T), Math.sin(T)]; };
for (let e = -1; e < 2; e += 2) { const kn = cad ? 9 : 5.1, ha = hash(b * 4 + yon * 2 + (e > 0 ? 1 : 0), s); for (let a = 16; a < w2 - 8; a += 32) { if (nl >= lamba) break; const q = nk(a, e * kn); if (!q) continue; nl++; const [x, y, z, c, s1] = q; koy(x, y - .6, z, 13, .16, 7.6, .16, 0, .16, .17, .17, 1, c, s1); const ny = yon ? e : -e, X = x - s1 * ny * .9, Z = z + c * ny * .9; koy(X, y + 6.95, Z, 0, .10, .10, 1.9, 0, .16, .17, .17, 1, c, s1); koy(x - s1 * ny * 1.75, y + 6.86, z + c * ny * 1.75, sonMu(yon ? (e > 0 ? s : s - 1) : b, yon ? b : e > 0 ? s : s - 1) ? 0 : 7 + clamp(sonSira(yon ? (e > 0 ? s : s - 1) : b, yon ? b : e > 0 ? s : s - 1), 0, .99) * .98, .30, .12, .75, 0, .62, .60, .54, 1, c, s1); }
{ const i = yon ? (e > 0 ? s : s - 1) : b, j = yon ? b : (e > 0 ? s : s - 1); if (mod(i * 3 + j * 5, 7) < 3.5 && !park(i, j)) for (let a = 24; a < w2 - 16; a += 16) { const q = nk(a, e * (cad ? 10 : 5.9)); if (!q) continue; const t = hash(a + b * 97, s * 2 + e + 40), H = 4.6 + t * 1.7, W = 4 + fr(t * 7) * 1.4; koy(q[0], q[1] - .3, q[2], 13, .20, H * .60, .20, 0, .10, .075, .05, 1, q[3], q[4]); koy(q[0], q[1] + H * .30, q[2], 15 + t * .98, W, H * .82, .1, 0, .062 + .03 * fr(t * 13), .085 + .02 * fr(t * 5), .026, 1, 1, 0); } }
if (ha < .30) { const q = nk(20 + ha * 90, e * (kn + .3)); if (q) { koy(q[0], q[1], q[2], 0, 1.5, 1.15, .95, 0, .05, .16, .08, 1, q[3], q[4]); koy(q[0], q[1] + 1.12, q[2], 0, 1.56, .10, 1, 0, .03, .10, .05, 1, q[3], q[4]); } }
if (ha > .42 && ha < .60) { const q = nk(ha * 70, e * (kn + 1.2)); if (q) { koy(q[0], q[1] + .38, q[2], 0, 1.8, .07, .5, 0, .26, .15, .07, 1, q[3], q[4]); koy(q[0], q[1] + .45, q[2] + .0, 0, 1.8, .5, .06, 0, .26, .15, .07, 1, q[3], q[4]); } }
if (cad && ha > .72) { const q = nk(46, e * (kn + 1.6)); if (q) { koy(q[0], q[1], q[2], 14, 4.2, 2.5, 1.5, 0, .30, .31, .32, 1, q[3], q[4]); } }
if (ha > .90) { const q = nk(12, e * (kn + 1.9)); if (q) { const kr = ha > .967 ? [.36, .33, .26] : ha > .933 ? [.09, .20, .15] : [.12, .17, .26]; koy(q[0], q[1], q[2], 0, 2.4, 2.5, 1.8, 0, kr[0], kr[1], kr[2], 1, q[3], q[4]);
koy(q[0], q[1] + 1.05, q[2], 0, 1.8, 1.05, 1.84, 0, .035, .035, .04, 1, q[3], q[4]); koy(q[0], q[1] + .98, q[2], 0, 2, .07, 2.3, 0, .50, .48, .42, 1, q[3], q[4]); koy(q[0], q[1] + .5, q[2], 0, 2.43, .10, 1.83, 0, .50, .48, .42, 1, q[3], q[4]);
koy(q[0], q[1] + 2.5, q[2], 5, 3.2, .1, 2.8, 0, .45, .10, .07, 1, q[3], q[4]); } } }
} } }
for (const [, hx, hz, f, q] of L) {
if (n > cap - 60) break; const y = f[q + 1], H = f[q + 3], w = f[q + 4], d = f[q + 5], rf = f[q + 6], ty = Math.floor(f[q + 7]), h = f[q + 7] - ty; if (hasarV(hx, hz) > .5) continue; const an = PC(hx, hz), c = Math.cos(an), s = Math.sin(an), P = (lx, lz) => [hx + lx * c - lz * s, hz + lx * s + lz * c], D = Math.hypot(hx - ex, hz - ez), uz = D > R * .6;
const sl = S.x * c + S.z * s, sz = S.z * c - S.x * s, isik = (e, yy) => { const sn = sz * e; if (sn <= 0) return 1; const ds = 26 * 1; return clamp((yy - (Math.min(H, 34) * .92 - ds * S.y / Math.max(sn, .02))) / .8 + .5, 0, 1); };
if (ty === 1 && H > 7) {
const g = 3.9, nf = Math.max(1, Math.floor((H - g) / 3.15 + .5)), fl = (H - g - .35) / nf, nc = Math.max(1, Math.floor(w / 3.2 + .5)), cw = w / nc, b = Math.floor(fr(h * 13) * 4), pq = fr(h * 9) * 8, pal = pq < 1.7 ? [.52, .465, .365] : pq < 3.2 ? [.58, .56, .515] : pq < 4.1 ? [.49, .345, .2] : pq < 4.8 ? [.48, .3, .23] : pq < 5.4 ? [.355, .405, .32] : pq < 6.2 ? [.37, .425, .465] : pq < 7.1 ? [.42, .405, .38] : [.55, .42, .3], pk = .84 + .24 * fr(h * 3);
for (let e = -1; e < 2; e += 2) { const cs = c * -e, ss = s * -e; /* the open side of the box looks to the wall */ const gor = (ex - hx) * -s * e + (ez - hz) * c * e; if (gor < d * .5 - 4) continue;
for (let k = 0; k < nc; k++) { const bl = nc > 1 && (b === 0 ? k % 3 === 1 : b === 1 ? k % 2 === 0 : b === 2 ? k === 0 || k === nc - 1 : k === Math.floor(nc / 2)), lx = (k + .5 - nc / 2) * cw; for (let m = 0; m < nf; m++) { const Y = y + g + m * fl, z = hash(Math.round(h * 4096) + k * 7 + (e > 0 ? 3 : 0), m), sh = isik(e, g + m * fl + .8); if (bl) { const dp = 1.25, bw = Math.min(cw * .94, 3.1), o = P(lx, e * (d / 2 + dp / 2)); koy(o[0], Y, o[1], 0, bw, .17, dp, 0, .52, .50, .46, sh, c, s); koy(o[0], Y + .17, o[1], 1 + fr(h * 17) * .98, bw, .92, dp, 0, pal[0] * pk * 1.06, pal[1] * pk * 1.06, pal[2] * pk * 1.06, sh, cs, ss); if (!uz) { if (z < .22) { const a = P(lx, e * (d / 2 + dp + .05)); koy(a[0], Y + .55, a[1], 12 + fr(z * 9) * .98, bw * .8, .75, .02, 0, .5, .5, .5, sh, c, s); } else if (z < .40) { const a = P(lx + bw * .3, e * (d / 2 + dp - .2)); koy(a[0], Y + 1.05, a[1], 10 + z, .8, .4, .3, 0, .06, .13, .035, sh, c, s); } else if (z > .90) { const a = P(lx - bw * .3, e * (d / 2 + dp)); koy(a[0], Y + 1.5, a[1], 4 + z * .5, .75, .06, .75, -1.1 * 1, .55, .55, .53, sh, c * e, s * e); } } }
else if (!uz && z < .20) { const a = P(lx + cw * .36, e * (d / 2 + .16)); koy(a[0], Y + 1.1, a[1], 8, .82, .58, .32, 0, .50, .49, .45, sh, c, s); } } }
const nu = Math.max(1, Math.floor(w / 5 + .5)), su = w / nu; for (let k = 0; k < nu; k++) { const z = hash(Math.round(h * 4096) + 91, k * 2 + (e > 0 ? 1 : 0)); if (z < .42) { const a = P((k + .5 - nu / 2) * su, e * (d / 2 + .75)); koy(a[0], y + 2.72, a[1], 5, su * .92, .05, 1.6, -.32, z < .14 ? .42 : z < .28 ? .06 : .10, z < .14 ? .06 : z < .28 ? .18 : .11, z < .14 ? .05 : z < .28 ? .10 : .30, isik(e, 2.7), c * -e, s * -e); } else if (z > .86) { const a = P((k + .9 - nu / 2) * su, e * (d / 2 + .5)); koy(a[0], y + 3.4, a[1], 11 + fr(z * 31) * .98, .85, .7, .12, 0, .4 * fr(z * 3), .3 * fr(z * 11), .4 * fr(z * 17), 1, -s, c); } } }
}
if (ty < 2 && H > 3) {
const D8 = rf > .1 ? 0 : 1, m = ty ? (uz ? 3 : 7) : 2; for (let k = 0; k < m; k++) { const z = hash(Math.round(h * 4096) + 17, k * 3 + ty), z2 = hash(k + 5, Math.round(h * 4096)); if (z < .16) continue;
if (D8) { const a = P((z2 - .5) * (w - 4), (fr(z * 7) - .5) * (d - 4)), Y = y + H; if (z < .58) { const cs = Math.cos(.31), ss = Math.sin(.31); koy(a[0], Y + .55, a[1], 2, 2, .07, 1.7, .62, .1, .1, .1, 1, 1, 0); koy(a[0], Y + 1.12, a[1] - .95, 3, 1.9, .55, .55, 0, .62, .63, .63, 1, 1, 0); koy(a[0], Y, a[1] - .8, 0, 1.6, 1.1, .06, 0, .28, .28, .28, 1, 1, 0); } else if (z < .72) { koy(a[0], Y, a[1], 13, 1.5, 1.7, 1.5, 0, z < .65 ? .06 : .48, z < .65 ? .12 : .47, z < .65 ? .26 : .44, 1, c, s); } else if (z < .86) koy(a[0], Y + .15, a[1], 8, 1.1, .85, .5, 0, .48, .48, .46, 1, c, s); else koy(a[0], Y + .8, a[1], 4, 1.1, .07, 1.1, .95, .55, .55, .53, 1, -1, 0); }
else { const e = fr(z * 7) < .5 ? -1 : 1, t = .25 + .4 * z2, a = P((z2 - .5) * (w - 3), e * d * .5 * t), Y = y + H + rf * (1 - t) - .1, eg = Math.atan2(rf, d / 2); if (z < .50) { koy(a[0], Y - .4, a[1], 0, .7, 1.7, .6, 0, .33, .20, .14, 1, c, s); koy(a[0], Y + 1.3, a[1], 0, .84, .12, .74, 0, .30, .28, .26, 1, c, s); } else if (z < .80) { const S2 = -s * e * S.x + c * e * S.z; if (S2 < -.1) continue; koy(a[0], Y + .16, a[1], 2, 2, .07, 1.6, -eg * -1 * 1, .1, .1, .1, 1, c * e, s * e); const b = P((z2 - .5) * (w - 3), e * d * .5 * (t - .28)); koy(b[0], y + H + rf * (1 - t + .28) + .05, b[1], 3, 1.8, .5, .5, 0, .60, .61, .61, 1, c, s); } else koy(a[0], Y + .5, a[1], 4, .9, .06, .9, .95, .55, .55, .53, 1, -1, 0); } }
{ const a = P(w * .3, 0); koy(a[0], y + H + rf - .2, a[1], 0, .05, 3.2, .05, 0, .3, .3, .3, 1, c, s); koy(a[0], y + H + rf + 2.7, a[1], 0, 1.1, .03, .05, 0, .35, .35, .35, 1, c, s); }
}
if (ty === 0 && D < R * .8) { const yk = GEO.road(hx, hz) < 40 && GEO.town(hx, hz) < .5, z = fr(h * 29), W = w + 7, G = d + 8, m = z < .6 ? 0 : 1; for (const [lx, lz, l, yy] of [[0, G / 2, W, 0], [0, -G / 2, W, 0], [W / 2, 0, G, 1], [-W / 2, 0, G, 1]]) { const kap = !yy && lz > 0 === z > .3; for (let a = 0; a < (kap ? 2 : 1); a++) { const l1 = kap ? l * .5 - 1.4 : l, of = kap ? (a ? 1 : -1) * (l * .25 + .7) : 0, o = P(lx + (yy ? 0 : of), lz + (yy ? of : 0)), Y = GEO.h(o[0], o[1]), cc = yy ? -s : c, sc = yy ? c : s; if (yk && Math.min(GEO.road(o[0], o[1]), GEO.road(o[0] + cc * l1 * .4, o[1] + sc * l1 * .4), GEO.road(o[0] - cc * l1 * .4, o[1] - sc * l1 * .4)) < 8.5) continue; /* the through road stays open */ if (m) koy(o[0], Y - .4, o[1], 10 + z, l1, 1.6, .7, 0, .055, .085, .03, 1, cc, sc); else { koy(o[0], Y - .6, o[1], 0, l1, 1.25, .22, 0, .42, .38, .32, 1, cc, sc); koy(o[0], Y + .65, o[1], 9, l1, .7, .05, 0, .06, .09, .08, 1, cc, sc); } } } if (z > .4) { const o = P(w * .5 - 1, d / 2 + 2); koy(o[0], y + 2.3, o[1], 9, 4, .16, 3.2, 0, .24, .15, .08, 1, c, s); for (const a of [-1.8, 1.8]) { const e = P(w * .5 - 1 + a, d / 2 + 3.4); koy(e[0], y - .4, e[1], 0, .12, 2.8, .12, 0, .24, .15, .08, 1, c, s); } koy(o[0], y + 2.42, o[1], 10 + z, 3.6, .25, 2.8, 0, .05, .10, .03, 1, c, s); } }
}
np = n; pg.instanceCount = n; pib.updateRange.count = Math.max(14, n * 14); pib.needsUpdate = true;
}
const hasarV = (x, z) => { let m = 0; for (const v of VR) m = Math.max(m, v.g * (1 - sstep(v.r * .35, v.r, Math.hypot(x - v.x, z - v.z)))); return m; };
return {
get n() { return [near ? near.n : 0, far ? far.n : 0, np]; }, get wait() { return near ? near.wait + far.wait : 0; }, get bak() { return [near.n, near.wait, +near.rho.toFixed(2), near.tam | 0, far.n, far.wait, +far.rho.toFixed(2), far.tam | 0, UH.uRad.value | 0, UB.uRad.value | 0, mt.visible, mb.visible, V.renderer.info.programs.length]; }, get kar() { return kar; }, gece: { value: 0 }, simge(id) { const t = GEO.towns.find(q => q.id === id); return t ? simge(t) : []; }, dolu: (i, j) => DOLU.has(i * 8192 + j), koru: (i, j) => DOLU.get(i * 8192 + j) === 2, hazirla: simge,
yol(x, z, L = 620) {
if (GEO.town(x, z) < .12) return null; const q = toGrid(x, z), qa = q[0], qb = q[1], A = Math.round(qa / SK.w) * SK.w, B = Math.round(qb / SK.d) * SK.d, T = PLAN.kent(x, z), nx = T && PLAN.yok(1, Math.round(qa / SK.w), Math.floor(qb / SK.d)), nz = T && PLAN.yok(0, Math.round(qb / SK.d), Math.floor(qa / SK.w)), u = nx ? false : nz ? true : Math.abs(qa - A) < Math.abs(qb - B);
const pt = (s, o) => { const r = u ? fromGrid(A + o, qb + s) : fromGrid(qa + s, B + o); return [r[0], r[1]]; }, say = d => { let n = 0; for (let s = 24; s <= L; s += 24) { const r = pt(s * d, 0); if (GEO.water(r[0], r[1]) || GEO.town(r[0], r[1]) < .08) break; n++; } return n; };
const n1 = say(1), n2 = say(-1), d = n1 > n2 ? -1 : 1, geri = Math.max(n1, n2), ileri = Math.min(n1, n2), P = [], o = u ? -1.8 * d : 1.8 * d; if (geri < 5) return null;
for (let i = -geri; i <= ileri; i++) P.push(pt(i * 24 * d, o)); return { P, n: geri };
},
kose(x, z) { const q = toGrid(x, z), i = Math.round(q[0] / SK.w), j = Math.round(q[1] / SK.d), o = fromGrid(i * SK.w, j * SK.d), a = o[0], b = o[1], o2 = fromGrid((i + .3) * SK.w, j * SK.d); return { x: a, z: b, an: Math.atan2(o2[1] - b, o2[0] - a), i, j }; }, clear() { near.clear(); far.clear(); dx0 = 1e9; }, yik(L) { near.yik(L); dx0 = 1e9; },
yak(x, z, r = 32) { if (!this.vur(x, z, r, 1)) return false; const L = []; near.her(x, z, r * 1.1, (X, Z, f, q) => L.push([Math.hypot(X - x, Z - z), X, Z, f[q + 1] + f[q + 3] * .62, f[q + 4]])); L.sort((a, b) => a[0] - b[0]); for (let i = 0; i < Math.min(3, L.length); i++) dunyaAtes(L[i][1], L[i][3], L[i][2], clamp(L[i][4] * .16, 1.6, 4) * (1 - i * .22), { sure: 150 - i * 35 }); if (!L.length) dunyaAtes(x, GEO.h(x, z) + 1, z, 2, { sure: 90 }); return true; },
vur(x, z, r = 26, g = 1) { if (GEO.town(x, z) < .10) return false; for (const v of VR) if (Math.hypot(v.x - x, v.z - z) < r * .5) { v.g = Math.min(1, v.g + g * .5); v.r = Math.max(v.r, r); dx0 = 1e9; return true; } VR.push({ x, z, r, g }); if (VR.length > 40) VR.shift(); dx0 = 1e9; return true; }, /** the light goes out in the quarter around a hit, for the rest of the night */ sondur(x, z, r) { if (GEO.town(x, z) < .10) return false; const q = toGrid(x, z), a = q[0] / SK.w, b = q[1] / SK.d, L = UT.uSon.value; let v = L.find(v => v.z && Math.hypot((v.x - a) * SK.w, (v.y - b) * SK.d) < Math.max(v.z, r) * .5) || L.find(v => !v.z); if (!v) v = L[sonNo++ % 6]; v.set(a, b, Math.max(v.z && Math.hypot((v.x - a) * SK.w, (v.y - b) * SK.d) < r ? v.z : 0, r), 0); dx0 = 1e9; return true; }, temiz() { for (const v of UT.uSon.value) v.set(1e6, 0, 0, 0); VR.length = 0; kar = 0; UT.uKar.value = 0; dx0 = 1e9; }, get hasar() { return VR; },
init(hg, DARK, inst) {
BUS.on('siren', d => { siren = d && d.on ? 1 : 0; }); BUS.on('carp', d => { if (d && d.x !== undefined && inited && !d.film) this.yak(d.x, d.z, 26 + Math.min(20, (d.e && d.e.r || 6) * 1.2)); });
near = ocak({ size: 1024, st: 8, max: genis ? 20000 : 12600, ph: 3, step: 120, R: () => RN[kd], cap: () => NCAP[kd], gen: evler }); far = ocak({ size: 2048, st: 8, max: genis ? 7000 : 5300, ph: 1, step: 300, R: () => RB[kd], cap: () => BCAP[kd] * (qual < 2 && algak ? .62 : 1) | 0, gen: bloklar, kule: 1, ic: () => UH.uRad.value * .76 });
const g1 = hg(); inst(g1, near.ib, [['iP', 4], ['iA', 4]]); mt = new THREE.Mesh(g1, mat(`attribute vec4 iP, iA;
${EVV}
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), k = 1. - smoothstep(uRad * .88, uRad, D); if (k <= 0.) { gl_Position = YOK; return; } float ty = floor(iA.w + .0001); vec2 wa = b.xz + uOG, g = izg(wa); ev(b, iA.xy, iP.w, iA.z, ty, iA.w - ty, k, aci(wa), isikVar(floor(g / vec2(${SK.w}., ${SK.d}.))), ty < .5 ? 24. : ty < 1.5 ? 22. : 34.); }`, EVF, Object.assign({}, UH, HU), { side: THREE.DoubleSide })); mt.renderOrder = 7;
const src = g1, N8 = 8, p0 = src.attributes.position, n0 = src.attributes.normal, i0 = src.index, bp = [], bn = [], bk = [], bi = []; for (let e = 0; e < N8; e++) { const o = bp.length / 3; for (let i = 0; i < p0.count; i++) { bp.push(p0.getX(i), p0.getY(i), p0.getZ(i)); bn.push(n0.getX(i), n0.getY(i), n0.getZ(i)); bk.push(e); } for (let i = 0; i < i0.count; i++) bi.push(o + i0.getX(i)); }
const gb = keep(new THREE.InstancedBufferGeometry()); gb.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bp), 3)); gb.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(bn), 3)); gb.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(bk), 1)); gb.setIndex(bi); inst(gb, far.ib, [['iP', 4], ['iA', 4]]);
mb = new THREE.Mesh(gb, mat(`attribute vec4 iP, iA; attribute float aB; uniform float uIc, uKule;
${EVV}
float hs1(float a, float b){ return fract(sin(a * 91.7 + b * 47.3) * 4373.55); }
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), rk = iA.x >= 4. && iA.x < 5. ? uKule : uRad, k = smoothstep(uIc * .86, uIc * .97, D) * (1. - smoothstep(rk * .90, rk, D)); /* towers stand as far as the town goes */ if (k <= 0.) { gl_Position = YOK; return; } float T = floor(iA.x + .0001), h = iA.x - T, v = iA.y, e = aB, r = hs1(h * 64., e), r2 = hs1(h * 81., e + 9.), H = iP.w, rf = 0., ty = 1., sd = r; vec2 o = vec2(0.), sz = vec2(20.); bool yok = false;
if (T < .5) { o = vec2((mod(e, 4.) - 1.5) * 21., (e < 3.5 ? -1. : 1.) * 19.5); sz = r > .5 ? vec2(14., 12.) : vec2(12., 14.); H = 3.2 + (r > .42 ? 2.9 : 0.); rf = 2.7; ty = 0.; yok = r2 > iA.z; }
else if (T < 1.5) { o = vec2((mod(e, 4.) - 1.5) * 21., (e < 3.5 ? -1. : 1.) * 23.); sz = vec2(20.4, 18.5); H = 4.25 + max(1., floor((H * (.62 + .75 * r) - 4.) / 3.15 + .5)) * 3.15; rf = r2 < .5 ? 2.7 : 0.; yok = r2 > .95; }
else if (T < 2.5) { if (e > 5.5) yok = true; o = vec2((mod(e, 3.) - 1.) * 28., (e < 2.5 ? -1. : 1.) * 21.); sz = vec2(21., 18.); H = 4.25 + floor(1.5 + r * 4.) * 3.15; rf = r < .5 ? 3.1 : 0.; }
else if (T < 3.5) { sd = iA.z; if (e > 3.5) yok = true; o = mod(e, 2.) < .5 ? vec2(-24., -10.) : vec2(24., 8.); sz = vec2(21., 20.); if (e > 1.5) { sz = vec2(8.); H += 3.4; sd = .02; } }
else if (T < 4.5) { ty = 2.; float t = v < .30 ? 0. : v < .55 ? 1. : v < .8 ? 2. : 3.; if (e > 3.5) yok = true;
if (t < .5) { float X = -8. + h * 14.; sd = h * .24; if (e < .5) { sz = vec2(70., 52.); H = 9.; sd = .06; } else if (e < 1.5) { o.x = X; sz = vec2(34., 27.); } else { o.x = X; sz = vec2(26., 19.); H += 7.; if (e > 2.5) yok = true; } }
else if (t < 1.5) { sd = .26 + h * .2; H = H * .72 * (mod(e, 2.) < .5 ? 1. : .86); o = mod(e, 2.) < .5 ? vec2(-22., -9.) : vec2(20., 10.); sz = vec2(24., 23.); if (e > 1.5) { sz = vec2(11., 10.); H += 4.; } }
else if (t < 2.5) { sd = .52 + h * .2; if (e < .5) { sz = vec2(60., 46.); H = 14.; sd = .78; } else if (e < 1.5) { sz = vec2(44., 34.); H *= .55; } else if (e < 2.5) { sz = vec2(34., 26.); H *= .82; } else sz = vec2(22., 17.); }
else { sd = .77 + h * .2; if (e < .5) { o = vec2(-14., 0.); sz = vec2(40., 18.); H *= .62; } else if (e < 1.5) { o = vec2(24., -8.); sz = vec2(26., 28.); H *= 1.05; } else if (e < 2.5) { o = vec2(24., -8.); sz = vec2(18., 20.); H = H * 1.05 + 5.; } else { o = vec2(20.); sz = vec2(40., 14.); H = 8.; sd = .3; } } }
else { if (e > 1.5) yok = true; ty = 3.; o = vec2((e - .5) * 42., (h - .5) * 8.); sz = vec2(36., 48.); H = 7.5 + r * 5.; rf = 2.4; }
vec2 wa = b.xz + uOG; if (length(b.xz - uKo.xy) < uKo.z) { // the plan of the big town: set back from the avenues, courts, diagonals
vec2 id = floor(izg(wa) / vec2(${SK.w}., ${SK.d}.)), sb = floor((id + .5) / vec2(5., 6.)); float x0 = floor(mod(id.x + .5, 10.)), y0 = floor(mod(id.y + .5, 12.)), cl = x0 < .5 ? 24. : x0 == 5. ? 7.5 : 0., cr = x0 == 9. ? 24. : x0 == 4. ? 7.5 : 0., ct = y0 < .5 ? 23. : y0 == 6. ? 7. : 0., cb = y0 == 11. ? 23. : y0 == 5. ? 7. : 0.;
if (T > .5 && T < 1.5 && tipK(sb) < 4.5) { float yn = mod(y0, 2.) > .5 ? -1. : 1.; if (o.y * yn > 0.) { float k = mod(e, 4.); if (k > 1.5) yok = true; else { o = vec2(k < .5 ? -33.6 : 33.6, yn * 14.); sz = vec2(16.6, 49.); rf = 0.; yok = false; } } }
vec2 S = vec2(84. - cl - cr, 66. - ct - cb) / vec2(84., 66.); o = o * S + vec2(cl - cr, ct - cb) * .5; sz *= S; float a0 = aci(wa), c0 = cos(a0), s0 = sin(a0); if (anaYol(b.xz + vec2(o.x * c0 - o.y * s0, o.x * s0 + o.y * c0) - uKo.xy, uKo.z).x < 15. + (sz.x + sz.y) * .27) yok = true; }
if (iA.w > .5) rf = 0.; if (yok) { gl_Position = YOK; return; } float an = aci(wa), cs = cos(an), sn = sin(an); b.xz += vec2(o.x * cs - o.y * sn, o.x * sn + o.y * cs); ev(b, sz, H, rf, ty, floor(sd * 4000.) / 4096., k, an, isikVar(floor(izg(wa) / vec2(${SK.w}., ${SK.d}.))), ty < .5 ? 24. : ty < 1.5 ? 22. : 34.); }`, EVF, Object.assign({}, UB, HU), { side: THREE.DoubleSide })); mb.renderOrder = 7;
const g3 = hg(); inst(g3, near.ib, [['iP', 4], ['iA', 4]]);
mh = new THREE.Mesh(g3, mat(`attribute vec4 iP, iA; uniform vec3 uAn, uSun; uniform vec2 uSunH, uOG; uniform float uCY, uShR, uKar; varying float vF;
${YERH}
${IZG}
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), up = position.y > 1.5 ? 1. : 0., rf = iA.z; if (D > uShR) { gl_Position = vec4(0., 0., -9., 1.); return; } float an = aci(b.xz + uOG), cs = cos(an), sn = sin(an);
vec2 sl = vec2(uSun.x * cs + uSun.z * sn, uSun.z * cs - uSun.x * sn); vec3 po = position * vec3(sl.x < 0. ? -1. : 1., 1., sl.y < 0. ? -1. : 1.), q = vec3(po.x * iA.x, po.y > .5 ? iP.w + up * rf : 0., po.z * iA.y); if (normal.y > .5 && normal.z < 0. && iA.y * .5 * uSun.y < rf * abs(sl.y)) { gl_Position = vec4(0., 0., -9., 1.); return; }
float L = min(1. / max(uSun.y, .05) * length(uSun.xz), 3.4); vec2 g = b.xz + vec2(q.x * cs - q.z * sn, q.x * sn + q.z * cs) - uSunH * L * q.y; vF = 1. - smoothstep(uShR * .75, uShR, D); vec3 p = vec3(g.x, yerH(g) - uCY + .3 + D * .0012, g.y); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `varying float vF;
${LITG}
void main(){ float y = vP.y + uCY, oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)), D = length(vP); float kat = min(1. / max(uSun.y, .05) * length(uSun.xz), 3.4); /* long shadows lie over each other: each one weaker, or a low sun makes ink of the streets */ gl_FragColor = vec4(0., 0., 0., vF * .54 * mix(1., .40, smoothstep(1.1, 3.2, kat)) * (1. - .8 * uFg) * cloudSh(vec3(vP.x, y, vP.z)) * (1. - oc) * smoothstep(.02, .12, uSun.y) * exp(-D * (uHz.x + uHz.z)) * (1. - uIn * 40.)); }`, Object.assign({ uShR: { value: 3000 } }, UH, HU), Object.assign({ side: THREE.DoubleSide }, DARK))); mh.renderOrder = 43;
PA = new Float32Array(DCAP[genis ? 3 : 2] * 14); pib = new THREE.InstancedInterleavedBuffer(PA, 14, 1); pib.setUsage(THREE.DynamicDrawUsage); const bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0); pg = keep(new THREE.InstancedBufferGeometry()); pg.setAttribute('position', bg.attributes.position); pg.setAttribute('normal', bg.attributes.normal); pg.setIndex(bg.index); inst(pg, pib, [['aP', 4], ['aS', 4], ['aC', 4], ['aY', 2]]); pg.instanceCount = 0;
mp = new THREE.Mesh(pg, mat(PV, PF, UH, { side: THREE.DoubleSide })); mp.renderOrder = 8;
for (const m of [mt, mb, mh, mp]) { m.frustumCulled = false; m.visible = false; V.scene.add(m); }
},
update(ex, ey, ez, agl, ms, snap) {
algak = agl < 60; if (near.wait + far.wait > 14 && ms < 3) ms = 3;                                   // after a jump of the camera
{ let b = null, bd = 1e9; for (const t of GEO.towns) if (t.big >= .7) { const d = Math.hypot(t.x - ex, t.z - ez); if (d < bd) { bd = d; b = t; } } if (b) UT.uKo.value.set(b.x - ex, b.z - ez, b.r * 1.35); }
const n = near.update(ex, ey, ez, agl, ms, snap), r = Math.min(RN[kd] * near.rho, Math.max(1, near.tam)); UH.uRad.value = near.wait || snap ? r : lerp(UH.uRad.value, r, .15); if (agl > RN[kd] * .85) UH.uRad.value = 1; const b = far.update(ex, ey, ez, agl, Math.max(.8, ms * .8), snap), rb = Math.min(RB[kd] * far.rho, Math.max(1, far.tam)); UB.uRad.value = rb; UB.uKule.value = Math.min(RB[kd], Math.max(1, far.tam)); UT.uTR.value = rb; mt.geometry.instanceCount = n; mt.visible = n > 0; mb.geometry.instanceCount = b; mb.visible = b > 0;
UH.uAn.value.set(near.anc.x - ex, -ey, near.anc.z - ez); UB.uAn.value.set(far.anc.x - ex, -ey, far.anc.z - ez); UH.uDes.value = GEO.iklim(ex, ez) === 'col' ? 1 : 0;
const hell = U.uSun.value.y > .02 && U.uOvc.value < .9 && UT.uNight.value < .9, hr = [900, 2200, 3600, 3850][kd] /* the height picture on the card ends at 4096 m: beyond it shadows would hang in the air */; mh.material.uniforms.uShR.value = hr; mh.visible = n > 0 && hell && agl < hr; mh.geometry.instanceCount = Math.min(n, [500, 1700, 5000, 9000][kd]);
{ const L = VR.length > HS ? VR.slice().sort((a, b) => Math.hypot(a.x - ex, a.z - ez) - Math.hypot(b.x - ex, b.z - ez)) : VR; for (let i = 0; i < HS; i++) { const v = L[i], o = uHs.value[i]; if (v) o.set(v.x - ex, v.z - ez, v.r, v.g); else o.set(0, 0, 1, 0); } }
{ const S = typeof OPS !== 'undefined' && OPS.S || null, kc = !!(S && !S.bitti && (S.karart || karB && karB.S === S && karB.on)), al = kc || (S && S.hal ? S.hal === 'kirmizi' : siren && S && !S.bitti), d = clamp(st.clk - (this.c0 === undefined ? st.clk : this.c0), 0, .2); this.c0 = st.clk; kar = approach(kar, al ? 1 : 0, d / (kc ? 9 : al ? 14 : 22)); UT.uKar.value = kar; UT.uGecY.value = UT.uNight.value * (1 - .90 * kar); this.gece.value = UT.uNight.value * (1 - .93 * kar); }
const R = RD[kd], on = R > 0 && agl < R * .8 && n > 0; if (on) { UH.uDe.value = R; if (Math.abs(ex - dx0) + Math.abs(ez - dz0) > 22 || dNo !== n && near.tam > R || Math.abs(U.uSun.value.y - dSun) > .03) { if (frame % 3 === 0 || snap || dx0 > 9e8) { dx0 = ex; dz0 = ez; dNo = n; dSun = U.uSun.value.y; parca(ex, ez); this.ax = near.anc.x; this.az = near.anc.z; } } if (this.ax !== near.anc.x || this.az !== near.anc.z) { dx0 = 1e9; parca(ex, ez); dx0 = ex; dz0 = ez; this.ax = near.anc.x; this.az = near.anc.z; } } else { UH.uDe.value = 0; np = 0; dx0 = 1e9; } mp.visible = on && np > 0;
}
};
})();
const OBJ = (() => {
let veg, mv, mr, mgo, mo, mog = null, cal2 = 0, cal3 = 0; const UV = { uGR: { value: 1 }, tTree: { value: null }, uBoy: { value: BOY }, uAn: { value: v3() }, uRad: { value: 1 }, uPix: UT.uPix };
const USL = Object.keys(YER).filter(k => YER[k].k === 'us').map(k => { const y = YER[k], a = y.hdg * D2R; return { x: y.x, z: y.z, s: Math.sin(a), c: -Math.cos(a), l: y.len / 2, r: y.r }; });
function disari(x, z) { for (const b of USL) { const qx = x - b.x, qz = z - b.z; if (qx * qx + qz * qz > 1.6e7) continue; const f = Math.abs(qx * b.s + qz * b.c), r = -qx * b.c + qz * b.s; return !(f < b.l + 700 && r > -420 && r < 940) && Math.abs(r) > 260 + Math.max(0, f - b.l) * .06; } return false; }
let kE = 0, kH = false; function ek(x, z) { const n = T.noi.image.width, a = T.noi.image.data, i = ((Math.floor(z / 16384 * n) & (n - 1)) * n + (Math.floor(x / 16384 * n) & (n - 1))) * 4; if (a[i + 2] * .5 + a[i + 3] * .55 < 105) return false; const m = T.fl2.image.width, u = x / 4096, v = z / 4096, fu = u - Math.floor(u), fv = v - Math.floor(v), q = T.fl3.image.width; kE = T.fl3.image.data[((((fv * q) | 0) & (q - 1)) * q + (((fu * q) | 0) & (q - 1))) * 4] * 24 / 255; kH = (T.fl2.image.data[((fv * m | 0) * m + (fu * m | 0)) * 4 + 1] & 16) > 0; return true; }
const nz = (x, z, c) => { const n = T.noi.image.width, a = T.noi.image.data, u = x / 16384 * n - .5, v = z / 16384 * n - .5, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, m = n - 1, A = (j & m) * n, B = ((j + 1) & m) * n, e = i & m, f = (i + 1) & m; return (a[(A + e) * 4 + c] * (1 - p) * (1 - q) + a[(A + f) * 4 + c] * p * (1 - q) + a[(B + e) * 4 + c] * (1 - p) * q + a[(B + f) * 4 + c] * p * q) / 255; };
const dereD = (x, z) => { const v = nz(x, z, 3); if (Math.abs(v - .47) > .035) return 999; return nz(x * 8, z * 8, 3) < .37 ? 999 : dereG(v, Math.hypot(nz(x + 96, z, 3) - v, nz(x, z + 96, 3) - v)); };
function dereG(v, g) { return Math.abs(v - .47) * 96 / Math.max(.012, g) + 60 * sstep(.022, .012, g); }
const GR = () => [.85, 1.05, 1.2, 1.5][kd], RV = [2200, 3400, 5200, 7500];
function caddeDik(x0, z0, out, n, land) {
const t = PLAN.kent(x0 + 256, z0 + 256); if (!t) return n; const R = t.r * 1.35, ad = [50, 28, 11.5][qual], mx = x0 + 256 - t.x, mz = z0 + 256 - t.z;
const dene = (px, pz, sl, hat) => { const x = t.x + px, z = t.z + pz; if (x < x0 || x >= x0 + 512 || z < z0 || z >= z0 + 512 || Math.hypot(px, pz) < 78 || Math.abs(PLAN.ana(t, x, z) - 14.1) > .8 || GEO.town(x, z) < .16) return; const h1 = hash(sl * 7 + hat, 91 + hat), h2 = hash(sl + 300, hat * 13 + 5); if (h2 < .07) return;
toGrid(x, z); const li = Math.round(g2[0] / SK.w), lj = Math.round(g2[1] / SK.d); if (Math.abs(g2[0] - li * SK.w) < 7 + PLAN.pay(1, li) || Math.abs(g2[1] - lj * SK.d) < 7 + PLAN.pay(0, lj)) return; GEO.all(x, z, 9, a7); const H = a7[0]; if (H - a7[1] < 1 || GEO.road(x, z) < 11 || ZEM.saha(x, z, 9) || acikMi(x, z, 30)) return;
const k = land === 'col' ? 5 : hash(sl >> 3, hat) > .5 ? 3 : 2, o = n * 6; out[o] = x - x0 - 256; out[o + 1] = H; out[o + 2] = z - z0 - 256; out[o + 3] = (.52 + h1 * .2) * [15, 17, 11, 12, 13, 9.5][k]; out[o + 4] = k; out[o + 5] = Math.floor(h1 * 63); n++; };
for (const [hat, D] of [[1, PLAN.D1], [2, PLAN.D2]]) { if (Math.abs(mx * D[1] - mz * D[0]) > 380) continue; const m = mx * D[0] + mz * D[1], s1 = Math.min(R * .7, m + 370); for (let sl = Math.ceil(Math.max(-R * .7, m - 370) / ad); sl * ad < s1; sl++) for (const y of [-14.1, 14.1]) dene(D[0] * sl * ad - D[1] * y, D[1] * sl * ad + D[0] * y, sl, hat * 2 + (y > 0 ? 1 : 0)); }
const l = Math.hypot(mx, mz), Q = R * .34, TAU = Math.PI * 2; if (Math.abs(l - Q) < 380) for (const y of [-14.1, 14.1]) { const r = Q + y, N = Math.round(TAU * r / ad), c0 = Math.atan2(mz, mx), ac = 380 / Q; for (let sl = Math.floor((c0 - ac) / TAU * N); sl <= Math.ceil((c0 + ac) / TAU * N); sl++) { const a = sl / N * TAU, q = mod(sl, N); dene(Math.cos(a) * r, Math.sin(a) * r, q, y > 0 ? 7 : 8); } }
return n;
}
function growTile(x0, z0, out, J, end) {
const G = kd > 2 ? 34 : 28, c = 512 / G; /* Ultra: closed woods, fifteen metres from tree to tree */ let n = J.n; const ix = Math.round(x0 / 512), iz = Math.round(z0 / 512); if (!J.q) { GEO.all(x0 + 256, z0 + 256, 60, a7); if (a7[2] < -1500) return 0; J.y = a7[0]; } const y0 = J.y, land = GEO.iklim(x0 + 256, z0 + 256); if (!J.q) n = J.n = caddeDik(x0, z0, out, n, land);
for (let q = J.q; q < G * G; q++) { if ((q & 31) === 31 && q > J.q && performance.now() > end) { J.q = q; J.n = n; return -1; }                    // spread order: a prefix of the list is an even sample of the tile
const m = (q * 419 + 31) % (G * G), i = m % G, j = (m / G) | 0, h1 = hash(ix * G + i, iz * G + j), h2 = hash(iz * G + j + 7000, ix * G + i), h3 = hash(ix * 31 + m, iz * 17 + 5); let x = x0 + (i + h1) * c, z = z0 + (j + h2) * c; GEO.all(x, z, 9, a7); let H = a7[0], e4 = 0; const w = a7[1], L = a7[2], U = a7[3], wd = a7[5], sd = H - w; if (sd < .7 || L < 4) continue; let k = -1, s = 1, cadde = false; const tw = GEO.town(x, z);
if (U > .55 && tw < .02 && !disari(x, z) && !(U < .92 && h3 < .1)) continue;
if (tw > .12) { if (h3 > .75) continue; toGrid(x, z); const pu = Math.floor(g2[0] / SK.w), pv = Math.floor(g2[1] / SK.d), fu = Math.abs(g2[0] / SK.w - pu - .5) * SK.w, KT = PLAN.kent(x, z), nl = Math.round(g2[1] / SK.d), avlu = !!KT && PLAN.yok(0, nl, pu), fv = avlu ? 0 : Math.abs(g2[1] / SK.d - pv - .5) * SK.d; const an = KT ? PLAN.ana(KT, x, z) : 99;
if (an < 25 || avlu && Math.abs(g2[1] - nl * SK.d) > 25) continue; /* the trees of the main roads stand in rows, see caddeDik */
if (SEH.koru(pu, pv)) { toGrid(x, z); if (h3 > (koruluk(g2[0], g2[1]) > .1 ? .75 : .07) || golet(g2[0], g2[1]) < 1.25) continue; }
else if (h3 > (park(pu, pv) ? .75 : avlu ? [.20, .42, .62][qual] : qual > 1 ? .24 : .13) || fu > SK.w / 2 - 6 || fv > SK.d / 2 - 6) {
if (tw < .2 || h3 > [0, 0, .74][qual] || SEH.dolu(pu, pv)) continue; const a = g2[0], b = g2[1], yon = SK.w / 2 - fu < SK.d / 2 - fv, A = yon ? a : b, B = yon ? b : a, SA = yon ? SK.w : SK.d, SB = yon ? SK.d : SK.w;
const t0 = Math.round(A / SA), yan = A > t0 * SA ? 1 : -1, sl = Math.round(B / 13), al = sl * 13, lo = Math.abs(al - Math.round(al / SB) * SB); if (lo < 17) continue; const e = t0 * SA + yan * (yon && mod(t0, 5) === 0 || !yon && KT && mod(t0, 6) === 0 ? (KT && PLAN.bul(yon, t0) && (sl & 1) ? 14.4 : 10.4) : 5.7), key0 = 0; if (KT && PLAN.yok(yon ? 1 : 0, t0, Math.floor(al / SB))) continue; const key = (yon ? 1e9 : 0) + (t0 + 9000) * 40000 + (sl + 9000) * 2 + (yan > 0 ? 1 : 0);
if (!J.s) J.s = new Set(); if (J.s.has(key)) continue; J.s.add(key); if (yon) fromGrid(e, al); else fromGrid(al, e); x = g2[0]; z = g2[1]; if (x < x0 || x >= x0 + 512 || z < z0 || z >= z0 + 512) continue; GEO.all(x, z, 9, a7); H = a7[0]; if (H - a7[1] < 1 || GEO.town(x, z) < .16 || KT && PLAN.ana(KT, x, z) < 11) continue; cadde = true; }
k = land === 'col' ? 5 : land === 'dag' ? (h3 < .05 ? 0 : 2) : h3 < .05 ? 4 : 2; s = .55 + h1 * .4; if (cadde) { k = land === 'col' ? 5 : 2 + (h2 > .6 ? 1 : 0); s = .40 + h1 * .20; } }
else if (land === 'col') { const rv = sd < 9 && w > 1; if (rv && h3 < .4) { k = h3 < .16 ? 5 : 7; s = .8 + h2 * .5; } else if (a7[4] > .5 ? h3 < .16 : h3 < .02) { k = 8; s = .6 + h2 * h2 * 2.4; } else if (h3 > .94) { k = 7; s = .5 + h2 * .7; } }
else if (land === 'dag') { if (wd > .5) { k = h3 < .74 ? (h1 < .5 ? 20 : 21) : h3 < .84 ? 0 : 1; s = .8 + h2 * .5; if (h3 < .2 && H < 700) k = 24; } else if (wd > .28 && h3 < .3) { k = h3 < .2 ? 0 : 2; s = .55 + h2 * .5; } else if (h3 < .035) { k = H > 1300 ? 8 : 2 + (h2 > .5 ? 1 : 0); s = .7 + h2 * .8; } else if (h3 > .95 && H < 1600) { k = 0; s = .6 + h2 * .5; } }
else if (land === 'ada') { if (H < 9 && L < 260) { if (h3 < .12) { k = 5; s = .8 + h2 * .5; } } else if (wd > .5) { k = h3 < .55 ? 25 : h3 < .72 ? 23 : h3 < .84 ? 2 : h3 < .93 ? 7 : 4; s = .6 + h2 * .45; } else if (h3 < .3) { k = 7; s = .55 + h2 * .8; } else if (h3 > .97) { k = 8; s = .6 + h2 * 1.5; } }
else { if (wd > .5) { k = h3 < .24 ? 22 : h3 < .42 ? 23 : h3 < .60 ? 24 : h3 < .82 ? 25 : h3 < .90 ? 3 : h3 < .96 ? 2 : 1; s = .68 + h2 * .5; } else if (wd > .25 && h3 < .3) { k = h3 < .12 ? 7 : h3 < .22 ? 3 : 2; s = .55 + h2 * .5; } else if (sd < 7 && w > 2) { if (h3 < .3) { k = 3; s = .7 + h2 * .5; } } else if (H < 640 && dereD(x, z) < 13) { if (h3 < .86) { k = h2 < .30 ? 23 : h2 < .55 ? 3 : h2 < .75 ? 2 : 7; s = .62 + h1 * .45; } } else if (h3 < [.10, .20, .42][qual] && H > 50 && nz(x * 8, z * 8, 3) > .46 && (e4 = GEO.slope(x, z)) > 11 && e4 < 43) { k = h2 < .30 ? 7 : h2 < .52 ? 2 : h2 < .62 ? 0 : h2 < .80 ? 24 : 22; s = (k > 19 ? .52 : .62) + h1 * .45; } else if (H < 520 && ek(x, z)) { if (kE < 5.5 && kE > .8) { if (h3 < (kH ? .85 : .16)) { k = h2 < .40 ? 7 : h2 < .66 ? 3 : h2 < .90 ? 2 : h2 < .95 ? 4 : 6; s = .62 + h1 * .5; } } else if (h3 < .012) { k = h2 < .5 ? 3 : 6; s = .7 + h2 * .5; } } else if (H < 520 && h3 < .19) { k = h3 < .05 ? 6 : h3 < .07 ? 3 : h3 < .078 ? 4 : 7; s = .65 + h2 * .6; } else if (h3 > .985) { k = 8; s = .5 + h2; } }
if (k < 0 || GEO.road(x, z) < 11 || n > 5990 || ZEM.saha(x, z, 9) || acikMi(x, z, 30)) continue; const o = n * 6; out[o] = x - x0 - 256; out[o + 1] = H; out[o + 2] = z - z0 - 256; out[o + 3] = s * (k > 19 ? [19, 18, 14.5, 14, 16, 15][k - 20] : [15, 17, 11, 12, 13, 9.5, 5.6, 2.4, 2.6][k]); out[o + 4] = k > 19 ? 19 - k : k; out[o + 5] = Math.floor(h1 * 63); n++;
}
for (let i = 0; i < n; i++) out[i * 6 + 5] += i / n * .98; a7[0] = y0; return n;                          // fraction = place in the row: the last ones are left out first
}
let bag = null, bv = null, bgo = null; const UB = { uAn: { value: v3() }, uRad: { value: 1 } }, BR = [0, 760, 1300, 1900];
function bagTile(x0, z0, out, J, end) {
const l = GEO.iklim(x0 + 128, z0 + 128); a7[0] = 0; if (l === 'col' || l === 'dag') return 0; const m = T.fl2.image.width, d = T.fl2.image.data, bx = Math.floor(x0 / 4096) * 4096, bz = Math.floor(z0 / 4096) * 4096, at = (x, z) => ((((z - bz) / 4096 * m) | 0) * m + (((x - bx) / 4096 * m) | 0)) * 4, seen = new Set(), L = [];
for (let j = 4; j < 256; j += 16) for (let i = 4; i < 256; i += 16) { const k = at(x0 + i, z0 + j); if (d[k + 1] >> 5 === 4) seen.add(d[k]); } if (!seen.size) return 0; const y0 = GEO.h(x0 + 128, z0 + 128);
for (const A of seen) { const an = A / 255 * PI, c = Math.cos(an), s = Math.sin(an), X = x0 + 128 - bx - 2048, Z = z0 + 128 - bz - 2048, u0 = X * c + Z * s, v0 = -X * s + Z * c, i0 = Math.floor((u0 - 182) / 9), i1 = Math.ceil((u0 + 182) / 9), j0 = Math.floor((v0 - 182) / 9), j1 = Math.ceil((v0 + 182) / 9);
for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const h1 = hash(i * 3 + A, j), h2 = hash(j + 500, i * 7 + A); if (h1 < .05) continue; const u = i * 9 + 4.5 + (h1 - .5) * .9, v = j * 9 + 4.5 + (h2 - .5) * .9, x = u * c - v * s + bx + 2048, z = u * s + v * c + bz + 2048; if (x < x0 || z < z0 || x >= x0 + 256 || z >= z0 + 256) continue; const k = at(x, z); if (d[k + 1] >> 5 !== 4 || d[k] !== A) continue; if (!ek(x, z) || kE < 3.4) continue; GEO.all(x, z, 9, a7); if (a7[0] - a7[1] < 2 || a7[0] > 620 || a7[3] > .3 || a7[5] > .4 || GEO.town(x, z) > .1 || GEO.road(x, z) < 12 || ZEM.saha(x, z, 9) || acikMi(x, z, 30)) continue; const o = d[k + 2]; L.push([x - x0 - 128, a7[0], z - z0 - 128, (o > 140 ? 4.4 : 3.7) * (.78 + .45 * h2), o > 140 ? 6 : 2, Math.floor(h1 * 63), hash(i * 13, j * 7 + 3)]); } }
L.sort((a, b) => a[6] - b[6]); const n = Math.min(L.length, 1000); for (let i = 0; i < n; i++) { L[i][5] += i / n * .98; for (let q = 0; q < 6; q++) out[i * 6 + q] = L[i][q]; } a7[0] = y0; return n;
}
const inst = (g, ib, names) => { let o = 0; for (const [n, c] of names) { g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, c, o)); o += c; } };
return {
get n() { return [veg ? veg.n : 0, SEH.n, CAR.n]; }, get wait() { return veg ? veg.wait + SEH.wait : 0; }, /** another density of the woods: the tiles are planted anew */ yeni() { if (veg) veg.clear(); }, clear() { veg.clear(); SEH.clear(); if (bag) bag.clear(); },
init() {
UV.tTree.value = T.tree; veg = tiles({ size: 512, st: 6, two: genis ? 1200 : 700, max: genis ? 36000 : 17000, ph: 1, step: 60, R: () => RV[kd], cap: () => [3600, 9000, 17000, 36000][kd], gen: growTile, frac: d => d > 1 ? 0 : Math.min(1, Math.pow(1.04 - d, 1.5) * GR()) });
const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); inst(g, veg.ib, [['iP', 4], ['iA', 2]]);
mv = new THREE.Mesh(g, mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn; uniform float uRad, uPix, uSnowK, uGR, uBoy[8], uCY; uniform vec3 uSun; uniform vec2 uSunH; varying vec2 vU; varying vec3 vR, vUp, vC; varying float vF, vS, vTs, vYk; uniform float uYn;
${YERH}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 4., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
${YERC}
void main(){ vec3 b = iP.xyz + uAn; b.y = yerC(b.xz, b.y + uCY) - uCY; float D = length(b); vec3 V = b / D; float hh = floor(iA.y) / 63., s = iP.w * (1. + .35 * smoothstep(.2, 1., D / uRad)), far = smoothstep(.0, .13, min(1.13, pow(max(1.04 - D / uRad, 0.), 1.5) * uGR + .012) - fract(iA.y)) * (1. - smoothstep(uRad * .86, uRad * .99, D)); if (iA.x > 7.5 || far <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; }
vYk = uYn < 1. || abs(iA.x - 5.) < .5 ? 0. : 1. - smoothstep(uYn * .95, uYn, length(b.xz)); if (vYk >= 1.) { gl_Position = vec4(0., 0., -9., 1.); return; }
float k = iA.x, w = 1.38, c = -k - 1.; vec2 q = position.xy; float mi = fract(hh * 31.5) > .5 ? 1. : -1.; vec3 a;
if (k > -.5) { w = uBoy[int(k + .5)]; vU = vec2((k + .5 + q.x * .97 * mi) / 8., (1. - q.y) * .25); a = k < 1.5 ? vec3(.029, .041, .023) : k < 2.5 ? vec3(.054, .069, .027) : k < 3.5 ? vec3(.070, .078, .033) : k < 4.5 ? vec3(.025, .040, .019) : k < 5.5 ? vec3(.090, .104, .042) : k < 6.5 ? vec3(.118, .124, .080) : vec3(.080, .082, .040); }
else { float ro = floor(c / 2.); vU = vec2((c - ro * 2. + .5 + q.x * .985 * mi) / 2., .25 + (ro + 1. - q.y) * .25); a = c < 1.5 ? vec3(.028, .040, .023) : c < 3.5 ? vec3(.056, .067, .028) : c < 4.5 ? vec3(.042, .055, .025) : vec3(.047, .060, .027); }
{ float yp = k > -.5 ? step(1.5, k) * step(k, 3.5) + step(6.5, k) : step(1.5, c) * step(c, 3.5) + .5 * step(3.5, c) * step(c, 4.5); a = mix(a, vec3(.092, .078, .066), yp * .80 * smoothstep(0., .7, uSnowK)); }
vec3 r = normalize(vec3(-V.z, 0., V.x)), u = normalize(mix(vec3(0., 1., 0.), cross(r, V), .20 + .70 * V.y * V.y)); vec3 p = b + (r * q.x * w * s + u * (q.y - .02) * s) * far; vR = r * mi; vUp = u; vC = a * (.62 + .50 * fract(hh * 7.7)) * mix(vec3(1.), vec3(1.14, 1.02, .84), smoothstep(.6, 1., fract(hh * 3.3 + .1))); vF = q.y; vS = mi; vTs = yerG(b);
vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree, tNoi; uniform float uSnowK, uPix; varying vec2 vU; varying vec3 vR, vUp, vC; varying float vF, vS, vTs, vYk;
${LITG}
float dit(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
void main(){ if (vYk > 0. && dit() < vYk) discard; float D = length(vP), px = D * uPix, ya = (1. - smoothstep(.03, .14, px)) * .5; vec2 vU2 = vU; float yl = .5; /* near by: single leaves instead of smooth balls */ if (ya > 0.) { vec4 q1 = texture2D(tNoi, vU * vec2(8., 4.) * 2.3), q2 = texture2D(tNoi, vU.yx * vec2(4., 8.) * 5.1 + .3); vU2 += ((q1.rg - .5) * .55 + (q2.rg - .5) * .45) * vec2(.011, .022) * ya * smoothstep(.10, .25, vF) * smoothstep(.99, .86, vF) * smoothstep(0., .12, .5 - abs(fract(vU.x * 8.) - .5)); yl = mix(.5, q2.a * .6 + q1.b * .4, ya); } vec4 t = texture2D(tTree, vU2); float kn = kenar(t.a, mix(.50, .30, smoothstep(.1, .7, px))); vec3 V = vP / D; vec2 e = t.rg * 2. - 1.; vec3 n = normalize(vR * e.x + vUp * e.y + cross(vR, vUp) * vS * sqrt(max(.05, 1. - dot(e, e)))); float ao = t.b, s, oc; vec3 c = vC * (.80 + .85 * ao) * (.35 + 1.3 * yl); c = mix(c, vec3(.80, .845, .91), smoothstep(0., .7, uSnowK) * .92 * smoothstep(-.10, .60, n.y) * (.30 + .70 * smoothstep(.22, .62, ao)));
c = mix(vec3(dot(c, vec3(.32, .56, .12))) * vec3(.92, 1.04, .60), c, .70); c *= 1. + vec3(1.1, .75, .15) * smoothstep(900., 3600., D) * (1. - sat(uSnowK)); /* dark crowns far away would only show the blue of the air */ vec3 a0 = c; float lw = mix(.24, 1., smoothstep(.03, .38, uSun.y)); /* a low sun reaches only the tips of a closed wood */ c = lit(c, normalize(n + vUp * .35 + uSun * .30), vP, vP.y + uCY, vTs * lw * (.50 + .50 * smoothstep(.2, .65, ao)), s) * (.58 + .62 * ao); float tr = max(dot(V, uSun), 0.); c += a0 * vec3(.92, 1.0, .40) * uSunC * s * vTs * lw * (1. - uOvc) * ao * (.10 + .42 * tr * tr * tr); finish(aerial(c, V, D, vP.y + uCY), kn); }`, Object.assign({ uSnowK: UT.uSnowK, tNoi: UT.tNoi, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV, HU), { side: THREE.DoubleSide, alphaToCoverage: true })); mv.renderOrder = 8; mv.material.uniforms.uYn = AGAC.UA.uYn;
const teil = q => { const o = keep(new THREE.InstancedBufferGeometry()); for (const k in q.attributes) o.setAttribute(k, q.attributes[k]); o.setIndex(q.index); return o; };
const DARK = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 };
mgo = new THREE.Mesh(teil(g), mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn, uSun; uniform vec2 uSunH; uniform float uCY, uBoy[8], uShR; varying vec2 vU; varying float vF;
${YERH}
${YERC}
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), k = iA.x, w = 2., c = -k - 1., hh = floor(iA.y) / 63., mi = fract(hh * 31.5) > .5 ? 1. : -1.; if (k > 7.5 || D > uShR || (D > uShR * .5 && fract(iA.y) > .6)) { gl_Position = vec4(0., 0., -9., 1.); return; } vec2 q = position.xy;
if (k > -.5) { w = uBoy[int(k + .5)]; vU = vec2((k + .5 + q.x * .97 * mi) / 8., (1. - q.y) * .25); } else { float ro = floor(c / 2.); vU = vec2((c - ro * 2. + .5 + q.x * .985 * mi) / 2., .25 + (ro + 1. - q.y) * .25); w = 1.25; }
float L = min(1. / max(uSun.y, .05) * length(uSun.xz), 3.4); vec2 g = b.xz + (vec2(-uSunH.y, uSunH.x) * q.x * w * (k > -.5 ? 1. : 1.) - uSunH * (q.y * max(L, .45) - .06)) * iP.w; float y = yerC(g, yerH(g)) - uCY; vF = 1. - smoothstep(uShR * .7, uShR, D); vec3 p = vec3(g.x, y + .25 + D * .0012, g.y); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree; varying vec2 vU; varying float vF;
${LITG}
void main(){ float a = texture2D(tTree, vU).a, y = vP.y + uCY, oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)), D = length(vP); gl_FragColor = vec4(0., 0., 0., a * vF * .60 * mix(1., .45, smoothstep(1.1, 3.2, min(1. / max(uSun.y, .05) * length(uSun.xz), 3.4))) * (1. - .8 * uFg) * cloudSh(vec3(vP.x, y, vP.z)) * (1. - oc) * smoothstep(.02, .12, uSun.y) * exp(-D * (uHz.x + uHz.z)) * (1. - uIn * 40.)); }`, Object.assign({ uShR: { value: 1500 }, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV, HU), Object.assign({ side: THREE.DoubleSide }, DARK))); mgo.renderOrder = 43;
{ // the orchards use the same two shaders with their own lists
bag = tiles({ size: 256, st: 6, max: genis ? 14000 : 7000, ph: 2, step: 30, R: () => BR[kd] || 1, cap: () => [1, 2600, 7000, 14000][kd], gen: bagTile, frac: d => d > 1 ? 0 : Math.min(1, Math.pow(1.04 - d, 1.5) * GR()) });
const g2 = keep(new THREE.InstancedBufferGeometry()); g2.setAttribute('position', g.attributes.position); g2.setIndex(g.index); inst(g2, bag.ib, [['iP', 4], ['iA', 2]]); const yeni = (m, o) => keep(new THREE.ShaderMaterial(Object.assign({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, uniforms: Object.assign({}, m.uniforms, UB), fog: false, defines: Object.assign({}, m.defines), side: THREE.DoubleSide, alphaToCoverage: m.alphaToCoverage }, o)));
bv = new THREE.Mesh(g2, yeni(mv.material)); bv.renderOrder = 8; bgo = new THREE.Mesh(teil(g2), yeni(mgo.material, DARK)); bgo.renderOrder = 43; bag.count = n => { g2.instanceCount = n; bv.visible = n > 0; bgo.geometry.instanceCount = Math.min(n, [0, 1200, 4500, 9000][kd]); AGAC.kirlet(); }; for (const q of [bv, bgo]) { q.frustumCulled = false; q.visible = false; V.scene.add(q); } }
const rg = keep(new THREE.InstancedBufferGeometry()), ic = new THREE.IcosahedronGeometry(1, 1), rp = ic.attributes.position, f3 = v3(); { const rk = rng(417), PL = []; for (let i = 0; i < 13; i++) { const u = rk() * 1.7 - .75, w = rk() * 6.283, q = Math.sqrt(Math.max(0, 1 - u * u)); PL.push([Math.cos(w) * q, u, Math.sin(w) * q, .58 + .30 * rk()]); }
for (let i = 0; i < rp.count; i++) { f3.fromBufferAttribute(rp, i); f3.multiplyScalar(.92 + .22 * hash(Math.round(f3.x * 50) + 99, Math.round(f3.y * 70 + f3.z * 900))); for (const e of PL) { const o = f3.x * e[0] + f3.y * e[1] + f3.z * e[2] - e[3]; if (o > 0) { f3.x -= e[0] * o * .9; f3.y -= e[1] * o * .9; f3.z -= e[2] * o * .9; } } rp.setXYZ(i, f3.x * 1.42, f3.y * .98, f3.z * 1.12); } }
ic.computeVertexNormals(); rg.setAttribute('position', rp); rg.setAttribute('normal', ic.attributes.normal); inst(rg, veg.ib2, [['iP', 4], ['iA', 2]]);
mr = new THREE.Mesh(rg, mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn; uniform float uRad, uCY; varying vec3 vN, vO; varying float vS;
${YERH}
${YERC}
void main(){ vec3 b = iP.xyz + uAn; if (iA.x < 7.5 || length(b) > uRad * .7) { gl_Position = vec4(0., 0., -9., 1.); return; } b.y = yerC(b.xz, b.y + uCY) - uCY; float a = floor(iA.y) * .635, c = cos(a), s = sin(a), e = fract(a * 1.7); vec3 z = vec3(.82 + .4 * e, .70 + .5 * fract(a * 3.1), 1.12 - .3 * e), q = position * z * iP.w; q.y += q.x * (e - .5) * .5; vO = position; vec3 n = normal / z; q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); vN = normalize(vec3(n.x * c - n.z * s, n.y, n.x * s + n.z * c)); vS = floor(iA.y) / 63.; vec3 p = b + q * smoothstep(uRad * .7, uRad * .5, length(b)) + vec3(0., iP.w * .10, 0.); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform vec3 uRC; uniform sampler2D tNoi; uniform float uSnowK, uPix; varying vec3 vN, vO; varying float vS;
${LITG}
void main(){ float D = length(vP), s, px = D * uPix; vec3 N = normalize(vN), w = abs(vO.xyz); vec2 u = N.y > .72 ? vO.xz : abs(N.x) > abs(N.z) ? vO.zy : vO.xy; vec4 a = texture2D(tNoi, u * .055 + vS * 3.), b = texture2D(tNoi, u.yx * .21 + vS * 7.); float f = 1. - smoothstep(.02, .30, px);
float kat = smoothstep(.40, .60, texture2D(tNoi, vec2(vO.y * .10 + a.b * .05 + vS, .37 + vS)).b), cat = (1. - smoothstep(.0, .035, abs(a.a - .5))) * f; vec3 c = uRC * (.72 + .5 * vS) * mix(.62, 1.30, a.b * .55 + b.b * .45) * mix(.80, 1.08, kat); c *= 1. - .45 * cat;
c = mix(c, mix(vec3(.30, .30, .26), vec3(.33, .22, .07), step(.6, fract(vS * 9.))), smoothstep(.60, .70, b.a * .6 + a.g * .4) * .55); c = mix(c, vec3(.075, .085, .036), smoothstep(.50, .66, b.r * .5 + a.r * .5 + (N.y - .75) * .3) * .7 * smoothstep(.1, .6, N.y));
float dip = smoothstep(-.25, .45, vO.y); c *= .42 + .58 * dip; c = mix(c, vec3(.81, .85, .91), smoothstep(0., .7, uSnowK) * smoothstep(.15, .55, N.y) * .95); N = normalize(N + (vec3(b.r, b.g, a.r) - .5) * (.95 * f + .25)); c = lit(c, N, vP, vP.y + uCY, .35 + .65 * dip, s) * mix(.72, 1., dip); finish(aerial(c, vP / D, D, vP.y + uCY), 1.); }`, Object.assign({ uRC: { value: c3(.3, .27, .23) }, tNoi: UT.tNoi, uSnowK: UT.uSnowY, uPix: UT.uPix, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV, HU))); mr.renderOrder = 9;
const p = [], nn = [], ix = [], q4 = (a, b, c, d, n) => { const k = p.length / 3; for (const v of [a, b, c, d]) p.push(...v); for (let i = 0; i < 4; i++) nn.push(...n); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }, t3 = (a, b, c, n) => { const k = p.length / 3; for (const v of [a, b, c]) p.push(...v); for (let i = 0; i < 3; i++) nn.push(...n); ix.push(k, k + 1, k + 2); }, e = .5;
q4([-e, 0, e], [e, 0, e], [e, 1, e], [-e, 1, e], [0, 0, 1]); q4([e, 0, -e], [-e, 0, -e], [-e, 1, -e], [e, 1, -e], [0, 0, -1]); q4([e, 0, e], [e, 0, -e], [e, 1, -e], [e, 1, e], [1, 0, 0]); q4([-e, 0, -e], [-e, 0, e], [-e, 1, e], [-e, 1, -e], [-1, 0, 0]);
const o = .54; q4([-o, 1, o], [o, 1, o], [o, 2, 0], [-o, 2, 0], [0, 1, 1]); q4([o, 1, -o], [-o, 1, -o], [-o, 2, 0], [o, 2, 0], [0, 1, -1]); t3([e, 1, e], [e, 1, -e], [e, 2, 0], [1, 0, 0]); t3([-e, 1, -e], [-e, 1, e], [-e, 2, 0], [-1, 0, 0]);
{ const keepF = [0, 2, 4, 5], q = []; for (const f of keepF) q.push(...ix.slice(f * 6, f * 6 + 6)); q.push(...ix.slice(36, 39)); ix.length = 0; ix.push(...q); }
const hg = () => { const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3)); g.setIndex(ix); return g; };
SEH.init(hg, DARK, inst);
{ const N = genis ? 65536 : 16384, a = new Float32Array(N * 4), r = rng(1234); for (let i = 0; i < N; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); a[i * 4 + 2] = r(); a[i * 4 + 3] = r(); }
const og = keep(new THREE.InstancedBufferGeometry()); og.setAttribute('position', g.attributes.position); og.setIndex(g.index); og.setAttribute('iO', new THREE.InstancedBufferAttribute(a, 4));
mo = new THREE.Mesh(og, mat(`
attribute vec4 iO; uniform sampler2D tNoi; uniform vec3 uMv; uniform vec2 uOW; uniform float uCY, uOR, uPer; uniform vec4 uLd, uUs; uniform vec2 uUd, uSunH; uniform vec3 uSun; varying vec2 vU; varying vec3 vC, vN; varying float vK, vF, vTs;
${YERH}
${ZEM.glsl}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 2., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
void main(){ vec2 g = mod(iO.xy * uPer - uOW, uPer) - uPer * .5; float d = length(g), sc = (1. - smoothstep(uOR * .55, uOR, d)) * smoothstep(6., 22., d); if (sc <= 0. || zem(g).r + zem(g).g > .3) { gl_Position = vec4(0., 0., -9., 1.); return; }
vec4 B = yerB(g); float sd = (B.r * 255. - 128.) / 8., h = iO.w, ro = B.g * 6. * uHt.x; vec2 bq = g - uUs.xy; vec2 bl = abs(vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x)))); if (sd < .5 || B.b > .12 || (ro < 8. && B.g < .97) || (uUs.w > .5 && bl.x < uUs.z + 80. && bl.y < 700.)) { gl_Position = vec4(0., 0., -9., 1.); return; }
float st = step(1. - uLd.x * .55 - uLd.y * .45 - uLd.z * .30 - .03, h), s, wo = B.a * (1. - uLd.x), w = 1.; vec3 a; vK = 0.;
if (st > .5) { s = .34 + 1.15 * iO.z * iO.z * iO.z; w = 1.5 + .5 * fract(h * 91.); vK = 2.; a = mix(vec3(.165, .152, .132), vec3(.25, .15, .10), uLd.x); a = mix(a, vec3(.27, .24, .19), uLd.z); }
else if (h < .05 + wo * .5 + uLd.z * .15) { s = 1.2 + 2.2 * iO.z * iO.z; w = 1.25; vK = 1.; a = mix(mix(vec3(.052, .062, .028), vec3(.090, .092, .042), iO.z), vec3(.125, .115, .065), uLd.x); }
else { s = .32 + .60 * iO.z * iO.z; w = .80 + .45 * fract(h * 83.); vec2 wn = g + uOW; float dr = clamp(.50 + (texture2D(tNoi, wn / 2048.).a - .5) * 1.5 + (texture2D(tNoi, wn.yx / 256. + .3).a - .5) * .9 + (texture2D(tNoi, wn / 16384.).b - .5) * 1.3 + uMv.x, 0., 1.); a = mix(mix(vec3(.078, .100, .034), vec3(.110, .118, .050), min(dr * 2., 1.)), vec3(.158, .134, .074), max(dr * 2. - 1., 0.) * (.6 + .4 * iO.z)); a = mix(a, vec3(.24, .20, .115), uLd.x); }
s *= sc; vec3 b = vec3(g.x, yerH(g) - uCY, g.y), V = normalize(b), r = normalize(vec3(-V.z, 0., V.x)), u = normalize(mix(vec3(0., 1., 0.), cross(r, V), .15 + .6 * V.y * V.y)); vec2 q = position.xy; vec3 p = b + r * q.x * w * s + u * (q.y - .1) * s; vU = q + vec2(0., 0.); vF = h; vTs = yerG(b); vC = a * (.7 + .6 * fract(h * 57.)) * mix(.55, 1., smoothstep(.04, .42, uSun.y)); vN = normalize(r * q.x * 2. + u * (q.y * 1.6 - .2) - V * .6); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree, tNoi, tOt, tCali; uniform float uSnowK; varying vec2 vU; varying vec3 vC, vN; varying float vK, vF, vTs;
${LITG}
void main(){ vec4 t; vec3 vNk = vec3(0.); float yuk = 0., cmi = 0.; float D = length(vP), s, a, ao; vec2 q = vU; if (vK > 1.5) { float z = texture2D(tNoi, vec2(q.x * .11 + vF * 7., q.y * .09)).b;
float z2 = texture2D(tNoi, vec2(q.x * .031 + vF * 3., q.y * .040 + vF)).a, z3 = texture2D(tNoi, q * .5 + vF).b; vec2 qk = vec2(q.x * 1.95 + (z2 - .5) * .9 * q.y, (q.y - .06) * 1.35); a = 1. - smoothstep(.70, .74, max(length(qk), abs(qk.x) * .72 + qk.y * .86) + (z - .5) * .42);
float yz = step(0., q.x + (z2 - .5) * .7 + (q.y - .3) * .4), us = step(.44 + (z2 - .5) * .8 + q.x * .3, q.y); vNk = us > .5 ? vec3(0., 1., 0.) : vec3(0.); yuk = yz * 2. - 1.; ao = mix(mix(.62, .92, yz), 1.18, us) * (.72 + .55 * z3) * smoothstep(-.12, .30, q.y); }
else if (vK > .5) { cmi = fract(vF * 531.) > .5 ? 1. : -1.; t = texture2D(tCali, vec2((step(.62, fract(vF * 277.)) + .5 + q.x * .98 * cmi) * .5, 1. - q.y)); a = t.a; ao = t.b * 1.15; } else { t = texture2D(tOt, vec2(((vF * 40. - floor(vF * 40.) > .4 ? 1.5 : .5) + clamp(q.x, -.49, .49)) * .25, 1. - q.y)); a = q.y < .1 + q.x * q.x * .45 + .16 * (.5 + .5 * sin(q.x * 61. + vF * 50.)) * (.5 + .5 * sin(q.x * 149.)) ? 0. : t.a * (1. - .55 * smoothstep(.22, .46, abs(q.x))); ao = (.35 + 1.0 * t.r) * smoothstep(.02, .55, q.y) + .10; }
float kn = kenar(a, .38); vec3 V = vP / D, c = mix(vC * (vK > 1.5 ? .78 : 1.35), vec3(.79, .83, .90), smoothstep(0., .7, uSnowK) * .88) * (.45 + .55 * ao); vec3 nk = normalize(vN + vec3(0., .8, 0.) + uSun * .5); if (vK > 1.5) nk = normalize(vNk * 1.6 + vec3(-V.z, .25, V.x) * yuk * .8 - V * .5); vec3 a0 = c;
if (cmi != 0.) { vec2 e = t.rg * 2. - 1.; vec3 r = normalize(vec3(-V.z, 0., V.x)); nk = normalize(r * e.x * cmi + vec3(0., 1., 0.) * (e.y + .25) - V * sqrt(max(.05, 1. - dot(e, e)))); }
c = lit(c, nk, vP, vP.y + uCY, vTs * (cmi != 0. ? .35 + .65 * smoothstep(.15, .55, ao) : 1.), s);
if (vK < 1.5) { float tr = max(dot(V, uSun), 0.); c += a0 * vec3(.9, 1., .4) * uSunC * s * (1. - uOvc) * ao * (.08 + .40 * tr * tr * tr); }
finish(aerial(c, V, D, vP.y + uCY), kn); }`, Object.assign({ tZem: ZEM.UZ.tZem, uZ: ZEM.UZ.uZ, uOR: { value: 480 }, uPer: { value: 1024 }, uLd: { value: new THREE.Vector4() }, uUs: UT.uUs, uUd: UT.uUd, tTree: UV.tTree, tOt: { value: T.ot }, tCali: { value: T.cali }, uMv: UT.uMv, tNoi: UT.tNoi, uSnowK: UT.uSnowY, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, HU), { side: THREE.DoubleSide, alphaToCoverage: true })); mo.renderOrder = 6;
{ const b = []; for (let i = 0; i < N; i++) { if (i === 16384) cal2 = b.length / 4; if (a[i * 4 + 3] < .2) b.push(a[i * 4], a[i * 4 + 1], a[i * 4 + 2], a[i * 4 + 3]); } cal3 = b.length / 4; if (!cal2) cal2 = cal3;
const sg2 = keep(new THREE.InstancedBufferGeometry()); sg2.setAttribute('position', g.attributes.position); sg2.setIndex(g.index); sg2.setAttribute('iO', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); sg2.instanceCount = b.length / 4;
mog = new THREE.Mesh(sg2, mat(`
attribute vec4 iO; uniform vec2 uOW; uniform float uCY, uPer; uniform vec4 uLd, uUs; uniform vec2 uUd, uSunH; uniform vec3 uSun; varying vec2 vU; varying float vF;
${YERH}
${ZEM.glsl}
void main(){ gl_Position = vec4(0., 0., -9., 1.); vU = vec2(0.); vF = 0.; vP = vec3(0.); vec2 g = mod(iO.xy * uPer - uOW, uPer) - uPer * .5; float d = length(g), sc = (1. - smoothstep(180., 260., d)) * smoothstep(6., 22., d); if (sc <= 0. || zem(g).r + zem(g).g > .3) return;
vec4 B = yerB(g); float sd = (B.r * 255. - 128.) / 8., h = iO.w, ro = B.g * 6. * uHt.x; vec2 bq = g - uUs.xy; vec2 bl = abs(vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x)))); if (sd < .5 || B.b > .12 || (ro < 8. && B.g < .97) || (uUs.w > .5 && bl.x < uUs.z + 80. && bl.y < 700.)) return;
if (h >= .05 + B.a * (1. - uLd.x) * .5 + uLd.z * .15) return;
float s = (1.2 + 2.2 * iO.z * iO.z) * smoothstep(6., 22., d), L = min(1. / max(uSun.y, .05) * length(uSun.xz), 3.), cmi = fract(h * 531.) > .5 ? 1. : -1.; vec2 q = position.xy; vU = vec2((step(.62, fract(h * 277.)) + .5 + q.x * .98 * cmi) * .5, 1. - q.y); vF = sc;
vec2 e = g + (vec2(-uSunH.y, uSunH.x) * q.x * 1.3 - uSunH * (q.y * max(L, .55) - .16)) * s; vP = vec3(e.x, yerH(e) - uCY + .05 + d * .0016, e.y); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, `
uniform sampler2D tCali; varying vec2 vU; varying float vF;
${LITG}
void main(){ float a = texture2D(tCali, vU, 1.).a, y = vP.y + uCY, oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)); gl_FragColor = vec4(0., 0., 0., a * vF * .58 * cloudSh(vec3(vP.x, y, vP.z)) * (1. - oc) * smoothstep(.02, .12, uSun.y)); }`, Object.assign({}, mo.material.uniforms), Object.assign({ side: THREE.DoubleSide }, DARK))); mog.renderOrder = 43; mog.frustumCulled = false; mog.visible = false; V.scene.add(mog); } }
CAR.init();
for (const m of [mv, mr, mgo, mo]) { m.frustumCulled = false; m.visible = false; V.scene.add(m); }
veg.count = (n, m) => { AGAC.kirlet(); g.instanceCount = n; mv.visible = n > 0; mgo.geometry.instanceCount = Math.min(n, [0, 4200, 9000, 18000][kd]); rg.instanceCount = m; mr.visible = m > 0; };
},
update(ex, ey, ez, agl, ms, snap) {
{ const m = mevziBak(); if (m) { veg.yik(m); SEH.yik(m); bag.yik(m); } } veg.update(ex, ey, ez, agl, ms, snap);
SEH.update(ex, ey, ez, agl, ms * .7, snap);
UV.uRad.value = RV[kd] * veg.rho; UV.uGR.value = GR(); UV.uAn.value.set(veg.anchor.x - ex, -ey, veg.anchor.z - ez);
const l = GEO.iklim(ex, ez), zr = l === 'col'; mr.visible = mv.visible && qual > 0 && agl < 900 && l !== 'ova'; mr.material.uniforms.uRC.value.setRGB(zr ? .42 : l === 'ada' ? .42 : .20, zr ? .23 : l === 'ada' ? .37 : .19, zr ? .13 : l === 'ada' ? .28 : .175);
if (qual) { bag.update(ex, ey, ez, agl, ms * .4, snap); UB.uRad.value = BR[kd] * bag.rho; UB.uAn.value.set(bag.anchor.x - ex, -ey, bag.anchor.z - ez); } else bv.visible = bgo.visible = false; AGAC.update(ex, ey, ez, agl, [{ buf: veg.buf, n: veg.n, anchor: veg.anchor }, { buf: bag.buf, n: qual ? bag.n : 0, anchor: bag.anchor }]);
const hell = U.uSun.value.y > .02 && U.uOvc.value < .9 && UT.uNight.value < .9, sr = mgo.material.uniforms.uShR.value = [0, 1500, 2600, 3700][kd]; mgo.visible = mv.visible && hell && sr > 0 && agl < sr; bgo.visible = qual > 0 && bag.n > 0 && hell && agl < 700;
const or = [330, 440, 505, 640][kd], ld = mo.material.uniforms.uLd.value; mo.visible = agl < or * .9; mog.visible = qual > 1 && hell && agl < 150; mo.material.uniforms.uOR.value = or; mo.material.uniforms.uPer.value = P / [196, 148, 128, 100][kd]; mo.geometry.instanceCount = [1700, 5400, 16384, 65536][kd]; mog.geometry.instanceCount = kd > 2 ? cal3 : cal2; const kk = .04; ld.x = lerp(ld.x, zr ? 1 : 0, snap ? 1 : kk); ld.y = lerp(ld.y, l === 'dag' ? 1 : 0, snap ? 1 : kk); ld.z = lerp(ld.z, l === 'ada' ? 1 : 0, snap ? 1 : kk);
CAR.update(ex, ey, ez, agl);
}
};
})();
const AGAC = (() => {
const MAX = 800, UA = { uYn: { value: 0 }, uAn: { value: v3() }, tDal: { value: null } }, A = [new Float32Array(MAX * 8), new Float32Array(MAX * 8)], M = [], B = [], G = []; let px = 1e9, pz = 0, kirli = true, say = 0;
function geo(kind, kart) {
const r = rng(kind ? 55 : 77), P = [], C = [], N = [], D = [], I = [], v = (x, y, z, c, n, d) => { P.push(x, y, z); C.push(...c); N.push(...n); D.push(...d); };
const boru = (a, b, ra, rb, w, k) => { const o = P.length / 3; for (let j = 0; j < 2; j++) for (let i = 0; i <= k; i++) { const t = i / k * 6.2832, c = Math.cos(t), q = Math.sin(t), R = j ? rb : ra; v(c * R, 0, q * R, [...(j ? b : a), w], [c, .1, q], [i / k, j, 0]); } for (let i = 0; i < k; i++) I.push(o + i, o + i + k + 1, o + i + 1, o + i + 1, o + i + k + 1, o + i + k + 2); };
const dal = (c, sz, n, d) => { const o = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v(x, y, r(), [...c, sz], n, d); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
if (!kind) {
if (qual > 1) { boru([0, 0, 0], [0, .045, 0], .064, .040, -1, 7); boru([0, .045, 0], [0, .16, 0], .040, .031, -1, 7); boru([0, .16, 0], [0, .55, 0], .031, .021, -1, 7); } else boru([0, 0, 0], [0, .55, 0], .046, .021, -1, 6); boru([0, .55, 0], [.03, 1.1, .02], .021, .010, -1, 5); const K = [[0, .52, 0, .50]]; for (let i = 0; i < 9; i++) { const a = i * 2.39996 + r() * .5, y = -.72 + 1.25 * ((i * 4) % 9) / 8, q = Math.sqrt(1 - y * y * .75) * (.50 + .26 * r()); K.push([Math.cos(a) * q, y * .76, Math.sin(a) * q, .27 + .15 * r()]); }
for (let i = 1; i < 6; i++) boru([0, -.72 + .1 * i, 0], K[i].slice(0, 3), .013, .005, -2, 3);
for (let i = 0; i < kart; i++) { const k = K[i % K.length], u = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - u * u), n = [Math.cos(a) * q, u, Math.sin(a) * q], R = k[3] * (.55 + .62 * r()), c = [k[0] + n[0] * R, k[1] + n[1] * R * .85, k[2] + n[2] * R], l = Math.hypot(...c) || 1; const m = n.map((e, j) => e * .55 + c[j] / l * .62), z = Math.hypot(...m) || 1; dal(c, .75 + .5 * r(), m.map(e => e / z), [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1]); }
} else {
boru([0, 0, 0], [0, 1.62, 0], .020, .002, -1, 6); const T = 13; let q = 0; for (let j = 0; j < T; j++) { const t = (j + .5) / T, n = Math.max(7, Math.round(kart * 2 * (1 - t * .86) / T)); for (let i = 0; i < n; i++, q++) { const a = i / n * 6.2832 + j * 1.3 + r() * .5, R = (1 - t) * (.38 + .52 * Math.sqrt(r())) * Math.min(1, .90 + t * 1.2) + .03, y = .12 + t * .85 - R * .08 + (r() - .5) * .07, d = [Math.cos(a) * .85, -.20 - .34 * r(), Math.sin(a) * .85]; dal([Math.cos(a) * R, y, Math.sin(a) * R], (.52 + .68 * (1 - t) * Math.min(1, .62 + t * 2.2)) * (.85 + .4 * r()), [Math.cos(a) * .82, .55, Math.sin(a) * .82], d); } }
}
const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(C), 4)); g.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(D), 3)); g.setIndex(I); const ib = new THREE.InstancedInterleavedBuffer(A[kind], 8, 1); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 4)); B[kind] = ib; g.instanceCount = 0; return g;
}
const VS = `
attribute vec4 aC, iP, iA; attribute vec3 aN, aD; uniform vec3 uAn, uSun; uniform vec2 uSunH; uniform float uYn, uCY, uT, uWind, uSnowK; varying vec3 vC, vN, vR, vUp; varying vec2 vU; varying float vA, vF, vW, vTs;
${YERH}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 4., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
void main(){
vec3 b = iP.xyz + uAn; float s = iP.w, k = iA.x, h = iA.y, Dp = length(b.xz + iA.zw); vF = 1. - smoothstep(uYn * .95, uYn, Dp); gl_Position = vec4(0., 0., -9., 1.); vC = vN = vR = vUp = vP = vec3(0.); vU = vec2(0.); vA = vW = 0.; vTs = 1.; if (vF <= 0.) return;
float rx = .25, ry = .93, cy = .11, cs = .105, ig = 1.; vec3 a = vec3(.033, .042, .020);
if (k > .5) rx = .29; if (k > 1.5) { rx = .43; ry = .40; cy = .585; cs = .155; ig = 0.; a = vec3(.054, .069, .027); } if (k > 2.5) { rx = .47; ry = .38; cy = .565; cs = .165; a = vec3(.070, .078, .033); } if (k > 3.5) { rx = .115; ry = .47; cy = .515; cs = .072; ig = 1.; a = vec3(.025, .040, .019); }
if (k > 5.5) { rx = .50; ry = .37; cy = .61; cs = .20; ig = 0.; a = vec3(.080, .092, .054); } if (k > 6.5) { rx = .74; ry = .50; cy = .44; cs = .34; a = vec3(.080, .082, .040); } if (k > 8.5) { rx = .42; ry = .22; cy = .74; cs = .14; ig = 1.; a = vec3(.047, .060, .027); }
#if QL < 2
cs *= 1.32;
#endif
float an = h * 6.2832, c = cos(an), q = sin(an); vec3 R = vec3(rx, ry, rx) * vec3(.9 + .2 * fract(h * 17.), 1., .9 + .2 * fract(h * 31.)), C = aC.xyz, p, n = aN; float w = aC.w, yb = k < 1.5 ? 0. : 1.; vec3 dd = aD;
if (w < 0.) { if (k > 6.5 && k < 8.5) return; p = w > -1.5 ? vec3(C.x, C.y * (yb > .5 ? cy : .6), C.z) : vec3(0., cy, 0.) + C * R; p += position * (.7 + .6 * fract(h * 7.)) * (k > 3.5 && k < 4.5 ? .6 : k > 5.5 && k < 6.5 ? 1.9 : 1.); vW = 1.; vU = vec2(aD.x * 2., p.y * 7.); a = ig > .5 ? vec3(.125, .082, .056) : vec3(.120, .098, .074); }
else p = vec3(0., cy, 0.) + C * R;
p = vec3(p.x * c - p.z * q, p.y, p.x * q + p.z * c) * s; n = vec3(n.x * c - n.z * q, n.y, n.x * q + n.z * c); dd = vec3(dd.x * c - dd.z * q, dd.y, dd.x * q + dd.z * c); float sw = (sin(uT * 1.1 + h * 40.) + .5 * sin(uT * 2.3 + h * 90. + p.x)) * min(uWind, 18.) * .0011 * p.y * p.y / s; p.x += sw; p.z += sw * .6;
p += b; vR = vec3(1., 0., 0.); vUp = vec3(0., 1., 0.); vA = 1.;
if (w > 0.) { float z = position.z; vec3 f = normalize(mix(n, -normalize(p), .72)), u = normalize(dd - f * dot(dd, f) + vec3(1e-4, 0., 0.)), r = cross(u, f); float S = s * cs * w, ul = k < 1.5 ? clamp(length(dd - f * dot(dd, f)) * 1.1, .35, 1.) : 1.; /* a twig that points at the eye looks short */ if (k < 1.5) p += u * S * .45 * ul; p += (r * position.x - u * position.y * ul) * S; vR = r; vUp = -u; vU = vec2((position.x * .5 + .5) * .5 + ig * .5, position.y * .5 + .5); if (ig > .5) vU.y = 1. - vU.y; if (ig > .5) vU.y = 1. - vU.y; vA = clamp((.46 + .54 * smoothstep(.25, .95, k < 1.5 ? length(C.xz) / max(1.02 - C.y, .1) : length(C))) * (k < 1.5 ? .52 + .48 * smoothstep(0., .5, C.y) : .74 + .26 * smoothstep(-.8, .6, C.y)) * (.84 + .32 * z), 0., 1.2); a *= (.78 + .44 * z) * mix(vec3(1.), vec3(1.10, 1.02, .84), fract(z * 7.)); }
if (k > 1.5 && (k < 3.5 || k > 6.5 && k < 8.5)) a = mix(a, vec3(.092, .078, .066), .80 * smoothstep(0., .7, uSnowK) * (1. - vW));
vC = a * (.62 + .50 * fract(h * 7.7)) * mix(vec3(1.), vec3(1.14, 1.02, .84), smoothstep(.6, 1., fract(h * 3.3 + .1)) * (1. - vW)); vN = n; vTs = yerG(b); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, FS = `
uniform sampler2D tDal, tNoi; uniform float uSnowK, uPix; varying vec3 vC, vN, vR, vUp; varying vec2 vU; varying float vA, vF, vW, vTs;
${LITG}
float dit(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
void main(){ float D = length(vP), s, kn = 1.; if (dit() > vF) discard; vec3 V = vP / D, c, n = normalize(vN); float ao = vA;
if (vW > .5) { vec4 t = texture2D(tNoi, vU * vec2(.05, .013)), t2 = texture2D(tNoi, vec2(vU.x * .42, vU.y * .031) + .3); float ka = 1. - smoothstep(.0, .11, abs(t2.a - .5)); c = vC * (.55 + 1.0 * t.b) * (.62 + .85 * t2.b) * (1. - .55 * ka); n = normalize(n + vec3(t2.r - .5, 0., t2.g - .5) * 1.1); c = lit(c, n, vP, vP.y + uCY, vTs * .7, s) * .85; }
else { vec4 t = texture2D(tDal, vU, -.6); kn = kenar(t.a, mix(.46, .30, smoothstep(.01, .08, D * uPix))); vec2 e = t.rg * 2. - 1.; vec3 yn = n; n = normalize(n + (vR * e.x - vUp * e.y) * .55); ao *= .42 + .95 * t.b; c = vC * (.62 + 1.05 * ao); c = mix(vec3(dot(c, vec3(.32, .56, .12))) * vec3(.92, 1.04, .60), c, .62) * vec3(.80, .87, .78); { float ust = smoothstep(.30, .80, vA) * smoothstep(.22, .60, t.b + (texture2D(tNoi, vP.xz * .11 + vP.y * .07).a - .5) * .7), ig = step(.5, vU.x); c = mix(c, vec3(.78, .82, .88), smoothstep(0., .7, uSnowK) * smoothstep(-.05, .65, yn.y) * mix(.22 + .66 * ust, .02 + .52 * ust * ust, ig)); } vec3 a0 = c; float lw = mix(.34, 1., smoothstep(.03, .38, uSun.y)); c = lit(c, normalize(n + uSun * .42 + vec3(0., .18, 0.)), vP, vP.y + uCY, vTs * lw * (.40 + .60 * smoothstep(.25, .75, vA)), s) * (.58 + .72 * ao) * 1.05; c += a0 * uSunC * .10 * max(uSun.y, 0.) * s * max(-n.y + .3, 0.) * vec3(1.1, 1., .7); float tr = max(dot(V, uSun), 0.); c += a0 * vec3(.76, .84, .42) * uSunC * s * (1. - uOvc) * vA * (.055 + .50 * tr * tr * tr); }
finish(aerial(c, V, D, vP.y + uCY), kn); }`;
const UC = [[-5.2, 1.5], [4.6, 4.2], [1.4, -5.6]], CINS = c => c < 2 ? 0 : c < 4 ? 2 : c < 5 ? 5 : 9;
return { UA, get n() { return say; }, kirlet() { kirli = true; },
init() { UA.tDal.value = T.dal; const k = qual > 1 ? 1 : .6; for (let i = 0; i < 2; i++) { G[i] = geo(i, (i ? 150 : 210) * k | 0); const m = M[i] = new THREE.Mesh(G[i], mat(VS, FS, Object.assign({}, UT, UA, HU, { uSnowK: UT.uSnowK }), { side: THREE.DoubleSide, alphaToCoverage: true })); m.frustumCulled = false; m.visible = false; m.renderOrder = 7; V.scene.add(m); } },
update(ex, ey, ez, agl, S) {
const R0 = [0, 62, 125, 190][kd]; if (!R0 || agl > 260) { UA.uYn.value = 0; M[0].visible = M[1].visible = false; say = 0; return; } const mv = Math.hypot(ex - px, ez - pz);
if (kirli || mv > 2.5) { px = ex; pz = ez; kirli = false; const L = [], cap = [0, 90, 340, 760][kd], d3 = v3(); V.cam.getWorldDirection(d3);
for (const q of S) for (let i = 0, b = 0; i < q.n; i++, b += 6) { const f = q.buf, x = f[b] + q.anchor.x - ex, z = f[b + 2] + q.anchor.z - ez, D = x * x + z * z; if (D > (R0 + 4) * (R0 + 4)) continue; const k = f[b + 4]; if (k > 7.5 || k === 5 || x * d3.x + z * d3.z < -22 || D < f[b + 3] * f[b + 3] * (k < 0 ? .02 : .09) && ey < f[b + 1] + f[b + 3]) continue; L.push([Math.sqrt(D), x + ex, f[b + 1], z + ez, f[b + 3], k, Math.floor(f[b + 5]) / 63]); }
L.sort((a, b) => a[0] - b[0]); let n0 = 0, n1 = 0, yn = R0; const ax = Math.round(ex), az = Math.round(ez); UA.uAn.value.set(ax, 0, az);
const koy = (x, y, z, h, k, r, qx, qz) => { const j = k < 2 ? 1 : 0, o = (j ? n1++ : n0++) * 8, a = A[j]; a[o] = x - ax; a[o + 1] = y; a[o + 2] = z - az; a[o + 3] = h; a[o + 4] = k; a[o + 5] = r; a[o + 6] = qx; a[o + 7] = qz; };
for (const [D, x, y, z, h, k, r] of L) { if (n0 + n1 > cap || n0 > MAX - 4 || n1 > MAX - 4) { yn = Math.min(R0, D / .99); break; }
if (k >= 0) { koy(x, y, z, h, k, r, 0, 0); continue; }
const c = -k - 1, a = r * 6.283, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i < 3; i++) { const u = UC[i][0] * ca - UC[i][1] * sa, w = UC[i][0] * sa + UC[i][1] * ca; if (Math.hypot(x + u - ex, z + w - ez) < 4.2 && ey < y + h) continue; const r2 = (r * 7.31 + i * .377) % 1; let kk = CINS(c); if (kk === 5) kk = i === 1 ? 2 : 0; else if (kk < 1) kk = r2 > .5 ? 1 : 0; else if (kk < 3) kk = r2 > .5 ? 3 : 2; if (r2 > .93 && kk > 1) kk = 7; koy(x + u, kk === 7 ? GEO.h(x + u, z + w) : GEO.h(x + u, z + w) - .1, z + w, h * (kk === 7 ? .16 : .66 + .34 * ((r2 * 3.7) % 1)), kk, r2, -u, -w); } }
UA.uYn.value = yn; G[0].instanceCount = n0; G[1].instanceCount = n1; say = n0 + n1; for (let i = 0; i < 2; i++) { const n = i ? n1 : n0; B[i].updateRange.offset = 0; B[i].updateRange.count = Math.max(8, n * 8); B[i].needsUpdate = true; M[i].visible = n > 0; } }
const u = UA.uAn.value; UA.uDx = 0; u.y = -ey; u.x = Math.round(px) - ex; u.z = Math.round(pz) - ez; }
};
})();
const CIM = (() => {
const KS = [], son = { x: 1e9, z: 0, dx: 0, dy: 0, dz: 0, f: 0, q: '' }, cv = v3();
function secici(geo, src, cap, tip) {
const d = new Float32Array(cap * 4), at = new THREE.InstancedBufferAttribute(d, 4), e = tip ? new Float32Array(cap) : null, et = tip ? new THREE.InstancedBufferAttribute(e, 1) : null;
for (const q of [at, et]) if (q) q.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iO', at); if (et) geo.setAttribute('iT', et);
return { n: 0, sec(m, yer, S) {
let n = 0; const P = [0, 0, 0]; m = Math.min(m, cap);
for (let i = 0; i < m; i++) {
const k = i * 4; yer(src, k, i, P);
if (S) { const x = P[0] + S.x * S.b, z = P[1] + S.z * S.b; if (x * S.x + z * S.z < S.c * Math.hypot(x, z)) continue; }
if (P[0] * P[0] + P[1] * P[1] > P[2] * P[2]) continue;
const o = n * 4; d[o] = src[k]; d[o + 1] = src[k + 1]; d[o + 2] = src[k + 2]; d[o + 3] = src[k + 3]; if (e) e[n] = i % 5 < 2 ? 0 : 1; n++;
}
at.updateRange.count = Math.max(4, n * 4); at.needsUpdate = true; if (et) { et.updateRange.count = Math.max(1, n); et.needsUpdate = true; } geo.instanceCount = this.n = n; } };
}
function dilim() {
const c = V.cam, t = Math.tan(c.fov * D2R / 2), a = t * c.aspect; c.getWorldDirection(cv); const l = Math.hypot(cv.x, cv.z); if (l < .35) return null;
const S = { x: cv.x / l, z: cv.z / l, c: 0, b: 0 }; let H = 0;
for (let i = 0; i < 4; i++) { cv.set(i & 1 ? a : -a, i & 2 ? t : -t, -1).transformDirection(c.matrixWorld); const f = cv.x * S.x + cv.z * S.z, y = Math.abs(cv.z * S.x - cv.x * S.z); if (f < .12) return null; H = Math.max(H, Math.atan2(y, f)); }
H += .07; if (H > 1.4) return null; S.c = Math.cos(H); S.b = 3 / Math.sin(H); return S;
}
let m = null, s = null, g = null, sg = null, o = null; const UM = { uGW: { value: new THREE.Vector2() }, uPer: { value: 64 }, uOR: { value: 30 }, uPix: UT.uPix, uSnowK: UT.uSnowY };
const FIELD = `
uniform float uSnowK; uniform sampler2D tNoi, tFld, tFl2, tFl3, tReg; uniform vec2 uOW, uOG, uUd, uGW; uniform vec4 uUs; uniform vec3 uTuz, uMv; uniform float uCY, uOR, uPer, uT, uWind; uniform vec3 uSun;
${YERH}
${ZEM.glsl}
#if __VERSION__ >= 300
#define TX(t, u) textureLod(t, u, 0.)
#else
#define TX(t, u) texture2D(t, u)
#endif
`;
const BITKI = `  vec4 B = yerB(g); if (B.b > .10) { vec2 a = g + uOG, q = vec2(a.x * ${GEO.SOKAK.c.toFixed(7)} + a.y * ${GEO.SOKAK.s.toFixed(7)}, -a.x * ${GEO.SOKAK.s.toFixed(7)} + a.y * ${GEO.SOKAK.c.toFixed(7)}), bz = vec2(${GEO.SOKAK.w}., ${GEO.SOKAK.d}.); q += vec2(90. * sin(q.y / 740. + 1.) + 40. * sin(q.y / 310.), 80. * sin(q.x / 690.)); vec2 f = mod(q, bz), e2 = min(f, bz - f); if (min(e2.x, e2.y) < 7.4 || abs(mod(q.x + 240., 480.) - 240.) < 10.) return; } float sd = (B.r * 255. - 128.) / 8., ro = B.g * 6. * uHt.x; if (sd < .4 || B.b > .16 && iO.z < .5 || (ro < 6.4 + 2. * iO.w && B.g < .97)) return; vec2 bq = g - uUs.xy, bl = vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x))); float us = uUs.w * step(abs(bl.x), uUs.z + 100.) * step(-300., bl.y) * step(bl.y, 720.); if (us > .5 && bl.y > -40.) return;
vec3 Z = zem(g + (iO.zw - .5) * .5 + (TX(tNoi, (g + uOW).yx / 256. + .3).rg - .5) * 2.5); float ez = max(Z.r * 1.9, Z.g * .95); if (ez + iO.z * .35 > .62) return;
vec2 w = g + uOW; vec3 R3 = TX(tReg, (g + uOG + 153600.) / 308000. + .5 / 385.).rgb; float wH = clamp(1. - R3.r - R3.g - R3.b, 0., 1.); vec4 nL = TX(tNoi, w / 16384.), nA = TX(tNoi, w / 2048.), nB = TX(tNoi, w.yx / 256. + .3), nC = TX(tNoi, w / 32. + .7); float wood = B.a * (1. - R3.g);
float dry = clamp(.50 + (nA.a - .5) * 1.5 + (nB.a - .5) * .9 + (nL.b - .5) * 1.3 + wH * .10 + R3.b * .16 - R3.r * .20 + uMv.x, 0., 1.), bald = smoothstep(.50, .66, nB.a * .5 + nC.b * .32 + .12); vec3 c = mix(mix(vec3(.090, .118, .036), vec3(.150, .155, .062), min(dry * 2., 1.)), vec3(.300, .246, .138), max(dry * 2. - 1., 0.)); float h = mix(.34, .24, dry) * (.7 + .8 * nB.b), wd = 1., fl = 0.;
if (iO.z < bald * .7) return; float tur = dry > .55 && wood < .5 ? 1. : 0.; c = mix(c, vec3(.070, .088, .032), wood * .7); if (fract(iO.z * 23.) < .10) tur = 2.;
{ vec4 f2 = TX(tFl2, w / 4096.); float o8 = floor(f2.a * 255. + .5), ox = floor(o8 / 16.); vec4 nF = TX(tNoi, (w + (vec2(ox, o8 - ox * 16.) - 7.5) * 60.) / 16384.); float farm = (wH * smoothstep(.36, .45, nF.b * .5 + nF.a * .55) + R3.r * .9 * smoothstep(.49, .57, nF.a) + R3.b * .8 * smoothstep(.53, .61, nF.b)) * (1. - wood); vec2 ny = (TX(uHA, (g - uHo[0].zw) / (uHt.x * 256.) + uHo[0].xy).ba * 255. - 128.) / 127.; float egim = 1. - sqrt(max(.02, 1. - dot(ny, ny))); farm *= 1. - smoothstep(.016, .05, egim); /* the same rule as the ground: no corn on a slope that is meadow */
if (farm > .4) { vec4 f3 = TX(tFl3, (w + 2.) / 4096.); float Tr = f3.g * 24.; if (f3.b > .5 && Tr > 2.8 && Tr < 6.4 || Tr < 2.1 && iO.z > .25) return; }
if (farm > .4 && us < .5 && ez < .12) { float kd = floor(f2.g * 8.); vec4 f = TX(tFld, w / 4096.); vec3 k = f.rgb * f.rgb; if (kd < .5) { h = .58; c = mix(k * 1.1, vec3(.32, .24, .11), .4); wd = 1.; tur = 3.; } else if (kd < 1.5) { h = .13; c = k * 1.1; tur = 1.; } else if (kd < 2.5) { h = .34; c = k * 1.35; wd = 1.6; tur = 0.; } else if (kd < 3.5) { if (iO.z < .86) return; h = .15; } else if (kd < 5.5) { h = .18; } else if (kd > 6.5) return; fl = kd < .5 ? .05 : kd > 5.5 ? .14 : .02; } else fl = .30 * smoothstep(.54, .66, nB.b * .6 + nC.b * .4) * (1. - dry * .5) * (1. - R3.g); }
if (B.b > .16) { c = mix(vec3(.070, .105, .030), vec3(.115, .135, .045), nB.a); h = .13; fl *= .5; }
if (R3.g > .5) { if (iO.z < .72) return; c = vec3(.26, .215, .115); h = .30; fl = 0.; if (length(g - uTuz.xy) < uTuz.z) return; } fl *= 1. - wood; h *= mix(1., .55, ez / .6) * (1. - wood * .3); if (us > .5) h *= .45;
{ float kk = smoothstep(0., .55, uSnowK); if (fract(iO.z * 91.7) < kk * .62) return; h *= 1. - .30 * kk; } /* most of it lies under the snow */
`;
return {
init() {
const N = genis ? 60000 : 16000, a = new Float32Array(N * 4), r = rng(4321); for (let i = 0; i < N * 4; i++) a[i] = r();
{ const p = [], b = [], ix = []; for (let k = 0; k < 7; k++) { const A = r() * 6.283, d = Math.sqrt(r()) * .34, x = Math.cos(A) * d, z = Math.sin(A) * d, L = r() * 6.283, h = .55 + .6 * r(), o = p.length / 4; for (const [y, w] of [[0, -1], [0, 1], [.5, -.8], [.5, .8], [1, 0]]) { p.push(x, z, y, w); b.push(Math.cos(L), Math.sin(L), h, k); } ix.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 2, o + 3, o + 4); }
const o = p.length / 4; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, 9, 0); b.push(.3, .2, 1, 9); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('aP', g.attributes.position); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(b), 4)); g.setIndex(ix); KS[0] = secici(g, a, genis ? 17000 : 7600); }
m = new THREE.Mesh(g, mat(`
attribute vec4 iO, aP, aB; uniform float uPix; varying vec3 vC, vN; varying float vS, vF; varying vec2 vQ;
${FIELD}
void main(){ vec2 g = mod(iO.xy * uPer - uGW, uPer) - uPer * .5; float d = length(g), sc = 1. - smoothstep(uOR * .62, uOR, d + iO.w * uOR * .14); gl_Position = vec4(0., 0., -9., 1.); vC = vN = vec3(0.); vS = vF = 0.; vQ = vec2(0.); vP = vec3(0.); if (sc <= .02) return;
${BITKI}  float ph = uT * (1.2 + uWind * .12) + dot(g + uOW, vec2(.35, .22)) + iO.w * 2., sw = (.10 + .5 * sin(ph) * sin(ph * .37 + 1.)) * min(uWind, 16.) * .024; float an = iO.w * 6.283, cs = cos(an), sn = sin(an); vec2 fx = vec2(aP.x * cs - aP.y * sn, aP.x * sn + aP.y * cs); vec2 le = vec2(aB.x * cs - aB.y * sn, aB.x * sn + aB.y * cs); float y = aP.z, big = .85 + .5 * iO.z, L = h * aB.z * big * sc; vec3 p;
if (y > 5.) { if (iO.w > fl * (1. - .7 * d / uOR) || sc < .5) return; float v = clamp((nC.r - .5) * 2.4 + .5 + (fract(iO.z * 47.) - .5) * .35, 0., 1.); c = v < .5 ? vec3(.62, .045, .025) : v < .75 ? vec3(.52, .40, .04) : vec3(.40, .37, .42); vec3 q = vec3(g.x + le.x * .1, 0., g.y + le.y * .1); q.y = yerH(q.xz) - uCY + h * big * 1.02 + .03; q.xz += vec2(sw); vec3 V = normalize(q), r = normalize(vec3(-V.z, 0., V.x)); float S = .013 + d * .00035; p = q + (r * aP.x + cross(r, V) * aP.y) * S; vQ = aP.xy; vF = 1.; vN = vec3(0., 1., 0.); vS = 1.; }
else { vec2 b = g + fx * (1. + d * .02); float gy = yerH(b) - uCY; vec2 le2 = le * (.30 + .3 * iO.z) * y * y * L + vec2(sw, sw * .6) * y * y * (L / .3); p = vec3(b.x + le2.x, gy - .012 + y * L * (1. - .12 * y), b.y + le2.y); vec3 V = normalize(p); float ww = (.0017 + .0017 * iO.z) * wd + d * uPix * .45; p.xz += normalize(vec2(-V.z, V.x)) * aP.w * ww; vN = normalize(vec3(le.x * .5, 1., le.y * .5)); vS = .52 + .54 * y; vF = 0.; c *= .74 + .56 * fract(iO.z * 13. + aB.w * .37); c = mix(c, vec3(.225, .190, .110) * (.6 + .6 * iO.w), step(.80, fract(iO.w * 7. + aB.w * .61)) * .6); c = mix(c, c * vec3(1.25, 1.12, .8), y * .5); }
vC = c; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform float uSnowK; varying vec3 vC, vN; varying float vS, vF; varying vec2 vQ;
${LITG}
${GOL}
void main(){ float r2 = dot(vQ, vQ); if (vF > .5 && r2 > .72 + .28 * cos(atan(vQ.y, vQ.x) * 4. + vC.r * 40.)) discard; float D = length(vP), s; vec3 V = vP / D, c = vC; if (vF > .5) c *= (.22 + .78 * smoothstep(.02, .16, r2)) * (.80 + .35 * r2); float kk = smoothstep(0., .5, uSnowK), vs = vS;
if (kk > 0.) { c = mix(c, vec3(1.75, 1.35, .85) * dot(c, vec3(.3, .59, .11)), kk * .9); c = mix(c, vec3(.79, .83, .90), kk * max(1. - smoothstep(.38, .66, vS), .22)); vs = mix(vs, 1., kk * .8); } // straw that stands in the snow: the foot is white, the tip is bare
float gs = golge(vP); vec3 a = c; float al = mix(.22, 1., smoothstep(.03, .38, uSun.y)); /* a low sun must not make the grass glow on dark ground */ c = lit(c, normalize(vN + uSun * .4 * al), vP, vP.y + uCY, gs, s) * vs; s *= al; float t = max(dot(V, uSun), 0.); c += a * vec3(.9, 1., .4) * uSunC * s * (.10 + .55 * t * t * t) * vs * (1. - uOvc) * (1. - .7 * kk); finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({}, UT, UM, HU, ZEM.UZ, GU), { side: THREE.DoubleSide }));
{ const og = keep(new THREE.InstancedBufferGeometry()); og.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); og.setIndex([0, 1, 2, 0, 2, 3]); KS[2] = secici(og, a, genis ? 60000 : 16000, 1);
o = new THREE.Mesh(og, mat(`
attribute vec4 iO; attribute float iT; uniform vec4 uGH; uniform vec2 uR2; varying vec3 vC, vN; varying vec2 vU; varying float vY, vB, vD;
${FIELD}
void main(){ float pr = iT > .5 ? uR2.y : uR2.x; vec2 g = mod(iO.yx * pr * 2. - (iT > .5 ? uGH.zw : uGH.xy), pr * 2.) - pr; float d = length(g), sc = 1. - smoothstep(pr * .62, pr, d + iO.w * pr * .14); if (iT > .5) sc *= smoothstep(uR2.x * .35, uR2.x * .9, d); gl_Position = vec4(0., 0., -9., 1.); vC = vN = vP = vec3(0.); vU = vec2(0.); vY = vB = vD = 0.; if (sc <= .03) return;
${BITKI}
if (h < .16 && iO.w > .5 || sd < .8) return; float bu = iT > .5 ? 1.35 : 1., hz = fract(iO.w * 53.), hh = (h * 1.05 + .04) * (.42 + 1.0 * hz * hz + .35 * iO.w) * sc * bu, ww = (hh * .85 + .12) * (.7 + .7 * fract(iO.w * 19.)); if (tur > 2.5) { hh = (h * 1.0 + .04) * (.90 + .24 * hz) * sc; ww = hh * (iT > .5 ? 2.6 : 1.7); } /* corn stands closed and level */ if (tur > .5 && tur < 1.5) { hh *= 1.34; ww *= .80 + .5 * hz; float yg = fract(iO.z * 17.); c = mix(c, mix(vec3(.105, .125, .046), vec3(.215, .195, .135), step(.5, fract(iO.w * 11.))), .75 * yg); }
vec2 q = position.xy; vec3 b = vec3(g.x, yerH(g) - uCY - .02, g.y), V = normalize(b), r = normalize(vec3(-V.z, 0., V.x)); { float us = 1. - smoothstep(.25, .55, -V.y) * smoothstep(8., 22., -b.y); hh *= us; ww *= us; } /* from well above standing pictures would be dashes */ float ya = (iO.z - .5) * .9; r = normalize(r + vec3(V.x, 0., V.z) * ya); float sw = (.10 + .5 * sin(uT * 1.6 + dot(w, vec2(.35, .22)))) * min(uWind, 16.) * .010; vec3 p = b + r * q.x * ww + vec3(sw * q.y * hh * 3., q.y * hh, sw * q.y * hh * 2.) - vec3(V.x, 0., V.z) * q.y * hh * .35 * max(-V.y, 0.);
float mi = fract(iO.w * 37.) > .5 ? 1. : -1.; vU = vec2((tur + .5 + q.x * .98 * mi) * .25, 1. - q.y); vY = q.y; vB = (tur > 2.5 ? .8 : tur > .5 ? mix(.12, .80, smoothstep(.55, .92, dry)) : dry * .5) * (1. - wood * .8); vD = d; vC = c * (.76 + .50 * fract(iO.z * 13.)) * mix(vec3(1.06, 1., .88), vec3(.94, 1., .96), fract(iO.w * 29.)) * mix(.84, 1., smoothstep(.04, .42, uSun.y)); vN = normalize(r * q.x * .8 + vec3(0., 1., 0.) - V * .25); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tOt; uniform float uSnowK; varying vec3 vC, vN; varying vec2 vU; varying float vY, vB, vD; /* a finer picture than the distance asks for: soft edges carry it */
#define KESK (uMs > 1.5 ? -.8 : 0.)
${LITG}
${GOL}
void main(){ vec4 t = texture2D(tOt, vU, KESK); t.r = clamp((t.r - .5) * 1.35 + .52, 0., 1.); { float fx = fract(vU.x * 4.) - .5; float y0 = .01 + fx * fx * (vU.x > .74 ? .04 : .30) + .13 * (.5 + .5 * sin(vU.x * 260.)) * (.5 + .5 * sin(vU.x * 617.)); if (vY < y0) discard; if (vU.x < .75) t.a *= (1. - .42 * smoothstep(.20, .46, abs(fx)) * smoothstep(.0, .5, vY)) * (uMs > 1.5 ? smoothstep(y0 - .05, y0 + .16, vY) : 1.); if (uSnowK > .05) t.a *= mix(1., smoothstep(.10, .38, vY), smoothstep(.05, .5, uSnowK)); } float kn = kenar(t.a, mix(.40, .52, smoothstep(10., 60., vD))); float D = length(vP), s; vec3 V = vP / D, c = mix(vC, max(vC, vec3(.200, .165, .088)), t.g * vB * .8) * (.30 + .86 * t.r); c = mix(vC * (vU.x < .75 ? vec3(.74, .78, .66) : vec3(.66, .66, .56)), c, smoothstep(.0, .42, vY)); c *= mix(1., .84, smoothstep(15., 60., vD)); c = mix(c, vec3(1.75, 1.35, .85) * dot(c, vec3(.3, .59, .11)), .85 * smoothstep(0., .5, uSnowK)); /* winter grass is straw */ float kk = smoothstep(0., .5, uSnowK); c = mix(c, vec3(.78, .82, .89), kk * max(1. - smoothstep(.10, .42, vY + (t.r - .5) * .3), .25 + .25 * smoothstep(.6, 1., vY))); vec3 a = c; float k = mix(vU.x < .75 ? .74 : .70, 1.10, smoothstep(0., .7, vY)); k = mix(k, 1., kk * .85); float al = mix(.22, 1., smoothstep(.03, .38, uSun.y)); c = lit(c, normalize(vN * vec3(al, 1., al) + uSun * .35 * al), vP, vP.y + uCY, golge(vP), s) * k; s *= al; float tr = max(dot(V, uSun), 0.); c += a * vec3(.9, 1., .4) * uSunC * s * (.06 + .32 * tr * tr * tr) * k * (1. - uOvc) * (1. - .7 * kk); finish(aerial(c, V, D, vP.y + uCY), kn); }`, Object.assign({}, UT, UM, HU, ZEM.UZ, GU, { uGH: { value: new THREE.Vector4() }, uR2: { value: new THREE.Vector2(15, 70) }, tOt: { value: T.ot } }), { side: THREE.DoubleSide, alphaToCoverage: true })); }
{ sg = keep(new THREE.InstancedBufferGeometry()); const ic = new THREE.IcosahedronGeometry(1, 0), rp = ic.attributes.position, f3 = v3(); for (let i = 0; i < rp.count; i++) { f3.fromBufferAttribute(rp, i); const k = .68 + .6 * hash(Math.round(f3.x * 50) + 9, Math.round(f3.y * 70 + f3.z * 900)); rp.setXYZ(i, f3.x * k * 1.2, f3.y * k * .62, f3.z * k); } ic.computeVertexNormals(); sg.setAttribute('position', rp); sg.setAttribute('normal', ic.attributes.normal); KS[1] = secici(sg, a, genis ? 3600 : 1800); }
s = new THREE.Mesh(sg, mat(`
attribute vec4 iO; varying vec3 vC, vN;
${FIELD}
void main(){ vec2 g = mod(iO.zy * uPer - uGW + 11., uPer) - uPer * .5; float d = length(g), sc = 1. - smoothstep(uOR * .6, uOR, d); gl_Position = vec4(0., 0., -9., 1.); vC = vN = vec3(0.); vP = vec3(0.); if (sc <= .02) return; vec4 B = yerB(g); float sd = (B.r * 255. - 128.) / 8., ro = B.g * 6. * uHt.x; if (sd < -.4 || B.b > .16 || (ro < 6. && B.g < .97)) return; vec2 bq = g - uUs.xy, bl = vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x))); if (uUs.w * step(abs(bl.x), uUs.z + 100.) * step(-60., bl.y) * step(bl.y, 720.) > .5) return;
vec3 Z = zem(g + (TX(tNoi, (g + uOW).yx / 256. + .3).rg - .5) * 2.5), R3 = TX(tReg, (g + uOG + 153600.) / 308000. + .5 / 385.).rgb; vec4 nC = TX(tNoi, (g + uOW) / 32. + .7), nA = TX(tNoi, (g + uOW) / 2048.); float need = max(max(Z.r * 1.2, smoothstep(.45, .7, nC.b) * .30 + .06), max(R3.g * .6, R3.r * .5)); if (Z.g > .75 || iO.x > need) return; if (length(g - uTuz.xy) < uTuz.z) return;
float S = (.018 + .10 * pow(iO.w, 5.) * (1. - Z.r * .6)) * sc, a = iO.w * 40.; vec3 q = position * S, n = normal; q = vec3(q.x * cos(a) - q.z * sin(a), q.y, q.x * sin(a) + q.z * cos(a)); n = vec3(n.x * cos(a) - n.z * sin(a), n.y, n.x * sin(a) + n.z * cos(a)); vC = mix(mix(vec3(.25, .235, .21), vec3(.36, .335, .29), nA.b), mix(vec3(.30, .175, .115), vec3(.38, .25, .165), nA.b), R3.g) * (.65 + .7 * fract(iO.w * 91.)); vN = n; vP = vec3(g.x, yerH(g) - uCY + S * .12, g.y) + q; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, `
varying vec3 vC, vN;
${LITG}
${GOL}
void main(){ float D = length(vP), s; vec3 c = lit(vC, normalize(vN), vP, vP.y + uCY, golge(vP), s); finish(aerial(c, vP / D, D, vP.y + uCY), 1.); }`, Object.assign({}, UT, UM, HU, ZEM.UZ, GU), {}));
for (const q of [m, s, o]) { q.frustumCulled = false; q.visible = false; q.renderOrder = 5; V.scene.add(q); }
},
update(agl, ex, ez) {
const on = agl < 45; m.visible = s.visible = o.visible = on; if (!on) { son.x = 1e9; return; }
const u = o.material.uniforms, a = [10, 12, 15, 19][kd], b = [34, 52, 72, 112][kd], R0 = [11, 17, 22, 28][kd], W = R0 * 2; u.uR2.value.set(a, b); u.uGH.value.set(mod(ex, a * 2), mod(ez, a * 2), mod(ex, b * 2), mod(ez, b * 2)); UM.uOR.value = R0; UM.uPer.value = W; UM.uGW.value.set(mod(ex, W), mod(ez, W));
const sehir = GEO.town(ex, ez) > .3, q = kd + (sehir ? 's' : ''); V.cam.getWorldDirection(cv);
if (son.q === q && son.f === V.cam.fov * V.cam.aspect && Math.abs(ex - son.x) + Math.abs(ez - son.z) < .8 && cv.x * son.dx + cv.y * son.dy + cv.z * son.dz > .9994) return;
Object.assign(son, { x: ex, z: ez, dx: cv.x, dy: cv.y, dz: cv.z, f: V.cam.fov * V.cam.aspect, q }); const S = dilim(), G = UM.uGW.value, H = u.uGH.value;
KS[0].sec([800, 2100, 7600, 17000][kd] * (sehir ? .35 : 1) | 0, (A, k, i, P) => { P[0] = mod(A[k] * W - G.x, W) - R0; P[1] = mod(A[k + 1] * W - G.y, W) - R0; P[2] = R0 + 1; }, S);
KS[1].sec([300, 700, 1800, 3600][kd], (A, k, i, P) => { P[0] = mod(A[k + 2] * W - G.x + 11, W) - R0; P[1] = mod(A[k + 1] * W - G.y + 11, W) - R0; P[2] = R0 + 1; }, S);
KS[2].sec([700, 3000, 16000, 60000][kd], (A, k, i, P) => { const uz = i % 5 >= 2, r = uz ? b : a; P[0] = mod(A[k + 1] * r * 2 - (uz ? H.z : H.x), r * 2) - r; P[1] = mod(A[k] * r * 2 - (uz ? H.w : H.y), r * 2) - r; P[2] = r + 1; }, S);
}, get n() { return m && m.visible ? g.instanceCount : 0; }
};
})();
const CAMI = (() => {
const YON = { x: 0, y: 0, z: 0, f: 0, ex: 1e9, ez: 0 }, yon = new THREE.Vector3(), bakis = (ex, ez) => { const c = V.cam; if (!c) return false; c.getWorldDirection(yon); if (yon.x * YON.x + yon.y * YON.y + yon.z * YON.z > .9945 && Math.abs(c.fov - YON.f) < 3 && Math.abs(ex - YON.ex) + Math.abs(ez - YON.ez) < 40) return false; YON.ex = ex; YON.ez = ez; YON.x = yon.x; YON.y = yon.y; YON.z = yon.z; YON.f = c.fov; YON.c = Math.cos(Math.min(PI, Math.atan(Math.tan(c.fov * PI / 360) * Math.hypot(1, c.aspect || 1)) + .24)); return true; };
const gorur = (c, d, ex, ey, ez) => { if (d < 160) return true; const x = c[0] - ex, y = c[1] - ey, z = c[2] - ez; return (x * YON.x + y * YON.y + z * YON.z) / Math.sqrt(x * x + y * y + z * z) > YON.c; };
const N = 48, a = [new Float32Array(N * 4), new Float32Array(N * 4), new Float32Array(N * 4)], M = []; let lx = 1e9, lz = 0, list = [], act = [], lt = 1e9; const UK = { uAn: { value: v3() }, uNight: SEH.gece, uSnowK: UT.uSnowY, uPix: UT.uPix };
function kit(L = 0) { const P2 = [], N2 = [], C = [], I = []; return { P2, N2, C, I,
don(cx, cz, pr, n, col, gl = 0, tw = 0) { if (L && n > 4) { n = Math.max(5, n * .45 | 0); if (pr.length > 6) pr = [pr[0], pr[2], pr[4], pr[6]]; } const o = P2.length / 3; for (let j = 0; j < pr.length; j++) { const p = pr[Math.max(0, j - 1)], q = pr[Math.min(pr.length - 1, j + 1)], dy = q[1] - p[1], dr = q[0] - p[0], l = Math.hypot(dy, dr) || 1; for (let i = 0; i <= n; i++) { const t = i / n * 2 * PI + tw; P2.push(cx + Math.cos(t) * pr[j][0], pr[j][1], cz + Math.sin(t) * pr[j][0]); N2.push(Math.cos(t) * dy / l, -dr / l, Math.sin(t) * dy / l); C.push(...col, gl); } } for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < n; i++) { const k = o + j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } },
kut(x, y, z, w, h, d, col, gl = 0) { for (const [n, u, v] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]]]) { const o = P2.length / 3; for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const f = i => n[i] + u[i] * s + v[i] * t; P2.push(x + f(0) * w / 2, y + h / 2 + f(1) * h / 2, z + f(2) * d / 2); N2.push(...n); C.push(...col, gl); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } } }; }
const TAS = [.46, .42, .35], KUR = [.150, .172, .190], KOY = [.05, .055, .065], ALT = [.55, .36, .08];
const kub = (r, y, k = .92) => { const p = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * PI / 2; p.push([Math.cos(t) * r, y + Math.sin(t) * r * k]); } return p; };
function cami(L) { const k = kit(L); k.kut(0, -2, 0, 24, 11, 24, TAS); k.kut(0, 9, 0, 19, 3, 19, TAS); k.don(0, 0, [[9, 12], [9, 14.2]], 16, TAS, .0); k.don(0, 0, kub(9.1, 14.2), 20, KUR); k.don(0, 0, [[.35, 22.4], [.5, 23.2], [.12, 24], [.12, 25.4]], 5, ALT);
for (const s of [-1, 1]) for (const t of [-1, 1]) { k.don(s * 9.2, t * 9.2, [[2.6, 8.5], [2.6, 9.7]], 10, TAS); k.don(s * 9.2, t * 9.2, kub(2.7, 9.7), 10, KUR); } for (const [x, z] of [[0, 11], [0, -11], [11, 0], [-11, 0]]) k.don(x * .55, z * .55, kub(6, 11.2, .8), 14, KUR);
if (!L) for (let i = -2; i < 3; i++) { k.don(i * 4.6, 15, kub(2.1, 6), 10, KUR); k.don(i * 4.6 - 2.3, 17.2, [[.32, 0], [.32, 4.4]], 6, TAS); } k.kut(0, 4.4, 15, 24, 1.7, 5.4, TAS); if (!L) for (let w = 0; w < 2; w++) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { k.kut(s * 12.02, 2 + w * 3.8, -8.6 + i * 4.3, .12, 2.3, 1.2, KOY, .8); k.kut(-8.6 + i * 4.3, 2 + w * 3.8, s * 12.02, 1.2, 2.3, .12, KOY, .8); }
for (const s of [-1, 1]) { const x = s * 13.4, z = 12.6; k.kut(x, -2, z, 3.6, 12, 3.6, TAS); k.don(x, z, [[1.7, 9.5], [1.25, 13], [1.18, 28], [2.1, 30], [2.1, 31.2]], 12, TAS); k.don(x, z, [[2.15, 30.1], [2.15, 30.7]], 12, [.55, .55, .5], 2.2); k.don(x, z, [[2.1, 31.2], [.95, 31.3], [.9, 39], [1.2, 39.4]], 12, TAS); k.don(x, z, [[1.35, 39.4], [.08, 47.5], [.05, 49.4]], 12, KUR); }
k.kut(0, -2, 27, 30, 2.5, .5, TAS); k.kut(15, -2, 20, .5, 2.5, 14, TAS); k.kut(-15, -2, 20, .5, 2.5, 14, TAS); return k; }
function kule() { const k = kit(), T2 = [.36, .27, .22], C2 = [.11, .16, .14]; k.kut(0, -2, 0, 7, 24, 7, T2); k.kut(0, 21.6, 0, 7.8, .8, 7.8, [.45, .43, .38]); k.kut(0, 22.4, 0, 6.4, 5, 6.4, T2); for (const s of [-1, 1]) { k.kut(0, 17, s * 3.52, 3, 3, .1, [.6, .58, .5], 1.4); k.kut(s * 3.52, 17, 0, .1, 3, 3, [.6, .58, .5], 1.4); } k.don(0, 0, [[5.2, 27.4], [3, 31], [1.2, 38], [.05, 45]], 4, C2, 0, PI / 4); k.kut(10, -2, 0, 14, 9, 9, T2); k.don(10, 0, [[7, 7], [.1, 12]], 4, [.24, .11, .07], 0, PI / 4); return k; }
return {
init() {
[cami(0), kule(), cami(1)].forEach((k, i) => { const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(k.P2), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(k.N2), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(k.C), 4)); g.setIndex(k.I); g.setAttribute('iP', new THREE.InstancedBufferAttribute(a[i], 4)); g.attributes.iP.setUsage(THREE.DynamicDrawUsage);
const m = new THREE.Mesh(g, mat(`
attribute vec4 iP, aC; uniform vec3 uAn; varying vec3 vN; varying vec4 vC;
void main(){ float c = cos(iP.w), s = sin(iP.w); vec3 q = position; vec3 p = iP.xyz + uAn + vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); vN = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c); vC = aC; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform float uNight, uSnowK; varying vec3 vN; varying vec4 vC;
${LITG}
#if QL > 0
${GOL}
#endif
void main(){ float D = length(vP), s, g = 1.; vec3 V = vP / D, N = normalize(vN), a = vC.rgb; a = mix(a, vec3(.81, .85, .91), smoothstep(0., .7, uSnowK) * .92 * smoothstep(.35, .75, N.y));
#if QL > 0
g = golge(vP);
#endif
vec3 c = lit(a, N, vP, vP.y + uCY, g, s); vec3 r = reflect(V, N); r.y = abs(r.y); c += skyF(r) * .05 * pow(1. - max(dot(-V, N), 0.), 3.); c += uNight * (a * vec3(1., .74, .42) * .42 * (.4 + .6 * max(-N.y + .6, 0.)) + vC.a * mix(vec3(1., .74, .40), vec3(.75, 1., .82), step(1.5, vC.a)) * .55); finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({}, UT, UK, GU), { side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false; m.renderOrder = 7; V.scene.add(m); M.push(m); });
},
update(ex, ey, ez, agl) {
const RR = [2600, 5200, 9000][qual]; if (agl > RR * .9) { for (const m of M) m.visible = false; return; }
const git = Math.abs(ex - lx) + Math.abs(ez - lz) > 250; if (bakis(ex, ez) || git) { if (git) { lx = ex; lz = ez; } for (const t of git ? GEO.towns : []) { if (t.cami || Math.hypot(t.x - ex, t.z - ez) > RR + t.r) continue; SEH.hazirla(t); const L = t.cami = [], q = toGrid(t.x, t.z), i0 = Math.round(q[0] / SK.w), j0 = Math.round(q[1] / SK.d), n = Math.ceil(t.r / SK.d), dag = GEO.iklim(t.x, t.z) !== 'ova' && t.u !== 'vatan' ? 1 : 0; for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) { if (!park(i, j) || SEH.dolu(i, j) || hash(i + 11, j + 5) > (t.big > .6 ? .26 : t.big ? .5 : .9)) continue; const w = fromGrid((i + .5) * SK.w, (j + .5) * SK.d), x = w[0], z = w[1]; if (GEO.town(x, z) < .3 || GEO.road(x, z) < 26 || GEO.water(x, z) || t.big >= .7 && PLAN.ana(t, x, z) < 50) continue; L.push([x, GEO.h(x, z), z, dag, dag ? hash(i, j) * 6 : 2.7]); if (!t.big) break; } }
act.length = 0; for (const t of GEO.towns) if (t.cami) for (const c of t.cami) { const d = Math.hypot(c[0] - ex, c[2] - ez); if (d < RR && gorur(c, d, ex, ey, ez)) act.push([d, c]); } act.sort((p, q) => p[0] - q[0]); const n = [0, 0, 0], yk = [500, 800, 1600][qual], NN = [2, 5, 12][qual]; for (const [d, c] of act) { const k = c[3] ? 1 : d < yk && n[0] < NN ? 0 : 2, i = n[k]; if (i >= [20, 30, N][qual]) continue; const b = a[k]; b[i * 4] = c[0] - lx; b[i * 4 + 1] = c[1]; b[i * 4 + 2] = c[2] - lz; b[i * 4 + 3] = c[4]; n[k]++; } M.forEach((m, k) => { m.geometry.instanceCount = n[k]; m.geometry.attributes.iP.needsUpdate = true; }); }
UK.uAn.value.set(lx - ex, -ey, lz - ez); M.forEach(m => { m.visible = m.geometry.instanceCount > 0; });
}
};
})();
const CAR = (() => {
const TOP = 1400, MQ = [180, 260, 860, TOP], a = new Float32Array(TOP * 8), ib = new THREE.InstancedInterleavedBuffer(a, 8, 1); let MAX = TOP, m = null, g = null, mg = null, gg = null, SG = null, near = [], saat = 700, dur = 0, siren = false, tl = 9, lx = 1e9, lz = 0, n = 0, yx = 1e9, yz = 0; const yk = []; const R0 = [1500, 2600, 4200, 6400];
const inUs = (x, z) => { const b = BASE.cur; if (!b) return false; x -= b.x; z -= b.z; const s = Math.sin(b.hdg * D2R), c = -Math.cos(b.hdg * D2R); return Math.abs(x * s + z * c) < b.len / 2 + 640 && Math.abs(z * s - x * c - 250) < 540; };
const FARB = [.52, .53, .54, .62, .62, .60, .05, .05, .06, .30, .04, .03, .05, .10, .22, .20, .21, .22, .42, .38, .30, .10, .16, .11];
const PK = [], SY = []; let px0 = 1e9, pz0 = 0, BT = false;
const koy = (x, z, dx, dz, k, h) => { if (n >= MAX) return; const o = n++ * 8, f = ((h * 9173) | 0) % 8 * 3; a[o] = x; a[o + 1] = z; a[o + 2] = k; a[o + 3] = FARB[f + 2]; a[o + 4] = dx; a[o + 5] = dz; a[o + 6] = FARB[f]; a[o + 7] = FARB[f + 1]; };
const ic = (yon, s, u) => { const j = Math.floor(u / (yon ? SK.d : SK.w)); if (BT && PLAN.yok(yon, s, j)) return true; return yon ? SEH.dolu(s - 1, j) && SEH.dolu(s, j) : SEH.dolu(j, s - 1) && SEH.dolu(j, s); };                    // a street that would run through a big site
const nokta = (yon, s, u, e) => { if (yon) fromGrid(s * SK.w + e, u); else fromGrid(u, s * SK.d + e); return g2; };
function sehir(ex, ez, t) {
if (Math.abs(ex - px0) + Math.abs(ez - pz0) > 45) { px0 = ex; pz0 = ez; PK.length = SY.length = 0; BT = !!PLAN.kent(ex, ez); if (GEO.town(ex, ez) > .08 || GEO.town(ex + 150, ez) > .14 || GEO.town(ex - 150, ez) > .14 || GEO.town(ex, ez + 150) > .14 || GEO.town(ex, ez - 150) > .14) { const RR = qual > 1 ? 330 : 230; toGrid(ex, ez); const gu = g2[0], gv = g2[1];
for (let yon = 0; yon < 2; yon++) { const w = yon ? SK.w : SK.d, c = yon ? gu : gv, u0 = yon ? gv : gu, w2 = yon ? SK.d : SK.w; for (let s = Math.ceil((c - RR) / w); s * w < c + RR; s++) { if (yon ? mod(s, 5) === 0 : BT && mod(s, 6) === 0) { SY.push([yon, s, u0, 2.6], [yon, s, u0, 5.9]); continue; } SY.push([yon, s, u0, 1.25]); for (let j = Math.floor((u0 - RR) / 6.2); j * 6.2 < u0 + RR; j++) for (let e = -1; e < 2; e += 2) { const h = hash(j * 2 + (e > 0 ? 1 : 0), s * 2 + yon + 977); if (h > .30) continue; const u = j * 6.2, q = mod(u, w2); if (q < 13 || q > w2 - 13 || ic(yon, s, u)) continue; nokta(yon, s, u, e * 3.15); const x = g2[0], z = g2[1]; const tw = GEO.town(x, z); if (tw < .17 || tw < .4 && GEO.road(x, z) < 12 || GEO.water(x, z)) continue; nokta(yon, s, u + 1, e * 3.15); const dx = g2[0] - x, dz = g2[1] - z, l = Math.hypot(dx, dz) || 1, i = h < .15 ? 1 : -1; PK.push(x, z, dx / l * i, dz / l * i, h / .30, h < .010 ? 1 : h < .055 ? 3 : 0); } } } } }
for (let i = 0; i < PK.length && n < MAX; i += 6) if (!mevziMi(PK[i], PK[i + 1], 22)) koy(PK[i] - ex, PK[i + 1] - ez, PK[i + 2], PK[i + 3], PK[i + 5], PK[i + 4]);
for (const y of SY) for (let e = -1; e < 2; e += 2) { const cd = y[3] > 2, v = (cd ? 12 : 7.5) + hash(y[1], 5 + y[3]) * 4, SP = cd ? 34 : 88, off = -t * v * e, j0 = Math.ceil((y[2] - 250 - off) / SP), j1 = Math.floor((y[2] + 250 - off) / SP), yo = y[3] * e * (y[0] ? 1 : -1); for (let j = j0; j <= j1 && n < MAX; j++) { const h = hash(j, y[1] * 4 + y[0] * 2 + (e > 0 ? 1 : 0) + 55 + y[3] * 10); if (h > .60) continue; const u = j * SP + off + h * SP * .5; if (ic(y[0], y[1], u)) continue; nokta(y[0], y[1], u, yo); const x = g2[0], z = g2[1]; if (GEO.town(x, z) < .17 || GEO.water(x, z) || mevziMi(x, z, 22)) continue; nokta(y[0], y[1], u - e, yo); const dx = g2[0] - x, dz = g2[1] - z, l = Math.hypot(dx, dz) || 1; koy(x - ex, z - ez, dx / l, dz / l, h < .03 ? 1 : h < .10 ? 3 : h < (cd ? .17 : .12) ? 4 : 0, h / .60); } }
}
return {
get n() { return n; }, get dur() { return dur; },
init() {
if (typeof BUS !== 'undefined' && BUS.on) BUS.on('siren', d => { siren = !!(d && d.on); });
SG = []; let id = 0; for (const q of GEO.roads) { let s = 0; id++; for (let i = 0; i < q.length - 1; i++) { const p = q[i], e = q[i + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]); if (l < 1) continue; SG.push({ x: p[0], z: p[1], dx: (e[0] - p[0]) / l, dz: (e[1] - p[1]) / l, l, s, id }); s += l; } }
const p = [], nn = [], ix = [], q4 = (A, B, C, D, k) => { const o = p.length / 4, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...w) || 1; for (const e of [A, B, C, D]) { p.push(...e, k); nn.push(w[0] / l, w[1] / l, w[2] / l); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); };
const loft = (S, k) => { for (let i = 0; i < S.length - 1; i++) { const [z, y0, y1, w0, w1] = S[i], [z2, a0, a1, v0, v1] = S[i + 1]; q4([-w1, y1, z], [-v1, a1, z2], [v1, a1, z2], [w1, y1, z], k); q4([w0, y0, z], [w1, y1, z], [v1, a1, z2], [v0, a0, z2], k); q4([-w0, y0, z], [-v0, a0, z2], [-v1, a1, z2], [-w1, y1, z], k); } const f = S[0], b = S[S.length - 1]; q4([-f[3], f[1], f[0]], [-f[4], f[2], f[0]], [f[4], f[2], f[0]], [f[3], f[1], f[0]], k); q4([-b[3], b[1], b[0]], [b[3], b[1], b[0]], [b[4], b[2], b[0]], [-b[4], b[2], b[0]], k); };
const bx = (x, y0, y1, z0, z1, k) => loft([[z0, y0, y1, x, x], [z1, y0, y1, x, x]], k);
loft([[-.5, .20, .46, .45, .42], [-.47, .12, .54, .49, .46], [-.20, .12, .62, .5, .47], [.32, .12, .64, .5, .47], [.47, .13, .61, .49, .45], [.5, .22, .52, .46, .43]], 0); loft([[-.24, .61, .612, .44, .44], [-.05, .61, 1, .46, .36], [.20, .61, 1, .46, .36], [.40, .61, .615, .44, .43]], 1); bx(.47, 0, .42, -.40, -.24, 2); bx(.47, 0, .42, .24, .40, 2);
g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3)); g.setIndex(ix); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iD', new THREE.InterleavedBufferAttribute(ib, 4, 4));
m = new THREE.Mesh(g, mat(`
attribute vec4 position4, iP, iD; uniform float uCY, uPix, uNight; varying vec3 vN, vC, vO, vG; varying float vK, vL, vA;
${YERH}
void main(){ float k = iP.z, c = fract(iP.w), D0 = length(vec3(iP.x, 0., iP.y)), cab = position4.w; bool van = k > 2.5 && k < 3.5, bus = k > 3.5, dir = k > 1.5 && k < 2.5; vec3 s = k < .5 ? vec3(1.85, 1.5, 4.3) : k < 1.5 ? vec3(2.5, 3.3, 9.5) : van ? vec3(1.95, 2.15, 5.1) : bus ? vec3(2.5, 3.15, 11.8) : vec3(.26, 9., .26); vec3 q = position4.xyz; vO = q; vK = k; vA = cab;
if (cab > 1.5) { if (dir || D0 * uPix > .10) { gl_Position = vec4(0., 0., -9., 1.); return; } vO = vec3(q.x, q.y / .42, (abs(q.z) - .32) / .08); float uz = k > .5 ? .5 : 1.; q.y *= k < .5 ? 1. : k < 1.5 ? .72 : van ? .74 : .70; q.z = sign(q.z) * ((k > .5 ? .33 : .32) + (abs(q.z) - .32) * (van ? .85 : uz)); if (bus) q.x *= 1.02; }
else if (k > .5 && !dir) { bool ust = q.y > .8; if (k < 1.5) q = cab > .5 ? vec3(sign(q.x) * .45, ust ? .70 : .12, q.z < .1 ? (ust ? -.48 : -.5) : -.27) : vec3(sign(q.x) * .5, q.y > .4 ? 1. : .20, q.z < 0. ? -.24 : .5); else if (van) q = cab > .5 ? vec3(sign(q.x) * (ust ? .44 : .48), ust ? 1. : .50, q.z < .1 ? (ust ? -.24 : -.42) : .495) : vec3(q.x, q.y * .82, q.z); else q = cab > .5 ? vec3(sign(q.x) * (ust ? .47 : .5), ust ? 1. : .34, sign(q.z - .1) * (ust ? .49 : .5)) : vec3(sign(q.x) * .5, q.y > .4 ? .36 : .10, sign(q.z) * .5); vO.z = q.z; vO.y = q.y; }
if (dir) q = cab > .5 ? vec3(q.x * 8.5, .90 + q.y * .03, q.z * .8) : vec3(q.x, q.y * 1.66, q.z); q *= s;
if (!dir) q *= max(1., D0 * uPix * mix(.35, .6, uNight)); vec2 d = iD.xy; vec3 p = vec3(iP.x, 0., iP.y); p.y = yerH(p.xz) - uCY + .08 + D0 * .0008; p += vec3(-d.y * q.x - d.x * q.z, q.y, d.x * q.x - d.y * q.z); vG = normal; vec3 yv = normal;
if (!dir && cab < 1.5) yv = normalize(mix(normal, normalize(vec3(vO.x * 1.5, (vO.y - .30) * (cab > .5 ? 1.5 : 1.1) + .12, vO.z * .9)), k < .5 ? .52 : .20)); /* sheet metal is never flat: the light bends round the body */
vN = vec3(-d.y * yv.x - d.x * yv.z, yv.y, d.x * yv.x - d.y * yv.z); vC = vec3(iD.z, iD.w, c); vL = !dir && cab < .5 ? normal.z : 0.; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`.replace(/position4/g, 'pos4'), `
uniform float uNight, uPix; varying vec3 vN, vC, vO, vG; varying float vK, vL, vA;
${LITG}
void main(){ float D = length(vP), s, yk = 1. - smoothstep(.015, .05, D * uPix), K = floor(vK + .5), A = floor(vA + .5); vec3 V = vP / D, N = normalize(vN);
float tek = length(vec2(vO.z, vO.y * 2. - 1.)); if (A > 1.5 && (abs(vO.x) < .345 || abs(vG.y) < .5 && abs(vO.x) > .465 && tek > 1.)) discard; /* two wheels, no roller: one sees through under the car */ vec3 a = K > 1.5 && K < 2.5 ? vec3(.21, .17, .13) : vC; float cm = 0.; if (K == 4.) a = fract(vC.r * 9.) < .5 ? vec3(.55, .56, .55) : vec3(.42, .06, .04); if (K == 1.) a = A > .5 ? vC : mix(vec3(.50, .49, .46), vC, .25) * (1. - .22 * yk * step(.88, abs(fract(vO.z * 9.) - .5) * 2.));
if (A > 1.5) a = tek < .52 && abs(vO.x) > .465 ? vec3(.26) * (.6 + .4 * step(.5, fract(atan(vO.z, vO.y * 2. - 1.) * .9549))) : vec3(.014);
else if (A > .5 && (K < .5 || K > .5 && K != 2.)) { bool tav = vG.y > .93; if (K < .5) cm = tav ? 0. : 1. - yk * step(.93, max(fract(vO.z * 3.4 + .18), abs(vG.x) > .5 && vO.y > .94 ? 1. : 0.)); else if (K == 3.) cm = tav ? 0. : (abs(vG.x) > .5 ? step(vO.z, -.04) * step(.62, vO.y) * step(vO.y, .92) * step(abs(vO.z + .17), .12) : step(.60, vO.y) * step(vO.y, .93)); else if (K == 4.) cm = tav ? 0. : step(.46, vO.y) * step(vO.y, .88) * (abs(vG.x) > .5 ? 1. - yk * step(.93, fract(vO.z * 9.)) : 1.); else cm = tav ? 0. : step(.42, vO.y) * step(vO.y, .64) * (abs(vG.x) > .5 ? step(abs(vO.z + .40), .06) : step(vG.z, 0.)); }
a = mix(a, vec3(.016, .020, .024), cm); if (A < .5 && yk > 0. && K != 2.) { a *= 1. - .6 * yk * step(vO.y, .17); a *= 1. - .35 * yk * (1. - smoothstep(.0, .006, abs(abs(vO.z - .06) - .16))) * step(.5, abs(vG.x)) * step(K, .5); if (vL < -.5) a = mix(a, abs(vO.x) < .28 && abs(vO.y - .30) < .07 ? vec3(.02) : a, yk); if (abs(vL) > .5) a = mix(a, vL < 0. ? vec3(.75) : vec3(.40, .02, .02), yk * step(length((vec2(abs(vO.x), vO.y) - vec2(.36, .40)) * vec2(.7, 1.)), .055)); a = mix(a, vec3(.7), yk * step(abs(vO.x), .13) * step(abs(vO.y - .25), .035) * step(.5, abs(vL))); }
if (yk > 0. && K != 2. && A < 1.5) { float yan = step(.5, abs(vG.x));
if (A < .5 && K < .5) { float tk = length(vec2((abs(vO.z) - .32) * 4.3, (vO.y - .20) * 1.5)); a = mix(a, vec3(.010), yk * yan * step(tk, .43)); a *= 1. + .5 * yk * yan * (smoothstep(.43, .45, tk) - smoothstep(.47, .50, tk)); a *= 1. + yan * yk * (.22 * smoothstep(.022, .0, abs(vO.y - .52)) - .25 * smoothstep(.03, .0, abs(vO.y - .485))); a = mix(a, vec3(.03), yk * yan * step(abs(vO.y - .545), .014) * step(abs(abs(vO.z - .02) - .06), .022)); a = mix(a, vec3(.045), yk * step(vO.y, .20) * step(.5, abs(vL))); }
if (A > .5 && K < .5) a = mix(a, vec3(.012), yk * (1. - cm) * step(vO.y, .95) * .85); /* dark frames round the panes */
if (cm > .5) a = mix(a, vec3(.05, .048, .045), yk * .7 * step(vO.y, K < .5 ? .76 : .60) * step(.35, fract(vO.z * 3.4 + .55))); }
vec3 c = lit(a, N, vP, vP.y + uCY, 1., s); if (K < 1.5 || K > 2.5) { vec3 r = reflect(V, N); float up = r.y; r.y = abs(r.y); float fr = pow(1. - max(dot(-V, N), 0.), 4.); vec3 gk = skyF(r); gk = mix(gk, vec3(dot(gk, vec3(.3, .55, .15))), .45); c += gk * mix(.35, 1., step(0., up)) * (A > 1.5 ? .01 : mix(.05 + .35 * fr, .16 + .6 * fr, cm)); c += uSunC * pow(max(dot(vec3(r.x, up, r.z), uSun), 0.), 180.) * (A < 1.5 ? 2.2 : 0.) * (1. - uOvc); if (cm > .5 && K == 4.) c += uNight * vec3(1., .85, .6) * .30; } c = aerial(c, V, D, vP.y + uCY);
float f = 1. + min(D * uPix * 1.5, 4.); f *= mix(1., 1.6 * (1. - smoothstep(.05, .085, length((vec2(abs(vO.x), vO.y) - vec2(.36, .40)) * vec2(1., .9)))), yk); c += uNight * step(A, .5) * (vL < -.5 ? vec3(1.6, 1.45, 1.1) * f : vL > .5 ? vec3(1.1, .06, .03) * f * .6 : vec3(0.)) * exp(-D * (uHz.x + uHz.z)); finish(c, 1.); }`, Object.assign({ uPix: UT.uPix, uNight: UT.uGecY, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, HU), { side: THREE.DoubleSide })); g.setAttribute('pos4', g.attributes.position); m.frustumCulled = false; m.visible = false; m.renderOrder = 10; V.scene.add(m);
gg = keep(new THREE.InstancedBufferGeometry()); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); gg.setIndex([0, 1, 2, 0, 2, 3]); gg.setAttribute('iP', g.attributes.iP); gg.setAttribute('iD', g.attributes.iD);
mg = new THREE.Mesh(gg, mat(`
attribute vec4 iP, iD; uniform float uCY, uPix; uniform vec3 uSun; uniform vec2 uSunH; varying vec2 vQ, vH, vS; varying float vA;
${YERH}
void main(){ float k = iP.z, D = length(vec3(iP.x, 0., iP.y)); vA = 1. - smoothstep(.10, .22, D * uPix); if (k > 1.5 && k < 2.5 || vA <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; }
vec3 s = k < .5 ? vec3(1.85, 1.35, 4.3) : k < 1.5 ? vec3(2.5, 3.1, 9.5) : k < 3.5 ? vec3(1.95, 2.0, 5.1) : vec3(2.5, 3.0, 11.8); vec2 d = iD.xy, h = s.xz * .5, l = -uSunH * min(s.y * length(uSun.xz) / max(uSun.y, .08), 7.);
vS = vec2(-l.x * d.y + l.y * d.x, -l.x * d.x - l.y * d.y); vH = h; vec2 q = position.xz * (h + .55) + (step(0., position.xz * vS)) * vS; vQ = q;
vec3 p = vec3(iP.x - d.y * q.x - d.x * q.y, 0., iP.y + d.x * q.x - d.y * q.y); p.y = yerH(p.xz) - uCY + .035 + D * .0010; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
varying vec2 vQ, vH, vS; varying float vA;
${LITG}
float kutu(vec2 q, vec2 h, float r){ vec2 e = abs(q) - h + r; return length(max(e, 0.)) + min(max(e.x, e.y), 0.) - r; }
void main(){ float D = length(vP), y = vP.y + uCY, oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)), a = kutu(vQ, vH, .35), alt = 1. - smoothstep(-.42, .50, a), g = 1.;
for (int i = 0; i < 6; i++) { float t = float(i) / 5., e = kutu(vQ - vS * t, vH * (1. - .12 * t), .30); g = min(g, smoothstep(-.03 - .10 * t, .05 + .16 * t, e)); }
float gn = (1. - g) * .62 * cloudSh(vec3(vP.x, y, vP.z)) * (1. - oc) * smoothstep(.03, .12, uSun.y); gl_FragColor = vec4(0., 0., 0., vA * (1. - (1. - gn) * (1. - alt * alt * .80)) * exp(-D * (uHz.x + uHz.z)) * (1. - uIn * 40.)); }`, Object.assign({ uPix: UT.uPix, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, HU), { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, side: THREE.DoubleSide })); mg.frustumCulled = false; mg.visible = false; mg.renderOrder = 43; V.scene.add(mg);
},
update(ex, ey, ez, agl) {
const R = R0[kd]; if (!SG || agl > R * .8) { m.visible = mg.visible = false; n = 0; return; } tl++; if (tl > 90 || Math.abs(ex - lx) + Math.abs(ez - lz) > 350) { tl = 0; lx = ex; lz = ez; near.length = 0; for (const s of SG) { const x = s.x + s.dx * s.l * .5 - ex, z = s.z + s.dz * s.l * .5 - ez, q = R + s.l * .5 + 350; if (x * x + z * z < q * q) near.push(s); } }
if (qual && (Math.abs(ex - yx) + Math.abs(ez - yz) > 12 || !tl)) { yx = ex; yz = ez; yk.length = 0; for (const s of near) { const x = ex - s.x, z = ez - s.z, u = clamp(x * s.dx + z * s.dz, 0, s.l), d = Math.hypot(x - s.dx * u, z - s.dz * u); if (d > 420) continue; let i = yk.length; while (i > 0 && yk[i - 1].yd > d) i--; if (i < 6) { s.yd = d; yk.splice(i, 0, s); if (yk.length > 6) yk.length = 6; } } }
if (qual) for (let i = 0; i < 6; i++) { const s = yk[i], v = UT.uYol.value[i]; if (s) { v.set(s.x - ex, s.z - ez, s.dx, s.dz); UT.uYl.value[i].set(s.l, s.s); } else v.set(1e6, 0, 1, 0); }
MAX = MQ[kd]; n = 0; { const d = st.clk - (this.c0 || st.clk); this.c0 = st.clk; dur = approach(dur, siren ? 1 : 0, Math.max(0, d) / (siren ? 3.5 : 6)); saat += Math.max(0, Math.min(d, .5)) * (1 - dur) * (1 - dur * .3); } const kn = 2.2 + 1.5 * dur * dur, t = saat, SP = 95, R2 = R * R, KA = typeof MEVZI !== 'undefined' && MEVZI.kol ? MEVZI.kol.flatMap(k => k.arac) : [], kolda = (x, z) => { for (const e of KA) if (Math.abs(e.x - x) + Math.abs(e.z - z) < 17) return true; return false; }; /* no car drives through a lorry of the supply column */ if (qual && agl < 420) sehir(ex, ez, t); for (const s of near) {
for (let di = -1; di < 2 && n < MAX - 8; di += 2) { const v = di * (18 + (s.id % 3) * 3), off = t * v, j0 = Math.ceil((s.s - off) / SP), j1 = Math.floor((s.s + s.l - off) / SP); for (let j = j0; j <= j1 && n < MAX; j++) { const h = hash(j, s.id * 2 + (di > 0 ? 1 : 0)); if (h > .42) continue; const u = j * SP + off - s.s, x = s.x + s.dx * u - s.dz * di * kn - ex, z = s.z + s.dz * u + s.dx * di * kn - ez; if (x * x + z * z > R2 || inUs(x + ex, z + ez) || GEO.town(x + ex, z + ez) > .4 || KA.length && kolda(x + ex, z + ez)) continue; const o = n++ * 8, f = ((h * 9173) | 0) % 8 * 3; a[o] = x; a[o + 1] = z; a[o + 2] = h < .09 ? 1 : 0; a[o + 3] = FARB[f + 2]; a[o + 4] = s.dx * di; a[o + 5] = s.dz * di; a[o + 6] = FARB[f]; a[o + 7] = FARB[f + 1]; } }
if (agl < 700) for (let u = 48 - s.s % 48; u < s.l && n < MAX; u += 48) { const x = s.x + s.dx * u - s.dz * 10.5 - ex, z = s.z + s.dz * u + s.dx * 10.5 - ez; if (x * x + z * z > 8.1e5 || inUs(x + ex, z + ez) || ZEM.saha(x + ex, z + ez, 3)) continue; const o = n++ * 8; a[o] = x; a[o + 1] = z; a[o + 2] = 2; a[o + 3] = 0; a[o + 4] = s.dx; a[o + 5] = s.dz; a[o + 6] = 0; a[o + 7] = 0; }
}
m.visible = n > 0; mg.visible = n > 0 && qual > 0 && agl < 260; gg.instanceCount = n; if (n) { g.instanceCount = n; ib.updateRange.count = n * 8; ib.needsUpdate = true; }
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
float al = max(max(max(rw, tx), max(ap, sh)), max(yd, yr)), ku = 0.; if (al < .01) discard; { float f = clamp(floor((l.x - 572.5) / 95.), 0., 5.); ku = box(l, vec2(620. + f * 95., 331.5 + mod(f, 2.) * 70.), vec2(10.8, 15.)); } float pz = px / max(abs(V.y), .003); vec4 n1 = texture2D(tNoi, l / 260.), n2 = texture2D(tNoi, l.yx / 37.), n3 = px < 1. ? texture2D(tNoi, l / 5.) : vec4(.5); n1 = mix(n1, vec4(.5), .8 * smoothstep(10., 50., pz)); n2 = mix(n2, vec4(.5), .9 * smoothstep(1.5, 9., pz)); n3 = mix(n3, vec4(.5), smoothstep(.2, 1.4, pz)); float cr = core * (1. - 0.);
{ vec4 b = texture2D(tNoi, l / 11.); float gr = 1. - smoothstep(.0, 1.6, W + 6.6 - a.y - (b.a + b.r - 1.) * 3.2); if (tx < .5 && ap < .5 && yd < .5) al *= 1. - gr * step(a.x, L + 5.) * step(W + 2.5, a.y) * step(.5, rw) * .85; }
vec3 asph = vec3(.106, .102, .095), conc = vec3(.225, .212, .188); vec3 c = mix(mix(conc, vec3(.34, .29, .21), uDes * .6), asph, max(max(rw, tx * .82), yr * .7 * (1. - yd))); c *= .78 + .30 * n1.a + .20 * n2.a + (n3.a - .5) * .4; float jt = min(abs(mod(l.x, 7.5) - 3.75), abs(mod(l.y, 7.5) - 3.75)); c *= 1. - .35 * (1. - rw) * (1. - smoothstep(.05, .05 + aa, 3.75 - max(abs(mod(l.x, 7.5) - 3.75), abs(mod(l.y, 7.5) - 3.75)))) * (1. - smoothstep(.2, 1.2, px));
{ float fa = max(max(rw, tx), yr) * (1. - ap) * (1. - yd), near = 1. - smoothstep(.25, 1.6, px), ln = floor(l.y / 5.); vec2 pc = floor(vec2(l.x / 46. + ln * .37, l.y / 15.)); float h = fract(sin(dot(pc, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(h * 57.3);
c *= 1. + fa * (.10 * (fract(sin(ln * 91.7) * 437.5) - .5) + (h > .86 ? -.26 : h < .10 ? .16 : 0.) + .10 * (n1.b - .5));
c *= 1. - .30 * fa * near * (1. - smoothstep(.03, .03 + aa, abs(mod(l.y + 2.5, 5.) - 2.5) )) ;
if (px < .5) { float k = abs(texture2D(tNoi, l / 23.).b - .5) + abs(texture2D(tNoi, l.yx / 9.).a - .5) * .25; c *= 1. - .55 * fa * smoothstep(.35, .7, n1.g + .2 * h2) * (1. - smoothstep(.004, .012 + px * .05, k)) * (1. - smoothstep(.15, .5, px)); }
float sl = (1. - fa), sx = fract(sin(dot(floor((l + 3.75) / 7.5), vec2(41.3, 17.9))) * 9437.1); c *= 1. + sl * ((sx - .5) * .20 + (sx > .93 ? -.20 : 0.)) * (1. - smoothstep(1., 5., px));
float st = smoothstep(.52, .72, n1.b * .55 + n1.a * .35 + n2.a * .15) * max(ap, yd); c *= 1. - .30 * st; c *= 1. - .16 * max(ap, yd) * (1. - smoothstep(.10, .10 + aa, 7.5 - max(abs(mod(l.x, 15.) - 7.5), abs(mod(l.y, 15.) - 7.5)))) * (1. - smoothstep(1., 4., px)); c = mix(c, vec3(.150, .140, .100), (1. - sat(max(rw, tx) + yr)) * .55 * smoothstep(.45, .75, n2.a * .5 + n1.b * .5) * (1. - smoothstep(0., 26., min(470. - abs(l.x + 150.), 107. - abs(l.y - 392.))) ) * step(abs(l.x + 150.), 470.) * step(abs(l.y - 392.), 107.));
vec2 pk = vec2(mod(l.x + 551., 62.) - 31., l.y - 366.); c *= 1. - .55 * ap * exp(-dot(pk * vec2(1., .35), pk * vec2(1., .35)) / 9.) * (.5 + n2.g); }
float tz = L - a.x, rb = (tz < 400. ? exp(-pow((tz - 400.) / 170., 2.)) : exp(-pow((tz - 400.) / 420., 2.))) * exp(-pow(a.y / 8.5, 2.)); { float sk = texture2D(tNoi, vec2(l.x / 900., l.y / 7.)).a * .55 + texture2D(tNoi, vec2(l.x / 310. + .3, l.y / 2.6)).b * .45; rb = sat(rb * (.35 + 1.5 * smoothstep(.30, .72, sk))); } c = mix(c, vec3(.020, .019, .019), .80 * rb * core);
{ float g = 0.; for (int i = 0; i < 3; i++) { float f = float(i), ph = floor(l.x / 430. + f * .33), q = fract(sin(ph * 31.7 + f * 7.1) * 4375.5), y0 = (q - .5) * 22., u = fract(l.x / 430. + f * .33); float yy = l.y - y0 - (u - .5) * (q - .5) * 7.; g += (line(yy - 1.9, .17) + line(yy + 1.9, .17)) * smoothstep(.12, .2, u) * (1. - smoothstep(.45 + q * .3, .75 + q * .2, u)); } c *= 1. - .5 * min(g, 1.) * core;
vec2 tq = vec2(a.x - L * .36 + 46., l.y - 46.); float rr = length(tq), cv = (line(rr - 43.9, .22) + line(rr - 48.1, .22) + .5 * line(rr - 46., 2.6)) * step(0., tq.x) * step(tq.y, 0.); vec2 tq2 = vec2(a.x - L + 36. + 46., l.y - 46.); float r2 = length(tq2); cv += (line(r2 - 43.9, .22) + line(r2 - 48.1, .22) + .5 * line(r2 - 46., 2.6)) * step(0., tq2.x) * step(tq2.y, 0.); c *= 1. - .38 * min(cv, 1.) * max(core, tx);
float tk = (line(abs(l.y - 190.) - 2.1, .5) + .6 * line(l.y - 190., 1.2)); c *= 1. - .16 * tk * tx; }
float wm = 0., s = l.x < 0. ? 1. : -1.; vec2 e = vec2(tz, l.y * s);                    // e.x metres from the threshold inwards, e.y to the right of a landing pilot
wm = max(wm, line(a.y - W + .9, .45) * step(a.x, L)); if (tz > 78.) wm = max(wm, line(l.y, .45) * step(mod(tz - 78., 50.), 30.) * step(130., tz) );
{ float y = mod(a.y, W / 6.) / (W / 6.); wm = max(wm, step(6., tz) * step(tz, 36.) * step(.18, y) * step(y, .82) * step(a.y, W - 2.) * step(.12, a.y / W * 6.)); }
{ vec2 q = vec2(e.y / 9. + 1.1, (e.x - 46.) / 18.); vec4 N = l.x < 0. ? uNo.xyxy : uNo.zwzw; wm = max(wm, dig(vec2(q.x, q.y), N.x)); wm = max(wm, dig(vec2(q.x - 1.2, q.y), N.y)); }
wm = max(wm, box(vec2(tz, a.y), vec2(335., W * .42), vec2(25., W * .11)) ); for (int i = 0; i < 4; i++) { float f = float(i), x = f < .5 ? 160. : f < 1.5 ? 485. : f < 2.5 ? 635. : 785.; float nb = f < 1.5 ? 3. : f < 2.5 ? 2. : 1.; float y = (a.y - W * .30) / 3.; wm = max(wm, box(vec2(tz, 0.), vec2(x, 0.), vec2(11., 9.)) * step(0., y) * step(y, nb) * step(fract(y), .62)); }
if (uRw.z > .5) { // a piece of motorway: two times three lanes with a flush strip in the middle, painted for cars; only the numbers and the bars of the ends were added for pilots
float ed = smoothstep(150., 190., tz) , my = line(a.y - 1.9, .11), ln = (line(a.y - 5.65, .10) + line(a.y - 9.4, .10)) * step(mod(l.x, 18.), 6.), so = line(a.y - 13.15, .16); wm = mix(wm * step(tz, 70.) + step(60., e.x) * 0., 0., ed) + max(so, ln) * ed + box(vec2(tz, a.y), vec2(335., W * .42), vec2(25., W * .11)) * .8; wm = min(wm, 1.);
c = mix(c, vec3(.30, .29, .26) * (.8 + .3 * n2.a), core * ed * (1. - smoothstep(1.7, 1.7 + aa, a.y))); c = mix(c, vec3(.62, .43, .05), my * ed * core); c *= 1. + .22 * core * step(13.3, a.y); c *= 1. - .16 * core * exp(-pow((mod(a.y - 1.9, 3.75) - 1.9) / 1.1, 2.)) * step(1.9, a.y) * step(a.y, 13.); }
{ float wr = texture2D(tNoi, l / 2.7).a; wr = mix(.6, wr, 1. - smoothstep(.2, .9, px)); c = mix(c, vec3(.70, .69, .65) * (.72 + .4 * n2.a), wm * core * (.90 - .62 * rb) * (.62 + .38 * smoothstep(.22, .5, wr + n1.b * .25))); }
float yl = line(l.y - 190., .22) * step(a.x, L - 36.) ; yl = max(yl, line(a.x - (L - 36.), .22) * step(W, l.y) * step(l.y, 190.)); yl = max(yl, line(a.x - L * .36, .22) * step(W, l.y) * step(l.y, 190.)); yl = max(yl, max(line(l.x + 450., .22), line(l.x - 150., .22)) * step(190., l.y) * step(l.y, 330.)); yl = max(yl, line(l.y - 322., .22) * step(-600., l.x) * step(l.x, 300.)); yl = max(yl, line(l.y - 300., .18) * step(600., l.x) * step(l.x, 1140.)); yl = max(yl, (line(l.y - 72., .2) + line(l.y - 74., .2) + (line(l.y - 76., .2) + line(l.y - 78., .2)) * step(.5, fract(l.x / 1.8))) * tx * step(l.y, 90.));
{ float q = mod(l.x + 520. + 31., 62.) - 31.; yl = max(yl, line(q, .18) * step(-551., l.x) * step(l.x, 193.) * step(322., l.y) * step(l.y, 372.)); yl = max(yl, line(l.y - 372., .3) * step(abs(q), 5.) * step(-551., l.x) * step(l.x, 193.)); }
c = mix(c, vec3(.62, .43, .05), yl * (1. - core)); c = mix(c, vec3(.79, .83, .89), smoothstep(0., .7, uSnowK) * (1. - max(rw, tx)) * (1. - ku) * .84 * smoothstep(.50, .84, n1.b * .5 + n2.g * .5)); c *= 1. - .5 * uWet * (1. - .8 * ku); float q; vec3 alb = c; c = lit(c, vec3(0., 1., 0.), vP, vP.y + uCY, 1., q);
if (uLam > .01) { // light of the masts on the apron and of the lamps along the service road
float g = 0.; for (int i = 0; i < 6; i++) { float f = float(i); vec2 d = l - vec2(f < 4.5 ? -600. + f * 320. - step(2.5, f) * 40. + step(3.5, f) * 40. : 960., f < 3.5 ? 404. : 380.); d.y *= d.y > 0. ? 1.6 : .8; float s = dot(d, d); g += .8 * exp(-s / 9800.) + .7 * exp(-s / 1100.); }
vec2 r = vec2(mod(l.x, 90.) - 45., l.y - 530.); g += .8 * exp(-dot(r, r) / 420.) * step(-1070., l.x) * step(l.x, 1290.); c += alb * vec3(1., .74, .42) * g * uLam * (1. - .8 * rw) * .85; }
if (uWet > .02) { vec3 r = vec3(V.x, abs(V.y) + .02, V.z); c += uWet * (1. - .8 * ku) * .5 * pow(1. - abs(V.y), 4.) * skyF(normalize(r + vec3(n2.r - .5, 0., n2.g - .5) * .05)); }
finish(aerial(c, V, D, vP.y + uCY), al); }`, UB, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 })); m.frustumCulled = false; m.renderOrder = 40; m.visible = false; V.scene.add(m);
lg = keep(new THREE.BufferGeometry()); lamp = new THREE.Points(lg, mat(`
uniform vec3 uP; uniform vec2 uDir; uniform float uOn, uPx, uH; attribute vec4 aC; varying vec3 vC;
void main(){ vec3 l = position, p = uP + vec3(uDir.x * l.x - uDir.y * l.z, l.y, uDir.y * l.x + uDir.x * l.z); float D = length(p), k = floor(aC.w / 10.), s = mod(aC.w, 10.), f = -(p.x * uDir.x + p.z * uDir.y) / D, d = k < .5 ? 1. : k < 1.5 ? smoothstep(-.05, .25, -f) : smoothstep(-.05, .25, f); vC = aC.rgb * d * uOn; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); gl_Position.z -= .0006 * gl_Position.w * step(300., D); gl_PointSize = d < .02 ? 0. : clamp(s * uH * .9 / D, 1.6 * uPx + s * .35, 26. * uPx); vC *= max(pow(min(1., 4200. / D), 1.6), .05); }`, `varying vec3 vC; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float D = length(vP), a = exp(-r * 5.) * 1.4 + exp(-r * 40.) * 2.; vec3 c = aerial(vec3(0.), vP / D, D, vP.y + uCY); gl_FragColor = vec4(vC * a * exp(-D * uHz.x - D * uHz.z * .35), 1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`, UL, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); lamp.frustumCulled = false; lamp.renderOrder = 44; lamp.visible = false; V.scene.add(lamp);
},
update(ex, ey, ez) {
let b = null, bd = 42000; for (const k of ids) { const d = Math.hypot(YER[k].x - ex, YER[k].z - ez); if (d < bd) { bd = d; b = k; } } if (b !== (cur && cur.id)) { cur = b ? GEO.us(b) : null; if (cur) { const [p, c] = lampsOf(cur); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); lg.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(c), 4)); const n1 = Math.round(cur.hdg / 10) || 36, n2 = (n1 + 17) % 36 + 1; UB.uNo.value.set(n1 / 10 | 0, n1 % 10, n2 / 10 | 0, n2 % 10); UB.uRw.value.set(cur.len / 2, cur.w / 2, 0, 0); UB.uDir.value.set(Math.sin(cur.hdg * D2R), -Math.cos(cur.hdg * D2R)); UB.uRw.value.z = YER[b].yolu ? 1 : 0; UB.uDes.value = GEO.iklim(cur.x, cur.z) === 'col' ? 1 : 0; } }
m.visible = !!cur; const on = UL.uOn.value = Math.max(WX.night, sstep(9, -1, WX.el), sstep(9000, 3000, WX.vis) * .8, U.uOvc.value * .4) * (1 - .75 * SEH.kar); UB.uLam.value = on; lamp.visible = !!cur && on > .03; if (cur) { UB.uP.value.set(cur.x - ex, cur.y - ey, cur.z - ez); UL.uPx.value = V.px || 1; UL.uH.value = R.domElement.height || 700; UT.uUs.value.set(cur.x - ex, cur.z - ez, cur.len / 2, 1); UT.uUd.value.copy(UB.uDir.value); } else UT.uUs.value.w = 0; const s = YER.aktuz; UT.uTuz.value.set(s.x - ex, s.z - ez, 7600); UT.uSnowY.value = env.karY = UT.uSnowK.value;
}
};
})();
const IZ = (() => {
const NC = 96, ND = 130, N = NC + ND, a = new Float32Array(N * 12), ib = new THREE.InstancedInterleavedBuffer(a, 12, 1), src = []; let m, g, at = 0, used = 0, f = [0, 0, 0], r = [0, 0, 0]; const UI = { uO: { value: v3() }, tNoi: UT.tNoi, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh, tJet: { value: null } }, axo = [0, 0, 0];
const put = (i, x, y, z, k, ux, uy, uz, al, vx, vy, vz, s) => { const o = i * 12; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = k; a[o + 4] = ux; a[o + 5] = uy; a[o + 6] = uz; a[o + 7] = al; a[o + 8] = vx; a[o + 9] = vy; a[o + 10] = vz; a[o + 11] = s; };
return {
init() {
g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iU', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.setAttribute('iV', new THREE.InterleavedBufferAttribute(ib, 4, 8));
m = new THREE.Mesh(g, mat(`
attribute vec4 iP, iU, iV; varying vec2 vU; varying vec3 vA;
void main(){ vec3 p = iP.xyz + iU.xyz * position.x + iV.xyz * position.z; vU = position.xz; vA = vec3(iP.w, iU.w, iV.w); vP = p; p *= .9975; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tNoi, tJet; varying vec2 vU; varying vec3 vA;
${LITG}
#if __VERSION__ >= 300
#define FWU(u) (length(fwidth(u)) * .5)
#else
#define FWU(u) 0.
#endif
float jet(vec2 u){ return step(texture2D(tJet, u).a, .92); }
float tri(vec2 p, vec2 a, vec2 b, vec2 c){ vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c; float s = sign(e0.x * e2.y - e0.y * e2.x); return min(min(s * (v0.x * e0.y - v0.y * e0.x) / length(e0), s * (v1.x * e1.y - v1.y * e1.x) / length(e1)), s * (v2.x * e2.y - v2.y * e2.x) / length(e2)); }
void main(){ float D = length(vP), r = length(vU), al, s; vec3 V = vP / D, c;
if (vA.x < .5) { vec4 n = texture2D(tNoi, vU * .23 + vA.z), n2 = texture2D(tNoi, vU * .06 + vA.z * 3.); float an = atan(vU.y, vU.x), ray = texture2D(tNoi, vec2(an * .5, vA.z)).a; al = (1. - smoothstep(.22 + .5 * ray, .60 + .42 * ray, r + (n.a - .5) * .35)) * vA.y; c = mix(vec3(.018, .016, .014), vec3(.10, .078, .055), smoothstep(.10, .42, r + (n.b - .5) * .3)); c = mix(c, vec3(.22, .17, .12), smoothstep(.12, .17, r) * (1. - smoothstep(.17, .27, r)) * .6); c = lit(c, normalize(vec3(-vU.x * smoothstep(.2, .1, r) * 5., 1., -vU.y * smoothstep(.2, .1, r) * 5.)), vP, vP.y + uCY, 1., s); }
else if (vA.x < 1.5) { vec2 p = vec2(abs(vU.x), vU.y); float b = vA.z, d = max(max(tri(p, vec2(0., -.34), vec2(.98, .40), vec2(0., .52)), tri(p, vec2(0., .5), vec2(.42, .92), vec2(0., .9))), .075 - max(p.x - .05, 0.) - max(abs(p.y + .02) - .84, 0.) * .6 - p.x * .5); al = smoothstep(-b, b * .6 + .03, d) * vA.y; c = lit(vec3(.05), vec3(0., 1., 0.), vP, vP.y + uCY, 0., s) * .2; al *= .62; }
else if (vA.x > 3.5) { vec2 a = max(abs(vU) - vA.z, 0.) / (1. - vA.z); al = 1. - smoothstep(0., 1., length(a)); al *= al * vA.y; c = lit(vec3(.05), vec3(0., 1., 0.), vP, vP.y + uCY, 0., s) * .15; }
else if (vA.x > 2.5) { vec2 u = vU * .5 + .5; float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, R = max(vA.z, FWU(u)); al = jet(u) * .6; for (int i = 0; i < 9; i++) { float k = float(i), a = g + k * 2.4; al += jet(u + vec2(cos(a), sin(a)) * R * sqrt((k + .6) / 9.)); } al *= smoothstep(1., .93, max(abs(vU.x), abs(vU.y))) * vA.y * .068; c = lit(vec3(.05), vec3(0., 1., 0.), vP, vP.y + uCY, 0., s) * .2; }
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
if (e.k === 'kara') { const dx = e.x - ex, dz = e.z - ez, d2 = dx * dx + dz * dz; if (d2 > 4e5) continue; const t = typeof ARAC !== 'undefined' && ARAC.TIP && ARAC.TIP[e.type], l = (t && t.len || (e.r || 4) * 1.6) / 2 + .7, w = (t && t.wid || 2.6) / 2 + .7, a = (e.hdg || 0) * D2R, s = Math.sin(a), c = -Math.cos(a), h = GEO.h(e.x, e.z); if (Math.abs(e.y - h) > 4) continue; const gx = (GEO.h(e.x + 3, e.z) - GEO.h(e.x - 3, e.z)) / 6, gz = (GEO.h(e.x, e.z + 3) - GEO.h(e.x, e.z - 3)) / 6; put(n++, dx, h + .05 - ey, dz, 4, -c * w, (-c * gx + s * gz) * w, s * w, .78 * (1 - sstep(2e5, 4e5, d2)), s * l, (s * gx + c * gz) * l, c * l, .62); continue; }
const J = e.J; if (!J || !sunny) continue; const al = e.y - GEO.h(e.x, e.z); if (al > 1500) continue; const k = al / L.y, x = e.x - L.x * k, z = e.z - L.z * k, dx = x - ex, dz = z - ez; if (dx * dx + dz * dz > 1.6e7) continue; const h = GEO.h(x, z), en = 6, gx = (GEO.h(x + en, z) - GEO.h(x - en, z)) / 12, gz = (GEO.h(x, z + en) - GEO.h(x, z - en)) / 12; Q.rot(e.q, 1, 0, 0, r); Q.rot(e.q, 0, 0, 1, f); const S2 = J.span / 2, l2 = J.len / 2, pr = (v, s, o) => { const q = v[1] / L.y, x = (v[0] - L.x * q) * s, z = (v[2] - L.z * q) * s; o[0] = x; o[2] = z; o[1] = x * gx + z * gz; }; const own = e === W.me && qual > 0 && V.sunLight.shadow.map && V.sunLight.shadow.autoUpdate; if (own) { const E = V.sunLight.shadow.camera.right; UI.tJet.value = V.sunLight.shadow.map.texture; axo[0] = sx.x; axo[1] = sx.y; axo[2] = sx.z; pr(axo, E, r); axo[0] = sy2.x; axo[1] = sy2.y; axo[2] = sy2.z; pr(axo, E, f); put(n++, dx, h + .1 - ey, dz, 3, r[0], r[1], r[2], (1 - sstep(400, 1500, al) * .9) * clamp(st.sv * 1.3, 0, 1), f[0], f[1], f[2], al / L.y * .0047 / (2 * E)); continue; } pr(r, S2, r); pr(f, l2, f); const blur = clamp(al / 420 + .015, .02, .7); put(n++, dx, h + .1 - ey, dz, 1, r[0] * (1 + blur * .5), r[1], r[2] * (1 + blur * .5), 1 - sstep(300, 1500, al) * .85, f[0] * (1 + blur * .4), f[1], f[2] * (1 + blur * .4), blur);
}
m.visible = n > 0; if (n || used) { g.instanceCount = n; ib.updateRange.count = Math.max(12, n * 12); ib.needsUpdate = true; } used = n;
}
};
})();
/** the 3D noise of the clouds; the night sky reads it too */ const CLN3 = { value: null };
const DOME = (() => {
let m = null, st = null; const UD = { uIP: { value: new THREE.Matrix4() }, uStar: { value: 0 }, uMW: { value: new THREE.Matrix3() }, uMph: { value: 1 }, tN3: CLN3, uRb: { value: 0 }, uCity: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, tNoi: { value: null } };
const CAT = [6.752, -16.7, -1.46, 6.399, -52.7, -.74, 14.261, 19.18, -.05, 18.616, 38.78, .03, 5.278, 46, .08, 5.242, -8.2, .13, 7.655, 5.22, .34, 5.919, 7.41, .5, 19.846, 8.87, .76, 4.599, 16.51, .86, 13.42, -11.16, .97, 16.49, -26.43, 1.0, 7.755, 28.03, 1.14, 22.961, -29.62, 1.16, 20.69, 45.28, 1.25, 10.139, 11.97, 1.4, 7.577, 31.89, 1.58, 5.418, 6.35, 1.64, 5.438, 28.61, 1.65, 5.603, -1.2, 1.7, 5.679, -1.94, 1.75, 5.533, -.3, 2.2, 5.796, -9.67, 2.06, 11.062, 61.75, 1.79, 11.031, 56.38, 2.37, 11.897, 53.69, 2.44, 12.257, 57.03, 3.31, 12.9, 55.96, 1.77, 13.399, 54.93, 2.23, 13.792, 49.31, 1.86, 2.53, 89.26, 1.98, 14.845, 74.16, 2.08, 15.345, 71.83, 3.0, .675, 56.54, 2.24, .153, 59.15, 2.27, .945, 60.72, 2.47, 1.43, 60.24, 2.68, 1.906, 63.67, 3.38, 3.405, 49.86, 1.8, 3.136, 40.96, 2.1, 2.12, 23.46, 2.0, 1.162, 35.62, 2.05, .14, 29.09, 2.06, 23.063, 15.2, 2.48, 23.079, 28.08, 2.42, .22, 15.18, 2.83, 15.578, 26.71, 2.23, 20.37, 40.26, 2.2, 19.512, 27.96, 3.1, 20.77, 33.97, 2.46, 19.75, 45.13, 2.87, 3.79, 24.1, 2.87, 3.77, 24.05, 3.6, 3.82, 24.05, 3.6, 3.75, 24.3, 3.7, 17.56, -37.1, 1.62, 18.403, -34.38, 1.85, 18.921, -26.3, 2.02, 17.582, 12.56, 2.07, 9.46, -8.66, 1.98, 11.817, 14.57, 2.13, 10.333, 19.84, 2.28, 17.943, 51.49, 2.23, 6.629, 16.4, 1.93, 8.745, -54.7, 1.95, 8.16, -47.34, 1.78];
const eq = (ra, de) => { const a = ra * PI / 12, d = de * D2R; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; };
return {
UD,
init() {
UD.tNoi.value = T.noi; const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
m = new THREE.Mesh(g, mat('uniform mat4 uIP;\nvoid main(){ vec4 p = uIP * vec4(position.xy, 1., 1.); vP = p.xyz / p.w; gl_Position = vec4(position.xy, .999999, 1.); }', `
uniform vec3 uSunR, uMoon, uMoonC; uniform float uStar, uMph, uRb; uniform vec4 uCity[4]; uniform mat3 uMW; uniform sampler2D tNoi;
#if __VERSION__ >= 300
uniform highp sampler3D tN3;
float mwN(vec3 p){ return texture(tN3, p * .5).r; }
#else
float mwN(vec3 p){ return texture2D(tNoi, p.xy * .23 + p.z * vec2(.31, .17)).a; }
#endif
void main(){
vec3 d = normalize(vP), c = skyL(d);
if (uStar > .01) {
vec3 e = d * uMW, gp = vec3(dot(e, vec3(-.055, -.873, -.484)), dot(e, vec3(.494, -.445, .747)), dot(e, vec3(-.868, -.198, .456)));
float bb = gp.z, cg = -gp.x / max(length(gp.xy), .001) * -1., bu = smoothstep(-.2, 1., cg);
float n1 = mwN(gp * 1.1), n2 = mwN(gp * 3.1 + .37), n3a = mwN(gp * 8.3 + .11), b1 = bb + (n1 - .5) * .10;
float bant = exp(-b1 * b1 * mix(30., 15., bu)), cek = exp(-b1 * b1 * 95.) * bu;
float toz = smoothstep(.36, .70, n2 * .62 + n3a * .38) * exp(-pow(abs(b1 - .012) * 13., 2.)) * (.45 + .55 * bu);
vec3 mw = mix(vec3(.50, .62, .92), vec3(1., .84, .64), cek * .8 + bu * .25) * (bant * (.30 + .55 * bu) * (.45 + 1.1 * n2) + cek * .55) * (1. - .86 * toz) * (.72 + .56 * n3a);
c += mw * .20 * uStar * smoothstep(-.02, .34, d.y);
float ay = max(d.y, 0.); c += vec3(.0065, .0125, .0105) * uStar * exp(-ay * 4.5) * (1. - exp(-ay * 22.)) * (.7 + .6 * n1);
}
float s = dot(d, uSunT), an = acos(clamp(s, -1., 1.));
float up = smoothstep(uElH - .012, uElH + .004, asin(clamp(d.y, -1., 1.)));
vec3 sun = uSunR * (exp(-an * 9.) * .08 + exp(-an * 26.) * .55 + exp(-an * 90.) * 2. + exp(-an * 420.) * 4.) + uSunR * 26. * (1. - smoothstep(.0076, .0092, an)); c += sun * up;
float mo = dot(d, uMoon); if (mo > .9996) { vec3 r = normalize(cross(uMoon, vec3(0., 1., .001))), u = cross(r, uMoon); vec2 q = vec2(dot(d, r), dot(d, u)) / .0130; float l = dot(q, q); if (l < 1.) { vec3 n = -uMoon * sqrt(1. - l) + r * q.x + u * q.y; float lit = smoothstep(-.03, .22, dot(n, uSunT)); float mar = texture2D(tNoi, q * .16 + .2).a; c = mix(c, vec3(1., .97, .9) * (.02 + lit * (.55 + .75 * smoothstep(.3, .62, mar))) + c * .5, up * (1. - smoothstep(.9, 1., l)) * sat(uMoonC.r * 60.)); } }
c += uMoonC * exp(-acos(clamp(mo, -1., 1.)) * 14.) * .55 * up;
for (int i = 0; i < 4; i++) { vec4 q = uCity[i]; if (q.w > 0.) { float k = max(dot(normalize(d.xz + 1e-5), q.xy), 0.); float yy = max(d.y, 0.); c += (vec3(1.15, .56, .20) * exp(-yy * q.z * 1.6) + vec3(.62, .48, .40) * .40 * exp(-yy * q.z * .55)) * q.w * pow(k, q.z * 1.1); } }
c += vec3(.5, .6, .9) * uFl.w * .10 * exp(-length(uFl.xyz) / 14000.) * (1. + 2. * max(dot(d, normalize(uFl.xyz + vec3(0., 1., 0.))), 0.));
c = mix(c, ovcL(d), uOvc * .92);
if (uRb > .004 && s < -.55) { float ra = (acos(clamp(-s, -1., 1.)) - .7156) * 57.3, rb = ra - 9.6; vec3 q = exp(-pow((vec3(ra) - vec3(.55, -.25, -1.0)) / .62, vec3(2.))) + .30 * exp(-pow((vec3(rb) + vec3(.9, -.3, -1.4)) / 1.0, vec3(2.))); c += uSunR * uRb * (q * .075 + .012 * smoothstep(0., -3., ra)) * smoothstep(uElH - .01, uElH + .03, asin(clamp(d.y, -1., 1.))); }
float y1 = uHz.w + uHz.y; if (uCY < y1) { float T = exp(-uHz.z * (lowF(y1) - lowF(uCY)) / max(d.y, .004)); T *= smoothstep(-.02, .004, d.y); c = c * T + lowC(d) * (1. - T); }
c = mix(c, uInC, sat(uIn * 400.) * (1. - exp(-uIn * 6000.)));
finish(c, 1.);
}`, UD, { depthWrite: false })); m.frustumCulled = false; m.renderOrder = 1000; V.scene.add(m);
const n = 2400, r = rng(77), p = [], s = []; for (let i = 0; i < CAT.length; i += 3) { const e = eq(CAT[i], CAT[i + 1]); p.push(...e); s.push(CAT[i + 2], .5 + .5 * Math.sin(i)); } for (let i = 0; i < n; i++) { const z = r() * 2 - 1, a = r() * 2 * PI, q = Math.sqrt(1 - z * z); p.push(q * Math.cos(a), q * Math.sin(a), z); s.push(2.6 + 3.2 * Math.pow(r(), .45), r()); }
{ const X = [-.055, -.873, -.484], Y = [.494, -.445, .747], Z = [-.868, -.198, .456]; for (let i = 0; i < 2600; i++) { const a = (r() + r() - 1) * PI, b = (r() + r() + r() - 1.5) * .34, q = Math.cos(b), u = q * Math.cos(a), v = q * Math.sin(a), w = Math.sin(b); p.push(X[0] * u + Y[0] * v + Z[0] * w, X[1] * u + Y[1] * v + Z[1] * w, X[2] * u + Y[2] * v + Z[2] * w); s.push(4.1 + 1.9 * Math.pow(r(), .6), r()); } }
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
const CLW = .20;                                   // width of the rim of a heap in the cloud field: s = (field - threshold) / CLW
const CL = (() => {
const LY = {}; for (const k of ['cu', 'st', 'cb', 'ci']) LY[k] = { k, a: 0, base: 1500, top: 2500, cov: 0 };
const off = { x: 0, z: 0 }, N3 = 64, NT = P / 50; let n3 = null, cirrus = null, quad = null, qs = null, qc = null, mMarch = null, mRes = null, mEnv = null, m1 = null, m2 = null, rt = [], cube = null, cubeF = 0, cubeN = 0, fr = 0, fresh = 3, half = true, kUst = 0, cells = [], lastPx = 0, ms = 0;
const UC = { tN3: CLN3, tCov: { value: null }, tGh: { value: null }, uA1: { value: new THREE.Vector4() }, uA2: { value: new THREE.Vector4() }, uCe: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 1)) }, uCf: { value: [0, 1, 2].map(() => new THREE.Vector4(1, 0, 0, 0)) }, uNC: { value: 0 }, uCO: { value: new THREE.Vector2() }, uGO: { value: new THREE.Vector3() }, uSl: { value: new THREE.Vector4() }, uWd: { value: new THREE.Vector2() }, uJit: { value: 0 }, uFar: { value: 60000 }, uNr: { value: 0 }, uIP: { value: new THREE.Matrix4() }, uPxA: { value: .003 }, uGc: { value: c3() }, uTown: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uPa: { value: [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)] }, uPc: { value: [v3(), v3()] }, uEnvE: { value: 0 } };
const UR = { tCur: { value: null }, tOld: { value: null }, uIP: UC.uIP, uOP: { value: new THREE.Matrix4() }, uMv: { value: v3() }, uPx: { value: new THREE.Vector2() }, uKeep: { value: .9 } };
const UO = { uTown: UC.uTown, uPa: UC.uPa, uPc: UC.uPc, tCl: { value: null }, uIP: { value: new THREE.Matrix4() }, uRP: { value: new THREE.Matrix4() }, uMv: { value: v3() }, uFw: { value: v3() }, uZ: { value: new THREE.Vector2() }, uTh: { value: 0 }, uPx: UR.uPx };
const RAY = 'uniform mat4 uIP; varying vec2 vN;\nvoid main(){ vN = position.xy; vec4 p = uIP * vec4(position.xy, 1., 1.); vP = p.xyz / p.w; gl_Position = vec4(position.xy, 0., 1.); }';
const DENS = `
#if __VERSION__ >= 300
#define LOD(s, u, l) textureLod(s, u, l)
uniform highp sampler3D tN3;
float n3(vec3 p, float l){ return textureLod(tN3, p, l).r; }
#else
#define LOD(s, u, l) texture2D(s, u)
uniform sampler2D tNoi;
float n3(vec3 p, float l){ float z = p.y * 7., i = floor(z), f = z - i; vec2 q = p.xz * .7; return mix(texture2D(tNoi, q + i * vec2(.37, .71)).a, texture2D(tNoi, q + (i + 1.) * vec2(.37, .71)).a, f); }
#endif
uniform sampler2D tCov, tGh; uniform vec4 uA1, uA2, uCe[3], uCf[3], uSl; uniform float uNC, uFar, uJit, uPxA, uNr; uniform vec2 uCO, uWd; uniform vec3 uGO;
float alt(float t, float dy, float h){ float u = max(0., t * h - 30000.); return uCY + dy * t + u * u / 12742000.; }
float hitA(float H, float dy, float h){
float t = abs(dy) < 1e-5 ? 1e9 : (H - uCY) / dy; if (t > 0. && t * h < 30000.) return t;
float s = 30000. / h, c = uCY + dy * s - H, k = h * h / 12742000., q = dy * dy - 4. * k * c; if (q < 0.) return 1e9; q = sqrt(q); float a = (-dy - q) / (2. * k), b = (-dy + q) / (2. * k); return a > 0. ? s + a : b > 0. ? s + b : 1e9;
}
float gC = .5, gN = .5, gK = 0., gE = 0., gW = 0.; bool gRe = false; // gRe: the sun samples use the big lump of the point they start from
float pot(vec3 p, float l, out float h, out float k){
vec2 q = p.xz + uCO; q += 62. * sin(q.yx * vec2(.0067, .0074) + p.y * .003); q += 34. * sin(vec2(q.y * .0171 - p.y * .012, q.x * .0153 + p.y * .010)); float e = -9.; h = 0.; k = 0.; float c = LOD(tCov, q / 65536., max(l - 2., 0.)).r; gC = c;
if (uA1.w > .01) {
float lf = uGO.z > .5 ? max(0., texture2D(tGh, (p.xz + uGO.xy) / 300000. + .5).r * 4000. + 380. - uA1.x) : 0.;
float y = (p.y - uA1.x - lf) / uA1.y; h = y;
if (y > -.03 && y < 1.15) {
if (!gRe) gW = n3(vec3(p.x + uCO.x, p.y * 1.25 + 700., p.z + uCO.y) / 8192., 1.) - .5; float w = gW;
float s = (c - uA1.z) / ${CLW.toFixed(3)} + w * 1.05 * smoothstep(-.02, .30, y) - (1. - uA1.w) * 1.5, z = clamp(s, 0., 1.);
e = mix(z * 1.04, sqrt(z * (2. - z)), .58) * (.92 + .5 * w) + min(s, 0.) * 2.0 - y; // a narrow heap stays low, no chimneys
e = min(e, (y + .012 + .05 * w) * 9.);
} else e = -max(-y, y - 1.) - .03;
}
if (uA2.w > .01) { float y = (p.y - uA2.x) / uA2.y, s = (c - uA2.z) / .10 - (1. - uA2.w) * 2., t = .78 + (c - .5) * 1.5; float g = min(min(s * 1.2, (t - y) * 2.6), (y + .06 + (c - .5) * .16) * 5.); if (g > e) { e = g; h = y; k = 1.; } }
for (int i = 0; i < 3; i++) { if (float(i) >= uNC) break; vec4 C = uCe[i], F = uCf[i]; float H = F.x - C.y, v = (p.y - C.y) / H; if (v < -.05 || v > 1.06) continue; vec2 d = p.xz - C.xz - uWd * H * .10 * v * v; if (dot(d, d) > C.w * C.w * 8.4) continue; float b = n3(vec3(p.x + uCO.x, p.y * .8, p.z + uCO.y) / 11000. + F.z, 1.) - .5, b2 = n3(vec3(p.x + uCO.x, p.y, p.z + uCO.y) / 5200. + F.z, 1.) - .5, R = C.w * (.66 - .20 * v + .10 * v * v), g = (1. - length(d) / R) * 1.5 + b * 1.7 + b2 * 1.0; vec2 d2 = p.xz - C.xz - uWd * (H * .10 + C.w * .85 * smoothstep(.70, 1., v)); g = max(g, (1. - length(d2) / (C.w * 1.55)) * 1.3 + b * .9 - abs(v - .915) * 11. + .25); g = min(min(g, (1.0 - v) * 9.), (v + .03) * 12.) - (1. - F.y) * 2.; if (g > e) { e = g; h = v; k = 2.; } }
return e;
}
float den(vec3 p, float t, float l, bool fine, out float h){
float k, e = pot(p, l, h, k); if (e < -.02) return e; vec3 q = p + vec3(uCO.x, 0., uCO.y); q.xz -= uWd * p.y * .25; float f = k > 1.5 ? .52 : 1., lb = smoothstep(-.02, .20, h);
bool sh = k > .5 && k < 1.5;
float n = n3(q * f / ${NT.toFixed(2)}, l * mix(.5, .95, smoothstep(9000., 26000., t)));
gN = n; gK = k; gE = e;
float x = e - (1. - n) * mix(sh ? .5 : .58, sh ? .85 : .80, lb) * (1. - .42 * smoothstep(30000., 80000., t));
if (!sh) x -= .155 * (1. - smoothstep(.10, .52, e)); // no loose crumbs far out on the rim
if (x <= 0.) return max(x, -.25) * .4 - .002;
if (fine && x < .5) {
float m = n3(q * f / ${(NT / 5).toFixed(3)} + .37 - vec3(0., uT * .004, 0.), l + 1.1); m = mix(1. - m, m, lb); // one step coarser than the eye asks for: finer lumps than the march can see turn to crumbs
x -= (1. - m) * .34 * (1. - x * 2.) * mix(.8, 1., lb);
#if QL > 1
if (uUl > .5 && t < 7000. && x > 0. && x < .4) { float r = n3(q * f / ${(NT / 14).toFixed(3)} + .61 + vec3(0., uT * .009, 0.), l + 1.8); r = mix(1. - r, r, lb); x += (r - .62) * .16 * smoothstep(.0, .08, x) * (1. - x * 2.5) * (1. - smoothstep(4200., 7000., t)); } // Ultra: one more size of lumps on the heaps near by
#endif
}
return clamp(x * (sh ? 3.2 : mix(3.2, 6.5, lb) * mix(.22, 1., smoothstep(.16, .60, e))), 0., 1.);
}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float cnt = 0.;
vec4 march(vec3 V, float jit){
float hz = length(V.xz), t0 = 0.; vec4 o = vec4(0.); if (uCY > uSl.y) t0 = hitA(uSl.y, V.y, hz); else if (uCY < uSl.x) t0 = hitA(uSl.x, V.y, hz); if (t0 > uFar) return o;
t0 = max(t0, uNr * .5);                            // the command view looks through the clouds right before the lens
float T = 1., t = t0, mu = dot(V, uSun), wd = 0.,
ph = .30 * .3964 / pow(1.6084 - 1.56 * mu, 1.5) + .52 + .10 * mu * mu, ph1 = .30 * .6975 / pow(1.3025 - 1.1 * mu, 1.5) + .44, ph2 = .30 + .05 * mu, s0 = uSl.z, k = uSl.w; float ds = max(s0, t * k); t += ds * jit; float sy = max(uSun.y, .05);
float big = 0.;
for (int i = 0; i < NST; i++) {
float y = alt(t, V.y, hz); if (t > uFar || T < .015 || y > uSl.y + 2. && V.y >= 0. || y < uSl.x - 2. && V.y <= 0. && uCY > uSl.x) break; if (y > uSl.y + 2. && t > 30000. || y < uSl.x - 2.) { t += ds; continue; }
cnt += 1.; vec3 p = vec3(V.x * t, y, V.z * t); ds = max(s0, t * k); float l = log2(max(1., max(t * uPxA, ds * .35) / 32.)), h, d = den(p, t, l, t < 14000., h);
if (d <= 0.) { float lz = 1. + 2.2 * smoothstep(.15, .8, float(i) / float(NST)); big = clamp(-d * 1100. * lz, ds * lz, max(ds * 7., 260.)) * (.78 + .44 * fract(jit + float(i) * .618)); t += big; continue; }
if (big > ds * 1.25 && float(i) < float(NST) * .7) { t -= big - ds * (.4 + jit); big = 0.; continue; }                       // came in with a long stride: back to the rim
float un = gK > .5 && gK < 1.5 ? 1. - smoothstep(.10, .45, h) : 0., lum = mix(1., clamp(1.92 - gC * 1.28 - (gN - .5) * 1.25, .42, 1.85), un);                     // the underside of a sheet: bright where it is thin, dark in the hanging lumps
float gn = gN, ge = gE, od = 0., h2, st = 55.; gRe = true; for (int j = 0; j < NSU; j++) { if (od > 300.) break; vec3 q = p + uSun * st; od += max(den(q, t, l + 1.2, false, h2), 0.) * st * .72; st *= 2.3; }
gRe = false; cnt += float(NSU) * 1.; od *= .019; float hf = clamp(h, 0., 1.), be = exp(-od);
float cr = gK > .5 && gK < 1.5 ? 1. : mix(.62, 1.16, smoothstep(.28, .92, gn)), sun = (be * ph + exp(-od * .34) * ph1 + exp(-od * .10) * ph2) * mix(1., cr, .75);
sun *= 1. - .42 * exp(-d * 2.6) * (1. - max(mu, 0.));
if (gK < .5) sun *= .45 + .55 * smoothstep(.0, .34, h);
float amb = mix(.54, 1.12, smoothstep(-.05, .85, hf)) * cr * (1. - .30 * smoothstep(.1, .9, ge) * (1. - hf)) + .10 * exp(-od), a = 1. - exp(-d * ds * .0135); if (uNr > 1.) a *= smoothstep(uNr * .5, uNr, t); float w = T * a; o.x += w * sun; o.y += w * mix(amb, .92 * lum, un); wd += w * sqrt(t) / 256.; T *= 1. - a; t += ds; big = 0.;
}
float g = 1. - T, f = 1. - smoothstep(uFar * .75, uFar, t0); g = g > .985 ? 1. : g; return vec4(o.xy, g, wd) * f;
}
uniform vec4 uTown[3], uPa[2]; uniform vec3 uPc[2];
vec3 clCol(vec2 s, vec3 V, float t, float y){ float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)); vec3 c = uSunC * s.x * .92 * (1. - .75 * oc) + mix(mix(uAmb, vec3(dot(uAmb, vec3(.30, .59, .11))) * vec3(1.02, 1.01, 1.05), .56) * 1.10 + uSunC * max(uSun.y, 0.) * vec3(.060, .056, .046), uOvcC, oc) * s.y; for (int i = 0; i < 3; i++) { vec4 q = uTown[i]; if (q.w > 0.) { vec2 e = V.xz * t - q.xy; c += vec3(1., .58, .26) * q.w * exp(-dot(e, e) / (q.z * q.z)) * s.y * smoothstep(5500., 800., y); } } vec3 p = V * t - uFl.xyz; float fl = length(p); c += vec3(.72, .78, 1.) * uFl.w * (exp(-fl / 1400.) * 5. + exp(-fl / 5000.) * 1.3) * (.3 + s.y); for (int i = 0; i < 2; i++) if (uPc[i].r > .02) { vec3 q = V * t - uPa[i].xyz; float k = 1. / (1. + dot(q, q) * uPa[i].w); c += uPc[i] * k * k * (.35 + s.y); } return aerial(c, V, t, y); }
`;
function noise3() {
const n = N3, d = new Float32Array(n * n * n), O = [[4, .46], [8, .30], [16, .20]]; for (let o = 0; o < 3; o++) {
const [c, w] = O[o], r = rng(900 + o), px = new Float32Array(c * c * c), py = new Float32Array(c * c * c), pz = new Float32Array(c * c * c); for (let i = 0; i < px.length; i++) { px[i] = r(); py[i] = r(); pz[i] = r(); }
const s = n / c, F = new Float32Array(n * n * n).fill(9), R = Math.ceil(s * 1.12); for (let k = 0, q = 0; k < c; k++) for (let j = 0; j < c; j++) for (let i = 0; i < c; i++, q++) { const X = (i + px[q]) * s, Y = (j + py[q]) * s, Z = (k + pz[q]) * s; for (let z = Math.ceil(Z - R); z <= Z + R; z++) { const dz = (z - Z) / s, zz = ((z + n) & (n - 1)) * n * n; for (let y = Math.ceil(Y - R); y <= Y + R; y++) { const dy = (y - Y) / s, yz = dz * dz + dy * dy; if (yz > 1.25) continue; const yy = zz + ((y + n) & (n - 1)) * n; for (let x = Math.ceil(X - R); x <= X + R; x++) { const dx = (x - X) / s, e = yz + dx * dx, v = yy + ((x + n) & (n - 1)); if (e < F[v]) F[v] = e; } } } }
for (let i = 0; i < d.length; i++) d[i] += w * (1 - Math.min(1, Math.sqrt(F[i]))); }
const A = fbm(n, 3, 3, 951), B = fbm(n, 3, 3, 957), g = new Uint8Array(n * n * n); let a = 9, b = -9; for (let k = 0, i = 0; k < n; k++) for (let j = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { d[i] += .30 * (A[((j + k * 2) & 63) * n + e] * .5 + B[k * n + ((e + j) & 63)] * .5); if (d[i] < a) a = d[i]; if (d[i] > b) b = d[i]; } for (let i = 0; i < g.length; i++) g[i] = clamp((d[i] - a) / (b - a) * 1.18 - .10, 0, 1) * 255; return g;
}
const tri = (x, y, z) => { const n = N3, m = n - 1; x = mod(x, 1) * n - .5 + n; y = mod(y, 1) * n - .5 + n; z = mod(z, 1) * n - .5 + n; const i = x | 0, j = y | 0, k = z | 0, a = x - i, b = y - j, c = z - k, i0 = i & m, i1 = (i + 1) & m, j0 = (j & m) * n, j1 = ((j + 1) & m) * n, k0 = (k & m) * n * n, k1 = ((k + 1) & m) * n * n; return (((n3[k0 + j0 + i0] * (1 - a) + n3[k0 + j0 + i1] * a) * (1 - b) + (n3[k0 + j1 + i0] * (1 - a) + n3[k0 + j1 + i1] * a) * b) * (1 - c) + ((n3[k1 + j0 + i0] * (1 - a) + n3[k1 + j0 + i1] * a) * (1 - b) + (n3[k1 + j1 + i0] * (1 - a) + n3[k1 + j1 + i1] * a) * b) * c) / 255; };
const main = () => LY.cb.a > .02 && LY.cb.a * LY.cb.cov > LY.st.a * LY.st.cov ? LY.cb : LY.st.a > .01 ? LY.st : null, sheetTop = s => s.k === 'cb' ? Math.max(s.base + 1500, s.top - 500) : s.top, lump = s => clamp((sheetTop(s) - s.base) * .42, 60, 620);
const NPX = [44000, 92000, 210000, 900000], pass = (m, target, face) => { const r0 = R.getRenderTarget(), a = R.autoClear; R.autoClear = false; quad.material = m; R.setRenderTarget(target, face || 0); R.render(qs, qc); R.setRenderTarget(r0); R.autoClear = a; };
function target(w, h, type, o) { const t = new THREE.WebGLRenderTarget(w, h, Object.assign({ type, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; }
function canHalf() { if (!GL2) return false; const t = target(4, 4, THREE.HalfFloatType), g = R.getContext(), r0 = R.getRenderTarget(); let ok = false; try { R.setRenderTarget(t); ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; } catch (e) { } R.setRenderTarget(r0); t.dispose(); return ok; }
function sizes() {
const e = R.domElement, k = Math.min(.62, Math.sqrt(NPX[ulk ? 2 : kd] * (V.olcek || 1) / Math.max(1, e.width * e.height))), w = Math.max(32, Math.round(e.width * k / 2) * 2), h = Math.max(32, Math.round(e.height * k / 2) * 2); if (rt.length && rt[0].width === w && rt[0].height === h) return false;
for (const t of rt) t.dispose(); const ty = half ? THREE.HalfFloatType : THREE.UnsignedByteType; rt = [target(w, h, ty), target(w, h, ty), target(w, h, ty)]; UR.uPx.value.set(1 / w, 1 / h); fresh = 3; return true;
}
const CVS = 'uniform vec4 uL;\nvoid main(){ vec3 p = position; p.y = uL.x; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }';
const CFS = `
uniform sampler2D tCov, tNoi; uniform vec4 uL; uniform vec2 uCO; uniform float uDark;
void main(){
float D = length(vP); vec3 V = vP / D; vec2 q = vP.xz + uCO, r = q / 65536.; float c = texture2D(tCov, r).r, yy = vP.y + uCY;
vec2 z = vec2(r.x + r.y, r.y - r.x);
vec4 g1 = texture2D(tCov, z.yx * .47 + .13);                          // broad patches
vec2 zb = z + (vec2(g1.r, g1.a) - .5) * .11;                          // the feathers bend with them
float a = texture2D(tCov, zb * vec2(1.1, .8)).a, b = texture2D(tCov, zb * vec2(3.1, 2.2) + .31).a, e = texture2D(tCov, zb * vec2(8., 6.) + .7).a;
float pa = smoothstep(.42, .80, g1.r * .75 + c * .30), m = pa * smoothstep(uL.z - .30, uL.z + .25, c + (g1.a - .5) * .5);
float al = (m * smoothstep(.34, 1.05, a * .74 + b * .20 + e * .06) * .62 + pa * pa * .07) * uL.y * mix(1., .45, uDark), f = max(dot(V, uSun), 0.), f4 = f * f * f * f; vec3 col = uSunC * (.40 + .75 * f4 * f4 + .3 * f4) + uAmb * .70; al *= smoothstep(.0, .07, abs(V.y));
float ha = acos(clamp(dot(V, uSun), -1., 1.)) - .384; col += uSunC * vec3(1.05, .98, .90) * (exp(-ha * ha * (ha < 0. ? 9000. : 900.)) * .45 + .05 * smoothstep(-.02, .01, ha) * exp(-max(ha, 0.) * 9.)) * step(.1, uSun.y);        // 22° halo
col += vec3(.7, .76, 1.) * uFl.w * .02; col = aerial(col, V, D, yy); if (al < .004) discard; finish(col, al);
}`;
function radial(ns, nr, r1) { const p = [0, 0, 0], ix = []; for (let i = 1; i <= nr; i++) { const r = 150 * (Math.pow(r1 / 150 + 1, i / nr) - 1) + 60 * i; for (let k = 0; k < ns; k++) { const a = (k + (i & 1) * .5) / ns * 2 * PI; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let k = 0; k < ns; k++) ix.push(0, 1 + (k + 1) % ns, 1 + k); for (let i = 0; i < nr - 1; i++) for (let k = 0; k < ns; k++) { const a = 1 + i * ns + k, b = 1 + i * ns + (k + 1) % ns, c = a + ns, d = b + ns; ix.push(a, b, c, b, d, c); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }
const FACE = [[0, 0, 1, 0, -1, 0, -1, 0, 0], [0, 0, -1, 0, -1, 0, 1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]].map(m => new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1));
const gh = new Float32Array(96 * 96), mount = (x, z, base) => { x = clamp((x / 300000 + .5) * 96 - .5, 0, 94.99); z = clamp((z / 300000 + .5) * 96 - .5, 0, 94.99); const i = x | 0, j = z | 0, a = x - i, b = z - j, k = j * 96 + i; return Math.max(0, (gh[k] * (1 - a) + gh[k + 1] * a) * (1 - b) + (gh[k + 96] * (1 - a) + gh[k + 97] * a) * b + 380 - base); };
const oldP = new THREE.Matrix4(), rotM = new THREE.Matrix4(), curP = new THREE.Matrix4(), oldO = v3(), oldQ = new THREE.Quaternion(), jitM = new THREE.Matrix4(); let cur = 1;
function lights(o) {
const n = UT.uNight.value * (1 - .88 * SEH.kar), L = []; if (n > .01) for (const t of GEO.towns) { const x = t.x - o.x, z = t.z - o.z, d = Math.hypot(x, z), a = t.r * t.r * (t.big || .5); if (d < 90000) L.push([a / (d * d + 4e7), x, z, d, t.r, t.big || .5]); } L.sort((a, b) => b[0] - a[0]);
for (let i = 0; i < 3; i++) { const q = L[i], u = UC.uTown.value[i]; if (q) u.set(q[1], q[2], q[4] * 1.25 + 900, n * .20 * q[5] * clamp(q[4] / 2500, .2, 1.2)); else u.set(0, 0, 1, 0); }
for (let i = 0; i < 4; i++) { const q = L[i], u = DOME.UD.uCity.value[i]; if (q && q[3] > 200) u.set(q[1] / q[3], q[2] / q[3], clamp(q[3] / (q[4] * 2.4 + 900) * 2.2, 3, 26), n * clamp(q[0] * 1.8, 0, .15) * (1 - U.uOvc.value)); else u.set(1, 0, 9, 0); }
}
const BYD = (a, b) => a._d - b._d;
const HAL = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
return {
say() { mMarch.defines.DBG = 1; mMarch.needsUpdate = true; UC.uIP.value.copy(UO.uIP.value); pass(mMarch, rt[2]); const w = rt[2].width, h = rt[2].height, a = new Uint16Array(w * h * 4); R.readRenderTargetPixels(rt[2], 0, 0, w, h, a); let s = 0, m = 0; for (let i = 0; i < a.length; i += 4) { const e = a[i] >> 10, v = e ? Math.pow(2, e - 15) * (1 + (a[i] & 1023) / 1024) : 0; s += v; m = Math.max(m, v); } delete mMarch.defines.DBG; mMarch.needsUpdate = true; return w + 'x' + h + ' samples per point ' + (s / (w * h)).toFixed(1) + ' max ' + m; },
LY, off, main, sheetTop, lump, get n() { return rt.length ? rt[0].width * rt[0].height : 0; }, get cube() { return cube ? cube.texture : null; }, UC,
init() {
n3 = noise3(); if (GL2) { const t = keep(new THREE.DataTexture3D(n3, N3, N3, N3)); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; UC.tN3.value = t; }
UC.tCov.value = T.cov; { const r = GEO.raster, n = r.N, m = 96, d = new Uint8Array(m * m * 4), q = [0, 0, 0, 0, 0, 0, 0], h = new Float32Array(m * m); for (let j = 0, i = 0; j < m; j++) for (let e = 0; e < m; e++, i++) { GEO.all((e + .5) / m * 300000 - 150000, (j + .5) / m * 300000 - 150000, 2500, q); h[i] = Math.max(0, q[0], q[1]); } for (let j = 0, i = 0; j < m; j++) for (let e = 0; e < m; e++, i++) { let s = 0, w = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const k = clamp(j + b, 0, m - 1) * m + clamp(e + a, 0, m - 1); s += h[k]; w++; } gh[i] = s / w; d[i * 4] = B8(gh[i] / 4000); d[i * 4 + 3] = 255; } UC.tGh.value = dataTex(d, m, m, { clamp: 1, nomip: 1 }); }
half = canHalf(); qs = new THREE.Scene(); qc = new THREE.Camera(); const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); quad = new THREE.Mesh(g); quad.frustumCulled = false; qs.add(quad); qs.autoUpdate = false;
const D = { depthWrite: false, depthTest: false, toneMapped: false }, un = GL2 ? UC : Object.assign({ tNoi: { value: T.noi } }, UC), nd = q => ({ NST: [44, 64, 100, 170][q], NSU: [2, 3, 4, 5][q] });
mMarch = mat(RAY, DENS + 'uniform mat4 uIP; varying vec2 vN;\nvoid main(){ gl_FragColor = march(normalize(vP), fract(ign(gl_FragCoord.xy) + uJit));\n#ifdef DBG\ngl_FragColor = vec4(cnt);\n#endif\n}', un, D); Object.assign(mMarch.defines, nd(kd)); mMarch.userData.nd = nd;
mRes = mat(RAY, `uniform sampler2D tCur, tOld; uniform mat4 uOP; uniform vec3 uMv; uniform vec2 uPx; uniform float uKeep; varying vec2 vN;
vec4 past(vec2 u){ vec2 S = 1. / uPx, q = u * S, c = floor(q - .5) + .5, f = q - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), wb = w1 + w2, a = (c - 1.) * uPx, b = (c + w2 / wb) * uPx, d = (c + 2.) * uPx; vec4 s = texture2D(tOld, b) * wb.x * wb.y + texture2D(tOld, vec2(b.x, a.y)) * wb.x * w0.y + texture2D(tOld, vec2(b.x, d.y)) * wb.x * w3.y + texture2D(tOld, vec2(a.x, b.y)) * w0.x * wb.y + texture2D(tOld, vec2(d.x, b.y)) * w3.x * wb.y; return s / (wb.x * wb.y + wb.x * (w0.y + w3.y) + wb.y * (w0.x + w3.x)); }
void main(){ vec2 u = vN * .5 + .5; vec4 c = texture2D(tCur, u), a = texture2D(tCur, u + vec2(uPx.x, 0.)), b = texture2D(tCur, u - vec2(uPx.x, 0.)), d = texture2D(tCur, u + vec2(0., uPx.y)), e = texture2D(tCur, u - vec2(0., uPx.y)), f = texture2D(tCur, u + uPx), g = texture2D(tCur, u - uPx), h = texture2D(tCur, u + vec2(uPx.x, -uPx.y)), i = texture2D(tCur, u + vec2(-uPx.x, uPx.y));
vec4 s1 = c + a + b + d + e + f + g + h + i, s2 = c * c + a * a + b * b + d * d + e * e + f * f + g * g + h * h + i * i, m = s1 / 9., v = sqrt(max(s2 / 9. - m * m, 0.)) * 1.6 + .004; vec4 n = (c * 4. + (a + b + d + e) * 2. + f + g + h + i) / 16.;
float t = m.z > .01 ? m.w / m.z * 256. : 200.; t *= t; vec4 q = uOP * vec4(normalize(vP) * t + uMv, 1.); vec2 w = q.xy / q.w * .5 + .5; float k = q.w > 0. && w.x > 0. && w.y > 0. && w.x < 1. && w.y < 1. ? uKeep : 0.;
gl_FragColor = mix(mix(c, n, k > 0. ? .42 : .8), clamp(past(w), m - v, m + v), k); }`, UR, D);
const CO = `uniform sampler2D tCl; uniform mat4 uRP; uniform vec3 uMv, uFw; uniform vec2 uZ, uPx; uniform float uTh; varying vec2 vN;
${DENS.slice(DENS.lastIndexOf('uniform vec4 uTown'))}
vec2 at(vec3 p){ vec4 q = uRP * vec4(p, 1.); return q.xy / q.w * .5 + .5; }
void main(){ vec3 V = normalize(vP); vec4 c = texture2D(tCl, at(V * 9000. + uMv)); if (c.z > .003) { float t = c.w / c.z * 256.; vec2 u = at(V * max(t * t, 60.) + uMv); c = texture2D(tCl, u);
#if QL > 0
vec4 e = texture2D(tCl, u + uPx * vec2(1., .4)) + texture2D(tCl, u - uPx * vec2(1., .4)) + texture2D(tCl, u + uPx * vec2(-.4, 1.)) + texture2D(tCl, u - uPx * vec2(-.4, 1.)); vec4 g = max(c + (c - e * .25) * .6 * smoothstep(500., 2600., t * t) * (1. - smoothstep(9000., 26000., t * t)), c * .55); c = vec4(min(g.xy, c.xy * 1.6), min(g.z, 1.), c.w * min(g.z, 1.) / max(c.z, .001)); c = mix(c, (c * 2. + e) / 6., smoothstep(11000., 26000., t * t));
#endif
}
if (c.z < .004) discard; float al = min(c.z * 1.004, 1.), t = c.w / c.z * 256.; t *= t; if (al > .80 ? uTh < .5 : uTh > .5) discard; float yy = t * V.y + uCY + max(0., t - 30000.) * max(0., t - 30000.) / 12742000.;
float zv = max(t * dot(V, uFw), 1.); gl_FragDepthEXT = clamp((uZ.x * -zv + uZ.y) / zv * .5 + .5, 0., .999998);
finish(clCol(c.xy / c.z, V, t, yy), al); }`;
const OP = { transparent: true, depthWrite: false, depthTest: true, extensions: { fragDepth: true } }; m1 = new THREE.Mesh(g, mat(RAY, CO, UO, OP)); m2 = new THREE.Mesh(g, mat(RAY, CO, Object.assign({}, UO, { uTh: { value: 1 } }), Object.assign({}, OP, { depthWrite: true }))); [m1, m2].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = -15 + i * .1; m.visible = false; V.scene.add(m); });
const cg = radial(qual > 1 ? 72 : 48, qual > 1 ? 34 : 22, 250000); cirrus = new THREE.Mesh(cg, mat(CVS, CFS, { uDark: UT.uNight, tCov: { value: T.cov }, tNoi: { value: T.noi }, uL: { value: new THREE.Vector4() }, uCO: { value: new THREE.Vector2() } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); cirrus.frustumCulled = false; cirrus.renderOrder = -22; cirrus.visible = false; V.scene.add(cirrus);
if (GL2) try { cube = new THREE.WebGLCubeRenderTarget(64, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); mEnv = mat(`uniform mat4 uIP; void main(){ vP = mat3(uIP) * vec3(position.xy, 1.); gl_Position = vec4(position.xy, 0., 1.); }`, DENS + `uniform vec3 uGc; uniform float uEnvE;
void main(){ vec3 V = normalize(vP), c; if (V.y > sin(uElH)) { c = skyF(V); float s = max(dot(V, uSun), 0.); c += uSunC * (.25 * pow(s, 60.)) * (1. - uOvc); float y1 = uHz.w + uHz.y; if (uCY < y1) { float T = exp(-uHz.z * (lowF(y1) - lowF(uCY)) / max(V.y, .02)); c = c * T + lowC(V) * (1. - T); } }
else { float D = min(uCY / max(-V.y, .01), 200000.); c = aerial(uGc * (1. + .25 * (hash2(floor(V.xz / max(-V.y, .05) * 3.)) - .5)), V, D, 0.); }
vec4 m = march(V, .5); if (m.z > .01) { float t = m.w / m.z * 256.; t *= t; c = mix(c, clCol(m.xy / m.z, V, t, t * V.y + uCY), m.z); } c = mix(c, uInC, sat(uIn * 60.)); c = min(c, vec3(30.)); if (uEnvE > .5) c = sqrt(c * .25); gl_FragColor = vec4(c, 1.); }`, Object.assign({}, un, { uIP: { value: new THREE.Matrix4() } }), D); mEnv.defines.NST = 22; mEnv.defines.NSU = 1; UC.uEnvE.value = half ? 0 : 1; } catch (e) { cube = null; }
},
ease(dt, snap) {
const k = snap ? 1 : 1 - Math.exp(-dt / 2.5); for (const n in LY) { const l = LY[n], t = WX.L[n], want = t ? 1 : 0; if (t && l.a < .02) { l.base = t.base; l.top = t.top; l.cov = t.cov; } l.a = snap ? want : approach(l.a, want, dt / 5); if (t) { l.base = lerp(l.base, t.base, k); l.top = lerp(l.top, t.top, k); l.cov = lerp(l.cov, t.cov, k); } }
off.x = mod(off.x - WX.wx * dt * 1.3 + P * 8, P * 16) - P * 8; off.z = mod(off.z - WX.wz * dt * 1.3 + P * 8, P * 16) - P * 8; if (snap) fresh = 3;
},
update(dt, snap) {
this.ease(dt, snap); const o = V.org, cox = mod(o.x + off.x, P), coz = mod(o.z + off.z, P), cu = LY.cu, s = main(); UC.uCO.value.set(cox, coz); const wl = Math.hypot(WX.wx, WX.wz) || 1; UC.uWd.value.set(WX.wx / wl, WX.wz / wl);
const c1 = cu.a * (cu.cov > .01 ? 1 : 0) * (1 - .62 * sstep(9000, 26000, o.y)), thk = Math.max(300, (cu.top - cu.base) * 1.12), up = mount(o.x, o.z, cu.base); UC.uA1.value.set(cu.base, thk, covTh(cu.cov), c1); UC.uGO.value.set(o.x, o.z, up > 0 ? 1 : 0); let lo = 1e6, hi = -1; if (c1 > .01) { lo = cu.base - 30; hi = cu.base + thk + up; }
if (s) { const t = sheetTop(s) + 150; UC.uA2.value.set(s.base, t - s.base, covTh(s.cov) - .10 * sstep(.8, .95, s.cov), s.a); lo = Math.min(lo, s.base - 220); hi = Math.max(hi, t + 200); } else UC.uA2.value.w = 0;
cells.length = 0; for (const c of WX.cells) { c._d = Math.hypot(c.x - o.x, c.z - o.z) - c.r * 1.5; if (c.k > .03 && c._d < 90000) cells.push(c); } if (cells.length > 1) cells.sort(BYD); const n = Math.min(3, cells.length); UC.uNC.value = n; for (let i = 0; i < n; i++) { const c = cells[i]; UC.uCe.value[i].set(c.x - o.x, c.base, c.z - o.z, c.r); UC.uCf.value[i].set(c.top, sstep(0, .5, c.k), c.s, 0); lo = Math.min(lo, c.base - 200); hi = Math.max(hi, c.top); }
this.on = hi > 0; UC.uSl.value.set(lo, hi, [80, 60, 44, 32][ulk ? 2 : kd] * (n ? 1.5 : 1), [.030, .020, .014, .0095][ulk ? 2 : kd]); UC.uFar.value = o.y > hi ? clamp(o.y * 6, 150000, 330000) : Math.min([48000, 70000, 90000, 120000][kd], s && s.cov > .9 && o.y < s.base ? clamp(4.2 / (st.b + st.bl + 1e-9), 9000, 90000) : 1e6); kUst = V.view === 'komuta' && !V.kam ? 1 : 0; { const kd = typeof MAIN !== 'undefined' && MAIN.KAM && MAIN.KAM.d || 900, yk = kUst * Math.max(2600, s && s.a > .3 ? kd * 2.2 : 0); UC.uNr.value = snap ? yk : lerp(UC.uNr.value, yk, 1 - Math.exp(-dt * 4)); } /* a closed sheet never hides the place the player looks at */ const im = kUst ? 0 : this.at(o.x, o.y, o.z);
const ci = LY.ci; cirrus.visible = ci.a > .01 && ci.cov > .01; if (cirrus.visible) { const u = cirrus.material.uniforms; u.uL.value.set(ci.base - o.y, ci.a * (1 - sstep(.9, 1, 1 - Math.abs(ci.base - o.y) / 400)) * (1 - .8 * sstep(12000, 26000, o.y)), covTh(clamp(ci.cov * 1.8, 0, 1)), 0); u.uCO.value.set(cox, coz); cirrus.renderOrder = o.y > ci.base ? -12 : -22; }
UT.uCS.value.set(cox, coz, covTh(clamp(cu.cov, .01, .99)), .66 * c1); UT.uCSh.value = cu.base + thk * .2; return im;
},
draw(dt, snap) {
if (snap || fr % 45 === 0) lights(V.org); m1.visible = m2.visible = this.on; const cam = V.cam; if (cube) { UC.uGc.value.copy(V.hemi.groundColor).multiplyScalar(.95); const n = snap ? 6 : 1; for (let i = 0; i < n; i++) { cubeF = (cubeF + 1) % 6; mEnv.uniforms.uIP.value.copy(FACE[cubeF]); UC.uPxA.value = .03; cube.texture.generateMipmaps = cubeF === 5 || snap && i === n - 1; const sl = UC.uSl.value, z = sl.z, w = sl.w; sl.z = 160; sl.w = .10; pass(mEnv, cube, cubeF); sl.z = z; sl.w = w; } }
if (!this.on) { fresh = 3; return; } sizes(); { const e = dunyaEfekt(), a = e && e.lP && e.lP.value, b = e && e.lC && e.lC.value; for (let i = 0; i < 2; i++) { const p = UC.uPa.value[i], c = UC.uPc.value[i]; if (a && b) { p.set(a[i].x, a[i].y, a[i].z, a[i].w * .03); c.set(b[i].x, b[i].y, b[i].z).multiplyScalar(.45); } else c.set(0, 0, 0); } } fr = (fr + 1) % 4096; const w = rt[0].width, h = rt[0].height, P0 = cam.projectionMatrix;
rotM.extractRotation(cam.matrixWorld); curP.copy(rotM).transpose().premultiply(P0); const jx = (HAL(fr % 8 + 1, 2) - .5) * 1.6 / w, jy = (HAL(fr % 8 + 1, 3) - .5) * 1.6 / h; jitM.makeTranslation(jx, jy, 0); UC.uIP.value.copy(P0).invert().premultiply(rotM); UO.uIP.value.copy(UC.uIP.value); UC.uIP.value.multiply(jitM);
UC.uJit.value = (fr * .61803) % 1; UC.uPxA.value = 2 / P0.elements[5] / h; pass(mMarch, rt[2]); UC.uIP.value.copy(UO.uIP.value);
const o = V.org, nxt = 1 - cur; UR.tCur.value = rt[2].texture; UR.tOld.value = rt[cur].texture; UR.uOP.value.copy(oldP); UR.uMv.value.set(o.x - oldO.x, o.y - oldO.y, o.z - oldO.z); const jump = UR.uMv.value.length() > 900; UR.uKeep.value = fresh > 0 || jump ? 0 : .90; if (fresh > 0) fresh--; pass(mRes, rt[nxt]); cur = nxt; oldP.copy(curP); oldO.set(o.x, o.y, o.z);
UO.tCl.value = rt[cur].texture; UO.uRP.value.copy(curP); UO.uMv.value.set(0, 0, 0); UO.uFw.value.set(-rotM.elements[8], -rotM.elements[9], -rotM.elements[10]); UO.uZ.value.set(P0.elements[10], P0.elements[14]);
},
quality() { if (!mMarch) return; Object.assign(mMarch.defines, mMarch.userData.nd(kd)); mMarch.needsUpdate = true; fresh = 3; },
shade(x, y, z, L) { const cu = LY.cu; if (cu.a < .05 || y > cu.base || L.y < .05) return 1; const k = (cu.base - y) / Math.max(L.y, .12), th = covTh(cu.cov); return 1 - .66 * cu.a * sstep(.012, .11, covAt(x + off.x + L.x * k, z + off.z + L.z * k) - th); },
at(x, y, z) {
if (!n3) n3 = noise3(); covMake(); const X = x + off.x, Z = z + off.z, X1 = X + 62 * Math.sin(Z * .0067 + y * .003), Z1 = Z + 62 * Math.sin(X * .0074 + y * .003), c = covAt(X1 + 34 * Math.sin(Z1 * .0171 - y * .012), Z1 + 34 * Math.sin(X1 * .0153 + y * .010)), wl = Math.hypot(WX.wx, WX.wz) || 1, wx = WX.wx / wl, wz = WX.wz / wl; let e = -9, h = 0, k = 0; const cu = LY.cu;
if (cu.a > .01 && cu.cov > .01) { const thk = Math.max(300, (cu.top - cu.base) * 1.12), v = (y - cu.base - mount(x, z, cu.base)) / thk, w = GL2 ? tri(X / 8192, (y * 1.25 + 700) / 8192, Z / 8192) - .5 : 0, s = (c - covTh(cu.cov)) / CLW + w * 1.05 * sstep(-.02, .30, v) - (1 - cu.a) * 1.5, z1 = clamp(s, 0, 1);
h = v; e = Math.min((z1 * .437 + Math.sqrt(z1 * (2 - z1)) * .58) * (.92 + .5 * w) + Math.min(s, 0) * 2 - v, (v + .012 + .05 * w) * 9); if (v < -.03 || v > 1.15) e = -9; }
const m = main(); if (m) { const t0 = sheetTop(m) + 150 - m.base, v = (y - m.base) / t0, s = (c - covTh(m.cov) + .10 * sstep(.8, .95, m.cov)) / .10 - (1 - m.a) * 2, g = Math.min(s * 1.2, (.78 + (c - .5) * 1.5 - v) * 2.6, (v + .06 + (c - .5) * .16) * 5); if (g > e) { e = g; h = v; k = 1; } }
for (const q of WX.cells) { const H = q.top - q.base, v = (y - q.base) / H; if (v < -.05 || v > 1.06) continue; const a2 = H * .10 * v * v, dx = x - q.x - wx * a2, dz = z - q.z - wz * a2; if (Math.abs(dx) > q.r * 3.2 || Math.abs(dz) > q.r * 3.2) continue; const b = GL2 ? tri(X / 11000 + q.s, y * .8 / 11000 + q.s, Z / 11000 + q.s) - .5 : 0, b2 = GL2 ? tri(X / 5200 + q.s, y / 5200 + q.s, Z / 5200 + q.s) - .5 : 0, a3 = H * .10 + q.r * .85 * sstep(.70, 1, v), g = Math.min(Math.max((1 - Math.hypot(dx, dz) / (q.r * (.66 - .20 * v + .10 * v * v))) * 1.5 + b * 1.7 + b2, (1 - Math.hypot(x - q.x - wx * a3, z - q.z - wz * a3) / (q.r * 1.55)) * 1.3 + b * .9 - Math.abs(v - .915) * 11 + .25), (1 - v) * 9, (v + .03) * 12) - (1 - sstep(0, .5, q.k)) * 2; if (g > e) { e = g; h = v; k = 2; } }
if (e < -.02) return 0; const f = (k > 1 ? .52 : 1) / NT, sh = y * .25, n = GL2 ? tri((X - wx * sh) * f, y * f, (Z - wz * sh) * f) : .5; return clamp((e - (1 - n) * lerp(k === 1 ? .5 : .58, k === 1 ? .85 : .80, sstep(-.02, .20, h)) - .05) * (k === 1 ? 3.2 : 5), 0, 1);
}
};
})();
const FX = (() => {
let pr = null, wi = null, bo = null, am = 0, sn = 0, fT = 0, fN = 6, boT = 0; const UR = { uBox: { value: 0 }, uPO: { value: v3() }, uV: { value: v3() }, uSn: { value: 0 }, uA: { value: 0 }, uC: { value: c3() } }, UW = { uIP: DOME.UD.uIP, uYg: { value: 0 }, uYs: { value: new THREE.Vector2() }, uA: { value: 0 }, uS: { value: new THREE.Vector2() }, uAsp: { value: 1.7 }, uRs: { value: 0 }, uVv: { value: v3(0, 0, -1) }, uRc: { value: c3() }, tNoi: { value: null } }, UB = { uA: { value: 0 } };
const B = 28, ph = v3(), vel = v3(), prev = v3(1e9, 0, 0), fl = v3(); let flash = 0, seq = [];
const cell = o => { let b = null, m = WX.th > .3 ? .35 * Math.random() : 0; for (const c of WX.cells) { const d = Math.hypot(c.x - o.x, c.z - o.z); if (c.k < .5 || d > 110000) continue; const w = Math.random() * c.k / (1 + d / 30000); if (w > m) { m = w; b = c; } } return b; };
return {
vel,
init() {
const n = 4200, r = rng(8), p = [], s = [], ix = []; for (let i = 0; i < n; i++) { const a = r(), b = r(), c = r(), d = r(); for (let k = 0; k < 4; k++) { p.push(a, b, c); s.push(k & 1 ? 1 : -1, k >> 1, d); } const q = i * 4; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); }
const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 3)); g.setIndex(ix);
pr = new THREE.Mesh(g, mat(`uniform vec3 uPO, uV; uniform float uSn, uA; attribute vec3 aS; varying vec3 vQ;
void main(){ vec3 r = mod(position * ${B}. - uPO, ${B}.) - ${B / 2}., t = uV * mix(.019, .007, uSn); float D = length(r), L = length(t); if (L > 1.9) t *= 1.9 / L; if (uSn > .5) t += normalize(uV) * .035; vec3 s = cross(normalize(t), r / D); float sl = length(s); s = sl > .02 ? s / sl : vec3(1., 0., 0.); float w = mix(.0022 + D * .0008, .018 + D * .0028, uSn);
vP = r + s * aS.x * w + t * (aS.y - .5); float keep = step(aS.z, uA); vQ = vec3(aS.x, aS.y * 2. - 1., smoothstep(1.2, 3., D) * (1. - smoothstep(${B * .33}, ${B / 2}., D)) * keep); gl_Position = keep > 0. ? projectionMatrix * viewMatrix * vec4(vP, 1.) : vec4(0., 0., -9., 1.); }`,
`uniform vec3 uC; uniform float uSn; varying vec3 vQ;\nvoid main(){ float a = mix((1. - vQ.x * vQ.x) * (1. - vQ.y * vQ.y) * .34, smoothstep(1., .1, length(vQ.xy)) * .95, uSn) * vQ.z; if (a < .01) discard; finish(uC * mix(1., 1.35, uSn), a); }`, UR, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); pr.frustumCulled = false; pr.renderOrder = 40; pr.visible = false; V.scene.add(pr);
const q = keep(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); UW.tNoi.value = T.noi;
wi = new THREE.Mesh(q, mat('void main(){ vP = vec3(position.xy, 0.); gl_Position = vec4(position.xy, 0., 1.); }', `uniform float uA, uAsp, uRs, uYg; uniform mat4 uIP; uniform vec2 uYs;  uniform vec2 uS; uniform vec3 uVv, uRc; uniform sampler2D tNoi;
void main(){ vec2 p = vP.xy * vec2(uAsp, 1.); float v = -uVv.z, f = 1.54; vec2 q = p - (abs(v) > .15 ? uVv.xy / v * f : uVv.xy * 9.); float r = length(q) + .10, z = uS.x * sign(v + .001);
float n = 0.; if (uA > .01) for (int i = 0; i < 3; i++) { float k = fract(z + float(i) / 3.), w = 1. - abs(k * 2. - 1.); n += w * texture2D(tNoi, q * (1.15 - k) * .34 + float(i) * .37 + vec2(0., uS.y)).a; }
float an = atan(q.y, q.x) / 6.2831853, s1 = texture2D(tNoi, vec2(an * 5., .11 / r + z * 1.0)).b * .6 + texture2D(tNoi, vec2(an * 13. + .3, .16 / r + z * 1.0)).b * .4; float d = smoothstep(.34, .86, n * .72), sk = smoothstep(.50, .85, s1) * smoothstep(.2, 1.1, r);
vec3 c = uInC * (1.14 - .34 * d + .22 * sk); float a = uA * (.12 + .62 * d + .30 * sk);
if (uRs > .01) { float R = 0.; for (int i = 0; i < 2; i++) { float K = i == 0 ? 230. : 410., u = an * K, id = floor(u), h = hash2(vec2(id, float(i) * 7. + 1.)), y = fract(h * 13.7 + .55 / r + z * (2. + floor(h * 2.))), x = abs(fract(u) - .5) * 2., w = 1. - smoothstep(.0, .75, x); R += w * smoothstep(.0, .5, y) * smoothstep(1., .75, y) * step(.45, fract(h * 91.3)); } R *= smoothstep(.30, 1.1, r) * uRs * .085; c = mix(c, uRc * 1.15, R / max(a + R, .001)); a = a + R * (1. - a); }
if (uYg > .01) {
vec4 w4 = uIP * vec4(vP.xy, 1., 1.); vec3 e = normalize(w4.xyz / w4.w); float az = atan(e.x, e.z) / 6.2831853, ty = e.y / max(length(e.xz), .25), q = 0.;
for (int i = 0; i < 3; i++) {
float K = i == 0 ? 420. : i == 1 ? 760. : 1240., fi = float(i), u = az * K + ty * uYs.x * K * .055 + fi * .37, id = floor(u), h = hash2(vec2(id, fi * 7. + 3.)), y = fract(ty * (1.7 + 1.1 * fi) + uT * (3.1 - .5 * fi) + h * 17.), x = abs(fract(u) - .5) * 2.;
q += (1. - smoothstep(.0, .42, x)) * smoothstep(0., .25, y) * smoothstep(.55, .28, y) * step(.42, fract(h * 53.7)) * (1. - .22 * fi);
}
float gr = texture2D(tNoi, vec2(az * 6. + uT * .015, ty * .5 + uT * .10)).a, ar = uYg * (q * .11 * (.35 + 1.3 * smoothstep(.3, .75, gr)) + .025) * (1. - smoothstep(.55, 1.4, abs(ty)));
c = mix(c, uRc * 1.08, ar / max(a + ar, .001)); a = a + ar * (1. - a);
}
finish(c, a); }`, UW, { transparent: true, depthWrite: false, depthTest: false })); wi.frustumCulled = false; wi.renderOrder = 50; wi.visible = false; V.scene.add(wi);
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
if (pr.visible) { const w = WX, fall = sn ? 1.4 : 8.5, wx = w.wx * .8, wz = w.wz * .8; ph.x = mod(ph.x + (vel.x - wx) * dt, B); ph.y = mod(ph.y + (vel.y + fall) * dt, B); ph.z = mod(ph.z + (vel.z - wz) * dt, B); UR.uPO.value.copy(ph); UR.uV.value.set(wx - vel.x, -fall - vel.y, wz - vel.z); UR.uSn.value = sn; UR.uA.value = clamp(am * [.45, .75, 1][qual], 0, 1); const c = U.uOvcC.value, a = U.uAmb.value, q = U.uOvc.value; if (WX.sand > WX.snow) UR.uC.value.copy(U.uInC.value).multiplyScalar(.8); else { const f = sn ? 1.45 : .92; UR.uC.value.setRGB(lerp(a.r, c.r, q) * f + .005, lerp(a.g, c.g, q) * f * 1.03 + .006, lerp(a.b, c.b, q) * f * 1.07 + .008); } UR.uC.value.addScalar(flash > 0 ? .3 * U.uFl.value.w : 0); }
UW.uA.value = Math.max(im * .8, WX.sand * .34 * (1 - sstep(700, 1500, o.y - st.gy))); const sp = Math.hypot(vel.x, vel.y, vel.z); UW.uRs.value = pr.visible ? am * sstep(60, 260, sp) * (sn ? .4 : 1) : 0; UW.uRc.value.copy(UR.uC.value); UW.uYg.value = pr.visible && !sn ? am * (1 - UW.uRs.value) : 0; UW.uYs.value.x = clamp((WX.wx * V.cam.matrixWorld.elements[0] + WX.wz * V.cam.matrixWorld.elements[2]) / 9, -1.5, 1.5); wi.visible = UW.uA.value > .03 || UW.uRs.value > .05 || UW.uYg.value > .03; UW.uAsp.value = V.cam.aspect; { const e = V.cam.matrixWorld.elements, l = sp || 1; UW.uVv.value.set((vel.x * e[0] + vel.y * e[1] + vel.z * e[2]) / l, (vel.x * e[4] + vel.y * e[5] + vel.z * e[6]) / l, (vel.x * e[8] + vel.y * e[9] + vel.z * e[10]) / l); } UW.uS.value.x = (UW.uS.value.x + dt * (.05 + sp / 260)) % 1; UW.uS.value.y = (UW.uS.value.y + dt * .01) % 1;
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
st.gy += (GEO.h(o.x, o.z) - st.gy) * (snap ? 1 : 1 - Math.exp(-dt / 6)); const m = CL.main(), cu = CL.LY.cu, vis = Math.max(120, WX.vis * (1 + Math.max(0, WX.vis - 15000) / 24000) * (1 + .55 * WX.rain + .45 * WX.snow)), bt = 3.3 / vis, bb = Math.min(bt, 3.3 / 85000), low = Math.max(0, bt - bb * Math.exp(-st.gy / 1500)), dust = WX.sand, hc = dust > .05 ? st.gy + 900 : m ? m.base + 60 : cu.a > .2 && cu.cov > .1 && vis > 4000 ? cu.base : st.gy + (vis < 4000 ? 260 : 1500);
if (snap || frame % 20 === 0) { let g = GEO.h(o.x, o.z); for (let i = 0; i < 10; i++) g = Math.min(g, Math.max(0, GEO.h(o.x + Math.cos(i * 2.4) * (900 + 620 * i), o.z + Math.sin(i * 2.4) * (900 + 620 * i)))); st.gm = Math.max(0, g); } const mist = WX.tod < 12 && !m && dust < .05 && vis > 4000 ? sstep(-7, 0, WX.el) * sstep(17, 9, WX.el) : 0, low2 = lerp(low, 3.3 / 5200, mist), hc2 = lerp(hc, (snap ? st.gm : lerp(st.gs || st.gm, st.gm, .02)) + 55, mist); st.gs = snap ? st.gm : lerp(st.gs || st.gm, st.gm, k * .3); st.mist = mist;
st.b = lerp(st.b || bb, bb, k); st.bl = snap ? low2 : lerp(st.bl, low2, k); st.hc = lerp(st.hc, hc2, snap ? 1 : k * .4); const fg = Math.max(dust, sstep(4000, 1500, WX.vis) * (1 - dust)); U.uFg.value = snap ? fg : lerp(U.uFg.value, fg, k); st.w = lerp(st.w, dust > .05 ? 1100 : vis < 4000 ? 160 : lerp(420, 150, mist), k);
const tul = U.uFg.value > .02 ? lerp(1, dust > .05 ? .42 : .05, U.uFg.value * (dust > .05 ? sstep(st.hc + 40, st.hc + 380, o.y) : sstep(st.hc - 150, st.hc + 60, o.y))) : 1; st.tul = tul; U.uHz.value.set(st.b, st.w, st.bl * tul, st.hc);
const elH = -Math.acos(6371000 / (6371000 + Math.max(o.y, 0))), hz = SKY.haze(st.b);
if (snap || hz || Math.abs(WX.y - SKY.cur.mu) > .012 || Math.abs(o.y - SKY.cur.h) > 2500) { SKY.set(WX.y, o.y, elH); SKY.all(); st.key = 1; } else if (SKY.busy || Math.abs(WX.y - SKY.cur.mu) > 2e-4 || Math.abs(o.y - SKY.cur.h) > Math.max(30, o.y * .015)) { if (!SKY.busy) SKY.set(WX.y, o.y, elH); if (SKY.rows(V.q === 0 ? 2 : 4)) st.key = 1; }
U.uElH.value = SKY.cur.elH; st.el = WX.el; const g = st.gain = gainOf(WX.el), nig = WX.night; st.G = I0 * g * .86; U.uSkyK.value = st.G / SKY.cur.g; const hl = Math.hypot(sunD.x, sunD.z) || 1; U.uSunH.value.set(sunD.x / hl, sunD.z / hl); U.uSunT.value.copy(sunD);
U.uRag.value.set(m ? clamp(WX.rain * 1.1, 0, .82) * m.a : 0, st.gs + 215, 105, 0);
const lst = (WX.tod + 4) * PI / 12, cl = Math.cos(lst), sl = Math.sin(lst), cp = Math.cos(38 * D2R), sp = Math.sin(38 * D2R); DOME.UD.uMW.value.set(-sl, cl, 0, cp * cl, cp * sl, sp, sp * cl, sp * sl, -cp);
const mh = (WX.tod - 23.4) * PI / 12, me = -Math.cos(.05) * Math.sin(mh), my = Math.sin(38 * D2R) * .05 + cp * Math.cos(mh), mz = .32 * Math.cos(mh) + .35, mo = U.uMoon.value.set(me, my * .50, mz).normalize(), mi = sstep(-.02, .18, mo.y) * sstep(-3, -9, WX.el); U.uMoonC.value.setRGB(.400, .465, .590).multiplyScalar(mi);
SKY.trans(Math.max(20, o.y), WX.y, t3); const di = I0 * Math.min(g, 3.3) * sstep(-1.8, 1.2, WX.el + (o.y > 3000 ? 1.5 : 0)); U.uSunR.value.setRGB(t3[0] * di, t3[1] * di, t3[2] * di);
if (WX.el < -2.5) { litD.copy(mo); U.uSunC.value.copy(U.uMoonC.value); } else { litD.copy(sunD); U.uSunC.value.copy(U.uSunR.value); } U.uSun.value.copy(litD);
if (st.key || !st.k) { st.key = 0; st.k = 1; let w = 0; const e = st.a; e[0] = e[1] = e[2] = 0; for (let q = 0; q < 4; q++) { const h = (q === 0 ? 6 : q === 1 ? 20 : q === 2 ? 40 : 65) * D2R; for (let a = 0; a < 6; a++) { SKY.look(h, (a + .5) / 6 * PI, a3); const s = Math.sin(h) * Math.cos(h); w += s; for (let i = 0; i < 3; i++) e[i] += a3[i] * s; } } for (let i = 0; i < 3; i++) e[i] /= w; }
const bh = sstep(1, -5, WX.el), tn = U.uSkT.value.set(lerp(.90, .62, bh), lerp(1, 1.16, bh), lerp(1.03, .92, bh));
const nf = nig * nig, am = U.uAmb.value.setRGB(st.a[0] * lerp(1, .74, bh), st.a[1] * lerp(1, 1.10, bh), st.a[2] * lerp(1, .92, bh)).multiplyScalar(I0 * g * 1.12); U.uNig.value.setRGB(.0060 * nf + .0064 * mi, .0104 * nf + .0112 * mi, .0186 * nf + .0196 * mi); am.r += U.uNig.value.r + .020 * nf; am.g += U.uNig.value.g + .024 * nf; am.b += U.uNig.value.b + .030 * nf; { const l = am.r * .3 + am.g * .59 + am.b * .11, F = lerp(.092, .040, nf) - l; if (F > 0) { am.r += F * .86; am.g += F * .98; am.b += F * 1.25; } }
const covr = m ? sstep(.5, .95, m.cov) * m.a : 0, T1 = m ? CL.sheetTop(m) : 0, thick = m ? T1 - m.base : 0, tr = lerp(.44, .25, sstep(200, 2600, thick)) * (WX.th ? .47 : 1) * (1 + .45 * clamp(WX.snow * 1.3, 0, 1)), sy = Math.max(litD.y, 0), sc = U.uSunC.value, oc = U.uOvcC.value; oc.setRGB((sc.r * sy * .92 + am.r) * tr + .040 * nf, (sc.g * sy * .96 + am.g) * tr + .037 * nf, (sc.b * sy + am.b) * tr + .037 * nf); { const l = oc.r * .3 + oc.g * .59 + oc.b * .11; oc.r = lerp(oc.r, l * .97, .6); oc.g = lerp(oc.g, l, .6); oc.b = lerp(oc.b, l * 1.05, .6); const F = .058 - l; if (F > 0) { oc.r += F * .92; oc.g += F; oc.b += F * 1.14; } }
{ const k = U.uKrI.value = clamp(UT.uSnowK.value * 1.35, 0, 1); if (k > .01) { const l = (oc.r * .3 + oc.g * .59 + oc.b * .11) * (1 + .20 * k); oc.r = lerp(oc.r, l * .985, k); oc.g = lerp(oc.g, l, k); oc.b = lerp(oc.b, l * 1.035, k); } }
{ const f = U.uFl.value.w * .18; oc.r += f * .82; oc.g += f * .88; oc.b += f; }
if (m) U.uLay.value.set(m.base, Math.max(m.base + 50, T1), covr); else U.uLay.value.set(1e6, 1.1e6, 0); const hin = m ? clamp((o.y - m.base) / Math.max(100, T1 - m.base), 0, 1) : 1; U.uOvc.value = covr * (1 - sstep(.35, 1, hin));
const br = m ? hin * hin : 1, ic = U.uInC.value; ic.setRGB(lerp(oc.r, sc.r * (.16 + .34 * sy) + am.r * .85, br), lerp(oc.g, sc.g * (.16 + .34 * sy) + am.g * .85, br), lerp(oc.b, sc.b * (.16 + .34 * sy) + am.b * .85, br)); { const l = ic.r * .3 + ic.g * .59 + ic.b * .11, k = .75 * sstep(6, -4, WX.el); ic.r = lerp(ic.r, l * .96, k); ic.g = lerp(ic.g, l, k); ic.b = lerp(ic.b, l * 1.08, k); }
{ const q = U.uFg.value * (1 - dust) * .82; if (q > .01) { const l = (ic.r * .3 + ic.g * .59 + ic.b * .11) * 1.16; ic.r = lerp(ic.r, l * .955, q); ic.g = lerp(ic.g, l, q); ic.b = lerp(ic.b, l * 1.055, q); const u = .62 * U.uFg.value * (1 - dust) * (1 - sstep(st.hc, st.hc + st.w, o.y)); sc.r *= 1 - u; sc.g *= 1 - u; sc.b *= 1 - u; } }
if (WX.th) { const l = (ic.r * .3 + ic.g * .59 + ic.b * .11) * .52; ic.r = lerp(ic.r * .52, l * .96, .75); ic.g = lerp(ic.g * .52, l, .75); ic.b = lerp(ic.b * .52, l * 1.07, .75); const f = U.uFl.value.w * .25; ic.r += f; ic.g += f; ic.b += f * 1.1; }
if (dust > .01) { const l = (sc.r * .30 + sc.g * .42 + sc.b * .08) * (.24 + .5 * sy) + (am.r * .3 + am.g * .5 + am.b * .2) * .75; ic.r = lerp(ic.r, l * .530, dust); ic.g = lerp(ic.g, l * .435, dust); ic.b = lerp(ic.b, l * .325, dust); const u = dust * (1 - sstep(st.hc, st.hc + st.w * 1.5, o.y)); sc.r *= 1 - .62 * u; sc.g *= 1 - .66 * u; sc.b *= 1 - .72 * u; am.r *= 1 - .30 * u; am.g *= 1 - .40 * u; am.b *= 1 - .54 * u; }
U.uIn.value = st.im > .004 ? (.0105 + .0055 * Math.sin(o.x / 210 + o.y / 95) * Math.sin(o.z / 240 - o.y / 130)) * st.im * st.im + .0006 * st.im : 0; /* thicker and thinner places inside, so a loop through a cloud is not one plain white picture */ U.uCY.value = o.y; U.uOW.value.set(mod(o.x, P), mod(o.z, P)); UT.uOG.value.set(o.x, o.z);
lowOD = st.bl * Math.max(0, st.hc + st.w * .5 - o.y) * 2; DOME.UD.uStar.value = sstep(-5, -13, WX.el) * (1 - .4 * mi); DOME.UD.uRb.value = lerp(DOME.UD.uRb.value, clamp(WX.rain * 3, 0, 1) * (1 - U.uOvc.value) * (m && o.y > m.base ? 0 : 1) * sstep(1, 6, WX.el) * (1 - st.im), k);
const ex = (1 + .30 * sstep(8, -8, WX.el)) * lerp(1, 1.16, U.uOvc.value * (1 - nig)); st.expo = st.expo ? lerp(st.expo, ex, snap ? 1 : 1 - Math.exp(-dt / 1.2)) : ex; R.toneMappingExposure = st.expo;
const L = V.sunLight, pm = W.me || o, sv = (1 - .97 * U.uOvc.value) * (1 - .85 * st.im) * CL.shade(pm.x, pm.y, pm.z, litD) * (1 - .55 * dust * U.uFg.value * (1 - sstep(st.hc, st.hc + st.w, o.y))); st.sv = lerp(st.sv, sv, snap ? 1 : 1 - Math.exp(-dt * 3)); const mx = Math.max(sc.r, sc.g, sc.b, 1e-4); L.color.setRGB(sc.r / mx, sc.g / mx, sc.b / mx); L.intensity = mx * st.sv * sstep(-.03, .02, litD.y); V.sunCol.copy(L.color); V.sunDir.copy(litD); V.sunI = L.intensity; api.sun.copy(litD);
const H = V.hemi, q = Math.max(U.uOvc.value, 0), fw = U.uFl.value.w * .35, gc = GEO.sea(o.x, o.z) ? [.10, .14, .17] : GEO.iklim(o.x, o.z) === 'col' ? [.42, .30, .18] : [.20, .21, .17]; H.color.setRGB(lerp(am.r, oc.r, q) + fw, lerp(am.g, oc.g, q) + fw, lerp(am.b, oc.b, q) + fw * 1.2); H.groundColor.setRGB(gc[0], gc[1], gc[2]).multiplyScalar(1.25); H.groundColor.r *= H.color.r + sc.r * sy * st.sv; H.groundColor.g *= H.color.g + sc.g * sy * st.sv; H.groundColor.b *= H.color.b + sc.b * sy * st.sv; { const kb = .85 * Math.max(m ? covr * sstep(T1 - 300, T1 + 300, o.y) : 0, cu.a * clamp(cu.cov * 1.3, 0, 1) * sstep(cu.base, cu.top, o.y)), w = .30 + .55 * sy; if (kb > .01) { H.groundColor.r = lerp(H.groundColor.r, sc.r * w + am.r * .7, kb); H.groundColor.g = lerp(H.groundColor.g, sc.g * w + am.g * .7, kb); H.groundColor.b = lerp(H.groundColor.b, sc.b * w + am.b * .7, kb); } } H.intensity = 1.25 + .45 * sstep(16, 3, WX.el) * sstep(-9, -3, WX.el);
for (const p of mirrors) { p.sun.color.copy(L.color); p.sun.intensity = L.intensity; p.sun.position.copy(litD).multiplyScalar(50); p.hemi.color.copy(H.color); p.hemi.groundColor.copy(H.groundColor); p.hemi.intensity = H.intensity; }
shadow(L); fog(o);
}
const GAL = { x: 0, z: 0, r: 0, on: false }, sx = v3(), sy2 = v3(), UPY = v3(0, 1, 0), sdir = v3(); let picOf = null, taraT = 0;
const own = o => o.material && !Array.isArray(o.material) && o.material.isShaderMaterial;
function tara(E) { for (const g of V.scene.children) { if (!g.visible || own(g) || g.isLight || g.userData.noShadow) continue; const p = g.position, d = Math.hypot(p.x - sdir.x, p.z - sdir.z); if (d > E * 2 + 200 && !g.isInstancedMesh && (p.x || p.z)) continue; g.traverse(m => { if (!m.isMesh || m.castShadow || m.userData.noShadow === true) return; const t = Array.isArray(m.material) ? m.material[0] : m.material; if (!t || t.transparent || t.isMeshBasicMaterial || t.isShaderMaterial && !m.customDepthMaterial) return; m.castShadow = true; m.receiveShadow = true; }); } }
function shadow(L) {
const o = V.org, cam = V.cam, me = W.me && W.me.alive && Math.hypot(W.me.x - o.x - cam.position.x, W.me.y - o.y - cam.position.y, W.me.z - o.z - cam.position.z) < 300 ? W.me : null, ex = o.x + cam.position.x, ey = o.y + cam.position.y, ez = o.z + cam.position.z; let E = 48, on = qual > 0 && L.intensity > .05; GU.uCam.value.copy(cam.position);
if (me && me.J) { tv.set(me.x - o.x, me.y - o.y, me.z - o.z); E = me.J.len * .62 + 3; }
else if (V.odak) { tv.set(V.odak.x - o.x, V.odak.y - o.y, V.odak.z - o.z); E = clamp(V.odak.r || 50, 20, 500); }
else { cam.getWorldDirection(sdir); const agl = Math.max(1, ey - GEO.h(ex, ez)), d = agl < 12 ? 42 : clamp(agl / Math.max(.06, -sdir.y), 42, 1100), l = Math.hypot(sdir.x, sdir.z) || 1, c = agl < 12 ? 36 : Math.min(d * Math.max(l, .001) * .92, 900); if (agl > 1400) on = false; E = 48 * Math.pow(1.35, Math.ceil(Math.log(clamp(d * .72, 48, 640) / 48) / Math.log(1.35) - .001)); const x = ex + sdir.x / l * c, z = ez + sdir.z / l * c; tv.set(x - o.x, GEO.h(x, z) + 2 - o.y, z - o.z); }
GAL.on = on; GAL.x = tv.x + o.x; GAL.z = tv.z + o.z; GAL.r = E; if (L.shadow.autoUpdate !== on) L.shadow.autoUpdate = on;
if (!on) { if (tv.lengthSq() > 1e8) tv.set(0, 0, 0); L.target.position.copy(tv); L.position.copy(tv).addScaledVector(litD, 60); L.target.updateMatrixWorld(); L.shadow.matrix.set(0, 0, 0, -9, 0, 0, 0, -9, 0, 0, 0, 0, 0, 0, 0, 1); GU.uGo.value.x = 0; return; }
const size = [1024, 1024, 2048, Math.min(4096, R.capabilities.maxTextureSize)][kd], c = L.shadow.camera, tx = 2 * E / size, far = E * 2 + 260; if (L.shadow.mapSize.x !== size) { L.shadow.mapSize.set(size, size); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
sx.crossVectors(UPY, litD).normalize(); sy2.crossVectors(litD, sx); { const a = tv.x + o.x, b = tv.y + o.y, q = tv.z + o.z, u = sx.x * a + sx.y * b + sx.z * q, v = sy2.x * a + sy2.y * b + sy2.z * q; tv.addScaledVector(sx, Math.round(u / tx) * tx - u).addScaledVector(sy2, Math.round(v / tx) * tx - v); }
L.target.position.copy(tv); L.position.copy(tv).addScaledVector(litD, E + 200); L.target.updateMatrixWorld(); if (c.right !== E || c.far !== far) { c.left = -E; c.right = E; c.top = E; c.bottom = -E; c.near = 5; c.far = far; c.updateProjectionMatrix(); L.shadow.bias = -.0006 * 80 / far - .00004; L.shadow.normalBias = clamp(tx * 1.2, .05, .3); }
if (me) { const g = typeof MAIN !== 'undefined' && MAIN.pic ? MAIN.pic(me) : null; if (g && g !== picOf) { picOf = g; g.traverse(m => { if (m.isMesh && m.material && !m.material.transparent && m.userData.noShadow !== true) { m.castShadow = true; m.receiveShadow = true; } }); } }
else if (frame - taraT > 40 || frame < taraT) { taraT = frame; const k = sdir.x, q = sdir.y, w = sdir.z; sdir.copy(tv); tara(E); sdir.set(k, q, w); }
const mp = L.shadow.map; GU.tGol.value = mp ? mp.texture : null; GU.uGM.value = L.shadow.matrix; GU.uGk.value = Math.max(1, size / 2048); GU.uGo.value.set(mp ? clamp(st.sv * 1.4, 0, 1) * sstep(.02, .10, litD.y) : 0, 1 / size, .10 / far, far * .055 / tx);
}
function fog(o) {
const f = V.scene.fog; V.cam.getWorldDirection(tv); const e = Math.max(Math.asin(clamp(tv.y, -1, 1)), .02), az = Math.acos(clamp((tv.x * U.uSunH.value.x + tv.z * U.uSunH.value.y) / (Math.hypot(tv.x, tv.z) + 1e-5), -1, 1)), sk = SKY.look(e, az, a3), G = st.G, ov = U.uOvc.value, oc = U.uOvcC.value, am = U.uAmb.value, sc = U.uSunC.value, n = U.uNig.value, ic = U.uInC.value, ym = (o.y + Math.min(o.y, st.gy)) / 2;
const bA = st.b * Math.exp(-ym / 1500) + 1e-5, bL = st.bl * (st.tul || 1) * (1 - sstep(st.hc, st.hc + st.w, ym)), t = bL / (bA + bL + 1e-9), i = U.uIn.value, ti = i / (i + bA + bL), fg = U.uFg.value, one = (l, a, c, ovc, w, inc) => { const clear = lerp(l * G + w, lerp((l * G + w) * .55 + a * .55 + c * .1, inc, fg), t); return lerp(lerp(clear, ovc * .82, ov), inc, ti); };
f.density = bA + bL + i; { const q = U.uSkT.value; sk[0] *= q.x; sk[1] *= q.y; sk[2] *= q.z; const u = U.uSunT.value, lo = sstep(.30, .05, u.y) * sstep(-.10, 0, u.y); if (lo > 0) { const t2 = sstep(.15, .85, .5 - .5 * Math.cos(az)); sk[0] *= lerp(1, lerp(1.10, .50, t2), lo); sk[1] *= lerp(1, lerp(1, .66, t2), lo); sk[2] *= lerp(1, lerp(.88, .96, t2), lo); } } f.color.setRGB(one(sk[0], am.r, sc.r, oc.r, n.r, ic.r), one(sk[1], am.g, sc.g, oc.g, n.g, ic.g), one(sk[2], am.b, sc.b, oc.b, n.b, ic.b)); env.fog = f.density;
}
const EU = { uEnvC: UT.uEnvC, uEnvE: UT.uEnvE, uEnvA: { value: c3() }, uEnvG: { value: c3() }, uSunW: { value: v3(0, 1, 0) }, uSunL: { value: c3() } };
const ENVGLSL = `
uniform samplerCube uEnvC; uniform float uEnvE; uniform vec3 uEnvA, uEnvG, uSunW, uSunL;
vec3 wEnv(vec3 d, float r){ vec3 c = textureCubeLodEXT(uEnvC, d, r * 5.2).rgb; return uEnvE > .5 ? c * c * 4. : c; }
vec3 wSpec(vec3 N, vec3 V, float rough, vec3 F0){ float nv = clamp(dot(N, V), 0., 1.); vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 k = vec2(-1.04, 1.04) * a + r.zw; return wEnv(reflect(-V, N), rough) * (F0 * k.x + k.y); }
`;
const glare = { x: 0, y: 0, on: 0, r: 0, g: 0, b: 0, w: 0, el: 45, moon: 0 }, grade = { exp: 1, tint: [1, 1, 1], golge: [1, 1, 1], contrast: 1, sat: 1, bloom: .3, vig: .2, haze: 0, gece: 0, ad: 'gun' };
const GR = [[-90, .95, .985, 1.06, .92, .97, 1.09, 1.02, .92, .62, .30], [-9, .95, .985, 1.06, .92, .97, 1.09, 1.02, .93, .62, .30], [-4, .98, .99, 1.04, .94, .98, 1.08, 1.02, .98, .55, .26], [0, 1.03, 1., .98, .96, .985, 1.05, 1.03, 1.0, .62, .24], [7, 1.03, 1., .97, .96, .99, 1.05, 1.12, 1.04, .52, .20], [20, 1.01, 1., .985, .975, .995, 1.03, 1.12, 1.02, .34, .17], [45, 1., 1., 1., .98, 1., 1.02, 1.12, 1.00, .30, .16], [90, 1., 1., 1., .98, 1., 1.02, 1.12, 1.00, .30, .16]];
const gw = new Float64Array(10), rm = new THREE.Matrix4(); let occ = 1, occT = 1, gn = 0;
function outAir(dt, snap) {
const o = V.org, cam = V.cam, k = snap ? 1 : 1 - Math.exp(-dt * 1.5), night = WX.el < -2.5, L = night ? U.uMoon.value : U.uSunT.value, H = V.hemi;
EU.uEnvC.value = CL.cube; UT.uEnvM.value = CL.cube ? 1 : 0; EU.uEnvE.value = CL.UC.uEnvE.value; EU.uEnvA.value.copy(H.color).multiplyScalar(H.intensity); EU.uEnvG.value.copy(H.groundColor).multiplyScalar(H.intensity); EU.uSunW.value.copy(U.uSun.value); EU.uSunL.value.copy(V.sunCol).multiplyScalar(V.sunI);
if (snap || (frame & 3) === 0) { let t = 1; const L2 = Math.max(L.y, 0); if (L.y < .5) for (let i = 0, d = 250; i < 12 && t > 0; i++, d *= 1.5) if (GEO.h(o.x + L.x * d, o.z + L.z * d) > o.y + L.y * d + d * d / 12742000) t = 0; if (t > 0) { let a = 0; for (let i = 0, d = 60; i < 14; i++, d = d * 1.42 + 20) a += CL.at(o.x + L.x * d, o.y + L.y * d, o.z + L.z * d) * Math.min(d * .42 + 20, 400); t = Math.exp(-a * .006); } occT = t * sstep(-.030, .004, L.y - U.uElH.value) * (L2 >= 0 ? 1 : 0); }
occ = snap ? occT : lerp(occ, occT, 1 - Math.exp(-dt * 7)); const e = cam.matrixWorld.elements, p = cam.projectionMatrix.elements, x = L.x * e[0] + L.y * e[1] + L.z * e[2], y = L.x * e[4] + L.y * e[5] + L.z * e[6], z = -(L.x * e[8] + L.y * e[9] + L.z * e[10]);
if (z > .05) { glare.x = (p[0] * x - p[8] * z) / z; glare.y = (p[5] * y - p[9] * z) / z; } const r = Math.hypot(glare.x, glare.y), c = night ? U.uMoonC.value : U.uSunR.value; glare.on = z > .05 ? occ * (1 - U.uOvc.value) * (1 - .9 * st.im) * (1 - .8 * U.uFg.value) : 0; glare.w = z > .05 ? Math.max(0, 1 - r / 1.6) : 0; glare.r = c.r; glare.g = c.g; glare.b = c.b; glare.el = WX.el; glare.moon = night ? 1 : 0;
let i = 1; while (i < GR.length - 1 && WX.el > GR[i][0]) i++; const a = GR[i - 1], b = GR[i], t = clamp((WX.el - a[0]) / (b[0] - a[0]), 0, 1), ov = U.uOvc.value * (1 - WX.night), sd = U.uFg.value * WX.sand, W0 = gw; for (let q = 0; q < 10; q++) W0[q] = lerp(a[q + 1], b[q + 1], t);
W0[0] = lerp(W0[0], .98, ov * .8); W0[2] = lerp(W0[2], 1.03, ov * .8); W0[6] *= 1 - .05 * ov; W0[7] *= 1 - .14 * ov - .1 * WX.th; W0[6] += .05 * WX.th; if (sd > 0) { W0[0] *= 1 + .05 * sd; W0[2] *= 1 - .08 * sd; }
grade.exp = 1; for (let q = 0; q < 3; q++) { grade.tint[q] = lerp(grade.tint[q], W0[q], k); grade.golge[q] = lerp(grade.golge[q], W0[q + 3], k); } grade.contrast = lerp(grade.contrast, W0[6], k); grade.sat = lerp(grade.sat, W0[7], k); grade.bloom = lerp(grade.bloom, W0[8], k); grade.vig = lerp(grade.vig, W0[9], k); grade.haze = Math.max(st.im, U.uFg.value * .6); grade.gece = WX.night; grade.ad = WX.el < -9 ? 'gece' : WX.el < -1 ? 'mavi' : WX.el < 9 ? WX.tod < 12 ? 'safak' : 'altin' : WX.el < 22 && WX.tod < 12 ? 'sabah' : 'gun';
}
function rough(x, y, z) { const c = CL.at(x, y, z); let s = c * (WX.th ? .75 : .42); for (const q of WX.cells) { const d = Math.hypot(x - q.x, z - q.z) / q.r; if (d < 2 && y < q.top + 600) s = Math.max(s, q.k * (.25 + .75 * sstep(.05, .5, c)) * (1 - sstep(.7, 2, d))); } const a = y - GEO.h(x, z); if (a < 900 && WX.el > 5) s = Math.max(s, (.05 + WX.wind * .011) * (1 - a / 900)); return clamp(s, 0, 1); }
let mapPix = null, mapRow = 0; const MP = 768;
function mapWork(ms) {
if (!mapPix) mapPix = new Uint8ClampedArray(MP * MP * 4); const s = 300000 / MP, q = [0, 0, 0, 0, 0, 0, 0], end = performance.now() + ms, hh = mapWork.h || (mapWork.h = [new Float32Array(MP + 1), new Float32Array(MP + 1), new Float32Array(MP * 4)]);
while (mapRow < MP && performance.now() < end) {
const j = mapRow++, z = -150000 + (j + .5) * s, H = hh[0], pv = hh[1], N = hh[2]; for (let i = 0; i < MP; i++) { GEO.all(-150000 + (i + .5) * s, z, s * .5, q); H[i] = Math.max(q[0], q[1]); N[i * 4] = q[0] - Math.max(q[1], -9999); N[i * 4 + 1] = q[5]; N[i * 4 + 2] = q[2]; N[i * 4 + 3] = q[6]; } H[MP] = H[MP - 1]; if (!j) pv.set(H);
for (let i = 0; i < MP; i++) { const x = -150000 + (i + .5) * s, h = H[i], w = N[i * 4], gx = (H[i + 1] - h) / s, gz = (h - pv[i]) / s, sh = clamp((.62 + 1.9 * (gx + gz)) / Math.sqrt(1 + gx * gx + gz * gz), .12, 1.35); let r, g, b;
if (w < 0) { const d = -w, k = Math.exp(-d / 9), e = Math.exp(-d / 60), or = GEO.iklim(x, z) === 'ada' || N[i * 4 + 2] < -9000 ? 1 : 0; r = 16 + 40 * k; g = 52 + 34 * e + 78 * k * (.6 + .4 * or); b = 86 + 34 * e + 60 * k; if (h > 1) { r = 40; g = 100; b = 140; } }
else { const t = clamp(h / 3200, 0, 1); if (N[i * 4 + 3] > .5) { r = 196 + 30 * t; g = 162 + 10 * t; b = 116; if (h > 700) { r = 168; g = 112; b = 80; } } else { const f = N[i * 4 + 1]; const v = h < 420 ? ((hash(Math.floor(x / 700 + z / 2600), Math.floor(z / 600 - x / 3100)) - .5) * 26 * (1 - f)) : 0; r = lerp(148 + v, 62, f); g = lerp(140 + v * .7, 82, f); b = lerp(92 + v * .4, 50, f); if (h > 900) { const u = sstep(900, 1600, h); r = lerp(r, 138, u); g = lerp(g, 130, u); b = lerp(b, 118, u); } if (h > 1650) { const u = sstep(1650, 2000, h); r = lerp(r, 240, u); g = lerp(g, 244, u); b = lerp(b, 250, u); } if (GEO.iklim(x, z) === 'ada') { r += 14; g += 12; } } const e = .42 + .82 * sh; r *= e; g *= e; b *= e; if (N[i * 4 + 2] < 420) { r = lerp(r, 236, .35); g = lerp(g, 220, .35); b = lerp(b, 180, .35); } }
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
_cl: CL, _ter: TER, zem: ZEM, env, U, sun: v3(.4, .7, .3), HAVALAR, WX, get stats() { return { rings: TER.draws, tris: Math.round(TER.tris), low: TER.low, pending: TER.pending, puffs: CL.n, obj: OBJ.n, agac: AGAC.n, wait: OBJ.wait, im: st.im, ms: api.ms, last: api.last.map(v => +v.toFixed(2)), expo: st.expo }; }, ms: 0, last: [0, 0, 0],
get inCloud() { return st.im; },
async init(v) {
V = v; R = V.renderer; GL2 = R.capabilities.isWebGL2; qual = clamp(V.q === undefined ? 1 : V.q | 0, 0, 2); ult = V.ultra && qual > 1 ? 1 : 0; kd = qual + ult; U.uUl.value = ult; genis = GL2 && (!!ult || typeof MAIN !== 'undefined' && !!MAIN.guclu && MAIN.guclu() !== 'hayir'); V.sunCol = c3(1, 1, 1); V.sunDir = v3(0, 1, 0); V.sunI = 1; SKY.init(); U.uSky.value = SKY.tex; await makeTextures();
V.sunLight = new THREE.DirectionalLight(0xffffff, 1.7); V.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x77756a, .6); V.scene.add(V.sunLight, V.sunLight.target, V.hemi); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; V.sunLight.castShadow = true; V.scene.fog = new THREE.FogExp2(0xbcd0e0, 6e-5); V.scene.background = null;
TER.init(); DOME.init(); CL.init(); FX.init(); ZEM.init(); CIM.init(); AGAC.init(); CAMI.init(); OBJ.init(); BASE.init(); IZ.init(); await idle(); GEO.towns; sunAt(WX.tod); weather(env.wx); CL.ease(0, true); inited = true; snapN = 2;
},
lights(scene) { const p = { scene, sun: new THREE.DirectionalLight(0xffffff, 1), hemi: new THREE.HemisphereLight(0xffffff, 0x777777, 1) }; scene.add(p.sun, p.sun.target, p.hemi); mirrors.push(p); return p; },
set(o = {}) { const now = o.now !== undefined ? o.now : !(inited && typeof MAIN !== 'undefined' && MAIN.mode === 'fly'); if (o.tod !== undefined && o.tod !== null) { const t = typeof o.tod === 'number' ? mod(o.tod, 24) : SAAT[o.tod] || 10; if (now) { WX.tod = env.tod = t; todTo = null; sunAt(t); } else todTo = t; } else if (WX.tod === undefined) WX.tod = env.tod; if (o.wx) { weather(o.wx); over = null; } if (o.mevsim) { env.mevsim = o.mevsim; const m = MEVSIM[o.mevsim] || MEVSIM.yaz; UT.uMv.value.set(m[0], m[1], m[2]); } for (const k of ['rain', 'snow', 'sand', 'vis']) if (o[k] !== undefined) { WX[k] = env[k] = o[k]; (over = over || {})[k] = o[k]; } if (now) { CL.ease(0, true); if (inited) snapN = 2; } },
warm(x, y, z) { const s = this._is; if (s && Math.abs(s.x - x) < 60 && Math.abs(s.y - y) < 20 && Math.abs(s.z - z) < 60) return s.p; const b = this._is = { x, y, z, p: null }, son = () => { if (this._is === b) this._is = null; }; b.p = this._warm(x, y, z, b); b.p.then(son, son); return b.p; },
async _warm(x, y, z, b) { if (!inited) return; await null; const a = Math.max(0, y - GEO.h(x, z)); for (let i = 0; i < 200; i++) { TER.fill(x, y, z, a, 40); if (!TER.pending) break; await idle(); if (this._is !== b) return; } for (let i = 0; i < 60; i++) { OBJ.update(x, y, z, a, 40, false); if (!OBJ.wait) break; await idle(); if (this._is !== b) return; } snapN = Math.max(snapN, 1); },
update(dt) {
if (!inited) return; const t0 = performance.now(), o = V.org, cam = V.cam, ex = o.x + cam.position.x, ey = o.y + cam.position.y, ez = o.z + cam.position.z; frame++; const jump = Math.hypot(o.x - ppos.x, o.y - ppos.y, o.z - ppos.z) > 6000; ppos.set(o.x, o.y, o.z); if (jump) { snapN = Math.max(snapN, 1); weather(env.wx); if (over) for (const k in over) WX[k] = env[k] = over[k]; CL.ease(0, true); } const snap = snapN > 0; if (snap) snapN--; keepPrograms(); { const f = ey > 9000 ? 900000 : ey < 8000 ? 200000 : cam.far; if (cam.far !== f && cam.isPerspectiveCamera) { cam.far = f; cam.updateProjectionMatrix(); } } cam.updateMatrixWorld();
if (Math.abs(cam.matrixWorld.elements[9]) < 1.2e-4) { cam.rotateX(-2.4e-4); cam.updateMatrixWorld(); }
clock = (clock + dt) % 3600; st.clk = clock; U.uMs.value = typeof POST !== 'undefined' && POST.on && GL2 ? POST.samples : 0; U.uT.value = clock; U.uDi.value = (frame * 7.13) % 61; if (todTo !== null) { const d = mod(todTo - WX.tod + 12, 24) - 12, s = clamp(d, -dt * .7, dt * .7); WX.tod = env.tod = mod(WX.tod + s, 24); sunAt(WX.tod); if (Math.abs(d) < .01) todTo = null; } else { WX.tod = env.tod = mod(WX.tod + dt / 3600, 24); if (frame % 30 === 0) sunAt(WX.tod); } st.im = lerp(st.im, CL.update(dt, snap), snap ? 1 : 1 - Math.exp(-dt * 5)); sky(dt, snap); CL.draw(dt, snap); outAir(dt, snap); FX.update(dt, st.im, snap);
const wl = Math.hypot(WX.wx, WX.wz) || 1, dx = WX.wx / wl, dz = WX.wz / wl, w = UT.uWO.value; UT.uWn.value.set(dx, dz); adv(w[0], 32, 3.2, dx, dz, dt); adv(w[1], 128, 6, dz, dx * .8, dt); adv(w[2], 1024, 11, dx, dz, dt); adv(w[3], 512, 4, dz * .9, dx, dt);
env.karY = UT.uSnowY.value;                        // snow on the ground, for the buildings of hedef.js
UT.uWind.value = lerp(UT.uWind.value, WX.wind, snap ? 1 : .02); UT.uWet.value = snap ? WX.wet : approach(UT.uWet.value, WX.wet, dt / 12); UT.uSnowK.value = snap ? WX.snow : approach(UT.uSnowK.value, WX.snow, dt / 20); UT.uMv.value.z = Math.max((MEVSIM[env.mevsim] || MEVSIM.yaz)[2], .85 * clamp(UT.uSnowK.value * 1.4, 0, 1)); UT.uNight.value = Math.max(sstep(1, -5, WX.el), .8 * U.uOvc.value * sstep(9, 2, WX.el)); UT.uPix.value = 2 * Math.tan(cam.fov * D2R / 2) / Math.max(200, R.domElement.height || 720);
if (dt > 0 && !jump) { const v = Math.hypot(ex - lastE.x, ez - lastE.z) / dt; if (v < 1500) spd += (v - spd) * Math.min(1, dt * 2); if (spd > 150) hizli = true; else if (spd < 115) hizli = false; } lastE.x = ex; lastE.z = ez;
const t1 = performance.now(), agl = Math.max(0, ey - GEO.h(ex, ez)); const ace = TER.acele(dt); TER.fill(ex, ey, ez, agl, snap && TER.low > 2 ? 30 : ace ? 14 : warmT > 0 ? 8 : [2, 2.2, 3, 4][kd]); if (snap) warmT = 1.2; else warmT -= dt; TER.update(dt, snap, agl); const t2 = performance.now(); OBJ.update(ex, ey, ez, agl, snap ? 12 : ace ? 6 : [1.1, 1.1, 1.1, 2][kd], snap); BASE.update(ex, ey, ez); ZEM.update(dt, ex, ey, ez, agl, snap); CIM.update(agl, ex, ez); CAMI.update(ex, ey, ez, agl); IZ.update(dt, ex, ey, ez); DOME.update(); if (mapRow < MP && !map0 && !TER.pending && frame % 3 === 0 && !(typeof W !== 'undefined' && W.on)) mapWork(2); const t3 = performance.now(), l = api.last; l[0] = t1 - t0; l[1] = t2 - t1; l[2] = t3 - t2; api.ms = lerp(api.ms, t3 - t0, .1);
},
get hemi() { return V ? V.hemi : null; },
crater: (x, z, r) => { if (inited) IZ.crater(x, z, r); }, clearMarks() { IZ.clear(); ZEM.clear(); SEH.temiz(); },
yayaHalka(a, b, x, z) { const t = PLAN.kent(x, z); if (t && PLAN.ana(t, x, z) < 58) return null; const l = mod(a, 5) === 0 ? 2 : 0, r = mod(a + 1, 5) === 0 ? 2 : 0, u = t && mod(b, 6) === 0 ? 2 : 0, d = t && mod(b + 1, 6) === 0 ? 2 : 0; return [l - r, u - d, l + r, u + d]; },
sokakYolu: (x, z) => inited ? SEH.yol(x, z) : null,
kapali: (x, z, m = 22) => mevziMi(x, z, m),
sokak(x, z) {
if (GEO.town(x, z) < .14) return 99; const q = toGrid(x, z), i = Math.round(q[0] / SK.w), j = Math.round(q[1] / SK.d);
const t = PLAN.kent(x, z), a = t && PLAN.yok(1, i, Math.floor(q[1] / SK.d)) ? 99 : Math.abs(q[0] - i * SK.w) - (mod(i, 5) === 0 ? 9 : 5), b = t && PLAN.yok(0, j, Math.floor(q[0] / SK.w)) ? 99 : Math.abs(q[1] - j * SK.d) - (t && mod(j, 6) === 0 ? 9 : 5); return Math.min(a, b, t ? PLAN.ana(t, x, z) - 9 : 99);
},
simge: id => SEH.simge(id), simgeMi: (i, j) => SEH.dolu(i, j), vurSehir: (x, z, r, g) => SEH.vur(x, z, r, g), get karartma() { return SEH.kar; }, SEH,
/** the square on the ground that the shadow picture covers {x, z, r, on} */ golgeAlan: GAL,
ped: (x, z, hdg = 0, l = 8, w = 3) => ZEM.ped('p' + Math.round(x) + Math.round(z), x, z, hdg * D2R, l, w),
tekerlek: (x0, z0, x1, z1, w = 1) => ZEM.iz(x0, z0, x1, z1, w),
strike(d) { if (inited) FX.strike(d); },
quality(q) { q = clamp(q | 0, 0, 2); const ub = q > 1 && V && V.ultra ? 1 : 0; if (ub !== ult) this.ultra(ub, 0); if (q === qual) return; qual = q; kd = qual + ult; if (!inited) return; for (const m of trash) if (m.isMaterial && m.defines && m.defines.QL !== undefined && m.defines.QL !== qual) { m.defines.QL = qual; m.defines.NGO = [5, 9, 13][qual]; m.needsUpdate = true; } TER.size(); ZEM.size(); CL.quality(); snapN = 1; },
ultra(b, k) {
b = b ? 1 : 0; k = b && k ? 1 : 0; if (b === ult && k === ulk) return; const d = b !== ult; ult = b; ulk = k; kd = qual + ult; U.uUl.value = b && !k ? 1 : 0; if (!inited || !d) return; OBJ.yeni(); CL.quality(); snapN = Math.max(snapN, 1);
const x = GL2 && R.extensions.get('EXT_texture_filter_anisotropic'), g = R.getContext(); if (x) { const n = Math.min([4, 4, 8, 16][kd], R.capabilities.getMaxAnisotropy()); for (const i in T) { const t = T[i], p = t && t.isTexture && t.anisotropy > 1 && R.properties.get(t); if (!p) continue; t.anisotropy = n; if (!p.__webglTexture) continue; const w = t.isDataTexture2DArray ? g.TEXTURE_2D_ARRAY : g.TEXTURE_2D; R.state.bindTexture(w, p.__webglTexture); g.texParameterf(w, x.TEXTURE_MAX_ANISOTROPY_EXT, n); } R.state.unbindTexture && R.state.unbindTexture(); }
},
cloudAt: (x, y, z) => CL.at(x, y, z), sars: rough, glare, grade, envU: EU, envGLSL: ENVGLSL, get cube() { return CL.cube; },
harita
};
WX.tod = env.tod; sunAt(env.tod); return api;
})();