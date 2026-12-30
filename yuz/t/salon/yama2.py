f='src/salon.js';s=open(f).read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
# writing on the window: soft edged letters in the glass mesh, below the transom, dark halo for reading
R("yer_([(a + b) / 2, 176, -8], 0, () => resim('camyazi', min(180, (b - a) * .7), min(180, (b - a) * .7) * .357, { r: .3, e: .25 }));",
  "altina(CAMK, () => yer_([(a + b) / 2, 163, 1.4], 0, () => resim('camyazi', min(214, (b - a) * .86), min(214, (b - a) * .86) * .357, { r: .3, e: .5 })));")
R("""x.clearRect(-2, -2, w + 4, hh + 4); yaz('saç · kaş · makyaj', w / 2, 38, 36, '#f5e9c9', FONT, 'center', 'italic'); yaz('manikür · cilt bakımı', w / 2, 84, 32, '#f5e9c9', FONT, 'center', 'italic'); yaz('09.00 – 19.00', w / 2, 128, 26, '#f5e9c9', FONT); });""",
"""x.clearRect(-2, -2, w + 4, hh + 4); for (const g of [1, 1, 0]) { x.shadowColor = g ? 'rgba(8,16,16,.9)' : 'transparent'; x.shadowBlur = g ? 9 * N / 1024 : 0; yaz('saç · kaş · makyaj', w / 2, 38, 42, '#fff4d6', FONT, 'center', 'italic bold'); yaz('manikür · cilt bakımı', w / 2, 86, 36, '#fff4d6', FONT, 'center', 'italic bold'); yaz('09.00 – 19.00', w / 2, 130, 28, '#ffe2a0', FONT, 'center', 'bold'); } });""")
R("""al*=t.rgb*t.rgb*(t.rgb*.305+.695);if(t.a<.4)discard;}""","""al*=t.rgb*t.rgb*(t.rgb*.305+.695);
#ifdef CAM
if(t.a<.01)discard;yz_=t.a;
#else
if(t.a<.4)discard;
#endif
}""")
R("float L=vM.x,ro=","float yz_=-1.,L=vM.x,ro=")
R("gl_FragColor=vec4(c*uPoz,clamp(fr*.6+vA*.35,0.,1.));","gl_FragColor=vec4(c*uPoz,clamp(fr*.6+vA*.35,0.,1.));if(yz_>=0.){float a_=clamp(yz_*1.15,0.,1.);gl_FragColor=vec4(al*(E*.55+e)*uPoz*a_,a_);}")
# title: always a bright late afternoon
R("if (hazir && 0)","",0)
R("if (saat != null) sa = saat; U.uT","if (saat != null) sa = md === 'vitrin' ? 15.6 : saat; U.uT")
R("get olcu() { return { W: B.W, D: B.D, H: B.H }; }","get olcu() { return { W: B.W, D: B.D, H: B.H, cam: B.cam, kasa: B.kasa }; }")
R("const hv = hava || havaOf(DUR.gun), yg","const vt = md === 'vitrin', hv = vt ? 'gunes' : hava || havaOf(DUR.gun), yg")
R("const g2 = (.92 * k * d + .03);","if (vt) { gk('uGunesR', 3.1, 2.5, 1.75); gk('uGokR', .42, .62, .98); gk('uUfuk', 1.05, .98, .86); } const g2 = (.92 * k * d + .03);")
open(f,'w').write(s)
