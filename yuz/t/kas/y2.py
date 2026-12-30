f='src/kas.js';s=open(f,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('YOK' if not c else 'COK',c,a[:90]); return
    s=s.replace(a,b)
# ---- words
d("'Cımbız silindi.'","'Cımbızın ucunu temizledin.'")
d("ad: 'Erkek doğal'","ad: 'Doğal erkek'"); d("ad: 'Kendi şekli',","ad: 'Kendi şeklinde',")
d("aynadaki hali.","aynadaki hâli.")
d("ek.push('jelle de sabitle')","ek.push('bir de jelle sabitle')")
d("return { baslik, soz: r.sec(S[sek]) + (ek.length ?","""/* 'only …' and then a second wish would contradict itself */ if (ek.length) { S.dogal[0] = 'Kalın kalsın, çevresini temizle.'; S.kendi = ['Şeklini bozma, fazlalıkları al.', 'Kendi kaşım güzel, çevresini temizle.']; }
    return { baslik, soz: r.sec(S[sek]) + (ek.length ?""")
for a,b in [('al','Tüy al'),('duzelt','Düzelt'),('doldur','Doldur'),('renk','Renk'),('bitir','Bitir')]:
    i=s.index("KASALET = ["); j=s.index("]];",i); s=s[:i]+s[i:j].replace("', '"+a+"']","', '"+b+"']").replace("'"+a+"'","'"+b+"'" if s[i:j].count("'"+a+"'") else "'"+a+"'")+s[j:]
s=s.replace("['goz', 'Gözler', 'bitir']];","['goz', 'Gözler', 'Bitir']];",1)
i=s.index("const SAKALET = ["); j=s.index("]];",i)+3; s=s[:i]+s[i:j].replace("'hazirla'","'Hazırla'").replace("'kes'","'Kes'").replace("'bitir'","'Bitir'")+s[j:]
d("ipucu: tur === 'sinek' ? 'Havlu yumuşatır, köpük korur. Usturayı kılın yattığı yöne çek.' : 'Önce makineyle boyu eşitle, sonra köpükle ustura, çizgiler en son.' };","ipucu: sakalIpucu(tur, h.boy && uz > h.boy * 1.2) };")
d("  function sakalIstek(r, k, zor = .3) {","""  /** the hint names the same steps in the same order as the list beside it */
  const sakalIpucu = (tur, boyVar) => tur === 'sinek' ? 'Havlu yumuşatır, köpük korur. Usturayı kılın yattığı yöne çek.' : `Havludan sonra ${boyVar ? 'boyu eşitle, ' : ''}köpük sür, ${tur === 'biyik' ? 'bıyığın dışını usturayla al.' : tur === 'keci' || tur === 'top' ? 'çizginin dışını usturayla al.' : 'yanağın üstünü ve boynu usturayla al.'}`;
  function sakalIstek(r, k, zor = .3) {""")
# ---- tip of the tool: eye near it, handle to the outside, softer second hand
d("imlec() { const id = B.imId ? B.imId() : B.alet;","kapBak: null, imlec() { const id = B.imId ? B.imId() : B.alet;")
d("B.kamYon(-.3, .62, -.72, v3())","B.kamYon(lerp(.02, -.42, sstep(-3.2, 3.2, B.uc.x)), .62, -.72, v3())")
d("      tikTaban(dt) { B.ucT += dt;","""      /** the eye next to the tip narrows and shuts by itself, and opens a moment after the hand has gone. Somebody else who moves the lids (button, photo) has the last word */
      gozler(dt) { for (const [i, L] of [[0, null], [1, null]]) { const q = H.goz[i].g.position, ad = q.x > 0 ? 'kapaliL' : 'kapaliR', e = B.gz[i], dx = max(0, abs(B.uc.x - q.x) - 1.35), dy = max(0, abs(B.uc.y - q.y) - .5), d = B.uc.z < q.z - 1 || B.ucT > .25 || B.imHide ? 9 : hypot(dx, dy), h = d < .75 ? 1 : .42 * (1 - sstep(.75, 1.7, d)), simdi = H.ifade(ad); if (e.son !== null && abs(simdi - e.son) > .002) { e.son = null; e.v = 0; e.sus = .6; } if (e.sus > 0) { e.sus -= dt; continue; } if (e.son === null) { if (!h || simdi > .02) continue; } if (h >= e.v - .001) e.bek = .45; else if ((e.bek -= dt) > 0) continue; const v = abs(h - e.v) < .02 ? h : lerp(e.v, h, yumus(h > e.v ? 16 : 7, dt)); if (v !== e.v || e.son === null) { e.v = v; H.ifade(ad, v); e.son = v; } if (!v && !h) e.son = null; } }, gz: [0, 1].map(() => ({ v: 0, son: null, bek: 0, sus: 0 })),
      tikTaban(dt) { B.gozler(dt); B.ucT += dt;""")
# second hand: shade
d("const hd = v3(), yn = v3(), p = v3(), U = { uGoz: H.U.uGoz };","const hd = v3(), yn = v3(), p = v3(), nr = v3(0, 0, 1), U = { uGoz: H.U.uGoz }; let gl = null;")
d("ms.castShadow = true; g.add(ms);\n    };\n    return { bas(q, n, yon) { if (!ms) kur();","ms.castShadow = true; g.add(ms); if (SAHNE.golge) { gl = SAHNE.golge(); g.add(gl.ms); }\n    };\n    return { bas(q, n, yon) { if (!ms) kur(); nr.copy(n);")
d("ms.visible = op > .01; if (!ms.visible) return; p.lerp(hd, yumus(14, dt));","ms.visible = op > .01; if (!ms.visible) { if (gl) gl.ms.visible = false; return; } p.lerp(hd, yumus(14, dt)); if (gl) gl.koy(p, nr, yn, .62, 3.4, op * op * .95);")
d("sil() { if (ms) { ms.geometry.dispose(); ms.material.dispose(); g.remove(ms); } } };\n  }\n  const _y1","sil() { if (gl) gl.sil(); if (ms) { ms.geometry.dispose(); ms.material.dispose(); g.remove(ms); } } };\n  }\n  const _y1")
# ---- brow tools
d("for (const [j] of bul(X, .17, j => j !== i && S.tur[j] !== 2 && (dis[j] > .03) === dd && kokU(X, j) < .16).sort((a, b) => a[1] - b[1]).slice(0, 2)) L.push(j); }","for (const [j] of bul(X, dd ? .27 : .17, j => j !== i && S.tur[j] !== 2 && (dis[j] > .03) === dd && kokU(X, j) < (dd ? .26 : .16)).sort((a, b) => a[1] - b[1]).slice(0, dd ? 4 : 2)) L.push(j); }")
d("+ (L.length - 1) * .05, son:","+ (L.length - 1) * .025, son:")
d("if (!G) { if (B.bosta) return; const i = q.X && bolgede(q) ? goster(q) : -1; if (i >= 0 && q.o.hiz < 260) AR.cimbiz.tut(i, q); return; }","if (!G) { /* the hand may stay down: over the next stray hair the tweezers take it at once */ if (B.bosta && V.t - (B.popT || 0) < .14) return; const i = q.X && bolgede(q) ? goster(q) : -1; if (i >= 0 && q.o.hiz < 420 && (!B.bosta || !C || dis[i] > .03)) AR.cimbiz.tut(i, q); return; }")
d("G = null; B.bosta = true; isaret([]);","G = null; B.bosta = true; B.popT = V.t; isaret([]);")
d("B.uc.copy(uc); B.ucN.copy(G.n); B.ucT = 0;","B.uc.copy(uc); B.ucN.copy(G.n); B.ucT = 0;")
d("if (d < .1) { if (C && dis[i] < .02 && S.rnd[i] < kolay * 1.35) continue;","if (d < .17) { if (C && dis[i] < .02 && (d > .1 || S.rnd[i] < kolay * 1.35)) continue;")
s=s.replace("addScaledVector(bk, 9)","addScaledVector(bk, 34)").replace("addScaledVector(sk, 9)","addScaledVector(sk, 34)")
d("addScaledVector(Y, .5))","addScaledVector(Y, 1.4))"); d("addScaledVector(Y, -.6))","addScaledVector(Y, -1.6))")
d("AR.jilet = { gez: yonBak(.4),","""/** the razor clears big places fast, but near the line it does not know what may stay */
    const jiletKorur = i => S.rnd[i] < kolay * lerp(.35, 1.5, sstep(.04, .2, -dis[i])); AR.jilet = { gez(q) { if (!bolgede(q)) { halka.op = 0; isaret([]); return; } halka.koy(q.p, q.n, .36, '#ffffff'); halka.op = .5; isaret(bul(q.X, .36, i => S.tur[i] !== 2 && kokU(q.X, i) < .36).map(([i]) => [i, C && dis[i] < .02 ? jiletKorur(i) ? 0 : T.kilavuz ? -.85 : 0 : .7])); },""")
d("AR.jilet.n = 0; B.kaydet(); sonX = q.X;","isaret([]); AR.jilet.n = 0; AR.jilet.ic = 0; B.kaydet(); sonX = q.X;")
d("serit(a, b, .42, i => { const ic = C && dis[i] < .02; if (ic && S.rnd[i] < kolay * 1.3) return;","serit(a, b, .36, i => { const ic = C && dis[i] < .02; if (ic && S.L[i] > .03) { if (jiletKorur(i)) return; if (++AR.jilet.ic === 5) { B.soyle('Jilet çizginin içine girdi. Kenara yakın yeri cımbızla al.', 3); titre(20); B.irkil(.4); } }")
d("B.kizar(b, .4, .012 + (q.o.hiz > 900 ? .05 : 0)); }","B.kizar(b, .4, .02 + (q.o.hiz > 900 ? .05 : 0)); }")
# cut hairs of the brow: short bits that drop at once
d("v: v3(Math.random() * 4 - 2, 3, 6), d, L: p, r: S.r[i] * .9, ton: [...S.ton.slice(i * 3, i * 3 + 3)], om: .9 }); } S.L[i] = L;","v: v3(Math.random() * 3 - 1.5, 1, 5), d, L: min(p * .5, .3), r: S.r[i] * .8, ton: [...S.ton.slice(i * 3, i * 3 + 3)], om: .45 }); } S.L[i] = L;")
d("if (p > .05) { const d = kT(i, v3()); ucan.ekle","if (p > .05 && S.rnd[i] < .6) { const d = kT(i, v3()); ucan.ekle")
# lotion: both brows
d("B.z.yatis = (B.z.yatis || 0) + k * .16; B.z.islak = 1;","{ /* both brows want it */ const Y2 = yatisO(), a = k * .16; q.s < .9 ? (Y2[0] += a / 2, Y2[1] += a / 2) : Y2[q.yn > 0 ? 1 : 0] += a; B.z.yatis2 = Y2.map(v => +min(2, v).toFixed(3)); B.z.yatis = min(...Y2) * 2; } B.z.islak = 1;")
d("    function adimlar() {\n      const m = olc(), b = B.b0,","    const yatisO = () => (B.z.yatis2 || [(B.z.yatis || 0) / 2, (B.z.yatis || 0) / 2]).slice();\n    function adimlar() {\n      const m = olc(), b = B.b0,")
d("clamp((B.z.yatis || 0) / 1.6) * (m.kalinti > .05 ? .6 : 1)); return L;","yatisO().reduce((a, v) => a + clamp(v / .8) / 2, 0) * (m.kalinti > .05 ? .6 : 1), 'losyon'); return L;")
d("B.z.yatis = 2; for","B.z.yatis = 2; B.z.yatis2 = [1, 1]; for")
i=s.index("    function adimlar() {\n      const m = olc(), b = B.b0,"); j=s.index("return L;\n    }",i); q=s[i:j]
q=q.replace("ek = (ad, o) => { o = clamp(o); L.push({ ad, oran: o, bitti: o >= .97 }); }","ek = (ad, o, k) => { o = clamp(o); L.push({ ad, oran: o, bitti: o >= .97, k }); }")
for a,b in [("or(m.ara, b.ara)","ara"),("or(m.alt, b.alt)","alt"),("or(m.ust, b.ust)","ust"),("or(m.uzun, b.uzun)","uzun"),("* (B.z.doldu ? 1 : 0)","dolgu"),("max(.05, b.rf - .07))","renk"),("/ max(1, m.rn) * 1.25","lam"),("/ max(1, m.rn) * 1.15","jel")]:
    assert q.count(a+")")==1,(a,q.count(a+")")); q=q.replace(a+")",a+", '"+b+"')")
s=s[:i]+q+s[j:]
# score tells the same story as the steps
d("if (C && m.dis > B.b0.dis * .85) t = min(t, 30); if (B.z.cirak)","if (C && m.dis > B.b0.dis * .85) t = min(t, 30); { const A = adimlar().filter(a => a.k !== 'losyon'); if (A.length) t = min(t, 34 + 66 * A.reduce((a, q) => a + min(1, q.oran / .97), 0) / A.length); } if (B.z.cirak)")
d("ek('Temizlik', 30, 100 * (1 - m.dis / max(26, B.b0.dis * .8)),","ek('Temizlik', 34, 100 * (1 - max(0, m.dis - 1.5) / max(18, B.b0.dis * .62)),")
d("sonraki, at() { B.kesG(); for (const k in AR) AR[k].kes && AR[k].kes(); tent.kapa(); S.cek = null; bantSil();","sonraki, oneri, at() { B.kesG(); for (const k in AR) AR[k].kes && AR[k].kes(); tent.kapa(); S.cek = null; bantSil();")
# next place and tool of the step
d("    let sn = -1; function sonraki() { if (!C) return null; if","""    const simdi = () => adimlar().find(a => !a.bitti), acik = () => lin(boyaR(hed.renk))[0] > kilRengi(H.kimlik, KK.veri)[0] * 1.6;
    /** the tool for the step of now: the only one with a dot in the tray */
    function oneri() { const a = simdi(); if (!a) return []; const m = olc(); if (BN || B.z.agda && m.kalinti > .03 && !B.z.krem) return ['bant']; if (B.z.krem) return B.z.krem.t >= 9 ? ['pamuk'] : [B.z.krem.ad]; switch (a.k) { case 'uzun': return ['makas']; case 'dolgu': return ['kalem']; case 'renk': return [acik() && !B.z.acildi ? 'acici' : 'boya']; case 'lam': return ['lam']; case 'jel': return ['jel']; case 'losyon': return ['pamuk']; case 'ust': case 'ara': return m[a.k] > 26 && hed.sekil === 'ince' ? ['ip'] : ['cimbiz']; default: return ['cimbiz']; } }
    const yerK = (yn, s, t) => { const a = H.adr(...uvK(yn, s, t)); return a ? H.yer(a).p.toArray() : null; };
    let sn = -1; function sonraki() { const a = simdi(); if (a && C && !/^(ara|alt|ust)$/.test(a.k)) { if (a.k === 'losyon') { const y2 = yatisO(), sd = y2[0] <= y2[1] ? 0 : 1; return yerK(sd ? 1 : -1, 2.9, 1.75); } if (a.k === 'dolgu' || a.k === 'lam' || a.k === 'jel' || a.k === 'renk') { /* the emptiest or least done piece of the two shapes */ let e = 9, r = null; for (const sd of [0, 1]) for (let x = 0; x < 5; x++) { let v = 0, n = 0; if (a.k === 'dolgu') { for (let u = 0; u < 4; u++) for (let k = 0; k < NY; k++) v += min(1.2, yog[(sd * NY + k) * NX + x * 4 + u + 2]); } else { const f = a.k === 'renk' ? S.bk : S.sabit; for (let i = 0; i < S.n; i++) if (!S.yok[i] && S.tur[i] < 2 && (yan[i] > 0 ? 1 : 0) === sd && floor(hx[i] * 5) === x) { v += min(1, f[i]); n++; } v = n > 3 ? v / n * 8 : 8.5; } if (v < e - .01) { e = v; r = [sd, x]; } } if (r) { const x = (r[1] + .5) / 5; return yerK(r[0] ? 1 : -1, lerp(C.s0, C.s1, x), orta(C, x)); } } if (a.k === 'uzun') { for (let i = 0; i < S.n; i++) if (!S.yok[i] && S.tur[i] !== 2 && S.L[i] > .98 && dis[i] < .05) return [iP[i * 3], iP[i * 3 + 1], iP[i * 3 + 2]]; } } if (!C) return null; if""")
# the lesson and everybody: one hair always glows
d("disari(i)) L.push(i); } for (const i of kgL)","disari(i)) L.push(i); } else if (C && T.kilavuz && !G && !vur.length && !IP && m.n && /^(cimbiz|ip|agda|jilet)$/.test(B.alet)) { /* always at least the next one, the one the finger points at */ sonraki(); if (sn >= 0 && disari(sn)) { L.push(sn); for (const [j] of bul(kX(sn), .2, j => j !== sn && disari(j)).slice(0, 2)) L.push(j); } } for (const i of kgL)")
d("const v = .3 + .25 * sin(V.t * 5); for (const i of L) { S.par[i] = v; S.bicim(i); } kgL = L; }","const v = L.length < 4 ? .72 + .24 * sin(V.t * 5) : .3 + .25 * sin(V.t * 5); for (const i of L) { S.par[i] = v; S.bicim(i); } kgL = L; }")
d("if (id === 'ayna') AR.ayna.bas();","kgL = []; if (id === 'ayna') AR.ayna.bas();")
d("uzak: 30, fov: 24, oran: 1.02 }, { id: 'sol', ad: 'Soldaki kaş'","uzak: 30, fov: 24, oran: 1.12 }, { id: 'sol', ad: 'Soldaki kaş'")
open(f,'w',encoding='utf8').write(s)
