p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
d("KALIN = [.36 - .03 * ST.buyukluk,","KALIN = [.36 - .042 * ST.buyukluk,")
d("const kal0 = KALIN; KALIN *= .55;","const kal0 = KALIN; KALIN *= V.q ? .55 : .3;")
d("P_('karsi', () => { for (const [x, k, t] of [[-760,","P_('karsi', () => { const kal0 = KALIN; if (!V.q) KALIN *= .5; for (const [x, k, t] of [[-760,")
d("golge_(0, 1, 0, 105, 230, .6); araba(k); }); });","golge_(0, 1, 0, 105, 230, .6); araba(k); }); KALIN = kal0; });")
open(p,'w',encoding='utf8').write(s)
