// half-done work survives closing the page, for all ten jobs. IDS=kesim,fon YARD=seconds of help
module.exports = async o => {
  const { pg, ev, fr, yaz, bek } = o, A = require('./arac.js')(o), IDS = (process.env.IDS || 'kas,kesim,sakal,yikama,fon,makyaj,tirnak,boya,cilt,topuz').split(','), Y = (process.env.YARD || '40,200').split(',');
  const say = () => ev('JSON.stringify([SAHNE.T.adimlar().map(a=>Math.round(a.oran*100)),SAHNE.T.puan().puan,SAHNE.T.puan().kalem.map(k=>k.ad+":"+k.puan)])');
  for (const id of IDS) for (const y of Y) {
    await ev(`(()=>{localStorage.clear();ISLETME.yeni();const D=ISLETME.D;D.sev=12;D.ilk.basladi=1;D.ayar.ders=false;})()`); await ev('UI.menu()'); await A.git('[data-b=yeni]').catch(() => 0); await ev('ISLETME.D.sev=12;0'); if (await ev('UI.sayfaAdi') === 'sor') await A.git('.say .dg:first-child'); await A.bekle('ISLETME.sira.length', 200);
    await ev(`(()=>{const q=ISLETME.sira[0],r=rasgele(7),L=KISILER.liste,w=ISLER.get('${id}');q.kimlik=JSON.parse(JSON.stringify(L.find((k,i)=>i>=${id === 'sakal' ? 20 : 0}&&(!w.uygun||w.uygun(k)))));q.isler=[{id:'${id}',istek:Object.assign({},w.istek(r,q.kimlik,.3),{ucret:300,sure:60}),puan:null}];ISLETME.al(q.no);ISLETME.isAc()})()`);
    await ev('for(let i=0;i<12;i++)SAHNE.adim(.05);0'); await bek(600); await ev(`(()=>{let n=${y};while(n-->0&&SAHNE.T.yardim){const w=SAHNE.T.yardim(1);if('${id}'==='tuy')SAHNE.T.tik(.03);else if(w)break}for(let i=0;i<20;i++)SAHNE.adim(.05)})()`); const a = await say();
    await ev('dispatchEvent(new Event("pagehide"));0'); const kb = await ev('Math.round((localStorage.length?Object.values(localStorage).join("").length:0)/1024)'); await pg.reload({ waitUntil: 'commit' }); await pg.waitForFunction('typeof SAHNE!=="undefined"&&SAHNE.hazir', null, { timeout: 240000 }); await ev('SAHNE.auto(false)'); await fr(2); await A.git('[data-b=devam]'); await A.bekle('UI.ekran==="is"', 90); await A.sure(1); await bek(900); const b = await say();
    const p = JSON.parse(a), q = JSON.parse(b), f = Math.max(...p[0].map((v, i) => Math.abs(v - q[0][i])), Math.abs(p[1] - q[1])); yaz(f > 8 ? 'KAYIP' : 'tamam', id, y, kb + ' KB', a, f > 2 ? b : '');
  }
};
