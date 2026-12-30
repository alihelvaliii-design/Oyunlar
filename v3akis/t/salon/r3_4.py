p='src/beden.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("sa = lod ? (V.q ? 1 : 2) : 4, sr =","sa = lod ? (V.q ? 1 : 2) : V.q ? 2 : 4, sr =")
d("      const yazC = () => {","""      /** real folds: gathers that open towards the hem, slack over the chest, flat where the cloth lies on the lap */
      let dinlen = true; const ph = z.r[8] * 9, kat = Float32Array.from({ length: na * nr }, (_, i) => { const u = floor(i / na) / (nr - 1), t2 = i % na / na * TAU, on = max(0, cos(t2)), sr_ = x => pow(.5 + .5 * sin(x), 1.7), f1 = sr_(t2 * 9 + 1.4 * sin(t2 * 2 + ph) + u * 1.6), f2 = sr_(t2 * 16 + ph * 3 + 2 * sin(t2 * 3 + ph) - u * 2), f3 = sr_(u * 40 - 7 * on + 1.5 * sin(t2 * 3 + ph)); return f1 * (.75 * sstep(.05, .22, u) + 2.1 * sstep(.4, 1, u)) + f2 * (.35 * sstep(.04, .15, u) + .8 * sstep(.5, 1, u)) + f3 * .9 * on * on * sstep(.1, .2, u) * (1 - sstep(.32, .46, u)); });
      const kivrim = Z => { X = Z; dikC(); const F = new Float32Array(Z.length); for (let i = 0; i < kat.length; i++) { const o = i * 3, w = kat[i] * (1 - .55 * sstep(.45, .95, YN[o + 1])); F[o] = Z[o] + YN[o] * w; F[o + 1] = Z[o + 1] + YN[o + 1] * w; F[o + 2] = Z[o + 2] + YN[o + 2] * w; } X = F; dikC(); };
      const yazC = () => {""")
d("(X === Y || op.yuk === KOLTUK)","(dinlen || op.yuk === KOLTUK)")
d("i, j, i + 1, i + 1, j, j + 1); } } dikC(); yazC();","i, j, i + 1, i + 1, j, j + 1); } } kivrim(Y); yazC();")
d("X = Z; dikC(); yazC(); const G4","dinlen = false; kivrim(Z); yazC(); const G4")
open(p,'w',encoding='utf8').write(s)
