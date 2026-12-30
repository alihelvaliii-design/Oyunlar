p='src/tuy.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
r("""    const bantSil = () => { if (BN) {""","""    // One flow, one tool: spread the wax, a tap on it lays the strip, rub, pull. The tool 'bant' stays for old saves only
    { const A = ARA.find(a => a.id === 'agda'), s0 = A.s, ses0 = A.ses; let md = 0, bx = 0, by = 0; /* 0 spreads, 1 the strip, 2 a tap or a stroke, 3 nothing */ const bant = () => !!BN && BN.faz < 4; for (const [k, f] of [['s', () => md ? null : s0], ['ses', () => md ? null : ses0], ['halka', () => md === 1 || T.bantVar() ? 0 : undefined], ['alet', () => T.bantVar() ? null : undefined]]) Object.defineProperty(A, k, { get: f });
      const mumluMu = uv => { if (mk.maske !== 'agda' || !mk.L.maske || !mk.L.maske.r) return false; for (const [a, b] of [[0, 0], [.009, 0], [-.009, 0], [0, .008], [0, -.008]]) if (mk.oku('maske', uv[0] + a, uv[1] + b) > .16) return true; return false; };
      A.bas = (T, h, q) => { md = 0; if (BN && BN.faz === 3) { if (BN.t < .45) { md = 3; return; } bantSil(); T.kilTaze(); } if (bant()) { md = 1; return T.bantBas(h, q); } if (h && mumluMu(h.uv)) { md = 2; bx = q.x; by = q.y; return; } return T.agdaBas(h); };
      A.surukle = (T, h, q, l) => { if (md === 1) T.bantSur(h, q, l); else if (md === 2 && hypot(q.x - bx, q.y - by) > (q.dokunma ? 12 : 6)) { md = T.agdaBas(h) === false ? 3 : 0; if (!md) dongu('agda', true); } };
      A.birak = (T, b, q) => { const m = md; if (m === 1) T.bantBirak(b, q); else if (m === 2 && b.h !== null && !(q && q.iptal)) { const u = b.son || b.h; if (u && T.bantBas(u, b.q) !== false && BN) { BN.ov = 0; } } }; T.aletler = (al => () => al().filter(a => a.id !== 'bant'))(T.aletler); }
    const bantSil = () => { if (BN) {""")
r("return a ? [a] : []; };","return a ? [a === 'bant' ? 'agda' : a] : []; };")
r("Güzel yayıldı. Şimdi bandı üstüne koy.","Güzel yayıldı. Şimdi ağdaya bir kez dokun, bant serilsin.")
r("const E = eksik(); return E.length ? T.yerBul(E) : null; };","const E = T.a && T.a.id === 'agda' && T.aracNe(q) === 'bant' && BI[q.id] ? BI[q.id].filter(i => du[i] !== 1 && mum[i] > .25).map(i => TL[i]) : eksik(); return E.length ? T.yerBul(E) : null; };")
r("T.alet = o.durum && o.durum.alet ||","T.alet = o.durum && (o.durum.alet === 'bant' ? 'agda' : o.durum.alet) ||")
r("'Burada ağda yok. Önce ağda sür, bandı üstüne koy.'","'Burada ağda yok, önce ağdayı sür.'")
open(p,'w').write(s)
