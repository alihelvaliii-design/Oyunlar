// clothes: [HANGI=...] standing people from the front and the back
module.exports = async ({ pg, ev, fr, shot, yaz }) => { await pg.addScriptTag({ path: __dirname + '/yard.js' }); await ev('BEDEN.isit()'); await ev('DEN.kur()');
  const n = await ev(`(()=>{const t=performance.now();const A=Object.keys(BEDEN.HAZIR);let i=0;for(const h of A){const q=BEDEN.HAZIR[h],e=q.c==='e'||q.c==='h'&&i%2;const k=DEN.KIM.filter(k=>(k.cins==='e')==!!e)[i%8];DEN.koy(k,(i-A.length/2+.5)*62,0,i%2?.35:-.35,'ayakta',{},{kiyafet:h,lod:+'${process.env.LOD || 0}'});i++}
    DEN.koy(DEN.KIM[0],(i-A.length/2+.5)*62,0,.3,'ayakta',{},{kiyafet:'calisan'});return performance.now()-t})()`); yaz('ms', n, await ev('DEN.L.map(b=>b.ucgen.govde)'));
  await pg.waitForFunction('KAFA.hazirMi()'); await ev(`DEN.cam([0,118,760],[0,84,0],27)`); await ev('DEN.tik(.03)'); await fr(1, .01); await shot('a1'); await ev(`DEN.cam([0,118,-760],[0,84,0],27)`); await shot('a2'); yaz(await ev('SAHNE.R.info.render')); };
