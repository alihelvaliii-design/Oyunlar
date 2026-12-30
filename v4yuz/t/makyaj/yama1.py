import sys
f='src/makyaj.js'; s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# --- next place: shared helper
d("    T.vurNokta = vurN; return T;\n", """    T.vurNokta = vurN;
    /** next unfinished place, head space [x, y, z]. E = missing places { u, v }: the thickest patch of them that looks to the camera; stays there until it is filled */
    let sonY = null; const _k = new THREE.Vector3(); T.yerBul = E => {
      if (!E || !E.length) { sonY = null; return null; } const st = max(1, E.length / 60), L = []; for (let i = 0; i < E.length; i += st) L.push(E[floor(i)]); const dd = (a, b) => ((a.u - b.u) * 42.5) ** 2 + ((a.v - b.v) * 53.5) ** 2; let q = null;
      if (sonY) { let en = .5; for (const p of E) { const e = dd(p, sonY); if (e < en) { en = e; q = p; } } }
      if (!q) { const yk = SAHNE.M === M ? H.g.worldToLocal(_k.copy(SAHNE.C.position)) : _k.set(0, 6, 60); let en = -1; for (const p of L) { const a = mk.adres(p.u, p.v); if (!a) continue; const y = H.yer(a), g = _w.copy(yk).sub(y.p).normalize().dot(y.n); let c = 0; for (const o of L) c += exp(-dd(p, o) / 2.5); c *= clamp(g * 1.6, .04, 1); if (c > en) { en = c; q = p; } } }
      sonY = q; const a = q && mk.adres(q.u, q.v); if (!a) return null; const y = H.yer(a); return [y.p.x + y.n.x * .1, y.p.y + y.n.y * .1, y.p.z + y.n.z * .1];
    };
    return T;
""")
# --- makeup
d("      T.kapan = () => { if (kendiKirpik)", """      /** next unfinished place for the finger of the lesson and a tap on the step: the tool in the hand first, then the order of the work. Head space [x, y, z] or null */
      T.sonraki = () => { const O = olcum(), bit = i => O[i.id].kap >= .85, A = T.a && ist.filter(i => i.arac === T.a.id && !bit(i)), r = T.a && T.a.id === 'far' ? T.d('renk') : null, i = A && (A.find(q => q.rid === r) || A[0]) || ist.find(q => !bit(q)); if (!i) return T.yerBul(null); const E = []; if (/^(kirpik|takma)$/.test(i.id)) { i.iki().forEach((x, y) => { if (x < .95) E.push({ u: .3655, v: EKS + (y ? 1 : -1) * .051 }); }); const g = SAHNE.K.g && SAHNE.K.g.id; if (E.length > 1 && /^goz/.test(g || '')) return T.yerBul([E[g === 'gozSag' ? 1 : 0]]); return T.yerBul(E); } if (i.olc) { const P = T.P[i.id]; ornek('ten').I.forEach((q, k) => { if (q.m > .5 && !(P && P[k] >= .5)) E.push(q); }); } else olc(T, i, E, .8); return T.yerBul(E); };
      T.kapan = () => { if (kendiKirpik)""")
# --- care
d("      T.sirada = [() => T.taze()]; T.kapan", """      /** next unfinished place, head space [x, y, z] or null */
      T.sonraki = () => { ilerleme(); const kal = x => (F[x] || 0) < .875, a = h.adim.find(x => T.a && ARC[x] === T.a.id && kal(x) && h.adim.slice(0, h.adim.indexOf(x)).every(y => !kal(y))) || h.adim.find(kal); if (!a) return T.yerBul(null); const E = [], G = f => O.I.forEach((q, k) => { if (q.m > .4 && !ALT(q.u) && f(q, k)) E.push(q); }), L = k => var1(T, k) ? mk.L[k].a : null, ma = L('maske'), ko = L('kopuk'); if (a === 'salatalik') { for (let y = 0; y < 2; y++) if (!T.salat[y]) E.push({ u: .3695, v: EKS + (y ? 1 : -1) * .050 }); if (!E.length) E.push({ u: .42, v: EKS }); } else if (a === 'kuru') E.push({ u: .42, v: EKS }); else if (a === 'kagit') { if (ser < 1) E.push({ u: clamp(serU + .01, .27, .58), v: EKS }); else for (const k of kabar) if (k[3] > .05) E.push({ u: k[1] / 42.5, v: EKS + k[0] / 53.5 }); } else if (a === 'soy' || /^bez/.test(a)) { G(q => ma && ma[q.e] > .1 || ko && ko[q.e] > .08); if (a === 'soy') { const U = E.length ? min(...E.map(q => q.u)) : 0; return T.yerBul(E.filter(q => q.u < U + .03)); } } else if (a === 'kil' || a === 'siyah') G(q => !ma || ma[q.e] < .3); else { const P = T.P[a]; G((q, k) => !P || P[k] < .5); } return T.yerBul(E.length ? E : [{ u: .42, v: EKS }]); };
      T.sirada = [() => T.taze()]; T.kapan""")
# --- peel: whole film comes off
d("if (T.salat.some(Boolean)) T.salatKaldir(); if (!q) return; T.gozKapa(); FL = flap();", "if (T.salat.some(Boolean)) T.salatKaldir(); if (!q) return; T.gozKapa(); if (!T.soy0) T.soy0 = filmSay(); FL = flap();")
d("FL.L = clamp(1 - topla('maske', x => x > .12 ? 1 : 0) / max(.05, B0.maske || .5)) * 7;", "FL.L = clamp(1 - filmSay() / max(1, T.soy0)) * 7;")
i=s.index("      T.soyBirak = () =>"); j=s.index("\n",i)
s=s[:i]+"""      /** film left on the whole picture, not only on the samples: brows, temples and the rim count too */
      const filmSay = () => { const l = mk.L.maske; let n = 0; if (l) for (let e = 0; e < l.w.n; e += 3) if (l.a[e] > .06) n++; return n; };
      T.soyBirak = () => { ARA.find(a => a.id === 'soy').yukari = 0; const kl = filmSay() / max(1, T.soy0 || 1); /* once half of it is off, the rest follows in one piece */ if (kl < .5) { for (const q of O.I) if (mk.L.maske && mk.L.maske.a[q.e] > .1) T.azalt([q.u, q.v], .25, ['kusur', 'yag', 'donuk'], 0); mk.ozel({ ozel: 'bosalt', ad: 'maske' }); mk.ozel({ ozel: 'bosalt', ad: 'kuru' }); ses('soy'); } if (FL) { FL.at(); FL = null; } if (kl < .5) { soyK = 1; T.soy0 = 0; T.gozTut = 0; if (mk.maske === 'kagit') ser = 0, serU = .25; T.mesaj = 'Tek parça çıktı sayılır!'; } else { soyK = max(soyK, clamp(1 - kl)); T.mesaj = 'Kenarından tut, çekmeye devam et.'; } };"""+s[j:]
# --- cream: white where it is new, gone when rubbed again
i=s.index("T.kremEz = uv => {"); j=s.index("\n",i)
s=s[:i]+"""T.kremEz = uv => { const w = mk.W.y, x = (uv[0] - w.u0) / (w.u1 - w.u0) * w.W, y = (uv[1] - w.v0) / (w.v1 - w.v0) * w.H, n = mk.oku('nem', uv[0], uv[1]), be = mk.oku('maske', uv[0], uv[1]), b = T.basili; if (b && b.krem === undefined) b.krem = 1; const iz = b && (b.kz || (b.kz = [])), t = b ? b.t : 0, eski = iz && iz.some(q => t - q[2] > .28 && (q[0] - uv[0]) ** 2 * 1800 + (q[1] - uv[1]) ** 2 * 2860 < 1.4); if (iz && (!iz.length || t - iz[iz.length - 1][2] > .05)) iz.push([uv[0], uv[1], t]); /* a second rub over the same place, or a new stroke over white: it goes into the skin at once */ if (b && b.krem > 0 && n < .3 && be < .5 && !eski) { mk.dab({ ad: 'maske', tur: 'sur', r: T.yaricap() * .8, k: .5 * b.krem, cap: .8, tane: .5, yum: .4, ort: '-gozc,-dudak' }, x, y); b.krem -= .022; } else mk.dab({ ad: 'maske', tur: 'sil', r: T.yaricap() * 1.35, k: .42, yum: .6 }, x, y); T.azalt(uv, .03, ['donuk', 'kusur'], .2); };"""+s[j:]
d("if (mk.maske === 'krem' && var1(T, 'maske') && !T.basili) {","if (mk.maske === 'krem' && var1(T, 'maske')) {")
d("l.a[e] = l.a[e] < .03 ? 0 : l.a[e] * .72; v = 1; }","l.a[e] = l.a[e] < .04 ? 0 : l.a[e] * (T.basili ? .86 : .5); v = 1; }")
open(f,'w').write(s)
