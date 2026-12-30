f='src/beden.js';s=open(f).read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
R("[[0, 30, 37], .9, [25, 12, 4]]] }","[[0, 33, 55], -.72, [24, 15, 3.6]]] }")
R("ayaklar(T, z, { x: 9, y: KOLTUK_OLCU.ayaklik.y, z: 36 + 6, yaw: .14, egimL: .1, egimR: .1 }); const A = KOLTUK_OLCU; for (const q of 'LR') { const k = s.kol[q].k; T.kol(q, { p: v3(k * (A.kolluk.x - 1.5), A.kolluk.y + 4.6, 4),",
  "for (const q of 'LR') { const L = s.bacak[q], k = L.k, h = s.p[B['uyl' + q]], d = v3(k * 9.5, 30, 0), en = (L.la + L.lb) * .982, dy = d.y - h.y; d.z = h.z + sqrt(max(100, en * en - dy * dy - (d.x - h.x) ** 2)); T.bacak(q, { p: d, yaw: k * .16, egim: -.62, dir: v3(k * .12, 1, .5) }); } for (const q of 'LR') { const k = s.kol[q].k; T.kol(q, { p: v3(k * 32, 69, 1),")
# start above everything, then fall
R("e0.set(p);\n","""
        const yks = (x, z2) => { let h = 0; for (const [c2, y2, h2] of YIKAMA_OLCU.kutu) { if (abs(x - c2[0]) > h2[0] + 2) continue; const sy = sin(y2), cy = cos(y2), dz = z2 - c2[2]; for (const u of [h2[1] + 1.5]) { const w = (dz - u * sy) / cy; if (abs(w) < h2[2] + 2) h = max(h, c2[1] + u * cy - w * sy); } } return h; };
        for (let r = 4; r < n2; r++) for (let a = 0; a < n1; a++) { if (cos(a / n1 * TAU) < -.35) continue; const o = (r * n1 + a) * 3, h = yks(p[o], p[o + 2]) + 2.5; if (p[o + 1] < h && p[o + 1] > h - 46) p[o + 1] = h; } e0.set(p);
""")
open(f,'w').write(s)
f='src/salon.js';s=open(f).read()
R("D_(); yer_([0, 30, 37], [.9, 0, 0], () => yumru(50, 24, 8, 3.4, .8, 5));","D_(); yer_([0, 33, 55], [-.72, 0, 0], () => yumru(48, 30, 7.4, 3.4, .8, 5)); METAL(st); for (const s of [-1, 1]) boru(egri([[s * 15, 36, 22], [s * 15, 34, 36], [s * 15, 30, 51]], 6), 1.3, 6);")
open(f,'w').write(s)
f='src/halk.js';s=open(f).read()
R("once: on(y, 74), onceYon: y.yon, poz: 'yatik'","once: on(y, 100), onceYon: y.yon, poz: 'yatik'")
open(f,'w').write(s)
