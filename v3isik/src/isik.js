// ISIK: lights, environment, soft shadows, exposure, film (tone curve, bloom, depth of field, grading). Owner: team yuz
// Light of a portrait studio inside a salon: one big soft window at the front left, warm room, weak rim. q2 all of it, q1 without depth of field, q0 draws straight to the screen with the same tone curve
const ISIK = (() => {
  let R, S, key, dolgu, rim, simdi = 'yuz', saat = 11, kat = 1, poz = 1.02, post = null, kare = 0, aktif = false; const _bg = new THREE.Color(), ENV = {}, v3 = (x, y, z) => new THREE.Vector3(x, y, z), AY = { ana: 1, yon: [-.74, .5, .66], dol: .12, rim: .28, oda: .85, pen: 3.6, tav: 1.3, sag: 1.1, alt: .62, poz: 1.05 };
  // ---------------------------------------------------------------- tone curve (straight in the middle, soft shoulder: skin keeps its colour in the light), the same text in every material (no post) and in the last pass (post)
  const TON = `
vec3 egri_(vec3 x){const float a=1.02,m=.2,l=.42,c=1.22;const float l0=(1.-m)*l/a,S0=m+l0,S1=m+a*l0,C2=a/(1.-S1);vec3 w0=1.-smoothstep(vec3(0.),vec3(m),x),w2=step(vec3(m+l0),x),w1=1.-w0-w2;return m*pow(max(x,1e-6)/m,vec3(c))*w0+(m+a*(x-m))*w1+(1.-(1.-S1)*exp(-C2*(x-S0)))*w2;}
vec3 film_(vec3 x){x=max(x,0.);float L=dot(x,vec3(.2126,.7152,.0722));vec3 a=egri_(x),b=x*(egri_(vec3(L)).x/max(L,1e-5));b=b/max(1.,max(b.r,max(b.g,b.b)));vec3 c=mix(a,b,.3);float k=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(k),c,mix(.86,.97,smoothstep(.1,.7,k)));return clamp(c*mix(vec3(.985,1.,1.02),vec3(1.008,1.,.985),smoothstep(.05,.7,k)),0.,1.);}
`;
  // ---------------------------------------------------------------- close shadows (face, hair, hands): the depth picture is boiled down to a small one that holds mean and spread of the depth, softly blurred. Few filtered looks at it give a clean edge without dots, as wide as a big window makes it. shadow.radius < 0 tells the shader; the whole salon keeps the plain depth picture
  const YUM = { n: 256, c: .46, s: 28.75 }; let yumT = null; /* c, s: depth where faces are = 0, 1 = 8 cm (halves are finest round 0) */
  const yumOlur = () => R.capabilities.isWebGL2 && !!(R.getContext().getExtension('EXT_color_buffer_float') || R.getContext().getExtension('EXT_color_buffer_half_float'));
  function yumKur() {
    if (!yumOlur()) return; const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false }, n = YUM.n = V.q ? 384 : 256, k = key.shadow.mapSize.x / n, a = Math.round(k), u = x => ({ value: x }), T = yumT = { a: new THREE.WebGLRenderTarget(n, n, o), b: new THREE.WebGLRenderTarget(n, n, o), ham: null, cam: new THREE.Camera(), sc: new THREE.Scene(), acik: false }; T.a.texture.generateMipmaps = T.b.texture.generateMipmaps = false;
    T.kucuk = yap(`#include <packing>\nuniform sampler2D tR;uniform float uT;void main(){vec2 m=vec2(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){float v=min((unpackRGBAToDepth(texture2D(tR,vUv+(vec2(float(i),float(j))-1.5)*uT))-${YUM.c})*${YUM.s},4.5);m+=vec2(v,v*v);}gl_FragColor=vec4(m*.0625,0.,1.);}`, { tR: u(null), uT: u(a / 4 / key.shadow.mapSize.x) });
    T.yay = yap(`uniform sampler2D tR;uniform vec2 uT;void main(){vec2 m=texture2D(tR,vUv).xy*.2270270+(texture2D(tR,vUv+uT*1.3846).xy+texture2D(tR,vUv-uT*1.3846).xy)*.3162162+(texture2D(tR,vUv+uT*3.2308).xy+texture2D(tR,vUv-uT*3.2308).xy)*.0702703;gl_FragColor=vec4(m,0.,1.);}`, { tR: u(null), uT: u(new THREE.Vector2()) });
    T.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); T.q.frustumCulled = false; T.sc.add(T.q); const asil = R.shadowMap.render, sh = key.shadow;
    R.shadowMap.render = function (L, s, c) {
      const yeni = L.length && R.shadowMap.enabled && (R.shadowMap.autoUpdate || R.shadowMap.needsUpdate); if (!yeni || !L.includes(key)) return asil.call(this, L, s, c); if (sh.map === T.b) sh.map = T.ham; asil.call(this, L, s, c); T.ham = sh.map; if (!T.acik || !T.ham) return;
      const h = R.getRenderTarget(), z = R.shadowMap.autoUpdate, ac = R.autoClear; R.shadowMap.autoUpdate = false; R.autoClear = false; const g = (m, t) => { T.q.material = m; R.setRenderTarget(t); R.render(T.sc, T.cam); };
      T.kucuk.uniforms.tR.value = T.ham.texture; g(T.kucuk, T.a); const y = T.yay.uniforms, w = YUM.gen * n / 256; y.tR.value = T.a.texture; y.uT.value.set(w / n, 0); g(T.yay, T.c || (T.c = T.a.clone())); y.tR.value = T.c.texture; y.uT.value.set(0, w / n); g(T.yay, T.b); sh.map = T.b; R.setRenderTarget(h); R.shadowMap.autoUpdate = z; R.autoClear = ac;
    };
  } YUM.gen = 1.5;
  // ---------------------------------------------------------------- shadows: the wider the further away the thing that throws it (blocker search, then a disc of samples). light.shadow.radius = texels of blur per unit of depth difference; small values = plain soft edge
  function golgeKur() {
    const C = THREE.ShaderChunk, n = [5, 9, 18][V.q] || 9, b = [3, 5, 8][V.q] || 5, a = C.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i); if (i < 0 || C.golge_) return; C.golge_ = a;
    C.shadowmap_pars_fragment = `
#ifndef GOLGE_N
#define GOLGE_N ${n}
#define GOLGE_B ${b}
#endif
` + a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
if(shadowRadius<0.){vec3 sx_=dFdx(shadowCoord.xyz),sy_=dFdy(shadowCoord.xyz);float de_=sx_.x*sy_.y-sx_.y*sy_.x;vec2 eg_=abs(de_)>1e-14?vec2(sy_.y*sx_.z-sx_.y*sy_.z,sx_.x*sy_.z-sy_.x*sx_.z)/de_:vec2(0.);
float w_=-shadowRadius,z_=min((shadowCoord.z-${YUM.c})*${YUM.s},4.5);shadow=0.;for(int i=0;i<4;i++){vec2 o=(i==0?vec2(.38,.92):i==1?vec2(-.92,.38):i==2?vec2(-.38,-.92):vec2(.92,-.38))*w_,m=texture2D(shadowMap,shadowCoord.xy+o).xy;float d=z_+clamp(dot(o,eg_),-.006,.006)*${YUM.s}-m.x-.02,s2=max(m.y-m.x*m.x,.0006);shadow+=d<=0.?1.:smoothstep(.12,1.,s2/(s2+d*d));}shadow*=.25;}
else{vec2 te_=1./shadowMapSize;vec3 sx_=dFdx(shadowCoord.xyz),sy_=dFdy(shadowCoord.xyz);float de_=sx_.x*sy_.y-sx_.y*sy_.x;vec2 eg_=abs(de_)>1e-14?vec2(sy_.y*sx_.z-sx_.y*sy_.z,sx_.x*sy_.z-sy_.x*sx_.z)/de_:vec2(0.);float em_=length(eg_*te_);eg_*=min(1.,.0016/max(em_,1e-7));
float ac_=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),ar_=clamp(shadowRadius*.012,1.4,56.),bl_=0.,nb_=0.;
for(int i=0;i<GOLGE_B;i++){float k=sqrt((float(i)+.5)/float(GOLGE_B)),t=float(i)*2.3999632+ac_;vec2 o=vec2(cos(t),sin(t))*k*ar_*te_;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o));if(d<shadowCoord.z+clamp(dot(o,eg_),-.02,.02)-.0006){bl_+=d;nb_++;}}
if(nb_>0.){bl_/=nb_;float pw_=clamp((shadowCoord.z-bl_)*shadowRadius,1.4,ar_);shadow=0.;for(int i=0;i<GOLGE_N;i++){float k=sqrt((float(i)+.5)/float(GOLGE_N)),t=float(i)*2.3999632+ac_+1.7;vec2 o=vec2(cos(t),sin(t))*k*pw_*te_;shadow+=clamp((unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+o))-shadowCoord.z-clamp(dot(o,eg_),-.02,.02))*2600.+.8,0.,1.);}shadow/=float(GOLGE_N);}}
` + a.slice(j);
    // float targets do not clamp: hairs whose coverage runs a little out of 0..1 would leave black or white dots
    C.tonemapping_fragment += '\n{vec4 k_=gl_FragColor;gl_FragColor=k_.r>=0.&&k_.g>=0.&&k_.b>=0.&&k_.a>=0.?min(k_,vec4(40.,40.,40.,1.)):vec4(0.);}';
    C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', TON + 'vec3 CustomToneMapping(vec3 color){return film_(color*toneMappingExposure);}');
  }
  // ---------------------------------------------------------------- what surfaces mirror: a room with soft light areas
  function ortam(ad) {
    if (ENV[ad]) return ENV[ad]; const e = new THREE.Scene(), k = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).convertSRGBToLinear().multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color(ad === 'salon' ? '#9a8b7c' : '#857f7a').convertSRGBToLinear();
    k('#fff6ec', 4.2, -5, 4.6, 6, 4.4, 5); k('#e6eeff', 1.7, 7, 2.4, 3, 2.6, 5); k('#fff4e6', 1.5, 0, 8, .5, 7, 5); k('#cdb9a6', .5, 0, -6, 0, 16, 16); k('#ffecd6', 1.6, 3, 3.6, -8, 5, 3); k('#ffe2bf', 1.2, -6, 3, -6, 3, 4); if (ad === 'salon') { k('#fff4e6', 2.4, 0, 8, 3, 9, 3); k('#fff4e6', 2.4, 0, 8, -3, 9, 3); }
    const p = new THREE.PMREMGenerator(R); ENV[ad] = p.fromScene(e, .035).texture; p.dispose(); e.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); return ENV[ad];
  }
  /** the room that is shown behind the face also lights it: its soft picture (salon module, mesh 'fon') all round, a little calmer in colour, and in front the window, a strip under the ceiling and the light of the mirror. y = turn of the chair */
  let ODA = null, oncekiOda = null, odaBekle = 0; function odaKur() {
    const f = S.getObjectByName('fon'), K = f && f.material.uniforms.uFon && f.material.uniforms.uFon.value; if (!K || simdi === 'salon' || simdi === 'tirnak') return false; const M = SAHNE.M, y = M ? M.g.rotation.y : 0, e = new THREE.Scene(), g = new THREE.Group(); g.rotation.y = y; e.add(g);
    const kutu = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, uniforms: { uK: { value: K }, uG: { value: AY.oda } }, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform samplerCube uK;uniform float uG;varying vec3 vD;void main(){vec3 d=normalize(vD),c=min(textureCube(uK,d).rgb,vec3(3.));float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l)*vec3(1.05,1.,.93),c,.55);gl_FragColor=vec4(c*uG+.05,1.);\n#include <encodings_fragment>\n}' })); e.add(kutu);
    const k = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).convertSRGBToLinear().multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); g.add(m); };
    k('#fff4e8', AY.pen, -5.4, 4., 5.4, 4.2, 5); k('#fff1e0', AY.tav, 1, 7.5, 1.5, 6, 3); k('#f8f1ea', AY.sag, 5., 1.6, 5.5, 6, 6); k('#ffeadb', AY.alt, .8, -6, 5, 17, 10); /* the last one: wide weak light that comes back from the table and the cape, so that eye sockets and chin are never holes */
    const p = new THREE.PMREMGenerator(R), t = p.fromScene(e, .03).texture; p.dispose(); e.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); if (oncekiOda) oncekiOda.dispose(); oncekiOda = ODA; ODA = t; S.environment = t; return true;
  }
  function kur(r, s) {
    R = r; S = s; golgeKur(); R.toneMapping = THREE.CustomToneMapping; S.environment = ortam('yuz'); key = new THREE.DirectionalLight('#fff3e8', 1); key.castShadow = true; const n = [1024, 2048, 2048][V.q]; key.shadow.mapSize.set(n, n); key.shadow.bias = -.0004; dolgu = new THREE.DirectionalLight('#dbe6ff', .2); rim = new THREE.DirectionalLight('#ffe0bd', .4); S.add(key, key.target, dolgu, dolgu.target, rim, rim.target); yumKur(); mod('yuz');
  }
  /** kind of light: 'yuz' face work, 'sac' hair (more from behind), 'tirnak' hands, 'salon' whole room; o = { saat 0..24, merkez Vector3 } */
  function mod(ad, o = {}) {
    simdi = ad; if (o.saat !== undefined) saat = o.saat; const M = SAHNE.M, sal = ad === 'salon' || !M && ad !== 'tirnak', m = o.merkez ? v3().copy(o.merkez) : M ? M.kafa.g.getWorldPosition(v3()) : v3(0, sal ? 0 : 5, 0), y = M ? M.g.rotation.y : 0, up = v3(0, 1, 0), koy = (l, d, u, i) => { l.target.position.copy(m); if (!sal) l.target.position.y += ad === 'tirnak' ? 0 : 5; l.position.copy(d).applyAxisAngle(up, sal ? 0 : y).multiplyScalar(u).add(l.target.position); l.target.updateMatrixWorld(); l.intensity = i; };
    const ak = sstep(16.5, 20, saat), w = sal ? 760 : ad === 'tirnak' ? 34 : 27, uz = sal ? 1400 : 120, c = key.shadow.camera, der = sal ? 2600 : 240;
    koy(key, sal ? v3(-.35, .8, .5).normalize() : v3(...AY.yon).normalize(), uz, sal ? lerp(.95, .5, ak) : AY.ana); koy(dolgu, v3(.8, .22, .55).normalize(), uz, sal ? .22 : ad === 'tirnak' ? .14 : AY.dol); koy(rim, v3(.62, .6, -.75).normalize(), uz, sal ? .2 : ad === 'sac' ? max(.5, AY.rim) : AY.rim);
    dolgu.color.set(sal ? '#dbe6ff' : '#ffe6d2'); key.color.set(sal ? '#fff3e8' : '#fff5ec').lerp(new THREE.Color('#ffd2a0'), sal ? ak : 0); Object.assign(c, { left: -w, right: w, top: w, bottom: -w, near: 10, far: der }); c.updateProjectionMatrix(); key.shadow.radius = (sal ? .42 : V.q ? .7 : .56) * (der - 10) / (2 * w / key.shadow.mapSize.x); if (yumT) { yumT.acik = !sal; if (!sal) key.shadow.radius = -.75 / (2 * w); } key.shadow.normalBias = sal ? 2 : .1; key.shadow.bias = sal ? -.0008 : -.0005; S.environment = ortam(sal ? 'salon' : 'yuz'); odaBekle = sal || ad === 'tirnak' ? 0 : 3; /* the salon makes its picture just after this */ KAFA.PAR.uAna.value.copy(key.position).sub(key.target.position).normalize(); poz = sal || ad === 'tirnak' ? 1.02 : AY.poz; R.toneMappingExposure = poz * kat; R.shadowMap.needsUpdate = true;
  }
  // ================================================================ film
  const TV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', yap = (f, u) => new THREE.ShaderMaterial({ vertexShader: TV, fragmentShader: 'varying vec2 vUv;\n' + f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  function postKur() {
    const u = t => ({ value: t }), P = { cam: new THREE.Camera(), sc: new THREE.Scene(), q: null, B: [] }; P.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); P.q.frustumCulled = false; P.sc.add(P.q);
    P.yari = yap(`uniform sampler2D tR,tD;uniform vec4 uO;uniform vec2 uT;float uz(vec2 p){float d=texture2D(tD,p).x;return uO.x*uO.y/(uO.y-d*(uO.y-uO.x));}
void main(){vec3 c=vec3(0.);float b=0.,w=0.;for(int i=0;i<4;i++){vec2 p=vUv+uT*vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5);vec3 t=min(texture2D(tR,p).rgb,vec3(12.));float k=clamp((uz(p)-uO.z)/uO.w,0.,1.);c+=t*(k+.002);w+=k+.002;b+=k;}gl_FragColor=vec4(c/w,b*.25);}`, { tR: u(), tD: u(), uO: u(new THREE.Vector4()), uT: u(new THREE.Vector2()) });
    P.alan = yap(`uniform sampler2D tR;uniform vec2 uT;void main(){vec4 m=texture2D(tR,vUv);float R=m.a;if(R<.02){gl_FragColor=m;return;}vec4 t=vec4(m.rgb,1.)*.6;float a=6.28*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<18;i++){float k=sqrt((float(i)+.5)/18.),w=float(i)*2.4+a;vec4 s=texture2D(tR,vUv+vec2(cos(w),sin(w))*k*R*uT);t+=vec4(s.rgb,1.)*smoothstep(0.,.25,s.a);}gl_FragColor=vec4(t.rgb/t.a,R);}`, { tR: u(), uT: u(new THREE.Vector2()) });
    P.asagi = yap(`uniform sampler2D tR;uniform vec2 uT;uniform float uE;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=texture2D(tR,vUv+uT*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));if(uE>0.)c*=smoothstep(uE,uE*2.6,l);gl_FragColor=vec4(c,1.);}`, { tR: u(), uT: u(new THREE.Vector2()), uE: u(0) });
    P.yukari = yap(`uniform sampler2D tR,tA;uniform vec2 uT;void main(){vec3 c=texture2D(tR,vUv).rgb*4.;for(int i=0;i<4;i++){c+=texture2D(tR,vUv+uT*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)).rgb;c+=2.*texture2D(tR,vUv+uT*vec2(i==0?-1.:i==1?1.:0.,i==2?-1.:i==3?1.:0.)).rgb;}gl_FragColor=vec4(c/16.*.8+texture2D(tA,vUv).rgb,1.);}`, { tR: u(), tA: u(), uT: u(new THREE.Vector2()) });
    P.son = yap(TON + `uniform sampler2D tR,tY,tB;uniform float uPoz,uAl,uZ;uniform vec2 uB;float r_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(tR,vUv).rgb;if(uAl>.5){vec4 y=texture2D(tY,vUv);vec2 e=1.5/uB;float a=min(y.a,min(min(texture2D(tY,vUv+e).a,texture2D(tY,vUv-e).a),min(texture2D(tY,vUv+vec2(e.x,-e.y)).a,texture2D(tY,vUv+vec2(-e.x,e.y)).a)));c=mix(c,y.rgb,smoothstep(.1,.5,a));}c+=texture2D(tB,vUv).rgb*.05;vec2 d=(vUv-.5)*vec2(min(uB.x/uB.y,1.5),1.);c*=1.-.2*smoothstep(.35,1.1,length(d));c=film_(c*uPoz);
c=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));float g=r_(gl_FragCoord.xy+fract(uZ)*91.)-.5;gl_FragColor=vec4(c+g*(.004+.008*(1.-abs(c.g*2.-1.))),1.);}`, { tR: u(), tY: u(), tB: u(), uPoz: u(1), uAl: u(0), uZ: u(0), uB: u(new THREE.Vector2()) }); return P;
  }
  function hedefler() {
    const w = max(4, floor(V.w * V.dpr)), h = max(4, floor(V.h * V.dpr)), P = post; if (P.w === w && P.h === h) return; P.w = w; P.h = h; hedefAt(); const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, t = (k, s) => new THREE.WebGLRenderTarget(max(2, w >> k), max(2, h >> k), Object.assign({}, o, s));
    P.ana = new THREE.WebGLMultisampleRenderTarget(w, h, Object.assign({}, o, { depthBuffer: true })); P.ana.samples = min(4, R.capabilities.maxSamples || 4); P.ana.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); P.ana.texture.generateMipmaps = false; P.y1 = t(1); P.y2 = t(1); P.B = [2, 3, 4, 5].map(k => [t(k), t(k)]);
  }
  function hedefAt() { const P = post; if (!P || !P.ana) return; for (const q of [P.ana, P.y1, P.y2, ...P.B.flat()]) { q.depthTexture && q.depthTexture.dispose(); q.dispose(); } P.ana = null; }
  const gec = (m, hedef) => { post.q.material = m; R.setRenderTarget(hedef); R.render(post.sc, post.cam); };
  const olurMu = () => V.q > 0 && ISIK.film !== false && R.capabilities.isWebGL2 && !!R.getContext().getExtension('EXT_color_buffer_float');
  function ciz(r, s, c) {
    if (odaBekle && --odaBekle < 2 && odaKur()) odaBekle = 0;
    const al = olurMu(), sal = simdi === 'salon'; if (al !== aktif) { aktif = al; R.toneMapping = al ? THREE.NoToneMapping : THREE.CustomToneMapping; s.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); if (!al) hedefAt(), post && (post.w = 0); }
    R.shadowMap.autoUpdate = !sal && V.q > 0; if (!R.shadowMap.autoUpdate && kare++ % (sal ? 4 : 2) === 0) R.shadowMap.needsUpdate = true;
    if (!al) { r.render(s, c); return; } if (!post) post = postKur(); hedefler(); const P = post, ac = R.autoClear; const bg = s.background; if (bg && bg.isColor) s.background = _bg.copy(bg).convertSRGBToLinear(); R.setRenderTarget(P.ana); r.render(s, c); s.background = bg; const say = Object.assign({}, R.info.render); R.shadowMap.autoUpdate = false;
    const od = SAHNE.mod === 'is' && SAHNE.K ? c.position.distanceTo(SAHNE.K.bak) : 0, U = P.yari.uniforms; P.yari.uniforms.tR.value = P.ana.texture; U.tD.value = P.ana.depthTexture; U.uO.value.set(c.near, c.far, od ? od + 16 : 1e6, od ? max(60, od * 1.6) : 1); U.uT.value.set(1 / P.w, 1 / P.h); gec(P.yari, P.y1);
    const derin = V.q > 1 && od > 0 && (typeof SALON === 'undefined' || !SALON.mod); /* the salon module already draws its room soft behind a face; a second blur would only eat fine hairs at the edge */ if (derin) { P.alan.uniforms.tR.value = P.y1.texture; const k = P.h * .011; P.alan.uniforms.uT.value.set(k / P.w, k / P.h); gec(P.alan, P.y2); }
    let k = P.y1.texture; P.B.forEach((b, i) => { P.asagi.uniforms.tR.value = k; P.asagi.uniforms.uT.value.set(.5 / b[0].width, .5 / b[0].height); P.asagi.uniforms.uE.value = i ? 0 : .85; gec(P.asagi, b[0]); k = b[0].texture; }); for (let i = P.B.length - 2; i >= 0; i--) { P.yukari.uniforms.tR.value = k; P.yukari.uniforms.tA.value = P.B[i][0].texture; P.yukari.uniforms.uT.value.set(1 / P.B[i + 1][0].width, 1 / P.B[i + 1][0].height); gec(P.yukari, P.B[i][1]); k = P.B[i][1].texture; }
    const Z = P.son.uniforms; Z.tR.value = P.ana.texture; Z.tY.value = P.y2.texture; Z.tB.value = k; Z.uPoz.value = R.toneMappingExposure; Z.uAl.value = derin ? 1 : 0; Z.uZ.value = V.t; Z.uB.value.set(P.w, P.h); gec(P.son, null); Object.assign(R.info.render, say);
  }
  return { kur, mod, ciz, boyut() { if (post && post.ana) hedefler(); }, /** brightness, 1 = normal */ parlak(k) { kat = k; if (R) R.toneMappingExposure = poz * k; }, TON, AY, film: true, get simdi() { return simdi; }, get isiklar() { return { key, dolgu, rim }; } };
})();
