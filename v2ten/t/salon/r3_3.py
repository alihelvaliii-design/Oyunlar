p='src/halk.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("  let kasaDolu = null;\n","""  let kasaDolu = null, kapiDolu = null, kapiT = 0, kapiG = false;
  /** one person at a time goes through the door: the others wait where they are */
  async function kapiAl(p, no) { let n = 0; while (kapiDolu && kapiDolu !== p && n++ < 16) { await bekle(p, .35); if (!taze(p, no)) return false; } kapiDolu = p; kapiT = 10; kapiG = false; return true; }
  function kapiBak(dt) { const p = kapiDolu; if (!p) return; const d = uz2(p.b.g.position, SALON.yer('kapi').p); if (d < 60) kapiG = true; if (p.olu || (kapiT -= dt) < 0 || kapiG && d > 88) kapiDolu = null; }
  /** two who walk close together: the one behind goes slower */
  function yavas(p) { if (!p.b.yuruyor) return 1; const a = p.b.g.position, y = p.b.g.rotation.y; for (const q of P.values()) { if (q === p || q.oturdu) continue; const b = q.b.g.position, x = b.x - a.x, z = b.z - a.z, d = hypot(x, z); if (d > 74 || d < 1 || (x * sin(y) + z * cos(y)) / d < .35) continue; if (q.b.yuruyor && (cos(q.b.g.rotation.y - y) < -.2)) continue; if ((p.yvT = (p.yvT || 0) + ZA) < 2.4) return .3; return 1; } p.yvT = 0; return 1; }
""")
d("p.yeni = false; await git(p, SALON.yer('kapi').p);","p.yeni = false; if (!await kapiAl(p, no)) return; await git(p, SALON.yer('kapi').p);")
d("    await git(p, SALON.yer('kapi').p, o.kizgin ? 142 : 0);","    if (!await kapiAl(p, no)) return; await git(p, SALON.yer('kapi').p, o.kizgin ? 142 : 0);")
d("p.b.tik(dt * 2); } else p.b.tik(dt);","p.b.tik(dt * 2); } else p.b.tik(dt * yavas(p));")
d("    const G = [], az = V.q === 0; bez ^= 1;","    kapiBak(dt); const G = [], az = V.q === 0; bez ^= 1;")
open(p,'w',encoding='utf8').write(s)
