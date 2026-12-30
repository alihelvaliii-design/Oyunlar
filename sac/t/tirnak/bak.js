// the real page as it is: pictures of views. GOR=el,orta  JS=…  BIT=1 apprentice finishes
module.exports=async({ev,fr,shot,yaz,bek})=>{const e=process.env;await ev('window.TT=SAHNE.T');for(let i=0;i<(+e.BEKLE||6);i++){await fr(1,.05);await bek(700)}
if(e.BIT){yaz(await ev('TT.yardim();for(let i=0;i<30;i++)SAHNE.adim(.05);JSON.stringify(TT.puan())'))}
if(e.JS)yaz(await ev(e.JS));await fr(2,.05);let i=0;for(const g of (e.GOR||'el').split(',')){await ev(`SAHNE.gorus('${g}',true)`);await fr(3,.05);await shot(String.fromCharCode(97+i++)+'_'+g)}};
