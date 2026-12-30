// necks close up without the cape: KIM=a,b  BAK=y  UZ=distance
module.exports = async ({ pg, ev, fr, shot, yaz }) => {
  await ev(`document.getElementById('ui').style.display='none';ISLER.L._p={id:'_p',ad:'',istek:()=>({}),kur:(M,i)=>({istek:i,bas:()=>false,surukle(){},birak(){},at(){},imlec:()=>null,kamera:()=>[{id:'on',bak:[0,${process.env.BAK || -3},2],yon:[.16,.02,1],uzak:${process.env.UZ || 45},fov:22,oran:.8}]})}`);
  const V_ = (process.env.VAR || '0').split(',');
  for (const id of process.env.KIM.split(',')) {
    await pg.evaluate(async id => { const k = JSON.parse(JSON.stringify(ISLETME.hepsiKisi().find(q => q.id === id))); SAHNE.isAc(k, '_p', {}, {}); const M = SAHNE.M; M.sac && M.sac.geriTopla && M.sac.geriTopla(false); M.beden.onluk(false); M.kafa.canli = false; SAHNE.gorus('on', true); for (let j = 0; j < 12; j++) SAHNE.adim(.05); for (let j = 0; j < 60 && !KAFA.hazirMi(); j++) await new Promise(o => setTimeout(o, 100)); }, id);
    for (const v of V_) { await ev(`{const M=SAHNE.M;M.kafa.mesh.visible=${v}!==1;M.beden.mesh.visible=${v}!==2;M.sakal&&(M.sakal.g.visible=${v}===0)}`); await shot(id + v); }
  }
};
