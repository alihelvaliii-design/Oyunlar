const F2={isaret:[[122,300],[126,335],[180,350],[226,340],[234,300]],orta:[[145,292],[150,325],[195,336],[240,318],[246,285]],yuzuk:[[149,294],[156,330],[195,338],[246,325],[251,292]],serce:[[165,295],[165,335],[200,347],[232,335],[240,300]]};
for(const k in F2){await gorus(Y[k]);const L=F2[k].map(([x,y])=>[x,y+60]),R=[...L].reverse();await cek([L[2],...R.slice(3),...L.slice(1),...R.slice(1),...L.slice(1)],{px:6});await bekle(.3)}yaz(await st());
await gorus(Y.bas);await fr(1);await shot('M1');yaz(await ev(`SAHNE.T.mesaj`));
await dok(195,85);await bekle(.8);await fr(1);await shot('M2');
