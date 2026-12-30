// all wish texts: capitals, da/de, holes, children only for people old enough
const vm=require('vm'),g=require('./geo.js');console.log(vm.runInContext(`(()=>{const T=TIRNAK,o=[],A=new Set();let n=0,k=0;const bak=(s,w)=>{n++;if(/(^|[.?!…]\\s+)[a-zçğıöşü]/.test(s)||/[{}]|undefined|null|  /.test(s))o.push(w+': '+s)};
for(const t in T.SOZ)for(const q of T.SOZ[t])for(const c of T.OJE)for(const s of T.SEKIL)bak(T.doldur(q[0],{renk:c.ad.toLocaleLowerCase('tr'),renk2:'krem',sekil:s.ad.toLocaleLowerCase('tr'),sus:'inci'}),t);
const D=T.OJE.map(c=>c.ad.toLocaleLowerCase('tr')+' '+T.da(c.ad)).concat(T.SEKIL.map(c=>c.ad.toLocaleLowerCase('tr')+' '+T.da(c.ad)));
const ip=new Set();for(let s=1;s<9000;s++){const yas=20+s%60,q=T.istek(rasgele(s),{cins:s%9?'k':'e',yas},(s%10)/10);bak(q.soz,'istek');bak(q.ipucu,'ipucu');if(/İstenen:.*, [A-ZÇĞİÖŞÜ]/.test(q.ipucu.split('.')[0]))o.push(q.ipucu);if(/Kızım/.test(q.soz)&&yas<35)k++;ip.add(q.hedef.tur+' | '+q.soz+' | '+q.ipucu.split('. İk')[0])}
const I=[...ip];return n+' texts, faults '+o.length+' '+o.slice(0,5).join(' // ')+', young with child '+k+'\\n'+D.join(', ')+'\\n'+I.filter((x,i)=>i%Math.ceil(I.length/22)===0).join('\\n')})()`,g));
