// every fixed person at the brow bench (untouched) with hidden UI: age and face check. then close-ups
module.exports=async o=>{const {pg,ev,fr,shot,yaz,bas,bek}=o,A=require('../ui/arac.js')(o);
await ev('localStorage.clear();ISLETME.yeni();ISLETME.D.ilk.ders=1;ISLETME.D.ilk.ders_kas=1;ISLETME.D.ilk.basladi=1;UI.menu()');
for(const id of (process.env.IDS).split(',')){const t0=Date.now();await ev(`(()=>{const k=KISILER.bul('${id}'),r=rasgele(5),i=ISLER.get('${process.env.IS||'kas'}').istek(r,k,.3);SAHNE.isAc(k,'${process.env.IS||'kas'}',i,{tohum:3,zor:.3})})()`);await A.sure(1.5);await bek(700);
for(const s of (process.env.VW||'0').split(',')){if(s!=='0'){await ev(`SAHNE.gorus&&0`)}await fr(3,.05);await pg.screenshot({path:__dirname+'/../../o/art_p_'+(process.env.IS||'kas')+'_'+id+'.jpg',type:'jpeg',quality:85,timeout:120000})}yaz(id,Date.now()-t0)}
};
