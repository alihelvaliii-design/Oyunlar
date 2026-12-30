import re
f='src/beden.js';s=open(f).read()
# 1 drape
old="      const bg = P.slice(b0 * 3), bn = N.slice(b0 * 3), qi"
assert s.count(old)==1
new='''      /** lying at the basin: the cloth falls anew (small steps, thread lengths of the rest shape) over body, washing chair and basin; every second thread is reckoned, the rest lies between */
      const kaps = () => { // pairs of joints with the radius that the resting cloth leaves
        const L3 = [], ek3 = (a, b, dx, r0, pa, pb) => L3.push({ a, b, dx, r: r0, pa: pa || [0, 0, 0], pb: pb || [0, 0, 0] }); for (const y of 'LR') { const k = y === 'L' ? 1 : -1; ek3(B['uyl' + y], B['bal' + y], 0, 9); ek3(B['bal' + y], B['aya' + y], 0, 6.5); ek3(B['ust' + y], B['on' + y], 0, 5.6); ek3(B['on' + y], B['el' + y], 0, 4.8); ek3(B.gogus, B.kok, k, 12.5, [k * 6.5, 0, 1], [k * 7, 2, 1]); } return L3; };
      const KP = kaps(), ucu = (S3, c2, u, o) => { const j = u ? c2.b : c2.a, d = u ? c2.pb : c2.pa; return o.set(d[0], d[1], d[2]).applyQuaternion(S3.q[j]).add(S3.p[j]); };
      const parca = (px, py, pz, ax, ay2, az, bx, by, bz) => { const dx = bx - ax, dy = by - ay2, dz = bz - az, t2 = clamp(((px - ax) * dx + (py - ay2) * dy + (pz - az) * dz) / (dx * dx + dy * dy + dz * dz || 1)); return [px - ax - dx * t2, py - ay2 - dy * t2, pz - az - dz * t2]; };
      const serp = Z => {
        const ka = lod && V.q ? 2 : 4, kr2 = lod && V.q ? 2 : 3, n1 = na / ka, n2 = floor((nr - 1) / kr2) + 1, M3 = n1 * n2, p = new Float32Array(M3 * 3), e0 = new Float32Array(M3 * 3), ix = (r, a) => ((r * kr2) * na + a * ka) * 3, C3 = [], R3 = [], K3 = [], tut3 = lod ? ceil_(5 / kr2) : 1;
        for (let r = 0; r < n2; r++) for (let a = 0; a < n1; a++) for (let c2 = 0; c2 < 3; c2++) p[(r * n1 + a) * 3 + c2] = Z[ix(r, a) + c2]; e0.set(p);
        const bag = (r, a, r1, a1, k2) => { if (r1 >= n2) return; a1 = (a1 + n1) % n1; const i = ix(r, a), j = ix(r1, a1); C3.push((r * n1 + a) * 3, (r1 * n1 + a1) * 3); R3.push(hypot(Y[i] - Y[j], Y[i + 1] - Y[j + 1], Y[i + 2] - Y[j + 2])); K3.push(k2); };
        for (let r = 0; r < n2; r++) for (let a = 0; a < n1; a++) { bag(r, a, r + 1, a, 1); bag(r, a, r, a + 1, 1); bag(r, a, r + 1, a + 1, .5); bag(r, a, r + 1, a - 1, .5); bag(r, a, r + 2, a, .22); bag(r, a, r, a + 2, .14); }
        // radii from the rest shape
        const E3 = KP.map(c2 => { const A3 = ucu(s2, c2, 0, v3()), B3 = ucu(s2, c2, 1, v3()); let m = 99; for (let r = 10; r < nr; r += 2) for (let a = 0; a < na; a += 2) { const o = (r * na + a) * 3, d = parca(Y[o], Y[o + 1], Y[o + 2], A3.x, A3.y, A3.z, B3.x, B3.y, B3.z); m = min(m, hypot(d[0], d[1], d[2])); } const r2 = clamp(m, c2.r * .75, c2.r * 1.25), a1 = ucu(s, c2, 0, v3()), b1 = ucu(s, c2, 1, v3()); return [a1.x, a1.y, a1.z, b1.x, b1.y, b1.z, r2 + .5]; });
        const ky = _v1.set(0, 8, 1.5).applyQuaternion(s.q[B.gogus]).add(_v2.subVectors(s.J[NB], s.J[B.gogus]).applyQuaternion(s.q[B.gogus])).add(s.p[B.gogus]).clone(), TK = [0, ky.y - 6, ky.z - 7.5], KU = YIKAMA_OLCU.kutu.map(([c2, y2, h]) => [c2, sin(y2), cos(y2), h]), G5 = 2.4, py = 1.2;
        for (let st = 0; st < (lod ? 130 : 70); st++) {
          for (let i = tut3 * n1 * 3; i < M3 * 3; i++) { const v = clamp((p[i] - e0[i]) * .955, -3, 3); e0[i] = p[i]; p[i] += v; if (i % 3 === 1) p[i] -= G5 * .06; }
          for (let t3 = 0; t3 < 2; t3++) for (let q3 = 0; q3 < R3.length; q3++) { const i = C3[q3 * 2], j = C3[q3 * 2 + 1], dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], dz = p[j + 2] - p[i + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-3, w1 = i < tut3 * n1 * 3 ? 0 : 1, w2 = j < tut3 * n1 * 3 ? 0 : 1; if (!(w1 + w2)) continue; let f = (l - R3[q3]) / l * K3[q3] / (w1 + w2); if (f < 0 && K3[q3] === 1) f *= .8; p[i] += dx * f * w1; p[i + 1] += dy * f * w1; p[i + 2] += dz * f * w1; p[j] -= dx * f * w2; p[j + 1] -= dy * f * w2; p[j + 2] -= dz * f * w2; }
          for (let i = tut3 * n1; i < M3; i++) { const o = i * 3; let x = p[o], y = p[o + 1], zz = p[o + 2], de = 0;
            for (const c2 of E3) { const d = parca(x, y, zz, c2[0], c2[1], c2[2], c2[3], c2[4], c2[5]), l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); if (l < c2[6] && l > .01) { const f = (c2[6] - l) / l; x += d[0] * f; y += d[1] * f; zz += d[2] * f; de = 1; } }
            for (const [c2, sy, cy, h] of KU) { const dx = x - c2[0], dy = y - c2[1], dz = zz - c2[2], u = dy * cy + dz * sy, w = dz * cy - dy * sy, a = h[0] + py - abs(dx), b = h[1] + py - abs(u), e = h[2] + py - abs(w); if (a <= 0 || b <= 0 || e <= 0) continue; de = 1; if (b <= a && b <= e) { const f = sign(u || 1) * b; y += f * cy; zz += f * sy; } else if (e <= a) { const f = sign(w || 1) * e; y -= f * sy; zz += f * cy; } else x += sign(dx || 1) * a; }
            { const dx = x / 23.4, dy = (y - TK[1]) / 21, dz = (zz - TK[2]) / 25.4, l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l < 1 && dy < .3) { const f = 1 / (l || .1); x = dx * f * 23.4; zz = TK[2] + dz * f * 25.4; if (dy < 0) y = TK[1] + dy * f * 21; de = 1; } }
            if (y < .6) { y = .6; de = 1; } p[o] = x; p[o + 1] = y; p[o + 2] = zz; if (de) { e0[o] += (x - e0[o]) * .35; e0[o + 2] += (zz - e0[o + 2]) * .35; } }
        }
        // back to all threads: soft bows between the reckoned ones
        const al = (r, a, c2) => p[(clamp(r, 0, n2 - 1) * n1 + (a + n1) % n1) * 3 + c2], cr = (a, b, c2, d, t2) => b + .5 * t2 * (c2 - a + t2 * (2 * a - 5 * b + 4 * c2 - d + t2 * (3 * (b - c2) + d - a)));
        for (let r = tut3 * kr2; r < nr; r++) for (let a = 0; a < na; a++) { const fr_ = min(r / kr2, n2 - 1.001), r1 = floor(fr_), u = fr_ - r1, a1 = floor(a / ka), w = a / ka - a1; for (let c2 = 0; c2 < 3; c2++) { const h = [-1, 0, 1, 2].map(q3 => cr(al(r1 + q3, a1 - 1, c2), al(r1 + q3, a1, c2), al(r1 + q3, a1 + 1, c2), al(r1 + q3, a1 + 2, c2), w)); Z[(r * na + a) * 3 + c2] = cr(h[0], h[1], h[2], h[3], u); } }
      };
''' + old
s=s.replace(old,new)
o2="if (i > na * 14 && op.yuk === KOLTUK) itele(Z, o, .8); } X = Z;"
assert s.count(o2)==1
s=s.replace(o2,"if (i > na * 14 && op.yuk === KOLTUK && ad !== 'yatik') itele(Z, o, .8); } if (ad === 'yatik') serp(Z); X = Z;")
o3="if (RR[r] > 14 && (X === Y || op.yuk === KOLTUK))"
assert s.count(o3)==1
s=s.replace(o3,"if (RR[r] > 14 && ad !== 'yatik' && (X === Y || op.yuk === KOLTUK))")
o4="  const var_ = n =>"
s=s.replace(o4,"""  /** the washing chair (built by SALON.yikama from the same numbers): boxes [middle, turn round x, half sizes] */
  const YIKAMA_OLCU = { kutu: [[[0, 42.5, 6], -.08, [28, 6.5, 27]], [[0, 66, -27], -.62, [27, 28, 6]], [[32, 60, -2], -.05, [4.5, 4, 25]], [[-32, 60, -2], -.05, [4.5, 4, 25]], [[0, 30, 37], .9, [25, 12, 4]]] }, ceil_ = Math.ceil;
"""+o4,1)
s=s.replace("KANEPE, KOLTUK, KOLTUK_OLCU, HAZIR","KANEPE, KOLTUK, KOLTUK_OLCU, YIKAMA_OLCU, HAZIR")
open(f,'w').write(s)
