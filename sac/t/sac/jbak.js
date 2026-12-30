// looks in the joined game without UI: KIM=0,3 AC=on,yan,arka UZ=62 BY=5
module.exports=async({pg,ev,fr,shot,yaz})=>{const K=(process.env.KIM||'0').split(',').map(Number),is=process.env.IS||'kesim';await ev(`document.getElementById('ui')&&(document.getElementById('ui').style.visibility='hidden')`);
for(const i of K){await ev(`SAHNE.isAc(KISILER.liste[${i}],'${is}',null,{tohum:2,zor:.3,yer:'koltuk0'})`);await pg.waitForFunction('KAFA.hazirMi()');await ev(`for(let j=0;j<20;j++)SAHNE.adim(.04);V.kes={ust:0,alt:0,sol:0,sag:0};SAHNE.T.kil&&(SAHNE.T.isaretle=()=>0)`);
for(const g of (process.env.AC||'on').split(',')){await ev(`SAHNE.gorus('${g}',true);V.kes={ust:0,alt:0,sol:0,sag:0};BUS.emit('boyut');for(let j=0;j<6;j++)SAHNE.adim(.04)`);await fr(2);await shot(is+i+g)}}
yaz(await ev(`[SAHNE.C.position.toArray().map(Math.round),SAHNE.R.info.render.triangles,SAHNE.C.fov]`))}
