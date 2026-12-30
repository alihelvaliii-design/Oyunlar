f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("T.taran = new Float32Array(S.G); T.tur = tur;","T.taran = new Float32Array(S.G); T.duz = new Float32Array(S.G); T.tur = tur;")
d("ip: 'Lastiği sarı halkada basılı tut.', al: 'topla', nerede: 'arka' });","ip: 'Lastiği sarı halkada basılı tut.', al: 'topla', nerede: 'arka' }); if (/kuyruk|topuz|gelin/.test(t)) { const v = TOPUZ.duzOrt(T); A.push({ ad: 'Pürüzleri yatır', oran: v / .72, bitti: v > .71, ip: 'Fırçayla saçın üstünden geç, kabarık yer kalmasın.', al: 'firca' }); }")
d("    simdi(T) { if (T.evreA && T.t - T.evT < .15)","    /** how smooth the gathered hair lies on the head, 0..1 */\n    duzOrt(T) { let a = 0, n = 0; for (let i = 0; i < T.S.G; i++) if (!TOPUZ.kaldir(T, i)) { n++; a += T.S.tut[i] >= 0 ? T.duz[i] : 0; } return a / max(1, n); },\n    simdi(T) { if (T.evreA && T.t - T.evT < .15)")
d("if (e.al === 'firca') return T.S.tut[i] < 0 && !TOPUZ.kaldir(T, i) ? [1, 99, .8] : null;","if (e.al === 'firca') return TOPUZ.kaldir(T, i) ? null : T.S.tut[i] < 0 ? [1, 99, .8] : e.ad === 'Pürüzleri yatır' && T.duz[i] < .55 ? [1, 9, .55] : null;")
d("{ S.dag[i] = max(.05, S.dag[i] - dt); continue; } T.top[i] += dt * 4.5;","{ if (S.tut[i] >= 0 && T.duz[i] < 1) { T.duz[i] = min(1, T.duz[i] + dt * 1.5); T.duzK = 1; } S.dag[i] = max(.05, S.dag[i] - dt); continue; } T.top[i] += dt * 4.5;")
d("T.kirT = (T.kirT || 0) + dt; if (T.kirT > .12 && T.kirL.size) { T.kirT = 0; { let n","if (T.duzK && (T.gT2 = (T.gT2 || 0) - dt) < 0) { T.gT2 = .35; T.duzK = 0; S.ozel(); S.uyan(.4); ses('tarak'); } T.kirT = (T.kirT || 0) + dt; if (T.kirT > .12 && T.kirL.size) { T.kirT = 0; { let n")
i=s.index("if (al === 'firca') { const b = T.bul(q, 4.3, 7, null)");j=s.index("return; }\n",i)
q=s[i:j];assert q.count("S.dag[i] = .08;")==2;s=s[:i]+q.replace("S.dag[i] = .08;","S.dag[i] = .34;")+s[j:]
d("soz: A[0].bitti ? 'Dışarıda tutam yok' : 'Boşta kalan tutam var' });","soz: A[0].bitti ? 'Dışarıda tutam yok' : 'Boşta kalan tutam var' }); if (f('Pürüzleri yatır')) { const v = TOPUZ.duzOrt(T); L.push({ ad: 'Pürüzsüzlük', w: 2, puan: v * 112, soz: v > .86 ? 'Tepesi ayna gibi' : v > .6 ? 'Birkaç kabarık yer kaldı' : 'Fırça üstünden yeterince geçmedi' }); }")
d("T.bagli = T.bagli.map(() => 1); T.taran.fill(1);","T.bagli = T.bagli.map(() => 1); T.taran.fill(1); T.duz.fill(1);")
d("taran: T.taran.slice(), bagli","taran: T.taran.slice(), duz: T.duz.slice(), bagli")
d("T.taran.set(d.taran); T.bagli","T.taran.set(d.taran); if (d.duz) T.duz.set(d.duz); else T.duz.fill(1); T.bagli")
open(f,'w').write(s)
