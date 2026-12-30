// Bakes the small portraits of everybody who can walk in (ISLETME.hepsiKisi) into src/portre.js. One command, in any tree: node t/pisir/portre.js
// Needs the page server (http://localhost:8127 = folder kuafor) and the modules yuz, sac, kas of that tree. KIM=mert,can CIK=/path/x.js bakes these, ADET=5 bakes only the first five (for a look), URL=… another address
const fs = require('fs'), path = require('path'), KOK = path.join(__dirname, '../..'), CIK = path.join(KOK, 'src/portre.js');
if (require.main === module) {
  const { spawnSync } = require('child_process'); spawnSync('python3', ['-I', 'build.py'], { cwd: KOK, stdio: 'inherit' }); const dal = /\/w\/[^/]+$/.exec(KOK), URL = process.env.URL || `http://localhost:8127${dal ? dal[0] : ''}/dev.html?q=2`;
  const r = spawnSync(path.join(KOK, 't/tar.sh'), ['timeout', '3000', 'node', 't/oyna.js', '320', '400', 'portre_', 't/pisir/portre.js'], { cwd: KOK, stdio: 'inherit', env: Object.assign({ DSF: '2' }, process.env, { URL }) }); process.exit(r.status || 0);
}
/** webp without the colour profile (600 letters each) */
function sade(u) { const b = Buffer.from(u.split(',')[1], 'base64'); let p = 12; while (p < b.length) { const t = b.toString('latin1', p, p + 4), n = b.readUInt32LE(p + 4), e = p + 8 + n + (n & 1); if (t === 'VP8 ' || t === 'VP8L') { const c = b.subarray(p, e), h = Buffer.from('RIFF0000WEBP'); h.writeUInt32LE(4 + c.length, 4); return 'data:image/webp;base64,' + Buffer.concat([h, c]).toString('base64'); } p = e; } return u; }
const max0 = i => Math.max(0, i);
module.exports = async ({ pg, ev, yaz }) => {
  await ev(`document.getElementById('ui').style.display='none';ISLER.L._portre={id:'_portre',ad:'',istek:()=>({}),kur:(M,i)=>({istek:i,bas:()=>false,surukle(){},birak(){},at(){},imlec:()=>null,kamera:()=>[{id:'on',bak:[0,7.2,2],yon:[.16,.02,1],uzak:86,fov:22,oran:.8}]})}`);
  const KIM = (process.env.KIM || '').split(',').filter(x => x), n = KIM.length || Math.min(+(process.env.ADET || 1e9), await ev('ISLETME.hepsiKisi().length')), L = {}, t0 = Date.now(); let bayt = 0;
  for (let i = -1; i < n; i++) { // -1: a trial with the first person, the background of the very first picture is still black
    const [id, s] = await pg.evaluate(async i => {
      const H_ = ISLETME.hepsiKisi(), k = JSON.parse(JSON.stringify(typeof i === 'string' ? H_.find(q => q.id === i) : H_[i])); SAHNE.isAc(k, '_portre', {}, {}); const M = SAHNE.M; if (M.sac && M.sac.geriTopla) M.sac.geriTopla(false); if (M.beden && M.beden.onluk) M.beden.onluk(false); M.kafa.canli = false; if (M.kafa.duygu) M.kafa.duygu('mutlu', .45); else M.kafa.ifade('gul', .2); if (SAHNE.S.__arka === undefined) { SAHNE.S.__arka = 1; SAHNE.S.background = new THREE.Color('#a9c0b8'); } const isikli = o => { let v = false; o.traverse(q => { if (q.isLight) v = true; }); return v; }; for (const c of SAHNE.S.children) if (c !== M.g && !isikli(c) && c.visible) c.visible = false;
      V.kes = { ust: 0, alt: 0, sol: 0, sag: 0 }; SAHNE.gorus('on', true); for (let j = 0; j < 12; j++) SAHNE.adim(.05); for (let j = 0; j < 60 && KAFA.hazirMi && !KAFA.hazirMi(); j++) await new Promise(o => setTimeout(o, 100)); V.kes = { ust: 0, alt: 0, sol: 0, sag: 0 }; SAHNE.gorus('on', true); SAHNE.adim(.02); SAHNE.ciz(0); const c = SAHNE.foto({ w: 640, h: 800 }), q = document.createElement('canvas'); q.width = 224; q.height = 280; const x = q.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 224, 280);
      let u; for (let w = .8; w > .15; w -= .05) { u = q.toDataURL('image/webp', w); if (u.length < 5300) break; } return [k.id, u]; // 5300 with the colour profile = 4700 without it: 142 people stay below 700 kB
    }, KIM[max0(i)] || max0(i)); if (i < 0) continue; L[id] = sade(s); bayt += L[id].length; if (i % 20 === 19) yaz(i + 1, Math.round((Date.now() - t0) / 1000) + ' s');
  }
  const f = process.env.CIK || CIK; fs.writeFileSync(f, '// small portraits, baked by t/pisir/portre.js. Owner: team ui\nconst PORTRE = {\n' + Object.entries(L).map(([k, v]) => JSON.stringify(k) + ':"' + v + '"').join(',\n') + '\n};\n'); yaz(n, 'portraits,', Math.round(bayt / 1024) + ' KB', f);
};
