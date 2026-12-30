p='src/sac.js';s=open(p,encoding='utf8').read()
o="for (const q of alt) q[5] = hz.get(ky(q[2], q[3], q[4])) || []; }"
assert s.count(o)==1
s=s.replace(o,"for (const q of alt) { q[5] = hz.get(ky(q[2], q[3], q[4])) || []; /* no hair in this cell: ask the cells around, else a dark spot stays on shaved skin */ for (let R = 1; R < 4 && !q[5].length; R++) for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) for (let c = -R; c <= R; c++) { const l = hz.get(ky(q[2] + a * 1.2, q[3] + b * 1.2, q[4] + c * 1.2)); if (l && q[5].length < 12) q[5] = q[5].concat(l); } } }")
open(p,'w',encoding='utf8').write(s)
