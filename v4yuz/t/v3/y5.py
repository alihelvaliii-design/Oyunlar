p='src/tuy.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
r("let bas = false, son = ''; const ac = x => { x.preventDefault(); bas = true; try { K.setPointerCapture(x.pointerId); } catch (y) { } }, kp = () => { bas = false; }; K.addEventListener('pointerdown', ac); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) K.addEventListener(n, kp);",
"let bas = false, oto = false, t0 = 0, son = ''; /* held: the hand decides. A short tap warms to the right degree and stops by itself */ const ac = x => { x.preventDefault(); bas = true; oto = false; t0 = performance.now(); try { e.setPointerCapture(x.pointerId); } catch (y) { } }, kp = () => { if (bas && performance.now() - t0 < 380) oto = true; bas = false; }; e.addEventListener('pointerdown', ac); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, kp); K.addEventListener('blur', kp);")
r("get basili() { return bas; }, kapat() { bas = false; },","get basili() { return bas || oto; }, get oto() { return oto && !bas; }, set oto(v) { oto = v; }, kapat() { bas = oto = false; },")
r("dur + (bas ? 1 : 0)","dur + (bas || oto ? 1 : 0)")
r("if (!ac) { bas = false; return; }","if (!ac) { bas = oto = false; return; }")
r("bas ? 1 : isi > 36 ? .55 : 0","bas || oto ? 1 : isi > 36 ? .55 : 0"); r("K.style.transform = bas ?","K.style.transform = bas || oto ?")
r("if (T.isi < 27) { ag.t = 0; return T.de('Ağda taş gibi. “Isıt” düğmesine basılı tut.'); }","if (T.isi < 31) { ag.t = 0; GO.oto = true; return T.de('Ağda taş gibi, ısınıyor. Bir saniye bekle.'); }")
r("T.isi = min(56, T.isi + dt * 9.5);","T.isi = min(56, T.isi + dt * (GO.oto ? 14 : 9.5)); if (GO.oto && T.isi >= 40) GO.kapat();")
r("T.mesaj = 'Kıvamı yakaladın, düğmeyi bırak ve sür.'","T.mesaj = GO.oto ? 'Ağda kıvamında, şimdi sür.' : 'Kıvamı yakaladın, düğmeyi bırak ve sür.'")
open(p,'w').write(s)
