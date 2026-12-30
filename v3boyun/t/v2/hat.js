// front outline of faces: half width / half cheek width at heights over the chin (mm): node t/v2/hat.js ids…
const {KAFA,KISILER,T}=require('./olc.js');const X=T.X,n=T.n;const sk=new Uint8Array(n);for(let q=0;q<T.nq;q++)if(!T.ada[q])for(let k=0;k<4;k++)sk[T.F[q*4+k]]=1;
const ok=i=>sk[i]&&X[i*3]>-.01&&!(X[i*3+2]<4.2&&X[i*3+1]>2.2)&&X[i*3+2]>1.2&&X[i*3+1]>-4.2;// without ear, neck
const HH=[5,10,15,20,25,30,40,50,60,70,80,90,100,110,125,140];console.log(''.padEnd(10)+'zy    '+HH.map(h=>String(h).padStart(6)).join(''));
const bir=(ad,k)=>{const H=KAFA.yap(Object.assign({canli:false},k));const P=H.P;let men=99,mi=0;for(let i=0;i<n;i++)if(ok(i)&&Math.abs(X[i*3])<.05&&X[i*3+1]<-1&&X[i*3+2]>8.2&&P[i*3+1]<men){men=P[i*3+1];mi=i}
// silhouette: over all quads of the skin, edges cut by the height
const w=h=>{let m=0;for(let q=0;q<T.nq;q++){if(T.ada[q])continue;const o=q*4;if(![0,1,2,3].every(k=>ok(T.F[o+k])))continue;for(let k=0;k<4;k++){const a=T.F[o+k]*3,b=T.F[o+(k+1)%4]*3,ya=P[a+1]-h,yb=P[b+1]-h;if(ya*yb<=0&&ya!==yb)m=Math.max(m,P[a]+(P[b]-P[a])*ya/(ya-yb))}}return m};
let zy=0;for(let h=5.5;h<9;h+=.25)zy=Math.max(zy,w(men+h));console.log(ad.padEnd(10)+(zy*20).toFixed(0).padEnd(6)+HH.map(h=>(w(men+h/10)/zy).toFixed(2).padStart(6)).join(''))};
module.exports={bir};if(require.main===module){bir('taban k',{cins:'k',sekil:KISILER.temel('k',27,{})});bir('taban e',{cins:'e',sekil:KISILER.temel('e',27,{})});for(const a of process.argv.slice(2))bir(a,KISILER.bul(a))
console.log('hedef k   130      .30   .42   .52   .60   .66   .71   .80   .87   .94   .99  1.00  1.00   .99   .97   .92   .82\nhedef e   138      .34   .48   .58   .66   .72   .77   .84   .90   .95   .99  1.00  1.00   .99   .97   .92   .83')}
