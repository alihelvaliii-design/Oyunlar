yaz('tepsi',await ev(`[...document.querySelectorAll('.alg .at')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return e.innerText.replace(/\\n/g,' ')+'@'+Math.round(r.x)})`));
await resim('0');await al('Ağda');await dur('ağda seçildi');await resim('1');
const a=await yer(-.7,1.9),b=await yer(.7,1.9),a2=await yer(-.6,1.5),b2=await yer(.6,1.5);
await cek([a,b,b2,a2],5);await dur('sürdü');await resim('2');
await dok(await yer(0,1.7));await ad(8);await resim('3');await dur('dokundu');
const m=await yer(0,1.7);await cek([git(m,-30,0),git(m,30,4),git(m,-30,0)],5);await dur('ovdu');await resim('4');
await cek([m,git(m,120,-20)],5,{ara:'5'});await ad(12);await resim('6');await ad(12);await resim('7');await ad(60);await resim('8');await dur('çekti');
