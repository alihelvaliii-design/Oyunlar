globalThis.iki=async(a,b,a2,b2,n=10)=>{await S('touchStart',[[...a,1]]);await S('touchStart',[[...a,1],[...b,2]]);for(let i=1;i<=n;i++){await S('touchMove',[[a[0]+(a2[0]-a[0])*i/n,a[1]+(a2[1]-a[1])*i/n,1],[b[0]+(b2[0]-b[0])*i/n,b[1]+(b2[1]-b[1])*i/n,2]]);await adim(1)}await S('touchEnd',[]);await adim(4)};
// close the eyes by its button, pan to the left brow
await dok(249,814); await bekle(.4);
await iki([140,400],[230,400],[280,430],[370,430]); await bekle(.5); await fr(1); await shot('j1');
// thread tool
await dok(106,735); await bekle(.5); await fr(1); await shot('j2');
