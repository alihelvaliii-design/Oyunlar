await dok(225,105);await bek(400);await bekle(.3);await fr(1);await shot('i1');
await cek([[200,600],[200,250]],{px:15});await bek(500);await fr(1);await shot('i2');
await cek([[300,105],[60,105]],{px:12});await bek(500);const f=async id=>{const m=(await metin()).split('\n').find(x=>x.startsWith(id));if(!m)return 0;const q=m.split('] ').pop().split(',').map(Number);await dok(q[0]+q[2]/2,q[1]+q[3]/2);await bek(400);return m};globalThis.dug=f;
yaz(await f('pz:stil'));await bekle(.3);await fr(1);await shot('i3');yaz(await f('onizle:'));await bekle(1);await bek(500);await fr(1);await shot('i4');yaz(await metin());
