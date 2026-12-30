module.exports=async({pg,ev,fr,shot,yaz})=>{await fr(30);const cd=await pg.context().newCDPSession(pg);
const tp=(t,x,y)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,id:1}]});
const kas=()=>ev(`(()=>{const M=SAHNE.M,S=M.kas.S,C=SAHNE.C,v=new THREE.Vector3();let n=0,sx=0,sy=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<S.n;i++){if(S.yok[i]||S.L[i]<.05||S.tur[i]===2)continue;n++;if(S.X[i*3]>0){v.fromArray(S.M.at.iP.array,i*3).applyMatrix4(M.kafa.g.matrixWorld).project(C);const x=(v.x+1)/2*V.w,y=(1-v.y)/2*V.h;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}return{n,x0,x1,y0,y1}})()`);
yaz('aletler gorunen',await ev(`[...document.querySelectorAll('.alg .at')].filter(e=>e.offsetParent).map(e=>e.innerText.replace(/\\n/g,' '))`));
const AL=(process.env.AL||'ip').split(',');
let k=await kas();yaz('kas',k);await shot('a');
const cx=(k.x0+k.x1)/2,cy=(k.y0+k.y1)/2;await tp('touchStart',cx,cy);await fr(4);
yaz('parmak',[cx,cy],'uc',await ev(`(()=>{const i=SAHNE.T.imlec();if(!i)return 0;const p=i.p.clone().project(SAHNE.C);return[(p.x+1)/2*V.w,(1-p.y)/2*V.h]})()`));await shot('b');await tp('touchEnd');await fr(5);
for(const al of AL){await ev(`SAHNE.T.alet='${al}'`);await fr(3);const n0=(await kas()).n;const off=+(await ev('0'));
 for(let r=0;r<6;r++){const y=k.y0+(k.y1-k.y0)*(r/5),of=Math.max(12,Math.min(60,y*.5));await tp('touchStart',k.x0-4,y+of);await fr(1);for(let s=1;s<=8;s++){await tp('touchMove',k.x0+(k.x1-k.x0+8)*s/8,y+of);await fr(1)}await tp('touchEnd');await fr(1);await ev('for(let i=0;i<20;i++)SAHNE.adim(.033)')}
 yaz(al,n0,'->',(await kas()).n);await shot('c_'+al)}
};
