await cek([[60,300],[110,300]],{px:5}); await bekle(.4); await fr(1); await shot('d1'); yaz(await ev('document.querySelector(".ders")&&document.querySelector(".ders").textContent'));
// pinch
const iki=async(a,b,a2,b2,n=10)=>{await S('touchStart',[[...a,1]]);await S('touchStart',[[...a,1],[...b,2]]);for(let i=1;i<=n;i++){await S('touchMove',[[a[0]+(a2[0]-a[0])*i/n,a[1]+(a2[1]-a[1])*i/n,1],[b[0]+(b2[0]-b[0])*i/n,b[1]+(b2[1]-b[1])*i/n,2]]);await adim(1)}await S('touchEnd',[]);await adim(4)};
await iki([170,400],[230,340],[110,430],[290,310]); await bekle(.5); await fr(1); await shot('d2'); yaz(await ev('document.querySelector(".ders")&&document.querySelector(".ders").textContent'));
yaz(await metin().then(m=>m.split('\n').filter(x=>/ders/.test(x)).join('\n')));
