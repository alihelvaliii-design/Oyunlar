// face measures (mm) with the real lid rings: node t/v2/olc.js [ids… | hepsi n]   GOR=mean only
const {KAFA,KISILER,rasgele}=require('../yuz/dugum')(1);
const T=KAFA.duzey(1),X=T.X,n=T.n,sk=new Uint8Array(n);for(let q=0;q<T.nq;q++)if(!T.ada[q])for(let k=0;k<4;k++)sk[T.F[q*4+k]]=1;
const yak=(x,y,z)=>{let b=0,e=1e9;for(let i=0;i<n;i++)if(sk[i]){const d=(X[i*3]-x)**2+(X[i*3+1]-y)**2+(X[i*3+2]-z)**2;if(d<e){e=d;b=i}}return b};
const nas=yak(0,8,10.9),sub=yak(0,3.4,11.85),men=yak(0,-2.58,9.3),kl=yak(0,1.4,10.94),agz=yak(2.13,1.27,9.95),trich=yak(0,12.6,9.5),uc=yak(0,5,12.8),sto=yak(0,2.2,11.4),us=yak(0,3.0,11.6),pog=yak(0,-.6,10.4);
const kafa=i=>sk[i]&&X[i*3]>0&&!(X[i*3+2]<4&&X[i*3+1]>2.2)&&X[i*3+2]>1.5;
// wings of the nose: outermost place of the nose ring (found on the template by the crease): between y 3.7 and 5, z > 9.9, x < 1.95
const al=[];for(let i=0;i<n;i++)if(sk[i]&&X[i*3]>1.2&&X[i*3]<1.95&&X[i*3+1]>3.6&&X[i*3+1]<4.9&&X[i*3+2]>10.05)al.push(i);
function olc(k){const H=KAFA.yap(k);H.canli=false;for(let i=0;i<4;i++)H.tik(.1);const P=H.P,x=i=>P[i*3],y=i=>P[i*3+1],h=H.hal?H.hal[0]:KAFA.halkalar?KAFA.halkalar(T)[0]:null;
let zy=0;for(let i=0;i<n;i++)if(kafa(i)&&X[i*3+1]>4&&X[i*3+1]<8)zy=Math.max(zy,x(i));let go=0;for(let i=0;i<n;i++)if(kafa(i)&&X[i*3+1]>-.6&&X[i*3+1]<.9)go=Math.max(go,x(i));let ce=0;for(let i=0;i<n;i++)if(kafa(i)&&Math.abs(y(i)-(y(men)+.45*(y(kl)-y(men))))<.25)ce=Math.max(ce,x(i));let bu=0;for(const i of al)bu=Math.max(bu,x(i));
const o={zy:20*zy,go_zy:go/zy,ce_zy:ce/zy,tr_gn:10*(y(trich)-y(men)),n_gn:10*(y(nas)-y(men)),sn_gn:10*(y(sub)-y(men)),n_sn:10*(y(nas)-y(sub)),al:20*bu,ch:20*x(agz),pro:10*Math.hypot(P[uc*3+2]-P[sub*3+2],P[uc*3+1]-P[sub*3+1])};
if(h){const g=H.goz[0].g.position,R=H.goz[0].r,U=h.ucr.ust,A=h.ucr.alt,p=v=>[P[v*3],P[v*3+1],P[v*3+2]],a=p(U[0]),b=p(U[U.length-1]);const yx=(L,X_)=>{for(let i=0;i<L.length-1;i++){const s=p(L[i]),t=p(L[i+1]);if((s[0]-X_)*(t[0]-X_)<=0&&s[0]!==t[0])return s[1]+(t[1]-s[1])*(X_-s[0])/(t[0]-s[0])}return NaN};
const ir=.425*R;Object.assign(o,{en_en:20*a[0],ex_ex:20*b[0],pf:10*Math.hypot(b[0]-a[0],b[1]-a[1]),pd:20*g.x,h:10*(yx(U,g.x)-yx(A,g.x)),ustOrt:10*(g.y+ir-yx(U,g.x)),altOrt:10*(yx(A,g.x)-(g.y-ir)),iris:20*ir,egim:Math.atan2(b[1]-a[1],b[0]-a[0])*57.3});let mx=-9,mi=0;U.forEach((v,i)=>{if(P[v*3+1]>mx){mx=P[v*3+1];mi=(P[v*3]-a[0])/(b[0]-a[0])}});o.tepe=mi;const dU=h.dis.ust;}
return o}
module.exports={olc,KAFA,KISILER,T};
if(require.main===module){const A=process.argv.slice(2);let L=A[0]==='hepsi'?[...KISILER.liste,...Array.from({length:+A[1]||20},(_,i)=>KISILER.uret(5000+i))]:A.map(a=>/^\d+$/.test(a)?KISILER.liste[+a]:KISILER.bul(a));const top={k:[],e:[]};let ilk=1;for(const k of L){const o=olc(k);if(ilk){console.log(''.padEnd(12)+Object.keys(o).map(q=>q.padStart(7)).join(''));ilk=0}top[k.cins].push(o);if(!process.env.GOR)console.log((k.id+k.yas).padEnd(12)+Object.values(o).map(v=>v.toFixed(Math.abs(v)<2?2:1).padStart(7)).join(''))}
for(const c of 'ke'){const M=top[c];if(!M.length)continue;const f=(ad,g)=>console.log((c+' '+ad).padEnd(12)+Object.keys(M[0]).map(q=>{const v=g(M.map(o=>o[q]));return v.toFixed(Math.abs(v)<2?2:1).padStart(7)}).join(''));const m=v=>v.reduce((a,b)=>a+b)/v.length;f('mean',m);f('sd',v=>Math.sqrt(m(v.map(x=>(x-m(v))**2))));f('min',v=>Math.min(...v));f('max',v=>Math.max(...v))}
console.log('real k      zy130 go.70 tr172 n_gn112 sn_gn64 n_sn49 al31.4 ch50 en31 ex88 pf30.5 pd62 h10.5 ust1-2 alt0 iris11.7 egim4-6');console.log('real e      zy138 go.74 tr187 n_gn121 sn_gn70 n_sn53 al34.9 ch54 en32 ex91 pf31 pd64 h10 ust1.5-2 iris11.7 egim2-4')}
