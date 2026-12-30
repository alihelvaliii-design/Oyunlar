import re
f='src/sahne.js';s=open(f,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]); s=s.replace(a,b)
d("const don = (dx, dy) => { K.a2 -= dx * .006; K.e2 = clamp(K.e2 + dy * .005, -.9, 1.25); }, yaklas = k => { K.yak = clamp(K.yak * k, .35, 2.2); };",
"""const YUZ = /^(kas|sakal|makyaj|cilt)$/, yuzde = () => mod === 'is' && T && IS && YUZ.test(IS.id), gA = () => { const y = K.g && K.g.yon || [0, 0, 1], l = hypot(...y) || 1; return [atan2(y[0], y[2]) + (M ? M.g.rotation.y : 0), Math.asin(clamp(y[1] / l, -1, 1))]; }, fark = a => atan2(sin(a), cos(a));
  /** turning by hand. At work on a face nobody needs the crown or the back of the head: the tilt stays near the view, the turn ends at the ear */
  const don = (dx, dy) => { K.a2 -= dx * .006; if (!yuzde()) { K.e2 = clamp(K.e2 + dy * .005, -.9, 1.25); return; } const e = gA()[1], o = M.g.rotation.y, a = fark(K.a2 - o), w = clamp(a, -1.75, 1.75); K.a2 += w - a; K.e2 = clamp(K.e2 + dy * .005, min(e, 0) - .5, max(e, 0) + .55); };
  /** another tool: a face that was turned far away comes back to its view */
  let sonAl = null; const aletBak = () => { const a = T ? T.alet : null; if (a === sonAl) return; const ilk = sonAl === null; sonAl = a; if (ilk || !yuzde() || TUT) return; const [ga, ge] = gA(), u = fark(K.a2 - ga); if (abs(K.e2 - ge) > .3 || abs(u) > .95) { K.a2 -= u; K.e2 = ge; } };
  const kaySin = () => { const m = .34 * max(1, 1 / K.yak); K.kay.set(clamp(K.kay.x, -V.w * m, V.w * m), clamp(K.kay.y, -V.h * m, V.h * m)); };
  /** nearer or farther; with a place on the screen the thing under it stays there */
  const yaklas = (k, x, y) => { const e = K.yak; K.yak = clamp(K.yak * k, .35, 2.2); if (x === undefined) return; const s = 1 - e / K.yak, q = kesAl(); K.kay.x += (x - V.w / 2 - (q.sol - q.sag) / 2 - K.kay.x) * s; K.kay.y += (y - V.h / 2 - (q.ust - q.alt) / 2 - K.kay.y) * s; if (K.yak >= 1 && k > 1) K.kay.multiplyScalar(.6); kaySin(); };
  /** what the bars cover. Held still while somebody works: an option panel that opens or shuts must not move the face under the hand */
  const BOSK = { ust: 0, alt: 0, sol: 0, sag: 0 }, kk = new THREE.Vector2(); let ks = null, ksT = 0; const kesAl = () => { const k = V.kes || BOSK; if (mod !== 'is' || !T || !(k.ust + k.alt + k.sol + k.sag)) return k; const w = V.w + 'x' + V.h; if (!ks || ks.w !== w || ksT > 0 || max(abs(ks.ust - k.ust), abs(ks.alt - k.alt), abs(ks.sol - k.sol), abs(ks.sag - k.sag)) > min(150, V.h * .2)) ks = { ust: k.ust, alt: k.alt, sol: k.sol, sag: k.sag, w }; return ks; };""")
d("if (!v) return; K.g = v; hedef(v, hemen); BUS","if (!v) return; K.g = v; hedef(v, hemen); const q = V.kes || BOSK; if (q.ust + q.alt + q.sol + q.sag) ksT = max(ksT, .15); if (hemen) kk.set(0, 0); BUS")
d("const k = V.kes || { ust: 0, alt: 0, sol: 0, sag: 0 }, w = max(80","ksT -= dt; const k = kesAl(), w = max(80")
d("const y = yumus(7, dt); K.bak","const y = yumus(7, dt); dt < .002 ? kk.copy(K.kay) : kk.lerp(K.kay, yumus(TUT || ikili ? 40 : 7, dt)); K.bak")
d("/ 2 * 1 - K.kay.x, (k.alt - k.ust) / 2 - K.kay.y,","/ 2 - kk.x, (k.alt - k.ust) / 2 - kk.y,")
d("T.istek = istek; mod = 'is';","T.istek = istek; mod = 'is'; sonAl = null; ks = null; ksT = 1.5;")
d("TUT = { don: true, x: e.clientX, y: e.clientY,","TUT = { don: true, kay: mod === 'is', x: e.clientX, y: e.clientY,")
d("K.kay.x += x - ikili.x; K.kay.y += y - ikili.y; }","K.kay.x += x - ikili.x; K.kay.y += y - ikili.y; kaySin(); }")
d("if (TUT.don) don(o.dx, o.dy);","if (TUT.kay) { K.kay.x += o.dx; K.kay.y += o.dy; kaySin(); } else if (TUT.don) don(o.dx, o.dy);")
d("yaklas(exp(e.deltaY * .001));","{ const r = CV.getBoundingClientRect(); yaklas(exp(clamp(e.deltaY, -300, 300) * .001), e.clientX - r.left, e.clientY - r.top); }")
d("if (T) T.tik && T.tik(dt); if","if (T) { T.tik && T.tik(dt); aletBak(); } if")
# tools
i=s.index("  let AL = null, alId = null; function aletGoster"); j=s.index("  function adim(dt)")
s=s[:i]+r"""  /** soft dark place on the skin under a tip or a finger: r = how wide the tip is, boy = how far the shade runs along dir (cm), k = strength */
  let GG = null; function golge() {
    GG = GG || new THREE.PlaneGeometry(1, 1).translate(.36, 0, 0); const U = { uR: { value: .2 }, uB: { value: 2 }, uK: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: 2, vertexShader: 'uniform float uR,uB;varying vec2 vP;void main(){vP=vec2(position.x*(uB+uR*5.),position.y*(uR*5.+1.));vec4 m=modelViewMatrix*vec4(vP,0.,1.);gl_Position=projectionMatrix*m;m.z+=.3+.25*max(vP.x,0.);vec4 z=projectionMatrix*m;gl_Position.z=z.z/z.w*gl_Position.w;}', fragmentShader: 'uniform float uR,uB,uK;varying vec2 vP;void main(){float r=length(vP)/uR,a=.62*exp(-r*r*.55)+.3*exp(-r*r*.16);float x=max(vP.x,0.),w=uR*.55+x*.2,y=(vP.y+x*.12)/w;a=max(a,.46*exp(-y*y)*exp(-x*2.4/uB)*step(0.,vP.x))*(1.-smoothstep(.36,.5,abs(vP.y)/(uR*5.+1.)))*(1.-smoothstep(uB*.55,uB*.8,vP.x))*smoothstep(-uR*2.4,-uR*1.2,vP.x);gl_FragColor=vec4(.11,.035,.022,a*uK);\n#include <encodings_fragment>\n}' }), ms = new THREE.Mesh(GG, m), x_ = new THREE.Vector3(), y_ = new THREE.Vector3(), M4 = new THREE.Matrix4(); ms.renderOrder = 3; ms.frustumCulled = false; ms.visible = false; ms.name = 'golge';
    return { ms, koy(p, n, dir, r, boy, k) { ms.visible = k > .01; if (!ms.visible) return; x_.copy(dir).addScaledVector(n, -dir.dot(n)); if (x_.lengthSq() < 1e-4) x_.set(n.y, -n.x, .01); x_.normalize(); y_.crossVectors(n, x_); ms.quaternion.setFromRotationMatrix(M4.makeBasis(x_, y_, n)); ms.position.copy(p).addScaledVector(n, .03); U.uR.value = r; U.uB.value = boy; U.uK.value = k; }, sil() { m.dispose(); ms.parent && ms.parent.remove(ms); } };
  }
  // the hand of the player: which grip fits tools that BEDEN has no own grip for
  const ELDE = { kopukFircasi: 'firca', lam: 'kalem', jel: 'kalem', agda: 'firca', kolonyaSise: 'krem', yag: 'krem', ruj: 'kalem', takma: 'cimbiz', cubuk: 'kalem' };
  /** where the hand would hide the work it gives way: glass near the tip, whole farther off */
  function elCam(el) { const m = el.mesh.material, f = m.onBeforeCompile, U = { uUc: { value: new THREE.Vector4(0, 0, 40, 1) } }; m.onBeforeCompile = z => { f(z); Object.assign(z.uniforms, U); z.fragmentShader = 'uniform vec4 uUc;\n' + z.fragmentShader.replace('if(diffuseColor.a<.01)discard;', 'diffuseColor.a*=mix(1.,smoothstep(.7,2.6,length(vViewPosition.xy/vViewPosition.z-uUc.xy)*uUc.z),uUc.w);if(diffuseColor.a<.01)discard;'); }; m.customProgramCacheKey = () => 'elCam1'; return U.uUc.value; }
  let AL = null, alId = null, GL = null; const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _h = new THREE.Vector3(), _k = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), ISN = new THREE.Ray();
  /** some far points of a tool (they feel whether the handle dives into the face) and the width of its tip */
  function aletOlc(a) {
    const L = [], v = new THREE.Vector3(); a.g.updateMatrixWorld(true); const ters = new THREE.Matrix4().copy(a.g.matrixWorld).invert(); let r = .05; a.g.traverse(m => { if (!m.isMesh || !m.geometry.attributes.position || m.name === 'el' || m.parent && m.parent.name === 'el') return; const P = m.geometry.attributes.position, h = Math.ceil(P.count / 400); for (let i = 0; i < P.count; i += h) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).applyMatrix4(ters); const l = v.length(); if (l > 1.7) L.push({ m, y: new THREE.Vector3().fromBufferAttribute(P, i), v: v.clone(), l }); if (v.z > -.5 && l < 3) r = max(r, hypot(v.x, v.y)); } });
    a.r = clamp(r, .1, 1.1); a.N = []; L.sort((x, y) => y.l - x.l); if (!L.length || L[0].l < 5) return; a.N.push(L[0]); while (a.N.length < 9) { let b = null, e = .8; for (const q of L) { let d = 99; for (const n of a.N) d = min(d, n.v.distanceTo(q.v)); if (d > e) { e = d; b = q; } } if (!b) break; a.N.push(b); }
  }
  /** true when a point of the tool, turned by q round the tip, lies behind the skin as the camera sees it */
  const dalar = (N, uc, q) => { for (const n of N) { _w.copy(n.w).sub(uc).applyQuaternion(q).add(uc); ISN.origin.copy(C.position); ISN.direction.copy(_w).sub(C.position); const d = ISN.direction.length(); ISN.direction.multiplyScalar(1 / d); const h = M.kafa.isin(ISN); if (h) { const t = _e.copy(h.p).applyMatrix4(M.kafa.g.matrixWorld).distanceTo(C.position); if (t < d + clamp((n.l - 2) * .12, -.1, .4)) return true; } } return false; };
  function aletGoster(dt) {
    if (!has('ALET')) return; const i = T && T.imlec ? T.imlec() : null; if (!i) { if (AL) AL.g.visible = false; if (GL) GL.ms.visible = false; return; } const rk = i.durum && i.durum.renk || '', ki = i.id + rk;
    if (alId !== ki) { if (AL) { S.remove(AL.g); AL.el && AL.el.at(); AL.at && AL.at(); } try { AL = ALET.yap(i.id, rk ? { renk: rk } : {}); S.add(AL.g); AL.tA = AL.tH = 0; if (i.boy) AL.g.scale.setScalar(i.boy); AL.poz && AL.poz(i.durum || {}, .001); aletOlc(AL); if (V.q && has('BEDEN') && BEDEN.el) { AL.el = BEDEN.el({ ten: 'gk1', cins: 'k' }, { alet: ELDE[i.id] || i.id }); if (AL.el) { (AL.g.children[0] || AL.g).add(AL.el.g); AL.cam = elCam(AL.el); } } } catch (e) { console.error(e); AL = null; } alId = ki; }
    if (!AL) return; AL.g.visible = true; AL.g.position.copy(i.p); if (i.yon) { i.ust ? AL.g.up.copy(i.ust) : AL.g.up.set(0, 1, 0); AL.g.lookAt(_v.copy(i.p).add(i.yon)); } AL.g.scale.setScalar(i.boy || 1); AL.poz && AL.poz(i.durum || {}, dt);
    const yz = yuzde() && M.kafa.isin, uz = C.position.distanceTo(i.p); _h.set(0, 0, 0); AL.g.updateMatrixWorld(true);
    if (AL.N && AL.N.length) { for (const n of AL.N) { n.w = (n.w || new THREE.Vector3()).copy(n.y).applyMatrix4(n.m.matrixWorld); _h.add(n.w).sub(i.p); } _h.normalize();
      // the handle never goes through nose or cheek: it leans towards the player until all of it is free
      if (yz) { _v.copy(C.position).sub(i.p).normalize(); _k.crossVectors(_h, _v); const s = _k.length(); if (s > .05) { _k.multiplyScalar(1 / s); const en = min(1.05, Math.acos(clamp(_h.dot(_v), -1, 1)) - .3), dn = a => dalar(AL.N, i.p, _q.setFromAxisAngle(_k, a)); if (dn(AL.tH)) { for (let z = 0; z < 4 && AL.tH < en; z++) { AL.tH = min(en, AL.tH + .11); if (!dn(AL.tH)) break; } } else if (AL.tH > 0 && !dn(max(0, AL.tH - .16))) AL.tH = max(0, AL.tH - .08); AL.tA = lerp(AL.tA, max(0, AL.tH), yumus(14, dt)); if (AL.tA > .004) { _q.setFromAxisAngle(_k, AL.tA); AL.g.quaternion.premultiply(_q); _h.applyQuaternion(_q); } } } }
    // the tip darkens the skin it touches
    if (!GL) { GL = golge(); S.add(GL.ms); } let gk = 0; if (mod === 'is' && M && M.kafa.isin && IS.id !== 'tirnak') { ISN.origin.copy(C.position); ISN.direction.copy(i.p).sub(C.position).normalize(); const h = M.kafa.isin(ISN); if (h) { _v.copy(h.p).applyMatrix4(M.kafa.g.matrixWorld); _w.copy(h.n).transformDirection(M.kafa.g.matrixWorld); const ar = max(0, _e.copy(i.p).sub(_v).dot(_w)); gk = (yz ? 1 : .6) * (1 - sstep(.1, 1.5, ar)); const r = (AL.r || .2) * (i.boy || 1); GL.koy(_v, _w, _h.lengthSq() ? _h : _e.set(.5, -.8, .1), r * .7 + .06 + ar * .5, 1.6 + r * 1.6, gk * (.95 - .35 * clamp(r))); } } if (!gk) GL.ms.visible = false;
    if (AL.el) { AL.elK = lerp(AL.elK || 0, 1, yumus(8, dt)); AL.el.solukluk(AL.elK); _v.copy(i.p).applyMatrix4(C.matrixWorldInverse); AL.cam.set(_v.x / -_v.z, _v.y / -_v.z, -_v.z, 1 - sstep(56, 76, uz)); }
  }
"""+s[j:]
d("c.width = w; c.height = h; ciz(0);","c.width = w; c.height = h; if (M && M.kafa) { /* nobody is caught in the middle of a blink */ const f = M.kafa, k = f.canli; f.canli = false; for (let i = 0; i < 6; i++) f.tik(.05); f.canli = k; } ciz(0);")
d("isAc, isKapa, kisi, gorus, don, yaklas, foto,","isAc, isKapa, kisi, gorus, don, yaklas, foto, golge,")
open(f,'w',encoding='utf8').write(s)
