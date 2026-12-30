// baseline look: ORNEK people or KISILER by KIM=0,1,2 ; VIEWS
module.exports=async({pg,ev,fr,shot,yaz})=>{await pg.addScriptTag({path:__dirname+'/../bos_is.js'});const L=(process.env.KIM||'0,1,2').split(',').map(Number),G=(process.env.G||'on,yan,yakin').split(',');
yaz(await ev(`(()=>{const T=KAFA.duzey(2);return [T.nq,T.pay,T.n,T.nr,KAFA.duzey(1).nq]})()`));
for(const i of L){await ev(`SAHNE.isAc((typeof KISILER!=='undefined'?KISILER.liste:SAHNE.ORNEK)[${i}],'bos')`);await fr(6);await pg.waitForFunction('KAFA.hazirMi()');for(const g of G){await ev(`SAHNE.gorus('${g}',true)`);await fr(1);await shot(i+g)}}
yaz(await ev(`SAHNE.R.info.render`))}
