f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("  const F_DERIN = `","""  /* the bun: a coiled roll with the shader of the hair. aT along the strands, aU (across in ribbon units, cm along, light in the grooves) */
  const V_TOP = `#include <common>
#include <shadowmap_pars_vertex>
${G_CEV}uniform vec3 uTC;uniform vec4 uTD;attribute vec3 aT,aU;
varying vec3 vT,vN,vVw,vC,vAm,vSp;varying vec4 vD,vS;varying vec2 vU;varying float vAl,vGr,vBo;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 T=normalize(normalMatrix*aT),N=normalize(normalMatrix*normal),V=normalize(-mv.xyz);vT=T;vN=N;vVw=V;vU=aU.xy;vC=uTC*(.9+.1*aU.z);vGr=uTD.a;vD=vec4(uTD.rgb,0.);vAl=1.;vBo=30.;
float ao=aU.z*mix(.6,1.,smoothstep(-.6,.5,inverseTransformDirection(N,viewMatrix).y));vS=vec4(.3,.62,ao,.2);vAm=cevre(inverseTransformDirection(N,viewMatrix),1.)*ao;vSp=cevre(inverseTransformDirection(reflect(-V,normalize(V-T*dot(T,V)+N*.35)),viewMatrix),mix(.42,.18,uTD.r))*ao;
vec3 transformedNormal=N;vec4 worldPosition=modelMatrix*vec4(position,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*mv;}`;
  const topuzGeo = (() => { let g; return () => { if (g) return g; const A = 44, B_ = 22, R = 1.72, r0 = 1.5, p = [], t = [], u = [], ix = [], yer = (a, b, o) => { const y = 3 * b - 2 * a, k = 1 - .13 * pow(abs(cos(y / 2)), 9), r = r0 * k * (1 + .05 * sin(a * 2 + 1)), q = R + r * cos(b); o[0] = q * cos(a); o[1] = q * sin(a); o[2] = r * sin(b) * .96; o[3] = k; return o; }, o1 = [0, 0, 0, 0], o2 = [0, 0, 0, 0]; for (let j = 0; j <= B_; j++) for (let i = 0; i <= A; i++) { const a = i / A * TAU, b = PI + j / B_ * TAU; yer(a, b, o1); p.push(o1[0], o1[1], o1[2]); const k = o1[3]; yer(a + .01, b + .01 * 2 / 3, o2); const l = hypot(o2[0] - o1[0], o2[1] - o1[1], o2[2] - o1[2]); t.push((o2[0] - o1[0]) / l, (o2[1] - o1[1]) / l, (o2[2] - o1[2]) / l); u.push((b - a * 2 / 3) * r0 * 2.6, a * 2.9 + 4, clamp((k - .87) / .1) * .5 + .5); if (j < B_ && i < A) { const c = j * (A + 1) + i; ix.push(c, c + 1, c + A + 2, c, c + A + 2, c + A + 1); } } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(t, 3)); g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }; })();
  const F_DERIN = `""")
d(" al=(al-.5)/max(fwidth(al),.02)+.5;if(al<.12)discard;"," #ifdef TOPUZ\n al=1.;\n #endif\n al=(al-.5)/max(fwidth(al),.02)+.5;if(al<.12)discard;")
d("    let BG = null; function bagla() {","""    /** the coiled roll of a bun: grows with the winding, takes the mean colour and wetness of the hair */
    let TZ = null; function topuzGun() {
      const t = TP.find(t => t.tur === 'topuz'), k = !t ? 0 : t.sar === undefined ? 1 : t.sar; if (k < .03) { if (TZ) TZ.visible = false; return; }
      if (!TZ) { const m = mk(V_TOP, F_ANA, { TOPUZ: 1 }, { side: 0 }); m.uniforms = Object.assign(m.uniforms, { uTC: { value: v3(0, 0, 0) }, uTD: { value: new THREE.Vector4() } }); if (U.uCevVar.value) { m.uniforms.uCev.value = U.uCev.value; m.uniforms.uCevVar.value = 1; if (U.uCev.value.encoding === THREE.RGBEEncoding) m.defines.CEV_RGBE = 1; } TZ = S.tz = new THREE.Mesh(topuzGeo(), m); TZ.castShadow = TZ.receiveShadow = true; S.mats.push(m); g.add(TZ); }
      TZ.visible = true; const c = [0, 0, 0, 0], h = [0, 0, 0], n = G * 6; for (let i = 0; i < G; i++) for (let b = 9; b < 21; b += 2) { const o = (b * G + i) * 4; for (let e = 0; e < 4; e++) c[e] += dR[o + e] / 255 / n; for (let e = 0; e < 3; e++) h[e] += dD[o + e] / 255 / n; } TZ.material.uniforms.uTC.value.set(c[0], c[1], c[2]); TZ.material.uniforms.uTD.value.set(h[0], h[1], h[2], c[3]);
      const bu = (t.R || 2.5) / 2.5 * lerp(.42, 1, sqrt(k)) * lerp(.9, 1.06, Z.kalin); TZ.scale.setScalar(bu); TZ.position.set(t.p[0] + t.n[0] * 1.15 * bu, t.p[1] + t.n[1] * 1.15 * bu, t.p[2] + t.n[2] * 1.15 * bu); TZ.lookAt(0, 0, 0); TZ.quaternion.setFromUnitVectors(v3(0, 0, 1), v3(...t.n));
    } S.topuzGun = topuzGun;
    let BG = null; function bagla() {""")
d("TZ.lookAt(0, 0, 0); ","")
d("kirli = true; } else S.uyan(2); };","kirli = true; } else S.uyan(2); if (S.mats) topuzGun(); };")
d("uTC: { value: v3(0, 0, 0) }","uTC: { value: v3(0, 0, 0) }")
# the strands of a bun lie inside the roll
d("const R = t.R || 2.5, m = (t.m || 1.65) * (.55 + .45 * rr)","const R = (t.R || 2.5) * .62, m = (t.m || 1.36) * (.55 + .45 * rr)")
d("hh = 1.75 + m * sin(ph) * .95 * gir;","hh = 1.2 + m * sin(ph) * .95 * gir;")
open(f,'w').write(s)
