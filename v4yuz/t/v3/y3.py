p='src/kas.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
r("mix(vec3(.84,.38,.06),vec3(.46,.13,.008),h_*h_)","mix(vec3(.86,.38,.035),vec3(.44,.115,.004),h_*h_)")
r(".95,.36+.4*h_,cins_)",".95,.5+.38*h_,cins_)")
r("(m / 8) ** 2 * (40 + 30 * dalga","(m / 8) ** 2 * (24 + 20 * dalga")
r("100 - 75 * (1 - exp(-m.kizar * 1.9))","100 - 42 * (1 - exp(-m.kizar * 1.3))")
r("m.kizar > .28 ? 'Cilt çok kızardı, losyonla yatıştır' : m.kizar > .12 ?","m.kizar > .7 ? 'Cilt pembeleşti, losyon iyi gelir' : m.kizar > .2 ?")
r("f = B.solma || .985","f = B.solma || .976")
r("tutam: kolay > .45 ? 'tutam' : 'tek'","tutam: 'tutam'")
r("tutam: [.23, 12, 11]","tutam: [.25, 16, 11]")
r("dis[i] > .13 ? 1.5 : 1)","dis[i] > .1 ? 1.6 : 1.1)")
r("const cikar = (i, v, kok = true) => { if (S.yok[i]) return;","""/** an empty stroke: never a scolding right after a good one, and it says where to go */
    const bosSoz = t => { if (V.t - (B.okT || -9) < 6) return; B.soyle(C && olc().n ? 'Burası temiz. Parlayan kıllara geç.' : 'Burası temiz.', t); }; const cikar = (i, v, kok = true) => { if (S.yok[i]) return; B.okT = V.t;""")
r("if (!AR.ip.kk) B.soyle('Burada kıl yok, ip boşa döndü.', 1.6);","if (!AR.ip.kk) bosSoz(1.8);")
r("B.soyle('Burada kıl yok. Halkanın içine bir kıl al.', 1.8);","bosSoz(1.8);")
r("B.bosL = (B.bosL || 0) + l; if","if (V.t - (B.okT || -9) < 4) return; B.bosL = (B.bosL || 0) + l; if")
open(p,'w').write(s)
