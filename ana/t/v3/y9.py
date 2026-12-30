p='src/tuy.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
r("BN.yapis + cm * .11)","BN.yapis + cm * .26)")
r("if (BN.yapis > .55 && BN.yapis < 1)","if (BN.yapis > .4 && BN.yapis < 1)")
r("BN.ov = BN.yapis < .72; if","BN.ov = BN.yapis < .72; if (BN.ov) { BN.yapis = min(1, BN.yapis + .16); BN.U.uYap.value = BN.yapis; ses('tut'); } if")
r("say.isindi = 1; taze(); T.mesaj = GO.oto ? 'Ağda kıvamında, şimdi sür.' : 'Kıvamı yakaladın, düğmeyi bırak ve sür.'; ses('tik'); T.taze && T.taze(); }","say.isindi = 1; taze(); ses('tik'); T.taze && T.taze(); T.mesaj = GO.oto ? 'Ağda kıvamında, şimdi sür.' : 'Kıvamı yakaladın, düğmeyi bırak ve sür.'; }")
r("o.push({ id: 'losyon', ad: 'Losyonla temizle', arac: 'losyon', oran: clamp(alanP('losyon') / .72) }, { id: 'pudra', ad: 'Hafifçe pudrala', arac: 'pudra', oran: clamp(alanP('pudra') / .72) }, {","/* who starts with the wax has left the preparation out: it no longer stands in the way */ for (const [id, ad] of [['losyon', 'Losyonla temizle'], ['pudra', 'Hafifçe pudrala']]) { const x = clamp(alanP(id) / .72); if (!say.sira || x >= .995) o.push({ id, ad, arac: id, oran: x }); } o.push({")
r("kz = (ter ? .5 : .14) + (1 - ql) * .22","kz = (ter ? .3 : .12) + (1 - ql) * .12")
open(p,'w').write(s)
