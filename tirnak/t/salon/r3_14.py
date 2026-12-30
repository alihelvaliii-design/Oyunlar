p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
d("function yap_(l, w, kalk, dus, n = 4) { n =","function yap_(l, w, kalk, dus, n = 4) { if (!V.q) return yapB_(l, w, kalk, dus); n =")
d("let siseN = 0; function sise(t, k, r) { if (!V.q && ST.buyukluk > 2 && siseN++ % 3 === 2) return; /* the weakest phones: a few bottles less */","function sise(t, k, r) {")
d("if (st === 3) { const n = round(D / 300); for (let i = 0; i < n; i++) yer_([0, H, -D / 2 + D * (i + .5) / n]","if (st === 3) { const n = max(1, round(D / 450)); /* two rows: the name over the window stays free */ for (const s of [-1, 1]) for (let i = 0; i < n; i++) yer_([s * W * .22, H, -D / 2 + D * (i + .5) / n]")
d("for (const z of [-60, 0, 60]) isik_(0, -72, z, .9, .5);","for (const z of [-60, 0, 60]) isik_(0, -72, z, .7, .5);")
open(p,'w',encoding='utf8').write(s)
