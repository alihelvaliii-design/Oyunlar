// looks of round 2: KIM=burcu,hatice AC=on,yan,arka,cap,ust UZ=80 BY=2 [GERI=1] ; pictures without bars
module.exports=async({pg,ev,fr,shot,yaz})=>{await pg.addScriptTag({path:__dirname+'/../bos_is.js'});await ev(`document.getElementById('ui')&&(document.getElementById('ui').style.visibility='hidden')`);
const Y={on:[0,.03,1],sol:[1,.05,.1],arka:[-.1,.1,-1],cap:[.62,.08,1],cap2:[-.62,.1,1],ust:[.15,.9,.75],sag:[-1,.05,.1]};
for(const i of (process.env.KIM||'burcu').split(',')){await ev(`(()=>{const k=KISILER.bul('${i}');const s=${process.env.SAC||'null'};const q=s?Object.assign({},k,{sac:Object.assign({},k.sac,s)}):k;SAHNE.isAc(q,'bos',null,{yer:'koltuk0'});if(${process.env.GERI||0})SAHNE.M.sac.geriTopla(true);${process.env.EK||''}})()`);await pg.waitForFunction('KAFA.hazirMi()');
await ev(`SAHNE.K.G=[${(process.env.AC||'on').split(',').map(a=>`{id:'${a}',bak:[0,${process.env.BY||3},0],yon:${JSON.stringify(Y[a])},uzak:${process.env.UZ||85},fov:24,oran:.8}`)}];for(let j=0;j<8;j++)SAHNE.adim(.04)`);
for(const a of (process.env.AC||'on').split(',')){await ev(`SAHNE.gorus('${a}',true);V.kes={ust:0,alt:0,sol:0,sag:0};for(let j=0;j<4;j++)SAHNE.adim(.04)`);await fr(1);await shot(i+a)}
yaz(await ev(`['${i}',SAHNE.M.sac.sure,[SAHNE.M.sac.N,SAHNE.M.sac.NI,SAHNE.M.sac.sr],SAHNE.R.info.render.calls,SAHNE.R.info.render.triangles]`))}}
