# one-time edits of round 4, first part
p='src/makyaj.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)
# --- eyes: closed as long as an eye tool is in the hand; the button of the interface has the last word
d("msj = '', msT = 0, hzr = false;\n","msj = '', msT = 0, hzr = false, elle = null, gozY = null, fotoda = false;\n")
d("if (a.goz) { gozH = 1; gozT = -1.5; } T.dondu = {};","if (elle === 0) elle = null; T.dondu = {};")
d("kilTaze() { klT = 0; }, get ucu() { return uc; }, gozKapa(n = 0) { gozH = 1; gozT = n; }, gozAc() { gozH = 0; gozT = 9; },",
"""kilTaze() { klT = 0; }, get ucu() { return uc; }, gozKapa(n = 0) { gozH = 1; gozT = n; }, gozAc() { gozH = 0; gozT = 9; },
      /** what the eyes really do, for the button of the interface; gozDegis() turns it round and gives the new state */
      get gozKapali() { return !!gozIs(); }, gozDegis() { elle = gozIs() ? 0 : 1; return !!elle; },""")
d("if (T.gozTut) { gozH = 1; gozT = 0; } if (gozT > 2.4) gozH = 0; if (gozK !== gozH || gozH) { gozK = clamp(gozK + sign(gozH - gozK) * dt / .16); H.kapat(gozK); }",
"""if (gozT > 2.4) gozH = 0; fotoda = T.imlec !== imlec0; if (fotoda) { /* a photo is taken or the mirror is up: eyes as the interface wants them */ gozY = null; } else { const x = H.ifade('kapaliL'); if (gozY !== null && !b && abs(x - gozY) > .5) { elle = x > .5 ? 1 : 0; gozK = x; } const z = gozIs(); if (gozK !== z || z || gozY === null) { gozK = clamp(gozK + sign(z - gozK) * dt / .16); H.kapat(gozK); } gozY = gozK; }""")
d("HK.goster(u && a && (a.halka !== 0) ? u : null, T.yaricap());","HK.goster(u && a && !fotoda && (a.halka !== 0) ? u : null, T.yaricap());")
d("    }; let kl = true;\n","    }; let kl = true; const imlec0 = T.imlec, gozIs = () => elle !== null ? elle : T.gozTut || gozH || T.a && T.a.goz ? 1 : 0;\n")
d("if (a.goz && pencere(uv, MAKYAJ.WD.g, .012)) { gozH = 1; gozT = 0; if (gozK < 1)","if (a.goz && pencere(uv, MAKYAJ.WD.g, .012)) { if (elle === 0) elle = null; if (gozK < 1)")
d("ucT = 0; const a = T.a; if (h && a && a.goz && pencere(h.uv, MAKYAJ.WD.g, .004)) { gozH = 1; gozT = 0; } },","ucT = 0; },")
# --- the tip of a pencil lies on the line it is pulled to
d("if (a.cek) uv = a.cek(T, uv, basili) || uv;","if (a.cek) { uv = a.cek(T, uv, basili) || uv; if (basili && uc) { const A = mk.adres(uv[0], uv[1]); if (A) { const y = H.yer(A); uc = Object.assign({}, uc, { p: y.p, n: y.n, adr: A }); } } }")
# --- left and right are the sides of the screen
d("T.mesaj = y === 'on' ? 'Ortada biraz kaldı.' : (y === 'sol' ? 'Sol' : 'Sağ') + ' yanakta biraz kaldı.'; }","T.mesaj = soz || (y === 'on' ? 'Ortada biraz kaldı.' : YON[+(y === 'sol')] + ' yanakta biraz kaldı.'); }")
d("yanaDon(E) { if","yanaDon(E, soz) { if")
KY="{ id: 'sol', ad: 'Sol yanı', bak: [2, 6.2, 5], yon: [.8, .02, 1], uzak: 54, oran: .8 }, { id: 'sag', ad: 'Sağ yanı', bak: [-2, 6.2, 5], yon: [-.8, .02, 1], uzak: 54, oran: .8 }"
d(KY,"{ id: 'sag', ad: 'Soldaki yanak', bak: [-2, 6.2, 5], yon: [-.8, .02, 1], uzak: 54, oran: .8 }, { id: 'sol', ad: 'Sağdaki yanak', bak: [2, 6.2, 5], yon: [.8, .02, 1], uzak: 54, oran: .8 }",2)
d("{ id: 'gozSol', ad: 'Sol göz', bak: [3.7, 7.9, 9], yon: [.32, .06, 1], uzak: 21, oran: .9 }, { id: 'gozSag', ad: 'Sağ göz', bak: [-3.7, 7.9, 9], yon: [-.32, .06, 1], uzak: 21, oran: .9 }","{ id: 'gozSag', ad: 'Soldaki göz', bak: [-3.7, 7.9, 9], yon: [-.32, .06, 1], uzak: 21, oran: .9 }, { id: 'gozSol', ad: 'Sağdaki göz', bak: [3.7, 7.9, 9], yon: [.32, .06, 1], uzak: 21, oran: .9 }")
d("bak: 'gozSol'","bak: 'gozSag'",6)
d("  /** B = { arac: [tools]","  /** the views 'sol', 'gozSol' and the picture side v < EKS are the person's own left: on the screen that is right. Words for the player go by the screen */\n  const YON = ['Soldaki', 'Sağdaki'];\n  /** B = { arac: [tools]")
# --- spelling
d("'Kontür'","'Kontur'",2); d("gözaltı toparlandı","göz altı toparlandı"); d("Duman gibi bir göz; ama panda","Duman gibi bir göz olsun, ama panda")
open(p,'w',encoding='utf8').write(s)
