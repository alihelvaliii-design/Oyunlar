'use strict';
const MEVZI = (() => {
const { PI, sin, cos, abs, min, max, hypot, floor, round, sign, pow, atan2, sqrt } = Math;
const TAU = PI * 2, HS = (a, b = 0, c = 0) => { const s = sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - floor(s); };
const S1 = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const kay = (k, dt) => 1 - Math.exp(-k * dt);
let q = 1, ok = false, bozuk = false, T = 0;
const LAT = 8, KH = new Map();
function kose(i, j) { const k = i * 65536 + j; let h = KH.get(k); if (h === undefined) { if (KH.size > 20000) KH.clear(); h = GEO.h(i * LAT, j * LAT); KH.set(k, h); } return h; }
function zem(x, z) {
const u = x / LAT, v = z / LAT, i = floor(u), j = floor(v), a = u - i, b = v - j;
const p = kose(i, j), r = kose(i + 1, j), s = kose(i, j + 1), t = kose(i + 1, j + 1);
const y = p + (r - p) * a + (s - p) * b + (p - r - s + t) * a * b; return y + min(max(0, GEO.h(x, z) - y), .3);
}
class Yigin {
constructor(n = 4096, fl) { this.fl = fl; this.n = 0; this.m = 0; this.yer(n); this.I = new Uint32Array(n * 2); }
yer(n) {
const o = this.P ? this : null, k = (A, w) => { const a = new A(n * w); return a; };
const P = k(Float32Array, 3), N = k(Int8Array, 4), U = k(this.fl ? Float32Array : Uint16Array, 2), C = k(Uint8Array, 4), M = k(Uint8Array, 4), K = k(Uint8Array, 4);
if (o) { P.set(this.P); N.set(this.N); U.set(this.U); C.set(this.C); M.set(this.M); K.set(this.K); }
this.P = P; this.N = N; this.U = U; this.C = C; this.M = M; this.K = K; this.cap = n;
}
v(x, y, z, nx, ny, nz, u, w, c, m, k) {
if (this.n >= this.cap) this.yer(this.cap * 2); const i = this.n++, a = i * 3, b = i * 4;
this.P[a] = x; this.P[a + 1] = y; this.P[a + 2] = z; this.N[b] = nx * 127; this.N[b + 1] = ny * 127; this.N[b + 2] = nz * 127;
if (this.fl) { this.U[i * 2] = u; this.U[i * 2 + 1] = w; } else { this.U[i * 2] = clamp(u, 0, 1) * 65535; this.U[i * 2 + 1] = clamp(w, 0, 1) * 65535; }
for (let e = 0; e < 4; e++) { this.C[b + e] = clamp(c[e], 0, 255); this.M[b + e] = clamp(m[e], 0, 255); this.K[b + e] = clamp(k[e], 0, 255); } return i;
}
f(a, b, c) { if (this.m + 3 > this.I.length) { const o = this.I; this.I = new Uint32Array(o.length * 2); this.I.set(o); } this.I[this.m++] = a; this.I[this.m++] = b; this.I[this.m++] = c; }
d(a, b, c, e) { this.f(a, b, c); this.f(a, c, e); }
geo() {
if (!this.m) return null; const g = new THREE.BufferGeometry(), n = this.n, B = (A, w, no) => new THREE.BufferAttribute(A.slice(0, n * w), w, no);
g.setAttribute('position', B(this.P, 3)); g.setAttribute('normal', B(this.N, 4, true)); g.setAttribute('uv', B(this.U, 2, !this.fl)); g.setAttribute('aC', B(this.C, 4, true)); g.setAttribute('aM', B(this.M, 4, true)); g.setAttribute('aK', B(this.K, 4, false));
g.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(this.I.subarray(0, this.m)) : this.I.slice(0, this.m), 1)); return g;
}
}
const DOKU = {};
function gurultu(n, per, okt, tohum) { // tileable value noise, spread so that .5 is the middle
const o = new Float32Array(n * n); let am = .5, g = per;
for (let k = 0; k < okt && g <= n / 2; k++, g *= 2, am *= .55) {
const r = rng(tohum + k * 31), L = new Float32Array(g * g); for (let i = 0; i < L.length; i++) L[i] = r();
for (let y = 0; y < n; y++) { const v = y / n * g, j = v | 0, f = v - j, s = f * f * (3 - 2 * f), a = j * g, b = (j + 1) % g * g; for (let x = 0; x < n; x++) { const u = x / n * g, i = u | 0, e = u - i, t = e * e * (3 - 2 * e), i1 = (i + 1) % g; o[y * n + x] += am * ((L[a + i] * (1 - t) + L[a + i1] * t) * (1 - s) + (L[b + i] * (1 - t) + L[b + i1] * t) * s); } }
}
let m = 0, d = 0; for (const v of o) m += v; m /= o.length; for (const v of o) d += (v - m) * (v - m); d = sqrt(d / o.length); for (let i = 0; i < o.length; i++) o[i] = clamp(.5 + (o[i] - m) / d * .17, 0, 1); return o;
}
function veriDoku(d, n, m, o = {}) { const t = new THREE.DataTexture(d, n, m, THREE.RGBAFormat, o.type || THREE.UnsignedByteType); t.wrapS = t.wrapT = o.kes ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = o.nokta ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = o.nokta ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter; t.generateMipmaps = !o.nokta; t.anisotropy = o.nokta ? 1 : 4; t.needsUpdate = true; return t; }
function kabart(H, L, n, k) { const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, a = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], b = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]; d[i * 4] = clamp(L[i], 0, 1) * 255; d[i * 4 + 1] = clamp(H[i], 0, 1) * 255; d[i * 4 + 2] = clamp(.5 + a * k, 0, 1) * 255; d[i * 4 + 3] = clamp(.5 + b * k, 0, 1) * 255; } return veriDoku(d, n, n); }
function cakilDoku(n) { // crushed stone, 2.5 m
const H = gurultu(n, 8, 5, 5).map(v => v * .28), L = new Float32Array(n * n).fill(.30), r = rng(77), s = n / 512;
for (let k = 0; k < 3400; k++) {
const u = k / 3400, R = (3 + 9 * pow(r(), 2.2)) * s * (1.15 - .4 * u), X = r() * n, Y = r() * n, a = r() * PI, ca = cos(a), sa = sin(a), ez = .62 + r() * .38, li = .34 + r() * .46, yk = .32 + .5 * r(), tx = (r() - .5) * .5, ty = (r() - .5) * .5, W = Math.ceil(R * 1.25);
for (let j = -W; j <= W; j++) for (let i = -W; i <= W; i++) { const p = (i * ca + j * sa) / R, v = (-i * sa + j * ca) / R / ez, d = pow(pow(abs(p), 2.6) + pow(abs(v), 2.6), 1 / 2.6); if (d > 1) continue; const h = yk * (1 - d * d * d * .55) + (p * tx + v * ty) * .3, o = ((Y + j + n * 4 | 0) % n) * n + (X + i + n * 4 | 0) % n; if (h > H[o]) { H[o] = h; L[o] = li * (.80 + .25 * h) * (d > .86 ? .72 : 1); } }
} return kabart(H, L, n, 1.5 / s * .5);
}
function toprakDoku(n) { // trodden earth with clods, straw and little stones, 3.2 m
const a = gurultu(n, 6, 6, 11), b = gurultu(n, 32, 4, 23), H = new Float32Array(n * n), L = new Float32Array(n * n), r = rng(9), s = n / 512;
for (let i = 0; i < H.length; i++) { const c = abs(b[i] - .5) * 2; H[i] = a[i] * .45 + b[i] * .32; L[i] = .30 + a[i] * .34 + b[i] * .22 - (c < .06 ? .06 : 0); }
for (let k = 0; k < 900; k++) { const R = (1.6 + 4.6 * pow(r(), 3)) * s, X = r() * n, Y = r() * n, li = .4 + r() * .5, W = Math.ceil(R); for (let j = -W; j <= W; j++) for (let i = -W; i <= W; i++) { const d = hypot(i, j * (.8 + .4 * HS(k))) / R; if (d > 1) continue; const o = ((Y + j + n * 4 | 0) % n) * n + (X + i + n * 4 | 0) % n; H[o] = max(H[o], .5 + .3 * (1 - d * d)); L[o] = li * (d > .75 ? .7 : 1); } }
for (let k = 0; k < 420; k++) { const X = r() * n, Y = r() * n, a0 = r() * TAU, l = (6 + r() * 16) * s, li = .62 + r() * .35; for (let e = 0; e < l; e += .7) { const o = ((Y + sin(a0 + e * .02) * e + n * 4 | 0) % n) * n + (X + cos(a0) * e + n * 4 | 0) % n; L[o] = li; H[o] += .06; } }
return kabart(H, L, n, 1.5 / s * .55);
}
function lekeDoku() { const n = 256, A = [gurultu(n, 4, 5, 3), gurultu(n, 6, 5, 41), gurultu(n, 10, 4, 71), gurultu(n, 24, 3, 97)], d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = A[k][i] * 255; return veriDoku(d, n, n); }
const KD = { ot: [0, 0, 256, 256], cali: [256, 0, 256, 256], tel: [0, 256, 512, 128], bayrak: [0, 384, 192, 128], bez: [200, 392, 48, 48], bayrak2: [196, 446, 64, 62], hasir: [264, 392, 112, 112], gomlek: [384, 384, 128, 128] };
const kuv = (t, u, v) => { const k = KD[t]; return [(k[0] + 2 + clamp(u, 0, 1) * (k[2] - 4)) / 512, (k[1] + 2 + clamp(v, 0, 1) * (k[3] - 4)) / 512]; };
function kesDoku() {
const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
const bol = (k, f) => { g.save(); g.beginPath(); g.rect(...KD[k]); g.clip(); g.translate(KD[k][0], KD[k][1]); f(KD[k][2], KD[k][3]); g.restore(); };
const ot = (w, h, n, R, y0, y1) => { for (let i = 0; i < n; i++) { const x = w * (.5 + (HS(i, 1) - .5) * .55), l = h * (y0 + (y1 - y0) * HS(i, 2)), e = (HS(i, 3) - .5) * w * .75, b = 2.2 + HS(i, 4) * 3.4; g.fillStyle = R[i % R.length]; g.beginPath(); g.moveTo(x - b, h); g.quadraticCurveTo(x - b + e * .25, h - l * .6, x + e, h - l); g.quadraticCurveTo(x + b + e * .25, h - l * .55, x + b, h); g.fill(); } };
bol('ot', (w, h) => ot(w, h, 60, ['#7f7d42', '#686f35', '#9a8d55', '#556030', '#b0a064', '#737a3c'], .35, .97));
bol('cali', (w, h) => { ot(w, h, 34, ['#8b7f4c', '#6a6f38', '#a3935a', '#5a6431'], .5, .98); for (let i = 0; i < 46; i++) { const x = w * (.12 + .76 * HS(i, 31)), y = h * (.05 + .62 * HS(i, 32)); g.fillStyle = ['#c0ab6c', '#a7965a', '#8d8350'][i % 3]; g.beginPath(); g.ellipse(x, y, 3.2, 7.5, HS(i, 33) * 2 - 1, 0, TAU); g.fill(); } });
bol('tel', (w, h) => { g.lineWidth = 3.4; for (let i = -1; i < 9; i++) for (const o of [0, 1]) { g.strokeStyle = o ? '#7d7d78' : '#a5a59e'; g.beginPath(); g.ellipse(i * w / 8 + o * 26, h / 2, h * .42, h * .46, o * .3, 0, TAU); g.stroke(); } g.fillStyle = '#c2c2bb'; for (let i = 0; i < 130; i++) { const k = i % 8, a = HS(i) * TAU, x = k * w / 8 + cos(a) * h * .42 + (i & 1 ? 26 : 0), y = h / 2 + sin(a) * h * .46; g.fillRect(x - 6, y - 1.6, 12, 3.2); g.fillRect(x - 1.4, y - 5, 2.8, 10); } });
bol('bayrak', (w, h) => { g.fillStyle = '#d5101d'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(h * .5, h * .5, h * .25, 0, TAU); g.fill(); g.fillStyle = '#d5101d'; g.beginPath(); g.arc(h * .5625, h * .5, h * .2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); const R = h * .125, x0 = h * .5625 + h * .2 - h * .2 + h * .333 - h * .0125 + R * .2, y0 = h / 2; for (let i = 0; i < 10; i++) { const a = PI + i * PI / 5, k = i & 1 ? R * .382 : R; g[i ? 'lineTo' : 'moveTo'](x0 + cos(a) * k, y0 + sin(a) * k); } g.fill(); });
bol('bayrak2', (w, h) => { g.fillStyle = '#1c6b74'; g.fillRect(0, 0, w, h); g.fillStyle = '#e2b33c'; g.fillRect(0, 0, w * .2, h); g.strokeStyle = '#f4f2ea'; g.lineWidth = 6; g.beginPath(); g.ellipse(w * .6, h * .5, w * .17, h * .25, 0, 0, TAU); g.stroke(); });
bol('bez', (w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); });
bol('hasir', (w, h) => { g.fillStyle = '#6b6b66'; for (let i = 0; i <= 8; i++) { g.fillRect(i * w / 8 - 2, 0, 4, h); g.fillRect(0, i * h / 8 - 2, w, 4); } });
bol('gomlek', (w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .3, 4); g.lineTo(w * .7, 4); g.lineTo(w * .98, h * .3); g.lineTo(w * .82, h * .44); g.lineTo(w * .72, h * .33); g.lineTo(w * .73, h * .97); g.lineTo(w * .27, h * .97); g.lineTo(w * .28, h * .33); g.lineTo(w * .18, h * .44); g.lineTo(w * .02, h * .3); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .5, 6); g.lineTo(w * .5, h * .95); g.stroke(); });
return delik(g, 512, (x, y) => y >= 256 ? [140, 140, 134] : [125, 122, 69], { kes: 1 });
}
function delik(g, n, f, o) { const d = g.getImageData(0, 0, n, n).data, r = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, a = d[i + 3], h = a > 40 ? null : f(x, y); r[i] = h ? h[0] : d[i]; r[i + 1] = h ? h[1] : d[i + 1]; r[i + 2] = h ? h[2] : d[i + 2]; r[i + 3] = a; } return veriDoku(r, n, n, o); }
function agDoku() {
const w = 512, c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'); g.strokeStyle = '#55523c'; g.lineWidth = 2.6; for (let i = 0; i <= 14; i++) { const p = i * w / 14; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, w); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
const R = ['#5f6640', '#4f5a36', '#77714c', '#3f4a2b', '#857d58', '#48532f', '#69653f', '#565d3a']; for (let k = 0; k < 2; k++) for (let i = 0; i < 210; i++) { const x = HS(i, 1, k) * w, y = HS(i, 2, k) * w, l = 17 + HS(i, 3, k) * 25, b = 6 + HS(i, 6, k) * 8, e = (HS(i, 7, k) - .5) * 24, z = k ? 1 : .68, h = R[floor(HS(i, 4, k) * R.length)], v = [1, 3, 5].map(o => floor(parseInt(h.slice(o, o + 2), 16) * z * (.88 + .24 * HS(i, 8, k)))); g.fillStyle = `rgb(${v})`; for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) { if (x + dx < -60 || x + dx > w + 60 || y + dy < -60 || y + dy > w + 60) continue; g.save(); g.translate(x + dx, y + dy); g.rotate(HS(i, 5, k) * 6.3); g.beginPath(); g.moveTo(-l, -b * .5); g.quadraticCurveTo(0, e - b, l, -b * .4); g.lineTo(l * .86, 0); g.lineTo(l * 1.02, b * .5); g.quadraticCurveTo(0, e + b, -l * .95, b * .5); g.lineTo(-l * .82, 0); g.fill(); g.fillStyle = 'rgba(12,14,6,.20)'; g.beginPath(); g.moveTo(-l, b * .1); g.quadraticCurveTo(0, e + b * .2, l, b * .1); g.quadraticCurveTo(0, e + b, -l * .95, b * .5); g.fill(); g.restore(); g.fillStyle = `rgb(${v})`; } }
return delik(g, w, () => [88, 92, 58], {});
}
const NIS = 6, U = {
uAt: { value: null }, uRe: { value: null }, uNo: { value: null }, uCa: { value: null }, uTo: { value: null }, uKs: { value: null }, uAg: { value: null }, uBn: { value: null },
uHv: { value: null }, uGok: { value: null }, uYer: { value: null }, uGun: { value: null }, uGy: { value: null }, uTz: { value: null }, uIs: { value: [] }, uIr: { value: [] }, uGc: { value: 0 }, uLm: { value: 0 }, uAl: { value: 1 }, uT: { value: 0 }, uRz: { value: null }, uEk: { value: 0 }, uTk: { value: null }, uCk: { value: null }, uGoz: { value: null }, uSr: { value: null }, uEnvC: { value: null }, uEnvE: { value: 0 }, uEv: { value: 0 }
};
const VB = `attribute vec4 aC, aM, aK; varying vec2 vU; varying vec4 vC, vM; varying vec3 vP0, vN0, vR; varying vec3 vKd; uniform vec2 uRz; uniform float uT; uniform vec4 uSr;
#ifdef ADAM
attribute vec4 iO, iF; uniform highp sampler2D uBn;
vec4 bn(float k){ return texture2D(uBn, vec2((k + .5) / 64., (iF.w + .5) / 64.)); }
#endif
vec3 mN(){
#ifdef ADAM
float k = floor(aK.z + .5) * 3.; vec3 n = vec3(dot(bn(k).xyz, normal), dot(bn(k + 1.).xyz, normal), dot(bn(k + 2.).xyz, normal)); float c = cos(iO.w), s = sin(iO.w); return vec3(c * n.x - s * n.z, n.y, s * n.x + c * n.z);
#else
return normal;
#endif
}
vec3 mP(){ vec3 p = position;
#ifdef ADAM
float cd = floor(aK.x + .5); if (cd == 41. && iF.x < .5 || cd == 42. && iF.x > .5 || cd == 43. && iF.y < .5 || cd == 44. && abs(iF.z - 1.) > .5 || cd == 45. && abs(iF.z - 2.) > .5 || cd == 46. && mod(iF.w, 3.) > .5) return vec3(0., -40., 0.);
float k = floor(aK.z + .5) * 3.; vec4 h = vec4(p, 1.); p = vec3(dot(bn(k), h), dot(bn(k + 1.), h), dot(bn(k + 2.), h)); float c = cos(iO.w), s = sin(iO.w); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z) + iO.xyz;
#else
#ifdef KES
if (aK.w > .5) { float a = aK.w / 255., w = length(uRz); vec2 d = uRz / max(w, .1);
if (aK.x > 1.5) { float x = aK.y / 255., f = uT * (3.2 + w * .35), g = .55 + .45 * smoothstep(1., 7., w); vec3 e = vec3(d.x, 0., d.y); p += (e * x * g + vec3(0., -.42 * x * x * (1.2 - g), 0.)) * a * 8.; float z = sin(f - x * 7. + p.y * .5) * x * .34 * (.6 + .5 * g); p += vec3(-d.y, 0., d.x) * z; }
else { float f = sin(uT * 1.7 + p.x * .9 + p.z * .7) + .6 * sin(uT * 2.9 + p.x * 2.1 - p.z * 1.3); p += vec3(d.x, .25, d.y) * f * a * (.25 + .10 * w) * .5; }
/* a launch near by: nets, canvas and grass are pressed away from it and flutter */ if (uSr.w > .01) { vec2 e = (modelMatrix * vec4(p, 1.)).xz - uSr.xy; float l = max(length(e), .5), k = uSr.w * a * exp(-l / 34.) * (.55 + .45 * sin(uT * 31. - l * 1.1 + p.y * 3.)); p += vec3(e.x / l, -.12, e.y / l) * k * .9; } }
#endif
return p;
#endif
}
`;
const FB = `varying vec2 vU; varying vec4 vC, vM; varying vec3 vP0, vN0, vR; varying vec3 vKd; uniform sampler2D uAt, uRe, uNo, uCa, uTo, uKs, uAg; uniform vec3 uKm[4]; uniform vec4 uKp; uniform vec2 uKq; uniform vec2 uHv; uniform vec3 uGok, uYer, uGun, uGy, uTz, uTk, uCk; uniform vec4 uIs[${NIS}]; uniform vec3 uIr[${NIS}]; uniform float uGc, uT, uEk, uLm, uAl;
vec3 mKamo(vec3 p){ vec2 q = vec2((p.x - p.z) * .7071, (p.x + p.z - 2. * p.y) * .4082) * uKp.x; float f = texture2D(uNo, q).r, g = texture2D(uNo, q * 1.31 + .43).g, e = uKp.y; vec3 c = mix(uKm[0], uKm[1], smoothstep(uKp.z - e, uKp.z + e, f)); c = mix(c, uKm[3], smoothstep(uKq.x - e, uKq.x + e, 1. - f)); return mix(c, uKm[2], smoothstep(uKp.w - e, uKp.w + e, g)); }
vec3 mEg(vec3 N, vec3 P, vec2 u, vec2 s){ vec3 a = dFdx(P), b = dFdy(P); vec2 c = dFdx(u), d = dFdy(u); float e = c.x * d.y - d.x * c.y; vec3 S = (a * d.y - b * c.y), T = (b * c.x - a * d.x); float l = max(dot(S, S), dot(T, T)); if (l < 1e-20) return N; return normalize(N - (S * s.x + T * s.y) * inversesqrt(l) * (e < 0. ? -1. : 1.)); }
vec3 mIsik(vec3 N, vec3 P){ vec3 o = vec3(0.); for (int i = 0; i < ${NIS}; i++) { vec3 L = uIs[i].xyz - P; float d = dot(L, L), k = uIs[i].w; if (k > 0.) o += uIr[i] * (.18 + .82 * max(dot(N, L) * inversesqrt(d + .01), 0.)) * k / (1. + d * .085) * (1. - smoothstep(90., 560., d)); } return o; }
float mRo, mMe, mAo, mPu, mCam = 0.; vec3 mEm; uniform samplerCube uEnvC; uniform float uEnvE, uEv;
`;
const RENK = {
KATI: `{ float cd = floor(vKd.x + .5); mRo = vM.x; mMe = vM.y; mAo = vM.z; mEm = vec3(0.); vec4 n1 = texture2D(uNo, vec2(vP0.x - vP0.z, vP0.x + vP0.z - 1.6 * vP0.y) * .23), n2 = texture2D(uNo, vec2(vP0.x + vP0.y * .7, vP0.z - vP0.y * .8) * .71); vec3 c;
if (cd > 29.5 && cd < 30.5) { vec2 p = vP0.xz; vec3 uw = pow(abs(vN0) + vec3(.001, .12, .001), vec3(4.)); uw /= uw.x + uw.y + uw.z; /* earth from three sides: no streaks down the bank */
vec4 a = texture2D(uTo, p * .3125) * uw.y + texture2D(uTo, vP0.zy * .3125 + .31) * uw.x + texture2D(uTo, vP0.xy * .3125 + .17) * uw.z, b = texture2D(uTo, p.yx * .117 + .37); float o = smoothstep(.42, .75, n1.r * .6 + vC.a * .8 + (a.g - .5) * .4 - .12 * (1. - vN0.y)); c = uTk * (.36 + .95 * mix(a.r, b.r, .35)) * vC.rgb * vC.rgb * 1.55; c = mix(c, vec3(.128, .134, .056) * (.5 + 1. * a.r) * (.8 + .4 * n2.g), o * .82); mRo = .97; mAo *= .72 + .5 * a.g; gE = (a.ba - .5) * .5 + (b.ba - .5) * .5; gU = p; }
else { vec4 ink = texture2D(uAt, vU); ink.rgb *= ink.rgb; vec3 own = vC.rgb * vC.rgb; if (cd > 12.5 && cd < 13.5) { if (ink.a < .3) discard; ink.rgb = own; }
vec3 pt = vC.a > .01 && cd < 12.5 || cd > 39. ? mKamo(vP0) : own; c = mix(own, pt, vC.a); c *= .86 + .28 * n1.g; c = mix(c, vec3(dot(c, vec3(.33))) * 1.15, .16 * n2.b * vC.a);
#ifdef ILERI
vec4 re = texture2D(uRe, vU); c = mix(c, c * 1.35 + .008, vM.w * .4); mRo += (re.a - .5) * .7; mAo *= .55 + .45 * re.b; gE = (re.rg - .50196) * 2.4; gU = vU * 24.;
{ float s = texture2D(uNo, vec2((vP0.x + vP0.z) * 1.7, vP0.y * .13)).b; c *= 1. - .30 * smoothstep(.52, .78, s) * (1. - abs(vN0.y)); float ys = vKd.z, sr = texture2D(uNo, vP0.xz * .83 + vP0.y * vec2(1.9, 1.3)).g; if (vC.a > .5) { /* mud thrown up by the wheels, dust that lies on hoods and tarpaulins */ c = mix(c, uTk * (.62 + .5 * n2.g), uEk * .72 * smoothstep(.50, .72, sr + .34 * smoothstep(1.5, .3, ys)) * smoothstep(1.7, .45, ys)); c = mix(c, uTk * 1.25, uEk * .34 * smoothstep(.55, .95, vN0.y) * smoothstep(.30, .70, n1.g)); } }
#endif
c = mix(c, ink.rgb, ink.a); float kir = smoothstep(1., 0., vKd.z * 1.15 + (n1.r - .5) * 1.5) * .62 + smoothstep(.4, .95, vN0.y) * (.08 + .34 * n2.r); if (cd > 39.) kir *= .45; kir *= step(.0022, own.g); if (vM.x < .062 && vM.y > .08 && vM.y < .15) { mCam = 1.; kir = kir * .34 + .10 * smoothstep(.45, .8, n2.r); } if (cd > .5 && cd < 1.5) { kir = 0.; mEm = own * vKd.y * (vKd.y > .8 ? uLm : .35 + .65 * uGc); } c = mix(c, uTk * (.8 + .5 * n2.g), clamp(kir, 0., .82) * uEk); mRo = mix(mRo, .96, clamp(kir, 0., .8)); mMe *= 1. - kir; }
float kr = uHv.y * smoothstep(.38, .72, vN0.y + (n1.r - .5) * .5); c = mix(c, vec3(.74, .77, .82), kr); mRo = mix(mRo, .92, kr); float ws = uHv.x * (.45 + .55 * smoothstep(-.2, .7, vN0.y)); c *= 1. - .42 * ws; mRo = mix(mRo, .22 + .3 * n2.r, ws * .8); mPu = ws * .5; diffuseColor.rgb = c; }`,
KES: `{ vec4 k = vKd.x < .5 ? texture2D(uAg, vU * 16.) : texture2D(uKs, vU); float es = .40 - .16 * smoothstep(12., 90., length(vR - cameraPosition)); if (k.a < es) discard; vec3 c = k.rgb * k.rgb * vC.rgb * vC.rgb; c *= .80 + .40 * texture2D(uNo, vP0.xz * .31 + vP0.y * .2).r; mRo = .95; mMe = 0.; mAo = vM.z; mEm = c * uGun * vM.x * max(0., -dot(normalize(vN0) * (gl_FrontFacing ? 1. : -1.), uGy)) * 1.1; float kr = uHv.y * smoothstep(.3, .8, abs(vN0.y)) * .7; c = mix(c, vec3(.74, .77, .82), kr); c *= 1. - .32 * uHv.x; mRo -= uHv.x * .4; mPu = 0.; diffuseColor.rgb = c; }`,
ZEMIN: `{ vec2 p = vP0.xz; vec4 a = texture2D(uCa, p * .4), b = texture2D(uTo, p * .3125), n1 = texture2D(uNo, p * .031), n2 = texture2D(uNo, p * .17); float uz = smoothstep(18., 80., length(vR - cameraPosition)); a = mix(a, vec4(.46, .5, .5, .5), uz * .75); b = mix(b, texture2D(uTo, p * .071), .25 + uz * .6);
float w = smoothstep(-.10, .14, a.g * .55 + vC.r * 1.15 - b.g * .5 - .62 + (n2.g - .5) * .55 + (n1.r - .5) * .7); vec3 c = mix(uTk * (.36 + 1.12 * b.r) * (.82 + .36 * n1.g), uCk * (.30 + 1.42 * a.r) * (.86 + .28 * n1.b), w); gE = mix((b.ba - .5) * 1.9, (a.ba - .5) * 2.3, w); gU = p; mRo = .96; mMe = 0.; mAo = mix(.78 + .4 * b.g, .62 + .55 * a.g, w); mEm = vec3(0.);
float x = vU.x, iz = vC.g; if (iz > .01) { float d = (abs(x) - 1.02) / .27, t = 1. - smoothstep(.72, 1.05, abs(d)), h = fract(vU.y * 2.6 + abs(d) * .5), r = 1. - .5 * (1. - uz) * smoothstep(.05, .2, h) * (1. - smoothstep(.5, .65, h)), kn = smoothstep(.55, 1., abs(d)) * (1. - smoothstep(1., 1.7, abs(d))); t *= iz * smoothstep(.22, .55, n2.b + iz * .25); c *= 1. - t * (.20 + .24 * (1. - r)); c *= 1. + .18 * kn * iz; mAo *= 1. - .22 * t * (1. - r); gE.x += (sign(x) * sign(d) * smoothstep(.55, 1., abs(d)) * (1. - smoothstep(1., 1.4, abs(d))) * .22 * (1. - uz)) * iz * vC2.x; mPu = t * .6; } else mPu = 0.;
float ya = smoothstep(.35, .7, vC.b + (n2.r - .5) * .5) * step(.02, vC.b); c = mix(c, c * vec3(.36, .33, .31), ya * .8); mRo -= ya * .35;
float al = smoothstep(.34, .60, vC.a * 1.1 + (n2.r - .5) * .62 + (n1.g - .5) * .35 + (mix(b.g, a.g, w) - .5) * .28) * step(.004, vC.a); al = min(al, smoothstep(0., .08, vC.a)); if (vKd.x > .5) { gE = vec2(0.); mPu = 0.; mAo = 1.; if (vKd.x < 1.5) { c = vec3(.012, .011, .010); al = .94 * pow(vC.a, 1.4); } else { vec3 li = mIsik(vec3(0., 1., 0.), vR); c = vec3(.105, .120, .048) * (.45 + 1.1 * b.r) * (.7 + .6 * n2.g); al = min(.92, max(li.r, li.g) * 1.9) * vC.a * smoothstep(.0, .2, uGc); } }
if (al < .01) discard; gE *= .26 + .36 * uAl; c *= 1.45 - .45 * uAl;
float kr = uHv.y * (.35 + .5 * smoothstep(.3, .6, n2.g)) * (1. - iz * .6) * step(vKd.x, .5); /* the dark under a vehicle stays dark on snow */ c = mix(c, vec3(.74, .77, .82), kr); float sl = uHv.x, pu = sl * smoothstep(.60, .69, n1.r * .55 + n2.r * .35 + mPu * .22 + .05) * smoothstep(.96, .995, vN0.y); c *= 1. - .40 * sl; mRo = mix(mRo, .45, sl * .7); mRo = mix(mRo, .03, pu); c = mix(c, c * .45, pu); gE *= 1. - pu; mPu = max(sl * .25, pu); diffuseColor = vec4(c, al); }`
};
function kanca(sh) {
const t = this.userData.t, ad = 'ADAM' in this.defines; Object.assign(sh.uniforms, U, this.userData.u);
sh.vertexShader = VB + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = mN();').replace('#include <begin_vertex>', `vec3 transformed = mP(); vU = uv; vC = aC; vM = aM; vP0 = ${ad ? 'position + iF.w * vec3(1.7, .9, 2.3)' : 'position'}; vN0 = objectNormal; vR = (modelMatrix * vec4(transformed, 1.)).xyz; vKd = vec3(aK.x, aK.y / 255., ${ad ? 'transformed.y - iO.y' : 'aK.z / 40.'});`);
sh.fragmentShader = FB + 'vec2 gE = vec2(0.), gU = vec2(0.);\n' + sh.fragmentShader.replace('#include <color_fragment>', RENK[t].replace('vC2.x', '.5')).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mRo, .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = clamp(mMe, 0., 1.);')
.replace('#include <normal_fragment_maps>', t === 'KES' ? 'if (vKd.x > .5 && vKd.x < 1.5) normal *= faceDirection;' : '#if QL > 0\nif (gU.x != 0.) normal = mEg(normal, -vViewPosition, gU, gE);\n#endif')
.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += mEm + diffuseColor.rgb * mIsik(normalize(vN0), vR) * (.5 + .5 * mAo);')
.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.indirectDiffuse *= mAo;
#ifdef ZEMIN
reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(.33))) * vec3(1.10, 1., .80), .72) * .88;
#endif
reflectedLight.directDiffuse *= .55 + .45 * mAo;
#if QL > 0
{ vec3 R = inverseTransformDirection(reflect(-geometry.viewDir, geometry.normal), viewMatrix); float gl = 1. - roughnessFactor, fr = mix(.04, .75, metalnessFactor) + (1. - mix(.04, .75, metalnessFactor)) * pow(1. - clamp(dot(geometry.normal, geometry.viewDir), 0., 1.), 5.) * gl; vec3 ev = mix(uYer, uGok, smoothstep(-.15, .35, R.y)); ev *= mix(1., (.10 + .90 * smoothstep(.015, .46, R.y)) * .60, smoothstep(.45, .9, mPu));
#if __VERSION__ >= 300
if (uEv > .5 && mPu < .4 && roughnessFactor < .34) { vec3 e = textureCubeLodEXT(uEnvC, R, roughnessFactor * 5.2).rgb; if (uEnvE > .5) e *= e * 4.; e /= 1. + .12 * max(0., dot(e, vec3(.33)) - .35); ev = mix(e, ev, smoothstep(.20, .34, roughnessFactor)); } /* panes show the clouds, not one blue */
#endif
gl = mix(gl, 1.9, mCam); /* water on the ground shows trees and hills in low looks, not a white sheet */ reflectedLight.indirectSpecular += ev * fr * gl * (.35 + mPu) * mAo * mix(vec3(1.), diffuseColor.rgb * 1.6, metalnessFactor); }
#endif`);
}
const boyaK = {}, linR = h => new THREE.Color(h).convertSRGBToLinear();
function boyaU(ad) { if (boyaK[ad]) return boyaK[ad]; const B = ARAC.K.BOYA, P = B[ad] || B.tryesil, th = P.th; return boyaK[ad] = { uKm: { value: P.t.map(linR) }, uKp: { value: new THREE.Vector4(P.s, max(P.e, .01), th[0], th[1]) }, uKq: { value: new THREE.Vector2(th[2] === undefined || th[2] >= 1 ? 1.2 : th[2], 0) } }; }
const MAT = {};
function mat(t, boya, adam) {
const k = t + boya + (adam ? 'A' : '') + q; if (MAT[k]) return MAT[k]; const o = { roughness: 1, metalness: 0 }; if (t === 'KES') o.side = THREE.DoubleSide; if (t === 'ZEMIN') Object.assign(o, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 });
const m = new THREE.MeshStandardMaterial(o); m.defines = Object.assign({}, m.defines, { [t]: '', QL: q }, adam ? { ADAM: '' } : {}, q > 0 ? { ILERI: '' } : {}); m.extensions = { derivatives: true }; m.userData = { t, u: boyaU(boya) }; m.onBeforeCompile = kanca; m.customProgramCacheKey = () => 'mevzi' + t + (adam ? 'A' : '') + q; return MAT[k] = m;
}
function golgeMat(t, adam) {
const k = 'G' + t + (adam ? 'A' : ''); if (MAT[k]) return MAT[k]; const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.defines = Object.assign({}, m.defines, { [t]: '' }, adam ? { ADAM: '' } : {});
m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = VB + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = mP(); vU = uv; vKd = vec3(aK.x);'); if (t === 'KES') sh.fragmentShader = 'varying vec2 vU; varying vec3 vKd; uniform sampler2D uKs, uAg, uNo;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', 'if (vKd.x < .5) { if (min(texture2D(uAg, vU * 16.).a, 1.35 - 1.6 * texture2D(uNo, vU * 9.).b) < .5) discard; } else if (texture2D(uKs, vU).a < .4) discard;'); }; m.customProgramCacheKey = () => 'mevzi' + k; return MAT[k] = m;
}
const YU = [0, 1, 0], ON = [0, 0, -1];
function esyaKur() {
if (ARAC.DEF.mv_cay) return; const F = (ad, len, wid, hgt, geo, ek) => ARAC.def('mv_' + ad, Object.assign({ ad, len, wid, hgt, golge: 0, tepme: 0, boya: 'tryesil', boyaD: 'ruyesil', agirlik: 1, geo }, ek)), AH = { k: 'ahsap', t: 'ahsap' };
const direk = (B, x, z, h, r, o) => B.sil([x, 0, z], [x, h, z], r, r, Object.assign({ hep: 1 }, o));
const ayakli = (B, X, Z, h, o) => { for (const x of [-X, X]) for (const z of [-Z, Z]) B.kutu([x - .03, x + .03], [0, h], [z - .03, z + .03], Object.assign({ hep: 1 }, o)); };
const sira = (B, x, z, l, ry) => B.tasi([x, 0, z], { ry }, () => { B.kutu([-l / 2, l / 2], [.40, .45], [-.16, .16], Object.assign({ hep: 1 }, AH)); for (const s of [-1, 1]) B.kutu([s * l * .4 - .03, s * l * .4 + .03], [0, .40], [-.13, .13], Object.assign({ hep: 1 }, AH)); });
F('cay', 3.2, 3.0, 1.2, B => {
B.kutu([-.45, .45], [.52, .56], [-.4, .4], Object.assign({ hep: 1 }, AH)); ayakli(B, .38, .33, .52, AH); B.kutu([-.40, .40], [.562, .568], [-.35, .35], { col: '#b23a2e', r: .9, boya: 0 }); if (!B.lod) for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if (i + j & 1) B.kutu([-.40 + i * .16, -.24 + i * .16], [.568, .57], [-.35 + j * .175, -.175 + j * .175], { col: '#e8e0cc', boya: 0, r: .9, b: 0 });
const AL = { k: 'alu', r: .3 }; B.tasi([-.18, .57, .08], () => { B.dondur([[0, 0], [.13, 0], [.15, .03], [.145, .13], [.10, .19], [0, .20]], [0, 0, 0], YU, Object.assign({ hep: 1, n: 14 }, AL)); B.dondur([[0, .20], [.085, .20], [.10, .25], [.085, .33], [.03, .37], [0, .38]], [0, 0, 0], YU, Object.assign({ n: 12, lod: 1 }, AL)); B.boru([[.13, .08, 0], [.22, .13, 0], [.25, .20, 0]], .016, AL); B.boru([[-.13, .16, 0], [-.24, .15, 0], [-.23, .05, 0], [-.14, .04, 0]], .011, { k: 'siyah' }); });
if (B.lod < 2) for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4, x = .16 + cos(a) * .17, z = -.10 + sin(a) * .2; B.sil([x, .57, z], [x, .578, z], .045, .045, { col: '#d8d2c4', r: .4, boya: 0, n: 10, lod: 1 }); B.dondur([[0, 0], [.022, 0], [.02, .035], [.03, .085]], [x, .578, z], YU, { col: '#7c2a10', r: .1, boya: 0, n: 8, lod: 1 }); }
sira(B, 0, -.95, 1.7, 3); sira(B, 0, 1.0, 1.7, -4); B.kutu([-1.25, -.85], [0, .42], [-.2, .2], { k: 'oliv', t: { y: 'dolap' } }); B.sil([.95, 0, .1], [.95, .52, .1], .16, .16, { col: '#3f6fa0', r: .5, boya: 0 }); B.sil([.95, .52, .1], [.95, .64, .1], .07, .05, { k: 'koyu' });
});
F('harita', 2.4, 2, 1.3, B => { // map table with field telephone and a lamp
B.kutu([-.95, .95], [.78, .82], [-.5, .5], Object.assign({ hep: 1 }, AH)); for (const s of [-1, 1]) for (const z of [-.4, .4]) B.sil([s * .85, 0, z * 1.15], [s * .72, .78, -z * .6], .025, .025, AH); B.kutu([-.80, .52], [.822, .826], [-.42, .40], { col: '#d9d3b6', r: .9, boya: 0, hep: 1 });
if (B.lod < 2) { for (let i = 0; i < 9; i++) B.kutu([-.75 + i * .14, -.744 + i * .14], [.826, .828], [-.40, .38], { col: '#7d8d63', boya: 0, b: 0, lod: 0 }); B.boru([[-.7, .83, .2], [-.4, .83, -.1], [-.1, .83, .05], [.4, .83, -.3]], .006, { col: '#b03020', boya: 0, lod: 0 }); B.boru([[-.75, .83, -.25], [-.3, .83, -.3], [.1, .83, .25], [.5, .83, .1]], .008, { col: '#3e6aa8', boya: 0, lod: 0 }); }
B.kutu([.62, .90], [.82, .95], [-.30, .0], { k: 'oliv' }); B.kutu([.60, .92], [.96, 1.0], [-.20, -.12], { k: 'siyah' }); B.boru([[.76, .9, 0], [.9, .5, .3], [1.2, .03, .6], [2.4, .03, .9]], .012, { k: 'kablo', ince: 2 }); B.sil([-.72, .82, .3], [-.72, 1.04, .3], .05, .05, { x: 1, ch: 6, col: '#ffd9a0', boya: 0, n: 8 }); B.sil([-.72, 1.04, .3], [-.72, 1.08, .3], .065, .03, { k: 'koyu' });
});
const tabela = (ad, satir, z, y, o = {}) => F(ad, 1, 1.4, 2.1, B => { const w = o.w || 1.3, h = o.h || .82, y0 = o.y || 1.1; for (const s of [-1, 1]) direk(B, s * w * .38, .02, y0 + .05 + h, .035, { col: '#c9c6ba', boya: 0, r: .8 }); B.kutu([-w / 2, w / 2], [y0, y0 + h], [-.02, .0], { col: z, boya: 0, r: .7, hep: 1 }); B.kutu([-w / 2, w / 2], [y0, y0 + h], [.0, .02], { col: '#8c8d86', boya: 0, r: .6, hep: 1 }); B.kutu([-w / 2 + .03, w / 2 - .03], [y0 + .03, y0 - .03 + h], [-.024, -.02], { col: o.ic || '#f0ece0', boya: 0, r: .7, hep: 1 }); satir.forEach((t, i) => B.yazi(t, [0, y0 + h * (1 - (i + (i ? .64 : .74)) / (satir.length + .22)), -.026], ON, YU, min(o.b && !i ? h * .24 : h * .19, w * 1.32 / t.length), { col: y, lod: 2 })); });
tabela('t_misafir', ['MİSAFİR BATARYA', 'HOŞ GELDİNİZ'], '#1c5f78', '#f2f0e6', { w: 1.9, h: .8, y: 1.0, ic: '#1c5f78' });
tabela('t_rampa', ['DİKKAT', 'FÜZE RAMPASI', 'YAKLAŞMA'], '#b01c18', '#a51512', { b: 1, w: 1, h: .6, y: .62 }); tabela('t_atis', ['DİKKAT', 'ATIŞ ALANI', 'YAKLAŞMA'], '#b01c18', '#a51512', { b: 1, w: 1, h: .6, y: .62 }); tabela('t_dur', ['DUR', 'NÖBETÇİ VAR'], '#a51512', '#f4f0e4', { b: 1, ic: '#a51512' }); tabela('t_sigara', ['SİGARA', 'İÇİLMEZ'], '#b01c18', '#222018', { w: 1, h: .6 }); tabela('t_isik', ['ALARMDA', 'IŞIK SÖNDÜR'], '#d2a51e', '#1c1a14', { w: 1.2, h: .6, ic: '#d9b23a' });
F('t_yon', 1, 1.6, 2.6, B => { direk(B, 0, 0, 2.6, .05, AH); [['MUTFAK', 2.35, 14, 1], ['ÇADIRLAR', 2.1, -28, -1], ['RAMPA 1', 1.85, 40, 1], ['EVE 740 KM', 1.6, -8, -1]].forEach(([t, y, ry, s]) => B.tasi([0, y, 0], { ry }, () => { B.levha(s > 0 ? [[-.25, -.09], [.95, -.09], [1.1, 0], [.95, .09], [-.25, .09]] : [[-.95, -.09], [.25, -.09], [.25, .09], [-.95, .09], [-1.1, 0]], [0, 0, .06], [1, 0, 0], YU, .025, { col: '#d9cfae', boya: 0, r: .9, hep: 1, t: 0 }); B.levha(s > 0 ? [[-.95, -.09], [.25, -.09], [.25, .09], [-.95, .09], [-1.1, 0]] : [[-.25, -.09], [.95, -.09], [1.1, 0], [.95, .09], [-.25, .09]], [0, 0, -.085], [-1, 0, 0], YU, .02, { col: '#d9cfae', boya: 0, r: .9, t: 0 }); for (const n of [1, -1]) B.yazi(t, [s * .34, 0, n > 0 ? .061 : -.086], [0, 0, n], YU, .10, { col: '#2a2418', lod: 1 }); })); });
F('kulube', 1.6, 1.5, 2.9, B => { // sentry box, red and white
const D = o => Object.assign({ hep: 1, r: .8, boya: 0 }, o); for (const [x0, x1, z0, z1] of [[-.62, -.57, -.55, .6], [.57, .62, -.55, .6], [-.62, .62, .56, .6]]) for (let i = 0; i < 6; i++) B.kutu([x0, x1], [.08 + i * .36, .08 + (i + 1) * .36], [z0, z1], D({ col: i & 1 ? '#e6e2d6' : '#b3201b', b: 0 })); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) B.kutu([min(s * .57, s * .45), max(s * .57, s * .45)], [.08 + i * .36, .08 + (i + 1) * .36], [-.56, -.52], D({ col: i & 1 ? '#e6e2d6' : '#b3201b', b: 0 }));
B.kutu([-.66, .66], [0, .08], [-.66, .64], D({ col: '#77756c' })); B.prizmaZ([[-.8, 2.24], [.8, 2.24], [.8, 2.30], [0, 2.72], [-.8, 2.30]], -.78, .74, D({ col: '#5d6350' })); B.kutu([-.40, .40], [1.02, 1.06], [.3, .56], AH); B.etiket('bayrak', [0, 2.46, -.785], ON, YU, .36, .24, { lod: 1, boya: 0 });
});
F('bariyer', 1, 6, 1.4, B => { B.kutu([-.2, .2], [0, 1.0], [-.2, .2], { col: '#e0dccf', boya: 0, hep: 1 }); B.kutu([-.75, -.25], [.72, 1.12], [-.14, .14], { k: 'koyu' }); for (let i = 0; i < 9; i++) B.sil([-.2 + i * .62, .95, -.26], [.42 + i * .62, .95, -.26], .05, .05, { col: i & 1 ? '#e6e2d6' : '#b3201b', boya: 0, hep: 1, kap: 0 }); direk(B, 5.4, -.26, .9, .05, { k: 'koyu' }); });
for (const ad of ['bariyerb', 'bariyera']) F(ad, 1, 1, 1.1, B => { if (ad === 'bariyera') /* middle quality: the bar stands open and costs no picture of its own */ B.tasi([0, .95, -.26], { rz: 80 }, () => { for (let i = 0; i < 9; i++) B.sil([.15 + i * .62, 0, 0], [.77 + i * .62, 0, 0], .05, .05, { col: i & 1 ? '#e6e2d6' : '#b3201b', boya: 0, hep: 1, kap: 0 }); B.kutu([-.55, -.12], [-.17, .17], [-.12, .12], { k: 'koyu' }); }); B.kutu([-.2, .2], [0, 1.0], [-.2, .2], { col: '#c9c4b4', boya: 0, hep: 1 }); B.kutu([-.23, .23], [1.0, 1.04], [-.32, .23], { k: 'koyu' }); for (const y of [.22, .5]) B.kutu([-.205, .205], [y, y + .1], [-.205, .205], { col: '#8f1c17', boya: 0 }); direk(B, 5.4, -.26, .9, .05, { k: 'koyu' }); B.kutu([5.3, 5.5], [.86, .9], [-.34, -.18], { k: 'koyu' }); });
F('yangin', 1, 2, 1.9, B => { // fire post: red board with buckets, shovel, axe, box of sand
const K = { k: 'kirmizi' }; for (const s of [-1, 1]) direk(B, s * .85, .05, 1.85, .04, K); B.kutu([-.9, .9], [.75, 1.8], [0, .04], Object.assign({ hep: 1 }, K)); B.kutu([-.9, .9], [.75, 1.8], [.04, .06], { col: '#6b5a40', boya: 0, r: .9, hep: 1 }); B.yazi('YANGIN', [0, 1.66, -.002], ON, YU, .17, { col: '#f2eee2', lod: 1 }); B.kutu([-.6, .6], [0, .5], [-.55, -.05], Object.assign({ hep: 1 }, K)); B.yazi('KUM', [0, .26, -.552], ON, YU, .2, { col: '#f2eee2', lod: 1 });
if (B.lod < 2) { for (const x of [-.62, -.3]) B.dondur([[.07, 0], [.12, .24], [.125, .25], [.11, .24]], [x, 1.0, -.13], YU, { k: 'kirmizi', n: 10, lod: 1 }); B.sil([.1, 1.55, -.03], [.1, .85, -.05], .016, .016, AH); B.kutu([.0, .2], [.84, 1.05], [-.06, -.04], { k: 'demir' }); B.sil([.42, 1.5, -.03], [.42, .9, -.05], .016, .016, AH); B.kutu([.36, .56], [1.36, 1.5], [-.06, -.03], { k: 'demir' }); B.sil([.72, .86, -.12], [.72, 1.3, -.12], .075, .075, K); }
});
F('isik', 1.6, 1.6, 4.7, B => { // lamp mast with its little generator
for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5; B.sil([0, 1.1, 0], [cos(a) * .95, .02, sin(a) * .95], .03, .03, { k: 'sari' }); } B.sil([0, .5, 0], [0, 4.45, 0], .045, .032, { k: 'alu', hep: 1 }); B.kutu([-.62, .62], [4.38, 4.44], [-.03, .03], { k: 'koyu' }); for (const s of [-1, 1]) B.tasi([s * .4, 4.45, -.05], { rx: -28, ry: -s * 16 }, () => { B.kutu([-.2, .2], [-.15, .15], [-.03, .09], { k: 'koyu', hep: 1 }); B.kutu([-.18, .18], [-.13, .13], [-.045, -.03], { x: 1, ch: 7, col: '#fff3dc', boya: 0, hep: 1, b: 0 }); });
B.boru([[.05, 4.2, 0], [.07, 2.2, .02], [.3, .4, .2], [.75, .06, .6], [1.1, .3, .8]], .014, { k: 'kablo', ince: 2 }); B.tasi([1.3, 0, .9], { ry: 24 }, () => { B.kutu([-.3, .3], [.1, .5], [-.22, .22], { col: '#a8241c', boya: 0, r: .5, t: { o: 'izgara', r: 'izgara' } }); B.boru([[-.33, .04, -.24], [.33, .04, -.24], [.33, .56, -.24], [-.33, .56, -.24], [-.33, .04, -.24]], .018, { k: 'koyu' }); B.boru([[-.33, .04, .24], [.33, .04, .24], [.33, .56, .24], [-.33, .56, .24], [-.33, .04, .24]], .018, { k: 'koyu' }); });
});
F('mutfak', 4.2, 2.6, 3.2, B => { // field kitchen on two wheels, chimney, table with pots
B.tekerler(); B.kutu([-.8, .8], [.55, .65], [-1.3, 1.3], { k: 'koyu', hep: 1 }); B.kutu([-.8, .8], [.65, 1.2], [-1.25, 1.25], { hep: 1, t: { y: 'percin' } }); for (const z of [-.75, .05, .8]) { B.sil([0, 1.18, z], [0, 1.46, z], .36, .36, { k: 'alu', hep: 1, r: .4 }); B.dondur([[.38, 0], [.37, .04], [.1, .10], [0, .10]], [0, 1.46, z], YU, { k: 'alu', r: .35 }); B.sil([0, 1.55, z], [0, 1.62, z], .05, .05, { k: 'siyah' }); B.kutu([-.82, -.79], [.72, 1.05], [z - .22, z + .22], { k: 'demir', t: { l: 'izgara' } }); }
B.sil([.55, 1.2, 1.05], [.55, 3.0, 1.05], .085, .085, { k: 'demir', hep: 1 }); B.dondur([[.15, 0], [.02, .12]], [.55, 3.06, 1.05], YU, { k: 'demir' }); B.sil([0, .55, -1.3], [0, .5, -2.3], .05, .05, { k: 'koyu' }); B.sil([0, 0, -2.2], [0, .5, -2.2], .04, .04, { k: 'demir' });
B.tasi([-2.2, 0, 0], () => { B.kutu([-.4, .4], [.80, .84], [-1.2, 1.2], Object.assign({ hep: 1 }, AH)); ayakli(B, .33, 1.1, .8, AH); B.sil([0, .84, -.7], [0, 1.12, -.7], .22, .22, { k: 'alu', r: .35 }); B.sil([0, .84, -.1], [0, 1.02, -.1], .18, .2, { k: 'alu', r: .35 }); if (B.lod < 2) { for (let i = 0; i < 6; i++) B.sil([.05, .84 + i * .022, .5], [.05, .856 + i * .022, .5], .13, .14, { k: 'alu', r: .35, n: 12, lod: 1 }); for (let i = 0; i < 5; i++) B.kutu([-.3, .0], [.84 + i * .03, .86 + i * .03], [.78, 1.1], { col: '#b98a4e', boya: 0, lod: 0 }); } }); B.kutu([-3.0, -2.75], [0, .3], [-.5, -.1], AH); B.kutu([-3.05, -2.7], [0, .28], [.1, .5], { k: 'ahsap', t: 'ahsap' });
}, { teker: { r: .42, w: .22, x: .98, z: [.2], jant: .5, bagimsiz: 1 } });
F('su', 4, 2, 2.1, B => { B.tekerler(); B.kutu([-.55, .55], [.52, .62], [-1.5, 1.3], { k: 'koyu', hep: 1 }); B.tasi([0, 1.22, -.05], () => B.loft([[-1.35, ARAC.K.daire(0, 0, .52, 16)], [-1.25, ARAC.K.daire(0, 0, .62, 16)], [1.2, ARAC.K.daire(0, 0, .62, 16)], [1.3, ARAC.K.daire(0, 0, .52, 16)]], { hep: 1 })); B.sil([0, 1.8, 0], [0, 1.95, 0], .24, .24, { k: 'koyu' }); for (const s of [-1, 1]) B.yazi('İÇME SUYU', [s * .625, 1.24, -.05], [s, 0, 0], YU, .2, { col: '#e8e4d4', lod: 1 }); B.sil([0, .55, -1.5], [0, .5, -2.4], .045, .045, { k: 'koyu' }); B.sil([0, 0, -2.3], [0, .5, -2.3], .035, .035, { k: 'demir' }); for (const x of [-.3, 0, .3]) B.boru([[x, .85, 1.25], [x, .82, 1.42], [x, .74, 1.42]], .02, { k: 'bakir' }); }, { teker: { r: .4, w: .22, x: .82, z: [.1], jant: .5, bagimsiz: 1 } });
F('bidonlar', 2.4, 1.8, 1.1, B => { for (let i = 0; i < 5; i++) B.kutu([-1.0 + i * .42, -.68 + i * .42], [.1, .13], [-.6, .6], AH); for (const z of [-.5, 0, .5]) B.kutu([-1, 1], [0, .1], [z - .05, z + .05], AH); const V = (x, z, c, y = .13) => { B.sil([x, y, z], [x, y + .88, z], .29, .29, { col: c, boya: 0, r: .6, hep: 1, n: 18 }); if (B.lod < 2) for (const h of [.02, .3, .58, .85]) B.sil([x, y + h, z], [x, y + h + .025, z], .3, .3, { k: 'koyu', n: 18, lod: 0 }); }; V(-.68, .25, '#3f5a3a'); V(-.05, .28, '#3f5a3a'); V(-.36, -.30, '#6a3322'); for (let i = 0; i < 4; i++) B.tasi([.5 + (i & 1) * .24, .13, -.35 + (i >> 1) * .5], { ry: 4 - i * 3 }, () => { B.kutu([-.08, .08], [0, .40], [-.17, .17], { k: 'oliv', hep: 1, b: .02 }); B.kutu([-.02, .02], [.40, .46], [-.12, .1], { k: 'oliv' }); }); B.tasi([1.25, 0, .3], { ry: 30 }, () => { B.kutu([-.08, .08], [0, .4], [-.17, .17], { col: '#7a2a1c', boya: 0, b: .02 }); }); });
F('kovan', 7, 2.2, 1.7, B => { // two spare canisters on wooden cradles
for (const z of [-2.4, 0, 2.4]) { B.kutu([-1.0, 1.0], [0, .14], [z - .12, z + .12], Object.assign({ hep: 1 }, AH)); B.kutu([-1.0, 1.0], [.84, .92], [z - .08, z + .08], AH); } const kv = (x, y) => { B.kutu([x - .34, x + .34], [y, y + .68], [-3.2, 3.2], { hep: 1, t: { s: 'oluk', l: 'oluk', u: 'oluk', o: 'kapak', r: 'kapak' } }); for (const z of [-2.2, 0, 2.2]) B.kutu([x - .36, x + .36], [y - .01, y + .70], [z - .05, z + .05], { k: 'koyu' }); for (const e of [-1, 1]) { B.kutu([x - .37, x + .37], [y - .02, y + .71], [e * 3.2 - .07, e * 3.2 + .07], { k: 'koyu', hep: 1 }); B.kutu([x - .28, x + .28], [y + .06, y + .62], [e * 3.28 - .02, e * 3.28 + .02], { k: 'oliv', hep: 1 }); B.kutu([x - .09, x + .09], [y + .27, y + .45], [e * 3.31 - .01, e * 3.31 + .01], { col: '#a8341c', boya: 0, r: .7 }); B.kutu([x - .345, x + .345], [y + .655, y + .69], [e * 2.75 - .11, e * 2.75 + .11], { col: '#c9a21f', boya: 0, r: .7 }); } B.yazi('YEDEK', [x, y + .684, 1.0], [0, 1, 0], [1, 0, 0], .3, { col: '#d8d2b4', lod: 1 }); }; kv(-.46, .14); kv(.46, .14); kv(0, .94); B.kutu([-1.05, 1.05], [.2, .22], [.9, .98], { k: 'turuncu' }); for (const s of [-1, 1]) B.yazi('YEDEK', [s * .81, .5, 1.1], [s, 0, 0], YU, .2, { lod: 1, col: '#e8d9a0' });
});
F('dagitim', 1, 1.2, 1.2, B => { B.kutu([-.45, .45], [.15, .95], [-.2, .2], { hep: 1, t: { o: 'dolap' } }); for (const s of [-1, 1]) B.kutu([s * .4 - .04, s * .4 + .04], [0, .15], [-.25, .25], { k: 'koyu' }); if (B.lod < 2) for (let i = 0; i < 4; i++) { const x = -.33 + i * .22; B.sil([x, .35, -.2], [x, .35, -.27], .05, .05, { col: i & 1 ? '#3459a0' : '#b0301f', boya: 0, n: 8, lod: 1 }); B.boru([[x, .35, -.27], [x * 1.1, .15, -.42], [x * 2, .03, -.8], [x * 4.2, .03, -1.6]], .02, { k: 'kablo', ince: 2, lod: 1 }); } B.etiket('uyari', [0, .72, -.202], ON, YU, .3, .2, { lod: 1 }); });
F('gonder', 1, 1, 9.4, B => { B.sil([0, 0, 0], [0, .35, 0], .5, .42, { col: '#dedbd0', boya: 0, hep: 1, n: 12 }); B.sil([0, .3, 0], [0, 9.2, 0], .055, .03, { col: '#e2e2de', boya: 0, r: .4, hep: 1 }); B.dondur([[0, -.08], [.06, -.05], [.08, 0], [.06, .05], [0, .08]], [0, 9.25, 0], YU, { k: 'altin', hep: 1, n: 10 }); B.boru([[.07, 1.2, 0], [.075, 5, 0], [.05, 9.1, 0]], .006, { k: 'ip', lod: 0 }); });
F('iskele', 2, 2, .5, B => { // tools of a launcher: chocks, tool box, grease gun, spare wheel, folded net
B.tasi([-.6, 0, 0], { ry: 15 }, () => { B.kutu([-.35, .35], [0, .3], [-.18, .18], { col: '#a8241c', boya: 0, hep: 1, r: .5 }); B.kutu([-.1, .1], [.32, .35], [-.02, .02], { k: 'celik' }); }); B.prizma([[-.2, 0], [.2, 0], [.2, .24], [.14, .24]], .3, .6, { k: 'sari', hep: 1 }); B.prizma([[-.2, 0], [.2, 0], [.2, .24], [.14, .24]], .75, 1.05, { k: 'sari' }); B.dondur([[.22, 0], [.5, 0], [.54, .08], [.54, .26], [.5, .34], [.22, .34], [.22, 0]], [.2, 0, -.95], YU, { k: 'lastik', hep: 1, n: 20 }); B.dondur([[0, .1], [.23, .1], [.23, .2], [0, .2]], [.2, 0, -.95], YU, { n: 12 }); B.boru([[-1.0, .16, .8], [-.4, .19, .9], [.4, .16, .85]], .16, { col: '#6a6d48', hep: 1, r: .95, n: 8 }); });
F('kopek', 1.4, .8, .5, B => { // a sheep dog asleep
const S = { col: '#c9a878', boya: 0, r: .95, hep: 1 }, D = (x, y, z, r, q, h) => ARAC.K.daire(0, 0, 1, 10).map(p => [x + p[0] * r, max(.0, y + p[1] * h)]); B.loft([[-.35, D(0, .17, 0, .12, 0, .13)], [-.2, D(0, .19, 0, .2, 0, .19)], [.15, D(0, .18, 0, .21, 0, .18)], [.4, D(.03, .15, 0, .17, 0, .16)], [.5, D(.03, .12, 0, .05, 0, .05)]], S); B.tasi([.06, 0, -.45], { ry: -22 }, () => { B.loft([[-.33, D(0, .10, 0, .045, 0, .04)], [-.2, D(0, .11, 0, .07, 0, .06)], [-.1, D(0, .14, 0, .115, 0, .11)], [.06, D(0, .14, 0, .12, 0, .12)]], S); B.sil([0, .11, -.34], [0, .11, -.30], .025, .03, { k: 'siyah' }); for (const s of [-1, 1]) B.kutu([s * .11 - .025, s * .11 + .025], [.08, .2], [-.09, .02], { col: '#3a2f24', boya: 0 }); }); B.boru([[.05, .06, .48], [.2, .05, .52], [.32, .05, .38], [.3, .05, .2]], .035, { col: '#c9a878', boya: 0, r: .95 }); for (const s of [-1, 1]) B.boru([[s * .14, .08, -.25], [s * .2, .04, -.42], [s * .17, .04, -.6]], .035, { col: '#b8976a', boya: 0, r: .95 }); });
}
const _P = new Float64Array(3);
function ekle(Y, type, lod, x, y, z, h, o = {}) {
let G; try { G = ARAC.geo(type, lod); } catch (e) { return 0; } const g = G && G.out; if (!g) return 0; const a = g.attributes, P = a.position.array, N = a.normal.array, UV = a.uv.array, C = a.aC.array, B = a.aB.array, M = a.aM.array, n = a.position.count, I = g.index.array, c = cos(h * D2R), s = sin(h * D2R), sc = o.s || 1, tr = o.tr || 0, no = o.no || 100 + floor(HS(x, z) * 899), R = [floor(no / 100) % 10, floor(no / 10) % 10, no % 10], eg = o.egim, yz = o.yz; let J = null;
if (o.kur !== undefined) { try { const r = ARAC.rig({ type, kur: o.kur, sabit: 1, q: [0, 0, 0, 1], x: x + 1e6, y: 0, z, namlu: [0, o.el || 30], hdg: 0 }); J = r && r.M; } catch (e) { J = null; } }
const T = new Int32Array(n); const vn = [0, 0, 0], cc = [0, 0, 0, 0], mm = [0, 0, 0, 0], kk = [0, 0, 0, 0];
for (let i = 0; i < n; i++) {
const b = i * 4, cd = B[b + 1]; if (cd === 20 || cd === 21 || cd === 17 || cd === 18 || cd === 3 || cd === 6 && tr || cd === 7 && !tr) { T[i] = -1; continue; }
let px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2], nx = N[b] / 127, ny = N[b + 1] / 127, nz = N[b + 2] / 127;
if (J) { const k = B[b] * 12, X = px, Yy = py, Z = pz, A = nx, D = ny, E = nz; px = J[k] * X + J[k + 1] * Yy + J[k + 2] * Z + J[k + 3]; py = J[k + 4] * X + J[k + 5] * Yy + J[k + 6] * Z + J[k + 7]; pz = J[k + 8] * X + J[k + 9] * Yy + J[k + 10] * Z + J[k + 11]; nx = J[k] * A + J[k + 1] * D + J[k + 2] * E; ny = J[k + 4] * A + J[k + 5] * D + J[k + 6] * E; nz = J[k + 8] * A + J[k + 9] * D + J[k + 10] * E; }
px *= sc; py *= sc; pz *= sc; const wx = c * px - s * pz, wz = s * px + c * pz; let wy = y + py; if (eg) wy += eg[0] * wx + eg[1] * wz; if (yz) wy = max(wy - y, 0) + yz(x + wx, z + wz) + (py < 0 ? py : 0);
cc[0] = C[b]; cc[1] = C[b + 1]; cc[2] = C[b + 2]; cc[3] = C[b + 3]; if (o.boya && cc[3] > 200) { const f = .9 + .2 * HS(i >> 7, x); cc[0] = o.boya[0] * f; cc[1] = o.boya[1] * f; cc[2] = o.boya[2] * f; cc[3] = 0; } mm[0] = M[b]; mm[1] = M[b + 1]; mm[2] = M[b + 2]; mm[3] = M[b + 3];
let kd = cd === 5 || cd === 13 ? 13 : cd === 1 ? 1 : 0, ch = 0, u = UV[i * 2] / 65535, w = UV[i * 2 + 1] / 65535; if (cd === 5) u += R[B[b + 2] % 3] * 48 / 2048; if (cd === 1) { const h1 = B[b + 2]; ch = h1 === 4 ? 210 : h1 === 6 ? 90 : h1 === 7 ? 255 : 0; if (h1 === 1 || h1 === 2 || h1 === 3) kd = 0; } if (kd === 1 && type === 'konsol_masa') { cc[0] = 52; cc[1] = 120; cc[2] = 92; ch = 190; } if (cd === 14) { cc[0] = cc[1] = cc[2] = 6; cc[3] = 0; }
vn[0] = c * nx - s * nz; vn[1] = ny; vn[2] = s * nx + c * nz; kk[0] = kd; kk[1] = ch; kk[2] = max(0, py) * 40; kk[3] = 0; T[i] = Y.v(x + wx, wy, z + wz, vn[0], vn[1], vn[2], u, w, cc, mm, kk);
}
for (let i = 0; i < I.length; i += 3) { const p = T[I[i]], r = T[I[i + 1]], t = T[I[i + 2]]; if (p >= 0 && r >= 0 && t >= 0) Y.f(p, r, t); }
const L = G.glass; if (L && !o.camsiz) { const e = L.attributes, n2 = e.position.count, V2 = new Int32Array(n2); for (let i = 0; i < n2; i++) { const b = i * 4; if (e.aB.array[b + 1] >= 20) { V2[i] = -1; continue; } let px = e.position.array[i * 3] * sc, py = e.position.array[i * 3 + 1] * sc, pz = e.position.array[i * 3 + 2] * sc; const nx = e.normal.array[b] / 127, ny = e.normal.array[b + 1] / 127, nz = e.normal.array[b + 2] / 127, wx = c * px - s * pz, wz = s * px + c * pz; let wy = y + py; if (eg) wy += eg[0] * wx + eg[1] * wz; V2[i] = Y.v(x + wx, wy, z + wz, c * nx - s * nz, ny, s * nx + c * nz, 0, 0, [40, 46, 46, 0], [14, 26, 255, 0], [0, 0, 200, 0]); } const J2 = L.index.array, bo = ARAC.K.uvOf('bos', .5, .5); for (let i = 0; i < n2; i++) if (V2[i] >= 0) { Y.U[V2[i] * 2] = bo[0] * 65535; Y.U[V2[i] * 2 + 1] = bo[1] * 65535; } for (let i = 0; i < J2.length; i += 3) { const p = V2[J2[i]], r = V2[J2[i + 1]], t = V2[J2[i + 2]]; if (p >= 0 && r >= 0 && t >= 0) Y.f(p, r, t); } }
return I.length / 3;
}
const GRI = [0, 0, 0, 0];
let CV = null; // bag shapes per level
function cuvalSekil() {
if (CV) return CV; CV = [[[-1, -.82, 0, .82, 1], 6], [[-1, -.75, .75, 1], 5]].map(([S, n]) => { const p = [], N = [], I = [], F = S.map(s => abs(s) > .95 ? .30 : abs(s) > .7 ? .86 : 1); S.forEach((s, i) => { for (let j = 0; j < n; j++) { const a = (j + .5) / n * TAU, c = cos(a), e = sin(a); p.push([s * .32, .085 + sign(e) * pow(abs(e), .75) * .085 * (abs(s) > .95 ? .45 : F[i]), sign(c) * pow(abs(c), .7) * .175 * (.55 + .45 * F[i]) * (abs(s) > .95 ? .8 : 1)]); const nx = abs(s) > .7 ? sign(s) * .6 : 0, l = hypot(nx, e, c); N.push([nx / l, e / l, c / l]); } }); for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push([a, b, b + n, a + n]); } return { p, N, I, n, m: S.length }; }); return CV;
}
function cuval(Y, lod, x, y, z, ya, sd) {
const V = cuvalSekil()[lod ? 1 : 0], c = cos(ya), s = sin(ya), t = (HS(sd) - .5) * .16, k = .84 + HS(sd, 3) * .26, b0 = Y.n, sa = HS(sd, 5) > .86 ? 1 : 0, cc = sa ? [118 * k, 122 * k, 88 * k, 0] : [172 * k, 156 * k, 118 * k, 0], uv = ARAC.K.TL.ab_cuval ? 'ab_cuval' : 'bos';
for (let i = 0; i < V.p.length; i++) { const p = V.p[i], n = V.N[i], X = p[0], Yy = p[1] + X * t, Z = p[2], q = ARAC.K.uvOf(uv, clamp(.5 + X * .7, 0, 1), (i % V.n) / V.n); Y.v(x + c * X - s * Z, y + Yy, z + s * X + c * Z, c * n[0] - s * n[2], n[1], s * n[0] + c * n[2], q[0], q[1], cc, [242, 0, n[1] < -.3 ? 110 : 190 + 65 * max(0, n[1]), 0], [0, 0, 40, 0]); }
for (const q of V.I) Y.d(b0 + q[0], b0 + q[3], b0 + q[2], b0 + q[1]);
}
function sira(Y, lod, Zf, P, kat, yuk, sd, dar = 1) {
for (let k = 0; k < P.length - 1; k++) {
const [x0, z0] = P[k], [x1, z1] = P[k + 1], l = hypot(x1 - x0, z1 - z0), a = atan2(z1 - z0, x1 - x0); if (l < .3) continue; const m = max(1, round(l / .60));
if (lod > 1) { const H = kat * .155, c = cos(a), s = sin(a), nx = -s * .17 * dar, nz = c * .17 * dar, b = Y.n, y0 = yuk ? yuk(k) : 0, uv = ARAC.K.uvOf('ab_cuval', .5, .5); const e_ = dar < 1 ? .32 : 0; for (const [x, z] of [[x0 + c * e_, z0 + s * e_], [x1 - c * e_, z1 - s * e_]]) for (const [o, h, n] of [[-1, -.05, 0], [-1, H, .5], [1, H, .5], [1, -.05, 0]]) Y.v(x + nx * o, Zf(x, z) + y0 + h, z + nz * o, -s * o * .8, .3 + n, c * o * .8, uv[0], uv[1], [160, 146, 110, 0], [242, 0, h < 0 ? 120 : 220, 0], [0, 0, 40, 0]); for (let j = 0; j < 3; j++) Y.d(b + j, b + j + 1, b + 5 + j, b + 4 + j); continue; }
for (let r = 0; r < kat; r++) for (let i = 0; i < m - (r & 1); i++) { const t = (i + .5 + (r & 1) * .5) / m, x = lerp(x0, x1, t), z = lerp(z0, z1, t), e = sd * 91 + r * 17 + i + k * 31; cuval(Y, lod, x + (HS(e, 6) - .5) * .05, Zf(x, z) + (yuk ? yuk(k + t) : 0) + r * .152 - .02, z + (HS(e, 7) - .5) * .05, a + (HS(e, 8) - .5) * .16, e); }
}
}
const PR = [[[-1.45, -.12, 0], [-1.14, .0, .3], [-.90, .17, .5], [-.68, .45, .35], [-.48, .74, .3], [-.30, .94, .6], [-.10, 1.0, .75], [.14, 1.0, .75], [.32, .93, .6], [.50, .72, .3], [.70, .43, .35], [.92, .16, .5], [1.16, .0, .3], [1.45, -.12, 0]], [[-1.3, -.1, .1], [-.86, .2, .4], [-.36, .95, .6], [.36, .95, .6], [.86, .2, .4], [1.3, -.1, .1]]];
function set(Y, lod, Zf, P, sd, ot) {
const st = lod ? 2.6 : .8, Q_ = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], n = max(1, round(hypot(c[0] - a[0], c[1] - a[1]) / st)); for (let k = 0; k < n; k++) { const t = k / n; Q_.push(a.map((v, m) => v + (c[m] - v) * t)); } } Q_.push(P[P.length - 1]);
if (!lod) for (let r = 0; r < 2; r++) for (let i = 1; i < Q_.length - 1; i++) for (let k = 0; k < 2; k++) Q_[i][k] = Q_[i][k] * .5 + (Q_[i - 1][k] + Q_[i + 1][k]) * .25;
const K = PR[lod ? 1 : 0], m = K.length, R = [], b0 = Y.n;
Q_.forEach((o, i) => { const a = Q_[max(0, i - 1)], b = Q_[min(Q_.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, r = []; for (let j = 0; j < m; j++) { const [u, v] = K[j], e = v > .03 ? HS(i, j, sd) - .5 : 0, d = v > .1 ? HS(floor(i / 2), sd, j >> 2) - .5 : 0, w = u * o[3] * (1 + e * .10 + d * .16), x = o[0] + nx * w, z = o[1] + nz * w; r.push([x, Zf(x, z) + max(-.4, o[2] * v * (1 + d * .22) + e * .10 * min(1, o[2])) + (v < 0 ? -.1 : .03), z]); } R.push(r); });
for (let i = 0; i < R.length; i++) for (let j = 0; j < m; j++) {
const p = R[i][j], a = R[max(0, i - 1)][j], b = R[min(R.length - 1, i + 1)][j], c = R[i][max(0, j - 1)], d = R[i][min(m - 1, j + 1)], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const l = hypot(nx, ny, nz) || 1, s = ny < 0 ? -1 : 1; nx *= s / l; ny *= s / l; nz *= s / l;
const t = 226 + 26 * (HS(i, j) - .5) + (K[j][1] > .85 ? 10 : 0); Y.v(p[0], p[1], p[2], nx, ny, nz, 0, 0, [t, t * .985, t * .95, clamp(.12 + K[j][2] * .75 + (HS(floor(i / 3), j >> 1, sd) - .5) * .7, 0, 1) * 255], [250, 0, K[j][1] < .1 ? 165 : 215 + 40 * K[j][1], 0], [30, 0, max(0, K[j][1]) * 60, 0]);
}
for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = b0 + i * m + j; Y.d(a, a + 1, a + m + 1, a + m); } // seen from above counter-clockwise is checked below
{ const p = R[0][0], q_ = R[0][1], r = R[1] ? R[1][1] : R[0][1]; const y = (q_[2] - p[2]) * (r[0] - p[0]) - (q_[0] - p[0]) * (r[2] - p[2]); if (y < 0) for (let i = Y.m - (R.length - 1) * (m - 1) * 6; i < Y.m; i += 3) { const t = Y.I[i]; Y.I[i] = Y.I[i + 1]; Y.I[i + 1] = t; } }
if (ot && !lod) for (let i = 0; i < R.length * 2.4; i++) { const a = R[floor(HS(i, sd, 11) * R.length)], j = HS(i, sd, 12) < .45 ? [1, 2, m - 2, m - 3][floor(HS(i, sd, 13) * 4)] : 5 + floor(HS(i, sd, 14) * (m - 10)), p = a[j]; cim(ot, p[0], p[1] - .04, p[2], .22 + HS(i, 15) * .34, i + sd * 57); }
return R;
}
function cim(X, x, y, z, h, sd) {
const t = HS(sd, 21) > .76 ? 'cali' : 'ot', k = .75 + HS(sd, 22) * .4, a0 = HS(sd, 23) * PI, w = h * (.55 + HS(sd, 24) * .3), cc = [225 * k, 225 * k, 205 * k, 0]; for (let e = 0; e < 2; e++) { const a = a0 + e * PI / 2 + .2, c = cos(a) * w, s = sin(a) * w, b = X.n; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const q = kuv(t, u * .5 + .5, 1 - v); X.v(x + c * u, y + h * v, z + s * u, -s / w * .35, .85, c / w * .35, q[0], q[1], cc, [150, 0, v ? 255 : 120, 0], [1, 0, 0, v ? 34 * h : 0]); } X.d(b, b + 1, b + 2, b + 3); }
}
function ag(Y, X, lod, Zf, F, D, o = {}) {
const [x0, x1, z0, z1] = o.kutu, dus = o.dus === undefined ? .7 : o.dus, n = max(2, round((x1 - x0) / (lod ? 2.6 : 1.15))), m = max(2, round((z1 - z0) / (lod ? 2.6 : 1.15))), dun = (x, z) => [F.x + F.c * x - F.s * z, F.z + F.s * x + F.c * z];
const yuk = (x, z) => { let h = 0; for (const d of D) { const r = hypot(x - d[0], z - d[1]); h = max(h, d[2] - r * (o.egim || .34) + .22 * min(1, r * .7)); } const kx = min(x - x0, x1 - x), kz1 = z1 - z, kz0 = z - z0; let k = min((o.acik || '').includes('r') ? x - x0 : kx, kz1) / 2.1; if (!(o.acik || '').includes('o')) k = min(k, kz0 / 2.1); const r = clamp(k, 0, 1), y0 = dus + .35 * sin(x * 1.3 + z * 1.7); return lerp(y0, max(h, y0), r * (1.5 - .5 * r)) + (lod ? 0 : .10 * (HS(x * 7.1, z * 5.3) - .5)); };
const b = X.n, P = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, j / m), w = dun(x, z); P.push([w[0], Zf(w[0], w[1]) + yuk(x, z), w[1], x, z]); }
const su = [], ku = HS(x0, z1) * 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j, p = P[k], a = i ? P[k - m - 1] : null, e = j ? P[k - 1] : null; su.push([a ? su[k - m - 1][0] + hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) : ku, e ? su[k - 1][1] + hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) : ku]); }
for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const at = (a, e) => P[clamp(a, 0, n) * (m + 1) + clamp(e, 0, m)], p = at(i, j), a = at(i - 1, j), c = at(i + 1, j), d = at(i, j - 1), e = at(i, j + 1); let nx = (e[1] - d[1]) * (c[2] - a[2]) - (e[2] - d[2]) * (c[1] - a[1]), ny = (e[2] - d[2]) * (c[0] - a[0]) - (e[0] - d[0]) * (c[2] - a[2]), nz = (e[0] - d[0]) * (c[1] - a[1]) - (e[1] - d[1]) * (c[0] - a[0]); const l = (hypot(nx, ny, nz) || 1) * (ny < 0 ? -1 : 1), w = su[i * (m + 1) + j], q = [w[0] / 27.2, w[1] / 27.2], t = o.renk || [235, 235, 225]; X.v(p[0], p[1], p[2], nx / l, ny / l, nz / l, q[0], q[1], [t[0], t[1], t[2], 0], [200, 0, 235, 0], [0, 0, 0, i && j && i < n && j < m ? 38 : 22]); }
for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j; X.d(a, a + 1, a + m + 2, a + m + 1); }
for (const d of D) { if (d[3]) continue; /* lies on the roof of the vehicle */ const w = dun(d[0], d[1]), y = Zf(w[0], w[1]); boru(Y, [[w[0], y - .1, w[1]], [w[0], y + yuk(d[0], d[1]) + .05, w[1]]], .045, lod ? 3 : 6, [122, 98, 64, 0]); }
if (!lod) { const K = []; for (let i = 0; i <= 4; i++) { K.push([lerp(x0, x1, i / 4), z1, 0, 1]); if (!(o.acik || '').includes('o')) K.push([lerp(x0, x1, i / 4), z0, 0, -1]); if (i && i < 4) { K.push([x0, lerp(z0, z1, i / 4), -1, 0]); if (!(o.acik || '').includes('r')) K.push([x1, lerp(z0, z1, i / 4), 1, 0]); } } for (const k of K) { const a = dun(k[0], k[1]), e = dun(k[0] + k[2] * 1.5, k[1] + k[3] * 1.5); boru(Y, [[a[0], Zf(a[0], a[1]) + yuk(k[0], k[1]), a[1]], [e[0], Zf(e[0], e[1]) + .03, e[1]]], .012, 3, [150, 134, 96, 0]); boru(Y, [[e[0], Zf(e[0], e[1]) - .1, e[1]], [e[0] + k[2] * .05, Zf(e[0], e[1]) + .24, e[1]]], .022, 4, [122, 98, 64, 0]); } }
}
function boru(Y, P, r, n, col, m = [225, 0, 220, 0], kd = [0, 0, 40, 0]) {
const b = Y.n, uv = ARAC.K.uvOf('bos', .5, .5); P.forEach((p, i) => { const a = P[max(0, i - 1)], c = P[min(P.length - 1, i + 1)]; let dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2]; const l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let ux = abs(dy) > .8 ? 1 : 0, uy = abs(dy) > .8 ? 0 : 1, uz = 0; let vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux; const w = hypot(vx, vy, vz) || 1; vx /= w; vy /= w; vz /= w; ux = vy * dz - vz * dy; uy = vz * dx - vx * dz; uz = vx * dy - vy * dx; for (let j = 0; j < n; j++) { const t = j / n * TAU, e = cos(t), f = sin(t), nx = ux * e + vx * f, ny = uy * e + vy * f, nz = uz * e + vz * f; Y.v(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz, uv[0], uv[1], col, m, kd); } });
for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const a = b + i * n + j, e = b + i * n + (j + 1) % n; Y.d(a, e, e + n, a + n); }
}
function kablo(Y, lod, Zf, P, n, sd) { if (lod) return; const W = yumusat(P, 1); for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * .11, L = []; let u = 0; for (let i = 0; i < W.length; i++) { const a = W[max(0, i - 1)], b = W[min(W.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = o + .16 * sin(i * .9 + sd + k * 1.7) * (.4 + HS(k, sd)); const x = W[i][0] - (b[1] - a[1]) / l * w, z = W[i][1] + (b[0] - a[0]) / l * w; L.push([x, Zf(x, z) + .035, z]); u += l; } boru(Y, L, k === 1 ? .026 : .018, 4, k === 2 ? [176, 84, 30, 0] : [44, 45, 36, 0], [215, 0, 210, 0]); } }
function yumusat(P, st) { let W = P.map(p => [p[0], p[1]]); for (let r = 0; r < 3; r++) { const o = [W[0]]; for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1]; if (i) o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < W.length - 2) o.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(W[W.length - 1]); W = o; } const R = [W[0]]; let k = st; for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); while (k <= l) { R.push([lerp(a[0], b[0], k / l), lerp(a[1], b[1], k / l)]); k += st; } k -= l; } const s = W[W.length - 1], e = R[R.length - 1]; if (hypot(s[0] - e[0], s[1] - e[1]) > st * .3) R.push(s); return R; }
function tel(X, Y, lod, Zf, P) { const W = yumusat(P, 3.1); for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, ya = Zf(a[0], a[1]), yb = Zf(b[0], b[1]); for (const o of lod ? [0] : [-1, 1]) { const e = X.n; for (const [p, y, u] of [[a, ya, 0], [b, yb, 1]]) for (const v of [0, 1]) { const w = o * (v ? -.24 : .24), q = kuv('tel', u, 1 - v); X.v(p[0] + nx * w, y + v * .92 - .04, p[1] + nz * w, nx * o * .6, .7, nz * o * .6, q[0], q[1], [132, 129, 120, 0], [150, 0, 255, 0], [1, 0, 0, 0]); } X.d(e, e + 2, e + 3, e + 1); } if (!lod && i % 2 === 0) boru(Y, [[a[0], ya - .1, a[1]], [a[0], ya + 1.15, a[1]]], .022, 4, [92, 84, 70, 0]); } }
const zv = (G, Zf, x, z, u, w, c) => G.v(x, Zf(x, z) + .035, z, 0, 1, 0, u, w, c.map(v => v * 255), [0, 0, 0, 0], GRI);
function yama(G, Zf, F, rx, rz, cak, koyu, al, sd) {
const n = 26, H = [0, .4, .66, .84, 1], A = [1, 1, .95, .62, 0], b = G.n; H.forEach((h, k) => { for (let j = 0; j < (k ? n : 1); j++) { const a = j / n * TAU, w = 1 + (HS(j, sd) - .5) * .20 * h, sq = pow(pow(abs(cos(a)), 3) + pow(abs(sin(a)), 3), -1 / 3), x = cos(a) * sq * h * w * rx, z = sin(a) * sq * h * w * rz; zv(G, Zf, F.x + F.c * x - F.s * z, F.z + F.s * x + F.c * z, 0, 0, [cak * (1 - .4 * h * h), 0, koyu * (1 - h), al * A[k]]); } });
for (let j = 0; j < n; j++) { const e = (j + 1) % n; G.f(b, b + 1 + e, b + 1 + j); for (let k = 0; k < 3; k++) { const o = b + 1 + k * n; G.d(o + j, o + e, o + n + e, o + n + j); } }
}
function golgelik(G, Zf, F, rx, rz, kd, al) { const n = kd > 1 ? 20 : 12, H = kd > 1 ? [0, .3, .6, .85, 1] : [0, .62, 1], A = kd > 1 ? [1, 1, 1, .6, 0] : [1, .9, 0], b = G.n, y0 = kd > 1 ? -.02 : .01; H.forEach((h, k) => { for (let j = 0; j < (k ? n : 1); j++) { const a = j / n * TAU, sq = kd > 1 ? 1 : pow(pow(abs(cos(a)), 4) + pow(abs(sin(a)), 4), -.25), x = cos(a) * sq * h * rx, z = sin(a) * sq * h * rz, p = ver(F, x, z); G.v(p[0], Zf(p[0], p[1]) + .035 + y0, p[1], 0, 1, 0, 0, 0, [0, 0, 0, al * A[k] * 255], [0, 0, 0, 0], [kd, 0, 0, 0]); } });
for (let j = 0; j < n; j++) { const e = (j + 1) % n; G.f(b, b + 1 + e, b + 1 + j); for (let k = 0; k < H.length - 2; k++) { const o = b + 1 + k * n; G.d(o + j, o + e, o + n + e, o + n + j); } } }
function toprak(x, z) {
const r = clamp((GEO.road(x, z) - 4.2) / 1.6, 0, 1); if (r <= 0) return 0;
return typeof WORLD !== 'undefined' && WORLD.sokak ? min(r, clamp((WORLD.sokak(x, z) + 1) / 1.4, 0, 1)) : r;
}
function yol(G, Zf, P, w, cak, iz, al, uc0 = 1, uc1 = 1, yer = null) {
const W = yumusat(P, 1.7), L = W.length, K = [-1, -.62, -.3, 0, .3, .62, 1], AL = [0, .85, 1, .92, 1, .85, 0], b = G.n; W.forEach((p, i) => { const a = W[max(0, i - 1)], c = W[min(L - 1, i + 1)], l = hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, e = min(1, uc0 ? 1 : (i + .0) / 5, uc1 ? 1 : (L - 1 - i) / 5); K.forEach((k, j) => { const o = k * w / 2; zv(G, Zf, p[0] + nx * o, p[1] + nz * o, o, i * 1.7 / .46, [cak * (j === 3 ? .8 : 1), iz, 0, al * AL[j] * e * (yer && j && j < 6 ? yer(p[0] + nx * o, p[1] + nz * o) : 1)]); }); });
for (let i = 0; i < L - 1; i++) for (let j = 0; j < 6; j++) { const a = b + i * 7 + j; G.d(a, a + 1, a + 8, a + 7); }
}
const GN = 96, GH = 2.5, GO = GN * GH / 2;
class Izgara {
constructor() { this.d = new Uint8Array(GN * GN); /* 0 free, 1 close to something, 2 closed */ this.k = new Uint8Array(GN * GN); }
i(x, z) { const a = floor((x + GO) / GH), b = floor((z + GO) / GH); return a < 0 || b < 0 || a >= GN || b >= GN ? -1 : b * GN + a; }
boya(x, z, r, v) { const n = Math.ceil(r / GH); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const X = x + a * GH, Z = z + b * GH, i = this.i(X, Z); if (i < 0) continue; const cx = ((i % GN) + .5) * GH - GO, cz = (floor(i / GN) + .5) * GH - GO; if (hypot(cx - x, cz - z) <= r + .4) this.d[i] = v ? max(this.d[i], v) : 0; } }
kutu(F, x0, x1, z0, z1, v) { for (let x = x0; x <= x1 + .01; x += GH * .6) for (let z = z0; z <= z1 + .01; z += GH * .6) { const i = this.i(F.x + F.c * x - F.s * z, F.z + F.s * x + F.c * z); if (i >= 0) this.d[i] = v ? max(this.d[i], v) : 0; } }
bos(x, z, r) { const n = Math.ceil(r / GH); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { if (a * a + b * b > n * n + 1) continue; const i = this.i(x + a * GH, z + b * GH); if (i < 0 || this.d[i] > 1) return false; } return true; }
yol(x0, z0, x1, z1, tut) {
const s = this.i(x0, z0), e = this.i(x1, z1); if (s < 0 || e < 0) return [[x0, z0], [x1, z1]]; const g = this.g || (this.g = new Float32Array(GN * GN)), o = this.o || (this.o = new Int32Array(GN * GN)), H = []; g.fill(1e9); o.fill(-1); g[s] = 0; const ex = e % GN, ez = floor(e / GN);
const it = (i, f) => { H.push([f, i]); let c = H.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (H[p][0] <= H[c][0]) break; const t = H[p]; H[p] = H[c]; H[c] = t; c = p; } }, al = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let c = 0; for (; ;) { let k = c * 2 + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1][0] < H[k][0]) k++; if (H[c][0] <= H[k][0]) break; const t = H[k]; H[k] = H[c]; H[c] = t; c = k; } } return r; };
it(s, 0); let n = 0; while (H.length && n++ < 6000) { const [, i] = al(); if (i === e) break; const x = i % GN, z = floor(i / GN); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= GN || Z >= GN) continue; const j = Z * GN + X, D = this.d[j]; if (D > 1 && j !== e && this.d[i] < 2) continue; const c = g[i] + hypot(a, b) * (1 + D * 2.2) * (this.k[j] ? .55 : 1); if (c < g[j]) { g[j] = c; o[j] = i; it(j, c + hypot(X - ex, Z - ez) * .55); } } }
if (o[e] < 0) return [[x0, z0], [x1, z1]]; const P = []; for (let i = e; i >= 0; i = o[i]) { P.push([((i % GN) + .5) * GH - GO, (floor(i / GN) + .5) * GH - GO]); if (tut) this.k[i] = 1; } P.reverse(); P[0] = [x0, z0]; P[P.length - 1] = [x1, z1];
const R = [P[0]]; let a = 0; while (a < P.length - 1) { let b = min(P.length - 1, a + (tut ? 5 : 14)); while (b > a + 1 && !this.gor(P[a], P[b])) b--; R.push(P[b]); a = b; } return R;
}
gor(a, b) { const l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.2); for (let i = 1; i < n; i++) { const j = this.i(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)); if (j < 0 || this.d[j] > 0) return false; } return true; }
}
const cer = (x, z, h) => ({ x, z, h, c: cos(h * D2R), s: sin(h * D2R) }), ver = (F, x, z) => [F.x + F.c * x - F.s * z, F.z + F.s * x + F.c * z];
const YAL = { korkut: 1.25 };
function planla(s) {
const { U: N, ox, oz } = s, I = s.iz = new Izgara(), Zf = s.Zf, E = s.esya = [], K = s.kablo = [], Y = s.yollar = [], St = s.yer = [], Bk = s.set = [], Tb = s.torba = [], Ag = s.ag = [], Yam = s.yama = [], Is = s.isik = [], Tl = s.tel = [], Tas = s.tas = []; s.kamp = []; const tr = s.tr;
const koy = (ad, F, x, z, h = 0, o = {}) => { const p = ver(F, x, z); E.push(Object.assign({ ad, x: p[0], z: p[1], h: F.h + h }, o)); if (o.r) I.boya(p[0], p[1], o.r, o.yum ? 1 : 2); return p; };
const dur = (F, x, z, h, durus, tip, o = {}) => { const p = ver(F, x, z); St.push(Object.assign({ x: p[0], z: p[1], h: F.h + h, durus, tip }, o)); };
const sokak = typeof WORLD !== 'undefined' && WORLD.sokak && GEO.town(ox, oz) > .04 ? WORLD.sokak : () => 99;
for (let b = 0; b < GN; b += 2) for (let a = 0; a < GN; a += 2) { const x = (a + 1) * GH - GO, z = (b + 1) * GH - GO, X = ox + x, Z = oz + z; if (GEO.h(X, Z) < .8 || GEO.road(X, Z) < 7 || sokak(X, Z) < 1.5) for (const k of [0, 1, GN, GN + 1]) I.d[b * GN + a + k] = 2; }
N.forEach((u, i) => { u.F = cer(u.x, u.z, u.h); u.i = i; });
N.forEach((u, i) => { const L = u.len / 2, w = u.wid / 2, F = u.F, yk = N.some(o => o !== u && hypot(o.x - u.x, o.z - u.z) < 19 + (o.len + u.len) * .12); u.yakin = yk;
if (u.rol === 'rampa') {
const xl = -(w + 2.5), xr = w + 5.4, zr = L + 2.9, zf = -L - .6, H = YAL[u.tip] || (u.len < 9.5 ? 1.45 : 1.75), hw = H * 1.12; Object.assign(u, { xl, xr, zr, zf, H });
if (!yk) { // horseshoe, open at the nose; the right side is wide enough for the crane truck
const P = [[xl - 1.0, zf - 1.6, .04, .5], [xl - 1.2, zf + .6, H * .7, hw * .8], [xl - 1.5, zf + 3.5, H, hw], [xl - 1.5, zr - 2, H * 1.04, hw], [xl - .4, zr + .8, H, hw], [xl + 2.2, zr + 1.6, H * .96, hw], [(xl + xr) / 2, zr + 1.7, H * 1.03, hw], [xr - 2.2, zr + 1.6, H, hw], [xr + .4, zr + .8, H * 1.02, hw], [xr + 1.5, zr - 2, H, hw], [xr + 1.5, .5, H * .95, hw], [xr + 1.3, -2.2, H * .65, hw * .8], [xr + 1.1, -4, .04, .5]].map(p => { const q_ = ver(F, p[0], p[1]); return [q_[0], q_[1], GEO.road(ox + q_[0], oz + q_[1]) < 5 || sokak(ox + q_[0], oz + q_[1]) < .6 ? .04 : p[2], p[3]]; }); /* a gap where a road runs through */
Bk.push({ P, u, sd: i * 7 + 3 }); for (const p of P) if (p[2] > .5) I.boya(p[0], p[1], 2, 2); for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1]; if (a[2] > .5 && b[2] > .5) I.boya((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2, 2); }
const ust = P.map(p => p[2]); Tb.push({ P: [ver(F, xl - 1.5, zf + 4.2), ver(F, xl - 1.5, zf + 9.6)], kat: 2, y: H * .93, u }); Tb.push({ P: [ver(F, xl + 2.6, zr + 1.65), ver(F, xr - 2.6, zr + 1.65)], kat: 2, y: H * .95, u }); void ust;
Tb.push({ P: [ver(F, xl - .2, zf - 2.2), ver(F, xl - 2.8, zf - 2.4), ver(F, xl - 3.6, zf - .4)], kat: 5, y: 0, u }); // look-out by the left end
St.push(Object.assign({ tip: 'nokta', durus: 'nobet', u: i }, (p => ({ x: p[0], z: p[1], h: u.h }))(ver(F, xl - 1.6, zf - 1.0))));
} else { Tb.push({ P: [ver(F, xl, zf + 3), ver(F, xl, zr - 1), ver(F, xl + 1.6, zr), ver(F, xr - 4, zr)], kat: 6, y: 0, u }); I.kutu(F, xl - .5, xl + .5, zf + 3, zr, 2); I.kutu(F, xl, xr - 4, zr - .5, zr + .5, 2); }
Yam.push({ F, x: (xl + xr) / 2, z: (zf + zr) / 2 - 1.5, rx: (xr - xl) / 2 + 2.2, rz: (zr - zf) / 2 + 4.5, c: .92, k: 0, a: 1 }); Yam.push({ F, x: 0, z: L * .3, rx: w + .8, rz: L * .7, c: .5, k: .85, a: .9 });
I.kutu(F, -w - .3, w + .3, -L - .3, L + .3, 2); u.cik = ver(F, 0, -L - 7);
koy('mv_iskele', F, xl + 1.15, u.len < 9.5 ? -2.9 : .6, 10, { r: 1 }); koy('mv_dagitim', F, xl + .9, zr - 1.0, 90, { r: .8 }); if (i < 2) koy('mv_kovan', F, xr - 1.5, L - 2.6, 0, { r: 2.4 }); else koy('sandik', F, xr - 2.1, L - .8, 20, { r: 1.6 });
koy('mv_yangin', F, xl + 2.6, zr - .9, 0, { r: 1.0 }); if (!tr && s.odunc && i === 0) koy('mv_t_misafir', F, xr + 2.9, -L - 3.6, 14, { r: .6 }); else if (!tr) { koy(/top|lazer|kisa/.test(s.sinif) ? 'mv_t_atis' : 'mv_t_rampa', F, xr + 2.6, -L - 3.4, 24, { r: .5 }); } if (i === 0) koy('kablo_makara', F, xl - 6, 2, 30, { r: 1.5 });
const isz = L * .55 + 1.7, il = ver(F, xl + .8, isz); if (i < 3) { koy('mv_isik', F, xl + .95, isz, -20, { r: .8 }); Is.push({ x: il[0], z: il[1], y: 4.4, k: 1.0, r: 1, g: .80, b: .54, dir: 1 }); const on_ = ver(F, 0, -L - 5.2); if (i < 2) Is.push({ x: on_[0], z: on_[1], y: 3.2, k: 1.2, r: 1, g: .93, b: .80, far: 1 }); }
dur(F, -w - .95, -L * .25, 90, 'calis', 'is', { u: i }); dur(F, w + 1.0, L * .35, -90, 'calis', 'is', { u: i }); dur(F, w + 2.5, -L * .5, -80, 'dur', 'is', { u: i }); dur(F, -w - 1.2, L * .55, 60, 'diz', 'is', { u: i }); dur(F, 1.9, -L - 3.4, 172, 'el', 'is', { u: i, ko: 1 });
dur(F, -w - 1.7, zr - 1.6, 200, 'siper', 'siper', { u: i }); dur(F, w + 1.8, zr - 1.3, 170, 'siper', 'siper', { u: i }); dur(F, w + 3.4, zr - 1.5, 185, 'siper', 'siper', { u: i }); dur(F, xl - 4.4, zf + 1.6, 100, 'siper', 'siper', { u: i });
} else if (u.rol === 'omuz') { // a ring of bags in a shallow pit, half a net
const R = 2.5, P = []; for (let a = -140; a <= 140; a += 28) P.push(ver(F, sin(a * D2R) * R, cos(a * D2R) * R)); Tb.push({ P, kat: 6, y: 0, u }); Yam.push({ F, x: 0, z: 0, rx: 5.5, rz: 6, c: .15, k: .1, a: 1 }); I.boya(u.x, u.z, 1, 2); u.cik = ver(F, 0, -6); koy('sandik', F, 1.4, 3.9, 15, { r: 1.6 }); koy('mv_t_yon', F, -3.6, 2.8, 0, { r: .4 }); dur(F, 1.0, 1.1, 10, 'durbun', 'is', { u: i, ko: 1 }); dur(F, -1.2, 1.2, 0, 'diz', 'is', { u: i }); dur(F, 0, 1.7, 0, 'siper', 'siper', { u: i }); Ag.push({ F, kutu: [-3.6, 3.6, 1.2, 6.6], D: [[-2.4, 2.2, 2.6], [2.4, 2.2, 2.6], [0, 4.4, 2.9]], dus: 1.3, acik: 'o' });
} else if (u.rol === 'kkm') {
Yam.push({ F, x: 1.5, z: 0, rx: w + 9, rz: L + 6, c: .75, k: 0, a: 1 }); I.kutu(F, -w - .3, w + .3, -L - .3, L + .3, 2); u.cik = ver(F, 0, -L - 7);
const D = []; for (const x of [-w - 1.7, 0, w + 3.2]) for (const z of [-L + .4, L * .1, L + .9]) D.push([x, z, (x ? 3.9 : 4.7) + HS(x, z) * .3, x ? 0 : 1]); Ag.push({ F, kutu: [-w - 3.8, w + 5.4, -L - 1.6, L + 3.4], D, dus: 1.0, acik: 'or' });
const hx = -w - 5.2; Tb.push({ P: [ver(F, hx, -L - .5), ver(F, hx, L + 2.6), ver(F, hx + 1.8, L + 5), ver(F, w + 3, L + 5)], kat: 7, y: 0, u }); I.kutu(F, hx - .5, hx + .5, -L, L + 3, 2); I.kutu(F, hx, w + 3, L + 4.6, L + 5.4, 2);
koy('konsol_masa', F, w + 2.4, .8, -90, { r: 1.0 }); koy('mv_harita', F, w + 2.6, -2.2, -96, { r: 1.2 }); koy('sandik', F, -w - 2.4, L - .6, 80, { r: 1.7 }); koy('mv_dagitim', F, -w - 1.6, -L + 1.2, 90, { r: .7 });
koy('jenerator', F, -w - 3.2, L + 7.8, 95, { r: 2.2, kur: 1 }); koy('mv_bidonlar', F, -w + .4, L + 8.4, 10, { r: 1.6 }); koy('jip', F, w + 8.4, L - 1, 200, { r: 2.5 }); if (!tr) koy('mv_t_isik', F, w + 4.6, -L - 2.4, -14, { r: .5 });
{ const p = ver(F, w + 2.2, -.2); Is.push({ x: p[0], z: p[1], y: 3.2, k: .7, r: 1, g: .72, b: .40, ko: 1 }); } K.push({ P: [ver(F, -w - 3.2, L + 6.4), ver(F, -w - 1.5, L + 3.8), ver(F, -w - 1.2, 0), ver(F, -w - 1.6, -L + 1.2)], n: 3 }); u.guc = ver(F, -w - 3.2, L + 6.2);
dur(F, w + 2.4 + .62, .8, -90, 'konsol', 'konsol', { u: i, ko: 1 }); dur(F, w + 3.7, -2.5, -90, 'calis', 'is', { u: i, ko: 1 }); dur(F, w + 1.6, -3.2, 110, 'telefon', 'is', { u: i, ko: 1 }); dur(F, -w - 2.4, L + 6.2, 180, 'calis', 'is', { u: i }); dur(F, w + 1.8, L + 3.4, 180, 'siper', 'siper', { u: i }); dur(F, w + .4, L + 3.6, 190, 'siper', 'siper', { u: i }); s.kkm = u; s.kamp.push({ x: u.x, z: u.z, tip: 'komuta' });
} else { // radar: low bank, it must see
const xl = -w - 2.6, xr = w + 2.6, zr = L + 2.6, zf = -L; u.xl = xl; u.xr = xr; u.zr = zr; Yam.push({ F, x: 0, z: 0, rx: w + 5.5, rz: L + 5, c: .85, k: 0, a: 1 }); I.kutu(F, -w - .3, w + .3, -L - .3, L + .3, 2); u.cik = ver(F, 0, -L - 7);
if (!yk) { const P = [[xl - .8, zf - 1, .04, .5], [xl - 1, zf + 1.2, .9, 1.3], [xl - 1.1, zr - 1.4, 1.15, 1.4], [xl + .8, zr + 1, 1.15, 1.4], [xr - .8, zr + 1, 1.2, 1.4], [xr + 1.1, zr - 1.4, 1.15, 1.4], [xr + 1, zf + 1.2, .9, 1.3], [xr + .8, zf - 1, .04, .5]].map(p => { const q_ = ver(F, p[0], p[1]); return [q_[0], q_[1], GEO.road(ox + q_[0], oz + q_[1]) < 5 || sokak(ox + q_[0], oz + q_[1]) < .6 ? .04 : p[2], p[3]]; }); /* a gap where a road runs through */ Bk.push({ P, u, sd: i * 7 + 5 }); for (let k = 0; k < P.length - 1; k++) for (const t of [0, .5]) I.boya(lerp(P[k][0], P[k + 1][0], t), lerp(P[k][1], P[k + 1][1], t), 1.2, 2); Tb.push({ P: [ver(F, xl - 1.1, zf + 2), ver(F, xl - 1.1, zf + 6)], kat: 2, y: 1.0, u }); }
koy('jenerator', F, xl + .2, zr + 4.6, 80, { r: 2, kur: 1 }); koy('mv_bidonlar', F, xl + 3.4, zr + 5.0, -8, { r: 1.5 }); K.push({ P: [ver(F, xl + .6, zr + 3.4), ver(F, xl - 3.2, zr + 1), ver(F, xl - 3, zf - 1.6), ver(F, -w - .4, -L + 2)], n: 2 }); dur(F, w + 1.1, 0, -90, 'calis', 'is', { u: i }); dur(F, xl + 1.4, zr + 3.2, 170, 'diz', 'is', { u: i }); dur(F, w + 1.6, L + 1.2, 200, 'siper', 'siper', { u: i }); if (i < 3) koy('mv_dagitim', F, xr - .9, zf + 1.2, -90, { r: .6 });
} });
if (s.sahte) { s.kapi = null;
const u = N[0]; if (!s.B && u && u.xl !== undefined) {
const F = u.F, km = 'kamyon_' + ({ TR: 'tr', US: 'us', RU: 'ru', CN: 'cn' }[s.ulke] || 'ru');
const yan = [-1, 1].find(k => { const p = ver(F, k < 0 ? u.xl - 10 : u.xr + 10, 2); return I.bos(p[0], p[1], 6); });
if (yan) {
const mx = yan < 0 ? u.xl - 10 : u.xr + 10, x0 = mx - 5, x1 = mx + 5;
Yam.push({ F, x: mx, z: 1, rx: 7.5, rz: 9, c: .4, k: .15, a: 1 });
koy(km, F, mx - 1.6, 2, 2, { r: 3, buyuk: 1 }); koy('mv_bidonlar', F, mx + 2.6, 4.6, 8, { r: 1.5 }); koy('sandik', F, mx + 2.5, .4, 80, { r: 1.7 });
Ag.push({ F, kutu: [x0, x1, -4.6, 8.6], D: [[mx - 3.7, -2.4, 4.0], [mx + .9, -2.4, 4.4], [mx + 3.8, -2.4, 3.7], [mx - 3.7, 6.4, 3.8], [mx + .9, 6.4, 4.3], [mx + 3.8, 6.4, 3.6]], dus: .8, acik: 'o' });
dur(F, mx + 2.4, -2.2, 200, 'dur', 'is', {}); dur(F, mx + 1.1, 2.6, 90, 'calis', 'is', {});
}
const c = ver(F, (u.xl + u.xr) / 2 - 2, u.zr + 11); if (I.bos(c[0], c[1], 6)) koy('cadir', F, (u.xl + u.xr) / 2 - 2, u.zr + 11, 88, { r: 4.6 });
}
yolla(s); return; }
const onde = (x, z) => { let k = 0; for (const u of N) { if (u.rol === 'kkm') continue; const d = hypot(x - u.x, z - u.z), a = abs(wrap180(atan2(x - u.x, -(z - u.z)) * R2D - u.h)); if (a < 80 && d < 46) k = max(k, (46 - d) * 1.1 * S1(80, 50, a)); } return k; };
const u0 = N.find(u => u.rol === 'rampa') || N[0]; let en = null; for (let r = 24; r <= 58; r += 5) for (let a = 0; a < 360; a += 20) { const x = u0.x + sin(a * D2R) * r, z = u0.z - cos(a * D2R) * r; if (abs(x) > GO - 18 || abs(z) > GO - 18 || !I.bos(x, z, 13.5)) continue; const y = Zf(x, z), eg = abs(Zf(x + 9, z) - y) + abs(Zf(x, z + 9) - y) + abs(Zf(x - 9, z) - y) + abs(Zf(x, z - 9) - y), d = abs(wrap180(a - u0.h - 180)), p = onde(x, z) + r * .5 + eg * 3 + d * .10 + (GEO.town(ox + x, oz + z) > .15 ? min(...N.map(u => hypot(u.x - x, u.z - z))) * .8 : 0); if (!en || p < en.p) en = { p, x, z }; }
if (en) {
const F = cer(en.x, en.z, u0.h + (HS(en.x) - .5) * 14); s.A = F; s.kamp.push({ x: en.x, z: en.z, tip: 'yasam' }); Yam.push({ F, x: 0, z: 0, rx: 15, rz: 11.5, c: .34, k: 0, a: 1 });
koy('cadir', F, -8.6, 4.2, 4, { r: 4.4 }); koy('cadir', F, -.6, 5.0, -3, { r: 4.4 }); if (!tr) { koy('mv_cay', F, -4.4, -3.6, 8, { r: 1.1, yum: 1 }); koy('mv_gonder', F, 3.2, -7.4, 0, { r: .6 }); s.bayrak = ver(F, 3.2, -7.4); koy('mv_t_yon', F, -10.4, -5.4, 20, { r: .4 }); koy('mv_kopek', F, 6.4, -3.4, 60, {}); }
koy('mv_mutfak', F, 9.6, .8, -90, { r: 2.6 }); koy('mv_su', F, 11.6, 6.6, 160, { r: 1.8 }); koy('sandik', F, 5.4, 7.2, 30, { r: 1.6 }); { const p = ver(F, 10.65, .25); s.duman = [p[0], 3.05, p[1]]; }
Ag.push({ F, kutu: [5.8, 13.8, -3.4, 4.6], D: [[7.4, -2.2, 3.5], [12.2, -2.2, 3.4], [7.4, 3.2, 3.6], [12.2, 3.2, 3.5], [9.8, -2.3, 4.1]], dus: 2.0, acik: 'o', egim: .22 }); s.ip = [ver(F, -13.2, -1.5), ver(F, -13.4, 5.5)];
for (let i = 0; i < 25; i++) { const x = -13.5 + i * 1.12; if (abs(x + 1.6) < 1.5) continue; Tas.push(ver(F, x, -9.6 + .25 * sin(i))); } for (let i = 0; i < 6; i++) for (const e of [-3.1, -.1]) Tas.push(ver(F, e, -8.6 + i * 1.15));
{ const p = ver(F, -4.2, -2.6); Is.push({ x: p[0], z: p[1], y: 2.5, k: .55, r: 1, g: .66, b: .34, ko: 1 }); const w = ver(F, 9.4, -.8); Is.push({ x: w[0], z: w[1], y: 2.9, k: .6, r: 1, g: .70, b: .40, ko: 1 }); }
dur(F, -4.55, -4.55, 172, 'cay', 'cay', {}); dur(F, -3.95, -4.6, 184, 'cay2', 'cay', {}); dur(F, -4.5, -2.62, 2, 'cay', 'cay', {}); dur(F, -3.9, -2.66, -8, 'cay2', 'cay', {}); dur(F, 7.1, .3, 90, 'calis', 'asci', {}); dur(F, 7.0, 2.2, 95, 'calis', 'is', { kmp: 1 }); dur(F, 11.4, 4.6, 185, 'calis', 'is', { kmp: 1 }); dur(F, -12.2, 2, -90, 'as', 'is', { kmp: 1 }); dur(F, 5.4, 5.6, 200, 'tut', 'tasi', {}); dur(F, -.6, -1.6, 180, 'el', 'is', { kmp: 1 }); s.camp1 = [ver(F, -1.6, -11)];
}
{ const m = s.kkm || u0; let e2 = null; for (let r = 18; r <= 60; r += 5) for (let a = 0; a < 360; a += 24) { const x = m.x + sin(a * D2R) * r, z = m.z - cos(a * D2R) * r; if (abs(x) > GO - 14 || abs(z) > GO - 14 || !I.bos(x, z, 9) || en && hypot(x - en.x, z - en.z) < 25) continue; const p = onde(x, z) + r + abs(Zf(x + 6, z) - Zf(x - 6, z)) * 4 + abs(Zf(x, z + 6) - Zf(x, z - 6)) * 4 + (GEO.town(ox + x, oz + z) > .15 ? r * .5 : 0); if (!e2 || p < e2.p) e2 = { p, x, z }; }
if (e2) { const F = cer(e2.x, e2.z, m.h + 90 * floor(HS(e2.x, e2.z) * 4)); s.kamp.push({ x: e2.x, z: e2.z, tip: 'arac' }); const km = 'kamyon_' + ({ TR: 'tr', US: 'us', RU: 'ru', CN: 'cn' }[s.ulke] || 'tr'); Yam.push({ F, x: 0, z: 0, rx: 10, rz: 9, c: .7, k: 0, a: 1 }); Yam.push({ F, x: -3, z: 0, rx: 3, rz: 4, c: .4, k: .7, a: .8 }); koy(km, F, -3.4, .6, 2, { r: 3, buyuk: 1 }); koy(km, F, 1.2, -.4, -3, { r: 3, buyuk: 1 }); koy('jip', F, 5.6, 1.2, 8, { r: 2.2 }); koy('mv_bidonlar', F, 5.4, -4, 20, { r: 1.4 }); if (!tr) koy('mv_t_sigara', F, 7.2, -5, -10, { r: .4 }); Ag.push({ F, kutu: [-6.6, 3.2, -1.2, 6.6], D: [[-5.2, .4, 3.8], [-1.2, .4, 4.1], [2.4, .4, 3.8], [-5.2, 4.8, 3.7], [-1.2, 4.8, 4.0], [2.4, 4.8, 3.7]], dus: .9, acik: 'o' }); dur(F, -1.1, -3.2, 160, 'calis', 'is', {}); s.B2 = F; F.cik = ver(F, 0, -9); } }
{ let k = null; for (let a = 0; a < 360; a += 15) { const d = [sin(a * D2R), -cos(a * D2R)]; let R = 0; for (const u of N) R = max(R, (u.x * d[0] + u.z * d[1]) + 17); if (en) R = max(R, en.x * d[0] + en.z * d[1] + 17); R = min(R, GO - 14); const x = d[0] * R, z = d[1] * R; if (!I.bos(x, z, 5) || GEO.h(ox + x, oz + z) < 1) continue; const p = GEO.road(ox + x, oz + z) + R * .4 + hypot(x - u0.x, z - u0.z) * .5; if (!k || p < k.p) k = { p, x, z, a }; }
if (k) { const F = cer(k.x, k.z, k.a); s.kapi = F; s.kamp.push({ x: k.x, z: k.z, tip: 'kapi' }); if (!tr) { koy('mv_kulube', F, -4.7, .1, 0, { r: 1 }); koy('mv_bariyer', F, -2.6, 0, 0, { r: .6 }); koy('mv_t_dur', F, 4.4, -2, 0, { r: .5 }); if (s.odunc) koy('mv_t_misafir', F, 7.0, -2.6, -8, { r: .6 }); } Tb.push({ P: [ver(F, 4.2, -.8), ver(F, 6.6, -.8), ver(F, 7.2, .8)], kat: 5, y: 0, u: null }); dur(F, -2.4, -1.0, 0, 'nobet', 'kapi', {}); dur(F, 5.4, .5, 0, 'nobet', 'kapi', {}); { const p = ver(F, -3.4, -1.2); Is.push({ x: p[0], z: p[1], y: 3.0, k: .5, r: 1, g: .74, b: .45, ko: 1 }); } Tl.push([ver(F, -5.9, .4), ver(F, -14, 1.4), ver(F, -23, 4.5)]); Tl.push([ver(F, 7.6, .8), ver(F, 16, 1.6), ver(F, 25, 5)]); } }
yolla(s);
if (s.kkm) for (const u of N) if (u !== s.kkm && u.rol === 'rampa') { const a = s.kkm.guc, b = u.yakin ? ver(u.F, -u.wid / 2 - 1, -u.len / 2) : ver(u.F, u.xl - 3.6, u.zf - 3.4), P = I.yol(a[0], a[1], b[0], b[1]); P.push(ver(u.F, u.xl + .8, u.zf + 1.2), ver(u.F, u.xl + .9, 1), ver(u.F, u.xl + .9, u.zr - 1.6)); K.push({ P, n: 2 }); }
}
function yolla(s) {
const I = s.iz, Y = s.yollar, k = s.kapi ? [s.kapi.x + 0, s.kapi.z] : null, H = k || (s.U[0].cik), L = s.U.filter(u => u.cik).sort((a, b) => hypot(a.cik[0] - H[0], a.cik[1] - H[1]) - hypot(b.cik[0] - H[0], b.cik[1] - H[1])); if (k) { const F = s.kapi; Y.push({ P: [ver(F, 0, 6), [F.x, F.z], ver(F, 0, -9), ver(F, 1, -20)], w: 4.4, c: .45, iz: 1, a: .95, u1: 0 }); }
for (const u of L) { const F = u.F, b = ver(F, 0, u.len / 2 - .5), m = ver(F, 0, -u.len / 2 - 1), P = u.rol === 'omuz' ? [] : [b, [u.x, u.z], m]; if (k || u !== s.U[0]) P.push(...I.yol(u.cik[0], u.cik[1], H[0], H[1], 1)); else P.push(u.cik, ver(F, 4, -u.len / 2 - 22)); Y.push({ P, w: u.rol === 'omuz' ? 1.3 : 3.9, c: u.rol === 'omuz' ? .1 : .34, iz: u.rol === 'omuz' ? 0 : 1, a: .95, u0: 1, u1: k ? 1 : 0, u }); }
if (s.B2 && k) Y.push({ P: [[s.B2.x, s.B2.z], ...I.yol(s.B2.cik[0], s.B2.cik[1], H[0], H[1], 1)], w: 3.8, c: .34, iz: .9, a: .9 });
if (s.A && s.U[0].cik) { const a = ver(s.A, -1.6, -11), u = s.U.find(q_ => q_.rol === 'rampa') || s.U[0]; Y.push({ P: [ver(s.A, -1.6, 0), a, ...I.yol(a[0], a[1], u.cik[0], u.cik[1])], w: 1.3, c: .12, iz: 0, a: .8 }); if (s.kkm) { const P = I.yol(a[0], a[1], s.kkm.cik[0], s.kkm.cik[1]); Y.push({ P: [a, ...P], w: 1.2, c: .1, iz: 0, a: .75 }); } }
}
const YAKIN = { kamyon_tr: 1, kamyon_us: 1, kamyon_ru: 1, kamyon_cn: 1, jip: 1, jenerator: 1, cadir: 1, sandik: 1, konsol_masa: 1, kablo_makara: 1 };
let say = {};
function* ori(s, lod) { if (!lod) say = {};
const Zf = s.Zf, K = new Yigin(lod ? 6000 : 60000), X = new Yigin(lod ? 2000 : 14000), G = lod ? null : new Yigin(6000, 1), N = lod ? null : new Yigin(20000), D = { }, iyi = q > 1 && !lod, PR = D.par = [], not = k => { PR.push(K.m, X.m, N ? N.m : 0, k || 0); };
for (const b of s.set) { set(K, lod, Zf, b.P, b.sd, q ? X : null); yield; } D.mBank = K.m; D.xBank = X.m; not();
if (G) { // ground: light of the lamps on the meadow, long ways, pads, contact shade
if (q) for (const l of s.isik) golgelik(G, Zf, cer(l.x, l.z, 0), 21, 21, 2, 1); yield;
for (const y of s.yollar) if (y.P.length > 1) { yol(G, Zf, y.P, y.w, y.c, y.iz, y.a, y.u0 === undefined ? 0 : y.u0, y.u1 === undefined ? 0 : y.u1, (x, z) => toprak(s.ox + x, s.oz + z)); yield; } for (const y of s.yama) yama(G, Zf, Object.assign({}, y.F, (p => ({ x: p[0], z: p[1] }))(ver(y.F, y.x, y.z))), y.rx, y.rz, y.c, y.k, y.a, floor(y.F.x * 3 + y.rx));
D.zN = G.m; const B2 = { cadir: [4.6, 5.9], jip: [1.75, 3.1], jenerator: [1.7, 2.7], mv_mutfak: [1.1, 1.8], mv_su: [1, 2.1], mv_kovan: [1.5, 3.7], mv_cay: [1.4, 1.5], mv_bidonlar: [1.6, 1.1], sandik: [1.4, 1.1], mv_yangin: [1.1, .6], mv_kulube: [.95, .95] }; for (const p of s.esya) { const b = p.buyuk ? [2.35, 5.9] : B2[p.ad]; if (b) golgelik(G, Zf, cer(p.x, p.z, p.h), b[0], b[1], 1, p.ad === 'cadir' ? .8 : .95); } for (const t of s.torba) if (!t.y) for (let k = 0; k < t.P.length - 1; k++) { const a = t.P[k], c = t.P[k + 1], l = hypot(c[0] - a[0], c[1] - a[1]); golgelik(G, Zf, cer((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, atan2(c[0] - a[0], -(c[1] - a[1])) * R2D), .62, l / 2 + .4, 1, .85); } yield;
}
for (const t of s.torba) { const y = t.y ? () => t.y : null, sd = floor(t.P[0][0] * 7 + 500); if (lod) sira(K, 2, Zf, t.P, t.kat, y, sd); else { let uz = 0; for (let k = 1; k < t.P.length; k++) uz += hypot(t.P[k][0] - t.P[k - 1][0], t.P[k][1] - t.P[k - 1][1]);
sira(N, q > 1 ? 0 : q || uz < 5.5 ? 1 : 2, Zf, t.P, t.kat, y, sd); /* a loaf inside throws the shadow for them */ sira(K, 2, Zf, t.P, t.kat - .6, y, sd, .5); } not(); yield; }
D.t1 = K.m / 3 | 0; for (const k of s.kablo) { kablo(lod ? K : N, lod, Zf, k.P, k.n, k.P[0][0]); yield; } not();
D.t2 = K.m / 3 | 0; for (const p of s.esya) { const m0 = K.m;
const L = lod ? (p.buyuk ? 2 : p.ad === 'jip' || p.ad === 'jenerator' || p.ad === 'cadir' ? 2 : 3) : YAKIN[p.ad] ? (q > 1 || q && !p.buyuk && p.ad !== 'jip' ? 1 : 2) : q > 1 && !{ mv_dagitim: 1, mv_t_rampa: 1, mv_t_atis: 1 }[p.ad] ? 0 : q ? 1 : 2; if (lod && !p.buyuk && !YAKIN[p.ad] && !{ mv_mutfak: 1, mv_su: 1, mv_kulube: 1, mv_kovan: 1, mv_gonder: 1, mv_isik: 1, mv_bidonlar: 1, mv_cay: 1, konsol_masa: 1 }[p.ad]) continue; if (!lod && !q && { mv_iskele: 1, mv_dagitim: 1, mv_kopek: 1, kablo_makara: 1 }[p.ad]) continue;
const y = Zf(p.x, p.z), e = p.buyuk || p.ad === 'jip' || p.ad === 'cadir' || p.ad === 'jenerator' ? [(Zf(p.x + 2.5, p.z) - Zf(p.x - 2.5, p.z)) / 5, (Zf(p.x, p.z + 2.5) - Zf(p.x, p.z - 2.5)) / 5] : null; ekle(K, p.ad === 'mv_bariyer' && q && !s.tr ? q > 1 ? 'mv_bariyerb' : 'mv_bariyera' : p.ad, L, p.x, y, p.z, p.h, { tr: s.tr, egim: e, kur: p.kur }); if (!lod) say[p.ad] = (say[p.ad] || 0) + (K.m - m0) / 3; not(1); yield;
}
D.dok = [D.mBank / 3 | 0, D.t1, D.t2, K.m / 3 | 0];
for (const t of s.tas) { const y = Zf(t[0], t[1]), r = .13 + HS(t[0], t[1]) * .06, b = K.n, u = ARAC.K.uvOf('bos', .5, .5); if (lod) continue; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t[0]; K.v(t[0] + cos(a) * r, y - .03, t[1] + sin(a) * r, cos(a) * .9, .1, sin(a) * .9, u[0], u[1], [196, 192, 178, 0], [230, 0, 170, 0], [0, 0, 60, 0]); K.v(t[0] + cos(a) * r * .72, y + .11 + HS(i, t[0]) * .05, t[1] + sin(a) * r * .72, cos(a) * .4, .85, sin(a) * .4, u[0], u[1], [212, 209, 196, 0], [230, 0, 240, 0], [0, 0, 90, 0]); } for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; K.d(b + i * 2, b + i * 2 + 1, b + j * 2 + 1, b + j * 2); } for (let i = 1; i < 4; i++) K.f(b + 1, b + i * 2 + 3, b + i * 2 + 1); }
not(); if (s.ip && !lod) { // washing line between two posts
const [a, b] = s.ip, n = 9, P = []; for (const p of s.ip) boru(K, [[p[0], Zf(p[0], p[1]) - .2, p[1]], [p[0], Zf(p[0], p[1]) + 2.05, p[1]]], .045, 6, [122, 98, 64, 0]); for (let i = 0; i <= n; i++) { const t = i / n; P.push([lerp(a[0], b[0], t), lerp(Zf(a[0], a[1]), Zf(b[0], b[1]), t) + 2 - .28 * sin(t * PI), lerp(a[1], b[1], t)]); } boru(K, P, .008, 3, [180, 170, 140, 0]);
const dx = (b[0] - a[0]) / 7, dz = (b[1] - a[1]) / 7, l = hypot(dx, dz), R = [[118, 122, 92], [205, 205, 198], [96, 106, 76], [128, 116, 90], [214, 212, 205], [100, 108, 80]]; for (let i = 0; i < 6; i++) { const t = (i + .75) / 7, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), y = lerp(Zf(a[0], a[1]), Zf(b[0], b[1]), t) + 1.99 - .28 * sin(t * PI), w = i % 3 === 1 ? .36 : .42, h = i % 3 === 1 ? .62 : .78, o = X.n, c = R[i].concat(0), tl = i % 3 === 1 ? 'bez' : 'gomlek'; for (let k = 0; k <= 2; k++) for (const e of [-1, 1]) { const q_ = kuv(tl, e * .5 + .5, k / 2); X.v(x + dx / l * e * w, y - k / 2 * h, z + dz / l * e * w, dz / l, .1, -dx / l, q_[0], q_[1], c, [130, 0, 235, 0], [1, 0, 0, k * 52]); } for (let k = 0; k < 2; k++) X.d(o + k * 2, o + k * 2 + 2, o + k * 2 + 3, o + k * 2 + 1); }
} not();
for (const a of s.ag) { ag(K, X, lod, Zf, a.F, a.D, { kutu: a.kutu, dus: a.dus, acik: a.acik, egim: a.egim, renk: { col: [250, 228, 178], kar: [250, 250, 250] }[s.renk] }); not(); yield; }
for (const t of s.tel) tel(X, K, lod, Zf, t); not(); yield;
if (s.bayrak) for (const [ad, ust] of s.odunc ? [['bayrak', 9.0], ['bayrak2', 7.0]] : [['bayrak', 9.0]]) { const [x, z] = s.bayrak, y = Zf(x, z), n = lod ? 3 : 12, m = lod ? 1 : 4, W_ = 2.7, H_ = 1.8, b = X.n; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, v = j / m, q_ = kuv(ad, u, v); X.v(x, y + ust - v * H_, z, .4, .4, .4, q_[0], q_[1], [255, 255, 255, 0], [120, 0, 255, 0], [2, u * 255, 0, W_ / 8 * 255]); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j; X.d(a, a + 1, a + m + 2, a + m + 1); } } not();
if (!lod && q && !s.sahte) { // grass at the feet of things and along the wire, stones on the ways
let n = 0; for (let i = 0; i < 420 && n < (q > 1 ? 230 : 90); i++) { const a = HS(i, s.no, 1) * TAU, r = 8 + 62 * sqrt(HS(i, s.no, 2)), x = cos(a) * r, z = sin(a) * r, k = s.iz.i(x, z); if (k < 0 || s.iz.d[k] > 1 || s.iz.k[k] || s.col || GEO.h(s.ox + x, s.oz + z) < 1) continue; if (s.yama.some(y => { const c = ver(y.F, y.x, y.z); return hypot(c[0] - x, c[1] - z) < max(y.rx, y.rz); })) continue; cim(X, x, Zf(x, z) - .05, z, .25 + HS(i, 4) * .4, i); n++; }
}
D.dok.push(K.m / 3 | 0, X.m / 3 | 0, G ? G.m / 3 | 0 : 0); yield; D.kati = K.geo(); yield; if (N) { D.ince = N.geo(); D.dok.push(N.m / 3 | 0); yield; } D.kes = X.geo(); if (G) D.zemin = G.geo(); D.ucgen = (K.m + (N ? N.m : 0) + X.m + (G ? G.m : 0)) / 3; s.dal[lod] = D; if (s.esk) s.esk[lod] = 0; yield; ag_kur(s, lod);
}
const kutla = (g, m, ad, s) => { const o = new THREE.Mesh(g, m); o.name = 'mevzi_' + ad; o.matrixAutoUpdate = true; g.computeBoundingSphere(); s.g.add(o); return o; };
function ag_kur(s, lod) {
const D = s.dal[lod], M = s.m[lod] || (s.m[lod] = {}); for (const k in M) { s.g.remove(M[k]); M[k].geometry.dispose(); delete M[k]; }
if (D.kati) { const o = M.kati = kutla(D.kati, mat('KATI', s.boya), 'kati', s); o.userData.n = D.kati.index.count; }
if (D.ince) { const o = M.ince = kutla(D.ince, mat('KATI', s.boya), 'ince', s); o.receiveShadow = true; o.userData.noShadow = true; o.userData.n = D.ince.index.count; }
if (D.kes) { const o = M.kes = kutla(D.kes, mat('KES', s.boya), 'kes', s); o.customDepthMaterial = golgeMat('KES'); o.userData.n = D.kes.index.count; }
if (D.zemin) { const o = M.zemin = kutla(D.zemin, mat('ZEMIN', s.boya), 'zemin', s); o.receiveShadow = true; o.renderOrder = -5; o.userData.noShadow = true; o.userData.n = D.zemin.index.count; }
}
const ESIK = .35; /* degrees over the eye */
const goz = () => { const o = typeof SAVUN !== 'undefined' && SAVUN.elle && SAVUN.elle.on; return o && V.view === 'elle' && !V.ust ? o : null; };
const aci = (x, y, z) => atan2(y, hypot(x, z)) * R2D;
function suz(s, o) {
for (let l = 0; l < 2; l++) {
const D = s.dal[l], M = s.m[l]; if (!D || !M || !D.par || D.suz === (o || 0)) continue; if (!o && !D.suz) continue; D.suz = o || 0; const A = [M.kati, M.kes, M.ince];
if (!o) { for (const m of A) if (m && m.userData.dizin) m.geometry.setIndex(m.userData.dizin); continue; }
const ex = o.x - s.ox, ey = o.y - s.oy, ez = o.z - s.oz, P = D.par, yeni_ = A.map(m => { if (!m) return null; if (!m.userData.dizin) m.userData.dizin = m.geometry.index; return m.userData.dizin.array.slice(); }); D.gizli = 0;
for (let i = 4; i < P.length; i += 4) {
let en = -90, yk = 99; for (let j = 0; j < 3; j++) { if (!A[j] || P[i + j] <= P[i + j - 4]) continue; const I = A[j].userData.dizin.array, p = A[j].geometry.attributes.position.array; for (let k = P[i + j - 4]; k < P[i + j]; k++) { const v = I[k] * 3, a = aci(p[v] - ex, p[v + 1] - ey, p[v + 2] - ez); if (a > en) en = a; const u = hypot(p[v] - ex, p[v + 2] - ez); if (u < yk) yk = u; } }
if (en < (P[i + 3] && yk < 15 ? -16 : ESIK)) continue; // boxes and boards right in front of the gun go too
D.gizli++; for (let j = 0; j < 3; j++) if (A[j]) yeni_[j].fill(0, P[i + j - 4], P[i + j]);
}
A.forEach((m, j) => { if (m) m.geometry.setIndex(new THREE.BufferAttribute(yeni_[j], 1)); });
}
}
const SH = new Map(); let sahalar = [], dongu = 0, isS = null, isG = null, noS = 1;
const rolu = (B, e) => { const o = e.type; if (/asker|siperlik/.test(o)) return 'omuz'; if (B.rampa && B.rampa.some(r => r.e === e)) return 'rampa'; if (/kkm|komuta/.test(o)) return 'kkm'; return 'radar'; };
const vuruk = e => { for (const s of SH.values()) if (s.U.some(u => u.e === e)) return true; return false; };
function grupla() { // wanted places with their machines
const L = []; if (typeof SAVUN !== 'undefined' && SAVUN.bat) for (const B of SAVUN.bat) { if (B.durum === 'yok' && !SH.has('B' + B.id) || B.durum === 'yol' || !B.birim.length) continue; const es = SH.has('B' + B.id), u = B.birim.filter(e => e.alive || es && !e.del); if (u.length) L.push({ key: 'B' + B.id, B, tr: B.tr ? 1 : 0, ulke: B.S.ulke || (B.tr ? 'RU' : 'TR'), E: u, R: B.rampa, durum: B.durum, yer: u.some(e => e.k !== 'kara' || e.dx === undefined) }); }
if (typeof TAARRUZ !== 'undefined' && TAARRUZ.rampa) { const G = []; for (const r of TAARRUZ.rampa) { if (!r.e || r.e.del || !r.e.alive && !vuruk(r.e)) continue; let g = G.find(o => o.tr === (r.tr ? 1 : 0) && o.R.length < 6 && hypot(o.E[0].x - r.e.x, o.E[0].z - r.e.z) < 110); if (!g) { g = { key: 'R' + r.id, B: null, tr: r.tr ? 1 : 0, ulke: r.e.ulke || (r.tr ? 'RU' : 'TR'), E: [], R: [], durum: 'hazir' }; G.push(g); } g.E.push(r.e); g.R.push(r); } L.push(...G); }
return L;
}
const imza = g => g.E.map(e => round(e.x) + ',' + round(e.z) + ',' + round(e.hdg / 6)).join(';');
function yeni(g) {
let ox = 0, oz = 0; for (const e of g.E) { ox += e.x; oz += e.z; } ox = round(ox / g.E.length); oz = round(oz / g.E.length); const oy = GEO.h(ox, oz), ik = GEO.iklim ? GEO.iklim(ox, oz) : 'ova', lead = g.E.find(e => rolu(g.B || {}, e) === 'rampa') || g.E[0], DF = ARAC.DEF[lead.type] || {};
const uz = g.E.filter(e => abs(e.x - ox) < GO - 14 && abs(e.z - oz) < GO - 14);
const s = { id: g.key, no: noS++, key: g.key, B: g.B, R: g.R, g0: g, tr: g.tr, ulke: g.ulke, ox, oy, oz, x: ox, z: oz, sahte: g.tr ? 1 : 0, sinif: g.B && g.B.S.sinif || '', col: ik === 'col', renk: ik === 'col' ? 'col' : (typeof WORLD !== 'undefined' && WORLD.env && WORLD.env.snow > .3) ? 'kar' : '', boya: (g.tr ? DF.boyaD : DF.boya) || DF.boya || (g.tr ? 'ruyesil' : 'tryesil'), Zf: (x, z) => zem(ox + x, oz + z) - oy, dal: [], m: [], adam: [], odunc: ARAC.odunc && ARAC.odunc(g.B) ? 1 : 0, kur: g.durum === 'kur' ? 0 : 1, imza: imza(g), d: 1e9, g: new THREE.Group() };
if (!ARAC.K.BOYA[s.boya]) s.boya = g.tr ? 'ruyesil' : 'tryesil';
if (s.odunc) s.boya = 'muttefik';
s.U = uz.map(e => { const D = ARAC.DEF[e.type] || {}; return { x: e.x - ox, z: e.z - oz, h: e.hdg, len: D.len || 8, wid: D.wid || 2.6, rol: g.B ? rolu(g.B, e) : 'rampa', tip: e.type, e }; }); s.birim = s.U; if (!s.U.length) return null; planla(s); s.g.name = 'mevzi'; s.g.userData.mevzi = 1; V.scene.add(s.g); return s;
}
function sil(s, iz) { if (isS === s) isS = isG = null; for (const p of s.adam) birak(p); s.adam = []; if (iz) return; V.scene.remove(s.g); for (const M of s.m) if (M) for (const k in M) M[k].geometry.dispose(); }
const izler = [];
function bul() {
const L = grupla(), g0 = new Set(); let yn = 0;
for (const g of L) { g0.add(g.key); const s = SH.get(g.key), im = imza(g); if (s) { s.g0 = g; s.R = g.R; if (s.imza !== im && ++s.kay >= 3) { sil(s); SH.delete(g.key); yn = 1; } else if (s.imza === im) s.kay = 0; } if (!SH.has(g.key) && g.durum !== 'topla') { const n = yeni(g); if (n) { n.kay = 0; SH.set(g.key, n); yn = 1; if (s) n.kur = .0; } } }
for (const [k, s] of SH) if (!g0.has(k)) { SH.delete(k); if (s.B && s.B.durum === 'yol' && s.dal[0]) { s.gitti = 1; sil(s, 1); izler.push(s); if (izler.length > 3) { const e = izler.shift(); sil(e); } } else sil(s); yn = 1; }
if (yn) { sahalar = [...SH.values()]; const P = []; for (const s of sahalar) if (!s.tr) bosYer(s, P); for (const s of sahalar) for (const k of s.tr ? [...s.U, ...s.kamp] : s.kamp) P.push([s.ox + k.x, s.oz + k.z]); for (const s of izler) for (const k of [...s.U, ...s.kamp]) P.push([s.ox + k.x, s.oz + k.z]); if (typeof window !== 'undefined') window.MEVZI_YER = P; }
cigne();
}
function bosYer(s, P) {
const n0 = P.length, ek = (x, z, r) => { for (let i = n0; i < P.length; i++) if (hypot(P[i][0] - s.ox - x, P[i][1] - s.oz - z) < r) return; for (const u of s.U) if (hypot(u.x - x, u.z - z) < r) return; if (P.length - n0 < 34) P.push([s.ox + x, s.oz + z]); };
if (s.B && s.B.S.elle) for (const u of s.U) if (u.rol === 'rampa' || u.rol === 'omuz') { for (let i = 0; i < 8; i++) ek(u.x + sin(i * PI / 4) * 30, u.z + cos(i * PI / 4) * 30, 13); break; }
for (const y of s.yama) if (y.rx > 4) { const n = y.rz > 14 ? 1 : 0; for (let i = -n; i <= n; i++) { const c = ver(y.F, y.x, y.z + i * y.rz * .6); ek(c[0], c[1], 11); } }
for (const y of s.yollar) if (y.w > 2) for (let i = 0; i < y.P.length - 1; i++) { const a = y.P[i], b = y.P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 24); for (let k = 0; k < n; k++) ek(lerp(a[0], b[0], (k + .5) / n), lerp(a[1], b[1], (k + .5) / n), 17); }
}
function cigne() {
if (typeof WORLD === 'undefined' || !WORLD.tekerlek) return; for (const s of sahalar) { /* WORLD remembers only the last 2000 marks: only the place the camera is at */
if (s.d > 600) s.cig = 0; if (s.cig || !(s.d < 320)) continue; s.cig = 1; const t = (a, b, w) => toprak(s.ox + (a[0] + b[0]) / 2, s.oz + (a[1] + b[1]) / 2) > .5 && WORLD.tekerlek(s.ox + a[0], s.oz + a[1], s.ox + b[0], s.oz + b[1], w);
for (const y of s.yama) { if (y.k > .5) continue; const [cx, cz] = ver(y.F, y.x, y.z), F = { x: cx, z: cz, c: y.F.c, s: y.F.s }, n = Math.ceil(y.rx * .92 / 1.3); for (let i = 0; i < n; i++) { const x = (i + .5) * y.rx * .92 / n, l = y.rz * .92 * pow(1 - pow(x / y.rx, 3), 1 / 3); t(ver(F, 0, -l), ver(F, 0, l), x); if (n > 2 && l > 6) t(ver(F, 0, -l), ver(F, 0, l), x - .55); } }
for (const y of s.yollar) { const P = yumusat(y.P, 4.6); for (let i = 0; i < P.length - 1; i++) if (y.w > 2) { t(P[i], P[i + 1], 1.35); t(P[i], P[i + 1], .75); t(P[i], P[i + 1], .28); } else t(P[i], P[i + 1], .25); }
}
}
const KEY = ['h', 'px', 'pz', 'py', 'gx', 'gy', 'gz', 'bx', 'by', 'kx', 'ky', 'kz', 'dx', 'lx', 'ly', 'lz', 'ex', 'cx', 'cz', 'nx', 'vx', 'vz', 'mx', 'ax', 'ux', 'tf', 'yb'], KI = {}, KN = KEY.length; KEY.forEach((k, i) => KI[k] = i);
const UST = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 8, 10, 1, 1, 4, 6]; let PIV = null;
const oturma = { h: -.45, cx: 88, cz: 6, nx: -82, vx: 88, vz: 6, mx: -82 };
const POZ = {
dur: t => ({ gx: -1 + sin(t * 1.3) * .8, by: sin(t * .37) * 30 * max(0, sin(t * .11)), kx: 12, kz: 9, dx: 28, lx: 8, lz: 9, ex: 22, cx: 2, cz: 4, nx: -4, vx: -2, vz: 4, mx: -3 }),
nobet: t => ({ gx: -2 + sin(t * 1.2) * .7, by: sin(t * .3) * 38, kx: -9, ky: 31.7, kz: 4, dx: 90, lx: 46.6, ly: -35, lz: 8, ex: 8, cx: 4, cz: 6, nx: -5, vx: -3, vz: 6, mx: -4, tf: 1 }),
yuru: t => { const a = t * 4.35, s = sin(a), c = cos(a); return { h: -.018 + abs(c) * .022, gx: -4, gy: s * 5, py: -s * 5, kx: -s * 24, kz: 7, dx: 20 - s * 10, lx: s * 24, lz: 7, ex: 20 + s * 10, cx: s * 25 + 3, nx: -6 - max(0, c) * 46, vx: -s * 25 + 3, mx: -6 - max(0, -c) * 46, ax: max(0, -s) * -16, ux: max(0, s) * -16 }; },
kos: t => { const a = t * 2.35, s = sin(a), c = cos(a); return { h: -.055 + abs(c) * .06, px: -6, gx: -14, gy: s * 9, py: -s * 7, bx: 12, kx: -s * 46 + 8, kz: 9, dx: 88, lx: s * 46 + 8, lz: 9, ex: 88, cx: s * 46 + 16, nx: -22 - max(0, c) * 78, vx: -s * 46 + 16, mx: -22 - max(0, -c) * 78, ax: max(0, -s) * -26, ux: max(0, s) * -26 }; },
diz: t => ({ h: -.44, gx: -18, bx: -6, by: sin(t * .5) * 18, kx: 58 + sin(t * 2.7) * 8, ky: 6, kz: 5, dx: 40 + sin(t * 2.7 + 1) * 12, lx: 52, ly: -8, lz: 6, ex: 46 + sin(t * 1.9) * 8, cx: -4, cz: 5, nx: -88, vx: 86, vz: 5, mx: -86, ax: -52 }),
konsol: t => Object.assign({ gx: -7, bx: -10 + sin(t * .5) * 4, by: sin(t * .43) * 22, kx: 44 + sin(t * 3.1) * max(0, sin(t * .7)) * 5, ky: 8, kz: 5, dx: 52, lx: 42, ly: -8, lz: 5, ex: 52 + sin(t * 2.3) * max(0, sin(t * .5)) * 5 }, oturma),
el: t => { const a = sin(t * 2.6) * .5 + .5; return { gx: -1, kx: 78, ky: 18, kz: 24, dx: 34 + a * 66, lx: 78, ly: -18, lz: 24, ex: 34 + a * 66, cz: 7, vz: 7, cx: 2, nx: -3, vx: -2, mx: -3 }; },
siper: t => ({ h: -.52, px: -14, gx: -26, bx: 24 + sin(t * .6) * 6, by: sin(t * .8) * 26, kx: 59, ky: 76, kz: 90, dx: 138, lx: 59, ly: -76, lz: 90, ex: 138, cx: 96, cz: 8, nx: -118, vx: 118, vz: 8, mx: -122, ax: 28, ux: 18 }),
durbun: t => ({ gx: 3, bx: 10, gy: sin(t * .25) * 34, kx: 42, ky: 74, kz: 96, dx: 110, lx: 42, ly: -74, lz: 96, ex: 110, cz: 6, vz: 6 }),
calis: t => ({ h: -.03, gx: -20, bx: -8, by: sin(t * .41) * 14, kx: 62 + sin(t * 3) * 9, ky: 6, kz: 6, dx: 44 + sin(t * 3 + 1) * 14, lx: 56, ly: -10, lz: 7, ex: 40 + sin(t * 1.7) * 10, cx: 14, nx: -16, vx: 2, vz: 5, mx: -14 }),
tasi: t => { const o = POZ.yuru(t); o.gx = 6; o.kx = 34; o.lx = 34; o.dx = 62; o.ex = 62; o.ky = 12; o.ly = -12; o.kz = 2; o.lz = 2; return o; },
tut: t => ({ h: -.30, gx: -46, bx: 18, kx: 62, ky: 8, kz: 4, dx: 30, lx: 62, ly: -8, lz: 4, ex: 30, cx: 64, cz: 9, nx: -78, vx: 60, vz: 9, mx: -76, ax: 12, ux: 12 }),
cay: t => { const y = S1(.55, .95, sin(t * .62)); return Object.assign({ gx: -4 + y * 5, bx: y * 12, by: sin(t * .23) * 24 * (1 - y), kx: 2 + y * 30, ky: 17 + y * 40, kz: 8 + y * 39, dx: 84 + y * 35, lx: 34, ly: -14, lz: 7, ex: 58 }, oturma); },
cay2: t => { const k = max(0, sin(t * .45)), a = sin(t * 3.4) * k; return Object.assign({ gx: -10 + k * 6, bx: 4, by: 14 + sin(t * .5) * 16, kx: 2 + a * 12, ky: 17, kz: 8 + k * 14, dx: 82 + a * 22, lx: 36 - a * 8, ly: -6, lz: 8 + k * 10, ex: 62 + a * 14 }, oturma); },
as: t => ({ gx: 4, bx: 16, kx: 138 + sin(t * 1.3) * 6, ky: 6, kz: 6, dx: 26, lx: 132 - sin(t * 1.3) * 6, ly: -6, lz: 6, ex: 34, cx: 2, cz: 5, nx: -3, vx: -3, vz: 5, mx: -3 }),
telefon: t => ({ gx: -2, gy: sin(t * .3) * 8, bx: -4, by: 10 + sin(t * .6) * 14, kx: 59, ky: 76, kz: 90, dx: 138, lx: 26 + sin(t * 2) * 7, lz: 9, ex: 56, cx: 4, cz: 6, nx: -5, vx: -4, vz: 6, mx: -5 }),
selam: () => ({ gx: 2, bx: 3, kx: 48, ky: 60, kz: 124, dx: 121, lx: 2, lz: 5, ex: 6, nx: -1, mx: -1 }),
sevin: t => { const a = abs(sin(t * 5)); return { h: a * .10, gx: 4, bx: 12, kx: 160, kz: 16, dx: 24 + a * 20, lx: 160, lz: 16, ex: 24 + a * 20, cx: 4, cz: 6, nx: -8 - a * 8, vx: -2, vz: 6, mx: -8 - a * 8 }; }
};
const SF = new Float32Array(KN); function pozYaz(ad, t, o) { o.set(SF); const d = (POZ[ad] || POZ.dur)(t); for (const k in d) o[KI[k]] = d[k]; return o; }
const R9 = (x, y, z, o) => { x *= PI / 180; y *= PI / 180; z *= PI / 180; const a = cos(x), b = sin(x), c = cos(y), d = sin(y), e = cos(z), f = sin(z); o[0] = c * e + d * b * f; o[1] = -c * f + d * b * e; o[2] = d * a; o[3] = a * f; o[4] = a * e; o[5] = -b; o[6] = -d * e + c * b * f; o[7] = d * f + c * b * e; o[8] = c * a; }, T9 = new Float64Array(9);
function kemik(P, M, o0, boy) {
const g = k => P[KI[k]]; for (let b = 0; b < 17; b++) {
let x = 0, y = 0, z = 0, s = 1; switch (b) { case 0: x = g('px'); y = g('py'); z = g('pz'); break; case 1: x = g('gx'); y = g('gy'); z = g('gz'); break; case 2: x = g('bx'); y = g('by'); break; case 3: x = g('kx'); y = g('ky'); z = g('kz'); break; case 4: x = g('dx'); break; case 5: x = g('lx'); y = g('ly'); z = -g('lz'); break; case 6: x = g('ex'); break; case 7: x = g('cx'); z = g('cz'); break; case 8: x = g('nx'); break; case 9: x = g('vx'); z = -g('vz'); break; case 10: x = g('mx'); break; case 11: x = g('ax'); break; case 12: x = g('ux'); break; }
const v = PIV[b]; let ox = 0, oy = 0, oz = 0; if (b === 13) { const f = g('tf'); s = abs(f) < .5 ? 0 : 1; if (f > 0) { x = -24; y = 28; z = 6; ox = .07; oy = -.02; oz = .03; } else { x = 62; y = 90; ox = .02; oy = .06; oz = .53; } } else if (b > 13) s = 0;
R9(x, y, z, T9); const T = T9, o = o0 + b * 12, px = v[0] + ox, py = v[1] + oy + (b ? 0 : g('h')), pz = v[2] + oz, a0 = px - (T[0] * v[0] + T[1] * v[1] + T[2] * v[2]) * s, a1 = py - (T[3] * v[0] + T[4] * v[1] + T[5] * v[2]) * s, a2 = pz - (T[6] * v[0] + T[7] * v[1] + T[8] * v[2]) * s;
if (!b) { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) M[o + r * 4 + c] = T[r * 3 + c] * boy; M[o + 3] = a0 * boy; M[o + 7] = a1 * boy; M[o + 11] = a2 * boy; continue; }
const u = o0 + UST[b] * 12; for (let r = 0; r < 12; r += 4) { const a = M[u + r], b1 = M[u + r + 1], c1 = M[u + r + 2]; for (let c = 0; c < 3; c++) M[o + r + c] = (a * T[c] + b1 * T[3 + c] + c1 * T[6 + c]) * s; M[o + r + 3] = a * a0 + b1 * a1 + c1 * a2 + M[u + r + 3]; }
}
}
const NA = 64; let kisi = [], bosK = [], kemD = null, MA = {}, adamOk = false;
function adamGeo(lod) {
const G = ARAC.geo('asker', lod).out, a = G.attributes, n = a.position.count, i0 = ARAC.rig ? (ARAC.rig({ type: 'asker', sabit: 1, q: [0, 0, 0, 1], x: 0, y: 0, z: 0 }).g.ix.i0) : 2, Y = new Yigin(n + 400), T = new Int32Array(n), c = [0, 0, 0, 0], m = [0, 0, 0, 0], k = [0, 0, 0, 0];
const kod = i => { const b = i * 4, kb = a.aB.array[b] - i0, c0 = a.aC.array[b], c3 = a.aC.array[b + 3], y = a.position.array[i * 3 + 1], z = a.position.array[i * 3 + 2]; return kb === 2 && y > 1.72 || kb === 2 && (c0 === 255 || c3 > 200 || c0 < 45 && y > 1.60 && z > -.07) ? 42 : kb === 1 && (c0 > 70 && c0 < 110 && c3 > 60 && c3 < 200 || c0 < 45) ? 43 : 40; };
const ata = new Int32Array(n).map((_, i) => i), kok = i => { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; }, kar = new Uint8Array(n);
for (let i = 0, J = G.index.array; i < J.length; i += 3) { ata[kok(J[i + 1])] = kok(J[i]); ata[kok(J[i + 2])] = kok(J[i]); }
for (let i = 0; i < n; i++) if (kod(i) === 40) kar[kok(i)] = 1; const tek = i => !kar[kok(i)];
for (let i = 0; i < n; i++) {
const b = i * 4, B = a.aB.array, kb = B[b] - i0, cd = B[b + 1]; if (kb < 0 || kb === 14 || kb > 14 || cd >= 17 && cd !== 19) { T[i] = -1; continue; } for (let e = 0; e < 4; e++) { c[e] = a.aC.array[b + e]; m[e] = a.aM.array[b + e]; } const y = a.position.array[i * 3 + 1], z = a.position.array[i * 3 + 2]; let kd = 40; if (kb === 2 && (c[0] === 255 || c[3] > 200)) kd = 42; else if (kb === 2 && c[0] < 45 && y > 1.60 && z > -.07) kd = 42; else if (kb === 1 && c[0] > 70 && c[0] < 110 && c[3] > 60 && c[3] < 200) kd = 43; else if (kb === 1 && c[0] < 45) kd = 43; if (kb === 13) kd = 40;
if (kb === 2 && y > 1.72) kd = 42; // what lies on the helmet goes with it
if (kd !== 40 && !tek(i, kd)) kd = 40;
k[0] = kd; k[1] = 0; k[2] = kb; k[3] = 0; T[i] = Y.v(a.position.array[i * 3], y, z, a.normal.array[b] / 127, a.normal.array[b + 1] / 127, a.normal.array[b + 2] / 127, a.uv.array[i * 2] / 65535, a.uv.array[i * 2 + 1] / 65535, c, m, k);
} const I = G.index.array; for (let i = 0; i < I.length; i += 3) if (T[I[i]] >= 0 && T[I[i + 1]] >= 0 && T[I[i + 2]] >= 0) Y.f(T[I[i]], T[I[i + 1]], T[I[i + 2]]);
const u = ARAC.K.uvOf('bos', .5, .5), halka = (R, n, col, mm, kk) => { const b = Y.n; R.forEach((r, i) => { for (let j = 0; j < n; j++) { const t = j / n * TAU, ny = i === R.length - 1 ? 1 : i / R.length * .8; Y.v(r[0] + cos(t) * r[3], r[1] + (r[5] || 0) * sin(t) * r[4], r[2] + sin(t) * r[4], cos(t) * (1 - ny * .8), ny, sin(t) * (1 - ny * .8), u[0], u[1], col, mm, kk); } }); for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < n; j++) { const e = (j + 1) % n, o = b + i * n; Y.d(o + j, o + n + j, o + n + e, o + e); } }, N = lod > 1 ? 5 : 9;
halka([[0, 1.665, .008, .084, .104], [0, 1.735, .008, .090, .108], [0, 1.775, .008, .078, .094], [0, 1.788, .008, .004, .004]], N, [255, 255, 255, 255], [235, 0, 255, 0], [41, 0, 2, 0]); halka([[0, 1.60, .022, .070, .082, -.3], [0, 1.68, .012, .081, .100]], N, [44, 32, 24, 0], [230, 0, 200, 0], [41, 0, 2, 0]);
{ const b = Y.n; for (const [x, y, z] of [[-.075, 1.690, -.075], [.075, 1.690, -.075], [.055, 1.672, -.175], [-.055, 1.672, -.175]]) Y.v(x, y, z, 0, 1, -.1, u[0], u[1], [240, 240, 240, 255], [235, 0, 255, 0], [41, 0, 2, 0]); Y.d(b, b + 1, b + 2, b + 3); Y.d(b, b + 3, b + 2, b + 1); }
if (lod < 2) { // a face: the kit's middle level has none
const D = (P, col, kd = 40, n = [0, 0, -1]) => { const b = Y.n; for (const p of P) Y.v(p[0], p[1], p[2], n[0], n[1], n[2], u[0], u[1], col, [150, 0, 255, 0], [kd, 0, 2, 0]); if (P.length === 3) { Y.f(b, b + 1, b + 2); Y.f(b, b + 2, b + 1); } else { Y.d(b, b + 1, b + 2, b + 3); Y.d(b, b + 3, b + 2, b + 1); } }, T_ = [181, 131, 101, 0], KO = [34, 24, 18, 0];
for (const s of [-1, 1]) { const g = (x, y, o) => [s * x, y, -.1035 + x * .40 - o]; D([g(.018, 1.658, 0), g(.046, 1.657, 0), g(.044, 1.645, 0), g(.019, 1.644, 0)], [214, 205, 196, 0]); D([g(.028, 1.659, .0015), g(.038, 1.659, .0015), g(.038, 1.644, .0015), g(.028, 1.644, .0015)], [40, 28, 20, 0]); D([g(.012, 1.671, .002), g(.050, 1.672, .002), g(.052, 1.664, .002), g(.013, 1.664, .002)], KO);
D([[0, 1.660, -.106], [s * .010, 1.650, -.100], [s * .017, 1.612, -.101], [0, 1.616, -.128]], T_, 40, [s * .75, 0, -.6]); D([[s * .070, 1.665, -.012], [s * .090, 1.668, .006], [s * .088, 1.612, .004], [s * .072, 1.605, -.012]], T_, 40, [s * .8, 0, -.5]); D([[0, 1.610, -.108], [s * .026, 1.606, -.099], [s * .030, 1.596, -.096], [0, 1.602, -.107]], KO, 46); }
D([[-.022, 1.594, -.0985], [0, 1.596, -.108], [.022, 1.594, -.0985], [0, 1.588, -.106]], [132, 72, 60, 0]);
}
const kutu = (x0, x1, y0, y1, z0, z1, col, kk) => { for (const [n, P] of [[[0, 1, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]], [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]], [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], [[1, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]], [[-1, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]], [[0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]]]) { const b = Y.n; P.forEach((p, i) => { const w = ARAC.K.uvOf(ARAC.K.TL.ahsap ? 'ahsap' : 'bos', i === 1 || i === 2 ? .9 : .1, i > 1 ? .9 : .1); Y.v(p[0], p[1], p[2], n[0], n[1], n[2], w[0], w[1], col, [230, 0, 240, 0], kk); }); Y.d(b, b + 1, b + 2, b + 3); } };
kutu(-.27, .27, 1.02, 1.28, -.56, -.24, [120, 124, 80, 0], [44, 0, 1, 0]); if (lod < 2) { kutu(.20, .245, .80, .885, -.055, -.012, [150, 60, 22, 0], [45, 0, 4, 0]); }
return Y.geo();
}
function adamKur(tr) {
const k = tr ? 'asker_ru' : 'asker_tr'; if (MA[k] && MA[k].q === q) return MA[k]; if (MA[k]) for (const o of MA[k].M) { V.scene.remove(o); o.geometry.dispose(); }
if (!kemD) { kemD = new Float32Array(NA * NA * 4); U.uBn.value = veriDoku(kemD, NA, NA, { type: THREE.FloatType, nokta: 1 }); } const S = MA[k] = { q, M: [] };
for (const lod of q ? [1, 2] : [2]) { const g0 = adamGeo(lod), g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); for (const a of ['iO', 'iF']) { const t = new THREE.InstancedBufferAttribute(new Float32Array(NA * 4), 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, t); } g.instanceCount = 0; const o = new THREE.Mesh(g, mat('KATI', k, 1)); o.frustumCulled = false; o.name = 'mevzi_adam'; o.customDepthMaterial = golgeMat('KATI', 1); o.castShadow = o.receiveShadow = true; o.visible = false; V.scene.add(o); S.M.push(o); if (typeof POST !== 'undefined' && POST.isi) POST.isi(o, 2); /* people are warm in the heat picture */ } if (S.M.length === 1) S.M.push(S.M[0]); return S;
}
const ROL = ['konsol', 'kapi', 'cay', 'is', 'cay', 'asci', 'is', 'nokta', 'is', 'cay', 'tasi', 'is', 'is', 'cay', 'kapi', 'is', 'is', 'nokta', 'is', 'is'];
const yerBul = (s, f, p) => { let e = null, k = 1e9; for (const y of s.yer) { if (y.kim && y.kim !== p || !f(y) || y.u !== undefined && y.tip !== 'siper' && s.U[y.u] && !s.U[y.u].e.alive) continue; const d = hypot(y.x - p.x, y.z - p.z) * .4 + Math.random() * 26; if (d < k) { k = d; e = y; } } return e; };
function birak(p) { if (p.st) p.st.kim = null; p.st = null; bosK.push(p.no); const i = kisi.indexOf(p); if (i >= 0) kisi.splice(i, 1); }
function adamlar(s) {
if (s.adam.length || !adamOk) return; let n = min(s.sahte ? 4 : [6, 11, 20][q], NA - kisi.length, 2 + s.yer.length); const ks = kisi.length ? 0 : (bosK = Array.from({ length: NA }, (_, i) => NA - 1 - i)); void ks;
for (const r of ROL) { if (n <= 0) break; const p = { s, no: 0, rol: r, x: 0, z: 0, yaw: 0, t: Math.random() * 60, u: 0, hiz: 0, d: '', F: 1, P: new Float32Array(KN), O: new Float32Array(KN), kep: r === 'cay' || r === 'asci' ? 1 : HS(s.no, n) > .55 && r !== 'kapi' && r !== 'nokta' ? 1 : 0, yelek: r === 'kapi' || r === 'nokta' || HS(n, s.no) > .6 ? 1 : 0, es: 0, boy: .965 + HS(n, s.no, 5) * .07, bek: 0, tepki: Math.random(), hal: 0, y: 0 }; p.kep0 = p.kep; p.ye0 = p.yelek; const y = yerBul(s, UYGUN[r], p); if (!y) continue; p.no = bosK.pop(); if (p.no === undefined) return; yerlestir(p, y); p.bek = 3 + Math.random() * 25; s.adam.push(p); kisi.push(p); n--; }
}
const UYGUN = { konsol: y => y.tip === 'konsol', kapi: y => y.tip === 'kapi', nokta: y => y.tip === 'nokta', cay: y => y.tip === 'cay', asci: y => y.tip === 'asci', tasi: y => y.tip === 'tasi', is: y => y.tip === 'is' && y.durus !== 'el', siper: y => y.tip === 'siper' };
function yerlestir(p, y) { if (p.st) p.st.kim = null; p.st = y; y.kim = p; p.x = y.x; p.z = y.z; p.yaw = y.h; p.yol = null; p.hiz = 0; }
function git(p, y, kos) { if (!y || y === p.st) return; if (p.st) p.st.kim = null; p.st = y; y.kim = p; p.yol = p.s.iz.yol(p.x, p.z, y.x, y.z); p.i = 1; p.kos = kos; }
function karar(s, p, dt) {
const h = s.hal, varis = !p.yol; if (p.hal !== h) { if ((p.tepki -= dt * (h ? 1 : .22)) > 0) return; p.hal = h; p.tepki = .1 + Math.random() * (h ? 1.6 : 1); p.es = 0; p.bek = 0; if (h) { p.kep = 0; p.yelek = 1; }
if (h === 2) { if (p.st && p.st.ko && p.st.durus !== 'el' || p.rol === 'konsol' || p.rol === 'kapi' && p.no % 2) return; git(p, yerBul(s, UYGUN.siper, p) || yerBul(s, UYGUN.is, p), 1); return; } if (h === 1) { if (p.rol === 'konsol' || p.rol === 'kapi' || p.rol === 'nokta') return; git(p, yerBul(s, y => UYGUN.is(y) && !y.kmp, p), 1); return; } p.bek = 2 + Math.random() * 5; return; }
if (!varis) return; p.bek -= dt; if (p.bek > 0) return;
if (h === 2) { p.bek = 9; return; } if (h === 1) { p.bek = 7 + Math.random() * 9; if (p.rol === 'is' || p.rol === 'tasi') git(p, yerBul(s, y => UYGUN.is(y) && !y.kmp, p), 1); return; }
p.kep = p.kep0; p.yelek = p.ye0; const elv = s.dolum || s.elver, el = elv && (p.rol === 'is' || s.elver && p.rol === 'tasi'); // a truck brings new rounds: hands are needed there
if (el) { const y = yerBul(s, y => y.tip === 'is' && y.u === elv.u, p); if (y) { git(p, y, 1); p.bek = 12; return; } }
if (p.rol === 'tasi') { if (p.es) { p.es = 0; git(p, yerBul(s, UYGUN.tasi, p) || yerBul(s, UYGUN.is, p), 0); p.bek = 3; } else { p.es = p.st && p.st.tip === 'tasi' ? 1 : 0; git(p, p.es ? yerBul(s, y => y.tip === 'is' && y.u !== undefined && y.durus === 'dur', p) || yerBul(s, UYGUN.is, p) : yerBul(s, UYGUN.tasi, p), 0); p.bek = 3; } return; }
const u = UYGUN[p.rol] || UYGUN.is; if (p.rol === 'is' || p.rol === 'cay' || p.rol === 'nokta') { const y = p.rol === 'cay' && Math.random() < .4 ? yerBul(s, UYGUN.is, p) : yerBul(s, u, p); git(p, y, 0); p.bek = p.rol === 'cay' ? 30 + Math.random() * 60 : 9 + Math.random() * 22; } else { if (!p.st || !u(p.st)) git(p, yerBul(s, u, p), 0); p.bek = 20; }
}
const tmpP = new Float32Array(KN);
function yuru(p, dt) {
const s = p.s; if (p.yol) { const h = p.kos ? 3.7 : p.es ? 1.05 : 1.35, e = p.yol[p.i]; if (s.siper && !p.kos) { p.hiz = 0; } else { const dx = e[0] - p.x, dz = e[1] - p.z, l = hypot(dx, dz), a = atan2(dx, -dz) * R2D, f = wrap180(a - p.yaw); p.yaw = wrap360(p.yaw + clamp(f, -dt * 340, dt * 340)); p.hiz = approach(p.hiz, h * (abs(f) > 50 ? .35 : 1), dt * 6); const k = min(l, p.hiz * dt); if (l > .02) { p.x += dx / l * k; p.z += dz / l * k; } p.u += k; if (l < .25 || l <= k + .02) { if (++p.i >= p.yol.length) { p.yol = null; p.hiz = 0; } } } }
else { p.hiz = 0; if (p.st) { const k = kay(5, dt); p.x += (p.st.x - p.x) * k; p.z += (p.st.z - p.z) * k; let h = p.st.h; if (p.selam > 0 && s.kam) h = atan2(s.kam[0] - p.x, -(s.kam[1] - p.z)) * R2D; p.yaw = wrap360(p.yaw + clamp(wrap180(h - p.yaw), -dt * 220, dt * 220)); } }
const g = p.hiz > .15, uz = p.st && hypot(p.st.x - p.x, p.st.z - p.z) > .5; let d = g ? p.hiz > 2.4 ? 'kos' : p.es ? 'tasi' : 'yuru' : uz ? 'dur' : p.st ? p.st.durus : 'dur'; if (s.siper && !g && (p.rol !== 'konsol')) d = 'siper'; else if (!g && p.sevin > 0) { p.sevin -= dt; d = p.st && /cay|konsol/.test(p.st.durus) ? d : 'sevin'; } else if (!g && p.selam > 0) { p.selam -= dt; d = 'selam'; } else if (!g && d === 'nobet' && s.hal === 2) d = 'siper'; if (d === 'nobet' && !p.st) d = 'dur';
p.cay = d === 'cay' || d === 'cay2' && !g; if (d !== p.d) { if (p.d) { p.O.set(p.P); p.F = 0; } p.d = d; } p.t += dt; pozYaz(d, d === 'yuru' || d === 'kos' || d === 'tasi' ? p.u : p.t, tmpP);
if (p.F < 1) { p.F = min(1, p.F + dt / .45); const f = S1(0, 1, p.F); for (let i = 0; i < KN; i++) p.P[i] = p.O[i] + (tmpP[i] - p.O[i]) * f; p.P[KI.tf] = (p.F > .5 ? tmpP : p.O)[KI.tf]; } else p.P.set(tmpP); if ((p.rol === 'kapi' || p.rol === 'nokta') && !p.P[KI.tf]) p.P[KI.tf] = -1;
}
function tepe(s, x, z) { let h = 0; for (const b of s.set) { const P = b.P; if (hypot(x - b.u.x, z - b.u.z) > 22) continue; for (let i = 0; i < P.length - 1; i++) { const a = P[i], c = P[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), w = lerp(a[3], c[3], t), u = hypot(x - a[0] - dx * t, z - a[1] - dz * t) / w; if (u < 1.16) h = max(h, lerp(a[2], c[2], t) * (1 - S1(.12, 1.12, u))); } } return h; }
let kareN = 0;
function adamGuncel(dt) {
let n = [0, 0], nr = [0, 0], up = 0; const o = V.org, lim = [260, 420, 620][q], yak = [0, 14, 34][q]; kareN++; const T0 = MA.asker_tr, T1 = MA.asker_ru; for (const A of [T0, T1]) if (A) for (const m of A.M) m.visible = false;
for (const s of sahalar) {
if (s.gor && s.d < lim && s.dal[0] && s.kur > .05) adamlar(s); if (!s.adam.length) continue; if (s.d > lim * 1.15 || !s.gor) { if (s.d > lim * 1.6) { for (const p of s.adam) birak(p); s.adam = []; } continue; }
s.kam = [o.x - s.ox, o.z - s.oz]; if (s.d < 60 && !s.hal && s.B && !s.tr) { for (const p of s.adam) if (p.rol === 'kapi' && !p.yol && !(p.selam > -30) && hypot(p.x - s.kam[0], p.z - s.kam[1]) < 28) p.selam = 3.6; else if (p.selam !== undefined && p.selam <= 0) p.selam -= dt; }
const A = s.tr ? adamKur(1) : T0; if (!A) continue; const c = s.tr ? nr : n;
for (const p of s.adam) { karar(s, p, dt); const uz = hypot(p.x + s.ox - o.x, p.z + s.oz - o.z), ad = uz > 160 ? 3 : uz > 70 ? 2 : 1; p.bir = (p.bir || 0) + dt; if ((kareN + p.no) % ad === 0 || dt === 0) { yuru(p, min(p.bir, .12)); p.bir = 0; kemik(p.P, kemD, p.no * NA * 4, p.boy); p.y = s.Zf(p.x, p.z) + .02 + tepe(s, p.x, p.z); up = 1; } if (gozE && uz < 90 && aci(p.x + s.ox - gozE.x, p.y + s.oy + 1.75 - gozE.y, p.z + s.oz - gozE.z) > ESIK) continue; const i = q && uz < yak ? 0 : 1, m = A.M[i], e = (m === A.M[0] ? c[0]++ : c[1]++), a = m.geometry.attributes, w = e * 4; a.iO.array[w] = p.x + s.ox - o.x; a.iO.array[w + 1] = p.y + s.oy - (o.y || 0); a.iO.array[w + 2] = p.z + s.oz - o.z; a.iO.array[w + 3] = p.yaw * D2R; a.iF.array[w] = p.kep; a.iF.array[w + 1] = p.yelek; a.iF.array[w + 2] = p.es && p.hiz > .1 ? 1 : p.cay ? 2 : 0; a.iF.array[w + 3] = p.no; }
}
for (const [A, c] of [[T0, n], [MA.asker_ru, nr]]) if (A) A.M.forEach((m, i) => { if (i && m === A.M[0]) return; const k = m === A.M[1] && A.M[0] === A.M[1] ? c[0] + c[1] : c[i]; m.geometry.instanceCount = k; m.visible = k > 0; if (k) { m.geometry.attributes.iO.needsUpdate = m.geometry.attributes.iF.needsUpdate = true; } }); if (up) U.uBn.value.needsUpdate = true; stat.adam = kisi.length;
}
let KOLL = [], kolS = [], kolG = null, kolT0 = 0, kolNo = 0, carpY = [];
const KBOY = { jip: 4.4, kamyon_tr: 9.2, tanker_tr: 9.2, yukleyici: 10.6, cekici_tr: 19.4, siper_r: 12.4, hisara_r: 7, korkut_r: 7 }, KON = { cekici_tr: 4.6 }; // length, and how much of it lies before the middle of the vehicle
const yolUz = P => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return S; };
function yolBul(x, z) {
let en = null; const ara = (Q_, ek) => { for (const L of Q_ || []) for (let i = 0; i < L.length - 1; i++) {
const a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / max(1, dx * dx + dz * dz), 0, 1), X = a[0] + dx * t, Z = a[1] + dz * t, d = hypot(X - x, Z - z);
if (!en || d + ek < en.p) en = { p: d + ek, d, L, i, x: X, z: Z, tali: ek > 0 };
} };
ara(GEO.roads, 0); ara(GEO.tali, 60); return en;
}
function yolBoyu(e, yon, uz) {
const L = e.L, P = [[e.x, e.z]]; let k = 0; for (let i = yon > 0 ? e.i + 1 : e.i; i >= 0 && i < L.length; i += yon) {
const a = P[P.length - 1], b = L[i], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .5) continue;
if (k + l >= uz) { const t = (uz - k) / l; P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); k = uz; break; } P.push([b[0], b[1]]); k += l;
} P.uz = k; return P.reverse();
}
function* arazi(ax, az, bx, bz, s) {
const H = 12, KN_ = 14, x0 = min(ax, bx) - KN_ * H, z0 = min(az, bz) - KN_ * H, NX = Math.ceil((abs(ax - bx)) / H) + KN_ * 2 + 1, NZ = Math.ceil((abs(az - bz)) / H) + KN_ * 2 + 1; if (NX * NZ > 40000) return null;
const K = new Float32Array(NX * NZ), G = new Float32Array(NX * NZ).fill(1e9), O = new Int32Array(NX * NZ).fill(-1), hc = (x, z) => clamp(round((z - z0) / H), 0, NZ - 1) * NX + clamp(round((x - x0) / H), 0, NX - 1), bs = hc(ax, az), e = hc(bx, bz), ex = e % NX, ez = floor(e / NX);
const sok = typeof WORLD !== 'undefined' && WORLD.sokak ? WORLD.sokak : () => 99;
const bedel = i => { if (K[i]) return K[i]; const x = x0 + (i % NX) * H, z = z0 + floor(i / NX) * H; let k = 1; if (GEO.water(x, z) || GEO.h(x, z) < .8) k = 900; else { const yd = GEO.road(x, z), eg = GEO.slope(x, z); if (yd < 8) k = .45; else { k += eg > 16 ? 60 : eg * .16; if (GEO.town(x, z) > .12) k += sok(x, z) < 2 ? 0 : 40; if (GEO.biome(x, z) === 'orman') k += 5; }
if (s) { const X = x - s.ox, Z = z - s.oz, c = s.iz.i(X, Z); if (c >= 0) { if (s.iz.d[c] > 1) k += 40; for (const u of s.U) if (hypot(u.x - X, u.z - Z) < 24) k += 25; for (const u of s.kamp) if (u.tip !== 'kapi' && hypot(u.x - X, u.z - Z) < 22) k += 25; } }
} return K[i] = k; };
const Q_ = [[0, bs]], it = (f, i) => { Q_.push([f, i]); let c = Q_.length - 1; while (c) { const p = (c - 1) >> 1; if (Q_[p][0] <= Q_[c][0]) break; const t = Q_[p]; Q_[p] = Q_[c]; Q_[c] = t; c = p; } };
const al = () => { const r = Q_[0], l = Q_.pop(); if (Q_.length) { Q_[0] = l; let c = 0; for (; ;) { let k = c * 2 + 1; if (k >= Q_.length) break; if (k + 1 < Q_.length && Q_[k + 1][0] < Q_[k][0]) k++; if (Q_[c][0] <= Q_[k][0]) break; const t = Q_[k]; Q_[k] = Q_[c]; Q_[c] = t; c = k; } } return r[1]; };
G[bs] = 0; let n = 0; while (Q_.length) { const i = al(); if (i === e) break; if (++n % 60 === 0) yield; const x = i % NX, z = floor(i / NX); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= NX || Z >= NZ) continue; const j = Z * NX + X, c = G[i] + hypot(a, b) * bedel(j); if (c < G[j]) { G[j] = c; O[j] = i; it(c + hypot(X - ex, Z - ez) * .5, j); } } }
if (O[e] < 0 && e !== bs) return null; const P = []; let dar = 0; for (let i = e; i >= 0; i = O[i]) { P.push([x0 + (i % NX) * H, z0 + floor(i / NX) * H]); if (K[i] >= 900) dar++; } if (dar > 1) return null; P.reverse(); P[0] = [ax, az]; P[P.length - 1] = [bx, bz]; const R = [P[0]]; for (let i = 2; i < P.length - 1; i += 2) R.push(P[i]); R.push(P[P.length - 1]); return R;
}
const yana = (P, o) => P.map((p, i) => { const a = P[max(0, i - 2)], b = P[min(P.length - 1, i + 2)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = typeof o === 'function' ? o(i) : o; return [p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]; });
function* kolYolu(s, hedef) {
let gir, ic, don = null; const R = 9.5;
if (s) {
const k = s.kapi, F = k || s.U[0].F, g = ver(F, .8, k ? -18 : -s.U[0].len / 2 - 40); gir = [s.ox + g[0], s.oz + g[1]]; const U_ = s.U.filter(u => u.cik && u.rol === 'rampa'), t0 = k ? [k.x, k.z] : g, T_ = [...U_.map(u => [u.cik, u]), ...(s.B2 ? [[s.B2.cik, null]] : [])];
for (const [c, u] of T_) {
const W_ = yumusat([g, ...(k ? [[k.x + k.c * .8, k.z + k.s * .8]] : []), ...s.iz.yol(t0[0], t0[1], c[0], c[1]).slice(k ? 1 : 1)], 1); yield;
for (let i = W_.length - 1; i > max(14, W_.length * .35) && !don; i -= 2) for (const yn of [-1, 1]) {
const a = W_[max(0, i - 3)], b = W_[i], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, A = []; let ok_ = 1;
for (let t = 0; t <= 1.001 && ok_; t += .05) { const w = -PI * .5 + TAU * t, r = R * (.72 + .28 * (1 - abs(2 * t - 1))), u_ = R * 1.15 + sin(w) * R * 1.15, v_ = cos(w) * r * yn; void 0; const p = [b[0] + dx * u_ - dz * v_, b[1] + dz * u_ + dx * v_]; A.push(p); if (!s.iz.bos(p[0], p[1], 2.4)) ok_ = 0; }
if (ok_) { don = { W: W_.slice(0, i + 1), A, u }; break; }
}
if (don) break;
}
if (don) ic = don.W.length; // no room inside (a single gun, a ring for shoulder arms): the column stops and turns in front of the gate
else { const b = ver(F, 0, k ? -14 : -s.U[0].len / 2 - 36); gir = [s.ox + b[0], s.oz + b[1]]; }
} else gir = [hedef.x, hedef.z];
yield; const e = yolBul(gir[0], gir[1]); let dis = null;
if (e && e.d < 1500) {
const o = V.org, A = yolBoyu(e, 1, 430), B = yolBoyu(e, -1, 430), pn = P => P.uz + min(400, hypot(P[0][0] - o.x, P[0][1] - o.z)) * .5, Y_ = pn(A) > pn(B) ? A : B; if (Y_.uz > 60) { const G = arazi(e.x, e.z, gir[0], gir[1], s); let r; while (!(r = G.next()).done) yield; if (r.value) dis = [...Y_, ...r.value.slice(1)]; }
}
if (!dis) for (let a = 0; a < 6 && !dis; a++) { // no road near: from the open country
const w = HS(kolNo, a) * TAU, x = gir[0] + sin(w) * 380, z = gir[1] + cos(w) * 380; if (GEO.water(x, z) || GEO.h(x, z) < 1) continue; const G = arazi(x, z, gir[0], gir[1], s); let r; while (!(r = G.next()).done) yield; if (r.value) dis = r.value;
}
if (!dis) return null; const icte = !!don, o = icte ? [s.ox, s.oz] : [0, 0]; { const u = yolUz(dis), son = u[u.length - 1]; let i = 0; while (i < u.length - 2 && son - u[i + 1] > 560) i++; if (i) dis = dis.slice(i); } // nobody waits for a drive of kilometres
if (!icte) { const n = dis.length, a = dis[n - 2], b = dis[n - 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; don = { A: [], u: s ? s.U.find(u => u.rol !== 'kkm') : null }; for (let t = 0; t <= 1.001; t += .05) { const w = -PI * .5 + TAU * t, r = R * (.72 + .28 * (1 - abs(2 * t - 1))), u_ = R * 1.15 + sin(w) * R * 1.15, v_ = -cos(w) * r; don.A.push([b[0] + dx * u_ - dz * v_, b[1] + dz * u_ + dx * v_]); } }
const G1 = yumusat([...dis.slice(0, -1), ...(icte ? don.W.map(p => [p[0] + o[0], p[1] + o[1]]).filter((p, i, L_) => i % 3 === 0 || i === L_.length - 1) : [dis[dis.length - 1]])], 1); yield; const n = G1.length, nk = icte ? n - ic : n, sag = i => (i < nk - 20 ? 1.9 : i < nk + 14 && icte ? lerp(1.9, 0, S1(nk - 20, nk - 8, i)) : 0) * S1(0, 16, n - i);
const K = don.A.map(p => [p[0] + o[0], p[1] + o[1]]), G2 = G1.slice().reverse(), X = [...yana(G1, sag), ...K.slice(1, -1), ...yana(G2, i => sag(n - 1 - i))], P = [X[0]];
for (let i = 1; i < X.length; i++) { const a = P[P.length - 1]; if (hypot(X[i][0] - a[0], X[i][1] - a[1]) > .7) P.push(X[i]); } yield; for (let r = 0; r < 4; r++) for (let i = 2; i < P.length - 2; i++) { P[i][0] = (P[i - 1][0] + P[i][0] * 2 + P[i + 1][0]) / 4; P[i][1] = (P[i - 1][1] + P[i][1] * 2 + P[i + 1][1]) / 4; }
for (let r = 0; r < 60; r++) { let k = 0; for (let i = 4; i < P.length - 4; i++) { const a = P[i - 3], m = P[i], b = P[i + 3], w = abs(wrap180((atan2(b[0] - m[0], -(b[1] - m[1])) - atan2(m[0] - a[0], -(m[1] - a[1]))) * R2D)); if (w > 48) { k++; for (let j = i - 2; j <= i + 2; j++) { P[j][0] = (P[j - 1][0] + P[j][0] + P[j + 1][0]) / 3; P[j][1] = (P[j - 1][1] + P[j][1] + P[j + 1][1]) / 3; } } } if (!k) break; if (r % 8 === 7) yield; }
const S = yolUz(P), son = S[S.length - 1], orta = son / 2, hz = new Float32Array(P.length); yield; for (let i = 0; i < P.length; i++) { const x = P[i][0], z = P[i][1], a = P[max(0, i - 4)], b = P[min(P.length - 1, i + 4)], w = abs(wrap180((atan2(b[0] - x, -(b[1] - z)) - atan2(x - a[0], -(z - a[1]))) * R2D)); hz[i] = min(GEO.road(x, z) < 8 ? 14 : abs(S[i] - orta) < (icte ? ic : 0) + 26 ? 5.5 : 9, max(3, 34 / max(1, w * .42))); if (i % 90 === 0) yield; }
for (let i = P.length - 2; i >= 0; i--) hz[i] = min(hz[i], sqrt(hz[i + 1] * hz[i + 1] + 2 * 1.5 * (S[i + 1] - S[i]))); return { P, S, son, orta, hz, ic: icte ? ic : 0, u: don.u };
}
function kolNokta(Y, s, o) { s = clamp(s, 0, Y.son); let i = o.i || 0; while (i > 0 && Y.S[i] > s) i--; while (i < Y.S.length - 2 && Y.S[i + 1] < s) i++; o.i = i; const t = (s - Y.S[i]) / max(.01, Y.S[i + 1] - Y.S[i]), a = Y.P[i], b = Y.P[i + 1]; o.x = lerp(a[0], b[0], t); o.z = lerp(a[1], b[1], t); o.v = Y.hz[i]; return o; }
const kolIste = (tip, B, o = {}) => { if (KOLL.length + kolS.length < [1, 2, 3][q]) kolS.push({ tip, B, o, t: 0 }); };
function kolKur(is, Y, s) {
const d = is.o.derece || 0, T_ = is.tip === 'onarim' ? ['jip', 'kamyon_tr', ...(d > 1 && q > 1 ? ['kamyon_tr'] : []), ...(d > 0 ? ['cekici_tr'] : [])] : is.tip === 'batarya' ? is.B && /korkut|hisara|gokberk/.test(is.B.key) ? ['jip', 'kamyon_tr', 'cekici_tr'] : ['jip', 'yukleyici', 'kamyon_tr'] : ['jip', 'yukleyici', 'tanker_tr', ...(d > 0 ? ['yukleyici'] : []), 'kamyon_tr'];
if (q < 1) T_.length = min(2, T_.length); else if (q < 2) T_.length = min(3, T_.length); const boy = T_.reduce((a, t) => a + KBOY[t] + 7, 0) - 7, K = { tip: is.tip, B: is.B, s, Y, A: [], hal: 'yolda', t: 0, no: ++kolNo, basla: 0, x: 0, z: 0, hedef: is.o.hedef || null };
K.dur = min(Y.son - 10, Y.orta + boy * .5); let s0 = is.o.orada ? K.dur : min(boy + 4, K.dur * .5), g = 0; for (const [i, t] of T_.entries()) {
const D = ARAC.DEF[t]; if (!D) continue; const n = D.hucre || 0, e = { id: 900100 + (K.no % 90) * 10 + i, k: 'kara', type: t, tr: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, q: [0, 0, 0, 1], hdg: 0, hiz: 0, kur: 0, vinc: 0, vincYon: 0, dorse: 0, rampa: 0, namlu: [0, 0], hucre: Array(n).fill(is.o.orada ? 0 : 1), kapak: Array(n).fill(0), ates: 99, hasar: 0, alive: true, far: 0, tepe: i === 0 || t === 'cekici_tr' ? 1 : 0, no: 520 + (K.no * 7 + i * 3) % 60, hp: 1, hpMax: 1 };
let m; try { m = ARAC.make(t, e, { lod: 'oto' }); } catch (x) { continue; } m.visible = false; V.scene.add(m); const a = { e, g: m, t, boy: KBOY[t], on: KON[t] || KBOY[t] / 2, ar: KBOY[t] - (KON[t] || KBOY[t] / 2), s: s0 - g - (KON[t] || KBOY[t] / 2), v: is.o.orada ? 0 : 8, n0: {}, n1: {}, iz: 0, yuk: null };
if (t === 'cekici_tr' && is.tip === 'onarim') { const y = Object.assign({}, e, { id: e.id + 5, type: 'kepce', namlu: [0, 0], hucre: [], kapak: [], q: [0, 0, 0, 1], tepe: 0, sabit: 1, kol: .1 }); try { a.yuk = { e: y, g: ARAC.make('kepce', y, { lod: 'oto' }) }; V.scene.add(a.yuk.g); a.yuk.g.visible = false; } catch (x) { a.yuk = null; } }
g += KBOY[t] + 7; K.A.push(a);
}
{ const uc = (d, a) => [0, .25, .5, .75, 1].map(k => { const p = kolNokta(Y, d + a.o + a.on - .4 - (a.boy - .8) * k, {}); return [p.x, p.z]; }), A = K.A.map(a => ({ o: a.s - s0, boy: a.boy, on: a.on })), bos = d => { const P = A.map(a => uc(d, a)); let m = 99; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) for (const p of P[i]) for (const r of P[j]) m = min(m, hypot(p[0] - r[0], p[1] - r[1])); return m; };
let en = K.dur, m = bos(en); if (m < 4.6) for (let d = K.dur - 3; d > max(boy + 6, K.dur - boy * .9) && m < 4.6; d -= 3) { const k = bos(d); if (k > m) { m = k; en = d; } } if (is.o.orada) for (const a of K.A) a.s += en - K.dur; K.dur = en; K.ara = m; }
if (!K.A.length) return; if (is.o.orada) { K.hal = 'vardi'; K.t = 6; } KOLL.push(K); kolYer(K, 0); BUS.emit('kol', { k: 'yolda', tip: K.tip, x: K.x, z: K.z, B: K.B });
}
const kolSil = K => { for (const a of K.A) for (const m of [a.g, a.yuk && a.yuk.g]) if (m) { V.scene.remove(m); if (m.userData.dispose) m.userData.dispose(); } if (K.s && K.s.kol === K) K.s.kol = null; };
function ekipYeri(K) { const h = K.hedef; if (!K.kep) return [h.cx - h.a[0] * 5, h.cz - h.a[1] * 5]; const p = K.kep.N[K.kep.N.length - 1], dx = h.cx - p[0], dz = h.cz - p[1], l = hypot(dx, dz) || 1; return [h.cx + dx / l * 5.5, h.cz + dz / l * 5.5]; }
function kepYol(K, a, bas, A, dx, dz, w, dor) {
const h = K.hedef, W = w && [A[0] - dz * w[0] + dx * w[1], A[1] + dx * w[0] + dz * w[1]], T = W || [h.cx, h.cz], N = bas.map(p => p.slice());
let cx = T[0] - A[0], cz = T[1] - A[1], l = hypot(cx, cz); cx /= l; cz /= l; const kos = cx * dx + cz * dz; if (!W && (kos > .86 || kos < -.3)) return null;
const g0 = W ? 6 + w[2] : 6, R = [0, 0], M = [A[0] - dx * (g0 - .5), A[1] - dz * (g0 - .5)]; let e = N[6]; // beside a lane it backs out further, so that it clears the end of the trailer
for (let i = 0; i < 3; i++) { R[0] = A[0] - dx * g0 - cx * 6; R[1] = A[1] - dz * g0 - cz * 6; if (W) { cx = W[0] - R[0]; cz = W[1] - R[1]; l = hypot(cx, cz); cx /= l; cz /= l; } }
const kos2 = (P, Q0, C, B, n, y) => { for (let i = 1; i <= n; i++) { const t = i / n, k = 1 - t, x = k * k * Q0[0] + 2 * k * t * C[0] + t * t * B[0], z = k * k * Q0[1] + 2 * k * t * C[1] + t * t * B[1], g = y < 0 ? 1 : -1; P.push(e = [x, z, atan2((e[0] - x) * g, -(e[1] - z) * g) * R2D, y]); } };
kos2(N, A, M, R, 8, -1); const S0 = W || R; let ex = h.cx - S0[0], ez = h.cz - S0[1]; const m = hypot(ex, ez); if (m < 19) return null; ex /= m; ez /= m; const son = [h.cx - ex * 11.5, h.cz - ez * 11.5];
if (W) { if (cx * ex + cz * ez < .2) return null; const d = min(7, (m - 11.5) * .5 - 1), G = [W[0] - cx * d, W[1] - cz * d], C = [W[0] + ex * d, W[1] + ez * d]; duz(N, R, G); e = G; kos2(N, G, W, C, 7, 1); duz(N, C, son); } else duz(N, R, son);
for (let i = 7; i < N.length; i++) { const p = N[i]; if (GEO.water(p[0], p[1])) return null;
if (i > 14) for (let k = 0; k < 18.6; k += 1.5) if (hypot(dor[0] - dx * k - p[0], dor[1] - dz * k - p[1]) < 3.1) return null; // its own trailer
for (const o of K.A || []) if (o !== a) for (const k of [-.5, -.25, 0, .25, .5]) if (hypot(o.e.x + sin(o.h * D2R) * o.boy * k - p[0], o.e.z - cos(o.h * D2R) * o.boy * k - p[1]) < 3.1) return null; }
let L = 0; for (let i = 1; i < N.length; i++) L += hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1]); return L < 90 ? N : null;
}
const duz = (N, a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), n = max(2, Math.ceil(l / 1.8)), h = atan2(b[0] - a[0], -(b[1] - a[1])) * R2D; for (let i = 1; i <= n; i++) N.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, h, 1]); };
function kepSur(K, a, px, pz, dt, dg) {
const h = K.hedef, y = a.yuk.e; if (K.hal !== 'vardi' || !h) return false;
if (!K.kep) {
if (K.kepYok || K.t > 3) return false; const v = a.dh * D2R, dx = sin(v), dz = -cos(v), D = ARAC.DORSE, N = [], bas = [px - dx * D.orta, pz - dz * D.orta], ayak = [px - dx * 18.2, pz - dz * 18.2];
const uz = hypot(h.cx - ayak[0], h.cz - ayak[1]); if (uz < 14 || uz > 75) { K.kepYok = 'uzak'; return false; }
for (let i = 0; i <= 6; i++) N.push([bas[0] + (ayak[0] - bas[0]) * i / 6, bas[1] + (ayak[1] - bas[1]) * i / 6, a.dh, -1]);
const yn = (h.cx - ayak[0]) * -dz + (h.cz - ayak[1]) * dx < 0 ? -1 : 1, dene = [null]; for (const o of [7, 10, 14, 19]) for (const g of [yn, -yn]) for (const f of [2, 9, 18, 30]) for (const b of [0, 6, 11]) dene.push([o * g, f, b]);
let son = null; for (const w of dene) if (son = kepYol(K, a, N, ayak, dx, dz, w, [px, pz])) break; if (!son) { K.kepYok = 'arac'; return false; }
let s = 0; son[0].push(0); for (let i = 1; i < son.length; i++) son[i].push(s += max(.05, hypot(son[i][0] - son[i - 1][0], son[i][1] - son[i - 1][1]))); K.kep = { N: son, L: s, s: 0, v: 0, iz: 0 };
}
const P = K.kep, t = K.t, sure = 74, gid = min(P.L / 2.6, 26), isb = 6 + gid, iss = sure - 7 - gid; let s, kol = .12;
if (t < 6) return false; if (t >= sure - 5) return false;
if (t < isb) s = P.L * S1(0, 1, (t - 6) / gid); else if (t > iss) s = P.L * (1 - S1(0, 1, (t - iss) / gid)); else {
const w = ((t - isb) % 7.5) / 7.5, son = floor((t - isb) / 7.5) >= floor((iss - isb) / 7.5) ? 0 : 1; s = P.L - 5.5 * son * S1(.42, .70, w) * (1 - S1(.72, 1, w)); kol = .02 + son * .62 * S1(.10, .34, w) * (1 - S1(.70, .95, w));
if (dg > 0 && K.d < 900 && w < .14 && Math.random() < dt * 9 && typeof FX !== 'undefined') FX.dust(h.cx + (y.x - h.cx) * .55, zem(h.cx, h.cz), h.cz + (y.z - h.cz) * .55, 1.1, 2);
}
let i = 1; while (i < P.N.length - 1 && P.N[i][4] < s) i++; const A = P.N[i - 1], B = P.N[i], u = clamp((s - A[4]) / (B[4] - A[4]), 0, 1), x = A[0] + (B[0] - A[0]) * u, z = A[1] + (B[1] - A[1]) * u, hd = A[2] + wrap180(B[2] - A[2]) * u, w = hd * D2R, D = ARAC.DORSE, o = V.org;
const yer = (q, r) => { const g = zem(q, r), d = (px - q) * sin(a.dh * D2R) - (pz - r) * cos(a.dh * D2R), yan = abs((q - px) * cos(a.dh * D2R) + (r - pz) * sin(a.dh * D2R)); return yan > 1.7 || d < 3 || s > P.N[8][4] ? g : g + D.y * (1 - S1(0, 1, (d - 11.65) / 2.4)); };
const y1 = yer(x + sin(w) * 1.35, z - cos(w) * 1.35), y2 = yer(x - sin(w) * 1.45, z + cos(w) * 1.45), v = dt ? (s - P.s) / dt * (B[3] || 1) : 0; P.s = s; y.x = x; y.z = z; y.y = (y1 + y2) / 2; y.hdg = hd; y.hiz = clamp(v, -6, 6); y.kol = kol; y.tepe = 1; Q.hpr(hd, atan2(y1 - y2, 2.8) * R2D, 0, y.q);
const g = a.yuk.g; g.position.set(x - o.x, y.y - (o.y || 0), z - o.z); g.quaternion.set(y.q[0], y.q[1], y.q[2], y.q[3]); g.visible = a.g.visible; if (g.visible) g.userData.update(y, dt);
P.iz += abs(v) * dt; if (P.iz > 3) { if (P.x !== undefined && K.d < 320 && WORLD.tekerlek) WORLD.tekerlek(P.x, P.z, x, z, 1); P.x = x; P.z = z; P.iz = 0; } return true;
}
function kolYer(K, dt, dg) {
const o = V.org, Y = K.Y, gc = U.uGc.value; let en = 1e9; for (const a of K.A) {
const e = a.e, r = a.t === 'cekici_tr' ? 2.6 : a.boy * .30, p = kolNokta(Y, a.s + r, a.n0), k = kolNokta(Y, a.s - r, a.n1), x = (p.x + k.x) / 2, z = (p.z + k.z) / 2, h = p.x === k.x && p.z === k.z ? a.h || 0 : atan2(p.x - k.x, -(p.z - k.z)) * R2D; if (a.h === undefined || !dt) a.h = h; const h0 = a.h; a.h = wrap360(a.h + wrap180(h - a.h) * (dt ? kay(9, dt) : 1));
e.vx = dt ? (x - e.x) / dt : 0; e.vz = dt ? (z - e.z) / dt : 0; e.x = x; e.z = z; e.y = zem(x, z); e.hdg = a.h; e.hiz = a.v; e.far = K.hal !== 'vardi' && a.v > .3 ? gc : 0; e.dortlu = K.hal === 'vardi' ? 1 : 0; Q.hpr(a.h, 0, 0, e.q);
const d = hypot(x - o.x, e.y - (o.y || 0), z - o.z); en = min(en, d); a.d = d; a.g.visible = d < 4200 && a.s > a.ar && a.s < Y.son - a.on && a.s > (K.bas || 0); a.g.position.set(x - o.x, e.y - (o.y || 0), z - o.z); a.g.quaternion.set(e.q[0], e.q[1], e.q[2], e.q[3]);
if (a.t === 'cekici_tr' && ARAC.DORSE) { // the trailer follows the pin: the longer it is, the later it turns
const D = ARAC.DORSE, w = a.h * D2R, px = x - sin(w) * D.pim, pz = z + cos(w) * D.pim; if (a.dh === undefined) a.dh = a.h; const f = dt * a.v / D.dingil; a.dh = wrap360(a.dh + sin(wrap180(a.h - a.dh) * D2R) * R2D * min(1, f)); const fr = clamp(wrap180(a.dh - a.h), -72, 72); a.dh = wrap360(a.h + fr); e.dorse = -fr;
if (a.yuk && kepSur(K, a, px, pz, dt, dg)) { /* it works on the ground */ } else if (a.yuk) { const y = a.yuk.e, v = a.dh * D2R, xx = px - sin(v) * D.orta, zz = pz + cos(v) * D.orta, yy = zem(xx, zz); y.x = xx; y.z = zz; const y1 = zem(xx + sin(v) * 5, zz - cos(v) * 5), y2 = zem(xx - sin(v) * 5, zz + cos(v) * 5); y.y = max(yy, (y1 + y2) / 2) + D.y; y.hdg = a.dh; Q.hpr(a.dh, atan2(y1 - y2, 10) * R2D, 0, y.q); a.yuk.g.position.set(xx - o.x, y.y - (o.y || 0), zz - o.z); a.yuk.g.quaternion.set(y.q[0], y.q[1], y.q[2], y.q[3]); a.yuk.g.visible = a.g.visible; if (a.yuk.g.visible) a.yuk.g.userData.update(y, dt); }
}
if (a.g.visible) a.g.userData.update(e, dt); void h0;
if (a.g.visible && a.v > 1 && d < 2500) { a.iz += a.v * dt; if (a.iz > 3) { if (a.ix !== undefined && d < 320 && WORLD.tekerlek && GEO.road(x, z) > 7) WORLD.tekerlek(a.ix, a.iz_, x, z, 1); a.ix = x; a.iz_ = z; a.iz = 0; if (dg > 0 && typeof FX !== 'undefined' && FX.dust && a.v > 3.5 && GEO.road(x, z) > 7 && Math.random() < .8) FX.dust(x - sin(a.h * D2R) * a.boy * .4, e.y, z + cos(a.h * D2R) * a.boy * .4, .45 + a.v * .07, 2); } }
} K.d = en; const b = K.A[K.A.length >> 1].e; K.x = b.x; K.y = b.y; K.z = b.z;
}
function kolGit(K, dt, dg) {
const Y = K.Y, kirmizi = goster.h === 2; K.t += dt; const L = K.A[0], sur = K.hal === 'dondu', dr = K.hal === 'yolda' ? K.dur : 1e9;
K.A.forEach((a, i) => {
const n = kolNokta(Y, a.s + a.on * .6, a.n0); let hd = n.v * (kirmizi ? 1.25 : 1); if (i === 0) hd = min(hd, sqrt(2 * 1.3 * max(0, dr - a.s))); else { const o = K.A[i - 1], b = o.s - a.s - o.ar - a.on, ist = 6 + a.v * .7; hd = min(max(hd, o.v), max(0, o.v + (b - ist) * .5)); if (b < 3.2) hd = min(hd, o.v * .5); if (!sur && K.hal === 'vardi' && b < 7.5) hd = 0; }
if (K.hal === 'vardi') { if (i === 0) hd = 0; } if (sur && K.t < .9 * i) hd = 0; a.v = approach(a.v, hd, dt * (hd < a.v ? 3.2 : 1.5)); if (a.v < .02 && hd < .02) a.v = 0; a.s += a.v * dt;
});
if (K.hal === 'yolda' && L.v < .06 && K.dur - L.s < 1.5) { K.hal = 'vardi'; K.t = 0; BUS.emit('kol', { k: 'vardi', tip: K.tip, x: K.x, z: K.z, B: K.B }); }
if (K.hal === 'vardi') {
if (K.tip === 'onarim' && K.hedef) { const h = K.hedef; if (!K.ekip && K.t > .6) { K.ekip = 1; K.ey = ekipYeri(K); if (typeof HEDEF !== 'undefined' && HEDEF.ekip) HEDEF.ekip(K.ey[0], K.ey[1], K.kep ? 62 : 40, q ? 9 : 5); if (dg > 0 && typeof FX !== 'undefined' && FX.sondur) FX.sondur(h.cx, h.cz, 22, 7); } if (dg > 0 && K.d < 500 && K.t > 8 && (K.kv = (K.kv || 0) - dt) < 0) { K.kv = .5 + Math.random() * 1.6; const w = Math.random() * TAU, x = K.ey[0] + cos(w) * 5, z = K.ey[1] + sin(w) * 4; if (typeof FX !== 'undefined') FX.dust(x, zem(x, z), z, .32, 1); /* shovels */ } }
const s = K.s, sure = kirmizi ? 7 : K.tip === 'onarim' ? K.kep ? 74 : 46 : 26; if (s && !s.dolum && Y.u) s.kol = K; if (s && s.kol === K) s.elver = kirmizi ? null : { u: s.U.indexOf(Y.u) };
for (const a of K.A) { const e = a.e, bit = K.t > sure - 5; if (a.t === 'yukleyici') { const c = K.t; if (a.yon === undefined) { const h = Y.u && s ? wrap180(atan2(s.ox + Y.u.x - e.x, -(s.oz + Y.u.z - e.z)) * R2D - e.hdg) : 80; a.yon = h < 0 ? -95 : 95; } e.vinc = bit ? max(0, e.vinc - dt * .4) : min(1, max(0, c - 2) / 4); e.vincYon = a.yon * S1(4, 7, c) * (1 - .5 * S1(12, 15, c) + .5 * S1(18, 21, c)); e.kur = e.vinc; if (c > 13) e.hucre[0] = 0; if (c > sure - 6) e.hucre[1] = 0; } if (a.t === 'cekici_tr') e.rampa = approach(e.rampa, K.t > sure - 3.4 ? 0 : 1, dt * .3); }
if (K.t > sure) { K.hal = 'dondu'; K.t = 0; if (s) s.elver = s.kol = null; for (const a of K.A) { a.e.vinc = a.e.kur = 0; a.e.rampa = 0; } }
}
kolYer(K, dt, dg); if (K.A[K.A.length - 1].s > Y.son - 6 || K.hal === 'dondu' && K.t > 240 || K.s && SH.get(K.s.key) !== K.s && K.hal !== 'dondu' && K.d > 900) { BUS.emit('kol', { k: 'gitti', tip: K.tip, x: K.x, z: K.z, B: K.B }); K.bitti = 1; }
}
function kol(dg) {
const t = typeof performance !== 'undefined' ? performance.now() : 0, gd = clamp((t - kolT0) / 1000, 0, .1); kolT0 = t; if (!KOLL.length && !kolS.length) return; const f = typeof OPS !== 'undefined' && OPS.S && OPS.S.faz, dt = dg > 0 ? dg : f === 'ara' || f === 'hazirlik' ? gd : 0;
if (!kolG && kolS.length) { const is = kolS[0], s = is.tip === 'onarim' && is.o.hedef ? null : is.B ? SH.get('B' + is.B.id) : null; is.t += gd; if (is.tip !== 'onarim' && !s) { if (is.t > 12) kolS.shift(); } else kolG = { is, s, g: kolYolu(s, is.o.hedef) }; }
if (kolG) { const t0 = performance.now(); try { let r; do r = kolG.g.next(); while (!r.done && performance.now() - t0 < (dg > 0 ? 2 : 5)); if (r.done) { const G = kolG; kolG = null; kolS.shift(); if (r.value) kolKur(G.is, r.value, G.s); else stat.kolYok = (stat.kolYok || 0) + 1; } } catch (x) { console.error('MEVZI kol', x); kolG = null; kolS.shift(); } }
if (dt <= 0) { for (const K of KOLL) kolYer(K, 0, 0); return; } for (const K of KOLL) kolGit(K, dt, dg); for (let i = KOLL.length - 1; i >= 0; i--) if (KOLL[i].bitti) { kolSil(KOLL[i]); KOLL.splice(i, 1); }
}
let barG = null, barM = null, barT = 0;
function barKur() {
const P = [], C = [], n = 8, r = .05, kutu = (x0, x1, y0, y1, z0, z1, c) => { const k = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]; for (const f of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [1, 2, 6, 5], [0, 4, 7, 3]]) for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...k[f[i]]); C.push(...c); } };
for (let i = 0; i < 9; i++) for (let j = 0; j < n; j++) { const a = j / n * TAU, b = (j + 1) / n * TAU, x0 = .15 + i * .62, x1 = x0 + .62, c = i & 1 ? [.70, .68, .62] : [.42, .022, .016], q0 = [cos(a) * r, sin(a) * r], q1 = [cos(b) * r, sin(b) * r]; for (const p of [[x0, ...q0], [x1, ...q1], [x1, ...q0], [x0, ...q0], [x0, ...q1], [x1, ...q1]]) { P.push(...p); C.push(...c); } }
kutu(-.55, -.12, -.17, .17, -.12, .12, [.05, .052, .045]); kutu(-.14, .2, -.06, .06, -.06, .06, [.05, .052, .045]);
barG = new THREE.BufferGeometry(); barG.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); barG.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); barG.computeVertexNormals(); barM = new THREE.MeshLambertMaterial({ vertexColors: true });
}
function bariyer(dg) {
const t = performance.now(), dt = max(dg || 0, clamp((t - barT) / 1000, 0, .1)); barT = t; if (q < 2) { for (const s of sahalar) if (s.brM) s.brM.visible = false; return; } for (const s of sahalar) {
if (!s.kapi || s.tr) continue; const yakin = s.gor && s.dal[0] && s.d < 260 && s.kur >= 1; if (!yakin) { if (s.brM) s.brM.visible = false; continue; }
if (!s.brM) { const p = s.esya.find(e => e.ad === 'mv_bariyer'); if (!p) continue; if (!barG) barKur(); const m = s.brM = new THREE.Mesh(barG, barM), w = p.h * D2R; m.name = 'mevzi_bariyer'; m.castShadow = true; m.position.set(p.x + .26 * sin(w), s.Zf(p.x, p.z) + .95, p.z - .26 * cos(w)); m.rotation.order = 'YXZ'; m.rotation.y = -w; s.g.add(m); s.br = 0; }
const X = s.ox + s.kapi.x, Z = s.oz + s.kapi.z; let ac = DO && DO.s === s && hypot(DO.e.x - X, DO.e.z - Z) < 17; for (const K of KOLL) if (K.d < 2000) for (const a of K.A) if (a.v > .1 && hypot(a.e.x - X, a.e.z - Z) < 13 + a.boy * .6) ac = true;
s.br = approach(s.br, ac ? 1 : 0, dt * (ac ? .75 : .4)); s.brM.visible = true; s.brM.rotation.z = S1(0, 1, s.br) * 1.40;
}
}
function kolDene(p) { const h = kolHedef(p), G = kolYolu(null, h); let r; do r = G.next(); while (!r.done); if (!r.value) return null; kolKur({ tip: 'onarim', B: null, o: { derece: 1, hedef: h } }, r.value, null); return KOLL.pop(); }
function kolTemiz() { for (const K of KOLL) kolSil(K); KOLL.length = 0; kolS.length = 0; kolG = null; carpY.length = 0; }
function kolSec(n) { const L = sahalar.filter(s => s.B && !s.tr && !s.sahte && s.kapi && s.B.durum === 'hazir' && !KOLL.some(K => K.s === s && K.hal !== 'dondu')); return L.sort((a, b) => a.d - b.d).slice(0, n).map(s => s.B); }
function kolHedef(p) { const e = yolBul(p[0], p[1]), l = e ? max(1, e.d) : 1, a = e && e.d > 30 ? [(e.x - p[0]) / l, (e.z - p[1]) / l] : [.8, .6]; return { x: p[0] + a[0] * 24, z: p[1] + a[1] * 24, cx: p[0], cz: p[1], a }; }
function kolDinle() {
BUS.on('ikmal', () => { if (q > 0 && carpY.length) { const p = carpY.pop(); kolIste('onarim', null, { derece: q > 1 ? 1 : 0, hedef: kolHedef(p) }); } for (const B of kolSec([1, 1, 2][q])) kolIste('muhimmat', B, { derece: 0 }); });
BUS.on('carp', d => { if (d && d.tr === 1 && !d.film && d.x !== undefined && d.hedef && d.hedef.ad && GEO.h(d.x, d.z) > 1) { carpY.push([d.x, d.z]); if (carpY.length > 6) carpY.shift(); } });
BUS.on('komut', d => {
const r = d && d.k === 'iste' && d.r; if (!r || !W.on) return; if (r.id === 'muhimmat') for (const B of kolSec([1, 1, 2][q])) kolIste('muhimmat', B, { derece: 1 + (r.derece || 0) });
else if (r.id === 'batarya') { const B = SAVUN.bat[SAVUN.bat.length - 1]; if (B && !B.tr) kolIste('batarya', B, { orada: 1 }); }
else if (r.id === 'onarim') { const p = carpY[carpY.length - 1], o = { derece: r.derece || 0 }; if (p) { o.hedef = kolHedef(p); kolIste('onarim', null, o); } else { const B = kolSec(1)[0]; if (B) kolIste('onarim', B, o); } }
});
BUS.on('faz', d => { if (d && d.k === 'hazirlik') kolTemiz(); });
}
const NP = 72; let IS = null, puf = [];
function isikKur() {
const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const a of ['iA', 'iC']) { const t = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a, t); } g.instanceCount = 0;
const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uNo: U.uNo }, vertexShader: 'attribute vec4 iA, iC; varying vec2 vQ; varying vec4 vC; varying float vS; void main(){ vQ = position.xy; vC = iC; vS = iA.x * .37 + iA.w; vec4 p = viewMatrix * vec4(iA.xyz, 1.); float k = iC.a > 0. ? 1. : max(1., -p.z * .012); p.xy += position.xy * abs(iA.w) * k; p.z += iC.a > 0. ? 0. : .5; gl_Position = projectionMatrix * p; }',
fragmentShader: 'uniform sampler2D uNo; varying vec2 vQ; varying vec4 vC; varying float vS; void main(){ float d = dot(vQ, vQ); if (d > 1.) discard; if (vC.a > 0.) { float n = texture2D(uNo, vQ * .22 + vS).r; float a = vC.a * (1. - d) * smoothstep(.25, .75, n + .25 * (1. - d)); gl_FragColor = vec4(vC.rgb * a, a); } else { float k = pow(1. - sqrt(d), 3.); gl_FragColor = vec4(vC.rgb * (k + 2.5 * smoothstep(.02, .0, d)), 0.); } }' });
IS = new THREE.Mesh(g, m); IS.frustumCulled = false; IS.renderOrder = 12; IS.userData.noShadow = true; IS.name = 'mevzi_isik'; V.scene.add(IS);
}
function duman(dt) {
for (const s of sahalar) { if (!s.gor || s.d > 380 || s.kur < 1) continue; if (!s.bacalar) { s.bacalar = []; if (s.duman) s.bacalar.push([...s.duman, .34, .15, .42]); for (const e of s.esya) if (e.ad === 'jenerator') s.bacalar.push([e.x, 2.05, e.z, .13, .24, .10]); } s.bacalar.forEach((b, i) => { b.t = (b.t || 0) - dt; if (b.t > 0 || puf.length > 44) return; b.t = b[4] * 1.6; puf.push({ x: s.ox + b[0], y: s.oy + s.Zf(b[0], b[2]) + b[1], z: s.oz + b[2], r: b[3] * .5, v: .9 + Math.random() * .4, t: 0, o: b[5] * (i ? 0 : 1) || b[5], T: b[5] > .3 ? 6 : 1.8 }); }); }
const e = typeof WORLD !== 'undefined' && WORLD.env, w = e && e.wind; let wx = 1.2, wz = .5; if (w) { if (w.x !== undefined) { wx = w.x; wz = w.z || 0; } else if (Array.isArray(w)) { wx = w[0]; wz = w[1]; } } U.uRz.value.set(wx, wz); const k = kay(.9, dt);
for (let i = puf.length - 1; i >= 0; i--) { const p = puf[i]; p.t += dt; if (p.t > p.T) { puf.splice(i, 1); continue; } p.vx = (p.vx || 0) + (wx * .5 - (p.vx || 0)) * k; p.vz = (p.vz || 0) + (wz * .5 - (p.vz || 0)) * k; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.v * dt; p.v *= 1 - .22 * dt; p.r += dt * (p.T > 3 ? .24 : .30); }
}
let DO = null;
function dolum(dt) {
if (DO) {
const D = DO, e = D.e, s = D.s; if (SH.get(s.key) !== s && !D.bit) { D.bit = 1; } const n = D.P.length - 1; let hd = D.don ? 0 : 1; if (hd) { D.hiz = approach(D.hiz, clamp((n - D.k) * .55, .5, 8.5), dt * 4); D.k = min(n, D.k + D.hiz * dt); if (D.k >= n - .05) { D.don = .001; D.hiz = 0; } } else { D.don += dt; const bit = D.don > 7 && (!(D.r.dol > 0) || D.don > 26) || D.bit; if (bit) { D.hiz = approach(D.hiz, 4.5, dt * 1.6); D.k -= D.hiz * dt; } const c = D.don; e.vinc = bit ? max(0, (e.vinc || 0) - dt * .5) : min(1, c / 3); e.vincYon = D.yon * (e.vinc < .6 ? 0 : S1(3, 5.5, c) - .55 * S1(9, 11, c) + .55 * S1(13, 15, c)); e.kur = e.vinc; if (D.k <= 0) { V.scene.remove(D.g); if (D.g.userData.dispose) D.g.userData.dispose(); s.dolum = null; DO = null; return; } }
const i = min(n - 1, floor(D.k)), f = D.k - i, a = D.P[i], b = D.P[i + 1], x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), h = atan2(b[0] - a[0], -(b[1] - a[1])) * R2D; D.h = D.h === undefined ? h : wrap360(D.h + wrap180(h - D.h) * kay(2.5 + D.hiz * .5, dt)); e.x = x + s.ox; e.z = z + s.oz; e.y = zem(e.x, e.z); e.hdg = D.h; e.hiz = D.don ? -D.hiz : D.hiz; if (D.don && !D.hiz) e.hiz = 0; Q.hpr(D.h, 0, 0, e.q); if (D.hiz > 3 && Math.random() < dt * 3 && typeof FX !== 'undefined' && FX.dust && s.d < 300) FX.dust(e.x, e.y, e.z, .5);
D.iz = (D.iz || 0) + D.hiz * dt; if (D.iz > 3 && WORLD.tekerlek) { if (D.sx !== undefined) WORLD.tekerlek(D.sx, D.sz, e.x, e.z, 1); D.sx = e.x; D.sz = e.z; D.iz = 0; } D.g.position.set(e.x - V.org.x, e.y - (V.org.y || 0), e.z - V.org.z); D.g.quaternion.set(e.q[0], e.q[1], e.q[2], e.q[3]); D.g.visible = s.d < 900; D.g.userData.update(e, dt); return;
}
if (!isS || isS.d > 700 || isS.sahte || isS.kur < 1) return; for (const r of isS.R || []) { if (!(r.dol > 0) || !(r.dol < .6) || !r.e || !r.e.alive) continue; const u = isS.U.find(o => o.e === r.e); if (!u || u.rol !== 'rampa' || u.xr === undefined) continue;
const F = u.F, xl = u.wid / 2 + 3.1, k = isS.kapi, bas = k ? ver(k, 0, -16) : ver(F, xl + 2, -u.len / 2 - 60), on = ver(F, xl, -u.len / 2 - 13), P = [bas, ...(k ? [[k.x, k.z]] : []), ...isS.iz.yol(k ? k.x : bas[0], k ? k.z : bas[1], on[0], on[1]).slice(1), ver(F, xl, -u.len / 2 - 4), ver(F, xl, -1), ver(F, xl, u.len * .22)]; const e = { id: 900000 + noS, k: 'kara', type: 'yukleyici', tr: 0, x: 0, y: 0, z: 0, q: [0, 0, 0, 1], hdg: 0, hiz: 0, kur: 0, vinc: 0, vincYon: 0, namlu: [0, 0], hucre: [1, 1], kapak: [0, 0], ates: 99, hasar: 0, alive: true, far: 0, tepe: 1, no: 512, hp: 1, hpMax: 1 };
let g; try { g = ARAC.make('yukleyici', e, { lod: 'oto' }); } catch (x) { return; } V.scene.add(g); DO = { s: isS, r, e, g, P: yumusat(P, 1), k: 0, hiz: 6, don: 0, yon: 90 }; isS.dolum = { u: isS.U.indexOf(u) }; return; }
}
let elle = null, stat = { saha: 0, adam: 0, ucgen: 0, cizim: 0, ms: 0, kurMs: 0 }; const HAL = { beyaz: 0, sari: 1, kirmizi: 2 };
function durum() {
if (elle) return HAL[elle] || 0; const O = typeof OPS !== 'undefined' && OPS.S; if (O && O.sirElle) return 2; const h = typeof OPS !== 'undefined' && OPS.S && OPS.S.hal; if (h && HAL[h] !== undefined) return HAL[h];
let k = 0; if (typeof RADAR !== 'undefined' && RADAR.iz && isS) try { for (const z of RADAR.iz(0)) { if (!(z.tehdit > 45)) continue; const d = hypot(z.x - isS.x, z.z - isS.z); if (d < 32000) return 2; if (d < 90000) k = 1; } } catch (e) { } return k;
}
const gk = (u, r, g, b) => u.value.setRGB(r, g, b); let nLamba = [];
function hava(dt) {
const e = typeof WORLD !== 'undefined' && WORLD.env || {}, k = e.wx !== hava.wx ? (hava.wx = e.wx, 1) : kay(.5, dt), h = U.uHv.value; h.x += (clamp(max(e.rain || 0, (e.snow || 0) * .25), 0, 1) - h.x) * k; h.y += (clamp(e.snow || 0, 0, 1) * .9 - h.y) * k; const H = V.hemi; if (H) { U.uGok.value.copy(H.color).multiplyScalar(H.intensity); U.uYer.value.copy(H.groundColor).multiplyScalar(H.intensity); } if (V.sunLight) { U.uGun.value.copy(V.sunLight.color).multiplyScalar(V.sunLight.intensity * .32); if (V.sunDir) U.uGy.value.copy(V.sunDir); }
const o = V.org, ik = GEO.iklim ? GEO.iklim(o.x, o.z) : 'ova'; if (ik !== hava.ik) { hava.ik = ik; const c = { ova: [.205, .150, .098], dag: [.185, .150, .115], col: [.46, .32, .19], ada: [.25, .185, .12] }[ik] || [.205, .150, .098], d = { ova: [.36, .335, .30], dag: [.33, .325, .32], col: [.50, .40, .28], ada: [.40, .36, .30] }[ik] || [.36, .335, .30]; gk(U.uTk, ...c); gk(U.uCk, ...d.map(v => v * .62)); }
const n = clamp(e.night === undefined ? 0 : e.night, 0, 1), el = e.el === undefined ? 30 : e.el, gc = max(n, S1(4, -3, el)); U.uGc.value = gc; U.uAl.value = max(n, S1(6, 30, el)); U.uLm.value = approach(U.uLm.value, goster.h === 2 || typeof OPS !== 'undefined' && OPS.S && OPS.S.karart ? 0 : gc, dt * 2.5); const L = nLamba, krt = !!(typeof OPS !== 'undefined' && OPS.S && OPS.S.karart); L.length = 0; if (gc > .03) for (const s of sahalar) { if (!s.gor || s.d > 700 || s.kur < 1) continue; for (const l of s.isik) { if (gozE && aci(s.ox + l.x - gozE.x, s.oy + s.Zf(l.x, l.z) + l.y - gozE.y, s.oz + l.z - gozE.z) > ESIK) continue; const X = s.ox + l.x - o.x, Y = s.oy + s.Zf(l.x, l.z) + l.y - (o.y || 0), Z = s.oz + l.z - o.z; const kr = s.hal === 2 || s.siper || krt; l.p = l.p === undefined ? 1 : approach(l.p, kr ? (l.ko ? .35 : l.dir && !krt ? .45 : l.far && !krt ? .9 : 0) : 1, dt * (kr ? 6 : .7)); l.kz = approach(l.kz || 0, kr && !l.far ? 1 : 0, dt * 4); if (l.p > .01) L.push([hypot(X, Y, Z), X, Y, Z, l, gc]); } } L.sort((a, b) => a[0] - b[0]);
if (typeof FX !== 'undefined' && FX.sabit) { const l = L.find(l => l[4].dir); if (l && l[0] < 260) { const S = FX.sabit, m = l[4]; S.x = l[1] + o.x; S.y = l[2] + 1.5 + (o.y || 0); S.z = l[3] + o.z; S.p = 1.5 * m.p * gc; S.r = 1; S.g = lerp(.84, .16, m.kz); S.b = lerp(.60, .06, m.kz); } }
for (let i = 0; i < NIS; i++) { const l = L[i], u = U.uIs.value[i], c = U.uIr.value[i]; if (!l) { u.w = 0; continue; } const m = l[4]; u.set(l[1], l[2], l[3], m.k * m.p * gc * 5.2); gk({ value: c }, m.r, lerp(m.g, .10, m.kz), lerp(m.b, .05, m.kz)); }
}
function isikYaz() {
if (typeof FX !== 'undefined' && FX.sars && FX.saat) { const S = FX.sars, t = FX.saat() - S.t; U.uSr.value.set(S.x - V.org.x, S.z - V.org.z, 0, t >= 0 && t < 5 ? min(1.6, S.g || 1) * Math.exp(-t * 1.1) * S1(0, .12, t) : 0); }
if (!IS) return; const a = IS.geometry.attributes, o = V.org; let n = 0; const y = (x, y_, z, r, c0, c1, c2, c3) => { if (n >= NP) return; const i = n++ * 4; a.iA.array[i] = x; a.iA.array[i + 1] = y_; a.iA.array[i + 2] = z; a.iA.array[i + 3] = r; a.iC.array[i] = c0; a.iC.array[i + 1] = c1; a.iC.array[i + 2] = c2; a.iC.array[i + 3] = c3; };
const G = U.uGok.value, S = U.uGun.value; puf.sort((p, r) => hypot(r.x - o.x, r.z - o.z) - hypot(p.x - o.x, p.z - o.z)); for (const p of puf) { const f = p.t / p.T, al = p.o * S1(0, .12, f) * (1 - f) * (1 - f * .3); y(p.x - o.x, p.y - (o.y || 0), p.z - o.z, p.r, G.r * .42 + S.r * .34, G.g * .42 + S.g * .34, G.b * .42 + S.b * .34, al); }
for (const l of nLamba) { const m = l[4]; if (m.far) continue; /* the pool of the head lamps: only the light on the gravel, the lamps themselves belong to the truck */ const k = m.k * m.p * l[5] * .55 / (1 + l[0] * .004); y(l[1], l[2], l[3], .55 + .35 * m.k, k * m.r, k * lerp(m.g, .1, m.kz), k * lerp(m.b, .05, m.kz), 0); }
IS.geometry.instanceCount = n; IS.visible = n > 0; if (n) a.iA.needsUpdate = a.iC.needsUpdate = true;
}
function hazirla() {
if (ok || bozuk) return ok; if (typeof THREE === 'undefined' || typeof V === 'undefined' || !V || !V.scene || !V.renderer || typeof ARAC === 'undefined') return false;
try {
const t0 = performance.now(), C3 = () => new THREE.Color(1, 1, 1), n = q > 1 ? 512 : 256; for (const k of ['uGok', 'uYer', 'uGun', 'uTz', 'uTk', 'uCk']) U[k].value = C3(); U.uGy.value = new THREE.Vector3(0, 1, 0); U.uHv.value = new THREE.Vector2(0, 0); U.uRz.value = new THREE.Vector2(1, .5); U.uSr.value = new THREE.Vector4(0, 0, 0, 0); U.uEk.value = 1; for (let i = 0; i < NIS; i++) { U.uIs.value.push(new THREE.Vector4(0, 0, 0, 0)); U.uIr.value.push(C3()); }
{ const Y = typeof JETS !== 'undefined' && JETS.kit && JETS.kit.yuzey && JETS.kit.yuzey.U; if (Y) for (const k of ['uEnvC', 'uEnvE', 'uEv']) if (Y[k]) U[k] = Y[k]; } // the mirror picture of the sky that the vehicles use too
const A = ARAC.atlas(); U.uAt.value = A.t1; U.uRe.value = A.t2; U.uNo.value = lekeDoku(); U.uCa.value = cakilDoku(n); U.uTo.value = toprakDoku(n); U.uKs.value = kesDoku(); U.uAg.value = agDoku(); esyaKur();
const D = ARAC.DEF.asker, gl = V.renderer.capabilities; if (D && D.kemik && Array.from({ length: 17 }, (_, i) => D.kemik['i' + i]).every(x => x && x[1]) && (gl.isWebGL2 || gl.floatVertexTextures)) { PIV = Array.from({ length: 17 }, (_, i) => D.kemik['i' + i][1]); adamOk = true; adamKur(0); } isikKur(); dinle(); ok = true; stat.hazirMs = round(performance.now() - t0);
} catch (e) { bozuk = true; console.error('MEVZI', e); } return ok;
}
function dinle() {
if (dinle.t || typeof BUS === 'undefined') return; dinle.t = 1; const bul_ = f => { for (const s of sahalar) if (f(s)) return s; };
BUS.on('ates', o => { const s = o.B && SH.get('B' + o.B.id); if (s) { s.siper = o.top ? max(s.siper || 0, .8) : 5; s.ruz = T; } }); BUS.on('firlat', o => { const r = o.rampa, s = r && bul_(s => s.R && s.R.includes(r)); if (s) { s.siper = 6; s.ruz = T; } });
kolDinle();
BUS.on('onle', o => { if (!o || !o.B || o.tam === 0) return; const s = SH.get('B' + o.B.id); if (s && !s.siper) for (const p of s.adam) if (!p.yol && Math.random() < .5 && s.hal < 2) p.sevin = 2 + Math.random() * 2; });
}
function once(s) { let n = 0; for (const o of sahalar) if (!o.tr && (o.dal[0] || o.d < s.d) && o !== s) n++; return s.d > 9e4 || n >= [3, 5, 7][q]; }
function isle(ms, hep) { // building in small steps, the nearest place first
const t0 = performance.now(); let n = 0; while (performance.now() - t0 < ms && n++ < 4000) {
if (!isG) { let e = null, k = 1e9; for (const s of sahalar) { for (const l of [1, 0]) { if (s.dal[l] && !(s.esk && s.esk[l]) || l === 0 && (hep ? s !== hep : s.d > [130, 260, 420][q] && (s.tr || s.dal[0] || once(s))) || l === 1 && s.d > (hep ? 1e7 : 1500)) continue; const p = s.d + (l ? 0 : 60); if (p < k) { k = p; e = [s, l]; } } } if (!e) { stat.bekle = 0; return false; } isler_ = e[0]; isG = ori(e[0], e[1]); stat.bekle = 1; }
try { if (isG.next().done) isG = null; } catch (e) { console.error('MEVZI', e); isler_.dal[0] = isler_.dal[0] || {}; isler_.dal[1] = isler_.dal[1] || {}; isler_.esk = null; isG = null; } if (isler_ && SH.get(isler_.key) !== isler_) isG = null;
} stat.kurMs += performance.now() - t0; return true;
}
let isler_ = null;
let gozE = null;
function goster(dt) {
gozE = goz();
const o = V.org, YK = [42, 80, 135][q]; isS = null; let k = 1e9, uc = 0, cz = 0; for (const s of [...sahalar, ...izler]) {
{ let m = 1e9; const X = o.x - s.ox, Z = o.z - s.oz; for (const u of s.U) m = min(m, hypot(u.x - X, u.z - Z)); for (const u of s.kamp) m = min(m, hypot(u.x - X, u.z - Z)); s.d = hypot(m, (s.oy - (o.y || 0)) * .8); } if (!s.gitti && s.d < k) { k = s.d; isS = s; } s.gor = s.d < 1200 || s.d < 3600 && s.dal[0]; s.g.visible = !!s.gor; if (!s.gor) continue; s.g.position.set(s.ox - o.x, s.oy - (o.y || 0), s.oz - o.z);
const du = s.g0.durum; if (s.gitti) s.kur = max(0, s.kur - dt * .4); else if (du === 'topla') s.kur = max(0, s.kur - dt * .12); else if (s.dal[0] || s.dal[1]) s.kur = min(1, s.kur + dt * (s.kur < 1 ? .16 : 1)); s.siper = max(0, (s.siper || 0) - dt); if (!s.siper) s.siper = 0;
const yk = s.dal[0] && (s.d < YK || !s.dal[1]) ? 0 : 1; for (let l = 0; l < 2; l++) { const M = s.m[l]; if (!M) continue; const g = l === yk && s.d < 1200; if (M.kati) { const b = s.dal[l].mBank, n = M.kati.userData.n; M.kati.visible = g; M.kati.geometry.setDrawRange(0, s.kur >= 1 ? n : floor((b + (n - b) * s.kur) / 3) * 3); if (g) { uc += n / 3; cz++; } } if (M.kes) { const b = s.dal[l].xBank, n = M.kes.userData.n; M.kes.visible = g; M.kes.geometry.setDrawRange(0, s.kur >= 1 ? n : floor((b + (n - b) * s.kur) / 3) * 3); if (g) { uc += n / 3; cz++; } } if (M.ince) { M.ince.visible = g && s.d < 140; const n = M.ince.userData.n; M.ince.geometry.setDrawRange(0, floor(n * s.kur / 3) * 3); if (M.ince.visible) { uc += n / 3; cz++; } } if (M.zemin) { M.zemin.visible = s.d < [700, 1600, 3600][q]; if (M.zemin.visible) { M.zemin.geometry.setDrawRange(0, s.kur < .3 || gozE && s.d < 260 ? s.dal[l].zN : M.zemin.userData.n); uc += M.zemin.userData.n / 3 || 0; cz++; } } }
if (s.d < 260) suz(s, gozE); else if (s.dal[0] && s.dal[0].suz || s.dal[1] && s.dal[1].suz) suz(s, null);
s.hal = s.g0.durum === 'yok' ? 2 : s.g0.durum === 'topla' ? 1 : s.sahte ? 0 : goster.h;
} stat.saha = sahalar.length; stat.ucgen = round(uc); stat.cizim = cz;
}
goster.h = 0; let sayT = 0; const zip = { x: 1e9, z: 0, t: 0 };
function update(dt) {
if (bozuk || !hazirla()) return; if (V.q !== undefined && V.q !== q) quality(V.q); const t0 = performance.now(); dt = min(dt || 0, .1); T += dt; U.uT.value = T % 3600; sayT -= dt;
const zo = V.org; if (hypot(zo.x - zip.x, zo.z - zip.z) > 120) { zip.t = 1.2; sayT = 0; } zip.x = zo.x; zip.z = zo.z; zip.t -= dt;
if (sayT <= 0) { sayT = .45; bul(); goster.h = durum(); }
if (!sahalar.length && !izler.length) { if (IS) IS.visible = false; kol(dt); for (const k in MA) for (const m of MA[k].M) m.visible = false; return; } goster(dt);
if (zip.t > 1.1) cigne();
isle(isS && !isS.dal[0] && isS.d < 130 ? zip.t > 0 || acele ? 26 : 7 : q > 1 ? 3 : 2); acele = 0; hava(dt); duman(dt); adamGuncel(dt); dolum(dt); isikYaz(); kol(dt); bariyer(dt); stat.ms = stat.ms * .95 + (performance.now() - t0) * .05;
}
function onden(x, z) {
if (!ok || bozuk) return; for (const s of sahalar) { let m = 1e9; for (const u of [...s.U, ...s.kamp]) m = min(m, hypot(u.x + s.ox - x, u.z + s.oz - z)); s.d = m; }
cigne();
}
let acele = 0; const eksik = () => { const e = ok && !bozuk && isS && !isS.dal[0] && isS.d < 130; if (e) acele = 1; return !!e; };
function clear() { for (const s of [...SH.values(), ...izler]) sil(s); SH.clear(); izler.length = 0; sahalar = []; isG = isS = null; puf.length = 0; kolTemiz(); if (DO) { V.scene.remove(DO.g); if (DO.g.userData.dispose) DO.g.userData.dispose(); DO = null; } if (typeof window !== 'undefined') window.MEVZI_YER = []; elle = null; if (IS) IS.visible = false; for (const k in MA) for (const m of MA[k].M) m.visible = false; }
function quality(n) { n = clamp(n | 0, 0, 2); if (n === q) return; q = n; if (!ok) return; for (const s of sahalar) { for (const p of s.adam) birak(p); s.adam = []; s.esk = [1, 1]; /* the old picture stays until the new one is ready */ } isG = null; if (adamOk) adamKur(0); }
async function warm() { if (!hazirla()) return; if (V.q !== undefined && V.q !== q) quality(V.q); bul(); goster(0); const t0 = performance.now(), ilk = sahalar.find(s => !s.tr) || 1; while (isle(40, ilk) && performance.now() - t0 < 6000) await new Promise(r => setTimeout(r, 0)); for (const s of sahalar) if (s.g0.durum !== 'kur') s.kur = 1; goster(0); cigne(); hava(20); stat.warm = round(performance.now() - t0); }
function kare(B, i = 0) {
const s = B && B.birim ? SH.get('B' + B.id) : B && B.ox !== undefined ? B : sahalar.find(s => s.U.some(u => u.e === B)) || isS; if (!s) return null; const u = s.U.find(o => o.e === B) || s.U.find(o => o.rol === 'rampa' && !o.yakin) || s.U[0], F = u.F, A = s.A, K = s.kapi, L = u.len / 2, dn = (F, a, b) => { const p = ver(F, a[0], a[2]), r = ver(F, b[0], b[2]), y0 = s.oy + s.Zf(p[0], p[1]), y1 = s.oy + s.Zf(r[0], r[1]); return { x: s.ox + p[0], y: y0 + a[1], z: s.oz + p[1], tx: s.ox + r[0], ty: y1 + b[1], tz: s.oz + r[1], fov: a[3] || 42 }; };
const T = { 0: [F, [8.5, 1.75, -L - 12.5, 44], [.6, 1.9, 1.5]], 1: [F, [u.wid / 2 + 4.4, 3.1, L + 1.2, 58], [-1, 1.5, -L - 8]], 2: A && [A, [-8.6, 1.65, -8.4, 48], [-2.6, 1.0, .5]], 3: [F, [22, 19, -34, 44], [0, 0, 2]], 4: A && [A, [12.5, 1.9, -17.5, 54], [-1, 3.5, 0]], 5: K && [K, [3.2, 1.7, -8.5, 48], [-1.6, 1.2, 3]], 6: s.kkm && [s.kkm.F, [s.kkm.wid / 2 + 7.4, 1.8, -s.kkm.len / 2 - 6.5, 48], [1.2, 1.3, .6]], 7: s.B2 && [s.B2, [8, 2, -12, 46], [-1, 1.4, 1]] }[i] || [F, [8.5, 1.75, -L - 12.5, 44], [.6, 1.9, 1.5]];
const [G, a, b] = T; if (i === 1 || i === 3) return dn(G, a, b); let en = null; for (const [ry, k] of [[0, 1], [12, 1], [-12, 1], [22, 1.05], [-22, 1.05], [34, 1.1], [-34, 1.1], [0, 1.25], [50, 1.1], [-50, 1.1], [75, 1.1], [-75, 1.1], [120, 1.1], [180, 1.1]]) { const c = cos(ry * D2R) * k, e = sin(ry * D2R) * k, x = b[0] + (a[0] - b[0]) * c - (a[2] - b[2]) * e, z = b[2] + (a[0] - b[0]) * e + (a[2] - b[2]) * c, p = ver(G, x, z); let ok_ = 1; for (let t = 0; t < .62; t += .1) { const m = ver(G, lerp(x, b[0], t), lerp(z, b[2], t)); if (!s.iz.bos(m[0], m[1], t ? 0 : 2.4)) ok_ = 0; } void p; if (ok_) return dn(G, [x, a[1], z, a[3]], b); en = en || [x, a[1], z, a[3]]; } return dn(G, en, b);
}
const kolBak = () => KOLL.map(K => ({ tip: K.tip, hal: K.hal, x: K.x, y: K.y, z: K.z, d: K.d, B: K.B, arac: K.A.map(a => a.e), yuk: K.A.filter(a => a.yuk).map(a => a.yuk.e) }));
return { update, clear, quality, warm, kolIste, get kol() { return kolBak(); }, eksik, onden, kare, alarm(k) { elle = k || null; }, stat, get sahalar() { return sahalar; }, _: { kepSur, kolDene, kolGit, ekipYeri, MAT, U, zem, kolYolu, bul, temizle() { SH.clear(); sahalar = []; }, get say() { return say; } } };
})();
if (typeof module !== 'undefined') module.exports = MEVZI;