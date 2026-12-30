await gorus(Y.isaret);await S('touchStart',[[159,300]]);await adim(3);await fr(1);await shot('d1');await S('touchEnd',[]);await adim(4);await dok(203,305);await dok(178,327);await bekle(.5);await fr(1);await shot('d2');
await gorus(Y.orta);for(const [x,y] of [[175,239],[215,239],[195,261],[175,290],[215,290]])await dok(x,y+60);await bekle(.5);await fr(1);await shot('d3');
await gorus(Y.yuzuk);await fr(1);await shot('d4');yaz(await ev('SAHNE.T.adimlar().map(a=>a.ad+" "+a.oran.toFixed(2)).join()'));
