p='src/kafa.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("const ad = b > a ? 'gozDis-' : 'gozDis+', Q","const ad = b > a ? 'gozIc+' : 'gozIc-', Q")
r("for (const ad in sekil) { const w = sekil[ad] * (SES[ad] ? lerp(SES[ad], 1 + (SES[ad] - 1) * .6, er) : 1); if (!w || BASKA[ad]) continue;","for (const a_ in sekil) { const w = sekil[a_] * (SES[a_] ? lerp(SES[a_], 1 + (SES[a_] - 1) * .6, er) : 1), ad = TERS[a_] || a_; if (!w || BASKA[ad]) continue;")
r("  /** keys of sekil that are used below with their own meaning:","  /** the two bought keys for the corners of the eye carry each other's name: gozDis of a person lifts the outer corner, gozIc the inner one */\n  const TERS = { gozDis: 'gozIc', gozIc: 'gozDis' };\n  /** keys of sekil that are used below with their own meaning:")
open(p,'w',encoding='utf8').write(s)
