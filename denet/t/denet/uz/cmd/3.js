await ev('ISLETME.yeni();ISLETME.D.tohum=4242;UI.menu()'); await L.git('[data-b=yeni]'); await L.bekle('ISLETME.sira.length'); await L.sure(1);
if (await L.is('d1')) yaz('ok', L.t()); S.i=0;
for (let i = 0; i < 14 && await ev('ISLETME.D.acik'); i++) { await L.bekle('ISLETME.sira.length||UI.sayfaAdi||!ISLETME.D.acik', 200); await L.sure(.4); const s = await ev('UI.sayfaAdi'); if (s) { await fr(1); await shot('d1say_' + s + i); yaz(s, await L.yazi('.say')); if (s === 'rapor') break; await L.git('.say .dg.pr'); continue; } if (!await ev('ISLETME.sira.length')) continue; await L.is(); yaz('TOST', await L.yazi('.tost')); }
await L.bekle('UI.sayfaAdi==="rapor"', 60); await fr(1); await shot('d1rapor'); yaz(await L.yazi('.say'), L.t());
