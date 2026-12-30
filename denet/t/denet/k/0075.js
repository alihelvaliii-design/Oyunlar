// swipe up across the tool tray starting on a tool
await cek([[730,250],[730,100]],{px:10});await bek(600);yaz('seçili',await ev('SAHNE.T.alet'));await cek([[730,100],[730,300]],{px:10});await bek(600);
await dok(798,120);await bekle(.6);yaz(await ev('SAHNE.T.alet'));
await iki([340,200],[400,180],[250,215],[490,165]);await bekle(.8);await fr(1);await shot('p1');
await dok(30,358);await bekle(.5);await bek(300);await fr(1);await shot('p2');yaz((await metin()).split('\n').filter(x=>/gorus/.test(x)).join('\n'));
