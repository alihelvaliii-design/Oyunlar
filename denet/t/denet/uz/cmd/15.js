yaz(await ev('[UI.ekran,UI.sayfaAdi,ISLETME.D.gun,ISLETME.D.para,ISLETME.D.itibar]')); await fr(1); await shot('g12rapor'); yaz(await L.yazi('.say'));
if (await ev('UI.sayfaAdi')==='rapor') { await L.git('[data-b=yarin]'); yaz(await L.yazi('.say')); }
await L.git('.say [data-b=gunAc]'); await L.git('.ub [data-b=salonMenu]'); await L.git('.gorl [data-b=menuye]'); await fr(1); 
await L.git('[data-b=serbest]'); await fr(1); await shot('serbest'); yaz(await L.yazi('.say'));
await L.git('[data-b="sbIs:sakal"]'); yaz('sakal seçildi', await L.yazi('.tost')); await L.git('[data-b=tasarla]'); await bek(300); await L.adim(6); await fr(2); await shot('tasarim'); yaz(await L.yazi('.dz'));
await L.git('[data-b=dzZar]'); await L.sure(.5); await fr(1); await shot('zar'); yaz(await ev('document.querySelector(".dzAd").value'));
for (const g of ['goz','sac','kas','ten','sakal']) { if (!await L.var_(`[data-b="dzG:${g}"]`)) { yaz('yok', g); continue; } await L.git(`[data-b="dzG:${g}"]`); yaz(g, await L.yazi('.dz .ic')); } await L.git('[data-b="dzG:sac"]'); await fr(1); await shot('dzsac');
await pg.fill('.dzAd', 'işıl ışık'); await L.git('[data-b=dzKaydet]'); yaz(await L.yazi('.tost'));
await L.git('[data-b=dzCalis]'); await fr(1); await shot('benim'); yaz(await L.yazi('.say'));
