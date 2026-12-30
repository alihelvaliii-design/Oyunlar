import re,sys
p='src/kafa.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("""    /** width of the jaw at the height of the mouth, and of the chin;""","""    /** round V3, laid on last: an oval with a real lower third. Forehead and temples in, the cheekbone the widest place, a plane on it and a slight hollow below, a soft jaw corner at the height of the mouth, a fuller chin */
    oval(a, y, z) {
      if (z < -2.5) return S0; const tz = sstep(-1, 5.5, z), el = top_(a, y, z, 6, 6.2, 7.4, 1.6), ey = top_(a, y, z, 4.4, 6, 9.4, 1.35), cu = top_(a, y, z, 4.9, 3.5, 8.3, 1.5), ks = top_(a, y, z, 5.4, .7, 4.4, 1.9), cn = top_(a, y, z, 1.9, -1.5, 9.4, 1.5);
      return [-egri([[17, 0], [14, .34], [11.8, .5], [9.6, .4], [8.3, .2], [7, 0]], y) * sstep(2.2, 6, a) * tz + .1 * el - .14 * cu + .3 * ks + .2 * cn, -.12 * ks + .06 * ey, .04 * el + .13 * ey - .15 * cu + .04 * cn];
    },
    /** width of the jaw at the height of the mouth, and of the chin;""")
r("""* (1 - .7 * clamp(max(sekil.yasli || 0, sekil.yasliE || 0)))); const o = CAPA.boyun""","""* (1 - .7 * clamp(max(sekil.yasli || 0, sekil.yasliE || 0)))); topla(P, 'oval', (sekil.oval === undefined ? 1 : sekil.oval) * (1 - er)); const o = CAPA.boyun""")
r("gevse: 1, uyumsuz: 1 }","gevse: 1, oval: 1, uyumsuz: 1 }")
r("zy * L(.7, .75), zy * L(.8, .86), 'cene_', 'cene_'); duz(UY.j1, zy * L(.49, .55), zy * L(.6, .69)","zy * L(.72, .75), zy * L(.8, .86), 'cene_', 'cene_'); duz(UY.j1, zy * L(.53, .55), zy * L(.62, .69)")
open(p,'w',encoding='utf8').write(s)
