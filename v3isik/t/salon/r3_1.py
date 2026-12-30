import re
p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# fans close under the ceiling: they no longer cut the name on the wall
d("y = H - 40; yer_([x, y, z], 0, () => { PIRINC(); boru([[0, 40, 0], [0, 6, 0]], .9, 6); yer_([0, 40, 0]","y = H - 23; yer_([x, y, z], 0, () => { PIRINC(); boru([[0, 23, 0], [0, 6, 0]], 1.1, 6); yer_([0, 23, 0]")
# the name inside: a dark board with letters of light
d("    yer('beyaz', 16, 16,","""    yer('isim', 760, 140, (w, hh) => { zem(w, hh, '#0b1413'); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2.5; x.strokeRect(9, 9, w - 18, hh - 18); x.shadowColor = 'rgba(255,255,255,.75)'; x.shadowBlur = 20 * s; yaz('İlay Kuaför', w / 2, hh * .53, 104, 'rgba(255,255,255,.55)', FONT, 'center', 'italic bold'); x.shadowBlur = 7 * s; yaz('İlay Kuaför', w / 2, hh * .53, 104, '#fff', FONT, 'center', 'italic bold'); x.shadowBlur = 0; });
    yer('beyaz', 16, 16,""")
i=s.index("  function tabelaIc(st, O) {"); j=s.index("\n",i)
s=s[:i]+"""  function tabelaIc(st, O) {
    const { D, H } = B, tepe = H - (st.lamba > 2 ? 28 : st.duvar ? 13 : 5), hh = clamp(tepe - PY1 + 9, 40, 62), w = hh * 5.43, y = tepe - hh / 2, t = st.tabela, ic = [['#ffe2b0', 1.25], ['#ffb861', 2], ['#ff5a78', 2.6], ['#ffd08a', 1.7], ['#ffd79c', 2.6]][t], x = (O.cam[0] + O.cam[1]) / 2;
    P_('on', () => yer_([x, y, -D / 2 + (st.bitki > 3 ? 14 : 7)], 0, () => {
      (t < 2 ? () => AHSAP('#5e3f28', 0, .4) : t === 2 ? SIYAHM : PIRINC)(); kutu(-w / 2 - 2, -hh / 2 - 2, -3, w / 2 + 2, hh / 2 + 2, 2, .8); yer_([0, 0, 2.3], 0, () => resim('isim', w, hh, { renk: ic[0], e: ic[1], r: .35 })); haleler(w * .92, 9, hh * 1.15, ic[0], t === 2 ? .16 : .13);
      for (const k of [-.32, 0, .32]) isik_(k * w, 0, 18, .34); if (t === 2) { NEON('#35d8d4', 2); yer_([w * .5 + 22, 0, 2], 0, () => makasCiz(.9), min(.9, hh / 52)); hale(w * .5 + 22, 0, 4, 34, 38, '#5fe0dc', .22); }
      if (!t) for (const k of [-.3, .3]) yer_([k * w, hh / 2 + 1, 0], 0, () => { PIRINC(); boru(egri([[0, 0, 0], [0, 5, 8], [0, 3, 14]], 6), .7, 6); yer_([0, 1.5, 14], [.35, 0, 0], () => { tor([[1.6, 2], [4.6, -2.2], [5, -3.4], [4.4, -3.2], [0, 0]], 12); }); hale(0, -4, 14, 26, 20, '#ffd9a0', .22); });
    })); }"""+s[j:]
# warmer light: old tubes no longer green, lamps over the old mirrors
d("L = ls === 0 ? [.93, 1, .9]","L = ls === 0 ? [1, .92, .77]"); d("'#e9ffef'","'#fff0d2'"); d("mal('duz', '#f4fff6', { e: 5 })","mal('duz', '#fff4e0', { e: 5 })")
d("dilim(yuvdik(q, q * .7, q * .3, 2), .02)); });","dilim(yuvdik(q, q * .7, q * .3, 2), .02)); }); yer_([0, 203, 0], 0, () => apl(4));")
d("hale(0, -2, 6, 46, 22, '#ffe2b8', .16); isik_(0, -8, 14, .5, .5);","hale(0, -3, 7, 52, 30, '#ffd9a0', .3); isik_(0, -8, 14, .62, .5);")
open(p,'w',encoding='utf8').write(s)
