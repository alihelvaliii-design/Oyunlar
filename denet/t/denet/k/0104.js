await dok(180,375);await bekle(3);await fr(1);await shot('S5');yaz((await metin()).split('\n').filter(x=>!/^alet|^secim/.test(x)).join('\n'));
let l=(await metin()).split('\n').find(x=>x.startsWith('pazar'));if(l){const q=l.split('] ').pop().split(',').map(Number);await dok(q[0]+20,q[1]+20);await bekle(.8);await fr(1);await shot('S6');yaz(await metin())}else await shot('S6');
