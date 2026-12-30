f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("uBas,uTop,uZ,uPx","uBas,uTop,uZ,uPx"); d("uniform vec3 uKM;uniform vec4 uBant;","uniform vec3 uKM,uTopM;uniform vec4 uBant;")
d("if(uTop>.5&&ks>0.)dar_*=mix(1.,.34,smoothstep(ks-1.5,ks+1.5,s));","float tb=uTop>.5&&ks>0.?smoothstep(ks,ks+2.5,s):0.;dar_*=1.-.62*tb;yat_=max(uYat,tb);")
d("gr_=0.,dar_=1.;","gr_=0.,dar_=1.,yat_=1.;")
d("vN_=normalize(mix(n,k/R,P.y>2.?.45:.15));return P;","vN_=normalize(mix(mix(n,k/R,P.y>2.?.45:.15),normalize(P-uTopM+vec3(1e-4)),tb));return P;")
d("g*=mix(uYat,1.,","g*=mix(yat_,1.,")
d("uTop: { value: 0 },","uTop: { value: 0 }, uTopM: { value: v3(0, 0, 0) },")
d("U.uTop.value = TP.some(t => t.tur === 'topuz') ? 1 : 0;","{ const t = TP.find(t => t.tur === 'topuz'); U.uTop.value = t ? 1 : 0; if (t) U.uTopM.value.set(t.p[0] + t.n[0] * 1.2, t.p[1] + t.n[1] * 1.2, t.p[2] + t.n[2] * 1.2); }")
open(f,'w').write(s)
