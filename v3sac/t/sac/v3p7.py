f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
# guides of loose hair: B-spline, the bend spreads over the whole round of the head
d("+ (3 * b - a - 3 * c + d) * t * t * t);\n    /** guides","+ (3 * b - a - 3 * c + d) * t * t * t), bsp = (a, b, c, d, t) => { const q = 1 - t, t2 = t * t, t3 = t2 * t; return (q * q * q * a + (3 * t3 - 6 * t2 + 4) * b + (-3 * t3 + 3 * t2 + 3 * t + 1) * c + t3 * d) / 6; };\n    /** guides")
d("w = (m * G + i) * 4; dP[w] = kat(","w = (m * G + i) * 4, kat = yum && tut[i] < 0 && j ? bsp : cr; dP[w] = kat(")
d("Xe = Q.slice(); const kat = (a, b","Xe = Q.slice(), yum = !Z.kisa && !Z.kivir && !Z.afro; const cr = (a, b")
d("} } } O[c]","} } } O[c]",0)
# bun: slow turns, fine strands
d("uk = u < 6 ? u : 6 + (u - 6) * .34,","uk = u < 6 ? u * .6 : 3.6 + (u - 6) * .28,")
d("U.uGen.value = gen * pow(1 / f, .62);","U.uGen.value = gen * pow(1 / f, .62) * (TP.some(t => t.tur === 'topuz') ? .6 : 1); U.uDol.value = dol0 * (TP.length ? .55 : 1);")
d("if (d === SY.d) return; SY.d = d;","const an_ = d * 4 + (TP.length ? TP.some(t => t.tur === 'topuz') ? 2 : 1 : 0); if (an_ === SY.d) return; SY.d = an_;")
d("const dag0 = U.uDag.value;","const dag0 = U.uDag.value, dol0 = U.uDol.value;")
# even tone of neighbouring ribbons
d("float ao=mix(.64,1.,clamp(aL.y*.9+.3,0.,1.));","float ao=mix(uLm>21.5?.84:.64,1.,clamp(aL.y*.9+.3,0.,1.));")
d("uKal: { value: Z.kisa ? .5 : Z.kivir ? 2 : .8 }","uKal: { value: Z.kisa ? .5 : Z.kivir ? 2 : 1 }")
# hairline: fine starts, parting a thin line
d("(uBant.w>0.?smoothstep(-.12,.9,s_):uLm>22.?smoothstep(-.35,.6,s_)","(uBant.w>0.?smoothstep(-.12,1.7,s_):uLm>21.5?smoothstep(-.25,1.3,s_)")
d("smoothstep(-.3,2.1,vD","smoothstep(-.6,2.1,vD")
d("lerp(1, lerp(.62, 1,","lerp(1, lerp(.85, 1,"); d("sstep(.03, Z.kivir ? .27 : .8, d)","sstep(.03, Z.kivir ? .27 : .42, d)")
open(f,'w').write(s)
