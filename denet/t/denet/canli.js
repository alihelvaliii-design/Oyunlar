// interactive: runs t/denet/k/N.js one after another, answers in N.out
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'k');
module.exports=async o=>{const {pg,ev,fr,shot}=o,c=await pg.context().newCDPSession(pg);const A=require('../ui/arac.js')(o);
const S=(type,P)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:P.map((p,i)=>({x:p[0],y:p[1],id:p[2]||i,radiusX:12,radiusY:12}))});
const adim=(n,dt=.033)=>pg.evaluate(([n,dt])=>{for(let i=0;i<n;i++)SAHNE.adim(dt)},[n,dt]);
const X={...o,A,S,adim,c,
 dok:async(x,y,ms=70)=>{await S('touchStart',[[x,y]]);await adim(1);await pg.waitForTimeout(ms);await adim(2);await S('touchEnd',[]);await adim(3)},
 // drag through points, each part in steps px, frames between
 cek:async(P,{px=6,kal=0,son=true,ara=null}={})=>{let [x,y]=P[0];await S('touchStart',[[x,y]]);await adim(1);for(let i=1;i<P.length;i++){const [a,b]=P[i],n=Math.max(1,Math.round(Math.hypot(a-x,b-y)/px));for(let j=1;j<=n;j++){await S('touchMove',[[x+(a-x)*j/n,y+(b-y)*j/n]]);await adim(1,.016)}x=a;y=b}if(kal)await adim(Math.round(kal*30));if(ara)await ara();if(son){await S('touchEnd',[]);await adim(3)}},
 bekle:s=>A.sure(s),
 metin:()=>ev(`(()=>{const V=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width>1&&r.height>1};return [...document.querySelectorAll('#ui button,#ui .kd')].filter(V).map(e=>{const r=e.getBoundingClientRect();return (e.dataset.b||e.className)+' ['+e.textContent.trim().replace(/\\s+/g,' ').slice(0,40)+'] '+[r.left,r.top,r.width,r.height].map(Math.round).join(',')}).join('\\n')})()`)};
let bos=Date.now();while(Date.now()-bos<240000){const L=fs.readdirSync(D).filter(f=>f.endsWith('.js')&&!fs.existsSync(path.join(D,f.replace('.js','.out')))).sort();if(!L.length){await pg.waitForTimeout(120);continue}
const f=path.join(D,L[0]),out=[];X.yaz=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));let bit=false;const t=Date.now();
try{const F=new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(X),fs.readFileSync(f,'utf8'));const r=await F(...Object.values(X));if(r==='BITTI')bit=true}catch(e){out.push('HATA '+e.message.slice(0,600))}
out.push('['+(Date.now()-t)+' ms]');fs.writeFileSync(f.replace('.js','.tmp'),out.join('\n')+'\n');fs.renameSync(f.replace('.js','.tmp'),f.replace('.js','.out'));bos=Date.now();if(bit)break}};
