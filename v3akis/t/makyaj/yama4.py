p='src/makyaj.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:110]); s=s.replace(a,b)
d("a = miknatis(Y, uv, .95, 1);","a = miknatis(Y, uv, 1.7, 1);"); d("h.uv[0] > .386)","h.uv[0] > .3885)")
d("k.ad.toLocaleLowerCase('tr') + '.' : 'Hepsi","k.ad.toLocaleLowerCase('tr').replace(':', ',') + '.' : 'Hepsi"); d("T.mesaj = k ? y.ad + ' tamam.","T.mesaj = k ? y.ad.replace('Far: ', 'Far, ') + ' tamam.")
d("=== 'aydin' ? .8 : .62","=== 'aydin' ? .45 : .62",2)
d("a*mix(.26,.52,gz)*(.7+.6*rn)","a*mix(.36,.52,gz)*(.7+.6*rn)"); d("gl*a*(.16+.6*gz)","gl*a*(.24+.52*gz)"); d("+ 'mk3'","+ 'mk4'")
# the handle leans to the player also where the skin folds away (corner of the mouth, side of the nose), and never jumps
d("n = _w.copy(u.n).transformDirection(g.matrixWorld), C = SAHNE.C, e = C.matrixWorld.elements,","n = _w.copy(u.n).transformDirection(g.matrixWorld), C = SAHNE.C, e = C.matrixWorld.elements, on = n.x * e[8] + n.y * e[9] + n.z * e[10], bk = clamp(.95 - on, .15, 1.4),")
d("const p = _v.copy(u.p).addScaledVector(u.n, a.yukari || 0); g.localToWorld(p);","const p = _v.copy(u.p).addScaledVector(u.n, a.yukari || 0); g.localToWorld(p);")
d("e[6] * eg * .8).normalize(); if (basili && a.titre)","e[6] * eg * .8); d.x -= e[8] * bk; d.y -= e[9] * bk; d.z -= e[10] * bk; d.normalize(); if (yonE && yonA === a && u !== null && V.t - yonT < .2) d.lerp(yonE, V.t === yonT ? 0 : .6).normalize(); yonE = (yonE || new THREE.Vector3()).copy(d); yonA = a; yonT = V.t; if (basili && a.titre)")
d("let kl = true; const imlec0","let kl = true, yonE = null, yonA = null, yonT = 0; const imlec0")
open(p,'w',encoding='utf8').write(s)
