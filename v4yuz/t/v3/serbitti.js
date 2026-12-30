// free work: Bitti, then what is on the screen after 1, 3, 6 s
module.exports=async o=>{const {pg,ev,fr,shot,yaz}=o,A=require('../ui/arac.js')(o);const oku=()=>ev(`JSON.stringify([UI.ekran,UI.sayfaAdi,[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.innerText.trim().replace(/\\n/g,' ')).slice(0,12)])`);
await fr(20);yaz('is',await oku());await ev("SAHNE.auto&&SAHNE.auto(false);0");await ev("SAHNE.T.alet='jilet';0").catch(()=>0);await A.git('.bitti');yaz('bitti',await oku());if(await ev('UI.sayfaAdi')==='sor'){await A.git('.say .dg:first-child');yaz('evet',await oku())}
for(const s of [1,2,3,4]){await A.sure(s);await fr(2);yaz(s,await oku());await shot('s'+s)}};
