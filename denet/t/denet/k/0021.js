// sloppy pinch: first finger lands 80 ms earlier on the brow and slides a little
const n0=await ev('SAHNE.T.durum?JSON.stringify(SAHNE.T.durum()).length+" "+SAHNE.T.B.S.yok.reduce((a,b)=>a+(b?1:0),0):0');
await S('touchStart',[[330,440,1]]);await adim(3);await S('touchMove',[[336,438,1]]);await adim(2);await S('touchStart',[[336,438,1],[200,560,2]]);await adim(1);for(let i=1;i<=8;i++){await S('touchMove',[[336-i*22,438,1],[200-i*22,560,2]]);await adim(1)}await S('touchEnd',[]);await bekle(1.2);await fr(1);await shot('q1');
yaz(n0,await ev('SAHNE.T.B.S.yok.reduce((a,b)=>a+(b?1:0),0)'),await st());
