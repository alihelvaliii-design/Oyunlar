// a whole beard: towel, foam, razor with quick strokes; undo of everything
const say=()=>ev(`(()=>{const S=SAHNE.M.sakal.S;let n=0;for(let i=0;i<S.n;i++)if(!S.yok[i]&&S.L[i]>.04)n++;return n+'/'+S.n})()`);yaz(await say());await resim('0');
await al('Sıcak havlu');await dok(await xyz(0,.5,11));await ad(200);await dur('havlu');await al('Köpük fırçası');
const sat=async(X,Y0,Y1,n)=>{for(const x of X){const P=[];for(let k=0;k<=3;k++){const y=Y0+(Y1-Y0)*k/3;P.push(await xyz(x,y,Math.sqrt(Math.max(1,95-x*x))))}await cek(P,n)}};
await sat([-6,-3,0,3,6],3,-2,3);await resim('1');await dur('köpük');await al('Ustura');await sat([-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7],3.2,-2.4,3);await resim('2');yaz(await say());await dur('ustura önden');
await ev('SAHNE.gorus("sol",false,1)');await ad(40);await sat([-8.6,-8,-7,-6,-5,-4],5,-2.4,3);await resim('3');yaz(await say());await dur('sol');
let g=0;while(await ev('SAHNE.T.geriVar')&&g<99){await ev('SAHNE.T.geri()');g++}await ad(5);yaz('geri '+g,await say());await resim('4');
