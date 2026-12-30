// opens the saves of t/v3/eskiyaz.js in this version: nothing breaks, no step lost, the work can be finished and paid. IDS
module.exports = async o => {
  const { pg, ev, fr, yaz, bek, shot } = o, fs = require('fs'), A = require('../ui/arac.js')(o), IDS = (process.env.IDS || 'kas,sakal,boya,kesim,yikama,fon,makyaj,cilt,tirnak,topuz,agda,gun,gece').split(',');
  const say = () => ev('JSON.stringify([SAHNE.T.adimlar().map(a=>Math.round(a.oran*100)),SAHNE.T.puan().puan,SAHNE.T.puan().kalem.map(k=>k.ad+":"+k.puan)])');
  for (const ad of IDS) {
    const K = JSON.parse(fs.readFileSync('o/kayit/' + ad + '.json', 'utf8')); await ev('ISLETME.kayit.yaz=()=>true;0'); await pg.evaluate(s => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(s))) localStorage.setItem(k, v); }, K.s);
    await pg.reload({ waitUntil: 'commit' }); await pg.waitForFunction('typeof SAHNE!=="undefined"&&SAHNE.hazir', null, { timeout: 240000 }); await ev('SAHNE.auto(false)'); await fr(2); await A.git('[data-b=devam]');
    if (ad === 'gun' || ad === 'gece') { await A.sure(1); await fr(1); const b = await ev('JSON.stringify([ISLETME.sira.length,ISLETME.koltuklar.map(k=>k.no),ISLETME.D.para,ISLETME.D.gun])'); yaz(ad, K.olc, b, await ev('[UI.ekran,UI.sayfaAdi]')); await shot(ad); if (ad === 'gece') { await A.git('[data-b=gunAc]'); } await A.sure(20); yaz('sürüyor', await ev('[ISLETME.saat(),ISLETME.sira.length,UI.ekran]')); continue; }
    await A.bekle('UI.ekran==="is"', 90); await A.sure(1); await bek(900); const b = await say(), p = JSON.parse(K.olc), q = JSON.parse(b), f = Math.max(...p[0].map((v, i) => Math.abs(v - (q[0][i] || 0))), Math.abs(p[1] - q[1])); yaz(f > 8 ? 'KAYIP' : 'tamam', ad, K.olc, f > 2 ? b : ''); await fr(2); await shot(ad);
    if (process.env.BIT) { const t = await ev('(async()=>{let i=0;for(;i<400&&SAHNE.T.yardim&&!SAHNE.T.yardim(150);i++);return i})()'); await A.sure(.5); const s = await say(); await A.git('.bitti'); if (await ev('UI.sayfaAdi') === 'sor') await A.git('.say .dg:first-child'); await A.sure(2.7); await A.git('[data-b=torenGec]'); await A.sure(4); yaz('bitti', ad, t, s, await ev('[UI.ekran,!!ISLETME.A,ISLETME.D.para]')); }
  }
};
