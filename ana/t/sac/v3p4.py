f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
# rows where the head is round, few on the straight fall
d("floor(sr * (q ? 1.2 : 1.35))","floor(sr * (q ? 1.25 : 1.6))"); d("(q ? .9 : .84)","(q ? .88 : .76)")
d("uDag: { value: Z.kivir ? 1.02 : Z.kisa ? 1.1 : 1.32 }","uDag: { value: Z.kivir ? 1.02 : Z.kisa ? 1.1 : [1.62, 1.5, 1.4][q] }, uBos: { value: Z.kisa || Z.kivir ? .4 : [.16, .24, .3][q] }")
d("l2.a-mix(.4,.1,","l2.a-mix(uBos,.1,"); d("uSaydam,uLm;","uSaydam,uLm,uBos;")
# height over the skin: hairs of the hairline lie down first, those behind them stand up
d("const bol = 1 - .06","const hy = kiv ? 0 : lerp(4.5, .8, sstep(.2, 2.6, HATG[i])), bol = 1 - .06")
d("1.12 * s / (s + .7)) *","1.12 * s / (s + hy)) *")
d("lerp(1, kiv ? .6 : 1.05, sstep(8, 15, y))","lerp(1, kiv ? .6 : .8, sstep(8, 15, y))")
d("(.8 + .4 * r3_) * (1 + .7 * kiv);","(kiv ? .8 + .4 * r3_ : .92 + .16 * r3_) * (1 + .7 * kiv);")
d("(kiv ? .4 : .65)); dE_","(kiv ? .4 : .5 / hy)); dE_")
d("lerp(kiv ? 2.6 : 1.9, 1, pf)) * lerp(.35, 1, up)","lerp(kiv ? 2.6 : 1.7, 1, pf)) * lerp(.35, 1, up) * (kiv ? 1 : lerp(.35, 1, sstep(4.5, .8, hy)))")
d("S.YR = YR;","S.YR = YR; /* cm behind the hairline */ const HATG = Float32Array.from(KG, k => clamp(hat_(k[6], k[7], k[8]), 0, 9));")
# baby hairs a little stronger, softer ground
d("uGen: { value: Z.kisa ? .013 : .0125 }","uGen: { value: Z.kisa ? .013 : [.017, .0145, .0125][q] }")
d("? 1100 : 2300, 4200","? 1100 : 2900, 4600")
open(f,'w').write(s)
