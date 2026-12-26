'use strict';
const dunyaEfekt = () => typeof FX !== 'undefined' && FX.U ? FX.U : null;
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
kum:     { ad: 'Kum fırtınası', ci: .3, vis: 6200, sand: 1, w: 19 },
sis:     { ad: 'Sisli', ci: .2, vis: 1500, w: 2 }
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
{ const n = 512, d = new Uint8Array(n * n * 4), G = new Float32Array(n * n).fill(.30), r = rng(61), C = 46, px = [], py = [], pr = []; for (let i = 0; i < C * C; i++) { px.push(r()); py.push(r()); pr.push(.42 + .5 * r() ** 2); }
const so = fbm(n, 14, 5, 71, 0, .62), s2 = fbm(n, 60, 3, 73, 1, .5);
for (let k = 0; k < 9000; k++) { let x = r() * n, y = r() * n; const a = r() * 6.283, L = 9 + 26 * r(), v = .25 + .75 * r() * (.4 + .6 * k / 9000), b = (r() - .5) * .09; let c = Math.cos(a), s = Math.sin(a); for (let t = 0; t < L; t++) { const q = 1 - Math.abs(t / L - .4) * .7, i = (y & 511) * n + (x & 511); G[i] = v * q; if (t < L * .7) G[(y & 511) * n + ((x + (Math.abs(s) > .7 ? 1 : 0)) & 511)] = v * q * .8; const c2 = c - s * b; s += c * b; c = c2; x += c; y += s; } }
for (let j = 0, i = 0; j < n; j++) for (let e = 0; e < n; e++, i++) { const x = e / n * C, y = j / n * C, xi = x | 0, yi = y | 0; let h = 0, id = 0; for (let q = -1; q < 2; q++) { const K = mod(yi + q, C) * C; for (let p = -1; p < 2; p++) { const k = K + mod(xi + p, C), dx = xi + p + px[k] - x, dy = yi + q + py[k] - y, R = pr[k], u = 1 - (dx * dx + dy * dy * (1 + .8 * px[k])) / (R * R); if (u > 0) { const v = Math.sqrt(u) * R * 1.35; if (v > h) { h = v; id = k; } } } } d[i * 4] = B8(h); d[i * 4 + 1] = B8(h > 0 ? .25 + .75 * ((id * 7919 % 97) / 97) : .2); d[i * 4 + 2] = B8(G[i]); d[i * 4 + 3] = B8(so[i] * .75 + s2[i] * .3 - .02); }
T.yak = d; if (GL2) { const a = new Uint8Array(n * n * 12); a.set(T.det.image.data, 0); a.set(T.fo.image.data, n * n * 4); a.set(d, n * n * 8); const t = keep(new THREE.DataTexture2DArray(a, n, n, 3)); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = qual > 1 ? 8 : 4; t.needsUpdate = true; T.uc = t; } await idle(); }
treeTex(); digTex();
}
const BOY = [.52, .60, 1.02, 1.10, .27, .95, 1.22, 1.75];             // width of a single plant for a height of one
function treeTex() {
const n = 1024, d = new Uint8Array(n * n * 4), Zb = new Float32Array(512 * 256), r = rng(31); let ox = 0, oy = 0, W = 128, sx = 0, X0 = 0;
const cell = (x, y, w, asp) => { ox = x; oy = y; W = w; sx = w / asp; X0 = asp / 2; Zb.fill(-9); for (let j = 0; j < 256; j++) for (let e = 0; e < w; e++) { const k = ((oy + j) * n + ox + e) * 4; d[k] = 128; d[k + 1] = 168; d[k + 2] = 110; d[k + 3] = 0; } };
const dab = (x, y, z, R, mx, my, mz, ao) => { const cx = (x + X0) * sx, cy = (1 - y) * 254 + 1, rx = Math.max(.8, R * sx), ry = Math.max(.8, R * 254), x0 = Math.max(0, cx - rx | 0), x1 = Math.min(W - 1, cx + rx + 1 | 0), y0 = Math.max(0, cy - ry | 0), y1 = Math.min(255, cy + ry + 1 | 0); for (let j = y0; j <= y1; j++) for (let e = x0; e <= x1; e++) { const u = (e + .5 - cx) / rx, v = (j + .5 - cy) / ry, q = 1 - u * u - v * v; if (q < 0) continue; const c = Math.sqrt(q), Z = z + c * R, i = j * W + e; if (Z < Zb[i]) continue; Zb[i] = Z; const ax = mx * .72 + u * .45, ay = my * .72 - v * .45, az = mz * .72 + c * .45, l = Math.hypot(ax, ay, az) || 1, k = ((oy + j) * n + ox + e) * 4; d[k] = 127.5 + ax / l * 126; d[k + 1] = 127.5 + ay / l * 126; d[k + 2] = clamp(ao * (.78 + .30 * c), 0, 1) * 255; d[k + 3] = 255; } };
const stem = (x, z, w, y0, y1, bend = 0) => { for (let i = 0; i <= 60; i++) { const t = i / 60; dab(x + bend * t * t, lerp(y0, y1, t), z, w * (1 - .45 * t), 0, .1, 1, .26); } };
const lobe = (x, y, z, R, m, s, gy, H, dark = 1) => { for (let i = 0; i < m; i++) { const a = r() * 6.283, v = r() * 2 - 1, q = Math.sqrt(1 - v * v), nx = Math.cos(a) * q, nz = Math.sin(a) * q, k = R * (.80 + .28 * r()), Y = y + v * k * .92; dab(x + nx * k, Y, z + nz * k, s * (.6 + .8 * r()), nx, v, nz, dark * (.40 + .60 * sstep(gy - H * .55, gy + H * .6, Y)) * (.72 + .32 * r()) * (.80 + .20 * v)); } };
const fir = (x, z, h, w, sp) => { stem(x, z, .013 * h, 0, h * .4); for (let i = 0; i < 24; i++) { const t = i / 23, y = h * (.985 - .90 * t), R = w * .5 * h * Math.pow(t, sp) * (.82 + .36 * r()) + .006; for (let k = 0; k < 12 + 40 * t; k++) { const a = r() * 6.283, q = .25 + .75 * Math.sqrt(r()), nx = Math.cos(a), nz = Math.sin(a); dab(x + nx * R * q, y - R * q * .34 + (r() - .5) * .018, z + nz * R * q, h * (.010 + .010 * r()), nx * .85, .42, nz * .85, (.36 + .62 * q) * (.72 + .36 * (1 - t))); } } };
const broad = (x, z, h, w, m) => { stem(x, z, .02 * h, 0, h * .4); const cy = h * .56, L = 9 + (r() * 3 | 0); for (let i = 0; i < L; i++) { const a = i / L * 12.566 + r(), q = i ? w * h * (.20 + .12 * r()) : 0, v = i ? (i / L - .5) * 1.5 : 1, y = cy + v * h * .24, k = Math.sqrt(Math.max(.2, 1 - v * v * .8)); lobe(x + Math.cos(a) * q * k, y, z + Math.sin(a) * q * k, h * (.15 + .06 * r()), m, h * .021, cy, h * .50); } };
const pine = (x, z, h, w, m) => { stem(x, z, .014 * h, 0, h * .7, .02); for (let i = 0; i < 11; i++) { const a = r() * 6.283, t = i / 10, y = h * (.42 + .48 * t), q = w * h * .42 * Math.sqrt(r()) * (1 - .62 * t); lobe(x + Math.cos(a) * q, y, z + Math.sin(a) * q, h * (.095 + .045 * r()), m, h * .017, h * .66, h * .42, .95); } };
cell(0, 0, 128, BOY[0]); fir(0, 0, 1, .50, .80); cell(128, 0, 128, BOY[1]); fir(0, 0, 1, .57, 1.05); cell(256, 0, 128, BOY[2]); broad(0, 0, .93, 1, 230); cell(384, 0, 128, BOY[3]); broad(0, 0, .90, 1.14, 230);
cell(512, 0, 128, BOY[4]); for (let i = 0; i < 1500; i++) { const t = r(), y = .03 + .96 * t, R = .115 * Math.sin(Math.min(1, (1 - t) * 1.5 + .05) * 2.3) * (.7 + .35 * r()), a = r() * 6.283; dab(Math.cos(a) * R, y, Math.sin(a) * R, .013 + .008 * r(), Math.cos(a), .15, Math.sin(a), (.45 + .55 * r()) * (.7 + .3 * t)); }
cell(640, 0, 128, BOY[5]); stem(0, 0, .022, 0, .74, .02); for (let k = 0; k < 26; k++) { const a = r() * 6.283, el = 1.1 - 1.5 * r(), L = .30 + .14 * r(), px = Math.cos(a) * Math.cos(el), pz = Math.sin(a) * Math.cos(el), py = Math.sin(el); for (let i = 0; i < 34; i++) { const t = i / 33, dr = -.36 * t * t * (1.1 - py * .4); for (let q = -1; q < 2; q++) dab(.02 + px * L * t + q * .016 * Math.sin(t * PI) * -pz, .745 + py * L * t + dr - Math.abs(q) * .020 * Math.sin(t * PI), pz * L * t + q * .016 * px, .0085, px * .4, .75 - t * .5, pz * .4, .45 + .5 * t); } }
cell(768, 0, 128, BOY[6]); stem(-.05, 0, .035, 0, .4, -.05); stem(.06, .02, .03, 0, .42, .08); for (let i = 0; i < 9; i++) { const a = r() * 6.283, q = .30 * Math.sqrt(r()); lobe(Math.cos(a) * q * 1.2, .60 + (r() - .4) * .34, Math.sin(a) * q, .15 + .06 * r(), 120, .026, .6, .5); }
cell(896, 0, 128, BOY[7]); for (let i = 0; i < 11; i++) { const a = r() * 6.283, q = .52 * Math.sqrt(r()); lobe(Math.cos(a) * q, .30 + .30 * r() * (1 - q), Math.sin(a) * q * .7, .20 + .10 * r(), 90, .040, .35, .6); }
for (let c = 0; c < 6; c++) { cell((c & 1) * 512, 256 + (c >> 1) * 256, 512, 1.7); const m = [15, 13, 11, 10, 13, 12][c]; for (let i = 0; i < m; i++) { const f = i / (m - 1), x = ((i * 7 % m + r()) / m - .5) * 1.22, z = -.5 + f, h = (.62 + .37 * r()) * (1 - .10 * f), kind = c < 2 ? (r() < .9 ? 0 : 1) : c < 4 ? (r() < .88 ? 1 : 0) : c < 5 ? (r() < .5 ? 0 : 1) : 2; if (kind === 0) fir(x, z, h, .38 + .14 * r(), .75 + .3 * r()); else if (kind === 1) broad(x, z, h * .98, .80 + .3 * r(), 95); else pine(x, z, h, .80 + .3 * r(), 80); }
for (let i = 0; i < 300; i++) { const x = (r() - .5) * 1.6; dab(x, .02 + .10 * r() * (1 - x * x), .3 * r(), .022 + .02 * r(), (r() - .5), .6, .6, .20 + .22 * r()); } }
T.tree = dataTex(d, n, n, { clamp: 1 }); T.tree.anisotropy = 1;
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
vec3 ovcL(vec3 d){ float h = sat(1. - abs(d.y) * 3.2); return uOvcC * mix(vec3(.76, .82, .89), vec3(1.10, 1.13, 1.08), h * h); }
vec3 skyF(vec3 d){ return mix(skyL(d), ovcL(d), uOvc); }
float lowF(float y){ float w = uHz.y, e = clamp(y - uHz.w, 0., w); return min(y, uHz.w) + e - e * e / (2. * w); }
vec3 lowC(vec3 d){ vec3 h = vec3(d.x, max(d.y, .02), d.z); float s = max(dot(d, uSun), 0.); return mix(mix(skyL(h) * .55 + uAmb * .55 + uSunC * .10 * smoothstep(-.02, .07, uSun.y) * (1. + 2. * s * s * s * s), uInC, uFg), uOvcC * mix(vec3(.50, .60, .72), vec3(.92, .97, 1.), smoothstep(-.20, .02, d.y)), uOvc); }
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
c = c * Te + skyF(normalize(vec3(d.x, max(d.y, sin(uElH)), d.z))) * mix(vec3(1.), vec3(.34, .46, .60), sg) * (1. - Te);
float rl = abs(dy) < 4. ? (lowF(y1 + 2.) - lowF(y1 - 2.)) * .25 : (lowF(y1) - lowF(uCY)) / dy, T = exp(-uHz.z * rl * D);
c = c * T + lowC(d) * puf(d) * (1. - T);
T = exp(-uIn * D); return c * T + uInC * (1. - T);
}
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
const UT = { uEnvC: { value: null }, uEnvE: { value: 0 }, uEnvM: { value: 0 }, uWn: { value: new THREE.Vector2(1, 0) }, tReg: { value: null }, tNoi: { value: null }, tFld: { value: null }, tFo: { value: null }, tFl2: { value: null }, tFl3: { value: null }, tDet: { value: null }, tSeh: { value: null }, uTR: { value: 7000 }, tCov: { value: null }, tWav: { value: null }, uPix: { value: .002 }, uNight: { value: 0 }, uWet: { value: 0 }, uWind: { value: 5 }, uSnowK: { value: 0 }, uWO: { value: [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()] }, uOG: { value: new THREE.Vector2() }, uCS: { value: new THREE.Vector4(0, 0, 2, 0) }, uCSh: { value: 1500 }, uTuz: { value: v3() }, uKar3: { value: v3(0, 0, 0) }, uSnowY: { value: 0 }, tUc: { value: null }, uYol: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(1e6, 0, 1, 0)) }, uYl: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector2()) }, uMv: { value: v3() }, uUs: { value: new THREE.Vector4(0, 0, 1, 0) }, uUd: { value: new THREE.Vector2(1, 0) } };
const LITG = `
uniform sampler2D tCov; uniform vec4 uCS; uniform float uCSh;
float cloudSh(vec3 p){ if (uCS.w < .01 || p.y > uCSh) return 1.; vec2 q = p.xz + uSun.xz * (uCSh - p.y) / max(uSun.y, .12) + uCS.xy; return 1. - uCS.w * smoothstep(uCS.z + .008, uCS.z + .055, texture2D(tCov, q / 65536.).r); }
vec3 lit(vec3 alb, vec3 n, vec3 p, float yy, float sh, out float sunV){
float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, yy)), cs = cloudSh(vec3(p.x, yy, p.z)); sunV = cs * sh * (1. - .97 * oc);
vec3 amb = mix(uAmb * (1. + .25 * (1. - cs)), uOvcC * 1.05, oc); amb = mix(amb, vec3(dot(amb, vec3(.30, .59, .11))) * vec3(1.03, 1., .96), .38) * (1. + .40 * (1. - smoothstep(.04, .28, uSun.y)) * (1. - oc)); float ndl = max(dot(n, uSun), 0.) * smoothstep(-.02, .06, uSun.y);
return alb * (uSunC * ndl * sunV + amb * (.62 + .38 * n.y) + uSunC * .10 * sunV * max(uSun.y, 0.) + vec3(.75, .8, 1.) * uFl.w * exp(-length(p - uFl.xyz) / 9000.) * .5);
}
`;
const HU = { uHA: { value: null }, uHB: { value: null }, uHC: { value: null }, uBA: { value: null }, uBB: { value: null }, uHo: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uHt: { value: v3(8, 16, 32) }, uHh: { value: v3(1, 1, 1) } };
const YERH = `
uniform sampler2D uHA, uHB, uHC, uBA, uBB; uniform vec4 uHo[3]; uniform vec3 uHt, uHh;
float dhV(vec4 a){ return (a.r * 65280. + a.g * 255.) * ${(4080 / 65535).toFixed(9)} - 80.; }
float yerH(vec2 p){ float e = max(abs(p.x), abs(p.y)), a = e / uHh.x, b = e / uHh.y; vec2 q = (p - uHo[1].zw) / (uHt.y * 256.) + uHo[1].xy; if (a < .985) { float h = dhV(texture2D(uHA, (p - uHo[0].zw) / (uHt.x * 256.) + uHo[0].xy)), m = smoothstep(.66, .985, a); return m > 0. ? mix(h, dhV(texture2D(uHB, q)), m) : h; } float c = dhV(texture2D(uHC, (p - uHo[2].zw) / (uHt.z * 256.) + uHo[2].xy)); return b < .985 ? mix(dhV(texture2D(uHB, q)), c, smoothstep(.66, .985, b)) : c; }
float yerU(vec2 p, vec2 h, float y){ float l = (yerH(p + h * 1100.) - y) / 1100.; vec2 q = p + h * 2500.; if (max(abs(q.x), abs(q.y)) < uHt.z * 122.) l = max(l, (yerH(q) - y) / 2500.); return l; }
vec4 yerB(vec2 p){ return max(abs(p.x), abs(p.y)) < uHh.x * .97 ? texture2D(uBA, (p - uHo[0].zw) / (uHt.x * 256.) + uHo[0].xy) : texture2D(uBB, (p - uHo[1].zw) / (uHt.y * 256.) + uHo[1].xy); }
`;
const GU = { tGol: { value: null }, uGM: { value: new THREE.Matrix4() }, uGo: { value: new THREE.Vector4(0, 0, 0, 0) }, uCam: { value: v3() } };
const GOL = `
#define GOLGE 1
uniform sampler2D tGol; uniform mat4 uGM; uniform vec4 uGo; uniform vec3 uCam;
float gd(vec2 u){ return dot(texture2D(tGol, u), vec4(255. / 256. / 16777216., 255. / 256. / 65536., 255. / 256. / 256., 255. / 256.)); }
float golge(vec3 p){ if (uGo.x < .01) return 1.; vec4 q = uGM * vec4(p + uCam, 1.); vec3 u = q.xyz / q.w; vec2 e = abs(u.xy - .5); float m = max(e.x, e.y); if (m > .495 || u.z > 1. || u.z < 0.) return 1.; float b = uGo.z, an = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, bl = 0., n = 0.;
for (int i = 0; i < 4; i++) { float a = an + float(i) * 1.571; float d = gd(u.xy + vec2(cos(a), sin(a)) * uGo.y * 9.); if (d < u.z - b) { bl += u.z - d; n += 1.; } }
float d0 = gd(u.xy); if (d0 < u.z - b) { bl += u.z - d0; n += 1.; } if (n < .5) return 1.; float w = clamp(bl / n * uGo.w, 1.2, 16.) * uGo.y, s = 0.; for (int i = 0; i < NGO; i++) { float k = float(i), a = an + k * 2.39996; s += step(u.z - b, gd(u.xy + vec2(cos(a), sin(a)) * w * sqrt((k + .5) / float(NGO)))); }
return mix(1., s / float(NGO), uGo.x * (1. - smoothstep(.42, .495, m))); }
`;
const ZEM = (() => {
const UZ = { tZem: { value: null }, uZ: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] } }, A = [{ m: .3, x: 1e9, z: 0, d: 1 }, { m: 3, x: 1e9, z: 0, d: 1 }], iz = [], ped = new Map(), son = new Map(); let N = 0, tex = null, cv = null, g = null, src = null, clk = 0, sites = null, izD = false; const pt = new THREE.Vector2();
function size() { const n = qual > 1 ? 1024 : 512; if (n === N) return; N = n; A[0].m = n > 512 ? .3 : .5; A[1].m = n > 512 ? 3 : 6; const d = new Uint8Array(n * n * 8); for (let i = 3; i < d.length; i += 4) d[i] = 255; if (tex) tex.dispose(); tex = new THREE.DataTexture(d, n, n * 2, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true; UZ.tZem.value = tex; cv = document.createElement('canvas'); cv.width = cv.height = n; g = cv.getContext('2d', { willReadFrequently: false }); src = { image: cv, isTexture: true }; A[0].x = A[1].x = 1e9; UZ.uZ.value[0].z = UZ.uZ.value[1].z = 0; }
const list = () => { if (!sites) { sites = []; for (const k in YER) { const y = YER[k]; if (y.k === 'mevzi' || y.k === 'saklak') sites.push({ x: y.x, z: y.z, h: (y.hdg || y.yon || hash(sites.length, 4) * 360) * D2R, k: y.k === 'mevzi' ? 1 : 0, s: sites.length }); } for (const t of GEO.tali) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of t) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } t.kutu = [x0, x1, z0, z1]; } } return sites; };
const KARE = []; for (const a of [-120, 0, 120]) for (const b of [-120, 0, 120]) KARE.push([a, b]); const SAHA = { rafineri: KARE, santral: KARE, sam: [[0, 0]], fuze: [[0, 0]], radar: [[0, 0]], petrol: [[0, 0], [-120, 0], [160, 0], [160, 120], [0, -120], [-120, -120]], depo: [[-60, 0], [60, 0], [-20, 150], [180, 130], [-190, 20]], komuta: [[40, 0], [-80, 0], [40, -120], [-80, -120], [80, 100]] };
let slab = null; const slabs = () => { if (slab) return slab; slab = []; for (const k in YER) { const y = YER[k]; let L = SAHA[y.k], h = (y.hdg || 0) * D2R; if (y.k === 'liman' && GEO.kiyi[k]) { const o = GEO.kiyi[k].off; h = GEO.kiyi[k].yon * D2R; L = []; for (let i = -2; i < 3; i++) L.push([o - 94, i * 120]); L.push([o - 214, -120], [o - 214, 0], [o - 334, 60]); } if (!L) continue; const s = Math.sin(h), c = -Math.cos(h); slab.push({ x: y.x, z: y.z, h, L: L.map(q => [y.x + s * q[0] - c * q[1], y.z + c * q[0] + s * q[1]]) }); } return slab; };
const saha = (x, z, m) => { for (const q of slabs()) { const X = x - q.x, Z = z - q.z; if (X * X + Z * Z > 6.4e5) continue; const s = Math.sin(q.h), c = Math.cos(q.h); for (const p of q.L) { const a = x - p[0], b = z - p[1]; if (Math.abs(a * c + b * s) < 60 + m && Math.abs(-a * s + b * c) < 60 + m) return true; } } return false; };
const col = (r, q, b, a) => 'rgba(' + r + ',' + q + ',' + b + ',' + a + ')';
function spot(x, y, r, R, G, B, in0 = .55) { const q = g.createRadialGradient(x, y, r * in0, x, y, r); q.addColorStop(0, col(R, G, B, 1)); q.addColorStop(1, col(0, 0, 0, 1)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
const line = (p, ox, oz, s, H, off, w, c) => { g.strokeStyle = c; g.lineWidth = Math.max(w * s, 1); g.beginPath(); for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (p[i][0] - (b[1] - a[1]) / l * off - ox) * s + H, y = (p[i][1] + (b[0] - a[0]) / l * off - oz) * s + H; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); };
function izle(q, L, H) { const s = 1 / L.m, x0 = (q[0] - L.x) * s + H, y0 = (q[1] - L.z) * s + H, x1 = (q[2] - L.x) * s + H, y1 = (q[3] - L.z) * s + H; if (Math.max(x0, x1) < -9 || Math.min(x0, x1) > N + 9 || Math.max(y0, y1) < -9 || Math.min(y0, y1) > N + 9) return; const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * q[4] * s, ny = (x1 - x0) / l * q[4] * s; g.lineWidth = Math.max(1, .55 * s); g.strokeStyle = col(0, L.m < 1 ? 215 : 120, 0, 1); g.beginPath(); g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.moveTo(x0 - nx, y0 - ny); g.lineTo(x1 - nx, y1 - ny); g.stroke(); }
function yama(q, L, H) { const s = 1 / L.m, x = (q.x - L.x) * s + H, y = (q.z - L.z) * s + H, r = (q.l * .5 + 5) * s; if (x < -r || x > N + r || y < -r || y > N + r) return; g.save(); g.translate(x, y); g.rotate(q.h); g.scale(clamp((q.w + 7) / (q.l + 10), .3, 1), 1); spot(0, 0, r, 105, 95, 0, .5); g.restore(); if (L.m < 1) { g.save(); g.translate(x, y); g.rotate(q.h); for (let i = 0; i < 4; i++) spot((hash(q.s, i) - .5) * q.w * .7 * s, (hash(q.s, i + 9) - .5) * q.l * .7 * s, (.3 + hash(q.s, i + 20) * .7) * s, 90, 70, 190, .2); g.restore(); } }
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
const o = V.org; clk += dt; if (typeof W !== 'undefined' && W.list && (clk > .22 || snap)) { clk = 0; for (const e of W.list) { if (e.k !== 'kara' || !e.alive) continue; const q = son.get(e.id), t = typeof ARAC !== 'undefined' && ARAC.TIP && ARAC.TIP[e.type]; const w = t && t.wid || 2.6, l = t && t.len || 8; if (!q) { son.set(e.id, { x: e.x, z: e.z, n: 0 }); continue; } const d = Math.hypot(e.x - q.x, e.z - q.z); if (d > 2.2) { if (d < 40) this.iz(q.x, q.z, e.x, e.z, w * .4); q.x = e.x; q.z = e.z; q.n = 0; } else if (++q.n === 3 && !(l < 2.5) && !(e.hiz > .3)) this.ped(e.id, e.x, e.z, (e.hdg || 0) * D2R, l, w); } if (izD) { izD = false; A[0].d = 1; if (Math.random() < .3 || snap) A[1].d = 1; } }
for (let i = 0; i < 2; i++) { const L = A[i], q = UZ.uZ.value[i], lim = i ? 9000 : 420; if (agl > lim) { q.z = 0; continue; } const far = Math.max(Math.abs(ex - L.x), Math.abs(ez - L.z)); if (far > N * L.m * (i ? .2 : .16) || L.d && (snap || (L.t = (L.t || 0) + dt) > (i ? 1.5 : .3))) { L.t = 0; draw(i, ex, ez); } q.set(L.x - ex, L.z - ez, 1 / (N * L.m), 0); }
}
};
})();
let spd = 0, hizli = false;                        // speed of the camera over the ground, m/s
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
#define YAK(u) texture(tUc, vec3(u, 2.))
#else
uniform sampler2D tDet, tFo;
#define DET(u) DET(u)
#define FOR(u) FOR(u)
#endif
${ZEM.glsl} uniform vec4 uTx, uTy, uUs; uniform float uPix, uNight, uWet, uWind, uSnowK, uTexel, uHalf, uTR; uniform vec2 uWO[4], uOG, uUd; uniform samplerCube uEnvC; uniform float uEnvE, uEnvM; uniform vec2 uWn;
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
vec4 nL = texture2D(tNoi, w / 16384.), nA = texture2D(tNoi, w / 2048.), nB = texture2D(tNoi, w.yx / 256. + .3);
vec4 nC = texture2D(tNoi, w / 32. + .7);
#if QL > 0
nC = mix(nC, texture2D(tNoi, vec2(w.x * 11. + w.y * 5., w.y * 11. - w.x * 5.) * 32. / 16384. + .2), smoothstep(.44, .56, nB.b * .5 + nA.b * .5) * smoothstep(.05, .3, px));
#endif
#if QL > 0
vec2 bw = abs(N.xz); float bx = smoothstep(.35, .65, bw.x / (bw.x + bw.y + 1e-4)); vec4 nR = nA, nS = nB; if (N.y < .975) { nR = mix(texture2D(tNoi, vec2(w.x, yy) / 420.), texture2D(tNoi, vec2(w.y, yy) / 420. + .4), bx); nS = mix(texture2D(tNoi, vec2(w.x, yy) / 61. + .1), texture2D(tNoi, vec2(w.y, yy) / 61. + .6), bx); }
#else
vec4 nR = nA, nS = nB;
#endif
vec4 dt = vec4(.5, .5, .10, .22); if (px < 1.3) { dt = mix(DET(w / 64.), dt, smoothstep(.5, 1.3, px));
#if QL > 0
if (px < .16) dt = mix(max(dt, DET(w.yx / 8. + .37)), dt, smoothstep(.06, .16, px));
#endif
}
float bxx = abs(N.x) > abs(N.z) ? 1. : 0., steep = smoothstep(.10, .28, 1. - N.y);
#if QL < 1
steep = 0.;
#endif
float slope = 1. - N.y, water = smoothstep(.06, -.06, sd), wood = B.a * (1. - R.g), wall = B.a * R.g, town = B.b, gloss = 0., warm = 0.; vec3 col = vec3(0.), glow = vec3(0.); float sunV = 1.;
float ts = 1., cav = 0.;
if (uSun.y < .80 && uSun.y > -.03) {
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
float rk = 0., rough = 1., ao = 1., tufts = 1.; vec2 dn = (nA.rg - .5) * 1.0 + (nB.gr - .5) * .9 + (nC.rg - .5) * .7;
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
float scr = smoothstep(.56, .68, nB.b * .42 + nC.b * .34 + nA.b * .16 + (nL.a - .5) * .5 + cav * 1.2 + slope * .9 + .06); g1 = mix(g1, mix(vec3(.040, .050, .023), vec3(.066, .074, .034), nC.a), scr * (wH * .72 + R.b * .85 + R.r * .25) * (1. - al));
g1 = mix(g1, vec3(.215, .165, .112) * (.75 + .5 * nC.a), smoothstep(.62, .76, nB.a * .5 + nC.b * .32 + slope * 1.3 - cav) * .65 * (1. - R.r * .6));               // bare earth
vec4 f2 = vec4(0.), nF = nL; if (px < 22.) { f2 = texture2D(tFl2, w / 4096.); float o8 = floor(f2.a * 255. + .5), ox = floor(o8 / 16.); nF = mix(texture2D(tNoi, (w + (vec2(ox, o8 - ox * 16.) - 7.5) * 60.) / 16384., 4.2), nL, smoothstep(12., 22., px)); }
float farm = (wH * smoothstep(.36, .45, nF.b * .5 + nF.a * .55) + R.r * .9 * smoothstep(.49, .57, nF.a) + R.b * .8 * smoothstep(.53, .61, nF.b)) * (1. - smoothstep(.016, .05, slope)) * (1. - wood) * (1. - smoothstep(560., 900., yy)) * smoothstep(1.5, 5., sd) * (1. - flat0) * step(3., yy);
if (farm > .01) {
vec4 f = texture2D(tFld, w / 4096., 4. * smoothstep(20., 70., px)); vec3 k = f.rgb * f.rgb * (.74 + .30 * nB.a) * mix(vec3(1.), vec3(.86, .96, .84), R.r); { float kl = dot(k, vec3(.3, .59, .11)); k *= mix(vec3(1.), vec3(.76, 1.10, .74), sat(-uMv.x * 4.)); k = mix(k, k * vec3(1.02, .84, .70), uMv.y); k = mix(k, kl * vec3(.98, .86, .70), .62 * sat(uMv.z)); }
if (px < 6.) {
vec4 f3 = texture2D(tFl3, (w + 2. + (nC.rg - .5) * 5. * smoothstep(1.5, .3, px)) / 4096.); vec2 q = mod(w, 4096.) - 2048.; float an = f2.r * PI, c1 = cos(an), s1 = sin(an), rw = q.x * c1 + q.y * s1, lo = -q.x * s1 + q.y * c1, kd = floor(f2.g * 8.), E = f3.r * 24., Tr = f3.g * 24., pq = sqrt(px * pg), fr = 1. - smoothstep(1., 5., pq), f1 = 1. - smoothstep(.5, 1.7, pq), ins = smoothstep(1.5, 4., E), he = step(.5, fract(f2.g * 7.96875));
tufts = mix(1., .35, farm);
if (kd < 3.) { float tm = abs(mod(rw, 21.) - 10.5); k *= 1. - .30 * (1. - smoothstep(.35, .5 + px * .7, abs(tm - .95))) * min(1., .8 / max(px, .4)) * fr * ins; k *= 1. + .13 * sin(rw * 3.3) * (1. - smoothstep(.25, .8, px)); if (kd > .5 && kd < 1.5) k *= 1. + .12 * sin(rw * .9) * fr; }
else if (kd < 4.) { float s = sin(rw * 1.9); k *= 1. + .24 * s * f1; dn += vec2(c1, s1) * cos(rw * 1.9) * .5 * f1 * farm; k *= .86 + .3 * nC.a; }
else if (kd < 5.) { vec2 g = mod(vec2(rw, lo), 7.5) - 3.75; g += (nC.rg - .5) * 1.2; vec2 sh = vec2(uSunH.x * c1 + uSunH.y * s1, -uSunH.x * s1 + uSunH.y * c1) * 1.5; float t = 1. - smoothstep(1.7, 2.3 + px, length(g)), t2 = 1. - smoothstep(1.7, 2.4 + px, length(g + sh)); vec3 so = vec3(.205, .175, .115) * (.8 + .4 * f2.b); so = mix(so, so * .42, t2 * ins); k = mix(k, mix(so, vec3(.056, .068, .036) * (1. + .9 * sat(-dot(g, sh) * .25 + .2)), t * ins), 1. - smoothstep(.7, 2.6, px)); }
else if (kd < 6.) { float s = abs(mod(rw, 3.) - 1.5); k = mix(k, mix(vec3(.215, .165, .110), vec3(.058, .080, .030), (1. - smoothstep(.5, .75 + px, s)) * ins), 1. - smoothstep(.5, 1.6, px)); }
else if (kd > 6.5) { float s = mod(rw, 8.); k *= mix(1., .72 + .42 * sin(s * .785), fr) * (1. - .5 * step(s, .5) * f1); gloss += .10 * farm * ins; }
float ha = (1. - smoothstep(1.1 + nC.b * 1.6, 1.7 + nC.b * 1.6 + px * .8, E)) * fr, gm = (1. - smoothstep(.7, 1.3 + px, E)) * fr; k = mix(k, mix(vec3(.175, .160, .085), mix(vec3(.034, .043, .020), vec3(.072, .084, .034), nC.a), he), mix(gm * .8, ha, he));
float tk = (1. - smoothstep(2., 2.5 + px * .7, Tr)) * fr; k = mix(k, mix(vec3(.300, .252, .178), vec3(.150, .148, .080), (1. - smoothstep(.35, .7 + px, abs(Tr - .2))) * .55 * f1) * (.82 + .36 * nC.a), tk);
float cn = step(.5, f3.b) * smoothstep(2.9 - px, 3.1, Tr) * (1. - smoothstep(6.2, 6.4 + px, Tr)) * fr * (1. - smoothstep(1., 2.6, px)); k = mix(k, mix(vec3(.165, .152, .125), vec3(.034, .056, .052), smoothstep(3.5, 3.9, Tr) * (1. - smoothstep(5.4, 5.8, Tr))), cn); gloss += cn * .5 * farm; dn *= mix(1., .35, farm * (1. - cn * .8));
} else dn *= mix(1., .35, farm);
g1 = mix(g1, k, farm);
}
g1 = mix(g1, g1 * vec3(.62, .70, .55), smoothstep(.12, .55, dt.a) * .85 * tufts * smoothstep(.004, .05, px)); g1 = mix(g1, vec3(.255, .235, .205) * (.7 + .6 * dt.b), smoothstep(.18, .42, dt.b) * (.07 + .40 * smoothstep(.35, .8, dry)) * tufts * smoothstep(.03, .12, px)); dn += (dt.rg - .5) * 1.5 * tufts * smoothstep(.01, .08, px);
if (wood > .02 && wood < .98 && uTexel < 40. && uSun.y > .02) { float s = texture2D(uTB, uv + uSunH * min(15. / max(uSun.y, .25), 40.) / (256. * uTexel)).a; ts *= 1. - .55 * smoothstep(.45, .75, s) * (1. - smoothstep(.45, .75, wood)); }
if (wood > .02) {
vec4 fo = FOR(w / 256.), fp = FOR(w.yx / 610. + .3); float fn = 1. - smoothstep(3., 13., px), d = smoothstep(.34, .60, wood + (nB.a - .5) * .45 + (fo.r - .5) * .5 * fn), con = sat(R.r * 1.15 + smoothstep(.50, .66, nA.b * .7 + nL.a * .3) * .75 * (1. - R.b * .5));
vec3 k = mix(mix(vec3(.038, .052, .018), vec3(.080, .088, .032), fo.g * .6 + fp.g * .4), mix(vec3(.018, .031, .017), vec3(.036, .050, .024), fo.g), con); k *= mix(1., .30 + 1.05 * fo.r, fn) * mix(1., .62 + .58 * fp.r, .75) * (.78 + .5 * nA.a); k = mix(k, vec3(.13, .12, .05), smoothstep(.80, .95, fo.g) * .35 * (1. - con)); k = mix(k, mix(vec3(.20, .115, .030), vec3(.155, .062, .022), fo.g) * (.5 + .8 * fo.r), uMv.y * (1. - con) * .8); k = mix(k, vec3(.095, .082, .066) * (.5 + .8 * fo.r), uMv.z * (1. - con) * .75); g1 = mix(g1, k, d); dn = mix(dn, (fo.ba - .5) * 2.4 * fn + (fp.ba - .5) * 1.6 + dn * .5, d); float un = 1. - smoothstep(.35, 1.1, px); g1 = mix(g1, mix(vec3(.040, .050, .021), vec3(.074, .072, .036), nC.b) * (.8 + .5 * nC.a), d * un * .85); dn *= mix(1., .4, d * un); rough = mix(rough, .8, d); ao = min(ao, 1.); }
rk = smoothstep(.135 + R.r * .045, .27 + R.r * .06, slope + (nA.b - .5) * .13 + (nB.b - .5) * .10 - cav * .5); rk = max(rk, R.r * smoothstep(1700., 2600., yy + (nA.a - .5) * 1100. + cav * -2500.) * .75);
vec3 rc = mix(vec3(.205, .192, .172), vec3(.112, .106, .100), nA.b); rc = mix(rc, vec3(.40, .355, .285) * (.70 + .5 * nA.b), R.b * .85); rc = mix(rc, vec3(.290, .250, .196), wH * .7); rc *= .30 + .66 * nR.b + .62 * nS.b + (nC.b - .5) * .35; strata = (texture2D(tNoi, vec2(yy / 260. + nA.a * .12, w.x / 9000.)).b - .5); rc *= 1. + strata * .6;
rc = mix(rc, mix(vec3(.066, .070, .036), vec3(.150, .134, .074), nS.a), smoothstep(.50, .68, nR.a * .55 + nS.a * .35 + nC.b * .10 + cav) * .75 * (1. - smoothstep(1500., 2100., yy)) * (1. - smoothstep(.34, .5, slope)));                // green ledges
float sc = smoothstep(.075, .13, slope + (nB.a - .5) * .06) * (1. - rk) * smoothstep(.44, .60, nR.b * .5 + nA.b * .3 + nC.b * .2 + cav * 1.6 + R.r * .06) * (1. - wood); g1 = mix(g1, mix(vec3(.175, .164, .148), vec3(.33, .30, .25), max(R.b, wH * .5)) * (.55 + .6 * nC.b + .5 * dt.b), sc * .85);                  // scree below the rock
col = mix(g1, rc, rk); rough += rk * 1.6 + sc * .5;
float be = (1. - smoothstep(2.2, 5.2, yy + (nB.a - .5) * 3.)) * (1. - rk) * smoothstep(-.8, .2, sd) * (1. - smoothstep(5., 14., sd)); col = mix(col, mix(vec3(.52, .435, .30), vec3(.31, .295, .265), R.r * .8) * (.80 + .3 * nB.a + .16 * nC.a), be * (1. - town));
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
if (flat0 > .01) { float mw = step(.5, fract(bl.x / 44.)) - .5, near2 = (1. - smoothstep(2., 26., abs(bl.y) - 26.)) * step(abs(bl.x), uUs.z + 60.); vec3 g = mix(mix(vec3(.088, .102, .038), vec3(.185, .165, .082), sat(nB.a * 1.3 - .15 + (nA.a - .5) * .8)), vec3(.205, .172, .112), sat(smoothstep(.60, .75, nC.b * .5 + nB.b * .5) * .8 + near2 * .35 * nC.a)) * (1. + mw * .13 * (1. - near2)) * (.78 + .44 * nC.a); g = mix(g, g * .72, smoothstep(.15, .5, dt.a) * .6); col = mix(col, mix(g, col, R.g * .9), flat0 * .92); dn *= mix(1., .5, flat0); }
{ vec3 Z = zem(vP.xz + (nC.rg - .5) * 1.3 * min(1., .15 / max(px, .01) + .35) + (nB.rg - .5) * 11.); float cak = smoothstep(.26, .60, Z.r + (nC.a - .5) * .5 + (nB.a - .5) * .2), izi = smoothstep(.16, .75, Z.g + (nC.b - .5) * .34) * (1. - cak * .55), sol = 1. - smoothstep(.2, .6, water);
vec3 cr = mix(vec3(.190, .168, .136), vec3(.33, .245, .165), R.g) * (.80 + .26 * nB.a + .20 * nC.a), tr = mix(vec3(.232, .186, .132), vec3(.43, .325, .212), R.g) * (.72 + .55 * nC.a); tr *= 1. - .45 * smoothstep(.55, .8, nC.b * .6 + nB.b * .4) * izi * (1. - R.g);
col = mix(col, tr, izi * .86); col = mix(col, cr, cak * .93); col *= 1. - .62 * smoothstep(.1, .8, Z.b); float ck = max(cak, izi); dn *= 1. - .55 * ck; wood *= 1. - ck; rk *= 1. - ck; gloss += uWet * .5 * izi;
#if QL == 0 && __VERSION__ >= 300
float y9 = (1. - smoothstep(.04, .18, px)) * sol; if (y9 > .01) { vec4 y0 = YAK(w / 2.56), y1 = YAK(w.yx / 6.1 + .31); col *= mix(1., mix((.45 + .9 * y0.b) * (.74 + .52 * y1.b), .74 + .34 * y0.r + .20 * y1.g, cak), y9 * .9); }
#endif
#if QL > 0 && __VERSION__ >= 300
float yd = (1. - smoothstep(.03, .13, px)) * sol; if (yd > .01) { float ot = (1. - ck) * (1. - R.g) * (1. - rk) * tufts, to = (1. - cak) * (1. - ot); vec2 u = w / 2.56; vec4 y0 = YAK(u), y1 = YAK(u.yx * 1.7 + .31); vec2 g0 = vec2(y0.r - YAK(u + vec2(.0025, 0.)).r, y0.r - YAK(u + vec2(0., .0025)).r), g1 = vec2(y0.a - YAK(u + vec2(.004, 0.)).a, y0.a - YAK(u + vec2(0., .004)).a);
float tz = smoothstep(.34, .62, nC.b * .55 + nB.g * .45), ta = mix(smoothstep(.25, .55, y0.r) * smoothstep(.35, .75, y0.g), 1., tz); col *= mix(1., (.34 + 1.05 * y0.b) * (.74 + .52 * y1.b), ot * yd * .92); col *= mix(1., (.70 + .62 * y0.a) * (.80 + .40 * y1.a), to * yd); vec4 y5 = YAK(u.yx * 2.3 + .13); float ince = .72 + .30 * y5.r + .22 * y5.a; col = mix(col, cr * mix(ince, .52 + .42 * y0.r + .34 * y0.g, ta * .6), cak * yd * .9);
dn += (g0 * cak * 2.2 * ta + g1 * to * 3.2) * yd; float pe = smoothstep(.62, .80, y1.r) * step(.93, y1.g) * to * yd; col = mix(col, mix(vec3(.22, .205, .18), vec3(.30, .195, .13), R.g) * (.5 + .7 * y1.g), pe * .7); }
{ float ym = (1. - smoothstep(.12, .9, px)) * sol; if (ym > .01) { vec4 y2 = YAK(w / 16. + .17), y3 = YAK(w.yx / 6.4 + .4); col *= mix(1., (.62 + .62 * y2.b) * (.80 + .42 * y3.a), ym * (1. - .6 * cak)); dn += (vec2(y2.a, y3.a) - .5) * .5 * ym; } }
#endif
}
if (town > .02) {
vec2 q = vec2(wa.x * ${GEO.SOKAK.c.toFixed(7)} + wa.y * ${GEO.SOKAK.s.toFixed(7)}, -wa.x * ${GEO.SOKAK.s.toFixed(7)} + wa.y * ${GEO.SOKAK.c.toFixed(7)}), bz = vec2(${GEO.SOKAK.w}., ${GEO.SOKAK.d}.); q += vec2(90. * sin(q.y / 740. + 1.) + 40. * sin(q.y / 310.), 80. * sin(q.x / 690.)); vec2 id = floor(q / bz), f = q - id * bz, e2 = min(f, bz - f); float e = min(e2.x, e2.y), tk = smoothstep(.10, .16, town + (nB.a - .5) * .04), aa = max(pg, .05), av = abs(mod(q.x + 240., 480.) - 240.), st = max(1. - smoothstep(4.2 - aa, 4.2 + aa, e), 1. - smoothstep(8. - aa, 8. + aa, av)), h = hash2(id + 7.3), pk = step(mod(id.x * 7. + id.y * 13., 17.), 1.5), nr = 1. - smoothstep(6., 24., px), fa = smoothstep(.13, .46, D / uTR);
vec3 yard = mix(col * .9, mix(vec3(.17, .162, .145), vec3(.25, .225, .185), h), step(.52, h) * .62 + .10), walk = vec3(.25, .24, .225); yard = mix(yard, mix(vec3(.050, .064, .026), vec3(.105, .112, .046), nB.a), pk * (1. - R.g * .4)); yard = mix(yard, walk, (1. - smoothstep(6.2, 7., e)) * nr); yard *= .8 + .4 * nC.a; vec3 street = vec3(.066, .066, .070) * (.80 + .4 * nC.a); if (px < 1.2) street += .28 * (1. - smoothstep(.10, .22, min(abs(e), abs(av - 4.)))) * step(.5, fract((e2.x < e2.y ? f.y : f.x) / 9.)) * (1. - smoothstep(.4, 1.2, px));
#if QL > 0 && __VERSION__ >= 300
if (px < .13) { float nk = 1. - smoothstep(.03, .13, px); vec4 yy1 = YAK(w / 1.9), yy2 = YAK(w.yx / 5.3); street *= 1. + nk * (.55 * (yy1.a - .5) + .12 * (yy2.g - .5)); vec2 kr = abs(fract(q / .5) - .5); walk = walk * (1. - nk * .35 * smoothstep(.45, .49, max(kr.x, kr.y))) * (1. + nk * .4 * (yy1.a - .5)); yard = mix(yard, walk, nk * (1. - smoothstep(6.9, 7., e))); }
#endif
yard = mix(yard, vec3(.36, .355, .34), nr * (1. - smoothstep(.16, .22 + aa, abs(e - 4.4))) * min(1., .3 / aa) * step(8.3, av)); vec3 tc = mix(yard, street, st); if (fa > 0.) { vec2 sq = vec2(q.x / 960., fract(q.y / 390.) * .496 + (town > .62 ? .502 : .002)); vec3 sh = lin(texture2D(tSeh, sq).rgb) * mix(vec3(1.), vec3(1.25, 1.05, .82), R.g) * (.80 + .4 * nB.a); tc = mix(tc, sh, fa); } col = mix(col, tc, tk * .96); rough *= 1. - tk * .85; dn *= 1. - tk * .7; N = normalize(mix(N, vec3(0., 1., 0.), tk * .4));
if (uNight > .01) { float al = e2.x < e2.y ? f.y : f.x, l = (exp(-(pow(abs(fract(al / 32.) - .5) * 32., 2.) + pow(e - 4., 2.)) / 26.) + 1.3 * exp(-(pow(abs(fract(q.y / 40.) - .5) * 40., 2.) + pow(av - 7., 2.)) / 50.)) * nr; float lg = max(log2(px / 3.), 0.), ls = floor(lg), lf = lg - ls, le = exp2(-ls); vec2 wl = w / 2048. * le; float pa = mix(PT0(wl), PT0(wl * .5), lf), pb = mix(PT0(wl.yx * 1.7 + .3), PT0(wl.yx * .85 + .3), lf), cz = .45 + town * 1.1; float mh = smoothstep(.34, .66, nA.a * .6 + nL.a * .4), cd = smoothstep(8. + aa, 5., av) * (1. - smoothstep(30., 90., px)); vec3 tone = mix(vec3(1., .50, .17), vec3(.95, .90, .82), step(.80, fract(h * 91.7)) * .7); l *= (.20 + 1.35 * mh) * mix(.45, 1.25, step(.22, fract(h * 37.3))); glow += uNight * tk * vec3(1., .60, .24) * cd * (.05 + .20 * nB.a * nB.a) * (.30 + 1.1 * mh) * min(1., 9. / max(pg, 1.)); glow += uNight * tk * (mix(vec3(1., .52, .17), vec3(.90, .92, .95), step(.80, hash2(floor(id / 9.) + 3.)) * .8) * (l * .18 + .018 * nr) + tone * (pa * pa * 1.7 + pb * .60) * (.35 + .95 * mh) * (1. - nr) * cz + vec3(1., .58, .25) * .038 * (1. - nr) * cz); }
}
{ float d = B.g * 6. * uTexel, we = max(5.4, .75 * uTexel), a = max(pg * .7, .25) + .10 * uTexel, ciz = 0.;
#if QL > 0
if (px < .4 && d < 26.) { float ds = 1e4, al = 0., yn = 0.; for (int i = 0; i < 6; i++) { vec4 y = uYol[i]; vec2 q = vP.xz - y.xy; float t = clamp(dot(q, y.zw), 0., uYl[i].x), e = length(q - y.zw * t); if (e < ds) { ds = e; al = t + uYl[i].y; yn = abs(dot(q, vec2(-y.w, y.z))); } } if (ds < 20.) { float k = 1. - smoothstep(.22, .4, px); d = mix(d, ds, k); a = mix(a, max(pg * .7, .05), k); float w1 = max(.075, pg * .5); ciz = k * min(1., .075 / w1 * 1.2) * (.45 + .5 * nC.a) * max(1. - smoothstep(w1 * .7, w1 * 1.3, abs(ds - 4.95)), (1. - smoothstep(w1 * .7, w1 * 1.3, yn)) * step(.55, fract(al / 10.))); } }
#endif
float c1 = (1. - smoothstep(we - a, we + a, d)) * min(1., 5.4 / we) * (1. - smoothstep(9., 40., px)) * step(uTexel, 200.) * (1. - town * .9), sh = (1. - smoothstep(we + a * .5, we + a + 7., d + (nC.b - .5) * 4.)) * step(px, 9.); if (B.g > .97) c1 = 0.; vec3 rc = mix(vec3(.098, .097, .096), vec3(.26, .215, .150), R.g * .25) * (.86 + .28 * nC.a); rc *= 1. - .22 * (1. - smoothstep(.6, 1.5, abs(d - 2.4))) * (1. - smoothstep(.8, 2.4, px));
#if QL > 0 && __VERSION__ >= 300
if (px < .13) { vec4 yy1 = YAK(w / 1.9), yy2 = YAK(w.yx / 5.3); rc *= 1. + (1. - smoothstep(.03, .13, px)) * (.55 * (yy1.a - .5) + .12 * (yy2.g - .5)); }
#endif
rc = mix(rc, vec3(.52, .51, .48), ciz); c1 *= 1. - smoothstep(.3, .6, flat0); sh *= 1. - smoothstep(.3, .6, flat0); col = mix(col, mix(vec3(.26, .220, .155), vec3(.40, .31, .20), R.g) * (.7 + .5 * nC.a), sh * (1. - c1) * .6 * (1. - town) * (1. - rk * .6)); col = mix(col, rc, c1); if (c1 > .3) { N = normalize(mix(N, vec3(0., 1., 0.), .5)); dn *= .25; } }
{ float sl = 1780. + (nL.b - .5) * 420. + (nA.b - .5) * 340. + (nB.a - .5) * 150. - uSnowK * 500. - uMv.z * 750. - cav * 2600., sn = R.r * smoothstep(sl - 90., sl + 170., yy + (nC.a - .5) * 90.) * (1. - .94 * smoothstep(.20, .36, slope - (yy - sl) * .00005 + (nR.b - .5) * .20 + (nS.b - .5) * .12 - cav * .4)); float dr = uSnowK * (R.r * .9 + (1. - R.r) * .55) * smoothstep(.55, .15, slope) * smoothstep(.3, .7, nB.a * .5 + uSnowK * .6); sn = max(sn, dr);
if (uKar3.z > 0.) sn = max(sn, (.97 - .70 * smoothstep(.48, .64, nB.a * .34 + nC.a * .2 + nL.b * .25 + nA.b * .2 - cav * 1.5)) * smoothstep(uKar3.z, uKar3.z * .55, length(vP.xz - uKar3.xy) + (nA.a - .5) * 9000.) * smoothstep(.75, .3, slope));
float sg = smoothstep(.30, .70, texture2D(tNoi, vec2(dot(w, vec2(.82, .57)) / 900., dot(w, vec2(-.57, .82)) / 150.)).a * .6 + nB.a * .4), sf = 1. - smoothstep(4., 30., px); dn += vec2(-.57, .82) * (nC.a - .5) * .9 * sn * (1. - smoothstep(.4, 2., px)) + (nA.rg - .5) * 1.1 * sn; vec3 sk = mix(vec3(.300, .352, .440), vec3(.425, .462, .520), sat(sg * .75 * sf + .5 * (1. - sf) + (nA.a - .5) * .9 - cav * 2.2)) * (.84 + .16 * nB.a + .10 * nR.b) * (1. - .12 * smoothstep(.2, .6, dt.a) * (1. - smoothstep(1500., 2000., yy))); col = mix(col, sk, sn * (1. - .62 * wood)); rough = mix(rough, 1.15, sn * .8); gloss += sn * .05; }
float wet = (1. - smoothstep(.1, 1.3, sd + (nC.b - .5) * .8)) * .55 + uWet * .36; col *= 1. - sat(wet) * .75; gloss += sat(wet) * .4;
vec3 dr = mix(vec3(nR.r - .5, nR.g - .5, 0.), vec3(0., nR.g - .5, nR.r - .5), step(.5, bxx)) * 1.5 + mix(vec3(nS.r - .5, nS.g - .5, 0.), vec3(0., nS.g - .5, nS.r - .5), step(.5, bxx)) * 1.3; N = normalize(N + vec3(dn.x, 0., dn.y) * rough * mix(.62, .22, steep) + dr * steep * rough * .50);
#if QL > 0
ts *= golge(vP);
#endif
/* from very far above: the relief is drawn a little stronger, or the land looks like a flat cloth */ { float ku = 2.4 * smoothstep(18., 70., px) * smoothstep(.10, .60, uSun.y); N = normalize(vec3(N.x * (1. + ku), N.y, N.z * (1. + ku))); }
/* from far above the eye sees woods, fields and dry land as clear colours */ float yk = smoothstep(14000., 45000., D) * (1. - uOvc) * smoothstep(.0, .45, uSun.y); if (yk > 0.) { float l = dot(col, vec3(.3, .59, .11)); col = mix(vec3(l), col, 1. + .55 * yk) * (1. + .10 * yk); col = max(col, 0.); }
vec3 c = lit(col, N, vP, yy, ts, sunV) * mix(1., ao, .62);
if (warm > 0.) c += col * vec3(.50, .27, .12) * warm * (1. - .75 * N.y) * (uSunC.r * max(uSun.y, 0.) * .55 + uAmb.g * .30) * (1. - uOvc * .8);
if (gloss > 0.) { vec3 r = reflect(V, normalize(mix(N, vec3(0., 1., 0.), .7))); r.y = abs(r.y); c += gloss * .55 * pow(1. - abs(V.y), 4.) * skyF(r); }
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
float gust = smoothstep(.30, .72, nA.a * .45 + nL.a * .55), lane = texture2D(tNoi, vec2(dot(w, vec2(.8, .6)) / 9000., dot(w, vec2(-.6, .8)) / 1500.)).a; float pt = .50 + .75 * gust + .35 * (lane - .5), am = (.24 + .55 * sp) * pt * mix(.55, 1., sea); vec2 sl = (mix(s0, texture2D(tWav, wq / 47. + uWO[0].yx).rg - .5, .5) * (1. - smoothstep(60., 480., D)) * .95 + s1.yx * (1. - smoothstep(180., 1100., D)) * .46 + (texture2D(tWav, wq / 211. + uWO[1].yx).rg - .5) * (1. - smoothstep(600., 3200., D)) * .24 + s3 * f1 * .20 + s2 * f2 * .24) * am; float s2v = (.0028 + .0050 * sp) * (2.6 - f0 - .6 * f1) * pt;
#if QL > 0
if (uWet > .1 && D < 70.) { vec2 rq = w * 1.3, ri = floor(rq), rf = rq - ri - .5; float rh = hash2(ri), rt = fract(uT * 1.1 + rh * 7.), rr = length(rf + (vec2(rh, fract(rh * 7.1)) - .5) * .4), rw = exp(-pow((rr - rt * .55) * 16., 2.)) * (1. - rt) * (1. - smoothstep(25., 70., D)); sl += rf / max(rr, .05) * rw * .5 * uWet; }
#endif
vec3 n = normalize(vec3(-sl.x, 1., -sl.y)); float cv = max(dot(-V, n), .03); vec3 r = reflect(V, n); r.y = abs(r.y) + sqrt(s2v) * .35; r = normalize(r); float F = .02 + .98 * pow(1. - cv, 5.) / (1. + 10. * sqrt(s2v));
vec3 H = normalize(uSun - V); vec2 dq = -H.xz / max(H.y, .05) - sl; float pr = exp(-dot(dq, dq) / (2. * s2v)) / (2. * PI * s2v), Fh = .02 + .98 * pow(1. - max(dot(H, uSun), 0.), 5.); vec3 spec = uSunC * min(Fh * pr / (4. * max(-V.y, .04) * pow(H.y, 4.)) * PI * .34, 16.) * smoothstep(-.01, .05, uSun.y) * sunV;
float road = min(pr * s2v * 6.28, 1.); spec *= mix(1., .35 + 2.2 * smoothstep(.50, .82, wa0.b * f0 + mix(k3, k1, .45) * (1. - f0) + (k2 - .5) * .3), .7 * (1. - smoothstep(1.2, 5., px)));
vec3 rfl = skyF(r); if (uEnvM > .5) {
#if __VERSION__ >= 300
vec3 e = textureLod(uEnvC, normalize(vec3(r.x, r.y + .05, r.z)), 2.0).rgb;
#else
vec3 e = textureCube(uEnvC, r, 2.).rgb;
#endif
if (uEnvE > .5) e = e * e * 4.; rfl = mix(rfl, e, .80 * smoothstep(.015, .09, r.y)); }
vec3 deep = mix(vec3(.0058, .0300, .0560), vec3(.0050, .0460, .0720), R.b) * (.72 + .56 * nL.a) * (.86 + .28 * nA.a), turq = mix(vec3(.022, .140, .140), vec3(.022, .290, .275), R.b), bot = mix(vec3(.34, .29, .19), vec3(.54, .47, .33), R.b) * (.75 + .5 * nB.a);
vec3 wc = mix(bot * vec3(.62, .92, .88), turq, 1. - exp(-dep * mix(1.5, .75, R.b))); wc = mix(wc, deep, 1. - exp(-pow(dep / mix(4.2, 8.5, R.b), 1.35))); wc = mix(wc, turq * .8, .30 * smoothstep(.55, .72, nA.a) * R.b * (1. - smoothstep(9., 15.5, dep))); wc = mix(vec3(.018, .062, .058) + bot * .2 * exp(-dep * .9), wc, sea);
wc += vec3(.004, .030, .028) * max(mix(.5, wa1.b * .6 + k1 * .4, f1) - .45, 0.) * (1. + 2.5 * pow(max(dot(V.xz, uSunH), 0.), 3.)) * sea * (.6 + sp);
vec3 o = mix(wc * (uSunC * max(uSun.y, 0.) * sunV * 1.05 + amb * .85), rfl * mix(1., .93, uOvc), F) + spec; o += vec3(.6, .7, .9) * uFl.w * .05 * F;
float fo = 0.; if (px < 60.) { float ph = dep * 2.6 + uT * .55 + (nB.a - .5) * 9. + s1.x * 2.; fo = (.5 + .5 * sin(ph)) * max(0., exp(-dep / .9) - .08) * smoothstep(.25, .62, nB.b * .6 + nC.b * .35); fo += max(0., exp(-dep / .22) - .05) * .85; fo *= (.45 + .6 * smoothstep(.1, .9, sp)) * (.5 + .9 * nL.b) * (1. - smoothstep(15., 60., px)) * mix(.12, 1., sea); }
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
function sample(L, i, j) { const t = L.t, x = i * t, z = j * t; GEO.all(x, z, t, o7); const k = (j & 255) * 256 + (i & 255), q = k * 4, h = o7[0] > o7[1] ? o7[0] : o7[1]; L.H[k] = h; if (h > L.max) L.max = h; let v = (h - H0) / HR * 65535 + .5 | 0; v = v < 0 ? 0 : v > 65535 ? 65535 : v; L.A[q] = v >> 8; L.A[q + 1] = v & 255; const s = o7[1] < -1e8 ? 15.8 : o7[0] - o7[1]; L.B[q] = s > 15.8 ? 254 : s < -16 ? 0 : 128 + s * 8 + .5 | 0; const r = t > 300 ? 9e9 : GEO.road(x, z) / (6 * t); L.B[q + 1] = r > 1 ? 255 : r * 255 | 0; L.B[q + 2] = t > 1200 ? 0 : GEO.town(x, z) * 255 | 0; L.B[q + 3] = (o7[6] > .5 ? o7[4] : o7[5]) * 255 | 0; }
function normals(L, x0, x1, z0, z1, X0, X1, Z0, Z1) { const H = L.H, A = L.A; for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) { const a = i > X0 ? i - 1 : i, b = i < X1 - 1 ? i + 1 : i, c = j > Z0 ? j - 1 : j, d = j < Z1 - 1 ? j + 1 : j, r = (j & 255) * 256, gx = (H[r + (b & 255)] - H[r + (a & 255)]) / ((b - a) * L.t), gz = (H[(d & 255) * 256 + (i & 255)] - H[(c & 255) * 256 + (i & 255)]) / ((d - c) * L.t), l = 127 / Math.sqrt(1 + gx * gx + gz * gz), q = (r + (i & 255)) * 4; A[q + 2] = 128.5 - gx * l | 0; A[q + 3] = 128.5 - gz * l | 0;
if (L.t >= 32 && L.B[q] > 127) { const r1 = (c & 255) * 256, r2 = (d & 255) * 256, a1 = a & 255, b1 = b & 255, i1 = i & 255, h = .52 * H[r + i1] + .08 * (H[r + a1] + H[r + b1] + H[r1 + i1] + H[r2 + i1]) + .04 * (H[r1 + a1] + H[r1 + b1] + H[r2 + a1] + H[r2 + b1]); let v = (h - H0) / HR * 65535 + .5 | 0; v = v < 0 ? 0 : v > 65535 ? 65535 : v; A[q] = v >> 8; A[q + 1] = v & 255; } } }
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
const ready = (L, ex, ez) => { if (L.fresh || L.x1 <= L.x0) return false; const cx = 2 * Math.floor(ex / (2 * L.t)), cz = 2 * Math.floor(ez / (2 * L.t)), h = NM / 2 + (ST > 1 ? 3 : 1); return L.x0 <= cx - h && L.x1 > cx + h && L.z0 <= cz - h && L.z1 > cz + h; };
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
LV, get low() { return kLow; }, get tris() { return nT; }, get draws() { return nD; }, get pending() { return pend; }, grid,
init() {
UT.tNoi.value = T.noi; UT.tFld.value = T.fld; UT.tFo.value = T.fo; UT.tFl2.value = T.fl2; UT.tFl3.value = T.fl3; UT.tDet.value = T.det; UT.tUc.value = T.uc || null; UT.tSeh.value = T.seh; UT.tCov.value = T.cov; UT.tWav.value = T.wav;
const r = GEO.raster, n = r.N, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { d[i * 4] = r.M[i * r.CH + 2] * 255; d[i * 4 + 1] = r.M[i * r.CH + 3] * 255; d[i * 4 + 2] = r.M[i * r.CH + 1] * 255; d[i * 4 + 3] = 255; } UT.tReg.value = dataTex(d, n, n, { clamp: 1, nomip: 1 }); if (GL2) UT.tReg.value.wrapS = UT.tReg.value.wrapT = THREE.MirroredRepeatWrapping;
for (let k = 0; k < NL; k++) LV.push(mkLevel(k)); LV.forEach((L, k) => { L.u.uTC.value = (LV[k + 1] || L).tA; L.u.uTD.value = LV[Math.min(NL - 1, k + 2)].tA; });
{ const u = {}; for (const k in LV[0].u) { const v = LV[0].u[k].value; u[k] = { value: v && v.clone && !v.isTexture ? v.clone() : v }; } u.uXm.value = 1; const geo = keep(new THREE.BufferGeometry()), M = new THREE.Mesh(geo, mat(TVS, TFS, Object.assign({}, UT, u, ZEM.UZ, GU))); M.frustumCulled = false; M.renderOrder = 19; M.visible = false; M.matrixAutoUpdate = false; V.scene.add(M); X = { geo, mesh: M, u }; }
this.size();
},
size() { grid(...RG[qual]); },
fill(ex, ey, ez, agl, ms) {
const end = performance.now() + ms; kMin = clamp(Math.floor(Math.log2(Math.max(agl, 1) / (NM * .55) / T0)), qual < 1 && hizli ? 1 : 0, NL - 4); pend = 0; let guard = 0;
while (guard++ < 400) {
let b = null, bv = 0; for (let k = NL - 1; k >= kMin; k--) { const L = LV[k]; if (!L.job) L.job = plan(L, ex, ez); if (!L.job) continue; const rd = ready(L, ex, ez), v = rd ? 1 + Math.max(Math.abs(ex / L.t - (L.x0 + L.x1) / 2), Math.abs(ez / L.t - (L.z0 + L.z1) / 2)) : 1000 + k; if (v > bv) { bv = v; b = L; } }
if (!b) break; if (b.job.x1 - b.job.x0 > 0 && !work(b, end)) { pend = 1; break; } if (performance.now() > end) { pend = 1; break; }
}
},
update(dt, snap, agl) {
const cam = V.cam, ox = V.org.x + cam.position.x, oy = V.org.y + cam.position.y, oz = V.org.z + cam.position.z; let k0 = NL; for (let k = NL - 1; k >= kMin; k--) { if (!ready(LV[k], ox, oz)) break; k0 = k; }
for (let k = 0; k < NL; k++) { const L = LV[k]; if (k < k0) L.fade = 0; else L.fade = snap || k === NL - 1 ? 1 : Math.min(1, L.fade + dt * 1.6); } kLow = k0; nT = nD = 0;
pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const K = LV[Math.min(k0, NL - 1)]; if (k0 !== k1 || snap || frame % 8 === 0) mima(K, ox, oz);
foot = reach(cam, oy); if (foot > NM / 2 * K.t * .92) foot = 1e9; X.mesh.visible = false; const showX = ST > 1 && k0 < NL && K.fade >= 1 && agl < K.t * 45; if (k0 !== k1 || !showX) xf = 0; if (showX) xf = snap ? 1 : Math.min(1, xf + dt * 1.6); k1 = k0;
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
}
};
})();
const SK = GEO.SOKAK, a7 = [0, 0, 0, 0, 0, 0, 0], g2 = [0, 0];
const toGrid = (x, z) => { const u = x * SK.c + z * SK.s, v = -x * SK.s + z * SK.c; g2[0] = u + 90 * Math.sin(v / 740 + 1) + 40 * Math.sin(v / 310); g2[1] = v + 80 * Math.sin(u / 690); return g2; };
const fromGrid = (a, b) => { let u = a, v = b; for (let i = 0; i < 6; i++) { const w = v; v = b - 80 * Math.sin(u / 690); u = a - 90 * Math.sin(w / 740 + 1) - 40 * Math.sin(w / 310); } g2[0] = u * SK.c - v * SK.s; g2[1] = u * SK.s + v * SK.c; return g2; };
const MEVZI = [], acikMi = (x, z, m) => { for (let i = 0; i < MEVZI.length; i += 2) { const a = x - MEVZI[i], b = z - MEVZI[i + 1]; if (a * a + b * b < m * m) return true; } return false; }; let mevS = '', mevT = 0;
function mevziBak() { if (typeof SAVUN === 'undefined' || !SAVUN.bat || performance.now() - mevT < 700) return false; mevT = performance.now(); let g = ''; const L = []; for (const B of SAVUN.bat) { if (B.tr || B.durum === 'yol') continue; for (const e of B.birim) { L.push(e.x, e.z); g += Math.round(e.x / 12) + ',' + Math.round(e.z / 12) + ';'; } } if (typeof TAARRUZ !== 'undefined' && TAARRUZ.rampa) for (const q of TAARRUZ.rampa) if (!q.tr && q.e) { L.push(q.e.x, q.e.z); g += Math.round(q.e.x / 12) + ',' + Math.round(q.e.z / 12) + ';'; } if (g === mevS) return false; mevS = g; const E = MEVZI.concat(L); MEVZI.length = 0; MEVZI.push(...L); return E; }
const park = (i, j) => ((i * 7 + j * 13) % 17 + 17) % 17 < 2;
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
const OBJ = (() => {
let evCap = 3000, evK = 0, veg, town, mv, mr, mt, mgo, mh, mo; const UV = { uGR: { value: 1 }, tTree: { value: null }, uBoy: { value: BOY }, uAn: { value: v3() }, uRad: { value: 1 }, uPix: UT.uPix }, UH = { uAn: { value: v3() }, uRad: { value: 1 }, uNight: UT.uNight, uPix: UT.uPix, uSnowK: UT.uSnowY };
const USL = Object.keys(YER).filter(k => YER[k].k === 'us').map(k => { const y = YER[k], a = y.hdg * D2R; return { x: y.x, z: y.z, s: Math.sin(a), c: -Math.cos(a), l: y.len / 2, r: y.r }; });
function disari(x, z) { for (const b of USL) { const qx = x - b.x, qz = z - b.z; if (qx * qx + qz * qz > 1.6e7) continue; const f = Math.abs(qx * b.s + qz * b.c), r = -qx * b.c + qz * b.s; return !(f < b.l + 700 && r > -420 && r < 940) && Math.abs(r) > 260 + Math.max(0, f - b.l) * .06; } return false; }
let kE = 0, kH = false; function ek(x, z) { const n = T.noi.image.width, a = T.noi.image.data, i = ((Math.floor(z / 16384 * n) & (n - 1)) * n + (Math.floor(x / 16384 * n) & (n - 1))) * 4; if (a[i + 2] * .5 + a[i + 3] * .55 < 105) return false; const m = T.fl2.image.width, u = x / 4096, v = z / 4096, fu = u - Math.floor(u), fv = v - Math.floor(v), q = T.fl3.image.width; kE = T.fl3.image.data[((((fv * q) | 0) & (q - 1)) * q + (((fu * q) | 0) & (q - 1))) * 4] * 24 / 255; kH = (T.fl2.image.data[((fv * m | 0) * m + (fu * m | 0)) * 4 + 1] & 16) > 0; return true; }
const GR = () => [.85, 1.05, 1.2][qual], RV = [2200, 3400, 5200], RT = [4600, 7600, 13000];
function growTile(x0, z0, out, J, end) {
const G = 28, c = 512 / G; let n = J.n; const ix = Math.round(x0 / 512), iz = Math.round(z0 / 512); if (!J.q) { GEO.all(x0 + 256, z0 + 256, 60, a7); if (a7[2] < -1500) return 0; J.y = a7[0]; } const y0 = J.y, land = GEO.iklim(x0 + 256, z0 + 256);
for (let q = J.q; q < G * G; q++) { if ((q & 31) === 31 && q > J.q && performance.now() > end) { J.q = q; J.n = n; return -1; }                    // spread order: a prefix of the list is an even sample of the tile
const m = (q * 419 + 31) % (G * G), i = m % G, j = (m / G) | 0, h1 = hash(ix * G + i, iz * G + j), h2 = hash(iz * G + j + 7000, ix * G + i), h3 = hash(ix * 31 + m, iz * 17 + 5), x = x0 + (i + h1) * c, z = z0 + (j + h2) * c; GEO.all(x, z, 9, a7); const H = a7[0], w = a7[1], L = a7[2], U = a7[3], wd = a7[5], sd = H - w; if (sd < .7 || L < 4) continue; let k = -1, s = 1; const tw = GEO.town(x, z);
if (U > .55 && tw < .02 && !disari(x, z) && !(U < .92 && h3 < .1)) continue;
if (tw > .12) { if (h3 > .75) continue; toGrid(x, z); const pu = Math.floor(g2[0] / SK.w), pv = Math.floor(g2[1] / SK.d), fu = Math.abs(g2[0] / SK.w - pu - .5) * SK.w, fv = Math.abs(g2[1] / SK.d - pv - .5) * SK.d; if (h3 > (park(pu, pv) ? .75 : .13) || fu > SK.w / 2 - 6 || fv > SK.d / 2 - 6) continue; k = land === 'col' ? 5 : land === 'dag' ? (h3 < .05 ? 0 : 2) : h3 < .05 ? 4 : 2; s = .55 + h1 * .4; }
else if (land === 'col') { const rv = sd < 9 && w > 1; if (rv && h3 < .4) { k = h3 < .16 ? 5 : 7; s = .8 + h2 * .5; } else if (a7[4] > .5 ? h3 < .16 : h3 < .02) { k = 8; s = .6 + h2 * h2 * 2.4; } else if (h3 > .94) { k = 7; s = .5 + h2 * .7; } }
else if (land === 'dag') { if (wd > .5) { k = h3 < .74 ? (h1 < .5 ? 20 : 21) : h3 < .84 ? 0 : 1; s = .8 + h2 * .5; if (h3 < .2 && H < 700) k = 24; } else if (wd > .28 && h3 < .3) { k = h3 < .2 ? 0 : 2; s = .55 + h2 * .5; } else if (h3 < .035) { k = H > 1300 ? 8 : 2 + (h2 > .5 ? 1 : 0); s = .7 + h2 * .8; } else if (h3 > .95 && H < 1600) { k = 0; s = .6 + h2 * .5; } }
else if (land === 'ada') { if (H < 9 && L < 260) { if (h3 < .12) { k = 5; s = .8 + h2 * .5; } } else if (wd > .5) { k = h3 < .55 ? 25 : h3 < .72 ? 23 : h3 < .84 ? 2 : h3 < .93 ? 7 : 4; s = .6 + h2 * .45; } else if (h3 < .3) { k = 7; s = .55 + h2 * .8; } else if (h3 > .97) { k = 8; s = .6 + h2 * 1.5; } }
else { if (wd > .5) { k = h3 < .24 ? 22 : h3 < .42 ? 23 : h3 < .60 ? 24 : h3 < .82 ? 25 : h3 < .90 ? 3 : h3 < .96 ? 2 : 1; s = .68 + h2 * .5; } else if (wd > .25 && h3 < .3) { k = h3 < .12 ? 7 : h3 < .22 ? 3 : 2; s = .55 + h2 * .5; } else if (sd < 7 && w > 2) { if (h3 < .3) { k = 3; s = .7 + h2 * .5; } } else if (H < 520 && ek(x, z)) { if (kE < 5.5 && kE > .8) { if (h3 < (kH ? .85 : .16)) { k = h2 < .40 ? 7 : h2 < .66 ? 3 : h2 < .90 ? 2 : h2 < .95 ? 4 : 6; s = .62 + h1 * .5; } } else if (h3 < .012) { k = h2 < .5 ? 3 : 6; s = .7 + h2 * .5; } } else if (H < 520 && h3 < .19) { k = h3 < .05 ? 6 : h3 < .07 ? 3 : h3 < .078 ? 4 : 7; s = .65 + h2 * .6; } else if (h3 > .985) { k = 8; s = .5 + h2; } }
if (k < 0 || GEO.road(x, z) < 11 || n > 5990 || ZEM.saha(x, z, 9) || acikMi(x, z, 30)) continue; const o = n * 6; out[o] = x - x0 - 256; out[o + 1] = H; out[o + 2] = z - z0 - 256; out[o + 3] = s * (k > 19 ? [19, 18, 14.5, 14, 16, 15][k - 20] : [15, 17, 11, 12, 13, 9.5, 5.6, 2.4, 2.6][k]); out[o + 4] = k > 19 ? 19 - k : k; out[o + 5] = Math.floor(h1 * 63); n++;
}
for (let i = 0; i < n; i++) out[i * 6 + 5] += i / n * .98; a7[0] = y0; return n;                          // fraction = place in the row: the last ones are left out first
}
function townTile(x0, z0, out, J, end) {
const S0 = 1024; let near = null; for (const t of GEO.towns) if (Math.abs(t.x - x0 - S0 / 2) < t.r * 1.3 + S0 / 2 && Math.abs(t.z - z0 - S0 / 2) < t.r * 1.3 + S0 / 2) { near = t; break; } if (!near) return 0; const L = J.L || (J.L = []), big = near.big, u = near.ik || (near.ik = GEO.iklim(near.x, near.z)), cx = x0 + S0 / 2, cz = z0 + S0 / 2, qq = toGrid(cx, cz), qx = qq[0], qz = qq[1], i0 = Math.floor((qx - 990) / SK.w), i1 = Math.ceil((qx + 990) / SK.w), j0 = Math.floor((qz - 860) / SK.d), j1 = Math.ceil((qz + 860) / SK.d);
for (let j = j0 + J.q; j <= j1; j++) { if (j > j0 + J.q && performance.now() > end) { J.q = j - j0; return -1; } for (let i = i0; i <= i1; i++) {
const bx = (i + .5) * SK.w, bz = (j + .5) * SK.d; fromGrid(bx, bz); const wx = g2[0], wz = g2[1]; if (wx < x0 - 60 || wx > x0 + S0 + 60 || wz < z0 - 60 || wz > z0 + S0 + 60) continue; const h = hash(i, j), D = GEO.town(wx, wz), dc = Math.hypot(wx - near.x, wz - near.z) / near.r; if (D < .13) continue; if (park(i, j) && (big || h > .5)) continue;
const put = (lx, lz, w, d, H, roof, ty, sd) => { fromGrid(bx + lx, bz + lz); const px = g2[0], pz = g2[1]; if (px < x0 || px >= x0 + S0 || pz < z0 || pz >= z0 + S0) return; if (GEO.town(px, pz) < .14 || GEO.sea(px, pz) || acikMi(px, pz, 34 + Math.max(w, d) * .6)) return; if (big < 1 && GEO.road(px, pz) < Math.max(14, Math.max(w, d) * .5 + 8)) return; L.push([px - x0 - S0 / 2, GEO.h(px, pz), pz - z0 - S0 / 2, H, w, d, roof, ty + sd * .98]); }, tower = big > .9 && D > .7 && dc < .15, mid = big > .2 && D > .42 && dc < .74, toki = !tower && big >= .4 && dc > .5 && D > .24 && hash(Math.floor(i / 4) + 90, Math.floor(j / 4) + 17) < .13;
if (big >= .25 && !tower && dc > .34 && hash(Math.floor(i / 6) + 50, Math.floor(j / 6) - 50) < .20) { for (let e = 0; e < 2; e++) { const q = hash(i * 3 + e, j * 5 + 1); if (q < .12) continue; if (q > .82) { for (let t = 0; t < 3; t++) put((e - .5) * 42 + (t - 1) * 12, (q - .9) * 60, 9.5, 9.5, 10 + q * 5, .8, 4, q); continue; } put((e - .5) * 42, (h - .5) * 8, 36, 40 + q * 16, 7.5 + q * 5, 2.4, 3, q); } }
else if (toki) { const H = 26 + Math.floor(hash(Math.floor(i / 4), Math.floor(j / 4)) * 5) * 3.3, sd = hash(Math.floor(i / 4), 7); if (h < .8) { put(-24, -10, 20, 20, H, 0, 1, sd); put(24, 8, 20, 20, H, 0, 1, sd); if (h < .3) put(0, 24, 16, 9, 6, 2.2, 0, h); } else put(0, 0, 44, 17, H * .7, 0, 1, sd); }
else if (mid && dc < .5) { const n = big > .9 ? 4 : 3, W0 = 84 / n, hm = (big > .9 ? 17 : big > .6 ? 14 : 11) * (1.25 - dc * .8); for (let e = 0; e < n; e++) for (let s = -1; s < 2; s += 2) { const q = hash(i * 7 + e, j * 3 + s), p = hash(j * 11 + e, i * 5 + s); if (q < .05) continue; const H = Math.max(6, Math.round(hm * (.62 + .75 * q) / 3.3) * 3.3), rf = u === 'col' ? 0 : p < .46 ? 2.4 + p : 0; put((e - (n - 1) / 2) * W0, s * (18.5 + p * 3), W0 - 1 - (p > .8 ? 5 : 0), 17 + q * 5, H, rf, 1, p); } }
else if (tower) { const H = (18 + 86 * Math.pow(h, 1.7)) * (big > .9 ? 1 : .55) * (1.2 - dc); if (h > .55) { put(0, 0, 66, 50, 12, 0, 1, h); put(-6 + h * 10, 0, 30 + h * 10, 28, H, 0, 2, h); } else { put(-20, 0, 32, 46, H * .8, 0, 2, h); put(21, -8, 30, 34, H * 1.15, 0, 1, hash(j, i)); } }
else if (mid && u !== 'col' || mid && h < .4) { const n = 3; for (let e = 0; e < n; e++) { const q = hash(i * 5 + e, j); put((e - 1) * 27, (h - .5) * 14 - 13, 22, 19, 9 + q * 14, q < .45 ? 3.4 : 0, 1, q); put((e - 1) * 27, (h - .5) * 8 + 19, 21, 17, 8 + hash(j, i * 3 + e) * 12, q > .5 ? 3.2 : 0, 0, hash(e, j)); } }
else for (let e = 0; e < 8; e++) { const q = hash(i * 11 + e, j * 7), p = hash(j * 13 + e, i); if (q < (big ? .07 : .34)) continue; const w = 11.5 + p * 6.5, d = 9.5 + q * 6; put(((e & 3) - 1.5) * 19.5 + (p - .5) * 3, (e < 4 ? -1 : 1) * 19 + (q - .5) * 8, p > .5 ? w : d, p > .5 ? d : w, 4 + p * p * 6.5, u === 'col' ? 0 : 2.2 + q * 1.4, 0, p); }
} }
L.sort((a, b) => b[3] * b[4] - a[3] * a[4]); const n = Math.min(L.length, 5990); for (let i = 0; i < n; i++) { L[i][6] += Math.floor(i / n * 99) * 10; out.set(L[i], i * 8); } a7[0] = n ? L[0][1] : 0; return n;
}
const inst = (g, ib, names) => { let o = 0; for (const [n, c] of names) { g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, c, o)); o += c; } };
return {
get n() { return [veg ? veg.n : 0, town ? town.n : 0, CAR.n]; }, get wait() { return veg ? veg.wait + town.wait : 0; }, clear() { veg.clear(); town.clear(); },
init() {
UV.tTree.value = T.tree; veg = tiles({ size: 512, st: 6, two: 700, max: 17000, ph: 1, step: 60, R: () => RV[qual], cap: () => [3600, 9000, 17000][qual], gen: growTile, frac: d => d > 1 ? 0 : Math.min(1, Math.pow(1.04 - d, 1.5) * GR()) }); town = tiles({ size: 1024, st: 8, max: 12000, ph: 3, step: 160, R: () => RT[qual], cap: () => evCap, gen: townTile, frac: d => d > 1 ? 0 : clamp(1.25 - d * 1.15, .1, 1) });
const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); inst(g, veg.ib, [['iP', 4], ['iA', 2]]);
mv = new THREE.Mesh(g, mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn; uniform float uRad, uPix, uGR, uBoy[8], uCY; uniform vec3 uSun; uniform vec2 uSunH; varying vec2 vU; varying vec3 vR, vUp, vC; varying float vF, vS, vTs;
${YERH}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 4., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
void main(){ vec3 b = iP.xyz + uAn; float D = length(b); vec3 V = b / D; float hh = floor(iA.y) / 63., s = iP.w * (1. + .35 * smoothstep(.2, 1., D / uRad)), far = smoothstep(.0, .13, min(1.13, pow(max(1.04 - D / uRad, 0.), 1.5) * uGR + .012) - fract(iA.y)) * (1. - smoothstep(uRad * .86, uRad * .99, D)); if (iA.x > 7.5 || far <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; }
float k = iA.x, w = 1.38, c = -k - 1.; vec2 q = position.xy; float mi = fract(hh * 31.5) > .5 ? 1. : -1.; vec3 a;
if (k > -.5) { w = uBoy[int(k + .5)]; vU = vec2((k + .5 + q.x * .97 * mi) / 8., (1. - q.y) * .25); a = k < 1.5 ? vec3(.029, .041, .023) : k < 2.5 ? vec3(.054, .069, .027) : k < 3.5 ? vec3(.070, .078, .033) : k < 4.5 ? vec3(.025, .040, .019) : k < 5.5 ? vec3(.090, .104, .042) : k < 6.5 ? vec3(.118, .124, .080) : vec3(.080, .082, .040); }
else { float ro = floor(c / 2.); vU = vec2((c - ro * 2. + .5 + q.x * .985 * mi) / 2., .25 + (ro + 1. - q.y) * .25); a = c < 1.5 ? vec3(.028, .040, .023) : c < 3.5 ? vec3(.056, .067, .028) : c < 4.5 ? vec3(.042, .055, .025) : vec3(.047, .060, .027); }
vec3 r = normalize(vec3(-V.z, 0., V.x)), u = normalize(mix(vec3(0., 1., 0.), cross(r, V), .20 + .70 * V.y * V.y)); vec3 p = b + (r * q.x * w * s + u * (q.y - .02) * s) * far; vR = r * mi; vUp = u; vC = a * (.72 + .56 * fract(hh * 7.7)) * mix(vec3(1.), vec3(1.22, 1.04, .84), smoothstep(.6, 1., fract(hh * 3.3 + .1))); vF = q.y; vS = mi; vTs = yerG(b);
vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree, tNoi; uniform float uSnowK, uPix; varying vec2 vU; varying vec3 vR, vUp, vC; varying float vF, vS, vTs;
${LITG}
void main(){ float D = length(vP), px = D * uPix, ya = 1. - smoothstep(.03, .14, px); vec2 vU2 = vU; float yl = .5; /* near by: single leaves instead of smooth balls */ if (ya > 0.) { vec4 q1 = texture2D(tNoi, vU * vec2(8., 4.) * 2.3), q2 = texture2D(tNoi, vU.yx * vec2(4., 8.) * 5.1 + .3); vU2 += ((q1.rg - .5) * .55 + (q2.rg - .5) * .45) * vec2(.011, .022) * ya * smoothstep(.10, .25, vF) * smoothstep(.99, .86, vF) * smoothstep(0., .12, .5 - abs(fract(vU.x * 8.) - .5)); yl = mix(.5, q2.a * .6 + q1.b * .4, ya); } vec4 t = texture2D(tTree, vU2); if (t.a < mix(.50, .30, smoothstep(.1, .7, px))) discard; vec3 V = vP / D; vec2 e = t.rg * 2. - 1.; vec3 n = normalize(vR * e.x + vUp * e.y + cross(vR, vUp) * vS * sqrt(max(.05, 1. - dot(e, e)))); float ao = t.b, s, oc; vec3 c = vC * (.80 + .85 * ao) * (.35 + 1.3 * yl); c = mix(c, vec3(.78, .82, .88), uSnowK * .60 * smoothstep(.1, .8, e.y) * smoothstep(.4, .8, ao));
vec3 a0 = c; float lw = mix(.24, 1., smoothstep(.03, .38, uSun.y)); /* a low sun reaches only the tips of a closed wood */ c = lit(c, normalize(n + vUp * .35 + uSun * .30), vP, vP.y + uCY, vTs * lw * (.50 + .50 * smoothstep(.2, .65, ao)), s) * (.58 + .62 * ao); float tr = max(dot(V, uSun), 0.); c += a0 * vec3(.92, 1.0, .40) * uSunC * s * vTs * lw * (1. - uOvc) * ao * (.10 + .42 * tr * tr * tr); finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({ uSnowK: UT.uSnowK, tNoi: UT.tNoi, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV, HU), { side: THREE.DoubleSide })); mv.renderOrder = 8;
const teil = q => { const o = keep(new THREE.InstancedBufferGeometry()); for (const k in q.attributes) o.setAttribute(k, q.attributes[k]); o.setIndex(q.index); return o; };
const DARK = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 };
mgo = new THREE.Mesh(teil(g), mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn, uSun; uniform vec2 uSunH; uniform float uCY, uBoy[8], uShR; varying vec2 vU; varying float vF;
${YERH}
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), k = iA.x, w = 2., c = -k - 1., hh = floor(iA.y) / 63., mi = fract(hh * 31.5) > .5 ? 1. : -1.; if (k > 7.5 || D > uShR || (D > uShR * .5 && fract(iA.y) > .6)) { gl_Position = vec4(0., 0., -9., 1.); return; } vec2 q = position.xy;
if (k > -.5) { w = uBoy[int(k + .5)]; vU = vec2((k + .5 + q.x * .97 * mi) / 8., (1. - q.y) * .25); } else { float ro = floor(c / 2.); vU = vec2((c - ro * 2. + .5 + q.x * .985 * mi) / 2., .25 + (ro + 1. - q.y) * .25); w = 1.25; }
float L = min(1. / max(uSun.y, .05) * length(uSun.xz), 3.4); vec2 g = b.xz + (vec2(-uSunH.y, uSunH.x) * q.x * w * (k > -.5 ? 1. : 1.) - uSunH * (q.y * max(L, .45) - .06)) * iP.w; float y = yerH(g) - uCY; vF = 1. - smoothstep(uShR * .7, uShR, D); vec3 p = vec3(g.x, y + .25 + D * .0012, g.y); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree; varying vec2 vU; varying float vF;
${LITG}
void main(){ float a = texture2D(tTree, vU).a, y = vP.y + uCY, oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)), D = length(vP); gl_FragColor = vec4(0., 0., 0., a * vF * .60 * cloudSh(vec3(vP.x, y, vP.z)) * (1. - oc) * smoothstep(.02, .12, uSun.y) * exp(-D * (uHz.x + uHz.z)) * (1. - uIn * 40.)); }`, Object.assign({ uShR: { value: 1500 }, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV, HU), Object.assign({ side: THREE.DoubleSide }, DARK))); mgo.renderOrder = 43;
const rg = keep(new THREE.InstancedBufferGeometry()), ic = new THREE.IcosahedronGeometry(1, 0), rp = ic.attributes.position, f3 = v3(); for (let i = 0; i < rp.count; i++) { f3.fromBufferAttribute(rp, i); const k = .72 + .5 * hash(Math.round(f3.x * 50) + 99, Math.round(f3.y * 70 + f3.z * 900)); rp.setXYZ(i, f3.x * k * 1.25, f3.y * k * .8, f3.z * k); } ic.computeVertexNormals(); rg.setAttribute('position', rp); rg.setAttribute('normal', ic.attributes.normal); inst(rg, veg.ib2, [['iP', 4], ['iA', 2]]);
mr = new THREE.Mesh(rg, mat(`
attribute vec4 iP; attribute vec2 iA; uniform vec3 uAn; uniform float uRad; varying vec3 vN; varying float vS;
void main(){ vec3 b = iP.xyz + uAn; if (iA.x < 7.5 || length(b) > uRad * .7) { gl_Position = vec4(0., 0., -9., 1.); return; } float a = floor(iA.y) * .635, c = cos(a), s = sin(a); vec3 q = position * iP.w; q = vec3(q.x * c - q.z * s, q.y, q.x * s + q.z * c); vN = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c); vS = floor(iA.y) / 63.; vec3 p = b + q * smoothstep(uRad * .7, uRad * .5, length(b)) + vec3(0., iP.w * .2, 0.); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform vec3 uRC; varying vec3 vN; varying float vS;
${LITG}
void main(){ float D = length(vP), s; vec3 c = lit(uRC * (.7 + .6 * vS), normalize(vN), vP, vP.y + uCY, 1., s); finish(aerial(c, vP / D, D, vP.y + uCY), 1.); }`, Object.assign({ uRC: { value: c3(.3, .27, .23) }, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UV))); mr.renderOrder = 9;
const p = [], nn = [], ix = [], q4 = (a, b, c, d, n) => { const k = p.length / 3; for (const v of [a, b, c, d]) p.push(...v); for (let i = 0; i < 4; i++) nn.push(...n); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }, t3 = (a, b, c, n) => { const k = p.length / 3; for (const v of [a, b, c]) p.push(...v); for (let i = 0; i < 3; i++) nn.push(...n); ix.push(k, k + 1, k + 2); }, e = .5;
q4([-e, 0, e], [e, 0, e], [e, 1, e], [-e, 1, e], [0, 0, 1]); q4([e, 0, -e], [-e, 0, -e], [-e, 1, -e], [e, 1, -e], [0, 0, -1]); q4([e, 0, e], [e, 0, -e], [e, 1, -e], [e, 1, e], [1, 0, 0]); q4([-e, 0, -e], [-e, 0, e], [-e, 1, e], [-e, 1, -e], [-1, 0, 0]);
const o = .54; q4([-o, 1, o], [o, 1, o], [o, 2, 0], [-o, 2, 0], [0, 1, 1]); q4([o, 1, -o], [-o, 1, -o], [-o, 2, 0], [o, 2, 0], [0, 1, -1]); t3([e, 1, e], [e, 1, -e], [e, 2, 0], [1, 0, 0]); t3([-e, 1, -e], [-e, 1, e], [-e, 2, 0], [-1, 0, 0]);
{ const keepF = [0, 2, 4, 5], q = []; for (const f of keepF) q.push(...ix.slice(f * 6, f * 6 + 6)); q.push(...ix.slice(36, 39)); ix.length = 0; ix.push(...q); }
const hg = keep(new THREE.InstancedBufferGeometry()); hg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); hg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3)); hg.setIndex(ix); inst(hg, town.ib, [['iP', 4], ['iA', 4]]);
mt = new THREE.Mesh(hg, mat(`
attribute vec4 iP, iA; uniform vec3 uAn; uniform float uRad; uniform vec2 uOG; varying vec3 vN, vQ; varying vec4 vA; varying float vR, vR2, vTs; uniform float uCY; uniform vec3 uSun; uniform vec2 uSunH;
${YERH}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 4., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), up = position.y > 1.5 ? 1. : 0., rf = mod(iA.z, 10.), k = (1. - smoothstep(uRad * .85, uRad, D)) * smoothstep(-.03, .07, clamp(1.25 - D / uRad * 1.15, .1, 1.) - floor(iA.z * .1) / 99.); if (k <= 0.) { gl_Position = vec4(0., 0., -9., 1.); return; }
vec2 wa = b.xz + uOG; float gv = -wa.x * ${SK.s.toFixed(7)} + wa.y * ${SK.c.toFixed(7)}, an = .311 + .7 * atan(90. / 740. * cos(gv / 740. + 1.) + 40. / 310. * cos(gv / 310.)), cs = cos(an), sn = sin(an);
vec3 mi = vec3(b.x * cs + b.z * sn > 0. ? -1. : 1., 1., b.z * cs - b.x * sn > 0. ? -1. : 1.), po = position * mi, no = normal * mi, q = vec3(po.x * iA.x, po.y > .5 ? iP.w + up * rf : -3., po.z * iA.y); if (iA.w > 4. && po.y > 1.5) q.x *= .2; if (rf < .1) q.xz = clamp(po.xz, -.5, .5) * iA.xy; q.y *= k; vec3 n = abs(no.y) > .5 ? normalize(vec3(0., iA.y * .5, no.z * max(rf, .001))) : no;
vN = vec3(n.x * cs - n.z * sn, n.y, n.x * sn + n.z * cs); vec3 p = b + vec3(q.x * cs - q.z * sn, q.y, q.x * sn + q.z * cs); vR = abs(normal.y); vTs = yerG(b); vR2 = iA.y; vQ = vec3(abs(normal.x) > .5 ? q.z : q.x, vR > .5 ? q.z : q.y, abs(normal.x) > .5 ? iA.y : iA.x); vA = vec4(iP.w, floor(iA.w), fract(iA.w), rf); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform float uNight, uPix, uSnowK, uDes; varying vec3 vN, vQ; varying vec4 vA; varying float vR, vR2, vTs;
${LITG}
void main(){
float D = length(vP), px = D * uPix, s, h = floor(vA.z * 4096. + .5) / 4096., flat0 = step(vA.w, .1), ty = vA.y; vec3 V = vP / D, N = normalize(vN), c, glow = vec3(0.); vec2 id = vec2(floor(h * 971. + .01), floor(ty + .5) * 17.); vec3 dirt = vec3(1.);
if (vR > .5) {
if (ty > 2.5) { c = ty > 3.5 ? vec3(.42, .42, .40) : mix(mix(vec3(.25, .27, .28), vec3(.40, .40, .38), fract(h * 7.3)), mix(vec3(.13, .20, .27), vec3(.30, .14, .09), step(.5, fract(h * 23.))), step(.62, fract(h * 11.7))); c *= .82 + .18 * smoothstep(.15, .3, abs(fract(vQ.x / 1.2) - .5)) * (1. - smoothstep(.3, 1., px)); if (px < 2. && ty < 3.5) c = mix(c, vec3(.46, .50, .52), step(.82, fract(vQ.x / 9.)) * .8); }
else if (flat0 > .5) { // felt or gravel inside a parapet, stair hut, water tanks and cooling units with their shadows
c = mix(vec3(.150, .145, .135), vec3(.30, .27, .235), fract(h * 7.3)); c = mix(c, vec3(.25, .13, .09), step(.80, fract(h * 31.)) * .7);
if (px < 2.5) { float f1 = 1. - smoothstep(.8, 2.5, px); vec2 q = vQ.xy; c *= 1. + f1 * (.26 * (hash2(floor(vec2(q.x * .30, h * 99.))) - .5) + .20 * (hash2(floor(q * .16) + h * 9.) - .5)); vec2 e2 = vec2(vQ.z, vR2) * .5 - abs(q); float ed = min(e2.x, e2.y);
vec2 g = floor(q / 4.6), u = q - (g + .5) * 4.6; float hh = hash2(g + h * 57.), z = .55 + .9 * fract(hh * 13.); vec2 bs = hh > .90 ? vec2(1.9, 1.5) : vec2(z, z * .7); if (hh > .66 && ed > 2.6) { vec2 a = abs(u) - bs, b = abs(u - vec2(.8, -.6)) - bs; float m0 = max(a.x, a.y), m1 = max(b.x, b.y); c *= 1. - .55 * f1 * (1. - smoothstep(-.1, .1 + px * .5, m1)); c = mix(c, hh > .90 ? vec3(.36, .33, .29) : fract(hh * 29.) > .55 ? (u.y < -bs.y * .3 ? vec3(.55, .56, .56) : vec3(.035, .055, .10)) : fract(hh * 29.) > .3 ? vec3(.44, .45, .45) : vec3(.12, .14, .17), f1 * (1. - smoothstep(-.1, .1 + px * .5, m0))); }
c *= 1. - .35 * f1 * step(.45, ed) * (1. - smoothstep(.5, 1.3, ed)); c = mix(c, c * 1.2 + .08, f1 * (1. - smoothstep(.4, .5 + px * .3, ed))); } }
else { c = mix(mix(vec3(.265, .108, .062), vec3(.345, .175, .108), fract(h * 5.7)), vec3(.205, .125, .092), step(.7, fract(h * 19.))); c = mix(c, vec3(.13, .125, .13), step(.86, fract(h * 11.3))); if (px < .5) c *= .82 + .28 * step(.5, fract(vQ.x * 1.6)); c *= .85 + .3 * hash2(floor(vec2(vQ.x * .7, h * 50.))); }
c = mix(c, vec3(.8, .84, .9), uSnowK * .82);
} else {
float pq = fract(h * 9.1) * 7.; vec3 w = pq < 1.6 ? vec3(.50, .445, .345) : pq < 3. ? vec3(.55, .53, .485) : pq < 4. ? vec3(.47, .335, .195) : pq < 4.8 ? vec3(.47, .305, .235) : pq < 5.5 ? vec3(.36, .41, .325) : pq < 6.1 ? vec3(.355, .41, .455) : vec3(.40, .385, .36); w *= .86 + .22 * fract(h * 3.7); w = mix(w, mix(vec3(.47, .365, .25), vec3(.58, .50, .385), fract(h * 3.7)), uDes); if (ty > 1.5) w = mix(vec3(.18, .22, .26), vec3(.40, .395, .38), step(.5, fract(h * 13.))); if (ty > 2.5) w = ty > 3.5 ? vec3(.50, .49, .47) : mix(vec3(.36, .37, .37), vec3(.25, .30, .34), fract(h * 13.));
float fl = ty > .5 ? 3.3 : 2.9, cw = ty > 1.5 ? 2.2 : 3.2; vec2 q = vec2((vQ.x + vQ.z * .5) / cw, vQ.y / fl), k = floor(q), f = fract(q); float r = hash2(k + id), nr = 1. - smoothstep(.5, 1.8, px), ax = px / cw * .6 + .01, ay = px / fl * .6 + .01, wn = smoothstep(.18 - ax, .18 + ax, f.x) * (1. - smoothstep(-ax, ax, f.x - (ty > 1.5 ? .92 : .72))) * smoothstep(.24 - ay, .24 + ay, f.y) * (1. - smoothstep(.80 - ay, .80 + ay, f.y)) * step(0., q.y) * step(vQ.y, vA.x - .6), area = ty > 1.5 ? .42 : .26; if (ty > 2.5) { wn *= step(.5, f.y) * step(ty, 3.5); area = .10; } wn = mix(area, wn, nr);
if (nr > 0. && ty < 2.5) { float ba = step(.5, fract(h * 37. + k.x * .5)) * step(.5, ty) * step(ty, 1.5); w *= 1. - .22 * nr * (1. - smoothstep(.04, .10, f.y)); w = mix(w, w * .55, ba * nr * step(f.y, .24) * step(.10, f.x) * step(f.x, .86)); w *= 1. - .16 * nr * smoothstep(.24, .0, f.y) * step(.2, f.x) * step(f.x, .7); if (ty > .5 && q.y < 1.) w = mix(w, vec3(.10, .10, .11), .55 * nr * step(.12, f.x)); }
vec3 sgn = vec3(0.); if (nr > 0. && ty > .5 && ty < 1.5) { float col3 = mod(k.x + floor(h * 7.), 3.), bl = step(col3, .5 + step(.5, fract(h * 13.7))) * step(1., q.y) * step(vQ.y, vA.x - .5) * step(abs(vQ.x), vQ.z * .5 - .4); float sl = smoothstep(.02, .05, f.y) * (1. - smoothstep(.36 - ay, .36 + ay, f.y)), rc = smoothstep(.36, .40, f.y) * (1. - smoothstep(.93, .97, f.y)) * step(.05, f.x) * step(f.x, .95); float ra = step(.5, fract(f.x * 9.)) * (1. - smoothstep(.1, .4, px)); wn *= 1. - bl * nr * .55; w = mix(w, w * .42, bl * rc * nr); w = mix(w, mix(w * 1.18, vec3(.30, .30, .30), ra * .5), bl * sl * nr); float ca = step(.88, fract(r * 13.1)) * bl * step(.42, f.y) * step(f.y, .68) * step(.2, f.x) * step(f.x, .7); w = mix(w, mix(vec3(.42, .40, .38), fract(vec3(r * 5.1, r * 7.7, r * 11.3)), .28), ca * nr * .8);
if (q.y < 1. && q.y > 0.) { float sh1 = floor((vQ.x + vQ.z * .5) / 4.8), z = hash2(vec2(sh1, h * 300.)); vec3 sc = mix(vec3(.30), .08 + .44 * fract(vec3(z * 3.1, z * 5.7, z * 9.1)), .45); float sw = fract((vQ.x + vQ.z * .5) / 4.8), fr2 = step(.05, sw) * step(sw, .95) * step(.06, f.y) * step(.03, abs(sw - .62)); w = mix(w * .62, mix(mix(vec3(.20, .185, .16), vec3(.13, .15, .16), smoothstep(.1, .7, f.y)) * (.75 + .5 * fract(z * 23.)), vec3(.34, .29, .23) * (.5 + fract(vec3(z * 7., z * 13., z * 19.)) * .7), step(f.y, .22 + .3 * fract(z * 17.)) * step(.5, hash2(vec2(floor(sw * 14.), z * 90.)))), nr * step(f.y, .74) * fr2); w = mix(w, sc, nr * step(.76, f.y) * step(f.y, .97)); sgn = sc * step(.76, f.y) * step(f.y, .97) * 1.6 + mix(vec3(1., .74, .42), vec3(.80, .90, 1.), step(.6, fract(z * 31.))) * step(f.y, .72) * step(.45, z) * nr * fr2 * (.10 + .16 * smoothstep(.0, .7, f.y) + .22 * step(f.y, .22 + .3 * fract(z * 17.)) * step(.5, hash2(vec2(floor(sw * 14.), z * 90.))) * fract(vec3(z * 7., z * 13., z * 19.))); wn = 0.; } }
vec3 gl = mix(vec3(.024, .031, .038), ty > 1.5 ? vec3(.055, .085, .100) : vec3(.23, .205, .165), step(.58, fract(r * 37.)) * (.35 + .65 * fract(r * 91.)) * nr); c = mix(w * (.86 + .14 * smoothstep(0., 4., vQ.y)), gl, wn * .9); { vec3 rr = reflect(V, N); rr.y = abs(rr.y); c += wn * skyF(rr) * (ty > 1.5 ? .10 + .12 * fract(r * 53.) : .03 + .06 * fract(r * 53.)); }
float sh = ty > 2.5 ? .05 : mix(.10, .42, fract(h * 17.)), on = step(1. - sh, fract(r * 7.7 + h)), av = mix(sh * .62, on, nr); glow = uNight * wn * av * mix(vec3(1., .58, .22), vec3(.86, .92, 1.), step(.84, fract(r * 23.))) * (.45 + .6 * fract(r * 41.)) * .75 + uNight * sgn * nr * .6;
}
vec3 a0 = c; c = lit(c, N, vP, vP.y + uCY, vTs, s) + a0 * vTs * mix(vec3(.20, .18, .15), vec3(.46, .32, .19), uDes) * uSunC.r * max(uSun.y, 0.) * (1. - uOvc) * .34; c = c * (.46 + .54 * smoothstep(-1., 9., vR > .5 ? 9. : vQ.y)) + glow; if (ty > 1.5 && ty < 2.5 && vR < .5 && vA.x > 40. && vQ.y > vA.x - 1.3 - px && abs(vQ.x) > vQ.z * .5 - 1.3 - px) c += vec3(1., .05, .03) * uNight * step(.5, fract(uT * .5 + h)) * 1.6;
finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({ uDes: { value: 0 }, uOG: UT.uOG, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, UH, HU), { side: THREE.DoubleSide })); mt.renderOrder = 7;
mh = new THREE.Mesh(teil(hg), mat(`
attribute vec4 iP, iA; uniform vec3 uAn, uSun; uniform vec2 uSunH, uOG; uniform float uCY, uShR; varying float vF;
${YERH}
void main(){ vec3 b = iP.xyz + uAn; float D = length(b), up = position.y > 1.5 ? 1. : 0., rf = mod(iA.z, 10.); if (D > uShR) { gl_Position = vec4(0., 0., -9., 1.); return; }
vec2 wa = b.xz + uOG; float gv = -wa.x * ${SK.s.toFixed(7)} + wa.y * ${SK.c.toFixed(7)}, an = .311 + .7 * atan(90. / 740. * cos(gv / 740. + 1.) + 40. / 310. * cos(gv / 310.)), cs = cos(an), sn = sin(an);
vec2 sl = vec2(uSun.x * cs + uSun.z * sn, uSun.z * cs - uSun.x * sn); vec3 po = position * vec3(sl.x < 0. ? -1. : 1., 1., sl.y < 0. ? -1. : 1.), q = vec3(po.x * iA.x, po.y > .5 ? iP.w + up * rf : 0., po.z * iA.y); if (normal.y > .5 && normal.z < 0. && iA.y * .5 * uSun.y < rf * abs(sl.y)) { gl_Position = vec4(0., 0., -9., 1.); return; }
float L = min(1. / max(uSun.y, .05) * length(uSun.xz), 3.4); vec2 g = b.xz + vec2(q.x * cs - q.z * sn, q.x * sn + q.z * cs) - uSunH * L * q.y; vF = 1. - smoothstep(uShR * .75, uShR, D); vec3 p = vec3(g.x, yerH(g) - uCY + .3 + D * .0012, g.y); vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
varying float vF;
${LITG}
void main(){ float y = vP.y + uCY, oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)), D = length(vP); gl_FragColor = vec4(0., 0., 0., vF * .62 * cloudSh(vec3(vP.x, y, vP.z)) * (1. - oc) * smoothstep(.02, .12, uSun.y) * exp(-D * (uHz.x + uHz.z)) * (1. - uIn * 40.)); }`, Object.assign({ uShR: { value: 3000 }, uOG: UT.uOG, uAn: UH.uAn, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, HU), Object.assign({ side: THREE.DoubleSide }, DARK))); mh.renderOrder = 43;
{ const N = 16384, a = new Float32Array(N * 4), r = rng(1234); for (let i = 0; i < N; i++) { a[i * 4] = r(); a[i * 4 + 1] = r(); a[i * 4 + 2] = r(); a[i * 4 + 3] = r(); }
const og = keep(new THREE.InstancedBufferGeometry()); og.setAttribute('position', g.attributes.position); og.setIndex(g.index); og.setAttribute('iO', new THREE.InstancedBufferAttribute(a, 4));
mo = new THREE.Mesh(og, mat(`
attribute vec4 iO; uniform vec2 uOW; uniform float uCY, uOR, uPer; uniform vec4 uLd, uUs; uniform vec2 uUd, uSunH; uniform vec3 uSun; varying vec2 vU; varying vec3 vC, vN; varying float vK, vF, vTs;
${YERH}
${ZEM.glsl}
float yerG(vec3 b){ if (uSun.y > .62 || uSun.y < -.03) return 1.; float tn = uSun.y / max(length(uSun.xz), .05), y = b.y + uCY + 2., l = max((yerH(b.xz + uSunH * 90.) - y) / 90., max((yerH(b.xz + uSunH * 320.) - y) / 320., yerU(b.xz, uSunH, y))); return 1. - .92 * smoothstep(-.02, .10, l - tn); }
void main(){ vec2 g = mod(iO.xy * uPer - uOW, uPer) - uPer * .5; float d = length(g), sc = (1. - smoothstep(uOR * .55, uOR, d)) * smoothstep(6., 22., d); if (sc <= 0. || zem(g).r + zem(g).g > .3) { gl_Position = vec4(0., 0., -9., 1.); return; }
vec4 B = yerB(g); float sd = (B.r * 255. - 128.) / 8., h = iO.w, ro = B.g * 6. * uHt.x; vec2 bq = g - uUs.xy; vec2 bl = abs(vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x)))); if (sd < .5 || B.b > .12 || (ro < 8. && B.g < .97) || (uUs.w > .5 && bl.x < uUs.z + 80. && bl.y < 700.)) { gl_Position = vec4(0., 0., -9., 1.); return; }
float st = step(1. - uLd.x * .55 - uLd.y * .45 - uLd.z * .30 - .03, h), s, wo = B.a * (1. - uLd.x), w = 1.; vec3 a; vK = 0.;
if (st > .5) { s = .5 + 1.5 * iO.z * iO.z * iO.z; w = 1.5; vK = 2.; a = mix(vec3(.165, .152, .132), vec3(.25, .15, .10), uLd.x); a = mix(a, vec3(.27, .24, .19), uLd.z); }
else if (h < .05 + wo * .5 + uLd.z * .15) { s = 1.2 + 2.2 * iO.z * iO.z; w = 1.25; vK = 1.; a = mix(mix(vec3(.052, .062, .028), vec3(.090, .092, .042), iO.z), vec3(.125, .115, .065), uLd.x); }
else { s = .55 + .8 * iO.z; w = 1.9; a = mix(mix(vec3(.100, .108, .045), vec3(.225, .185, .105), fract(iO.z * 7.)), vec3(.24, .20, .115), uLd.x); }
s *= sc; vec3 b = vec3(g.x, yerH(g) - uCY, g.y), V = normalize(b), r = normalize(vec3(-V.z, 0., V.x)), u = normalize(mix(vec3(0., 1., 0.), cross(r, V), .15 + .6 * V.y * V.y)); vec2 q = position.xy; vec3 p = b + r * q.x * w * s + u * (q.y - .1) * s; vU = q + vec2(0., 0.); vF = h; vTs = yerG(b); vC = a * (.7 + .6 * fract(h * 57.)) * mix(.55, 1., smoothstep(.04, .42, uSun.y)); vN = normalize(r * q.x * 2. + u * (q.y * 1.6 - .2) - V * .6); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform sampler2D tTree, tNoi; uniform float uSnowK; varying vec2 vU; varying vec3 vC, vN; varying float vK, vF, vTs;
${LITG}
void main(){ vec4 t; float D = length(vP), s, a, ao; vec2 q = vU; if (vK > 1.5) { float z = texture2D(tNoi, vec2(q.x * .11 + vF * 7., q.y * .09)).b; a = 1. - smoothstep(.70, .78, length(vec2(q.x * 2., (q.y - .1) * 1.15)) + (z - .5) * .5); ao = .55 + .6 * z; }
else if (vK > .5) { t = texture2D(tTree, vec2((7.5 + q.x * .96) / 8., (1. - q.y) * .25)); a = t.a; ao = t.b * 1.25; } else { a = 0.; for (int i = 0; i < 2; i++) { float z = float(i) * 3.7, X = (q.x + (q.x * .55 + .08 * sin(vF * 40. + z)) * -q.y * .6) * (21. + z) + vF * 5., n = floor(X), b = fract(X) - .5, f = fract(sin(n * 12.9898 + vF * 78.2 + z) * 43758.5), l = (.35 + .65 * f) * (1. - q.x * q.x * 2.6); a = max(a, step(abs(b), .40 * (1. - q.y / max(l, .05)) + min(fwidth(X) * .22, .22) * step(q.y, l))); } ao = .40 + .75 * q.y; }
if (a < .4) discard; vec3 V = vP / D, c = mix(vC * 1.35, vec3(.78, .82, .88), uSnowK * .75) * (.45 + .55 * ao); c = lit(c, normalize(vN + vec3(0., .8, 0.) + uSun * .5), vP, vP.y + uCY, vTs, s); finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({ tZem: ZEM.UZ.tZem, uZ: ZEM.UZ.uZ, uOR: { value: 480 }, uPer: { value: 1024 }, uLd: { value: new THREE.Vector4() }, uUs: UT.uUs, uUd: UT.uUd, tTree: UV.tTree, tNoi: UT.tNoi, uSnowK: UT.uSnowY, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, HU), { side: THREE.DoubleSide })); mo.renderOrder = 6; }
CAR.init();
for (const m of [mv, mr, mt, mgo, mh, mo]) { m.frustumCulled = false; m.visible = false; V.scene.add(m); }
veg.count = (n, m) => { g.instanceCount = n; mv.visible = n > 0; mgo.geometry.instanceCount = Math.min(n, [0, 4200, 9000][qual]); rg.instanceCount = m; mr.visible = m > 0; }; town.count = n => { hg.instanceCount = n; mt.visible = n > 0; mh.geometry.instanceCount = Math.min(n, [500, 1000, 3400][qual]); };
},
update(ex, ey, ez, agl, ms, snap) {
mh.material.uniforms.uShR.value = [900, 1700, 2800][qual]; { const m = mevziBak(); if (m) { veg.yik(m); town.yik(m); } } veg.update(ex, ey, ez, agl, ms, snap);
{ const q = [1800, 4400, 11000][qual], w = clamp(([74000, 178000, 330000][qual] - TER.tris - veg.n * 2 - Math.min(veg.n, [0, 4200, 9000][qual]) * 2 - veg.n2 * 20 - [7000, 14000, 36000][qual]) / 9 - [500, 1000, 3400][qual], q * .4, q); evK = snap || !evK ? w : lerp(evK, w, .06); evCap = Math.round(evK / 100) * 100; }
town.update(ex, ey, ez, agl, ms * .7, snap); UV.uRad.value = RV[qual] * veg.rho; UV.uGR.value = GR(); UT.uTR.value = UH.uRad.value = RT[qual] * town.rho; UV.uAn.value.set(veg.anchor.x - ex, -ey, veg.anchor.z - ez); UH.uAn.value.set(town.anchor.x - ex, -ey, town.anchor.z - ez);
const l = GEO.iklim(ex, ez), zr = l === 'col'; mr.visible = mv.visible && qual > 0 && agl < 900 && l !== 'ova'; mr.material.uniforms.uRC.value.setRGB(zr ? .42 : l === 'ada' ? .42 : .20, zr ? .23 : l === 'ada' ? .37 : .19, zr ? .13 : l === 'ada' ? .28 : .175); mt.material.uniforms.uDes.value = zr ? 1 : 0;
const hell = U.uSun.value.y > .02 && U.uOvc.value < .9 && UT.uNight.value < .9, sr = mgo.material.uniforms.uShR.value = [0, 1500, 2600][qual]; mgo.visible = mv.visible && hell && sr > 0 && agl < sr; const hr = mh.material.uniforms.uShR.value = [1500, 3200, 6000][qual]; mh.visible = mt.visible && hell && agl < hr;
const or = [330, 440, 505][qual], ld = mo.material.uniforms.uLd.value; mo.visible = agl < or * .9; mo.material.uniforms.uOR.value = or; mo.material.uniforms.uPer.value = P / [196, 148, 128][qual]; mo.geometry.instanceCount = [1700, 5400, 16384][qual]; const kk = .04; ld.x = lerp(ld.x, zr ? 1 : 0, snap ? 1 : kk); ld.y = lerp(ld.y, l === 'dag' ? 1 : 0, snap ? 1 : kk); ld.z = lerp(ld.z, l === 'ada' ? 1 : 0, snap ? 1 : kk);
CAR.update(ex, ey, ez, agl);
}
};
})();
const CIM = (() => {
let m = null, s = null, g = null, sg = null; const UM = { uGW: { value: new THREE.Vector2() }, uPer: { value: 64 }, uOR: { value: 30 }, uPix: UT.uPix, uSnowK: UT.uSnowY };
const FIELD = `
uniform sampler2D tNoi, tFld, tFl2, tReg; uniform vec2 uOW, uOG, uUd, uGW; uniform vec4 uUs; uniform vec3 uTuz, uMv; uniform float uCY, uOR, uPer, uT, uWind; uniform vec3 uSun;
${YERH}
${ZEM.glsl}
#if __VERSION__ >= 300
#define TX(t, u) textureLod(t, u, 0.)
#else
#define TX(t, u) texture2D(t, u)
#endif
`;
return {
init() {
const N = 9000, a = new Float32Array(N * 4), r = rng(4321); for (let i = 0; i < N * 4; i++) a[i] = r(); const iO = new THREE.InstancedBufferAttribute(a, 4);
{ const p = [], b = [], ix = []; for (let k = 0; k < 7; k++) { const A = r() * 6.283, d = Math.sqrt(r()) * .34, x = Math.cos(A) * d, z = Math.sin(A) * d, L = r() * 6.283, h = .55 + .6 * r(), o = p.length / 4; for (const [y, w] of [[0, -1], [0, 1], [.5, -.8], [.5, .8], [1, 0]]) { p.push(x, z, y, w); b.push(Math.cos(L), Math.sin(L), h, k); } ix.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 2, o + 3, o + 4); }
const o = p.length / 4; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, 9, 0); b.push(.3, .2, 1, 9); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('aP', g.attributes.position); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(b), 4)); g.setIndex(ix); g.setAttribute('iO', iO); }
m = new THREE.Mesh(g, mat(`
attribute vec4 iO, aP, aB; uniform float uPix; varying vec3 vC, vN; varying float vS, vF; varying vec2 vQ;
${FIELD}
void main(){ vec2 g = mod(iO.xy * uPer - uGW, uPer) - uPer * .5; float d = length(g), sc = 1. - smoothstep(uOR * .62, uOR, d + iO.w * uOR * .14); gl_Position = vec4(0., 0., -9., 1.); vC = vN = vec3(0.); vS = vF = 0.; vQ = vec2(0.); vP = vec3(0.); if (sc <= .02) return;
vec4 B = yerB(g); if (B.b > .10) { vec2 a = g + uOG, q = vec2(a.x * ${GEO.SOKAK.c.toFixed(7)} + a.y * ${GEO.SOKAK.s.toFixed(7)}, -a.x * ${GEO.SOKAK.s.toFixed(7)} + a.y * ${GEO.SOKAK.c.toFixed(7)}), bz = vec2(${GEO.SOKAK.w}., ${GEO.SOKAK.d}.); q += vec2(90. * sin(q.y / 740. + 1.) + 40. * sin(q.y / 310.), 80. * sin(q.x / 690.)); vec2 f = mod(q, bz), e2 = min(f, bz - f); if (min(e2.x, e2.y) < 7.4 || abs(mod(q.x + 240., 480.) - 240.) < 10.) return; } float sd = (B.r * 255. - 128.) / 8., ro = B.g * 6. * uHt.x; if (sd < .4 || B.b > .16 && iO.z < .5 || (ro < 6.4 + 2. * iO.w && B.g < .97)) return; vec2 bq = g - uUs.xy, bl = vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x))); float us = uUs.w * step(abs(bl.x), uUs.z + 100.) * step(-300., bl.y) * step(bl.y, 720.); if (us > .5 && bl.y > -40.) return;
vec3 Z = zem(g + (iO.zw - .5) * .5 + (TX(tNoi, (g + uOW).yx / 256. + .3).rg - .5) * 11.); float ez = max(Z.r * 1.15, Z.g * .95); if (ez + iO.z * .35 > .62) return;
vec2 w = g + uOW; vec3 R3 = TX(tReg, (g + uOG + 153600.) / 308000. + .5 / 385.).rgb; float wH = clamp(1. - R3.r - R3.g - R3.b, 0., 1.); vec4 nL = TX(tNoi, w / 16384.), nA = TX(tNoi, w / 2048.), nB = TX(tNoi, w.yx / 256. + .3), nC = TX(tNoi, w / 32. + .7); float wood = B.a * (1. - R3.g);
float dry = clamp(.50 + (nA.a - .5) * 1.5 + (nB.a - .5) * .9 + (nL.b - .5) * 1.3 + wH * .10 + R3.b * .16 - R3.r * .20 + uMv.x, 0., 1.), bald = smoothstep(.50, .66, nB.a * .5 + nC.b * .32 + .12); vec3 c = mix(mix(vec3(.090, .118, .036), vec3(.150, .155, .062), min(dry * 2., 1.)), vec3(.300, .246, .138), max(dry * 2. - 1., 0.)); float h = mix(.34, .24, dry) * (.7 + .8 * nB.b), wd = 1., fl = 0.;
if (iO.z < bald * .7) return; float row = 0.;
{ vec4 f2 = TX(tFl2, w / 4096.); float o8 = floor(f2.a * 255. + .5), ox = floor(o8 / 16.); vec4 nF = TX(tNoi, (w + (vec2(ox, o8 - ox * 16.) - 7.5) * 60.) / 16384.); float farm = (wH * smoothstep(.36, .45, nF.b * .5 + nF.a * .55) + R3.r * .9 * smoothstep(.49, .57, nF.a) + R3.b * .8 * smoothstep(.53, .61, nF.b)) * (1. - wood);
if (farm > .4 && us < .5 && ez < .12) { float kd = floor(f2.g * 8.); vec4 f = TX(tFld, w / 4096.); vec3 k = f.rgb * f.rgb; if (kd < .5) { h = .58; c = mix(k * 1.1, vec3(.32, .24, .11), .4); wd = 1.; } else if (kd < 1.5) { h = .13; c = k * 1.1; } else if (kd < 2.5) { h = .34; c = k * 1.35; wd = 1.6; } else if (kd < 3.5) { if (iO.z < .86) return; h = .15; } else if (kd < 5.5) { h = .18; } else if (kd > 6.5) return; fl = kd < .5 ? .05 : kd > 5.5 ? .14 : .02; } else fl = .10 * (1. - dry * .5) * (1. - R3.g); }
if (B.b > .16) { c = mix(vec3(.070, .105, .030), vec3(.115, .135, .045), nB.a); h = .13; fl *= .5; }
if (R3.g > .5) { if (iO.z < .72) return; c = vec3(.26, .215, .115); h = .30; fl = 0.; if (length(g - uTuz.xy) < uTuz.z) return; } h *= mix(1., .55, ez / .6) * (1. - wood * .3); if (us > .5) h *= .45;
float ph = uT * (1.2 + uWind * .12) + dot(g + uOW, vec2(.35, .22)) + iO.w * 2., sw = (.10 + .5 * sin(ph) * sin(ph * .37 + 1.)) * min(uWind, 16.) * .024; float an = iO.w * 6.283, cs = cos(an), sn = sin(an); vec2 fx = vec2(aP.x * cs - aP.y * sn, aP.x * sn + aP.y * cs); vec2 le = vec2(aB.x * cs - aB.y * sn, aB.x * sn + aB.y * cs); float y = aP.z, big = .85 + .5 * iO.z, L = h * aB.z * big * sc; vec3 p;
if (y > 5.) { if (iO.w > fl || sc < .5) return; float v = fract(iO.z * 47.); c = v < .5 ? vec3(.62, .045, .025) : v < .75 ? vec3(.66, .52, .05) : vec3(.62, .60, .56); vec3 q = vec3(g.x + le.x * .1, 0., g.y + le.y * .1); q.y = yerH(q.xz) - uCY + h * big * 1.02 + .03; q.xz += vec2(sw); vec3 V = normalize(q), r = normalize(vec3(-V.z, 0., V.x)); float S = .019 + d * .0009; p = q + (r * aP.x + cross(r, V) * aP.y) * S; vQ = aP.xy; vF = 1.; vN = vec3(0., 1., 0.); vS = 1.; }
else { vec2 b = g + fx * (1. + d * .02); float gy = yerH(b) - uCY; vec2 le2 = le * (.30 + .3 * iO.z) * y * y * L + vec2(sw, sw * .6) * y * y * (L / .3); p = vec3(b.x + le2.x, gy - .012 + y * L * (1. - .12 * y), b.y + le2.y); vec3 V = normalize(p); float ww = (.0028 + .0022 * iO.z) * wd + d * uPix * .5; p.xz += normalize(vec2(-V.z, V.x)) * aP.w * ww; vN = normalize(vec3(le.x * .5, 1., le.y * .5)); vS = .30 + .75 * y; vF = 0.; c *= .78 + .5 * fract(iO.z * 13. + aB.w * .37); c = mix(c, c * vec3(1.25, 1.12, .8), y * .5); }
vC = c; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, `
uniform float uSnowK; varying vec3 vC, vN; varying float vS, vF; varying vec2 vQ;
${LITG}
${GOL}
void main(){ if (vF > .5 && dot(vQ, vQ) > 1.) discard; float D = length(vP), s; vec3 V = vP / D, c = mix(vC, vec3(.78, .82, .88), uSnowK * .8 * smoothstep(.5, 1., vS)); float gs = golge(vP); vec3 a = c; c = lit(c, normalize(vN + uSun * .4), vP, vP.y + uCY, gs, s) * vS; float t = max(dot(V, uSun), 0.); c += a * vec3(.9, 1., .4) * uSunC * s * (.10 + .55 * t * t * t) * vS * (1. - uOvc); finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({}, UT, UM, HU, ZEM.UZ, GU), { side: THREE.DoubleSide }));
{ sg = keep(new THREE.InstancedBufferGeometry()); const ic = new THREE.IcosahedronGeometry(1, 0), rp = ic.attributes.position, f3 = v3(); for (let i = 0; i < rp.count; i++) { f3.fromBufferAttribute(rp, i); const k = .68 + .6 * hash(Math.round(f3.x * 50) + 9, Math.round(f3.y * 70 + f3.z * 900)); rp.setXYZ(i, f3.x * k * 1.2, f3.y * k * .62, f3.z * k); } ic.computeVertexNormals(); sg.setAttribute('position', rp); sg.setAttribute('normal', ic.attributes.normal); sg.setAttribute('iO', iO); }
s = new THREE.Mesh(sg, mat(`
attribute vec4 iO; varying vec3 vC, vN;
${FIELD}
void main(){ vec2 g = mod(iO.zy * uPer - uGW + 11., uPer) - uPer * .5; float d = length(g), sc = 1. - smoothstep(uOR * .6, uOR, d); gl_Position = vec4(0., 0., -9., 1.); vC = vN = vec3(0.); vP = vec3(0.); if (sc <= .02) return; vec4 B = yerB(g); float sd = (B.r * 255. - 128.) / 8., ro = B.g * 6. * uHt.x; if (sd < -.4 || B.b > .16 || (ro < 6. && B.g < .97)) return; vec2 bq = g - uUs.xy, bl = vec2(dot(bq, uUd), dot(bq, vec2(-uUd.y, uUd.x))); if (uUs.w * step(abs(bl.x), uUs.z + 100.) * step(-60., bl.y) * step(bl.y, 720.) > .5) return;
vec3 Z = zem(g + (TX(tNoi, (g + uOW).yx / 256. + .3).rg - .5) * 11.), R3 = TX(tReg, (g + uOG + 153600.) / 308000. + .5 / 385.).rgb; vec4 nC = TX(tNoi, (g + uOW) / 32. + .7), nA = TX(tNoi, (g + uOW) / 2048.); float need = max(max(Z.r * 1.2, smoothstep(.45, .7, nC.b) * .30 + .06), max(R3.g * .6, R3.r * .5)); if (Z.g > .75 || iO.x > need) return; if (length(g - uTuz.xy) < uTuz.z) return;
float S = (.018 + .10 * pow(iO.w, 5.) * (1. - Z.r * .6)) * sc, a = iO.w * 40.; vec3 q = position * S, n = normal; q = vec3(q.x * cos(a) - q.z * sin(a), q.y, q.x * sin(a) + q.z * cos(a)); n = vec3(n.x * cos(a) - n.z * sin(a), n.y, n.x * sin(a) + n.z * cos(a)); vC = mix(mix(vec3(.25, .235, .21), vec3(.36, .335, .29), nA.b), mix(vec3(.30, .175, .115), vec3(.38, .25, .165), nA.b), R3.g) * (.65 + .7 * fract(iO.w * 91.)); vN = n; vP = vec3(g.x, yerH(g) - uCY + S * .12, g.y) + q; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, `
varying vec3 vC, vN;
${LITG}
${GOL}
void main(){ float D = length(vP), s; vec3 c = lit(vC, normalize(vN), vP, vP.y + uCY, golge(vP), s); finish(aerial(c, vP / D, D, vP.y + uCY), 1.); }`, Object.assign({}, UT, UM, HU, ZEM.UZ, GU), {}));
for (const q of [m, s]) { q.frustumCulled = false; q.visible = false; q.renderOrder = 5; V.scene.add(q); }
},
update(agl, ex, ez) { const on = agl < 45; m.visible = s.visible = on; if (!on) return; const q = [800, 2100, 6000][qual] * (GEO.town(ex, ez) > .3 ? .35 : 1) | 0; g.instanceCount = q; sg.instanceCount = [300, 700, 1800][qual]; const R0 = [11, 17, 22][qual]; UM.uOR.value = R0; UM.uPer.value = R0 * 2; UM.uGW.value.set(mod(ex, R0 * 2), mod(ez, R0 * 2)); }, get n() { return m && m.visible ? g.instanceCount : 0; }
};
})();
const CAMI = (() => {
const N = 48, a = [new Float32Array(N * 4), new Float32Array(N * 4), new Float32Array(N * 4)], M = []; let lx = 1e9, lz = 0, list = [], act = [], lt = 1e9; const UK = { uAn: { value: v3() }, uNight: UT.uNight, uSnowK: UT.uSnowY, uPix: UT.uPix };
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
void main(){ float D = length(vP), s, g = 1.; vec3 V = vP / D, N = normalize(vN), a = vC.rgb; a = mix(a, vec3(.8, .84, .9), uSnowK * .8 * smoothstep(.4, .8, N.y));
#if QL > 0
g = golge(vP);
#endif
vec3 c = lit(a, N, vP, vP.y + uCY, g, s); vec3 r = reflect(V, N); r.y = abs(r.y); c += skyF(r) * .05 * pow(1. - max(dot(-V, N), 0.), 3.); c += uNight * (a * vec3(1., .74, .42) * .42 * (.4 + .6 * max(-N.y + .6, 0.)) + vC.a * mix(vec3(1., .74, .40), vec3(.75, 1., .82), step(1.5, vC.a)) * .55); finish(aerial(c, V, D, vP.y + uCY), 1.); }`, Object.assign({}, UT, UK, GU), { side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = false; m.renderOrder = 7; V.scene.add(m); M.push(m); });
},
update(ex, ey, ez, agl) {
const RR = [2600, 5200, 9000][qual]; if (agl > RR * .9) { for (const m of M) m.visible = false; return; }
if (Math.abs(ex - lx) + Math.abs(ez - lz) > 250) { lx = ex; lz = ez; for (const t of GEO.towns) { if (t.cami || Math.hypot(t.x - ex, t.z - ez) > RR + t.r) continue; const L = t.cami = [], q = toGrid(t.x, t.z), i0 = Math.round(q[0] / SK.w), j0 = Math.round(q[1] / SK.d), n = Math.ceil(t.r / SK.d), dag = GEO.iklim(t.x, t.z) !== 'ova' && t.u !== 'vatan' ? 1 : 0; for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) { if (!park(i, j) || hash(i + 11, j + 5) > (t.big > .6 ? .26 : t.big ? .5 : .9)) continue; const w = fromGrid((i + .5) * SK.w, (j + .5) * SK.d), x = w[0], z = w[1]; if (GEO.town(x, z) < .3 || GEO.road(x, z) < 26 || GEO.water(x, z)) continue; L.push([x, GEO.h(x, z), z, dag, dag ? hash(i, j) * 6 : 2.7]); if (!t.big) break; } }
act.length = 0; for (const t of GEO.towns) if (t.cami) for (const c of t.cami) { const d = Math.hypot(c[0] - ex, c[2] - ez); if (d < RR) act.push([d, c]); } act.sort((p, q) => p[0] - q[0]); const n = [0, 0, 0], yk = [500, 800, 1600][qual], NN = [2, 5, 12][qual]; for (const [d, c] of act) { const k = c[3] ? 1 : d < yk && n[0] < NN ? 0 : 2, i = n[k]; if (i >= N) continue; const b = a[k]; b[i * 4] = c[0] - lx; b[i * 4 + 1] = c[1]; b[i * 4 + 2] = c[2] - lz; b[i * 4 + 3] = c[4]; n[k]++; } M.forEach((m, k) => { m.geometry.instanceCount = n[k]; m.geometry.attributes.iP.needsUpdate = true; }); }
UK.uAn.value.set(lx - ex, -ey, lz - ez); M.forEach(m => { m.visible = m.geometry.instanceCount > 0; });
}
};
})();
const CAR = (() => {
const MAX = 560, a = new Float32Array(MAX * 8), ib = new THREE.InstancedInterleavedBuffer(a, 8, 1); let m = null, g = null, SG = null, near = [], saat = 700, dur = 0, siren = false, tl = 9, lx = 1e9, lz = 0, n = 0, yx = 1e9, yz = 0; const yk = []; const R0 = [1500, 2600, 4200];
const inUs = (x, z) => { const b = BASE.cur; if (!b) return false; x -= b.x; z -= b.z; const s = Math.sin(b.hdg * D2R), c = -Math.cos(b.hdg * D2R); return Math.abs(x * s + z * c) < b.len / 2 + 640 && Math.abs(z * s - x * c - 250) < 540; };
const FARB = [.52, .53, .54, .62, .62, .60, .05, .05, .06, .30, .04, .03, .05, .10, .22, .20, .21, .22, .42, .38, .30, .10, .16, .11];
const PK = [], SY = []; let px0 = 1e9, pz0 = 0;
const koy = (x, z, dx, dz, k, h) => { if (n >= MAX) return; const o = n++ * 8, f = ((h * 9173) | 0) % 8 * 3; a[o] = x; a[o + 1] = z; a[o + 2] = k; a[o + 3] = FARB[f + 2]; a[o + 4] = dx; a[o + 5] = dz; a[o + 6] = FARB[f]; a[o + 7] = FARB[f + 1]; };
const nokta = (yon, s, u, e) => { if (yon) fromGrid(s * SK.w + e, u); else fromGrid(u, s * SK.d + e); return g2; };
function sehir(ex, ez, t) {
if (Math.abs(ex - px0) + Math.abs(ez - pz0) > 45) { px0 = ex; pz0 = ez; PK.length = SY.length = 0; if (GEO.town(ex, ez) > .08 || GEO.town(ex + 150, ez) > .14 || GEO.town(ex - 150, ez) > .14 || GEO.town(ex, ez + 150) > .14 || GEO.town(ex, ez - 150) > .14) { const RR = qual > 1 ? 330 : 230; toGrid(ex, ez); const gu = g2[0], gv = g2[1];
for (let yon = 0; yon < 2; yon++) { const w = yon ? SK.w : SK.d, c = yon ? gu : gv, u0 = yon ? gv : gu, w2 = yon ? SK.d : SK.w; for (let s = Math.ceil((c - RR) / w); s * w < c + RR; s++) { if (yon && mod(s, 5) === 0) continue; SY.push([yon, s, u0]); for (let j = Math.floor((u0 - RR) / 6.2); j * 6.2 < u0 + RR; j++) for (let e = -1; e < 2; e += 2) { const h = hash(j * 2 + (e > 0 ? 1 : 0), s * 2 + yon + 977); if (h > .30) continue; const u = j * 6.2, q = mod(u, w2); if (q < 13 || q > w2 - 13) continue; nokta(yon, s, u, e * 3.15); const x = g2[0], z = g2[1]; const tw = GEO.town(x, z); if (tw < .17 || tw < .4 && GEO.road(x, z) < 12 || GEO.water(x, z)) continue; nokta(yon, s, u + 1, e * 3.15); const dx = g2[0] - x, dz = g2[1] - z, l = Math.hypot(dx, dz) || 1, i = h < .15 ? 1 : -1; PK.push(x, z, dx / l * i, dz / l * i, h / .30, h < .012 ? 1 : 0); } } } } }
for (let i = 0; i < PK.length && n < MAX; i += 6) koy(PK[i] - ex, PK[i + 1] - ez, PK[i + 2], PK[i + 3], PK[i + 5], PK[i + 4]);
for (const y of SY) for (let e = -1; e < 2; e += 2) { const v = 8 + hash(y[1], 5) * 4, SP = 170, off = -t * v * e, j0 = Math.ceil((y[2] - 240 - off) / SP), j1 = Math.floor((y[2] + 240 - off) / SP); for (let j = j0; j <= j1 && n < MAX; j++) { const h = hash(j, y[1] * 4 + y[0] * 2 + (e > 0 ? 1 : 0) + 55); if (h > .55) continue; nokta(y[0], y[1], j * SP + off, 1.25 * e * (y[0] ? 1 : -1)); const x = g2[0], z = g2[1]; if (GEO.town(x, z) < .17 || GEO.water(x, z)) continue; nokta(y[0], y[1], j * SP + off - e, 1.25 * e * (y[0] ? 1 : -1)); const dx = g2[0] - x, dz = g2[1] - z, l = Math.hypot(dx, dz) || 1; koy(x - ex, z - ez, dx / l, dz / l, h < .05 ? 1 : 0, h / .55); } }
}
return {
get n() { return n; }, get dur() { return dur; },
init() {
if (typeof BUS !== 'undefined' && BUS.on) BUS.on('siren', d => { siren = !!(d && d.on); });
SG = []; let id = 0; for (const q of GEO.roads) { let s = 0; id++; for (let i = 0; i < q.length - 1; i++) { const p = q[i], e = q[i + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]); if (l < 1) continue; SG.push({ x: p[0], z: p[1], dx: (e[0] - p[0]) / l, dz: (e[1] - p[1]) / l, l, s, id }); s += l; } }
const p = [], nn = [], ix = [], bx = (x, y0, y1, z0, z1, k) => { const v = [[-x, y0, z0], [x, y0, z0], [x, y1, z0], [-x, y1, z0], [-x, y0, z1], [x, y0, z1], [x, y1, z1], [-x, y1, z1]]; for (const [f, nr] of [[[1, 0, 3, 2], [0, 0, -1]], [[4, 5, 6, 7], [0, 0, 1]], [[5, 1, 2, 6], [1, 0, 0]], [[0, 4, 7, 3], [-1, 0, 0]], [[3, 7, 6, 2], [0, 1, 0]]]) { const o = p.length / 4; for (const i of f) { p.push(...v[i], k); nn.push(...nr); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } }; bx(.5, .12, .60, -.5, .5, 0); bx(.44, .60, 1, -.18, .42, 1); bx(.47, 0, .42, -.40, -.24, 2); bx(.47, 0, .42, .24, .40, 2);
g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 4)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nn), 3)); g.setIndex(ix); ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iD', new THREE.InterleavedBufferAttribute(ib, 4, 4));
m = new THREE.Mesh(g, mat(`
attribute vec4 position4, iP, iD; uniform float uCY, uPix, uNight; varying vec3 vN, vC, vO; varying float vK, vL, vA;
${YERH}
void main(){ float k = iP.z, c = fract(iP.w), D0 = length(vec3(iP.x, 0., iP.y)); vec3 s = k < .5 ? vec3(1.85, 1.5, 4.3) : k < 1.5 ? vec3(2.5, 3.3, 9.5) : vec3(.26, 9., .26); float cab = position4.w; vec3 q = position4.xyz; vO = q; vK = k; vA = cab; if (cab > 1.5) { if (k > 1.5 || D0 * uPix > .10) { gl_Position = vec4(0., 0., -9., 1.); return; } vO = vec3(q.x, q.y / .42, (abs(q.z) - .32) / .08); q.y *= k > .5 ? .72 : 1.; q.z = sign(q.z) * (k > .5 ? .33 + (abs(q.z) - .32) * .68 : abs(q.z)); } if (k > .5 && k < 1.5 && cab < 1.5) q = cab > .5 ? vec3(q.x * .9, q.y * .7, q.z * .25 - .42) : vec3(q.x, q.y * 1.6, q.z * .82 + .08); if (k > 1.5) q = cab > .5 ? vec3(q.x * 8.5, .90 + q.y * .03, q.z * .8) : vec3(q.x, q.y * 1.66, q.z); q *= s;
if (k < 1.5) q *= max(1., D0 * uPix * mix(.35, .6, uNight)); vec2 d = iD.xy; vec3 p = vec3(iP.x, 0., iP.y); p.y = yerH(p.xz) - uCY + .08 + D0 * .0008; p += vec3(-d.y * q.x - d.x * q.z, q.y, d.x * q.x - d.y * q.z); vN = vec3(-d.y * normal.x - d.x * normal.z, normal.y, d.x * normal.x - d.y * normal.z); vC = vec3(iD.z, iD.w, c); vL = k < 1.5 && cab < .5 ? normal.z : 0.; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`.replace(/position4/g, 'pos4'), `
uniform float uNight, uPix; varying vec3 vN, vC, vO; varying float vK, vL, vA;
${LITG}
void main(){ float D = length(vP), s, yk = 1. - smoothstep(.015, .05, D * uPix); if (vA > 1.5 && abs(vN.y) < .5 && abs(vO.x) > .465 && length(vec2(vO.z, vO.y * 2. - 1.)) > 1.) discard; vec3 V = vP / D, a = vK > 1.5 ? vec3(.21, .17, .13) : vC, N = normalize(vN); if (vA > 1.5) a = length(vec2(vO.z, vO.y * 2. - 1.)) < .52 && abs(vO.x) > .465 ? vec3(.22) : vec3(.014); else if (vK < .5 && vA > .5 && N.y < .5) a = mix(vec3(.02, .025, .03), vC, yk * step(.93, max(fract(vO.z * 3.4 + .1), vO.y > .94 ? 1. : 0.))); else if (vA < .5 && yk > 0.) { a *= 1. - .55 * yk * step(vO.y, .19); if (vL < -.5) a = mix(a, abs(vO.x) < .28 && abs(vO.y - .30) < .07 ? vec3(.02) : a, yk); } vec3 c = lit(a, N, vP, vP.y + uCY, 1., s); if (vK < 1.5) { vec3 r = reflect(V, N); r.y = abs(r.y); c += skyF(r) * (.03 + .22 * pow(1. - abs(dot(V, N)), 4.)); } c = aerial(c, V, D, vP.y + uCY); float f = 1. + min(D * uPix * 1.5, 4.); f *= mix(1., 1.6 * (1. - smoothstep(.05, .085, length((vec2(abs(vO.x), vO.y) - vec2(.37, .42)) * vec2(1., .9)))), yk); c += uNight * step(vA, .5) * (vL < -.5 ? vec3(1.6, 1.45, 1.1) * f : vL > .5 ? vec3(1.1, .06, .03) * f * .6 : vec3(0.)) * exp(-D * (uHz.x + uHz.z)); finish(c, 1.); }`, Object.assign({ uPix: UT.uPix, uNight: UT.uNight, tCov: UT.tCov, uCS: UT.uCS, uCSh: UT.uCSh }, HU), { side: THREE.DoubleSide })); g.setAttribute('pos4', g.attributes.position); m.frustumCulled = false; m.visible = false; m.renderOrder = 10; V.scene.add(m);
},
update(ex, ey, ez, agl) {
const R = R0[qual]; if (!SG || agl > R * .8) { m.visible = false; n = 0; return; } tl++; if (tl > 90 || Math.abs(ex - lx) + Math.abs(ez - lz) > 350) { tl = 0; lx = ex; lz = ez; near.length = 0; for (const s of SG) { const x = s.x + s.dx * s.l * .5 - ex, z = s.z + s.dz * s.l * .5 - ez, q = R + s.l * .5 + 350; if (x * x + z * z < q * q) near.push(s); } }
if (qual && (Math.abs(ex - yx) + Math.abs(ez - yz) > 12 || !tl)) { yx = ex; yz = ez; yk.length = 0; for (const s of near) { const x = ex - s.x, z = ez - s.z, u = clamp(x * s.dx + z * s.dz, 0, s.l), d = Math.hypot(x - s.dx * u, z - s.dz * u); if (d > 420) continue; let i = yk.length; while (i > 0 && yk[i - 1].yd > d) i--; if (i < 6) { s.yd = d; yk.splice(i, 0, s); if (yk.length > 6) yk.length = 6; } } }
if (qual) for (let i = 0; i < 6; i++) { const s = yk[i], v = UT.uYol.value[i]; if (s) { v.set(s.x - ex, s.z - ez, s.dx, s.dz); UT.uYl.value[i].set(s.l, s.s); } else v.set(1e6, 0, 1, 0); }
n = 0; { const d = st.clk - (this.c0 || st.clk); this.c0 = st.clk; dur = approach(dur, siren ? 1 : 0, Math.max(0, d) / (siren ? 3.5 : 6)); saat += Math.max(0, Math.min(d, .5)) * (1 - dur) * (1 - dur * .3); } const kn = 2.2 + 1.5 * dur * dur, t = saat, SP = 95, R2 = R * R; if (qual && agl < 420) sehir(ex, ez, t); for (const s of near) {
for (let di = -1; di < 2 && n < MAX - 8; di += 2) { const v = di * (18 + (s.id % 3) * 3), off = t * v, j0 = Math.ceil((s.s - off) / SP), j1 = Math.floor((s.s + s.l - off) / SP); for (let j = j0; j <= j1 && n < MAX; j++) { const h = hash(j, s.id * 2 + (di > 0 ? 1 : 0)); if (h > .42) continue; const u = j * SP + off - s.s, x = s.x + s.dx * u - s.dz * di * kn - ex, z = s.z + s.dz * u + s.dx * di * kn - ez; if (x * x + z * z > R2 || inUs(x + ex, z + ez) || GEO.town(x + ex, z + ez) > .4) continue; const o = n++ * 8, f = ((h * 9173) | 0) % 8 * 3; a[o] = x; a[o + 1] = z; a[o + 2] = h < .09 ? 1 : 0; a[o + 3] = FARB[f + 2]; a[o + 4] = s.dx * di; a[o + 5] = s.dz * di; a[o + 6] = FARB[f]; a[o + 7] = FARB[f + 1]; } }
if (agl < 700) for (let u = 48 - s.s % 48; u < s.l && n < MAX; u += 48) { const x = s.x + s.dx * u - s.dz * 10.5 - ex, z = s.z + s.dz * u + s.dx * 10.5 - ez; if (x * x + z * z > 8.1e5 || inUs(x + ex, z + ez) || ZEM.saha(x + ex, z + ez, 3)) continue; const o = n++ * 8; a[o] = x; a[o + 1] = z; a[o + 2] = 2; a[o + 3] = 0; a[o + 4] = s.dx; a[o + 5] = s.dz; a[o + 6] = 0; a[o + 7] = 0; }
}
m.visible = n > 0; if (n) { g.instanceCount = n; ib.updateRange.count = n * 8; ib.needsUpdate = true; }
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
c = mix(c, vec3(.62, .43, .05), yl * (1. - core)); c = mix(c, vec3(.8, .84, .9), uSnowK * (1. - max(rw, tx)) * (1. - ku) * .55 * smoothstep(.55, .68, n1.b * .5 + n2.g * .5)); c *= 1. - .5 * uWet * (1. - .8 * ku); float q; vec3 alb = c; c = lit(c, vec3(0., 1., 0.), vP, vP.y + uCY, 1., q);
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
m.visible = !!cur; const on = UL.uOn.value = Math.max(WX.night, sstep(9, -1, WX.el), sstep(9000, 3000, WX.vis) * .8, U.uOvc.value * .4); UB.uLam.value = on; lamp.visible = !!cur && on > .03; if (cur) { UB.uP.value.set(cur.x - ex, cur.y - ey, cur.z - ez); UL.uPx.value = V.px || 1; UL.uH.value = R.domElement.height || 700; UT.uUs.value.set(cur.x - ex, cur.z - ez, cur.len / 2, 1); UT.uUd.value.copy(UB.uDir.value); } else UT.uUs.value.w = 0; const s = YER.aktuz; UT.uTuz.value.set(s.x - ex, s.z - ez, 7600); UT.uSnowY.value = env.karY = UT.uSnowK.value;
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
const DOME = (() => {
let m = null, st = null; const UD = { uIP: { value: new THREE.Matrix4() }, uStar: { value: 0 }, uMW: { value: new THREE.Matrix3() }, uMph: { value: 1 }, uRb: { value: 0 }, uCity: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, tNoi: { value: null } };
const CAT = [6.752, -16.7, -1.46, 6.399, -52.7, -.74, 14.261, 19.18, -.05, 18.616, 38.78, .03, 5.278, 46, .08, 5.242, -8.2, .13, 7.655, 5.22, .34, 5.919, 7.41, .5, 19.846, 8.87, .76, 4.599, 16.51, .86, 13.42, -11.16, .97, 16.49, -26.43, 1.0, 7.755, 28.03, 1.14, 22.961, -29.62, 1.16, 20.69, 45.28, 1.25, 10.139, 11.97, 1.4, 7.577, 31.89, 1.58, 5.418, 6.35, 1.64, 5.438, 28.61, 1.65, 5.603, -1.2, 1.7, 5.679, -1.94, 1.75, 5.533, -.3, 2.2, 5.796, -9.67, 2.06, 11.062, 61.75, 1.79, 11.031, 56.38, 2.37, 11.897, 53.69, 2.44, 12.257, 57.03, 3.31, 12.9, 55.96, 1.77, 13.399, 54.93, 2.23, 13.792, 49.31, 1.86, 2.53, 89.26, 1.98, 14.845, 74.16, 2.08, 15.345, 71.83, 3.0, .675, 56.54, 2.24, .153, 59.15, 2.27, .945, 60.72, 2.47, 1.43, 60.24, 2.68, 1.906, 63.67, 3.38, 3.405, 49.86, 1.8, 3.136, 40.96, 2.1, 2.12, 23.46, 2.0, 1.162, 35.62, 2.05, .14, 29.09, 2.06, 23.063, 15.2, 2.48, 23.079, 28.08, 2.42, .22, 15.18, 2.83, 15.578, 26.71, 2.23, 20.37, 40.26, 2.2, 19.512, 27.96, 3.1, 20.77, 33.97, 2.46, 19.75, 45.13, 2.87, 3.79, 24.1, 2.87, 3.77, 24.05, 3.6, 3.82, 24.05, 3.6, 3.75, 24.3, 3.7, 17.56, -37.1, 1.62, 18.403, -34.38, 1.85, 18.921, -26.3, 2.02, 17.582, 12.56, 2.07, 9.46, -8.66, 1.98, 11.817, 14.57, 2.13, 10.333, 19.84, 2.28, 17.943, 51.49, 2.23, 6.629, 16.4, 1.93, 8.745, -54.7, 1.95, 8.16, -47.34, 1.78];
const eq = (ra, de) => { const a = ra * PI / 12, d = de * D2R; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; };
return {
UD,
init() {
UD.tNoi.value = T.noi; const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
m = new THREE.Mesh(g, mat('uniform mat4 uIP;\nvoid main(){ vec4 p = uIP * vec4(position.xy, 1., 1.); vP = p.xyz / p.w; gl_Position = vec4(position.xy, .999999, 1.); }', `
uniform vec3 uSunT, uSunR, uMoon, uMoonC; uniform float uStar, uMph, uRb; uniform vec4 uCity[4]; uniform mat3 uMW; uniform sampler2D tNoi;
void main(){
vec3 d = normalize(vP), c = skyL(d);
if (uStar > .01) { vec3 e = d * uMW; float b = dot(e, vec3(-.868, -.198, .456)), a = atan(dot(e, vec3(-.055, -.873, -.484)), dot(e, vec3(.494, -.445, .747)));   // Milky Way in galactic coordinates
float n = texture2D(tNoi, vec2(a * .32, b * .8)).a, n2 = texture2D(tNoi, vec2(a * .9 + .3, b * 2.2)).a; float n3 = texture2D(tNoi, vec2(a * 2.3 + .1, b * 5.)).b, core = exp(-b * b * 60.) * (.5 + .5 * cos(a)); c += (vec3(.52, .62, .88) * exp(-b * b * 22.) * (.62 + .38 * cos(a)) + vec3(1., .80, .56) * core * .9) * .085 * uStar * smoothstep(.18, .80, n * .55 + n2 * .5) * (1. - .75 * smoothstep(.45, .75, n3 * .6 + n * .4) * exp(-b * b * 160.)) * smoothstep(0., .30, d.y); }
float s = dot(d, uSunT), an = acos(clamp(s, -1., 1.));
float up = smoothstep(uElH - .012, uElH + .004, asin(clamp(d.y, -1., 1.)));
vec3 sun = uSunR * (exp(-an * 26.) * .10 + exp(-an * 90.) * .5 + exp(-an * 420.) * 3.) + uSunR * 26. * (1. - smoothstep(.0052, .0066, an)); c += sun * up;
float mo = dot(d, uMoon); if (mo > .9996) { vec3 r = normalize(cross(uMoon, vec3(0., 1., .001))), u = cross(r, uMoon); vec2 q = vec2(dot(d, r), dot(d, u)) / .0130; float l = dot(q, q); if (l < 1.) { vec3 n = -uMoon * sqrt(1. - l) + r * q.x + u * q.y; float lit = smoothstep(-.03, .22, dot(n, uSunT)); float mar = texture2D(tNoi, q * .16 + .2).a; c = mix(c, vec3(1., .97, .9) * (.02 + lit * (.55 + .75 * smoothstep(.3, .62, mar))) + c * .5, up * (1. - smoothstep(.9, 1., l)) * sat(uMoonC.r * 60.)); } }
c += uMoonC * exp(-acos(clamp(mo, -1., 1.)) * 14.) * .55 * up;
for (int i = 0; i < 4; i++) { vec4 q = uCity[i]; if (q.w > 0.) { float k = max(dot(normalize(d.xz + 1e-5), q.xy), 0.); c += vec3(1., .60, .28) * q.w * exp(-max(d.y, 0.) * q.z) * pow(k, q.z * 1.6); } }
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
const CLW = .13;                                   // width of the rim of a heap in the cloud field: s = (field - threshold) / CLW
const CL = (() => {
const LY = {}; for (const k of ['cu', 'st', 'cb', 'ci']) LY[k] = { k, a: 0, base: 1500, top: 2500, cov: 0 };
const off = { x: 0, z: 0 }, N3 = 64, NT = 2600; let n3 = null, cirrus = null, quad = null, qs = null, qc = null, mMarch = null, mRes = null, mEnv = null, m1 = null, m2 = null, rt = [], cube = null, cubeF = 0, cubeN = 0, fr = 0, fresh = 3, half = true, cells = [], lastPx = 0, ms = 0;
const UC = { tN3: { value: null }, tCov: { value: null }, tGh: { value: null }, uA1: { value: new THREE.Vector4() }, uA2: { value: new THREE.Vector4() }, uCe: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 1)) }, uCf: { value: [0, 1, 2].map(() => new THREE.Vector4(1, 0, 0, 0)) }, uNC: { value: 0 }, uCO: { value: new THREE.Vector2() }, uGO: { value: new THREE.Vector3() }, uSl: { value: new THREE.Vector4() }, uWd: { value: new THREE.Vector2() }, uJit: { value: 0 }, uFar: { value: 60000 }, uIP: { value: new THREE.Matrix4() }, uPxA: { value: .003 }, uGc: { value: c3() }, uTown: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, uPa: { value: [new THREE.Vector4(0, 0, 0, 1), new THREE.Vector4(0, 0, 0, 1)] }, uPc: { value: [v3(), v3()] }, uEnvE: { value: 0 } };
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
uniform sampler2D tCov, tGh; uniform vec4 uA1, uA2, uCe[3], uCf[3], uSl; uniform float uNC, uFar, uJit, uPxA; uniform vec2 uCO, uWd; uniform vec3 uGO;
float alt(float t, float dy, float h){ float u = max(0., t * h - 30000.); return uCY + dy * t + u * u / 12742000.; }
float hitA(float H, float dy, float h){
float t = abs(dy) < 1e-5 ? 1e9 : (H - uCY) / dy; if (t > 0. && t * h < 30000.) return t;
float s = 30000. / h, c = uCY + dy * s - H, k = h * h / 12742000., q = dy * dy - 4. * k * c; if (q < 0.) return 1e9; q = sqrt(q); float a = (-dy - q) / (2. * k), b = (-dy + q) / (2. * k); return a > 0. ? s + a : b > 0. ? s + b : 1e9;
}
float gC = .5, gN = .5, gK = 0.;
float pot(vec3 p, float l, out float h, out float k){
vec2 q = p.xz + uCO; q += 34. * sin(vec2(q.y * .0171 - p.y * .012, q.x * .0153 + p.y * .010)); float e = -9.; h = 0.; k = 0.; float c = LOD(tCov, q / 65536., max(l - 2., 0.)).r; gC = c;
if (uA1.w > .01) { float lf = uGO.z > .5 ? max(0., texture2D(tGh, (p.xz + uGO.xy) / 300000. + .5).r * 4000. + 380. - uA1.x) : 0.; float y = (p.y - uA1.x - lf) / uA1.y, s = (c - uA1.z) / ${CLW.toFixed(3)} - (1. - uA1.w) * 1.5; h = y; float z = 1. - clamp(s, 0., 1.); e = (1. - z * z * sqrt(z)) * 1.10 + min(s, 0.) * 2.4 - y - .06 - .45 * smoothstep(.22, .0, y) * smoothstep(1.1, .1, s); e = min(e, (y + .015) * 14.); }
if (uA2.w > .01) { float y = (p.y - uA2.x) / uA2.y, s = (c - uA2.z) / .10 - (1. - uA2.w) * 2., t = .78 + (c - .5) * 1.5; float g = min(min(s * 1.2, (t - y) * 2.6), (y + .06 + (c - .5) * .16) * 5.); if (g > e) { e = g; h = y; k = 1.; } }
for (int i = 0; i < 3; i++) { if (float(i) >= uNC) break; vec4 C = uCe[i], F = uCf[i]; float H = F.x - C.y, v = (p.y - C.y) / H; if (v < -.05 || v > 1.06) continue; vec2 d = p.xz - C.xz - uWd * H * .10 * v * v; if (dot(d, d) > C.w * C.w * 8.4) continue; float b = n3(vec3(p.x + uCO.x, p.y * .8, p.z + uCO.y) / 11000. + F.z, 1.) - .5, b2 = n3(vec3(p.x + uCO.x, p.y, p.z + uCO.y) / 5200. + F.z, 1.) - .5, R = C.w * (.66 - .20 * v + .10 * v * v), g = (1. - length(d) / R) * 1.5 + b * 1.7 + b2 * 1.0; vec2 d2 = p.xz - C.xz - uWd * (H * .10 + C.w * .85 * smoothstep(.70, 1., v)); g = max(g, (1. - length(d2) / (C.w * 1.55)) * 1.3 + b * .9 - abs(v - .915) * 11. + .25); g = min(min(g, (1.0 - v) * 9.), (v + .03) * 12.) - (1. - F.y) * 2.; if (g > e) { e = g; h = v; k = 2.; } }
return e;
}
float den(vec3 p, float t, float l, bool fine, out float h){
float k, e = pot(p, l, h, k); if (e < -.02) return e; vec3 q = p + vec3(uCO.x, 0., uCO.y); q.xz -= uWd * p.y * .25; float f = k > 1.5 ? .52 : 1., lb = smoothstep(-.02, .20, h);
float n = n3(q * f / ${NT}., l * mix(.5, .95, smoothstep(9000., 26000., t))); gN = n; gK = k; float x = e - (1. - n) * mix(k > .5 && k < 1.5 ? .5 : .62, k > .5 && k < 1.5 ? .85 : .95, lb) * (1. - .42 * smoothstep(30000., 80000., t)); if (x <= 0.) return max(x, -.25) * .4 - .002;
if (fine && x < .5) { float m = n3(q * f / ${(NT / 5.3).toFixed(1)} + .37 - vec3(0., uT * .004, 0.), l); x -= (1. - m) * .36 * (1. - x * 2.) * mix(.5, 1., lb); }
return clamp(x * (k > .5 && k < 1.5 ? 3.2 : 8. / (1. + t * .00006)), 0., 1.);
}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float cnt = 0.;
vec4 march(vec3 V, float jit){
float hz = length(V.xz), t0 = 0.; vec4 o = vec4(0.); if (uCY > uSl.y) t0 = hitA(uSl.y, V.y, hz); else if (uCY < uSl.x) t0 = hitA(uSl.x, V.y, hz); if (t0 > uFar) return o;
float T = 1., t = t0, mu = dot(V, uSun), wd = 0., ph = .62 * (1. - .56) / pow(1.56 - 1.5 * mu, 1.5) * .55 + .58 + .16 * mu * mu, ph1 = .9 + .1 * mu, s0 = uSl.z, k = uSl.w; float ds = max(s0, t * k); t += ds * jit; float sy = max(uSun.y, .05);
float big = 0.;
for (int i = 0; i < NST; i++) {
float y = alt(t, V.y, hz); if (t > uFar || T < .015 || y > uSl.y + 2. && V.y >= 0. || y < uSl.x - 2. && V.y <= 0. && uCY > uSl.x) break; if (y > uSl.y + 2. && t > 30000. || y < uSl.x - 2.) { t += ds; continue; }
cnt += 1.; vec3 p = vec3(V.x * t, y, V.z * t); ds = max(s0, t * k); float l = log2(max(1., max(t * uPxA, ds * .35) / 32.)), h, d = den(p, t, l, t < 14000., h);
if (d <= 0.) { float lz = 1. + 2.2 * smoothstep(.15, .8, float(i) / float(NST)); big = clamp(-d * 1100. * lz, ds * lz, max(ds * 7., 260.)) * (.78 + .44 * fract(jit + float(i) * .618)); t += big; continue; }
if (big > ds * 1.25 && float(i) < float(NST) * .7) { t -= big - ds * (.4 + jit); big = 0.; continue; }                       // came in with a long stride: back to the rim
float un = gK > .5 && gK < 1.5 ? 1. - smoothstep(.10, .45, h) : 0., lum = mix(1., clamp(1.62 - gC * .95 - (gN - .5) * .75, .50, 1.6), un);                     // the underside of a sheet: bright where it is thin, dark in the hanging lumps
float od = 0., h2, st = 70.; for (int j = 0; j < NSU; j++) { if (od > 300.) break; vec3 q = p + uSun * st; od += max(den(q, t, l + 1.2, false, h2), 0.) * st * .72; st *= 2.3; }
cnt += float(NSU) * 1.; od *= .019; float hf = clamp(h, 0., 1.), be = exp(-od), sun = be * ph + exp(-od * .22) * .30 * ph1 + exp(-od * .05) * .07; sun *= 1. - .45 * exp(-d * 2.6) * (1. - max(mu, 0.)); if (gK < .5) sun *= .42 + .58 * smoothstep(.02, .30, h);                       // bright rims towards the sun, dark thin edges away from it
float amb = mix(.40, 1.10, smoothstep(-.1, .9, hf)) * (1. - .28 * d * (1. - hf)) + .10 * exp(-od), a = 1. - exp(-d * ds * .0135), w = T * a; o.x += w * sun; o.y += w * mix(amb, .92 * lum, un); wd += w * sqrt(t) / 256.; T *= 1. - a; t += ds; big = 0.;
}
float g = 1. - T, f = 1. - smoothstep(uFar * .75, uFar, t0); g = g > .985 ? 1. : g; return vec4(o.xy, g, wd) * f;
}
uniform vec4 uTown[3], uPa[2]; uniform vec3 uPc[2];
vec3 clCol(vec2 s, vec3 V, float t, float y){ float oc = uLay.z * (1. - smoothstep(uLay.x, uLay.y, y)); vec3 c = uSunC * s.x * .92 * (1. - .75 * oc) + mix(mix(uAmb, vec3(dot(uAmb, vec3(.30, .59, .11))) * vec3(1.05, 1.02, 1.03), .62) * 1.08 + uSunC * max(uSun.y, 0.) * vec3(.060, .056, .046), uOvcC, oc) * s.y; for (int i = 0; i < 3; i++) { vec4 q = uTown[i]; if (q.w > 0.) { vec2 e = V.xz * t - q.xy; c += vec3(1., .58, .26) * q.w * exp(-dot(e, e) / (q.z * q.z)) * s.y * smoothstep(5500., 800., y); } } vec3 p = V * t - uFl.xyz; float fl = length(p); c += vec3(.72, .78, 1.) * uFl.w * (exp(-fl / 1400.) * 5. + exp(-fl / 5000.) * 1.3) * (.3 + s.y); for (int i = 0; i < 2; i++) if (uPc[i].r > .02) { vec3 q = V * t - uPa[i].xyz; float k = 1. / (1. + dot(q, q) * uPa[i].w); c += uPc[i] * k * k * (.35 + s.y); } return aerial(c, V, t, y); }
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
const NPX = [44000, 92000, 210000], pass = (m, target, face) => { const r0 = R.getRenderTarget(), a = R.autoClear; R.autoClear = false; quad.material = m; R.setRenderTarget(target, face || 0); R.render(qs, qc); R.setRenderTarget(r0); R.autoClear = a; };
function target(w, h, type, o) { const t = new THREE.WebGLRenderTarget(w, h, Object.assign({ type, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, o)); return t; }
function canHalf() { if (!GL2) return false; const t = target(4, 4, THREE.HalfFloatType), g = R.getContext(), r0 = R.getRenderTarget(); let ok = false; try { R.setRenderTarget(t); ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; } catch (e) { } R.setRenderTarget(r0); t.dispose(); return ok; }
function sizes() {
const e = R.domElement, k = Math.min(.62, Math.sqrt(NPX[qual] * (V.olcek || 1) / Math.max(1, e.width * e.height))), w = Math.max(32, Math.round(e.width * k / 2) * 2), h = Math.max(32, Math.round(e.height * k / 2) * 2); if (rt.length && rt[0].width === w && rt[0].height === h) return false;
for (const t of rt) t.dispose(); const ty = half ? THREE.HalfFloatType : THREE.UnsignedByteType; rt = [target(w, h, ty), target(w, h, ty), target(w, h, ty)]; UR.uPx.value.set(1 / w, 1 / h); fresh = 3; return true;
}
const CVS = 'uniform vec4 uL;\nvoid main(){ vec3 p = position; p.y = uL.x; vP = p; p.y -= curve(p.xz); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }';
const CFS = `
uniform sampler2D tCov, tNoi; uniform vec4 uL; uniform vec2 uCO;
void main(){
float D = length(vP); vec3 V = vP / D; vec2 q = vP.xz + uCO, r = q / 65536.; float c = texture2D(tCov, r).r, yy = vP.y + uCY;
vec2 z = vec2(r.x + r.y, r.y - r.x); float a = texture2D(tCov, z * 1.5).a, b = texture2D(tCov, z * 4. + .31).a, e = texture2D(tCov, z * 11. + .7).a, m = smoothstep(uL.z - .20, uL.z + .25, c);
float al = m * smoothstep(.36, 1.0, a * .66 + b * .24 + e * .10) * uL.y * .58, f = max(dot(V, uSun), 0.), f4 = f * f * f * f; vec3 col = uSunC * (.40 + .75 * f4 * f4 + .3 * f4) + uAmb * .70; al *= smoothstep(.0, .07, abs(V.y));
float ha = acos(clamp(dot(V, uSun), -1., 1.)) - .384; col += uSunC * vec3(1.05, .98, .90) * (exp(-ha * ha * (ha < 0. ? 9000. : 900.)) * .45 + .05 * smoothstep(-.02, .01, ha) * exp(-max(ha, 0.) * 9.)) * step(.1, uSun.y);        // 22° halo
col += vec3(.7, .76, 1.) * uFl.w * .02; col = aerial(col, V, D, yy); if (al < .004) discard; finish(col, al);
}`;
function radial(ns, nr, r1) { const p = [0, 0, 0], ix = []; for (let i = 1; i <= nr; i++) { const r = 150 * (Math.pow(r1 / 150 + 1, i / nr) - 1) + 60 * i; for (let k = 0; k < ns; k++) { const a = (k + (i & 1) * .5) / ns * 2 * PI; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } } for (let k = 0; k < ns; k++) ix.push(0, 1 + (k + 1) % ns, 1 + k); for (let i = 0; i < nr - 1; i++) for (let k = 0; k < ns; k++) { const a = 1 + i * ns + k, b = 1 + i * ns + (k + 1) % ns, c = a + ns, d = b + ns; ix.push(a, b, c, b, d, c); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); return g; }
const FACE = [[0, 0, 1, 0, -1, 0, -1, 0, 0], [0, 0, -1, 0, -1, 0, 1, 0, 0], [1, 0, 0, 0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, -1, 0, -1, 0], [1, 0, 0, 0, -1, 0, 0, 0, 1], [-1, 0, 0, 0, -1, 0, 0, 0, -1]].map(m => new THREE.Matrix4().set(m[0], m[1], m[2], 0, m[3], m[4], m[5], 0, m[6], m[7], m[8], 0, 0, 0, 0, 1));
const gh = new Float32Array(96 * 96), mount = (x, z, base) => { x = clamp((x / 300000 + .5) * 96 - .5, 0, 94.99); z = clamp((z / 300000 + .5) * 96 - .5, 0, 94.99); const i = x | 0, j = z | 0, a = x - i, b = z - j, k = j * 96 + i; return Math.max(0, (gh[k] * (1 - a) + gh[k + 1] * a) * (1 - b) + (gh[k + 96] * (1 - a) + gh[k + 97] * a) * b + 380 - base); };
const oldP = new THREE.Matrix4(), rotM = new THREE.Matrix4(), curP = new THREE.Matrix4(), oldO = v3(), oldQ = new THREE.Quaternion(), jitM = new THREE.Matrix4(); let cur = 1;
function lights(o) {
const n = UT.uNight.value, L = []; if (n > .01) for (const t of GEO.towns) { const x = t.x - o.x, z = t.z - o.z, d = Math.hypot(x, z), a = t.r * t.r * (t.big || .5); if (d < 90000) L.push([a / (d * d + 4e7), x, z, d, t.r, t.big || .5]); } L.sort((a, b) => b[0] - a[0]);
for (let i = 0; i < 3; i++) { const q = L[i], u = UC.uTown.value[i]; if (q) u.set(q[1], q[2], q[4] * 1.25 + 900, n * .20 * q[5] * clamp(q[4] / 2500, .2, 1.2)); else u.set(0, 0, 1, 0); }
for (let i = 0; i < 4; i++) { const q = L[i], u = DOME.UD.uCity.value[i]; if (q && q[3] > 200) u.set(q[1] / q[3], q[2] / q[3], clamp(q[3] / (q[4] * 2.4 + 900) * 2.2, 3, 34), n * clamp(q[0] * .55, 0, .05) * (1 - U.uOvc.value)); else u.set(1, 0, 9, 0); }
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
const D = { depthWrite: false, depthTest: false, toneMapped: false }, un = GL2 ? UC : Object.assign({ tNoi: { value: T.noi } }, UC), nd = q => ({ NST: [44, 64, 100][q], NSU: [2, 3, 4][q] });
mMarch = mat(RAY, DENS + 'uniform mat4 uIP; varying vec2 vN;\nvoid main(){ gl_FragColor = march(normalize(vP), fract(ign(gl_FragCoord.xy) + uJit));\n#ifdef DBG\ngl_FragColor = vec4(cnt);\n#endif\n}', un, D); Object.assign(mMarch.defines, nd(qual)); mMarch.userData.nd = nd;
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
const cg = radial(qual > 1 ? 72 : 48, qual > 1 ? 34 : 22, 250000); cirrus = new THREE.Mesh(cg, mat(CVS, CFS, { tCov: { value: T.cov }, tNoi: { value: T.noi }, uL: { value: new THREE.Vector4() }, uCO: { value: new THREE.Vector2() } }, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); cirrus.frustumCulled = false; cirrus.renderOrder = -22; cirrus.visible = false; V.scene.add(cirrus);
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
this.on = hi > 0; UC.uSl.value.set(lo, hi, [80, 60, 44][qual] * (n ? 1.5 : 1), [.030, .020, .014][qual]); UC.uFar.value = o.y > hi ? clamp(o.y * 6, 150000, 330000) : Math.min([48000, 70000, 90000][qual], s && s.cov > .9 && o.y < s.base ? clamp(4.2 / (st.b + st.bl + 1e-9), 9000, 90000) : 1e6); const im = this.at(o.x, o.y, o.z);
const ci = LY.ci; cirrus.visible = ci.a > .01 && ci.cov > .01; if (cirrus.visible) { const u = cirrus.material.uniforms; u.uL.value.set(ci.base - o.y, ci.a * (1 - sstep(.9, 1, 1 - Math.abs(ci.base - o.y) / 400)) * (1 - .8 * sstep(12000, 26000, o.y)), covTh(clamp(ci.cov * 1.8, 0, 1)), 0); u.uCO.value.set(cox, coz); cirrus.renderOrder = o.y > ci.base ? -12 : -22; }
UT.uCS.value.set(cox, coz, covTh(clamp(cu.cov, .01, .99)), .74 * c1); UT.uCSh.value = cu.base + thk * .2; return im;
},
draw(dt, snap) {
if (snap || fr % 45 === 0) lights(V.org); m1.visible = m2.visible = this.on; const cam = V.cam; if (cube) { UC.uGc.value.copy(V.hemi.groundColor).multiplyScalar(.95); const n = snap ? 6 : 1; for (let i = 0; i < n; i++) { cubeF = (cubeF + 1) % 6; mEnv.uniforms.uIP.value.copy(FACE[cubeF]); UC.uPxA.value = .03; cube.texture.generateMipmaps = cubeF === 5 || snap && i === n - 1; const sl = UC.uSl.value, z = sl.z, w = sl.w; sl.z = 160; sl.w = .10; pass(mEnv, cube, cubeF); sl.z = z; sl.w = w; } }
if (!this.on) { fresh = 3; return; } sizes(); { const e = dunyaEfekt(), a = e && e.lP && e.lP.value, b = e && e.lC && e.lC.value; for (let i = 0; i < 2; i++) { const p = UC.uPa.value[i], c = UC.uPc.value[i]; if (a && b) { p.set(a[i].x, a[i].y, a[i].z, a[i].w * .03); c.set(b[i].x, b[i].y, b[i].z).multiplyScalar(.45); } else c.set(0, 0, 0); } } fr = (fr + 1) % 4096; const w = rt[0].width, h = rt[0].height, P0 = cam.projectionMatrix;
rotM.extractRotation(cam.matrixWorld); curP.copy(rotM).transpose().premultiply(P0); const jx = (HAL(fr % 8 + 1, 2) - .5) * 1.6 / w, jy = (HAL(fr % 8 + 1, 3) - .5) * 1.6 / h; jitM.makeTranslation(jx, jy, 0); UC.uIP.value.copy(P0).invert().premultiply(rotM); UO.uIP.value.copy(UC.uIP.value); UC.uIP.value.multiply(jitM);
UC.uJit.value = (fr * .61803) % 1; UC.uPxA.value = 2 / P0.elements[5] / h; pass(mMarch, rt[2]); UC.uIP.value.copy(UO.uIP.value);
const o = V.org, nxt = 1 - cur; UR.tCur.value = rt[2].texture; UR.tOld.value = rt[cur].texture; UR.uOP.value.copy(oldP); UR.uMv.value.set(o.x - oldO.x, o.y - oldO.y, o.z - oldO.z); const jump = UR.uMv.value.length() > 900; UR.uKeep.value = fresh > 0 || jump ? 0 : .90; if (fresh > 0) fresh--; pass(mRes, rt[nxt]); cur = nxt; oldP.copy(curP); oldO.set(o.x, o.y, o.z);
UO.tCl.value = rt[cur].texture; UO.uRP.value.copy(curP); UO.uMv.value.set(0, 0, 0); UO.uFw.value.set(-rotM.elements[8], -rotM.elements[9], -rotM.elements[10]); UO.uZ.value.set(P0.elements[10], P0.elements[14]);
},
quality() { if (!mMarch) return; Object.assign(mMarch.defines, mMarch.userData.nd(qual)); mMarch.needsUpdate = true; fresh = 3; },
shade(x, y, z, L) { const cu = LY.cu; if (cu.a < .05 || y > cu.base || L.y < .05) return 1; const k = (cu.base - y) / Math.max(L.y, .12), th = covTh(cu.cov); return 1 - .74 * cu.a * sstep(CLW * .06, CLW * .42, covAt(x + off.x + L.x * k, z + off.z + L.z * k) - th); },
at(x, y, z) {
if (!n3) n3 = noise3(); covMake(); const X = x + off.x, Z = z + off.z, c = covAt(X + 34 * Math.sin(Z * .0171 - y * .012), Z + 34 * Math.sin(X * .0153 + y * .010)), wl = Math.hypot(WX.wx, WX.wz) || 1, wx = WX.wx / wl, wz = WX.wz / wl; let e = -9, h = 0, k = 0; const cu = LY.cu;
if (cu.a > .01 && cu.cov > .01) { const thk = Math.max(300, (cu.top - cu.base) * 1.12), v = (y - cu.base - mount(x, z, cu.base)) / thk, s = (c - covTh(cu.cov)) / CLW - (1 - cu.a) * 1.5; h = v; e = Math.min((1 - Math.pow(1 - clamp(s, 0, 1), 2.5)) * 1.10 + Math.min(s, 0) * 2.4 - v - .06 - .45 * sstep(.22, 0, v) * sstep(1.1, .1, s), (v + .015) * 14); }
const m = main(); if (m) { const t0 = sheetTop(m) + 150 - m.base, v = (y - m.base) / t0, s = (c - covTh(m.cov) + .10 * sstep(.8, .95, m.cov)) / .10 - (1 - m.a) * 2, g = Math.min(s * 1.2, (.78 + (c - .5) * 1.5 - v) * 2.6, (v + .06 + (c - .5) * .16) * 5); if (g > e) { e = g; h = v; k = 1; } }
for (const q of WX.cells) { const H = q.top - q.base, v = (y - q.base) / H; if (v < -.05 || v > 1.06) continue; const a2 = H * .10 * v * v, dx = x - q.x - wx * a2, dz = z - q.z - wz * a2; if (Math.abs(dx) > q.r * 3.2 || Math.abs(dz) > q.r * 3.2) continue; const b = GL2 ? tri(X / 11000 + q.s, y * .8 / 11000 + q.s, Z / 11000 + q.s) - .5 : 0, b2 = GL2 ? tri(X / 5200 + q.s, y / 5200 + q.s, Z / 5200 + q.s) - .5 : 0, a3 = H * .10 + q.r * .85 * sstep(.70, 1, v), g = Math.min(Math.max((1 - Math.hypot(dx, dz) / (q.r * (.66 - .20 * v + .10 * v * v))) * 1.5 + b * 1.7 + b2, (1 - Math.hypot(x - q.x - wx * a3, z - q.z - wz * a3) / (q.r * 1.55)) * 1.3 + b * .9 - Math.abs(v - .915) * 11 + .25), (1 - v) * 9, (v + .03) * 12) - (1 - sstep(0, .5, q.k)) * 2; if (g > e) { e = g; h = v; k = 2; } }
if (e < -.02) return 0; const f = (k > 1 ? .52 : 1) / NT, sh = y * .25, n = GL2 ? tri((X - wx * sh) * f, y * f, (Z - wz * sh) * f) : .5; return clamp((e - (1 - n) * lerp(k === 1 ? .5 : .62, k === 1 ? .85 : .95, sstep(-.02, .20, h)) - .05) * (k === 1 ? 3.2 : 5.5), 0, 1);
}
};
})();
const FX = (() => {
let pr = null, wi = null, bo = null, am = 0, sn = 0, fT = 0, fN = 6, boT = 0; const UR = { uBox: { value: 0 }, uPO: { value: v3() }, uV: { value: v3() }, uSn: { value: 0 }, uA: { value: 0 }, uC: { value: c3() } }, UW = { uA: { value: 0 }, uS: { value: new THREE.Vector2() }, uAsp: { value: 1.7 }, uRs: { value: 0 }, uVv: { value: v3(0, 0, -1) }, uRc: { value: c3() }, tNoi: { value: null } }, UB = { uA: { value: 0 } };
const B = 28, ph = v3(), vel = v3(), prev = v3(1e9, 0, 0), fl = v3(); let flash = 0, seq = [];
const cell = o => { let b = null, m = WX.th > .3 ? .35 * Math.random() : 0; for (const c of WX.cells) { const d = Math.hypot(c.x - o.x, c.z - o.z); if (c.k < .5 || d > 110000) continue; const w = Math.random() * c.k / (1 + d / 30000); if (w > m) { m = w; b = c; } } return b; };
return {
vel,
init() {
const n = 4200, r = rng(8), p = [], s = [], ix = []; for (let i = 0; i < n; i++) { const a = r(), b = r(), c = r(), d = r(); for (let k = 0; k < 4; k++) { p.push(a, b, c); s.push(k & 1 ? 1 : -1, k >> 1, d); } const q = i * 4; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); }
const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aS', new THREE.BufferAttribute(new Float32Array(s), 3)); g.setIndex(ix);
pr = new THREE.Mesh(g, mat(`uniform vec3 uPO, uV; uniform float uSn, uA; attribute vec3 aS; varying vec3 vQ;
void main(){ vec3 r = mod(position * ${B}. - uPO, ${B}.) - ${B / 2}., t = uV * mix(.0085, .007, uSn); float D = length(r), L = length(t); if (L > 1.9) t *= 1.9 / L; if (uSn > .5) t += normalize(uV) * .035; vec3 s = cross(normalize(t), r / D); float sl = length(s); s = sl > .02 ? s / sl : vec3(1., 0., 0.); float w = mix(.0025 + D * .0009, .020 + D * .0030, uSn);
vP = r + s * aS.x * w + t * (aS.y - .5); float keep = step(aS.z, uA); vQ = vec3(aS.x, aS.y * 2. - 1., smoothstep(1.2, 3., D) * (1. - smoothstep(${B * .33}, ${B / 2}., D)) * keep); gl_Position = keep > 0. ? projectionMatrix * viewMatrix * vec4(vP, 1.) : vec4(0., 0., -9., 1.); }`,
`uniform vec3 uC; uniform float uSn; varying vec3 vQ;\nvoid main(){ float a = mix((1. - vQ.x * vQ.x) * (1. - vQ.y * vQ.y) * .34, smoothstep(1., .1, length(vQ.xy)) * .95, uSn) * vQ.z; if (a < .01) discard; finish(uC * mix(1., 1.35, uSn), a); }`, UR, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); pr.frustumCulled = false; pr.renderOrder = 40; pr.visible = false; V.scene.add(pr);
const q = keep(new THREE.BufferGeometry()); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); UW.tNoi.value = T.noi;
wi = new THREE.Mesh(q, mat('void main(){ vP = vec3(position.xy, 0.); gl_Position = vec4(position.xy, 0., 1.); }', `uniform float uA, uAsp, uRs; uniform vec2 uS; uniform vec3 uVv, uRc; uniform sampler2D tNoi;
void main(){ vec2 p = vP.xy * vec2(uAsp, 1.); float v = -uVv.z, f = 1.54; vec2 q = p - (abs(v) > .15 ? uVv.xy / v * f : uVv.xy * 9.); float r = length(q) + .10, z = uS.x * sign(v + .001);
float n = 0.; if (uA > .01) for (int i = 0; i < 3; i++) { float k = fract(z + float(i) / 3.), w = 1. - abs(k * 2. - 1.); n += w * texture2D(tNoi, q * (1.15 - k) * .34 + float(i) * .37 + vec2(0., uS.y)).a; }
float an = atan(q.y, q.x) / 6.2831853, s1 = texture2D(tNoi, vec2(an * 5., .11 / r + z * 1.0)).b * .6 + texture2D(tNoi, vec2(an * 13. + .3, .16 / r + z * 1.0)).b * .4; float d = smoothstep(.34, .86, n * .72), sk = smoothstep(.50, .85, s1) * smoothstep(.2, 1.1, r);
vec3 c = uInC * (1.14 - .34 * d + .22 * sk); float a = uA * (.12 + .62 * d + .30 * sk);
if (uRs > .01) { float R = 0.; for (int i = 0; i < 2; i++) { float K = i == 0 ? 230. : 410., u = an * K, id = floor(u), h = hash2(vec2(id, float(i) * 7. + 1.)), y = fract(h * 13.7 + .55 / r + z * (2. + floor(h * 2.))), x = abs(fract(u) - .5) * 2., w = 1. - smoothstep(.0, .75, x); R += w * smoothstep(.0, .5, y) * smoothstep(1., .75, y) * step(.45, fract(h * 91.3)); } R *= smoothstep(.30, 1.1, r) * uRs * .085; c = mix(c, uRc * 1.15, R / max(a + R, .001)); a = a + R * (1. - a); }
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
UW.uA.value = Math.max(im * .8, WX.sand * .34 * (1 - sstep(700, 1500, o.y - st.gy))); const sp = Math.hypot(vel.x, vel.y, vel.z); UW.uRs.value = pr.visible ? am * sstep(60, 260, sp) * (sn ? .4 : 1) : 0; UW.uRc.value.copy(UR.uC.value); wi.visible = UW.uA.value > .03 || UW.uRs.value > .05; UW.uAsp.value = V.cam.aspect; { const e = V.cam.matrixWorld.elements, l = sp || 1; UW.uVv.value.set((vel.x * e[0] + vel.y * e[1] + vel.z * e[2]) / l, (vel.x * e[4] + vel.y * e[5] + vel.z * e[6]) / l, (vel.x * e[8] + vel.y * e[9] + vel.z * e[10]) / l); } UW.uS.value.x = (UW.uS.value.x + dt * (.05 + sp / 260)) % 1; UW.uS.value.y = (UW.uS.value.y + dt * .01) % 1;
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
st.gy += (GEO.h(o.x, o.z) - st.gy) * (snap ? 1 : 1 - Math.exp(-dt / 6)); const m = CL.main(), cu = CL.LY.cu, vis = Math.max(120, WX.vis * (1 + Math.max(0, WX.vis - 15000) / 24000) * (1 + .55 * WX.rain)), bt = 3.3 / vis, bb = Math.min(bt, 3.3 / 85000), low = Math.max(0, bt - bb * Math.exp(-st.gy / 1500)), dust = WX.sand, hc = dust > .05 ? st.gy + 900 : m ? m.base + 60 : cu.a > .2 && cu.cov > .1 && vis > 4000 ? cu.base : st.gy + (vis < 4000 ? 260 : 1500);
if (snap || frame % 20 === 0) { let g = GEO.h(o.x, o.z); for (let i = 0; i < 10; i++) g = Math.min(g, Math.max(0, GEO.h(o.x + Math.cos(i * 2.4) * (900 + 620 * i), o.z + Math.sin(i * 2.4) * (900 + 620 * i)))); st.gm = Math.max(0, g); } const mist = WX.tod < 12 && !m && dust < .05 && vis > 4000 ? sstep(-7, 0, WX.el) * sstep(17, 9, WX.el) : 0, low2 = lerp(low, 3.3 / 5200, mist), hc2 = lerp(hc, (snap ? st.gm : lerp(st.gs || st.gm, st.gm, .02)) + 55, mist); st.gs = snap ? st.gm : lerp(st.gs || st.gm, st.gm, k * .3); st.mist = mist;
st.b = lerp(st.b || bb, bb, k); st.bl = snap ? low2 : lerp(st.bl, low2, k); st.hc = lerp(st.hc, hc2, snap ? 1 : k * .4); const fg = Math.max(dust, sstep(4000, 1500, WX.vis) * (1 - dust)); U.uFg.value = snap ? fg : lerp(U.uFg.value, fg, k); st.w = lerp(st.w, dust > .05 ? 1100 : vis < 4000 ? 160 : lerp(420, 150, mist), k); U.uHz.value.set(st.b, st.w, st.bl, st.hc);
const elH = -Math.acos(6371000 / (6371000 + Math.max(o.y, 0))), hz = SKY.haze(st.b);
if (snap || hz || Math.abs(WX.y - SKY.cur.mu) > .012 || Math.abs(o.y - SKY.cur.h) > 2500) { SKY.set(WX.y, o.y, elH); SKY.all(); st.key = 1; } else if (SKY.busy || Math.abs(WX.y - SKY.cur.mu) > 2e-4 || Math.abs(o.y - SKY.cur.h) > Math.max(30, o.y * .015)) { if (!SKY.busy) SKY.set(WX.y, o.y, elH); if (SKY.rows(V.q === 0 ? 2 : 4)) st.key = 1; }
U.uElH.value = SKY.cur.elH; st.el = WX.el; const g = st.gain = gainOf(WX.el), nig = WX.night; st.G = I0 * g * .86; U.uSkyK.value = st.G / SKY.cur.g; const hl = Math.hypot(sunD.x, sunD.z) || 1; U.uSunH.value.set(sunD.x / hl, sunD.z / hl); U.uSunT.value.copy(sunD);
const lst = (WX.tod + 4) * PI / 12, cl = Math.cos(lst), sl = Math.sin(lst), cp = Math.cos(38 * D2R), sp = Math.sin(38 * D2R); DOME.UD.uMW.value.set(-sl, cl, 0, cp * cl, cp * sl, sp, sp * cl, sp * sl, -cp);
const mh = (WX.tod - 23.4) * PI / 12, me = -Math.cos(.05) * Math.sin(mh), my = Math.sin(38 * D2R) * .05 + cp * Math.cos(mh), mz = .32 * Math.cos(mh) + .35, mo = U.uMoon.value.set(me, my * .50, mz).normalize(), mi = sstep(-.02, .18, mo.y) * sstep(-3, -9, WX.el); U.uMoonC.value.setRGB(.150, .175, .230).multiplyScalar(mi);
SKY.trans(Math.max(20, o.y), WX.y, t3); const di = I0 * Math.min(g, 3.3) * sstep(-1.8, 1.2, WX.el + (o.y > 3000 ? 1.5 : 0)); U.uSunR.value.setRGB(t3[0] * di, t3[1] * di, t3[2] * di);
if (WX.el < -2.5) { litD.copy(mo); U.uSunC.value.copy(U.uMoonC.value); } else { litD.copy(sunD); U.uSunC.value.copy(U.uSunR.value); } U.uSun.value.copy(litD);
if (st.key || !st.k) { st.key = 0; st.k = 1; let w = 0; const e = st.a; e[0] = e[1] = e[2] = 0; for (let q = 0; q < 4; q++) { const h = (q === 0 ? 6 : q === 1 ? 20 : q === 2 ? 40 : 65) * D2R; for (let a = 0; a < 6; a++) { SKY.look(h, (a + .5) / 6 * PI, a3); const s = Math.sin(h) * Math.cos(h); w += s; for (let i = 0; i < 3; i++) e[i] += a3[i] * s; } } for (let i = 0; i < 3; i++) e[i] /= w; }
const nf = nig * nig, am = U.uAmb.value.setRGB(st.a[0], st.a[1], st.a[2]).multiplyScalar(I0 * g * 1.12); U.uNig.value.setRGB(.0085 * nf + .010 * mi, .0135 * nf + .016 * mi, .0265 * nf + .030 * mi); am.r += U.uNig.value.r + .036 * nf; am.g += U.uNig.value.g + .040 * nf; am.b += U.uNig.value.b + .050 * nf; { const l = am.r * .3 + am.g * .59 + am.b * .11, F = lerp(.092, .062, nf) - l; if (F > 0) { am.r += F * .86; am.g += F * .98; am.b += F * 1.25; } }
const covr = m ? sstep(.5, .95, m.cov) * m.a : 0, T1 = m ? CL.sheetTop(m) : 0, thick = m ? T1 - m.base : 0, tr = lerp(.44, .25, sstep(200, 2600, thick)) * (WX.th ? .47 : 1) * (1 + .45 * clamp(WX.snow * 1.3, 0, 1)), sy = Math.max(litD.y, 0), sc = U.uSunC.value, oc = U.uOvcC.value; oc.setRGB((sc.r * sy * .92 + am.r) * tr + .040 * nf, (sc.g * sy * .96 + am.g) * tr + .037 * nf, (sc.b * sy + am.b) * tr + .037 * nf); { const l = oc.r * .3 + oc.g * .59 + oc.b * .11; oc.r = lerp(oc.r, l * .97, .6); oc.g = lerp(oc.g, l, .6); oc.b = lerp(oc.b, l * 1.05, .6); const F = .058 - l; if (F > 0) { oc.r += F * .92; oc.g += F; oc.b += F * 1.14; } }
{ const f = U.uFl.value.w * .18; oc.r += f * .82; oc.g += f * .88; oc.b += f; }
if (m) U.uLay.value.set(m.base, Math.max(m.base + 50, T1), covr); else U.uLay.value.set(1e6, 1.1e6, 0); const hin = m ? clamp((o.y - m.base) / Math.max(100, T1 - m.base), 0, 1) : 1; U.uOvc.value = covr * (1 - sstep(.35, 1, hin));
const br = m ? hin * hin : 1, ic = U.uInC.value; ic.setRGB(lerp(oc.r, sc.r * (.16 + .34 * sy) + am.r * .85, br), lerp(oc.g, sc.g * (.16 + .34 * sy) + am.g * .85, br), lerp(oc.b, sc.b * (.16 + .34 * sy) + am.b * .85, br)); { const l = ic.r * .3 + ic.g * .59 + ic.b * .11, k = .75 * sstep(6, -4, WX.el); ic.r = lerp(ic.r, l * .96, k); ic.g = lerp(ic.g, l, k); ic.b = lerp(ic.b, l * 1.08, k); }
if (WX.th) { const l = (ic.r * .3 + ic.g * .59 + ic.b * .11) * .52; ic.r = lerp(ic.r * .52, l * .96, .75); ic.g = lerp(ic.g * .52, l, .75); ic.b = lerp(ic.b * .52, l * 1.07, .75); const f = U.uFl.value.w * .25; ic.r += f; ic.g += f; ic.b += f * 1.1; }
if (dust > .01) { const l = (sc.r * .30 + sc.g * .42 + sc.b * .08) * (.24 + .5 * sy) + (am.r * .3 + am.g * .5 + am.b * .2) * .75; ic.r = lerp(ic.r, l * .60, dust); ic.g = lerp(ic.g, l * .345, dust); ic.b = lerp(ic.b, l * .155, dust); const u = dust * (1 - sstep(st.hc, st.hc + st.w * 1.5, o.y)); sc.r *= 1 - .62 * u; sc.g *= 1 - .74 * u; sc.b *= 1 - .86 * u; am.r *= 1 - .30 * u; am.g *= 1 - .48 * u; am.b *= 1 - .70 * u; }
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
const size = qual > 1 ? 2048 : 1024, c = L.shadow.camera, tx = 2 * E / size, far = E * 2 + 260; if (L.shadow.mapSize.x !== size) { L.shadow.mapSize.set(size, size); if (L.shadow.map) { L.shadow.map.dispose(); L.shadow.map = null; } }
sx.crossVectors(UPY, litD).normalize(); sy2.crossVectors(litD, sx); { const a = tv.x + o.x, b = tv.y + o.y, q = tv.z + o.z, u = sx.x * a + sx.y * b + sx.z * q, v = sy2.x * a + sy2.y * b + sy2.z * q; tv.addScaledVector(sx, Math.round(u / tx) * tx - u).addScaledVector(sy2, Math.round(v / tx) * tx - v); }
L.target.position.copy(tv); L.position.copy(tv).addScaledVector(litD, E + 200); L.target.updateMatrixWorld(); if (c.right !== E || c.far !== far) { c.left = -E; c.right = E; c.top = E; c.bottom = -E; c.near = 5; c.far = far; c.updateProjectionMatrix(); L.shadow.bias = -.0006 * 80 / far - .00004; L.shadow.normalBias = clamp(tx * 1.2, .05, .3); }
if (me) { const g = typeof MAIN !== 'undefined' && MAIN.pic ? MAIN.pic(me) : null; if (g && g !== picOf) { picOf = g; g.traverse(m => { if (m.isMesh && m.material && !m.material.transparent && m.userData.noShadow !== true) { m.castShadow = true; m.receiveShadow = true; } }); } }
else if (frame - taraT > 40 || frame < taraT) { taraT = frame; const k = sdir.x, q = sdir.y, w = sdir.z; sdir.copy(tv); tara(E); sdir.set(k, q, w); }
const mp = L.shadow.map; GU.tGol.value = mp ? mp.texture : null; GU.uGM.value = L.shadow.matrix; GU.uGo.value.set(mp ? clamp(st.sv * 1.4, 0, 1) * sstep(.02, .10, litD.y) : 0, 1 / size, .10 / far, far * .055 / tx);
}
function fog(o) {
const f = V.scene.fog; V.cam.getWorldDirection(tv); const e = Math.max(Math.asin(clamp(tv.y, -1, 1)), .02), az = Math.acos(clamp((tv.x * U.uSunH.value.x + tv.z * U.uSunH.value.y) / (Math.hypot(tv.x, tv.z) + 1e-5), -1, 1)), sk = SKY.look(e, az, a3), G = st.G, ov = U.uOvc.value, oc = U.uOvcC.value, am = U.uAmb.value, sc = U.uSunC.value, n = U.uNig.value, ic = U.uInC.value, ym = (o.y + Math.min(o.y, st.gy)) / 2;
const bA = st.b * Math.exp(-ym / 1500) + 1e-5, bL = st.bl * (1 - sstep(st.hc, st.hc + st.w, ym)), t = bL / (bA + bL + 1e-9), i = U.uIn.value, ti = i / (i + bA + bL), fg = U.uFg.value, one = (l, a, c, ovc, w, inc) => { const clear = lerp(l * G + w, lerp((l * G + w) * .55 + a * .55 + c * .1, inc, fg), t); return lerp(lerp(clear, ovc * .82, ov), inc, ti); };
f.density = bA + bL + i; f.color.setRGB(one(sk[0], am.r, sc.r, oc.r, n.r, ic.r), one(sk[1], am.g, sc.g, oc.g, n.g, ic.g), one(sk[2], am.b, sc.b, oc.b, n.b, ic.b)); env.fog = f.density;
}
const EU = { uEnvC: UT.uEnvC, uEnvE: UT.uEnvE, uEnvA: { value: c3() }, uEnvG: { value: c3() }, uSunW: { value: v3(0, 1, 0) }, uSunL: { value: c3() } };
const ENVGLSL = `
uniform samplerCube uEnvC; uniform float uEnvE; uniform vec3 uEnvA, uEnvG, uSunW, uSunL;
vec3 wEnv(vec3 d, float r){ vec3 c = textureCubeLodEXT(uEnvC, d, r * 5.2).rgb; return uEnvE > .5 ? c * c * 4. : c; }
vec3 wSpec(vec3 N, vec3 V, float rough, vec3 F0){ float nv = clamp(dot(N, V), 0., 1.); vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 k = vec2(-1.04, 1.04) * a + r.zw; return wEnv(reflect(-V, N), rough) * (F0 * k.x + k.y); }
`;
const glare = { x: 0, y: 0, on: 0, r: 0, g: 0, b: 0, w: 0, el: 45, moon: 0 }, grade = { exp: 1, tint: [1, 1, 1], golge: [1, 1, 1], contrast: 1, sat: 1, bloom: .3, vig: .2, haze: 0, gece: 0, ad: 'gun' };
const GR = [[-90, .95, .985, 1.06, .92, .97, 1.09, 1.02, .92, .62, .30], [-9, .95, .985, 1.06, .92, .97, 1.09, 1.02, .93, .62, .30], [-4, .98, .99, 1.04, .94, .98, 1.08, 1.02, 1.0, .55, .26], [0, 1.03, 1., .98, .96, .985, 1.05, 1.03, 1.04, .62, .24], [7, 1.03, 1., .97, .97, .99, 1.04, 1.03, 1.04, .52, .20], [20, 1.01, 1., .985, .985, .995, 1.02, 1.03, 1.03, .34, .16], [45, 1., 1., 1., .99, 1., 1.015, 1.03, 1.03, .30, .15], [90, 1., 1., 1., .99, 1., 1.015, 1.03, 1.03, .30, .15]];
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
_cl: CL, env, U, sun: v3(.4, .7, .3), HAVALAR, WX, get stats() { return { rings: TER.draws, tris: Math.round(TER.tris), low: TER.low, pending: TER.pending, puffs: CL.n, obj: OBJ.n, wait: OBJ.wait, im: st.im, ms: api.ms, last: api.last.map(v => +v.toFixed(2)), expo: st.expo }; }, ms: 0, last: [0, 0, 0],
get inCloud() { return st.im; },
async init(v) {
V = v; R = V.renderer; GL2 = R.capabilities.isWebGL2; qual = clamp(V.q === undefined ? 1 : V.q | 0, 0, 2); V.sunCol = c3(1, 1, 1); V.sunDir = v3(0, 1, 0); V.sunI = 1; SKY.init(); U.uSky.value = SKY.tex; await makeTextures();
V.sunLight = new THREE.DirectionalLight(0xffffff, 1.7); V.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x77756a, .6); V.scene.add(V.sunLight, V.sunLight.target, V.hemi); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; V.sunLight.castShadow = true; V.scene.fog = new THREE.FogExp2(0xbcd0e0, 6e-5); V.scene.background = null;
TER.init(); DOME.init(); CL.init(); FX.init(); ZEM.init(); CIM.init(); CAMI.init(); OBJ.init(); BASE.init(); IZ.init(); await idle(); GEO.towns; sunAt(WX.tod); weather(env.wx); CL.ease(0, true); inited = true; snapN = 2;
},
lights(scene) { const p = { scene, sun: new THREE.DirectionalLight(0xffffff, 1), hemi: new THREE.HemisphereLight(0xffffff, 0x777777, 1) }; scene.add(p.sun, p.sun.target, p.hemi); mirrors.push(p); return p; },
set(o = {}) { const now = o.now !== undefined ? o.now : !(inited && typeof MAIN !== 'undefined' && MAIN.mode === 'fly'); if (o.tod !== undefined && o.tod !== null) { const t = typeof o.tod === 'number' ? mod(o.tod, 24) : SAAT[o.tod] || 10; if (now) { WX.tod = env.tod = t; todTo = null; sunAt(t); } else todTo = t; } else if (WX.tod === undefined) WX.tod = env.tod; if (o.wx) { weather(o.wx); over = null; } if (o.mevsim) { env.mevsim = o.mevsim; const m = MEVSIM[o.mevsim] || MEVSIM.yaz; UT.uMv.value.set(m[0], m[1], m[2]); } for (const k of ['rain', 'snow', 'sand', 'vis']) if (o[k] !== undefined) { WX[k] = env[k] = o[k]; (over = over || {})[k] = o[k]; } if (now) { CL.ease(0, true); if (inited) snapN = 2; } },
async warm(x, y, z) { if (!inited) return; const a = Math.max(0, y - GEO.h(x, z)); for (let i = 0; i < 200; i++) { TER.fill(x, y, z, a, 40); if (!TER.pending) break; await idle(); } for (let i = 0; i < 60; i++) { OBJ.update(x, y, z, a, 40, false); if (!OBJ.wait) break; await idle(); } snapN = Math.max(snapN, 1); },
update(dt) {
if (!inited) return; const t0 = performance.now(), o = V.org, cam = V.cam, ex = o.x + cam.position.x, ey = o.y + cam.position.y, ez = o.z + cam.position.z; frame++; const jump = Math.hypot(o.x - ppos.x, o.y - ppos.y, o.z - ppos.z) > 6000; ppos.set(o.x, o.y, o.z); if (jump) { snapN = Math.max(snapN, 1); weather(env.wx); if (over) for (const k in over) WX[k] = env[k] = over[k]; CL.ease(0, true); } const snap = snapN > 0; if (snap) snapN--; keepPrograms(); { const f = ey > 9000 ? 900000 : ey < 8000 ? 200000 : cam.far; if (cam.far !== f && cam.isPerspectiveCamera) { cam.far = f; cam.updateProjectionMatrix(); } } cam.updateMatrixWorld();
clock = (clock + dt) % 3600; st.clk = clock; U.uT.value = clock; U.uDi.value = (frame * 7.13) % 61; if (todTo !== null) { const d = mod(todTo - WX.tod + 12, 24) - 12, s = clamp(d, -dt * .7, dt * .7); WX.tod = env.tod = mod(WX.tod + s, 24); sunAt(WX.tod); if (Math.abs(d) < .01) todTo = null; } else { WX.tod = env.tod = mod(WX.tod + dt / 3600, 24); if (frame % 30 === 0) sunAt(WX.tod); } st.im = lerp(st.im, CL.update(dt, snap), snap ? 1 : 1 - Math.exp(-dt * 5)); sky(dt, snap); CL.draw(dt, snap); outAir(dt, snap); FX.update(dt, st.im, snap);
const wl = Math.hypot(WX.wx, WX.wz) || 1, dx = WX.wx / wl, dz = WX.wz / wl, w = UT.uWO.value; UT.uWn.value.set(dx, dz); adv(w[0], 32, 3.2, dx, dz, dt); adv(w[1], 128, 6, dz, dx * .8, dt); adv(w[2], 1024, 11, dx, dz, dt); adv(w[3], 512, 4, dz * .9, dx, dt);
UT.uWind.value = lerp(UT.uWind.value, WX.wind, snap ? 1 : .02); UT.uWet.value = snap ? WX.wet : approach(UT.uWet.value, WX.wet, dt / 12); UT.uSnowK.value = snap ? WX.snow : approach(UT.uSnowK.value, WX.snow, dt / 20); UT.uNight.value = Math.max(sstep(1, -5, WX.el), .8 * U.uOvc.value * sstep(9, 2, WX.el)); UT.uPix.value = 2 * Math.tan(cam.fov * D2R / 2) / Math.max(200, R.domElement.height || 720);
if (dt > 0 && !jump) { const v = Math.hypot(ex - lastE.x, ez - lastE.z) / dt; if (v < 1500) spd += (v - spd) * Math.min(1, dt * 2); if (spd > 150) hizli = true; else if (spd < 115) hizli = false; } lastE.x = ex; lastE.z = ez;
const t1 = performance.now(), agl = Math.max(0, ey - GEO.h(ex, ez)); TER.fill(ex, ey, ez, agl, snap && TER.low > 2 ? 520 : warmT > 0 ? 7 : [2, 2.2, 3][qual]); if (snap) warmT = 1.2; else warmT -= dt; TER.update(dt, snap, agl); const t2 = performance.now(); OBJ.update(ex, ey, ez, agl, snap ? 12 : 1.1, snap); BASE.update(ex, ey, ez); ZEM.update(dt, ex, ey, ez, agl, snap); CIM.update(agl, ex, ez); CAMI.update(ex, ey, ez, agl); IZ.update(dt, ex, ey, ez); DOME.update(); if (mapRow < MP && !map0 && !TER.pending && frame % 3 === 0 && !(typeof W !== 'undefined' && W.on)) mapWork(2); const t3 = performance.now(), l = api.last; l[0] = t1 - t0; l[1] = t2 - t1; l[2] = t3 - t2; api.ms = lerp(api.ms, t3 - t0, .1);
},
get hemi() { return V ? V.hemi : null; },
crater: (x, z, r) => { if (inited) IZ.crater(x, z, r); }, clearMarks() { IZ.clear(); ZEM.clear(); },
/** the square on the ground that the shadow picture covers {x, z, r, on} */ golgeAlan: GAL,
ped: (x, z, hdg = 0, l = 8, w = 3) => ZEM.ped('p' + Math.round(x) + Math.round(z), x, z, hdg * D2R, l, w),
tekerlek: (x0, z0, x1, z1, w = 1) => ZEM.iz(x0, z0, x1, z1, w),
strike(d) { if (inited) FX.strike(d); },
quality(q) { q = clamp(q | 0, 0, 2); if (q === qual) return; qual = q; if (!inited) return; for (const m of trash) if (m.isMaterial && m.defines && m.defines.QL !== undefined && m.defines.QL !== qual) { m.defines.QL = qual; m.defines.NGO = [5, 9, 13][qual]; m.needsUpdate = true; } TER.size(); ZEM.size(); CL.quality(); snapN = 1; },
cloudAt: (x, y, z) => CL.at(x, y, z), sars: rough, glare, grade, envU: EU, envGLSL: ENVGLSL, get cube() { return CL.cube; },
harita
};
WX.tod = env.tod; sunAt(env.tod); return api;
})();