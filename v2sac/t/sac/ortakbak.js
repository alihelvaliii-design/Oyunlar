// joined game: IS=yikama,boya KIM=0 : first view and a view with a tool
module.exports=async({pg,ev,fr,shot,yaz})=>{await fr(2);yaz(await ev(`[typeof KISILER,typeof SALON,typeof BEDEN,typeof UI,typeof ALET].join()`));const K=(process.env.KIM||'0').split(',').map(Number);
for(const is of (process.env.IS||'yikama').split(','))for(const i of K){await ev(`(()=>{const L=KISILER.liste,k=L.filter(k=>ISLER.get('${is}').uygun(k))[${i}];SAHNE.isAc(k,'${is}',null,{tohum:2,zor:.5,yer:'${process.env.YER||'koltuk0'}'})})()`);await pg.waitForFunction('KAFA.hazirMi()');await ev(`for(let j=0;j<30;j++)SAHNE.adim(.04)`);await fr(2);
for(const g of (process.env.AC||'on').split(',')){await ev(`SAHNE.gorus('${g}',true)`);await ev(`for(let j=0;j<5;j++)SAHNE.adim(.04)`);await fr(2);await shot(is+i+g)}
yaz(await ev(`[SAHNE.M.kimlik.ad,SAHNE.M.kimlik.sac.stil,SAHNE.T.istek.baslik,SAHNE.R.info.render.calls,SAHNE.R.info.render.triangles,SAHNE.M.sac.sure]`))}}
