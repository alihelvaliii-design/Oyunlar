// people with different hair, for looks; and a stand-in cape
window.SK_=[
{ad:'uzun duz',cins:'k',ten:'gk2',sekil:{kafa_oval:.6},sac:{stil:'duz',uzun:42,renk:'#2b1a10',dalga:.15,tohum:3}},
{ad:'dalgali',cins:'k',ten:'gk1',sekil:{},sac:{stil:'dalgali',uzun:36,renk:'#6e4526',dalga:.7,ayrim:-.4,tohum:4}},
{ad:'kivircik',cins:'k',ten:'gk3',sekil:{},sac:{stil:'kivircik',uzun:30,renk:'#1d130d',kivir:.7,ayrim:.1,tohum:5}},
{ad:'bob',cins:'k',ten:'gk1',sekil:{},sac:{stil:'bob',uzun:21,renk:'#a8743c',ayrim:.5,tohum:6}},
{ad:'kakul',cins:'k',ten:'gk2',sekil:{},sac:{stil:'duz',uzun:34,renk:'#120c0a',onu:'kakul',ayrim:0,tohum:7}},
{ad:'erkek yan',cins:'e',ten:'ge2',sekil:{erkek:1},sac:{stil:'kisa',uzun:7,renk:'#17100b',onu:'yan',ayrim:.6,tohum:5}},
{ad:'fade',cins:'e',ten:'ge1',sekil:{erkek:1},sac:{stil:'fade',uzun:6,renk:'#241710',onu:'one',tohum:8}},
{ad:'buzz',cins:'e',ten:'oe1',sekil:{erkek:1},sac:{stil:'buzz',uzun:.8,renk:'#1b1310',tohum:9}},
{ad:'seyrek',cins:'e',ten:'ye1',sekil:{erkek:1,yasliE:.8},sac:{stil:'seyrek',uzun:4,renk:'#b9b4ac',tohum:10}},
{ad:'gri',cins:'k',ten:'yk2',sekil:{yasli:.8},sac:{stil:'dalgali',uzun:19,renk:'#a29b92',dalga:.5,tohum:11}},
{ad:'topuz',cins:'k',ten:'ok1',sekil:{},sac:{stil:'topuz',uzun:34,renk:'#3a2417',tohum:12}},
{ad:'kuyruk',cins:'k',ten:'gk2',sekil:{},sac:{stil:'kuyruk',uzun:38,renk:'#c79a5a',tohum:13}},
{ad:'orgu',cins:'k',ten:'gk1',sekil:{},sac:{stil:'orgu',uzun:44,renk:'#7a3b1e',tohum:14}},
{ad:'cift orgu',cins:'k',ten:'gk1',sekil:{},sac:{stil:'uzun',topla:'cift',uzun:40,renk:'#3b2416',tohum:15}}];
SK_.forEach((k,i)=>{k.id='t'+i;k.yas=30;k.goz=['#5b3a1e','#4a6a55','#39536b'][i%3];k.kas={};k.tohum=i+1});
window.PEL=()=>{const M=SAHNE.M,p=[];for(let i=0;i<=14;i++){const y=-3.5-i*1.7,t=Math.min(1,Math.max(0,(-2.6-y)/7.6)),t2=t*t*(3-2*t),al=Math.max(0,-10.2-y),a=4.9+(17-4.9)*t2*t+al*.06+.6,b=4.7+3.9*t2+Math.min(al,14)*.1+.6,z=.3-1.9*t;for(let j=0;j<=40;j++){const w=j/40*Math.PI*2;p.push(Math.sin(w)*a,y,z+Math.cos(w)*b)}}const ix=[];for(let i=0;i<14;i++)for(let j=0;j<40;j++){const a=i*41+j;ix.push(a,a+41,a+1,a+1,a+41,a+42)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#2c4a49',roughness:.75,side:2}));m.receiveShadow=m.castShadow=true;M.g.add(m)};
