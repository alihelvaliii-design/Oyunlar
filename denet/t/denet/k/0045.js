await cek([[195,385],[210,362],[212,350],[205,335],[212,352],[204,340],[215,358],[190,395],[150,425],[125,425],[118,412],[130,428],[118,415],[135,430]],{px:4});await bekle(.6);yaz(await st());await fr(1);await shot('O1');
// scroll the tool tray by a swipe that starts on a button, then pick pusher
await cek([[300,735],[90,735]],{px:14});await bekle(.6);yaz('tepsi kaydı, seçili:',await ev('SAHNE.T.alet'));await fr(1);await shot('O2');yaz((await metin()).split('\n').filter(x=>/^alet/.test(x)).join('\n'));
