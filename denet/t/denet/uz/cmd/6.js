// buy: staff 3 (brow, beard, wash), samovar, glasses; preview wall; day 2
const para=()=>ev('ISLETME.D.para');
await L.git('[data-b="pz:personel"]'); const p0=await para(); await L.git('.say [data-b^="al_:personel"] >> nth=2'); await fr(1); await shot('ise'); yaz('işe alındı', p0, await para(), await L.yazi('.tost'), await L.yazi('.say:last-child .ic'));
await L.git('[data-b="pz:kucuk"]'); await L.git('.say [data-b="al_:kucuk:semaver"]'); yaz(await L.yazi('.tost')); await L.git('.say [data-b="al_:kucuk:bardak"]');
await L.git('[data-b="pz:stil"]'); await L.git('.say [data-b="onizle:stil:bitki"]'); await L.sure(.3); await fr(2); await shot('onizle'); yaz(await L.yazi('.onz')); await L.git('[data-b=onKapa]'); await L.git('.say [data-b="onizle:stil:zemin"]'); await L.sure(.3); await fr(2); await shot('onizle2'); await L.git('[data-b=onAl]'); 
await L.git('[data-b="pz:alet"]'); await fr(1); await shot('pz_alet2'); await L.git('.say:last-child [data-b=kapat]'); await fr(1); yaz('RAPOR geri', await ev('UI.sayfaAdi')); await L.git('[data-b=yarin]'); await fr(1); await shot('sabah2'); yaz(await L.yazi('.say')); await L.git('[data-b=gunAc]');
for (let i=0;i<80 && await ev('ISLETME.sira.length')<2;i++) await L.sure(.5); await L.sure(2); await fr(1); await shot('d2salon'); yaz(await L.yazi());
yaz('koltuk', await ev('ISLETME.koltuklar.map(k=>k.personel||"-").join()+" "+ISLETME.saat()'));
