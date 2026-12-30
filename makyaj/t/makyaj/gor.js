// finished looks: KIM=0,2 BAKIS=gelin,gece VIEWS=on,gozSol
module.exports=async({pg,ev,fr,shot,yaz})=>{await pg.addScriptTag({path:__dirname+'/kisi.js'});const K=(process.env.KIM||'0').split(','),B=(process.env.BAKIS||'gelin').split(','),VW=(process.env.VIEWS||'on,gozSol,dudak').split(',');const {execSync}=require('child_process'),P=process.env.PRE||'g',L=[];
for(const k of K)for(const b of B){yaz(k,b,await ev(`JSON.stringify(AC(${k},'makyaj','${b}').ipucu)`));await fr(2);await pg.waitForFunction('KAFA.hazirMi()');await fr(1);if(process.env.ONCE&&b===B[0]){await shot(P+k+'once');L.push(P+k+'once')}
yaz(await ev('BITIR()'));await ev('SAHNE.T.kilavuz=false;SAHNE.M.kafa.egim.x=0');
for(const v of VW){await ev(`SAHNE.gorus('${v.replace('*','')}',true);SAHNE.T.alet='fiks';SAHNE.T.gozAc();SAHNE.T.gozTut=${v.endsWith('*')}`);await fr(8,.05);const n=P+k+b+v.replace('*','K');await shot(n);L.push(n)}}
execSync(`python3 -I ${__dirname}/../grid.py ${__dirname}/../../o/${P}.jpg ${process.env.COL||VW.length+(process.env.ONCE?1:0)} ${process.env.SC||.6} `+L.map(n=>`${__dirname}/../../o/${process.argv[4]}${n}.png`).join(' '))}
