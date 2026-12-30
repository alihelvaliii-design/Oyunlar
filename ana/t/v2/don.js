// looks: opening picture, tray, views round the head, loupe
module.exports=async({pg,ev,fr,shot,yaz})=>{await fr(30);yaz(await ev('Object.assign({},V.kes)'),await ev('[...document.querySelectorAll(".alg .at")].map(e=>e.innerText.trim().replace(/\\s+/g," ")).join(" | ")'));await shot('a');
for(const [n,a,e] of (process.env.ACI?JSON.parse(process.env.ACI):[['p',-.8,0],['q',-1.6,0],['r',1.95,0],['alt',.4,-.8],['ust',.3,.8]])){await ev(`SAHNE.bakis.koy(${a});SAHNE.K.e2=${e};for(let i=0;i<60;i++)SAHNE.adim(.033)`);await fr(1);await shot(n)}
yaz(await ev('[SAHNE.K.a,SAHNE.K.e,SAHNE.K.hs,SAHNE.M.kafa.g.rotation.y]'))};
