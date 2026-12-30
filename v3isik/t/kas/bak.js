// looks at people: KIM=0,1,2  shows brow close and beard far/near
module.exports=async({pg,ev,fr,shot,yaz})=>{await pg.addScriptTag({path:__dirname+'/../bos_is.js'});const L=(process.env.KIM||'0,1,2').split(',').map(Number);
for(const i of L){await ev(`SAHNE.isAc((typeof KISILER!=='undefined'?KISILER.liste:SAHNE.ORNEK)[${i}],'bos')`);await fr(4);await pg.waitForFunction('KAFA.hazirMi()');await ev('SAHNE.M.kafa.canli=false');
await ev(`SAHNE.K.G=[{id:'k',bak:[2.6,8.8,9.5],yon:[.12,.02,1],uzak:21,fov:24}];SAHNE.gorus('k',true)`);await fr(2);await shot('k'+i);
await ev(`SAHNE.K.G=[{id:'k',bak:[0,5.5,3],yon:[.2,.0,1],uzak:80,fov:20}];SAHNE.gorus('k',true)`);await fr(2);await shot('u'+i);
await ev(`SAHNE.K.G=[{id:'k',bak:[2.5,1.5,7],yon:[.7,-.1,1],uzak:34,fov:24}];SAHNE.gorus('k',true)`);await fr(2);await shot('s'+i);yaz(await ev(`(()=>{const m=SAHNE.M;return [m.kimlik.ad,m.kas.S.n,m.sakal&&m.sakal.S.n,SAHNE.R.info.render.triangles,SAHNE.R.info.render.calls]})()`))}}
