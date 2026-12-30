p='src/kafa.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r("const tz = sstep(-2.5, 3.6, z), ","const ")
r("-egri([[17, 0], [14, .4], [11.8, .6], [9.6, .46], [8.3, .2], [7, 0]], y) * sstep(2.2, 6, a) * tz + .1 * el","-.1 * top_(a, y, z, 6, 8.8, 6.6, 1.3) + .1 * el")
r("const HAT = [[4.4,","const HAT = [[12.2, 6, 4.6, .895, .92, 2], [9.6, 6.5, 3.7, .955, .955, 1.35], [4.4,")
r("exp(-(((y - Y) / 1.05) ** 2)) * (i < 4 ? sstep(-1.5, 2.5, z) : sstep(1, 4.5, z)) * (i < 4 ? sstep(2.6, X * .95, a)","exp(-(((y - Y) / (HAT[i][5] || 1.05)) ** 2)) * (i < 6 ? sstep(-1.5 - (i < 2 ? 1.5 : 0), 2.5, z) : sstep(1, 4.5, z)) * (i < 6 ? sstep(2.6, X * .95, a)")
r("/* the outer corner stands","/* the outer corner stands")
open(p,'w',encoding='utf8').write(s)
