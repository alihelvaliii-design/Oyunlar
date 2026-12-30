// undo, redo, save and reopen, wrong pulls, cold wax, helper, cost
module.exports=async a=>{const{ev,shot,yaz}=a,o=await require('./ortak.js')(a);await o.adim(30);const oz=()=>ev(`(()=>{const T=SAHNE.T,s=T.sayim();return JSON.stringify({d:s.dudak.kalan,mum:s.dudak.mumlu,bn:!!T.BN,p:T.puan().puan,kz:+(T.mk.L.kizar&&T.mk.L.kizar.r?1:0),al:T.artik()})})()`);
const sur=async y=>{await o.al('agda');await o.adim(3);await o.sur([[y*.2,.468],[y*.9,.465],[y*1.7,.478]],7);await o.sur([[y*.3,.475],[y*1,.472],[y*1.9,.487]],7);await o.al('bant');const p=await o.px(y*1,.471);await o.bas(...p);await o.adim(1);await o.birak();await o.adim(8)};
yaz('cost',await ev('(()=>{const i=SAHNE.R?SAHNE.R.info.render:0;return i&&[i.calls,i.triangles]})()'),await oz());
await o.al('agda');await o.sur([[-.2,.468],[-1,.468]],4);yaz('soguk',await ev('SAHNE.T.mesaj'));
await ev('SAHNE.T.isi=40');await sur(-1);yaz('bant',await oz());const d0=await ev('JSON.stringify(SAHNE.T.durum()).length');await o.cek(4);yaz('cekildi',await oz(),'durum',d0);
await ev('SAHNE.T.geri()');await o.adim(3);yaz('geri1',await oz());await shot('geri');await ev('SAHNE.T.yinele()');await o.adim(3);yaz('yinele',await oz());
yaz('kaydet',await ev(`(()=>{const T=SAHNE.T,M=SAHNE.M,k=M.kimlik,is=T.istek,d=JSON.parse(JSON.stringify(T.durum()));SAHNE.isKapa();SAHNE.isAc(k,'tuy',is,{durum:d});return JSON.stringify(d).length})()`));await o.adim(40);yaz('acildi',await oz());
await ev('SAHNE.T.oto&&SAHNE.T.oto(false);SAHNE.gorus("dudak",true);SAHNE.T.isi=40');await o.adim(5);await sur(1);await o.cek(4,1);yaz('ters',await oz(),await ev('SAHNE.T.say'));
await ev('SAHNE.T.isi=33');await sur(1);yaz('soguk2',await ev('SAHNE.T.mesaj'));await o.cek(4);yaz('soguk cekildi',await oz(),await ev('SAHNE.T.mesaj'));await shot('soguk');
yaz('yardim',await ev(`(()=>{let n=0;while(n<200&&SAHNE.T.yardim(400)!==false)n++;return n})()`));await o.adim(20);yaz(await o.say());await shot('yardim');
await ev(`(()=>{const M=SAHNE.M,k=M.kimlik,i=ISLER.L.tuy.istek(rasgele(3),k,.3);SAHNE.isKapa();SAHNE.isAc(k,'tuy',i,{serbest:true})})()`);await o.adim(40);yaz('serbest',await o.say());await shot('serbest')};
