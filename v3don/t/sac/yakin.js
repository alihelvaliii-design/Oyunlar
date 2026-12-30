// close looks, DPR 1 and 2: KIM=0,8 AC=on,sol,arka UZ=62
module.exports=async({pg,ev,fr,shot,yaz})=>{const K=(process.env.KIM||'0').split(',').map(Number);await ev(`document.getElementById('ui').style.visibility='hidden'`);const c=await pg.context().newCDPSession(pg),D=(process.env.DP||'1').split(',').map(Number);
for(const d of D){await c.send('Emulation.setDeviceMetricsOverride',{width:pg.viewportSize().width,height:pg.viewportSize().height,deviceScaleFactor:d,mobile:false});await ev(`window.dispatchEvent(new Event('resize'))`);await fr(3);
for(const i of K){await ev(`SAHNE.isAc(KISILER.liste[${i}],'kesim',null,{tohum:2,zor:.3,yer:'koltuk0'})`);await pg.waitForFunction('KAFA.hazirMi()');await ev(`for(let j=0;j<20;j++)SAHNE.adim(.04);SAHNE.T.kil&&(SAHNE.T.isaretle=()=>0)`);
for(const g of (process.env.AC||'on').split(',')){await ev(`SAHNE.gorus('${g}',true);V.kes={ust:0,alt:0,sol:0,sag:0};BUS.emit('boyut');for(let j=0;j<6;j++)SAHNE.adim(.04);SAHNE.C.zoom=${process.env.ZM||2.2};SAHNE.C.updateProjectionMatrix();SAHNE.R.render(SAHNE.S,SAHNE.C)`);await shot('z'+d+i+g)}}
yaz(await ev(`[devicePixelRatio,SAHNE.R.getPixelRatio(),SAHNE.C.zoom]`))}}
