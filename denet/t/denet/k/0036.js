// start in the middle of the nail, then sweep over it
globalThis.sur=(x0,x1,y0,y1,n=4,px=8)=>{const P=[[(x0+x1)/2,(y0+y1)/2+60]];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;P.push([x,(i%2?y1:y0)+60]);P.push([x,(i%2?y0:y1)+60])}return cek(P,{px})};
await gorus(661);await sur(145,243,268,410,6);await bekle(.8);yaz('orta',await st());await fr(1);await shot('F1');
await gorus(707);await sur(150,250,268,435,6);await bekle(.8);yaz('yüzük',await st());await fr(1);await shot('F2');
await gorus(754);await sur(150,238,320,432,6);await bekle(.8);yaz('serçe',await st());await fr(1);await shot('F3');
await gorus(568);await fr(1);await shot('F4');
