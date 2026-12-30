// face measures of everybody against anthropometry: node t/yuz/olc4.js [ids…|hepsi [n generated]] ; last lines: mean and spread
const {KAFA,KISILER}=require('./dugum')(1),T=KAFA.duzey(1),n=T.n,sk=new Uint8Array(n);for(let q=0;q<T.nq;q++)if(!T.ada[q])for(let k=0;k<4;k++)sk[T.F[q*4+k]]=1;
const X=T.X,yak=(x,y,z)=>{let b=0,e=1e9;for(let i=0;i<n;i++)if(sk[i]){const d=(X[i*3]-x)**2+(X[i*3+1]-y)**2+(X[i*3+2]-z)**2;if(d<e){e=d;b=i}}return b};
// lid corners: skin next to the ball in the open slit
const rim=[];for(let i=0;i<n;i++)if(sk[i]&&X[i*3]>0){const d=Math.hypot(X[i*3]-2.9,X[i*3+1]-7.45,X[i*3+2]-8.15);if(d<1.75&&X[i*3+2]>8)rim.push(i)}
const kos=[];for(let i=0;i<n;i++)if(sk[i]&&X[i*3]>1.5&&X[i*3]<3.5&&X[i*3+1]>2.2&&X[i*3+1]<3.3&&X[i*3+2]>8)kos.push(i);
if(process.env.BAK){console.log(rim.map(i=>[...X.slice(i*3,i*3+3)].map(v=>v.toFixed(2)).join(' ')).sort().join('\n'));process.exit()}
module.exports={T,yak,rim,sk};
