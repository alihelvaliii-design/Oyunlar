p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("for (let t = 0; t < I.length; t += 3) { if (hh &&","for (let t = 0; t < I.length; t += 3) { if (t % 9000 === 0) yield; if (hh &&")
d("d += dz * w; } s0[i] = a; sx[i] = b; sy[i] = c; sz[i] = d; } yield; }","d += dz * w; } s0[i] = a; sx[i] = b; sy[i] = c; sz[i] = d; if (x === nx - 1 && (y & 3) === 3) yield; } yield; }")
d("for (let it = 0; it < 3; it++) { const e = []; for (let z = 0; z < nz; z++) for (let y","for (let it = 0; it < 3; it++) { const e = []; for (let z = 0; z < nz; z++, z & 3 || (yield)) for (let y")
open(p,'w',encoding='utf8').write(s)
