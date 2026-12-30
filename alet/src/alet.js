// ALET: the tools of the salon, all built here from numbers, and the family of icons. Owner: team alet
// yap(id, {renk}) → { g, poz(d, dt), at }. 1 = 1 cm. The working tip is the origin, +z goes into the work, the tool reaches back along -z, +y = its upper side.
// Wide tools (tarak, firca, yuvarlakFirca, bigudi): their bristles point to +z, the long side lies on x, the handle goes to +x. fon, sprays: blow to +z, handle or bottle hangs down (-y).
// d (all optional): ac 0..1 opening, calis bool, guc 0..1, renk '#hex' colour of the cream/paint, yuru roll angle or stroke way. A tool held straight at the camera leans away by itself (lower right), so it never covers the work.
const ALET = (() => {
  const T3 = THREE, v3 = (x, y, z) => new T3.Vector3(x, y, z);
  // ================================================================ builder: soup of triangles → one indexed geometry for each moving part, all in one material
  const birim = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, carp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], ek = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  /** rounds the corners of a line of points: third number = own radius */
  function yuvarla(K, kapali, r0 = 0, n = 3) {
    const O = [], L = K.length; for (let i = 0; i < L; i++) {
      const p = K[i]; if (!Array.isArray(p)) { O.push(p); continue; } const kom = d => { for (let j = i + d, k = 0; k < L; k++, j += d) { if (!kapali && (j < 0 || j >= L)) return null; const q = K[(j + L * 2) % L]; if (Array.isArray(q)) return q; } }, a = kom(-1), b = kom(1), r = p[2] === undefined ? r0 : p[2];
      if (!a || !b || !r) { O.push([p[0], p[1]]); continue; } const da = [a[0] - p[0], a[1] - p[1]], db = [b[0] - p[0], b[1] - p[1]], la = hypot(...da), lb = hypot(...db), q = min(r, la * .48, lb * .48); if (q < 1e-4) { O.push([p[0], p[1]]); continue; }
      const A = [p[0] + da[0] / la * q, p[1] + da[1] / la * q], B = [p[0] + db[0] / lb * q, p[1] + db[1] / lb * q]; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; O.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
    } return O;
  }
  function Yapi(kal) {
    const B = {}; let U, X = new T3.Matrix4(), ters = false; const yig = [], tm = new T3.Matrix4(), v = new T3.Vector3();
    const uc = (m, a, b, c, ua, ub, uc) => { const O = m.o ? U.cam : U.opak; if (ters) { let t = b; b = c; c = t; t = ub; ub = uc; uc = t; } for (const p of [a, b, c]) { v.set(p[0], p[1], p[2]).applyMatrix4(X); O.P.push(v.x, v.y, v.z); } const z = [0, 0]; O.U.push(...(ua || z), ...(ub || z), ...(uc || z)); O.M.push(m); };
    const seg = n => max(6, round(n * kal / 2) * 2);
    const k = {
      B, kal, uc, seg, /** opens a part; o.yer = its turning point */
      p(ad, f, o = {}) { U = B[ad] = B[ad] || { opak: { P: [], U: [], M: [] }, cam: { P: [], U: [], M: [] }, yer: o.yer || [0, 0, 0] }; f(); return k; },
      /** place, turn (rad), scale for everything made in f */
      it(x, y, z, rx, ry, rz, s, f) { yig.push([X, ters]); tm.compose(v3(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz, 'ZYX')), Array.isArray(s) ? v3(...s) : v3(s, s, s)); X = X.clone().multiply(tm); ters = X.determinant() < 0; f();[X, ters] = yig.pop(); },
      /** rows of points to a skin */
      ag(R, m, o = {}) { const n = R[0].length, son = o.kapali === false ? n - 1 : n; for (let i = 0; i + 1 < R.length; i++) { const mt = m[i] || m; for (let j = 0; j < son; j++) { const q = (j + 1) % n, a = R[i][j], b = R[i + 1][j], c = R[i + 1][q], d = R[i][q], u = o.uv, A = u && u(i, j), Bb = u && u(i + 1, j), Cc = u && u(i + 1, j + 1), Dd = u && u(i, j + 1); const es = (p, r) => abs(p[0] - r[0]) + abs(p[1] - r[1]) + abs(p[2] - r[2]) < 1e-6; if (!es(a, b) && !es(b, c)) uc(mt, a, b, c, A, Bb, Cc); if (!es(a, d) && !es(d, c)) uc(mt, a, c, d, A, Cc, Dd); } } },
      /** turned part round the z axis: [[s, r, fillet]], s = way back from the tip. An object between the points changes the material */
      torna(K, m, o = {}) { const n = seg(o.n || 28), R = [], MM = [], Q = yuvarla(K, false, o.y || 0, kal > .8 ? 3 : 2), a0 = o.a0 || 0, a1 = o.a1 || TAU, tam = a1 - a0 > 6.28, S = []; for (const q of Q) { if (!Array.isArray(q)) { m = q; continue; } if (R.length) MM.push(m); S.push(q[0]); R.push(Array.from({ length: tam ? n : n + 1 }, (_, j) => { const a = a0 + (a1 - a0) * j / n, rr = q[1] * (o.dalga ? 1 + o.dalga(a, q[0]) : 1); return [cos(a) * rr, sin(a) * rr, -q[0]]; })); } const s0 = S[0], s1 = S[S.length - 1]; k.ag(R, MM, { kapali: tam, uv: o.uv || ((i, j) => [j / n, (S[i] - s0) / (s1 - s0 || 1)]) }); },
      /** skin along a way. kes: number | [w, h, us] | t => [w, h, us]; half sizes; us = roundness of the corners (2 = ellipse). o.uc = roundness of the ends */
      boru(P, kes, m, o = {}) {
        const n = seg(o.n || 12), s = max(2, round((o.s || P.length * 3) * (kal < .8 ? .7 : 1))), f = typeof kes === 'function' ? kes : () => kes, c = new T3.CatmullRomCurve3(P.map(p => v3(...p)), !!o.halka, 'centripetal'), R = [], UV = [], L = P.length === 2 && !o.halka;
        const es = (t, kk, ot) => { const p = c.getPoint(t), T = c.getTangent(t), u = o.ust ? (typeof o.ust === 'function' ? o.ust(t) : o.ust) : abs(T.y) > .95 ? [0, 0, 1] : [0, 1, 0], N = [-T.x, -T.y, -T.z], Xx = birim(carp(u, N)), Y = carp(N, Xx); let q = f(t); if (typeof q === 'number') q = [q, q]; const us = q[2] || 2, rot = q[3] || 0; R.push(Array.from({ length: n }, (_, j) => { const a = TAU * (j + .5) / n, ca = cos(a), sa = sin(a), e = 2 / us; let x = sign(ca) * pow(abs(ca), e) * max(1e-5, q[0] * kk), y = sign(sa) * pow(abs(sa), e) * max(1e-5, q[1] * kk); if (rot) { const cr = cos(rot), sr = sin(rot), z = x; x = x * cr - y * sr; y = z * sr + y * cr; } return [p.x + Xx[0] * x + Y[0] * y + T.x * ot, p.y + Xx[1] * x + Y[1] * y + T.y * ot, p.z + Xx[2] * x + Y[2] * y + T.z * ot]; })); UV.push(t); }, bas = t => { const q = f(t); return typeof q === 'number' ? q : min(q[0], q[1]); };
        const e = o.uc === undefined ? .5 : o.uc, e2 = o.uc2 === undefined ? e : o.uc2; if (!o.halka) { es(0, 0, -bas(0) * e); if (e > 0) { es(0, .42, -bas(0) * e * .9); es(0, .78, -bas(0) * e * .6); } }
        for (let i = 0; i <= s; i++) es(o.halka && i === s ? 0 : i / s, 1, 0); if (!o.halka) { if (e2 > 0) { es(1, .78, bas(1) * e2 * .6); es(1, .42, bas(1) * e2 * .9); } es(1, 0, bas(1) * e2); } k.ag(R, m, { uv: o.uv || ((i, j) => [j / n, UV[i]]) }); void L;
      },
      /** plate lying in x–z: outline [[x, s, fillet]], d thick in y, b bevel */
      levha(K, d, b, m, o = {}) {
        const yon = K => { let a = 0; for (let i = 0; i < K.length; i++) { const p = K[i], q = K[(i + 1) % K.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; }, hal = (K, s) => { let Q = yuvarla(K, true, o.y || 0, kal > .8 ? 4 : 2); if (yon(Q) * s < 0) Q = Q.slice().reverse(); return Q; };
        const ic = (K, b) => K.map((p, i) => { const L = K.length, a = K[(i + L - 1) % L], c = K[(i + 1) % L], d1 = [p[0] - a[0], p[1] - a[1]], d2 = [c[0] - p[0], c[1] - p[1]], l1 = hypot(...d1) || 1, l2 = hypot(...d2) || 1, n1 = [-d1[1] / l1, d1[0] / l1], n2 = [-d2[1] / l2, d2[0] / l2], mx = n1[0] + n2[0], my = n1[1] + n2[1], q = max(.45, (mx * mx + my * my) / 2), kk = b / q; return [p[0] + mx * kk, p[1] + my * kk]; });
        const D = [hal(K, 1), ...(o.delik || []).map(q => hal(q, -1))], y0 = d / 2, st = b > 0 ? kal > .8 ? [[1, 0], [.35, .35], [0, 1]] : [[1, 0], [0, 1]] : [[0, 0]], egri = o.egri || (() => 0), nk = (p, y) => [p[0], y + egri(p[0], p[1]), -p[1]];
        for (const Q of D) { const R = []; for (const [i, y] of st) R.push(ic(Q, i * b).map(p => nk(p, y0 - y * b))); for (const [i, y] of st.slice().reverse()) R.push(ic(Q, i * (o.b2 === undefined ? b : o.b2)).map(p => nk(p, -y0 + y * b))); k.ag(R, m, { uv: () => [0, 0] }); }
        const E = D.map(Q => ic(Q, b).map(p => new T3.Vector2(p[0], p[1]))), E2 = o.b2 === undefined ? E : D.map(Q => ic(Q, o.b2).map(p => new T3.Vector2(p[0], p[1]))), uv = o.uv || (p => [p.x, p.y]), F = T3.ShapeUtils.triangulateShape(E[0], E.slice(1)), A = E.flat(), A2 = E2.flat(), mu = o.ust || m, ma = o.alt || m; for (const [a, b2, c] of F) { uc(mu, nk([A[a].x, A[a].y], y0), nk([A[b2].x, A[b2].y], y0), nk([A[c].x, A[c].y], y0), uv(A[a]), uv(A[b2]), uv(A[c])); uc(ma, nk([A2[a].x, A2[a].y], -y0), nk([A2[c].x, A2[c].y], -y0), nk([A2[b2].x, A2[b2].y], -y0), uv(A[a]), uv(A[c]), uv(A[b2])); }
      },
      /** box with round edges, middle at x y z */
      kutu(x, y, z, w, h, d, r, m, o) { k.it(x, y, z, 0, 0, 0, 1, () => k.levha([[-w / 2, -d / 2, r], [w / 2, -d / 2, r], [w / 2, d / 2, r], [-w / 2, d / 2, r]], h, min(r, h / 2) * .8, m, o)); },
      /** sheet f(u, v) → place, both sides, d thick */
      yaprak(nu, nv, f, m, o = {}) { nu = max(3, round(nu * sqrt(kal))); nv = max(3, round(nv * sqrt(kal))); const d = o.d || .03, G = [], H = []; for (let i = 0; i <= nu; i++) { const a = [], b = []; for (let j = 0; j <= nv; j++) { const u = i / nu, w = j / nv, p = f(u, w), n = birim(carp(ek(f(u + .01, w), p, -1), ek(f(u, w + .01), p, -1))); a.push(ek(p, n, d / 2)); b.push(ek(p, n, -d / 2)); } G.push(a); H.push(b); } const uv = (i, j) => [j / nv, i / nu], q = { kapali: false, uv }; k.ag(G, m, q); k.ag(H.slice().reverse(), o.alt || m, { kapali: false, uv: (i, j) => uv(nu - i, j) }); const T = L => L.map(p => p); k.ag([G[0], H[0]].map(T).reverse(), m, q); k.ag([G[nu], H[nu]].map(T), m, q); k.ag([G.map(r => r[0]), H.map(r => r[0])], m, q); k.ag([G.map(r => r[nv]), H.map(r => r[nv])].reverse(), m, q); },
      /** bristles: f(i, rnd) → [root, tip, r0, r1, bend] */
      killar(n, f, m, o = {}) { const R = rasgele(o.t || 7), s = o.s || 2, y = o.n || 3; n = round(n * kal); for (let i = 0; i < n; i++) { const q = f(i, R, n); if (!q) continue; const [a, b, r0, r1, e] = q, T = birim(ek(b, a, -1)), Xx = birim(carp(abs(T[1]) > .9 ? [1, 0, 0] : [0, 1, 0], T)), Y = carp(T, Xx), W = []; for (let j = 0; j <= s; j++) { const t = j / s, r = lerp(r0, r1, t), c = ek(a, ek(b, a, -1), t); if (e) for (let h = 0; h < 3; h++) c[h] += e[h] * 4 * t * (1 - t); W.push(Array.from({ length: y }, (_, h) => { const g = -TAU * h / y; return ek(ek(c, Xx, cos(g) * r), Y, sin(g) * r); })); } if (o.uc) W.push(W[s].map(() => ek(b, T, r1 * .6))); k.ag(W, m, { uv: (i) => [0, i / s] }); } },
      kure(x, y, z, r, m, o = {}) { const n = o.k || 8, K = []; for (let i = 0; i <= n; i++) { const a = PI * i / n; K.push([-cos(a), sin(a)]); } k.it(x, y, z, 0, 0, 0, Array.isArray(r) ? r : [r, r, r], () => k.torna(K, m, { n: o.n || 16, dalga: o.dalga })); },
      /** label on a round body: two times round it, words along the way round */
      etiket(ad, r, s0, s1, o = {}) { const [u0, w0, u1, w1] = etk(ad), kez = o.kez || 2, n = seg(o.n || 28), g = o.acik || .8; for (let q = 0; q < kez; q++) { const orta = PI / 2 + TAU * q / kez, a = PI / kez * g; k.ag([s0, s1].map(s => Array.from({ length: n + 1 }, (_, j) => { const t = orta - a + 2 * a * j / n; return [cos(t) * (r + .012), sin(t) * (r + .012) * (o.y || 1), -s]; })), m9, { kapali: false, uv: (i, j) => o.boyuna ? [lerp(u0, u1, i ? 1 : 0), lerp(w0, w1, j / n)] : [lerp(u1, u0, j / n), lerp(w1, w0, i)] }); } },
      /** flat label looking to +y at the origin, w along x, h along s */
      yafta(ad, w, h, m) { const [u0, w0, u1, w1] = etk(ad), P = [[-w / 2, 0, -h / 2], [w / 2, 0, -h / 2], [w / 2, 0, h / 2], [-w / 2, 0, h / 2]], q = [[u0, w1], [u1, w1], [u1, w0], [u0, w0]]; m = m || m9; uc(m, P[0], P[2], P[1], q[0], q[2], q[1]); uc(m, P[0], P[3], P[2], q[0], q[3], q[2]); }
    }; return k;
  }
  /** normals with sharp and soft edges, then shared corners */
  function geometri(O, yer) {
    const { P, U, M } = O, n = P.length / 9, F = new Float32Array(n * 3), ac = new Float32Array(n * 3), kova = new Map(), KR = .74; if (!n) return null;
    for (let i = 0; i < n; i++) { const o = i * 9, a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]], c = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], N = birim(carp(a, b)); F.set(N, i * 3); const la = hypot(...a), lb = hypot(...b), lc = hypot(...c), ko = (x, y, z) => Math.acos(clamp((x * x + y * y - z * z) / (2 * x * y || 1), -1, 1)); ac[i * 3] = ko(la, lb, lc); ac[i * 3 + 1] = ko(la, lc, lb); ac[i * 3 + 2] = ko(lb, lc, la); for (let h = 0; h < 3; h++) { const q = o + h * 3, key = (round(P[q] * 700) + 65536) * 17179869184 + (round(P[q + 1] * 700) + 65536) * 131072 + round(P[q + 2] * 700) + 65536; let L = kova.get(key); if (!L) kova.set(key, L = []); L.push(i * 3 + h); } }
    const Po = [], No = [], Uo = [], Co = [], Mo = [], I = new Uint32Array(n * 3), rk = new Map();
    for (const L of kova.values()) { const S = []; for (const c of L) { const i = (c / 3) | 0, o = i * 3; let x = 0, y = 0, z = 0; for (const e of L) { const j = ((e / 3) | 0) * 3; if (F[o] * F[j] + F[o + 1] * F[j + 1] + F[o + 2] * F[j + 2] > KR) { const w = ac[e] + 1e-4; x += F[j] * w; y += F[j + 1] * w; z += F[j + 2] * w; } } const l = hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const m = M[i], u = U[c * 2], w = U[c * 2 + 1]; let k = S.find(q => q.m === m && abs(q.x - x) + abs(q.y - y) + abs(q.z - z) < .01 && abs(q.u - u) + abs(q.w - w) < 1e-4); if (!k) { S.push(k = { m, x, y, z, u, w, i: Po.length / 3 }); Po.push(P[c * 3] - yer[0], P[c * 3 + 1] - yer[1], P[c * 3 + 2] - yer[2]); No.push(x, y, z); Uo.push(u, w); let r = rk.get(m.c); if (!r) { const h = parseInt(m.c.slice(1), 16); rk.set(m.c, r = [h >> 16, h >> 8 & 255, h & 255]); } Co.push(...r); Mo.push(round((m.r === undefined ? .5 : m.r) * 255), round((m.k || 0) * 255), m.t || 0, round((m.o || m.b || 0) * 255)); } I[c] = k.i; } }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(Po, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(No, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(Uo, 2)); g.setAttribute('color', new T3.Uint8BufferAttribute(Co, 3, true)); g.setAttribute('aM', new T3.Uint8BufferAttribute(Mo, 4, true)); g.setIndex(new T3.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
  }
  // ================================================================ labels: one picture for all of them, words of our own salon
  const EK = {}, EL = [['sampuan', 'İLAY', 'ŞAMPUAN', '#f3ead9', '#1f3b39'], ['krem', 'İLAY', 'SAÇ KREMİ', '#e9d3cb', '#6a3230'], ['jole', 'İLAY', 'JÖLE', '#dfe7e4', '#1f3b39'], ['sprey', 'İLAY', 'SAÇ SPREYİ', '#1f3b39', '#e8c88a'], ['koruyucu', 'İLAY', 'ISI KORUYUCU', '#f0d9b2', '#7a4a18'], ['kopuk', 'BERBER', 'TIRAŞ KÖPÜĞÜ', '#f4f1ea', '#8e2f2a'], ['kolonya', 'LİMON', 'KOLONYASI · 80°', '#f6efd2', '#4d6b2c'], ['yag', 'USTA', 'SAKAL YAĞI', '#2a1c12', '#e2b56a'], ['tonik', 'GÜL', 'CİLT TONİĞİ', '#f7e3e1', '#a34a52'], ['serum', 'C', 'VİTAMİN SERUMU', '#f7ead0', '#8a5410'], ['nem', 'PAPATYA', 'NEM KREMİ', '#f6f3e8', '#56703f'], ['kil', 'YEŞİL KİL', 'YÜZ MASKESİ', '#dbe2cf', '#44593a'], ['siyah', 'KÖMÜR', 'SİYAH MASKE', '#26282a', '#d8d8d4'], ['peeling', 'KAYISI', 'PEELING', '#f8dcb8', '#96521c'], ['boya', 'İLAY RENK', 'SAÇ BOYASI', '#ffffff', '#7b2f3a'], ['toner', 'İLAY RENK', 'TONER 9.1', '#e6e0f0', '#4a3a72'], ['oksidan', 'OKSİDAN', '%6 · 20 VOL', '#eef3f6', '#26506a'], ['acici', 'AÇICI TOZ', 'MAVİ', '#dce9f6', '#234c86'], ['fiks', 'SABİTLE', 'MAKYAJ SPREYİ', '#f7e7ea', '#8c3f58'], ['kina', 'GELİN', 'KINASI', '#5b2413', '#f0c47a'], ['lamba', 'İLAY', 'UV · LED 48 W', '#f7f4ee', '#8a8a86'], ['jel', 'KAŞ', 'JELİ', '#1c1c1e', '#d9b36a'], ['makine', 'USTA', 'PRO', '#1d2023', '#d9b36a'], ['fon', 'İLAY', 'İYON 2200', '#1f3b39', '#d9b36a']];
  let etkDoku = null, cevre = null; EL.forEach((e, i) => EK[e[0]] = i); EK.salatalik = 24; EK.kase = 25; EK.metre = 26; EK.motif = 27; EK.ekran = 28; EK.sac = 29; const etk = ad => { const i = EK[ad] === undefined ? 0 : EK[ad], x = i % 5, y = floor(i / 5), e = .004; return [x / 5 + e, 1 - (y + 1) / 6 + e, (x + 1) / 5 - e, 1 - y / 6 - e]; };
  function etkCiz() {
    const c = document.createElement('canvas'), W = 256, H = 170; c.width = 1280; c.height = 1020; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; const R = rasgele(4);
    EL.forEach(([ad, a, b, z, y], i) => { x.save(); x.translate(i % 5 * W, floor(i / 5) * H); x.fillStyle = z; x.fillRect(0, 0, W, H); x.fillStyle = x.strokeStyle = y; x.globalAlpha = .55; x.lineWidth = 1.5; x.strokeRect(9, 9, W - 18, H - 18); x.globalAlpha = 1; x.font = '600 ' + min(46, 330 / a.length + 10) + 'px Georgia, serif'; x.fillText(a, W / 2, 62); x.fillRect(W / 2 - 24, 92, 48, 2); let p = 21; do { x.font = '500 ' + p + 'px Verdana, sans-serif'; p--; } while (x.measureText(b).width > W - 34); x.fillText(b, W / 2, 114); x.globalAlpha = .6; x.font = '10px Verdana, sans-serif'; x.fillText('DIŞTAN KULLANIM  ·  250 ml', W / 2, 142); x.restore(); });
    const huc = (i, f) => { x.save(); x.beginPath(); x.rect(i % 5 * W, floor(i / 5) * H, W, H); x.clip(); x.translate(i % 5 * W, floor(i / 5) * H); x.scale(W, H); f(); x.restore(); };
    huc(24, () => { x.fillStyle = '#c9dc9c'; x.fillRect(0, 0, 1, 1); const dai = (r, r2, a, b) => { const g = x.createRadialGradient(.5, .5, r * .2, .5, .5, r); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.arc(.5, .5, r, 0, TAU); x.fill(); }; dai(.5, 0, '#dcebb4', '#b7d184'); dai(.33, 0, '#eaf2c8', '#cfe2a2'); x.strokeStyle = 'rgba(245,250,220,.75)'; x.lineWidth = .02; for (let q = 0; q < 3; q++) { const a = q * TAU / 3 + .3; x.beginPath(); x.moveTo(.5, .5); x.lineTo(.5 + cos(a) * .32, .5 + sin(a) * .32); x.stroke(); } for (let q = 0; q < 27; q++) { const a = q * TAU / 27 + R() * .1, r = .17 + R() * .1; x.save(); x.translate(.5 + cos(a) * r, .5 + sin(a) * r); x.rotate(a); x.fillStyle = 'rgba(150,180,95,.55)'; x.beginPath(); x.ellipse(0, 0, .055, .021, 0, 0, TAU); x.fill(); x.fillStyle = '#f3f3d6'; x.beginPath(); x.ellipse(0, 0, .042, .013, 0, 0, TAU); x.fill(); x.restore(); } });
    huc(25, () => { x.fillStyle = '#fff'; x.fillRect(0, 0, 1, 1); }); huc(26, () => { x.fillStyle = '#efe6d6'; x.fillRect(0, 0, 1, 1); x.fillStyle = '#333'; for (let q = 0; q < 40; q++) x.fillRect(q / 40, 0, .004, q % 5 ? .3 : .6); });
    huc(27, () => { x.fillStyle = '#eef4f3'; x.fillRect(0, 0, 1, 1); const L = ['#d2596a', '#c79a4b', '#2f6f73', '#e59ab0', '#5b4a8a']; for (let i = 0; i < 15; i++) { x.save(); x.translate((i % 5 + .5) / 5, (floor(i / 5) + .5) / 3); x.scale(.075, .11); x.fillStyle = L[i % 5]; x.beginPath(); if (i % 3 === 0) for (let p = 0; p < 5; p++) { const a = p * TAU / 5; x.moveTo(0, 0); x.arc(cos(a) * .55, sin(a) * .55, .42, 0, TAU); } else if (i % 3 === 1) { x.moveTo(0, .8); x.bezierCurveTo(-1.6, -.4, -.5, -1.2, 0, -.4); x.bezierCurveTo(.5, -1.2, 1.6, -.4, 0, .8); } else for (let p = 0; p < 10; p++) { const a = p * PI / 5 - PI / 2, r = p % 2 ? .4 : 1; x[p ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } x.fill(); x.restore(); } });
    huc(28, () => { x.fillStyle = '#0c1a1c'; x.fillRect(0, 0, 1, 1); x.fillStyle = '#8ff0e0'; x.font = '.5px monospace'; x.save(); x.scale(1 / 256 * 170 / 170, 1 / 170); x.font = '700 96px Courier New, monospace'; x.fillText('60', 128, 88); x.restore(); });
    const t = new T3.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  // ================================================================ one material for everything
  const EKLE_V = 'attribute vec4 aM;varying vec4 vM;varying vec3 vYer;varying vec2 vUk;uniform vec4 uBuk;\n', EKLE_F = `varying vec4 vM;varying vec3 vYer;varying vec2 vUk;uniform vec3 uRenk;uniform float uGuc;uniform sampler2D uEtk;
float al_h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float al_n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(al_h(i),al_h(i+vec3(1,0,0)),f.x),mix(al_h(i+vec3(0,1,0)),al_h(i+vec3(1,1,0)),f.x),f.y),mix(mix(al_h(i+vec3(0,0,1)),al_h(i+vec3(1,0,1)),f.x),mix(al_h(i+vec3(0,1,1)),al_h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float al_yuk(vec3 p,int t){
 if(t==1)return al_n(vec3(p.xy*70.,p.z*2.5))*.0035;
 if(t==3)return al_n(vec3(p.xy*26.,p.z*2.2))*.006;
 if(t==4)return (al_n(p*9.)*.09+al_n(p*24.)*.05+al_n(p*60.)*.02);
 if(t==8){float a=al_n(p*1.7+3.),b=al_n(p*4.1);return abs(a-.5)*.42+abs(b-.5)*.16+al_n(p*13.)*.012;}
 if(t==9)return al_n(p*2.6)*.13+al_n(p*6.)*.03;
 if(t==12){float a=atan(p.y,p.x)*14.,z=p.z*16.;return max(sin(a+z),sin(a-z))*.012;}
 if(t==13)return al_n(p*55.)*.0028;
 if(t==15){vec2 q=vec2(atan(p.y,p.x)*9.,p.z*9.);return sin(p.x*17.)*sin(p.y*17.+p.z*17.)*.03+al_n(p*40.)*.03;}
 if(t==7)return al_n(p*20.)*.004;
 return 0.;}
vec3 al_buk(vec3 sp,vec3 N,float h){vec3 X=dFdx(sp),Y=dFdy(sp),A=cross(Y,N),B=cross(N,X);float d=dot(X,A);d*=(float(gl_FrontFacing)*2.-1.);vec3 g=sign(d)*(dFdx(h)*A+dFdy(h)*B);return normalize(abs(d)*N-g);}\n`;
  function malzemeYap(cam) {
    const m = new T3.MeshStandardMaterial({ vertexColors: true, transparent: cam, depthWrite: !cam, envMap: cevre, envMapIntensity: 1 }); m.extensions = { derivatives: true }; m.cam = cam; m.uy = { uRenk: { value: new T3.Color(.5, .1, .1) }, uGuc: { value: 0 }, uEtk: { value: etkDoku }, uBuk: { value: new T3.Vector4(0, 0, 0, 0) } }; m.customProgramCacheKey = () => 'alet' + cam;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.uy); const bukum = 'if(uBuk.y!=0.){float s=max(0.,-transformed.z-uBuk.x),a=uBuk.y*s,y=transformed.y,k=uBuk.y;if(s>0.){transformed.y=(1.-cos(a))/k+y*cos(a);transformed.z=-uBuk.x-sin(a)/k+y*sin(a);}}\n';
      s.vertexShader = EKLE_V + s.vertexShader.replace('#include <color_vertex>', 'vColor=pow(color,vec3(2.2));vM=aM;vYer=position;vUk=uv;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif(uBuk.y!=0.){float a=uBuk.y*max(0.,-position.z-uBuk.x),c=cos(a),q=sin(a);objectNormal.yz=vec2(c*objectNormal.y+q*-objectNormal.z*-1.*-1.,q*objectNormal.y+c*objectNormal.z);}').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + bukum);
      s.fragmentShader = EKLE_F + s.fragmentShader.replace('#include <color_fragment>', `int tr=int(vM.z*255.+.5);float al_r=vM.x,al_k=vM.y,al_t=vM.w;vec3 al_c=vColor;vec3 al_e=vec3(0.);
${cam ? 'if(tr==14)al_c=mix(uRenk,vec3(1.),.06);' : `if(tr==9||tr==0||tr==10)al_c=mix(al_c,uRenk,al_t);
if(tr==6){float s=al_n(vec3(vYer.xy*38.,vYer.z*3.+vUk.y));al_c*=.55+.75*s;al_c*=mix(.62,1.12,smoothstep(0.,.8,vUk.y));al_c=mix(al_c,uRenk*(.75+.4*s),al_t*smoothstep(.45,.95,vUk.y));al_r=mix(al_r,.75,s*.5);}
if(tr==16){vec4 e=texture2D(uEtk,vUk);al_c=pow(e.rgb,vec3(2.2));}
if(tr==1){float s=al_n(vec3(vYer.xy*70.,vYer.z*2.5));al_r+=(s-.5)*.16;al_c*=.93+.12*s;}
if(tr==2){float s=al_n(vYer*3.);al_r=clamp(al_r+(s-.45)*.13,.05,1.);}
if(tr==3){float g=al_n(vec3(vYer.xy*3.2,vYer.z*.35))*6.+length(vYer.xy)*2.,l=abs(fract(g)-.5)*2.,p=al_n(vec3(vYer.xy*45.,vYer.z*3.));al_c*=mix(.55,1.18,smoothstep(.05,.7,l))*(.8+.35*p);al_r+=.12*p;}
if(tr==4){float s=al_n(vYer*24.);al_c*=.9+.14*s;}
if(tr==7){float a=al_n(vYer*2.2+al_n(vYer*5.)*1.6),d=smoothstep(.42,.5,a)*(1.-smoothstep(.5,.6,a));al_c=al_c*(.82+.34*al_n(vYer*3.3))+d*.13;}
if(tr==5)al_e=al_c*uGuc*al_t*6.;
if(tr==10){vec3 q=floor(vYer*26.);float s=al_h(q);al_c=mix(al_c*(.55+s),vec3(1.,.93,.8),step(.86,s)*.8);al_r=.12+.5*al_h(q+7.);al_k=.85;}`}
diffuseColor.rgb=al_c;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(al_r,.04,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=al_k;')
        .replace('#include <normal_fragment_maps>', cam ? '' : `if(tr==1||tr==3||tr==4||tr==7||tr==8||tr==9||tr==12||tr==13||tr==15){float uz=length(fwidth(vYer));normal=al_buk(-vViewPosition,normal,al_yuk(vYer,tr)*clamp(1.4-uz*(tr==8||tr==9?3.:18.),.12,1.));}
if(tr==10){vec3 q=floor(vYer*26.);normal=normalize(normal+(vec3(al_h(q+1.),al_h(q+2.),al_h(q+3.))-.5)*1.1);}`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=al_e;' + (cam ? '' : 'if(tr==4||tr==15){float f=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=al_c*f*f*.16;}'));
      if (cam) s.fragmentShader = s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'float f=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6),pr=max(max(reflectedLight.directSpecular.r,reflectedLight.indirectSpecular.r),0.);gl_FragColor=vec4(outgoingLight,clamp(al_t+f*(1.-al_t)*.72+pr*.7,0.,1.));');
    }; return m;
  }
  const HAVUZ = []; const malz = cam => { const i = HAVUZ.findIndex(m => m.cam === cam); const m = i < 0 ? malzemeYap(cam) : HAVUZ.splice(i, 1)[0]; m.uy.uGuc.value = 0; m.uy.uBuk.value.set(0, 0, 0, 0); return m; };
  /** room for the reflections: long soft windows and dark lines, so steel looks like steel in any light of the shop */
  function hazirla() {
    if (etkDoku) return; etkDoku = etkCiz(); const R = SAHNE.R; if (!R) return; const e = new T3.Scene(), k = (c, i, x, y, z, w, h) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: new T3.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = new T3.Color('#3d4144');
    k('#fff6ea', 5.5, -5, 4, 5, 2.2, 6); k('#fff6ea', 4, -1.6, 4.6, 6, 1.2, 5); k('#d5e4f5', 3, 6, 2, 3, 1.6, 7); k('#ffffff', 2.2, 0, 7, 0, 7, 2.4); k('#d9b48c', .55, 0, -6, 0, 14, 14); k('#07090b', 1, 3, .5, 6, 2.2, 6); k('#090b0d', 1, -6.5, -1, 0, 3, 7); k('#aebfd0', 1.4, 2, 1, -7, 5, 5); k('#0c0d10', 1, 6, 5, -3, 3, 3);
    const p = new T3.PMREMGenerator(R); cevre = p.fromScene(e, .015).texture; p.dispose(); e.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
  }
  //EFEKT
  //MALZEME
  //MODEL
  //ANA
  //IKON
})();
