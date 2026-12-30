// KIM=0,1,2 AC=on,yan,arka : looks
module.exports=async({pg,ev,fr,shot,yaz})=>{await pg.addScriptTag({path:__dirname+'/../bos_is.js'});await pg.addScriptTag({path:__dirname+'/kisi.js'});const L=(process.env.KIM||'0,1,2').split(',').map(Number),AC=(process.env.AC||'on,yan,arka').split(','),uz=+process.env.UZ||100,by=process.env.BY||2;
const Y={on:[0,.02,1],yan:[1,.05,.25],arka:[-.35,.1,-1],cap:[.65,.12,1],ust:[.2,1,.7]};
for(const i of L){await ev(`SAHNE.isAc(SK_[${i}],'bos');PEL()`);await ev(`SAHNE.K.G=[${AC.map(a=>`{id:'${a}',bak:[0,${by},0],yon:${JSON.stringify(Y[a])},uzak:${uz}}`)}]`);await fr(1);await pg.waitForFunction('KAFA.hazirMi()');for(const a of AC){await ev(`SAHNE.gorus('${a}',true)`);await fr(3);await shot(i+a)}
yaz(await ev(`[SK_[${i}].ad,SAHNE.M.sac&&SAHNE.M.sac.sure,SAHNE.M.sac&&[SAHNE.M.sac.N,SAHNE.M.sac.NI,SAHNE.M.sac.sr],SAHNE.R.info.render.calls,SAHNE.R.info.render.triangles]`))}}
