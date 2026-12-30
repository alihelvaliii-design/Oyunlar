p='src/salon.js'; s=open(p,encoding='utf8').read()
a="if (!V.q) KALIN *= .42;"
assert s.count(a)==1; s=s.replace(a,"if (!V.q) KALIN *= .32;"); open(p,'w',encoding='utf8').write(s)
p='src/halk.js'; s=open(p,encoding='utf8').read()
a="if (b.bak) b.bak(null); if (!await b.yuru([v3(x - 900, z - 20)], 112) || q.olu) return; if (!await sor(q, R.a(4, 12))) return; }"
assert s.count(a)==1
s=s.replace(a,"""if (b.bak) b.bak(null);
      if (R() < .55) { /* or goes on past the shop, looks in, and comes back later */ const z2 = zf - 118, u = W / 2 + 560; if (!await b.yuru([v3(x + 60, z2), v3(-20, z2)], 100) || q.olu) return; if (b.bak && R() < .7) b.bak(new THREE.Vector3(0, 130, zf + 60)); if (!await b.yuru([v3(120, z2), v3(u, z2)], 104) || q.olu) return; if (b.bak) b.bak(null); if (!await sor(q, R.a(8, 18))) return; b.g.rotation.y = -PI / 2; if (!await b.yuru([v3(x - 700, z2 - 8)], 108) || q.olu) return; }
      else if (!await b.yuru([v3(x - 900, z - 20)], 112) || q.olu) return; if (!await sor(q, R.a(4, 12))) return; }""")
open(p,'w',encoding='utf8').write(s)
