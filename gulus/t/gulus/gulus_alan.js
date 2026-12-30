  // ---------------------------------------------------------------- the smile, made for each face: closed ('gul') and what the open one adds ('gulAc')
  // The lips are rings of 20 columns a side round the slit (column 0 = middle above, 11 = corner, 19 = middle below). Their edges get wanted curves, the lips hang on the edges
  // and get thinner, the skin round them follows softly; cheeks, fold and wings of the nose come on top
  const GU = { en: .6, yuk: .6, geri: .42, us: .84, al: .78, on: .2, onA: .1, enA: .18, yukA: .06, geriA: .1, usA: .8, alA: .7, dis: .68, elma: 1.15, oluk: 1.5, k: .008 }; let GH = null;
  function dudakHalka() {
    if (GH) return GH; const nf = F0.length / 4, vf = Array.from({ length: NC }, () => []); for (let f = 0; f < nf; f++) for (let k = 0; k < 4; k++) vf[F0[f * 4 + k]].push(f);
    const kom = vf.map((L, v) => { const s = new Set(); for (const f of L) for (let k = 0; k < 4; k++) if (F0[f * 4 + k] === v) { s.add(F0[f * 4 + (k + 1) % 4]); s.add(F0[f * 4 + (k + 3) % 4]); } return [...s]; });
    const ort = (a, b) => vf[a].filter(f => vf[b].includes(f)), ileri = (a, b) => { const fa = ort(a, b), r = kom[b].filter(c => c !== a && !ort(b, c).some(f => fa.includes(f))); return r.length === 1 ? r[0] : -1; };
    const orta = []; for (let v = 0; v < NC; v++) if (abs(P0[v * 3]) < .02 && P0[v * 3 + 2] > 10.4 && P0[v * 3 + 1] > 1.36 && P0[v * 3 + 1] < 3.1) orta.push(v);
    const H = []; for (const s of orta) { const L = [1, -1].map(yo => { let a = s, e = kom[s].filter(c => P0[c * 3] * yo > .05).sort((a, b) => abs(P0[b * 3]) - abs(P0[a * 3]))[0]; const L = [s]; while (e >= 0 && L.length < 30) { L.push(e); if (abs(P0[e * 3]) < .02) break; const q = ileri(a, e); a = e; e = q; } return L; }); if (L[0].length === 20 && L[1].length === 20 && P0[L[0][19] * 3 + 1] < 1.35 && abs(P0[L[0][19] * 3]) < .02) H.push(L); }
    // from the vermilion border to the inside
    H.sort((a, b) => P0[a[0][19] * 3 + 1] - P0[b[0][19] * 3 + 1]); const deg = new Set(); for (const h of H.slice(1)) for (const L of h) for (const v of L) deg.add(v);
    // skin that may follow, near ones first; inside of the mouth too
    const cilt = []; for (let v = 0; v < NC; v++) { const x = abs(P0[v * 3]), y = P0[v * 3 + 1], z = P0[v * 3 + 2]; if (!deg.has(v) && y > -3.2 && y < 8 && z > 3.6 && x < 6.6) cilt.push(v); }
    const uz = v => hypot(max(0, abs(P0[v * 3]) - 2), P0[v * 3 + 1] - 1.4, (P0[v * 3 + 2] - 10.5) * .5); cilt.sort((a, b) => uz(a) - uz(b)); const kw = cilt.map(v => kom[v].map(c => 1 / (.08 + hypot(P0[v * 3] - P0[c * 3], P0[v * 3 + 1] - P0[c * 3 + 1], P0[v * 3 + 2] - P0[c * 3 + 2]))));
    return GH = { H: H.slice(1), cilt, kom, kw };
  }
  const OLK = [[1.7, 4.45], [2.05, 3.7], [2.5, 2.9], [2.95, 2.1], [3.2, 1.3], [3.15, .6]];
  function kivrim(a, y, z) {
    if (z < 5 || a < .9 || y > 7.2 || y < -.4) return null; let d = 1e9, sg = 1, u = 0; for (let i = 0; i < 5; i++) { const p = OLK[i], q = OLK[i + 1], ex = q[0] - p[0], ey = q[1] - p[1], t = clamp(((a - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey)), dx = a - p[0] - ex * t, dy = y - p[1] - ey * t, h = hypot(dx, dy); if (h < d) { d = h; u = (i + t) / 5; sg = dx * -ey + dy * ex > 0 ? 1 : -1; } }
    d *= sg; const boy = sstep(-.05, .3, u) * (1 - sstep(.62, 1, u)), m = GU.elma * top_(a, y * .9, z, 3.5, 4.5 * .9, 9.7, 1.9), ol = GU.oluk * boy, g = ol * (.13 * exp(-(((d - .62) / .5) ** 2)) - .085 * exp(-((d / .24) ** 2)));
    return [.1 * m + .35 * g, .2 * m, .2 * m + .9 * g];
  }
  /** relaxed lips that touch all the way to the corners (changes KP and with it the resting face) */
  function dudakKapa(KP) {
    const { H } = dudakHalka(), n = H.length, y = v => KP[v * 3 + 1], x = v => abs(KP[v * 3]);
    for (let g = 0; g < 2; g++) {
      const S = j => H.map(h => h[g][j]), us = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], al = [19, 18, 17, 16, 15, 14, 13], uc = L => L.map(j => { const Q = S(j).slice(1), ust = j < 11, b = Q.reduce((a, v) => (ust ? y(v) < y(a) : y(v) > y(a)) ? v : a); return [x(b), y(b)]; });
      const U = uc(us), A = uc(al), ara = (L, X) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < X) i++; const p = L[i], q = L[i + 1]; return lerp(p[1], q[1], clamp((X - p[0]) / (q[0] - p[0] || 1))); };
      const oy = (L, C, M, yn) => L.map((j, i) => { const b = M[i][1] - ara(C, M[i][0]); return yn * max(0, yn * b + .035) * .5 * (1 - sstep(.96, 1.02, M[i][0] / A[A.length - 1][0] * .97)); });
      const dU = oy(us, A, U, 1), dA = oy(al, U, A, -1); [[us, dU], [al, dA]].forEach(([L, D]) => L.forEach((j, i) => { for (let r = 1; r < n; r++) KP[H[r][g][j] * 3 + 1] -= D[i] * sstep(0, .75, r / (n - 2)); }));
    }
  }
  /** KP: control places of this face, cap: its anchors, yan: a little more to one side → { gul, gulAc, yuvar (rounded for talking) } differences on the control mesh */
  function gulusAlan(KP, cap, yan = 0) {
    const { H, cilt, kom, kw } = dudakHalka(), ic = H.length - 1, ke = max(0, H.findIndex(h => P0[h[0][0] * 3 + 1] < 1.5)), K = new Float32Array(NP * 3), A = new Float32Array(NP * 3), O = new Float32Array(NP * 3), y = v => KP[v * 3 + 1], x = v => KP[v * 3], z = v => KP[v * 3 + 2];
    const dU = cap[1] - P0[CAPA.ustO * 3 + 1], kes = 1.05 + dU; // edge of the upper front teeth of this face
    for (let g = 0; g < 2; g++) {
      const yo = g ? -1 : 1, gu = 1 + yo * yan, E = H[ke][g], xk = (abs(x(E[10])) + abs(x(E[11])) + abs(x(E[12]))) / 3, yk = (y(E[10]) + y(E[11]) + y(E[12])) / 3, yu = y(E[0]), ya = y(E[19]);
      // the edge first
      const kenar = E.map((v, j) => {
        const t = clamp(abs(x(v)) / xk, 0, 1.03), t2 = t * t, us = clamp((12.5 - j) / 3), k = [yo * gu * (GU.en * (.75 * t + .25 * t2)), gu * GU.yuk * t2 * (.55 + .45 * t2) - .02 * (1 - t2), -GU.geri * t2 * (.4 + .6 * t) - GU.on * (1 - t2)];
        const hu = kes + GU.dis - yu, ha = kes + .02 - ya, q = clamp(1 - t ** (us > .5 ? 2.2 : 1.9), 0, 1), a = [yo * GU.enA * t, GU.yukA * t2 + q * (us > .5 ? hu : ha), -GU.geriA * t2 - GU.onA * q]; return { k, a, o: [-yo * .5 * t ** 1.5, (us > .5 ? .1 : -.2) * (1 - t2) + .03, .3 - .02 * t2] };
      });
      for (let r = 0; r <= ic; r++) for (let j = 0; j < 20; j++) {
        const v = H[r][g][j], e = E[j], d = kenar[j], o = v * 3, ox = x(v) - x(e), oy = y(v) - y(e), oz = z(v) - z(e), us = clamp((12.5 - j) / 3), dis = r <= ke ? 1 : 0, s1 = lerp(GU.al, GU.us, us), s2 = lerp(GU.alA, GU.usA, us);
        K[o] = d.k[0]; K[o + 1] = d.k[1] + dis * oy * (s1 - 1); K[o + 2] = d.k[2] + dis * oz * -.25; A[o] = d.a[0]; A[o + 1] = d.a[1] + dis * oy * s1 * (s2 - 1); A[o + 2] = d.a[2] + dis * oz * -.2; for (let c = 0; c < 3; c++) O[o + c] = d.o[c];
      }
    }
    // the skin follows
    for (let it = 0; it < 100; it++) for (let a = 0; a < cilt.length; a++) { const v = cilt[a], L = kom[v], w = kw[a], o = v * 3; let q = 0; for (let i = 0; i < L.length; i++) q += w[i]; const m = (1 - GU.k * (1 + 9 * sstep(3, 5, P0[o + 1]) * (1 - sstep(1.2, 2.2, abs(P0[o]))))) / q; for (const Q of [K, A, O]) { let x = 0, y = 0, z = 0; for (let i = 0; i < L.length; i++) { const c = L[i] * 3, u = w[i]; x += Q[c] * u; y += Q[c + 1] * u; z += Q[c + 2] * u; } Q[o] = x * m; Q[o + 1] = y * m; Q[o + 2] = z * m; } }
    // cheeks rise and get round, the fold from the wing of the nose to the corner gets a little deeper
    for (const v of cilt) { const o = v * 3, x = P0[o], q = kivrim(abs(x), P0[o + 1], P0[o + 2]); if (!q) continue; K[o] += sign(x) * q[0]; K[o + 1] += q[1]; K[o + 2] += q[2]; }
    // no sharp crease beside the corner: the moved skin is smoothed there
    for (let it = 0; it < 6; it++) for (let a = 0; a < cilt.length; a++) { const v = cilt[a], o = v * 3, m = .75 * exp(-(((abs(P0[o]) - 2.85) / 1) ** 2) - (((P0[o + 1] - 1.1) / 1.5) ** 2)); if (m < .02 || P0[o + 2] < 7.5) continue; const L = kom[v], w = kw[a]; let q = 0, x = 0, y = 0, z = 0; for (let i = 0; i < L.length; i++) { const c = L[i] * 3, u = w[i]; q += u; x += (KP[c] + K[c]) * u; y += (KP[c + 1] + K[c + 1]) * u; z += (KP[c + 2] + K[c + 2]) * u; } K[o] += (x / q - KP[o] - K[o]) * m; K[o + 1] += (y / q - KP[o + 1] - K[o + 1]) * m * .4; K[o + 2] += (z / q - KP[o + 2] - K[o + 2]) * m; }
    return { gul: K, gulAc: A, yuvar: O };
  }
  // ---- end of the smile
