module.exports=async o=>{const {pg,ev,fr,shot,yaz,bas,bek}=o,A=require('../ui/arac.js')(o);
await ev('localStorage.clear();ISLETME.yeni();UI.menu()');
for(const s of [9,16.5,18.5,20.5]){await ev('ISLETME.D.dk='+s*60);await A.sure(3);await fr(2);await shot('menu_'+s)}
const st=['duvar','zemin','koltuk','ayna','lamba','bitki','tabela','buyukluk'];
await ev('ISLETME.D.ilk.ders=1;ISLETME.D.ilk.basladi=1;ISLETME.D.dk=600');
for(let i=0;i<5;i++){await ev(`(()=>{const D=ISLETME.D;for(const k of ${JSON.stringify(st)})D.stil[k]=${i};D.koltuk=${[2,3,4,5,6][i]};D.sev=${[2,4,6,8,10][i]};D.dk=${[10,12,14,16,18.2][i]}*60;SALON.guncelle(D);UI.salon()})()`);await A.sure(1);await fr(2);await shot('bos'+i)}
await ev('ISLETME.D.para=90000');await ev('ISLETME.D.gun=8');
await A.git('[data-b=gunAc]');await A.bekle('ISLETME.sira.length>2',300);await A.sure(8);await shot('dolu1');await fr(1);await shot('dolu1b');await A.sure(30);await shot('dolu2');
};
