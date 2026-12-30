p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("const x = lerp(cx0 + 30, cx1 - 30, i / (S0 ? 2 : 4)); P_('on'","const x = lerp(cx0 + 30, cx1 - 30, i / (S0 ? 2 : 4)); if (abs(x - (cx0 + cx1) / 2) < tabEn() / 2 + 16) continue; /* never before the name */ P_('on'")
d("const x = r.a(x0, x1), y = r.a(y0 - 2, tepe); if (i % 3)","const x = r.a(x0, x1), y = r.a(y0 - 2, tepe); if (abs(x - (x0 + x1) / 2) < tabEn() / 2 - 8) continue; if (i % 3)")
d("  function tabelaIc(st, O) {\n    const { D, H } = B, tepe = H - (st.lamba > 2 ? 28 : st.duvar ? 13 : 5), hh = clamp(tepe - PY1 + 9, 40, 62), w = hh * 5.43,","  const tabTepe = () => B.H - (ST.lamba > 2 ? 28 : ST.duvar ? 13 : 5), tabEn = () => clamp(tabTepe() - PY1 + 9, 40, 62) * 5.43;\n  function tabelaIc(st, O) {\n    const { D } = B, tepe = tabTepe(), w = tabEn(), hh = w / 5.43,")
d("else if (ST.buyukluk > 2) KALIN = .5;","else if (ST.buyukluk > 2) KALIN = .43;")
d("(a !== 'ufak' || !!KM.od)","(a !== 'ufak' || !!KM.od && /^koltuk/.test(KM.od))")
open(p,'w',encoding='utf8').write(s)
p='src/halk.js'; s=open(p,encoding='utf8').read()
d(".slice(0, V.q > 1 ? 5 : 3)",".slice(0, V.q > 1 ? P.size > 8 ? 4 : 5 : 3)")
open(p,'w',encoding='utf8').write(s)
