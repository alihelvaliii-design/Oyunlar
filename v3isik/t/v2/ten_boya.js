// what lies on the skin must still be read: make-up, lipstick, redness, wet skin, foam; one person, brow and portrait distance
const fs=require('fs'),path=require('path');module.exports=async({ev,yaz,w,h})=>{const on=process.argv[4];await ev('document.querySelector("#ui")&&(document.querySelector("#ui").style.opacity=0)');
const cek=async(n)=>{const u=await ev(`(()=>{SAHNE.T.imlec=()=>null;V.kes={ust:0,alt:0,sol:0,sag:0};SAHNE.M.kafa.canli=false;const K=SAHNE.K;SAHNE.gorus(K.G[0].id,true);K.b2.set(0,5.6,4);SAHNE.M.kafa.g.localToWorld(K.b2);K.u2=95;K.f2=12;K.bak.copy(K.b2);K.a=K.a2;K.e=K.e2;K.u=K.u2;K.fov=K.f2;for(let i=0;i<10;i++){V.kes={ust:0,alt:0,sol:0,sag:0};SAHNE.adim(.03);}SAHNE.ciz(.01);return SAHNE.foto({w:${w},h:${h}}).toDataURL('image/png')})()`);fs.writeFileSync(path.join(__dirname,'../../../../o/'+on+n+'.png'),Buffer.from(u.split(',')[1],'base64'))};
for(const k of (process.env.KIM||'zeynep').split(',')){
await ev(`SAHNE.isKapa();SAHNE.isAc(KISILER.bul('${k}'),'makyaj',null,{tohum:3});for(let i=0;i<400;i++)SAHNE.T.yardim&&SAHNE.T.yardim(200)`);await cek(k+'_makyaj');
await ev(`SAHNE.isKapa();SAHNE.isAc(KISILER.bul('${k}'),'cilt',null,{tohum:3});SAHNE.M.makyaj.kizar(.4,.6,.03,.9);SAHNE.M.makyaj.kizar(.6,.41,.03,.9)`);await cek(k+'_kizar');
await ev(`SAHNE.M.kafa.U.uIslak.value=1`);await cek(k+'_islak');
await ev(`SAHNE.M.kafa.U.uIslak.value=0;SAHNE.M.makyaj.kopuk(.5,.25,.06,1);SAHNE.M.makyaj.kopuk(.42,.3,.05,1);for(let i=0;i<60;i++)SAHNE.T.yardim&&SAHNE.T.yardim(200)`);await cek(k+'_kopuk');yaz(k)}};
