// looks: node t/oyna.js W H prefix t/tuy/bak.js  G=on,dudak views
module.exports=async({ev,fr,shot,yaz})=>{const G=(process.env.G||'on').split(',');if(process.env.NOUI)await ev('document.querySelector("#ui")&&(document.querySelector("#ui").style.opacity=0)');
await ev('SAHNE.T.kilavuz='+(process.env.KIL||'false')+';for(let i=0;i<30;i++)SAHNE.adim(.033)');yaz(await ev('({n:SAHNE.T.TL.length,p:SAHNE.T.puan(),a:SAHNE.T.adimlar().map(q=>q.ad+" "+q.oran.toFixed(2))})'));
for(const g of G){await ev(`SAHNE.gorus('${g}',true);for(let i=0;i<6;i++)SAHNE.adim(.033)`);await fr(1);await shot(g)}};
