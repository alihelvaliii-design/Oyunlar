f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("s=pow(clamp(t+(aR.w-.5)*uSat*min(1.,t*8.)*(1.-t),0.,1.),uDag)*aL.x;","t0_=clamp(t+(aR.w-.5)*uSat*min(1.,t*8.)*(1.-t),0.,1.),bs=min(uBas,aL.x),s=uBas>0.?bs*t0_+(aL.x-bs)*pow(t0_,2.5):pow(t0_,uDag)*aL.x;")
d("uKat,uZ,uPx","uKat,uBas,uZ,uPx")
d("uBos: { value:","/* rows: evenly spaced for this many cm on the head, then wider */ uBas: { value: 0 }, /* filled middle of a ribbon */ uDol: { value: Z.kisa || Z.kivir ? 0 : [1, .8, .55][q] }, uBos: { value:")
d("uSaydam,uLm,uBos;","uSaydam,uLm,uBos,uDol;")
d("+min(0.,e-.36)*1.6)*2.4,0.,1.);","+min(0.,e-.36)*1.6)*2.4,0.,1.);al=max(al,uDol*smoothstep(.12,.6,e));")
d("U.uDag.value = d === 2 ? 1.12 : d ? 1.02 : dag0;","U.uDag.value = d === 2 ? 1.12 : d ? 1.02 : dag0; U.uBas.value = d || Z.kisa || Z.kivir ? 0 : 14;")
d("hy = kiv ? 0 : lerp(4.5, .8, sstep(.2, 2.6, HATG[i])), bol","hy = kiv ? 0 : max(lerp(4.5, .8, sstep(.2, 2.6, HATG[i])), lerp(2.6, .8, sstep(0, 2, dAy(x, z)))), bol")
d("lerp(1, kiv ? .6 : .8, sstep(8, 15, y))","lerp(1, kiv ? .6 : .68, sstep(8, 15, y))")
d("1, sstep(.03, .27, d));","1, sstep(.03, Z.kivir ? .27 : .8, d));")
open(f,'w').write(s)
