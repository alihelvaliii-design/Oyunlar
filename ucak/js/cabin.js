// İlay Airlines — passenger cabin: shell with real window openings, seats, passengers, cabin crew. Body coordinates (nose −z).
// Everything is lit by its own small shader (ceiling LEDs, daylight through the windows, true sun patches traced through
// the window openings, reading lights), so scene lights are not needed. Passengers are GPU-posed: one data texture row each.
'use strict';
const CABIN = (() => {
  // ------------------------------------------------------------ cabin layouts (metres; heights above the cabin floor)
  // R: inner radius, fl: floor height in body axes, zw: z of the row beside the passenger-window camera, seats: x of seat centres
  const LAY = {
    b738: { R: 1.77, fl: -.70, rows: 31, r0: 1, z0: -12.2, pitch: .765, wp: .508, wa: .125, wb: .18, x: [-1.46, -.995, -.53, .53, .995, 1.46], L: 'ABCDEF', aisles: [0], ceil: 2.2, winRow: 23, aisRow: 15 },
    a20n: { R: 1.86, fl: -.72, rows: 30, r0: 1, z0: -11.2, pitch: .775, wp: .533, wa: .125, wb: .175, x: [-1.54, -1.06, -.58, .58, 1.06, 1.54], L: 'ABCDEF', aisles: [0], ceil: 2.22, winRow: 21, aisRow: 13 },
    b77w: { R: 2.96, fl: -.78, rows: 17, r0: 24, z0: -3.9, pitch: .80, wp: .533, wa: .14, wb: .195, x: [-2.63, -2.18, -1.73, -.675, -.225, .225, .675, 1.73, 2.18, 2.63], L: 'ABCDEFGHJK', aisles: [-1.2, 1.2], ceil: 2.42, winRow: 37, aisRow: 37 },
    a359: { R: 2.85, fl: -.74, rows: 17, r0: 22, z0: -4.4, pitch: .80, wp: .635, wa: .145, wb: .215, x: [-2.5, -2.02, -1.54, -.48, 0, .48, 1.54, 2.02, 2.5], L: 'ABCDEGHJK', aisles: [-1.01, 1.01], ceil: 2.45, winRow: 36, aisRow: 35 }
  };
  const has = v => typeof v !== 'undefined' && v;
  const lin = h => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
  const NAVY = lin('#1b3f63'), NAVYD = lin('#0d2b45'), MOON = lin('#ffe3a0'), CORAL = lin('#ff6b4a'), WHITE = lin('#eceef0'), CREAM = lin('#dfe3e6'), GREY = lin('#aeb6bd'), DARK = lin('#22282e'), STEEL = lin('#b9c0c6'), BLACK = lin('#0a0c0f');

  // ------------------------------------------------------------ geometry builder (indexed triangles with colour, emission and pose data)
  class Geo {
    constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.e = []; this.b = []; this.x = []; this.i = []; this.col = WHITE; this.em = 0; this.lb = [0, 0, 0, 8]; this.ax = 0; }
    set(o) { Object.assign(this, o); return this; }
    get len() { return this.p.length / 3; }
    v(x, y, z, a = 0, b = 1, c = 0, u = -1, v = -1) { this.p.push(x, y, z); this.n.push(a, b, c); this.u.push(u, v); this.c.push(...this.col); this.e.push(this.em); this.b.push(...this.lb); this.x.push(this.ax); return this.len - 1; }
    quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    /** flat quad from 4 corners (counter-clockwise from bottom left as seen from the front), optional atlas region [u0,v0,u1,v1] */
    face(P, N, r) { const uv = r ? [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]] : null, k = P.map((q, j) => this.v(q[0], q[1], q[2], N[0], N[1], N[2], uv ? uv[j][0] : -1, uv ? uv[j][1] : -1)); this.quad(...k); return this; }
    box(cx, cy, cz, sx, sy, sz, skip = '') {
      const x = sx / 2, y = sy / 2, z = sz / 2, f = (k, a, b, c, d, n) => { if (!skip.includes(k)) this.face([a, b, c, d].map(q => [cx + q[0] * x, cy + q[1] * y, cz + q[2] * z]), n); };
      f('F', [1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1], [0, 0, -1]); f('B', [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [0, 0, 1]);
      f('L', [-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, 0, 0]); f('R', [1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1], [1, 0, 0]);
      f('T', [-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1], [0, 1, 0]); f('D', [-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, -1, 0]); return this;
    }
    /** box with rounded edges (108 triangles); f(p) may bend it afterwards */
    rbox(cx, cy, cz, sx, sy, sz, r, f, skip = '') {
      const s0 = this.len, H = [sx / 2, sy / 2, sz / 2], A = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
      for (const [a, b, w] of A) for (const sg of [-1, 1]) {
        if (skip.includes(['LR', 'DT', 'FB'][w][sg > 0 ? 1 : 0])) continue;
        const base = this.len;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          const q = [0, 0, 0]; q[a] = [-H[a], -H[a] + r, H[a] - r, H[a]][i]; q[b] = [-H[b], -H[b] + r, H[b] - r, H[b]][j]; q[w] = sg * H[w];
          const c = q.map((v, k) => clamp(v, -H[k] + r, H[k] - r)), d = q.map((v, k) => v - c[k]), l = Math.hypot(...d) || 1, o = [cx + c[0] + d[0] / l * r, cy + c[1] + d[1] / l * r, cz + c[2] + d[2] / l * r];
          this.v(...o, d[0] / l, d[1] / l, d[2] / l);
        }
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const k = base + i * 4 + j; this.quad(k, k + 4, k + 5, k + 1); }
      }
      if (f) this.bend(s0, f); return this;
    }
    bend(s0, f) { for (let k = s0; k < this.len; k++) { const o = f(this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]); this.p[k * 3] = o[0]; this.p[k * 3 + 1] = o[1]; this.p[k * 3 + 2] = o[2]; } return this; }
    /** extrude an outline [[x,y]…] along z; smooth normals, flipped so that they point toward (tx,ty) */
    sweep(pts, z0, z1, tx, ty, smooth = true) {
      const N = pts.length, sn = []; for (let i = 0; i < N - 1; i++) { let nx = pts[i + 1][1] - pts[i][1], ny = pts[i][0] - pts[i + 1][0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx * (tx - pts[i][0]) + ny * (ty - pts[i][1]) < 0) { nx = -nx; ny = -ny; } sn.push([nx, ny]); }
      if (smooth) { const k = []; for (let i = 0; i < N; i++) { const a = sn[Math.max(0, i - 1)], b = sn[Math.min(N - 2, i)], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; k.push([this.v(pts[i][0], pts[i][1], z0, x / l, y / l, 0), this.v(pts[i][0], pts[i][1], z1, x / l, y / l, 0)]); } for (let i = 0; i < N - 1; i++) this.quad(k[i][0], k[i + 1][0], k[i + 1][1], k[i][1]); }
      else for (let i = 0; i < N - 1; i++) this.face([[...pts[i], z0], [...pts[i + 1], z0], [...pts[i + 1], z1], [...pts[i], z1]], [...sn[i], 0]);
      return this;
    }
    /** closed tube from rings {x,y,z,rx,rz,lb?}; normals are recomputed */
    tube(rings, seg = 10, cap = true, pw = 1) {
      const s0 = this.len, i0 = this.i.length;
      for (const r of rings) { if (r.lb) this.lb = r.lb; if (r.col) this.col = r.col; for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = pw === 1 ? 1 : Math.pow(Math.pow(Math.abs(c), 2 * pw) + Math.pow(Math.abs(s), 2 * pw), -.5 / pw); this.v(r.x + c * r.rx * f, r.y, r.z + s * r.rz * f); } }
      for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < seg; k++) { const a = s0 + j * seg + k, b = s0 + j * seg + (k + 1) % seg; this.quad(a, b, b + seg, a + seg); }
      if (cap) for (const j of [0, rings.length - 1]) { const r = rings[j]; if (r.rx < .004) continue; if (r.lb) this.lb = r.lb; const m = this.v(r.x, r.y, r.z); for (let k = 0; k < seg; k++) { const a = s0 + j * seg + k, b = s0 + j * seg + (k + 1) % seg; if (j) this.i.push(a, b, m); else this.i.push(b, a, m); } }
      return this.smooth(s0, i0);
    }
    /** ellipsoid */
    ell(cx, cy, cz, rx, ry, rz, sa = 8, sb = 6, f) {
      const s0 = this.len, i0 = this.i.length;
      for (let j = 0; j <= sb; j++) for (let k = 0; k < sa; k++) { const t = j / sb * Math.PI, a = k / sa * Math.PI * 2; let q = [Math.sin(t) * Math.sin(a), Math.cos(t), -Math.sin(t) * Math.cos(a)]; q = f ? f(q) : [q[0] * rx, q[1] * ry, q[2] * rz]; this.v(cx + q[0], cy + q[1], cz + q[2]); }
      for (let j = 0; j < sb; j++) for (let k = 0; k < sa; k++) { const a = s0 + j * sa + k, b = s0 + j * sa + (k + 1) % sa; if (j) this.i.push(a, b, b + sa); if (j < sb - 1) this.i.push(a, b + sa, a + sa); }
      return this.smooth(s0, i0);
    }
    /** area-weighted normals of everything after s0/i0, welded by position, pointing outward */
    smooth(s0, i0, out = 1) {
      const acc = new Map(), P = this.p, key = k => Math.round(P[k * 3] * 1e4) + '_' + Math.round(P[k * 3 + 1] * 1e4) + '_' + Math.round(P[k * 3 + 2] * 1e4), c = [0, 0, 0], m = this.len - s0;
      for (let k = s0; k < this.len; k++) for (let j = 0; j < 3; j++) c[j] += P[k * 3 + j] / m;
      for (let t = i0; t < this.i.length; t += 3) { const [a, b, d] = [this.i[t] * 3, this.i[t + 1] * 3, this.i[t + 2] * 3], u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], w = [P[d] - P[a], P[d + 1] - P[a + 1], P[d + 2] - P[a + 2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const q of [this.i[t], this.i[t + 1], this.i[t + 2]]) { const k = key(q), o = acc.get(k) || [0, 0, 0]; o[0] += n[0]; o[1] += n[1]; o[2] += n[2]; acc.set(k, o); } }
      let sg = 0; for (let k = s0; k < this.len; k++) { const o = acc.get(key(k)); if (o) sg += o[0] * (P[k * 3] - c[0]) + o[1] * (P[k * 3 + 1] - c[1]) + o[2] * (P[k * 3 + 2] - c[2]); } sg = (sg < 0 ? -1 : 1) * out;
      for (let k = s0; k < this.len; k++) { const o = acc.get(key(k)) || [0, 1, 0], l = (Math.hypot(...o) || 1) * sg; this.n[k * 3] = o[0] / l; this.n[k * 3 + 1] = o[1] / l; this.n[k * 3 + 2] = o[2] / l; } return this;
    }
    cyl(cx, cy, cz, r0, r1, h, seg = 8) { return this.tube([{ x: cx, y: cy, z: cz, rx: r0, rz: r0 }, { x: cx, y: cy + h, z: cz, rx: r1, rz: r1 }], seg); }
    build(pose) {
      const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
      f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); if (pose) { f('aB', this.b, 4); f('aX', this.x, 1); } else f('aE', this.e, 1);
      g.setIndex(this.len > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); return g;
    }
    /** instanced copy: extra = {name: [itemSize, maxCount]} */
    inst(pose, extra) { const g = this.build(pose), o = new THREE.InstancedBufferGeometry(); o.setIndex(g.index); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); for (const k in extra) { const a = new THREE.InstancedBufferAttribute(new Float32Array(extra[k][0] * extra[k][1]), extra[k][0]); a.setUsage(THREE.DynamicDrawUsage); o.setAttribute(k, a); } o.instanceCount = 0; return o; }
  }

  // ------------------------------------------------------------ picture atlas (canvas) shared by all furniture
  function crescent(x, cx, cy, r, fill, rot = -.5) { x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = fill; x.beginPath(); x.arc(0, 0, r, .62, Math.PI * 2 - .62); x.arc(r * .42, 0, r * .72, Math.PI * 2 - .92, .92, true); x.closePath(); x.fill(); x.restore(); }
  const FONT = '"Saira","Helvetica Neue",Arial,sans-serif';
  function makeAtlas(L) {
    const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), R = {}; let px = 0, py = 0, rowH = 0; const r = rng(7);
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const add = (n, w, h, f) => { if (px + w > W) { px = 0; py += rowH + 4; rowH = 0; } x.save(); x.beginPath(); x.rect(px, py, w, h); x.clip(); x.translate(px, py); f(x, w, h); x.restore(); R[n] = [(px + 1.5) / W, 1 - (py + h - 1.5) / H, (px + w - 1.5) / W, 1 - (py + 1.5) / H]; px += w + 4; rowH = Math.max(rowH, h); };
    const noise = (w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = r() < .5 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${a})`; x.fillRect(r() * w, r() * h, 1 + r() * 3, 1); } };
    add('art', 560, 640, (x, w, h) => {                                  // bulkhead panel: moon over waves of the coast
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d2742'); g.addColorStop(.6, '#184569'); g.addColorStop(1, '#23597f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(255,240,200,${.15 + r() * .5})`; x.beginPath(); x.arc(r() * w, r() * h * .6, .6 + r() * 1.6, 0, 7); x.fill(); }
      crescent(x, w * .52, h * .27, 92, '#ffe9a8');
      for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(0, h); for (let q = 0; q <= w; q += 8) x.lineTo(q, h * (.66 + k * .07) + Math.sin(q * .011 + k * 1.7) * 20 + Math.sin(q * .027 + k) * 7); x.lineTo(w, h); x.fillStyle = `rgba(${10 + k * 4},${46 - k * 5},${78 - k * 8},.55)`; x.fill(); }
      x.strokeStyle = '#ff6b4a'; x.lineWidth = 5; x.beginPath(); for (let q = 0; q <= w; q += 8) x.lineTo(q, h * .64 + Math.sin(q * .011) * 20); x.stroke();
      x.fillStyle = '#ffe9a8'; x.font = '600 46px ' + FONT; x.textAlign = 'center'; x.fillText('İlay Airlines', w / 2, h * .52); noise(w, h, 5000, .025);
    });
    add('galley', 512, 640, (x, w, h) => {                               // galley wall: ovens, containers, trolley stowage
      x.fillStyle = '#9aa3aa'; x.fillRect(0, 0, w, h); const cell = (a, b, c, d, f) => { x.fillStyle = '#4a535b'; x.fillRect(a, b, c, d); x.fillStyle = f || '#c3cacf'; x.fillRect(a + 3, b + 3, c - 6, d - 6); const g = x.createLinearGradient(a, b, a + c, b + d); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(a + 3, b + 3, c - 6, d - 6); };
      for (let i = 0; i < 4; i++) { cell(8 + i * 125, 8, 120, 100); x.fillStyle = '#d1482c'; x.fillRect(58 + i * 125, 88, 20, 10); x.fillStyle = '#39434b'; x.font = '600 15px ' + FONT; x.fillText('İA ' + (110 + i), 18 + i * 125, 30); }
      for (let i = 0; i < 2; i++) { cell(8 + i * 125, 114, 120, 130, '#7d868d'); x.fillStyle = '#12171b'; x.fillRect(20 + i * 125, 150, 96, 80); x.fillStyle = '#ffb35c'; x.fillRect(24 + i * 125, 124, 40, 14); x.fillStyle = '#0d1114'; x.font = '700 13px monospace'; x.fillText(i ? '180°' : '165°', 27 + i * 125, 136); }
      for (let i = 0; i < 2; i++) { cell(258 + i * 125, 114, 120, 130, '#aab2b8'); x.fillStyle = '#1b2126'; x.fillRect(285 + i * 125, 140, 66, 26); x.fillStyle = '#2b1a10'; x.beginPath(); x.moveTo(290 + i * 125, 180); x.lineTo(346 + i * 125, 180); x.lineTo(338 + i * 125, 234); x.lineTo(298 + i * 125, 234); x.fill(); x.fillStyle = '#ff5a3c'; x.beginPath(); x.arc(300 + i * 125, 153, 4, 0, 7); x.fill(); x.fillStyle = '#58e08a'; x.beginPath(); x.arc(316 + i * 125, 153, 4, 0, 7); x.fill(); }
      x.fillStyle = '#dfe4e7'; x.fillRect(0, 250, w, 14); x.fillStyle = '#6b747b'; x.fillRect(0, 264, w, 76); x.fillStyle = '#e9edef'; x.fillRect(180, 276, 150, 52);
      for (let i = 0; i < 4; i++) { cell(8 + i * 125, 346, 120, 280, '#b4bcc2'); x.fillStyle = '#0d2b45'; x.fillRect(24 + i * 125, 420, 88, 150); crescent(x, 68 + i * 125, 494, 26, '#ffe9a8'); x.fillStyle = '#d1482c'; x.fillRect(54 + i * 125, 360, 28, 14); x.fillStyle = '#59636a'; x.fillRect(30 + i * 125, 388, 76, 8); }
    });
    add('door', 256, 640, (x, w, h) => { x.fillStyle = '#d5d9dc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7f8990'; x.lineWidth = 6; x.strokeRect(10, 8, w - 20, h); x.fillStyle = '#c3c9cd'; x.fillRect(40, 360, w - 80, 220); x.strokeStyle = '#98a1a8'; x.lineWidth = 2; x.strokeRect(40, 360, w - 80, 220); for (let i = 0; i < 9; i++) { x.fillStyle = '#8b949b'; x.fillRect(56, 380 + i * 21, w - 112, 7); } x.fillStyle = '#30383f'; x.beginPath(); x.arc(w / 2, 160, 7, 0, 7); x.fill(); x.fillStyle = '#525c64'; x.fillRect(196, 290, 30, 44); x.fillStyle = '#58e08a'; x.fillRect(204, 298, 6, 6); x.fillStyle = '#0d2b45'; x.font = '600 21px ' + FONT; x.textAlign = 'center'; x.fillText('YALNIZCA MÜRETTEBAT', w / 2, 224); x.font = '500 16px ' + FONT; x.fillText('CREW ONLY', w / 2, 246); });
    add('cushion', 256, 320, (x, w, h) => {                              // woven night-blue fabric with coral stitching
      x.fillStyle = '#1c4166'; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 4) for (let i = 0; i < w; i += 4) { x.fillStyle = (i + j) / 4 % 2 ? 'rgba(255,255,255,.055)' : 'rgba(0,0,0,.09)'; x.fillRect(i, j, 4, 4); }
      for (const k of [.2, .8]) { const g = x.createLinearGradient(w * k - 16, 0, w * k + 16, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(w * k - 16, 0, 32, h); x.strokeStyle = '#ff7252'; x.lineWidth = 3; x.setLineDash([9, 5]); x.beginPath(); x.moveTo(w * k, 0); x.lineTo(w * k, h); x.stroke(); x.setLineDash([]); }
      for (let j = 1; j < 5; j++) { const g = x.createLinearGradient(0, h * j / 5 - 8, 0, h * j / 5 + 8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(255,255,255,.05)'); x.fillStyle = g; x.fillRect(w * .22, h * j / 5 - 8, w * .56, 16); }
    });
    add('cover', 256, 112, (x, w, h) => { x.fillStyle = '#ffe6a6'; x.fillRect(0, 0, w, h); noise(w, h, 2600, .035); crescent(x, w / 2, h / 2 - 4, 30, '#16395a'); x.strokeStyle = '#ff6b4a'; x.lineWidth = 3; x.setLineDash([7, 4]); x.beginPath(); x.moveTo(0, h - 9); x.lineTo(w, h - 9); x.stroke(); });
    add('tray', 256, 150, (x, w, h) => { x.fillStyle = '#c9ced2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8f989f'; x.lineWidth = 4; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#d8dcdf'; x.fillRect(12, 12, w - 24, h - 24); x.fillStyle = '#6c767e'; x.fillRect(w / 2 - 14, 2, 28, 13); x.fillStyle = '#5b6770'; x.font = '500 13px ' + FONT; x.textAlign = 'center'; x.fillText('Otururken kemerinizi bağlı tutun', w / 2, h - 34); x.fillText('Fasten seat belt while seated', w / 2, h - 19); });
    add('mag', 96, 128, (x, w, h) => { x.fillStyle = '#ff6b4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe9a8'; x.font = '700 26px ' + FONT; x.fillText('Ay', 8, 28); x.fillStyle = '#0d2b45'; x.fillRect(0, 74, w, 54); crescent(x, 60, 62, 20, '#ffe9a8'); });
    add('safety', 96, 128, (x, w, h) => { x.fillStyle = '#f2f4f5'; x.fillRect(0, 0, w, h); x.fillStyle = '#0d2b45'; x.fillRect(0, 0, w, 26); x.fillStyle = '#fff'; x.font = '700 14px ' + FONT; x.fillText('GÜVENLİK', 8, 18); for (let i = 0; i < 6; i++) { x.fillStyle = ['#9fc3df', '#f3b49c', '#ffe3a0'][i % 3]; x.fillRect(8 + (i % 2) * 42, 34 + (i / 2 | 0) * 30, 36, 24); } });
    add('psu', 256, 128, (x, w, h) => { x.fillStyle = '#dde1e4'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4cace'; x.fillRect(8, 8, w - 16, h - 16); for (let i = 0; i < 3; i++) { x.fillStyle = '#2d343a'; x.beginPath(); x.arc(40 + i * 34, 36, 12, 0, 7); x.fill(); x.fillStyle = '#707a82'; x.beginPath(); x.arc(40 + i * 34, 36, 7, 0, 7); x.fill(); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(40 + i * 34, 88, 11, 0, 7); x.fill(); x.strokeStyle = '#7e888f'; x.lineWidth = 3; x.stroke(); } x.fillStyle = '#4e585f'; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) x.fillRect(150 + i * 9, 24 + j * 9, 4, 4); x.fillStyle = '#ffb24a'; x.fillRect(150, 98, 26, 12); x.fillStyle = '#6fb6e8'; x.fillRect(186, 98, 26, 12); });
    add('belt', 128, 64, (x, w, h) => { x.fillStyle = '#15191d'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffd98a'; x.fillStyle = '#ffd98a'; x.lineWidth = 6; x.beginPath(); x.moveTo(12, 46); x.quadraticCurveTo(40, 14, 52, 30); x.moveTo(116, 46); x.quadraticCurveTo(88, 14, 76, 30); x.stroke(); x.fillRect(48, 24, 32, 20); x.fillStyle = '#15191d'; x.fillRect(56, 29, 16, 10); });
    add('smoke', 128, 64, (x, w, h) => { x.fillStyle = '#15191d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(38, 34, 44, 8); x.fillStyle = '#ff8a5c'; x.fillRect(84, 34, 8, 8); x.strokeStyle = '#ff4c38'; x.lineWidth = 6; x.beginPath(); x.arc(64, 32, 26, 0, 7); x.moveTo(46, 14); x.lineTo(82, 50); x.stroke(); });
    add('exit', 384, 96, (x, w, h) => { x.fillStyle = '#0d8a46'; x.fillRect(0, 0, w, h); x.strokeStyle = '#eafff2'; x.lineWidth = 5; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#f4fff8'; x.font = '700 50px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ÇIKIŞ  EXIT', w / 2, h / 2 + 4); });
    add('news', 256, 176, (x, w, h) => { x.fillStyle = '#e9e6dc'; x.fillRect(0, 0, w, h); x.fillStyle = '#16191c'; x.font = '800 21px Georgia,serif'; x.fillText('GÜNEŞ POSTASI', 10, 24); x.fillText('Ay ışığı', 140, 24); x.fillRect(8, 30, 112, 2); x.fillRect(136, 30, 112, 2); for (const a of [10, 136]) { x.fillStyle = '#8d9aa3'; x.fillRect(a, 40, 66, 44); x.fillStyle = '#5a5e60'; for (let j = 0; j < 16; j++) x.fillRect(a + (j < 6 ? 72 : 0), 40 + j * 8, (j < 6 ? 38 : 108) * (.75 + r() * .25), 3); } x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(126, 0, 5, h); });
    add('cart', 160, 320, (x, w, h) => { x.fillStyle = '#c4cbd0'; x.fillRect(0, 0, w, h); x.fillStyle = '#0d2b45'; x.fillRect(12, 40, w - 24, 210); crescent(x, w / 2, 130, 38, '#ffe9a8'); x.fillStyle = '#ff6b4a'; x.fillRect(12, 206, w - 24, 6); x.fillStyle = '#6d777f'; x.fillRect(20, 12, w - 40, 12); x.fillStyle = '#d1482c'; x.fillRect(30, 270, 44, 24); x.fillStyle = '#3b9a5e'; x.fillRect(86, 270, 44, 24); });
    add('lap', 192, 128, (x, w, h) => { x.fillStyle = '#e8edf1'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f5f8b'; x.fillRect(0, 0, w, 16); for (let i = 0; i < 8; i++) { x.fillStyle = i % 3 ? '#4a93c4' : '#ff6b4a'; const q = 20 + r() * 60; x.fillRect(14 + i * 13, 112 - q, 9, q); } x.fillStyle = '#8b98a2'; for (let i = 0; i < 9; i++) x.fillRect(126, 30 + i * 10, 30 + r() * 26, 4); });
    for (let k = 0; k < L.rows; k++) add('r' + k, 116, 40, (x, w, h) => { x.fillStyle = '#e3e6e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a2f42'; x.font = '700 27px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(L.r0 + k), w / 2, h / 2 + 2); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return { t, R };
  }
  function carpetTex() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(3); x.fillStyle = '#2a4660'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 15000; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.16)' : 'rgba(170,200,230,.09)'; x.fillRect(r() * 256, r() * 256, 1, 2); }
    for (const [a, b, q] of [[64, 64, 0], [192, 192, 1.4]]) crescent(x, a, b, 15, 'rgba(255,226,150,.42)', q - .5); for (const [a, b] of [[192, 64], [64, 192]]) { x.fillStyle = 'rgba(255,120,86,.42)'; x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  // ------------------------------------------------------------ shader
  const LIGHT = `
  uniform vec3 uSun,uSunCol,uDay,uCab,uMood,uEye,uGlow; uniform vec4 uWinA,uWinB; uniform sampler2D uShade; uniform float uFl,uBelt,uDark,uTime;
  float winOpen(float side,float i,float v){ float o=texture2D(uShade,vec2((i+.5)/uWinA.z,side>0.?.75:.25)).r; return smoothstep(-.08,.08,(o*2.-1.)*1.05-v); }
  // sunlight that really passes a window opening on its way to P
  float sunHit(vec3 P){ float ax=abs(uSun.x); if(ax<.06||uSunCol.r<.004) return 0.; float s=sign(uSun.x),t=(uWinB.z-s*P.x)/ax; if(t<0.) return 0.; vec2 q=P.zy+uSun.zy*t; float w=(q.x-uWinA.y)/uWinA.x,i=floor(w); if(i<0.||i>=uWinA.z) return 0.;
    vec2 e=vec2((w-i-.5)*uWinA.x/uWinB.x,(q.y-uWinA.w)/uWinB.y); float so=.05+t*.035,d=pow(pow(abs(e.x),2.8)+pow(abs(e.y),2.8),1./2.8); return (1.-smoothstep(1.-so*1.5,1.+so*.6,d))*winOpen(s,i,e.y)*smoothstep(.06,.2,ax); }
  vec3 lit(vec3 P,vec3 N,vec3 alb,float ao,float gloss,float read){
    vec3 V=normalize(uEye-P); float h=clamp((P.y-uFl)/2.3,0.,1.);
    vec3 L=uCab*(.46+.54*(N.y*.5+.5))*(.50+.50*h); L+=uMood*(.2+.5*smoothstep(.45,1.,h)+.32*max(N.y,0.));
    for(int k=0;k<2;k++){ float s=k==0?-1.:1.,d=max(uWinB.z-s*P.x,.02); vec3 D=normalize(vec3(s*d+s*.12,uWinA.w-P.y,0.)); L+=uDay*(max(dot(N,D)*.75+.25,0.))/(1.+d*d*.9)*(.35+.65*exp(-abs(uWinA.w-P.y)*1.1)); }
    float su=sunHit(P); vec3 S=normalize(uSun); L+=uSunCol*su*max(dot(N,S)*.85+.15,0.);
    L+=vec3(1.,.82,.55)*read*(.12+.88*max(N.y,0.));
    vec3 c=alb*L*ao; vec3 H=normalize(V+normalize(vec3(-P.x*.4,1.,0.))); c+=(uCab*.7+uMood*.5)*gloss*pow(max(dot(N,H),0.),36.); c+=uSunCol*su*gloss*.6*pow(max(dot(N,normalize(V+S)),0.),50.);
    float f=pow(1.-max(dot(N,V),0.),4.)*gloss; c+=(uDay*.4+uMood*.3+uCab*.15)*f; return c; }
  vec3 curve(vec3 c){ c=max(c,0.); return c*(1.+c*.12)/(1.+c*.62)*1.18; }
  vec3 toLin(vec3 c){ return pow(c,vec3(2.2)); }`;
  const VERT = `
  attribute vec3 color; attribute float aE; uniform float uTime,uSway; uniform vec3 uOff; varying vec3 vP,vN,vC; varying vec2 vU; varying float vE,vR;
  #ifdef SEAT
  attribute vec4 iPos; uniform sampler2D uPax; uniform vec2 uPaxS;
  #endif
  #ifdef CELL
  attribute float iCell;
  #endif
  #ifdef SHUT
  attribute vec3 iPos; varying vec3 vS;
  #endif
  void main(){ vec3 p=position,n=normal; vC=color; vU=uv; vE=aE; vR=0.;
  #ifdef SEAT
    p+=iPos.xyz; vR=texture2D(uPax,vec2(9.5/uPaxS.x,(iPos.w+.5)/uPaxS.y)).a;
  #endif
  #ifdef CELL
    vU=vec2((mod(iCell,4.)+uv.x)/4.,(floor(iCell/4.)+uv.y)/2.);
  #endif
  #ifdef SHUT
    vS=vec3(position.z,position.y,iPos.z); p.x*=iPos.y; n.x*=iPos.y; p.z+=iPos.x;
  #endif
  #ifdef MOVE
    p+=uOff;
  #endif
  #ifdef CURT
    float q=(1.-uv.y); p.z+=(sin(p.x*70.+uTime*.8)*.006+uSway)*q; p.x+=uSway*.6*q;
  #endif
    vP=p; vN=n; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const FRAG = LIGHT + `
  varying vec3 vP,vN,vC; varying vec2 vU; varying float vE,vR; uniform float uGloss; uniform sampler2D map;
  #ifdef SHUT
  varying vec3 vS;
  #endif
  void main(){ vec3 a=vC; vec3 N=normalize(vN);
  #ifdef MAPPED
    a*=toLin(texture2D(map,vU).rgb);
  #else
    if(vU.x>=0.) a*=toLin(texture2D(map,vU).rgb);
  #endif
  #ifdef TWO
    if(dot(N,uEye-vP)<0.) N=-N;
  #endif
    float em=0.; vec3 E=vec3(0.);
    if(vE>.01){ if(vE<1.5) E=a*vE*1.15; else if(vE<2.5) E=a*(uBelt*1.3-.75); else if(vE<3.5) E=a*(.12+uDark*1.1); else if(vE<4.5) E=a*(.15+vR*1.4+.1*uCab.r); } else if(vE<-.01) E=(uMood*1.5+uCab*.55)*-vE*a;
  #ifdef SHUT
    float s=vS.x>-9.?sign(vP.x):1.,o=texture2D(uShade,vec2((vS.z+.5)/uWinA.z,s>0.?.75:.25)).r,v=(vS.y-uWinA.w)/uWinB.y,ed=(o*2.-1.)*1.05; if(v<ed) discard; float back=max(0.,uDay.r)*.35*(1.-smoothstep(0.,1.6,abs(v-ed))*.4); a*=(v-ed<.12&&v-ed>.05)?.62:1.; E+=a*vec3(1.,.93,.82)*back; E+=a*uSunCol*.10*max(0.,s*uSun.x);
  #endif
  #ifdef SCREEN
    vec2 g=vU; vec3 V=normalize(uEye-vP); E=a*mix(.62,1.15,1.-uDark)*(.55+.45*max(dot(N,V),0.)); a=vec3(.02);
  #endif
    vec3 c=lit(vP,N,a,1.,uGloss,vR*.9)+E; gl_FragColor=vec4(curve(c),1.);
  #include <encodings_fragment>
  }`;
  // passengers: data texture row = person; texels: 0 pos,scale · 1 yaw,head yaw/pitch/roll · 2 torso pitch/roll/yaw,breath · 3 shoulders pitch L,R out L,R · 4 elbow L,R in L,R · 5 thigh L,R knee L,R
  // 6 skin,eyes closed · 7 top,smile · 8 bottom,mouth open · 9 hair,reading light · 10 accent,girth · 11 head scale, brows, floor y, skirt
  const PVERT = `
  attribute vec3 color; attribute vec4 aB; attribute float aX; attribute float iId; uniform sampler2D uPax; uniform vec2 uPaxS; varying vec3 vP,vN,vC; varying vec2 vU; varying float vR,vG; varying vec4 vH,vQ; varying vec4 vB;
  vec4 T(float c){ return texture2D(uPax,vec2((c+.5)/uPaxS.x,(iId+.5)/uPaxS.y)); }
  vec3 rx(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x,c*v.y-s*v.z,s*v.y+c*v.z); }
  vec3 ry(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z); }
  vec3 rz(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z); }
  void main(){ vec4 t0=T(0.),t1=T(1.),t2=T(2.),t6=T(6.),t7=T(7.),t8=T(8.),t9=T(9.),t10=T(10.),t11=T(11.); vec3 p=position,n=normal; float L=aB.x,k1=aB.y,k2=aB.z,r=aB.w; vU=uv; vR=t9.a; vG=0.; vH=vec4(position,r<.5?(L>.5&&L<1.5?1.:0.):r>.5&&r<1.5?2.:r>2.5&&r<3.5?3.:0.); vQ=vec4(t10.rgb,mod(t11.w,10.)); vB=vec4(t9.rgb,floor(t11.w/10.));
    vC=r<.5?t6.rgb:r<1.5?t7.rgb:r<2.5?t8.rgb:r<3.5?t9.rgb:r<4.5?t10.rgb:color;
    if(r>5.5&&r<6.5){ vC=mix(t6.rgb*vec3(.72,.38,.36),color,.25); p.y+=t7.a*(aX*aX-.35)*.011*(1.-t8.a); if(position.y<.6335) p.y-=t8.a*.026*(1.-aX*aX); if(t8.a>.35) vC=mix(vC,vec3(.10,.015,.015),step(aX*aX,.65)); }   // mouth
    if(r>8.5&&r<9.5){ if(t6.a>.5){ vC=t6.rgb*.8; p.y=.7005+(p.y-.703)*.3; p.z+=.005; } else p.y=.703+(p.y-.703)*(1.+t11.y*.35); }                                                                                    // eyes
    if(r>9.5&&r<10.5){ vC=t9.rgb*.7; p.y+=t11.y*.011-t6.a*.004; } if(r>11.5) p.y-=step(.5,t6.a)*.0125;                                                                                                               // brows
    if(L<.5){ float g=mix(1.,t10.a,smoothstep(.5,.3,p.y)); p.xz*=g; p.z-=max(0.,g-1.)*.05; p.xz*=1.+t2.w*.018*smoothstep(.0,.3,p.y); }
    float kt=1.;
    if(L<.5) kt=k1;
    else if(L<1.5){ p.y-=.036; vec3 c=vec3(0.,.52,.01); p=(p-c)*t11.x; p=rx(p,t1.z); n=rx(n,t1.z); p=ry(p,t1.y); n=ry(n,t1.y); p=rz(p,t1.w); n=rz(n,t1.w); p+=c; }
    else if(L<3.5){ float s=L<2.5?-1.:1.; vec4 a=T(3.),e=T(4.); vec2 A=L<2.5?a.xz:a.yw,E=L<2.5?e.xz:e.yw; float w=mix(1.,t10.a,.7); vec3 sh=vec3(s*.183*w,.42,.005),el=sh+vec3(0.,-.285,0.); p.x+=s*.183*(w-1.);
      p-=el; p=rx(p,E.x*k2); n=rx(n,E.x*k2); p=ry(p,E.y*s*k2); n=ry(n,E.y*s*k2); p+=el-sh; p=rx(p,A.x*k1); n=rx(n,A.x*k1); p=rz(p,A.y*s*k1); n=rz(n,A.y*s*k1); p+=sh; }
    else { float s=L<4.5?-1.:1.; vec4 a=T(5.); vec2 A=L<4.5?a.xz:a.yw; vec3 hp=vec3(s*.09,0.,0.),kn=hp+vec3(0.,-.43,0.); p-=kn; p=rx(p,A.y*k2); n=rx(n,A.y*k2); p+=kn-hp; p=rx(p,A.x*k1); n=rx(n,A.x*k1); p+=hp; kt=0.; }
    if(kt>0.){ p=rx(p,t2.x*kt); n=rx(n,t2.x*kt); p=ry(p,t2.z*kt); n=ry(n,t2.z*kt); p=rz(p,t2.y*kt); n=rz(n,t2.y*kt); }
    p=ry(p,t1.x)*t0.w; n=ry(n,t1.x); p+=t0.xyz; vP=p; vN=n; vG=t11.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
  const PFRAG = LIGHT + `
  varying vec3 vP,vN,vC; varying vec2 vU; varying float vR,vG; varying vec4 vH,vQ,vB; uniform sampler2D map;
  void main(){ vec3 a=vC,N=normalize(vN); if(vU.x>=0.) a*=toLin(texture2D(map,vU).rgb); if(dot(N,uEye-vP)<0.) N=-N;
    float hr=0.; if(vH.w>2.5){ float an=atan(vH.x,-vH.z-.02),s=sin(an*47.+vH.y*24.+sin(vH.y*60.+an*9.)*.7)*.5+sin(an*103.+vH.y*13.)*.5; a*=.86+.26*s; N=normalize(N+vec3(cos(an),0.,sin(an))*s*.10); hr=1.; }
    else if(vH.w>1.5){ if(vQ.w>.5){ float q=vQ.w<1.5?step(.62,fract(vH.y*17.)):vQ.w<2.5?.5*step(.5,fract(vH.y*21.))+.5*step(.5,fract(vH.x*21.)):vQ.w<3.5?step(.80,fract(vH.x*27.)):smoothstep(.27,.28,vH.y)*(1.-smoothstep(.36,.37,vH.y)); a=mix(a,vQ.rgb,q*.72); } a*=.94+.09*sin(vH.y*70.+sin(vH.x*38.)*2.2); }
    else if(vH.w>.5){ float bl=smoothstep(.034,.0,length(vec2(abs(vH.x)-.045,vH.y-.665)))*step(vH.z,0.); a*=mix(vec3(1.),vec3(1.06,.84,.80),bl*.8); a*=mix(.86,1.,smoothstep(.0,.012,abs(vH.y-.722)+abs(abs(vH.x)-.034)*.2));
      if(vB.w>.5&&vH.y>.5){ float yt=mix(.651,.708,smoothstep(.030,.080,abs(vH.x))),m=smoothstep(yt+.005,yt-.006,vH.y)*smoothstep(.045,.015,vH.z)*smoothstep(.0055,.0105,length(vec2(vH.x*.30,vH.y-.634)))*smoothstep(.565,.585,vH.y); float s=sin(vH.x*900.+vH.y*300.)*sin(vH.y*700.-vH.x*250.); a=mix(a,vB.rgb*(1.1+.10*s),m*(vB.w>1.5?.86:.42)); } }
    float ao=mix(.45,1.,smoothstep(.1,.75,vP.y-uFl)); vec3 c=lit(vP,N,a,ao,vH.w>.5&&vH.w<1.5?.03:.09,vR*.8); vec3 V=normalize(uEye-vP); c+=a*uGlow*max(-N.z,0.)*vG*smoothstep(.6,1.,vP.y-uFl);
    float rim=pow(1.-max(dot(N,V),0.),3.); c+=a*rim*(vH.w>.5&&vH.w<1.5?.35:1.)*(uDay*.3+uCab*.16+uMood*.22); if(hr>.5) c+=a*(uCab+uMood*.6)*pow(max(dot(N,normalize(V+vec3(0.,1.,0.))),0.),14.)*.55; gl_FragColor=vec4(curve(c),1.);
  #include <encodings_fragment>
  }`;
  const PANE = LIGHT + `
  varying vec3 vP,vN,vC; varying vec2 vU; varying float vE,vR; uniform float uRain,uSpd;
  float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
  void main(){ vec3 V=normalize(uEye-vP),N=vec3(-sign(vP.x),0.,0.); float f=pow(1.-abs(dot(N,V)),3.); vec2 e=vU; float ed=smoothstep(.72,1.,pow(pow(abs(e.x),2.8)+pow(abs(e.y),2.8),1./2.8));
    vec3 c=uDay*(.05+ed*.25)+uCab*(.02+f*.10)+uMood*(.03+f*.12); float al=.05+f*.32+ed*.28;
    float hz=h1(floor(vU*90.)); al+=step(.986,hz)*.05;                                    // fine scratches and dust
    if(uRain>.01){ for(int k=0;k<2;k++){ float sc=k==0?9.:16.; vec2 g=vec2(vU.x*sc*mix(1.,.35,uSpd),vU.y*sc*1.4); g.x-=uTime*uSpd*(6.+float(k)*3.); g.y+=uTime*(1.-uSpd)*.5*(1.+float(k)); vec2 id=floor(g),q=fract(g)-.5; float r=h1(id+float(k)*17.); if(r<uRain*.55){ float d=length(q+(vec2(h1(id+3.),h1(id+7.))-.5)*.4); float dr=smoothstep(.26,.18,d); al+=dr*.28; c+=uDay*dr*(.35-q.y*.9)*.5; } } }
    gl_FragColor=vec4(curve(c),clamp(al,0.,.8));
  #include <encodings_fragment>
  }`;

  // ------------------------------------------------------------ shell: walls with openings, bins, ceiling, bulkheads, galley
  function shell(L, A) {
    const g = new Geo(), pane = new Geo(), floor = new Geo(), curt = new Geo(), fl = L.fl, R = A.R, wide = L.aisles.length > 1, wx = y => Math.sqrt(L.R * L.R - y * y), Y = h => fl + h, zA = L.zA, zB = L.zB, len = zB - zA, yw = Y(1.06), half = .40;
    const C = (a, b) => a.map((v, i) => v * b[i]);
    // window belt: every window is a ring mesh around a true opening, with a raised bezel and an outward reveal
    for (const s of [-1, 1]) for (let k = 0; k < L.nW; k++) {
      const zc = L.zW + (k + .5) * L.wp, near = s === 1 && Math.abs(zc - L.eyeW) < L.wp * .7 ? 72 : Math.abs(zc - L.eyeW) < 1.2 ? 24 : Math.abs(zc - L.eyeW) < 4.5 ? 16 : 10, ph = L.wp / 2, th = []; for (let i = 0; i < near; i++) th.push(i / near * Math.PI * 2);
      for (const c of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const t = (Math.atan2(c[1] * half, c[0] * ph) + Math.PI * 2) % (Math.PI * 2); let b = 0; th.forEach((v, i) => { if (Math.abs(v - t) < Math.abs(th[b] - t)) b = i; }); th[b] = t; }
      const se = (t, a, b) => { const c = Math.cos(t), q = Math.sin(t), e = 2.8, m = Math.pow(Math.pow(Math.abs(c) / a, e) + Math.pow(Math.abs(q) / b, e), -1 / e); return [c * m, q * m]; };
      const rings = [[.80, .82, .095, 'in'], [1, 1, 0, 'in'], [1.05, 1.04, -.010, 'b'], [1.20, 1.14, -.012, 'b'], [1.30, 1.21, 0, 'w'], [0, 0, 0, 'r']], id = [];
      for (const q of rings) id.push(th.map(t => {
        let [dz, dy] = q[3] === 'r' ? (() => { const c = Math.cos(t), n = Math.sin(t), m = Math.min(ph / Math.max(1e-6, Math.abs(c)), half / Math.max(1e-6, Math.abs(n))); return [c * m, n * m]; })() : se(t, L.wa * q[0], L.wb * q[1]);
        const y = yw + dy, x = wx(y), n = [-s * x / L.R, -y / L.R, 0], cc = Math.cos(t), nn = Math.sin(t); let N = n;
        if (q[3] === 'in') N = [-s * .45, -nn * .85, -cc * .85]; else if (q[0] === 1.05) N = [-s * .8, -nn * .5, -cc * .5]; else if (q[0] === 1.2) N = [-s * .9, nn * .35, cc * .35];
        const l = Math.hypot(...N); g.set({ col: q[3] === 'in' ? lin('#e4e2da') : q[3] === 'b' ? lin('#f3f2ee') : CREAM, em: 0 }); return g.v(s * (x + q[2]), y, zc + dz, N[0] / l, N[1] / l, N[2] / l);
      }));
      for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < near; i++) { const i2 = (i + 1) % near; g.quad(id[j][i], id[j][i2], id[j + 1][i2], id[j + 1][i]); }
      const m = pane.v(s * (wx(yw) + .07), yw, zc, -s, 0, 0, 0, 0), pr = th.map(t => { const [dz, dy] = se(t, L.wa * .86, L.wb * .87); return pane.v(s * (wx(yw + dy) + .07), yw + dy, zc + dz, -s, 0, 0, dz / L.wa / .86, dy / L.wb / .87); }); pr.forEach((a, i) => pane.i.push(m, a, pr[(i + 1) % near]));
      // strips behind the joints of neighbouring panels (different subdivision would leave hairline cracks)
      if (Math.abs(zc - L.eyeW) < 6) { g.set({ col: CREAM }); const bs = (ya, yb, za, zb) => g.face([[s * (wx(ya) + .004), ya, za], [s * (wx(ya) + .004), ya, zb], [s * (wx(yb) + .004), yb, zb], [s * (wx(yb) + .004), yb, za]], [-s * wx(ya) / L.R, -ya / L.R, 0]); for (let q = 0; q < 4; q++) bs(yw - half + q * half / 2, yw - half + (q + 1) * half / 2, zc - ph - .02, zc - ph + .02); bs(yw - half - .02, yw - half + .03, zc - ph, zc + ph); bs(yw + half - .03, yw + half + .02, zc - ph, zc + ph); }
      if (k % 2 === 0) { g.set({ col: lin('#9aa2a8') }); for (const [y0, y1] of [[yw - half, yw], [yw, yw + half]]) g.face([[s * (wx(y0) - .002), y0, zc - ph - .003], [s * (wx(y0) - .002), y0, zc - ph + .003], [s * (wx(y1) - .002), y1, zc - ph + .003], [s * (wx(y1) - .002), y1, zc - ph - .003]], [-s, 0, 0]); }
    }
    const ov = 1.0, zs = [zA]; for (let z = zA + 2; z < zB - 1; z += 2) zs.push(z); zs.push(zB);
    // widths of the bins: outer bins hang over the outer seats, centre bins over the middle block
    const eo = wide ? Math.abs(L.aisles[0]) + .62 : .90, ec = wide ? Math.abs(L.aisles[0]) - .50 : 0, h1 = yw + half - fl, bh = wide ? 1.68 : 1.60, top = L.ceil;
    for (const s of [-1, 1]) {
      const X = (x, h) => [s * x, Y(h)], w = h => wx(Y(h)), W = w(bh - .04), sw = (pts, tx = 0, ty = Y(1), sm = true, a = zA, b = zB) => g.sweep(pts, a, b, tx, ty, sm);
      if (L.nW * L.wp < len) for (const [a, b] of [[zA, L.zW], [L.zW + L.nW * L.wp, zB]]) if (b - a > .01) g.set({ col: CREAM }).sweep([X(w(.66), .66), X(w(1.06), 1.06), X(w(h1), h1)], a, b, 0, Y(1));
      g.set({ col: lin('#c9cfd4') }); sw([X(w(.66), .66), X(w(.5), .5), X(w(.34), .34)]); g.set({ col: lin('#6f7c88') }); sw([X(w(.34), .34), X(w(.34) - .035, .32), X(w(.2) - .035, .2), X(w(.02) - .04, .02), X(w(0) - .10, 0)]);
      g.set({ col: CORAL }); sw([X(w(.35) - .036, .352), X(w(.35) - .036, .338)]);
      g.set({ col: WHITE }); sw([X(w(h1), h1), X(w(h1 + .05), h1 + .05), X(W - .05, bh - .03), X(W - .12, bh - .02)], 0, Y(1));
      g.set({ col: CREAM }); sw([X(W - .12, bh - .02), X(eo + .13, bh)], 0, Y(0));
      // bin doors, one per 1.02 m, with shadow gaps and latches
      const face = [[eo + .13, bh], [eo + .06, bh + .012], [eo + .015, bh + .05], [eo, bh + .13], [eo + .02, bh + .27], [eo + .075, bh + .40], [eo + .13, bh + .46]].map(q => X(...q)), back = face.map(q => [q[0] + s * .007, q[1] + .003]);
      g.set({ col: lin('#a3abb1') }); sw(back, 0, Y(1.2)); const nb = Math.round(len / 1.02), bl = len / nb;
      for (let k = 0; k < nb; k++) { const a = zA + k * bl + .005, b = a + bl - .010; g.set({ col: WHITE }); sw(face, 0, Y(1.2), true, a, b); g.set({ col: lin('#8c959c') }).box(s * (eo + .02), Y(bh + .055), (a + b) / 2, .02, .03, .13); }
      // cove light and ceiling
      const cx = eo + .13, hc = bh + .46; g.set({ col: WHITE, em: -1 }); sw([X(cx, hc), X(cx - .03, hc + .035)], 0, Y(1)); g.em = 0;
      if (!wide) { g.set({ col: WHITE }); sw([X(cx - .03, hc + .035), X(cx - .10, top - .07), X(.62, top - .02), X(.36, top)], 0, Y(1)); g.set({ em: .0, col: lin('#f4f5f6') }); sw([X(.36, top), X(.35, top + .03), X(0, top + .035)], 0, Y(1)); g.set({ em: -.75 }); sw([X(.352, top + .004), X(.33, top + .026)], 0, Y(1)); g.em = 0; }
      else {
        const m = Math.abs(L.aisles[0]); g.set({ col: WHITE }); sw([X(cx - .03, hc + .035), X(m + .42, top - .05), X(m + .2, top), X(m - .2, top), X(m - .38, top - .05), X(ec - .02, hc + .035)], s * m, Y(1)); g.set({ em: -1 }); sw([X(ec - .02, hc + .035), X(ec - .05, hc)], s * m, Y(1)); g.em = 0;
        const cf = [[0, bh], [ec - .13, bh], [ec - .06, bh + .012], [ec - .015, bh + .05], [ec, bh + .13], [ec - .02, bh + .27], [ec - .05, bh + .46]].map(q => X(...q)); g.set({ col: lin('#a3abb1') }); sw(cf.slice(1).map(q => [q[0] - s * .007, q[1] + .003]), s * 1.4, Y(1.2)); g.set({ col: CREAM }); sw(cf.slice(0, 2), 0, Y(0));
        for (let k = 0; k < nb; k++) { const a = zA + k * bl + .005, b = a + bl - .010; g.set({ col: WHITE }); sw(cf.slice(1), s * 1.4, Y(1.2), true, a, b); g.set({ col: lin('#8c959c') }).box(s * (ec - .02), Y(bh + .055), (a + b) / 2, .02, .03, .13); }
      }
    }
    // passenger service units and row numbers
    const cen = []; for (const b of L.blocks) cen.push([(b[0] + b[b.length - 1]) / 2, b]);
    for (let k = 0; k < L.rows; k++) {
      const z = L.z0 + k * L.pitch - .22; for (const [cx, b] of cen) {
        const mid = b.length === 4 || (wide && Math.abs(cx) < .1), s = Math.sign(cx) || 1, y0 = Y(bh) - .006, px = mid ? 0 : s * (eo + .42), hw = mid ? .24 : .17, sl = mid ? 0 : -.02 / Math.max(.1, wx(Y(bh)) - eo - .25) * .4;
        g.set({ col: [1, 1, 1], em: 0 }).face([[px - hw, y0, z + .11], [px + hw, y0, z + .11], [px + hw, y0, z - .11], [px - hw, y0, z - .11]], [0, -1, 0], R.psu);
        g.set({ em: 4 }); for (let i = 0; i < 3; i++) { const lx = px - hw + 2 * hw * (40 + i * 34) / 256, lz = z + .11 - .22 * (1 - 88 / 128); g.face([[lx - .013, y0 - .002, lz + .013], [lx + .013, y0 - .002, lz + .013], [lx + .013, y0 - .002, lz - .013], [lx - .013, y0 - .002, lz - .013]], [0, -1, 0]); }
        // belt and no-smoking signs hang on a small wedge facing aft-down so that people in the rows behind read them
        const yb = y0 - .038; g.set({ col: lin('#c3c9cd'), em: 0 }).box(px, y0 - .02, z - .18, .19, .04, .05, 'T'); g.set({ col: [1, 1, 1], em: 2 }).face([[px - .092, yb + .001, z - .153], [px - .002, yb + .001, z - .153], [px - .002, yb + .036, z - .153], [px - .092, yb + .036, z - .153]], [0, 0, 1], R.belt); g.set({ em: .9 }).face([[px + .002, yb + .001, z - .153], [px + .092, yb + .001, z - .153], [px + .092, yb + .036, z - .153], [px + .002, yb + .036, z - .153]], [0, 0, 1], R.smoke); g.em = 0;
        if (!mid || wide) for (const q of (mid ? [-1, 1] : [-s])) { const ex = mid ? q * (ec - .035) : s * (eo + .035), yy = Y(bh) + .022; g.set({ col: [1, 1, 1] }).face([[ex - .0, yy - .016, z + q * .06], [ex, yy - .016, z - q * .06], [ex + (mid ? q * .02 : -s * .022), yy + .02, z - q * .06], [ex + (mid ? q * .02 : -s * .022), yy + .02, z + q * .06]], [mid ? q : -s, -.5, 0], R['r' + k]); }
      }
    }
    // floor: darker under the seats (baked shade), aisle runner with guide strips
    const xs = []; { const bl = L.blocks.map(b => [b[0] - .24, b[b.length - 1] + .24]); xs.push([-wx(fl), .35]); for (const [a, b] of bl) xs.push([a - .03, .95], [a + .10, .42], [b - .10, .42], [b + .03, .95]); xs.push([wx(fl), .35]); }
    for (let i = 0; i < xs.length - 1; i++) { const [a, ca] = xs[i], [b, cb] = xs[i + 1]; if (b <= a) continue; for (let k = 0; k < zs.length - 1; k++) { const v = (x, z, c) => { floor.col = [c, c, c]; return floor.v(x, fl, z, 0, 1, 0, x * 1.7, z * 1.7); }; floor.quad(v(a, zs[k], ca), v(b, zs[k], cb), v(b, zs[k + 1], cb), v(a, zs[k + 1], ca)); } }
    for (const a of L.aisles) for (const s of [-1, 1]) { const x = a + s * .235; g.set({ col: lin('#8dffb0'), em: 3 }).face([[x - .012, fl + .004, zA], [x + .012, fl + .004, zA], [x + .012, fl + .004, zB], [x - .012, fl + .004, zB]], [0, 1, 0]); g.em = 0; }
    // bulkheads at both ends: panels beside the aisles, header above, exit sign; galley ahead, closed curtain behind
    const ceilY = x => { const a = Math.abs(x); if (a < eo + .1) return Math.min(wx(0) > a ? Math.sqrt(L.R * L.R - a * a) : 0, Y(top)); return Math.min(Y(bh + .5), Math.sqrt(Math.max(0, L.R * L.R - a * a))); }, flY = x => Math.max(fl, -Math.sqrt(Math.max(0, L.R * L.R - x * x)));
    const wall = (x0, x1, z, nz, y0, uv, col) => { const n = Math.max(2, Math.ceil((x1 - x0) / .12)); g.col = col || [1, 1, 1]; let pa, pb; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), lo = y0 === undefined ? flY(x) : y0, hi = Math.max(lo + .001, ceilY(x)), U = uv ? lerp(uv[0], uv[2], nz > 0 ? i / n : 1 - i / n) : -1, V0 = q => uv ? lerp(uv[1], uv[3], clamp((q - fl) / L.ceil, 0, 1)) : -1, a = g.v(x, lo, z, 0, 0, nz, U, V0(lo)), b = g.v(x, hi, z, 0, 0, nz, U, V0(hi)); if (i) g.quad(pa, a, b, pb); pa = a; pb = b; } };
    const edge = [-L.R + .001]; for (const a of L.aisles) edge.push(a - .30, a + .30); edge.push(L.R - .001);
    for (const [z, nz] of [[zA, 1], [zB, -1]]) for (let i = 0; i < edge.length; i++) if (i % 2 === 0) { wall(edge[i], edge[i + 1], z, nz, undefined, R.art); for (const x of [edge[i], edge[i + 1]]) if (Math.abs(x) < L.R - .1) g.set({ col: STEEL }).rbox(x, Y(1.0), z, .035, 2.0, .05, .012); }
    for (const a of L.aisles) {
      wall(a - .30, a + .30, zA, 1, Y(2.0), null, WHITE); wall(a - .30, a + .30, zB, -1, Y(2.0), null, WHITE);
      g.set({ col: DARK }).box(a, Y(2.095), zA + .06, .47, .135, .05); g.set({ col: [1, 1, 1], em: 1 }).face([[a - .225, Y(2.035), zA + .087], [a + .225, Y(2.035), zA + .087], [a + .225, Y(2.155), zA + .087], [a - .225, Y(2.155), zA + .087]], [0, 0, 1], R.exit); g.face([[a + .225, Y(2.035), zB - .012], [a - .225, Y(2.035), zB - .012], [a - .225, Y(2.155), zB - .012], [a + .225, Y(2.155), zB - .012]], [0, 0, -1], R.exit); g.em = 0;
      // galley behind the forward bulkhead
      const zg = zA - 2.3, gw = wide ? 1.05 : 1.35; g.set({ col: lin('#6d7780') }).face([[a - gw, fl + .001, zA], [a + gw, fl + .001, zA], [a + gw, fl + .001, zg], [a - gw, fl + .001, zg]], [0, 1, 0]); g.set({ col: WHITE }).face([[a - gw, Y(2.12), zg], [a + gw, Y(2.12), zg], [a + gw, Y(2.12), zA], [a - gw, Y(2.12), zA]], [0, -1, 0]); g.set({ em: 1, col: lin('#fff3dc') }).face([[a - .2, Y(2.115), zg + .3], [a + .2, Y(2.115), zg + .3], [a + .2, Y(2.115), zA - .3], [a - .2, Y(2.115), zA - .3]], [0, -1, 0]); g.em = 0; g.col = [1, 1, 1];
      for (const s of [-1, 1]) g.face([[a + s * .52, fl, s < 0 ? zA - .05 : zg], [a + s * .52, fl, s < 0 ? zg : zA - .05], [a + s * .52, Y(2.12), s < 0 ? zg : zA - .05], [a + s * .52, Y(2.12), s < 0 ? zA - .05 : zg]], [-s, 0, 0], R.galley);
      if (wide) g.face([[a - .52, fl, zg], [a + .52, fl, zg], [a + .52, Y(2.12), zg], [a - .52, Y(2.12), zg]], [0, 0, 1], R.galley); else { g.face([[-.40, fl, zg], [.40, fl, zg], [.40, Y(2.0), zg], [-.40, Y(2.0), zg]], [0, 0, 1], R.door); g.set({ col: CREAM }).face([[-.52, Y(2.0), zg], [.52, Y(2.0), zg], [.52, Y(2.12), zg], [-.52, Y(2.12), zg]], [0, 0, 1]); for (const s of [-1, 1]) g.face([[s < 0 ? -.52 : .40, fl, zg], [s < 0 ? -.40 : .52, fl, zg], [s < 0 ? -.40 : .52, Y(2), zg], [s < 0 ? -.52 : .40, Y(2), zg]], [0, 0, 1]); }
      // crew seat (folded down only when used is not modelled): cushion on the galley wall facing aft
      g.set({ col: NAVYD }).rbox(a - .30, Y(.46), zg + .24, .36, .06, .36, .02).rbox(a - .30, Y(.95), zg + .05, .36, .78, .06, .02); g.set({ col: MOON }).rbox(a - .30, Y(1.36), zg + .06, .26, .14, .06, .02);
      // curtains: open and gathered at the front, closed at the back
      const cur = (x0, x1, z, ripple, n) => { for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), zz = z + Math.sin(t * ripple) * .028, dz = Math.cos(t * ripple); for (let j = 0; j <= 4; j++) { const v = j / 4; curt.col = NAVY; curt.v(x, lerp(Y(.04), Y(1.99), v), zz, -dz * .75, 0, .66, -2, v); } if (i) { const b = curt.len - 10; for (let j = 0; j < 4; j++) curt.quad(b + j, b + 5 + j, b + 6 + j, b + 1 + j); } } };
      cur(a + .10, a + .29, zA - .05, 34, 34); cur(a - .29, a + .29, zB - .03, 60, 64); g.set({ col: STEEL }).box(a, Y(2.0), zA - .05, .6, .02, .02); g.set({ col: MOON }).rbox(a + .2, Y(1.0), zA - .05, .21, .035, .075, .015);
    }
    return { g, pane, floor, curt };
  }

  // ------------------------------------------------------------ seat (origin: floor below the hip point, facing −z)
  const bz = y => .115 + (y - .45) * .21;                                // front face of the backrest at height y
  function seatHi(R) {
    const g = new Geo(), lean = (x, y, z) => [x, y, z + bz(y)], bol = (x, y, z) => lean(x, y, z - (z < 0 ? .030 * Math.pow(Math.abs(x) / .21, 3) : 0));
    g.set({ col: NAVY }).rbox(0, .425, -.155, .435, .105, .50, .035, (x, y, z) => [x, y - (z < -.3 ? (-.3 - z) * .12 : 0), z], 'B').rbox(0, .725, .035, .435, .56, .075, .03, bol, 'BDT');
    g.set({ col: NAVY }).rbox(0, 1.105, .035, .355, .215, .07, .03, (x, y, z) => bol(x, y, z - Math.pow(Math.abs(x) / .178, 4) * .045), 'D');
    g.set({ col: MOON }).rbox(0, 1.135, .035, .325, .168, .082, .03, (x, y, z) => bol(x, y, z - Math.pow(Math.abs(x) * 1.113 / .178, 4) * .045), 'D');
    const fr = (x0, x1, y0, y1, d, r, back) => g.face(back ? [[x0, y0, bz(y0) + d], [x1, y0, bz(y0) + d], [x1, y1, bz(y1) + d], [x0, y1, bz(y1) + d]] : [[x1, y0, bz(y0) + d], [x0, y0, bz(y0) + d], [x0, y1, bz(y1) + d], [x1, y1, bz(y1) + d]], back ? [0, .2, .98] : [0, .2, -.98], r);
    g.set({ col: [1, 1, 1] }); fr(-.12, .12, 1.065, 1.205, -.0395, R.cover, 0); fr(-.17, .17, .48, .985, -.0245, R.cushion, 0); g.face([[.155, .479, -.39], [-.155, .479, -.39], [-.155, .479, .05], [.155, .479, .05]], [0, 1, 0], R.cushion);
    // rear shell with screen surround, tray table and literature pocket
    g.set({ col: lin('#8f9aa4') }).rbox(0, .73, .085, .425, .54, .04, .016, lean, 'FDT'); g.set({ col: BLACK }).rbox(0, .955, .108, .285, .185, .03, .012, lean, 'F');
    g.set({ col: [1, 1, 1] }); fr(-.185, .185, .62, .845, .1075, R.tray, 1); fr(-.10, .10, 1.075, 1.205, .0565, R.cover, 1);
    g.set({ col: lin('#16334f') }).rbox(0, .525, .118, .37, .155, .035, .015, lean, 'FD'); g.set({ col: [1, 1, 1] }); fr(-.13, -.02, .56, .665, .122, R.mag, 1); fr(.0, .105, .56, .655, .120, R.safety, 1); g.set({ col: CORAL }); fr(-.183, .183, .594, .602, .1365, null, 1);
    for (const s of [-1, 1]) { g.set({ col: DARK }).box(s * .2325, .635, -.09, .045, .04, .36); g.set({ col: lin('#5d6873') }).box(s * .2325, .54, .07, .035, .22, .05, 'T'); g.set({ col: GREY }).box(s * .17, .19, .02, .035, .38, .05, 'TD').box(s * .17, .19, -.27, .03, .38, .04, 'TD'); }
    g.set({ col: GREY }).box(0, .36, -.14, .40, .03, .42).box(0, .10, -.30, .36, .02, .02); return g;
  }
  function seatLo(R) {
    const g = new Geo(), sl = (y0, y1, x, d0, d1, col, skip) => { g.col = col; const s = g.len; g.box(0, (y0 + y1) / 2, (d0 + d1) / 2, x * 2, y1 - y0, d1 - d0, skip); g.bend(s, (a, y, z) => [a, y, z + bz(y)]); };
    g.set({ col: NAVY }).box(0, .425, -.155, .435, .10, .50, 'B'); sl(.42, 1.02, .2175, 0, .08, NAVY, 'DTB'); sl(1.0, 1.215, .165, -.005, .085, MOON, 'D'); sl(.45, 1.0, .2125, .08, .105, lin('#8f9aa4'), 'FD'); sl(.865, 1.045, .14, .105, .122, BLACK, 'FD');
    g.set({ col: [1, 1, 1] }).face([[-.185, .62, bz(.62) + .109], [.185, .62, bz(.62) + .109], [.185, .845, bz(.845) + .109], [-.185, .845, bz(.845) + .109]], [0, .2, .98], R.tray); g.face([[-.1, 1.075, bz(1.075) + .088], [.1, 1.075, bz(1.075) + .088], [.1, 1.205, bz(1.205) + .088], [-.1, 1.205, bz(1.205) + .088]], [0, .2, .98], R.cover); g.face([[.1, 1.075, bz(1.075) - .008], [-.1, 1.075, bz(1.075) - .008], [-.1, 1.205, bz(1.205) - .008], [.1, 1.205, bz(1.205) - .008]], [0, .2, -.98], R.cover);
    g.set({ col: DARK }).box(-.2325, .635, -.09, .045, .04, .36, 'D').box(.2325, .635, -.09, .045, .04, .36, 'D'); g.set({ col: GREY }).box(0, .19, .02, .34, .36, .03, 'TD'); return g;
  }
  function screenGeo() { const g = new Geo(), y0 = .885, y1 = 1.028, d = .1245; g.col = [1, 1, 1]; g.face([[-.126, y0, bz(y0) + d], [.126, y0, bz(y0) + d], [.126, y1, bz(y1) + d], [-.126, y1, bz(y1) + d]], [0, .2, .98], [0, 0, 1, 1]); return g; }
  /** opened tray table with a meal, a cup and a napkin; belongs to the person sitting at the instance position */
  function trayGeo(pitch) { const g = new Geo(), z = -pitch + .42; g.set({ col: lin('#cfd4d8') }).rbox(0, .70, z, .40, .018, .25, .008); g.set({ col: lin('#e9e4d8') }).box(-.07, .725, z, .19, .03, .15, 'D'); g.set({ col: lin('#c98a4b') }).ell(-.10, .742, z - .02, .035, .016, .03, 7, 4); g.set({ col: lin('#6fae57') }).ell(-.045, .742, z + .03, .028, .013, .024, 7, 4); g.set({ col: lin('#d9563c') }).ell(-.04, .742, z - .035, .02, .013, .02, 6, 4); g.set({ col: WHITE }).cyl(.11, .709, z - .03, .024, .032, .075, 9); g.set({ col: lin('#8a3a1c') }).cyl(.11, .77, z - .03, .029, .029, .006, 9); g.set({ col: CORAL }).box(.13, .712, z + .07, .07, .006, .07, 'D'); return g; }

  // ------------------------------------------------------------ people. Bind pose: standing, hip joint at the origin, facing −z
  const HC = [0, .69, -.006];
  const headP = q => { const [x, y, z] = q, d = Math.max(0, -y), f = z < 0 ? 1 : 0; return [x * .083 * (1 - .30 * d * d), y * (y > 0 ? .116 : .112), z * (.098 - f * .010 * d) * (1 - .10 * d * d) - f * d * .010]; };
  const B0 = (r, k = 1) => [0, k, 0, r], BH = r => [1, 1, 0, r];
  function bodyGeo(hi) {
    const g = new Geo(), n = hi ? 11 : 6, m = hi ? 7 : 5, kt = y => sstep(0, .38, y), ring = (y, rx, rz, z = 0, r = 1) => ({ x: 0, y, z, rx, rz, lb: B0(r, kt(y)) });
    g.tube(hi ? [ring(-.04, .168, .120), ring(.10, .157, .114), ring(.22, .160, .114), ring(.32, .178, .116), ring(.395, .188, .110), ring(.436, .176, .096), ring(.466, .138, .080), ring(.487, .088, .066), ring(.503, .058, .056, .002)] : [ring(-.05, .166, .118), ring(.20, .160, .114), ring(.38, .180, .108), ring(.50, .055, .052)], n, false, 1.25);
    if (hi) g.tube([ring(-.12, .150, .105, 0, 2), ring(-.03, .172, .124, 0, 2), ring(.01, .160, .118, 0, 2)], n, false, 1.2);
    if (hi) { g.tube([{ x: 0, y: .47, z: .006, rx: .053, rz: .053, lb: B0(0) }, { x: 0, y: .55, z: .002, rx: .046, rz: .051, lb: [1, 1, 0, 0] }, { x: 0, y: .62, z: 0, rx: .046, rz: .056, lb: BH(0) }], 8, false);
      g.tube([{ x: 0, y: .472, z: .001, rx: .098, rz: .070, lb: B0(4) }, { x: 0, y: .492, z: .002, rx: .068, rz: .062, lb: B0(4) }, { x: 0, y: .512, z: .002, rx: .060, rz: .060, lb: B0(4) }], n, false, 1.25); }
    // head
    g.lb = BH(0); g.ell(...HC, 1, 1, 1, hi ? 13 : 7, hi ? 9 : 4, headP);
    if (hi) {
      g.lb = BH(0); { const s0 = g.len; g.ell(0, .678, -.105, .0135, .024, .017, 6, 4); for (let k = s0; k < g.len; k++) { const a = g.n[k * 3] * .5, b = g.n[k * 3 + 1] * .4 + .05, c = g.n[k * 3 + 2] * .4 - .6, l = Math.hypot(a, b, c); g.n[k * 3] = a / l; g.n[k * 3 + 1] = b / l; g.n[k * 3 + 2] = c / l; } } for (const s of [-1, 1]) g.ell(s * .083, .682, .004, .010, .026, .017, 4, 4);
      for (const s of [-1, 1]) { const s0 = g.len; g.set({ lb: BH(9), col: lin('#dfd8d0') }).ell(s * .0325, .703, -.0855, .0180, .0104, .0095, 8, 5); g.set({ lb: BH(9), col: lin('#4a3122') }).ell(s * .0315, .703, -.0935, .0090, .0094, .0032, 8, 3); g.set({ col: lin('#0c0806') }).ell(s * .0315, .703, -.0952, .0045, .0048, .0024, 6, 3); g.set({ col: [1.6, 1.6, 1.6] }).ell(s * .0315 + .0030, .7065, -.0966, .0019, .0019, .0014, 4, 3); g.set({ lb: BH(12), col: lin('#2b1b14') }).box(s * .0335, .7142, -.0925, .034, .0026, .009, 'BD'); g.set({ lb: BH(10) }).box(s * .033, .7265, -.0925, .034, .0055, .008, 'BD'); g.bend(s0, (x, y, z) => { const o = s * x - .026; return [x, y, z - .006 + (o > 0 ? o * .45 : 0)]; }); }
      g.lb = BH(6); g.col = lin('#b4544a'); const a = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * 2 - 1, z = -.0995 + t * t * .016, h = .0052 * (1 - t * t * .75); g.ax = t; a.push([g.v(t * .029, .6345 + h, z, 0, .2, -1), g.v(t * .029, .6345 - h - .002, z, 0, -.2, -1)]); } for (let i = 0; i < 6; i++) g.quad(a[i][0], a[i + 1][0], a[i + 1][1], a[i][1]); g.ax = 0;
    } else { g.set({ col: lin('#2a1d14') }); for (const s of [-1, 1]) g.set({ lb: BH(9) }).face([[s * .032 - .0085, .694, -.1045], [s * .032 + .0085, .694, -.1045], [s * .032 + .0085, .711, -.103], [s * .032 - .0085, .711, -.103]], [0, 0, -1]); g.lb = BH(6); g.face([[-.015, .628, -.109], [.015, .628, -.109], [.022, .637, -.109], [-.022, .637, -.109]], [0, 0, -1]); }
    // arms and hands
    for (const s of [-1, 1]) {
      const id = s < 0 ? 2 : 3, x = s * .183, A = (y, r, k1, k2, rl = 1) => ({ x, y: .42 + y, z: .005, rx: r, rz: r, lb: [id, k1, k2, rl] }), q = (y, rx, rz, z = 0) => ({ x, y: .42 + y, z: .005 + z, rx, rz, lb: [id, 1, 1, 0] });
      g.tube(hi ? [A(.034, .012, .35, 0), A(.018, .040, .45, 0), A(-.04, .052, .9, 0), A(-.16, .045, 1, 0), A(-.245, .042, 1, .15), A(-.325, .039, 1, .85), A(-.505, .029, 1, 1)] : [A(.045, .025, .4, 0), A(-.02, .052, .8, 0), A(-.27, .042, 1, .35), A(-.505, .029, 1, 1)], m, false);
      g.tube(hi ? [q(-.495, .021, .021), q(-.555, .0195, .035), q(-.605, .016, .033, -.002), q(-.648, .011, .022, -.004), q(-.665, .005, .010, -.004)] : [q(-.49, .021, .024), q(-.60, .017, .032), q(-.66, .008, .016)], hi ? 7 : 4, false);
      if (hi) { g.lb = [id, 1, 1, 0]; g.tube([{ x: x - s * .004, y: .42 - .535, z: -.022, rx: .010, rz: .012 }, { x: x - s * .010, y: .42 - .575, z: -.045, rx: .009, rz: .010 }, { x: x - s * .014, y: .42 - .60, z: -.050, rx: .004, rz: .005 }], 4, false); }
      const li = s < 0 ? 4 : 5, lx = s * .09, G = (y, r, k1, k2, z = 0) => ({ x: lx, y, z, rx: r, rz: r, lb: [li, k1, k2, 2] });
      g.tube(hi ? [G(.02, .082, .35, 0), G(-.08, .083, .85, 0), G(-.33, .062, 1, .05), G(-.43, .058, 1, .5), G(-.52, .054, 1, .97), G(-.83, .041, 1, 1)] : [G(.0, .083, .4, 0), G(-.43, .060, 1, .5), G(-.86, .044, 1, 1)], hi ? m : 4, false);
      if (hi) { g.set({ lb: [li, 1, 1, 8], col: lin('#23201e') }); const s0 = g.len; g.box(lx, -.878, -.045, .086, .075, .25); g.bend(s0, (x, y, z) => [x, z < -.1 && y > -.86 ? y - .035 : y, z]); }
    }
    return g;
  }
  /** hair shell: th(a) = how far (radians from the crown) the hair reaches at azimuth a (0 = face) */
  function hairShell(g, hi, th, thick, f, role = 3, t0 = null) {
    const sa = hi ? 14 : 7, sb = hi ? 5 : 3, s0 = g.len, i0 = g.i.length; g.lb = BH(role);
    for (let j = 0; j <= sb; j++) for (let k = 0; k <= sa; k++) { const a = k / sa * Math.PI * 2, t = Math.max(.001, t0 ? lerp(Math.min(t0(a), th(a)), th(a), j / sb) : th(a) * j / sb), q = [Math.sin(t) * Math.sin(a), Math.cos(t), -Math.sin(t) * Math.cos(a)], h = headP(q), w = thick * (j === sb ? .35 : 1), o = f ? f(q, h, j / sb, a) : [0, 0, 0]; g.v(HC[0] + h[0] + q[0] * w + o[0], HC[1] + h[1] + q[1] * w + o[1], HC[2] + h[2] + q[2] * w + o[2]); }
    for (let j = 0; j < sb; j++) for (let k = 0; k < sa; k++) { const a = s0 + j * (sa + 1) + k; if (j || t0) g.i.push(a, a + 1, a + sa + 2); g.i.push(a, a + sa + 2, a + sa + 1); }
    return g.smooth(s0, i0);
  }
  const fr = a => .5 + .5 * Math.cos(a);                                  // 1 at the face, 0 at the back
  const HAIR = [
    (g, h) => hairShell(g, h, a => 2.05 - .98 * Math.pow(fr(a), 1.6) - .25 * Math.exp(-Math.pow(Math.abs(wrap180(a * R2D)) - 75, 2) / 300), .013),                                          // 0 short
    (g, h) => hairShell(g, h, a => 1.98 - 1.02 * Math.pow(fr(a), 1.4), .017, (q, p, t, a) => [0, q[1] > .3 ? .008 + .006 * q[0] : 0, q[2] < 0 ? -.012 * (1 - t) : 0]),                     // 1 swept fringe
    (g, h) => hairShell(g, h, a => 2.45 - 1.42 * Math.pow(fr(a), 2.2), .021, (q, p, t) => q[1] < 0 ? [q[0] * .016, -.028 * t, .008] : [0, 0, 0]),                                          // 2 bob
    (g, h) => { hairShell(g, h, a => 2.2 - 1.18 * Math.pow(fr(a), 2), .018); g.lb = BH(3); g.tube([[.70, .070, .050, .062], [.60, .082, .045, .070], [.50, .092, .040, .078], [.40, .088, .032, .092], [.31, .05, .02, .10]].map(r => ({ x: 0, y: r[0], z: r[3], rx: r[1], rz: r[2] })), h ? 10 : 6); }, // 3 long
    (g, h) => { hairShell(g, h, a => 2.05 - 1.05 * Math.pow(fr(a), 1.8), .013); g.lb = BH(3); g.ell(0, .742, .112, .040, .040, .034, h ? 9 : 6, h ? 6 : 4); },                               // 4 bun
    (g, h) => { hairShell(g, h, a => 2.0 - 1.0 * Math.pow(fr(a), 1.8), .013); g.lb = BH(3); g.tube([[.765, .020, .098], [.74, .034, .125], [.66, .036, .135], [.56, .028, .130], [.48, .008, .12]].map(r => ({ x: 0, y: r[0], z: r[2], rx: r[1], rz: r[1] })), h ? 8 : 5); },   // 5 pony tail
    (g, h) => hairShell(g, h, a => 2.15 - 1.12 * Math.pow(fr(a), 2), .040, q => { const b = Math.sin(q[0] * 19) * Math.sin(q[1] * 17 + 1) * Math.sin(q[2] * 18 + 2) * .012; return [q[0] * b, q[1] * b, q[2] * b]; }),   // 6 curls
    (g, h) => hairShell(g, h, a => 2.0 - 1.25 * Math.pow(fr(a), 1.5), .010, null, 3, a => 1.18 - .1 * fr(a)),   // 7 balding
    (g, h) => { hairShell(g, h, a => 2.75 - 1.62 * Math.pow(fr(a), 5), .017, (q, p, t) => q[1] < -.2 ? [q[0] * .02, -.022 * t, q[2] * .01] : [0, 0, 0], 4); const F = (r, k) => ({ x: 0, y: r[0], z: r[2], rx: r[1], rz: r[3], lb: B0(4, k) }); g.tube([F([.60, .076, .010, .078], 1), F([.53, .078, .004, .080], 1), F([.47, .128, -.004, .102], 1), F([.40, .150, -.006, .124], 1), F([.33, .10, -.018, .114], .95)], h ? 14 : 8, false); },   // 8 headscarf
    (g, h) => { hairShell(g, h, a => 1.95 - .75 * Math.pow(fr(a), 1.6), .010); hairShell(g, h, () => 1.12, .022, null, 4); g.lb = BH(4); g.box(0, .745, -.135, .13, .010, .095); },          // 9 cap
    (g, h) => { hairShell(g, h, a => 2.0 - 1.0 * Math.pow(fr(a), 1.8), .014); g.lb = BH(3); for (const s of [-1, 1]) g.tube([[.70, .014, .088], [.67, .027, .108], [.60, .026, .116], [.53, .008, .112]].map(r => ({ x: s * r[2], y: r[0], z: .02, rx: r[1], rz: r[1] })), 6); }   // 10 pigtails
  ];
  const EXTRA = {
    biyik(g) { g.lb = BH(3); for (const s of [-1, 1]) g.tube([{ x: s * .002, y: .6535, z: -.108, rx: .006, rz: .006 }, { x: s * .016, y: .650, z: -.106, rx: .009, rz: .007 }, { x: s * .031, y: .640, z: -.096, rx: .004, rz: .005 }], 6); },
    gozluk(g) { g.set({ lb: BH(8), col: lin('#1a1c20') }); for (const s of [-1, 1]) { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = (t, r) => [s * .033 + Math.cos(t) * r * 1.12, .702 + Math.sin(t) * r, -.1075]; g.face([P(a, .0195), P(b, .0195), P(b, .0235), P(a, .0235)], [0, 0, -1]); } g.box(s * .073, .706, -.055, .004, .006, .105); } g.box(0, .706, -.1085, .022, .005, .004); },
    kulaklik(g) { g.set({ lb: BH(8), col: lin('#e8eaec') }); for (const s of [-1, 1]) g.ell(s * .101, .685, .006, .019, .034, .031, 8, 5); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI, b = (i + 1) / 10 * Math.PI, P = (t, z) => [Math.cos(t) * .100, .70 + Math.sin(t) * .125, z]; g.face([P(a, -.004), P(b, -.004), P(b, .018), P(a, .018)], [0, 1, 0]); } },
    gazete(g) { const W = .25, H = .165, R = this.R.news; g.set({ lb: B0(8), col: [1, 1, 1] }); const p = (u, v) => [u * W, .295 + v * H, -.40 - Math.abs(u) * -.075 + v * .05]; const m = (R[0] + R[2]) / 2; for (const b of [0, 1]) for (const s of [-1, 1]) { const q = s < 0 ? [p(-1, -1), p(0, -1), p(0, 1), p(-1, 1)] : [p(0, -1), p(1, -1), p(1, 1), p(0, 1)], left = (s < 0) !== !b, a = left ? R[0] : m, c = left ? m : R[2]; for (const k of q) k[2] += b * .004; g.face(q, [s * .28, .2, b ? .93 : -.93], b ? [a, R[1], c, R[3]] : [c, R[1], a, R[3]]); } },
    kitap(g) { g.set({ lb: B0(8), col: lin('#f1ece0') }); for (const s of [-1, 1]) { g.box(s * .058, .15, -.315, .112, .165, .010); } g.set({ lb: B0(4) }); g.box(0, .15, -.323, .235, .172, .005); },
    dizustu(g) { const R = this.R.lap; g.set({ lb: [0, 0, 0, 8], col: lin('#aab2b9') }).box(0, .152, -.34, .31, .014, .20); g.box(0, .245, -.46, .31, .19, .010); g.set({ col: [1, 1, 1] }).face([[-.145, .163, -.452], [.145, .163, -.452], [.145, .333, -.452], [-.145, .333, -.452]], [0, 0, 1], R); g.set({ col: DARK }).face([[-.13, .1605, -.27], [.13, .1605, -.27], [.13, .1605, -.41], [-.13, .1605, -.41]], [0, 1, 0]); g.set({ col: lin('#cfd4d8') }).box(0, .135, -.36, .42, .018, .26); },
    telefon(g) { g.set({ lb: [3, 1, 1, 8], col: BLACK }).box(.183, .42 - .635, -.022, .072, .145, .009); g.set({ col: lin('#9fd0ff') }).face([[.150, .42 - .70, -.0165], [.216, .42 - .70, -.0165], [.216, .42 - .57, -.0165], [.150, .42 - .57, -.0165]], [0, 0, 1]); },
    battaniye(g) { const s0 = g.len, i0 = g.i.length, nx = 8, nz = 8; for (let j = 0; j <= nz; j++) for (let k = 0; k <= nx; k++) { const u = k / nx * 2 - 1, v = j / nz, up = sstep(.5, 1, v), w = .20 + .02 * Math.sin(v * 9); g.lb = [0, up, 0, 4]; const y = v < .5 ? .11 - .10 * Math.pow(Math.abs(u), 3) : lerp(.11, .33, (v - .5) * 2) - .05 * u * u, z = v < .5 ? lerp(-.50, -.15, v * 2) : -.15 - .02 * Math.sin((v - .5) * 6); g.v(u * w, y + Math.sin(u * 7 + v * 5) * .006, z + up * .06 * u * u); } for (let j = 0; j < nz; j++) for (let k = 0; k < nx; k++) { const a = s0 + j * (nx + 1) + k; g.quad(a, a + 1, a + nx + 2, a + nx + 1); } g.smooth(s0, i0); },
    yastik(g) { g.set({ lb: B0(8), col: lin('#7f93a6') }); for (let i = 0; i < 9; i++) { const a = -2.3 + i / 9 * 4.6, b = -2.3 + (i + 1) / 9 * 4.6, m = (a + b) / 2; g.ell(Math.sin(m) * .085, .545, Math.cos(m) * .078 + .006, .036, .036, .036, 6, 4); } },
    fular(g) { g.lb = B0(4); g.tube([{ x: 0, y: .470, z: .001, rx: .102, rz: .076 }, { x: 0, y: .500, z: .001, rx: .078, rz: .074 }, { x: 0, y: .520, z: .001, rx: .064, rz: .066 }], 14, false); g.ell(0, .470, -.088, .024, .020, .016, 8, 5); for (const s of [-1, 1]) { g.lb = B0(4, .95); g.tube([{ x: s * .008, y: .470, z: -.092, rx: .010, rz: .008 }, { x: s * .024, y: .42, z: -.108, rx: .020, rz: .006 }, { x: s * .034, y: .375, z: -.121, rx: .024, rz: .005 }], 6); } g.lb = B0(8, .9); g.col = MOON; g.ell(-.075, .375, -.118, .012, .012, .006, 8, 4); },
    etek(g) { g.tube([{ x: 0, y: .02, z: 0, rx: .172, rz: .124, lb: B0(2, 0) }, { x: 0, y: -.12, z: 0, rx: .182, rz: .135 }, { x: 0, y: -.32, z: 0, rx: .172, rz: .130 }, { x: 0, y: -.45, z: 0, rx: .165, rz: .125 }], 14, true); },
    kep(g) { g.lb = BH(2); g.tube([{ x: 0, y: .775, z: .012, rx: .080, rz: .088 }, { x: 0, y: .820, z: .018, rx: .084, rz: .090 }, { x: 0, y: .832, z: .020, rx: .060, rz: .064 }], 14); g.lb = BH(4); g.tube([{ x: 0, y: .772, z: .011, rx: .0825, rz: .0905 }, { x: 0, y: .784, z: .013, rx: .0835, rz: .0915 }], 14, false); },
    yelek(g) { g.set({ lb: B0(8, .8), col: lin('#ffcf2e') }); g.tube([{ x: 0, y: .13, z: 0, rx: .185, rz: .140 }, { x: 0, y: .30, z: 0, rx: .195, rz: .145 }, { x: 0, y: .42, z: 0, rx: .175, rz: .122 }, { x: 0, y: .485, z: 0, rx: .080, rz: .080 }], 12, false); g.set({ col: lin('#d8442c') }).box(.07, .33, -.145, .03, .06, .02); }
  };
  const SKIN = ['#f3cfb3', '#e8b893', '#dba67e', '#c98f66', '#a86f49', '#7d4e33', '#5a3825', '#efc5a4'], HAIRC = ['#17120f', '#241912', '#3a2618', '#5a3a20', '#8a5a2c', '#c49a55', '#5b2d1b', '#0f0d0d'], GREYH = ['#d9d9d6', '#b9b9b8', '#8f8f90'],
    TOPS = ['#c8553d', '#2f6f8f', '#e6d9c2', '#4d7a57', '#7a4a78', '#30363d', '#d9a441', '#f0f0ec', '#8f2f3a', '#5a7fb0', '#9db4a0', '#d98c9a', '#20405c', '#b7603a'], BOT = ['#2b3a4d', '#1f2328', '#6b5a45', '#3d4f63', '#8a7a62', '#4a3b34', '#23303c'], SCARF = ['#a4574b', '#4d7078', '#cdb78e', '#75607c', '#46604c', '#cfa39a', '#2d465e', '#ddd6c8'];

  // ------------------------------------------------------------ the cabin
  let boardP = -1;
  function make(type) {
    const L = Object.assign({}, LAY[type] || LAY.b738); L.zA = L.z0 - .92; L.zB = L.z0 + (L.rows - 1) * L.pitch + .75; L.nW = Math.floor((L.zB - L.zA - .3) / L.wp); L.zW = L.zA + (L.zB - L.zA - L.nW * L.wp) / 2;
    L.blocks = []; for (const x of L.x) { const b = L.blocks[L.blocks.length - 1]; if (b && x - b[b.length - 1] < .6) b.push(x); else L.blocks.push([x]); }
    const rowZ = r => L.z0 + (r - L.r0) * L.pitch, wide = L.aisles.length > 1, fl = L.fl, yw = fl + 1.06, nc = L.x.length, N = L.rows * nc, EX = 12, NP = N + EX, group = new THREE.Group(); group.name = 'kabin';
    // window camera: the window nearest to the chosen row (just behind the wing), looking out and slightly forward over flaps, spoilers and wing tip
    let eyeZ = 0; { let best = 9; for (const row of [L.winRow, L.winRow + 1, L.winRow - 1, L.winRow + 2]) for (let k = 0; k < L.nW; k++) { const w = L.zW + (k + .5) * L.wp, e = w + .075, z = rowZ(row), d = Math.max(0, z - .27 - e, e - z + .02) + .01 * Math.abs(row - L.winRow); if (d < best) { best = d; L.eyeRow = row; L.eyeW = w; eyeZ = clamp(e, z - .28, z - .01); } } L.winRow = L.eyeRow; }
    const A = makeAtlas(L), carpet = carpetTex(), disp = [A.t, carpet];

    // textures written by the program: window shades, people
    const shD = new Uint8Array(L.nW * 2 * 4).fill(255), shT = new THREE.DataTexture(shD, L.nW, 2, THREE.RGBAFormat); shT.minFilter = shT.magFilter = THREE.NearestFilter; shT.needsUpdate = true;
    const PW = 12, D = new Float32Array(PW * NP * 4), pT = new THREE.DataTexture(D, PW, NP, THREE.RGBAFormat, THREE.FloatType); pT.minFilter = pT.magFilter = THREE.NearestFilter; pT.generateMipmaps = false; pT.needsUpdate = true; disp.push(shT, pT);
    const U = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(0, 0, 0) }, uDay: { value: new THREE.Color(1, 1, 1) }, uCab: { value: new THREE.Color(.8, .8, .8) }, uMood: { value: new THREE.Color(.1, .1, .2) }, uGlow: { value: new THREE.Color(0, 0, 0) }, uEye: { value: new THREE.Vector3() }, uWinA: { value: new THREE.Vector4(L.wp, L.zW, L.nW, yw) }, uWinB: { value: new THREE.Vector4(L.wa * .84, L.wb * .85, Math.sqrt(L.R * L.R - yw * yw) + .06, 0) }, uShade: { value: shT }, uFl: { value: fl }, uBelt: { value: 1 }, uDark: { value: 0 }, uTime: { value: 0 }, uSway: { value: 0 }, uPax: { value: pT }, uPaxS: { value: new THREE.Vector2(PW, NP) }, uRain: { value: 0 }, uSpd: { value: 0 }, uOff: { value: new THREE.Vector3() } };
    const mats = [], mat = (defs, map, gloss = .25, o = {}) => { const m = new THREE.ShaderMaterial(Object.assign({ vertexShader: defs.PAX ? PVERT : VERT, fragmentShader: o.frag || (defs.PAX ? PFRAG : FRAG), uniforms: Object.assign({ map: { value: map }, uGloss: { value: gloss } }, U), defines: defs, side: THREE.DoubleSide, toneMapped: false }, o.p || {})); mats.push(m); return m; };
    const mk = (g, m, inst) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; group.add(o); if (inst) o.visible = false; return o; };
    const T0 = shell(L, A); mk(T0.g.build(), mat({}, A.t, .30)); mk(T0.floor.build(), mat({ MAPPED: 1 }, carpet, 0)); mk(T0.curt.build(), mat({ CURT: 1, TWO: 1 }, A.t, .04));
    // shades (one instance per window)
    { const g = new Geo(), n = 20, s = L.wa * .93, b = L.wb * .94, X = y => Math.sqrt(L.R * L.R - y * y) + .035; g.col = lin('#dcd9cf'); const m = g.v(X(yw), yw, 0, -1, 0, 0), p = []; for (let i = 0; i < n; i++) { const t = i / n * 6.28318, c = Math.cos(t), q = Math.sin(t), k = Math.pow(Math.pow(Math.abs(c), 2.8) + Math.pow(Math.abs(q), 2.8), -1 / 2.8); p.push(g.v(X(yw + q * k * b), yw + q * k * b, c * k * s, -1, 0, 0)); } p.forEach((a, i) => g.i.push(m, a, p[(i + 1) % n])); const G = g.inst(false, { iPos: [3, L.nW * 2] }), a = G.attributes.iPos.array; for (let k = 0; k < L.nW * 2; k++) { a[k * 3] = L.zW + ((k >> 1) + .5) * L.wp; a[k * 3 + 1] = k & 1 ? 1 : -1; a[k * 3 + 2] = k >> 1; } G.instanceCount = L.nW * 2; mk(G, mat({ SHUT: 1 }, A.t, .15)); }
    const seatI = { iPos: [4, N] }, mSeat = mat({ SEAT: 1 }, A.t, .16), mSh = mk(seatHi(A.R).inst(false, seatI), mSeat, 1), mSl = mk(seatLo(A.R).inst(false, seatI), mSeat, 1), mTray = mk(trayGeo(L.pitch).inst(false, seatI), mSeat, 1);
    // seat-back screens
    const ife = document.createElement('canvas'); ife.width = 1024; ife.height = 288; const ix = ife.getContext('2d'), iT = new THREE.CanvasTexture(ife); iT.generateMipmaps = false; iT.minFilter = THREE.LinearFilter; disp.push(iT);
    const mScr = mk(screenGeo().inst(false, { iPos: [4, N], iCell: [1, N] }), mat({ SEAT: 1, CELL: 1, MAPPED: 1, SCREEN: 1 }, iT, .5));
    // people meshes
    const mP = mat({ PAX: 1 }, A.t), pm = (g) => { const o = mk(g.inst(true, { iId: [1, NP] }), mP, 1); return o; };
    const bodyH = pm(bodyGeo(true)), bodyL = pm(bodyGeo(false)), hairH = HAIR.map(f => { const g = new Geo(); f(g, true); return pm(g); }), hairL = HAIR.map(f => { const g = new Geo(); f(g, false); return pm(g); }), ex = {}; EXTRA.R = A.R; for (const k in EXTRA) if (k !== 'R') { const g = new Geo(); EXTRA[k](g); ex[k] = pm(g); }
    // trolley
    const cart = (() => { const g = new Geo(); g.set({ col: lin('#c4cbd0') }).rbox(0, .52, 0, .30, .90, .78, .02); g.set({ col: [1, 1, 1] }); for (const s of [-1, 1]) { g.face([[-s * .145, .08, s * .392], [s * .145, .08, s * .392], [s * .145, .95, s * .392], [-s * .145, .95, s * .392]], [0, 0, s], A.R.cart); g.face([[s * .152, .1, s * .37], [s * .152, .1, -s * .37], [s * .152, .93, -s * .37], [s * .152, .93, s * .37]], [s, 0, 0], A.R.cart); }
      g.set({ col: STEEL }).rbox(0, .985, 0, .32, .035, .80, .012); g.set({ col: lin('#46515a') }).box(0, 1.03, .40, .28, .02, .02); for (const x of [-.12, .12]) for (const z of [-.33, .33]) g.set({ col: DARK }).cyl(x, 0, z, .035, .035, .06, 7);
      const r = rng(5), bc = ['#e8a33a', '#c9412e', '#3f8f5b', '#e9eef2', '#7a2b44', '#d8d9cf', '#3c74a8']; for (let i = 0; i < 9; i++) { const x = -.10 + (i % 3) * .10, z = -.32 + (i / 3 | 0) * .10; g.set({ col: lin(bc[i % 7]) }).cyl(x, 1.0, z, .034, .034, .15 + r() * .05, 8).cyl(x, 1.17, z, .028, .012, .05, 8); g.set({ col: i & 1 ? CORAL : WHITE }).cyl(x, 1.22, z, .013, .013, .02, 6); }
      for (let i = 0; i < 4; i++) g.set({ col: WHITE }).cyl(-.09 + (i % 2) * .08, 1.0, .10 + (i >> 1) * .09, .027, .036, .12 + r() * .10, 9); g.set({ col: STEEL }).cyl(.09, 1.0, .13, .048, .040, .20, 10); g.set({ col: BLACK }).cyl(.09, 1.2, .13, .040, .020, .03, 10); g.set({ col: CORAL }).box(.07, 1.02, .28, .12, .04, .12); g.set({ col: lin('#c98a4b') }).box(-.07, 1.03, .29, .13, .06, .13);
      return mk(g.build(), mat({ MOVE: 1 }, A.t, .4)); })(); cart.visible = false;
    const pane = mk(T0.pane.build(), mat({}, A.t, 0, { frag: PANE, p: { transparent: true, depthWrite: false } })); pane.renderOrder = 5;

    // ---------------------------------------------------------- casting: who sits where
    const seed = rng((type.charCodeAt(0) * 97 + (has(FLTof()) ? String(FLTof().no || '').length * 31 + (FLTof().dep * 60 | 0) : 5)) >>> 0), P = [], bySeat = new Array(NP).fill(null), pick = a => a[seed() * a.length | 0];
    const eyeSeat = (L.winRow - L.r0) * nc + (nc - 1), aisX = L.aisles[L.aisles.length - 1];
    function person(seat, o) {
      const p = { seat, row: seat < N ? L.r0 + (seat / nc | 0) : 0, x: 0, z: 0, s: 1, seated: 1, hair: 0, ex: [], act: 'otur', t: seed() * 9, ph: seed() * 6.28, sl: seed(), br: seed(), sp: .8 + seed() * .5, cur: new Float32Array(24), to: new Float32Array(24), next: 0, w: 0 }; Object.assign(p, o);
      const y = p.yas = p.yas === undefined ? 34 : p.yas, k = p.kad, old = y > 62, kid = y < 13;
      p.s = kid ? lerp(.55, .86, y / 13) : (k ? .955 : 1.02) * (.96 + seed() * .08) * (old ? .97 : 1); p.gir = kid ? 1.02 : .92 + seed() * .28 + (old || y > 45 ? .08 : 0); p.hs = kid ? lerp(1.34, 1.08, y / 13) : 1.0;
      const c = p.col = {}; c.skin = lin(p.skin || (seed() < .78 ? pick(SKIN.slice(0, 4).concat(SKIN[7])) : pick(SKIN))); c.top = lin(p.top || pick(TOPS)); c.bot = lin(p.bot || pick(BOT)); c.hair = lin(p.hairC || (old ? pick(GREYH) : y > 48 && seed() < .5 ? GREYH[2] : pick(HAIRC))); c.acc = lin(p.acc || (seed() < .5 ? pick(TOPS) : '#f0f0ec'));
      if (p.style === undefined) p.hair = kid ? (k ? pick([2, 5, 10, 10]) : pick([0, 1, 9])) : k ? (old && seed() < .5 ? pick([4, 2, 8]) : seed() < .2 ? 8 : pick([2, 3, 3, 4, 5, 6])) : (y > 45 && seed() < .45 ? 7 : pick([0, 0, 1, 1, 6, 9])); else p.hair = p.style;
      if (p.hair === 8 && !p.acc) c.acc = lin(pick(SCARF)); if (!k && !kid && !p.crew) { const r = seed(); if (r < .34) p.sakal = r < .20 ? 2 : 1; else if (r < .46 || (old && r < .7)) p.ex.push('biyik'); } if (!kid && !p.crew && seed() < (old ? .6 : .22)) p.ex.push('gozluk');
      bySeat[seat] = p; P.push(p); return p;
    }
    function FLTof() { return typeof FLT !== 'undefined' ? FLT : null; }
    const list = (FLTof() && Array.isArray(FLTof().pax)) ? FLTof().pax : null, taken = new Set([eyeSeat]);
    const TRAIT = q => { const t = [q.tip, q.miz, q.grup].filter(Boolean).join(' ').toLocaleLowerCase('tr'); return /bebek/.test(t) ? 'bebek' : /iş|laptop|bilgisayar/.test(t) ? 'is' : /gazete/.test(t) ? 'gazete' : /kitap|öğrenci/.test(t) ? 'kitap' : /uyku|uyu/.test(t) ? 'uyku' : /kork|gergin|ilk/.test(t) ? 'korkak' : /müzik/.test(t) ? 'muzik' : /neşeli/.test(t) ? 'sohbet' : /meraklı|heyecan/.test(t) ? 'pencere' : ''; };
    // the flight lists up to 60 named passengers; the remaining occupied seats of the shown rows get anonymous ones
    const F0 = FLTof(), full = F0 && F0.nPax ? clamp(F0.nPax / ((AC[type] || AC.b738).seats), 0, 1) : .86, seatOf = q => q.koltuk || q.seat, named = (list || []).filter(q => q && seatOf(q)), src = named.concat(Array.from({ length: Math.max(0, Math.round(N * full) - named.filter(q => { const n = parseInt(seatOf(q), 10); return n >= L.r0 && n < L.r0 + L.rows; }).length) }, () => null)), order = Array.from({ length: N }, (_, i) => i).sort(() => seed() - .5); let oi = 0;
    for (const q of src) {
      let seat = -1; if (q) { const m = /^(\d+)\s*([A-Z])/i.exec(seatOf(q)); if (m) { const c = L.L.indexOf(m[2].toUpperCase()), r = +m[1] - L.r0; if (r < 0 || r >= L.rows) continue; seat = r * nc + (c < 0 ? 0 : c); if (c < 0) while (taken.has(seat) && seat % nc < nc - 1) seat++; } }
      if (seat < 0) { while (oi < N && taken.has(order[oi])) oi++; if (oi >= N) break; seat = order[oi++]; } if (taken.has(seat)) continue; taken.add(seat);
      const yas = q && q.yas !== undefined ? +q.yas : seed() < .10 ? 3 + seed() * 9 | 0 : 18 + Math.pow(seed(), 1.3) * 62 | 0, kad = q && (q.cins || q.c) ? /^[kf]/i.test(q.cins || q.c) : seed() < .5; person(seat, { ref: q, yas: Math.max(2, yas), kad, tr: q ? TRAIT(q) : '' });
    }
    // some characters are always near the cameras so that the cabin feels alive
    const cast = (row, col, o) => { const st = (row - L.r0) * nc + clamp(col, 0, nc - 1); if (row < L.r0 || row >= L.r0 + L.rows || st === eyeSeat) return; const old = bySeat[st]; if (old) P.splice(P.indexOf(old), 1); person(st, Object.assign({ ref: old && old.ref }, o)); };
    if (P.length > 8) {
      const r = L.aisRow, m = wide ? nc - 4 : 2, q = wide ? nc - 3 : 3; cast(r - 2, m, { yas: 74, kad: true, style: 4, hairC: '#d9d9d6', top: '#7a4a78', acc: '#c65a4a', tr: 'nine' }); cast(r - 1, q, { yas: 58, kad: false, style: 7, top: '#30363d', tr: 'gazete' }); cast(r - 3, q, { yas: 36, kad: true, style: 2, top: '#f0f0ec', tr: 'is' });
      cast(r + 1, m, { yas: 31, kad: true, style: 8, top: '#4d7a57', acc: '#e2c89a', tr: 'anne' }); cast(r - 4, m, { yas: 7, kad: false, style: 1, top: '#d9a441', tr: 'cocuk' }); cast(r + 1, q, { yas: 24, kad: false, style: 0, top: '#c8553d', tr: 'muzik' }); cast(r - 2, q, { yas: 9, kad: true, style: 10, top: '#d98c9a', tr: 'cocuk' });
      // the first rows are the ones that face the 'yolcu' camera
      const f = L.r0; cast(f, m, { yas: 33, kad: true, style: 3, hairC: '#3a2618', top: '#2f6f8f', tr: 'sohbet' }); cast(f, q, { yas: 41, kad: false, style: 1, top: '#e6d9c2', tr: 'kitap' }); cast(f, q + 1, { yas: 38, kad: true, style: 8, top: '#5a7fb0', acc: '#ddd6c8', tr: 'sohbet' }); cast(f, m - 1, { yas: 8, kad: true, style: 10, top: '#d98c9a', tr: 'cocuk' });
      cast(f + 1, m, { yas: 70, kad: false, style: 7, hairC: '#d9d9d6', top: '#4d7a57', tr: '' }); cast(f + 1, q, { yas: 27, kad: true, style: 5, hairC: '#8a5a2c', top: '#d9a441', tr: 'korkak' }); cast(f + 2, m, { yas: 24, kad: false, style: 6, top: '#c8553d', tr: 'muzik' }); cast(f + 2, q, { yas: 52, kad: false, style: 0, top: '#30363d', tr: 'uyku' });
      cast(L.winRow, nc - 2, { yas: 66, kad: false, style: 0, hairC: '#b9b9b8', top: '#5a7fb0', tr: '' }); cast(L.winRow - 1, nc - 1, { yas: 28, kad: true, style: 3, tr: 'pencere' });
    }
    for (const p of P) { if (!p.tr) { const r = seed(); p.tr = p.yas < 13 ? 'cocuk' : r < .13 ? 'muzik' : r < .24 ? 'telefon' : r < .33 ? 'kitap' : r < .38 ? 'gazete' : r < .45 ? 'is' : r < .60 ? 'uyku' : r < .68 ? 'korkak' : r < .80 ? 'sohbet' : ''; } if (p.tr === 'muzik' && p.hair !== 6 && p.hair !== 8 && p.hair !== 9) p.ex.push('kulaklik'); if (p.tr === 'uyku' && seed() < .5) p.ex.push('yastik'); p.brave = p.tr === 'korkak' ? .25 : p.yas < 13 ? .9 : .4 + seed() * .6; }
    const mother = P.find(p => p.tr === 'anne'), baby = mother && person(N, { yas: 1, kad: true, style: 1, top: '#ffe3a0', bot: '#ffe3a0', acc: '#ff8f70', tr: 'bebek' }); if (baby) { baby.row = mother.row; baby.s = .40; baby.hs = 1.55; baby.gir = 1.25; }
    // cabin crew: night-blue uniform, coral scarf, pill-box hat
    const crew = [person(N + 1, { crew: 1, yas: 29, kad: true, style: 4, skin: '#efc5a4', hairC: '#3a2618', top: '#143653', bot: '#102c45', acc: '#ff6b4a' }), person(N + 2, { crew: 1, yas: 32, kad: false, style: 1, skin: '#dba67e', hairC: '#17120f', top: '#143653', bot: '#102c45', acc: '#ff6b4a' })]; crew[0].ex = ['etek', 'kep', 'fular']; crew[1].ex = ['fular']; for (const c of crew) { c.gir = .95; c.brave = 1; c.seated = 0; c.pos = 0; c.z = L.zA - 1; c.walk = 0; }

    // static columns of the people texture
    const put = (i, t, a, b, c, d) => { const k = (i * PW + t) * 4; D[k] = a; D[k + 1] = b; D[k + 2] = c; D[k + 3] = d; };
    for (const p of P) { const c = p.col, i = p.seat; put(i, 6, ...c.skin, 0); put(i, 7, ...c.top, .3); put(i, 8, ...c.bot, 0); put(i, 9, ...c.hair, 0); put(i, 10, ...c.acc, p.gir); put(i, 11, p.hs, 0, 1, p.crew || p.tr === 'bebek' ? 0 : p.sl < .45 ? (p.sakal || 0) * 10 : 1 + (p.sl * 40 | 0) % 4 + (p.sakal || 0) * 10); }

    // ---------------------------------------------------------- level of detail and instance lists
    let lodZ = 1e9, dirty = true; const wantLod = z => { if (Math.abs(z - lodZ) > .7) { lodZ = z; dirty = true; } };
    const fill = (m, l) => { const a = m.geometry.attributes.iId; for (let i = 0; i < l.length; i++) a.array[i] = l[i]; a.needsUpdate = true; m.geometry.instanceCount = l.length; m.visible = l.length > 0; };
    const fillS = (m, l, cell) => { const a = m.geometry.attributes.iPos; l.forEach((s, i) => { a.array[i * 4] = L.x[s % nc]; a.array[i * 4 + 1] = fl; a.array[i * 4 + 2] = L.z0 + (s / nc | 0) * L.pitch; a.array[i * 4 + 3] = s; }); a.needsUpdate = true; if (cell) { const c = m.geometry.attributes.iCell; l.forEach((s, i) => { c.array[i] = cell(s); }); c.needsUpdate = true; } m.geometry.instanceCount = l.length; m.visible = l.length > 0; };
    const cellOf = s => { const p = bySeat[s], h = (s * 7919) % 13; if (st.safety) return 7; return p && p.tr === 'cocuk' ? (h & 1 ? 5 : 2) : [0, 1, 2, 0, 4, 3, 1, 0, 2, 6, 4, 0, 1][h]; };
    const nearZ = z => lodZ < L.zA + 1.5 ? z < lodZ + 3.6 : z < lodZ + 1.0 && z > lodZ - st.reach;
    // rows that cannot be in the picture (behind the camera, or far to the side while looking out) are not drawn
    let face = 9, qual = -1; const vf = new THREE.Vector3(), hid = z => face < 0 ? z > lodZ + 2.2 : face === 1 ? z < lodZ - 2.2 : face === 0 && Math.abs(z - lodZ) > 9.5;
    const facing = f => { const n = f.z < -.85 ? -1 : f.z > .85 ? 1 : Math.abs(f.z) < .5 ? 0 : 2; if (n !== face || qual !== V_q()) { face = n; qual = V_q(); dirty = true; } };
    function lists() {
      dirty = false; const hi = [], lo = [], reach = st.reach = V_q() > 1 ? 4.4 : V_q() > 0 ? (wide ? 2.3 : 2.75) : 1.9; for (let s = 0; s < N; s++) { const z = L.z0 + (s / nc | 0) * L.pitch; if (!hid(z)) (nearZ(z) ? hi : lo).push(s); } fillS(mSh, hi); fillS(mSl, lo); fillS(mScr, hi.concat(lo), cellOf); fillS(mTray, P.filter(p => p.tray && p.w < .5).map(p => p.seat));
      const BH = [], BL = [], hh = HAIR.map(() => []), hl = HAIR.map(() => []), E = {}; for (const k in ex) E[k] = [];
      for (const p of P) { if (p.off || p.seat === eyeSeat || !p.crew && p.w < .5 && hid(L.z0 + (p.row - L.r0) * L.pitch)) continue; const h = p.crew || p.w > .5 || nearZ(p.z - .1); (h ? BH : BL).push(p.seat); (h ? hh : hl)[p.hair].push(p.seat); for (const e of p.ex) if (h || e === 'fular' || e === 'etek' || e === 'kep') E[e].push(p.seat); if (p.prop && ex[p.prop] && (h || p.prop === 'gazete' || p.prop === 'dizustu')) E[p.prop].push(p.seat); }
      fill(bodyH, BH); fill(bodyL, BL); hairH.forEach((m, i) => fill(m, hh[i])); hairL.forEach((m, i) => fill(m, hl[i])); for (const k in ex) fill(ex[k], E[k]);
    }
    const V_q = () => typeof V !== 'undefined' && V.q !== undefined ? V.q : 1;

    // ---------------------------------------------------------- state machine of the cabin
    const st = { t: 0, ph: '', phT: 0, td: null, tdT: 1e9, mood: 0, clap: 0, scare: 0, safety: false, board: 1, svc: 0, svcDir: -1, svcZ: 0, ifeT: 0, reach: 2.7, shT: 0, k: 0, k0: 0, rol: 0, nz: 1, jol: 0, cabL: new Float32Array(6), first: true, chime: 0 };
    const shade = new Float32Array(L.nW * 2), shGoal = new Float32Array(L.nW * 2);
    function shades(all) { const night = WXv('night', 0) > .5; for (let k = 0; k < shade.length; k++) { const s = k >= L.nW, z = L.zW + (k % L.nW + .5) * L.wp, eye = s && Math.abs(z - L.eyeW) < L.wp * 1.4, r = rng(k * 91 + 7)(); shGoal[k] = all || eye ? 1 : r < .16 ? .0 : r < .34 ? .45 : r < .44 ? .7 : night && r < .7 ? 0 : 1; } }
    const WXv = (k, d) => typeof WX !== 'undefined' && WX[k] !== undefined ? WX[k] : d;
    const q0 = new THREE.Quaternion(), v0 = new THREE.Vector3(), CRZ = { 'tırmanış': 1, 'seyir': 1, 'alçalma': 1 };

    /** choose what a passenger does now. Fills p.to: 0 head yaw 1 head pitch 2 head roll 3 torso pitch 4 torso roll 5 torso yaw 6,7 shoulders 8,9 out 10,11 elbows 12,13 in 14 eyes closed 15 smile 16 mouth 17 brows */
    function think(p, S) {
      const t = p.to, ph = st.ph, x = L.x[p.seat % nc] || 0, side = Math.sign(x) || 1, win = Math.abs(x) > L.R - .55, cruise = ph === 'seyir', low = ph === 'kalkış' || ph === 'yaklaşma' || ph === 'iniş' || (S.ra < 4000 && !S.gnd), r = Math.random(), set = (...a) => { for (let i = 0; i < a.length; i++) t[i] = a[i]; };
      const out = -side * (win ? 1.05 : .85), sit = (hy = 0, hp = 0) => set(hy, hp, 0, .13, 0, 0, .16, .16, .06, .06, 1.05, 1.05, .52, .52, 0, .35, 0, 0); let a = 'otur', prop = ''; p.next = st.t + 1.5 + r * 5;
      const rough = st.k, fear = clamp((rough - .20) * 1.5 - p.brave * .8 + (S.warn && (S.warn.stall || S.warn.pullup) ? .5 : 0) + (Math.abs(S.rol) > 38 ? .4 : 0) + p.fear0(), 0, 1.4);
      if (S.crash) { a = 'siper'; set(0, -.55, 0, -.75, 0, 0, 1.75, 1.75, .1, .1, 1.5, 1.5, .5, .5, 1, -.6, .1, 1); p.next = st.t + 2; }
      else if (st.scare > 0 && p.sl > .12) { p.next = st.t + .8 + r; if (p.sl < .45) { a = 'yuz'; set((r - .5) * .3, -.15, 0, -.05, 0, 0, .95, .95, .05, .05, 2.05, 2.05, .62, .62, 0, -.8, .9, 1); } else { a = 'tutun'; set((r - .5) * .8, .12, 0, .16, 0, 0, .05, .05, .20, .20, 1.40, 1.40, -.05, -.05, 0, -.9, p.sl > .7 ? .8 : .2, 1); } if (p.tr === 'bebek') t[16] = 1; }
      else if (st.clap > 0 && p.sl > .06 && p.tr !== 'bebek') { a = 'alkis'; const j = p.sl > .93 && p.yas < 50; j ? set((r - .5) * .7, .15, 0, .05, 0, 0, 2.6, 2.6, .25, .25, .35, .35, .2, .2, 0, 1, .7, .6) : set((r - .5) * .9, .05, 0, .06, 0, 0, .92, .92, .02, .02, 1.72, 1.72, .60, .60, 0, 1, p.sl > .6 ? .45 : 0, .3); p.next = st.t + .8 + r; }
      else if (fear > .45 && p.tr !== 'bebek') { a = 'tutun'; set((r - .5) * .6, .06, 0, .15, 0, 0, .06, .06, .17, .17, 1.38, 1.38, -.04, -.04, fear > .9 && r < .4 ? 1 : 0, -.5 - fear * .3, fear > 1 ? .5 : .05, clamp(fear, 0, 1)); p.next = st.t + 1 + r * 2; }
      else if (p.tr === 'bebek') { sit((r - .5) * 1.6, r < .5 ? .2 : -.1); t[6] = .8 + r; t[7] = 1.2 - r * .6; t[10] = t[11] = .8; if (cruise && p.br < .6) { t[14] = 1; t[2] = .5; } t[15] = r < .75 ? 1 : -.5; }
      else if (p.tr === 'anne') { sit(0, -.42); set(0, -.42, .1, .08, 0, 0, .62, .62, .08, .08, 1.02, 1.02, .62, .62, 0, .9, 0, 0); if (r < .3) { t[0] = out * .6; t[1] = 0; } }
      else if (low && (win ? r < .85 : r < .4) && p.tr !== 'uyku' && p.tr !== 'nine') { a = 'bak'; sit(out, -.10); t[5] = out * .22; t[15] = p.tr === 'korkak' ? -.2 : .75; if (p.tr === 'cocuk' && win) { t[3] = -.05; t[side < 0 ? 6 : 7] = 1.1; } }
      else if (rough < .6 && (p.tr === 'nine' ? ph !== 'biniş' && ph !== 'park' : (cruise && (p.tr === 'uyku' || (p.ref && p.ref.durum === 'uyku') || (WXv('night', 0) > .6 && p.br > .45 && p.tr !== 'is'))))) { a = 'uyu'; const d = win ? -side : p.br > .5 ? 1 : -1; sit(d * -.12, -.22); t[2] = d * .34; t[4] = d * .05; t[14] = 1; t[15] = .1; t[16] = p.tr === 'nine' ? .22 : 0; prop = p.br > .35 || p.tr === 'nine' ? 'battaniye' : ''; p.next = st.t + 6 + r * 8; }
      else if (p.tray && p.br > .35 && p.tr !== 'is') { a = 'ye'; const u = r < .5; sit(0, -.35); t[7] = u ? .85 : .55; t[11] = u ? 1.9 : 1.0; t[13] = u ? .45 : .2; t[6] = .5; t[10] = 1.0; t[16] = u ? .25 : 0; p.next = st.t + 1.2 + r * 2; }
      else if (p.tr === 'is' && cruise) { a = 'is'; set((r - .5) * .1, -.34, 0, .02, 0, 0, .52, .52, .02, .02, 1.02, 1.02, .30, .30, 0, .05, 0, -.2); prop = 'dizustu'; if (r < .15) { t[0] = out * .6; t[1] = 0; } }
      else if (p.tr === 'gazete' && (cruise || S.gnd || CRZ[ph])) { a = 'gazete'; set((r - .5) * .35, -.18, 0, .10, 0, 0, .80, .80, .20, .20, .72, .72, .10, .10, 0, .1, 0, 0); prop = 'gazete'; }
      else if (p.tr === 'kitap') { a = 'kitap'; set((r - .5) * .15, -.42, 0, .08, 0, 0, .52, .52, .02, .02, 1.12, 1.12, .42, .42, 0, .3, 0, 0); prop = 'kitap'; }
      else if (p.tr === 'telefon') { a = 'telefon'; set((r - .5) * .1, -.45, 0, .08, 0, 0, .16, .55, .06, .02, 1.05, 1.45, .52, .42, 0, .4, 0, 0); prop = 'telefon'; }
      else if (p.tr === 'sohbet' && r < .7) { a = 'sohbet'; const d = win ? side : r < .35 ? side : -side; sit(d * .85, 0); t[5] = d * .12; t[7] = .5; t[11] = 1.3 + r; t[15] = .8; p.talk = 1; }
      else if (p.tr === 'cocuk' && r < .55) { a = 'oyna'; sit((r - .3) * 3, .1); t[3] = -.05; t[6] = r * 2; t[7] = 1.3 - r; t[15] = 1; }
      else if (p.tr === 'muzik') { sit((r - .5) * .4, .03); t[15] = .6; p.beat = 1; if (r < .5) t[14] = 1; }
      else { if (r < .30) sit(out * .9, -.05); else if (r < .75) { sit((r - .5) * .3, -.10); } else sit(side * .6, 0); if (r > .6) { t[6] = .08; t[10] = 1.36; t[12] = 0; t[8] = .15; } }
      if (p.ref && (p.ref.durum === 'kızgın' || p.ref.mem < 35) && t[15] > -.5 && a !== 'uyu') { t[15] = -.7; t[17] = -.5; }
      if (a !== 'sohbet') p.talk = 0; if (p.tr !== 'muzik') p.beat = 0; p.act = a; if (p.prop !== prop) { p.prop = prop; dirty = true; }
    }

    /** cabin crew: targets by phase */
    function crewThink(S, dt) {
      const ph = st.ph, ax = [aisX, wide ? L.aisles[0] : aisX], eyeZ = L.eyeA, inCr = ph === 'seyir' && st.k < .75 && !S.belts || (ph === 'seyir' && st.k < .5), bumpy = !inCr && ph === 'seyir';
      crew.forEach((c, i) => {
        const t = c.to; let goal = 0, seat = 0, yaw = Math.PI, stand = 1, x = ax[i], prop = ''; const set = (...a) => { for (let j = 0; j < a.length; j++) t[j] = a[j]; }, idle = () => set(Math.sin(st.t * .3 + i) * .4, 0, 0, .02, 0, 0, .10, .10, .10, .10, .95, .95, .75, .75, 0, .9, 0, 0);
        idle(); const galley = L.zA - 1.1 - i * (wide ? 0 : .5);
        if (ph === 'biniş' || ph === 'hazır' || ph === 'park' || ph === 'bitti' || !ph) { goal = i ? galley : face === 1 ? L.zA + 2.6 : L.zA + .28; if (!i) x += wide ? 0 : 0; if (!i && Math.sin(st.t * .6) > .55) { t[7] = 1.9; t[11] = .9 + Math.sin(st.t * 9) * .25; t[9] = .3; } }
        else if (ph === 'pushback' || ph === 'taksi' || ph === 'bekleme') {                                                                   // safety demonstration
          goal = wide ? eyeZ - 3.4 : i ? L.zA + (face === 1 ? 2.8 : .5) : eyeZ - 3.2; const q = (st.t * .125 + i * .0) % 6, b = q % 1, w = Math.sin(clamp(b * 1.15, 0, 1) * Math.PI); prop = 'yelek';
          if (q < 1) set(0, 0, 0, .02, 0, 0, .75, .75, .05, .05, 1.2, 1.2, .1 + w * .35, .1 + w * .35, 0, .7, 0, 0);                      // buckle
          else if (q < 2) set(0, .05, 0, .02, 0, 0, 1.45, 1.45, .10 + w * .25, .10 + w * .25, .15, .15, 0, 0, 0, .7, 0, 0);               // exits ahead of them
          else if (q < 3) set(Math.sin(b * 6.28) * .6, 0, 0, .02, 0, 0, .15, .15, 1.45 * w, 1.45 * w, .12, .12, 0, 0, 0, .7, 0, 0);       // side exits
          else if (q < 4) set(0, .2 * w, 0, .02, 0, 0, .2 + 2.6 * w, .9, .1, .05, .3, 1.9, .1, .5, 0, .4, 0, 0);                          // oxygen mask
          else if (q < 5) set(0, -.2, 0, .02, 0, 0, .5, .5, .12, .12, 1.7 - w * .3, 1.7 - w * .3, .55, .55, 0, .7, 0, 0);                 // vest
          else set(.5 * Math.sin(b * 6.28), 0, 0, .02, 0, 0, .3, 1.1, .1, .1, .9, 1.0, .7, .3, 0, .9, 0, 0);
        } else if (inCr) {
          if (i === 0) { goal = null; c.z = lerp(c.z, st.svcZ - .72, Math.min(1, dt * 3)); const sv = Math.sin(st.t * .9), sd = sv > 0 ? 1 : -1; if (Math.abs(sv) > .35 && !st.roll) set(sd * .8, -.12, 0, -.08, 0, sd * .45, sd > 0 ? .5 : .95, sd > 0 ? .95 : .5, .05, .25, .7, .7, .1, .1, 0, 1, .2, .2); else set(0, -.1, 0, -.04, 0, 0, .55, .55, .02, .02, .75, .75, .15, .15, 0, .6, 0, 0); }
          else goal = galley;
        } else if (ph === 'alçalma' && S.alt > 9000) { goal = lerp(L.zA + .5, eyeZ - 2, .5 + .5 * Math.sin(st.t * .12 + i * 2)); set(Math.sin(st.t * .8) * .8, -.15, 0, -.03, 0, 0, .1, .1, .08, .08, .3, .3, .1, .1, 0, .7, 0, 0); if (!wide && i) goal = galley; }
        else { goal = L.zA - 2.3 + .30; seat = 1; stand = 0; x = ax[i] - .30; if (!wide && i) { x = ax[0] + .32; } set(Math.sin(st.t * .25 + i * 2) * .3, .02, 0, .06, 0, 0, .10, .10, .05, .05, 1.1, 1.1, .5, .5, 0, st.scare > 0 ? -.3 : .6, 0, st.scare > 0 ? .7 : 0); if (st.clap > 0 && i === 0) set(0, 0, 0, .04, 0, 0, .7, .7, .02, .02, 1.42, 1.42, .55, .55, 0, 1, .2, .2); }
        if (st.first && goal !== null) { c.z = goal; } const dz = goal === null ? 0 : goal - c.z, v = clamp(dz, -1, 1) * .9; if (Math.abs(dz) > .03) { c.z += clamp(v, -.9, .9) * dt * (Math.abs(dz) > 3 ? 1.8 : 1); c.walk += dt * 6.5; } c.wk = approach(c.wk || 0, Math.abs(dz) > .06 || (goal === null && st.roll) ? 1 : 0, dt * 4); if (Math.abs(dz) > .4) { yaw = dz < 0 ? 0 : Math.PI; seat = 0; stand = 1; x = ax[i]; }
        c.sit = approach(c.sit === undefined || st.first ? (stand ? 0 : 1) : c.sit, stand ? 0 : 1, dt * 2); c.x = lerp(c.x || x, x, Math.min(1, dt * 4)); if (st.first) c.x = x; c.yaw = c.yaw === undefined || st.first ? yaw : c.yaw + clamp(yaw - c.yaw, -dt * 4, dt * 4); if (c.prop !== prop) { c.prop = prop; dirty = true; }
        if (!i) { const w = c.sit > .5 ? ['kep', 'fular'] : ['etek', 'kep', 'fular']; if (w.length !== c.ex.length) { c.ex = w; dirty = true; } }
      });
    }

    // per frame: smooth toward the pose, add breathing, clapping, bumps; write the texture row
    function pose(p, S, dt) {
      const c = p.cur, t = p.to, i = p.seat, k = 1 - Math.exp(-dt * (st.scare > 0 ? 7 : p.act === 'uyu' ? 1.5 : 3.6)); for (let j = 0; j < 18; j++) c[j] += (t[j] - c[j]) * (j === 14 || j === 16 ? Math.min(1, k * 2.4) : k);
      const T = st.t * p.sp + p.ph, bob = st.jol * (.6 + .4 * Math.sin(p.ph * 7)), shk = st.k > .25 ? (st.k - .2) : 0, w1 = Math.sin(st.t * 7.3 + p.ph) * shk, w2 = Math.sin(st.t * 5.1 + p.ph * 2) * shk;
      let cl = 0, cr = 0; if (p.act === 'alkis' && t[6] < 2) { const q = Math.sin(st.t * (15 + p.sp * 6) + p.ph); cl = cr = .16 * q; } else if (p.act === 'alkis') { cl = Math.sin(st.t * 9 + p.ph) * .2; cr = -cl; }
      const talk = p.talk ? Math.max(0, Math.sin(T * 5.5)) * .35 * (Math.sin(T * .7) > 0 ? 1 : 0) : 0, nod = (p.beat ? Math.sin(st.t * 6.2 + p.ph) * .06 : 0) + Math.sin(T * .9) * .012, blink = Math.sin(T * 1.9 + Math.sin(T)) > .995 ? 1 : 0, typ = p.act === 'is' ? Math.sin(st.t * 17 + p.ph) * .035 : 0;
      let x, y, z, yaw = 0, th = 1.38, kn = -1.36, th2 = th, kn2 = kn;
      if (p.crew) { const s = p.sit || 0, wk = (p.wk || 0) * (1 - s), sw = Math.sin(p.walk); x = p.x; z = p.z; yaw = p.yaw || 0; y = fl + lerp(.92 * p.s, .56, s) + Math.abs(Math.cos(p.walk)) * .012 * wk; th = th * s + sw * .42 * wk; th2 = 1.38 * s - sw * .42 * wk; kn = kn * s - Math.max(0, Math.cos(p.walk)) * .55 * wk; kn2 = -1.36 * s - Math.max(0, -Math.cos(p.walk)) * .55 * wk; if (wk > .1 && p.act !== 'x') { c[6] += (-sw * .35 - c[6]) * wk * .3; c[7] += (sw * .35 - c[7]) * wk * .3; } }
      else if (p.tr === 'bebek') { x = L.x[mother.seat % nc] + .03; z = L.z0 + (mother.seat / nc | 0) * L.pitch - .19; y = fl + .70 + Math.sin(st.t * 1.3) * .006; yaw = .5; th = 1.2; kn = -.7; th2 = 1.3; kn2 = -.8; }
      else if (p.w > .5) { const sw = Math.sin(p.walk); x = p.x; z = p.z; y = fl + .92 * p.s + Math.abs(Math.cos(p.walk)) * .014; yaw = p.yaw; th = sw * .42; th2 = -sw * .42; kn = -Math.max(0, Math.cos(p.walk)) * .6; kn2 = -Math.max(0, -Math.cos(p.walk)) * .6; c[6] = -sw * .4; c[7] = sw * .4; c[10] = c[11] = .3; c[12] = c[13] = .05; c[0] = c[1] = 0; }
      else { x = L.x[i % nc]; z = L.z0 + (i / nc | 0) * L.pitch + .035; y = fl + .565; p.x = x; p.z = z; if (p.s < .8) z -= .03; if (p.act === 'oyna') { th += Math.sin(st.t * 5 + p.ph) * .18; th2 -= Math.sin(st.t * 5 + p.ph) * .18; } }
      const sm = p.crew && !p.sit ? .3 : 1; y += Math.max(-.012, bob * .05) * sm; const lr = clamp(-st.rol * .0052, -.2, .2), lp = clamp((S.nx || 0) * -.25, -.12, .12);
      const ey = U.uEye.value, hide = (p.crew || p.w > .5) && Math.abs(x - ey.x) < .45 && Math.abs(z - ey.z) < .95;          // nobody stands inside the camera
      put(i, 0, x, y, z, hide ? 0 : p.s); put(i, 1, yaw, c[0] + w1 * .08, c[1] + nod + w2 * .07 - bob * .10, c[2] - lr * .55 + w2 * .08); put(i, 2, (p.w > .5 ? 0 : c[3]) + lp * .5, c[4] + lr + w1 * .05, c[5], Math.sin(T * 1.5));
      put(i, 3, c[6] + typ, c[7] - typ, c[8], c[9]); put(i, 4, c[10] - typ * 2, c[11] + typ * 2, c[12] + cl, c[13] + cr); put(i, 5, th, th2, kn, kn2); const q = (i * PW + 6) * 4; D[q + 3] = Math.max(c[14] > .5 ? 1 : 0, blink); D[q + 7] = c[15]; D[q + 11] = clamp(c[16] + talk, 0, 1); D[(i * PW + 11) * 4 + 1] = c[17]; D[(i * PW + 11) * 4 + 2] = p.crew || p.w > .5 ? 0 : 1;
    }

    // boarding and leaving: people walk through the forward curtain to the rows ahead of the camera; rows behind fill first
    function boarding(dt) {
      const ph = st.ph, bd = ph === 'biniş', lv = ph === 'park' || ph === 'bitti'; if (!bd && !lv) { if (st.board !== 2) { for (const p of P) if (!p.crew) { if (p.w || p.off) dirty = true; p.w = 0; p.off = false; } st.board = 2; } return; }
      const n = st.order || (st.order = P.filter(p => !p.crew && p.tr !== 'bebek').sort((a, b) => b.row - a.row || a.sl - b.sl)), F = FLTof(), prog = boardP >= 0 ? boardP : F && typeof F.board === 'number' ? F.board : clamp(st.phT / 80, 0, 1), lim = (bd ? prog : lv ? 1 - clamp((st.phT - 6) / 70, 0, 1) : 1) * n.length; st.board = 1;
      n.forEach((p, j) => { const want = bd ? j < lim : j < lim, front = p.z < L.eyeA - 1.6, ax = L.aisles.reduce((a, b) => Math.abs(b - L.x[p.seat % nc]) < Math.abs(a - L.x[p.seat % nc]) ? b : a), zs = L.z0 + (p.row - L.r0) * L.pitch - .25;
        const isIn = !p.off && p.w < .5; if (p.w > .5) { const goal = p.leave ? L.zA - 1.5 : zs; p.walk += dt * 7; p.yaw = p.leave ? 0 : Math.PI; const d = goal - p.z; if (Math.abs(d) < .06) { p.w = 0; dirty = true; if (p.leave) p.off = true; p.next = 0; } else p.z += Math.sign(d) * Math.min(Math.abs(d), dt * 1.15); }
        else if (want && !isIn) { p.off = false; dirty = true; const rowsAhead = zs < L.eyeA - 1.4 && !st.first && walkers() < 5; if (rowsAhead) { p.w = 1; p.yaw = Math.PI; p.leave = false; p.walk = 0; p.x = ax; p.z = L.zA - 1.2; } } else if (!want && isIn) { dirty = true; if (lv && zs < L.eyeA - 1.4 && !st.first && walkers() < 5) { p.w = 1; p.yaw = 0; p.leave = true; p.walk = 0; p.x = ax; p.z = zs; } else p.off = true; } });
      if (baby) { const o = mother.off || mother.w > .5; if (baby.off !== o) { baby.off = o; dirty = true; } }
    }
    const walkers = () => { let n = 0; for (const p of P) if (p.w > .5 && !p.crew) n++; return n; };

    // screens: live map, moon, film, music, flight data, game, menu, safety film
    function screens(S) {
      const W = 256, H = 144, x = ix, F = FLTof(), a = typeof APTS !== 'undefined' && F ? [APTS[F.from], APTS[F.to]] : [null, null], cell = (i, f) => { x.save(); x.translate((i % 4) * W, (1 - (i / 4 | 0)) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); f(); x.restore(); }, T = st.t, fd = has(a[0]) && has(a[1]) ? clamp(1 - GEO.dist(S.x, S.z, a[1].x, a[1].z) / Math.max(1, GEO.dist(a[0].x, a[0].z, a[1].x, a[1].z)), 0, 1) : clamp(st.t / 600, 0, 1);
      cell(0, () => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f4a72'); g.addColorStop(1, '#0a3150'); x.fillStyle = g; x.fillRect(0, 0, W, H); const pt = (lo, la) => [(lo - 25.2) / 20.6 * 236 + 10, (42.6 - la) / 7.2 * 110 + 14]; x.fillStyle = '#6f9a5b'; x.beginPath();
        [[26.1, 41.8], [28, 42], [29.1, 41.25], [31.4, 41.3], [33.3, 42], [35.1, 42.05], [36.4, 41.3], [38.3, 40.95], [40.2, 40.95], [41.5, 41.5], [43.4, 41.1], [44.8, 39.7], [44.4, 38.4], [44.7, 37.2], [42.4, 37.1], [40, 36.8], [38, 36.8], [36.7, 36.9], [36.1, 35.9], [35.6, 36.6], [34.2, 36.3], [32.6, 36.05], [30.7, 36.8], [29.6, 36.2], [28, 36.7], [27.2, 37.4], [26.3, 38.3], [26.7, 39.3], [26.1, 39.6], [26.7, 40.4], [26, 40.7]].forEach(q => x.lineTo(...pt(...q))); x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.stroke();
        const ll = q => { try { const l = GEO.ll(q.x, q.z); return pt(l[1], l[0]); } catch (e) { return null; } }; const p0 = has(a[0]) ? ll(a[0]) : pt(28.8, 41.2), p1 = has(a[1]) ? ll(a[1]) : pt(30.8, 36.9), ps = has(a[0]) && has(a[1]) ? ll(S) : [lerp(p0[0], p1[0], fd), lerp(p0[1], p1[1], fd)];
        x.setLineDash([4, 3]); x.strokeStyle = '#ffe9a8'; x.lineWidth = 2; x.beginPath(); x.moveTo(...ps); x.lineTo(...p1); x.stroke(); x.setLineDash([]); x.strokeStyle = '#ff6b4a'; x.lineWidth = 3; x.beginPath(); x.moveTo(...p0); x.lineTo(...ps); x.stroke(); x.fillStyle = '#fff'; x.font = '600 12px ' + FONT; for (const [q, n] of [[p0, has(a[0]) ? a[0].sehir || a[0].ad : 'İstanbul'], [p1, has(a[1]) ? a[1].sehir || a[1].ad : 'Antalya']]) { x.beginPath(); x.arc(q[0], q[1], 3.5, 0, 7); x.fill(); x.fillText(n, clamp(q[0] - 14, 4, 200), q[1] + 15); }
        x.save(); x.translate(...ps); x.rotate(Math.atan2(p1[0] - p0[0], -(p1[1] - p0[1]))); x.fillStyle = '#fff'; x.beginPath(); for (const q of [[0, -10], [2, -3], [10, 3], [10, 5], [2, 2], [1.5, 7], [4, 10], [-4, 10], [-1.5, 7], [-2, 2], [-10, 5], [-10, 3], [-2, -3]]) x.lineTo(...q); x.fill(); x.restore(); });
      cell(1, () => { const g = x.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, 150); g.addColorStop(0, '#1d5179'); g.addColorStop(1, '#081d30'); x.fillStyle = g; x.fillRect(0, 0, W, H); crescent(x, W / 2, H * .42, 32, '#ffe9a8', -.5 + Math.sin(T * .5) * .06); x.fillStyle = '#ffe9a8'; x.font = '600 21px ' + FONT; x.textAlign = 'center'; x.fillText('İlay Airlines', W / 2, H - 22); });
      cell(2, () => { const u = T * 12, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f7b267'); g.addColorStop(.6, '#f4845f'); g.addColorStop(1, '#7a4b6b'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fff1c9'; x.beginPath(); x.arc(170, 54, 15, 0, 7); x.fill(); for (let k = 0; k < 3; k++) { x.fillStyle = ['#a65a70', '#6b3f63', '#2f2540'][k]; x.beginPath(); x.moveTo(0, H); for (let q = 0; q <= W; q += 8) x.lineTo(q, 78 + k * 18 + Math.sin((q + u * (k + 1) * .4) * .03 + k) * 11 + Math.sin((q + u * (k + 1) * .4) * .071) * 5); x.lineTo(W, H); x.fill(); } x.fillStyle = '#150f1d'; const cx = 90 + Math.sin(T * .3) * 20; x.fillRect(cx, 108, 5, 17); x.beginPath(); x.arc(cx + 2.5, 104, 4.5, 0, 7); x.fill(); x.fillStyle = '#000'; x.fillRect(0, 0, W, 9); x.fillRect(0, H - 9, W, 9); });
      cell(3, () => { x.fillStyle = '#141a2b'; x.fillRect(0, 0, W, H); x.fillStyle = '#ff6b4a'; x.fillRect(16, 26, 78, 78); crescent(x, 55, 65, 24, '#ffe9a8'); x.fillStyle = '#fff'; x.font = '600 15px ' + FONT; x.fillText('Gece Yolculuğu', 108, 44); x.fillStyle = '#9fb3c8'; x.font = '400 12px ' + FONT; x.fillText('Ay Orkestrası', 108, 62); for (let i = 0; i < 16; i++) { const h = 6 + 24 * Math.abs(Math.sin(T * 3 + i * 1.7) * Math.sin(T * 1.3 + i)); x.fillStyle = '#4fc3d9'; x.fillRect(108 + i * 8, 104 - h, 5, h); } });
      cell(4, () => { x.fillStyle = '#0b2136'; x.fillRect(0, 0, W, H); const row = (y, a, b) => { x.fillStyle = '#8fb0cb'; x.font = '400 13px ' + FONT; x.textAlign = 'left'; x.fillText(a, 14, y); x.fillStyle = '#ffe9a8'; x.font = '600 16px ' + FONT; x.textAlign = 'right'; x.fillText(b, W - 14, y); }; row(30, 'İrtifa', nfmt(Math.max(0, S.alt * FT)) + ' m'); row(56, 'Yer hızı', nfmt(S.gs * 1.852) + ' km/sa'); row(82, 'Dış sıcaklık', nfmt(WXv('T', 15) - Math.max(0, S.alt * FT) * .0065) + ' °C'); row(108, 'Kalan yol', has(a[1]) ? nfmt(GEO.dist(S.x, S.z, a[1].x, a[1].z) / 1000) + ' km' : '—'); x.fillStyle = '#20405c'; x.fillRect(14, 122, W - 28, 6); x.fillStyle = '#ff6b4a'; x.fillRect(14, 122, (W - 28) * fd, 6); x.textAlign = 'left'; });
      cell(5, () => { x.fillStyle = '#ffe9a8'; x.fillRect(0, 0, W, H); const c = ['#ff6b4a', '#2f8fa8', '#4d7a57', '#7a4a78']; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { x.fillStyle = c[(i * 7 + j * 5 + ((T * .7 | 0) === i + j * 9 ? 1 : 0) + i * j) % 4]; x.beginPath(); x.arc(24 + i * 26, 20 + j * 26, 11, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(20 + i * 26, 16 + j * 26, 3.5, 0, 7); x.fill(); } });
      cell(6, () => { x.fillStyle = '#102b44'; x.fillRect(0, 0, W, H); ['Filmler', 'Müzik', 'Oyunlar', 'Harita', 'Çocuk', 'Bilgi'].forEach((n, i) => { x.fillStyle = ['#ff6b4a', '#2f8fa8', '#d9a441', '#4d7a57', '#d98c9a', '#5a7fb0'][i]; x.fillRect(14 + (i % 3) * 78, 16 + (i / 3 | 0) * 60, 70, 50); x.fillStyle = '#fff'; x.font = '600 13px ' + FONT; x.fillText(n, 20 + (i % 3) * 78, 58 + (i / 3 | 0) * 60); }); });
      cell(7, () => { const q = (T / 5 | 0) % 4; x.fillStyle = '#e9f1f6'; x.fillRect(0, 0, W, H); x.fillStyle = '#0d2b45'; x.fillRect(0, H - 32, W, 32); x.fillStyle = '#fff'; x.font = '600 14px ' + FONT; x.textAlign = 'center'; x.fillText(['Kemerinizi bağlayın', 'Çıkışların yerini öğrenin', 'Oksijen maskesini takın', 'Can yeleği koltuk altında'][q], W / 2, H - 11); x.strokeStyle = '#0d2b45'; x.lineWidth = 5; x.fillStyle = '#ff6b4a'; const b = Math.sin(T * 3) * 5; if (q === 0) { x.beginPath(); x.moveTo(40, 58); x.lineTo(104 + b, 58); x.moveTo(216, 58); x.lineTo(152 - b, 58); x.stroke(); x.fillRect(102 + b, 42, 30, 32); x.strokeRect(134 - b, 48, 18, 20); } else if (q === 1) { x.strokeRect(100, 14, 56, 88); x.fillStyle = '#0d8a46'; x.fillRect(108, 22, 40, 15); x.beginPath(); x.moveTo(30 + b, 60); x.lineTo(80 + b, 60); x.lineTo(68 + b, 50); x.moveTo(80 + b, 60); x.lineTo(68 + b, 70); x.stroke(); } else if (q === 2) { x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 40 + b); x.stroke(); x.fillStyle = '#ffd34d'; x.beginPath(); x.moveTo(106, 40 + b); x.lineTo(150, 40 + b); x.lineTo(142, 76 + b); x.lineTo(114, 76 + b); x.fill(); x.stroke(); } else { x.fillStyle = '#ffcf2e'; x.fillRect(92, 22, 28, 76); x.fillRect(136, 22, 28, 76); x.strokeRect(92, 22, 28, 76); x.strokeRect(136, 22, 28, 76); } });
      iT.needsUpdate = true;
    }

    // light of the cabin by phase and time of day: [cabin r,g,b, mood r,g,b]
    function lighting(S, dt) {
      const el = WXv('sun', { el: 50 }).el, day = sstep(-7, 12, el), dusk = Math.exp(-Math.pow((el - 1) / 7, 2)), ph = st.ph, on = S.elec === 0 ? 0 : S.lt && S.lt.cabin === 0 ? .06 : 1, dim = ph === 'kalkış' || ph === 'yaklaşma' || ph === 'iniş' || (ph === 'tırmanış' && S.ra < 9000); let c, m;
      if (dim) { c = day > .5 ? [.90, .86, .79] : [.035, .045, .075]; m = day > .5 ? [.10, .16, .27] : [.05, .11, .34]; } else if (ph === 'seyir') { if (day > .75 && dusk < .3) { c = [.92, .89, .83]; m = [.09, .19, .36]; } else if (dusk > .3) { c = [.15, .11, .10]; m = [.42, .17, .13]; } else { c = [.030, .032, .046]; m = [.060, .080, .235]; } } else if (ph === 'tırmanış' || ph === 'alçalma') { c = day > .75 ? [.95, .91, .84] : [.26, .21, .17]; m = day > .75 ? [.10, .20, .34] : [.42, .24, .12]; } else { c = [1.05, 1.0, .90]; m = [.16, .18, .30]; }
      const L6 = st.cabL, k = st.first ? 1 : 1 - Math.exp(-dt * .6), T = [...c, ...m]; for (let j = 0; j < 6; j++) L6[j] += (T[j] * on - L6[j]) * k; U.uCab.value.setRGB(L6[0], L6[1], L6[2]); U.uMood.value.setRGB(L6[3], L6[4], L6[5]);
      const cl = typeof WX !== 'undefined' && WX.inCloud ? WX.inCloud(S.y) : 0, ov = typeof WX !== 'undefined' ? (WX.cl || []).reduce((a, q) => q.base > S.y ? Math.max(a, q.cov) : a, 0) : 0, d = day * (1 - .35 * Math.max(cl, ov * .7)); U.uDay.value.setRGB((.95 + dusk * .25) * d, (1.0 - dusk * .18) * d, (1.12 - dusk * .35) * d).multiplyScalar(1.05);
      const V0 = typeof V !== 'undefined' ? V : {}, sd = V0.sunDir && V0.sunDir.lengthSq() > 0 ? V0.sunDir : v0.set(WXv('sun', { x: .5 }).x || .5, WXv('sun', { y: .5 }).y || .5, WXv('sun', { z: 0 }).z || 0), sv = U.uSun.value.copy(sd).normalize(); q0.set(S.q.x, S.q.y, S.q.z, S.q.w).conjugate(); sv.applyQuaternion(q0);
      const si = sstep(-1.5, 4, el) * (1 - Math.max(cl, ov > .7 ? ov : 0)) * 3.0, w = dusk; U.uSunCol.value.setRGB(si, si * (.93 - w * .40), si * (.82 - w * .62)); U.uDark.value = 1 - day; const gl = (1 - day) * .35; U.uGlow.value.setRGB(gl * .55, gl * .75, gl); U.uBelt.value = S.belts ? 1 : 0; U.uRain.value = S.y < 9000 ? WXv('rain', 0) * (1 - .0) : 0; U.uSpd.value = clamp((S.tas || S.ias || 0) / 110, 0, 1);
    }
    for (const p of P) p.fear0 = () => p.ref ? (p.ref.durum === 'korku' ? .5 : 0) + (p.ref.mem < 35 ? .2 : 0) : 0;

    let lastRead = -1, rr = 0;
    function update(S, dt) {
      dt = clamp(dt || 0, 0, .1); st.t += dt; U.uTime.value = st.t % 1000; const F = FLTof(), ph = F && F.ph ? F.ph : S.gnd ? 'hazır' : 'seyir'; if (ph !== st.ph) { const first = st.first; st.ph = ph; st.phT = 0; st.safety = ph === 'pushback' || ph === 'taksi' || ph === 'bekleme'; dirty = true; shades(ph !== 'seyir' && ph !== 'biniş'); if (first) shade.set(shGoal); for (const p of P) p.next = st.t + Math.random() * (first ? 0 : 2); if (ph === 'seyir') { st.svcZ = L.zA + 2.4; st.svcW = 3; st.svcG = null; st.back = 0; } if (ph !== 'seyir') for (const p of P) p.tray = false; } st.phT += dt;
      // eye in body axes (for highlights and detail): the camera sits at the world origin, our parent carries the offset
      const E = U.uEye.value; { const par = group.parent; if (par && par.position.lengthSq() < 1e4 && typeof V !== 'undefined' && V.cam) { q0.copy(par.quaternion).conjugate(); E.copy(V.cam.position).sub(par.position).applyQuaternion(q0); facing(vf.set(0, 0, -1).applyQuaternion(V.cam.quaternion).applyQuaternion(q0)); if (!(Math.abs(E.x) < L.R && E.z > L.zA - 3 && E.z < L.zB + 3)) E.copy(ud.eyeAisle); } else E.copy(ud.eyeAisle); }
      wantLod(E.z);
      // what the body feels: turbulence, load factor changes, bank
      const nz = S.nz === undefined ? 1 : S.nz; st.jol += ((nz - 1) - st.jol) * Math.min(1, dt * 9); st.k += (clamp(Math.max(WXv('k', 0), F && F.turbArea ? WXv('turb', 0) * 1.6 : 0) * (S.gnd ? 0 : 1), 0, 1.6) - st.k) * Math.min(1, dt * .8); if (st.k > .6 && !st.bump) { st.bump = 1; for (const p of P) p.next = Math.min(p.next, st.t + Math.random() * 1.2); } else if (st.k < .4) st.bump = 0; st.rol += (S.rol - st.rol) * Math.min(1, dt * 2);
      // landing reaction: only one judgement per touchdown; applause waits until the aircraft has slowed a little
      if (S.td !== st.td) { st.td = S.td; if (S.td) { st.tdT = 0; const v = Math.abs(S.td.vs || 0); st.verdict = v > 480 || (S.td.nz || 1) > 1.85 || S.td.bounces > 1 ? -1 : v < 300 && (S.td.nz || 1) < 1.55 ? 1 : 0; if (st.verdict < 0) { st.scare = 5; for (const p of P) p.next = st.t + Math.random() * .25; } } } st.tdT += dt;
      if (st.verdict === 1 && (st.tdT > 6 || (st.tdT > 3 && S.gs < 80)) && !S.crash) { st.verdict = 0; st.clap = 9; for (const p of P) p.next = st.t + Math.random() * 1.6; } if (st.clap > 0) st.clap -= dt; if (st.scare > 0) st.scare -= dt; if (S.crash && !st.cr) { st.cr = 1; st.scare = 3; for (const p of P) p.next = 0; } if (!S.crash) st.cr = 0; if (nz > 1.9 || nz < .3) { if (!S.gnd && st.scare <= 0) { st.scare = 2.5; for (const p of P) p.next = st.t + Math.random() * .4; } }
      // window shades glide to their goals
      st.shT -= dt; if (st.shT < 0) { st.shT = .05; let ch = st.first; for (let k = 0; k < shade.length; k++) { const n = approach(shade[k], shGoal[k], st.first ? 1 : .04); if (n !== shade[k] || st.first) { shade[k] = n; shD[k * 4] = n * 255; ch = true; } } if (ch) shT.needsUpdate = true; }
      lighting(S, dt); boarding(dt);
      // drinks service in cruise: the trolley comes down the aisle, stops at rows, then goes back
      const svc = ph === 'seyir' && st.k < .75 && !(S.belts && st.k > .5), end = L.eyeA - 2.1, home = L.zA + 2.2;
      if (svc) {
        st.svcW -= dt; if (st.svcW <= 0 && st.svcG === null) st.svcG = st.back ? home : Math.min(end, st.svcZ + L.pitch * 2); st.roll = 0;
        if (st.svcG !== null) {
          const d = st.svcG - st.svcZ; st.svcZ += clamp(d, -dt * .55, dt * .55); st.roll = 1;
          if (Math.abs(d) < .02) {
            st.svcG = null; if (st.back) { st.back = 0; st.svcW = 50; } else {
              st.svcW = 8; for (const p of P) if (p.seat < N && !p.tray && Math.abs(p.z - st.svcZ) < L.pitch * 1.3 && p.act !== 'uyu' && p.tr !== 'anne' && p.tr !== 'is' && p.tr !== 'cocuk' && p.sl > .2) { p.tray = true; p.next = 0; } dirty = true; if (st.svcZ >= end - .05) { st.back = 1; st.svcW = 20; }
            }
          }
        }
        cart.visible = true; U.uOff.value.set(aisX, fl, st.svcZ);
      } else if (cart.visible) { cart.visible = false; st.roll = 0; }
      crewThink(S, dt); if (svc) crew[0].x = aisX;
      // reading lights at night
      const rd = U.uDark.value > .6 && (ph === 'seyir' || dimPh(ph)) ? 1 : 0; if (rd !== lastRead || dirty) { lastRead = rd; for (let s = 0; s < N; s++) { const p = bySeat[s]; D[(s * PW + 9) * 4 + 3] = rd && p && !p.off && (p.tr === 'is' || p.tr === 'kitap' || p.tr === 'gazete' || (p.br > .82 && p.act !== 'uyu')) ? 1 : 0; } }
      // people: near rows every frame, the others in three alternating groups
      rr = (rr + 1) % 3; for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.off && !p.crew) continue; if (!p.crew && st.t > p.next && p.w < .5) think(p, S); if (!st.first && !p.crew && p.w < .5 && p.z && hid(p.z)) continue; const h = p.crew || p.w > .5 || nearZ(p.z); if (h) pose(p, S, dt); else if (i % 3 === rr || st.first) pose(p, S, dt * 3); if (st.first) { p.cur.set(p.to); pose(p, S, 0); } }
      pT.needsUpdate = true; U.uSway.value = clamp(-S.rol * .0012 + Math.sin(st.t * 3.1) * .02 * st.k, -.08, .08);
      if (dirty) lists(); st.ifeT -= dt; if (st.ifeT <= 0) { st.ifeT = .5; screens(S); } st.first = false;
    }
    const dimPh = ph => ph === 'kalkış' || ph === 'yaklaşma' || ph === 'iniş' || ph === 'tırmanış' || ph === 'alçalma';
    function dispose() { group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const m of mats) m.dispose(); for (const t of disp) t.dispose(); }

    // camera points: right-hand window seat looking out and a little aft; standing in the aisle looking forward; from the galley looking back
    const ex0 = L.R - .125; L.eyeA = rowZ(L.aisRow) - .30; const ud = group.userData; Object.assign(ud, { type, eyeWindow: new THREE.Vector3(ex0, yw + .06, eyeZ), eyeAisle: new THREE.Vector3(aisX, fl + 1.56, L.eyeA), eyeFront: new THREE.Vector3(aisX, fl + 1.52, L.zA + .05), eyeWindowYaw: -Math.PI / 2 + .40, eyeWindowPitch: -.17, eyeAisleYaw: 0, eyeAislePitch: -.10, eyeFrontYaw: Math.PI, eyeFrontPitch: -.17, layout: L, people: P, st });
    ud.eyeLook = new THREE.Vector3(L.R, yw - .02, L.eyeW - .02); ud.eyeAisleLook = new THREE.Vector3(aisX, fl + 1.35, L.zA); ud.update = update; ud.dispose = dispose; ud.stats = () => { let c = 0, t = 0; group.traverse(o => { if (o.geometry && o.visible) { c++; t += o.geometry.index.count / 3 * (o.geometry.isInstancedBufferGeometry ? o.geometry.instanceCount : 1); } }); return { calls: c, tris: t, pax: P.length }; };
    return group;
  }
  return { make, boarding(p) { boardP = p === undefined || p === null ? -1 : clamp(p, 0, 1); }, LAY };
})();
