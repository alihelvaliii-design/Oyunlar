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
