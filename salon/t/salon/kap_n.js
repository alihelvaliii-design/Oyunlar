// capes with folds, no browser → o/n.jpg
const N = require('./n.js'); N(); const { execSync } = require('child_process'); V.q = 2; const L = [], o = __dirname + '/../../o/'; let i = 0;
for (const [kim, lod, poz] of [[3, 1, "koltuk"], [21, 1, "koltuk"]]) { const b = BEDEN.yap(KISILER.liste[kim], { lod }); b.poz('koltuk', { hemen: 1 }); b.onluk(true); b.tik(.05); if (poz === 'yatik') { b.poz('yatik', { hemen: 1 }); for (let q = 0; q < 90; q++) b.tik(.05); } const T = N.govde(b);
  for (const p of [[150, 150, 260], [-240, 130, 120]]) { const f = o + `n_${i++}.ppm`; N.ciz(T, { p, bak: [0, 65, 10], fov: 26 }, 420, 480, f); L.push(f); } }
execSync(`cd ${o}.. && python3 -I t/grid.py o/n.jpg 4 1 ${L.join(' ')}`);
