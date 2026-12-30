p='src/kas.js';L=open(p,encoding='utf8').read().split('\n')
a=[i for i,l in enumerate(L) if l.startswith('    function cirak(dt) { if (!B.cirakL)')][0]
L[a]='''    /** the helper: takes the rest away bit by bit, does the wished extras, calms the skin last. true when done */
    function cirak(ms) {
      if (!B.cirakL) { B.kes(); B.kaydet(); B.cirak = 1; B.cirakL = []; B.cirakP = 0; for (let i = 0; i < S.n; i++) if (disari(i) || (hed.uzun && dis[i] < .03 && !S.yok[i] && S.L[i] > .98)) B.cirakL.push(i); B.cirakN = B.cirakL.length; }
      B.cirakP += ms / 4000; const son = B.cirakN * (1 - min(1, B.cirakP / .8)); while (B.cirakL.length > son) { const i = B.cirakL.pop(); if (disari(i)) { B.kizar(kX(i), .12, .2); cikar(i, S.rnd[i] < .3 ? v3(0, 5, 8) : null); } else kes1(i, .78); } if (B.cirakP < 1) return false; B.cirakL = null;
      if (hed.dolgu) { for (const yn of [-1, 1]) for (let j = 0; j < 80 && S.n < S.cap - 40; j++) { const q = C || D[yn > 0 ? 1 : 0], x = (j * .618 + .1) % 1 * .9 + .04, z = Math.random() * 1.5 - .75, s = lerp(q.s0, q.s1, x); kalemBas({ h: uvK(yn, s, orta(q, x) + z * yari(q, x)) }, yonB(yn, s, dogalAci(q, x, z))); if (KL >= 0) { S.L[KL] = .3 + .1 * Math.random(); S.bicim(KL); } } KL = -1; B.z.doldu = 1; }
      if (hed.renk) { const r = lin(boyaR(hed.renk)); for (let i = 0; i < S.n; i++) if (S.tur[i] !== 2) { const f = .8 + .4 * S.rnd[i]; S.br.set(r.map(v => v * f), i * 3); S.bk[i] = .85; S.bicim(i); } B.z.krem = null; }
      if (hed.lam || hed.jel) for (let i = 0; i < S.n; i++) { if (hed.lam && S.tur[i] !== 2 && S.tur[i] !== 3) { S.D.set(yonB(yan[i], abs(S.X[i * 3]), lerp(1.45, .85, clamp(hx[i])) + (S.rnd[i] - .5) * .2), i * 3); S.yon(i); S.yer1(i); } S.sabit[i] = 1.2; } B.z.yatis = 2; B.sakinles(); S.M.bit(); return true;
    }
    /** the next hair that should go, for the finger of the lesson: stays with one until it is gone, then its neighbour */
    let sn = -1; function sonraki() { if (!C) return null; if (sn < 0 || !disari(sn)) { const X = sn < 0 ? [.4, 9.2] : [S.X[sn * 3], S.X[sn * 3 + 1]]; sn = -1; let e = 1e9; for (let i = 0; i < S.n; i++) if (disari(i)) { const d = (hx[i] < -.01 ? 0 : hy[i] < 0 ? 9 : 18) + (S.L[i] < .25 ? 4 : 0) + hypot(S.X[i * 3] - X[0], S.X[i * 3 + 1] - X[1]) * .3; if (d < e) { e = d; sn = i; } } } return sn < 0 ? null : [iP[sn * 3], iP[sn * 3 + 1], iP[sn * 3 + 2]]; }'''
b=[i for i,l in enumerate(L) if l.startswith('    function cirak(dt) { const e = B.cirakT')][0]
L[b]='''    /** the helper; true when done */
    function cirak(ms) {
      if (!B.cirakS) { B.kes(); B.kaydet(); B.cirak = 1; B.cirakS = 1; B.cirakP = 0; } B.cirakP += ms / 4000; const p = B.cirakP; for (let i = 0; i < S.n; i++) if (p >= 1 || S.rnd[i] < p) { if (kalan(i, .01)) kisalt(i, 0); else if (F && boy && S.L[i] > boy * 1.1) kisalt(i, boy * (.94 + .1 * S.rnd[i])); } if (p < 1) return false; B.cirakS = 0;
      if (F) { const X = y.K.X; for (let i = 0; i < y.W * y.Y; i++) if (X[i * 3] === X[i * 3] && F(X[i * 3], X[i * 3 + 1], X[i * 3 + 2]) < .45) golge(i * 4, .2); } Object.assign(B.z, { havlu: 1, kopuk: 5, sil: 3, yag: hed.yag ? 4 : B.z.yag, kolonya: 1 }); B.sakinles(); return true;
    }
    let sn = -1; function sonraki() { if (!F) return null; if (sn < 0 || !kalan(sn)) { const X = sn < 0 ? [3.4, 1.4, 8] : kX(sn); sn = -1; let e = 1e9; for (let i = 0; i < S.n; i++) if (kalan(i)) { const d = hypot(S.X[i * 3] - X[0], S.X[i * 3 + 1] - X[1], S.X[i * 3 + 2] - X[2]); if (d < e) { e = d; sn = i; } } } if (sn < 0) return null; const p = S.M.at.iP.array; return [p[sn * 3], p[sn * 3 + 1], p[sn * 3 + 2]]; }'''
s='\n'.join(L)
def R(a,b):
    global s
    print(s.count(a));s=s.replace(a,b)
R("yardim(ms) { B.cirak = 1; B.cirakT = max(.3, (ms || 4000) / 1000); B.cirakS = B.cirakT; B.kaydet(); }","yardim(ms) { return cirak(ms || 4000); }, sonraki")
R("goster(dt); if (B.cirakT > 0) cirak(dt); kil.ms","goster(dt); kil.ms")
open(p,'w',encoding='utf8').write(s)
