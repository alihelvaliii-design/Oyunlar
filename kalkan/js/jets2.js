'use strict';
const JETS2 = (() => {
const PI = Math.PI, TAU = PI * 2, V3 = THREE.Vector3, M4 = THREE.Matrix4, { sin, cos, tan, abs, min, max, pow, sqrt, hypot, sign, round, floor, ceil, exp } = Math;
const NB = 44, NS = 32;                                                        // bones and weapon places per craft
const CC = { dark: '#15181b', black: '#0b0c0e', tyre: '#17181a', rim: '#b9bfc3', gear: '#dfe3e5', chrome: '#e6eaee', steel: '#8b8f92', hot: '#6d655e', seat: '#2a2e32', panel: '#22272b' };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function pchip(X, Y) {
const n = X.length, d = [], m = new Array(n); if (n < 2) return () => Y[0]; for (let i = 0; i < n - 1; i++) d[i] = (Y[i + 1] - Y[i]) / (X[i + 1] - X[i]);
m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
return x => { let i = 0; while (i < n - 2 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = clamp((x - X[i]) / h, 0, 1), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h * m[i + 1]; };
}
const LR = sg => sg > 0 ? 'R' : 'L', hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const hexC = {}, lin = h => hexC[h] || (hexC[h] = (c => [c.r, c.g, c.b])(new THREE.Color(h).convertSRGBToLinear()));
class Geo {
constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.d = []; this.i = []; this.st = 0; this.bn = 0; }
get tris() { return this.i.length / 3; }
grid(rows, o = {}) {
const M = rows.length, N = rows[0].length, F = [], T = [], pts = []; for (const r of rows) for (const q of r) pts.push(q);
let cx = 0, cy = 0, cz = 0; for (const q of pts) { cx += q[0]; cy += q[1]; cz += q[2]; } cx /= pts.length; cy /= pts.length; cz /= pts.length;
const fn = [], tri = (a, b, c, t) => { const n = cross(sub(pts[b], pts[a]), sub(pts[c], pts[a])); if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-15) return; F.push(a, b, c); fn.push(n); T.push(t); };
for (let i = 0; i < M - 1; i++) for (let j = 0; j < N - 1; j++) { const a = i * N + j, b = a + N, t = o.split ? o.split(i, j) : 0; tri(a, b, b + 1, t); tri(a, b + 1, a + 1, t); }
const dir = Array.isArray(o.out) ? o.out : null; let s = 0; for (let k = 0; k < fn.length; k++) { const q = pts[F[k * 3]]; s += dir ? dot(fn[k], dir) : fn[k][0] * (q[0] - cx) + fn[k][1] * (q[1] - cy) + fn[k][2] * (q[2] - cz); }
if (!dir && o.out === -1) s = -s; if (s < 0) for (let k = 0; k < fn.length; k++) { const a = F[k * 3 + 1]; F[k * 3 + 1] = F[k * 3 + 2]; F[k * 3 + 2] = a; fn[k] = mul(fn[k], -1); }
const nn = pts.map(() => [0, 0, 0]); for (let k = 0; k < fn.length; k++) for (let q = 0; q < 3; q++) { const w = nn[F[k * 3 + q]]; w[0] += fn[k][0]; w[1] += fn[k][1]; w[2] += fn[k][2]; }
const map = new Map(), un = nn.map(norm), cr = o.crease === undefined ? .45 : o.crease;
pts.forEach((q, k) => { const h = round(q[0] * 2e3) * 73856093 ^ round(q[1] * 2e3) * 19349663 ^ round(q[2] * 2e3) * 83492791, l = map.get(h); if (l) l.push(k); else map.set(h, [k]); });
const fin = nn.map(q => q.slice()); for (const l of map.values()) if (l.length > 1) for (const a of l) for (const b of l) if (a !== b && dot(un[a], un[b]) > cr) { fin[a][0] += nn[b][0]; fin[a][1] += nn[b][1]; fin[a][2] += nn[b][2]; }
const P = o.parts || [], np = o.split ? P.length : 0;
for (let t = 0; t <= np; t++) {
const e = t ? Object.assign({}, o, P[t - 1]) : o; if (e.skip) continue; const cf = typeof e.col === 'function' ? e.col : null, c0 = lin(cf ? '#fff' : e.col || '#ffffff'), bone = e.bone || this.bn, r0 = e.r === undefined ? .42 : e.r, m0 = e.m || 0, pk = e.col === undefined || e.map ? 255 : 127, id = new Map();
for (let k = 0; k < fn.length; k++) if (T[k] === t) for (let q = 0; q < 3; q++) { const v = F[k * 3 + q]; let w = id.get(v); if (w === undefined) { w = this.p.length / 3; id.set(v, w); const i = floor(v / N), j = v % N, p = pts[v], n = norm(e.nor ? e.nor(i, j, p) : fin[v]), c = cf ? lin(cf(i, j, p)) : c0, em = typeof e.em === 'function' ? e.em(i, j, p) : e.em || 0;
this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2]); this.b.push(typeof bone === 'function' ? bone(i, j) : bone, this.st); this.d.push(pk, round(255 * (typeof r0 === 'function' ? r0(i, j) : r0)), round(255 * (typeof m0 === 'function' ? m0(i, j) : m0)), em); } this.i.push(w); }
}
return this;
}
poly(pts, dir, o = {}) { const c = mul(pts.reduce((a, q) => add(a, q), [0, 0, 0]), 1 / pts.length), r = pts.concat([pts[0]]); return this.grid([r, r.map(() => c)], Object.assign({ out: dir }, o)); }
rev(a, b, prof, seg, o = {}) {
const d = norm(sub(b, a)), u = norm(cross(d, abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = cross(d, u);
return this.grid(prof.map(([t, r]) => { const row = []; for (let j = 0; j <= seg; j++) { const g = j / seg * TAU, c = cos(g) * r, s = sin(g) * r; row.push([a[0] + d[0] * t + u[0] * c + w[0] * s, a[1] + d[1] * t + u[1] * c + w[1] * s, a[2] + d[2] * t + u[2] * c + w[2] * s]); } return row; }), o);
}
cyl(a, b, r1, r2, seg, o) { const l = hypot(...sub(b, a)); return this.rev(a, b, [[0, 0], [0, r1], [l, r2], [l, 0]], seg, Object.assign({ crease: .75 }, o)); }
rod(a, b, th, ch, o = {}, n = 8) { const d = norm(sub(b, a)), z = norm(sub([0, 0, 1], mul(d, d[2]))), x = cross(z, d), row = p => { const r = []; for (let j = 0; j <= n; j++) { const e = j / n * TAU, k = cos(e); r.push(add(add(p, z, k * ch / 2), x, sin(e) * th / 2 * (k > 0 ? 1 - k * .55 : 1))); } return r; }; return this.grid([row(a), row(b)], o); }
ball(c, rx, ry, rz, o = {}, n = 12, m = 8) { const R = []; for (let i = 0; i <= m; i++) { const a = i / m * PI, r = []; for (let j = 0; j <= n; j++) { const e = j / n * TAU; r.push([c[0] + sin(a) * cos(e) * rx, c[1] + cos(a) * ry, c[2] + sin(a) * sin(e) * rz]); } R.push(r); } return this.grid(R, o); }
box(c, sx, sy, sz, o) { const X = sx / 2, Y = sy / 2, Z = sz / 2, f = (n, a, b) => this.grid([[add(add(add(c, n), a), b), add(add(add(c, n), a), b, -1)], [add(add(add(c, n), a, -1), b), add(add(add(c, n), a, -1), b, -1)]], Object.assign({}, o, { out: n })); for (const s of [1, -1]) { f([X * s, 0, 0], [0, Y, 0], [0, 0, Z]); f([0, Y * s, 0], [X, 0, 0], [0, 0, Z]); f([0, 0, Z * s], [X, 0, 0], [0, Y, 0]); } return this; }
pad(c, sx, sy, sz, o = {}, tilt = 0, n = 12, m = 6) { const R = [], q = (v, p) => sign(v) * pow(abs(v), p), ct = cos(tilt), st = sin(tilt); for (let i = 0; i <= m; i++) { const a = i / m * PI, r = []; for (let j = 0; j <= n; j++) { const e = j / n * TAU, x = q(sin(a), .45) * q(cos(e), .45) * sx / 2, y = q(cos(a), .45) * sy / 2, z = q(sin(a), .45) * q(sin(e), .45) * sz / 2; r.push([c[0] + x, c[1] + y * ct - z * st, c[2] + y * st + z * ct]); } R.push(r); } return this.grid(R, o); }
plate(p, th, o = {}) { const q = norm(cross(sub(p[1], p[0]), sub(p[p.length - 1], p[0]))), a = p.map(e => add(e, q, -th / 2)), b = p.map(e => add(e, q, th / 2)); this.grid([a.concat([a[0]]), b.concat([b[0]])], Object.assign({ crease: .9 }, o)); this.poly(a, mul(q, -1), o); return this.poly(b, q, o); }
build() {
const g = new THREE.BufferGeometry(), nv = this.p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('aB', new THREE.BufferAttribute(new Float32Array(this.b), 2));
g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.c, q => round(sqrt(clamp(q, 0, 1)) * 255)), 3, true)); g.setAttribute('aD', new THREE.BufferAttribute(Uint8Array.from(this.d), 4, true)); g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 1.5; return g;
}
}
function loft(keys, closed) {
const S = keys.map(k => k[0]), M = keys[0][1].length, f = []; for (let i = 0; i < M; i++) f.push([0, 1, 2, 3].map(c => pchip(S, keys.map(k => (k[1][i] || [])[c] || 0))));
const cp = s => f.map(q => [q[0](s), q[1](s), clamp(q[2](s), 0, 1), q[3](s)]);
const L = { S, S0: S[0], S1: S[S.length - 1], M, closed, cp,
sec(s, n, sub) {
const P = cp(s), o = [], cor = (a, b, c) => { const r = b[2] / 2, u = [0, 1, 3].map(k => b[k] + (a[k] - b[k]) * r), v = [0, 1, 3].map(k => b[k] + (c[k] - b[k]) * r), m = [b[0], b[1], b[3]]; if (!n) { o.push([0, 1, 2].map(k => u[k] * .25 + m[k] * .5 + v[k] * .25)); return; } for (let i = 0; i <= n; i++) { const t = i / n, w = 1 - t; o.push([0, 1, 2].map(k => w * w * u[k] + 2 * w * t * m[k] + t * t * v[k])); } };
if (closed) { for (let i = 0; i < M; i++) cor(P[(i + M - 1) % M], P[i], P[(i + 1) % M]); o.push(o[0].slice()); return o; }
o.push([P[0][0], P[0][1], P[0][3]]); for (let i = 1; i < M - 1; i++) cor(P[i - 1], P[i], P[i + 1]); const a = o[o.length - 1], z = P[M - 1]; for (const t of sub || []) o.push([lerp(a[0], z[0], t), lerp(a[1], z[1], t), lerp(a[2], z[3], t)]); o.push([z[0], z[1], z[3]]); return o;
},
half(s) { let w = 0; for (const p of L.sec(s, 2)) w = max(w, p[0]); return w; }, top(s) { let y = -9; for (const p of L.sec(s, 2)) y = max(y, p[1]); return y; }, bot(s) { let y = 9; for (const p of L.sec(s, 2)) y = min(y, p[1]); return y; },
y(s, x, low) { const q = L.sec(s, 6); if (low) q.reverse(); x = abs(x); for (let i = 1; i < q.length; i++) if (q[i][0] >= x && q[i - 1][0] <= x) return lerp(q[i - 1][1], q[i][1], (x - q[i - 1][0]) / (q[i][0] - q[i - 1][0] || 1)); return q[q.length - 1][1]; } };
return L;
}
const rowsAt = (a, b, step, keys, extra = []) => { const n = max(1, round((b - a) / step)), r = keys.filter(k => k > a + 1e-6 && k < b - 1e-6).concat([a, b], extra.filter(k => k > a && k < b)), fix = r.slice(); for (let i = 1; i < n; i++) { const v = lerp(a, b, i / n); if (fix.every(k => abs(k - v) > step * .45)) r.push(v); } return r.sort((p, q) => p - q).filter((v, i, l) => !i || v - l[i - 1] > 1e-4); };
const thick = t => 5 * (.2969 * sqrt(t) - .126 * t - .3516 * t * t + .2843 * t * t * t - .1036 * t * t * t * t);
function surf(B, G, o) {
const st = o.st, ax = o.ax || 0, sg = o.sg || 1, S0 = st[0][ax], S1 = st[st.length - 1][ax], cam = o.cam || 0, low = B.lod >= 2, bn = o.bone || 0, sharp = o.sharp;
const at = v => { let i = 0; while (i < st.length - 2 && v > st[i + 1][ax] + 1e-6) i++; const a = st[i], b = st[i + 1], k = clamp((v - a[ax]) / (b[ax] - a[ax] || 1), 0, 1), q = a.map((e, j) => lerp(e, b[j], k)); const l = hypot(b[0] - a[0], b[1] - a[1]) || 1; q.n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; q.k = (v - S0) / (S1 - S0); return q; };
const hgt = (q, t, up) => cam * 4 * t * (1 - t) + (up ? 1 : -1) * thick(t) * q[4], sn = q => sin((q[5] || 0) * D2R);
const pt = (q, t, h) => [sg * (q[0] + q.n[0] * h * q[3]), q[1] + q.n[1] * h * q[3] - sn(q) * (t - .3) * q[3] * abs(q.n[1]), q[2] + t * q[3]];
const rowsOf = (a, b) => { const n = low ? 1 : max(1, round((b - a) * (o.n || (B.hi ? 1.4 : .4)))), r = [a, b]; for (let i = 1; i < n; i++) r.push(lerp(a, b, i / n)); const e = B.lod === 3 ? (b - a) * .14 : .02; for (const q of st) if (q[ax] > a + e && q[ax] < b - e) r.push(q[ax]); r.sort((p, q) => p - q); return r.filter((v, i) => !i || v - r[i - 1] > .012); };
const m = B.lod === 3 ? 1 : o.m || (B.hi ? 8 : low ? 2 : 4);
const outl = (q, t0, t1, rd) => { const u = [], l = []; for (let i = 0; i <= m; i++) { const k = i / m, t = t0 + (t1 - t0) * (m === 1 ? k : k * k), U = hgt(q, t, true), D = hgt(q, t, false), c = (U + D) / 2, g = rd ? sqrt(1 - pow(1 - min(1, (t - t0) / (.18 * (t1 - t0))), 2)) : 1; u.push([t, c + (U - c) * g]); l.push([t, c + (D - c) * g]); } if (m === 1) { u.splice(1, 0, [lerp(t0, t1, .4), hgt(q, .4, true)]); l.splice(1, 0, [lerp(t0, t1, .4), hgt(q, .4, false)]); } return u.reverse().concat(l.slice(1)); };
const base = { r: o.r === undefined ? .42 : o.r, m: o.mt || 0, crease: o.crease === undefined ? .3 : o.crease }; if (o.col) base.col = o.col;
const part = (a, b, t0, t1, bone, rd) => { const Vv = rowsOf(a, b), q = Vv.map(at), O = q.map(e => outl(e, t0, t1, rd)), R = q.map((e, i) => O[i].map(p => pt(e, p[0], p[1]))), mid = floor(R[0].length / 2); G.grid(R, Object.assign({}, base, { bone }));
if (t1 < .999 && !low) G.grid(R.map(r => [r[0], r[r.length - 1]]), Object.assign({}, base, { bone, out: [0, 0, 1], col: '#4d5457', r: .85 }));
if (B.lod < 3) for (const e of [0, R.length - 1]) { const d = q[e].n, w = e ? 1 : -1; if (low && !(e && b >= S1 - 1e-6)) continue; if (e && b >= S1 - 1e-6 && o.cap !== false && !low) { const c = mix3(R[e][mid], R[e][0], .5), D = [sg * d[1] * .015, -d[0] * .015, 0]; G.grid([R[e], R[e].map(p => add(mix3(p, c, .3), D)), R[e].map(() => add(c, D))], Object.assign({}, base, { bone, out: [sg * d[1], -d[0], 0] })); } else G.poly(R[e], [w * sg * d[1], -w * d[0], 0], Object.assign({}, base, { bone, col: o.end || '#6f777c', r: .8 })); }
return R; };
const hinge = (name, a, b, t) => { const h = v => { const q = at(v); return pt(q, t, (hgt(q, t, true) + hgt(q, t, false)) / 2); }; let p = h(a), e = h(b), d = norm(sub(e, p)); if (ax === 0 && d[0] < 0) d = mul(d, -1); if (ax === 1 && d[1] < 0) d = mul(d, -1); B.rig.h[name] = { p, d }; };
const cuts = low ? [] : (o.cuts || []).slice().sort((a, b) => a.a - b.a); let v = S0; const fixed = (a, b, t0, t1) => b - a > .015 && part(a, b, t0, t1, bn, t0 > 0);
for (const c of cuts) { fixed(v, c.a, 0, 1); fixed(c.a, c.b, c.le || 0, c.te || 1); if (c.te) { part(c.a + .012, c.b - .012, c.te - .012, 1, B.bn(c.teb), true); hinge(c.teb, c.a, c.b, c.te + .02); } if (c.le) { part(c.a + .008, c.b - .008, 0, c.le + .004, B.bn(c.leb), false); hinge(c.leb, c.a, c.b, c.le); } v = c.b; }
fixed(v, S1, 0, 1);
if (o.guide !== false) B.guide.push({ st, ax, sg, cuts: o.cuts || [], S0, S1, at, pt, bone: bn, saw: o.saw });
return { at, pt, hgt };
}
function wheel(B, G, c, r, w, bone) {
const h = w / 2, rr = r * .55; if (B.lod >= 1) return G.rev([c[0] - h, c[1], c[2]], [c[0] + h, c[1], c[2]], [[0, 0], [0, r * .84], [w * .2, r], [w * .8, r], [w, r * .84], [w, 0]], B.lod > 1 ? 7 : 12, { bone, col: i => i === 0 || i === 5 ? CC.rim : CC.tyre, r: .9 });
G.rev([c[0] - h, c[1], c[2]], [c[0] + h, c[1], c[2]], [[w * .1, rr], [0, rr * 1.12], [w * .02, r * .82], [w * .14, r * .955], [w * .3, r], [w * .7, r], [w * .86, r * .955], [w * .98, r * .82], [w, rr * 1.12], [w * .9, rr]], 24, { bone, col: CC.tyre, r: .88, out: 1 });
for (const s of [1, -1]) { const X = q => [c[0] + s * q, c[1], c[2]]; G.rev(X(h * .82), X(h), [[0, rr], [-w * .12, rr * .82], [-w * .10, rr * .5], [w * .02, rr * .34], [w * .03, 0]], 12, { bone, out: [s, 0, 0], col: (i, j) => i === 1 && j % 2 ? '#6f767b' : CC.rim, r: .35, m: .6, crease: .8 }); }
}
const RG = { T: [0, 900], B: [900, 500], R: [1400, 324], L: [1724, 324] }, FONT = '"Saira Condensed", "Arial Narrow", "Segoe UI", Arial, sans-serif';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function painter(D, size, own) {
const c = own || canvas(size, size), x = c.getContext('2d'), k = size / 2048, Q = D.pr, W = Q.sB - Q.sA;
const at = r => { const [y0, h] = RG[r]; return r === 'T' ? [2048 / W, -h / (2 * Q.X), y0 + h / 2] : r === 'B' ? [2048 / W, h / (2 * Q.X), y0 + h / 2] : [2048 / W, -h / (Q.yT - Q.yB), y0 + h * Q.yT / (Q.yT - Q.yB)]; };
const P = { x, c, size, k, px: W / size, on(r, fn) { const [y0, h] = RG[r], [a, b, m] = at(r); x.save(); x.setTransform(k, 0, 0, k, 0, 0); x.beginPath(); x.rect(0, y0, 2048, h); x.clip(); x.transform(a, 0, 0, b, -Q.sA * a, m); fn(x, r); x.restore(); },
tb(fn) { P.on('T', fn); P.on('B', fn); }, sd(fn) { P.on('R', fn); P.on('L', fn); }, all(fn) { P.tb(fn); P.sd(fn); },
fill(r, col) { P.on(r, () => { x.fillStyle = col; x.fillRect(Q.sA, -60, W, 120); }); },
poly(pts, col) { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.closePath(); if (col) { x.fillStyle = col; x.fill(); } },
line(pts, w, col) { x.beginPath(); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineWidth = w; x.strokeStyle = col; x.stroke(); },
mark(r, s, u, size, rot, fn) { P.on(r, () => { const [a, b] = at(r); x.translate(s, u); x.scale(1, sign(b)); if (r === 'R') x.scale(-1, 1); x.rotate(rot * D2R); x.scale(size, size); fn(x); }); },
text(r, s, u, h, str, col, rot = 0, st = '700') { P.mark(r, s, u, h, rot, () => { x.scale(.01, .01); x.font = st + ' 138px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(str, 0, 6); }); } };
return P;
}
const tex = c => { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
const K = JETS.kit, U = {}; for (const k of ['uSky', 'uHor', 'uGnd']) U[k] = K.U[k];   // surroundings mirrored by paint and glass, shared with jets.js
const BONE = 'attribute vec2 aB;\n#ifdef RIG\nuniform vec4 uB[' + NB * 3 + '];\nuniform vec4 uS[8];\nvec3 bonP(vec3 p){ int k = int(aB.x + .5) * 3; vec4 h = vec4(p, 1.); return vec3(dot(uB[k], h), dot(uB[k + 1], h), dot(uB[k + 2], h)); }\nvec3 bonN(vec3 n){ int k = int(aB.x + .5) * 3; return vec3(dot(uB[k].xyz, n), dot(uB[k + 1].xyz, n), dot(uB[k + 2].xyz, n)); }\nfloat plc(){ if (aB.y < .5) return 1.; float i = floor(aB.y - .5); int h = int(i / 4. + .01); vec4 v = uS[h]; float j = mod(i, 4.); return j < .5 ? v.x : j < 1.5 ? v.y : j < 2.5 ? v.z : v.w; }\n#endif\n';
const rigOk = () => { const r = typeof V !== 'undefined' && V.renderer; return !r || r.capabilities.maxVertexUniforms >= 205; };
const VPOS = '#include <begin_vertex>\n#ifdef RIG\ntransformed = bonP(position) * 1.; if (plc() < .5) transformed = vec3(0.);\n#endif\n';
const Y = K.yuzey, FHEAD = Y.FRAG + `varying vec4 vD; varying float vAo; varying vec3 vP0; varying vec3 vN0;
uniform sampler2D uMap; uniform vec4 uP; uniform vec2 uQ; uniform vec3 uHot; uniform vec4 uLmp; uniform vec4 uDm; uniform float uKir; uniform float uCh; uniform vec4 uCut; uniform vec2 uPt; uniform vec4 uPy;
float h31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vno(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec3 delin(vec3 c) { return c * c * (c * .305306011 + .682171111) + c * .012522878; }
#ifdef DET
uniform sampler2D uDet;
#endif
vec4 gR; vec2 gU;                                                             // relief of the strongest side and where it was read
vec3 skin() {
float u = (vP0.z - uP.x) * uP.y, x = vP0.x * uP.z, y = clamp((uQ.x - vP0.y) * uQ.y, .004, .996), k = abs(vN0.y) / max(1e-4, length(vN0.xy)), ws = 1. - smoothstep(.47, .60, k); vec3 c = vec3(0.);
#if __VERSION__ >= 300
bool up = vN0.y > 0., ri = vN0.x > 0.; vec3 dx = dFdx(vP0), dy = dFdy(vP0); float ga = (up ? .439453 : -.244141) * uP.z, gb = .158203 * uQ.y;
vec2 A = vec2(u, up ? 1. - clamp(.5 - x, .003, .997) * .439453 : .560547 - clamp(.5 + x, .004, .996) * .244141), B = vec2(u, (ri ? .316406 : .158203) - y * .158203), ax = vec2(dx.z * uP.y, dx.x * ga), ay = vec2(dy.z * uP.y, dy.x * ga), bx = vec2(dx.z * uP.y, dx.y * gb), by = vec2(dy.z * uP.y, dy.y * gb);
if (ws < .99) c += texture2DGradEXT(uMap, A, ax * .7, ay * .7).rgb * (1. - ws); if (ws > .01) c += texture2DGradEXT(uMap, B, bx * .7, by * .7).rgb * ws;
#ifdef DET
bool sd = ws > .5; gU = sd ? B : A; gR = texture2DGradEXT(uDet, gU, sd ? bx * .8 : ax * .8, sd ? by * .8 : ay * .8);
gR.rg = mix(gR.rg, vec2(.50196), smoothstep(.55, 1., ws > .01 && ws < .99 ? 1. - abs(ws - .5) * 2. : 0.));
#endif
#else
vec3 a = texture2D(uMap, vec2(u, 1. - clamp(.5 - x, .003, .997) * .439453), -.6).rgb, b = texture2D(uMap, vec2(u, .560547 - clamp(.5 + x, .004, .996) * .244141), -.6).rgb, r = texture2D(uMap, vec2(u, .316406 - y * .158203), -.6).rgb, l = texture2D(uMap, vec2(u, .158203 - y * .158203), -.6).rgb; c = mix(vN0.y > 0. ? a : b, vN0.x > 0. ? r : l, ws);
#endif
return delin(c); }
`;
function hook(sh) {
Object.assign(sh.uniforms, this.userData.u, Y.U);
sh.vertexShader = BONE + 'attribute vec4 aD; varying vec4 vD; varying float vAo; varying vec3 vP0; varying vec3 vN0;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(normal); { float k = floor(aD.x * 255. + .5), p = step(127.5, k); vD = vec4(p, aD.yz, aB.y > .5 && aD.w < .002 ? -1. : aD.w * 255.); vAo = min(1., (k - p * 128.) / 126.); } vP0 = position; vN0 = normal;\n#ifdef RIG\nobjectNormal = bonN(normal);\n#endif\n').replace('#include <begin_vertex>', VPOS);
sh.fragmentShader = FHEAD + sh.fragmentShader
.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if !defined(GLASS) && defined(DET)
if (vD.x > .5) {
#ifdef YZ_INCE
normal = yzDalga(normal, -vViewPosition, vP0, uPy.w);
#endif
normal = yzN(normal, -vViewPosition, gU, gR, 1.); }
#endif`)
.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vD.x > .5 ? vD.y * uPt.x : vD.y;').replace('#include <metalnessmap_fragment>', `float metalnessFactor = vD.x > .5 ? max(vD.z, uPt.y) : vD.z; yzAO = clamp(vAo, .08, 1.);
#ifndef GLASS
if (vD.x > .5) { yzCo = uPy.x; yzSh = uPy.y; yzCr = uPy.z;
#ifdef DET
yzBoya(diffuseColor.rgb, roughnessFactor, metalnessFactor, gR, vP0);
#endif
}
#ifdef DET
if (vD.w < -.5) yzSilah(diffuseColor.rgb, roughnessFactor, vP0);
#endif
roughnessFactor += soot * .45; metalnessFactor *= 1. - soot; yzCo *= 1. - soot;
#endif
roughnessFactor = clamp(roughnessFactor, .05, 1.);`)
.replace('#include <color_fragment>', `vec3 vCol = vColor * vColor; diffuseColor.rgb *= vCol; float soot = 0.;
#ifndef GLASS
if (vD.x > .5) { gR = vec4(.50196, .50196, .5, 0.); diffuseColor.rgb *= skin() * .84; float dc = 1. - smoothstep(.2, .85, vAo); diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .69, .62), dc * .6); }
#ifdef DOUBLE_SIDED
if (!gl_FrontFacing) diffuseColor.rgb = vec3(.10, .10, .09);
#endif
if (uCut.x > 0. && uCut.w * vP0.x > uCut.x + (vno(vP0 * 6.) - .5) * .5) discard; if (uCut.y > 0. && vP0.y > uCut.y + (vno(vP0 * 6.) - .5) * .4 && uCut.w * vP0.x < .2) discard;
if (uKir > .02) { float n = vno(vP0 * vec3(5.5, 5.5, .9)) * .55 + vno(vP0 * vec3(1.6, 1.6, .5) + 7.) * .45; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.085, .072, .055), uKir * smoothstep(.40, .82, n + (vP0.y < .1 ? .10 : -.04)) * .62); }
if (uDm.x + uDm.y + uDm.z + uDm.w > .01) { float tail = smoothstep(uCh * .18, uCh * .30, vP0.z), wing = smoothstep(uCh * .10, uCh * .16, abs(vP0.x)) * (1. - tail * .6); float d = max(max(uDm.x * tail * (1. - wing), uDm.y * wing), max(uDm.z * tail, uDm.w));
float n = vno(vP0 * 1.3) * .5 + vno(vP0 * vec3(5., 5., 2.6)) * .32 + vno(vP0 * 15.) * .18; soot = smoothstep(1. - d * .72, 1.12 - d * .72, n); float hole = smoothstep(.80 - d * .14, .83 - d * .14, vno(vP0 * 3.7) * .7 + vno(vP0 * 9.) * .3) * smoothstep(.15, .5, soot); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .032, .03), soot * .92); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012), hole); soot = max(soot, hole); }
#endif`)
.replace('#include <emissivemap_fragment>', 'if (vD.w > .02) { if (vD.w < 1.02) totalEmissiveRadiance += vCol * uHot * vD.w; else if (vD.w < 2.5) totalEmissiveRadiance += vCol * uLmp.x; else if (vD.w < 3.5) totalEmissiveRadiance += vCol * uLmp.y; else if (vD.w < 4.5) totalEmissiveRadiance += vCol * uLmp.z; else totalEmissiveRadiance += vCol * uLmp.w; }')
.replace('#include <lights_fragment_end>', Y.ISIK)
.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', '#ifdef GLASS\nvec3 gs = reflectedLight.directSpecular * .5 + reflectedLight.indirectSpecular; float ga = clamp(diffuseColor.a + max(gs.r, max(gs.g, gs.b)), .02, 1.); gl_FragColor = vec4((gs + (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * diffuseColor.a) / ga, ga);\n#else\ngl_FragColor = vec4( outgoingLight, diffuseColor.a );\n#endif');
}
function mat(u, o = {}, def = {}) { const m = new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 0 }, o)); m.defines = Object.assign({}, m.defines, rigOk() && def.STATIC === undefined ? { RIG: '' } : {}, def); m.userData.u = u; m.onBeforeCompile = hook.bind(m); m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'jets2' + Object.keys(m.defines).sort().join(); return m; }
function depthMat(u) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.defines = rigOk() ? { RIG: '' } : {}; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = BONE + sh.vertexShader.replace('#include <begin_vertex>', VPOS); }; m.customProgramCacheKey = () => 'jets2D'; return m; }
const flameMat = u => new THREE.ShaderMaterial({ uniforms: Object.assign({}, u), defines: rigOk() ? { RIG: '' } : {}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
vertexShader: BONE + 'attribute vec4 aF; uniform vec4 uF; varying vec4 vF; varying vec3 vN; varying vec3 vQ; varying vec3 vX;\nvoid main(){ vec3 p = position, n = normal, ax = vec3(0., 0., 1.); float a = aB.y > .5 ? uF.y : uF.x; vF = vec4(aF.xy, a, aF.z);\n p.z += aF.z * aF.y * (.35 + .65 * a); \n#ifdef RIG\nint k = int(aB.x + .5) * 3; vec4 h = vec4(p, 1.); p = vec3(dot(uB[k], h), dot(uB[k + 1], h), dot(uB[k + 2], h)); n = bonN(n); ax = bonN(ax);\n#endif\nvec4 q = modelViewMatrix * vec4(p, 1.); vX = normalMatrix * ax; vN = normalMatrix * n; vQ = q.xyz; gl_Position = projectionMatrix * q; if (a < .01) gl_Position = vec4(0., 0., 2., 1.); }',
fragmentShader: 'uniform vec4 uF; varying vec4 vF; varying vec3 vN; varying vec3 vQ; varying vec3 vX;\n' + K.FLAME + 'void main(){ float t = vF.y, a = vF.z, fl = .9 + .1 * sin(uF.z * 71. + t * 9.); vec3 c;\n c = jFl(vF.x, t, vN, vQ, vX, 4.6);\n gl_FragColor = vec4(c * a * fl * uF.w, 1.);\n}' });
let envT = -1, hemi = null, hemiT = 0, night = 0;
function ambient() {    if (K.ambient) { K.ambient(); night = K.U.uForm.value / .9; return; }
const v = typeof V !== 'undefined' ? V : null; if (!v || !v.scene || v.t === envT) return; envT = v.t; if (!hemi || --hemiT < 0) { hemi = v.hemi || typeof WORLD !== 'undefined' && WORLD.hemi || null; if (!hemi) v.scene.traverse(q => { if (q.isHemisphereLight) hemi = q; }); hemiT = 240; }
const f = v.scene.fog, E = typeof WORLD !== 'undefined' ? WORLD.env : null; let lum = .8; if (hemi && hemi.isHemisphereLight) { const k = hemi.intensity; U.uSky.value.copy(hemi.color).multiplyScalar(k * 1.1); U.uHor.value.copy(f && f.color ? f.color : hemi.color).multiplyScalar(f && f.color ? 1.05 : k * 1.2); U.uGnd.value.copy(hemi.groundColor).multiplyScalar(k * .8); lum = (U.uSky.value.g + U.uHor.value.g) / 2; }
night = E && typeof E.night === 'number' ? E.night : 1 - sstep(.08, .32, lum); K.U.uForm.value = .9 * night;
}
const SUB = { minik: [[-.15, -.10], [.15, -.10], [-.15, -.36], [.15, -.36]], bomba: [[-.17, -.05], [.17, -.05]] };
const wepR = {}, wepSrc = (id, q) => { const g = K.wepGeo(id, q, true), k = id; if (!wepR[k]) { let r = 0; for (let i = 0; i < g.p.length; i += 3) if (abs(g.p[i]) < .05 && g.p[i + 1] > r && g.p[i + 1] < .6) r = g.p[i + 1]; wepR[k] = clamp(r, .06, .42); } return g; };
function putKit(G, g, p, st) { const b0 = G.p.length / 3, n = g.p.length / 3; for (let i = 0; i < n; i++) { G.p.push(g.p[i * 3] + p[0], g.p[i * 3 + 1] + p[1], g.p[i * 3 + 2] + p[2]); G.n.push(g.n[i * 3], g.n[i * 3 + 1], g.n[i * 3 + 2]); G.c.push(g.c[i * 3], g.c[i * 3 + 1], g.c[i * 3 + 2]); G.b.push(G.bn, st); G.d.push(122, round(255 * clamp(g.mr[i * 2], 0, 1)), round(255 * clamp(g.mr[i * 2 + 1], 0, 1)), 0); } for (const i of g.i) G.i.push(b0 + i); }
const PREF = { isi: 'side tip out mid bay in cl', radar: 'bay mid cl out in tip side', uzun: 'bay in cl mid out side', hassas: 'bay in mid cl out side', bomba: 'bay in mid cl out side', minik: 'bay in mid cl out side', radarsav: 'in bay mid cl out side', seyir: 'in cl mid bay out side', gemi: 'in cl mid bay out side', roket: 'mid out in cl bay side', tank: 'cl in mid bay out side' }, HEAVY = ['tank', 'seyir', 'gemi', 'radarsav', 'hassas', 'bomba', 'minik', 'uzun', 'roket', 'isi', 'radar'];
function places(D, list) {
const free = (D.st || []).map((q, i) => i), out = [], want = []; (list || []).forEach((w, i) => { const n = Math.ceil(w.max / (SIL[w.id] ? SIL[w.id].n : 1)); for (let k = 0; k < n; k++) want.push({ id: w.id, i, k }); }); want.sort((a, b) => HEAVY.indexOf(a.id) - HEAVY.indexOf(b.id) || a.k - b.k);
for (const w of want) { let best = -1, bv = 99; const pr = (PREF[w.id] || 'mid').split(' '); for (const f of free) { let v = pr.indexOf(D.st[f].k); if (v < 0) v = 20; if (v < bv) { bv = v; best = f; } } if (best < 0 ) break; free.splice(free.indexOf(best), 1); w.st = best; out.push(w); } return out;
}
function body(B, L, o = {}) {
const z0 = B.D.z0, lod = B.lod, n = (o.n || [5, 2, 0, 0])[lod], bays = lod < 2 ? o.bays || [] : [], xs = []; for (const b of bays) for (const x of [b.x0, b.x1]) if (x > .001 && !xs.includes(x)) xs.push(x); xs.sort((a, b) => b - a);
const S = lod === 3 && o.far ? o.far : lod === 2 && o.low ? o.low : rowsAt(L.S0, L.S1, lod === 3 ? 6 : lod === 2 ? 2.4 : (o.step || [.3, .9])[lod], L.S, bays.flatMap(b => [b.s0, b.s1]));
const cutX = s => { const p = L.cp(s), a = p[p.length - 2], w = a[0] * (1 - a[2] / 2); return xs.map((x, i) => clamp(1 - x / w, .02 + i * .02, .98)); };
const half = S.map(s => L.sec(s, n, xs.length ? cutX(s) : null)), H = half[0].length, rows = half.map((h, i) => { const r = h.map(p => [p[0], p[1], S[i] - z0 + p[2]]), l = h.slice(0, -1).reverse().map(p => [-p[0], p[1], S[i] - z0 + p[2]]); return r.concat(l); });
const parts = [], cell = new Map(); bays.forEach(b => { for (const sg of [1, -1]) parts.push({ bone: B.bn('by' + b.name + LR(sg)) }); });
const which = (i, j) => { const sm = (S[i] + S[i + 1]) / 2, N = 2 * H - 1, jj = j < H - 1 ? j : N - 2 - j, sg = j < H - 1 ? 1 : -1; if (jj < H - 2 - xs.length) return 0; const xm = (half[i][jj][0] + half[i][jj + 1][0]) / 2; for (let k = 0; k < bays.length; k++) { const b = bays[k]; if (sm > b.s0 && sm < b.s1 && xm > b.x0 && xm < b.x1) return k * 2 + (sg > 0 ? 1 : 2); } return 0; };
B.G.out.grid(rows, { r: o.r || .42, split: bays.length ? which : null, parts, crease: o.crease === undefined ? .45 : o.crease });
for (const b of bays) for (const sg of [1, -1]) {
const I = S.map((s, i) => i).filter(i => S[i] >= b.s0 - 1e-4 && S[i] <= b.s1 + 1e-4), J = []; for (let j = H - 2 - xs.length; j < H; j++) if (half[I[1]][j][0] > b.x0 - .02 && half[I[1]][j][0] < b.x1 + .02) J.push(j); if (J.length < 2) continue;
const pt = (i, j, d = 0) => [sg * half[i][j][0], half[i][j][1] + d, S[i] - z0], bn = B.bn('by' + b.name + LR(sg)), out = b.hinge !== 'in';
B.G.out.grid(I.map(i => J.map(j => pt(i, j, .018))), { bone: bn, col: '#c4cbce', r: .6, out: [0, 1, 0] });
const jo = J[0], ji = J[J.length - 1], a = I[0], z = I[I.length - 1], h = b.d || .5, dk = { col: '#5b6265', r: .8 }, hx = out ? jo : ji, p = pt(a, hx), e = pt(z, hx); B.rig.h['by' + b.name + LR(sg)] = { p, d: norm(sub(e, p)), sg: sg * (out ? 1 : -1) };
const top = I.map(i => J.map(j => pt(i, j, h))); B.G.out.grid(top, Object.assign({}, dk, { out: [0, -1, 0], col: '#747c80' })); B.G.out.grid([I.map(i => pt(i, jo)), I.map(i => pt(i, jo, h))], Object.assign({ out: [-sg, 0, 0] }, dk)); if (b.x0 > .02) B.G.out.grid([I.map(i => pt(i, ji)), I.map(i => pt(i, ji, h))], Object.assign({ out: [sg, 0, 0] }, dk));
for (const [i, d] of [[a, 1], [z, -1]]) B.G.out.grid([J.map(j => pt(i, j)), J.map(j => pt(i, j, h))], Object.assign({ out: [0, 0, d] }, dk));
if (B.hi) for (let k = 1; k < 5; k++) { const zz = lerp(b.s0, b.s1, k / 5) - z0; B.G.out.box([sg * (b.x0 + b.x1) / 2, L.y(b.s0, b.x0, true) + h - .03, zz], b.x1 - b.x0, .05, .05, { col: '#8b9397', r: .6 }); }
}
if (o.cap !== false) { const r = rows[rows.length - 1].slice(0, -1); B.G.out.poly(r, [0, 0, 1], { col: '#2c2f32', r: .7 }); }
B.skins.push({ L, sg: 0 }); return L;
}
function tube(B, L, o = {}) {
const z0 = B.D.z0, lod = B.lod, n = (o.n || [4, 2, 0, 0])[lod], S = lod === 3 && o.far ? o.far : lod === 2 && o.low ? o.low : rowsAt(L.S0, L.S1, (o.step || [.35, 1.1, 4, 9])[lod], lod > 1 ? [] : L.S);
for (const sg of o.one ? [1] : [1, -1]) {
const row = (s, k = 1, ds = 0) => { const q = L.sec(s, n); let cx = 0, cy = 0; if (k !== 1) { for (const p of q) { cx += p[0]; cy += p[1]; } cx /= q.length; cy /= q.length; } return q.map(p => { let x = p[0], y = p[1]; if (k !== 1) { const w = hypot(x - cx, y - cy) || 1; x += (cx - x) / w * k; y += (cy - y) / w * k; } return [sg * x, y, s + ds + p[2] - z0]; }); };
B.G.out.grid(S.map(s => row(s)), { r: .42 });
if (o.lip && lod === 3) B.G.out.poly(row(L.S0 + .02).slice(0, -1), [0, 0, -1], { col: '#0c0e10', r: 1 }); else if (o.lip) { const t = o.lip, d = o.deep || 1.6, q = [row(L.S0), row(L.S0, t * .5, -t * .5), row(L.S0, t, 0), row(L.S0, t * 1.1, d * .35), row(L.S0 + d * .25, t * 1.3, d * .75)]; B.G.out.grid(q, { out: lod === 3 ? 1 : -1, col: i => ['#7f888d', '#8d969b', '#6a7277', '#2b3033', '#07080a'][i], r: .55 }); B.G.out.poly(q[4].slice(0, -1), [0, 0, -1], { col: '#050607', r: 1 }); }
if (o.end !== false) B.G.out.poly(row(L.S1).slice(0, -1), [0, 0, 1], { col: o.endCol || '#26292b', r: .7, m: .3 });
B.skins.push({ L, sg });
} return L;
}
const liner = (B, L, s0, s1, y0, y1) => { if (B.lod > 1) return; const at = (s, y) => { const q = L.sec(s, 5); let w = 0; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) w = max(w, lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))); } return w; }, C = ['#596167', '#3b4145', '#202427', '#101214', '#08090a', '#060708', '#050607']; for (const sg of [1, -1]) { const R = []; for (let i = 0; i <= 6; i++) { const s = lerp(s0, s1, i / 6), r = []; for (let j = 0; j <= 6; j++) { const y = lerp(y0, y1, j / 6); r.push([sg * (at(s, y) + .02), y + (j ? 0 : .02), s - B.D.z0]); } R.push(r); } B.G.out.grid(R, { col: i => C[i], r: .8, out: [sg, 0, 0] }); } };
const skinLow = (B, s, x) => { let y = 9; for (const { L, sg } of B.skins) { if (s < L.S0 || s > L.S1 || sg && sg * x < 0) continue; const q = L.sec(s, 4), X = abs(x); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; if ((a[0] - X) * (b[0] - X) <= 0 && a[0] !== b[0]) y = min(y, lerp(a[1], b[1], (X - a[0]) / (b[0] - a[0]))); } } return y > 8 ? (abs(x) < .05 ? 0 : skinLow(B, s, x * .94)) : y; };
const skinTop = (B, s, x) => { let y = -9; for (const { L, sg } of B.skins) { if (s < L.S0 || s > L.S1 || sg && sg * x < 0) continue; const q = L.sec(s, 4), X = abs(x); for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; if ((a[0] - X) * (b[0] - X) <= 0 && a[0] !== b[0]) y = max(y, lerp(a[1], b[1], (X - a[0]) / (b[0] - a[0]))); } } return y < -8 ? (abs(x) < .05 ? 0 : skinTop(B, s, x * .94)) : y; };
function canopy(B, L, K, o = {}) {
const z0 = B.D.z0, G = B.G, S = K.map(k => k[0]), W = pchip(S, K.map(k => k[1])), T = pchip(S, K.map(k => k[2])), a = S[0], b = S[S.length - 1], nx = B.hi ? 9 : B.lod === 1 ? 5 : 2, ns = B.hi ? 26 : B.lod === 1 ? 11 : B.lod === 2 ? 5 : 3, ex = o.ex || 2.15;
const at = (s, t, off = 0, sg = 1) => { const w = W(s), y0 = L.y(s, w) - .03, h = max(.004, T(s) - y0), e = t * PI / 2, c = pow(max(0, cos(e)), 2 / ex), q = pow(sin(e), 2 / ex); return [sg * (w * c + off * cos(e)), y0 + h * q + off * sin(e), s - z0]; };
const row = (s, off = 0) => { const r = []; for (let j = 0; j <= nx; j++) r.push(at(s, j / nx, off, 1)); for (let j = nx - 1; j >= 0; j--) r.push(at(s, j / nx, off, -1)); return r; };
const SS = []; for (let i = 0; i <= ns; i++) SS.push(lerp(a, b, i / ns)); const tint = o.tint || '#2a3338';
if (B.lod >= 2) { G.out.grid(SS.map(s => row(s)), { col: B.lod === 3 ? '#2b353c' : '#26323a', r: .12, m: .2 }); return; }
const cn = !o.ex; let bone = 0; if (cn) { bone = B.bn('cnp'); const zh = b - .08; B.rig.h.cnp = { p: [0, L.y(zh, W(zh)), zh - z0], d: [1, 0, 0] }; B.rig.cnA = min(40, Math.asin(min(.62, 1.6 / (b - a))) / D2R); }
G.glass.grid(SS.map(s => row(s)), { col: tint, r: .05, bone }); if (cn && B.hi) G.glass.grid(SS.map(s => row(s, -.02)), { col: tint, r: .08, bone, out: -1 });
const fr = { col: o.frame || '#3b4145', r: .5, bone }, wS = o.sill || .05; for (const sg of [1, -1]) G.out.grid(SS.map(s => { const p = at(s, 0, 0, sg); const w = W(s); return [[sg * (w + .035), L.y(s, w + .035) + .006, p[2]], [sg * (w + .02), p[1] + .045, p[2]], [sg * max(0, w - .004), p[1] + .03 + min(wS, T(s) - p[1]), p[2]]]; }), Object.assign({ out: [sg, 1, 0] }, fr));
for (const [s, w] of o.bows || []) G.out.grid([row(s - w / 2, .012), row(s + w / 2, .012)], Object.assign({ out: [0, 1, 0] }, fr));
if (o.solid) { const r = []; for (let i = 0; i <= 6; i++) r.push(row(lerp(o.solid, b, i / 6), .008)); G.out.grid(r, {}); }
if (B.hi && cn) { const e0 = o.eye; for (const sg of [1, -1]) { G.out.grid(SS.filter(s => s > a + .1 && s < b - .1).map(s => { const p = at(s, 0, 0, sg), t = at(s, .10, -.022, sg); return [[p[0] - sg * .015, p[1] + .02, p[2]], t]; }), { col: '#343a3e', r: .7, bone, out: [-sg, 0, 0] });
const x = sg * max(.16, W(e0) - .14), yy = L.y(e0, abs(x)); G.out.box([x, yy + .10, e0 - z0 - .12], .15, .16, 1.05, { col: '#1f2428', r: .8 }); for (let i = 0; i < 6; i++) G.out.box([x - sg * .02, yy + .187, e0 - z0 - .55 + i * .15], .05, .02, .05, { col: ['#c8463a', '#d8dcde', '#e0a83a', '#d8dcde', '#5fa86a', '#d8dcde'][i], r: .6 }); }
const sb = min(b - .5, e0 + .85), wb = W(sb) - .05, yb = L.y(sb, 0); G.out.pad([0, yb + .10, sb - z0], wb * 1.7, max(.08, (T(sb) - yb) * 1.1), .30, { col: '#3a4247', r: .75 }, 0, 12, 5); G.out.pad([0, yb + .06, sb - z0 + .45], wb * 1.3, max(.06, (T(min(b - .1, sb + .45)) - yb) * .9), .5, { col: '#2b3135', r: .8 }, 0, 12, 5); }
const F = []; for (let i = 0; i <= (B.hi ? 16 : 6); i++) { const s = lerp(a + .03, (o.solid || b) - .03, i / (B.hi ? 16 : 6)), w = W(s) - .015, r = []; for (let j = -3; j <= 3; j++) r.push([w * j / 3, L.y(s, abs(w * j / 3)) + .008, s - z0]); F.push(r); } G.out.grid(F, { out: [0, 1, 0], col: '#1b1f22', r: .9 });
const e = o.eye, ph = e - z0, yc = T(e), y0 = L.y(e, W(e)), hd = yc - .22; B.rig.eye = [0, hd + .06, ph - .08];
const dash = [], ds = e - .62; for (let i = 0; i <= 4; i++) { const s = lerp(a + .28, ds, i / 4), w = min(W(s) - .05, .36), h = min(T(s) - .09, hd - .02), r = []; for (let j = -4; j <= 4; j++) { const u = j / 4; r.push([w * u, lerp(L.y(s, abs(w * u)) + .01, h, sqrt(1 - pow(abs(u), 3)) * sstep(0, .75, i / 4 + .06)), s - z0]); } dash.push(r); } G.out.grid(dash, { out: [0, 1, 0], col: '#14171a', r: .95 }); { const r = dash[4].slice(); G.out.poly(r, [0, 0, 1], { col: '#1c2023', r: .9 }); }
if (B.hi) { G.out.box([-.11, y0 + .06, ds - z0 + .012], .17, .15, .01, { col: '#7fd0b0', em: 5 }); G.out.box([.11, y0 + .06, ds - z0 + .012], .17, .15, .01, { col: '#6fb7d8', em: 5 }); G.out.plate([[-.09, hd - .05, ds - z0 + .16], [.09, hd - .05, ds - z0 + .16], [.10, hd + .07, ds - z0 + .10], [-.10, hd + .07, ds - z0 + .10]], .008, { col: '#4d6a60', r: .1 }); }
G.out.pad([0, y0 + .02, ph + .27], .40, .95, .16, { col: CC.seat, r: .8 }, .28, B.hi ? 12 : 6, B.hi ? 6 : 3); G.out.pad([0, hd - .02, ph + .33], .27, .30, .16, { col: '#3b4146', r: .8 }, .28, B.hi ? 12 : 6, B.hi ? 6 : 3); if (B.hi) for (const x of [-.13, .13]) { G.out.cyl([x, y0 + .1, ph + .42], [x, hd + .10, ph + .51], .026, .026, 6, { col: '#8d9296', r: .4, m: .5 }); G.out.pad([x * .55, hd + .15, ph + .36], .06, .03, .10, { col: '#d8b52c', r: .5 }, 0, 8, 4); G.out.box([x * .7, hd - .42, ph - .06], .035, .34, .015, { col: '#6e6a50', r: .9 }); }
const sk = { col: '#4a5240', r: .85 }, n1 = B.hi ? 14 : 7, n2 = B.hi ? 9 : 5; G.out.pad([0, hd - .46, ph + .06], .42, .52, .26, sk, .1, n1, n2); for (const s of [-1, 1]) { G.out.cyl([s * .2, hd - .27, ph + .05], [s * .25, hd - .48, ph - .12], .06, .05, B.hi ? 8 : 5, sk); G.out.cyl([s * .25, hd - .48, ph - .12], [s * .15, hd - .50, ph - .36], .05, .035, B.hi ? 8 : 5, sk); if (B.hi) G.out.ball([s * .15, hd - .50, ph - .38], .045, .04, .05, { col: '#22262a', r: .8 }, 8, 6); }
G.out.ball([0, hd, ph], .125, .135, .145, { col: B.L.helmet || '#c9ccce', r: .3 }, n1 + 2, n2 + 1); G.out.ball([0, hd - .015, ph - .05], .112, .085, .115, { col: '#0f1316', r: .06 }, n1, n2); if (B.hi) { G.out.pad([0, hd - .085, ph - .115], .085, .09, .09, { col: '#2b3034', r: .7 }); G.out.cyl([0, hd - .12, ph - .14], [.08, hd - .36, ph - .1], .018, .018, 6, { col: '#2b3034' }); }
}
function kanca(B) {
if (B.lod > 1 || !B.rig.burn.length || !JET[B.id]) return; const z0 = B.D.z0, l = 2.1; let zn = 99; for (const q of B.rig.burn) zn = min(zn, q.p[2] - (q.d || 1.5)); const z = zn - 1.6, y = skinLow(B, z + z0, .02), b = B.bn('kan'), G = B.G.out, k = { bone: b, r: .5, m: .3 }; B.rig.h.kan = { p: [0, y + .06, z], d: [1, 0, 0] }; B.rig.kan = l;
const p = t => [0, y + .06 - .04 * t, z + l * t]; for (let i = 0; i < (B.hi ? 7 : 1); i++) G.cyl(p(i / (B.hi ? 7 : 1)), p((i + 1) / (B.hi ? 7 : 1)), .042, .04, 8, Object.assign({}, k, { col: i & 1 ? '#202428' : '#e9ecee' })); G.pad([0, y - .03, z + l + .02], .17, .13, .20, { bone: b, col: '#8a8f92', r: .4, m: .7 }, 0, 8, 4); G.box([0, y + .06, z], .16, .1, .12, { bone: b, col: '#4a5055', r: .6 });
}
function nozzle(B, o) {
const G = B.G.out, z0 = B.D.z0, np0 = o.n || 15, seg = B.hi ? np0 * 4 : B.lod === 1 ? np0 * 2 : B.lod === 2 ? 8 : 5;
for (const sg of o.x ? [1, -1] : [1]) {
const E = LR(sg), nz = B.lod < 2 ? B.bn('nz' + E) : 0, np = B.lod < 2 ? B.bn('np' + E) : 0, z = o.s - z0, r = o.r, l = o.l || r * 1.9, X = sg * (o.x || 0), Y = o.y || 0, lod1 = B.lod === 1;
const rg = (dz, k, rip = 0) => { const a = []; for (let j = 0; j <= seg; j++) { const g = j / seg * TAU, m = B.hi ? j % 4 : (j % 2) * 2, q = r * k * (m === 0 ? 1 - rip * .9 : m === 2 ? 1 + rip * .25 : 1), saw = o.saw && dz >= l - 1e-6 && B.lod < 2 ? (m === 2 ? .09 : m === 0 ? -.05 : .03) : 0; a.push([X + cos(g) * q, Y + sin(g) * q, z + dz + saw]); } return a; };
const c1 = o.c1 || '#8d8880', c2 = o.c2 || '#5d5a56'; B.rig.h['nz' + E] = { p: [X, Y, z + .02] }; B.rig.h['np' + E] = { p: [X, Y, z + l * .45] };
if (B.lod >= 2) { G.grid([rg(-.1, 1.02), rg(l * .35, 1), rg(l, .8)], { col: c2, r: .45, m: .6 }); G.poly(rg(l * .98, .78).slice(0, -1), [0, 0, 1], { col: '#5a3a26', r: .9, em: 1 }); }
else {
const H = ['#7b7872', c1, '#94866c', '#8a7a6c', '#6e6a78', '#5b5f70', '#4c4a4c', '#3d3937'], pet = (i, j) => { const e = B.hi ? j % 4 : j % 2, c = lin(H[i]), k = e === 0 ? .42 : e === 3 ? .82 : 1; return '#' + new THREE.Color(c[0] * k, c[1] * k, c[2] * k).convertLinearToSRGB().getHexString(); };
G.grid([rg(-.16, 1.0), rg(-.02, 1.045), rg(.05, 1.05), rg(.09, 1.0)], { bone: i => i > 1 ? nz : 0, col: i => i === 1 || i === 2 ? '#6b6f72' : '#3b3f42', r: .4, m: .75 });
G.grid([rg(.07, 1.0, .01), rg(l * .20, 1.0, .03), rg(l * .40, .965, .045), rg(l * .44, .955, .05), rg(l * .46, .935, .06), rg(l * .64, .895, .06), rg(l * .84, .83, .055), rg(l, .77, .045)], { bone: i => i > 4 ? np : nz, col: pet, r: (i, j) => .30 + .05 * (i > 5), m: .82, crease: .5 });
if (B.hi) for (let k = 0; k < np0; k++) { const g = (k + .5) / np0 * TAU, u = cos(g), v = sin(g), P = (dz, q) => [X + u * r * q, Y + v * r * q, z + dz]; G.cyl(P(l * .16, 1.012), P(l * .42, .985), .016, .016, 5, { bone: nz, col: '#a7aaab', r: .3, m: .8 }); }
G.grid([rg(l, .77, .045), rg(l * .985, .735), rg(l * .72, .785, .02), rg(l * .42, .745, .02), rg(-.05, .80), rg(-.8, .78)], { out: -1, bone: i => i < 3 ? np : nz, col: (i, j) => { const e = B.hi ? j % 4 === 0 : j % 2 === 0; return [e ? '#3a342f' : '#6e655c', e ? '#5a4434' : '#8a6f5a', e ? '#6a4c34' : '#a08468', e ? '#855c3e' : '#8b735c', '#a87850', '#d89a60'][i]; }, r: .8, m: .2, em: i => i < 2 ? 0 : 1 });
G.poly(rg(-.78, .78).slice(0, -1), [0, 0, 1], { bone: nz, col: '#e0a468', r: .9, em: 1 }); const c = [X, Y, z - .62], e = [X, Y, z]; for (const q of lod1 ? [.5] : [.30, .56]) G.rev(c, e, [[0, r * q], [.05, r * (q - .035)], [.05, r * (q + .035)], [0, r * q]], lod1 ? 10 : 24, { bone: nz, col: '#2a1b13', r: .9, out: 1 });
if (B.hi) { for (let k = 0; k < 12; k++) { const g = k / 12 * TAU, u = cos(g), v = sin(g), t = .012; G.grid([[[X + u * r * .16 - v * t, Y + v * r * .16 + u * t, c[2] + .03], [X + u * r * .75 - v * t, Y + v * r * .75 + u * t, c[2] + .03]], [[X + u * r * .16 + v * t, Y + v * r * .16 - u * t, c[2] + .03], [X + u * r * .75 + v * t, Y + v * r * .75 - u * t, c[2] + .03]]], { bone: nz, col: '#2a1b13', r: .9, out: [0, 0, 1] }); } G.cyl([X, Y, z - .77], [X, Y, z - .38], r * .22, .04, 16, { bone: nz, col: '#33221a', r: .8 }); }
}
B.rig.burn.push({ p: [X, Y, z + l * .92], r: r * .74, l: o.fl || r * 9, e: sg < 0 ? 0 : 1, bone: nz });
}
}
function kepce(B, p, n, w, h, l, o = {}) { if (B.lod > 1) return; const z0 = B.D.z0, u = norm([n[0], n[1], 0]), t = [-u[1], u[0], 0], R = [], sg = B.hi ? 10 : 6, row = (k, s, ww) => { const r = []; for (let j = 0; j <= sg; j++) { const g = j / sg * PI, a = cos(g), b = sin(g), q = pow(abs(a), .6) * sign(a) * ww / 2, e = pow(b, .6) * h * k - .02; r.push([p[0] + t[0] * q + u[0] * e, p[1] + t[1] * q + u[1] * e, s - z0]); } return r; }; for (const [f, k] of [[0, 1], [.12, 1.06], [.45, .86], [.8, .36], [1, .02]]) R.push(row(k, p[2] + f * l + (o.rake || 0) * (f === 0 ? 0 : 0), w * (1 - f * .35))); B.G.out.grid(R, { out: [u[0], u[1], 0] }); B.G.out.poly(row(.93, p[2] + .012, w * .92), [0, 0, -1], { col: '#07090a', r: 1 }); }
function anten(B, s, x, h, c, low, col) { if (B.lod > 1) return; const y = low ? skinLow(B, s, x) : skinTop(B, s, x), k = low ? -1 : 1, z = s - B.D.z0; B.G.out.plate([[x, y - .02 * k, z], [x, y - .02 * k, z + c], [x, y + h * k, z + c * .95], [x, y + h * k, z + c * .55]], .022, { col: col || '#d6dadb', r: .5 }); }
function fitil(B, L, sg) { if (!B.hi) return; for (const p of L) { let z = p[2] - B.D.z0, y = p[1], bone = 0, best = 1.2; for (const u of B.guide) { if (u.ax || u.sg !== sg || p[0] < u.S0 || p[0] > u.S1) continue; const q = u.at(p[0]), e = u.pt(q, .985, 0), d = abs(e[2] - (p[2] - B.D.z0)); if (d < best) { best = d; y = e[1]; z = e[2]; const c = u.cuts.find(c => c.te && p[0] > c.a && p[0] < c.b); bone = c ? B.bn(c.teb) : u.bone; } } B.G.out.cyl([sg * p[0], y, z - .02], [sg * p[0], y, z + .20], .008, .004, 4, { bone, col: '#1d2022', r: .7 }); } }
function kaporta(B, sg, x, y, s0, s1, r) { if (B.lod > 1) return; const z0 = B.D.z0, l = s1 - s0; B.G.out.rev([sg * x, y, s0 - z0], [sg * x, y, s1 - z0], [[0, 0], [l * .12, r * .6], [l * .4, r], [l * .75, r * .8], [l, 0]], B.hi ? 10 : 5, {}); }
function top(B, x, s, y, l) { if (B.lod > 1) return; const G = B.G.out, z = s - B.D.z0; G.ball([x, y, z + l * .5], .05, .075, l * .55, { col: '#5d6063', r: .5, m: .6 }, 10, 8); G.cyl([x + sign(x) * .035, y, z - .02], [x + sign(x) * .035, y, z + l * .5], .034, .034, 8, { col: '#14161a', r: .5, m: .6 }); }
function goz(B, x, y, s, r) { if (B.lod > 1) return; const G = B.G.out, z = s - B.D.z0; G.rev([x, y - r * 1.25, z + r * .15], [x, y, z + r * .15], [[0, r * 1.75], [r * .55, r * 1.35], [r * .95, r * 1.04]], B.hi ? 18 : 9, {}); G.ball([x, y, z], r, r * 1.02, r, { col: '#3f474c', r: .35, m: .3 }, B.hi ? 18 : 10, B.hi ? 12 : 6); G.ball([x, y + r * .16, z - r * .30], r * .74, r * .72, r * .78, { col: '#0d2430', r: .04 }, B.hi ? 14 : 8, B.hi ? 9 : 5); }
function gear(B, n, m) {
if (B.lod >= 3) return; const G = B.G.out, z0 = B.D.z0, yG = B.D.yG, hi = B.hi, sg8 = hi ? 10 : 6, g = (b, x) => Object.assign({ bone: B.bn(b), col: CC.gear, r: .4 }, x);
{ const ny = -yG + n.r, z = n.s - z0, zw = z + (n.dz || 0), yt = n.y; B.rig.h.nLeg = { p: [0, yt, z], k: n.aft ? -1 : 1 }; B.rig.h.nWh = { p: [0, ny, zw], r: n.r };
G.cyl([0, yt, z], [0, lerp(yt, ny, .62), lerp(z, zw, .3)], .065, .06, sg8, g('nLeg')); G.cyl([0, lerp(yt, ny, .55), lerp(z, zw, .3)], [0, ny + n.r * .5, zw], .042, .042, sg8, g('nLeg', { col: CC.chrome, m: .9, r: .15 }));
if (n.twin) { G.cyl([-.16, ny, zw], [.16, ny, zw], .04, .04, sg8, g('nLeg')); G.cyl([0, ny + n.r * .6, zw], [0, ny, zw], .05, .05, sg8, g('nLeg')); for (const q of [-1, 1]) wheel(B, G, [q * .16, ny, zw], n.r, n.w, B.bn('nWh')); } else { for (const q of hi ? [-1, 1] : [1]) G.cyl([q * (n.w * .5 + .03), ny + n.r * .7, zw - .02], [q * (n.w * .5 + .03), ny, zw], .022, .022, 6, g('nLeg')); wheel(B, G, [0, ny, zw], n.r, n.w, B.bn('nWh')); }
if (hi) { G.cyl([0, lerp(yt, ny, .4), z], [0, yt, z + (n.aft ? -.9 : .9) * .8], .025, .025, 6, g('nLeg')); G.cyl([0, lerp(yt, ny, .62), z], [0, lerp(yt, ny, .62), z - .1], .075, .08, 12, g('nLeg', { col: '#eef3f6', m: .6, r: .1 })); G.cyl([-.02, lerp(yt, ny, .45), z - .02], [-.02, lerp(yt, ny, .45), z - .08], .055, .06, 10, g('nLeg', { col: '#eef3f6', m: .6, r: .1 })); }
if (B.lod < 2) flaps(B, 'n', n.dr || [n.s - (n.aft ? 1.3 : 1.6), n.s + .35, .02, .3], true); }
for (const sg of [1, -1]) { const E = LR(sg), X = q => [q[0] * sg, q[1], q[2]], z = m.s - z0, zt = (m.st || m.s) - z0, wy = -yG + m.r, top = X([m.xt, m.yt, zt]), kn = X([m.x - m.w * .62, wy + m.r * .55, z]); B.rig.h['mLeg' + E] = { p: top, k: m.aft ? -1 : 1 }; B.rig.h['mWh' + E] = { p: X([m.x, wy, z]), r: m.r };
G.cyl(top, mix3(top, kn, .62), .085, .078, sg8, g('mLeg' + E)); G.cyl(mix3(top, kn, .55), kn, .055, .055, sg8, g('mLeg' + E, { col: CC.chrome, m: .9, r: .15 })); G.cyl(kn, X([m.x, wy, z]), .06, .05, sg8, g('mLeg' + E)); wheel(B, G, X([m.x, wy, z]), m.r, m.w, B.bn('mWh' + E));
if (hi) { G.cyl(mix3(top, kn, .55), add(top, X([-.05, .02, -.75])), .03, .03, 6, g('mLeg' + E)); G.cyl(mix3(top, kn, .5), add(top, X([-.42, .0, .02])), .032, .032, 6, g('mLeg' + E)); G.cyl(add(mix3(top, kn, .62), [0, 0, .09]), add(kn, [0, .02, .1]), .018, .018, 5, g('mLeg' + E)); }
if (B.lod < 2) flaps(B, 'm' + E, m.dr.slice(0, 2).concat(m.dr.slice(2).map(v => v * sg)), false, sg); }
}
function flaps(B, name, d, two, sg = 1) {
const G = B.G.out, z0 = B.D.z0, [s0, s1, xa, xb] = d, ns = B.hi ? 6 : 2, col = (x, off) => { const r = []; for (let i = 0; i <= ns; i++) { const s = lerp(s0, s1, i / ns); r.push([x, skinLow(B, s, x) + off, s - z0]); } return r; };
const strip = (x0, x1, off, o) => { const R = []; for (let j = 0; j <= 3; j++) R.push(col(lerp(x0, x1, j / 3), off)); G.grid(R, o); };
const side = two ? [1, -1] : [sg]; strip(two ? -xb : xa, xb, -.006, { bone: B.bn('w' + name), col: '#0e1011', r: 1, out: [0, -1, 0] });
for (const q of side) { const a = two ? q * xa : xa, b = two ? q * xb : xb, bn = 'd' + name + (two ? LR(q) : ''), i = B.bn(bn); strip(a, b, -.012, { bone: i, out: [0, -1, 0] }); strip(a, b, .012, { bone: i, col: '#c9cfd2', out: [0, 1, 0], r: .6 }); const c = col(b, -.01), dn = norm(sub(c[ns], c[0])); B.rig.h[bn] = { p: c[0], d: dn, sg: q }; }
}
const pylon = (G, p, h, l = 1.7) => { if (h < .06) return; const z = p[2], q = [[p[0], p[1] + h, z - l * .55], [p[0], p[1] + h, z + l * .5], [p[0], p[1] - .01, z + l * .42], [p[0], p[1] - .01, z - l * .34]]; G.plate(q, .09, { col: '#7d868b', r: .5 }); };
const lamp = (B, p, col, kind = 2, r = .045) => { B.rig.lamps.push([p, col, kind, clamp(r / .045, .4, 2.6)]); if (B.lod < 3) B.G.out.ball(p, r, r * .8, r * 1.8, { col, r: .1, em: kind }, B.hi ? 8 : 4, B.hi ? 5 : 2); };
const strip = (B, a, b, w, up) => { if (B.lod > 1) return; const d = norm(sub(b, a)), q = mul(norm(cross(d, up)), w / 2), o = mul(up, .012); B.G.out.grid([[add(add(a, q), o), add(add(a, q, -1), o)], [add(add(b, q), o), add(add(b, q, -1), o)]], { col: '#b9d86a', r: .5, em: 4, out: up }); };
const probe = (B, a, b, r = .02) => { if (B.lod < 2) B.G.out.cyl(a, b, r, r * .35, B.hi ? 8 : 4, { col: '#5c6468', r: .4, m: .4 }); };
const disc = (x, r, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); };
const BADGE = {
orvan(x, a = '#f2f6f5', b = '#12837c') { disc(x, .5, a); disc(x, .43, b); x.strokeStyle = a; x.lineWidth = .075; x.lineCap = 'round'; for (const [y, w] of [[-.13, .25], [.05, .31], [.23, .24]]) { x.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * 2 - 1; x.lineTo(t * w, y + sin(t * PI * 2) * .055); } x.stroke(); } },
karanya(x, a = '#eef3fa', b = '#2b4aa0') { const hex = (r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(sin(i / 6 * TAU) * r, -cos(i / 6 * TAU) * r); x.closePath(); x.fill(); }; hex(.52, a); hex(.44, b); x.fillStyle = a; x.beginPath(); x.moveTo(-.33, .20); x.lineTo(-.12, -.12); x.lineTo(-.03, .0); x.lineTo(.09, -.24); x.lineTo(.33, .20); x.closePath(); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(.09, -.12); x.lineTo(.15, .02); x.lineTo(.09, -.02); x.lineTo(.03, .03); x.closePath(); x.fill(); },
zerhan(x, a = '#f0dfae', b = '#a3401f') { disc(x, .5, a); disc(x, .43, b); x.fillStyle = a; for (let i = 0; i < 9; i++) { const g = PI + (i + .5) / 9 * PI; x.beginPath(); x.moveTo(cos(g - .07) * .21, .10 + sin(g - .07) * .21); x.lineTo(cos(g) * .37, .10 + sin(g) * .37); x.lineTo(cos(g + .07) * .21, .10 + sin(g + .07) * .21); x.closePath(); x.fill(); } x.beginPath(); x.arc(0, .10, .165, PI, 0); x.closePath(); x.fill(); x.fillRect(-.30, .15, .60, .055); },
safak(x, a = '#f6f2ea', b = '#d8452e') { disc(x, .5, a); disc(x, .43, '#24405f'); x.save(); x.beginPath(); x.arc(0, 0, .43, 0, TAU); x.clip(); x.fillStyle = b; x.fillRect(-.5, .08, 1, .5); x.fillStyle = '#ffc95e'; x.beginPath(); x.arc(0, .08, .2, PI, 0); x.closePath(); x.fill(); x.fillStyle = a; x.fillRect(-.5, .06, 1, .05); x.restore(); },
as(x, a = '#e9e9e9', b = '#c2202a') { x.fillStyle = b; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .16 : .5, g = i / 8 * TAU; x.lineTo(sin(g) * r, -cos(g) * r); } x.closePath(); x.fill(); disc(x, .13, a); }
};
const LIVN = {
orvan: { ad: 'Orvan deniz', tr: 1, k: 'dalga', t: ['#75888b', '#3f7374', '#525f63'], b: '#a2b0b2', radome: '#525c60', r: 'orvan', no: '#f1f6f6', helmet: '#e6ecec', fr: '#39b7a5' },
karanya: { ad: 'Karanya buz', tr: 1, k: 'kirik', t: ['#8595a3', '#42536a', '#b0bcc6', '#61758a'], b: '#b0bbc4', radome: '#3c4654', r: 'karanya', no: '#f3f6fa', helmet: '#dfe6ee', fr: '#7f8ff0' },
zerhan: { ad: 'Zerhan kum', tr: 1, k: 'leke', t: ['#ac9878', '#765039', '#8c7d60'], b: '#bdb19a', radome: '#544c42', r: 'zerhan', no: '#2b1d14', helmet: '#d8c69c', fr: '#e0a43a' },
safak: { ad: 'Şafak Filosu', tr: 0, k: 'kirik', t: ['#5c6970', '#454f57', '#6f7c83'], b: '#8f9ba1', radome: '#3c4449', r: 'safak', no: '#f0efe9', helmet: '#e8e2d4', fr: '#ff9d4a' },
as: { ad: 'Kara As', tr: 1, as: true, k: 'as', t: ['#1d2023', '#121416', '#2a2e32'], b: '#26292c', radome: '#101214', f: '#c3202b', f2: '#ffffff', r: 'as', no: '#c3202b', helmet: '#c3202b', fr: '#ff3848' },
as_altin: { ad: 'Altın Kuyruk', tr: 1, as: true, k: 'as', t: ['#1f1f1e', '#131312', '#2d2b27'], b: '#292824', radome: '#11110f', f: '#e2a92c', f2: '#2a1c05', r: 'as', no: '#e2a92c', helmet: '#e2a92c', fr: '#ffc23d' },
as_buz: { ad: 'Buz Kuyruk', tr: 1, as: true, k: 'as', t: ['#1b2027', '#10141a', '#262e38'], b: '#242a31', radome: '#0e1217', f: '#4fc3ea', f2: '#ffffff', r: 'as', no: '#74d3f2', helmet: '#74d3f2', fr: '#66d9ff' },
as_yesil: { ad: 'Zehir Kuyruk', tr: 1, as: true, k: 'as', t: ['#1c201c', '#111411', '#272d27'], b: '#252a25', radome: '#0f120f', f: '#7fcb3a', f2: '#10210a', r: 'as', no: '#8fdc48', helmet: '#8fdc48', fr: '#9cf04e' },
as_mor: { ad: 'Mor Kuyruk', tr: 1, as: true, k: 'as', t: ['#1f1c23', '#131116', '#2c2733'], b: '#28242d', radome: '#110f14', f: '#9a4fd6', f2: '#ffffff', r: 'as', no: '#b877ea', helmet: '#b877ea', fr: '#c07bff' },
engerek: { ad: 'Engerek', tr: 1, as: true, k: 'as', t: ['#232318', '#15160f', '#33321f'], b: '#2b2b20', radome: '#121209', f: '#c9d62f', f2: '#1a1d05', r: 'as', no: '#d3df45', helmet: '#d3df45', fr: '#dcea4a' },
kuzgun: { ad: 'Kuzgun', tr: 1, as: true, k: 'as', t: ['#17181c', '#0d0e11', '#23252b'], b: '#1d1f23', radome: '#0b0c0e', f: '#a3121f', f2: '#d9dde0', r: 'as', no: '#d9dde0', helmet: '#a3121f', fr: '#ff3848' },
sivil: { ad: 'Sivil taşıyıcı', k: 'yok', t: ['#e4e7e8', '#2f5f86'], b: '#c3c9cc', radome: '#9aa1a5', r: 'yok', no: '#2f5f86', helmet: '#e8e8e8', fr: '#9fd0f0' },
as_beyaz: { ad: 'Hayalet', tr: 1, as: true, k: 'as', t: ['#222426', '#141516', '#303335'], b: '#2a2c2e', radome: '#131415', f: '#eceff1', f2: '#c3202b', r: 'as', no: '#eceff1', helmet: '#eceff1', fr: '#ffffff' }
};
const STD = {
su57: { k: 'kirik', t: ['#75858f', '#54636d', '#a3b1b9', '#64747e'], b: '#aebbc2', radome: '#c7ced2', no: '#c5303a' }, su35: { k: 'leke', t: ['#5d6d76', '#485862', '#6b7b84'], b: '#94a9b4', radome: '#7d878b', no: '#c5303a' },
mig29: { k: 'leke', t: ['#8b999f', '#5d6d73', '#77868c'], b: '#aab7bc', radome: '#6f787b', no: '#2d56a0' }, j20: { k: 'kirik', t: ['#4c5358', '#5f686d', '#3f464b'], b: '#7e888d', radome: '#454c51', no: '#d9b445' },
j35: { k: 'kirik', t: ['#5f696f', '#545d63', '#6b757b'], b: '#858f95', radome: '#5a636a', no: '#d9b445' }, j10: { k: 'dalga', t: ['#7d8b94', '#64727b', '#8d9aa2'], b: '#a7b2b8', radome: '#5b646a', no: '#c5303a' },
awacs: { k: 'yok', t: ['#c6ccd0', '#b8bfc4'], b: '#a9b1b6', radome: '#8d959a', no: '#39434a' }, tanker: { k: 'yok', t: ['#aeb6bb', '#a2aab0'], b: '#969fa5', radome: '#7b8489', no: '#39434a' }, bomber: { k: 'kirik', t: ['#5b656b', '#474f55', '#6d777d'], b: '#4d555a', radome: '#363c41', no: '#d5d9db' },
heli: { k: 'leke', t: ['#6a6f57', '#4d5140', '#7f7f63'], b: '#868b7a', radome: '#4b4f42', no: '#e5e1c8' }, iha: { k: 'yok', t: ['#7f878a', '#747c7f'], b: '#8d9598', radome: '#5d6467', no: '#d9a13a' }
};
const KP = { duz: 'yok', kirik: 'kirik', bulut: 'leke', pix: 'piksel', serit: 'serit', as: 'altin' };
const LIVS = (type, id) => { const s = STD[type], q = LIVN[id], j = id !== 'std' && (JETS.LIV[id] || id === 'pakt' && K.PAKT); if (q) { const r = Object.assign({ id }, q); if ((type === 'awacs' || type === 'tanker') && !q.as && q.k !== 'yok') { const g = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color('#c4cacd'), k).getHexString(); r.k = 'yok'; r.t = [g(q.t[0], .72), g(q.t[0], .55), q.t[2]]; r.b = g(q.b, .35); r.no = '#2c353b'; } return r; } if (j) return { id, ad: j.ad, k: KP[j.pat] || 'kirik', t: [j.top].concat(j.cols || []), b: j.bot, radome: j.nose, no: j.acc || (j.dark ? '#c8cdd2' : '#e9edf0'), r: id === 'pakt' ? 'karanya' : 'safak', helmet: j.acc || '#d8dbdd', fr: j.acc, f: id === 'gece' ? j.acc : null, f2: '#ffffff', rough: j.rough ? j.rough / .5 : 1, metal: j.metal > .3 ? j.metal : 0 }; return Object.assign({ id: 'std', ad: 'Fabrika', r: 'safak', helmet: '#d8dbdd' }, s || STD.su35); };
const ASN = { Kuzgun: 'kuzgun', Engerek: 'engerek', 'Pas Tilkisi': 'as', 'Gri Doğan': 'as_beyaz', 'Çöl Akrebi': 'as_altin', 'Kızıl Ayaz': 'as_buz', Hayalet: 'as_mor', 'Demir Gaga': 'as_yesil' }, asLiv = ad => ASN[ad] || ASL[hash(ad || '') % ASL.length], ASL = ['as', 'as_altin', 'as_buz', 'as_yesil', 'as_mor', 'as_beyaz'];
let yMe = null, yU = null; function yurt() { const m = typeof W !== 'undefined' && W.me; if (!m) return null; if (m === yMe) return yU; const g = typeof OPS !== 'undefined' && OPS.gorev, b = g && g.bolum && OPS._ && OPS._.BOLUM && OPS._.BOLUM.find(q => q.ad === g.bolum); let u = b && b.ulke || null; if (!u && typeof YER !== 'undefined') { let d = 1e9; for (const k in YER) { const y = YER[k], e = hypot(y.x - m.x, y.z - m.z); if (e < d) { d = e; u = y.u; } } } if (!LIVN[u]) u = null; if (abs(m.x) + abs(m.z) > 1) { yMe = m; yU = u; } return u; }
/** colours of the three enemy states of this game: lakes and dark forests, snow, desert */ const YUL = [['dranova', 'orvan'], ['brenok', 'karanya'], ['ustrak', 'zerhan']];
function pickLiv(type, o) { const w = o.livery || o.e && (o.e.liv || o.e.as && JET[type] && asLiv(o.e.ad)); if (w && (LIVN[w] || JETS.LIV[w] || w === 'std' || w === 'pakt')) return w; if (o.ulke && LIVN[o.ulke]) return o.ulke; if (o.tr === 1) { const h = yurt(); if (h) return h; for (const u of YUL) if (typeof ULKE !== 'undefined' && ULKE[u[0]] && ULKE[u[0]].jet && ULKE[u[0]].jet.includes(type)) return u[1]; return 'karanya'; } return STD[type] ? 'std' : 'safak'; }
function pattern(P, D, L) {
const { x } = P, Q = D.pr, len = Q.sB - Q.sA, R = rng(hash(D.id + L.k)), T = L.t, seedS = i => Q.sA + len * i;
const soft = c => { if (P.size > 400) { x.shadowColor = c; x.shadowBlur = P.size / 2048 * 9; } };
const draw = () => {
if (L.k === 'kirik') { const n = 15; for (let i = 0; i < n; i++) { const a = seedS((i + .1 + .6 * r()) / n), w = len / n * (.5 + r() * .9), sl = (r() < .5 ? -1 : 1) * (.35 + r() * .8), o = (r() - .5) * 2, c = T[1 + i % (T.length - 1)], X = Q.X * 1.3, kx = (r() - .5) * X, q = (.4 + r() * 1.3) * (r() < .5 ? -1 : 1); P.poly([[a - w / 2 + sl * -X, -X], [a - w / 2 + sl * kx + q * .6, kx], [a - w / 2 + sl * X * .5 + o, X], [a + w / 2 + sl * X * .5 + o * .4, X], [a + w / 2 + sl * kx - q * .4, kx + .5], [a + w / 2 + sl * -X, -X]], c); } }
else if (L.k === 'dalga') { for (let i = 0; i < 9; i++) { const a = seedS((i + .5) / 9), w = len / 9 * (i % 3 === 2 ? .30 : .52), p1 = r() * 6, p2 = r() * 6, c = T[1 + (i % 3 === 2 ? 1 : 0)], X = Q.X * 1.2, e = (y, sg) => a + y * .32 + sin(y * 1.15 + p1) * .55 + sin(y * 2.6 + p2) * .20 + sg * w / 2 * (1 + .35 * sin(y * .9 + p2)); x.beginPath(); for (let k = 0; k <= 60; k++) { const y = -X + k / 60 * 2 * X; x.lineTo(e(y, -1), y); } for (let k = 60; k >= 0; k--) { const y = -X + k / 60 * 2 * X; x.lineTo(e(y, 1), y); } x.closePath(); x.fillStyle = c; soft(c); x.fill(); } x.shadowBlur = 0; }
else if (L.k === 'leke') { for (let i = 0; i < 26; i++) { const a = seedS(r()), b = (r() * 2 - 1) * Q.X * 1.1, s = (.55 + r() * 1.1) * len / 20, c = T[1 + (i % 5 < 3 ? 0 : 1) % (T.length - 1)], p = r() * 9, m = 3 + (r() * 2 | 0); x.beginPath(); for (let k = 0; k <= 40; k++) { const g = k / 40 * TAU, q = s * (1 + .30 * sin(g * m + p) + .16 * sin(g * (m + 2) + p * 2)); x.lineTo(a + cos(g) * q * 1.5, b + sin(g) * q); } x.closePath(); x.fillStyle = c; soft(c); x.fill(); } x.shadowBlur = 0; }
else if (L.k === 'piksel') { const c0 = len / 64, n = 3; for (let i = 0; i < 190; i++) { const a = r() * len, b = (r() * 2 - 1) * Q.X * 1.2, c = T[1 + i % (T.length - 1)], w = c0 * (2 + (r() * 6 | 0)); x.fillStyle = c; for (let k = 0; k < n + 3; k++) { const X = Q.sA + round((a + (r() - .5) * w * 1.6) / c0) * c0, Y = round((b + (r() - .5) * w) / c0) * c0; x.fillRect(X, Y, c0 * (1 + (r() * 4 | 0)), c0 * (1 + (r() * 3 | 0))); } } }
else if (L.k === 'serit') { for (const [a, w, c] of [[.30, .035, T[1]], [.36, .015, T[1]], [.72, .09, T[1]], [.84, .03, T[2] || T[1]]]) P.poly([[seedS(a), 0], [seedS(a) + Q.X * .8, -Q.X * 1.3], [seedS(a + w) + Q.X * .8, -Q.X * 1.3], [seedS(a + w), 0], [seedS(a + w) + Q.X * .8, Q.X * 1.3], [seedS(a) + Q.X * .8, Q.X * 1.3]], c); }
else if (L.k === 'altin') { P.poly([[seedS(.42), 0], [seedS(.95), -Q.X * 1.2], [seedS(1.1), -Q.X], [seedS(.74), 0], [seedS(1.1), Q.X], [seedS(.95), Q.X * 1.2]], T[1]); P.poly([[seedS(.36), 0], [seedS(.92), -Q.X * 1.25], [seedS(.945), -Q.X * 1.25], [seedS(.40), 0], [seedS(.945), Q.X * 1.25], [seedS(.92), Q.X * 1.25]], T[2] || T[1]); }
else if (L.k === 'yok' && T[1]) { x.fillStyle = T[1]; x.globalAlpha = .55; P.poly([[seedS(.2), -.9], [seedS(.95), -Q.X * .5], [seedS(.95), Q.X * .5], [seedS(.2), .9]], T[1]); x.globalAlpha = 1; }
}; let r; const re = () => { r = rng(hash(D.id + L.k) + 5); };
P.on('T', () => { re(); draw(); }); for (const g of ['R', 'L']) P.on(g, () => { x.transform(1, 0, 0, g === 'R' ? -1 : 1, 0, (g === 'R' ? 1 : -1) * (Q.w0 || 1.2) * 1.2); re(); draw(); });
}
function levha(P, D, g, L) {
const { x } = P, Q = D.pr, GU = g.guide, pl = g.plan, z0 = D.z0, st = D.stealth, lw = max(st ? .016 : .015, P.px * 1.05), hi = P.size > 1500, rnd = rng(hash(D.id) + 11), rnd2 = rng(77), big = Q.X > 9 ? 2.4 : Q.X < 2 ? .35 : 1;
const ink = L ? (L.as ? 'rgba(120,130,140,' : 'rgba(16,20,26,') : null, Pn = (ne, k) => K.yuzey.kalem(x, ne, k), C = (c, k) => L ? ink + c * (k || 1) * .46 + ')' : (Pn('oy', min(.85, c * 1.0 + .08)), x.strokeStyle);
const LN = (pts, c = .42, w = 1) => { P.line(pts, lw * w, C(c)); }, dot = (px, py, r) => { x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
const riv = (a, b, d = .10) => { if (!hi || st || big < .5) return; const n = floor(hypot(b[0] - a[0], b[1] - a[1]) / (d * big)); if (L) x.fillStyle = ink + '.14)'; else Pn('kab', .17); const r = lw * .55; for (let i = 1; i < n; i++) { const t = i / n; x.fillRect(lerp(a[0], b[0], t) - r, lerp(a[1], b[1], t) - r, 2 * r, 2 * r); } };
const tone = (pts, v) => { if (L) P.poly(pts, (v > 0 ? 'rgba(255,255,255,' : 'rgba(0,0,0,') + abs(v) * .42 + ')'); else { Pn(v > 0 ? 'puruz' : 'parlak', abs(v) * 1.6); P.poly(pts); x.fill(); } };
const hatch = (cx, cy, w, h, kind) => { const p = kind === 2 ? [[-w / 2 - h * .4, 0], [-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 + h * .4, 0], [w / 2, h / 2], [-w / 2, h / 2]] : [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], q = p.map(e => [cx + e[0], cy + e[1]]); tone(q, (rnd() - .5) * .16); q.push(q[0]); LN(q, .42, .9); if (hi && !st && big > .5) { if (L) x.fillStyle = ink + '.35)'; else Pn('asin', .5); for (const e of p) dot(cx + e[0] * .82, cy + e[1] * .76, lw * .55); } };
const vent = (cx, cy, w, h, n) => { for (let i = 0; i < n; i++) { const e = cx + (i / (n - 1) - .5) * w; P.line([[e, cy - h / 2], [e, cy + h / 2]], w / n * .5, L ? 'rgba(8,10,12,.8)' : (Pn('oy', .9), x.strokeStyle)); } };
const saw = (s, y0, y1, c = .5) => { const n = max(2, round(abs(y1 - y0) / (.32 * big))), p = []; for (let i = 0; i <= n; i++) p.push([s + (i % 2 ? .13 : -.03) * big, lerp(y0, y1, i / n)]); LN(p, c, 1.15); };
const s0 = Q.rad || .8 * big, s1 = Q.sB - .8 * big, frames = []; for (let s = s0; s < s1; s += (st ? 1.25 + rnd() * .7 : .62 + rnd() * .42) * big) frames.push(s);
const hw = s => { for (let i = 1; i < pl.length; i++) if (pl[i][0] >= s) return pl[i][1]; return .5; };
P.tb((q, r) => {
x.save(); x.beginPath(); for (const p of pl) x.lineTo(p[0], p[1]); for (let i = pl.length - 1; i >= 0; i--) x.lineTo(pl[i][0], -pl[i][1]); x.closePath(); x.clip();
const str = st ? [0, .5, 1] : [0, .30, .64, 1]; for (let i = 0; i < frames.length - 1; i++) { const a = frames[i], b = frames[i + 1], w = max(.5, hw((a + b) / 2)); for (let j = 0; j < str.length - 1; j++) for (const sg of [1, -1]) { const y0 = str[j] * w * sg, y1 = str[j + 1] * w * sg; tone([[a, y0], [b, y0], [b, y1], [a, y1]], (rnd() - .5) * .11); const k = rnd(), top = r === 'T' && a < Q.can[1] + .2 && abs(y0) < .9; if (!top && k < (st ? .22 : big < .5 ? .10 : .34)) hatch((a + b) / 2, (y0 + y1) / 2, (b - a) * (.35 + rnd() * .3), abs(y1 - y0) * (.35 + rnd() * .3), st ? 2 : 1); else if (!top && k > .955 && j) vent((a + b) / 2, (y0 + y1) / 2, .3 * big, .22 * big, 6); } }
frames.forEach((s, k) => { if (st && k % 2 && k) { saw(s, -hw(s) * .92, hw(s) * .92, .34); return; } LN([[s, -9 * big], [s, 9 * big]], k % 3 ? .24 : .40); riv([s + .05, -2.6], [s + .05, 2.6]); riv([s - .05, -2.6], [s - .05, 2.6]); });
for (const f of str.slice(1, -1)) for (const sg of [1, -1]) { const p = pl.filter(e => e[0] > s0 && e[0] < s1).map(e => [e[0], sg * e[1] * f]); LN(p, .30); for (let i = 0; i < p.length - 1; i++) riv([p[i][0], p[i][1] + .05], [p[i + 1][0], p[i + 1][1] + .05], .12); }
x.restore();
for (const u of GU.filter(u => u.ax === 0)) { x.save(); x.beginPath(); for (const q of u.st) x.lineTo(q[2] + z0, u.sg * q[0]); for (let i = u.st.length - 1; i >= 0; i--) { const q = u.st[i]; x.lineTo(q[2] + q[3] + z0, u.sg * q[0]); } x.closePath(); x.clip(); kanat(u, (v, t) => { const e = u.at(v); return [e[2] + t * e[3] + z0, u.sg * v]; }, 1); x.restore(); }
});
function kanat(u, E, hb) {
const sp = u.S1 - u.S0, N = 14, along = t => { const p = []; for (let i = 0; i <= N; i++) p.push(E(lerp(u.S0, u.S1, i / N), t)); return p; }, T0 = st ? [.02, .27, .52, .74, 1] : [.02, .16, .34, .54, .74, 1], nr = max(2, round(sp / ((st ? 1.0 : .72) * big)));
for (let i = 0; i < nr; i++) for (let j = 0; j < T0.length - 1; j++) { const a = u.S0 + sp * i / nr, b = u.S0 + sp * (i + 1) / nr; tone([E(a, T0[j]), E(b, T0[j]), E(b, T0[j + 1]), E(a, T0[j + 1])], (rnd() - .5) * .10); if (j && j < T0.length - 2 && rnd() < (big < .5 ? .05 : .26)) { const m = E((a + b) / 2, (T0[j] + T0[j + 1]) / 2); if (st) { x.beginPath(); x.ellipse(m[0], m[1], .13, .085, 0, 0, TAU); x.lineWidth = lw * .9; x.strokeStyle = C(.4); x.stroke(); } else hatch(m[0], m[1], .22 * big, .15 * big, 1); } }
if (L) P.line(along(.012), max(.04 * big, lw * 2.4), L.as ? 'rgba(90,96,102,.45)' : 'rgba(205,212,216,.22)'); else if (!st) { const e = along(.008); for (let i = 0; i < N; i++) { Pn('asin', .15 + rnd2() * .5); P.line([e[i], e[i + 1]], (.02 + rnd2() * .05) * big, x.strokeStyle); } }
for (const t of T0.slice(1, -1)) { LN(along(t), .30); riv(E(u.S0, t + .012), E(u.S1, t + .012), .09); } for (let i = 1; i < nr; i++) { const v = u.S0 + sp * i / nr; LN([E(v, .02), E(v, .985)], i % 2 ? .20 : .32); riv(E(v + .04, .06), E(v + .04, .74), .11); }
for (const c of u.cuts) { const box = (t0, t1) => LN([E(c.a, t0), E(c.b, t0), E(c.b, t1), E(c.a, t1), E(c.a, t0)], .9, 1.5); if (c.te) box(c.te, 1); if (c.le) box(0, c.le); }
}
P.sd((q, r) => {
frames.forEach((s, k) => { LN([[s, -3 * big], [s, (Q.ys || .9)]], k % 3 ? .22 : .36); riv([s + .05, -1.2 * big], [s + .05, Q.ys || .9]); }); const ys = st ? [-1.6, -.3, .25, Q.ys || .9] : [-1.7, -.85, -.35, .22, Q.ys || .9];
for (let i = 0; i < frames.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { const a = frames[i], b = frames[i + 1]; tone([[a, ys[j] * big], [b, ys[j] * big], [b, ys[j + 1] * big], [a, ys[j + 1] * big]], (rnd() - .5) * .11); if (rnd() < .26) hatch((a + b) / 2, (ys[j] + ys[j + 1]) / 2 * big, (b - a) * .5, .24 * big, st ? 2 : 1); }
for (const y of ys.slice(1, -1)) { LN([[s0, y * big], [Q.sB - 1, y * big]], .26); riv([s0, y * big + .05], [Q.sB - 1, y * big + .05]); }
for (const u of GU.filter(u => u.ax === 1)) { if ((r === 'R') !== (u.sg > 0) && abs(u.st[0][0]) > .2) continue; x.save(); x.beginPath(); for (const q of u.st) x.lineTo(q[2] + z0, q[1]); for (let i = u.st.length - 1; i >= 0; i--) { const q = u.st[i]; x.lineTo(q[2] + q[3] + z0, q[1]); } x.closePath(); x.clip(); if (!L) { x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgb(160,128,0)'; x.fillRect(Q.sA, -20, 99, 60); } kanat(u, (v, t) => { const e = u.at(v); return [e[2] + t * e[3] + z0, v]; }); x.restore(); }
});
if (D.kabart) D.kabart(P, L, { LN, riv, hatch, vent, tone, lw });
}
function detail(D, size) { const P = painter(D, size, K.yuzey.sayfa(size, size)); levha(P, D, geoFor(D.id, 1), null); return P.c; }
function paintAll(D, L, size, no) {
const P = painter(D, size), { x } = P, Q = D.pr, g = geoFor(D.id, 1), GU = g.guide, pl = g.plan, hi = size >= 1024, z0 = D.z0, wl = Q.wl === undefined ? -.2 : Q.wl, rnd = rng(hash(D.id) + 11), ink = L.as ? 'rgba(130,140,150,' : 'rgba(18,24,30,', lw = max(.014, P.px * .95);
for (const r of ['T', 'R', 'L']) P.fill(r, L.t[0]); P.fill('B', L.b); pattern(P, D, L);
P.sd(() => { const gr = x.createLinearGradient(0, wl - .22, 0, wl + .22); gr.addColorStop(0, L.b); gr.addColorStop(1, L.b + '00'); x.fillStyle = gr; x.beginPath(); x.moveTo(Q.sA, -9); x.lineTo(Q.sB, -9); for (let i = 60; i >= 0; i--) { const s = lerp(Q.sA, Q.sB, i / 60); x.lineTo(s, wl + .2 + (L.k === 'kirik' ? (i % 4 < 2 ? .12 : -.05) : sin(i * .9) * .06)); } x.closePath(); x.fill(); });
if (Q.rad) { P.all((q, r) => { x.fillStyle = L.radome; x.beginPath(); const b = Q.rad, z = Q.radS || 0; x.moveTo(-1, -4); x.lineTo(b - z, -4); if (z) for (let i = 0; i <= 12; i++) x.lineTo(b + (i % 2 ? z : -z), -1.5 + i * .25); x.lineTo(b - z, 4); x.lineTo(-1, 4); x.closePath(); x.fill(); P.line([[b, -4], [b, 4]], lw, ink + '.5)'); }); }
const outline = (sg2) => { x.beginPath(); for (const p of pl) x.lineTo(p[0], p[1]); for (let i = pl.length - 1; i >= 0; i--) x.lineTo(pl[i][0], -pl[i][1]); x.closePath(); };
const wingShape = u => { x.beginPath(); for (const q of u.st) x.lineTo(q[2] + z0, u.sg * q[0]); for (let i = u.st.length - 1; i >= 0; i--) { const q = u.st[i]; x.lineTo(q[2] + q[3] + z0, u.sg * q[0]); } x.closePath(); }, finShape = u => { x.beginPath(); for (const q of u.st) x.lineTo(q[2] + z0, q[1]); for (let i = u.st.length - 1; i >= 0; i--) { const q = u.st[i]; x.lineTo(q[2] + q[3] + z0, q[1]); } x.closePath(); };
const fins = GU.filter(u => u.ax === 1 && u.S1 > .8), wings = GU.filter(u => u.ax === 0);
if (!L.f) for (const u of fins) P.sd(() => { x.save(); finShape(u); x.clip(); const a = u.st[0], b = u.st[u.st.length - 1], c = a[2] + a[3] * .5 + z0; x.fillStyle = L.t[0]; x.fillRect(-9, -9, 60, 20); if (L.k !== 'yok') P.poly([[c - 9, a[1] - 1], [c + 1, a[1] - 1], [b[2] + b[3] * .9 + z0, b[1] + .3], [c - 9, b[1] + .3]], L.t[1]); x.restore(); });
for (const u of fins) P.sd((q, r) => { if ((r === 'R') !== (u.sg > 0) && abs(u.st[0][0]) < .2 === false) return; x.save(); finShape(u); x.clip(); const y0 = u.S0, y1 = u.S1, h = y1 - y0, s0 = u.st[0][2] + z0 - 1, s1 = s0 + 9; if (L.f) { x.fillStyle = L.f; x.fillRect(s0, y0 + h * .02, 12, h * 2); x.fillStyle = L.t[1]; P.poly([[s0, y0 - 1], [s1, y0 - 1], [s1, y0 + h * .12], [s0, y0 + h * .46]], L.t[1]); P.line([[s0, y0 + h * .52], [s1, y0 + h * .18]], h * .035, L.f2); } else if (L.fr) { x.fillStyle = L.fr; const w = L.tr === 1 ? .24 : .13; x.fillRect(s0, y1 - h * w, 12, h); x.fillStyle = L.t[1]; x.fillRect(s0, y1 - h * (w + .025), 12, h * .025); if (L.tr === 1) { x.fillStyle = L.fr; x.fillRect(s0, y1 - h * (w + .075), 12, h * .028); } } x.restore(); });
if (!L.as && L.tr === 1 && L.fr) for (const u of wings) if (u.S1 > Q.X * .75) P.tb(() => { x.save(); wingShape(u); x.clip(); x.globalAlpha = .85; x.fillStyle = L.fr; for (const [k, w] of [[.885, .045], [.945, .014]]) { const y = u.S1 * k; x.fillRect(Q.sA, u.sg > 0 ? y : -y - u.S1 * w, 60, u.S1 * w); } x.restore(); });
if (L.as) { for (const u of wings) if (u.S1 > Q.X * .75) P.on('T', () => { x.save(); wingShape(u); x.clip(); const a = u.S1; for (const [k, w, c] of [[.80, .07, L.f], [.885, .02, L.f]]) { x.fillStyle = c; const y = a * k; x.fillRect(Q.sA, u.sg > 0 ? y : -y - a * w, 40, a * w); } x.restore(); }); P.on('T', () => { x.globalAlpha = .9; P.poly([[Q.can[0] - 1.6, 0], [Q.can[0] - .25, .16], [Q.can[0] - .25, -.16]], L.f); x.globalAlpha = 1; }); }
if (size >= 512) levha(P, D, g, L);
P.all((q, r) => { const b = r === 'B'; for (let i = 0; i < 150 * size / 2048 + 40; i++) { const s = lerp(1, Q.sB, rnd()), y = (rnd() * 2 - 1) * (r === 'T' || b ? Q.X * .8 : 1.6), l = .3 + rnd() * 1.6; x.strokeStyle = rnd() < .62 ? 'rgba(20,18,14,' + (.025 + rnd() * .05) + ')' : 'rgba(255,255,255,' + (.02 + rnd() * .045) + ')'; x.lineWidth = .012 + rnd() * .07; x.beginPath(); x.moveTo(s, y); x.lineTo(s + l, y + (rnd() - .5) * .05); x.stroke(); }
for (let i = 0; i < 34; i++) { const s = lerp(1, Q.sB, rnd()), y = (rnd() * 2 - 1) * Q.X, R = .5 + rnd() * 1.6, gr = x.createRadialGradient(s, y, 0, s, y, R), c = rnd() < .5 ? '10,12,14' : '240,244,246'; gr.addColorStop(0, 'rgba(' + c + ',.055)'); gr.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = gr; x.fillRect(s - R, y - R, 2 * R, 2 * R); }
if (Q.soot) { const gr = x.createLinearGradient(Q.soot[0], 0, Q.soot[1], 0); gr.addColorStop(0, 'rgba(24,22,20,0)'); gr.addColorStop(1, 'rgba(24,22,20,.42)'); x.fillStyle = gr; x.fillRect(Q.soot[0], -(Q.soot[2] || 2), 9, 2 * (Q.soot[2] || 2) * (r === 'R' || r === 'L' ? .35 : 1) + (r === 'R' || r === 'L' ? .3 : 0)); } });
if (D.paint) D.paint(P, L, { ink, lw, hi, rnd, no });
const bd = (r, s, y, h, rot = 0) => BADGE[L.r] && P.mark(r, s, y, h, rot, q => BADGE[L.r](q)); const M = Q.mk || {}; if (M.wing) { const [s, y, h] = M.wing; bd('T', s, y, h, -90); bd('T', s, -y, h, -90); bd('B', s, y, h, 90); bd('B', s, -y, h, 90); } if (M.fus) { const [s, y, h] = M.fus; bd('R', s, y, h); bd('L', s, y, h); }
if (M.fin && !L.f) { const [s, y, h] = M.fin; bd('R', s, y, h); bd('L', s, y, h); } if (L.f && M.fin) { const [s, y, h] = M.fin; for (const r of ['R', 'L']) P.mark(r, s, y, h * 1.1, 0, q => BADGE.as(q, L.f, L.t[1])); }
if (M.num) { const [s, y, h] = M.num; for (const r of ['R', 'L']) P.text(r, s, y, h, no, L.no); } if (M.wnum) { const [s, y, h] = M.wnum; P.text('T', s, y, h, no, L.no, -90); }
return P.c;
}
const DEF = {}, cache = { geo: {}, tx: {}, wp: {}, far: {} }, HEL = {};
function geoFor(id, lod, hel) {
const k = id + lod + (hel || ''); let g = cache.geo[k]; if (g) return g;
const D = DEF[id], bones = { none: 0 }; let nb = 1; const G = { out: new Geo(), glass: new Geo() };
const B = { D, id, lod, hi: lod === 0, G, L: { helmet: hel }, skins: [], guide: [], rig: { h: {}, burn: [], lamps: [], tip: null }, bn(n) { if (!n || lod === 3) return 0; if (bones[n] === undefined) { bones[n] = nb++; if (nb > NB) throw new Error('bones ' + id); } return bones[n]; } };
if (lod < 2) for (const q of D.st || []) if (q.k === 'bay') B.bn('trb'); else if (q.k === 'side') B.bn(q.p[0] > 0 ? 'trR' : 'trL');
D.geo(B); if (nb < NB) kanca(B); { const sk = new Set(); for (const n in bones) if (/^(w|dn|dm|nLeg|mLeg|nWh|mWh|kan|tr|by|rot|trot|prop)/.test(n)) sk.add(bones[n]); if (lod < 3) { const O = G.out, sz = JET[id] || HAVA[id], ao = K.yuzey.ao(O.p, O.n, O.i, i => !sk.has(O.b[i * 2]), { cell: clamp(max(sz.len, sz.span) / 110, .05, .42) }); for (let i = 0; i < ao.length; i++) O.d[i * 4] = (O.d[i * 4] > 127 ? 128 : 0) + (ao[i] >> 1); } } B.rig.id = bones; g = cache.geo[k] = { k, rig: B.rig, g: {}, tris: 0, guide: B.guide, skins: B.skins }; for (const n in G) if (G[n].i.length) { g.g[n] = G[n].build(); g.tris += G[n].tris; }
if (lod === 1) { const pl = [], Q = D.pr; for (let i = 0; i <= 60; i++) { const s = lerp(.05, Q.sB - .3, i / 60); let w = 0; for (const { L } of B.skins) if (s >= L.S0 && s <= L.S1) w = max(w, L.half(s)); if (w) pl.push([s, w]); } g.plan = pl; }
if (B.rig.burn.length && lod < 3) g.flame = flameGeo(B.rig.burn, lod);
if (lod === 0) { g.g.out.computeBoundingBox(); } return g;
}
function flameGeo(L, lod) {
const p = [], n = [], b = [], f = [], I = [], seg = lod === 0 ? 18 : lod === 1 ? 10 : 6, nt = lod === 0 ? 14 : lod === 1 ? 8 : 4;
for (const q of L) for (const kd of [0, 1]) { const base = p.length / 3, len = q.l * (kd ? .74 : 1); for (let i = 0; i <= nt; i++) { const t = pow(i / nt, 1.3), r = q.r * (kd ? .80 * (1 - pow(t, 1.5) * .86) : (1 + .20 * sin(min(1, t * 2.6) * PI * .5)) * (1 - pow(t, 2) * .74)); for (let j = 0; j <= seg; j++) { const a = j / seg * TAU; p.push(q.p[0] + cos(a) * r, q.p[1] + sin(a) * r, q.p[2]); n.push(cos(a), sin(a), 0); b.push(q.bone, q.e); f.push(kd, t, len, 0); } }
for (let i = 0; i < nt; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, c = a + seg + 1; I.push(a, c, c + 1, a, c + 1, a + 1); } }
const g = new THREE.BufferGeometry(), A = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), s)); A('position', p, 3); A('normal', n, 3); A('aB', b, 2); A('aF', f, 4); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 9; return g;
}
function vapGeo(D, GU) {
const p = [], n = [], q = [], I = [], put = (R, k, al) => { const b = p.length / 3, M = R.length, N = R[0].length; for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const v = R[i][j], u = R[min(M - 1, i + 1)][j], d = R[max(0, i - 1)][j], l = R[i][max(0, j - 1)], r = R[i][min(N - 1, j + 1)], m = norm(cross(sub(u, d), sub(r, l))); p.push(v[0], v[1], v[2]); n.push(m[0], m[1], m[2]); q.push(i / (M - 1), j / (N - 1), k); if (i < M - 1 && j < N - 1) { const a = b + i * N + j; I.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); } } };
const W0 = GU.find(w => w.ax === 0 && w.S1 > D.pr.X * .7); if (W0) for (const s of [1, -1]) for (const [a, b, t0, t1, h] of [[0, .55, -.12, .75, .30], [.05, .85, .05, .85, .20], [.3, 1, .1, .95, .13]]) { const R = []; for (let i = 0; i <= 9; i++) { const r = []; for (let j = 0; j <= 7; j++) { const e = W0.at(W0.S0 + (W0.S1 - W0.S0) * lerp(a, b, j / 7)), t = lerp(t0, t1, i / 9); r.push([s * e[0], e[1] + .10 + h * sin(PI * min(1, i / 9 * 1.05)) * (1 - j / 7 * .5), e[2] + t * e[3]]); } R.push(r); } put(R, 0); }
const X = D.pr.X, z0 = D.pr.sB * .60 - D.z0; for (const [k, a] of [[1, 1], [.82, 2]]) put([[-1.5, .30], [-.7, .62], [0, .88], [.7, .98], [1.3, 1]].map(([s, r]) => { const w = []; for (let j = 0; j <= 28; j++) { const g = j / 28 * TAU; w.push([cos(g) * r * X * .86 * k, sin(g) * r * X * .70 * k, z0 + s * X * .48]); } return w; }), a);
const g = new THREE.BufferGeometry(), A = (k, a) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), 3)); A('position', p); A('normal', n); A('aQ', q); g.setIndex(I); g.computeBoundingSphere(); return g;
}
function discGeo(D) { const p = [], q = [], I = []; for (const d of D.discs) { const b = p.length / 3, n = 40; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = cos(a) * d.r, s = sin(a) * d.r; p.push(...(d.ax === 1 ? [d.p[0] + c, d.p[1], d.p[2] + s] : d.ax === 0 ? [d.p[0], d.p[1] + c, d.p[2] + s] : [d.p[0] + c, d.p[1] + s, d.p[2]])); q.push(cos(a), sin(a), d.n * 10 + d.d); } p.push(d.p[0], d.p[1], d.p[2]); q.push(0, 0, d.n * 10 + d.d); for (let i = 0; i < n; i++) I.push(b + n + 1, b + i, b + i + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(q), 3)); g.setIndex(I); g.computeBoundingSphere(); return g; }
const discMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uV: { value: new THREE.Vector3(1, 0, 0) }, uHor: U.uHor }, vertexShader: 'attribute vec3 aQ; varying vec3 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 uV; uniform vec3 uHor; varying vec3 vQ; void main(){ float r = length(vQ.xy), n = floor(vQ.z / 10. + .01), k = vQ.z - n * 10., g = atan(vQ.y, vQ.x) + uV.y * k, s = .5 + .5 * cos(g * n); float a = uV.x * (.10 + .20 * pow(s, 4.)) * smoothstep(.04, .14, r) * smoothstep(1., .985, r); vec3 c = mix(vec3(.05, .055, .06), vec3(.55, .45, .16) * uHor, smoothstep(.945, .955, r) * smoothstep(.99, .98, r)); gl_FragColor = vec4(c, a); }' });
function glowGeo(G) { if (G.glow) return G.glow; const p = [], c = [], q = [], k = new THREE.Color(); for (const [a, col, kind, r] of G.rig.lamps) { p.push(a[0], a[1], a[2]); k.set(col); c.push(k.r, k.g, k.b); q.push(kind, r); } const g = G.glow = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('aQ', new THREE.BufferAttribute(new Float32Array(q), 2)); g.computeBoundingSphere(); return g; }
const glowMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uV: { value: new THREE.Vector3() } }, vertexShader: 'attribute vec3 color; attribute vec2 aQ; uniform vec3 uV; varying vec3 vC; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); float a = aQ.x > 2.5 ? uV.y : uV.x; p.z += min(.35 * aQ.y, -p.z * .2); gl_Position = projectionMatrix * p; float s = uV.z * projectionMatrix[1][1] * (aQ.x > 2.5 ? 2.2 : 1.3) * aQ.y / max(.5, -p.z); vC = color * a * clamp(s / 4., .45, 1.); gl_PointSize = clamp(s, 4., 110.); if (a < .01) gl_Position = vec4(0., 0., 2., 1.); }', fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2., k = max(0., 1. - d); gl_FragColor = vec4(vC * (k * k * k * .7 + smoothstep(.22, .08, d)), 1.); }' });
function glow(G, root, own) { if (!G.rig.lamps.length) return null; const m = glowMat(), p = new THREE.Points(glowGeo(G), m); own.push(m); p.name = 'glow'; p.renderOrder = 4; p.visible = false; root.add(p); return p; }
function setGlow(p, e, t) { if (!p) return; const n = e && e.isik === 0 || e && e.alive === false ? 0 : sstep(.05, .5, night); p.visible = n > .01; if (!p.visible) return; const T = t % 1.3; p.material.uniforms.uV.value.set(.8 * n, T < .06 || T > .16 && T < .21 ? 1.3 * n : 0, typeof V !== 'undefined' && V.renderer ? V.renderer.domElement.height / 2 : 400); }
const vapMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uV: { value: new THREE.Vector3() }, uHor: U.uHor }, vertexShader: 'attribute vec3 aQ; uniform vec3 uV; varying vec3 vQ; varying float vA; varying vec3 vO; varying vec3 vN; varying vec3 vP; void main(){ vQ = aQ; vA = aQ.z < .5 ? uV.x : uV.y; vO = position; vN = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = vA < .01 ? vec4(0., 0., 2., 1.) : projectionMatrix * p; }', fragmentShader: `uniform vec3 uV; uniform vec3 uHor; varying vec3 vQ; varying float vA; varying vec3 vO; varying vec3 vN; varying vec3 vP;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); } float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1., 0., 0.)), f.x), mix(h(i + vec3(0., 1., 0.)), h(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h(i + vec3(0., 0., 1.)), h(i + vec3(1., 0., 1.)), f.x), mix(h(i + vec3(0., 1., 1.)), h(i + 1.), f.x), f.y), f.z); }
void main(){ vec3 q = vO * vec3(1.1, 1.1, .7) - vec3(0., 0., uV.z * 22.); float n = n3(q) * .6 + n3(q * 2.7) * .4, a; if (vQ.z < .5) a = smoothstep(0., .16, vQ.x) * smoothstep(1., .45, vQ.x) * smoothstep(0., .12, vQ.y) * smoothstep(1., .72, vQ.y); else { float e = abs(dot(normalize(vN), normalize(vP))); a = .40 * smoothstep(0., .6, vQ.x) * smoothstep(1., .45, vQ.x) * (1. - e * .55) * smoothstep(0., .42, e); } a *= vA * (vQ.z < .5 ? smoothstep(.18, .75, n + vA * .25) : .12 + .88 * smoothstep(.28, .78, n)); gl_FragColor = vec4(min(vQ.z < .5 ? uHor * 1.25 + .12 : mix(uHor, vec3(dot(uHor, vec3(.33))), .4) * 1.05 + .06, vec3(1.)), a * .82); }` });
function far(G, id, r, p, st) { const L = (SIL[id] && SIL[id].len || K.wepLen && K.wepLen(id) || { isi: 3, radar: 3.7, uzun: 4.3, hassas: 3.2, bomba: 2.2, minik: 1.8, radarsav: 4.1, seyir: 4, gemi: 4.4, roket: 2.3, tank: 5 }[id] || 3), c = { bomba: '#5b6348', hassas: '#5c6650', roket: '#4d5a3c', tank: '#8b949a', seyir: '#7f8a92' }[id] || '#d3d5d0', z = p[2] - L / 2, bn = G.st; G.st = st; const rr = min(r, L * .1); G.rev([p[0], p[1], z], [p[0], p[1], z + L], [[0, 0], [L * .18, rr], [L * .98, rr], [L, 0]], 5, { col: c, r: .45 }); if (id !== 'tank') for (const a of [.785, 2.356]) { const x = cos(a) * rr * 2.6, y = sin(a) * rr * 2.6; G.plate([[p[0] - x, p[1] - y, z + L * .84], [p[0] + x, p[1] + y, z + L * .84], [p[0] + x, p[1] + y, z + L * .97], [p[0] - x, p[1] - y, z + L * .97]], .02, { col: c, r: .5 }); } G.st = bn; }
function weaponGeo(id, lod, W2) {
const D = DEF[id], k = id + lod + W2.map(w => w.id + w.st).join(); let g = cache.wp[k]; if (g) return g;
const G = new Geo(), items = [], bones = geoFor(id, lod).rig.id, q0 = lod === 0 ? 0 : lod === 1 ? 1 : 2; for (const w of W2) { const q = D.st[w.st], bay = q.k === 'bay' || q.k === 'side', p = q.p.slice(), src = wepSrc(w.id, q0), r = wepR[w.id], n = SIL[w.id] ? SIL[w.id].n : 1; G.bn = bay ? bones[q.k === 'bay' ? 'trb' : p[0] > 0 ? 'trR' : 'trL'] || 0 : 0; G.st = 0;
if (q.h && lod < 3) pylon(G, p, q.h, w.id === 'isi' ? 1.3 : 1.9); if (q.rail) G.box([p[0], p[1] + .04, p[2] + .1], .07, .09, 2.3, { col: '#8a9398', r: .5 }); const sub2 = SUB[w.id]; if (sub2 && lod < 2) G.box([p[0], p[1] - .06, p[2]], w.id === 'minik' ? .14 : .2, .12, 1.6, { col: '#7f888d', r: .5 });
const one = (x, y, s) => { if (items.length >= NS) return; items.push({ w, k: w.k * n + s }); if (lod > 1) return far(G, w.id, r, [p[0] + x, p[1] + y - r, p[2]], items.length); putKit(G, src, [p[0] + x, p[1] + y - r, p[2]], items.length); }; if (sub2) sub2.forEach(([x, y], s) => one(x, y, s)); else one(0, 0, 0); }
return cache.wp[k] = { geo: G.i.length ? G.build() : null, items, tris: G.tris };
}
const detOk = () => { const r = typeof V !== 'undefined' && V.renderer; return !r || r.capabilities.isWebGL2; };
const sizeOf = lod => lod === 0 ? (typeof V !== 'undefined' && V.q === 0 ? 1024 : 2048) : lod === 1 ? 1024 : 256;
function texFor(D, liv, lod, no) { const sz = sizeOf(lod), k = D.id + liv + sz + (lod === 0 ? no : ''); let q = cache.tx[k]; if (!q) q = cache.tx[k] = { k, n: 0, map: tex(paintAll(D, LIVS(D.id, liv), sz, no)) }; q.n++; q.t = 0; trim(); return q; }
function trim() { const old = Object.values(cache.tx).filter(q => q.n <= 0); old.sort((a, b) => a.t - b.t); while (old.length > 5) { const q = old.shift(); q.map.dispose(); delete cache.tx[q.k]; } }
function detFor(D, lod) { const sz = lod === 0 && !(typeof V !== 'undefined' && V.q === 0) ? 2048 : 1024, k = 'det' + D.id + sz; return cache.geo[k] || (cache.geo[k] = { map: K.yuzey.kabart(detail(D, sz), { an: 4 }) }); }
let relN = 1; const relTex = q => { q.n--; q.t = relN++; trim(); };
const m1 = new M4(), m2 = new M4(), m3 = new M4(), v1 = new V3(), HIDE = new M4().makeScale(0, 0, 0), XA = [1, 0, 0], YA = [0, 1, 0], ZA = [0, 0, 1];
const rot = (out, p, ax, a, sx = 0, sy = 0, sz = 0) => { out.makeRotationAxis(v1.set(ax[0], ax[1], ax[2]), a); const e = out.elements, x = p[0], y = p[1], z = p[2]; e[12] = x + sx - (e[0] * x + e[4] * y + e[8] * z); e[13] = y + sy - (e[1] * x + e[5] * y + e[9] * z); e[14] = z + sz - (e[2] * x + e[6] * y + e[10] * z); return out; };
const NONE = [], warmTex = t => { const q = texFor(DEF[t], pickLiv(t, { tr: 1 }), 1, 0); q.n--; if (detOk()) detFor(DEF[t], 1); };
function auto(id, o) {
const root = new THREE.Group(), Ls = [], lo = o.en === undefined ? 1 : o.en, d0 = max(1, (JET[id] || HAVA[id]).span / 14), X = root.userData; let cur = -1; root.name = 'jet-' + id;
const get = i => { if (!Ls[i]) { Ls[i] = make(id, Object.assign({}, o, { lod: i })); root.add(Ls[i]); } return Ls[i]; };
Object.assign(X, { type: id, oto: true, yer: (a, b) => Ls[cur].userData.yer ? Ls[cur].userData.yer(a, b) : null, update(e, dt) { const c = typeof V !== 'undefined' && V.cam, q = typeof V !== 'undefined' && V.q >= 1 ? 1 : .7, D = c ? hypot(root.position.x - c.position.x, root.position.y - c.position.y, root.position.z - c.position.z) / (d0 * q) * (c.fov / 60) : 0, h = cur < 0 ? 1 : 1.12; let n = D < 60 * h ? 0 : D < (cur > 1 ? 380 : 430) ? 1 : D < (cur > 2 ? 1500 : 1700) ? 2 : 3; if (n < lo) n = lo; if (n !== cur) { get(n); Ls.forEach((g, i) => { if (g) g.visible = i === n; }); cur = n; } const u = Ls[cur].userData; u.update(e, dt); X.lod = cur; X.tris = u.tris; X.eye = u.eye; X.hook = u.hook; X.livery = u.livery; }, dispose() { for (const g of Ls) if (g) g.userData.dispose(); if (root.parent) root.parent.remove(root); } });
X.update(o.e || { gearPos: 0, ctl: {} }, 0); return root;
}
function make(id, o = {}) {
if (o.lod === 'oto' || o.lod === undefined) return auto(id, o);
const D = DEF[id], lod = clamp(o.lod | 0, 0, 3), liv = pickLiv(id, o), L = LIVS(id, liv), root = new THREE.Group(), no = String(o.no || (hash(id + liv) % 80 + 11)); root.name = 'jet-' + id;
const G = geoFor(id, lod, lod < 2 ? L.helmet : ''), rig = G.rig, TX = texFor(D, liv, lod, no), Q0 = D.pr, x = root.userData, J = JET[id] || HAVA[id];
const uP = new THREE.Vector4(Q0.sA - D.z0, 1 / (Q0.sB - Q0.sA), 1 / (2 * Q0.X), 0), uQ = new THREE.Vector2(Q0.yT, 1 / (Q0.yT - Q0.yB)), id2 = rig.id;
const info = { type: id, lod, livery: liv, hook: hookOf(id), eye: new V3(...(rig.eye || [0, .9, -J.len * .28])), size: { len: J.len, span: J.span, hgt: J.hgt }, tip: rig.tip, noz: rig.burn.map(b => ({ p: b.p, r: b.r })), hortum: rig.bas || null, yG: D.yG };
if (lod === 3) { const k = id + liv; let f = cache.far[k]; if (!f) f = cache.far[k] = { n: 0, m: mat({ uB: { value: null }, uS: { value: null }, uMap: { value: TX.map }, uP: { value: uP }, uQ: { value: uQ }, uHot: { value: new THREE.Color(.5, .2, .1) }, uLmp: { value: new THREE.Vector4() }, uDm: { value: new THREE.Vector4(0, 0, 0, 0) }, uKir: { value: 0 }, uCh: { value: J.len }, uCut: { value: new THREE.Vector4() }, uPt: { value: new THREE.Vector2(1.15, 0) }, uPy: { value: new THREE.Vector4(.2, 0, .3, 0) } }, {}, { STATIC: '' }) }; f.n++; f.m.userData.u.uMap.value = TX.map; const m = new THREE.Mesh(G.g.out, f.m); root.add(m); let dead = false, tg = (o.no || 0) * .37 % 1.3; const ow3 = [], gl3 = glow(G, root, ow3); Object.assign(x, info, { tris: G.tris, update(e, dt = 0) { ambient(); tg += dt; setGlow(gl3, e, tg); }, dispose() { if (dead) return; dead = true; for (const q of ow3) q.dispose(); if (root.parent) root.parent.remove(root); relTex(TX); if (--f.n <= 0) { f.m.dispose(); delete cache.far[k]; } } }); return root; }
const bones = new Float32Array(NB * 12), hid = [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector4(1, 1, 1, 1)); for (let i = 0; i < NB; i++) bones[i * 12] = bones[i * 12 + 5] = bones[i * 12 + 10] = 1;
const u = { uB: { value: bones }, uS: { value: hid }, uMap: { value: TX.map }, uP: { value: uP }, uQ: { value: uQ }, uHot: { value: new THREE.Color(0, 0, 0) }, uLmp: { value: new THREE.Vector4(1, 0, 0, .5) }, uDm: { value: new THREE.Vector4() }, uKir: { value: 0 }, uCh: { value: J.len }, uF: { value: new THREE.Vector4(0, 0, 0, 1) }, uCut: { value: new THREE.Vector4() }, uPt: { value: new THREE.Vector2((L.rough || 1) * (D.stealth ? .98 : 1.18), max(L.metal || 0, D.stealth ? .30 : .06)) }, uPy: { value: L.as ? new THREE.Vector4(.6, D.stealth ? .35 : 0, .14, .07) : D.stealth ? new THREE.Vector4(.25, .6, .22, .05) : new THREE.Vector4(.36, 0, .18, D.cokme || .07) } }, own = [];
const dt = lod < 2 && detOk() ? detFor(D, lod) : null; if (dt) u.uDet = { value: dt.map }; const mo = mat(u, { side: THREE.FrontSide }, dt ? Object.assign({ DET: '' }, Y.tanim(lod, K.qual())) : { YZ_AZ: '' }), mOut = new THREE.Mesh(G.g.out, mo); own.push(mo); mOut.castShadow = lod < 2; mOut.receiveShadow = lod === 0; const dm = depthMat(u); own.push(dm); mOut.customDepthMaterial = dm; root.add(mOut);
let mGl = null, mFl = null, mWp = null, wg = null, wKey = null, wpl = []; if (G.g.glass) { const mg = mat(u, { transparent: true, depthWrite: false, opacity: D.tint || .34 }, { GLASS: '', YZ_ENV: '', YZ_AZ: '' }); own.push(mg); mGl = new THREE.Mesh(G.g.glass, mg); mGl.renderOrder = 2; root.add(mGl); }
let mVp = null; if (lod < 2 && D.st) { const g1 = geoFor(id, 1), vm = vapMat(); own.push(vm); mVp = new THREE.Mesh(g1.vap || (g1.vap = vapGeo(D, g1.guide)), vm); mVp.name = 'vap'; mVp.renderOrder = 5; mVp.visible = false; root.add(mVp); }
const mGw = glow(G, root, own); let mDi = null; if (D.discs) { const m = discMat(); own.push(m); mDi = new THREE.Mesh(cache.geo['disc' + id] || (cache.geo['disc' + id] = discGeo(D)), m); mDi.renderOrder = 3; root.add(mDi); }
if (G.flame) { const f = flameMat(u); own.push(f); mFl = new THREE.Mesh(G.flame, f); mFl.renderOrder = 4; mFl.visible = false; root.add(mFl); }
const setB = (n, m) => { const i = id2[n]; if (i === undefined) return; const e = m.elements, k = i * 12; bones[k] = e[0]; bones[k + 1] = e[4]; bones[k + 2] = e[8]; bones[k + 3] = e[12]; bones[k + 4] = e[1]; bones[k + 5] = e[5]; bones[k + 6] = e[9]; bones[k + 7] = e[13]; bones[k + 8] = e[2]; bones[k + 9] = e[6]; bones[k + 10] = e[10]; bones[k + 11] = e[14]; };
const hinge = (n, a) => { const h = rig.h[n]; if (h && id2[n] !== undefined) { rot(m1, h.p, h.d, a * D2R); setB(n, m1); } };
const A = { p: 0, r: 0, y: 0, b: 0, ab: 0, th: .5, wh: 0, bay: 0, side: 0, t: hash(no) % 50 * .13, tv: 0, spin: 0, aoa: 0, fl: 0, bayT: 0, sn: -1, gp: 0 };
const F = { D, J, rig, A, u, lod, root, hinge, setB, rot, m1, m2, m3, HIDE, has: n => id2[n] !== undefined, e: null, dt: 0 };
function load(sil) {
const l = sil && sil.list || NONE; let key = 0; for (const w of l) key = key * 31 + hash(w.id) % 997 + w.max * 1009; if (key !== wKey) { wKey = key; if (mWp) { root.remove(mWp); mWp = null; } wpl = places(D, l); wg = D.st && wpl.length ? weaponGeo(id, lod, wpl) : null; if (wg && wg.geo) { mWp = new THREE.Mesh(wg.geo, mo); mWp.name = 'sto'; mWp.castShadow = lod === 0; if (dm) mWp.customDepthMaterial = dm; root.add(mWp); } A.sn = -1; }
let sum = 1; for (const w of l) sum = sum * 131 + w.n; if (sum !== A.sn) { let drop = ''; if (wg) wg.items.forEach((t, i) => { const q = l[t.w.i], on = q && t.k < q.n ? 1 : 0, v = hid[i >> 2], c = i & 3; if (A.sn >= 0 && !on && v.getComponent(c) > .5) drop = D.st[t.w.st].k; v.setComponent(c, on); }); if (drop === 'bay') A.bayT = 1.1; if (drop === 'side') A.sideT = 1.1; A.sn = sum; }
}
function update(e, dt = 0) {
e = e || {}; dt = min(dt || 0, .1); ambient(); if (mo.defines.DET !== undefined) Y.uyar(mo, lod, K.qual()); A.t += dt; F.e = e; F.dt = dt; const c = e.ctl || {}, k = min(1, dt * 9), sf = e.srf;
A.p += ((sf ? sf.pit : c.pit || 0) - A.p) * k; A.r += ((sf ? sf.rol : c.rol || 0) - A.r) * k; A.y += ((sf ? sf.yaw : c.yaw || 0) - A.y) * k; A.b += ((c.brk || 0) - A.b) * min(1, dt * 4); A.aoa += (clamp(e.aoa || 0, -10, 40) - A.aoa) * min(1, dt * 6); A.ab += ((e.ab || 0) - A.ab) * min(1, dt * 7); A.th += ((e.thrN === undefined ? .4 : e.thrN) - A.th) * min(1, dt * 3);
if (!dt) { A.b = c.brk || 0; A.ab = e.ab || 0; A.p = sf ? sf.pit : c.pit || 0; A.r = sf ? sf.rol : c.rol || 0; A.y = sf ? sf.yaw : c.yaw || 0; A.aoa = clamp(e.aoa || 0, -10, 40); }
const gp = e.gearPos !== undefined ? clamp(e.gearPos, 0, 1) : c.gear ? 1 : 0; F.gp = gp; (D.pose || poseJet)(F); if (D.st) load(e.sil);
const cool = typeof US !== 'undefined' && US.v && US.v.motor < .5 && typeof W !== 'undefined' && e === W.me ? .02 : 1; A.co = dt ? (A.co === undefined ? cool : A.co + (cool - A.co) * min(1, dt * .5)) : cool; const hot = A.ab, th = A.th; u.uHot.value.setRGB((.10 + .5 * th + 3.6 * hot) * A.co, (.03 + .13 * th + 1.7 * hot) * A.co, (.01 + .03 * th + .75 * hot) * A.co); const h = e.hasar || {}, hp = e.hp === undefined ? 1 : clamp(e.hp, 0, 1); u.uDm.value.set(h.motor || 0, h.kanat || 0, h.kuyruk || 0, clamp((.72 - hp) * 1.1, 0, .8)); u.uKir.value = e.kirli || 0;
u.uCut.value.set(h.kanat > .75 ? J.span * .36 : 0, h.kuyruk > .75 ? D.pr.yT * .62 : 0, 0, e.kopukYan || (rng((e.id || 1) * 977 + 5)() < .5 ? 1 : -1));
setGlow(mGw, e, A.t); const T = A.t % 1.3, war = e.isik === 0 ? 0 : 1; u.uLmp.value.set(war * (.8 + 2 * night), war * (T < .06 || T > .16 && T < .21 ? 3 + 5 * night : 0), .06 + 1.1 * night, .35 + .8 * night);
if (mVp) { const mc = e.mach || 0, cn = e.koni !== undefined ? e.koni : e.yogun !== undefined ? e.yogun : sstep(.955, .985, mc) * (1 - sstep(1.015, 1.045, mc)) * (e.y === undefined ? 1 : clamp(1.25 - e.y / 7000, 0, 1)), k6 = 1 - exp(-dt * 6); A.vap = (A.vap || 0) + (clamp(max(e.vapor || 0, (e.vort || 0) * .9), 0, 1) - (A.vap || 0)) * k6; A.con = (A.con || 0) + (cn - (A.con || 0)) * k6; mVp.visible = A.vap > .02 || A.con > .02; if (mVp.visible) mVp.material.uniforms.uV.value.set(A.vap, A.con, A.t % 60); }
if (mDi) { mDi.material.uniforms.uV.value.set(clamp((F.blur || 0) * 1.6 - .4, 0, 1), A.spin, 0); mDi.visible = F.blur > .25; }
if (mFl) { const f = u.uF.value, ho = h.motor || 0, fl = 1 + .05 * sin(A.t * 47) + .03 * sin(A.t * 83); mFl.visible = A.ab > .02 || D.flameIdle; f.x = A.ab * fl * (ho > .6 ? (sin(A.t * 31) > .2 ? .7 : .1) : 1); f.y = A.ab * (2 - fl); f.z = A.t; f.w = lod === 2 ? 1.2 : 1; }
if (x.frame) x.frame(F);
}
let dead = false; Object.assign(x, info, { update, rig, tris: G.tris, mesh: { out: mOut, glass: mGl }, A,
yer(wid, n) { let q = null; if (wg) for (const t of wg.items) if (t.w.id === wid && (!q || t.k === n - 1)) { q = D.st[t.w.st]; if (t.k === n - 1) break; } return q ? { p: q.p, k: q.k } : null; },
flash(s) { mOut.visible = s; }, dispose() { if (dead) return; dead = true; if (root.parent) root.parent.remove(root); for (const f of own) f.dispose(); relTex(TX); } });
update(o.e || { gearPos: o.gear ? 1 : 0, ctl: {}, sil: o.sil }, 0); return root;
}
const vapAt = (D, w, t) => { const L = [], q = D.kok || w && (e => [e[0], e[1] + .05, e[2] + e[3] * .06])(w.at(lerp(w.S0, w.S1, .10))); if (q) for (const s of [1, -1]) L.push({ p: [s * q[0], q[1], q[2]], k: 'kok', r: max(.18, D.pr.X * .05) }); for (const s of [1, -1]) L.push({ p: [s * t[0], t[1], t[2]], k: 'uc', r: max(.08, D.pr.X * .02) }); return L; };
const hooks = {}; function hookOf(id) { if (hooks[id]) return hooks[id]; const D = DEF[id], J = JET[id] || HAVA[id], G = geoFor(id, 1), R = G.rig, w = G.guide.find(u => u.ax === 0 && u.S1 > D.pr.X * .7), e = w ? w.at(w.S1) : [J.span / 2, 0, J.len * .15, 1], t = R.tip || [e[0], e[1], e[2] + e[3] * .6]; return hooks[id] = { tip: [new V3(t[0], t[1], t[2]), new V3(-t[0], t[1], t[2])].map(v => [v.x, v.y, v.z]), noz: R.burn.map(b => ({ p: b.p, r: b.r, flat: 0 })), gun: D.gun || [.7, .3, -J.len * .2], eye: R.eye || [0, .8, -J.len * .3], yG: D.yG, len: J.len, span: J.span, cg: D.z0, vap: vapAt(D, w, t) }; }
function poseJet(F) {
const { A, J, e, hinge, gp, setB, rig, D, dt } = F, tv = J.tv || 0, P = A.pg = clamp(A.p + clamp((e.qq || 0) / 38, -.7, .7) * (e.gnd || e.srf ? 0 : 1), -1, 1), R = A.r, Y = A.y, gnd = e.gnd, aoa = gnd ? 0 : A.aoa, slow = sstep(330, 170, e.ias === undefined ? 400 : e.ias), dr = max(slow * .8, gp);
const lef = -clamp(aoa * 1.15 + dr * 14, -3, 30), fl = dr * 16; for (const [n, s] of [['R', 1], ['L', -1]]) {
hinge('lef' + n, lef); hinge('leg' + n, lef); hinge('flp' + n, fl + R * -s * 12 - P * 6 * (D.delta ? 2.4 : .4)); hinge('ail' + n, -R * s * 22 + fl * .35 - (D.delta ? P * 16 : 0)); hinge('stab' + n, clamp(-P * 24 - R * s * 9 - aoa * (D.can ? 0 : .22), -32, 24)); hinge('can' + n, clamp(P * 24 - aoa * .85 + (gnd && A.b > .3 ? 40 : 0) + R * -s * 3, -50, 45)); hinge('lev' + n, -clamp(aoa * .7 + P * 5 + dr * 5, -4, 17));
const br = D.brkFin ? A.b * 24 * s : 0; hinge('rud' + n, Y * 26 + br); hinge('fin' + n, Y * 17 + br * .8);
const h = rig.h['nz' + n]; if (h && F.has('nz' + n)) { const vp = clamp(-P * 15 - R * s * 7 * tv, -18, 18) * tv * D2R * (1 - gp * .6), vy = Y * 12 * tv * D2R; rot(F.m1, h.p, XA, vp); rot(F.m2, h.p, YA, vy); F.m1.multiply(F.m2); setB('nz' + n, F.m1); const op = lerp(1.0, .86, clamp(A.th * 1.15, 0, 1)) + A.ab * .30, q = rig.h['np' + n].p, m = F.m2; m.makeScale(op, op, 1); m.elements[12] = q[0] * (1 - op); m.elements[13] = q[1] * (1 - op); F.m3.multiplyMatrices(F.m1, m); setB('np' + n, F.m3); }
}
hinge('rud', Y * 26); hinge('brk', A.b * -48); hinge('brkR', A.b * 42); hinge('brkL', A.b * -42);
A.bayT = max(0, A.bayT - dt); A.sideT = max(0, (A.sideT || 0) - dt); const by = max(e.bay || 0, A.bayT > .15 ? 1 : 0), sd = max(e.bay || 0, A.sideT > .15 ? 1 : 0); A.bay = approach(A.bay, by, dt * 3.4 || 1); A.side = approach(A.side, sd, dt * 3.4 || 1); const ob = sstep(0, .75, A.bay), os = sstep(0, .75, A.side);
for (const n in rig.h) { const h = rig.h[n]; if (n[0] === 'b' && n[1] === 'y') { rot(F.m1, h.p, h.d, h.sg * (n[2] === 's' ? os * 105 : ob * 96) * D2R); setB(n, F.m1); } else if (n[0] === 'd' && (n[1] === 'n' || n[1] === 'm')) { rot(F.m1, h.p, h.d, h.sg * sstep(0, .35, gp) * 88 * D2R); setB(n, F.m1); } }
if (F.has('trb')) { if (A.bay < .02) setB('trb', HIDE); else { F.m1.makeTranslation(0, (D.drop || -.42) * sstep(.5, 1, A.bay), 0); setB('trb', F.m1); } }
if (F.has('trR') && A.side < .02 && D.side !== 0) { setB('trR', HIDE); setB('trL', HIDE); } else if (F.has('trR')) { const k = sstep(.5, 1, A.side), q = D.side === 0 ? [0, 0] : D.side || [.1, -.35]; F.m1.makeTranslation(q[0] * k, q[1] * k, 0); setB('trR', F.m1); F.m1.makeTranslation(-q[0] * k, q[1] * k, 0); setB('trL', F.m1); }
legs(F);
if (rig.cnA && F.has('cnp')) { const ej = e.eject || e.bos, cn = e.kanopi === undefined ? typeof US !== 'undefined' && US.v && typeof W !== 'undefined' && e === W.me ? US.v.kanopi || 0 : 0 : e.kanopi; A.cnp = dt ? (A.cnp || 0) + (cn - (A.cnp || 0)) * (1 - exp(-dt * 6)) : cn; const q = ej ? -1 : sstep(0, 1, A.cnp); if (q !== A.cn) { A.cn = q; if (ej) setB('cnp', HIDE); else hinge('cnp', rig.cnA * q); } }
if (rig.kan && F.has('kan')) { const w = e.ctl && e.ctl.hook > .5 ? 1 : 0; A.kan = dt ? (A.kan || 0) + (w - (A.kan || 0)) * (1 - exp(-dt * 3)) : w; if (A.kan < .02) { if (A.kn !== 0) { A.kn = 0; setB('kan', HIDE); } } else { A.kn = 1; hinge('kan', min(A.kan * 52, gnd ? Math.asin(clamp((D.yG + rig.h.kan.p[1] - .06) / rig.kan, 0, .8)) / D2R : 52)); } }
}
function legs(F) { const { gp, setB, rig, A, e, dt } = F, g = sstep(.2, 1, gp); if (!rig.h.nLeg) return; for (const n of ['wn', 'wmR', 'wmL']) setB(n, gp > .02 ? F.m1.identity() : HIDE); const v = e.gnd ? (e.tas || 0) : 0; A.wv = e.gnd ? v : (A.wv || 0) * exp(-dt * .6); A.wh = (A.wh - A.wv * dt / .4) % TAU; for (const n of ['nLeg', 'mLegR', 'mLegL']) { const h = rig.h[n], w = rig.h[n.replace('Leg', 'Wh')]; if (g < .02) { setB(n, HIDE); setB(n.replace('Leg', 'Wh'), HIDE); continue; } rot(F.m1, h.p, XA, (1 - g) * 92 * h.k * D2R); if (n === 'nLeg' && e.gnd) { rot(F.m2, h.p, YA, -A.y * 25 * D2R * sstep(60, 5, v)); F.m1.multiply(F.m2); } setB(n, F.m1); rot(F.m2, w.p, XA, A.wh * .4 / w.r); F.m3.multiplyMatrices(F.m1, F.m2); setB(n.replace('Leg', 'Wh'), F.m3); } }
const ZS = (z0, L) => L.map(q => [q[0], q[1], q[2] - z0].concat(q.slice(3)));   // stations written with s instead of z
DEF.su57 = { z0: 11.3, yG: 2.2, stealth: true, brkFin: true, tint: .42,
pr: { sA: -.3, sB: 20.5, X: 7.4, yT: 2.7, yB: -1.7, wl: -.30, rad: 2.55, radS: .10, can: [2.95, 6.9], soot: [16.4, 19.6, 2.4], ys: .8, w0: 1.6, mk: { wing: [12.9, 4.6, 1.35], fin: [16.6, 1.35, .62], num: [4.9, -.22, .48], fus: null } },
st: [{ k: 'bay', p: [.40, -.16, -1.5] }, { k: 'bay', p: [-.40, -.16, -1.5] }, { k: 'bay', p: [.40, -.09, 2.6] }, { k: 'bay', p: [-.40, -.09, 2.6] }, { k: 'side', p: [2.62, -.17, .9] }, { k: 'side', p: [-2.62, -.17, .9] }, { k: 'in', p: [3.55, -.42, 1.5], h: .32 }, { k: 'in', p: [-3.55, -.42, 1.5], h: .32 }, { k: 'mid', p: [4.7, -.40, 2.4], h: .32 }, { k: 'mid', p: [-4.7, -.40, 2.4], h: .32 }, { k: 'out', p: [5.8, -.36, 3.3], h: .30 }, { k: 'out', p: [-5.8, -.36, 3.3], h: .30 }],
geo(B) {
const Z = q => q - 11.3, O = B.G.out;
const L = body(B, loft([
[0, [[0, .0], [.012, 0, 1], [.02, -.02, .5], [.022, -.03, .3], [.02, -.04, .5], [.012, -.055, 1], [0, -.055]]],
[.3, [[0, .085], [.06, .085, 1], [.115, .03, 1], [.135, -.03, .5], [.12, -.10, 1], [.06, -.145, 1], [0, -.145]]],
[1.2, [[0, .27], [.18, .27, 1], [.35, .13, 1], [.40, -.02, .45], [.34, -.22, 1], [.18, -.34, 1], [0, -.34]]],
[2.4, [[0, .46], [.28, .46, 1], [.55, .25, 1], [.62, .0, .4], [.54, -.32, 1], [.30, -.52, 1], [0, -.52]]],
[3.6, [[0, .60], [.36, .60, 1], [.70, .36, 1], [.78, .03, .4], [.68, -.36, 1], [.42, -.63, 1], [0, -.63]]],
[5.0, [[0, .74], [.46, .72, 1], [.82, .42, 1], [.90, .06, .4], [.80, -.38, 1], [.55, -.70, .9], [0, -.70]]],
[6.4, [[0, .92], [.42, .86, 1], [.84, .46, 1], [.98, .08, .4], [.86, -.35, 1], [.72, -.72, .6], [0, -.72]]],
[7.6, [[0, .98], [.45, .89, 1], [.90, .40, 1], [1.35, .10, .3], [.98, -.30, .8], [.88, -.70, .35], [0, -.70]]],
[8.8, [[0, .97], [.44, .86, 1], [1.02, .34, 1], [2.45, .09, .2], [1.3, -.24, .6], [.90, -.66, .3], [0, -.66]]],
[10.5, [[0, .90], [.41, .79, 1], [.98, .30, 1], [2.75, .08, .2], [1.5, -.2, .6], [.90, -.62, .3], [0, -.62]]],
[13.0, [[0, .76], [.34, .65, 1], [.78, .24, 1], [2.8, .06, .2], [1.5, -.2, .6], [.86, -.56, .3], [0, -.56]]],
[15.4, [[0, .58], [.30, .48, 1], [.62, .17, 1], [2.72, .03, .25], [1.5, -.15, .6], [.74, -.46, .4], [0, -.46]]],
[16.8, [[0, .44], [.28, .37, 1], [.56, .13, 1], [2.45, .0, .4], [1.0, -.12, .6], [.56, -.36, .6], [0, -.36]]],
[18.0, [[0, .32], [.36, .29, 1], [.62, .18, 1], [.80, .02, .5], [.62, -.12, .8], [.40, -.24, .8], [0, -.24]]],
[19.2, [[0, .22], [.24, .20, 1], [.40, .12, 1], [.50, .02, .5], [.40, -.07, .8], [.24, -.13, .8], [0, -.13]]],
[20.1, [[0, .09], [.10, .085, 1], [.19, .05, 1], [.22, .02, .6], [.19, -.01, .8], [.10, -.04, .8], [0, -.04]]]]),
{ step: [.32, 1.0], low: [0, 1.2, 3.6, 6.4, 8.8, 13, 16.8, 20.1], far: [0, 2.4, 6.4, 8.8, 15.4, 20.1], bays: [{ name: 'a', s0: 8.05, s1: 11.75, x0: .06, x1: .82, d: .62 }, { name: 'b', s0: 12.15, s1: 15.75, x0: .06, x1: .76, d: .55 }] });
tube(B, loft([
[7.15, [[.96, .10, .12, .0], [2.25, .035, .2, .75], [2.16, -.98, .35, 1.05], [1.02, -1.02, .35, .35]]],
[8.6, [[.94, .22, .2, 0], [2.42, .06, .3, 0], [2.34, -1.14, .45, 0], [1.0, -1.18, .45, 0]]],
[10.5, [[.90, .26, .4], [2.42, .10, .5], [2.36, -1.22, .5], [1.0, -1.25, .5]]],
[11.8, [[.88, .44, .7], [2.38, .36, .8], [2.34, -1.21, .55], [.98, -1.23, .55]]],
[13.4, [[.84, .56, .8], [2.32, .52, .9], [2.32, -1.18, .6], [.96, -1.20, .6]]],
[15.4, [[.80, .64, .9], [2.24, .60, 1], [2.24, -1.02, .9], [.84, -1.04, .9]]],
[17.0, [[.80, .56, 1], [2.22, .56, 1], [2.22, -.88, 1], [.80, -.88, 1]]],
[18.15, [[.88, .47, 1], [2.12, .47, 1], [2.12, -.77, 1], [.88, -.77, 1]]]], true), { lip: .05, deep: 1.8, step: [.45, 1.4], low: [7.15, 10.5, 13.4, 15.4, 18.15], far: [7.15, 15.4, 18.15], end: false });
nozzle(B, { x: 1.5, y: -.15, s: 18.15, r: .625, l: 1.32, n: 16, saw: true, c1: '#97918a', c2: '#625e59' });
tube(B, loft([[10.2, [[2.52, -.05, .6], [2.72, -.05, .6], [2.70, -.10, .6], [2.54, -.10, .6]]], [11.0, [[2.38, .02, .5], [2.88, .0, .5], [2.80, -.34, .6], [2.46, -.34, .6]]], [13.6, [[2.38, .02, .5], [2.88, .0, .5], [2.80, -.36, .6], [2.46, -.36, .6]]], [14.8, [[2.50, -.04, .6], [2.74, -.04, .6], [2.70, -.10, .6], [2.54, -.10, .6]]]], true), { low: [10.2, 11, 13.6, 14.8], far: [10.2, 14.8], n: [3, 1, 0, 0] });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, sharp: 1, st: ZS(11.3, [[.95, .10, 6.35, 3.0, .055, 0], [2.0, .09, 7.62, 1.75, .05, 0], [2.86, .08, 8.72, .70, .05, 0]]), bone: B.bn('lev' + E), n: 3 }); B.rig.h['lev' + E] = { p: [sg * 1.2, .09, Z(9.15)], d: XA };
surf(B, O, { sg, st: ZS(11.3, [[1.9, .06, 8.2, 8.3, .036, 0], [2.86, .06, 9.05, 7.15, .042, 0], [6.80, .0, 13.45, 1.58, .036, -2], [7.05, .0, 14.02, .62, .03, -2]]), cuts: [{ a: 3.0, b: 4.95, te: .80, teb: 'flp' + E, le: .11, leb: 'lef' + E }, { a: 4.95, b: 6.6, te: .74, teb: 'ail' + E, le: .16, leb: 'leg' + E }] });
surf(B, O, { sg, st: ZS(11.3, [[2.0, .0, 15.55, 3.45, .04, 0], [5.25, .0, 18.62, 1.22, .035, 0], [5.42, .0, 18.95, .55, .03, 0]]), bone: B.bn('stab' + E), n: 1.5 }); B.rig.h['stab' + E] = { p: [sg * 2.2, 0, Z(17.75)], d: XA };
surf(B, O, { sg, ax: 1, st: ZS(11.3, [[2.12, .22, 14.35, 3.05, .045, 0], [3.10, 2.28, 16.25, 1.42, .04, 0], [3.16, 2.42, 16.62, .72, .03, 0]]), bone: B.bn('fin' + E), n: 2 }); { const d = norm([sg * 1.0, 2.1, 0]); B.rig.h['fin' + E] = { p: [sg * 2.12, .22, Z(16.0)], d }; }
kepce(B, [sg * 2.17, .10, 13.55], [sg * .34, 1], .42, .30, 3.6); kaporta(B, sg, 3.7, -.10, 14.3, 16.2, .085); kaporta(B, sg, 5.35, -.07, 14.5, 16.1, .07); fitil(B, [[5.2, -.03, 15.78], [5.9, -.03, 15.5], [6.5, -.02, 15.25], [3.5, .0, 18.95], [4.5, .0, 19.4]], sg);
lamp(B, [sg * 7.03, .0, Z(14.3)], sg > 0 ? '#18ff50' : '#ff2018'); strip(B, [sg * .93, .16, Z(5.7)], [sg * .95, .17, Z(6.2)], .06, [sg, .15, 0]); }
lamp(B, [0, .03, Z(20.1)], '#ffffff', 3);
canopy(B, L, [[2.95, .06, .57], [3.25, .33, .83], [3.7, .47, 1.10], [4.3, .55, 1.34], [5.0, .55, 1.40], [5.8, .46, 1.29], [6.6, .28, 1.08], [7.2, .10, .97]], { eye: 4.45, bows: [[5.42, .07]], tint: '#3a3222', frame: '#5b666c' });
goz(B, .20, .60, 2.78, .115); top(B, .74, 5.35, .30, .7); anten(B, 9.2, 0, .24, .34); anten(B, 5.6, 0, .20, .30, true); if (B.lod < 2) { O.ball([0, 1.02, Z(7.6)], .10, .08, .14, { col: '#2b3236', r: .2 }, 10, 6); probe(B, [.62, .02, Z(2.1)], [.70, .0, Z(1.55)]); probe(B, [-.62, .02, Z(2.1)], [-.70, .0, Z(1.55)]);
O.pad([.62, .44, Z(6.0)], .10, .05, .7, { col: '#23282b' }); }
gear(B, { s: 5.9, y: -.45, r: .31, w: .17, twin: true, dz: -.15, aft: true, dr: [5.6, 7.35, .02, .36] }, { x: 2.72, s: 12.9, xt: 2.18, yt: -.35, r: .52, w: .34, dr: [11.6, 13.4, 1.62, 2.30] });
},
paint(P, L, o) { const { x } = P; if (!L.as) P.on('T', () => { P.line([[2.95, .6], [2.62, 0], [2.95, -.6]], .03, 'rgba(230,235,238,.4)'); }); } };
const EL = (s, w, t, b, m = (t + b) / 2, k = 1) => [s, [[0, t], [w * .62, t, 1], [w * .985, t - (t - m) * .42, 1], [w, m, k], [w * .985, m - (m - b) * .42, 1], [w * .62, b, 1], [0, b]]];
const RR = (s, cx, cy, r) => [s, [[cx - r, cy + r, 1], [cx + r, cy + r, 1], [cx + r, cy - r, 1], [cx - r, cy - r, 1]]];
DEF.su35 = { z0: 12.2, yG: 2.5, brkFin: true, tint: .30,
pr: { sA: -.3, sB: 22.3, X: 7.9, yT: 3.6, yB: -2.0, wl: -.30, rad: 2.75, can: [3.5, 7.9], soot: [17.2, 19.6, 2.4], ys: .9, w0: 1.6, mk: { wing: [14.0, 5.2, 1.4], fin: [17.2, 1.95, .72], num: [3.75, -.06, .54], fus: null } },
st: [{ k: 'tip', p: [7.40, .06, 2.9], rail: 1 }, { k: 'tip', p: [-7.40, .06, 2.9], rail: 1 }, { k: 'mid', p: [5.1, -.42, 1.9], h: .34 }, { k: 'mid', p: [-5.1, -.42, 1.9], h: .34 }, { k: 'cl', p: [0, -.52, -.7], h: .20 }, { k: 'cl', p: [0, -.52, 3.4], h: .20 }, { k: 'in', p: [3.75, -.46, .9], h: .36 }, { k: 'in', p: [-3.75, -.46, .9], h: .36 }, { k: 'out', p: [6.3, -.40, 2.8], h: .32 }, { k: 'out', p: [-6.3, -.40, 2.8], h: .32 }, { k: 'cl', p: [1.4, -1.86, 1.4], h: .20 }, { k: 'cl', p: [-1.4, -1.86, 1.4], h: .20 }],
geo(B) {
const z0 = 12.2, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([
EL(0, .015, -.27, -.30), EL(.3, .125, -.15, -.41, -.285), EL(1.2, .36, .10, -.60, -.26), EL(2.6, .62, .44, -.72, -.14), EL(3.9, .76, .76, -.74, .0), EL(5.2, .83, .90, -.72, .08),
[6.3, [[0, 1.10], [.50, 1.06, 1], [.86, .62, 1], [.90, .14, .6], [.84, -.30, 1], [.55, -.66, 1], [0, -.66]]],
[7.3, [[0, 1.32], [.50, 1.24, 1], [.94, .56, 1], [1.24, .14, .2], [.80, -.16, 1], [.50, -.56, 1], [0, -.56]]],
[8.6, [[0, 1.27], [.52, 1.16, 1], [1.02, .48, 1], [1.78, .12, .15], [.80, -.06, .8], [.54, -.48, .8], [0, -.48]]],
[9.9, [[0, 1.13], [.52, 1.04, 1], [1.14, .42, 1], [2.42, .08, .15], [1.0, -.06, .8], [.56, -.42, .8], [0, -.42]]],
[12, [[0, .96], [.46, .87, 1], [1.02, .36, 1], [2.60, .06, .2], [1.2, -.08, .8], [.56, -.34, .8], [0, -.34]]],
[14.5, [[0, .80], [.38, .69, 1], [.78, .28, 1], [2.60, .05, .2], [1.2, -.08, .8], [.50, -.28, .8], [0, -.28]]],
[16.4, [[0, .65], [.34, .56, 1], [.66, .24, 1], [2.45, .02, .4], [1.1, -.10, .8], [.46, -.26, .8], [0, -.26]]],
[17.6, [[0, .52], [.36, .48, 1], [.62, .30, 1], [.74, .06, .6], [.60, -.12, 1], [.40, -.26, 1], [0, -.26]]],
EL(18.6, .40, .44, -.26, .08), EL(20.0, .31, .36, -.25, .05), EL(21.3, .24, .28, -.20, .04), EL(21.75, .15, .19, -.11, .04), EL(21.9, .03, .07, .01, .04)]),
{ step: [.33, 1.05], low: [0, 1.2, 3.9, 6.3, 9.9, 14.5, 17.6, 21.9], far: [0, 2.6, 6.3, 9.9, 16.4, 21.9] });
tube(B, loft([
[8.35, [[.80, -.16, .12, .0], [1.98, -.12, .15, .12], [1.93, -1.60, .22, 1.05], [.86, -1.60, .22, .95]]],
[9.9, [[.76, .02, .2, 0], [2.06, .0, .2, 0], [2.02, -1.72, .3, 0], [.80, -1.72, .3, 0]]],
[11.6, [[.74, .26, .6], [2.10, .16, .6], [2.08, -1.71, .4], [.76, -1.71, .4]]],
[12.9, [[.71, .48, .8], [2.10, .42, .8], [2.09, -1.60, .5], [.72, -1.60, .5]]],
[14.4, [[.66, .56, .9], [2.10, .54, .9], [2.10, -1.42, .75], [.67, -1.42, .75]]],
RR(16.4, 1.38, -.42, .76), RR(17.95, 1.38, -.42, .66)], true), { lip: .06, deep: 2.0, step: [.45, 1.4], low: [8.35, 9.9, 12.9, 14.4, 17.95], far: [8.35, 14.4, 17.95], end: false });
nozzle(B, { x: 1.38, y: -.42, s: 17.95, r: .64, l: 1.38, n: 16, c1: '#8f8a86', c2: '#5b5854' });
tube(B, loft([[13.2, [[2.24, .05, .6], [2.62, .05, .6], [2.62, -.05, .6], [2.24, -.05, .6]]], [14.6, [[2.10, .16, .5], [2.78, .16, .5], [2.74, -.26, .5], [2.12, -.26, .5]]], [18.6, [[2.12, .14, .5], [2.76, .14, .5], [2.70, -.24, .5], [2.16, -.24, .5]]], [19.7, [[2.24, .06, .5], [2.60, .06, .5], [2.56, -.12, .5], [2.28, -.12, .5]]]], true), { low: [13.2, 14.6, 19.7], far: [13.2, 19.7], n: [3, 1, 0, 0] });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, st: ZS(z0, [[2.2, .06, 9.65, 6.2, .046, 0], [7.12, .0, 14.05, 2.05, .036, -2], [7.20, .0, 14.2, 1.85, .03, -2]]), cuts: [{ a: 2.72, b: 5.0, te: .74, teb: 'flp' + E, le: .13, leb: 'lef' + E }, { a: 5.0, b: 7.0, te: .74, teb: 'ail' + E, le: .19, leb: 'leg' + E }] });
O.rev([sg * 7.30, .03, Z(13.7)], [sg * 7.30, .03, Z(17)], B.lod > 1 ? [[0, 0], [.4, .07], [2.7, .05]] : [[0, 0], [.1, .035], [.4, .07], [2.4, .075], [2.75, .04], [2.78, 0]], B.hi ? 10 : 5, {});
surf(B, O, { sg, st: ZS(z0, [[2.3, -.04, 16.35, 3.35, .042, 0], [4.80, -.04, 18.85, 1.50, .036, 0], [4.96, -.04, 19.2, .85, .03, 0]]), bone: B.bn('stab' + E), n: 1.5 }); B.rig.h['stab' + E] = { p: [sg * 2.6, -.04, Z(18.5)], d: XA };
surf(B, O, { sg, ax: 1, st: ZS(z0, [[2.42, .05, 13.6, 4.45, .035, 0], [2.42, .50, 14.5, 3.65, .042, 0], [2.44, 3.18, 16.95, 1.62, .038, 0], [2.44, 3.36, 17.25, 1.12, .03, 0]]), cuts: [{ a: .62, b: 2.95, te: .72, teb: 'rud' + E }], n: 1.6 });
kaporta(B, sg, 3.3, -.13, 14.0, 16.3, .10); kaporta(B, sg, 4.75, -.10, 14.6, 16.3, .085); kaporta(B, sg, 6.2, -.07, 14.8, 16.2, .07); kepce(B, [sg * 1.4, .50, 13.0], [0, 1], .34, .13, .8); fitil(B, [[4.0, .02, 15.95], [5.2, .02, 16.05], [6.4, .01, 16.1], [3.4, -.04, 20.05], [4.4, -.04, 20.3]], sg);
for (const [y, s, c] of [[2.75, 16.55, 1.8], [1.05, 15.05, 3.1]]) if (B.lod < 2) O.cyl([sg * 2.44, y, Z(s + c - .1)], [sg * 2.44, y, Z(s + c + .28)], .028, .012, 6, { col: '#4a5358', r: .5 });
lamp(B, [sg * 7.32, .11, Z(14.2)], sg > 0 ? '#18ff50' : '#ff2018'); }
lamp(B, [0, .32, Z(20.9)], '#ffffff', 3);
canopy(B, L, [[3.45, .05, .72], [3.75, .30, 1.00], [4.25, .46, 1.38], [4.9, .54, 1.66], [5.6, .54, 1.74], [6.3, .46, 1.66], [7.1, .28, 1.46], [7.9, .08, 1.29]], { eye: 5.15, bows: [[4.42, .08]], tint: '#2c3a40', frame: '#4a565c' });
goz(B, .16, .68, 3.36, .135); top(B, 1.02, 7.0, .36, .9); anten(B, 8.9, 0, .30, .42); anten(B, 11.4, 0, .16, .5); anten(B, 5.4, 0, .22, .34, true); if (B.lod < 2) { probe(B, [.60, .10, Z(3.1)], [.66, .08, Z(2.5)]); probe(B, [-.60, .10, Z(3.1)], [-.66, .08, Z(2.5)]); probe(B, [0, -.28, Z(.05)], [0, -.29, Z(-.28)], .012); }
gear(B, { s: 6.7, y: -.5, r: .34, w: .18, twin: true, dz: -.2, aft: true, dr: [6.4, 8.2, .02, .34] }, { x: 2.17, s: 13.0, xt: 2.22, yt: -.1, r: .52, w: .34, dr: [11.3, 13.3, 2.12, 2.55] });
},
paint(P, L, o) { const { x } = P; if (!L.as) P.sd(() => { x.fillStyle = '#4d5357'; P.poly([[16.6, 3.05], [18.9, 3.05], [18.9, 3.6], [16.9, 3.6]], L.fr || '#d9dcdd'); }); if (o.hi) P.on('B', () => { x.strokeStyle = o.ink + '.4)'; x.lineWidth = o.lw; for (const sg of [1, -1]) for (let i = 0; i < 9; i++) P.line([[10.2 + i * .13, sg * 1.0], [10.2 + i * .13, sg * 1.8]], .05, o.ink + '.5)'); }); } };
DEF.mig29 = { z0: 9.7, yG: 2.0, tint: .28,
pr: { sA: -.3, sB: 17.6, X: 5.95, yT: 2.95, yB: -1.6, wl: -.28, rad: 2.35, can: [2.95, 6.6], soot: [13.9, 15.8, 1.6], ys: .8, w0: 1.2, mk: { wing: [10.9, 4.1, 1.15], fin: [13.3, 1.6, .56], num: [4.0, .18, .5], fus: null } },
st: [{ k: 'out', p: [4.75, -.34, 1.75], h: .28 }, { k: 'out', p: [-4.75, -.34, 1.75], h: .28 }, { k: 'mid', p: [3.8, -.38, 1.1], h: .30 }, { k: 'mid', p: [-3.8, -.38, 1.1], h: .30 }, { k: 'in', p: [2.75, -.42, .5], h: .32 }, { k: 'in', p: [-2.75, -.42, .5], h: .32 }, { k: 'cl', p: [0, -.44, .4], h: .16 }],
geo(B) {
const z0 = 9.7, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([
EL(.7, .02, -.09, -.13), EL(.95, .11, .0, -.22, -.11), EL(1.7, .33, .22, -.42, -.08), EL(2.7, .53, .48, -.54, -.02), EL(3.6, .62, .62, -.58, .02), EL(4.5, .67, .72, -.58, .06),
[5.2, [[0, .88], [.40, .84, 1], [.70, .46, 1], [.86, .13, .35], [.68, -.22, 1], [.44, -.54, 1], [0, -.54]]],
[6.0, [[0, 1.05], [.36, .98, 1], [.74, .42, 1], [1.30, .12, .15], [.60, -.08, 1], [.42, -.42, 1], [0, -.42]]],
[6.9, [[0, 1.04], [.36, .95, 1], [.78, .38, 1], [1.66, .10, .15], [.60, -.03, 1], [.40, -.34, 1], [0, -.34]]],
[7.9, [[0, .98], [.36, .88, 1], [.82, .36, 1], [1.90, .08, .15], [.72, -.03, 1], [.38, -.30, 1], [0, -.30]]],
[10.5, [[0, .81], [.32, .70, 1], [.72, .30, 1], [1.92, .06, .2], [.8, -.05, 1], [.38, -.28, 1], [0, -.28]]],
[12.6, [[0, .62], [.28, .53, 1], [.56, .26, 1], [1.80, .04, .3], [.8, -.06, 1], [.36, -.24, 1], [0, -.24]]],
[14.2, [[0, .40], [.34, .37, 1], [.62, .24, 1], [.86, .04, .5], [.6, -.06, 1], [.34, -.18, 1], [0, -.18]]],
[15.6, [[0, .22], [.22, .20, 1], [.34, .14, 1], [.38, .06, .5], [.34, .0, 1], [.2, -.05, 1], [0, -.05]]],
[16.0, [[0, .12], [.16, .11, 1], [.26, .09, 1], [.28, .06, .5], [.24, .03, 1], [.16, .01, 1], [0, .01]]]]),
{ step: [.27, .85], low: [.7, 1.7, 3.6, 5.2, 7.9, 12.6, 14.2, 16.0], far: [.7, 2.7, 5.2, 7.9, 12.6, 16.0] });
tube(B, loft([
[6.15, [[.66, -.10, .12, .0], [1.44, -.04, .15, .05], [1.32, -1.16, .2, .85], [.58, -1.22, .2, .75]]],
[7.5, [[.56, .02, .2, 0], [1.52, .02, .25, 0], [1.42, -1.24, .35, 0], [.52, -1.28, .35, 0]]],
[9.4, [[.46, .22, .5], [1.54, .12, .5], [1.45, -1.19, .5], [.46, -1.23, .5]]],
[10.8, [[.38, .42, .8], [1.53, .36, .8], [1.47, -1.08, .6], [.38, -1.10, .6]]],
[12.2, [[.32, .46, 1], [1.48, .46, 1], [1.48, -.92, .9], [.32, -.94, .9]]],
RR(13.6, .88, -.24, .57), RR(15.0, .86, -.22, .50)], true), { lip: .045, deep: 1.6, step: [.4, 1.2], low: [6.15, 7.5, 10.8, 12.2, 15], far: [6.15, 12.2, 15], end: false });
nozzle(B, { x: .86, y: -.22, s: 15.0, r: .49, l: 1.02, n: 14, c1: '#8b857d', c2: '#58544f' });
tube(B, loft([[9.4, [[1.56, .06, .6], [1.82, .06, .6], [1.82, -.02, .6], [1.56, -.02, .6]]], [11, [[1.40, .20, .5], [1.90, .20, .5], [1.88, -.18, .5], [1.42, -.18, .5]]], [14.6, [[1.38, .16, .5], [1.88, .16, .5], [1.86, -.18, .5], [1.40, -.18, .5]]], [15.6, [[1.50, .08, .5], [1.78, .08, .5], [1.78, -.08, .5], [1.52, -.08, .5]]]], true), { low: [9.4, 11, 15.6], far: [9.4, 15.6], n: [3, 1, 0, 0] });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, st: ZS(z0, [[1.7, .05, 7.62, 5.1, .044, 0], [5.45, -.13, 10.98, 1.52, .036, -1.5], [5.68, -.14, 11.35, .80, .03, -1.5]]), cuts: [{ a: 1.98, b: 3.55, te: .76, teb: 'flp' + E, le: .11, leb: 'lef' + E }, { a: 3.55, b: 5.3, te: .74, teb: 'ail' + E, le: .17, leb: 'leg' + E }] });
surf(B, O, { sg, st: ZS(z0, [[1.6, -.02, 13.0, 2.75, .042, 0], [3.72, -.06, 15.52, 1.35, .036, 0], [3.89, -.06, 15.85, .72, .03, 0]]), bone: B.bn('stab' + E), n: 1.8 }); B.rig.h['stab' + E] = { p: [sg * 1.9, -.02, Z(14.9)], d: XA };
surf(B, O, { sg, ax: 1, st: ZS(z0, [[1.64, .08, 8.9, 5.1, .020, 0], [1.67, .32, 10.35, 3.7, .040, 0], [1.94, 2.55, 12.72, 1.62, .038, 0], [1.96, 2.70, 12.98, 1.12, .03, 0]]), cuts: [{ a: .45, b: 2.05, te: .72, teb: 'rud' + E }], n: 2 });
kaporta(B, sg, 2.7, -.13, 11.3, 13.0, .08); kaporta(B, sg, 4.1, -.16, 11.4, 12.9, .065); fitil(B, [[4.4, -.10, 12.6], [5.1, -.13, 12.55], [3.0, -.05, 16.4], [3.6, -.06, 16.85]], sg); kepce(B, [sg * .9, .42, 11.0], [0, 1], .28, .12, .7);
lamp(B, [sg * 5.70, -.12, Z(11.7)], sg > 0 ? '#18ff50' : '#ff2018');
if (B.hi) for (let i = 0; i < 5; i++) { const s = 6.35 + i * .24, x0 = .82, x1 = 1.18 + i * .10; O.plate([[sg * x0, skinTop(B, s, x0) + .002, Z(s)], [sg * x1, skinTop(B, s, x1) + .002, Z(s) + .10], [sg * x1, skinTop(B, s + .13, x1) + .035, Z(s) + .23], [sg * x0, skinTop(B, s + .13, x0) + .035, Z(s) + .13]], .012, { col: '#596469', r: .6 }); } }
if (B.lod < 2) { const b = B.bn('brk'), y = s => L.y(s, .2) + .012; O.plate([[-.30, y(14.0), Z(14.0)], [.30, y(14.0), Z(14.0)], [.26, y(15.0), Z(15.0)], [-.26, y(15.0), Z(15.0)]], .025, { map: 1, bone: b }); B.rig.h.brk = { p: [0, y(14.0), Z(14.0)], d: XA }; }
lamp(B, [1.95, 2.74, Z(13.9)], '#ffffff', 3); probe(B, [0, -.11, Z(.75)], [0, -.13, Z(0)], .028);
canopy(B, L, [[2.95, .04, .56], [3.2, .27, .80], [3.6, .41, 1.08], [4.15, .48, 1.30], [4.8, .47, 1.34], [5.4, .38, 1.25], [6.0, .22, 1.12], [6.5, .07, 1.04]], { eye: 4.35, bows: [[3.72, .08]], tint: '#2f3c40', frame: '#4c575c' });
goz(B, .13, .545, 2.86, .105); top(B, -.84, 5.55, .30, .7); anten(B, 7.6, 0, .30, .40); anten(B, 4.6, 0, .20, .30, true); anten(B, 9.6, 0, .12, .5); if (B.lod < 2) { probe(B, [.50, .05, Z(2.6)], [.55, .04, Z(2.15)], .014); probe(B, [-.50, .05, Z(2.6)], [-.55, .04, Z(2.15)], .014); }
gear(B, { s: 5.35, y: -.4, r: .285, w: .15, twin: true, dz: .05, aft: true, dr: [5.1, 6.55, .02, .28] }, { x: 1.56, s: 10.4, xt: 1.5, yt: -.1, r: .42, w: .28, dr: [8.9, 10.7, .78, 1.38] });
},
paint(P, L, o) { const { x } = P; P.on('T', () => { for (const sg of [1, -1]) for (let i = 0; i < 5; i++) { const s = 6.35 + i * .24; P.poly([[s + .02, sg * .84], [s + .11, sg * (1.16 + i * .1)], [s + .20, sg * (1.16 + i * .1)], [s + .11, sg * .84]], 'rgba(12,14,16,.85)'); } }); if (!L.as) P.sd(() => { P.poly([[12.4, 2.42], [14.8, 2.42], [14.8, 3], [12.6, 3]], L.fr || '#3d4448'); }); } };
DEF.j20 = { z0: 12.3, yG: 2.2, stealth: true, brkFin: true, can: true, delta: true, tint: .46, side: [.45, -.10], drop: -.45,
pr: { sA: -.3, sB: 21.5, X: 6.8, yT: 2.5, yB: -1.7, wl: -.34, rad: 2.7, radS: .10, can: [3.2, 7.7], soot: [18.6, 21, 1.5], ys: .9, w0: 1.7, mk: { wing: [14.6, 4.2, 1.3], fin: [18.55, 1.2, .6], num: [4.7, -.27, .42], fus: null } },
st: [{ k: 'side', p: [1.42, -.28, -2.0] }, { k: 'side', p: [-1.42, -.28, -2.0] }, { k: 'bay', p: [.30, -.45, .4] }, { k: 'bay', p: [-.30, -.45, .4] }, { k: 'bay', p: [.72, -.45, .4] }, { k: 'bay', p: [-.72, -.45, .4] }, { k: 'in', p: [3.0, -.40, 1.6], h: .30 }, { k: 'in', p: [-3.0, -.40, 1.6], h: .30 }, { k: 'mid', p: [4.3, -.36, 2.6], h: .28 }, { k: 'mid', p: [-4.3, -.36, 2.6], h: .28 }],
geo(B) {
const z0 = 12.3, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([
[0, [[0, -.08], [.012, -.08, 1], [.02, -.095, .5], [.022, -.10, .3], [.02, -.11, .5], [.012, -.13, 1], [0, -.13]]],
[.4, [[0, .04], [.08, .035, 1], [.14, -.03, 1], [.17, -.09, .3], [.14, -.16, 1], [.08, -.22, 1], [0, -.22]]],
[1.5, [[0, .26], [.22, .25, 1], [.42, .10, 1], [.50, -.05, .3], [.42, -.25, 1], [.22, -.42, 1], [0, -.42]]],
[3.0, [[0, .50], [.34, .48, 1], [.68, .24, 1], [.78, .0, .3], [.66, -.34, 1], [.38, -.60, 1], [0, -.60]]],
[4.6, [[0, .68], [.46, .64, 1], [.86, .34, 1], [.97, .05, .3], [.84, -.40, 1], [.58, -.72, .8], [0, -.72]]],
[6.1, [[0, .86], [.48, .80, 1], [.94, .44, 1], [1.05, .10, .3], [.92, -.40, .8], [.74, -.80, .5], [0, -.80]]],
[7.9, [[0, .99], [.54, .92, 1], [.98, .60, 1], [1.10, .30, .4], [.94, -.30, .8], [.80, -.88, .3], [0, -.88]]],
[8.9, [[0, .99], [.48, .93, 1], [1.08, .64, 1], [1.80, .30, .15], [1.55, -.30, .5], [1.24, -.91, .25], [0, -.91]]],
[10.4, [[0, .95], [.48, .89, 1], [1.12, .55, 1], [1.96, .20, .12], [1.62, -.32, .5], [1.28, -.92, .25], [0, -.92]]],
[13.5, [[0, .86], [.50, .80, 1], [1.16, .48, 1], [2.08, .10, .12], [1.62, -.36, .5], [1.28, -.90, .25], [0, -.90]]],
[16.4, [[0, .72], [.54, .70, 1], [1.20, .47, 1], [1.96, .06, .2], [1.54, -.34, .6], [1.18, -.82, .35], [0, -.82]]],
[17.8, [[0, .56], [.60, .63, 1], [1.20, .47, 1], [1.72, .05, .3], [1.44, -.34, .7], [1.10, -.74, .5], [0, -.74]]],
[19.2, [[0, .34], [.64, .56, 1], [1.22, .46, 1], [1.50, .02, .4], [1.26, -.34, .8], [1.0, -.64, .7], [0, -.64]]],
[20.2, [[0, .14], [.64, .50, 1], [1.12, .42, 1], [1.26, -.02, .6], [1.12, -.44, 1], [.60, -.56, 1], [0, -.48]]]]),
{ step: [.32, 1.0], low: [0, 1.5, 4.6, 7.9, 8.9, 13.5, 17.8, 20.2], far: [0, 3, 7.9, 8.9, 16.4, 20.2], bays: [{ name: 'a', s0: 10.2, s1: 14.5, x0: .05, x1: 1.04, d: .62 }] });
tube(B, loft([
[6.35, [[1.00, .40, .10, .0], [1.70, .31, .12, .25], [1.46, -.84, .2, .95], [.80, -.84, .2, .80]]],
[7.6, [[.95, .55, .15, 0], [1.78, .33, .15, 0], [1.52, -.90, .3, 0], [.78, -.92, .3, 0]]],
[9.4, [[.90, .55, .2], [1.80, .27, .2], [1.56, -.88, .3], [.80, -.90, .3]]],
[10.8, [[.90, .45, .3], [1.70, .20, .3], [1.45, -.84, .3], [.80, -.86, .3]]]], true), { lip: .045, deep: 1.6, step: [.35, 1.1], low: [6.35, 7.6, 10.8], far: [6.35, 7.6, 10.8] });
if (B.lod < 2) for (const sg of [1, -1]) O.ball([sg * .90, -.18, Z(6.75)], .22, .50, 1.0, {}, B.hi ? 16 : 8, B.hi ? 12 : 6);   // diverterless bump
liner(B, L, 7.0, 8.1, .46, -.82); if (B.lod < 2) { O.pad([0, -.12, Z(20.35)], .34, .46, 1.1, {}, 0, 12, 6); O.pad([0, -.12, Z(20.92)], .16, .20, .10, { col: '#3a3f43', r: .6 }, 0, 8, 4); }
nozzle(B, { x: .66, y: -.04, s: 20.2, r: .54, l: 1.12, n: 15, saw: true, c1: '#8c8984', c2: '#5a5855' });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, st: ZS(z0, [[1.40, .40, 7.75, 2.55, .045, 0], [3.72, .60, 10.42, .86, .036, 0], [3.86, .61, 10.72, .42, .03, 0]]), bone: B.bn('can' + E), n: 2 }); B.rig.h['can' + E] = { p: [sg * 1.6, .41, Z(9.55)], d: XA };
surf(B, O, { sg, st: ZS(z0, [[1.7, .07, 10.35, 7.55, .034, 0], [6.22, -.04, 15.30, 1.70, .032, -2], [6.50, -.04, 15.95, .75, .028, -2]]), cuts: [{ a: 1.98, b: 3.75, te: .85, teb: 'flp' + E, le: .07, leb: 'lef' + E }, { a: 3.75, b: 6.05, te: .78, teb: 'ail' + E, le: .12, leb: 'leg' + E }] });
surf(B, O, { sg, ax: 1, st: ZS(z0, [[1.62, .22, 16.55, 2.95, .045, 0], [2.60, 2.18, 18.45, 1.52, .04, 0], [2.67, 2.34, 18.85, .85, .03, 0]]), bone: B.bn('fin' + E), n: 2.2 }); B.rig.h['fin' + E] = { p: [sg * 1.62, .22, Z(18.2)], d: norm([sg * 1.0, 2.0, 0]) };
tube(B, loft([[14.6, [[1.55, .20, .6], [1.80, .16, .6], [1.78, .0, .6], [1.55, .0, .6]]], [16.4, [[1.40, .40, .6], [1.86, .28, .6], [1.86, -.18, .6], [1.36, -.30, .6]]], [19.4, [[1.38, .34, .6], [1.76, .24, .6], [1.74, -.22, .6], [1.30, -.34, .6]]], [20.3, [[1.45, .14, .6], [1.62, .10, .6], [1.60, -.10, .6], [1.42, -.14, .6]]]], true), { one: sg < 0, endCol: '#525a60', low: [14.6, 16.4, 20.3], far: [14.6, 20.3], n: [3, 1, 0, 0] });
surf(B, O, { sg, ax: 1, st: ZS(z0, [[2.06, -1.42, 18.75, 1.05, .035, 0], [1.42, -.35, 17.35, 2.35, .04, 0]]), cap: false });
surf(B, O, { sg, sharp: 1, st: ZS(z0, [[1.72, .26, 8.1, 3.1, .035, 0], [2.02, .17, 9.7, 1.5, .03, 0]]), n: 3, guide: false });
kaporta(B, sg, 3.0, -.14, 16.0, 18.3, .09); kaporta(B, sg, 4.8, -.10, 15.9, 17.7, .075); fitil(B, [[4.0, -.02, 17.62], [5.0, -.03, 17.3], [6.0, -.04, 17.05]], sg);
lamp(B, [sg * 6.46, -.02, Z(16.3)], sg > 0 ? '#18ff50' : '#ff2018'); strip(B, [sg * 1.02, .20, Z(5.4)], [sg * 1.05, .22, Z(5.95)], .06, [sg, .1, 0]); }
canopy(B, L, [[3.2, .05, .56], [3.6, .32, .84], [4.2, .49, 1.15], [4.9, .57, 1.38], [5.6, .57, 1.43], [6.3, .48, 1.34], [7.1, .28, 1.14], [7.7, .10, 1.02]], { eye: 4.95, tint: '#5a441c', frame: '#4b5257', sill: .035 });
if (B.lod < 2) { const y = L.y(2.1, 0, true); O.grid([[[-.02, y + .03, Z(1.75)], [0, y + .03, Z(1.75)], [.02, y + .03, Z(1.75)]], [[-.17, y - .02, Z(2.0)], [0, y - .17, Z(2.0)], [.17, y - .02, Z(2.0)]], [[-.17, y - .06, Z(2.4)], [0, y - .20, Z(2.4)], [.17, y - .06, Z(2.4)]], [[-.02, y - .08, Z(2.75)], [0, y - .08, Z(2.75)], [.02, y - .08, Z(2.75)]]], { out: [0, -1, 0], col: '#23180c', r: .05, crease: .9 }); }
lamp(B, [0, .50, Z(20.1)], '#ffffff', 3);
gear(B, { s: 6.9, y: -.5, r: .33, w: .17, twin: true, dz: -.15, aft: false, dr: [5.4, 7.2, .02, .36] }, { x: 1.95, s: 14.1, xt: 1.58, yt: -.35, r: .52, w: .32, dr: [13.2, 14.9, 1.16, 1.62] });
},
paint(P, L, o) { const { x } = P; if (L.id === 'std') { P.sd(() => P.line([[16.4, .62], [19.6, .62]], .05, '#d9b445')); } } };
DEF.j35 = { z0: 10.0, yG: 2.0, stealth: true, tint: .44, drop: -.42,
pr: { sA: -.3, sB: 17.6, X: 6.0, yT: 2.95, yB: -1.6, wl: -.32, rad: 2.2, radS: .10, can: [2.6, 6.9], soot: [14.2, 16.8, 1.4], ys: .9, w0: 1.6, mk: { wing: [10.2, 3.9, 1.15], fin: [13.7, 1.45, .6], num: [3.6, -.25, .38], fus: null } },
st: [0, 1, 2, 3, 4, 5].map(i => ({ k: 'bay', p: [(i % 2 ? -1 : 1) * [.22, .54, .86][i >> 1], -.36, -.9] })).concat([{ k: 'in', p: [2.7, -.40, .7], h: .30 }, { k: 'in', p: [-2.7, -.40, .7], h: .30 }, { k: 'mid', p: [3.9, -.36, 1.4], h: .28 }, { k: 'mid', p: [-3.9, -.36, 1.4], h: .28 }]),
geo(B) {
const z0 = 10.0, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([
[0, [[0, -.06], [.012, -.06, 1], [.02, -.075, .5], [.022, -.08, .3], [.02, -.09, .5], [.012, -.11, 1], [0, -.11]]],
[.35, [[0, .06], [.08, .055, 1], [.14, -.01, 1], [.17, -.07, .3], [.14, -.14, 1], [.08, -.20, 1], [0, -.20]]],
[1.2, [[0, .25], [.20, .24, 1], [.40, .10, 1], [.48, -.04, .3], [.40, -.24, 1], [.20, -.38, 1], [0, -.38]]],
[2.4, [[0, .47], [.32, .45, 1], [.66, .22, 1], [.76, .0, .3], [.64, -.32, 1], [.38, -.56, 1], [0, -.56]]],
[3.8, [[0, .68], [.46, .64, 1], [.86, .34, 1], [.98, .05, .3], [.84, -.38, 1], [.56, -.68, .8], [0, -.68]]],
[4.9, [[0, .86], [.48, .80, 1], [.95, .44, 1], [1.05, .10, .3], [.90, -.38, .8], [.70, -.76, .5], [0, -.76]]],
[6.2, [[0, 1.08], [.48, .99, 1], [.98, .56, 1], [1.10, .26, .4], [.94, -.30, .8], [.82, -.82, .3], [0, -.82]]],
[7.1, [[0, 1.11], [.46, 1.0, 1], [1.00, .56, 1], [1.68, .20, .15], [1.46, -.28, .5], [1.24, -.84, .25], [0, -.84]]],
[8.6, [[0, 1.02], [.46, .92, 1], [1.02, .50, 1], [1.80, .12, .12], [1.50, -.32, .5], [1.24, -.84, .25], [0, -.84]]],
[11.5, [[0, .80], [.50, .74, 1], [1.08, .46, 1], [1.80, .06, .14], [1.46, -.32, .5], [1.18, -.80, .3], [0, -.80]]],
[13.6, [[0, .50], [.58, .60, 1], [1.10, .46, 1], [1.45, .03, .4], [1.18, -.34, .7], [.94, -.66, .6], [0, -.66]]],
[15.7, [[0, .10], [.56, .43, 1], [.98, .38, 1], [1.10, -.04, .6], [.98, -.44, 1], [.52, -.52, 1], [0, -.42]]]]),
{ step: [.27, .85], low: [0, 1.2, 3.8, 6.2, 7.1, 11.5, 15.7], far: [0, 2.4, 6.2, 7.1, 13.6, 15.7], bays: [{ name: 'a', s0: 7.2, s1: 11.2, x0: .05, x1: 1.02, d: .56 }] });
tube(B, loft([
[4.75, [[1.0, .34, .10, .0], [1.60, .22, .12, .28], [1.40, -.72, .2, .80], [.80, -.74, .2, .66]]],
[6.0, [[.95, .48, .15, 0], [1.68, .24, .15, 0], [1.46, -.80, .3, 0], [.80, -.83, .3, 0]]],
[7.6, [[.90, .45, .2], [1.66, .16, .2], [1.42, -.78, .3], [.80, -.80, .3]]],
[8.8, [[.90, .35, .3], [1.5, .10, .3], [1.30, -.74, .3], [.80, -.76, .3]]]], true), { lip: .04, deep: 1.4, step: [.32, 1.0], low: [4.75, 6, 8.8], far: [4.75, 6, 8.8] });
if (B.lod < 2) for (const sg of [1, -1]) O.ball([sg * .88, -.16, Z(5.1)], .21, .42, .86, {}, B.hi ? 16 : 8, B.hi ? 12 : 6);
liner(B, L, 5.35, 6.35, .36, -.72); if (B.lod < 2) O.pad([0, -.10, Z(15.8)], .26, .40, .9, {}, 0, 12, 6);
nozzle(B, { x: .58, y: -.05, s: 15.7, r: .47, l: .98, n: 14, saw: true, c1: '#8c8984', c2: '#5a5855' });
tube(B, loft([[11.8, [[1.42, .14, .6], [1.72, .10, .6], [1.70, -.04, .6], [1.42, -.06, .6]]], [13.2, [[1.22, .34, .6], [1.76, .20, .6], [1.74, -.18, .6], [1.16, -.30, .6]]], [15.6, [[1.18, .24, .6], [1.70, .16, .6], [1.68, -.16, .6], [1.14, -.26, .6]]], [16.6, [[1.34, .08, .6], [1.62, .06, .6], [1.60, -.07, .6], [1.34, -.09, .6]]]], true), { low: [11.8, 13.2, 16.6], far: [11.8, 16.6], n: [3, 1, 0, 0] });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, st: ZS(z0, [[1.45, .06, 6.75, 6.3, .042, 0], [5.42, -.06, 10.22, 1.95, .036, -1.5], [5.74, -.07, 10.72, 1.05, .03, -1.5]]), cuts: [{ a: 1.85, b: 3.6, te: .78, teb: 'flp' + E, le: .10, leb: 'lef' + E }, { a: 3.6, b: 5.3, te: .75, teb: 'ail' + E, le: .14, leb: 'leg' + E }] });
surf(B, O, { sg, st: ZS(z0, [[1.55, .0, 13.0, 3.05, .042, 0], [3.95, -.02, 15.15, 1.62, .036, 0], [4.18, -.02, 15.55, .85, .03, 0]]), bone: B.bn('stab' + E), n: 1.8 }); B.rig.h['stab' + E] = { p: [sg * 1.8, 0, Z(14.9)], d: XA };
surf(B, O, { sg, ax: 1, st: ZS(z0, [[1.42, .18, 11.35, 3.25, .045, 0], [2.48, 2.45, 13.55, 1.52, .04, 0], [2.56, 2.62, 13.88, .95, .03, 0]]), cuts: [{ a: .5, b: 2.3, te: .72, teb: 'rud' + E }], n: 2 });
kaporta(B, sg, 2.7, -.13, 11.6, 13.3, .08); kaporta(B, sg, 4.4, -.12, 11.6, 13.0, .065); fitil(B, [[3.9, -.03, 12.75], [4.9, -.05, 12.3], [3.0, -.01, 16.45], [3.8, -.02, 16.75]], sg);
lamp(B, [sg * 5.70, -.05, Z(11.2)], sg > 0 ? '#18ff50' : '#ff2018'); strip(B, [sg * 1.02, .20, Z(4.1)], [sg * 1.05, .22, Z(4.6)], .06, [sg, .1, 0]); }
canopy(B, L, [[2.6, .05, .54], [3.0, .33, .84], [3.55, .48, 1.14], [4.2, .55, 1.35], [4.9, .55, 1.38], [5.6, .45, 1.28], [6.3, .28, 1.15], [6.9, .10, 1.10]], { eye: 4.2, tint: '#54421f', frame: '#4b5257', sill: .035 });
if (B.lod < 2) { const y = L.y(1.9, 0, true); O.grid([[[-.02, y + .03, Z(1.6)], [0, y + .03, Z(1.6)], [.02, y + .03, Z(1.6)]], [[-.16, y - .02, Z(1.8)], [0, y - .16, Z(1.8)], [.16, y - .02, Z(1.8)]], [[-.16, y - .06, Z(2.2)], [0, y - .19, Z(2.2)], [.16, y - .06, Z(2.2)]], [[-.02, y - .08, Z(2.5)], [0, y - .08, Z(2.5)], [.02, y - .08, Z(2.5)]]], { out: [0, -1, 0], col: '#23180c', r: .05, crease: .9 }); }
lamp(B, [0, .42, Z(15.5)], '#ffffff', 3);
gear(B, { s: 5.5, y: -.45, r: .30, w: .16, twin: true, dz: -.12, dr: [4.2, 5.8, .02, .32] }, { x: 1.75, s: 11.7, xt: 1.45, yt: -.3, r: .46, w: .30, dr: [11.35, 12.6, 1.06, 1.45] });
} };
DEF.j10 = { z0: 9.5, side: 0, yG: 1.9, can: true, delta: true, tint: .30,
pr: { sA: -.3, sB: 17.2, X: 5.1, yT: 3.7, yB: -1.7, wl: -.26, rad: 2.15, can: [2.55, 6.1], soot: [14, 16.4, 1], ys: .8, w0: 1.0, mk: { wing: [11.5, 3.0, 1.1], fin: [12.6, 2.1, .72], num: [4.1, .12, .5], fus: null } },
st: [{ k: 'out', p: [4.1, -.34, 2.9], h: .26 }, { k: 'out', p: [-4.1, -.34, 2.9], h: .26 }, { k: 'mid', p: [3.05, -.40, 1.9], h: .30 }, { k: 'mid', p: [-3.05, -.40, 1.9], h: .30 }, { k: 'in', p: [2.0, -.44, .9], h: .32 }, { k: 'in', p: [-2.0, -.44, .9], h: .32 }, { k: 'cl', p: [0, -1.36, .3], h: .16 }, { k: 'side', p: [.72, -.98, 1.6] }],
geo(B) {
const z0 = 9.5, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([
EL(.25, .02, .02, -.02), EL(.5, .12, .11, -.12, -.01), EL(1.2, .32, .30, -.32, .0), EL(2.2, .52, .50, -.46, .02), EL(3.2, .64, .64, -.50, .04), EL(4.4, .72, .76, -.48, .06),
EL(5.4, .78, .94, -.44, .08, .9),
[6.4, [[0, 1.06], [.46, 1.0, 1], [.80, .62, 1], [.90, .10, .6], [.84, -.28, 1], [.5, -.50, 1], [0, -.50]]],
[7.2, [[0, 1.03], [.44, .96, 1], [.82, .50, 1], [1.04, .06, .3], [.86, -.20, 1], [.5, -.54, 1], [0, -.54]]],
[8.2, [[0, .98], [.42, .90, 1], [.82, .42, 1], [1.44, .01, .18], [.92, -.16, 1], [.52, -.58, 1], [0, -.58]]],
[9.6, [[0, .90], [.42, .83, 1], [.84, .38, 1], [1.64, -.01, .18], [.96, -.18, 1], [.54, -.62, 1], [0, -.62]]],
[11.5, [[0, .82], [.42, .76, 1], [.82, .38, 1], [1.56, -.02, .2], [.94, -.20, 1], [.54, -.66, 1], [0, -.66]]],
[13.0, [[0, .74], [.42, .70, 1], [.74, .40, 1], [1.10, .0, .35], [.78, -.24, 1], [.48, -.64, 1], [0, -.64]]], EL(14.5, .68, .66, -.58, .04), EL(15.4, .59, .62, -.54, .04)]),
{ step: [.27, .85], low: [.25, 1.2, 3.2, 5.4, 7.2, 8.2, 11.5, 13, 15.4], far: [.25, 2.2, 5.4, 8.2, 11.5, 15.4] });
tube(B, loft([
[4.15, [[-.66, -.40, .5, .0], [.66, -.40, .5, .0], [.60, -1.20, .7, .30], [-.60, -1.20, .7, .30]]],
[5.4, [[-.80, -.30, .5, 0], [.80, -.30, .5, 0], [.70, -1.28, .7, 0], [-.70, -1.28, .7, 0]]],
[7.4, [[-.86, -.2, .6], [.86, -.2, .6], [.76, -1.30, .8], [-.76, -1.30, .8]]],
[10, [[-.84, -.1, .7], [.84, -.1, .7], [.74, -1.20, .9], [-.74, -1.20, .9]]],
[12.6, [[-.74, 0, .8], [.74, 0, .8], [.62, -.90, 1], [-.62, -.90, 1]]],
[14.8, [[-.5, .1, .8], [.5, .1, .8], [.44, -.54, 1], [-.44, -.54, 1]]]], true), { one: true, lip: .05, deep: 1.7, step: [.35, 1.1], low: [4.15, 5.4, 10, 14.8], far: [4.15, 10, 14.8] });
if (B.lod < 2) { O.ball([0, -.42, Z(4.45)], .52, .22, .95, {}, B.hi ? 18 : 8, B.hi ? 10 : 6); O.box([0, -.86, Z(5.0)], .03, .7, 1.1, { col: '#5c666b' }); }
nozzle(B, { y: .04, s: 15.4, r: .57, l: 1.16, n: 15, c1: '#918c85', c2: '#5c5853' });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, st: ZS(z0, [[.70, .30, 4.75, 2.35, .045, 0], [2.62, .56, 6.95, .95, .036, 0], [2.76, .58, 7.22, .50, .03, 0]]), bone: B.bn('can' + E), n: 2 }); B.rig.h['can' + E] = { p: [sg * .9, .32, Z(6.2)], d: XA };
surf(B, O, { sg, st: ZS(z0, [[.70, .02, 6.95, 6.85, .042, 0], [2.0, -.10, 8.42, 5.12, .040, -1], [4.58, -.04, 11.75, 1.42, .034, -3], [4.88, -.03, 12.30, .60, .03, -3]]), cuts: [{ a: 1.05, b: 2.75, te: .84, teb: 'flp' + E, le: .07, leb: 'lef' + E }, { a: 2.75, b: 4.45, te: .78, teb: 'ail' + E, le: .13, leb: 'leg' + E }] });
surf(B, O, { sg, ax: 1, st: ZS(z0, [[1.02, -1.22, 13.7, .95, .03, 0], [.58, -.38, 12.4, 2.1, .035, 0]]), cap: false });
kaporta(B, sg, 2.1, -.22, 12.2, 14.3, .085); kaporta(B, sg, 3.6, -.16, 12.3, 13.9, .07); fitil(B, [[3.0, -.06, 13.6], [3.8, -.05, 13.4], [4.4, -.04, 13.2]], sg);
lamp(B, [sg * 4.86, .0, Z(12.6)], sg > 0 ? '#18ff50' : '#ff2018');
if (B.lod < 2) { const b = B.bn('brk' + E), q = [[13.2, .30], [13.2, .55], [14.4, .50], [14.4, .27]].map(([s, a]) => [sg * a, L.y(s, a) + .012, Z(s)]); O.plate(sg > 0 ? q : q.reverse(), .022, { map: 1, bone: b }); B.rig.h['brk' + E] = { p: [sg * .42, L.y(13.2, .42), Z(13.2)], d: [sg, 0, 0] }; } }
surf(B, O, { ax: 1, st: ZS(z0, [[0, .62, 8.6, 6.0, .022, 0], [0, .98, 9.85, 4.75, .040, 0], [0, 3.18, 12.65, 1.80, .038, 0], [0, 3.50, 13.12, 1.18, .03, 0]]), cuts: [{ a: 1.12, b: 3.0, te: .74, teb: 'rud' }], n: 2 });
O.rev([0, .80, Z(12.6)], [0, .80, Z(16)], B.lod > 1 ? [[0, 0], [1.4, .15], [2.9, .12]] : [[0, 0], [.4, .08], [1.4, .16], [2.6, .17], [2.92, .13], [2.94, 0]], B.hi ? 14 : 6, {});
if (B.lod < 2) O.rev([0, 3.26, Z(13.5)], [0, 3.26, Z(16)], [[0, 0], [.1, .035], [.9, .045], [1.1, .02], [1.12, 0]], 8, { col: '#4c5559' });
lamp(B, [0, 3.44, Z(14.32)], '#ffffff', 3); probe(B, [0, -.04, Z(.45)], [0, -.06, Z(-.2)], .02);
canopy(B, L, [[2.55, .05, .56], [2.9, .28, .84], [3.4, .42, 1.14], [4.0, .49, 1.36], [4.7, .48, 1.38], [5.3, .36, 1.25], [5.8, .20, 1.12], [6.2, .07, 1.06]], { eye: 4.1, bows: [[3.42, .07]], tint: '#2f3c40', frame: '#4f5a60' });
goz(B, .15, .50, 2.5, .105); top(B, -.60, 5.0, -.30, .7); anten(B, 7.4, 0, .30, .40); anten(B, 10.4, 0, .14, .5); anten(B, 9.2, .3, .20, .30, true); kepce(B, [0, .90, 9.0], [0, 1], .36, .16, 1.0);
gear(B, { s: 5.9, y: -1.0, r: .29, w: .15, twin: true, dz: -.1, aft: true, dr: [5.7, 7.1, .02, .28] }, { x: 1.35, s: 10.6, xt: .7, yt: -.6, r: .40, w: .26, dr: [9.6, 11.0, .30, .70] });
},
paint(P, L, o) { if (L.id === 'std') P.sd(() => { P.poly([[12.2, 3.18], [15.4, 3.18], [15.4, 3.7], [12.2, 3.7]], '#3b4347'); }); } };
function pod(B, x, y, s, r, l, py, i) {
const O = B.G.out, z = s - B.D.z0, n = B.hi ? 28 : B.lod === 1 ? 12 : B.lod === 2 ? 7 : 4;
for (const sg of [1, -1]) { const X = sg * x, a = [X, y, z], b = [X, y, z + 1], bn = B.lod < 2 ? B.bn('fan') : 0;
O.rev(a, b, B.lod > 1 ? [[0, r * .86], [l * .25, r], [l * .7, r * .78]] : [[0, r * .84], [.03, r * .90], [l * .10, r * .98], [l * .30, r], [l * .52, r * .92], [l * .70, r * .76]], n, { r: .35 });
if (B.lod < 2) O.rev(a, b, [[0, r * .84], [.10, r * .79], [l * .16, r * .80]], n, { out: -1, col: i => i ? '#5d666c' : '#c3c9cd', r: .3, m: .6 });
if (B.lod === 3) { O.rev(a, b, [[.02, r * .86], [.02, .02]], n, { out: [0, 0, -1], col: '#1b1f22' }); O.rev(a, b, [[l * .7, r * .78], [l * .95, .02]], n, { col: '#4a4641' }); continue; }
O.rev(a, b, [[l * .15, r * .80], [l * .15, .02]], n, { out: [0, 0, -1], col: '#23282b', r: .6, bone: 0 });
if (B.lod < 2) { const bl = B.hi ? 18 : 9; for (let k = 0; k < bl; k++) { const g = k / bl * TAU, c = cos(g), q = sin(g), P = (rr, t, dz) => [X + c * rr - q * t, y + q * rr + c * t, z + l * .13 + dz]; O.grid([[P(r * .22, -.05, -.06), P(r * .22, .05, .04)], [P(r * .78, -.10, -.02), P(r * .78, .12, .05)]], { out: [0, 0, -1], col: '#868f95', r: .35, m: .7, bone: B.bn('fan' + i + LR(sg)) }); } B.rig.h['fan' + i + LR(sg)] = { p: [X, y, 0], d: ZA }; O.rev([X, y, z + l * .02], b, [[0, .01], [l * .05, r * .13], [l * .13, r * .22]], 10, { col: '#d4d9dc', r: .3 }); }
O.rev(a, b, [[l * .70, r * .76], [l * .70, r * .5]], n, { out: [0, 0, 1], col: '#15181a' }); O.rev(a, b, [[l * .55, r * .56], [l * .82, r * .50], [l * 1.0, r * .34]], n, { col: '#6a645e', r: .4, m: .7 }); O.rev(a, b, [[l * .98, r * .34], [l * .9, .02]], n, { out: [0, 0, 1], col: '#4a2c1a', r: .9, em: 1 });
if (B.lod === 3) continue; if (B.lod < 3) { const h = py - (y + r * .8); O.grid([0, 1].map(k => { const yy = lerp(y + r * .72, py, k), a0 = lerp(l * .22, l * .62, k), a1 = lerp(l * .98, l * 1.25, k), t = .16; return [[X, yy, z + a0], [X + t, yy, z + lerp(a0, a1, .3)], [X, yy, z + a1], [X - t, yy, z + lerp(a0, a1, .3)], [X, yy, z + a0]]; }), { col: '#8d969b', r: .45, crease: .4 }); } }
B.rig.burn.length = 0;
}
function panes(B, L, P, col = '#12181c') { if (B.lod > 2) return; const z0 = B.D.z0, O = B.G.out; const X = (s, y) => { const q = L.sec(s, 6); let w = 0; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) w = max(w, lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]))); } return w; };
for (const sg of [1, -1]) for (const q of P) { const R = []; for (let i = 0; i <= 3; i++) { const r = []; for (let j = 0; j <= 3; j++) { const s = lerp(lerp(q[0][0], q[1][0], i / 3), lerp(q[3][0], q[2][0], i / 3), j / 3), y = lerp(lerp(q[0][1], q[1][1], i / 3), lerp(q[3][1], q[2][1], i / 3), j / 3), yy = min(y, L.top(s) - .004); r.push([sg * (X(s, yy) + .012), yy + .008, s - z0]); } R.push(r); } O.grid(R, { col, r: .06, m: .1, out: [sg, .4, -.3] }); } }
const linerGeo = (B, k) => {
const z0 = B.D.z0, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([EL(0, .05, -.38, -.50, -.44), EL(.25, .55, .10, -.98, -.44), EL(1.0, 1.10, .68, -1.45, -.35), EL(2.1, 1.52, 1.12, -1.72, -.25), EL(3.0, 1.70, 1.62, -1.84, -.15), EL(4.2, 1.86, 1.90, -1.92, -.05), EL(6, 1.95, 1.98, -1.95, 0), EL(16, 1.95, 1.98, -2.0, 0), EL(29, 1.95, 1.98, -1.95, 0), EL(34, 1.80, 1.94, -1.35, .30), EL(39, 1.25, 1.85, -.20, .85), EL(43.5, .55, 1.62, .75, 1.2), EL(45.4, .12, 1.36, 1.14, 1.25)]), { step: [.8, 2.6], low: [0, 1, 3, 6, 29, 39, 45.4], far: [0, 3, 29, 45.4] });
if (B.lod < 3) tube(B, loft([[13.5, [[-1.5, -1.5, 1], [1.5, -1.5, 1], [1.2, -1.8, 1], [-1.2, -1.8, 1]]], [17, [[-2.1, -1.0, .8], [2.1, -1.0, .8], [1.7, -2.35, .9], [-1.7, -2.35, .9]]], [24, [[-2.1, -1.0, .8], [2.1, -1.0, .8], [1.7, -2.30, .9], [-1.7, -2.30, .9]]], [28.5, [[-1.4, -1.6, 1], [1.4, -1.6, 1], [1.1, -1.85, 1], [-1.1, -1.85, 1]]]], true), { one: true, step: [.8, 3], low: [13.5, 17, 24, 28.5], far: [13.5, 17, 24, 28.5] });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, cam: .012, st: ZS(z0, [[1.4, -1.35, 14.6, 10.4, .13, 1], [7.4, -.75, 19.4, 6.1, .115, 0], [21.2, .75, 30.0, 2.55, .10, -2], [21.8, .82, 30.9, 1.3, .08, -2]]), cuts: [{ a: 2.3, b: 7.2, te: .76, teb: 'flp' + E }, { a: 7.6, b: 14.5, te: .76, teb: 'fl2' + E }, { a: 14.9, b: 20.8, te: .74, teb: 'ail' + E }], n: .5 });
surf(B, O, { sg, st: ZS(z0, [[.5, 1.35, 38.6, 4.6, .10, 0], [7.6, 1.95, 43.9, 1.9, .09, 0], [7.9, 1.98, 44.4, 1.1, .08, 0]]), cuts: [{ a: 1.0, b: 7.2, te: .70, teb: 'stab' + E }], n: .6 });
lamp(B, [sg * 21.75, .84, Z(31.4)], sg > 0 ? '#18ff50' : '#ff2018', 2, .13); }
surf(B, O, { ax: 1, st: ZS(z0, [[0, 1.5, 34.2, 9.6, .05, 0], [0, 2.6, 36.6, 7.2, .10, 0], [0, 8.2, 42.4, 2.9, .09, 0], [0, 8.6, 43.1, 1.9, .07, 0]]), cuts: [{ a: 2.9, b: 7.9, te: .70, teb: 'rud' }], n: .7 });
pod(B, 7.9, -2.55, 17.1, 1.12, 5.4, -.85, 0); pod(B, 14.3, -1.75, 22.0, 1.12, 5.4, -.12, 1);
panes(B, L, [[[2.12, 1.00], [2.95, 1.52], [2.98, .92], [2.35, .62]], [[3.05, 1.52], [3.62, 1.48], [3.62, .90], [3.05, .90]], [[3.70, 1.44], [4.20, 1.30], [4.15, .92], [3.70, .90]]]);
if (B.lod < 2) { panes(B, L, [[[5.4, .75], [5.65, .75], [5.65, .38], [5.4, .38]], [[33.0, .95], [33.3, .95], [33.3, .55], [33.0, .55]]]); for (let i = 0; i < (B.hi ? 5 : 2); i++) O.box([0, 2.05, Z(8 + i * 3.1)], .05, .28, .5, { col: '#3d464b' }); O.box([0, -2.2, Z(10)], .05, .35, .6, { col: '#3d464b' }); }
lamp(B, [0, 2.06, Z(15)], '#ff3020', 3, .12); lamp(B, [0, 1.25, Z(45.5)], '#ffffff', 3, .12); return L; };
const bigPaint = (P, L, o) => { const { x } = P, c = L.fr || L.no || '#2f4a5e', c2 = L.tr === 1 ? L.t[1] : '#7d8a93', X = P.D ? P.D.pr.X : 22, r = o.rnd;
P.sd(() => { x.globalAlpha = .92; P.poly([[4.6, .06], [30, .06], [37, .55], [44, 1.35], [44, 1.05], [37.2, .22], [30, -.22], [4.2, -.22]], c); P.poly([[4.3, -.30], [30, -.30], [37.2, .14], [44, .97], [44, .86], [37.3, .02], [30, -.40], [4.2, -.40]], c2); x.globalAlpha = 1; for (let i = 0; i < 26; i++) { const s = 8 + r() * 30; P.line([[s, -.6 - r() * .5], [s + .2 + r() * .8, -1.7]], .03 + r() * .07, 'rgba(38,32,24,' + (.05 + r() * .09) + ')'); } });
P.on('T', () => { for (const sg of [1, -1]) { x.globalAlpha = .5; P.line([[17.2, sg * 2.4], [23.6, sg * 9.5]], .10, '#4d565c'); P.line([[22.0, sg * 2.4], [25.2, sg * 9.5]], .10, '#4d565c'); x.globalAlpha = 1; } });
P.tb((q, r2) => { for (const sg of [1, -1]) for (const [y, s] of [[7.9, 24.4], [14.3, 28.4]]) { const y0 = sg * y, g = x.createLinearGradient(s - 2, 0, s + 4, 0); g.addColorStop(0, 'rgba(30,27,24,0)'); g.addColorStop(.5, 'rgba(30,27,24,' + (r2 === 'B' ? .34 : .16) + ')'); g.addColorStop(1, 'rgba(30,27,24,.10)'); x.fillStyle = g; x.beginPath(); x.moveTo(s - 2, y0 - .35); x.lineTo(s + 4, y0 - .8); x.lineTo(s + 4, y0 + .8); x.lineTo(s - 2, y0 + .35); x.closePath(); x.fill(); } }); };
const poseBig = F => { const { A, hinge, e, dt } = F; for (const [n, s] of [['R', 1], ['L', -1]]) { hinge('ail' + n, -A.r * s * 18); hinge('flp' + n, (F.gp || 0) * 25); hinge('fl2' + n, (F.gp || 0) * 25); hinge('stab' + n, clamp(-A.p * 16, -14, 14)); } hinge('rud', A.y * 20); A.spin = (A.spin + dt * (9 + 22 * A.th)) % TAU; for (const k in F.rig.h) if (k[0] === 'f' && k[1] === 'a') hinge(k, A.spin * R2D); if (F.D.pose2) F.D.pose2(F); };
const bigPr = (x = {}) => Object.assign({ sA: -.5, sB: 46.2, X: 22.4, yT: 8.9, yB: -4.2, wl: -.8, can: [0, 0], w0: 3, ys: 2, soot: null, mk: { wing: [28.9, 17.0, 2.1], fus: [31.2, .55, 1.5], fin: [41.6, 5.6, 1.5], num: [5.6, -.95, .8] } }, x);
DEF.awacs = { z0: 22.4, yG: 4.6, pr: bigPr({ yT: 8.9 }), pose: poseBig, paint: bigPaint, gun: [0, 0, 0],
geo(B) {
const Z = q => q - 22.4, O = B.G.out, cy = 5.35, cs = 28.2, n = B.hi ? 64 : B.lod === 1 ? 30 : B.lod === 2 ? 14 : 8, R = 4.55, b = B.bn('disc'); linerGeo(B);
B.rig.h.disc = { p: [0, cy, Z(cs)], d: YA };
const prof = B.lod > 1 ? [[-.42, .1], [-.30, R * .8], [0, R], [.34, R * .8], [.5, .1]] : [[-.50, 0], [-.48, R * .35], [-.42, R * .62], [-.30, R * .84], [-.15, R * .96], [0, R], [.17, R * .96], [.34, R * .84], [.48, R * .62], [.55, R * .35], [.57, 0]];
const hgt = (r, up) => { const q = up ? prof.slice().reverse() : prof; for (let i = 1; i < q.length; i++) if (r <= q[i][1]) return lerp(q[i - 1][0], q[i][0], (r - q[i - 1][1]) / (q[i][1] - q[i - 1][1])); return 0; };
const st = (a, c, m, col) => { for (const up of [1, 0]) { const S = []; for (let i = 0; i <= m; i++) { const t = lerp(a, c, i / m), X = (abs(a) > .99 || abs(c) > .99 ? sign(a + c) * sin(abs(t) * PI / 2) : t) * R * .9999, w = sqrt(max(0, R * R - X * X)), r = []; for (let j = 0; j <= m; j++) { const zz = sin((j / m * 2 - 1) * PI / 2) * w; r.push([X, cy + hgt(min(R, hypot(X, zz)), up), Z(cs) + zz]); } S.push(r); } O.grid(S, { bone: b, r: .4, col, out: [0, up ? 1 : -1, 0] }); } };
{ const q = Math.asin(.30) / (PI / 2), m = B.hi ? 22 : B.lod === 1 ? 10 : B.lod === 2 ? 5 : 2; st(-1, -q, m, '#33393e'); st(q, 1, m, '#33393e'); for (const up of [1, 0]) { const S = []; for (let i = 0; i <= 6; i++) { const X = lerp(-.30, .30, i / 6) * R, w = sqrt(R * R - X * X), r = []; for (let j = 0; j <= m; j++) { const zz = sin((j / m * 2 - 1) * PI / 2) * w; r.push([X, cy + hgt(min(R, hypot(X, zz)), up), Z(cs) + zz]); } S.push(r); } O.grid(S, { bone: b, r: .4, col: '#cfd5d8', out: [0, up ? 1 : -1, 0] }); } }
for (const sg of [1, -1]) { const st = [[sg * 1.15, 1.5, Z(26.2)], [sg * .75, 4.95, Z(27.5)]]; O.grid(st.map((p, i) => { const c = i ? 1.7 : 3.4, t = .17; return [[p[0], p[1], p[2]], [p[0] + t, p[1], p[2] + c * .35], [p[0], p[1], p[2] + c], [p[0] - t, p[1], p[2] + c * .35], [p[0], p[1], p[2]]]; }), { crease: .3 }); }
if (B.lod < 2) { O.cyl([0, 4.7, Z(cs)], [0, 5.0, Z(cs)], .8, .8, 14, { col: '#6a7378' }); O.pad([0, -2.0, Z(12.5)], 1.0, .5, 3.2, { col: '#565f64' }); for (const sg of [1, -1]) O.pad([sg * 1.95, .1, Z(9.5)], .35, .9, 4.2, { col: '#6d767b' }); }
}, pose2(F) { F.hinge('disc', F.A.t * 36); } };
DEF.tanker = { z0: 22.4, yG: 4.6, pr: bigPr({ mk: { wing: [28.3, 16.0, 2.1], fus: [31.2, .55, 1.5], fin: [41.6, 5.6, 1.5], num: [5.6, -.95, .8] } }), pose: poseBig, paint: bigPaint,
geo(B) {
const Z = q => q - 22.4, O = B.G.out, L = linerGeo(B), n = B.hi ? 20 : B.lod === 1 ? 10 : 6; B.rig.bas = [];
for (const sg of [1, -1]) { const x = sg * 18.2, y = -.55, z = Z(28.6), E = LR(sg);
O.rev([x, y, z - 2.2], [x, y, z + 3], B.lod > 1 ? [[0, .05], [.8, .36], [4.2, .36], [4.6, .2]] : [[0, .02], [.15, .16], [.6, .32], [1.2, .37], [3.6, .37], [4.3, .30], [4.35, 0]], n, {}); O.box([x, y + .55, z + .2], .16, .8, 2.2, {}); if (B.lod < 2) O.rev([x, y, z - 2.25], [x, y, z - 1], [[0, .02], [.02, .03]], 4, { col: '#333' });
if (B.lod < 3) { const hs = B.bn('hos' + E), bs = B.bn('bas' + E), len = 15, drop = -2.3, pt = t => [x, y + drop * (t * .55 + t * t * .45), z + 2.0 + len * t]; const rows = []; for (let i = 0; i <= (B.hi ? 16 : 6); i++) { const p = pt(i / (B.hi ? 16 : 6)), r = []; for (let j = 0; j <= 6; j++) { const g = j / 6 * TAU; r.push([p[0] + cos(g) * .038, p[1] + sin(g) * .038, p[2]]); } rows.push(r); } O.grid(rows, { bone: hs, col: '#191c1e', r: .8 });
const e = pt(1); B.rig.h['hos' + E] = { p: [x, y, z + 2.0], d: XA, e }; O.cyl(e, add(e, [0, -.04, .5]), .10, .12, 10, { bone: bs, col: '#3b4247' }); const q = B.hi ? 28 : 14; O.grid([[.45, .13], [.62, .24], [.95, .40]].map(([t, r]) => { const w = []; for (let j = 0; j <= q; j++) { const g = j / q * TAU; w.push([e[0] + cos(g) * r, e[1] - .05 + sin(g) * r, e[2] + t]); } return w; }), { bone: bs, col: (i, j) => j % 2 ? '#e7e3d6' : '#b5402c', r: .7 }); O.grid([[.45, .12], [.95, .38]].map(([t, r]) => { const w = []; for (let j = 0; j <= q; j++) { const g = j / q * TAU; w.push([e[0] + cos(g) * r, e[1] - .05 + sin(g) * r, e[2] + t]); } return w; }), { bone: bs, out: -1, col: '#2b3033', r: .8 }); B.rig.bas.push([e[0], e[1] - .05, e[2] + .9]); } }
if (B.lod < 3) { const p = [0, .2, Z(39.0)], q = [0, -10.7, 33.6], bb = B.bn('boom'), u = norm(sub(q, p)), l = hypot(q[1] - p[1], q[2] - p[2]), at = t => add(p, u, t); B.rig.h.boom = { p, d: XA }; O.rev(p, q, [[0, .20], [.5, .25], [l * .60, .21], [l * .605, .13], [l - .5, .12], [l - .45, .17], [l, .13], [l + .02, 0]], B.hi ? 14 : 6, { col: i => i > 3 ? '#e9e3cf' : '#b9c0c4', r: .4, bone: bb }); if (B.lod < 2) for (let i = 0; i < 4; i++) O.rev(at(l * (.66 + i * .07)), q, [[0, .135], [.25, .135]], 10, { col: i % 2 ? '#d1452f' : '#3f9a4d', bone: bb }); const k0 = at(l * .50); for (const sg of [1, -1]) O.plate([k0, add(k0, [sg * 1.35, .75, .5]), add(k0, [sg * 1.35, .70, 1.15]), add(k0, u, 1.0)], .05, { bone: bb }); if (B.lod < 2) { O.grid([[[-.5, -.92, Z(35.8)], [.5, -.92, Z(35.8)]], [[-.4, -.56, Z(37.1)], [.4, -.56, Z(37.1)]]], { col: '#11171b', r: .08, out: [0, -1, .4] }); for (const sg of [1, -1]) for (let i = 0; i < 7; i++) O.box([sg * .55, L.y(8 + i * .55, .55, true) - .01, Z(8 + i * .55)], .16, .02, .30, { col: ['#ff4030', '#ff8a30', '#ffd23a', '#50ff70', '#ffd23a', '#ff8a30', '#ff4030'][i], em: 2 }); } }
},
pose2(F) { const { e, m1, setB, rig, A } = F, kt = e.hortum === undefined ? e.tr ? 0 : 1 : clamp(e.hortum, 0, 1), k = A.hor = approach(A.hor === undefined ? kt : A.hor, kt, F.dt * .12); F.hinge('boom', -29 * (1 - k) + sin(A.t * .7) * .4 * k); for (const E of ['R', 'L']) { const h = rig.h['hos' + E]; if (!h) continue; const sw = sin(A.t * 1.7 + (E === 'R' ? 0 : 2)) * .10 * k, q = max(.03, k), el = m1.identity().elements; el[0] = 1; el[5] = q; el[10] = q; el[13] = h.p[1] * (1 - q); el[14] = h.p[2] * (1 - q); el[9] = sw * .06 * q; el[13] -= h.p[2] * sw * .06 * q; setB('hos' + E, m1); m1.makeTranslation(0, (h.e[1] - h.p[1]) * (q - 1) + sw * .06 * (h.e[2] - h.p[2]) * q, (h.e[2] - h.p[2]) * (q - 1)); setB('bas' + E, m1); } } };
DEF.bomber = { z0: 23.4, yG: 4.4, drop: -.2, pose: poseBig, pr: { sA: -.5, sB: 46.8, X: 25.4, yT: 8.6, yB: -4.2, wl: -.9, rad: 2.0, radS: .15, can: [2, 7], soot: [21.5, 27, 7], w0: 3, ys: 1.8, mk: { wing: [30.8, 17.5, 2.6], fus: [32.5, .2, 1.6], fin: [40.8, 5.0, 1.7], num: [8.6, -.2, 1.0] } },
geo(B) {
const z0 = 23.4, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([EL(0, .04, -.72, -.80), EL(.35, .42, -.32, -1.12, -.74), EL(1.4, .92, .22, -1.55, -.68), EL(3.0, 1.30, .72, -1.82, -.55), EL(5.0, 1.52, 1.20, -1.92, -.40), EL(8, 1.68, 1.42, -1.95, -.25), EL(12, 1.75, 1.40, -1.95, -.25, .8),
[16, [[0, 1.42], [1.1, 1.40, 1], [2.1, 1.0, 1], [2.9, .45, .4], [2.0, -.8, .8], [1.55, -1.92, .6], [0, -1.92]]], [22, [[0, 1.42], [1.1, 1.40, 1], [2.3, 1.05, 1], [3.3, .50, .4], [2.0, -.7, .8], [1.55, -1.86, .6], [0, -1.86]]], [27, [[0, 1.36], [1.0, 1.34, 1], [1.9, .95, 1], [2.3, .35, .5], [1.75, -.7, .8], [1.30, -1.66, .7], [0, -1.66]]],
EL(32, 1.50, 1.30, -1.35, .05), EL(38, 1.10, 1.22, -.62, .40), EL(43, .68, 1.10, .05, .62), EL(45.2, .50, .98, .22, .62), EL(46.0, .30, .82, .38, .60)]),
{ step: [.8, 2.4], low: [0, 1.4, 5, 12, 16, 22, 27, 38, 46], far: [0, 3, 12, 22, 27, 46], bays: [{ name: 'a', s0: 15.5, s1: 26, x0: .08, x1: 1.15, d: 1.5 }] });
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, cam: .01, st: ZS(z0, [[1.4, .72, 13.4, 14.0, .10, 1], [4.8, .74, 17.6, 9.4, .11, 1], [10.5, .60, 21.9, 6.0, .11, 0], [24.2, .05, 32.0, 2.7, .10, -2], [25.0, .0, 33.2, 1.2, .08, -2]]), cuts: [{ a: 5.0, b: 10.3, te: .76, teb: 'flp' + E }, { a: 10.7, b: 16.5, te: .76, teb: 'fl2' + E }, { a: 16.9, b: 23.8, te: .74, teb: 'ail' + E }], n: .45 });
surf(B, O, { sg, st: ZS(z0, [[.35, .85, 38.4, 5.0, .09, 0], [8.0, 1.35, 43.6, 2.0, .08, 0], [8.4, 1.38, 44.3, 1.1, .07, 0]]), cuts: [{ a: 1.0, b: 7.6, te: .68, teb: 'stab' + E }], n: .6 });
lamp(B, [sg * 24.9, .04, Z(33.6)], sg > 0 ? '#18ff50' : '#ff2018', 2, .13);
if (B.lod < 2) O.rev([sg * 24.6, .02, Z(31.4)], [sg * 24.6, .02, Z(35)], [[0, .02], [.4, .16], [2.6, .18], [3.6, .03]], 8, {});
if (B.hi) for (const y of [.7, -.0]) O.grid([[1.4, 5.6], [2.0, 6.6]].map(() => 0).length ? [0, 1].map(i => [0, 1].map(j => { const s = 5.6 + j * .7, yy = y + .18 - i * .36, q = L.sec(s, 6); let w = 0; for (let k = 1; k < q.length; k++) if ((q[k - 1][1] - yy) * (q[k][1] - yy) <= 0) w = max(w, q[k][0]); return [sg * (w + .015), yy, Z(s)]; })) : [], { col: '#0f1518', r: .06, out: [sg, 0, 0] }); }
surf(B, O, { ax: 1, st: ZS(z0, [[0, 1.05, 32.0, 12.4, .045, 0], [0, 2.2, 35.4, 8.8, .10, 0], [0, 7.8, 41.2, 3.6, .09, 0], [0, 8.2, 42.0, 2.4, .07, 0]]), cuts: [{ a: 2.5, b: 7.5, te: .72, teb: 'rud' }], n: .7 });
pod(B, 7.2, -1.35, 16.9, 1.02, 6.4, .55, 0); pod(B, 9.5, -1.35, 17.9, 1.02, 6.4, .50, 1);
panes(B, L, [[[3.0, .55], [3.9, .92], [3.95, .30], [3.25, .12]], [[4.0, .95], [4.7, 1.0], [4.7, .40], [4.02, .32]], [[4.78, 1.0], [5.4, .95], [5.35, .48], [4.78, .42]]]); if (B.lod < 2) panes(B, L, [[[1.0, -.75], [1.7, -.62], [1.8, -1.15], [1.15, -1.20]], [[1.8, -.62], [2.5, -.60], [2.6, -1.12], [1.9, -1.15]]]);
if (B.lod < 3) { O.ball([0, -1.86, Z(4.4)], .55, .42, .62, { col: '#4b545a', r: .4 }, B.hi ? 18 : 8, B.hi ? 10 : 5); for (const x of [-.14, .14]) { O.cyl([x, -1.98, Z(4.0)], [x, -2.04, Z(2.7)], .05, .04, 6, { col: '#1d2123', r: .4, m: .5 }); O.cyl([x, .62, Z(45.8)], [x, .60, Z(47)], .05, .04, 6, { col: '#1d2123', r: .4, m: .5 }); } O.ball([0, .62, Z(45.9)], .36, .34, .42, { col: '#4b545a', r: .4 }, B.hi ? 16 : 7, B.hi ? 9 : 4); panes(B, L, [[[43.6, .95], [44.6, .92], [44.6, .58], [43.6, .58]]]); }
if (B.lod < 2) { const g = K.wepGeo('bomba', B.hi ? 0 : 2, true), b0 = O.bn; O.bn = B.bn('rack'); for (let i = 0; i < 4; i++) for (const x of [-.62, .62]) for (const y of [-.55, -1.1]) putKit(O, g, [x, y, Z(16.9 + i * 2.5)], 0); O.bn = b0; O.rev([0, 1.5, Z(9.5)], [0, 1.5, Z(12)], [[0, .02], [.3, .3], [1.4, .3], [2.2, .05]], 10, { col: '#434b50' }); }
lamp(B, [0, 1.5, Z(20)], '#ff3020', 3, .12);
},
pose2(F) { const A = F.A, by = F.e.bay || 0; A.bay = approach(A.bay, by, F.dt * 1.2 || 1); const o = sstep(0, 1, A.bay) * 96; for (const E of ['R', 'L']) { const h = F.rig.h['bya' + E]; if (h) { F.rot(F.m1, h.p, h.d, h.sg * o * D2R); F.setB('bya' + E, F.m1); } } F.setB('rack', A.bay > .02 && (F.e.bomba === undefined || F.e.bomba > 0) ? F.m1.identity() : F.HIDE); } };
DEF.heli = { z0: 5.4, yG: 2.2, tint: .40, lodW: 1, discs: [{ p: [0, 2.02, .35], r: 8.4, ax: 1, n: 5, d: 1 }, { p: [.52, 1.75, 9.25], r: 1.55, ax: 0, n: 4, d: 3.7 }],
pr: { sA: -.3, sB: 15.6, X: 3.4, yT: 3.2, yB: -2.4, wl: -.55, can: [1.1, 5.0], w0: 1.1, ys: .8, soot: [6.8, 9.6, 1.6], mk: { fus: [9.4, .32, .78], num: [11.5, .40, .42] } },
geo(B) {
const z0 = 5.4, Z = q => q - z0, O = B.G.out;
const L = body(B, loft([EL(0, .06, -.42, -.55), EL(.35, .36, -.12, -.90, -.5), EL(1.1, .50, .12, -1.10, -.42, .8), EL(2.4, .56, .30, -1.18, -.35, .6), EL(3.2, .60, .66, -1.20, -.30, .6), EL(4.4, .66, .86, -1.20, -.25, .6), EL(5.0, .78, 1.28, -1.18, -.2, .7), EL(6.2, .84, 1.36, -1.12, -.1, .7), EL(7.4, .74, 1.12, -.88, .0, .8), EL(8.6, .46, .86, -.42, .20), EL(10.5, .30, .74, .02, .36), EL(13.0, .22, .76, .30, .52), EL(14.6, .12, .80, .52, .66)]), { step: [.26, .85], low: [0, 1.1, 3.2, 5, 7.4, 8.6, 14.6], far: [0, 2.4, 5, 7.4, 14.6] });
tube(B, loft([[4.55, [[.46, 1.34, .7], [1.10, 1.30, .8], [1.10, .62, .8], [.50, .62, .7]]], [5.2, [[.40, 1.46, .8], [1.20, 1.40, .8], [1.20, .55, .8], [.45, .52, .8]]], [6.8, [[.40, 1.42, .8], [1.16, 1.34, .8], [1.16, .58, .8], [.45, .55, .8]]], [7.8, [[.55, 1.25, .8], [1.22, 1.20, .8], [1.22, .74, .8], [.60, .72, .8]]]], true), { lip: .05, deep: .6, step: [.3, 1], low: [4.55, 5.2, 7.8], far: [4.55, 7.8], endCol: '#3a2a20' });
if (B.lod < 2) for (const sg of [1, -1]) { O.ball([sg * .80, .98, Z(4.5)], .20, .20, .34, { col: '#5a5f4c' }, 12, 8); for (let i = 0; i < 4; i++) O.box([sg * 1.235, .98, Z(7.05 + i * .2)], .03, .42, .06, { col: '#17191a', r: .9 }); }
for (const sg of [1, -1]) { const E = LR(sg);
surf(B, O, { sg, st: ZS(z0, [[.6, .02, 5.0, 1.5, .14, 3], [2.85, -.28, 5.35, 1.05, .12, 3]]), n: 1.2 }); if (B.lod < 3) O.box([sg * 2.9, -.36, Z(5.95)], .05, .42, 1.3, {});
lamp(B, [sg * 2.95, -.2, Z(5.5)], sg > 0 ? '#18ff50' : '#ff2018');
if (B.lod < 3) { const g = K.wepGeo('roket', B.hi ? 0 : B.lod === 1 ? 1 : 2, true); putKit(O, g, [sg * 1.65, -.66, Z(5.9)], 0); O.box([sg * 1.65, -.32, Z(5.9)], .08, .3, .8, { col: '#60654f' }); for (const [a, b] of [[-.13, 0], [.13, 0], [-.13, -.26], [.13, -.26]]) O.cyl([sg * 2.42 + a, -.62 + b, Z(4.95)], [sg * 2.42 + a, -.62 + b, Z(6.7)], .10, .10, B.hi ? 12 : 6, { col: '#7d826a', r: .6 }); if (B.lod < 2) { for (const [a, b] of [[-.13, 0], [.13, 0], [-.13, -.26], [.13, -.26]]) O.poly([0, 1, 2, 3, 4, 5, 6, 7].map(k => [sg * 2.42 + a + cos(k / 8 * TAU) * .075, -.62 + b + sin(k / 8 * TAU) * .075, Z(4.94)]), [0, 0, -1], { col: '#101213' }); O.box([sg * 2.42, -.40, Z(5.8)], .08, .26, .9, { col: '#60654f' }); } } }
surf(B, O, { ax: 1, st: ZS(z0, [[0, .55, 12.6, 2.2, .16, 0], [0, 1.9, 14.0, 1.15, .14, 0], [0, 2.05, 14.25, .8, .12, 0]]), n: 1.4 }); surf(B, O, { ax: 1, st: ZS(z0, [[0, -.35, 13.9, .9, .12, 0], [0, .5, 13.2, 1.5, .14, 0]]), cap: false }); for (const sg of [1, -1]) surf(B, O, { sg, st: ZS(z0, [[.1, .62, 12.35, .95, .12, 0], [1.75, .62, 12.6, .7, .1, 0]]), n: 1 });
const mz = Z(5.75), my = 2.02, b1 = B.bn('rot'), b2 = B.bn('trot'), nb = 5; B.rig.h.rot = { p: [0, my, mz], d: YA }; if (B.lod < 3) O.rev([0, 1.2, mz], [0, 3, mz], [[0, .5], [.2, .34], [.45, .16], [.75, .13]], B.hi ? 16 : 7, { col: '#4e5245', r: .5 });
O.rev([0, my - .16, mz], [0, 3, mz], [[0, .12], [.04, .30], [.2, .30], [.32, .16], [.36, 0]], B.hi ? 16 : 7, { bone: b1, col: '#3a3d38', r: .45, m: .4 }); const bl = (c, A, r0, r1, w, th, bone, tip, seg) => { const rows = []; for (let i = 0; i <= seg; i++) { const t = i / seg, r = lerp(r0, r1, t), sw = t > .93 ? .16 : 0, tw = lerp(.16, .04, t), y = -.10 * sin(t * PI * .5) * (r1 > 4 ? 1.2 : 0) + (r1 > 4 ? t * t * .32 : 0), row = []; for (const [u, h] of [[-.28, 0], [-.05, .5], [.72, 0], [-.05, -.5], [-.28, 0]]) row.push(add(add(add(c, A[0], r), A[1], u * w * (t < .06 ? .5 : 1) + sw), A[2], h * th + y - u * w * tw)); rows.push(row); } B.G.out.grid(rows, { bone, col: i => seg > 3 && (i === seg || tip && i === seg - 1) ? '#d8b23a' : '#25282a', r: .6 }); };
const sg2 = B.hi ? 14 : B.lod === 1 ? 6 : 2; for (let k = 0; k < (B.lod === 3 ? 3 : nb); k++) { const a = k / (B.lod === 3 ? 3 : nb) * TAU; bl([0, my, mz], [[cos(a), 0, sin(a)], [-sin(a), 0, cos(a)], YA], .3, 8.4, .56, .07, b1, 1, sg2); if (B.hi) { O.cyl([cos(a) * .2, my, mz + sin(a) * .2], [cos(a) * .95, my - .04, mz + sin(a) * .95], .07, .05, 8, { bone: b1, col: '#4b4f49', m: .4 }); O.cyl([cos(a + .3) * .28, my - .5, mz + sin(a + .3) * .28], [cos(a + .16) * .55, my - .04, mz + sin(a + .16) * .55], .02, .02, 5, { bone: b1, col: '#8b8f88', m: .6 }); } }
const tc = [.52, 1.75, Z(14.65)]; B.rig.h.trot = { p: tc, d: XA }; if (B.lod < 3) O.cyl([.1, 1.75, tc[2]], [.56, 1.75, tc[2]], .13, .10, B.hi ? 12 : 6, { col: '#4e5245' }); for (let k = 0; k < (B.lod === 3 ? 2 : 4); k++) { const a = k / 4 * TAU; bl(tc, [[0, cos(a), sin(a)], [0, -sin(a), cos(a)], XA], .1, 1.55, .26, .035, b2, 1, B.hi ? 5 : 2); }
canopy(B, L, [[1.15, .06, .16], [1.45, .36, .50], [1.85, .42, .86], [2.4, .44, .98], [2.9, .42, .98], [3.15, .36, .95]], { eye: 2.35, ex: 2.8, bows: [[1.75, .05], [3.12, .06]], tint: '#3b4a4a', frame: '#4d5140', sill: .05 });
canopy(B, L, [[2.95, .08, .92], [3.25, .38, 1.20], [3.6, .46, 1.44], [4.1, .47, 1.52], [4.7, .45, 1.50], [5.05, .38, 1.46]], { eye: 4.0, ex: 2.8, bows: [[3.5, .05], [4.6, .06]], tint: '#3b4a4a', frame: '#4d5140', sill: .05 });
if (B.lod < 3) { O.ball([0, -.62, Z(.18)], .30, .27, .28, { col: '#20262a', r: .15 }, B.hi ? 16 : 7, B.hi ? 10 : 4); O.ball([0, -.60, Z(-.02)], .12, .12, .10, { col: '#0b2230', r: .05 }, 10, 6); O.ball([0, -1.22, Z(1.55)], .26, .2, .3, { col: '#3f4438' }, B.hi ? 14 : 6, B.hi ? 8 : 4); for (const x of [-.05, .05]) O.cyl([x, -1.32, Z(1.5)], [x, -1.42, Z(.0)], .032, .028, 6, { col: '#1a1c1d', m: .5, r: .4 }); }
if (B.lod < 3) { const g = { col: '#5c6150', r: .5 }; for (const sg of [1, -1]) { O.cyl([sg * .6, -.85, Z(3.6)], [sg * 1.25, -1.72, Z(3.9)], .07, .06, 7, g); O.cyl([sg * .7, -.35, Z(4.3)], [sg * 1.2, -1.6, Z(3.9)], .05, .05, 6, g); wheel(B, O, [sg * 1.35, -1.86, Z(3.95)], .34, .20, 0); } O.cyl([0, .1, Z(12.6)], [0, -.55, Z(13.1)], .06, .05, 6, g); wheel(B, O, [0, -.62, Z(13.15)], .22, .14, 0); }
lamp(B, [0, 2.1, Z(14.6)], '#ffffff', 3); lamp(B, [0, -1.2, Z(6)], '#ff3020', 3);
},
pose(F) { const { A, e, dt, hinge } = F, on = e.alive === false ? .3 : e.gnd && !(e.thrN > .05) ? .12 : 1; A.rp = (A.rp === undefined ? on : A.rp) + (on - (A.rp || 0)) * min(1, dt * .8); A.spin = (A.spin + dt * 27 * A.rp) % (TAU * 20); hinge('rot', -A.spin * R2D); hinge('trot', A.spin * 3.7 * R2D); F.blur = A.rp; } };
DEF.iha = { z0: 2.05, yG: .5, discs: [{ p: [0, .03, 1.40], r: .42, ax: 2, n: 2, d: 1 }],
pr: { sA: -.1, sB: 3.7, X: 1.4, yT: .55, yB: -.5, wl: -.16, can: [0, 0], w0: .3, ys: .2, mk: { wing: [2.75, .78, .26], num: [.62, .02, .15] } },
geo(B) {
const z0 = 2.05, Z = q => q - z0, O = B.G.out;
body(B, loft([EL(0, .005, .01, -.01), EL(.05, .05, .055, -.055, 0), EL(.25, .115, .125, -.13, 0), EL(.7, .175, .19, -.185, 0), EL(1.5, .19, .205, -.19, 0), EL(2.6, .175, .185, -.16, .01), EL(3.15, .11, .12, -.08, .02), EL(3.3, .08, .09, -.05, .02)]), { step: [.1, .35], low: [0, .25, .7, 2.6, 3.3], far: [0, .7, 3.3] });
for (const sg of [1, -1]) { const E = LR(sg); surf(B, O, { sg, st: ZS(z0, [[.08, -.04, .85, 2.35, .085, 0], [.55, -.04, 1.75, 1.45, .075, 0], [1.24, -.04, 2.55, .72, .07, 0]]), cuts: [{ a: .45, b: 1.15, te: .80, teb: 'ail' + E }], n: 3 }); surf(B, O, { sg, ax: 1, st: ZS(z0, [[1.27, -.34, 2.72, .46, .05, 0], [1.27, -.04, 2.52, .74, .06, 0], [1.27, .36, 2.88, .44, .05, 0]]), n: 3, cuts: [{ a: 0, b: .28, te: .7, teb: 'rud' + E }] }); lamp(B, [sg * 1.28, .38, Z(3.05)], sg > 0 ? '#18ff50' : '#ff2018', 2, .015);
if (B.lod < 2) { O.cyl([sg * .08, .06, Z(3.18)], [sg * .26, .10, Z(3.18)], .055, .05, 10, { col: '#6a6d6e', m: .6, r: .45 }); for (let i = 0; i < 4; i++) O.cyl([sg * (.13 + i * .035), .075 + i * .008, Z(3.18)], [sg * (.14 + i * .035), .077 + i * .008, Z(3.18)], .072, .072, 10, { col: '#4d5051', m: .6, r: .5 }); O.cyl([sg * .2, .0, Z(3.2)], [sg * .2, -.04, Z(3.42)], .018, .018, 6, { col: '#5d4a3c', m: .6 }); } }
const p = [0, .03, Z(3.45)], b = B.bn('prop'); B.rig.h.prop = { p, d: ZA }; O.rev([0, .03, Z(3.32)], [0, .03, Z(3.7)], [[0, .06], [.10, .055], [.17, .03], [.2, 0]], 10, { bone: b, col: '#2a2d2f' });
if (B.lod < 3) for (const q of [1, -1]) { const R = []; for (let i = 0; i <= 6; i++) { const t = i / 6, r = .03 + t * .39, w = .055 * sin(PI * (.18 + t * .72)), a = lerp(1.0, .3, t); R.push([[q * r, .03 - q * w * cos(a), p[2] - w * sin(a)], [q * r, .03 + .006, p[2]], [q * r, .03 + q * w * cos(a), p[2] + w * sin(a)]]); } O.grid(R, { bone: b, col: '#3a2c20', r: .4, out: [0, 0, 1] }); O.grid(R, { bone: b, col: '#3a2c20', r: .4, out: [0, 0, -1] }); }
if (B.lod < 2) { O.ball([0, -.12, Z(.35)], .05, .05, .06, { col: '#10202a', r: .06 }, 10, 6); O.box([0, .21, Z(1.2)], .01, .10, .06, { col: '#23282b' }); }
},
pose(F) { const { A, hinge, dt } = F; hinge('ailR', -A.r * 18 - A.p * 18); hinge('ailL', A.r * 18 - A.p * 18); hinge('rudR', A.y * 18); hinge('rudL', A.y * 18); A.spin = (A.spin + dt * 97) % TAU; hinge('prop', A.spin * R2D); F.blur = 1; } };
for (const k in LIVN) { const q = LIVN[k]; Object.assign(q, { top: q.t[0], bot: q.b, cols: q.t.slice(1), pat: q.as ? 'duz' : { kirik: 'kirik', dalga: 'bulut', leke: 'bulut' }[q.k] || 'duz', edge: q.f || q.t[1], nose: q.radome, renk: q.fr, acc: q.f || q.fr, rough: q.as ? .75 : 1, metal: 0, }); if (!JETS.LIV[k]) Object.defineProperty(JETS.LIV, k, { value: Object.assign({}, q, { rough: q.as ? .38 : .55, metal: .08, gizli: k !== 'kuzgun' }), enumerable: k === 'kuzgun', configurable: true }); }
for (const id in DEF) { DEF[id].id = id; JETS.reg(id, (type, o) => make(type, o || {})); }
{ const wrap = (n, f) => { const old = JETS[n]; JETS[n] = (t, ...a) => DEF[t] ? f(t, ...a) : old ? old(t, ...a) : null; return old; };
wrap('hook', hookOf); wrap('tris', (t, l) => geoFor(t, l || 0).tris);
{ const oW = JETS.warm; if (oW) JETS.warm = l => { oW(l.filter(t => !DEF[t])); for (const t of l) if (DEF[t]) { geoFor(t, 1); warmTex(t); } }; }
const oL = JETS.liv; if (oL) JETS.liv = t => { const l = oL(t); if (STD[t]) for (const q of l) if (q.id === 'std') { q.ad = 'Fabrika boyası'; q.renk = STD[t].t[0]; } return l; };
const oT = JETS.thumb; JETS.thumb = (t, ...a) => { if (!DEF[t]) return oT(t, ...a); const J = JET[t] || HAVA[t], had = K.DEF[t]; K.DEF[t] = { L: J.len, span: J.span }; try { return oT(t, ...a); } finally { if (had) K.DEF[t] = had; else delete K.DEF[t]; } }; }
{ const old = JETS.make; JETS.make = (t, o) => { const g = old(t, o); if (!g || !o || o.lod !== 'oto' && o.lod !== undefined || o.en === 0) return g; const X = g.userData, up = X.update, J = JET[t] || HAVA[t]; if (!up || !J) return g; const len = max(J.len, J.span);
X.update = (e, dt) => { up(e, dt); let k = 1; const c = typeof V !== 'undefined' && V.cam, p = g.position; if (c && e && e.k && !e.gnd && (e.tas || 0) > 40) { const D = max(1, hypot(p.x - c.position.x, p.y - c.position.y, p.z - c.position.z)), px = len / D * (V.h || 400) / (2 * tan(c.fov * D2R / 2)); if (px < 16) k = hypot(px, 9 * (1 - px * px / 256) * min(1, px / 2.5)) / px; } if (abs(k - g.scale.x) > .004) g.scale.setScalar(k); }; return g; }; }
return { DEF, LIV: LIVN, STD, BADGE, make, places, geoFor, hookOf, pick: pickLiv, asLiv, cache, kit: { Geo, loft, surf, body, tube, canopy, nozzle, gear, painter, mat, U } };
})();