// shared by the turning tests: a clock of our own (performance.now goes on with adim only), real touches or mouse, film strips
module.exports=async({pg,ev,yaz,T,w,h})=>{const fs=require('fs'),pre=process.argv[4];const cd=await pg.context().newCDPSession(pg);
await ev(`(()=>{let t=performance.now();performance.now=()=>t;const a=SAHNE.adim;window.A_=(n=1,dt=1/60,iz)=>{const L=[];for(let i=0;i<n;i++){t+=dt*1000;SAHNE.adim(dt);if(iz)L.push(iz_())}return L};
window.px_=p=>{const v=p.clone().project(SAHNE.C);return[+((v.x+1)/2*V.w).toFixed(1),+((1-v.y)/2*V.h).toFixed(1)]};window.kafa_=(x,y,z)=>px_(SAHNE.M.kafa.g.localToWorld(new THREE.Vector3(x,y,z)));
window.iz_=()=>{const K=SAHNE.K;return[+SAHNE.bakis.simdi.toFixed(3),+K.e.toFixed(3),...kafa_(0,8,4).map(Math.round),+K.u.toFixed(1)]};window.uc_=()=>{const i=SAHNE.T.imlec();return i?px_(i.p):null};
window.yer_=()=>{const k=V.kes,L={},bos=(x,y)=>document.elementFromPoint(x,y)===document.getElementById('c'),vur=(x,y)=>SAHNE.M.kafa.isin(SAHNE.isin(x,y));L.sac=kafa_(0,16,6);L.alin=kafa_(1.5,12,10);L.yanak=kafa_(4.5,4,8.5);L.burun=kafa_(0,5,12.8);L.omuz=kafa_(9,-9,6);
for(const [x,y] of [[24,k.ust+26],[V.w-24,k.ust+26],[k.sol+24,V.h*.4],[V.w-k.sag-24,V.h*.4]])if(!L.arka&&bos(x,y)&&!vur(x,y))L.arka=[x,y];const q=document.querySelector('.yay b');if(q){const r=q.getBoundingClientRect();L.yay=[r.x+r.width/2,r.y+r.height/2]}return L}})();0`);
const tp=(t,L)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:L.map(([x,y,id=1])=>({x,y,id}))});let m=null;
const bas=async(x,y)=>{m=[x,y];if(T)await tp('touchStart',[[x,y]]);else{await pg.mouse.move(x,y);await pg.mouse.down()}},git=async(x,y)=>{m=[x,y];T?await tp('touchMove',[[x,y]]):await pg.mouse.move(x,y)},kalk=async()=>{T?await tp('touchEnd',[]):await pg.mouse.up()};
const A=(n,iz)=>ev(`A_(${n},1/60,${!!iz})`);const F=[];const kare=async(ad,clip)=>{await ev('SAHNE.ciz(.001);0');const f=__dirname+'/../../o/'+pre+ad+'.png';await pg.screenshot({path:f,timeout:120000,clip});F.push(f);return f};
/** drags from p by (dx,dy) in n steps with s frames each; every "her" steps a picture */
const cek=async(ad,p,dx,dy,o={})=>{const n=o.n||10,s=o.s||1,I=[];await bas(...p);await A(4);for(let i=1;i<=n;i++){await git(p[0]+dx*i/n,p[1]+dy*i/n);I.push(...await A(s,1));if(o.her&&i%o.her===0)await kare(ad+i)}if(o.bek)await A(o.bek);if(!o.tut)await kalk();return I};
return{cd,tp,bas,git,kalk,A,kare,cek,F,yer:()=>ev('yer_()')}};
