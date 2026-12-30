// close pictures: LI=person:wish:finished(0|1):views joined by + ; YAK=zoom  JS=extra (n = nails)
module.exports=async({ev,shot,yaz,bek,pg})=>{const e=process.env;let c=0;for(const s of e.LI.split(',')){const [k,tur,y,g]=s.split(':');
yaz(await ev(`(()=>{const k=KISILER.liste[${k}],m=ISLER.get('tirnak');let q=null;for(let s=1;s<3000;s++){q=m.istek(rasgele(s),k,.7);if(q.hedef.tur==='${tur}')break}window.TT=SAHNE.isAc(k,'tirnak',q,{tohum:+'${e.TOHUM||3}',zor:.4,kolay:.6});${y==='1'?'TT.yardim();':''}return [k.ad,k.yas,k.ten,q.hedef.sekil,q.hedef.renk].join(' ')})()`));for(let i=0;i<4;i++){await ev('for(let i=0;i<6;i++)SAHNE.adim(.05)');await bek(350)}
await pg.addStyleTag({content:'#ui{opacity:0!important}'});if(e.JS)yaz(await ev(e.JS));
for(const v of g.split('+')){await ev(`V.kes={ust:0,alt:0,sol:0,sag:0};SAHNE.gorus('${v}',true);SAHNE.K.yak=${/el|dort/.test(v)?1:e.YAK||.62};for(let i=0;i<25;i++)SAHNE.adim(.05)`);await shot(String.fromCharCode(97+c++)+k+tur+'_'+v)}}};
