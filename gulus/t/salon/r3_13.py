p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
d("(!KM.od || KM.od === 'takip'); return k","(!KM.od || /^(takip|koltuk|yikama)/.test(KM.od)); return k")
d("for (let i = 0; i < 5; i++) yer_([0, 9.9, 0], [0, i * TAU / 5, 0], () => kutu(-2.8, -1, 8.5, 2.8, .5, 18));","for (let i = 0; i < (V.q ? 5 : 0); i++) yer_([0, 9.9, 0], [0, i * TAU / 5, 0], () => kutu(-2.8, -1, 8.5, 2.8, .5, 18));")
d("  function sise(t, k, r) {","  let siseN = 0; function sise(t, k, r) { if (!V.q && ST.buyukluk > 2 && siseN++ % 3 === 2) return; /* the weakest phones: a few bottles less */")
open(p,'w',encoding='utf8').write(s)
