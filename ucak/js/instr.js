// İlay Airlines — INSTR: canvas drawing of the flight-deck displays (PFD, ND, EICAS/ECAM, system pages, MCP/FCU, standby, clock, CDU, airport chart).
// Every painter has the form  painter(ctx, w, h, S, style, …)  and fills the rectangle 0,0,w,h of the current transform.
// style: 'boeing' | 'airbus'. Colours, symbols and layouts follow the conventions of each family. AP / FLT / FDM / APTS may be missing.
'use strict';
const INSTR = (() => {
  const FONT = 'B612, "DejaVu Sans", Verdana, Arial, sans-serif';
  const C = { w: '#f3f6f8', g: '#22e65c', c: '#38dcff', m: '#ff62f2', a: '#ffb21a', r: '#ff3030', y: '#ffe83a', gr: '#9aa5ad', dk: '#3c444b', sky: '#1d7fd0', gnd: '#8a5722', skyA: '#2fa3e2', gndA: '#8d5a2c', tape: '#3d454d', tapeA: '#565e66' };
  const has = { AP: () => typeof AP !== 'undefined' && AP, FLT: () => typeof FLT !== 'undefined' && FLT, FDM: () => typeof FDM !== 'undefined' && FDM, APTS: () => typeof APTS !== 'undefined' && APTS };
  let K = 1, B = '';                        // font boost and weight for small sizes, set by frame()
  if (typeof document !== 'undefined' && document.fonts && document.fonts.load) for (const f of ['16px B612', 'bold 16px B612']) document.fonts.load(f).catch(() => { });

  // ---------------------------------------------------------------- helpers
  /** virtual coordinate frame VW×VH, uniformly scaled and centred into w×h; text grows when the result is small */
  function frame(c, w, h, VW, VH, fn, bg = '#04070a') {
    const s = Math.min(w / VW, h / VH), m = c.getTransform ? c.getTransform() : { a: 1, b: 0 }, cv = c.canvas, dpr = cv && cv.isConnected && cv.clientWidth ? cv.clientWidth / cv.width : 1, px = s * Math.hypot(m.a, m.b) * dpr, k0 = K   // size on the screen in CSS pixels decides the text size
     , b0 = B;
    c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); }
    c.translate((w - VW * s) / 2, (h - VH * s) / 2); c.scale(s, s); K = px < .32 ? 1.36 : px < .5 ? 1.2 : px < .7 ? 1.08 : 1; B = px < .7 ? 'bold ' : ''; c.lineJoin = 'round'; c.textBaseline = 'middle';
    try { fn(px); } finally { c.restore(); K = k0; B = b0; }
  }
  function T(c, s, x, y, z, col, al = 'center', bold) { c.font = (bold ? 'bold ' : B) + Math.round(z * K) + 'px ' + FONT; c.textAlign = al; c.textBaseline = 'middle'; if (col) c.fillStyle = col; c.fillText(s, x, y + z * .04); }
  function L(c, col, lw, ...p) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < p.length; i += 2) i && p[i] !== null ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.stroke(); }
  function P(c, fill, str, lw, ...p) { c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (str) { c.strokeStyle = str; c.lineWidth = lw; c.stroke(); } }
  function RR(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const box = (c, x, y, w, h, fill, str, lw = 2) => { if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); } if (str) { c.strokeStyle = str; c.lineWidth = lw; c.strokeRect(x, y, w, h); } };
  const pad = (v, n) => String(Math.round(v)).padStart(n, '0');
  const h3 = v => pad(((Math.round(v) + 359) % 360) + 1, 3);
  const hm = t => { t = ((t % 24) + 24) % 24; const m = Math.floor(t * 60); return pad(Math.floor(m / 60), 2) + ':' + pad(m % 60, 2); };
  const utc = () => (WX.tod - 3 + 24) % 24;
  const ok = v => typeof v === 'number' && isFinite(v);
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const blink = () => now() % 900 < 580;

  /** Rolling last digits (like a drum) centred at x,y; step = value per row, mod = wrap, lh = row height */
  function drum(c, v, step, mod, n, x, y, lh, z, col) { const k = Math.floor(v / step), f = v / step - k; for (let i = -1; i <= 2; i++) { const d = (((k + i) * step) % mod + mod) % mod; T(c, pad(d, n), x, y - (i - f) * lh, z, col); } }

  // ---------------------------------------------------------------- data shared by all displays
  let spC = { t: -1e9, s: null, v: null };
  /** speeds for the tape: {v1,vr,v2,vref,vapp,vls,vmax,green,stall,bugs:[[kt,label]]} (cached 0.5 s) */
  function speeds(S) {
    const t = now(); if (spC.s === S && t - spC.t < 500 && spC.f === S.ctl.flap) return spC.v;
    const ac = S.ac, k = Math.sqrt(S.mass / ac.mlw), o = { vref: ac.vref * k, vr: ac.vr * Math.sqrt(S.mass / ac.mtow) }; o.v2 = o.vr + 5; o.v1 = o.vr - 4; o.vapp = o.vref + 5; o.green = o.vref + 62;
    const n = ac.flaps.length - 1, fr = clamp((ac.ldFlap - S.ctl.flap) / ac.ldFlap, 0, 1); o.vls = o.vref * (.985 + .42 * fr); o.flapSpeeds = null;
    const F = has.FDM(); if (F && F.vspeeds) { try { const r = F.vspeeds(S) || {}; for (const q in r) if (ok(r[q]) || (r[q] && typeof r[q] === 'object')) o[q] = r[q]; } catch (e) { } }
    o.vmaxNow = Math.min(ac.vfe[S.ctl.flap] || ac.vmo, S.ctl.gear ? (ac.id[0] === 'b' ? 270 : 280) : 999, S.mach > .4 && S.ias > 100 ? ac.mmo / S.mach * S.ias : ac.vmo, ac.vmo); o.stall = o.vls / 1.23;
    if (ok(o.vs1g)) o.stall = o.vs1g;
    // manoeuvring speed per flap detent; bugs = the labels shown on a Boeing tape
    const fs = o.flapSpeeds; o.man = ac.flapN.map((_, i) => Array.isArray(fs) && fs[i] ? (ok(fs[i]) ? fs[i] : fs[i].man) : i ? o.vref * (1 + .36 * Math.pow(1 - i / (n + .6), 1.3)) : o.green); o.bugs = []; for (let i = 0; i < ac.ldFlap; i++) if (ac.flapN[i] !== '10' && ac.flapN[i] !== '20') o.bugs.push([o.man[i], ac.flapN[i]]);
    spC = { t, s: S, v: o, f: S.ctl.flap }; return o;
  }
  let tr = { s: null, t: 0, v: 0, a: 0 };
  /** speed trend: change in knots expected over the next 10 s */
  function trend(S) { if (tr.s !== S || S.t < tr.t) tr = { s: S, t: S.t, v: S.ias, a: 0 }; const dt = S.t - tr.t; if (dt > .08) { const a = (S.ias - tr.v) / dt; tr.a = lerp(tr.a, clamp(a * 10, -80, 80), clamp(dt * 1.6, .05, 1)); tr.t = S.t; tr.v = S.ias; } return S.ias > 35 ? tr.a : 0; }

  const LAT = { boeing: { HDG: 'HDG SEL', NAV: 'LNAV', LNAV: 'LNAV', LOC: 'VOR/LOC', APP: 'VOR/LOC', ROLL: 'ROLLOUT', ROLLOUT: 'ROLLOUT', TOGA: 'TO/GA', RWY: 'TO/GA', TRK: 'TRK SEL' }, airbus: { HDG: 'HDG', NAV: 'NAV', LNAV: 'NAV', LOC: 'LOC', APP: 'LOC', ROLL: 'ROLL OUT', ROLLOUT: 'ROLL OUT', TOGA: 'GA TRK', RWY: 'RWY', TRK: 'TRACK' } };
  const VER = { boeing: { VS: 'V/S', ALT: 'ALT HOLD', ALTACQ: 'ALT ACQ', 'ALT*': 'ALT ACQ', FLCH: 'MCP SPD', OPCLB: 'MCP SPD', OPDES: 'MCP SPD', CLB: 'VNAV SPD', DES: 'VNAV PTH', VNAV: 'VNAV PTH', GS: 'G/S', FLARE: 'FLARE', TOGA: 'TO/GA', SRS: 'TO/GA', ROLLOUT: '' }, airbus: { VS: 'V/S', ALT: 'ALT', ALTACQ: 'ALT*', 'ALT*': 'ALT*', FLCH: 'OP CLB', OPCLB: 'OP CLB', OPDES: 'OP DES', CLB: 'CLB', DES: 'DES', VNAV: 'DES', GS: 'G/S', FLARE: 'FLARE', TOGA: 'SRS', SRS: 'SRS', ROLLOUT: '' } };
  /** normalised mode annunciations */
  function fma(S, style) {
    const a = S.ap, st = style === 'airbus' ? 'airbus' : 'boeing', la = String(a.lat || '').toUpperCase(), ve = String(a.ver || '').toUpperCase(), act = a.on || a.fd;
    const o = { lat: act ? (LAT[st][la] !== undefined ? LAT[st][la] : la) : '', ver: act ? (VER[st][ve] !== undefined ? VER[st][ve] : ve) : '', latArm: a.armLoc ? (st === 'boeing' ? 'VOR/LOC' : 'LOC') : '', verArm: a.armGs ? 'G/S' : '', at: '', la, ve };
    const wide = S.type === 'b77w'; if (st === 'boeing' && wide) { if (o.lat === 'VOR/LOC') o.lat = 'LOC'; if (o.latArm) o.latArm = 'LOC'; if (o.ver === 'MCP SPD') o.ver = 'FLCH SPD'; if (o.ver === 'ALT HOLD') o.ver = 'ALT'; }
    const climbing = a.selAlt > S.alt; if (ve === 'FLCH' && st === 'airbus' && act) o.ver = climbing ? 'OP CLB' : 'OP DES'; if (ve === 'VNAV' && act) o.ver = st === 'airbus' ? (Math.abs(S.vs) < 200 ? 'ALT CRZ' : S.vs > 0 ? 'CLB' : 'DES') : (S.vs > 300 ? 'VNAV SPD' : 'VNAV PTH');
    if (!o.verArm && act && Math.abs(a.selAlt - S.alt) > 250 && !['ALT', 'GS', 'FLARE', 'ROLLOUT'].includes(ve)) o.verArm = st === 'airbus' ? 'ALT' : '';
    if (a.athr) { if (st === 'boeing') o.at = ['TOGA', 'SRS'].includes(ve) ? (wide ? 'THR REF' : 'N1') : ve === 'FLARE' || ve === 'ROLLOUT' ? (wide ? 'IDLE' : 'RETARD') : ve === 'FLCH' ? (climbing ? (wide ? 'THR REF' : 'N1') : (wide ? 'IDLE' : 'RETARD')) : (wide ? 'SPD' : 'MCP SPD'); else o.at = ['TOGA', 'SRS'].includes(ve) ? 'MAN TOGA' : ve === 'FLARE' || ve === 'ROLLOUT' ? 'THR IDLE' : ve === 'FLCH' ? (climbing ? 'THR CLB' : 'THR IDLE') : S.mach > .7 ? 'MACH' : 'SPEED'; }
    o.app = la === 'LOC' && (ve === 'GS' || ve === 'FLARE' || ve === 'ROLLOUT'); return o;
  }
  const ils = S => { const A = has.AP(), la = String(S.ap.lat).toUpperCase(), on = la === 'LOC' || la === 'APP' || S.ap.armLoc || S.ap.armGs || ['yaklaşma', 'iniş', 'alçalma'].includes((has.FLT() || {}).ph); if (!A || !ok(A.devLoc) || !on || (S.gnd && S.gs < 40)) return null; return { loc: clamp(A.devLoc, -2.5, 2.5), gs: ok(A.devGs) ? clamp(A.devGs, -2.5, 2.5) : 0, dme: ok(A.dme) ? A.dme : null }; };
  const fdc = S => { const A = has.AP(); return A && A.fdCmd && ok(A.fdCmd.pit) && (S.ap.fd || S.ap.on) && !['ROLLOUT'].includes(String(S.ap.ver).toUpperCase()) ? A.fdCmd : null; };
  const dhOf = S => ok(S.ap.dh) ? S.ap.dh : 200;
  const ffOf = e => e.ff || 0;                       // kg/h

  /** active crew messages: [{t, k}] with k 'w' warning (red) | 'c' caution (amber) | 'm' memo (green) | 'i' info (cyan/white) */
  function messages(S, style) {
    const W = S.warn || {}, o = [], ab = style === 'airbus', add = (c, t, k) => { if (c) o.push({ t, k }); };
    for (let i = 0; i < S.eng.length; i++) { const n = ab ? 'ENG ' + (i + 1) : i ? 'R' : 'L'; add(W['fire' + i] || S.eng[i].fire, ab ? n + ' FIRE' : 'FIRE ENG ' + n, 'w'); }
    add(W.pullup, 'PULL UP', 'w'); add(W.stall, 'STALL', 'w'); add(W.config, ab ? 'T.O CONFIG' : 'CONFIG FLAPS', 'w'); add(W.gear, ab ? 'L/G GEAR NOT DOWN' : 'CONFIG GEAR', 'w'); add(W.overspeed, 'OVERSPEED', 'w'); add(W.cabin, ab ? 'CAB PR EXCESS CAB ALT' : 'CABIN ALTITUDE', 'w');
    for (let i = 0; i < S.eng.length; i++) { const n = ab ? 'ENG ' + (i + 1) : 'ENG ' + (i ? 'R' : 'L'); add(W['eng' + i] || S.eng[i].fail, n + (ab ? ' FAIL' : ' FAIL'), 'c'); }
    add(W.terrain && !W.pullup, 'TERRAIN', 'c'); add(W.sinkrate, 'SINK RATE', 'c'); add(W.flap, ab ? 'F/CTL FLAPS' : 'FLAPS', 'c'); add(W.fuel, ab ? 'FUEL LO LVL' : 'FUEL QTY LOW', 'c'); add(W.hyd || S.hyd < .3 && S.eng.some(e => e.on), ab ? 'HYD LO PR' : 'HYD PRESS', 'c'); add(W.bank, 'BANK ANGLE', 'c'); add(S.gnd && S.door > .5 && S.eng.some(e => e.on), ab ? 'DOOR L1' : 'DOOR ENTRY 1L', 'c');
    add(S.ctl.spd > .03 && !S.gnd, ab ? 'SPEED BRK' : 'SPEEDBRAKE EXT', S.ra < 800 ? 'c' : 'm');
    add(S.ctl.park, ab ? 'PARK BRK' : 'PARKING BRAKE', 'm'); add(S.belts, 'SEAT BELTS', 'm'); add(S.ctl.arm, ab ? 'GND SPLRS ARMED' : 'SPEEDBRAKE ARMED', 'm'); add(S.ctl.abrk, (ab ? 'AUTO BRK ' : 'AUTOBRAKE ') + [0, 'LO', 'MED', 'MAX'][S.ctl.abrk], 'm'); add(S.apu > .5, ab ? 'APU AVAIL' : 'APU RUNNING', 'm'); add(S.lt.land, 'LDG LT', 'm'); add(WX.T < 5 && WX.rain > 0, 'ENG A.ICE', 'm');
    return o;
  }

  // ---------------------------------------------------------------- PFD
  function attitude(c, S, x, y, ppd, ab, clip, R) {
    const p = S.pit, r = S.rol * D2R;
    c.save(); clip(); c.clip(); c.translate(x, y); c.rotate(-r); const oy = clamp(p * ppd, -78 * ppd, 78 * ppd);
    // the sky or the ground always stays visible at extreme pitch
    const hy = clamp(oy, -R * .86, R * .86);
    c.fillStyle = ab ? C.skyA : C.sky; c.fillRect(-700, -900, 1400, 900 + hy); c.fillStyle = ab ? C.gndA : C.gnd; c.fillRect(-700, hy, 1400, 900); L(c, C.w, 2.5, -700, hy, 700, hy);
    c.save(); c.beginPath(); c.rect(-R, -R * .74, 2 * R, R * 1.5); c.clip();
    for (let d = Math.ceil((p - 24) / 2.5) * 2.5; d <= p + 24; d += 2.5) { if (!d || Math.abs(d) > 88) continue; const Y = oy - d * ppd, ten = d % 10 === 0, five = d % 5 === 0, w = ten ? 58 : five ? 29 : 14; L(c, C.w, 2.2, -w, Y, w, Y); if (ten) { T(c, Math.abs(d), -w - 20, Y, 19, C.w); T(c, Math.abs(d), w + 20, Y, 19, C.w); } }
    if (Math.abs(p) > 30) { const s = p > 0 ? 1 : -1; for (let q = 0; q < 3; q++) { const Y = oy - s * (35 + q * 15) * ppd; L(c, C.r, 5, -50, Y - s * 24, 0, Y, 50, Y - s * 24); } }
    c.restore();
    // rotating bank pointer and slip bar
    const rb = R * (ab ? .93 : .87), hot = Math.abs(S.rol) > (ab ? 45 : 35), col = hot ? C.a : ab ? C.y : C.w, sl = clamp((S.ny || 0) * 150, -26, 26);
    P(c, ab ? null : hot ? C.a : C.w, col, 2.5, 0, -rb, -11, -rb + 17, 11, -rb + 17); if (ab) P(c, null, col, 2.5, -13 + sl, -rb + 21, 13 + sl, -rb + 21, 17 + sl, -rb + 29, -17 + sl, -rb + 29); else box(c, -12 + sl, -rb + 20, 24, 6, Math.abs(sl) > 13 ? C.w : null, col, 2);
    c.restore();
    // fixed bank scale
    c.save(); c.translate(x, y); for (const b of [-60, -45, -30, -20, -10, 10, 20, 30, 45, 60]) { if (ab && Math.abs(b) === 60) continue; c.save(); c.rotate(b * D2R); L(c, C.w, 2.5, 0, -rb, 0, -rb - (Math.abs(b) % 30 ? 9 : 17)); c.restore(); } P(c, ab ? null : C.w, ab ? C.y : C.w, 2.5, 0, -rb - 1, -9, -rb - 15, 9, -rb - 15); c.restore();
  }
  function wings(c, x, y, ab) {
    const col = ab ? C.y : C.w; c.save(); c.translate(x, y); for (const s of [-1, 1]) P(c, '#05080a', col, 2.4, s * 112, -5, s * 52, -5, s * 52, 21, s * 62, 21, s * 62, 5, s * 112, 5); c.fillStyle = '#05080a'; c.fillRect(-5.5, -5.5, 11, 11); c.strokeStyle = col; c.strokeRect(-5.5, -5.5, 11, 11); c.restore();
  }
  function bars(c, S, x, y, ppd, ab) { const f = fdc(S); if (!f) return; const dy = clamp((S.pit - f.pit) * ppd, -92, 92), dx = clamp((f.rol - S.rol) * 3.2, -88, 88), col = ab ? C.g : C.m; L(c, col, 4.5, x - 78, y + dy, x + 78, y + dy); L(c, col, 4.5, x + dx, y - 78, x + dx, y + 78); }

  function pfd(c, w, h, S, style) {
    if (S.elec === 0) return dark(c, w, h); const ab = style === 'airbus';
    frame(c, w, h, 600, 600, () => {
      const cx = 268, cy = ab ? 292 : 280, R = ab ? 158 : 152, ppd = ab ? 6.4 : 6.8, f = fma(S, style), I = ils(S), sp = speeds(S);
      attitude(c, S, cx, cy, ppd, ab, () => { if (ab) { c.beginPath(); c.moveTo(cx - 128, cy - 92); c.arc(cx, cy, R, 215.7 * D2R, 324.3 * D2R); c.lineTo(cx + 128, cy + 92); c.arc(cx, cy, R, 35.7 * D2R, 144.3 * D2R); c.closePath(); } else RR(c, cx - R, cy - R, 2 * R, 2 * R, 26); }, R);
      bars(c, S, cx, cy, ppd, ab); wings(c, cx, cy, ab);
      speedTape(c, S, sp, ab, f); altTape(c, S, ab); vsi(c, S, ab); (ab ? hdgTape : hdgArc)(c, S);
      // radio altitude and minimums
      const ra = S.ra, dh = dhOf(S), appr = I || f.la === 'LOC'; if (ra < 2500 && ra > -20) { const v = Math.max(0, ra < 50 ? Math.round(ra) : ra < 500 ? Math.round(ra / 5) * 5 : Math.round(ra / 10) * 10), low = ra <= dh && !S.gnd && appr; T(c, v, cx, ab ? cy + 128 : cy + R - 20, 28, low ? C.a : ab ? C.g : C.w, 'center', 1); }
      if (appr && !S.gnd) { if (ab) { T(c, 'RADIO', 530, 84, 16, C.w, 'right'); T(c, dh, 540, 84, 18, C.c, 'left'); } else { T(c, 'RADIO', 415, cy + R + 14, 15, C.g, 'right'); T(c, dh, 415, cy + R + 32, 18, C.g, 'right'); } }
      if (appr && !S.gnd && ra < dh && ra > 5) T(c, ab ? 'DH' : 'MINIMUMS', cx + (ab ? 60 : 0), ab ? cy + 100 : cy + R - 48, 22, C.a, 'center', 1);
      // LOC / GS deviation
      if (I) {
        const ly = ab ? cy + R + 13 : cy + R + 13, gx = ab ? cx + R + 16 : cx + R + 13, d = 38, inG = f.la === 'LOC' || S.ap.armLoc, col = C.m;
        if (!ab) box(c, cx - 100, ly - 11, 200, 22, '#0a0f13'), box(c, gx - 11, cy - 100, 22, 200, '#0a0f13');
        for (const k of [-2, -1, 1, 2]) { c.strokeStyle = C.w; c.lineWidth = 2; c.beginPath(); c.arc(cx + k * d, ly, 4.5, 0, 7); c.stroke(); c.beginPath(); c.arc(gx, cy + k * d, 4.5, 0, 7); c.stroke(); }
        L(c, ab ? C.y : C.w, ab ? 4 : 2.5, cx, ly - 11, cx, ly + 11); L(c, ab ? C.y : C.w, ab ? 4 : 2.5, gx - 11, cy, gx + 11, cy);
        const lx = cx + clamp(I.loc, -2.35, 2.35) * d, gy = cy - clamp(I.gs, -2.35, 2.35) * d; P(c, Math.abs(I.loc) < 2.3 ? col : null, col, 2.5, lx - 13, ly, lx, ly - 8, lx + 13, ly, lx, ly + 8); P(c, Math.abs(I.gs) < 2.3 ? col : null, col, 2.5, gx, gy - 13, gx - 8, gy, gx, gy + 13, gx + 8, gy);
        const F = has.FLT(), rw = F && F.rwyTo; if (ab) { T(c, 'ILS' + (rw ? ' ' + rw : ''), 22, 528, 15, C.m, 'left'); if (I.dme !== null) T(c, I.dme.toFixed(1) + ' NM', 22, 578, 17, C.m, 'left'); } else { T(c, 'ILS' + (rw ? '/' + rw : '') + (inG ? '' : ''), cx - R + 4, 72 + 34, 14, C.w, 'left'); if (I.dme !== null) T(c, 'DME ' + I.dme.toFixed(1), cx - R + 4, 72 + 50, 14, C.w, 'left'); }
      }
      // centre warnings
      const W = S.warn || {}; if (blink()) { const t = W.pullup ? 'PULL UP' : W.stall ? (ab ? 'STALL STALL' : 'STALL') : W.terrain ? 'TERRAIN' : W.sinkrate ? 'SINK RATE' : W.bank ? 'BANK ANGLE' : ''; if (t) { const red = W.pullup || W.stall; c.font = 'bold 30px ' + FONT; const tw = c.measureText(t).width + 24; box(c, cx - tw / 2, cy + 52, tw, 38, 'rgba(0,0,0,.75)'); T(c, t, cx, cy + 71, 28, red ? C.r : C.a, 'center', 1); } }
      (ab ? fmaA : fmaB)(c, S, f, I, cx, cy, R);
    });
  }
  function fmaB(c, S, f, I, cx, cy, R) {
    const y = 8, w = 116, x0 = cx - w * 1.5; box(c, x0, y, w * 3, 56, '#20272d'); L(c, '#5c676f', 2, x0 + w, y, x0 + w, y + 56, null, 0); L(c, '#5c676f', 2, x0 + 2 * w, y, x0 + 2 * w, y + 56);
    [f.at, f.lat, f.ver].forEach((t, i) => t && T(c, t, x0 + w * (i + .5), y + 16, 18, C.g)); if (f.latArm) T(c, f.latArm, x0 + w * 1.5, y + 40, 16, C.w); if (f.verArm) T(c, f.verArm, x0 + w * 2.5, y + 40, 16, C.w);
    const st = f.ve === 'FLARE' || f.app && S.ap.on && S.ra < 1500 ? (S.type === 'b77w' ? 'LAND 3' : 'CMD') : S.ap.on ? (S.type === 'b77w' ? 'A/P' : 'CMD') : S.ap.fd ? 'FD' : ''; T(c, st, cx, 98, 24, C.g, 'center', 1);
  }
  function fmaA(c, S, f, I) {
    const X = [8, 128, 246, 358, 470, 592]; for (let i = 1; i < 5; i++) L(c, '#c9d2d8', 2, X[i], 4, X[i], 66); const m = i => (X[i] + X[i + 1]) / 2;
    if (f.at) { const p = f.at.split(' '); if (p[0] === 'MAN') { box(c, X[0] + 14, 6, 92, 42, null, C.w); T(c, p[0], m(0), 17, 17, C.w); T(c, p[1], m(0), 37, 17, C.w); } else T(c, f.at, m(0), 16, 18, C.g); } else if (S.ctl.thr[0] > .97) T(c, 'MAN TOGA', m(0), 16, 17, C.w);
    if (f.ver) T(c, f.ver === 'V/S' ? 'V/S' : f.ver, m(1) - (f.ver === 'V/S' ? 26 : 0), 16, 18, C.g); if (f.ver === 'V/S') T(c, (S.ap.selVs > 0 ? '+' : '') + Math.round(S.ap.selVs), m(1) + 24, 16, 18, C.c); if (f.verArm) T(c, f.verArm, m(1), 38, 17, C.c);
    if (f.lat) T(c, f.lat, m(2), 16, 18, C.g); if (f.latArm) T(c, f.latArm, m(2), 38, 17, C.c);
    if (f.app || (S.ap.armGs && I)) { T(c, S.ap.on ? 'CAT 3' : 'CAT 1', m(3), 16, 17, C.w); if (S.ap.on) T(c, 'DUAL', m(3), 38, 17, C.w); }
    if (S.ap.on) T(c, 'AP1', m(4), 14, 17, C.w); if (S.ap.fd) T(c, '1 FD 2', m(4), 34, 17, C.w); if (S.ap.athr) T(c, 'A/THR', m(4), 54, 17, C.w);
  }
  function speedTape(c, S, sp, ab, f) {
    const x = ab ? 26 : 16, w = ab ? 66 : 66, cy = ab ? 292 : 280, H = ab ? 158 : 196, k = ab ? 3.7 : 3.15, v = Math.max(ab ? 30 : 30, S.ias), Y = s => cy - (s - v) * k, xr = x + w;
    c.save(); c.beginPath(); c.rect(x - 24, cy - H, w + 78, 2 * H); c.clip(); c.fillStyle = ab ? C.tapeA : C.tape; c.fillRect(x, cy - H, w, 2 * H);
    for (let s = Math.max(30, Math.floor((v - H / k) / 10) * 10); s <= v + H / k; s += 10) { const y = Y(s); L(c, C.w, 2.2, xr - 13, y, xr, y); if (s % 20 === 0) T(c, ab ? pad(s, 3) : s, xr - 18, y, ab ? 20 : 21, C.w, 'right'); }
    if (S.ias > 40 || !S.gnd) {
      const air = !S.gnd, top = cy - H, bot = cy + H;
      // overspeed: red/black barber pole
      const ym = Y(sp.vmaxNow); if (ym > top) { for (let y = ym; y > top - 14; y -= 14) { c.fillStyle = C.r; c.fillRect(xr, y - 7, 9, 7); c.fillStyle = '#000'; c.fillRect(xr, y - 14, 9, 7); } c.fillStyle = C.r; c.fillRect(xr, ym - 2, 9, 3); }
      if (air) { const yv = Y(sp.vls), yp = Y(sp.vls * .94), ys = Y(sp.stall); if (yv < bot) { L(c, C.a, ab ? 3.5 : 3, xr, yv, xr + 9, yv, xr + 9, null, 0); if (ab) { L(c, C.a, 3, xr, yv, xr + 8, yv, xr + 8, yp); for (let y = yp; y < ys; y += 14) { c.fillStyle = C.a; c.fillRect(xr + 1, y, 8, 7); c.fillStyle = '#000'; c.fillRect(xr + 1, y + 7, 8, 7); } c.fillStyle = C.r; c.fillRect(xr + 1, Math.max(yp, ys), 9, 400); } else { L(c, C.a, 3, xr + 1.5, yv, xr + 8, yv, xr + 8, yp + 6); for (let y = yp + 6; y < bot + 14; y += 14) { c.fillStyle = C.r; c.fillRect(xr, y, 9, 7); c.fillStyle = '#000'; c.fillRect(xr, y + 7, 9, 7); } } } }
    }
    // bugs
    const lab = (s, t, col) => { const y = Y(s); if (Math.abs(y - cy) > H + 8) return; if (ab) T(c, t, xr + 5, y, 17, col, 'left'); else { L(c, col, 2.5, xr - 6, y, xr + 10, y); T(c, t, xr + 12, y, 15, col, 'left'); } };
    const to = S.gnd || (S.ra < 2500 && S.vs > 300 && S.ctl.flap > 0 && !ils(S));
    if (to && S.ctl.flap > 0) { lab(sp.v1, ab ? '1' : 'V1', ab ? C.c : C.g); lab(sp.vr, ab ? '○' : 'VR', ab ? C.c : C.g); if (!ab) lab(sp.v2, 'V2', C.g); }
    if (!S.gnd) { if (ab) { if (S.ctl.flap === 0) { const y = Y(sp.green); c.strokeStyle = C.g; c.lineWidth = 3; c.beginPath(); c.arc(xr + 8, y, 5, 0, 7); c.stroke(); } else if (S.ctl.flap === 1) lab(sp.man[1], 'S', C.g); else if (S.ctl.flap < S.ac.ldFlap) lab(sp.man[S.ctl.flap], 'F', C.g); } else { if (S.alt < 20000) for (const b of sp.bugs) lab(b[0], b[1], C.g); if (S.ctl.flap >= S.ac.ldFlap - 2) lab(sp.vref, 'REF', C.g); } }
    // selected speed bug
    const sel = clamp(S.ap.selSpd, v - H / k + 1, v + H / k - 1), ysel = Y(sel); if (ab) P(c, null, C.m, 3, xr + 1, ysel, xr + 17, ysel - 9, xr + 17, ysel + 9); else P(c, null, C.m, 3, xr - 8, ysel, xr + 5, ysel - 11, xr + 18, ysel - 11, xr + 18, ysel + 11, xr + 5, ysel + 11);
    // trend arrow
    const td = trend(S); if (Math.abs(td) > 3) { const y2 = cy - clamp(td * k, -H + 12, H - 12), s = td > 0 ? 1 : -1, tx = ab ? xr - 6 : xr - 2; L(c, ab ? C.y : C.g, 3, tx, cy, tx, y2); P(c, ab ? C.y : C.g, null, 0, tx, y2 - 6 * s, tx - 6, y2 + 5 * s, tx + 6, y2 + 5 * s); }
    c.restore();
    if (ab) { L(c, C.w, 2, xr, cy - H, xr, cy + H); L(c, C.w, 2, x, cy - H, xr + 14, cy - H); L(c, C.w, 2, x, cy + H, xr + 14, cy + H); L(c, C.y, 4, x - 10, cy, x + 14, cy); P(c, C.y, null, 0, xr - 3, cy, xr + 14, cy - 8, xr + 14, cy + 8); }
    else { const bx = x - 12, bw = 70; P(c, '#04070a', C.w, 2.5, bx, cy - 28, bx + bw, cy - 28, bx + bw, cy - 8, bx + bw + 10, cy, bx + bw, cy + 8, bx + bw, cy + 28, bx, cy + 28); c.save(); c.beginPath(); c.rect(bx + 2, cy - 26, bw - 4, 52); c.clip(); const u = v % 10, t = Math.floor(v / 10); T(c, t, bx + 43, cy, 29, C.w, 'right', 1); drum(c, u, 1, 10, 1, bx + 54, cy, 28, 29, C.w); c.restore(); }
    // selected value and mach
    const selT = S.ap.selSpd < 1.2 && S.ap.selSpd > 0 ? S.ap.selSpd.toFixed(3).slice(1) : Math.round(S.ap.selSpd); if (ab) { if (Math.abs(S.ap.selSpd - v) > H / k) T(c, selT, x + w / 2, S.ap.selSpd > v ? cy - H - 14 : cy + H + 14, 19, C.c); if (S.mach > .5) T(c, S.mach.toFixed(3).slice(1), x + w / 2 + 6, cy + H + 34, 22, C.g); } else { T(c, selT, x + w / 2 + 2, cy - H - 17, 24, C.m); if (S.mach > .4) T(c, S.mach.toFixed(3).slice(1), x + w / 2 + 2, cy + H + 20, 23, C.w); else T(c, 'GS ' + Math.round(S.gs), x + w / 2 + 2, cy + H + 20, 18, C.w); }
  }
  function altTape(c, S, ab) {
    const x = ab ? 446 : 456, w = ab ? 58 : 76, cy = ab ? 292 : 280, H = ab ? 158 : 196, k = ab ? .285 : .47, v = S.alt, Y = a => cy - (a - v) * k; c.save(); c.beginPath(); c.rect(x - 16, cy - H, w + 30, 2 * H); c.clip(); c.fillStyle = ab ? C.tapeA : C.tape; c.fillRect(x, cy - H, w, 2 * H);
    for (let a = Math.floor((v - H / k) / 100) * 100; a <= v + H / k; a += 100) { const y = Y(a); if (ab) { L(c, C.w, 2, x + w - 9, y, x + w, y); if (a % 500 === 0) { T(c, pad(Math.abs(a) / 100, 3), x + 5, y, 20, C.w, 'left'); P(c, C.w, null, 0, x + w, y, x + w + 7, y - 4, x + w + 7, y + 4); } } else { L(c, C.w, a % 1000 ? 2 : 4, x, y, x + 11, y); if (a % 200 === 0) { const A = Math.abs(a), th = Math.floor(A / 1000); T(c, (th ? th : '') + '', x + 44, y, 21, C.w, 'right'); T(c, th ? pad(A % 1000, 3) : A % 1000, x + 46, y, 16, C.w, 'left'); } } }
    const gA = v - S.ra; if (S.ra < 1200 || !ab) { const y = Y(gA); if (ab) { L(c, C.r, 6, x + w + 3, y, x + w + 3, cy + H + 5); if (S.ra < 600) L(c, C.w, 0, 0, 0, 0, 0); } else if (y < cy + H) { c.save(); c.beginPath(); c.rect(x, y, w, 400); c.clip(); L(c, C.a, 3, x, y + 1, x + w, y + 1); for (let q = -400; q < 400; q += 12) L(c, C.a, 2.5, x + q, y + 400, x + q + 400, y); c.restore(); } }
    const sel = clamp(S.ap.selAlt, v - H / k + 20, v + H / k - 20), ys = Y(sel); if (ab) P(c, null, C.c, 3, x - 9, ys - 28, x + 11, ys - 28, x + 11, ys - 9, x + 2, ys, x + 11, ys + 9, x + 11, ys + 28, x - 9, ys + 28); else P(c, null, C.m, 3, x - 8, ys - 28, x + 14, ys - 28, x + 14, ys - 10, x + 3, ys, x + 14, ys + 10, x + 14, ys + 28, x - 8, ys + 28);
    c.restore();
    // readout: thousands steady, last two digits rolling
    const A = Math.abs(v), hun = Math.floor(A / 100), roll = A % 100; let hr = hun; const bx = ab ? x - 5 : x + 8, bw = ab ? 92 : 88;
    if (ab) { L(c, C.w, 2, x + w, cy - H, x + w, cy + H); L(c, C.w, 2, x - 10, cy - H, x + w + 12, cy - H); L(c, C.w, 2, x - 10, cy + H, x + w + 12, cy + H); P(c, '#04070a', C.y, 2.5, x - 6, cy - 16, x + 52, cy - 16, x + 52, cy - 27, x + 88, cy - 27, x + 88, cy + 27, x + 52, cy + 27, x + 52, cy + 16, x - 6, cy + 16); T(c, hr, x + 50, cy, 26, C.g, 'right', 1); c.save(); c.beginPath(); c.rect(x + 52, cy - 25, 34, 50); c.clip(); drum(c, roll, 20, 100, 2, x + 69, cy, 21, 19, C.g); c.restore(); if (v < 0) T(c, 'NEG', x + 20, cy - 26, 13, C.w); }
    else { P(c, '#04070a', C.w, 2.5, bx, cy - 28, bx + bw, cy - 28, bx + bw, cy + 28, bx, cy + 28, bx, cy + 8, bx - 11, cy, bx, cy - 8); const th = Math.floor(hun / 10), tx = bx + 34; if (A < 10000) { c.fillStyle = C.g; for (let q = 0; q < 3; q++) c.fillRect(bx + 5, cy - 10 + q * 8, 9, 5); } T(c, (v < 0 ? '-' : '') + (th || ''), tx + (A < 10000 ? 0 : 2), cy, 28, C.w, 'right', 1); T(c, hun % 10, tx + 11, cy, 23, C.w, 'center', 1); c.save(); c.beginPath(); c.rect(tx + 18, cy - 26, 34, 52); c.clip(); drum(c, roll, 20, 100, 2, tx + 34, cy, 22, 20, C.w); c.restore(); }
    const std = v > 10000; if (ab) { const s = v > 10000 ? 'FL' + pad(S.ap.selAlt / 100, 3) : Math.round(S.ap.selAlt); T(c, s, x + w / 2, cy + (S.ap.selAlt >= v ? -H - 14 : H + 15), 20, C.c); if (std) { box(c, x + 12, cy + H + 34, 54, 26, null, C.y); T(c, 'STD', x + 39, cy + H + 47, 19, C.c); } else { T(c, 'QNH', x + 8, cy + H + 47, 17, C.w); T(c, Math.round(WX.qnh), x + 58, cy + H + 47, 19, C.c); } }
    else { const st = S.ap.selAlt, t0 = Math.floor(st / 1000); T(c, t0 || '', x + 38, cy - H - 17, 25, C.m, 'right'); T(c, t0 ? pad(st % 1000, 3) : Math.round(st), x + 40, cy - H - 17, 20, C.m, 'left'); if (std) T(c, 'STD', x + 40, cy + H + 20, 22, C.g, 'center', 1); else { T(c, Math.round(WX.qnh), x + 34, cy + H + 20, 21, C.g); T(c, 'HPA', x + 76, cy + H + 21, 14, C.g); } }
  }
  function vsi(c, S, ab) {
    const x = ab ? 540 : 545, cy = ab ? 292 : 280, H = ab ? 142 : 150, Yv = v => { const a = Math.min(Math.abs(v) / 1000, 6.4), t = a < 1 ? a * .42 : a < 2 ? .42 + (a - 1) * .26 : .68 + (a - 2) * .073; return cy - Math.sign(v) * t * H; };
    if (ab) P(c, C.tapeA, null, 0, x, cy - H - 16, x + 22, cy - H - 16, x + 44, cy - H * .42, x + 44, cy + H * .42, x + 22, cy + H + 16, x, cy + H + 16); else P(c, C.tape, null, 0, x, cy - H - 14, x + 22, cy - H - 14, x + 46, cy - H * .36, x + 46, cy + H * .36, x + 22, cy + H + 14, x, cy + H + 14, x, cy + 58, x + 11, cy + 44, x + 11, cy - 44, x, cy - 58);
    const bx = ab ? x + 3 : x + 12; for (const q of [1, 2, 6]) for (const s of [-1, 1]) { const y = Yv(s * q * 1000); L(c, C.w, 3, bx + 9, y, bx + 18, y); T(c, q, bx + 3, y, 15, C.w); } for (const q of [500, 1500, 4000]) for (const s of [-1, 1]) { const y = Yv(s * q); L(c, C.w, 1.8, bx + 11, y, bx + 18, y); } L(c, ab ? C.y : C.w, 3, bx + 4, cy, bx + 20, cy);
    const v = S.vs, bad = ab && (Math.abs(v) > 6000 || (S.ra < 2500 && v < -2000) || (S.ra < 1000 && v < -1200)), col = bad ? C.a : ab ? C.g : C.w, yn = Yv(v); c.save(); c.beginPath(); c.rect(x, cy - H - 16, 50, 2 * H + 32); c.clip(); L(c, col, 4, bx + 18, yn, x + 110, cy + (yn - cy) * .28); c.restore();
    if (Math.abs(v) >= (ab ? 200 : 400)) { const n = Math.round(Math.abs(v) / (ab ? 100 : 50)) * (ab ? 1 : 50); if (ab) { const y = yn + (v > 0 ? -15 : 15); box(c, x + 18, y - 10, 30, 20, '#04070a'); T(c, pad(n, 2), x + 33, y, 18, col); } else T(c, n, x + 22, v > 0 ? cy - H - 30 : cy + H + 30, 19, C.w); }
    const ve = String(S.ap.ver).toUpperCase(); if (!ab && ve === 'VS' && (S.ap.on || S.ap.fd)) { const y = Yv(S.ap.selVs); L(c, C.m, 4, bx + 7, y - 4, bx + 21, y - 4); L(c, C.m, 4, bx + 7, y + 4, bx + 21, y + 4); }
  }
  const trkMag = S => S.mag + wrap180(S.trk - S.hdg);
  const selHdgMag = S => S.ap.selHdg;                       // window value, magnetic like S.mag
  function hdgArc(c, S) {
    const cx = 268, cy = 742, R = 218; c.save(); c.beginPath(); c.rect(70, 500, 400, 100); c.clip(); c.fillStyle = C.tape; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    for (let d = Math.ceil((S.mag - 62) / 5) * 5; d <= S.mag + 62; d += 5) { c.save(); c.translate(cx, cy); c.rotate((d - S.mag) * D2R); const ten = d % 10 === 0; L(c, C.w, 2, 0, -R, 0, -R + (ten ? 12 : 7)); if (ten && Math.abs(d - S.mag) < 25) { const q = wrap360(d) / 10; T(c, q, 0, -R + 25, q % 3 ? 14 : 20, C.w); } c.restore(); }
    c.save(); c.translate(cx, cy); c.rotate(clamp(wrap180(selHdgMag(S) - S.mag), -56, 56) * D2R); P(c, null, C.m, 3, -13, -R - 1, -13, -R - 11, -6, -R - 11, 0, -R - 2, 6, -R - 11, 13, -R - 11, 13, -R - 1); c.restore();
    if (S.gs > 30) { c.save(); c.translate(cx, cy); c.rotate(clamp(wrap180(S.trk - S.hdg), -40, 40) * D2R); L(c, C.w, 2.5, 0, -R, 0, -R + 90); L(c, C.w, 2.5, -7, -R + 62, 7, -R + 62); c.restore(); }
    c.restore(); P(c, null, C.w, 2.8, cx, cy - R, cx - 9, cy - R - 15, cx + 9, cy - R - 15); T(c, h3(selHdgMag(S)) + 'H', cx - 90, 588, 18, C.m); T(c, 'MAG', cx + 90, 588, 16, C.g);
  }
  function hdgTape(c, S) {
    const cx = 268, y = 500, W = 118, k = 4.9, m = S.mag; c.save(); c.beginPath(); c.rect(cx - W, y - 12, 2 * W, 54); c.clip(); c.fillStyle = C.tapeA; c.fillRect(cx - W, y, 2 * W, 38); for (let d = Math.ceil((m - 26) / 5) * 5; d <= m + 26; d += 5) { const x = cx + (d - m) * k; L(c, C.w, 2, x, y, x, y + (d % 10 ? 7 : 12)); if (d % 10 === 0) T(c, wrap360(d) / 10, x, y + 26, d % 30 ? 16 : 21, C.w); }
    const t = cx + wrap180(trkMag(S) - m) * k; if (S.gs > 30) P(c, null, C.g, 2.5, t, y + 1, t - 6, y + 9, t, y + 17, t + 6, y + 9); const s = wrap180(selHdgMag(S) - m); if (Math.abs(s) < 23) P(c, null, C.c, 3, cx + s * k, y, cx + s * k - 8, y - 12, cx + s * k + 8, y - 12); c.restore(); L(c, C.w, 2, cx - W, y + 38, cx - W, y, cx + W, y, cx + W, y + 38); L(c, C.y, 5, cx, y - 14, cx, y + 13); if (Math.abs(s) >= 23) T(c, h3(selHdgMag(S)), s > 0 ? cx + W - 20 : cx - W + 20, y - 10, 18, C.c);
  }
  const dark = (c, w, h) => { c.fillStyle = '#020303'; c.fillRect(0, 0, w, h); };

  // ---------------------------------------------------------------- ND
  /** automatic range (nm) that suits the phase of flight; S.ap.rng (nm) overrides */
  function range(S) { if (S.ap.rng) return S.ap.rng; if (S.gnd && S.gs < 60) return 5; const w = nextWp(S), d = w ? w.d : 30; if (S.ra < 3000) return 10; if (S.alt < 11000) return d > 16 ? 40 : 20; if (S.alt < 22000) return 80; return 160; }
  /** next waypoint {w,i,d (nm),brg (grid)} from FLT.wps and S.ap.wp */
  function nextWp(S) { const F = has.FLT(); if (!F || !F.wps || !F.wps.length) return null; const i = clamp(S.ap.wp | 0, 0, F.wps.length - 1), w = F.wps[i]; return { w, i, d: GEO.dist(S.x, S.z, w.x, w.z) / NM, brg: GEO.brg(S.x, S.z, w.x, w.z) }; }
  // north-up background raster (terrain or weather) centred on the aircraft, refreshed every 2 s, drawn rotated
  const RN = 176, ras = {};
  function raster(S, R, kind) {
    const id = kind + R, t = now(); let r = ras[kind]; if (r && r.id === id && t - r.t < 2200 && Math.hypot(S.x - r.x, S.z - r.z) < R * NM * .25 && r.s === S) return r; if (!r) { const k = document.createElement('canvas'); k.width = k.height = RN; r = ras[kind] = { k, g: k.getContext('2d') }; r.im = r.g.createImageData(RN, RN); }
    r.id = id; r.t = t; r.x = S.x; r.z = S.z; r.s = S; r.R = R; const D = r.im.data, ext = R * NM * 1.12, st = 2 * ext / RN; let p = 0;
    if (kind === 'ter') {
      // like a real terrain warning display: colour = height relative to our own altitude (30 s ahead in a climb or fast descent); more than 2000 ft below: nothing.
      // Ground near the height of the closest airport stays dark (the allowance grows toward the runway), and an established approach shows it dimmed.
      const dem = GEO.dem, alt = S.alt + (S.vs < -1000 || S.vs > 0 ? S.vs * .5 : 0), am = S.gearPos > .5 ? 250 : 500, ap = GEO.near(S.x, S.z), el = ap ? ap.el / FT : -9e9, I = ils(S), est = I && Math.abs(I.loc) < 1.3 && S.ra < 4000 ? .45 : .85, e2 = 9 * NM;
      for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++, p += 4) {
        const x = S.x - ext + i * st, z = S.z - ext + j * st, y = (dem ? GEO.sample(dem, x, z) : GEO.h(x, z)) / FT, d = alt - y; let a = 0, q = 0, g = 0, b = 0;
        if (y < 5) { if (i % 3 === 0 && (j + (i / 3 & 1) * 2) % 4 === 0) { g = 150; b = 190; a = 130; } }
        else if (d < 2000) {
          const f = ap ? Math.min(1, Math.hypot(x - ap.x, z - ap.z) / e2) : 1;
          if (y > el + 1200 - 800 * f) { const hi = (i + j) & 1, lo = (i & 1) && (j & 1); if (d < -2000) { q = 225; g = 35; b = 28; a = hi ? 235 : 90; } else if (d < -1000) { q = 225; g = 165; b = 20; a = hi ? 215 : 30; } else if (d < am) { q = 215; g = 160; b = 20; a = lo ? 205 : 0; } else if (d < 1000) { g = 175; b = 50; a = hi ? 165 : 0; } else { g = 150; b = 45; a = lo ? 150 : 0; } a *= est; }
        }
        D[p] = q; D[p + 1] = g; D[p + 2] = b; D[p + 3] = a;
      }
    }
    else { const sh = S.t * (WX.wind || 0) * KT, dx = -Math.sin(WX.wdir * D2R) * sh, dz = Math.cos(WX.wdir * D2R) * sh, q0 = clamp(WX.rain, 0, 1), cb = WX.cl.some(l => l.k === 'cb') ? .16 : 0; for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++, p += 4) { const x = S.x - ext + i * st - dx, z = S.z - ext + j * st - dz, n = fbm(x / 34000, z / 34000) + (fbm(x / 7000 + 9, z / 7000) - .5) * .34, v = n - (.72 - q0 * .17 - cb * .22); let q = 0, g = 0, b = 0, a = 0; if (v > 0) { a = 225; if (v < .09) { g = 175; b = 45; } else if (v < .17) { q = 235; g = 215; b = 20; } else if (v < .25 || !cb) { q = 235; g = 40; b = 30; } else { q = 225; g = 40; b = 220; } } D[p] = q; D[p + 1] = g; D[p + 2] = b; D[p + 3] = a; } }
    r.g.putImageData(r.im, 0, 0); return r;
  }
  const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
  const fbm = (x, y) => vn(x, y) * .6 + vn(x * 2.1 + 5, y * 2.1) * .28 + vn(x * 4.3, y * 4.3 + 7) * .12;

  /** mode: 'arc' (default, expanded map) | 'rose' (full circle) | 'plan' (north up) */
  function nd(c, w, h, S, style, rng, mode = 'arc') {
    if (S.elec === 0) return dark(c, w, h); const ab = style === 'airbus'; if (!rng) rng = range(S);
    frame(c, w, h, 600, 600, () => {
      const F = has.FLT(), A = has.APTS(), rose = mode !== 'arc', plan = mode === 'plan', cx = 300, cy = rose ? 318 : ab ? 492 : 496, R = rose ? 205 : ab ? 372 : 386, crab = wrap180(S.trk - S.hdg), up = plan ? 0 : ab || S.gs < 30 ? S.hdg : S.trk, upM = plan ? GEO.mag(S.x, S.z, 0) : S.mag + wrap180(up - S.hdg), k = R / (rng * NM), a = up * D2R, sa = Math.sin(a), ca = Math.cos(a);
      const X = (x, z) => cx + ((x - S.x) * ca + (z - S.z) * sa) * k, Y = (x, z) => cy - ((x - S.x) * sa - (z - S.z) * ca) * k;
      // map area
      c.save(); c.beginPath(); if (rose) c.arc(cx, cy, R, 0, 7); else { c.moveTo(cx, cy); c.rect(0, 80, 600, 520); } c.clip();
      const wet = WX.rain > .15, ter = S.ap.ndTer !== undefined ? S.ap.ndTer : !wet && S.ra < 9000 && !S.gnd;
      c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); for (const kd of [ter && 'ter', wet && S.ap.ndWx !== 0 && 'wx']) if (kd) { try { const r = raster(S, rng, kd), e = r.R * NM * 1.12 * k; c.save(); c.translate(X(r.x, r.z), Y(r.x, r.z)); c.rotate(-a); c.imageSmoothingEnabled = kd === 'wx'; c.drawImage(r.k, -e, -e, 2 * e, 2 * e); c.restore(); } catch (e) { } } c.restore();
      // labels look for a free place around their symbol; drawn last, on a dark halo
      const used = [[cx - 20, cy - 24, cx + 20, cy + 34]], labs = [], lab = (pr, x, y, ls) => { if (x > -30 && x < 630 && y > 70 && y < 630) labs.push({ pr, x, y, ls }); };
      const place = () => { c.lineJoin = 'round'; labs.sort((p, q) => p.pr - q.pr); for (const l of labs) { let w = 0, hh = 0; for (const [t, z] of l.ls) { c.font = B + Math.round(z * K) + 'px ' + FONT; w = Math.max(w, c.measureText(t).width); hh += z * K + 3; } let pos = null; for (const [sx, dy] of [[1, -hh / 2 - 4], [-1, -hh / 2 - 4], [1, -hh - 10], [-1, -hh - 10], [1, 8], [-1, 8]]) { const x0 = sx > 0 ? l.x + 14 : l.x - 14 - w, y0 = l.y + dy; if (x0 < 4 || x0 + w > 596 || y0 < 84 || y0 + hh > 598 || used.some(u => x0 < u[2] && x0 + w > u[0] && y0 < u[3] && y0 + hh > u[1])) continue; pos = [x0, y0]; break; } if (!pos) { if (l.pr) continue; pos = [Math.min(l.x + 14, 596 - w), l.y - hh / 2]; } used.push([pos[0] - 3, pos[1] - 1, pos[0] + w + 3, pos[1] + hh + 1]); let y = pos[1]; for (const [t, z, col] of l.ls) { const u = z * K; c.font = B + Math.round(u) + 'px ' + FONT; c.strokeStyle = 'rgba(4,7,10,.85)'; c.lineWidth = 5; c.textAlign = 'left'; c.strokeText(t, pos[0], y + u / 2 + 1); T(c, t, pos[0], y + u / 2 + 1, z, col, 'left'); y += u + 3; } } };
      used.push([0, 548, 100, 600], [512, 548, 600, 600]); if (!ab && rng <= 20 && ils(S)) used.push([220, 568, 380, 600]);
      // range arcs
      for (const q of ab ? [.25, .5, .75] : [.25, .5, .75]) { c.strokeStyle = ab ? C.w : '#aeb8bf'; c.lineWidth = ab ? 1.8 : 1.6; if (ab) c.setLineDash([12, 12]); c.beginPath(); c.arc(cx, cy, R * q, rose ? 0 : Math.PI * 1.08, rose ? 7 : Math.PI * 1.92); c.stroke(); c.setLineDash([]); if (q === .5) { const v = rng / 2; { const u = ab ? R * .5 * .94 + 6 : R * .5 * .5, y = cy - (ab ? R * .5 * .22 : R * .5 * .866 - 16); T(c, v, cx - u, y, 17, ab ? C.c : C.w); used.push([cx - u - 14, y - 10, cx - u + 14, y + 10]); } } }
      // airports with runways
      if (A) for (const id in A) {
        const p = A[id], x = X(p.x, p.z), y = Y(p.x, p.z), d = GEO.dist(S.x, S.z, p.x, p.z) / NM; if (d > rng * 1.6) continue; const route = F && (id === F.from || id === F.to);
        if (rng <= 20 && p.rwys) for (const r of p.rwys) { const act = route && (id === F.to ? r.id === F.rwyTo : r.id === F.rwy), hot = act && (id !== F.from || S.gnd || F.from === F.to); if (r.id > r.opp && !hot) continue; const x1 = X(r.x, r.z), y1 = Y(r.x, r.z), x2 = X(r.x2, r.z2), y2 = Y(r.x2, r.z2), l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l, hw = Math.max(3, r.w * k / 2 * 1.6); if (hot) { c.setLineDash([14, 10]); L(c, C.w, 1.8, x1, y1, x1 - ux * 14 * NM * k, y1 - uy * 14 * NM * k); c.setLineDash([]); } for (const s of [-1, 1]) L(c, C.w, hot ? 2.6 : 1.8, x1 - uy * hw * s, y1 + ux * hw * s, x2 - uy * hw * s, y2 + ux * hw * s); if (act && !hot) lab(3, x1, y1, [[r.id, 15, C.w]]); }
        if (rng > 20) { if (ab) for (const q of [0, 45, 90, 135]) L(c, route ? C.w : C.m, 2, x - 8 * Math.cos(q * D2R), y - 8 * Math.sin(q * D2R), x + 8 * Math.cos(q * D2R), y + 8 * Math.sin(q * D2R)); else { c.strokeStyle = C.c; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 8, 0, 7); c.stroke(); } }
        if (rng > 10 || route && id !== F.to) lab(route ? 2 : 4, x, y, [[id, 15, ab ? (route ? C.w : C.m) : C.c]]);
      }
      // route
      if (F && F.wps && F.wps.length) {
        const W = F.wps, n = nextWp(S), rc = ab ? C.g : C.m; let px = X(S.x, S.z), py = Y(S.x, S.z); c.lineWidth = 3; c.strokeStyle = rc; c.beginPath(); if (n.i > 0) c.moveTo(X(W[n.i - 1].x, W[n.i - 1].z), Y(W[n.i - 1].x, W[n.i - 1].z)); else c.moveTo(px, py); for (let i = n.i; i < W.length; i++) c.lineTo(X(W[i].x, W[i].z), Y(W[i].x, W[i].z)); c.stroke();
        for (let i = 0; i < W.length; i++) { const q = W[i], x = X(q.x, q.z), y = Y(q.x, q.z); if (x < -40 || x > 640 || y < 60 || y > 640) continue; const act = i === n.i, col = ab ? (act ? C.w : C.g) : act ? C.m : C.w; if (ab) P(c, null, col, 2.4, x, y - 9, x + 9, y, x, y + 9, x - 9, y); else P(c, '#04070a', col, 2.2, x, y - 11, x + 3, y - 3, x + 11, y, x + 3, y + 3, x, y + 11, x - 3, y + 3, x - 11, y, x - 3, y - 3); used.push([x - 11, y - 11, x + 11, y + 11]); lab(act ? 0 : q.k === 'rwy' ? 1 : i > n.i ? 2.5 : 5, x, y, q.alt && rng <= 80 && !act && q.k !== 'rwy' ? [[q.n, 16, col], [q.alt > 9900 ? 'FL' + pad(q.alt / 100, 3) : Math.round(q.alt), 13, ab ? C.m : col]] : [[q.n, 16, col]]); }
      }
      place();
      // track / heading line, lubber
      if (!plan) { if (ab) { const t = (S.trk - up) * D2R, x = cx + Math.sin(t) * R, y = cy - Math.cos(t) * R; if (S.gs > 30) P(c, null, C.g, 2.5, x, y, x - 6, y + 9, x, y + 18, x + 6, y + 9); } else { L(c, C.w, 2, cx, cy - 26, cx, cy - R); const t = (S.hdg - up) * D2R; c.save(); c.translate(cx, cy); c.rotate(t); P(c, null, C.w, 2.4, 0, -R, -9, -R - 15, 9, -R - 15); c.restore(); } }
      c.restore();
      // compass
      c.save(); c.beginPath(); c.rect(0, 40, 600, 560); c.clip(); const span = rose ? 180 : ab ? 58 : 62; c.strokeStyle = C.w; c.lineWidth = 2.4; c.beginPath(); c.arc(cx, cy, R, (-90 - span) * D2R, (-90 + span) * D2R); c.stroke();
      for (let d = Math.ceil((upM - span) / 5) * 5; d <= upM + span - (rose ? 1 : 0); d += 5) { c.save(); c.translate(cx, cy); c.rotate((d - upM) * D2R); const o = ab ? -1 : 1, ten = d % 10 === 0; L(c, C.w, 2, 0, -R, 0, -R + o * (ten ? 13 : 7)); if (ten && (!rose || d % 30 === 0)) { const q = wrap360(d) / 10; T(c, q, 0, -R + o * 26, q % 3 ? 15 : 21, C.w); } c.restore(); }
      // selected heading bug + dashed line
      const sb = wrap180(selHdgMag(S) - upM); if (Math.abs(sb) < span) { c.save(); c.translate(cx, cy); c.rotate(sb * D2R); const col = ab ? C.c : C.m; if (ab) P(c, null, col, 2.8, 0, -R, -10, -R - 16, 10, -R - 16); else P(c, null, col, 2.8, -13, -R, -13, -R - 11, -5, -R - 11, 0, -R - 3, 5, -R - 11, 13, -R - 11, 13, -R); if (String(S.ap.lat).toUpperCase() === 'HDG') { c.setLineDash([10, 9]); L(c, col, 1.8, 0, -28, 0, -R); c.setLineDash([]); } c.restore(); }
      c.restore();
      // aircraft
      if (ab) { L(c, C.y, 5, cx, cy - 22, cx, cy + 30); L(c, C.y, 5, cx - 26, cy, cx + 26, cy); L(c, C.y, 4, cx - 11, cy + 24, cx + 11, cy + 24); if (!plan) L(c, C.y, 4, cx, cy - R - 12, cx, cy - R + 16); } else P(c, null, C.w, 2.8, cx, cy, cx - 13, cy + 30, cx + 13, cy + 30);
      // LOC deviation on the map
      const I = ils(S); if (I && rng <= 20 && !ab) { for (const q of [-2, -1, 1, 2]) { c.strokeStyle = C.w; c.lineWidth = 2; c.beginPath(); c.arc(cx + q * 34, 582, 4, 0, 7); c.stroke(); } L(c, C.w, 2, cx, 574, cx, 590); const x = cx + I.loc * 34; P(c, C.m, null, 0, x - 11, 582, x, 575, x + 11, 582, x, 589); }
      // headers
      const wd = windOf(S), n = nextWp(S), bx = (x, y, ww, hh) => { c.fillStyle = 'rgba(4,7,10,.82)'; c.fillRect(x, y, ww, hh); };
      bx(0, 0, 158, 84); T(c, 'GS', 10, 18, 16, C.w, 'left'); T(c, Math.round(S.gs), 82, 17, 23, ab ? C.g : C.w, 'right'); if (K < 1.15) { T(c, 'TAS', 92, 18, 14, C.w, 'left'); T(c, Math.round(S.tas), 172, 17, 21, ab ? C.g : C.w, 'right'); } T(c, wd.v > 1 ? h3(wd.d) + (ab ? '/' : '°/') + Math.round(wd.v) : '---/--', 10, 46, 20, ab ? C.g : C.w, 'left');
      if (wd.v > 2) { c.save(); c.translate(28, 88); c.rotate((wd.d + 180 - upM) * D2R); L(c, ab ? C.g : C.w, 2.8, 0, 19, 0, -17); L(c, ab ? C.g : C.w, 2.8, -7, -8, 0, -19, 7, -8); c.restore(); }
      if (n) { const eta = S.gs > 60 ? utc() + n.d / S.gs : null, xr = 590; bx(424, 0, 176, 84); T(c, n.w.n, xr - (ab ? 54 : 0), 17, 23, ab ? C.w : C.m, 'right'); if (ab) { T(c, h3(GEO.mag(S.x, S.z, n.brg)) + '°', xr, 18, 19, C.g, 'right'); T(c, 'NM', xr, 43, 14, C.c, 'right'); T(c, n.d < 20 ? n.d.toFixed(1) : Math.round(n.d), xr - 30, 42, 21, C.g, 'right'); T(c, eta === null ? '--:--' : hm(eta), xr, 67, 20, C.g, 'right'); } else { T(c, eta === null ? '----Z' : hm(eta).replace(':', '') + 'Z', xr, 42, 19, C.w, 'right'); T(c, 'NM', xr, 67, 14, C.w, 'right'); T(c, n.d < 20 ? n.d.toFixed(1) : Math.round(n.d), xr - 30, 66, 20, C.w, 'right'); } }
      if (!ab && !plan) { T(c, S.gs < 30 ? 'HDG' : 'TRK', cx - 40, 24, 17, C.g, 'right'); box(c, cx - 33, 8, 66, 32, null, C.w, 2.2); T(c, h3(upM), cx, 24, 25, C.w); T(c, 'MAG', cx + 40, 24, 17, C.g, 'left'); }
      const tag = [ter && 'TERR', wet && 'WXR'].filter(Boolean); bx(4, 552, 92, 44); T(c, tag[0] || '', 10, 564, 15, C.c, 'left'); T(c, tag[1] || '', 10, 584, 15, C.c, 'left'); bx(516, 552, 80, 44); T(c, 'RNG', 550, 584, 14, C.c, 'right'); T(c, rng, 592, 584, 18, ab ? C.c : C.w, 'right'); if (ab && I) { T(c, 'ILS APP', cx, 64, 18, C.g); }
      const W = S.warn || {}; if ((W.terrain || W.pullup) && blink()) T(c, W.pullup ? 'PULL UP' : 'TERRAIN', cx, 556, 24, W.pullup ? C.r : C.a, 'center', 1);
    });
  }
  const _a = {}; function windOf(S) { let wx, wz; const s = S.tas * KT, h = S.hdg * D2R; try { WX.at(S.y, _a); wx = _a.wx; wz = _a.wz; } catch (e) { wx = S.vx - Math.sin(h) * s; wz = S.vz + Math.cos(h) * s; } const v = Math.hypot(wx, wz) / KT, d = wrap360(Math.atan2(-wx, wz) * R2D); return { v, d: GEO.mag(S.x, S.z, d) }; }

  // ---------------------------------------------------------------- engines
  const lim = S => { const ve = String(S.ap.ver).toUpperCase(), t = S.gnd || S.ra < 1500 && S.vs > 0 && !ils(S); return t ? ['TO', 'TOGA', 99.6] : ils(S) ? ['G/A', 'G/A', 100.4] : S.alt > 24000 && Math.abs(S.vs) < 400 ? ['CRZ', 'CRZ', 91.2] : ['CLB', 'CLB', 94.8]; };
  function dialB(c, x, y, r, v, max, red, txt, ref, amber) { // Boeing: round dial, 0 at 3 o'clock, clockwise to 210°
    const A = q => clamp(q / max, 0, 1.03) * 210 * D2R, a = A(v), hot = v > red, col = hot ? C.r : v > amber ? C.a : C.w; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 2, 0, Math.max(.001, a)); c.closePath(); c.fillStyle = '#59636b'; c.fill(); c.strokeStyle = C.w; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 210 * D2R); c.stroke();
    if (max < 200) for (let q = 0; q <= 10; q++) { const b = A(q * 10); L(c, C.w, 2, x + Math.cos(b) * r, y + Math.sin(b) * r, x + Math.cos(b) * (r - 8), y + Math.sin(b) * (r - 8)); if (q % 2 === 0) T(c, q, x + Math.cos(b) * (r - 18), y + Math.sin(b) * (r - 18), 13, C.w); }
    const tk = (q, cl, l) => { const b = A(q); L(c, cl, 4, x + Math.cos(b) * (r - 1), y + Math.sin(b) * (r - 1), x + Math.cos(b) * (r + l), y + Math.sin(b) * (r + l)); }; tk(red, C.r, 11); if (amber < red) tk(amber, C.a, 9); if (ref) { const b = A(ref); c.save(); c.translate(x + Math.cos(b) * (r + 2), y + Math.sin(b) * (r + 2)); c.rotate(b); L(c, C.g, 3, 0, 0, 10, -6); L(c, C.g, 3, 0, 0, 10, 6); c.restore(); }
    L(c, col, 3.5, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r); box(c, x + 6, y - 36, 76, 30, '#04070a', hot ? C.r : C.w, 2); T(c, txt, x + 77, y - 20, 22, col, 'right');
  }
  function dialA(c, x, y, r, v, max, red, txt, dot, ref, dec) { // Airbus: open arc from 225° over the top to 45° right
    const A = q => (-210 + clamp(q / max, 0, 1.04) * 200) * D2R, a = A(v), hot = v > red, col = hot ? C.r : C.g; c.strokeStyle = C.w; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, A(0), A(red)); c.stroke(); c.strokeStyle = C.r; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, A(red), A(max)); c.stroke();
    if (max < 200) { for (const q of [50, 100]) { const b = A(q); L(c, C.w, 2.5, x + Math.cos(b) * r, y + Math.sin(b) * r, x + Math.cos(b) * (r - 9), y + Math.sin(b) * (r - 9)); T(c, q / 10, x + Math.cos(b) * (r - 20), y + Math.sin(b) * (r - 20), 14, C.w); } } if (ref) { const b = A(ref); L(c, C.a, 5, x + Math.cos(b) * (r - 9), y + Math.sin(b) * (r - 9), x + Math.cos(b) * (r + 5), y + Math.sin(b) * (r + 5)); }
    if (dot !== null) { const b = A(dot); c.strokeStyle = C.c; c.lineWidth = 3; c.beginPath(); c.arc(x + Math.cos(b) * (r + 1), y + Math.sin(b) * (r + 1), 6, 0, 7); c.stroke(); }
    L(c, col, 5, x + Math.cos(a) * r * .28, y + Math.sin(a) * r * .28, x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9)); if (dec) box(c, x + 2, y + 6, 74, 30, null, C.gr, 2); T(c, txt, x + 72, y + 22, 23, col, 'right');
  }
  function flapB(c, S, x, y, h) { // vertical flap position bar with target
    const n = S.ac.flaps.length - 1, idx = flapI(S), tgt = S.ctl.flap, moving = Math.abs(idx - tgt) > .06; if (!tgt && !moving) return; const Y = i => y + h * i / n; box(c, x, y, 26, h, null, C.w, 2); c.fillStyle = C.w; c.fillRect(x + 2, y, 22, Math.max(2, h * idx / n)); const col = moving ? C.m : C.g; L(c, col, 4, x - 7, Y(tgt), x + 33, Y(tgt)); T(c, S.ac.flapN[tgt], x + 39, Y(tgt), 21, col, 'left', 1); T(c, 'FLAPS', x + 13, y - 14, 15, C.c);
  }
  /** detent index (fractional) for a flap angle in degrees */
  function posIdx(S, deg) { const f = S.ac.flaps; for (let i = 1; i < f.length; i++) if (deg <= f[i]) return i - 1 + (deg - f[i - 1]) / (f[i] - f[i - 1] || 1); return f.length - 1; }
  /** actual flap position as a fractional detent index (FDM: S.flapIdx, else from S.flapPos 0..1) */
  const flapI = S => ok(S.flapIdx) ? S.flapIdx : posIdx(S, (S.flapPos || 0) * S.ac.flaps[S.ac.flaps.length - 1]);
  function gearBox(c, S, x, y) { const g = S.gearPos, t = S.ctl.gear; T(c, 'GEAR', x + 40, y - 14, 15, C.c); if (g > .99) { box(c, x, y, 80, 28, null, C.g, 2.5); T(c, 'DOWN', x + 40, y + 15, 20, C.g); } else if (g > .01) { box(c, x, y, 80, 28, null, C.w, 2.5); c.save(); c.beginPath(); c.rect(x, y, 80, 28); c.clip(); for (let q = -30; q < 90; q += 12) L(c, C.w, 2.5, x + q, y + 28, x + q + 28, y); c.restore(); } else if (S.alt < 18000 || t) { box(c, x, y, 80, 28, null, C.w, 2.5); T(c, 'UP', x + 40, y + 15, 20, C.w); } }

  function eng(c, w, h, S, style) { if (S.elec === 0) return dark(c, w, h); (style === 'airbus' ? engA : engB)(c, w, h, S); }
  function engB(c, w, h, S) {
    frame(c, w, h, 600, 600, () => {
      const [md, , ref] = lim(S), wide = S.type === 'b77w', X = [90, 282]; T(c, 'TAT', 12, 20, 16, C.c, 'left'); T(c, (WX.T - S.alt * .00198 + S.mach * S.mach * 50 > 0 ? '+' : '') + Math.round(WX.T - S.alt * .00198 + S.mach * S.mach * 50) + 'c', 56, 20, 19, C.w, 'left'); T(c, md, 212, 20, 21, C.g); T(c, ref.toFixed(1), 262, 20, 19, C.g, 'left');
      S.eng.forEach((e, i) => { dialB(c, X[i], 118, 66, e.n1, 110, 104, e.n1.toFixed(1), S.ctl.thr[i] !== undefined && S.eng[i].on ? ref : 0, 101.5); dialB(c, X[i], 274, 56, Math.max(0, e.egt), 1150, 1050, Math.round(e.egt), 0, 1000); if (e.rev > .03) { box(c, X[i] - 30, 40, 52, 24, '#04070a'); T(c, 'REV', X[i] - 4, 52, 19, e.rev > .95 ? C.g : C.a, 'center', 1); } if (e.fail) T(c, 'ENG FAIL', X[i], 136, 17, C.a, 'center', 1); if (e.fire) T(c, 'FIRE', X[i], 160, 20, C.r, 'center', 1); });
      T(c, 'N1', 187, 150, 18, C.c); T(c, 'EGT', 187, 306, 18, C.c); T(c, 'N2', 187, 362, 17, C.c); T(c, 'FF', 187, 394, 17, C.c); S.eng.forEach((e, i) => { const x = X[i] + 68; box(c, x - 72, 349, 76, 27, null, '#6b767e', 1.5); T(c, e.n2.toFixed(1), x, 363, 20, C.w, 'right'); T(c, (ffOf(e) / 1000).toFixed(2), x, 395, 20, C.w, 'right'); });
      L(c, '#4b565e', 2, 10, 420, 360, 420); const f = S.fuel; T(c, 'FUEL', 24, 442, 16, C.c, 'left'); T(c, 'KG x1000', 350, 442, 14, C.c, 'right');
      if (wide) { T(c, 'TOTAL FUEL', 24, 478, 18, C.c, 'left'); T(c, (f / 1000).toFixed(1), 340, 478, 26, C.w, 'right'); } else { const cap = 3900, m = Math.min(f / 2, cap), ctr = f - 2 * m; [['1', m, 24], ['CTR', ctr, 140], ['2', m, 256]].forEach(q => { box(c, q[2], 462, 94, 42, null, '#6b767e', 1.5); T(c, q[0], q[2] + 7, 483, 14, C.c, 'left'); T(c, (q[1] / 1000).toFixed(2), q[2] + 88, 484, 22, q[1] < 900 && q[0] !== 'CTR' ? C.a : C.w, 'right'); }); }
      T(c, 'GR WT', 24, 534, 15, C.c, 'left'); T(c, (S.mass / 1000).toFixed(1), 160, 534, 20, C.w, 'right'); T(c, 'SAT', 200, 534, 15, C.c, 'left'); T(c, Math.round(WX.T - S.alt * .00198) + 'c', 290, 534, 20, C.w, 'right'); T(c, 'STAB', 24, 566, 15, C.c, 'left'); T(c, (5 + S.ctl.trim * -5).toFixed(1), 160, 566, 20, C.g, 'right'); T(c, 'HYD', 200, 566, 15, C.c, 'left'); T(c, Math.round(3000 * clamp(S.hyd, 0, 1) / 50) * 50, 290, 566, 20, S.hyd < .5 ? C.a : C.w, 'right');
      // right column: crew messages, gear, flaps
      L(c, '#4b565e', 2, 372, 10, 372, 590); let y = 24; for (const m of messages(S, 'boeing').slice(0, 11)) { T(c, m.t, 382, y, 17.5, m.k === 'w' ? C.r : m.k === 'c' ? C.a : C.w, 'left'); y += 25; } if (S.gearPos > .01 || S.ra < 4000) gearBox(c, S, 392, 352); flapB(c, S, 412, 426, 140); if (S.ctl.spd > .02 || S.spoil > .02) { T(c, 'SPD BRK', 548, 412, 15, C.c); box(c, 536, 426, 24, 140, null, C.w, 2); c.fillStyle = C.w; const q = Math.max(S.spoil, 0); c.fillRect(538, 566 - 138 * q, 20, 138 * q); }
    });
  }
  function engA(c, w, h, S) {
    frame(c, w, h, 600, 600, () => {
      const l = lim(S), XW = S.type === 'a359', X = [122, 338]; T(c, S.gnd && S.ctl.thr[0] < .95 && S.ctl.flap ? 'FLX' : l[1], 498, 28, 20, C.c, 'right'); T(c, l[2].toFixed(1), 578, 28, 22, C.g, 'right'); T(c, '%', 594, 28, 14, C.c, 'right');
      S.eng.forEach((e, i) => { const thr = S.ctl.thr[i] || 0; dialA(c, X[i], 92, 64, e.n1, 110, 103, XW ? Math.round(clamp((e.n1 - 20) / .8, 0, 105)) + '' : e.n1.toFixed(1), S.elec ? 21 + thr * 79 : null, l[2], 1); if (e.rev > .03) { box(c, X[i] - 26, 74, 48, 25, '#04070a', C.gr, 1.5); T(c, 'REV', X[i] - 2, 87, 18, e.rev > .95 ? C.g : C.a, 'center', 1); } dialA(c, X[i], 218, 52, Math.max(0, e.egt), 1200, 1060, Math.round(e.egt) + '', null, 1000, 0); T(c, e.n2.toFixed(1), X[i] + 42, 292, 22, C.g, 'right'); T(c, Math.round(ffOf(e) / 10) * 10, X[i] + 42, 324, 22, C.g, 'right'); if (e.fail) T(c, 'FAIL', X[i] - 4, 60, 18, C.a, 'center', 1); if (e.fire) T(c, 'FIRE', X[i] - 4, 40, 20, C.r, 'center', 1); });
      const m = 232; T(c, XW ? 'THR' : 'N1', m, 84, 18, C.w); T(c, '%', m, 106, 15, C.c); T(c, 'EGT', m, 206, 18, C.w); T(c, '°C', m, 228, 15, C.c); T(c, XW ? 'N3' : 'N2', m - 2, 286, 17, C.w); T(c, '%', m, 302, 13, C.c); T(c, 'FF', m - 2, 320, 17, C.w); T(c, 'KG/H', m, 336, 12, C.c); T(c, 'FOB :', 20, 372, 19, C.w, 'left'); T(c, Math.round(S.fuel / 10) * 10, 172, 372, 23, S.fuel < 2000 ? C.a : C.g, 'right'); T(c, 'KG', 180, 373, 15, C.c, 'left');
      // slats / flaps profile
      const f = flapI(S), n = S.ac.flaps.length - 1, x0 = 452, y0 = 352, moving = Math.abs(f - S.ctl.flap) > .06, sl = clamp((S.slatPos || Math.min(1, f)), 0, 1); T(c, 'S', x0 - 70, y0 - 10, 16, C.w); T(c, 'F', x0 + 98, y0 - 10, 16, C.w); P(c, '#aeb8bf', null, 0, x0 - 24, y0 - 5, x0 + 26, y0 - 9, x0 + 28, y0 + 5, x0 - 20, y0 + 7); for (let i = 1; i <= 3; i++) { P(c, null, C.w, 1.8, x0 - 26 - i * 17, y0 + i * 9 - 1, x0 - 20 - i * 17, y0 + i * 9 - 5, x0 - 20 - i * 17, y0 + 5 + i * 9 - 1); } for (let i = 1; i <= 4; i++) box(c, x0 + 28 + i * 21, y0 + i * 9 - 5, 6, 7, null, C.w, 1.8); const col = moving ? C.c : C.g, fx = x0 + 34 + 84 * f / n, fy = y0 + 36 * f / n; if (f > .02) { L(c, C.g, 3, x0 + 28, y0 + 2, fx, fy); P(c, C.g, null, 0, fx - 4, fy - 5, fx + 9, fy + 3, fx - 6, fy + 5); } if (sl > .02) { const sx = x0 - 28 - 52 * sl, sy = y0 + 28 * sl; L(c, C.g, 3, x0 - 22, y0 + 2, sx, sy); P(c, C.g, null, 0, sx + 4, sy - 5, sx - 7, sy + 5, sx + 6, sy + 5); } if (S.ctl.flap || moving) T(c, S.ac.flapN[S.ctl.flap], x0 + 8, y0 + 34, 22, col, 'center', 1); if (S.ctl.flap) T(c, 'FLAP', x0 + 8, y0 - 28, 15, C.w);
      L(c, C.w, 2.5, 14, 408, 352, 408); L(c, C.w, 2.5, 392, 408, 586, 408); L(c, C.w, 2.5, 372, 422, 372, 586);
      // lower part: warnings, or TO/LDG memo, and the memo column
      const ms = messages(S, 'airbus'), wn = ms.filter(q => q.k !== 'm'), mm = ms.filter(q => q.k === 'm'), F = has.FLT() || {}, y0m = 432, st = 25; let y = y0m; for (const q of wn.slice(0, 6)) { T(c, q.t, 16, y, 20, q.k === 'w' ? C.r : C.a, 'left'); y += st; }
      const to = S.gnd && S.eng.some(e => e.on) && !['iniş', 'taksi2', 'park', 'bitti'].includes(F.ph), ld = !S.gnd && S.ra < 2000 && S.vs < 100, row = (k, a, b, done) => { T(c, k, k ? 16 : 0, y, 19, C.g, 'left'); T(c, a, 78, y, 19, C.g, 'left'); c.font = B + Math.round(19 * K) + 'px ' + FONT; const x = 78 + c.measureText(a).width; T(c, (done ? ' ' + done : ' ' + b), x, y, 19, done ? C.g : C.c, 'left'); y += st; };
      if (!wn.length && to) { row('T.O', 'AUTO BRK', '.....MAX', S.ctl.abrk === 3 && 'MAX'); row('', 'SIGNS', '........ON', S.belts && 'ON'); row('', 'SPLRS', '.......ARM', S.ctl.arm && 'ARM'); row('', 'FLAPS', '.......T.O', S.ctl.flap > 0 && S.ctl.flap <= S.ac.toFlap + 1 && 'T.O'); row('', 'T.O CONFIG', '..TEST', !(S.warn || {}).config && S.ctl.flap > 0 && !S.ctl.park && 'NORMAL'); }
      else if (!wn.length && ld) { row('LDG', 'LDG GEAR', '.....DN', S.gearPos > .99 && 'DN'); row('', 'SIGNS', '........ON', S.belts && 'ON'); row('', 'SPLRS', '.......ARM', S.ctl.arm && 'ARM'); row('', 'FLAPS', '......FULL', S.ctl.flap >= S.ac.ldFlap - 1 && S.ac.flapN[S.ctl.flap]); }
      y = y0m; for (const q of mm.slice(0, 7)) { T(c, q.t, 384, y, 18, C.g, 'left'); y += st; }
    });
  }

  // ---------------------------------------------------------------- system pages
  /** page chosen by phase when omitted: 'door' | 'wheel' | 'eng' | 'fuel' | 'cruise' | 'fctl' */
  function sysPage(S) { if (S.ap.sys) return S.ap.sys; if (S.gnd && S.gs < 3 && !S.eng.some(e => e.on)) return 'door'; if (S.eng.some(e => e.on && e.n2 < 50 && e.n2 > 1)) return 'eng'; if (S.gnd && S.gs < 50) return 'fctl'; if (S.gearPos > .01) return 'wheel'; return S.alt > 9000 ? 'cruise' : 'fuel'; }
  function sys(c, w, h, S, style, page) {
    if (S.elec === 0) return dark(c, w, h); const ab = style === 'airbus'; page = page || sysPage(S);
    frame(c, w, h, 600, 600, () => {
      const G = ab ? C.g : C.w, ti = { door: 'DOOR/OXY', wheel: 'WHEEL', eng: 'ENGINE', fuel: 'FUEL', cruise: 'CRUISE', fctl: 'F/CTL' }[page] || page; if (ab) { T(c, ti, 18, 24, 24, C.w, 'left', 1); c.font = 'bold 24px ' + FONT; L(c, C.w, 2, 18, 38, 18 + c.measureText(ti).width * K, 38); } else { T(c, ti === 'F/CTL' ? 'FLT CTRL' : ti, 300, 22, 22, C.w, 'center'); }
      const sil = () => { c.fillStyle = ab ? '#2b333a' : '#262e34'; c.strokeStyle = '#8d989f'; c.lineWidth = 2; c.beginPath(); c.moveTo(300, 48); c.bezierCurveTo(326, 60, 330, 92, 330, 120); c.lineTo(330, 470); c.lineTo(300, 516); c.lineTo(270, 470); c.lineTo(270, 120); c.bezierCurveTo(270, 92, 274, 60, 300, 48); c.fill(); c.stroke(); };
      const val = (l, v, u, x, y, col) => { T(c, l, x, y, 17, C.w, 'left'); T(c, v, x + 182, y, 21, col || C.g, 'right'); T(c, u, x + 188, y + 1, 14, C.c, 'left'); };
      if (page === 'door') { sil(); const d = (x, y, n, op) => { box(c, x - 9, y - 14, 18, 28, op ? C.a : null, op ? C.a : C.g, 2.5); const s = x < 300 ? -1 : 1; T(c, n, x + s * 20, y, 16, op ? C.a : C.w, s < 0 ? 'right' : 'left'); }; const o = S.door > .05; d(270, 112, 'CABIN 1L', o); d(330, 112, 'CABIN 1R', 0); d(270, 278, 'EMER', 0); d(330, 278, 'EMER', 0); d(270, 440, 'CABIN 2L', 0); d(330, 440, 'CABIN 2R', 0); d(330, 190, 'CARGO FWD', o && S.gnd && S.gs < 1); d(330, 368, 'CARGO AFT', o && S.gnd && S.gs < 1); T(c, 'SLIDE', 196, 142, 14, S.door > .05 ? C.w : C.g, 'right'); T(c, 'OXY 1850 PSI', 470, 60, 16, C.g); }
      else if (page === 'wheel') { const g = S.gearPos, col = g > .99 ? C.g : g > .01 ? C.a : '#59636b', tri = (x, y) => { P(c, g > .5 ? col : null, col, 3, x - 17, y - 14, x + 17, y - 14, x, y + 14); }; T(c, 'L/G', 300, 80, 17, C.w); tri(300, 112); tri(130, 260); tri(470, 260); const hot = Math.round(WX.T + 60 + (S.wow[1] ? S.ctl.brk * 180 : 40) + (S.brkT || 0)); for (const x of [130, 470]) for (const s of [-1, 1]) { const X = x + s * 44; c.strokeStyle = C.g; c.lineWidth = 3; c.beginPath(); c.arc(X, 330, 30, 205 * D2R, 335 * D2R); c.stroke(); T(c, hot, X, 328, 20, hot > 300 ? C.a : C.g); T(c, x < 300 ? (s < 0 ? 1 : 2) : s < 0 ? 3 : 4, X, 354, 15, C.w); } T(c, '°C', 300, 328, 16, C.c); T(c, 'REL', 300, 354, 16, C.w); T(c, 'AUTO BRK', 300, 412, 18, C.w); T(c, ['OFF', 'LO', 'MED', 'MAX'][S.ctl.abrk] || 'OFF', 300, 438, 22, S.ctl.abrk ? C.g : C.gr); if (S.ctl.park) T(c, 'PARK BRK', 300, 160, 20, C.g); T(c, 'NW STEER ' + (S.gnd ? Math.round(S.ctl.steer * 70) + '°' : ''), 300, 190, 16, C.g); spoilers(c, S, 60, 500, 480); }
      else if (page === 'eng') { S.eng.forEach((e, i) => { const x = 150 + i * 300; dialA(c, x - 10, 130, 60, e.n2, 110, 105, e.n2.toFixed(1), null, 0, 0); T(c, Math.round(clamp(e.n2 * .75 + (e.on ? 6 : 0), 0, 99)), x + 34, 250, 22, C.g, 'right'); T(c, Math.round(e.on ? 60 + e.n2 * .35 : WX.T), x + 34, 300, 22, C.g, 'right'); T(c, (e.on ? .3 + e.n1 / 160 : 0).toFixed(1), x + 34, 350, 22, C.g, 'right'); T(c, Math.round(ffOf(e)), x + 34, 400, 22, C.g, 'right'); T(c, 17 - i, x + 34, 450, 22, C.g, 'right'); }); [['N2', 130, '%'], ['OIL P', 250, 'PSI'], ['OIL T', 300, '°C'], ['VIB', 350, ''], ['FF', 400, 'KG/H'], ['OIL Q', 450, 'QT']].forEach(q => { T(c, q[0], 300, q[1] - 8, 18, C.w); T(c, q[2], 300, q[1] + 12, 13, C.c); }); }
      else if (page === 'fuel') { const cap = S.ac.fuelMax, wg = cap * .39, m = Math.min(S.fuel / 2, wg), ct = Math.max(0, S.fuel - 2 * m); P(c, null, C.w, 3, 40, 340, 225, 220, 375, 220, 560, 340, 560, 390, 375, 330, 225, 330, 40, 390); L(c, C.w, 2, 225, 220, 225, 330); L(c, C.w, 2, 375, 220, 375, 330); T(c, Math.round(m / 10) * 10, 150, 312, 23, m < 750 ? C.a : C.g); T(c, Math.round(ct / 10) * 10, 300, 278, 23, C.g); T(c, Math.round(m / 10) * 10, 452, 312, 23, m < 750 ? C.a : C.g); S.eng.forEach((e, i) => { const x = i ? 440 : 160; L(c, e.on ? C.g : C.a, 3, x, 250, x, 130); c.strokeStyle = e.on ? C.g : C.a; c.beginPath(); c.arc(x, 112, 18, 0, 7); c.stroke(); T(c, i + 1, x, 112, 20, C.w); T(c, Math.round(ffOf(e)), x + (i ? 34 : -34), 160, 20, C.g, i ? 'left' : 'right'); }); T(c, 'KG/H', 300, 160, 15, C.c); T(c, 'FOB', 210, 440, 20, C.w); T(c, Math.round(S.fuel / 10) * 10, 360, 440, 27, C.g, 'right'); T(c, 'KG', 372, 441, 15, C.c, 'left'); const ff = S.eng.reduce((a, e) => a + ffOf(e), 0); if (ff > 200) { T(c, 'ENDURANCE', 190, 480, 17, C.w); T(c, hm(Math.min(23.9, S.fuel / ff)), 360, 480, 22, C.g, 'right'); } }
      else if (page === 'fctl') { spoilers(c, S, 60, 96, 480); const bar = (x, y, v, l, vert) => { const H = 60; L(c, C.w, 2.5, x, y - H, x, y + H); for (const q of [-1, 0, 1]) L(c, C.w, 2, x - 5, y + q * H, x + 7, y + q * H); const Y = y - v * H; P(c, C.g, null, 0, x + 2, Y, x + 18, Y - 9, x + 18, Y + 9); T(c, l, x, y - H - 18, 16, C.w); }; const s = S.surf || {}; bar(70, 250, s.ailL || 0, 'L AIL'); bar(520, 250, s.ailR || 0, 'R AIL'); bar(210, 390, s.ele || 0, 'L ELEV'); bar(380, 390, s.ele || 0, 'R ELEV'); c.strokeStyle = C.w; c.lineWidth = 2.5; c.beginPath(); c.arc(300, 410, 80, 40 * D2R, 140 * D2R); c.stroke(); const a = (90 - (s.rud || 0) * 45) * D2R; c.save(); c.translate(300, 410); L(c, C.g, 6, Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * 76, Math.sin(a) * 76); c.restore(); T(c, 'RUD', 300, 400, 16, C.w); T(c, 'PITCH TRIM', 260, 230, 17, C.w); T(c, Math.abs(S.ctl.trim * 6).toFixed(1) + (S.ctl.trim >= 0 ? '° UP' : '° DN'), 326, 260, 21, C.g, 'right'); }
      else { let y = 90; const ff = S.eng.reduce((a, e) => a + ffOf(e), 0); T(c, 'ENG', 60, y, 18, C.w, 'left'); L(c, '#6b767e', 2, 110, y, 560, y); y += 40; S.eng.forEach((e, i) => { T(c, 'F.USED ' + (i + 1), 60, y, 16, C.w, 'left'); T(c, Math.round(Math.max(0, ((has.FLT() || {}).fuelPlan || S.fuel) - S.fuel) / 20) * 10, 300, y, 20, C.g, 'right'); T(c, 'KG', 310, y, 14, C.c, 'left'); T(c, 'OIL', 380, y, 16, C.w, 'left'); T(c, 16 - i * .5, 480, y, 20, C.g, 'right'); T(c, 'QT', 490, y, 14, C.c, 'left'); y += 34; }); y += 20; T(c, 'AIR', 60, y, 18, C.w, 'left'); L(c, '#6b767e', 2, 110, y, 560, y); y += 42; const ca = Math.max(0, Math.min(7600, S.alt * .19)); val('ΔP', clamp((S.alt - ca) / 4400, 0, 8.6).toFixed(1), 'PSI', 60, y); val('CAB V/S', Math.round(S.vs * .16 / 50) * 50, 'FT/MIN', 330, y); y += 40; val('CAB ALT', Math.round(ca / 50) * 50, 'FT', 60, y); val('LDG ELEV', 'AUTO', '', 330, y); y += 54; T(c, 'CKPT', 150, y, 16, C.w); T(c, 'FWD', 300, y, 16, C.w); T(c, 'AFT', 450, y, 16, C.w); [22, 23, 23].forEach((t, i) => T(c, t, 150 + i * 150, y + 28, 23, C.g)); T(c, '°C', 540, y + 28, 15, C.c); if (ff > 200) { y += 70; val('FLOW', Math.round(ff), 'KG/H', 60, y); val('SPEC.RNG', (S.tas / ff * 1000).toFixed(0), 'NM/T', 330, y); } }
      // permanent line
      L(c, C.w, 2, 0, 540, 600, 540); L(c, C.w, 2, 200, 540, 200, 600); L(c, C.w, 2, 400, 540, 400, 600); const sat = Math.round(WX.T - S.alt * .00198), tat = Math.round(sat + S.mach * S.mach * 50); T(c, 'TAT', 12, 556, 15, C.w, 'left'); T(c, (tat > 0 ? '+' : '') + tat + ' °C', 180, 556, 17, G, 'right'); T(c, 'SAT', 12, 582, 15, C.w, 'left'); T(c, (sat > 0 ? '+' : '') + sat + ' °C', 180, 582, 17, G, 'right'); T(c, hm(utc()).replace(':', ' H '), 300, 570, 23, G); T(c, 'GW', 412, 570, 16, C.w, 'left'); T(c, Math.round(S.mass / 100) * 100, 556, 570, 20, G, 'right'); T(c, 'KG', 590, 571, 14, C.c, 'right');
    });
  }
  function spoilers(c, S, x, y, w) { const v = Math.max(S.spoil || 0, 0); T(c, 'SPD BRK', x + w / 2, y - 6, 15, C.w); L(c, C.w, 2, x, y + 16, x + w * .42, y + 4); L(c, C.w, 2, x + w, y + 16, x + w * .58, y + 4); for (let i = 0; i < 5; i++) for (const s of [0, 1]) { const X = s ? x + w - 24 - i * w * .078 : x + 24 + i * w * .078, r = v + (s ? 1 : -1) * Math.max(0, (S.ctl.ail || 0) * (s ? 1 : -1)) * .5 * (s ? 1 : -1); if (r > .06) { L(c, C.g, 3, X, y - 4 - i * 2, X, y - 24 - i * 2); P(c, C.g, null, 0, X - 6, y - 20 - i * 2, X + 6, y - 20 - i * 2, X, y - 32 - i * 2); } else L(c, C.g, 3, X - 8, y - i * 2 + 2, X + 8, y - i * 2 + 2); } }

  // ---------------------------------------------------------------- MCP / FCU
  // Layout in a 1000×125 box. btn: [id,label,x,y,w,h]; win: [id,label,x,y,w,h]; knob: [id,x,y,r,label]. The cockpit places 3D knobs and click boxes from this table.
  const MCPL = {
    b738: { win: [['spd', 'IAS/MACH', 196, 24, 92, 38], ['hdg', 'HEADING', 352, 24, 82, 38], ['alt', 'ALTITUDE', 512, 24, 108, 38], ['vs', 'VERT SPEED', 690, 24, 104, 38], ['crs', 'COURSE', 16, 24, 66, 38], ['crs', 'COURSE', 918, 24, 66, 38]], knob: [['spd', 242, 94, 19], ['hdg', 393, 94, 19], ['alt', 566, 94, 19], ['vs', 742, 96, 17], ['crs', 49, 94, 16], ['crs2', 951, 94, 16]], btn: [['n1', 'N1', 128, 100, 36, 24], ['athr', 'A/T', 128, 48, 36, 24], ['spdb', 'SPEED', 172, 100, 36, 24], ['flch', 'LVL CHG', 320, 36, 42, 24], ['vnav', 'VNAV', 320, 68, 42, 24], ['lnav', 'LNAV', 470, 30, 42, 22], ['loc', 'VOR LOC', 470, 64, 42, 22], ['app', 'APP', 470, 100, 42, 24], ['hdgb', 'HDG SEL', 344, 104, 42, 24], ['althld', 'ALT HLD', 650, 40, 42, 24], ['vsb', 'V/S', 650, 92, 42, 24], ['ap', 'CMD A', 832, 40, 44, 26], ['ap2', 'CMD B', 882, 40, 44, 26], ['fd', 'F/D', 832, 98, 40, 24], ['apoff', 'DISENG', 882, 98, 48, 24]] },
    b77w: { win: [['spd', 'IAS', 170, 24, 92, 38], ['hdg', 'HDG', 368, 24, 84, 38], ['vs', 'V/S', 530, 24, 104, 38], ['alt', 'ALTITUDE', 730, 24, 112, 38]], knob: [['spd', 216, 94, 20], ['hdg', 410, 94, 20], ['vs', 582, 96, 17], ['alt', 786, 94, 20]], btn: [['ap', 'A/P', 42, 40, 48, 28], ['fd', 'F/D', 42, 96, 40, 24], ['athr', 'A/T', 108, 40, 48, 28], ['n1', 'CLB CON', 108, 96, 46, 24], ['lnav', 'LNAV', 306, 32, 48, 24], ['vnav', 'VNAV', 306, 66, 48, 24], ['flch', 'FLCH', 306, 100, 48, 24], ['hdgb', 'HOLD', 484, 96, 46, 24], ['vsb', 'V/S', 666, 96, 46, 24], ['althld', 'HOLD', 700, 40, 40, 24], ['loc', 'LOC', 892, 32, 50, 24], ['app', 'APP', 892, 70, 50, 24], ['ap2', 'A/P', 956, 40, 48, 28], ['apoff', 'DISENG', 948, 100, 60, 24]] },
    airbus: { win: [['spd', 'SPD', 78, 24, 112, 40], ['hdg', 'HDG', 262, 24, 112, 40], ['alt', 'ALT', 624, 24, 130, 40], ['vs', 'V/S', 822, 24, 122, 40]], knob: [['spd', 134, 95, 21], ['hdg', 318, 95, 21], ['alt', 689, 95, 21], ['vs', 883, 95, 21]], btn: [['loc', 'LOC', 412, 100, 40, 26], ['ap', 'AP1', 476, 38, 42, 28], ['ap2', 'AP2', 536, 38, 42, 28], ['athr', 'A/THR', 506, 84, 44, 28], ['fd', 'FD', 30, 84, 38, 26], ['exped', 'EXPED', 580, 100, 42, 26], ['app', 'APPR', 788, 100, 44, 26], ['vnav', 'NAV', 226, 100, 0, 0]] }
  };
  const mcpKey = (S, style) => style === 'airbus' ? 'airbus' : S.type === 'b77w' ? 'b77w' : 'b738';
  /** which MCP buttons are lit */
  function mcpLit(S, id) { const a = S.ap, la = String(a.lat).toUpperCase(), ve = String(a.ver).toUpperCase(), g = a.on || a.fd; switch (id) { case 'ap': return !!a.on; case 'athr': return !!a.athr; case 'fd': return !!a.fd; case 'spdb': return !!a.athr && ve !== 'FLCH'; case 'n1': return !!a.athr && (ve === 'TOGA' || ve === 'FLCH' && a.selAlt > S.alt); case 'lnav': return g && (la === 'NAV' || la === 'LNAV'); case 'hdgb': return g && la === 'HDG'; case 'loc': return !!((a.armLoc && !a.armGs) || (la === 'LOC' && ve !== 'GS' && !a.armGs)); case 'app': return !!(a.armGs || (la === 'LOC' && ve === 'GS')); case 'flch': return g && ve === 'FLCH'; case 'vnav': return g && ve === 'VNAV'; case 'vsb': return g && ve === 'VS'; case 'althld': return g && ve === 'ALT'; } return false; }
  /** text of a window: 'spd' | 'hdg' | 'alt' | 'vs' | 'crs' */
  function mcpVal(S, id, style) { const a = S.ap, ab = style === 'airbus', ve = String(a.ver).toUpperCase(); if (id === 'spd') return a.selSpd > 0 && a.selSpd < 1.2 ? a.selSpd.toFixed(2).slice(1) : pad(a.selSpd, 3); if (id === 'hdg') return h3(a.selHdg); if (id === 'alt') return ab ? pad(a.selAlt, 5) : String(Math.round(a.selAlt)); if (id === 'vs') { if (ve !== 'VS' && !a.selVs) return ab ? '-----' : ''; const v = Math.round(a.selVs / 100) * 100; return (v > 0 ? '+' : v < 0 ? '-' : ab ? '+' : '') + pad(Math.abs(v), ab ? 4 : 3); } if (id === 'crs') { const F = has.FLT(), A = has.APTS(), r = F && A && A[F.to] && (A[F.to].rwys || []).find(q => q.id === F.rwyTo); return r ? h3(r.mag) : '000'; } return ''; }
  /** complete MCP/FCU face. opt.noKnob: leave the knobs out (3D knobs are placed on top); opt.legend: draw only what glows (for an emissive map) */
  function mcp(c, w, h, S, style, opt = {}) {
    const key = mcpKey(S, style), Q = MCPL[key], ab = style === 'airbus', on = S.elec !== 0, body = key === 'b738' ? '#54524e' : key === 'b77w' ? '#5a5145' : S.type === 'a359' ? '#3b4248' : '#54626d', lc = on ? '#e8ecec' : '#b9bec0', dig = ab ? '#ffb347' : '#fff3da', em = opt.legend;
    frame(c, w, h, 1000, 125, () => {
      const kk = K; K = Math.min(K, 1.1);
      if (!em) { const g = c.createLinearGradient(0, 0, 0, 125); g.addColorStop(0, body); g.addColorStop(1, shade(body, .8)); c.fillStyle = g; c.fillRect(-900, -20, 2800, 170); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.strokeRect(1, 1, 998, 123); for (const x of [9, 991]) for (const y of [9, 116]) { c.fillStyle = '#23272a'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); L(c, '#8b9296', 1.2, x - 2.5, y - 2.5, x + 2.5, y + 2.5); } }
      for (const q of Q.win) { if (!em) { box(c, q[2] - 3, q[3] - 3, q[4] + 6, q[5] + 6, '#1a1d1f'); box(c, q[2], q[3], q[4], q[5], '#060708'); } else box(c, q[2], q[3], q[4], q[5], '#0c0a07'); const v = on ? mcpVal(S, q[0], style) : ''; T(c, q[1], q[2] + q[4] / 2, q[3] - 11, 12, lc); if (v) T(c, v, q[2] + q[4] - 7, q[3] + q[5] / 2 + 1, ab ? 31 : 32, dig, 'right', 1); if (ab && on && ((q[0] === 'hdg' && (mcpLit(S, 'lnav'))) || (q[0] === 'spd' && S.ap.athr && mcpLit(S, 'vnav')))) { c.fillStyle = dig; c.beginPath(); c.arc(q[2] + 13, q[3] + q[5] / 2, 6, 0, 7); c.fill(); } }
      for (const q of Q.btn) {
        if (!q[4]) continue; const x = q[2] - q[4] / 2, y = q[3] - q[5] / 2, lit = on && mcpLit(S, q[0]); if (!em) { RR(c, x - 2, y - 2, q[4] + 4, q[5] + 4, 4); c.fillStyle = '#17191b'; c.fill(); RR(c, x, y, q[4], q[5], 3); const g = c.createLinearGradient(0, y, 0, y + q[5]); g.addColorStop(0, '#3e4347'); g.addColorStop(1, '#2a2e31'); c.fillStyle = q[0] === 'apoff' ? '#2a2c2e' : g; c.fill(); }
        const p = q[1].split(' '); if (q[0] === 'apoff') { if (!em) { c.fillStyle = '#c8952a'; c.fillRect(x + 3, y + q[5] - 6, q[4] - 6, 4); } T(c, 'DISENGAGE', q[2], q[3] - 2, 9, lc); } else if (p.length > 1 && !ab) { T(c, p[0], q[2], q[3] - 6, 10.5, lc); T(c, p[1], q[2], q[3] + 5, 10.5, lc); } else T(c, q[1], q[2], q[3] - (lit ? 3 : 0), 12, lc);
        if (lit) { if (ab) { c.fillStyle = '#3dff6e'; for (let i = 0; i < 3; i++) c.fillRect(x + 5, y + 4 + i * 0, 0, 0); for (let i = 0; i < 3; i++) c.fillRect(x + 8 + i * (q[4] - 16) / 3 + 1, y + q[5] - 7, (q[4] - 16) / 3 - 2, 4); } else { c.fillStyle = '#4bff7c'; c.fillRect(x + 6, y + q[5] - 6, q[4] - 12, 3.5); } }
      }
      if (ab && on) { T(c, 'LVL/CH', 787, 32, 11, dig); L(c, dig, 1.5, 762, 32, 768, 32); L(c, dig, 1.5, 806, 32, 815, 32); T(c, S.type === 'a359' ? 'HDG  V/S' : 'HDG  V/S', 506, 118, 0.1, lc); }
      if (!opt.noKnob && !em) for (const q of Q.knob) { const g = c.createRadialGradient(q[1] - 5, q[2] - 6, 2, q[1], q[2], q[3]); g.addColorStop(0, '#8b9196'); g.addColorStop(1, '#2b2f32'); c.fillStyle = '#121415'; c.beginPath(); c.arc(q[1], q[2] + 1.5, q[3] + 2, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(q[1], q[2], q[3], 0, 7); c.fill(); const v = q[0] === 'spd' ? S.ap.selSpd * 3 : q[0] === 'hdg' ? S.ap.selHdg * 3 : q[0] === 'alt' ? S.ap.selAlt * .1 : S.ap.selVs * .1; c.save(); c.translate(q[1], q[2]); c.rotate(v * D2R); L(c, '#fff', 2.5, 0, -q[3] + 2, 0, -q[3] * .45); c.restore(); }
      K = kk;
    }, em ? '#000' : body);
  }
  function shade(h, k) { const n = parseInt(h.slice(1), 16); return 'rgb(' + ((n >> 16 & 255) * k | 0) + ',' + ((n >> 8 & 255) * k | 0) + ',' + ((n & 255) * k | 0) + ')'; }
  /** only the four windows, large (for a phone HUD strip) */
  function mcpWin(c, w, h, S, style) { const ab = style === 'airbus', I = [['spd', ab ? 'SPD' : 'IAS/MACH'], ['hdg', ab ? 'HDG' : 'HEADING'], ['alt', ab ? 'ALT' : 'ALTITUDE'], ['vs', ab ? 'V/S' : 'VERT SPEED']]; frame(c, w, h, 600, 90, () => { const X = [6, 134, 262, 432], WD = [120, 120, 162, 162]; I.forEach((q, i) => { const x = X[i]; box(c, x, 26, WD[i], 58, '#060708', '#3a4249', 2); T(c, q[1], x + WD[i] / 2, 13, 17, '#cfd6da'); T(c, S.elec === 0 ? '' : mcpVal(S, q[0], style) || '----', x + WD[i] - 8, 56, 40 / K + 2, ab ? '#ffb347' : '#fff3da', 'right', 1); }); }, '#20272d'); }

  // ---------------------------------------------------------------- standby, clock, CDU, chart
  function stby(c, w, h, S, style) {
    frame(c, w, h, 300, 300, () => {
      const cx = 142, cy = 146, R = 92; c.save(); c.translate(cx, cy); c.scale(.68, .68); attitude(c, S, 0, 0, 5.2, style === 'airbus', () => { c.beginPath(); c.rect(-118, -150, 236, 303); }, 134); c.restore();
      P(c, '#05080a', C.y, 2.2, cx - 62, cy - 3, cx - 28, cy - 3, cx - 18, cy + 12, cx - 28, cy + 4, cx - 62, cy + 4); P(c, '#05080a', C.y, 2.2, cx + 62, cy - 3, cx + 28, cy - 3, cx + 18, cy + 12, cx + 28, cy + 4, cx + 62, cy + 4); c.fillStyle = C.y; c.fillRect(cx - 3, cy - 3, 6, 6);
      c.save(); c.beginPath(); c.rect(0, 40, 62, 214); c.clip(); c.fillStyle = '#20272d'; c.fillRect(0, 40, 62, 214); for (let s = Math.floor(S.ias / 10) * 10 - 40; s < S.ias + 50; s += 10) { if (s < 30) continue; const y = cy - (s - S.ias) * 2.4; L(c, C.w, 1.8, 54, y, 62, y); if (s % 20 === 0) T(c, s, 50, y, 16, C.w, 'right'); } c.restore(); c.save(); c.beginPath(); c.rect(222, 40, 78, 214); c.clip(); c.fillStyle = '#20272d'; c.fillRect(222, 40, 78, 214); for (let a = Math.floor(S.alt / 100) * 100 - 500; a < S.alt + 600; a += 100) { const y = cy - (a - S.alt) * .22; L(c, C.w, 1.8, 222, y, 230, y); if (a % 500 === 0) T(c, a, 234, y, 15, C.w, 'left'); } c.restore();
      box(c, 0, cy - 18, 60, 36, '#000', C.w, 2); T(c, Math.round(Math.max(30, S.ias)), 54, cy, 23, C.w, 'right', 1); box(c, 224, cy - 18, 75, 36, '#000', C.w, 2); T(c, Math.round(S.alt / 10) * 10, 294, cy, 20, C.w, 'right', 1);
      T(c, S.mach > .3 ? 'M' + S.mach.toFixed(2).slice(1) : '', 30, 22, 17, C.w); T(c, S.alt > 10000 ? 'STD' : Math.round(WX.qnh) + ' hPa', 200, 22, 17, S.alt > 10000 ? C.g : C.c); c.save(); c.beginPath(); c.rect(62, 256, 160, 44); c.clip(); for (let d = Math.ceil((S.mag - 36) / 10) * 10; d < S.mag + 40; d += 10) { const x = cx + (d - S.mag) * 2.5; L(c, C.w, 1.8, x, 258, x, 266); if (d % 30 === 0) T(c, wrap360(d) / 10, x, 280, 17, C.w); } c.restore(); P(c, C.w, null, 0, cx, 262, cx - 6, 252, cx + 6, 252);
    });
  }
  function clock(c, w, h, S, style) {
    frame(c, w, h, 200, 200, () => {
      const ab = style === 'airbus'; if (ab) { T(c, 'GPS UTC', 100, 20, 15, C.w); box(c, 30, 72, 140, 46, '#0b0f10'); T(c, hm(utc()), 90, 96, 38, C.g, 'center', 1); T(c, pad(WX.tod * 3600 % 60, 2), 156, 102, 19, C.g); T(c, 'CHR', 100, 44, 12, C.w); T(c, 'ET', 100, 134, 14, C.w); const e = S.t / 3600; T(c, hm(e), 100, 162, 28, C.g); } else { c.strokeStyle = C.w; c.lineWidth = 3; c.beginPath(); c.arc(100, 100, 90, 0, 7); c.stroke(); for (let i = 0; i < 60; i++) { c.save(); c.translate(100, 100); c.rotate(i * 6 * D2R); L(c, C.w, i % 5 ? 1.5 : 3, 0, -88, 0, i % 5 ? -82 : -76); c.restore(); } T(c, 'TIME', 100, 52, 13, C.w); T(c, hm(utc()), 100, 80, 34, C.w, 'center', 1); T(c, 'ET', 100, 146, 13, C.w); T(c, hm(S.t / 3600), 100, 120, 28, C.w); c.save(); c.translate(100, 100); c.rotate((WX.tod * 3600 % 60) * 6 * D2R); L(c, C.w, 2.5, 0, -70, 0, -86); c.restore(); }
    });
  }
  /** CDU / MCDU screen with the legs page */
  function cdu(c, w, h, S, style) {
    frame(c, w, h, 440, 340, () => {
      const ab = style === 'airbus', F = has.FLT(), n = nextWp(S); T(c, ab ? (F ? 'FROM ' + (F.no || '') : 'FROM') : 'ACT RTE 1 LEGS', 220, 18, 21, ab ? C.w : C.w); T(c, '1/1', 430, 18, 15, C.w, 'right'); if (ab) { T(c, 'UTC', 232, 42, 14, C.w); T(c, 'SPD/ALT', 378, 42, 14, C.w); }
      if (!F || !n) { T(c, S.ac.ad.toUpperCase(), 220, 120, 22, C.g); T(c, 'INIT/REF', 220, 170, 20, C.c); return; }
      let y = 68, px = S.x, pz = S.z, t = utc(), k = Math.max(0, n.i); for (let i = k; i < Math.min(F.wps.length, k + 5); i++) { const q = F.wps[i], d = GEO.dist(px, pz, q.x, q.z) / NM; t += d / Math.max(140, S.gs || 250); const act = i === n.i, col = ab ? (act ? C.w : C.g) : act ? C.m : C.w; T(c, h3(GEO.mag(px, pz, GEO.brg(px, pz, q.x, q.z))) + '°', 24, y - 12, 13, ab ? C.g : C.w, 'left'); T(c, (d < 100 ? d.toFixed(1) : Math.round(d)) + 'NM', 160, y - 12, 13, ab ? C.g : C.w); T(c, q.n, 10, y + 8, 22, col, 'left'); if (ab) T(c, hm(t).replace(':', ''), 230, y + 8, 20, col); T(c, (q.spd || '---') + '/' + (q.alt ? (q.alt > 9900 ? 'FL' + pad(q.alt / 100, 3) : Math.round(q.alt)) : '-----'), 432, y + 8, 20, ab ? C.m : col, 'right'); px = q.x; pz = q.z; y += 46; }
      L(c, C.gr, 1.5, 6, 294, 434, 294); T(c, ab ? 'DEST ' + F.to + (F.rwyTo || '') : '< RTE 2 LEGS', 10, 314, 18, C.w, 'left'); T(c, ab ? Math.round(remaining(S)) + 'NM  ' + (S.fuel / 1000).toFixed(1) : 'RTE DATA >', 432, 314, 18, ab ? C.g : C.w, 'right');
    });
  }
  /** nm left along the route */
  function remaining(S) { const F = has.FLT(), n = nextWp(S); if (!n) return 0; let d = n.d; for (let i = n.i + 1; i < F.wps.length; i++) d += GEO.dist(F.wps[i - 1].x, F.wps[i - 1].z, F.wps[i].x, F.wps[i].z) / NM; return d; }
  /** airport moving chart / flight summary (A350 OIS, tablets) */
  function ois(c, w, h, S, style) {
    if (S.elec === 0) return dark(c, w, h); const VW = 900, VH = 900 * h / w, N = WX.night > .4, Q = N ? { bg: '#11181d', gr: '#1b2824', ap: '#38444c', tw: '#4d5b64', rw: '#aeb9bf', tx: '#d5dee3', lb: '#8fa0aa', ln: '#33414a' } : { bg: '#e9ece8', gr: '#cdd6cb', ap: '#aab3b8', tw: '#8b979e', rw: '#20282d', tx: '#10202c', lb: '#44525c', ln: '#b9c3c8' };
    frame(c, w, h, VW, VH, () => {
      const F = has.FLT(), A = has.APTS(), a = A && GEO.near(S.x, S.z, 40000); c.fillStyle = Q.bg; c.fillRect(0, 0, VW, VH); c.fillStyle = '#0d2b45'; c.fillRect(0, 0, VW, 54); T(c, 'İlay Airlines', 20, 28, 26, '#ffe9a8', 'left', 1); T(c, F ? (F.no || '') + '  ' + (F.from || '') + ' → ' + (F.to || '') : S.ac.ad, VW - 20, 28, 24, '#fff', 'right');
      if (!a) { const rows = [['Uçak', S.ac.ad], ['Kalan yol', Math.round(remaining(S)) + ' nm'], ['Yakıt', nfmt(S.fuel) + ' kg'], ['Ağırlık', nfmt(S.mass) + ' kg'], ['Yolcu', F && F.nPax ? F.nPax : '—'], ['Varış pisti', F && F.rwyTo || '—']]; rows.forEach((r, i) => { const y = 100 + i * (VH - 120) / 6; T(c, r[0], 40, y, 27, Q.lb, 'left'); T(c, String(r[1]), VW - 40, y, 29, Q.tx, 'right', 1); L(c, Q.ln, 1.5, 30, y + 26, VW - 30, y + 26); }); return; }
      let mx = 1; for (const r of a.rwys) mx = Math.max(mx, Math.abs(r.x - a.x), Math.abs(r.x2 - a.x)); let mz = 1; for (const r of a.rwys) mz = Math.max(mz, Math.abs(r.z - a.z), Math.abs(r.z2 - a.z)); const k = Math.min((VW * .42) / mx, (VH - 80) * .41 / mz), ox = VW / 2, oy = 54 + (VH - 54) / 2; c.save(); c.beginPath(); c.rect(0, 54, VW, VH); c.clip();
      c.fillStyle = Q.gr; if (a.foot) { c.beginPath(); a.foot.forEach((p, i) => i ? c.lineTo(ox + p[0] * k, oy + p[1] * k) : c.moveTo(ox + p[0] * k, oy + p[1] * k)); c.fill(); } c.fillStyle = Q.ap; for (const p of a.aprons || []) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(ox + q[0] * k, oy + q[1] * k) : c.moveTo(ox + q[0] * k, oy + q[1] * k)); c.fill(); }
      c.strokeStyle = Q.tw; c.lineCap = 'round'; for (const t of a.twys || []) { c.lineWidth = Math.max(3, (t.w || 23) * k); c.beginPath(); t.pts.forEach((q, i) => i ? c.lineTo(ox + q[0] * k, oy + q[1] * k) : c.moveTo(ox + q[0] * k, oy + q[1] * k)); c.stroke(); } c.lineCap = 'butt'; for (const r of a.rwys) L(c, Q.rw, Math.max(7, r.w * k), ox + (r.x - a.x) * k, oy + (r.z - a.z) * k, ox + (r.x2 - a.x) * k, oy + (r.z2 - a.z) * k); for (const r of a.rwys) { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len; T(c, r.id, ox + (r.x - a.x) * k - ux * 26, oy + (r.z - a.z) * k - uz * 22, 22, Q.tx, 'center', 1); }
      const px = ox + (S.x - a.x) * k, py = oy + (S.z - a.z) * k; if (px > 0 && px < VW && py > 60 && py < VH) { c.translate(px, py); c.rotate(S.hdg * D2R); P(c, '#ff6b4a', '#7a1f0c', 2, 0, -17, 5, -4, 18, 5, 18, 9, 4, 6, 3, 14, 8, 19, -8, 19, -3, 14, -4, 6, -18, 9, -18, 5, -5, -4); } c.restore(); T(c, a.icao + '  ' + (a.ad || ''), 20, VH - 20, 22, Q.tx, 'left', 1);
    }, Q.bg);
  }
  /** gear lights / autobrake annunciator block and landing gear position, 200×200 */
  function gearLights(c, w, h, S, style) { frame(c, w, h, 200, 200, () => { const g = S.gearPos, dn = g > .99, mv = g > .01 && !dn, ab = style === 'airbus', b = (x, y, n) => { box(c, x, y, 58, 58, '#0b0d0e', '#33393d', 2); if (dn) { if (ab) { P(c, null, C.g, 4, x + 10, y + 14, x + 48, y + 14, x + 29, y + 46); } else { T(c, n, x + 29, y + 18, 15, C.g); T(c, 'GEAR', x + 29, y + 38, 14, C.g); } } else if (mv) T(c, 'UNLK', x + 29, y + 30, 17, C.r, 'center', 1); }; b(71, 14, 'NOSE'); b(8, 80, 'LEFT'); b(134, 80, 'RIGHT'); T(c, 'LDG GEAR', 100, 160, 17, '#dfe5e8'); if (S.warn && S.warn.gear && blink()) T(c, 'GEAR!', 100, 184, 17, C.r, 'center', 1); }, '#23282b'); }
  /** radio panel line: active and standby frequency */
  function radio(c, w, h, S, style) { frame(c, w, h, 300, 70, () => { const F = has.FLT() || {}, act = F.frq || (S.alt > 12000 ? 132.350 : S.gnd ? 121.800 : 118.500), col = style === 'airbus' ? C.a : '#fff3da'; box(c, 6, 8, 118, 40, '#050607', '#2d3337'); box(c, 176, 8, 118, 40, '#050607', '#2d3337'); T(c, act.toFixed(3), 65, 29, 25, col); T(c, '121.500', 235, 29, 25, col); T(c, '⇄', 150, 28, 24, '#dfe5e8'); T(c, 'ACTIVE', 65, 60, 12, '#dfe5e8'); T(c, 'STBY/CRS', 235, 60, 12, '#dfe5e8'); }, '#33393d'); }

  /** vertical display: terrain and route profile ahead (sits under the ND on wide screens) */
  const vdC = { t: -1e9, y: [] };
  function vd(c, w, h, S, style) { if (S.elec === 0) return dark(c, w, h);
    frame(c, w, h, 600, 200, () => {
      const R = range(S), n = 60, tm = now(), a = S.trk * D2R; if (tm - vdC.t > 1500 || vdC.R !== R || vdC.s !== S) { vdC.t = tm; vdC.R = R; vdC.s = S; for (let i = 0; i <= n; i++) { const d = R * NM * i / n, x = S.x + Math.sin(a) * d, z = S.z - Math.cos(a) * d; vdC.y[i] = (GEO.dem ? GEO.sample(GEO.dem, x, z) : GEO.h(x, z)) / FT; } }
      const top = Math.max(3000, Math.ceil(Math.max(S.alt * 1.25, S.ap.selAlt < S.alt * 2 + 6000 ? S.ap.selAlt * 1.1 : 0) / 2000) * 2000), X = d => 64 + d / R * 526, Y = y => 176 - y / top * 160; L(c, '#c9d2d8', 1.5, 0, 1, 600, 1); for (let i = 0; i <= 2; i++) { const v = top * i / 2; T(c, v >= 10000 ? 'FL' + pad(v / 100, 3) : Math.round(v), 56, Y(v), 15, C.w, 'right'); L(c, '#4b565e', 1.2, 64, Y(v), 590, Y(v)); }
      c.fillStyle = '#7a4d22'; c.strokeStyle = '#c08a4e'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), Y(0)); for (let i = 0; i <= n; i++) c.lineTo(X(R * i / n), Y(vdC.y[i] || 0)); c.lineTo(X(R), Y(0)); c.closePath(); c.fill(); c.stroke();
      const sy = Y(Math.min(S.ap.selAlt, top)); c.setLineDash([9, 7]); L(c, C.c, 2, 64, sy, 590, sy); c.setLineDash([]); const q = nextWp(S), W = has.FLT() && FLT.wps; if (q) { let d = q.d, px = X(0), py = Y(S.alt); for (let i = q.i; i < W.length && d < R * 1.3; i++) { if (i > q.i) d += GEO.dist(W[i - 1].x, W[i - 1].z, W[i].x, W[i].z) / NM; if (!W[i].alt) continue; const x = X(d), y = Y(W[i].alt); L(c, C.g, 2.5, px, py, x, y); P(c, null, C.g, 2, x, y - 6, x + 6, y, x, y + 6, x - 6, y); if (x < 580) T(c, W[i].n, x, 190, 13, C.g); px = x; py = y; } }
      const gm = Math.atan2(S.vs / 6076, Math.max(60, S.gs) / 60); L(c, C.w, 1.8, X(0), Y(S.alt), X(R), Y(S.alt + Math.tan(gm) * R * 6076)); P(c, C.y, null, 0, 82, Y(S.alt), 62, Y(S.alt) - 8, 62, Y(S.alt) + 8);
    });
  }
  /** configuration strip: slats/flaps, gear, speedbrake, trim */
  function cfg(c, w, h, S, style) { if (S.elec === 0) return dark(c, w, h); frame(c, w, h, 600, 200, () => { L(c, '#c9d2d8', 1.5, 0, 1, 600, 1); const f = flapI(S), mv = Math.abs(f - S.ctl.flap) > .06; T(c, 'S / F', 70, 28, 17, C.w); T(c, S.ac.flapN[S.ctl.flap], 70, 66, 32, mv ? C.c : C.g, 'center', 1); box(c, 20, 94, 100, 12, null, C.w, 1.8); c.fillStyle = C.g; c.fillRect(21, 95, 98 * f / (S.ac.flaps.length - 1), 10); T(c, 'L/G', 210, 28, 17, C.w); const g = S.gearPos, col = g > .99 ? C.g : g > .01 ? C.a : '#59636b'; for (const [x, y] of [[210, 60], [178, 92], [242, 92]]) P(c, g > .99 ? col : null, col, 3, x - 12, y - 10, x + 12, y - 10, x, y + 10); T(c, 'SPD BRK', 352, 28, 17, C.w); T(c, S.ctl.spd > .03 ? Math.round(S.ctl.spd * 100) + '%' : S.ctl.arm ? 'ARM' : 'RET', 352, 66, 24, S.ctl.spd > .03 ? C.a : C.g, 'center', 1); T(c, 'A.BRK', 352, 96, 14, C.w); T(c, ['OFF', 'LO', 'MED', 'MAX'][S.ctl.abrk], 352, 118, 18, S.ctl.abrk ? C.g : C.gr); T(c, 'TRIM', 500, 28, 17, C.w); T(c, Math.abs(S.ctl.trim * 6).toFixed(1) + (S.ctl.trim >= 0 ? '° UP' : '° DN'), 500, 66, 24, C.g); const e = S.surf || {}; L(c, C.w, 1.8, 440, 104, 560, 104); P(c, C.g, null, 0, 500 + (e.rud || 0) * 56, 98, 493 + (e.rud || 0) * 56, 116, 507 + (e.rud || 0) * 56, 116); T(c, 'QNH ' + Math.round(WX.qnh), 100, 162, 19, C.c); T(c, windOf(S).v > 1 ? 'WIND ' + h3(windOf(S).d) + '/' + Math.round(windOf(S).v) : 'WIND ---', 300, 162, 19, C.g); T(c, 'OAT ' + Math.round(WX.T - S.alt * .00198) + '°', 500, 162, 19, C.g); }); }
  /** destination strip */
  function dest(c, w, h, S, style) { if (S.elec === 0) return dark(c, w, h); frame(c, w, h, 600, 200, () => { L(c, '#c9d2d8', 1.5, 0, 1, 600, 1); const F = has.FLT(), d = remaining(S), ff = S.eng.reduce((a, e) => a + ffOf(e), 0), tm = S.gs > 60 ? d / S.gs : 0, cell = (l, v, x, y, col) => { T(c, l, x, y - 24, 15, C.w); T(c, v, x, y, 23, col || C.g, 'center', 1); }; cell('DEST', F && F.to || '----', 90, 60, C.w); cell('RWY', F && F.rwyTo || '--', 250, 60, C.w); cell('DIST NM', F ? Math.round(d) : '---', 390, 60); cell('ETA UTC', tm ? hm(utc() + tm) : '--:--', 520, 60); cell('FOB T', (S.fuel / 1000).toFixed(1), 90, 146); cell('EFOB T', tm ? Math.max(0, (S.fuel - ff * tm) / 1000).toFixed(1) : '--', 250, 146); cell('GW T', (S.mass / 1000).toFixed(1), 390, 146); cell('PAX', F && F.nPax || '--', 520, 146); }); }

  return { vd, cfg, dest, pfd, nd, eng, sys, sysPage, mcp, mcpWin, mcpVal, mcpLit, mcpLayout: MCPL, mcpKey, stby, clock, cdu, ois, gearLights, radio, range, nextWp, remaining, speeds, fma, messages, wind: windOf, flapI, C, frame, text: T, line: L, poly: P, FONT };
})();
