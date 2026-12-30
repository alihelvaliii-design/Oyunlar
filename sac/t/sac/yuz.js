// faces in the face benches: YL=kas:5,cilt:9 (index in KISILER.liste) A=front,3/4,side UI=1 keeps the bars. UZ= distance
module.exports=async({pg,ev,fr,shot,yaz})=>{const E=process.env;if(!E.UI)await ev(`document.getElementById('ui').style.visibility='hidden'`);
for(const j of E.YL.split(',')){const [is,k]=j.split(':');await ev(`SAHNE.isAc(KISILER.liste[${k}],'${is}',null,{tohum:2,zor:.3,yer:'koltuk0'})`);await pg.waitForFunction('KAFA.hazirMi()');await ev(`for(let j=0;j<30;j++)SAHNE.adim(.033)`);
yaz(await ev(`(()=>{const m=SAHNE.M,s=m.kimlik.sac;return [m.kimlik.ad,m.kimlik.yas,JSON.stringify(s).slice(0,200),'boyMax '+Math.max(...m.sac.boyL).toFixed(1)].join(' ')})()`));
if(E.A)for(const a of E.A.split(',')){await ev(`(()=>{const Y={on:[0,.03,1],yan:[.75,.08,.7],kul:[1,.02,.05],arka:[.3,.1,-1],ust:[.1,.8,.9]};SAHNE.K.G=[{id:'z',bak:[0,${E.BY||9},1],yon:Y['${a}'],uzak:${E.UZ||70},fov:24,oran:.8}];SAHNE.gorus('z',true);${E.UI?'':'V.kes={ust:0,alt:0,sol:0,sag:0};'}for(let j=0;j<3;j++)SAHNE.adim(.03)})()`);await fr(1);await shot(is+k+a)}
else{await fr(1);await shot(is+k)}
yaz(await ev(`[SAHNE.R.info.render.calls,SAHNE.R.info.render.triangles].join()`))}}
