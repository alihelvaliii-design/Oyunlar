// İlay Airlines — FDM: 6-DOF flight model, engines, landing gear, fly-by-wire laws, warnings.
// Internals use the classic aerodynamic body frame: u forward, v right, w down; rates p (roll right), q (nose up), r (nose right).
// Everything persistent lives in S (S.fcs holds the private part), so S may be replaced at any time.
'use strict';
const FDM = (() => {
  const { sin, cos, tan, sqrt, abs, max, min, atan2, asin, PI, pow, exp, sign, hypot, tanh } = Math;
  const RHO0 = 1.225, P0 = 101325, A0 = 340.294;

  // ------------------------------------------------------------------ per-type data
  // cl0/clm/cdf/cmf per flap index: lift at zero alpha, maximum lift, extra drag, pitching moment.
  // a: lift slope /rad · cd0 clean drag · e Oswald · mdd drag-divergence Mach · cgear gear drag
  // cma/cmq pitch stiffness/damping · cme/cmt full elevator/trim moment · cla/cnr full aileron/rudder moment
  // sfc g/(kN·s) static · n1t TOGA N1 · n1i ground idle N1 · tail strike angle · mac mean chord · spool factor
  const K = {
    b738: { a: 5.3, cl0: [.21, .42, .56, .62, .70, .80, .88, 1.0], clm: [1.42, 1.66, 1.883, 1.96, 2.05, 2.2, 2.365, 2.52], cdf: [0, .009, .017, .023, .031, .046, .062, .092], cmf: [0, -.01, -.02, -.025, -.03, -.04, -.045, -.06],
      cd0: .0182, e: .80, mdd: .805, cgear: .021, cma: -1.15, cmq: -26, cme: .62, cmt: .55, cla: .052, cnr: .066, cyb: -.85, clb: -.12, cnb: .16, sfc: 11.2, n1t: 98, n1i: 20.5, ffi: 340, egt: 900, tail: 11, mac: 3.96, c0: .34, spool: 1, clbLo: .83, prate: 14, vle: 270 },
    a20n: { a: 5.4, cl0: [.22, .38, .62, .78, .90, 1.06], clm: [1.40, 1.72, 2.02, 2.28, 2.5, 2.70], cdf: [0, .007, .018, .032, .046, .070], cmf: [0, -.01, -.02, -.03, -.04, -.055],
      cd0: .0176, e: .83, mdd: .80, cgear: .020, cma: -1.2, cmq: -25, cme: .62, cmt: .55, cla: .052, cnr: .066, cyb: -.85, clb: -.11, cnb: .16, sfc: 9.6, n1t: 88, n1i: 18.5, ffi: 300, egt: 980, tail: 11.7, mac: 4.19, c0: .34, spool: .92, clbLo: .83, prate: 15, vle: 280 },
    b77w: { a: 5.0, cl0: [.20, .34, .54, .70, .77, .84, .91], clm: [1.36, 1.55, 1.75, 1.95, 2.08, 2.2, 2.37], cdf: [0, .006, .014, .024, .032, .044, .062], cmf: [0, -.01, -.02, -.03, -.035, -.04, -.05],
      cd0: .0155, e: .82, mdd: .862, cgear: .017, cma: -1.25, cmq: -29, cme: .62, cmt: .55, cla: .052, cnr: .072, cyb: -.85, clb: -.12, cnb: .17, sfc: 8.7, n1t: 108, n1i: 22, ffi: 850, egt: 1000, tail: 9.6, mac: 7.6, c0: .42, spool: .85, clbLo: .83, prate: 11, vle: 270 },
    a359: { a: 5.2, cl0: [.20, .34, .54, .66, .76, .86], clm: [1.38, 1.62, 1.90, 2.05, 2.17, 2.27], cdf: [0, .006, .015, .026, .038, .055], cmf: [0, -.01, -.02, -.03, -.035, -.045],
      cd0: .0150, e: .84, mdd: .868, cgear: .016, cma: -1.2, cmq: -28, cme: .62, cmt: .55, cla: .052, cnr: .070, cyb: -.85, clb: -.11, cnb: .17, sfc: 8.2, n1t: 90, n1i: 19, ffi: 700, egt: 950, tail: 11.8, mac: 7.4, c0: .42, spool: .88, clbLo: .84, prate: 12, vle: 250 }
  };
  for (const id in K) { // derived geometry
    const k = K[id], a = AC[id]; k.id = id; k.AR = a.span * a.span / a.S; k.ki = 1 / (PI * k.AR * k.e);
    k.kx = .25 * a.span / 2; k.ky = .38 * a.len / 2; k.kz = .46 * (a.span + a.len) / 4;
    const zt = a.zM + .36 * a.len, tr = a.trk / 2;
    // airframe contact points, body metres: [x, y, z, kind]
    k.pts = [[0, -a.yG + tan(k.tail * D2R) * (zt - a.zM), zt, 'kuyruk'],
      [-a.span / 2, -a.yG + .27 * (a.span / 2 - tr), .07 * a.len, 'kanat'], [a.span / 2, -a.yG + .27 * (a.span / 2 - tr), .07 * a.len, 'kanat'],
      [-a.engX, -a.yG + .5 + .12 * (a.engX - tr - 1.9), -.04 * a.len, 'motor'], [a.engX, -a.yG + .5 + .12 * (a.engX - tr - 1.9), -.04 * a.len, 'motor'],
      [0, -a.fh / 2, -.36 * a.len, 'burun'], [0, -a.fh / 2, .16 * a.len, 'gövde']];
    const ns = a.zM / (a.zM - a.zN), W = .78 * a.mtow * G0; // static nose load share
    k.gear = [{ x: 0, z: a.zN, k: W * ns / (k.c0 * .8), c0: k.c0 * .8, m: .78 * a.mtow * ns }, { x: -tr, z: a.zM, k: W * (1 - ns) / 2 / k.c0, c0: k.c0, m: .78 * a.mtow * (1 - ns) / 2 }, { x: tr, z: a.zM, k: W * (1 - ns) / 2 / k.c0, c0: k.c0, m: .78 * a.mtow * (1 - ns) / 2 }];
  }

  const tab = (t, f) => { const i = min(t.length - 2, max(0, f | 0)); return t[i] + (t[i + 1] - t[i]) * clamp(f - i, 0, 1); };
  const lp = (v, t, dt, tau) => v + (t - v) * (1 - exp(-dt / tau));

  /** private state, created on demand */
  function fcs(s) {
    return s.fcs || (s.fcs = { fi: s.ctl.flap, ele: 0, ail: 0, rud: 0, at: .05, gref: 0, pref: 0, act: 0, gdot: 0, thref: 0, vtrim: 0, ltrim: s.ctl.trim, gu: 0, gv: 0, gw: 0, gp: 0,
      Mg: 0, Lg: 0, epot: 0, ab: 0, abOn: 0, wasFast: 0, air: 0, gnd: 9, n: 0, hg: 0, ld: 1, hdot: 0, cp: [0, 0, 0], drop: 1, over: 0, sPrev: 0, crash: 0, lock: 0, rough: 0, na: 5, la: .7, drag: 0, sy: 0, calls: {}, raPrev: 0, lastTd: 0, cmd: { t: -9, on: 0, m: 'gam', gam: 0, gdot: 0, th: 0, q: 0, nzl: .3, k: 1.2, rol: 0, bet: 0, pmax: 0 } });
  }

  // ------------------------------------------------------------------ atmosphere helpers
  const mach2cas = (M, p) => { const qc = p * (pow(1 + .2 * M * M, 3.5) - 1); return A0 * sqrt(5 * (pow(qc / P0 + 1, 2 / 7) - 1)) / KT; };
  const cas2mach = (kt, p) => { const c = kt * KT / A0, qc = P0 * (pow(1 + .2 * c * c, 3.5) - 1); return sqrt(5 * (pow(qc / p + 1, 2 / 7) - 1)); };
  const E = {}, B = {}; // scratch: environment, aero

  // ------------------------------------------------------------------ aerodynamics
  /** coefficients into B. al, be in rad; fi = fractional flap index; h = wheel height (m) */
  function aero(s, k, al, be, M, fi, gear, sp, h) {
    const a = s.ac, pg = 1 / sqrt(1 - .55 * min(.88, M) ** 2), sl = k.a * pg;
    const hb = (h + a.yG + 1) / a.span, ge = 1 - 1 / (1 + (11 * hb) ** 2) * .9; // 1 = free air, → .1 on the ground
    const c0 = tab(k.cl0, fi), cm = tab(k.clm, fi) * (1 - .32 * sstep(.45, .92, M));
    const as = (cm - c0) / sl + .028;       // stall angle (the curve is rounded, so its peak ≈ cm)
    const sg = 1 / (1 + exp(clamp(-(al - as) / .022, -40, 40))), sn = 1 / (1 + exp(clamp((al + as + .06 - c0 / sl * 0) / .03, -40, 40)));
    const lin = (c0 + sl * al) * (1 + .07 * (1 - ge)), fp = 1.05 * sin(2 * al) + .12 * sign(al);
    let cl = lin * (1 - sg) * (1 - sn) + fp * min(1, sg + sn);
    B.stall = sg; B.as = as; B.sl = sl * (1 - sg);
    cl -= sp * (.30 + .30 * c0) * (1 - sg);                    // spoilers dump lift
    const w = max(0, M - (k.mdd - .107 - .06 * (abs(cl) - .5) * (fi < .5 ? 1 : 0)));
    B.cl = cl;
    B.cd = k.cd0 + tab(k.cdf, fi) + k.cgear * gear * (1 - .25 * min(1, fi / 4)) + k.ki * cl * cl * ge + 20 * w ** 4 + sp * .055 + sg * .22 * min(1, abs(al) * 4) + (1 - cos(2 * al)) * .55 * max(sg, sn) + .35 * be * be;
    B.cmr = .085 + tab(k.cmf, fi) + k.cma * al * (1 + .35 * sstep(.75, .9, M)) - .16 * sg + .05 * sp - .022 * (1 - ge) - .03 * max(0, M - k.mdd) * 10;
    B.as = as;
  }

  // ------------------------------------------------------------------ engines
  /** thrust available at TOGA (N, one engine) */
  const lapse = (M, sg) => pow(sg, .8) * (1 - .8 * M + .42 * M * M);
  const nExp = sg => 2.35 + 1.38 * (1 - min(1, sg));
  function idleN1(s, k, sg) { return k.n1i * (1 + (s.gnd ? 0 : .32 + (s.ctl.flap > 0 ? .18 : 0)) + .95 * max(0, 1 - sg)); }
  /** net thrust in N of one engine at n1 % */
  function thrustAt(s, k, n1, M, sg) { const f = pow(clamp(n1 / k.n1t, 0, 1.1), nExp(sg)); return s.ac.thr * 1000 * (lapse(M, sg) * f - .045 * M * sg * (1 - f)); }
  /** thrust lever (0..1) that gives T newtons per engine in the present conditions */
  function thrFor(T, s = S) {
    const k = K[s.type], sg = E.sig || 1, M = s.mach, t0 = s.ac.thr * 1000, ram = .045 * M * sg;
    const f = clamp((T / t0 + ram) / (lapse(M, sg) + ram), 0, 1), n = k.n1t * pow(f, 1 / nExp(sg)), ni = idleN1(s, k, sg);
    return clamp((n - ni) / (k.n1t - ni), 0, 1);
  }
  /** lever position for maximum climb thrust */
  const thrClb = (s = S) => { const k = K[s.type]; return lerp(k.clbLo, .93, sstep(8000, 31000, s.alt)); };

  function engines(s, k, dt) {
    const sg = E.sig, M = B.M, idle = idleN1(s, k, sg); let anyRun = 0;
    B.T = 0; B.Tn = 0; B.Tarr = B.Tarr || [0, 0, 0, 0];
    for (let i = 0; i < s.eng.length; i++) {
      const e = s.eng[i], lever = s.floor ? 1 : clamp(+s.ctl.thr[i] || 0, 0, 1);
      if (e.fail >= 1 || s.fuel <= 0 || !e.on) e.run = 0;
      const wind = clamp(k.n1i * M * 1.9, 0, 28);                 // windmilling
      // reverser doors
      const rv = s.gnd && s.ctl.rev > .05 && lever < .05 && e.run && !e.fail ? 1 : 0; e.rev = approach(e.rev, rv, dt / 1.6);
      if (e.run) {
        let tgt = idle + (k.n1t - idle) * lever;
        if (rv) tgt = e.rev > .9 ? lerp(idle, k.n1t * .80, clamp(s.ctl.rev, 0, 1) * sstep(12, 34, s.gs * KT) + .0) : idle; else if (e.rev > .1) tgt = idle;
        if (e.fire) tgt = min(tgt, idle + (k.n1t - idle) * .75);
        const r = e.n1 / k.n1t, up = (3.6 + 27 * max(0, r - .19)) * k.spool, dn = (5 + 14 * r) * k.spool;
        e.n1 += clamp((tgt - e.n1) * 1.7, -dn, up) * dt;
        e.n2 = lp(e.n2, 61 + 39 * pow(clamp((e.n1 - k.n1i) / (k.n1t - k.n1i), 0, 1.05), .62), dt, .5);
      } else if (e.on && !e.fail && s.fuel > 0) {                  // start: starter → light-up → idle, about 30 s
        const lit = e.n2 > 24; e.n2 += (lit ? 1.7 + 1.2 * sstep(40, 58, e.n2) : 2.1) * dt; e.n1 = lp(e.n1, max(wind, k.n1i * clamp((e.n2 - 14) / 46, 0, 1)), dt, .8);
        e.egt = lp(e.egt, lit ? 620 - 6 * abs(e.n2 - 42) : 40, dt, 2.2); e.ff = lit ? k.ffi * .8 : 0;
        if (e.n2 >= 60) { e.run = 1; }
      } else {
        const seized = e.fail > 1; e.n1 = lp(e.n1, seized ? 0 : wind, dt, seized ? 1.2 : 4); e.n2 = lp(e.n2, seized ? 0 : wind * .7, dt, 5); e.ff = 0; e.egt = lp(e.egt, E.T - 273 + (e.fire ? 700 : 0), dt, e.fire ? 8 : 45);
      }
      let T;
      if (e.run) {
        anyRun = 1; T = thrustAt(s, k, e.n1, M, sg);
        const f = pow(clamp(e.n1 / k.n1t, 0, 1.1), nExp(sg)), gross = s.ac.thr * lapse(M, sg) * f;
        e.ff = lp(e.ff, 3.6 * k.sfc * (1 + .98 * M) * sqrt(E.T / 288.15) * gross + k.ffi * .72 * pow(sg, .75), dt, .4);
        e.egt = lp(e.egt, (k.egt - 470) * pow(clamp(e.n1 / k.n1t, 0, 1.1), 2.2) + 440 + (e.fire ? 180 : 0) - 60 * (1 - sg) + e.n1 * 0, dt, 1.6);
        if (e.fail > 0) T *= 1 - e.fail;
        if (e.rev > 0) T *= e.rev < .6 ? 1 - e.rev : -(e.rev - .6) / .4 * .42 * sstep(3, 28, B.V);
      } else T = -B.qb * s.ac.thr * .0065;                          // windmilling drag
      s.fuel = max(0, s.fuel - e.ff / 3600 * dt); B.Tarr[i] = T; B.T += T; B.Tn += s.ac.engX * (i < s.eng.length / 2 ? 1 : -1) * T; e.thr = T;
    }
    s.elec = anyRun || s.apu ? 1 : s.gnd ? 1 : .3; s.hyd = anyRun || s.apu || s.gnd ? 1 : .55;
  }

  // ------------------------------------------------------------------ control laws → normalised surfaces
  // Three sources, one inner loop: AP/PILOT command (fcs.cmd, fresh), fly-by-wire / assist law, direct stick.
  function control(s, k, f, dt, A) {
    const c = s.ctl, a = s.ac, qS = max(120, B.qb) * a.S, V = max(30, B.V), Vg = max(30, hypot(s.vx, s.vy, s.vz)), g = G0;
    const C = f.cmd, ap = C.on && s.t - C.t < .3 && !s.crash, as = clamp(level(), 0, 1), law = a.fbw ? 1 : as;
    const air = !s.gnd, ph = A.roll, th = A.pitch, ga = asin(clamp(s.vy / Vg, -1, 1));
    const ail = clamp(+c.ail || 0, -1, 1), ele = clamp(+c.ele || 0, -1, 1), ped = clamp(+c.rud || 0, -1, 1);
    const cph = max(.45, cos(ph)), nReq = cos(ga) / cph;
    f.na = max(.8, qS * B.sl / (s.mass * g)); f.la = clamp(f.na * g / Vg, .25, 2.5);
    if (air) f.at = lp(f.at, clamp((th - ga) - (s.nz - nReq) / f.na * cph, -.1, .3), dt, ap && C.k > 1.5 ? .35 : .8); else f.at = clamp((1.0 / f.na) * 1 - .02, .02, .16);
    const eff = clamp(1 - .35 * sstep(.8, .95, B.M), .5, 1) * (s.hyd < 1 ? .6 : 1);
    const qf = min(1, 3300 / max(1, B.qb)), feel = min(1, qf * 1.0), aF = min(1, 5400 / max(1, B.qb)), rF = min(1, 4300 / max(1, B.qb));

    // --- pitch
    let thd = 0, useLaw = law, fl = 0, flG = 0; const LR = as > .5 && !ap ? landRel(s, f) : null;
    if (ap) {
      if (C.m === 'q') thd = C.q; else if (C.m === 'th') thd = clamp(1.3 * (C.th - th), -C.nzl * g / V - .012, C.nzl * g / V + .012);
      else { const gt = C.gam + C.gdot / f.la + f.at; thd = clamp(C.k * (gt - th), -C.nzl * g / V * 1.7, C.nzl * g / V * 1.7) + C.gdot; }
      useLaw = 1; f.gref = ga; f.pref = ph; f.act = 0; f.thref = th; f.vtrim = s.ias;
    } else if (!air) {                                              // ground: rate demand while rotating, gentle nose lowering
      const lo = s.wow[0] ? 0 : -.026, tl = (as > .5 && s.ias < vsKt(s, f.fi) * 1.05 ? 3 : k.tail - 1.6) * D2R; thd = ele > .04 ? min(ele * .072, 1.2 * (tl - th)) : ele < -.04 ? ele * .06 : (f.gnd < 2.5 && f.wasFast < 1 && s.wow[0] ? 0 : lo);
      if (s.wow[0] && ele < .04) useLaw = 0;                         // nose wheel down: nothing to do
      f.gref = ga; f.thref = th; f.pref = ph;
    } else {
      const e = sign(ele) * pow(abs(ele), 1.25), nu = lerp(a.fbw ? 1.15 : 1, .55, as), nd = lerp(a.fbw ? .85 : .8, .45, as);
      let rate = e * (e > 0 ? nu : nd) * g / V * (s.ias < 170 ? 1.0 : 1);
      if (LR && s.ra < 300 && LR.d < 6000 && s.gearPos > .5 && max(...c.thr) < .7) rate *= .6; // calmer nose close to the ground
      if (abs(e) > .015) { f.gref += rate * dt; f.gref = clamp(f.gref, ga - .06, ga + .06); f.act = 1; }
      else { if (f.act) { f.gref = ga + clamp(f.gref - ga, -.02, .02); f.act = 0; } f.gref = clamp(f.gref, ga - .09, ga + .09); }
      if (s.type === 'b77w' && as < .5) { const dt_ = c.trim - f.ltrim; f.vtrim = f.vtrim ? f.vtrim - dt_ * 160 : s.ias; f.gref += clamp((s.ias - f.vtrim) * .00011, -.004, .004) * dt; }
      f.gref = clamp(f.gref, -.28, .45);
      const raF = s.ra;
      if (LR && abs(e) < .02 && LR.d > 250 && LR.d < 14000 && s.gearPos > .5 && raF > 60) { const w = 2 * as - 1, gT = -tan(3 * D2R) * LR.va / Vg - clamp(LR.e * .1, -2.2, 2.2) / Vg; if (abs(LR.e) < 25 + LR.d * .012) f.gref += clamp(gT - f.gref, -.004, .004) * w * dt * 1.5; } // gentle pull towards the glide path
      if (LR && raF < 400 && LR.d < 3500 && LR.d > -LR.r.len * .6 && abs(LR.y) < 60 && s.gearPos > .5 && max(...c.thr) < .7) { const w = 2 * as - 1, b = lerp(.035, .02, w), gT = -tan(3 * D2R) * LR.va / Vg - clamp(LR.e * .1, -1, 1.5) / Vg; const lo = gT - b, hi = raF < 250 ? min(max(gT, ga) + lerp(.09, .03, w), raF < 150 ? lerp(.03, .004, w) : .05) : 9; if ((f.gref < lo + .002 && rate < 0) || (f.gref > hi - .002 && rate > 0)) rate = 0; f.gref = clamp(f.gref, lo, hi); } // no dive and no balloon close to the ground
      if (as > .4 && raF < 70 && (s.vs < 0 || f.fl) && (ele > -.3 || as > .7) && s.gearPos > .5 && max(...c.thr) < .6) { // beginner's flare help: softens the sink, does not remove it, and damps over-controlling
        const h = max(0, raF * FT), v0 = lerp(2.3, 1.05, (as - .4) / .6), vsm = -(max(0, h + s.vy * .4) / 3 + v0); if ((vsm > s.vy - .15 || f.fl || (as > .9 && h < 11 && c.thr[0] < .35)) && h < 16) { fl = f.fl = 1; const top = -.5 - .2 * max(0, h - .6) + (1 - as) * 3; f.gref = clamp(f.gref, vsm / Vg, max(vsm + .1, top) / Vg); flG = clamp(h > .3 ? -s.vy / 3 / Vg : 0, 0, .03); } } else f.fl = 0;
      if (a.fbw && raF < 50 && as < .5) f.gref -= .0022 * dt * (ele < .05 ? 1 : 0); // Airbus-like flare mode: nose wants to go down
      const gdot = (abs(e) > .015 && !(fl && as > .7) ? rate : 0) + flG; thd = clamp((fl ? 2 : 1.25) * (f.gref + gdot / f.la + f.at - th) + gdot, -.16, .16);
      // attitude protections
      const vs1 = vsKt(s, f.fi), tm = clamp(4 + (s.ias / vs1 - 1.1) * 55, 4, lerp(27, 17, as)) * D2R; const te = as > .4 && raF < 60 && s.vs < 0 && s.gearPos > .5 ? min(tm, (k.tail - 2.8) * D2R) : tm; if (th > te) thd = min(thd, 1.0 * (te - th)); // pitch ceiling falls with speed; near the ground it keeps the tail clear
      if (th < -13 * D2R) thd = max(thd, 1.0 * (-13 * D2R - th));
      // overspeed protection
      const vm = FDM.vmoNow(s); if (s.ias > vm + 4) thd = max(thd, clamp((s.ias - vm - 4) * .0012, 0, .02) + (ele < 0 ? 0 : thd));
    }
    if (useLaw > 0 && air) { // alpha and load-factor protection, expressed as limits on the attitude rate
      const vq = clamp((s.ias / vsKt(s, f.fi) - 1.06) / .1, 0, 1), am = B.as - lerp(.095, .052, ap ? 1 : vq), nM = s.ctl.flap ? 1.9 : 2.4, gd = g / Vg * (s.nz * cos(ph) - cos(ga)), amax = min(am, B.al + (nM - s.nz) / f.na), amin = B.al - (s.nz + (s.ctl.flap ? 0 : .8)) / f.na;
      thd = clamp(thd, max(-.3, 1.6 * (amin - B.al) + gd), max(-.12, 1.6 * (amax - B.al) + gd)); s.aprot = B.al > am - .02 ? 1 : 0;
    } else s.aprot = 0;
    const cth = max(.2, cos(th)), psd = air ? g * tan(clamp(ph, -1.1, 1.1)) / Vg : 0, qd = thd * cos(ph) + psd * cth * sin(ph);
    const Iy = B.Iy, qSc = qS * k.mac, cmL = (Iy * clamp(3.6 * (qd - s.wq), -.5, .5) + (B.Ix - B.Iz) * s.wp * s.wr - f.Mg - B.Mth) / qSc - B.cmr - k.cmt * c.trim * eff - k.cmq * s.wq * k.mac / (2 * V);
    const eL = clamp(cmL / (k.cme * eff), -1, 1), eD = clamp(sign(ele) * pow(abs(ele), 1.3) * feel, -1, 1);
    const eT = useLaw >= 1 ? eL : lerp(eD, eL, useLaw);
    // auto trim (law, assist, AP) – offloads the elevator slowly
    if (air && (ap || law > .3)) { c.trim = clamp(c.trim + clamp(f.ele * k.cme / k.cmt * .9, -.09, .09) * dt * (s.ra < 50 && !ap ? 0 : 1), -1, 1); }
    f.ltrim = c.trim;

    // --- roll
    const pmax = k.prate * D2R; let pd, rl = law;
    if (ap) { pd = clamp(1.15 * (C.rol - ph), -(C.pmax || .12), C.pmax || .12); rl = 1; }
    else if (!air) { pd = clamp(ail * pmax * .7 - .9 * ph, -.15, .15); }
    else {
      const r = lerp(pmax, .62 * pmax, as), bl = lerp(33, 30, as) * D2R, bm = lerp(a.fbw ? 66 : 60, 38, as) * D2R;
      if (abs(ail) > .03) { f.pref = clamp(f.pref + ail * r * dt * (LR && as > .9 && s.ra < 70 && LR.d < 400 ? .4 : 1), ph - .22, ph + .22); f.trk = undefined; } else { f.pref = clamp(f.pref, ph - .2, ph + .2); const over = abs(f.pref) - bl; if (over > 0) f.pref -= sign(f.pref) * min(over, .09 * dt); else if (as > .3 && (abs(f.pref) < 5 * D2R || f.trk !== undefined)) { // wings level: hold the ground track, and near a runway slide gently onto its centreline
          let tk = 0; if (as > .5 && Vg > 50) { if (f.trk === undefined && abs(ph) < 2.5 * D2R) f.trk = s.trk; if (f.trk !== undefined) { if (LR && LR.d < 14000 && LR.d > -LR.r.len && abs(wrap180(s.trk - LR.hdg)) < 14 && abs(LR.y) < 60 + max(0, LR.d) * .05) f.trk = LR.hdg - clamp(LR.y * .07, -5, 5); tk = clamp(wrap180(f.trk - s.trk) * 1.1, -7, 7) * D2R - f.sy * (s.ra < 60 ? 1 : 0); } } f.pref = approach(f.pref, tk, .06 * dt); } }
      const lw = LR && as > .9 && s.ra < 70 && s.vs < 200 && LR.d < 400 && LR.d > -LR.r.len && abs(LR.y) < 70; if (lw) f.pref = approach(f.pref, clamp(-(LR.y * .55 + LR.vy * 2.2), -6.5, 6.5) * D2R, .14 * dt); // over the runway: lean gently back to the centreline
      f.pref = clamp(f.pref, -bm, bm); pd = clamp((abs(ail) > .03 ? ail * r * (lw ? .4 : 1) : 0) + 1.3 * (f.pref - ph), -r * 1.3, r * 1.3);
      if (abs(ph) > bm) pd = clamp(1.2 * (sign(ph) * bm - ph), -.2, .2);
    }
    const qSb = qS * a.span, aeff = k.cla * aF * eff;
    const aL = clamp(((B.Ix * clamp(3 * (pd - s.wp), -.7, .7) + (B.Iz - B.Iy) * s.wq * s.wr - (air ? 0 : clamp(f.Lg, -.3 * aeff * qSb, .3 * aeff * qSb))) / qSb - B.clr) / aeff, -1, 1);
    const aD = clamp(ail, -1, 1); const aT = rl >= 1 ? aL : lerp(aD, aL, rl);

    // --- yaw
    const rco = g / Vg * sin(ph) * cth + s.wp * sin(B.al) + B.cy * qS / (s.mass * Vg); let rT;
    const neff = k.cnr * eff;
    if (air) {
      const full = ap ? 1 : as, dcr = LR && s.ra < 38 && s.vs < 0 && LR.d < 300 && abs(wrap180(s.hdg - LR.hdg)) < 20 ? clamp((B.be + wrap180(s.hdg - LR.hdg) * D2R) * .75, -.2, .2) : 0, bt = ap ? C.bet : (f.dc = lp(f.dc || 0, dcr, dt, .7)) - ped * 9 * D2R * (1 - .5 * min(1, B.qb / 12000)), rd = rco + 1.0 * (B.be - bt);
      const rL = clamp(((B.Iz * clamp(2.2 * (rd - s.wr), -.3, .3) - B.Tn) / qSb - B.cnr0) / neff, -rF, rF);
      const yd = clamp(1.8 * (rco - s.wr) * min(3, V / 60), -.3, .3) * rF, rD = clamp(ped * rF + yd, -1, 1);
      rT = lerp(rD, rL, full);
    } else rT = clamp(ped + (LR && s.gs > 25 && abs(ped) < .05 && abs(LR.y) < LR.r.w && abs(wrap180(s.hdg - LR.hdg)) < 15 ? f.gr = clamp((wrap180(LR.hdg - clamp(LR.y * 21 / max(30, Vg), -5, 5) - s.hdg) - LR.vy / Vg * R2D * .3) * .15 - s.wr * 2 - B.Tn / max(1e5, qS * a.span * k.cnr) * .8, -1, 1) : 0) + clamp(-s.wr * 1.5, -.2, .2) * (ap || as > .5 ? 1 : 0), -1, 1);

    // --- actuators
    const ra = 2.4 * dt * (s.hyd < 1 ? .5 : 1); f.ele = approach(f.ele, eT, ra); f.ail = approach(f.ail, aT, ra * 1.3); f.rud = approach(f.rud, rT, ra);
    B.cm = B.cmr + k.cmt * c.trim * eff + k.cmq * s.wq * k.mac / (2 * V) + k.cme * eff * f.ele;
    B.croll = B.clr + aeff * f.ail + .012 * f.rud * neff / k.cnr;
    B.cn = B.cnr0 + neff * f.rud - .10 * aeff * f.ail * B.cl;        // adverse yaw
    B.cyT = B.cy - .13 * f.rud;
    const u = s.surf; u.ele = f.ele; u.stab = c.trim; u.rud = f.rud; u.ailR = f.ail; u.ailL = -f.ail;
  }

  /** runway ahead for the beginner's landing help: {r, hdg, d before threshold, y right of centreline, e above glide path, va, vy} */
  const LRo = {};
  function landRel(s, f) {
    if (!FDM.landHelp || typeof APTS === 'undefined') return null;
    if (f.n % 40 === 0 || f.LR === undefined) { f.LR = null; const a = s.ra < 3500 ? GEO.near(s.x, s.z, 20000) : null; if (a) { let bs = 1e9; for (const r of a.rwys) { const dh = abs(wrap180((s.gs > 20 ? s.trk : s.hdg) - r.hdg)); if (dh > 35) continue; const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, y = abs(-(s.x - r.x) * uz + (s.z - r.z) * ux), al = (s.x - r.x) * ux + (s.z - r.z) * uz; if (al < r.len && y + dh * 20 < bs) { bs = y + dh * 20; f.LR = { id: a.icao, r, ux, uz, a, hdg: wrap360(atan2(ux, -uz) * R2D) }; } } } }
    const g = f.LR; if (!g) return null; const o = LRo, dx = s.x - g.r.x, dz = s.z - g.r.z, al = dx * g.ux + dz * g.uz; o.r = g.r; o.hdg = g.hdg; o.d = -al; o.y = -dx * g.uz + dz * g.ux; o.va = s.vx * g.ux + s.vz * g.uz; o.vy = -s.vx * g.uz + s.vz * g.ux; o.e = s.y - s.ac.yG - GEO.plane(g.a, g.r.x + g.ux * 290, g.r.z + g.uz * 290) - (290 - al) * .0524; return o;
  }

  // ------------------------------------------------------------------ friction
  const tyre = x => { x = clamp(x, -3, 3); const a = abs(x); return sign(x) * (a < 1 ? a * (1.5 - .5 * a * a) : max(.82, 1 - .09 * (a - 1))); };
  const SURF = { rwy: [1, .010], twy: [1, .010], apron: [1, .010], grass: [.62, .055], land: [.55, .07], water: [.2, .3] };

  // scratch matrix body(x right, y up, z back) → world
  const m = new Float64Array(9);
  function mat(q) { const { x, y, z, w } = q; m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - w * z); m[2] = 2 * (x * z + w * y); m[3] = 2 * (x * y + w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - w * x); m[6] = 2 * (x * z - w * y); m[7] = 2 * (y * z + w * x); m[8] = 1 - 2 * (x * x + y * y); }
  function setQ(s, pit, rol, hdg) { // degrees
    const a = -hdg * D2R / 2, b = pit * D2R / 2, c = -rol * D2R / 2; // YXZ order
    const cy = cos(a), sy = sin(a), cx = cos(b), sx = sin(b), cz = cos(c), sz = sin(c), q = s.q;
    q.x = cy * sx * cz + sy * cx * sz; q.y = sy * cx * cz - cy * sx * sz; q.z = cy * cx * sz - sy * sx * cz; q.w = cy * cx * cz + sy * sx * sz;
  }

  /** help level 0..1 of the player's flight: 'yardim' 1, 'orta' .76, 'gercek' 0. FDM.assist = number overrides it, null returns to automatic */
  const LEVEL = { tam: 1, kolay: 1, yardim: 1, orta: .76, normal: .76, gercek: 0, zor: 0 }; let assist = null;
  const level = () => { if (assist !== null) return assist; const F = typeof FLT !== 'undefined' && FLT; return F ? LEVEL[F.assist] ?? 0 : 0; };

  const EV = { emit(n, d) { if (typeof BUS !== 'undefined') BUS.emit(n, d); } };
  function warn(s, k, on) { on = on ? 1 : 0; if ((s.warn[k] || 0) !== on) { if (on) s.warn[k] = 1; else delete s.warn[k]; EV.emit('warn', { k, on: !!on }); } }
  function crash(s, why) {
    if (s.crash || FDM.noCrash) return; s.crash = { neden: why, hiz: Math.round(s.gs || hypot(s.vx, s.vz) / KT), vs: Math.round(s.vy / FT * 60) };
    EV.emit('crash', s.crash);
  }

  const FR = { x: 0, y: 0, z: 0 }; // world force accumulator
  let MF = 0, ML = 0, MN = 0;
  /** apply a world force at a body point (std axes rx fwd, ry right, rz down); accumulates body moments */
  function push(fx, fy, fz, rx, ry, rz) {
    FR.x += fx; FR.y += fy; FR.z += fz;
    const bx = m[0] * fx + m[3] * fy + m[6] * fz, by = m[1] * fx + m[4] * fy + m[7] * fz, bz = m[2] * fx + m[5] * fy + m[8] * fz;
    const X = -bz, Y = bx, Z = -by; ML += ry * Z - rz * Y; MF += rz * X - rx * Z; MN += rx * Y - ry * X;
  }

  // ------------------------------------------------------------------ one step
  function step(dt) {
    const s = S; if (!(dt > 0)) return; if (dt > .0251) { const n = Math.ceil(dt / .02); for (let i = 0; i < n; i++) step(dt / n); return; }
    const k = K[s.type], a = s.ac, f = fcs(s), c = s.ctl;
    s.t += dt; f.n++;
    if (s.crash) { wreck(s, k, f, dt); return; }
    // remember a good state for the NaN guard
    if (f.n % 25 === 1) f.ok = [s.x, s.y, s.z, s.vx, s.vy, s.vz, s.q.x, s.q.y, s.q.z, s.q.w, s.wp, s.wq, s.wr];
    for (const n of ['ail', 'ele', 'rud', 'brk', 'spd', 'rev', 'steer', 'trim', 'flap']) if (!(c[n] === +c[n] && isFinite(c[n]))) c[n] = 0;

    // --- slow systems
    const fT = clamp(Math.round(c.flap), 0, a.flaps.length - 1), jam = 0;
    f.fi = approach(f.fi, fT, dt * (f.fi < 1 ? .28 : .22)); s.flapIdx = f.fi; s.flapDeg = tab(a.flaps, f.fi); s.flapPos = s.flapDeg / a.flaps[a.flaps.length - 1]; s.slatPos = clamp(f.fi, 0, 1);
    const gT = c.gear ? 1 : (s.gnd ? s.gearPos : 0); if (gT !== s.gearPos && s.gearTgt !== gT) { EV.emit('gear', gT ? 'down' : 'up'); } s.gearTgt = gT; s.gearPos = approach(s.gearPos, gT, dt / (gT ? 11 : 9));
    if (fT !== f.fSel) { if (f.fSel !== undefined) EV.emit('flap', fT); f.fSel = fT; }
    // ground spoilers: armed, both mains down, levers closed
    const idleLev = max(...c.thr) < .12;
    if (s.gnd && c.arm && idleLev && ((f.landed && s.gs > 50 && ((s.wow[1] && s.wow[2]) || f.gnd > .3)) || f.rto)) c.spd = 1;
    if (s.gnd && max(...c.thr) > .35 && c.spd > 0) c.spd = 0;
    s.spoil = approach(s.spoil, s.gnd ? c.spd : c.spd * .62 * (f.fi > 5 ? .5 : 1), dt / 1.1);
    s.mass = s.zfw + s.fuel;

    // --- air data
    mat(s.q); WX.at(s.y, E); E.sig = E.rho / RHO0;
    if (f.n % 4 === 1 || s.ra < 200) f.hg = GEO.h(s.x, s.z);
    const hw = s.y - f.hg - a.yG, low = clamp(hw / 45, .12, 1), tk = WX.k || WX.turb || 0, tt = WX._n + s.t * 0;
    f.gu = lp(f.gu, WX.gx, dt, .25); f.gv = lp(f.gv, WX.gz, dt, .25); f.gw = lp(f.gw, WX.gy * low, dt, .22);
    const rg = tk * (sin(tt * 1.13 + 2) + .8 * sin(tt * 2.57) + .5 * sin(tt * 4.9 + 1)) * .035 * min(1, 36 / a.span) * clamp(hw / 15, .1, 1); f.gp = lp(f.gp, rg, dt, .2);
    const ax = s.vx - E.wx - f.gu, ay = s.vy - f.gw, az = s.vz - E.wz - f.gv;
    const v = m[0] * ax + m[3] * ay + m[6] * az, up = m[1] * ax + m[4] * ay + m[7] * az, bk = m[2] * ax + m[5] * ay + m[8] * az, u = -bk, w = -up;
    const V = sqrt(u * u + v * v + w * w); B.V = V; B.al = V < 1 ? 0 : atan2(w, max(abs(u), .5) * (u < 0 ? -1 : 1)); if (abs(B.al) > 1.5 && V < 25) B.al = 0;
    B.be = V < 1 ? 0 : asin(clamp(v / V, -1, 1)); if (V < 8) B.be *= V / 8; B.qb = .5 * E.rho * V * V; B.M = V / E.a;
    s.mach = B.M; s.ias = mach2cas(B.M, E.p) * (u < 0 ? 0 : 1);
    const mm = s.mass; B.Ix = mm * k.kx * k.kx; B.Iy = mm * k.ky * k.ky; B.Iz = mm * k.kz * k.kz;
    const A = B.att = B.att || {}; A.pitch = asin(clamp(-m[5], -1, 1)); A.roll = atan2(-m[3], m[4]);

    aero(s, k, B.al, B.be, B.M, f.fi, s.gearPos, s.spoil, max(0, hw));
    const bx = clamp(B.be, -.45, .45), b2 = a.span / (2 * max(30, V)), qS = B.qb * a.S;
    B.cy = k.cyb * bx; B.clr = (k.clb - .03 * B.cl) * bx - (.46 * (1 - .75 * B.stall)) * (s.wp - f.gp) * b2 + (.05 + .13 * B.cl) * s.wr * b2;
    B.cnr0 = k.cnb * bx - .27 * s.wr * b2 - (.02 + .03 * B.cl) * s.wp * b2;
    if (B.stall > .15) { // wing drop, sign re-rolled at every stall entry
      if (f.sPrev <= .15) f.drop = ((f.n * 7919 + ((s.x * 13) | 0)) & 1) ? 1 : -1; B.clr += f.drop * .011 * B.stall * (1 + .6 * sin(s.t * 2.3)); B.cmr += .012 * B.stall * sin(s.t * 21); }
    f.sPrev = B.stall; s.stall = B.stall;
    engines(s, k, dt); B.Mth = B.T * -a.engY * .55;
    control(s, k, f, dt, A);

    // --- forces, body frame (forward, right, up) → world
    const L = B.cl * qS, D = B.cd * qS, ca = cos(B.al), sa = sin(B.al), Fr = B.cyT * qS, Fu = L * ca + D * sa, Ff = L * sa - D * ca + B.T;
    f.epot = lp(f.epot, clamp((B.T * ca - D) / (mm * G0), -.6, .6), dt, .7); f.drag = lp(f.drag, D, dt, .8); f.sy = lp(f.sy, Fr / (mm * G0), dt, .3);
    FR.x = m[0] * Fr + m[1] * Fu - m[2] * Ff; FR.y = m[3] * Fr + m[4] * Fu - m[5] * Ff - mm * G0; FR.z = m[6] * Fr + m[7] * Fu - m[8] * Ff;
    ML = B.croll * qS * a.span; MF = B.cm * qS * k.mac + B.Mth; MN = B.cn * qS * a.span + B.Tn; const MF0 = MF, ML0 = ML;
    const anx = Ff / (mm * G0), any = Fr / (mm * G0), anz = Fu / (mm * G0); let gx = FR.x, gy = FR.y, gz = FR.z;

    // --- ground contact
    const wasG = s.gnd; let Nsum = 0, Nm = 0; s.wow[0] = s.wow[1] = s.wow[2] = 0; f.rough = lp(f.rough, 0, dt, .3);
    if (hw < 8 + abs(sin(A.roll)) * a.span / 2) contact(s, k, f, dt, A, FR);
    else { f.cp[0] = f.cp[1] = f.cp[2] = 0; s.comp[0] = s.comp[1] = s.comp[2] = 0; f.lock = 0; f.belly = 0; }
    f.Mg = lp(f.Mg, MF - MF0, dt, .04); f.Lg = ML - ML0;
    // alpha floor: protected aircraft (and the beginner's assist) add full thrust when much too slow
    if (!s.gnd && s.ra > 100 && (a.fbw || level() > .5) && s.eng.some(e => e.run)) { const vf = vsKt(s, f.fi); if (!s.floor && (s.ias < vf * 1.07 || B.al > B.as - .06)) { s.floor = 1; EV.emit('note', { txt: 'Hız çok düştü: uçak kendisi tam güç verdi. Burnu indir.', k: 'uyari' }); } else if (s.floor && s.ias > vf * 1.2) s.floor = 0; } else s.floor = 0;
    const tnx = FR.x - gx, tny = FR.y - gy, tnz = FR.z - gz;       // contact force only
    // load factors (specific force in body axes)
    const cr = (m[0] * tnx + m[3] * tny + m[6] * tnz) / (mm * G0), cu = (m[1] * tnx + m[4] * tny + m[7] * tnz) / (mm * G0), cb = (m[2] * tnx + m[5] * tny + m[8] * tnz) / (mm * G0);
    s.nx = anx - cb; s.ny = any + cr; s.nz = lp(s.nz, anz + cu, dt, .06);

    // --- integrate (semi-implicit)
    if (f.lock) { s.vx = 0; s.vz = 0; FR.x = FR.z = 0; MN = 0; s.wr = 0; }
    const im = dt / mm; s.vx += FR.x * im; s.vy += FR.y * im; s.vz += FR.z * im;
    if (s.vx * s.vx + s.vz * s.vz + s.vy * s.vy > 160000) { const j = 400 / hypot(s.vx, s.vy, s.vz); s.vx *= j; s.vy *= j; s.vz *= j; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    const { wp, wq, wr } = s, { Ix, Iy, Iz } = B;
    s.wp = clamp(wp + (ML - (Iz - Iy) * wq * wr) / Ix * dt, -2, 2); s.wq = clamp(wq + (MF - (Ix - Iz) * wp * wr) / Iy * dt, -1.5, 1.5); s.wr = clamp(wr + (MN - (Iy - Ix) * wp * wq) / Iz * dt, -1.5, 1.5);
    // q' = ½ q ⊗ ω, ω(body x,y,z) = (pitch, −yaw, −roll)
    const q = s.q, ox = s.wq * dt / 2, oy = -s.wr * dt / 2, oz = -s.wp * dt / 2, { x, y, z, w: qw } = q;
    q.x += qw * ox + y * oz - z * oy; q.y += qw * oy + z * ox - x * oz; q.z += qw * oz + x * oy - y * ox; q.w += -x * ox - y * oy - z * oz;
    const ql = 1 / hypot(q.x, q.y, q.z, q.w); q.x *= ql; q.y *= ql; q.z *= ql; q.w *= ql;
    if (!isFinite(s.x + s.y + s.z + s.vx + s.vy + s.vz + q.w + s.wp + s.wq + s.wr)) { const o = f.ok; FDM.nan = (FDM.nan || 0) + 1; [s.x, s.y, s.z, s.vx, s.vy, s.vz, q.x, q.y, q.z, q.w] = o; s.wp = s.wq = s.wr = 0; f.ele = f.ail = f.rud = 0; s.nz = 1; s.fuel = isFinite(s.fuel) ? s.fuel : 1000; for (const e of s.eng) for (const n in e) if (typeof e[n] === 'number' && !isFinite(e[n])) e[n] = 0; }

    // --- ground / air logic
    s.gnd = !!(s.wow[1] || s.wow[2] || (s.wow[0] && s.ra < 3) || f.belly);
    if (s.gnd) { f.gnd += dt; if (f.gnd > 1.2) f.air = 0; } else { if (wasG) f.gnd = 0; f.air += dt; }
    if (!s.gnd && f.air > 1) f.gnd = 0;
    if (s.gs > 72 && s.gnd && max(...c.thr) > .5) f.wasFast = 1; if (s.gs < 30 || !s.gnd) f.wasFast = 0;
    f.rto = s.gnd && f.wasFast && idleLev ? 1 : 0;
    derive();
    monitors(s, k, f, dt, wasG);
  }

  /** oleo spring: soft at first touch, exact static load at c0 */
  const strut = (g, c) => g.k * c * (.2 + .8 * pow(c / g.c0, 1.5)), unstrut = (g, F) => { let c = g.c0; for (let i = 0; i < 9; i++) c = max(.02, c - (strut(g, c) - F) / (g.k * (.2 + 2 * pow(c / g.c0, 1.5)))); return c; };
  function contact(s, k, f, dt, A, F) {
    const a = s.ac, c = s.ctl, mm = s.mass, sh = sin(s.hdg * D2R), ch = cos(s.hdg * D2R); // forward (sh, −ch), right (ch, sh)
    if (f.n % 5 === 0 || !s.surfK) s.surfK = GEO.surface(s.x, s.z);
    const sf = SURF[s.surfK] || SURF.land, snow = WX.snow > .2, wet = WX.wet || WX.rain > .1; let muS = .75 * sf[0], muB = .46 * sf[0], muR = sf[1];
    if (snow) { muS *= .5; muB *= .42; muR += .008; } else if (wet) { muS *= .75; muB *= .68; } s.mu = muB / .46;
    const fx0 = F.x, fz0 = F.z, hs = hypot(s.vx, s.vz), W = mm * G0;
    // angular velocity in world axes: body (pitch, −yaw, −roll)
    const o1 = s.wq, o2 = -s.wr, o3 = -s.wp, wx = m[0] * o1 + m[1] * o2 + m[2] * o3, wy = m[3] * o1 + m[4] * o2 + m[5] * o3, wz = m[6] * o1 + m[7] * o2 + m[8] * o3;

    // braking: pedals, parking brake, autobrake, tug
    let br = clamp(c.brk, 0, 1); if (c.park) br = max(br, 1);
    const vf = s.vx * sh - s.vz * ch;                              // forward ground speed
    if (c.abrk > 0 && br < .25 && s.gnd) {
      const land = f.landed && max(...c.thr) < .12 && f.cp[1] > 0 && f.cp[2] > 0, rto = c.abrk >= 3 && f.rto;
      if ((land || rto) && vf > .5) f.abOn = 1; if (max(...c.thr) > .25) f.abOn = 0;
      if (f.abOn && vf > .3) { const tg = rto ? 4.4 : [0, 1.5, 2.3, 3.4][clamp(Math.round(c.abrk), 0, 3)]; f.ab = clamp(f.ab + (tg + f.acc) * .35 * dt * 1.6, 0, 1); br = max(br, f.ab); } else if (vf <= .3 && f.abOn) br = max(br, .5);
    } else { f.ab = max(0, f.ab - 2 * dt); if (br >= .25 && f.abOn && !c.park) { f.abOn = 0; c.abrk = 0; } }
    // nose wheel: tiller fades with speed so that no turn exceeds ~0.2 g and the tyre does not slide on snow; pedals steer a little
    const lb = a.zM - a.zN, gr = lerp(.6, 1, clamp((s.mu - .4) / .3, 0, 1)), dMax = min(72 * D2R * gr, Math.atan(lb * 2.0 * gr / max(1, vf * vf))), want = clamp(clamp(c.steer, -1, 1) * 72 * D2R + clamp(c.rud, -1, 1) * 7 * D2R, -max(dMax, .5 * D2R), max(dMax, .5 * D2R));
    f.stA = approach(f.stA || 0, want, .75 * dt);
    const down = s.gearPos > .97; let anyN = 0, Nt = 0, vmin = 9;
    for (let i = 0; i < 3; i++) {
      const g = k.gear[i], ly = -(a.yG + g.c0), px = m[0] * g.x + m[1] * ly + m[2] * g.z, py = m[3] * g.x + m[4] * ly + m[5] * g.z, pz = m[6] * g.x + m[7] * ly + m[8] * g.z;
      const X = s.x + px, Z = s.z + pz, h = GEO.h(X, Z); let cp = down ? (h - s.y - py) : -1;
      if (cp <= 0) { f.cp[i] = 0; s.comp[i] = 0; s.wow[i] = 0; continue; }
      const vx = s.vx + wy * pz - wz * py, vy = s.vy + wz * px - wx * pz, vz = s.vz + wx * py - wy * px;
      let cd = clamp((cp - f.cp[i]) / dt, -3, 7); if (f.cp[i] === 0) cd = clamp(-vy, 0, 7); f.cp[i] = cp;
      const st = g.c0 * 1.85, cr = 2 * sqrt(g.k * g.m); let N = strut(g, cp) + (cd > 0 ? .24 : .8 * min(1.15, .3 + .7 * cp / g.c0)) * cr * cd; if (cp > st) N += g.k * 5 * (cp - st);
      N = clamp(N, 0, 6.5 * g.m * G0 + (cp > st ? 3 * g.m * G0 : 0)); s.wow[i] = 1; s.comp[i] = clamp(cp / st, 0, 1); anyN++; Nt += N;
      if (cd > 0 && i && !f.touch) f.touch = -vy;
      const an = i ? 0 : f.stA, wf = s.hdg * D2R + an, sx = sin(wf), sz = -cos(wf), vl = vx * sx + vz * sz, vt = vx * -sz + vz * sx; // along / across the wheel
      // tyre: slip-angle side force and brake force inside a friction ellipse
      const fs = tyre(vt / (.16 * (abs(vl) + 1.9))), bk_ = i ? br * muB * (.9 + .1 * min(1, abs(vl) / 20)) : 0, rr = muR + (i && f.flat ? .06 : 0);
      let Fl = -(bk_ + rr) * clamp(vl / .35, -1, 1), Ft = -muS * fs; const e = hypot(Fl / muS, Ft / muS); if (e > 1) { Fl /= e; Ft /= e; }
      push((Fl * sx + Ft * -sz) * N, N, (Fl * sz + Ft * sx) * N, -g.z, g.x, -ly);
    }
    if (anyN) f.rough = max(f.rough, (sf === SURF.grass || sf === SURF.land ? .9 : .16) * min(1, hs / 50));
    // tug: velocity servo through the nose gear
    if (s.push && s.wow[0] && !c.park) { const tv = clamp(s.push, -1, 1) * 1.7, FF = clamp((tv - vf) * mm * 3 + mm * G0 * muR * sign(tv), -mm * 1.3, mm * 1.3) * min(1, abs(tv - vf) * 2 + .3), wf = s.hdg * D2R + f.stA; push(FF * sin(wf), 0, -FF * cos(wf), -a.zN, 0, a.yG); }
    // standing still: hold exactly (no creep, no jitter)
    const hold = (br * muB * .93 + muR * 1.25) * Nt, ext = hypot(fx0, fz0);
    f.lock = anyN === 3 && hs < .12 && abs(s.wr) < .02 && !s.push && ext < hold ? 1 : 0;
    // airframe touching the ground
    f.belly = 0;
    if (s.ra < 25) for (let j = 0; j < k.pts.length; j++) {
      const P = k.pts[j], px = m[0] * P[0] + m[1] * P[1] + m[2] * P[2], py = m[3] * P[0] + m[4] * P[1] + m[5] * P[2], pz = m[6] * P[0] + m[7] * P[1] + m[8] * P[2], X = s.x + px, Z = s.z + pz, d = GEO.h(X, Z) - s.y - py;
      if (d <= 0) continue;
      const vx = s.vx + wy * pz - wz * py, vy = s.vy + wz * px - wx * pz, vz = s.vz + wx * py - wy * px, kk = mm * G0 / .16, sk = GEO.surface(X, Z);
      const N = clamp(kk * d + .5 * 2 * sqrt(kk * mm * .5) * -vy, 0, mm * G0 * 3), sp = hypot(vx, vz), mu = (sk === 'rwy' || sk === 'twy' || sk === 'apron' ? .32 : .5) * min(1, sp / .5);
      push(sp > .01 ? -vx / sp * mu * N : 0, N, sp > .01 ? -vz / sp * mu * N : 0, -P[2], P[0], -P[1]);
      if (!down || P[3] === 'burun' || P[3] === 'gövde') f.belly = 1;
      f.rough = 1; hit(s, f, P[3], -vy, sp, sk, A);
    }
    if (s.surfK === 'water' && (anyN || f.belly) && !s.ditch) { // a calm, flat, slow ditching can be survived
      if (s.vs < -620 || s.gs > 172 || abs(s.rol) > 9 || s.pit < 0 || s.pit > 15) crash(s, 'Uçak suya çarptı.'); else s.ditch = { vs: Math.round(s.vs), gs: Math.round(s.gs) };
    }
    if (s.ditch && !s.crash && hs < 2) { const q = s.ditch; crash(s, 'Uçak suya indi, yüzüyor.'); if (s.crash) { s.crash.hiz = q.gs; s.crash.vs = q.vs; s.crash.su = 1; } } // the flight ends here; ops.js scores it as a ditching
    if (s.surfK === 'land' && anyN && s.gs > 75) { f.off = (f.off || 0) + dt; if (f.off > 1.2 || s.vs < -700) crash(s, 'Uçak pist dışında araziye indi.'); }
  }
  /** airframe strike bookkeeping */
  function hit(s, f, what, vn, sp, sk, A) {
    const rol = abs(A.roll * R2D);
    if (sk === 'water') { if (sp > 20 && (vn > 3.4 || sp > 90 || rol > 11)) crash(s, 'Uçak suya çarptı.'); return; }
    if (sk === 'land' && sp > 35) return crash(s, 'Uçak araziye çarptı.');
    if (vn > 5.4) return crash(s, 'Uçak yere çok sert çarptı.');
    if (what === 'kanat' && (rol > 24 || (sp > 55 && vn > 2.2))) return crash(s, 'Kanat ucu yere çarptı, uçak savruldu.');
    if (what === 'burun' && s.gearPos > .9 && sp > 45 && vn > 2.5) return crash(s, 'Uçak burun üstü yere çarptı.');
    s.strike = s.strike || {};
    if (!s.strike[what]) {
      s.strike[what] = Math.max(1, Math.round(sp / KT));
      const belly = s.gearPos < .9;
      if (belly && !s.belly) { s.belly = 1; EV.emit('note', { txt: 'Gövde üstü iniş! İniş takımı kapalıydı.', k: 'kotu' }); }
      else if (!belly) EV.emit('note', { txt: what === 'kuyruk' ? 'Kuyruk piste sürttü! Burnu daha yavaş kaldır.' : what === 'kanat' ? 'Kanat ucu yere değdi!' : what === 'motor' ? 'Motor kaportası yere sürttü!' : 'Gövde yere değdi!', k: 'kotu' });
      EV.emit('strike', what);
    }
  }
  /** after a crash the wreck slides to a stop */
  function wreck(s, k, f, dt) {
    const d = exp(-dt * 1.6), g = GEO.h(s.x, s.z), rest = g + s.ac.fh * .5; s.vx *= d; s.vz *= d; s.vy = s.y > rest ? s.vy - G0 * dt : 0; s.x += s.vx * dt; s.z += s.vz * dt; s.y = max(rest, s.y + s.vy * dt); s.wp = s.wq = s.wr = 0; s.gnd = true;
    for (const e of s.eng) { e.run = 0; e.on = 0; e.n1 = lp(e.n1, 0, dt, 1); e.n2 = lp(e.n2, 0, dt, 1); e.ff = 0; e.rev = 0; e.thr = 0; }
    if (hypot(s.vx, s.vz) < .1) s.vx = s.vz = 0; s.nz = 1; derive();
  }

  // ------------------------------------------------------------------ display fields
  function derive() {
    const s = S, f = fcs(s); mat(s.q);
    s.pit = asin(clamp(-m[5], -1, 1)) * R2D; s.rol = atan2(-m[3], m[4]) * R2D; s.hdg = wrap360(atan2(-m[2], m[8]) * R2D); s.mag = GEO.mag(s.x, s.z, s.hdg);
    const gv = hypot(s.vx, s.vz); s.gs = gv / KT; s.vs = s.vy / FT * 60; s.alt = s.y / FT; s.ra = (s.y - f.hg - s.ac.yG) / FT;
    s.trk = gv > 1 ? wrap360(atan2(s.vx, -s.vz) * R2D) : s.hdg; s.gam = atan2(s.vy, max(1, gv)) * R2D;
    s.tas = (B.V || 0) / KT; s.aoa = (B.al || 0) * R2D; s.beta = (B.be || 0) * R2D; return s;
  }

  // ------------------------------------------------------------------ speeds and limits
  const vsKt = (s, fi) => { const k = K[s.type]; return sqrt(2 * s.mass * G0 / (RHO0 * s.ac.S * tab(k.clm, fi))) / KT; };
  /** present maximum operating speed in IAS (VMO or MMO), kt */
  function vmoNow(s = S) { return min(s.ac.vmo, E.p ? mach2cas(s.ac.mmo, E.p) : s.ac.vmo); }
  /** V speeds in kt for the present mass; toF/ldF optional flap indices */
  function vspeeds(s = S, toF, ldF) {
    const a = s.ac, t = toF ?? (s.ctl.flap > 0 && s.gnd && s.ctl.flap < a.ldFlap ? s.ctl.flap : a.toFlap), l = ldF ?? a.ldFlap, v0 = vsKt(s, 0), v2 = max(vsKt(s, t) * 1.13, 118), vr = v2 * .965, vref = vsKt(s, l) * 1.23;
    const fs = a.flaps.map((_, i) => ({ i, n: a.flapN[i], vs: vsKt(s, i), man: i ? vsKt(s, i) * (i >= l ? 1.23 : 1.30) : v0 * 1.40, vfe: a.vfe[i] }));
    const wa = clamp(WX.wind / 2, 5, 15), R = Math.round;
    return { v1: R(min(vr, vr * .975)), vr: R(vr), v2: R(v2), vref: R(vref), vapp: R(vref + min(5 + wa * .35, 12)), vls: R(vsKt(s, fcs(s).fi) * (fcs(s).fi > l - .5 ? 1.23 : 1.25)), vs1g: R(vsKt(s, fcs(s).fi)), vmax: R(limits(s).vmax), green: R(v0 * 1.40), flapSpeeds: fs };
  }
  function limits(s = S) {
    const f = fcs(s), a = s.ac, vm = vmoNow(s), sel = max(Math.ceil(f.fi - .02), 0); let v = vm; if (sel > 0) v = min(v, a.vfe[min(sel, a.vfe.length - 1)]); if (s.gearPos > .02) v = min(v, K[s.type].vle);
    return { vmo: vm, vfe: sel ? a.vfe[sel] : a.vmo, vle: K[s.type].vle, vmax: v, mmo: a.mmo, aoaMax: (B.as || .26) * R2D, vs1g: vsKt(s, f.fi) };
  }

  // ------------------------------------------------------------------ warnings, callouts, touchdown
  function monitors(s, k, f, dt, wasG) {
    f.acc = lp(f.acc || 0, f.vp === undefined ? 0 : clamp((s.gs - f.vp) * KT / dt, -9, 9), dt, .25); f.vp = s.gs;
    // touchdown: first main wheel after real flight
    const con = s.wow[1] || s.wow[2] || f.belly; f.vym = min(s.vy, (f.vym ?? 0) + .04);
    if (con && !f.con) {
      const vsf = (f.belly ? min(f.vyp ?? 0, f.vym) : f.vyp ?? s.vy) / FT * 60;                       // sink rate just before contact
      if (f.air > 1.6 || (f.landed && f.air > .35)) {
        if (!f.landed || f.air > 25 || !s.td) {
          f.landed = 1; const r = rwyAt(s.x, s.z, s.hdg);
          s.td = { vs: Math.round(vsf), nz: s.nz, ias: Math.round(s.ias), gs: Math.round(s.gs), pit: +s.pit.toFixed(1), rol: +s.rol.toFixed(1), x: s.x, z: s.z, off: r ? r.off : 999, dist: r ? r.dist : 0, rwy: r ? r.rwy.id : '', icao: r ? r.icao : '', crab: r ? +wrap180(s.hdg - r.rwy.hdg).toFixed(1) : 0, bounces: 0 };
          f.tdT = s.t; EV.emit('td', s.td);
        } else { s.td.bounces++; s.td.vs = min(s.td.vs, Math.round(vsf)); f.tdT = s.t; EV.emit('bounce', s.td); }
      }
      if (vsf < -1080) crash(s, 'İniş çok sertti: dakikada ' + Math.round(-vsf) + ' feet ile yere çarptı.');
      else if (vsf < -550 && s.pit < -5) crash(s, 'Uçak burun üstü yere çarptı.');
      else if (abs(s.rol) > 21) crash(s, 'Uçak yana yatık halde yere çarptı.');
    }
    if (con) f.con = 1; else if (f.air > .3) f.con = 0; f.vyp = s.vy;
    if (s.td && s.t - f.tdT < .9) s.td.nz = max(s.td.nz, +s.nz.toFixed(2));
    if (!s.gnd && s.ra > 400) f.landed = 0;
    // structure
    const nzB = !s.gnd && (s.nz > 3.9 || s.nz < -1.9); f.over = nzB ? f.over + dt : max(0, f.over - dt); if (f.over > .25) crash(s, 'Yapısal aşırı yük: kanatlar dayanamadı.');
    const lm = limits(s); f.os = s.ias > lm.vmo * 1.2 ? (f.os || 0) + dt : max(0, (f.os || 0) - dt); if (f.os > 2.5) crash(s, 'Aşırı hız yüzünden yapı hasar gördü.');
    // buffet for camera shake: stall, Mach, spoilers, runway
    s.buffet = clamp(sstep(.06, .5, B.stall) + sstep(s.ac.mmo + .01, s.ac.mmo + .07, s.mach) * .8 + s.spoil * .16 * min(1, B.qb / 9000) * (s.gnd ? 0 : 1) + s.gearPos * .05 * min(1, B.qb / 6000) * (s.gnd ? 0 : 1) + f.rough * .6, 0, 1);
    if (f.n % 5) return;
    // --- warnings, 10 Hz
    const air = !s.gnd && f.air > 1, d = -s.vs, lw = (k, on) => warn(s, k, on);
    lw('stall', air && s.ra > 5 && (B.al > B.as - .045 || B.stall > .1)); lw('overspeed', air && s.ias > lm.vmax + 5);
    lw('bank', air && abs(s.rol) > (s.ra < 150 ? 20 : 42));
    const cfgL = s.ctl.flap >= s.ac.ldFlap - 1, app = air && s.ra < 1000 && s.vs < -200;
    lw('gear', air && s.gearPos < .98 && ((s.ra < 700 && s.vs < -150 && (cfgL || s.ias < 190)) || (s.ra < 1200 && s.vs < -200 && cfgL)));
    lw('flap', app && s.ra < 500 && s.gearPos > .9 && !cfgL);
    const sr = s.ra > 0 && s.ra < 2450 && d > 900 + s.ra * .62 * 1.25 + (s.ra > 500 ? 300 : 0) && s.ra > 25; lw('sinkrate', air && sr);
    // terrain ahead: 14 s along the path (not near a runway in landing configuration)
    let te = 0; if (air && s.ra < 4500) { const landing = s.gearPos > .9 && s.ctl.flap >= 2, near = GEO.near(s.x, s.z, 15000); if (!(landing && near)) for (let i = 1; i <= 4; i++) { const t = i * 5; if (GEO.h(s.x + s.vx * t, s.z + s.vz * t) + 70 * (near ? .4 : 1) > s.y + min(0, s.vy) * t && s.ra > 60 && !(near && s.vs > 200)) { te = t <= 10 ? 2 : max(te, 1); } } }
    lw('terrain', te >= 1); lw('pullup', te === 2 || (air && sr && d > 1500 + s.ra * 1.3));
    for (let i = 0; i < s.eng.length; i++) { const e = s.eng[i]; lw('fire' + i, e.fire > 0); lw('eng' + i, e.fail > 0 || (air && !e.run)); }
    lw('fuel', s.fuel < s.ac.fuelMax * .055); lw('hyd', s.hyd < 1 && air);
    lw('config', s.gnd && !f.landed && max(...s.ctl.thr) > .6 && s.gs < 100 && (s.ctl.flap < 1 || s.ctl.flap > s.ac.ldFlap - 1 || s.ctl.park || s.ctl.spd > .05));
    if (FDM.calls) callouts(s, f);
  }
  function callouts(s, f) {
    const C = f.calls, once = (k, on) => { if (on && !C[k]) { C[k] = 1; EV.emit('call', { k }); } };
    if (s.gnd) {
      if (max(...s.ctl.thr) > .5 && !f.landed) { if (s.gs > 40) { f.V = f.V && s.gs > 60 ? f.V : vspeeds(s); once('80', s.ias >= 80); once('v1', s.ias >= f.V.v1); once('rotate', s.ias >= f.V.vr); } C.to = 1; }
      if (s.gs < 25) f.calls = { to: C.to };
    } else {
      if (C.to) { once('v2', f.V && s.ias >= f.V.v2); once('positive', s.ra > 35 && s.vs > 300); if (s.ra > 1200) f.calls = {}; }
      else if (s.vs < 0 && s.ra < 2700) {
        const p = f.raPrev; const hit_ = [2500, 1000, 500, 400, 300, 200, 100, 50, 40, 30, 20, 10]; let last = 0; for (const h of hit_) if (p > h && s.ra <= h) last = h;
        if (last) once('' + last, 1); once('approaching', p > 300 && s.ra <= 300); once('minimums', p > 200 && s.ra <= 200 && s.gearPos > .9);
        if (s.ac.uretici === 'Airbus') once('retard', p > 20 && s.ra <= 20 && max(...s.ctl.thr) > .05);
      }
      if (s.ra > 2800 || s.vs > 800) f.calls = C.to ? C : {};
    }
    f.raPrev = s.ra;
  }
  /** runway under a point: {icao, rwy, dist past threshold, off from centreline (right +)} in the direction nearest to hdg */
  function rwyAt(x, z, hdg, pad = 150) {
    if (typeof APTS === 'undefined') return null; const a = GEO.near(x, z, 9000); if (!a) return null; let b = null, bs = 1e9;
    for (const r of a.rwys) { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, d = (x - r.x) * ux + (z - r.z) * uz, o = (x - r.x) * -uz + (z - r.z) * ux; if (abs(wrap180(hdg - r.hdg)) < 90 && d > -1200 && d < r.len + 400 && abs(o) < r.w / 2 + pad && abs(o) < bs) { bs = abs(o); b = { icao: a.icao, apt: a, rwy: r, dist: Math.round(d), off: +o.toFixed(1) }; } }
    return b;
  }

  // ------------------------------------------------------------------ placement in a trimmed state
  /** o: {x,z, y|agl (m), hdg (grid °), ias (kt), flap (index), gear 0/1, vsFpm, onGround, cold (engines off), rol} */
  function place(o) {
    const s = S, a = s.ac, k = K[s.type], c = s.ctl, keep = s.fcs && s.fcs.stage; s.fcs = null; s.crash = null; s.ditch = 0; s.belly = 0; s.strike = null; if (!o.keepTd) s.td = null; s.warn = {};
    s.x = o.x ?? s.x; s.z = o.z ?? s.z; const g = GEO.h(s.x, s.z), hdg = o.hdg ?? s.hdg; s.mass = s.zfw + s.fuel;
    if (o.flap !== undefined) c.flap = o.flap; if (o.gear !== undefined) c.gear = o.gear; if (o.onGround) c.gear = 1;
    const f = fcs(s); f.hg = g; s.gearPos = c.gear ? 1 : 0; s.gearTgt = s.gearPos; f.fSel = c.flap; s.flapIdx = f.fi; s.flapDeg = a.flaps[c.flap]; s.flapPos = s.flapDeg / a.flaps[a.flaps.length - 1]; s.slatPos = min(1, c.flap);
    s.wp = s.wq = s.wr = 0; s.spoil = 0; c.spd = 0; c.rev = 0; s.push = 0; s.nz = 1; s.buffet = 0; s.stall = 0; s.floor = 0; c.ail = c.ele = c.rud = c.steer = 0;
    const engSet = (thr, on) => { for (let i = 0; i < s.eng.length; i++) { const e = s.eng[i]; c.thr[i] = thr; if (e.fail >= 1) continue; e.on = on ? 1 : 0; e.run = e.on; e.rev = 0; const n = on ? idleN1(s, k, E.sig) + (k.n1t - idleN1(s, k, E.sig)) * thr : 0; e.n1 = n; e.n2 = on ? 61 + 39 * pow(clamp((n - k.n1i) / (k.n1t - k.n1i), 0, 1), .62) : 0; e.egt = on ? 440 : E.T - 273; e.ff = on ? k.ffi : 0; } };
    if (o.onGround) {
      s.gnd = true; if (o.ias > 20) c.park = 0; const v = (o.ias || 0) * KT, h = hdg * D2R; s.vx = sin(h) * v; s.vz = -cos(h) * v; s.vy = 0; B.V = v; B.al = 0; B.be = 0;
      // settle height and pitch from the static strut loads
      const ns = a.zM / (a.zM - a.zN), cN = unstrut(k.gear[0], s.mass * G0 * ns), cM = unstrut(k.gear[1], s.mass * G0 * (1 - ns) / 2), yn = GEO.h(s.x + sin(h) * -a.zN, s.z + cos(h) * a.zN) - cN + k.gear[0].c0, ym = GEO.h(s.x - sin(h) * a.zM, s.z + cos(h) * a.zM) - cM + k.gear[1].c0;
      const lb = a.zM - a.zN, sl = (yn - ym) / lb; s.y = ym + sl * a.zM + a.yG; const xl = GEO.h(s.x - cos(h) * a.trk / 2, s.z - sin(h) * a.trk / 2), xr = GEO.h(s.x + cos(h) * a.trk / 2, s.z + sin(h) * a.trk / 2);
      setQ(s, Math.atan(sl) * R2D, Math.atan2(xl - xr, a.trk) * R2D, hdg); WX.at(s.y, E); E.sig = E.rho / RHO0; s.wow = [1, 1, 1]; f.gnd = 9; f.air = 0; f.con = 1; f.cp = [cN, cM, cM]; f.lock = v < .1 ? 1 : 0; s.surfK = GEO.surface(s.x, s.z);
      engSet(o.thr || 0, !o.cold); if (o.trim === undefined) c.trim = toTrim(s); f.ltrim = c.trim;
    } else {
      s.y = o.y ?? g + a.yG + (o.agl ?? 1000); s.gnd = false; s.wow = [0, 0, 0]; f.gnd = 0; f.air = 60; f.con = 0; c.park = 0; WX.at(s.y, E); E.sig = E.rho / RHO0;
      const M = cas2mach(o.ias || 220, E.p), V = M * E.a, rol = (o.rol || 0) * D2R; let gam = asin(clamp((o.vsFpm || 0) * FT / 60 / V, -.3, .3)), al = .05; const qS = .5 * E.rho * V * V * a.S, W = s.mass * G0, hh = max(0, s.y - g - a.yG);
      let T = W / 12; for (let i = 0; i < 60; i++) { aero(s, k, al, 0, M, f.fi, s.gearPos, 0, hh); const need = (W * cos(gam) / cos(rol) - T * sin(al)) / qS; al = clamp(al + (need - B.cl) / k.a * .7, -.1, B.as); T = (B.cd * qS + W * sin(gam)) / cos(al); }
      // heading from the wanted track/heading: aircraft flies wings level, air-relative along its nose
      const h = hdg * D2R; s.vx = sin(h) * cos(gam) * V + E.wx; s.vz = -cos(h) * cos(gam) * V + E.wz; s.vy = V * sin(gam);
      setQ(s, (gam + al) * R2D, o.rol || 0, hdg); B.V = V; B.al = al; B.be = 0; B.M = M; s.mach = M; s.ias = o.ias || 220; B.qb = .5 * E.rho * V * V;
      const Vg = hypot(s.vx, s.vy, s.vz); f.at = al + gam - asin(s.vy / Vg); f.gref = asin(s.vy / Vg); f.pref = (o.rol || 0) * D2R; f.epot = sin(gam); f.drag = B.cd * qS; f.vtrim = s.ias;
      const live = s.eng.filter(e => e.fail < 1).length || 1; engSet(0, true); engSet(thrFor(T / live, s), true);
      c.trim = clamp(-(B.cmr + T * -a.engY * .55 / (qS * k.mac)) / k.cmt, -1, 1); f.ltrim = c.trim;
    }
    derive(); f.raPrev = s.ra; if (o.landed) f.landed = 1; return s;
  }
  /** take-off trim: balances the moments at V2 with the take-off flap */
  function toTrim(s) { const k = K[s.type], fi = s.ctl.flap || s.ac.toFlap; return clamp((-(.085 + tab(k.cmf, fi)) - k.cma * .125 - .12) / k.cmt, -1, 1); }

  const start = (i, s = S) => { s.eng[i].on = 1; }, stop = (i, s = S) => { s.eng[i].on = 0; };
  return { K, get assist() { return level(); }, set assist(v) { assist = v === null || v === undefined ? null : +v; }, landHelp: true, calls: true, noCrash: false, step, place, derive, vspeeds, limits, vmoNow, thrFor, thrClb, mach2cas, cas2mach, rwyAt, start, stop, toTrim, fcs, warn, env: E, aeroNow: B, crash: why => crash(S, why),
    /** total fuel flow, kg/h */ fuelFlow: (s = S) => s.eng.reduce((a, e) => a + e.ff, 0), setQ, vs: vsKt };
})();
