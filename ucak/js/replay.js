// İlay Airlines — flight recorder and cinematic replay. Global: REPLAY.
// Records the player's aircraft and the traffic near it all the time (typed arrays, no allocation per frame). A replay swaps the global S for a
// "ghost" with the recorded values, so terrain, airport, sound and the aircraft model show the past without knowing about it. Runs headless.
const REPLAY = (() => {
  // ------------------------------------------------------------ tape. One row per sample
  const NE = 4, EN = 5, HEAD = 40, NF = HEAD + NE * EN, CAP = 5200, tape = new Float64Array(CAP * NF);
  // columns: 0 t | 1-3 position | 4-6 velocity | 7-10 quaternion | 11-15 surfaces | 16.. see put()
  const TN = 9, TCAP = 1500, ttape = new Float64Array(TCAP * TN), ids = [], idx = new Map();         // traffic: t, id index, x, y, z, hdg, pit, rol, gear
  let n = 0, head = 0, tn = 0, thead = 0, clock = 0, wait = 0, twait = 0, brk = 0, wasGnd = true, clips = {}, due = {}, tdT = -1, loT = -1, tdInfo = null, crT = -1;
  const LTS = ['beacon', 'nav', 'strobe', 'land', 'taxi', 'logo', 'cabin'];
  const TR = () => typeof TRAFIK !== 'undefined' ? TRAFIK : null, AP0 = () => typeof AIRPORT !== 'undefined' ? AIRPORT : null, num = (v, d = 0) => typeof v === 'number' && isFinite(v) ? v : d;
  function clear() { n = head = tn = thead = 0; clock = wait = twait = brk = 0; clips = {}; due = {}; tdT = loT = crT = -1; tdInfo = null; ids.length = 0; idx.clear(); wasGnd = !!S.gnd; }

  /** writes the present state into row o of array b */
  function put(b, o) {
    const s = S, q = s.q, u = s.surf || {}, c = s.ctl, cp = (s.fcs && s.fcs.cp) || s.comp, w = s.wow; let bits = s.gnd ? 1 : 0; if (w[0]) bits |= 2; if (w[1]) bits |= 4; if (w[2]) bits |= 8; for (let i = 0; i < LTS.length; i++) if (s.lt[LTS[i]]) bits |= 16 << i;
    b[o] = clock; b[o + 1] = s.x; b[o + 2] = s.y; b[o + 3] = s.z; b[o + 4] = s.vx; b[o + 5] = s.vy; b[o + 6] = s.vz; b[o + 7] = q.x; b[o + 8] = q.y; b[o + 9] = q.z; b[o + 10] = q.w;
    b[o + 11] = num(u.ailL); b[o + 12] = num(u.ailR); b[o + 13] = num(u.ele); b[o + 14] = num(u.rud); b[o + 15] = num(u.stab); b[o + 16] = num(s.flapPos); b[o + 17] = num(s.slatPos); b[o + 18] = num(s.gearPos, 1); b[o + 19] = num(s.spoil); b[o + 20] = num(cp[0]); b[o + 21] = num(cp[1]); b[o + 22] = num(cp[2]);
    b[o + 23] = bits; b[o + 24] = num(s.ias); b[o + 25] = num(s.alt); b[o + 26] = num(s.vs); b[o + 27] = num(s.ra); b[o + 28] = num(s.hdg); b[o + 29] = num(s.pit); b[o + 30] = num(s.rol); b[o + 31] = num(s.gs); b[o + 32] = num(s.trk); b[o + 33] = WX.tod; b[o + 34] = c.gear; b[o + 35] = c.flap; b[o + 36] = num(s.nz, 1); b[o + 37] = num(c.steer); b[o + 38] = num(s.flapDeg); b[o + 39] = num(c.brk);
    for (let i = 0; i < NE; i++) { const e = s.eng[i], k = o + HEAD + i * EN; if (!e) { b[k] = b[k + 1] = b[k + 2] = b[k + 3] = b[k + 4] = 0; continue; } b[k] = num(e.n1); b[k + 1] = num(e.rev); b[k + 2] = e.on ? 1 : 0; b[k + 3] = num(e.prop); b[k + 4] = num(s.ac.ab ? e.ab : e.feath); }
  }
  /** once per frame with the simulated time that passed */
  function rec(dt) {
    if (api.on || !(dt > 0) || !S) return; clock += dt; wait -= dt; twait -= dt;
    if (S.crash && crT < 0) { crT = clock; wait = 0; due.son = clock + 3; }
    if (crT >= 0 && clock > crT + 3.2) return;                                   // the wreck needs no more film
    if (!S.gnd && wasGnd && S.gs > 40) { if (clock - loT > 20 && clock - tdT > 12) { loT = clock; due.kalkis = clock + 32; } } wasGnd = !!S.gnd;
    if (wait <= 0) {
      const low = S.ra < 700 && !S.gnd || S.gnd && S.gs > 25 || crT >= 0; wait = low ? .05 : S.gnd ? (S.gs < 1 ? 1 : .2) : S.ra < 3000 ? .12 : .3;
      put(tape, head * NF); head = (head + 1) % CAP; if (n < CAP) n++;
    }
    if (twait <= 0) { twait = .5; traffic(); }
    for (const k in due) if (clock >= due[k] || k === 'inis' && S.gnd && S.gs < 4 && clock - tdT > 12) { delete due[k]; keep(k); }
  }
  function traffic() {
    const R = TR(), T = R && R.near ? R.near(9000, 5000) : null; if (!T || !T.length) return;
    for (let i = 0; i < T.length && i < 7; i++) { const t = T[i].t || T[i]; if (!t || t.id === undefined || !isFinite(t.x)) continue; let k = idx.get(t.id); if (k === undefined) { k = ids.length; ids.push(t.id); idx.set(t.id, k); } const o = thead * TN; ttape[o] = clock; ttape[o + 1] = k; ttape[o + 2] = t.x; ttape[o + 3] = t.y; ttape[o + 4] = t.z; ttape[o + 5] = num(t.hdg); ttape[o + 6] = num(t.pit); ttape[o + 7] = num(t.rol); ttape[o + 8] = num(t.gearPos, 0); thead = (thead + 1) % TCAP; if (tn < TCAP) tn++; }
  }
  /** [from, to] of a film in tape time, or null */
  function span(k) {
    const first = n ? tape[((head - n + CAP) % CAP) * NF] : 0, from = Math.max(brk, first); let a, b, m = -1;
    if (k === 'inis') { if (tdT < 0) return null; m = tdT; a = tdT - 40; b = Math.min(clock, tdT + 30); } else if (k === 'kalkis') { if (loT < 0) return null; m = loT; a = loT - 26; b = Math.min(clock, loT + 32); } else { a = clock - 60; b = clock; if (crT >= 0) { m = crT; a = crT - 32; b = Math.min(clock, crT + 3); } }
    a = Math.max(a, from); return b - a > 4 && !(m >= 0 && m < a) ? [a, b, m] : null;
  }
  /** copies a stretch of the tape into its own film, so that it survives a long flight */
  function cut(k) {
    const s = span(k); if (!s) return null; const rows = []; for (let i = 0; i < n; i++) { const o = ((head - n + i + CAP) % CAP) * NF, t = tape[o]; if (t >= s[0] - .3 && t <= s[1] + .01) rows.push(o); } if (rows.length < 6) return null;
    const d = new Float64Array(rows.length * NF); rows.forEach((o, i) => d.set(tape.subarray(o, o + NF), i * NF)); const T = new Map(); for (let i = 0; i < tn; i++) { const o = ((thead - tn + i + TCAP) % TCAP) * TN, t = ttape[o]; if (t < s[0] - 1 || t > s[1] + 1) continue; const id = ids[ttape[o + 1]]; if (!T.has(id)) T.set(id, []); T.get(id).push(ttape.slice(o, o + TN)); }
    return { k, d, n: rows.length, a: d[0], b: d[(rows.length - 1) * NF], m: s[2], T, end: clock, type: S.type, info: k === 'inis' || k === 'son' && tdInfo && tdT > s[0] ? tdInfo : null, crash: k !== 'kalkis' && crT >= 0 ? S.crash : null, icao: (GEO.near(d[1], d[3]) || {}).icao || '' };
  }
  function keep(k) { const c = cut(k); if (c) clips[k] = c; }

  // ------------------------------------------------------------ playing
  let film = null, real = null, ghost = null, i0 = 0, t = 0, tods = 0, saved = [], cuts = [], ci = 0, cutN = 0, cam = 'oto';
  const P = { x: 0, y: 0, z: 0, q: { x: 0, y: 0, z: 0, w: 1 } }, P2 = { x: 0, y: 0, z: 0, q: { x: 0, y: 0, z: 0, w: 1 } };
  function row(tt) { const d = film.d; let i = i0; if (i > film.n - 2 || d[i * NF] > tt) i = 0; while (i < film.n - 2 && d[(i + 1) * NF] <= tt) i++; return i; }
  /** position (cubic through the recorded velocities) and attitude at tape time tt */
  function pose(tt, o) {
    const d = film.d, i = row(tt), a = i * NF, b = a + NF, h = d[b] - d[a] || 1e-3, u = clamp((tt - d[a]) / h, 0, 1), u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = (u3 - 2 * u2 + u) * h, h2 = 3 * u2 - 2 * u3, h3 = (u3 - u2) * h;
    o.x = h0 * d[a + 1] + h1 * d[a + 4] + h2 * d[b + 1] + h3 * d[b + 4]; o.y = h0 * d[a + 2] + h1 * d[a + 5] + h2 * d[b + 2] + h3 * d[b + 5]; o.z = h0 * d[a + 3] + h1 * d[a + 6] + h2 * d[b + 3] + h3 * d[b + 6];
    let s = d[a + 7] * d[b + 7] + d[a + 8] * d[b + 8] + d[a + 9] * d[b + 9] + d[a + 10] * d[b + 10] < 0 ? -1 : 1, x = lerp(d[a + 7], s * d[b + 7], u), y = lerp(d[a + 8], s * d[b + 8], u), z = lerp(d[a + 9], s * d[b + 9], u), w = lerp(d[a + 10], s * d[b + 10], u), l = 1 / (Math.hypot(x, y, z, w) || 1); o.q.x = x * l; o.q.y = y * l; o.q.z = z * l; o.q.w = w * l; o.i = i; o.u = u; return o;
  }
  const L = (a, b, k, u) => { const d = film.d; return d[a + k] + (d[b + k] - d[a + k]) * u; };
  function apply() {
    pose(t, P); i0 = P.i; const g = ghost, d = film.d, a = P.i * NF, b = a + NF, u = P.u, bits = d[a + 23], c = g.ctl; g.x = P.x; g.y = P.y; g.z = P.z; Object.assign(g.q, P.q); g.vx = L(a, b, 4, u); g.vy = L(a, b, 5, u); g.vz = L(a, b, 6, u);
    const f = g.surf; f.ailL = L(a, b, 11, u); f.ailR = L(a, b, 12, u); f.ele = L(a, b, 13, u); f.rud = L(a, b, 14, u); f.stab = L(a, b, 15, u); g.flapPos = L(a, b, 16, u); g.slatPos = L(a, b, 17, u); g.gearPos = L(a, b, 18, u); g.spoil = L(a, b, 19, u);
    for (let i = 0; i < 3; i++) { g.comp[i] = L(a, b, 20 + i, u); if (g.fcs && g.fcs.cp) g.fcs.cp[i] = g.comp[i]; g.wow[i] = bits & (2 << i) ? 1 : 0; } g.gnd = !!(bits & 1); for (let i = 0; i < LTS.length; i++) g.lt[LTS[i]] = bits & (16 << i) ? 1 : 0;
    g.ias = g.tas = L(a, b, 24, u); g.alt = L(a, b, 25, u); g.vs = L(a, b, 26, u); g.ra = L(a, b, 27, u); g.hdg = wrap360(d[a + 28] + wrap180(d[b + 28] - d[a + 28]) * u); g.pit = L(a, b, 29, u); g.rol = d[a + 30] + wrap180(d[b + 30] - d[a + 30]) * u; g.gs = L(a, b, 31, u); g.trk = wrap360(d[a + 32] + wrap180(d[b + 32] - d[a + 32]) * u); c.gear = d[a + 34]; c.flap = d[a + 35]; g.nz = L(a, b, 36, u); c.steer = L(a, b, 37, u); g.flapDeg = L(a, b, 38, u); c.brk = d[a + 39];
    for (let i = 0; i < g.eng.length && i < NE; i++) { const e = g.eng[i], k = HEAD + i * EN; e.n1 = L(a, b, k, u); e.rev = L(a, b, k + 1, u); e.on = d[a + k + 2]; if (e.prop !== undefined) e.prop = L(a, b, k + 3, u); if (e.feath !== undefined && !S.ac.ab) e.feath = L(a, b, k + 4, u); if (g.ac.ab) e.ab = L(a, b, k + 4, u); if (g.ac.piston) e.rpm = e.prop * 27; }
    c.rev = g.eng[0] ? g.eng[0].rev : 0; g.t = t; WX.tod = d[a + 33]; WX.tick(0, g.x, g.y, g.z); others();
  }
  /** traffic: where it was recorded; further away it is moved back along its track; what cannot be known is left out of the picture */
  function others() {
    const ago = film.end - t; for (const q of saved) { const o = q.t, R = film.T.get(o.id); if (R && R.length && t >= R[0][0] - 1 && t <= R[R.length - 1][0] + 1) { let i = 0; while (i < R.length - 2 && R[i + 1][0] <= t) i++; const a = R[i], b = R[Math.min(i + 1, R.length - 1)], u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0; o.x = lerp(a[2], b[2], u); o.y = lerp(a[3], b[3], u); o.z = lerp(a[4], b[4], u); o.hdg = wrap360(a[5] + wrap180(b[5] - a[5]) * u); o.pit = lerp(a[6], b[6], u); o.rol = lerp(a[7], b[7], u); continue; }
      if (!(q.gs > 3)) { o.x = q.x; o.y = q.y; o.z = q.z; } else if (q.gnd || ago > 150) { o.x = q.x; o.z = q.z; o.y = -30000; } else { const f = q.trk * D2R, s = q.gs * KT * (ago - (film.end - film.now)); o.x = q.x - Math.sin(f) * s; o.z = q.z + Math.cos(f) * s; o.y = q.y - q.vs * FT / 60 * ago; } }
  }

  /** k: 'inis' | 'kalkis' | 'son'. Returns false when there is nothing to show */
  function start(k = 'son') {
    if (api.on) stop(); film = clips[k] && !(due[k] && span(k)) ? clips[k] : cut(k) || clips[k]; if (!film || film.type !== S.type) { film = null; return false; }
    real = S; const c = v => Array.isArray(v) ? v.slice() : Object.assign({}, v);
    ghost = Object.assign({}, real, { q: c(real.q), ctl: c(real.ctl), surf: c(real.surf), wow: c(real.wow), comp: c(real.comp), lt: c(real.lt), ap: c(real.ap), eng: real.eng.map(c), warn: {}, crash: null, push: 0, stall: 0, door: 0 }); if (real.fcs) ghost.fcs = Object.assign({}, real.fcs, { cp: [0, 0, 0] });
    film.now = clock; saved = TR() && Array.isArray(TR().list) ? TR().list.map(o => ({ t: o, x: o.x, y: o.y, z: o.z, hdg: o.hdg, pit: o.pit, rol: o.rol, gs: num(o.gs), trk: num(o.trk, o.hdg), vs: num(o.vs), gnd: ['park', 'itme', 'taksi', 'bekleme'].includes(o.ph) })) : [];
    tods = WX.tod; i0 = 0; S = ghost; api.on = true; api.dur = false; api.bitti = false; api.k = 1; cam = 'oto'; plan(); ci = 0; t = cuts[0].a; fresh(); apply(); return true;
  }
  function stop() {
    if (!api.on) return; api.on = false; if (S === ghost) S = real; for (const q of saved) for (const k of ['x', 'y', 'z', 'hdg', 'pit', 'rol']) q.t[k] = q[k]; saved = []; WX.tod = tods; WX.tick(0, S.x, S.y, S.z); film = ghost = real = null;
  }
  /** slow motion around the moment that matters */
  function pace() { if (!api.agir || film.m < 0) return 1; const q = film.crash ? 1.2 : 1, d = t - film.m; return film.k === 'kalkis' ? lerp(1, .45, sstep(-1.6, -.6, d) * (1 - sstep(1.4, 2.6, d))) : lerp(1, .27, sstep(-1.5 * q, -.6, d) * (1 - sstep(1.1, 2, d))); }
  /** once per drawn frame with real time */
  function frame(dt) {
    if (!api.on) return; dt = Math.min(dt, .1); if (!api.dur) { t += dt * api.k * pace(); if (cam === 'oto') { const c = cuts[ci]; if (t >= c.b) { if (ci < cuts.length - 1) { ci++; if (cuts[ci].a < t - .3 || cuts[ci].a > t) t = cuts[ci].a; fresh(); } else end(); } } else if (t >= film.b) end(); } api.fark = dt * api.k * (api.dur ? 0 : pace()); apply();
  }
  function end() { t = film.b; api.dur = true; api.bitti = true; }
  function seek(v) { if (!film) return; t = clamp(film.a + v, film.a, film.b); api.bitti = false; if (cam === 'oto') { let i = cuts.findIndex(c => t >= c.a && t < c.b); if (i < 0) i = cuts.length - 1; if (i !== ci) { ci = i; fresh(); } } sm.init = false; }
  function play(b) { api.dur = b === undefined ? !api.dur : !b; if (!api.dur && api.bitti) { api.bitti = false; ci = 0; t = cam === 'oto' ? cuts[0].a : film.a; fresh(); } }

  // ------------------------------------------------------------ the film: which camera shows which moment
  const CAMS = [['oto', 'Otomatik'], ['takip', 'Takip'], ['pist', 'Pist kenarı'], ['on', 'Önden'], ['kule', 'Kule'], ['gecis', 'Geçiş'], ['kanat', 'Kanat'], ['teker', 'Teker'], ['kuyruk', 'Kuyruk'], ['serbest', 'Serbest']];
  function plan() {
    const a = film.a, b = film.b, m = film.m, add = (c, x, y) => { x = Math.max(a, x); y = Math.min(b, y); if (y - x > .8) cuts.push({ c, a: x, b: y }); }; cuts = [];
    if (film.crash) { add('takip', a, m - 9); add('gecis', m - 9, m - 4); add('uzak', m - 4, b); }
    else if (film.k === 'inis') { add('gecis', m - 36, m - 27); add('takip', m - 27, m - 18); add('kule', m - 18, m - 10.5); add('on', m - 10.5, m - 3.2); add('pist', m - 3.2, m + 3.4); add('teker', m - 1.4, m + 3.2); add('kanat', m + 3.2, m + 10.5); add('on', m + 10.5, m + 18.5); add('takip', m + 18.5, b); }
    else if (film.k === 'kalkis') { add('on', m - 24, m - 15); add('kanat', m - 15, m - 8); add('teker', m - 8, m - 3); add('pist', m - 3, m + 4.5); add('kule', m + 4.5, m + 13); add('takip', m + 13, m + 21); add('gecis', m + 21, b); }
    else { const C = ['takip', 'gecis', 'kanat', 'kuyruk', 'takip', 'gecis']; let x = a, i = 0; while (x < b - .5) { const e = b - x < 13 ? b : x + 9; add(C[i++ % C.length], x, e); x = e; } }
    if (!cuts.length) cuts.push({ c: 'takip', a, b });
  }
  const out = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, ux: 0, uy: 1, uz: 0, fov: 45, near: 1, cam: '', kes: 0 }, sm = { init: false, x: 0, y: 0, z: 0, fov: 45 }, sp = { ok: false, x: 0, y: 0, z: 0 };
  /** a cut: fixed cameras look for their place again */
  function fresh() { sp.ok = false; sm.init = false; cutN++; }
  const now = () => cam === 'oto' ? cuts[ci].c : cam;
  const rot = (q, x, y, z, o) => { const a = 2 * (q.y * z - q.z * y), b = 2 * (q.z * x - q.x * z), c = 2 * (q.x * y - q.y * x); o[0] = x + q.w * a + q.y * c - q.z * b; o[1] = y + q.w * b + q.z * a - q.x * c; o[2] = z + q.w * c + q.x * b - q.y * a; return o; }, va = [0, 0, 0], vb = [0, 0, 0];
  /** 0..1: how free the view from c to the aircraft p is (buildings and hills) */
  function sight(c, p) { const a = AP0(); let f = a && a.free ? a.free(c.x, c.y, c.z, p.x, p.y, p.z) : 1; for (let i = 1; i < 8; i++) { const u = i / 8; if (lerp(c.y, p.y, u) < GEO.h(lerp(c.x, p.x, u), lerp(c.z, p.z, u)) + .2) { f = Math.min(f, u); break; } } return f; }
  /** direction of flight over the ground at tape time tt */
  function dir(tt, o) { const i = row(tt) * NF, d = film.d; let x = d[i + 4], z = d[i + 6], l = Math.hypot(x, z); if (l < 1) { rot(pose(tt, P2).q, 0, 0, -1, vb); x = vb[0]; z = vb[2]; l = Math.hypot(x, z) || 1; } o.x = x / l; o.z = z / l; o.v = l; return o; }
  const D0 = {};
  /** ground camera beside the path: candidates (time, metres ahead, metres to the right, height) are tried, the freest view wins */
  function place(list, ta, tb) {
    let best = -1; for (const [tm, al, lat, h] of list) { const T = clamp(tm, film.a, film.b), p = pose(T, P2), px = p.x, pz = p.z, d = dir(T, D0), c = { x: px + d.x * al - d.z * lat, y: 0, z: pz + d.z * al + d.x * lat }; c.y = Math.max(GEO.h(c.x, c.z), 0) + h; let f = 1; for (const q of [ta, (ta + tb) / 2, tb]) { const e = pose(clamp(q, film.a, film.b), P2); f = Math.min(f, sight(c, e)); } if (f > best + .05) { best = f; Object.assign(sp, c); } if (best > .98) break; }
    sp.ok = true; sp.f = best; return best > .55;
  }
  function tower() { const a = GEO.near(P.x, P.z, 30000), w = a && (a.bld || []).find(b => b.k === 'kule'); if (!w) return false; sp.x = a.x + w.dx; sp.z = a.z + w.dz; sp.y = GEO.h(sp.x, sp.z) + w.h + 3; sp.ok = true;
    // big airports: the tower can be 6 km from the runway. Then the camera flies out towards the touchdown point, at the height of the tower, as near as the size of the aircraft asks for
    const q = film.m >= 0 ? pose(film.m, P2) : P, d = Math.hypot(q.x - sp.x, q.z - sp.z), near = 420 + S.ac.len * 38; if (d > near) { const k = 1 - near / d; sp.x += (q.x - sp.x) * k; sp.z += (q.z - sp.z) * k; sp.y = Math.max(GEO.h(sp.x, sp.z) + 38, Math.min(sp.y, q.y + 95)); }
    return Math.hypot(P.x - sp.x, P.z - sp.z) < (cam === 'oto' ? Math.min(9000, WX.vis * .8, S.ac.len * 100) : Math.min(16000, WX.vis * .9)); }          // chosen by hand it always shows, on its own it cuts there only when the aircraft is big enough to see
  /** camera of this moment: position, target, up, field of view. dt = real seconds */
  function shot(dt) {
    let c = now(), A = S.ac, len = A.len, o = out; o.kes = cutN; o.cam = c; const cu = cam === 'oto' ? cuts[ci] : { a: t, b: Math.min(film.b, t + 6) }, body = (x, y, z, tx, ty, tz, fov) => { rot(P.q, x, y, z, va); o.x = P.x + va[0]; o.y = P.y + va[1]; o.z = P.z + va[2]; rot(P.q, tx, ty, tz, va); o.tx = P.x + va[0]; o.ty = P.y + va[1]; o.tz = P.z + va[2]; rot(P.q, 0, 1, 0, va); o.ux = va[0]; o.uy = va[1]; o.uz = va[2]; o.fov = fov; o.near = .6; const g = GEO.h(o.x, o.z) + .55; if (o.y < g) { o.ty += g - o.y; o.y = g; } return o; };
    if (c === 'kanat') return A.prop ? body(A.fw * .5 + 2.6, A.fh * .1, len * .30, A.span * .2, A.fh * .55, -len * .08, 58) : body(A.fw * .5 + len * .02 + .8, A.fh * .55, len * .21, A.span * .27, -A.fh * .1, -len * .02, 54);
    if (c === 'teker') { const q = clamp(len / 38, .32, 1.5); return body(A.trk * .5 + 3.7 * q, -A.yG + 1.8 * q, A.zM + 6.2 * q, A.trk * .22, -A.yG + 1.2 * q, A.zM - 1.5 * q, 62); }
    if (c === 'kuyruk') return body(0, A.hgt - A.yG + 1.2, len * .47, 0, A.fh * .2, -len * .42, 58);
    if (c !== 'takip' && !sp.ok) {
      const M = film.m, sd = A.span * .5; let ok = false;
      if (c === 'kule') ok = tower(); else if (c === 'pist') { const tm = M >= 0 && Math.abs(t - M) < 8 ? M + .25 : clamp(t + 2.5, film.a, film.b), l = sd + 34; ok = place([[tm, 6, l, 1.9], [tm, 6, -l, 1.9], [tm, 10, l * 1.5, 3], [tm, 10, -l * 1.5, 3]], cu.a, cu.b); }
      else if (c === 'on') { const e = Math.min(film.b, cu.b), v = dir(e, D0).v, ah = clamp(v * 1.6 + len * 1.3, len * 1.7, 260); ok = place([[e, ah, sd * .42 + 4, 1.5], [e, ah, -sd * .42 - 4, 1.5], [e, ah, sd + 12, 2], [e, ah, -sd - 12, 2], [e, ah * .7, sd + 40, 6]], cu.a, cu.b); }
      else if (c === 'uzak') { const e = M, l = clamp(len * 3.2, 110, 260); ok = place([[e, -l * .4, l, 7], [e, -l * .4, -l, 7], [e, l * .5, l, 16], [e, l * .5, -l, 16], [e, -l, l * .8, 45]], cu.a, cu.b); }
      else { const e = lerp(cu.a, Math.min(cu.b, cu.a + 12), .55), p = pose(e, P2), h = p.y - GEO.h(p.x, p.z); if (h < 900) { const l = clamp(h * .55 + sd + 22, 55, 520); ok = place([[e, 0, l, 2.2], [e, 0, -l, 2.2], [e, 0, l * 1.7, 6], [e, 0, -l * 1.7, 6], [e, 0, l * .5, 12]], cu.a, Math.min(cu.b, cu.a + 12)); } else { const q = dir(e, D0), l = 90 + sd; sp.x = p.x - q.z * l; sp.z = p.z + q.x * l; sp.y = p.y - 24; ok = sp.ok = true; } sp.till = cu.a + 13; }
      if (!ok && c !== 'pist') { c = 'takip'; sp.alt = 1; } else sp.alt = 0;
    } else if (c !== 'takip' && sp.alt) c = 'takip';
    if (c !== 'takip' && cam !== 'oto' && c !== 'kule' && Math.hypot(P.x - sp.x, P.y - sp.y, P.z - sp.z) > (c === 'gecis' ? 900 : 700) + len * 3) { sp.ok = false; cutN++; o.kes = cutN; sm.init = false; return shot(0); }
    if (c === 'takip') { // follows the path flown a moment ago: turns and flares swing into the picture softly
      const e = dir(clamp(t - .9, film.a, film.b), D0), D = len * 1.42, ex = e.x, ez = e.z, p = pose(clamp(t - .35, film.a, film.b), P2); o.x = P.x - ex * D + ez * len * .32; o.z = P.z - ez * D - ex * len * .32; o.y = lerp(p.y, P.y, .5) + len * .20; const g = GEO.h(o.x, o.z) + 2.2; if (o.y < g) o.y = g; o.tx = P.x + ex * len * .16; o.ty = P.y + A.hgt * .12; o.tz = P.z + ez * len * .16; o.ux = 0; o.uy = 1; o.uz = 0; o.fov = 46; o.near = 2; o.cam = c; return o;
    }
    // operator on the ground: a little behind the aircraft, a little unsteady with a long lens
    const dist = Math.hypot(P.x - sp.x, P.y - sp.y, P.z - sp.z), want = clamp(2 * Math.atan(len * (c === 'pist' || c === 'uzak' ? .8 : .72) / Math.max(dist, len * .6)) * R2D, c === 'kule' && cam !== 'oto' ? 1.1 : 2.4, 62), k = sm.init ? 1 - Math.exp(-dt * 9) : 1, kf = sm.init ? 1 - Math.exp(-dt * 2.6) : 1; if (!sm.init) { sm.ox = sm.oy = sm.oz = 0; } sm.init = true;
    // the lag is kept relative to the aircraft: at any speed it stays a few metres
    const vx = S.vx, vy = S.vy, vz = S.vz, lag = api.dur ? 0 : .05 * api.k; sm.ox += (-vx * lag - sm.ox) * k; sm.oy += (-vy * lag - sm.oy) * k; sm.oz += (-vz * lag - sm.oz) * k; sm.fov += (want - sm.fov) * kf; const w = dist * sm.fov * 2.2e-4, tt = clock2 += dt; o.x = sp.x; o.y = sp.y; o.z = sp.z; o.tx = P.x + sm.ox + Math.sin(tt * 1.3) * w; o.ty = P.y + A.hgt * .1 + sm.oy + Math.sin(tt * 1.7 + 1) * w * .7; o.tz = P.z + sm.oz + Math.cos(tt * 1.1) * w; o.ux = 0; o.uy = 1; o.uz = 0; o.fov = sm.fov; o.near = clamp(dist * .08, .5, 12); return o;
  }
  let clock2 = 0;

  const api = {
    on: false, /** paused */ dur: false, bitti: false, /** speed chosen by the viewer */ k: 1, /** automatic slow motion */ agir: true, fark: 0, CAMS,
    get t() { return film ? t - film.a : 0; }, get len() { return film ? film.b - film.a : 0; }, get m() { return film && film.m >= 0 ? film.m - film.a : -1; }, get cam() { return cam; }, set cam(v) { if (!CAMS.some(c => c[0] === v)) return; cam = v; if (film && v === 'oto') { const i = cuts.findIndex(c => t >= c.a && t < c.b); ci = i < 0 ? cuts.length - 1 : i; } fresh(); }, get film() { return film; }, get cuts() { return cuts; }, get simdi() { return film ? now() : ''; }, get pace() { return film ? pace() : 1; },
    rec, start, stop, frame, seek, play, shot, clear,
    /** is there something to show? Returns {icao} or null */
    var(k) { const c = clips[k]; if (c) return c.type === S.type ? c : null; const s = span(k); return s ? { icao: (GEO.near(S.x, S.z) || {}).icao } : null; },
    get stats() { return { n, tn, clips: Object.keys(clips), kb: Math.round((tape.byteLength + ttape.byteLength + Object.values(clips).reduce((q, c) => q + c.d.byteLength, 0)) / 1024) }; }
  };
  BUS.on('td', d => { if (api.on) return; if (clock - tdT > 9 || tdT < 0) { tdT = clock; tdInfo = d ? Object.assign({}, d) : null; delete clips.inis; } due.inis = clock + 31; });
  BUS.on('placed', () => { if (api.on) stop(); if (due.inis) keep('inis'); if (due.kalkis && clock - loT > 8) keep('kalkis'); brk = clock + .02; wait = 0; loT = tdT = crT = -1; due = {}; wasGnd = !!S.gnd; }); BUS.on('newflight', () => { if (api.on) stop(); clear(); });
  return api;
})();
