// İlay Airlines — sound: everything is synthesised with Web Audio (no files); spoken words use the browser's speechSynthesis.
// SND.init() on the first user gesture, SND.tick(dt) every frame. SND.vol 0..1, SND.on, SND.voice (spoken words). Nothing here may throw.
'use strict';
const SND = (() => {
  const has = n => n !== undefined && n !== null, TAU = Math.PI * 2, num = (v, d = 0) => Number.isFinite(+v) ? +v : d;
  // engine character: n1t = N1 at take-off (%), rps = fan turns per second at 100 %, blades, whine/buzz/jet balance, core pitch (Hz)
  const ENG = {
    b738: { n1t: 98, rps: 86.3, blades: 24, whine: 1.0, buzz: 1.0, jet: 1.0, core: 3350, hum: 1, det: 1.006, body: 1.0 },
    a20n: { n1t: 88, rps: 64.9, blades: 18, whine: .8, buzz: .55, jet: .72, core: 3900, hum: .8, det: 1.004, body: .85 },
    b77w: { n1t: 108, rps: 39.3, blades: 22, whine: .95, buzz: 1.35, jet: 1.15, core: 2450, hum: 1.5, det: 1.005, body: 1.5 },
    a359: { n1t: 90, rps: 45.0, blades: 22, whine: .65, buzz: .6, jet: .75, core: 2900, hum: 1.2, det: 1.003, body: 1.2 }
  };

  // ============================================================ raw material: noise loops and one-shot buffers
  function noiseBuf(ctx, kind, sec) {
    const sr = ctx.sampleRate, n = sr * sec | 0, x = sr * .25 | 0, b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), t = new Float32Array(n + x); let b0 = 0, b1 = 0, b2 = 0, br = 0, m = 0; const r = rng(17 + c * 91 + kind.length * 7);
      for (let i = 0; i < n + x; i++) { const w = r() * 2 - 1; if (kind === 'white') t[i] = w * .5; else if (kind === 'pink') { b0 = .99765 * b0 + w * .0990460; b1 = .96300 * b1 + w * .2965164; b2 = .57000 * b2 + w * 1.0526913; t[i] = (b0 + b1 + b2 + w * .1848) * .16; } else { br = (br + .02 * w) / 1.02; t[i] = br * 3.2; } }
      for (let i = 0; i < n; i++) { d[i] = i < x ? t[i] * Math.sqrt(i / x) + t[n + i] * Math.sqrt(1 - i / x) : t[i]; m += d[i]; } m /= n; for (let i = 0; i < n; i++) d[i] -= m; }
    return b;
  }
  /** render a function f(t, i) → sample into a mono buffer */
  const bufOf = (ctx, sec, f, peak = .8) => { const sr = ctx.sampleRate, n = Math.max(1, sr * sec | 0), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let m = 1e-6; for (let i = 0; i < n; i++) { const v = d[i] = f(i / sr, i) || 0; if (Math.abs(v) > m) m = Math.abs(v); } for (let i = 0; i < n; i++) d[i] *= peak / m; return b; };
  const bell = (t, f, dec, h = [1, .5, .25, .12]) => { let s = 0; if (t < 0) return 0; for (let k = 0; k < h.length; k++) s += h[k] * Math.sin(TAU * f * (k + 1) * (1 + k * .0007) * t) * Math.exp(-t * (k + 1) * .7 / dec); return s * Math.min(1, t * 400); };
  const RND = rng(404), nz = () => RND() * 2 - 1;
  const SHOT = {
    // cabin and flight deck signals
    chime: c => bufOf(c, 2.2, t => bell(t, 587.3, .55)), hilo: c => bufOf(c, 2.8, t => bell(t, 740, .5) + bell(t - .55, 587.3, .7)), caution: c => bufOf(c, 1.0, t => bell(t, 880, .22, [1, .3, .3, .1])),
    apoff: c => bufOf(c, 1.5, t => { const f = t < .16 ? 740 : t < .32 ? 620 : t < .48 ? 520 : t < .75 ? 0 : t < .91 ? 740 : t < 1.07 ? 620 : t < 1.23 ? 520 : 0; return f ? (Math.sin(TAU * f * t) + .5 * Math.sign(Math.sin(TAU * f * t)) * .5) * .8 : 0; }),
    lever: c => { let l = 0; return bufOf(c, .12, t => { l += (nz() - l) * .35; return l * Math.exp(-t * 70) + Math.sin(TAU * 190 * t) * Math.exp(-t * 60) * .5; }); }, tick: c => bufOf(c, .05, t => nz() * Math.exp(-t * 260) + Math.sin(TAU * 1400 * t) * Math.exp(-t * 190) * .5),
    // loops
    clacker: c => bufOf(c, .25, t => { const u = t % .125, k = t > .125 ? 1050 : 880; return (Math.sin(TAU * k * u) + .6 * Math.sin(TAU * k * 2.31 * u) + nz() * .5) * Math.exp(-u * 85); }),
    shaker: c => { let l = 0; return bufOf(c, 1, t => { const ph = (t * 26) % 1; l += (nz() - l) * .5; return Math.exp(-ph * 9) * (l * 1.2 + Math.sin(TAU * 118 * t) * .8 + Math.sin(TAU * 236 * t) * .4) + Math.exp(-((ph + .5) % 1) * 12) * l * .6; }); },
    cricket: c => bufOf(c, .5, t => { const u = (t * 18) % 1; return t < .42 ? Math.sin(TAU * (2300 + 900 * u) * t) * Math.pow(Math.sin(Math.PI * u), 2) : 0; }),
    fire: c => bufOf(c, 1.2, t => { let s = 0; for (let k = 0; k < 12; k++) s += bell(t - k * .075, 1480 + (k & 1) * 60, .05, [1, .6, .5, .3]); return s; }),
    horn: c => bufOf(c, 1, t => t < .5 ? (Math.sin(TAU * 420 * t) + .6 * Math.sin(TAU * 840 * t) + .5 * Math.sin(TAU * 1260 * t) + .3 * Math.sin(TAU * 2100 * t)) * Math.min(1, t * 100, (.5 - t) * 100) : 0),
    crc: c => bufOf(c, .6, t => { const u = t % .2; return bell(u, 1175, .06, [1, .4, .3, .2]); }),
    whoop: c => { let p = 0; const sr = c.sampleRate; return bufOf(c, 1.1, t => { const u = t % .55, f = 400 * Math.pow(4, u / .42); p += f / sr; return u < .42 ? (Math.sin(TAU * p) + .35 * Math.sin(TAU * 2 * p)) * Math.min(1, u * 60, (.42 - u) * 60) : 0; }); },
    // people: one pair of hands, many times; soft and dense in the middle, thinning out at the end
    clap: c => { const sr = c.sampleRate, n = sr * 9 | 0, b = c.createBuffer(2, n, sr), r = rng(12); for (let q = 0; q < 46; q++) { const per = .19 + r() * .11, pan = r(), g = .25 + r() * .75, f = 750 + r() * 1100, st = r() * 1.3, en = 5 + r() * 3.6, Q = 5 + r() * 6; for (let t = st; t < en; t += per * (.93 + r() * .14)) { const i0 = t * sr | 0, e = g * Math.min(1, (t - st) * 1.4 + .3) * Math.min(1, (en - t) * .7 + .15) * (.7 + r() * .3), L = Math.sqrt(1 - pan), R = Math.sqrt(pan), D0 = b.getChannelData(0), D1 = b.getChannelData(1), len = sr * .028 | 0; let y1 = 0, y2 = 0; const w = TAU * f / sr, a = Math.exp(-w / Q); for (let i = 0; i < len && i0 + i < n; i++) { const x = (r() * 2 - 1) * Math.exp(-i / sr * 170), y = x + 2 * a * Math.cos(w) * y1 - a * a * y2; y2 = y1; y1 = y; const v = y * e * .09; D0[i0 + i] += v * L; D1[i0 + i] += v * R; } } } return norm(b, .8); },
    murmur: c => { // cabin murmur: eight soft voices, vowels from formant filters on a glottal buzz with a syllable rhythm
      const sr = c.sampleRate, n = sr * 8 | 0, b = c.createBuffer(2, n, sr), r = rng(31), V = [[700, 1150], [450, 1900], [320, 2300], [500, 900], [350, 750]]; for (let q = 0; q < 8; q++) { const f0 = q & 1 ? 185 + r() * 40 : 105 + r() * 30, pan = (q + .5) / 8, L = Math.sqrt(1 - pan), R = Math.sqrt(pan), D0 = b.getChannelData(0), D1 = b.getChannelData(1); let t = r() * 2; while (t < 7.6) { const talk = .8 + r() * 2.2, end = Math.min(7.7, t + talk); while (t < end) { const len = .11 + r() * .13, v = V[r() * 5 | 0], f = f0 * (.9 + r() * .25), g = .5 + r() * .5; let p = 0, s = [0, 0, 0, 0], lp = 0; const i0 = t * sr | 0, N = len * sr | 0, co = v.map(F => { const a = Math.exp(-TAU * 90 / sr); return [2 * a * Math.cos(TAU * F / sr), -a * a]; }); for (let i = 0; i < N && i0 + i < n; i++) { p += f * (1 - .1 * i / N) / sr; const x = (p % 1) < .12 ? 1 : 0; let o = 0; for (let k = 0; k < 2; k++) { const y = x + co[k][0] * s[k * 2] + co[k][1] * s[k * 2 + 1]; s[k * 2 + 1] = s[k * 2]; s[k * 2] = y; o += y * (k ? .35 : 1); } lp += (o - lp) * .3; const e = Math.sin(Math.PI * i / N) * g * .006 * lp; D0[i0 + i] += e * L; D1[i0 + i] += e * R; } t += len * (.92 + r() * .25); } t += .5 + r() * 2.4; } } return norm(b, .5); },
    // bodies
    thump: c => { let l = 0; return bufOf(c, .7, t => { l += (nz() - l) * .06; return Math.sin(TAU * (34 + 46 * Math.exp(-t * 14)) * t) * Math.exp(-t * 9) + l * 1.4 * Math.exp(-t * 13); }); },
    touch: c => { let l = 0, m = 0; return bufOf(c, 1.6, t => { l += (nz() - l) * .05; m += (nz() - m) * .28; return Math.sin(TAU * (28 + 48 * Math.exp(-t * 11)) * t) * Math.exp(-t * 5.5) * 1.1 + l * 2.4 * Math.exp(-t * 6) + m * .5 * Math.exp(-t * 9) * (.6 + .4 * Math.sin(TAU * 17 * t)) + (t > .11 ? Math.sin(TAU * 41 * t) * Math.exp(-(t - .11) * 8) * .6 : 0); }); },
    rattle: c => { let l = 0; const h = Array.from({ length: 26 }, () => [RND() * .8, 900 + RND() * 2600, .3 + RND() * .7]); return bufOf(c, 1.1, t => { let s = 0; for (const [a, f, g] of h) { const u = t - a; if (u > 0 && u < .06) s += Math.sin(TAU * f * u) * Math.exp(-u * 90) * g * Math.exp(-a * 2.4); } l += (nz() - l) * .2; return s + l * .1 * Math.exp(-t * 5); }); },
    chirp: c => { let y1 = 0, y2 = 0; const sr = c.sampleRate; return bufOf(c, .42, t => { const f = 1500 - 1500 * t, a = .985, x = nz(), y = x + 2 * a * Math.cos(TAU * f / sr) * y1 - a * a * y2; y2 = y1; y1 = y; return y * Math.min(1, t * 120) * Math.exp(-t * 9) + x * 1.5 * Math.exp(-t * 14); }); },
    joint: c => { let l = 0; return bufOf(c, .16, t => { l += (nz() - l) * .10; return Math.sin(TAU * 62 * t) * Math.exp(-t * 34) + l * 1.2 * Math.exp(-t * 42); }); },
    clunk: c => { let l = 0; return bufOf(c, .5, t => { l += (nz() - l) * .16; return Math.sin(TAU * 74 * t) * Math.exp(-t * 16) + Math.sin(TAU * 312 * t) * Math.exp(-t * 34) * .35 + l * .9 * Math.exp(-t * 24) + (t > .09 ? Math.sin(TAU * 96 * t) * Math.exp(-(t - .09) * 22) * .6 : 0); }); },
    bang: c => { let l = 0; return bufOf(c, 1.8, t => { l += (nz() - l) * (.35 * Math.exp(-t * 6) + .03); return l * 2.2 * Math.exp(-t * 3.4) + Math.sin(TAU * 38 * t) * Math.exp(-t * 4); }); },
    crash: c => { let l = 0, m = 0; return bufOf(c, 3.6, t => { l += (nz() - l) * .05; m += (nz() - m) * .5; return l * 3.4 * Math.exp(-t * 1.3) + m * .9 * Math.exp(-t * 2.4) * (.5 + .5 * Math.sin(TAU * 7.3 * t + Math.sin(t * 31))) + Math.sin(TAU * 31 * t) * Math.exp(-t * 1.8); }); },
    thunder: c => { const r = rng(77), sr = c.sampleRate, n = sr * 7 | 0, b = c.createBuffer(2, n, sr), hits = Array.from({ length: 11 }, (_, i) => [i ? r() * 3.4 : .02, i ? .25 + r() * .6 : 1, 1.4 + r() * 2.4]); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0, l2 = 0; for (let i = 0; i < n; i++) { const t = i / sr; let e = 0; for (const [a, g, k] of hits) if (t > a) e += g * Math.min(1, (t - a) * 30) * Math.exp(-(t - a) * k); l += (r() * 2 - 1 - l) * .045; l2 += (l - l2) * (.02 + .25 * Math.exp(-t * 2.5)); d[i] = l2 * e * Math.min(1, (7 - t) * 1.2); } } return norm(b, .85); }
  };
  function norm(b, p) { let m = 1e-6; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > m) m = Math.abs(d[i]); } for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= p / m; } return b; }

  // ============================================================ the sound graph (works in a live or an offline context)
  function Graph(ctx) {
    const buf = {}, G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, F = (type, f, q = .7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }, chain = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[n.length - 1]; };
    const last = new Map(), to = (p, v, tc = .08) => { if (!Number.isFinite(v)) return; const l = last.get(p); if (l !== undefined && Math.abs(l - v) <= Math.abs(v) * .002 + 1e-6) return; last.set(p, v); p.setTargetAtTime(v, ctx.currentTime, tc); };
    const noise = {}; for (const k of ['white', 'pink', 'brown']) noise[k] = noiseBuf(ctx, k, k === 'brown' ? 5.3 : 3.7);
    const src = (k, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = noise[k]; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * 2); return s; };
    const pan = v => { if (!ctx.createStereoPanner) return G(1); const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
    // buses: ext (outside sources, coloured by the point of view) · hull (heard through the structure) · sig (signals) · hall (people, with a small room)
    const master = G(0), lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 7; lim.ratio.value = 9; lim.attack.value = .004; lim.release.value = .22; const trim = G(.82); chain(master, lim, trim, ctx.destination);
    const world = G(1), extLP = F('lowpass', 900, .5), ext = G(1), extGain = G(1), hull = G(1), sig = G(1), hall = G(1), duck = G(1); chain(ext, extLP, extGain, duck); chain(hull, duck); chain(duck, world, master); sig.connect(master); hall.connect(world);
    { const n = ctx.sampleRate * .32 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), r = rng(c + 3); let l = 0; for (let i = 0; i < n; i++) { l += (r() * 2 - 1 - l) * .4; d[i] = l * Math.pow(1 - i / n, 3.2); } } const cv = ctx.createConvolver(); cv.buffer = b; chain(hall, cv, G(.35), world); }

    const g = { ctx, to, master, world, ext, hull, sig, hall, duck, buf, eng: [], loops: {}, notes: 0 };
    /** play a one-shot buffer */
    g.shot = (name, o = {}) => { const b = buf[name] = buf[name] || SHOT[name](ctx), s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = o.rate || 1; const a = G(o.g === undefined ? 1 : o.g); let n = chain(s, a); if (o.lp) n = chain(n, F('lowpass', o.lp)); if (o.pan) n = chain(n, pan(o.pan)); n.connect(o.bus || sig); s.start(ctx.currentTime + (o.at || 0)); s.onended = () => { try { n.disconnect(); a.disconnect(); s.disconnect(); } catch (e) { } }; return s; };
    /** repeating signal with a gate */
    g.loop = (name, v, o = {}) => { let l = g.loops[name]; if (!l) { if (!v) return; const s = ctx.createBufferSource(); s.buffer = buf[name] = buf[name] || SHOT[name](ctx); s.loop = true; const a = G(0); let n = chain(s, a); n.connect(o.bus || sig); l = g.loops[name] = { s, a }; s.start(); } to(l.a.gain, v, .02); if (!v && !l.off) l.off = ctx.currentTime; if (v) l.off = 0; if (l.off && ctx.currentTime - l.off > .5) { l.s.stop(); l.a.disconnect(); last.delete(l.a.gain); delete g.loops[name]; } };

    // ---- engines
    const wave = (n, f) => { const re = new Float32Array(n + 1), im = new Float32Array(n + 1); for (let k = 1; k <= n; k++) im[k] = f(k); return ctx.createPeriodicWave(re, im); };
    const wFan = wave(6, k => [0, 1, .42, .2, .1, .05, .03][k]), r0 = rng(23), saw = Array.from({ length: 49 }, () => .25 + r0() * .75), wBuzz = wave(48, k => saw[k] * (k % 24 === 0 ? 1.6 : 1) / Math.pow(k, .55)), wCore = wave(3, k => [0, 1, .15, .3][k]);
    const osc = (w, f) => { const o = ctx.createOscillator(); o.setPeriodicWave(w); o.frequency.value = f; o.start(); return o; };
    g.makeEngines = (n) => { for (let i = 0; i < n; i++) { const e = { out: G(1), pan: pan(i ? .45 : -.45) }; chain(e.out, e.pan, ext);
      e.fan = osc(wFan, 100); e.fan2 = osc(wFan, 101); e.fanG = G(0); e.fan.connect(e.fanG); const f2 = G(.32); chain(e.fan2, f2, e.fanG); const fanLP = F('lowpass', 5200); chain(e.fanG, fanLP, e.out);
      // slow random wobble so that the whine is alive
      e.wob = src('brown', .02 + i * .004); e.wobG = G(6); e.wob.connect(e.wobG); e.wobG.connect(e.fan.detune); e.wobG.connect(e.fan2.detune);
      e.buzz = osc(wBuzz, 40); e.buzzG = G(0); e.buzzF = F('bandpass', 700, .45); chain(e.buzz, e.buzzG, e.buzzF, e.out);
      e.core = osc(wCore, 1500); e.coreG = G(0); chain(e.core, e.coreG, e.out);
      e.jet = src('brown', 1 + i * .03); e.jetF = F('lowpass', 200, .3); e.jetG = G(0); chain(e.jet, e.jetF, e.jetG, e.out); e.hiss = src('pink', 1 - i * .04); e.hissF = F('bandpass', 700, .5); e.hissG = G(0); chain(e.hiss, e.hissF, e.hissG, e.out);
      e.rum = src('brown', .7 + i * .05); e.rumF = F('bandpass', 72, 1.1); e.rumG = G(0); chain(e.rum, e.rumF, e.rumG, hull); e.humG = G(0); e.hum = osc(wCore, 60); const hl = F('lowpass', 260); chain(e.hum, hl, e.humG, hull);
      e.rev = src('pink', .8 + i * .05); e.revF = F('bandpass', 420, .55); e.revG = G(0); e.revM = G(1); e.revL = src('brown', .25); e.revLG = G(1.1); chain(e.revL, e.revLG, e.revM.gain); chain(e.rev, e.revF, e.revM, e.revG, e.out); g.eng.push(e); } };
    // ---- air, ground, systems
    const bed = (k, type, f, q, bus, rate = 1) => { const s = src(k, rate), fl = F(type, f, q), a = G(0); chain(s, fl, a, bus); return { f: fl, g: a, s }; };
    g.windLo = bed('brown', 'lowpass', 300, .4, hull); g.windHi = bed('pink', 'bandpass', 1500, .5, hull, .97); g.windEx = bed('pink', 'bandpass', 500, .4, ext, .8); g.buff = bed('brown', 'bandpass', 60, .9, hull, 1.2); { const m = G(1), l = src('brown', .3), lg = G(1.6); g.buff.g.disconnect(); chain(l, lg, m.gain); chain(g.buff.g, m, hull); }
    g.gearW = bed('pink', 'bandpass', 190, .8, hull, .9); g.packs = bed('pink', 'bandpass', 950, .35, hull, 1.03); g.fans = bed('white', 'bandpass', 2400, .6, hull); g.roll = bed('brown', 'bandpass', 78, .6, hull, 1.1); g.rollHi = bed('pink', 'bandpass', 420, .7, hull, .85); g.rain = bed('white', 'highpass', 2300, .5, hull); g.rain2 = bed('pink', 'bandpass', 700, .6, hull, 1.2); g.rev = bed('pink', 'bandpass', 260, .5, hull, .7); g.brk = bed('pink', 'bandpass', 620, 2.2, hull, 1.1); g.amb = bed('pink', 'lowpass', 420, .4, ext, .6);
    const motor = (w, f, bus, fl) => { const o = osc(w, f), a = G(0), l = F('lowpass', fl); chain(o, l, a, bus); return { o, g: a }; }; const wMot = wave(9, k => [0, 1, .5, .7, .25, .4, .15, .2, .1, .1][k]);
    g.gearM = motor(wMot, 118, hull, 900); g.flapM = motor(wMot, 300, hull, 1500); g.apu = motor(wCore, 520, ext, 2500); g.apuN = bed('pink', 'bandpass', 1300, .6, ext, .9); g.avio = motor(wCore, 400, hull, 900);
    // radio squelch: band-limited static
    g.stat = bed('white', 'bandpass', 1750, .9, sig, .9);
    g.squelch = (t = .16, v = .07) => { const p = g.stat.g.gain, n = ctx.currentTime; p.cancelScheduledValues(n); p.setValueAtTime(0, n); p.linearRampToValueAtTime(v, n + .008); p.setValueAtTime(v, n + t); p.linearRampToValueAtTime(0, n + t + .02); };
    g.radioBed = v => { const p = g.stat.g.gain, n = ctx.currentTime; p.cancelScheduledValues(n); p.setTargetAtTime(v, n, .03); };
    /** unintelligible radio chatter for devices without a Turkish voice: formant syllables behind a radio filter */
    g.babble = (sec, f0) => { const t0 = ctx.currentTime + .15, o = osc(wBuzz, f0), a = G(0), f1 = F('bandpass', 500, 4), f2 = F('bandpass', 1500, 5), bp = F('bandpass', 1500, .8), s = G(.55), m = G(.9); o.connect(f1); o.connect(f2); f1.connect(s); f2.connect(s); chain(s, a, bp, m, sig); let t = t0; const r = rng(sec * 1000 | 0); while (t < t0 + sec) { const d = .10 + r() * .12; a.gain.setTargetAtTime(.05 + r() * .05, t, .015); a.gain.setTargetAtTime(.004, t + d * .75, .02); f1.frequency.setTargetAtTime(320 + r() * 480, t, .02); f2.frequency.setTargetAtTime(900 + r() * 1300, t, .02); o.frequency.setTargetAtTime(f0 * (.88 + r() * .3), t, .04); t += d + (r() < .14 ? .22 : .01); } a.gain.setTargetAtTime(0, t0 + sec, .02); o.stop(t0 + sec + .2); o.onended = () => { try { m.disconnect(); } catch (e) { } }; };
    /** soft electric-piano note for the boarding melody */
    g.note = (f, at, len, v, p = 0) => { const t = ctx.currentTime + at, o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = G(0), b = G(0), n = pan(p); o.type = 'sine'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 3.996; chain(o, a, n, hall); chain(o2, b, n); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(v * .001, t + len); b.gain.setValueAtTime(0, t); b.gain.linearRampToValueAtTime(v * .16, t + .006); b.gain.exponentialRampToValueAtTime(v * .0004, t + len * .35); o.start(t); o2.start(t); o.stop(t + len); o2.stop(t + len); o.onended = () => { try { n.disconnect(); } catch (e) { } }; };
    g.pad = (f, at, len, v) => { const t = ctx.currentTime + at, a = G(0), l = F('lowpass', 900); chain(l, a, hall); const os = [1, 1.003, 2.001].map((m, i) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f * m; const k = G(i === 2 ? .3 : .6); chain(o, k, l); o.start(t); o.stop(t + len + .9); return o; }); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + len * .3); a.gain.setValueAtTime(v, t + len * .75); a.gain.linearRampToValueAtTime(0, t + len + .8); os[0].onended = () => { try { a.disconnect(); } catch (e) { } }; };
    g.view = (lp, gain, h, sgl, hl) => { to(extLP.frequency, lp, .12); to(extGain.gain, gain, .1); to(hull.gain, h, .1); to(sig.gain, sgl, .1); to(hall.gain, hl, .1); };
    return g;
  }

  // ============================================================ state → parameters
  const M = { first: true, type: '', flap: 0, gear: 1, thr: 0, spoil: 0, rev: 0, jd: 0, gs: 0, brk: 0, trim: 0, tick: 0, belts: null, ap: null, dist: 0, dop: 1, lastD: null, clapT: -1, td: null, gearMv: 0, flapMv: 0, mel: 0, melBar: 0, bed: 0 };
  const vq = { x: 0, y: 0, z: 0 }; let world = null;                     // world: camera data {view, org, right} supplied by V or by a test
  function rot(q, x, y, z) { const tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x); vq.x = x + q.w * tx + q.y * tz - q.z * ty; vq.y = y + q.w * ty + q.z * tx - q.x * tz; vq.z = z + q.w * tz + q.x * ty - q.y * tx; return vq; }
  const flt = () => typeof FLT !== 'undefined' ? FLT : null, stopped = () => typeof TIME !== 'undefined' && !!TIME.paused, fast = () => typeof TIME !== 'undefined' ? num(TIME.k, 1) : 1, inCab = () => { const v = typeof V !== 'undefined' ? V.view : ''; return v === 'kabin' || v === 'yolcu' || v === 'kanat'; };
  function drive(g, S, dt, view, cam, quiet) {
    const to = g.to, k = ENG[S.type] || ENG.b738, ins = view === 'kokpit' ? 1 : view === 'kabin' || view === 'yolcu' || view === 'kanat' ? 2 : 0, out = !ins, W = (n, d) => typeof WX !== 'undefined' && WX[n] !== undefined ? num(WX[n], d) : d;
    if (!g.eng.length) g.makeEngines(Math.max(1, Math.min(4, (S.eng || []).length || 2)));
    // where the listener is: distance, closing speed (Doppler), left/right, ahead or behind the engines
    let dist = 0, dop = 1, pn = 0, aft = .5; if (out && cam && cam.org) { const dx = S.x - cam.org.x, dy = S.y - cam.org.y, dz = S.z - cam.org.z; dist = Math.max(8, Math.hypot(dx, dy, dz)); const fly = view === 'kule' || view === 'gecis'; if (fly) { const vr = (num(S.vx) * dx + num(S.vy) * dy + num(S.vz) * dz) / dist; dop = clamp(340 / Math.max(120, 340 + vr), .6, 1.75); } if (cam.right) pn = clamp((dx * cam.right.x + dy * cam.right.y + dz * cam.right.z) / dist * 1.1, -.95, .95); const f = rot(S.q, 0, 0, -1); aft = .5 + .5 * (dx * f.x + dy * f.y + dz * f.z) / dist; }
    if (!Number.isFinite(dist)) { dist = 50; pn = 0; aft = .5; } if (!Number.isFinite(dop)) dop = 1; if (!Number.isFinite(M.dop)) M.dop = 1; M.dop += (dop - M.dop) * Math.min(1, dt * 8); dop = M.dop; const air = clamp(num(S.ias) / 300, 0, 1.4), q2 = air * air, L = (S.ac && S.ac.len) || 40;
    const near = out ? (view === 'takip' || view === 'yorunge' ? clamp(1.25 - dist / (L * 9), .25, 1) : Math.min(1, 150 / dist)) : 1;
    if (ins === 1) g.view(620, .50, .95, 1, .28); else if (ins === 2) g.view(view === 'kanat' ? 780 : 640, .72, .80, .5, 1); else if (view === 'menu') g.view(2600, .16, .0, .5, 0); else g.view(clamp(15500 * Math.exp(-dist / 1500), 260, 15000), near * (view === 'kule' || view === 'gecis' ? 1.15 : .75), .0, .75, 0);
    if (quiet) { to(g.world.gain, .0001, .15); } else to(g.world.gain, S.crash ? .25 : 1, .2);
    // engines
    let n1m = 0; for (let i = 0; i < g.eng.length; i++) {
      const e = g.eng[i], s = (S.eng && S.eng[i]) || { n1: 0, n2: 0, on: 0, rev: 0 }, n1 = clamp(num(s.n1) / 100, 0, 1.15), r = clamp(num(s.n1) / k.n1t, 0, 1.1), n2 = clamp(num(s.n2) / 100, 0, 1.1), spin = sstep(.01, .16, r), lit = s.on || s.run ? 1 : 0, vib = s.fail ? 1.5 : 1, fwd = out ? .35 + .9 * (1 - aft) : 1, bwd = out ? .35 + .95 * aft : 1; n1m = Math.max(n1m, r);
      const bpf = Math.max(18, n1 * k.rps * k.blades) * dop; to(e.fan.frequency, bpf, .06); to(e.fan2.frequency, bpf * k.det, .06);
      to(e.fanG.gain, .105 * k.whine * spin * (.24 + .80 * sstep(.2, .7, r)) * fwd * (ins === 1 ? .42 : ins ? .55 : 1), .1);
      to(e.buzz.frequency, Math.max(8, n1 * k.rps) * dop, .06); to(e.buzzG.gain, .34 * k.buzz * Math.pow(sstep(.74, .98, r), 1.4) * fwd * (S.gnd || num(S.ra) < 12000 ? 1 : .35) * vib, .12); to(e.buzzF.frequency, 380 + 520 * r, .1);
      to(e.core.frequency, Math.max(60, k.core * n2) * dop, .08); to(e.coreG.gain, .011 * sstep(.12, .5, n2) * (1 - .5 * r) * (ins ? .25 : 1), .12);
      const p = Math.pow(r, 2.6); to(e.jetF.frequency, (95 + 620 * p) * dop, .1); to(e.jetG.gain, (lit * .05 + 1.05 * p) * k.jet * bwd * (1 - .35 * clamp(num(S.mach) / .85, 0, 1)), .1); to(e.hissF.frequency, (350 + 900 * r) * dop, .1); to(e.hissG.gain, (.035 * spin + .62 * p) * k.jet * bwd * (1 - .3 * clamp(num(S.mach) / .85, 0, 1)), .1);
      to(e.rumF.frequency, 46 + 48 * r, .1); to(e.rumG.gain, (lit * .16 + .55 * p) * k.body, .1); to(e.hum.frequency, Math.max(20, n1 * k.rps), .06); to(e.humG.gain, .050 * k.hum * sstep(.1, .4, r) * (s.fail && s.n1 > 4 ? 2.5 : 1) * (ins === 2 ? 1.3 : 1), .1);
      const rv = num(s.rev) * (.25 + .9 * r); to(e.revG.gain, rv * 1.25, .12); to(e.revF.frequency, 300 + 420 * r, .1); if (e.pan.pan) to(e.pan.pan, out ? clamp(pn + (i ? .12 : -.12), -1, 1) : (i - (g.eng.length - 1) / 2) * .9, .08);
    }
    const revA = Math.max(...(S.eng || [{ rev: 0 }]).map(e => num(e.rev) * (.25 + .9 * num(e.n1) / k.n1t)));
    // air flow
    const wk = clamp(W('k', 0), 0, 1.5), gust = 1 + wk * .25 * Math.sin(M.t * 2.1) * Math.sin(M.t * 3.7 + 1); to(g.windLo.f.frequency, 160 + 380 * air, .1); to(g.windLo.g.gain, .40 * q2 * gust, .12); to(g.windHi.f.frequency, 700 + 1500 * air * (.8 + .2 * gust), .1); to(g.windHi.g.gain, (ins === 1 ? .17 : .115) * q2 * gust, .12); to(g.windEx.f.frequency, 350 + 500 * air, .1); to(g.windEx.g.gain, .16 * q2 * (1 + .8 * num(S.gearPos) + .7 * num(S.flapPos)), .12);
    to(g.gearW.g.gain, S.gnd ? 0 : (.30 * num(S.gearPos) + .10 * num(S.flapPos)) * Math.min(1, q2 * 2.2), .15); to(g.buff.g.gain, clamp((num(S.stall) > .35 ? num(S.stall) : 0) * 1.3 + (S.gnd ? 0 : num(S.spoil)) * .6 * Math.min(1, q2 * 2) + (num(S.flapPos) > .7 ? .10 * Math.min(1, q2 * 3) : 0) + (S.gnd ? 0 : wk * .30), 0, 1.6), .12);
    // systems
    const el = S.elec === undefined ? 1 : S.elec; to(g.packs.g.gain, el * (ins === 2 ? .034 : .018) * (S.crash ? 0 : 1), .4); to(g.fans.g.gain, el * (ins === 1 ? .010 : .003), .4); to(g.avio.g.gain, el * (ins === 1 ? .0035 : 0), .4); const apu = num(S.apu) > .05 ? num(S.apu, 1) : 0; to(g.apu.o.frequency, 180 + 400 * Math.min(1, apu), .3); to(g.apu.g.gain, apu ? .0055 : 0, .4); to(g.apuN.g.gain, apu ? .075 * (out ? 1 : .5) : 0, .4);
    to(g.amb.g.gain, out && num(S.ra) < 2500 ? .06 : 0, .4);
    // ground roll: rumble, slab joints, brakes, reversers through the hull
    const gs = num(S.gs), gnd = S.gnd ? 1 : 0, rough = S.surfK === 'grass' || S.surfK === 'land' ? 2.4 : 1, roll = gnd * clamp(gs / 130, 0, 1.2); to(g.roll.f.frequency, 52 + 60 * roll, .1); to(g.roll.g.gain, Math.pow(roll, .8) * .85 * rough, .06); to(g.rollHi.f.frequency, 240 + 360 * roll, .1); to(g.rollHi.g.gain, Math.pow(roll, 1.4) * .13 * rough, .06); to(g.brk.g.gain, gnd * num(S.ctl && S.ctl.brk) * sstep(4, 40, gs) * .10, .1); to(g.rev.g.gain, revA * .42, .12);
    if (gnd && gs > 4 && !quiet) { M.jd += gs * KT * dt; const step = gs < 60 ? 7.5 : 15; if (M.jd > step) { M.jd %= step; const v = clamp(.10 + gs / 260, .1, .5) * (.75 + .5 * Math.random()) * (ins ? 1 : 0); if (v) { g.shot('joint', { g: v * .55, bus: g.hull, rate: .9 + Math.random() * .2 }); g.shot('joint', { g: v, bus: g.hull, at: Math.min(.5, Math.abs((S.ac && S.ac.zN) || 14) / Math.max(4, gs * KT)), rate: .75 + Math.random() * .15 }); } } }
    // moving parts
    const gp = num(S.gearPos), fp = num(S.flapPos), sp = num(S.spoil), gm = Math.abs(gp - M.gear) > 1e-5, fm = Math.abs(fp - M.flap) > 1e-6; M.gearMv += ((gm ? 1 : 0) - M.gearMv) * Math.min(1, dt * 6); M.flapMv += ((fm ? 1 : 0) - M.flapMv) * Math.min(1, dt * 7);
    to(g.gearM.g.gain, M.gearMv * .05, .05); to(g.gearM.o.frequency, 104 + 34 * Math.sin(gp * Math.PI) + 60 * M.gearMv, .1); to(g.flapM.g.gain, M.flapMv * (ins === 2 ? .032 : .012), .05); to(g.flapM.o.frequency, 190 + 130 * M.flapMv, .08);
    if (!M.first && !quiet) { if ((gp === 1 && M.gear < 1) || (gp === 0 && M.gear > 0)) { g.shot('clunk', { g: .75, bus: g.hull }); g.shot('thump', { g: .5, bus: g.hull, at: .12 }); } if (gm && Math.abs(M.gear - Math.round(M.gear)) < 1e-6) g.shot('clunk', { g: .4, bus: g.hull, at: .25, rate: 1.2 }); if (sp > .5 && M.spoil <= .5) g.shot('clunk', { g: .35, bus: g.hull, rate: 1.4 }); if (revA > .1 && M.rev <= .1) g.shot('clunk', { g: .5, bus: g.hull, rate: .8 }); }
    M.gear = gp; M.flap = fp; M.spoil = sp; M.rev = revA;
    if (S.type === 'b738' && ins === 1 && S.ctl) { M.trimD = (M.trimD || 0) + Math.abs(num(S.ctl.trim) - M.trim); M.trim = num(S.ctl.trim); if (M.trimD > .012 && !quiet) { M.trimD = 0; g.shot('tick', { g: .16, rate: .7 }); } }
    // rain only below the cloud tops
    const top = typeof WX !== 'undefined' && WX.cl && WX.cl.length ? Math.max(...WX.cl.map(c => c.top)) : 9000, rn = S.y < top ? W('rain', 0) : 0, wet = rn * (.35 + 1.1 * Math.min(1, num(S.tas, num(S.ias)) / 160)); to(g.rain.g.gain, wet * (ins === 1 ? .17 : ins ? .095 : .05), .4); to(g.rain2.g.gain, wet * (ins === 1 ? .16 : .11), .4);
    // people
    const ph = flt() ? flt().ph : '', brd = ph === 'biniş' || ph === 'park'; if (ins || g.loops.murmur) g.loop('murmur', ins === 2 && !S.crash ? (brd ? .22 : ph === 'taksi' || ph === 'taksi2' || ph === 'pushback' || ph === 'hazır' ? .11 : ph === 'seyir' ? .06 : .03) : 0, { bus: g.hall });
    melody(g, ins && ph === 'biniş' && !quiet ? (ins === 2 ? 1 : .4) : 0);
    M.first = false;
  }

  // original boarding tune: slow 6/8 in D major, 8 bars over Dmaj7 – Bm7 – Gmaj7 – A6sus; note = [eighth, midi, length]
  const TUNE = { ch: [[50, 57, 61, 66], [47, 54, 57, 62], [43, 50, 54, 59], [45, 52, 54, 59], [50, 57, 61, 66], [54, 57, 61, 64], [43, 50, 59, 62], [45, 52, 57, 61]], me: [[[0, 78, 3], [3, 76, 1], [4, 74, 2]], [[0, 73, 2], [2, 74, 1], [3, 69, 3]], [[1, 71, 1], [2, 74, 1], [3, 78, 2], [5, 76, 1]], [[0, 76, 5]], [[0, 81, 3], [3, 78, 1], [4, 76, 2]], [[0, 78, 2], [2, 76, 1], [3, 73, 3]], [[1, 74, 1], [2, 76, 1], [3, 71, 2], [5, 73, 1]], [[0, 74, 6]]] };
  const mid = m => 440 * Math.pow(2, (m - 69) / 12);
  function melody(g, v) { const n = g.ctx.currentTime; if (!v) { M.mel = 0; M.melBar = 0; return; } if (!M.mel) M.mel = n + .6; if (n < M.mel - .3) return; const e = .30, at = Math.max(0, M.mel - n), b = M.melBar % 8, rep = (M.melBar / 8 | 0) % 2; for (const m of TUNE.ch[b]) g.pad(mid(m), at, e * 6, .016 * v); TUNE.ch[b].forEach((m, i) => g.note(mid(m + 12), at + e * [0, 2, 3, 5][i], 1.5, .028 * v, -.3 + i * .2)); for (const [t, m, l] of TUNE.me[b]) g.note(mid(m - (rep ? 12 : 0)), at + t * e, l * e + 1.1, .075 * v, .15); M.mel += e * 6; M.melBar++; }

  // ============================================================ words
  const Q = [], T = { cur: null, t: 0, voices: [], tr: null, en: null, vt: 0 };
  const synth = () => { try { return typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined' ? window.speechSynthesis : null; } catch (e) { return null; } };
  function voices() { const s = synth(); if (!s) return; try { const v = T.voices = s.getVoices() || [], f = l => { const c = v.filter(x => (x.lang || '').toLowerCase().replace('_', '-').startsWith(l)); return c; }; T.trs = f('tr'); T.ens = f('en-us').concat(f('en-gb'), f('en')); T.tr = T.trs[0] || null; T.en = T.ens[0] || null; } catch (e) { } }
  const CALL = { v1: 'V one', rotate: 'Rotate', v2: 'V two', positive: 'Positive rate', retard: 'Retard', minimums: 'Minimums', approaching: 'Approaching minimums', goaround: 'Go around, flaps', '80': 'Eighty knots', loc: '', gs: '', flare: '', '2500': 'Twenty five hundred', '1000': 'One thousand', '500': 'Five hundred', '400': 'Four hundred', '300': 'Three hundred', '200': 'Two hundred', '100': 'One hundred', '50': 'Fifty', '40': 'Forty', '30': 'Thirty', '20': 'Twenty', '10': 'Ten' };
  const WARN = { stall: 'Stall, stall', terrain: 'Terrain, terrain', sinkrate: 'Sink rate', pullup: 'Pull up', bank: 'Bank angle, bank angle', gear: 'Too low, gear', flap: 'Too low, flaps' };
  // voice colour per speaker: pitch, rate, radio filter noise, index of the voice
  const WHO = { kule: [1.0, 1.08, 1, 0], yer: [1.15, 1.1, 1, 1], yaklasma: [.85, 1.08, 1, 2], merkez: [.95, 1.1, 1, 0], pilot: [.8, 1.06, 1, 1], kaptan: [.85, .98, 2, 1], kabin: [1.25, 1.0, 2, 0] };
  /** queue a sentence. pr: 3 warning (interrupts), 2 callout (interrupts radio), 1 radio, 0 cabin */
  function say(txt, o = {}) { try { if (!txt || !api.on || !api.voice || stopped() || api.vol <= .01 || (typeof document !== 'undefined' && document.hidden)) return; const pr = o.pr === undefined ? 1 : o.pr; if (pr < 2 && fast() > 6) return; const it = { txt: String(txt), pr, lang: o.lang || 'tr-TR', who: o.who || '', en: o.en, at: M.t, ttl: o.ttl || (pr > 1 ? 1.6 : 14) };
    if (pr >= 2) { for (let i = Q.length - 1; i >= 0; i--) if (Q[i].pr >= 2 && (Q[i].txt === it.txt || pr > Q[i].pr)) Q.splice(i, 1); if (T.cur && T.cur.pr < pr) stopCur(); let i = 0; while (i < Q.length && Q[i].pr >= pr) i++; Q.splice(i, 0, it); } else { Q.push(it); const low = Q.filter(q => q.pr < 2); if (low.length > 3) Q.splice(Q.indexOf(low[0]), 1); } } catch (e) { } }
  function stopCur() { const c = T.cur; T.cur = null; if (!c) return; c.dead = true; if (A.g && c.bed) A.g.radioBed(0); const s = synth(); if (s && c.u) try { s.cancel(); } catch (e) { } }
  function talk(dt) {
    T.vt -= dt; if (T.vt <= 0 && T.voices.length === 0) { T.vt = 2; voices(); }
    if (T.cur) { T.cur.left -= dt; if (T.cur.left <= 0) stopCur(); return; } T.t -= dt; if (T.t > 0) return;
    let it; const k = fast(); while ((it = Q.shift())) { if (it.pr >= 2 ? M.t - it.at <= it.ttl : k <= 6 && M.t - it.at <= it.ttl / Math.max(1, k * .6)) break; it = null; } if (!it) return;
    const g = A.g, tr = it.lang.startsWith('tr'), w = WHO[it.who] || [1, 1.05, 0, 0], s = synth(); let txt = it.txt, lang = it.lang, v = tr ? (T.trs && T.trs.length ? T.trs[w[3] % T.trs.length] : null) : T.en; const len = Math.max(.6, txt.length * .068 / w[1] + .4);
    // no Turkish voice on this device: speak the English phrase if there is one, otherwise let the radio murmur
    if (tr && !v) { if (it.en && T.en) { txt = String(it.en); lang = 'en-US'; v = T.en; } else { if (g && w[2] === 1 && T.voices.length + (s ? 0 : 1) > 0 || (g && w[2] === 1 && !s)) { g.squelch(.1); g.babble(Math.min(4.5, len * .8), 95 + w[0] * 35); T.cur = { pr: it.pr, left: Math.min(5, len * .8 + .4), it }; return; } if (T.voices.length || !s) { if (w[2] === 2) return; if (!s) return; } } }
    if (!s) { if (g && it.pr >= 2) { const n = +it.txt.length; g.shot('caution', { g: .25, rate: it.pr > 2 ? .8 : 1 + n * .01 }); T.t = .5; } return; }
    try {
      const u = new SpeechSynthesisUtterance(txt); u.lang = lang; if (v) u.voice = v; u.pitch = it.pr >= 2 ? .85 : clamp(w[0], .5, 1.6); u.rate = it.pr >= 2 ? 1.12 : w[1]; u.volume = clamp(api.vol * (it.pr >= 2 ? 1.1 : .95) * (inCab() && w[2] !== 2 ? .35 : 1), 0, 1); // flight deck voices are faint in the cabin
      const c = { pr: it.pr, left: len * 1.7 + 3, u, it, bed: w[2] === 1 && it.pr < 2 }, end = () => { if (c.dead) return; c.dead = true; if (T.cur === c) { T.cur = null; T.t = it.pr >= 2 ? .02 : .35; } if (c.bed && A.g) { A.g.radioBed(0); A.g.squelch(.12); } }; u.onend = end; u.onerror = end; u.onstart = () => { if (c.bed && A.g && !c.dead) A.g.radioBed(.010); }; T.cur = c; if (c.bed && g) g.squelch(.14); s.speak(u);
    } catch (e) { T.cur = null; }
  }

  // ============================================================ live operation
  const A = { ctx: null, g: null, tried: false }, api = { init, tick, say, vol: .8, on: true, voice: true, get ready() { return !!A.g; }, get ctx() { return A.ctx; }, stats: () => ({ queue: Q.length, speaking: T.cur ? T.cur.it.txt : '', loops: A.g ? Object.keys(A.g.loops) : [], state: A.ctx ? A.ctx.state : 'none', voices: T.voices.length, tr: !!T.tr }), _: { Graph, drive, M, SHOT, ENG, melody, react, Q } };
  /** pause: everything falls silent at once, the audio clock stops too, so nothing plays on or piles up */
  function hush(b) { if (b === !!M.hush) return; M.hush = b; clearTimeout(M.hT); if (b) { Q.length = 0; stopCur(); const s = synth(); if (s) try { s.cancel(); } catch (e) { } if (A.g) { A.g.to(A.g.master.gain, 0, .02); M.hT = setTimeout(() => { try { if (M.hush && A.ctx.state === 'running') A.ctx.suspend(); } catch (e) { } }, 180); } } else if (A.ctx && !(typeof document !== 'undefined' && document.hidden)) try { const p = A.ctx.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
  function init() {
    try {
      if (A.ctx) { if (!M.hush && A.ctx.state !== 'running' && A.ctx.state !== 'closed' && !(typeof document !== 'undefined' && document.hidden)) { const p = A.ctx.resume(); if (p && p.catch) p.catch(() => { }); } return; } if (A.tried) return; A.tried = true;
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); voices(); const s = synth(); if (s) { try { s.onvoiceschanged = voices; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); } catch (e) { } }
      if (!C) return; A.ctx = new C({ latencyHint: 'interactive' }); A.g = Graph(A.ctx); if (A.ctx.state === 'suspended') { const p = A.ctx.resume(); if (p && p.catch) p.catch(() => { }); }
      // prepare the one-shot sounds a little at a time so that none of them causes a hitch later
      const names = Object.keys(SHOT), warm = () => { const n = names.shift(); if (!n || !A.g) return; try { A.g.buf[n] = A.g.buf[n] || SHOT[n](A.ctx); } catch (e) { } setTimeout(warm, 90); }; setTimeout(warm, 400);
      document.addEventListener('visibilitychange', () => { try { if (document.hidden) { A.ctx.suspend(); Q.length = 0; stopCur(); } else if (!M.hush) A.ctx.resume(); } catch (e) { } });
    } catch (e) { A.g = null; }
  }
  M.t = 0; const R = { x: 1, y: 0, z: 0 }, cam = { org: null, right: R };
  function tick(dt) {
    dt = clamp(num(dt), 0, .2); M.t += dt; try {
      const s = typeof S !== 'undefined' ? S : null, paused = typeof TIME !== 'undefined' && TIME.paused, vis = typeof document === 'undefined' || !document.hidden; if (!s) return; hush(!!paused); if (paused) return;
      if (!api.on || !api.voice) { if (T.cur || Q.length) { Q.length = 0; stopCur(); } } else if (!paused && vis) talk(dt);
      warnVoice(s, dt, paused); if (!A.g || !vis) return; const V0 = typeof V !== 'undefined' ? V : null, view = V0 ? V0.view : 'kokpit'; if (V0 && V0.cam && V0.cam.matrixWorld) { const m = V0.cam.matrixWorld.elements; R.x = m[0]; R.y = m[1]; R.z = m[2]; cam.org = V0.org; }
      A.g.to(A.g.master.gain, api.on ? Math.pow(clamp(num(api.vol, .8), 0, 1), 1.6) * 1.15 : 0, .06); A.g.to(A.g.duck.gain, T.cur ? .68 : 1, .12); react(A.g, s, dt, view, paused); drive(A.g, s, dt, view, cam, paused);
    } catch (e) { if (!M.err) { M.err = 1; console.warn('SND', e); } }
  }
  /** continuous warnings: loops while active */
  function react(g, S, dt, view, paused) {
    const w = S.warn || {}, air = S.ac && S.ac.uretici === 'Airbus', in_ = view === 'kokpit' ? 1 : view === 'kabin' || view === 'yolcu' || view === 'kanat' ? .0 : .35, on = !paused && !S.crash; g.loop(air ? 'cricket' : 'shaker', on && w.stall ? (air ? .30 : .75) * in_ : 0); g.loop(air ? 'crc' : 'clacker', on && w.overspeed ? .42 * in_ : 0); g.loop('fire', on && (w.fire0 || w.fire1) && !M.silence ? .42 * in_ : 0); g.loop('horn', on && (w.config || w.cabin) ? .34 * in_ : 0); g.loop('whoop', on && w.pullup ? .30 * in_ : 0);
    if (S.belts !== M.belts) { if (M.belts !== null && M.t - (M.chimeT || -9) > .5) chime(g, view); M.belts = S.belts; }
    const ap = S.ap ? S.ap.on : 0; if (ap !== M.ap) { if (M.ap && !ap && !S.crash) apOff(g, S, in_); M.ap = ap; }
    if (S.td !== M.td) { M.td = S.td; if (S.td) touchdown(g, S, view); else M.clapT = -1; }
    if (M.verd && S.td) { M.tdT += dt; if (M.tdT > 6 || (M.tdT > 3 && num(S.gs) < 80)) { M.verd = 0; if (!S.crash) { const v = view === 'kabin' || view === 'yolcu' || view === 'kanat' ? .55 : view === 'kokpit' ? .30 : 0; if (v) g.shot('clap', { g: v, bus: g.hall, lp: view === 'kokpit' ? 700 : 5200 }); } } }
  }
  function apOff(g, S, v) { if (M.t - (M.apT || -9) < 1.2) return; M.apT = M.t; g.shot('apoff', { g: .32 * Math.max(.2, v) }); }
  function chime(g, view, k = 'chime') { M.chimeT = M.t; g.shot(k, { g: view === 'kabin' || view === 'yolcu' || view === 'kanat' ? .42 : view === 'kokpit' ? .15 : 0, bus: g.sig }); }
  function touchdown(g, S, view) { const v = Math.abs(num(S.td.vs)), k = clamp(v / 420, .18, 1.5), ins = view === 'kokpit' || view === 'kabin' || view === 'yolcu' || view === 'kanat'; M.tdT = 0; M.verd = v < 300 && num(S.td.nz, 1) < 1.55 && !(S.td.bounces > 1) ? 1 : 0; if (ins) { g.shot('touch', { g: .6 + .95 * k, bus: g.hull, rate: 1.12 - .16 * Math.min(1, k) }); if (k > .35) g.shot('rattle', { g: .30 * k, bus: g.hull, at: .03 }); g.shot('chirp', { g: .16 + .10 * k, bus: g.hull, lp: 1500 }); } else { g.shot('chirp', { g: .55, bus: g.ext }); g.shot('chirp', { g: .45, bus: g.ext, at: .06, rate: .9 }); g.shot('touch', { g: .35 * k, bus: g.ext }); } }
  let wt = 0, wk = ''; function warnVoice(S, dt, paused) { wt -= dt; const w = S.warn || {}; if (paused || S.crash) return; const air = S.ac && S.ac.uretici === 'Airbus'; let k = ''; for (const n of ['pullup', 'terrain', 'stall', 'sinkrate', 'gear', 'flap', 'bank']) if (w[n] && (n !== 'stall' || air)) { k = n; break; } if (k && (k !== wk || wt <= 0)) { say(WARN[k], { pr: 3, lang: 'en-US', ttl: 1 }); wt = k === 'pullup' ? 1.9 : 3.2; } wk = k; }

  // events
  const live = f => d => { try { if (A.g && api.on && !(typeof TIME !== 'undefined' && TIME.paused)) f(A.g, d, typeof V !== 'undefined' ? V.view : 'kokpit'); } catch (e) { } };
  if (typeof BUS !== 'undefined') {
    BUS.on('call', d => { const k = String(d && d.k !== undefined ? d.k : d); if (k === 'apoff') { live(g => apOff(g, S, 1))(); return; } const t = CALL[k]; if (t) say(t, { pr: 2, lang: 'en-US' }); });
    BUS.on('radio', d => { if (!d || !d.txt) return; if (typeof TIME !== 'undefined' && TIME.k > 6) return; const c = d.who === 'kabin' || d.who === 'kaptan'; if (c) live((g, _, v) => { if (M.t - (M.chimeT || -9) > 1.5) chime(g, v, 'hilo'); })(); say(d.say || d.txt, { who: d.who, en: d.en, pr: c ? 0 : 1 }); });
    BUS.on('chime', live((g, d, v) => { if (M.t - (M.chimeT || -9) > .4) chime(g, v); }));
    BUS.on('gear', live((g, d, v) => g.shot('lever', { g: v === 'kokpit' ? .5 : 0 }))); BUS.on('flap', live((g, d, v) => g.shot('lever', { g: v === 'kokpit' ? .35 : 0, rate: 1.3 })));
    BUS.on('warn', live((g, d, v) => { if (d && d.on && /^(eng|fuel|hyd)/.test(d.k)) g.shot('caution', { g: v === 'kokpit' ? .4 : .12 }); }));
    BUS.on('lightning', live((g, d, v) => { const m = Math.max(0, num(d && d.d, 3000)), at = Math.min(14, m / 340), out = v !== 'kokpit' && v !== 'kabin' && v !== 'yolcu' && v !== 'kanat'; g.shot('thunder', { g: clamp(1.15 - m / 14000, .12, 1) * (out ? .9 : .6), at, lp: clamp(3800 - m * .28, 260, 3800) * (out ? 1 : .5), bus: g.world, rate: .9 + Math.random() * .2 }); }));
    BUS.on('event', live((g, d) => { const k = d && d.k; if (k === 'kus') for (let i = 0; i < 3; i++) g.shot('thump', { g: .8, at: i * .13, rate: 1.4, bus: g.world }); if (k === 'kus' || k === 'motor') { g.shot('bang', { g: .8, at: .5, bus: g.world }); g.shot('bang', { g: .6, at: .95, bus: g.world, rate: 1.1 }); } if (k === 'hasta') g.shot('hilo', { g: .3 }); }));
    BUS.on('crash', live(g => { Q.length = 0; stopCur(); g.shot('crash', { g: 1, bus: g.master }); })); BUS.on('newflight', () => { Q.length = 0; stopCur(); M.first = true; M.td = null; M.verd = 0; M.belts = null; M.ap = null; M.mel = 0; });
  }
  return api;
})();
