p='src/beden.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("don: 0 }\n  }, EL_AD = {","""don: 0 },
    // irons along the tool, small scissors, razors; palms round bottles (r: how far the middle of the bottle lies under the finger joints, g: back towards the wrist)
    utu: { tur: 'avuc', c: [.7, 1.08, 1.12, 1.16, 1.2], p: [0, 0, -21.5], f: v3(.25, .93, .28), th: v3(0, -.28, .96) }, makasK: { s: 11.3, c: [.45, .62, .72, .8, 1], don: 0, tur: 'makas' },
    ustura: { s: 0, c: [.5, .62, .7, .84, 1], p: [6.2, 0, -.3], yon: v3(-.95, 0, .3), don: 0 }, jilet: { s: 0, c: [.6, .78, .84, 1, 1.1], p: [5.6, 0, -6.6], yon: v3(-.62, 0, .78), don: 0 }, ense: { s: 9.6, c: [.6, .78, .84, 1, 1.1], don: 0 },
    sprey: { tur: 'avuc', c: [.62, .5, .92, .96, 1], p: [0, -4.4, -2.6], f: v3(.5, 0, .87), th: Y_, r: 3, g: .4 }, kutu: { tur: 'avuc', c: [.5, .84, .88, .92, .96], p: [0, -6.4, -1.15], f: v3(.6, 0, .8), th: Y_, r: 3.2, g: .6 }, kutuK: { tur: 'avuc', c: [.55, .92, .96, 1, 1.04], p: [0, -5.6, -.95], f: v3(.6, 0, .8), th: Y_, r: 2.8, g: .4 },
    dus: { tur: 'avuc', c: [.72, 1.1, 1.14, 1.18, 1.22], p: [0, -11, -5], f: v3(.6, 0, .8), th: v3(0, .98, .2) }, sise: { tur: 'avuc', c: [.5, .8, .84, .88, .92], p: [0, 0, -9.4], f: v3(1, 0, 0), th: Z_, r: 3, g: .5 }
  }, EL_AD = { sprey: 'sprey', spreySac: 'kutu', koruyucu: 'kutuK', dus: 'dus', sampuan: 'sise', krem: 'sise', ustura: 'ustura', jilet: 'jilet', ense: 'ense',""")
d("masa: 'sap', duzlestirici: 'sap'","masa: 'utu', duzlestirici: 'utu'"); d("percem: 'makas'","percem: 'makasK'")
d(".multiplyScalar(.25).addScaledVector(a, 2.1); cevir(q1, f, th, G.f, G.th); }",".multiplyScalar(.25).addScaledVector(a, G.r || 2.1).addScaledVector(f, -(G.g || 0)); cevir(q1, f, th, G.f, G.th); }")
open(p,'w',encoding='utf8').write(s)
