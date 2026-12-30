import re
f='src/halk.js';s=open(f).read()
i=s.index("  // ================================================================ passers-by before the shop front"); j=s.index("  // ================================================================ every frame")
s=s[:i]+'''  // ================================================================ title: the lit shop at work, seen through the window; outside nobody crosses the picture: one looks at the flowers next door, one comes in
  const GEC = []; let gecT = 0;
  /** the first place whose people the camera sees through the glass, not hidden by the desk */
  function gorunenYer() {
    const O = SALON.olcu, c = SAHNE.C.position, z0 = -O.D / 2; for (const ad of ['yikama0', 'koltuk1', 'koltuk3', 'koltuk0', 'koltuk2', 'koltuk4', 'yikama1', 'koltuk5']) { const y = SALON.yer(ad); if (!y) continue; let ok = true; for (const [dx, h] of [[-22, 100], [22, 100], [0, 150]]) { const t = (z0 - c.z) / (y.p.z - c.z), x = lerp(c.x, y.p.x + dx, t), yy = lerp(c.y, h, t); if (x < O.cam[0] + 8 || x > O.cam[1] - 8 || yy < 70 || yy > 232) ok = false; const u = (O.kasa[1] - c.z) / (y.p.z - c.z), xk = lerp(c.x, y.p.x + dx, u), yk = lerp(c.y, h, u); if (u < 1 && abs(xk - O.kasa[0]) < 62 && yk < 112) ok = false; } if (ok) return ad; } return null;
  }
  const gecKisi = (kim, o) => { const b = BEDEN.kisi(kim, o), q = { b, olu: 0 }; SAHNE.S.add(b.g); GEC.push(q); b.g.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return q; };
  function vitrin(dt) {
    SALON.disarida = true; const n = SALON.havasi === 'yagmur' ? 2 : [3, 4, 4][V.q], zf = -SALON.olcu.D / 2 - 20; gecT -= dt;
    if (GEC.length < n && gecT < 0) {
      gecT = .35; const i = GEC.length, L = SAHNE.ORNEK, D = var_('ISLETME') && ISLETME.D, yeni = () => var_('KISILER') && KISILER.uret ? KISILER.uret(floor(R() * 1e6)) : L[i % L.length];
      if (i < 2) { const ad = gorunenYer(); if (!ad) { GEC.push({ bos: 1, olu: 0 }); return; } const y = SALON.yer(ad), yk = ad.startsWith('yikama'); if (!i) { const q = gecKisi(yeni()), b = q.b; if (!yk) koltukA(+ad.slice(6), 0); b.g.position.copy(y.p); b.g.rotation.y = y.yon; b.poz(yk ? 'yatik' : 'koltuk', { hemen: 1 }); b.onluk(true, { renk: yk ? 'petrol' : 'bordo' }); } else { const q = gecKisi(D && D.personel && D.personel[0] ? D.personel[0].kimlik : yeni(), { kiyafet: 'calisan' }), b = q.b; b.g.position.copy(yk ? on(y, -58, 48) : on(y, -53)); b.g.rotation.y = yk ? y.yon - PI / 2 : y.yon; b.poz('calis', yk ? { is: 'tara', bas: [0, 104, 44], hemen: 1 } : { is: 'fon', hemen: 1 }); } }
      else { const q = gecKisi(yeni()); (i === 2 ? cicekci : gelen)(q, zf); }
    }
    const G = []; for (const q of GEC) if (q.b) { q.b.tik(dt); if (q.dis) { const g = q.b.g.position; g.y = -12 * sstep(zf + 34, zf + 12, g.z); } G.push(q.b.g); } SALON.ayaklar(G);
  }
  const sor = (q, s) => new Promise(ok => { const t = V.t + s, z = setInterval(() => { if (q.olu || V.t > t || SALON.simdi !== 'vitrin') { clearInterval(z); ok(!q.olu); } }, 60); });
  /** comes along the houses from the far end, looks at the flowers of the neighbour, goes back */
  async function cicekci(q, zf) {
    const W = SALON.olcu.W, x = -(W / 2 + 92), z = zf - 52, b = q.b; q.dis = 1; let ilk = true; while (!q.olu) { b.g.position.set(ilk ? x - 60 : x - 900, -12, z); b.g.rotation.y = PI / 2; b.poz('ayakta', { hemen: 1 }); ilk = false; if (!await b.yuru([v3(x, z)], 104, { son: .5 }) || q.olu) return; b.poz(R() < .5 ? 'telefon' : 'ayakta', { ayakta: 1, kol: 1 }); if (b.bak) b.bak(new THREE.Vector3(x + 20, 95, zf)); if (!await sor(q, R.a(14, 26))) return; if (b.bak) b.bak(null); if (!await b.yuru([v3(x - 900, z - 20)], 112) || q.olu) return; if (!await sor(q, R.a(4, 12))) return; }
  }
  /** comes from the side of the door, goes in and sits down */
  async function gelen(q, zf) {
    const k = SALON.yer('kapi').p, b = q.b, y = SALON.yer('bekleme1') || SALON.yer('bekleme0'); q.dis = 1; b.g.position.set(k.x + 620, -12, zf - 58); b.g.rotation.y = -PI / 2; if (!await sor(q, R.a(2, 5))) return; if (!await b.yuru([v3(k.x + 30, zf - 58), v3(k.x, zf - 20), v3(k.x, k.z)], 108) || q.olu || !y) return;
    const a = on(y, 34); if (!await b.yuru(yol(b.g.position, a, null), 100, { son: y.yon }) || q.olu) return; q.dis = 0; if (y.otur === false) return; b.g.position.copy(y.p); b.g.rotation.y = y.yon; b.poz('dergi', { yuk: y.otur && y.otur > 1 ? y.otur : undefined });
  }
  function vitrinSil() { if (!GEC.length) return; SALON.disarida = false; for (const q of GEC) { q.olu = 1; q.b && q.b.at(); } GEC.length = 0; }
'''+s[j:]
open(f,'w').write(s)
