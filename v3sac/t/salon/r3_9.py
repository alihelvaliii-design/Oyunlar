p='src/salon.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("dur: [[-62, -206, .3], [196, -138, -.9]]","dur: [[-34, -284, .25], [122, -288, -.1]]"); d("dur: [[-22, -262, .2]]","dur: [[-24, -338, .2]]")
d("L.push([W > 600 ? (i & 1 ? 46 : -46) : 0,","L.push([(i & 1 ? 1 : -1) * W * .24,")
d("[19, 60, 44, 4400, 900]","[19, 104, 44, 4400, 900]")
open(p,'w',encoding='utf8').write(s)
p='src/beden.js'; s=open(p,encoding='utf8').read()
d("clamp((sh_-1.)*.4,0.,.42)","clamp((sh_-1.)*.3,0.,.24)")
open(p,'w',encoding='utf8').write(s)
