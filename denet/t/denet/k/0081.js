await S('touchStart',[[350,200]]);await adim(6);for(let i=0;i<8;i++){await S('touchMove',[[350+(i%2?14:-14),200+i]]);await adim(4)}await fr(1);await shot('v0');await S('touchEnd',[]);await bekle(.5);yaz(await st());
await dok(30,250);await bekle(.6);await gorL(3);await fr(1);await shot('v1');
await cek(G_(312,392,146,174,7),{px:5});await cek(G_(152,210,146,174,7),{px:5});await bekle(.5);yaz(await st());await fr(1);await shot('v2');
