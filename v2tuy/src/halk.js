// HALK: the people seen in the shop. Customers come in through the door, are greeted, sit or stand and wait (tea, phone, magazine, a look at the clock), go to a chair that turns to them,
// get the cape, are served, pay at the desk and leave; the staff works behind the chairs or stands at quiet places. Before the shop front: passers-by. Follows ISLETME, holds no rules. Owner: salon
const HALK = (() => {
  const P = new Map(), var_ = n => { try { return eval('typeof ' + n) !== 'undefined'; } catch (e) { return false; } }, SES = (f, ...a) => { try { if (var_('SND') && SND[f]) SND[f](...a); } catch (e) { } };
  const v3 = (x, z) => new THREE.Vector3(x, 0, z), aci = a => { a %= TAU; return a > PI ? a - TAU : a < -PI ? a + TAU : a; }, on = (y, d, s = 0) => v3(y.p.x + sin(y.yon) * d + cos(y.yon) * s, y.p.z + cos(y.yon) * d - sin(y.yon) * s), uz2 = (a, b) => hypot(a.x - b.x, a.z - b.z);
  let gizli = true, ACIK = false, yapT = 0, ZA = 0, R = rasgele(5), son = '', odakBen = false; const ODE = new Map(), CIK = [];
  // ================================================================ ways over the floor: A* on the grid that the light uses, then the corners are pulled straight
  let HR = null;
  function harita() {
    const G = SALON.izgara; if (!G) return null; if (HR && HR.G === G) return HR; const h = G.huc, { W, D } = SALON.olcu, dis = Math.ceil(150 / h), nx = G.nx, nz = G.nz + dis, z0 = G.kz - dis * h, d = new Uint8Array(nx * nz), K = SALON.yer('kapi');
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = G.kx + (i + .5) * h, z = z0 + (k + .5) * h; let v = 0; if (z < -D / 2 + 12) v = abs(x - K.p.x) > (z < -D / 2 - 40 ? 90 : 30) ? 1 : 0; else if (abs(x) > W / 2 - 8 || z > D / 2 - 4) v = 1; else for (let j = 0; j < G.ny && !v; j++) { const y = G.ky + (j + .5) * h; if (y > 9 && y < 165 && G.dol[i + nx * (j + G.ny * (k - dis))]) v = 1; } d[i + nx * k] = v; }
    // cost: 255 closed, high next to things
    const c = new Uint8Array(nx * nz), r = Math.ceil(30 / h); for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { let m = 99; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = i + a, w = k + b; if (q < 0 || w < 0 || q >= nx || w >= nz || d[q + nx * w]) m = min(m, hypot(a, b) * h); } c[i + nx * k] = m < 1 ? 255 : m < 15 ? 90 : m < 23 ? 22 : m < 31 ? 5 : 1; }
    return HR = { G, h, nx, nz, x0: G.kx, z0, c, i: x => clamp(floor((x - G.kx) / h), 0, nx - 1), k: z => clamp(floor((z - z0) / h), 0, nz - 1) };
  }
  function acikNokta(H, i, k) { if (H.c[i + H.nx * k] < 255) return [i, k]; for (let r = 1; r < 12; r++) { let e = null, ed = 1e9; for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = i + a, w = k + b; if (max(abs(a), abs(b)) !== r || q < 0 || w < 0 || q >= H.nx || w >= H.nz || H.c[q + H.nx * w] === 255) continue; const d = hypot(a, b); if (d < ed) { ed = d; e = [q, w]; } } if (e) return e; } return [i, k]; }
  function yol(a, b, ben) {
    const H = harita(); if (!H || uz2(a, b) < 30) return [b.clone()]; const { nx, nz, c, h } = H, [si, sk] = acikNokta(H, H.i(a.x), H.k(a.z)), [ei, ek] = acikNokta(H, H.i(b.x), H.k(b.z)), g = new Float32Array(nx * nz).fill(1e9), pr = new Int32Array(nx * nz).fill(-1), S = si + nx * sk, E = ei + nx * ek, ek_ = new Float32Array(nx * nz);
    for (const q of P.values()) if (q !== ben && q.hal === 'yerinde' && !q.y.otur) { const qi = H.i(q.b.g.position.x), qk = H.k(q.b.g.position.z), r = Math.ceil(40 / h); for (let m = -r; m <= r; m++) for (let n = -r; n <= r; n++) { const x = qi + n, z = qk + m; if (x >= 0 && z >= 0 && x < nx && z < nz) ek_[x + nx * z] += 120; } }
    const Q = [[0, S]]; g[S] = 0; const koy = e => { let i = Q.length; Q.push(e); while (i) { const p = i - 1 >> 1; if (Q[p][0] <= e[0]) break; Q[i] = Q[p]; i = p; } Q[i] = e; }, al = () => { const t = Q[0], e = Q.pop(); if (Q.length) { let i = 0; for (;;) { let j = 2 * i + 1; if (j >= Q.length) break; if (j + 1 < Q.length && Q[j + 1][0] < Q[j][0]) j++; if (Q[j][0] >= e[0]) break; Q[i] = Q[j]; i = j; } Q[i] = e; } return t; };
    let n = 0; while (Q.length && n++ < 90000) { const [f, q] = al(); if (q === E) break; const i = q % nx, k = (q - i) / nx; if (f - hypot(i - ei, k - ek) > g[q] + .01) continue; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const x = i + a, z = k + b; if (!a && !b || x < 0 || z < 0 || x >= nx || z >= nz) continue; const w = x + nx * z, cw = c[w]; if (cw === 255) continue; const t = g[q] + hypot(a, b) * (cw + ek_[w]); if (t < g[w]) { g[w] = t; pr[w] = q; koy([t + hypot(x - ei, z - ek), w]); } } }
    if (pr[E] < 0) return [b.clone()]; let L = []; for (let q = E; q >= 0; q = pr[q]) { const i = q % nx; L.push(v3(H.x0 + (i + .5) * h, H.z0 + ((q - i) / nx + .5) * h)); } L.reverse(); L[0] = a.clone(); L.push(b.clone());
    const mal = (p, q) => { const d = uz2(p, q), m = max(1, Math.ceil(d / (h * .5))); let t = 0; for (let i = 0; i <= m; i++) { const w = H.i(lerp(p.x, q.x, i / m)) + nx * H.k(lerp(p.z, q.z, i / m)); t = max(t, c[w] + ek_[w]); } return t; }; const O = []; let i = 0; while (i < L.length - 1) { let j = L.length - 1; for (; j > i + 1; j--) { let en = 1; for (let m = i; m <= j; m++) { const w = H.i(L[m].x) + nx * H.k(L[m].z); en = max(en, c[w] + ek_[w]); } const y = mal(L[i], L[j]); if (y <= en && (y < 90 || y < 255 && j - i < 7)) break; } O.push(L[j]); i = j; } return O;
  }
  // ================================================================ who should be where
  const ISP = { fon: 'fon', boya: 'boya', makyaj: 'boya', cilt: 'boya', tuy: 'boya', yikama: 'tara', topuz: 'tara', kas: 'tara' };
  function istenen() {
    const M = new Map(), I = ISLETME, D = I.D; if (!D) return M; const ek = new Map(); if (D.acik) for (const k of I.koltuklar) { if (k.personel) ek.set(k.personel, k); if (k.no !== null && k.i > 0) M.set('m' + k.no, { no: k.no, kimlik: k.kim, tur: 'koltuk', i: k.i, is: k.isId }); }
    D.personel.forEach((p, n) => { const k = ek.get(p.id); M.set(p.id, { kimlik: p.kimlik, tur: k ? 'calis' : 'bos', i: k ? k.i : n, is: k && k.isId, m: k && 'm' + k.no, calisan: true }); }); if (D.acik) I.sira.forEach(q => M.set('m' + q.no, { no: q.no, kimlik: q.kimlik, tur: 'bekle', cay: q.cay, sabir: q.sabir, geldi: q.geldi })); return M;
  }
  /** place for sitting or standing while waiting: stays the same as long as the person waits */
  function slot(p) { if (p.slot !== undefined) return p.slot; const dolu = new Set([...P.values()].filter(q => q !== p && q.tur === 'bekle' && !q.git).map(q => q.slot)); for (let i = 0; i < 6; i++) if (!dolu.has(i) && SALON.yer('bekleme' + i)) return i; return 5; }
  /** quiet places for staff without work: never in the middle, never near the camera */
  function bosYer(p) {
    const L = ['kasaArka']; for (let i = 1; i < SALON.sayi; i++) L.push('yan' + i); L.push('cayOn', 'yan0'); const dolu = new Set([...P.values()].filter(q => q !== p).map(q => q.y && q.y.ad)); const yanP = a => { const y = a.startsWith('yan') && SALON.yer('koltuk' + a.slice(3)); return y ? v3(sign(y.p.x) * (abs(y.p.x) - 4), y.p.z - 80) : null; }; let L2 = L.filter(a => { if (dolu.has(a) || a === (p.y && p.y.ad)) return false; const n = yanP(a); if (n) for (const q of P.values()) if (q !== p && q.y && !q.y.otur && uz2(q.y.p, n) < 70) return false; return true; }); if (p.y && p.y.ad && L.includes(p.y.ad) && p.bosT > 0) return p.y; p.bosT = R.a(26, 60); if (!L2.length) L2 = L; { const c = typeof SAHNE !== 'undefined' && SAHNE.C && SAHNE.C.position, F = c ? L2.filter(a => { const n = yanP(a); return !n || hypot(n.x - c.x, n.z - c.z) > 260; }) : L2; if (F.length) L2 = F; } /* nobody idles right in front of the camera */ const ilk = !p.y || p.tur !== 'bos', ad = ilk ? L2[0] : R.sec(L2.slice(0, 4));
    if (ad.startsWith('yan')) { const y = SALON.yer('koltuk' + ad.slice(3)), z = y.p.z - 80, k = sign(y.p.x); return { ad, p: v3(k * (abs(y.p.x) - 4), z), yon: -k * (PI / 2 + .5), poz: R.sec(['ayakta', 'ayakta', 'telefon']), o: { ayakta: 1, kol: R.i(3) } }; }
    if (ad === 'cayOn') { const y = SALON.yer('cay'); if (!y) return bosYer(p); return { ad, p: y.p, yon: y.yon + R.a(-.5, .5) + (R() < .5 ? PI : 0), poz: R.sec(['cay', 'ayakta']), o: { ayakta: 1, kol: 0 } }; }
    const y = SALON.yer('kasaArka'); return { ad, p: y.p, yon: y.yon, poz: 'ayakta', o: { ayakta: 1, kol: 1 } };
  }
  /** who sits to the right and left on the same bench? k = 1 | -1: side in the space of the sitting person */
  function komsu(p, y) { const o = {}; for (const q of P.values()) if (q !== p && q.tur === 'bekle' && !q.git && q.y && q.y.otur && uz2(q.y.p, y.p) < 78) { const dx = q.y.p.x - y.p.x, dz = q.y.p.z - y.p.z; o[dx * cos(y.yon) - dz * sin(y.yon) > 0 ? 1 : -1] = q; } return o; }
  /** how somebody waits: every one in the row does something else; one tells, the other listens; it changes from time to time */
  function bekPoz(p, q, y, sira) {
    if (q.cay) return ['cay', { yuk: 43 }]; const r = rasgele((q.kimlik.tohum || 1) * 3 + (q.no || 0) + (sira || 0) * 101), K = komsu(p, y), yas = q.kimlik.yas || 30, var__ = new Set([...P.values()].filter(a => a !== p && a.tur === 'bekle' && a.y).map(a => a.pozA)), L = yas > 62 ? ['otur', 'dergi', 'anlat', 'one', 'yasla', 'bekle'] : ['telefon', 'yasla', 'anlat', 'dergi', 'one', 'otur', 'bekle', 'telefon'], n = floor(r() * L.length); let ad = 'otur'; for (let i = 0; i < L.length; i++) { const a = L[(n + i) % L.length]; if (var__.has(a) || a === 'anlat' && !(K[1] || K[-1])) continue; ad = a; break; }
    const yan = ad === 'anlat' ? K[1] ? 1 : -1 : ad === 'yasla' ? !K[1] && !K[-1] ? r() < .5 ? 1 : -1 : !K[1] ? 1 : !K[-1] ? -1 : 0 : undefined; return [ad, yan === undefined ? { yuk: 43 } : { yuk: 43, yan }];
  }
  /** y = { ad, p, yon at the end, poz, o, once + onceYon: stand here before sitting down, otur, cape, koltuk: chair that turns } */
  function yerOf(p, q) {
    if (q.tur === 'bekle') { const s = p.slot = slot(p), y = SALON.yer('bekleme' + s) || SALON.yer('kapi'), r = rasgele((q.kimlik.tohum || 1) * 3 + (q.no || 0))(), poz = q.cay ? 'cay' : r < .34 ? 'telefon' : r < .58 ? 'dergi' : r < .8 ? 'otur' : 'bekle'; if (y.ayakta) return { ad: 'b' + s, p: y.p, yon: y.yon, poz: poz === 'otur' ? 'ayakta' : poz, o: { ayakta: 1 } }; const [a, o] = bekPoz(p, q, y, p.pozN || 0); p.pozA = a; p.pozT = 24 + r * 30; return { ad: 'b' + s, p: y.p, yon: y.yon, once: on(y, 40), onceYon: y.yon, poz: a, o, otur: 1 }; }
    if (q.tur === 'koltuk') {
      const a = yerAd(q); if (a.tur === 'tirnak') { const y = a.y; return { ad: a.ad, p: y.p, yon: y.yon, once: on(y, 4, y.p.x < 0 ? -58 : 58), onceYon: y.yon, poz: 'manikur', o: { yuk: 52 }, otur: 1 }; }
      if (a.tur === 'yikama') { const y = a.y; return { ad: a.ad, p: y.p, yon: y.yon, once: on(y, 100), onceYon: y.yon, poz: 'yatik', o: {}, otur: 1, cape: 1 }; }
      const y = a.y; return { ad: a.ad, p: y.p, yon: y.yon, once: on(y, -64), onceYon: y.yon + PI, poz: 'koltuk', o: {}, otur: 1, cape: 1, koltuk: q.i };
    }
    if (q.tur === 'calis') {
      const a = yerAd(q), y = a.y, m = P.get(q.m), hz = m && m.hal === 'yerinde' && !m.don; p.hz = hz; if (a.tur === 'tirnak') return { ad: a.ad + 'c', p: on(y, 112), yon: y.yon + PI, once: on(y, 112, y.p.x < 0 ? -44 : 44), onceYon: y.yon + PI, poz: 'manikurcu', o: { yuk: 52 }, otur: 1 };
      if (a.tur === 'yikama') { return { ad: a.ad + 'c' + hz, p: on(y, -58, 48), yon: y.yon - PI / 2, poz: hz ? 'calis' : 'ayakta', o: hz ? { is: 'tara', bas: [0, 104, 44] } : {} }; }
      return hz ? { ad: a.ad + 'c', p: on(y, -47), yon: y.yon, poz: 'calis', o: { is: ISP[q.is] || 'kes', bas: [0, 130, 47] }, bak: 0 } : { ad: a.ad + 'y', p: on(y, -34, 66), yon: y.yon - 1.1, poz: 'ayakta', o: { kol: 1 }, bak: q.m };
    }
    if (p.y && p.tur === 'bos' && p.bosT > 0) return p.y; return bosYer(p);
  }
  /** nails are done at the small table, washing at the basin, all else on the chair */
  function yerAd(q) { const t = q.is === 'tirnak' ? 'manikur' : q.is === 'yikama' ? 'yikama' : null; if (t) for (const n of t === 'yikama' && SALON.yer('yikama1') ? [1] : [1, 0]) { const y = SALON.yer(t + n), ad = t + n; if (!y) continue; let v = false; for (const p of P.values()) if (p.y && p.y.ad === ad && p.i !== q.i) v = true; if (!v) return { tur: q.is, ad, y, n }; } return { tur: 'koltuk', ad: 'k' + q.i, y: SALON.yer('koltuk' + q.i) || SALON.yer('koltuk1') }; }
  // ================================================================ doing: small scripts, every script ends when a newer one starts
  const bekle = (p, s) => new Promise(ok => p.T.push([s, ok])), taze = (p, no) => !p.olu && p.is_ === no;
  const git = (p, h, hiz, sn) => { p.hal = 'yolda'; const q = {}; if (sn !== undefined) q.son = sn; return p.b.yuru(yol(p.b.g.position, h, p), hiz || p.hiz, q); };
  function dondur(p, i, a1, s) { return new Promise(ok => { const a0 = DON[i] || 0; if (p.don) p.don.ok(); p.don = { i, a0, a1, t: 0, s: s || .5 + abs(a1 - a0) * .28, ok, yon: p.y.yon }; }); } const DON = {};
  const bosDon = new Map(); // an empty chair goes back by itself
  async function kalk(p, no) { // from a seat to the standing place before it
    const y = p.y; if (!y || !y.otur || !p.oturdu) return true; const b = p.b; if (p.cape) { b.onluk(false); p.cape = false; } if (y.koltuk !== undefined) { await dondur(p, y.koltuk, PI); if (!taze(p, no)) return false; }
    p.oturdu = false; b.g.position.copy(y.once); b.g.rotation.y = y.onceYon; b.poz('ayakta', { kol: 0, sure: .8 }); if (y.koltuk !== undefined) bosDon.set(y.koltuk, 1.6); await bekle(p, .62); return taze(p, no);
  }
  function oturt(p, y) { const b = p.b; b.g.position.copy(y.p); b.g.rotation.y = y.yon + (y.koltuk !== undefined ? DON[y.koltuk] || 0 : 0); b.poz(y.poz, y.o); p.oturdu = !!y.otur; }
  async function yerlestir(p, q, hemen) {
    const no = ++p.is_, y = yerOf(p, q), eski = p.y; p.tur = q.tur; p.i = q.i; const b = p.b; if (!hemen && eski && p.hal === 'yerinde' && y === eski) return; b.bak && b.bak(null); p.bakT = 0;
    if (hemen) { if (p.cape) b.onluk(false); p.cape = false; p.y = y; if (y.koltuk !== undefined) koltukA(y.koltuk, 0); b.g.position.copy(y.p); b.g.rotation.y = y.yon; b.poz(y.poz, Object.assign({ hemen: 1 }, y.o)); p.oturdu = !!y.otur; if (y.cape) { b.onluk(true, { renk: kap(p) }); p.cape = true; } p.hal = 'yerinde'; return; }
    p.hal = 'yolda'; if (!await kalk(p, no)) return; p.y = y; if (y.koltuk !== undefined) { bosDon.delete(y.koltuk); don2.set(y.koltuk, PI); }
    if (p.yeni && !q.calisan) { p.yeni = false; if (!await kapiAl(p, no)) return; await git(p, SALON.yer('kapi').p); if (!taze(p, no)) return; selamla(p); await bekle(p, .5); if (!taze(p, no)) return; }
    const h = y.once || y.p; if (y.koltuk !== undefined && !await bosal(p, h, no)) return; if (uz2(b.g.position, h) > 4 || !y.once) { const ok = await git(p, h, 0, y.once ? y.onceYon : y.yon); if (!ok || !taze(p, no)) return; } if (y.otur) { oturt(p, y); await bekle(p, .8); if (!taze(p, no)) return; if (y.koltuk !== undefined) { await dondur(p, y.koltuk, 0); if (!taze(p, no)) return; } } else b.poz(y.poz, y.o);
    if (y.cape) { b.onluk(true, { renk: kap(p), ac: true }); p.cape = true; b.g.traverse(m => { m.castShadow = false; if (m.isSkinnedMesh) m.frustumCulled = false; }); SES('cal', 'havlu', { k: .3 }); } p.hal = 'yerinde'; if (y.bak && P.get(y.bak)) { p.bakK = y.bak; }
  }
  const KR = ['siyah', 'petrol', 'bordo', 'lacivert', 'murdum'], kap = p => KR[(p.i || 0) % KR.length], koltukA = (i, a) => { DON[i] = a; SALON.koltukDon(i, a); }, don2 = new Map();
  /** somebody without work near the door says hello */
  function selamla(p) { let e = null, ed = 900; for (const q of P.values()) if (q.calisan && q.tur === 'bos' && q.hal === 'yerinde') { const d = uz2(q.b.g.position, p.b.g.position); if (d < ed) { ed = d; e = q; } } if (e) { e.b.poz('selam', { kisa: 1 }); bakis(e, p, 3); SES('konus', e.b.kimlik, 900); } p.b.poz('selam', { kisa: 1 }); bakis(p, e, 1.5); }
  const bas = p => { const g = p.b.g, v = v3(g.position.x, g.position.z); v.y = p.oturdu ? 118 : 156; return v; }, bakis = (p, q, s) => { if (!p.b.bak) return; p.b.bak(q ? q.isVector3 ? q : bas(q) : null); p.bakT = q ? s : 0; };
  let kasaDolu = null, kapiDolu = null, kapiT = 0, kapiG = false;
  /** one person at a time goes through the door: the others wait where they are */
  async function kapiAl(p, no) { let n = 0; while (kapiDolu && kapiDolu !== p && n++ < 16) { await bekle(p, .35); if (!taze(p, no)) return false; } kapiDolu = p; kapiT = 10; kapiG = false; return true; }
  function kapiBak(dt) { const p = kapiDolu; if (!p) return; const d = uz2(p.b.g.position, SALON.yer('kapi').p); if (d < 60) kapiG = true; if (p.olu || (kapiT -= dt) < 0 || kapiG && d > 88) kapiDolu = null; }
  /** two who walk close together: the one behind goes slower */
  function yavas(p) { if (!p.b.yuruyor) return 1; const a = p.b.g.position, y = p.b.g.rotation.y; for (const q of P.values()) { if (q === p || q.oturdu) continue; const b = q.b.g.position, x = b.x - a.x, z = b.z - a.z, d = hypot(x, z); /* ways that cross: staff lets customers pass, else the later one waits */ if (d < 105 && d > 1 && q.b.yuruyor && (p.calisan === q.calisan ? p.k > q.k : p.calisan)) { const w = q.b.g.rotation.y, vx = sin(w) - sin(y), vz = cos(w) - cos(y), v2 = vx * vx + vz * vz, t = v2 > .05 ? clamp(-(x * vx + z * vz) / v2, 0, 120) : 0, il = (x * sin(y) + z * cos(y)) / d; if (t > 0 && il > -.3 && cos(w - y) > -.85 && hypot(x + vx * t, z + vz * t) < 44 && (p.cpT = (p.cpT || 0) + ZA) < 3) return .04; } if (d > 74 || d < 1 || (x * sin(y) + z * cos(y)) / d < .35) continue; if (q.b.yuruyor && (cos(q.b.g.rotation.y - y) < -.2)) continue; if ((p.yvT = (p.yvT || 0) + ZA) < 2.4) return .3; return 1; } p.yvT = 0; if (p.cpT) p.cpT = max(0, p.cpT - ZA * .5); return 1; }
  /** two who meet: each goes a step to the side (as a rule the right one) and then back to the own line; nobody walks through anybody. The offset lies on top of the way */
  function kenar(p, dt) {
    const g = p.b.g, a = g.position; let hx = 0, hz = 0; if (p.b.yuruyor && !p.oturdu) { const y = g.rotation.y, ox = sin(y), oz = cos(y), rx = -cos(y), rz = sin(y); let top = 0, en = 0; for (const q of P.values()) { if (q === p || q.oturdu) continue; const b = q.b.g.position, dx = b.x - a.x, dz = b.z - a.z, il = dx * ox + dz * oz, sg = dx * rx + dz * rz; if (il > 165 || il < -34 || abs(sg) > 62) continue; if (q.b.yuruyor && cos(q.b.g.rotation.y - y) > .3) continue; const w = sstep(165, 85, il) * sstep(-34, -8, il); p.kyS = p.kyS || new Map(); let s = p.kyS.get(q); if (s === undefined) { const sg0 = sg + (p.ky ? p.ky[0] * rx + p.ky[1] * rz : 0); s = abs(sg0) < 14 ? 1 : sg0 > 0 ? -1 : 1; p.kyS.set(q, s); } const gerek = q.b.yuruyor ? 29 : 52, u = max(0, gerek - max(0, -s * (sg + (p.ky ? p.ky[0] * rx + p.ky[1] * rz : 0)) * (q.b.yuruyor ? .5 : 1))) * w; if (u > en) { en = u; top = s * u; } } if (p.kyS && !en) p.kyS.clear(); hx = rx * top; hz = rz * top;
      if (top && HR) { for (let i = 0; i < 4; i++) { const x = a.x - (p.ky ? p.ky[0] : 0) + hx, z = a.z - (p.ky ? p.ky[1] : 0) + hz, c = HR.c[HR.i(x) + HR.nx * HR.k(z)]; if (c < 90) break; hx *= .7; hz *= .7; } } }
    const k = p.ky || (p.ky = [0, 0]), e = min(1, dt * 3.4); k[0] += (hx - k[0]) * e; k[1] += (hz - k[1]) * e; if (!hx && !hz && abs(k[0]) + abs(k[1]) < .05) k[0] = k[1] = 0;
  }
  /** step of a person with the offset of kenar */
  function adimla(p, dt) { const a = p.b.g.position; if (p.kyP && a.x === p.kyP[0] && a.z === p.kyP[1]) { a.x -= p.ky[0]; a.z -= p.ky[1]; } else if (p.ky && p.kyP) p.ky = null; p.b.tik(dt); p.ky = p.ky || [0, 0]; if (p.oturdu) p.ky = [0, 0]; if (p.ky[0] || p.ky[1] || p.b.yuruyor) kenar0(p, dt); a.x += p.ky[0]; a.z += p.ky[1]; p.kyP = [a.x, a.z]; }
  const kenar0 = (p, dt) => { const a = p.b.g.position, x = a.x, z = a.z; a.x += p.ky[0]; a.z += p.ky[1]; kenar(p, dt); a.x = x; a.z = z; };
  /** the place is still in use by somebody who is leaving: wait a moment */
  async function bosal(p, h, no) { let n = 0; for (;;) { let v = false; for (const q of P.values()) if (q !== p && q.git && uz2(q.b.g.position, h) < 95 && !(q.b.yuruyor && uz2(q.b.g.position, h) > 60)) v = true; if (!v || n++ > 9) return !p.olu && p.is_ === no; await bekle(p, .35); if (p.olu || p.is_ !== no) return false; } }
  /** out: with money by way of the desk */
  async function cikis(p, o = {}) {
    const no = ++p.is_; p.git = true; p.bakK = null; if (p.no !== undefined) SALON.kisi(p.no, null); if (p.y && p.y.koltuk !== undefined && p.oturdu) { if (p.cape) { p.b.onluk(false); p.cape = false; } await bekle(p, 1.1); if (!taze(p, no)) return; } if (!await kalk(p, no)) return; if (o.puan >= 80) { p.b.poz('sevin', { kisa: 1 }); await bekle(p, 1.3); if (!taze(p, no)) return; }
    if (o.para) { let n = 0; while (kasaDolu && !kasaDolu.olu && kasaDolu !== p && n++ < 14) { await bekle(p, .5); if (!taze(p, no)) return; } kasaDolu = p; const k = SALON.yer('kasa'); await git(p, k.p, 0, k.yon); if (!taze(p, no)) return; p.b.poz('ayakta', { kol: 0 }); SES('cal', 'para', { k: .5 }); SES('konus', p.b.kimlik, 800); await bekle(p, 1.7); if (kasaDolu === p) kasaDolu = null; if (!taze(p, no)) return; }
    if (!await kapiAl(p, no)) return; await git(p, SALON.yer('kapi').p, o.kizgin ? 142 : 0); if (!taze(p, no)) return; const d = SALON.yer('disari').p; await p.b.yuru([d, v3(d.x + (R() < .5 ? -330 : 260), d.z - 30)], p.hiz); if (taze(p, no)) sil(p.k);
  }
  function sil(k) { const p = P.get(k); if (!p) return; p.olu = true; P.delete(k); if (kasaDolu === p) kasaDolu = null; if (p.no !== undefined && SALON.kisi) SALON.kisi(p.no, null); if (p.calisan) SALON.kisi(k, null); for (const t of p.T) t[1](); try { p.b.at(); } catch (e) { console.error(e); } }
  const enCok = () => [6, 11, 13][V.q];
  function yap(k, q) { const b = BEDEN.kisi(q.kimlik, q.calisan ? { kiyafet: 'calisan' } : {}), r = rasgele((q.kimlik.tohum || 1) + 5), p = { k, b, no: q.no, calisan: !!q.calisan, is_: 0, hal: 'yeni', T: [], bosT: 0, hiz: r.a(98, 124) * ((q.kimlik.yas || 30) > 62 ? .78 : 1), bakT: 0, sab: r.a(3, 9) }; b.g.traverse(m => { m.castShadow = false; if (m.isSkinnedMesh) m.frustumCulled = false; }); P.set(k, p); SAHNE.S.add(b.g); if (q.no !== undefined) SALON.kisi(q.no, b.g); else if (q.calisan) SALON.kisi(k, b.g); return p; }
  function uyum(hemen) {
    const M = istenen(); for (const [k, p] of P) { if (M.has(k) || p.git || p.ozel) continue; if (hemen || gizli) { sil(k); continue; } const o = ODE.get(p.no) || {}; ODE.delete(p.no); cikis(p, o); }
    while (CIK.length && !gizli) { const o = CIK.shift(); if (V.t - o.t > 90 || P.size >= enCok()) continue; const k = 'c' + o.no, p = yap(k, { kimlik: o.kim, no: undefined }), y = SALON.yer(o.yer || 'koltuk0'); if (o.yer) { p.b.g.position.copy(on(y, 70)); p.b.g.rotation.y = y.yon; } else { p.y = yerOf(p, { tur: 'koltuk', i: 0 }); p.b.g.position.copy(p.y.p); p.b.g.rotation.y = p.y.yon; p.b.poz('koltuk', { hemen: 1 }); p.oturdu = true; } cikis(p, o); yapT = .3; }
    for (const [k, q] of M) {
      let p = P.get(k); if (p && p.ozel) continue; if (!p) { if (P.size >= enCok() || yapT > 0 && !hemen) continue; yapT = .4; p = yap(k, q); const yeni = !hemen && !q.calisan && q.tur === 'bekle', geri = yeni && sonKalkan === q.no && sonKalkan !== null; if (yeni && (geri || q.sabir > .9)) { if (geri) { const y = SALON.yer('koltuk0'); p.b.g.position.copy(on(y, -64)); p.b.g.rotation.y = y.yon + PI; sonKalkan = null; } else { const d = SALON.yer('disari').p; p.b.g.position.set(d.x + (R() < .5 ? -150 : 150), 0, d.z - 10); p.b.g.rotation.y = 0; p.yeni = true; } p.b.poz('ayakta', { hemen: 1 }); yerlestir(p, q); } else yerlestir(p, q, true); continue; }
      const m = q.m && P.get(q.m), hz = m && m.hal === 'yerinde' && !m.don; if (p.tur !== q.tur || p.i !== q.i || q.tur === 'calis' && !!p.hz !== !!hz || q.tur === 'bos' && p.hal === 'yerinde' && p.bosT <= 0) { yerlestir(p, q); continue; }
      if (p.tur === 'bos' && p.hal === 'yerinde' && p.y) for (const a of P.values()) if (a !== p && a.y && a.tur === 'calis' && !a.y.otur && uz2(a.y.p, p.y.p) < 60) p.bosT = 0;
      if (p.hal !== 'yerinde' || q.tur !== 'bekle') continue; const sbz = q.sabir < .38;
      if (p.y.otur && !q.cay && !sbz) { const K = komsu(p, p.y), im = (K[1] ? 'a' : '') + (K[-1] ? 'b' : ''); p.pozT -= ZA; if (p.pozT < 0 || p.pozK !== im && (p.pozA === 'yasla' || p.pozA === 'anlat')) { if (p.pozT < 0) p.pozN = (p.pozN || 0) + 1; const [a, o] = bekPoz(p, q, p.y, p.pozN || 0); if (a !== p.pozA || o.yan !== p.y.o.yan) { p.y.poz = p.pozA = a; p.y.o = o; p.b.poz(a, Object.assign({ sure: 1 }, o)); } p.pozT = R.a(26, 55); } p.pozK = im; } if (q.cay && !p.cay) { p.cay = true; p.pozA = 'cay'; p.b.poz('cay', p.y.o); SES('cal', 'cay', { k: .5 }); } else if (sbz && !p.sbz) { p.sbz = true; p.pozA = 'bekle'; if (!q.cay) p.b.poz('bekle', Object.assign({ sabirsiz: true }, p.y.o)); }
      if (sbz && (p.sab -= ZA) < 0) { p.sab = R.a(6, 11); const s = SALON.yer('saat'); if (s) bakis(p, s.p, 2.2); }
    }
  }
  // ================================================================ title: the lit shop at work, seen through the window; outside nobody crosses the picture: one looks at the flowers next door, one comes in
  const GEC = []; let gecT = 0;
  /** the first place whose people the camera sees through the glass, not hidden by the desk */
  function gorunenYer() {
    const O = SALON.olcu, c = SAHNE.C.position, z0 = -O.D / 2; for (const ad of ['yikama0', 'koltuk1', 'koltuk3', 'koltuk0', 'koltuk2', 'koltuk4', 'yikama1', 'koltuk5']) { const y = SALON.yer(ad); if (!y) continue; let ok = true; for (const [dx, h] of [[-22, 100], [22, 100], [0, 150]]) { const t = (z0 - c.z) / (y.p.z - c.z), x = lerp(c.x, y.p.x + dx, t), yy = lerp(c.y, h, t); if (x < O.cam[0] + 8 || x > O.cam[1] - 8 || yy < 70 || yy > 232) ok = false; const u = (O.kasa[1] - c.z) / (y.p.z - c.z), xk = lerp(c.x, y.p.x + dx, u), yk = lerp(c.y, h, u); if (u < 1 && abs(xk - O.kasa[0]) < 62 && yk < 112) ok = false; } if (ok) return ad; } return null;
  }
  const gecKisi = (kim, o) => { const b = BEDEN.kisi(kim, Object.assign({ ince: V.q > 0 }, o)), q = { b, olu: 0 }; SAHNE.S.add(b.g); GEC.push(q); b.g.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return q; };
  function vitrin(dt) {
    SALON.disarida = true; const n = SALON.havasi === 'yagmur' ? 2 : [3, 4, 4][V.q], zf = -SALON.olcu.D / 2 - 20; gecT -= dt;
    if (GEC.length < n && gecT < 0) {
      gecT = .35; const i = GEC.length, L = SAHNE.ORNEK, D = var_('ISLETME') && ISLETME.D, yeni = () => var_('KISILER') && KISILER.uret ? KISILER.uret(floor(R() * 1e6)) : L[i % L.length];
      if (i < 2) { const ad = gorunenYer(); if (!ad) { GEC.push({ bos: 1, olu: 0 }); return; } const y = SALON.yer(ad), yk = ad.startsWith('yikama'); if (!i) { const q = gecKisi(yeni()), b = q.b; if (!yk) koltukA(+ad.slice(6), 0); b.g.position.copy(y.p); b.g.rotation.y = y.yon; b.poz(yk ? 'yatik' : 'koltuk', { hemen: 1 }); b.onluk(true, { renk: yk ? 'petrol' : 'bordo' }); } else { const q = gecKisi(D && D.personel && D.personel[0] ? D.personel[0].kimlik : yeni(), { kiyafet: 'calisan' }), b = q.b; b.g.position.copy(yk ? on(y, -58, 48) : on(y, -47)); b.g.rotation.y = yk ? y.yon - PI / 2 : y.yon; b.poz('calis', yk ? { is: 'tara', bas: [0, 104, 44], hemen: 1 } : { is: 'fon', bas: [0, 130, 47], hemen: 1 }); } }
      else { const q = gecKisi(yeni()); (i === 2 ? cicekci : gelen)(q, zf); }
    }
    const G = []; for (const q of GEC) if (q.b) { q.b.tik(dt); if (q.dis) { const g = q.b.g.position; g.y = -12 * sstep(zf + 34, zf + 12, g.z); } G.push(q.b.g); } SALON.ayaklar(G);
  }
  const sor = (q, s) => new Promise(ok => { const t = V.t + s, z = setInterval(() => { if (q.olu || V.t > t || SALON.simdi !== 'vitrin') { clearInterval(z); ok(!q.olu); } }, 60); });
  /** comes along the houses from the far end, looks at the flowers of the neighbour, goes back */
  async function cicekci(q, zf) {
    const W = SALON.olcu.W, x = -(W / 2 + 92), z = zf - 52, b = q.b; q.dis = 1; let ilk = true; while (!q.olu) { b.g.position.set(ilk ? x - 60 : x - 900, -12, z); b.g.rotation.y = PI / 2; b.poz('ayakta', { hemen: 1 }); ilk = false; if (!await b.yuru([v3(x, z)], 104, { son: .5 }) || q.olu) return; b.poz(R() < .5 ? 'telefon' : 'ayakta', { ayakta: 1, kol: 1 }); if (b.bak) b.bak(new THREE.Vector3(x + 20, 95, zf)); if (!await sor(q, R.a(14, 26))) return; if (b.bak) b.bak(null);
      if (R() < .55) { /* or goes on past the shop, looks in, and comes back later */ const z2 = zf - 118, u = W / 2 + 560; if (!await b.yuru([v3(x + 60, z2), v3(-20, z2)], 100) || q.olu) return; if (b.bak && R() < .7) b.bak(new THREE.Vector3(0, 130, zf + 60)); if (!await b.yuru([v3(120, z2), v3(u, z2)], 104) || q.olu) return; if (b.bak) b.bak(null); if (!await sor(q, R.a(8, 18))) return; b.g.rotation.y = -PI / 2; if (!await b.yuru([v3(x - 700, z2 - 8)], 108) || q.olu) return; }
      else if (!await b.yuru([v3(x - 900, z - 20)], 112) || q.olu) return; if (!await sor(q, R.a(4, 12))) return; }
  }
  /** comes from the side of the door, goes in and sits down */
  async function gelen(q, zf) {
    const k = SALON.yer('kapi').p, b = q.b, y = SALON.yer('bekleme1') || SALON.yer('bekleme0'); q.dis = 1; b.g.position.set(k.x + 620, -12, zf - 58); b.g.rotation.y = -PI / 2; if (!await sor(q, R.a(2, 5))) return; if (!await b.yuru([v3(k.x + 30, zf - 58), v3(k.x, zf - 20), v3(k.x, k.z)], 108) || q.olu || !y) return;
    const a = on(y, 34); if (!await b.yuru(yol(b.g.position, a, null), 100, { son: y.yon }) || q.olu) return; q.dis = 0; if (y.ayakta) return void b.poz('telefon', { ayakta: 1 }); b.g.position.copy(y.p); b.g.rotation.y = y.yon; b.poz('dergi', { yuk: 43 });
  }
  function vitrinSil() { if (!GEC.length) return; SALON.disarida = false; for (const q of GEC) { q.olu = 1; q.b && q.b.at(); } GEC.length = 0; }
  // ================================================================ every frame
  let konT = 4, sonKalkan = null, atla = null, bez = 0;
  function sohbet(dt) { // small talk: hairdresser and customer, or two who sit side by side
    if ((konT -= dt) > 0) return; konT = R.a(3.5, 10); const L = [...P.values()].filter(p => p.hal === 'yerinde'), C = []; for (const p of L) { if (p.tur === 'calis') { const m = P.get('m' + ((ISLETME.koltuklar[p.i] || {}).no)); if (m && m.hal === 'yerinde') C.push([p, m], [m, p]); } if (p.tur === 'bekle') for (const q of L) if (q !== p && q.tur === 'bekle' && uz2(p.b.g.position, q.b.g.position) < 85) C.push([p, q]); } if (!C.length) return; const [a, b] = R.sec(C), s = R.a(.9, 2.4); SES('konus', a.b.kimlik, s * 1000); if (a.tur === 'bekle') { bakis(a, b, s + 1); bakis(b, a, s + 1.4); }
  }
  function tik(dt) {
    if (!ACIK || !var_('BEDEN') || !var_('SALON') || !SALON.olcu.W) return; ZA = dt; if (SALON.simdi === 'vitrin') { gizle(); return vitrin(dt); } vitrinSil(); const gor = SAHNE.mod === 'salon' && !SAHNE.T && SALON.simdi === 'salon' && (!var_('UI') || UI.ekran === undefined || UI.ekran === 'salon'), im = [SALON.olcu.W, SALON.olcu.D, SALON.sayi].join();
    if (im !== son) { son = im; HR = null; if (P.size) { for (const k of [...P.keys()]) if (P.get(k).git) sil(k); for (const p of P.values()) { p.y = null; p.slot = undefined; p.bosT = 0; } const M = istenen(); for (const [k, p] of [...P]) { const q = M.get(k); if (q) yerlestir(p, q, true); else sil(k); } } } if (!gor) return gizle();
    if (gizli) { gizli = false; if (odakBen) { odakBen = false; SALON.odak(null); } for (const [k, p] of [...P]) { p.b.g.visible = true; if (p.git || p.ozel) sil(k); } for (const [k, q] of istenen()) { const p = P.get(k); if (p) yerlestir(p, q, true); } }
    yapT -= dt; for (const p of P.values()) if (p.ozelT > 0 && (p.ozelT -= dt) <= 0) { p.ozel = false; p.tur = null; } uyum(false); sohbet(dt); for (const [i, t] of bosDon) { if (t > 0) { bosDon.set(i, t - dt); continue; } don2.set(i, 0); bosDon.delete(i); }
    for (const [i, a] of don2) { const d = a - (DON[i] || 0), s = clamp(d, -2.6 * dt, 2.6 * dt); koltukA(i, (DON[i] || 0) + s); if (abs(d) < .01) don2.delete(i); }
    kapiBak(dt); const G = [], az = V.q === 0; bez ^= 1; let n = 0; for (const p of P.values()) {
      if (p.don) { const d = p.don; d.t = min(1, d.t + dt / d.s); const a = lerp(d.a0, d.a1, sstep(0, 1, d.t)); koltukA(d.i, a); p.b.g.rotation.y = p.y.yon + a; if (d.t >= 1) { p.don = null; d.ok(); } }
      for (const t of p.T.slice()) if ((t[0] -= dt) <= 0) { p.T.splice(p.T.indexOf(t), 1); t[1](); } if (p.bosT > 0 && p.hal === 'yerinde') p.bosT -= dt; if (p.bakT > 0 && (p.bakT -= dt) <= 0 && p.b.bak) p.b.bak(null); if (p.bakK && p.bakT <= 0) { const m = P.get(p.bakK); if (m && p.tur === 'calis' && !p.hz) bakis(p, m, .3); else { p.bakK = null; p.b.bak(null); } }
      if (az && !p.b.yuruyor && !p.don) { if ((n++ & 1) === bez) adimla(p, dt * 2); } else adimla(p, dt * yavas(p)); G.push(p.b.g); } SALON.ayaklar(G); if (V.q) aynaSec();
  }
  /** in the mirrors: only the few who are near the camera */
  const AY = new Map(); function aynaSec() { AY.clear(); const c = SAHNE.C.position; [...P.values()].map(p => [p.b.g.position.distanceTo(c), p.b.g]).sort((a, b) => a[0] - b[0]).slice(0, V.q > 1 ? P.size > 8 ? 4 : 5 : 3).forEach(([, g]) => AY.set(g, 1)); }
  function gizle() { if (gizli) return; gizli = true; for (const p of P.values()) p.b.g.visible = false; SALON.ayaklar([]); }
  if (typeof BUS !== 'undefined') BUS.on('musteri', o => { if (!o) return; if (o.k === 'gitti') { const A = ISLETME.A, ben = !o.personel && A && A.no === o.no && o.puan !== undefined; /* the player's own customer: the message carries no person */ if (ben) o = { no: o.no, puan: o.puan, para: o.para || 1, kim: o.kim || A.m.kimlik }; ODE.set(o.no, { para: o.para, puan: o.puan, kizgin: o.para === undefined }); if (o.para !== undefined && o.kim && !o.personel) { const g = ISLETME.D && ISLETME.D.gecmis[o.kim.id], q = Object.assign({}, o.kim), d = g && g.degis; if (d) for (const a in d) if (d[a] && typeof d[a] === 'object') q[a] = Object.assign({}, q[a], d[a]); CIK.push({ no: o.no, kim: q, para: o.para, puan: o.puan, t: V.t }); } } if (o.k === 'kalkti' && o.koltuk === 0) sonKalkan = o.no; });
  addEventListener('pointerdown', () => { if (atla) atla(); }, true);
  /** the player takes customer no: the person walks to chair 0, the camera follows. Promise after at most o.sn (1.9) s or at a tap; then call ISLETME.al(no) */
  function buyur(no, o = {}) {
    const p = P.get('m' + no); if (!p || gizli || p.git) return Promise.resolve(false); p.ozel = true; const n = ++p.is_, y = SALON.yer('koltuk0'), a = on(y, -64), t0 = V.t; SALON.odak(p.b.g, 2.4); odakBen = true; (async () => { if (p.hal === 'yolda') p.oturdu = false; p.hal = 'yolda'; if (!await kalk(p, n)) return; p.y = { ad: 'k0', p: y.p, yon: y.yon, once: a, onceYon: y.yon + PI, otur: 1, koltuk: 0, poz: 'koltuk', o: {} }; if (!await bosal(p, a, n)) return; don2.set(0, PI); await git(p, a, 178, y.yon + PI); if (!taze(p, n)) return; don2.delete(0); oturt(p, p.y); await bekle(p, .5); await dondur(p, 0, 0, .7); })();
    return new Promise(ok => { let son_ = false; const bit = () => { if (son_) return; son_ = true; if (atla === bit) atla = null; clearInterval(z); if (!p.olu) { koltukA(0, 0); don2.delete(0); if (p.don) p.don = null; } p.ozelT = 5; ok(true); }, z = setInterval(() => { if (V.t - t0 > (o.sn || 1.9) || p.olu || gizli) bit(); }, 40); setTimeout(() => { if (!son_) atla = bit; }, 0); });
  }
  /** first person costs the most: unpack everything behind the loading picture */
  async function isit() { if (!var_('BEDEN')) return; try { await BEDEN.hazir; await BEDEN.isit(); } catch (e) { console.error(e); } ACIK = true; if (var_('SALON') && SALON.aynada) SALON.aynada((c, x) => AY.get(c) !== undefined && abs(c.position.x - x) < 270 && c.position.x * x > 0); }
  /** somebody was tapped: looks up, waves when the hands are free. k = id of the staff or number of the customer → true */
  function selam(k) { const p = P.get(typeof k === 'number' ? 'm' + k : k); if (!p || gizli) return false; bakis(p, SAHNE.C.position.clone(), 2.6); if (p.calisan && p.tur === 'bos' && p.hal === 'yerinde') p.b.poz('selam', { kisa: 1 }); SES('konus', p.b.kimlik, 900); return true; }
  return { tik, isit, P, buyur, selam, yol, GEC, get acik() { return ACIK; }, hepsi() { for (let i = 0; i < 20; i++) { yapT = 0; uyum(true); } }, temizle() { for (const k of [...P.keys()]) sil(k); vitrinSil(); } };
})();
