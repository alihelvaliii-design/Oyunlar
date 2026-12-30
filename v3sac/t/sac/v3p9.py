f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
# bun: slim strands behind the tie
d("float ka=am*smoothstep(0.,2.5,s);","if(uTop>.5&&ks>0.)dar_*=mix(1.,.34,smoothstep(ks-1.5,ks+1.5,s));float ka=am*smoothstep(0.,2.5,s);")
d("uBas,uZ,uPx","uBas,uTop,uZ,uPx"); d("uBas: { value: 0 },","uBas: { value: 0 }, uTop: { value: 0 },")
d("* (TP.some(t => t.tur === 'topuz') ? .6 : 1); U.uDol","; U.uTop.value = TP.some(t => t.tur === 'topuz') ? 1 : 0; U.uDol")
d("dar_=1.-.7*bk;","dar_*=1.-.7*bk;")
# waves: neighbours in step, hardly any on the crown
d("mix(e2.y>.5?.5:1.5,.35,e.z)","mix(e2.y>.5?.18:1.5,.35,e2.y>.5?0.:e.z)")
d("* .9 + RG[i * 4 + 2] * .5; }","* .9 + RG[i * 4 + 2] * .2; }")
d("am * sstep(0, Z.kivir ? 3.5 : lerp(12, 6, Z.kk), SK[k])","am * (Z.kivir ? sstep(0, 3.5, SK[k]) : sstep(lerp(4, 0, Z.kk), lerp(17, 6, Z.kk), SK[k]))")
# one front edge, no lock hanging alone
d("lerp(4.9, kiv ? .4 : -1, u)","lerp(kiv ? 4.9 : 4, kiv ? .4 : -1, u)")
d("* .9; wz -= .12; }","* .9; wz -= kiv ? .12 : .12 + .5 * sstep(4.5, 7, z); }")
# smoothing without shrinking
d("      for (let t = 0; t < 2; t++) for (let j = 4; j < K - 1; j++) for (let c = 0; c < 3; c++) { const w = o + j * 3 + c; Q[w] = Q[w] * .5 + (Q[w - 3] + Q[w + 3]) * .25; }",
"      if (kiv) for (let t = 0; t < 2; t++) for (let j = 4; j < K - 1; j++) for (let c = 0; c < 3; c++) { const w = o + j * 3 + c; Q[w] = Q[w] * .5 + (Q[w - 3] + Q[w + 3]) * .25; }\n      else for (let t = 0; t < 7; t++) { const f = t & 1 ? -.52 : .5; for (let c = 0; c < 3; c++) { let p = Q[o + 3 + c]; for (let j = 2; j < K - 1; j++) { const w = o + j * 3 + c, a = Q[w]; Q[w] = a + ((p + Q[w + 3]) / 2 - a) * f; p = a; } } }")
open(f,'w').write(s)
