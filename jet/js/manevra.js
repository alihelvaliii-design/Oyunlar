'use strict';
const MANEVRA = (() => {
const { sin, cos, sqrt, abs, max, min, atan2, asin, acos, hypot, sign, PI } = Math, TAU = PI * 2;
const F = {
takla: { ad: 'Takla', kisa: 'TAKLA', kk: .82, ra: 220, puan: 150, sure: 20, ikon: 'M3 20h9a7.5 7.5 0 1 0-7-5M12 20h8m-3-3 3 3-3 3', txt: 'Yukarı çek, tam bir çember çiz' },
tono: { ad: 'Tono', kisa: 'TONO', kk: .55, ra: 120, puan: 60, sure: 3, yonlu: 1, ikon: 'M2 12h15m-3-3 3 3-3 3M9 5a4 7 0 1 1-2 13M7 18l0-3.4M7 18l3.3.3', txt: 'Kendi ekseninde tam tur' },
fici: { ad: 'Fıçı tonosu', kisa: 'FIÇI', kk: .74, ra: 200, puan: 90, sure: 7, yonlu: 1, ikon: 'M2 17c4 0 4-11 8-11s3 11 6.500 11S20 9 22 7M19 7h3v3', txt: 'Bir fıçının içini dolanır gibi' },
immel: { ad: 'Immelmann', kisa: 'IMMEL', kk: .8, ra: 180, puan: 130, sure: 13, yonlu: 1, ikon: 'M3 20h8a7 7 0 0 0 0-14H4m3-3L4 6l3 3', txt: 'Yarım takla, üstte düzel, ters yöne git' },
split: { ad: 'Split-S', kisa: 'SPLIT-S', kk: .55, ra: 900, puan: 130, sure: 12, yonlu: 1, ikon: 'M3 5h8a7 7 0 0 1 0 14H4m3-3-3 3 3 3', txt: 'Sırtüstü dön, aşağıdan geri gel' },
kobra: { ad: 'Kobra', kisa: 'KOBRA', kk: .5, ra: 250, puan: 160, sure: 5, ikon: 'M2 18h7c4 0 5-4 5-13M11 8l3-3 3 3M15 18h7m-3-3 3 3-3 3', txt: 'Burun dimdik, jet yerinde durur gibi' },
bicak: { ad: 'Bıçak sırtı', kisa: 'BIÇAK', kk: .85, ra: 150, puan: 70, sure: 6, yonlu: 1, ikon: 'M2 12h4m12 0h4m-3-3 3 3-3 3M12 3v18M9 8l3-5 3 5', txt: 'Kanat yere dik, dümdüz uç' },
dort: { ad: 'Dört duruşlu tono', kisa: 'DÖRTLÜ', kk: .7, ra: 150, puan: 110, sure: 6, yonlu: 1, ikon: 'M12 3v5m0 8v5M3 12h5m8 0h5M7 6.500a7.500 7.500 0 0 1 10 0m1 10.500a7.500 7.500 0 0 1-11 .5', txt: 'Her çeyrekte bir an dur' },
sekiz: { ad: 'Küba sekizi', kisa: 'SEKİZ', kk: .9, ra: 260, puan: 320, sure: 42, yonlu: 1, ikon: 'M12 12C9 7 7.500 6 6 6a6 6 0 0 0 0 12c1.500 0 3-1 6-6s4.500-6 6-6a6 6 0 0 1 0 12c-1.500 0-3-1-6-6', txt: 'Gökyüzüne yatık bir sekiz çiz' },
carpma: { ad: 'Yo-yo', kisa: 'YO-YO', kk: .8, ra: 250, puan: 80, sure: 9, yonlu: 1, ikon: 'M2 18c5 0 6-13 11-13 4 0 4 6 8 11M21 12v4h-4', txt: 'Yüksel, üstten devril, geri dal' }
};
const f = [0, 0, 0], u = [0, 0, 0], r = [0, 0, 0], h = [0, 0, 0], D = [0, 0, 0]; let V = 0, ME = null;
const gh = (x, z) => { const y = GEO.h(x, z); return y > 0 ? y : 0; };
function eksen(e) { Q.rot(e.q, 0, 0, -1, f); Q.rot(e.q, 0, 1, 0, u); Q.rot(e.q, 1, 0, 0, r); V = max(20, hypot(e.vx, e.vy, e.vz)); h[0] = e.vx / V; h[1] = e.vy / V; h[2] = e.vz / V; }
const kvc = e => (FDM.K[e.type] && FDM.K[e.type].vc || 190), sig = e => AIR.rho(e.y);
const kose = e => { try { return FDM.corner(e) * KT / sqrt(sig(e)); } catch (x) { return kvc(e); } };
const birG = e => { const k = FDM.K[e.type] || {}, vc = kvc(e); return (k.asr || .47) * .9 * vc * vc / ((k.gl || 9) * sig(e) * V * V); };
const minV = (e, id) => kose(e) * F[id].kk, gl = e => min(e.gLim || 9, 8.2), kolay = e => e !== W.me || FDM.assist === 'kolay';
function cek(e, M, ax, ay, az, kr = 4.2, ff = 0, pm = 200) {
const m = M.man; ay += G0; const d = ax * h[0] + ay * h[1] + az * h[2]; ax -= d * h[0]; ay -= d * h[1]; az -= d * h[2]; const n = hypot(ax, ay, az) / G0, bu = ax * u[0] + ay * u[1] + az * u[2], br = ax * r[0] + ay * r[1] + az * r[2]; let fe = atan2(br, bu), so = clamp(n / .5, .1, 1); if (M.yat) { const w = sstep(.25, .75, n), b = atan2(-r[1], u[1]); fe = fe * w - b * (1 - w); so = max(so, .5); M.yat = 0; } /* level flight with hardly any lift (pushing over after a cobra): wings level, do not chase the small sideways part */
m[0] = clamp(ff + fe * R2D * kr * so, -pm, pm); pull(e, M, n * max(0, cos(min(1.5, abs(fe))))); m[2] = clamp((e.F.ax * r[0] + e.F.ay * r[1] + e.F.az * r[2]) / V * R2D, -25, 25);
}
function pull(e, M, nw) {
const k = FDM.K[e.type] || {}, X = e.F, as = k.asr || .47, vc = kvc(e), nM = max(1.2, (k.gl || 9) * sig(e) * V * V / (.9 * vc * vc)); nw = clamp(nw, -2.2, gl(e) * .97);
let Lx = r[1] * h[2] - r[2] * h[1], Ly = r[2] * h[0] - r[0] * h[2], Lz = r[0] * h[1] - r[1] * h[0]; const pq = (X.ax * Lx + X.ay * Ly + X.az * Lz) / V; const e1 = nw - (e.g || 0); M.man[1] = (pq + clamp(e1 * as * .8 / nM * 4.6, -.9, .9)) * R2D;
}
function burun(e, M, x, y, z, p, kq = 3.2) { const m = M.man; m[0] = p; const q = x * u[0] + y * u[1] + z * u[2], s = x * r[0] + y * r[1] + z * r[2]; m[1] = clamp(asin(clamp(q, -1, 1)) * R2D * kq, -40, 40); m[2] = clamp(asin(clamp(s, -1, 1)) * R2D * kq, -28, 28); }
function yonel(e, M, x, y, z, k, n, dik) { const d = x * h[0] + y * h[1] + z * h[2]; let px = x - h[0] * d, py = y - h[1] * d, pz = z - h[2] * d; const s = hypot(px, py, pz) || 1e-6, an = atan2(s, d), a = min(an * k * V, n * G0) / s; px *= a; py *= a; pz *= a; if (dik) { const ch = max(.1, hypot(h[0], h[2])), w = (py - h[1] * (px * h[0] + py * h[1] + pz * h[2])) / ch, q = -.84 * G0 * ch - w; if (q > 0) { px -= h[1] * h[0] / ch * q; py += ch * q; pz -= h[1] * h[2] / ch * q; } } /* pushes over instead of rolling on the back */ M.yat = dik ? 1 : 0; cek(e, M, px, py, pz, 4.6); return an; }
function duz(e, M, y0) { const c = clamp(((y0 === undefined ? e.y : y0) - e.y) * .012, -.12, .12), l = sqrt(1 - c * c); return yonel(e, M, M.Ax * l, c, M.Az * l, 1.5, 3, 1); }
const gaz = (e, M, v) => { e.ctl.thr = M.thr = v; };
const bank = () => atan2(-r[1], u[1]); // rad, + = right wing down
function roll(M) { const b = bank() * R2D; if (M.fb === undefined) { M.fb = b; M.fi = 0; } let d = b - M.fb; if (d > 180) d -= 360; else if (d < -180) d += 360; M.fb = b; M.fi += d; return M.fi; }
function yaxis(M, x, z) { const l = hypot(x, z) || 1; M.Ax = x / l; M.Az = z / l; M.Rx = -M.Az; M.Rz = M.Ax; } // right of the heading
const FAZ = {
hazir(M, e, dt, a) {
const lo = M.vmin, hi = a && a.vmax || 1e9; if (M.tp < .02) yaxis(M, h[0], h[2]); if (abs(h[1]) > .5) yaxis(M, h[0], h[2]); const an = V > hi * 1.07 ? yonel(e, M, M.Ax * .93, .36, M.Az * .93, 1.4, 3, 1) : duz(e, M, e.y + h[1] * V * .4);
const ok = V >= lo && V <= hi; gaz(e, M, V < lo * 1.03 ? 1.1 : V > hi ? 0 : M.id === 'split' ? .2 : 1.1); e.ctl.brk = V > hi + 6 ? 1 : 0; if (M.tp < .12) return false;
return ok && (an < .16 || hi < 1e8) && abs(bank()) < .3 || M.tp > (a && a.vmax ? 11 : 4.5) && V > lo * .97 && an < .4;
},
ilmek(M, e, dt, a) {
if (M.tp <= dt * 1.5) { M.th = a.bas; if (a.don) yaxis(M, -M.Ax, -M.Az); M.yb = a.bas > 1 ? e.y : M.y0; const n0 = min((e.F.nA || 7) * .86, gl(e) - (a.bas > 1 ? 1.4 : .9), M.nMax || 7.5); M.r0 = V * V / (G0 * max(1.2, n0 - (a.bas > 1 ? .2 : 1) - (a.bas > 1 ? 1.4 : 0))); M.x0 = e.x; M.z0 = e.z; M.fx = a.bas > 1 ? 0 : sstep(1.12, 1.38, V / kose(e)); M.n1 = n0; M.yu = undefined; }
const ca = h[0] * M.Ax + h[2] * M.Az; let t = atan2(h[1], ca); while (t < M.th - PI) t += TAU; while (t > M.th + PI) t -= TAU; M.th = t; const s = sin(t), c = cos(t), lift = (n) => max(.3, n * G0 - G0 * c) / V;
let w = V / (M.r0 * (1 - .4 * sin(t / 2) ** 2)); if (M.fx) w = max(w, lift(M.n1 * .93) * M.fx); // a fast entry: the same pull all the way, the loop gets narrower upstairs
if (a.son > PI + .1 && t > PI * 1.08) { if (M.yu === undefined) M.yu = max(M.y0, e.y - 2.4 * V * V / (G0 * 4.6)); // second half: the circle that ends at the wanted height
const yb = M.yu, H = e.y - yb, k = 1 - c; if (k > .08 && H > 20 && a.son > 5) w = clamp(V * k / H, w * .72, w * 1.5); }
if (a.bas > 1) w = lift(min((e.F.nA || 7) * .94, gl(e) - .7)); w = min(w, lift(min((e.F.nA || 7) * .95, gl(e)))) * sstep(-.15, .55, M.tp); const y = V * w, sd = h[0] * M.Rx + h[2] * M.Rz, off = (e.x - M.x0) * M.Rx + (e.z - M.z0) * M.Rz, l = -sd * V * 2.2 - clamp(off * .05, -4, 4);
const nx = -s * M.Ax, ny = c, nz = -s * M.Az; const top = c < -.3 && V < kvc(e) * .5; cek(e, M, nx * y + M.Rx * l, ny * y, nz * y + M.Rz * l, abs(u[1]) < .2 || top ? 2.4 : 3.4, 0, 90);
const vz = min(M.V0, kose(e) * 1.08), hzl = V > kose(e) * 1.2; gaz(e, M, s > -.12 && !hzl || V < vz * .8 ? 1.1 : V > vz * 1.02 ? .15 : .75); e.ctl.brk = s < -.3 && V > vz * 1.06 || M.fx && s >= 0 && V > kose(e) * 1.25 ? .7 : 0; M.pp = (t - a.bas) / (a.son - a.bas); return t >= a.son - .035;
},
tono(M, e, dt, a) {
const n = (a.tur || 1) * (M.n && a.tur === 1 ? M.n : 1); if (M.tp <= dt * 1.5) { M.fb = undefined; roll(M); M.fh = 360 * n * M.yon - (a.tur === 1 || a.tur === 2 ? bank() * R2D : 0); const g = asin(clamp(h[1], -1, 1)) + (a.kal || 0), hl = hypot(h[0], h[2]) || 1, q = a.yol ? 1 : 0; M.Dx = h[0] / hl * cos(g); M.Dy = sin(g); M.Dz = h[2] / hl * cos(g); if (!a.hedef) M.hd = 1; const mx = (FDM.K[e.type] && FDM.K[e.type].roll || 4) * R2D; M.pm = min(a.hiz || 210, mx * .92) * (M.sert ? 1.15 : 1); if (a.duzel) { const b = bank() * R2D; M.fh = M.yon * ((M.yon * -b % 360 + 360) % 360); if (abs(M.fh) < 40) M.fh = -b; } }
const fi = roll(M), k = M.fh - fi, p = sign(k) * min(M.pm, max(16, abs(k) * 4.4)); burun(e, M, M.Dx, M.Dy, M.Dz, p * (M.tp < .12 ? .6 : 1)); if (a.gaz !== undefined) gaz(e, M, a.gaz); M.pp = clamp(fi / (M.fh || 1), 0, 1); return abs(k) < 6 || M.tp > 9;
},
dort(M, e, dt, a) { if (M.tp <= dt * 1.5) { M.fb = undefined; roll(M); M.k = 1; M.kt = 0; M.f0 = bank() * R2D; const g = asin(clamp(h[1], -1, 1)) + clamp(birG(e) * 1.05, .012, .12), hl = hypot(h[0], h[2]) || 1; M.Dx = h[0] / hl * cos(g); M.Dy = sin(g); M.Dz = h[2] / hl * cos(g); } const fi = roll(M) + M.f0, q = M.k * 90 * M.yon - fi; burun(e, M, M.Dx, M.Dy, M.Dz, sign(q) * min(190, abs(q) * 5.5)); if (abs(q) < 7) M.kt += dt; if (M.kt > (M.k < 4 ? .42 : .08)) { M.k++; M.kt = 0; } gaz(e, M, 1); M.pp = (M.k - 1) / 4; return M.k > 4; },
bicak(M, e, dt, a) { if (M.tp <= dt * 1.5) { const g = clamp(birG(e) * 2.2, .02, .16), hl = hypot(h[0], h[2]) || 1; M.Dx = h[0] / hl * cos(g); M.Dy = sin(g); M.Dz = h[2] / hl * cos(g); } const b = bank() * R2D, T = 4.2, q = (M.tp < T ? 88 * M.yon : 0) - b; burun(e, M, M.Dx, M.tp < T ? M.Dy : .03, M.Dz, sign(q) * min(170, abs(q) * 4.5)); gaz(e, M, 1.1); M.pp = M.tp / (T + .9); return M.tp > T && abs(q) < 7 || M.tp > T + 3; },
fici(M, e, dt, a) {
if (M.tp <= dt * 1.5) { M.fz = 0; M.w = M.sert ? 1.32 : .98; M.c = clamp((M.sert ? 46 : 33) / (V * M.w), .05, .3); } const cc = cos(M.c), sc = sin(M.c), Y = M.yon; if (M.tp > .25) M.fz += M.w * dt * (M.fz > TAU - .5 ? .9 : 1); const q = M.fz, s = sin(q), c = cos(q);
const cx = M.Ax * cc + M.Rx * Y * sc, cz = M.Az * cc + M.Rz * Y * sc, rx = M.Rx * Y * cc - M.Ax * sc, rz = M.Rz * Y * cc - M.Az * sc, hx = cx * cc - rx * sc * c, hy = sc * s, hz = cz * cc - rz * sc * c, a0 = V * M.w * sc * sstep(0, .4, M.tp), K = V * 1.5; // where the path should point, and how it should bend
const az = rx * s, bz = c, dz = rz * s, w = M.w * R2D * Y; cek(e, M, az * a0 + (hx - h[0]) * K, bz * a0 + (hy - h[1]) * K + .6, dz * a0 + (hz - h[2]) * K, 3.6, M.tp > .25 && q < TAU - .3 ? w : 0); gaz(e, M, V < M.V0 * .97 ? 1.1 : .95); M.pp = q / TAU; return q >= TAU - .05;
},
yone(M, e, dt, a) { if (M.tp <= dt * 1.5) { const w = (a.hd || 0) * D2R * M.yon, g = a.g * D2R; M.Dx = (M.Ax * cos(w) + M.Rx * sin(w)) * cos(g); M.Dz = (M.Az * cos(w) + M.Rz * sin(w)) * cos(g); M.Dy = sin(g); } const an = yonel(e, M, M.Dx, M.Dy, M.Dz, 2.4, min(a.n || 6, (e.F.nA || 6) * .88 - .6)); gaz(e, M, a.gaz === undefined ? 1.1 : a.gaz); if (a.son && an < .1) yaxis(M, h[0], h[2]); M.pp = min(1, M.tp / (a.sure || 4)); return an < (a.tol || .12) && (!a.son || abs(bank()) < .3) || M.tp > (a.sure || 4) * 2; },
dal(M, e, dt, a) { if (M.tp <= dt * 1.5) { const l = hypot(h[0], h[2]) || 1; M.Dx = h[0] / l * .707; M.Dz = h[2] / l * .707; M.Dy = -.707; } yonel(e, M, M.Dx, M.Dy, M.Dz, 2.4, 4); gaz(e, M, V > M.V0 ? .1 : .8); e.ctl.brk = V > M.V0 * 1.05 ? .8 : 0; M.pp = 0; return e.y - V * .35 < M.y0 + .29 * V * V / (G0 * 5.6) || M.tp > 14; },
kobra(M, e, dt, a) { if (M.tp <= dt * 1.5) { M.kb = 0; e.ctl.kobra = 1; } const on = e.F.kb > 0; if (on) { M.kb = 1; e.ctl.man = null; e.ctl.kobra = 0; } else { duz(e, M); e.ctl.man = M.man; if (!M.kb && M.tp < .5) e.ctl.kobra = 1; } gaz(e, M, 1.1); M.pp = min(1, M.tp / 2.6); if (!M.kb && M.tp > .8) { M.yok = 1; return true; } return M.kb && !on && abs(e.aoa) < 16; },
son(M, e, dt, a) { if (M.tp <= dt * 1.5) yaxis(M, h[0], h[2]); const an = duz(e, M, a && a.y0 ? M.y0 : e.y); gaz(e, M, .9); return M.tp > .25 && an < .1 && abs(bank()) < .14 || M.tp > 2.2; },
kurtar(M, e, dt, a) { const n = min(gl(e), (e.F.nA || 6)) * G0, hl = hypot(h[0], h[2]) || 1; if (M.tp <= dt * 1.5) yaxis(M, h[0], h[2]); const vu = u[0] * h[0] + u[1] * h[1] + u[2] * h[2], w = max(0, .4 - hl) * 1.5; let X = -h[1] * h[0] + (u[0] - h[0] * vu) * w, Y = 1 - h[1] * h[1] + (u[1] - h[1] * vu) * w, Z = -h[1] * h[2] + (u[2] - h[2] * vu) * w; const l = n / (hypot(X, Y, Z) || 1); /* nearly straight down every way out is as good: keep the one the jet is pulling already */ cek(e, M, X * l, Y * l, Z * l, 7, 0, 260); gaz(e, M, V > 240 ? .1 : 1.1); e.ctl.brk = V > 260 && h[1] < 0 ? .8 : 0; return h[1] > .04 && u[1] > .7 && M.tp > .3 || M.tp > 9; }
};
const PLAN = {
takla: [['hazir', 0, 0], ['ilmek', { bas: 0, son: TAU }, .97], ['son', { y0: 0 }, .03]],
tono: [['hazir', 0, 0], ['yone', { g: 5, n: 3.2, sure: .22, tol: .05, gaz: 1 }, .07], ['tono', { tur: 1, hiz: 200, kal: .035, gaz: 1 }, .88], ['son', 0, .05]],
fici: [['hazir', 0, 0], ['fici', 0, .97], ['son', 0, .03]],
immel: [['hazir', 0, 0], ['ilmek', { bas: 0, son: PI - .02 }, .8], ['tono', { duzel: 1, hiz: 150, kal: .035, gaz: 1.1 }, .15], ['son', 0, .05]],
split: [['hazir', 0, 0], ['tono', { tur: .5, hiz: 180, kal: .03, gaz: .05 }, .15], ['ilmek', { bas: PI, son: TAU, don: 1 }, .82], ['son', 0, .03]],
kobra: [['hazir', { vmax: 218 }, .2], ['kobra', 0, .75], ['son', 0, .05]],
bicak: [['hazir', 0, 0], ['bicak', 0, .95], ['son', 0, .05]],
dort: [['hazir', 0, 0], ['dort', 0, .95], ['son', 0, .05]],
sekiz: [['hazir', 0, 0], ['ilmek', { bas: 0, son: PI * 1.25 }, .4], ['tono', { duzel: 1, hiz: 150, gaz: .6 }, .06], ['ters'], ['dal', 0, 0], ['ilmek', { bas: -PI / 4, son: PI * 1.25 }, .42], ['tono', { duzel: 1, hiz: 150, gaz: .5 }, .06], ['ters'], ['dal', 0, 0], ['yone', { hd: 0, g: 0, n: 5, sure: 4, son: 1, gaz: .6 }, .04], ['son', 0, .02]],
carpma: [['hazir', 0, 0], ['yone', { hd: 35, g: 34, n: 5.5, sure: 2.6, tol: .2 }, .4], ['yone', { hd: 112, g: -24, n: 5.5, sure: 3.4, tol: .2 }, .45], ['yone', { hd: 125, g: 0, n: 5, sure: 1.6, son: 1, gaz: .9 }, .12], ['son', 0, .03]]
};
FAZ.ters = M => { yaxis(M, h[0], h[2]); return true; };
const FAD = { hazir: 'hazırlan', ilmek: 'çek', tono: 'dön', fici: 'dolan', yone: 'yönel', son: 'düzel', kurtar: 'kurtarma', bicak: 'tut', dal: 'dal', dort: 'dön', kobra: 'burun yukarı', ters: 'dön' };
function tepe(e, x, z, d, geri) { let g = gh(e.x, e.z); for (let i = 1; i <= 6; i++) { const k = d * i / 6; for (let s = -1; s < 2; s++) { const w = s * (120 + k * .1); g = max(g, gh(e.x + x * k - z * w, e.z + z * k + x * w)); if (geri) g = max(g, gh(e.x - x * k - z * w, e.z - z * k + x * w)); } } return g; }
const splitR = (e, v) => v * v / (G0 * max(1.5, min(e.F ? e.F.nA * 1.05 * (e === W.me && FDM.assist === 'kolay' ? 1 + ((e.F.lbP || 1) - 1) * .7 / (e.F.lb || 1) : 1) : 6, gl(e)) - 2.2));
const NE = { v: 0, ra: 0 }; const mt = v => nfmt(Math.ceil(v / 50) * 50) + ' metre';
function bak(e, id) {
const K = F[id]; NE.v = 0; NE.ra = 0; if (!K) return 'Böyle bir manevra yok'; if (!e || !e.alive || !e.J || !e.F) return 'Şimdi olmaz'; if (e.gnd) return 'Önce havalan'; if (e.ray || !FDM.K[e.type] || (e.J.g || 9) < 4) return 'Bu uçakla olmaz';
if (e.hasar && (e.hasar.kanat > .6 || e.hasar.kuyruk > .7)) return 'Jet ağır yaralı, zorlama'; if (e.hasar && e.hasar.motor > .75 && id !== 'tono' && id !== 'split') return 'Motor zayıf, önce toparlan'; if (e.F.kb > 0) return 'Bir saniye bekle';
eksen(e); if (id === 'kobra') { if (!kobraVar(e)) return e.J.ad + ' kobra yapamaz, Su-35 dene'; if (e.F.kbC > 0) return 'Kobra için biraz bekle'; } let need = K.ra, X = h[0], Z = h[2]; const l = hypot(X, Z) || 1; X /= l; Z /= l; let vm = minV(e, id); if (id === 'kobra') { vm = 98; if (V > 268) return 'Kobra için çok hızlısın, önce yavaşla'; }
if (id === 'split') { const R = splitR(e, max(vm, min(V, kose(e) * 1.25))); need = max(K.ra * .6, 2 * R * 1.12 + 220); const room = e.y - tepe(e, X, Z, R * 1.6, 1); NE.ra = need; if (room < need) return 'Alçaktasın, Split-S için ' + mt(need) + ' gerek'; }
else { const d = id === 'tono' || id === 'dort' || id === 'bicak' ? V * 4 : V * V / G0 / 4.5; const room = e.y - tepe(e, X, Z, d, id === 'takla' || id === 'immel' || id === 'sekiz'); NE.ra = need; if (room < need * (h[1] > .1 ? .8 : 1)) return e.ra < need ? 'Biraz yüksel, en az ' + mt(need) : 'Önünde tepe var, biraz yüksel'; }
if (e.y > 11800 && (id === 'takla' || id === 'immel' || id === 'sekiz')) return 'Hava burada çok ince, biraz alçal';
if (h[1] < -.45 && id !== 'split' && e.ra < 1500) return 'Önce dalıştan çık';
if (V < vm) { // what the engine can still add in three seconds
const X_ = e.F, T = (() => { try { return max(0, FDM.Ps(e.type, V, e.y, 1, 1) / V); } catch (q) { return .5; } })() * G0 * (1 - .85 * (e.hasar ? e.hasar.motor : 0)), t = (vm - V) / max(.5, T) + .6; NE.v = vm; if (t > (e === ME && kolay(e) ? 3.7 : 1.2)) return 'Yavaşsın, önce ' + hizTr(vm * sqrt(sig(e)) / KT + 4) + ' hıza çık'; }
return '';
}
const kobraVar = e => { const k = FDM.K[e.type]; if (!k) return false; return (k.kobra !== undefined ? k.kobra > 0 : k.sm >= .8); };
function oyna(e, id, yon = 1, o) {
const n = bak(e, id); if (n) return n; const M = e.mv && e.mv.id === '' ? e.mv : { man: [0, 0, 0] }; eksen(e); const eski = e.mvK && W.t - e.mvK < 2; for (const q of ['fb', 'th']) M[q] = undefined;
Object.assign(M, { id, ad: F[id].ad, yon: yon < 0 ? -1 : 1, i: 0, tp: 0, t: 0, p: 0, pp: 0, ph: 'hazırlan', y0: e.y, V0: V, vmin: id === 'kobra' ? 95 : minV(e, id), n: o && o.n || 1, sert: o && o.sert ? 1 : 0, nMax: o && o.nMax || (e.ai && e.ai.gm ? max(4.5, min(7.6, e.ai.gm)) : 7.5), thr0: e.ctl.thr, thr: e.ctl.thr, s0x: 0, s0y: 0, yok: 0, kes: 0, ra: e.ra, hx: h[0], hy: h[1], hz: h[2], gz: 0, lead: o && o.lead || null, g0: 0, tk: null });
yaxis(M, h[0], h[2]); if (e.ctl.gear) e.ctl.gear = 0; e.mv = M; e.ctl.man = M.man; M.man[0] = M.man[1] = M.man[2] = 0; if (o && o.hizli) M.i = 1; if (id === 'tono' && V >= M.vmin && abs(h[1]) < .3 && abs(bank()) < 1.2) { M.i = bank() * M.yon > .12 ? 2 : 1; M.t0 = W.t; M.sx = e.x; M.sz = e.z; } /* the jet leans that way already (double flick): just go on round */ BUS.emit('manevra', { e, k: 'bas', id, ad: M.ad, yon: M.yon }); return true;
}
function yerBak(e, M) {
if (e.ra > 3500 && h[1] > -.8) return false; const n = max(1.4, min(gl(e), (e.F.nA || 6)) * .9), R = V * V / (G0 * (n - .8)), lag = u[1] > .3 ? .3 : .3 + acos(clamp(u[1], -1, 1)) * .32; let loss = h[1] < 0 ? R * (1 - hypot(h[0], h[2])) - h[1] * V * lag : 0; if (h[1] > .15) return false;
const hl = hypot(h[0], h[2]) || 1, vh = hl * V; let top = max(e.F.hg || 0, 0); for (let i = 1; i < 6; i++) { const d = max(vh * .9, R * .6) * i * .62; top = max(top, gh(e.x + h[0] / hl * d, e.z + h[2] / hl * d)); } return e.y - top < loss * 1.12 + (M.id === 'tono' || M.id === 'dort' || M.id === 'bicak' ? 35 : 60);
}
function adim(e, dt) {
const M = e.mv; if (!M || !M.id) return false; if (!e.alive || e.gnd || !e.F) { bitir(e, 'kes', ''); return false; } const c = e.ctl; eksen(e); M.t += dt; M.tp += dt; c.man = M.man; c.aim = null; c.brk = 0; M.ra = min(M.ra, e.ra); if (e.g > M.g0) M.g0 = e.g;
if (M.ph !== 'kurtarma' && (e.F.manKes === 1 && M.t > .3 || ((M.gz = (M.gz + 1) % 3) === 0) && yerBak(e, M))) { M.kes = 1; M.ph = 'kurtarma'; M.tp = dt; M.i = -1; }
if (M.i < 0) { if (FAZ.kurtar(M, e, dt)) { bitir(e, 'kes', 'Yere yaklaştın, manevrayı kestim'); return false; } return true; }
const L = PLAN[M.id], P = L[M.i]; if (M.t > F[M.id].sure * 2.4 + 12) { bitir(e, 'kes', ''); return false; }
const bit = FAZ[P[0]](M, e, dt, P[1] || 0); let a = 0; for (let i = 0; i < M.i; i++) a += L[i][2] || 0; M.p = clamp(a + (P[2] || 0) * clamp(M.pp, 0, 1), 0, 1); M.ph = FAD[P[0]];
if (P[0] !== 'hazir' && !M.bas) { M.bas = 1; } if (bit) { if (P[0] === 'hazir') { M.y0 = e.y; M.V0 = V; M.hx = h[0]; M.hy = h[1]; M.hz = h[2]; M.sx = e.x; M.sz = e.z; M.t0 = W.t; } if (M.yok) { bitir(e, 'kes', 'Kobra için hız uygun değil'); return false; } M.i++; M.tp = 0; M.pp = 0; if (M.i >= L.length) { bitir(e, 'bitti', ''); return false; } }
return true;
}
function bitir(e, k, neden) {
const M = e.mv; if (!M || !M.id) return; const c = e.ctl, id = M.id, ad = M.ad; e.mvSon = { id, t: W.t }; e.mvK = W.t; c.man = null; c.kobra = 0; c.brk = 0; if (e === W.me && !(e.ai && !e.ai.oto)) c.thr = M.thrU === undefined ? M.thr0 : M.thrU; if (e.F && e.F.ux !== undefined && u[1] > 0) { e.F.ux = 0; e.F.uy = 1; e.F.uz = 0; }
const d = { e, k, id, ad, yon: M.yon, neden: neden || '' }; if (k === 'bitti') { eksen(e); d.temiz = not(id, M, e); } const Mr = M.ra; M.id = ''; M.p = 1; e.mv = null; if (e === W.me) { on = null; if (k !== 'bitti') sira = null; TK.sus = W.t + .15; } BUS.emit('manevra', d); if (k === 'bitti' && e === W.me) bildir(e, id, d.temiz, true, M.yon, Mr);
}
function not(id, M, e) {
const c0 = hypot(M.hx, M.hz) || 1, c1 = hypot(h[0], h[2]) || 1, d = clamp((M.hx * h[0] + M.hz * h[2]) / (c0 * c1), -1, 1), ters = id === 'immel' || id === 'split', yaw = acos(ters ? -d : d) * R2D, dy = abs(e.y - M.y0); if (id === 'carpma' || id === 'kobra') return clamp(1 - abs(h[1]) * .7, 0, 1);
return clamp(1 - yaw / 45 - (ters ? 0 : dy / (id === 'takla' || id === 'sekiz' ? 700 : 600)) - abs(asin(h[1])) * .5, .1, 1);
}
let on = null, sira = null; /* the same figure asked for again while it is flying: comes right after it */ const DUR = { id: '', ad: '', p: 0, ph: '', yon: 1 };
function yap(id, yon = 1, o) {
const e = W.me; ME = e; if (!e) return 'Şimdi olmaz'; if (e.ray) return 'Şimdi olmaz'; if (e.mv && e.mv.id) { if (e.mv.t < .3) return true; if (e.mv.id === id && e.mv.i >= 0 && !e.ai) { if (e.mv.p > .3) sira = { id, yon }; return true; } } const n0 = bak(e, id); if (n0) return n0; if (typeof US !== 'undefined' && US.v && US.v.ph === 'yaklasma' && e.ctl.gear > .5) return 'İnişteyken olmaz';
if (e.ai && e.ai.oto && typeof PILOT !== 'undefined') PILOT.oto(false); if (e.ai && !(o && o.ai)) return 'Oto pilotu kapat'; if (e.mv) bitir(e, 'kes', ''); const q = oyna(e, id, yon, o); if (q !== true) return q; const M = e.mv; M.s0x = e.ctl.rol; M.s0y = e.ctl.pit; M.oto = 1; on = DUR; yaz(M); tak(e); return true;
}
const yaz = M => { DUR.id = M.id; DUR.ad = M.ad; DUR.p = M.p; DUR.ph = M.ph; DUR.yon = M.yon; };
function birak(neden) { const e = W.me; if (e && e.mv && e.mv.id) { bitir(e, 'kes', neden || ''); return true; } return false; }
function tick(dt) {
const e = W.me; if (!e || !e.F) { on = null; return; } if (ME !== e) { ME = e; on = null; tkSil(); } if (!(dt > 0)) return;
const M = e.mv; if (M && M.id && !(e.ai && !e.ai.oto)) { const c = e.ctl, x = c.rol, y = c.pit, l = hypot(x, y); if (l < hypot(M.s0x, M.s0y)) { M.s0x = x; M.s0y = y; } if (M.t > .2 && l > .34 && hypot(x - M.s0x, y - M.s0y) > .34) { bitir(e, 'kes', 'Kumanda sende'); } else { if (M.thr !== undefined && abs(c.thr - M.thr) > .004 && M.t > .1) M.thrU = c.thr; adim(e, dt); if (e.mv) yaz(e.mv); else if (sira) { const s = sira; sira = null; if (!M.kes) yap(s.id, s.yon); } } }
izle(e, dt); kuyrukBak(e);
}
const TK = { q: [0, 0, 0, 1], ok: 0, st: 'U', up: 0, dn: 0, Rn: 0, Pn: 0, ev: [], sus: 0, bek: null, bt: 0, bkT: 0, bkH: 0, bkY: 0, s: { t: 0, x: 0, y: 0, z: 0, hx: 0, hy: 0, hz: -1 }, gm: 0, gt: 0, ra: 1e9, gc: 0, kon: 0, aT: 0, rTop: 0, hz: [] };
const DQ = [0, 0, 0, 1], QI = [0, 0, 0, 1]; function tkSil() { TK.ok = 0; TK.ev.length = 0; TK.bek = null; TK.bkT = 0; TK.st = 'U'; TK.up = TK.dn = 0; TK.Rn = TK.Pn = 0; ZN.n = 0; ZN.l.length = 0; ZN.t = -99; TKP.e = null; TKP.k = null; }
const olay = (k, s, g) => { const E = TK.ev; if (E.length > 6) E.shift(); E.push({ k, t: W.t, s, g, sn: Object.assign({}, TK.s) }); return E; };
const bos = e => !!(e.gnd || !e.alive || e.ray || (e.ai && !TK.hep) || (e.gearPos || 0) > .2 || e.ctl.gear > .5);
function izle(e, dt) {
const T = TK, q = e.q; if (bos(e)) { T.ok = 0; T.ev.length = 0; T.bek = null; T.kon = 0; T.bkT = 0; return; } eksen(e); if (e.mv && e.mv.id) { T.ok = 0; T.ev.length = 0; T.bek = null; return; }
if (!T.ok) { T.ok = 1; for (let i = 0; i < 4; i++) T.q[i] = q[i]; T.st = u[1] > 0 ? 'U' : 'I'; T.up = T.dn = 0; T.Rn = T.Pn = 0; T.ev.length = 0; anlik(e); T.bkT = 0; T.gm = 0; T.gt = 0; T.ra = e.ra; return; }
QI[0] = -T.q[0]; QI[1] = -T.q[1]; QI[2] = -T.q[2]; QI[3] = T.q[3]; Q.mul(QI, q, DQ); const s = DQ[3] < 0 ? -2 : 2, wp = -DQ[2] * s / dt * R2D, wq = DQ[0] * s / dt * R2D; for (let i = 0; i < 4; i++) T.q[i] = q[i];
T.Rn += wp * dt; T.Pn += wq * dt; T.hz0 = wp; const g = asin(clamp(h[1], -1, 1)) * R2D, uy = u[1]; T.ra = min(T.ra, e.ra); T.gm += e.g * dt; T.gt += dt; const cn = acos(clamp(T.s.hx * h[0] + T.s.hy * h[1] + T.s.hz * h[2], -1, 1)); if (cn > T.gc) T.gc = cn;
if (T.st === 'U' && uy > .8 && abs(wp) < 22 && abs(wq) < 5.5) anlik(e);
if (abs(g) > 56) { if (g > 0) T.up = 1; else T.dn = 1; } else { const st = uy > .42 ? 'U' : uy < -.42 ? 'I' : ''; if (!st) T.gx = g; else if (st !== T.st) {
const half = abs(T.Rn) < 105 || T.up || T.dn; if (st === 'I' && T.up && T.Pn > 105) olay('C', 0, g); else if (st === 'U' && T.dn && T.Pn > 105) { olay('D', 0, g); cift(e); } else if (abs(T.Rn) > 45) { olay('H', sign(T.Rn), T.gx === undefined ? g : T.gx); cift(e); } else T.ev.length = 0; T.st = st; T.up = T.dn = 0; T.Rn = T.Pn = 0; } else if (st === 'U' && uy > .9 && abs(g) < 20) { T.up = T.dn = 0; if (abs(T.Rn) > 200) T.Rn = 0; } }
if (T.bek) { T.bt += dt; const B = T.bek; if (abs(wp) < 45 && u[1] > .75 && (abs(g) < 14 || B.id === 'tono' || B.id === 'fici') || T.bt > 2.6) { T.bek = null; const S0 = B.sn; if ((B.id === 'fici' || B.id === 'tono') && e.y < S0.y - 250 && S0.hx * h[0] + S0.hz * h[2] < -.42 * hypot(S0.hx, S0.hz) * hypot(h[0], h[2])) B.id = 'split'; /* rolled and pulled at once: a leaning split-S */ const tz = puanla(B, e); if (tz > .17) bildir(e, B.id, tz, false, B.s, T.ra); T.ra = e.ra; } }
const b = abs(bank()) * R2D; if (b > 68 && b < 112 && abs(g) < 32) { const w = atan2(h[0], -h[2]) * R2D; if (!T.bkT) { T.bkH = w; T.bkY = e.y; } T.bkT += dt; if (abs(wrap180(w - T.bkH)) > 13) T.bkT = -99; else if (T.bkT > 2.4) { T.bkT = -99; bildir(e, 'bicak', clamp(1 - abs(e.y - T.bkY) / 260, .2, 1), false, sign(bank()), e.ra); T.ev.length = 0; } } else T.bkT = 0;
if (abs(e.aoa) > 55 && V > 25) T.kon = 1; else if (T.kon && abs(e.aoa) < 18) { T.kon = 0; bildir(e, 'kobra', clamp(1 - abs(g) / 60, .3, 1), false, 1, e.ra); T.ev.length = 0; }
}
function anlik(e) { const s = TK.s; s.t = W.t; s.x = e.x; s.y = e.y; s.z = e.z; s.hx = h[0]; s.hy = h[1]; s.hz = h[2]; TK.gm = 0; TK.gt = 0; TK.gc = 0; TK.ra = e.ra; }
function cift(e) {
const E = TK.ev, b = E[E.length - 1], a = E[E.length - 2]; if (!a) return; const dt = b.t - a.t;
if (b.k === 'D') { if (a.k === 'C' && dt < 32) koyB('takla', a, 1); else if (a.k === 'H' && dt < 26) koyB('split', a, a.s); E.length = 0; return; }
if (b.k === 'H' && a.k === 'C' && dt < 12) { if (b.g > -24) koyB('immel', a, b.s); else { const l = TK.yr; TK.yr = b.t; if (l && b.t - l < 50) { TK.yr = 0; koyB('sekiz', a, b.s); } } E.length = 0; return; }
if (b.k === 'H' && a.k === 'H' && a.s === b.s && dt < 9) { const n = TK.gm / max(.1, TK.gt), dl = TK.gc * R2D; koyB(n > 1.75 && dl > 5 && dt > 1.1 ? 'fici' : 'tono', a, b.s); E.length = 0; }
}
function koyB(id, a, s) { if (TK.bek) { const B = TK.bek; TK.bek = null; bildir(W.me, B.id, puanla(B, W.me), false, B.s, TK.ra); } TK.bek = { id, s, sn: a.sn, dr: W.t - a.sn.t }; TK.bt = 0; }
function puanla(B, e) {
const s = B.sn, c0 = hypot(s.hx, s.hz) || 1, c1 = hypot(h[0], h[2]) || 1, d = clamp((s.hx * h[0] + s.hz * h[2]) / (c0 * c1), -1, 1), ters = B.id === 'immel' || B.id === 'split', yaw = acos(ters ? -d : d) * R2D, dy = abs(e.y - s.y), gm = abs(asin(clamp(h[1], -1, 1))) * R2D;
if (B.id === 'tono') return clamp(1.02 - yaw / 40 - dy / 420 - gm / 90, .1, 1); if (B.id === 'fici') return clamp(1.03 - yaw / 60 - dy / 700 - gm / 100, .1, 1); if (B.id === 'takla') return clamp(1.04 - yaw / 55 - (e.y > s.y ? dy / 2600 : dy / 1300) - gm / 90, .3, 1); /* over the top and round the bottom is a loop, whatever it looked like; height gained is hardly a fault */ return clamp(1.04 - yaw / 55 - (ters ? 0 : dy / 1300) - gm / 70, .1, 1);
}
const ZN = { n: 0, t: -99, l: [] };
function bildir(e, id, temiz, oto, yon, ra) {
const K = F[id]; if (W.t - ZN.t > 14) { ZN.n = 0; } const L = ZN.l; while (L.length && W.t - L[0].t > 75) L.shift(); let ay = 0; for (const q of L) if (q.id === id) ay++; const son = L[L.length - 1]; if (!son || son.id !== id || W.t - ZN.t > 14) ZN.n++; ZN.t = W.t; L.push({ id, t: W.t }); if (L.length > 12) L.shift();
const z = max(1, ZN.n), al = ra < 150 ? 1.5 : ra < 350 ? 1.25 : 1, p = K.puan * (.25 + .75 * temiz) * (1 + min(5, z - 1) * .25) * Math.pow(.6, ay) * al * (oto ? .5 : 1);
BUS.emit('figur', { e, id, ad: K.ad, puan: Math.max(5, Math.round(p / 5) * 5), temiz, zincir: z, oto: !!oto, yon: yon || 1, ra, not: temiz > .9 ? 'Kusursuz' : temiz > .75 ? 'Tertemiz' : temiz > .5 ? 'Güzel' : 'Biraz dağınık', tekrar: ay }); TKP.son = W.t; TKP.id = id; TKP.ad = K.ad;
}
const TKP = { e: null, k: null, t: 0, son: -99, id: '', ad: '', T: 0, fz: -99 };
function arkada(e) { let b = null, bd = 2300; for (const t of W.list) { if (!t.alive || t.k !== 'jet' || !hostile(t, e) || t.ray || t.gnd) continue; const x = e.x - t.x, y = e.y - t.y, z = e.z - t.z, d = hypot(x, y, z); if (d > bd) continue; const vt = max(1, hypot(t.vx, t.vy, t.vz)), c = (x * t.vx + y * t.vy + z * t.vz) / (d * vt), a = (x * e.vx + y * e.vy + z * e.vz) / (d * max(1, e.tas)); if (c > .86 && a > .4) { b = t; bd = d; } } return b; }
const tak = e => { TKP.k = arkada(e); TKP.t = W.t; };
function kuyrukBak(e) {
if (W.t < TKP.T) return; TKP.T = W.t + .25; if (bos(e)) { TKP.k = null; return; } if (!TKP.k && !(e.mv && e.mv.id) && (abs(TK.hz0) > 70 || TK.up || TK.dn)) tak(e); if (!TKP.k) return; const t = TKP.k; if (!t.alive || W.t - TKP.t > 40) { TKP.k = null; return; } if (e.mv && e.mv.id || TKP.son < TKP.t || W.t - TKP.son < 2) { if (TKP.son < TKP.t && !(e.mv && e.mv.id) && W.t - TKP.t > 9) TKP.k = null; return; }
const x = e.x - t.x, y = e.y - t.y, z = e.z - t.z, d = hypot(x, y, z), c = (x * t.vx + y * t.vy + z * t.vz) / (d * max(1, t.tas)); TKP.k = null; if (d < 6000 && c < .5) BUS.emit('kurtul', { e, k: 'takip', id: TKP.id, ad: TKP.ad, by: t });
}
BUS.on('miss', d => { const e = W.me, m = d && (d.e || d); if (!e || !e.alive || !m || !((m.hedef || m.son || d.at || d.hedef) === e) || bos(e)) return; const M = e.mv && e.mv.id && e.mv.i > 0 ? e.mv : null, x = m.x - e.x, y = m.y - e.y, z = m.z - e.z; if (hypot(x, y, z) > 4000) return; if (M || W.t - TKP.son < 2.2) { if (W.t - TKP.fz < 3) return; TKP.fz = W.t; BUS.emit('kurtul', { e, k: 'fuze', id: M ? M.id : TKP.id, ad: M ? M.ad : TKP.ad }); } });
const LISTE = Object.keys(F).map(id => { const K = F[id]; return { id, ad: K.ad, kisa: K.kisa, ikon: K.ikon, ra: K.ra, yonlu: !!K.yonlu, sure: K.sure, txt: K.txt, puan: K.puan, get min() { const e = W.me; if (id === 'kobra') return 190; const v = e && e.F ? minV(e, id) * sqrt(sig(e)) / KT : 330 * K.kk; return Math.round(v / 5) * 5; }, get acik() { const e = W.me; return id !== 'kobra' || !e || !e.F || kobraVar(e); } }; });
return { LISTE, F, get on() { return on; }, yap, birak, tick, oyna, adim, bak, neden: id => { ME = W.me; return bak(W.me, id); }, olur: id => { ME = W.me; return bak(W.me, id) || true; }, kes: (e, n) => bitir(e, 'kes', n), izle, arkada, get zincir() { return W.t - ZN.t < 14 ? ZN.n : 0; }, reset: tkSil, _: { TK, TKP, FAZ, PLAN } };
})();