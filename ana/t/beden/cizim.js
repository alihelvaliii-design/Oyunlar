// writes the baked cape as raw floats for cizim.py
const { BEDEN } = require('../pisir/dunya.js'), q = BEDEN.ic.onlukVeri(), fs = require('fs'); for (const L of ['K', 'E']) fs.writeFileSync(__dirname + '/../../o/cape' + L + '.bin', Buffer.from(q.L[L].X.buffer, q.L[L].X.byteOffset, q.L[L].X.length * 4)); console.log(q.na, q.nr);
