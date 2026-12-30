p='src/kas.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
# a tap, or a hand that lifts too early: the tweezers finish the pull by themselves
r("      bas(q) { const i = goster(q); if (i < 0) { B.d.ac = 0; if (ucan","      hemen() { if (G && G.oto) { G.t = 9; G.oto = 9; AR.cimbiz.tik(.016); } }, bas(q) { AR.cimbiz.hemen(); const i = goster(q); if (i < 0) { B.d.ac = 0; if (ucan")
r("birak() { if (G) { yay = { d: G.dv || v3(), t: 0, p: G.p, k: .5 }; for (const j of G.L) { S.yer1(j); S.bicim(j); } S.M.bit(); G = null; } if","birak(q, ip) { if (G && !ip) { G.oto = 1; G.es = min(G.es, .45); return; } if (G) { yay = { d: G.dv || v3(), t: 0, p: G.p, k: .5 }; for (const j of G.L) { S.yer1(j); S.bicim(j); } S.M.bit(); G = null; } if")
r("if (!G) return; G.t += dt; const d = G.uc.distanceTo(G.p),","if (!G) return; G.t += dt; if (G.oto) { G.oto += dt * 8.5; G.uc.copy(G.p).addScaledVector(G.yon, min(1.3, G.oto - .85) * G.es * .9).addScaledVector(G.n, min(1.3, G.oto - .85) * G.es * .5); } const d = G.uc.distanceTo(G.p),")
r("S.cek = { p: G.p, d: G.dv, R: .55 }; parmakKoy(","S.cek = { p: G.p, d: G.dv, R: .55 }; /* the second hand comes for a real pull, not for a quick tap */ if (G.t > .16 && !G.oto && !G.zin) parmakKoy(")
r("tent.ac(p, .55); parmakKoy(S.X[i * 3], q.t); B.d.ac = 0;","tent.ac(p, .55); B.d.ac = 0;")
r("const kir = G.zin ? 0 :","const kir = G.zin || G.oto ? 0 :")
r("B.popY = 0; G = null; B.bosta = true; B.popT = V.t; isaret([]); B.sayi++; }","B.popY = 0; const ot = G.oto; G = null; B.bosta = !ot; B.popT = V.t; isaret([]); B.sayi++; if (ot) { AR.cimbiz.kk = 0; B.popI = false; B.parmak.birak(); if (B.dok) halka.op = 0; } }")
r("G.dk ? 20 / B.pxcm(G.p) : .16, kr","G.dk ? 20 / B.pxcm(G.p) : .16, kr")
# thread: thicker cotton, catches what lies under it
r("ipYaz = (n, a, b, r = .012)","ipYaz = (n, a, b, r = .02)")
r("A.iC.array.set([.78, .74, .66, 0], n * 4)","A.iC.array.set([.95, .92, .85, 0], n * 4)")
r("g: clamp(.22 * pxc(q), q.o.dokunma ? 8.5 : 5, 18)","g: clamp(.25 * pxc(q), q.o.dokunma ? 10.5 : 5.5, 20)")
# second hand goes quicker
r("birak() { sure = min(sure, .35); }","birak() { sure = min(sure, .12); }")
r("dt * 5 : -dt * 3.5","dt * 6 : -dt * 5.5")
open(p,'w').write(s)
