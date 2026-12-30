p='src/kafa.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("    /** width of the jaw at the height of the mouth, and of the chin;","""    /** a woman's nose: the whole of it a little smaller, narrower at the root, the tip round and a touch higher */
    burun_(a, y, z) {
      const w = sstep(2.5, 1.2, a) * sstep(2.9, 4, y) * sstep(9.4, 7.6, y) * sstep(9.2, 10.4, z); if (w < .01) return S0; const uc = top_(a, y, z, 0, 4.9, 12.6, 1.5);
      return [-a * w * (.1 + .05 * sstep(5.5, 7.2, y)), .1 * w * sstep(7.5, 5, y) + .06 * uc, -.2 * uc - .05 * w];
    },
    /** width of the jaw at the height of the mouth, and of the chin;""")
r("topla(P, 'oval', (sekil.oval === undefined ? 1 : sekil.oval) * (1 - er));","topla(P, 'oval', (sekil.oval === undefined ? 1 : sekil.oval) * (1 - er)); topla(P, 'burun_', 1 - er);")
r("gozYap(k, 1.472 * olc)","gozYap(k, 1.472 * olc * (k.cins === 'e' ? 1 : 1.035))")
r("ort = (er ? .15 : .12)","ort = (er ? .15 : .085)")
r("topla(P, 'yumusak', 1 - er);","topla(P, 'yumusak', (1 - er) * 1.35 + er * .25);")
r("(sekil.dolgu === undefined ? 1 : sekil.dolgu) * (1 - .5 * er)","((sekil.dolgu === undefined ? 1 : sekil.dolgu) + .25 * (1 - er)) * (1 - .5 * er)")
r("DIN.gul = r.a(.14, .26);","DIN.gul = r.a(.2, .34);")
open(p,'w',encoding='utf8').write(s)
