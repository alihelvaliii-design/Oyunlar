// İlay Airlines — aircraft systems: engine start, APU, electrics, hydraulics, bleed, pressurisation, ice protection, failures. Global: SYS.
// S.sys holds the published values (see V2.md) plus  sw  (switch positions) and  _  (private). Everything is derived from the switches once per tick.
// Three levels (FLT.assist): 'yardim' SYS sets every switch itself, 'orta' it reminds, 'gercek' the player does it. While the co-pilot flies SYS always helps.
// The flight model owns the engines. SYS only writes eng[i].start (starter), eng[i].fuel (0 = starter turns without fuel, 1 = fuel open) and eng[i].on.
// Old code may simply set eng[i].on = 1 or 0: the levers and switches follow.
const SYS = (() => {
  const { min, max, abs, round, exp } = Math;
  // hy: names of the three hydraulic systems; hs: sources of each: engine indexes, 'e' = electric pump, 'r' = ram air turbine; dp: greatest cabin pressure difference (psi)
  const TYP = {
    b738: { hy: ['A', 'B', 'yedek'], hs: [[0, 'e'], [1, 'e'], ['e']], dp: 8.35, rat: 0, st: 'dugme' },
    a20n: { hy: ['yeşil', 'mavi', 'sarı'], hs: [[0, 1], ['e', 'r'], [1, 'e']], dp: 8.06, rat: 1, st: 'kol' },
    b77w: { hy: ['sol', 'orta', 'sağ'], hs: [[0, 'e'], ['e', 'r'], [1, 'e']], dp: 8.6, rat: 1, st: 'dugme' },
    a359: { hy: ['yeşil', 'sarı', 'elektrikli'], hs: [[0, 1, 'e'], [0, 1, 'e'], ['e', 'r']], dp: 9.4, rat: 1, st: 'kol' },
    b748: { hy: ['1', '2-3', '4'], hs: [[0, 'e'], [1, 2], [3, 'e']], dp: 9.4, rat: 0, st: 'dugme' },
    a388: { hy: ['yeşil', 'sarı', 'elektrikli'], hs: [[0, 1, 'e'], [2, 3, 'e'], ['e', 'r']], dp: 9.2, rat: 1, st: 'kol' },
    at76: { hy: ['mavi', 'yeşil', 'yedek'], hs: [['e', 'r'], ['e'], ['e', 'r']], dp: 6.35, rat: 0, st: 'dugme', prop: 1 },
    glf6: { hy: ['sol', 'sağ', 'yedek'], hs: [[0], [1], ['e']], dp: 10.7, rat: 1, st: 'dugme' },
    // light aircraft: battery, alternator, magnetos, starter, mixture, fuel valve, carburettor heat. No hydraulics, no bleed air, no cabin pressure, no APU
    c172: { hy: ['yok', 'yok', 'yok'], hs: [[], [], []], dp: 0, rat: 0, st: 'dugme', piston: 1, lite: 1, noExt: 1 },
    // display jet: the jet fuel starter (JFS) turns the engine; without a generator the emergency unit (EPU) feeds electrics and hydraulics; canopy, oxygen, ejection seat
    f16: { hy: ['A', 'B', 'EPU'], hs: [[0], [0], ['r']], dp: 5, rat: 1, st: 'dugme', jfs: 1, lite: 1 }
  };
  const typ = () => TYP[S.type] || TYP.b738;
  const flt = () => (typeof FLT !== 'undefined' && FLT) || null;
  const cop = () => typeof PILOT !== 'undefined' && PILOT && !!PILOT.on;
  const level = () => { const f = flt(), a = f && f.assist; return a === 'gercek' || a === 'zor' ? 'gercek' : a === 'orta' ? 'orta' : 'yardim'; };
  const auto = () => level() === 'yardim' || cop();
  /** id: the switch the sentence is about. The cockpit marks it, and the text says where it is. v: position wanted */
  const ip = { l: [], v: 1, t: -99, s: null }; const yer = id => { try { const u = V.view === 'kokpit' && MAIN.cockpit && MAIN.cockpit.userData, q = u && u.where && u.where('sys_' + id); return q ? ` Yeri: ${q}.` : ''; } catch (e) { return ''; } };
  const note = (txt, k = 'uyari', id, v = 1) => { if (id) { ip.l = Array.isArray(id) ? id : [id]; ip.v = v; ip.t = S.t; ip.s = S; } BUS.emit('note', { txt: id && !Array.isArray(id) && k !== 'kotu' ? txt + yer(ip.l[0]) : txt, k }); };
  /** the switch to be marked in the cockpit now, or null: an open step of a failure list, else the last switch a sentence named */
  function ipucu() {
    if (auto() || !S.sys) return null; for (const k of aktif()) for (const q of steps(k)) { let d = true; try { d = q.done(); } catch (e) { } if (!d) { if (q.id) return q.id; break; } }
    const f = flt(); if (f && S.gnd && S.gs < 9 && S.sys._.ist === undefined && ['pushback', 'taksi', 'bekleme'].includes(f.ph) && !S.eng.some(e => e.on || e.start) && !S.sys._.seq) return stId(0);          // the first thing to touch when the engines are asked for
    if (ip.s !== S || S.t - ip.t > 120 || S.t < ip.t) return null; for (const id of ip.l) { const d = defs()[id]; if (d && !!d.on() !== !!ip.v && !(id.slice(0, 2) === 'st' && runs(S.eng[+id[2] - 1]))) return id; } return null;
  }
  const atGate = () => { const f = flt(); return S.gnd && S.gs < 1 && !S.push && (!f || ['biniş', 'hazır', 'park', 'bitti', 'pushback'].includes(f.ph)); };
  const runs = e => !!(e.on && !(e.fail >= 1) && (e.run !== undefined ? e.run : e.n2 > 52));
  const yaz = (i, n = S.eng.length) => n < 2 ? 'motor' : n > 2 ? (i + 1) + ' numaralı motor' : i ? 'sağ motor' : 'sol motor', Bas = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
  const psi = ft => 14.696 * Math.pow(1 - 6.8756e-6 * clamp(ft, -1500, 60000), 5.2559), ftOf = p => (1 - Math.pow(p / 14.696, 1 / 5.2559)) / 6.8756e-6;
  const fil = (n, v) => Array(n).fill(v);

  // ------------------------------------------------------------------ state
  /** a new set of systems. m: 'sicak' everything running normally, 'kapi' parked on ground power, 'soguk' cold and dark */
  function create(m) {
    const n = S.eng.length, w = m === 'sicak' ? 1 : 0, g = m === 'soguk' ? 0 : 1, lv = level(), h = w || (g && lv !== 'gercek') ? 1 : 0;        // h: the co-pilot has prepared the panel
    const T = typ(); if (T.lite) S.apu = 0;
    const y = S.sys = {
      bat: g, extPwr: 0, apu: 0, gen: fil(n, 0), bleed: 0, pack: 0, hyd: [0, 0, 0], pumps: h, antiIce: { eng: 0, wing: 0, probe: w }, seatb: S.belts ? 1 : 0, cabAlt: 0, cabDiff: 0, cabVs: 0, masks: 0, ice: 0, gearMan: 0, flapStuck: null, fails: {},
      carb: 0, kanopi: T.jfs ? (w || h && !S.gnd ? 1 : 0) : 1, elecK: 'yok', volt: 24, aku: 1, ductPsi: 0, apuEgt: 20, pitot: 0, rat: 0, icing: 0, oat: 15,
      sw: { bat: g, ext: g && !w && !T.noExt ? 1 : 0, apu: 0, apubl: h && !w && !T.lite ? 1 : 0, apugen: h, gen: fil(n, h), pump: h, xf: 0, pack: [h, h], bl: fil(n, h), hy: fil(n, h), hyel: h, probe: w, eice: 0, wice: 0, lev: fil(n, w), st: fil(n, 0), fire: fil(n, 0), sise: fil(n, 0), galt: 0, outf: 0, masks: 0, mag: h ? 3 : 0, carb: 0, kan: w || h && !S.gnd ? 1 : 0, oks: h, koltuk: w },
      _: { s: S, m, lv, on: S.eng.map(e => e.on ? 1 : 0), ph: fil(n, 0), t: fil(n, 0), n0: fil(n, 0), eice: fil(n, 0), fo: fil(n, 0), apuW: S.apu, seq: 0, sq: 0, at: 0, rem: {}, said: {}, spin: 0, alt: S.alt, y: S.y, dark: 0, genT: fil(n, 0), genBad: fil(n, 0), pit: 0, leak: 0, doneT: 0, buzT: 0, exT: 0 }
    };
    if (S.apu > .5 && lv !== 'gercek' && !w && g && !T.lite) { y.apu = 1; y.sw.apu = 1; }
    if (w) { y.gen.fill(1); y.bleed = y.pack = T.piston ? 0 : 1; } if (w || T.piston) y.hyd = [1, 1, 1];
    y.cabAlt = S.gnd ? S.alt : sched(S.alt); return y;
  }
  /** the state that suits the present position of the aircraft */
  const fit = () => S.eng.some(e => e.on) || !S.gnd ? 'sicak' : 'kapi';
  const st = () => S.sys && S.sys._ && S.sys._.s === S ? S.sys : create(fit());
  /** cold = true: everything off, dark cockpit; false: what suits the situation */
  function reset(cold) {
    if (cold && S.gnd && S.gs < 1) { for (const e of S.eng) { e.on = 0; e.start = 0; e.fuel = undefined; } S.apu = 0; create('soguk'); for (const k of ['beacon', 'nav', 'strobe', 'land', 'taxi', 'logo']) S.lt[k] = 0; } else { const f = S.sys && S.sys.fails; create(fit()); if (f && cold === undefined) S.sys.fails = f; }
    summary(S.sys); return S.sys;
  }
  /** cabin altitude the controller aims at for a pressure altitude */
  function sched(alt) { const T = typ(), g = 200, a = max(0, alt); if (T.dp < 1) return alt; if (T.jfs) return alt < 8000 ? alt : max(8000, ftOf(psi(alt) + 4.9)); return max(min(a, g), a * (T.dp > 9 ? .148 : T.dp < 7 ? .26 : .19), ftOf(min(14.696, psi(a) + T.dp * .985))); }

  // ------------------------------------------------------------------ one tick
  function tick(dt) {
    if (!S || !(dt > 0)) return; let y = st(); const w = y.sw, p = y._, n = S.eng.length, T = typ(); dt = min(dt, 3); p.at += dt;
    if (abs(S.y - p.y) > max(1500, 400 * dt)) { const f = y.fails; y = reset(); y.fails = f; return; } p.y = S.y;                            // placed somewhere else
    const L = level(), A = auto(), air = !S.gnd, tas = S.tas || 0;
    if (p.m === 'kapi' && p.at < 6 && (p.lv === 'gercek') !== (L === 'gercek') && !S.eng.some(e => e.on || e.start) && !p.seq) { create('kapi'); return; }          // the difficulty of a flight is set just after it has been placed at the gate
    // --- what others did with the engines and the APU since the last tick
    if (T.lite) { w.apu = 0; S.apu = p.apuW = 0; } else if (S.apu !== p.apuW && S.apu !== undefined) { if (L !== 'gercek' || cop() || p.at > 1) w.apu = S.apu > .5 ? 1 : 0; if (S.apu > .5 && L !== 'gercek') w.apubl = 1; }
    for (let i = 0; i < n; i++) {
      const e = S.eng[i]; if (e.on && !p.on[i]) { w.lev[i] = 1; w.fire[i] = 0; if (!p.ph[i]) { normal(w, i); e.fuel = undefined; } } else if (!e.on && p.on[i] && !(e.fail >= 1) && p.ph[i] !== 1) { w.lev[i] = 0; e.fuel = undefined; e.start = 0; p.ph[i] = 0; } p.on[i] = e.on ? 1 : 0;
    }
    // --- electrics
    y.extAv = atGate() && !(S.eng.some(runs) && p.exT > 40) ? 1 : 0; if (S.eng.some(runs)) p.exT += dt; else p.exT = 0; if (T.noExt) y.extAv = 0; if (!y.extAv) w.ext = 0;
    let ac = 0; for (let i = 0; i < n; i++) { const ok = w.gen[i] && runs(S.eng[i]) && !p.genBad[i] && !w.fire[i]; p.genT[i] = ok ? p.genT[i] + dt : 0; y.gen[i] = ok && p.genT[i] > .6 || ok && y.gen[i] ? 1 : 0; ac += y.gen[i]; }
    const apuG = w.apugen && y.apu >= .95 ? 1 : 0; y.extPwr = w.ext; y.elecK = ac ? 'motor' : apuG ? 'apu' : w.ext ? 'yer' : 'aku'; ac = ac || apuG || w.ext;
    y.rat = approach(y.rat, air && !ac && T.rat && S.ias > 130 ? 1 : 0, dt / (T.jfs ? 2 : 5)); if (w.bat) y.aku = clamp(y.aku + (ac ? dt / 900 : y.rat > .9 ? 0 : -dt / 1800), 0, 1); y.bat = w.bat && y.aku > .01 ? 1 : 0;
    const el = ac || T.piston && y.bat ? 1 : y.bat || y.rat > .9 ? .3 : 0; if (!el) y.elecK = 'yok'; else if (!ac && y.rat > .9) y.elecK = 'rat'; y.volt = ac ? 28 : y.bat ? 22.5 + 2.8 * y.aku : 0; S.elec = el;
    // --- APU (on the ATR: right engine with the propeller brake, "hotel mode")
    const apuOk = w.apu && (el > 0 || y.apu > .5) && S.fuel > 50 && !(T.prop && air) && !y.fails.apu; const a0 = y.apu; y.apu = clamp(y.apu + (apuOk ? dt / 24 : -dt / 8), 0, 1); y.apuEgt += ((apuOk ? y.apu < .9 ? 620 : 390 + 60 * (w.apubl ? 1 : 0) : max(20, y.oat)) - y.apuEgt) * (1 - exp(-dt / (apuOk ? 3 : 25))); if (a0 < .95 && y.apu >= .95) { BUS.emit('sys', { k: 'apu', on: 1 }); if (L !== 'yardim' && !cop()) note(T.prop ? 'Sağ motor pervanesi frenli çalışıyor: yerde elektrik ve hava hazır.' : 'APU hazır: elektrik ve hava verebilir.', 'iyi'); } S.apu = p.apuW = y.apu < .02 ? 0 : y.apu > .98 ? 1 : y.apu;
    // --- fuel, bleed, packs
    y.pumps = w.pump && (el === 1 || y.bat) ? 1 : 0; let bl = 0, nb = 0; for (let i = 0; i < n; i++) if (w.bl[i] && runs(S.eng[i]) && !w.fire[i]) { nb++; bl = max(bl, 26 + 20 * clamp((S.eng[i].n2 - 55) / 40, 0, 1)); } if (w.apubl && y.apu >= .95) bl = max(bl, 36);
    const crank = p.ph.some(q => q === 1 || q === 2), np = (w.pack[0] + w.pack[1]); y.ductPsi += ((bl ? bl - (crank && !T.prop ? 7 : 0) - np * 1.5 : 0) - y.ductPsi) * (1 - exp(-dt / 1.2)); y.bleed = clamp(y.ductPsi / 24, 0, 1); y.pack = y.fails.basinc ? 0 : np && y.bleed > .6 ? np / 2 : 0;
    if (T.piston) y.bleed = y.pack = y.ductPsi = 0; if (T.jfs) { const k = w.kan || S.gs > 60 ? 1 : 0; y.kanopi = approach(y.kanopi, k, dt / 5); if (k) w.kan = 1; }
    engines(y, w, p, T, dt, L, A, air); if (T.piston) carb(y, w, p, dt, L);
    // --- hydraulics
    if (T.piston) y.hyd[0] = y.hyd[1] = y.hyd[2] = 1; else for (let k = 0; k < 3; k++) {
      let ok = 0; for (const q of T.hs[k]) { if (q === 'e') ok = ok || (w.hyel && el === 1); else if (q === 'r') ok = ok || y.rat > .9 || (T.prop && y.bat && air); else ok = ok || (w.hy[q] && runs(S.eng[q]) && !w.fire[q]); }
      if (y.fails.hidrolik && k === 0) ok = 0; const t = ok ? 1 : 0; y.hyd[k] = approach(y.hyd[k], t, dt / (t ? 5 : y.fails.hidrolik && k === 0 ? 14 : 9));
    }
    // --- cabin pressure
    const air0 = max(-1000, S.alt), leak = y.fails.basinc || w.outf ? 1 : 0; let want, up = 550, dn = 350;
    if (S.gnd) { want = air0; up = dn = 900; } else if (leak) { want = air0; up = 5200; dn = 9000; } else if (y.pack || S.alt < 1500) { want = max(sched(air0), min(air0, p.dest || 0)); if (y.cabAlt > want + 400) dn = 1200; if (want >= air0 - 50) up = dn = 3000; } else { want = air0; up = 900; dn = 6000; }
    const c0 = y.cabAlt; y.cabAlt = min(max(approach(y.cabAlt, want, (y.cabAlt < want ? up : dn) * dt / 60), ftOf(min(14.696 * 1.04, psi(air0) + T.dp * 1.03))), max(air0, S.gnd ? air0 : c0)); if (y.cabAlt > air0) y.cabAlt = approach(c0, air0, 9000 * dt / 60); y.cabVs += ((y.cabAlt - c0) / dt * 60 - y.cabVs) * min(1, dt); y.cabDiff = max(0, psi(air0) - 0 > 0 ? psi(y.cabAlt) - psi(air0) : 0);
    const hi = !S.gnd && y.cabAlt > (T.lite ? 12500 : 10000) && !(T.jfs && w.oks); W('cabin', hi); if (hi && T.lite && once(p, 'oks', 90, () => note(T.jfs ? 'Oksijen kapalı ve hava çok ince: OXYGEN düğmesini aç.' : 'Bu yükseklikte hava çok ince: 12.000 feet altına in.', 'kotu'))) { } if (!T.lite && !y.masks && (y.cabAlt > 14000 || w.masks)) { y.masks = 1; BUS.emit('sys', { k: 'maske', on: 1 }); note('Oksijen maskeleri düştü. Hızla 10.000 feet altına in.', 'kotu'); }
    // --- ice
    ice(y, w, p, dt, air, L);
    // --- fire bottles and gear by hand
    for (let i = 0; i < n; i++) if (w.sise[i] && w.sise[i] < 9 && S.eng[i].fire) { p.fo[i] += dt; if (p.fo[i] > 5) { p.fo[i] = 0; if (w.sise[i] === 1 && L === 'gercek' && y.fails.yangin === 2) note('Yangın sürüyor: aynı düğmeyle ikinci tüpü de boşalt.', 'kotu'); else { S.eng[i].fire = 0; note('Yangın söndü.', 'iyi'); } w.sise[i] = w.sise[i] === 1 ? 9 : 10; } }
    if (T.lite) { const e = S.eng[0]; if (e.fire && !w.lev[0] && !e.on) { p.fo[0] += dt; if (p.fo[0] > 6) { p.fo[0] = 0; e.fire = 0; note('Yakıt kesildi, yangın söndü.', 'iyi'); } } }          // no bottles: closing the fuel puts the fire out
    y.gearMan = w.galt; if (S.gnd && w.galt && S.gs < 1 && (y.apu || T.jfs)) w.galt = 0;
    if (w.probe && el) y.pitot = max(0, y.pitot - dt / 25); y.seatb = S.belts ? 1 : 0; y.antiIce.probe = w.probe && el ? 1 : 0;
    if (p.seq) sequence(y, w, p, T, dt); p.k = (p.k || 0) + dt; if (p.k > .5) { p.k = 0; if (A) manage(y, w, p, T, air); else if (L === 'orta') remind(y, w, p, T, air); else { hard(y, w, p, T, air); rehber(y, p); } y.ipucu = ipucu(); fuelStarve(y, w, p, L, air); checkFail(y, p); } summary(y);
  }
  const W = (k, on) => { const o = !!S.warn[k]; if (on === o) return; if (on) S.warn[k] = 1; else delete S.warn[k]; BUS.emit('warn', { k, on: on ? 1 : 0 }); };
  /** the switches of engine i as an automatic start leaves them */
  function normal(w, i) { w.pump = 1; w.gen[i] = w.bl[i] = w.hy[i] = 1; w.hyel = 1; w.bat = 1; }
  function summary(y) { const h = y.hyd, k = (h[0] > .8) + (h[1] > .8) + (h[2] > .8), quiet = S.gnd && !S.eng.some(e => e.on); S.hyd = typ().piston || quiet && !y.fails.hidrolik ? 1 : typ().jfs ? (h[0] > .8 && h[1] > .8 ? 1 : k ? .75 : .3) : k === 3 ? 1 : k === 2 ? .8 : k === 1 ? .55 : .25; }

  // ------------------------------------------------------------------ engines
  /** what is missing before engine i can turn: null or {id, txt} */
  function pre(i) {
    const y = st(), w = y.sw, T = typ(), e = S.eng[i]; if (!e) return { txt: 'Bu uçakta öyle bir motor yok.' }; if (e.fail >= 1) return { txt: Bas(yaz(i)) + ' arızalı, çalışmaz.' }; if (w.fire[i]) return { id: 'fire' + (i + 1), txt: 'Yangın kolu çekili: önce yerine it.' }; if (!w.bat || !S.elec) return { id: 'bat', txt: 'Elektrik yok: önce aküyü aç.' };
    if (T.piston) return !w.pump ? { id: 'pump', txt: 'Yakıt vanası kapalı: önce onu aç.' } : !w.mag ? { id: 'mag', txt: 'Manyetolar kapalı: ateşleme olmaz. Önce onları aç.' } : !w.lev[0] ? { id: 'lev1', txt: 'Karışım kolu kapalı: önce onu ileri it.' } : null; if (T.jfs) return !w.pump ? { id: 'pump', txt: 'Yakıt pompaları kapalı: önce onları aç.' } : null;
    const doz = w.apu && y.apu < .95 && (S.elec > 0); if (S.elec < 1 && !T.prop && S.gnd && w.apu) return doz ? { id: 'apu', txt: 'APU açılıyor: yarım dakika bekle.' } : { id: 'apugen', txt: 'APU çalışıyor ama elektriği bağlı değil: APU jeneratörünü aç.' };
    if (S.elec < 1 && !T.prop && S.gnd) return { id: w.ext || !y.extAv ? 'apu' : 'ext', txt: w.ext || !y.extAv ? 'Marş için elektrik az: APU’yu (kuyruktaki küçük motor) çalıştır.' : 'Marş için elektrik az: yer elektriğini bağla.' }; if (!w.pump) return { id: 'pump', txt: 'Yakıt pompaları kapalı: önce onları aç.' }; if (T.prop) return null;
    if (y.ductPsi < 18 && (S.gnd || S.ias < 200)) return y.apu > .94 ? { id: 'apubl', txt: 'Marş havası yok: APU havasını (bleed) aç.' } : { id: 'apu', txt: doz ? 'APU açılıyor: yarım dakika bekle.' : 'Marş için basınçlı hava gerek: önce APU’yu çalıştır.' }; if (S.gnd && w.pack[0] + w.pack[1] > 1 && y.ductPsi < 26) return { id: 'pack1', txt: 'Hava yetmiyor: marş sırasında klima paketlerini (PACK) kapat.' }; return null;
  }
  /** start one engine. In 'gercek' a missing switch is only named; otherwise the co-pilot sets it. Returns true when the engine turns or will turn */
  function start(i, force) {
    const y = st(), e = S.eng[i]; if (!e) return false; if (runs(e) || y._.ph[i]) return true; if (e.fail >= 1) { note(pre(i).txt); return false; } const w = y.sw;
    if (force || level() !== 'gercek' || cop()) { prep(y); let m = pre(i); if (m && (m.id === 'apu' || m.id === 'apubl' || m.id === 'apugen' || m.id === 'ext')) { y._.want = y._.want || []; if (!y._.want.includes(i)) y._.want.push(i); if (!w.apu && !force) note('Önce APU çalışıyor, ardından ' + yaz(i) + ' marşa basacak.', 'iyi'); w.apu = w.apubl = w.apugen = 1; return true; } if (m) { note(m.txt); return false; } w.lev[i] = 1; }
    else { const m = pre(i), p = y._; p.ist = i; p.istT = p.at; p.istK = m ? m.id : 'ok'; if (m) { note(m.txt, 'uyari', m.id, m.id === 'pack1' || m.id && m.id.slice(0, 4) === 'fire' ? 0 : 1); return false; } }
    crankOn(y, i); return true;
  }
  const stId = i => (typ().st === 'kol' ? 'lev' : 'st') + (i + 1);
  /** 'gercek': after the first try to start an engine by hand every next missing switch is named as soon as the last one is done */
  function rehber(y, p) {
    const i = p.ist; if (i === undefined || p.at - p.istT > 300 || p.seq || runs(S.eng[i]) || p.ph.some(q => q)) return; const m = pre(i), k = m ? m.id : 'ok'; if (k === p.istK || k === 'apu' && y.sw.apu) return; p.istK = k;
    if (m) note(m.txt, 'uyari', k, k === 'pack1' ? 0 : 1); else note(typ().st === 'kol' ? `Her şey hazır: ${yaz(i)} için yakıt kolunu aç, marş kendiliğinden başlar.` : typ().piston ? 'Her şey hazır: motor için kontak anahtarını çevir.' : `Her şey hazır: ${yaz(i)} için marşa bas.`, 'iyi', stId(i));
  }
  /** an engine started by hand runs: which one is next, and at the end what still is switched off */
  function calisti(y, i) {
    const w = y.sw, T = typ(), n = S.eng.length, j = S.eng.findIndex((e, k) => k !== i && !runs(e) && !(e.fail >= 1)), t = n > 1 ? Bas(yaz(i)) + ' çalıştı.' : 'Motor çalıştı.'; if (j >= 0) { y._.ist = j; y._.istT = y._.at; y._.istK = 'ok'; note(t + ' Şimdi ' + yaz(j) + '.', 'iyi', stId(j)); return; }
    const l = [], a = [], q = (k, ad, m = n) => { let b = 0; for (let e = 0; e < m; e++) if (!w[k][e]) { l.push(k + (e + 1)); b = 1; } if (b) a.push(ad); }, z = (k, ad) => { if (!w[k]) { l.push(k); a.push(ad); } }; q('gen', T.piston ? 'alternatör' : n > 1 ? 'jeneratörler' : 'jeneratör'); if (!T.piston) q('hy', n > 1 ? 'hidrolik pompaları' : 'hidrolik pompası'); if (!T.lite) { q('bl', 'motor havası (bleed)'); q('pack', 'klima paketleri', 2); } if (T.jfs) { z('oks', 'oksijen'); z('kan', 'kanopi'); } z('probe', 'pitot ısıtması'); note(t + (a.length ? ' Sırayla aç: ' + a.join(', ') + '.' : ''), 'iyi', l.length ? l : null);
  }
  function crankOn(y, i) { const p = y._; p.ph[i] = 1; p.t[i] = 0; p.n0[i] = S.eng[i].n2; y.sw.st[i] = 1; S.eng[i].start = 1; S.eng[i].fuel = 0; BUS.emit('sys', { k: 'mars', i, on: 1 }); }
  function crankOff(y, i) { y._.ph[i] = 0; y.sw.st[i] = 0; S.eng[i].start = 0; if (!S.eng[i].on) S.eng[i].fuel = undefined; }
  /** panel ready for a start: battery, pumps, no packs */
  function prep(y) { const w = y.sw, T = typ(); w.bat = w.pump = 1; if (!w.mag) w.mag = 3; if (T.piston) w.lev[0] = 1; w.oks = 1; if (T.lite) { w.gen[0] = w.hy[0] = 1; return; } if (S.gnd && !T.prop && !S.eng.some(runs)) w.pack[0] = w.pack[1] = 0; for (let i = 0; i < w.gen.length; i++) if (!w.fire[i]) w.gen[i] = w.bl[i] = w.hy[i] = 1; w.hyel = 1; }
  /** starts every engine one after the other, APU included; also the "one button" of the player */
  function basla() { const y = st(); if (S.eng.every(e => runs(e) || e.fail >= 1)) return true; prep(y); y._.seq = 1; y._.sq = 0; return true; }
  function sequence(y, w, p, T, dt) {
    p.sq += dt; const n = S.eng.length, left = []; for (let i = 0; i < n; i++) if (!runs(S.eng[i]) && !(S.eng[i].fail >= 1)) left.push(i);
    if (!left.length) { p.seq = 0; p.doneT = 0; w.pack[0] = w.pack[1] = 1; w.probe = 1; w.apubl = 0; if (T.jfs) { w.kan = 1; w.koltuk = 1; } for (let i = 0; i < n; i++) if (!w.fire[i]) w.gen[i] = w.bl[i] = w.hy[i] = 1; if (level() !== 'yardim' || cop()) { w.apu = 0; } return; }
    if (S.eng.some((e, i) => p.ph[i] || (e.on && !runs(e)))) return; const m = pre(left[0]); if (m) { if (m.id === 'apu' || m.id === 'apubl' || m.id === 'apugen' || m.id === 'ext') { w.apu = w.apubl = w.apugen = 1; } else if (m.id === 'mag') w.mag = 3; else if (m.id === 'lev1') w.lev[0] = 1; else if (m.id && w[m.id] !== undefined) w[m.id] = 1; else if (p.sq > 120) p.seq = 0; return; }
    const grp = n > 2 ? (left.includes(3) || left.includes(0) ? [3, 0] : [1, 2]) : [left[0]]; for (const i of grp) if (left.includes(i)) { w.lev[i] = 1; crankOn(y, i); }
  }
  /** starter → fuel → light-up → idle for engines that SYS starts; levers cut the fuel */
  function engines(y, w, p, T, dt, L, A, air) {
    const n = S.eng.length; if (p.want && p.want.length && !p.ph.some(q => q)) { const i = p.want[0]; if (runs(S.eng[i]) || S.eng[i].fail >= 1) p.want.shift(); else if (!pre(i)) { p.want.shift(); w.lev[i] = 1; crankOn(y, i); } }
    for (let i = 0; i < n; i++) {
      const e = S.eng[i], q = p.ph[i]; if (e.on && !w.lev[i] && !q) { e.on = 0; p.on[i] = 0; e.fuel = undefined; e.start = 0; BUS.emit('sys', { k: 'yakit', i, on: 0 }); }
      if (q === 1) {
        p.t[i] += dt; if (e.on) { p.ph[i] = 2; continue; } const air2 = T.prop || T.lite ? S.elec > 0 : y.ductPsi > 14 || S.ias > 200; if (!air2 || e.fail >= 1 || w.fire[i]) { crankOff(y, i); note(w.fire[i] || e.fail >= 1 ? 'Marş kesildi.' : 'Marş kesildi: ' + (T.prop || T.lite ? 'elektrik' : 'marş havası') + ' yetmedi.'); continue; }
        // flight models that do not know the starter: turn the engine here
        if (p.t[i] > .8 && !p.spin && e.n2 - p.n0[i] < .6) p.spin = 1; if (p.spin && e.n2 < 27) e.n2 += (2.6 + e.n2 / 5) * dt * (T.piston ? 4 : 1);
        if ((T.piston ? p.t[i] > 1.1 && e.n2 > 5 && w.mag : e.n2 >= (T.prop ? 12 : 20)) && w.lev[i]) { if (!y.pumps) { if (!p.said['yk' + i]) { p.said['yk' + i] = 1; note('Yakıt gelmiyor: yakıt pompalarını aç.', 'uyari', 'pump'); } } else { p.ph[i] = 2; e.fuel = 1; e.on = 1; p.on[i] = 1; BUS.emit('sys', { k: 'yakit', i, on: 1 }); } }
        else if (e.n2 >= 20 && p.t[i] > 14 && !p.said['lv' + i]) { p.said['lv' + i] = 1; note(T.jfs ? 'Motor dönüyor: şimdi yakıtı aç (gaz kolu IDLE).' : `Motor dönüyor: şimdi ${T.prop ? 'devir kolunu' : 'yakıt kolunu'} aç (${i + 1}).`, 'iyi', 'lev' + (i + 1)); }
        if (p.t[i] > 75) { crankOff(y, i); note('Marş motoru soğusun diye durdu. Tekrar dene.'); }
      } else if (q === 2) { p.t[i] += dt; if (!e.on || e.fail >= 1) crankOff(y, i); else if (runs(e)) { crankOff(y, i); if (L === 'gercek' && !cop() && !p.seq) calisti(y, i); else if (L !== 'yardim' && !cop()) note(Bas(yaz(i)) + ' çalıştı.', 'iyi'); } else if (e.n2 > 54 && e.start) { e.start = 0; w.st[i] = 0; } if (p.t[i] > 120) crankOff(y, i); }
    }
    if (T.prop) { y.cl = y.cl || []; for (let i = 0; i < n; i++) y.cl[i] = w.lev[i] && !(S.eng[i].fail >= 1 && w.fire[i]) ? 2 : w.lev[i] || S.gnd ? 1 : 0; y.hotel = y.apu; }
  }
  /** pumps off at height: the engines suck the fuel themselves only below about 20000 ft */
  function fuelStarve(y, w, p, L, air) { if (!air || y.pumps || L !== 'gercek' || cop() || S.alt < 20000 || !S.eng.some(runs)) { p.star = 0; return; } p.star = (p.star || 0) + .5; if (p.star === 5) note('Yakıt basıncı düşük: yakıt pompalarını aç, yoksa motorlar susar.', 'kotu'); if (p.star > 60) { p.star = 0; const i = S.eng.findIndex(runs); w.lev[i] = 0; note(Bas(yaz(i)) + ' yakıtsız kaldı ve sustu. Pompaları aç, motoru yeniden çalıştır.', 'kotu'); } }

  /** carburettor ice of the light aircraft: damp air between about −5 and 22 °C, worst with little power. y.carb 0..1 */
  function carb(y, w, p, dt, L) {
    const e = S.eng[0]; if (!w.mag && e.on && !p.ph[0]) { e.on = 0; p.on[0] = 0; w.lev[0] = 0; } const T = y.oat, damp = clamp(.25 + .6 * (WX.inCloud ? WX.inCloud(S.y) : 0) + .6 * WX.rain + .4 * (WX.snow || 0) + (WX.vis < 5000 ? .3 : 0), 0, 1), low = 1 - .75 * clamp((S.ctl.thr[0] || 0) / .8, 0, 1), k = runs(e) && !S.gnd ? damp * low * sstep(-8, 2, T) * (1 - sstep(16, 24, T)) : 0;
    y.carb = clamp(y.carb + (w.carb ? -dt / 14 : k > .12 ? k * dt / 300 : -dt / 200), 0, 1); if (L === 'yardim' || cop()) return;
    if (y.carb > .45 && once(p, 'carb', 60, () => note('Motor pürüzlü çalışıyor: karbüratör buzlanıyor. Karbüratör ısısını aç.', 'kotu'))) return; if (y.carb >= 1 && L === 'gercek') { y.carb = .6; w.lev[0] = 0; note('Karbüratör buzdan tıkandı, motor sustu. Karbüratör ısısını aç, karışımı ileri it ve yeniden marşa bas.', 'kotu'); }
  }

  // ------------------------------------------------------------------ ice
  const iceAt = y => { let k = WX.ice; if (k === undefined) { const T = y.oat; k = WX.inCloud ? WX.inCloud(S.y) * sstep(2, -3, T) * (1 - sstep(-20, -32, T)) : 0; } return y._.buzT > 360 || y._.buzT > 0 && WX.inCloud && WX.inCloud(S.y) > .1 ? max(k, .75) : k; };
  function ice(y, w, p, dt, air, L) { const T = typ();
    y.oat = WX.oat ? WX.oat(S.y) : WX.T - S.alt * .00198; if (p.buzT > 0) p.buzT -= dt; const q = air ? iceAt(y) : 0, wet = y.oat < 5 && (WX.rain + WX.snow > .1); y.icing = q; const n = S.eng.length;
    const wOn = w.wice && y.bleed > .5 && !T.lite ? 1 : 0, eOn = w.eice && S.eng.some(runs) ? 1 : 0; y.antiIce.wing = wOn; y.antiIce.eng = eOn;
    let d = q > .05 && !wOn ? q * dt / 210 : 0; if (wOn) d -= dt / 35; if (y.oat > 2) d -= dt / 70; else if (T.jfs && S.ias > 320) d -= dt / 60; else if (q < .03) d -= dt / 1500; y.ice = clamp(y.ice + d, 0, 1);
    if (air && q > .15 && !w.probe && L === 'gercek' && !cop()) y.pitot = min(1, y.pitot + dt * q / 60);
    for (let i = 0; i < n; i++) { const e = S.eng[i]; if (eOn || q < .05 || !runs(e)) { p.eice[i] = max(0, p.eice[i] - dt / (eOn ? 15 : 200)); continue; } if (L === 'yardim' || cop()) continue; p.eice[i] += q * dt / (240 + 200 * i); if (T.piston) continue; if (p.eice[i] > .55 && !p.said.eb) { p.said.eb = 1; note('Motor girişi buzlanıyor: motor buz önlemeyi aç.', 'uyari'); } if (p.eice[i] > 1 && L === 'gercek' && i === 0) { p.eice[i] = 0; w.lev[i] = 0; note(Bas(yaz(i)) + ' buz yuttu ve sustu. Motor buz önlemeyi aç, sonra yeniden çalıştır.', 'kotu'); } }
    y.wet = q > .05 || (S.gnd && wet) ? 1 : 0; if (eOn) p.said.eb = 0;
  }

  // ------------------------------------------------------------------ the three levels
  const once = (p, k, gap, f) => { if (p.rem[k] !== undefined && p.at - p.rem[k] < gap) return false; p.rem[k] = p.at; f(); return true; };
  /** the co-pilot keeps every switch where it belongs */
  function manage(y, w, p, T, air) {
    const F = flt(), any = S.eng.some(runs), all = S.eng.every(e => runs(e) || e.fail >= 1), busy = p.seq || p.ph.some(q => q) || S.eng.some(e => e.on && !runs(e)); w.bat = 1; if (!any && !p.seq && y.extAv && !(y.apu > .95)) w.ext = 1; if (any || y.apu > .95) w.ext = 0;
    if (T.lite) { w.mag = 3; w.oks = 1; if (S.eng[0].fail < .25) w.pump = 1; w.probe = any ? 1 : 0; w.gen[0] = w.hy[0] = w.fire[0] ? 0 : 1; if (T.piston) { w.carb = y.carb > .12 || w.carb && y.carb > .01 ? 1 : 0; w.eice = 0; } else { w.eice = y.icing > .04 ? 1 : 0; const f = F && F.ph; w.kan = any || air || S.gs > 2 || f === 'taksi' ? 1 : w.kan && f !== 'park' && f !== 'bitti' ? w.kan : 0; w.koltuk = any && S.gs > 1 || air ? 1 : 0; if (any) w.ext = 0; } fixFail(y, w, p, T, air); return; }
    w.pump = 1; w.hyel = 1; for (let i = 0; i < w.gen.length; i++) if (!w.fire[i]) { w.bl[i] = 1; w.gen[i] = T.prop && !i && y.fails.elektrik ? 0 : 1; if (i || !y.fails.hidrolik) w.hy[i] = 1; } w.apugen = 1;
    if (!busy) { w.pack[0] = w.pack[1] = 1; if (any && S.gnd && S.gs > 3 || air) w.apubl = 0; if (S.apu > .5 && all && (air || S.gs > 12) && !y.fails.elektrik) w.apu = 0; } else if (!any && S.gnd && !T.prop) { w.pack[0] = w.pack[1] = 0; if (y.apu > .5) w.apubl = 1; }
    if (S.gnd && !any && !busy && !p.seq && F && ['hazır', 'pushback'].includes(F.ph) && !w.apu) { w.apu = 1; w.apubl = 1; }
    w.probe = any ? 1 : 0; w.eice = y.wet || y.icing > .04 ? 1 : 0; w.wice = air && (y.icing > .12 && y.ice > .02 || y.ice > .05) ? 1 : y.ice > .01 && w.wice ? 1 : 0;
    if (air && !any) { w.apu = T.prop ? 0 : 1; w.apubl = 1; }
    fixFail(y, w, p, T, air);
  }
  /** 'yardim': the co-pilot works through the checklist and says what he did; flying stays with the player */
  function fixFail(y, w, p, T, air) {
    const f = y.fails, say = (k, txt, t) => { if (p.at - (f['_' + k] || (f['_' + k] = p.at)) > t && !p.said[k]) { p.said[k] = 1; note(txt, 'iyi'); return true; } return p.said[k]; };
    if (f.elektrik && (T.lite ? p.genBad[0] : T.prop ? p.genBad[1] : 1) && say('elektrik', T.prop || T.lite ? 'Jeneratör yeniden bağlandı.' : 'Yardımcı pilot APU’yu çalıştırıyor: elektrik geri gelecek.', T.lite ? 16 : 6)) { if (T.prop) p.genBad[1] = 0; else if (T.lite) p.genBad[0] = 0; else { w.apu = 1; w.apugen = 1; } }
    // what the checklist asks for stays as it is asked
    if (f.buz) { if (T.piston) w.carb = 1; else { w.eice = 1; if (!T.lite) w.wice = 1; } say('buz', T.piston ? 'Karbüratör ısısı açıldı. Şimdi buluttan çık.' : 'Yardımcı pilot buz önlemeyi açtı. Şimdi buluttan çık.', 4); }
    if (f.motor && T.piston) w.carb = 1;
    if (f.hidrolik && !T.lite && w.hy[0] && p.at - (f._hidrolik || (f._hidrolik = p.at)) > 10) { w.hy[0] = 0; note('Yardımcı pilot kaçıran pompayı kapattı.', 'iyi'); }
    if (f.basinc && !p.said.bas) { p.said.bas = 1; S.belts = 1; }
    if (S.ctl.gear && !S.gnd && (f.takim || f.hidrolik && y.hyd[0] < .5) && S.gearPos < .9) { p.gT = (p.gT || 0) + .5; if (p.gT > 14 && !w.galt) { w.galt = 1; note(T.jfs ? 'Tekerlekler yedek sistemle iniyor.' : 'Yardımcı pilot tekerlekleri yedek sistemle indiriyor.', 'iyi'); } }
    for (let i = 0; i < S.eng.length; i++) if (S.eng[i].fire && !w.fire[i]) { p.fT = (p.fT || 0) + .5; if (p.fT > 20) { p.fT = 0; kol(i); note(T.lite ? 'Motorun yakıtı kesildi.' : 'Yardımcı pilot yangın kolunu çekti.', 'iyi'); } }
  }
  /** 'orta': one short reminder at a time, long pauses in between */
  function remind(y, w, p, T, air) {
    const any = S.eng.some(runs), all = S.eng.every(e => runs(e) || e.fail >= 1); if (any && !p.seq && !p.ph.some(q => q)) p.doneT += .5; else p.doneT = 0; if (p.at - (p.remT || -99) < 12) return;
    const say = (k, c, t, g = 90) => { if (c && once(p, k, g, () => note(t, 'uyari', { gen: 'gen1', pump: 'pump', kan: 'kan', oks: 'oks', probe: 'probe', carb: 'carb', eice: 'eice', wice: 'wice', pack: 'pack1' }[k]))) { p.remT = p.at; return true; } return false; };
    if (T.lite) { say('gen', any && p.doneT > 8 && !w.gen[0], T.piston ? 'Alternatör kapalı: aç, yoksa akü biter.' : 'Ana jeneratör kapalı: aç.') || say('pump', any && !w.pump, 'Yakıt kapalı: aç.') || say('kan', T.jfs && !w.kan && (any && p.doneT > 10 || S.gs > 3), 'Kanopi açık: kapat.', 30) || say('oks', T.jfs && !w.oks && any, 'Oksijen kapalı: aç.') || say('probe', any && p.doneT > 15 && !w.probe && y.oat < 8, 'Pitot ısıtması kapalı: aç.') || say('carb', y.carb > .2 && !w.carb, 'Karbüratör buzlanıyor: ısısını aç.', 60) || say('coff', w.carb && y.carb < .01 && air && S.ctl.thr[0] > .6, 'Karbüratör temiz: ısıyı kapatabilirsin, güç artar.', 200) || say('eice', T.jfs && y.icing > .1 && !w.eice, 'Bulutta buz var: motor buz önlemeyi aç.'); return; }
    say('gen', any && p.doneT > 8 && !w.gen.some((g, i) => g && runs(S.eng[i])), 'Jeneratörler kapalı: Sistemler panelinden aç.') || say('pump', any && !w.pump, 'Yakıt pompaları kapalı: aç.') || say('probe', any && p.doneT > 15 && !w.probe, 'Hız ölçerlerin (pitot) ısıtması kapalı: aç.') || say('pack', any && p.doneT > 15 && !(w.pack[0] + w.pack[1]), 'Klima paketleri kapalı: açmazsan kabin basınçlanmaz.')
      || say('apu', all && p.doneT > 30 && w.apu && S.gs > 5, 'APU hâlâ çalışıyor: motorlar yeter, kapatabilirsin.', 300) || say('eice', y.icing > .1 && !w.eice, 'Bulutta buz var: motor buz önlemeyi aç.') || say('wice', y.ice > .15 && !w.wice, 'Kanatlar buz tutuyor: kanat buz önlemeyi aç.', 60) || say('iceoff', w.wice && y.ice < .01 && y.icing < .02 && air, 'Buz kalmadı: kanat buz önlemeyi kapatabilirsin.', 400);
  }
  /** 'gercek': only the consequences are announced */
  function hard(y, w, p, T, air) {
    if (y.elecK === 'aku' && y.aku < .3 && once(p, 'aku', 120, () => note('Akü bitiyor: jeneratör ya da APU aç.', 'kotu', 'gen1'))) return; if (y.ice > .35 && !w.wice && once(p, 'kbuz', 120, () => note('Kanatlarda kalın buz var, uçak ağırlaşıyor.', 'kotu', 'wice'))) return; if (y.pitot > .5 && once(p, 'pit', 200, () => note('Hız göstergesi dondu: pitot ısıtmasını aç, güç ve burun açısıyla uç.', 'kotu', 'probe'))) return;
    if (T.jfs && !w.kan && S.gs > 25 && once(p, 'kan', 25, () => note('Kanopi açık! Dur ve kapat.', 'kotu', 'kan'))) return; if (!T.lite && air && !y.pack && S.alt > 6000 && !y.fails.basinc && once(p, 'pack', 150, () => note('Kabin basınçlanmıyor: klima paketlerini ve motor havasını kontrol et.', 'kotu', 'pack1'))) return;
  }

  // ------------------------------------------------------------------ failures
  const FA = { hidrolik: 'Hidrolik arızası', basinc: 'Kabin basıncı', takim: 'İniş takımı arızası', elektrik: 'Elektrik arızası', buz: 'Ağır buzlanma', flap: 'Flap sıkıştı', motor: 'Motor arızası', yangin: 'Motor yangını' };
  /** can this failure happen to the present type? */
  const can = k => { const T = typ(); return !(T.piston && (k === 'hidrolik' || k === 'basinc' || k === 'takim') || S.ac.gearFix && k === 'takim' || T.jfs && k === 'flap'); };
  /** k: a key of FA; i: engine for 'motor' and 'yangin'. Returns true when the failure is on */
  function fail(k, i = 0) {
    if (!FA[k] || !can(k)) return false; const y = st(), f = y.fails, p = y._, T = typ(); for (const q in p.said) delete p.said[q]; i = clamp(i | 0, 0, S.eng.length - 1);
    if (k === 'motor' || k === 'yangin') { const e = S.eng[i]; if (k === 'motor') e.fail = 1; else { e.fire = 1; e.fail = max(e.fail, .3); y.sw.sise[i] = 0; } f[k] = k === 'yangin' && level() === 'gercek' ? 2 : 1; p.fi = i; }
    else {
      f[k] = 1; delete f['_' + k]; if (k === 'elektrik') { p.genBad.fill(1); y.sw.apugen = y.apu > .5 ? y.sw.apugen : 0; } if (k === 'flap') y.flapStuck = S.flapIdx !== undefined ? S.flapIdx : S.ctl.flap; if (k === 'buz') { p.buzT = 420; y.ice = max(y.ice, .3); }
      const t = { hidrolik: `Hidrolik kaçağı: ${T.hy[0]} sistemin basıncı düşüyor.`, basinc: 'Kabin basıncı kaçıyor! Hızla 10.000 feet altına in.', takim: 'İniş takımında arıza var: tekerlekler kolla inmeyebilir.', elektrik: T.piston ? 'Alternatör sustu: uçak yalnız aküyle çalışıyor.' : T.jfs ? 'Ana jeneratör sustu: acil güç ünitesi (EPU) devrede.' : 'Jeneratörler devreden çıktı, uçak aküyle çalışıyor.', buz: 'Ağır buzlanma: kanatlar buz tutuyor.', flap: 'Flaplar sıkıştı: olduğu yerde kaldı.' }[k]; if (t) note(t, 'kotu');
    }
    BUS.emit('sys', { k: 'ariza', ad: k, on: 1 }); return true;
  }
  function clear(k) { const y = st(); if (k) { delete y.fails[k]; delete y.fails['_' + k]; } else y.fails = {}; const p = y._; if (!k || k === 'elektrik') p.genBad.fill(0); if (!k || k === 'flap') y.flapStuck = null; if (!k || k === 'buz') p.buzT = 0; if (!k || k === 'basinc') { y.masks = 0; y.sw.masks = 0; } if (!k || k === 'motor' || k === 'yangin') for (const e of S.eng) if (!k || !e.fire) { if (!k) e.fire = 0; if (k !== 'yangin') e.fail = 0; } return true; }
  /** a failure disappears from the list when it has lost its meaning */
  function checkFail(y, p) { const f = y.fails; if (f.yangin && !S.eng.some(e => e.fire)) { delete f.yangin; if (S.eng.some(e => e.fail >= 1)) f.motor = 1; } if (S.eng.some(e => e.fire) && !f.yangin) f.yangin = 1; if (f.motor && !S.eng.some(e => e.fail >= 1)) delete f.motor; else if (!f.motor && !f.yangin && S.eng.some(e => e.fail >= 1)) f.motor = 1; if (f.buz && p.buzT <= 0 && y.ice < .03 && y.icing < .05) { delete f.buz; note('Buz temizlendi.', 'iyi'); } if (f.elektrik && y.gen.every(g => g)) delete f.elektrik; }
  /** keys of the active failures, most urgent first */
  const ORD = ['yangin', 'basinc', 'motor', 'elektrik', 'hidrolik', 'buz', 'takim', 'flap']; const aktif = () => { const y = st(); return ORD.filter(k => y.fails[k]); };
  /** the short checklist of a failure: [{txt, done(), act?()}] */
  function steps(k) {
    const T = typ(), y = () => S.sys, w = () => S.sys.sw, i = max(0, S.eng.findIndex(e => k === 'yangin' ? e.fire : e.fail >= 1)), I = k === 'yangin' && !S.eng.some(e => e.fire) ? st()._.fi || 0 : i, N = '(' + (I + 1) + ')', s = (txt, done, id) => ({ txt, done, act: id ? () => act(id) : null, id: id || null }), cyc = j => ({ txt: '', done: null, act: () => { st().sw.gen[j] = 0; act('gen' + (j + 1)); }, id: 'gen' + (j + 1) }), sg = (txt, done, j) => Object.assign(cyc(j), { txt, done }), vls = () => { try { return FDM.vspeeds(S).vls; } catch (e) { return S.ac.vref; } };
    if (T.piston) { // light aircraft: short lists from the flying school
      if (k === 'elektrik') return [sg('Alternatör anahtarını kapat, sonra aç', () => !!y().gen[0], 0), s('Gereksiz ışıkları kapat', () => !S.lt.land && !S.lt.taxi || !!y().gen[0]), s('En yakın meydana in', () => S.gnd)];
      if (k === 'buz') return [s('Pitot ısıtmasını aç', () => !!w().probe, 'probe'), s('Karbüratör ısısını aç', () => !!w().carb, 'carb'), s('Buluttan çık, daha sıcak havaya in', () => y().icing < .05 && y().ice < .05), s('Hızı 70 knot üstünde tut', () => S.ias > 70 || S.gnd)];
      if (k === 'motor') return [s('Burnu indir, 65 knot ile süzül', () => S.gnd || abs(S.ias - 68) < 12), s('Karbüratör ısısını aç', () => !!w().carb, 'carb'), s('Yakıt vanasına bak: açık olmalı', () => !!w().pump, 'pump'), s('Düz bir yer ya da pist seç, oraya süzül', () => S.gnd), s('İnmeden önce flapı tam aç', () => S.ctl.flap >= S.ac.ldFlap || S.gnd)];
      if (k === 'yangin') return [s('Karışım kolunu kapat (yakıt kesilir)', () => !w().lev[0], 'lev1'), s('Yakıt vanasını kapat', () => !w().pump, 'pump'), s('Alevler sönene kadar bekle', () => !S.eng[0].fire), s('65 knot ile süzül, düz bir yere in', () => S.gnd)];
    }
    if (T.jfs) {
      if (k === 'elektrik') return [s('Acil güç ünitesine (EPU) bak: çalışıyor olmalı', () => y().rat > .9 || !!y().gen[0]), sg('Ana jeneratörü kapat, sonra aç', () => !!y().gen[0], 0), s('En yakın meydana in', () => S.gnd)];
      if (k === 'motor') return [s('Burnu indir, 210 knot ile süzül', () => S.gnd || abs(S.ias - 210) < 30), s('Yakıtı kapat: bu motor bir daha çalışmaz', () => !w().lev[0], 'lev1'), s('En yakın piste süzül', () => S.gnd), s('Tekerlekleri yedek sistemle indir', () => S.gearPos > .95, 'galt')];
      if (k === 'yangin') return [s('Gazı kes', () => (S.ctl.thr[0] || 0) < .1), s('Yakıtı kapat', () => !w().lev[0], 'lev1'), s('Işık sönene kadar bekle', () => !S.eng[0].fire), s('En yakın piste süzül', () => S.gnd)];
      if (k === 'basinc') return [s('Oksijeni aç', () => !!w().oks, 'oks'), s('10.000 feet altına in', () => S.alt < 10500), s('En yakın meydana in', () => S.gnd)];
      if (k === 'hidrolik') return [s('Hızı 300 knot altına indir', () => S.ias < 300), s('Yumuşak uç, sert manevra yapma', () => S.nz < 2.5), s('Tekerlekleri yedek sistemle indir', () => S.gearPos > .95, 'galt'), s('Uzun pist seç, frene nazik bas', () => S.gnd && S.gs < 40)];
      if (k === 'buz') return [s('Motor buz önlemeyi aç', () => !!w().eice, 'eice'), s('Sensör ısıtmasını aç', () => !!w().probe, 'probe'), s('Hızlan ya da buluttan çık', () => y().icing < .05 && y().ice < .05)];
    }
    if (k === 'hidrolik') return [s(`Kaçıran pompayı kapat (Hidrolik 1)`, () => !w().hy[0], 'hy1'), s('Hızı 250 knot altına indir', () => S.ias < 250), s('Flapları erken aç, yavaş inerler', () => S.ctl.flap >= S.ac.ldFlap - 1), s('Tekerlekleri yedek sistemle indir', () => S.gearPos > .95, 'galt'), s('Uzun pist seç, frene nazik bas', () => S.gnd && S.gs < 40)];
    if (k === 'basinc') return [s('Oksijen maskelerini tak', () => !!y().masks, 'masks'), s('Kemer ikazını aç', () => !!S.belts, 'belts'), s('Gazı kes, hız kırıcıyı aç, alçal', () => S.vs < -2000 || S.alt < 10500), s('10.000 feete inip uçağı düzelt', () => S.alt < 10500), s('En yakın uygun meydana in', () => S.gnd)];
    if (k === 'takim') return [s('Tekerlek kolunu aşağı al', () => !!S.ctl.gear), s('Hızı 220 knot altına indir', () => S.ias < 220 || S.gnd), s('Yedek indirmeyi aç', () => !!w().galt, 'galt'), s('Üç yeşil ışığı bekle (yaklaşık 15 saniye)', () => S.gearPos > .95), s('İn, pistte dur', () => S.gnd && S.gs < 40)];
    if (k === 'elektrik') return T.prop ? [s('1 numaralı jeneratörü kapat', () => !w().gen[0] || y().gen[0], 'gen1'), sg('2 numaralı jeneratörü kapat, sonra aç', () => !!y().gen[1], 1), s('Göstergeleri kontrol et', () => S.elec === 1)] : [s('Akünün açık olduğuna bak', () => !!w().bat, 'bat'), s('APU’yu (kuyruktaki küçük motor) çalıştır', () => !!w().apu || y().apu > .95, 'apu'), s('APU jeneratörünü aç', () => !!w().apugen, 'apugen'), s('APU hazır olana kadar bekle (yarım dakika)', () => y().apu > .95 || y().gen.some(g => g)), sg('2 numaralı jeneratörü kapat, sonra aç', () => y().gen.some(g => g), 1), s('En yakın uygun meydana in', () => S.gnd)];
    if (k === 'buz') return [s('Motor buz önlemeyi aç', () => !!w().eice, 'eice'), s('Kanat buz önlemeyi aç', () => !!w().wice, 'wice'), s('Sensör ısıtmasını kontrol et', () => !!w().probe, 'probe'), s('Hızı koru: en az ' + round(vls() + 20) + ' knot', () => S.ias > vls() + 15 || S.gnd), s('Buluttan çık: alçal ya da yüksel', () => y().icing < .05 && y().ice < .05)];
    if (k === 'flap') return [s('Hızı 210 knot altında tut', () => S.ias < 210), s('Flap kolunu durduğu yere getir', () => y().flapStuck === null || abs(S.ctl.flap - y().flapStuck) < .6), s('Yaklaşmaya 20 knot ekle', () => S.gnd || S.ias > S.ac.vref + 12), s('Otomatik freni MAX yap, uzun piste in', () => S.ctl.abrk === 3 || S.gnd)];
    if (k === 'motor') return [s('Dümenle burnu düz tut', () => abs(S.ny || 0) < .06 || abs(S.beta || 0) < 3), s('Duran motorun yakıt kolunu kapat ' + N, () => !w().lev[I], 'lev' + (I + 1)), s('Kalan motorlara güç ver', () => S.eng.some((e, j) => j !== I && e.n1 > 55) || S.gnd || S.vs < -300), s('En yakın uygun meydana in', () => S.gnd)];
    if (k === 'yangin') return [s('Gazı rölantiye çek ' + N, () => (S.ctl.thr[I] || 0) < .1 || w().fire[I]), s('Yangın kolunu çek ' + N, () => !!w().fire[I], 'fire' + (I + 1)), s('Yangın tüpünü boşalt ' + N, () => w().sise[I] > 0, 'sise' + (I + 1)), ...(w().sise[I] === 9 && S.eng[I].fire ? [s('Yangın sürüyor: aynı tüpe bir kez daha bas ' + N, () => w().sise[I] !== 9, 'sise' + (I + 1))] : []), s('Işık sönene kadar bekle', () => !S.eng[I].fire), s('En yakın uygun meydana in', () => S.gnd)]; return [];
  }
  /** pull the fire handle of engine i: fuel, generator, bleed and hydraulics of that engine off, first bottle */
  function kol(i = 0) { const y = st(), w = y.sw, e = S.eng[i]; if (!e) return false; w.fire[i] = 1; w.lev[i] = 0; e.on = 0; y._.on[i] = 0; e.fuel = undefined; e.start = 0; y._.ph[i] = 0; if (typ().lite) w.fire[i] = 0; else if (e.fire && !w.sise[i] && (level() !== 'gercek' || cop())) w.sise[i] = 1; BUS.emit('sys', { k: 'yangin', i, on: 1 }); return true; }
  function sise(i) { const y = st(), w = y.sw; if (!w.fire[i]) { note('Önce yangın kolunu çek.', 'uyari', 'fire' + (i + 1)); return false; } w.sise[i] = w.sise[i] === 9 ? 2 : w.sise[i] || 1; y._.fo[i] = 0; return true; }

  // ------------------------------------------------------------------ switches: one table for the phone panel, the overhead and the checklists
  const DEF = {}; let defT = '';
  /** id → {ad, kind, on(), val(), act(), lamp()}; lamp: 0 dark, 1 working, 2 fault, 3 available, 4 switched off although it is needed */
  function defs() {
    if (defT === S.type) return DEF; for (const k in DEF) delete DEF[k]; defT = S.type; const T = typ(), n = S.eng.length, w = () => st().sw, y = () => st(), any = () => S.eng.some(runs), ab = T.st === 'kol';
    const d = (id, ad, o) => { DEF[id] = Object.assign({ id, ad, kind: 'sw', on: () => !!w()[id], val: null, act: () => { const s = w(); s[id] = s[id] ? 0 : 1; }, lamp: () => DEF[id].on() ? 1 : 4 }, o); }, arr = (k, i, ad, o) => d(k + (i + 1), ad, Object.assign({ on: () => !!w()[k][i], act: () => { const s = w()[k]; s[i] = s[i] ? 0 : 1; } }, o));
    d('bat', 'Akü', { val: () => y().volt.toFixed(1) + ' V', act: () => { if (w().bat && S.elec < 1 && !S.gnd) { note('Akü uçuşta kapatılmaz: son elektrik kaynağın bu.'); return; } w().bat ^= 1; }, lamp: () => w().bat ? y().elecK === 'aku' && !S.gnd ? 2 : 1 : 4 });
    d('ext', 'Yer elektriği', { val: () => w().ext ? 'bağlı' : y().extAv ? 'hazır' : 'yok', act: () => { if (!y().extAv) { note('Yer elektriği yalnızca park yerinde var.'); return; } if (!w().bat) { note('Önce aküyü aç.', 'uyari', 'bat'); return; } w().ext ^= 1; }, lamp: () => w().ext ? 1 : y().extAv ? 3 : 0 });
    d('apu', T.prop ? 'Sağ motor, pervane frenli (hotel mode)' : 'APU (yardımcı motor)', { val: () => { const a = y().apu; return a > .95 ? 'çalışıyor' : a > .01 ? w().apu ? '%' + round(a * 100) : 'duruyor' : 'kapalı'; }, act: () => { if (T.prop && !S.gnd) { note('Bu yalnızca yerde kullanılır.'); return; } if (!w().apu && !w().bat) { note(T.prop ? 'Sağ motoru aküsüz çalıştıramazsın: önce aküyü aç.' : 'APU aküyle çalışır: önce aküyü aç.', 'uyari', 'bat'); return; } w().apu ^= 1; }, lamp: () => y().apu > .95 ? 3 : w().apu ? 1 : 0 });
    d('apubl', T.prop ? 'Hava (hotel mode)' : 'APU havası (bleed)', { lamp: () => w().apubl ? y().apu > .95 ? 1 : 0 : y().apu > .95 ? 4 : 0 }); d('apugen', T.prop ? 'Elektrik (hotel mode)' : 'APU jeneratörü', { lamp: () => w().apugen ? 1 : y().apu > .95 ? 4 : 0 });
    d('pump', T.piston ? 'Yakıt vanası' : 'Yakıt pompaları', { act: () => { w().pump ^= 1; }, lamp: () => w().pump ? S.fuel < 100 ? 2 : 1 : 4 }); d('xf', 'Çapraz besleme', { lamp: () => w().xf ? 1 : 0 });
    d('hyel', 'Elektrikli hidrolik pompa', { lamp: () => w().hyel ? S.elec === 1 ? 1 : 2 : 4 }); d('probe', T.lite ? 'Pitot ısıtması' : 'Sensör (pitot) ısıtması', { lamp: () => w().probe ? 1 : any() ? 4 : 0 }); d('eice', 'Motor buz önleme', { lamp: () => w().eice ? 1 : 0 }); d('wice', T.prop ? 'Kanat buz kırıcı' : 'Kanat buz önleme', { val: () => y().ice > .01 ? 'kanatta buz %' + round(y().ice * 100) : null, lamp: () => w().wice ? y().bleed > .5 ? 1 : 2 : y().ice > .25 ? 2 : 0 });
    for (let i = 0; i < 2; i++) arr('pack', i, 'Klima paketi ' + (i + 1), { lamp: () => w().pack[i] ? y().fails.basinc ? 2 : 1 : 4 });
    for (let i = 0; i < n; i++) {
      const E = i + 1, M = n > 1 ? 'Motor ' + E : 'Motor', r = () => runs(S.eng[i]); arr('gen', i, T.piston ? 'Alternatör' : T.jfs ? 'Ana jeneratör' : 'Jeneratör ' + E, { act: () => { const s = w().gen; s[i] = s[i] ? 0 : 1; const p = y()._; if (s[i] && p.genBad[i] && (i === 1 || n < 2)) { p.genBad[i] = 0; note((T.piston ? 'Alternatör' : 'Jeneratör') + ' yeniden bağlandı.', 'iyi'); } else if (s[i] && p.genBad[i]) note((T.piston ? 'Alternatör' : 'Jeneratör') + ' bağlanmadı.'); }, lamp: () => !w().gen[i] ? 4 : y().gen[i] ? 1 : 2 });
      arr('bl', i, M + ' havası (bleed)', { lamp: () => w().bl[i] ? r() ? 1 : 0 : 4 }); arr('hy', i, 'Hidrolik pompası ' + E, { lamp: () => !w().hy[i] ? 4 : y().fails.hidrolik && i === 0 || !r() ? 2 : 1 });
      d('st' + E, T.jfs ? 'JFS (motoru döndüren küçük türbin)' : M + (T.piston ? ' marşı' : ' marş'), { on: () => !!y()._.ph[i], val: () => r() ? 'çalışıyor' : y()._.ph[i] ? 'dönüyor %' + round(S.eng[i].n2) : null, act: () => { if (y()._.ph[i] === 1) crankOff(y(), i); else if (r()) note(M + ' zaten çalışıyor.', 'iyi'); else start(i); }, lamp: () => y()._.ph[i] ? 1 : 0 });
      d('lev' + E, T.piston ? 'Karışım kolu (yakıt)' : T.jfs ? 'Yakıt (gaz kolu IDLE)' : M + (T.prop ? ' devir kolu' : ' yakıt kolu'), { on: () => !!w().lev[i], val: () => T.prop ? !w().lev[i] ? 'yakıt kapalı' : 'otomatik' : null, act: () => lever(i), lamp: () => w().lev[i] ? 1 : 0 });
      d('fire' + E, M + ' yangın kolu', { on: () => !!w().fire[i], act: () => { if (w().fire[i]) { w().fire[i] = 0; return; } if (!S.eng[i].fire && !S.gnd && runs(S.eng[i]) && p2('f' + i)) { note('Bu motor sağlam. Yine de susturmak istiyorsan kolu bir kez daha çek.'); return; } kol(i); }, lamp: () => S.eng[i].fire ? 2 : 0 }); d('sise' + E, M + ' yangın tüpü', { on: () => w().sise[i] > 0, val: () => w().sise[i] === 10 ? 'boş' : w().sise[i] ? 'boşaltıldı' : 'dolu', act: () => sise(i), lamp: () => w().sise[i] > 0 ? 2 : 0 });
    }
    d('mag', 'Manyetolar (ateşleme)', { on: () => w().mag > 0, val: () => ['kapalı', 'sağ', 'sol', 'ikisi'][w().mag], act: () => { const s = w(); if (any()) { s.mag = s.mag === 3 ? 1 : s.mag === 1 ? 2 : 3; if (s.mag < 3) note('Tek manyeto: devir biraz düşer, bu normal. Denedikten sonra ikisine geri dön.', 'iyi'); } else s.mag = s.mag ? 0 : 3; }, lamp: () => w().mag === 3 ? 1 : 4 });
    d('carb', 'Karbüratör ısısı', { val: () => y().carb > .02 ? 'karbüratörde buz %' + round(y().carb * 100) : null, lamp: () => w().carb ? 1 : y().carb > .25 ? 2 : 0 });
    d('kan', 'Kanopi', { val: () => y().kanopi > .98 ? 'kapalı ve kilitli' : y().kanopi < .02 ? 'açık' : 'hareket ediyor', act: () => { if (w().kan && (S.gs > 5 || !S.gnd)) { note('Kanopi yalnızca uçak dururken açılır.'); return; } w().kan ^= 1; }, lamp: () => w().kan ? 1 : 2 });
    d('oks', 'Oksijen', { lamp: () => w().oks ? 1 : 4 }); d('koltuk', 'Koltuk emniyeti açık (atlama hazır)', { lamp: () => w().koltuk ? 1 : 0 });
    d('galt', 'Yedek iniş takımı indirme', { act: () => { if (S.gnd) { note('Yedek indirme yalnızca havada kullanılır.'); return; } w().galt ^= 1; if (w().galt) { S.ctl.gear = 1; BUS.emit('gear', 'down'); note('Kilitler açıldı: tekerlekler kendi ağırlığıyla iniyor.', 'iyi'); } }, lamp: () => w().galt ? 1 : 0 });
    d('masks', 'Oksijen maskeleri', { on: () => !!y().masks, act: () => { w().masks = 1; }, lamp: () => y().masks ? 1 : 0 }); d('outf', 'Basınç vanası elle açık', { lamp: () => w().outf ? 2 : 0 }); d('belts', 'Kemer ikazı', { on: () => !!S.belts, act: () => { S.belts = S.belts ? 0 : 1; if (S.belts) BUS.emit('chime'); }, lamp: () => S.belts ? 1 : 0 });
    d('basla', 'Hepsini otomatik başlat', { kind: 'btn', on: () => !!y()._.seq, act: () => { if (S.eng.every(runs)) note('Motorların hepsi çalışıyor.', 'iyi'); else { basla(); S.lt.beacon = 1; } } }); d('soguk', 'Uçağı tamamen kapat (karanlık kokpit)', { kind: 'btn', on: () => S.elec === 0, act: () => { if (!S.gnd || S.gs > 1) { note('Bu yalnızca park hâlinde olur.'); return; } reset(true); note('Uçak uyuyor. Uyandırmak için önce aküyü aç.', 'iyi'); } });
    const inf = (id, ad, val) => d(id, ad, { kind: 'info', on: () => true, act: () => { }, val }); inf('i_el', 'Elektrik kaynağı', () => ({ motor: 'motor jeneratörleri', apu: T.prop ? 'sağ motor (yerde)' : 'APU', yer: 'yer elektriği', aku: 'yalnız akü %' + round(y().aku * 100), rat: T.jfs ? 'acil güç ünitesi (EPU)' : 'rüzgâr türbini (RAT)', yok: 'yok' })[y().elecK] || 'yok'); inf('i_hy', 'Basınç', () => T.hy.map((h, k) => h + ' ' + round(y().hyd[k] * 30) * 100).join(' · ')); inf('i_bl', 'Hava basıncı', () => round(y().ductPsi) + ' psi'); inf('i_cab', 'Kabin yüksekliği', () => nfmt(round(y().cabAlt / 100) * 100) + ' ft'); inf('i_dp', 'Basınç farkı', () => nfmt(y().cabDiff, 1) + ' psi'); inf('i_oat', 'Dış hava', () => round(y().oat) + ' °C' + (y().icing > .05 ? ', buzlanma var' : '')); return DEF;
  }
  const _p2 = {}; function p2(k) { const t = Date.now(), r = !_p2[k] || t - _p2[k] > 6000; _p2[k] = t; return r; }
  /** fuel / condition lever of engine i. On an Airbus the master switch also starts the engine */
  function lever(i) {
    const y = st(), w = y.sw, e = S.eng[i]; if (w.lev[i]) { if (!S.gnd && runs(e) && !(e.fail >= 1) && !e.fire && p2('l' + i)) { note('Bu motor çalışıyor! Havada susturmak istiyorsan bir kez daha bas.'); return; } w.lev[i] = 0; if (y._.ph[i]) { crankOff(y, i); e.on = 0; y._.on[i] = 0; } return; }
    w.lev[i] = 1; if (typ().st === 'kol' && !runs(e) && !y._.ph[i]) { if (!start(i)) w.lev[i] = 0; } else if (typ().st !== 'kol' && !y._.ph[i] && !runs(e) && !(S.ias > 200)) { if (y._.ist === undefined || level() !== 'gercek') note(typ().piston ? 'Yakıt açık. Motoru kontak anahtarıyla çalıştır.' : 'Yakıt açık. Motorun dönmesi için marş düğmesine bas.', 'iyi', 'st' + (i + 1)); } else if (S.ias > 200 && !runs(e) && !y._.ph[i]) { if (!start(i)) w.lev[i] = 0; }
  }
  const act = id => { const d = defs()[id]; if (!d) return false; d.act(); const y = st(); BUS.emit('sys', { k: 'dugme', id, on: d.on() ? 1 : 0 }); if (y) summary(y); return true; };
  let lst = null, lstT = '';
  /** groups for the phone panel. The objects are kept; on and val are live getters */
  function list() {
    if (!S) return []; const D = defs(); if (lstT === S.type) return lst; lstT = S.type; const n = S.eng.length, T = typ(), N = k => Array.from({ length: n }, (_, i) => k + (i + 1));
    const it = id => { const d = D[id]; return { id, ad: d.ad, kind: d.kind, get on() { const q = DEF[id]; return q ? !!q.on() : false; }, get val() { const q = DEF[id]; return q && q.val ? q.val() : null; }, get lamp() { const q = DEF[id]; return q && q.lamp ? q.lamp() : 0; }, act: () => act(id) }; }, G = (id, ad, ids) => ({ id, ad, items: ids.map(it) });
    if (T.piston) return lst = [G('motor', 'Motor çalıştırma', ['basla', 'pump', 'lev1', 'mag', 'st1', 'carb']), G('elektrik', 'Elektrik', ['i_el', 'bat', 'gen1']), G('buz', 'Hava ve buz', ['i_oat', 'probe']), G('genel', 'Genel', ['belts', 'soguk'])];
    if (T.jfs) return lst = [G('motor', 'Motor çalıştırma', ['basla', 'pump', 'st1', 'lev1']), G('elektrik', 'Elektrik', ['i_el', 'bat', 'ext', 'gen1']), G('hidrolik', 'Hidrolik ve iniş takımı', ['i_hy', 'galt']), G('kokpit', 'Kokpit', ['kan', 'oks', 'koltuk', 'i_cab']), G('buz', 'Buz önleme', ['i_oat', 'probe', 'eice']), G('genel', 'Genel', ['soguk'])];
    return lst = [G('motor', 'Motor çalıştırma', ['basla', ...(T.st === 'kol' ? [] : N('st')), ...N('lev')]), G('elektrik', 'Elektrik', ['i_el', 'bat', 'ext', 'apu', 'apugen', ...N('gen')]), G('yakit', 'Yakıt', ['pump', 'xf']), G('hidrolik', 'Hidrolik ve iniş takımı', ['i_hy', ...N('hy'), 'hyel', 'galt']), G('hava', 'Hava ve kabin basıncı', ['i_bl', 'i_cab', 'i_dp', ...N('bl'), 'apubl', 'pack1', 'pack2', 'masks']), G('buz', 'Buz önleme', ['i_oat', 'probe', 'eice', 'wice']), G('yangin', 'Yangın', [...N('fire'), ...N('sise')]), G('genel', 'Genel', ['belts', 'soguk'])];
  }
  /** crew messages for EICAS / ECAM: [{t, k}] k 'w' | 'c' | 'm', appended to out */
  function msgs(ab, out) {
    const y = S.sys; if (!y || !y.sw) return out; const w = y.sw, T = typ(), n = S.eng.length, any = S.eng.some(runs), lite = T.lite, add = (c, t, k) => { if (c) out.push({ t, k }); }, E = (i, a, b) => n < 2 ? a + ' ' + b : ab ? a + ' ' + (i + 1) + ' ' + b : a + ' ' + (n > 2 ? i + 1 : i ? 'R' : 'L') + ' ' + b;
    if (!S.gnd || any) { if (y.elecK === 'aku' || y.elecK === 'rat') add(1, ab ? 'ELEC EMER CONFIG' : 'ELEC AC LOST', 'w'); else for (let i = 0; i < n; i++) if (runs(S.eng[i])) add(!y.gen[i], w.gen[i] ? E(i, ab ? 'ELEC GEN' : 'ELEC GEN', ab ? 'FAULT' : 'OFF') : E(i, 'ELEC GEN', 'OFF'), 'c'); }
    if (lite) { if (any) { if (!T.piston) add(y.hyd[0] < .5, 'HYD PRESS', 'w'); add(!y.pumps, 'FUEL PRESS', 'c'); add(!w.probe && y.oat < 8, 'PITOT HEAT', 'c'); add(T.piston && y.carb > .25, 'CARB ICE', 'c'); } add(T.jfs && y.kanopi < .98 && any, 'CANOPY', 'w'); add(T.jfs && !w.oks && any, 'OXY LOW', 'c'); add(T.jfs && y.rat > .9, 'EPU', 'm'); add(y.ice > .2, 'ICING', 'c'); add(y.pitot > .5, 'PITOT', 'c'); add(w.eice, 'ENG A.ICE', 'm'); add(w.carb, 'CARB HEAT', 'm'); return out; }
    if (any) { for (let k = 0; k < 3; k++) add(y.hyd[k] < .5, 'HYD ' + ({ yeşil: 'G', mavi: 'B', sarı: 'Y', sol: 'L', orta: 'C', sağ: 'R', yedek: 'STBY', elektrikli: 'E' }[T.hy[k]] || T.hy[k]) + (ab ? ' SYS LO PR' : ' PRESS SYS'), 'c'); add(!y.pumps, ab ? 'FUEL PUMPS LO PR' : 'FUEL PRESS', 'c'); add(!w.probe, ab ? 'ANTI ICE PROBES' : 'PROBE HEAT', 'c'); add(!S.gnd && !y.pack, ab ? 'AIR PACK 1+2 OFF' : 'PACK L+R OFF', 'c'); }
    add(y.ice > .2, ab ? 'SEVERE ICE' : 'ICING WING', 'c'); add(y.fails.takim && S.gearPos < .95 && S.ctl.gear, ab ? 'L/G NOT DOWNLOCKED' : 'GEAR DISAGREE', 'w'); add(y.fails.flap, ab ? 'F/CTL FLAPS LOCKED' : 'FLAPS DRIVE', 'c'); add(y.pitot > .5, ab ? 'NAV IAS DISCREPANCY' : 'AIRSPEED UNRELIABLE', 'c');
    add(w.eice, 'ENG A.ICE', 'm'); add(w.wice, 'WING A.ICE', 'm'); add(w.ext, 'EXT PWR', 'm'); add(y.rat > .9, 'RAT OUT', 'm'); add(y._.ph.some(q => q), ab ? 'IGNITION' : 'ENG START', 'm'); add(w.galt, ab ? 'L/G GRVTY EXTN' : 'ALTN GEAR', 'm'); return out;
  }
  BUS.on('placed', () => { if (S.sys) { const f = S.sys.fails; reset(); S.sys.fails = f; } }); BUS.on('newflight', () => { if (S.sys) S.sys = null; });

  return { tick, reset, list, start, basla, fail, clear, steps, aktif, ad: k => FA[k] || k, kol, sise, act, msgs, pre, can, typ, /** state of one switch: position and lamp (see defs) */ on: id => { const d = defs()[id]; return d ? !!d.on() : false; }, lamp: id => { const d = defs()[id]; return d ? d.lamp() : 0; }, item: id => defs()[id], runs, TYP, get auto() { return auto(); }, get level() { return level(); } };
})();
