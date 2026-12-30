// quick clay pictures of heads without a browser (shape only): node t/v3/kil.js out.jpg 0,3,5 on,uc,yan [w h] ; env EK='code on k' SV=1|2 YAK=1 (closer)
const {KAFA,KISILER,THREE}=require('../yuz/dugum')(+(process.env.SV||1));const fs=require('fs'),cp=require('child_process');
const [out,kim,gor='on,uc,yan',w=300,h=400]=process.argv.slice(2),W=+w,Hh=+h,G=gor.split(','),K=kim.split(',');
const A={on:0,uc:.62,uc2:-.9,yan:1.45};const sw=W*G.length,sh=Hh*K.length,im=Buffer.alloc(sw*sh*3,205);
const nrm=(x,y,z)=>{const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]},L1=nrm(-.5,.55,.75),L2=nrm(.9,.15,.45);const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
K.forEach((q,row)=>{let k=JSON.parse(JSON.stringify(q[0]==='u'?KISILER.uret(+q.slice(1)):KISILER.liste[+q]||KISILER.bul(q)));if(process.env.EK)eval(process.env.EK);const H=KAFA.yap(k);H.canli=false;eval(process.env.JSH||'');for(let i=0;i<40;i++)H.tik(.05);const T=H.T,P=H.P,N=H.N,X=T.X;
const kol=new Float32Array(T.n*3);for(let v=0;v<T.n;v++){const x=X[v*3],y=X[v*3+1],z=X[v*3+2],m=KAFA.harita(x,y,z),u=Math.abs(m[0]-.5),vv=m[1];let c=[.80,.60,.50];const f=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t);
 const ya=y-(.0);// lips on the template
 const lx=Math.abs(x),ust=2.55-.34*(lx/2.1)**2*2.2-(lx<.35?.1*(1-lx/.35):0),alt=.42+.95*(lx/2.1)**2.4;if(z>9&&lx<2.15&&y<ust&&y>alt)c=[.70,.36,.34];
 const bh=.595+.012*Math.sin(Math.min(1,u/.13)*3.1);if(u>.035&&u<.118&&Math.abs(vv-bh)<.011-.05*Math.max(0,u-.08)&&z>4)c=f(c,[.2,.13,.1],.85);
 const hv=.745-.9*Math.max(0,u-.13);if((vv>hv&&u<.2)||(u>=.2&&vv>.40&&!(u<.29&&T.ada&&vv<.6&&lx>7.2)))c=[.2,.13,.1];
 kol[v*3]=c[0];kol[v*3+1]=c[1];kol[v*3+2]=c[2]}
G.forEach((g,col)=>{const a=A[g],ca=Math.cos(a),sa=Math.sin(a),D=68,yak=process.env.YAK?1.75:1,F=yak*Hh*D/27,cy=yak>1?6:6.2,zb=new Float32Array(W*Hh).fill(1e9),ox=col*W,oy=row*Hh;
 const pr=(x,y,z)=>{const xx=x*ca-(z-3)*sa,zz=x*sa+(z-3)*ca;const d=D-zz;return[W/2+xx/d*F,Hh/2-(y-cy)/d*F,d]},rot=(x,y,z)=>[x*ca-z*sa,y,x*sa+z*ca];
 const tri=(a,b,c,na,nb,nc,ka,kb,kc,fr)=>{const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.floor(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(Hh-1,Math.floor(Math.max(a[1],b[1],c[1])));const de=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(de>=0)return;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const l1=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/de,l2=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/de,l0=1-l1-l2;if(l0<-1e-4||l1<-1e-4||l2<-1e-4)continue;const d=l0*a[2]+l1*b[2]+l2*c[2],i=y*W+x;if(d>=zb[i])continue;let C;const n=nrm(l0*na[0]+l1*nb[0]+l2*nc[0],l0*na[1]+l1*nb[1]+l2*nc[1],l0*na[2]+l1*nb[2]+l2*nc[2]);if(fr){C=fr(l0,l1,l2);if(!C)continue}else C=[0,1,2].map(q=>l0*ka[q]+l1*kb[q]+l2*kc[q]);zb[i]=d;const d1=n[0]*L1[0]+n[1]*L1[1]+n[2]*L1[2],d2=Math.max(0,n[0]*L2[0]+n[1]*L2[1]+n[2]*L2[2]),s=.24+.12*n[1]+.8*Math.max(0,(d1+.15)/1.15)+.16*d2;const o=((y+oy)*sw+x+ox)*3;for(let q=0;q<3;q++)im[o+q]=Math.min(255,255*Math.pow(Math.min(1,C[q]*C[q]*s*1.15),.5))}};
 const S=new Array(T.n),R=new Array(T.n);for(let v=0;v<T.n;v++){S[v]=pr(P[v*3],P[v*3+1],P[v*3+2]);R[v]=rot(N[v*3],N[v*3+1],N[v*3+2])}
 for(let q=0;q<T.nq;q++){if(T.ada[q]>1)continue;const v=[0,1,2,3].map(i=>T.F[q*4+i]),c=v.map(i=>[kol[i*3],kol[i*3+1],kol[i*3+2]]);for(const[a,b,d]of[[0,1,2],[0,2,3]])tri(S[v[a]],S[v[b]],S[v[d]],R[v[a]],R[v[b]],R[v[d]],c[a],c[b],c[d])}
 // eyes
 for(const e of H.goz){const p=e.g.position,r=e.r,M=new THREE.Matrix4().makeRotationFromEuler(e.g.rotation),nu=48,nv=24,V=[];for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++){const t=j/nv*1.6,f=i/nu*6.28319,b=[Math.sin(t)*Math.cos(f),Math.sin(t)*Math.sin(f),Math.cos(t)],v=new THREE.Vector3(...b).applyMatrix4(M);V.push([pr(p.x+v.x*r,p.y+v.y*r,p.z+v.z*r),rot(v.x,v.y,v.z),b])}
  const re=b=>{const q=Math.hypot(b[0],b[1]);return q<.15?[.03,.03,.03]:q<.402?[.32,.2,.12].map(z=>z*(q>.36?.6:1)):[.86,.82,.79]};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const I=[j*nu+i,(j+1)*nu+i,(j+1)*nu+(i+1)%nu,j*nu+(i+1)%nu];for(const t of[[0,1,2],[0,2,3]]){const[a,b,c]=t.map(z=>V[I[z]]);tri(a[0],b[0],c[0],a[1],b[1],c[1],0,0,0,(l0,l1,l2)=>re([0,1].map(z=>l0*a[2][z]+l1*b[2][z]+l2*c[2][z])))}}}
})});
fs.writeFileSync(out+'.ppm',Buffer.concat([Buffer.from(`P6 ${sw} ${sh} 255\n`),im]));cp.execFileSync('python3',['-I','-c','import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=90)',out+'.ppm',out]);fs.unlinkSync(out+'.ppm');
