// Kuaför: shared core. Units: 1 = 1 cm, y up, the face looks to +z. Everything else of the shared words lives here too
const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, hypot = Math.hypot, atan2 = Math.atan2, sqrt = Math.sqrt, exp = Math.exp, floor = Math.floor, round = Math.round, pow = Math.pow, sign = Math.sign;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, yumus = (k, dt) => 1 - exp(-k * dt);
/** seeded numbers: const r = rasgele(5); r() 0..1, r.a(min, max), r.i(n), r.g() bell curve, r.sec(list) */
function rasgele(t) { let s = (t * 2654435761 ^ 0x9e3779b9) >>> 0; const f = () => { s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; f.a = (a, b) => a + (b - a) * f(); f.i = n => floor(f() * n); f.g = () => sqrt(-2 * Math.log(1 - f() * .999999)) * cos(TAU * f()); f.sec = L => L[floor(f() * L.length)]; return f; }
/** events: BUS.on(name, f), BUS.emit(name, data) */
const BUS = { L: {}, on(n, f) { (this.L[n] = this.L[n] || []).push(f); return f; }, off(n, f) { const L = this.L[n]; if (L) this.L[n] = L.filter(q => q !== f); }, emit(n, d) { for (const f of this.L[n] || []) try { f(d); } catch (e) { console.error('BUS ' + n, e); } } };
/** view: size, quality 0 phone | 1 middle | 2 strong, seconds */
const V = { w: 1, h: 1, q: 1, t: 0, dpr: 1 };
/** all kinds of work */
const ISLER = { L: {}, ekle(o) { this.L[o.id] = o; }, get(id) { return this.L[id]; }, get liste() { return Object.values(this.L); } };
