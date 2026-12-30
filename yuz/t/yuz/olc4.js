// face measures of everybody against anthropometry: node t/yuz/olc4.js [ids…|hepsi [n generated]] ; last lines: mean and spread
const {KAFA,KISILER}=require('./dugum')(1),T=KAFA.duzey(1),n=T.n,sk=new Uint8Array(n);for(let q=0;q<T.nq;q++)if(!T.ada[q])for(let k=0;k<4;k++)sk[T.F[q*4+k]]=1;
const X=T.X,yak=(x,y,z)=>{let b=0,e=1e9;for(let i=0;i<n;i++)if(sk[i]){const d=(X[i*3]-x)**2+(X[i*3+1]-y)**2+(X[i*3+2]-z)**2;if(d<e){e=d;b=i}}return b};
// lid corners: skin next to the ball in the open slit
const rim=[];for(let i=0;i<n;i++)if(sk[i]&&X[i*3]>0){const d=Math.hypot(X[i*3]-2.9,X[i*3+1]-7.45,X[i*3+2]-8.15);if(d<1.75&&X[i*3+2]>8)rim.push(i)}
const kos=[];for(let i=0;i<n;i++)if(sk[i]&&X[i*3]>1.5&&X[i*3]<3.5&&X[i*3+1]>2.2&&X[i*3+1]<3.3&&X[i*3+2]>8)kos.push(i);
if(process.env.BAK){console.log(rim.map(i=>[...X.slice(i*3,i*3+3)].map(v=>v.toFixed(2)).join(' ')).sort().join('\n'));process.exit()}
const ic=[],dis=[];{let a=9,b=0;for(const i of rim)if(Math.abs(Math.hypot(X[i*3]-2.9,X[i*3+1]-7.45,X[i*3+2]-8.15)-1.5)<.12){if(X[i*3]<a){a=X[i*3];ic[0]=i}if(X[i*3]>b&&X[i*3+2]>8.4){b=X[i*3];dis[0]=i}}}
const V=yak(0,9.0,11.2),nas=yak(0,8,10.9),sub=yak(0,3.4,11.85),men=yak(0,-2.58,9.3),tuc=yak(0,5,12.8),kl=yak(0,1.4,10.94),ala=(()=>{let b=0,m=0;for(let i=0;i<n;i++)if(sk[i]&&Math.abs(X[i*3+1]-4.6)<.7&&X[i*3+2]>9.7&&X[i*3]<2.2&&X[i*3]>m){m=X[i*3];b=i}return b})(),agz=yak(2.13,1.27,9.95);
const yuzde=i=>sk[i]&&X[i*3]>0&&!(X[i*3+2]<4&&X[i*3+1]>2.2)&&X[i*3+2]>1.5;// without ears and neck
function olc(k,duy){const H=KAFA.yap(k);H.canli=false;if(duy){H.duygu(duy);for(let i=0;i<40;i++)H.tik(.05)}const P=H.P,x=i=>P[i*3],y=i=>P[i*3+1];
// frontal outline: width of the skin in front of the ear at a height
const en=(h,d=.3)=>{let m=0;for(let i=0;i<n;i++)if(yuzde(i)&&Math.abs(y(i)-h)<d)m=Math.max(m,x(i));return m*2};
const gy=H.goz[0].g.position,ch=y(men),ag=y(kl);let zy=0,zh=0;for(let h=y(sub);h<gy.y+.5;h+=.25){const w=en(h);if(w>zy){zy=w;zh=h}}
const trich=yak(0,12.6,9.5);// hairline on the template
let go=0;for(let i=0;i<n;i++)if(yuzde(i)&&X[i*3+1]>-.1&&X[i*3+1]<.9)go=Math.max(go,x(i));return {zyg:zy,zygY:(zh-ch)/(gy.y-ch),gon:2*go/zy,cene:en(ag,.25)/zy,cene2:en(ch+(ag-ch)*.45,.25)/zy,boy:(y(trich)-ch)/zy,goz:(x(dis[0])-x(ic[0]))/zy,arasi:2*x(ic[0])/(x(dis[0])-x(ic[0])),agiz:2*x(agz)/(2*gy.x),alt:(y(sub)-ch)/(y(V)-y(sub)),burE:2*x(ala)/zy,burB:(y(nas)-y(sub))/zy,dudCene:(y(sub)-ag)/(ag-ch)}}
module.exports={T,yak,rim,sk,olc};
if(require.main===module){const A=process.argv.slice(2);let L;if(A[0]==='hepsi')L=[...KISILER.liste,...Array.from({length:+A[1]||20},(_,i)=>KISILER.uret(5000+i))];else L=A.map(a=>KISILER.bul(a));
L.unshift({id:'MHk',cins:'-',yas:0,sekil:{olgun:0,yumusak:0,disi:0}},{id:'MHe',cins:'-',yas:0,sekil:{erkek:1,olgun:0,yumusak:0}},{id:'tabanK',cins:'-',yas:0,sekil:KISILER.temel('k',27,{})},{id:'tabanE',cins:'-',yas:0,sekil:KISILER.temel('e',27,{})});
const top={k:[],e:[]};L.forEach((k,j)=>{const o=olc(k,process.env.DUY);if(!j)console.log(''.padEnd(13)+Object.keys(o).map(a=>a.padStart(8)).join(''));if(top[k.cins])top[k.cins].push(o);console.log((k.id+' '+k.cins+k.yas).padEnd(13)+Object.values(o).map(v=>v.toFixed(3).padStart(8)).join(''))});
for(const c of 'ke')if(top[c].length)for(const [a,f] of [['mean',v=>v.reduce((p,q)=>p+q)/v.length],['sd',v=>{const m=v.reduce((p,q)=>p+q)/v.length;return Math.sqrt(v.reduce((p,q)=>p+(q-m)**2,0)/v.length)}],['min',v=>Math.min(...v)],['max',v=>Math.max(...v)]])console.log((c+' '+a).padEnd(13)+Object.keys(top[c][0]).map(q=>f(top[c].map(o=>o[q])).toFixed(3).padStart(8)).join(''))}
