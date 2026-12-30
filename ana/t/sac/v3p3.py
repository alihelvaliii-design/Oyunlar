f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("1.2 * s / (s + 1.5)) *","1.12 * s / (s + .7)) *")
d("lerp(kiv ? 2.6 : 1.15, 1, pf))","lerp(kiv ? 2.6 : 1.9, 1, pf))")
d("h2 = min(h, .06 + s * .4); dE_ = d2; if (d2 < h2) { dE_ = null; const n = A.n(x, y, z, d2), m = min(h2 - d2, 1.5); x += n[0] * m; y += n[1] * m; z += n[2] * m; const c = dx * n[0] + dy * n[1] + dz * n[2]; if (c < 0) { dx -= n[0] * c; dy -= n[1] * c; dz -= n[2] * c; l = 1 / (hypot(dx, dy, dz) || 1)","h2 = min(h, .06 + s * (kiv ? .4 : .65)); dE_ = d2; if (d2 < h2) { dE_ = null; const n = A.n(x, y, z, d2), m = min(h2 - d2, 1.5); x += n[0] * m; y += n[1] * m; z += n[2] * m; const c = dx * n[0] + dy * n[1] + dz * n[2]; if (c < 0) { dx -= n[0] * c; dy -= n[1] * c; dz -= n[2] * c; l = 1 / (hypot(dx, dy, dz) || 1)")
d("HX = on ? GX * lerp(.92, 1.03, u)","HX = on ? GX * lerp(kiv ? .92 : .83, 1.03, u)")
d("const yk = lerp(6.35 + .4 * r0, 3.2,","const yk = lerp((kiv ? 6.35 : 5.75) + .4 * r0, 3.2,")
d("lerp(-8, -5.2, u)) - r1_)","lerp(-8, -6.6, u)) - r1_)")
d("lerp(HX, HX * 1.06, om))","lerp(HX, HX * .98, om))")
d("aL[o + 1] = i < N ? r() : .55 + .6 * r();","aL[o + 1] = i < N ? r() : Z.kisa || Z.kivir ? .55 + .6 * r() : .3 + .5 * r();")
d("aL[o + 3] = 0;\n","aL[o + 3] = 0; if (i >= N && !Z.kisa && !Z.kivir) aL[o + 2] *= lerp(.6, .1, sstep(4, 7, k[8]));\n")
open(f,'w').write(s)
