// clicks by what is visible
module.exports = o => { const { pg, ev, fr, shot, yaz, bas, bek } = o, t0 = Date.now(); const L = {
  adim: (n, dt = .05) => pg.evaluate(([n, dt]) => { for (let i = 0; i < n; i++) SAHNE.adim(dt); }, [n, dt]),
  sure: async s => { for (let i = 0; i < s * 20; i += 40) { await L.adim(Math.min(40, s * 20 - i)); await bek(5); } },
  bekle: async (js, n = 60, k = 3) => { for (let i = 0; i < n; i++) { if (await ev(js)) return true; await L.adim(k, .1); await bek(15); } yaz('BEKLENDI', js); return false; },
  var_: s => pg.locator(s).locator('visible=true').count(),
  git: async (s, n = 4) => { const r = await bas(s); await bek(120); await L.adim(n); for (let i = 0; i < 100 && await ev('!!UI.mesgul||!!document.querySelector(".bekli")'); i++) await bek(100); return r; },
  yazi: async (s = '#ui') => (await ev(`[...document.querySelectorAll(${JSON.stringify(s)})].map(e=>e.innerText).join(' || ')`)).replace(/\s*\n\s*/g, ' / '),
  t: () => Math.round((Date.now() - t0) / 1000),
  /** seat a customer from the open card */
  al: async () => { await bas('.mk:not(.dar) [data-b^="al:"]'); const r = await L.bekle('UI.ekran==="is"&&!document.querySelector(".bekli")', 120); await L.sure(1); await bek(300); return r; },
  /** job menu, the apprentice button, result */
  cirak: async () => { await L.git('.hz [data-b=isMenu]'); await L.git('[data-b=cirakYap]'); await L.sure(.4); await L.git('.bitti'); if (await L.var_('.say[data-s=sor]')) { yaz('SOR', await L.yazi('.say')); await L.git('.say [data-b="sorB:0"]'); } await L.bekle('UI.ekran==="sonuc"', 60); },
  sonuc: async () => { await L.sure(3); if (await L.var_('[data-b=torenGec]')) await L.git('[data-b=torenGec]'); await L.sure(3.5); },
  /** one customer from the open card to the end */
  is: async (ad) => { yaz('KART', await L.yazi('.mk:not(.dar)')); if (!await L.al()) return false; for (let i = 0; i < 3; i++) { if (await L.var_('[data-b=dersGec]')) await L.git('[data-b=dersGec]'); yaz('DILEK', (await L.yazi('.dilek')).slice(0, 260)); if (ad && !i) await shot(ad + '_is'); await L.cirak(); await L.sonuc(); if (ad && !i) await shot(ad + '_sn'); yaz('SONUC', L.t(), await L.yazi('.snk')); await L.git('[data-b=snDevam]'); await L.sure(.6); if (await ev('UI.ekran') !== 'is') break; } return true; },
  }; return L; };
const eski = module.exports; module.exports = o => { const L = eski(o), { pg, ev, fr, shot, yaz, bas, bek } = o;
  /** buy what is affordable by clicks, in an order of a normal player */
  L.alis = async () => { const al = []; await L.git('.say [data-b=pazar]'); for (let t = 0; t < 14; t++) { const u = await ev(`(()=>{const D=ISLETME.D,pu={personel:6,koltuk:7,kucuk:4,renk:3,alet:3,stil:2.5};return (ISLETME.raf().filter(u=>u.alinir&&u.fiyat<D.para-2500&&(u.grup!=='personel'||u.kisi.uzman.filter(z=>ISLETME.IS[z].sev<=D.sev).length>1)).sort((a,b)=>(pu[b.grup]+(b.id==='stil:buyukluk'?4:0))-(pu[a.grup]+(a.id==='stil:buyukluk'?4:0)))[0]||{}).id})()`); if (!u) break; const g = u === 'koltuk' || u === 'stil:buyukluk' ? 'koltuk' : u.split(':')[0]; await L.git(`[data-b="pz:${g}"]`); if (!await bas(`.say [data-b="al_:${u}"]`)) break; await bek(60); await L.adim(2); al.push((await L.yazi('.tost')).split(' / ').pop()); } yaz('ALIŞ', al.join(' | '), await ev('ISLETME.D.para')); await L.git('.say:last-child [data-b=kapat]'); };
  /** one day: n own works by clicks (the apprentice), the rest by the staff or left alone */
  L.gun = async (n, res) => { const g = await ev('ISLETME.D.gun'); if (!await ev('ISLETME.D.acik')) { if (res) { await fr(1); await shot('g' + g + 'sabah'); } yaz('=== SABAH', await L.yazi('.say')); await L.git('[data-b=gunAc]'); } let k = 0, son = '';
    for (let i = 0; i < 260 && await ev('ISLETME.D.acik'); i++) { const s = await ev('UI.sayfaAdi'); if (s) { yaz('SAYFA', s, await L.yazi('.say')); if (s === 'rapor') break; if (res) { await fr(1); await shot('g' + g + s); } await L.git('.say .dg.pr'); continue; } const t = await L.yazi('.tost'); if (t && t !== son) yaz('  tost', son = t); const w = await ev('ISLETME.sira.length'); if (w && k < n && await L.var_('.mk:not(.dar) [data-b^="al:"]')) { const uy = await ev(`(q=>q&&q.isler.every(z=>/kas|sakal|makyaj|cilt|tirnak/.test(z.id)))(ISLETME.sira[0])`); if (uy) { await L.is(res && k < 1 ? 'g' + g : ''); k++; continue; } } if (w) { const c = await L.yazi('.mk:not(.dar)'); if (c !== L.sonK) yaz('  bekleyen', L.sonK = c); } await L.sure(1.2); }
    await L.bekle('UI.sayfaAdi==="rapor"', 40); if (res) { await fr(1); await shot('g' + g + 'rapor'); } yaz('RAPOR', L.t() + 's', await L.yazi('.say')); };
  return L; };
