// İlay Airlines — sound: everything is synthesised with Web Audio (no files); spoken words use the browser's speechSynthesis.
// SND.init() on the first user gesture, SND.tick(dt) every frame. SND.on, SND.voice (spoken words). Nothing here may throw.
// SND.vol = .8 sets the total level; the groups are SND.vol.motor, .hava, .sistem, .kabin, .telsiz, .uyari, .trafik (0..1.5, normally 1); SND.vol behaves like the number of the total level.
'use strict';
const SND = (() => {
  const has = n => n !== undefined && n !== null, TAU = Math.PI * 2, num = (v, d = 0) => Number.isFinite(+v) ? +v : d;
  // Engine character. kind jet: n1t = N1 at take-off (%), rps = fan turns per second at 100 %, blades, balance of whine/buzz/jet, core pitch (Hz).
  // ck, cab = how loud the engines are on the flight deck and in the cabin (four engines far behind the nose are only a whisper), deck = loudness of the air at the windscreen
  const ENG = {
    b738: { kind: 'jet', n1t: 98, rps: 86.3, blades: 24, whine: 1.0, buzz: 1.0, jet: 1.0, core: 3350, hum: 1, det: 1.006, body: 1.0, ck: .9, cab: 1, deck: 1.1 },
    a20n: { kind: 'jet', n1t: 88, rps: 64.9, blades: 18, whine: .8, buzz: .55, jet: .72, core: 3900, hum: .8, det: 1.004, body: .85, ck: .8, cab: .85, deck: .9 },
    b77w: { kind: 'jet', n1t: 108, rps: 39.3, blades: 22, whine: .95, buzz: 1.35, jet: 1.15, core: 2450, hum: 1.5, det: 1.005, body: 1.5, ck: .75, cab: 1, deck: .95 },
    a359: { kind: 'jet', n1t: 90, rps: 45.0, blades: 22, whine: .65, buzz: .6, jet: .75, core: 2900, hum: 1.2, det: 1.003, body: 1.2, ck: .6, cab: .72, deck: .75 },
    b748: { kind: 'jet', n1t: 106, rps: 42.7, blades: 18, whine: .75, buzz: .75, jet: 1.15, core: 2650, hum: 1.4, det: 1.004, body: 1.45, ck: .45, cab: .85, deck: 1.0 },
    a388: { kind: 'jet', n1t: 96, rps: 48.3, blades: 24, whine: .8, buzz: .5, jet: 1.05, core: 2250, hum: 1.3, det: 1.003, body: 1.35, ck: .35, cab: .62, deck: .7 },
    glf6: { kind: 'jet', n1t: 95, rps: 116, blades: 24, whine: .55, buzz: .35, jet: .85, core: 4600, hum: .5, det: 1.004, body: .6, ck: .28, cab: .5, deck: .8 },
    f16: { kind: 'jet', mil: 1, n1t: 100, rps: 133, blades: 32, whine: .8, buzz: .35, jet: 1.9, core: 5100, hum: .7, det: 1.002, body: 1.7, ck: 1, cab: 1, deck: 1.5 },
    at76: { kind: 'prop', n1t: 100, rps: 20, blades: 6, core: 5200, ck: 1, cab: 1.15, deck: .8 },
    c172: { kind: 'pist', n1t: 100, rps: 45, blades: 2, ck: 1, cab: 1, deck: .7 }
  };
  const CABV = { kabin: 1, yolcu: 1, kanat: 1 };

  // ============================================================ raw material: noise loops and one-shot buffers
  function* noiseBuf(ctx, kind, sec) {
    const sr = kind === 'brown' ? 16000 : ctx.sampleRate, n = sr * sec | 0, x = sr * .25 | 0, b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c), t = new Float32Array(n + x), r = rng(17 + c * 91 + kind.length * 7); let b0 = 0, b1 = 0, b2 = 0, br = 0, m = 0;
      for (let i = 0; i < n + x; i++) { const w = r() * 2 - 1; if (kind === 'white') t[i] = w * .5; else if (kind === 'pink') { b0 = .99765 * b0 + w * .0990460; b1 = .96300 * b1 + w * .2965164; b2 = .57000 * b2 + w * 1.0526913; t[i] = (b0 + b1 + b2 + w * .1848) * .16; } else { br = (br + .035 * w) / 1.035; t[i] = br * 2.4; } if ((i & 8191) === 8191) yield; }
      for (let i = 0; i < n; i++) { d[i] = i < x ? t[i] * Math.sqrt(i / x) + t[n + i] * Math.sqrt(1 - i / x) : t[i]; m += d[i]; } m /= n; for (let i = 0; i < n; i++) d[i] -= m;
    }
    return b;
  }
  const norm = (b, p) => { let m = 1e-6; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > m) m = Math.abs(d[i]); } for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= p / m; } return b; };
  /** render f(t) into a mono buffer; a generator, so that long sounds are made in small pieces. tail: seconds of fade at the end (0 for loops) */
  function* bufOf(ctx, sec, f, peak = .8, tail = 0) { const sr = ctx.sampleRate, n = Math.max(1, sr * sec | 0), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); for (let i = 0; i < n; i++) { d[i] = f(i / sr, i) || 0; if ((i & 8191) === 8191) yield; } if (tail) { const k = Math.min(n, tail * sr | 0); for (let i = 0; i < k; i++) d[n - 1 - i] *= i / k; } return norm(b, peak); }
  const fin = it => { let r; if (!it || !it.next) return it; do r = it.next(); while (!r.done); return r.value; };
  const bell = (t, f, dec, h = [1, .5, .25, .12]) => { let s = 0; if (t < 0) return 0; for (let k = 0; k < h.length; k++) s += h[k] * Math.sin(TAU * f * (k + 1) * (1 + k * .0007) * t) * Math.exp(-t * (k + 1) * .7 / dec); return s * Math.min(1, t * 400); };
  const RND = rng(404), nz = () => RND() * 2 - 1;
  /** many short knocks (rain drops, hail, cups) scattered over a loop; wraps round so that the loop has no seam */
  function* patter(c, sec, n, fLo, fHi, dec, hiss, peak) { const sr = c.sampleRate, N = sr * sec | 0, b = c.createBuffer(2, N, sr), r = rng(n + fLo | 0), D = [b.getChannelData(0), b.getChannelData(1)], L = sr * .05 | 0; for (let q = 0; q < n; q++) { const i0 = r() * N | 0, f = fLo * Math.pow(fHi / fLo, r()), g = Math.pow(r(), 2.2) + .05, p = r(), a = Math.sqrt(1 - p) * g, z = Math.sqrt(p) * g, k = dec * (.6 + r()); for (let i = 0; i < L; i++) { const t = i / sr, e = Math.exp(-t * k), v = (Math.sin(TAU * f * t) * (1 - hiss) + (r() * 2 - 1) * hiss) * e * Math.min(1, i / 6); const j = (i0 + i) % N; D[0][j] += v * a; D[1][j] += v * z; } if ((q & 31) === 31) yield; } return norm(b, peak); }
  /** crowd of clapping hands */
  function* claps(c, hands, sec, seed) {
    const sr = c.sampleRate, n = sr * sec | 0, b = c.createBuffer(2, n, sr), r = rng(seed), D0 = b.getChannelData(0), D1 = b.getChannelData(1), len = sr * .03 | 0;
    for (let q = 0; q < hands; q++) { const per = .19 + r() * .13, p = r(), g = .25 + r() * .75, f = 650 + r() * 1150, st = r() * 1.5, en = sec * .5 + r() * sec * .45, Q = 4 + r() * 5, w = TAU * f / sr, a = Math.exp(-w / Q), L = Math.sqrt(1 - p), R = Math.sqrt(p); for (let t = st; t < en; t += per * (.92 + r() * .16)) { const i0 = t * sr | 0, e = g * Math.min(1, (t - st) * 1.4 + .3) * Math.min(1, (en - t) * .6 + .12) * (.7 + r() * .3); let y1 = 0, y2 = 0; for (let i = 0; i < len && i0 + i < n; i++) { const x = (r() * 2 - 1) * Math.exp(-i / sr * 170) * (i > len - 200 ? (len - i) / 200 : 1), y = x + 2 * a * Math.cos(w) * y1 - a * a * y2; y2 = y1; y1 = y; const v = y * e * .09; D0[i0 + i] += v * L; D1[i0 + i] += v * R; } } yield; }
    return norm(b, .8);
  }
  /** one sung or spoken vowel: glottal pulses through two formants, added to a stereo buffer. f(u) = pitch, F = formants, u 0..1 */
  function vow(D0, D1, sr, i0, N, f, F, env, L, R, bw = 90) { const co = F.map(q => { const a = Math.exp(-TAU * bw / sr); return [2 * a * Math.cos(TAU * q / sr), -a * a]; }), s = [0, 0, 0, 0]; let p = 0, lp = 0; for (let i = 0; i < N && i0 + i < D0.length; i++) { const u = i / N; p += f(u) / sr; const x = (p % 1) < .12 ? 1 : 0; let o = 0; for (let k = 0; k < 2; k++) { const y = x + co[k][0] * s[k * 2] + co[k][1] * s[k * 2 + 1]; s[k * 2 + 1] = s[k * 2]; s[k * 2] = y; o += y * (k ? .35 : 1); } lp += (o - lp) * .3; const e = env(u) * lp * .006; D0[i0 + i] += e * L; D1[i0 + i] += e * R; } }
  const hump = u => Math.sin(Math.PI * u);
  const SHOT = {
    // ---- signals
    chime: c => bufOf(c, 2.2, t => bell(t, 587.3, .55), .8, .3), hilo: c => bufOf(c, 2.8, t => bell(t, 740, .5) + bell(t - .55, 587.3, .7), .8, .3), caution: c => bufOf(c, 1.0, t => bell(t, 880, .22, [1, .3, .3, .1]), .8, .1),
    apoff: c => bufOf(c, 1.5, t => { const f = t < .16 ? 740 : t < .32 ? 620 : t < .48 ? 520 : t < .75 ? 0 : t < .91 ? 740 : t < 1.07 ? 620 : t < 1.23 ? 520 : 0; return f ? (Math.sin(TAU * f * t) + .25 * Math.sign(Math.sin(TAU * f * t))) * .8 : 0; }, .8, .05),
    lever: c => { let l = 0; return bufOf(c, .12, t => { l += (nz() - l) * .35; return l * Math.exp(-t * 70) + Math.sin(TAU * 190 * t) * Math.exp(-t * 60) * .5; }, .8, .02); }, tick: c => bufOf(c, .05, t => nz() * Math.exp(-t * 260) + Math.sin(TAU * 1400 * t) * Math.exp(-t * 190) * .5, .8, .01),
    siren: c => { let p = 0; const sr = c.sampleRate; return bufOf(c, .9, t => { p += (520 + 380 * (t / .9)) / sr; return (Math.sin(TAU * p) + .3 * Math.sin(TAU * 3 * p)) * Math.min(1, t * 60, (.9 - t) * 30); }); },
    // ---- repeating warnings (loops)
    clacker: c => bufOf(c, .25, t => { const u = t % .125, k = t > .125 ? 1050 : 880; return (Math.sin(TAU * k * u) + .6 * Math.sin(TAU * k * 2.31 * u) + nz() * .5) * Math.exp(-u * 85); }),
    shaker: c => { let l = 0; return bufOf(c, 1, t => { const ph = (t * 26) % 1; l += (nz() - l) * .5; return Math.exp(-ph * 9) * (l * 1.2 + Math.sin(TAU * 118 * t) * .8 + Math.sin(TAU * 236 * t) * .4) + Math.exp(-((ph + .5) % 1) * 12) * l * .6; }); },
    cricket: c => bufOf(c, .5, t => { const u = (t * 18) % 1; return t < .42 ? Math.sin(TAU * (2300 + 900 * u) * t) * Math.pow(Math.sin(Math.PI * u), 2) : 0; }),
    reed: c => bufOf(c, 1, t => { const f = 412, v = 1 + .004 * Math.sin(TAU * 6 * t); let s = 0; for (let k = 1; k < 12; k++) s += Math.sin(TAU * f * k * t + k * k * .4) / Math.pow(k, .8) * (k === 3 || k === 4 ? 1.7 : 1); return s * (.85 + .15 * Math.sin(TAU * 23 * t)) * v; }),
    tone: c => bufOf(c, .4, t => (Math.sin(TAU * 1600 * t) + .3 * Math.sin(TAU * 800 * t)) * (t < .3 ? Math.min(1, t * 80, (.3 - t) * 80) : 0)),
    fire: c => bufOf(c, 1.2, t => { let s = 0; for (let k = 0; k < 12; k++) s += bell(t - k * .075, 1480 + (k & 1) * 60, .05, [1, .6, .5, .3]); return s; }, .8, .02),
    horn: c => bufOf(c, 1, t => t < .5 ? (Math.sin(TAU * 420 * t) + .6 * Math.sin(TAU * 840 * t) + .5 * Math.sin(TAU * 1260 * t) + .3 * Math.sin(TAU * 2100 * t)) * Math.min(1, t * 100, (.5 - t) * 100) : 0),
    crc: c => bufOf(c, .6, t => bell(t % .2, 1175, .06, [1, .4, .3, .2]) * Math.min(1, (.2 - t % .2) * 200)),
    whoop: c => { let p = 0; const sr = c.sampleRate; return bufOf(c, 1.1, t => { const u = t % .55, f = 400 * Math.pow(4, u / .42); p += f / sr; return u < .42 ? (Math.sin(TAU * p) + .35 * Math.sin(TAU * 2 * p)) * Math.min(1, u * 60, (.42 - u) * 60) : 0; }); },
    // ---- people
    alkis: c => claps(c, 46, 9, 12), alkis4: c => claps(c, 6, 5, 31),
    *murmur(c) { // cabin murmur: eight soft voices with a syllable rhythm
      const sr = c.sampleRate, n = sr * 9 | 0, b = c.createBuffer(2, n, sr), r = rng(31), V = [[700, 1150], [450, 1900], [320, 2300], [500, 900], [350, 750]], D0 = b.getChannelData(0), D1 = b.getChannelData(1);
      for (let q = 0; q < 8; q++) { const f0 = q & 1 ? 185 + r() * 40 : 105 + r() * 30, p = (q + .5) / 8, L = Math.sqrt(1 - p), R = Math.sqrt(p); let t = r() * 2; while (t < 8.6) { const end = Math.min(8.7, t + .8 + r() * 2.2); while (t < end) { const len = .11 + r() * .13, f = f0 * (.9 + r() * .25), g = .5 + r() * .5; vow(D0, D1, sr, t * sr | 0, len * sr | 0, u => f * (1 - .1 * u), V[r() * 5 | 0], u => hump(u) * g, L, R); t += len * (.92 + r() * .25); } t += .5 + r() * 2.4; yield; } } return norm(b, .5);
    },
    *ohh(c) { // a cabin full of people draws breath: short falling "ooh" of ten voices
      const sr = c.sampleRate, n = sr * 1.5 | 0, b = c.createBuffer(2, n, sr), r = rng(8), D0 = b.getChannelData(0), D1 = b.getChannelData(1); for (let q = 0; q < 11; q++) { const f0 = q & 1 ? 270 + r() * 130 : 135 + r() * 55, p = r(), st = r() * .22, len = .5 + r() * .5, g = .4 + r() * .6; vow(D0, D1, sr, st * sr | 0, len * sr | 0, u => f0 * (1.12 - .32 * u), q % 3 ? [440, 850] : [640, 1100], u => Math.min(1, u * 9) * Math.pow(1 - u, 1.4) * g, Math.sqrt(1 - p), Math.sqrt(p), 120); yield; } return norm(b, .6);
    },
    *bebek(c) { // a baby complains three times and is comforted
      const sr = c.sampleRate, n = sr * 4.6 | 0, b = c.createBuffer(2, n, sr), D0 = b.getChannelData(0), D1 = b.getChannelData(1); let t = .05, k = 0; for (const [len, f, g] of [[.75, 430, .8], [.95, 470, 1], [.8, 445, .7], [.45, 390, .35]]) { vow(D0, D1, sr, t * sr | 0, len * sr | 0, u => f * (.86 + .34 * Math.sin(Math.PI * Math.pow(u, .6))) * (1 + .018 * Math.sin(TAU * 7 * u * len)), [980, 1650], u => Math.min(1, u * 7) * Math.min(1, (1 - u) * 4) * g, .5, .9, 140); t += len + .28 + .1 * k++; yield; } return norm(b, .6);
    },
    nefes: c => { let l = 0, m = 0; return bufOf(c, 4, t => { const w = nz(); l += (w - l) * .22; m += (l - m) * .05; const a = t < 1.3 ? Math.pow(hump(t / 1.3), 1.5) : t > 1.75 && t < 3.3 ? Math.pow(hump((t - 1.75) / 1.55), 1.2) * .6 : 0, v = t < 1.3 ? l - m : m * 3; return v * a + (Math.abs(t - 1.42) < .012 || Math.abs(t - .02) < .01 ? w * .5 : 0); }); },
    kemer: c => { const h = Array.from({ length: 13 }, () => [RND() * 2.7, 1900 + RND() * 2300, .3 + RND() * .7]); return bufOf(c, 2.9, t => { let s = 0; for (const [a, f, g] of h) for (let k = 0; k < 2; k++) { const u = t - a - k * .055; if (u > 0 && u < .05) s += (Math.sin(TAU * f * (1 + k * .3) * u) + nz() * .7) * Math.exp(-u * 160) * g; } return s; }, .8, .02); },
    troli: c => { let l = 0; const h = Array.from({ length: 34 }, () => [RND() * 4.4, 2100 + RND() * 3600, .2 + RND() * .8]); return bufOf(c, 5, t => { let s = 0; for (const [a, f, g] of h) { const u = t - a; if (u > 0 && u < .09) s += (Math.sin(TAU * f * u) + .5 * Math.sin(TAU * f * 1.62 * u)) * Math.exp(-u * 62) * g; } l += (nz() - l) * .06; return s * .5 + l * 2.2 * (.6 + .4 * Math.sin(TAU * 5.3 * t)) * Math.min(1, t * 2, (5 - t) * 1.2); }, .7, .2); },
    // ---- bodies
    thump: c => { let l = 0; return bufOf(c, .7, t => { l += (nz() - l) * .06; return Math.sin(TAU * (34 + 46 * Math.exp(-t * 14)) * t) * Math.exp(-t * 9) + l * 1.4 * Math.exp(-t * 13); }, .8, .1); },
    touch: c => { let l = 0, m = 0; return bufOf(c, 1.6, t => { l += (nz() - l) * .05; m += (nz() - m) * .28; return Math.sin(TAU * (28 + 48 * Math.exp(-t * 11)) * t) * Math.exp(-t * 5.5) * 1.1 + l * 2.4 * Math.exp(-t * 6) + m * .5 * Math.exp(-t * 9) * (.6 + .4 * Math.sin(TAU * 17 * t)) + (t > .11 ? Math.sin(TAU * 41 * t) * Math.exp(-(t - .11) * 8) * .6 : 0); }, .8, .2); },
    rattle: c => { let l = 0; const h = Array.from({ length: 26 }, () => [RND() * .8, 900 + RND() * 2600, .3 + RND() * .7]); return bufOf(c, 1.1, t => { let s = 0; for (const [a, f, g] of h) { const u = t - a; if (u > 0 && u < .06) s += Math.sin(TAU * f * u) * Math.exp(-u * 90) * g * Math.exp(-a * 2.4); } l += (nz() - l) * .2; return s + l * .1 * Math.exp(-t * 5); }, .8, .1); },
    chirp: c => { let y1 = 0, y2 = 0; const sr = c.sampleRate; return bufOf(c, .42, t => { const f = 1500 - 1500 * t, a = .985, x = nz(), y = x + 2 * a * Math.cos(TAU * f / sr) * y1 - a * a * y2; y2 = y1; y1 = y; return y * Math.min(1, t * 120) * Math.exp(-t * 9) + x * 1.5 * Math.exp(-t * 14); }, .8, .05); },
    joint: c => { let l = 0; return bufOf(c, .16, t => { l += (nz() - l) * .10; return Math.sin(TAU * 62 * t) * Math.exp(-t * 34) + l * 1.2 * Math.exp(-t * 42); }, .8, .03); },
    clunk: c => { let l = 0; return bufOf(c, .5, t => { l += (nz() - l) * .16; return Math.sin(TAU * 74 * t) * Math.exp(-t * 16) + Math.sin(TAU * 312 * t) * Math.exp(-t * 34) * .35 + l * .9 * Math.exp(-t * 24) + (t > .09 ? Math.sin(TAU * 96 * t) * Math.exp(-(t - .09) * 22) * .6 : 0); }, .8, .08); },
    bang: c => { let l = 0; return bufOf(c, 1.8, t => { l += (nz() - l) * (.35 * Math.exp(-t * 6) + .03); return l * 2.2 * Math.exp(-t * 3.4) + Math.sin(TAU * 38 * t) * Math.exp(-t * 4); }, .8, .3); },
    crash: c => { let l = 0, m = 0; return bufOf(c, 3.6, t => { l += (nz() - l) * .05; m += (nz() - m) * .5; return l * 3.4 * Math.exp(-t * 1.3) + m * .9 * Math.exp(-t * 2.4) * (.5 + .5 * Math.sin(TAU * 7.3 * t + Math.sin(t * 31))) + Math.sin(TAU * 31 * t) * Math.exp(-t * 1.8); }, .8, .6); },
    maske: c => { let l = 0; const h = Array.from({ length: 30 }, () => [.05 + RND() * .7, 700 + RND() * 1700, .3 + RND() * .7]); return bufOf(c, 1.6, t => { let s = 0; for (const [a, f, g] of h) { const u = t - a; if (u > 0 && u < .08) s += (Math.sin(TAU * f * u) * .6 + nz() * .5) * Math.exp(-u * 75) * g; } l += (nz() - l) * .5; return s + l * .35 * Math.exp(-t * 2.2); }, .8, .3); },
    // ---- engines: light-off, afterburner, sonic boom, the electro-hydraulic pump
    yan: c => { let l = 0; return bufOf(c, 1.3, t => { l += (nz() - l) * .035; const e = Math.min(1, t * 9) * Math.exp(-t * 3.6); return (l * 3.2 + Math.sin(TAU * (44 + 10 * Math.exp(-t * 5)) * t) * .5) * e; }, .8, .3); },
    abyan: c => { let l = 0, m = 0; return bufOf(c, 1.2, t => { l += (nz() - l) * .07; m += (nz() - m) * .5; return (l * 3 + m * .35) * Math.min(1, t * 45) * Math.exp(-t * 3.2) + Math.sin(TAU * (30 + 50 * Math.exp(-t * 9)) * t) * Math.exp(-t * 5); }, .8, .3); },
    boom: c => { let l = 0, m = 0; return bufOf(c, 3.2, t => { l += (nz() - l) * .3; m += (l - m) * .03; const N = u => u < 0 ? 0 : u < .008 ? u / .008 : Math.exp(-(u - .008) * 26) * (1 - (u - .008) * 30); return (N(t) + N(t - .135) * .9) * 1.5 + l * (Math.exp(-t * 40) + (t > .135 ? Math.exp(-(t - .135) * 40) * .8 : 0)) * .7 + m * 3.4 * Math.exp(-t * 1.6) * Math.min(1, t * 6); }, .9, .8); },
    pompa: c => { const sr = c.sampleRate; let p = 0; return bufOf(c, 1, t => { const u = t % .5, on = u < .36; const f = 118 + 170 * Math.exp(-u * 7) + 26 * u; p += f / sr; let s = 0; for (let k = 1; k < 10; k++) s += Math.sin(TAU * p * k) * [0, 1, .8, 1, .6, .7, .4, .4, .3, .2][k]; return on ? s * Math.min(1, u * 60, (.36 - u) * 24) : 0; }); },
    mars: c => bufOf(c, 1, t => { const u = (t * 5) % 1; return (Math.sin(TAU * 172 * t) + .7 * Math.sin(TAU * 344 * t) + .5 * Math.sin(TAU * 688 * t) + nz() * .35) * (.35 + .65 * Math.pow(Math.abs(Math.sin(Math.PI * u)), 1.5)) + Math.sin(TAU * 58 * t) * Math.exp(-u * 6) * .8; }),
    oksur: c => { let l = 0; const h = [0, .13, .22, .38, .47, .55, .62]; return bufOf(c, .8, t => { l += (nz() - l) * .12; let s = 0; for (const a of h) { const u = t - a; if (u > 0) s += (Math.sin(TAU * 82 * u) + l * 2) * Math.exp(-u * 38); } return s; }, .8, .08); },
    /** piston engine: a run of firing strokes, four cylinders with their own sound. pid: rough idle (reference 1200 rpm), ppw: full power (2400 rpm) */
    pid: c => strokes(c, 36, .025, .10, .34, 84, 46, .30, 5), ppw: c => strokes(c, 96, .0125, .022, .17, 105, 95, .60, 9),
    *catir(c) { // crackle of a jet with afterburner: rows of steep one-sided pressure peaks
      const sr = c.sampleRate, n = sr * 3 | 0, b = c.createBuffer(2, n, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch), r = rng(61 + ch); for (let q = 0; q < 620; q++) { const i0 = r() * n | 0, g = Math.pow(r(), 2.4) + .06, T = sr * (.0012 + r() * .0030); for (let i = 0; i < T * 4; i++) d[(i0 + i) % n] += g * (i < 3 ? i / 3 : Math.exp(-(i - 3) / T) * (1 - (i - 3) / T * .55)); if ((q & 63) === 63) yield; } let m = 0; for (let i = 0; i < n; i++) m += d[i]; m /= n; for (let i = 0; i < n; i++) d[i] -= m; } return norm(b, .8);
    },
    // ---- weather
    damla: c => patter(c, 2.6, 620, 700, 3800, 210, .45, .7), dolu: c => patter(c, 2.2, 420, 1500, 5200, 330, .6, .8),
    crack: c => { let l = 0; return bufOf(c, 1.6, t => { l += (nz() - l) * (.75 * Math.exp(-t * 5) + .05); return l * (Math.exp(-t * 26) + .7 * Math.exp(-Math.abs(t - .09) * 34) + .8 * Math.exp(-Math.abs(t - .21) * 22) + .35 * Math.exp(-t * 3)); }, .85, .3); },
    *thunder(c) { const r = rng(77), sr = c.sampleRate, n = sr * 7 | 0, b = c.createBuffer(2, n, sr), hits = Array.from({ length: 11 }, (_, i) => [i ? r() * 3.4 : .02, i ? .25 + r() * .6 : 1, 1.4 + r() * 2.4]); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0, l2 = 0; for (let i = 0; i < n; i++) { const t = i / sr; let e = 0; for (const [a, g, k] of hits) if (t > a) e += g * Math.min(1, (t - a) * 30) * Math.exp(-(t - a) * k); l += (r() * 2 - 1 - l) * .045; l2 += (l - l2) * (.02 + .25 * Math.exp(-t * 2.5)); d[i] = l2 * e * Math.min(1, (7 - t) * 1.2); if ((i & 8191) === 8191) yield; } } return norm(b, .85); }
  };
  function* strokes(c, n, per, jit, amp, fr, dec, rasp, seed) { const sr = c.sampleRate, N = n * per * sr | 0, b = c.createBuffer(1, N, sr), d = b.getChannelData(0), r = rng(seed), cyl = [1, .82, .94, .74], L = Math.min(N, .11 * sr | 0); for (let q = 0; q < n; q++) { const i0 = Math.max(0, (q + (r() - .5) * 2 * jit) * per * sr) | 0, g = cyl[q & 3] * (1 - amp + 2 * amp * r()) * (amp > .2 && r() < .08 ? .3 : 1), f = fr * (1 + (q & 3) * .05); let l = 0; for (let i = 0; i < L; i++) { const t = i / sr; l += (r() * 2 - 1 - l) * .22; d[(i0 + i) % N] += g * (Math.sin(TAU * f * t) * Math.exp(-t * dec) + .5 * Math.sin(TAU * f * 2.6 * t) * Math.exp(-t * dec * 1.8) + l * rasp * 2.4 * Math.exp(-t * dec * 1.3)) * Math.min(1, i / 20) * (i > L - 300 ? (L - i) / 300 : 1); } yield; } let m = 0; for (let i = 0; i < N; i++) m += d[i]; m /= N; for (let i = 0; i < N; i++) d[i] -= m; return norm(b, .8); }

  // ============================================================ the sound graph (works in a live or an offline context)
  const MAXSHOT = 26;
  const low = ctx => ({ sampleRate: 32000, createBuffer: (c, n, sr) => ctx.createBuffer(c, n, sr) }), NOISE = { white: 3.7, pink: 3.7, brown: 6.3 };
  function Graph(ctx, noise) {
    const LO = low(ctx);                          // 32 kHz is enough for every sound here: a third less memory, and the same on all devices
    const buf = {}, wip = {}, G = v => { const g = ctx.createGain(); g.gain.value = v; return g; }, F = (type, f, q = .7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }, chain = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[n.length - 1]; };
    // parameters glide to their target; a value that did not change is not sent again
    const last = new Map(), to = (p, v, tc = .08) => { if (!p || !Number.isFinite(v)) return; const l = last.get(p); if (l !== undefined && Math.abs(l - v) <= Math.abs(v) * .003 + 1e-6) return; last.set(p, v); if (l === undefined && p.maxValue > 2 && p.maxValue < 1e6) p.setValueAtTime(v, ctx.currentTime); else p.setTargetAtTime(v, ctx.currentTime, tc); };
    if (!noise) { noise = {}; for (const k in NOISE) noise[k] = fin(noiseBuf(LO, k, NOISE[k])); }
    const src = (k, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = noise[k]; s.loop = true; s.playbackRate.value = rate; s.start(0, Math.random() * 2); return s; };
    const pan = v => { if (!ctx.createStereoPanner) return G(1); const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
    // buses: ext (outside sources, coloured by the point of view) · hull (heard through the structure) · sig (signals) · uy (warnings) · hall (people, with a small room) · tra (other aircraft).
    // In front of them sit the volume groups: mE/mH motor, aE/aH hava, sE/sH sistem
    const master = G(0), lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 7; lim.ratio.value = 9; lim.attack.value = .004; lim.release.value = .22; const trim = G(.82); chain(master, F('highpass', 34, .6), lim, trim, ctx.destination);
    const world = G(1), extLP = F('lowpass', 900, .5), ext = G(1), extGain = G(1), hull = G(1), sig = G(1), sigV = G(1), uy = G(1), hall = G(1), hallV = G(1), duck = G(1), tra = G(1);
    chain(ext, extLP, extGain, duck); chain(hull, duck); chain(tra, duck); chain(duck, world, master); chain(sig, sigV, master); uy.connect(master); chain(hall, hallV, duck);
    { const n = ctx.sampleRate * .32 | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), r = rng(c + 3); let l = 0; for (let i = 0; i < n; i++) { l += (r() * 2 - 1 - l) * .4; d[i] = l * Math.pow(1 - i / n, 3.2); } } const cv = ctx.createConvolver(); cv.buffer = b; chain(hall, cv, G(.35), hallV); }
    const mE = G(1), mH = G(1), aE = G(1), aH = G(1), sE = G(1), sH = G(1); mE.connect(ext); mH.connect(hull); aE.connect(ext); aH.connect(hull); sE.connect(ext); sH.connect(hull);

    const g = { ctx, to, master, world, ext, hull, sig, uy, hall, duck, tra, mE, mH, aE, aH, sE, sH, buf, eng: [], loops: {}, shots: 0, peakShots: 0, key: '', pass: [] };
    g.groups = v => { to(mE.gain, v.motor); to(mH.gain, v.motor); to(aE.gain, v.hava); to(aH.gain, v.hava); to(sE.gain, v.sistem); to(sH.gain, v.sistem); to(sigV.gain, v.sistem); to(uy.gain, v.uyari); to(hallV.gain, v.kabin); to(tra.gain, v.trafik * g.traV); }; g.traV = 1;
    /** the buffer of a one-shot sound; made at once if it is not ready yet */
    g.hazir = name => !!buf[name];
    g.get = name => buf[name] || (buf[name] = fin(wip[name] || SHOT[name](LO)));
    /** prepare a sound in small pieces: works at most ms milliseconds, true = ready */
    g.prep = (name, ms) => { if (buf[name]) return true; const it = wip[name] = wip[name] || SHOT[name](LO), t = performance.now(); if (!it.next) { buf[name] = it; return true; } do { const r = it.next(); if (r.done) { buf[name] = r.value; delete wip[name]; return true; } } while (performance.now() - t < ms); return false; };
    /** play a one-shot sound. o: g gain, rate, at (s from now), lp (Hz), pan, bus */
    g.shot = (name, o = {}) => {
      const v = o.g === undefined ? 1 : o.g; if (!(v > .002) || g.shots >= MAXSHOT) return null; const s = ctx.createBufferSource(); s.buffer = g.get(name); s.playbackRate.value = o.rate || 1; const a = G(v); let n = chain(s, a); if (o.lp) n = chain(n, F('lowpass', o.lp)); if (o.pan) n = chain(n, pan(o.pan)); n.connect(o.bus || sig);
      g.shots++; g.peakShots = Math.max(g.peakShots, g.shots); s.start(ctx.currentTime + (o.at || 0)); s.onended = () => { g.shots--; try { n.disconnect(); a.disconnect(); s.disconnect(); } catch (e) { } }; return s;
    };
    /** repeating sound with a gate: exists only while it is needed. Returns its record */
    g.loop = (name, v, o = {}) => { let l = g.loops[name]; if (!l) { if (!(v > .0005)) return null; const s = ctx.createBufferSource(); s.buffer = g.get(name); s.loop = true; const a = G(0); let n = chain(s, a); if (o.lp) { l = F('lowpass', o.lp); n = chain(n, l); } n.connect(o.bus || sig); l = g.loops[name] = { s, a, n }; s.start(0, o.rnd ? Math.random() * s.buffer.duration : 0); } if (o.rate) to(l.s.playbackRate, o.rate, o.rtc || .05); to(l.a.gain, v, o.tc || .02); if (!v && !l.off) l.off = ctx.currentTime; if (v) l.off = 0; l.seen = g.frame; if (l.off && ctx.currentTime - l.off > (o.tc || .02) * 8 + .4) { l.s.stop(); l.n.disconnect(); l.a.disconnect(); last.delete(l.a.gain); last.delete(l.s.playbackRate); delete g.loops[name]; } return l; };

    /** end of a frame: loops nobody asked for any more fade away */
    g.frame = 0; g.sweep = () => { for (const q in g.loops) if (g.loops[q].seen !== g.frame) { const f = g.loops[q].seen; g.loop(q, 0); if (g.loops[q]) g.loops[q].seen = f; } g.frame++; };

    // ---- engines
    const wave = (n, f) => { const re = new Float32Array(n + 1), im = new Float32Array(n + 1); for (let k = 1; k <= n; k++) im[k] = f(k); return ctx.createPeriodicWave(re, im); };
    const r0 = rng(23), saw = Array.from({ length: 49 }, () => .25 + r0() * .75), wv = { fan: wave(6, k => [0, 1, .42, .2, .1, .05, .03][k]), buzz: wave(48, k => saw[k] * (k % 24 === 0 ? 1.6 : 1) / Math.pow(k, .55)), core: wave(3, k => [0, 1, .15, .3][k]), prop: wave(14, k => [0, 1, .8, .62, .5, .36, .3, .22, .18, .13, .1, .08, .06, .05, .04][k]), mot: wave(9, k => [0, 1, .5, .7, .25, .4, .15, .2, .1, .1][k]) };
    const osc = (w, f) => { const o = ctx.createOscillator(); o.setPeriodicWave(wv[w]); o.frequency.value = f; o.start(); return o; };
    const live = (e, n) => { e.src.push(n); return n; };
    /** wide engines: fan whine (two rotors: two engines of one side beat against each other), buzz saw, core, jet, hiss, rumble and hum through the hull, reverser */
    function mkJet(i, n, k) {
      const e = { src: [], out: G(0), pan: pan(0), hull: G(0) }; chain(e.out, e.pan, mE); e.hull.connect(mH);
      e.fan = live(e, osc('fan', 100)); e.fan2 = live(e, osc('fan', 101)); e.fanG = G(0); e.f2 = G(.32); e.fan.connect(e.fanG); chain(e.fan2, e.f2, e.fanG); chain(e.fanG, F('lowpass', k.mil ? 7500 : 5200), e.out);
      e.wob = live(e, src('brown', .06 + i * .012)); e.wobG = G(7); e.wob.connect(e.wobG); e.wobG.connect(e.fan.detune); e.wobG.connect(e.fan2.detune); // slow random wobble: the whine is alive
      e.buzz = live(e, osc('buzz', 40)); e.buzzG = G(0); e.buzzF = F('bandpass', 700, .45); chain(e.buzz, e.buzzG, e.buzzF, e.out);
      e.core = live(e, osc('core', 1500)); e.coreG = G(0); chain(e.core, e.coreG, e.out);
      e.jet = live(e, src('brown', 1 + i * .03)); e.jetF = F('lowpass', 200, .3); e.jetG = G(0); chain(e.jet, e.jetF, e.jetG, e.out); e.hiss = live(e, src('pink', 1 - i * .04)); e.hissF = F('bandpass', 700, .5); e.hissG = G(0); chain(e.hiss, e.hissF, e.hissG, e.out);
      e.rumF = F('bandpass', 72, 1.1); e.rumG = G(0); chain(e.jet, e.rumF, e.rumG, e.hull); e.humG = G(0); e.hum = live(e, osc('core', 60)); chain(e.hum, F('lowpass', 260), e.humG, e.hull);
      e.revF = F('bandpass', 420, .55); e.revG = G(0); e.revM = G(1); e.revL = live(e, src('brown', .25)); e.revLG = G(1.1); chain(e.revL, e.revLG, e.revM.gain); chain(e.hiss, e.revF, e.revM, e.revG, e.out);
      if (k.mil) { e.abF = F('lowpass', 420, .5); e.abG = G(0); chain(e.jet, e.abF, e.abG, e.out); e.abH = G(0); chain(e.abF, F('lowpass', 130, .8), e.abH, e.hull); }
      return e;
    }
    /** turboprop: blade beat with harmonics, air chopped by the blades, turbine whine; the two propellers never turn exactly alike, so the cabin breathes */
    function mkProp(i, n, k) {
      const e = { src: [], out: G(0), pan: pan(0), hull: G(0) }; chain(e.out, e.pan, mE); e.hull.connect(mH);
      e.bp = live(e, osc('prop', 100)); e.bpF = F('lowpass', 420, .6); e.bpG = G(0); chain(e.bp, e.bpF, e.bpG, e.out); e.hF = F('lowpass', 260, .7); e.hG = G(0); chain(e.bp, e.hF, e.hG, e.hull);
      e.sw = live(e, src('pink', 1 - i * .05)); e.swF = F('bandpass', 620, .6); e.swM = G(.45); e.swD = G(.45); e.bp.connect(e.swD); e.swD.connect(e.swM.gain); e.swG = G(0); chain(e.sw, e.swF, e.swM, e.swG, e.out);
      e.core = live(e, osc('core', 1500)); e.coreG = G(0); chain(e.core, e.coreG, e.out); e.ex = live(e, src('brown', 1.1 + i * .04)); e.exF = F('lowpass', 300, .5); e.exG = G(0); chain(e.ex, e.exF, e.exG, e.out); e.exH = G(0); chain(e.ex, F('bandpass', 90, .9), e.exH, e.hull); return e;
    }
    /** piston engine: recorded-like runs of firing strokes, muffler resonance, propeller blades */
    function mkPist() {
      const e = { src: [], out: G(0), pan: pan(0), hull: G(0) }; chain(e.out, e.pan, mE); e.hull.connect(mH); const lp = (b, r) => { const s = ctx.createBufferSource(); s.buffer = g.get(b); s.loop = true; s.playbackRate.value = r; s.start(); return live(e, s); };
      e.a = lp('pid', .6); e.aG = G(0); e.b = lp('ppw', .4); e.bG = G(0); e.mix = G(1); chain(e.a, e.aG, e.mix); chain(e.b, e.bG, e.mix); e.eq = F('peaking', 190, 1.1); e.eq.gain.value = 7; e.lp = F('lowpass', 1800, .5); chain(e.mix, e.eq, e.lp, e.out); chain(e.mix, F('lowpass', 240, .7), e.hull);
      e.bp = live(e, osc('prop', 40)); e.sw = live(e, src('pink', 1)); e.swF = F('bandpass', 900, .5); e.swM = G(.4); e.swD = G(.5); e.bp.connect(e.swD); e.swD.connect(e.swM.gain); e.swG = G(0); chain(e.sw, e.swF, e.swM, e.swG, e.out); return e;
    }
    const drop = e => { to(e.out.gain, 0, .05); to(e.hull.gain, 0, .05); const t = ctx.currentTime + .5; e.src.forEach((s, i) => { try { s.stop(t); } catch (x) { } if (!i) s.onended = () => { try { e.pan.disconnect(); e.hull.disconnect(); e.src.forEach(q => q.disconnect()); } catch (x) { } }; }); for (const q in e) { const x = e[q]; if (x && x.gain) last.delete(x.gain); if (x && x.frequency) last.delete(x.frequency); if (x && x.playbackRate) last.delete(x.playbackRate); if (x && x.pan) last.delete(x.pan); } };
    /** engine voices for a type: one voice per side, never more than two. Engines 0..n/2 are on the left */
    g.engines = (type, n) => { const k = ENG[type] || ENG.b738, key = type + n; if (g.key === key) return; g.key = key; g.eng.forEach(drop); g.eng = []; const m = n > 1 ? 2 : 1; for (let i = 0; i < m; i++) { const e = (k.kind === 'prop' ? mkProp : k.kind === 'pist' ? mkPist : mkJet)(i, m, k); to(e.out.gain, 1, .15); to(e.hull.gain, 1, .15); g.eng.push(e); } };

    // ---- air, ground, systems
    const bed = (k, type, f, q, bus, rate = 1) => { const s = src(k, rate), fl = F(type, f, q), a = G(0); chain(s, fl, a, bus); return { f: fl, g: a, s }; };
    g.windLo = bed('brown', 'lowpass', 300, .4, aH); g.windHi = bed('pink', 'bandpass', 1500, .5, aH, .97); g.windEx = bed('pink', 'bandpass', 500, .4, aE, .8); g.buff = bed('brown', 'bandpass', 60, .9, aH, 1.2); { const m = G(1), l = src('brown', .3), lg = G(1.6); g.buff.g.disconnect(); chain(l, lg, m.gain); chain(g.buff.g, m, aH); }
    g.gearW = bed('pink', 'bandpass', 190, .8, aH, .9); g.packs = bed('pink', 'bandpass', 950, .35, sH, 1.03); g.fans = bed('white', 'bandpass', 2400, .6, sH); g.roll = bed('brown', 'bandpass', 78, .6, aH, 1.1); g.rollHi = bed('pink', 'bandpass', 420, .7, aH, .85); g.rain = bed('white', 'highpass', 2300, .5, aH); g.rain2 = bed('pink', 'bandpass', 700, .6, aH, 1.2); g.rev = bed('pink', 'bandpass', 260, .5, mH, .7); g.brk = bed('pink', 'bandpass', 620, 2.2, aH, 1.1); g.amb = bed('pink', 'lowpass', 420, .4, aE, .6);
    const motor = (w, f, bus, fl) => { const o = osc(w, f), a = G(0), l = F('lowpass', fl); chain(o, l, a, bus); return { o, g: a }; };
    g.gearM = motor('mot', 118, sH, 900); g.flapM = motor('mot', 300, sH, 1500); g.apu = motor('core', 520, sE, 2500); g.apuN = bed('pink', 'bandpass', 1300, .6, sE, .9); g.avio = motor('core', 400, sH, 900);
    // brake squeal at walking pace, heard outside
    g.sq = motor('core', 1240, aE, 4000);
    // ---- other aircraft: three voices that wander from one to the next
    g.passOn = (p, i) => { Object.assign(p, { out: G(0), lp: F('lowpass', 4000, .4), pan: pan(0), ns: src('pink', .9 + i * .07), nf: F('bandpass', 400, .4), nm: G(1), ng: G(0), o: osc('fan', 200), og: G(0), am: osc('prop', 12), ag: G(0), br: src('brown', 1 + i * .05), bg: G(0) }); chain(p.ns, p.nf, p.nm, p.ng, p.out); chain(p.br, F('lowpass', 260, .5), p.bg, p.nm); chain(p.o, p.og, p.out); chain(p.am, p.ag, p.nm.gain); chain(p.out, p.lp, p.pan, tra); };
    g.passOff = p => { for (const q of [p.ns, p.o, p.am, p.br]) try { q.stop(); q.disconnect(); } catch (e) { } try { p.pan.disconnect(); } catch (e) { } for (const q of [p.lp, p.nf, p.o, p.am]) last.delete(q.frequency); for (const q of [p.out, p.ag, p.bg, p.ng, p.og]) last.delete(q.gain); if (p.pan.pan) last.delete(p.pan.pan); };
    for (let i = 0; i < 3; i++) g.pass.push({ T: null, dop: 1 });
    // ---- radio: the squelch and the carrier are static in the band of a radio
    g.stat = bed('white', 'bandpass', 1750, .9, sig, .9);
    const ramp = (p, pts) => { const n = ctx.currentTime; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(n); else { p.cancelScheduledValues(n); } p.setTargetAtTime(pts[0][1], n, .003); for (let i = 1; i < pts.length; i++) p.setTargetAtTime(pts[i][1], n + pts[i][0], pts[i][2] || .006); };
    g.squelch = (t = .16, v = .07) => ramp(g.stat.g.gain, [[0, v], [t, 0]]); g.radioBed = v => ramp(g.stat.g.gain, [[0, v]]); g.open = (v, bedV) => ramp(g.stat.g.gain, [[0, v], [.13, bedV]]);
    /** unintelligible radio chatter for devices without a Turkish voice: formant syllables behind a radio filter */
    g.babble = (sec, f0, v = 1) => { const t0 = ctx.currentTime + .15, o = osc('buzz', f0), a = G(0), f1 = F('bandpass', 500, 4), f2 = F('bandpass', 1500, 5), bp = F('bandpass', 1500, .8), s = G(.55), m = G(.9 * v); o.connect(f1); o.connect(f2); f1.connect(s); f2.connect(s); chain(s, a, bp, m, sig); let t = t0; const r = rng(sec * 1000 | 0); while (t < t0 + sec) { const d = .10 + r() * .12; a.gain.setTargetAtTime(.05 + r() * .05, t, .015); a.gain.setTargetAtTime(.004, t + d * .75, .02); f1.frequency.setTargetAtTime(320 + r() * 480, t, .02); f2.frequency.setTargetAtTime(900 + r() * 1300, t, .02); o.frequency.setTargetAtTime(f0 * (.88 + r() * .3), t, .04); t += d + (r() < .14 ? .22 : .01); } a.gain.setTargetAtTime(0, t0 + sec, .02); o.stop(t0 + sec + .2); o.onended = () => { try { m.disconnect(); } catch (e) { } }; return () => { m.gain.setTargetAtTime(0, ctx.currentTime, .02); try { o.stop(ctx.currentTime + .15); } catch (e) { } }; };
    /** soft electric-piano note for the boarding melody */
    g.note = (f, at, len, v, p = 0) => { const t = ctx.currentTime + at, o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = G(0), b = G(0), n = pan(p); o.type = 'sine'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 3.996; chain(o, a, n, hall); chain(o2, b, n); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .012); a.gain.exponentialRampToValueAtTime(v * .001, t + len); b.gain.setValueAtTime(0, t); b.gain.linearRampToValueAtTime(v * .16, t + .006); b.gain.exponentialRampToValueAtTime(v * .0004, t + len * .35); o.start(t); o2.start(t); o.stop(t + len); o2.stop(t + len); o.onended = () => { try { n.disconnect(); } catch (e) { } }; };
    g.pad = (f, at, len, v) => { const t = ctx.currentTime + at, a = G(0), l = F('lowpass', 900); chain(l, a, hall); const os = [1, 1.003, 2.001].map((m, i) => { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f * m; const k = G(i === 2 ? .3 : .6); chain(o, k, l); o.start(t); o.stop(t + len + .9); return o; }); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + len * .3); a.gain.setValueAtTime(v, t + len * .75); a.gain.linearRampToValueAtTime(0, t + len + .8); os[0].onended = () => { try { a.disconnect(); } catch (e) { } }; };
    g.view = (lp, gain, h, sgl, hl) => { to(extLP.frequency, lp, .12); to(extGain.gain, gain, .1); to(hull.gain, h, .1); to(sig.gain, sgl, .1); to(hall.gain, hl, .1); };
    return g;
  }

  // ============================================================ state → parameters
  const M = { first: true, type: '', flap: 0, gear: 1, spoil: 0, rev: 0, jd: 0, trim: 0, belts: null, ap: null, dop: 1, td: null, gearMv: 0, flapMv: 0, mel: 0, melBar: 0, t: 0, run: [], ab: 0, cone: 1, calm: 0, ptT: 0, ptN: 0, bebT: 0, ohT: -99, trT: 0, k: null };
  const vq = { x: 0, y: 0, z: 0 };
  function rot(q, x, y, z) { const tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x); vq.x = x + q.w * tx + q.y * tz - q.z * ty; vq.y = y + q.w * ty + q.z * tx - q.x * tz; vq.z = z + q.w * tz + q.x * ty - q.y * tx; return vq; }
  const flt = () => typeof FLT !== 'undefined' ? FLT : null, stopped = () => typeof TIME !== 'undefined' && !!TIME.paused || typeof MAIN !== 'undefined' && !!MAIN.frozen || loading() || replayOn() && !!REPLAY.dur, loading = () => typeof MAIN !== 'undefined' && MAIN.mode === 'load', replayOn = () => typeof REPLAY !== 'undefined' && !!REPLAY.on, fast = () => typeof TIME !== 'undefined' ? num(TIME.k, 1) : 1, viewNow = () => typeof V !== 'undefined' ? V.view : 'kokpit', inCab = () => !!CABV[viewNow()];
  const wx = (n, d) => typeof WX !== 'undefined' && WX[n] !== undefined ? num(WX[n], d) : d;
  const E0 = { n1: 0, n2: 0, on: 0, rev: 0 };
  function drive(g, S, dt, view, cam, quiet) {
    const to = g.to, k = ENG[S.type] || ENG.b738, ins = view === 'kokpit' ? 1 : CABV[view] ? 2 : 0, out = !ins, eng = S.eng && S.eng.length ? S.eng : [E0], nE = eng.length; g.engines(ENG[S.type] ? S.type : 'b738', nE); M.k = k; const pist = k.kind === 'pist';
    // where the listener is: distance, closing speed (Doppler), left/right, ahead or behind the engines
    let dist = 0, dop = 1, pn = 0, aft = .5, cone = 1; const fly = view === 'kule' || view === 'gecis' || view === 'drone' || view === 'tekrar', mach = num(S.mach);
    if (out && cam && cam.org) {
      const dx = S.x - cam.org.x, dy = S.y - cam.org.y, dz = S.z - cam.org.z; dist = Math.max(8, Math.hypot(dx, dy, dz)); const vx = num(S.vx), vy = num(S.vy), vz = num(S.vz), vr = (vx * dx + vy * dy + vz * dz) / dist; if (fly || view === 'trafik') dop = clamp(340 / Math.max(120, 340 + vr), .6, 1.75);
      if (mach > 1.01 && fly) { const v = Math.hypot(vx, vy, vz) || 1, al = vr * dist / v, pp = Math.sqrt(Math.max(0, dist * dist - al * al)); cone = al >= pp * Math.sqrt(mach * mach - 1) ? 1 : 0; } // supersonic: silence until the cone of the shock wave arrives
      if (cam.right) pn = clamp((dx * cam.right.x + dy * cam.right.y + dz * cam.right.z) / dist * 1.1, -.95, .95); const f = rot(S.q, 0, 0, -1); aft = .5 + .5 * (dx * f.x + dy * f.y + dz * f.z) / dist;
    }
    if (!Number.isFinite(dist)) { dist = 50; pn = 0; aft = .5; } if (!Number.isFinite(dop)) dop = 1; if (!Number.isFinite(M.dop)) M.dop = 1; M.dop += (dop - M.dop) * Math.min(1, dt * 8); dop = M.dop;
    if (cone > M.cone && !quiet && !M.first) g.shot('boom', { g: clamp(1500 / dist, .15, 1), bus: g.world, lp: clamp(9000 - dist, 700, 9000), pan: pn }); M.cone = cone;
    const air = clamp(num(S.ias) / 300, 0, 1.6), q2 = Math.min(1.9, air * air), L = (S.ac && S.ac.len) || 40, ph = flt() ? flt().ph : '';
    // long cruise: the ear gets used to a steady noise, so the steady part sinks a little after a minute
    M.calm = ph === 'seyir' && !out ? Math.min(1, M.calm + dt / 75) : Math.max(0, M.calm - dt / 6); const calm = 1 - .32 * M.calm;
    const near = out ? (view === 'takip' || view === 'yorunge' || view === 'kuyruk' || view === 'teker' ? clamp(1.25 - dist / (L * 9), .25, 1) : Math.min(1, 150 / dist)) : 1, seat = ins === 1 ? num(k.ck, 1) : ins === 2 ? num(k.cab, 1) : 1;
    if (ins === 1) g.view(pist ? 1150 : k.mil ? 900 : 620, .50 * seat, .95, 1, .28); else if (ins === 2) g.view(view === 'kanat' ? 780 : pist ? 1150 : 640, .72 * seat, .60, .5, 1); else if (view === 'menu') g.view(2600, .16, 0, .5, 0); else g.view(clamp(15500 * Math.exp(-dist / 1500), 260, 15000), near * cone * (fly ? 1.15 : .75), 0, .75, 0);
    to(g.world.gain, quiet ? .0001 : S.crash ? .25 : 1, quiet ? .15 : .2); g.traV = view === 'menu' ? .5 : out ? 1 : pist ? .45 : .16; g.groups(vol);
    // ---- engines
    const hs = calm * (ins ? seat : 1), thin = 1 - .35 * clamp(mach / .85, 0, 1), fwd = out ? .35 + .9 * (1 - aft) : 1, bwd = out ? .35 + .95 * aft : 1, two = g.eng.length; let revA = 0; M.sync += dt;
    for (let c = 0; c < two; c++) {
      const e = g.eng[c], a = eng[two === 1 ? 0 : c ? nE - 1 : 0] || E0, b = nE > 2 ? eng[c ? 2 : 1] || a : a, n1a = num(a.n1), n1b = num(b.n1), n1 = clamp(Math.max(n1a, n1b) / 100, 0, 1.15), r = clamp(Math.max(n1a, n1b) / k.n1t, 0, 1.1), pw = nE > 2 ? 1.12 : 1, n2 = clamp(Math.max(num(a.n2), num(b.n2)) / 100, 0, 1.1), lit = a.run || a.on || b.run || b.on ? 1 : 0, vib = a.fail || b.fail ? 1.5 : 1, bothP = nE > 2 ? Math.sqrt((Math.pow(n1a / k.n1t, 5.2) + Math.pow(n1b / k.n1t, 5.2)) / 2) : Math.pow(r, 2.6), pn_ = two === 1 ? pn : out ? clamp(pn + (c ? .12 : -.12), -1, 1) : (c ? .45 : -.45); to(e.pan.pan, pn_, .08);
      if (k.kind === 'jet') {
        const spin = sstep(.01, .16, r), p = bothP; to(e.fan.frequency, Math.max(18, n1a / 100 * k.rps * k.blades) * dop, .06); to(e.fan2.frequency, Math.max(18, n1b / 100 * k.rps * k.blades * k.det) * dop, .06); to(e.f2.gain, nE > 2 ? .85 : .32, .2);
        to(e.fanG.gain, .105 * k.whine * spin * (.24 + .80 * sstep(.2, .7, r)) * fwd * (ins === 1 ? .36 : ins ? .36 : 1) * (ins && !S.gnd ? .55 : 1) * (nE > 2 ? .75 : 1) * calm, .1);
        to(e.buzz.frequency, Math.max(8, n1 * k.rps) * dop, .06); to(e.buzzG.gain, .34 * k.buzz * Math.pow(sstep(.74, .98, r), 1.4) * fwd * (S.gnd || num(S.ra) < 12000 ? 1 : .35) * vib, .12); to(e.buzzF.frequency, 380 + 520 * r, .1);
        const cr = (a.start || b.start) && !lit ? 1.7 : 1; to(e.core.frequency, Math.max(60, k.core * n2) * dop, .08); to(e.coreG.gain, .011 * cr * sstep(.10, .45, n2) * (1 - .5 * r) * (ins ? .25 : 1) * pw, .12);
        const st = (a.start || a.auto || b.start) && n2 < .5 && n2 > .02 ? .05 : 0; to(e.jetF.frequency, (95 + 620 * p) * dop, .1); to(e.jetG.gain, (lit * .05 + 1.05 * p) * k.jet * bwd * thin * pw * (ins ? calm : 1), .1); to(e.hissF.frequency, (350 + 900 * r + (st ? 900 : 0)) * dop, .1); to(e.hissG.gain, (.035 * spin + st + .62 * p) * k.jet * bwd * thin * pw * (ins ? calm : 1), .1);
        to(e.rumF.frequency, 46 + 48 * r, .1); to(e.rumG.gain, (lit * .16 + .55 * p) * k.body * hs, .1); to(e.hum.frequency, Math.max(20, n1 * k.rps), .06); to(e.humG.gain, .050 * k.hum * sstep(.1, .4, r) * (a.fail && n1a > 4 ? 2.5 : 1) * (ins === 2 ? 1.3 : 1) * hs, .1);
        const rv = Math.max(num(a.rev), num(b.rev)) * (.25 + .9 * r); if (rv > revA) revA = rv; to(e.revG.gain, rv * 1.0 * pw, .12); to(e.revF.frequency, 300 + 420 * r, .1);
        if (k.mil) { const ab = num(a.ab); to(e.abF.frequency, (260 + 520 * ab) * dop, .1); to(e.abG.gain, ab * 2.3 * bwd * (ins ? .6 : 1), .08); to(e.abH.gain, ab * 1.0, .08); g.loop('catir', out && !quiet ? (.16 * Math.pow(p, 1.5) + .75 * ab) * bwd : 0, { bus: g.mE, rate: dop, tc: .08 }); if (ab > .02 && M.ab <= .02 && !quiet && !M.first) g.shot('abyan', { g: ins ? .5 : .9, bus: ins ? g.mH : g.mE }); M.ab = ab; }
      } else if (k.kind === 'prop') {
        const np = clamp(num(a.prop, n1 * 100) / 100, 0, 1.1), ld = clamp((n1a - 58) / 40, 0, 1) * (lit ? 1 : 0), rv = num(a.rev), f = Math.max(4, np * k.rps * k.blades) * (1 + (c ? 1 : -1) * (.0016 + .0011 * Math.sin(M.sync * .21))) * dop, spin = sstep(.03, .5, np), air_ = .5 + .5 * Math.min(1, q2 * 2.4); if (rv > .1) revA = Math.max(revA, rv * (.3 + .6 * ld));
        to(e.bp.frequency, f, .05); to(e.bpF.frequency, 260 + 620 * ld + 300 * rv, .1); to(e.bpG.gain, spin * (.045 + .165 * ld + .10 * rv), .1); to(e.hF.frequency, 190 + 170 * ld, .1); to(e.hG.gain, spin * (.045 + .078 * ld + .05 * rv) * hs, .1);
        to(e.swF.frequency, (430 + 380 * ld - 140 * rv) * dop, .1); to(e.swG.gain, spin * (.10 + .50 * ld + 1.0 * rv) * (.7 + .3 * air_), .1); to(e.swD.gain, .30 + .25 * ld + .2 * rv, .1);
        to(e.core.frequency, Math.max(60, k.core * n2) * dop, .08); to(e.coreG.gain, .017 * sstep(.08, .4, n2) * (ins ? .3 : 1), .12); to(e.exF.frequency, 180 + 330 * ld, .1); to(e.exG.gain, lit * (.10 + .45 * ld) * bwd, .12); to(e.exH.gain, lit * (.10 + .26 * ld) * hs, .12);
      } else {
        const rpm = num(a.rpm, n1a * 27), run = a.run || a.on && a.run === undefined ? 1 : 0, w = rpm / 2700, thr = clamp(num(S.ctl && S.ctl.thr && S.ctl.thr[0], w), 0, 1), up = sstep(950, 1750, rpm), lv = run * (.30 + .5 * thr + .25 * w); // the engine shakes at idle and smooths out with speed
        to(e.a.playbackRate, clamp(rpm / 1200, .12, 2.4) * dop * (1 + .035 * (1 - up) * Math.sin(M.sync * 7.3) * Math.sin(M.sync * 2.9)), .04); to(e.b.playbackRate, clamp(rpm / 2400, .1, 1.3) * dop, .04); to(e.aG.gain, run * (1 - up) * ((ins ? .20 : .30) + .35 * thr), .08); to(e.bG.gain, up * lv * .80, .08); to(e.lp.frequency, 1500 + 2800 * thr * w, .1); to(e.hull.gain, .42 * calm, .1);
        to(e.bp.frequency, Math.max(4, rpm / 60 * 2) * dop, .05); to(e.swF.frequency, (420 + 900 * w) * dop, .1); to(e.swG.gain, Math.pow(clamp(w, 0, 1.1), 2.2) * .60, .08); g.loop('mars', !run && rpm > 25 && (a.start || a.auto || S.sys && S.sys.sw && S.sys.sw.st && S.sys.sw.st[0]) ? .5 : 0, { bus: g.mE, rate: clamp(rpm / 190, .5, 1.25), tc: .04 });
      }
    }
    // engine light-off and shutdown
    for (let i = 0; i < nE; i++) { const e = eng[i], on = e.run === undefined ? e.on ? 1 : 0 : e.lit || e.run ? 1 : 0; if (M.run[i] !== undefined && !M.first && !quiet && on !== M.run[i]) { const x = nE > 1 ? (i < nE / 2 ? -.4 : .4) : 0; if (pist) g.shot('oksur', { g: on ? .8 : .45, bus: g.mE }); else if (on) g.shot('yan', { g: ins ? .30 : .45, bus: ins ? g.mH : g.mE, pan: x }); } M.run[i] = on; } M.run.length = nE;
    // ---- air flow
    const wk = clamp(wx('k', 0), 0, 1.5), gust = 1 + wk * .25 * Math.sin(M.t * 2.1) * Math.sin(M.t * 3.7 + 1), dk = ins === 1 ? num(k.deck, 1) : ins ? .55 + .45 * num(k.cab, 1) : 1, slow = pist ? 2.6 : 1, qa = Math.min(1.9, q2 * slow); // small aircraft are noisy at small speeds
    to(g.windLo.f.frequency, 160 + 380 * air, .1); to(g.windLo.g.gain, .40 * qa * gust * dk * calm, .12); to(g.windHi.f.frequency, 700 + 1500 * air * (.8 + .2 * gust), .1); to(g.windHi.g.gain, (ins === 1 ? .17 : .115) * qa * gust * dk * calm, .12); to(g.windEx.f.frequency, 350 + 500 * air, .1); to(g.windEx.g.gain, .16 * q2 * (1 + .8 * num(S.gearPos) + .7 * num(S.flapPos)), .12);
    to(g.gearW.g.gain, S.gnd || pist ? 0 : (.30 * num(S.gearPos) + .10 * num(S.flapPos)) * Math.min(1, q2 * 2.2), .15); to(g.buff.g.gain, clamp((num(S.stall) > .35 ? num(S.stall) : 0) * 1.3 + (S.gnd ? 0 : num(S.spoil)) * .6 * Math.min(1, q2 * 2) + (num(S.flapPos) > .7 ? .10 * Math.min(1, q2 * 3) : 0) + (mach > num(S.ac && S.ac.mmo, 9) ? .5 : 0) + (S.gnd ? 0 : wk * .30), 0, 1.6), .12);
    // ---- systems
    const el = S.elec === undefined ? 1 : num(S.elec), sy = S.sys || {}, pk = sy.pack === undefined ? 1 : clamp(num(sy.pack, 1), 0, 1), jetA = pist || k.mil ? 0 : 1; to(g.packs.g.gain, el * pk * jetA * (ins === 2 ? .034 * (.55 + .45 * num(k.cab, 1)) : .018) * (S.crash ? 0 : 1) * calm + (k.mil && ins === 1 ? el * .05 : 0), .6); to(g.fans.g.gain, el * (ins === 1 ? .010 : .003) * (pist ? .4 : 1), .4); to(g.avio.g.gain, el * (ins === 1 ? .0035 : 0), .4);
    const apu = num(S.apu) > .05 ? num(S.apu, 1) : 0; to(g.apu.o.frequency, 180 + 400 * Math.min(1, apu), .3); to(g.apu.g.gain, apu ? .0055 : 0, .4); to(g.apuN.g.gain, apu ? .075 * Math.min(1, apu) * (out ? 1 : .5) : 0, .4); to(g.amb.g.gain, out && num(S.ra) < 2500 ? .06 : 0, .4);
    // A320: the pump that joins two hydraulic systems barks while only one engine runs
    if (S.type === 'a20n') { const n = eng.reduce((q, e) => q + (e.run || e.on ? 1 : 0), 0), want = S.gnd && n === 1 && el && num(S.gs) < 40 && !S.crash; M.ptT -= dt; if (want && M.ptT <= 0) { M.ptN = M.ptN ? 0 : 1; M.ptT = M.ptN ? 3 + Math.random() * 2 : 5 + Math.random() * 9; } if (!want) M.ptN = 0; g.loop('pompa', M.ptN ? (ins === 2 ? .20 : ins ? .035 : .16) : 0, { bus: ins ? g.sH : g.sE }); } else if (g.loops.pompa) g.loop('pompa', 0);
    // ---- ground roll: rumble, slab joints, brakes, reversers through the hull
    const gs = num(S.gs), gnd = S.gnd ? 1 : 0, rough = S.surfK === 'grass' || S.surfK === 'land' || S.surfK === 'su' ? 2.4 : 1, heavy = clamp(L / 45, .35, 1.3), roll = gnd * clamp(gs / 130, 0, 1.2), brk = num(S.ctl && S.ctl.brk); to(g.roll.f.frequency, 52 + 60 * roll, .1); to(g.roll.g.gain, Math.pow(roll, .8) * .85 * rough, .06); to(g.rollHi.f.frequency, 240 + 360 * roll, .1); to(g.rollHi.g.gain, Math.pow(roll, 1.4) * .13 * rough, .06); to(g.brk.g.gain, gnd * brk * sstep(4, 40, gs) * .10, .1); to(g.rev.g.gain, revA * .34 * (ins ? seat : 1), .12);
    const sq = gnd && brk > .15 && gs > 1.5 && gs < 14 && !quiet ? sstep(1.5, 4, gs) * (1 - sstep(9, 14, gs)) * brk : 0; to(g.sq.g.gain, sq * .030, .15); to(g.sq.o.frequency, (1500 - 18 * L + 160 * brk + 30 * Math.sin(M.t * 23)) * dop, .05);
    if (gnd && gs > 4 && !quiet) { M.jd += gs * KT * dt; const step = gs < 60 ? 7.5 : 15; if (M.jd > step) { M.jd %= step; const v = clamp(.10 + gs / 260, .1, .5) * (.75 + .5 * Math.random()) * (ins ? 1 : 0) * (.6 + .4 * heavy); if (v) { g.shot('joint', { g: v * .55, bus: g.aH, rate: (.9 + Math.random() * .2) * (1.25 - .25 * heavy) }); g.shot('joint', { g: v, bus: g.aH, at: Math.min(.5, Math.abs((S.ac && S.ac.zN) || 14) / Math.max(4, gs * KT)), rate: .75 + Math.random() * .15 }); } } }
    // ---- moving parts
    const gp = num(S.gearPos), fp = num(S.flapPos), sp = num(S.spoil), gm = Math.abs(gp - M.gear) > 1e-5, fm = Math.abs(fp - M.flap) > 1e-6; M.gearMv += ((gm ? 1 : 0) - M.gearMv) * Math.min(1, dt * 6); M.flapMv += ((fm ? 1 : 0) - M.flapMv) * Math.min(1, dt * 7);
    to(g.gearM.g.gain, M.gearMv * .05, .05); to(g.gearM.o.frequency, (104 + 34 * Math.sin(gp * Math.PI) + 60 * M.gearMv) * (1.35 - .35 * heavy), .1); to(g.flapM.g.gain, M.flapMv * (ins === 2 ? .032 : pist ? .03 : .012), .05); to(g.flapM.o.frequency, (190 + 130 * M.flapMv) * (pist ? 1.7 : 1.4 - .4 * heavy), .08);
    if (!M.first && !quiet) { if ((gp === 1 && M.gear < 1) || (gp === 0 && M.gear > 0)) { g.shot('clunk', { g: .75, bus: g.sH, rate: 1.3 - .3 * heavy }); g.shot('thump', { g: .5, bus: g.sH, at: .12 }); if (heavy > 1.1) g.shot('clunk', { g: .55, bus: g.sH, at: .38, rate: .85 }); } if (gm && Math.abs(M.gear - Math.round(M.gear)) < 1e-6) g.shot('clunk', { g: .4, bus: g.sH, at: .25, rate: 1.2 }); if (sp > .5 && M.spoil <= .5) g.shot('clunk', { g: .35, bus: g.sH, rate: 1.4 }); if (revA > .1 && M.rev <= .1) g.shot('clunk', { g: .5 * (ins ? seat : 1), bus: g.sH, rate: .8 }); }
    M.gear = gp; M.flap = fp; M.spoil = sp; M.rev = revA;
    if (S.type === 'b738' && ins === 1 && S.ctl) { M.trimD = (M.trimD || 0) + Math.abs(num(S.ctl.trim) - M.trim); M.trim = num(S.ctl.trim); if (M.trimD > .012 && !quiet) { M.trimD = 0; g.shot('tick', { g: .16, rate: .7 }); } }
    // ---- rain, hail, ice crystals
    const lc = typeof WX !== 'undefined' && WX.loc || null, top = typeof WX !== 'undefined' && WX.cl && WX.cl.length ? Math.max(...WX.cl.map(c => c.top)) : 9000, rn = lc && lc.rain !== undefined && S.y > 0 ? Math.max(num(lc.rain), S.y < top ? wx('rain', 0) : 0) : S.y < top ? wx('rain', 0) : 0, warm = typeof WX !== 'undefined' && WX.oat ? sstep(-12, -3, num(WX.oat(num(S.y)))) : 1, sp_ = Math.min(1, num(S.tas, num(S.ias)) / 160), wet = rn * warm * (.35 + 1.1 * sp_), cry = lc && !S.gnd ? num(lc.cloud) * (1 - warm) * .5 * sp_ : 0, hail = lc && lc.dolu !== undefined ? clamp(num(lc.dolu), 0, 1) : lc && !S.gnd ? sstep(.55, .95, num(lc.th) * num(lc.rain)) * sstep(1200, 3000, num(S.y)) * sstep(-32, -8, WX.oat ? num(WX.oat(S.y)) : 0) : 0;
    to(g.rain.g.gain, (wet * (ins === 1 ? .17 : ins ? .095 : .05) + cry * (ins === 1 ? .10 : ins ? .035 : 0)) * calm, .4); to(g.rain2.g.gain, wet * (ins === 1 ? .16 : .11), .4); g.loop('damla', ins && !quiet ? wet * (ins === 1 ? .34 : .13) * (1 - .55 * sp_) : 0, { bus: g.aH, rnd: 1, tc: .3 }); g.loop('dolu', ins && !quiet ? hail * (ins === 1 ? .5 : .26) : 0, { bus: g.aH, rnd: 1, tc: .25 });
    if (S.lt && ins === 1 && !pist && !k.mil && rn > .12) { const m = S.lt.wiper === undefined ? (rn > .7 ? 2 : 1) : num(S.lt.wiper); M.wip = (M.wip || 0) - dt; if (m && M.wip <= 0 && !quiet) { M.wip = m > 1 ? .55 : 1.05; g.shot('tick', { g: .10, rate: .5, bus: g.sH, lp: 900 }); g.shot('joint', { g: .07, bus: g.sH, rate: 1.6 }); } }
    // ---- people
    const F = flt(), nP = F && F.yuk || pist || k.mil ? 0 : F && F.nPax !== undefined ? num(F.nPax) : 150, crowd = nP > 24 ? 1 : nP > 0 ? .28 : 0, brd = ph === 'biniş' || ph === 'park';
    g.loop('murmur', ins === 2 && !S.crash && !quiet ? crowd * (brd ? .22 : ph === 'taksi' || ph === 'taksi2' || ph === 'pushback' || ph === 'hazır' ? .11 : ph === 'seyir' ? .10 : .045) : 0, { bus: g.hall, tc: .4 }); g.loop('nefes', ins === 1 && !quiet && (num(sy.masks) || k.mil) ? (k.mil ? .05 : .11) : 0, { bus: g.sig, tc: .1 });
    melody(g, ins && ph === 'biniş' && !quiet && crowd && !k.mil ? (ins === 2 ? 1 : .4) : 0);
    M.first = false; g.sweep();
  }
  M.sync = 0;

  // ---- other aircraft around the listener. v = strength at one metre, falls with the distance
  const near3 = [null, null, null], KN = { heli: 150, balon: 40 };
  function passing(g, S, dt, view, cam, quiet) {
    if (!g.pass.length) return; const to = g.to, out = view !== 'kokpit' && !CABV[view], O = out && cam && cam.org ? cam.org : S; M.trT -= dt;
    if (M.trT <= 0 || quiet) { M.trT = .4; near3[0] = near3[1] = near3[2] = null; if (!quiet && typeof TRAFIK !== 'undefined' && TRAFIK.list) { const w = [0, 0, 0]; for (const T of TRAFIK.list) { const v = loud(T, O); if (v < .012) continue; for (let i = 0; i < 3; i++) if (v > w[i]) { for (let j = 2; j > i; j--) { w[j] = w[j - 1]; near3[j] = near3[j - 1]; } w[i] = v; near3[i] = T; break; } } }
      for (const p of g.pass) if (p.T && !near3.includes(p.T)) p.go = 1; for (const T of near3) if (T && !g.pass.some(p => p.T === T)) { const p = g.pass.find(q => !q.T); if (p) { p.T = T; p.go = 0; p.dop = 0; p.wait = 1; g.passOn(p, g.pass.indexOf(p)); } } else if (T) for (const p of g.pass) if (p.T === T) p.go = 0; }
    for (const p of g.pass) {
      const T = p.T; if (!T) continue; if (p.go || quiet) { to(p.out.gain, 0, .12); if ((p.off = (p.off || 0) + dt) > .8) { p.T = null; p.off = 0; g.passOff(p); } continue; } p.off = 0;
      const dx = T.x - O.x, dy = T.y - O.y, dz = T.z - O.z, d = Math.max(15, Math.hypot(dx, dy, dz)), a = num(T.trk, T.hdg) * D2R, sp = num(T.gs) * KT, own = out ? 0 : 1, vr = ((Math.sin(a) * sp - own * num(S.vx)) * dx + (num(T.vs) * FT / 60 - own * num(S.vy)) * dy + (-Math.cos(a) * sp - own * num(S.vz)) * dz) / d, dop = clamp(340 / Math.max(130, 340 + vr), .55, 1.9); p.dop = p.dop ? p.dop + (dop - p.dop) * Math.min(1, dt * 8) : dop; const k = p.dop, v = loud(T, O);
      let w = 1; if (T.kind === 'heli') { to(p.nf.frequency, 230 * k, .1); to(p.am.frequency, 17 * k, .1); to(p.ag.gain, 1.3, .1); to(p.bg.gain, 1.6, .1); to(p.ng.gain, 1, .1); to(p.o.frequency, 610 * k, .1); to(p.og.gain, .035, .1); }
      else if (T.kind === 'balon') { to(p.nf.frequency, 900, .1); to(p.ag.gain, 0, .1); to(p.bg.gain, .7, .1); to(p.ng.gain, 1.1, .1); to(p.og.gain, 0, .1); w = T.alev ? 1 : 0; }
      else { const pr = T.p && T.p.prop || T.kind === 'amfi' || /^(at76|c172|amfi)$/.test(T.type || ''), gnd = T.gnd ? 1 : 0, busy = T.ph === 'kalkış' || T.ph === 'tırmanış' || T.ph === 'pas' ? 1 : gnd ? .22 : T.ph === 'final' || T.ph === 'yaklaşma' ? .5 : .65, sm = /^(c172|amfi)$/.test(T.type || T.kind); w = busy;
        if (pr) { to(p.nf.frequency, 520 * k, .1); to(p.am.frequency, (sm ? 78 : 98) * k, .1); to(p.ag.gain, .55, .1); to(p.bg.gain, .4, .1); to(p.ng.gain, .9, .1); to(p.o.frequency, (sm ? 80 : 101) * k, .1); to(p.og.gain, .30, .1); }
        else { to(p.nf.frequency, (260 + 420 * busy) * k, .1); to(p.ag.gain, 0, .1); to(p.bg.gain, .9 * busy, .1); to(p.ng.gain, .95, .1); to(p.o.frequency, (1150 + 1500 * busy + 40 * (num(T.id) % 9)) * k, .1); to(p.og.gain, .07 * (1.25 - busy), .1); } }
      to(p.lp.frequency, clamp(14000 * Math.exp(-d / 1500), 240, 12000) * (out ? 1 : .35), .15); to(p.out.gain, Math.min(.75, v * w), p.wait ? .35 : .1); p.wait = 0; if (cam && cam.right) to(p.pan.pan, clamp((dx * cam.right.x + dy * cam.right.y + dz * cam.right.z) / d, -.9, .9), .1);
    }
  }
  function loud(T, O) { if (T.dead || T.ph === 'park') return 0; const d = Math.max(15, Math.hypot(T.x - O.x, T.y - O.y, T.z - O.z)); if (!(d < 9000)) return 0; const a = typeof AC !== 'undefined' && AC[T.type], n = KN[T.kind] || (a ? a.mtow < 5000 ? 60 : a.mtow < 50000 ? 120 : a.mtow < 200000 ? 170 : 230 : 70); return n / d * Math.exp(-d / 6000); }

  // original boarding tune: slow 6/8 in D major, 8 bars over Dmaj7 – Bm7 – Gmaj7 – A6sus; note = [eighth, midi, length]. Two verses, then a rest
  const TUNE = { ch: [[50, 57, 61, 66], [47, 54, 57, 62], [43, 50, 54, 59], [45, 52, 54, 59], [50, 57, 61, 66], [54, 57, 61, 64], [43, 50, 59, 62], [45, 52, 57, 61]], me: [[[0, 78, 3], [3, 76, 1], [4, 74, 2]], [[0, 73, 2], [2, 74, 1], [3, 69, 3]], [[1, 71, 1], [2, 74, 1], [3, 78, 2], [5, 76, 1]], [[0, 76, 5]], [[0, 81, 3], [3, 78, 1], [4, 76, 2]], [[0, 78, 2], [2, 76, 1], [3, 73, 3]], [[1, 74, 1], [2, 76, 1], [3, 71, 2], [5, 73, 1]], [[0, 74, 6]]] };
  const mid = m => 440 * Math.pow(2, (m - 69) / 12);
  function melody(g, v) { const n = g.ctx.currentTime; if (!v) { M.mel = 0; M.melBar = 0; return; } if (!M.mel) M.mel = n + .6; if (M.mel < n - 1) M.mel = n + .3; if (n < M.mel - .3) return; const e = .30, at = Math.max(0, M.mel - n), b = M.melBar % 8, rep = (M.melBar / 8 | 0) % 2; for (const m of TUNE.ch[b]) g.pad(mid(m), at, e * 6, .016 * v); TUNE.ch[b].forEach((m, i) => g.note(mid(m + 12), at + e * [0, 2, 3, 5][i], 1.5, .028 * v, -.3 + i * .2)); for (const [t, m, l] of TUNE.me[b]) g.note(mid(m - (rep ? 12 : 0)), at + t * e, l * e + 1.1, .075 * v, .15); M.mel += e * 6; M.melBar++; if (M.melBar % 16 === 0) M.mel += 24; }

  // ============================================================ words: one voice at a time, warnings first, everybody else waits
  const Q = [], T = { cur: null, t: 0, voices: [], trs: [], ens: [], tr: null, en: null, vt: 0 };
  const synth = () => { try { return typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined' ? window.speechSynthesis : null; } catch (e) { return null; } };
  function voices() { const s = synth(); if (!s) return; try { const v = T.voices = s.getVoices() || [], f = l => v.filter(x => (x.lang || '').toLowerCase().replace('_', '-').startsWith(l)); T.trs = f('tr'); T.ens = [...new Set(f('en-us').concat(f('en-gb'), f('en')))]; T.tr = T.trs[0] || null; T.en = T.ens[0] || null; } catch (e) { } }
  const CALL = { v1: 'V one', rotate: 'Rotate', v2: 'V two', positive: 'Positive rate', retard: 'Retard, retard', minimums: 'Minimums', approaching: 'Approaching minimums', goaround: 'Go around, flaps', '80': 'Eighty knots', '2500': 'Twenty five hundred', '1000': 'One thousand', '500': 'Five hundred', '400': 'Four hundred', '300': 'Three hundred', '200': 'Two hundred', '100': 'One hundred', '50': 'Fifty', '40': 'Forty', '30': 'Thirty', '20': 'Twenty', '10': 'Ten' };
  const CALLA = { approaching: 'Hundred above', minimums: 'Minimum' };             // the other manufacturer says it differently
  const WARN = { shear: 'Windshear, windshear, windshear', pullup: 'Pull up! Pull up!', terrain: 'Terrain, terrain', stall: 'Stall, stall', sinkrate: 'Sink rate, sink rate', gear: 'Too low, gear', flap: 'Too low, flaps', bank: 'Bank angle, bank angle' }, WORD = ['pullup', 'shear', 'terrain', 'stall', 'sinkrate', 'gear', 'flap', 'bank'];
  // speaker: pitch, rate, kind of line (1 radio, 2 cabin loudspeaker, 3 headset beside you), wanted voice k/e (woman/man), number of the voice
  const WHO = { kule: [.98, 1.06, 1, 'e', 0], yer: [1.12, 1.08, 1, 'k', 0], yaklasma: [.86, 1.06, 1, 'e', 1], merkez: [1.02, 1.08, 1, 'k', 1], pilot: [.84, 1.04, 1, 'e', 2], kaptan: [.86, .97, 2, 'e', 1], kabin: [1.18, 1.0, 2, 'k', 0], 'Öğretmen': [1.06, .99, 3, 'k', 1], 'Rehber': [1.15, .99, 3, 'k', 0], 'Gösteri merkezi': [.92, 1.04, 1, 'e', 0] };
  const WOMAN = /female|kad[ıi]n|yelda|filiz|emel|seda|zira|samantha|susan|hazel|karen|victoria|aria|jenny|google us/i, MAN = /\bmale|erkek|\bcem\b|tolga|ahmet|kerem|david|mark|daniel|alex|fred|george|guy|ryan/i;
  const pick = (l, sex, i) => { if (!l || !l.length) return null; const m = l.filter(v => (sex === 'k' ? WOMAN : MAN).test(v.name || '')); return m.length ? m[i % m.length] : l[i % l.length]; };
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  /** a voice for any speaker; another pilot always keeps the same voice */
  function person(who, party) { const w = WHO[who]; if (w && !party) return w; if (!who) return [1, 1.04, 0, 'k', 0]; const h = hash(who); return [.74 + (h % 13) * .045, 1.0 + (h >> 4) % 5 * .035, party ? 1 : 3, (h >> 7) & 3 ? 'e' : 'k', (h >> 9) % 5]; }
  /** Queue a sentence. o: pr 3 warning (interrupts everything), 2 callout, 1 radio, 0 cabin, party: another aircraft on the frequency (quiet, only when nobody else speaks); who, lang, en (English text for devices without a Turkish voice), ttl (s) */
  function say(txt, o = {}) {
    try {
      if (!txt || !api.on || !api.voice || stopped() && !loading() || vol.ana <= .01 || (typeof document !== 'undefined' && document.hidden)) return; const party = o.party ? 1 : 0, pr = party ? .5 : o.pr === undefined ? 1 : o.pr; if (pr < 2 && fast() > 6) return;
      if (party && (Q.length || T.cur || M.t - (T.warnAt || -9) < 4)) return; const it = { txt: String(txt), pr, party, lang: o.lang || 'tr-TR', who: o.who || '', en: o.en, at: M.t, ttl: o.ttl || (pr > 1 ? 1.6 : party ? 5 : 14), again: 0 };
      if (pr >= 2) { for (let i = Q.length - 1; i >= 0; i--) if (Q[i].pr >= 2 && (Q[i].txt === it.txt || pr > Q[i].pr)) Q.splice(i, 1); if (T.cur && T.cur.pr < pr) cut(pr); }
      else { if (T.cur && T.cur.it.party && !party) cut(pr); for (let i = Q.length - 1; i >= 0; i--) if (Q[i].party) Q.splice(i, 1); const low = Q.filter(q => q.pr < 2); if (low.length > 2) { const d = low.reduce((a, b) => b.pr < a.pr ? b : a); if (d.pr > pr) return; Q.splice(Q.indexOf(d), 1); } }
      let i = 0; while (i < Q.length && Q[i].pr >= pr) i++; Q.splice(i, 0, it);
    } catch (e) { }
  }
  /** interrupt the present speaker; a controller who had only begun starts again afterwards */
  function cut(pr) { const c = T.cur; if (!c) return; const it = c.it; stopCur(); T.t = .06; if (it.pr === 1 && !it.again && pr < 3 && M.t - c.t0 < c.len * .45) { it.again = 1; it.at = M.t; it.ttl = 9; Q.unshift(it); } }
  function stopCur() { const c = T.cur; T.cur = null; if (!c) return; c.dead = true; if (A.g && c.bed) A.g.radioBed(0); if (c.halt) c.halt(); const s = synth(); if (s && c.u) try { s.cancel(); } catch (e) { } }
  function talk(dt) {
    T.vt -= dt; if (T.vt <= 0 && T.voices.length === 0) { T.vt = 2; voices(); }
    if (T.cur) { T.cur.left -= dt; if (T.cur.left <= 0) { stopCur(); T.t = .1; } return; } T.t -= dt; if (T.t > 0) return;
    let it; const k = fast(); while ((it = Q.shift())) { if (it.pr >= 2 ? M.t - it.at <= it.ttl : k <= 6 && M.t - it.at <= it.ttl / Math.max(1, k * .6)) break; it = null; } if (!it) return; if (it.pr >= 3) T.warnAt = M.t;
    const g = A.g, tr = it.lang.startsWith('tr'), w = person(it.who, it.party), s = synth(), radio = w[2] === 1 && it.pr < 2, lvl = it.pr >= 2 ? vol.uyari : (radio ? vol.telsiz : vol.kabin) * (it.party ? .5 : 1); let txt = it.txt, lang = it.lang, v = tr ? pick(T.trs, w[3], w[4]) : pick(T.ens, M.type === 'f16' ? 'k' : 'e', it.pr > 2 ? 0 : 1); const len = Math.max(.6, txt.length * .068 / w[1] + .4), t0 = M.t; if (lvl <= .01) return;
    // no Turkish voice on this device: speak the English phrase if there is one, otherwise let the radio murmur
    if (tr && !v) { if (it.en && T.en) { txt = String(it.en); lang = 'en-US'; v = pick(T.ens, w[3], w[4]); } else { if (g && radio && (T.voices.length > 0 || !s)) { const q = inCab() ? .35 : 1; g.squelch(.1, .05 * lvl * q); T.cur = { pr: it.pr, left: Math.min(5, len * .8 + .4), len, t0, it, halt: g.babble(Math.min(4.5, len * .8), 95 + w[0] * 35, lvl * q) }; return; } if (T.voices.length || !s) { if (w[2] >= 2 || !s) return; } } }
    if (!s) { if (g && it.pr >= 2) { g.shot('caution', { g: .25, rate: it.pr > 2 ? .8 : 1 + it.txt.length * .01, bus: g.uy }); T.t = .5; } return; }
    try {
      const u = new SpeechSynthesisUtterance(txt), sx = v && (WOMAN.test(v.name || '') ? 'k' : MAN.test(v.name || '') ? 'e' : ''), fix = sx && sx !== w[3] && it.pr < 2 ? (w[3] === 'e' ? .78 : 1.28) : 1; u.lang = lang; if (v) u.voice = v; u.pitch = it.pr >= 3 ? .8 : it.pr >= 2 ? .92 : clamp(w[0] * fix, .5, 1.7); u.rate = it.pr >= 3 ? 1.16 : it.pr >= 2 ? 1.12 : w[1] * (Q.length > 1 ? 1.1 : 1) * Math.min(1.35, Math.max(1, k * .5)); u.volume = clamp(Math.sqrt(vol.ana) * lvl * (it.pr >= 2 ? 1.1 : .95) * (inCab() && w[2] !== 2 ? .35 : 1), 0, 1); // flight deck voices are faint in the cabin
      const bv = (it.party ? .5 : 1) * vol.telsiz * (inCab() ? .4 : 1), c = { pr: it.pr, left: len * 1.7 + 3, len, t0, u, it, bed: radio }, end = () => { if (c.dead) return; c.dead = true; if (T.cur === c) { T.cur = null; T.t = it.pr >= 2 ? .04 : .38; } if (c.bed && A.g) A.g.squelch(.11, .06 * bv); }; u.onend = end; u.onerror = end; T.cur = c; if (c.bed && g) g.open(.06 * bv, .009 * bv); s.speak(u);
    } catch (e) { T.cur = null; }
  }

  // ============================================================ live operation
  const vol = { ana: .8, motor: 1, hava: 1, sistem: 1, kabin: 1, telsiz: 1, uyari: 1, trafik: 1 }; Object.defineProperty(vol, 'valueOf', { value() { return this.ana; } }); Object.defineProperty(vol, 'toString', { value() { return String(this.ana); } });
  const A = { ctx: null, g: null, tried: false }, api = {
    init, tick, say, on: true, voice: true, get vol() { return vol; }, set vol(v) { if (v && typeof v === 'object') { for (const q in vol) if (has(v[q]) && Number.isFinite(+v[q])) vol[q] = clamp(+v[q], 0, 1.5); } else if (Number.isFinite(+v)) vol.ana = clamp(+v, 0, 1); }, get ready() { return !!A.g; }, get ctx() { return A.ctx; },
    stats: () => ({ queue: Q.length, speaking: T.cur ? T.cur.it.txt : '', who: T.cur ? T.cur.it.who : '', loops: A.g ? Object.keys(A.g.loops) : [], shots: A.g ? A.g.shots : 0, peak: A.g ? A.g.peakShots : 0, ready: A.g ? Object.keys(A.g.buf).length : 0, state: A.ctx ? A.ctx.state : 'none', voices: T.voices.length, tr: !!T.tr }), _: { Graph, drive, passing, M, SHOT, ENG, melody, react, Q, T, fin, noiseBuf }
  };
  const resume = () => { try { const p = A.ctx.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { } };
  /** pause: everything falls silent at once, the audio clock stops too, so nothing plays on or piles up */
  function hush(b) { if (b === !!M.hush) return; M.hush = b; clearTimeout(M.hT); if (b) { Q.length = 0; stopCur(); const s = synth(); if (s) try { s.cancel(); } catch (e) { } if (A.g) { A.g.to(A.g.master.gain, 0, .02); M.hT = setTimeout(() => { try { if (M.hush && A.ctx.state === 'running') A.ctx.suspend(); } catch (e) { } }, 180); } } else if (A.ctx && !(typeof document !== 'undefined' && document.hidden)) resume(); }
  // the picture loop stands still while a flight is being loaded: no engine, no warning and no voice may hum on through that time
  const nowMs = () => typeof performance !== 'undefined' ? performance.now() : Date.now(), watch = () => { try { if (!M.hush && (stopped() || nowMs() - (M.seen || 0) > 2500)) hush(true); } catch (e) { } };
  const ONLY = { pid: 'c172', ppw: 'c172', mars: 'c172', oksur: 'c172', reed: 'c172', catir: 'f16', abyan: 'f16', tone: 'f16', pompa: 'a20n' };
  function init() {
    try {
      if (A.ctx) { if (!M.hush && A.ctx.state !== 'running' && A.ctx.state !== 'closed' && !(typeof document !== 'undefined' && document.hidden)) resume(); return; } if (A.tried) return; A.tried = true;
      const C = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); voices(); const s = synth(); if (s) { try { s.onvoiceschanged = voices; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); } catch (e) { } }
      if (!C) return; A.ctx = new C({ latencyHint: 'interactive' }); if (A.ctx.state === 'suspended') resume();
      // prepare the one-shot sounds in pieces of a few milliseconds so that none of them causes a hitch later
      const names = Object.keys(SHOT), warm = () => { if (!A.g) return; try { let i = typeof WX !== 'undefined' && WX.th > 0 ? names.findIndex(n => n === 'thunder' || n === 'crack') : -1; if (i < 0) i = names.findIndex(n => !ONLY[n] || ONLY[n] === M.type); if (i < 0) { setTimeout(warm, 3000); return; } if (typeof document === 'undefined' || !document.hidden) { if (A.g.prep(names[i], 5)) names.splice(i, 1); } } catch (e) { names.shift(); } setTimeout(warm, 45); };
      // the noise loops first, also in small pieces: the first touch of the player must not freeze the picture
      setInterval(watch, 250); const noise = {}, jobs = Object.keys(NOISE).map(q => [q, noiseBuf(low(A.ctx), q, NOISE[q])]), build = () => { try { const t = performance.now(); while (jobs.length && performance.now() - t < 7) { const r = jobs[0][1].next(); if (r.done) noise[jobs.shift()[0]] = r.value; } if (jobs.length) { setTimeout(build, 4); return; } A.g = Graph(A.ctx, noise); if (M.hush) A.ctx.suspend(); setTimeout(warm, 500); } catch (e) { A.g = null; } }; build();
      document.addEventListener('visibilitychange', () => { try { if (document.hidden) { A.ctx.suspend(); Q.length = 0; stopCur(); } else if (!M.hush) resume(); } catch (e) { } });
    } catch (e) { A.g = null; }
  }
  const R = { x: 1, y: 0, z: 0 }, cam = { org: null, right: R };
  function tick(dt) {
    dt = clamp(num(dt), 0, .2); M.t += dt; try {
      const s = typeof S !== 'undefined' ? S : null, paused = stopped(), vis = typeof document === 'undefined' || !document.hidden; if (!s) return; M.seen = nowMs(); hush(paused); if (paused) return; const rp = replayOn(); if (rp !== !!M.rp) { M.rp = rp; Q.length = 0; stopCur(); Object.assign(M, { first: true, td: s.td, verd: 0, belts: null, ap: null, nz: undefined, rG: null }); } if (s.type !== M.type) { M.type = s.type; M.first = true; }
      const view = viewNow(), menu = view === 'menu'; if (!api.on || !api.voice || menu) { if (T.cur || Q.length) { Q.length = 0; stopCur(); } } else if (vis) talk(dt);
      if (!menu) warnVoice(s, dt); if (!A.g || !vis) return; const V0 = typeof V !== 'undefined' ? V : null; if (V0 && V0.cam && V0.cam.matrixWorld) { const m = V0.cam.matrixWorld.elements; R.x = m[0]; R.y = m[1]; R.z = m[2]; cam.org = V0.org; }
      A.g.to(A.g.master.gain, api.on ? Math.pow(clamp(vol.ana, 0, 1), 1.6) * 1.15 : 0, .06); A.g.to(A.g.duck.gain, (T.cur ? (T.cur.it.party ? .75 : .40) : 1) * (view === 'kokpit' || CABV[view] ? (1 - .22 * M.calm) * (s.type === 'at76' ? .76 : 1) : 1), T.cur ? .10 : .45); if (rp) { if (M.rG === false && s.gnd && s.td && Math.hypot(num(s.x) - M.rX, num(s.z) - M.rZ) < 60) touchdown(A.g, s, view), M.verd = 0; M.rG = !!s.gnd; M.rX = num(s.x); M.rZ = num(s.z); } react(A.g, s, dt, view, false); drive(A.g, s, dt, view, cam, false); passing(A.g, s, dt, view, cam, false);
    } catch (e) { if (!M.err) { M.err = 1; console.warn('SND', e); } }
  }
  /** continuous warnings, chimes, people */
  function react(g, S, dt, view, paused) {
    const w = S.warn || {}, ty = S.type, air = S.ac && S.ac.uretici === 'Airbus', cab = !!CABV[view], in_ = view === 'kokpit' ? 1 : cab ? 0 : view === 'menu' ? 0 : .35, on = !paused && !S.crash, U = g.uy, F = flt(), few = F && F.nPax !== undefined && F.nPax <= 24, full = !(F && F.yuk) && ty !== 'c172' && ty !== 'f16' && !(F && F.nPax === 0), sp = !!T.cur && T.cur.pr >= 2;
    const st = on && w.stall ? in_ : 0, sh = ty !== 'c172' && ty !== 'f16' && !air, cr = air || ty === 'at76'; g.loop('cricket', cr ? st * (sp ? .10 : .26) : 0, { bus: U }); g.loop('shaker', sh ? st * .75 : 0, { bus: U }); g.loop('reed', ty === 'c172' ? (on && num(S.stall) > .02 && !S.gnd || st ? .22 * in_ * clamp(.4 + num(S.stall) * 2, .4, 1) : 0) : 0, { bus: U, rate: .94 + .14 * clamp(num(S.stall) * 2, 0, 1), tc: .06 }); g.loop('tone', ty === 'f16' ? st * .20 : 0, { bus: U });
    const ov = on && w.overspeed && ty !== 'c172' && ty !== 'f16' ? .40 * in_ : 0; g.loop('crc', cr ? ov : 0, { bus: U }); g.loop('clacker', cr ? 0 : ov, { bus: U }); let fire = 0; for (let i = 0; i < 4; i++) if (w['fire' + i]) fire = 1; M.fireT = fire ? (M.fireT || 0) + dt : 0; g.loop('fire', on && fire && !M.silence ? (M.fireT < 9 ? .40 : .14) * in_ : 0, { bus: U, tc: .1 }); g.loop('horn', on && (w.config || w.cabin) && ty !== 'c172' ? .32 * in_ : 0, { bus: U }); g.loop('whoop', on && w.pullup && !sp && ty !== 'c172' ? .30 * in_ : 0, { bus: U, tc: .01 });
    if (S.belts !== M.belts) { if (M.belts !== null) { if (M.t - (M.chimeT || -9) > .5) chime(g, view); if (S.belts && cab && full) g.shot('kemer', { g: few ? .10 : .26, bus: g.hall, at: .7 }); } M.belts = S.belts; }
    const ap = S.ap ? S.ap.on : 0; if (ap !== M.ap) { if (M.ap && !ap && !S.crash) apOff(g, S, in_); M.ap = ap; }
    if (S.td !== M.td) { M.td = S.td; if (S.td) touchdown(g, S, view); }
    if (M.verd && S.td) { M.tdT += dt; if (M.tdT > 6 || (M.tdT > 3 && num(S.gs) < 80)) { M.verd = 0; if (!S.crash && full) { const v = cab ? .5 : view === 'kokpit' ? .26 : 0; if (v) g.shot(few ? 'alkis4' : 'alkis', { g: v, bus: g.hall, lp: view === 'kokpit' ? 700 : 5200 }); } } }
    // the cabin is alive: a gasp when the aircraft drops, clattering cups, a baby once in a while
    if (cab && full && on && !S.gnd) { const j = Math.abs(num(S.nz, 1) - (M.nz === undefined ? 1 : M.nz)); M.nz = (M.nz === undefined ? 1 : M.nz) + (num(S.nz, 1) - (M.nz === undefined ? 1 : M.nz)) * Math.min(1, dt * 1.5); if (j > .28 && M.t - (M.cupT || -9) > 1.6) { M.cupT = M.t; g.shot('rattle', { g: clamp(j * .6, .1, .4), bus: g.hall, rate: .9 + Math.random() * .4, pan: Math.random() - .5 }); } if (j > .55 && M.t - M.ohT > 28) { M.ohT = M.t; g.shot('ohh', { g: few ? .12 : .34, bus: g.hall, at: .12 }); } if (F && F !== M.bebF && F.ph === 'tırmanış' && !few) { if (!M.bebT) M.bebT = M.t + 18 + Math.random() * 60; else if (M.t > M.bebT) { M.bebF = F; M.bebT = 0; if (Math.random() < .5) g.shot('bebek', { g: .16, bus: g.hall, lp: 2600, pan: .5 }); } } }
  }
  function apOff(g, S, v) { if (M.t - (M.apT || -9) < 1.2 || M.type === 'c172') return; M.apT = M.t; g.shot('apoff', { g: .30 * Math.max(.2, v), bus: g.uy }); }
  function chime(g, view, k = 'chime') { M.chimeT = M.t; if (M.type === 'c172' || M.type === 'f16') return; g.shot(k, { g: CABV[view] ? .42 : view === 'kokpit' ? .15 : 0, bus: g.sig }); }
  /** wheels touch: a deep blow through the structure, a screech for every wheel group, rattling lockers; people react when it was hard */
  function touchdown(g, S, view) {
    const v = Math.abs(num(S.td.vs)), k = clamp(v / 420, .18, 1.5), cab = CABV[view], ins = view === 'kokpit' || cab, big = clamp(((S.ac && S.ac.len) || 40) / 45, .3, 1.5), wet = wx('wet', 0) || wx('rain', 0) > .1 ? .35 : 1, soft = S.surfK === 'grass' || S.surfK === 'su' ? 0 : 1, n = big > 1.2 ? 4 : big > .6 ? 2 : 1; M.tdT = 0; M.verd = v < 300 && num(S.td.nz, 1) < 1.55 && !(S.td.bounces > 1) ? 1 : 0;
    g.shot('touch', { g: ins ? .55 + .95 * k : .35 * k, bus: ins ? g.aH : g.aE, rate: (1.12 - .16 * Math.min(1, k)) * (1.25 - .25 * Math.min(1.2, big)) }); if (ins && k > .35 && M.type !== 'f16') g.shot('rattle', { g: .30 * k, bus: g.aH, at: .03 });
    for (let i = 0; i < n; i++) g.shot('chirp', { g: soft * wet * (ins ? .15 + .10 * k : .5) * (i ? .8 : 1), bus: ins ? g.aH : g.aE, lp: ins ? 1500 : 0, at: i * (.05 + Math.random() * .05), rate: (1.15 - .2 * big) * (.92 + Math.random() * .16), pan: i & 1 ? .3 : -.3 }); if (cab && v > 480 && M.type !== 'c172') g.shot('ohh', { g: .42, bus: g.hall, at: .15 });
  }
  let wt = 0, wk = ''; function warnVoice(S, dt) {
    wt -= dt; const w = S.warn || {}, ty = S.type; if (S.crash || ty === 'c172') return; const air = S.ac && S.ac.uretici === 'Airbus', f16 = ty === 'f16'; let k = ''; for (const n of WORD) if (w[n] && (n !== 'stall' || air) && !(f16 && (n === 'flap' || n === 'bank' || n === 'shear'))) { k = n; break; }
    if (k && (k !== wk || wt <= 0)) { if (k === 'shear' && k !== wk && A.g && vis_()) A.g.shot('siren', { g: .26, bus: A.g.uy }); say(f16 && k === 'terrain' ? 'Altitude, altitude' : f16 && k === 'sinkrate' ? 'Altitude' : WARN[k], { pr: 3, lang: 'en-US', ttl: 1 }); wt = k === 'pullup' ? 2.4 : k === 'shear' ? 5 : k === 'gear' || k === 'flap' || k === 'bank' ? 5 : 3.4; } wk = k;
    // collision avoidance: the order is repeated until the aircraft follows it
    const tc = typeof TRAFIK !== 'undefined' && TRAFIK.tcas; if (M.ra && tc && tc.lvl === 2 && (M.raT -= dt) < 0) { M.raT = 5.5; const b = tc.vs, v = num(S.vs); if (b && (v < b[0] - 200 || v > b[1] + 200)) say(M.ra > 0 ? 'Climb! Climb now!' : 'Descend! Descend now!', { pr: 3, lang: 'en-US', ttl: 1.5 }); }
  }
  const vis_ = () => api.on && !stopped() && !CABV[viewNow()];

  // events
  const live = f => d => { try { if (A.g && api.on && !stopped()) f(A.g, d, viewNow()); } catch (e) { } };
  if (typeof BUS !== 'undefined') {
    BUS.on('call', d => { const k = String(d && d.k !== undefined ? d.k : d); if (k === 'apoff') { live(g => apOff(g, S, 1))(); return; } const ty = typeof S !== 'undefined' && S ? S.type : ''; if (ty === 'c172' || ty === 'f16' && k !== 'rotate') return; const t = S && S.ac && S.ac.uretici === 'Airbus' && CALLA[k] || CALL[k]; if (t) say(t, { pr: 2, lang: 'en-US' }); });
    BUS.on('tcas', d => { if (!d) return; const o = { pr: 3, lang: 'en-US', ttl: 3 }; M.ra = d.k === 'ra' ? d.dir || 1 : 0; M.raT = 5.5; if (d.k === 'ta') say('Traffic, traffic', o); else if (d.k === 'ra') say(d.dir < 0 ? 'Descend, descend' : 'Climb, climb', o); else if (d.k === 'clear' && M.tcOn) say('Clear of conflict', { pr: 2, lang: 'en-US', ttl: 4 }); M.tcOn = d.k === 'ra' ? 1 : d.k === 'clear' ? 0 : M.tcOn; });
    BUS.on('radio', d => { if (!d || !d.txt) return; if (fast() > 6) return; const c = d.who === 'kabin' || d.who === 'kaptan'; if (c) live((g, _, v) => { if (M.t - (M.chimeT || -9) > 1.5) chime(g, v, 'hilo'); })(); say(d.say || d.txt, { who: d.who, en: d.en, pr: c ? 0 : 1, party: d.baska }); });
    BUS.on('chime', live((g, d, v) => { if (M.t - (M.chimeT || -9) > .4) chime(g, v); }));
    BUS.on('gear', live((g, d, v) => g.shot('lever', { g: v === 'kokpit' ? .5 : 0 }))); BUS.on('flap', live((g, d, v) => g.shot('lever', { g: v === 'kokpit' ? .35 : 0, rate: 1.3 })));
    BUS.on('warn', live((g, d, v) => { if (d && d.on && /^(eng|fuel|hyd)/.test(d.k) && M.type !== 'c172') g.shot('caution', { g: v === 'kokpit' ? .36 : CABV[v] ? 0 : .10, bus: g.uy }); }));
    BUS.on('sys', live((g, d, v) => { if (!d) return; const c = CABV[v]; if (d.k === 'maske') { g.shot('maske', { g: c ? .7 : v === 'kokpit' ? .4 : 0, bus: g.hall }); if (c) g.shot('ohh', { g: .4, bus: g.hall, at: .35 }); } else if (d.k === 'dugme' && v === 'kokpit') g.shot('tick', { g: .30, rate: .8 }); else if (d.k === 'mars' && v === 'kokpit') g.shot('lever', { g: .22, rate: 1.5 }); }));
    BUS.on('ikram', live((g, d, v) => { if (CABV[v]) g.shot('troli', { g: .22, bus: g.hall, at: .5, pan: -.2 }); }));
    BUS.on('ses', live((g, d, v) => { if (v === 'kokpit' || CABV[v]) g.shot('thump', { g: .22, bus: g.aH, rate: 1.2 }); else if (v === 'takip' || v === 'yorunge' || v === 'kuyruk' || v === 'teker') g.shot('boom', { g: .55, bus: g.world, lp: 2600 }); }));
    BUS.on('lightning', live((g, d, v) => { const m = Math.max(0, num(d && d.d, 3000)), at = Math.min(14, m / 340), out = v !== 'kokpit' && !CABV[v], t = vol.hava; if (v === 'menu' || !g.hazir('thunder') || !g.hazir('crack')) return;          /* still being made: a silent flash rather than a standstill */ g.shot('thunder', { g: clamp(1.1 - m / 14000, .10, 1) * (out ? .9 : .6) * t, at, lp: clamp(3800 - m * .28, 220, 3800) * (out ? 1 : .5), bus: g.duck, rate: .85 + Math.random() * .25 }); if (m < 2600) g.shot('crack', { g: (1 - m / 2600) * (out ? .8 : .4) * t, at: Math.max(0, at - .05), lp: clamp(9000 - m * 2.6, 1500, 9000) * (out ? 1 : .4), bus: g.duck, rate: .9 + Math.random() * .3 }); }));
    BUS.on('event', live((g, d) => { const k = d && d.k; if (k === 'kus') for (let i = 0; i < 3; i++) g.shot('thump', { g: .8, at: i * .13, rate: 1.4, bus: g.world }); if (k === 'kus' || k === 'motor') { g.shot('bang', { g: .8, at: .5, bus: g.world }); g.shot('bang', { g: .6, at: .95, bus: g.world, rate: 1.1 }); } if (k === 'hasta') chime(g, viewNow(), 'hilo'); }));
    BUS.on('crash', live(g => { Q.length = 0; stopCur(); g.shot('crash', { g: 1, bus: g.master }); })); BUS.on('newflight', () => { Q.length = 0; stopCur(); Object.assign(M, { first: true, td: null, verd: 0, belts: null, ap: null, mel: 0, calm: 0, ra: 0, tcOn: 0, bebT: 0, cone: 1, nz: undefined, ohT: -99, run: [] }); });
  }
  return api;
})();
