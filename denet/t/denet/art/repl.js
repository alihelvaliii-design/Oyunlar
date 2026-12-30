const fs=require('fs'),path=require('path'),D=path.join(__dirname,'cmd');
module.exports=async o=>{const A=require('../../ui/arac.js')(o);const {pg,ev,fr,shot,bas,bek}=o;
const adim=(s)=>ev(`(()=>{let t=${s};while(t>0){SAHNE.adim(.033);t-=.033}SAHNE.ciz(.033)})()`);
// drag along points [[x,y],...] with n steps per segment
const dr=async(p,n=8,dt=.016)=>{await pg.mouse.move(p[0][0],p[0][1]);await fr(1,dt);await pg.mouse.down();await ev(`SAHNE.adim(${dt})`);for(let i=1;i<p.length;i++)for(let k=1;k<=n;k++){await pg.mouse.move(p[i-1][0]+(p[i][0]-p[i-1][0])*k/n,p[i-1][1]+(p[i][1]-p[i-1][1])*k/n);await ev(`SAHNE.adim(${dt})`)}await pg.mouse.up();await ev(`SAHNE.adim(${dt})`)};
const tk=async(x,y,dt=.1)=>{await pg.mouse.move(x,y);await ev(`SAHNE.adim(.03)`);await pg.mouse.down();await ev(`SAHNE.adim(${dt})`);await pg.mouse.up();await ev(`SAHNE.adim(.05)`)};
const txt=()=>ev(`document.body.innerText.replace(/\\n+/g,' | ').slice(0,3000)`);
const g={A,adim,dr,tk,txt,S:{},...o};
fs.writeFileSync(D+'/ready','1');const t0=Date.now();
for(;;){if(Date.now()-t0>(+process.env.OMUR||3000)*1000)return;const f=fs.readdirSync(D).filter(x=>x.endsWith('.js')).sort()[0];if(!f){await bek(150);continue}
const s=fs.readFileSync(D+'/'+f,'utf8');fs.unlinkSync(D+'/'+f);let out=[];g.yaz=(...a)=>out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));
if(s.trim()==='son')return;const t=Date.now();try{const fn=new(Object.getPrototypeOf(async()=>{}).constructor)(...Object.keys(g),s);const r=await fn(...Object.values(g));if(r!==undefined)out.push(typeof r==='string'?r:JSON.stringify(r))}catch(e){out.push('ERR '+e.message.slice(0,600))}
fs.writeFileSync(D+'/'+f+'.out.tmp',out.join('\n')+'\n['+(Date.now()-t)+'ms]\n');fs.renameSync(D+'/'+f+'.out.tmp',D+'/'+f+'.out')}};
