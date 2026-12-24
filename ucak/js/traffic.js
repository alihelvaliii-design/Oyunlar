// İlay Airlines — living sky: every other aircraft in the air and on the ground, sequencing, TCAS, wake turbulence. Global: TRAFIK.
//
// How it fits together
//  * SIMULATION (tick): needs only core.js + apts.js, runs headless. Each aircraft T is a point with bank, climb and speed limits that follows
//    guidance: a cruise line, an arrival path, a runway, a sightseeing round … Random numbers come from one generator that is seeded per flight.
//  * AIRPORTS: `ctl(icao)` holds the runways in use, the landing sequence and the runway occupancy of an airport within reach. The landing sequence
//    gives everybody a landing time; since all follow the same speed over distance, equal gaps in time stay equal gaps all the way.
//  * GROUND (site): while the player is near, the airport has stands, taxiing and parked aircraft. The layout comes from AIRPORT.survey(); without it
//    (small tests) arrivals leave the list after landing and departures start on the runway.
//  * PICTURE (update): models, lights, contrails, balloons. Reads the list only, so a replay may write its own positions into it.
const TRAFIK = (() => {
  const TAU = Math.PI * 2, KM = 1000, R_IN = 150e3, R_OUT = 190e3, GS = Math.tan(3 * D2R), has = n => { try { return !!n(); } catch (e) { return false; } };
  const flt = () => typeof FLT !== 'undefined' ? FLT : null, dirv = h => [Math.sin(h * D2R), -Math.cos(h * D2R)], hyp = Math.hypot;
  // ------------------------------------------------------------ what the types can do
  // w wake class 0 light .. 4 super · ias climb/cruise below FL100/above · mach cruise · fl cruise levels · fpm climb low down · app approach speed · vr rotate · acc/dec m/s² on the runway · bank limit
  const TIP = {
    b738: { w: 2, ias: [250, 290], mach: .785, fl: [300, 390], fpm: 2700, app: 141, vr: 143, acc: 2.2, dec: 2.2 }, a20n: { w: 2, ias: [250, 290], mach: .78, fl: [300, 390], fpm: 2600, app: 136, vr: 141, acc: 2.2, dec: 2.2 },
    b77w: { w: 3, ias: [250, 305], mach: .84, fl: [300, 390], fpm: 2300, app: 148, vr: 160, acc: 1.9, dec: 2 }, a359: { w: 3, ias: [250, 300], mach: .85, fl: [350, 410], fpm: 2400, app: 141, vr: 150, acc: 1.95, dec: 2 },
    b748: { w: 3, ias: [255, 310], mach: .85, fl: [300, 380], fpm: 2100, app: 152, vr: 163, acc: 1.85, dec: 2 }, a388: { w: 4, ias: [250, 305], mach: .85, fl: [330, 390], fpm: 2000, app: 139, vr: 152, acc: 1.75, dec: 1.9 },
    at76: { w: 1, ias: [180, 210], mach: .44, fl: [150, 210], fpm: 1500, app: 113, vr: 107, acc: 1.9, dec: 2.1, prop: 1 }, glf6: { w: 1, ias: [250, 300], mach: .87, fl: [410, 450], fpm: 3600, app: 124, vr: 126, acc: 2.7, dec: 2.3 },
    c172: { w: 0, ias: [92, 100], mach: .2, fl: [25, 45], fpm: 600, app: 62, vr: 55, acc: 1.5, dec: 1.6, prop: 1, bank: 22 }, f16: { w: 1, ias: [420, 480], mach: .93, fl: [240, 340], fpm: 12000, app: 145, vr: 145, acc: 4, dec: 2.6, bank: 55 },
    heli: { w: 0, ias: [110, 110], mach: .2, fl: [10, 25], fpm: 900, app: 60, vr: 0, acc: 1, dec: 1, bank: 20 }, amfi: { w: 1, ias: [125, 135], mach: .25, fl: [10, 30], fpm: 1100, app: 88, vr: 80, acc: 1, dec: 1, prop: 1, bank: 28 }, balon: { w: 0, ias: [0, 0], mach: 0, fl: [0, 0], fpm: 400, app: 0, vr: 0, acc: 0, dec: 0 }
  };
  const BOY = { heli: [12, 11, 1.7], amfi: [19.8, 28.6, 2.2], balon: [25, 25, 17] };      // length, span, height of the reference point for the kinds that are not in AC
  const dim = t => { const a = AC[t], k = typeof CRAFTS !== 'undefined' && CRAFTS.KINDS && CRAFTS.KINDS[t]; return a ? [a.len, a.span, a.yG] : k && k.len ? [k.len, k.span || k.len, k.yG === undefined ? 1.7 : k.yG] : BOY[t] || BOY.heli; };
  // invented carriers: code, spoken name
  const FIRMA = { ilay: ['IL', 'İlay'], x1: ['KYZ', 'Kuzey Yıldızı'], x2: ['MMJ', 'Marmara Jet'], x3: ['BZK', 'Bozkır'], x4: ['PYZ', 'Poyraz'], x5: ['NVK', 'Nordvik'], x6: ['SLV', 'Solvanta'], x7: ['QRM', 'Karima'], x8: ['TSL', 'Tierrasol'], k1: ['KVN', 'Kervan Kargo'], k2: ['HLK', 'Halkon Kargo'] };          // the same names as on the fuselages in planes.js
  const SAYI = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], oku = n => String(n).split('').map(d => SAYI[+d] || d).join(' ');
  const HARF = { A: 'Alfa', B: 'Bravo', C: 'Çarli', D: 'Delta', E: 'Eko', F: 'Fokstrot', G: 'Golf', H: 'Hotel', K: 'Kilo', L: 'Lima', M: 'Mayk', N: 'November', P: 'Papa', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Üniform', V: 'Viktor', Y: 'Yanki', Z: 'Zulu' };
  // towns that are not in the game but where aircraft come from: code: [name, lat, lon, weight, size class of the traffic (1 regional, 2 medium, 3 long haul)]
  const YER = {
    ADA: ['Adana', 37, 35.4, 5, 1], ERZ: ['Erzurum', 39.95, 41.17, 3, 1], DIY: ['Diyarbakır', 37.9, 40.2, 4, 1], SZF: ['Samsun', 41.3, 36.5, 3, 1], ASR: ['Kayseri', 38.77, 35.5, 3, 1], KYA: ['Konya', 37.98, 32.56, 2, 1], MLX: ['Malatya', 38.43, 38.1, 2, 1], ECN: ['Ercan', 35.15, 33.5, 4, 1],
    ATH: ['Atina', 37.94, 23.94, 4, 2], SKG: ['Selanik', 40.52, 22.97, 2, 2], SOF: ['Sofya', 42.7, 23.4, 3, 2], OTP: ['Bükreş', 44.57, 26.1, 3, 2], TBS: ['Tiflis', 41.67, 44.95, 4, 2], EVN: ['Erivan', 40.15, 44.4, 2, 2], GYD: ['Bakü', 40.47, 50.05, 4, 2], IKA: ['Tahran', 35.41, 51.15, 4, 2], BEY: ['Beyrut', 33.82, 35.49, 3, 2], CAI: ['Kahire', 30.12, 31.41, 4, 2], LCA: ['Larnaka', 34.88, 33.62, 3, 2], AMM: ['Amman', 31.72, 35.99, 3, 2], EBL: ['Erbil', 36.24, 43.96, 3, 2], BGW: ['Bağdat', 33.26, 44.23, 3, 2],
    DXB: ['Dubai', 25.25, 55.36, 6, 3], DOH: ['Doha', 25.27, 51.6, 5, 3], RUH: ['Riyad', 24.96, 46.7, 4, 3], VIE: ['Viyana', 48.11, 16.57, 4, 2], FRA: ['Frankfurt', 50.03, 8.57, 6, 3], MUC: ['Münih', 48.35, 11.79, 4, 2], CDG: ['Paris', 49, 2.55, 5, 3], LHR: ['Londra', 51.47, -.45, 6, 3], AMS: ['Amsterdam', 52.31, 4.76, 5, 3], WAW: ['Varşova', 52.17, 20.97, 3, 2], ALA: ['Almatı', 43.35, 77.04, 3, 3], DEL: ['Delhi', 28.57, 77.1, 4, 3], BKK: ['Bangkok', 13.68, 100.75, 3, 3], SIN: ['Singapur', 1.36, 103.99, 3, 3], NBO: ['Nairobi', -1.32, 36.93, 2, 3]
  };
  // movements per hour in each direction by day, share of wide bodies, share of turboprops
  const AKIS = { LTFM: [40, .32, .02], LTFJ: [26, .06, .03], LTAI: [24, .1, .04], LTAC: [14, .1, .12], LTBJ: [13, .05, .1], LTBS: [8, .05, .08], LTFE: [8, .04, .12], LTCG: [6, .03, .15], LTAJ: [4, 0, .2], LTFO: [3.5, 0, .25], LTCI: [3, 0, .15], LTAZ: [3, 0, .3] };
  const yerXZ = {}, yer = k => yerXZ[k] || (yerXZ[k] = APTS[k] ? [APTS[k].x, APTS[k].z] : YER[k] ? GEO.xz(YER[k][1], YER[k][2]) : null), sehir = k => APTS[k] ? APTS[k].sehir : YER[k] ? YER[k][0] : '';

  // ------------------------------------------------------------ state
  const list = []; let R = rng(1), now = 0, nid = 1, seenW = null, booted = false, px = 0, pz = 0, cs = {}, acc1 = 0, acc2 = 0, acc3 = 0, tEn = 0, tVfr = 0, tFig = 0, tAmf = 0, tRad = 0, seedN = 0, ev = null, lastAmb = 0, vfrN = 0;
  const pick = l => l[(R() * l.length) | 0], rr = (a, b) => a + (b - a) * R(), air = {};
  const usedNo = new Set();
  function kimlik(T) {
    let kod, ad, n; if (T.kind === 'balon') { T.no = T.cs = 'Balon ' + T.id; T.firma = 'Balon turu'; return; }
    if (T.type === 'c172' || T.type === 'heli' || T.type === 'glf6' && !T.liv0) { const h = 'ABCDEFGHKLMNPRSTUVYZ', a = [h[(R() * 20) | 0], h[(R() * 20) | 0], h[(R() * 20) | 0]]; T.no = 'TC-' + a.join(''); T.cs = a.map(c => HARF[c]).join(' '); T.firma = T.type === 'c172' ? 'Uçuş okulu' : T.type === 'heli' ? 'Gezi helikopteri' : 'Özel uçak'; T.reg = T.no; return; }
    if (T.kind === 'amfi') { ad = 'Yangın'; kod = 'YANGIN'; n = 10 + ((R() * 80) | 0); T.firma = 'Orman yangın uçağı'; } else if (T.kind === 'jet') { ad = 'Şahin'; kod = 'ŞAHİN'; n = T.lead ? T.lead.num + 1 : 10 + ((R() * 8) | 0) * 10 + 1; T.firma = 'Hava Kuvvetleri'; }
    else { const f = FIRMA[T.liv] || FIRMA.x1; kod = f[0]; ad = f[1]; T.firma = T.liv === 'ilay' ? 'İlay Airlines' : (typeof PLANES !== 'undefined' && ((PLANES.LIV || PLANES.liveries || {})[T.liv] || {}).name) || f[1]; do n = 100 + ((R() * 890) | 0); while (usedNo.has(kod + n)); usedNo.add(kod + n); }
    T.num = n; T.no = kod + ' ' + n; T.cs = ad + ' ' + oku(n);
  }
  const LIVX = () => { const l = typeof PLANES !== 'undefined' && (PLANES.LIV || PLANES.liveries); return l ? Object.keys(l) : ['x1', 'x2', 'x3']; };
  function livery(type, pax) { const L = LIVX(), x = L.filter(k => /^x/.test(k)), k = L.filter(q => /^k/.test(q)); if (type === 'f16' || type === 'amfi' || type === 'heli' || type === 'c172' || type === 'balon' || type === 'glf6') return ''; if ((type === 'b748' || type === 'b77w') && k.length && !pax && R() < (type === 'b748' ? .6 : .12)) return pick(k); if (type !== 'a388' && R() < .1) return 'ilay'; return pick(x.length ? x : ['x1']); }
  let sqN = 2000;
  function make(type, o) {
    const d = dim(type), T = Object.assign({ id: nid++, cs: '', no: '', firma: '', kind: 'ucak', type, liv: '', x: 0, y: 0, z: 0, hdg: 0, trk: 0, pit: 0, rol: 0, gs: 0, vs: 0, alt: 0, from: '', to: '', ph: 'seyir', rwy: '', sq: 0, d: 0, brg: 0, gearPos: 0, flapPos: 0, spoil: 0, n1: 60, rev: 0, lt: { nav: 1, beacon: 1, strobe: 1, land: 0, taxi: 0, logo: 1, cabin: 1 },
      m: 'crz', p: TIP[type] || TIP.b738, len: d[0], span: d[1], yG: d[2], v: 0, tas: 0, ias: 0, gnd: false, tk: 1, wx: 0, wz: 0, tA: 0, tT: 0, flo: 0, cap: null, sep: 0, off: 0, crz: 35000, dest: null, born: now, con: 0, near: false }, o);
    if (T.liv === '' && !['heli', 'c172', 'amfi', 'balon', 'f16', 'glf6'].includes(type)) T.liv = livery(type); if (!T.cs) kimlik(T); sqN = (sqN + 7) % 7777; T.sq = T.kind === 'balon' ? 0 : ['c172', 'heli'].includes(type) ? 7000 : 1000 + sqN; for (const c of String(T.sq)) if (c > '7') { T.sq = parseInt(String(T.sq).replace(/[89]/g, '5'), 10); break; }
    if (!T.reg) T.reg = 'TC-' + 'KYBMZRSU'[T.id % 8] + 'AEHLNTV'[T.id % 7] + 'BCDKTGFSM'[(T.id * 3) % 9]; air1(T); T.alt = T.y / FT; list.push(T); return T;
  }
  function drop(T) { const i = list.indexOf(T); if (i >= 0) list.splice(i, 1); T.dead = 1; if (T.mo) { give(T.mo); T.mo = null; } for (const k in cs) { const c = cs[k]; for (const q in c.seq) c.seq[q] = c.seq[q].filter(o => o !== T); for (const q in c.st) if (c.st[q].by === T) c.st[q].by = null; if (c.site) freeStand(c.site, T); } if (T.lead || T.wing) { if (T.lead) T.lead.wing = null; } if (api.watch === T.id) api.watch = null; }

  // ------------------------------------------------------------ air data and terrain
  /** density and wind at the aircraft, refreshed now and then */
  function air1(T) { WX.at(T.y, air); T.tk = Math.sqrt(1.225 / air.rho); T.snd = air.a; T.wx = air.wx; T.wz = air.wz; T.oat = air.T - 273.15; T.tA = 3 + (T.id % 5) * .3; }
  const tasOf = (T, ias) => Math.min(ias * KT * T.tk, T.p.mach * T.snd);
  // highest ground per 4 km cell, filled when first asked
  const CE = 4000; let hg = null, hw = 0, hh = 0, hx = 0, hz = 0;
  function hcell(i, j) { if (!hg) { const d = GEO.dem; if (!d) return 0; hx = d.x0; hz = d.z0; hw = Math.ceil(d.w * d.mpp / CE); hh = Math.ceil(d.h * d.mpp / CE); hg = new Float32Array(hw * hh).fill(-1); } i = i < 0 ? 0 : i >= hw ? hw - 1 : i; j = j < 0 ? 0 : j >= hh ? hh - 1 : j; const k = j * hw + i; if (hg[k] >= 0) return hg[k]; const d = GEO.dem, u0 = Math.floor(i * CE / d.mpp), v0 = Math.floor(j * CE / d.mpp), n = Math.ceil(CE / d.mpp); let m = 0; for (let v = v0; v <= v0 + n && v < d.h; v++) for (let u = u0; u <= u0 + n && u < d.w; u++) { const h = d.d[v * d.w + u]; if (h > m) m = h; } return hg[k] = m; }
  /** highest ground within one cell around a point (about 4–6 km), metres */
  function hmax(x, z) { hcell(0, 0); if (!hg) return 0; const i = Math.floor((x - hx) / CE), j = Math.floor((z - hz) / CE); let m = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const h = hcell(i + a, j + b); if (h > m) m = h; } return m; }
  /** same with a radius of about 2–4 km: the four nearest cells */
  function hnear(x, z) { hcell(0, 0); if (!hg) return 0; const u = (x - hx) / CE - .5, v = (z - hz) / CE - .5, i = Math.floor(u), j = Math.floor(v); return Math.max(hcell(i, j), hcell(i + 1, j), hcell(i, j + 1), hcell(i + 1, j + 1)); }
  /** lowest safe height for ordinary flights, metres */
  const msa = (x, z) => { const h = hmax(x, z); return h + (h > 1500 ? 450 : 320); };

  // ------------------------------------------------------------ airports within reach
  /** runway end: P(d, l) = point d metres before the threshold, l metres right of the landing course */
  function endOf(a, r) { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, h = wrap360(Math.atan2(ux, -uz) * R2D), el = GEO.plane(a, r.x, r.z), E = { r, id: r.id, a, ux, uz, h, el, len: r.len, w: r.w, key: [r.id, r.opp].sort().join('/'), P: (d, l) => [r.x - ux * d - uz * l, r.z - uz * d + ux * l], st: (x, z) => { const dx = x - r.x, dz = z - r.z; return [-(dx * ux + dz * uz), -dx * uz + dz * ux]; } }; E.yAt = s => GEO.plane(a, r.x + ux * s, r.z + uz * s); return E; }
  /** where an arrival can join the final: side s, distance in metres, or null when hills are in the way */
  function joinOf(E) {
    if (E.join) return E.join; const o = E.join = {}; E.slope = 1; for (const s of [-1, 1]) for (let d = 9; d <= 20; d += .5) {
      const D = d * NM, y = E.el + (D + 300) * GS; let ok = true; for (let q = 2.5 * NM; q < D && ok; q += 1500) { const p = E.P(q, 0); if (GEO.h(p[0], p[1]) + 60 + q * .012 > E.el + (q + 300) * GS) ok = false; } if (!ok) break;
      for (const [q, l] of [[D, 0], [D + 1 * NM, 0], [D + 1.5 * NM, s * 2 * NM], [D + 1.5 * NM, s * 4 * NM], [D + 1.5 * NM, s * 5.5 * NM]]) { const p = E.P(q, l); if (hnear(p[0], p[1]) + 230 > y) ok = false; } if (ok) { o[s] = D; break; }
    } if (!o[1] && !o[-1]) for (let d = 14; d >= 7; d -= .5) { const D = d * NM, y = E.el + (D + 300) * GS; let ok = true; for (let q = 2.5 * NM; q < D + 4000 && ok; q += 1500) { const p = E.P(q, 0); if (GEO.h(p[0], p[1]) + 60 + Math.min(q, D) * .012 > Math.min(y, E.el + (q + 300) * GS)) ok = false; } if (ok) { o[0] = D; break; } }
    return o;
  }
  const windOn = h => { const o = air; WX.at(200, o); const u = dirv(h); return -(o.wx * u[0] + o.wz * u[1]) / KT; };          // headwind in knots
  const ENDS = {};          // geometry of the runway ends, worked out once
  function ctl(icao) {
    if (cs[icao]) return cs[icao]; const a = APTS[icao]; if (!a) return null; const c = cs[icao] = { icao, a, E: ENDS[icao] || (ENDS[icao] = a.rwys.map(r => endOf(a, r))), seq: {}, st: {}, land: [], dep: [], nA: 0, nD: 0, site: null, cfg: '' };
    for (const e of c.E) { e.up = 0; e.pl = null; c.seq[e.id] = []; c.st[e.key] = c.st[e.key] || { by: null, free: -999, lastTo: -999, lastW: 0 }; } config(c, true); return c;
  }
  const endId = (c, id) => c.E.find(e => e.id === id);
  /** the runway the player lands on or takes off from here, or '' */
  function mine(c) { const F = flt(); if (!F) return ['', '']; const L = (F.divIcao || F.to) === c.icao && !(F.from === c.icao && S.gnd && !['iniş', 'taksi2', 'park', 'bitti'].includes(F.ph)) ? F.rwyTo : '', D = F.from === c.icao && (S.gnd || hyp(S.x - c.a.x, S.z - c.a.z) < 60e3) && !['iniş', 'taksi2', 'park', 'bitti'].includes(F.ph) ? F.rwy : ''; return [L || '', D || '']; }
  /** runways in use: landing and take-off ends, following the wind and the player's plan */
  function config(c, first) {
    const [ml, md] = mine(c), key = ml + '|' + md; if (!first && key === c.cfg && now < c.cfgT) return; c.cfg = key; c.cfgT = now + 240; const M = endId(c, ml || md); let ok = c.E.filter(e => { const j = joinOf(e); return j[1] || j[-1] || j[0]; }); if (!ok.length) ok = c.E;
    const main = M || ok.filter(e => e.r.len > 2300).concat(ok).sort((p, q) => (windOn(q.h) > -5 ? 0 : -1) * 100 + windOn(q.h) - (windOn(p.h) > -5 ? 0 : -1) * 100 - windOn(p.h))[0], par = c.E.filter(e => Math.abs(wrap180(e.h - main.h)) < 25 && (e === main || ok.includes(e))); c.h = main.h;
    // apart from the player's runway: one parallel for landings, the widest spaced, the others for departures
    const lat = e => e.st(main.r.x, main.r.z)[1]; c.land = []; c.dep = []; const L = endId(c, ml), D = endId(c, md); if (par.length === 1) { c.land = ok.includes(main) || L ? [main] : []; c.dep = [main]; }
    else { const o = par.filter(e => e !== L && e !== D).sort((p, q) => Math.abs(lat(q)) - Math.abs(lat(p))); c.land = L ? [L] : []; c.dep = D ? [D] : []; for (const e of o) { if (c.land.length < Math.min(2, par.length - 1) && ok.includes(e) && !c.land.some(q => Math.abs(q.st(e.r.x, e.r.z)[1]) < 900 && par.length > 3)) c.land.push(e); else c.dep.push(e); } if (!c.dep.length) c.dep = [c.land[c.land.length - 1]]; if (!c.land.length) c.land = [c.dep[0]]; }
    // joining heights: whoever lands on the second runway joins further out and at least 1000 ft above everybody who joins for the first one
    let top = 0; c.land.forEach((e, i) => { const j = joinOf(e), l = [1, -1, 0].map(s => j[s]).filter(Boolean), lo = l.length ? Math.min(...l) : 10 * NM, hi = l.length ? Math.max(...l) : 10 * NM; e.up = i ? clamp(top + 3.3 * NM - lo + (c.land[0].el - e.el) / GS, 3.3 * NM, 9 * NM) : 0; top = hi + e.up; e.low = lo; });
  }

  // ------------------------------------------------------------ arrival path
  /** fillets: a polyline with arcs of radius r at the corners */
  function fillet(P, r) {
    const o = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const p = o[o.length - 1], q = P[i], n = P[i + 1], a = hyp(q[0] - p[0], q[1] - p[1]), b = hyp(n[0] - q[0], n[1] - q[1]); if (a < 50 || b < 50) continue; const u = [(q[0] - p[0]) / a, (q[1] - p[1]) / a], v = [(n[0] - q[0]) / b, (n[1] - q[1]) / b], c = clamp(u[0] * v[0] + u[1] * v[1], -1, 1), th = Math.acos(c); if (th < .05) { o.push(q); continue; } const t = Math.min(r * Math.tan(th / 2), a * .9, b * .48), A = [q[0] - u[0] * t, q[1] - u[1] * t], B = [q[0] + v[0] * t, q[1] + v[1] * t], m = Math.max(2, Math.ceil(th / .16)); for (let k = 0; k <= m; k++) { const f = k / m, w = 1 - f; o.push([w * w * A[0] + 2 * w * f * q[0] + f * f * B[0], w * w * A[1] + 2 * w * f * q[1] + f * f * B[1]]); } }
    o.push(P[P.length - 1]); return o;
  }
  /** path to the threshold of E from a point; T.P = points, T.G = metres to go at each point */
  function route(T, E, x, z, o = {}) {
    const j = joinOf(E), b = wrap180(GEO.brg(E.r.x, E.r.z, x, z) - E.h - 180), [d0, l0] = E.st(x, z); let s = Math.abs(l0) < 1500 && Math.abs(b) < 60 ? 0 : Math.sign(l0) || 1; const jj = q => j[q] || 0; if (s && !jj(s) && jj(-s)) s = -s; if (!s && !jj(0)) s = jj(1) ? 1 : -1; const D = (jj(s) || jj(1) || jj(-1) || 10 * NM) + (E.up || 0), W = 5.5 * NM, pts = [[x, z]];
    const strt = Math.abs(b) < 42 && d0 > D + 4 * NM && jj(0 || Math.sign(l0) || 1); if (!strt) { if (Math.sign(l0) !== s || Math.abs(l0) < W * .5 && d0 < D) { if (d0 < D * .6) pts.push(E.P(Math.min(-E.len - 5 * NM, d0 - 2 * NM), s * W * .75)); } if (d0 < D - 4 * NM) pts.push(E.P(Math.max(-1 * NM, d0 + 2 * NM), s * W)); pts.push(E.P(D + 1.5 * NM, s * W)); pts.push(E.P(D + 1.5 * NM, 0)); } else pts.push(E.P(D + 3 * NM, 0));
    pts.push(E.P(0, 0)); const P = fillet(pts, 3600), G = new Array(P.length); G[P.length - 1] = 0; for (let i = P.length - 2; i >= 0; i--) G[i] = G[i + 1] + hyp(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); T.P = P; T.G = G; T.i = 0; T.E = E; T.join = D; T.side = s; T.rwy = E.id; T.go = G[0]; return G[0];
  }
  /** speed over distance to go (knots IAS), the same rule for everybody, so gaps in time stay */
  const HZ = [[0, 0], [3.4, 0], [5, 160], [8, 172], [11, 185], [15, 210], [22, 230], [32, 250], [42, 285], [200, 300]];
  function vArr(T, d) { const p = T.p, q = d / NM; let v = p.app; if (q > 3.4) { let i = 1; while (i < HZ.length - 1 && HZ[i][0] < q) i++; const a = HZ[i - 1], b = HZ[i], lo = Math.max(a[1], p.app); v = lerp(lo, Math.max(b[1], p.app), clamp((q - a[0]) / (b[0] - a[0]), 0, 1)); } return Math.min(v, p.app + 34 + q * (p.prop ? 4 : 9), p.ias[d > 38 * NM ? 1 : 0]); }
  const altArr = (T, d) => { const J = T.join; return T.E.el + (d <= J ? (d + 300) * GS : (J + 300) * GS + Math.max(0, d - J - 1.2 * NM) * .0505); };          // metres
  /** seconds to the threshold from distance d */
  function eta(T, d = T.go) { let t = 0, q = d; const k0 = T.tk; while (q > 1) { const h = q > 20 * NM ? 3 * NM : NM, m = Math.max(0, q - h / 2), y = Math.min(altArr(T, m), T.crz * FT), kt = 1 + y * 5.2e-5; t += Math.min(h, q) / Math.min(vArr(T, m) * KT * kt, T.p.mach * 300); q -= h; } T.tk = k0; return t; }

  // ------------------------------------------------------------ moving one aircraft
  const climbOf = T => T.p.fpm * FT / 60 * clamp(1.05 - T.alt / ((T.p.fl[1] + 60) * 100), .14, 1);
  /** one step of free flight towards a track (grid degrees), a height (m) and a speed (kt IAS); ff = planned vertical speed on a slope (m/s) */
  function fly(T, dt, trk, y, ias, ff = 0, dn = 0) {
    if ((T.tA -= dt) < 0) air1(T); if (T.cap) { if (now > T.cap.t) T.cap = null; else { const q = clamp(y, T.cap.lo, T.cap.hi); if (q !== y) { y = q; ff = 0; } } }
    if (T.offT > now) trk += T.off; T.tas = approach(T.tas, tasOf(T, ias), (T.tas < tasOf(T, ias) ? .6 : .75) * dt * (T.kind === 'jet' ? 4 : 1)); const V0 = Math.max(12, T.tas), w = clamp(wrap180(trk - T.trk) / 7, -3.2, 3.2) * D2R, B = T.p.bank || 26, bank = clamp(Math.atan(w * V0 / G0) * R2D, -B, B); T.rol = approach(T.rol, bank, (T.p.w ? 5 : 9) * dt); T.trk = wrap360(T.trk + G0 * Math.tan(T.rol * D2R) / V0 * R2D * dt);
    const s = Math.sin(T.trk * D2R), c = -Math.cos(T.trk * D2R), al = T.wx * s + T.wz * c, cr = -T.wx * c + T.wz * s; T.v = Math.max(8, T.tas + al); T.crab = Math.asin(clamp(cr / V0, -.5, .5)) * R2D; const up = climbOf(T) * (T.exp ? 1.35 : 1), D = dn || Math.min(17, T.p.fpm * FT / 60 * 1.05), vt = clamp(ff + (y - T.y) / Math.max(7, dt * 2), -D, up); T.vy = approach(T.vy || 0, vt, (T.exp ? 2.4 : 1.1) * dt); T.x += s * T.v * dt; T.z += c * T.v * dt; T.y += T.vy * dt;
  }
  /** fields that others read */
  function show(T) {
    T.alt = T.y / FT; T.gs = T.v / KT; T.vs = T.gnd ? 0 : (T.vy || 0) / FT * 60; T.ias = T.gnd ? T.gs / T.tk : T.tas / KT / T.tk; if (!T.gnd && T.kind !== 'balon') { T.hdg = wrap360(T.trk - (T.crab || 0)); const g = Math.atan2(T.vy || 0, Math.max(20, T.v)) * R2D, q = 1.78 * T.p.app / Math.max(40, T.ias), a = T.kind === 'heli' ? -3 : clamp(q * q * 2.5 - T.flapPos * 3.4, .8, 8); T.pit += (g + a - T.pit) * .25; }
    const dx = T.x - S.x, dz = T.z - S.z; T.d = Math.sqrt(dx * dx + dz * dz); T.brg = wrap360(Math.atan2(dx, -dz) * R2D);
  }
  const say = (T, k, o) => { if (T.d > 130e3 && k !== 'pas') return; const F = flt(); if (!F) return; BUS.emit('trradio', Object.assign({ t: T, k, icao: T.c ? T.c.icao : '', rwy: T.rwy, alt: Math.round(T.alt / 100) * 100, hdg: Math.round(T.trk), kt: Math.round(T.ias / 5) * 5 }, o)); };
  function phase(T, p) { if (T.ph !== p) T.ph = p; }

  // ------------------------------------------------------------ the landing sequence
  const GAP = [[95, 90, 85, 80, 80], [105, 95, 88, 85, 85], [125, 108, 95, 90, 90], [165, 135, 120, 100, 98], [190, 160, 145, 120, 110]];          // seconds behind (leader's class → follower's class)
  const gap = (a, b) => GAP[a.p.w][b.p.w] * (WX.vis < 3000 ? 1.25 : 1);
  const pW = () => (TIP[S.type] || TIP.b738).w, PT = { p: TIP.b738 };
  /** the player as an arrival at this runway end: {d metres to go, eta (now-based), w} or null */
  function player(c, E) {
    const F = flt(); if (!F || S.gnd || S.crash) return null; if ((F.divIcao || F.to) !== c.icao || F.rwyTo !== E.id || F.goAround || F.ph === 'kalkış' || F.ph === 'tırmanış' && F.from === F.to && F.mode !== 'inis') return null; const [d, l] = E.st(S.x, S.z), D0 = hyp(S.x - E.r.x, S.z - E.r.z); if (D0 > 75 * NM || d < -200) return null;
    let D = D0; if (!(d > 0 && Math.abs(l) < d * .35)) D = Math.max(D0, typeof F.dtg === 'number' && F.dtg > 0 ? F.dtg * NM : D0 * 1.25); PT.p = TIP[S.type] || TIP.b738; const v0 = Math.max(60, S.gs) * KT; let t = 0, q = D; while (q > 1) { const h = Math.min(q, 2 * NM), k = clamp(1 - (D - q) / (12 * NM), 0, 1), m = Math.max(0, q - h / 2), vv = Math.min(vArr(PT, m), 300) * KT * (1 + Math.min(altArr({ E, join: 10 * NM }, m), 11000) * 5.2e-5); t += h / lerp(vv, v0, k * .8); q -= h; }
    return { d: D, eta: now + t, w: PT.p.w, l: Math.abs(l), al: d };
  }
  /** is the player standing at the holding point of this strip and next in line, or already on it? 0 no, 1 waiting, 2 on the runway */
  function pWait(c, E) { const F = flt(); if (!S.gnd || S.crash || !F) return 0; const [d, l] = E.st(S.x, S.z); if (d > 250 || d < -E.len - 150) return 0; if (Math.abs(l) < E.w / 2 + 22) return 2; const D = F.from === c.icao && F.rwy && endId(c, F.rwy); return D && D.key === E.key && (F.ph === 'bekleme' || F.ph === 'taksi' && S.gs < 12) && Math.abs(l) < 190 && Math.abs(D.st(S.x, S.z)[0]) < 700 ? 1 : 0; }
  function sequence(c) {
    for (const E of c.E) {
      const q = c.seq[E.id], P = player(c, E); E.pl = P; if (!q.length) continue; const W = pWait(c, E); for (const T of q) T.eta = now + eta(T) / (T.kv || 1) * .5 + eta(T) * .5 + (T.orb ? T.orb.left / 2.6 : 0); q.sort((a, b) => a.eta - b.eta);
      let last = -1e9, lt = null, done = !P, wn = W === 1 ? 0 : 1, hold = 0; const land = (T, m) => { T.sta = Math.max(T.eta, last + (lt ? (lt === P ? GAP[P.w][T.p.w] + 12 : gap(lt, T)) : 0), m); T.lag = T.sta - T.eta; last = T.sta; lt = T; };
      for (const T of q) {
        if (!done) { const need = GAP[T.p.w][P.w] + (T.go > 9 * NM ? 25 : -14), first = Math.max(T.eta, last + (lt ? gap(lt, T) : 0)); if (first + need > P.eta) { done = true; last = P.eta; lt = P; } }
        let m = 0; if (!wn && T.eta - now > 110) { wn = 1; m = Math.max(last, now) + 190; if (c.wT === undefined || now - c.wT > 420) { c.wT = now; } if (now - c.wT > 260) m = 0; } land(T, m); T.beh = lt !== T && lt === P; T.afterP = done && !!P;
        // losing time: a little by speed, a lot by one turn in the hold, too late for both = break off
        const x = T.lag, left = Math.max(30, T.eta - now); T.kv = clamp(1 - x / left, T.go > 7 * NM ? .82 : .92, 1); if (T.orb || T.gnd) continue;
        if (x > 75 && T.go > T.join + 5 * NM && T.go < 60 * NM && now > (T.orbT || 0)) { const side = T.P && T.i < T.P.length - 1 ? T.side || 1 : 1; T.orb = { left: 360, dir: Math.abs(E.st(T.x, T.z)[1]) < 1500 ? side : Math.sign(wrap180(GEO.brg(E.r.x, E.r.z, T.x, T.z) - T.trk)) || 1 }; T.orbT = now + 60; say(T, 'don', { neden: 'bekleme' }); }
        else if (T.afterP && P.d < 14 * NM && T.go < T.join + 4 * NM && T.go > 1500 && (T.go < P.d ? (T.slow ? P.d - T.go < 1900 : T.eta > P.eta - 62) && P.d < 7 * NM : T.eta - P.eta < 48)) goAround(T, 'sıra');
      }
    }
  }

  // ------------------------------------------------------------ runway occupancy
  const strip = (c, E) => c.st[E.key];
  function onStrip(c, E, T) { strip(c, E).by = T; } function offStrip(c, E, T) { const s = strip(c, E); if (s.by === T) { s.by = null; s.free = now; } }
  /** seconds until the next landing on this strip (either end, the player included) */
  function nextLdg(c, E, not) { let m = 1e9; for (const e of c.E) if (e.key === E.key) { for (const T of c.seq[e.id]) if (T !== not) m = Math.min(m, T.go / Math.max(55, T.v)); if (e.pl) m = Math.min(m, e.pl.eta - now); } return m; }
  function mayGo(c, E, T) { const s = strip(c, E); if (s.by && s.by !== T) return false; const F = flt(); if (now - s.lastTo < (T && s.lastW > T.p.w ? 115 : 72)) return false; if (now - (c.lastTo || 0) < 62) return false; if (S.gnd) c.pUp = 0; else if (F && F.from === c.icao && !c.pUp && ['kalkış', 'tırmanış'].includes(F.ph)) c.pUp = c.lastTo = now; const W = pWait(c, E); if (W === 2 || W === 1 && T && T.behP) return false; if (F && F.ph === 'kalkış' && F.from === c.icao && !S.gnd && hyp(S.x - c.a.x, S.z - c.a.z) < 9000 && endId(c, F.rwy) && endId(c, F.rwy).key === E.key) return false; if (nextLdg(c, E, T) <= (E.pl ? 125 : 72) + (T && T.path ? Math.max(0, T.path.len - T.hS) / 6.5 : 12)) return false; c.lastTo = now; return true; }

  // ------------------------------------------------------------ flight phases
  /** nearest heading to `want` that stays clear of the hills while climbing */
  function safeHdg(T, want) {
    const grad = clamp(climbOf(T) / Math.max(60, T.v), .02, .2) * .85; let best = want, bm = -1e9; const seen = T.flo; for (const k of [0, 20, -20, 40, -40, 60, -60, 85, -85, 110, -110, 140, -140, 180]) { const h = want + k, u = dirv(h); let m = 1e9; for (let s = 3000; s < 46000; s += 4500) { const g = msa(T.x + u[0] * s, T.z + u[1] * s) - 60, y = Math.min(T.y + s * grad, T.crz * FT); m = Math.min(m, y - g); } if (m > 0) return wrap360(h); m -= Math.abs(k) * 1.5; if (m > bm) { bm = m; best = h; } } return wrap360(best);
  }
  function enrFL(T, x, z) { const m = GEO.mag(T.x, T.z, GEO.brg(T.x, T.z, x, z)), odd = m < 180, D = hyp(T.x - x, T.z - z) / NM; let hi = T.p.fl[1], lo = T.p.fl[0]; if (D < 260) { hi = Math.min(hi, 100 + D * 1.05); lo = Math.min(lo, hi - 40); } const l = []; for (let f = Math.max(70, Math.ceil(lo / 10) * 10); f <= hi + 5; f += 10) if (f <= 410 ? (f / 10 % 2 === 1) === odd : f % 40 === (odd ? 10 : 30)) l.push(f); return (l.length ? pick(l) : odd ? 110 : 120) * 100; }
  /** the aircraft on a straight way to its destination */
  function toDest(T) { const p = yer(T.to) || [T.x + dirv(T.trk)[0] * 3e5, T.z + dirv(T.trk)[1] * 3e5]; T.dx = p[0]; T.dz = p[1]; }
  function startArr(T, c, id) {
    config(c); const [ml] = mine(c); let L = c.land; if (!L.length) return false; let E = id && endId(c, id); if (!E) { if (L.length > 1 && L.some(e => e.id === ml)) { const o = L.filter(e => e.id !== ml); E = R() < .38 && c.seq[ml].length < 3 ? endId(c, ml) : pick(o); } else E = L.length > 1 ? L.slice().sort((p, q) => c.seq[p.id].length - c.seq[q.id].length + (Math.sign(p.st(T.x, T.z)[1] - q.st(T.x, T.z)[1])) * .1)[0] : L[0]; }
    unseq(T); T.c = c; T.to = c.icao; route(T, E, T.x, T.z); T.m = 'arr'; T.orb = null; T.kv = 1; T.est = 0; c.seq[E.id].push(T); T.eta = T.sta = now + eta(T); return true;
  }
  function unseq(T) { if (T.c) for (const k in T.c.seq) { const l = T.c.seq[k], i = l.indexOf(T); if (i >= 0) l.splice(i, 1); } }
  function goAround(T, neden) { if (T.m === 'ga' || T.gnd) return; unseq(T); offStrip(T.c, T.E, T); T.m = 'ga'; T.t0 = now; T.neden = neden; phase(T, 'pas'); T.crz = Math.max(T.p.prop ? 60 : 60, Math.ceil((msa(T.x, T.z) / FT + 500) / 1000) * 10) * 100; T.gaN = (T.gaN || 0) + 1; T.gaAt = 0; T.orb = null; T.kv = 1; T.exp = 1; { const p = T.E.st(S.x, S.z); T.yan = S.gnd && Math.abs(p[1]) < 900 && p[0] < T.go + 300 && p[0] > -T.E.len - 1500 ? -Math.sign(p[1] || 1) * (Math.abs(p[1]) < 60 ? 16 : 11) : 0; } BUS.emit('trpas', { t: T, neden }); say(T, 'pas', { neden }); }

  const M = {
    crz(T, dt) {
      if ((T.tT -= dt) < 0) { T.tT = 6; T.h1 = GEO.brg(T.x, T.z, T.dx, T.dz); const c = APTS[T.to] && cs[T.to]; if (c) { const D = hyp(T.x - c.a.x, T.z - c.a.z); if (D < (T.y / FT - c.a.el / FT) / 300 * NM + 26 * NM && D < 118 * NM) { if (!startArr(T, c)) drop(T); return; } } if (T.y < 6500) T.flo = msa(T.x + Math.sin(T.trk * D2R) * T.v * 40, T.z - Math.cos(T.trk * D2R) * T.v * 40); else T.flo = 0; }
      fly(T, dt, T.h1, Math.max(T.crz * FT, T.flo), T.p.ias[T.alt > 9800 ? 1 : 0]); T.n1 = 82; phase(T, 'seyir'); T.lt.land = 0;
    },
    clb(T, dt) {
      const E = T.E, g = T.y - (T.gy0 || 0); if (!T.free && ((T.tT -= dt) < 0)) { T.tT = 1; const s = E ? -E.st(T.x, T.z)[0] - E.len : 9e9; if (g > 460 && s > 2.2 * NM || s > 7 * NM) { T.free = 1; T.tT = 0; T.h1 = T.h0; say(T, 'don', {}); } }
      if (T.free && (T.tT -= dt) < 0) { T.tT = 5; const w = GEO.brg(T.x, T.z, T.dx, T.dz); T.h1 = T.y < 5600 ? safeHdg(T, w) : w; }
      fly(T, dt, T.free ? T.h1 : T.h0 - (E ? clamp(E.st(T.x, T.z)[1] / 60, -8, 8) : 0), T.crz * FT, g < 450 ? T.p.app + 18 : g < 1200 ? T.p.app + 45 : T.p.ias[T.alt > 9800 ? 1 : 0]);
      T.gearPos = approach(T.gearPos, g > 25 ? 0 : 1, dt / 9); T.flapPos = approach(T.flapPos, g > 500 ? 0 : .35, dt / 25); T.n1 = 91; T.lt.land = T.alt < 10000 ? 1 : 0; T.lt.taxi = T.gearPos > .9 ? 1 : 0; phase(T, g < 460 ? 'kalkış' : 'tırmanış'); if (T.y > T.crz * FT - 60) { T.m = 'crz'; T.tT = 0; }
    },
    arr(T, dt) {
      const E = T.E, P = T.P, G = T.G, c = T.c; let i = T.i, go, l = 0, h1; for (;;) { const a = P[i], b = P[i + 1], L = G[i] - G[i + 1] || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, s = (T.x - a[0]) * ux + (T.z - a[1]) * uz; if (s > L && i < P.length - 2) { i++; continue; } go = G[i + 1] + L - s; l = -(T.x - a[0]) * uz + (T.z - a[1]) * ux; break; } T.i = i; T.go = go; const D = E.st(T.x, T.z), fin = go < T.join + 900 && Math.abs(D[1]) < 1500 && Math.abs(wrap180(T.trk - E.h)) < 40;
      if (T.orb) { const o = T.orb, d0 = T.trk; T.orb = null; fly(T, dt, T.trk + o.dir * 60, o.y || (o.y = Math.max(T.y, msa(T.x, T.z))), Math.min(230, vArr(T, go))); o.left -= Math.abs(wrap180(T.trk - d0)); T.orb = o.left > 0 ? o : null; T.n1 = 55; return; }
      if (fin) { go = T.go = D[0]; h1 = E.h - clamp(Math.atan2(D[1], T.v * (Math.abs(D[1]) < 60 ? 7 : 11)) * R2D, -32, 32); } else { const Ld = Math.max(1100, T.v * 13) + Math.abs(l) * .5; let q = go - Ld, k = i; while (k < P.length - 2 && G[k + 1] > q) k++; const L = G[k] - G[k + 1] || 1, f = clamp((G[k] - q) / L, 0, 1); h1 = GEO.brg(T.x, T.z, lerp(P[k][0], P[k + 1][0], f), lerp(P[k][1], P[k + 1][1], f)); }
      const agl = T.y - T.yG - (T.gy0 || E.el), on = Math.abs(D[1]) < 300 && fin; let y = altArr(T, go), ff = -T.v * (go <= T.join ? GS : go < T.join + 1.2 * NM ? 0 : .0505), dn = 0; if (go > T.join + 800) { if ((T.tT -= dt) < 0) { T.tT = 4; const u = dirv(T.trk), a = T.v * 25; T.flo = go > T.join + 2.2 * NM ? Math.max(msa(T.x, T.z), msa(T.x + u[0] * a, T.z + u[1] * a), msa(T.x + u[0] * a * 2.2, T.z + u[1] * a * 2.2)) : Math.max(hnear(T.x, T.z), hnear(T.x + u[0] * a, T.z + u[1] * a)) + 220; } if (y > T.crz * FT) { y = T.crz * FT; ff = 0; } if (y < T.flo) { y = T.flo; ff = 0; } } else { T.flo = 0; if (T.cap && go < T.join - 1500) T.cap = null; dn = T.v * GS * 1.9; }
      if (!on || agl > 14 || go > 1200) { if (go < 900) y = Math.max(y, T.gy0 + T.yG); fly(T, dt, h1, y + (go <= T.join ? T.yG : 0), vArr(T, go) * (T.kv || 1), ff, dn); }
      else { fly(T, dt, h1, T.y, T.p.app - 4, 0); const w = clamp(-go, 0, E.len - 60); T.vy = (E.yAt(w + 50) - E.yAt(w)) / 50 * T.v - Math.max(.9, agl * .22 + .5); }          // sink rate against the slope of the runway
      T.gy0 = E.yAt(clamp(-go, 0, E.len)); if (go < 5000) T.near1 = 1;
      const q = go / NM; T.flapPos = approach(T.flapPos, q < 5.5 ? 1 : q < 9 ? .5 : q < 14 ? .2 : 0, dt / 22); T.gearPos = approach(T.gearPos, q < 5 ? 1 : 0, dt / 11); T.lt.land = T.alt < 10000 || q < 20 ? 1 : 0; T.lt.taxi = q < 5 ? 1 : 0; T.n1 = go < T.join ? 48 : 38;
      const ph = on && q < 9 ? 'final' : q < 26 ? 'yaklaşma' : T.y > T.crz * FT - 90 ? 'seyir' : 'alçalma'; if (ph !== T.ph) { const p0 = T.ph; T.ph = ph; if (ph === 'final') say(T, 'final', { nm: q }); else if (ph === 'yaklaşma') say(T, 'giris', { nm: q }); else if (ph === 'alçalma' && p0 === 'seyir') say(T, 'alcal', { alt: Math.max(3000, Math.round(T.alt / 2000) * 1000) }); }
      if (go < 3.2 * NM && !T.est) { T.est = 1; if (!on || Math.abs(T.y - y) > 170) return goAround(T, 'yaklaşma'); if (!c.quiet && R() < .013 && !(E.pl && E.pl.d < 25 * NM)) T.gaAt = S.gnd ? rr(1500, 2300) : rr(500, 1800); }
      const st = strip(c, E); if (go < 2600) { const w = pWait(c, E), by = st.by && st.by !== T; if (T.gaAt && go < T.gaAt) return goAround(T, 'rüzgâr'); if (w === 2 && go > 250 || by && go < (st.by.m === 'roll' || st.by.k === 'in' && st.by.m === 'taxi' ? 540 : 1150) && go > 120 || E.pl && E.pl.d < 5 * NM && E.pl.d < go + (T.slow ? 1900 : 4200) && E.pl.eta - now < go / T.v + 40 && go > 400) return goAround(T, w === 2 || by ? 'pist dolu' : 'sıra'); if (go < 900 && !by) st.by = T; }
      if (agl <= .12 && on) { T.gnd = true; T.y = T.gy0 + T.yG; T.m = 'roll'; T.s = -go; T.vy = 0; T.rol = 0; T.td = now; st.by = T; unseq(T); phase(T, 'iniş'); say(T, 'inis', {}); if (c.site) { T.site0 = c.site; T.gen = exitFor(T); T.gen.next(); } T.trk = E.h; }
      else if (agl < -3 || go < -E.len * .5) goAround(T, 'uzun');
    },
    ga(T, dt) {
      const E = T.E, D = E.st(T.x, T.z), g = T.y - (T.gy0 || E.el); fly(T, dt, E.h - (T.yan ? clamp((D[1] - Math.sign(T.yan) * 700) / 45, -16, 16) : clamp(D[1] / 60, -8, 8)) + (T.yan ? 0 : (T.side || 1) * (E.pl || T.neden === 'sıra' ? 14 : 0)), T.crz * FT, g > 500 ? 200 : T.p.app + 15); T.gearPos = approach(T.gearPos, g > 30 ? 0 : 1, dt / 9); T.flapPos = approach(T.flapPos, g > 500 ? .2 : .5, dt / 20); T.n1 = 92; phase(T, 'pas');
      if (D[0] < -E.len - 2.5 * NM && g > 600 || now - T.t0 > 220) { T.exp = 0; if (T.gaN > 2) { T.to = pick(['ADA', 'KYA', 'ASR', 'ECN']); toDest(T); T.crz = 24000; T.free = 1; T.m = 'clb'; T.h0 = T.trk; } else { const e = E.id; startArr(T, T.c, T.c.land.some(q => q.id === e) ? e : ''); } }
    },
    roll(T, dt) {
      if (T.gen && (T.site0 !== T.c.site || T.gen.next().done || T.gen.next().done || T.gen.next().done)) T.gen = null;
      const E = T.E, s1 = T.s1 || 1900, v1 = T.path ? 13 : 16, need = (T.v * T.v - v1 * v1) / (2 * Math.max(20, s1 - T.s)); if (T.v > v1) T.v = Math.max(v1, T.v - clamp(need, T.s < 500 ? 0 : .9, 3.1) * dt); T.s += T.v * dt; const p = E.P(-T.s, 0); T.x = p[0]; T.z = p[1]; T.y = GEO.plane(E.a, T.x, T.z) + T.yG; T.hdg = T.trk = E.h; T.crab = 0; T.pit = approach(T.pit, 0, 2.4 * dt); T.spoil = T.v > 25 ? 1 : 0; T.rev = T.v > 36 && !T.p.prop ? 1 : 0; T.n1 = T.rev ? 70 : 25; T.go = 0; T.tas = T.v;
      if (T.s >= s1 - 1) { if (T.path && T.c.site) { T.m = 'taxi'; T.k = 'in'; T.ps = 0; T.wait = 0; phase(T, 'taksi'); say(T, 'taksi', { giris: 1 }); } else { offStrip(T.c, E, T); drop(T); } }
    },
    /** lined up, waiting for the word */
    line(T, dt) { const E = T.E; T.v = 0; T.lt.strobe = 1; T.lt.land = 1; T.hdg = T.trk = wrap360(T.hdg + clamp(wrap180(E.h - T.hdg), -16 * dt, 16 * dt)); T.n1 = 24; T.t += dt; phase(T, 'bekleme'); if (T.t > 6 && Math.abs(wrap180(E.h - T.hdg)) < 1 && (now - (T.c.lastRo || 0) > 55 || T.t > 70)) { T.c.lastRo = now; T.m = 'to'; phase(T, 'kalkış'); say(T, 'kalkis', {}); T.crab = 0; } },
    to(T, dt) {
      const E = T.E, vr = T.p.vr * KT * T.tk; T.n1 = approach(T.n1, 94, 14 * dt); T.lt.land = T.lt.strobe = 1; T.flapPos = .35; T.v = Math.min(vr * 1.12, T.v + T.p.acc * clamp((T.n1 - 30) / 60, 0, 1) * dt); T.s += T.v * dt; const p = E.P(-T.s, 0); T.x = p[0]; T.z = p[1]; const g = GEO.plane(E.a, T.x, T.z); T.hdg = T.trk = E.h; if (T.v > vr) T.pit = approach(T.pit, 13, 3 * dt); T.tas = T.v; if (T.pit > 7.5) T.vy = Math.min(climbOf(T), (T.vy || 0) + 2.3 * dt); T.h = (T.h || 0) + (T.vy || 0) * dt; T.y = g + T.yG + T.h; T.gnd = T.h < .1; T.gy0 = g; phase(T, 'kalkış'); T.wx = T.wz = 0;
      if (T.h > 35 || T.s > E.len + 1500) { const s = strip(T.c, E); offStrip(T.c, E, T); s.lastTo = T.c.lastTo = now; s.lastW = T.p.w; T.gnd = false; T.tas = T.v; T.tA = 0; T.m = 'clb'; T.h0 = E.h; T.tT = 0; T.free = 0; }
    }
  };

  // ------------------------------------------------------------ on the ground (local metres of the airport)
  const seg = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); return [hyp(px - ax - dx * t, pz - az - dz * t), t]; };
  const mkPath = pts => { const P = [pts[0]]; for (const p of pts) { const q = P[P.length - 1]; if (hyp(p[0] - q[0], p[1] - q[1]) > 1) P.push(p); } const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { pts: P, cum: c, len: c[c.length - 1], k: 1 }; };
  /** rounded corners, so aircraft turn instead of snapping */
  const round = (pts, d) => { const o = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const p = pts[i - 1], q = pts[i], r = pts[i + 1], l0 = hyp(q[0] - p[0], q[1] - p[1]), l1 = hyp(r[0] - q[0], r[1] - q[1]); if (l0 < .5 || l1 < .5) continue; const e = Math.min(d, l0 * .48, l1 * .48), A = [q[0] + (p[0] - q[0]) / l0 * e, q[1] + (p[1] - q[1]) / l0 * e], B = [q[0] + (r[0] - q[0]) / l1 * e, q[1] + (r[1] - q[1]) / l1 * e]; for (let k = 0; k <= 5; k++) { const t = k / 5, u = (1 - t) * (1 - t), v = 2 * t * (1 - t), w = t * t; o.push([u * A[0] + v * q[0] + w * B[0], u * A[1] + v * q[1] + w * B[1]]); } } o.push(pts[pts.length - 1]); return o; };
  const AL = [0, 0, 0];
  /** point on a path at length s → [x, z, heading rad]; one shared array */
  function along(P, s) { const c = P.cum, n = c.length; s = s < 0 ? 0 : s > c[n - 1] ? c[n - 1] : s; let i = P.k; if (i >= n || c[i - 1] > s) i = 1; while (i < n - 1 && c[i] < s) i++; P.k = i; const p = P.pts[i - 1], q = P.pts[i], t = (s - c[i - 1]) / (c[i] - c[i - 1] || 1); AL[0] = p[0] + (q[0] - p[0]) * t; AL[1] = p[1] + (q[1] - p[1]) * t; AL[2] = Math.atan2(q[0] - p[0], -(q[1] - p[1])); return AL; }
  const wide = t => dim(t)[1] > 45, sizeOf = t => { const s = dim(t); return s[1] > 72 ? 'F' : s[1] > 45 ? 'E' : 'C'; };
  /** the taxiway edge nearest to a point: {e, x, z (on it), d} */
  function snap(Q, x, z) { let b = null; for (const e of Q.E) { if (e.rwy || e.i < 0) continue; const [d, t] = seg(x, z, e.A[0], e.A[1], e.B[0], e.B[1]); if (!b || d < b.d) b = { e, d, x: lerp(e.A[0], e.B[0], t), z: lerp(e.A[1], e.B[1], t) }; } return b; }
  /** cheapest way over the taxi net. a, b: {n: node} or a snap(); pen(e, i, j) = extra metres → {pts, len, use} or null */
  function way(Q, a, b, pen, max = 1e11) {
    const N = Q.N, n = N.length, D = new Float64Array(n).fill(1e12), P = new Int32Array(n).fill(-1), done = new Uint8Array(n), dd = (p, q) => hyp(p[0] - q[0], p[1] - q[1]); if (a.n !== undefined) D[a.n] = 0; else { D[a.e.i] = dd(N[a.e.i], [a.x, a.z]); D[a.e.j] = dd(N[a.e.j], [a.x, a.z]); }
    if (a.e && b.e && a.e === b.e) return { pts: [[a.x, a.z], [b.x, b.z]], len: hyp(a.x - b.x, a.z - b.z), use: [] };
    for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && D[i] < 1e11 && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || D[u] > max || u === b.n) break; done[u] = 1; if (b.e && done[b.e.i] && done[b.e.j]) break; for (const [v, e] of Q.adj[u]) { const w = D[u] + e.len * (e.rwy ? 5 : 1) + (e.rwy ? 500 : 0) + pen(e, u, v); if (w < D[v]) { D[v] = w; P[v] = u; } } }
    let t = -1, len = 1e12; if (b.n !== undefined) { t = b.n; len = D[t]; } else for (const k of [b.e.i, b.e.j]) { const l = D[k] + dd(N[k], [b.x, b.z]); if (l < len) { len = l; t = k; } } if (len > 1e11) return null;
    const o = [], use = []; for (let u = t; u >= 0; u = P[u]) { o.unshift(N[u]); if (P[u] >= 0) use.push(P[u] * 1000 + u); } if (a.e) o.unshift([a.x, a.z]); if (b.e) o.push([b.x, b.z]); return { pts: o, len, use };
  }
  // ---- the site of one airport
  const standPose = (Q, s, type) => { const ac = AC[type], d = ac ? -ac.zN : dim(type)[0] * .35; return [s.dx - s.u[0] * d, s.dz - s.u[1] * d]; };
  const tooNear = (l, s, m = 0) => l.some(q => q === s || hyp(q.dx - s.dx, q.dz - s.dz) < (q.size === 'E' || s.size === 'E' ? 52 : 34) + m);
  /** stands the player uses: never given to anybody else */
  function myStands(site) { const F = flt(), o = [], a = site.a, Q = site.Q, f = id => { const s = Q.S.find(q => q.id === id); if (s) o.push(s); }; if (F) { if (F.from === a.icao) f(F.stand); if (F.to === a.icao || F.divIcao === a.icao) f(F.standTo); } if (S.gnd) for (const s of Q.S) if (!o.includes(s) && hyp(s.dx + a.x - S.x, s.dz + a.z - S.z) < 42) o.push(s); return o; }
  const margin = my => my[0] && my[0].k === 'acik' ? 14 : 0, busy = site => site.Q.S.filter(s => site.occ[s.id]);
  function freeStand(site, T) { for (const k in site.occ) if (site.occ[k] === T) delete site.occ[k]; }
  const okStand = (site, s, type, my, by) => { if (site.occ[s.id] || tooNear(my, s, margin(my))) return false; const big = wide(type); if (big && s.size !== 'E') return false; const half = dim(type)[1] / 2; for (const o of by) { const q = site.occ[o.id]; if (hyp(o.dx - s.dx, o.dz - s.dz) < half + (q ? q.span : 36) / 2 + 3) return false; } const mine1 = my.length ? dim((flt() || S).type || S.type)[1] / 2 : 0; for (const o of my) if (hyp(o.dx - s.dx, o.dz - s.dz) < half + mine1 + 5) return false; return true; };
  /** the player's taxi route in local metres, or null */
  function myWay(site) { const F = flt(), a = site.a; if (!F || !S.gnd) return null; const P = ['iniş', 'taksi2'].includes(F.ph) ? F.taxi2Pts : F.from === a.icao && F.ph !== 'park' && F.ph !== 'bitti' ? F.taxiPts : null; if (!P || P.length < 2 || hyp(P[0][0] - a.x, P[0][1] - a.z) > 12000) return null; if (site.mwP !== P || site.mwN !== P.length) { site.mwP = P; site.mwN = P.length; site.mw = P.map(p => [p[0] - a.x, p[1] - a.z]); } return site.mw; }
  /** the next 900 m of it, from where the player is now */
  function ahead(site) { const P = myWay(site), a = site.a, F = flt(); site.ah = null; if (!P || !['pushback', 'taksi', 'bekleme', 'taksi2'].includes(F.ph)) return; const X = S.x - a.x, Z = S.z - a.z; let b = 0, bd = 1e9; for (let i = 1; i < P.length; i++) { const d = seg(X, Z, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1])[0]; if (d < bd) { bd = d; b = i; } } const o = [[X, Z]]; let L = 0; for (let i = b; i < P.length && L < 900; i++) { const p = o[o.length - 1]; L += hyp(P[i][0] - p[0], P[i][1] - p[1]); o.push(P[i]); } site.ah = o; }
  const onWay = (site, x, z, r) => { const L = site.ah; if (L) for (let i = 1; i < L.length; i++) if (seg(x, z, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1])[0] < r) return true; return false; };
  /** stays on pavement and clear of buildings; result kept per path signature */
  function* clean(Q, P) { let g = 0, m = 0; const C = Q.cl0 || (Q.cl0 = new Map()); for (let s = 0; s < P.len; s += 12) { const p = along(P, s), k = Math.round(p[0] / 8) * 8192 + Math.round(p[1] / 8); let v = C.get(k); if (v === undefined) { const x = p[0], z = p[1]; if (++m % 24 === 0) yield 0; C.set(k, v = Q.bld(x, z, 9) ? 2 : Q.paved(x, z, 6) || Q.onRwy(x, z, 0) ? 0 : 1); } if (v === 2) return false; if (v) g += 12; } return g < 60; }
  function* crossings(site, P, own) { const o = []; let l = null, m = 0; for (let s = 0; s < P.len; s += 7) { if (++m % 200 === 0) yield 0; const p = along(P, s), r = site.Q.rw.find(r => { const [u, t] = r.st(p[0], p[1]); return Math.abs(t) < r.w / 2 + 30 && u > -30 && u < r.len + 30; }) || null; if (r && r !== l && r !== own) o.push({ s, r, key: [r.A.id, r.B.id].sort().join('/') }); l = r; } return o; }
  const strips = (Q, E) => Q.rw.find(r => r.A.id === E.id || r.B.id === E.id);
  /** extra cost of an edge: used by others in the opposite direction, or part of the player's route */
  function penalty(site, soft) {
    const opp = new Set(), mw = myWay(site), F = flt(), near = mw && hyp(S.x - site.a.x, S.z - site.a.z) < 9000; for (const T of site.mv) if (T.use) for (const k of T.use) opp.add((k % 1000) * 1000 + (k / 1000 | 0));
    return (e, i, j) => { let p = opp.has(i * 1000 + j) ? 2500 : 0; if (near && !soft) { const x = (e.A[0] + e.B[0]) / 2, z = (e.A[1] + e.B[1]) / 2; for (let k = 1; k < mw.length; k++) if (seg(x, z, mw[k - 1][0], mw[k - 1][1], mw[k][0], mw[k][1])[0] < 25) { p += 900; break; } } return p; };
  }
  /** does a path meet the player's route head-on, or cut in close before him? */
  function inWay(site, P, from = 0) { const F = flt(), W = S.gnd ? myWay(site) : null; if (!W || F.ph === 'biniş' && F.board < .3 || F.ph === 'park' || F.ph === 'bitti') return false; { const k = F.ph + (F.board || 0) + S.push; if (k !== site.idK) { site.idK = k; site.idT = now; } if ((F.ph === 'biniş' || F.ph === 'hazır') && now - site.idT > 150) return false; } /* somebody who just sits at the gate does not stop the whole airport */ const X = S.x - site.a.x, Z = S.z - site.a.z; for (let s = from; s < P.len; s += 25) { const p = along(P, s), x = p[0], z = p[1], h = p[2]; for (let i = 1; i < W.length; i++) { const a = W[i - 1], b = W[i]; if (seg(x, z, a[0], a[1], b[0], b[1])[0] < 40) { const hw = Math.atan2(b[0] - a[0], -(b[1] - a[1])); if (Math.cos(hw - h) < .3 && hyp(b[0] - a[0], b[1] - a[1]) > 40) return true; } } } return false; }
  /** jobs that would take too long for one picture: one small step per tick, in order */
  const jobs = [], finish = g => { let r; do r = g.next(); while (!r.done); return r.value; }, step = () => { const j = jobs[0]; if (j && j.next().done) jobs.shift(); };
  function* makeSite(c) {
    if (c.site || typeof AIRPORT === 'undefined' || !AIRPORT.survey) return; let Q = null; try { Q = AIRPORT.survey(c.icao); } catch (e) { return; } if (!Q || !Q.S.length) return; const a = c.a, site = c.site = { c, a, Q, occ: {}, mv: [], ah: null, tA: 0 };
    // parked aircraft: about two thirds of the stands, sizes as the stands allow, apron stands with turboprops and business jets
    const my = myStands(site), mw = myWay(site), W = AKIS[c.icao] || [5, .05, .1], L = Q.S.map(s => [R(), s]).sort((p, q) => p[0] - q[0]); let n = 0, big = 0; const want = Math.min(L.length - 4, Math.round(L.length * .66)), by = [], bad = s => { const E = s.size === 'E', d = E ? 30 : 15, x = s.dx - s.u[0] * d, z = s.dz - s.u[1] * d; return my.some(q => hyp(q.dx - s.dx, q.dz - s.dz) < 60) || mw && mw.some((p, i) => i && seg(x, z, mw[i - 1][0], mw[i - 1][1], p[0], p[1])[0] < (E ? 52 : 36)); };
    for (const [, s] of L) { if (n >= want) break; if (bad(s)) continue; let t = null; for (let k = 0; k < 5 && !t; k++) { const q = typeFor(c, s, k > 2); if (okStand(site, s, q, my, by)) t = q; } if (!t) continue; parkNew(site, s, t); by.push(s); n++; yield 0; if (c.site !== site) return; }
    // the small ramp: light and business aircraft that stay where they are
    if (Q.ga) for (const g of Q.ga.S) if (AC[g.t] && R() < .93) { const T = make(g.t, { m: 'park', ph: 'park', gnd: true, ga: 1, gearPos: 1, n1: 0, from: c.icao, c, hdg: g.hdg, trk: g.hdg, x: g.p[0] + a.x, z: g.p[1] + a.z, y: 0, site }); T.y = GEO.plane(a, T.x, T.z) + T.yG; T.alt = T.y / FT; T.lt = { nav: 0, beacon: 0, strobe: 0, land: 0, taxi: 0, logo: 0, cabin: 0 }; T.rest = 1e15; }
  }
  /** a type that suits a stand */
  function typeFor(c, s, plain) { const W = AKIS[c.icao] || [5, .05, .1], u = R(); if (s.size === 'E' && u < (c.icao === 'LTFM' ? .95 : .3 + W[1] * 3) && !plain) { const v = R(); return v < .36 ? 'b77w' : v < .72 ? 'a359' : v < .86 && c.icao === 'LTFM' ? 'a388' : 'b748'; } if (s.k === 'acik' && u < W[2] * 2 + .08) return AC.at76 && R() < .72 ? 'at76' : AC.glf6 ? 'glf6' : 'a20n'; return R() < .5 ? 'a20n' : 'b738'; }
  function parkNew(site, s, type) { const p = standPose(site.Q, s, type), T = make(type, { m: 'park', ph: 'park', gnd: true, liv: ['glf6'].includes(type) ? '' : livery(type, s.k !== 'acik'), gearPos: 1, n1: 0, from: site.c.icao, c: site.c, stand: s, hdg: s.hdg, trk: s.hdg, x: p[0] + site.a.x, z: p[1] + site.a.z, y: 0, site }); T.y = GEO.plane(site.a, T.x, T.z) + T.yG; T.alt = T.y / FT; T.lt = { nav: 1, beacon: 0, strobe: 0, land: 0, taxi: 0, logo: 1, cabin: 1 }; T.rest = now + rr(20, 900); site.occ[s.id] = T; return T; }
  function endSite(c) { if (!c.site) return; for (const T of [...list]) if (T.site === c.site && T.gnd && T.m !== 'to') drop(T); for (const T of list) if (T.site === c.site) T.site = null; c.site = null; }
  /** where an arrival leaves the runway and which stand it gets */
  function* exitFor(T) {
    const site = T.c.site, Q = site.Q, E = T.E, r = strips(Q, E), my = myStands(site), by = busy(site), fwdE = r.A.id === E.id, need = Math.min(T.p.w > 2 ? 1950 : T.p.prop ? 1150 : 1600, r.len - 250); T.path = null; T.s1 = Math.max(need, r.len - 80);
    const nodes = Q.N.map((p, i) => { const q = r.st(p[0], p[1]); return [fwdE ? q[0] : r.len - q[0], Math.abs(q[1]), i]; }).filter(q => q[1] < 6 && q[0] > need && q[0] < r.len + 80 && Q.adj[q[2]].some(e => !e[1].rwy)).sort((p, q) => p[0] - q[0]).slice(0, 4); if (!nodes.length) return;
    const L = Q.S.filter(s => okStand(site, s, T.type, my, by)).map(s => [(s.k === 'acik') === (!!T.p.prop || T.type === 'glf6') ? R() : 1 + R(), s]).sort((p, q) => p[0] - q[0]).slice(0, 5); const loc = (s, t) => fwdE ? r.at(s, t) : r.at(r.len - s, -t);
    for (const soft of [0, 1]) for (const [, s] of L) for (const nd of nodes) {
      yield 0; if (site.occ[s.id] || !T.site0.occ || Math.max(300, nd[0] - 260) < T.s + Math.max(0, T.v * T.v - 169) / 5) continue; const W = way(Q, { n: nd[2] }, snap(Q, s.dx - s.u[0] * s.back, s.dz - s.u[1] * s.back), penalty(site, soft)); if (!W || W.len > 9000) continue; const c = standPose(Q, s, T.type), al = Math.max(300, nd[0] - 260), P = mkPath(round([loc(al, 0), ...W.pts, [s.dx - s.u[0] * s.back, s.dz - s.u[1] * s.back], c], 34)), cut = P.len; yield 0; P.len = Math.max(0, cut - 75); const ok = (yield* clean(Q, P)) && (soft || !inWay(site, P, 200)); P.len = cut; if (!ok) continue;
      const cr = yield* crossings(site, P, r); if (T.site0 !== T.c.site || al < T.s + Math.max(0, T.v * T.v - 169) / 5 || !okStand(site, s, T.type, myStands(site), busy(site))) continue; T.path = P; T.use = W.use; T.cr = cr; T.stand = s; site.occ[s.id] = T; T.site = site; T.s1 = Math.max(T.s + 60, al); T.ps0 = T.s1 - al; site.mv.push(T); return;
    }
  }
  /** a parked aircraft gets a new flight and a way to the runway; false when it does not suit now */
  function* sendOut(site, T) {
    const c = site.c, a = site.a, Q = site.Q, s = T.stand, E = pick(c.dep), r = strips(Q, E), H = a.hold && a.hold[E.id]; if (!H || !s) return false; const fwdE = r.A.id === E.id, sa = p => { const q = r.st(p[0], p[1]); return [fwdE ? q[0] : r.len - q[0], Math.abs(q[1])]; }, loc = (q, t) => fwdE ? r.at(q, t) : r.at(r.len - q, -t);
    const st0 = [s.dx - s.u[0] * s.back, s.dz - s.u[1] * s.back], A = snap(Q, st0[0], st0[1]); yield 0; const W = way(Q, A, snap(Q, H[0], H[1]), penalty(site, 0)); if (!W || W.len > 12000) return false; yield 0;
    // from the holding point onto the centreline
    const EN = Q.ent || (Q.ent = {}); let ent = EN[E.id]; if (ent === undefined) { ent = null; let eb = 1e9; const hs = snap(Q, H[0], H[1]); for (let i = 0; i < Q.N.length; i++) { const q = sa(Q.N[i]); if (q[1] > 6 || q[0] < -90 || q[0] > 650) continue; yield 0; const w = way(Q, hs, { n: i }, () => 0, 1200); if (w && w.len < 420 && w.len + Math.max(0, q[0]) * .3 < eb) { eb = w.len + Math.max(0, q[0]) * .3; ent = w.pts.filter(p => sa(p)[1] > 4); } } EN[E.id] = ent; }
    const lp = ent && ent.length ? ent[ent.length - 1] : H, e0 = clamp(sa(lp)[0], -40, 640), as = Math.max(e0 + 80, 75), P = mkPath(round([st0, ...W.pts, H, ...(ent || []), loc(e0, 0), loc(as, 0)], 30)); if (!(yield* clean(Q, P))) return false; const cr = yield* crossings(site, P, r); if (T.dead || T.m !== 'park' || T.stand !== s || c.site !== site || !c.dep.includes(E) || inWay(site, P)) return false;
    let hS = 0, hd = 1e9; for (let q = 0; q < P.len; q += 3) { const p = along(P, q), d = hyp(p[0] - H[0], p[1] - H[1]); if (d < hd) { hd = d; hS = q; } } const e = along(P, 45)[2] * R2D, rg = T.reg;
    usedNo.delete(T.no.replace(' ', '')); kimlik(T); T.reg = rg; T.from = c.icao; newDest(T, c); T.crz = enrFL(T, T.dx, T.dz); T.m = 'push'; T.k = 'out'; T.path = P; T.use = W.use; T.cr = cr; T.E = E; T.rwy = E.id; T.as = as; T.ps = 0; T.t = 0; T.w2 = 0; T.wait = 0; T.go2 = 0; T.hS = hS - T.len * .42; T.hd0 = e; T.bk = Math.max(30, s.back - 6); T.site = site; T.h = 0; T.vy = 0; phase(T, 'itme'); site.mv.push(T); say(T, 'taksi', { itme: 1 }); return true;
  }
  /** ground movement of one aircraft: M.push, M.taxi */
  M.push = (T, dt) => {
    const s = T.stand, site = T.site, a = site.a, c = standPose(site.Q, s, T.type), pd = S.gnd ? hyp(S.x - T.x, S.z - T.z) : 1e9; T.lt.beacon = 1; T.n1 = T.w2 ? 22 : 8; if (pd < 62 && T.t < 3) { stop(T); return; }
    if (T.ps < 2) { const B = [c[0] - s.u[0] * T.bk, c[1] - s.u[1] * T.bk]; let blk = onWay(site, B[0], B[1], 60) || pd < 150 && S.gs > .5; for (const o of site.mv) if (o !== T && (o.m === 'taxi' || o.m === 'push' && o.ps >= 2)) { const f = along(o.path, o.ps + 90), g = [f[0], f[1]]; if (hyp(o.x - a.x - B[0], o.z - a.z - B[1]) < 170 || hyp(g[0] - B[0], g[1] - B[1]) < 120) blk = true; } if (blk) { if ((T.wait += dt) > 300) stop(T); return; } }
    T.t += dt; const tot = T.bk + 10; T.ps = Math.min(tot, T.ps + 1.7 * Math.min(1, T.t / 4) * dt); const f = clamp((T.ps - (T.bk - 48)) / 48, 0, 1), e = f * f * (3 - 2 * f); T.hdg = T.trk = wrap360(s.hdg + wrap180(T.hd0 - s.hdg) * e); const b = Math.min(T.ps, T.bk); T.v = T.ps < tot ? 1.6 : 0; T.x = c[0] - s.u[0] * b + a.x; T.z = c[1] - s.u[1] * b + a.z; T.y = GEO.plane(a, T.x, T.z) + T.yG;
    if (T.ps >= tot && (T.w2 += dt) > 12) { let bd = 1e9, bs = 0; for (let k = 0; k < Math.min(T.path.len, 160); k += 2) { const p = along(T.path, k), d = hyp(p[0] + a.x - T.x, p[1] + a.z - T.z); if (d < bd) { bd = d; bs = k; } } T.m = 'taxi'; T.ps = bs; freeStand(site, T); T.stand = null; T.jx = T.x; T.jz = T.z; T.bl = 0; T.wait = 0; phase(T, 'taksi'); }
  };
  function stop(T) { const site = T.site; site.mv = site.mv.filter(o => o !== T); T.m = 'park'; phase(T, 'park'); T.v = 0; T.n1 = 0; T.path = T.use = null; T.rest = now + rr(150, 600); T.lt.beacon = T.lt.taxi = T.lt.strobe = T.lt.land = 0; T.flapPos = T.spoil = T.rev = 0; if (T.stand) { T.hdg = T.trk = T.stand.hdg; const p = standPose(site.Q, T.stand, T.type); T.x = p[0] + site.a.x; T.z = p[1] + site.a.z; } }
  function gone(T) { if (T.site) T.site.mv = T.site.mv.filter(o => o !== T); drop(T); }
  /** room needed between two centres */
  const room = (a, b) => (a.len + b.len) * .5 + 8;
  M.taxi = (T, dt) => {
    const P = T.path, L = P.len, site = T.site, a = site.a, c = T.c, zn = AC[T.type] ? -AC[T.type].zN : T.len * .35, rest = L - T.ps, inb = T.k === 'in'; let v = inb && rest < 90 ? Math.max(.6, rest / 14) : 9.5;
    if ((T.ck = (T.ck || 0) - dt) < 0) {
      T.ck = .4; let q = along(P, T.ps + 6), h0 = q[2]; const c1 = along(P, T.ps + 34)[2]; T.turn = Math.abs(wrap180((c1 - h0) * R2D)); q = along(P, T.ps + 60); const fx = q[0], fz = q[1], X = T.x - a.x, Z = T.z - a.z; T.stp = '';
      // the player: his way is kept free, and nobody comes close
      if (S.gnd) { const Sx = S.x - a.x, Sz = S.z - a.z, n0 = hyp(X - Sx, Z - Sz), n1 = hyp(fx - Sx, fz - Sz), lead = !inb && onWay(site, X, Z, 30); q = along(P, T.ps + 95); if (!lead && (onWay(site, fx, fz, 46) || onWay(site, q[0], q[1], 46)) && !onWay(site, X, Z, 42)) T.stp = 'yol'; const rm = (T.len + S.ac.len) / 2 + 16; const back = (Sx - X) * (fx - X) + (Sz - Z) * (fz - Z) < -.5 * n0 * hyp(fx - X, fz - Z); if (n0 < 13 && S.gs > .5) return gone(T); T.haste = back && n0 < 260 && S.gs > 12 ? Math.min(16, S.gs * KT + 1.5) : 0; if (back) { if (T.stp === 'yol' && n0 < 160) T.stp = ''; } else if (n1 < n0 ? n1 < rm + 14 || n0 < rm : n0 < 30) T.stp = 'sen'; } else T.haste = 0;
      // others: keep behind the one in front; where ways cross, arrivals go first
      for (const o of site.mv) if (o !== T && (o.m === 'taxi' || o.m === 'push' && o.ps > 1 || o.m === 'hold')) { const ox = o.x - a.x, oz = o.z - a.z, d = hyp(ox - X, oz - Z); if (d > 260) continue; const rm = room(T, o); let hit = 0; for (const k of [14, 34, 58]) { q = along(P, T.ps + k); if (hyp(q[0] - ox, q[1] - oz) < rm * .72 && d < rm + k) hit = 1; } if (hit && !(o.yld === T && T.id < o.id)) { T.stp = 'uçak'; T.yld = o; break; }
        if (o.m === 'taxi' && o.path && (o.k === 'in' ? 0 : 1e6) + o.id < (inb ? 0 : 1e6) + T.id && !o.stp) { for (let k = 30; k < 130 && !T.stp; k += 25) { q = along(P, T.ps + k); const qx = q[0], qz = q[1], qh = q[2]; for (let j = 0; j < 150; j += 25) { const w = along(o.path, o.ps + j); if (hyp(w[0] - qx, w[1] - qz) < 34 && Math.cos(w[2] - qh) < .7) { T.stp = 'yol ver'; T.yld = o; break; } } } } if (T.stp) break; }
      if (!T.stp) { T.yld = null; for (const x of T.cr) if (x.s - T.ps > 6 && x.s - T.ps < 60 + T.len * .5) { const E2 = c.E.find(e => e.key === x.key), st = c.st[x.key]; if (st.by && st.by !== T || nextLdg(c, E2) < 48 || pWait(c, E2) === 2) { T.stp = 'pist'; break; } } }
      if (inb && T.ps > 170 || !inb) { const s = c.st[T.E.key]; if (inb && s.by === T) offStrip(c, T.E, T); }
      // last resort when two block each other for long: whoever nobody sees goes away
      if (T.wait > 60 && T.d > 1500 && T.stp !== 'pist' || T.wait > 260 && T.stp !== 'pist') return gone(T);
      if (S.gnd && T.stp === 'sen' && T.wait > 14 && onWay(site, X, Z, 40) || S.gnd && pWait(c, T.E) === 2 && Math.abs(T.E.st(T.x, T.z)[1]) < 40 && T.E.st(T.x, T.z)[0] < 60 && -T.E.st(T.x, T.z)[0] < T.E.len && T.wait > 5) return gone(T);
    }
    if (T.haste && !(inb && rest < 90)) v = Math.max(v, T.haste); if (T.turn > 20) v = Math.min(v, 5.5); if (T.stp) v = 0;
    if (!inb) { const h = T.hS - T.ps; if (!T.go2) { v = Math.min(v, Math.max(0, h / 5)); if (h < 2.5) { phase(T, 'bekleme'); T.m = 'taxi'; T.hld = (T.hld || 0) + dt; T.behP = S.gnd && pWait(c, T.E) === 1 && T.hld < 8; if ((T.tG = (T.tG || 0) - dt) < 0) { T.tG = 2; if (mayGo(c, T.E, T)) { T.go2 = 1; strip(c, T.E).by = T; T.lt.strobe = T.lt.land = 1; } } } } else if (rest < 60) v = Math.min(v, Math.max(1.2, rest / 7)); }
    T.wait = T.v < .2 && T.stp ? T.wait + dt : 0; T.v = approach(T.v, v, (v < T.v ? 2.2 : 1) * dt); T.ps += T.v * dt; const p = along(P, T.ps), x = p[0], z = p[1], q = along(P, Math.min(L, T.ps + zn)), hx1 = q[0] - x, hz1 = q[1] - z, hd = inb && rest < zn + 4 ? T.stand.hdg : hx1 * hx1 + hz1 * hz1 > 1 ? Math.atan2(hx1, -hz1) * R2D : T.hdg; T.steer = clamp(wrap180(q[2] * R2D - T.hdg) / 60, -1, 1);
    if (T.v > .05) T.hdg = T.trk = wrap360(T.hdg + clamp(wrap180(hd - T.hdg), -14 * dt, 14 * dt)); T.x = x + a.x; T.z = z + a.z; if (T.bl !== undefined && T.bl < 1) { T.bl = Math.min(1, T.bl + dt / 9); const e = 1 - sstep(0, 1, T.bl); T.x = lerp(T.x, T.jx, e); T.z = lerp(T.z, T.jz, e); }
    T.y = GEO.plane(a, T.x, T.z) + T.yG; T.pit = 0; T.rol = 0; T.spoil = approach(T.spoil, 0, dt / 2); T.rev = 0; T.flapPos = approach(T.flapPos, inb ? 0 : .3, dt / 14); T.lt.taxi = 1; T.lt.beacon = 1; if (inb) T.lt.land = T.lt.strobe = 0; T.n1 = 23; T.tas = T.v;
    if (inb && rest < .8) stop(T); else if (!inb && rest < 1.5) { site.mv = site.mv.filter(o => o !== T); T.m = 'line'; T.t = 0; T.s = -T.E.st(T.x, T.z)[0]; T.site = null; T.path = null; }
  };
  M.park = () => { };

  // ------------------------------------------------------------ low flyers: sightseeing, water bombers, balloons, fighters
  // places worth a flight: name, lat, lon
  const GEZI = [['Boğaz', 41.1, 29.06], ['Adalar', 40.87, 29.1], ['Haliç', 41.03, 28.95], ['Karaburun', 41.34, 28.69], ['Sapanca Gölü', 40.71, 30.25], ['İzmir Körfezi', 38.43, 26.98], ['Çeşme', 38.32, 26.32], ['Kuşadası', 37.86, 27.25], ['Bodrum', 37.03, 27.42], ['Gökova', 37.02, 28.2], ['Göcek', 36.74, 28.92], ['Ölüdeniz', 36.55, 29.11], ['Kaş', 36.2, 29.64], ['Antalya', 36.87, 30.68], ['Side', 36.77, 31.39], ['Göreme', 38.64, 34.83], ['Ankara', 39.93, 32.85], ['Gölbaşı', 39.79, 32.8], ['Trabzon', 41.02, 39.72], ['Rize', 41.06, 40.52], ['Van Kalesi', 38.5, 43.34], ['Akdamar', 38.34, 43.04], ['Gaziantep', 37.06, 37.38]];
  const GOREME = [38.643, 34.829];
  /** inside the climb or approach corridor of an airport? */
  function corridor(x, z) { for (const k in APTS) { const a = APTS[k]; if (Math.abs(x - a.x) > 42e3 || Math.abs(z - a.z) > 42e3) continue; if (hyp(x - a.x, z - a.z) < 5500) return true; for (const r of a.rwys) { const ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, dx = x - r.x, dz = z - r.z, s = dx * ux + dz * uz, l = Math.abs(dz * ux - dx * uz); if (s > -21e3 && s < r.len + 12e3 && l < 2600) return true; } } return false; }
  const clearLeg = (a, b) => { const n = Math.ceil(hyp(a[0] - b[0], a[1] - b[1]) / 1200); for (let i = 0; i <= n; i++) if (corridor(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))) return false; return true; };
  /** low flyers each get their own piece of sky */
  const freeAir = (x, z, r) => !list.some(T => T.area && hyp(T.area[0] - x, T.area[1] - z) < T.area[2] + r + 1800);
  function newVfr(type, at) {
    const c0 = at || (() => { const l = GEZI.map(g => GEO.xz(g[1], g[2])).filter(p => hyp(p[0] - S.x, p[1] - S.z) < 85e3); if (l.length) return pick(l); const a = R() * TAU, d = rr(12e3, 60e3); return [S.x + Math.cos(a) * d, S.z + Math.sin(a) * d]; })();
    for (let q = 0; q < 24; q++) {
      const n = 5 + ((R() * 3) | 0), r0 = type === 'heli' ? rr(3500, 8000) : rr(6000, 14000), cx = c0[0] + rr(-4e3, 4e3), cz = c0[1] + rr(-4e3, 4e3), a0 = R() * TAU, dir = R() < .5 ? 1 : -1, agl = type === 'heli' ? rr(230, 420) : rr(480, 850), W = []; if (!freeAir(cx, cz, r0 * 1.25)) continue; for (let i = 0; i < n; i++) { const a = a0 + dir * i / n * TAU, r = r0 * rr(.6, 1.25); W.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
      let ok = true, lo = 1e9, hi = 0; for (let i = 0; i < n && ok; i++) { const a = W[i], b = W[(i + 1) % n]; for (let k = 0; k < 1; k += .2) { const h = hnear(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); lo = Math.min(lo, h); hi = Math.max(hi, h); } if (!clearLeg(a, b)) ok = false; } if (!ok || hi - lo > (type === 'heli' ? 450 : 600)) continue; const i = (R() * n) | 0, p = W[i], w = W[(i + 1) % n]; if (hyp(p[0] - S.x, p[1] - S.z) < 6000 && !at) continue;
      const h = GEO.brg(p[0], p[1], w[0], w[1]), T = make(type, { kind: type === 'heli' ? 'heli' : 'ucak', m: 'vfr', area: [cx, cz, r0 * 1.25], x: p[0], z: p[1], y: GEO.h(p[0], p[1]) + agl, trk: h, hdg: h, W, wi: (i + 1) % n, agl, ph: 'tur', gearPos: 1, crz: 4000 }); T.tas = tasOf(T, T.p.ias[0]); T.v = T.tas; T.gt = T.y - agl; show(T); return T;
    } return null;
  }
  M.vfr = (T, dt) => {
    const w = T.W[T.wi], dx = w[0] - T.x, dz = w[1] - T.z; if (dx * dx + dz * dz < 810e3) T.wi = (T.wi + 1) % T.W.length; if ((T.tT -= dt) < 0) { T.tT = 1.6; const u = dirv(T.trk); T.gt = Math.max(GEO.h(T.x, T.z), GEO.h(T.x + u[0] * T.v * 14, T.z + u[1] * T.v * 14), GEO.h(T.x + u[0] * T.v * 32, T.z + u[1] * T.v * 32), GEO.h(T.x + u[0] * T.v * 60, T.z + u[1] * T.v * 60) - 60, GEO.h(T.x + u[0] * T.v * 95, T.z + u[1] * T.v * 95) - 150); if (T.life && now > T.life && T.d > 9000) return drop(T); }
    T.exp = T.y - T.gt < T.agl * .7 ? 1 : 0; fly(T, dt, GEO.brg(T.x, T.z, w[0], w[1]), T.gt + T.agl, T.p.ias[0] * (T.y - T.gt < T.agl * .4 ? T.type === 'heli' ? .55 : .85 : 1)); T.n1 = 75;
  };
  /** two water bombers between a stretch of sea and a forest fire on the hills */
  function newAmfi(yakin = 1e9) {
    const L = ['LTAI', 'LTFE', 'LTBS', 'LTBJ'].filter(k => APTS[k] && hyp(APTS[k].x - S.x, APTS[k].z - S.z) < 110e3); if (!L.length) return null;
    for (let q = 0; q < 60; q++) {
      const a = APTS[pick(L)], an = R() * TAU, r = rr(9e3, 42e3), wx = a.x + Math.cos(an) * r, wz = a.z + Math.sin(an) * r; if (!GEO.wet(wx, wz) || hyp(wx - S.x, wz - S.z) > yakin) continue; const o = {}; WX.at(100, o); const h = wrap360(Math.atan2(-o.wx, o.wz) * R2D + rr(-25, 25)), u = dirv(h); let ok = !corridor(wx, wz); for (let s = -3600; s <= 3800 && ok; s += 400) if (!GEO.wet(wx + u[0] * s, wz + u[1] * s) || !GEO.wet(wx + u[0] * s - u[1] * 260, wz + u[1] * s + u[0] * 260) || !GEO.wet(wx + u[0] * s + u[1] * 260, wz + u[1] * s - u[0] * 260)) ok = false; if (!ok) continue;
      for (let k = 0; k < 12; k++) { const b = R() * TAU, d = rr(8e3, 17e3), fx = wx + Math.cos(b) * d, fz = wz + Math.sin(b) * d, fh = GEO.h(fx, fz); if (fh < 60 || fh > 480 || GEO.wet(fx, fz) || corridor(fx, fz)) continue; const g = GEO.brg(wx, wz, fx, fz) + rr(40, 80) * (R() < .5 ? 1 : -1), v = dirv(g), hi = Math.max(hnear(fx, fz), hnear(fx + v[0] * 3000, fz + v[1] * 3000), hnear(fx - v[0] * 3000, fz - v[1] * 3000), hmax((fx + wx) / 2, (fz + wz) / 2)); if (hi > 650 || !freeAir((wx + fx) / 2, (wz + fz) / 2, d / 2 + 4500)) continue;
        const P = (x, z, s, w, y, f) => [x + w[0] * s, z + w[1] * s, y, f], W = [P(wx, wz, -3400, u, 130, 0), P(wx, wz, -1100, u, 2.4, 0), P(wx, wz, 700, u, 2.4, 1), P(wx, wz, 3400, u, 190, 0), P(fx, fz, -3000, v, hi + 190, 0), P(fx, fz, -500, v, fh + 95, 0), P(fx, fz, 350, v, fh + 95, 2), P(fx, fz, 3000, v, hi + 210, 0)]; if (!clearLeg(W[3], W[4]) || !clearLeg(W[7], W[0])) continue;
        const i = 4, T = make('amfi', { kind: 'amfi', m: 'amfi', W, wi: i, x: W[3][0], z: W[3][1], y: 230, trk: GEO.brg(W[3][0], W[3][1], W[4][0], W[4][1]), ph: 'tur', gearPos: 0, crz: 3000, life: now + 4000 }); T.tas = T.v = tasOf(T, 128); show(T); const f = dirv(T.trk), U = make('amfi', { kind: 'amfi', m: 'amfi', W, wi: i, x: T.x - f[0] * 2600, z: T.z - f[1] * 2600, y: 200, trk: T.trk, ph: 'tur', gearPos: 0, crz: 3000, life: T.life }); U.tas = U.v = T.tas; show(U); T.ates = U.ates = [fx, fz, fh]; T.area = U.area = [(wx + fx) / 2, (wz + fz) / 2, d / 2 + 4500]; return T; }
    } return null;
  }
  M.amfi = (T, dt) => {
    const W = T.W, w = W[T.wi], p = W[(T.wi + W.length - 1) % W.length], L = hyp(w[0] - p[0], w[1] - p[1]), ux = (w[0] - p[0]) / L, uz = (w[1] - p[1]) / L, s = (T.x - p[0]) * ux + (T.z - p[1]) * uz, l = -(T.x - p[0]) * uz + (T.z - p[1]) * ux; if (s > L - (T.wi === 2 || T.wi === 6 ? 0 : 420)) { T.wi = (T.wi + 1) % W.length; return; }
    const sco = T.wi === 1 || T.wi === 2, f = clamp(s / L, 0, 1); if ((T.tT -= dt) < 0) { T.tT = 1; const u = dirv(T.trk); T.gt = sco ? -99 : Math.max(GEO.h(T.x, T.z), GEO.h(T.x + u[0] * 900, T.z + u[1] * 900), GEO.h(T.x + u[0] * 1900, T.z + u[1] * 1900)) + (T.wi === 6 || T.wi === 5 ? 55 : 85); }
    let y = Math.max(T.wi === 4 || T.wi === 0 ? w[2] : lerp(p[2], w[2], f), T.gt); const h1 = Math.atan2(ux, -uz) * R2D - clamp(Math.atan2(l, T.v * 7) * R2D, -40, 40); fly(T, dt, Math.abs(l) > 1500 ? GEO.brg(T.x, T.z, w[0], w[1]) : h1, y, sco ? 84 : 128, T.wi === 1 ? (w[2] - p[2]) / L * T.v : 0); T.su = w[3]; if (T.wi === 2) { T.y = Math.max(T.y, 2.2); if (T.y < 5) { T.y = approach(T.y, 2.3, dt); T.vy = 0; } } T.flapPos = approach(T.flapPos, sco ? .6 : .1, dt / 6); T.n1 = 80; if (T.life && now > T.life && T.d > 12000) drop(T);
  };
  /** the balloon flight of the sightseeing menu: is it the present one? */
  const balonTuru = () => { const F = flt(); return F && F.is === 'balon' && F.gezi && F.gezi.p && F.gezi.p.length > 1 ? F.gezi.p : null; };
  /** balloons beside its way, close enough to be seen well: mostly on the left, at the height of the aircraft, placed upwind so that they stand there when it comes by */
  function yolBalon(n) {
    const p = balonTuru(); if (!p) return; const a = p[0], b = p[1], L = hyp(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], d0 = hyp(a[0] - S.x, a[1] - S.z), v = Math.max(40, S.gs * KT);
    for (let i = 0; i < n; i++) { const s = L * (.1 + 1.05 * (i + R() * .7) / n), sag = i % 5 === 3, o = sag ? -(420 + 700 * R()) : 240 + 800 * Math.pow(R(), 1.6), y = a[2] * FT + rr(-200, 70), t = (d0 + s) / v, w = WX.at(y, {}), x = a[0] + u[0] * s + u[1] * o - w.wx * .85 * t, z = a[1] + u[1] * s - u[0] * o - w.wz * .85 * t, g = GEO.h(x, z), h = Math.max(70, y - g); if (list.some(q => q.kind === 'balon' && hyp(q.x - x, q.z - z) < 110)) continue; make('balon', { kind: 'balon', m: 'balon', liv: '', x, z, y: g + h, agl: h, ph: 'tur', hdg: R() * 360, gt: g, lt: { nav: 0, beacon: 0, strobe: 0, land: 0 }, col: i + 3, f1: -(now + t) / 160 }); }
  }
  /** three launch fields in the valleys around Göreme; the balloons of a field stay together, high and low mixed, none closer than 70 m to another */
  function balloons(n) {
    const c = GEO.xz(GOREME[0], GOREME[1]), F = [0, 1, 2].map(i => { const a = (i / 3 + R() * .2) * TAU, r = 500 + R() * 1100; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }), P = [];
    for (let i = 0, q = 0; i < n && q < 400; q++) { const f = F[i % 3], a = R() * TAU, r = 900 * Math.sqrt(R()), x = f[0] + Math.cos(a) * r, z = f[1] + Math.sin(a) * r, k = R(), h = 60 + 520 * k * k; if (P.some(p => hyp(p[0] - x, p[1] - z) < 70)) continue; P.push([x, z]); i++; const g = GEO.h(x, z); make('balon', { kind: 'balon', m: 'balon', liv: '', x, z, y: g + h, agl: h, ph: 'tur', hdg: R() * 360, gt: g, lt: { nav: 0, beacon: 0, strobe: 0, land: 0 }, col: i, f1: R() * 9 }); }
  }
  M.balon = (T, dt) => { if ((T.tT -= dt) < 0) { T.tT = 4; T.gt = Math.max(GEO.h(T.x, T.z), GEO.h(T.x + T.wx * 50, T.z + T.wz * 50)); air1(T); } const y = T.gt + T.agl * (1 + .35 * Math.sin(now / 160 + T.f1)), vy = clamp((y - T.y) / 40, -1.4, 1.8); T.vy = approach(T.vy || 0, vy, .12 * dt); const k = .85; T.x += T.wx * k * dt; T.z += T.wz * k * dt; T.y += T.vy * dt; T.v = hyp(T.wx, T.wz) * k; T.trk = wrap360(Math.atan2(T.wx, -T.wz) * R2D); T.hdg = wrap360(T.hdg + .4 * dt); T.alev = T.vy < vy + .02 && Math.sin(now * .9 + T.f1 * 7) > .55 ? 1 : 0; };
  function newJets() {
    const h = R() * 360, u = dirv(h), low = R() < .45, off = rr(low ? 5e3 : 11e3, low ? 16e3 : 40e3) * (R() < .5 ? -1 : 1), x = S.x - u[0] * 165e3 - u[1] * off, z = S.z - u[1] * 165e3 + u[0] * off; let fl = 250 + ((R() * 8) | 0) * 10; if (low) { let g = 0; for (let q = 0; q < 330e3; q += 5e3) g = Math.max(g, hnear(x + u[0] * q, z + u[1] * q)); fl = Math.min(fl, Math.ceil((g / FT + 2600) / 1000) * 10); } if (!TIP.f16) return; const T = make('f16', { kind: 'jet', m: 'jet', x, z, y: (fl * 100 + 500) * FT, trk: h, ph: 'seyir', crz: fl * 100 + 500, h1: h }); T.tas = T.v = tasOf(T, 480); show(T); const W = make('f16', { kind: 'jet', m: 'wing', lead: T, x, z, y: T.y, trk: h, ph: 'seyir', crz: T.crz }); T.wing = W; W.ox = 95 * (R() < .5 ? -1 : 1); W.tas = W.v = T.v; M.wing(W, 0); show(W); say(T, 'devir', {}); return T;
  }
  M.jet = (T, dt) => { fly(T, dt, T.h1, T.crz * FT, T.crz < 16000 ? 400 : 480); T.n1 = 88; if (now > (T.dmT || 0)) { const w = T.wing; T.renk = 1; T.duman = now + rr(9, 22); if (w) { w.renk = R() < .5 ? 2 : 3; w.duman = T.duman; } T.dmT = T.duman + (T.crz < 16000 ? rr(12, 30) : rr(40, 110)); } };      // coloured smoke now and then
  M.wing = (T, dt) => { const L = T.lead; if (!L || L.dead) return drop(T); const u = dirv(L.trk), b = L.rol * D2R; T.x = L.x - u[0] * 60 - u[1] * T.ox; T.z = L.z - u[1] * 60 + u[0] * T.ox; T.y = L.y - 6 - Math.sin(b) * T.ox; T.trk = L.trk; T.crab = L.crab; T.rol = L.rol; T.vy = L.vy; T.v = L.v; T.tas = L.tas; T.tk = L.tk; T.n1 = 88; };

  // ------------------------------------------------------------ keeping everybody apart
  const AIRB = { crz: 1, clb: 1, arr: 1, ga: 1, vfr: 1, jet: 1, cap: 1, cav: 1 }, me = { me: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, pr: 9 }, bag = [];
  function prio(T) { return T.me ? 9 : T.m === 'cap' || T.m === 'cav' ? 8 : T.m === 'ga' ? 7 : T.m === 'arr' ? (T.go < T.join + 5e3 ? 6.5 : 4) : T.m === 'crz' ? 5 : T.m === 'jet' ? 1 : T.m === 'vfr' ? 2 : 3; }
  function separate() {
    bag.length = 0; for (const T of list) if (AIRB[T.m]) { T.vx = Math.sin(T.trk * D2R) * T.v; T.vz = -Math.cos(T.trk * D2R) * T.v; T.pr = prio(T); bag.push(T); }
    if (!S.gnd && !S.crash) { me.x = S.x; me.y = S.y; me.z = S.z; me.vx = S.vx; me.vz = S.vz; me.vy = S.vy; bag.push(me); }
    for (let i = 0; i < bag.length; i++) for (let j = i + 1; j < bag.length; j++) {
      const a = bag[i], b = bag[j], dy = b.y - a.y; if (dy > 3000 || dy < -3000) continue; const dx = b.x - a.x, dz = b.z - a.z; if (dx > 42e3 || dx < -42e3 || dz > 42e3 || dz < -42e3) continue; if (a.m === 'cap' && b.me || b.m === 'cap' && a.me || a.m === 'cav' || b.m === 'cav') continue;
      const low = Math.min(a.y, b.y) < 4600, vfr = a.m === 'vfr' || b.m === 'vfr', same = a.m === 'arr' && b.m === 'arr' && a.c === b.c; if (same && a.go < a.join + 2500 && b.go < b.join + 2500 && a.E !== b.E) continue; const SH = vfr ? 1700 : same && a.E === b.E ? 3400 : low ? 5000 : 9200, SV = vfr ? 230 : 320, vx = b.vx - a.vx, vz = b.vz - a.vz, vv = vx * vx + vz * vz || 1e-6, r2 = dx * dx + dz * dz, tc = -(dx * vx + dz * vz) / vv; let t0 = 0, t1 = 0; const H = vfr ? 60 : low ? 90 : 130;
      if (r2 > SH * SH) { if (tc < 0) continue; const m2 = r2 - tc * tc * vv; if (m2 > SH * SH) continue; const q = Math.sqrt((SH * SH - m2) / vv); t0 = tc - q; t1 = tc + q; if (t0 > H) continue; } else t1 = Math.max(6, tc + Math.sqrt(Math.max(0, SH * SH - Math.max(0, r2 - tc * tc * vv)) / vv)); t1 = Math.min(t1, H);
      // heights at entry and exit of the conflict zone; an aircraft stops at its own target
      const ya0 = at(a, t0), ya1 = at(a, t1), yb0 = at(b, t0), yb1 = at(b, t1), d0 = yb0 - ya0, d1 = yb1 - ya1; if (d0 > SV && d1 > SV || d0 < -SV && d1 < -SV) continue;
      let L = a, O = b; if (a.pr > b.pr || a.pr === b.pr && (a.id || 0) < (b.id || 0)) { L = b; O = a; } const now1 = Math.sqrt(r2);
      // the one with less right of way stays above or below; when it is level it also turns away
      const up = L.y - O.y > 60 ? true : L.y - O.y < -60 ? false : L.m === 'clb' ? false : L.m === 'arr' ? true : (O.vy || 0) <= 0, oy0 = Math.min(O.y, at(O, t1)), oy1 = Math.max(O.y, at(O, t1)), gr = msa(L.x, L.z) + 60; L.sepN = (L.sepN || 0) + 1;
      if (up || oy0 - SV < gr && L.m !== 'vfr') L.cap = { t: now + 14, lo: oy1 + SV + 15, hi: 1e5 }; else L.cap = { t: now + 14, lo: -1e5, hi: Math.max(oy0 - SV - 15, L.m === 'vfr' ? L.gt + 120 : gr) }; const gap = Math.abs(L.y - O.y);
      if (gap < SV - 30 && L.m !== 'arr' || L.m === 'vfr' || gap < SV - 30 && t0 < 45 && L.m === 'arr' && L.go > L.join + 9e3 && !same) { const cr = Math.sign((O.x - L.x) * -Math.cos(L.trk * D2R) * -1 - (O.z - L.z) * Math.sin(L.trk * D2R)) || 1, ov = Math.abs(wrap180(O.me ? S.trk - L.trk : O.trk - L.trk)); if (!L.offT || L.offT < now) L.off = ov < 60 && now1 > SH * .6 ? 25 * side(L, O) : 35 * side(L, O); L.offT = now + (vfr ? 12 : 8); }
    }
  }
  /** side to turn to so that the other passes further away */
  function side(L, O) { const u = dirv(L.trk), dx = O.x - L.x, dz = O.z - L.z, r = -dx * u[1] * -1 + 0, l = dx * -u[1] + dz * u[0], rvx = (O.vx || 0) - L.vx, rvz = (O.vz || 0) - L.vz, t = clamp(-(dx * rvx + dz * rvz) / (rvx * rvx + rvz * rvz || 1), 0, 120), mx = dx + rvx * t, mz = dz + rvz * t, ml = mx * -u[1] + mz * u[0]; return Math.abs(ml) > 200 ? -Math.sign(ml) : l > 0 ? -1 : 1; }
  /** expected height after t seconds, m */
  function at(T, t) { const y = T.y + (T.vy || 0) * t; if (T.me) return y; if (T.m === 'crz' || T.m === 'clb' || T.m === 'ga') { const c = T.crz * FT; return T.vy > 0 ? Math.min(y, Math.max(c, T.y)) : T.vy < 0 && T.y > c - 30 ? Math.max(y, c) : y; } return Math.max(y, 0); }

  // ------------------------------------------------------------ population
  const NMIN = [0, 8, 15, 22], NMAX = [0, 14, 26, 38], AKF = [0, .5, .85, 1.15];
  const dayF = () => { const t = WX.tod; return clamp(.22 + .78 * sstep(4.6, 7.2, t) * (1 - .62 * sstep(21.5, 24, t)), .22, 1) * (1 + .18 * Math.exp(-Math.pow(t - 8.5, 2)) + .18 * Math.exp(-Math.pow(t - 19, 2) / 2)); }, sezon = k => ['LTAI', 'LTFE', 'LTBS'].includes(k) ? .45 + .75 * sstep(100, 170, WX.doy) * (1 - sstep(270, 310, WX.doy)) : 1;
  const airborne = () => { let n = 0; for (const T of list) if (!T.gnd && T.kind !== 'balon') n++; return n; };
  /** a fitting type for a route */
  function typeOf(c, to) { const W = AKIS[c.icao] || [5, .05, .1], p = yer(to), D = p ? hyp(p[0] - c.a.x, p[1] - c.a.z) / NM : 300, k = YER[to] ? YER[to][4] : 0, big = c.a.rwys[0].len > 2700, u = R(); if (D < 330 && u < W[2] * (D < 230 ? 2.2 : 1) && AC.at76) return 'at76'; if (R() < .035 && AC.glf6) return 'glf6'; if (big && (k === 3 ? R() < .75 : R() < W[1] * (k ? .5 : .28))) { const v = R(), hub = ['LTFM', 'LTAI', 'LTAC'].includes(c.icao); return v < .38 ? 'b77w' : v < .76 ? 'a359' : v < .88 && hub ? 'a388' : 'b748'; } return R() < .52 ? 'a20n' : 'b738'; }
  function newDest(T, c) { const l = [], ap = Object.keys(APTS).filter(k => k !== c.icao && hyp(APTS[k].x - c.a.x, APTS[k].z - c.a.z) > 110e3); for (const k of ap) l.push([k, (AKIS[k] || [4])[0]]); for (const k in YER) l.push([k, YER[k][3] * (c.icao === 'LTFM' ? 2.2 : 1) * (YER[k][4] === 1 ? 1.6 : 1)]); const ok = l.filter(([k]) => { const p = yer(k), D = hyp(p[0] - c.a.x, p[1] - c.a.z) / NM; return T.p.prop ? D < 330 : wide(T.type) ? D > 420 || APTS[k] && D > 200 && R() < .2 : D < 1700; }); let s = 0; for (const q of ok) s += q[1]; let u = R() * s; for (const q of ok) if ((u -= q[1]) <= 0) { T.to = q[0]; break; } if (!T.to || T.to === c.icao) T.to = c.icao === 'LTAC' ? 'LTFM' : 'LTAC'; toDest(T); }
  function newOrig(c) { const T = { p: TIP.b738, type: 'b738' }; newDest(T, c); return T.to; }
  const farFrom = (x, y, z, m, dy = 900) => hyp(x - S.x, z - S.z) > m || Math.abs(y - S.y) > dy;
  /** an arrival that lands in about t seconds; id = runway end or '' */
  function newArr(c, t, id, first) {
    if (!c.land.length) return null; const from = newOrig(c), p = yer(from), type = typeOf(c, from), b = GEO.brg(c.a.x, c.a.z, p[0], p[1]) + rr(-14, 14), u = dirv(b), D = rr(98, 112) * NM, x = c.a.x + u[0] * D, z = c.a.z + u[1] * D, T = make(type, { from, to: c.icao, x, z, y: 9000, trk: wrap360(b + 180) }); T.crz = enrFL(T, p[0], p[1]); if (hyp(p[0] - c.a.x, p[1] - c.a.z) < 260 * NM) T.crz = Math.min(T.crz, 26000); if (!startArr(T, c, id)) { drop(T); return null; }
    // forward along the path to the place where he should be now
    let g = T.G[0]; if (t < eta(T, g)) { let lo = 0, hi = g; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (eta(T, m) < t) lo = m; else hi = m; } g = lo; } if (first === 0) g = Math.min(g, T.G[0] - 100);
    let i = 0; while (i < T.P.length - 2 && T.G[i + 1] > g) i++; const f = clamp((T.G[i] - g) / (T.G[i] - T.G[i + 1] || 1), 0, 1), A = T.P[i], B = T.P[i + 1]; T.i = i; T.x = lerp(A[0], B[0], f); T.z = lerp(A[1], B[1], f); T.trk = T.hdg = GEO.brg(A[0], A[1], B[0], B[1]); T.go = g; T.y = Math.max(Math.min(altArr(T, g), T.crz * FT), g > T.join + 1500 ? Math.min(msa(T.x, T.z), T.crz * FT + 2000) : 0); air1(T); T.tas = tasOf(T, vArr(T, g)); T.v = T.tas; T.vy = g < T.join ? -T.v * GS : T.y > T.crz * FT - 5 ? 0 : -T.v * .05; const q = g / NM; T.flapPos = q < 5 ? 1 : q < 9 ? .5 : 0; T.gearPos = q < 4.5 ? 1 : 0; T.eta = T.sta = now + eta(T); T.ph = q < 9 ? 'final' : q < 26 ? 'yaklaşma' : T.y > T.crz * FT - 90 ? 'seyir' : 'alçalma'; T.est = q < 3.2 ? 1 : 0; show(T);
    if (!farFrom(T.x, T.y, T.z, first ? 8500 : 26e3)) { drop(T); return null; } for (const o of list) if (o !== T && !o.gnd && o.kind !== 'balon' && hyp(o.x - T.x, o.z - T.z) < 7000 && Math.abs(o.y - T.y) < 330) { drop(T); return null; } return T;
  }
  /** a departure already in the climb, D metres from the airport, or (D = 0) on the runway */
  function newDep(c, D) {
    if (!c.dep.length) return null; const E = pick(c.dep), T0 = { p: TIP.b738, type: 'b738' }; newDest(T0, c); const type = typeOf(c, T0.to), T = make(type, { from: c.icao, to: T0.to, c, E, rwy: E.id, gnd: !D, x: E.r.x, z: E.r.z, y: E.el, m: 'line', ph: 'bekleme', gearPos: 1 }); toDest(T); T.crz = enrFL(T, T.dx, T.dz); T.gy0 = E.el;
    if (!D) { T.t = 0; T.s = 70; const p = E.P(-70, 0); T.x = p[0]; T.z = p[1]; T.y = GEO.plane(c.a, T.x, T.z) + T.yG; T.hdg = T.trk = E.h; strip(c, E).by = T; T.h = 0; show(T); return T; }
    const p = E.P(-E.len, 0), h = GEO.brg(p[0], p[1], T.dx, T.dz), u = dirv(h); T.x = p[0] + u[0] * D; T.z = p[1] + u[1] * D; T.y = Math.min(E.el + 700 + D * (T.p.prop ? .045 : .062), T.crz * FT); if (T.y < msa(T.x, T.z)) { drop(T); return null; } T.gnd = false; T.trk = T.hdg = h; T.m = 'clb'; T.free = 1; T.tT = 0; T.h0 = E.h; T.h1 = h; T.gearPos = 0; air1(T); T.alt = T.y / FT; T.tas = T.v = tasOf(T, T.alt > 10000 ? T.p.ias[1] : 240); T.vy = climbOf(T) * .8; T.ph = 'tırmanış'; show(T);
    if (!farFrom(T.x, T.y, T.z, 9000)) { drop(T); return null; } for (const o of list) if (o !== T && !o.gnd && hyp(o.x - T.x, o.z - T.z) < 9000 && Math.abs(o.y - T.y) < 330) { drop(T); return null; } return T;
  }
  /** a cruise flight whose way passes the player */
  function newOver(inside, tip) {
    const ks = Object.keys(YER).filter(k => YER[k][4] > 1).concat(Object.keys(APTS)); for (let q = 0; q < 30; q++) {
      const a = pick(ks), b = pick(ks), A = yer(a), B = yer(b), L = hyp(A[0] - B[0], A[1] - B[1]); if (a === b || L < 380e3) continue; const u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], s = (S.x - A[0]) * u[0] + (S.z - A[1]) * u[1], l = (S.x - A[0]) * -u[1] + (S.z - A[1]) * u[0]; if (s < 100e3 || s > L - 100e3 || Math.abs(l) > 330e3) continue; if (Math.abs(l) > 120e3 && R() < .5) continue;
      const D = L / NM, type = tip || (D > 1500 && R() < .75 ? ['b77w', 'a359', 'a359', 'b748', 'a388'][(R() * 5) | 0] : R() < .06 ? 'glf6' : R() < .5 ? 'a20n' : 'b738'), ll = clamp(l, -95e3, 95e3) * rr(.2, 1) + rr(-25e3, 25e3), W = Math.sqrt(Math.max(1, 160e3 * 160e3 - ll * ll)), s0 = inside ? rr(-W, W * .8) : -W, x = S.x + u[1] * ll + u[0] * s0, z = S.z - u[0] * ll + u[1] * s0, h = GEO.brg(0, 0, u[0], u[1]), T = make(type, { from: a, to: b, m: 'crz', x, z, trk: h, hdg: h, y: 10000 });
      T.dx = x + u[0] * 9e5; T.dz = z + u[1] * 9e5; const l0 = R(); if (APTS[b] && Math.abs(l) < 30e3) toDest(T); T.crz = enrFL(T, T.dx, T.dz); if (T.crz < 29000 && !T.p.prop) T.crz = Math.round(rr(30, 38)) * 1000; T.y = T.crz * FT; air1(T); T.tas = T.v = tasOf(T, T.p.ias[1]); T.vy = 0; T.con = conOf(T); show(T); let bad = !farFrom(T.x, T.y, T.z, inside ? 12e3 : 25e3, 700) || T.y < msa(x, z) + 300; for (const o of list) if (o !== T && !o.gnd && Math.abs(o.y - T.y) < 330) { const dx = o.x - T.x, dz = o.z - T.z, vx = Math.sin(o.trk * D2R) * o.v - u[0] * T.v, vz = -Math.cos(o.trk * D2R) * o.v - u[1] * T.v, t = clamp(-(dx * vx + dz * vz) / (vx * vx + vz * vz || 1), 0, 600); if (hyp(dx + vx * t, dz + vz * t) < 11e3) bad = true; } if (bad) { drop(T); continue; } return T;
    } return null;
  }
  /** how well a contrail lasts at a height today, 0..1: moist layers change slowly with height and from day to day */
  function conOf(T) { const f = T.y / FT / 1000, w = 1 - sstep(-46, -39, T.oat); if (f < 25 || !w) return 0; const s = (WX.doy * 1.7 + (WX._seed || 0) % 97) % 50, hum = .5 + .34 * Math.sin(f * .62 + s) + .22 * Math.sin(f * 1.31 + s * 2.1) + (WX.cl.some(c => c.k === 'ci') ? .2 : 0) - (WX.id === 'acik' ? .06 : 0); return w * clamp(.12 + hum, .1, 1); }

  function hash() { const F = flt(); let h = 2166136261 ^ ((WX.doy | 0) * 7919) ^ (seedN * 104729), s = F ? [F.no, F.from, F.to, F.dep, F.tohum, F.type].join() : 'menu'; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  const menuOn = () => typeof MAIN !== 'undefined' && MAIN.mode === 'menu';
  function clear() { jobs.length = 0; wait.clear(); for (const T of list) { T.dead = 1; if (T.mo) { give(T.mo); T.mo = null; } } list.length = 0; for (const k in cs) delete cs[k]; api.watch = null; tc0(); wkN.length = 0; ev = null; usedNo.clear(); picClear(); }
  function flow() { let L = 0; for (const k in cs) { const c = cs[k], f = (AKIS[k] || [4])[0] * dayF() * sezon(k); c.f = f; L += f * .5; } const room1 = Math.max(4, NMAX[api.yogun | 0] - 7), s = Math.min(1, room1 / Math.max(1, L)); for (const k in cs) cs[k].f *= s * AKF[api.yogun | 0]; }
  const ready = k => typeof AIRPORT === 'undefined' || !AIRPORT.active || AIRPORT.active.includes(k);
  const wait = new Set();
  function* newCtl(k) { const a = APTS[k]; if (!ENDS[k]) ENDS[k] = a.rwys.map(r => endOf(a, r)); for (const e of ENDS[k]) { joinOf(e); yield 0; } wait.delete(k); ctl(k); }
  /** next departure from the stands of an airport */
  function* leave(c, gapT) { const s = c.site, L = Object.values(s.occ).filter(T => T.m === 'park' && T.rest < now); let ok = false; for (let q = 0; q < 3 && !ok; q++) { ok = yield* sendOut(s, pick(L)); yield 0; } c.nD = now + (ok ? gapT * rr(.55, 1.3) : 12); }
  function reach(first) { for (const k in APTS) { const a = APTS[k], d = hyp(a.x - S.x, a.z - S.z); if (d < 135e3) { if (cs[k] || first) ctl(k); else if (!wait.has(k)) { wait.add(k); jobs.push(newCtl(k)); } } else if (cs[k] && d > 175e3 && !list.some(T => T.c === cs[k])) { endSite(cs[k]); delete cs[k]; } } for (const k in cs) { const c = cs[k], d = hyp(c.a.x - S.x, c.a.z - S.z); c.D = d; if (!c.site && (d < 42e3 && (first || ready(k)) || d < 15e3)) { if (first) finish(makeSite(c)); else jobs.push(makeSite(c)); } else if (d > 62e3 && c.site) endSite(c); } }
  function populate() {
    clear(); R = rng(hash()); now = 1000; booted = true; px = S.x; pz = S.z; const y = api.yogun | 0; if (!y) { reach(1); if (balonTuru()) sabah(); return; } reach(1); flow(); const menu = menuOn();
    if (!menu) for (const k in cs) {
      const c = cs[k]; config(c, true); const [ml] = mine(c), gapT = 3600 / Math.max(.5, c.f), P = ml ? player(c, endId(c, ml)) : null; const tk = {}; if (P && P.eta - now > 175 && P.eta - now < 460 && R() < .75) { const u = P.eta - now - rr(106, 128); if (newArr(c, u, ml, 1)) tk[endId(c, ml).key] = u; } // somebody ahead of the player on the final
      for (let t = gapT * rr(.15, .8); t < 1500; t += gapT * rr(.6, 1.45)) { const E = pick(c.land); let u = Math.max(t, (tk[E.key] || 0) + 112); if (P && E.id === ml) { if (u + now > P.eta - 125 && u + now < P.eta + 140) u = P.eta - now + 145; } const T = newArr(c, u, E.id, 1); if (T) tk[E.key] = u; }
      for (let t = gapT * rr(.3, 1); t < 760; t += gapT * rr(.6, 1.5)) newDep(c, 9000 + t * 165); c.nA = now + gapT * rr(.3, 1); c.nD = now + rr(10, 60);
    }
    const no = [0, 4, 7, 10][y]; for (let i = 0; i < no; i++) newOver(1); if (R() < .5) newOver(1, 'a388'); for (let i = 0; i < 16 && airborne() < NMIN[y] * (.5 + .5 * dayF()); i++) newOver(1); const day = WX.sun.el > -3 && WX.vis > 6000 && WX.th < .5; if (day && !menu) { for (let i = 0; i < [0, 2, 3, 5][y]; i++) newVfr(i % 2 ? 'c172' : 'heli'); amfiWish(1); }
    sabah(); tEn = now + rr(60, 200); tVfr = now + rr(120, 400); tFig = now + rr(100, 1500); sequence1(); separate(); show1();
  }
  const show1 = () => { for (const T of list) show(T); }, sequence1 = () => { for (const k in cs) sequence(cs[k]); };
  const amfiWish = p => { if (WX.doy > 150 && WX.doy < 278 && WX.sun.el > 3 && WX.th < .5 && WX.rain < .2 && WX.vis > 7000 && !list.some(T => T.kind === 'amfi') && (R() < p * .8 || typeof WORLD !== 'undefined' && WORLD.yangin && WORLD.yangin.own)) for (let i = 0; i < 36 && !newAmfi(i < 24 ? 32e3 : 1e9); i++); };
  /** balloons over Kapadokya: first light until about two hours after sunrise, only in calm weather */
  function sabah(force) { const c = GEO.xz(GOREME[0], GOREME[1]), ok = force || WX.tod < 11 && WX.sun.el > -5 && WX.sun.el < 24 && WX.wind < 11 && WX.rain < .05 && WX.snow < .05 && WX.vis > 2500 && hyp(c[0] - S.x, c[1] - S.z) < 95e3, any = list.some(T => T.kind === 'balon'); if (ok && !any && (api.yogun || balonTuru())) { balloons([20, 32, 56, 80][api.yogun | 0]); yolBalon(34); } else if (!ok && any && (WX.sun.el > 30 || hyp(c[0] - S.x, c[1] - S.z) > 120e3)) for (const T of [...list]) if (T.kind === 'balon' && T.d > 12e3) drop(T); }
  function manage() {
    reach(); flow(); const y = api.yogun | 0, n = airborne(), menu = menuOn(); if (!y) { for (const T of [...list]) if (T.kind !== 'balon' && !T.gnd && T.d > 12e3 && !T.ev) drop(T); return; }
    for (const T of [...list]) if (!T.gnd && !T.ev && (T.d > R_OUT || T.kind === 'jet' && T.d > 172e3 && now - T.born > 60) && !(T.m === 'arr' && T.d < 230e3)) drop(T); for (const k in cs) { config(cs[k]); if (cs[k].f === undefined) cs[k].f = 2; }
    if (!menu && jobs.length < 30) for (const k in cs) jobs.push(field(cs[k]));
    jobs.push(others(menu));
  }
  function* field(c) {
      const y = api.yogun | 0, n = airborne(), gapT = 3600 / Math.max(.5, c.f); if (cs[c.icao] !== c) return; if (now > c.nA) { c.nA = now + gapT * rr(.6, 1.4); if (n < NMAX[y] + 6) if (!newArr(c, 1e9, '', 0)) { yield 0; newArr(c, 1e9, '', 0); } yield 0; }
      if (now > c.nD) {
        if (c.site) { const s = c.site, out = s.mv.filter(T => T.k === 'out').length, L = Object.values(s.occ).filter(T => T.m === 'park' && T.rest < now); if (out < (c.dep.length > 1 ? 4 : 3) && L.length) { c.nD = now + 60; jobs.push(leave(c, gapT)); } else c.nD = now + 15; }
        else if (n < NMAX[y] + 6 && c.D > 45e3) { const E = pick(c.dep); if (mayGo(c, E, null)) { const T = newDep(c, 0); if (T && T.E !== E && strip(c, T.E).by !== T) drop(T); c.nD = now + gapT * rr(.6, 1.4); } else c.nD = now + 20; }
      }
  }
  function* others(menu) {
    const y = api.yogun | 0, n = airborne();
    if (now > tEn) { tEn = now + [0, 330, 190, 130][y] * rr(.6, 1.4) * clamp((n - 2) / NMIN[y], .1, 1); if (n < NMAX[y] + 8) newOver(0); yield 0; }
    if (!menu && now > tVfr) { tVfr = now + rr(200, 500); if (WX.sun.el > -3 && WX.vis > 6000 && WX.th < .5) { const v = list.filter(T => T.m === 'vfr' && T.d < 90e3).length; if (v < [0, 2, 3, 5][y]) newVfr(R() < .5 ? 'c172' : 'heli'); yield 0; amfiWish(.35); } yield 0; }
    if (!menu && now > tFig) { tFig = now + rr(900, 2600); if (WX.vis > 8000 && !list.some(T => T.kind === 'jet')) newJets(); } sabah();
  }

  // ------------------------------------------------------------ TCAS II
  // height limit ft, then for the advisory: tau s, distance nm, height ft; for the resolution: tau, distance, height, wanted miss distance ft
  const SL = [[2350, 25, .33, 850, 15, .2, 600, 300], [5000, 30, .48, 850, 20, .35, 600, 300], [10000, 40, .75, 850, 25, .55, 600, 350], [20000, 45, 1, 850, 30, .8, 600, 400], [42000, 48, 1.3, 850, 35, 1.1, 700, 600], [99999, 48, 1.3, 1200, 35, 1.1, 800, 700]];
  const tcas = { lvl: 0, t: null, vs: null, relAlt: 0, rng: 0, trend: 0, dir: 0 }; function tc0() { tcas.lvl = 0; tcas.t = null; tcas.vs = null; tcas.dir = 0; tcas.weak = 0; } let taEnd = 0;
  const TCOK = { b738: 1, a20n: 1, b77w: 1, a359: 1, b748: 1, a388: 1, at76: 1, glf6: 1 };
  function watchTcas(dt) {
    if (S.gnd || S.crash || !TCOK[S.type] || S.ra < 400) { if (tcas.lvl) { BUS.emit('tcas', { k: 'clear', dir: 0, t: tcas.t }); tc0(); } return; }
    const L = S.alt < 2350 || S.ra < 2350 ? SL[0] : SL.find(q => S.alt < q[0]), oldT = tcas.t; let best = null, bl = 0, bt = 1e9;
    for (const T of list) {
      if (T.gnd || T.kind === 'balon' || T.d > 28e3) continue; const a = T.alt - S.alt; if (a > 6000 || a < -6000) continue; const dx = (T.x - S.x) / NM, dz = (T.z - S.z) / NM, r = Math.sqrt(dx * dx + dz * dz) || 1e-3, vx = (Math.sin(T.trk * D2R) * T.v - S.vx) / NM, vz = (-Math.cos(T.trk * D2R) * T.v - S.vz) / NM, rd = (dx * vx + dz * vz) / r, vr = (T.vs - S.vs) / 60, test = (tau, dm, zt, hmd) => { if (rd > 0 && r > dm) return 0; const t = r <= dm ? 0 : (r - dm * dm / r) / -rd; if (t > tau) return 0; const vt = a * vr < 0 ? -a / vr : 1e9; if (Math.abs(a) > zt && vt > tau) return 0; if (hmd) { const vv = vx * vx + vz * vz || 1e-9, tc = Math.max(0, -(dx * vx + dz * vz) / vv); if (hyp(dx + vx * tc, dz + vz * tc) > dm * 1.35) return 0; } return Math.max(.1, t); };
      const vv = vx * vx + vz * vz || 1e-9, tc = clamp(-(dx * vx + dz * vz) / vv, 0, 60), ra = S.ra > 1000 && (T !== oldT || tcas.lvl < 2 || rd < 0 || r < L[5]) ? test(L[4], L[5], L[6], 1) : 0; if (ra && (bl < 2 || tc < bt)) { best = T; bl = 2; bt = tc; T.tcT = tc; } else if (bl < 2) { const ta = test(L[1], L[2], L[3], 0); if (ta && (bl < 1 || ta < bt)) { best = T; bl = 1; bt = ta; } }
    }
    if (tcas.lvl === 2 && bl < 2 && oldT && !oldT.dead) { const dx = oldT.x - S.x, dz = oldT.z - S.z, vx = Math.sin(oldT.trk * D2R) * oldT.v - S.vx, vz = -Math.cos(oldT.trk * D2R) * oldT.v - S.vz; if ((tcas.hold -= dt) > 0 || dx * vx + dz * vz < 0 && oldT.d < 7000) { best = oldT; bl = 2; bt = Math.max(1, -(dx * vx + dz * vz) / (vx * vx + vz * vz || 1)); } }
    if (!bl) { if (tcas.lvl === 1 && (taEnd += dt) < 3 && oldT && !oldT.dead) { rel(oldT); return; } if (tcas.lvl) { const t = tcas.t; BUS.emit('tcas', { k: 'clear', dir: 0, t }); if (t) t.rag = null; tc0(); } return; } taEnd = 0; const T = best; rel(T);
    if (bl === 1) { if (tcas.lvl !== 1 || oldT !== T) { tcas.lvl = 1; tcas.t = T; tcas.vs = null; tcas.dir = 0; BUS.emit('tcas', { k: 'ta', dir: Math.sign(tcas.relAlt) || 1, t: T }); } return; }
    // resolution: compare what climbing and descending would give at the closest point
    const t = Math.max(bt, 6), A = L[7], iv = T.rag ? 0 : T.vs / 60, up = v => { const d = 4.5, w = Math.max(v, S.vs) / 60; return S.vs / 60 * Math.min(d, t) + w * Math.max(0, t - d) - (tcas.relAlt + iv * t); }, dn = v => { const d = 4.5, w = Math.min(-v, S.vs) / 60; return (tcas.relAlt + iv * t) - S.vs / 60 * Math.min(d, t) - w * Math.max(0, t - d); }; let dir = tcas.lvl === 2 && oldT === T ? tcas.dir : 0, neu = !dir;
    if (neu) { const u = up(1500), d = S.ra < 1450 ? -1e9 : dn(1500), nc = tcas.relAlt > 0 ? -1 : 1; dir = (nc > 0 ? u : d) >= A ? nc : u >= d ? 1 : -1; tcas.hold = 5; tcas.weak = 0; }
    const lev = dir > 0 ? S.vs >= -100 && tcas.relAlt < 0 && -(tcas.relAlt + Math.max(0, iv) * t) >= A || up(0) >= A && S.vs > -200 && tcas.relAlt < -A * .5 : dn(0) >= A && S.vs < 200 && tcas.relAlt > A * .5 || tcas.relAlt > 0 && tcas.relAlt + Math.min(0, iv) * t >= A && S.vs <= 100, now2 = dir > 0 ? up(1500) : dn(1500); if (lev && Math.abs(tcas.relAlt) > A) tcas.weak = 1; const k = tcas.weak || neu && lev ? 0 : !neu && now2 < A * .55 && t < 16 && !(dir < 0 && S.ra < 1800) ? 2 : 1, B = k === 0 ? [0, 4500] : k === 2 ? [2500, 4400] : [1500, 2000]; if (!tcas.vs) tcas.vs = [0, 0]; tcas.vs[0] = dir > 0 ? B[0] : -B[1]; tcas.vs[1] = dir > 0 ? B[1] : -B[0]; tcas.dir = dir; T.rag = { d: -dir, t: now + 14 }; if (T.m === 'cap') { T.m = 'cav'; T.t0 = now; }
    if (tcas.lvl !== 2 || oldT !== T) { tcas.lvl = 2; tcas.t = T; BUS.emit('tcas', { k: 'ra', dir, t: T }); }
  }
  function rel(T) { tcas.rng = T.d / NM; const a = T.alt - S.alt; tcas.relAlt = a; tcas.trend = T.vs > 500 ? 1 : T.vs < -500 ? -1 : 0; }

  // ------------------------------------------------------------ wake turbulence
  const wkN = [], WK = { roll: 0, g: 0 }, WG = [.04, .3, .6, 1, 1.3], WO = [1.5, 1.25, 1, .55, .42];
  function trail(T) { // positions every 3 s for 2.5 minutes, kept while the player is not far
    if (T.d > 32e3 || T.p.w < 1 || T.gnd && !(T.m === 'to')) { if (T.wk) T.wk.n = 0; return; } let w = T.wk; if (!w) w = T.wk = { a: new Float64Array(50 * 4), n: 0, h: 0, t: 0 }; if (now - w.t < 3) return; if (now - w.t > 12) w.n = 0; if (!w.n) { const u = dirv(T.trk), V = T.v; for (let i = 40; i > 0; i--) { const o = w.h * 4; w.a[o] = T.x - u[0] * V * 3 * i; w.a[o + 1] = T.y - (T.vy || 0) * 3 * i; w.a[o + 2] = T.z - u[1] * V * 3 * i; w.a[o + 3] = now - 3 * i; w.h = (w.h + 1) % 50; w.n = Math.min(50, w.n + 1); } if (now - T.born > 20 && T.m !== 'crz') w.n = 0; }
    const o = w.h * 4; w.a[o] = T.x; w.a[o + 1] = T.y; w.a[o + 2] = T.z; w.a[o + 3] = now; w.h = (w.h + 1) % 50; w.n = Math.min(50, w.n + 1); w.t = now;
  }
  function wakeNear() { wkN.length = 0; if (S.gnd && S.gs < 60) return; for (const T of list) if (T.wk && T.wk.n > 2 && T.d < 26e3 && T.y > S.y - 250 && T.y < S.y + 900) wkN.push(T); }
  /** wake at a point: roll −1..1 (right +) and vertical push g (about −.4..+.3), or null */
  function wake(x, y, z) {
    if (!wkN.length) return null; let R1 = 0, G1 = 0; const own1 = WO[(TIP[S.type] || TIP.b738).w];
    for (const T of wkN) { const w = T.wk, a = w.a, b2 = T.span * .39; for (let i = 1; i < w.n; i++) { const o1 = ((w.h - i + 50) % 50) * 4, o0 = ((w.h - i - 1 + 50) % 50) * 4, age = now - a[o1 + 3]; if (age < 4) continue; if (age > 140) break; const ax = a[o0] + T.wx * age, az = a[o0 + 2] + T.wz * age, bx = a[o1] + T.wx * age, bz = a[o1 + 2] + T.wz * age, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz; if (L2 < 1 || L2 > 4e6) continue; const px1 = x - ax, pz1 = z - az, t = (px1 * dx + pz1 * dz) / L2; if (t < 0 || t > 1) continue; const L = Math.sqrt(L2), l = (dx * pz1 - dz * px1) / L; if (l > 130 || l < -130) break; const h = y - (a[o0 + 1] + (a[o1 + 1] - a[o0 + 1]) * t - Math.min(270, 2.1 * age)); if (h > 75 || h < -75) break;
      const s = WG[T.p.w] * own1 * Math.exp(-age / 75) * Math.exp(-h * h / 620), wd = 60 + b2 * 6; R1 += s * (Math.exp(-(l + b2) * (l + b2) / wd) - Math.exp(-(l - b2) * (l - b2) / wd)); G1 += s * (.22 * Math.exp(-(Math.abs(l) - b2 * 2) * (Math.abs(l) - b2 * 2) / (wd * 2)) - .38 * Math.exp(-l * l / (b2 * b2 + 20))); break; } }
    if (Math.abs(R1) < .015 && Math.abs(G1) < .015) return null; WK.roll = clamp(R1, -1, 1); WK.g = clamp(G1, -.5, .4); return WK;
  }

  // ------------------------------------------------------------ situations made for the player; all leave him a way out
  M.cap = (T, dt) => { // meets the player: aims at the place where he will be
    const t = T.tm - now, X = S.x + S.vx * t, Z = S.z + S.vz * t, D = hyp(X - T.x, Z - T.z); if (t < 20 || S.gnd) { T.m = 'cav'; T.t0 = now; return; } T.tas = clamp(D / t, 90, 260); T.trk = wrap360(T.trk + clamp(wrap180(GEO.brg(T.x, T.z, X, Z) - T.trk), -3 * dt, 3 * dt)); T.rol = 0; const y = S.y + S.vy * Math.min(t, 40) + T.dy * clamp((t - 24) / 45, 0, 1); T.v = T.tas; T.vy = approach(T.vy || 0, clamp((y - T.y) / 5, -11, 11), 1.5 * dt); T.x += Math.sin(T.trk * D2R) * T.v * dt; T.z -= Math.cos(T.trk * D2R) * T.v * dt; T.y += T.vy * dt; T.crab = 0; T.crz = T.alt; };
  M.cav = (T, dt) => { fly(T, dt, T.trk, T.y + (T.rag ? 0 : clamp(T.crz * FT - T.y, -200, 200)), clamp(T.ias, 160, 300)); if (now - T.t0 > 55 && T.d > 6000) { T.m = 'crz'; T.rag = null; T.ev = 0; T.h1 = T.trk; T.tT = 0; T.crz = Math.max(enrFL(T, T.x + dirv(T.trk)[0] * 5e5, T.z + dirv(T.trk)[1] * 5e5) * 0 + Math.round(T.alt / 1000) * 1000, Math.ceil(msa(T.x, T.z) / FT / 1000) * 1000); T.to = ''; T.dx = T.x + dirv(T.trk)[0] * 9e5; T.dz = T.z + dirv(T.trk)[1] * 9e5; } };
  /** stuck on the runway with the player on the approach; gone as soon as he has gone around or is close to the ground */
  M.dolu = (T, dt) => { const E = T.E, st = strip(T.c, E), P = E.pl; T.lt.beacon = 1; T.lt.strobe = 1; T.n1 = 24; st.by = T; phase(T, 'iniş'); const [d] = E.st(S.x, S.z), away = S.gnd || d < -300 || S.ra > 600 && S.vs > 700 && d < 9000 || hyp(S.x - T.x, S.z - T.z) > T.d0 + 9e3, low = !S.gnd && S.ra < 130 && d < 900; if (away || low) T.git = 1; if (T.git) { T.t += dt; T.v = approach(T.v, low || S.gnd ? 16 : 9, 2 * dt); T.hdg = T.trk = wrap360(E.h + clamp(T.lat * 1.2, 0, 60)); const u = dirv(T.trk); T.x += u[0] * T.v * dt; T.z += u[1] * T.v * dt; T.lat = E.st(T.x, T.z)[1]; T.y = GEO.plane(E.a, T.x, T.z) + T.yG; if (T.lat > 70 || T.t < 60 && (T.lat = Math.max(T.lat, .1) + T.v * dt * .3) > 78) { offStrip(T.c, E, T); if (T.lat > 70 && hyp(S.x - T.x, S.z - T.z) > 1500 || T.lat > 170) drop(T); } } else T.v = 0; };
  function olay(k) {
    if (!S || S.crash) return false; if (!booted) populate(); const F = flt();
    if (k === 'capraz') {
      if (S.gnd || S.ra < 1700 || !TCOK[S.type]) return false; const t = 82, sd = R() < .5 ? 1 : -1, h = wrap360(S.trk + 180 - sd * rr(45, 105)), u = dirv(h), v = S.alt > 10000 ? 225 : 130, X = S.x + S.vx * t, Z = S.z + S.vz * t, hi = msa(X - u[0] * v * t, Z - u[1] * v * t) > S.y - 400, dy = (hi || S.ra < 4000 || R() < .5 ? 1 : -1) * 420, T = make(R() < .5 ? 'a20n' : 'b738', { m: 'cap', ev: 1, x: X - u[0] * v * t, z: Z - u[1] * v * t, y: S.y + dy, trk: h, hdg: h, ph: S.ap && S.vs < -300 ? 'tırmanış' : 'seyir', tm: now + t, dy, from: '', to: pick(['LTAC', 'LTAI', 'ECN', 'OTP']) }); T.tas = T.v = v; T.crz = T.y / FT; T.con = conOf(T); for (const o of [...list]) if (o !== T && !o.gnd && o.kind !== 'balon' && hyp(o.x - S.x, o.z - S.z) < 26e3 && Math.abs(o.y - S.y) < 1300 && o.d > 5000) drop(o); show(T); return true;
    }
    const c = F && ctl(F.divIcao || F.to), E = c && endId(c, F.rwyTo);
    if (k === 'pistdolu') {
      if (!E || S.gnd) return false; const [d] = E.st(S.x, S.z); if (d < 2400 || d > 60 * NM) return false; for (const T of [...c.seq[E.id]]) if (T.go < d) drop(T); const st = strip(c, E); if (st.by) drop(st.by); const s = E.len * .5, p = E.P(-s, 0), type = AC.at76 && R() < .3 ? 'at76' : R() < .5 ? 'a20n' : 'b738', T = make(type, { m: 'dolu', ev: 1, c, E, rwy: E.id, to: c.icao, from: 'OTP', gnd: true, gearPos: 1, flapPos: 1, x: p[0], z: p[1], y: GEO.plane(c.a, p[0], p[1]) + dim(type)[2], hdg: E.h, trk: E.h, ph: 'iniş', t: 0, lat: 0, s, d0: d + s }); T.lt.land = 0; T.lt.taxi = 1; st.by = T; show(T); return true;
    }
    if (k === 'yavas') {
      if (!E || S.gnd) return false; const P = player(c, E); if (!P || P.d < 9 * NM) return false; const g = P.d - 4.2 * NM, tA = AC.at76 ? 'at76' : 'glf6'; for (const T of [...c.seq[E.id]]) if (T.go < P.d + 3 * NM) drop(T); const T = make(tA, { from: 'ECN', to: c.icao, ev: 1, x: S.x, z: S.z, y: S.y, trk: S.trk, crz: Math.max(6000, S.alt - 500) }); startArr(T, c, E.id); T.ev = 0; const q = Math.min(g, T.G[0] - 200); let i = 0; while (i < T.P.length - 2 && T.G[i + 1] > q) i++; const f = clamp((T.G[i] - q) / (T.G[i] - T.G[i + 1] || 1), 0, 1), A = T.P[i], B = T.P[i + 1]; T.i = i; T.x = lerp(A[0], B[0], f); T.z = lerp(A[1], B[1], f); T.trk = T.hdg = GEO.brg(A[0], A[1], B[0], B[1]); T.go = q; T.y = Math.max(altArr(T, q), q > T.join ? msa(T.x, T.z) : 0); air1(T); T.tas = T.v = tasOf(T, vArr(T, q)); T.slow = 1; show(T); return true;
    }
    if (k === 'gezi') { if (S.gnd && S.gs > 1) return false; const g = GEO.xz(GOREME[0], GOREME[1]); if (hyp(g[0] - S.x, g[1] - S.z) < 60e3 && WX.tod < 12) { if (!list.some(T => T.kind === 'balon')) balloons(26); return true; } const u = dirv(S.trk || S.hdg), r = [-u[1], u[0]], sd = R() < .5 ? 1 : -1; for (let q = 0; q < 6; q++) { const T = newVfr('heli', [S.x + u[0] * (9000 + q * 3000) + r[0] * 3500 * sd, S.z + u[1] * (9000 + q * 3000) + r[1] * 3500 * sd]); if (T) { T.ev = 1; return true; } } return false; }
    return false;
  }

  // ------------------------------------------------------------ the clock
  function tick(dt) {
    if (!(dt > 0) || typeof S === 'undefined' || !S || !GEO) return; if (S.x === 0 && S.z === 0) return; const jump = booted && hyp(S.x - px, S.z - pz) > 4000 + S.gs * KT * dt * 4; if (jump) seedN++; if (!booted || jump) { populate(); return; } px = S.x; pz = S.z; now += dt;
    for (let i = list.length - 1; i >= 0; i--) {
      const T = list[i]; if (!T) continue; if (T.m === 'park') { if ((T.ac = (T.ac || 0) + dt) > 1) { T.ac = 0; const dx = T.x - S.x, dz = T.z - S.z; T.d = Math.sqrt(dx * dx + dz * dz); } continue; }
      T.ac = (T.ac || 0) + dt; if (T.d > 22e3 && T.ac < .3 && T.m !== 'wing') continue; const h = T.ac; T.ac = 0; const f = T.m === 'crz' || T.m === 'balon' ? 1.2 : T.m === 'arr' && T.go < 3000 || T.m === 'to' || T.m === 'push' ? .12 : .4, n = Math.ceil(h / f); for (let k = 0; k < n && !T.dead; k++) M[T.m](T, h / n); if (!T.dead) show(T);
    }
    if ((acc1 += dt) > .5) { watchTcas(acc1); acc1 = 0; wakeNear(); for (const T of list) if (T.m !== 'park') trail(T); for (const k in cs) if (cs[k].site) ahead(cs[k].site); }
    for (const k in cs) { const c = cs[k]; if (now > (c.tS || 0)) { c.tS = now + 1.6 + (c.icao.charCodeAt(3) % 5) * .12; sequence(c); } } if ((acc2 += dt) > 2) { acc2 = 0; separate(); }
    if ((acc3 += dt) > 5) { acc3 = 0; manage(); } else { step(); step(); }
  }
  function reset() { seedN++; booted = false; clear(); }

  // ------------------------------------------------------------ questions
  function near(m = 1e9, ft = 1e9) { const o = []; for (const T of list) if (T.m !== 'park' && T.d < m && Math.abs(T.alt - S.alt) < ft) o.push(T); return o.sort((a, b) => a.d - b.d); }
  function sira(icao, id) { const c = cs[icao], E = c && endId(c, id); if (!E) return []; const P = player(c, E), o = c.seq[id].filter(T => !T.dead).map(T => ({ t: T, nm: T.go / NM, e: T.sta || T.eta || now + eta(T) })); if (P) o.push({ t: null, nm: P.d / NM, e: P.eta }); return o.sort((a, b) => a.e - b.e).map(q => ({ t: q.t, nm: Math.round(q.nm * 10) / 10 })); }
  function pist(icao, id) { const c = cs[icao], E = c && endId(c, id); if (!E) return null; const s = strip(c, E), T = s.by; if (T && !T.dead) return { t: T, neden: T.m === 'roll' || T.m === 'dolu' || T.m === 'taxi' && T.k === 'in' ? 'iniş' : T.m === 'arr' ? 'final' : 'kalkış' }; let b = null, bt = S.gnd ? 62 : 40; for (const e of c.E) if (e.key === E.key) for (const q of c.seq[e.id]) { const t = q.go / Math.max(55, q.v); if (t < bt && !(E.pl && E.pl.eta - now < t)) { bt = t; b = q; } } return b ? { t: b, neden: 'final' } : null; }
  function next(d = 1) { const L = near(90e3); if (!L.length) return api.watch = null; const i = L.findIndex(T => T.id === api.watch); return api.watch = L[i < 0 ? 0 : (i + (d < 0 ? L.length - 1 : 1)) % L.length].id; }
  /** the moving aircraft in front of the player on the ground: {t, d free metres between nose and tail, v its speed m/s} or null */
  const OND = { t: null, d: 0, v: 0 };
  function onumde() { if (!S.gnd) return null; const u = dirv(S.hdg), L = S.ac.len || 40; OND.t = null; let b = 260; for (const T of list) { if (!T.gnd || T.m === 'park' || T.d > 420) continue; const x = T.x - S.x, z = T.z - S.z, f = x * u[0] + z * u[1], r = Math.abs(z * u[0] - x * u[1]); if (f <= 0 || r > 20 + Math.min(T.span, S.ac.span || 36) * .25 + f * .06) continue; const along1 = Math.cos((T.hdg - S.hdg) * D2R), d = f - (L + (Math.abs(along1) > .7 ? T.len : T.span)) * .5; if (d < b) { b = d; OND.t = T; OND.d = d; OND.v = T.v * along1; } } return OND.t ? OND : null; }
  /** aircraft on the ground of an airport, by stand (used by airport.js): {standId: T} */
  const yerde = icao => cs[icao] && cs[icao].site ? cs[icao].site.occ : null;

  // ------------------------------------------------------------ pictures: models near, points of light far away, contrails
  let VV = null, qual = 1, root = null, LP = null, CT = null, BM = [], warmed = null, crT = 0, pickT = 0, blob = null; const pool = [], shown = [], EUL = typeof THREE !== 'undefined' ? new THREE.Euler(0, 0, 0, 'YXZ') : null, M4 = EUL && new THREE.Matrix4(), Qn = EUL && new THREE.Quaternion(), P3 = EUL && new THREE.Vector3(), S3 = EUL && new THREE.Vector3(1, 1, 1), MAXM = [12, 24, 40], N2 = [1, 3, 4], N1 = [0, 1, 2];
  const curve = d => { d -= 30000; return d > 0 ? d * d / 12742000 : 0; }, isCraft = t => ['heli', 'c172', 'amfi', 'balon', 'f16', 'glf6'].includes(t), LMAX = 460;
  // state handed to a model: the same field names as S
  const ST = { ctl: { ail: 0, ele: 0, rud: 0, tiller: 0, gear: 1 }, surf: {}, eng: [0, 1, 2, 3].map(() => ({ n1: 0, on: 1, prop: 0, ff: 0, rev: 0 })), lt: null, gearPos: 1, flapPos: 0, spoil: 0, rev: 0, gnd: true, gs: 0, ias: 0, ra: 0, su: 0, burn: 0, comp: [0, 0, 0] }, ENV = { night: 0, inside: false, shadow: false, view: 'takip', far: true };
  const PVS = 'attribute vec4 aC; attribute float aS; varying vec4 vC; varying float vS; uniform float uDpr;\nvoid main(){ vC = aC; vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.); float h = aC.a > 0. ? 1.5 : 3.4 + 2.6 * clamp(aC.r + aC.g * .5, 0., 1.6); vS = 1. / h; gl_PointSize = clamp(aS * uDpr * h, 1., 120.); p.z += projectionMatrix[3][2] * .004; gl_Position = p; }';
  const PFS = 'varying vec4 vC; varying float vS;\nvoid main(){ float r = length(gl_PointCoord * 2. - 1.); if (r > 1.) discard; if (vC.a > 0.) { float c = 1. - smoothstep(vS * .7, 1., r); gl_FragColor = vec4(vC.rgb * c * vC.a, c * vC.a); return; } float c = smoothstep(vS * 1.3, vS * .5, r), h = pow(1. - r, 2.8) * .38, I = max(vC.r, max(vC.g, vC.b)); vec3 k = mix(vC.rgb, vec3(I), .5 * c * min(I, 1.)); gl_FragColor = vec4(k * (c + h), 0.); }';
  // contrails: one ribbon mesh for everybody. Every corner knows when it was made, so widening, fading and drifting happen in the shader
  const NC = 26, NS = 96;
  const TVS = 'attribute vec3 aD; attribute vec4 aB; attribute vec3 aW; attribute float aH; varying vec3 vT; varying vec3 vP; uniform float uNow, uPx; uniform vec4 uHead[26];\nvoid main(){ int s = int(aH + .1); vec3 p = position; float age = max(uNow - aB.x, 0.); if (s > 0) { vec4 h = uHead[s - 1]; p = h.xyz; age = 0.; if (fract(aH) > .3) { age = min(.45, h.w); p -= aD * 240. * age; } } p.xz += aW.xy * age; p.y -= min(age * .2, 60.); vec4 w = modelMatrix * vec4(p, 1.); float D = length(w.xyz), f = age / aB.z, wd = aB.w * .5 + min(age * 1.5, 420.);\n  float a = aB.y * smoothstep(.1, .4, age) * exp(-f * 1.2) * (1. - smoothstep(.6, 1., f)) * clamp(75. / (wd + 14.), .2, 1.); float mn = 2.3 * D / uPx, w2 = max(wd, mn); a *= pow(wd / w2, .62); vec3 sd = cross(aD, normalize(w.xyz)); float l = length(sd); a *= mix(1.5, 1., smoothstep(.0, .3, l)); sd = sd / max(l, .05); w.xyz += sd * w2 * .5 * aW.z; float h = max(length(w.xz) - 30000., 0.); w.y -= h * h / 12742000.; vP = w.xyz; vT = vec3(aW.z, a, exp(-age * .045) * smoothstep(3., 9., w2 / D * uPx)); gl_Position = projectionMatrix * viewMatrix * w; }';
  const TFS = 'varying vec3 vT; varying vec3 vP; uniform vec3 uCol, uFogC; uniform float uFogD;\nvoid main(){ float x = abs(vT.x), one = 1. - x * x; one *= one; float two = exp(-pow((x - .42) * 4.2, 2.)) * 1.15, a = clamp(vT.y * mix(one, two, vT.z), 0., .92), k = exp(-uFogD * length(vP)); if (a * k < .004) discard; gl_FragColor = vec4(mix(uFogC, uCol, k), a * k);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';

  function init(v) {
    VV = v; root = new THREE.Group(); root.name = 'trafik'; v.scene.add(root);
    { const g = new THREE.BufferGeometry(), a = (n, k) => { const b = new THREE.BufferAttribute(new Float32Array(LMAX * k), k); b.usage = THREE.DynamicDrawUsage; g.setAttribute(n, b); return b; }; LP = { n: 0, p: a('position', 3), c: a('aC', 4), s: a('aS', 1) }; g.setDrawRange(0, 0); LP.m = new THREE.Points(g, new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, uniforms: { uDpr: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); LP.m.frustumCulled = false; LP.m.renderOrder = 8; LP.m.name = 'trafik-isik'; root.add(LP.m); }
    { const g = new THREE.BufferGeometry(), n = NC * NS * 2, A = {}, a = (k, s) => { const b = new THREE.BufferAttribute(new Float32Array(n * s), s); b.usage = THREE.DynamicDrawUsage; g.setAttribute(k, b); A[k] = b.array; return b; }, B = [a('position', 3), a('aD', 3), a('aB', 4), a('aW', 3), a('aH', 1)], I = new Uint16Array(NC * (NS - 1) * 6); for (let c = 0, k = 0; c < NC; c++) for (let i = 0; i < NS - 1; i++) { const q = (c * NS + i) * 2; I[k++] = q; I[k++] = q + 1; I[k++] = q + 2; I[k++] = q + 2; I[k++] = q + 1; I[k++] = q + 3; } g.setIndex(new THREE.BufferAttribute(I, 1)); g.setDrawRange(0, 0);
      const U = { uNow: { value: 0 }, uPx: { value: 600 }, uHead: { value: Array.from({ length: NC }, () => new THREE.Vector4()) }, uCol: { value: new THREE.Color() }, uFogC: { value: new THREE.Color() }, uFogD: { value: 0 } }; CT = { g, A, B, U, slot: new Array(NC).fill(null), o: [0, 0, 0], t0: 0, dirty: false, hi: 0 }; CT.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: TVS, fragmentShader: TFS, uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide })); CT.m.frustumCulled = false; CT.m.renderOrder = 6; CT.m.name = 'trafik-iz'; root.add(CT.m); }
    { const n = 64, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1, f = Math.exp(-Math.pow(x / .13, 2)) * (1 - sstep(.72, .98, Math.abs(y))), ya = y + .06 - Math.abs(x) * .42, w = Math.exp(-Math.pow(ya / .17, 2)) * (1 - sstep(.7, .98, Math.abs(x))), t = Math.exp(-Math.pow((y - .84 - Math.abs(x) * .3) / .08, 2)) * (1 - sstep(.22, .4, Math.abs(x))); d[(j * n + i) * 4 + 3] = 255 * clamp(Math.max(f, w * .8, t * .6), 0, 1); } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); blob = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: t, color: 0, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }), 48); blob.count = 0; blob.frustumCulled = false; blob.renderOrder = -4; blob.name = 'trafik-golge'; root.add(blob); }
    // one model of every kind of material stays hidden in the scene, so that their shaders are compiled while loading
    warmed = new THREE.Group(); warmed.visible = false; root.add(warmed); for (const [t, l] of [['b738', 2], ['b738', 3], ['at76', 3], ['heli', 2], ['heli', 3]]) try { const g = model(t, l, 'ilay', 'TC-ILA', 1); if (g) warmed.add(g); } catch (e) { }
  }
  const model = (t, lod, liv, reg, seed) => { if (isCraft(t)) { if (typeof CRAFTS === 'undefined') return null; const o = { lod, reg, seed }; if (liv) o.livery = liv; return CRAFTS.make(t, o); } return typeof PLANES === 'undefined' ? null : PLANES.make(t, { lod, livery: liv, reg: lod ? 'TC-' + ((PLANES.LIV || PLANES.liveries || {})[liv] || { kod: 'ILA' }).kod : reg }); };
  /** which paint a craft gets: fixed per aircraft, so that models can be shared */
  const paintOf = T => { if (T.lv !== undefined) return T.lv; let l = T.liv; if (isCraft(T.type) && !l && typeof CRAFTS !== 'undefined' && CRAFTS.LIV && CRAFTS.LIV[T.type]) { const k = Object.keys(CRAFTS.LIV[T.type]); l = T.kind === 'jet' ? k[k.length > 1 && k[0] === 'ilay' ? 1 : 0] : k[T.id % k.length]; } return T.lv = l || ''; };
  function take(T, lod) { const l = paintOf(T), k = T.type + lod + l; for (let i = pool.length - 1; i >= 0; i--) if (pool[i].k === k) { const m = pool.splice(i, 1)[0]; m.g.visible = true; root.add(m.g); m.t = 9; return m; } let g = null; try { g = model(T.type, lod, l, T.reg, T.id); } catch (e) { } if (!g) { T.mbad = 1; return null; } root.add(g); g.rotation.order = 'YXZ'; return { g, k, lod, t: 9, tr: g.userData.tris || 0 }; }
  function give(m) { if (!m) return; m.g.visible = false; root.remove(m.g); pool.push(m); const c = [6, 14, 22][qual] || 14; while (pool.length > c) { const o = pool.shift(); try { o.g.userData.dispose(); } catch (e) { } } }
  function picClear() { for (const m of shown) if (m.mo) { give(m.mo); m.mo = null; } shown.length = 0; if (CT) { CT.slot.fill(null); CT.g.setDrawRange(0, 0); CT.hi = 0; } if (LP) LP.m.geometry.setDrawRange(0, 0); if (blob) blob.count = 0; for (const b of BM) b.m.count = 0; }
  /** where an aircraft is drawn: far ones are stepped rarely and moved on in between. One shared object */
  const PZ = { x: 0, y: 0, z: 0, hdg: 0 };
  function poz(T) { const e = T.gnd ? 0 : (T.ac || 0) * (T.v || 0), a = (T.trk === undefined ? T.hdg : T.trk) * D2R; PZ.x = T.x + Math.sin(a) * e; PZ.y = T.y; PZ.z = T.z - Math.cos(a) * e; PZ.hdg = T.hdg; return PZ; }
  function setQuality(q) { qual = clamp(q | 0, 0, 2); }

  /** balloons: one instanced mesh per pattern */
  function balloonMeshes() { if (BM.length || typeof CRAFTS === 'undefined') return; const k = Object.keys(CRAFTS.LIV.balon); for (let i = 0; i < k.length; i++) { const g = CRAFTS.make('balon', { lod: qual ? 2 : 3, livery: k[i] }); let me = null; g.traverse(o => { if (o.isMesh && !me) me = o; }); if (!me) continue; const m = new THREE.InstancedMesh(me.geometry, me.material, 12); m.count = 0; m.frustumCulled = false; m.name = 'balonlar'; root.add(m); BM.push({ m, g }); } }

  // ---- points
  function pt(x, y, z, r, g, b, s, a = 0) { if (LP.n >= LMAX) return; const i = LP.n++, p = LP.p.array, c = LP.c.array; p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; c[i * 4] = r; c[i * 4 + 1] = g; c[i * 4 + 2] = b; c[i * 4 + 3] = a; LP.s.array[i] = s; }
  const LM = {};          // where the lamps of a type sit: wing tip [x, y, z], strobe [x, z], tail [y, z], landing light [x, y, z]; z aft
  function lampAt(t) { let q = LM[t]; if (q) return q; const l = typeof PLANES !== 'undefined' && PLANES.lamps ? PLANES.lamps(t) : [], n = l.filter(o => o.k === 'nav'), s = l.find(o => o.k === 'strobe' && o.p[0] > 1), e = l.find(o => o.k === 'land' && o.p[0] > 0), d = dim(t), w = n.find(o => o.p[0] > 1), h = n.find(o => Math.abs(o.p[0]) < .1), sp = d[1] * .5; q = LM[t] = w && s && h && e ? [w.p[0], w.p[1], w.p[2], s.p[0], s.p[2], h.p[1], h.p[2], e.p[0], e.p[1], e.p[2]] : [sp, 0, 0, sp, 0, 1, d[0] * .56, Math.min(sp * .42, 7), -.5, -3]; return q; }
  function lights(T, x, y, z, D, fog, px, night) {
    const Q = lampAt(T.type);
    const h = T.hdg * D2R, fx = Math.sin(h), fz = -Math.cos(h), rx = -fz, rz = fx, cx = -x / D, cy = -y / D, cz = -z / D, f = fx * cx + fz * cz, r = rx * cx + rz * cz, ex = Math.exp(-fog * D * .42), L = T.lt, sp = T.span * .5, dn = .22 + .78 * night, t = VV.t + T.id * .37, br = T.rol * D2R, wy = -Math.sin(br) * sp, near = 1.5 + night * (.35 + .9 * clamp(1 - D / 2500, 0, 1)); if (ex < .02) return; const at = Math.min(1, 9000 / D), q = ex * Math.pow(at, .55);
    if (L.nav) { const n = q * dn * (night > .3 || D < 3000 ? 1 : 0) * .9; if (n > .02) { const ax = fx * Q[2], az = fz * Q[2]; if (r > -.17 && f > -.42) pt(x + rx * Q[0] - ax, y + Q[1] + wy, z + rz * Q[0] - az, .08 * n, 1.3 * n, .36 * n, near); if (r < .17 && f > -.42) pt(x - rx * Q[0] - ax, y + Q[1] - wy, z - rz * Q[0] - az, 1.4 * n, .09 * n, .05 * n, near); if (f < .35) pt(x - fx * Q[6], y + Q[5], z - fz * Q[6], n * 1.5, n * 1.44, n * 1.3, near); } }
    if (L.strobe) { const p = t % 1.15, on = p < .07 || p > .16 && p < .22; if (on) { const n = q * (.35 + 1.25 * night); pt(x + rx * Q[3] - fx * Q[4], y + Q[1] + wy, z + rz * Q[3] - fz * Q[4], n, n, n * 1.05, near + .8); pt(x - rx * Q[3] - fx * Q[4], y + Q[1] - wy, z - rz * Q[3] - fz * Q[4], n, n, n * 1.05, near + .8); } }
    if (L.beacon && T.m !== 'park') { const p = (t + .5) % 1.05; if (p < .11) { const n = q * (.3 + .9 * night); pt(x, y + (cy > 0 ? 1 : -1) * T.len * .06, z, n, .1 * n, .04 * n, near + .4); } }
    if (L.land || L.taxi && T.gnd) { const p = clamp((f - .55) / .45, 0, 1), b = (L.land ? 1.65 : .7) * p * p * (.45 + .55 * night) * ex * Math.pow(Math.min(1, 30000 / D), .5) + (L.land && night > .4 && f > -.1 ? .12 * ex : 0); if (b > .015) { const o = Q[7], g = Q[9], K = 1 - Math.min(.3, T.len / D), yy = (y + Q[8]) * K; /* a little nearer to the eye, so that the nose does not cut the glare */ pt((x - fx * g + rx * o) * K, yy, (z - fz * g + rz * o) * K, b, b * .95, b * .84, 2.1 + p * 1.2); pt((x - fx * g - rx * o) * K, yy, (z - fz * g - rz * o) * K, b, b * .95, b * .84, 2.1 + p * 1.2); } }
    if (T.alev) { const n = ex * (.25 + .9 * night); pt(x, y + 4, z, n, n * .55, n * .16, clamp(5 * px, 1.5, 9)); }
  }

  // ---- contrails
  const life = T => 26 + 640 * Math.pow(clamp((T.con - .32) / .6, 0, 1), 1.6);
  function conStart(T) {
    let s = CT.slot.indexOf(null); if (s < 0) { let w = 0; CT.slot.forEach((c, i) => { if (c && c.T.dead && (w === 0 || c.t < w)) { w = c.t; s = i; } }); if (s < 0) return; } const c = CT.slot[s] = T.ct = { T, s, n: 0, h: 0, a: new Float64Array(NS * 9), t: now, li: life(T), dt: 5 }; c.dt = clamp(c.li / (NS - 6), 1.5, 8);
    // an aircraft that was already up here has drawn its line before we looked
    if (T.m === 'crz' && now - T.born < 30 && Math.abs(T.vy || 0) < 1) { const n = NS - 4, u = dirv(T.trk); for (let i = n; i > 0; i--) { const k = i * c.dt; add(c, T.x - u[0] * T.v * k, T.y - 1, T.z - u[1] * T.v * k, now - k, u[0], 0, u[1], T.wx, T.wz); } }
  }
  function add(c, x, y, z, t, dx, dy, dz, wx, wz) { const o = c.h * 9, a = c.a; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = t; a[o + 4] = dx; a[o + 5] = dy; a[o + 6] = dz; a[o + 7] = wx; a[o + 8] = wz; c.h = (c.h + 1) % (NS - 2); c.n = Math.min(NS - 2, c.n + 1); c.t = t; }
  function conWrite(c) {
    const A = CT.A, O = CT.o, T = c.T, st = clamp((T.con || c.k || 0) * 1.25, 0, 1) || 0; let v = c.s * NS * 2; const N = NS - 2, put = (x, y, z, t, dx, dy, dz, wx, wz, hd, on) => { for (const e of [1, -1]) { A.position[v * 3] = x; A.position[v * 3 + 1] = y; A.position[v * 3 + 2] = z; A.aD[v * 3] = dx; A.aD[v * 3 + 1] = dy; A.aD[v * 3 + 2] = dz; A.aB[v * 4] = t - CT.t0; A.aB[v * 4 + 1] = on; A.aB[v * 4 + 2] = c.li; A.aB[v * 4 + 3] = T.span * .7; A.aW[v * 3] = wx; A.aW[v * 3 + 1] = wz; A.aW[v * 3 + 2] = e; A.aH[v] = hd; v++; } };
    const a = c.a; let lx = 0, ly = 0, lz = 0, o = 0; for (let i = 0; i < N; i++) { const k = i < N - c.n ? 0 : i - (N - c.n); o = ((c.h - c.n + k + N * 2) % N) * 9; if (!c.n) { put(0, 0, 0, -1e5, 1, 0, 0, 0, 0, 0, 0); continue; } put(a[o] - O[0], a[o + 1] - O[1], a[o + 2] - O[2], a[o + 3], a[o + 4], a[o + 5], a[o + 6], a[o + 7], a[o + 8], 0, st); }
    if (T.dead || !c.on) put(a[o] - O[0], a[o + 1] - O[1], a[o + 2] - O[2], a[o + 3], a[o + 4], a[o + 5], a[o + 6], a[o + 7], a[o + 8], 0, st); else { put(0, 0, 0, now, a[o + 4], a[o + 5], a[o + 6], a[o + 7], a[o + 8], c.s + 1.5, st); put(0, 0, 0, now, a[o + 4], a[o + 5], a[o + 6], a[o + 7], a[o + 8], c.s + 1, st); } if (T.dead || !c.on) put(a[o] - O[0], a[o + 1] - O[1], a[o + 2] - O[2], a[o + 3], a[o + 4], a[o + 5], a[o + 6], a[o + 7], a[o + 8], 0, st); CT.dirty = true;
  }
  function contrails(o) {
    const U = CT.U, f = VV.scene.fog, L = VV.sunLight, H = VV.hemi, far = hyp(o.x - CT.o[0], o.z - CT.o[2]) > 60e3 || now - CT.t0 > 4000 || now < CT.t0; if (far) { CT.o[0] = o.x; CT.o[1] = o.y; CT.o[2] = o.z; CT.t0 = now; }
    for (const T of list) if (!T.gnd && T.y > 7000 && T.kind !== 'balon' && !T.ct) { if (!(T.cT > now)) { T.cT = now + 9; T.con = conOf(T); } if (T.con > .16) conStart(T); }
    let hi = 0; for (let i = 0; i < NC; i++) { const c = CT.slot[i]; if (!c) continue; const T = c.T; let w = far; if (T.dead || T.y < 7000) { if (now - c.t > c.li + 5) { CT.slot[i] = null; T.ct = null; conWrite(Object.assign(c, { n: 0 })); continue; } if (c.on) { c.on = 0; w = true; } } else { if (!(T.cT > now)) { T.cT = now + 9; const k = conOf(T); T.con = k; } const on = T.con > .16 ? 1 : 0; if (on !== c.on) { c.on = on; w = true; if (!on) c.k = .2; } if (on) { if (now - c.t >= c.dt + .5) { const u = dirv(T.trk), v = T.v || 200; if (now - c.t > c.dt * 6 && c.n) { c.n = 0; } add(c, T.x - u[0] * v * .5, T.y - 1, T.z - u[1] * v * .5, now - .5, u[0], (T.vy || 0) / v, u[1], T.wx, T.wz); w = true; } } else if (now - c.t > c.li) c.n = 0, w = w || c.nn !== 0, c.nn = 0; } if (w) conWrite(c); hi = i + 1; if (c.on) U.uHead.value[i].set(T.x + Math.sin(T.trk * D2R) * T.v * (T.ac || 0) - CT.o[0], T.y - 1 - CT.o[1], T.z - Math.cos(T.trk * D2R) * T.v * (T.ac || 0) - CT.o[2], Math.max(0, now - c.t)); }
    if (hi !== CT.hi) { CT.hi = hi; CT.g.setDrawRange(0, hi * (NS - 1) * 6); } CT.m.visible = hi > 0; if (CT.dirty) { CT.dirty = false; for (const b of CT.B) b.needsUpdate = true; }
    U.uNow.value = now - CT.t0; CT.m.position.set(CT.o[0] - o.x, CT.o[1] - o.y, CT.o[2] - o.z); const hp = VV.renderer.domElement.height || 720; U.uPx.value = hp / (2 * Math.tan(VV.cam.fov * D2R / 2)); if (f) { U.uFogC.value.copy(f.color); U.uFogD.value = f.density * .55; } const C = U.uCol.value; C.copy(L.color).multiplyScalar(L.intensity * .42); C.r += H.color.r * H.intensity * .5; C.g += H.color.g * H.intensity * .5; C.b += H.color.b * H.intensity * .5;
  }

  /** once per picture; everything comes from the fields of T, so a replay shows the same */
  function update(dt) {
    if (!VV || !root || !S) return; if (!booted && !menuOn() && (S.x || S.z) && dt === 0) populate(); const o = VV.org, night = WX.night, f = VV.scene.fog, fog = f ? f.density : 5e-5, hp = VV.renderer.domElement.height || 720, px = hp / (2 * Math.tan(VV.cam.fov * D2R / 2)), dpr = clamp(hp / 720, .8, 2.2); LP.n = 0; LP.m.material.uniforms.uDpr.value = dpr; if (api.watch === null) seenW = null; for (const b of BM) b.m.count = 0; ENV.night = night; crT -= dt;
    // who gets a model
    for (const T of list) { const ex = T.gnd ? 0 : (T.ac || 0) * T.v, x = T.x + Math.sin(T.trk * D2R) * ex - o.x, z = T.z - Math.cos(T.trk * D2R) * ex - o.z, y0 = T.y - o.y, D = Math.sqrt(x * x + y0 * y0 + z * z) || 1; T.vx0 = x; T.vz0 = z; T.vy0 = y0 - curve(Math.sqrt(x * x + z * z)); T.vD = D; T.vp = Math.max(T.span, T.len) * px / D; if (T.id === api.watch) { T.vp = Math.max(T.vp, 2000); if (T !== seenW) { seenW = T; pickT = 0; } } }
    if ((pickT -= dt) <= 0 || dt === 0) {
      pickT = .22; shown.length = 0; const vis = 3.2 / Math.max(fog, 1e-7), mp = [3.4, 2.2, 1.8][qual]; for (const T of list) if (T.kind !== 'balon' && (T.vD < vis || T === seenW) && T.vp > (T.mo ? mp * .8 : mp) * (T.m === 'park' ? 2.4 : 1) && !T.mbad) shown.push(T); else if (T.mo) { give(T.mo); T.mo = null; } shown.sort((a, b) => b.vp - a.vp); const cap = MAXM[qual]; for (let i = cap; i < shown.length; i++) if (shown[i].mo) { give(shown[i].mo); shown[i].mo = null; } if (shown.length > cap) shown.length = cap; let n2 = 0, n1 = 0; for (const T of shown) { const h = T.mo ? T.mo.lod : 9, l = T === seenW || T.vp > dpr * (h === 1 ? 270 : 330) && n1 < N1[qual] ? 1 : T.vp > dpr * (h <= 2 ? 105 : 130) && n2 < N2[qual] ? 2 : 3; if (l === 1) n1++; if (l === 2) n2++; T.wl = l; }
    }
    let nsh = 0; for (const T of shown) {
      if (T.dead) continue; if (!T.mo || T.mo.lod !== T.wl) { if (dt === 0 || crT <= 0 || T.vD < 300 || T === seenW) { crT = T.wl < 3 ? .5 : .06; const m = take(T, T.wl); if (m) { if (T.mo) give(T.mo); T.mo = m; } } } const m = T.mo; if (!m) continue; const g = m.g; g.position.set(T.vx0, T.vy0, T.vz0); g.rotation.set(T.pit * D2R, -T.hdg * D2R, -T.rol * D2R, 'YXZ'); m.t += dt; const every = m.lod < 3 && (T.vD < 900 || T === seenW) ? 0 : m.lod < 3 ? .08 : .5;
      if (m.t > every || dt === 0) { ST.gearPos = T.gearPos; ST.ctl.gear = T.gearPos > .5 ? 1 : 0; ST.flapPos = T.flapPos || 0; ST.spoil = T.spoil || 0; ST.rev = T.rev || 0; ST.gnd = !!T.gnd; ST.gs = T.gs; ST.ias = T.ias; ST.ra = T.gnd ? 0 : 900; ST.lt = T.lt; ST.ctl.ail = clamp((T.rol - (T.r0 || 0)) * 2, -1, 1); T.r0 = T.rol; ST.ctl.tiller = T.steer || 0; ST.su = T.su || 0; ST.burn = T.alev || 0; for (const e of ST.eng) { e.n1 = T.n1; e.prop = T.n1 > 5 ? 90 : 0; e.on = T.n1 > 5 ? 1 : 0; e.rev = T.rev || 0; } ST.mach = T.kind === 'jet' ? .92 : .5; if (T.kind === 'jet' || T.kind === 'amfi') { ST.q = g.quaternion; ST.x = T.vx0 + o.x; ST.y = T.y; ST.z = T.vz0 + o.z; ST.tas = T.v / KT; } else ST.q = null; if (T.kind === 'jet') T.lt.smoke = !T.gnd && T.duman > now ? T.renk : 0; ST.ab = 0; try { g.userData.update(ST, Math.min(m.t, .2), ENV); } catch (e) { } m.t = 0; }
      if (T.gnd && T.vD < 1500 && nsh < 48) { EUL.set(0, -T.hdg * D2R, 0); Qn.setFromEuler(EUL); P3.set(T.vx0, T.vy0 - T.yG + .06, T.vz0); S3.set(T.span * 1.06, 1, T.len * 1.06); M4.compose(P3, Qn, S3); blob.setMatrixAt(nsh++, M4); }
    }
    blob.count = nsh; blob.visible = nsh > 0; if (nsh) { blob.instanceMatrix.needsUpdate = true; blob.material.opacity = .62 - .34 * night; }
    for (const T of list) {
      if (T.kind === 'balon') { if (T.vD < 60e3 && T.vp > 1.6) { balloonMeshes(); const b = BM[T.col % (BM.length || 1)]; if (b && b.m.count < 12) { EUL.set(0, -T.hdg * D2R, 0); Qn.setFromEuler(EUL); P3.set(T.vx0, T.vy0, T.vz0); S3.set(1.4, 1.4, 1.4); M4.compose(P3, Qn, S3); b.m.setMatrixAt(b.m.count++, M4); b.m.instanceMatrix.needsUpdate = true; } } if (T.alev) lights(T, T.vx0, T.vy0, T.vz0, T.vD, fog, px / T.vD, night); continue; }
      if (T.mo && T.mo.lod < 3 && T.vD < 160 || T.vD > 130e3 || T.m === 'park' && T.vD > 9000) continue; if (!(T.mo && T.vp > 5) && night < .8 && T.m !== 'park') { const k = Math.exp(-fog * T.vD * 1.05), a = clamp(T.vp * .42 * k * (1 - night), 0, .75); if (a > .03 && !T.mo) pt(T.vx0, T.vy0, T.vz0, .13, .15, .18, 1.35, a); } lights(T, T.vx0, T.vy0, T.vz0, T.vD, fog, px / T.vD, night);
    }
    for (const b of BM) b.m.visible = b.m.count > 0; if (LP.n) { LP.p.needsUpdate = LP.c.needsUpdate = LP.s.needsUpdate = true; } LP.m.geometry.setDrawRange(0, LP.n); LP.m.visible = LP.n > 0; contrails(o);
  }

  const api = {
    list, tcas, init, tick, update, reset, setQuality, near, sira, pist, wake, olay, next, poz, yerde, onumde, sehir, iz: conOf, watch: null, yogun: 2, cakisma: true, KOD: FIRMA,
    /** test and debugging access */
    _: { seed0() { seedN = 0; }, get cs() { return cs; }, get now() { return now; }, populate, sequence, separate, msa, hnear, ctl, joinOf, makeSite: c => finish(makeSite(c)), balloons, sabah, newAmfi, newJets, newVfr, player, make, drop, get CT() { return CT; }, get shown() { return shown; } }
  };
  return api;
})();
