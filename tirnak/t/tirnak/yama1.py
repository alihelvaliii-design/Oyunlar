import re
p='src/tirnak.js';s=open(p).read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# --- skin tone of the face for the hand
R("  // ================================================================ skin of the hand\n","""  // ================================================================ skin of the hand
  /** mean skin colour of the face pictures and the factor that brings the hand picture to it (measured by t/tirnak/ton.py) */
  const TON_EL = { gk1: [1.26, 1.14, 1.17], gk2: [1.21, 1.08, 1.02], gk3: [1.06, .91, .82], ge1: [.99, .94, .91], ge2: [1.17, .98, .87], ge3: [1.03, .83, .7], ok1: [1.15, .96, .99], ok2: [1, .78, .72], oe1: [1.03, .85, .82], oe2: [.89, .71, .62], yk1: [1.05, .89, .9], yk2: [1.08, 1.01, 1.06], ye1: [.8, .68, .69], ye2: [1.1, 1.17, 1.27], ak1: [1.89, 1.95, 1.84], aok: [1.53, 1.6, 1.53], ae1: [1.5, 1.36, 1.35] }, TON_YUZ = { gk1: 0xe8b6a0, gk2: 0xe3ad93, gk3: 0xd9a583, ge1: 0xd09879, ge2: 0xc68f70, ge3: 0xba8564, ok1: 0xdba790, ok2: 0xd39e82, oe1: 0xc48d70, oe2: 0xba8465, yk1: 0xd4a58f, yk2: 0xcf987a, ye1: 0xc59074, ye2: 0xb2795b, ak1: 0x885740, aok: 0x7b4d39, ae1: 0x6f4836 };
""")
R("uKoyu: { value: koyu ? 1 : 0 },","uKoyu: { value: koyu ? 1 : 0 }, uTir: { value: E.tir.map(n => new THREE.Vector2(n.hw, n.bed)) }, uEsit: { value: V3(...(TON_EL[k.ten] || TON_EL.gk1)) },")
R("uniform vec3 uTon,uSss;uniform float uYas,uDamar","uniform vec3 uTon,uSss,uEsit;uniform vec2 uTir[5];uniform float uYas,uDamar")
R("vec3 dt_=texture2D(uDetay,vUv).rgb;vec4 mk_=texture2D(uMik,vUv*OLC/2.);vec4 mg_=texture2D(uMik,vUv*OLC/7.3);","vec3 dt_=texture2D(uDetay,vUv).rgb;vec4 mk_=texture2D(uMik,vUv*OLC/1.25);vec4 mg_=texture2D(uMik,vUv*OLC/7.3);")
R("c_*=vec3(.95,.86,.82);c_*=mix(.87,1.06,mk_.r)*mix(.92,1.07,mg_.g);","c_=min(c_*uEsit,vec3(.92,.8,.7));c_*=mix(vec3(.9,.86,.84),vec3(1.04),mk_.r)*mix(vec3(.93,.88,.88),vec3(1.05,1.08,1.08),mg_.g);")
R("ro_=mix(.62,.47,mk_.r)","{float o_=vT.z>.5?1.:0.;int f_=int(clamp(floor(vT.x*5.),0.,4.));vec2 t_=f_==0?uTir[0]:f_==1?uTir[1]:f_==2?uTir[2]:f_==3?uTir[3]:uTir[4];float xh=(fract(min(vT.x*5.,4.9999))-.5)*3.4,z_=vT.y*2.4-.6,u_=min(1.,abs(xh))*.94,d1=(abs(xh)-1.)*t_.x,d2=t_.x*.8*(1.-sqrt(1.-u_*u_))-z_,d_=d1>0.&&d2>0.?length(vec2(d1,d2)):max(d1,d2);\nfloat k_=o_*(1.-smoothstep(t_.y-.12,t_.y+.12,z_));c_*=mix(vec3(1.),vec3(.42,.24,.2),k_*exp(-max(d_,0.)*max(d_,0.)/.0011)*.72);c_*=mix(vec3(1.),vec3(1.05,.86,.82),k_*(1.-smoothstep(.05,.3,d_))*.5);kuT_=k_*(1.-smoothstep(.02,.16,d_));}\nro_=mix(.62,.47,mk_.r)")
R("float ro_;vec4 tm_,kn_,kr_;\\n#define OLC","float ro_,kuT_=0.;vec4 tm_,kn_,kr_;\\n#define OLC")
R("e2=1.3/512./o,k=mk_.r;","e2=1.3/512./o,k=mk_.r;")
R("float o=OLC/2.,e2","float o=OLC/1.25,e2")
R("g+=g2*.0042*(.75+.7*uYas)*(1.-ts)*(1.-kb_)*(1.-smoothstep(45.,95.,length(vViewPosition)));","g+=g2*.0021*(.8+.8*uYas)*(1.-ts)*(1.-kb_)*(1.-smoothstep(45.,95.,length(vViewPosition)));")
R("envMapIntensity: .85 }), U = m.userData.U","envMapIntensity: .72 }), U = m.userData.U")
R("'elten1'","'elten2'")
R("const tenR = { g: '#dba78e', y: '#d3a48a', o: '#cd9a80', a: '#7a4b36' }[(k.ten || 'g')[0]], ko","const tenR = TON_YUZ[k.ten] || TON_YUZ.gk1, ko")
# --- surroundings that nails mirror: darker room, brighter windows
R("e.background = new THREE.Color('#8d877f');","e.background = new THREE.Color('#5b534b');")
R("k('#a8a29a', 1, 0, -5, 0, 16, 16);","k('#8a7466', .8, 0, -5, 0, 16, 16); k('#c9706b', .8, -5.5, 1.1, 6, 2.2, 2.6); k('#1f3b39', 1.2, 5.6, 1.4, 5.6, 3, 3); k('#d9b27a', 1.5, 6.6, 3.8, -4.6, 1, 1.6); k('#d9b27a', 1.5, 4.4, 3.8, -6.6, 1, 1.6);")
R("ENV = p.fromScene(e, .015)","ENV = p.fromScene(e, .008)")
# --- fold: the base mesh stays under the plate, a fine patch makes the fold
R("const kat = py + .05 * sin(min(1, d / .1) * 1.9) - max(0, d - .1) * .25,","const kat = py - .03 + max(0, d - .06) * .1 - max(0, d - .2) * .4,")
open(p,'w').write(s)
