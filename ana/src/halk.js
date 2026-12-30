// HALK: the people seen in the shop: customers walk in, sit down to wait, go to a chair, leave; the staff works behind the chairs. Follows ISLETME, holds no rules. Owner: lead
const HALK = (() => {
  const P = new Map(), var_ = n => { try { return eval('typeof ' + n) !== 'undefined'; } catch (e) { return false; } }; let gizli = true, ACIK = false, yapT = 0, G = null, son = '';
  const v3 = (x, z) => new THREE.Vector3(x, 0, z), aci = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; };
  /** way through the middle of the room: chairs stand along the side walls, so everybody uses the aisle */
  function yol(a, b) { const W = SALON.olcu.W, x = clamp(W * .04, 0, 30), L = []; if (abs(a.x - x) > 25 && abs(a.z - b.z) > 60) L.push(v3(x, a.z)); if (abs(b.x - x) > 25 && abs(a.z - b.z) > 60) L.push(v3(x, b.z)); L.push(v3(b.x, b.z)); return L; }
  const on = (y, d) => v3(y.p.x + sin(y.yon) * d, y.p.z + cos(y.yon) * d);
  /** what everybody should be doing now: key → { kimlik, tur, yer, i, calisan, is } */
  function istenen() {
    const M = new Map(), I = ISLETME, D = I.D; if (!D) return M; const ek = new Map();
    if (D.acik) { I.sira.forEach(q => M.set('m' + q.no, { no: q.no, kimlik: q.kimlik, tur: 'bekle', cay: q.cay, sabir: q.sabir })); for (const k of I.koltuklar) if (k.no !== null && k.i > 0) { M.set('m' + k.no, { no: k.no, kimlik: k.kim, tur: 'koltuk', i: k.i, is: k.isId }); if (k.personel) ek.set(k.personel, k); } }
    D.personel.forEach((p, n) => { const k = ek.get(p.id); M.set(p.id, { kimlik: p.kimlik, tur: k ? 'calis' : 'bos', i: k ? k.i : n, is: k && k.isId, calisan: true }); }); return M;
  }
  /** seat on the sofa: stays the same as long as the person waits */
  function slot(k) { const p = P.get(k); if (p && p.slot !== undefined) return p.slot; const dolu = new Set([...P.values()].filter(q => q.tur === 'bekle' && !q.git).map(q => q.slot)); for (let i = 0; i < 6; i++) if (!dolu.has(i) && SALON.yer('bekleme' + i)) return i; return 5; }
  /** feet, turn, pose at the end of the way */
  function yerOf(ad, q) {
    if (q.tur === 'bekle') { const y = SALON.yer('bekleme' + slot(ad)) || SALON.yer('kapi'), r = rasgele(q.kimlik.tohum || q.no)(); return { p: y.p, yon: y.yon, once: on(y, 42), poz: q.cay ? 'cay' : r < .3 ? 'telefon' : r < .55 ? 'dergi' : r < .8 ? 'otur' : 'bekle', o: { yuk: BEDEN.KANEPE } }; }
    if (q.tur === 'koltuk') { const y = SALON.yer('koltuk' + q.i); return { p: y.p, yon: y.yon, once: on(y, 62), poz: 'koltuk', o: {}, onluk: true }; }
    if (q.tur === 'calis') { const y = SALON.yer('koltuk' + q.i), a = on(y, -52); return { p: a, yon: y.yon, once: null, poz: 'calis', o: { is: { fon: 'fon', boya: 'boya', yikama: 'tara', topuz: 'tara' }[q.is] || 'kes' } }; }
    const n = [1, 3, 1, 3, 2][q.i] || 1, y = SALON.yer('koltuk' + n) || SALON.yer('koltuk1'), k = SALON.yer('kasa') || SALON.yer('kapi'); if (!y) return { p: k.p, yon: k.yon, once: null, poz: 'ayakta', o: {} }; const s = sign(y.p.x) || 1; return { p: v3(y.p.x - s * 62, y.p.z + 46 - (q.i > 1 && q.i < 4 ? 74 : 0)), yon: Math.atan2(-s * .5, -1), once: null, poz: q.i % 2 ? 'bekle' : 'ayakta', o: { ayakta: 1 } };
  }
  const kapi = () => { const y = SALON.yer('kapi'); return y ? y.p : v3(0, -SALON.olcu.D / 2 + 40); }, disari = () => { const y = SALON.yer('disari'); return y ? y.p : kapi(); };
  function otur(p, y) { const b = p.b; b.g.position.copy(y.p); b.g.rotation.y = y.yon; b.poz(y.poz, y.o); if (y.onluk) { b.onluk(true); } p.hal = 'yerinde'; }
  function yuru(p, hedef, sonra, hiz = 112) { const no = ++p.is_; p.hal = 'yolda'; if (p.b.onluk && p.cape) { p.b.onluk(false); p.cape = false; } p.b.yuru(hedef, hiz).then(ok => { if (!p.olu && no === p.is_) sonra(ok); }); }
  function yerlestir(k, p, q, hemen) {
    const y = yerOf(k, q); if (q.tur === 'bekle') p.slot = slot(k); p.tur = q.tur; p.i = q.i; p.son = y; const bit = () => { otur(p, y); p.cape = !!y.onluk; }; if (hemen || gizli) { p.is_++; bit(); return; }
    const b = p.b, a = b.g.position.clone(); if (p.hal === 'yerinde' && p.once) { b.poz('ayakta'); a.copy(p.once); b.g.position.copy(p.once); } p.once = y.once; const L = yol(a, y.once || y.p); yuru(p, L, () => bit());
  }
  function sil(k) { const p = P.get(k); if (!p) return; p.olu = true; P.delete(k); if (p.no !== undefined) SALON.kisi(p.no, null); try { p.b.at(); } catch (e) { console.error(e); } }
  const enCok = () => [7, 11, 14][V.q];
  function yap(k, q) { const b = BEDEN.kisi(q.kimlik, q.calisan ? { kiyafet: 'calisan' } : {}), p = { b, no: q.no, is_: 0, hal: 'yeni' }; P.set(k, p); SAHNE.S.add(b.g); if (q.no !== undefined) SALON.kisi(q.no, b.g); return p; }
  function uyum(hemen) {
    const M = istenen(); for (const [k, p] of P) { const q = M.get(k); if (!q) { if (hemen || gizli) { sil(k); continue; } if (p.git) continue; p.git = true; if (p.no !== undefined) SALON.kisi(p.no, null); if (p.once) { p.b.poz('ayakta'); p.b.g.position.copy(p.once); } const a = p.b.g.position.clone(); yuru(p, [...yol(a, kapi()), disari()], () => sil(k), 128); } }
    for (const [k, q] of M) { let p = P.get(k); if (!p) { if (P.size >= enCok() || yapT > 0 && !hemen) continue; yapT = .35; p = yap(k, q); if (!hemen && !q.calisan && q.tur === 'bekle' && ISLETME.D.dk - (q.geldi || 0) >= 0 && q.sabir > .93) { p.b.g.position.copy(disari()); p.b.g.rotation.y = PI * 0; p.once = null; p.b.poz('ayakta'); yerlestir(k, p, q); } else yerlestir(k, p, q, true); if (p.son && p.hal === 'yerinde') p.once = p.son.once; }
      else if (p.tur !== q.tur || p.i !== q.i) yerlestir(k, p, q); else if (q.cay && p.tur === 'bekle' && !p.cay) { p.cay = true; if (p.hal === 'yerinde') p.b.poz('cay', p.son.o); else if (p.son) p.son.poz = 'cay'; } }
  }
  /** seen = the shop is on the screen and nobody sits in the near chair */
  function tik(dt) {
    if (!ACIK || !var_('BEDEN') || !var_('SALON') || !SALON.olcu.W) return; const gor = SAHNE.mod === 'salon' && !SAHNE.T && var_('UI') && UI.ekran === 'salon', im = SALON.olcu.W + '|' + SALON.olcu.D; if (im !== son) { son = im; const g = gizli; gizli = true; for (const p of P.values()) p.tur = null; gizli = g; if (gor) uyum(true); }
    if (gor && gizli) { gizli = false; for (const p of P.values()) p.b.g.visible = true; for (const [k, p] of P) if (p.git) sil(k); for (const [k, q] of istenen()) { const p = P.get(k); if (p) yerlestir(k, p, q, true); } } if (!gor) { if (!gizli) { gizli = true; for (const p of P.values()) p.b.g.visible = false; } return; }
    yapT -= dt; uyum(false); for (const p of P.values()) p.b.tik(dt);
  }
  /** first person costs the most: unpack everything behind the loading picture */
  async function isit() { if (!var_('BEDEN')) return; try { await BEDEN.hazir; BEDEN.isit(); } catch (e) { console.error(e); } ACIK = true; }
  return { tik, isit, P, get acik() { return ACIK; }, hepsi() { for (let i = 0; i < 20; i++) { yapT = 0; uyum(true); } }, temizle() { for (const k of [...P.keys()]) sil(k); } };
})();
