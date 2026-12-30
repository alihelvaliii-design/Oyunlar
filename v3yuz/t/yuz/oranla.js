// proportions of all fixed people (and generated ones) after shaping: node t/yuz/oranla.js [n generated]
const {KAFA,KISILER}=require('./dugum')(1),L=[...KISILER.liste,...Array.from({length:+process.argv[2]||0},(_,i)=>KISILER.uret(5000+i))],f=x=>x.toFixed(3);
console.log(L.map(k=>{const o=KAFA.oranlar(KAFA.sekillen(k.sekil));return k.id.padEnd(9)+k.cins+k.yas+' '+f(o.boy)+' '+f(o.alt)+' '+f(o.burun)}).join('\n'));
