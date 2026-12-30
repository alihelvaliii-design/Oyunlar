// is the closed mouth of the resting face closed? largest gap (mm) seen from the front, all people: node t/v3/aralik.js [n]
const {KAFA,KISILER,THREE}=require('../yuz/dugum')(1);const L=[...KISILER.liste,...Array.from({length:+(process.argv[2]||10)},(_,i)=>KISILER.uret(700+i))];const o=[];
for(const k of L){const H=KAFA.yap(k);H.canli=false;for(let i=0;i<20;i++)H.tik(.05);const ry=new THREE.Ray(new THREE.Vector3(),new THREE.Vector3(0,0,-1));let mx=0,X=0;for(let x=-2;x<=2;x+=.25){let g=0;for(let y=.6;y<3.2;y+=.03){ry.origin.set(x,y+(H.goz[0].g.position.y-7.45),40);const h=H.isin(ry);if(!h||h.p.z<8.6)g+=.3}if(g>mx){mx=g;X=x}}o.push([k.id,mx,X])}
console.log(o.filter(q=>q[1]>0).map(q=>q[0]+' '+q[1].toFixed(1)+'mm@'+q[2]).join('  ')||'all closed',o.length)
