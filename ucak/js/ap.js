// İlay Airlines — flight guidance: AP (autopilot, flight director, autothrottle, autoland) and PILOT (virtual co-pilot).
// Call order per substep: PILOT.step(dt) → AP.step(dt) → FDM.step(dt).
// Modes, S.ap.lat: HDG NAV LOC ROLLOUT TOGA · S.ap.ver: ALT ALT* VS FLCH VNAV GS FLARE TOGA ROLLOUT.
// S.ap.selHdg is magnetic (like S.mag); selSpd is kt, or Mach when below 1.2; selAlt ft; selVs fpm.
'use strict';
const AP = (() => {
  const { sin, cos, tan, sqrt, abs, max, min, atan2, asin, atan, hypot, sign } = Math, TG = tan(3 * D2R);
  const lp = (v, t, dt, tau) => v + (t - v) * (1 - Math.exp(-dt / tau));
  const say = (txt, k = 'uyari') => BUS.emit('note', { txt, k }), ev = d => BUS.emit('ap', d);
  const X = s => s.apx || (s.apx = { lat: '', ver: '', altT: s.alt, gam: 0, phi: 0, vsT: 0, thr: s.ctl.thr[0], yi: 0, ti: 0, vt: 0, dec: 0, taxi: 0, lw: [0, 0], ov: 0, flr: 0, dn: 0, crs: null, src: '' });
  const flt = () => (typeof FLT !== 'undefined' && FLT) || AP.flt;

  // ------------------------------------------------------------------ approach geometry
  /** runway guidance record for (airport, runway entry): ILS geometry from the runway itself */
  function geom(a, r) { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, w = S.ac.span > 45 ? 1 : 0; return { a, r, ux, uz, aim: w ? 285 : 265, hdg: wrap360(atan2(ux, -uz) * R2D) }; }
  function pick() {
    const F = flt(), x = X(S); let a = null, id = null;
    if (AP.rwySel) { a = APTS[AP.rwySel.icao]; id = AP.rwySel.rwy; } else if (F && F.to && F.rwyTo && APTS[F.to]) { a = APTS[F.to]; id = F.rwyTo; if (F.from === F.to && S.gnd && F.rwy) id = F.rwy; }
    const key = a ? a.icao + id : 'near'; if (a) { if (x.gk !== key || !x.g) { const r = GEO.rwy(a, id) || a.rwys[0]; x.gk = key; x.g = geom(a, r); } return x.g; }
    if (x.g && x.gk === 'near' && S.t - x.gt < 5 && x.gt <= S.t) return x.g; const n = GEO.near(S.x, S.z, 60000); x.gt = S.t; x.gk = 'near'; if (!n) return x.g = null;
    let b = null, bs = 1e9; for (const r of n.rwys) { const g = geom(n, r), dx = S.x - r.x, dz = S.z - r.z, al = -(dx * g.ux + dz * g.uz), y = abs(-dx * g.uz + dz * g.ux), sc = abs(wrap180(S.trk - g.hdg)) * 60 + y + (al < 0 ? 5000 : 0); if (sc < bs) { bs = sc; b = g; } } return x.g = b;
  }
  /** position relative to the runway: d = distance before the threshold (m, + before), y = right of centreline (m), e = above the glide path (m) */
  function rel(g, s = S) {
    const dx = s.x - g.r.x, dz = s.z - g.r.z, al = dx * g.ux + dz * g.uz, y = -dx * g.uz + dz * g.ux, dA = g.aim - al, foot = GEO.footDist(g.a, s.x, s.z) === 0;
    const elA = GEO.plane(g.a, g.r.x + g.ux * g.aim, g.r.z + g.uz * g.aim), along = clamp(al, 0, g.r.len), elH = GEO.plane(g.a, g.r.x + g.ux * along, g.r.z + g.uz * along);
    const hr = s.y - s.ac.yG - elH, hg = al > -250 ? min(hr, s.ra * FT) : hr; return { d: -al, y, vy: -s.vx * g.uz + s.vz * g.ux, va: s.vx * g.ux + s.vz * g.uz, e: s.y - s.ac.yG - elA - dA * TG, dA, h: hg, foot, slope: (g.a.plane[1] * g.ux + g.a.plane[2] * g.uz) };
  }

  // ------------------------------------------------------------------ public mode selection
  function setLat(m) { const a = S.ap; if (a.lat !== m) { a.lat = m; X(S).yi = 0; ev({ lat: m }); } X(S).lat = m; }
  function setVer(m) { const a = S.ap, x = X(S); if (a.ver !== m || x.ver !== m) { a.ver = m; if (m === 'ALT' && x.ver !== 'ALT*') x.altT = abs(S.vs) < 400 ? Math.round(S.alt / 100) * 100 : S.alt + S.vs * .06; if (m === 'VS' && x.ver !== 'VS' && !x.keepVs) a.selVs = Math.round(S.vs / 100) * 100; x.vsT = S.vs * FT / 60; x.flr = 0; ev({ ver: m }); } x.ver = m; }
  /** select modes by name; null keeps the present one */
  function mode(lat, ver) { const a = S.ap; if (lat) { if (lat === 'HDG' && a.lat !== 'HDG' && lat !== X(S).lat) { } if (lat !== 'LOC') a.armLoc = a.armGs = 0; setLat(lat); } if (ver) setVer(ver); }
  function engage(on = true) {
    const a = S.ap; on = on ? 1 : 0; if (on === a.on) return !!a.on;
    if (on) {
      if (S.crash || (S.gnd && !AP.pf) || (S.ra < 90 && !AP.pf && !AP.force)) { say('Otopilot kalkıştan sonra, 100 feetin üstünde devreye girer.'); return false; }
      if (a.lat === 'ROLLOUT' || !a.lat || (a.lat === 'TOGA' && S.ra > 400)) { a.selHdg = Math.round(S.mag); setLat('HDG'); }
      if (a.ver === 'FLARE' || a.ver === 'ROLLOUT' || !a.ver) { setVer('VS'); a.selVs = Math.round(S.vs / 100) * 100; }
      a.on = 1; a.athr = 1; if (!(a.selSpd > 0)) a.selSpd = Math.round(S.ias); X(S).thr = S.ctl.thr[0]; X(S).ti = 0; X(S).lw = [S.ctl.ail, S.ctl.ele]; X(S).ov = 0;
    } else { a.on = 0; S.ctl.ail = S.ctl.ele = S.ctl.rud = 0; if (!AP.pf) BUS.emit('call', { k: 'apoff' }); }
    ev({ on }); return !!a.on;
  }
  /** arm the approach (LOC + GS) to the flight's runway, or to the best-aligned runway nearby */
  function app(on = true) { const a = S.ap; if (!on) { a.armLoc = a.armGs = 0; return false; } const g = pick(); if (!g) { say('Yakında alçalma hattı (ILS) olan pist yok.'); return false; } if (a.lat !== 'LOC') a.armLoc = 1; if (a.ver !== 'GS' && a.ver !== 'FLARE') a.armGs = 1; ev({ app: 1 }); return true; }
  /** take-off thrust and runway track on the ground, go-around in the air */
  function toga() {
    const a = S.ap, x = X(S), v = FDM.vspeeds(S); a.armLoc = a.armGs = 0; a.athr = 1; x.crs = null;
    if (S.gnd && !(S.td && S.gs > 60)) { const r = FDM.rwyAt(S.x, S.z, S.hdg); x.crs = r ? geom(r.apt, r.rwy) : { r: { x: S.x, z: S.z, len: 1 }, ux: sin(S.hdg * D2R), uz: -cos(S.hdg * D2R), hdg: S.hdg, a: null }; x.vt = v.v2 + 12; x.v2 = v.v2; }
    else { x.crs = x.g || null; x.vt = max(v.vls + 8, min(S.ias, v.vapp + 12)); x.v2 = v.vls; ev({ ga: 1 }); BUS.emit('call', { k: 'goaround' }); }
    x.yi = 0; setLat('TOGA'); setVer('TOGA'); return true;
  }

  // ------------------------------------------------------------------ lateral
  function bankLim() { const s = S; let b = 25; if (s.alt > 30000) b = 20; if (s.ias < FDM.vs(s, FDM.fcs(s).fi) * 1.22) b = 16; if (s.eng.every(e => e.fail >= 1)) b = s.ra > 700 && b > 16 ? 29 : b; else if (s.eng.some(e => e.fail >= 1)) b = min(b, 18); return b * D2R; }
  const hdgBank = (dpsi, V) => atan(clamp(dpsi, -60, 60) * D2R * .16 * V / G0);
  function lateral(dt, g, R) {
    const s = S, a = s.ap, x = X(s), V = max(40, hypot(s.vx, s.vz)); let bl = bankLim(), phi = 0;
    if (a.lat === 'LNAV') a.lat = 'NAV'; if (a.lat === 'APP') a.lat = 'LOC'; if (a.lat === 'TRK' || a.lat === 'HOLD') a.lat = 'HDG';
    // LOC capture
    if (a.armLoc && R && R.d > 300 && R.d < 60000 && a.lat !== 'LOC') {
      const conv = -R.y * R.vy > 0 || abs(R.y) < 60, lead = R.vy * R.vy / 3.0 + abs(R.vy) * 3.5 + 40; if (abs(wrap180(s.trk - g.hdg)) < 100 && conv && abs(R.y) < max(lead, 60)) { a.armLoc = 0; setLat('LOC'); ev({ cap: 'loc' }); }
    }
    if (a.lat === 'LOC' && g && R) {
      if (R.d < -g.r.len) { setLat('HDG'); a.selHdg = Math.round(s.mag); }
      const w = (flt() || {}).wps; if (w && w.length && AP.ilsNow === g) while ((a.wp | 0) < w.length - 1 && (w[a.wp | 0].x - s.x) * g.ux + (w[a.wp | 0].z - s.z) * g.uz < 0) { a.wp = (a.wp | 0) + 1; x.dto = -1; ev({ wp: a.wp }); } // waypoints passed on the localizer
      const near = s.ra < 700, kk = near ? .13 : .085, am = near ? 1.6 : 1.5, y0 = am / (kk * kk), ay = abs(R.y), vm = V * sin(38 * D2R);
      let vd = ay < y0 ? kk * ay : sqrt(2 * am * (ay - y0 / 2)); vd = -sign(R.y) * min(vd, vm); if (abs(R.y) < 60) x.yi = clamp(x.yi + R.y * dt * .0012, -.5, .5);
      phi = atan((.42 * (vd - x.yi * 2 - R.vy)) / G0) - FDM.fcs(s).sy; if (abs(wrap180(s.trk - g.hdg)) > 90) phi = hdgBank(wrap180(g.hdg - s.trk), V);
      if (s.ra > 1500) bl = max(bl, 25 * D2R); if (s.ra < 200) bl = min(bl, 12 * D2R); if (s.ra < 40) bl = min(bl, 8 * D2R);
    } else if (a.lat === 'NAV') phi = nav(V, x);
    else if (a.lat === 'TOGA') { const c = x.crs || g; if (c) { const y = c.a || c.r.len > 1 ? -(s.x - c.r.x) * c.uz + (s.z - c.r.z) * c.ux : 0; phi = s.gnd ? 0 : hdgBank(wrap180(c.hdg - clamp(y * .03, -12, 12) - s.trk), V) - FDM.fcs(s).sy; } bl = min(bl, s.ra < 150 ? 8 * D2R : 15 * D2R); }
    else if (a.lat === 'ROLLOUT') phi = 0;
    else phi = hdgBank(wrap180(a.selHdg - s.mag), V);
    x.phi = clamp(phi, -bl, bl); return x.phi;
  }
  // track to the active waypoint, fly-by turns (L1 guidance)
  function nav(V, x) {
    const F = flt(), w = F && F.wps, s = S, a = s.ap; if (!w || !w.length) { a.selHdg = Math.round(s.mag); setLat('HDG'); return 0; }
    a.wp = clamp(a.wp | 0, 0, w.length - 1);
    for (let n = 0; n < 4; n++) {
      const B = w[a.wp], A = a.wp > 0 ? w[a.wp - 1] : null, N = w[a.wp + 1]; let ux, uz; const d = hypot(B.x - s.x, B.z - s.z);
      if (A && hypot(B.x - A.x, B.z - A.z) > 200 && x.dto !== a.wp) { const l = hypot(B.x - A.x, B.z - A.z); ux = (B.x - A.x) / l; uz = (B.z - A.z) / l; } else { const p = x.dtoP && x.dto === a.wp ? x.dtoP : (x.dto = a.wp, x.dtoP = [s.x, s.z]), l = max(1, hypot(B.x - p[0], B.z - p[1])); ux = (B.x - p[0]) / l; uz = (B.z - p[1]) / l; }
      const rem = (B.x - s.x) * ux + (B.z - s.z) * uz, xt = -(s.x - B.x) * uz + (s.z - B.z) * ux; let lead = 200;
      if (N) { const l = max(1, hypot(N.x - B.x, N.z - B.z)), c = clamp(((N.x - B.x) * ux + (N.z - B.z) * uz) / l, -1, 1), dl = Math.acos(c), Rt = V * V / (G0 * tan(bankLim() * .86)); lead = min(Rt * tan(min(dl, 2.2) / 2) + V * 2.5, l * .9 + 500, 16000); }
      if (N && (rem < lead || (d < 1500 && rem < 600))) { a.wp++; x.dto = -1; ev({ wp: a.wp }); continue; }
      const L1 = max(V * 17, 1200); let eta;
      if (abs(xt) > L1 * .75) eta = wrap180(atan2(ux, -uz) * R2D - sign(xt) * 45 - s.trk) * D2R; else { const al = sqrt(L1 * L1 - xt * xt), px = -xt * -uz + al * ux, pz = -xt * ux + al * uz; eta = wrap180(atan2(px, -pz) * R2D - s.trk) * D2R; }
      if (abs(eta) > 1.5) return sign(eta) * .5; return atan(2 * V * V * sin(eta) / L1 / G0);
    }
    return 0;
  }

  // ------------------------------------------------------------------ vertical
  /** height-error profile → vertical speed (m/s): no overshoot, ≤ .05 g */
  const vsFor = (dh, k = .12, a = .42) => { const y0 = a / (k * k), h = abs(dh); return sign(dh) * (h < y0 ? k * h : sqrt(2 * a * (h - y0 / 2))); };
  /** speed on pitch: path angle that uses the specific excess power left after the wanted acceleration */
  function spdOnPitch(vt, lo, hi, kA = .055) { const f = FDM.fcs(S), a = clamp(kA * (vt - S.ias) * KT * (1 + S.alt / 40000), -1.1, 1.1), g = f.epot - a / G0; return clamp(lo > 0 && a > 0 ? max(g, f.epot * .3) : g, lo, hi); }
  function vertical(dt, g, R) {
    const s = S, a = s.ap, x = X(s), Vg = max(40, hypot(s.vx, s.vz)), V = max(40, s.tas * KT), f = FDM.fcs(s), o = x.o || (x.o = {}); o.gdot = 0; o.nzl = .12; o.k = 1.15;
    if (a.ver === 'ALTACQ') a.ver = 'ALT*'; if (a.ver === 'CLB' || a.ver === 'DES') a.ver = 'VNAV'; if (a.ver === 'OPCLB' || a.ver === 'OPDES') a.ver = 'FLCH'; if (a.ver === 'SRS') a.ver = 'TOGA'; if (a.ver === 'APP') a.ver = 'GS';
    if (a.ver !== x.ver) setVer(a.ver);
    const selM = a.selAlt * FT;
    // glide-slope capture
    if (a.armGs && a.lat === 'LOC' && R && R.d > 400 && abs(R.y) < max(120, R.d * .035)) { const rate = s.vy + R.va * TG, c = abs(R.e) < max(6, abs(rate) * 2.0 + rate * rate / 1.1); if (c && R.e > -90 && (R.e < 0 ? rate > -.5 : true)) { a.armGs = 0; setVer('GS'); ev({ cap: 'gs' }); } }
    let gam = 0; const vt = target();
    // altitude capture from the climbing/descending modes
    if (a.ver === 'VS' || a.ver === 'FLCH' || (a.ver === 'TOGA' && !s.gnd && s.ra > 800)) { const dh = selM - s.y, v = s.vy; if (dh * v > 0 && abs(v) > .4 && abs(dh) < v * v / .84 + abs(v) * 2.2 + 4) { x.altT = a.selAlt; setVer('ALT*'); } else if (abs(dh) < 12 && abs(v) < 3) { x.altT = a.selAlt; setVer('ALT*'); } }
    if (a.ver === 'ALT*') { const dh = x.altT * FT - s.y; if (abs(dh) < 7 && abs(s.vy) < 1.2) setVer('ALT'); if (abs(dh) > 500) setVer('FLCH'); }
    switch (a.ver) {
      case 'ALT*': case 'ALT': { const v = clamp(vsFor(x.altT * FT - s.y), -18, 18); gam = v / Vg; break; }
      case 'VS': { x.vsT = approach(x.vsT, a.selVs * FT / 60, (s.ra < 200 ? 1.6 : .9) * dt); gam = x.vsT / Vg; if (s.ias < vmin() - 3 && s.vs > -300 && !(s.ra < 200 && s.eng.every(e => e.fail >= 1))) gam = min(gam, spdOnPitch(vmin(), -.05, .3)); if (s.ias > FDM.limits(s).vmax && a.selVs < 0) gam = max(gam, spdOnPitch(FDM.limits(s).vmax - 4, -.2, .05)); break; }
      case 'FLCH': { const up = selM > s.y; gam = up ? spdOnPitch(vt, .004, .32) : spdOnPitch(vt, -.13, -.006); break; }
      case 'VNAV': gam = vnav(dt, x, a, vt, Vg); break;
      case 'GS': if (R) {
        const vv = -R.va * TG - clamp(R.e * (s.ra < 400 ? .22 : .15), -4, 4) * 1; gam = vv / Vg; if (s.ra < 600) o.k = 1.5;
        const v0 = V0(s), tau = TAU(s), sk = -s.vy + R.slope * R.va, hf = tau * (sk - v0) + sk * .45; if (R.h < min(hf, 28) && R.h < 30 && R.d < 900) { setVer('FLARE'); x.flr = s.vy;  }
      } break;
      case 'FLARE': if (R) { const v0 = V0(s), tau = TAU(s), h = max(0, R.h), vw = -(h / tau + v0) + (R.d < 250 ? R.slope * R.va : 0); x.flr = x.flr + clamp(vw - x.flr, -1.2 * dt, 2.2 * dt); gam = x.flr / Vg; o.gdot = clamp(h > .3 ? -s.vy / tau / Vg : 0, 0, .035); o.nzl = .28; o.k = 2.0; } if (s.ra > 150) setVer('VS'); break;
      case 'TOGA': {
        const dead = s.eng.some(e => e.fail >= 1 || !e.run), up = s.ac.span > 45 ? 14.5 : 17; const v = dead ? max(x.v2 || 0, min(s.ias, (x.v2 || 130) + 8)) : x.vt || 160;
        gam = spdOnPitch(v, .012, .35, .09); gam = min(gam, (up * D2R - f.at)); o.nzl = .28; break; }
      case 'ROLLOUT': gam = -.8 / Vg; x.gam = gam; o.k = 1.8; o.nzl = .2; o.gam = gam; x.pv = a.ver; return o; // skipping after the first wheel: keep settling
      default: setVer('ALT');
    }
    // slow down the demand (smooth onset); flare and touchdown are already shaped
    if (a.ver !== 'FLARE' && a.ver !== x.pv && x.pv !== undefined) x.gs = asin(clamp(s.vy / max(40, hypot(Vg, s.vy)), -1, 1));
    // at most 0.2 g when it starts down or levels off at speed
    x.pv = a.ver; const sl = min((a.ver === 'TOGA' ? .06 : a.ver === 'GS' ? .035 : .022) * min(1.6, 130 / V + .4), a.ver === 'VNAV' || a.ver === 'FLCH' ? 1.9 / V : 1) * dt; x.gam = a.ver === 'FLARE' ? gam : approach(x.gs === undefined ? x.gam : x.gs, gam, sl); x.gs = undefined; o.gam = x.gam; return o;
  }
  const V0 = s => s.ac.span > 45 ? .75 : .72, TAU = s => s.ac.span > 45 ? 3.3 : 2.9;
  const vmin = () => FDM.vs(S, FDM.fcs(S).fi) * (FDM.fcs(S).fi < .5 ? 1.24 : 1.22);

  // --- VNAV: climb with speed on pitch, cruise, geometric descent that meets the waypoint altitudes
  const SLOPE = .0475, SL2 = .040, HK = 3300, up = (m, d) => { const d1 = max(0, (HK - m) / SL2); return d <= d1 ? m + d * SL2 : max(m, HK) + (d - d1) * SLOPE; }; // shallower below 11000 ft, where we slow down; ≈ 2.7°: an airliner at idle holds this without much speedbrake
  /** distance still to fly along the route to waypoint i (m) */
  function toGo(i = 1e9) { const F = flt(), w = F && F.wps, R = AP.rel; if (i > 1e8 && R && S.ap.lat === 'LOC') return max(0, R.d); if (!w || !w.length) { const g = X(S).g; return g ? hypot(S.x - g.r.x, S.z - g.r.z) : 1e9; } const c = clamp(S.ap.wp | 0, 0, w.length - 1); let d = hypot(w[c].x - S.x, w[c].z - S.z); for (let k = c + 1; k < w.length && k <= i; k++) d += hypot(w[k].x - w[k - 1].x, w[k].z - w[k - 1].z); return d; }
  /** highest altitude (m) allowed by the descent path right now, and the present path slope */
  function path() {
    const F = flt(), w = F && F.wps; if (!w || !w.length) return { h: 1e9, sl: 0 }; const c = clamp(S.ap.wp | 0, 0, w.length - 1); let top = c; for (let k = c; k < w.length; k++) if (w[k].alt >= w[top].alt) top = k; if (w[c].k !== 'dep' && w[c].k !== 'yol') top = c - 1; // constraints count only from the top of the profile on
    let d = 0, h = 1e9, sl = 0, px = S.x, pz = S.z, prev = null; for (let k = c; k < w.length; k++) { d += hypot(w[k].x - px, w[k].z - pz); px = w[k].x; pz = w[k].z; if (k <= top) continue; if (w[k].alt > 0) { const m = w[k].k === 'rwy' ? w[k].alt * FT + 15 : w[k].alt * FT, q = w[k].k === 'rwy' ? m + d * TG : up(m, max(0, d - 1500)); if (q < h) { h = q; sl = d > 1500 ? (S.y > HK ? SLOPE : SL2) : 0; } } }
    return { h, sl };
  }
  function vnav(dt, x, a, vt, Vg) {
    const s = S, F = flt(), p = path(), sel = a.selAlt * FT, e = s.y - p.h; x.path = p; const near = e > -max(40, 4 * abs(s.vy) + 60);
    if (p.h > 1e8 || (!near && !x.desc) || (p.h > sel + 30 && sel >= s.y - 30)) { // before the descent
      x.desc = 0; const dh = sel - s.y; if (dh > 0 && dh > s.vy * s.vy / .84 + s.vy * 2.2 + 25) { x.vn = 'clb'; return spdOnPitch(vt, .004, .32); }
      if (dh < -60 && !near) { x.vn = 'des'; return max(spdOnPitch(vt, -.1, -.006), clamp(vsFor(dh), -8, 0) / Vg); }
      x.vn = 'alt'; return clamp(vsFor(dh), -8, 18) / Vg;
    }
    x.desc = 1; x.vn = 'path'; if (e < -400) x.desc = 0;
    let v = -p.sl * Vg - clamp(e * .05, -6, 5); if (e < -30) v = max(v, -p.sl * Vg * .55); v = max(v, vsFor(sel - s.y)); let gm = v / Vg;
    const vm = FDM.limits(s).vmax - 6; if (s.ias > vm - 4) gm = max(gm, spdOnPitch(vm, -.14, .03, .08)); return gm;
  }

  // ------------------------------------------------------------------ autothrottle
  /** selected speed as IAS in kt, kept inside the envelope */
  function target() { const a = S.ap, L = FDM.limits(S); let v = +a.selSpd || 200; if (v < 1.2) v = FDM.mach2cas(v, FDM.env.p || 101325); return clamp(v, vmin(), max(vmin() + 2, L.vmax - 4)); }
  function autothrottle(dt) {
    const s = S, a = s.ap, x = X(s), c = s.ctl; let t = null, rate = .22;
    if (!a.athr) { x.at = 0; return; } if (!x.at) { x.thr = Math.max(...c.thr); x.at = 1; x.ti = 0; }
    const v = a.ver;
    if (v === 'TOGA') { t = 1; rate = .3; if (s.gnd && !AP.pf && s.gs < 80 && Math.max(...c.thr) < .3) t = null; }
    else if (v === 'FLARE') { t = 0; const g = x.g, h = s.ra * FT; if (h > (s.ac.span > 45 ? 11 : 8.5)) t = null; rate = .16; }
    else if (v === 'ROLLOUT' || s.gnd) { if (v === 'ROLLOUT' || s.td && !AP.pf) t = 0; rate = .6; }
    else if ((v === 'FLCH' && a.selAlt * FT > s.y) || (v === 'VNAV' && x.vn === 'clb')) { t = FDM.thrClb(s); }
    else if (v === 'FLCH') t = 0;
    if (t === null && !s.gnd) {
      const live = s.eng.filter(e => e.run && !(e.fail >= 1)).length || 1, vt = target(), er = vt - (x.iasF = lp(x.iasF ?? s.ias, s.ias, dt, s.ra < 3000 ? .9 : 2.2)), W = s.mass * G0, acc = clamp(.085 * er * KT * s.tas / max(80, s.ias), -.9, .9);
      if (abs(er) < 8) x.ti = clamp(x.ti + er * .0009 * dt, -.03, .03); else x.ti *= 1 - dt * .1;
      const gmm = lp(x.gmf ?? s.gam * D2R, s.gam * D2R, dt, 1.5); x.gmf = gmm; const f = FDM.fcs(s); t = clamp(FDM.thrFor((f.drag + W * (sin(a.on || AP.pf ? gmm * .5 + x.gam * .5 : gmm) + acc / G0 + x.ti)) / live, s), 0, FDM.thrClb(s) + (s.alt < 10000 ? .08 : .04)); if (s.ias < vmin() - 6) t = 1; x.t2 = lp(x.t2 ?? t, t, dt, .6); t = x.t2; if (s.ra < 1000 && s.gearPos > .9 && s.vs < 0) t = max(t, .06);
    } else { x.t2 = undefined; x.iasF = undefined; }
    if (t !== null) x.thr = approach(x.thr, t, rate * dt); c.thr.fill(x.thr); if (s.ctl.rev > .05) c.thr.fill(0);
  }

  // ------------------------------------------------------------------ the player flies: keep the flight director and the speed bug useful
  BUS.on('placed', () => { const x = S.apx; if (x) { x.mSpd = undefined; x.man = 1; x.to = 0; } });
  function manual(s, a, x, g, R) {
    const F = flt();
    if (s.gnd) { if (a.ver !== 'TOGA' && !FDM.fcs(s).landed && Math.max(...s.ctl.thr) > .55 && s.gs < 90 && FDM.rwyAt(s.x, s.z, s.hdg, 30)) { const t = a.athr; toga(); a.athr = t; x.to = 1; } return; }
    if (x.to && a.ver === 'TOGA' && s.ra > 800) { x.to = 0; if (F && F.wps && F.wps.length) { x.dto = -1; x.dtoP = null; setLat('NAV'); setVer('VNAV'); } else { a.selHdg = Math.round(s.mag); setLat('HDG'); setVer('FLCH'); } }
    if (!FDM.assist || !R || a.ver === 'TOGA') return; // below: only with help
    if (R.d > 900 && R.d < 24000 && s.ra < 6000 && s.vs < 500 && abs(R.y) < 400 + R.d * .12 && abs(wrap180(s.trk - g.hdg)) < 50) {
      if (a.lat !== 'LOC') { a.armLoc = 0; setLat('LOC'); } if (a.ver !== 'GS' && a.ver !== 'FLARE') { if (R.e > -12) { a.armGs = 0; setVer('GS'); } else { a.armGs = 1; if (a.ver !== 'ALT') { setVer('ALT'); } } }
    }
  }
  /** selected speed follows the phase of flight until the player turns the speed knob; not in 'gerçek' */
  function bug(s, a, x) {
    if (x.man === undefined) x.man = 1; if (x.mSpd !== undefined && a.selSpd !== x.mSpd) x.man = 0; if (!x.man || !FDM.assist || s.gnd || a.ver === 'TOGA' || typeof PILOT === 'undefined') return;
    const F = flt(), p = F && F.ph, st = p === 'seyir' ? 'cruise' : p === 'alçalma' || p === 'yaklaşma' ? 'descent' : p === 'tırmanış' || p === 'kalkış' ? 'climb' : null; if (!st) return; const v = PILOT.sched(st, FDM.vspeeds(s)); if (isFinite(v)) x.mSpd = a.selSpd = v < 2 ? Math.round(v * 1000) / 1000 : Math.round(v);
  }

  // ------------------------------------------------------------------ main step
  function step(dt) {
    const s = S; if (s.crash || !(dt > 0)) return; const a = s.ap, x = X(s), c = s.ctl, act = a.on || AP.pf; x.n = (x.n || 0) + 1;
    const g = pick(); let R = null; if (g && (act || a.armLoc || a.fd || x.n % 10 === 0)) R = rel(g);
    if (R) { const dl = max(400, R.d + 600 + g.r.len), dg = max(150, R.dA); AP.devLoc = R.d < 80000 && R.d > -g.r.len ? clamp(-atan(R.y / dl) * R2D / 1.2, -2.5, 2.5) : 0; AP.devGs = R.d < 60000 && R.dA > 100 ? clamp(-(atan((R.e + R.dA * TG) / dg) * R2D - 3) / .35, -2.5, 2.5) : 0; AP.dme = R.d / NM; AP.ilsNow = g; AP.rel = R; } else if (!g) { AP.devLoc = AP.devGs = 0; AP.dme = null; AP.rel = null; }
    if (!act) manual(s, a, x, g, R); if (!AP.pf && x.n % 10 === 3) bug(s, a, x);
    if (!(act || a.fd || a.athr)) { x.gam = s.gam * D2R; return; }
    // the player grabs the controls: disconnect
    if (a.on && !AP.pf) { const g1 = (v, l) => abs(v) > .55 && abs(v) > abs(l) + .3; x.ov = g1(c.ail, x.lw[0]) || g1(c.ele, x.lw[1]) ? x.ov + dt : max(0, x.ov - dt); if (x.ov > .3) { x.ov = 0; const e = c.ele, i = c.ail; engage(false); c.ele = e; c.ail = i; say('Otopilot bırakıldı, kumanda sende.'); return; } }
    if (a.lat !== x.lat && x.lat) { x.yi = 0; } x.lat = a.lat;
    if (!isFinite(a.selHdg)) a.selHdg = s.mag; if (!isFinite(a.selAlt)) a.selAlt = s.alt; if (!isFinite(a.selVs)) a.selVs = 0;
    const main = s.wow[1] || s.wow[2];
    if (main && act && (a.ver === 'FLARE' || a.ver === 'GS') && a.ver !== 'ROLLOUT') { setVer('ROLLOUT'); setLat('ROLLOUT'); x.yi = 0; x.dn = 0; }
    const phi = lateral(dt, g, R), o = vertical(dt, g, R), C = FDM.fcs(s).cmd, f = FDM.fcs(s);
    const thT = a.ver === 'ROLLOUT' ? 0 : (s.gnd && a.ver === 'TOGA' ? (s.ias > (x.v2 || 130) - 15 ? 13 : 0) : (o.gam + f.at) * R2D); AP.fdCmd.pit = lp(AP.fdCmd.pit || 0, clamp(thT, -15, 25), dt, .25); AP.fdCmd.rol = lp(AP.fdCmd.rol || 0, phi * R2D, dt, .25);
    autothrottle(dt);
    if (!act) return;
    // --- decrab in the flare: partial, the rest is taken by the tyres
    let bet = 0; if ((a.ver === 'FLARE' || a.ver === 'ROLLOUT') && R && g) { x.dec = min(1, x.dec + dt / 2.4); const full = s.beta * D2R + wrap180(s.hdg - g.hdg) * D2R; x.bf = lp(x.bf ?? full, full, dt, .5); bet = clamp(x.bf * .78, -.2, .2) * x.dec; } else { x.dec = 0; x.bf = undefined; }
    if (s.gnd || s.wow[1] || s.wow[2]) {
      if (AP.pf && PILOT.rot) { C.on = 1; C.m = 'q'; C.q = PILOT.rot; C.rol = 0; C.pmax = .08; C.t = s.t; }
      else if (a.ver === 'ROLLOUT' && s.gs > 20) { C.on = 1; C.m = 'q'; C.q = s.wow[0] ? -.004 : -.024; C.rol = 0; C.pmax = .1; C.t = s.t; }
      else if (AP.pf || a.ver === 'TOGA') { C.on = 0; c.ele = 0; c.ail = clamp(-s.rol * .1, -1, 1); }
      steerRwy(dt, a.ver === 'ROLLOUT' ? g : a.ver === 'TOGA' ? x.crs || g : null, x);
    } else {
      C.on = 1; C.m = 'gam'; C.gam = o.gam; C.gdot = o.gdot; C.nzl = o.nzl; C.k = o.k; C.rol = phi; C.pmax = s.ra < 200 ? .13 : a.lat === 'LOC' ? .1 : .075; C.bet = bet; C.t = s.t; c.rud = 0; c.steer = 0;
      c.ail = clamp(f.ail, -1, 1); c.ele = clamp(f.ele, -1, 1); x.lw = [c.ail, c.ele]; if (a.ver === 'FLARE') c.rud = clamp(f.rud, -1, 1) * 0;
    }
  }
  /** keep the centreline on the ground with rudder and nose wheel */
  function steerRwy(dt, g, x) {
    const s = S, c = s.ctl; if (!g) return; const y = -(s.x - g.r.x) * g.uz + (s.z - g.r.z) * g.ux, y1 = AP.offset || 0, v = max(8, hypot(s.vx, s.vz)); x.yi = clamp(x.yi + clamp(y - y1, -6, 6) * dt * .02, -1, 1);
    const vy = -s.vx * g.uz + s.vz * g.ux, psT = clamp(-(y - y1) * 60 / v * .35, -7, 7), e = wrap180(g.hdg + psT - s.hdg) - vy / v * R2D * .3; const B = FDM.aeroNow, K = FDM.K[s.type], ff = v > 25 ? -B.Tn / max(1e5, B.qb * s.ac.S * s.ac.span * K.cnr) : 0; c.rud = clamp(e * .17 - s.wr * 3.2 - x.yi * .55 + ff * .9, -1, 1); c.steer = v < 25 ? clamp(e / 40, -.5, .5) * (1 - sstep(12, 25, v)) : 0;
  }

  return { fdCmd: { pit: 0, rol: 0 }, devLoc: 0, devGs: 0, dme: null, rel: null, ilsNow: null, pf: false, force: false, flt: null, rwySel: null, offset: 0, step, engage, mode, app, toga, pick, geom, relTo: rel, toGo, path, target, X, vmin,
    /** choose the ILS runway by hand: AP.setRwy('LTAC','03R'); AP.setRwy(null) returns to the flight plan */ setRwy(icao, rwy) { AP.rwySel = icao ? { icao, rwy } : null; X(S).g = null; } };
})();

// ==================================================================== virtual co-pilot
// PILOT.on = true flies the whole flight; otherwise PILOT.help.config lets it act as pilot monitoring: flaps, gear, lights, spoilers, autobrake.
const PILOT = (() => {
  const { sin, cos, tan, sqrt, abs, max, min, atan2, atan, hypot, sign } = Math;
  const has = n => { try { return n === 'OPS' ? typeof OPS !== 'undefined' && OPS : typeof ATC !== 'undefined' && ATC; } catch (e) { return false; } };
  const flt = () => (typeof FLT !== 'undefined' && FLT) || AP.flt;
  const note = (txt, k = 'iyi') => BUS.emit('note', { txt, k, src: 'yardimci' }), radio = txt => BUS.emit('radio', { who: 'pilot', txt });
  const X = s => s.pil || (s.pil = { stage: '', t: 0, path: null, i: 0, end: 0, flapT: -99, lastFlap: s.ctl.flap, userFlap: -99, ga: 0, hp: {}, sp: 0 });
  const mids = r => [(r.x + r.x2) / 2, (r.z + r.z2) / 2];

  // ------------------------------------------------------------------ taxi route: shortest path that respects the nose direction
  /** world polyline from (x,z,hdg) to (tx,tz); never starts backwards, avoids runways and reversals. avoidRwy=false right after landing */
  /** would the wings touch a building on the straight from (x, z) to (x1, z1)? The first 40 m are the stand itself. */
  function inBld(a, x, z, x1, z1, u0 = 40) {
    const d = hypot(x1 - x, z1 - z), hw = S.ac.span / 2 + 1; for (const b of a.bld || []) { if (hypot(a.x + b.dx - x, a.z + b.dz - z) > d + (b.w + b.d) / 2 + 50) continue; const co = cos(b.rot * D2R), si = sin(b.rot * D2R); for (let u = u0; u < d; u += 12) { const X_ = x + (x1 - x) * u / d - a.x - b.dx, Z = z + (z1 - z) * u / d - a.z - b.dz; if (abs(X_ * co + Z * si) < b.w / 2 + hw && abs(-X_ * si + Z * co) < b.d / 2 + hw) return true; } }
    return false;
  }
  function route(a, x, z, hdg, tx, tz, o = {}) {
    const N = a.graph.nodes, E = a.graph.edges, W = N.map(p => [p[0] + a.x, p[1] + a.z]);
    const c = a._adj && a._adj.n === N.length ? a._adj : (a._adj = (() => { const A = N.map(() => []), rw = N.map((p, i) => a.rwys.some(r => { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, dx = W[i][0] - r.x, dz = W[i][1] - r.z, s = dx * ux + dz * uz; return s > -40 && s < r.len + 40 && abs(-dx * uz + dz * ux) < r.w / 2 + 12; })); for (const [i, j] of E) { const d = hypot(W[i][0] - W[j][0], W[i][1] - W[j][1]); if (d < .1) continue; const k = rw[i] && rw[j] ? 5 : 1; A[i].push([j, d, k]); A[j].push([i, d, k]); } return { n: N.length, A, rw }; })());
    const B = (i, j) => GEO.brg(W[i][0], W[i][1], W[j][0], W[j][1]), best = new Map(), heap = [], K = (i, p) => i * 65536 + p + 1;
    const pushH = n => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = 2 * i + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[m][0] >= heap[i][0]) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
    // goal: nearest node to the target
    let gl = 0, gd = 1e18; W.forEach((p, i) => { const d = hypot(p[0] - tx, p[1] - tz); if (d < gd && c.A[i].length) { gd = d; gl = i; } });
    // on a runway: stay on it until a node on the runway or abeam an exit
    const rr = a.rwys.find(r => { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, dx = x - r.x, dz = z - r.z, s = dx * ux + dz * uz; return s > -30 && s < r.len + 30 && abs(-dx * uz + dz * ux) < r.w / 2 + 4 && abs(wrap180(hdg - GEO.brg(r.x, r.z, r.x2, r.z2))) < 45; });
    const mine = rr && W.map(p => { const ux = (rr.x2 - rr.x) / rr.len, uz = (rr.z2 - rr.z) / rr.len, dx = p[0] - rr.x, dz = p[1] - rr.z, s = dx * ux + dz * uz; return s > -170 && s < rr.len + 170 && abs(-dx * uz + dz * ux) < rr.w / 2 + 12; });
    const onR = o.rwyOk && rr && mine.some((q, i) => q && c.A[i].length && abs(wrap180(GEO.brg(x, z, W[i][0], W[i][1]) - hdg)) < 30);
    const minD = o.minD || 6, Rt = S.ac.span > 45 ? 42 : 24; let any = 0;
    // first leg: any direction, but a turn costs, and a point inside the turning circle cannot be reached
    for (const lim of [105, 180]) { W.forEach((p, i) => { const d = hypot(p[0] - x, p[1] - z); if (d > (o.maxD || 600) || d < minD || !c.A[i].length || (onR && !mine[i])) return; const an = abs(wrap180(GEO.brg(x, z, p[0], p[1]) - hdg)); if (an > lim) return; for (let u = 60; u < d - 20; u += 25) { const k = GEO.surface(x + (p[0] - x) * u / d, z + (p[1] - z) * u / d); if (k === 'grass' || k === 'land') return; } if (d > 30 && inBld(a, x, z, p[0], p[1])) return; any = 1; pushH([d * 1.3 + an * (an > 60 ? 4 : 2) + (an > 20 && d < 2 * Rt * sin(min(an, 90) * D2R) ? 1200 : 0) + (an > 105 ? (onR && Rt > 30 ? 4500 : 2500) : 0), i, -1, null, GEO.brg(x, z, p[0], p[1])]); }); if (any) break; }
    if (!any) { let n = 0, bd = 1e18; W.forEach((p, i) => { const d = hypot(p[0] - x, p[1] - z); if (d < bd && c.A[i].length) { bd = d; n = i; } }); pushH([bd, n, -1, null, hdg]); }
    let end = null; for (let it = 0; heap.length && it < 200000; it++) { const u = pop(), k = K(u[1], u[2]); if (best.has(k)) continue; best.set(k, 1); if (u[1] === gl) { end = u; break; } for (const [v, d, w] of c.A[u[1]]) { if (v === u[2] || best.has(K(v, u[1]))) continue; const b = B(u[1], v), t = abs(wrap180(b - u[4])); pushH([u[0] + d * (o.rwyOk ? 1 : w) + (t > 152 ? (Rt > 30 ? 5000 : 2500) : t > 115 ? (c.rw[u[1]] ? 3500 : t > 138 ? (Rt > 30 ? 2000 : 1300) : Rt > 30 ? 900 : 400) : t > 60 ? 45 : t * .3), v, u[1], u, b]); } }
    if (!end) return GEO.taxi(a, x, z, tx, tz); const out = [[tx, tz]]; for (let u = end; u; u = u[3]) { const p = W[u[1]], q = out[0]; if (hypot(p[0] - q[0], p[1] - q[1]) > 1.5) out.unshift(p); } if (o.rwyOk && rr) { const ux = (rr.x2 - rr.x) / rr.len, uz = (rr.z2 - rr.z) / rr.len, q = out[0], al = (q[0] - rr.x) * ux + (q[1] - rr.z) * uz, y = abs(-(q[0] - rr.x) * uz + (q[1] - rr.z) * ux), me = (x - rr.x) * ux + (z - rr.z) * uz, t = al - y * .8; if (y > rr.w / 2 && t > me + 15) out.unshift([rr.x + ux * t, rr.z + uz * t]); } out.unshift([x, z]); return out;
  }
  /** the holding point lies across the departure runway: stop on this side instead */
  function near(r, P) {
    const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, y = p => -(p[0] - r.x) * uz + (p[1] - r.z) * ux, l = p => (p[0] - r.x) * ux + (p[1] - r.z) * uz, n = P.length, yh = y(P[n - 1]), O = []; let rest = 0; for (let i = 1; i < n; i++) rest += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (y(P[0]) * yh > 0 || abs(yh) < r.w / 2) return P; for (let i = 0; i < n - 1; i++) { const a = P[i], b = P[i + 1], d = hypot(b[0] - a[0], b[1] - a[1]); O.push(a); if (rest < 700 && l(b) > -90 && l(b) < 500 && y(a) * yh < 0 && abs(y(b)) < 80 + (y(b) * yh > 0 ? 1e9 : 0)) { const Y = abs(y(a)), t = (Y - 80) / max(1, Y + abs(y(b)) * sign(y(b) * yh)); if (t > .02) { O.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); return O; } if (O.length > 1) return O; } rest -= d; }
    return P;
  }
  /** round the corners so the nose wheel can follow (points about 6 m apart) */
  function smooth(P, r = 26) {
    P = P.filter((b, i) => { const a = P[i - 1], c = P[i + 1]; return !a || !c || abs(wrap180(GEO.brg(b[0], b[1], c[0], c[1]) - GEO.brg(a[0], a[1], b[0], b[1]))) > 2; }); const o = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], l1 = hypot(b[0] - a[0], b[1] - a[1]), l2 = hypot(c[0] - b[0], c[1] - b[1]), h1 = GEO.brg(a[0], a[1], b[0], b[1]), th = wrap180(GEO.brg(b[0], b[1], c[0], c[1]) - h1), tn = tan(min(abs(th), 165) / 2 * D2R);
      if (abs(th) > 100) { // sharp corner: a true arc, as wide as the legs allow, inside the corner
        const sg = sign(th), h = h1 * D2R, U = abs(th) > 160, n = Math.ceil(abs(th) / 12), t = U ? 0 : min(r * .8 * tn, l1 * .48, l2 * .48), R = U ? r * .7 : t / tn, w = U ? R : 0; let x0 = b[0] - sin(h) * t, z0 = b[1] + cos(h) * t;
        if (U) { const e = min(l1 * .6, r * 2.6); o.push([x0 - sin(h) * e, z0 + cos(h) * e]); x0 -= sg * cos(h) * w; z0 -= sg * sin(h) * w; o.push([x0 - sin(h) * e * .25, z0 + cos(h) * e * .25]); } // turning back on a runway: first out to one side
        const cx = x0 + sg * cos(h) * R, cz = z0 + sg * sin(h) * R; for (let k = 0; k <= n; k++) { const q = h + th * D2R * k / n; o.push([cx - sg * cos(q) * R, cz - sg * sin(q) * R]); } continue;
      }
      const t = min(r, l1 * .48, l2 * .48); if (t < 2) { o.push(b); continue; } const p = [b[0] + (a[0] - b[0]) / l1 * t, b[1] + (a[1] - b[1]) / l1 * t], q = [b[0] + (c[0] - b[0]) / l2 * t, b[1] + (c[1] - b[1]) / l2 * t]; for (let k = 0; k <= 5; k++) { const u = k / 5, v = 1 - u; o.push([v * v * p[0] + 2 * v * u * b[0] + u * u * q[0], v * v * p[1] + 2 * v * u * b[1] + u * u * q[1]]); } } o.push(P[P.length - 1]); return o; }
  const nose = () => { const h = S.hdg * D2R, d = -S.ac.zN; return [S.x + sin(h) * d, S.z - cos(h) * d]; };
  function setPath(x, P, stop = true) { x.path = smooth(P, S.ac.span > 45 ? 38 : 24); x.i = 0; x.stop = stop; let l = 0; x.len = x.path.map((p, i) => i ? l += hypot(p[0] - x.path[i - 1][0], p[1] - x.path[i - 1][1]) : 0); }
  /** follow x.path with the nose wheel; returns metres left */
  function follow(dt, x, vmaxKt) {
    const s = S, c = s.ctl, P = x.path, [nx, nz] = nose(), v = s.gs * KT, n = P.length;
    // progress: closest segment in a window ahead
    let b = x.i, bd = 1e18, bt = 0; for (let i = x.i; i < min(n - 1, x.i + 14); i++) { const dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], t = clamp(((nx - P[i][0]) * dx + (nz - P[i][1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = hypot(nx - P[i][0] - dx * t, nz - P[i][1] - dz * t); if (d < bd - .01) { bd = d; b = i; bt = t; } } x.i = b; x.xt = bd;
    const pos = x.len[b] + bt * (x.len[b + 1] - x.len[b]), left = x.len[n - 1] - pos, at = d => { d = min(d, x.len[n - 1]); let i = b; while (i < n - 2 && x.len[i + 1] < d) i++; const t = (d - x.len[i]) / max(.01, x.len[i + 1] - x.len[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; };
    const la = 4 + v * 1.25 + (s.ac.span > 45 ? 3 : 0); let T = at(pos + la); if (left < la) { const q = P[n - 1], p = P[n - 2], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; T = [q[0] + (q[0] - p[0]) / l * (la - left), q[1] + (q[1] - p[1]) / l * (la - left)]; }
    const e = wrap180(GEO.brg(nx, nz, T[0], T[1]) - s.hdg); c.steer = approach(c.steer, clamp(e / 72, -1, 1), 1.6 * dt); c.rud = 0;
    // speed: look ahead for corners and the end
    let vt = vmaxKt * KT; const h0 = (d) => { const p = at(pos + d), q = at(pos + d + 12); return GEO.brg(p[0], p[1], q[0], q[1]); }; const reach = min(left - 13, 20 + v * v / .9);
    let ph = s.hdg; for (let d = 0; d < reach; d += 12) { const h1 = h0(d), turn = abs(wrap180(h1 - ph)) * (d ? 1 : .6); ph = h1; if (turn > 6) { const sl = s.mu < .6 ? .75 : 1, vc = (turn > 22 ? 4.4 : turn > 12 ? 5.4 : 7.5) * sl; vt = min(vt, sqrt(vc * vc + 2 * .55 * sl * max(0, d - 8))); } } if (abs(e) > 25) vt = min(vt, 4.2);
    if (x.stop) vt = min(vt, sqrt(2 * .45 * max(0, left - .5))); speed(dt, vt, x.stop && left < .8); return left;
  }
  /** taxi speed on a straight, kt */
  const vTaxi = () => (WX.snow > .2 ? .7 : 1) * (S.ac.span > 45 ? 26 : 29);
  const x_i = (dt, e) => { const x = S.pil; x.si = clamp((x.si || 0) + clamp(e, -2, 2) * .0012 * dt * (e > 0 ? 1 : 4), 0, .1); };
  function speed(dt, vt, halt) { const s = S, c = s.ctl, v = s.gs * KT, m = s.mass * G0, a = clamp(.55 * (vt - v), -1.6, .32), live = s.eng.filter(e => e.run && e.fail < 1).length || 1; if (halt) { c.brk = approach(c.brk, .55, dt); c.thr.fill(0); return; } x_i(dt, vt - v); const res = ((s.surfK === 'grass' ? .06 : s.surfK === 'land' ? .11 : .012) + S.pil.si) * m, idle = FDM.K[s.type] && s.ac.thr * 27; const need = s.mass * a + res, one = live === 1 && s.eng.length > 1 && c.steer * (s.eng[0].run && s.eng[0].fail < 1 ? 1 : -1) < -.3; c.thr.fill(approach(c.thr[0], need > idle * live ? min(one && v > .8 ? .2 : 1, s.surfK === 'grass' || s.surfK === 'land' ? .62 : .45, FDM.thrFor(need / live, s)) : 0, .12 * dt)); c.brk = approach(c.brk, a < -.1 || vt < .1 ? clamp((-a * s.mass + idle * live - res) / (.44 * m), 0, .7) : 0, 1.2 * dt); }

  // ------------------------------------------------------------------ speeds and flaps in the air
  const D = () => AP.toGo() / NM;
  /** target speed for the phase, kt or Mach */
  function sched(st, vs) {
    const s = S, a = s.ac, F = flt(), clean = min(vs.green, 250), wide = a.span > 45, d = D(), fi = s.ctl.flap, man = vs.flapSpeeds; let v;
    const vClb = wide ? 310 : 290, vDes = wide ? 300 : 285, cap = min(vs.vmax - 8);
    if (st === 'climb') { if (fi > 0) return min(clean + 6, a.vfe[Math.min(fi, 1)] - 8); v = s.alt < 9900 ? max(250, vs.green) : min(vClb, a.vmo - 15); const mc = FDM.mach2cas(a.crzM - .005, FDM.env.p); if (v > mc) return a.crzM - .005; return v; }
    if (st === 'cruise') { const mc = FDM.mach2cas(a.crzM, FDM.env.p); return mc < vClb + 5 ? a.crzM : min(vClb, s.alt < 10200 ? 250 : 340); }
    v = vDes; const mc = FDM.mach2cas(a.crzM - .01, FDM.env.p); if (s.alt < 11200) v = max(250, vs.green * .9); if (d < 24) v = max(220, man[0].man * .98); if (d < 17) v = max(185, man[1].man + 4); if (d < 12.5) v = max(170, man[2].man + 6);
    const w = F && F.wps && F.wps[s.ap.wp]; if (w && w.spd > 0 && w.spd < v && hypot(w.x - s.x, w.z - s.z) < (s.ias - w.spd) * 170 + 1500) v = max(w.spd, fi >= a.ldFlap ? vs.vapp : man[Math.max(fi, d < 17 ? 2 : 0)].man);
    if (x_app(s, d)) { v = fi >= a.ldFlap ? vs.vapp : fi >= a.ldFlap - 1 ? max(vs.vapp + 6, man[fi].man) : max(man[Math.min(a.ldFlap - 1, fi + 1)].man + 5, 160); }
    if (v > mc) return a.crzM - .01; return min(v, cap);
  }
  const x_app = (s, d) => s.ap.ver === 'GS' ? d < 7.6 : d < 6.4;
  /** flap schedule in flight; returns the wanted index */
  function flapWant(up, vs, d) {
    const s = S, a = s.ac, i = s.ctl.flap, man = vs.flapSpeeds, settled = abs(FDM.fcs(s).fi - i) < .15;
    if (up) { if (i > 0 && settled && s.ias >= (i > 1 ? man[i - 1].man * .985 : man[0].man * .925)) return i - 1; }
    else if (settled && i < a.ldFlap) {
      const nx = i + 1, ok = s.ias <= a.vfe[nx] - 6; if (!ok) return i;
      if (x_app(s, d) && s.gearPos > .9) return nx; if (i < a.ldFlap - 1 && d < 26) { const need = s.ias < man[i].man + 9; if (need && (i < 2 || d < 12 && i < Math.min(3, a.ldFlap - 2))) return nx; }
    } return i;
  }
  /** a simple route when no flight plan has waypoints */
  function mkWps(a1, r1, a2, r2, crzFt) {
    const w = [], u = r => [(r.x2 - r.x) / r.len, (r.z2 - r.z) / r.len], [ax, az] = u(r1), [bx, bz] = u(r2), P = (n, d, off = 0) => ({ x: r2.x - bx * d + -bz * off, z: r2.z - bz * d + bx * off, n }), el = r2.el / FT;
    w.push({ n: 'KLK', x: r1.x2 + ax * 9000, z: r1.z2 + az * 9000, alt: r1.el / FT + 4000, spd: 0, k: 'dep' }); const f = P('FAF', 12500), i = P('IF', 21000); let side = sign(-(w[0].x - i.x) * bz + (w[0].z - i.z) * bx) || 1; const ia = P('IAF', 30000, side * 9000), dst = hypot(ia.x - w[0].x, ia.z - w[0].z);
    if (dst > 60000) w.push({ n: 'YOL1', x: lerp(w[0].x, ia.x, .5), z: lerp(w[0].z, ia.z, .5), alt: crzFt, spd: 0, k: 'yol' }); w.push({ ...ia, alt: el + 5500, spd: 230, k: 'iaf' }, { ...i, alt: el + 3300, spd: 200, k: 'if' }, { ...f, alt: el + 2150 + 0, spd: 180, k: 'faf' }, { n: r2.id, x: r2.x, z: r2.z, alt: el, spd: 0, k: 'rwy' }); return w;
  }

  // ------------------------------------------------------------------ stage machine
  function go(st) { const x = X(S); if (x.stage === st) return; const p = x.stage; x.stage = PILOT.stage = st; x.t = 0; x.path = null; x.k = 0; PILOT.rot = 0; BUS.emit('pilot', { stage: st, prev: p }); }
  const live = () => S.eng.every(e => e.run || e.fail >= 1);
  /** find out where in the flight we are (after switching the co-pilot on, or after a jump) */
  function sync() {
    const s = S, x = X(s), F = flt(), P = F && F.ph; x.stage = '';
    if (s.gnd) {
      const r = FDM.rwyAt(s.x, s.z, s.hdg, 5); if (s.gs > 45 && r) return go(s.td || P === 'iniş' ? 'rollout' : 'takeoff');
      if (P === 'bitti' || P === 'park') return go('park'); if (P === 'taksi2' || P === 'iniş') return go('taxi2'); if (!live() || P === 'biniş' || P === 'hazır' || P === 'pushback' || onStand()) return go('gate');
      if (r && r.dist > -100 && r.dist < 700 && abs(wrap180(s.hdg - r.rwy.hdg)) < 12 && (!F || !F.rwy || F.rwy === r.rwy.id)) return go('lineup2'); return go('taxi');
    }
    if (F && F.goAround && F.dtg > 18) { wpNear(); return go(s.ra < 1200 ? 'goaround' : 'again'); }
    const g = AP.pick(), R = g && AP.relTo(g), d = D(); if (R && R.d > 0 && R.d < 26000 && abs(R.y) < 2500 && abs(wrap180(s.trk - g.hdg)) < 60) { wpNear(); return go('approach'); }
    wpNear(); if (P === 'kalkış' || (s.vs > 300 && s.alt < 6000 && d > 20)) return go('climb'); const p = AP.path(); if (p.h < s.y + 200 || P === 'alçalma') return go('descent'); go(s.alt < (F ? F.crzFt : 20000) - 700 ? 'climb' : 'cruise');
  }
  /** choose the active waypoint after a jump */
  function wpNear() { const F = flt(), w = F && F.wps; if (!w || !w.length) return; let b = 0, bs = 1e18; for (let i = 0; i < w.length; i++) { const dx = w[i].x - S.x, dz = w[i].z - S.z, d = hypot(dx, dz), an = abs(wrap180(GEO.brg(S.x, S.z, w[i].x, w[i].z) - S.trk)); const q = d * (1 + (an > 80 ? 4 : an / 60)); if (d > 1500 && q < bs) { bs = q; b = i; } } S.ap.wp = b; const x = AP.X(S); x.dto = b; x.dtoP = [S.x, S.z]; }
  const ph = () => (has('OPS') && flt() ? flt().ph : null);
  function onStand() { const F = flt(), a = GEO.near(S.x, S.z, 8000); if (!a) return null; const n = nose(); return a.stands.find(t => hypot(a.x + t.dx - n[0], a.z + t.dz - n[1]) < 14 && abs(wrap180(t.hdg - S.hdg)) < 30); }
  const lights = (o) => Object.assign(S.lt, o);
  const setFlap = (i, why) => { const c = S.ctl, x = X(S); if (i === c.flap) return; c.flap = i; x.lastFlap = i; x.flapT = S.t; note((why ? why + ': ' : '') + 'Flap ' + S.ac.flapN[i], 'iyi'); };
  const gear = d => { const c = S.ctl; if (c.gear === d) return; c.gear = d; note(d ? 'İniş takımı aşağı' : 'İniş takımı yukarı', 'iyi'); };

  function step(dt) {
    const s = S, x = X(s); if (s.crash) { release(); return; }
    if (!PILOT.on) { if (AP.pf) release(); if (PILOT.help && PILOT.help.config) help(dt, x); return; }
    if (!AP.pf) { AP.pf = true; x.stage = ''; } if (!x.stage) { const F = flt(); if (F && (!F.wps || !F.wps.length) && APTS[F.from] && APTS[F.to]) { const a = APTS[F.from], b = APTS[F.to]; F.wps = mkWps(a, GEO.rwy(a, F.rwy) || a.rwys[0], b, GEO.rwy(b, F.rwyTo) || b.rwys[0], F.crzFt || 20000); } sync(); }
    if (!s.gnd && x.stage !== 'glide' && s.eng.every(e => e.fail >= 1)) go('glide');
    PILOT.stage = x.stage; x.t += dt; x.k++; const vs = (x.k % 10 === 1 || !x.vs) ? (x.vs = FDM.vspeeds(s, s.gnd ? undefined : undefined)) : x.vs; stages[x.stage](dt, x, s, s.ctl, s.ap, flt(), vs);
  }
  function release() { if (AP.pf) { AP.pf = false; const c = S.ctl; c.steer = 0; c.rud = 0; c.ele = c.ail = 0; PILOT.rot = 0; FDM.fcs(S).cmd.on = 0; X(S).stage = ''; if (S.push && !has('OPS')) S.push = 0; } PILOT.stage = ''; }
  const rwyFrom = F => { const a = (F && APTS[F.from]) || GEO.near(S.x, S.z); if (S.x && F && F.from !== F.to && GEO.near(S.x, S.z).icao !== F.from) return null; return { a, r: GEO.rwy(a, F && F.rwy) || a.rwys[0] }; };

  const stages = {
    // --- at the stand: wait for boarding, push back, start
    gate(dt, x, s, c, a, F) {
      a.on = 0; c.thr.fill(0); c.steer = 0; c.gear = 1; const p = ph(); if (p === 'biniş' || (s.door > .02 && has('OPS'))) { c.park = 1; return; }
      if (!onStand() || s.td) { if (!live()) { s.eng.forEach((e, i) => { if (!e.run && e.fail < 1 && (i === 0 || s.eng[0].run)) FDM.start(i); }); c.park = 1; return; } return go('taxi'); }
      lights({ beacon: 1, nav: 1 }); s.apu = 1; if (x.t < 2.5) return; if (!x.asked) { x.asked = 1; x.t = 2.5; radio('Geri itme ve motor çalıştırma için hazırız.'); } if (x.t > 6) go('pushback');
    },
    pushback(dt, x, s, c, a, F) {
      const ap = GEO.near(s.x, s.z), v = s.gs * KT;
      if (!x.path) { // plan: tail straight back to the taxilane, then swing so that the nose points along the route
        const st = onStand(), back = wrap360(s.hdg + 180), n = nose(), rf = rwyFrom(F) || { a: ap, r: ap.rwys[0] }, L = -s.ac.zN + s.ac.zM, h = back * D2R, h0 = rf.a.hold[rf.r.id] || [rf.r.x - rf.a.x, rf.r.z - rf.a.z];
        const P = route(ap, s.x, s.z, back, rf.a.x + h0[0], rf.a.z + h0[1], { minD: 12, maxD: 400 }); // first node ≈ the taxilane behind the stand
        const mx = s.x - sin(s.hdg * D2R) * s.ac.zM, mz = s.z + cos(s.hdg * D2R) * s.ac.zM; let B = P[1] || P[0], C = P[2] || B, db = (B[0] - mx) * sin(h) - (B[1] - mz) * cos(h); const need = s.ac.len * .75, tl = s.ac.span > 45 ? 62 : 42; let most = s.ac.len * 1.7; const wall = q => { const b = [mx + sin(h) * q, mz - cos(h) * q], d = GEO.brg(b[0], b[1], C[0], C[1]) * D2R, l = tl + s.ac.len * .15; return abs(wrap180(d * R2D - s.hdg)) > 25 && inBld(ap, b[0], b[1], b[0] - sin(d) * l, b[1] + cos(d) * l, 0); }; for (let q = most; q < most + 80; q += 8) if (q >= db || !wall(q)) { most = q; break; } // behind a pier: push out past its end before the tail swings
        if (db > most) { db = most; B = [mx + sin(h) * db, mz - cos(h) * db]; } if (db < need) { B = [mx + sin(h) * need, mz - cos(h) * need]; db = need; } B = [mx + sin(h) * db, mz - cos(h) * db];
        let hd = GEO.brg(B[0], B[1], C[0], C[1]); if (hypot(B[0] - C[0], B[1] - C[1]) < 5) hd = wrap360(s.hdg + 90); if (abs(wrap180(hd - s.hdg)) < 25) { x.pp = [[mx, mz], B]; } else { x.pp = [[mx, mz], [B[0], B[1]], [B[0] - sin(hd * D2R) * tl, B[1] + cos(hd * D2R) * tl]]; } x.path = smooth(x.pp, s.ac.span > 45 ? 38 : 24); x.i = 0; x.hd = hd; let l = 0; x.len = x.path.map((p, i) => i ? l += hypot(p[0] - x.path[i - 1][0], p[1] - x.path[i - 1][1]) : 0); }
      c.park = 0; const P = x.path, hr = s.hdg * D2R, mx = s.x - sin(hr) * s.ac.zM, mz = s.z + cos(hr) * s.ac.zM; let bd = 1e18, bi = x.i, bt = 0; for (let i = x.i; i < min(P.length - 1, x.i + 6); i++) { const dx = P[i + 1][0] - P[i][0], dz = P[i + 1][1] - P[i][1], t = clamp(((mx - P[i][0]) * dx + (mz - P[i][1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = hypot(mx - P[i][0] - dx * t, mz - P[i][1] - dz * t); if (d < bd) { bd = d; bi = i; bt = t; } } x.i = bi;
      const pos = x.len[bi] + bt * (x.len[bi + 1] - x.len[bi]), left = x.len[P.length - 1] - pos, LA = s.ac.span > 45 ? 20 : 13, tg = min(pos + LA, x.len[P.length - 1]); let j = bi; while (j < P.length - 2 && x.len[j + 1] < tg) j++; const u = (tg - x.len[j]) / max(.01, x.len[j + 1] - x.len[j]); let tx = P[j][0] + (P[j + 1][0] - P[j][0]) * u, tz = P[j][1] + (P[j + 1][1] - P[j][1]) * u; if (left < LA) { const q = P[P.length - 1], p = P[P.length - 2], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; tx = q[0] + (q[0] - p[0]) / l * (LA - left); tz = q[1] + (q[1] - p[1]) / l * (LA - left); }
      const want = GEO.brg(tx, tz, mx, mz), e = wrap180(want - s.hdg); c.steer = approach(c.steer, clamp(-atan(2 * (s.ac.zM - s.ac.zN) * sin(clamp(e, -90, 90) * D2R) / LA) * R2D / 72, -.9, .9), dt * .9); s.push = PILOT.pushSign * (left > 6 ? 1 : max(.25, left / 6)); // moving backwards
      if (x.t > 6 && !s.eng[0].on && s.eng[0].fail < 1) FDM.start(0); if (s.eng[0].run && s.eng[1] && !s.eng[1].on && s.eng[1].fail < 1) FDM.start(1);
      if (left < .6 || x.t > 240) { s.push = 0; c.brk = .5; if (v < .06) { c.park = 1; c.steer = 0; c.brk = 0; go('start'); } }
    },
    start(dt, x, s, c) { s.push = 0; c.park = 1; c.steer = 0; s.eng.forEach((e, i) => { if (!e.on && e.fail < 1 && (i === 0 || s.eng[0].run || s.eng[0].fail >= 1)) FDM.start(i); }); if (live() && x.t > 3) { s.apu = 0; setFlap(s.ac.toFlap, 'Kalkış ayarı'); c.trim = FDM.toTrim(s); radio('Taksiye hazırız.'); go('taxi'); } },
    taxi(dt, x, s, c, a, F) {
      const q = rwyFrom(F); if (!q) return go('taxi2'); const { a: ap, r } = q; if (x.rk !== r.id) { if (x.path && x.rk) note(`Pist değişti: ${r.id} başına taksi ediyoruz.`, 'uyari'); x.rk = r.id; x.path = null; } if (!x.path) { const h = ap.hold[r.id] || [r.x - ap.x, r.z - ap.z], n = nose(); if (c.flap < 1) setFlap(s.ac.toFlap, 'Kalkış ayarı'); c.trim = FDM.toTrim(s); c.abrk = 3; c.arm = 0; lights({ taxi: 1, beacon: 1, nav: 1 }); setPath(x, near(r, route(ap, n[0], n[1], s.hdg, ap.x + h[0], ap.z + h[1]))); }
      const p = ph(); if (p === 'pushback' && x.t < 20 && s.push) return; c.park = 0; const left = follow(dt, x, vTaxi()); if (left < 1.2 && s.gs < .4) { go('hold'); }
    },
    hold(dt, x, s, c, a, F) { const rq = rwyFrom(F); if (rq && x.rk && rq.r.id !== x.rk && s.surfK !== 'rwy') { x.k2 = 0; return go('taxi'); } c.thr.fill(0); c.brk = .5; c.steer = 0; if (!x.k2) { x.k2 = 1; if (has('ATC') && ATC.request) { try { ATC.request('kalkis'); } catch (e) { } } else radio('Bekleme noktasındayız, kalkışa hazırız.'); } const p = ph(), cl = has('ATC') && 'cleared' in ATC ? !!ATC.cleared.kalkis : 1; if ((x.t > 5 && cl) || x.t > 45) { x.k2 = 0; go('lineup'); } },
    lineup(dt, x, s, c, a, F) {
      const q = rwyFrom(F); if (!q) return go('taxi'); const { a: ap, r } = q; if (!x.path && x.rk && x.rk !== r.id) return go('taxi'); if (!x.path) { const n = nose(), ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, al = max(20, (n[0] - r.x) * ux + (n[1] - r.z) * uz), y = abs(-(n[0] - r.x) * uz + (n[1] - r.z) * ux), wide = s.ac.span > 45, k = min(wide ? 12 : 16, y), e = al + k * .6, L = wide ? 185 : 95, sd = sign(-(n[0] - r.x) * uz + (n[1] - r.z) * ux), ov = y > 25 ? (wide ? 8 : 3) : 0, at = (q, w) => [r.x + ux * q + uz * w * sd, r.z + uz * q - ux * w * sd]; setPath(x, ov ? [n, at(e, ov), at(e + (wide ? 75 : 45), wide ? 3 : 1), at(e + L, 0)] : [n, at(e, 0), at(e + L, 0)]); lights({ strobe: 1, land: 1, taxi: 1 }); c.arm = 1; note('Piste giriyoruz', 'iyi'); }
      c.park = 0; const left = follow(dt, x, 11); if (left < 1.5 && s.gs < .5) go('lineup2');
    },
    lineup2(dt, x, s, c, a, F) { const q = rwyFrom(F); if (q && !x.lk) { const r = q.r, left = (r.x2 - s.x) * (r.x2 - r.x) / r.len + (r.z2 - s.z) * (r.z2 - r.z) / r.len; if (abs(wrap180(s.hdg - r.hdg)) > 40 || left < min(r.len * .6, s.ac.span > 45 ? 2300 : 1700)) { x.lk = 1; note('Kalkış için pist yetmiyor, pist başına dönüyoruz.', 'uyari'); x.rk = ''; return go('taxi'); } } lights({ strobe: 1, land: 1, beacon: 1 }); c.arm = 1; c.abrk = 3; c.thr.fill(0); c.brk = .6; c.steer = 0; c.spd = 0; if (c.flap < 1 || c.flap >= s.ac.ldFlap) setFlap(s.ac.toFlap, 'Kalkış ayarı'); if (x.t > 3 && live()) go('takeoff'); },
    takeoff(dt, x, s, c, a, F, vs) {
      const y = AP.X(s); if (!x.vto) { x.lk = 0; x.rk = ''; x.vto = FDM.vspeeds(s); c.park = 0; a.selSpd = x.vto.v2 + 12; a.athr = 0; x.ef = 0; }
      if (s.gnd) {
        if (x.rej) { c.thr.fill(0); a.athr = 0; c.rev = s.gs > 60 ? 1 : 0; c.spd = 1; c.brk = 0; c.abrk = 3; if (s.gs < 3) { c.abrk = 0; c.brk = .5; note('Kalkıştan vazgeçildi, uçak güvenle durdu.', 'uyari'); x.rej = 0; go('stopped'); } return; }
        if (a.ver !== 'TOGA') { c.brk = 0; c.thr.fill(approach(c.thr[0], .3, dt * .2)); if (s.eng.every(e => e.n1 > FDM.K[s.type].n1t * .38 || e.fail >= 1) && x.t > 1.5) { y.thr = c.thr[0]; y.at = 0; AP.toga(); } else { c.steer = 0; } }
        const dead = s.eng.some(e => e.fail >= 1 || e.fire > 0); if (dead && s.ias < x.vto.v1 - 2 && s.gs > 20) { x.rej = 1; note('Arıza! Kalkıştan vazgeçiyoruz.', 'kotu'); return; }
        const kt = s.ac.span > 45 ? 2.6 : 2.9; if (s.ias >= x.vto.vr - 1) { x.rt = (x.rt || 0) + dt; const lim = FDM.K[s.type].tail - 1.4; PILOT.rot = clamp((lim - s.pit) * D2R * 1.2, .001, min(1, x.rt / .8) * kt * D2R); } else PILOT.rot = 0;
      } else {
        PILOT.rot = 0; if (s.ra > 45 && s.vs > 250 && c.gear) gear(0); if (s.ra > 400) { c.arm = 0; c.abrk = 0; if (F && F.wps && F.wps.length && !s.eng.some(e => e.fail >= 1)) { if (a.lat !== 'NAV') { a.wp = a.wp | 0; if (a.wp === 0) { const w0 = F.wps[0]; if (hypot(w0.x - s.x, w0.z - s.z) < 2500 && F.wps.length > 1) a.wp = 1; const X_ = AP.X(s); X_.dto = -1; X_.dtoP = null; } AP.mode('NAV', null); } } if (!a.on) { a.on = 1; a.athr = 1; BUS.emit('ap', { on: 1 }); } a.selAlt = F && F.crzFt || max(a.selAlt, 5000); }
        if (s.ra > 1200) { x.goal = 0; go('climb'); }
      }
    },
    stopped(dt, x, s, c) { c.thr.fill(0); c.brk = .5; c.rev = 0; if (x.t > 6) c.park = 1; },
    climb(dt, x, s, c, a, F, vs) {
      nav(a, F); const dead = s.eng.some(e => e.fail >= 1), crz = min(F && F.crzFt || a.selAlt, dead ? 15000 : 1e9, s.ac.ceil); a.selAlt = crz; if (a.ver !== 'VNAV' && a.ver !== 'ALT*' && a.ver !== 'ALT') AP.mode(null, 'VNAV'); else if (a.ver !== 'VNAV') AP.mode(null, 'VNAV');
      a.selSpd = sched('climb', vs); a.athr = 1; if (s.ra > 60 && c.gear) gear(0); const f = flapWant(true, vs, 99); if (f !== c.flap && s.ra > 900) setFlap(f); if (s.alt > 10200) lights({ land: 0, taxi: 0 }); if (c.flap === 0 && s.alt > 10500 && WX.k < .35) s.belts = 0;
      if (AP.X(s).desc) return go('descent'); if (s.alt > crz - 60) go('cruise');
    },
    cruise(dt, x, s, c, a, F, vs) { nav(a, F); if (a.ver !== 'VNAV') AP.mode(null, 'VNAV'); a.selAlt = min(F && F.crzFt || a.selAlt, s.ac.ceil); a.selSpd = sched('cruise', vs); a.athr = 1; s.belts = WX.k > .35 ? 1 : s.belts; const f = flapWant(true, vs, 99); if (f !== c.flap) setFlap(f); if (AP.X(s).desc || AP.path().h < s.y + 60) go('descent'); },
    descent(dt, x, s, c, a, F, vs) {
      nav(a, F); const g = AP.pick(), R = AP.rel, d = D(); if (a.lat !== 'LOC' && a.ver !== 'VNAV') AP.mode(null, 'VNAV'); a.selAlt = g ? Math.round(g.r.el / FT / 100) * 100 + 1800 : 3000; a.selSpd = sched('descent', vs); a.athr = 1; config(dt, x, s, c, vs, d);
      const w = F && F.wps && F.wps[a.wp]; if (R && R.d > 0 && ((w && ['if', 'faf', 'rwy'].includes(w.k)) || d < 14) && abs(wrap180(s.trk - g.hdg)) < 110 && !a.armLoc && a.lat !== 'LOC') { AP.app(); } if (a.lat === 'LOC' || (R && R.d < 24000 && R.d > 0 && abs(R.y) < 900 && abs(wrap180(s.trk - g.hdg)) < 30)) go('approach');
    },
    approach(dt, x, s, c, a, F, vs) {
      const g = AP.pick(), R = AP.rel || (g && AP.relTo(g)); if (!g) return; const d = R.d / NM; if (!a.on && s.ra > 100) a.on = 1; a.athr = 1; s.belts = 1;
      if (a.lat !== 'LOC' && !a.armLoc) AP.app(); if (a.ver !== 'GS' && a.ver !== 'FLARE') { a.armGs = 1; if (a.lat === 'LOC' && R.e > 25 && s.ra > 900) { const vsw = -clamp(R.va * tan(3 * D2R) / FT * 60 + 500 + R.e * 2, 800, 1700); if (a.ver !== 'VS') AP.mode(null, 'VS'); a.selVs = vsw; a.selAlt = Math.round(g.r.el / FT) + 700; } else if (a.ver === 'VNAV' && R.e < -20) { AP.X(s).altT = s.alt; AP.mode(null, 'ALT'); } }
      a.selSpd = sched('descent', vs); config(dt, x, s, c, vs, d);
      if (!s.gnd && s.ra < 2500 && d < 9) { c.arm = 1; if (!c.abrk) c.abrk = g.r.len < 2600 || s.ac.span > 45 && g.r.len < 3000 ? 3 : 2; lights({ land: 1, taxi: 1, strobe: 1 }); }
      if (s.ra < 220 && s.ra > 60 && !x.ga_ && a.ver !== 'FLARE') { const bad = abs(AP.devLoc) > 1.6 || abs(AP.devGs) > 2.3 || s.gearPos < .95 || s.ias > vs.vapp + 28 || abs(R.y) > 25; if (bad && x.ga < 1) { x.ga++; note('Yaklaşma dengesiz, pas geçiyoruz.', 'uyari'); return go('goaround'); } }
      if (F && F.gaOrder && !s.gnd && s.ra > 25) { note('Kule pas geç dedi, pas geçiyoruz.', 'uyari'); return go('goaround'); }
      if (s.gnd && s.td) go('rollout');
    },
    /** no engine left: best glide speed, shortest path of turn, straight and turn onto a runway in reach, spare height burned with gear, flaps and airbrakes; else straight ahead */
    glide(dt, x, s, c, a, F, vs) {
      if (s.gnd) { if (!x.gT) AP.setRwy(null); return sync(); } if (s.eng.some(e => e.run && e.fail < 1)) { AP.setRwy(null); return sync(); }
      a.on = 1; a.athr = 0; c.thr.fill(0); c.rev = 0; a.armLoc = a.armGs = 0; a.selAlt = -1000; c.arm = 1; c.abrk = 3; const Vg = max(60, hypot(s.vx, s.vz)), Vt = vs.green * KT, spare = clamp((Vg * Vg - Vt * Vt * 1.12) / (2 * G0) * .7, -150, 600), V = min(Vg, Vt * 1.06 + (Vg - Vt) * .25);
      if (x.k === 1 || (!x.gT && x.k % 180 === 0)) { x.gT = null; x.gL = 0; let bq = 1e9; for (const k in APTS) { const p = APTS[k]; if (hypot(p.x - s.x, p.z - s.z) > 9e4) continue; for (const r of p.rwys) { const q = reach(s, r, 1800, V), m = s.y + spare - r.el - q.need, w = q.L + (r.len < 2300 ? 4000 : 0) - min(m, 600) * 4; if (m > 0 && w < bq) { bq = w; x.gT = r; x.gA = k; } } } if (x.gT) AP.setRwy(x.gA, x.gT.id);
        if (!x.gT && (s.ra > 2200 || x.gW === undefined)) { x.gW = sea(s, V, spare, x.gW); a.selHdg = x.gW === null ? (x.k === 1 ? s.mag : a.selHdg) : GEO.mag(s.x, s.z, x.gW); }
        if (x.k === 1 || x.gT) note(x.gT ? `Motor yok, süzülüyoruz: ${x.gT.id} pistine yöneldim. İstersen kumandayı al.` : x.gW !== null ? 'Motor yok, piste yetişemeyiz. Suya ineceğim, istersen kumandayı al.' : 'Motor yok, düz süzülüyorum. İstersen kumandayı al.', 'uyari'); }
      const r = x.gT, sp = !c.flap ? vs.green : !x.gT && c.flap === s.ac.ldFlap ? vs.vapp + 6 : vs.flapSpeeds[c.flap].man + 8, slow = f => { if (f > c.flap && s.ias < s.ac.vfe[c.flap + 1] - 6 && s.t - x.flapT > 3) setFlap(c.flap + 1); };
      if (r) {
        const g = AP.pick(), R = g && AP.relTo(g), h = s.y - s.ac.yG - r.el; let q = reach(s, r, x.gL || 1800, V); const turns = q.a1 + q.a2;
        if (a.lat !== 'LOC' && x.k % 30 === 1 && (!x.gL || q.a1 > 25 || q.S > 2500)) { let l = 1800; for (let f = 24000; f > 1800; f -= 300) if (h + spare - reach(s, r, f, V).need > 60) { l = f; break; } x.gL = x.gL ? clamp(l, x.gL - 900, x.gL + 900) : l; q = reach(s, r, x.gL, V); }
        const L = a.lat === 'LOC' && R ? max(1, R.d + 300) : q.L, ap3 = (vs.flapSpeeds[min(3, s.ac.ldFlap)].man + 8) * KT, fin = turns < 40 || L < 6000, sl = (h + (fin ? max(0, Vg * Vg - ap3 * ap3) / (2 * G0) * .8 : spare)) / L; // height (speed counted in) per metre still to fly
        if (R && a.lat !== 'LOC' && turns < 24 && R.d > 0 && abs(R.y) < 40 + R.d * .05) AP.mode('LOC', null);
        else if (a.lat !== 'LOC') { if (a.lat !== 'HDG') AP.mode('HDG', null); const n = q.a1 > 2.5 ? s.hdg + q.dir * min(q.a1, 100) : q.th + wrap180(s.hdg - s.trk); a.selHdg = GEO.mag(s.x, s.z, n); }
        if (fin && (sl > .102 || h < 130)) c.gear = 1; if (fin && sl > .084) slow(sl > .104 ? min(3, s.ac.ldFlap) : sl > .094 ? 2 : 1); else if (h < 200) slow(h < 130 ? min(3, s.ac.ldFlap) : 1);
        c.spd = approach(c.spd, h > 60 && (fin ? c.gear && sl > .106 : x.gL > 23000 && sl > .1) ? clamp((sl - .102) * 16, 0, .9) : 0, dt * .5);
        if (a.ver === 'FLARE') return; if (R && R.h < min(45, 4.2 * (-s.vy - .9) - s.vy * .6) && s.ra < 200) { AP.mode(null, 'FLARE'); AP.X(s).flr = s.vy; return; }
      } else { c.gear = 0; c.spd = 0; if (s.ra < 2200) slow(s.ra < 1300 ? s.ac.ldFlap : 3); if (a.lat !== 'HDG') AP.mode('HDG', null); if (s.ra < 700 && GEO.surface(s.x + sin(s.trk * D2R) * 900, s.z - cos(s.trk * D2R) * 900) !== 'water') c.gear = 1;
        if (s.ra < 190) { if (a.ver !== 'VS') { AP.mode(null, 'VS'); a.selVs = s.vs; } a.selVs = -clamp((s.ra - 10) * 9, 130, 1500); return; } }
      if (a.ver !== 'FLCH') AP.mode(null, 'FLCH'); a.selSpd = Math.round(sp);
    },
    goaround(dt, x, s, c, a, F, vs) {
      if (x.k === 1) { AP.toga(); c.spd = 0; c.arm = 0; x.f0 = max(1, s.ac.ldFlap - 2); setFlap(x.f0); if (has('OPS') && OPS.goAround && F && !F.goAround) OPS.goAround(); if (!F || !F.goAround) a.selAlt = Math.round((AP.pick() ? AP.pick().r.el / FT : 0) / 100) * 100 + 4000; } if (s.ra > 60 && s.vs > (s.eng.some(e => e.fail >= 1) ? 50 : 300)) gear(0); if (s.ra > 1200) { const w = F && F.wps; if (w) { const i = F.goAround ? min(a.wp | 0, w.length - 1) : w.findIndex(q => q.k === 'iaf'); a.wp = max(0, i); const X_ = AP.X(s); X_.dto = a.wp; X_.dtoP = [s.x, s.z]; X_.desc = 0; } else return; go('again'); }
    },
    again(dt, x, s, c, a, F, vs) { nav(a, F); if (c.gear && s.vs > 0) gear(0); if (a.ver !== 'FLCH' && a.ver !== 'ALT*' && a.ver !== 'ALT') AP.mode(null, 'FLCH'); a.selSpd = max(vs.flapSpeeds[1].man + 6, 195); const f = c.flap > 1 ? flapWant(true, vs, 99) : c.flap; if (f !== c.flap) setFlap(f); const g = AP.pick(), w = F.wps[a.wp]; if (w && w.k !== 'iaf' && w.k !== 'dep' && w.k !== 'yol') { go('descent'); } },
    rollout(dt, x, s, c, a, F) {
      const g = AP.pick(), k = s.gs; a.athr = 1; c.arm = 1; s.belts = 1; if (a.ver !== 'ROLLOUT') { AP.mode('ROLLOUT', 'ROLLOUT'); }
      c.gear = 1; if (s.wow[1] && s.wow[2]) { c.spd = 1; c.rev = s.wow[0] || x.t > 2.5 ? (k > 75 ? 1 : k > 55 ? .3 : 0) : 0; }
      const r = g && FDM.rwyAt(s.x, s.z, s.hdg, 40), left = r ? r.rwy.len - r.dist : 9999, need = (k * k - 28 * 28) * KT * KT / (2 * max(40, left - 160)); // runway running out, or no autobrake set: use the pedals
      if (s.wow[1] && s.wow[2] && k > 34 && (need > 2.1 || (!c.abrk && x.t > 1.5))) c.brk = approach(c.brk, clamp(max(need, 1.7) / 4.4 * (s.mu < .8 ? 1.4 : 1), .3, 1), dt * .8);
      if (k < 42) { c.rev = 0; const ap = GEO.near(s.x, s.z), n = nose(), st = stand(ap, F); if (!x.path && st) { const P = toStand(ap, st, n, x); x.cand = P; setPath(x, P); }
        if (k > 11 && x.path) { const n1 = nose(), q = x.path.find(p => hypot(p[0] - n1[0], p[1] - n1[1]) > 35); if (q && abs(wrap180(GEO.brg(n1[0], n1[1], q[0], q[1]) - s.hdg)) > 50) { x.path = null; c.abrk = 0; c.brk = .4; c.thr.fill(0); return; } } c.brk = 0; a.on = 0; c.abrk = 0; a.athr = 0; a.lat = 'HDG'; a.ver = 'ALT'; const pth = x.path, ln = x.len, i = x.i, ti = x.tI, ln2 = x.stop; go('taxi2'); x.path = pth; x.len = ln; x.i = i; x.tI = ti; x.stop = ln2; if (!has('ATC')) radio('Pistten çıkıyoruz.'); }
    },
    taxi2(dt, x, s, c, a, F) {
      a.on = 0; a.athr = 0; const ap = GEO.near(s.x, s.z), st = stand(ap, F); if (!live() && !s.eng.some(e => e.run)) return go('park'); if (!x.path) { if (!st) return go('park'); setPath(x, toStand(ap, st, nose(), x)); } c.park = 0; const off = !FDM.rwyAt(s.x, s.z, s.hdg, 8) || s.gs < 25;
      if (!x.cl && GEO.surface(s.x, s.z) !== 'rwy') { x.cl = 1; lights({ strobe: 0, land: 0, taxi: 1 }); c.spd = 0; c.arm = 0; c.rev = 0; c.trim = 0; if (c.flap) { setFlap(0); } } c.rev = 0;
      const slow = x.len[x.len.length - 1] - x.len[x.i] < 90 ? 6 : GEO.surface(s.x, s.z) === 'rwy' ? 32 : vTaxi(); const left = follow(dt, x, slow); if (left < 1.0 && s.gs < .3) return go('park');
      // far off the line for a while: plan again from here; after two plans a tug finishes the job
      x.lost = x.xt > 12 ? (x.lost || 0) + dt : 0; if (x.lost > 45) { x.lost = 0; x.path = null; x.re = (x.re || 0) + 1; if (x.re > 2 && has('OPS') && OPS.skip && OPS.skip('park')) note('Çekici araç uçağı park yerine götürdü.', 'iyi'); }
    },
    park(dt, x, s, c) { c.thr.fill(0); c.steer = 0; c.spd = 0; c.flap = 0; c.brk = .5; if (x.t < 1.2) return; c.park = 1; lights({ taxi: 0, land: 0, strobe: 0 }); s.apu = 1; if (x.t > 4) for (let i = 0; i < s.eng.length; i++) FDM.stop(i); if (x.t > 14 && s.eng.every(e => e.n1 < 12)) { lights({ beacon: 0 }); s.belts = 0; c.brk = 0; if (!x.dn) { x.dn = 1; note('Park tamam, motorlar kapandı.', 'iyi'); } go('done'); } },
    done() { }
  };
  /** heading (deg) that ends the glide on open water, or null */
  function sea(s, V, spare, old) {
    const Q = V * V / (G0 * tan(25 * D2R)); let b = null, bc = 1e9; for (let k = -11; k <= 12; k++) { const d = k * 15, h = wrap360(s.trk + d), T = abs(d) * D2R * Q, sg = sign(d) || 1, x0 = s.x + sg * Q * (cos(s.trk * D2R) - cos(h * D2R)), z0 = s.z + sg * Q * (sin(s.trk * D2R) - sin(h * D2R)), far = (s.y + spare - T * 1.15 / 14.3) * 13; if (far < 2500) continue;
      let ok = 1; for (let q = far * .8 - 1500; q < far * 1.15 + 2500 && ok; q += 400) ok = GEO.surface(x0 + sin(h * D2R) * q, z0 - cos(h * D2R) * q) === 'water'; if (!ok) continue; const c = abs(d) - cos((h - WX.wdir) * D2R) * WX.wind * 3 - (old !== undefined && old !== null && abs(wrap180(old - h)) < 20 ? 40 : 0); if (c < bc) { bc = c; b = h; } }
    return b;
  }
  /** shortest way (turn, straight, turn) from here to a final of f metres on runway r: {L (m to the touchdown point), need (height, m), a1, a2 (deg), dir (first turn, right +), th (track of the straight, deg), S (m)} */
  function reach(s, r, f, V) {
    const h1 = s.trk, h2 = r.hdg, Q = V * V / (G0 * tan(25 * D2R)), m = d => { const q = ((d % 360) + 360) % 360; return q > 350 ? 0 : q; }, px = s.x, pz = s.z, tx = r.x - sin(h2 * D2R) * f, tz = r.z + cos(h2 * D2R) * f; let b = null;
    for (const d1 of [1, -1]) for (const d2 of [1, -1]) { const dx = tx + d2 * Q * cos(h2 * D2R) - px - d1 * Q * cos(h1 * D2R), dz = tz + d2 * Q * sin(h2 * D2R) - pz - d1 * Q * sin(h1 * D2R), D = hypot(dx, dz); let S_ = D, th = GEO.brg(0, 0, dx, dz); if (d1 !== d2) { if (D < 2 * Q) continue; S_ = Math.sqrt(D * D - 4 * Q * Q); th += d1 * atan2(2 * Q, S_) * R2D; }
      const a1 = m(d1 * (th - h1)), a2 = m(d2 * (h2 - th)), T = (a1 + a2) * D2R * Q, L = T + S_ + f + 300; if (!b || L < b.L) b = { L, need: (T * 1.15 + S_ + max(0, f - 1500)) / (s.type === 'a359' ? 16.5 : 14.3) - 60 + min(f, 1500) / 9.5 + 300 / 12, a1, a2, dir: d1, th: wrap360(th), S: S_ }; }
    return b;
  }
  const stand = (ap, F) => ap.stands.find(t => F && t.id === F.standTo) || ap.stands.find(t => S.ac.span > 45 ? t.size === 'E' : true) || ap.stands[0];
  function toStand(ap, st, n, x) { const sx = ap.x + st.dx, sz = ap.z + st.dz, h = st.hdg * D2R, L = S.ac.span > 45 ? 75 : 50, v = S.gs * KT, lead = [sx - sin(h) * L, sz + cos(h) * L]; const P = route(ap, n[0], n[1], S.hdg, lead[0], lead[1], { minD: max(8, v * v / 1.5 + 12), maxD: 1600, rwyOk: true }); // drop a node that lies past the lead-in line
    P.push([sx, sz]); for (let i = P.length - 3; i > 0; i--) { const dx = P[i][0] - lead[0], dz = P[i][1] - lead[1]; if (hypot(dx, dz) < 18) P.splice(i, 1); else break; } return P; }
  function nav(a, F) { if (F && F.wps && F.wps.length && a.lat !== 'NAV' && a.lat !== 'LOC') AP.mode('NAV', null); if (!a.on && S.ra > 200) a.on = 1; }
  /** gear, flaps, speedbrake on the way down */
  function config(dt, x, s, c, vs, d) {
    if (x_app(s, d) && !c.gear && s.ias < FDM.K[s.type].vle - 5 && s.ra < 4500) gear(1); const f = flapWant(false, vs, d); if (f !== c.flap && s.t - x.flapT > 3) setFlap(f); if (s.alt < 10000) { lights({ land: 1 }); s.belts = 1; }
    const X_ = AP.X(s), over = s.ias - AP.target(), high = s.ap.ver === 'VNAV' && X_.path && X_.path.h < 1e8 ? s.y - X_.path.h : 0; x.sp = s.ra < 1000 || c.flap >= s.ac.ldFlap - 1 ? 0 : x.sp ? (over > 3 || high > 40 ? x.sp : 0) : over > 12 || high > 130 && over > -3 ? 1 : 0; if (!s.gnd) c.spd = approach(c.spd, x.sp * .75, dt * .4);
  }

  // ------------------------------------------------------------------ assistance while the player flies
  /** pilot monitoring: only configuration, never the flight path. Leaves things alone for 25 s after the player touched the flaps. */
  function help(dt, x) {
    const s = S, c = s.ctl, a = s.ac; x.k = (x.k || 0) + 1; if (x.k % 12) return; if (c.flap !== x.lastFlap) { x.lastFlap = c.flap; x.userFlap = s.t; } const free = s.t - x.userFlap > 25 && s.t - x.flapT > 5, H = x.hp, on = (k, f) => { if (!H[k]) { H[k] = 1; f(); } };
    const vs = FDM.vspeeds(s), g = AP.pick(), R = g ? (AP.rel || AP.relTo(g)) : null, F = flt();
    if (s.gnd) {
      const td = s.td && FDM.fcs(s).landed; if (!td && s.gs < 45 && s.eng.some(e => e.run)) { H.air = H.gu = 0; const r = FDM.rwyAt(s.x, s.z, s.hdg, 10); if (s.gs > 3 || r) on('to', () => { if (c.flap !== a.toFlap && c.flap < 1) { c.flap = x.lastFlap = a.toFlap; note('Kalkış için flap ' + a.flapN[a.toFlap] + ' ayarladım.'); } if (abs(c.trim - FDM.toTrim(s)) > .02) c.trim = FDM.toTrim(s); lights({ beacon: 1, taxi: 1 }); }); if (r && abs(wrap180(r.rwy.hdg - s.hdg)) < 20) on('ru', () => { lights({ strobe: 1, land: 1 }); c.arm = 1; c.abrk = 3; note('Işıklar açık, frenler ve spoyler hazır. Kalkışa hazırız.'); }); }
      if (td) { H.to = H.ru = 0; if (s.gs < 30 && GEO.surface(s.x, s.z) !== 'rwy') on('cl', () => { c.spd = 0; c.arm = 0; c.abrk = 0; c.flap = x.lastFlap = 0; lights({ strobe: 0, land: 0, taxi: 1 }); note('Flapları topladım, taksi ışığı açık.'); }); }
      return;
    }
    const inb = R && R.d > -500 && R.d < 40000 && abs(wrap180(s.trk - g.hdg)) < 100, d = R ? min(hypot(R.d, R.y) / NM, inb ? 99 : 999) : 999, apr = F && ['alçalma', 'yaklaşma'].includes(F.ph), away = F && F.goAround, up = s.vs > 150 && !apr && !(inb && s.ap.ver === 'GS');
    if (s.ra > 60 && s.vs > 250 && c.gear && s.vs > 0 && !H.gd) on('gu', () => { gear(0); H.cl = 0; }); if (s.ra > 1500 && s.vs > 200) { H.gd = H.ar = 0; if (c.arm) c.arm = 0; if (c.abrk === 3) c.abrk = 0; }
    if (up && s.ra > 800 && c.flap && free && !H.gd) { const f = flapWant(true, vs, 99); if (f !== c.flap) setFlap(f); }
    if (inb && !away && s.vs < 100 && d < 22 && s.ra < 9000) {
      if (d < 7.5 && !c.gear && s.ra < 3500) { if (s.ias < FDM.K[s.type].vle - 5) { H.gd = 1; gear(1); } else if (!H.gs) { H.gs = 1; note('Hız fazla, iniş takımı için ' + (FDM.K[s.type].vle - 10) + ' knota yavaşla.', 'uyari'); } }
      if (free) { const f = helpFlap(s, c, a, vs, d); if (f !== c.flap) setFlap(f); } if (d < 9 && s.ra < 3000) on('ar', () => { c.arm = 1; c.abrk = 2; s.belts = 1; H.gu = 0; H.cl = 0; lights({ land: 1, taxi: 1, strobe: 1 }); note('Spoyler ve otomatik fren hazır, iniş ışıkları açık.'); });
    }
    if (!s.ap.athr && !H.at && !s.warn.eng0 && !s.warn.eng1 && (up ? s.ra > 1500 : s.vs < 400) && s.ra > 400) on('at', () => { s.ap.athr = 1; note('Otomatik gaz açık: hızı o tutuyor. Gaz koluna dokunursan sana geçer.'); });
    if (s.alt > 10200 && s.lt.land) lights({ land: 0, taxi: 0 });
  }
  function helpFlap(s, c, a, vs, d) { const i = c.flap, n = i + 1; if (i >= a.ldFlap || abs(FDM.fcs(s).fi - i) > .2 || s.ias > a.vfe[n] - 5) return i; if (d < 6.5 && s.gearPos > .9) return n; const lim = d < 9 ? min(4, a.ldFlap - 1) : d < 14 ? 2 : 1; return i < lim && s.ias < vs.flapSpeeds[i].man + 14 ? n : i; }

  return { on: false, stage: '', rot: 0, help: { config: true }, /** S.push value that moves the aircraft backwards */ pushSign: -1, step, sync: () => { X(S).stage = ''; PILOT.stage = ''; }, route, smooth, mkWps, sched, X: () => X(S), stages: Object.keys(stages) };
})();
