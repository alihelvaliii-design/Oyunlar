p='src/isik.js';s=open(p,encoding='utf8').read()
def r(a,b):
    global s;assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
r("""  // ---------------------------------------------------------------- shadows: the wider""","""  // ---------------------------------------------------------------- close shadows (face, hair, hands): the depth picture is boiled down to a small one that holds mean and spread of the depth, softly blurred. Few filtered looks at it give a clean edge without dots, as wide as a big window makes it. shadow.radius < 0 tells the shader; the whole salon keeps the plain depth picture
  const YUM = { n: 256, c: .46, s: 28.75 }; let yumT = null; /* c, s: depth where faces are = 0, 1 = 8 cm (halves are finest round 0) */
  const yumOlur = () => R.capabilities.isWebGL2 && !!(R.getContext().getExtension('EXT_color_buffer_float') || R.getContext().getExtension('EXT_color_buffer_half_float'));
  function yumKur() {
    if (!yumOlur()) return; const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false }, n = YUM.n = V.q ? 384 : 256, k = key.shadow.mapSize.x / n, a = Math.round(k), u = x => ({ value: x }), T = yumT = { a: new THREE.WebGLRenderTarget(n, n, o), b: new THREE.WebGLRenderTarget(n, n, o), ham: null, cam: new THREE.Camera(), sc: new THREE.Scene(), acik: false }; T.a.texture.generateMipmaps = T.b.texture.generateMipmaps = false;
    T.kucuk = yap(`#include <packing>\\nuniform sampler2D tR;uniform float uT;void main(){vec2 m=vec2(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){float v=(unpackRGBAToDepth(texture2D(tR,vUv+(vec2(float(i),float(j))-1.5)*uT))-${YUM.c})*${YUM.s};m+=vec2(v,v*v);}gl_FragColor=vec4(m*.0625,0.,1.);}`, { tR: u(null), uT: u(a / 4 / key.shadow.mapSize.x) });
    T.yay = yap(`uniform sampler2D tR;uniform vec2 uT;void main(){vec2 m=texture2D(tR,vUv).xy*.2270270+(texture2D(tR,vUv+uT*1.3846).xy+texture2D(tR,vUv-uT*1.3846).xy)*.3162162+(texture2D(tR,vUv+uT*3.2308).xy+texture2D(tR,vUv-uT*3.2308).xy)*.0702703;gl_FragColor=vec4(m,0.,1.);}`, { tR: u(null), uT: u(new THREE.Vector2()) });
    T.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); T.q.frustumCulled = false; T.sc.add(T.q); const asil = R.shadowMap.render, sh = key.shadow;
    R.shadowMap.render = function (L, s, c) {
      const yeni = L.length && R.shadowMap.enabled && (R.shadowMap.autoUpdate || R.shadowMap.needsUpdate); if (!yeni || !L.includes(key)) return asil.call(this, L, s, c); if (sh.map === T.b) sh.map = T.ham; asil.call(this, L, s, c); T.ham = sh.map; if (!T.acik || !T.ham) return;
      const h = R.getRenderTarget(), z = R.shadowMap.autoUpdate, ac = R.autoClear; R.shadowMap.autoUpdate = false; R.autoClear = false; const g = (m, t) => { T.q.material = m; R.setRenderTarget(t); R.render(T.sc, T.cam); };
      T.kucuk.uniforms.tR.value = T.ham.texture; g(T.kucuk, T.a); const y = T.yay.uniforms, w = YUM.gen * n / 256; y.tR.value = T.a.texture; y.uT.value.set(w / n, 0); g(T.yay, T.c || (T.c = T.a.clone())); y.tR.value = T.c.texture; y.uT.value.set(0, w / n); g(T.yay, T.b); sh.map = T.b; R.setRenderTarget(h); R.shadowMap.autoUpdate = z; R.autoClear = ac;
    };
  } YUM.gen = 1.5;
  // ---------------------------------------------------------------- shadows: the wider""")
r("""#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
{vec2""","""#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
if(shadowRadius<0.){vec3 sx_=dFdx(shadowCoord.xyz),sy_=dFdy(shadowCoord.xyz);float de_=sx_.x*sy_.y-sx_.y*sy_.x;vec2 eg_=abs(de_)>1e-14?vec2(sy_.y*sx_.z-sx_.y*sy_.z,sx_.x*sy_.z-sy_.x*sx_.z)/de_:vec2(0.);
float w_=-shadowRadius,z_=(shadowCoord.z-${YUM.c})*${YUM.s};shadow=0.;for(int i=0;i<4;i++){vec2 o=(i==0?vec2(.38,.92):i==1?vec2(-.92,.38):i==2?vec2(-.38,-.92):vec2(.92,-.38))*w_,m=texture2D(shadowMap,shadowCoord.xy+o).xy;float d=z_+clamp(dot(o,eg_),-.006,.006)*${YUM.s}-m.x-.02,s2=max(m.y-m.x*m.x,.0006);shadow+=d<=0.?1.:smoothstep(.12,1.,s2/(s2+d*d));}shadow*=.25;}
else{vec2""")
r("key.shadow.normalBias = sal","if (yumT) { yumT.acik = !sal; if (!sal) key.shadow.radius = -.75 / (2 * w); } key.shadow.normalBias = sal")
r("S.add(key, key.target, dolgu, dolgu.target, rim, rim.target); mod('yuz');","S.add(key, key.target, dolgu, dolgu.target, rim, rim.target); yumKur(); mod('yuz');")
r("golgeKur(); R.toneMapping","golgeKur(); R.toneMapping")
open(p,'w',encoding='utf8').write(s)
