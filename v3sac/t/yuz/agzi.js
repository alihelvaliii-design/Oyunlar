// numbers of the lids and lips for expressions: node t/yuz/agzi.js
const {KAFA,KISILER}=require('./dugum')(2);const T=KAFA.duzey(2),X=T.X;
const f=(x,y,z,q=()=>1)=>{let b=0,e=1e9;for(let i=0;i<T.n;i++){if(X[i*3+2]<z||!q(i))continue;const d=(X[i*3]-x)**2+(X[i*3+1]-y)**2;if(d<e){e=d;b=i}}return b};
for(const id of (process.argv[2]||'burcu,hatice,hasan').split(',')){const H=KAFA.yap(KISILER.bul(id));H.canli=false;const hal=T.hal[0],m=L=>L[L.length>>1],say=ad=>{for(let i=0;i<60;i++)H.tik(.05);const P=H.P,g=q=>{const L=hal.ucr.ust,A=hal.ucr.alt;const i=Math.round(q*(L.length-1)),j=Math.round(q*(A.length-1));return (P[L[i]*3+1]-P[A[j]*3+1]).toFixed(2)};console.log(id,ad.padEnd(22),'lid gap',g(.25),g(.5),g(.75))};
say('normal');H.duygu('mutlu',.5);say('mutlu .5');H.duygu('mutlu');say('mutlu 1');H.duygu('normal');H.kapat(1);say('kapali');
if(id==='burcu')for(const k of ['ust','alt'])console.log(k,hal.ucr[k].map(v=>H.P[v*3].toFixed(2)+','+H.P[v*3+1].toFixed(2)).join(' '))}
