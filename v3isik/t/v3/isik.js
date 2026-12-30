// VAR=file.js exports a list of code texts, each is run and all views are drawn again (suffix 0, 1, …)
// light sheets: KIM=5:kas,melis:makyaj:ak1 (person:job:skin) GOR=ipcya (i bench camera as it is, p portrait, c three quarter, y side, d = other three quarter, b eye) JS=code at the start, JS2=code after opening (H = head). → o/<prefix><person>_<job>_<view>.png
const fs=require('fs'),path=require('path');
module.exports=async({pg,ev,yaz,w,h})=>{const on=process.argv[4],E=process.env;
await ev('document.querySelector("#ui")&&(document.querySelector("#ui").style.opacity=0);0');if(E.JS)await ev(E.JS+';0');
for(const q of (E.KIM||'5:kas').split(',')){const [id,is='kas',ten]=q.split(':'),s=isNaN(id)?`KISILER.bul('${id}')`:+id<142?`KISILER.liste[${id}]`:`KISILER.uret(${id})`;
await ev(`(()=>{let k=JSON.parse(JSON.stringify(${s}||KISILER.liste[5]));${ten?`k.ten='${ten}';`:''}SAHNE.isKapa();SAHNE.isAc(k,'${is}',null,{tohum:2});SAHNE.T.kilavuz=false;SAHNE.T.imlec=()=>null;const H=window.H=SAHNE.M.kafa;H.canli=false;${E.JS2||''}})();0`);
await ev('new Promise(ok=>{const f=()=>KAFA.hazirMi()?ok():setTimeout(f,50);f()})');
const VR=E.VAR?require(path.resolve(E.VAR)):[''];for(let vi=0;vi<VR.length;vi++){if(VR[vi])await ev('(()=>{'+VR[vi]+'})();0');for(const g of (E.GOR||'i').split('')){const u=await ev(`(()=>{SAHNE.gorus(SAHNE.K.G[0].id,true);const K=SAHNE.K,g='${g}',ko=(x,y,z,u,f,a)=>{K.b2.set(x,y,z);H.g.localToWorld(K.b2);K.u2=u;K.f2=f;K.a2+=a;};if(g!=='i'){if(g==='b')ko(-2.9,7.8,9,60,9,0);else ko(0,3.2,2,95,20,g==='c'?-.6:g==='d'?.6:g==='y'?-1.3:0);}K.bak.copy(K.b2);K.a=K.a2;K.e=K.e2;K.u=K.u2;K.fov=K.f2;for(let i=0;i<12;i++)SAHNE.adim(.03);K.a=K.a2;K.e=K.e2;SAHNE.ciz(.01);SAHNE.ciz(.01);SAHNE.ciz(.01);return SAHNE.foto({w:${w}*V.dpr,h:${h}*V.dpr}).toDataURL('image/png')})()`);
fs.writeFileSync(path.join(__dirname,'../../../../o/'+on+q.replace(/:/g,'-')+'_'+g+(E.VAR?vi:'')+'.png'),Buffer.from(u.split(',')[1],'base64'))}}}yaz('q',await ev('V.q'),await ev('V.dpr'))};
