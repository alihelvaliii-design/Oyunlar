// front outline of the face: half width (cm) by height; heights by landmarks. node t/v3/prof.js ids   (env EK code on k)
const {KAFA,KISILER,T}=require('../v2/olc.js');const X=T.X,n=T.n,sk=new Uint8Array(n);for(let q=0;q<T.nq;q++)if(!T.ada[q])for(let k=0;k<4;k++)sk[T.F[q*4+k]]=1;
const yak=(x,y,z)=>{let b=0,e=1e9;for(let i=0;i<n;i++)if(sk[i]){const d=(X[i*3]-x)**2+(X[i*3+1]-y)**2+(X[i*3+2]-z)**2;if(d<e){e=d;b=i}}return b};
const LM={goz:yak(2.9,7.45,9.6),sub:yak(0,3.4,11.85),sto:yak(0,1.4,10.94),slm:yak(0,.0,10.4),men:yak(0,-2.58,9.3),nas:yak(0,8,10.9)};
const D=52;function prof(k){if(process.env.EK)eval(process.env.EK);const H=KAFA.yap(k);H.canli=false;for(let i=0;i<4;i++)H.tik(.1);const P=H.P,y=v=>P[v*3+1];
// perspective outline from 68 cm; ears (template |x|>7.05, z<3.4, y 3..9.5) and neck out
const L=[];for(let i=0;i<n;i++){if(!sk[i])continue;const x=X[i*3],yy=X[i*3+1],z=X[i*3+2];if(x<=0)continue;if(yy>2.6&&yy<10.2&&z<3.2)continue;if(yy<=2.6&&(z<1.2||(z<8-(yy+2.6)*2.2&&yy<-1.2)))continue;const s=65/(68-P[i*3+2]);L.push([P[i*3]*s,(P[i*3+1]-6)*s+6])}
const W=Y=>{let m=0;for(const[a,b]of L)if(Math.abs(b-Y)<.22)m=Math.max(m,a);return m};const pj=v=>{const s=65/(68-P[v*3+2]);return(P[v*3+1]-6)*s+6};
const a=Object.fromEntries(Object.entries(LM).map(([q,v])=>[q,pj(v)]));const zy=Math.max(...[-1.5,-1,-.5,0,-2].map(d=>W(a.goz+d)));
return{zy:zy*2,aln:W(a.goz+4.2)/zy,kas:W(a.goz+1.9)/zy,goz:W(a.goz)/zy,sub:W(a.sub)/zy,ust:W((a.sub+a.sto)/2)/zy,sto:W(a.sto)/zy,slm:W(a.slm)/zy,ara:W(a.slm*.55+a.men*.45)/zy,men8:W(a.men+.75)/zy,men4:W(a.men+.4)/zy}}
module.exports={prof};if(require.main===module){const ids=process.argv.slice(2);let i=0;const o={k:[],e:[]};for(const q of ids){const k=JSON.parse(JSON.stringify(q[0]==='u'&&/\d/.test(q)?KISILER.uret(+q.slice(1)):/^\d+$/.test(q)?KISILER.liste[+q]:KISILER.bul(q)));const p=prof(k);if(!i++)console.log(''.padEnd(10)+Object.keys(p).map(a=>a.padStart(6)).join(''));o[k.cins].push(p);console.log(k.id.padEnd(10)+Object.values(p).map(v=>v.toFixed(2).padStart(6)).join(''))}
for(const c of'ke')if(o[c].length)console.log(('mean '+c).padEnd(10)+Object.keys(o[c][0]).map(a=>(o[c].reduce((s,q)=>s+q[a],0)/o[c].length).toFixed(2).padStart(6)).join(''))}
