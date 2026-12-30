// MAKYAJ: paint on the skin (float layers in the picture space of the skin, soft brushes measured in cm on the real surface), its shader, and the benches 'makyaj' and 'cilt'. Owner: team makyaj
// Why the picture space (uv) and not KAFA.harita: lids and lips are folded there, on the picture they lie flat and the drawn lip border fits. Calls from other teams come in harita places and are turned over here.
const MAKYAJ = (() => {
  const PW = 1104, PH = 1392, EKS = .498; // size of the skin picture the windows are counted in (26 px = 1 cm), middle line of the face
  const kod = h => { const c = parseInt(h.slice(1), 16); return [c >> 16, c >> 8 & 255, c & 255]; }, LIN = Float32Array.from({ length: 256 }, (_, i) => pow(i / 255, 2.2)), hx = a => '#' + a.map(x => round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
  // ================================================================ windows of the picture: y face, g eyes, d lips (g and d share one texture)
  const WD = { y: { u0: .19, u1: .68, v0: .25, v1: .746 }, g: { u0: .318, u1: .414, v0: .396, v1: .6 }, d: { u0: .462, u1: .548, v0: .45, v1: .546 } }, WS = [[.62, 2.2], [.8, 3], [1, 4]];
  let TB = null, TBl = -1;
  /** tables that are the same for all heads: place of every texel on the template with closed lids, the quad below it */
  function taban(H) {
    const T = H.T, q = V.q; if (TB && TBl === q && TB.T === T) return TB; TBl = q; TB = { T }; const w0 = H.ifade('kapaliL'), w1 = H.ifade('kapaliR'); H.ifade('kapaliL', 0); H.ifade('kapaliR', 0); const a = H.P.slice(); H.ifade('kapaliL', 1); H.ifade('kapaliR', 1); const X = new Float32Array(T.n * 3); for (let i = 0; i < X.length; i++) X[i] = T.X[i] + H.P[i] - a[i]; H.ifade('kapaliL', w0); H.ifade('kapaliR', w1);
    const sira = [...Array(T.nq).keys()].sort((a, b) => T.ada[a] - T.ada[b] || a - b), qy = TB.qy = new Int32Array(T.nq); sira.forEach((x, i) => qy[x] = i); TB.X = X;
    for (const ad in WD) {
      const w = TB[ad] = Object.assign({ ad }, WD[ad]), s = ad === 'y' ? WS[q][0] : WS[q][1]; w.W = round((w.u1 - w.u0) * PW * s); w.H = round((w.v1 - w.v0) * PH * s); w.s = s; w.n = w.W * w.H; w.P = new Float32Array(w.n * 3).fill(1e6); w.Q = new Int32Array(w.n).fill(-1); const fx = w.W / (w.u1 - w.u0), fy = w.H / (w.v1 - w.v0);
      for (let k = 0; k < T.nq; k++) { if (T.ada[k] > 1) continue; const o = qy[k] * 6; for (let t = 0; t < 2; t++) {
        const r = [T.IX[o + t * 3], T.IX[o + t * 3 + 1], T.IX[o + t * 3 + 2]], x = r.map(i => (T.uvA[i * 2] - w.u0) * fx - .5), y = r.map(i => (T.uvA[i * 2 + 1] - w.v0) * fy - .5), a = Math.floor(min(...x)), b = Math.ceil(max(...x)), c = Math.floor(min(...y)), d = Math.ceil(max(...y)); if (b < 0 || d < 0 || a >= w.W || c >= w.H || b - a > 200) continue;
        const D = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]); if (abs(D) < 1e-9) continue; const A = r.map(i => T.rp[i] * 3);
        for (let j = max(0, c); j <= min(w.H - 1, d); j++) for (let i = max(0, a); i <= min(w.W - 1, b); i++) { const X0 = i - x[0], Y0 = j - y[0], b1 = (X0 * (y[2] - y[0]) - (x[2] - x[0]) * Y0) / D, b2 = ((x[1] - x[0]) * Y0 - X0 * (y[1] - y[0])) / D, b0 = 1 - b1 - b2; if (b0 < -.004 || b1 < -.004 || b2 < -.004) continue; const e = j * w.W + i; w.Q[e] = k * 2 + t; for (let z = 0; z < 3; z++) w.P[e * 3 + z] = X[A[0] + z] * b0 + X[A[1] + z] * b1 + X[A[2] + z] * b2; }
      } }
      for (let it = 0; it < 3; it++) { const Y = []; for (let j = 1; j < w.H - 1; j++) for (let i = 1; i < w.W - 1; i++) { const e = j * w.W + i; if (w.Q[e] >= 0 || w.P[e * 3] < 1e5) continue; for (const n of [e - 1, e + 1, e - w.W, e + w.W]) if (w.P[n * 3] < 1e5) { Y.push(e, n); break; } } for (let k = 0; k < Y.length; k += 2) for (let z = 0; z < 3; z++) w.P[Y[k] * 3 + z] = w.P[Y[k + 1] * 3 + z]; } // a rim of 3 px, so that edges stay covered
    }
    TB.d.oy = TB.g.H; return TB;
  }
  // ================================================================ areas on the skin: smooth curves on the picture, d = distance from the middle line in v, u = down the face
  const egri = (L, n = 6, kapali) => { const o = [], N = L.length, g = i => kapali ? L[(i + N) % N] : L[clamp(i, 0, N - 1)]; for (let i = 0; i < (kapali ? N : N - 1); i++) for (let k = 0; k < n; k++) { const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = z => .5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t * t + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t * t * t); o.push([f(0), f(1)]); } if (!kapali) o.push(L[N - 1]); return o; };
  /*ALAN*/
  // ================================================================ products as a film: noise pictures for the shader and the brushes
  let GRT = null, NT = null; const TEK = 256; const gren = () => { if (GRT) return GRT; const n = TEK, a = KAFA.deg(n, 64, 2, 11), b = KAFA.deg(n, 8, 3, 12), r = rasgele(13); return GRT = Float32Array.from(a, (x, i) => clamp(.5 + (x - .5) * 1.5 + (b[i] - .5) * .7 + (r() - .5) * .5)); };
  /** tiled 512: R soft clouds, G distance to the nearest crack, B round bubbles, A white grains */
  function gurultu() {
    if (NT) return NT; const n = 512, d = new Uint8Array(n * n * 4), a = KAFA.deg(n, 8, 5, 21), r = rasgele(22), m = 26, S = Array.from({ length: m * m }, (_, i) => [(i % m + r.a(.08, .92)) * n / m, (floor(i / m) + r.a(.08, .92)) * n / m]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x + (a[y * n + x] - .5) * 26, Y = y + (a[y * n + (x + 200) % n] - .5) * 26, ci = floor(X / n * m), cj = floor(Y / n * m); let e = 1e9, f = 1e9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const s = S[((cj + j) % m + m) % m * m + ((ci + i) % m + m) % m]; let dx = abs(s[0] - X), dy = abs(s[1] - Y); dx = min(dx, abs(n - dx)); dy = min(dy, abs(n - dy)); const q = hypot(dx, dy); if (q < e) { f = e; e = q; } else if (q < f) f = q; } const o = (y * n + x) * 4; d[o] = a[y * n + x] * 255; d[o + 1] = clamp((f - e) / 13) * 255; d[o + 3] = r() * 255; }
    const K = new Float32Array(n * n); for (let k = 0; k < 5200; k++) { const x = r() * n, y = r() * n, R = r.a(2.2, r() < .12 ? 11 : 5); for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R); i <= R; i++) { const q = (i * i + j * j) / R / R; if (q < 1) { const o = ((floor(y) + j + n) % n) * n + (floor(x) + i + n) % n; K[o] = max(K[o], sqrt(1 - q) * R / 11); } } } for (let i = 0; i < n * n; i++) d[i * 4 + 2] = K[i] * 255;
    NT = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); NT.wrapS = NT.wrapT = THREE.RepeatWrapping; NT.magFilter = THREE.LinearFilter; NT.minFilter = THREE.LinearMipmapLinearFilter; NT.generateMipmaps = true; NT.anisotropy = 4; NT.needsUpdate = true; return NT;
  }
  // ================================================================ shader: put into the skin material of any owner, before the light is counted
  const doku = (w, h) => { const t = new THREE.DataTexture(new Uint8Array(w * h * 4), w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }; let BOS = null; const bos = () => BOS || (BOS = doku(1, 1));
  const v4 = w => new THREE.Vector4(w.u0, w.v0, 1 / (w.u1 - w.u0), 1 / (w.v1 - w.v0));
  /** kinds of mask: colour wet, colour dry, thickness cm, rough wet, rough dry, cracks, what the shader draws (1 clay 2 black film 3 paper 4 cream 5 peeling 6 towel) */
  const MASKE = { kil: ['#8d9a86', '#c3c8b4', .05, .3, .95, 1, 1], pembeKil: ['#c08a7c', '#e0bfb0', .05, .3, .95, 1, 1], siyah: ['#0d0e10', '#17181b', .04, .12, .34, 0, 2], kagit: ['#eef0ee', '#f4f4f0', .035, .22, .5, 0, 3], krem: ['#fbf4ea', '#fbf4ea', .05, .28, .4, 0, 4], peeling: ['#e8d3b0', '#e8d3b0', .05, .24, .4, 0, 5] };
  const GLSL = `
uniform sampler2D uMF0,uMF1,uMB,uMI0,uMI1,uMN;uniform vec4 uMY,uMG,uMD,uMI;uniform float uMVar,uMTur,uMKuru,uMKal,uMTen,uMIsil,uMCat,uMFiks;uniform vec3 uMIslak,uMKat;uniform vec2 uMPur;
vec4 mkOku(sampler2D t,vec4 w,vec2 p){vec2 q=(p-w.xy)*w.zw;return q.x<0.||q.y<0.||q.x>1.||q.y>1.?vec4(0.):texture2D(t,q);}
vec4 mkInce(sampler2D t,vec2 p){vec2 q=(p-uMG.xy)*uMG.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)return texture2D(t,vec2(q.x*uMI.x,q.y*uMI.w));q=(p-uMD.xy)*uMD.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)return texture2D(t,vec2(q.x*uMI.y,uMI.w+q.y*uMI.z));return vec4(0.);}
float mkL(vec3 c){return dot(c,vec3(.25,.65,.1));}
`;
  const GLSL_ANA = `
#ifdef USE_UV
if(uMVar>.5){
vec2 cm=vUv*vec2(42.5,53.5);vec4 f0=mkOku(uMF0,uMY,vUv),f1=mkOku(uMF1,uMY,vUv),bk=mkOku(uMB,uMY,vUv),i0=mkInce(uMI0,vUv),i1=mkInce(uMI1,vUv);
vec3 ck=diffuseColor.rgb;vec3 bl=pow(max(texture2D(map,vUv,3.5).rgb,vec3(.004)),vec3(2.2));float dt_=clamp(mkL(ck)/max(.003,mkL(bl)),.45,1.7);vec3 kb_=normalize(vViewPosition);float ndv=saturate(dot(normal,kb_));
ck*=mix(vec3(1.),vec3(1.12,.62,.6),clamp(f1.g,0.,1.)*.9);ck*=mix(vec3(1.),vec3(1.07,1.03,1.02),uMIsil);
// film of the face: keeps a part of the drawing of the skin
f0.rgb*=f0.rgb;if(f0.a>.002){vec3 p=f0.rgb/f0.a;ck=mix(ck,p*mix(1.,dt_,.62-.3*f0.a),f0.a);}
vec4 n1=texture2D(uMN,cm*.62),n2=texture2D(uMN,cm*2.3);
roughnessFactor=mix(roughnessFactor,.62,f0.a*.45*(1.-uMFiks));roughnessFactor=mix(roughnessFactor,.27,clamp(f1.r,0.,1.)*.8);roughnessFactor-=uMIsil*.07;
float sm=f1.b;vec3 smc=vec3(1.,.9,.76);
// eyes and lips: finer picture
i0.rgb*=i0.rgb;if(i0.a>.002){vec3 p=i0.rgb/i0.a;ck=mix(ck,p*mix(1.,dt_,.75-.45*i0.a),i0.a);roughnessFactor=mix(roughnessFactor,mix(.66,.13,i1.r),i0.a);smc=mix(smc,mix(vec3(1.),p/max(.05,mkL(p)),.45),step(.01,i1.g));}
sm=max(sm,i1.g);if(sm>.01){float a=sm*sm*(3.-2.*sm);roughnessFactor=mix(roughnessFactor,.34,a*.8);ck*=1.+.3*a*pow(ndv,2.);float rn=n2.a,r2=texture2D(uMN,cm*2.3+.37).a;float gl=smoothstep(.8,.97,rn)*pow(.5+.5*sin(dot(kb_,vec3(37.,53.,29.))*(.6+r2)+r2*41.),10.);totalEmissiveRadiance+=smc*gl*a*(.35+.5*i1.g)*mix(.35,1.,mkL(ck));ck+=smc*a*.035;}
float dm=bk.a;float yuk=0.;
if(dm>.01){float b=n1.b*smoothstep(1.02-dm*.55,1.06-dm*.5,texture2D(uMN,cm*.31).r+.42);yuk+=b*.13;roughnessFactor=mix(roughnessFactor,.07,smoothstep(.0,.25,b));ck*=1.-.12*smoothstep(0.,.2,b)*(1.-b);roughnessFactor=mix(roughnessFactor,.24,dm*.6);}
// masks
float mm=bk.g;if(mm>.01){float ku=clamp(bk.b*uMKuru,0.,1.),kap=smoothstep(.04,.3,mm+(n1.r-.5)*.16);vec3 mc=mix(uMIslak,uMKat,smoothstep(.2,.85,ku+(n1.r-.5)*.5));float mr=mix(uMPur.x,uMPur.y,ku);yuk+=mm*uMKal*(1.+.5*(n1.r-.5));
if(uMTur<1.5){float fr=texture2D(uMN,vec2(cm.x*.09,cm.y*1.3)).r;yuk+=(fr-.5)*.05*mm;float cz=1.-smoothstep(.02,.2+.12*n1.r,texture2D(uMN,cm*.165+.2).g);cz*=smoothstep(.5,.95,ku*(.7+.6*n1.r))*uMCat;mc*=.93+.14*n2.r;mc=mix(mc,mix(ck,mc*.45,.55),cz*.85);yuk-=cz*.045;mc*=mix(1.,.86+.24*n2.a,ku*.6);}
else if(uMTur<2.5){yuk+=(n1.r-.5)*.03*mm;}
else if(uMTur<3.5){vec2 k=cm*14.;float iz=.5+.5*sin(k.x+3.*n1.r)*sin(k.y+3.*n1.g);yuk+=iz*.004+bk.r*0.;mc*=.965+.05*iz;float hv=bk.b;yuk+=hv*.1*smoothstep(.25,.7,n1.r+hv*.4);kap=smoothstep(.45,.55,mm);mc=mix(ck,mc,.93-.1*(1.-hv));}
else if(uMTur<4.5){yuk+=(texture2D(uMN,cm*vec2(.12,.9)).r-.5)*.07*mm;kap=smoothstep(.1,.75,mm);}
else{float g=smoothstep(.72,.9,n2.a*.5+texture2D(uMN,cm*1.7).b*.9);mc=mix(mc,vec3(.55,.36,.2),g*.7);yuk+=g*.03;kap*=.62;}
ck=mix(ck,mc,kap);roughnessFactor=mix(roughnessFactor,mr,kap);}
// foam
float kp=bk.r;if(kp>.01){float f=smoothstep(.03,.32,kp+(n1.b-.35)*.22*(1.-kp)),b=n2.b*.6+n1.b*.8;yuk+=kp*.3+b*.05*smoothstep(.1,.5,kp);ck=mix(ck,vec3(.93,.95,.96)*(.86+.2*b),f*mix(.55,.98,smoothstep(.1,.45,kp)));roughnessFactor=mix(roughnessFactor,.5,f);}
if(dm+mm+kp>.01){vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 q1=cross(Y,normal),q2=cross(normal,X);float d=dot(X,q1);vec3 g=sign(d)*(dFdx(yuk)*q1+dFdy(yuk)*q2);normal=normalize(abs(d)*normal-g*.9);geometryNormal=normal;}
diffuseColor.rgb=max(ck,vec3(0.));roughnessFactor=clamp(roughnessFactor,.05,1.);}
#endif
`;
  function yamala(H) {
    const m = H.ten, b = bos(), U = { uMF0: { value: b }, uMF1: { value: b }, uMB: { value: b }, uMI0: { value: b }, uMI1: { value: b }, uMN: { value: b }, uMY: { value: new THREE.Vector4() }, uMG: { value: new THREE.Vector4() }, uMD: { value: new THREE.Vector4() }, uMI: { value: new THREE.Vector4(1, 1, 1, 1) }, uMVar: { value: 0 }, uMTur: { value: 1 }, uMKuru: { value: 0 }, uMKal: { value: .05 }, uMTen: { value: 1 }, uMIsil: { value: 0 }, uMCat: { value: 1 }, uMFiks: { value: 0 }, uMIslak: { value: new THREE.Color() }, uMKat: { value: new THREE.Color() }, uMPur: { value: new THREE.Vector2(.3, .9) } };
    if (!m || !m.isMaterial) return U; const e = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) {
      e && e.call(this, s, r); Object.assign(s.uniforms, U); if (!/#include <lights_physical_fragment>/.test(s.fragmentShader)) { console.warn('MAKYAJ: skin shader has no place for paint'); return; }
      s.fragmentShader = GLSL + s.fragmentShader.replace('#include <lights_physical_fragment>', GLSL_ANA + '#include <lights_physical_fragment>');
      s.vertexShader = 'uniform sampler2D uMB;uniform vec4 uMY;uniform float uMVar,uMKal;\n' + s.vertexShader.replace('#include <project_vertex>', 'if(uMVar>.5){vec2 q_=(uv-uMY.xy)*uMY.zw;if(q_.x>0.&&q_.y>0.&&q_.x<1.&&q_.y<1.){vec4 b_=texture2D(uMB,q_);transformed+=normalize(objectNormal)*(b_.r*.3+b_.g*uMKal);}}\n#include <project_vertex>');
    }; m.customProgramCacheKey = function () { return (k ? k.call(this) : '') + 'mk1'; }; m.needsUpdate = true; return U;
  }
  // ================================================================ paint of one person
  /** layers: window, has a colour, has a second value p (gloss or shimmer), strongest cover */
  const KAT = { donuk: ['y', 1, 0, .5], kusur: ['y', 1, 0, .9], ten: ['y', 1, 0, .86], kapatici: ['y', 1, 0, .93], kontur: ['y', 1, 0, .6], allik: ['y', 1, 0, .62], aydin: ['y', 1, 0, .6], nem: ['y', 0, 0, 1], yag: ['y', 0, 0, 1], kizar: ['y', 0, 0, 1], kopuk: ['y', 0, 0, 1], maske: ['y', 0, 0, 1], kuru: ['y', 0, 0, 1], damla: ['y', 0, 0, 1], far: ['g', 1, 1, .96], liner: ['g', 1, 1, .97], bant: ['g', 1, 1, 1], dudakAlt: ['d', 1, 1, .9], kalem: ['d', 1, 1, .95], ruj: ['d', 1, 1, .97] };
  const RENKLI = { y: ['donuk', 'kusur', 'ten', 'kapatici', 'kontur', 'allik', 'aydin'], g: ['far', 'liner', 'bant'], d: ['dudakAlt', 'kalem', 'ruj'] };
  const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.slice(i, i + 8192)); return btoa(s); }, d64 = s => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; };
  let GEC = new Float32Array(0), PAK = {};
  function yap(H, durum) {
    const U = yamala(H), L = {}, KIR = {}; let W = null, TX = null, kizT = 0, GUN = [], GI = 0, ST = null, kayitli = null, sur = 0; const ozet = { maske: null };
    function ac() { if (W) return W; W = taban(H); const { y, g, d } = W, iw = max(g.W, d.W); TX = { F0: doku(y.W, y.H), F1: doku(y.W, y.H), B: doku(y.W, y.H), I0: doku(iw, g.H + d.H), I1: doku(iw, g.H + d.H) }; W.iw = iw; for (const k in TX) U['uM' + k].value = TX[k]; U.uMN.value = gurultu(); U.uMY.value.copy(v4(y)); U.uMG.value.copy(v4(g)); U.uMD.value.copy(v4(d)); U.uMI.value.set(g.W / iw, d.W / iw, d.H / (g.H + d.H), g.H / (g.H + d.H)); U.uMVar.value = 1; return W; }
    const kat = ad => { if (L[ad]) return L[ad]; ac(); const k = KAT[ad], w = W[k[0]]; return L[ad] = { ad, w, cap: k[3], a: new Float32Array(w.n), c: k[1] ? new Uint8Array(w.n * 3) : null, p: k[2] ? new Float32Array(w.n) : null, r: null }; };
    const kirlet = (w, a, b, c, d) => { const k = KIR[w.ad]; a = max(0, a); b = max(0, b); c = min(w.W - 1, c); d = min(w.H - 1, d); if (c < a || d < b) return; if (!k) KIR[w.ad] = [a, b, c, d]; else { k[0] = min(k[0], a); k[1] = min(k[1], b); k[2] = max(k[2], c); k[3] = max(k[3], d); } };
    // ---------------------------------------------------------------- one touch of a brush. x, y texels; s = { ad, r cm, k 0..1, renk [r,g,b], tur: 'sur'|'yay'|'sil', yum 0 hard..1 soft, tane grains, cap, p, ort(u,d) mask }
    function dab(s, x, y, kk = 1) {
      const l = kat(s.ad), w = l.w, P = w.P, WW = w.W; let xi = clamp(round(x), 0, WW - 1), yi = clamp(round(y), 0, w.H - 1), c = yi * WW + xi; if (P[c * 3] > 1e5) return; const cx = P[c * 3], cy = P[c * 3 + 1], cz = P[c * 3 + 2], ol = (d, e) => { const f = c + d; return f >= 0 && f < w.n && P[f * 3] < 1e5 ? hypot(P[f * 3] - cx, P[f * 3 + 1] - cy, P[f * 3 + 2] - cz) / e : 0; }, m = 5;
      const sx = max(ol(m, m), ol(-m, m)) || 1 / (26 * w.s), sy = max(ol(m * WW, m), ol(-m * WW, m)) || 1 / (26 * w.s), hw = min(26 * w.s * s.r * 3, s.r / sx * 1.5 + 2), hh = min(26 * w.s * s.r * 3, s.r / sy * 1.5 + 2), x0 = max(0, floor(xi - hw)), x1 = min(WW - 1, Math.ceil(xi + hw)), y0 = max(0, floor(yi - hh)), y1 = min(w.H - 1, Math.ceil(yi + hh)), r2 = 1 / (s.r * s.r), k = s.k * kk, G = gren(), a = l.a, C = l.c, p = l.p, rk = s.renk, cap = s.cap || l.cap, yum = s.yum === undefined ? 1 : s.yum, tn = s.tane || 0, M = s.ort ? maskeOku(w, s.ort) : null, sp = s.p || 0; let AX = 1e9, BX = -1, AY = 1e9, BY = -1;
      if (s.tur === 'yay') { yay(l, x0, y0, x1, y1, cx, cy, cz, r2, k, max(1, round(s.r * 26 * w.s * (s.b || .2)))); kirlet(w, x0, y0, x1, y1); l.r = 1; return; }
      for (let j = y0; j <= y1; j++) for (let i = x0, e = j * WW + x0; i <= x1; i++, e++) {
        const o = e * 3, dx = P[o] - cx, dy = P[o + 1] - cy, dz = P[o + 2] - cz, q = (dx * dx + dy * dy + dz * dz) * r2; if (q >= 1) continue; let f = (1 - q); f = yum > .5 ? f * f * (yum > .9 ? 1 : 1.25) : min(1, f * (yum > .2 ? 2.2 : 5)); if (f > 1) f = 1; f *= k; if (M) f *= M[e]; const h = G[(j & 255) << 8 | i & 255]; if (tn) f *= 1 + tn * (h * 2 - 1); if (f < 1e-4) continue; if (f > 1) f = 1; const v = a[e];
        if (s.tur === 'sil') { if (v > 0) a[e] = v * (1 - f) < .004 ? 0 : v * (1 - f); }
        else { const n = v < cap ? v + (cap - v) * f : s.asiri ? v : v; a[e] = n; if (C) { const t = min(1, f * cap / max(n, 1e-3)); if (v < .002) { C[o] = rk[0]; C[o + 1] = rk[1]; C[o + 2] = rk[2]; } else { const z = (h * 7.13) % 1; C[o] = min(255, C[o] + (rk[0] - C[o]) * t + z); C[o + 1] = min(255, C[o + 1] + (rk[1] - C[o + 1]) * t + z); C[o + 2] = min(255, C[o + 2] + (rk[2] - C[o + 2]) * t + z); } if (p) p[e] += (sp - p[e]) * (v < .002 ? 1 : t); } }
        if (i < AX) AX = i; if (i > BX) BX = i; if (j < AY) AY = j; if (j > BY) BY = j;
      }
      if (BX >= 0) { kirlet(w, AX, AY, BX, BY); l.r = 1; }
    }
    /** soft rubbing: the film goes to its mean of the neighbourhood; amount and colour together */
    function yay(l, x0, y0, x1, y1, cx, cy, cz, r2, k, b) {
      const w = l.w, WW = w.W, P = w.P, m = x1 - x0 + 1, n = y1 - y0 + 1, z = m * n, C = l.c, p = l.p, nk = 2 + (C ? 3 : 0) + (p ? 1 : 0); if (GEC.length < z * nk * 2) GEC = new Float32Array(z * nk * 2); const A = GEC, B = z * nk;
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const e = (j + y0) * WW + i + x0, o = (j * m + i) * nk, g = P[e * 3] < 1e5 ? 1 : 0, a = l.a[e] * g; A[o] = g; A[o + 1] = a; let q = 2; if (C) { A[o + 2] = C[e * 3] * a; A[o + 3] = C[e * 3 + 1] * a; A[o + 4] = C[e * 3 + 2] * a; q = 5; } if (p) A[o + q] = p[e] * a; }
      const gec = (S, D, u, v, su, sv) => { for (let j = 0; j < v; j++) for (let c = 0; c < nk; c++) { let t = 0; const s = S + j * sv * nk + c, d = D + j * sv * nk + c, st = su * nk; for (let i = 0; i <= min(b, u - 1); i++) t += A[s + i * st]; for (let i = 0; i < u; i++) { A[d + i * st] = t; const g = i + b + 1, h = i - b; if (g < u) t += A[s + g * st]; if (h >= 0) t -= A[s + h * st]; } } }; gec(0, B, m, n, 1, m); gec(B, 0, n, m, m, 1);
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const e = (j + y0) * WW + i + x0, g = e * 3, dx = P[g] - cx, dy = P[g + 1] - cy, dz = P[g + 2] - cz, q = (dx * dx + dy * dy + dz * dz) * r2; if (q >= 1) continue; const o = (j * m + i) * nk, G = A[o]; if (G < .5) continue; const f = min(1, (1 - q) * k * 1.3), a = l.a[e], h = A[o + 1] / G, y = a + (h - a) * f; if (h < 1e-4 && a < 1e-4) continue; l.a[e] = y < .003 ? 0 : y; if (C && A[o + 1] > 1e-4) { const t = clamp(f * h / max(y, 1e-3)); for (let c = 0; c < 3; c++) C[g + c] = clamp(C[g + c] + (A[o + 2 + c] / A[o + 1] - C[g + c]) * t + .5, 0, 255); if (p) p[e] += (A[o + 5] / A[o + 1] - p[e]) * t; } }
    }
    // ---------------------------------------------------------------- strokes: undo, log
    const RX = PW * 4, RY = PH * 4; /* the log counts places in quarter pixels of the skin picture */
    function basla(s, sessiz) { ST = { s: Object.assign({}, s), p: [], y: {}, w: null }; ST.sessiz = sessiz; for (const ad of [s.ad].concat(s.esit || [])) { const l = kat(ad); ST.y[ad] = { a: null, l, k: null }; } return ST; }
    /** keep what lies under the brush before it changes: tiles of 32 */
    function sakla(l, Y, x, y, hw) { const w = l.w, n = Math.ceil(w.W / 32); if (!Y.k) Y.k = new Map(); for (let j = max(0, floor((y - hw) / 32)); j <= min(floor((w.H - 1) / 32), floor((y + hw) / 32)); j++) for (let i = max(0, floor((x - hw) / 32)); i <= min(n - 1, floor((x + hw) / 32)); i++) { const id = j * n + i; if (!Y.k.has(id)) Y.k.set(id, karo(l, i * 32, j * 32)); } }
    function karo(l, x, y) { const w = l.w, m = min(32, w.W - x), n = min(32, w.H - y), a = new Float32Array(m * n), c = l.c ? new Uint8Array(m * n * 3) : null, p = l.p ? new Float32Array(m * n) : null; for (let j = 0; j < n; j++) { const o = (y + j) * w.W + x; a.set(l.a.subarray(o, o + m), j * m); if (c) c.set(l.c.subarray(o * 3, (o + m) * 3), j * m * 3); if (p) p.set(l.p.subarray(o, o + m), j * m); } return { x, y, m, n, a, c, p }; }
    function karoKoy(l, k) { const w = l.w, e = karo(l, k.x, k.y); for (let j = 0; j < k.n; j++) { const o = (k.y + j) * w.W + k.x, q = j * k.m; l.a.set(k.a.subarray(q, q + k.m), o); if (k.c) l.c.set(k.c.subarray(q * 3, (q + k.m) * 3), o * 3); if (k.p) l.p.set(k.p.subarray(q, q + k.m), o); } kirlet(w, k.x, k.y, k.x + k.m - 1, k.y + k.n - 1); return e; }
    /** one touch at a place of the picture; belongs to the open stroke */
    function vur(pu, pv, kk = 1) { const s = ST.s, X = round(pu * RX), Y = round(pv * RY), K = round(clamp(kk) * 255); ST.p.push(X, Y, K); vurHam(s, X, Y, K); }
    function vurHam(s, X, Y, K) { const pu = X / RX, pv = Y / RY; for (const ad in ST.y) { const Q = ST.y[ad], w = Q.l.w, x = (pu - w.u0) / (w.u1 - w.u0) * w.W - .5, y = (pv - w.v0) / (w.v1 - w.v0) * w.H - .5; if (x < -20 || y < -20 || x > w.W + 20 || y > w.H + 20) continue; if (!ST.sessiz) sakla(Q.l, Q, x, y, s.r * 26 * w.s * 3 + 3); dab(ad === s.ad ? s : Object.assign({}, s, { ad, tur: s.esitTur || s.tur }), x, y, K / 255); } }
    function bitir() { const t = ST; ST = null; if (!t || !t.p.length) return null; sur++; if (t.sessiz) return t; GUN.length = GI; GUN.push(t); if (GUN.length > 400) { GUN.shift(); } GI = GUN.length; let n = 0; for (let i = GUN.length - 1; i >= 0; i--) if (GUN[i].y && ++n > 24) GUN[i].y = null; return t; }
    const degis = t => { for (const ad in t.y) { const Q = t.y[ad]; if (Q.k) for (const [id, k] of Q.k) Q.k.set(id, karoKoy(Q.l, k)); } sur++; };
    /** all strokes as JSON: header + differences in one byte each where possible */
    function yaz() { return GUN.slice(0, GI).map(t => { const o = []; let x = 0, y = 0; for (let i = 0; i < t.p.length; i += 3) { const a = t.p[i], b = t.p[i + 1], dx = a - x, dy = b - y; if (abs(dx) < 120 && abs(dy) < 120) o.push(dx + 128, dy + 128, t.p[i + 2]); else o.push(255, a >> 8, a & 255, b >> 8, b & 255, t.p[i + 2]); x = a; y = b; } const s = Object.assign({}, t.s); return [s, b64(o)]; }); }
    function cal(Y) { for (const [s, z] of Y) { const o = d64(z), p = []; let x = 0, y = 0; for (let i = 0; i < o.length;) { if (o[i] === 255) { x = o[i + 1] << 8 | o[i + 2]; y = o[i + 3] << 8 | o[i + 4]; p.push(x, y, o[i + 5]); i += 6; } else { x += o[i] - 128; y += o[i + 1] - 128; p.push(x, y, o[i + 2]); i += 3; } } const t = basla(s, 1); t.p = p; for (let i = 0; i < p.length; i += 3) vurHam(s, p[i], p[i + 1], p[i + 2]); ST = null; t.sessiz = 0; t.y = null; GUN.push(t); } GI = GUN.length; }
    // ---------------------------------------------------------------- film → textures, only the changed rectangle
    function yukle(R) {
      for (const ad in KIR) {
        const w = W[ad], [x0, y0, x1, y1] = KIR[ad]; delete KIR[ad]; const m = x1 - x0 + 1, n = y1 - y0 + 1, z = m * n * 4, al = k => { if (!PAK[k] || PAK[k].length < z) PAK[k] = new Uint8Array(max(z, 262144)); return PAK[k]; }, A = al('a'), B = al('b'), KL = RENKLI[ad].map(k => L[k]).filter(l => l && l.r);
        const yol = (t, d, oy) => { const s = new THREE.DataTexture(d.subarray(0, z), m, n, THREE.RGBAFormat); R.copyTextureToTexture({ x: x0, y: y0 + oy }, s, t, 0); };
        let nem, yag, kiz, kop, mas, kur, dam, ayd, D; if (ad === 'y') { nem = L.nem; yag = L.yag; kiz = L.kizar; ayd = L.aydin; kop = L.kopuk; mas = L.maske; kur = L.kuru; dam = L.damla; D = kop || mas || dam ? al('d') : null; }
        for (let j = 0, o = 0; j < n; j++) for (let i = 0, e = (y0 + j) * w.W + x0; i < m; i++, e++, o += 4) {
          let r = 0, g = 0, b = 0, a = 0, pr = 0, ps = 0; for (let q = 0; q < KL.length; q++) { const l = KL[q], t = l.a[e]; if (t < .002) continue; const u = 1 - t, c = l.c, f = e * 3; r = r * u + LIN[c[f]] * t; g = g * u + LIN[c[f + 1]] * t; b = b * u + LIN[c[f + 2]] * t; a = a * u + t; if (l.p) { const v = l.p[e]; pr = pr * u + (v > 0 ? v : 0) * t; ps = ps * u + (v < 0 ? -v : 0) * t; } }
          A[o] = sqrt(r) * 255 + .5; A[o + 1] = sqrt(g) * 255 + .5; A[o + 2] = sqrt(b) * 255 + .5; A[o + 3] = a * 255 + .5;
          if (ad === 'y') { B[o] = clamp((nem ? nem.a[e] * .75 : 0) + (yag ? yag.a[e] : 0)) * 255; B[o + 1] = kiz ? clamp(kiz.a[e]) * 255 : 0; B[o + 2] = ayd ? clamp(ayd.a[e] * 1.3) * 255 : 0; B[o + 3] = 255; if (D) { D[o] = kop ? kop.a[e] * 255 : 0; D[o + 1] = mas ? mas.a[e] * 255 : 0; D[o + 2] = kur ? kur.a[e] * 255 : 0; D[o + 3] = dam ? dam.a[e] * 255 : 0; } }
          else { B[o] = clamp(pr / max(a, .02)) * 255; B[o + 1] = clamp(ps) * 255; B[o + 2] = 0; B[o + 3] = 255; }
        }
        if (ad === 'y') { yol(TX.F0, A, 0); yol(TX.F1, B, 0); if (D) yol(TX.B, D, 0); } else { yol(TX.I0, A, w.oy || 0); yol(TX.I1, B, w.oy || 0); }
      }
    }
    // ---------------------------------------------------------------- places: address on the skin ↔ picture
    const yerUV = a => { const T = H.T, o = TB.qy[a.f >> 1] * 6 + (a.f & 1) * 3, r = [T.IX[o], T.IX[o + 1], T.IX[o + 2]]; return [0, 1].map(c => T.uvA[r[0] * 2 + c] * a.b[0] + T.uvA[r[1] * 2 + c] * a.b[1] + T.uvA[r[2] * 2 + c] * a.b[2]); }, harYer = (u, v) => { const a = H.adr(u, v); ac(); return a && yerUV(a); };
    /** place on the picture → address (null in a hole) */
    function adres(pu, pv) { ac(); for (const w of [W.g, W.d, W.y]) { const x = floor((pu - w.u0) / (w.u1 - w.u0) * w.W), y = floor((pv - w.v0) / (w.v1 - w.v0) * w.H); if (x < 0 || y < 0 || x >= w.W || y >= w.H) continue; let f = -1; for (let k = 0; k < 6 && f < 0; k++) for (const [i, j] of [[0, 0], [k, 0], [-k, 0], [0, k], [0, -k]]) { const e = clamp(y + j, 0, w.H - 1) * w.W + clamp(x + i, 0, w.W - 1); if (w.Q[e] >= 0) { f = w.Q[e]; break; } } if (f < 0) continue; const T = H.T, o = TB.qy[f >> 1] * 6 + (f & 1) * 3, U = [0, 1, 2].map(k => [T.uvA[T.IX[o + k] * 2], T.uvA[T.IX[o + k] * 2 + 1]]), D = (U[1][0] - U[0][0]) * (U[2][1] - U[0][1]) - (U[2][0] - U[0][0]) * (U[1][1] - U[0][1]), X = pu - U[0][0], Y = pv - U[0][1], b1 = (X * (U[2][1] - U[0][1]) - (U[2][0] - U[0][0]) * Y) / D, b2 = ((U[1][0] - U[0][0]) * Y - X * (U[1][1] - U[0][1])) / D; return { f, b: [1 - b1 - b2, b1, b2] }; } return null; }
    const oku = (ad, pu, pv, ne = 'a') => { const l = L[ad]; if (!l) return 0; const w = l.w, x = floor((pu - w.u0) / (w.u1 - w.u0) * w.W), y = floor((pv - w.v0) / (w.v1 - w.v0) * w.H); return x < 0 || y < 0 || x >= w.W || y >= w.H ? 0 : l[ne][y * w.W + x]; };
    const tek = (s, u, v, k) => { const p = harYer(u, v); if (!p) return; const o = ST; basla(s); vur(p[0], p[1], 1); bitir(); ST = o; };
    const sonST = (s, u, v) => { const p = harYer(u, v); if (!p) return; const t = GUN[GI - 1]; if (t && t.dis === s.ad + s.tur + round(s.r * 20) + s.k && t.p.length < 900) { ST = t; if (!t.y) { t.sessiz = 1; t.y = {}; t.y[s.ad] = { l: kat(s.ad) }; } vur(p[0], p[1]); ST = null; } else { basla(s); vur(p[0], p[1]); const q = bitir(); if (q) q.dis = s.ad + s.tur + round(s.r * 20) + s.k; } };
    const mk = {
      U, H, L, kat, ac, basla, vur, bitir, yerUV, harYer, adres, oku, dab, get W() { return ac(); }, get surum() { return sur; }, get gunluk() { return GUN; }, get gi() { return GI; },
      /** redness that fades; r in cm */
      kizar(u, v, r = .5, k = .5) { const p = harYer(u, v); if (!p) return; mk.kizarUV(p[0], p[1], r, k); }, kizarUV(a, b, r, k) { ac(); const w = W.y; dab({ ad: 'kizar', r, k: clamp(k), tur: 'sur', yum: 1, tane: .25 }, (a - w.u0) / (w.u1 - w.u0) * w.W, (b - w.v0) / (w.v1 - w.v0) * w.H); },
      /** foam; k < 0 takes away */
      kopuk(u, v, r = 1, k = .4) { sonST({ ad: 'kopuk', r, k: min(1, abs(k)), tur: k < 0 ? 'sil' : 'sur', yum: .6, tane: .35 }, u, v); }, kopukOku(u, v) { const p = L.kopuk && harYer(u, v); return p ? oku('kopuk', p[0], p[1]) : 0; },
      /** takes everything off: paint, foam, cream */
      sil(u, v, r = 1, k = .6) { const p = harYer(u, v); if (!p) return; mk.silUV(p[0], p[1], r, k); }, silUV(a, b, r, k, L0) { for (const ad of L0 || Object.keys(KAT)) if (L[ad] && L[ad].r && !/^(kizar|donuk|kusur|yag)$/.test(ad)) { const s = { ad, r, k: clamp(k), tur: 'sil', yum: .6 }, t = GUN[GI - 1]; const w = L[ad].w; dab(s, (a - w.u0) / (w.u1 - w.u0) * w.W, (b - w.v0) / (w.v1 - w.v0) * w.H); } },
      boya(ad, u, v, r = .5, k = .5, renk = '#a04040') { if (!KAT[ad]) ad = 'kontur'; sonST({ ad, r, k: clamp(k), renk: kod(renk), tur: 'sur', yum: 1 }, u, v); },
      maskeTuru(ad) { const m = MASKE[ad]; if (!m) return; ac(); ozet.maske = ad; U.uMIslak.value.set(m[0]).convertSRGBToLinear(); U.uMKat.value.set(m[1]).convertSRGBToLinear(); U.uMKal.value = m[2]; U.uMPur.value.set(m[3], m[4]); U.uMCat.value = m[5]; U.uMTur.value = m[6]; }, get maske() { return ozet.maske; },
      temizle(ad) { const l = L[ad]; if (!l) return; l.a.fill(0); kirlet(l.w, 0, 0, l.w.W, l.w.H); sur++; }, hepsiKirli() { if (W) for (const k of 'ygd') kirlet(W[k], 0, 0, 1e5, 1e5); }, kirlet,
      get geriVar() { return GI > 0 && !!GUN[GI - 1].y; }, get yineleVar() { return GI < GUN.length && !!GUN[GI].y; }, geri() { if (!mk.geriVar) return false; degis(GUN[--GI]); return GUN[GI]; }, yinele() { if (!mk.yineleVar) return false; degis(GUN[GI++]); return GUN[GI - 1]; },
      /** the open stroke belongs to group g for the undo of a bench */
      durum() { return GI || ozet.maske ? { v: 1, y: yaz(), m: ozet.maske, kuru: U.uMKuru.value, isil: U.uMIsil.value, fiks: U.uMFiks.value } : null; },
      yukle(d) { if (!d) return; ac(); const y = JSON.stringify(yaz()); if (y === JSON.stringify(d.y)) return; for (const k in L) mk.temizle(k); GUN = []; GI = 0; if (d.m) mk.maskeTuru(d.m); U.uMKuru.value = d.kuru || 0; U.uMIsil.value = d.isil || 0; U.uMFiks.value = d.fiks || 0; cal(d.y); },
      ciz() { if (W && typeof SAHNE !== 'undefined' && SAHNE.R) { let v = 0; for (const k in KIR) v = 1; if (v) { const t = performance.now(); yukle(SAHNE.R); mk.sure = max(mk.sure || 0, performance.now() - t); } } },
      tik(dt) { const l = L.kizar; if (l && l.r) { kizT += dt; if (kizT > .5) { const f = exp(-kizT / 22); kizT = 0; let v = 0, w = l.w, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let e = 0; e < w.n; e++) if (l.a[e] > 0) { l.a[e] = l.a[e] < .012 ? 0 : l.a[e] * f; const x = e % w.W, y = (e - x) / w.W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; v = 1; } if (v) kirlet(w, x0, y0, x1, y1); l.r = v; } } mk.ciz(); },
      at() { if (TX) for (const k in TX) TX[k].dispose(); for (const k in L) delete L[k]; TX = null; }
    };
    if (durum) mk.yukle(durum); return mk;
  }
  const maskeOku = () => null;
  return { yap, KAT, WD, EKS, MASKE, taban };
})();
/*TEZGAHLAR*/
