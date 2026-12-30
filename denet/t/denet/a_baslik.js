// title at times of day, shop, people list
module.exports=async o=>{const {pg,ev,fr,shot,yaz,bas,bek}=o,A=require('../ui/arac.js')(o);
yaz(await ev('KISILER.liste.map(k=>[k.id,k.ad,k.yas,k.cins,k.ten,k.is].join(" ")).join("\\n")'));
await ev('localStorage.clear();ISLETME.yeni();UI.menu()');await fr(8,.05);await bek(500);await shot('menu0');
yaz(await ev('Object.keys(ISLETME.D).join()+" "+ISLETME.D.saat'));
for(const s of [9,12.5,16.5,18.8,20.5]){await ev('ISLETME.D.saat='+s);await fr(20,.05);await shot('menu_'+s)}
await fr(1,.033);await shot('flk1');await fr(1,.033);await shot('flk2');
};
