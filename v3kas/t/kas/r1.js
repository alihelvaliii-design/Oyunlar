// round 2 first look: real UI, wide start pictures. IS decided by URL
module.exports=async c=>{const {pg,ev,fr,shot,yaz}=c;await ev('SAHNE.M.kafa.canli=false');await fr(12);yaz(await ev('[SAHNE.M.kimlik.ad,JSON.stringify(SAHNE.T.istek)]'));await shot('0');
await pg.mouse.move(c.w*.56,c.h*.5);for(let k=0;k<3;k++)await ev('for(let i=0;i<6;i++)SAHNE.adim(.03)');await shot('1')}
