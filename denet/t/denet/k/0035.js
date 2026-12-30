globalThis.ov=(x0,x1,y0,y1,n=4,px=9)=>{const P=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;P.push(i%2?[x,y1]:[x,y0]);P.push(i%2?[x,y0]:[x,y1])}return cek(P,{px})};
await ov(140,250,320,480,5);await bekle(1);yaz('orta',await st());
await gorus(707);await fr(1);await shot('E1');await ov(140,250,320,480,5);await bekle(1);yaz('yüzük',await st());await fr(1);await shot('E2');
await gorus(754);await fr(1);await shot('E3');await ov(140,250,320,480,5);await bekle(1);yaz('serçe',await st());await fr(1);await shot('E4');
