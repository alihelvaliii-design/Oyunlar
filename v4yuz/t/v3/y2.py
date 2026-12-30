p='src/kas.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
def arasi(a,b,yeni):
    global s
    i=s.index(a); assert s.count(a)==1,a; j=s.index(b,i); s=s[:i]+yeni+s[j:]
# arrow over the strip, sliding the way the hand has to pull
arasi("kilO = Cizgiler(H, g","\n",""" kilO = (() => { const c = new THREE.Shape(); c.moveTo(-.9, -.13); c.lineTo(.3, -.13); c.lineTo(.3, -.38); c.lineTo(1, 0); c.lineTo(.3, .38); c.lineTo(.3, .13); c.lineTo(-.9, .13); const ge = new THREE.ShapeGeometry(c), m = new THREE.MeshBasicMaterial({ color: '#14695c', transparent: true, opacity: 0, depthTest: false, side: 2, toneMapped: false }), ms = new THREE.Mesh(ge, m), a = new THREE.Matrix4(); ms.renderOrder = 10; ms.visible = false; g.add(ms); return { ms, tik() { if (!ms.visible || !BN) return; const f = (V.t * .95) % 1, M1 = MB + 1, m2 = MB >> 1, y = H.yer(BN.A[(NB >> 1) * M1 + m2]), x = H.yer(BN.A[m2]).p.sub(H.yer(BN.A[NB * M1 + m2]).p), z = B.kamYon(0, 0, 1, v3()); x.addScaledVector(z, -x.dot(z)).normalize(); ms.quaternion.setFromRotationMatrix(a.makeBasis(x, v3().crossVectors(z, x), z)); const b = clamp(BN.W * .3, .55, 1.05); ms.scale.setScalar(b); ms.position.copy(y.p).addScaledVector(z, 1).addScaledVector(x, (f * 1.5 - .45) * BN.W * .6); m.opacity = .96 * pow(sin(f * PI), .5); }, sil() { ge.dispose(); m.dispose(); g.remove(ms); } }; })();""")
arasi("okKur = () =>"," };","okKur = () => { kilO.ms.visible = true; BN.ok = 1; kilO.tik();")
r("if (kilO.ms.visible) { kilO.U.uOp.value = .55 + .4 * sin(V.t * 7); kilO.tik(); }","kilO.tik();")
# honey strings between the skin and the strip while it comes off
r("""    const bantSil = () => { if (!BN) return;""","""    const balM = telMesh(H, 16, 4, 0, { sira: 9 }); g.add(balM.g); balM.U.uAmb.value = .8; const balTel = () => { const k = BN && BN.faz === 1 ? sstep(.93, .8, BN.gor) * sstep(.02, .14, BN.gor) : 0; if (!k) { if (BN && BN.bal) { BN.bal = 0; balM.say(0); } return; } BN.bal = 1; const M1 = MB + 1, P = BN.geo.attributes.position.array, i0 = clamp(floor(BN.gor * NB), 1, NB - 1); let n = 0; for (let j = 0; j < 12; j++) { const h = (j + .5) / 12 * .62 + .19, je = min(MB - 1, floor(h * MB)), hf = h * MB - je, i1 = min(NB, i0 + 3 + (j * 5 % 4)), q = (i1 * M1 + je) * 3, y = BN.onS[max(0, i0 - (j * 3 % 3)) * M1 + round(h * MB)], a = _c.copy(y); if (BN.cd) a.addScaledVector(BN.cd.d, .8); const b = _d.set(lerp(P[q], P[q + 3], hf), lerp(P[q + 1], P[q + 4], hf), lerp(P[q + 2], P[q + 5], hf)); b.sub(a); const l = b.length(); if (l < .06 || l > 1.1) continue; const A = balM.at; A.iP.array.set([a.x, a.y, a.z], n * 3); A.iN.array.set([BN.nn.x, BN.nn.y, BN.nn.z], n * 3); A.iT.array.set([b.x / l, b.y / l, b.z / l], n * 3); A.iA.array.set([l, .03 * sstep(1.2, .1, l) + .006, .3 * sin(j * 2.3), 0], n * 4); A.iB.array.set([0, 0, 0, 0], n * 4); A.iC.array.set([.72, .33, .045, 0], n * 4); n++; } balM.say(n); balM.bit(); };
    const bantSil = () => { if (!BN) return; balM.say(0);""")
r("kilO.sil(); ipM.sil();","kilO.sil(); ipM.sil(); balM.sil();")
r("const ce = i => on[i * M1 + (MB >> 1)],","BN.onS = on; const ce = i => on[i * M1 + (MB >> 1)],")
# turning the way of the pull: the other end lifts
r("BN.A = A; BN.ters = !BN.ters;","BN.A = A; BN.gor = 1; BN.ters = !BN.ters;")
r("BN.yapis + k * .3)","BN.yapis + k * .4)")
r("BN.yapis + .16)","BN.yapis + .22)")
# the front that is seen follows the front that counts; before it gives way the skin stretches
r("""if (BN.faz === 1) { const v = (BN.l - BN.l0)""","""{ const h = BN.faz === 1 ? BN.yapis >= 1 ? min(BN.on, .94 + (BN.ov || !B.basili ? .02 * sin(V.t * 6) : 0)) : 1 : 0; BN.gor = lerp(BN.gor, h, yumus(BN.on < 1 ? 34 : 12, dt)); } if (BN.faz === 1 && !BN.ov && B.basili && BN.on >= 1 && BN.l > .04) { const k = clamp(BN.l / BN.es), p = BN.on3; if (!BN.tp) { tent.ac(p, .95); BN.tp = p.clone(); } BN.cd = { p: BN.tp, d: v3().copy(BN.nn).multiplyScalar(.16 * k).addScaledVector(BN.tg, .1 * k), R: .95 }; tent.ver(BN.cd.d); S.cek = BN.cd; if (k > .3 && !BN.gr) { BN.gr = 1; ses('ger'); } if (k > .15) bantEl(); }
        if (BN.faz === 1) { const v = (BN.l - BN.l0)""")
r("""if (!BN.el) { const a = H.adr(...bantUV(BN, (BN.ters ? -1 : 1) * (BN.W / 2 + .75), .1)); BN.el = a ? H.yer(a) : { p: BN.on3.clone(), n: BN.nn.clone() }; } B.parmak.bas(BN.el.p, BN.el.n, B.kamYon(BN.tg.x > 0 ? -.85 : .85, .42, .55, v3())); }""","""bantEl(); }""")
r("""    const okKur0""","""""",0)
r("""    AR.agda = { imYok:""","""    /** the second hand holds the skin beside the end that comes off first */
    const bantEl = () => { if (!BN.el) { const a = H.adr(...bantUV(BN, (BN.ters ? -1 : 1) * (BN.W / 2 + .8), .1)); BN.el = a ? H.yer(a) : { p: BN.on3.clone(), n: BN.nn.clone() }; } B.parmak.bas(BN.el.p, BN.el.n, B.kamYon(BN.tg.x > 0 ? -.85 : .85, .42, .55, v3())); };
    /** the strip comes to the player: big, wax and hairs in front, in the free part of the picture and beside the clean place */
    const bantKart = () => { const k = V.kes || {}, sol = k.sol || 0, sag = V.w - (k.sag || 0), us = (k.ust || 0) + 44, al = V.h - (k.alt || 0), C = SAHNE.C, wp = H.g.localToWorld(H.yer(BN.A[(NB >> 1) * (MB + 1) + (MB >> 1)]).p.clone()), n = wp.clone().project(C), sx = (n.x + 1) / 2 * V.w, sy = (1 - n.y) / 2 * V.h, dk = C.position.distanceTo(wp) - 5, px = V.h / (2 * Math.tan(C.fov * PI / 360) * dk), b = clamp(min((sag - sol) * .52 / px / BN.W, (al - us) * .3 / px / BN.Hh), .8, 3.4), yw = BN.W * b * px / 2 + 8, yh = BN.Hh * b * px / 2 + 8; let x = clamp(sx, sol + yw, max(sol + yw, sag - yw)), y = sy - yh - 34; if (y < us + yh) { y = us + yh; if (y + yh > sy - 12) { /* no room above: beside it */ const d = yw + BN.W * px * .55 + 14; if (sx + d + yw < sag) x = sx + d; else if (sx - d - yw > sol) x = sx - d; else y = min(al - yh, sy + yh + 40); } } const p = C.position.clone().addScaledVector(_w.set(x / V.w * 2 - 1, 1 - y / V.h * 2, .5).unproject(C).sub(C.position).normalize(), 1), v = p.sub(C.position), ile = v.dot(C.getWorldDirection(v3())); v.multiplyScalar(dk / ile); H.g.worldToLocal(v.add(C.position)); const q = B.kamYon(1, 0, 0, v3()), f = v3().copy(H.yer(BN.A[NB * (MB + 1) + (MB >> 1)]).p).sub(H.yer(BN.A[MB >> 1]).p); if (f.dot(q) < 0) q.negate(); const eg = .1 * sign(q.x), yu = B.kamYon(0, 1, 0, v3()), qx = q.clone().multiplyScalar(cos(eg)).addScaledVector(yu, sin(eg)), qy = yu.multiplyScalar(cos(eg)).addScaledVector(q, -sin(eg)); BN.kart = { k: 0, s: BN.geo.attributes.position.array.slice(), p: v, x: qx, y: qy, z: B.kamYon(0, 0, 1, v3()), b }; };
    AR.agda = { imYok:""")
r("""BN.fir = v3(); { const M1 = MB + 1, a = BN.geo.attributes.position.array, k = ((NB >> 1) * M1 + (MB >> 1)) * 3, m = H.yer(BN.A[(NB >> 1) * M1 + (MB >> 1)]); BN.v = v3().copy(m.p).addScaledVector(B.kamYon(0, 1, .5, v3()), 1.1 + BN.Hh * .62).sub(_w.set(a[k], a[k + 1], a[k + 2])); }""","""bantKart();""")
r("""BN.dogru ? BN.ql > .95 ? ['Tertemiz çıktı!', 'Hop, hepsi bantta!', 'Pürüzsüz, bravo.'][floor(Math.random() * 3)] :""","""BN.top < 3 ? 'Bantta pek kıl yok. Ağdayı kılların üstüne sür.' : BN.dogru ? BN.ql > .95 ? ['Cart! ' + BN.top + ' kıl tek hamlede.', 'Hop! ' + BN.top + ' kıl bantta.', 'Tertemiz! ' + BN.top + ' kıl birden.'][floor(Math.random() * 3)] :""")
r("""BN.fir.lerp(BN.v, yumus(8, dt)); if (BN.tt > 1.5) BN.v.addScaledVector(B.kamYon(0, 1, .2, v3()), dt * (BN.tt - 1.5) * 40); BN.m.opacity = 1 - sstep(1.6, 2, BN.tt); if (BN.tt > 2)""","""BN.kart.k = 1 - pow(1 - clamp(BN.tt / .34), 3); if (BN.tt > 1.9) BN.kart.p.addScaledVector(B.kamYon(0, -1, 0, v3()), dt * (BN.tt - 1.9) * 60); BN.m.opacity = 1 - sstep(2, 2.35, BN.tt); if (BN.tt > 2.35)""")
r("""bantSil(); return; } } bantYer(); } };""","""bantSil(); return; } } bantYer(); balTel(); } };""")
r("""cikar(i); } if (S.tur[i] < 2) B.kizar(X, .13, .2, ql < .95 ? 130 : 84); }""","""if (S.tur[i] < 2) BN.top = (BN.top || 0) + 1; cikar(i); } if (S.tur[i] < 2) B.kizar(X, .13, .16, ql < .95 ? 110 : 66); }""")
r("faz: 1, yapis: 0,","faz: 1, top: 0, yapis: 0,")
# the strip is a part of the wax: no tool of its own any more, old ids still load
r(" ['bant', 'Ağda bandı', 'Tüy al'],","")
# undo: quick strokes together
r("isaret([]); AR.jilet.n = 0; B.kaydet();","isaret([]); AR.jilet.n = 0; B.kaydet(5);")
r("tut1 = q => { B.kaydet();","tut1 = q => { B.kaydet(6);")
r("bas(q) { B.kaydet(); halka.op = 0; sonX = q.X; ses('pamuk')","bas(q) { B.kaydet(6); halka.op = 0; sonX = q.X; ses('pamuk')")
r("birak(p) { const A = AR[B.alet]; B.basili = false;","birak(p) { const A = AR[B.alet]; B.grupT(); B.basili = false;",s.count("birak(p) { const A = AR[B.alet]; B.basili = false;"))
open(p,'w').write(s)
