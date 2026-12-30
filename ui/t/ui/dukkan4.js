// the shop page with the new rules: ladder, contest, branches, old tools, hiring, decision card, evening report
module.exports = async o => { const { pg, ev, fr, shot, yaz, bek, bas } = o, A = require('./arac.js')(o); try {
  yaz('api', await ev(`['subeler','yaris','antikalar','cirakKalan','kira'].map(k=>typeof ISLETME[k])`));
  await ev(`localStorage.clear();ISLETME.yeni();Object.assign(ISLETME.D,{para:300000,sev:10,koltuk:3,gun:14,itibar:4.4,borc:1200});ISLETME.D.ilk.basladi=1;ISLETME.adaylar().slice(0,1).forEach(p=>ISLETME.D.personel.push(p));ISLETME.D.ayar.oto=false;SALON.guncelle(ISLETME.D);UI.salon()`);
  if (await ev('UI.sayfaAdi') === 'sabah') { await fr(1); await A.kontrol('sabah'); await shot('sabah'); await A.git('[data-b=gunAc]'); } await A.sure(1);
  await A.git('.ub [data-b=salonMenu]'); await A.git('[data-b=dukkanim]'); for (const g of ['yol', 'yaris', 'sube', 'antika']) { await bas(`[data-b="dk:${g}"]`); if (g === 'sube' && await ev('typeof ISLETME.subeAc') === 'function') { await bas('[data-b="sbAc:carsi"]'); await bek(300); await bas('.dg:has-text("Aç"):not([data-b])'); await bek(300); await bas('[data-b="sbFiyat:carsi|2"]'); yaz('sube', await ev('ISLETME.D.sube.map(s=>[s.id,s.fiyat])')); } await fr(1); await A.kontrol('dk_' + g); await shot('dk_' + g); }
  await A.git('.say [data-b=kapat]'); await A.git('.ub [data-b=pazar]'); await A.git('[data-b="pz:personel"]'); await fr(1); await A.kontrol('ekip'); await shot('ekip'); await A.git('.say [data-b=kapat]');
  await A.sure(3); await bek(400); await fr(1); yaz('karar', await ev(`[ISLETME.D.karar&&ISLETME.D.karar.length,(document.querySelector('.sor,.dlg')||{}).textContent]`)); await A.kontrol('karar'); await shot('karar');
} finally { A.ozet(); } };
