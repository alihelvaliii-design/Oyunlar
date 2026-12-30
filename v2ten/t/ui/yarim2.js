// the automatic player leaves a hair job half way (DUR rounds), the page is closed and opened, the same person is there. IS KIM DUR
module.exports = async o => {
  const { pg, ev, fr, shot, yaz, bek } = o, A = require('./arac.js')(o), say = () => ev('JSON.stringify([SAHNE.T.adimlar().map(a=>Math.round(a.oran*100)),SAHNE.T.puan().puan,SAHNE.T.puan().kalem.map(k=>k.ad+":"+k.puan)])');
  await ev('localStorage.clear();ISLETME.yeni();UI.menu()'); await A.git('[data-b=yeni]'); await ev('ISLETME.D.sev=12;ISLETME.D.ilk.basladi=1;0'); await A.bekle('ISLETME.sira.length', 200);
  await ev(`window.AC_=(k,is,i)=>{const q=ISLETME.sira[0];q.kimlik=JSON.parse(JSON.stringify(k));q.isler=[{id:is,istek:Object.assign({},i||ISLER.get(is).istek(rasgele(7),q.kimlik,.3),{ucret:300,sure:600}),puan:null}];ISLETME.al(q.no);ISLETME.isAc()};0`);
  await require('../sac/bot.js')(o); await ev(`SAHNE.gorus('${process.env.SG||'on'}',true);for(let i=0;i<40;i++)SAHNE.adim(.05);0`); await fr(2); const a = await say(); await shot('once');
  await ev('dispatchEvent(new Event("pagehide"));0'); await pg.reload({ waitUntil: 'commit' }); await pg.waitForFunction('typeof SAHNE!=="undefined"&&SAHNE.hazir', null, { timeout: 240000 }); await ev('SAHNE.auto(false)'); await fr(2); await A.git('[data-b=devam]'); await A.bekle('UI.ekran==="is"', 90); await A.sure(1); await bek(900); await ev(`SAHNE.gorus('${process.env.SG||'on'}',true);for(let i=0;i<40;i++)SAHNE.adim(.05);0`); await fr(2); const b = await say(); await shot('sonra');
  const p = JSON.parse(a), q = JSON.parse(b), f = Math.max(...p[0].map((v, i) => Math.abs(v - q[0][i])), Math.abs(p[1] - q[1])); yaz(f > 6 ? 'KAYIP' : 'tamam', process.env.IS, a, b);
  // and it can be finished
  await ev('SAHNE.T.yardim();for(let i=0;i<20;i++)SAHNE.adim(.05);0'); yaz('bitti', await say());
};
