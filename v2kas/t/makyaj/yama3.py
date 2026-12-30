p='src/makyaj.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
# --- guide: white dashes with a soft dark rim, bigger amber marks that breathe
d("if(vR.a>1.5){float r=length(q);a=(1.-smoothstep(.62,1.,r))*(.45+.3*sin(uT*4.));c=mix(c,vec3(1.,.9,.7),1.-smoothstep(.0,.3,r));}else{a=(1.-smoothstep(.55,1.,q.y))*(1.-smoothstep(.82,1.,q.x))*vR.a;}",
  "if(vR.a>1.5){float r=length(q);a=(1.-smoothstep(.18,1.,r))*(.62+.3*sin(uT*4.));c=mix(c,vec3(1.,.88,.62),1.-smoothstep(.0,.28,r));}else{float k=1.-smoothstep(.26,.5,q.y);c=mix(vec3(.2,.1,.07),c,k);a=max(k,.42*(1.-smoothstep(.4,1.,q.y)))*(1.-smoothstep(.82,1.,q.x))*vR.a;}")
d("kon(A, H.yer(k.B), k.w, k.c, k.a)","kon(A, H.yer(k.B), k.w * 2, k.c, k.a)")
d("i.yol ? .035 : i.far || i.id === 'ruj' ? .055 : .17","i.yol ? .06 : i.far || i.id === 'ruj' ? .09 : .27")
d("o.push({ u: I[k].u, v: I[k].v, w: .2 })","o.push({ u: I[k].u, v: I[k].v, w: .3 })")
d("o.push({ u: z[i].u, v: z[i].v, w: .19 })","o.push({ u: z[i].u, v: z[i].v, w: .3 })")
d("if (z.kap < .3 || z.kap > .87) continue; const E = [];","if (z.kap < (i.yum && !i.far ? .1 : .3) || z.kap > .87) continue; const E = [];")
# --- powder that is seen
d("parlak: 1 }, ADI =","parlak: 1 }, /** cover of the powders of the cheek: even a light hand must be seen */ YT = { kontur: { hafif: .66, orta: .84, yogun: 1 }, allik: { hafif: .54, orta: .76, yogun: 1 }, aydin: { hafif: .64, orta: .84, yogun: 1 } }, ADI =")
d("k: k * lerp(.8, 1.15, YK[T.d('yog')]), cap: kp * YK[T.d('yog')]","k: k * lerp(.85, 1.15, YK[T.d('yog')]), cap: kp * YT[ad][T.d('yog')]")
d("g: kp * YK[a[1]], renk: tenle(T, kod(REN(LS, a[0]))","g: kp * YT[id][a[1]], renk: tenle(T, kod(REN(LS, a[0]))")
d("toz(T, 'kontur', KONT, .62, .17)","toz(T, 'kontur', KONT, .6, .25)"); d("KONT, .62, h.kontur","KONT, .6, h.kontur")
d("toz(T, 'aydin', AYD, .5, .22)","toz(T, 'aydin', AYD, .58, .3)"); d("AYD, .5, h.aydin","AYD, .58, h.aydin")
d("toz(T, 'allik', ALLIK, .60, .17)","toz(T, 'allik', ALLIK, .60, .22)")
d("grup: 'Yüz', r: .85,","grup: 'Yüz', r: 1.05,"); d("grup: 'Yüz', r: .62,","grup: 'Yüz', r: .72,")
# --- larger pads
d("grup: 'Cilt', r: 1.85,","grup: 'Cilt', r: 2.5,",2); d("grup: 'Ten', r: 1.6,","grup: 'Ten', r: 1.95,")
d("olc: () => T.oran('temiz', 'ten')","olc: () => min(1, T.oran('temiz', 'ten') * 1.25)"); d("olc: () => T.oran('nem', 'ten')","olc: () => min(1, T.oran('nem', 'ten') * 1.3)")
# --- eyeliner: a line drawn a little too low belongs to the upper lash line; what lies on the lower lid is a fault
d("cek: (T, uv) => miknatis(uv[0] > .3745 ? ALT : T.hd.liner && T.hd.liner[1] === 'ince' ? UST : KNT, uv, .34, .3 + .55 * T.kolay)",
  "bas: (T, h) => { if (T.hd.liner && h && h.uv[0] > .386) { T.mesaj = 'Çizgi üst kirpik dibine çekilecek.'; return false; } }, cek: (T, uv) => { if (!T.hd.liner) return miknatis(uv[0] > .3745 ? ALT : KNT, uv, .34, .3 + .55 * T.kolay); const Y = T.hd.liner[1] === 'ince' ? UST : KNT, a = miknatis(Y, uv, .95, 1); /* below the line: up to it */ return uv[0] > a[0] + .0008 ? [lerp(uv[0], a[0], .96), lerp(uv[1], a[1], .96)] : miknatis(Y, uv, .34, .3 + .55 * T.kolay); }")
d("T.hd.liner && T.kolay > .1 && !(hh && hh.uv[0] > .3745) && (T.hd.liner[1]","T.hd.liner && T.kolay > .1 && (T.hd.liner[1]")
d("for (const E of [i.yol, ALT]) for (const p of E) en = min(","for (const p of i.yol) en = min(")
d("i.id === 'liner' ? 1.2 : .7), 0, .6)","i.id === 'liner' ? 2 : .7), 0, .6)"); d("z.tas > .3 ? 'Dışına taşmış'","z.tas > (i.id === 'liner' ? .16 : .3) ? (i.id === 'liner' ? 'Alt kapağa bulaşmış' : 'Dışına taşmış')")
d("else if (z.tas > .4) T.mesaj","else if (z.tas > (i.id === 'liner' ? .16 : .4)) T.mesaj")
# --- words of the wish and of the steps
a=s.index("  function anlat(h) {"); b=s.index("  // ---------------------------------------------------------------- tools",a)
s=s[:a]+"""  function anlat(h) {
    const o = [], k = x => x.toLocaleLowerCase('tr'), ve = L => L.length < 2 ? L[0] : L.slice(0, -1).join(', ') + ' ve ' + L[L.length - 1]; if (h.far) o.push('Far: ' + ve([...new Set(h.far.map(f => k(ADI(FAR, f[1]))))])); if (h.liner) o.push('Eyeliner: ' + k(ADI(LINER, h.liner[0])) + (h.liner[1] === 'kanat' ? ', kuyruklu' : ', ince')); if (h.takma) o.push('Takma kirpik'); if (h.allik) o.push('Allık: ' + k(ADI(ALLIK, h.allik[0]))); if (h.kontur || h.aydin) o.push(h.kontur && h.aydin ? 'Kontur ve aydınlatıcı' : h.kontur ? 'Hafif kontur' : 'Aydınlatıcı'); if (h.ruj) o.push('Ruj: ' + k(ADI(BIT, h.ruj[1])) + ' ' + k(ADI(RUJ, h.ruj[0]))); if (!h.far && !h.ruj && !h.liner) o.unshift('Ten eşitlensin, parlama dursun'); return o.join('. ') + '.';
  }
"""+s[b:]
d("k < 0 ? g.ad : g.ad + ': ' + kisa(g.L[k])","k < 0 ? g.ad : g.ad + ': ' + eksikAd(g.L.filter((_, j) => Q[j] < .955))")
d("kisa = i => i.ad.replace('Far: ', '').toLocaleLowerCase('tr');","kisa = i => i.ad.replace('Far: ', '').toLocaleLowerCase('tr'), eksikAd = L => L.slice(0, 3).map(kisa).join(', ') + (L.length > 3 ? ' ve ' + (L.length - 3) + ' yer daha' : ''), buyuk = t => t.replace(/^./, c => c.toLocaleUpperCase('tr'));")
d("puan: round(p), soz: !z.var","puan: round(p), ks: !z.var ? 'yok' : z.kap < .75 ? 'eksik' : z.renk < .72 ? 'rengi farklı' : z.tas > .3 ? 'taşmış' : (z.asiri || 0) > .45 ? 'fazla' : abs(z.s[0] - z.s[1]) > .2 ? 'eşit değil' : i.yum && z.yum < .5 ? 'kenarı sert' : 'tam değil', soz: !z.var")
d("soz: K.length > 1 && e.p < 90 ? kisa(e.i).replace(/^./, c => c.toLocaleUpperCase('tr')) + ': ' + e.soz.toLocaleLowerCase('tr') : e.soz","soz: (Z => Z.length > 1 ? buyuk(Z.sort((a, b) => a.p - b.p).slice(0, 2).map(q => kisa(q.i) + ' ' + q.ks).join(', ')) : K.length > 1 && e.p < 90 ? buyuk(kisa(e.i)) + ': ' + e.soz.toLocaleLowerCase('tr') : e.soz)(K.filter(q => q.p < 90))")
d("T.kalemHam = kal; return","T.kalemHam = kal; /* one step left out: not a fine piece of work any more */ p = min(p, round(70 + .33 * min(...KL2.map(q => q.puan)))); return")
# --- which tool now; what is missing, in words
d("      T.durum = () => Object.assign(T.kucuk(), { mk: mk.durum(), alet: T.alet, sec: ARA.map(a => (a.secenek || []).map(s => s.deger)) }); T.kalici",
"""      /** the tool of the step of now, for the one red dot on the tray */
      T.oneri = () => { const O = olcum(), i = ist.find(q => O[q.id].kap < .86 * .955); return i ? i.arac : []; };
      const PAR = { kontur: ['elmacığın altında', 'çenede', 'şakakta'], aydin: ['elmacıkta', 'burun sırtında', 'üst dudakta'], allik: ['yanakta'], kapatici: ['göz altında'] };
      /** the fullest group of empty places in words, by the side of the screen */
      const nerede = (i, E) => { const P = PAR[i.id]; if (!P || !E.length) return ''; const K = kenar(i.alan), N = P.map(() => [0, 0]); for (const q of E) { let en = -9, k = 0; K.forEach((e, j) => { const z = MAKYAJ.icte(e, abs(q.v - EKS), q.u); if (z > en) { en = z; k = j; } }); N[k][+(q.v < EKS)]++; } const T0 = N.map(n => n[0] + n[1]), k = T0.indexOf(max(...T0)), n = N[k], tek = K[k].tam || min(...n) > .4 * max(...n); return tek ? buyuk(P[k]) + ' biraz kaldı.' : ['Soldaki ', 'Sağdaki '][+(n[1] > n[0])] + P[k] + ' biraz kaldı.'; };
      T.durum = () => Object.assign(T.kucuk(), { mk: mk.durum(), alet: T.alet, sec: ARA.map(a => (a.secenek || []).map(s => s.deger)) }); T.kalici""")
d("if (I.length === 1 && /^(temiz|nem|ten|kontur|allik|aydin)$/.test(I[0].id)) { const i = I[0], z = O[i.id]; if (z.kap > .45 && z.kap < .855) {","if (I.length === 1 && /^(temiz|nem|ten|kontur|allik|aydin|kapatici)$/.test(I[0].id)) { const i = I[0], z = O[i.id]; if (z.kap > (PAR[i.id] ? .12 : .45) && z.kap < .855) {")
d("else olc(T, i, E); T.yanaDon(E); }","else olc(T, i, E); const w = nerede(i, E); if (w) T.mesaj = w; if (i.id !== 'kapatici') T.yanaDon(E, w); }")
# --- skin care: every rub once, with a wide pad, and the rest goes by itself
d("ad: 'Köpük', ikon: 'kopukFircasi', grup: 'Temizlik', r: 1.8","ad: 'Köpük', ikon: 'kopukFircasi', grup: 'Temizlik', r: 2.3"); d("grup: 'Temizlik', r: 2.1","grup: 'Temizlik', r: 2.8"); d("grup: 'Temizlik', r: 1.9","grup: 'Temizlik', r: 2.7"); d("grup: 'Arındırma', r: 1.75","grup: 'Arındırma', r: 2.3")
d("ikon: 'damlalik', grup: 'Besleme', r: 1.8","ikon: 'damlalik', grup: 'Besleme', r: 2.8"); d("ikon: 'rulo', grup: 'Besleme', r: 1.8","ikon: 'rulo', grup: 'Besleme', r: 2.4"); d("alet: 'nem', grup: 'Besleme', r: 1.8","alet: 'nem', grup: 'Besleme', r: 2.7"); d("ikon: 'kil', grup: 'Maske', r: 1.5","ikon: 'kil', grup: 'Maske', r: 1.8"); d("ikon: 'siyah', grup: 'Maske', r: 1.35","ikon: 'siyah', grup: 'Maske', r: 1.7")
d("adim: ['tonik', 'kagit', 'salatalik', 'soy', 'serum', 'rulo', 'krem']","adim: ['kopuk', 'bez', 'kagit', 'salatalik', 'soy', 'serum']")
d("adim: ['buhar', 'kopuk', 'bez', 'kil', 'kuru', 'bez2', 'krem']","adim: ['buhar', 'kil', 'kuru', 'bez', 'krem']")
d("not: 'Köpük ve peelingle arınsın, serumla yatışsın.'","not: 'Buhar ve peelingle arınsın, serumla yatışsın.'"); d("adim: ['kopuk', 'bez', 'peeling', 'bez2', 'serum', 'krem']","adim: ['buhar', 'peeling', 'bez', 'serum', 'krem']")
d("adim: ['tonik', 'peeling', 'bez', 'serum', 'rulo', 'krem']","adim: ['tonik', 'peeling', 'bez', 'serum', 'rulo']"); d("not: 'Kâğıt maske, serum ve ruloyla yüz ışıldasın.'","not: 'Kâğıt maske ve ruloyla yüz ışıldasın.'")
d("adim: ['kopuk', 'bez', 'kagit', 'salatalik', 'soy', 'serum', 'rulo', 'krem']","adim: ['tonik', 'kagit', 'salatalik', 'soy', 'rulo', 'krem']")
d("PLAN[p].adim.length <= 6 + round(zor * 5)","PLAN[p].adim.length <= 5 + round(zor * 5)"); d("ucret: 180 + q.adim.length * 45, sure: 14 + q.adim.length * 4","ucret: 200 + q.adim.length * 55, sure: 14 + q.adim.length * 5")
d("ampul gibi parlasın; ama yağdan değil.","ampul gibi parlasın, ama yağdan değil."); d("Var ama yok gibi; anladın sen onu.","Var ama yok gibi, anladın sen onu.")
d("x = P(a); else if (a === 'bez'","x = P(a) * .88 / YET[a]; else if (a === 'bez'")
d("      function ilerleme() {","      /** share of the face that is enough for a step; cream and serum spread on their own */\n      const YET = { buhar: .78, kopuk: .74, tonik: .66, peeling: .72, serum: .64, rulo: .62, krem: .64 };\n      function ilerleme() {")
d("      T.taze = () => { ilerleme();","""      T.oneri = () => { ilerleme(); const a = h.adim.find(x => (F[x] || 0) < .88 * .99); return a ? ARC[a] : []; };
      /** three quarters wiped: the last crumbs come along with the cloth */
      const silBitir = () => { if (!T.a || T.a.id !== 'bez') return; const a = h.adim.find(x => /^bez/.test(x) && (F[x] || 0) > .74 && (F[x] || 0) < .88); if (!a) return; for (const k of ['kopuk', 'maske', 'kuru']) if (var1(T, k)) mk.ozel({ ozel: 'bosalt', ad: k }); F[a] = 1; };
      T.taze = () => { ilerleme(); silBitir();""")
d("const N = (F.serum || 0) * .3 + (F.rulo || 0) * .35 + (F.krem || 0) * .45 + (F.kagit || 0) * (soyK ? .3 : 0) + (F.bez2 || 0) * .2;","const N = (F.serum || 0) * .5 + (F.rulo || 0) * .4 + (F.krem || 0) * .5 + (F.kagit || 0) * (soyK ? .3 : 0) + (F.bez || 0) * .2;")
d("p += 18 * ism - 25 * art - min(12, sirasiz * 4);","{ const en = min(...kal.slice(0, h.adim.length).map(q => q.puan)); p += 18 * ism - 25 * art - min(12, sirasiz * 4); p = min(p, 70 + .33 * en); }")
open(p,'w',encoding='utf8').write(s)
