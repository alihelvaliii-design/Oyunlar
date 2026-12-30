const al=()=>ev('SAHNE.T.alet+" "+[...document.querySelectorAll(".alg .kay,.alg .kls,.alg")].map(e=>e.className+":"+e.scrollLeft+"/"+(e.scrollWidth-e.clientWidth)).join()');
yaz(await al());await cek([[260,735],[120,735]],{px:10});await bekle(.4);yaz('kaydır',await al());await fr(1);await shot('s1');
await cek([[260,735],[256,735]],{px:2});yaz('4 px titrek dokunuş',await al());
// open other
await dok(341,735);await bekle(.6);await bek(400);await fr(1);await shot('s2');yaz(await metin());
