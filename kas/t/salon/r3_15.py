p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
d("for (const z of [-128, 128]) { mal('duz', '#0c0d0e'","const kw = KALIN; if (!V.q) KALIN = .36; for (const z of [-128, 128]) { mal('duz', '#0c0d0e'")
d("KROM(); tor([[21, 10.6], [20, 8], [8, 9.4], [6, 11], [0, 11.4]], 20);","KROM(); V.q ? tor([[21, 10.6], [20, 8], [8, 9.4], [6, 11], [0, 11.4]], 20) : tor([[19, 10.8], [0, 11.4]], 20);")
i=s.index("tor([[19, 10.8]"); j=s.index("}); }",i); s=s[:j]+"}); } KALIN = kw;"+s[j+5:]
open(p,'w',encoding='utf8').write(s)
