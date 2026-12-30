await dok(343,374);await bek(300);
await ev(`(()=>{const D=ISLETME.D;D.sev=3;const L=KISILER.liste.filter(k=>k.cins==='k'),q=ISLETME.sira[0];const c=[];for(let s=1;s<40;s++){const k=L[s%L.length],z=ISLER.get('tirnak').istek(rasgele(s),k,.3);c.push(s+' '+k.id+' '+z.baslik+' | '+z.soz+' '+JSON.stringify(z.hedef).slice(0,160));}window.CC=c})()`);yaz((await ev('CC')).join('\n'));
