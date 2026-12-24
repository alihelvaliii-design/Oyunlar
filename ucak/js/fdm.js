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
      cd0: .0150, e: .84, mdd: .868, cgear: .016, cma: -1.2, cmq: -28, cme: .62, cmt: .55, cla: .052, cnr: .070, cyb: -.85, clb: -.11, cnb: .17, sfc: 8.2, n1t: 90, n1i: 19, ffi: 700, egt: 950, tail: 11.8, mac: 7.4, c0: .42, spool: .88, clbLo: .86, lx: .77, prate: 12, vle: 250 },
    // 747-8: heavy, cable-and-hydraulic yoke, much roll inertia from the outer engines; gx = effective half track of the wing and body gear together
    b748: { a: 5.0, cl0: [.21, .36, .50, .60, .72, .82, .92], clm: [1.30, 1.52, 1.72, 1.86, 1.97, 2.09, 2.24], cdf: [0, .007, .014, .021, .031, .044, .064], cmf: [0, -.01, -.02, -.025, -.035, -.04, -.05],
      cd0: .0155, e: .83, mdd: .880, cgear: .018, cma: -1.15, cmq: -30, cme: .62, cmt: .55, cla: .050, cnr: .072, cyb: -.85, clb: -.12, cnb: .17, sfc: 7.75, n1t: 106, n1i: 21, ffi: 620, egt: 930, tail: 11, mac: 8.9, c0: .44, spool: .84, clbLo: .90, prate: 10, vle: 270, kx: .31, lx: .75, clbHi: .97, gx: 4.2, sta: 70 },
    // ATR 72-600: straight wing without slats, two six-blade propellers. Pw shaft power kW, Dp propeller diameter m, eta blade efficiency; man: flying controls moved by hand, not by hydraulics
    at76: { a: 5.7, cl0: [.32, .74, 1.02, 1.28], clm: [1.76, 2.22, 2.55, 2.87], cdf: [0, .017, .040, .080], cmf: [0, -.03, -.05, -.07],
      cd0: .0246, e: .80, mdd: .68, cgear: .024, cma: -1.35, cmq: -27, cme: .66, cmt: .60, cla: .055, cnr: .088, cyb: -.95, clb: -.10, cnb: .15, sfc: 0, n1t: 100, n1i: 58, ffi: 118, egt: 765, tail: 9.6, mac: 2.23, c0: .28, spool: 1.6, clbLo: .86, prate: 15, vle: 170,
      v2min: 109, man: 1, nab: 1, nsb: 1, Pw: 1846, Dp: 3.93, eta: .80, kx: .27, sta: 60, nzU: 4 },
    // A380: twice the mass of a 777, fly-by-wire hides it; gx as for the 747 (wing and body gear)
    a388: { a: 5.1, cl0: [.20, .36, .55, .63, .74, .86], clm: [1.40, 1.62, 1.85, 1.97, 2.10, 2.24], cdf: [0, .007, .015, .021, .033, .052], cmf: [0, -.01, -.02, -.025, -.035, -.045],
      cd0: .0136, e: .85, mdd: .872, cgear: .017, cma: -1.2, cmq: -29, cme: .62, cmt: .55, cla: .052, cnr: .074, cyb: -.85, clb: -.11, cnb: .17, sfc: 8.4, n1t: 96, n1i: 20, ffi: 650, egt: 920, tail: 11.2, mac: 12.3, c0: .46, spool: .82, clbLo: .90, prate: 12, vle: 250, kx: .31, lx: .74, clbHi: .97, gx: 4.6, sta: 70, tip: 7.4 },
    // Gulfstream G650: big thin wing without slats, tail engines, much thrust for its weight
    glf6: { a: 5.2, cl0: [.20, .34, .50, .78], clm: [1.42, 1.60, 1.80, 2.02], cdf: [0, .010, .022, .056], cmf: [0, -.02, -.035, -.06],
      cd0: .0158, e: .84, mdd: .905, cgear: .021, cma: -1.15, cmq: -26, cme: .62, cmt: .55, cla: .052, cnr: .070, cyb: -.80, clb: -.11, cnb: .16, sfc: 11.2, n1t: 95, n1i: 23, ffi: 210, egt: 860, tail: 11.5, mac: 4.2, c0: .26, spool: 1.15, lx: .70, clbHi: .98, clbLo: .88, prate: 18, vle: 225, tip: 2.5, nzU: 4.4 },
    // Cessna 172: piston engine and fixed-pitch propeller (Pp kW at nR rpm; ct, cp thrust and power coefficients of the propeller), controls moved by cables, soft stall
    c172: { a: 4.8, cl0: [.31, .50, .67, .82], clm: [1.78, 1.96, 2.12, 2.28], cdf: [0, .014, .032, .060], cmf: [0, -.02, -.035, -.05],
      cd0: .0318, e: .75, mdd: .9, cgear: 0, cma: -.90, cmq: -13, cme: .42, cmt: .40, cla: .055, cnr: .070, cyb: -.45, clb: -.09, cnb: .075, sfc: 0, n1t: 100, n1i: 25, ffi: 4, egt: 740, tail: 13.5, mac: 1.49, c0: .10, spool: 2, clbLo: 1, prate: 34, vle: 200,
      v2k: 1.45, vrk: 1.12, refk: 1.42, grn: 1.38, man: 1, nohyd: 1, nab: 1, nsb: 1, nrev: 1, Pp: 134, nR: 2700, Dp: 1.93, ct: .112, cp: .0605, kx: .19, ky: .30, kz: .315, sta: 35, pst: 10, tip: 2.35, sgw: .032, drp: .005, nzU: 5.8, nzL: -2.6, vsC: 950, qg: 5, qa: 3, pg: 5, pa: 4, act: 4 },
    // F-16: pilot commands g and roll rate; wave: supersonic drag instead of drag divergence; abS: extra fuel of the afterburner
    f16: { a: 3.9, cl0: [.02, .22], clm: [1.55, 1.75], cdf: [0, .022], cmf: [0, -.02],
      cd0: .0178, e: .76, mdd: .93, wave: .030, cgear: .026, cma: -.30, cmq: -6, cme: .42, cmt: .35, cla: .080, cnr: .085, cyb: -1.0, clb: -.09, cnb: .20, cm0: .015, sfc: 21, sfcAb: 52, n1t: 100, n1i: 28, ffi: 420, egt: 760, tail: 15.5, mac: 3.45, c0: .15, spool: 1.7, clbLo: .80, prate: 60, vle: 320,
      v2k: 1.22, refk: 1.26, grn: 1.75, gcmd: 1, sbl: 0, sbd: .060, nab: 1, nrev: 1, sta: 32, tip: 1.6, nzU: 11.5, nzL: -4.5, nzp: 9, nzm: -3, vsC: 1250, qg: 6, qa: 4, pg: 7, pa: 18, act: 7, aq: 30000, rq: 16000, sgw: .03, drp: .008 }
  };
  for (const id in K) { // derived geometry
    const k = K[id], a = AC[id]; k.id = id; k.AR = a.span * a.span / a.S; k.ki = 1 / (PI * k.AR * k.e);
    k.kx = (k.kx || .25) * a.span / 2; k.ky = (k.ky || .38) * a.len / 2; k.kz = (k.kz || .46) * (a.span + a.len) / 4; k.sta = k.sta || 72; k.LD = .78 / (2 * sqrt(k.cd0 * k.ki)); // LD: glide ratio with dead engines
    const zt = a.zM + .36 * a.len, tr = a.trk / 2, gx = k.gx || tr, tip = k.tip || (a.prop ? a.yG + 1.25 : .27 * (a.span / 2 - tr)); if (a.prop) k.Ad = PI * k.Dp * k.Dp / 4; // tip: height of the wing tip above the ground
    // airframe contact points, body metres: [x, y, z, kind]
    k.pts = [[0, -a.yG + tan(k.tail * D2R) * (zt - a.zM), zt, 'kuyruk'],
      [-a.span / 2, -a.yG + tip, .07 * a.len, 'kanat'], [a.span / 2, -a.yG + tip, .07 * a.len, 'kanat'],
      ...(a.engY > -1 ? [] : a.engPos.map(p => [p, -a.yG + .5 + .12 * (abs(p) - tr - 1.9), -.04 * a.len, 'motor'])),
      [0, -a.fh / 2, -.36 * a.len, 'burun'], [0, -a.fh / 2, .16 * a.len, 'gövde']];
    const ns = a.zM / (a.zM - a.zN), W = .78 * a.mtow * G0; // static nose load share
    k.gear = [{ x: 0, z: a.zN, k: W * ns / (k.c0 * .8), c0: k.c0 * .8, m: .78 * a.mtow * ns }, { x: -gx, z: a.zM, k: W * (1 - ns) / 2 / k.c0, c0: k.c0, m: .78 * a.mtow * (1 - ns) / 2 }, { x: gx, z: a.zM, k: W * (1 - ns) / 2 / k.c0, c0: k.c0, m: .78 * a.mtow * (1 - ns) / 2 }];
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
  const E = {}, B = { ice: 0, Tl: 0, pw: 0 }; // scratch: environment, aero (ice accretion 0..1, roll moment of the propellers, lift added by the propeller wash)

  // ------------------------------------------------------------------ aerodynamics
  /** coefficients into B. al, be in rad; fi = fractional flap index; h = wheel height (m) */
  function aero(s, k, al, be, M, fi, gear, sp, h) {
    const a = s.ac, pg = 1 / sqrt(1 - .55 * min(.88, M) ** 2), sl = k.a * pg;
    const hb = (h + a.yG + 1) / a.span, ge = 1 - 1 / (1 + (11 * hb) ** 2) * .9; // 1 = free air, → .1 on the ground
    const c0 = tab(k.cl0, fi), cm = tab(k.clm, fi) * (1 - .32 * sstep(.45, .92, M)) * (1 - .26 * B.ice);
    const as = (cm - c0) / sl + .028;       // stall angle (the curve is rounded, so its peak ≈ cm)
    const sg = 1 / (1 + exp(clamp(-(al - as) / (k.sgw || .022), -40, 40))), sn = 1 / (1 + exp(clamp((al + as + .06 - c0 / sl * 0) / .03, -40, 40)));
    const lin = (c0 + sl * al) * (1 + .07 * (1 - ge)), fp = 1.05 * sin(2 * al) + .12 * sign(al);
    let cl = lin * (1 - sg) * (1 - sn) + fp * min(1, sg + sn);
    B.stall = sg; B.as = as; B.sl = sl * (1 - sg);
    cl -= sp * (k.sbl ?? 1) * (.30 + .30 * c0) * (1 - sg);                    // spoilers dump lift
    const w = k.wave ? 0 : max(0, M - (k.mdd - .107 - .06 * (abs(cl) - .5) * (fi < .5 ? 1 : 0))), sup = k.wave && M > .85 ? k.wave * (sstep(.88, 1.08, M) - .12 * sstep(1.15, 1.9, M)) : 0;
    B.cl = cl;
    B.cd = k.cd0 + tab(k.cdf, fi) + k.cgear * gear * (1 - .25 * min(1, fi / 4)) + (k.man ? .017 : .010) * B.ice + k.ki * cl * cl * ge * (sup > 0 ? 1 + 1.3 * sstep(.95, 1.5, M) : 1) + sup + 20 * w ** 4 + sp * (k.sbd || .055) + sg * .22 * min(1, abs(al) * 4) + (1 - cos(2 * al)) * .55 * max(sg, sn) + .35 * be * be;
    B.cmr = (k.cm0 ?? .085) + tab(k.cmf, fi) + k.cma * al * (1 + .35 * sstep(.75, .9, M)) - .16 * sg + .05 * sp - .022 * (1 - ge) - .03 * max(0, M - k.mdd) * 10;
    B.as = as;
  }

  // ------------------------------------------------------------------ engines
  /** thrust available at TOGA (N, one engine) */
  const lapse = (M, sg, k) => pow(sg, k.lx || .8) * (1 - .8 * M + .42 * M * M);
  const nExp = sg => 2.35 + 1.38 * (1 - min(1, sg));
  function idleN1(s, k, sg) { if (k.Pp) return k.n1i; if (s.ac.ab) return k.n1i * (s.gnd ? 1 : 1.12) + 18 * max(0, 1 - sg); if (k.Pw) return k.n1i * (s.gnd ? 1 : 1.05); return k.n1i * (1 + (s.gnd ? 0 : .32 + (s.ctl.flap > 0 ? .18 : 0)) + .95 * max(0, 1 - sg)); }
  /** net thrust in N of one engine at n1 % */
  const dry = (a, l) => a.ab ? min(1, l / .8) : l;       // lever → share of dry thrust; above .8 the F-16 lights its afterburner
  const lapseAb = (M, sg) => pow(sg, .72) * (1 - .15 * M + .56 * M * M - .07 * M * M * M);
  function thrustAt(s, k, n1, M, sg) { if (s.ac.ab) { const f = pow(clamp(n1 / k.n1t, 0, 1.05), nExp(sg)); return s.ac.thrDry * 1000 * (pow(sg, .75) * (1 - .35 * M + .13 * M * M) * f - .06 * M * sg * (1 - f)); } const f = pow(clamp(n1 / k.n1t, 0, 1.1), nExp(sg)); return s.ac.thr * 1000 * (lapse(M, sg, k) * f - .045 * M * sg * (1 - f)); }

  // propeller (at76): shaft power → thrust by momentum theory, so the thrust falls with speed by itself
  const propEta = (k, V) => k.eta - .03 + .11 * sstep(0, 95, V), PDRAG = .020;
  /** shaft power available, W (flat rated low down, falls with density) */
  const shaft = (k, M, sg) => k.Pw * 1000 * min(1, 1.06 * pow(sg, .78) * (1 + .35 * M * M));
  /** speed of the air through the disc (m/s) for shaft power P (W) */
  function discV(k, P, V, rho) { const C = P * propEta(k, V) / (2 * rho * k.Ad); let w = V + Math.cbrt(C); for (let i = 0; i < 5; i++) w -= (w * w * (w - V) - C) / max(1, 3 * w * w - 2 * V * w); return w; }
  // piston engine and fixed-pitch propeller (c172): torque of the engine against torque of the blades decides the rpm
  const pTq = (k, lev, sg) => k.Pp * 1000 / (2 * PI * k.nR / 60) * max(0, (.075 + .925 * lev) * max(.1, 1.132 * sg - .132) - .012), pCt = J => J < 0 ? 1 : 1 - pow(J / .98, 1.86), pCp = J => J < 0 ? 1 : 1 - pow(J / 1.08, 3.35);
  /** thrust N and torque Nm of the propeller at n revolutions per second */
  function blade(k, n, V, rho, o) { n = max(1.5, n); const J = min(2.2, V / (n * k.Dp)), q = rho * n * n * k.Dp ** 4; o.T = k.ct * pCt(J) * q; o.Q = k.cp * pCp(J) * q * k.Dp / (2 * PI); return o; }
  const BL = { T: 0, Q: 0 };
  const pfOf = (k, n1) => .03 + .97 * pow(clamp((n1 - k.n1i) / (k.n1t - k.n1i), 0, 1.05), 1.3);

  /** thrust lever (0..1) that gives T newtons per engine in the present conditions */
  function thrFor(T, s = S) {
    const k = K[s.type], sg = E.sig || 1, M = s.mach;
    if (k.Pw) { const rho = E.rho || RHO0, V = M * (E.a || 340), t = max(0, T + PDRAG * .5 * rho * V * V * k.Ad), w = (V + sqrt(V * V + 2 * t / (rho * k.Ad))) / 2, f = clamp((t * w / propEta(k, V) / shaft(k, M, sg) - .03) / .97, 0, 1), ni = idleN1(s, k, sg), n = k.n1i + (k.n1t - k.n1i) * pow(f, 1 / 1.3); return clamp((n - ni) / (k.n1t - ni), 0, 1); }
    if (k.Pp) { const rho = E.rho || RHO0, V = M * (E.a || 340); let a = 4, b = 46; for (let i = 0; i < 12; i++) { const n = (a + b) / 2; if (blade(k, n, V, rho, BL).T < T) a = n; else b = n; } blade(k, b, V, rho, BL); return clamp((BL.Q / (pTq(k, 1, sg) || 1) - .075) / .925, 0, 1); }
    if (s.ac.ab) { const d0 = thrustAt(s, k, k.n1t, M, sg), x = (s.ac.thr - s.ac.thrDry) * 1000 * lapseAb(M, sg); if (T > d0) return .8 + .2 * clamp((T - d0) / x, .02, 1); let a = k.n1i, b = k.n1t; const ni = idleN1(s, k, sg); for (let i = 0; i < 12; i++) { const n = (a + b) / 2; if (thrustAt(s, k, n, M, sg) < T) a = n; else b = n; } return .8 * clamp((b - ni) / (k.n1t - ni), 0, 1); }
    const t0 = s.ac.thr * 1000, ram = .045 * M * sg;
    const f = clamp((T / t0 + ram) / (lapse(M, sg, k) + ram), 0, 1), n = k.n1t * pow(f, 1 / nExp(sg)), ni = idleN1(s, k, sg);
    return clamp((n - ni) / (k.n1t - ni), 0, 1);
  }
  /** lever position for maximum climb thrust */
  const thrClb = (s = S) => { const k = K[s.type]; return k.Pp ? 1 : s.ac.ab ? .80 : k.Pw ? .90 : lerp(k.clbLo, k.clbHi || .93, sstep(8000, 31000, s.alt)); };

  /** Starter and fuel lever → does the engine run? SYS sets e.start (starter turning) and e.fuel (0 cut off, 1 idle); old code only switches e.on.
   *  e.lit burning, e.hot start with too little air, e.run self-sustaining, e.on = running (or ordered by old code). */
  function spin(e, s, k, dt, wind) {
    if (k.Pp) return spinP(e, s, k, dt); const on = e.on ? 1 : 0; if (e.was === undefined) e.was = on;
    if (on !== e.was) { if (on) { e.auto = 1; if (e.fuel !== undefined) e.fuel = 1; } else { e.auto = 0; e.start = 0; if (e.fuel !== undefined) e.fuel = 0; } e.was = on; } // switched from outside
    if (e.fuel === undefined && on) e.auto = 1;
    if (e.fail >= 1 || s.fuel <= 0) e.run = e.lit = 0;
    if (e.fuel === 0 && (e.run || e.lit)) { e.run = e.lit = 0; e.on = e.was = 0; e.auto = 0; }
    if (!on && e.fuel === undefined) e.run = e.lit = 0;
    if (e.run) { e.lit = 1; return; }
    const starter = (e.start || e.auto) && e.fail < 1 && s.fuel > 0 ? 1 : 0, fuel = s.fuel > 0 && e.fail < 1 && (e.auto ? e.n2 > 20 : e.fuel === 1), w2 = wind * .7;
    if (fuel && !e.lit && (e.n2 > 14 || (e.start && e.n2 > 6))) { e.lit = 1; e.hot = e.n2 < 15 ? 1 : 0; } if (!fuel) e.lit = 0;
    if (e.lit) { // light-up: hangs when fuel came too early or the starter let go below 45 %
      const go = starter || e.n2 > 45 || !s.gnd ? 1 : 0; let r = go ? 1.7 + 1.2 * sstep(40, 58, e.n2) : -1.2; if (e.hot) r = e.n2 < 38 ? r * .7 : -.3 * (e.n2 - 38); e.n2 += r * dt; if (!go && e.n2 < 14) e.lit = 0;
      e.egt = lp(e.egt, e.hot ? k.egt * 1.12 : (k.Pw ? 690 : 640) - 6 * abs(e.n2 - 42), dt, e.hot ? 5 : 2.2); e.ff = k.ffi * .8; if (e.n2 > 52) e.start = 0;
      if (e.n2 >= 60) { e.run = 1; e.start = 0; e.auto = 0; e.hot = 0; if (!e.on) e.on = e.was = 1; }
    } else if (starter) { e.n2 += 2.1 * (1 - sstep(21, 29, e.n2)) * dt; e.egt = lp(e.egt, 40, dt, 4); e.ff = 0; }
    else { const seized = e.fail > 1; e.n2 = lp(e.n2, seized ? 0 : w2, dt, 5); e.ff = 0; e.hot = 0; e.egt = lp(e.egt, E.T - 273 + (e.fire ? 700 : 0), dt, e.fire ? 8 : 45); }
    e.n1 = e.fail > 1 ? lp(e.n1, 0, dt, 1.2) : lp(e.n1, max(wind, e.n2 > 14 && (e.lit || starter) ? k.n1i * clamp((e.n2 - 14) / 46, 0, 1) : 0), dt, e.lit || starter ? .8 : 4);
  }

  /** piston engine: the starter turns it, it fires after a second and a half. e.rpm revolutions per minute; n1, prop = percent of the red line; n2 a stand-in for code that waits for turbine speeds */
  function spinP(e, s, k, dt) {
    const on = e.on ? 1 : 0; if (e.was === undefined) { e.was = on; e.rpm = e.rpm || (on ? 800 : 0); } if (on !== e.was) { if (on) { e.auto = 1; if (e.fuel !== undefined) e.fuel = 1; } else { e.auto = e.start = 0; if (e.fuel !== undefined) e.fuel = 0; } e.was = on; }
    if (e.fuel === undefined && on) e.auto = 1; if (e.fail >= 1 || s.fuel <= 0) e.run = e.lit = 0; if (e.fuel === 0 && e.run) { e.run = e.lit = e.on = e.was = e.auto = 0; } if (!on && e.fuel === undefined) e.run = e.lit = 0;
    if (e.run) { e.lit = 1; if (e.rpm < 330 && s.gnd) { e.run = e.lit = e.on = e.was = 0; } return; }
    const tn = (e.start || e.auto) && e.fail < 1 ? 1 : 0, fuel = s.fuel > 0 && e.fail < 1 && (e.auto || e.fuel === 1); if (tn) { e.rpm = max(e.rpm, approach(e.rpm, 190, 260 * dt)); e.n2 = approach(e.n2, 27, 16 * dt); } else e.n2 = lp(e.n2, 0, dt, 1.5);
    if (fuel && ((tn && e.n2 > 22) || e.rpm > 420)) { e.run = e.lit = e.on = e.was = 1; e.auto = e.start = 0; e.rpm = max(e.rpm, 520); }
  }
  /** one step of the c172's engine and propeller; returns the thrust in N */
  function piston(s, k, e, lever, X, dt) {
    const V = B.V, rho = E.rho, sg = E.sig, w = max(0, e.rpm || 0) / 60; blade(k, w, V, rho, BL); let Qe = e.run ? pTq(k, lever, sg) * (1 - (e.fail || 0)) * (e.fire ? .8 : 1) * (w > 46 ? 0 : 1) : e.fail > 1 ? -60 : -36 * min(1, w); if (e.run && lever < .1) Qe += clamp(11.2 - w, 0, 3) * 14; if (B.ice > 0) Qe *= 1 - .2 * B.ice;
    let n = w + (Qe - BL.Q) / (2 * PI * 2.3) * dt; if (!e.run && !e.start && !e.auto && n < 2.5 && V < 24) n = lp(n, 0, dt, .5); n = max(0, n); const P = max(0, Qe) * 2 * PI * n; e.rpm = n * 60; e.prop = e.n1 = e.rpm / k.nR * 100; if (e.run) e.n2 = lp(e.n2, 60 + 40 * lever, dt, .5);
    e.ff = lp(e.ff, e.run ? P / 1000 * .272 + 3.2 : 0, dt, .4); e.tq = P / (k.Pp * 10); e.egt = lp(e.egt, e.run ? 430 + 310 * pow(clamp(P / (k.Pp * 1000), 0, 1), .5) : E.T - 273, dt, e.run ? 3 : 60);
    B.Tl -= BL.Q; B.Tn -= max(0, BL.T) * ((s.wow[0] ? .05 : .20) + 1.5 * sin(clamp(B.al + .02, 0, .3))) * (1 - .55 * sstep(30, 55, V)); return n < 1 ? -B.qb * .10 : BL.T;
  }

  function engines(s, k, dt) {
    const sg = E.sig, M = B.M, a = s.ac, idle = idleN1(s, k, sg), V = B.V, wind = k.Pw ? 0 : clamp(k.n1i * M * 1.9, 0, 28); let anyRun = 0;
    B.T = B.Tn = B.Tl = B.pw = 0; B.Tarr = B.Tarr || [0, 0, 0, 0];
    for (let i = 0; i < s.eng.length; i++) {
      const e = s.eng[i], X = a.engPos[i], raw = s.floor ? 1 : clamp(+s.ctl.thr[i] || 0, 0, 1), lever = dry(a, raw);
      spin(e, s, k, dt, wind); let T; if (k.Pp) { T = piston(s, k, e, lever, X, dt); e.rev = 0; if (e.run) anyRun = 1; s.fuel = max(0, s.fuel - e.ff / 3600 * dt); B.Tarr[i] = T; B.T += T; e.thr = T; continue; }
      // reverser doors (jet) or reverse pitch (propeller)
      const rv = s.gnd && s.ctl.rev > .05 && lever < .05 && e.run && !e.fail && !k.nrev ? 1 : 0; e.rev = approach(e.rev, rv, dt / (k.Pw ? .9 : 1.6));
      if (e.run) {
        anyRun = 1; let tgt = idle + (k.n1t - idle) * lever;
        if (rv) tgt = e.rev > .9 ? lerp(idle, k.n1t * .80, clamp(s.ctl.rev, 0, 1) * sstep(12, 34, s.gs * KT)) : idle; else if (e.rev > .1) tgt = idle;
        if (e.fire) tgt = min(tgt, idle + (k.n1t - idle) * .75);
        const r = e.n1 / k.n1t, up = k.Pw ? 24 : (3.6 + 27 * max(0, r - .19)) * k.spool, dn = k.Pw ? 26 : (5 + 14 * r) * k.spool;
        e.n1 += clamp((tgt - e.n1) * (k.Pw ? 2.4 : 1.7), -dn, up) * dt;
        e.n2 = lp(e.n2, 61 + 39 * pow(clamp((e.n1 - k.n1i) / (k.n1t - k.n1i), 0, 1.05), .62), dt, .5);
      }
      if (k.Pw) T = propeller(s, k, e, i, lever, X, dt);
      else if (e.run) {
        T = thrustAt(s, k, e.n1, M, sg);
        const f = pow(clamp(e.n1 / k.n1t, 0, 1.1), nExp(sg)), gross = a.thr * lapse(M, sg, k) * f;
        e.ff = lp(e.ff, 3.6 * k.sfc * (1 + .98 * M) * sqrt(E.T / 288.15) * gross + k.ffi * .72 * pow(sg, .75), dt, .4);
        e.egt = lp(e.egt, (k.egt - 470) * pow(clamp(e.n1 / k.n1t, 0, 1.1), 2.2) + 440 + (e.fire ? 180 : 0) - 60 * (1 - sg), dt, 1.6);
        if (e.fail > 0) T *= 1 - e.fail; if (B.ice > 0) T *= 1 - .06 * B.ice;
        if (a.ab) { // afterburner: lights a moment after the lever passes the gate and only with the core at full speed
          const w = raw > .805 && e.n1 > k.n1t * .93 && !e.fail && !e.fire ? clamp((raw - .8) / .2, .15, 1) : 0; e.abT = w ? min(1, (e.abT || 0) + dt / .7) : 0; e.ab = approach(e.ab || 0, e.abT >= 1 ? w : 0, dt / (w ? 1.1 : .5)); const x = (a.thr - a.thrDry) * 1000 * lapseAb(M, sg) * e.ab; T += x; e.ff += 3.6 * k.sfcAb * x / 1000 * dt / .4; if (e.ab > 0) e.egt += (k.egt + 160 * e.ab - e.egt) * dt * .4; }
        if (e.rev > 0) T *= e.rev < .6 ? 1 - e.rev : -(e.rev - .6) / .4 * .42 * sstep(3, 28, V);
      } else { T = -B.qb * a.thr * (a.ab ? .0022 : .0065); e.ab = 0; }                              // windmilling drag
      s.fuel = max(0, s.fuel - e.ff / 3600 * dt); B.Tarr[i] = T; B.T += T; B.Tn -= X * T; e.thr = T;
    }
    if (!s.sys) { s.elec = anyRun || s.apu ? 1 : s.gnd ? 1 : .3; s.hyd = anyRun || s.apu || s.gnd ? 1 : .55; } // with SYS these two are its business
  }
  /** one propeller: e.prop rpm %, e.feath 0..1, e.tq torque %. Thrust in N; adds torque roll, slipstream yaw and the extra lift of the washed wing part to B */
  function propeller(s, k, e, i, lever, X, dt) {
    const V = B.V, rho = E.rho, sg = E.sig, qA = B.qb * k.Ad, low = s.gnd && lever < .05 && e.run ? 1 : 0; let P = 0, T;
    if (e.feath === undefined) { e.feath = e.run ? 0 : 1; e.prop = e.run ? 100 : 0; e.beta = low; }
    e.dead = e.run ? 0 : (e.dead || 0) + dt; e.feath = approach(e.feath, e.run ? 0 : e.dead > .9 || s.gnd ? 1 : 0, dt / (e.run ? 3 : 2.4)); // automatic feathering after a failure
    e.beta = approach(e.beta || 0, low, dt / .8);                    // blades go flat on the ground with the lever closed
    const rpm = !e.run ? (e.feath > .8 ? 0 : 60) : e.rev > .3 ? 91 : e.beta > .5 ? 71 : s.ctl.flap > 0 || s.ctl.gear || lever > .97 ? 100 : 82; e.prop = e.run ? approach(e.prop, rpm * (1 - .8 * e.feath), 16 * dt) : lp(e.prop, rpm, dt, e.feath > .8 ? 5 : 2.5);
    if (e.run) {
      const pf = pfOf(k, e.n1); P = shaft(k, B.M, sg) * pf * (1 - e.feath) * (1 - (e.fail || 0));
      const w = discV(k, P, V, rho), Tm = 2 * rho * k.Ad * (w - V) * w; T = Tm - PDRAG * qA * (1 - .7 * pf); if (B.ice > 0) T *= 1 - .10 * B.ice;
      if (e.beta > 0) T = lerp(T, 900 * clamp(1 - V / 14, 0, 1) - .42 * qA * sstep(6, 26, V), e.beta);
      if (e.rev > 0) T -= e.rev * clamp(s.ctl.rev, 0, 1) * .34 * s.ac.thr * 1000 * (.35 + .65 * sstep(4, 34, V)) * clamp((pf - .03) * 3 + .25, 0, 1);
      e.ff = lp(e.ff, .262 * P / 1000 / pow(max(.4, sg), .06) + 88 * (.4 + .6 * sg) + 30 * e.beta, dt, .4); e.tq = P / (k.Pw * 10) / max(.5, e.prop / 100);
      e.egt = lp(e.egt, 470 + (k.egt - 470) * pow(pf, .55) * (1.12 - .12 * sg) + (e.fire ? 180 : 0), dt, 1.6);
      const vi = max(0, w - V) * (1 - e.beta), wing = .089 * min(1.7, pow((V + 1.6 * vi) / max(28, V), 2) - 1) * sstep(12, 32, V); if (wing > 0) { B.pw += wing; B.Tl -= X * wing * B.cl * B.qb * s.ac.S; }
      B.Tl -= P / (max(40, e.prop) * 1.257); B.Tn -= max(0, T) * (.13 + 1.0 * sin(clamp(B.al + .05, 0, .3))); // torque rolls left, slipstream and P-factor pull the nose left
    } else { T = -qA * (.012 + .30 * (1 - e.feath)); e.tq = 0; }
    return T;
  }

  // ------------------------------------------------------------------ control laws → normalised surfaces
  // Three sources, one inner loop: AP/PILOT command (fcs.cmd, fresh), fly-by-wire / assist law, direct stick.
  /** control power left by the hydraulics: 1 healthy, .42 without any pressure; the ATR's controls are moved by hand and need none */
  const hydF = (s, k) => k.man || !(s.hyd < 1) ? 1 : .42 + .42 * clamp(s.hyd, 0, 1);
  /** highest thrust lever, 0 when no engine runs (a forgotten open lever must not switch the landing help off) */
  const levMax = s => { let v = 0; for (let i = 0; i < s.eng.length; i++) if (s.eng[i].run) v = max(v, +s.ctl.thr[i] || 0); return v; };
  function control(s, k, f, dt, A) {
    const c = s.ctl, a = s.ac, qS = max(120, B.qb) * a.S, V = max(30, B.V), Vg = max(30, hypot(s.vx, s.vy, s.vz)), g = G0;
    const C = f.cmd, ap = C.on && s.t - C.t < .3 && !s.crash, as = clamp(level(), 0, 1), law = a.fbw ? 1 : as;
    const air = !s.gnd, ph = A.roll, th = A.pitch, ga = asin(clamp(s.vy / Vg, -1, 1));
    const ail = clamp(+c.ail || 0, -1, 1), ele = clamp(+c.ele || 0, -1, 1), ped = clamp(+c.rud || 0, -1, 1);
    const cph = max(.45, cos(ph)), nReq = cos(ga) / cph;
    f.na = max(.8, qS * B.sl / (s.mass * g)); f.la = clamp(f.na * g / Vg, .25, 2.5);
    if (air) f.at = lp(f.at, clamp((th - ga) - (s.nz - nReq) / f.na * cph, -.1, .3), dt, ap && C.k > 1.5 ? .35 : .8); else f.at = clamp((1.0 / f.na) * 1 - .02, .02, .16);
    const eff = clamp(1 - .35 * sstep(.8, .95, B.M), .5, 1) * hydF(s, k);
    const qf = min(1, 3300 / max(1, B.qb)), feel = min(1, qf * 1.0), aF = min(1, (k.aq || 5400) / max(1, B.qb)), rF = min(1, (k.rq || 4300) / max(1, B.qb)), acro = k.gcmd && as < .9 && !ap ? 1 : 0, tame = acro ? clamp(as / .76, 0, 1) : 0; // acro: the display jet obeys the stick with g and roll rate, in 'orta' tamer

    // --- pitch
    let thd = 0, useLaw = law, fl = 0, flG = 0, qx = 0, psk = 1; const LR = as > .5 && !ap ? landRel(s, f) : null;
    if (ap) {
      if (C.m === 'q') thd = C.q; else if (C.m === 'th') thd = clamp(1.3 * (C.th - th), -C.nzl * g / V - .012, C.nzl * g / V + .012);
      else { const gt = C.gam + C.gdot / f.la + f.at; thd = clamp(C.k * (gt - th), -C.nzl * g / V * 1.7, C.nzl * g / V * 1.7) + C.gdot; }
      useLaw = 1; f.gref = ga; f.pref = ph; f.act = 0; f.thref = th; f.vtrim = s.ias;
    } else if (!air) {                                              // ground: rate demand while rotating, gentle nose lowering
      const lo = s.wow[0] ? 0 : -.026, tl = (as > .5 && s.ias < vsKt(s, f.fi) * 1.05 ? 3 : k.tail - 1.6) * D2R; thd = ele > .04 ? min(ele * .072, 1.2 * (tl - th)) : ele < -.04 ? ele * .06 : (f.gnd < 2.5 && f.wasFast < 1 && s.wow[0] ? 0 : lo);
      if (s.wow[0] && ele < .04) useLaw = 0;                         // nose wheel down: nothing to do
      f.gref = ga; f.thref = th; f.pref = ph;
    } else if (acro && !(s.gearPos > .5 && s.ra < 60)) { // stick = g. Hands off: up to about 60° of bank the flight path is held, beyond that the nose stays where it points
      const e = sign(ele) * pow(abs(ele), 1.35), bk = sstep(58, 74, abs(ph) * R2D); psk = 1 - bk; if (abs(e) > .012) { qx = 1.13 * e * (e > 0 ? lerp(k.nzp - 1, 3, tame) : lerp(1 - k.nzm, 1.6, tame)) * g / V; f.gref = ga; }
      else { if (f.act) f.gref = ga; const gd_ = as > .4 && s.ra > 45 && raGl(s); if (gd_) f.gref = approach(f.gref, ga + clamp((s.ias - gd_.spdT) * .0032 + (f.acc || 0) * .058, -.08, .05), .05 * dt); f.gref = clamp(f.gref, ga - .06, ga + .06); if (abs(th) < 1) thd = clamp(1.1 * (f.gref + f.at - th), -.12, .12) * psk; } f.act = abs(e) > .012 ? 1 : 0; f.thref = th;
      const vm = FDM.vmoNow(s); if (s.ias > vm + 4) qx = max(qx, .02);
    } else {
      const e = sign(ele) * pow(abs(ele), 1.25), nu = lerp(a.fbw ? 1.15 : 1, .55, as), nd = lerp(a.fbw ? .85 : .8, .45, as);
      let rate = e * (e > 0 ? nu : nd) * g / V * (s.ias < 170 ? 1.0 : 1);
      if (LR && s.ra < 300 && LR.d < 6000 && s.gearPos > .5 && levMax(s) < .7) rate *= .6; // calmer nose close to the ground
      if (abs(e) > .015) { f.gref += rate * dt; f.gref = clamp(f.gref, ga - .06, ga + .06); f.act = 1; }
      else { if (f.act) { f.gref = ga + clamp(f.gref - ga, -.02, .02); f.act = 0; } f.gref = clamp(f.gref, ga - .09, ga + .09); }
      if (s.type === 'b77w' && as < .5) { const dt_ = c.trim - f.ltrim; f.vtrim = f.vtrim ? f.vtrim - dt_ * 160 : s.ias; f.gref += clamp((s.ias - f.vtrim) * .00011, -.004, .004) * dt; }
      const gd_ = air && as > .4 && raGl(s); if (gd_ && s.ra > 45 && abs(e) < .015) { const gT = ga + clamp((s.ias - gd_.spdT) * .0032 + (f.acc || 0) * 1.94 * .03, -.07, .05); f.gref = approach(f.gref, gT, (.008 + .03 * as) * dt); } // no thrust left: the help holds the best glide speed, not the flight path
      f.gref = clamp(f.gref, -.28, .45);
      const raF = s.ra;
      if (LR && abs(e) < .02 && LR.d > 250 && LR.d < 14000 && s.gearPos > .5 && raF > 60) { const w = 2 * as - 1, gT = -LR.tg * LR.va / Vg - clamp(LR.e * .1, -2.2, 2.2) / Vg; if (abs(LR.e) < 25 + LR.d * .012) f.gref += clamp(gT - f.gref, -.004, .004) * w * dt * 1.5; } // gentle pull towards the glide path
      if (LR && raF < 400 && LR.d < 3500 && LR.d > -LR.r.len * .6 && abs(LR.y) < 60 && s.gearPos > .5 && levMax(s) < .7) { const w = 2 * as - 1, b = lerp(.035, .02, w), gT = -LR.tg * LR.va / Vg - clamp(LR.e * .1, -1, 1.5) / Vg; const lo = gT - b, hi = raF < 250 ? min(max(gT, ga) + lerp(.09, .03, w), raF < 150 ? lerp(.03, .004, w) : .05) : 9; if ((f.gref < lo + .002 && rate < 0) || (f.gref > hi - .002 && rate > 0)) rate = 0; f.gref = clamp(f.gref, lo, hi); } // no dive and no balloon close to the ground
      if (as > .4 && raF < 70 && (s.vs < 0 || f.fl) && (ele > -.3 || as > .7) && (s.gearPos > .5 || !s.eng.some(e => e.run)) && levMax(s) < .6) { // beginner's flare help: softens the sink, does not remove it, and damps over-controlling
        const h = max(0, raF * FT), v0 = lerp(2.3, 1.05, (as - .4) / .6), vsm = -(max(0, h + s.vy * .4) / 3 + v0); if ((vsm > s.vy - .15 || f.fl || (as > .9 && h < 11 && levMax(s) < .35)) && h < 16) { fl = f.fl = 1; const top = -.5 - .2 * max(0, h - .6) + (1 - as) * 3; f.gref = clamp(f.gref, vsm / Vg, max(vsm + .1, top) / Vg); flG = clamp(h > .3 ? -s.vy / 3 / Vg : 0, 0, .03); } } else f.fl = 0;
      if (a.fbw && raF < 50 && as < .5) f.gref -= .0022 * dt * (ele < .05 ? 1 : 0); // Airbus-like flare mode: nose wants to go down
      const gdot = (abs(e) > .015 && !(fl && as > .7) ? rate : 0) + flG; thd = clamp((fl ? 2 : 1.25) * (f.gref + gdot / f.la + f.at - th) + gdot, -.16, .16);
      // attitude protections
      const vs1 = vsKt(s, f.fi), tm = clamp(4 + (s.ias / vs1 - 1.1) * 55, 4, lerp(27, 17, as)) * D2R; const te = as > .4 && raF < 60 && s.vs < 0 && s.gearPos > .5 ? min(tm, (k.tail - 2.8) * D2R) : tm; if (th > te) thd = min(thd, 1.0 * (te - th)); // pitch ceiling falls with speed; near the ground it keeps the tail clear
      if (th < -13 * D2R) thd = max(thd, 1.0 * (-13 * D2R - th));
      // overspeed protection
      const vm = FDM.vmoNow(s); if (s.ias > vm + 4) thd = max(thd, clamp((s.ias - vm - 4) * .0012, 0, .02) + (ele < 0 ? 0 : thd));
    }
    if (acro && air) f.pro = 1; else f.pro = 0;
    if (useLaw > 0 && air && !acro) { // alpha and load-factor protection, expressed as limits on the attitude rate
      const vq = clamp((s.ias / vsKt(s, f.fi) - 1.06) / .1, 0, 1), am = B.as - lerp(.095, .052, ap ? 1 : vq), nM = k.gcmd ? 3.6 : s.ctl.flap ? 1.9 : 2.4, gd = g / Vg * (s.nz * cos(ph) - cos(ga)), amax = min(am, B.al + (nM - s.nz) / f.na), amin = B.al - (s.nz + (s.ctl.flap ? 0 : .8)) / f.na;
      thd = clamp(thd, max(-.3, 1.6 * (amin - B.al) + gd), max(-.12, 1.6 * (amax - B.al) + gd)); s.aprot = B.al > am - .02 ? 1 : 0;
    } else if (!acro) s.aprot = 0;
    const cth = max(.2, cos(th)), psd = air ? g * tan(clamp(ph, -1.1, 1.1)) / Vg * psk : 0; let qd = thd * cos(ph) + psd * cth * sin(ph) + qx;
    if (f.pro) { const am = B.as - .05, g0 = g / V * (s.nz - cos(th) * cos(ph)); qd = clamp(qd, 3 * (max(-.22, B.al - (s.nz - k.nzm) / f.na) - B.al) + g0, 3 * (min(am, B.al + (k.nzp - s.nz) / f.na) - B.al) + g0); s.aprot = B.al > am - .02 ? 1 : 0; } // load factor and angle of attack limiter
    const Iy = B.Iy, qSc = qS * k.mac, cmL = (Iy * clamp((k.qg || 3.6) * (qd - s.wq), -(k.qa || .5), k.qa || .5) + (B.Ix - B.Iz) * s.wp * s.wr - f.Mg - B.Mth) / qSc - B.cmr - k.cmt * c.trim * eff - k.cmq * s.wq * k.mac / (2 * V);
    const eL = clamp(cmL / (k.cme * eff), -1, 1), eD = clamp(sign(ele) * pow(abs(ele), 1.3) * feel, -1, 1);
    const eT = useLaw >= 1 ? eL : lerp(eD, eL, useLaw);
    // auto trim (law, assist, AP) – offloads the elevator slowly
    if (air && (ap || law > .3)) { c.trim = clamp(c.trim + clamp(f.ele * k.cme / k.cmt * .9, -.09, .09) * dt * (s.ra < 50 && !ap ? 0 : 1), -1, 1); }
    f.ltrim = c.trim;

    // --- roll
    const pmax = k.prate * D2R; let pd, rl = law;
    if (ap) { pd = clamp(1.15 * (C.rol - ph), -(C.pmax || .12), C.pmax || .12); rl = 1; }
    else if (!air) { pd = clamp(ail * pmax * (as > .5 ? .2 : .7) - .9 * ph, -.15, .15); } // with help the same keys steer the nose wheel
    else if (acro) { const r = lerp(250, 110, tame) * D2R * clamp(s.ias / 230, .25, 1) * (1 - .5 * sstep(.12, .36, B.al)) * (s.gearPos > .5 ? .45 * (.16 + .84 * sstep(5, 90, s.ra)) : 1); f.trk = undefined;
      if (abs(ail) > .03) { pd = sign(ail) * pow(abs(ail), 1.35) * r; f.pref = ph + s.wp * .04 + s.wp * abs(s.wp) / 34; } else if (abs(th) < 1) { const d = wrap180((f.pref - ph) * R2D) * D2R; if (abs(ph) < .07 && abs(f.pref) < .09) f.pref = approach(f.pref, 0, .05 * dt); pd = clamp(2.4 * d, -.8, .8); } else { pd = 0; f.pref = ph; } rl = 1; }
    else {
      const r = lerp(pmax, .62 * pmax, as), bl = lerp(33, 30, as) * D2R, bm = lerp(a.fbw ? 66 : 60, 38, as) * D2R;
      if (abs(ail) > .03) { f.pref = clamp(f.pref + ail * r * dt * (LR && as > .9 && s.ra < 70 && LR.d < 400 ? .4 : 1), ph - .22, ph + .22); f.trk = undefined; } else { f.pref = clamp(f.pref, ph - .2, ph + .2); const over = abs(f.pref) - bl; if (over > 0) f.pref -= sign(f.pref) * min(over, .09 * dt); else if (as > .3 && (abs(f.pref) < 5 * D2R || f.trk !== undefined)) { // wings level: hold the ground track, and near a runway slide gently onto its centreline
          let tk = 0; if (as > .5 && Vg > 50) { if (f.trk === undefined && abs(ph) < 2.5 * D2R) f.trk = s.trk; if (f.trk !== undefined) { if (LR && LR.d < 14000 && LR.d > -LR.r.len && abs(wrap180(s.trk - LR.hdg)) < 14 && abs(LR.y) < 60 + max(0, LR.d) * .05) f.trk = LR.hdg - clamp(LR.y * .07, -5, 5); tk = clamp(wrap180(f.trk - s.trk) * 1.1, -7, 7) * D2R - f.sy * (s.ra < 60 ? 1 : 0); } } f.pref = approach(f.pref, tk, .06 * dt); } }
      if (air && as > .4 && abs(ail) <= .03 && raGl(s)) { const b = clamp(AP.fdCmd.rol, -27, 27) * D2R; if (s.ra < 170 || abs(b - ph) < .22 || as > .9 && b * ph > 0 && abs(ph) > .1) { f.trk = undefined; f.pref = approach(clamp(f.pref, ph - .1, ph + .1), b, .16 * as * dt); } } // keeps the turn the player has begun, wings level close to the ground
      const lw = LR && as > .9 && s.ra < 70 && s.vs < 200 && LR.d < 400 && LR.d > -LR.r.len && abs(LR.y) < 70; if (lw) f.pref = approach(f.pref, clamp(-(LR.y * .55 + LR.vy * 2.2), -6.5, 6.5) * D2R, .14 * dt); // over the runway: lean gently back to the centreline
      f.pref = clamp(f.pref, -bm, bm); pd = clamp((abs(ail) > .03 ? ail * r * (lw ? .4 : 1) : 0) + 1.3 * (f.pref - ph), -r * 1.3, r * 1.3);
      if (abs(ph) > bm) pd = clamp(1.2 * (sign(ph) * bm - ph), -.2, .2);
    }
    const qSb = qS * a.span, aeff = k.cla * aF * eff;
    const aL = clamp(((B.Ix * clamp((k.pg || 3) * (pd - s.wp), -(k.pa || .7), k.pa || .7) + (B.Iz - B.Iy) * s.wq * s.wr - B.Tl - (air ? 0 : clamp(f.Lg, -.3 * aeff * qSb, .3 * aeff * qSb))) / qSb - B.clr) / aeff, -1, 1);
    const aD = clamp(ail, -1, 1) * (!air && abs(ail) > .08 && abs(ail - c.rud) < .03 ? .2 : 1); /* arrow keys on the ground send the same to pedals and ailerons: meant is steering */ const aT = rl >= 1 ? aL : lerp(aD, aL, rl);

    // --- yaw
    const rco = g / Vg * sin(ph) * cth + s.wp * sin(B.al) + B.cy * qS / (s.mass * Vg); let rT;
    const neff = k.cnr * eff;
    if (air) {
      const full = ap || k.gcmd ? 1 : as, dcr = LR && s.ra < 38 && s.vs < 0 && LR.d < 300 && abs(wrap180(s.hdg - LR.hdg)) < 20 ? clamp((B.be + wrap180(s.hdg - LR.hdg) * D2R) * .75, -.2, .2) : 0, bt = ap ? C.bet : (f.dc = lp(f.dc || 0, dcr, dt, .7)) - ped * 9 * D2R * (1 - .5 * min(1, B.qb / 12000)), rd = rco + 1.0 * (B.be - bt);
      const rL = clamp(((B.Iz * clamp(2.2 * (rd - s.wr), -.3 * (k.pa || 1), .3 * (k.pa || 1)) - B.Tn) / qSb - B.cnr0) / neff, -rF, rF);
      const yd = clamp(1.8 * (rco - s.wr) * min(3, V / 60), -.3, .3) * rF, rD = clamp(ped * rF + yd, -1, 1);
      rT = lerp(rD, rL, full);
    } else rT = clamp(ped * (k.gcmd ? clamp(2600 / max(1, B.qb || 0), .1, 1) : 1) - (k.gcmd ? clamp(s.wr * 4, -.8, .8) : 0) + (f.gr = LR && s.gs > (a.mtow < 30000 ? 5 : 25) && abs(ped) < .05 && abs(LR.y) < LR.r.w && abs(wrap180(s.hdg - LR.hdg)) < 15 ? clamp((wrap180(LR.hdg - clamp(LR.y * 21 / max(30, Vg), -5, 5) - s.hdg) - LR.vy / Vg * R2D * .3) * .15 - s.wr * 2 - B.Tn / max(1e5, qS * a.span * k.cnr) * .8, -1, 1) : 0) + clamp(-s.wr * 1.5, -.2, .2) * (ap || as > .5 ? 1 : 0), -1, 1);

    // --- actuators
    const ra = (k.act || 2.4) * dt * (.3 + .7 * hydF(s, k)); f.ele = approach(f.ele, eT, ra); f.ail = approach(f.ail, aT, ra * 1.3); f.rud = approach(f.rud, rT, ra);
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
    const g = f.LR; if (!g) return null; const o = LRo, dx = s.x - g.r.x, dz = s.z - g.r.z, al = dx * g.ux + dz * g.uz; o.r = g.r; o.hdg = g.hdg; o.tg = tan(((g.r.ils && g.r.ils.gs) || 3) * D2R); o.d = -al; o.y = -dx * g.uz + dz * g.ux; o.va = s.vx * g.ux + s.vz * g.uz; o.vy = -s.vx * g.uz + s.vz * g.ux; o.e = s.y - s.ac.yG - GEO.plane(g.a, g.r.x + g.ux * 290, g.r.z + g.uz * 290) - (290 - al) * o.tg; return o;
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
  const NONE = {};
  function step(dt) {
    const s = S; if (!(dt > 0)) return; if (dt > .0251) { const n = Math.ceil(dt / .02); for (let i = 0; i < n; i++) step(dt / n); return; }
    const k = K[s.type], a = s.ac, f = fcs(s), c = s.ctl;
    s.t += dt; f.n++;
    if (s.crash) { wreck(s, k, f, dt); return; }
    // remember a good state for the NaN guard
    if (f.n % 25 === 1) f.ok = [s.x, s.y, s.z, s.vx, s.vy, s.vz, s.q.x, s.q.y, s.q.z, s.q.w, s.wp, s.wq, s.wr];
    for (const n of ['ail', 'ele', 'rud', 'brk', 'spd', 'rev', 'steer', 'trim', 'flap']) if (!(c[n] === +c[n] && isFinite(c[n]))) c[n] = 0;

    // --- slow systems
    const sy = s.sys, fails = sy && sy.fails || NONE, press = k.nohyd ? 1 : sy && sy.hyd && sy.hyd.length ? max(...sy.hyd) : s.hyd < 1 ? s.hyd : 1; // hydraulic pressure 0..1 for flaps, gear and brakes
    B.ice = iceOf(s); f.press = press;
    const fT = clamp(Math.round(c.flap), 0, a.flaps.length - 1), jam = fails.flap ? 0 : press > .5 ? 1 : press > .12 ? .35 : 0; s.flapJam = jam < .05 && abs(fT - f.fi) > .05 ? 1 : 0;
    f.fi = approach(f.fi, fT, dt * (a.ab ? .6 : f.fi < 1 ? .28 : .22) * jam); s.flapIdx = f.fi; s.flapDeg = tab(a.flaps, f.fi); s.flapPos = s.flapDeg / a.flaps[a.flaps.length - 1]; s.slatPos = clamp(f.fi, 0, 1);
    if (a.gearFix) c.gear = s.gearPos = 1; const gMan = !a.gearFix && sy && sy.gearMan, gBad = !gMan && !a.gearFix && (fails.takim || press < .12) ? 1 : 0; s.gearJam = gBad && s.gearPos !== (c.gear ? 1 : 0) ? 1 : 0; // by hand the gear falls down by its own weight and cannot be raised again
    const gT = gMan ? 1 : gBad ? s.gearPos : c.gear ? 1 : (s.gnd ? s.gearPos : 0); if (gT !== s.gearPos && s.gearTgt !== gT) { EV.emit('gear', gT ? 'down' : 'up'); } s.gearTgt = gT; s.gearPos = approach(s.gearPos, gT, dt / (gMan ? 17 : a.ab ? 4.5 : gT ? 11 : 9));
    if (fT !== f.fSel) { if (f.fSel !== undefined) EV.emit('flap', fT); f.fSel = fT; }
    // ground spoilers: armed, both mains down, levers closed
    const idleLev = levMax(s) < .12;
    if (s.gnd && c.arm && idleLev && ((f.landed && s.gs > 50 && ((s.wow[1] && s.wow[2]) || f.gnd > .3)) || f.rto)) c.spd = 1;
    if (s.gnd && levMax(s) > .35 && c.spd > 0) c.spd = 0;
    s.spoil = k.nsb ? 0 : approach(s.spoil, s.gnd ? c.spd : c.spd * .62 * (f.fi > 5 ? .5 : 1), dt / 1.1);
    s.mass = s.zfw + s.fuel + B.ice * .012 * a.mtow;

    // --- air data
    mat(s.q); WX.at(s.y, E); E.sig = E.rho / RHO0;
    if (f.n % 4 === 1 || s.ra < 200) f.hg = GEO.h(s.x, s.z);
    const hw = s.y - f.hg - a.yG, low = clamp(hw / 45, .12, 1), tk = WX.k || WX.turb || 0, tt = WX._n + s.t * 0;
    f.gu = lp(f.gu, WX.gx, dt, .25); f.gv = lp(f.gv, WX.gz, dt, .25); f.gw = lp(f.gw, WX.gy * low, dt, .22);
    const rg = tk * (sin(tt * 1.13 + 2) + .8 * sin(tt * 2.57) + .5 * sin(tt * 4.9 + 1)) * .035 * min(1, 36 / a.span) * clamp(hw / 15, .1, 1); if (f.n % 3 === 0) { const w = !s.gnd && typeof TRAFIK !== 'undefined' && TRAFIK.wake ? TRAFIK.wake(s.x, s.y, s.z) : null; f.wkR = w ? clamp(+w.roll || 0, -1.5, 1.5) : 0; f.wkG = w ? clamp(+w.g || 0, -1, 1) : 0; } // wake of another aircraft: roll −1..1 = up to 0.45 rad/s of rolling air for a 36 m wing, g = jolts
    f.gp = lp(f.gp, rg + (f.wkR ? f.wkR * .45 * clamp(36 / a.span, .4, 1.6) : 0), dt, .2); s.wake = lp(s.wake || 0, abs(f.wkR || 0), dt, .5);
    const ax = s.vx - E.wx - f.gu, ay = s.vy - f.gw, az = s.vz - E.wz - f.gv;
    if (f.wkG) f.gw += f.wkG * max(30, B.V || 0) / max(3, f.na) * dt / .22; const v = m[0] * ax + m[3] * ay + m[6] * az, up = m[1] * ax + m[4] * ay + m[7] * az, bk = m[2] * ax + m[5] * ay + m[8] * az, u = -bk, w = -up;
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
      if (f.sPrev <= .15) f.drop = ((f.n * 7919 + ((s.x * 13) | 0)) & 1) ? 1 : -1; B.clr += f.drop * (k.drp || .011) * B.stall * (1 + .6 * sin(s.t * 2.3)); B.cmr += .012 * B.stall * sin(s.t * 21); }
    f.sPrev = B.stall; s.stall = B.stall;
    engines(s, k, dt); B.Mth = B.T * -a.engY * .55; if (B.pw) B.cl *= 1 + B.pw;
    control(s, k, f, dt, A);

    // --- forces, body frame (forward, right, up) → world
    const L = B.cl * qS, D = B.cd * qS, ca = cos(B.al), sa = sin(B.al), Fr = B.cyT * qS, Fu = L * ca + D * sa, Ff = L * sa - D * ca + B.T;
    f.epot = lp(f.epot, clamp((B.T * ca - D) / (mm * G0), -.6, .6), dt, .7); f.drag = lp(f.drag, D, dt, .8); f.sy = lp(f.sy, Fr / (mm * G0), dt, .3);
    FR.x = m[0] * Fr + m[1] * Fu - m[2] * Ff; FR.y = m[3] * Fr + m[4] * Fu - m[5] * Ff - mm * G0; FR.z = m[6] * Fr + m[7] * Fu - m[8] * Ff;
    ML = B.croll * qS * a.span + B.Tl; MF = B.cm * qS * k.mac + B.Mth; MN = B.cn * qS * a.span + B.Tn; const MF0 = MF, ML0 = ML;
    const anx = Ff / (mm * G0), any = Fr / (mm * G0), anz = Fu / (mm * G0); let gx = FR.x, gy = FR.y, gz = FR.z;

    // --- ground contact
    const wasG = s.gnd; let Nsum = 0, Nm = 0; s.wow[0] = s.wow[1] = s.wow[2] = 0; f.rough = lp(f.rough, 0, dt, .3);
    if (hw < 8 + abs(sin(A.roll)) * a.span / 2) contact(s, k, f, dt, A, FR);
    else { f.cp[0] = f.cp[1] = f.cp[2] = 0; s.comp[0] = s.comp[1] = s.comp[2] = 0; f.lock = 0; f.belly = 0; }
    f.Mg = lp(f.Mg, MF - MF0, dt, .04); f.Lg = ML - ML0;
    // alpha floor: protected aircraft (and the beginner's assist) add full thrust when much too slow
    f.alT = B.al > B.as - .06 ? (f.alT || 0) + dt : 0;   // time near the stall: one gust at a normal speed is not 'too slow'
    if (!s.gnd && s.ra > 100 && (a.fbw && !k.gcmd || level() > (k.gcmd ? .9 : .5)) && s.eng.some(e => e.run)) { const vf = vsKt(s, f.fi); if (!s.floor && (s.ias < vf * 1.07 || f.alT > (s.ias > vf * 1.16 ? 1.2 : .15))) { s.floor = 1; EV.emit('note', { txt: 'Hız çok düştü: uçak kendisi tam güç verdi. Burnu indir.', k: 'uyari' }); } else if (s.floor && s.ias > vf * 1.2) s.floor = 0; } else s.floor = 0;
    const tnx = FR.x - gx, tny = FR.y - gy, tnz = FR.z - gz;       // contact force only
    // load factors (specific force in body axes)
    const cr = (m[0] * tnx + m[3] * tny + m[6] * tnz) / (mm * G0), cu = (m[1] * tnx + m[4] * tny + m[7] * tnz) / (mm * G0), cb = (m[2] * tnx + m[5] * tny + m[8] * tnz) / (mm * G0);
    s.nx = anx - cb; s.ny = any + cr; s.nz = lp(s.nz, anz + cu, dt, .06);

    // --- integrate (semi-implicit)
    if (f.lock) { s.vx = 0; s.vz = 0; FR.x = FR.z = 0; MN = 0; s.wr = 0; }
    const im = dt / mm; s.vx += FR.x * im; s.vy += FR.y * im; s.vz += FR.z * im;
    const vx_ = k.wave ? 680 : 400; if (s.vx * s.vx + s.vz * s.vz + s.vy * s.vy > vx_ * vx_) { const j = vx_ / hypot(s.vx, s.vy, s.vz); s.vx *= j; s.vy *= j; s.vz *= j; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    const { wp, wq, wr } = s, { Ix, Iy, Iz } = B;
    s.wp = clamp(wp + (ML - (Iz - Iy) * wq * wr) / Ix * dt, -6, 6); s.wq = clamp(wq + (MF - (Ix - Iz) * wp * wr) / Iy * dt, -1.5, 1.5); s.wr = clamp(wr + (MN - (Iy - Ix) * wp * wq) / Iz * dt, -1.5, 1.5);
    // q' = ½ q ⊗ ω, ω(body x,y,z) = (pitch, −yaw, −roll)
    const q = s.q, ox = s.wq * dt / 2, oy = -s.wr * dt / 2, oz = -s.wp * dt / 2, { x, y, z, w: qw } = q;
    q.x += qw * ox + y * oz - z * oy; q.y += qw * oy + z * ox - x * oz; q.z += qw * oz + x * oy - y * ox; q.w += -x * ox - y * oy - z * oz;
    const ql = 1 / hypot(q.x, q.y, q.z, q.w); q.x *= ql; q.y *= ql; q.z *= ql; q.w *= ql;
    if (!isFinite(s.x + s.y + s.z + s.vx + s.vy + s.vz + q.w + s.wp + s.wq + s.wr)) { const o = f.ok; FDM.nan = (FDM.nan || 0) + 1; [s.x, s.y, s.z, s.vx, s.vy, s.vz, q.x, q.y, q.z, q.w] = o; s.wp = s.wq = s.wr = 0; f.ele = f.ail = f.rud = 0; for (const n in f) if (typeof f[n] === 'number' && f[n] !== f[n]) f[n] = 0; s.nz = 1; s.fuel = isFinite(s.fuel) ? s.fuel : 1000; for (const e of s.eng) for (const n in e) if (typeof e[n] === 'number' && !isFinite(e[n])) e[n] = 0; }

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
    let br = clamp(c.brk, 0, 1) * (f.press < .3 ? .6 : 1); if (c.park) br = max(br, 1); // without pressure only the accumulator
    const vf = s.vx * sh - s.vz * ch;                              // forward ground speed
    if (c.abrk > 0 && (!k.nab || level() > .9) && br < .25 && s.gnd) { // the ATR has none: with full help the co-pilot brakes instead
      const land = f.landed && levMax(s) < .12 && f.cp[1] > 0 && f.cp[2] > 0, rto = c.abrk >= 3 && f.rto;
      if ((land || rto) && vf > .5) f.abOn = 1; if (levMax(s) > .25) f.abOn = 0;
      if (f.abOn && vf > .3) { const tg = rto ? 4.4 : [0, 1.5, 2.3, 3.4][clamp(Math.round(c.abrk), 0, 3)]; f.ab = clamp(f.ab + (tg + f.acc) * .35 * dt * 1.6, 0, 1); br = max(br, f.ab); } else if (vf <= .3 && f.abOn) br = max(br, .5);
    } else { f.ab = max(0, f.ab - 2 * dt); if (br >= .25 && f.abOn && !c.park) { f.abOn = 0; c.abrk = 0; } }
    // nose wheel: tiller fades with speed so that no turn exceeds ~0.2 g and the tyre does not slide on snow; pedals steer a little
    const lb = a.zM - a.zN, gr = lerp(.6, 1, clamp((s.mu - .4) / .3, 0, 1)), dMax = min(k.sta * D2R * gr, Math.atan(lb * 2.0 * gr / max(1, vf * vf))), want = clamp(clamp(c.steer, -1, 1) * k.sta * D2R + clamp(c.rud + (a.mtow < 30000 ? f.gr || 0 : 0), -1, 1) * (k.pst || 7) * D2R, -max(dMax, .5 * D2R), max(dMax, .5 * D2R));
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
      if (s.vs < (level() > .4 ? -780 : -620) || s.gs > 172 || abs(s.rol) > 9 || s.pit < 0 || s.pit > 15) crash(s, 'Uçak suya çarptı.'); else s.ditch = { vs: Math.round(s.vs), gs: Math.round(s.gs) };
    }
    if (s.ditch && !s.crash && hs < 2) { const q = s.ditch; crash(s, 'Uçak suya indi, yüzüyor.'); if (s.crash) { s.crash.hiz = q.gs; s.crash.vs = q.vs; s.crash.su = 1; } } // the flight ends here; ops.js scores it as a ditching
    if (s.surfK === 'land' && (anyN || f.belly)) field(s);
    if (s.arazi && !s.crash && hs < 2) { const q = s.arazi; crash(s, 'Uçak motorsuz araziye indi, herkes sağ.'); if (s.crash) { s.crash.hiz = q.gs; s.crash.vs = q.vs; s.crash.tarla = 1; } }
    if (s.surfK === 'land' && anyN && s.gs > 75 && !s.arazi) { f.off = (f.off || 0) + dt; if (f.off > 1.2 || s.vs < (level() > .4 && !s.eng.some(e => e.run) ? -900 : -700)) crash(s, 'Uçak pist dışında araziye indi.'); }
  }
  /** engines dead, a gentle touchdown on even ground: a field landing can be survived (more forgiving with help) */
  function field(s) {
    if (s.arazi || s.crash || s.surfK !== 'land' || s.gs < 20 || s.gs > 172 || abs(s.rol) > 9 || s.vs < (level() > .4 ? -900 : -560) || s.eng.some(e => e.run && e.fail < 1)) return;
    const sx = sin(s.trk * D2R), sz = -cos(s.trk * D2R), H = (u, w) => GEO.h(s.x + sx * u - sz * w, s.z + sz * u + sx * w); if (abs(H(80, 0) - H(-80, 0)) < 7 && abs(H(0, 25) - H(0, -25)) < 3.5) s.arazi = { vs: Math.round(s.vs), gs: Math.round(s.gs) };
  }
  /** airframe strike bookkeeping */
  function hit(s, f, what, vn, sp, sk, A) {
    const rol = abs(A.roll * R2D);
    if (sk === 'water') { if (sp > 20 && (vn > 3.4 || sp > 90 || rol > 11)) crash(s, 'Uçak suya çarptı.'); return; }
    if (sk === 'land') field(s);
    if (sk === 'land' && s.arazi && vn < 4.5 && rol < 16) return; if (sk === 'land' && sp > 35) return crash(s, 'Uçak araziye çarptı.');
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
    for (const e of s.eng) { e.run = e.lit = e.start = e.auto = 0; e.on = e.was = 0; if (e.fuel !== undefined) e.fuel = 0; if (e.prop) e.prop = lp(e.prop, 0, dt, .4); if (e.rpm) e.rpm = lp(e.rpm, 0, dt, .3); e.ab = 0; e.n1 = lp(e.n1, 0, dt, 1); e.n2 = lp(e.n2, 0, dt, 1); e.ff = 0; e.rev = 0; e.thr = 0; }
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
  const vsKt = (s, fi) => { const k = K[s.type]; return sqrt(2 * s.mass * G0 / (RHO0 * s.ac.S * tab(k.clm, fi) * (1 - .26 * iceOf(s)))) / KT; };
  const iceOf = s => s.sys && s.sys.ice > 0 ? min(1, s.sys.ice) : 0;
  /** present maximum operating speed in IAS (VMO or MMO), kt */
  function vmoNow(s = S) { return min(s.ac.vmo, E.p ? mach2cas(s.ac.mmo, E.p) : s.ac.vmo); }
  /** V speeds in kt for the present mass; toF/ldF optional flap indices */
  function vspeeds(s = S, toF, ldF) {
    const a = s.ac, t = toF ?? (s.ctl.flap > 0 && s.gnd && s.ctl.flap < a.ldFlap ? s.ctl.flap : a.toFlap), l = ldF ?? a.ldFlap, v0 = vsKt(s, 0), k = K[s.type], rk = k.refk || 1.23, gn = k.grn || 1.4, v2 = max(vsKt(s, t) * (k.v2k || 1.13), k.v2min || (a.mtow > 50000 ? 118 : 0)), vr = k.vrk ? vsKt(s, t) * k.vrk : v2 * .965, vref = vsKt(s, l) * rk;
    const fs = a.flaps.map((_, i) => ({ i, n: a.flapN[i], vs: vsKt(s, i), man: i ? vsKt(s, i) * (i >= l ? rk : max(1.30, rk + .06)) : v0 * gn, vfe: a.vfe[i] }));
    const wa = clamp(WX.wind / 2, 5, 15), ad = a.mtow < 5000 ? 1 + wa * .25 : 5 + wa * .35, R = Math.round;
    return { v1: R(a.nEng < 2 ? vr : vr * .975), vr: R(vr), v2: R(v2), vref: R(vref), vapp: R(vref + min(ad, 12)), vls: R(vsKt(s, fcs(s).fi) * (fcs(s).fi > l - .5 ? rk : rk + .02)), vs1g: R(vsKt(s, fcs(s).fi)), vmax: R(limits(s).vmax), green: R(v0 * gn), flapSpeeds: fs };
  }
  /** AP.glide while every engine is dead and a person flies, else null */
  const raGl = s => typeof AP !== 'undefined' && AP.glide && AP.glide.on && AP.glide.spdT && !s.eng.some(e => e.run && e.fail < 1) ? AP.glide : null;
  function limits(s = S) {
    const f = fcs(s), a = s.ac, vm = vmoNow(s), sel = max(Math.ceil(f.fi - .02), 0); let v = vm; if (sel > 0) v = min(v, a.vfe[min(sel, a.vfe.length - 1)]); if (s.gearPos > .02) v = min(v, K[s.type].vle);
    return { vmo: vm, vfe: sel ? a.vfe[sel] : a.vmo, vle: K[s.type].vle, vmax: v, mmo: a.mmo, aoaMax: (B.as || .26) * R2D, vs1g: vsKt(s, f.fi) };
  }

  // ------------------------------------------------------------------ warnings, callouts, touchdown
  /** fuel burnt in one hour of cruise, kg: the low-fuel warning comes at 40 minutes (the light aircraft and the F-16: 30) */
  const BURN = { b738: 2350, a20n: 2050, b77w: 7600, a359: 5900, b748: 10200, at76: 640, a388: 12800, glf6: 1350, c172: 28, f16: 2200 };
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
      const vc = k.vsC || 1080; if (vsf < -vc) crash(s, 'İniş çok sertti: dakikada ' + Math.round(-vsf) + ' feet ile yere çarptı.');
      else if (vsf < -550 && s.pit < -5) crash(s, 'Uçak burun üstü yere çarptı.');
      else if (abs(s.rol) > 21) crash(s, 'Uçak yana yatık halde yere çarptı.');
    }
    if (con) f.con = 1; else if (f.air > .3) f.con = 0; f.vyp = s.vy;
    if (s.td && s.t - f.tdT < .9) s.td.nz = max(s.td.nz, +s.nz.toFixed(2));
    if (!s.gnd && s.ra > 400) f.landed = 0;
    // structure
    const nzB = !s.gnd && (s.nz > (k.nzU || 3.9) || s.nz < (k.nzL || -1.9)); f.over = nzB ? f.over + dt : max(0, f.over - dt); if (f.over > .25) crash(s, 'Yapısal aşırı yük: kanatlar dayanamadı.');
    const lm = limits(s); f.os = s.ias > lm.vmo * 1.2 ? (f.os || 0) + dt : max(0, (f.os || 0) - dt); if (f.os > 2.5) crash(s, 'Aşırı hız yüzünden yapı hasar gördü.');
    // buffet for camera shake: stall, Mach, spoilers, runway
    s.buffet = clamp(sstep(.06, .5, B.stall) + sstep(s.ac.mmo + .01, s.ac.mmo + .07, s.mach) * .8 + (B.al > .2 && s.ac.ab ? sstep(.2, .37, B.al) * .5 : 0) + s.spoil * .16 * min(1, B.qb / 9000) * (s.gnd ? 0 : 1) + s.gearPos * .05 * min(1, B.qb / 6000) * (s.gnd ? 0 : 1) + f.rough * .6, 0, 1);
    if (f.n % 5) return;
    // --- warnings, 10 Hz
    const air = !s.gnd && f.air > 1, d = -s.vs, lw = (k, on) => warn(s, k, on);
    lw('stall', air && s.ra > 5 && (B.al > B.as - .045 && (f.alT > .7 || s.ias < vsKt(s, f.fi) * 1.1) || B.stall > .1)); lw('overspeed', air && s.ias > lm.vmax + 5);
    lw('bank', air && abs(s.rol) > (s.ra < 150 ? 20 : s.ac.mtow < 5000 ? 48 : 42) && !(k.gcmd && level() < .9 && s.ra > 300)); lw('shear', air && s.ra < 1500 && WX.shear > .35);
    const stuck = !!s.sys && s.sys.flapStuck !== null && s.sys.flapStuck !== undefined, cfgL = s.ctl.flap >= max(1, s.ac.ldFlap - 1) || stuck && s.gearPos > .9, app = air && s.ra < 1000 && s.vs < -200;
    lw('gear', air && s.gearPos < .98 && ((s.ra < 700 && s.vs < -150 && (cfgL || s.ias < 190)) || (s.ra < 1200 && s.vs < -200 && cfgL)));
    lw('flap', app && s.ra < 500 && s.gearPos > .9 && !cfgL && s.ap.ver !== 'TOGA' && max(...s.ctl.thr) < .92);   // not in a go-around
    const sr = s.ra > 0 && s.ra < 2450 && d > 900 + s.ra * .62 * 1.25 + (s.ra > 500 ? 300 : 0) + (stuck ? 250 : 0) && s.ra > 25; lw('sinkrate', air && sr);
    // terrain ahead: 14 s along the path (not near a runway in landing configuration)
    let te = 0; if (air && s.ra < 4500) { const landing = s.gearPos > .9 && (s.ctl.flap >= min(2, s.ac.ldFlap) || stuck), near = GEO.near(s.x, s.z, 15000); if (!(landing && near)) for (let i = 1; i <= 4; i++) { const t = i * 5; if (GEO.h(s.x + s.vx * t, s.z + s.vz * t) + 70 * (near ? .4 : 1) > s.y + min(0, s.vy) * t && s.ra > 60 && !(near && s.vs > 200)) { te = t <= 10 ? 2 : max(te, 1); } } }
    lw('terrain', te >= 1); lw('pullup', te === 2 || (air && sr && d > 1500 + s.ra * 1.3));
    for (let i = 0; i < s.eng.length; i++) { const e = s.eng[i]; lw('fire' + i, e.fire > 0); lw('eng' + i, e.fail > 0 || (air && !e.run)); }
    lw('fuel', s.fuel < BURN[s.type] * (s.ac.mtow < 20000 ? .5 : .67)); lw('hyd', s.hyd < 1 && air && !k.nohyd);
    lw('config', s.gnd && !f.landed && max(...s.ctl.thr) > .6 && s.gs < 100 && (s.ctl.flap < min(1, s.ac.toFlap) || s.ctl.flap > max(s.ac.toFlap, s.ac.ldFlap - 1) || s.ctl.park || s.ctl.spd > .05));
    if (FDM.calls) callouts(s, f);
  }
  function callouts(s, f) {
    const C = f.calls, once = (k, on) => { if (on && !C[k]) { C[k] = 1; EV.emit('call', { k }); } };
    if (s.gnd) {
      if (max(...s.ctl.thr) > .5 && !f.landed) { if (s.gs > 40) { f.V = f.V && s.gs > 60 ? f.V : vspeeds(s); once('80', s.ias >= 80); if (s.ac.nEng > 1) once('v1', s.ias >= f.V.v1); once('rotate', s.ias >= f.V.vr); } C.to = 1; }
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
    s.x = o.x ?? s.x; s.z = o.z ?? s.z; const g = GEO.h(s.x, s.z), hdg = o.hdg ?? s.hdg; B.ice = iceOf(s); B.pw = B.Tl = 0; s.mass = s.zfw + s.fuel;
    if (o.flap !== undefined) c.flap = o.flap; if (o.gear !== undefined) c.gear = o.gear; if (o.onGround || a.gearFix) c.gear = 1;
    const f = fcs(s); f.hg = g; s.gearPos = c.gear ? 1 : 0; s.gearTgt = s.gearPos; f.fSel = c.flap; s.flapIdx = f.fi; s.flapDeg = a.flaps[c.flap]; s.flapPos = s.flapDeg / a.flaps[a.flaps.length - 1]; s.slatPos = min(1, c.flap);
    s.wp = s.wq = s.wr = 0; s.spoil = 0; c.spd = 0; c.rev = 0; s.push = 0; s.nz = 1; s.buffet = 0; s.stall = 0; s.floor = 0; c.ail = c.ele = c.rud = c.steer = 0;
    const engSet = (thr, on) => { for (let i = 0; i < s.eng.length; i++) { const e = s.eng[i]; c.thr[i] = thr; if (e.fail >= 1) continue; e.on = on ? 1 : 0; e.run = e.lit = e.was = e.on; e.auto = e.start = e.hot = 0; if (e.fuel !== undefined) e.fuel = e.on; e.rev = 0; if (k.Pw) { e.feath = on ? 0 : 1; e.dead = on ? 0 : 9; e.beta = o.onGround ? 1 : 0; e.prop = !on ? 0 : o.onGround ? 71 : c.flap ? 100 : 82; } const n = on ? idleN1(s, k, E.sig) + (k.n1t - idleN1(s, k, E.sig)) * dry(a, thr) : 0; e.ab = e.abT = 0; if (k.Pp) { e.rpm = on ? o.onGround ? 750 : 1100 + 1400 * thr : 0; e.prop = e.rpm / k.nR * 100; e.feath = 0; } e.n1 = n; e.n2 = on ? 61 + 39 * pow(clamp((n - k.n1i) / (k.n1t - k.n1i), 0, 1), .62) : 0; e.egt = on ? 440 : E.T - 273; e.ff = on ? k.ffi : 0; } };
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
  function toTrim(s) { const k = K[s.type], fi = s.ctl.flap || s.ac.toFlap; return clamp((-((k.cm0 ?? .085) + tab(k.cmf, fi)) - k.cma * .125 - .12) / k.cmt, -1, 1); }

  /** complete automatic start of one engine / shut it down */
  const start = (i, s = S) => { const e = s.eng[i]; if (!e || e.run) return; e.on = e.was = 1; e.auto = 1; if (e.fuel !== undefined) e.fuel = 1; }, stop = (i, s = S) => { const e = s.eng[i]; if (!e) return; e.on = e.was = e.auto = e.start = e.run = e.lit = 0; if (e.fuel !== undefined) e.fuel = 0; };
  return { K, get assist() { return level(); }, set assist(v) { assist = v === null || v === undefined ? null : +v; }, landHelp: true, calls: true, noCrash: false, step, place, derive, vspeeds, limits, vmoNow, thrFor, thrClb, mach2cas, cas2mach, rwyAt, start, stop, toTrim, fcs, warn, env: E, aeroNow: B, crash: why => crash(S, why),
    /** total fuel flow, kg/h */ fuelFlow: (s = S) => s.eng.reduce((a, e) => a + e.ff, 0), setQ, vs: vsKt };
})();
