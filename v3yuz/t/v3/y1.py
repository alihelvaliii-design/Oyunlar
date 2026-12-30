import sys
p='src/kas.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
# strip over the eye: its lower edge runs in a soft bow above the lid, no step
r("""{ /* over the eye the edge of the strip stays above the lid */ const [u, v] = bantUV(F, (i / NB - .5) * F.W, (j / MB - .5) * F.Hh); let a = null; for (let k = 0; k < 40; k++) { a = H.adr(u, v + k * .0022); if (!a) continue; const X = H.sablon(a); if (X[1] > 8.42 || abs(X[0]) < .9 || abs(X[0]) > 4.5) break; } A.push(a); }""",
"""{ /* over the eye the lower edge runs in a soft bow above the lid */ const f = (i / NB - .5) * F.W; let [u, v] = bantUV(F, f, (j / MB - .5) * F.Hh); { const v0 = bantUV(F, f, -.5 * F.Hh)[1], v1 = bantUV(F, f, .5 * F.Hh)[1], z = abs(u - .5) * SU, w = sstep(.35, 1.5, z) * (1 - sstep(4.3, 5.6, z)), lim = min(v1 - .3 / SV, .5 + lerp(.2, 1.42, w) / SV); if (v0 < lim) v = lim + (v - v0) * (v1 - lim) / (v1 - v0); } A.push(H.adr(u, v)); }""")
# presentation: the strip is held up big, wax and hairs to the player, in the free part of the picture
r("""_f.copy(on[k]).lerp(on[min(NB, nk + 1) * M1 + j], fr * NB - nk);""","""_f.copy(on[k]).lerp(on[min(NB, nk + 1) * M1 + j], clamp(fr * NB - nk));""")
r("""if (BN.fir) { x += BN.fir.x; z += BN.fir.y; w += BN.fir.z; } a[n * 3] = x;""","""if (BN.kart) { const Q = BN.kart, k = Q.k, sl = .5 + .5 * sin(V.t * 5), e = -(f - .5) * W * Q.b, o = (j / MB - .5) * BN.Hh * Q.b, h = (.22 * sin(f * PI) + .05 * sin(f * 9 + V.t * 6) + .1 * (f - .5) * sl) * Q.b; x = lerp(Q.s[n * 3], Q.p.x + Q.x.x * e + Q.y.x * o + Q.z.x * h, k); z = lerp(Q.s[n * 3 + 1], Q.p.y + Q.x.y * e + Q.y.y * o + Q.z.y * h, k); w = lerp(Q.s[n * 3 + 2], Q.p.z + Q.x.z * e + Q.y.z * o + Q.z.z * h, k); } a[n * 3] = x;""")
r("""nk = min(NB, max(0, floor(fr * NB))),""","""nk = min(NB, max(0, floor(clamp(fr) * NB))),""")
r("""R = .2, AN = 2.86, fr = BN.on, M1""","""R = .2, AN = lerp(.9, 2.7, sstep(.93, .75, BN.gor)), fr = BN.gor, M1""")
r("""sz_""","""sz_""",0)
r("""faz: 1, yapis: 0, on: 1, ser: 1,""","""faz: 1, yapis: 0, on: 1, gor: 1, ser: 1,""")
r("""kilO.kur(L); kilO.tik(); kilO.ms.visible = true; };""","""kilO.kur(L); kilO.tik(); kilO.ms.visible = true; BN.ok = 1; };""")
open(p,'w').write(s)
