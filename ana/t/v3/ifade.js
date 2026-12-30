// which expressions stand on the face in a real job, over time; pictures of the face from near
module.exports=async({pg,ev,fr,shot,yaz})=>{for(const pk of (process.env.KIM||'5:kas').split(',')){const [p,is]=pk.split(':');await ev(`(()=>{SAHNE.isAc(KISILER.liste[${p}],'${is}',null,{tohum:2});window.H=SAHNE.M.kafa})();0`);await pg.waitForFunction('KAFA.hazirMi()',null,{timeout:60000});
const w=()=>ev(`JSON.stringify([H.duygu&&H.duygu(),Object.entries(H.W||{}).filter(q=>Math.abs(q[1])>.01).map(q=>q[0]+':'+q[1].toFixed(2)).join(' ')])`);
if(process.env.DON)await ev('H.canli=false;0');for(const n of [40,60,100,150]){await ev(`for(let i=0;i<${n};i++)SAHNE.adim(.04);0`);yaz(p,is,n,await w());if(n!==60)await shot(p+is+n)}}};
