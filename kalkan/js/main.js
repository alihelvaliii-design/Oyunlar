'use strict';
const V = { konu: null, renderer: null, scene: null, inScene: null, cam: null, org: { x: 0, y: 0, z: 0 }, view: 'komuta', dt: 0, t: 0, q: 1, /* 1 = Ultra, always beside q 2 */ ultra: 0, /* 1 = its light form */ ulk: 0, px: 1, w: 1, h: 1, shake: 0, fps: 60, olcek: 1, ust: '', film: false, stil: '', odak: { x: 0, y: 0, z: 0, r: 60 } };
const TIME = (() => {
const T = { sec: 1, k: 1, sk: 1, st: 0, ck: 99, ct: 0, hold: 1, txt: '', sus: 0, ger: 1 }, opt = k => typeof UI !== 'undefined' && UI.opt ? UI.opt[k] : undefined;
return {
paused: false, _: T, get k() { return T.k; }, set k(v) { v = clamp(+v || 1, .05, 8); T.sec = v; T.ct = 0; T.txt = ''; T.sus = 7; if (T.st <= 0) T.k = v; BUS.emit('hiz', { k: v }); },
get sec() { return T.sec; }, get ger() { return T.ger; }, get olay() { return T.ct > 0 && T.sec > T.ck ? T.txt : ''; }, get yavas() { return T.st > 0; },
dongu() { this.k = T.sec >= 8 ? 1 : T.sec >= 4 ? 8 : T.sec >= 2 ? 4 : T.sec >= 1 ? 2 : 1; return T.sec; },
dur(k, sec, txt, pr) { if (opt('otoyavas') === false || T.sus > 0 && pr !== 2) return; if (T.ct > 0 && T.ck < k) return; T.ck = k; T.ct = Math.max(T.ct, sec); T.txt = txt || ''; },
/** slow motion of the camera */ slow(k, sec) { if (opt('yavas') === false || typeof REPLAY !== 'undefined' && REPLAY.on) return; /* a film has its own clock */ T.sk = k; T.st = sec; }, bitir() { T.st = 0; },
tik(dt) { if (T.st > 0) T.st -= dt; if (T.ct > 0 && (T.ct -= dt) <= 0) T.txt = ''; if (T.sus > 0) T.sus -= dt; let w = T.sec; if (T.ct > 0) w = Math.min(w, T.ck); if (T.st > 0) w = Math.min(w, T.sk); if (T.hold < 1) w = Math.min(w, T.hold); const d = Math.log(w / T.k); T.k = Math.abs(d) < .012 ? w : T.k * Math.exp(d * (1 - Math.exp(-dt * (d < 0 ? 16 : T.k < 1 ? 2.6 : 4.5)))); },
sifir() { T.sec = T.k = T.hold = 1; T.st = T.ct = T.sus = 0; T.txt = ''; this.paused = false; }
};
})();
const MAIN = (() => {
const H = 1 / 60, { sin, cos, tan, atan, atan2, asin, exp, log, abs, min, max, hypot, sqrt, floor, PI } = Math, V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4;
let mode = 'load', last = 0, acc = 0, off = false, ready = false, busy = false, lost = false, noGL = false, taze = false, nErr = 0, atlama = 0, endR = null, endT = -1, kareN = 0, ortulu = false;
const tick0 = () => new Promise(r => setTimeout(r, 0)), opt = k => UI.opt ? UI.opt[k] : undefined, now = () => performance.now(), nop = () => { };
const ground = (x, z) => max(0, GEO.h(x, z)), flat = () => V.w < V.h, wrapPi = a => { a = (a + PI) % (2 * PI); return a < 0 ? a + PI : a - PI; }, kay = (k, dt) => 1 - exp(-dt * k);
{ const C = THREE.ShaderChunk, k = 'cube_uv_reflection_fragment'; if (C && C[k]) C[k] = C[k].replace(/\b([rvm][01456])\b/g, 'cuv_$1'); }
if (THREE.PMREMGenerator) { const P_ = THREE.PMREMGenerator.prototype, f = P_.dispose; P_.dispose = function () { for (const p of V.renderer.info.programs || []) if (!p._kal && !p._pm && !(MK.p0 && MK.p0.has(p))) { p._pm = 1; p.usedTimes++; } return f.call(this); }; }
const once = {}; function hata(n, x) { if ((once[n] = (once[n] || 0) + 1) < 4) console.error(n, x); }
const PIC = new Map(), POOL = new Map(); let stamp = 0, nPool = 0, nGor = 0, pxK = 1000;
const shot = e => e.k === 'fuze', ucan = e => e.k === 'jet' || e.k === 'heli' || e.k === 'iha', jetTip = t => JET[t] || HAVA[t];
const keyOf = e => shot(e) ? 'f|' + e.type + '|' + (e.of || '') + '|' + (e.ayrik ? 1 : 0) + '|' + e.tr : jetTip(e.type) ? 'j|' + e.type + '|' + (e.liv || '') + '|' + e.tr : '';
function yedekFuze(e) { const F = ONL[e.of || e.type] || TAR[e.of || e.type] || { boy: 4, cap: .3 }, g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(F.cap / 2, F.cap / 2, F.boy, 10).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0xc9ccc6, roughness: .7 }))); return g; }
const makePic = e => shot(e) ? ARAC.fuze(e.type, e) || yedekFuze(e) : ARAC.TIP && ARAC.TIP[e.type] ? ARAC.make(e.type, e, { lod: 'oto' }) : jetTip(e.type) ? JETS.make(e.type, { lod: 'oto', en: 1, tr: e.tr, livery: e.liv, e }) : HEDEF.TIP && HEDEF.TIP[e.type] ? HEDEF.make(e.type, e) : ARAC.make(e.type, e, { lod: 'oto' });
function take(e) {
const k = keyOf(e), p = k && POOL.get(k); let g; if (p && p.length) { g = p.pop(); nPool--; } else { const h = V.h; V.h = .01; /* at birth it stands in the camera: it must not take its finest form */ try { g = makePic(e); } catch (x) { hata('picture ' + e.type, x); } V.h = h; if (!g) g = new THREE.Group(); if (!g.userData) g.userData = {}; g.userData.pk = k; }
PIC.set(e, g); V.scene.add(g); return g;
}
function release(e, g) { PIC.delete(e); V.scene.remove(g); const k = g.userData.pk; if (k && nPool < 90 && !g.userData.tek) { let p = POOL.get(k); if (!p) POOL.set(k, p = []); if (p.length < 16) { p.push(g); nPool++; return; } } if (g.userData.dispose) g.userData.dispose(); }
function flush(all) { for (const [e, g] of [...PIC]) release(e, g); if (all) { for (const p of POOL.values()) for (const g of p) if (g.userData.dispose) g.userData.dispose(); POOL.clear(); nPool = 0; } }
let gizliE = null; /* the thing the camera sits in */ const MINPX = [2.6, 1.7, 1.1];
function pics(dt) {
stamp++; nGor = 0; const L = W.list, lim = MINPX[V.q], ox = V.org.x, oy = V.org.y, oz = V.org.z, isi = V.stil === 'termal'; if (yeniK > 0) { yeniK--; dt = 0; }
for (let i = 0; i < L.length; i++) {
const e = L[i]; if (e.noPic) continue; const on = e.alive || !!e.dus; let g = PIC.get(e); if (!g && !on) continue; const dx = e.x - ox, dy = e.y - oy, dz = e.z - oz, d = sqrt(dx * dx + dy * dy + dz * dz), r = shot(e) ? boyOf(e) * .5 : e.r || 5, gor = on && e !== gizliE && r * 2 * pxK > lim * d;
if (!g) { if (!gor && !(HEDEF.TIP && HEDEF.TIP[e.type])) continue; g = take(e); } g.userData.st = stamp; g.visible = gor; if (!gor) continue; nGor++; g.position.set(dx, dy, dz); g.quaternion.set(e.q[0], e.q[1], e.q[2], e.q[3]);
const u = g.userData.update; if (u) try { u.call(g.userData, e, dt); } catch (x) { hata('update ' + e.type, x); } if (isi && !g.userData.isi && POST.isi) { POST.isi(g, shot(e) || ucan(e) ? 3 : e.k === 'kara' ? 2 : 1); g.userData.isi = 1; }
}
PIC.forEach(sweep);
}
const sweep = (g, e) => { if (g.userData.st !== stamp) { if ((stamp & 7) === 0) release(e, g); else g.visible = false; } };
const boyOf = e => { const F = ONL[e.type] || TAR[e.type] || ONL[e.of] || TAR[e.of]; return F ? F.boy : e.r ? e.r : 4; };
/** a cut: no blur, no slow change of detail, the eye is adapted at once */ let yeniK = 0; const kesme = () => { POST.kes(); yeniK = 3; };
const TM = { sim: 0, world: 0, fx: 0, pics: 0, draw: 0, hud: 0 };
const cal = (ad, m, n) => { if (!m || !m.tick) return; try { m.tick(n); } catch (x) { hata('tick ' + ad, x); } };
function step(n) { W.t += n; if (typeof HEDEF !== 'undefined') cal('HEDEF', HEDEF, n); cal('DUSMAN', DUSMAN, n); cal('TAARRUZ', TAARRUZ, n); cal('RADAR', RADAR, n); cal('SAVUN', SAVUN, n); cal('OPS', OPS, n); try { REPLAY.rec(n); } catch (x) { hata('rec', x); } }
let mk = 0; const SOFT = [], moving = e => e.k !== 'bina' && (e.vx || e.vy || e.vz || e.hiz || e.yol || shot(e));
function mark() { mk++; const L = W.list; for (let i = 0; i < L.length; i++) { const e = L[i]; if (!moving(e)) continue; const p = e._p || (e._p = new Float64Array(14)), q = e.q; p[0] = e.x; p[1] = e.y; p[2] = e.z; p[3] = q[0]; p[4] = q[1]; p[5] = q[2]; p[6] = q[3]; e._k = mk; } }
function soften(a) {
SOFT.length = 0; if (a >= .999) return; const L = W.list; for (let i = 0; i < L.length; i++) {
const e = L[i], p = e._p; if (!p || e._k !== mk) continue; const q = e.q, dx = e.x - p[0], dy = e.y - p[1], dz = e.z - p[2], lim = (abs(e.vx) + abs(e.vy) + abs(e.vz)) * H * 2 + 6; if (dx * dx + dy * dy + dz * dz > lim * lim) continue; // a jump is a jump
p[7] = e.x; p[8] = e.y; p[9] = e.z; p[10] = q[0]; p[11] = q[1]; p[12] = q[2]; p[13] = q[3]; SOFT.push(e); e.x = p[0] + dx * a; e.y = p[1] + dy * a; e.z = p[2] + dz * a;
const s = p[3] * q[0] + p[4] * q[1] + p[5] * q[2] + p[6] * q[3] < 0 ? -1 : 1; for (let j = 0; j < 4; j++) q[j] = p[3 + j] * s * (1 - a) + q[j] * a; Q.norm(q);
}
}
function harden() { for (let i = 0; i < SOFT.length; i++) { const e = SOFT[i], p = e._p, q = e.q; e.x = p[7]; e.y = p[8]; e.z = p[9]; q[0] = p[10]; q[1] = p[11]; q[2] = p[12]; q[3] = p[13]; } SOFT.length = 0; }
function simulate(dt) {
const T = TIME._, w = dt * T.k; acc = min(acc + w, .1 * max(1, T.k)); let n = floor(acc / H + 1e-9), i = 0; const t0 = now(), but = T.k > 1.01 ? 24 : 40; for (; i < n; i++) { if (i === n - 1) mark(); step(H); acc -= H; if ((i & 3) === 3 && now() - t0 > but && !off) { i++; if (i < n) { acc = 0; mk++; } break; } } if (w > 0 && dt > .001) T.ger += (T.k * min(1, (i * H + acc) / max(w, H)) - T.ger) * kay(1.5, dt); TM.sim += (now() - t0 - TM.sim) * .08;
}
const CM = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, ux: 0, uy: 1, uz: 0, fov: 50, near: 1, h: 1.6, od: 0, dof: 0, el: 0, or: 60, blur: 0, tr: true, q: new Q4(), hq: false }, LK = { yaw: 0, pit: 0, hold: 0, tut: false, z: 1 };
const v1 = new V3(), v2 = new V3(), v3 = new V3(), UP = new V3(), O0 = new V3(), m4 = new M4(), qa = new Q4(), qb = new Q4(), XAX = new V3(1, 0, 0), YAX = new V3(0, 1, 0), ZAX = new V3(0, 0, 1);
const bak = (c, x, y, z) => { c.tx = x; c.ty = y; c.tz = z; }, yerlestir = (c, x, y, z) => { c.x = x; c.y = y; c.z = z; };
function gorsun(c, px, py, pz, h) { let g = ground(c.x, c.z) + h; if (c.y < g) c.y = g; for (let i = 1; i < 5; i++) { const u = i / 5, y = lerp(c.y, py, u), k = ground(lerp(c.x, px, u), lerp(c.z, pz, u)) + h * .5; if (y < k) c.y += (k - y) / (1 - u); } }
const fovN = (gen, d, pay) => clamp(2 * atan(gen / (2 * max(1, d) * pay)) * R2D, 1.6, 75), genis = (f, p = 1.28) => flat() ? min(86, 2 * atan(tan(f * D2R / 2) * p) * R2D) : f;
function mkKam(o) { return Object.assign({ x: 0, y: 0, z: 0, d: 900, yaw: .6, pit: .35, who: null, ofx: 0, ofz: 0, py: 0, px: 0, zk: 0, zx: 0, zz: 0, zm: false, ya: 0, pa: 0, fx: 0, fz: 0, fy: 0, fp: 0, lift: 0, ilk: true, U: null, dMin: 30, dMax: 60000, yk: 0, sal: 0 }, o); }
const KAM = mkKam({}), BKAM = mkKam({ d: 58, pit: .17, dMin: 9, dMax: 900 });
const egim = d => {
const a = clamp(log(d / 30) / log(100), 0, 1), b = clamp(log(d / 3000) / log(14), 0, 1);
return .10 + .20 * a * a + .86 * b * b * (3 - 2 * b);
};
function kamPan(k, dx, dy, hizli) { const s = 2 * k.d * tan(V.cam.fov * D2R / 2) / V.h, c = cos(k.yaw), n = sin(k.yaw), f = 1 / clamp(sin(k.pit), .26, 1), rx = -dx * s, rz = -dy * s * f, X = rx * c + rz * n, Z = -rx * n + rz * c; if (hizli) { k.fx += X; k.fz += Z; } else { k.px += X; k.py += Z; } k.who = null; k.U = null; }
function kamLook(k, dx, dy, hizli) { const s = 3.4 / max(420, min(V.w, V.h) * 1.4); if (hizli) { k.fy -= dx * s; k.fp += dy * s * .8; } else { k.ya -= dx * s; k.pa += dy * s * .8; } if (k.U) k.U = null; }
function kamZoom(k, f, sx, sy) { k.zk += log(clamp(f, .2, 5)); k.U = null; k.zm = false; if (sx !== undefined && !k.who) { const p = isin(sx, sy); if (p && hypot(p.x - k.x, p.z - k.z) < k.d * 3) { k.zm = true; k.zx = p.x; k.zz = p.z; } } }
function kamTik(k, dt) {
const a = kay(26, dt), b = kay(3.4, dt); if (k.U) ucTik(k, dt);
{ const x = k.px * a + k.fx * b, z = k.py * a + k.fz * b; k.px -= k.px * a; k.py -= k.py * a; k.fx -= k.fx * b; k.fz -= k.fz * b; if (k.who) { k.ofx += x; k.ofz += z; } else { k.x += x; k.z += z; } }
{ const y = k.ya * a + k.fy * b, p = k.pa * a + k.fp * b; k.ya -= k.ya * a; k.pa -= k.pa * a; k.fy -= k.fy * b; k.fp -= k.fp * b; k.yaw = wrapPi(k.yaw + y); k.pit += p; }
if (abs(k.zk) > 1e-4) { const s = k.zk * kay(13, dt), d0 = k.d, d1 = clamp(d0 * exp(s), k.dMin, k.dMax); k.zk = d1 === d0 && abs(s) > 1e-3 ? 0 : k.zk - s; k.d = d1; k.pit += egim(d1) - egim(d0); if (k.zm) { const g = 1 - d1 / d0; k.x += (k.zx - k.x) * g; k.z += (k.zz - k.z) * g; } }
k.pit = clamp(k.pit, k.d < 250 ? k.yk ? -.30 : -.12 : .05, 1.54); if (k.who) { const w = k.who; if (w.del && !w.dus) { k.who = null; } else { k.x = w.x + k.ofx; k.z = w.z + k.ofz; } } k.x = clamp(k.x, -152000, 152000); k.z = clamp(k.z, -152000, 152000);
const gy = k.who ? k.who.y + (k.who.k === 'bina' ? 4 : 2) : ground(k.x, k.z) + (k.yk ? k.yk * min(1, 45 / k.d) : min(3, k.d * .04)); k.y = k.ilk ? gy : k.y + (gy - k.y) * kay(k.who ? 30 : 7, dt); k.ilk = false;
}
function kamYer(k, c, dt) {
const cp = cos(k.pit), ex = sin(k.yaw + k.sal) * cp, ey = sin(k.pit), ez = cos(k.yaw + k.sal) * cp; c.x = k.x + ex * k.d; c.y = k.y + ey * k.d; c.z = k.z + ez * k.d; const y0 = c.y; gorsun(c, k.x, k.y, k.z, clamp(k.d * .03, 1.5, 60));
if (k.en && k.d < 90) { const t = engelUst(k.en, c.x, c.z, .8) + .6; if (c.y < t) c.y = t; } // over a wall or a net, never inside
const l = c.y - y0; k.lift += (l - k.lift) * (l > k.lift ? kay(14, dt) : kay(2.5, dt)); c.y = max(y0 + k.lift, ground(c.x, c.z) + clamp(k.d * .02, 1.4, 60)); // hills push the camera up softly and let it sink slowly
bak(c, k.x, k.y + k.lift * .25, k.z); const yk = c.y - ground(c.x, c.z); c.fov = genis(48, 1.2); c.near = clamp(min(yk, k.d) * .05, .35, 45); c.or = clamp(k.d * .55, 16, 4000);
}
function ucur(x, z, o = {}, k = KAM) {
if (GIR.on && k === KAM) return; // the first flight of a battle ends where the commander wants to be anyway
const d1 = clamp(o.d || (k.d > 6000 ? 2600 : k.d), k.dMin, k.dMax), L = hypot(x - k.x, z - k.z), D = max(k.d, d1), yuk = max(0, log(L * .85 / D + 1e-9)), T = o.sn !== undefined ? o.sn : clamp(.75 + .28 * log(1 + L / D) + .22 * abs(log(d1 / k.d)), .7, 3); k.who = null; k.px = k.py = k.fx = k.fz = k.zk = k.ya = k.pa = k.fy = k.fp = 0;
const p1 = o.pit !== undefined ? o.pit : k === KAM && abs(log(d1 / k.d)) < .1 ? k.pit : egim(d1); if (T <= 0 || k.ilk) { k.x = x; k.z = z; k.d = d1; k.pit = p1; if (o.yaw !== undefined) k.yaw = o.yaw; k.ilk = true; k.lift = 0; k.U = null; return; }
k.U = { t: 0, T, x0: k.x, z0: k.z, d0: k.d, p0: k.pit, y0: k.yaw, x1: x, z1: z, d1, p1, y1: o.yaw === undefined ? k.yaw : k.yaw + wrapPi(o.yaw - k.yaw), yuk };
}
function ucTik(k, dt) { const u = k.U; u.t += dt; const s = clamp(u.t / u.T, 0, 1), e = s * s * s * (s * (s * 6 - 15) + 10), h = sin(PI * e), dd = exp(lerp(log(u.d0), log(u.d1), e) + u.yuk * h); let g = e; if (u.yuk > .4) g = sstep(.10, .90, s); k.x = lerp(u.x0, u.x1, g); k.z = lerp(u.z0, u.z1, g); k.d = min(dd, k.dMax); k.pit = lerp(u.p0, u.p1, e) + clamp(egim(k.d) - lerp(egim(u.d0), egim(u.d1), e), 0, .5) * h; k.yaw = lerp(u.y0, u.y1, e); if (s >= 1) { k.U = null; k.yaw = wrapPi(k.yaw); } }
const hizi = e => hypot(e.vx, e.vy, e.vz), GUNES = () => V.sunDir || WORLD.sun;
const ENN = 176, ENB = [];
let AGL = null;
function agaclar(X, Z, R, f) {
if (!AGL || !AGL.length) { AGL = []; for (const m of V.scene.children) { const g = m.geometry, a = g && g.attributes, p = a && a.iP, q = a && a.iA, u = m.material && m.material.uniforms; if (p && q && q.itemSize === 2 && p.data && p.data.stride === 6 && u && u.uAn && !AGL.some(o => o.d === p.data)) AGL.push({ m, g, d: p.data, u }); } }
let n = 0; const ex = V.org.x + V.cam.position.x, ez = V.org.z + V.cam.position.z;
for (const o of AGL) { if (!o.m.visible) continue; const b = o.d.array, ax = o.u.uAn.value.x + ex, az = o.u.uAn.value.z + ez, N = min(o.g.instanceCount, b.length / 6); for (let i = 0; i < N; i++) { const q = i * 6, x = b[q] + ax, z = b[q + 2] + az; if (b[q + 3] < 60 && abs(x - X) < R && abs(z - Z) < R) { n++; if (f) f(x, z, b[q + 3]); } } }
return n;
}
function engeller(X, Z, konu) {
const imz = Math.round(X) + '|' + Math.round(Z) + '|' + (konu ? konu.id : '');
for (const b of ENB) if (b.imz === imz && abs(V.t - b.t) < 4) return b;
const E = ENB.length > 2 ? ENB.shift() : { h: new Float32Array(ENN * ENN) }; ENB.push(E); E.imz = imz; E.t = V.t; E.h.fill(-1e9);
const x0 = E.x0 = floor(X) - ENN / 2, z0 = E.z0 = floor(Z) - ENN / 2, h = E.h;
const kutu = (x, z, ax, az, l, w, top) => {
const r = hypot(l, w) + 1; if (x < x0 - r || z < z0 - r || x > x0 + ENN + r || z > z0 + ENN + r) return;
for (let j = max(0, floor(z - r - z0)); j <= min(ENN - 1, floor(z + r - z0)); j++) for (let i = max(0, floor(x - r - x0)); i <= min(ENN - 1, floor(x + r - x0)); i++) {
const dx = i + x0 + .5 - x, dz = j + z0 + .5 - z; if (abs(dx * ax + dz * az) <= l + .3 && abs(dx * az - dz * ax) <= w + .3) { const k = j * ENN + i; if (h[k] < top) h[k] = top; }
}
};
const cizgi = (x, z, a, b, w, top) => { const l = hypot(a - x, b - z) || .01; kutu((x + a) / 2, (z + b) / 2, (a - x) / l, (b - z) / l, l / 2 + w * .5, w, top); };
E.ozne = null;
for (const e of W.list) {
if (e.k !== 'kara' && e.k !== 'bina' || !e.alive || e.menu) continue; const T = ARAC.TIP && ARAC.TIP[e.type], a = (e.hdg || 0) * D2R, l = T ? T.len / 2 : (e.r || 5), w = T ? T.wid / 2 : (e.r || 5), b = T ? boyut(e).h : (e.r || 6) * 1.1;
if (e === konu) { E.ozne = { x: e.x, z: e.z, ax: sin(a), az: -cos(a), l: l + 1, w: w + 1 }; continue; }
kutu(e.x, e.z, sin(a), -cos(a), l, w, ground(e.x, e.z) + b);
}
for (const s of typeof MEVZI !== 'undefined' && MEVZI.sahalar || []) {
if (hypot(s.ox - X, s.oz - Z) > 220) continue; const ox = s.ox, oz = s.oz;
for (const b of s.set || []) for (let i = 1; i < b.P.length; i++) { const p = b.P[i - 1], q = b.P[i], t = max(p[2], q[2]); if (t > .3) cizgi(ox + p[0], oz + p[1], ox + q[0], oz + q[1], max(p[3], q[3]) * .75, ground(ox + p[0], oz + p[1]) + t + .15); }
for (const b of s.torba || []) for (let i = 1; i < b.P.length; i++) { const p = b.P[i - 1], q = b.P[i]; cizgi(ox + p[0], oz + p[1], ox + q[0], oz + q[1], .3, ground(ox + p[0], oz + p[1]) + (b.y || 0) + b.kat * .155 + .1); }
for (const g of s.ag || []) { const [u0, u1, v0, v1] = g.kutu, F = g.F, u = (u0 + u1) / 2, v = (v0 + v1) / 2, x = ox + F.x + F.c * u - F.s * v, z = oz + F.z + F.s * u + F.c * v; let t = 0; for (const d of g.D) t = max(t, d[2]); kutu(x, z, F.c, F.s, (u1 - u0) / 2, (v1 - v0) / 2, ground(x, z) + t + .2); }
for (const p of s.esya || []) { const T = ARAC.TIP && ARAC.TIP[p.ad]; if (!T || T.hgt < .7) continue; const a = p.h * D2R, x = ox + p.x, z = oz + p.z, ince = T.hgt > 4 && T.wid < 2.2; kutu(x, z, sin(a), -cos(a), ince ? .2 : T.len / 2, ince ? .2 : T.wid / 2, ground(x, z) + T.hgt); }
for (const p of s.yer || []) if (p.durus === 'nobet') kutu(ox + p.x, oz + p.z, 1, 0, .2, .2, ground(ox + p.x, oz + p.z) + 1.85);
}
E.agac = agaclar(X, Z, ENN / 2, (x, z, H) => { if (H > 2) kutu(x, z, 1, 0, H * .27, H * .27, ground(x, z) + H); });
return E;
}
function engelUst(E, x, z, r = 0) { let t = -1e9; const i0 = floor(x - E.x0 - r), i1 = floor(x - E.x0 + r), j0 = floor(z - E.z0 - r), j1 = floor(z - E.z0 + r); for (let j = max(0, j0); j <= min(ENN - 1, j1); j++) for (let i = max(0, i0); i <= min(ENN - 1, i1); i++) { const h = E.h[j * ENN + i]; if (h > t) t = h; } return t; }
function engelVar(E, ax, ay, az, bx, by, bz) {
const l = hypot(bx - ax, bz - az), n = Math.ceil(l / .7), O = E.ozne;
for (let i = 1; i < n; i++) { const u = i / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (O) { const dx = x - O.x, dz = z - O.z; if (abs(dx * O.ax + dz * O.az) < O.l && abs(dx * O.az - dz * O.ax) < O.w) return false; } const a = floor(x - E.x0), b = floor(z - E.z0); if (a < 0 || b < 0 || a >= ENN || b >= ENN) continue; if (E.h[b * ENN + a] > ay + (by - ay) * u) return true; }
return false;
}
function ayakYeri(x, y, z, D, h, tercih, o) {
const E = engeller(x, z, o.ram || o.u || null); let bs = -1e9, ba = 0, bh = h; const s = GUNES(), el = (WORLD.env && WORLD.env.el) || 40, off0 = tercih === undefined ? Math.random() * 6.28 : tercih;
for (let i = 0; i < 14; i++) {
const a = off0 + (i & 1 ? 1 : -1) * ((i + 1) >> 1) * .449, X = x + sin(a) * D, Z = z + cos(a) * D, g = ground(X, Z); let c = -abs(i) * (tercih === undefined ? .01 : .12), H_ = h; if (GEO.h(X, Z) < .5) c -= 1.2; c -= clamp(abs(g - y) / D - .12, 0, 1) * 3; for (let j = 1; j < 6; j++) { const u = j / 6, gg = ground(lerp(X, x, u), lerp(Z, z, u)), ly = lerp(g + h, y + 2, u); if (gg > ly - .4) { c -= .8; H_ = max(H_, h + (gg - ly + 1) / (1 - u * .9)); } }
const sx = s ? sin(a) * s.x + cos(a) * s.z : 0; c += el > 12 ? .5 * sx : -.45 * sx; if (GEO.town && GEO.town(X, Z) > .3) c -= 1.1; if (D > 60) for (const u of [.25, .5, .75]) if (GEO.town(lerp(X, x, u), lerp(Z, z, u)) > .14 && (1 - u) * D > 34) c -= .7; /* houses hide what is behind them */ if (GEO.road && D < 200) try { if (GEO.biome(X, Z) === 'orman') c -= 1.6; } catch (e) { }
const L = W.list; for (let j = 0; j < L.length; j++) { const e = L[j]; if (e.k !== 'kara' && e.k !== 'bina') continue; const dx = e.x - X, dz = e.z - Z, q = dx * dx + dz * dz, r = (e.r || 5) + 5; if (q < r * r) c -= 3; else if (q < D * D && D < 200) { const vx = x - X, vz = z - Z, t = (dx * vx + dz * vz) / (D * D); if (t > .05 && t < .8) { const px = dx - vx * t, pz = dz - vz * t; if (px * px + pz * pz < 16) c -= 1.5; } } }
{ // walls, nets and stores: a little higher when that clears the sight, else another side
let en = -1e9, eh = H_; for (const u of [0, 1, 2.2, 3.6]) { const cy = g + H_ + u; let q = -u * .16; if (engelUst(E, X, Z, 1.6) > cy - .7) q -= 4; for (const t of [1, 2.4, 4.5]) if (engelVar(E, X, cy, Z, x, y + t, z)) q -= .8; if (q > en) { en = q; eh = H_ + u; } if (q > -.01 - u * .16) break; }
c += en; H_ = eh;
}
if (c > bs) { bs = c; ba = a; bh = min(H_, h + max(4, D * .35)); }
}
const X = x + sin(ba) * D, Z = z + cos(ba) * D; o.px = X; o.pz = Z; o.py = ground(X, Z) + bh; o.ac = ba; o.puan = bs; if (!o.ayakAt) { o.ayakAt = [x, y, z, D, h, tercih]; o.agac = E.agac; } return o;
}
function agacBak(s, c) {
if (s.agac === -1) return; const [x, y, z, D, h, t] = s.ayakAt; if (D > 170 || s.t > .8) { s.agac = -1; return; } if (hypot(s.px - c.x, s.pz - c.z) > 5) return;
const n = agaclar(x, z, ENN / 2); if (n <= s.agac) return; s.agac = n;
for (let i = ENB.length - 1; i >= 0; i--) if (ENB[i].imz.startsWith(Math.round(x) + '|' + Math.round(z) + '|')) ENB.splice(i, 1); const E = engeller(x, z, s.ram || s.u || null); let kotu = engelUst(E, s.px, s.pz, 1.6) > s.py - .6 ? 1 : 0; for (const q of [1, 2.4, 4.5]) if (engelVar(E, s.px, s.py, s.pz, x, y + q, z)) kotu += .4;
if (kotu > .7) { ayakYeri(x, y, z, D, h, t, s); s.sert = 1; }
}
function sokakYeri(s) {
let Y = null; try { Y = WORLD.sokakYolu ? WORLD.sokakYolu(s.hx, s.hz) : null; } catch (x) { } const g = GUNES(); let b = null, bs = -1e9;
if (Y) for (const p of Y.P) { const d = hypot(p[0] - s.hx, p[1] - s.hz); if (d < 130 || d > 300) continue; const k = -abs(d - 210) / 120 + (g ? ((p[0] - s.hx) * g.x + (p[1] - s.hz) * g.z) / d * .4 : 0) + ((p[0] - s.hx) * s.gx + (p[1] - s.hz) * s.gz) / d * .9; if (k > bs) { bs = k; b = p; } }
if (!b) return false; const d = hypot(b[0] - s.hx, b[1] - s.hz); s.px = b[0]; s.pz = b[1]; s.py = max(ground(b[0], b[1]), s.hy) + 30 + d * .26; s.D = d; return true;
}
function izle(s, c, x, y, z, k, dt) { let dx = x - c.x, dy = y - c.y, dz = z - c.z; const l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; if (s.dx === undefined || s.sert) { s.dx = dx; s.dy = dy; s.dz = dz; s.sert = 0; } else { const er = hypot(dx - s.dx, dy - s.dy, dz - s.dz), a = kay(k * (1 + er * 5) * max(.5, min(3, TIME.k)), dt); s.dx += (dx - s.dx) * a; s.dy += (dy - s.dy) * a; s.dz += (dz - s.dz) * a; } bak(c, c.x + s.dx * l, c.y + s.dy * l, c.z + s.dz * l); return l; }
function yakala(s, c, x, y, z, enc) {
let dx = x - c.x, dy = y - c.y, dz = z - c.z; const l = hypot(dx, dy, dz) || 1, m = hypot(s.dx, s.dy, s.dz) || 1; const a = Math.acos(clamp((dx * s.dx + dy * s.dy + dz * s.dz) / l / m, -1, 1)) * R2D, f = min(enc, a / (flat() ? .40 : .31));
if (c.fov < f) c.fov = s.fov = f;
}
const sfov = (s, f, k, dt) => s.fov = s.fov === undefined ? f : s.fov * exp((log(f) - log(s.fov)) * kay(k, dt));
function anla(s, dt) {
const e = s.e; if (s.film && s.v === undefined && s.ax !== undefined && e && !e.alive && (s.once = (s.once || 0) + dt) < 2.5) { s.x = s.ax; s.y = s.ay; s.z = s.az; s.vx = s.vz = 0; s.vy = 1; return true; } // replay, a moment before the launch: the head waits at the launcher
if (e && !e.del && e.alive) { s.x = e.x; s.y = e.y; s.z = e.z; const v = hizi(e) || 1; if (s.v === undefined) { s.vx = e.vx / v; s.vy = e.vy / v; s.vz = e.vz / v; } else { const a = kay(9 * max(.6, TIME.k), dt); s.vx += (e.vx / v - s.vx) * a; s.vy += (e.vy / v - s.vy) * a; s.vz += (e.vz / v - s.vz) * a; } s.v = v; s.son = 0; return true; } if (s.v === undefined && e) { const v = hizi(e) || 1; s.x = e.x; s.y = e.y; s.z = e.z; s.vx = e.vx / v || 0; s.vy = e.vy / v || 0; s.vz = v > 1 ? e.vz / v : -1; s.v = v; } s.son = (s.son || 0) + dt; return false; }
const yanK = s => { const l = hypot(s.vx, s.vz); if (l > .08) { s.rx = -s.vz / l; s.rz = s.vx / l; } else if (s.rx === undefined) { s.rx = 1; s.rz = 0; } }; // horizontal right of the flight
/** behind the clouds for somebody on the ground */ const bulutUst = y => { const e = WORLD.env; return !!e && e.cloud > .3 && y > e.base + 100; };
/** the missile of a shot from the ground goes up into the clouds: nothing more to see from there */ const buluta = s => bulutUst(s.y) || bulutta(s.x, s.y, s.z) > .35;
/** the lens is inside a cloud */ const bulutta = (x, y, z) => { try { return y > 300 && WORLD.cloudAt ? WORLD.cloudAt(x, y, z) : 0; } catch (e) { return 0; } };
function cikisYeri(s) { const e = s.e, b = boyOf(e); s.x0 = s.ax !== undefined ? s.ax : e.x; s.z0 = s.az !== undefined ? s.az : e.z; s.y0 = max(ground(s.x0, s.z0), s.ay !== undefined ? s.ay : e.y - b); }
function rampaOn(s) {
let b = null, bd = 900; for (const e of W.list) if (e.k === 'kara') { const q = (e.x - s.x0) ** 2 + (e.z - s.z0) ** 2; if (q < bd) { bd = q; b = e; } } s.ram = b; if (!b) return undefined; const a = PI - (b.hdg || 0) * D2R, sa = gunesAz();
return a + (sa !== null ? wrapPi(sa - a) > 0 ? .7 : -.7 : Math.random() < .5 ? .7 : -.7);
}
function yay(s, c, x, y, z, w, dt) {
let dx = x - c.x, dy = y - c.y, dz = z - c.z; const l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; if (s.dx === undefined || s.sert) { s.dx = dx; s.dy = dy; s.dz = dz; s.wx = s.wy = s.wz = 0; s.sert = 0; }
const T = dt * max(.3, min(3, TIME.k)), n = max(1, Math.ceil(T / .016)), h = T / n; for (let i = 0; i < n; i++) { const er = hypot(dx - s.dx, dy - s.dy, dz - s.dz), k = w * (1 + min(3, er * 7)), kk = k * k, d = 1.35 * k; s.wx += ((dx - s.dx) * kk - s.wx * d) * h; s.wy += ((dy - s.dy) * kk - s.wy * d) * h; s.wz += ((dz - s.dz) * kk - s.wz * d) * h; s.dx += s.wx * h; s.dy += s.wy * h; s.dz += s.wz * h; }
const m = hypot(s.dx, s.dy, s.dz) || 1; bak(c, c.x + s.dx / m * l, c.y + s.dy / m * l, c.z + s.dz / m * l); return l;
}
const SAHNE = {
atis: { min: 2.2, sn: s => s.buyuk ? 6.5 : s.soguk ? 5.2 : 4.4, kur(s) { const e = s.e, b = boyOf(e), T = TAR[e.type]; s.buyuk = !!T && T.tur !== 'iha' && T.tur !== 'arh'; s.soguk = ONL[e.type] && ONL[e.type].cikis === 'soguk'; s.x0 = s.ax !== undefined ? s.ax : e.x; s.z0 = s.az !== undefined ? s.az : e.z; s.y0 = max(ground(s.x0, s.z0), s.ay !== undefined ? s.ay : e.y - b); s.D = (s.buyuk ? 32 + b * 4.6 : s.soguk ? 19 + b * 2.8 : 15 + b * 2.6) * (flat() ? 1.15 : 1); ayakYeri(s.x0, s.y0, s.z0, s.D, s.buyuk ? 2.2 : 1.5, rampaOn(s), s); s.f0 = genis(s.buyuk ? 50 : 54, 1.3); },
ciz(s, c, dt) {
const v = anla(s, dt), b = boyOf(s.e); yerlestir(c, s.px, s.py, s.pz); const dx = s.x - s.px, dy = s.y - s.py, dz = s.z - s.pz, d = hypot(dx, dy, dz), up = max(0, s.y - s.y0);
c.fov = sfov(s, clamp(fovN(b * (s.buyuk ? 15 : 13), d, 1), 7, s.f0), 1.8, dt); const yu = hypot(dx, dz) || 1, w = sstep(0, s.D * .5, up), ex = lerp(s.x0, s.x, .25 + .75 * w) - s.px, ez = lerp(s.z0, s.z, .25 + .75 * w) - s.pz, l = hypot(ex, ez) || 1, e0 = atan2(s.y0 + b * .9 + 2.5 - s.py, s.D), em = atan2(dy, yu), yk = clamp((s.vy * cos(em) - sin(em) * (s.vx * dx + s.vz * dz) / yu) * 2.5, -1, 1); // its smoke hangs below it or, when it comes over the camera, above it: the missile stands on the other side
s.yk = s.yk === undefined ? 1 : s.yk + (yk - s.yk) * kay(2.2, dt); const ea = min(1.45, max(e0, em - c.fov * D2R * .20 * s.yk));
izle(s, c, s.px + ex / l * cos(ea) * d, s.py + sin(ea) * d, s.pz + ez / l * cos(ea) * d, s.t < .15 ? 60 : 11, dt); if (s.t > .1) yakala(s, c, s.x, s.y, s.z, s.f0 * 1.1); c.near = .5; c.od = d; c.dof = .45 * sstep(400, 60, d); c.el = .8; c.or = s.D * .8; s.oy = s.y0;
if (!v && s.son > .4 || s.t > 2.4 && v && buluta(s) || s.t > 2.7 && v && s.yk < -.25) s.bit = true;
} },
kademe: { min: 1.8, sn: () => 3, kur(s) { s.yan = Math.random() < .5 ? -1 : 1; }, ciz(s, c, dt) { if (!anla(s, dt) && s.son > .3) s.bit = true; yanK(s); const b = boyOf(s.e), g = s.t * 1.1, D = b * 3.6 * (flat() ? 1.3 : 1); c.x = s.x + s.rx * s.yan * D - s.vx * b * (1.2 + g); c.y = s.y - s.vy * b * (1.2 + g) + b * .7; c.z = s.z + s.rz * s.yan * D - s.vz * b * (1.2 + g); bak(c, s.x - s.vx * b * (.6 + g * .9), s.y - s.vy * b * (.6 + g * .9), s.z - s.vz * b * (.6 + g * .9)); c.fov = genis(46); c.near = .4; c.od = D; c.dof = .35; c.el = .5; c.blur = 1; c.or = 14; } },
takip: { min: 2.4, sn: () => 5, kur(s) { s.yan = Math.random() < .5 ? -1 : 1; s.f = Math.random() * 6; }, ciz(s, c, dt) { if (!anla(s, dt)) { if (s.son > 1.6) s.bit = true; } yanK(s); /* while the motor burns: beside it, else the smoke hides everything */ const mo = s.mo = (s.mo === undefined ? (s.e.yanma > .1 ? 1 : 0) : s.mo + ((s.e.yanma > .1 && !s.son ? 1 : 0) - s.mo) * kay(1.3, dt)), b = boyOf(s.e), yk = (1 - mo) * sstep(.12, .4, s.vy) /* climbing without fire: from the side and a little from above, else the picture is empty sky */, a = s.yan * (lerp(lerp(.42, 1.42, mo), 1.3, yk) + .25 * sin(s.t * .5 + s.f)), D = b * (1.9 + .8 * mo + .25 * sin(s.t * .4)) * (flat() ? 1.35 : 1) + 1.2, ge = s.son ? min(1, s.son) * 40 : 0; c.x = s.x - s.vx * (D * cos(a) + ge) + s.rx * sin(a) * D; c.y = s.y - s.vy * (D * cos(a) + ge) + D * lerp(lerp(.30, .12, mo), .28 + max(0, s.vy) * cos(a), yk); c.z = s.z - s.vz * (D * cos(a) + ge) + s.rz * sin(a) * D; const h = s.e.hedef, il = lerp(lerp(60, b * .1, sstep(0, .8, mo)), b * .15, yk); let tx = s.x + s.vx * il, ty = s.y + s.vy * il, tz = s.z + s.vz * il; if (h && h.alive && !s.son) { const d = dist(s.e, h) || 1, w = sstep(9000, 1500, d) * .6 * (1 - mo) * (1 - yk), k = il / d; tx = lerp(tx, s.x + (h.x - s.x) * k, w); ty = lerp(ty, s.y + (h.y - s.y) * k, w); tz = lerp(tz, s.z + (h.z - s.z) * k, w); } bak(c, tx, ty, tz); c.fov = genis(60 + 6 * (s.e.yanma || 0)); c.near = .3; c.h = 2; c.el = .5 + .5 * (s.e.yanma || 0); c.od = D; c.dof = 0; c.blur = 1; c.or = 12; if (!s.son) gorsun(c, s.x, s.y, s.z, 1.5); } },
gecis: { min: 2, sn: () => 5.5, kur(s) { const e = s.e, v = hizi(e) || 1, T = clamp(260 / v, 1.1, 3), l = hypot(e.vx, e.vz) || 1, y = Math.random() < .5 ? 1 : -1, o = boyOf(e) * 2.2 + 5; s.px = e.x + e.vx * T - e.vz / l * o * y; s.pz = e.z + e.vz * T + e.vx / l * o * y; s.py = max(ground(s.px, s.pz) + 1.8, e.y + e.vy * T - boyOf(e) * .7); }, ciz(s, c, dt) { if (!anla(s, dt) && s.son > .8) s.bit = true; yerlestir(c, s.px, s.py, s.pz); const d = izle(s, c, s.x, s.y, s.z, 16, dt), uzak = (s.x - s.px) * s.vx + (s.y - s.py) * s.vy + (s.z - s.pz) * s.vz; c.fov = sfov(s, clamp(fovN(boyOf(s.e) * 5, d, 1), 5, genis(58)), 5, dt); c.near = .4; c.od = d; c.dof = .5; c.el = .8 + 1.5 * sstep(120, 20, d); c.or = 30; if (uzak > 0 && d > s.v * 1.5 + 80) s.bit = true; } },
dusus: { min: 2.2, sn: () => 5, kur(s) { s.yan = Math.random() < .5 ? -1 : 1; }, ciz(s, c, dt) { if (!anla(s, dt) && s.son > .5) s.bit = true; yanK(s); const b = boyOf(s.e), D = b * 3.1 * (flat() ? 1.3 : 1) + 2, a = .75 + .22 * sin(s.t * .6); c.x = s.x + s.vx * D * cos(a) + s.rx * s.yan * D * sin(a); c.y = s.y + s.vy * D * cos(a) + b * .35; c.z = s.z + s.vz * D * cos(a) + s.rz * s.yan * D * sin(a); const g = ground(c.x, c.z) + 2.5; if (c.y < g) c.y = g; bak(c, s.x - s.vx * b * .8, s.y - s.vy * b * .8, s.z - s.vz * b * .8); c.fov = genis(48); c.near = .3; c.el = .7; c.od = D; c.dof = .3; c.blur = .6; c.or = 14; } },
onle: { min: 3, sn: () => 12, kur(s) { s.yan = 0; }, ciz(s, c, dt) {
const I = s.e, H_ = s.hd || (s.hd = I.hedef); let tca = 9, d = 1e9; const canli = !s.vur && I.alive && !I.del, iki = canli && H_ && H_.alive;
if (iki) {
const rx = H_.x - I.x, ry = H_.y - I.y, rz = H_.z - I.z, vx = H_.vx - I.vx, vy = H_.vy - I.vy, vz = H_.vz - I.vz, vv = vx * vx + vy * vy + vz * vz || 1; d = hypot(rx, ry, rz); tca = clamp(-(rx * vx + ry * vy + rz * vz) / vv, 0, 9);
s.mx = (H_.x + H_.vx * tca + I.x + I.vx * tca) / 2; s.my = (H_.y + H_.vy * tca + I.y + I.vy * tca) / 2; s.mz = (H_.z + H_.vz * tca + I.z + I.vz * tca) / 2; s.son = 0;
if (!s.yan) {
const g = GUNES(), v = hizi(I) || 1; v2.set(I.vz / v, 0, -I.vx / v); if (v2.lengthSq() < .02) v2.set(rz, 0, -rx); if (v2.lengthSq() < .02) v2.set(1, 0, 0); v2.normalize(); // level, across the flight: the horizon lies behind the missile
s.yan = g && v2.x * g.x + v2.z * g.z < 0 ? -1 : 1; s.nx = v2.x * s.yan; s.nz = v2.z * s.yan; s.D = clamp(46 + (boyOf(I) + boyOf(H_)) * 3.2, 62, 170) * (flat() ? 1.25 : 1);
}
} else {
s.son = (s.son || 0) + dt; tca = 0; const w = s.vur; if (w && w.x !== undefined) { const a = kay(9, dt); s.mx = s.mx === undefined ? w.x : lerp(s.mx, w.x, a); s.my = s.my === undefined ? w.y : lerp(s.my, w.y - s.son * 5, a); s.mz = s.mz === undefined ? w.z : lerp(s.mz, w.z, a); }
if (s.mx === undefined) { s.bit = true; s.mx = I.x; s.my = I.y; s.mz = I.z; } if (s.nx === undefined) { s.nx = 1; s.nz = 0; s.D = 120; } if (s.son > (w ? 3.4 : 1)) s.bit = true;
}
const b = boyOf(I), u = iki ? sstep(.085, .015, tca) : 1, D0 = b * 2.5 * (flat() ? 1.4 : 1) + 3, D = lerp(D0, s.D, u) * (1 + .20 * min(3, s.son || 0));
const wu = iki ? u * min(1, D * .27 / (hypot(s.mx - I.x, s.my - I.y, s.mz - I.z) || 1)) : 1 /* never so far ahead that our missile leaves the picture */, px = iki ? lerp(I.x, s.mx, wu) : s.mx, py = iki ? lerp(I.y, s.my, wu) : s.my, pz = iki ? lerp(I.z, s.mz, wu) : s.mz;
const v = hizi(I) || 1, il = iki ? b * .5 * (1 - u) : 0, ge = iki ? D * .34 * (1 - u) : 0, ix = I.vx / v || 0, iy = I.vy / v || 0, iz = I.vz / v || 0; yerlestir(c, px + s.nx * D - ix * ge, py + D * .17 - iy * ge * .4, pz + s.nz * D - iz * ge); const g = ground(c.x, c.z) + 3; if (c.y < g) c.y = g;
bak(c, px + ix * il, py + iy * il, pz + iz * il); c.fov = genis(lerp(52, 46, u)); c.near = .5; c.el = .45 + .5 * (I.yanma || 0) * (1 - u); c.od = D; c.dof = .12; c.or = 16 + 44 * u; c.blur = .8; s.tca = tca;
if (iki && d < 6000) { if (tca < .40 && !s.yv && s.t > .2) { s.yv = 1; TIME.slow(.30, 1.4); } if (tca < .11 && s.yv === 1) { s.yv = 2; TIME.slow(.045, 2.2); } }
if (s.vur && s.yv && s.yv < 3) { s.yv = 3; TIME.slow(.34, 1.8); }
} },
yerden: { min: 3, sn: () => 7, kur(s) { const m = s.m || s.e; if (bulutUst(m.y) && !s.film) s.bit = true; const B = s.B || yakinBat(m.x, m.z); const bx = B ? B.x : m.x, bz = B ? B.z : m.z; s.ax = m.x; s.ay = m.y; s.az = m.z; ayakYeri(bx, ground(bx, bz), bz, 70, 2, atan2(bx - m.x, bz - m.z), s); }, ciz(s, c, dt) { const e = s.e; if (e && e.alive) { s.ax = e.x; s.ay = e.y; s.az = e.z; } yerlestir(c, s.px, s.py, s.pz); const d = izle(s, c, s.ax, s.ay, s.az, 4, dt); c.fov = sfov(s, clamp(fovN(900, d, 1), 9, genis(46)), 1.5, dt); c.near = .5; c.el = .9; c.od = d; c.or = 60; } },
carp: { min: 4, sn: () => 14, kur(s) { const e = s.e, T = TAR[e.type] || {}, X = s.hx !== undefined ? s.hx : e.hedef && e.hedef.alive !== undefined ? e.hedef.x : e.hx, Z = s.hz !== undefined ? s.hz : e.hedef && e.hedef.alive !== undefined ? e.hedef.z : e.hz; s.hx = X === undefined ? e.x : X; s.hz = Z === undefined ? e.z : Z; s.hy = ground(s.hx, s.hz); s.D = clamp((T.r || 40) * 5.5, 170, 460); { const l = hypot(e.vx, e.vz) || 1; s.gx = e.vx / l; s.gz = e.vz / l; } /* it flies towards the camera */ if (GEO.town(s.hx, s.hz) > .12 && sokakYeri(s)) return; ayakYeri(s.hx, s.hy + 4, s.hz, s.D, 9, atan2(e.vx, e.vz) + (Math.random() < .5 ? -.9 : .9), s); }, ciz(s, c, dt) {
const v = anla(s, dt); yerlestir(c, s.px, s.py, s.pz); const d = v ? hypot(s.x - s.hx, s.y - s.hy, s.z - s.hz) : 0, tg = v ? d / max(50, s.v) : 0; /* still above the clouds: the place it will hit */ s.ub = (s.ub === undefined ? (v && bulutUst(s.y) ? 1 : 0) : s.ub + ((v && bulutUst(s.y) ? 1 : 0) - s.ub) * kay(3, dt)); const ka = v ? Math.acos(clamp(((s.x - c.x) * (s.hx - c.x) + (s.y - c.y) * (s.hy - c.y) + (s.z - c.z) * (s.hz - c.z)) / (hypot(s.x - c.x, s.y - c.y, s.z - c.z) || 1) / (hypot(s.hx - c.x, s.hy - c.y, s.hz - c.z) || 1), -1, 1)) : 0, u = max(sstep(1.5, .45, tg), s.ub * .92, sstep(.45, .85, ka)); /* it comes from high above or from behind: the camera keeps the place, the missile falls into the picture */ if (v && tg < .3 && !s.yv) { s.yv = true; TIME.slow(.22, 1.5); } const dy = v ? 0 : min(26, s.son * 9); const dm = hypot(s.x - c.x, s.y - c.y, s.z - c.z) || 1, dh = hypot(s.hx - c.x, s.hy + 7 + dy - c.y, s.hz - c.z) || 1, W1 = (1 - u) * dh / dm; // the head turns from the missile to the place by angle, not by way: else it looks into the empty sky till the end
izle(s, c, c.x + (s.x - c.x) * W1 + (s.hx - c.x) * u, c.y + (s.y - c.y) * W1 + (s.hy + 7 + dy - c.y) * u, c.z + (s.z - c.z) * W1 + (s.hz - c.z) * u, 9, dt); c.fov = sfov(s, lerp(clamp(fovN(boyOf(s.e) * 22, dm, 1), 4, 40), genis(v ? 44 : 50), u), u > .5 ? 5 : 3, dt); c.near = .6; c.el = .8; c.od = s.D; c.dof = .3 * u; c.or = 160; if (!v && s.son > 4.2 + s.D / 340) s.bit = true; } },
genel: { min: 3, sn: () => 8, kur(s) { const B = s.B || yakinBat(KAM.x, KAM.z); s.B = B; if (!B) { s.x = KAM.x; s.z = KAM.z; } else { let n = 0, x = 0, z = 0; for (const u of B.birim || []) { x += u.x; z += u.z; n++; } s.x = n ? x / n : B.x; s.z = n ? z / n : B.z; } s.y = ground(s.x, s.z) + 3; s.a = Math.random() * 6.28; s.w = Math.random() < .5 ? -1 : 1; s.D = 62 + 26 * Math.random();
const E = engeller(s.x, s.z, null); let bs = -1e9, ba = s.a; for (let i = 0; i < 12; i++) { const a0 = s.a + i * .524; let c = -i * .02; for (let j = 0; j < 5; j++) { const a = a0 + s.w * j * .11, D = s.D + j * 3, X = s.x + sin(a) * D, Z = s.z + cos(a) * D, y = ground(X, Z) + 5.5 + j * 3; if (GEO.h(X, Z) < .5) c -= .6; if (GEO.town(X, Z) > .15) c -= 1; if (engelUst(E, X, Z, 3) > y - 1) c -= 1.5; if (engelVar(E, X, y, Z, s.x, s.y + 3, s.z)) c -= .3; try { if (GEO.biome(X, Z) === 'orman') c -= 1; } catch (e) { } } if (c > bs) { bs = c; ba = a0; } } s.a = ba;
}, ciz(s, c, dt) { const a = s.a + s.w * s.t * .055, D = s.D + s.t * 1.6; c.x = s.x + sin(a) * D; c.z = s.z + cos(a) * D; c.y = ground(c.x, c.z) + 5.5 + s.t * 1.5; gorsun(c, s.x, s.y, s.z, 2.4); bak(c, s.x, s.y, s.z); c.fov = genis(38); c.near = .6; c.od = D; c.dof = .45; c.el = .25; c.or = 55; } },
tele: { min: 2.6, sn: s => s.soguk ? 6 : 5, kur(s) {
const e = s.e, b = boyOf(e); s.soguk = ONL[e.type] && ONL[e.type].cikis === 'soguk'; cikisYeri(s); s.D = clamp(150 + b * 26, 210, 470); ayakYeri(s.x0, s.y0, s.z0, s.D, 2.2, rampaOn(s), s); s.f0 = clamp(fovN(b * 5 + 10, s.D, 1), 4.5, 24) * (flat() ? 1.5 : 1); if (s.puan < -1.5) s.bit = true; // no free sight from far away: the near tripod takes it
}, ciz(s, c, dt) {
const v = anla(s, dt), b = boyOf(s.e); yerlestir(c, s.px, s.py, s.pz); const up = max(0, s.y - s.y0), w = sstep(4, 60, up), d = hypot(s.x - c.x, s.y - c.y, s.z - c.z);
yay(s, c, lerp(s.x0, s.x, w), lerp(s.y0 + b * .8, s.y - b * 1.2, w), lerp(s.z0, s.z, w), 5, dt); c.fov = sfov(s, clamp(fovN(b * 9, d, 1), 3.6, s.f0), 1.4, dt); if (w > .3) yakala(s, c, s.x, s.y, s.z, 54); c.near = 1; c.od = d; c.dof = .35; c.el = 1.1; c.or = 90; if (!v && s.son > .4 || s.t > 2.6 && v && buluta(s)) s.bit = true;
} },
ust: { min: 2.2, sn: () => 4.4, kur(s) {
const e = s.e, b = boyOf(e); cikisYeri(s); s.D = 13 + b * 2.2; const a = rampaOn(s) + (Math.random() - .5); s.a = a; s.px = s.x0 + sin(a) * s.D; s.pz = s.z0 + cos(a) * s.D; s.py = max(s.y0, ground(s.px, s.pz)) + 34 + b * 4;
}, ciz(s, c, dt) {
const v = anla(s, dt), g = s.t * 1.6; yerlestir(c, s.px + sin(s.a) * g, s.py + g * .8, s.pz + cos(s.a) * g); const up = max(0, s.y - s.y0), w = sstep(3, 26, up), d = yay(s, c, lerp(s.x0, s.x, w), lerp(s.y0 + 2, s.y, w), lerp(s.z0, s.z, w), 7, dt);
c.fov = sfov(s, clamp(fovN(boyOf(s.e) * 9, d, 1), 14, genis(58)), 2.4, dt); c.near = .5; c.od = d; c.dof = .2; c.el = .55; c.or = 46; c.blur = .5; if (!v && s.son > .4 || s.t > 2.6 && d > 1100 || s.t > 2 && v && buluta(s)) s.bit = true;
} },
bin: { min: 2.4, sn: () => 4.6, kur(s) { s.yan = Math.random() - .5; }, ciz(s, c, dt) {
const v = anla(s, dt); yanK(s); const e = s.e, F = ONL[e.type] || TAR[e.type] || {}, b = boyOf(e), R = (F.cap || .4) / 2; v1.set(s.vx, s.vy, s.vz).normalize(); v2.set(s.rx, 0, s.rz); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); v3.crossVectors(v1, v2); const a = (v3.y < 0 ? -1.571 : 1.571) + s.yan + s.t * .08, ca = cos(a), sa = sin(a), ox = v2.x * ca + v3.x * sa, oy = v2.y * ca + v3.y * sa, oz = v2.z * ca + v3.z * sa;
const u = R + .34 + b * .022, f = b * .30; yerlestir(c, s.x + v1.x * f + ox * u, s.y + v1.y * f + oy * u, s.z + v1.z * f + oz * u); bak(c, s.x - v1.x * b * 2 + ox * (u + b * .26), s.y - v1.y * b * 2 + oy * (u + b * .26), s.z - v1.z * b * 2 + oz * (u + b * .26)); c.ux = ox; c.uy = oy; c.uz = oz; if (s.son) { c.y += s.son * 20; s.bit = s.son > .25; }
c.fov = genis(76, 1.1); c.near = .12; c.h = .3; c.od = 400; c.dof = 0; c.el = .5 + .9 * (e.yanma || 0); c.blur = .8; c.or = 14; if (v && s.t > 1 && bulutta(c.x, c.y, c.z) > .4) s.bit = true;
} },
kurulus: { min: 3, sn: () => 7, kur(s) {
const m = s.m && s.m.r ? s.m : OPS.S && OPS.S.m; if (!m) { s.bit = true; return; } const K = kadraj(m); s.x = m.x; s.z = m.z; s.y = ground(m.x, m.z) + 20; s.a = K.yaw + (Math.random() < .5 ? -.5 : .5); s.D = K.d * .62; s.w = s.a > K.yaw ? -1 : 1; s.h = s.D * .24 + 40;
}, ciz(s, c, dt) { const a = s.a + s.w * s.t * .035, D = s.D * (1 - s.t * .012); c.x = s.x + sin(a) * D; c.z = s.z + cos(a) * D; c.y = max(s.y + s.h, ground(c.x, c.z) + 40); bak(c, s.x, s.y, s.z); c.fov = genis(44, 1.25); c.near = 3; c.el = .12; c.od = D; c.or = 700; } },
ufuk: { min: 2.4, sn: () => 3.8, kur(s) {
const B = s.B || yakinBat(KAM.x, KAM.z), L = B && B.birim ? B.birim.filter(e => e.alive && !(e.hiz > .5)) : [], m = OPS.S && OPS.S.m; if (!L.length || !m) { s.bit = true; return; }
s.u = L.find(e => /ramp|lan|fir/i.test(e.rol || e.gorev || '')) || L.find(e => e.kapak || e.hucre) || L[0]; s.a = dusmanYonu(m); ayakYeri(s.u.x, s.u.y, s.u.z, 19 * (flat() ? 1.3 : 1), 1.7, s.a, s);
}, ciz(s, c, dt) {
const u = s.u, g = s.t * .45, a = s.ac, t = sstep(.2, 3.2, s.t); yerlestir(c, s.px - sin(a) * g + cos(a) * g * .5, s.py + g * .1, s.pz - cos(a) * g - sin(a) * g * .5);
const w = flat() ? 0 : 60 * .26, X = u.x - sin(a) * 60 + cos(a) * w, Z = u.z - cos(a) * 60 - sin(a) * w; /* the launcher stands on the left third, the free sky beside it */ bak(c, X, u.y + lerp(7.5, 10, t), Z); c.fov = genis(lerp(50, 44, t)); c.near = .35; c.od = lerp(hypot(u.x - c.x, u.z - c.z), 46, t); c.dof = .3; c.el = .45; c.or = 26;
} },
yakin: { min: 2.6, sn: () => 5.5, kur(s) { const B = s.B || yakinBat(KAM.x, KAM.z), L = B && B.birim ? B.birim.filter(e => e.alive) : []; s.u = s.u || L[Math.random() * L.length | 0] || (B && B.radarE); if (!s.u) { s.bit = true; s.u = { x: KAM.x, y: KAM.y, z: KAM.z }; } const u = s.u; ayakYeri(u.x, u.y, u.z, 15 + 5 * Math.random(), 1.3, undefined, s); }, ciz(s, c, dt) { const u = s.u, a = s.t * .5; yerlestir(c, s.px + cos(s.ac) * a, s.py + a * .12, s.pz - sin(s.ac) * a); bak(c, u.x, u.y + 3.6, u.z); c.fov = genis(44); c.near = .35; c.od = hypot(u.x - c.x, u.z - c.z); c.dof = .8; c.el = .35; c.or = 18; } }
};
/** pictures that stay at the place of the launch */ const CIKIS = { atis: 1, tele: 1, ust: 1 };
function yakinBat(x, z) { let b = null, bd = 1e12; for (const B of SAVUN.bat || []) { if (B.tr || B.durum === 'yok') continue; const d = (B.x - x) ** 2 + (B.z - z) ** 2; if (d < bd) { bd = d; b = B; } } return b; }
function sahneKur(k, o) {
const s = Object.assign({ k, t: 0, bit: false }, o); try { SAHNE[k].kur(s); s.T = SAHNE[k].sn(s); s.min = SAHNE[k].min; } catch (x) { hata('sahne ' + k, x); return null; }
if (k === 'tele' && s.bit) return sahneKur('atis', o);
if (!s.bit && !s.film && s.e && V.view === 'oto' && !CIKIS[k] && k !== 'carp' && k !== 'yerden' && k !== 'kurulus' && bulutta(s.e.x, s.e.y, s.e.z) > .3) return null; return s.bit ? null : s; }
function sahneCiz(s, c, dt) { c.el = c.dof = c.blur = 0; c.od = 0; c.h = 1.4; if (s.ayakAt) agacBak(s, c); SAHNE[s.k].ciz(s, c, dt); s.t += dt; if (s.t > s.T) s.bit = true; /* no film of grey wool */ if (dt > 0 && s === DIR.s && !s.vur) { s.bl = bulutta(c.x, c.y, c.z) > .3 ? (s.bl || 0) + dt : 0; if (s.bl > .9) s.bit = true; } }
const DIR = { s: null, L: [], son: -99, ins: false, el: 0, girdi: -99, tara: 0, tur: 0, sabit: 0 };
function kararVar(haric) { // haric: this one is already past every help
if (V.t - DIR.girdi < 4) return true; const d = TAARRUZ.dizi; if (d && d.hazir !== undefined && !d.bitti && d.sayim !== 0) return true; /* after the count nothing is left to decide: the launch is film */ const e = SAVUN.elle; if (e && e.on) return true; if (TAARRUZ.elle && TAARRUZ.elle.on) return true; if (UI.sec && !(haric && UI.sec.k === 'iz' && UI.sec.id === haric.id) || UI.ekran && !{ komuta: 1, oyun: 1, konsol: 1 }[UI.ekran]) return true;
const L = RADAR.iz ? RADAR.iz(0) : null; if (L) for (let i = 0; i < L.length; i++) { const z = L[i]; if (z.atis && z.tehdit > 40 && !(z.hedefB && z.hedefB.length) && !(haric && z.e === haric)) return true; } return false;
}
function aday(k, pr, o, txt) { const L = DIR.L; for (const a of L) if (a.k === k && a.o.e === o.e) { a.pr = max(a.pr, pr); a.t = V.t; return; } L.push({ k, pr, o, txt, t: V.t }); if (L.length > 14) L.sort((a, b) => b.pr - a.pr).length = 10; }
const oto = () => V.view === 'oto' && mode === 'fly' && !REPLAY.on;
const izinli = h => mode === 'fly' && !GIR.on && !REPLAY.on && !FT.on && !TIME.paused && opt('yonetmen') !== false && opt('yonetmen') !== 'kapali' && (V.view === 'komuta' || V.view === 'batarya') && V.t - DIR.son > 16 && !kararVar(h);
const ilkIzin = () => mode === 'fly' && !GIR.on && !REPLAY.on && !FT.on && !TIME.paused && opt('yonetmen') !== false && opt('yonetmen') !== 'kapali' && (V.view === 'komuta' || V.view === 'batarya') && (!UI.ekran || UI.ekran === 'komuta') && !(SAVUN.elle && SAVUN.elle.on);
const ilkGece = () => !!(OPS.S && OPS.S.cfg && OPS.S.cfg.sefer === 'ilk' && DIR.ilk !== OPS.S);
function sonraki(s) {
while (s && s.sira && s.sira.length) { const q = s.sira.shift(), e = s.e; if (!e || !e.alive || e.del) return null; const n = sahneKur(q.k, { e, sira: s.sira, pr: 3, ilk: s.ilk }); if (n) { if (q.T) n.T = q.T; return n; } }
return null;
}
let atisTur = 0; const atisCek = () => ['atis', 'tele', 'ust'][atisTur++ % 3];
function dirTik(dt) {
if (mode === 'end' && DIR.s && SON.bek > 0 && !REPLAY.on) { if ((SON.bek -= dt) > 0 && !DIR.s.bit) return; dirBit(); sonBas(); return; }
if (mode !== 'fly' || REPLAY.on || V.kam) { if (DIR.s) dirBit(); if (SON.bek > 0) sonBas(); return; } const L = DIR.L, on = oto(); for (let i = L.length - 1; i >= 0; i--) if (V.t - L[i].t > (L[i].pr > 7 ? .7 : 1.2) || L[i].o.e && L[i].o.e.del && L[i].k !== 'yerden' || CIKIS[L[i].k] && L[i].o.e && L[i].o.e.t > 3) L.splice(i, 1); // (a launch that is over is no launch)
if ((DIR.tara -= dt) < 0) { DIR.tara = .12; tara(); } const s = DIR.s; if (s && TIME.sec > 1 && (DIR.ins || s.k === 'onle' || s.k === 'carp' || CIKIS[s.k])) TIME.dur(1, .3, TIME.olay, 2); /* a film runs at the pace of life */ if (KES.ph) return; let b = null; for (const a of L) if (!b || a.pr > b.pr) b = a;
if (!on) { // inserts
if (DIR.ins) { if (!s || s.bit || (s.t > 1.2 && !s.ilk && kararVar(s.k === 'carp' ? s.e : null))) { const n = s && s.bit && (s.ilk || !kararVar()) ? sonraki(s) : null; if (n) dirKes(n, ''); else dirBit(true); } return; } if (b && b.pr >= 8 && (b.o.ilk ? ilkIzin() : izinli(b.k === 'carp' ? b.o.e : null))) { if (b.o.ilk) DIR.ilk = OPS.S; const n = sahneKur(b.k, b.o); L.length = 0; if (n) { if (b.pr === 8.3) sonSn = V.t; const c = { x: n.px || n.mx || b.o.e && b.o.e.x || V.org.x, z: n.pz || n.mz || b.o.e && b.o.e.z || V.org.z }; kes(() => { DIR.s = n; DIR.ins = true; V.ust = 'film'; BUS.emit('sahne', { on: true, txt: b.txt || '', k: n.k }); }, uzak(c)); } } return; }
if (b && (!s || s.bit || b.pr > s.pr && s.t > (s.pr <= 2 && b.pr >= 6 ? .8 : s.min * .75) && !(s.k === 'onle' && s.tca < 1.6 && !s.son))) { L.splice(L.indexOf(b), 1); const n = sahneKur(b.k, b.o); if (n) { n.pr = b.pr; dirKes(n, b.txt); return; } }
if (!s || s.bit) { const n = sonraki(s) || dolgu(); if (n) dirKes(n, ''); }
}
const uzak = p => hypot(p.x - V.org.x, p.z - V.org.z) > 2500;
function dirKes(n, txt) { const p = { x: n.px !== undefined ? n.px : n.e ? n.e.x : n.x, z: n.pz !== undefined ? n.pz : n.e ? n.e.z : n.z }; kes(() => { DIR.s = n; kesme(); BUS.emit('sahne', { on: true, txt: txt || '', k: n.k }); }, uzak(p)); }
function dirBit(don) { const i = DIR.ins; if (DIR.s) BUS.emit('sahne', { on: false, txt: '' }); DIR.L.length = 0; DIR.son = V.t; const f = () => { DIR.s = null; DIR.ins = false; V.ust = ''; kesme(); }; if (don && i) { TIME.bitir(); kes(f, uzak(KAM)); } else f(); }
let sonSn = -99;
function sonSaniye(e, t) {
const T = TAR[e.type]; if (t > 3.2 || !T || T.tur === 'iha' || V.t - sonSn < 30 || TIME.k > 2.1) return false;
for (const q of W.list) if (q.alive && q.rol === 'onleme' && q.hedef === e) return false;
const z = RADAR.iz ? RADAR.iz(0).find(q => q.e === e) : null; if (z && SAVUN.oner) try { if (SAVUN.oner(z.id).some(q => q.ok)) return false; } catch (x) { hata('oner', x); }
return true;
}
function tara() {
const L = W.list, on = oto(), s = DIR.s; for (let i = 0; i < L.length; i++) {
const e = L[i]; if (!e.alive || !shot(e)) continue; if (e.rol === 'onleme' && e.hedef && e.hedef.alive) { const h = e.hedef, rx = h.x - e.x, ry = h.y - e.y, rz = h.z - e.z, vx = h.vx - e.vx, vy = h.vy - e.vy, vz = h.vz - e.vz, t = -(rx * vx + ry * vy + rz * vz) / (vx * vx + vy * vy + vz * vz || 1), m = hypot(rx + vx * t, ry + vy * t, rz + vz * t); if (t > .9 && t < min(5, 1.6 + TIME.k) && m < 260 && !(s && s.k === 'onle' && s.hd === h)) { const T = TAR[h.type], bal = T && (T.tur === 'balistik' || T.tur === 'hiper'); aday('onle', bal ? 9 : on ? 7.5 : 7, { e, hd: h }, bal ? 'Balistik füze önleniyor' : 'Önleme'); } }
else if (e.rol === 'taarruz' && e.hx !== undefined) { const d = hypot(e.hx - e.x, (e.hy || 0) - e.y, e.hz - e.z), t = d / max(60, hizi(e)); if (t > 1.4 && t < min(6, 2.6 + TIME.k) && !(s && s.k === 'carp' && hypot(s.hx - e.hx, s.hz - e.hz) < 1500)) aday('carp', e.tr === 0 ? 9.2 : sonSaniye(e, t) ? 8.3 : on ? 6 : 5, { e }, e.tr === 0 ? 'Füzen hedefe dalıyor' : 'İsabet geliyor'); }
}
}
function dolgu() {
const L = W.list, F = [], T = []; for (let i = 0; i < L.length; i++) { const e = L[i]; if (!e.alive) continue; if (shot(e) && e.type !== 'govde' && e.type !== 'itici' && e.type !== 'yem') (e.rol === 'taarruz' && e.tr === 1 ? T : F).push(e); else if (ucan(e) && e.tr === 1) T.push(e); }
const n = DIR.tur++, al = A => A[Math.random() * A.length | 0]; if (F.length && n % 3 !== 2) { const e = al(F), q = sahneKur('takip', { e, pr: 2 }); if (q) return q; } if (T.length && n % 2) { const e = al(T), yer = e.y - ground(e.x, e.z), q = sahneKur(yer < 700 && hizi(e) < 420 ? 'gecis' : 'dusus', { e, pr: 2 }); if (q) return q; }
const B = (SAVUN.bat || []).filter(b => !b.tr && b.durum !== 'yok'); if (!B.length) return T.length ? sahneKur('dusus', { e: al(T), pr: 1 }) : sahneKur('genel', { pr: 1 }); return sahneKur(['genel', 'yakin', 'kurulus', 'yakin'][n % 4], { B: al(B), pr: 1 });
}
const KES = { ph: 0, t: 0, f: null, el: null, var: false };
function kesFoto() {
const k = KES, a = V.renderer.domElement, b = document.getElementById('g'), c = k.el, s = min(1, 1600 / max(1, a.width, a.height));
const w = Math.round(a.width * s), h = Math.round(a.height * s); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
const g = c.getContext('2d'); g.globalAlpha = 1; g.fillStyle = '#040706'; g.fillRect(0, 0, w, h); g.drawImage(a, 0, 0, w, h); if (b && b.width) g.drawImage(b, 0, 0, w, h);
k.var = true; c.style.opacity = 1; c.style.display = 'block';
}
function kes(f, uz) { if (off || !uz || !ready) { f(); kesme(); BL.t = 0; return; } if (KES.ph === 1 || KES.ph === 2) { const g = KES.f; KES.f = () => { if (g) g(); f(); }; if (KES.ph === 2) { const h = KES.f; KES.f = null; h(); } return; } KES.f = f; KES.ph = 1; KES.t = 0; KES.var = false; KES.son = KES.bas = now(); KES.kn = KES.k0 = kareN; if (!KES.el) { const d = KES.el = document.createElement('canvas'); d.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;display:none'; const c = document.getElementById('g') || V.renderer.domElement; c.parentNode.insertBefore(d, c.nextSibling); } }
function kesTik(dt) { const k = KES; if (!k.ph) return false; k.t += dt; k.son = now(); k.kn = kareN; let o = 1; if (k.ph === 1) { o = k.var ? 1 : 0; if (k.var || k.t > .4) { k.ph = 2; k.t = 0; k.t1 = now(); const f = k.f; k.f = null; if (f) f(); kesme(); BL.t = 0; } } else if (k.ph === 2) { if (k.t > .06 && (!k.bek && !(k.t < .5 && typeof MEVZI !== 'undefined' && MEVZI.eksik && MEVZI.eksik()) || k.t > 1.2 || now() - k.t1 > 1600)) { k.bek = null; k.ph = 3; k.t = 0; } } else { const q = min(1, k.t / .36); o = 1 - q * q * (3 - 2 * q); if (q >= 1) { k.ph = 0; o = 0; k.el.style.display = 'none'; } } k.el.style.opacity = o.toFixed(3); return k.ph === 1 || k.ph === 2; }
const kesSil = () => { if (KES.ph) { KES.ph = 0; KES.f = null; if (KES.el) { KES.el.style.display = 'none'; KES.el.style.opacity = 0; } } };
const VW = { e: null, B: null, s: null, prev: 'komuta', son: 0, yx: 0, yy: 0, yz: 0, az: 0, el: .1, fov: 46, az1: 0, yer: '' }, ANA = { komuta: 1, batarya: 1, oto: 1, yer: 1 }, VAD = { komuta: 'Komuta', batarya: 'Batarya', elle: 'Nişancı', fuze: 'Füze', tehdit: 'Tehdit', karsilas: 'Karşılaşma', yer: 'Yerden', oto: 'Yönetmen' };
const sonFuze = () => { let b = null; for (const e of W.list) if (e.alive && shot(e) && !e.tr && (e.rol === 'onleme' || e.rol === 'taarruz') && (!b || (e.t0 || 0) >= (b.t0 || 0))) b = e; return b; };
function enTehdit() { let b = null, bs = -1; const L = RADAR.iz ? RADAR.iz(0) : []; for (const z of L || []) if (z.e && z.e.alive && z.e.tr === 1 && z.tehdit > bs) { bs = z.tehdit; b = z.e; } if (b) return b; bs = 1e12; const B = yakinBat(KAM.x, KAM.z), x = B ? B.x : KAM.x, z = B ? B.z : KAM.z; for (const e of W.list) if (e.alive && e.tr === 1 && (shot(e) && e.rol === 'taarruz' || ucan(e))) { const d = hypot(e.x - x, e.z - z); if (d < bs) { bs = d; b = e; } } return b; }
function enYakinOnleme() { let b = null, bt = 60; for (const e of W.list) if (e.alive && e.rol === 'onleme' && !e.tr && e.hedef && e.hedef.alive) { const t = dist(e, e.hedef) / max(200, hizi(e) + hizi(e.hedef)); if (t < bt) { bt = t; b = e; } } return b; }
const HAR = {
fuze: a => a && a.alive ? a : sonFuze(), tehdit: a => a && a.alive ? a : enTehdit(), karsilas: a => a && a.alive && a.rol === 'onleme' ? a : enYakinOnleme()
}, YOK = { fuze: 'Havada füzen yok', tehdit: 'Görünen tehdit yok', karsilas: 'Şu an önleme yok', batarya: 'Batarya yok', elle: 'Önce bir nişancı yerine geç' };
function view(n, arg) {
const old = V.view; if (mode !== 'fly' && mode !== 'end') { if (n) V.view = n; return n; } if (!n) { const S = ['komuta', 'batarya', 'fuze', 'tehdit', 'karsilas', 'yer', 'oto'], i = S.indexOf(old); for (let k = 1; k <= S.length; k++) { const v = S[(i + k) % S.length]; if (HAR[v] ? HAR[v]() : v !== 'batarya' || yakinBat(KAM.x, KAM.z)) { n = v; break; } } }
if (GIR.on) { if (busy || n === 'komuta' && !arg) return n; /* the interface calls the view it starts with: the first flight ends there anyway */ girisBit(); } let git = null, yer_ = null; const say = t => { if (UI.note) UI.note(t, 'bilgi'); return false; };
if (n === 'komuta') { git = () => { if (arg && arg.x !== undefined) { if (arg.alive !== undefined && arg.k) { KAM.who = arg; KAM.ofx = KAM.ofz = 0; if (KAM.d > 4000) KAM.d = 700; } else ucur(arg.x, arg.z, Object.assign({ sn: old === 'komuta' ? undefined : 0 }, arg)); } }; yer_ = old === 'komuta' ? null : arg && arg.x !== undefined ? arg : KAM; }
else if (n === 'batarya') { const B = arg || VW.B && VW.B.durum !== 'yok' && VW.B || yakinBat(KAM.x, KAM.z); if (!B) return say(YOK[n]); const ayni = VW.B === B && old === 'batarya'; git = () => { if (!ayni) batKam(B); }; yer_ = B; }
else if (n === 'elle') { const e = SAVUN.elle; if (!(e && e.on) && arg && e && e.ac) { const r = e.ac(arg); if (r !== true) return say(typeof r === 'string' ? r : YOK[n]); } if (!(e && e.on)) return say(YOK[n]); git = nop; yer_ = e.on; }
else if (HAR[n]) { const e = HAR[n](arg); if (!e) return say(YOK[n]); const k = n === 'fuze' ? 'takip' : n === 'tehdit' ? 'kovala' : 'onle'; git = () => { VW.e = e; VW.s = sahneKur(k === 'kovala' || k === 'onle' && bulusma(e) > 3.4 ? 'takip' : k, { e }); if (VW.s) VW.s.T = 1e9; VW.son = 0; LK.yaw = LK.pit = 0; LK.z = 1; }; yer_ = e; }
else if (n === 'yer') { git = () => yerKur(arg); yer_ = typeof arg === 'string' ? YER[arg] : arg && arg.x !== undefined ? arg : KAM; }
else if (n === 'oto') { git = nop; }
else return false;
if (ANA[old] && old !== n) VW.prev = old; if (DIR.s) dirBit(); const uz = yer_ && hypot(yer_.x - V.org.x, yer_.z - V.org.z) > 2500 && !(n === 'komuta' && old === 'komuta'), yumusak = !uz && !{ elle: 1, fuze: 1, karsilas: 1, oto: 1 }[n] && !{ elle: 1, oto: 1 }[old] && n !== old && !off;
const yap = () => { git(); V.view = n; if (yumusak) { BL.t = BL.T = .8; BL.x = V.org.x; BL.y = V.org.y; BL.z = V.org.z; BL.q.copy(V.cam.quaternion); BL.fov = V.cam.fov; } BUS.emit('view', n); }; if (n === 'komuta' && old === 'komuta') { git(); return n; } if (uz) kes(yap, true); /* the old view goes on until it is dark */ else { yap(); if (!yumusak) kesme(); } return n;
}
const gunesAz = () => { const s = GUNES(); return s && hypot(s.x, s.z) > .01 ? atan2(s.x, s.z) : null; };
const gunesEl = () => (WORLD.env && WORLD.env.el !== undefined ? WORLD.env.el : 40);
function boyut(e) {
const T = e && ARAC.TIP && ARAC.TIP[e.type] || {}, d = T.d || {}, L = T.len || 6, W_ = T.wid || 2.5;
return { h: max(T.hgt || 3, e && (e.kur === undefined || e.kur > .5) && d.vitH || 0), l: L, w: L * .6 + W_ };
}
function batKam(B) {
VW.B = B; const k = BKAM; k.yol = 0; k.who = k.U = null; k.px = k.py = k.fx = k.fz = k.zk = k.ya = k.pa = k.fy = k.fp = 0;
const L = (B.birim || []).filter(e => e.alive), R = (B.rampa || []).map(r => r.e).filter(e => e && e.alive);
const e = B.k === 'kara' && B.type ? B : R[0] || B.radarE || L[0] || { x: B.x, z: B.z, hdg: B.hdg || 0 }, b = boyut(e), on = PI - (e.hdg || 0) * D2R, sa = gunesAz(), el = gunesEl();
let fh = 1, fw = 1; try { const g = UI.layout(V.w, V.h).gorus; if (g && g.w > 60 && g.h > 60) { fh = clamp(g.h / V.h, .5, 1); fw = clamp(g.w / V.w, .5, 1); } } catch (x) { }
const tv = tan(genis(40, 1.3) * D2R / 2), th = tv * V.w / V.h, dik = flat();
const uz = q => clamp(max(b.h / (2 * tv * .62 * sqrt(fh)), (b.l * abs(sin(q)) + 3 * abs(cos(q)) + 1) / (2 * th * (dik ? .88 : .68) * sqrt(fw))) + max(0, -cos(q)) * b.l * .4, 11, 60); let D = 20, Db = 20;
const gy = ground(e.x, e.z), E = engeller(e.x, e.z, e.k ? e : null), hs = (e.hdg || 0) * D2R, ex_ = sin(hs), ez_ = -cos(hs); let bs = -1e9, yaw = on, kay_ = 0, KH = 1.55;
const NK = [[.40, 1.0, 1], [.40, 2.0, 1], [.12, 1.0, .8], [0, 2.0, .8], [-.22, 1.1, 1], [-.42, 1.2, .8], [-.42, 2.4, .9], [-.36, b.h * .9, 1]], NT = 7.3;
for (let i = 0; i < 26; i++) {
const q = (i & 1 ? -1 : 1) * (i < 20 ? .24 + (i >> 1) * .15 : 1.8 + (i - 20 >> 1) * .45); D = uz(q); const a = on + q;
for (const dk of [1, .84, 1.18]) {
const DD = clamp(D * dk, 10.5, 62), cx = e.x + sin(a) * DD, cz = e.z + cos(a) * DD, g = ground(cx, cz); let s = -abs(abs(q) - (dik ? .42 : .66)) * (dik ? 1 : .75) - (dk > 1 ? .22 : dk < 1 ? .30 : 0), yn_ = 0;
if (GEO.h(cx, cz) < .6) s -= 3; s -= clamp(abs(g - gy) / DD - .10, 0, 1) * 5; if (GEO.road(cx, cz) < 6) s -= .25;
for (let j = 1; j < 5; j++) { const u = j / 5; if (ground(lerp(cx, e.x, u), lerp(cz, e.z, u)) > lerp(g + 1.6, gy + 1.6, u)) s -= .6; }
if (sa !== null) { const f = abs(wrapPi(a - sa)); s += (el < 18 ? .85 : 1.1) * (1 - abs(f - (el < 18 ? .95 : .8)) / 1.6); }
for (const o of L) { if (o === e) continue; const X = o.x - cx, Z = o.z - cz, il = -(X * sin(a) + Z * cos(a)), yn = X * cos(a) - Z * sin(a); if (il > DD * 1.1 && il < 300 && abs(yn) < il * th * 1.1) { const t = yn / il; if (abs(t) > .10) { s += .16; yn_ += t > 0 ? 1 : -1; } else s += .05; } }
if (s < bs) continue; // it can only get worse from here
for (const h of [1.55, 2.3, 3.4, 4.8]) {
let p = s - (h - 1.55) * .13, gz = 0; const cy = g + h, sx = cos(a), sz = -sin(a), yo = -(yn_ < 0 ? -1 : 1) * DD * th * (dik ? 0 : .27), px = cx + sx * -yo, pz = cz + sz * -yo; // where the camera really ends when the launcher moves to one side
if (engelUst(E, px, pz, 2.2) > cy - .5) p -= 4; else for (const t of [-.09, .09]) if (engelUst(E, px + sx * t * DD, pz + sz * t * DD, 1) > cy - .3) p -= 1.5;
for (const n of NK) if (engelVar(E, px, cy, pz, e.x + ex_ * n[0] * b.l, gy + n[1], e.z + ez_ * n[0] * b.l)) gz += n[2];
p -= gz / NT * 3.2;
p -= sstep(dik ? .42 : .56, dik ? .20 : .28, abs(wrapPi(atan2(px - e.x, pz - e.z) - on))) * 1.1; // from straight ahead its own cab hides the launcher
for (const r of [3, 5.5, 8.5]) for (const t of [-.9, -.5, -.1, .3, .7]) { const X = px - sin(a) * r + sx * t * th * r, Z = pz - cos(a) * r + sz * t * th * r, o = engelUst(E, X, Z, .5); if (o > cy - r * tv * .8) p -= o > cy ? .16 : .09; } // nothing big right before the lens
if (p > bs) { bs = p; yaw = a; kay_ = yn_; Db = DD; KH = h; k.kn = [+q.toFixed(2), +DD.toFixed(1), h, +(gz / NT).toFixed(2), +p.toFixed(2)]; }
}
}
}
D = Db; const ky = (kay_ < 0 ? -1 : 1) * D * th * (dik ? 0 : .27); k.x = e.x + cos(yaw) * ky; k.z = e.z - sin(yaw) * ky; k.yk = b.h * .5; k.d = D; k.yaw = wrapPi(yaw); k.e = e; k.en = E;
const cx = k.x + sin(yaw) * D, cz = k.z + cos(yaw) * D; k.pit = clamp(asin(clamp((ground(cx, cz) + KH - ground(k.x, k.z) - k.yk) / D, -.9, .9)), -.30, .5); k.ilk = true; k.lift = 0; k.t = 0;
}
function batSal(k, c, dt) {
k.t = (k.t || 0) + dt; const s = document.documentElement.classList.contains('sakin') ? 0 : 1; k.sal = s * .085 * sin(k.t * .13) * min(1, k.t * .4);
const e = k.e, q = sstep(120, 40, k.d); c.fov = genis(lerp(46, 40, q), 1.3); c.el = .30 * s; c.near = clamp(k.d * .03, .3, 2); c.or = clamp(k.d * 1.5, 30, 400);
c.od = e ? max(4, hypot(e.x - c.x, (e.y === undefined ? ground(e.x, e.z) : e.y) + 2 - c.y, e.z - c.z)) : k.d; c.dof = .42 * q;
}
function yerKur(a) {
let y = typeof a === 'string' ? YER[a] : a && a.x !== undefined ? a : null; if (!y) { let bd = 1e12; for (const k in YER) { const q = YER[k]; if (q.u !== 'vatan' || q.k !== 'sehir' && q.k !== 'us' && q.k !== 'liman') continue; const d = hypot(q.x - KAM.x, q.z - KAM.z); if (d < bd) { bd = d; y = q; } } if (!y || bd > 40000) y = { x: KAM.x, z: KAM.z }; }
VW.yer = y.ad || ''; let bx = y.x, bz = y.z, bh = -1e9; for (let i = 0; i < 40; i++) { const r = min(y.r || 400, 1500) * sqrt(y.k === 'sehir' ? .35 + .65 * i / 40 : i / 40), t = i * 2.4, X = y.x + sin(t) * r, Z = y.z + cos(t) * r, h = ground(X, Z) - r * .01; if (h > bh) { bh = h; bx = X; bz = Z; } } VW.yx = bx; VW.yz = bz; VW.yy = ground(bx, bz) + (y.k === 'sehir' ? 62 : y.k ? 18 : 6); const e = enTehdit(), S = OPS.S && OPS.S.m; VW.az1 = VW.az = e ? atan2(e.x - bx, -(e.z - bz)) : S && hypot(S.x - bx, S.z - bz) > 800 ? atan2(S.x - bx, -(S.z - bz)) : .7; VW.el = .09; VW.fov = 50; LK.yaw = LK.pit = 0; LK.z = 1; LK.hold = 0;
}
function yerCam(c, dt) {
yerlestir(c, VW.yx, VW.yy, VW.yz); if (!LK.tut) { if (LK.hold > 0) LK.hold -= dt; else { const e = enTehdit(); if (e) { const d = hypot(e.x - c.x, e.z - c.z), a = atan2(e.x - c.x, -(e.z - c.z)), el = atan2(e.y - c.y, d); VW.az += wrapPi(a - VW.az) * kay(1.1, dt); VW.el += (clamp(el, .02, 1.3) - VW.el) * kay(1.1, dt); } } }
c.hq = false; const az = VW.az, el = VW.el; bak(c, c.x + sin(az) * cos(el) * 1000, c.y + sin(el) * 1000, c.z - cos(az) * cos(el) * 1000); c.fov = clamp(genis(52) / LK.z, 5, 86); c.near = .8; c.el = .35 * sqrt(LK.z); c.or = 90;
}
function elleCam(c, dt) {
const e = SAVUN.elle && SAVUN.elle.on; if (!e) { view(VW.prev); return kamCam(c, dt); } yerlestir(c, e.x, e.y, e.z); const a = e.az * D2R, l = e.el * D2R; bak(c, c.x + sin(a) * cos(l) * 1000, c.y + sin(l) * 1000, c.z - cos(a) * cos(l) * 1000); c.fov = clamp(genis(56) / max(.5, e.zoom || 1), .8, 90); c.near = .25; c.h = .5; c.or = 40; c.el = e.tip === 'omuz' ? .7 : .12; gizliE = e.e || null; if (e.ates) VR.el = max(VR.el, e.tip === 'top' ? .5 : 0);
c.stil = e.stil !== undefined ? e.stil : e.tip === 'lazer' ? 'termal' : (WORLD.env && WORLD.env.night || 0) > .45 ? e.tip === 'top' ? 'termal' : 'gece' : '';
}
function bulusma(e) { const h = e && e.alive && e.hedef; if (!h || !h.alive) return 99; const rx = h.x - e.x, ry = h.y - e.y, rz = h.z - e.z, vx = h.vx - e.vx, vy = h.vy - e.vy, vz = h.vz - e.vz, t = -(rx * vx + ry * vy + rz * vz) / (vx * vx + vy * vy + vz * vz || 1); return t < 0 ? 99 : t; }
function eCam(c, dt) {
const s = VW.s, g = TAARRUZ.elle && TAARRUZ.elle.on; if (!s || !VW.e) { view(VW.prev); return kamCam(c, dt); } if (V.view === 'fuze' && g && g.e === VW.e && VW.e.alive) return arayiciCam(c, g, dt);
if (V.view === 'tehdit') { anla(s, dt); yanK(s); const b = boyOf(s.e) + (ucan(s.e) ? 8 : 0), D = (b * 3.1 + 3) * LK.z * (flat() ? 1.3 : 1), a = PI * .80 + LK.yaw + .10 * sin(s.t * .35), p = .20 + LK.pit + .05 * sin(s.t * .5), cp = cos(p); const fx = s.vx * cos(a) + s.rx * sin(a), fy = s.vy * cos(a) * .6, fz = s.vz * cos(a) + s.rz * sin(a); c.x = s.x + fx * cp * D; c.y = s.y + fy * D + sin(p) * D; c.z = s.z + fz * cp * D; if (!s.son) gorsun(c, s.x, s.y, s.z, 1.8); bak(c, s.x + s.vx * b * .4, s.y + s.vy * b * .4, s.z + s.vz * b * .4); c.fov = genis(52); c.near = .3; c.el = .4; c.blur = .7; c.or = 14; s.t += dt; }
else { if (V.view === 'karsilas' && s.k === 'takip' && !KES.ph && bulusma(VW.e) < 2.6) { const n = sahneKur('onle', { e: VW.e, hd: VW.e.hedef }); if (n) { n.T = 1e9; VW.s = n; kesme(); return eCam(c, dt); } } sahneCiz(s, c, dt); if (V.view === 'fuze') { const dx = c.x - s.x, dy = c.y - s.y, dz = c.z - s.z; if (LK.yaw || LK.pit || LK.z !== 1) { v1.set(dx, dy, dz).applyAxisAngle(YAX, LK.yaw).multiplyScalar(LK.z); v2.set(-v1.z, 0, v1.x).normalize(); v1.applyAxisAngle(v2, LK.pit); c.x = s.x + v1.x; c.y = max(s.y + v1.y, ground(s.x + v1.x, s.z + v1.z) + 1.5); c.z = s.z + v1.z; const w = clamp((abs(LK.yaw) + abs(LK.pit)) * 1.6, 0, 1); bak(c, lerp(c.tx, s.x, w), lerp(c.ty, s.y, w), lerp(c.tz, s.z, w)); } } }
if (!LK.tut) { if (LK.hold > 0) LK.hold -= dt; else { const k = kay(2.2, dt); LK.yaw -= LK.yaw * k; LK.pit -= LK.pit * k; } } const bitti = V.view === 'karsilas' && s.k === 'onle' ? s.bit : !VW.e.alive; if (bitti) { VW.son += dt; if (VW.son > (V.view === 'karsilas' ? .2 : 2.4) && !KES.ph) view(VW.prev); }
}
function arayiciCam(c, g, dt) { const e = g.e, v = hizi(e) || 1, b = boyOf(e); c.x = e.x + e.vx / v * b * .5; c.y = max(e.y + e.vy / v * b * .5, ground(e.x, e.z) + 1); c.z = e.z + e.vz / v * b * .5; const u = e.hx !== undefined ? 1 : 0; let dx = e.vx / v, dy = e.vy / v, dz = e.vz / v; if (u) { const hx = e.hx - c.x, hy = (e.hy || 0) - c.y, hz = e.hz - c.z, l = hypot(hx, hy, hz) || 1; if (l > 30) { dx = hx / l; dy = hy / l; dz = hz / l; } } const s = VW.s; if (s.gx === undefined || abs(dx - s.gx) > 1) { s.gx = dx; s.gy = dy; s.gz = dz; } const k = kay(6, dt); s.gx += (dx - s.gx) * k; s.gy += (dy - s.gy) * k; s.gz += (dz - s.gz) * k; bak(c, c.x + s.gx * 500, c.y + s.gy * 500, c.z + s.gz * 500); c.fov = g.fov || genis(24); c.near = .3; c.h = .8; c.el = .5; c.stil = 'termal'; c.or = 60; gizliE = e; s.x = e.x; s.y = e.y; s.z = e.z; s.son = 0; }
const TOZ = []; let tzx = 0, tzy = 0, tzz = 0;
BUS.on('ates', d => { const e = d && d.e; if (!e || !(e.y - ground(e.x, e.z) < 40)) return; const F = ONL[e.type] || {}; TOZ.push({ x: e.x, z: e.z, t: W.t, g: clamp((F.boy || 4.5) / 5.5, .35, 1.25) }); if (TOZ.length > 10) TOZ.shift(); });
function tozdanKac(k, c, dt) {
let X = 0, Y = 0, Z = 0; const R_ = WORLD.env && WORLD.env.wind || [0, 0], bk = k === BKAM ? .72 : 1; // beside a launcher it stays nearer: the machine must fill the picture
if (k.d < 900) for (let i = TOZ.length - 1; i >= 0; i--) {
const q = TOZ[i], t = W.t - q.t; if (t > 13 || t < 0) { TOZ.splice(i, 1); continue; } const s = q.g * sstep(13, 8, t), R = (16 + 30 * (1 - exp(-t / 1.1)) + 1.4 * t) * s, H = (14 + 12 * (1 - exp(-t / 2))) * s, x = q.x + (R_[0] || 0) * t * .8, z = q.z + (R_[1] || 0) * t * .8;
let dx = c.x - x, dz = c.z - z; const l = hypot(dx, dz), yk = c.y - ground(c.x, c.z), n = 1 - sstep(R * .75, R * 1.45, l); if (n <= 0 || yk > H * 2.4) continue; if (l < 1) { dx = sin(k.yaw); dz = cos(k.yaw); } else { dx /= l; dz /= l; }
const it = n * max(0, R * 1.25 - l) * bk; if (it * it > X * X + Z * Z) { X = dx * it; Z = dz * it; } Y = max(Y, n * max(0, H * 1.15 - yk) * bk);
}
const a = kay(abs(X) + abs(Y) + abs(Z) > abs(tzx) + abs(tzy) + abs(tzz) ? 2.6 : .7, dt); tzx += (X - tzx) * a; tzy += (Y - tzy) * a; tzz += (Z - tzz) * a; if (abs(tzx) + abs(tzy) + abs(tzz) < .05) return; c.x += tzx; c.z += tzz; c.y = max(c.y + tzy, ground(c.x, c.z) + 2);
}
function kamCam(c, dt) { const k = V.view === 'batarya' ? BKAM : KAM; kamTik(k, dt); kamYer(k, c, dt); if (k === BKAM) { const B = VW.B; if (!B || B.durum === 'yok' && !k.U) { VW.B = null; view('komuta'); } else if (B.durum === 'yol' && B.birim && B.birim[0]) { k.x += (B.birim[0].x - k.x) * kay(2, dt); k.z += (B.birim[0].z - k.z) * kay(2, dt); k.yol = 2.5; k.en = null; k.sal *= .9; }
else if (k.yol > 0 && (k.yol -= dt) <= 0) { batKam(B); BL.t = BL.T = 1.6; BL.x = V.org.x; BL.y = V.org.y; BL.z = V.org.z; BL.q.copy(V.cam.quaternion); BL.fov = V.cam.fov; kamTik(k, dt); kamYer(k, c, dt); } // new place, new walls: the camera looks for its place again
tozdanKac(k, c, dt); batSal(k, c, dt); } else tozdanKac(k, c, dt); }
const PAY = { sehir: .52, us: .62, liman: .85, rafineri: .62, santral: .82, baraj: 1.4, kopru: .85, komuta: .9, depo: .75, radar: 1.6 };
function kadraj(m) {
const d = clamp((m.r || 900) * (PAY[m.k] || 1.5), m.k === 'radar' ? 420 : m.k === 'kopru' ? 330 : 620, 3400) * (flat() ? 1.35 : 1), y0 = dusmanYonu(m), sa = gunesAz(), el = gunesEl(), gy = ground(m.x, m.z), pit = egim(d) - (flat() ? .03 : .065) /* the horizon stands clear of the panels at the top */ + (m.k === 'kopru' ? .13 : 0) /* down on the deck and the river */, D = d * cos(pit), hy = gy + d * sin(pit);
let yaw = y0, bs = -1e9;
const eks = m.hdg !== undefined && (m.k === 'us' || m.k === 'kopru') ? m.hdg * D2R : null, N = eks === null ? 4 : m.k === 'kopru' ? 14 : 7;
for (let i = -N; i <= N; i++) {
const a = y0 + i * .21, sx = sin(a), sz = cos(a), cx = m.x + sx * D, cz = m.z + sz * D; let s = -abs(i) * (N > 4 ? .06 : .11), dag = -1, su = 0, n = 0;
for (let k = 1; k < 8; k++) { const u = k / 8; if (ground(lerp(cx, m.x, u), lerp(cz, m.z, u)) > lerp(hy, gy + 20, u) - 25) s -= .5; }
for (const R of [1500, 3500, 7000, 12000, 20000]) for (const q of [-.4, 0, .4]) { const h = GEO.h(m.x - sin(a + q) * R, m.z - cos(a + q) * R); n++; if (h < 1) su++; if (R > 5000) dag = max(dag, (h - gy) / R); }
if (m.k === 'kopru') for (const u of [.35, .6, .8, 1]) if (GEO.town(lerp(m.x, cx, u), lerp(m.z, cz, u)) > .12) s -= .22; // no block of flats before the bridge
if (eks !== null) { const f = Math.asin(abs(sin(a + eks))); s += m.k === 'us' ? .9 * (1 - abs(f - .55)) : 1.4 * (1 - abs(f - 1.05)); } // angle between the look and the axis
s += clamp(dag * 3, -.1, .45); su /= n; s += su > .08 && su < .75 ? .3 : su > .9 ? -.4 : 0; // hills at the horizon, a coast in the picture
if (sa !== null) { const f = abs(wrapPi(a - sa)); s += el < 18 ? .5 * (1 - abs(f - 1.25) / 1.9) : .3 * (1 - abs(f - .9) / 2.2); }
for (const B of SAVUN.bat || []) { if (B.tr) continue; const X = B.x - cx, Z = B.z - cz, il = -(X * sx + Z * sz), yn = X * sz - Z * sx; if (il > d * .3 && abs(yn) < il * (flat() ? .28 : .62)) s += .13; }
if (s > bs) { bs = s; yaw = a; }
}
return { x: m.x, z: m.z, d, yaw: wrapPi(yaw), pit };
}
const GIR = { on: false, bek: false, t: 0, T: 7.6, el: null, a0: 0, r0: 0, y0: 0, tx: 0, ty: 0, tz: 0 };
function girisKur(m) {
const K = KAM, sa = gunesAz(), g = GIR, tw = m.k === 'sehir', gy = ground(m.x, m.z); let s = 1;
if (sa !== null) s = abs(wrapPi(K.yaw + 1.3 - sa)) > abs(wrapPi(K.yaw - 1.3 - sa)) ? 1 : -1; if (gunesEl() > 25) s = -s; // a low sun stands in the first picture, a high one lights it
g.a0 = K.yaw + s * 1.35; g.r0 = clamp((m.r || 900) * (tw ? .22 : .55), 420, 1300); const X = m.x + sin(g.a0) * g.r0, Z = m.z + cos(g.a0) * g.r0; g.y0 = ground(X, Z) + (tw ? 125 : 48); g.ty = gy + (tw ? 40 : 12); g.tx = m.x; g.tz = m.z; g.t = 0; g.m = m; g.on = true; g.y = undefined; V.ust = 'film';
}
function girisCam(c, dt) {
const g = GIR, k = KAM; kamTik(k, dt); kamYer(k, c, dt); if (mode === 'fly') g.t += min(dt, .1); const s = clamp(g.t / g.T, 0, 1), e = 1 - (1 - s) * (1 - s) * (1 + .7 * s), f = sstep(.15, 1, e);
const D1 = hypot(c.x - k.x, c.z - k.z), a1 = atan2(c.x - k.x, c.z - k.z), a = g.a0 + wrapPi(a1 - g.a0) * e, R = exp(lerp(log(g.r0), log(D1), pow(e, 1.35))), ey = pow(e, 1.7), x = lerp(g.tx, k.x, f) + sin(a) * R, z = lerp(g.tz, k.z, f) + cos(a) * R;
let y = lerp(g.y0, c.y, ey); const gz = ground(x, z) + lerp(40, 10, e); g.y = g.y === undefined ? max(y, gz) : g.y; if (y < gz) y = gz; g.y += (y - g.y) * kay(5, dt); y = lerp(g.y, y, sstep(.8, 1, s)); // hills lift the flight softly
yerlestir(c, x, y, z); bak(c, lerp(g.tx, c.tx, f), lerp(g.ty, c.ty, f), lerp(g.tz, c.tz, f)); c.fov = lerp(genis(56, 1.2), c.fov, f); c.near = clamp((y - ground(x, z)) * .05, .5, 45); c.el = .35 * (1 - e); c.film = s < .93 ? 1 : 0; c.or = 500; if (s >= 1) girisBit(true);
}
const pow = Math.pow, saat = t => ('0' + floor(t)).slice(-2) + ':' + ('0' + floor((t % 1) * 60)).slice(-2);
function girisYazi() {
const g = GIR, m = g.m, E = WORLD.env || {}; if (!g.on) return; if (!g.el) {
const st = document.createElement('style'); st.textContent = '#gir{position:fixed;left:max(5vw,20px);right:16px;bottom:max(13vh,64px);z-index:30;pointer-events:none;color:#f3efe2;text-shadow:0 2px 18px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.6);transition:opacity .7s;opacity:0}#gir.ac{opacity:1}#gir::before{content:"";position:absolute;z-index:-1;left:-30vw;bottom:-34vh;width:110vw;height:80vh;background:radial-gradient(closest-side,rgba(6,12,10,.62),rgba(6,12,10,0))}#gir b{display:block;font-weight:800;font-size:clamp(34px,7.2vw,92px);line-height:.98;letter-spacing:.01em;font-stretch:78%;transform:translateX(-10px);transition:transform 6s cubic-bezier(.1,.6,.2,1)}#gir.ac b{transform:none}#gir i{display:block;width:clamp(60px,9vw,130px);height:3px;margin:10px 0 9px;background:#ffb640}#gir span{font-size:clamp(15px,1.6vw,21px);font-weight:600;letter-spacing:.02em}body.girde>*:not(canvas):not(#gir):not(#yuk):not(#hata){opacity:0!important;pointer-events:none!important}body.girson>*:not(canvas):not(#gir):not(#yuk){transition:opacity .7s}'; document.head.appendChild(st);
const d = g.el = document.createElement('div'); d.id = 'gir'; d.innerHTML = '<b></b><i></i><span></span>'; document.body.appendChild(d); const gec = e => { if (!GIR.on || mode !== 'fly' || GIR.t < .4) return; e.stopPropagation(); if (e.cancelable) e.preventDefault(); girisBit(true); }; addEventListener('pointerdown', gec, true); addEventListener('keydown', gec, true); addEventListener('wheel', gec, { capture: true, passive: false });
}
let b = null; try { b = OPS.brif ? OPS.brif(OPS.S.cfg) : null; } catch (x) { } const ad = m.ad || '', L = [b && b.saat || (E.tod !== undefined ? saat(E.tod) : ''), b && b.hava || E.ad || ''].filter(Boolean);
const n = (SAVUN.bat || []).filter(q => !q.tr && q.durum !== 'yok').length; if (n) L.push(n + ' batarya görevde'); g.el.children[0].textContent = ad.toLocaleUpperCase('tr'); g.el.children[2].textContent = L.join('  ·  '); document.body.classList.add('girde'); requestAnimationFrame(() => g.el.classList.add('ac')); BUS.emit('giris', { on: true });
}
const SON = { on: false, t: 0, k: false, a: 0, a1: 0, d0: 0, d1: 0, h0: 0, h1: 0, x: 0, y: 0, z: 0, bek: 0 };
function sonKur(kazandi) {
const M = OPS.S && OPS.S.m; if (!M) return; const K = kadraj(M);
let n = 0, mx = 0, mz = 0; for (const e of W.list) if (e.k === 'bina' && e.hed && !e.tr && hypot(e.x - M.x, e.z - M.z) < (M.r || 900) * 1.2) { n++; mx += e.x; mz += e.z; }
const m = n > 4 ? { x: lerp(M.x, mx / n, .8), z: lerp(M.z, mz / n, .8) } : M, g = SON, dx = V.org.x - m.x, dz = V.org.z - m.z, d = hypot(dx, dz), gy = ground(m.x, m.z), yakin = d < K.d * 2.2 && d > K.d * .12;
g.on = true; g.t = 0; g.k = kazandi; g.x = m.x; g.y = gy + (kazandi ? 30 : 16); g.z = m.z; g.a = yakin ? atan2(dx, dz) : K.yaw - .5; let da = wrapPi(K.yaw - g.a); if (abs(da) < .35) da = da < 0 ? -.35 : .35; g.a1 = g.a + clamp(da, -.9, .9);
g.d0 = yakin ? clamp(d, K.d * .4, K.d * 1.5) : K.d * .8; g.d1 = kazandi ? K.d * .92 : max(K.d * .5, 330); g.h0 = clamp(V.org.y - gy, 40, g.d0 * .8); g.h1 = kazandi ? g.d1 * .27 + 45 : g.d1 * .15 + 26; g.yakin = yakin; g.bek = DIR.s && DIR.s.k !== 'ufuk' ? 2.2 : 0; if (!g.bek) sonBas();
}
function sonBas() { const g = SON, o = kimlik('ogret'); g.bek = 0; V.ust = 'film'; if (o) o.hidden = true; /* no lesson over the last picture */ if (g.yakin && !off) { BL.t = BL.T = 2.4; BL.x = V.org.x; BL.y = V.org.y; BL.z = V.org.z; BL.q.copy(V.cam.quaternion); BL.fov = V.cam.fov; } else kesme(); }
function sonCam(c, dt) {
const g = SON; g.t += dt; const e = 1 - exp(-g.t * .55), a = lerp(g.a, g.a1, e) + (g.a1 > g.a ? 1 : -1) * g.t * .012, D = lerp(g.d0, g.d1, e), h = lerp(g.h0, g.h1, e); const x = g.x + sin(a) * D, z = g.z + cos(a) * D;
let y = max(g.y + h, ground(x, z) + 26); for (let i = 1; i < 6; i++) { const u = i / 6, q = ground(lerp(x, g.x, u), lerp(z, g.z, u)) + 14; if (q > lerp(y, g.y, u)) y = max(y, (q - g.y * u) / (1 - u)); } g.ys = g.t <= dt || g.ys === undefined ? y : g.ys + (y - g.ys) * kay(3, dt);
yerlestir(c, x, g.ys, z); bak(c, g.x, g.y + (g.k ? D * .05 : 0), g.z); c.fov = genis(g.k ? 47 : 42, 1.25); c.near = 2; c.el = .25; c.od = D; c.or = 600; c.film = 1;
}
function girisBit(yum) {
const g = GIR; if (!g.on) return; const erken = g.t < g.T * .97; g.on = false; g.bek = false; V.ust = ''; if (yum && erken && !off) { BL.t = BL.T = 1; BL.x = V.org.x; BL.y = V.org.y; BL.z = V.org.z; BL.q.copy(V.cam.quaternion); BL.fov = V.cam.fov; }
DIR.girdi = V.t; const B = document.body.classList; if (g.el) { g.el.classList.remove('ac'); B.add('girson'); B.remove('girde'); setTimeout(() => B.remove('girson'), 900); } BUS.emit('giris', { on: false });
}
function girisSil() { if (GIR.on) girisBit(); GIR.bek = false; }
BUS.on('faz', d => { if (!d || d.k !== 'savunma' || !GIR.bek || off || mode !== 'fly') return; GIR.bek = false; Object.assign(KAM, kadraj(OPS.S.m)); KAM.ilk = true; KAM.U = null; KAM.lift = 0; kes(() => { girisKur(OPS.S.m); girisYazi(); }, true); });
const TK = { on: false, el: false, dal: 0, sv: null, B: null, t: 0, az: 0 };
function tehditYonu(m) { let x = 0, z = 0, n = 0; for (const q of RADAR.iz ? RADAR.iz(0) || [] : []) { if (q.tr === 0 || q.sinif === 'dost') continue; const dx = q.x - m.x, dz = q.z - m.z, d = hypot(dx, dz); if (!(d > 800)) continue; const w = (1 + (q.tehdit || 0) / 25) / (1 + d / 60000); x += dx / d * w; z += dz / d * w; n += w; } return n && hypot(x, z) > n * .18 ? atan2(x, -z) : null; }
function tehditKadraj(m, az) {
let b = null, bs = -1e9; const dik = flat(), S = dik ? 175 : 135;
for (const B of SAVUN.bat || []) {
if (B.tr || B.durum === 'yok' || !(B.birim || []).some(e => e.alive && !e.del)) continue; const r = (B.birim.find(e => e.alive && !e.del && !e.rdr) || B.birim.find(e => e.alive && !e.del)), bx = r.x - m.x, bz = r.z - m.z, bd = hypot(bx, bz), one = bd > 60 ? (bx * sin(az) - bz * cos(az)) / bd : 0; if (bd > 26000) continue;
for (let i = 0; i < 9; i++) {
const a = az + ((i & 1 ? 1 : -1) * ((i + 1) >> 1)) * .11, fx = sin(a), fz = -cos(a), g0 = ground(r.x, r.z); let s = -((i + 1) >> 1) * .10 + one * .35 - min(1, bd / 14000) * .7;
const yan = dik ? 0 : .10, qx = r.x - fx * S + fz * S * yan, qz = r.z - fz * S - fx * S * yan, gq = ground(qx, qz); let Y = max(g0, gq) + S * .30; if (GEO.h(qx, qz) < .5 && GEO.h(r.x, r.z) > 1) s -= .1;
for (const u of [.25, .5, .75]) { const X = lerp(qx, r.x, u), Z = lerp(qz, r.z, u), g = ground(X, Z); if (g > lerp(Y, g0 + 6, u) - 4) s -= .8; if (GEO.town(X, Z) > .14) s -= .45; } if (GEO.town(qx, qz) > .14) { s -= .3; Y += 14; }
for (const D of [600, 1200, 2200, 4000, 7000, 12000]) { const g = ground(qx + fx * D, qz + fz * D), e = (g - Y) / D; if (e > .03) s -= min(1, (e - .03) * 6); if (D > 900 && g < 1) s += .03; }
if (s > bs) { bs = s; b = { B, qx, qz, Y, a }; }
}
}
if (!b) return null; const d = 620, fx = sin(b.a), fz = -cos(b.a), pit = .062, x = b.qx + fx * d * cos(pit), z = b.qz + fz * d * cos(pit), y = ground(x, z) + min(3, d * .04);
return { B: b.B, x, z, d, yaw: wrapPi(-b.a), pit: clamp(asin(clamp((b.Y - y) / d, -.3, .5)), .05, .24) };
}
const tkIzin = () => opt('kamTehdit') !== false && mode === 'fly' && V.view === 'komuta' && !GIR.on && !GIR.bek && !REPLAY.on && !FT.on && !SON.on && !DIR.s;
/** his hand is on the camera */ const tkBirak = () => { TK.el = true; TK.on = false; TK.sv = null; };
function tehditeDon() {
const m = OPS.S && OPS.S.m; if (!m || TK.on || TK.el || !tkIzin()) return false; const az = tehditYonu(m); if (az === null) return false; const K = tehditKadraj(m, az); if (!K) { TK.el = true; return false; }
TK.sv = { x: KAM.x, z: KAM.z, d: KAM.d, yaw: KAM.yaw, pit: KAM.pit, who: KAM.who }; TK.on = true; TK.B = K.B; TK.az = az; ucur(K.x, K.z, { d: K.d, yaw: K.yaw, pit: K.pit, sn: 3.6 }); return true;
}
function tehditBitti() { const s = TK.sv; if (TK.on && s && tkIzin()) ucur(s.x, s.z, { d: s.d, yaw: s.yaw, pit: s.pit, sn: 3.4 }); TK.on = false; TK.sv = null; }
function tkTik(dt) { if (!TK.dal || TK.on || TK.el || (TK.t -= dt) > 0) return; TK.t = .4; tehditeDon(); }
BUS.on('dalga', d => { if (!d) return; if (d.k === 'uyari' || d.k === 'bas') { if (!TK.dal) { TK.el = false; TK.t = .8; } TK.dal = 1; } else if (d.k === 'bit') { TK.dal = 0; tehditBitti(); } });
BUS.on('end', () => { TK.dal = 0; TK.on = false; TK.sv = null; });
const FOTO = { fov: 45, roll: 0, dof: 0, od: 60, poz: 1, stil: '', gren: 0, bant: 0 }, FT = { on: false, x: 0, y: 0, z: 0, yaw: 0, pit: 0, p0: false, vx: 0, vy: 0, vz: 0, ya: 0, pa: 0 };
function fotoMod(b) { b = b === undefined ? !FT.on : !!b; if (b === FT.on || mode !== 'fly' && b) return FT.on; FT.on = b; if (b) { if (DIR.s) dirBit(); if (typeof FILM !== 'undefined' && FILM.on) FILM.gec(); FT.p0 = TIME.paused; TIME.paused = true; v1.set(0, 0, -1).applyQuaternion(V.cam.quaternion); FT.x = V.org.x; FT.y = V.org.y; FT.z = V.org.z; FT.yaw = atan2(v1.x, -v1.z); FT.pit = asin(clamp(v1.y, -1, 1)); FT.vx = FT.vy = FT.vz = FT.ya = FT.pa = 0; Object.assign(FOTO, { fov: V.cam.fov, roll: 0, dof: 0, od: CM.od || 60, poz: 1, stil: '', gren: 0, bant: 0 }); V.ust = 'foto'; } else { TIME.paused = FT.p0; V.ust = ''; } SND.pause && SND.pause(TIME.paused); BUS.emit('foto', { on: b }); taze = true; last = 0; return b; }
function fotoCam(c, dt) { const a = kay(18, dt); FT.x += FT.vx * a; FT.y += FT.vy * a; FT.z += FT.vz * a; FT.vx -= FT.vx * a; FT.vy -= FT.vy * a; FT.vz -= FT.vz * a; FT.yaw += FT.ya * a; FT.pit = clamp(FT.pit + FT.pa * a, -1.55, 1.55); FT.ya -= FT.ya * a; FT.pa -= FT.pa * a; FT.y = max(FT.y, ground(FT.x, FT.z) + .6); yerlestir(c, FT.x, FT.y, FT.z); const cp = cos(FT.pit); bak(c, c.x + sin(FT.yaw) * cp * 100, c.y + sin(FT.pit) * 100, c.z - cos(FT.yaw) * cp * 100); c.fov = FOTO.fov; c.near = clamp((c.y - ground(c.x, c.z)) * .06, .25, 40); c.od = FOTO.od; c.dof = FOTO.dof; c.rol = FOTO.roll * D2R; c.stil = FOTO.stil; c.or = clamp(FOTO.od * .8, 20, 160); }
const fotoGit = (rx, uy, ff) => { v1.set(rx, uy, -ff).applyQuaternion(V.cam.quaternion); FT.vx += v1.x; FT.vy += v1.y; FT.vz += v1.z; }, fotoHiz = () => clamp((V.org.y - ground(V.org.x, V.org.z)) * .8 + 6, 6, 9000);
const BL = { t: 0, T: 1, x: 0, y: 0, z: 0, fov: 50, q: new Q4() }, nz = (t, a) => sin(t * 37.7 + a) * .5 + sin(t * 61.3 + a * 2.1) * .33 + sin(t * 97.1 + a * 3.7) * .17;
const RT = (() => { const a = new Float32Array(256); let s = 7919; for (let i = 0; i < 256; i++) { s = s * 16807 % 2147483647; a[i] = s / 1073741823.5 - 1; } return a; })();
const n1 = x => { const i = floor(x), f = x - i, a = RT[i & 255], b = RT[i + 1 & 255]; return a + (b - a) * f * f * f * (f * (f * 6 - 15) + 10); };
const el_ = (t, a) => n1(t * .42 + a * 37.3) * .92 + n1(t * 1.15 + a * 71.7) * .42 + n1(t * 3.9 + a * 113.1) * .11;
const FRAME = { x: 0, y: 0, w: 1, h: 1 }, OFS = { x: 0, y: 0, on: false };
function ofset(dt) {
let r = null; if (mode === 'menu') r = flat() ? { x: 0, y: V.h * .2, w: V.w, h: V.h * .3 } : FRAME.w > 1 ? FRAME : null; else if (mode === 'fly' && !REPLAY.on && !V.ust && (V.view === 'komuta' || V.view === 'batarya') && UI.layout) { try { r = UI.layout(V.w, V.h).gorus; } catch (e) { } } const X = r && r.w > 60 ? r.x + r.w / 2 - V.w / 2 : 0, Y = r && r.h > 60 ? r.y + r.h / 2 - V.h / 2 : 0, k = dt > 0 && ready ? kay(5, dt) : 1; OFS.x += (X - OFS.x) * k; OFS.y += (Y - OFS.y) * k; if (abs(OFS.x - X) < .3) OFS.x = X; if (abs(OFS.y - Y) < .3) OFS.y = Y;
const c = V.cam; if (OFS.x || OFS.y) { c.setViewOffset(V.w, V.h, -OFS.x, -OFS.y, V.w, V.h); OFS.on = true; } else if (OFS.on) { OFS.on = false; c.clearViewOffset(); }
}
function camera(dt) {
const c = CM, K = V.cam; c.ux = 0; c.uy = 1; c.uz = 0; c.fov = 50; c.near = 1; c.h = 1.4; c.od = c.dof = c.el = c.blur = 0; c.rol = 0; c.or = 60; c.stil = ''; c.film = 0; gizliE = null; let sab = false;
if (V.kam) { const o = V.kam(dt); if (o) { Object.assign(c, o); sab = !o.el; } }
else if (REPLAY.on) { REPLAY.shot(dt, c); c.film = c.stil ? 0 : 1; }
else if (FT.on) { fotoCam(c, dt); sab = true; }
else if (mode === 'menu') menuCam(c, dt);
else if (GIR.on) girisCam(c, dt);
else if (SON.on && mode === 'end' && !DIR.s) sonCam(c, dt);
else if (DIR.s) { sahneCiz(DIR.s, c, dt); c.film = oto() ? 1 : .8; }
else if (V.view === 'elle') elleCam(c, dt); else if (V.view === 'fuze' || V.view === 'tehdit' || V.view === 'karsilas') eCam(c, dt); else if (V.view === 'yer') yerCam(c, dt); else kamCam(c, dt);
if (V.stilEl !== undefined && V.stilEl !== null) c.stil = V.stilEl; V.stil = c.stil || ''; V.film = c.film > 0; V.konu = REPLAY.on || FT.on ? null : DIR.s ? DIR.s.e || null : V.view === 'fuze' || V.view === 'tehdit' || V.view === 'karsilas' ? VW.e : null;
let x = c.x, y = c.y, z = c.z; const g = ground(x, z) + c.h; if (y < g) y = g; UP.set(c.ux, c.uy, c.uz); v1.set(c.tx - x, c.ty - y, c.tz - z); if (v1.lengthSq() < 1e-6) v1.set(0, 0, -1); if (abs(v1.y) > .999 * v1.length()) v1.x += .001 * v1.length(); m4.lookAt(O0, v1, UP); qa.setFromRotationMatrix(m4); if (c.rol) qa.multiply(qb.setFromAxisAngle(ZAX, c.rol));
if (BL.t > 0) { BL.t -= dt; const s = clamp(1 - BL.t / BL.T, 0, 1), u = s * s * s * (s * (s * 6 - 15) + 10); x = lerp(BL.x, x, u); y = max(lerp(BL.y, y, u), ground(x, z) + 1); z = lerp(BL.z, z, u); y = max(y, ground(x, z) + 1.2); qb.copy(BL.q).slerp(qa, u); qa.copy(qb); c.fov = lerp(BL.fov, c.fov, u); }
sarsinti(dt, x, y, z); const S = opt('sarsinti') === undefined ? 1 : +opt('sarsinti'); if (!sab && S > 0) { const t = V.t, zf = c.fov / 50, s = VR.v, a = (s * s * 1.5 + VR.rum * .30 + VR.el * .25) * S * D2R * min(1, .25 + zf), b = c.el * .0042 * S * zf; if (a + b > 1e-6) { qa.multiply(qb.set(nz(t, 0) * a * .5 + el_(t, 0) * b * .5 + VR.kx * S * .5, nz(t, 2) * a * .5 + el_(t, 2) * b * .5 + VR.ky * S * .5, nz(t, 4) * a * .6 + el_(t, 4) * b * .16, 1).normalize()); const m = (s * s * .10 + VR.rum * .02) * S; x += nz(t * .6, 1) * m + VR.px * S; y += nz(t * .6, 3) * m; z += nz(t * .6, 5) * m + VR.pz * S; } }
if (!(qa.x + qa.y + qa.z + qa.w + x + y + z - 1e30 < 0)) { x = V.org.x; y = V.org.y; z = V.org.z; qa.copy(K.quaternion); }
K.quaternion.copy(qa); V.org.x = x; V.org.y = max(y, ground(x, z) + .3); V.org.z = z; const nr = c.near; if (abs(K.fov - c.fov) > .004 || abs(K.near - nr) > nr * .04) { K.fov = c.fov; K.near = nr; K.updateProjectionMatrix(); } pxK = V.h * V.px / (2 * tan(c.fov * D2R / 2)); K.updateMatrixWorld();
const o = V.odak; if (REPLAY.on || DIR.s || V.view !== 'komuta') { const s = DIR.s || (V.view !== 'batarya' && V.view !== 'yer' && V.view !== 'elle' ? VW.s : null); if (s && (CIKIS[s.k] || s.k === 'carp') && !REPLAY.on) { o.x = s.k === 'carp' ? s.hx : s.x0; o.z = s.k === 'carp' ? s.hz : s.z0; o.y = s.k === 'carp' ? s.hy : s.y0; } else if (V.view === 'elle' || V.view === 'yer') { o.x = x; o.y = y; o.z = z; } else { const l = v1.length(), u = min(1, (c.or * 2.5) / l); o.x = x + v1.x * u; o.y = y + v1.y * u; o.z = z + v1.z * u; } } else { o.x = KAM.x; o.y = KAM.y; o.z = KAM.z; } o.r = c.or;
V.view === 'menu' || ofset(dt);
}
const VR = { v: 0, el: 0, rum: 0, kx: 0, ky: 0, px: 0, pz: 0, vx: 0, vz: 0, vky: 0, vkx: 0, L: [], tit: 0 };
function dalga(x, y, z, guc, r = 60) { if (REPLAY.on === 'yok' || guc <= 0) return; const d = hypot(x - V.org.x, y - V.org.y, z - V.org.z); if (guc * r / (d + r) < .012) return; const L = VR.L; if (L.length > 40) L.shift(); L.push({ x, y, z, g: guc, r, t: V.gt }); }
V.gt = 0; // seconds of game time that the picture has shown: runs in films too
function sarsinti(dt, x, y, z) {
const L = VR.L; for (let i = L.length - 1; i >= 0; i--) { const w = L[i], d = hypot(w.x - x, w.y - y, w.z - z); if ((V.gt - w.t) * 340 < d) { if (V.gt - w.t > 60) L.splice(i, 1); continue; } L.splice(i, 1); const a = clamp(w.g * w.r / (d + w.r), 0, 1); if (a < .015) continue; VR.v = max(VR.v, min(1, a * 1.15)); const l = d || 1; VR.vx += (x - w.x) / l * a * 5; VR.vz += (z - w.z) / l * a * 5; VR.vkx += a * (.18 + .1 * Math.random()); VR.vky += (Math.random() - .5) * a * .2; if (a > .1) titret(18 + 95 * a); }
if (V.shake > 0) { VR.v = max(VR.v, min(1, V.shake) * .8); V.shake = 0; } // other modules may still write here
let rm = 0; const E = W.list; for (let i = 0; i < E.length; i++) { const e = E[i]; if (e.k !== 'fuze' || !(e.yanma > .05) || !e.alive) continue; const dx = e.x - x, dy = e.y - y, dz = e.z - z, q = dx * dx + dy * dy + dz * dz; if (q > 1.7e6) continue; const F = TAR[e.type]; rm += e.yanma * (F && F.boy > 6 ? 1.7 : 1) / (1 + Math.pow(q / 8100, .75)); } rm = min(1.6, rm); VR.rum += (rm - VR.rum) * kay(rm > VR.rum ? 5 : 2.4, dt); if (VR.rum > .3 && dt > 0) titret(26, .2);
if (TIME.paused) return; const h = min(dt, .04); VR.v *= exp(-dt * 2.6); if (VR.v < .004) VR.v = 0; VR.el *= exp(-dt * 9); VR.tit -= dt; // the push itself: a damped spring
VR.vx += (-VR.px * 130 - VR.vx * 13) * h; VR.vz += (-VR.pz * 130 - VR.vz * 13) * h; VR.px += VR.vx * h; VR.pz += VR.vz * h; VR.vkx += (-VR.kx * 150 - VR.vkx * 11) * h; VR.vky += (-VR.ky * 150 - VR.vky * 11) * h; VR.kx += VR.vkx * h; VR.ky += VR.vky * h;
}
function titret(ms, ara) { if (opt('titresim') === false || VR.tit > 0 || off || !UI.touch || !navigator.vibrate) return; VR.tit = ara || .13; try { navigator.vibrate(Math.round(ms)); } catch (e) { } }
const GUC = { agir: [1.5, 230], bomba: [1.1, 170], yikim: [1.2, 170], yakit: [1.2, 200], yer: [.7, 90], fuze: [.9, 130], hava: [.8, 150], flak: [.35, 45], kucuk: [.25, 28], su: [.7, 110] };
const Wv = (x, y, z, g, r) => dalga(x, y, z, g, r), isT = (e, ...t) => { const T = e && TAR[e.type]; return !!T && t.includes(T.tur); };
let atisSon = -99, atisN = 0; const canli = () => mode === 'fly' && !REPLAY.on;
BUS.on('boom', d => { if (!d || d.x === undefined) return; const g = GUC[d.kind] || GUC.yer, s = clamp(d.size === undefined ? 1 : d.size > 6 ? d.size / 30 : d.size, .3, 3); Wv(d.x, d.y, d.z, g[0] * min(1.5, sqrt(s)), g[1] * s); });
BUS.on('ates', d => { const e = d && d.e; if (!e || !shot(e)) return; const o = ONL[e.type] || {}, ray = o.cikis === 'ray'; Wv(e.x, e.y, e.z, ray ? .35 : o.cikis === 'soguk' ? .6 : .85, ray ? 25 : 65); if (!canli() || e.tr) return; const ilk = V.gt - atisSon > 12; atisSon = V.gt; atisN = ilk ? 1 : atisN + 1; if (!d.top && ilkGece() && ilkIzin()) { aday('atis', 9, { e, ilk: 1, sira: [{ k: 'takip', T: 2.6 }, { k: 'onle' }] }, ''); return; } aday(atisCek(), ilk ? 7 : 4, { e, sira: ilk ? [{ k: atisTur % 2 ? 'bin' : 'takip', T: 3.2 }] : null }, ''); });
BUS.on('firlat', d => { const e = d && d.e; if (!e || !shot(e) || d.yolda) return; const b = isT(e, 'balistik', 'hiper'); Wv(e.x, e.y, e.z, b ? 1.5 : .7, b ? 130 : 45); if (!canli() || e.tr) return; aday('atis', 8.6, { e, sira: b ? [{ k: 'bin', T: 4 }, { k: 'takip', T: 3 }] : [{ k: 'takip', T: 3.4 }] }, (TAR[e.type] || {}).ad + ' ateşlendi'); });
BUS.on('spawn', e => { if (!canli() || !e || e.k !== 'fuze' || e.type !== 'itici' && e.type !== 'govde') return; let b = null, bd = 160; for (const m of W.list) if (m !== e && m.alive && shot(m) && m.type === e.of) { const q = dist(m, e); if (q < bd) { bd = q; b = m; } } if (b && b.tr === 0) aday('kademe', 6.5, { e: b }, 'Kademe ayrıldı'); });
BUS.on('onle', d => {
if (!d || d.x === undefined || REPLAY.on) return; for (const s of [DIR.s, VW.s]) if (s && s.k === 'onle' && (s.hd === d.e || s.e === d.by)) { s.vur = d; s.son = 0; } if (mode !== 'fly') return;
const r = hypot(d.x - V.org.x, d.y - V.org.y, d.z - V.org.z); v1.set(d.x - V.org.x, d.y - V.org.y, d.z - V.org.z).divideScalar(r || 1); v2.set(0, 0, -1).applyQuaternion(V.cam.quaternion); const gor = v1.dot(v2) > cos(V.cam.fov * D2R * .75), yk = V.view !== 'komuta' || DIR.s; if (gor && r < (yk ? 4500 : 1600)) gazeteIste(5 + ({ balistik: 2, hiper: 2, ucak: 1, jet: 1 }[d.e && (TAR[d.e.type] || {}).tur || d.e && d.e.k] || 0) + (r < 1500 ? 2 : 0), .12); if (gor && yk && r < 4000 && V.t - SL.son > 5 && typeof d.by === 'object') { SL.son = V.t; TIME.slow(.2, 1.5); } if (oto() && !(DIR.s && DIR.s.k === 'onle')) aday('yerden', 3.5, { e: null, m: { x: d.x, y: d.y, z: d.z } }, '');
});
const SL = { son: -99 };
const GZT = { t: 0, p: 0, e: null }, gazeteIste = (p, t, e) => { if (GZT.t > 0 && GZT.p > p) return; GZT.p = p; GZT.t = t; GZT.e = e || null; };
/* a launch seen from near by is the second best picture: the camera is asked when the flame stands. From the command view everything is too small for print */ BUS.on('ates', d => { const e = d && d.e; if (e && !d.top && !e.tr && canli() && typeof e === 'object') gazeteIste(3, 1.1, e); });
function gazeteFoto(dt) {
if (!(GZT.t > 0) || (GZT.t -= dt) > 0 || mode !== 'fly' || REPLAY.on || FT.on || V.stil || !(UI.masa && UI.masa.foto)) return; const e = GZT.e; GZT.e = null; if (e) { const r = hypot(e.x - V.org.x, e.y - V.org.y, e.z - V.org.z); v1.set(e.x - V.org.x, e.y - V.org.y, e.z - V.org.z).divideScalar(r || 1); v2.set(0, 0, -1).applyQuaternion(V.cam.quaternion); if (!e.alive || r > 600 || v1.dot(v2) < cos(V.cam.fov * D2R * .55)) return; }
UI.masa.foto(V.renderer.domElement, GZT.p);
}
BUS.on('iz', d => { if (!canli() || !d || d.k === 'kayip') return; const z = (RADAR.iz ? RADAR.iz(0) || [] : []).find(q => q.id === d.id); if (!z) return; const s = z.sinif; if (s === 'balistik' || s === 'hiper') TIME.dur(1, 5, 'Balistik füze', 2); else if (s === 'arh') TIME.dur(1, 4, 'Radar avcısı'); else if (d.k === 'yeni') TIME.dur(2, 2.5, 'Yeni iz'); });
BUS.on('siren', d => { if (canli() && d && d.on) TIME.dur(1, 5, 'Siren'); }); BUS.on('dalga', d => { if (canli() && d) { if (d.k === 'uyari') TIME.dur(1, 4, 'Dalga geliyor'); else if (d.k === 'bas') { TIME.dur(1, 4, 'Dalga başladı'); if (V.view === 'komuta') aday('ufuk', 8.1, { e: null }, (d.n ? d.n + '. dalga' : 'Dalga') + ' ufukta'); } } });
BUS.on('vuruldu', d => { if (canli() && d && d.e && d.e.tr === 0) TIME.dur(1, 4, 'Birliğin vuruldu', 2); }); BUS.on('yok', d => { if (canli() && d && d.e && d.e.tr === 0) TIME.dur(1, 5, 'Kayıp var', 2); }); BUS.on('kacti', d => { if (canli() && d && isT(d.e, 'balistik', 'hiper')) TIME.dur(1, 4, 'Füze geçti', 2); });
BUS.on('carp', d => { if (canli() && d && d.tr === 0) TIME.dur(1, 3, 'İsabet'); });
const KR = new Set(); let krT = 0; function kararYavas(dt) { if ((krT -= dt) > 0 || mode !== 'fly') return; krT = .3; if ((opt('zorluk') || 'kolay') !== 'kolay' || V.view === 'elle') return; for (const z of RADAR.iz ? RADAR.iz(0) || [] : []) if (z.atis && z.tehdit > 68 && !KR.has(z.id) && !(z.hedefB && z.hedefB.length)) { KR.add(z.id); if (TIME._.ct <= 0) TIME.dur(.5, 4.5, 'Karar zamanı', 2); } if (KR.size > 300) KR.clear(); }
BUS.on('end', r => { if (mode !== 'fly') return; girisSil(); mode = 'end'; endR = r || {}; endT = r && r.birak ? .01 : 5; if (!(r && r.birak)) { TIME.slow(.45, 2.6); try { sonKur(!!(r && r.kazandi)); } catch (x) { hata('son', x); SON.on = false; } } });
const BT = { n: 0, lv: 0, iyi: 0 }; function butce() { if (++BT.n < 10) return; BT.n = 0; const i = V.renderer.info.render, k = max(i.triangles / (V.ultra ? 4e6 : V.q > 1 ? 900000 : 350000), i.calls / (V.ultra ? 600 : 220)); if (k > 1) { BT.iyi = 0; if (BT.lv < V.q) { BT.lv++; ARAC.quality(V.q - BT.lv); } } else if (BT.lv && k < .55 && ++BT.iyi > 12) { BT.iyi = 0; BT.lv--; ARAC.quality(V.q - BT.lv); } }
const PS = { dt: .016, stil: 0, dof: 0, od: 50, film: 0, bant: 0, blur: 0, poz: 1 }, STN = { termal: 1, gece: 2, kesif: 3 };
function ciz() { const r = V.renderer; r.autoClear = true; r.render(V.scene, V.cam); r.autoClear = false; if (V.stil === 'termal' && POST.isiBoya) POST.isiBoya(); }
let GOZ = 0;
function postAyar(real) { const c = CM, foto = FT.on; PS.dt = real > 0 ? real : .0001; PS.stil = STN[V.stil] || 0; PS.dof = V.q > 0 || foto ? c.dof : 0; PS.od = c.od || 50; PS.film = foto ? FOTO.gren : c.film; PS.bant = foto ? FOTO.bant : c.film && !flat() ? (REPLAY.on || V.view === 'oto' ? 1 : .8) : 0; PS.blur = c.blur; /* the commander reads the land at night: eyes used to the dark, more from high above */ const ta = !foto && mode === 'fly' && !DIR.s && !REPLAY.on && V.view === 'komuta' ? (WORLD.env && WORLD.env.night || 0) * (.08 + .22 * sstep(100, 1500, KAM.d)) : 0; GOZ += (ta - GOZ) * (real > 0 ? kay(2, real) : 0); if (yeniK > 0) GOZ = ta; PS.poz = foto ? FOTO.poz : 1 + GOZ; POST.set(PS); }
const ZH = { x: 1e9, y: 0, z: 0, t: -9 }; function zeminHazir() { const y = V.org.y - ground(V.org.x, V.org.z); if (y > 2500 || !WORLD.warm || V.t - ZH.t < 3 && hypot(V.org.x - ZH.x, V.org.z - ZH.z) < 40 && y > ZH.y * .6 && y < ZH.y * 1.6 + 5) return; ZH.x = V.org.x; ZH.z = V.org.z; ZH.y = y; ZH.t = V.t; const p = WORLD.warm(V.org.x, V.org.y, V.org.z); if (KES.ph === 2) { KES.bek = p; const f = () => { if (KES.bek === p) KES.bek = null; }; p.then(f, f); } else if (p && p.catch) p.catch(nop); }
const koru = (n, f, a, b) => { try { return f(a, b); } catch (x) { hata(n, x); return undefined; } }, filmKare = d => REPLAY.frame(d), sesTik = d => SND.update(d), ekTik = d => UI.tick(d), cekTik = d => FILM.tick(d);
let kamHata = 0, cizHata = 0;
function kamera(real) {
try { camera(real); kamHata = 0; return; } catch (x) { hata('kamera ' + V.view + (DIR.s ? ' ' + DIR.s.k : ''), x); }
if (++kamHata < 3) return; kamHata = 0;
if (REPLAY.on) koru('film', () => REPLAY.stop()); else if (GIR.on) girisSil(); else if (DIR.s) { DIR.s = null; DIR.ins = false; V.ust = ''; } else if (mode === 'fly' && V.view !== 'komuta') { V.view = 'komuta'; BUS.emit('view', 'komuta'); }
else { KAM.who = KAM.U = null; const m = OPS.S && OPS.S.m; if (m && mode === 'fly') Object.assign(KAM, { x: m.x, z: m.z, d: 1400, pit: .5, yaw: 0, ilk: true }); }
}
function bas() {
try { POST.render(ciz, 'dunya'); cizHata = 0; } catch (x) { hata('ciz', x); V.renderer.autoClear = false; try { V.renderer.setRenderTarget(null); } catch (y) { } if (++cizHata === 4 && POST.on) { console.warn('nöbet: son işlem kapatıldı'); POST.kapat('hata'); } }
}
function render(dt, real, bos) {
V.dt = dt; V.t += real; if (!TIME.paused || REPLAY.on) V.gt += dt; if (REPLAY.on) koru('film', filmKare, real); if (!bos) kamera(real); if (yeniK === 3 && !bos && mode !== 'load') koru('zemin', zeminHazir); let t = now();
try { WORLD.update(dt); } catch (x) { hata('WORLD', x); } let u = now(); TM.world += (u - t - TM.world) * .08; t = u; try { FX.update(dt); HEDEF.update(dt); } catch (x) { hata('FX', x); } u = now(); TM.fx += (u - t - TM.fx) * .08; t = u;
if (typeof MEVZI !== 'undefined') try { MEVZI.update(dt); } catch (x) { hata('MEVZI', x); }
koru('pics', pics, dt); u = now(); TM.pics += (u - t - TM.pics) * .08; t = u;
koru('postAyar', postAyar, real); bas(); u = now(); TM.draw += (u - t - TM.draw) * .08; if (bos) return; koru('gazete', gazeteFoto, real); butce(); koru('goz', gozle, real); t = u; try { if ((mode === 'fly' || mode === 'end' && !SON.on) && !REPLAY.on && !FT.on && !GIR.on) { EKRAN.draw(V.g, V.w, V.h, real); V.gDolu = true; } else if (V.gDolu !== false) { V.g.clearRect(0, 0, V.w, V.h); V.gDolu = false; } } catch (x) { hata('EKRAN', x); } TM.hud += (now() - t - TM.hud) * .08;
}
function frame(dt) {
if (noGL || lost) return; dt = dt || 0; kareN++; if (mode === 'load' || ortulu) { UI.tick && UI.tick(dt); return; } TIME.tik(dt);
if (VT.on) { V.t += dt; try { VT.render(dt); } catch (x) { hata('vitrin', x); } koru('ses', sesTik, dt); koru('ekran', ekTik, dt); return; }
koru('fon', fonBak);
if (mode === 'mekan' || mode === 'menu' && MK.ac && MK.kara) { V.t += dt; if (MEKAN.on) { mekanCiz(dt); koru('goz', gozle, dt); } koru('ses', sesTik, dt); koru('ekran', ekTik, dt); if (MK.fon) isTik(dt); return; }
const bekle = kesTik(dt), oyna = !TIME.paused && !REPLAY.on && !bekle && !GEZ.on; if (mode === 'menu') koru('menu', menuTik, dt); else if (oyna && (mode === 'fly' || mode === 'end')) { koru('simulate', simulate, dt); koru('karar', kararYavas, dt); }
if (mode === 'fly' && OPS.end && endT < 0 && OPS.end !== endR) BUS.emit('end', OPS.end); if (mode === 'end' && endT > 0 && !REPLAY.on && (endT -= dt) <= 0) koru('rapor', () => { if (SON.on) V.ust = ''; if (UI.report) UI.report(endR); else UI.show('rapor', endR); });
koru('film', cekTik, dt); if (TK.dal && !TIME.paused) koru('tehdit', tkTik, dt); koru('yonetmen', dirTik, TIME.paused ? 0 : dt); const k = REPLAY.on ? REPLAY.dt(dt) : TIME.paused || bekle ? 0 : dt * TIME.k; if (!REPLAY.on && mode !== 'menu') soften(acc / H); if (GEZ.on) { harden(); } else koru('render', render, k, dt); if (KES.ph === 1 && !KES.var && !GEZ.on) koru('kesFoto', kesFoto); koru('ses', sesTik, dt); koru('ekran', ekTik, dt); harden(); if (!GEZ.on && GEZ.L.length) gezTik(); if (mode === 'menu' && UI.ekran === 'menu') isTik(dt);
}
const MEN = { L: [], f: null, t: 5, x: 0, z: 0, y: 0, az: 0, bk: 0, der: null, dt: 1.5, n: 0, rE: null, H: 9 };
function menuYeri(az) { const C = Object.values(YER).filter(q => q.u === 'vatan' && (q.k === 'sehir' || q.k === 'us' || q.k === 'liman')), sx = sin(az), sz = -cos(az); let b = null, bs = -1e9; const R = rng(11); for (const y of C.length ? C.slice(0, 6) : [{ x: 0, z: 0, r: 0 }]) for (let i = 0; i < 70; i++) { const a = R() * 6.283, r = (y.r || 1500) + 900 + R() * 7000, x = y.x + sin(a) * r, z = y.z + cos(a) * r, h = GEO.h(x, z); if (h < 12) continue; let e = 0; for (let j = 0; j < 8; j++) { const q = j * .785; e = max(e, abs(GEO.h(x + sin(q) * 45, z + cos(q) * 45) - h)); } let s = -e * .16 + min(h, 420) * .004; for (const D of [250, 700, 1600, 3200, 7000]) { const g = GEO.h(x + sx * D, z + sz * D); s -= clamp((g - h) / D * 14, -.5, 3); if (g < 1 && D > 600) s += .5; } if (GEO.town && GEO.town(x, z) > .05) s -= 4; const m = GEO.biome(x, z); if (m === 'orman') s -= 3; else if (m === 'us' || m === 'kaya') s -= 1.5; if (s > bs) { bs = s; b = { x, z }; } } return b || { x: C[0] ? C[0].x + 3000 : 0, z: C[0] ? C[0].z : 0 }; }
function menuKur() {
const s = WORLD.sun, az = s ? atan2(s.x, -s.z) : -1.6, y = menuYeri(az), b = MEN.bk = az - (MEN.aci === undefined ? 1.4 : MEN.aci); // the sun stands outside the picture, its light comes from the side
MEN.x = y.x; MEN.z = y.z; MEN.az = az; MEN.y = ground(y.x, y.z); MEN.L = []; MEN.f = null; MEN.t = 0; const S = SIS.siper.arac, fx = sin(b), fz = -cos(b), rx = -fz, rz = fx;
const koy = (t, f, r, h, o) => {
if (!(ARAC.TIP && ARAC.TIP[t])) return null; const x = y.x + fx * f + rx * r, z = y.z + fz * f + rz * r, H = wrap360(b * R2D + h);
const e = mkE(Object.assign({ k: 'kara', type: t, tr: 0, x, z, y: ground(x, z), r: 7, hdg: H, kur: 1, namlu: [H, 0], don: 0, em: 1, hucre: [1, 1, 1, 1, 1, 1], kapak: [0, 0, 0, 0, 0, 0], ates: 99, hasar: 0, hiz: 0, menu: 1 }, o)); egil(e); W.add(e); MEN.L.push(e); return e;
};
MEN.e0 = koy(S.rampa, 0, 0, 220); koy(S.rampa, 46, -27, 215); koy(S.rampa, 88, 31, 205); koy(S.radar, 38, 15, 195); MEN.rE = koy(S.arama || S.radar, 70, -58, 190); koy(S.kkm, 26, -44, 250, { em: 0 });
koy('jip', 9, -15, 235, { r: 3, em: 0 }); koy('jenerator', 30, 27, 200, { r: 3 }); koy('projektor', 16, -26, 60, { r: 2 }); koy('asker', -4.6, 6.4, 335, { r: 1 }); koy('asker', -3.9, 7.5, 350, { r: 1 }); koy('asker', 1.5, -7.4, 80, { r: 1 });
MEN.H = boyut(MEN.e0).h; MEN.T0 = V.t;
}
function menuOnce() { MEN.t = 0; const h = .12; for (let i = 0; i < 38; i++) { menuTik(h, true); try { FX.update(h); } catch (x) { return; } } V.shake = 0; VR.L.length = 0; }
function egil(e) { const d = 4, h = e.hdg * D2R, fx = sin(h), fz = -cos(h), a = ground(e.x + fx * d, e.z + fz * d), b = ground(e.x - fx * d, e.z - fz * d), r = ground(e.x - fz * d * .5, e.z + fx * d * .5), l = ground(e.x + fz * d * .5, e.z - fx * d * .5); Q.hpr(e.hdg, atan2(a - b, 2 * d) * R2D, -atan2(r - l, d) * R2D, e.q); e.y = (a + b + r + l) / 4; }
function menuTik(dt, once) {
W.t += dt; for (const e of MEN.L) if (e.em) e.don = ((e.don || 0) + dt * (e === MEN.rE ? 36 : 60)) % 360; if (!once) { menuDerle(dt); araziDoldur(); } const m = MEN;
if (!m.f) {
if ((m.t -= dt) > 0 || !ready && !once) return; const i = m.n++ % 3, a = m.bk + (flat() ? [-.10, .08, -.04] : [-.24, .20, -.10])[i], D = [820, 1050, 700][i], x = m.x + sin(a) * D, z = m.z - cos(a) * D;
m.f = mkE({ k: 'fuze', type: 'siper2', rol: 'onleme', tr: 0, x, y: ground(x, z) + 8, z, vx: 0, vy: 40, vz: 0, r: 4, faz: 'cikis', yanma: 1, t: 0, age: 0, hdg: a * R2D, mz: a + [1.25, -1.2, .9][i] }); W.add(m.f); return;
}
const f = m.f, h = f.mz; f.t += dt; const T = f.t, p = lerp(88, 40, sstep(1.5, 11, T)) * D2R, v = T < 13 ? min(420, 34 + 15 * T + 1.6 * T * T) : 420; f.vx = sin(h) * cos(p) * v; f.vz = -cos(h) * cos(p) * v; f.vy = sin(p) * v; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
f.yanma = T < 14 ? 1 : max(0, 1 - (T - 14) * 2); f.faz = T < 2 ? 'cikis' : T < 14 ? 'yakit' : 'suzul'; Q.hpr(h * R2D, p * R2D, 0, f.q); if (T > 24) { W.del(f); m.f = null; m.t = 7 + 5 * Math.random(); }
}
function menuCam(c, dt) {
const t = V.t - (MEN.T0 || 0), dik = flat(), a = MEN.bk + PI + .13 * sin(t * .05), H = MEN.H, F = genis(36, 1.25), D = (dik ? H / (2 * tan(F * D2R / 2) * .30) : H / (2 * tan(F * D2R / 2) * .64)) * (1 + .05 * cos(t * .043)), fx = sin(a), fz = -cos(a);
c.x = MEN.x + fx * D; c.z = MEN.z + fz * D; c.y = max(ground(c.x, c.z) + 1.35, MEN.y - 1.5) + .25 + .2 * sin(t * .06); c.fov = F; c.near = .4; const sx = -fz, sz = fx, k = dik ? .8 : -.6; bak(c, MEN.x + sx * k, MEN.y + H * (dik ? .5 : .52), MEN.z + sz * k); c.od = D; c.dof = .34; c.or = 46; c.el = .22;
}
let arazi = true; function araziDoldur() { if (!arazi || !GEO.hzDoldur || !ready || V.t < 3) return; const t = now(); do arazi = GEO.hzDoldur(); while (arazi && now() - t < 4); }
const UCAK = ['f16', 'kaan', 'mig29', 'su35', 'su57', 'j10', 'j35', 'j20'];
function ucakHazir(n) { while (n-- > 0 && UCAK.length) { const t = UCAK.shift(); try { JETS.hook(t); } catch (e) { hata('ucak ' + t, e); } } }
function menuDerle(dt) {
if (!MEN.der && UCAK.length && V.t > 6 && (MEN.dt -= dt) <= 0) { MEN.dt = .7; ucakHazir(1); }
if (!MEN.der || (MEN.dt -= dt) > 0) return; MEN.dt = .12; const o = MEN.der.pop(); if (!o) { MEN.der = null; return; } if (o.parent) try { V.renderer.compile(Object.create(V.scene, { traverse: { value: f => f(o) } }), V.cam); } catch (e) { } }
const VT = { on: false, s: null, cam: null, g: null, e: null, key: '', yaw: .7, pit: .12, z: 1, ya: 0, pa: 0, bos: 9, kur: 1, kurH: 1, kap: 0, kapH: 0, fz: false, R: 6, H: 3, isil: null,
init() {
const s = this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .3, 900); s.background = new THREE.Color(0x070d0d); s.fog = new THREE.FogExp2(0x0c1716, .0085);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }, R = rng(9);
const fl = cv(1024, 1024, (g, w) => { g.fillStyle = '#343a38'; g.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(' + (R() < .55 ? '12,18,17' : '160,178,170') + ',' + R() * .05 + ')'; const q = 3 + R() * 70; g.beginPath(); g.ellipse(R() * w, R() * w, q, q * (.15 + .5 * R()), R() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(10,15,14,.8)'; g.lineWidth = 2.5; for (let i = 0; i <= 6; i++) { const p = i * w / 6; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, w); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); } const c = w / 2; g.strokeStyle = 'rgba(255,182,64,.85)'; g.lineWidth = 5; g.beginPath(); g.arc(c, c, 236, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(c, c, 250, 0, 7); g.stroke(); for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * PI, k = i % 6 ? 8 : 22; g.lineWidth = i % 6 ? 1.5 : 3.5; g.beginPath(); g.moveTo(c + cos(a) * 250, c + sin(a) * 250); g.lineTo(c + cos(a) * (250 + k), c + sin(a) * (250 + k)); g.stroke(); } g.fillStyle = 'rgba(235,240,230,.65)'; g.font = '600 26px sans-serif'; g.textAlign = 'center'; for (let i = 0; i < 4; i++) { g.save(); g.translate(c, c); g.rotate(i * PI / 2); g.fillText(['000', '090', '180', '270'][i], 0, -286); g.restore(); } });
const f = this.fl = new THREE.Mesh(new THREE.PlaneGeometry(56, 56), new THREE.MeshStandardMaterial({ map: fl, roughness: .62, metalness: 0, transparent: true, opacity: .68 })); f.rotation.x = -PI / 2; f.receiveShadow = true; f.renderOrder = 1; const alt = new THREE.Mesh(new THREE.CircleGeometry(420, 40), new THREE.MeshStandardMaterial({ color: 0x16201d, roughness: 1 })); alt.rotation.x = -PI / 2; alt.position.y = -9; s.add(alt); this.alt = alt; const cev = new THREE.Mesh(new THREE.RingGeometry(27, 420, 4, 1, PI / 4), new THREE.MeshStandardMaterial({ color: 0x111614, roughness: 1 })); cev.rotation.x = -PI / 2; cev.position.y = -.02; s.add(cev, f); this.ust = [f, cev];
const sky = cv(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#04080a'); q.addColorStop(.45, '#0a1a1e'); q.addColorStop(.72, '#1e4348'); q.addColorStop(.80, '#5d9a98'); q.addColorStop(.83, '#d9b67a'); q.addColorStop(.85, '#8a6a44'); q.addColorStop(1, '#0a1210'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(220,240,240,' + R() * .6 + ')'; g.fillRect(R() * w, R() * h * .6, 1.3, 1.3); } for (let k = 0; k < 18; k++) { g.fillStyle = 'rgba(' + (k % 2 ? '10,26,30' : '190,170,130') + ',.10)'; g.beginPath(); g.ellipse(R() * w, h * (.5 + .3 * R()), 90 + R() * 160, 3 + R() * 7, 0, 0, 7); g.fill(); } for (const [c, y0, a] of [['#16282a', .845, 26], ['#0a1413', .868, 16]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) { const t = x / w * 2 * PI; g.lineTo(x, h * y0 - a * (sin(t * 3 + a) * .4 + sin(t * 8) * .25 + sin(t * 19 + 1) * .1 + .5)); } g.lineTo(w, h); g.fill(); } for (let i = 0; i < 40; i++) { g.fillStyle = i % 4 ? '#ffcf86' : '#bfeef2'; g.fillRect(R() * w, h * (.873 + .012 * R()), 1.6, 1.6); } });
const sm = new THREE.MeshBasicMaterial({ map: sky, fog: false, side: THREE.BackSide, toneMapped: !!POST.on }); sm.color.multiplyScalar(POST.on ? .42 : 1); const sp = new THREE.Mesh(new THREE.CylinderGeometry(380, 380, 300, 48, 1, true), sm); sp.position.y = 104; s.add(sp);
const kr = new THREE.MeshStandardMaterial({ color: 0x39423f, roughness: .7 }), lm = new THREE.MeshBasicMaterial({ color: 0xfff1d6, fog: false }); lm.color.multiplyScalar(POST.on ? 7 : 1); const kn = cv(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,244,220,.75)'); q.addColorStop(.3, 'rgba(255,240,214,.22)'); q.addColorStop(1, 'rgba(255,240,214,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }); const km = new THREE.MeshBasicMaterial({ map: kn, transparent: true, opacity: .05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, fog: false }); this.kon = [];
for (const [a, r] of [[.6, 30], [2.3, 33], [3.9, 31], [5.4, 34]]) { const x = sin(a) * r, z = cos(a) * r, m = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 13, 8), kr); m.position.set(x, 6.5, z); s.add(m); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.8, .45, .2), lm); l.position.set(x + cos(a) * (i - 1.5) * .95, 13, z - sin(a) * (i - 1.5) * .95); l.lookAt(0, 1, 0); s.add(l); } const kg = new THREE.ConeGeometry(7.5, 27, 24, 1, true); kg.translate(0, -13.5, 0); const k = new THREE.Mesh(kg, km); k.position.set(x, 13, z); v1.set(-x, -11.5, -z).normalize(); k.quaternion.setFromUnitVectors(new V3(0, -1, 0), v1); k.renderOrder = 5; s.add(k); this.kon.push(k); }
const k = this.key1 = new THREE.DirectionalLight(0xffe2b8, 1.55); k.position.set(16, 22, 12); k.castShadow = true; k.shadow.mapSize.setScalar(V.ultra ? 4096 : 1024); const c = k.shadow.camera; c.left = c.bottom = -15; c.right = c.top = 15; c.near = 4; c.far = 70; k.shadow.bias = -.0007; k.shadow.normalBias = .04; s.add(k, k.target, this.hem = new THREE.HemisphereLight(0x7f9cab, 0x24241e, .34)); for (let i = 0; i < 2; i++) { const p = new THREE.PointLight(i ? 0x8fd8ff : 0xffb45a, i ? 1.5 : 1.1, 70, 1.6); p.position.set(i ? -17 : 13, i ? 9 : 4, i ? -14 : -17); s.add(p); }
},
ac(type, o = {}) {
if (!this.s) this.init(); const F = ONL[type] || TAR[type], fz = !!F && !(ARAC.TIP && ARAC.TIP[type]), key = type + '|' + (o.tr || 0); if (o.kur !== undefined) this.kurH = o.kur; if (o.kapak !== undefined) this.kapH = o.kapak; if (key === this.key) return;
if (this.g) { this.s.remove(this.g); if (this.g.userData.dispose) this.g.userData.dispose(); } const T = ARAC.TIP && ARAC.TIP[type] || {}, n = T.hucre || 6, e = this.e = mkE({ k: fz ? 'fuze' : 'kara', type, tr: o.tr || 0, r: 7, hdg: 0, kur: o.kur === undefined ? 1 : o.kur, namlu: [0, 40], don: 0, em: 1, hucre: new Array(n).fill(1), kapak: new Array(n).fill(0), ates: 99, hasar: 0, hiz: 0, faz: 'rampa', yanma: 0, t: 0, mach: 0, h: 0, isi: 0, vitrin: 1, sabit: 1 }); e.id = 0; let g = null; try { g = fz ? ARAC.fuze(type, e) : jetTip(type) ? JETS.make(type, { lod: V.q ? 0 : 1, tr: 0, e }) : HEDEF.TIP && HEDEF.TIP[type] && !(ARAC.TIP && ARAC.TIP[type]) ? HEDEF.make(type, e) : ARAC.make(type, e, { lod: V.q ? 0 : 1 }); } catch (x) { hata('vitrin ' + type, x); } this.g = g || new THREE.Group(); this.key = key; this.fz = fz; this.kur = e.kur;
const J = jetTip(type), L = fz ? F.boy : J ? J.len : T.len || 11, D_ = T.d || {}, h = fz ? 1.1 : D_.vitH || (n > 0 && /_r$/.test(type) ? max(T.hgt || 4, (T.len || 9) * .72) : (T.hgt || 4) * 1.15); this.R = max(L * .56, 1.5); this.H = h; this.g.position.set(0, fz ? .95 + F.cap : J ? J.yG || 2 : 0, 0); this.g.rotation.set(0, PI * .5, 0); this.y0 = this.g.position.y; this.s.add(this.g); this.g.traverse(q => { if (q.isMesh && q.material && !q.material.transparent) { q.castShadow = q.receiveShadow = true; } }); if (fz) this.sehpa(L); else if (this.sh) this.sh.visible = false; try { this.g.updateMatrixWorld(true); } catch (x) { }
},
sehpa(L) { if (!this.sh) { const g = this.sh = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xc58a2e, roughness: .6 }); for (const s of [-1, 1]) { const b = new THREE.Group(); for (const z of [-.45, .45]) { const q = new THREE.Mesh(new THREE.BoxGeometry(.1, 1, .1), m); q.position.set(0, .45, z); q.rotation.x = z * .5; q.castShadow = true; b.add(q); } const u = new THREE.Mesh(new THREE.BoxGeometry(.24, .1, .9), m); u.position.y = .88; u.castShadow = true; b.add(u); b.userData.s = s; g.add(b); } this.s.add(g); } this.sh.visible = true; for (const b of this.sh.children) b.position.x = b.userData.s * L * .27; },
kapat() { this.on = false; if (this.g) { this.s.remove(this.g); if (this.g.userData.dispose) this.g.userData.dispose(); this.g = null; this.key = ''; } },
kamera(fr) { const c = this.cam, W1 = fr ? fr.W : V.w, H1 = fr ? fr.H : V.h, F = fr || FRAME, fw = F.w > 1 ? F.w : W1, fh = F.h > 1 ? F.h : H1, fv = 30, k = tan(fv * D2R / 2), D = max(this.R * 1.14 / (k * fw / H1), max(this.H, this.R * .62) * .80 / (k * fh / H1)) * this.z, ty = this.fz ? 1.05 : this.H * .46, cp = cos(this.pit); c.fov = fv; c.aspect = W1 / H1; c.position.set(sin(this.yaw) * cp * D, max(.35, ty + sin(this.pit) * D), cos(this.yaw) * cp * D); c.lookAt(0, ty, 0); if (F.w > 1) c.setViewOffset(W1, H1, -(F.x + F.w / 2 - W1 / 2), -(F.y + F.h / 2 - H1 / 2), W1, H1); else c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.od = D; },
isik(b) { const U = JETS.kit && JETS.kit.U; if (!U) return; if (b) { JETS.kit.ambient.off = true; this.sv = [U.uSky.value.clone(), U.uHor.value.clone(), U.uGnd.value.clone()]; U.uSky.value.setRGB(.16, .24, .25); U.uHor.value.setRGB(.34, .33, .25); U.uGnd.value.setRGB(.10, .10, .08); } else { JETS.kit.ambient.off = false; if (this.sv) { U.uSky.value.copy(this.sv[0]); U.uHor.value.copy(this.sv[1]); U.uGnd.value.copy(this.sv[2]); } } },
tik(dt) { const e = this.e; if (!e) return; this.bos += dt; const a = kay(12, dt); this.yaw += this.ya * a; this.ya -= this.ya * a; this.pit = clamp(this.pit + this.pa * a, -.03, 1.2); this.pa -= this.pa * a; if (this.bos > 2.5 && !document.documentElement.classList.contains('sakin')) this.yaw += dt * .14 * sstep(2.5, 5, this.bos); this.kur = approach(this.kur, this.kurH, dt * .28); e.kur = this.kur; this.kap = approach(this.kap, this.kapH, dt * .8); for (let i = 0; i < e.kapak.length; i++) e.kapak[i] = clamp(this.kap * (1 + i * .12) - i * .12, 0, 1); e.don = (e.don + dt * 40) % 360; e.t += dt; const u = this.g.userData.update; if (u) try { u.call(this.g.userData, e, dt); } catch (x) { hata('vitrin update', x); } },
ciz() { const r = V.renderer, t = VT, g = t.g, ayna = V.q > 0 && !t.fz; r.autoClear = true; if (ayna) { /* the wet ground: the thing once more, upside down, then the floor over it */ const L = t.s.children, sv = []; for (const o of L) { if (o !== g && !o.isLight) { sv.push(o, o.visible); o.visible = false; } } g.scale.y = -1; g.position.y = -t.y0; const sh = r.shadowMap.enabled; r.shadowMap.autoUpdate = false; r.render(t.s, t.cam); r.shadowMap.autoUpdate = true; r.shadowMap.enabled = sh; g.scale.y = 1; g.position.y = t.y0; for (let i = 0; i < sv.length; i += 2) sv[i].visible = sv[i + 1]; const bg = t.s.background; t.s.background = null; r.autoClear = false; r.render(t.s, t.cam); t.s.background = bg; } else r.render(t.s, t.cam); r.autoClear = false; },
render(dt, fr) { if (!this.g) return; this.tik(dt); this.kamera(fr); const r = V.renderer, ex = r.toneMappingExposure, X = V.cam, ox = V.org.x, oy = V.org.y, oz = V.org.z; this.isik(true); r.toneMappingExposure = 1; PS.dt = dt || .0001; PS.stil = 0; PS.dof = V.q > 0 ? .45 : 0; PS.od = this.od; PS.film = PS.bant = PS.blur = 0; PS.poz = 1; POST.set(PS); V.cam = this.cam; try { POST.render(this.ciz, 'vitrin'); } finally { V.cam = X; r.toneMappingExposure = ex; this.isik(false); V.org.x = ox; V.org.y = oy; V.org.z = oz; } }
};
function vitrin(t, o) { if (!t) { if (!VT.on) return; VT.kapat(); if (mode === 'vitrin') { mode = VT.mode0; } kesme(); taze = true; return; } VT.ac(t, o); if (!VT.on) { VT.on = true; VT.yaw = .72; VT.pit = .11; VT.z = 1; VT.bos = 9; VT.mode0 = mode; if (mode !== 'fly') mode = 'vitrin'; V.g && V.g.clearRect(0, 0, V.w, V.h); kesme(); } }
let mekM = '';
const MK = { n: 0, ac: false, fon: false, ad: '', o: null, fr: null, sk: null, kar: 0, kara: false, ist: null, ust: null, alt: null, hz: 0, ms: 0, adim: 0, actik: -1e9, soz: null, sozAd: '' };
const HUB = { karargah: 1, atolye: 1 }, HUBON = { gazete: 1 }, HUBSON = { menu: 1, kur: 1, oyun: 1, rapor: 1 };
const YOLA = { karargah: 'Karargâh', basin: 'Basın salonu', makam: 'Makam odası', hat: 'Görüşme odası', siginak: 'Metro sığınağı', meydan: 'Şehir meydanı', hastane: 'Hastane bahçesi', okul: 'Okul bahçesi', pazar: 'Balıkçı pazarı', mevzi: 'Mevzi' };
const sure = ms => new Promise(r => setTimeout(r, ms));
function perde(ust, on, sn, yazi) {
const k = ust ? 'ust' : 'alt';
let d = MK[k];
if (!d) {
if (!on) return;
d = MK[k] = document.createElement('div');
d.id = ust ? 'mkust' : 'mkalt';
d.style.cssText = 'position:fixed;inset:0;background:#040706;opacity:0;display:none;' + (ust ? 'z-index:7;place-items:center;text-align:center;color:#efe6d0' : 'pointer-events:none');
if (ust) document.body.append(d);
else { const c = V.renderer.domElement; c.parentNode.insertBefore(d, c.nextSibling); }
}
clearTimeout(d._t);
if (on) {
if (ust) d.innerHTML = yazi ? '<div style="transition:opacity .4s .12s,transform 1.6s ease-out;opacity:0;transform:translateY(6px)"><div style="font-size:clamp(22px,4.2vw,40px);font-weight:600;letter-spacing:.04em;line-height:1.15">' + yazi[0] + '</div><div style="width:54px;height:2px;background:#ffb640;margin:14px auto 12px"></div><div style="font-size:clamp(13px,1.7vw,17px);opacity:.72;letter-spacing:.06em">' + yazi[1] + '</div></div>' : '';
d.style.display = ust ? 'grid' : 'block';
if (ust) d.style.pointerEvents = 'auto';
d.style.transition = sn && !off ? 'opacity ' + sn + 's ease-in' : 'none';
void d.offsetWidth;
d.style.opacity = 1;
const q = d.firstElementChild;
if (q) { q.style.opacity = 1; q.style.transform = 'none'; }
return;
}
if (d.style.display === 'none') return;
d.style.pointerEvents = 'none';
if (!sn || off) { d.style.opacity = 0; d.style.display = 'none'; return; }
d.style.transition = 'opacity ' + sn + 's ease-out';
void d.offsetWidth;
d.style.opacity = 0;
d._t = setTimeout(() => { d.style.display = 'none'; }, sn * 1000 + 60);
}
function mekYazi(ad, o) {
let a = YOLA[ad] || '', b = '';
try {
const O = KOMUT.O;
if (O && O.etk === 'kesif') a = 'Keşif masası';
if (O && O.etk === 'tatbikat') a = 'Tatbikat alanı';
b = KOMUT.gun + '. gün, ' + (o.tod === 'aksam' ? 'akşam' : ['ikindi', 'öğleden sonra', 'öğle', 'sabah'][clamp(KOMUT.hak, 0, 3)]);
} catch (x) { }
return [a, b];
}
const mekanRes = () => { const r = V.renderer; r.autoClear = true; r.render(MEKAN.scene, MEKAN.cam); r.autoClear = false; };
const MF = { x: 0, y: 0, w: 1, h: 1 };
function mekCerceve() { if (FRAME.w > 1) return FRAME; MF.w = V.w; MF.h = MK.fon ? V.h : V.h * (flat() ? .56 : .66); return MF; }
function mekanCiz(dt) {
if (!MEKAN.scene) return;
const r = V.renderer, X = V.cam, ex = r.toneMappingExposure, Y = MEKAN.yer || {}, ox = V.org.x, oy = V.org.y, oz = V.org.z;
try { MEKAN.tik(dt); MEKAN.kur(dt, mekCerceve()); } catch (x) { hata('mekan tik', x); }
const c = MEKAN.cam, p = c.position, q = c.quaternion;
if (!isFinite(p.x + p.y + p.z + q.x + q.w + c.fov)) { p.set(0, 1.7, 4); c.quaternion.set(0, 0, 0, 1); c.fov = 46; MEKAN.kes = 1; c.updateProjectionMatrix(); c.updateMatrixWorld(); }
r.toneMappingExposure = 1; PS.dt = dt || .0001; PS.stil = 0; PS.dof = V.q > 0 ? (MEKAN.cek === 'genel' ? .2 : .62) : 0; PS.od = MEKAN.od; PS.film = PS.bant = PS.blur = 0; PS.poz = Y.poz || 1; POST.set(PS);
V.cam = c;
try { POST.render(mekanRes, 'vitrin'); } catch (x) { hata('mekan ciz', x); }
finally { V.cam = X; r.toneMappingExposure = ex; V.org.x = ox; V.org.y = oy; V.org.z = oz; }
}
const MALAN = ['scene', 'yer', 'L', 'ad', 'o', 'kim'];
function mekSakla() {
const d = {};
for (const k of MALAN) d[k] = MEKAN[k];
MK.sk = { d, gun: KOMUT.gun, q: qKat(), ad: MK.ad, tod: (MK.o || {}).tod };
MEKAN.scene = MEKAN.yer = MEKAN.kim = null; MEKAN.L = []; MEKAN.on = false;
}
function mekSakAt() {
const s = MK.sk; if (!s) return; MK.sk = null;
const c = { on: MEKAN.on }; for (const k of MALAN) c[k] = MEKAN[k];
Object.assign(MEKAN, s.d);
try { MEKAN.kapat(); } catch (x) { hata('mekan at', x); }
Object.assign(MEKAN, c);
}
const qKat = () => V.q + (V.ultra ? .5 : 0);
const mekSakVar = (ad, o) => { const s = MK.sk; return !!s && s.ad === ad && s.gun === KOMUT.gun && s.q === qKat() && s.tod === o.tod; };
function mekSakAl(ad, o) {
const s = MK.sk; if (!s) return false;
if (!mekSakVar(ad, o)) { mekSakAt(); return false; }
MK.sk = null; MEKAN.kapat(); Object.assign(MEKAN, s.d); MEKAN.cek = 'genel'; MEKAN.cekT = 0; MEKAN.kes = 1; MEKAN.on = true; return true;
}
function mekSira(ad, o) {
const L = [], f = MEKAN.kisiEkle;
let ok = false;
MEKAN.kisiEkle = (p, s, k) => { L.push([p, s, k]); return null; };
try { ok = MEKAN.ac(ad, o); } finally { MEKAN.kisiEkle = f; }
return ok ? L : null;
}
function cizildi() {
const g = V.renderer.getContext(), s = !off && g.fenceSync && g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
if (!s) { bitsin(); return tick0(); }
g.flush();
const t0 = now();
return new Promise(res => {
const f = () => {
if (lost || g.isContextLost() || now() - t0 > 9000 || g.getSyncParameter(s, g.SYNC_STATUS) === g.SIGNALED) { try { g.deleteSync(s); } catch (x) { } res(); return; }
setTimeout(f, 10);
};
setTimeout(f, 4);
});
}
const IS = { on: false, L: [], bit: new Set(), a: null, t: 0, el: 0, say: 0, sus: 0, zor: false };
MEKAN.parcali = 14; // the places cut their work into pieces of so many milliseconds: MEKAN.yer.isler
const isAd = (ad, o) => ad + '|' + qKat() + '|' + (o.tod || '') + '|' + (/yagmur|firtina|kar/.test(o.wx || '') ? o.wx : '');
const fonO = () => ({ tod: KOMUT.gun % 3 === 0 ? 'aksam' : 'gunduz', wx: 'acik' }), kapak = () => mode === 'menu' && UI.ekran === 'menu' && !busy && !(navigator.deviceMemory < 3);
function isListe() {
const L = [], wx = (KOMUT.durum() || {}).wx, tod = KOMUT.gun % 3 === 0 ? 'aksam' : 'gunduz';
const koy = ad => { const o = { tod, wx }; if (MEKAN.TIP[ad] && !IS.bit.has(isAd(ad, o)) && !L.some(a => a.ad === ad)) L.push({ ad, o }); };
for (const p of KOMUT.plan()) {
if (p.durum && p.durum !== 'acik') continue;
if (p.yer) { for (const y of Array.isArray(p.yer) ? p.yer : Object.keys(p.yer)) koy(typeof y === 'string' ? y : y.id); } else koy(p.mekan);
}
return L;
}
function isIcin(f) {
const d = { on: MEKAN.on, cek: MEKAN.cek, cekT: MEKAN.cekT, t: MEKAN.t, kes: MEKAN.kes }, a = IS.a;
for (const k of MALAN) d[k] = MEKAN[k];
if (a.d) Object.assign(MEKAN, a.d); else { MEKAN.scene = MEKAN.yer = MEKAN.kim = null; MEKAN.L = []; MEKAN.on = false; }
try { return f(); }
finally { if (IS.a) { a.d = {}; for (const k of MALAN) a.d[k] = MEKAN[k]; } Object.assign(MEKAN, d); }
}
function isDevral(ad, o) {
const a = IS.a; if (!a || !a.tut || a.ad !== ad || a.o.tod !== o.tod || !a.d || !a.d.scene || o.kisiler && o.kisiler.length || kayipta()) return;
if (a.f) try { V.renderer.getContext().deleteSync(a.f); } catch (x) { }
mekSakAt(); a.d.o = a.o; MK.sk = { d: a.d, gun: KOMUT.gun, q: qKat(), ad, tod: o.tod, P: a.P }; IS.a = null; IS.t = .3;
}
function isAt() {
if (!IS.a) return;
if (IS.a.f) try { V.renderer.getContext().deleteSync(IS.a.f); } catch (x) { }
if (IS.a.d) isIcin(() => { try { MEKAN.kapat(); } catch (x) { hata('isin at', x); } });
IS.a = null; IS.t = .3;
}
function isTik(dt) {
if (busy || kayipta() || MK.ac || document.hidden || typeof KOMUT === 'undefined' || !KOMUT.acik || !(HUB[UI.ekran] || HUBON[UI.ekran] || kapak()) || KOMUT.O) { if (IS.a) isAt(); return; }
if (now() - MK.actik < 1800 && !IS.zor) return; // the curtain is just going up: no other work now
if ((IS.t -= dt) > 0 || !IS.zor && (off || V.t - max(DIR.girdi, IS.el) < (kapak() ? .5 : 1.1))) return;
const r = V.renderer;
if (!IS.a && kapak()) {
const o = fonO(); if (mekSakVar('karargah', o) || MEKAN.scene) { IS.t = .5; return; }
if (MK.sk) mekSakAt(); if (IS.kapak === isAd('karargah', o) + KOMUT.gun + (IS.nk > 2)) return;
IS.kapak = isAd('karargah', o) + KOMUT.gun + ((IS.nk = (IS.nk || 0) + 1) > 2); const a = IS.a = { ad: 'karargah', o, tut: true, k: isAd('karargah', o), ph: 0, d: null, P: null, L: null, i: 0, f: null, t: now() }; mekProgOnce();
try { isIcin(() => { a.P = mekSira('karargah', Object.assign({ kisiler: [], fon: 1 }, o)); }); } catch (x) { hata('isin kapak', x); a.P = null; }
if (!a.P) isAt(); return;
}
if (!IS.a) {
if (IS.gun !== KOMUT.gun + '|' + qKat() + '|' + KOMUT.hak) { IS.gun = KOMUT.gun + '|' + qKat() + '|' + KOMUT.hak; IS.L = isListe(); }
const q = IS.L.shift();
if (!q) { if (UCAK.length) { ucakHazir(1); IS.t = .7; } else IS.t = 1.5; return; }
if (IS.bit.has(isAd(q.ad, q.o))) return;
const a = IS.a = { ad: q.ad, k: isAd(q.ad, q.o), ph: 0, d: null, P: null, L: null, i: 0, f: null, t: now() };
const p = { id: 'isin', ad: '', tip: q.ad === 'mevzi' ? 'er' : 'doktor', cins: 'e', yas: 40, ton: 1, tohum: 7 };
mekProgOnce();
try { isIcin(() => { a.P = mekSira(q.ad, Object.assign({ kisiler: [p], etk: '' }, q.o)); }); } catch (x) { hata('isin ' + q.ad, x); a.P = null; }
if (!a.P) { IS.bit.add(a.k); isAt(); }
return;
}
const a = IS.a;
try {
if (a.ph === 0) { a.ph = 1; const p = a.P.shift(); if (p) isIcin(() => MEKAN.kisiEkle(...p)); return; }
if (a.ph === 1 && a.d.yer && a.d.yer.isler && a.d.yer.isler.length) { isIcin(() => MEKAN.yer.isler.shift()()); return; }
if (a.ph === 1) { a.L = malzemeler(a.d.scene); a.ph = 2; return; }
if (a.ph === 2) {
const t = now(); let part = null;
const px = Object.create(a.d.scene, { traverse: { value: f => f(part) } });
while (a.i < a.L.length && now() - t < 5) { part = a.L[a.i++]; r.compile(px, MEKAN.cam || V.cam); }
if (a.i >= a.L.length) { a.ph = 3; a.t = now(); }
return;
}
if (a.ph === 3) {
const g = r.getContext(), x = g.getExtension('KHR_parallel_shader_compile');
if (x && now() - a.t < 12000) for (const p of r.info.programs) if (p.program && !p._kal && !g.getProgramParameter(p.program, x.COMPLETION_STATUS_KHR)) return;
a.ph = 4;
isIcin(() => {
MEKAN.kur(.016, mekCerceve());
POST.kose(() => { const e = r.toneMappingExposure; r.toneMappingExposure = 1; r.autoClear = true; try { r.render(MEKAN.scene, MEKAN.cam); } finally { r.autoClear = false; r.toneMappingExposure = e; } });
});
a.f = g.fenceSync ? g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0) : null; g.flush(); a.t = now();
return;
}
const g = r.getContext();
if (a.f && now() - a.t < 9000 && g.getSyncParameter(a.f, g.SYNC_STATUS) !== g.SIGNALED) return;
mekProg(); IS.bit.add(a.k); IS.say++; if (a.tut) { if (a.f) try { g.deleteSync(a.f); } catch (x) { } a.d.o = a.o; MK.sk = { d: a.d, gun: KOMUT.gun, q: qKat(), ad: a.ad, tod: a.o.tod }; IS.a = null; IS.t = .5; return; } isAt();
} catch (x) { hata('isin', x); IS.bit.add(a.k); isAt(); }
}
async function mekan(ad, o, yeni) {
if (!ad) return mekanKapa();
MK.adim = now();
const p = mekanAc(ad, o, yeni); MK.soz = p; MK.sozAd = ad;
let ok = false; try { ok = await p; } catch (x) { hata('mekan ' + ad, x); if (MK.soz === p) mekanKapa(true); }
for (let i = 0; !ok && i < 4 && MK.soz !== p && MK.sozAd === ad && MK.ac; i++) try { ok = await MK.soz; } catch (x) { }
return ok;
}
async function mekanAc(ad, o, yeni) {
if (busy || noGL || typeof MEKAN === 'undefined' || !(yeni || mode === 'menu' || mode === 'vitrin' || mode === 'mekan' || mode === 'end')) return false;
o = o || {};
if (!yeni) isDevral(ad, o);
isAt();
const n = ++MK.n, t0 = now(), eski = () => n !== MK.n, fon = !!o.fon || !(o.kisiler && o.kisiler.length), onceF = MK.fon;
MK.ac = true; MK.kara = !!MK.kar || !!yeni; MK.kar = 0;
if (VT.on) vitrin(false);
if (mode !== 'mekan') { mekM = mode; MK.fr = Object.assign({}, FRAME); }
if (yeni) perde(!fon, true, 0);
else if (fon) perde(false, true, .16);
else { perde(true, true, .26, mekYazi(ad, o)); perde(false, false); }
MK.sus = !!o.sus;
if (SND.mekan && !o.sus) SND.mekan(ad, Object.assign({ fon, yeni }, o));
if (off || yeni) await tick0(); else if (!MK.kara) await sure(fon ? mekSakVar(ad, o) ? 110 : 170 : 300);
while (kayipta() && !eski() && now() - t0 < 25000) await sure(80); // the picture memory is gone just now: it comes back in a moment
if (eski()) return false; MK.adim = now();
MK.kara = true;
let ok = false, sira = null; const yarim = MK.sk && fon && mekSakVar(ad, o) ? MK.sk.P : null; if (!yarim) mekProgOnce();
try {
if (MEKAN.scene && onceF && !fon && !yeni && V.q > 0 && !(navigator.deviceMemory < 3)) mekSakla();
if (yarim && mekSakAl(ad, o)) { ok = true; sira = yarim; } else ok = fon && mekSakAl(ad, o) ? 2 : !lost && !!(sira = mekSira(ad, o));
} catch (x) { hata('mekan ' + ad, x); }
if (!ok) { mekanKapa(); perde(true, false, .4); perde(false, false, .4); return false; }
MEKAN.on = false; mode = 'mekan'; MK.fon = fon; MK.ad = ad; MK.o = o;
if (V.g) { V.g.clearRect(0, 0, V.w, V.h); V.gDolu = false; }
try {
for (const p of sira || []) { await tick0(); if (eski()) return false; MK.adim = now(); MEKAN.kisiEkle(...p); }
for (const L = MEKAN.yer && MEKAN.yer.isler; L && L.length;) { await tick0(); if (eski()) return false; MK.adim = now(); L.shift()(); }
MEKAN.kur(.016, mekCerceve());
if (ok !== 2) { await derle(MEKAN.scene, 0, 0, '', false, MEKAN.cam); if (eski()) return false; }
MK.adim = now(); kesme(); mekanCiz(.016); await cizildi(); if (eski()) return false; MK.adim = now(); mekProg();
if (ok !== 2) IS.bit.add(isAd(ad, o));
} catch (x) { hata('mekan', x); }
if (eski() || !MEKAN.scene) return false;
const kalan = off || fon || yeni ? 0 : 1150 - (now() - t0);
if (kalan > 0) { await sure(kalan); if (eski() || !MEKAN.scene) return false; }
MK.actik = now(); MK.ms = Math.round(now() - t0); MK.ac = MK.kara = false; MEKAN.on = true; MEKAN.cekT = 0; MEKAN.kes = 1; kesme(); last = 0; taze = true;
if (off) { perde(true, false); perde(false, false); } else setTimeout(() => { if (!eski()) { perde(true, false, .7); perde(false, false, fon ? .5 : .8); } }, fon ? 20 : 50);
return true;
}
function mekProgOnce() { MK.p0 = new Set(V.renderer.info.programs || []); }
function mekProg() { const L = V.renderer.info.programs || []; for (const p of L) if (!p._kal && !(MK.p0 && MK.p0.has(p))) {
p._kal = 1; p.usedTimes++;
const g = V.renderer.getContext(); if (!lost && !g.getProgramParameter(p.program, g.LINK_STATUS)) hata('shader ' + p.name + ' ' + String(p.cacheKey).slice(0, 24), g.getShaderInfoLog(p.fragmentShader) || g.getProgramInfoLog(p.program));
} }
function mekanKapa(sus, sakla) {
const var_ = MK.ac || MEKAN.scene, fon = MK.fon; MK.n++; MK.ac = MK.kara = false; if (!var_) return;
try { if (sakla && MEKAN.on) { mekSakAt(); mekSakla(); } else MEKAN.kapat(); } catch (x) { hata('mekan at', x); }
if (mode === 'mekan') mode = mekM === 'vitrin' ? 'menu' : mekM;
if (MK.fr) { Object.assign(FRAME, MK.fr); MK.fr = null; }
MK.fon = false; MK.ad = ''; MK.o = null; MEKAN.on = false; kesme(); taze = true;
if (SND.mekan) SND.mekan(null, { fon });
if (sus || off) { perde(true, false); perde(false, false); return; }
if (fon) { perde(false, true, 0); MK.kar = now(); return; }
perde(true, true, 0); MK.kar = now();
}
async function mekYenile() {
isAt(); IS.bit.clear(); IS.gun = ''; mekSakAt(); if (!MK.ad || !(MK.ac || MEKAN.scene)) return;
const k = MEKAN.kim && MEKAN.kim.id, c = MEKAN.cek, ad = MK.ad, o = MK.o;
if (await mekan(ad, o, true) && k) { MEKAN.konus(k, .1); if (c !== 'konusan') MEKAN.kamera(c); }
}
function mekSoz(id) {
try {
const O = KOMUT.O; if (!O) return '';
const q = KOMUT.soru(); if (!q || q.kisi.id !== id) return '';
return O.secildi && O.log.length ? O.log[O.log.length - 1].yanit : q.txt;
} catch (x) { return ''; }
}
function mekKulak() {
const f = MEKAN.konus, g = MEKAN.cevap;
MEKAN.konus = function (id, sn, duygu) {
const r = f.call(this, id, sn, duygu), k = this.kisi(id);
if (k && SND.soyle) try { SND.soyle(k.p, sn, { duygu, txt: sn > .3 ? mekSoz(id) : '', yer: this.ad }); } catch (x) { hata('soyle', x); }
return r;
};
MEKAN.cevap = function () { if (SND.soyle) SND.soyle(null); return g.call(this); };
}
function fonBak() {
if (busy || lost || MK.ac) return;
if (mode === 'fly' || mode === 'end') { if (acikMi(MK.alt) || acikMi(MK.ust)) ortuBak(true); return; } // no curtain over a battle, whoever drew it
const e = UI.ekran, istek = MK.ist === false ? false : !!HUB[e];
if (!HUB[e]) MK.ist = null;
if (MK.fon && MK.sus && HUB[e] && MEKAN.on) { MK.sus = false; MK.o.sus = 0; if (SND.mekan) SND.mekan(MK.ad, Object.assign({ fon: true }, MK.o)); }
if ((istek || HUBON[e] && KOMUT.acik) && !MEKAN.scene && mode === 'menu' && ready && now() > MK.hz) {
const tod = fonO().tod;
if (MK.kar) { perde(false, true, 0); perde(true, false, .45); }
mekan('karargah', { tod, wx: 'acik', kisiler: [], fon: 1, sus: HUBON[e] ? 1 : 0 }).then(ok => { if (!ok && !MEKAN.scene) MK.hz = now() + 20000; }, x => hata('fon', x));
return;
}
if (MK.fon && MEKAN.scene && (HUBSON[e] || MK.ist === false)) { const k = e === 'menu' && !(navigator.deviceMemory < 3); /* back on the title: the room waits for the next click */ mekanKapa(false, k); if (!k) mekSakAt(); }
if (MK.kar && now() - MK.kar > 60) { MK.kar = 0; perde(true, false, .5); perde(false, false, .6); if (HUBSON[e] && e !== 'menu') mekSakAt(); }
}
const acikMi = d => !!d && !d.hidden && d.isConnected && d.style.display !== 'none' && d.style.opacity !== '0', kimlik = i => document.getElementById(i), govde = k => !!document.body && document.body.classList.contains(k);
const kayipta = () => { if (lost) return true; try { return !!V.renderer && V.renderer.getContext().isContextLost(); } catch (x) { return false; } };
const NB = { t: 0, son: 0, say: 0, L: {}, log: [] }, SAVAS_ALTI = { karargah: 1, atolye: 1, gazete: 1, gorusme: 1, aday: 1, havamasa: 1, menu: 1, kur: 1, sefer: 1, final: 1 };
const ORTU = [
{ ad: 'isim perdesi', var: () => acikMi(MK.ust), izin: () => mode !== 'fly' && mode !== 'end' && (MK.ac || !!MK.kar && now() - MK.kar < 900), kaldir() { if (!MK.ac) MK.kar = 0; perde(true, false, .25); } },
{ ad: 'masa perdesi', var: () => acikMi(MK.alt), izin: () => mode !== 'fly' && mode !== 'end' && (MK.ac || !!MK.kar && now() - MK.kar < 900), kaldir() { if (!MK.ac) MK.kar = 0; perde(false, false, .25); } },
{ ad: 'kesme', var: () => !!KES.ph || !!KES.el && KES.el.style.display !== 'none', izin: () => KES.ph > 0 && kareN - KES.kn < 4 && now() - KES.son < 4000 && (now() - KES.bas < 15000 || kareN - KES.k0 < 200), kaldir() { const f = KES.f; KES.ph = 1; kesSil(); if (f) f(); } },
{ ad: 'giris', var: () => govde('girde'), izin: () => GIR.on && mode === 'fly', kaldir() { girisSil(); document.body.classList.remove('girde'); if (GIR.el) GIR.el.classList.remove('ac'); } },
{ ad: 'film hali', var: () => V.ust === 'film' && mode === 'fly', izin: () => GIR.on || REPLAY.on || !!DIR.s || !!V.kam, kaldir() { V.ust = ''; } },
{ ad: 'film cubugu', var: () => govde('filmoyna') || acikMi(kimlik('film')), izin: () => REPLAY.on, kaldir() { document.body.classList.remove('filmoyna'); const f = kimlik('film'); if (f) f.hidden = true; } },
{ ad: 'yukleme', var: () => acikMi(kimlik('yuk')), izin: () => !ready || busy || mode === 'load' || !!(kimlik('brg') && !kimlik('brg').disabled) || kimlik('yuk').classList.contains('git') && now() - (NB.git = NB.git || now()) < 900, kaldir(n) { NB.git = 0; UI.loading(1, ''); if (n > 1) { if (UI.brifKapat) UI.brifKapat(); kimlik('yuk').hidden = true; } } },
{ ad: 'kayip yazisi', var: () => { const h = kimlik('hata'); return acikMi(h) && /Görüntü kayboldu/.test(h.textContent); }, izin: kayipta, kaldir() { if (UI.lost) UI.lost(false); } },
{ ad: 'masa ekrani', var: () => mode === 'fly' && !!SAVAS_ALTI[UI.ekran], izin: () => busy, kaldir() { UI.show('oyun'); } },
{ ad: 'savas ekrani', var: () => mode === 'menu' && UI.ekran === 'komuta', izin: () => busy || !ready, kaldir() { UI.show('menu'); } }
];
function bosOrtu() {
if (mode !== 'fly' || busy) return null;
for (const d of document.body.children) {
if (d.hidden || d.tagName === 'CANVAS' || d.tagName === 'SCRIPT' || d.tagName === 'STYLE' || d === KES.el || d === MK.alt || d === MK.ust || d.childElementCount || d.textContent) continue;
const c = getComputedStyle(d); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .6 || c.position !== 'fixed' && c.position !== 'absolute') continue;
const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c.backgroundColor); if (!m || (m[4] === undefined ? 1 : +m[4]) < .6 || +m[1] + +m[2] + +m[3] > 150) continue;
const q = d.getBoundingClientRect(); if (q.width > V.w * .9 && q.height > V.h * .9) return d;
}
return null;
}
function ortuBak(hemen) {
for (const o of ORTU) {
let kotu = false; try { kotu = o.var() && !o.izin(); } catch (x) { hata('nobet ' + o.ad, x); }
if (!kotu) { NB.L[o.ad] = 0; continue; }
const n = NB.L[o.ad] = (NB.L[o.ad] || 0) + 1; if (n < 2 && !hemen) continue;
NB.say++; if (NB.log.length < 40) NB.log.push(o.ad + ' ' + mode + ' ' + UI.ekran); if (n < 6) console.warn('nöbet: "' + o.ad + '" kaldırıldı', mode, UI.ekran);
try { o.kaldir(n - 1); taze = true; } catch (x) { hata('nobet ' + o.ad, x); }
}
}
function nobet() {
if (document.hidden || noGL) { NB.son = 0; return; }
const t = now(), d = NB.son ? t - NB.son : 0; NB.son = t; if (d > 3000) return; /* the page slept or the machine was busy: look again first */
const y = kimlik('yuk'); if (y && (y.hidden || !y.classList.contains('git'))) NB.git = 0;
ortuBak(); if (kayipta()) return;
try { const b = bosOrtu(); if (b && NB.bos === b) { b.style.display = 'none'; NB.say++; console.warn('nöbet: boş örtü kaldırıldı', b.id || b.className); } NB.bos = b; } catch (x) { hata('nobet bos', x); }
if (MK.ac && t - MK.adim > 26000) { console.warn('nöbet: mekân açılamadı', MK.ad); mekanKapa(true); }
if (mode === 'fly' && !busy && !TIME.paused && !off && t - GZ.kare > 4000 && GZ.kare) { GZ.kare = t; console.warn('nöbet: resim durdu'); acc = 0; last = 0; taze = true; }
}
const GZ = { t: 0, b: null, f: null, w: 0, n: 0, lv: 0, a: null, ort: -1, en: -1, kare: 0, iyi: 0, log: [] }, GZS = 5;
function gozSil() { GZ.b = GZ.f = null; GZ.n = 0; }
function gozle(real) {
GZ.kare = now(); const g = V.renderer.getContext(); if (!g.fenceSync || !g.getBufferSubData || kayipta()) return;
if (GZ.f) {
if (g.getSyncParameter(GZ.f, g.SYNC_STATUS) !== g.SIGNALED) return;
g.deleteSync(GZ.f); GZ.f = null; g.bindBuffer(g.PIXEL_PACK_BUFFER, GZ.b); g.getBufferSubData(g.PIXEL_PACK_BUFFER, 0, GZ.a, 0, GZ.w * 4 * GZS); g.bindBuffer(g.PIXEL_PACK_BUFFER, null);
let s = 0, m = 0, n = 0; for (let i = 0, a = GZ.a, e = GZ.w * 4 * GZS; i < e; i += 12) { const v = a[i] * .3 + a[i + 1] * .5 + a[i + 2] * .2; s += v; if (v > m) m = v; n++; } GZ.ort = s / n; GZ.en = m; gozKarar(); return;
}
if ((GZ.t -= real) > 0) return; GZ.t = .8;
const w = min(g.drawingBufferWidth, 4096), h = g.drawingBufferHeight; if (w < 8 || h < 8) return;
if (!GZ.b || GZ.w !== w) { if (GZ.b) g.deleteBuffer(GZ.b); GZ.b = g.createBuffer(); GZ.w = w; GZ.a = new Uint8Array(w * 4 * GZS); g.bindBuffer(g.PIXEL_PACK_BUFFER, GZ.b); g.bufferData(g.PIXEL_PACK_BUFFER, w * 4 * GZS, g.STREAM_READ); }
V.renderer.setRenderTarget(null); g.bindBuffer(g.PIXEL_PACK_BUFFER, GZ.b); for (let i = 0; i < GZS; i++) g.readPixels(0, floor(h * (.14 + .18 * i)), w, 1, g.RGBA, g.UNSIGNED_BYTE, i * w * 4); g.bindBuffer(g.PIXEL_PACK_BUFFER, null);
GZ.f = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush();
}
function gozKarar() {
const gece = mode === 'mekan' || WORLD.env && WORLD.env.night > .25, kara = gece ? GZ.ort < 1.2 && GZ.en < 5 : GZ.ort < 6 && GZ.en < 26;
if (!kara) { GZ.n = 0; if (GZ.lv && ++GZ.iyi > 60) { GZ.lv = 0; GZ.iyi = 0; } return; }
GZ.iyi = 0; if (++GZ.n < 3) return; GZ.n = 0; gozOnar();
}
function gozOnar() {
const k = ++GZ.lv; if (k > 5) return; const N = ['', 'hedefler yeniden kuruldu', 'kalite 0', 'son işlem kapatıldı', 'kamera ve hava yeniden kuruldu', 'olmadı']; GZ.log.push(k); console.warn('nöbet: resim kara (' + GZ.ort.toFixed(1) + '), ' + N[k], mode, V.view, V.q);
try {
const r = V.renderer; if (!(r.toneMappingExposure > .02 && r.toneMappingExposure < 50)) r.toneMappingExposure = 1; r.resetState(); r.setScissorTest(false); r.setRenderTarget(null); r.shadowMap.needsUpdate = true; ES.w = 0;
if (k === 2 && V.q) { quality(0); if (UI.note) UI.note('Görüntü sadeleştirildi'); } if (k === 3) POST.kapat('kara');
if (k === 1 || k === 2) if (POST.on) { POST.kapat('onar'); POST.ac(); }
if (k === 4) { const c = OPS.S && OPS.S.cfg || {}; WORLD.set({ tod: c.tod || 'gunduz', wx: c.wx || 'parcali', now: true }); if (mode === 'fly') { if (DIR.s) dirBit(true); girisSil(); view('komuta'); } V.scene.traverseVisible(o => { for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) m.needsUpdate = true; }); }
resize(); gozSil(); kesme(); taze = true; last = 0;
} catch (x) { hata('goz onar', x); }
}
const GEZ = { on: false, L: [] }, RS = new Map();
function resim(o) {
const w = o.w || 320, h = o.h || 200, k = o.key || (o.type ? 't|' + o.type + '|' + (o.yaw || 0) + '|' + (o.kur === undefined ? 1 : o.kur) + '|' + w + 'x' + h : ''); if (k && RS.has(k)) { const c = RS.get(k); if (o.bitti && c.hazir) o.bitti(c); return c; } const c = document.createElement('canvas'); c.width = w; c.height = h; c.hazir = false; if (k) { RS.set(k, c); if (RS.size > 60) RS.delete(RS.keys().next().value); } GEZ.L.push({ o, c }); return c;
}
const kopya = (c, w, h) => { const s = V.renderer.domElement, W1 = s.width, H1 = s.height, a = w / h; let sw = W1, sh = W1 / a; if (sh > H1) { sh = H1; sw = H1 * a; } const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, (W1 - sw) / 2, (H1 - sh) / 2, sw, sh, 0, 0, c.width, c.height); return sh / H1; };
function gezTik() { const i = GEZ.L.shift(); if (!i) return; const { o, c } = i; if (o.type) { try { const s = [VT.key, VT.on, VT.yaw, VT.pit, VT.z, VT.kurH, VT.kapH]; if (VT.on) { GEZ.L.unshift(i); return; } VT.ac(o.type, { kur: o.kur === undefined ? 1 : o.kur }); VT.kur = VT.kurH; VT.yaw = o.yaw === undefined ? .75 : o.yaw; VT.pit = o.pit === undefined ? .16 : o.pit; const a = c.width / c.height, W1 = V.w, H1 = V.h, fh = min(H1, W1 / a), fw = fh * a; VT.z = 1; VT.render(0, { x: (W1 - fw) / 2, y: (H1 - fh) / 2, w: fw, h: fh, W: W1, H: H1 }); kopya(c, c.width, c.height); VT.kapat(); VT.yaw = s[2]; VT.pit = s[3]; VT.z = s[4]; } catch (x) { hata('resim', x); } c.hazir = true; if (o.bitti) o.bitti(c); taze = true; return; } GEZ.on = true; gezi(o, c).catch(x => hata('gezi', x)).then(() => { GEZ.on = false; c.hazir = true; taze = true; last = 0; if (o.bitti) o.bitti(c); }); }
async function gezi(o, c) {
const sv = { x: V.org.x, y: V.org.y, z: V.org.z, q: V.cam.quaternion.clone(), f: V.cam.fov, n: V.cam.near, st: V.stil, K: Object.assign({}, CM) }, a = c.width / c.height, fv = o.fov || 24, d = o.d || 500, pit = o.pit === undefined ? .95 : o.pit, yaw = o.yaw || .5, gy = ground(o.x, o.z), vf = min(1, (V.w / V.h) / a), D = d / (2 * tan(fv * D2R / 2) * a * vf);
const x = o.x + sin(yaw) * cos(pit) * D, z = o.z + cos(yaw) * cos(pit) * D, y = max(gy + sin(pit) * D, ground(x, z) + 5), uz = hypot(x - sv.x, z - sv.z) > 1500, kur = () => { V.org.x = x; V.org.y = y; V.org.z = z; v1.set(o.x - x, gy + 2 - y, o.z - z); m4.lookAt(O0, v1, YAX); V.cam.quaternion.setFromRotationMatrix(m4); V.cam.clearViewOffset(); OFS.on = false; V.cam.fov = fv; V.cam.near = clamp(D * .05, .5, 40); V.cam.updateProjectionMatrix(); V.cam.updateMatrixWorld(); V.stil = o.stil === undefined ? 'kesif' : o.stil; CM.dof = CM.blur = CM.film = 0; pxK = V.h * V.px / (2 * tan(fv * D2R / 2)); };
kur(); try { if (uz && WORLD.warm) await WORLD.warm(x, y, z); kur(); kesme(); render(0, 0, true); kopya(c, c.width, c.height); } finally { V.org.x = sv.x; V.org.y = sv.y; V.org.z = sv.z; V.cam.quaternion.copy(sv.q); V.cam.fov = sv.f; V.cam.near = sv.n; V.cam.updateProjectionMatrix(); V.cam.updateMatrixWorld(); V.stil = sv.st; Object.assign(CM, sv.K); kesme(); if (uz && WORLD.warm) await WORLD.warm(sv.x, sv.y, sv.z); }
}
const IZ = { x: 0, y: 0, z: 0, d: 0 };
function isin(sx, sy) {
const c = V.cam, e = c.projectionMatrix.elements, nx = sx / V.w * 2 - 1, ny = 1 - sy / V.h * 2; v3.set((nx + e[8]) / e[0], (ny + e[9]) / e[5], -1).normalize().applyQuaternion(c.quaternion); const ox = V.org.x, oy = V.org.y, oz = V.org.z; let t = 0, p = 0, h = oy - ground(ox, oz); if (h < 0) return null;
for (let i = 0; i < 220; i++) { p = t; t += max(1.5, h * .5, t * .004); if (t > 260000) return null; const y = oy + v3.y * t; if (v3.y > 0 && y > 6000) return null; h = y - ground(ox + v3.x * t, oz + v3.z * t); if (h <= 0) { for (let j = 0; j < 14; j++) { const m = (p + t) / 2; if (oy + v3.y * m - ground(ox + v3.x * m, oz + v3.z * m) > 0) p = m; else t = m; } return { x: ox + v3.x * t, y: oy + v3.y * t, z: oz + v3.z * t, d: t }; } } return null;
}
const EK = { x: 0, y: 0, d: 0, on: false }, vk = new V3(), qk = new Q4();
function ekran(x, y, z, o = EK) { const c = V.cam, e = c.projectionMatrix.elements; vk.set(x - V.org.x, y - V.org.y, z - V.org.z).applyQuaternion(qk.copy(c.quaternion).conjugate()); const d = -vk.z; o.d = d; if (d < .05) { o.on = false; return o; } const X = (e[0] * vk.x + e[8] * vk.z) / d, Y = (e[5] * vk.y + e[9] * vk.z) / d; o.x = (X + 1) / 2 * V.w; o.y = (1 - Y) / 2 * V.h; o.on = X > -1 && X < 1 && Y > -1 && Y < 1; return o; }
const PR = { on: true, m: new Map(), ic: false, sure: 0, tx: 0, ty: 0, git: 0, vx: 0, vy: 0, vt: 0, cx: 0, cy: 0, cd: 0, ca: 0, sonT: 0, sx: 0, sy: 0, iki: false, sag: false };
const elle_ = () => { DIR.girdi = V.t; if (!VT.on && !FT.on && !REPLAY.on) tkBirak(); if (!PR.ic && PR.m.size) { PR.on = false; PR.m.clear(); } }, kam_ = () => V.view === 'batarya' ? BKAM : KAM, serbest = () => V.view === 'komuta' || V.view === 'batarya';
const yanda = () => V.view === 'batarya' && BKAM.d < 90;
function pan(dx, dy) { elle_(); if (VT.on) return look(dx, dy); if (FT.on) { const s = fotoHiz() / V.h; fotoGit(-dx * s, dy * s, 0); return; } if (DIR.ins) return dirBit(true); if (serbest() && !yanda()) kamPan(kam_(), dx, dy); else look(dx, dy); }
function look(dx, dy) { elle_(); if (VT.on) { const k = 5 / max(480, V.w); VT.ya -= dx * k; VT.pa += dy * k * .7; VT.bos = 0; return; } if (FT.on) { const k = FOTO.fov * D2R / V.h; FT.ya -= dx * k; FT.pa += dy * k; return; } if (REPLAY.on) { if (REPLAY.look) REPLAY.look(dx, dy); return; } if (serbest()) return kamLook(kam_(), dx, dy); LK.tut = true; LK.hold = 2.5; if (V.view === 'yer') { const k = V.cam.fov * D2R / V.h; VW.az = wrapPi(VW.az - dx * k); VW.el = clamp(VW.el + dy * k, -.6, 1.5); LK.hold = 6; return; } const k = 3.6 / max(420, V.w); LK.yaw = wrapPi(LK.yaw - dx * k); LK.pit = clamp(LK.pit + dy * k * .7, -1.1, 1.2); }
function lookEnd(vx, vy) { LK.tut = false; if (vx !== undefined && serbest()) kamLook(kam_(), vx * .28, vy * .28, true); }
function zoom(f, sx, sy) { elle_(); if (VT.on) { VT.z = clamp(VT.z * f, .45, 1.8); VT.bos = 0; return; } if (FT.on) { FOTO.fov = clamp(FOTO.fov * f, 3, 90); return; } if (REPLAY.on) { if (REPLAY.zoom) REPLAY.zoom(f); return; } if (serbest()) return kamZoom(kam_(), f, sx, sy); LK.z = V.view === 'yer' ? clamp(LK.z / f, .7, 11) : clamp(LK.z * f, .5, 6); LK.hold = 4; }
const PIN = f => { PR.ic = true; try { f(); } finally { PR.ic = false; } };
function parmaklar(c) {
const orta = () => { let x = 0, y = 0, n = 0; for (const p of PR.m.values()) { x += p.x; y += p.y; n++; } PR.cx = x / n; PR.cy = y / n; const [a, b] = [...PR.m.values()]; if (b) { PR.cd = hypot(a.x - b.x, a.y - b.y); PR.ca = atan2(b.y - a.y, b.x - a.x); } };
c.addEventListener('pointerdown', e => { if (!PR.on) return; PR.m.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { c.setPointerCapture(e.pointerId); } catch (x) { } if (PR.m.size === 1) { PR.sure = now(); PR.git = 0; PR.iki = false; PR.sx = e.clientX; PR.sy = e.clientY; PR.sag = e.button === 2 || e.button === 1 || e.shiftKey; PR.vx = PR.vy = 0; const k = kam_(); if (serbest()) k.fx = k.fz = k.fy = k.fp = 0; } else PR.iki = true; orta(); });
c.addEventListener('pointermove', e => {
const p = PR.m.get(e.pointerId); if (!p || !PR.on) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; PR.git += abs(dx) + abs(dy); const x0 = PR.cx, y0 = PR.cy, d0 = PR.cd, a0 = PR.ca; p.x = e.clientX; p.y = e.clientY; if (PR.git < 7) { orta(); return; } orta(); const t = now(), h = max(8, t - PR.vt) / 1000; PR.vt = t; PIN(() => { if (PR.m.size === 1) { PR.vx = lerp(PR.vx, dx / h, .4); PR.vy = lerp(PR.vy, dy / h, .4); (PR.sag ? look : pan)(dx, dy); } else { if (serbest() && !VT.on && !FT.on) { if (d0 > 20 && PR.cd > 20) zoom(d0 / PR.cd, PR.cx, PR.cy); const da = wrapPi(PR.ca - a0); KY.x = 0; kam_().ya -= da; const oy = PR.cy - y0, ox = PR.cx - x0; kamLook(kam_(), 0, oy); kamPan(kam_(), ox, 0); } else { if (d0 > 20 && PR.cd > 20) zoom(d0 / PR.cd, PR.cx, PR.cy); if (FT.on) pan((PR.cx - x0), (PR.cy - y0)); } } });
});
const son = e => { if (!PR.m.delete(e.pointerId)) return; if (PR.m.size) { orta(); return; } LK.tut = false; if (!PR.on) return; const t = now(); if (!PR.iki && PR.git < 9 && t - PR.sure < 420) { const cift = t - PR.sonT < 320 && hypot(e.clientX - PR.tx, e.clientY - PR.ty) < 40; PR.sonT = cift ? 0 : t; PR.tx = e.clientX; PR.ty = e.clientY; BUS.emit('dokun', { x: e.clientX, y: e.clientY, cift }); } else if (!PR.iki && t - PR.vt < 100 && serbest() && !VT.on && !FT.on) { (PR.sag || yanda() ? kamLook : kamPan)(kam_(), PR.vx * .24, PR.vy * .24, true); } };
c.addEventListener('pointerup', son); c.addEventListener('pointercancel', son); c.addEventListener('contextmenu', e => e.preventDefault()); c.addEventListener('wheel', e => { if (!PR.on || e.defaultPrevented) return; e.preventDefault(); PIN(() => zoom(exp(clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .0016), e.clientX, e.clientY)); }, { passive: false });
}
const KY = { x: 0 };
const PF = { n: 0, t: 0, bad: 0, orta: 0, good: 0, cool: 3, low: 0, ms: 0, up: 0, iyi: 0, tav: 2, cap: 0, eq: 0, f0: 0, q0: 0, son: 0, sans: 0, duz: 0, cok: 0, hn: 0, a: new Float32Array(240), k: 0 }, telefon = () => matchMedia('(pointer:coarse)').matches;
const UL = { ss: 1, bad: 0, dus: 0, den: 0, soy: 0, ist: 0 }, UBUT = 16.6e6;
const ssTam = () => clamp(sqrt(UBUT / max(1, V.w * V.h * min(devicePixelRatio || 1, 2) ** 2)), 1, 1.5);
const KART = { ad: null, ham: '', soz: '' };
function kart() {
if (KART.ad !== null) return KART; try { const g = V.renderer && V.renderer.getContext(); if (!g) return KART; const x = g.getExtension('WEBGL_debug_renderer_info'), n = KART.ham = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); let a = (/^ANGLE \((.*)\)$/.exec(n) || [0, n])[1]; const p = a.split(', '); if (p.length > 1) a = p[1]; KART.ad = a.replace(/\(R\)|\(TM\)|\(tm\)/g, '').replace(/ (Direct3D|OpenGL|Vulkan|Metal|vs_|\(0x|\/|or similar|D3D|Series Graphics).*$/i, '').replace(/^ANGLE Metal Renderer: |^(NVIDIA|AMD) (?=GeForce|Radeon)/i, '').replace(/^GeForce /, '').replace(/\/PCIe.*$/i, '').replace(/\s+/g, ' ').trim().slice(0, 32); } catch (e) { KART.ad = ''; } return KART;
}
function guclu() {
if (telefon() || !V.renderer || !V.renderer.capabilities.isWebGL2 || POST.yasak || ready && !POST.on) return 'hayir'; const n = kart().ham;
if (/swiftshader|llvmpipe|software|basic render/i.test(n) || /laptop|mobile|max-q/i.test(n) || /or similar/i.test(n)) return 'belki';
return /rtx [345]0[789]0|rtx 2080 ti|rtx a?[456]000|radeon rx (6[89]|7[89]|90)\d0|apple m\d (max|ultra)/i.test(n) ? 'evet' : 'belki';
}
function ultraSoz() {
const k = guclu(), n = kart(); if (k === 'hayir') return ''; if (/swiftshader|llvmpipe|software|basic render/i.test(n.ham)) return 'Tarayıcı güçlü ekran kartını kullanmıyor. Tarayıcı ayarlarından donanım hızlandırmayı aç.';
if (k === 'evet') return 'Ekran kartın Ultra için uygun: ' + n.ad + '.'; if (/intel.*(hd|uhd|iris)|radeon graphics|vega \d+ graphics/i.test(n.ham)) return 'Tarayıcı ' + n.ad + ' kullanıyor. Bilgisayarında güçlü bir ekran kartı varsa tarayıcı için onu seç.';
return 'Güçlü masaüstü ekran kartı ister.' + (n.ad && !/or similar/i.test(n.ham) /* this browser does not tell the real one */ ? ' Seninki: ' + n.ad + '.' : '');
}
const ultraSes = () => { for (const m of [WORLD, FX, HEDEF, JETS, ARAC, POST, typeof MEVZI !== 'undefined' ? MEVZI : null]) if (m && typeof m.ultra === 'function') try { m.ultra(V.ultra, V.ulk); } catch (x) { hata('ultra', x); } };
const ultraYaz = v => { try { localStorage.setItem('kh-ultra', v); } catch (e) { } };
function ultraKur(b) { b = b && V.q > 1 && guclu() !== 'hayir' ? 1 : 0; UL.ss = b ? ssTam() : 1; UL.bad = UL.dus = 0; const d = b !== V.ultra || V.ulk; V.ultra = b; V.ulk = 0; BT.lv = 0; if (d) ultraSes(); }
function ultraIn(f, T, a) {
if (f >= T * .833) { UL.bad = 0; return false; } if (V.ulk && !a) return false; if (++UL.bad < 3) return true; UL.bad = 0; PF.cool = 2; UL.dus = 1; PF.bad = PF.orta = 0;
if (!a && !UL.soy) { UL.soy = 1; if (UI.note) UI.note('Ultra bu sahnede ağır geldi, çözünürlük biraz düşürüldü'); }
if (UL.ss > 1.01) { UL.ss = f < T * .55 ? 1 : max(1, UL.ss - .1); resize(); return true; }
if (!V.ulk) { V.ulk = 1; ultraSes(); return true; }
if (++UL.den > 1) ultraYaz(0); PF.cool = 4; const g = () => { ultraKur(0); resize(); if (WORLD.warm && KES.ph) { const p = KES.bek = WORLD.warm(V.org.x, V.org.y, V.org.z), e = () => { if (KES.bek === p) KES.bek = null; }; p.then(e, e); } }; if (mode === 'fly' || mode === 'menu') kes(g, true); else g(); return true;
}
function ultraYine() { const a = (opt('kalite') || 'oto') === 'oto'; UL.bad = 0; if (V.ultra) { if (UL.dus && (!a || UL.den < 2)) { UL.dus = 0; UL.ss = ssTam(); V.ulk = 0; ultraSes(); resize(); } } else if (a && V.q > 1 && UL.den === 1 && guclu() === 'evet') { ultraKur(1); resize(); } }
const KAD = ['Düşük', 'Orta', 'Yüksek'];
function kareYazi(f) { const c = V.renderer && V.renderer.domElement; return (V.ultra ? 'Ultra' : KAD[V.q]) + ', ' + (c ? c.width + 'x' + c.height : '') + ', ' + Math.round(f === undefined ? V.fps : f) + ' kare/sn'; }
const tamE = () => document.fullscreenElement || document.webkitFullscreenElement || null, tamVar = () => { const e = document.documentElement; return !!(e.requestFullscreen || e.webkitRequestFullscreen) && (document.fullscreenEnabled !== false || document.webkitFullscreenEnabled === true); };
function tamEkran(b) {
if (!tamVar()) return null; const v = !!tamE(); b = b === undefined ? !v : !!b; if (b === v) return b; const e = document.documentElement; let p = null;
try { p = b ? e.requestFullscreen ? e.requestFullscreen({ navigationUI: 'hide' }) : e.webkitRequestFullscreen() : (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (x) { return v; } if (p && p.catch) p.catch(nop); return b;
}
function tamDin() { const d = document, f = () => { const v = !!tamE(), k = navigator.keyboard; try { if (k && k.lock) { if (v) k.lock(['Escape']).catch(nop); else k.unlock(); } } catch (x) { } taze = true; BUS.emit('tamekran', { on: v }); }; d.addEventListener('fullscreenchange', f); d.addEventListener('webkitfullscreenchange', f); addEventListener('keydown', e => { if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || UI.ekran === 'elle' && mode === 'fly' /* there F holds the target */) return; if (tamEkran() !== null) e.preventDefault(); }); }
function perfUp() { ultraYine(); if (PF.duz === 1) { PF.duz = 2; POST.yavas(); return; } if (!PF.up || V.q >= PF.tav || (opt('kalite') || 'oto') !== 'oto') return; PF.up = PF.iyi = PF.low = 0; quality(V.q + 1); POST.hafif(0); V.olcek = 1; resize(); }
function kareHizi() {
const a = PF.a.subarray(0, PF.k).sort(), n = max(1, PF.k - Math.ceil(PF.k * .08)); let t = 0; for (let i = 0; i < n; i++) t += a[i]; PF.k = 0; return n / max(1e-4, t);
}
function cip() {
try {
const g = V.renderer && V.renderer.getContext(), x = g && g.getExtension('WEBGL_debug_renderer_info'), n = String(g ? g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) : '');
if (/swiftshader|llvmpipe|software|basic render/i.test(n)) return navigator.webdriver ? 1 : 0;
if (/adreno \(tm\) [2-5]\d\d|mali-(4|t[6-8]|g31|g5[12])|powervr|videocore/i.test(n)) return 0;
if (!telefon() && /nvidia|geforce|quadro|rtx|radeon (rx|pro|r9)|apple m\d|intel.*arc/i.test(n)) return 2; if (/adreno|mali|apple|xclipse|immortalis/i.test(n)) return 1;
} catch (e) { } return -1;
}
function perf(dt) {
if (dt > 1.2 || document.hidden) return; if (TIME.paused || mode === 'load' || VT.on || KES.ph || GEZ.on || busy) { PF.t = PF.n = PF.k = 0; return; } PF.t += dt; PF.n++; if (PF.k < 240) PF.a[PF.k++] = dt; if (PF.t < 1) return; const f = kareHizi(); V.fps = f; PF.t = PF.n = 0; if (PF.cool > 0) { PF.cool--; return; } const a = opt('kalite') === undefined || opt('kalite') === 'oto', floor_ = V.q === 0 ? .6 : .72, lim = opt('fps') | 0; if (PF.cap && f > 34) PF.cap = 0; const T = min(60, lim || 60, PF.cap || 60), g = f / T, kotu = f < min(26, T * .8), orta = f < min(41, T * .8); if (V.ultra && ultraIn(f, T, a)) return;
if (orta) {
PF.good = PF.iyi = 0; PF.orta++; PF.bad = kotu ? PF.bad + 1 : 0; const az = V.olcek > floor_ + .02; if (PF.bad >= (f < 13 ? 2 : 4) || PF.orta >= 8 && az) {
if (!PF.cap && f > 28.5 && f < 31.5 && PF.f0 && abs(f - PF.f0) < 1.2) { if (++PF.eq >= 2) { /* smaller pictures brought nothing: the device itself holds 30 */ PF.cap = 30; PF.eq = PF.bad = PF.orta = PF.low = PF.f0 = 0; if (a && V.q < PF.q0) quality(PF.q0); V.olcek = 1; resize(); PF.cool = 3; return; } } else PF.eq = 0;
if (!PF.f0) PF.q0 = V.q; PF.f0 = f; const kt = PF.bad >= 2; PF.bad = PF.orta = 0; PF.cool = 2; if (PF.son > 0) PF.low++; PF.son = -1; if (az) { V.olcek = max(floor_, V.olcek - (f < 17 ? .2 : .1)); resize(); PF.cok = 0; } else if (kt && a && V.q > 0 && POST.on && !POST.hf) { PF.hn++; PF.iyi = 0; POST.hafif(1); } else if (kt && a && V.q > 0 && mode !== 'mekan') { PF.tav = V.q - 1; PF.cool = 4; const f = () => { quality(PF.tav); POST.hafif(0); V.olcek = .9; resize(); /* the ground is made anew: that happens in the dark */ if (WORLD.warm && KES.ph) { const p = KES.bek = WORLD.warm(V.org.x, V.org.y, V.org.z); p.then(() => { if (KES.bek === p) KES.bek = null; }, () => { KES.bek = null; }); } }; kes(f, mode === 'fly' || mode === 'menu'); } else if (kt && a && f < 19 && !PF.duz && ++PF.cok >= 2) PF.duz = 1;
}
}
else { PF.bad = PF.orta = 0; if (g > .915) { PF.f0 = 0; if (V.olcek < 1) { if (++PF.good >= 9 + PF.low * 8 && PF.low < 5) { PF.good = 0; PF.son = 1; V.olcek = min(1, V.olcek + .07); PF.cool = 2; resize(); } } else if (POST.hf) { if (PF.hn < 3 && ++PF.iyi >= 20 * PF.hn) { PF.iyi = 0; PF.son = 1; POST.hafif(0); PF.cool = 2; } } else if (a && V.q < 2 && mode !== 'mekan' && (mode === 'fly' || !telefon()) && PF.ms < 8 && ++PF.iyi >= (telefon() ? 40 : 7)) { if (V.q < PF.tav) PF.up = 1; else if (PF.iyi > 150 && !PF.sans) { PF.sans = 1; PF.tav++; } } } else PF.iyi = 0; }
}
function quality(q, u) { V.q = q = clamp(q | 0, 0, 2); const u0 = V.ultra + V.ulk; V.ultra = u && q > 1 && guclu() !== 'hayir' ? 1 : 0; V.ulk = UL.bad = UL.dus = 0; UL.ss = V.ultra ? ssTam() : 1; if (u0 !== V.ultra) ultraSes(); BT.lv = 0; for (const m of [WORLD, FX, HEDEF, JETS, ARAC, POST]) if (m && m.quality) try { m.quality(q); } catch (x) { hata('quality', x); } try { localStorage.setItem('kh-kalite2', q); } catch (e) { } }
function guess(yeni) { const o = opt('kalite'); let u = null; try { u = localStorage.getItem('kh-ultra'); } catch (e) { } const gc = guclu(); UL.ist = 0; if (gc !== 'hayir' && (o === 'ultra' || (o || 'oto') === 'oto' && u !== '0' && gc === 'evet')) { UL.ist = 1; return 2; } if (o === 'ultra') yeni = true; const n = navigator, c = n.hardwareConcurrency || 6, mem = n.deviceMemory || 4; let s = null; try { s = localStorage.getItem('kh-kalite2'); } catch (e) { } const k = { dusuk: 0, orta: 1, yuksek: 2, 0: 0, 1: 1, 2: 2 }[opt('kalite')]; if (k !== undefined) return k; if (!yeni && s !== null && s >= 0 && s <= 2) return +s; const g = cip(); if (g === 0 || telefon() && (mem <= 2 || c <= 3)) return 0; return g === 2 && c > 3 ? 2 : 1; }
function eksik() {
const G = globalThis, her = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : typeof k === 'string' ? nop : undefined }), yok = n => console.error('missing part: ' + n); if (typeof RADAR === 'undefined') { yok('RADAR'); G.RADAR = { tick: nop, iz: () => [], kapsama: () => null, kar: [], gor: () => 0, clear: nop }; } if (typeof SAVUN === 'undefined') { yok('SAVUN'); G.SAVUN = { bat: [], elle: null, tick: nop, clear: nop, kur: () => null, ates: () => 'Şu an olmuyor', oner: () => [] }; }
if (typeof TAARRUZ === 'undefined') { yok('TAARRUZ'); G.TAARRUZ = { rampa: [], tick: nop, clear: nop, plan: () => ({ ok: false, neden: 'Şu an olmuyor' }), ates: () => 'Şu an olmuyor' }; } if (typeof DUSMAN === 'undefined') { yok('DUSMAN'); G.DUSMAN = { tick: nop, clear: nop, dalga: nop }; }
if (typeof EKRAN === 'undefined') { yok('EKRAN'); G.EKRAN = her(); } if (typeof SND === 'undefined') { yok('SND'); G.SND = her(); }
if (typeof MEKAN === 'undefined') { yok('MEKAN'); G.MEKAN = { on: false, scene: null, L: [], ac: () => false, kapat: nop, tik: nop, kur: nop, konus: nop, cevap: nop, kisi: () => null, kamera: nop }; }
}
async function boot() {
eksik(); mekKulak();
const c = document.getElementById('c'); try { V.renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !POST.mumkun(), powerPreference: 'high-performance' }); if (!V.renderer.getContext()) throw 0; } catch (e) { noGL = true; UI.fatal('Bu cihazda üç boyutlu görüntü açılamadı', 'Tarayıcını güncelle ya da başka bir tarayıcıyla dene. Donanım hızlandırma kapalıysa ayarlardan açabilirsin.'); return; }
try {
const r = V.renderer; r.debug.checkShaderErrors = /[?&]hata=1/.test(location.search); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; /* before the first shader, or it is made twice */ V.scene = new THREE.Scene(); V.inScene = new THREE.Scene(); V.cam = new THREE.PerspectiveCamera(50, 1, .5, 200000);
try { if (OPS.load) OPS.load(JSON.parse(localStorage.getItem('kh-kariyer') || '{}')); if (localStorage.getItem('kh-kariyer')) save(); /* from here on only what is new gets written */ } catch (e) { hata('load', e); try { localStorage.setItem('kh-kariyer-bozuk', localStorage.getItem('kh-kariyer')); } catch (x) { } } UI.init(); try { KAYIT.basla(); } catch (e) { hata('kayit', e); } V.q = guess(); V.ultra = UL.ist; UL.ss = V.ultra ? ssTam() : 1; tamDin(); for (const m of [JETS, HEDEF, FX, ARAC]) if (m && m.quality) try { m.quality(V.q); } catch (e) { hata('quality', e); } POST.init(V); if (V.ultra && !POST.on) { V.ultra = 0; UL.ss = 1; } if (JETS.thumb) { const f = JETS.thumb; JETS.thumb = (...a) => POST.ldr(() => f(...a)); } if (ARAC.thumb) { const f = ARAC.thumb; ARAC.thumb = (...a) => POST.ldr(() => f.apply(ARAC, a)); }
resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250)); for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, () => { DIR.girdi = V.t; if (SND.init) SND.init(); }, { passive: true });
for (const e of ['wheel', 'touchmove', 'pointermove']) addEventListener(e, () => { IS.el = V.t; }, { passive: true, capture: true });
parmaklar(c); setInterval(nobet, 400);
for (const n of ['error', 'unhandledrejection']) addEventListener(n, () => setTimeout(nobet, 50));
c.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; gozSil(); if (mode === 'fly') pause(true); if (UI.lost) UI.lost(true); }); /* things of the lost context that are thrown away later must not be deleted in the new one */
let eski = false; const temizSil = () => { if (eski) return; eski = true; const g = r.getContext(); for (const k of ['Buffer', 'Texture', 'Framebuffer', 'Renderbuffer', 'Program', 'Shader', 'VertexArray']) { const sil = g['delete' + k], var_ = g['is' + k]; if (sil && var_) g['delete' + k] = o => { if (o && var_.call(g, o)) sil.call(g, o); }; } };
{ const g = r.getContext(); for (const k of ['getProgramInfoLog', 'getShaderInfoLog', 'getShaderSource']) { const f = g[k]; g[k] = o => f.call(g, o) || ''; } }
const postVar = POST.on;
c.addEventListener('webglcontextrestored', () => {
temizSil(); lost = false; last = 0; taze = true; if (UI.lost) UI.lost(false); r.shadowMap.needsUpdate = true;
GZ.lv = GZ.iyi = 0; gozSil(); IS.bit.clear(); IS.gun = ''; PF.bad = PF.orta = PF.cok = 0; PF.cool = 6;
if (postVar && !POST.on && (POST.neden === 'hedef' || POST.neden === 'kara' || POST.neden === 'onar')) { POST.neden = ''; POST.ac(); }
setTimeout(() => { resize(); mekYenile(); }, 60);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'fly' && !TIME.paused && !off) pause(true); save(); } last = 0; }); addEventListener('pagehide', save);
const dur = sur(.1, .5, 'Harita çiziliyor'); await tick0(); try { await WORLD.init(V); } finally { dur(); } POST.yama(V.scene); if (WORLD.lights) WORLD.lights(V.inScene); if (FX.lambalar) FX.lambalar(V); r.compile(Object.create(V.scene, { traverse: { value: f => V.scene.traverseVisible(f) } }), V.cam); /* the driver translates the shaders of the world while the page works on */ UI.loading(.55, 'Gökyüzü boyanıyor'); await tick0(); FX.init(V); await menu(true); ready = true; requestAnimationFrame(loop);
} catch (e) { console.error(e); UI.fatal('Oyun açılırken bir sorun çıktı', 'Sayfayı yenilemek çoğu zaman yeter. Kaydın duruyor.'); }
}
function malzemeler(sc, gor) { const M = new Set(), L = []; sc[gor ? 'traverseVisible' : 'traverse'](o => { if (!o.material) return; const m = Array.isArray(o.material) ? o.material : [o.material], k = (o.isInstancedMesh ? 'i' : o.isSkinnedMesh ? 's' : '') + (o.receiveShadow ? 'r' : ''); let yeni = false; for (const q of m) { const key = q.uuid + k; if (!M.has(key)) { M.add(key); yeni = true; } } if (yeni) L.push(o); }); return L; }
async function derle(sc, a, b, txt, gor, kam) { const vP = kam && new Set(V.renderer.info.programs), L = malzemeler(sc, gor); let t = now(), part = []; const px = Object.create(sc, { traverse: { value: f => part.forEach(f) } }); for (let i = 0; i < L.length; i++) { part = [L[i]]; V.renderer.compile(px, kam || V.cam); if (now() - t > 30) { if (txt) UI.loading(a + (b - a) * .3 * (i + 1) / L.length, txt); await ara(); t = now(); } } await bekle(a + (b - a) * .3, a + (b - a) * (gor ? .7 : 1), txt, vP); if (txt && gor) await ilkCizim(L, a + (b - a) * .7, b, txt); }
const BIT = new WeakSet(), PX1 = new Uint8Array(4), bitsin = () => { const g = V.renderer.getContext(); V.renderer.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, PX1); }; // really waits
async function bekle(a, b, txt, haric) {
const r = V.renderer, g = r.getContext(), x = g.getExtension('KHR_parallel_shader_compile'); if (!r.info.programs) return; let t0 = now(); if (!x) { const L = r.info.programs.filter(p => p.program && !BIT.has(p.program) && !(haric && haric.has(p))); for (let i = 0; i < L.length && !g.isContextLost(); i++) { g.getProgramParameter(L[i].program, g.LINK_STATUS); BIT.add(L[i].program); if (now() - t0 > 30) { if (txt) UI.loading(a + (b - a) * (i + 1) / L.length, txt); await tick0(); t0 = now(); } } return; }
let en = a; for (;;) { const P_ = r.info.programs; let n = 0; for (const p of P_) if (!p.program || BIT.has(p.program) || haric && haric.has(p) || g.getProgramParameter(p.program, x.COMPLETION_STATUS_KHR)) { n++; if (p.program) BIT.add(p.program); } en = max(en, a + (b - a) * n / max(1, P_.length)); if (txt) UI.loading(en, txt); if (n >= P_.length || now() - t0 > 15000 || g.isContextLost()) return; await new Promise(q => setTimeout(q, 30)); }
}
async function ilkCizim(L, a, b, txt) {
const r = V.renderer, c = V.cam, K = 9, G = max(2, Math.ceil(L.length / 8)), sm = r.shadowMap, au = sm.autoUpdate, nu = sm.needsUpdate, m0 = c.layers.mask, li = []; L = L.filter(o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }); V.scene.traverseVisible(o => { if (o.isLight) li.push(o); }); let t = now();
for (let i = 0; i < L.length; i += G) { try { c.layers.set(K); for (const o of li) o.layers.enable(K); for (let k = i; k < i + G && k < L.length; k++) L[k].layers.enable(K); POST.kose(() => { r.autoClear = true; r.render(V.scene, c); r.autoClear = false; }); bitsin(); sm.autoUpdate = sm.needsUpdate = false; } catch (e) { hata('ilkCizim', e); i = 1e9; } finally { c.layers.mask = m0; for (const o of li) o.layers.disable(K); for (const o of L) o.layers.disable(K); r.autoClear = false; } if (now() - t > 30) { UI.loading(a + (b - a) * min(1, (i + G) / L.length), txt); await tick0(); t = now(); } } sm.autoUpdate = au; sm.needsUpdate = nu;
}
function sur(a, b, txt) { let p = a; UI.loading(p, txt); const t = setInterval(() => { p += (b - p) * .1; UI.loading(p, txt); }, 70); return () => clearInterval(t); }
function save() { try { if (!OPS.save) return; const s = JSON.stringify(OPS.save()); /* nothing new here: another tab may have played on meanwhile */ if (s === save.s && localStorage.getItem('kh-kariyer')) return; localStorage.setItem('kh-kariyer', s); save.s = s; } catch (e) { } }
const sil = (m, ...a) => { if (m && m.clear) try { m.clear(...a); } catch (x) { hata('clear', x); } };
function hafifle() { if (V.q > 1 && !(navigator.deviceMemory < 6)) return; flush(true); }
function wipe() { girisSil(); TK.on = TK.el = false; TK.dal = 0; TK.sv = TK.B = null; if (REPLAY.on && REPLAY.stop) REPLAY.stop(); if (FT.on) { FT.on = false; V.ust = ''; } if (VT.on) vitrin(false); isAt(); if (MEKAN.scene || MK.ac) mekanKapa(true); mekSakAt(); MK.kar = 0; perde(true, false); perde(false, false); /* the hub may have drawn its curtain a moment before: nobody else lifts it in a battle */ if (SAVUN.elle && SAVUN.elle.on && SAVUN.elle.kapat) try { SAVUN.elle.kapat(); } catch (e) { } SOFT.length = 0; flush(); W.clear(); sil(REPLAY); sil(RADAR); sil(SAVUN); sil(TAARRUZ); sil(DUSMAN); sil(FX); if (typeof MEVZI !== 'undefined') sil(MEVZI); if (WORLD.clearMarks) WORLD.clearMarks(); document.body.classList.remove('kirmizi'); /* no red line of the last battle over the title */ SON.on = false; SON.bek = 0; sonSn = -99; MEN.L = []; MEN.f = null; DIR.s = null; DIR.ins = false; DIR.L.length = 0; DIR.son = -99; V.ust = ''; VW.e = VW.B = VW.s = null; KAM.who = KAM.U = null; BL.t = 0; VR.L.length = 0; VR.v = VR.rum = VR.px = VR.pz = VR.vx = VR.vz = VR.kx = VR.ky = VR.vkx = VR.vky = 0; KR.clear(); kesSil(); GEZ.L.length = 0; TIME.sifir(); kesme(); acc = 0; endT = -1; endR = null; V.shake = 0; V.stilEl = null; SL.son = -99; atisSon = -99; LK.yaw = LK.pit = 0; LK.z = 1; }
async function ara() { await tick0(); const t = now(); while (kayipta() && now() - t < 30000) await sure(80); }
const sinir = (p, ms, ad) => { let z; return Promise.race([Promise.resolve(p).catch(x => hata(ad, x)), new Promise(q => { z = setTimeout(() => { console.warn('nöbet: ' + ad + ' uzun sürdü'); q(); }, ms); })]).finally(() => clearTimeout(z)); };
let isler = null, donus = null;
function menu(first) { if (donus) return donus; const p = donus = menuAc(first).finally(() => { if (donus === p) donus = null; }); return p; }
function start(cfg = {}) { if (isler) return isler; const p = isler = basla(cfg).finally(() => { if (isler === p) isler = null; }); return p; }
async function menuAc(first) {
while (busy) await sure(30); busy = true; try { if (!first) { UI.loading(.3, 'Karargâha dönülüyor'); await ara(); } wipe(); mode = 'load'; if (SND.pause) SND.pause(false); W.on = false; WORLD.set({ tod: 18.5, wx: 'parcali', now: true }); menuKur(); V.view = 'menu'; mode = 'menu'; BUS.emit('view', 'menu'); UI.show('menu'); camera(.016); ortulu = true; if (WORLD.warm) await sinir(WORLD.warm(V.org.x, V.org.y, V.org.z), 120000, 'arazi'); menuOnce(); pics(.016); if (first) { UI.loading(.6, 'Radar dönüyor'); await tick0(); WORLD.update(.016); bitsin(); await tick0(); } await derle(V.scene, first ? .68 : .6, .94, first ? 'Rampalar kalkıyor' : 'Karargâha dönülüyor', !!first); if (first) MEN.der = malzemeler(V.scene); for (let i = 0; i < 2; i++) { render(.016, .016); await tick0(); } ortulu = false; UI.loading(1, ''); if (SND.music) SND.music('menu'); } catch (e) { hata('menu', e); mode = 'menu'; UI.loading(1, ''); } finally { ortulu = busy = false; }
}
async function basla(cfg, yine) {
while (busy) await sure(30); busy = true; try {
UI.loading(.08, 'Bölge hazırlanıyor'); mode = 'load'; MEN.der = null; if (SND.pause) SND.pause(true); await ara(); wipe(); hafifle(); perfUp(); WORLD.set({ tod: cfg.tod || 'gunduz', wx: cfg.wx || 'parcali', now: true }); OPS.start(cfg); const m = OPS.S && OPS.S.m || Object.values(YER).find(q => q.u === 'vatan'), K = cfg.kam || {}; KAM.ilk = true; KAM.lift = 0; KAM.px = KAM.py = KAM.fx = KAM.fz = KAM.zk = KAM.ya = KAM.pa = KAM.fy = KAM.fp = 0; KAM.x = K.x === undefined ? m.x : K.x; KAM.z = K.z === undefined ? m.z : K.z; KAM.d = K.d || 1400; KAM.pit = K.pit === undefined ? egim(KAM.d) : K.pit; KAM.yaw = K.yaw === undefined ? dusmanYonu(m) : K.yaw; KAM.sal = 0;
if (!cfg.kam) { Object.assign(KAM, kadraj(m)); GIR.bek = !!(OPS.S && OPS.S.faz === 'hazirlik'); if (!off && !GIR.bek && !(cfg.view && cfg.view !== 'komuta')) girisKur(m); }
V.view = 'komuta'; UI.loading(.25, 'Arazi hazırlanıyor'); await ara(); camera(.016); if (WORLD.warm) await sinir(WORLD.warm(V.org.x, V.org.y, V.org.z), 120000, 'arazi'); UI.loading(.55, 'Bataryalar konuşlanıyor'); await tick0(); const T = new Map(), F = new Set(); for (const e of W.list) if (ARAC.TIP && ARAC.TIP[e.type]) T.set(e.type, T.get(e.type) || e.tr !== 1); for (const B of SAVUN.bat || []) for (const f of (B.S && B.S.fuze) || []) F.add(f); for (const f of ['tayfun', 'sahin', 'iskender', 'kalibr']) F.add(f);
if (ARAC.warm) { for (const t of ['itfaiye', 'ambulans']) if (ARAC.TIP[t] && !T.has(t)) T.set(t, true); let n = 0; for (const [t, biz] of [...T].sort((a, b) => a[1] - b[1])) { try { ARAC.warm([t], biz ? [3, 2, 1, 0] : [3, 2]); } catch (e) { hata('warm', e); } UI.loading(.55 + .12 * ++n / T.size, 'Bataryalar konuşlanıyor'); await tick0(); } while (UCAK.length) { ucakHazir(2); await tick0(); } for (const f of F) { try { ARAC.warm([f]); } catch (e) { hata('warm', e); } } await tick0(); }
if (typeof MEVZI !== 'undefined') try { await sinir(MEVZI.warm(), 90000, 'mevzi'); } catch (e) { hata('MEVZI', e); }
const tm = []; for (const t of F) { const e = mkE({ k: 'fuze', type: t, x: V.org.x, y: V.org.y - 500, z: V.org.z, yanma: 0, faz: 'suzul' }), g = take(e); g.position.set(0, -60, -80); g.visible = true; tm.push(e); }
for (const [t, tr] of [[['f16', 'kaan', 'f16'][(m.x | 0) % 3] || 'f16', 0], ['su35', 1]]) try { const e = mkJet(t, { tr, x: V.org.x, y: V.org.y - 140, z: V.org.z }), g = take(e); g.position.set(0, -60, -120); g.visible = true; tm.push(e); await tick0(); } catch (e) { hata('ucak', e); }
UI.loading(.75, 'Işıklar yanıyor'); await ara(); camera(.016); pics(.016); for (const e of tm) { const g = PIC.get(e); if (g) g.visible = true; } await derle(V.scene, .75, .93, 'Işıklar yanıyor'); await ara(); mode = 'fly'; render(.0166, .0166); await tick0(); for (const e of tm) { const g = PIC.get(e); if (g) release(e, g); }
if (cfg.view && cfg.view !== 'komuta') view(cfg.view); BUS.emit('view', V.view); UI.show('oyun'); for (let i = 0; i < 2; i++) { render(.0166, .0166); await tick0(); } acc = 0; last = 0; PF.cool = 3; if (SND.pause) SND.pause(false); UI.loading(1, ''); BUS.emit('basla', cfg); if (GIR.on) girisYazi();
} catch (e) {
if (!yine) { (kayipta() ? console.warn : console.error)('start', e); busy = false; await ara(); return basla(cfg, 1); } // once more: a second try is nearly always fine
console.error('start', e); mode = 'menu'; busy = false; await menu(); if (UI.note) UI.note('Görev açılamadı, tekrar dene', 'kotu'); } finally { busy = false; }
}
function dusmanYonu(m) { let x = 0, z = 0, n = 0; for (const k in YER) { const y = YER[k]; if (y.u !== 'vatan' && y.k === 'us') { x += y.x; z += y.z; n++; } } return n ? atan2(m.x - x / n, m.z - z / n) : .6; }
function pause(b) { b = b === undefined ? !TIME.paused : !!b; if (b && mode !== 'fly' && mode !== 'end') return; if (FT.on) fotoMod(false); if (b === TIME.paused) return; if (REPLAY.on && b === false && REPLAY.stop && mode !== 'end') REPLAY.stop(); TIME.paused = b; if (SND.pause) SND.pause(b); if (UI.paused) UI.paused(b); last = 0; }
function loop(t) {
requestAnimationFrame(loop); if (off || lost || document.hidden) { last = 0; return; } const lim = opt('fps') | 0; if (last && lim && !taze && t - last < 1000 / lim - 2) return; if (TIME.paused && !taze && !GIR.on && !REPLAY.on && !FT.on && !VT.on && V.t - DIR.girdi > 3 && ++atlama % 3) return; const dt = last ? min(.1, (t - last) / 1000) : .016; if (last) perf((t - last) / 1000); last = t; const c0 = now(); try { frame(dt); } catch (e) { if (nErr++ < 5) console.error('frame', e); } taze = false; PF.ms += (now() - c0 - PF.ms) * .05;
}
const ES = { w: 0, h: 0, px: 0, gp: 0 };
function resize() {
V.w = max(1, innerWidth); V.h = max(1, innerHeight); V.px = min(devicePixelRatio || 1, [1.35, 1.7, 2][V.q]) * V.olcek; if (V.ultra) { UL.ss = min(UL.ss, ssTam()); if (!UL.dus) UL.ss = ssTam(); V.px *= UL.ss; V.px = min(V.px, V.renderer.capabilities.maxTextureSize / max(V.w, V.h)); } if (ES.w !== V.w || ES.h !== V.h || ES.px !== V.px) { V.renderer.setDrawingBufferSize(V.w, V.h, V.px); taze = true; } const gp = min(devicePixelRatio || 1, V.q ? 2 : 1.6), g = document.getElementById('g'); if (g && (ES.w !== V.w || ES.h !== V.h || ES.gp !== gp || !V.g)) { g.width = Math.round(V.w * gp); g.height = Math.round(V.h * gp); V.g = g.getContext('2d'); V.g.setTransform(gp, 0, 0, gp, 0, 0); } ES.w = V.w; ES.h = V.h; ES.px = V.px; ES.gp = gp; V.cam.aspect = V.w / V.h; V.cam.updateProjectionMatrix(); if (UI.resize) UI.resize(V.w, V.h, gp); if (off && ready && !lost) frame(0);
}
const dirt = { get on() { return !!DIR.s; }, get s() { return DIR.s; }, get L() { return DIR.L; }, get ad() { return DIR.s ? DIR.s.k : ''; }, gec() { if (DIR.s && DIR.s.ilk && DIR.s.k === 'atis' && DIR.s.t < .8) return; /* the second half of a double tap on the fire button */ if (DIR.ins) dirBit(true); else if (DIR.s) DIR.s.bit = true; }, get aday() { return DIR.L; } };
return {
boot, menu, start, view, save, step: frame, /** headless: s seconds of war without a picture. f() is called every step, true stops */ sim(s, f) { for (let t = 0; t < s; t += H) { step(H); if (f && f()) return t; } return s; }, auto(b) { off = !b; last = 0; }, resize, pause,
quality(q) {
let u = 0; if (typeof q === 'string') q = { dusuk: 0, orta: 1, yuksek: 2, ultra: 3, 0: 0, 1: 1, 2: 2 }[q]; if (q === 3) { if (!ready) return; u = guclu() !== 'hayir'; q = u ? 2 : undefined; } if (typeof q !== 'number' || !(q >= 0 && q <= 2)) { if (!ready) return; q = guess(true); u = UL.ist; PF.tav = 2; }
const q0 = qKat(); UL.soy = UL.den = 0; if (u) ultraYaz(1); quality(q, u); POST.hafif(0); V.olcek = 1; PF.low = PF.hn = 0; PF.cool = 3; resize(); if (q0 !== qKat()) mekYenile();
},
/** 'evet' | 'belki' | 'hayir' (then the settings do not show Ultra), a sentence about the chip, its short name */ guclu, ultraSoz, get kart() { return kart().ad; }, UL, /** 'Ultra, 3840x2160, 118 kare/sn' */ kareYazi, /** the automatic quality, one picture of dt seconds (tests) */ perf, PF,
/** the whole screen: tamEkran() changes over, tamEkran(true|false); null and tamVar() false where the browser has none. BUS 'tamekran' {on} */ tamEkran, tamVar, get tamda() { return !!tamE(); }, slow: (k, s) => TIME.slow(k, s), hold(k) { TIME._.hold = k; }, pic: e => PIC.get(e),
KAM, BKAM, GIR, MEN, kadraj, /** the first flight over the defended place; tests call it themselves */ giris() { const m = OPS.S.m; Object.assign(KAM, kadraj(m)); girisKur(m); girisYazi(); }, girisBit, FRAME, FOTO, LK, /** the guard: covers, log, picture check (tests) */ NB, GZ, ORTU, nobet, gozOnar, pan, look, lookEnd, zoom, /** a flight somebody asks for: the camera is his from then on */ ucur(x, z, o, k) { if (!k || k === KAM) tkBirak(); return ucur(x, z, o, k); }, /** the camera of the command view turns to the threat with the first contact of a wave (UI.opt.kamTehdit !== false) */ TK, tehditKadraj, zemin: isin, isin, ekran, parmak(b) { PR.on = !!b; PR.m.clear(); }, resim, vitrin, VT, mekan, MK, IS, /** the quiet war room behind the hub: it comes by itself with the screens in HUB; false = not now */ karargahArka(b) { MK.ist = b === false ? false : null; if (b === false && MK.fon) mekanKapa(); return true; }, fotoMod, get fotoda() { return FT.on; }, /** warm-up of the places, tests */ IS, isTik, /** present picture as a PNG blob; foto(true|false) = photo mode */ foto(f) { if (typeof f !== 'function') return fotoMod(f); render(0, 0); V.renderer.domElement.toBlob(f, 'image/png'); },
goruntu(s) { V.stilEl = s === undefined ? null : s; }, dirt, /** puts one shot on the screen (tests, films) */ sahne(k, o) { const n = sahneKur(k, o); if (n) { DIR.s = n; DIR.ins = true; V.ust = 'film'; kesme(); } return n; }, karar: kararVar, dalga, titret, BT, SAHNE, sahneKur, sahneCiz, dalgaSil() { VR.L.length = 0; }, kes, flush, boyOf,
get mode() { return mode; }, get busy() { return busy; }, get bekliyor() { return GEZ.L.length + (GEZ.on ? 1 : 0); }, stats: () => ({ pics: PIC.size, gor: nGor, pool: nPool, calls: V.renderer.info.render.calls, tris: V.renderer.info.render.triangles, fps: V.fps, q: V.q, ultra: V.ultra, ulk: V.ulk, ss: UL.ss, px: V.px, olcek: V.olcek, ms: PF.ms, sure: Object.assign({}, TM), hafif: !!POST.hf, sars: VR.v, rum: VR.rum, k: TIME.k, ger: TIME.ger })
};
})();