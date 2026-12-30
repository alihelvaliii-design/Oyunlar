f='src/tirnak.js'; s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
d("    // ================================================================ tools for the tray\n","""    // ================================================================ where is something missing
    /** next unfinished place or null, for the finger of the lesson: [x, y, z] in the space of the camera of this bench = head space of the person (M.kafa.g), like `bak` of kamera() */
    function sonraki() {
      if (serbest || lamba) return null; const kf = M.kafa.g, bas_ = p => { kf.updateWorldMatrix(true, false); G.updateMatrixWorld(true); return kf.worldToLocal(p.clone().applyMatrix4(G.matrixWorld)).toArray(); }, a = AD.find((q, i) => q.id === alet && adimO(q) < .93) || AD.find(q => adimO(q) < .93); if (!a) return null;
      const elde = (u, w) => { const g = E.geo.attributes, U_ = g.uv.array, P = g.position.array, N_ = g.normal.array; let en = 9, k = 0; for (let i = 0; i < U_.length / 2; i++) { if (N_[i * 3 + 1] < .2) continue; const q = (U_[i * 2] - u) ** 2 + (U_[i * 2 + 1] - w) ** 2; if (q < en) { en = q; k = i; } } return V3(P[k * 3], P[k * 3 + 1] + .05, P[k * 3 + 2]); };
      if (a.tek === 'el') { if (a.id === 'nem') { let en = -1, k = -1; const bos = i => kremM[i] && krem[i * 4 + 1] < 90; for (let j = 2; j < KR - 2; j++) for (let i = 2; i < KR - 2; i++) { const c = j * KR + i; if (!bos(c)) continue; let n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) n += bos(c + y * KR + x) ? 1 : 0; if (n > en) { en = n; k = c; } } return k < 0 ? null : bas_(elde((k % KR + .5) / KR, (floor(k / KR) + .5) / KR)); }
        if (!kina.S) kinaSec(h.kina); const i = a.id === 'kina' ? kina.ac.indexOf(0) : kina.S.length >> 1, q = kina.S[max(0, i)]; return bas_(elde((q[0] + q[2]) / 2, (q[1] + q[3]) / 2)); }
      const L = (Array.isArray(a.tek) ? a.tek.map(f => N[f]) : N).filter(n => a.f(n) < .95), g = SAHNE.K.g ? GOR.indexOf(SAHNE.K.g.id) : -1, n = L.find(q => q.f === g) || L.find(q => q.f > 0) || L[0]; if (!n) return null; const uz = uzunluk(n), H = HE[n.f], K = n.K; let x = 0, z = uz * .55;
      const orta = f => { let sx = 0, sz = 0, c_ = 0; const L_ = []; for (let j = 0, c = 0; j < GH; j++) for (let i = 0; i < GX; i++, c++) if (f(c, n.mask[c], i, j)) { const X = ((i + .5) / GX * 2 - 1) * 1.25 * n.hw, Z = BZ + (j + .5) * DZ; sx += X; sz += Z; c_++; L_.push([X, Z]); } if (!c_) return; sx /= c_; sz /= c_; const q = L_.reduce((a_, b) => hypot(b[0] - sx, b[1] - sz) < hypot(a_[0] - sx, a_[1] - sz) ? b : a_); x = q[0]; z = q[1]; };
      if (a.id === 'torpu') { let en = -1; for (let i = 2; i < KK - 2; i++) { const e = max(0, n.E[i] - H[i]) + .3 * max(0, n.puruz[i] - .14); if (e > en) { en = e; x = n.X[i]; z = n.E[i] - .02; } } } else if (SUS[a.id]) { for (const q of h.sanat) if (q.f === n.f && q.t === a.id) { const X = q.x * n.hw, Z = q.z * uz; if (!(a.id === 'tas' ? n.tas : n.ops).some(t => hypot(t.x - X, t.z - Z) < .1)) { x = X; z = Z; break; } } } else if (a.id === 'cubuk') { let en = 70; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const v = tas_[(j * TW * 5 + n.f * TW + i) * 4 + 3]; if (v > en) { en = v; [x, z] = tasY(n, i, j); } } } else { const k = { baz: 'baz', oje: 'film', sunger: 'film', ust: 'ust', parlat: 'cila' }[a.id]; if (a.id === 'pamuk') orta((c, m) => m && K.eski[c] > .35); else if (a.id === 'itici') orta((c, m) => m && K.et[c] > .4); else if (a.id === 'tozal') orta((c, m) => m && K.toz[c] > .15); else if (a.id === 'fransiz') { z = uz - .06; orta((c, m, i, j) => m && K.film[c] < .24 && BZ + (j + .5) * DZ > gulus(n, ((i + .5) / GX * 2 - 1) * 1.25 * n.hw) + .03); } else if (a.id === 'simtoz') orta((c, m) => m && (h.krom ? K.krom[c] < .35 : K.sim[c] < .22)); else if (k) orta((c, m) => m && K[k][c] < .3); }
      return bas_(n.yer(x, z, .04).applyMatrix4(n.g.matrix));
    }
    // ================================================================ tools for the tray
""")
d("return mesT > 0 ? mesaj : ''; }, yardim,","return mesT > 0 ? mesaj : ''; }, yardim, sonraki,")
open(f,'w').write(s)
f='src/makyaj.js'; s=open(f).read()
d("mk.maskeTuru(ad); kuru = 0; U.uMKuru.value = 0; }","mk.maskeTuru(ad); kuru = 0; T.soy0 = 0; U.uMKuru.value = 0; }")
open(f,'w').write(s)
