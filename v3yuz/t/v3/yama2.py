p='src/kafa.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("""  /** no hard ridge down the side of the face:""","""  /** the outline of cheek, jaw and chin seen from the front: half widths against the cheekbone at six heights are brought near those of a real oval, own differences stay but are pressed together. [y, x, z of the place on the template, women, men, field] */
  const HAT = [[4.4, 6.05, 6.6, .935, .95], [3, 5.8, 6.2, .885, .915], [1.6, 5.7, 4.9, .84, .885], [.3, 5.25, 5.5, .765, .815], [-.9, 4.4, 6.4, .645, .69], [-1.9, 2.6, 8.5, .435, .47]]; let HV = null;
  HAT.forEach(([Y, X], i) => { ALAN['hat' + i + '_'] = (a, y, z) => { const w = exp(-(((y - Y) / 1.05) ** 2)) * (i < 4 ? sstep(-1.5, 2.5, z) : sstep(1, 4.5, z)) * (i < 4 ? sstep(2.6, X * .95, a) : sstep(X * .12, X * .9, a)); return w < .004 ? S0 : [w, 0, 0]; }; });
  function hat(P, er, pay) {
    if (!HV) { HV = HAT.map(([y, x, z]) => { let b = 0, e = 1e9; for (let i = 0; i < NC; i++) { if (P0[i * 3] <= 0 || ADA[i] < 0) continue; const d = (P0[i * 3] - x) ** 2 + (P0[i * 3 + 1] - y) ** 2 + (P0[i * 3 + 2] - z) ** 2; if (d < e) { e = d; b = i; } } return b; }); HV.et = HV.map((v, i) => { const Q = P0.slice(); topla(Q, 'hat' + i + '_', 1); return Q[v * 3] - P0[v * 3]; }); }
    const zy = P[UY.zy * 3], w0 = HV.map(v => P[v * 3]); for (let t = 0; t < 5; t++) HV.forEach((v, i) => { const h = lerp(HAT[i][3], HAT[i][4], er) * zy, q = (w0[i] - h) / (h * pay), k = h * (1 + pay * Math.tanh(q * .75)); topla(P, 'hat' + i + '_', (k - P[v * 3]) / HV.et[i] * .8); });
  }
  /** no hard ridge down the side of the face:""")
r("topla(P, 'oval', (sekil.oval === undefined ? 1 : sekil.oval) * (1 - er));","topla(P, 'oval', (sekil.oval === undefined ? 1 : sekil.oval) * (1 - er)); if (!sekil.uyumsuz) hat(P, er, lerp(.065, .07, er));")
r(" + .1 * el - .14 * cu + .3 * ks + .2 * cn, -.12 * ks"," + .1 * el - .14 * cu + .16 * ks, -.12 * ks")
open(p,'w',encoding='utf8').write(s)
