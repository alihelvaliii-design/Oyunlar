// proportions of faces without a browser: node t/yuz/oran.js [ids…]
const {KAFA,KISILER,THREE}=require('./dugum')(1),T=KAFA.duzey(1);
const son=(X,sart,f)=>{let e=-1e9;for(let i=0;i<T.n;i++){const a=T.X[i*3],b=T.X[i*3+1],c=T.X[i*3+2];if(T.ada0[i]&&sart(a,b,c))e=Math.max(e,f(X[i*3],X[i*3+1],X[i*3+2]))}return e};
T.ada0=new Uint8Array(T.n);for(let q=0;q<T.nq;q++)if(!T.ada[q])for(let k=0;k<4;k++)T.ada0[T.F[q*4+k]]=1;
const olc=k=>{const H=KAFA.yap(k),P=H.P,q=(x,y,z)=>{let b=-1,e=1e9;for(let i=0;i<T.n;i++)if(T.ada0[i]){const d=(T.X[i*3]-x)**2+(T.X[i*3+1]-y)**2+(T.X[i*3+2]-z)**2;if(d<e){e=d;b=i}}return [P[b*3],P[b*3+1],P[b*3+2]]};
const en=y=>{let m=0;for(let i=0;i<T.n;i++)if(T.ada0[i]&&P[i*3+2]>2.5&&Math.abs(P[i*3+1]-y)<.35&&!(T.X[i*3+2]<4.2&&T.X[i*3+1]>4))m=Math.max(m,P[i*3]);return m*2};
const na=q(0,8,10.9),ce=q(0,-.3,10.2),bu=q(0,4.1,11),ag=q(0,2.75,11.3),tp=q(0,18.1,1),pr=q(0,5,12.8);H.at&&0;
return {yuzBoy:na[1]-ce[1],en6:en(6),en4:en(4),en2:en(ag[1]-.3),en1:en(ce[1]+1.6),oran:(na[1]-ce[1])/en(6),cene:en(ce[1]+1.6)/en(6),burun:(na[1]-bu[1])/(na[1]-ce[1]),alin:(tp[1]-H.goz[0].g.position.y)/(tp[1]-ce[1]),agz:ag.map(v=>+v.toFixed(2)),ceneU:ce.map(v=>+v.toFixed(2)),bur:pr.map(v=>+v.toFixed(2))}};
const L=process.argv.slice(2);for(const id of L.length?L:KISILER.liste.map(k=>k.id)){const o=olc(id==='bos'?{sekil:{}}:KISILER.bul(id));console.log(id.padEnd(9),Object.entries(o).map(([a,b])=>a+' '+(typeof b==='number'?b.toFixed(2):b)).join(' '))}
