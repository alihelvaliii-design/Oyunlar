'use strict';
const FDM = (() => {
const { sin, cos, sqrt, abs, max, min, atan2, asin, exp, hypot, sign, pow } = Math, RHO0 = 1.225;
const K = {
kaan:  { itr: 25.6, str: 18.6, as: 27, nose: .15, rt: .15, qm: 52, cd0: .0185, vl: 780 },
f16:   { itr: 25.0, str: 19.4, as: 24, nose: .13, rt: .10, qm: 54, cd0: .0185, vl: 790 },
f22:   { itr: 28.6, str: 20.2, as: 31, nose: .12, rt: .14, qm: 66, cd0: .0165, vl: 820 },
f35:   { itr: 21.6, str: 15.4, as: 28, nose: .17, rt: .17, qm: 48, cd0: .0215, vl: 720 },
su57:  { itr: 28.0, str: 19.0, as: 31, nose: .13, rt: .15, qm: 66, cd0: .0175, vl: 790 },
su35:  { itr: 27.4, str: 18.2, as: 32, nose: .14, rt: .16, qm: 68, cd0: .0205, vl: 780 },
mig29: { itr: 25.8, str: 18.4, as: 27, nose: .15, rt: .13, qm: 54, cd0: .0205, vl: 790 },
j20:   { itr: 23.0, str: 16.6, as: 28, nose: .17, rt: .18, qm: 50, cd0: .0175, vl: 800 },
j35:   { itr: 23.2, str: 16.4, as: 26, nose: .16, rt: .15, qm: 50, cd0: .0195, vl: 750 },
j10:   { itr: 27.0, str: 17.2, as: 28, nose: .11, rt: .10, qm: 62, cd0: .0195, vl: 760 },
kizil: { itr: 23.5, str: 15.5, as: 24, nose: .16, rt: .12, qm: 48, cd0: .0190, vl: 600 },
awacs: { itr: 5.5, str: 3.8, as: 15, nose: .6, rt: .7, qm: 7, cd0: .020, vl: 350, m: 128000, thr: 470, roll: 26 },
tanker:{ itr: 5.5, str: 3.8, as: 15, nose: .6, rt: .7, qm: 7, cd0: .019, vl: 350, m: 130000, thr: 470, roll: 26 },
bomber:{ itr: 6.5, str: 4.4, as: 16, nose: .5, rt: .6, qm: 9, cd0: .018, vl: 400, m: 125000, thr: 520, roll: 34 },
iha:   { itr: 34, str: 20, as: 16, nose: .2, rt: .2, qm: 60, cd0: .032, vl: 160, m: 210, S: 2.2, thr: 1.15, roll: 150 },
heli:  { itr: 30, str: 20, as: 16, nose: .3, rt: .3, qm: 40, cd0: .05, vl: 170, m: 8500, S: 30, thr: 60, roll: 80 }
};
const thrM = (M, ab) => ab ? 1 - .12 * M + .34 * min(M, 1.9) * min(M, 1.9) : 1 - .22 * M + .20 * min(M, 1.6) * min(M, 1.6);
const lapse = s => pow(s, .72), wave = M => M < .88 ? 0 : M < 1.12 ? sstep(.88, 1.12, M) : 1 - .22 * sstep(1.12, 2.2, M);
const massOf = (J, k, fuel, kg) => k.m || J.oew + 900 + .55 * fuel + .6 * kg;
for (const id in K) { // derived numbers: lift, induced and wave drag follow from the wanted turn rates and top speed
const k = K[id], J = JET[id] || HAVA[id]; k.id = id; k.S = k.S || J.S; k.gl = J.g || 2; k.ab = (k.thr || J.thr) * 1000; k.dry = (J.dry || (k.thr || J.thr) * .92) * 1000; k.roll = (k.roll || J.roll) * D2R; k.asr = k.as * D2R; k.tv = J.tv || 0; k.sm = J.sm || 0; k.yG = J.yG || 2; k.qmr = k.qm * D2R; k.span = J.span;
const rho = RHO0 * AIR.rho(1000), m = massOf(J, k, (J.fuel || 0) * .7, 900), s = AIR.rho(1000);
const w = k.itr * D2R, n = k.gl, Vc = G0 * sqrt(n * n - 1) / w; k.mc = m; k.vc = Vc; k.clM = n * m * G0 / (.5 * rho * Vc * Vc * k.S);
const Vs = max(Vc * 1.06, k.m ? Vc * 1.05 : 205), ns = min(n, sqrt(1 + (k.str * D2R * Vs / G0) ** 2)), qd = .5 * rho * Vs * Vs, T = k.ab * lapse(s) * thrM(Vs / AIR.a(1000), 1), cl = ns * m * G0 / (qd * k.S); k.ki = max(.05, (T / (qd * k.S) - k.cd0) / (cl * cl)); if (k.m > 9000) { k.ki = .062; k.clM = 1.15; }
const Mt = J.mach, y1 = Mt > 1 ? 11000 : 6000, s1 = AIR.rho(y1), Vt = Mt * AIR.a(y1), q1 = .5 * RHO0 * s1 * Vt * Vt, T1 = k.ab * lapse(s1) * thrM(Mt, 1), c1 = m * G0 / (q1 * k.S); k.cw = max(.004, (T1 / (q1 * k.S) - k.cd0 - k.ki * c1 * c1 * .6) / max(.3, wave(Mt))); k.hizli = Mt > 1;
k.qc = .5 * RHO0 * AIR.rho(1000) * Vc * Vc;
}
function clOf(k, a) { const s = a < 0 ? -1 : 1, b = abs(a), x = b / k.asr; if (x < 1) return s * k.clM * (1.5 * x - .5 * x * x * x) * (s < 0 ? .8 : 1); const d = b - k.asr, c = k.clM * (1 - .3 * sstep(0, .3, d)), t = sstep(.1, .55, d); return s * (c + (1.05 * sin(2 * b) - c) * t); }
const aOf = (k, cl) => { const s = cl < 0 ? -1 : 1, y = min(1, abs(cl) / (k.clM * (s < 0 ? .8 : 1))); return s * k.asr * 2 * sin(asin(y) / 3); };
const f = [0, 0, 0], u = [0, 0, 0], r = [0, 0, 0];
const newF = () => ({ sx: 0, sy: 0, sr: 0, p: 0, qr: 0, yr: 0, ac: .03, thr: .8, ab: 0, gT: 0, ux: 0, uy: 1, uz: 0, neu: 0, kb: 0, kbC: 0, neg: 0, gt: 0, need: -99, side: 0, gnd: 0, hg: 0, sea: false, hurt: 0, n: 0, gp: 0, m: 15000, kg: 0, kgT: 0, a: 0, b: 0, td: 0, ti: 0, dr: 0, alt0: 0, auto: 0, ph: 0, sonic: 0, wx: 0, wz: 0, yan: 0, inis: 0, tk: 0, cim: 0, tkS: 0, don: 0, vyer: 0, rwy: { yer: null, al: 0, ac: 0, d: 1e9, on: false, y: 0, hdg: 0, len: 0, w: 0 }, rT: 0, ax: 0, ay: 0, az: 0, nA: 8, trm: .5, st: 0, boost: 0, kbA: 0, kay: 0, fren: 0, ox: 0, oz: 0, oh: -1 });
function init(e, o) {
e.x = o.x; e.y = o.y; e.z = o.z; e.q = Q.hpr(o.hdg || 0, o.pit || 0, o.rol || 0); const v = (o.kt === undefined ? 420 : o.kt) * KT / (o.ias ? sqrt(AIR.rho(o.y || 0)) : 1); Q.rot(e.q, 0, 0, -1, f); e.vx = f[0] * v; e.vy = f[1] * v; e.vz = f[2] * v;
e.F = newF(); e.F.n = (e.id || 0) * 7 % 13; if (!e.uyari) e.uyari = { yer: false, stall: false, g: false, hiz: false, yakit: false }; if (!e.srf) e.srf = { pit: 0, rol: 0, yaw: 0, tv: 0 };
if (o.gnd) { e.gnd = true; e.ctl.gear = 1; e.gearPos = 1; e.F.gnd = 1; e.ctl.thr = 0; e.F.thr = .1; e.y = gh(e.x, e.z) + (e.J.yG || 2); } else { e.gnd = false; e.gearPos = e.ctl.gear ? 1 : 0; e.F.thr = min(1, e.ctl.thr); }
e.redout = 0; e.blackout = 0; e.sars = 0; step(e, 0); return e;
}
const gh = (x, z) => { const h = GEO.h(x, z); return h > 0 ? h : 0; };
function need(e, c, T) {
const F = e.F, vx = e.vx, vz = e.vz, vy = e.vy, vh = hypot(vx, vz) || 1, V = hypot(vh, vy); let w = -99, top = F.hg; const lag = .25 + (1 - cos(e.rol * D2R)) * .5, av = max(1.2, F.nA - .7) * G0, Rp = V * V / av, reach = vy < 0 ? (Rp * -vy / V + vh * lag) * 1.15 : 0; F.dr = 0; F.kay = (F.kay + .38) % 1; let ox = 0, oz = 0, oh = -1;
for (let i = 0; i < 9; i++) { const t = .45 + (T - .45) * (i + (i && i < 8 ? F.kay - .5 : 0)) * (i + 5) / 104, g = gh(e.x + vx * t, e.z + vz * t), h = g + c * min(1, .55 + t * .3), te = max(.35, t - lag), a = 2 * (h - e.y - vy * t) / (te * te); if (a > w) { w = a; F.dr = t; if (a > 2) { ox = e.x + vx * t; oz = e.z + vz * t; oh = g; } } if (g > top && vh * t < reach + 150) top = g; }
const om = (vx * F.az - vz * F.ax) / (vh * vh); if (abs(om) > .05 && !e.gnd) for (let i = 0; i < 4; i++) { const t = .9 + i * 1.15 + F.kay * .5, q = min(1.9, abs(om) * t) * (om > 0 ? 1 : -1), R = vh / om, S = Math.sin(q) * R / vh, C = (1 - cos(q)) * R / vh, g = gh(e.x + vx * S - vz * C, e.z + vz * S + vx * C), h = g + c * .7, te = max(.35, t - lag), a = 2 * (h - e.y - vy * t) / (te * te); if (a > w) { w = a; F.dr = t; } }
if (F.oh > 0) { const dx = F.ox - e.x, dz = F.oz - e.z, al = (dx * vx + dz * vz) / vh, ac = abs(dx * vz - dz * vx) / vh; if (al < 30 || ac > 90 + al * .12) F.oh = -1; else { const t = al / vh, h = F.oh + c * min(1, .55 + t * .3), te = max(.35, t - lag), a = 2 * (h - e.y - vy * t) / (te * te); if (a > w) { w = a; F.dr = t; oh = -1; } } }
if (oh > 0) { F.ox = ox; F.oz = oz; F.oh = oh; }
if (vy < 0) { // a dive is pulled out along a circle: the height that costs, with the time to roll upright
if (vy < -.35 * V) for (let j = 1; j < 5; j++) { const D = reach * j * .5; top = max(top, gh(e.x + vx / vh * D, e.z + vz / vh * D)); } // the ground under the whole arc, a steep dive hardly moves the samples above
const loss = Rp * (1 - vh / V) - vy * lag, room = e.y - top - c * .7; if (room < loss * 1.7) w = max(w, av * 1.1 * sstep(1.7, 1.15, room / max(1, loss))); }
if (w > 6 || w > -2 && F.nA < 1.9) { const L = V * min(T, max(2.4, F.dr * 1.1)), cx = vx / vh, cz = vz / vh; let l = 0, r = 0; for (let j = 0; j < 2; j++) { const q = j ? .94 : .57, p = j ? .34 : .82, m = j ? L * .7 : L; l += gh(e.x + (cx * p + cz * q) * m, e.z + (cz * p - cx * q) * m); r += gh(e.x + (cx * p - cz * q) * m, e.z + (cz * p + cx * q) * m); } if (!F.side || abs(l - r) > 60 && w < av * .9) F.side = l < r ? -1 : 1; } else F.side = 0;
return F.need = w;
}
function ruzgar(e, F, dt, g) { let x = 0, z = 0; if (g && typeof WORLD !== 'undefined' && WORLD.env && WORLD.env.wind) { const w = WORLD.env.wind, s = hypot(w[0], w[1]); if (s > .5) { const t = W.t, u = min(s * g * .85, g < 1 ? 6 : 10) * (g < 1 ? 1 : 1 + .16 * sin(t * .9) + .1 * sin(t * 2.3 + 1)) / s; x = w[0] * u; z = w[1] * u; } } if (e.gnd) { F.wx = F.wz = 0; return; } const d = dt * 2.2; F.wx = approach(F.wx, x, d); F.wz = approach(F.wz, z, d); }
const expo = (v, k) => v * (1 - k + k * v * v);
function step(e, dt) {
const k = K[e.type], J = e.J, F = e.F || (e.F = newF()), c = e.ctl; if (e.ray) { sayilar(e, F); return; } if (!k) return; if (!e.srf) { e.srf = { pit: 0, rol: 0, yaw: 0, tv: 0 }; e.uyari = { yer: false, stall: false, g: false, hiz: false, yakit: false }; }
if (e.type === 'heli') { heli(e, dt, k, F, c); return; }
const me = e === W.me && !c.vek, as = me ? FDM.assist : 'orta', easy = me && as === 'kolay', real = me && as === 'gercek', H = e.hasar, S = k.S; F.n++; if (e === W.me) ruzgar(e, F, dt, me && !easy && c.gear > .5 && !e.gnd && !F.gm && e.ra < 2500 ? real ? 1 : .6 : 0); else if (F.wx || F.wz) F.wx = F.wz = 0; const wx = F.wx, wz = F.wz; if (wx || wz) { e.vx -= wx; e.vz -= wz; }
const sig = AIR.rho(e.y), rho = RHO0 * sig, a0 = AIR.a(e.y), V = max(.5, hypot(e.vx, e.vy, e.vz)), M = V / a0, qd = .5 * rho * V * V, q = e.q; Q.rot(q, 0, 0, -1, f); Q.rot(q, 0, 1, 0, u); Q.rot(q, 1, 0, 0, r);
let hx = e.vx / V, hy = e.vy / V, hz = e.vz / V; if (V < 3) { hx = f[0]; hy = f[1]; hz = f[2]; }
const vf = hx * f[0] + hy * f[1] + hz * f[2], vu = hx * u[0] + hy * u[1] + hz * u[2], vr = hx * r[0] + hy * r[1] + hz * r[2], al = atan2(-vu, vf), be = asin(clamp(vr, -1, 1));
if (--F.kgT <= 0) { F.kgT = 30; let kg = 0; for (const s of e.sil.list) kg += s.n * SIL[s.id].kg; F.kg = kg; F.st = J.dis && !J.ic ? min(.006, kg * 1.5e-6) : max(0, kg - (J.ic || 0) * 220) * 1.4e-6; }
const m = F.m = massOf(J, k, e.fuel, F.kg), W1 = m * G0, kl = (1 - .38 * H.kanat) * (1 + (e.gearPos || 0) * (k.m ? 1.05 : .2)), clM = k.clM * kl, qS = qd * S; // kl: wing damage, and flaps that come with the wheels
let gl = e.gLim = J.g * (1 - .45 * H.kanat) * (k.m ? 1 : clamp(1.04 - F.kg / 26000, .72, 1)); if (e.ai && e.ai.gm) gl = min(gl, e.ai.gm); if (easy) gl = min(gl, 8.2); if (F.gT > .9) gl = min(gl, lerp(gl, 4.5, clamp((F.gT - .9) * 2.5, 0, 1)));
const nA = min(gl, qS * clM * (easy ? .94 : 1) / W1), auth = clamp(qd / (k.qc * .30), 0, 1), slow = clamp(1 - qd / (k.qc * .45), 0, 1);
let sx = 0, sy = 0, sr = c.vek ? 0 : c.yaw || 0; if (me) { const kx = easy ? .30 : real ? .42 : .38; sx = expo(clamp(c.rol, -1, 1), kx); sy = expo(clamp(c.pit, -1, 1), kx); const t = 1 - exp(-dt / (easy ? .075 : .05)); F.sx += (sx - F.sx) * t; F.sy += (sy - F.sy) * t; F.sr += (sr - F.sr) * t; sx = F.sx; sy = F.sy; sr = F.sr; } else if (!c.vek) { sx = clamp(c.rol, -1, 1); sy = clamp(c.pit, -1, 1); }
const pmx = k.roll * (easy ? .8 : 1) * clamp(qd / (k.qc * .5), .12 + .3 * k.tv, 1) * (1 - .5 * clamp(al / k.asr, 0, 1) * (1 - .4 * k.sm)) * (1 - .3 * sstep(.95, 1.3, M)) * (1 - .5 * H.kanat) * (1 - min(.18, F.kg / 24000));
const DS = easy && (c.gear > .5 || typeof US !== 'undefined' && US.v && US.v.ph === 'yaklasma') && !e.gnd && dt > 0 && typeof PILOT !== 'undefined' && PILOT.destek ? PILOT.destek(e, dt) : null;
let nc = 1, pc = 0, vec = false, lx = 0, ly = 0, lz = 0, soft = 1;
if (c.vek) { vec = true; lx = c.nv[0]; ly = c.nv[1]; lz = c.nv[2]; }
else if (me && c.aim) { const kA = V * 2.4, A = c.aim, d = A[0] * hx + A[1] * hy + A[2] * hz, wA = G0 * sqrt(max(.5, nA * nA - 1)); vec = true; lx = (A[0] - hx * d) * kA; ly = (A[1] - hy * d) * kA; lz = (A[2] - hz * d) * kA; const l = hypot(lx, ly, lz) || 1, w = d < 0 ? wA : min(l, wA * 1.05); lx *= w / l; ly *= w / l; lz *= w / l; }
else if (easy && !e.gnd) { // the stick means a direction: x turns, y climbs, everything coordinated; loops work because the reference "up" is carried along
vec = true; const wA = G0 * sqrt(max(.35, nA * nA - 1)) * .97; let ux = F.ux, uy = F.uy, uz = F.uz, d = ux * hx + uy * hy + uz * hz; ux -= d * hx; uy -= d * hy; uz -= d * hz;
let tx = -hy * hx, ty = 1 - hy * hy, tz = -hy * hz; const ch = sqrt(max(0, ty)), hold = sy > .45 && abs(sx) < .75 || ch < .2; if (!hold && ch > .05) { tx /= ch; ty /= ch; tz /= ch; const g = 1 - exp(-dt * 3.2 * ch), dt0 = ux * tx + uy * ty + uz * tz; if (dt0 < -.96) { ux += r[0] * .1; uy += r[1] * .1; uz += r[2] * .1; } ux += (tx - ux) * g; uy += (ty - uy) * g; uz += (tz - uz) * g; }
const l = 1 / (hypot(ux, uy, uz) || 1); F.ux = ux *= l; F.uy = uy *= l; F.uz = uz *= l; const rx = hy * uz - hz * uy, ry = hz * ux - hx * uz, rz = hx * uy - hy * ux; // right = v x up
let ay = sy * wA, ax = sx * wA; const mag = hypot(ax, ay); if (mag > wA) { ax *= wA / mag; ay *= wA / mag; } if (sy < 0) ay = max(ay, uy > 0 ? -lerp(4.1, 1 + .5 * abs(ax) / G0, sstep(.15, .5, abs(sx))) * G0 : -wA);
if (DS) { const g = clamp(1 - mag / (wA * .5), 0, 1); ax += DS.ax * g; ay += DS.ay * g; if (DS.fl) ay = max(ay, DS.fl); if (DS.d < 700 && DS.alt < 50 && sy > 0 && !(typeof US !== 'undefined' && US.v && US.v.gemi)) { ay = min(ay, max(-6, (-max(1.7, DS.alt * .17) - e.vy) * 1.7)); ax = lerp(DS.ax, ax, clamp(abs(sx) * 2.5 - .25, 0, 1)); } /* over the strip a pull only softens the touch, it does not balloon; full gas goes round again */ } if (F.up < 14 && !F.inis && e.ra < 50 && c.thr > .5) { ax *= sstep(8, 50, e.ra); ay = max(ay, min(5, (4 - e.vy) * 1.5)); } /* just off the strip: climb first, no steep turn into the grass */ if (abs(sx) + abs(sy) < .04 && !DS) F.neu += dt; else F.neu = 0; const lev = F.neu > 1.2 && abs(hy) < .5 ? sstep(1.2, 3, F.neu) * clamp(-hy * V * .5, -5, 5) : 0; ay += lev;
if (V < k.vc * .62 && hy > .1) ay -= G0 * 1.2 * (1 - V / (k.vc * .62)) * 3; if (e.y > 14500 && hy > 0) ay -= G0 * min(1.5, (e.y - 14500) / 800);
lx = ux * ay + rx * ax; ly = uy * ay + ry * ax; lz = uz * ay + rz * ax;
}
if (vec && J.g < 3 && !e.gnd) { // heavy planes: height first, the rest of the lift may turn
const M = nA * G0 * .92, v = clamp(ly + G0, G0 * .4, M), hm = min(sqrt(max(0, M * M - v * v)), v * 1.35), hh = max(.2, hypot(hx, hz)), X = -hz / hh, Z = hx / hh, s = lx * X + lz * Z; if (abs(s) > hm) { const q = (s > 0 ? hm : -hm) - s; lx += X * q; lz += Z * q; } }
if (e.gnd && e.tas < 3) F.inis = 0; /* rolled out: the next run is a take-off again */ F.up = e.gnd ? 0 : (F.up === undefined ? 99 : F.up) + dt; // seconds in the air: right after take-off the guard asks for less room, so that nobody is banked or warned off his own runway
if (vec && !e.gnd) {
if (easy && c.gear < .5) { // gentle ground avoidance: takes over only as much as the ground asks for
if (F.n % 3 === 0) need(e, F.up < 18 ? lerp(6, 55, sstep(6, 18, F.up)) : 55, 9); const w0 = F.need; if (w0 > 5) { const av = G0 * max(1, nA - .8), w = sstep(5, av * .5, w0), cg = max(.3, hypot(hx, hz)), t = min(w0 * 1.2 + 2, av * 1.4) / cg; if (ly < t) ly = lerp(ly, t, min(1, w * 1.6)); lx *= 1 - .9 * w; lz *= 1 - .9 * w; if (w0 > av * .55 && F.side) { const s = F.side * min(av * .5, w0 - av * .55) / cg; lx -= hz * s; lz += hx * s; } F.auto = w; if (w0 > av * .6 && V > k.vc * 1.2) F.fren = 1; else F.fren = 0; } else { F.auto = max(0, F.auto - dt * 2); F.fren = 0; } } else { F.auto = 0; F.fren = 0; }
const gx = -hy * hx * G0, gy = (1 - hy * hy) * G0, gz = -hy * hz * G0; lx += gx; ly += gy; lz += gz; const d = lx * hx + ly * hy + lz * hz; lx -= d * hx; ly -= d * hy; lz -= d * hz; // wanted lift, across the path
let n = hypot(lx, ly, lz) / G0; if (n > nA && c.vek) { // keep the vertical part first when the wanted pull is more than there is
n = nA; }
let bu = lx * u[0] + ly * u[1] + lz * u[2], br = lx * r[0] + ly * r[1] + lz * r[2], fe = atan2(br, bu); const nl = easy ? 3.5 : 1.6; if (bu < 0 && n < nl && u[1] > -.15 && (F.neg ? abs(br) < abs(bu) * .9 : abs(br) < abs(bu) * .5 || n < .5)) { F.neg = 1; fe = atan2(-br, -bu); n = -n; } else F.neg = 0;
const an = abs(n); soft = clamp(an / .7, .12, 1); pc = clamp((fe * (easy ? 8 : 10) - F.p * 1.25) * soft, -pmx, pmx); if (c.rf) pc *= c.rf; nc = n * max(.12, cos(min(1.45, abs(fe)))); if (n > 0 && abs(fe) > 1.2) nc = min(nc, 1.2);
} else {
pc = sx * pmx; nc = u[1] + (sy > 0 ? sy * (gl - 1) : sy * 3.4); if (me && abs(sx) < .03 && abs(sy) < .5 && abs(e.rol) < 6) pc = -e.rol * D2R * 1.6; if (me && as === 'orta' && !c.gear && !e.gnd) { if (F.n % 4 === 0) need(e, 25, 4); // last moment rescue: wings level and full pull, the pilot has it back as soon as the way is free
const av = G0 * max(1.5, nA - .7), w0 = F.need; if (w0 > av * (F.kurt ? .12 : .62)) F.kurt = 1; else F.kurt = 0; if (F.kurt) { const rl = atan2(-r[1], u[1]); pc = clamp((-rl * 7 - F.p * 1.2), -pmx, pmx); nc = abs(rl) < 1.35 ? gl : max(1, u[1] * 2); } } else F.kurt = 0;
if (me && as === 'orta' && !c.gear && !e.gnd && F.kb <= 0 && (nA < 1.3 || F.yv && nA < 2)) { F.yv = 1; nc = min(nc, e.ra > 220 ? .25 : .8); } else F.yv = 0; } // too slow to fly: the computer lets the nose fall a little and gives full power
let aMax = k.asr * (easy ? .93 : real ? 1.14 : 1), qmx = k.qmr * (auth * (1 - .5 * H.kuyruk) + .7 * k.tv * F.thr) * (1 - .35 * sstep(1, 1.6, M)); if (k.sm > .7 && real && sy > .9) aMax = max(aMax, lerp(aMax, (34 + 34 * k.sm) * D2R, slow)); if (!real && nA < 1.5) aMax *= lerp(.5, 1, clamp((nA - .9) / .6, 0, 1)); if (c.vek && c.ps && k.sm > .7 && V > 75) aMax = lerp(aMax, (34 + 30 * k.sm) * D2R, slow);
if (F.kbC > 0) F.kbC -= dt; if (F.kb <= 0 && F.kbC <= 0 && k.sm >= .8 && !e.gnd && V > 85 && V < 235 && !(H.kuyruk > .6) && (c.kobra || me && c.brk > .6 && c.pit > .88)) { F.kb = .001; F.kbC = 7; F.kbA = al; BUS.emit('hareket', { e, k: 'kobra' }); } if (c.vek) c.kobra = 0;
let ac; if (F.kb > 0) { F.kb += dt; const up = F.kb < 1.15; ac = up ? (72 + 34 * k.sm) * D2R : .04; aMax = 2; qmx = (up ? 118 : 92) * D2R; pc *= .25; if (F.kb > 1.15 && al < .22 || F.kb > 3.2) F.kb = 0; }
else { ac = aOf(k, nc * W1 / (max(200, qS) * kl)); if (nc * W1 > qS * clM) ac = k.asr; if (real && nc > nA * 1.02 || aMax > k.asr * 1.3 && nc > nA * .95) ac = aMax; ac = clamp(ac, -k.asr * .6, aMax); }
{ const t = 1 - exp(-dt / (F.kb > 0 ? .1 : k.nose * (easy ? .9 : 1))); F.ac += (ac - F.ac) * t; }
let cl = clOf(k, al) * kl * clamp(vf * 3 + 1, 0, 1), ra = e.y - F.hg; const ge = ra < k.span ? clamp(1 - ra / k.span, 0, 1) : 0; const ps = sstep(k.asr * .93, k.asr + .42, abs(al)), sa = sin(al);
let cd = k.cd0 + F.st + k.cw * wave(M) + k.ki * cl * cl * (easy ? .72 : 1) * (1 - .4 * ge) + 1.45 * sa * sa * ps + .045 * max(c.brk || 0, F.fren && easy ? 1 : 0) * (F.kb > 0 ? 0 : 1) + .034 * e.gearPos + .02 * H.kanat + .25 * be * be; const vl = k.vl * KT, eas = V * sqrt(sig); if (eas > vl) cd += .0006 * (eas - vl);
cl *= 1 + .12 * ge; let L = qS * cl, D = qS * cd; if (abs(L) > W1 * gl * 1.12) L = sign(L) * W1 * gl * 1.12; if (F.kb > 0) { D = min(D, W1 * 3.6); L = clamp(L, -W1, W1 * 5.5); }
let want = clamp(c.thr, 0, 1.1), wab = clamp((want - 1) * 10, 0, 1); want = min(1, want); const lp = lapse(sig), Td = k.dry * lp * thrM(M, 0), Ta = k.ab * lp * thrM(M, 1), hp = (1 - .85 * H.motor) * (H.motor > .35 && sin(W.t * 17 + e.id) > .8 ? .5 : 1);
if (F.yv && me) { want = 1; wab = 1; }
if (e.gnd && me && (F.tk || F.inis && !real && c.thr < .96)) { // taxi: the slider is a walking speed; roll-out: the engine idles unless he wants to go round
const v = hypot(e.vx, e.vz); if (F.inis) want = .03; else { const vt = (F.cim ? clamp(c.thr * 16, 0, 6) : clamp((c.thr - .04) * 20, 0, 16)) * (1 - .4 * min(1, abs(sx) + abs(F.tkS) * .8)), a = clamp((vt - v) * .9, -1.6, 1.9); want = .05; F.tkA = c.brk > .3 ? 0 : a; } wab = 0; }
if (easy && !e.gnd && c.gear > .5 && c.thr <= .97) { const v0 = FDM.vref(e), ds = DS && DS.on, vt = (ds ? v0 * (DS.alt < 9 ? .93 : 1.03 + .22 * clamp((DS.d - 2200) / 2600, 0, 1)) : lerp(v0 * 1.06, 320, clamp(c.thr, 0, 1))) * KT / sqrt(sig), T = D + m * clamp((vt - V) * .4, -9, 7) + W1 * hy; want = clamp(T / Td, .04, 1); wab = 0; if (ds && DS.alt < 5) want = .04; if (V > vt + 3) D += qS * .085 * clamp((V - vt - 3) / 16, 0, 1); }
if (easy && !e.gnd && !c.gear) { // the slider is a wanted speed, the jet looks after the engine; hard turns slip towards the corner speed on their own
if (c.thr <= 1.02) { const load = clamp(hypot(sx, sy) * 1.1, 0, 1), vs = lerp(215, 610, clamp(c.thr, 0, 1)) * KT / sqrt(sig), vt0 = DS && DS.on && DS.d < 11000 && c.thr <= .97 ? min(vs, 290 * KT / sqrt(sig)) : vs /* slows down for the gear on its own */, vc = k.vc * 1.2 / sqrt(sig / .9), vt = min(a0 * .97, lerp(vt0, min(vt0, vc), load * load * .85)), T = D + m * clamp((vt - V) * .45, -14, 14) + W1 * hy; want = T / Td; wab = want > 1 && (c.thr > .55 || V < vc * .85) ? clamp((T - Td) / max(1, Ta - Td), 0, 1) : 0; want = clamp(want, .04, 1); if (V > vt + 25) D += qS * .03 * clamp((V - vt - 25) / 30, 0, 1); }
if (V < k.vc * .75) F.boost = min(1, (F.boost || 0) + dt); else F.boost = max(0, (F.boost || 0) - dt); } else F.boost = 0;
if (e.fuel <= 0 && !k.m) { want = easy ? min(want, .6) : 0; wab = 0; } if (k.ab <= k.dry * 1.1) wab = 0;
F.thr += (want - F.thr) * (1 - exp(-dt / (want > F.thr ? .75 : .5))); if (F.thr < .82) wab = 0; F.ab += (wab - F.ab) * (1 - exp(-dt / (wab > F.ab ? .45 : .2))); F.so = F.so === undefined ? 1 : F.so + (clamp(hp * 4 * (me && typeof ARIZA !== 'undefined' && ARIZA.s ? ARIZA.s(e).itki : 1), 0, 1) - F.so) * (1 - exp(-dt / .9)); /* a dead engine spools down for eye and ear too */ e.thrN = F.thr * F.so; e.ab = F.ab * F.so < .02 || F.so < .6 ? 0 : F.ab; const T = (Td * max(.03, F.thr) + (Ta - Td) * F.ab) * hp * (F.boost ? 1 + .35 * F.boost : 1); e.thrK = T / 1000;
if (!k.m) { const use = (T * 1e-3 * .021 + (Ta - Td) * 1e-3 * F.ab * .085) * dt * (easy ? .4 : real ? 1 : me ? .8 : .62); e.fuel = max(0, e.fuel - use); }
let Lx = r[1] * hz - r[2] * hy, Ly = r[2] * hx - r[0] * hz, Lz = r[0] * hy - r[1] * hx; { const l = 1 / (hypot(Lx, Ly, Lz) || 1); Lx *= l; Ly *= l; Lz *= l; } const Rx = hy * Lz - hz * Ly, Ry = hz * Lx - hx * Lz, Rz = hx * Ly - hy * Lx, Y = -1.1 * be * qS;
let ax = (L * Lx + Y * Rx - D * hx + T * f[0]) / m, ay = (L * Ly + Y * Ry - D * hy + T * f[1]) / m - G0, az = (L * Lz + Y * Rz - D * hz + T * f[2]) / m;
F.ax = ax; F.ay = ay; F.az = az; { const q = (D + W1 * hy) / hp; F.trm = q <= Td ? max(0, q / Td) : min(1.1, 1 + .1 * (q - Td) / max(1, Ta - Td)); } F.nA = nA; e.g = (L * cos(al) + D * sa) / W1; const pq = (ax * Lx + ay * Ly + az * Lz) / max(25, V), py = (ax * Rx + ay * Ry + az * Rz) / max(25, V);
const dq = clamp((F.ac - al) * (F.kb > 0 ? 5 : 5.2), -max(qmx, .12), max(qmx, .12)); let qc = pq + dq; const stall = !easy && !c.vek && abs(al) > k.asr * 1.04 && F.kb <= 0 && k.tv < .5; if (stall && real) { pc += sin(W.t * 2.3 + e.id) * .55 + sin(W.t * 5.1) * .25; qc -= .05; }
if (H.kanat > .25) pc += (e.id % 2 ? 1 : -1) * H.kanat * (easy ? .12 : .35); if (H.kuyruk > .3) { qc += sin(W.t * 3.1) * .035 * H.kuyruk; }
if (dt > 0 && !e.gnd) { F.p += (pc - F.p) * (1 - exp(-dt / (k.rt * (1 + F.kg / 9000)))); F.qr += (qc - F.qr) * (1 - exp(-dt / .055)); F.yr += ((py + be * 3.2) / max(.4, cos(al)) + sr * (.14 + .25 * k.tv * slow) + (H.kuyruk > .3 ? sin(W.t * 2.2) * .04 * H.kuyruk : 0) - F.yr) * (1 - exp(-dt / .12)); }
let tb = 0; const E = typeof WORLD !== 'undefined' && WORLD.env; if (E && !e.gnd && ra < 6000) { tb = clamp((E.rain || 0) * .7 + (E.sand || 0) * .8 + (E.firtina || 0), 0, 1); if (tb > .02) { const t = W.t + (e.id || 0) * 3.7; F.p += tb * dt * 2.2 * (sin(t * 3.3) + sin(t * 5.9 + 1)); ay += tb * 1.6 * sin(t * 4.1 + 2) * (easy ? .5 : 1); } }
e.sars = clamp(sstep(k.asr * .78, k.asr * 1.1, abs(al)) * clamp(qd / 9000, .15, 1) + .35 * sstep(.95, 1, M) * (1 - sstep(1, 1.06, M)) + .25 * tb + (c.brk || 0) * .15 * clamp(qd / 20000, 0, 1), 0, 1); e.vapor = clamp(sstep(5, 8.5, e.g) * clamp(1.25 - e.y / 7000, 0, 1) * (E ? .75 + .5 * (E.rain || E.cloud * .5 || 0) : .8) + .7 * sstep(.93, .99, M) * (1 - sstep(1.0, 1.05, M)) * clamp(1.2 - e.y / 5000, 0, 1), 0, 1);
if (dt > 0) {
e.vx += ax * dt; e.vy += ay * dt; e.vz += az * dt; e.vx += wx; e.vz += wz; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
F.hg = GEO.h(e.x, e.z); F.sea = F.hg <= 0 || (e.y - F.hg < 60 && GEO.sea && GEO.sea(e.x, e.z)); if (F.hg < 0) F.hg = 0; if (typeof GEMI !== 'undefined' && GEMI.on) { GEMI.taban(e, F); if (!e.alive) return; }
if (!e.gnd) { // rotate in world axes: roll about the path, pitch about the wing, yaw about up
const w = abs(al) > 1 ? 0 : 1, Ox = F.p * lerp(f[0], hx, w) + F.qr * r[0] - F.yr * u[0], Oy = F.p * lerp(f[1], hy, w) + F.qr * r[1] - F.yr * u[1], Oz = F.p * lerp(f[2], hz, w) + F.qr * r[2] - F.yr * u[2]; turnQ(q, Ox * dt / 2, Oy * dt / 2, Oz * dt / 2); }
if (!(F.gm && typeof GEMI !== 'undefined' && GEMI.on && GEMI.teker(e, dt, k, F, c, me, easy, V, nA, sx, sy, sr, L, W1, kl))) ground(e, dt, k, F, c, me, easy, V, nA, sx, sy, sr, L, W1, kl);
} else { e.vx += wx; e.vz += wz; F.hg = gh(e.x, e.z); }
if (dt > 0) { const n = e.g; F.gT = n > 6 && !J.pilotsuz && e.type !== 'kizil' ? min(1.7, F.gT + (n - 6) / 3 * .155 * dt * (easy ? .3 : as === 'orta' && me ? .6 : 1)) : max(0, F.gT - .34 * dt); e.blackout = min(easy ? .25 : 1, sstep(.55, 1.35, F.gT)); e.redout = me ? clamp((e.redout || 0) + (n < -1.7 ? (-1.7 - n) * .5 : -.8) * dt, 0, easy ? .2 : 1) : 0; }
Q.att(e); e.aoa = al * R2D; e.tas = V; e.mach = M; e.ias = V / KT * sqrt(sig); e.alt = e.y / FT; e.ra = e.y - F.hg; e.vs = e.vy; e.turn = hypot(pq, py) * R2D; F.a = al; F.b = be; if (dt > 0) e.gearPos = approach(e.gearPos || 0, c.gear > .5 ? 1 : 0, dt / 2.6);
const s = e.srf; s.pit = clamp(dq / max(.2, k.qmr) + nc / 14, -1, 1); s.rol = clamp(pc / max(.3, k.roll), -1, 1); s.yaw = clamp(sr - be * 4, -1, 1); s.tv = k.tv ? clamp(dq / k.qmr, -1, 1) : 0; if (c.vek) { c.pit = s.pit; c.rol = s.rol; c.yaw = s.yaw; }
const w = e.uyari; w.stall = !e.gnd && (e.ias < (e.vmc = sqrt(W1 / (.5 * RHO0 * S * clM)) / KT) * 1.25 || abs(al) > k.asr * 1.05); w.g = e.g > gl * .96; w.hiz = eas > vl * .97; w.yakit = !k.m && e.fuel < (J.fuel || 1) * .15; w.yer = !e.gnd && c.gear < .5 && (easy ? F.auto > .35 : F.need > 32 || F.kurt === 1) && e.ra < 2500;
if (e === W.me && dt > 0 && typeof PILOT !== 'undefined' && PILOT.oyuncu) PILOT.oyuncu(e, dt);
if (dt > 0) { if (M > 1.0 && !F.sonic) { F.sonic = 1; BUS.emit('sonic', e); } else if (M < .97) F.sonic = 0; }
}
function sayilar(e, F) { const V = hypot(e.vx, e.vy, e.vz), s = AIR.rho(e.y); Q.att(e); e.tas = V; e.mach = V / AIR.a(e.y); e.ias = V / KT * sqrt(s); e.alt = e.y / FT; F.hg = gh(e.x, e.z); e.ra = e.y - F.hg; e.vs = e.vy; e.g = 1; e.thrN = .8; F.thr = .8; F.ax = F.ay = F.az = 0; if (e.gearPos) e.gearPos = 0; e.vapor = 0; }
function turnQ(q, x, y, z) { const a = q[0], b = q[1], c = q[2], w = q[3], X = x * w + a + y * c - z * b, Y = y * w + b + z * a - x * c, Z = z * w + c + x * b - y * a, U = w - x * a - y * b - z * c, l = 1 / sqrt(X * X + Y * Y + Z * Z + U * U); q[0] = X * l; q[1] = Y * l; q[2] = Z * l; q[3] = U * l; }
function crash(e, why) { if (e.alive) SILAH.hasar(e, 99999, null, why); }
function ground(e, dt, k, F, c, me, easy, V, nA, sx, sy, sr, L, W1, kl) {
const real = me && FDM.assist === 'gercek'; if (F.td > 0) F.td -= dt; const top = F.hg + k.yG * (e.gearPos > .5 ? 1 : .45);
if (e.y > top + .05 && !e.gnd) return; if (e.gnd && e.y > top + .6 && e.vy > 0) { e.gnd = false; F.p = F.yr = 0; F.qr = 0; F.inis = F.tk = 0; BUS.emit('havalan', e); return; }
if (!e.gnd) { // first touch
const s = GEO.slope ? GEO.slope(e.x, e.z) : 0, gx = (gh(e.x + 8, e.z) - gh(e.x - 8, e.z)) / 16, gz = (gh(e.x, e.z + 8) - gh(e.x, e.z - 8)) / 16, sink = -(e.vy - e.vx * gx - e.vz * gz), lim = me ? easy ? 11 : 7 : 13;
if (!F.sea && e.gearPos > .9 && sink < lim && abs(e.rol) < 28 && hypot(gx, gz) < .12) { e.gnd = true; F.gp = max(0, e.pit); F.gnd = 1; F.ti = W.t; if (me) { F.inis = 1; const h = e.hdg * D2R; F.yan = easy ? 0 : e.vx * cos(h) + e.vz * sin(h); if (real && abs(F.yan) > 10.5 && typeof ARIZA !== 'undefined' && W.rnd() < .35) ARIZA.boz(e, 'lastik', F.yan > 0 ? 0 : 1); } if (sink > lim * .62) SILAH.hasar(e, e.hpMax * .1, null, 'sert'); BUS.emit('teker', { e, sink, r: rwy(e) }); }
else if (easy && !F.sea && F.td <= 0 && sink < V * .24 && hypot(gx, gz) < .5) { SILAH.hasar(e, e.hpMax * .22, null, 'sert'); if (!e.alive) return; F.td = 2.5; e.y = top + 1; e.vy = max(e.vx * gx + e.vz * gz, 0) + 16; Q.hpr(e.hdg, 9, 0, e.q); return; }
else if (F.td > 0 && easy) { e.y = top + .5; e.vy = max(e.vy, 9); return; }
else { e.y = max(e.y, F.hg); crash(e, 'yer'); return; }
}
const Vr = sqrt(W1 / (.5 * RHO0 * AIR.rho(e.y) * k.S * k.clM * kl)) * 1.12, R = rwyFast(e, F), rough = me && F.tk ? F.cim : R.on ? 0 : 1; e.y = max(e.y, top); if (e.y < top + .02 && e.vy < 0) e.vy = 0; const lift = L / W1;
let vh = hypot(e.vx, e.vz), hd = e.hdg * D2R, tp = 0; if (c.vek) { tp = c.gp || 0; } else { const pull = max(0, sy); tp = V > Vr * .82 ? pull * 14 : F.inis && V > Vr * .55 ? pull * 9 : 0; if (easy && !F.inis && c.thr > .5 && V > Vr * 1.08) tp = max(tp, 9 + 3 * pull); }
F.gp = approach(F.gp, V < Vr * .6 ? 0 : tp, dt * (tp > F.gp ? 6 : 4)); let st = c.vek ? c.st || 0 : clamp(sx * .8 + sr, -1, 1), bk = c.brk || 0; const G = me && !c.vek && dt > 0;
if (G) { if (F.inis && (vh < 14 || c.thr > .96 && !(real && vh < 25) || F.tk)) F.inis = 0;
if (F.inis && easy) { bk = max(bk, clamp((W.t - F.ti - .5) * .6, 0, .62)); if (R.on) st = clamp(st + clamp(wrap180(R.hdg - e.hdg - clamp(R.ac * .35, -9, 9)) * .1, -.8, .8) * (1 - min(1, abs(sx) * 1.6)), -1, 1); }
else if (easy && !F.tk && R.on && vh > 25) st = clamp(st + clamp(wrap180(R.hdg - e.hdg - clamp(R.ac * .3, -7, 7)) * .08, -.6, .6) * (1 - min(1, abs(sx) * 1.6)), -1, 1);
if (F.yan) { e.x += cos(hd) * F.yan * dt; e.z += sin(hd) * F.yan * dt; F.yan *= exp(-dt / .4); if (abs(F.yan) < .05) F.yan = 0; }
if (!easy && !F.tk && vh > 18 && typeof WORLD !== 'undefined' && WORLD.env && WORLD.env.wind) { const w = WORLD.env.wind, yn = clamp(w[0] * cos(hd) + w[1] * sin(hd), -11, 11); hd -= yn * .0022 * (real ? 1 : .55) * min(1, vh * vh / 4900) * dt; } // the tail is a weathercock
if (F.tk && F.tkS) st = clamp(st + F.tkS * (1 - min(1, abs(sx) * 2)), -1, 1);
if (F.tk) { const v0 = hypot(e.vx - F.ax * dt, e.vz - F.az * dt); vh = max(0, v0 + (F.tkA || 0) * dt); if (bk > .05) vh = max(0, vh - 4.1 * bk * dt); bk = 0; } }
const wr = st * .55 / (1 + vh * vh / 420) * (vh > .3 ? clamp(vh / 6, 0, 1) : 0); hd += (wr + (G && F.tk ? F.don : 0)) * dt; const fr = (G && F.tk ? 0 : .018 + (me && F.inis ? .28 : .05) * rough /* soft ground beside the runway */ + .42 * bk * (c.thr > .9 ? .3 : 1)) * G0 * max(0, 1 - lift); vh = max(0, vh - fr * dt); if (c.brk > .5 && vh < .4) vh = 0; e.vx = sin(hd) * vh; e.vz = -cos(hd) * vh;
Q.hpr(hd * R2D, F.gp, e.rol * exp(-dt * 6), e.q); if (rough && vh > 55 && !easy && (F.n & 31) === 0) SILAH.hasar(e, e.hpMax * .012, null, 'sert'); if (F.sea) crash(e, 'yer'); if (GEO.h(e.x + e.vx * .1, e.z + e.vz * .1) > e.y + 2) crash(e, 'yer');
if (lift > 1.02 && F.gp > 2) { e.vy = max(e.vy, .5); e.y += .02; } F.ac = F.gp * D2R; F.p = 0; F.qr = 0; F.yr = 0;
}
function rwyFast(e, F) { if (F.rT <= W.t || !F.rwy.yer) { F.rT = W.t + 1; let b = null, bd = 1e12; for (const id in YER) { const y = YER[id]; if (y.k !== 'us') continue; const d = (y.x - e.x) ** 2 + (y.z - e.z) ** 2; if (d < bd) { bd = d; b = y; } } F.rwy.yer = b; } const R = F.rwy, y = R.yer; if (!y) return R; let h = y.hdg * D2R; { const p = e.gnd ? 30 * cos(e.hdg * D2R - h) : e.vx * sin(h) - e.vz * cos(h); if (abs(p) > 15) R.rev = p < 0; else if (R.rev === undefined) R.rev = false; } if (R.rev) h += Math.PI; const dx = e.x - y.x, dz = e.z - y.z, sx = sin(h), cz = -cos(h); R.hdg = wrap360(h * R2D); R.len = y.len; R.w = y.w; R.al = dx * sx + dz * cz + y.len / 2; R.ac = dx * -cz + dz * sx; R.d = hypot(dx, dz); R.on = R.al > -60 && R.al < y.len + 60 && abs(R.ac) < y.w * .5 + 12; return R; }
function rwy(e) { if (!e.F) e.F = newF(); e.F.rT = 0; const R = rwyFast(e, e.F); R.y = gh(R.yer.x, R.yer.z); return R; }
function heli(e, dt, k, F, c) {
F.hg = gh(e.x, e.z); const hv = c.hv, mx = 6 * (1 - .6 * e.hasar.motor), tx = hv ? hv[0] : 0, ty = hv ? hv[1] : 0, tz = hv ? hv[2] : 0; let ax = clamp((tx - e.vx) * .6, -mx, mx), ay = clamp((ty - e.vy) * .9, -5, 6), az = clamp((tz - e.vz) * .6, -mx, mx); const lo = F.hg + 28; if (e.y < lo && !c.gear) ay = max(ay, (lo - e.y) * .8 - e.vy);
if (dt > 0) { e.vx += ax * dt; e.vy += ay * dt; e.vz += az * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; const V = hypot(e.vx, e.vz), hw = c.hh !== undefined && c.hh !== null ? c.hh : V > 6 ? atan2(e.vx, -e.vz) * R2D : e.hdg, dh = clamp(wrap180(hw - e.hdg), -45 * dt, 45 * dt), h = (e.hdg + dh), hr = h * D2R, fw = ax * sin(hr) - az * cos(hr), rt = ax * cos(hr) + az * sin(hr), s = 1 - exp(-dt * 2.5); F.a += (clamp(-fw / G0 * 50 - V * .08, -22, 18) - F.a) * s; F.b += (clamp(rt / G0 * 50 + dh / dt * V * .006, -30, 30) - F.b) * s; Q.hpr(h, F.a, F.b, e.q); if (!c.gear && e.y < F.hg + 14) { e.y = F.hg + 14; e.vy = max(e.vy, 2); } if (e.y < F.hg + .5) { if (c.gear) { e.y = F.hg + .5; e.vy = 0; e.gnd = true; } else crash(e, 'yer'); } else e.gnd = false; }
Q.att(e); const V = hypot(e.vx, e.vy, e.vz); e.tas = V; e.mach = V / AIR.a(e.y); e.ias = V / KT * sqrt(AIR.rho(e.y)); e.alt = e.y / FT; e.ra = e.y - F.hg; e.vs = e.vy; e.g = 1; e.thrN = .8; e.ab = 0; e.aoa = 0;
}
const kt = v => v / KT;
const corner = e => { const k = K[e.type], m = e.F ? e.F.m : k.mc; return sqrt((e.gLim || k.gl) * m * G0 / (.5 * RHO0 * k.S * k.clM)) / KT; };
const best = e => { const k = K[e.type], V = max(40, e.tas), n = min(e.gLim, .5 * RHO0 * AIR.rho(e.y) * V * V * k.S * k.clM / ((e.F ? e.F.m : k.mc) * G0)); return n <= 1 ? 0 : G0 * sqrt(n * n - 1) / V * R2D; };
const Ps = (k, V, y, n, ab = 1) => { const s = AIR.rho(y), M = V / AIR.a(y), qd = .5 * RHO0 * s * V * V, cl = n * k.mc * G0 / (qd * k.S); if (cl > k.clM) return -999; const T = ab ? k.ab * lapse(s) * thrM(M, 1) : k.dry * lapse(s) * thrM(M, 0), vl = k.vl * KT, eas = V * sqrt(s); return (T - qd * k.S * (k.cd0 + k.cw * wave(M) + k.ki * cl * cl + (eas > vl ? .0006 * (eas - vl) : 0))) * V / (k.mc * G0); };
const PC = {};
function perf(type) { if (PC[type]) return PC[type]; const k = K[type], P = { itr: 0, str: 0, strKt: 0, kose: 0, tirm: 0, vmax0: 0, mach: 0, stall: 0, roll: Math.round(k.roll * R2D), tw: k.ab / k.mc / G0 }; for (let V = 60; V < 480; V += 2) { const n = min(k.gl, .5 * RHO0 * AIR.rho(1000) * V * V * k.S * k.clM / (k.mc * G0)); if (n > 1) { const w = G0 * sqrt(n * n - 1) / V * R2D; if (w > P.itr) { P.itr = w; P.kose = kt(V * sqrt(AIR.rho(1000))); } let a = 1, b = n; if (Ps(k, V, 1000, 1) > 0) { for (let i = 0; i < 18; i++) { const c = (a + b) / 2; if (Ps(k, V, 1000, c) > 0) a = c; else b = c; } const s = G0 * sqrt(a * a - 1) / V * R2D; if (s > P.str) { P.str = s; P.strKt = kt(V * sqrt(AIR.rho(1000))); } } } P.tirm = max(P.tirm, Ps(k, V, 0, 1)); if (Ps(k, V, 0, 1) > 0) P.vmax0 = kt(V); } for (let M = .3; M < 2.6; M += .01) if (Ps(k, M * AIR.a(11000), 11000, 1) > 0) P.mach = M; P.stall = kt(sqrt(k.mc * G0 / (.5 * RHO0 * k.S * k.clM))); return PC[type] = P; }
return { assist: 'kolay', K, init, step, need, corner, best, perf, Ps: (t, V, y, n, ab) => Ps(K[t], V, y, n, ab), turn: e => e.turn || 0, runway: rwy, gh, vref: e => { const k = K[e.type]; return sqrt((e.F ? e.F.m : k.mc) * G0 / (.5 * RHO0 * k.S * k.clM * (k.m ? 2.05 : 1.2))) / KT * 1.32; } };
})();