p='src/kas.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
r("uniform sampler2D uKil,uGoz;varying vec2 vB;vec4 kl_;float alt_;float bg_(vec2 u){return texture2D(uGoz,u*.55).r*.7+texture2D(uGoz,u*1.5+.3).g*.3;}","uniform sampler2D uKil;varying vec2 vB;vec4 kl_;float alt_;float bg_(vec2 u){return .5+.2*sin(u.x*3.1+1.7*sin(u.y*2.3))+.17*sin(u.y*5.3-u.x*2.2+1.3*sin(u.x*3.7))+.08*sin(u.x*11.+u.y*7.);}")
r("hh=(bg_(cm_)*.16+kl_.a*.07)","hh=(bg_(cm_)*.1+kl_.a*.05)")
r("""if (y + yh > sy - 12) { /* no room above: beside it */ const d = yw + BN.W * px * .55 + 14; if (sx + d + yw < sag) x = sx + d; else if (sx - d - yw > sol) x = sx - d; else y = min(al - yh, sy + yh + 40); }""","""if (y + yh > sy - 12) { /* no room above: beside it; on the left below the message */ const yr = BN.W * px * .42 + 14, sg = sag - sx - yr, sl = sx - yr - sol, R = sg > 105 || sg > sl, e = min(1, (R ? sg : sl) / (yw * 2)); if (e > .3) { b *= e; yw *= e; yh *= e; x = R ? sx + yr + yw : sx - yr - yw; y = R ? max(us - 30 + yh, min(y, sy)) : max(us + 78 + yh, min(y, sy)); } else y = min(al - yh, sy + yh + 40); }""")
r(".8, 3.4), yw = BN.W * b * px / 2 + 8, yh = BN.Hh * b * px / 2 + 8; let x =",".8, 3.4); let yw = BN.W * b * px / 2 + 8, yh = BN.Hh * b * px / 2 + 8, x =")
r("dk = C.position.distanceTo(wp) - 5, px = V.h / (2 * Math.tan(C.fov * PI / 360) * dk), b = clamp","dk = C.position.distanceTo(wp) - 5, px = V.h / (2 * Math.tan(C.fov * PI / 360) * dk); let b = clamp")
r("'bant4'","'bant5'")
open(p,'w').write(s)
