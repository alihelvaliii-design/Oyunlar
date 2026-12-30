f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("mix(e2.y>.5?.18:1.5,.35,e2.y>.5?0.:e.z)","mix(e2.y>.5?mix(.18,1.3,smoothstep(.65,.95,e.y)):1.5,.35,e2.y>.5?0.:e.z)")
d("* .9 + RG[i * 4 + 2] * .2; }","* .9 + RG[i * 4 + 2] * lerp(.2, 2.2, Z.kk); }")
d("lerp(1, lerp(.85, 1,","lerp(1, lerp(lerp(.85, 1, Z.kk), 1,"); d("Z.kivir ? .27 : .42, d)","Z.kivir || Z.kk > .5 ? .27 : .42, d)")
d("T.top[i] += dt * 4.5;","T.top[i] += dt * 2.6;"); d("T.duz[i] + dt * 1.5)","T.duz[i] + dt * .8)"); d("T.taran[i] + dt * 1.6)","T.taran[i] + dt * .8)")
open(f,'w').write(s)
