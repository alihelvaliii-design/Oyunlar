f='src/salon.js';s=open(f).read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
R("  function lambalar(st) {","""  /** what makes the ceiling a ceiling: beams, a slow fan, mouldings; a string of small bulbs over the window */
  function tavan(st) {
    const { W, D, H } = B, x1 = W / 2 - 2, kiris = (z, h, w) => { kutu(-x1, H - h, z - w, x1, H + 1, z + w, .8); };
    if (st < 2) { const n = st ? max(3, round(D / 175)) : round(D / 200); st ? AHSAP('#b98a58', 0, .5) : mal('ahsap', '#ded2b6', { r: .6 }); for (let i = st ? 0 : 1; i < n; i++) kiris(-D / 2 + D * (i + (st ? .5 : 0)) / n, st ? 13 : 9, st ? 6.5 : 5.5); if (!st) for (const x of [-W / 6 - (W > 500 ? 40 : 60), W / 6 + (W > 500 ? 40 : 60)]) { mal('ahsap', '#ded2b6', { r: .6 }); kutu(x - 4, H - 5, -D / 2, x + 4, H + 1, D / 2, .6); } }
    if (st === 2) { const n = max(2, round(D / 260)), X0 = W / 2 - 124; mal('duz', '#f6f2e8', { r: .6 }); for (let i = 0; i < n; i++) { const a = -D / 2 + 34 + (D - 60) * i / n, b = a + (D - 60) / n - 26; for (const [x, y, u, w] of [[-X0, X0, a, a + 5], [-X0, X0, b - 5, b], [-X0, -X0 + 5, a, b], [X0 - 5, X0, a, b]]) kutu(x, H - 2.6, u, y, H + 1, w, 1); for (const [x, y, u, w] of [[-X0 + 11, X0 - 11, a + 11, a + 13], [-X0 + 11, X0 - 11, b - 13, b - 11], [-X0 + 11, -X0 + 13, a + 11, b - 11], [X0 - 13, X0 - 11, a + 11, b - 11]]) kutu(x, H - 1.4, u, y, H + 1, w, .5); } }
    // fan with four blades: turned by hareket()
    if (st < 2 && H > 280) { const L = D > 620 ? [-D * .2, D * .14] : [D * .06]; L.forEach((z, i) => { const x = st ? 0 : W > 600 ? 0 : 34, y = H - 40; yer_([x, y, z], 0, () => { PIRINC(); boru([[0, 40, 0], [0, 6, 0]], .9, 6); yer_([0, 40, 0], [PI, 0, 0], () => tor([[6, 0], [6, 1], [2, 6], [0, 6]], 14)); tor([[0, -7], [5, -6], [8, -2], [8, 3], [5, 6], [0, 7]], 16); mal('duz', '#fff0d2', { e: 2.4, r: .3 }); yer_([0, -9, 0], 0, () => kure(5, 12)); }); kon(25 + i, x, y, z, i); HARE(25 + i, () => { for (let k = 0; k < 4; k++) yer_([0, 0, 0], [0, k * PI / 2, 0], () => { PIRINC(); kutu(-1.6, -.6, 7, 1.6, .4, 20, .3); AHSAP(st ? '#7c5233' : '#8a5f3c', 1, .45); yer_([0, 0, 40], [0, 0, .2], () => kutu(-6.6, -.5, -22, 6.6, .5, 24, .4)); }); }); }); }
  }
  /** small warm bulbs on a cord */
  function ampuller(P, a, n) { const L = egri(P, 5), e = L.length; SIYAHM(); boru(L, .28, 3, false, false); for (let i = 0; i < n; i++) { const q = (i + .5) / n * (e - 1), k = floor(q), t = q - k, x = lerp(L[k][0], L[min(e - 1, k + 1)][0], t), y = lerp(L[k][1], L[min(e - 1, k + 1)][1], t), z = lerp(L[k][2], L[min(e - 1, k + 1)][2], t); SIYAHM(); kutu(x - .6, y - 2, z - .6, x + .6, y, z + .6); mal('duz', '#ffd894', { e: 4 }); yer_([x, y - 3.6, z], 0, () => kure(1.7, 5)); if (i % 2) hale(x, y - 3.6, z, 9, 9, '#ffc77c', a); } }
  function lambalar(st) {""")
R("zeminTavan(st); lambalar(st.lamba);","zeminTavan(st); lambalar(st.lamba); tavan(st.lamba);")
R("    bitkiler(st, O, r, araZ); tabelaIc(st, O);","""    P_('on', () => { const n = max(3, round((cx1 - cx0) / 78)), P = [], y = PY1 + 3; for (let i = 0; i <= n; i++) { P.push([lerp(cx0 - 4, cx1 + 4, i / n), y, -D / 2 + 4]); if (i < n) P.push([lerp(cx0 - 4, cx1 + 4, (i + .5) / n), y - 9, -D / 2 + 4]); } if (st.bitki < 4) ampuller(P, .16, n * 4); });
    // the cat of the house looks out of the window
    P_('on', () => yer_([lerp(cx0 + 14, cx1 - 16, S0 ? .34 : [.8, .5 / 3, .125, .1, .5 / 6][st.bitki]), PY0, -D / 2 + 2], [0, S0 ? 2.2 : 2, 0], () => kedi(1), .92));
    bitkiler(st, O, r, araZ); tabelaIc(st, O);""")
R("U.uHa.value[24].w = -kapiA;","U.uHa.value[24].w = -kapiA; U.uHa.value[25].w = (V.t * 2.1) % TAU; U.uHa.value[26].w = (V.t * 1.9 + 1) % TAU;")
R("*mix(uZemR,vec3(1.),clamp(N.y*.6+.78,0.,1.))*vA;","*mix(uZemR,vec3(1.),clamp(N.y*.6+.78,0.,1.))*vA;E*=mix(.72,1.12,smoothstep(.12,.95,dot(E,vec3(.34))));")
R("float a_=clamp(yz_*1.15,0.,1.);","float a_=clamp(yz_*1.15,0.,1.)*(uIcten>.5?.42:1.);")
open(f,'w').write(s)
f='src/beden.js';s=open(f).read()
R("a = cl ? r.sec([koyu, '#23393b', '#f0ebe0', koyu])","a = cl ? r.sec(['#f0ebe0', '#e4d5c0', '#c4d2ca', '#2b3338', '#d6b5a6', '#23393b', '#aebfcb'])")
R("r.sec(cl ? ['#23262d', '#a9a59d', '#2f3a40'] : RENK.spor)","r.sec(cl ? ['#23262d', '#7b4a3a', '#3f5a54', '#33415a'] : RENK.spor)")
open(f,'w').write(s)
f='src/halk.js';s=open(f).read()
R("p: on(y, -53), yon: y.yon, poz: 'calis', o: { is: ISP[q.is] || 'kes' }","p: on(y, -47), yon: y.yon, poz: 'calis', o: { is: ISP[q.is] || 'kes', bas: [0, 130, 47] }")
R("yk ? on(y, -58, 48) : on(y, -53)","yk ? on(y, -58, 48) : on(y, -47)")
R("{ is: 'fon', hemen: 1 }","{ is: 'fon', bas: [0, 130, 47], hemen: 1 }")
open(f,'w').write(s)
