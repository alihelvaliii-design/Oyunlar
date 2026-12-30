// the file on the nail in the middle of a stroke, then save and go on; REAL input
module.exports=async({ev,fr,shot,yaz,bek,pg})=>{await pg.waitForFunction('typeof SAHNE!=="undefined"&&SAHNE.hazir&&SAHNE.T',null,{timeout:240000});await ev('SAHNE.auto(false)');
yaz(await ev(`(()=>{const k=SAHNE.M.kimlik,m=ISLER.get('tirnak');let q;for(let s=1;s<4000;s++){q=m.istek(rasgele(s),k,.7);if(q.hedef.tur==='klasik')break}window.QQ=q;window.TT=SAHNE.isAc(SAHNE.M,'tirnak',q,{tohum:3,zor:.4,kolay:.6});return 'ok'})()`));
for(let t=0;t<8;t++){await ev('for(let i=0;i<5;i++)SAHNE.adim(.05)');await bek(300)}
for(const g of (process.env.G||'el,dort').split(',')){await ev(`SAHNE.gorus('${g}',true)`);await fr(2,.05);await shot('a'+g)}
await ev(`TT.alet='torpu';SAHNE.gorus('orta',true)`);await fr(2,.05);
const p=await ev(`(()=>{const _=TT._,H=_.HE()[2],v=_.dunya(2,.3,H[Math.round(H.length*.65)]+.05).project(SAHNE.C);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})()`);yaz('yer',JSON.stringify(p));
await pg.mouse.move(p[0]-30,p[1]);await fr(2,.05);await pg.mouse.down();for(let i=0;i<6;i++){await pg.mouse.move(p[0]-30+i*8,p[1]+(i%2?6:0));await fr(1,.05)}await shot('btorpu');await pg.mouse.up();
yaz('kayit',await ev(`(()=>{TT.yardim();const d=JSON.stringify(TT.durum()),a=TT.puan().puan;const k=SAHNE.M.kimlik,q=TT.istek||window.QQ;window.TT=SAHNE.isAc(SAHNE.M,'tirnak',window.QQ,{tohum:3,zor:.4,kolay:.6,durum:JSON.parse(d)});return d.length+' '+a+' -> '+TT.puan().puan})()`));};
