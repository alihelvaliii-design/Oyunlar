globalThis.R0={bas:[98,215,300,400],isaret:[128,235,264,385],orta:[148,243,262,372],yuzuk:[152,248,262,378],serce:[172,238,310,385]};
globalThis.all=async(n,dy=0,pic)=>{const r=[];for(const k in R0){await gorus(Y[k]);const [a,b,c,d]=R0[k];await sur(a+6,b-6,c+4+dy,d+dy,n,7);await bekle(.4);r.push(await st());if(pic===k){await fr(1);await shot('Q_'+k)}}return r};
yaz(await alet('tozal'));yaz(await all(4));
yaz(await alet('baz'));await fr(1);await shot('Q1');yaz(await ev('JSON.stringify(SAHNE.T.aletler().find(a=>a.id===SAHNE.T.alet).secenek)'));
await gorus(Y.isaret);await fr(1);await shot('Q2');
