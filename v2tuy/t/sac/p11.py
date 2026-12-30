p='src/sac.js';s=open(p,encoding='utf8').read()
def r(o,n,c=1):
    global s
    assert s.count(o)==c,(s.count(o),o[:90]); s=s.replace(o,n)
r("Z.buzz ? 3 : Z.kisa ? [5, 6, 7][q]","Z.buzz ? 3 : Z.kisa ? [5, 6, skl ? 6 : 7][q]")
r("    const enUz = Z.kisa ? Z.uzun : Z.uzun,","    /* a beard costs triangles too: bearded people get fewer, a little wider hairs */ const skl = q === 2 && H.kimlik && H.kimlik.sakal, az = skl ? .58 : 1;\n    const enUz = Z.uzun,")
r("204000][q] * (1 - .3 * Z.seyrek)","204000][q] * az * (1 - .3 * Z.seyrek)")
r("floor([9000, 22000, 32000][q] / sr / 2)","floor([9000, 22000, 32000][q] * az / sr / 2)")
r("floor([8000, 22000, 40000][q] / sr / 2)","floor([8000, 22000, 40000][q] * az / sr / 2)")
r("const NB = [900, 2400, 4200][q], sb = [2, 2, 3][q]","const NB = [900, 2400, 4200][q], sb = skl ? 2 : [2, 2, 3][q]")
open(p,'w',encoding='utf8').write(s)
