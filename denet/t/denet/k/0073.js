globalThis.yat=(x0,x1,y0,y1,dy,px=12)=>{const P=[[ (x0+x1)/2,(y0+y1)/2+60]];let i=0;for(let y=y0;y<=y1;y+=dy){P.push(i%2?[x1,y+60]:[x0,y+60]);P.push(i%2?[x0,y+60]:[x1,y+60]);i++}return P};
await cek(yat(75,310,200,535,28),{px:12,son:false});await fr(1);await shot('m1');await S('touchEnd',[]);await bekle(.5);yaz(await st());
yaz(await alet('nem'));await cek(yat(75,310,200,535,28),{px:12});await bekle(.5);yaz(await st());
yaz(await alet('fondoten'));await fr(1);await shot('m2');yaz(await ev('JSON.stringify(SAHNE.T.aletler().find(a=>a.id===SAHNE.T.alet).secenek.map(s=>[s.id,s.ad,s.tur,s.deger]))'));
await cek(yat(80,305,200,530,26),{px:12});await bekle(.5);yaz(await st());await fr(1);await shot('m3');
