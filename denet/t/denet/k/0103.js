await dok(100,425);await bekle(3);await fr(1);await shot('R5');yaz(await metin());
const l=(await metin()).split('\n').find(x=>x.startsWith('pazar'));if(l){const q=l.split('] ').pop().split(',').map(Number);await dok(q[0]+20,q[1]+20);await bekle(.8);await fr(1);await shot('R6');yaz(await metin())}
