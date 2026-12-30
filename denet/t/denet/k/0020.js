const r=[];
// left: tail and above  (tip = finger - 60)
for(const P of [[[78,502],[95,494],[110,484]],[[120,478],[150,470],[170,472]],[[135,410],[165,400]],[[245,418],[275,406]],[[300,415],[330,425],[348,440]]]){await cek(P,{px:4});await bekle(.9);r.push(await st())}
// right brow
await iki([300,520],[360,520],[60,520],[120,520]);await iki([300,520],[360,520],[270,520],[330,520]);await bekle(.5);yaz(r);await fr(1);await shot('p1');
