import sys
f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('YOK',c,a[:90]);sys.exit(1)
    s=s.replace(a,b)
# --- less clumping of dry loose hair: sheets, not strings
d("z.kivAmp *= lerp(1, .75, z.kk); } } return z;","z.kivAmp *= lerp(1, .75, z.kk); } } /* dry loose hair lies in broad sheets; only wet or curled hair gathers in strings */ if (!z.kisa && !z.kivir) z.kum *= .28; return z;")
# neighbours share their small differences: locks of about 4 cm, not single strings
d("    const dAy = (x, z) =>","""    /* small differences between guides run softly over the scalp, so neighbours lie together as broad locks; a rest of chance keeps it alive */
    const YR = f32(G * 4, 0); for (let i = 0; i < G; i++) { const k = KG[i], t = Z.tohum % 97; for (let c = 0; c < 4; c++) { const a = .5 + .5 * sin(k[0] * (.62 + .11 * c) + k[2] * (.5 - .13 * c) + t * 1.7 + c * 2.1) * cos(k[1] * (.55 + .09 * c) - k[2] * .37 + t + c * 4.4); YR[i * 4 + c] = Z.kivir ? RG[i * 4 + c] : lerp(clamp(.5 + (a - .5) * 1.25), RG[i * 4 + c], .22); } } S.YR = YR;
    const dAy = (x, z) =>""")
d("(RG[i * 4 + 2] - .5) * .22, .98 + .1 * RG[i * 4], PI)","(RG[i * 4 + 2] - .5) * (Z.kivir ? .22 : .06), .98 + .1 * RG[i * 4], PI)")
d("FI[i] < 1.5 + (RG[i * 4 + 3] - .5) * .25)","FI[i] < 1.5 + (Z.kivir ? RG[i * 4 + 3] - .5 : .5 * sin(KG[i][1] * .9 + Z.tohum)) * .25)")
d("const k = KG[i], R = i * 4, r0 = RG[R], r1_ = RG[R + 1], r2_ = RG[R + 2], r3_ = RG[R + 3], hac = S.hac[i], uc = S.uc[i], dg = S.dag[i], yn = YN[i], on = ONG[i], u = SR[i]","const k = KG[i], R = i * 4, r0 = YR[R], r1_ = YR[R + 1], r2_ = YR[R + 2], r3_ = YR[R + 3], hac = S.hac[i], uc = S.uc[i], dg = S.dag[i], yn = YN[i], on = ONG[i], u = SR[i]")
# parting: no valley, the hair stands up beside it at once
d("lerp(kiv ? 2.6 : .4, 1, pf)) * lerp(.35, 1, up)","lerp(kiv ? 2.6 : 1.15, 1, pf)) * lerp(.35, 1, up)")
d("pt = lerp(kiv ? 1.15 : .42, 1, sstep(0, 7.5, dAy(x, z) + s * .1)), h = .1 + kal * (s < 24 ? 1.5 * s / (s + 7) : 1.16) *","pt = lerp(kiv ? 1.15 : .8, 1, sstep(0, 5, dAy(x, z) + s * .1)), h = .1 + kal * (kiv ? (s < 24 ? 1.5 * s / (s + 7) : 1.16) : 1.24 * s / (s + 2.2)) *")
# the curtain: front part before the shoulder, rest behind; it parts only on the shoulder itself
d("const om = sstep(0, -7, y), omz = r3_ < .24 && !kiv && u > .3, tx = yn * (omz ? HX + (.4 + 2.8 * r1_) * sstep(1, -8, y) : on ? HX + (lerp(-3.6, 2.4, u) + (r2_ - .5) * 2) * sstep(1.5, -8, y) : HX * (1 - .1 * om) + u * 1.6 * om), tz = omz ? lerp(HZ, 1.4 - 3.4 * r0, sstep(6, -4, y)) : on ? lerp(HZ, lerp(6.4, 1.4, u) + (r0 - .5) * 1.6, om) + (y < -5 ? min(4.5, (-5 - y) * .7) * lerp(1, .4, u) : 0) : lerp(HZ, min(HZ, lerp(-6.4, -2.6, u) - r1_), om) - max(0, -4 - y) * .22;",
"const om = sstep(-1, -8, y), omz = OMZ[i] && kiv === 0, tx = yn * (kiv ? (on ? HX + (lerp(-3.6, 2.4, u) + (r2_ - .5) * 2) * sstep(1.5, -8, y) : HX * (1 - .1 * om) + u * 1.6 * om) : on ? lerp(HX, lerp(3.6, 7.6, u) + (r2_ - .5) * .8, sstep(3, -9, y)) : lerp(HX, HX * .96, om)), tz = on ? lerp(HZ, (kiv ? lerp(6.4, 1.4, u) : lerp(7, 4.6, u)) + (r0 - .5) * (kiv ? 1.6 : .6), kiv ? sstep(0, -7, y) : om) + (y < -5 ? min(4.5, (-5 - y) * .7) * lerp(1, kiv ? .4 : .7, u) : 0) : lerp(HZ, min(HZ, (kiv ? lerp(-6.4, -2.6, u) : lerp(-8, -6.6, u)) - r1_), kiv ? sstep(0, -7, y) : om) - max(0, -4 - y) * .22;")
d("const dAy = (x, z) => abs","const OMZ = new Uint8Array(G); const dAy = (x, z) => abs")
# hair between two parts of the curtain follows its own part only
d("O[c][o + 3] = w[c] / ws; }","O[c][o + 3] = w[c] / ws; } if (!Z.kisa && !Z.kivir && !Z.afro) { let t = 0; for (let c = 0; c < 3; c++) { if (c && (ONG[bi[c]] !== ONG[bi[0]] || YN[bi[c]] !== YN[bi[0]])) O[c][o + 3] = 0; t += O[c][o + 3]; } for (let c = 0; c < 3; c++) O[c][o + 3] /= t; }")
# lengths: one hem; taper over the last centimetres, not over half the hair
d("* (1 - kt * .42 * R1 * sstep(5, 17, tk)) * (1 - min(.4, kt) * .3 * RG[aG[i * 4] * 4 + 1]) * (.97 + .03 * R0) - kt * R0 * 1.2;","* (1 - (kt > .3 ? kt * .42 : .035) * R1 * sstep(5, 17, tk)) * (1 - (kt > .3 ? .12 * RG[aG[i * 4] * 4 + 1] : 0)) * (.97 + .03 * R0) - (kt > .3 ? kt * R0 * 1.2 : 0);")
d("vS=vec4(aR.xyz,t);","vS=vec4(aR.xyz,t);vBo=(1.-t)*aL.x;",1)
d("varying float vAl,vGr;","varying float vAl,vGr,vBo;",2)
d("smoothstep(.45,1.,t))*mix(mix(.22,","mix(smoothstep(.45,1.,t),1.-smoothstep(0.,7.,(1.-t)*aL.x),smoothstep(14.,22.,uLm)))*mix(mix(.22,")
d("float uc=smoothstep(.62+.34*l.b,1.,vS.w);","float uc=mix(smoothstep(.62+.34*l.b,1.,vS.w),1.-smoothstep(0.,.3+2.6*(1.-l.b),vBo),smoothstep(14.,22.,uLm));")
d("mix(1.5,.35,e.z)","mix(e2.y>.5?.5:1.5,.35,e.z)")
open(f,'w').write(s)
