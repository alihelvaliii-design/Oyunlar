'use strict';
const V = { renderer: null, scene: null, inScene: null, cam: null, org: { x: 0, y: 0, z: 0 }, view: 'takip', dt: 0, t: 0, q: 1, px: 1, w: 1, h: 1, shake: 0, fps: 60, olcek: 1, ust: '' };
const TIME = { k: 1, paused: false };
const MAIN = (() => {
const H = 1 / 60, { sin, cos, tan, atan, atan2, exp, abs, min, max, hypot, sqrt, PI } = Math, Q4 = THREE.Quaternion, V3 = THREE.Vector3, M4 = THREE.Matrix4;
const VIEWS = ['takip', 'kokpit', 'hedef', 'kol', 'kanat', 'kule', 'gecis', 'fuze'], HEAVY = { gemi: 1 }, air = e => e.k === 'jet' || e.k === 'heli' || e.k === 'iha', shot = e => e.k === 'fuze' || e.k === 'bomba';
let mode = 'menu', last = 0, acc = 0, off = false, cockpit = null, noGL = false, freeze = false, endT = -1, endR = null, busy = false, ready = false;
const tick0 = () => new Promise(r => setTimeout(r, 0)), opt = k => (UI.opt && UI.opt[k]);
const PIC = new Map(), POOL = new Map(), TMP = []; let stamp = 0, nPool = 0;
const keyOf = e => air(e) || JET[e.type] || HAVA[e.type] ? 'j|' + e.type + '|' + (e.liv || '') + '|' + e.tr + '|' + (e === W.me || e.ghostMe ? 0 : 1) : shot(e) || e.k === 'parasut' ? 's|' + e.type : '';
function makePic(e) { const j = JET[e.type] || HAVA[e.type]; return j ? JETS.make(e.type, { lod: 'oto', en: e === W.me || e.ghostMe ? 0 : 1, tr: e.tr, livery: e.liv, no: e.no, e }) : shot(e) || e.k === 'parasut' ? JETS.silah(e.type) : HEDEF.make(e.type, e); }
function take(e) { if (e.tr === 1 && !e.liv && (JET[e.type] || HAVA[e.type]) && typeof JETS2 !== 'undefined') e.liv = JETS2.pick(e.type, { tr: 1, e }); /* before the pool key: aces and countries keep their own pictures */ const k = keyOf(e), p = k && POOL.get(k); let g; if (p && p.length) { g = p.pop(); nPool--; } else { try { g = makePic(e); } catch (x) { console.error('picture ' + e.type, x); g = new THREE.Group(); } g.userData.pk = k; } PIC.set(e, g); V.scene.add(g); return g; }
function release(e, g) { PIC.delete(e); V.scene.remove(g); const k = g.userData.pk; if (k && nPool < 40) { let p = POOL.get(k); if (!p) POOL.set(k, p = []); if (p.length < (k[0] === 's' ? 14 : 4)) { p.push(g); nPool++; return; } } if (g.userData.dispose) g.userData.dispose(); }
function flush(all) { for (const [e, g] of [...PIC]) release(e, g); if (all) { for (const p of POOL.values()) for (const g of p) if (g.userData.dispose) g.userData.dispose(); POOL.clear(); nPool = 0; } }
const seen = e => (e.r || 5) * 2600 + 2500;
function pics(dt) {
stamp++; const L = W.list, me = W.me, hide = V.view === 'kokpit' && !REPLAY.on && !V.ust;
for (let i = 0; i < L.length; i++) {
const e = L[i]; if (e.noPic) continue; const on = e.alive || !!e.dus; let g = PIC.get(e); if (!g) { if (!on || e !== me && farOff(e)) continue; g = take(e); } g.userData.st = stamp;
const vis = on && !(e === me && hide) && (e === me || !farOff(e)); g.visible = vis; if (!vis) continue; g.position.set(e.x - V.org.x, e.y - V.org.y, e.z - V.org.z); g.quaternion.set(e.q[0], e.q[1], e.q[2], e.q[3]); if (g.userData.update) g.userData.update(e, dt);
}
PIC.forEach(sweep);
}
const sweep = (g, e) => { if (g.userData.st !== stamp) { if ((stamp & 7) === 0) release(e, g); else g.visible = false; } }, farOff = e => { const d = hypot(e.x - V.org.x, e.y - V.org.y, e.z - V.org.z); return d > seen(e); };
function step(n) {
W.t += n; GEMI.on && GEMI.tick(n); TMP.length = 0; for (let i = 0; i < W.list.length; i++) { const e = W.list[i]; if (e.alive && air(e)) TMP.push(e); }
for (let i = 0; i < TMP.length; i++) { const e = TMP[i]; if (!e.alive || e.del) continue; if (e !== W.me || e.ai) PILOT.tick(e, n); else if (PILOT.oyuncu) PILOT.oyuncu(e, n); FDM.step(e, n); }
SILAH.tick(n); ARIZA.tick(n); if (KU.on && ARIZA.kurtarma.v && ARIZA.kurtarma.v.kes) KU.kes = true; if (HEDEF.tick) HEDEF.tick(n); US.tick(n); OPS.tick(n); REPLAY.rec(n);
}
const moving = e => air(e) || shot(e) || e.k === 'parasut' || e.k === 'gemi' || !!e.yol; let mk = 0; const SOFT = [];
const DIS = [], D0 = [0, 0, 0, 1]; function disari() { DIS.length = 0; const T = US.trafik, k = ARIZA.kurtarma.v; if (T) { for (const e of T.jet) DIS.push(e); if (T.heli) DIS.push(T.heli); } if (k && k.heli) DIS.push(k.heli); if (GEMI.on) { if (GEMI.HY && GEMI.HY.e) DIS.push(GEMI.HY.e); if (GEMI.HE) DIS.push(GEMI.HE); } }
function mark() { mk++; disari(); for (const e of DIS) markE(e); for (let i = 0; i < W.list.length; i++) if (moving(W.list[i])) markE(W.list[i]); }
function markE(e) { { const p = e._p || (e._p = new Float64Array(14)), q = e.q || D0; p[0] = e.x; p[1] = e.y; p[2] = e.z; p[3] = q[0]; p[4] = q[1]; p[5] = q[2]; p[6] = q[3]; e._k = mk; } }
function soften(a) {
SOFT.length = 0; if (a >= .999) return;
for (const e of DIS) softE(e, a); for (let i = 0; i < W.list.length; i++) softE(W.list[i], a);
}
function softE(e, a) {
{
const p = e._p; if (!p || e._k !== mk) return; const q = e.q || D0, dx = e.x - p[0], dy = e.y - p[1], dz = e.z - p[2]; if (dx * dx + dy * dy + dz * dz > 3600) return;
p[7] = e.x; p[8] = e.y; p[9] = e.z; p[10] = q[0]; p[11] = q[1]; p[12] = q[2]; p[13] = q[3]; SOFT.push(e); e.x = p[0] + dx * a; e.y = p[1] + dy * a; e.z = p[2] + dz * a;
const s = p[3] * q[0] + p[4] * q[1] + p[5] * q[2] + p[6] * q[3] < 0 ? -1 : 1; for (let j = 0; j < 4; j++) q[j] = p[3 + j] * s * (1 - a) + q[j] * a; Q.norm(q);
}
}
function harden() { for (const e of SOFT) { const p = e._p, q = e.q || D0; e.x = p[7]; e.y = p[8]; e.z = p[9]; q[0] = p[10]; q[1] = p[11]; q[2] = p[12]; q[3] = p[13]; } SOFT.length = 0; }
function simulate(dt) { acc = min(acc + dt * TIME.k, .1); while (acc >= H && !REPLAY.on) { acc -= H; if (acc < H) mark(); step(H); } }
const SLOW = { t: 0, k: 1, hold: 1 }; /** k: speed, sec: real seconds */
function slow(k, sec) { SLOW.k = k; SLOW.t = sec; }
function pace(dt) { if (SLOW.t > 0) SLOW.t -= dt; const w = min(SLOW.t > 0 ? SLOW.k : 1, SLOW.hold); TIME.k += (w - TIME.k) * (1 - exp(-dt * (w < TIME.k ? 16 : 3.2))); if (abs(TIME.k - w) < .004) TIME.k = w; }
const v1 = new V3(), v2 = new V3(), up = new V3(), m4 = new M4(), O0 = new V3(), qa = new Q4(), qt = new Q4(), XAX = new V3(1, 0, 0), YAX = new V3(0, 1, 0);
const C = { on: false, q: new Q4(), who: null, ab: 0, v: 0, g: 1, kick: 0, abW: 0, td: new V3(0, 0, -1), tOn: false }, LOOK = { yaw: 0, pit: 0, hold: 0, drag: false, geri: false, by: 0 }, BL = { t: 0, T: .5, x: 0, y: 0, z: 0, q: new Q4() }, FLY = { on: false, x: 0, y: 0, z: 0, n: 0, fov: 40 }, MIS = { e: null, t: 0, x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: -1, dead: 0 }, FREE = { yaw: 2.4, pit: .18, d: 2.2, fov: 50 }, ORB = { a: 0 };
let prevView = 'takip', fovN = 60;
const flat = () => V.w < V.h, ground = (x, z) => { const g = max(0, GEO.h(x, z)); if (!GEMI.on) return g; const d = GEMI.guverte(x, z); return d === null ? g : max(g, d); };
const aim = (o, x, y, z, u) => { v2.set(x, y, z); m4.lookAt(O0, v2, u); return o.setFromRotationMatrix(m4); };
function clear(P, p, h = 3) { let g = ground(P.x, P.z) + h; if (P.y < g) P.y = g; for (let i = 1; i < 4; i++) { const u = i / 4, y = lerp(P.y, p.y, u), k = ground(lerp(P.x, p.x, u), lerp(P.z, p.z, u)) + h * .6; if (y < k) P.y += (k - y) / (1 - u); } }
const P = { x: 0, y: 0, z: 0 }; let near = 1.5;
function chase(m, s, dt, lk) {
const len = m.J.len, ab = m.ab || 0, port = flat(); qa.set(m.q[0], m.q[1], m.q[2], m.q[3]); const inis = !m.gnd && m.gearPos > .5 && m.vy < 3 ? 1 : 0, yb = m.gnd ? 1 : inis && m.ra < 45 ? .5 * (1 - m.ra / 45) : 0; /* wheels down: the camera climbs so that the runway is seen over the jet */ if (!s.on || s.who !== m) { s.on = true; s.who = m; s.q.copy(qa); s.yer = yb; s.inis = inis; s.dar = 0; s.ab = ab; s.v = m.tas; s.g = m.g; s.kick = 0; }
s.yer += (yb - s.yer) * (1 - exp(-dt * 1.5)); s.inis += (inis - s.inis) * (1 - exp(-dt * .9)); { const u = US.v, p = u && u.park; s.dar += ((p && p.siper && hypot(m.x - p.x, m.z - p.z) < 30 ? 1 : 0) - s.dar) * (1 - exp(-dt * 1.6)); } s.q.slerp(qa, 1 - exp(-dt * 6.4)); s.ab += (ab - s.ab) * (1 - exp(-dt * 2.6)); s.v += (m.tas - s.v) * (1 - exp(-dt * 1.1)); s.g += ((m.g || 1) - s.g) * (1 - exp(-dt * 4)); if (ab > .4 && s.abW <= .4) s.kick = 1; s.abW = ab; s.kick *= exp(-dt * 2.4);
const pull = clamp((m.tas - s.v) / 26, -.8, 1), fast = clamp((m.mach || .6) - .5, 0, 1.4); qt.copy(s.q);
const lev = clamp(opt('ufuk') === undefined ? .3 : opt('ufuk'), 0, 1); if (lev > .01) { v1.set(0, 0, -1).applyQuaternion(qt); up.set(0, 1, 0).applyQuaternion(qt); const w = lev * (1 - v1.y ** 4) * sstep(-.35, .35, up.y); up.multiplyScalar(1 - w).addScaledVector(YAX, w); aim(qt, v1.x, v1.y, v1.z, up); }
const yaw = lk ? LOOK.yaw : 0, pit = lk ? LOOK.pit : 0; if (yaw || pit) { qt.multiply(qa.setFromAxisAngle(YAX, yaw)).multiply(qa.setFromAxisAngle(XAX, pit)); }
const zoom = opt('uzak') || 1, D = len * (1.36 + .17 * s.ab + .15 * pull + .10 * fast) * (port ? 1.26 : 1) * zoom * (1 - .2 * s.yer), h = len * (.29 + (port ? .08 : .2) * s.inis - .011 * clamp(s.g - 1, -2, 8)) * (port ? 1.25 : 1) * (1 - .36 * s.yer), D1 = lerp(D, min(D, len * .5 + 2.5), s.dar); v1.set(0, lerp(h, min(h, 3), s.dar), D1).applyQuaternion(qt); P.x = m.x + v1.x; P.y = m.y + v1.y; P.z = m.z + v1.z;
fovN = (port ? 73 : 60) + 5.5 * s.ab + 4.5 * s.kick + 5 * fast; const L = HUD.L; if (L && L.h === V.h && !REPLAY.on) { const a = atan((.5 - L.cy / L.h) * 2 * tan(fovN * D2R / 2)); qt.multiply(qa.setFromAxisAngle(XAX, -a)); } clear(P, m, lerp(3.2, 1.6, s.yer)); near = s.dar > .1 ? .6 : 1.5; return qt;
}
const hedefOf = m => { const k = m.kilit && m.kilit.hedef; if (k && k.alive) return k; const i = OPS.isaret; if (i && i.e && i.e.alive) return i.e; let b = null, bd = 40000; for (const e of W.list) if (e.alive && e.tr === 1 && !shot(e)) { const d = dist(e, m); if (d < bd) { bd = d; b = e; } } return b; };
const kolOf = m => { for (const e of W.list) if (e !== m && e.alive && e.tr === m.tr && e.k === 'jet' && !e.ray && (e.grp === 'kanat' || e.ai && e.ai.lead === m)) return e; return null; };
function hedefCam(m, dt) {
const t = hedefOf(m); if (!t) { C.tOn = false; return chase(m, C, dt, true); } const len = m.J.len, d = dist(m, t) || 1; v1.set((t.x - m.x) / d, (t.y - m.y) / d, (t.z - m.z) / d); if (!C.tOn) { C.td.copy(v1); C.tOn = true; } C.td.lerp(v1, 1 - exp(-dt * 5)).normalize(); C.on = false;
const s = C.td, l = hypot(s.x, s.z) || 1, rx = -s.z / l, rz = s.x / l, D = len * (flat() ? 2.3 : 1.7), lift = len * .46; up.set(0, 1, 0); P.x = m.x - s.x * D + rx * len * .34; P.y = m.y - s.y * D + lift * (1 - abs(s.y) * .6); P.z = m.z - s.z * D + rz * len * .34; clear(P, m, 3.2); const ty = (.5 - .4) * tan(30 * D2R); fovN = (flat() ? 74 : 56) - 10 * sstep(1200, 6000, d); near = 1.5; v1.set(t.x - P.x, t.y - P.y, t.z - P.z).normalize(); aim(qt, v1.x, v1.y - ty * .8, v1.z, up); return qt;
}
const lastMissile = m => { let b = null; for (const e of W.list) if (e.alive && shot(e) && e.by === m && (!b || e.t0 > b.t0)) b = e; return b; };
function misCam(m, dt) {
let e = MIS.e; if (e && !e.alive) { MIS.dead += dt; if (MIS.dead > 1.9) { MIS.e = null; view(prevView === 'fuze' ? 'takip' : prevView); return chase(m, C, dt, false); } e = null; } else if (!e) { e = lastMissile(m); if (!e) { view(prevView === 'fuze' ? 'takip' : prevView); UI.note('Havada füzen yok', 'bilgi'); return chase(m, C, dt, false); } MIS.e = e; MIS.dead = 0; MIS.on = false; }
near = .4; up.set(0, 1, 0); if (e) { const v = hypot(e.vx, e.vy, e.vz) || 1, k = MIS.on ? 1 - exp(-dt * 7) : 1; MIS.on = true; MIS.dx = lerp(MIS.dx, e.vx / v, k); MIS.dy = lerp(MIS.dy, e.vy / v, k); MIS.dz = lerp(MIS.dz, e.vz / v, k); MIS.x = e.x; MIS.y = e.y; MIS.z = e.z; const t = e.hedef, l = hypot(MIS.dx, MIS.dz) || 1; P.x = e.x - MIS.dx * 5.5 - MIS.dz / l * 3.4; P.y = e.y - MIS.dy * 5.5 + 1.7; P.z = e.z - MIS.dz * 5.5 + MIS.dx / l * 3.4; clear(P, e, 1.6); fovN = 62; if (t && t.alive && dist(e, t) < 9000) { const d = dist(P, t); v1.set((t.x - P.x) / d, (t.y - P.y) / d, (t.z - P.z) / d); const w = sstep(9000, 1500, d) * .8; return aim(qt, lerp(MIS.dx, v1.x, w), lerp(MIS.dy, v1.y, w) - .05, lerp(MIS.dz, v1.z, w), up); } return aim(qt, MIS.dx, MIS.dy - .08, MIS.dz, up); }
const b = 1 - exp(-MIS.dead * 2.2); P.x = MIS.x - MIS.dx * (10 + 70 * b); P.y = MIS.y - MIS.dy * (10 + 70 * b) + 6 + 22 * b; P.z = MIS.z - MIS.dz * (10 + 70 * b); clear(P, MIS, 3); fovN = 58; return aim(qt, MIS.x - P.x, MIS.y - P.y, MIS.z - P.z, up);
}
function flyBy(m, dt) {
const v = hypot(m.vx, m.vy, m.vz) || 1, len = m.J.len; let d = hypot(FLY.x - m.x, FLY.y - m.y, FLY.z - m.z); const past = (m.x - FLY.x) * m.vx + (m.y - FLY.y) * m.vy + (m.z - FLY.z) * m.vz > 0;
if (!FLY.on || past && d > v * 1.9 + 120 || d > v * 5 + 900 || m.gnd && past && d > 60 + v) { FLY.on = true; const T = m.gnd ? clamp(46 / v, 1.7, 9) : 1.7, s = FLY.n++ % 2 ? 1 : -1, l = hypot(m.vx, m.vz) || 1, o = len * (.9 + .5 * abs(sin(FLY.n * 2.1))), g = [m.x + m.vx * T, m.y + m.vy * T, m.z + m.vz * T]; FLY.x = g[0] - m.vz / l * o * s; FLY.z = g[2] + m.vx / l * o * s; FLY.y = max(g[1] + (FLY.n % 3 - 1) * len * .4, ground(FLY.x, FLY.z) + 2.5); FLY.fov = 0; d = hypot(FLY.x - m.x, FLY.y - m.y, FLY.z - m.z); }
P.x = FLY.x; P.y = FLY.y; P.z = FLY.z; const w = clamp(2 * atan(len * (flat() ? 1.7 : 1.15) / max(d, len)) * R2D, 7, 68); FLY.fov = FLY.fov ? FLY.fov + (w - FLY.fov) * (1 - exp(-dt * 6)) : w; fovN = FLY.fov; near = 1; up.set(0, 1, 0); return aim(qt, m.x - P.x, m.y - P.y, m.z - P.z, up);
}
function freeCam(m) { const len = m.J.len, D = len * FREE.d, a = FREE.yaw - m.hdg * D2R, c = cos(FREE.pit); P.x = m.x + sin(a) * c * D; P.y = m.y + sin(FREE.pit) * D; P.z = m.z + cos(a) * c * D; clear(P, m, 1.6); fovN = FREE.fov; near = .6; up.set(0, 1, 0); return aim(qt, m.x - P.x, m.y - P.y, m.z - P.z, up); }
function deadCam(m, dt) { ORB.a += dt * .16; const D = 46 + m.J.len * 1.6; P.x = m.x + sin(ORB.a) * D; P.y = m.y + D * .42; P.z = m.z + cos(ORB.a) * D; clear(P, m, 6); fovN = flat() ? 66 : 52; near = 1.5; up.set(0, 1, 0); return aim(qt, m.x - P.x, m.y - P.y + 3, m.z - P.z, up); }
const FRAME = { x: 0, y: 0, w: 1, h: 1 };
function menuCam(m, dt) {
const s = V.sunDir || WORLD.sun, az = atan2(s.x, s.z), A = az + PI + .62 + sin(V.t * .055) * .5, el = .10 + .07 * sin(V.t * .041 + 1), len = m.J.len, fv = 34, asp = V.w / V.h, k = tan(fv * D2R / 2), need = max(len * .55 / (k * asp * (FRAME.w / V.w)), len * .30 / (k * (FRAME.h / V.h))), D = need * (1.04 + .05 * sin(V.t * .07)), c = cos(el);
P.x = m.x + sin(A) * c * D; P.y = m.y + sin(el) * D; P.z = m.z + cos(A) * c * D; fovN = fv; near = 1; up.set(sin(V.t * .09) * .05, 1, 0); return aim(qt, m.x - P.x, m.y - P.y, m.z - P.z, up);
}
const offs = { on: false }; function shift(on) { const c = V.cam; if (!on && (OF.x || OF.y) && !REPLAY.on && (V.ust || V.view !== 'kokpit')) { c.setViewOffset(V.w, V.h, -OF.x, -OF.y, V.w, V.h); offs.on = true; return; } if (on) { const X = FRAME.x + FRAME.w / 2 - V.w / 2, Y = FRAME.y + FRAME.h / 2 - V.h / 2; c.setViewOffset(V.w, V.h, -X, -Y, V.w, V.h); offs.on = true; } else if (offs.on) { offs.on = false; c.clearViewOffset(); } }
const nz = (t, a) => sin(t * 37.7 + a) * .5 + sin(t * 61.3 + a * 2.1) * .33 + sin(t * 97.1 + a * 3.7) * .17;
function camera(dt) {
const c = V.cam, m = W.me; near = 1.5;
if (V.kam) { const o = V.kam(dt); if (o) { P.x = o.x; P.y = o.y; P.z = o.z; up.set(0, 1, 0); aim(c.quaternion, o.tx - o.x, o.ty - o.y, o.tz - o.z, up); fovN = o.fov; near = o.near || .3; } } // a camera from outside (tests, films)
else if (REPLAY.on) { V.ust = ''; const o = REPLAY.shot(dt); P.x = o.x; P.y = o.y; P.z = o.z; up.set(o.ux, o.uy, o.uz); aim(c.quaternion, o.tx - o.x, o.ty - o.y, o.tz - o.z, up); fovN = o.fov; near = o.near; }
else if (!m) return;
else {
if (!LOOK.drag) { if (LOOK.hold > 0) LOOK.hold -= dt; else if (!LOOK.geri) { const k = exp(-dt * 4.5); LOOK.yaw *= k; LOOK.pit *= k; if (abs(LOOK.yaw) + abs(LOOK.pit) < .002) LOOK.yaw = LOOK.pit = 0; } }
const kv = KU.on ? ARIZA.kurtarma.v : null, sv = kv ? null : svVar(m); if (SV.on && !sv) svSon(m); V.ust = kv ? 'kurtarma' : sv ? 'servis' : '';
let q; if (mode === 'menu') { q = menuCam(m, dt); c.quaternion.copy(q); }
else if (kv) { q = kuCam(kv, dt); c.quaternion.copy(q); }
else if (sv) { q = svCam(m, sv, dt); c.quaternion.copy(q); }
else if (!m.alive) { q = deadCam(m, dt); c.quaternion.copy(q); }
else if (V.view === 'kokpit' && cockpit) { const u = cockpit.userData; qa.set(m.q[0], m.q[1], m.q[2], m.q[3]); v1.copy(u.eye).applyQuaternion(qa); P.x = m.x + v1.x; P.y = m.y + v1.y; P.z = m.z + v1.z; c.quaternion.copy(qa); if (u.look) c.quaternion.multiply(u.look); C.ab += ((m.ab || 0) - C.ab) * (1 - exp(-dt * 2.6)); fovN = (flat() ? 82 : 66) + 3 * C.ab; near = 1; C.on = false; }
else {
const v = V.view; if (v === 'hedef') q = hedefCam(m, dt); else if (v === 'fuze') q = misCam(m, dt); else if (v === 'gecis') q = flyBy(m, dt); else if (v === 'serbest') q = freeCam(m); else if (v === 'kanat') q = kanatCam(m); else if (v === 'kule') q = kuleCam(m, dt); else if (v === 'kol') { const w = kolOf(m); q = w ? chase(w, C2, dt, true) : chase(m, C, dt, true); } else q = chase(m, C, dt, true); c.quaternion.copy(q);
if (BL.t > 0) { BL.t -= dt; const u = clamp(1 - BL.t / BL.T, 0, 1), k = u * u * (3 - 2 * u); P.x = lerp(m.x + BL.x, P.x, k); P.y = lerp(m.y + BL.y, P.y, k); P.z = lerp(m.z + BL.z, P.z, k); c.quaternion.slerp(BL.q, 1 - k); }
}
if (AR.t > 0 && m.alive && mode === 'fly') yayUygula(m, c, dt);
if (mode !== 'menu') { const s = V.shake || 0, amp = opt('sarsinti') === undefined ? 1 : opt('sarsinti'), con = (m.alive ? .05 * (m.ab || 0) + .34 * (m.sars || 0) + (m.atesV ? .20 : 0) + (m.gnd ? .13 * sstep(3, 75, m.tas) : .12 * sstep(180, 40, m.ra) * sstep(130, 260, m.tas)) + sarsYer(m) : 0) * (V.ust ? 0 : 1), a = (s * s * 1.9 + con * .55) * amp * D2R * (V.view === 'gecis' || V.view === 'fuze' || V.view === 'kule' ? V.view === 'kule' ? .12 : .45 : 1), t = V.t; if (a > 1e-5 && !TIME.paused) c.quaternion.multiply(qa.set(nz(t, 0) * a * .5, nz(t, 2) * a * .5, nz(t, 4) * a * .7, 1).normalize()); }
}
if (dt > 0) V.shake *= exp(-dt * 3.1); if (V.shake < .004) V.shake = 0; V.org.x = P.x; V.org.y = P.y; V.org.z = P.z; if (abs(c.fov - fovN) > .01 || c.near !== near) { c.fov = fovN; c.near = near; c.updateProjectionMatrix(); }
}
const C2 = { on: false, q: new Q4(), who: null, ab: 0, v: 0, g: 1, kick: 0, abW: 0 };
function view(n) {
const m = W.me, old = V.view; if (!m) return; if (SV.on && mode === 'fly') { if (!n) { const L = svListe(), i = L.findIndex(q => q[0] === SV.sec), a = L[(i + 1) % L.length]; svSec(a[0]); UI.note('Kamera: ' + a[1], 'bilgi'); return; } SV.kapali = true; }
if (!n) { let i = max(0, VIEWS.indexOf(old)); for (let k = 0; k < VIEWS.length; k++) { i = (i + 1) % VIEWS.length; const v = VIEWS[i]; if (v === 'hedef' && !hedefOf(m) || v === 'kol' && !kolOf(m) || v === 'fuze' && !lastMissile(m) || v === 'kanat' && !(m.gnd || m.gearPos > .5) || v === 'kule' && !kuleVar(m)) continue; n = v; break; } }
if (n === 'kol' && !kolOf(m)) { UI.note('Yanında kanat arkadaşı yok', 'bilgi'); return; } if (n === 'kule' && !kuleYer(m)) { UI.note('Yakında kule yok', 'bilgi'); return; } if (n === 'fuze') { const e = lastMissile(m); if (!e) { UI.note('Havada füzen yok', 'bilgi'); return; } MIS.e = e; MIS.dead = 0; MIS.on = false; }
if (old !== 'fuze' && old !== 'gecis' && old !== 'serbest') prevView = old; const soft = m.alive && mode === 'fly' && !REPLAY.on && old !== 'kokpit' && n !== 'kokpit' && old !== 'gecis' && n !== 'gecis' && n !== 'fuze' && old !== 'fuze' && old !== 'menu' && old !== 'kule' && n !== 'kule' && old !== n; if (soft) { BL.t = BL.T; BL.x = V.org.x - m.x; BL.y = V.org.y - m.y; BL.z = V.org.z - m.z; BL.q.copy(V.cam.quaternion); } else { BL.t = 0; C.on = false; }
V.view = n; C2.on = false; C.tOn = false; FLY.on = false; LOOK.yaw = LOOK.pit = 0; LOOK.geri = false; if (n === 'serbest') FREE.d = flat() ? 3 : 2.2; if (n === 'kokpit') needCockpit(); BUS.emit('view', n); offs.on = false; return n;
}
const KL = { t: -99, id: '', x: 0, y: 0, z: 0 };
function kuleYer(m) {
if (abs(V.t - KL.t) > .8) {
KL.t = V.t; KL.id = ''; let bd = 9000; if (GEMI.on && GEMI.e) { const d = hypot(m.x - GEMI.e.x, m.z - GEMI.e.z); if (d < bd) { bd = d; KL.id = 'poyraz'; } }
for (const id in YER) { const y = YER[id]; if (y.k !== 'us') continue; const d = hypot(m.x - y.x, m.z - y.z); if (d >= bd) continue; const u = GEO.us(id); if (!u || !u.kule) continue; bd = d; KL.id = id; KL.x = u.kule.x; KL.z = u.kule.z; KL.y = ground(KL.x, KL.z) + 34; }
}
if (KL.id === 'poyraz') { const p = GEMI.dunya(-33, 24.6); KL.x = p.x; KL.z = p.z; KL.y = p.y + 39; } return KL.id;
}
const kuleVar = m => (m.gnd || m.gearPos > .5 && m.ra < 900) && !!kuleYer(m);
function kuleCam(m, dt) {
if (!kuleYer(m)) { view('takip'); return chase(m, C, dt, true); } const dx = m.x - KL.x, dz = m.z - KL.z, l = hypot(dx, dz) || 1, k = KL.id === 'poyraz' ? 0 : min(10, l * .4); P.x = KL.x + dx / l * k; P.z = KL.z + dz / l * k; P.y = KL.y; const d = max(20, dist(P, m)), w = clamp(2 * atan(m.J.len * (flat() ? 2.1 : 1.35) / d) * R2D, 2.4, 62);
FLY.fov = FLY.fov && FLY.on === 2 ? FLY.fov + (w - FLY.fov) * (1 - exp(-dt * 2.2)) : w; FLY.on = 2; fovN = max(FLY.fov, w * .8); near = 2; up.set(0, 1, 0); return aim(qt, dx / l * (l - k), m.y - P.y + m.J.hgt * .12, dz / l * (l - k), up);
}
function kanatCam(m) { const s = m.J.span, l = m.J.len, h = m.J.hgt; qa.set(m.q[0], m.q[1], m.q[2], m.q[3]); v1.set(-s * .52, h * .30, l * .30).applyQuaternion(qa); P.x = m.x + v1.x; P.y = m.y + v1.y; P.z = m.z + v1.z; const g = ground(P.x, P.z) + .5; if (P.y < g) P.y = g; near = .3; fovN = flat() ? 86 : 72; v1.set(s * .36, -h * .10, -l * .72).applyQuaternion(qa); up.set(0, 1, 0).applyQuaternion(qa); return aim(qt, v1.x, v1.y, v1.z, up); }
function sarsYer(m) { if (!m.gnd || !GEMI.on || !m.F || !m.F.gm) return 0; const g = m.gm; return g && (g.cat && g.cat.ph === 'firlat' || g.tel) ? .55 : 0; }
const AR = { t: 0, T: 1, a: 0, r: 0, h: 0, fov: 50, x: 0, y: 0, z: 0 }, SV = { on: false, v: null, w: 'oto', sec: 'oto', cur: '', kapali: false, yaw: 0, pit: 0, zoom: 1, y: 0, p: 0, z: 1, el: 99 };
const SHOT = [['oto', 'Otomatik'], ['genel', 'Genel'], ['yakit', 'Yakıt'], ['silah', 'Silah'], ['tamir', 'Tamir'], ['pilot', 'Kabin'], ['teker', 'Teker']], SHOTG = [['oto', 'Otomatik'], ['genel', 'Genel'], ['ada', 'Kuleden'], ['bas', 'Burundan']];
const cikis = (m, v) => v.ph === 'taksi2' && !v.gemi && v.oto && v.yer && v.yer.siper && v.park && hypot(m.x - v.park.x, m.z - v.park.z) < 26;
const svListe = () => US.v && US.v.gemi ? SHOTG : SHOT, svVar = m => { const v = US.v; if (mode !== 'fly' || !v || !m.alive || v.ph !== 'park' && v.ph !== 'bakim' && v.ph !== 'hazir' && !cikis(m, v)) { SV.kapali = false; return null; } return SV.kapali ? null : v; };
const v3 = new V3(); /** the point near the jet that a camera at p looks at, relative to the jet */
function bakis(q, m, p) { v3.set(0, 0, -1).applyQuaternion(q); const x = m.x - p.x, y = m.y - p.y, z = m.z - p.z, t = max(5, x * v3.x + y * v3.y + z * v3.z); v3.multiplyScalar(t); v3.x -= x; v3.y -= y; v3.z -= z; const l = v3.length(), g = m.J.len * .8; if (l > g) v3.multiplyScalar(g / l); }
function yay(m, T) { const x = V.org.x - m.x, z = V.org.z - m.z; AR.a = atan2(x, z); AR.r = hypot(x, z); AR.h = V.org.y - m.y; bakis(V.cam.quaternion, m, V.org); AR.x = v3.x; AR.y = v3.y; AR.z = v3.z; AR.fov = V.cam.fov; AR.t = AR.T = T; BL.t = 0; if (AR.r > 140 || abs(AR.h) > 120) { AR.t = 0; UI.fade && V.t > .1 && UI.fade(); } }
function yayUygula(m, c, dt) {
AR.t -= dt; const u = clamp(1 - AR.t / AR.T, 0, 1), k = u * u * (3 - 2 * u), b = sin(PI * k), X = P.x - m.x, Z = P.z - m.z, r1 = hypot(X, Z); let da = atan2(X, Z) - AR.a; da = atan2(sin(da), cos(da)); const dis_ = abs(da) > .5 ? max(0, m.J.len * .78 - min(AR.r, r1)) : 0, a = AR.a + da * k, r = lerp(AR.r, r1, k) + b * dis_;
bakis(c.quaternion, m, P); P.y = m.y + lerp(AR.h, P.y - m.y, k) + b * min(2, dis_ * .3); P.x = m.x + sin(a) * r; P.z = m.z + cos(a) * r; clear(P, m, 1); fovN = lerp(AR.fov, fovN, k); if (u < 1) { const w = 1 - b * .3; aim(qa, m.x + lerp(AR.x, v3.x, k) * w - P.x, m.y + lerp(AR.y, v3.y, k) * w - P.y, m.z + lerp(AR.z, v3.z, k) * w - P.z, YAX); c.quaternion.slerp(qa, min(1, (1 - u) * 6)); }
}
function svSec(k) { if (!svListe().some(q => q[0] === k)) return; SV.sec = k; SV.el = 99; SV.yaw = SV.pit = 0; SV.zoom = 1; }
function svSon(m) { SV.on = false; SV.v = null; C.on = C2.on = false; LOOK.yaw = LOOK.pit = 0; if (V.view === 'kokpit') { AR.t = 0; UI.fade && UI.fade(); } else if (m.alive && !GC.on) yay(m, 1.9); }
function svCam(m, v, dt) {
const s = SV; if (!s.on || s.v !== v) { if (s.v !== v) { s.sec = 'oto'; s.yaw = s.pit = s.y = s.p = 0; s.zoom = s.z = 1; } s.on = true; s.v = v; s.cur = ''; s.el = 99; if (V.view === 'kokpit') UI.fade && UI.fade(); else if (!GC.on && V.t > .1 && W.t > 1) yay(m, 1.9); } s.el += dt;
let k = s.sec; const w = typeof BAKIM !== 'undefined' && BAKIM.acik ? BAKIM.kam || 'oto' : s.w; if (w !== s.w) { s.w = w; svSec(w); k = s.sec; } if (v.ph === 'taksi2') k = 'siginak'; if (k === 'oto') k = s.el < 9 && s.cur ? s.cur : v.gemi ? gemiOto(s, v) : US3.oto(v); if (k !== s.cur) { if (s.cur) { yay(m, 1.7); s.yaw = s.pit = s.y = s.p = 0; s.zoom = s.z = 1; } s.cur = k; s.el = 0; }
const q = 1 - exp(-dt * 10); s.y += (s.yaw - s.y) * q; s.p += (s.pit - s.p) * q; s.z += (s.zoom - s.z) * q; near = .5; up.set(0, 1, 0); if (v.gemi) return svGemi(m, k); const o = US3.kamera(k, dt, s.y, s.p, s.z); P.x = o.x; P.y = o.y; P.z = o.z; fovN = svFov(o.fov, true); return aim(qt, o.tx - o.x, o.ty - o.y, o.tz - o.z, up);
}
const OF = { x: 0, y: 0, a: 1.7, h: 1 }; function ofset(dt) { const c = SV.on && typeof BAKIM !== 'undefined' && BAKIM.acik ? BAKIM.cerceve : null, q = 1 - exp(-dt * 4), W1 = c && c.w > 40 ? c.w : V.w, H1 = c && c.h > 40 ? c.h : V.h; OF.x += ((c ? c.x + W1 / 2 - V.w / 2 : 0) - OF.x) * q; OF.y += ((c ? c.y + H1 / 2 - V.h / 2 : 0) - OF.y) * q; OF.a += (W1 / H1 - OF.a) * q; OF.h += (H1 / V.h - OF.h) * q; if (abs(OF.x) + abs(OF.y) < .4 && !c) OF.x = OF.y = 0; }
function svFov(f, us3) { let t = tan(f * D2R / 2); if (us3 && V.h > V.w) t /= min(1.75, V.h / V.w); return min(98, 2 * atan(t * clamp(1.45 / OF.a, 1, 1.9) / OF.h) * R2D); }
function gemiOto(s, v) { const on = t => (v.is || []).some(j => j.on && j.tur === t), L = ['genel']; if (on('silah') || on('sok')) L.push('gsil'); if (on('yakit')) L.push('gyak'); if (s.cur && L.length > 1) { const i = L.indexOf(s.cur); return L[(i + 1) % L.length]; } return L[0]; }
function svGemi(m, k) {
const s = SV, len = m.J.len; if (k === 'ada') { const p = GEMI.dunya(-33, 24.6); P.x = p.x; P.z = p.z; P.y = p.y + 30; const d = dist(P, m); fovN = clamp(2 * atan(len * s.z / d) * R2D, 6, 70); fovN = svFov(fovN); return aim(qt, m.x - P.x, m.y - P.y, m.z - P.z, up); }
const A = m.hdg * D2R + (k === 'bas' ? .25 : k === 'gsil' ? 2.45 + sin(V.t * .13) * .25 : k === 'gyak' ? .95 + sin(V.t * .13) * .2 : -.55 + sin(V.t * .1) * .8) + s.y, r = len * (k === 'bas' ? .82 : k === 'gsil' ? .78 : k === 'gyak' ? .72 : 1.02) * s.z; P.x = m.x + sin(A) * r; P.z = m.z - cos(A) * r; P.y = m.y + .6 + len * .1 * (1 + .5 * sin(V.t * .07)) + s.p * r * .8; const l = GEMI.yerel(P.x, P.z), a = GEMI.ADA; if (l && a && l.f > a.f0 - 3 && l.f < a.f1 + 3 && l.r > a.r0 - 3 && l.r < a.r1 + 3) { const p = GEMI.dunya(l.f, a.r0 - 3); P.x = p.x; P.z = p.z; } clear(P, m, 1.1); fovN = svFov(46); return aim(qt, m.x - P.x, m.y - m.J.hgt * .05 - P.y, m.z - P.z, up);
}
const GC = { on: false, ph: '', t: 0, T: 0, s0: 0, s1: 0, ek: 0, hz: false, el: null, no: 0, x: 0, z: 0, son: '' };
function kesik() { C.on = C2.on = C.tOn = false; BL.t = AR.t = 0; FLY.on = false; SV.cur = ''; SV.el = 99; LOOK.yaw = LOOK.pit = 0; KL.t = -99; }
function gecis(txt, sn = 0) {
sn = clamp(sn || 0, 0, 7200); if (off && !api.film || mode !== 'fly' || busy) { kesik(); GC.ek += sn; return; }
if (!GC.el) { const d = GC.el = document.createElement('div'); d.id = 'gecis'; d.style.cssText = 'position:fixed;inset:0;z-index:39;background:#070d14;color:#f5eee2;opacity:0;pointer-events:none;display:none;align-items:center;justify-content:center;flex-direction:column;text-align:center;gap:4px'; d.innerHTML = '<b style="font-size:clamp(40px,11vmin,76px);line-height:1;letter-spacing:.02em;font-variant-numeric:tabular-nums"></b><span style="font-size:18px"></span><small style="font-size:14px;opacity:.72"></small>'; document.body.appendChild(d); }
const n = ((WORLD.env && WORLD.env.tod || 12) * 3600 + GC.ek) % 86400; if (!GC.on || GC.ph === 'ac') { GC.t = GC.on ? .28 * +GC.el.style.opacity : 0; GC.ph = 'kap'; GC.s0 = n; GC.s1 = n; GC.T = 0; GC.no++; } GC.on = true; GC.s1 += sn; GC.ek += sn; GC.top = GC.s1 - GC.s0; const [b, s, k] = GC.el.children; s.textContent = txt || ''; k.textContent = GC.top >= 45 ? nfmt(Math.round(GC.top / 60)) + ' dakika geçti' : ''; b.style.display = GC.top >= 45 ? '' : 'none'; GC.el.style.display = 'flex'; saatYaz();
}
function saatYaz() { const u = sstep(.05, 1.05, GC.T), s = lerp(GC.s0, GC.s1, u) / 60 | 0, t = String((s / 60 | 0) % 24).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); if (t !== GC.son) { GC.son = t; GC.el.firstChild.textContent = t; } }
function gecTik(dt) {
const g = GC; g.t += dt; g.T += dt; saatYaz(); let o = 1, tut = true; if (g.ph === 'kap') { o = min(1, g.t / .28); if (g.t >= .28) { g.ph = 'bekle'; g.t = 0; g.hz = false; gecHazir(g.no); } } else if (g.ph === 'bekle') { if (g.hz && g.t > (g.top >= 45 ? .85 : .2) || g.t > 6) { g.ph = 'ac'; g.t = 0; } } else { o = 1 - sstep(0, .55, g.t); tut = false; if (g.t > .55) { gecSil(); return false; } } g.el.style.opacity = o.toFixed(3); return tut;
}
async function gecHazir(no) {
const ok = () => GC.on && GC.no === no && mode === 'fly' && W.me; try { kesik(); hazirUs(); if (GEMI.on && GEMI.e && dist(GEMI.e, W.me) < 40000) hazirGemi(); HZ.L.length = 0; camera(.016); if (WORLD.warm) await WORLD.warm(V.org.x, V.org.y, V.org.z); for (let i = 0; i < 3 && ok(); i++) { render(.03, .03); if (i === 0) await derle(V.scene); await tick0(); } if (ok()) kesik(); } catch (e) { console.error('gecis', e); } if (GC.no === no) GC.hz = true;
}
function gecSil() { GC.on = false; GC.ph = ''; GC.no++; if (GC.el) { GC.el.style.display = 'none'; GC.el.style.opacity = 0; } }
const HZ = { us: 0, gemi: 0, t: 3, L: [] };
function yeniler(f) { const n = V.scene.children.length; f(); for (let i = n; i < V.scene.children.length; i++) for (const o of malzemeler(V.scene.children[i])) HZ.L.push(o); }
function hazirUs() { if (HZ.us) return; HZ.us = 1; yeniler(() => { US3.init(V); US3.quality(V.q); }); }
function hazirGemi() { if (HZ.gemi) return; HZ.gemi = 1; yeniler(() => { GEMI.init(V); GEMI.quality(V.q); }); }
const usYakin = r => { if (US.v) return true; const m = W.me; if (!m) return false; if (GEMI.on && GEMI.e && hypot(m.x - GEMI.e.x, m.z - GEMI.e.z) < r) return true; for (const id in YER) { const y = YER[id]; if (y.k === 'us' && hypot(m.x - y.x, m.z - y.z) < r) return true; } return false; };
function hazirTik(dt) {
const h = HZ; if ((h.t -= dt) > 0 && (h.us && (h.gemi || !GEMI.on) || h.L.length)) return; const m = W.me; if (!m) return; const acil = usYakin(17000), eksik = !h.us || GEMI.on && !h.gemi; if (eksik && acil) { hazirUs(); if (GEMI.on) hazirGemi(); h.t = .05; return; }
if (h.L.length) { const o = h.L.pop(); if (o.parent) V.renderer.compile(Object.create(V.scene, { traverse: { value: f => f(o) } }), V.cam); h.t = acil ? .04 : .45; return; } if (h.t > 0) return; h.t = 1; if (eksik && W.t > 25 && !(m.mws && m.mws.length) && !m.atesV) { if (!h.us) hazirUs(); else hazirGemi(); }
}
const KU = { on: false, n: 0, kes: false, ph: '', t: 0, T: 0, a: 0, x: 0, y: 0, z: 0, ileri: false, bit: false, txt: '', g: null, heli: null, ip: null, adam: null, bot: null, par: null, dum: [], tDum: 0 };
function kuBasla(m) { const v = ARIZA.kurtarma.v; if (!v || v.son || KU.on || KU.n > 1 && !m.atladi) return; KU.n++; KU.on = true; KU.bit = false; KU.T = 0; KU.ph = ''; KU.kes = KU.ileri = false; KU.txt = ''; KU.a = ORB.a; if (V.view === 'kokpit') view('takip'); }
function kuBitir(t) { if (!KU.on) return; KU.on = false; endT = t; BUS.emit('sahne', { on: false }); }
function kuTik(dt) {
const v = ARIZA.kurtarma.v; if (mode !== 'end' || TIME.paused) return; KU.T += dt; if (KU.bit) return; if (!v || KU.T > 100) { kuBitir(.01); return; } if (v.son) { KU.bit = true; endT = 1.6; BUS.emit('sahne', { on: false }); return; }
endT = max(endT, 1); if (KU.txt !== v.txt) { KU.txt = v.txt; BUS.emit('sahne', { on: true, ad: 'Kurtarma', txt: v.txt }); } if (KU.kes) { KU.kes = false; KU.ph = ''; UI.fade && UI.fade(); }
const h = v.heli, p = v.pilot; if (v.ph === 'duman' && v.t > 6 && !KU.ileri) { KU.ileri = true; const dx = h.x - p.x, dz = h.z - p.z, D = hypot(dx, dz) || 1; if (D > 420) { h.x = p.x + dx / D * 330; h.z = p.z + dz / D * 330; h.y = max(ground(h.x, h.z) + 14, max(p.y, 0) + 52); h._k = -1; KU.ph = ''; } }
}
function kuCam(v, dt) {
const p = v.pilot, h = v.heli, k = v.ph === 'duman' && KU.ileri ? 'gel' : v.ph === 'bot' ? 'yerde' : v.ph === 'bitti' ? 'donus' : v.ph; if (k !== KU.ph) { KU.ph = k; KU.t = 0; KU.x = p.x; KU.y = p.y; KU.z = p.z; } KU.t += dt; const t = KU.t, pt = flat() ? 1.3 : 1; up.set(0, 1, 0); near = .4; let tx = p.x, ty = p.y + 1, tz = p.z;
if (k === 'parasut') { const a = KU.a + t * .13, D = 17 * pt; P.x = p.x + sin(a) * D; P.y = p.y - 1.5 + t * .3; P.z = p.z + cos(a) * D; ty = p.y + 2.6; fovN = 52; }
else if (k === 'yerde') { const a = 2.1 + t * .1, D = 6.4 * pt; P.x = p.x + sin(a) * D; P.y = p.y + 1.9; P.z = p.z + cos(a) * D; ty = p.y + .85; fovN = 44; }
else if (k === 'duman' || k === 'gel') { const l = hypot(h.x - p.x, h.z - p.z) || 1, ux = (h.x - p.x) / l, uz = (h.z - p.z) / l, s = k === 'gel' ? -1 : 1, w = k === 'gel' ? 13 : 8; if (KU.t <= dt || !KU.ux && !KU.uz) { KU.ux = ux; KU.uz = uz; } P.x = p.x - KU.ux * w * pt - KU.uz * 3.4 * s; P.z = p.z - KU.uz * w * pt + KU.ux * 3.4 * s; P.y = p.y + (k === 'gel' ? 2.6 : 2.1); const d = dist(P, h), u = clamp(30 / d, .02, .8); tx = lerp(h.x, p.x, u * .5); tz = lerp(h.z, p.z, u * .5); ty = lerp(h.y, p.y + 1, .5 + .1 * u); if (d > 60) { const q = 40 / d; tx = lerp(P.x, h.x, q); tz = lerp(P.z, h.z, q); ty = P.y + (h.y - P.y) * q - 1.2; } fovN = k === 'gel' ? 56 : 48; }
else if (k === 'vinc') { const a = .9 + t * .05, D = 30 * pt; P.x = KU.x + sin(a) * D; P.z = KU.z + cos(a) * D; P.y = KU.y + 5; tx = (h.x + p.x) / 2; tz = (h.z + p.z) / 2; ty = (h.y + KU.y) / 2 + 1; fovN = 54; }
else { const a = h.hdg * D2R + PI + .7 - t * .07, D = (20 + t * 1.2) * pt; P.x = h.x + sin(a) * D; P.z = h.z - cos(a) * D; P.y = h.y + 3.5; tx = h.x; ty = h.y; tz = h.z; fovN = 48; }
{ const q = k === 'vinc' || k === 'donus' ? h : p; clear(P, q, 1.1); } return aim(qt, tx - P.x, ty - P.y, tz - P.z, up);
}
function kuKur() {
if (KU.g) return; const g = KU.g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .8 }), kum = M(0x4b5a3c), kask = M(0xdfe3e6), can = M(0xb93406), koyu = M(0x1c2024), ten = M(0xc99a78), b = (p, G, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(G, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; p.add(o); return o; }, kol_ = (r, h) => new THREE.CylinderGeometry(r, r * .82, h, 8);
const a = KU.adam = new THREE.Group(), kaf = new THREE.SphereGeometry(.15, 14, 10); b(a, new THREE.CylinderGeometry(.2, .17, .56, 10), kum, 0, 1.14, 0); b(a, new THREE.TorusGeometry(.16, .06, 6, 14), can, 0, 1.38, 0, PI / 2); b(a, kaf, kask, 0, 1.62, 0); b(a, new THREE.SphereGeometry(.12, 12, 8), koyu, 0, 1.6, -.055); b(a, new THREE.SphereGeometry(.07, 8, 6), ten, 0, 1.5, -.07);
KU.bac = [b(a, kol_(.085, .86), kum, -.11, .44, 0), b(a, kol_(.085, .86), kum, .11, .44, 0)]; KU.kol = []; for (const s of [-1, 1]) { const q = new THREE.Group(); q.position.set(s * .23, 1.36, 0); b(q, kol_(.062, .62), kum, 0, -.3, 0); b(q, new THREE.SphereGeometry(.06, 8, 6), koyu, 0, -.63, 0); a.add(q); KU.kol.push(q); } g.add(a);
const bt = KU.bot = new THREE.Group(), t = b(bt, new THREE.TorusGeometry(.95, .26, 10, 26), can, 0, .16, 0, PI / 2); t.scale.set(.82, 1.15, 1); b(bt, new THREE.CylinderGeometry(.8, .8, .06, 20), koyu, 0, .1, 0); g.add(bt);
KU.ip = b(g, new THREE.CylinderGeometry(.035, .035, 1, 6), koyu, 0, 0, 0); const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), q = c.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(.5, 'rgba(255,255,255,.4)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(cv);
for (let i = 0; i < 16; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, color: 0xff5410, transparent: true, depthWrite: false, opacity: 0 })); o.userData.t = 99; KU.dum.push(o); g.add(o); }
}
function kuResim(dt) {
const v = KU.on && !REPLAY.on ? ARIZA.kurtarma.v : null; if (!v) { if (KU.g && KU.g.visible) { KU.g.visible = false; if (KU.heli) KU.heli.visible = false; if (KU.par) KU.par.visible = false; } return; } kuKur(); if (!KU.g.parent) V.scene.add(KU.g); KU.g.visible = true; const p = v.pilot, h = v.heli, ox = V.org.x, oy = V.org.y, oz = V.org.z, k = v.ph, yer = k === 'yerde' || k === 'bot' || k === 'duman', A = KU.adam;
KU.g.position.set(p.x - ox, p.y - oy, p.z - oz); A.visible = p.k !== 'heli' && !(k === 'parasut' && v.par); const el = yer && k === 'duman' ? 2.7 + .35 * sin(V.t * 5) : k === 'parasut' || p.k === 'vinc' ? 2.9 : .15; KU.kol[0].rotation.set(0, 0, -(yer ? k === 'duman' ? .15 : .1 : el)); KU.kol[1].rotation.set(0, 0, el); A.rotation.set(0, h ? atan2(-(h.x - p.x), -(h.z - p.z)) : 2.1, k === 'parasut' ? p.sal : 0); KU.bot.visible = !!v.su && (yer || k === 'vinc' && p.k !== 'vinc'); KU.bot.position.y = 0; A.position.y = KU.bot.visible ? -.25 : 0; A.position.x = 0; if (!KU.bot.visible && v.su && p.k !== 'vinc' && k !== 'parasut') A.position.y = -.9;
if (k === 'parasut' && !v.par) { if (!KU.par) { KU.par = JETS.silah('parasut'); V.scene.add(KU.par); } KU.par.visible = true; KU.par.position.set(p.x - ox, p.y - oy, p.z - oz); KU.par.rotation.z = p.sal; A.visible = false; if (KU.par.userData.update) KU.par.userData.update({ k: 'parasut', type: 'parasut', x: p.x, y: p.y, z: p.z, vx: 0, vy: -6, vz: 0, q: [0, 0, 0, 1], t: 9, alive: true }, dt); } else if (KU.par) KU.par.visible = false;
if (h) { if (!KU.heli) { try { KU.heli = GEMI.heliYap(); } catch (e) { KU.heli = new THREE.Group(); } V.scene.add(KU.heli); } const g = KU.heli; g.visible = true; g.position.set(h.x - ox, h.y - oy, h.z - oz); g.quaternion.set(h.q[0], h.q[1], h.q[2], h.q[3]); if (g.userData.update) g.userData.update(h, dt); } else if (KU.heli) KU.heli.visible = false;
KU.ip.visible = !!h && v.vinc > .01; if (KU.ip.visible) { const L = max(.2, p.k === 'vinc' ? h.y - p.y - 1.5 : 14 * v.vinc), x = h.x - p.x, z = h.z - p.z; KU.ip.scale.y = L; KU.ip.position.set(x, h.y - p.y - .6 - L / 2, z); }
const w = WORLD.env && WORLD.env.wind || [2, 1]; KU.tDum -= dt; for (const o of KU.dum) { const u = o.userData; if (u.t > 5.5) { if (v.duman.on && KU.tDum <= 0 && dt > 0) { KU.tDum = .32; u.t = 0; u.x = v.duman.x; u.y = v.duman.y + .3; u.z = v.duman.z; u.r = Math.random() * 6; } else { o.visible = false; continue; } } u.t += dt; const a = u.t / 5.5; u.x += (w[0] * .5 + sin(u.r + u.t) * .5) * dt; u.z += w[1] * .5 * dt; u.y += (2.6 - a * 1.3) * dt; o.visible = true; o.position.set(u.x - p.x, u.y - p.y, u.z - p.z); const s = .9 + a * 6.5; o.scale.set(s, s, 1); o.material.rotation = u.r + a; o.material.opacity = .62 * min(1, u.t * 3) * (1 - a) * (1 - a * .4); }
}
function kuSil() { if (KU.on) BUS.emit('sahne', { on: false }); KU.on = false; KU.ph = ''; if (KU.g && KU.g.parent) V.scene.remove(KU.g); for (const o of KU.dum) o.userData.t = 99; if (KU.heli) { V.scene.remove(KU.heli); if (KU.heli.userData.dispose) KU.heli.userData.dispose(); KU.heli = null; } if (KU.par) { V.scene.remove(KU.par); KU.par = null; } }
function needCockpit() { const t = W.me.type; if (cockpit && cockpit.userData.type === t) return; if (cockpit) { V.inScene.remove(cockpit); cockpit.userData.dispose(); cockpit = null; } cockpit = COCKPIT.make(t); cockpit.userData.type = t; V.inScene.add(cockpit); }
function render(dt, real) {
const r = V.renderer, m = W.me; V.dt = dt; V.t += dt; if (REPLAY.on) REPLAY.frame(real); camera(real); ofset(real); shift(mode === 'menu' || !!UI.arka); V.cam.updateMatrixWorld();
WORLD.update(dt); FX.update(dt); HEDEF.update(dt); GEMI.update(dt); pics(dt); kuResim(dt); US3.update(dt); r.clear(); r.render(V.scene, V.cam);
if (V.view === 'kokpit' && cockpit && m && m.alive && !REPLAY.on && !V.ust && mode !== 'menu') {
cockpit.visible = true; cockpit.position.set(m.x - V.org.x, m.y - V.org.y, m.z - V.org.z); cockpit.quaternion.set(m.q[0], m.q[1], m.q[2], m.q[3]); cockpit.userData.update(m, dt); const n = V.cam.near, f = V.cam.far; V.cam.near = .03; V.cam.far = 60; V.cam.updateProjectionMatrix(); r.clearDepth(); r.render(V.inScene, V.cam); V.cam.near = n; V.cam.far = f; V.cam.updateProjectionMatrix();
}
}
let skip = 0;
function frame(dt) {
if (noGL) return; pace(dt); const fly = mode === 'fly' && !TIME.paused && !REPLAY.on;
if (HG.on) { V.t += dt; HG.render(dt); SND.update(dt); UI.tick(dt); return; }
if (mode === 'menu') { cruise(dt); if (!UI.dolu) render(dt, dt); SND.update(dt); UI.tick(dt); return; }
if (mode === 'load') { UI.tick(dt); return; } if (GC.on && !TIME.paused && gecTik(dt)) { SND.update(dt); if (GC.ph !== 'kap') UI.tick(dt); return; }
if (fly) { if (W.me && W.me.alive && !W.me.oto) UI.input(W.me, dt); simulate(dt); hazirTik(dt); } else if (mode === 'end' && !freeze && !REPLAY.on && !TIME.paused) simulate(dt);
if (KU.on) kuTik(dt); if (mode === 'end' && endT > 0 && !REPLAY.on && !TIME.paused && (endT -= dt) <= 0) { freeze = true; UI.report(endR); }
const k = REPLAY.on ? REPLAY.dt(dt) : TIME.paused || freeze ? 0 : dt * TIME.k; if (!REPLAY.on) soften(acc / H); render(k, dt); SND.update(dt); UI.tick(dt); harden(); if (W.me) { GC.x = W.me.x; GC.z = W.me.z; }
}
function cruise(dt) { const m = W.me; if (!m) return; const b = sin(V.t * .13) * 13, p = 1.5 + sin(V.t * .19) * 1.6; Q.hpr(MEN.h, p, b, m.q); Q.att(m); const v = 190; m.vx = sin(MEN.h * D2R) * v; m.vz = -cos(MEN.h * D2R) * v; m.vy = cos(V.t * .19) * 1.2; m.x += m.vx * dt; m.z += m.vz * dt; m.y += m.vy * dt; m.tas = v; m.ias = 330; m.mach = .58; m.ra = 1500; m.ab = MEN.ab = approach(MEN.ab, sin(V.t * .11) > .72 ? 1 : 0, dt * .8); m.thrN = .85; m.g = 1.1; W.t += dt; if (hypot(m.x - MEN.x, m.z - MEN.z) > 52000) { m.x = MEN.x; m.z = MEN.z; } }
const MEN = { h: 40, ab: 0, x: 0, z: 0 };
const PF = { n: 0, t: 0, bad: 0, good: 0, cool: 3, low: 0, ms: 0, up: 0, iyi: 0, tav: 2, cap: 0, eq: 0, f0: 0, q0: 0, son: 0, sans: 0 };
function perfUp() { if (!PF.up || V.q >= PF.tav || (opt('kalite') || 'oto') !== 'oto') return; PF.up = PF.iyi = PF.low = 0; quality(V.q + 1); V.olcek = 1; resize(); }
function perf(dt) {
if (dt > 1.2 || document.hidden) return; PF.t += dt; PF.n++; if (PF.t < 1) return; const f = PF.n / PF.t; V.fps = f; PF.t = PF.n = 0; if (PF.cool > 0) { PF.cool--; return; } if (mode === 'load' || HG.on) return; const a = opt('kalite') === undefined || opt('kalite') === 'oto', floor = V.q === 0 ? .62 : .74, lim = opt('fps') | 0; if (PF.cap && f > 34) PF.cap = 0; const g = f / min(60, lim || 60, PF.cap || 60);
if (g < .68) {
PF.good = PF.iyi = 0; if (++PF.bad >= 2 || g < .4) {
if (!PF.cap && f > 28.5 && f < 31.5 && PF.f0 && abs(f - PF.f0) < 1.2) { if (++PF.eq >= 2) { PF.cap = 30; PF.eq = PF.bad = PF.low = PF.f0 = 0; if (a && V.q < PF.q0) quality(PF.q0); V.olcek = 1; resize(); PF.cool = 3; return; } } else PF.eq = 0;
if (!PF.f0) PF.q0 = V.q; PF.f0 = f; PF.bad = 0; PF.cool = 2; if (PF.son > 0) PF.low++; PF.son = -1; if (V.olcek > floor + .02) { V.olcek = max(floor, V.olcek - (g < .47 ? .2 : .1)); resize(); } else if (a && V.q > 0) { PF.tav = V.q - 1; quality(V.q - 1); V.olcek = .9; resize(); PF.cool = 4; }
}
}
else { PF.bad = 0; if (g > .915) { PF.f0 = 0; if (V.olcek < 1) { if (++PF.good >= 9 + PF.low * 8 && PF.low < 5) { PF.good = 0; PF.son = 1; V.olcek = min(1, V.olcek + .07); PF.cool = 2; resize(); } } else if (a && V.q < 2 && mode === 'fly' && PF.ms < 8 && ++PF.iyi >= 40) { if (V.q < PF.tav) PF.up = 1; else if (PF.iyi > 150 && !PF.sans) { PF.sans = 1; PF.tav++; } } } else PF.iyi = 0; }
}
function quality(q) { V.q = q = clamp(q | 0, 0, 2); for (const m of [WORLD, FX, HEDEF, JETS, US3, GEMI]) if (m.quality) m.quality(q); try { localStorage.setItem('ck-kalite', q); } catch (e) { } }
function guess() { const n = navigator, mob = matchMedia('(pointer:coarse)').matches, c = n.hardwareConcurrency || 4, mem = n.deviceMemory || 4; let s = null; try { s = localStorage.getItem('ck-kalite'); } catch (e) { } const k = { dusuk: 0, orta: 1, yuksek: 2 }[opt('kalite')]; if (k !== undefined) return k; if (s !== null && s >= 0 && s <= 2) return +s; return mob ? (c >= 8 && mem >= 6 || c >= 6 && mem >= 8 ? 1 : 0) : 1; }
const HG = { on: false, s: null, cam: null, jet: null, e: null, key: '', yaw: .7, pit: .13, dist: 1, vy: .12, drag: false, idle: 9, low: 0, alcak: 0,
init() {
const s = this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, .5, 400); s.background = new THREE.Color(0x05090e); s.fog = new THREE.Fog(0x0a1119, 45, 130);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }, R = rng(5);
const fl = cv(1024, 1024, (g, w) => { g.fillStyle = '#39434d'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(' + (R() < .5 ? '10,14,18' : '150,165,178') + ',' + (R() * .06) + ')'; const q = 4 + R() * 60; g.fillRect(R() * w, R() * w, q, q * (.2 + R())); } g.strokeStyle = 'rgba(8,12,16,.75)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, w); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } const c = w / 2; g.lineWidth = 7; g.strokeStyle = '#e9e2d4'; g.beginPath(); g.arc(c, c, 292, 0, 7); g.stroke(); g.lineWidth = 16; g.strokeStyle = '#f0502f'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(c, c, 312, i * PI / 2 + .2, i * PI / 2 + .62); g.stroke(); } g.lineWidth = 6; g.strokeStyle = 'rgba(240,196,74,.85)'; g.beginPath(); g.moveTo(c, 0); g.lineTo(c, w); g.stroke(); });
const fm = new THREE.MeshStandardMaterial({ map: fl, roughness: .38, metalness: .1, transparent: true, opacity: .8 }), f = this.fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), fm); f.rotation.x = -PI / 2; f.receiveShadow = true; f.renderOrder = 1; s.add(f);
const wall = cv(1024, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#202b36'); q.addColorStop(1, '#2c3945'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(180,205,225,.05)'; g.fillRect(i * 16, 0, 5, h); } g.fillStyle = 'rgba(240,80,47,.8)'; g.fillRect(0, h * .80, w, 5); g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 30, w, 1.5); }); wall.wrapS = THREE.RepeatWrapping; wall.repeat.set(3, 1);
const wm = new THREE.MeshStandardMaterial({ map: wall, roughness: .8, metalness: .2, side: THREE.BackSide }), bar = new THREE.Mesh(new THREE.CylinderGeometry(33, 33, 76, 40, 1, true, -PI / 2, PI), wm); bar.rotation.set(-PI / 2, 0, 0); bar.scale.set(1, 1, .56); bar.position.y = 0; s.add(bar);
const rm = new THREE.MeshStandardMaterial({ color: 0x46535f, roughness: .6, metalness: .5 }), lm = new THREE.MeshBasicMaterial({ color: 0xdfeeff, fog: false }); for (let i = 0; i < 7; i++) { const z = -34 + i * 11.4, rb = new THREE.Mesh(new THREE.TorusGeometry(32.4, .38, 6, 40, PI), rm); rb.position.z = z; rb.scale.y = .56; s.add(rb); for (const x of [-11, 11]) { const l = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, 6.4), lm); l.position.set(x, 16.6, z + 5.7); s.add(l); } }
const sky = cv(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1a2c4a'); q.addColorStop(.38, '#4a5a78'); q.addColorStop(.6, '#d98a5a'); q.addColorStop(.74, '#ffc27a'); q.addColorStop(.78, '#ffd9a0'); g.fillStyle = q; g.fillRect(0, 0, w, h); const s_ = g.createRadialGradient(w * .56, h * .74, 4, w * .56, h * .74, 260); s_.addColorStop(0, 'rgba(255,248,220,1)'); s_.addColorStop(.09, 'rgba(255,226,160,.95)'); s_.addColorStop(1, 'rgba(255,140,70,0)'); g.fillStyle = s_; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { g.fillStyle = 'rgba(' + (k % 2 ? '60,50,72' : '255,176,120') + ',.16)'; g.beginPath(); g.ellipse(R() * w, h * (.12 + R() * .5), 60 + R() * 170, 3 + R() * 9, 0, 0, 7); g.fill(); } for (const [c, y0, a] of [['#7d5f66', .76, 26], ['#4b4353', .785, 18]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y0 - a * (sin(x * .013 + a) * .5 + sin(x * .031) * .3 + .4)); g.lineTo(w, h); g.fill(); } g.fillStyle = '#2b2f36'; g.fillRect(0, h * .815, w, h); for (let i = 0; i < 46; i++) { g.fillStyle = i % 5 ? '#ffe9b0' : '#ff6a4a'; g.fillRect(i * 23, h * .822 + (i % 3) * 3, 2.4, 2.4); } });
const sm = new THREE.MeshBasicMaterial({ map: sky, fog: false, toneMapped: false }), sp = new THREE.Mesh(new THREE.PlaneGeometry(96, 42), sm); sp.position.set(0, 14, -46); s.add(sp); const back = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), new THREE.MeshStandardMaterial({ map: wall, roughness: .85 })); back.position.set(0, 18, 38); back.rotation.y = PI; s.add(back);
const bx = (w, h, d, c, x, y, z, ry = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: c, roughness: .7 })); q.position.set(x, y, z); q.rotation.y = ry; q.castShadow = true; s.add(q); return q; }; for (const [x, z, a] of [[-24, -20, .2], [-25, -8, -.1], [24, -14, .1], [25, -27, -.2]]) { bx(3.4, 1.5, 1.8, 0xc9a23a, x, .95, z, a); bx(1.5, .5, 1.7, 0x2a3138, x + .6, 1.95, z, a); bx(3.6, .3, 2, 0x20262c, x, .2, z, a); } for (const [x, z] of [[-26, -14], [-26, -1], [26, -20], [26, -7], [-26, -27]]) { bx(2, 2.1, 1.1, 0xd1492e, x, 1.05, z); bx(2.02, .06, 1.12, 0x20262c, x, 1.4, z); bx(2.02, .06, 1.12, 0x20262c, x, .75, z); }
const k = this.key1 = new THREE.DirectionalLight(0xffb27a, 2.5); k.position.set(9, 11, -34); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); const c = k.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 4; c.far = 80; k.shadow.bias = -.0008; const b = new THREE.DirectionalLight(0xbcd8ff, 1.15); b.position.set(-9, 26, 16); const d = new THREE.DirectionalLight(0x86aede, .45); d.position.set(22, 7, 14); s.add(k, b, d, new THREE.HemisphereLight(0x9fb9d6, 0x2b2622, .5)); this.up = b;
this.e = { k: 'jet', type: '', J: JET.kaan, ctl: { pit: 0, rol: 0, yaw: 0, thr: 0, brk: 0, gear: 1 }, tas: 0, ias: 0, gearPos: 1, gnd: true, hp: 1, hasar: { motor: 0, kanat: 0, kuyruk: 0, sensor: 0 }, bay: 0, thrN: .06, ab: 0, vapor: 0, g: 1, aoa: 0, rol: 0, sil: { gun: 0, list: [], sec: 0, fl: 0 }, alive: true, q: [0, 0, 0, 1], id: 7 };
},
set(o) {
if (!this.s) this.init(); const e = this.e, key = o.type + '|' + (o.livery || 'std'); if (key !== this.key) { if (this.jet) { this.s.remove(this.jet, this.mir); if (this.jet.userData.dispose) this.jet.userData.dispose(); } e.type = o.type; e.J = JET[o.type]; const g = this.jet = JETS.make(o.type, { lod: V.q === 0 ? 1 : 0, livery: o.livery, tr: 0, no: '57' }); g.position.set(0, e.J.yG, 0); g.rotation.y = PI; this.s.add(g); this.key = key; this.mir = null; }
if (o.sil) e.sil.list = o.sil; this.bay = o.bay || 0; g_(this); function g_(h) { h.jet.userData.update(e, .016); h.jet.traverse(q => { if (q.isMesh && q.material && !q.material.transparent) { q.castShadow = true; q.receiveShadow = true; } }); if (h.mir) h.s.remove(h.mir); h.mir = null; if (V.q > 0) { const sv = []; h.jet.traverse(q => { sv.push(q, q.userData); q.userData = {}; }); h.mir = h.jet.clone(); for (let i = 0; i < sv.length; i += 2) sv[i].userData = sv[i + 1]; h.mir.scale.y = -1; h.mir.position.y = -e.J.yG; h.mir.traverse(q => { q.castShadow = false; if (q.isPoints || q.material && q.material.transparent) q.visible = false; }); h.s.add(h.mir); } }
},
open(o) { const was = this.on; if (o) this.set(o); this.on = true; if (!was) { this.yaw = .62; this.pit = .1; V.renderer.shadowMap.needsUpdate = true; } },
close() { if (!this.on) return; this.on = false; if (JETS.kit && JETS.kit.ambient) JETS.kit.ambient.off = false; },
render(dt) {
const r = V.renderer, c = this.cam, e = this.e, J = e.J, U = JETS.kit && JETS.kit.U; if (!this.drag) { this.idle += dt; if (this.idle > 2.2 && !document.documentElement.classList.contains('sakin')) this.yaw += dt * .13 * sstep(2.2, 4.5, this.idle); } this.low += (this.alcak - this.low) * (1 - exp(-dt * 3)); e.bay = approach(e.bay, this.bay, dt * .9);
let sv = null; if (U) { JETS.kit.ambient.off = true; sv = [U.uSky.value.clone(), U.uHor.value.clone(), U.uGnd.value.clone(), U.uForm.value, U.uLamp && U.uLamp.value]; U.uSky.value.setRGB(.30, .40, .54); U.uHor.value.setRGB(.60, .44, .33); U.uGnd.value.setRGB(.13, .14, .16); U.uForm.value = .15; if (U.uLamp) U.uLamp.value = .6; }
this.jet.userData.update(e, dt); const R = max(J.len, J.span) * .56, fv = 32, k = tan(fv * D2R / 2), asp = V.w / V.h, D0 = max(R * 1.02 / (k * asp * FRAME.w / V.w), R * .62 / (k * FRAME.h / V.h)), D = min(31, D0) * this.dist, pit = clamp(this.pit - this.low * .1, -.02, 1.1), ty = J.yG * lerp(.95, .7, this.low); c.fov = D0 > 31 ? 2 * atan(k * D0 / 31) * R2D : fv; c.aspect = asp; c.position.set(sin(this.yaw) * cos(pit) * D, max(.7, ty + sin(pit) * D), cos(this.yaw) * cos(pit) * D); const lm = 30; c.position.x = clamp(c.position.x, -lm, lm); c.position.z = clamp(c.position.z, -36, 36); c.lookAt(0, ty, 0); c.setViewOffset(V.w, V.h, -(FRAME.x + FRAME.w / 2 - V.w / 2), -(FRAME.y + FRAME.h / 2 - V.h / 2), V.w, V.h); c.updateProjectionMatrix();
const ex = r.toneMappingExposure; r.toneMappingExposure = 1.05; r.clear(); r.render(this.s, c); r.toneMappingExposure = ex; if (sv) { U.uSky.value.copy(sv[0]); U.uHor.value.copy(sv[1]); U.uGnd.value.copy(sv[2]); U.uForm.value = sv[3]; if (U.uLamp) U.uLamp.value = sv[4]; }
}
};
async function boot() {
const c = document.getElementById('c'); try { V.renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); if (!V.renderer.getContext()) throw 0; } catch (e) { noGL = true; UI.fatal('Bu cihazda üç boyutlu görüntü açılamadı', 'Tarayıcını güncelle ya da başka bir tarayıcıyla dene. Donanım hızlandırma kapalıysa ayarlardan açabilirsin.'); return; }
try {
const r = V.renderer; r.debug.checkShaderErrors = /[?&]hata=1/.test(location.search); r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false; V.scene = new THREE.Scene(); V.inScene = new THREE.Scene(); V.cam = new THREE.PerspectiveCamera(60, 1, 1, 200000);
try { OPS.load(JSON.parse(localStorage.getItem('ck-kariyer') || '{}')); } catch (e) { } UI.init(); V.q = guess(); for (const m of [JETS, HEDEF, FX]) if (m.quality) try { m.quality(V.q); } catch (e) { } resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, () => SND.init(), { passive: true });
c.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; if (mode === 'fly') pause(true); UI.lost(true); }); c.addEventListener('webglcontextrestored', () => { lost = false; last = 0; UI.lost(false); setTimeout(resize, 60); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'fly' && !TIME.paused && !off) pause(true); save(); } last = 0; }); addEventListener('pagehide', save);
const dur = sur(.1, .5, 'Harita çiziliyor'); await tick0(); try { await WORLD.init(V); } finally { dur(); } if (WORLD.lights) WORLD.lights(V.inScene); UI.loading(.55, 'Gökyüzü boyanıyor'); await tick0(); FX.init(V); await menu(true); ready = true; requestAnimationFrame(loop);
} catch (e) { console.error(e); UI.fatal('Oyun açılırken bir sorun çıktı', 'Sayfayı yenilemek çoğu zaman yeter. Kaydın duruyor.'); }
}
let lost = false;
function malzemeler(sc) {
const M = new Set(), L = []; sc.traverse(o => { if (!o.material) return; const m = Array.isArray(o.material) ? o.material : [o.material], k = (o.isInstancedMesh ? 'i' : o.isSkinnedMesh ? 's' : '') + (o.receiveShadow ? 'r' : ''); let yeni = false; for (const q of m) { const key = q.uuid + k; if (!M.has(key)) { M.add(key); yeni = true; } } if (yeni) L.push(o); }); return L;
}
async function derle(sc, a, b, txt) {
const L = malzemeler(sc); let t = performance.now(), part = []; const px = Object.create(sc, { traverse: { value: f => part.forEach(f) } }); for (let i = 0; i < L.length; i++) { part = [L[i]]; V.renderer.compile(px, V.cam); if (performance.now() - t > 30) { if (txt) UI.loading(a + (b - a) * (i + 1) / L.length, txt); await tick0(); t = performance.now(); } }
}
function sur(a, b, txt) { let p = a; UI.loading(p, txt); const t = setInterval(() => { p += (b - p) * .1; UI.loading(p, txt); }, 70); return () => clearInterval(t); }
function save() { try { localStorage.setItem('ck-kariyer', JSON.stringify(OPS.save())); } catch (e) { } }
function wipe() { if (REPLAY.on) REPLAY.stop(); REPLAY.clear(); if (PILOT.oto && W.me && W.me.ai && W.me.ai.oto) try { PILOT.oto(false); } catch (e) { } SOFT.length = 0; flush(); if (FX.clear) FX.clear(); if (WORLD.clearMarks) WORLD.clearMarks(); if (PILOT.reset) PILOT.reset(); ARIZA.reset(); US.reset(); US3.clear(); kuSil(); gecSil(); SV.on = SV.kapali = false; SV.v = null; SV.sec = 'oto'; AR.t = 0; V.ust = ''; HZ.t = 3; KL.t = -99; if (HUD.reset) HUD.reset(); C.on = C2.on = C.tOn = FLY.on = false; MIS.e = null; BL.t = 0; SLOW.t = 0; SLOW.hold = 1; TIME.k = 1; V.shake = 0; acc = 0; freeze = false; endT = -1; endR = null; nKill = 0; LOOK.yaw = LOOK.pit = 0; LOOK.geri = LOOK.drag = false; }
async function menu(first) {
if (busy) return; busy = true; try { if (!first) { UI.loading(.3, 'Üsse dönülüyor'); await tick0(); } HG.close(); wipe(); mode = 'load'; SND.pause(false); OPS.hizli({ dusman: 0, tod: 'aksam', wx: 'parcali' }); OPS.end = { ok: true }; W.on = false; const m = W.me; MEN.x = m.x; MEN.z = m.z; MEN.h = m.hdg; m.liv = OPS.KAR.boya && OPS.KAR.boya[m.type] || 'std'; V.view = 'menu'; mode = 'menu'; TIME.paused = false; BUS.emit('view', 'menu'); UI.show('menu'); camera(.016); shift(true); if (WORLD.warm) await WORLD.warm(V.org.x, V.org.y, V.org.z); await derle(V.scene, .6, .92, first ? 'Motorlar ısınıyor' : 'Üsse dönülüyor'); for (let i = 0; i < 3; i++) { cruise(.016); render(.016, .016); if (first) await tick0(); } UI.loading(1, ''); SND.music('menu'); } finally { busy = false; }
}
function menuJet() { const m = W.me; if (mode !== 'menu' || !m) return; const t = OPS.KAR.secili, l = OPS.KAR.boya && OPS.KAR.boya[t] || 'std'; if (m.type === t && m.liv === l) return; const g = PIC.get(m); if (g) release(m, g); m.type = t; m.J = JET[t]; m.liv = l; m.sil.list = mkJet(t, { yuk: 'hava' }).sil.list; }
async function start(cfg = {}) {
if (busy) return; busy = true; try {
UI.loading(.08, 'Jet hazırlanıyor'); mode = 'load'; SND.pause(true); UI.show(''); HG.close(); shift(false); await tick0(); wipe(); perfUp(); if (cfg.tekrar) OPS.tekrar(); else if (cfg.bastan) OPS.bastan(); else if (cfg.egitim) OPS.egitim(cfg.egitim, cfg.type ? { type: cfg.type } : {}); else if (cfg.gorev) OPS.start(cfg); else OPS.hizli(cfg);
const m = W.me; TIME.paused = false; V.view = 'takip'; BUS.emit('view', 'takip'); UI.loading(.3, 'Arazi hazırlanıyor'); await tick0(); mode = 'fly'; camera(.016); mode = 'load'; if (WORLD.warm) await WORLD.warm(V.org.x, V.org.y, V.org.z);
UI.loading(.6, 'Silahlar takılıyor'); await tick0(); const g = cfg.gorev && OPS.list().find(q => q.id === cfg.gorev), T = new Set(['mig29']); for (const e of W.list) if (JET[e.type] || HAVA[e.type]) T.add(e.type); if (g) for (const d of g.dusman) if (JET[d.type] || HAVA[d.type]) T.add(d.type);
if (JETS.warm) for (const t of T) { try { if (JETS.types.includes(t)) JETS.warm([t]); } catch (e) { } await tick0(); } const sl = new Set(['isi', 'radar']); for (const e of W.list) if (e.sil) for (const w of e.sil.list) if (w.id !== 'tank') sl.add(w.id); const tm = []; for (const id of [...sl, 'parasut']) { const e = { k: 'fuze', type: id, x: m.x, y: m.y - 500, z: m.z, q: [0, 0, 0, 1], alive: true, r: 3 }; take(e).position.set(0, -60, -80); tm.push(e); }
if (usYakin(30000)) { hazirUs(); if (GEMI.on) hazirGemi(); HZ.L.length = 0; await tick0(); } UI.loading(.8, 'Işıklar yanıyor'); await tick0(); mode = 'fly'; camera(.016); pics(.016); mode = 'load'; await derle(V.scene, .8, .92, 'Işıklar yanıyor'); mode = 'fly'; render(.0166, .0166); await tick0(); for (const e of tm) { const q = PIC.get(e); if (q) release(e, q); } const kok = (cfg.view || opt('gorus')) === 'kokpit'; if (kok || V.q > 0 || opt('kokpitHazir')) { mode = 'load'; UI.loading(.93, 'Kokpit hazırlanıyor'); await tick0(); needCockpit(); await tick0(); await derle(V.inScene, .94, .98, 'Kokpit hazırlanıyor'); mode = 'fly'; }
C.on = false; V.shake = 0; view(cfg.view || opt('gorus') || 'takip'); SV.kapali = false; BL.t = 0; UI.show('ucus'); for (let i = 0; i < 2; i++) { render(.0166, .0166); await tick0(); } acc = 0; last = 0; PF.cool = 3; SND.pause(false); UI.loading(1, ''); BUS.emit('basla', cfg);
} catch (e) { console.error('start', e); mode = 'menu'; busy = false; await menu(); UI.note('Görev açılamadı, tekrar dene', 'kotu'); } finally { busy = false; }
}
let nKill = 0; const enemies = () => { let n = 0; for (const e of W.list) if (e.alive && e.tr === 1 && !e.sus && air(e)) n++; return n; };
BUS.on('kill', d => {
if (mode !== 'fly' || REPLAY.on || !d || d.by !== W.me || !d.e || d.e.tr !== 1 || shot(d.e)) return; const a = air(d.e), left = enemies(), o = opt('olumK') || 'onemli', big = a && (nKill === 0 || left === 0 || d.e.as) || d.e.hpMax > 1000; if (a) nKill++; FX.shake(.35 * sstep(1800, 200, dist(d.e, W.me)));
if (off && !api.film) return; if (o !== 'kapali' && (o === 'hepsi' ? a || big : big) && REPLAY.kill(d)) return; if (left === 0 && a) slow(.24, 1.5);
});
BUS.on('end', r => { if (mode !== 'fly') return; mode = 'end'; endR = r; if (r.birak) { endT = .01; } else endT = r.ok ? 2.4 : 1.3; const m = W.me; if (m && !m.alive && !r.birak) kuBasla(m); if (m && m.alive) { m.ctl.pit = m.ctl.rol = m.ctl.yaw = 0; if (V.view === 'kokpit' || V.view === 'fuze') view('takip'); try { PILOT.oto(true, 'duz'); } catch (e) { } } SLOW.hold = 1; ORB.a = m ? -m.hdg * D2R + PI * .8 : 0; });
BUS.on('hit', d => { if (!d || d.e !== W.me) return; V.shake = max(V.shake, clamp(.25 + (d.pts || 5) / 90, 0, 1)); });
BUS.on('launch', d => { if (d && d.by === W.me) V.shake = max(V.shake, .22); });
BUS.on('sonic', e => { if (e === W.me) { V.shake = max(V.shake, .55); C.kick = 1; } });
BUS.on('teker', d => { if (d && d.e === W.me) V.shake = max(V.shake, .3 + (d.sink || 1) * .06); });
BUS.on('atla', () => { const m = W.me, d = m ? hypot(m.x - GC.x, m.z - GC.z) : 0; gecis('Bölgeye varıldı', d / 270); });
BUS.on('us', d => { if (!d) return; if (d.k === 'atla') gecis({ yol: 'Son yaklaşma', taksi: 'Park yeri', bakim: 'Bakım tamam', kalkis: 'Pist başı', vinc: 'Vinç uçağı kaldırdı, tekerler kilitlendi' }[d.ne] || '', d.sn || 0); else if (d.k === 'ag') V.shake = max(V.shake, .7); });
BUS.on('gemi', d => { if (!d || d.e !== W.me) return; const s = { tel: .85, firlat: .8, kacti: .5, ag: .8, bagla: .14 }[d.k]; if (s) V.shake = max(V.shake, s); if (d.k === 'firlat') C.kick = 1; });
BUS.on('film', d => { if (TIME.paused) SND.pause(!d.on); }); // a film out of the pause menu is not silent
BUS.on('kablo', d => { if (d && d.e === W.me) V.shake = max(V.shake, .8); });
function pause(b) { b = b === undefined ? !TIME.paused : !!b; if (mode !== 'fly' || b === TIME.paused) { if (mode !== 'fly' && b) return; } if (REPLAY.on) REPLAY.stop(); TIME.paused = b; SND.pause(b); UI.paused(b); last = 0; }
function loop(t) {
requestAnimationFrame(loop); if (off || lost || document.hidden) { last = 0; return; } const lim = opt('fps') | 0; if (last && lim && t - last < 1000 / lim - 2) return; if (TIME.paused && !REPLAY.on && V.view !== 'serbest' && ++skip % 3) return; const dt = last ? min(.1, (t - last) / 1000) : .016; if (last) perf((t - last) / 1000); last = t; const c0 = performance.now(); try { frame(dt); } catch (e) { if (nErr++ < 5) console.error('frame', e); } PF.ms += (performance.now() - c0 - PF.ms) * .05;
}
let nErr = 0;
function resize() { V.w = max(1, innerWidth); V.h = max(1, innerHeight); V.px = min(devicePixelRatio || 1, [1.35, 1.7, 2][V.q]) * V.olcek; V.renderer.setPixelRatio(V.px); V.renderer.setSize(V.w, V.h, false); V.cam.aspect = V.w / V.h; V.cam.updateProjectionMatrix(); UI.resize(V.w, V.h, min(devicePixelRatio || 1, V.q ? 2 : 1.6)); if (offs.on) shift(true); if (lost) return; if (off && ready) frame(0); }
const api = {
boot, menu, start, view, save, step: frame, /** headless: s seconds of war, no picture. f(): called every step, true stops */ sim(s, f, son) { for (let t = 0; t < s && (son || !OPS.end); t += H) { step(H); if (f && f()) return t; } return s; }, auto(b) { off = !b; last = 0; }, resize, pause, quality(q) { quality(q); V.olcek = 1; PF.low = 0; resize(); }, slow, /** speed of time while something is held (command wheel) */ hold(k) { SLOW.hold = k; }, menuJet, pic: e => PIC.get(e), VIEWS, HG, FRAME, FREE, LOOK, film: false,
/** turn the look by dragged pixels */ look(dx, dy) { if (SV.on) { const k = 4.4 / max(420, V.w); SV.yaw -= dx * k; SV.pit = clamp(SV.pit + dy * k * .8, -.12, .95); SV.el = 0; return; } if (V.view === 'kokpit') { COCKPIT.drag(-dx, -dy); return; } const k = 3.2 / max(420, V.w); if (V.view === 'serbest') { FREE.yaw -= dx * k * 1.3; FREE.pit = clamp(FREE.pit + dy * k * 1.2, -1.35, 1.45); return; } LOOK.drag = true; LOOK.geri = false; LOOK.yaw = wrapPi(LOOK.yaw - dx * k); LOOK.pit = clamp(LOOK.pit - dy * k * .8, -1.2, 1.1); }, lookEnd() { if (SV.on) { SV.el = 0; return; } if (V.view === 'kokpit') COCKPIT.birak(); LOOK.drag = false; LOOK.hold = .8; }, zoom(f) { if (SV.on) { SV.zoom = clamp(SV.zoom * f, .55, 2.2); SV.el = 0; return; } if (V.view === 'serbest') FREE.d = clamp(FREE.d * f, .9, 14); },
geri(b) { if (V.view === 'kokpit') { if (b !== (COCKPIT.mode === 'geri')) COCKPIT.bak('geri'); return; } LOOK.geri = b; LOOK.yaw = b ? PI : 0; LOOK.pit = 0; },
servis: { get on() { return SV.on; }, get liste() { return svListe(); }, get sec() { return SV.sec; }, set sec(k) { SV.kapali = false; svSec(k); }, get cur() { return SV.cur; }, kapat(b) { SV.kapali = b !== false; } }, gecis, get gecisVar() { return GC.on; },
kurtarma: { get on() { return KU.on; }, get txt() { const v = ARIZA.kurtarma.v; return KU.on && v ? v.txt : ''; }, get heli() { const v = ARIZA.kurtarma.v; return v && KU.on ? v.heli : null; } }, /** skips the rescue film */ gec() { if (!KU.on) return false; kuBitir(.01); return true; },
/** present picture as a PNG blob */ foto(f) { render(0, 0); V.renderer.domElement.toBlob(f, 'image/png'); }, kolOf: () => W.me && kolOf(W.me), get mode() { return mode; }, get cockpit() { return cockpit; }, get busy() { return busy; }, get frozen() { return freeze; }, unfreeze() { freeze = false; }, stats: () => ({ pics: PIC.size, pool: nPool, calls: V.renderer.info.render.calls, tris: V.renderer.info.render.triangles, fps: V.fps, q: V.q, px: V.px, olcek: V.olcek, ms: PF.ms, up: PF.up, cap: PF.cap })
};
const wrapPi = a => a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a;
return api;
})();