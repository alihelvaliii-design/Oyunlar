f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("const yl = Z.fade ? 11.4 : 9.6;","const yl = Z.fade ? 12 : 9.6;")
d("L) * (.7 + .34 * R1)));","L) * (Z.fade ? .5 + .5 * R1 : .7 + .34 * R1)));")
d("sstep(.2, 1.7","sstep(.15, 1.05")
open(f,'w').write(s)
