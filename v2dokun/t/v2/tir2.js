module.exports=async({pg,ev,fr,shot,yaz})=>{const cd=await pg.context().newCDPSession(pg),tp=(t,x,y)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,id:1}]});
await ev('for(let i=0;i<60;i++)SAHNE.adim(.033)');await fr(2);
for(const a of ['oje','torpu','pamuk']){await ev(`SAHNE.T.alet='${a}';for(let i=0;i<30;i++)SAHNE.adim(.033)`);await fr(1);
const p=[222,524];
await tp('touchStart',p[0],p[1]);await ev('for(let i=0;i<4;i++)SAHNE.adim(.033)');await pg.waitForTimeout(90);await ev('for(let i=0;i<6;i++)SAHNE.adim(.033)');await tp('touchMove',p[0]+4,p[1]+6);await ev('for(let i=0;i<4;i++){SAHNE.adim(.033);SAHNE.ciz(.033)}');
yaz(a,p,await ev(`(()=>{const i=SAHNE.T.imlec();if(!i)return['imlec yok',SAHNE.is_()];const v=i.p.clone().project(SAHNE.C);return[SAHNE.is_(),+Math.hypot((v.x+1)/2*V.w-${p[0]+4},(1-v.y)/2*V.h-${p[1]+6}).toFixed(1)]})()`));await shot(a);await tp('touchEnd');await ev('for(let i=0;i<8;i++)SAHNE.adim(.033)');await pg.waitForTimeout(350)}};
