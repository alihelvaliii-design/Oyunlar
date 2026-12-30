// SAC: real strands of hair and the five hair benches (yikama, kesim, boya, fon, topuz). Owner: team sac
// Engine: G guide strands ("lock", tutam) walk over a distance field of head + shoulders; every drawn hair is a thin ribbon hung on three guides in the vertex shader; length per hair, colour/wet/foam per guide and place along the hair
const SAC = (() => {
  const K = 20, M = 36, B = 24, US = 1.35, v3 = (x, y, z) => new THREE.Vector3(x, y, z), has = n => { try { return eval('typeof ' + n) !== 'undefined'; } catch (e) { return false; } }, ses = (ad, o) => { if (has('SND')) try { SND.cal(ad, o); } catch (e) { } }, dongu = (ad, on, o) => { if (has('SND')) try { SND.dongu(ad, on, o); } catch (e) { } };
  const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11;
  // ---------------------------------------------------------------- where hair grows: lowest height (template) by a = 0 middle of the forehead .. 1 back of the neck
  const CZ = [[0, 13.75], [.07, 13.95], [.15, 14.1], [.23, 13.75], [.3, 12.7], [.37, 11.1], [.44, 9.7], [.5, 8.4], [.54, 6.9], [.575, 5.7], [.6, 7.6], [.625, 8.5], [.7, 8.3], [.73, 6.4], [.76, 4], [.79, 2.1], [.83, .9], [.9, .3], [1, -.2]];
  const cizgiY = a => { let i = 1; while (i < CZ.length - 1 && CZ[i][0] < a) i++; const p = CZ[i - 1], q = CZ[i], t = sstep(p[0], q[0], a); return lerp(p[1], q[1], t); };
  const aci = (x, y, z) => abs(atan2(x, z - 4 * sstep(-3, 3, y))) / PI;
  /** 0 bare skin .. 1 full hair, for a place of the template */
  function kafaDeri(x, y, z, erk = 0, dok = 0) { const a = aci(x, y, z); let c = cizgiY(a) + .25 * sin(x * 3.1 + 1) + .15 * sin(x * 7.3 + z * 5); c += erk * (.2 + .75 * exp(-(((a - .24) / .07) ** 2))) + dok * (1.1 * exp(-((a / .16) ** 2)) + 3.1 * exp(-(((a - .24) / .09) ** 2))); if (a > .47 && a < .62) c += erk ? -.8 : 2.2 * sstep(.47, .53, a); return sstep(-.5, .95, y - c); }
  // ---------------------------------------------------------------- pictures shared by all heads
  let LIF = null; /** fine strands across a ribbon: R light, G height, B number of the strand */
  function lifDoku() {
    if (LIF) return LIF; const n = 256, r = rasgele(11), h = new Float32Array(n * n), d = new Uint8Array(n * n * 4).fill(0); 
    for (let s = 0; s < 150; s++) { const x0 = r() * n, w = r.a(.8, 2.4), a1 = r.a(0, 3), f1 = r.i(2) + 1, p1 = r() * TAU, z = r.a(.45, 1), l = r.a(.45, 1), id = r() * 255; for (let y = 0; y < n; y++) { const x = x0 + a1 * sin(y / n * TAU * f1 + p1) + .7 * sin(y / n * TAU * 3 + p1 * 2); for (let k = -3; k <= 3; k++) { const q = (floor(x) + k + n) % n, e = 1 - abs(floor(x) + k + .5 - x) / w; if (e <= 0) continue; const o = y * n + q, H = z * min(1, e * 1.5); if (H > h[o]) { h[o] = H; d[o * 4] = 255 * l * (.6 + .4 * e); d[o * 4 + 1] = 255 * H; d[o * 4 + 2] = id; } } } }
    /* A: loose strands with gaps, G: their number */ const h2 = new Float32Array(n * n); for (let i = 0; i < n * n; i++) d[i * 4 + 1] = d[i * 4 + 2]; for (let s = 0; s < 64; s++) { const x0 = (s + r.a(-.42, .42)) * 4, w = r.a(1.3, 3.1), a1 = r.a(0, 5), f1 = r.i(2) + 1, p1 = r() * TAU, z = r.a(.55, 1), id = r() * 255; for (let y = 0; y < n; y++) { const x = x0 + a1 * sin(y / n * TAU * f1 + p1); for (let k = -4; k <= 4; k++) { const q = (floor(x) + k + n) % n, e = 1 - abs(floor(x) + k + .5 - x) / w; if (e <= 0) continue; const o = y * n + q, H = z * min(1, e * 1.7); if (H > h2[o]) { h2[o] = H; d[o * 4 + 3] = 255 * H; d[o * 4 + 1] = id; } } } }
    LIF = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); LIF.wrapS = LIF.wrapT = THREE.RepeatWrapping; LIF.magFilter = THREE.LinearFilter; LIF.minFilter = THREE.LinearMipmapLinearFilter; LIF.generateMipmaps = true; LIF.anisotropy = 4; LIF.needsUpdate = true; return LIF;
  }
  const bosluk = (() => { let t; return () => t || (t = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat), t.needsUpdate = true, t); })();
  // ================================================================ GLSL
  /** surroundings from the scene's PMREM, any encoding */
  const G_CEV = `uniform sampler2D uCev;uniform float uCevVar;
#ifdef CEV_RGBE
vec4 envMapTexelToLinear(vec4 v){return vec4(v.rgb*exp2(v.a*255.-128.),1.);}
#else
vec4 envMapTexelToLinear(vec4 v){return v;}
#endif
#define ENVMAP_TYPE_CUBE_UV
#include <cube_uv_reflection_fragment>
vec3 cevre(vec3 d,float r){return uCevVar>.5?textureCubeUV(uCev,d,r).rgb:vec3(.55)*mix(.5,1.,d.y*.5+.5);}
`;
  const G_KIL = `precision highp sampler2D;
uniform sampler2D tP,tQ,tR,tD,tK,tE;uniform float uLm,uKal,uKat,uZ,uPx,uIsY,uDal,uGen;uniform vec3 uKM;
attribute vec4 aG,aO1,aO2,aO3,aR,aL;
vec3 don(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 ornek(sampler2D t,float g,float r){float f=floor(r);ivec2 i=ivec2(int(g),int(f));return mix(texelFetch(t,i,0),texelFetch(t,i+ivec2(0,1),0),r-f);}
/* one guide: place of the hair beside it */
vec3 yanK(float g,float r,vec3 o,float sik,out vec4 q,out vec3 t,out float amp){float f=min(floor(r),${M - 2}.);int j=int(f);ivec2 i=ivec2(int(g),j);vec4 a=texelFetch(tP,i,0),b=texelFetch(tP,i+ivec2(0,1),0);q=normalize(mix(texelFetch(tQ,i,0),texelFetch(tQ,i+ivec2(0,1),0),r-f));t=b.xyz-a.xyz;float w=mix(a.w,b.w,r-f);float yay=floor(mix(floor(a.w),floor(b.w),r-f))/200.;amp=mix(fract(a.w),fract(b.w),r-f)*4.;return mix(a.xyz,b.xyz,r-f)+don(q,o*yay*sik);}
vec3 vT_;vec3 vN_;vec3 vC_;vec4 vD_;float s_;
/* place of a hair at t = 0..1 along it, head space */
vec3 kil(float t){
 vec4 e=texelFetch(tE,ivec2(int(aG.x),0),0),e2=texelFetch(tE,ivec2(int(aG.x),1),0);float s=pow(t,1.06)*aL.x;s_=s;
 float r=float(${M - 1})*pow(clamp(s*e.x/uLm,0.,.9999),1./${US});
 float kum=clamp(e.z*smoothstep(.5,9.,s),0.,1.)*.97;vec3 w=vec3(aO1.w,aO2.w,aO3.w);w=mix(w,vec3(1.,0.,0.),kum);float dar=1.-kum*.72;
 vec4 q,q2;vec3 T,T2;float am,am2;vec3 P=yanK(aG.x,r,aO1.xyz,dar,q,T,am)*w.x;T=normalize(T)*w.x;
 if(w.y>.02){P+=yanK(aG.y,r,aO2.xyz,dar,q2,T2,am2)*w.y;T+=normalize(T2)*w.y;}else P*=1.;
 if(w.z>.02){P+=yanK(aG.z,r,aO3.xyz,dar,q2,T2,am2)*w.z;T+=normalize(T2)*w.z;}
 float ws=w.x+(w.y>.02?w.y:0.)+(w.z>.02?w.z:0.);P/=ws;T=normalize(T);
 vec3 n=don(q,vec3(0.,1.,0.)),b=don(q,vec3(0.,0.,1.));
 /* layers, curl, wave, frizz */
 float kk=s/(s+uKat);P+=n*(aL.y-.35)*uKal*kk*e2.z;
 float ph=e.y*s+e.w+(aR.x-.5)*mix(1.5,.35,e.z),yas=e2.y;float ka=am*smoothstep(0.,2.5,s);vec2 h=vec2(cos(ph)*mix(1.,.3,yas),sin(ph));P+=(n*h.x+b*h.y)*ka;T=normalize(T+(n*-sin(ph)*mix(1.,.3,yas)+b*cos(ph))*ka*e.y);
 float fz=e2.x*uDal*(.25+1.5*aR.y*aR.y*aR.y)*smoothstep(0.,6.,s)*(.5+s*.045);vec2 f1=vec2(sin(s*(.55+aR.z*.5)+aR.x*40.),cos(s*(.45+aR.w*.6)+aR.z*31.))*fz+vec2(sin(s*1.9+aR.w*50.),cos(s*2.2+aR.y*50.))*fz*.22;P+=n*f1.x+b*f1.y;T=normalize(T+(n*cos(s*(.55+aR.z*.5)+aR.x*40.)*.6-b*sin(s*(.45+aR.w*.6)+aR.z*31.)*.6)*fz);
 /* never through the head */
 vec3 k=P-uKM;float R=length(k);vec2 kv=vec2(atan(k.x,k.z)/6.2831853+.5,asin(clamp(k.y/R,-1.,1.))/3.1415927+.5);float R0=texelFetch(tK,ivec2(int(kv.x*127.99),int(kv.y*63.99)),0).r;float mi=.03+(.02+aL.y*.14)*min(1.,s*.4);if(P.y>1.5&&R<R0+mi)P+=k/R*(R0+mi-R);
 float br=clamp(s/uLm,0.,.999)*float(${B - 1});vC_=ornek(tR,aG.x,br).rgb;vD_=ornek(tD,aG.x,br);
 vT_=T;vN_=normalize(mix(n,k/R,P.y>2.?.45:.15));return P;}
`;
  const V_ANA = `#include <common>
#include <shadowmap_pars_vertex>
${G_CEV}${G_KIL}
varying vec3 vT,vN,vVw,vC,vAm,vSp;varying vec4 vD,vS;varying vec2 vU;varying float vAl;
void main(){
 float t=position.y;vec3 P=kil(t);vec4 mv=modelViewMatrix*vec4(P,1.);vec3 T=normalize(normalMatrix*vT_),N=normalize(normalMatrix*vN_),V=normalize(-mv.xyz);
 float isl=vD_.r,kop=vD_.g,kr=vD_.b;float g=uGen*(.7+.6*aR.z)*(1.-.3*isl)*(1.+.7*kop+.35*kr);
 #ifdef INCE
 g*=mix(1.,.45,t);float px=-mv.z*uPx;float gp=max(g,px*1.05);vAl=clamp(g/gp,0.,1.)*mix(1.,.0,smoothstep(.72,1.,t));g=gp;
 #else
 g*=smoothstep(-.12,.16,t)*mix(1.,mix(.5,.86,aL.w),smoothstep(.45,1.,t))*mix(.22,1.,aL.z);vAl=1.;
 #endif
 #ifdef DERIN
 g*=DERIN;
 #endif
 vec3 sd=cross(T,V);float sl=length(sd);sd=sl>.02?sd/sl:vec3(1.,0.,0.);mv.xyz+=sd*position.x*g*.5+V*g*.12*(1.-abs(position.x));
 #ifndef DERIN
 vT=T;vVw=V;vU=vec2(position.x,s_);vC=vC_;vD=vD_;vS=vec4(aR.xyz,t);vN=normalize(N+sd*position.x*.22);
 float d0=1.-exp(-s_*.55);vS.w=t;float ao=mix(.55,1.,clamp(aL.y*.9+.3,0.,1.));ao*=mix(.45,1.,d0);ao*=mix(.62,1.,smoothstep(-.5,.35,(inverseTransformDirection(N,viewMatrix)).y+.25*aL.y));
 vec3 Nw=inverseTransformDirection(vN,viewMatrix);vAm=cevre(Nw,1.)*ao;vec3 Np=normalize(V-T*dot(T,V)+N*.35);vSp=cevre(inverseTransformDirection(reflect(-V,Np),viewMatrix),mix(.42,.18,isl))*ao;
 vec3 transformedNormal=N;vec4 worldPosition=modelMatrix*vec4(P,1.);
 #include <shadowmap_vertex>
 vD.a=vD_.a;vAl*=1.;vC*=1.;vC=mix(vC,vC*ao,0.);vS.z=ao;
 #endif
 gl_Position=projectionMatrix*mv;
}`;
  const F_ANA = `#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D tL;uniform float uZ,uPar,uOrt,uSaydam,uLm;uniform vec3 uKrem,uAmber,uKop;
varying vec3 vT,vN,vVw,vC,vAm,vSp;varying vec4 vD,vS;varying vec2 vU;varying float vAl;
float lob(vec3 T,vec3 H,float e){float d=dot(T,H);return smoothstep(-1.,0.,d)*pow(sqrt(max(0.,1.-d*d)),e);}
void main(){
 float isl=vD.r,kop=clamp(vD.g*1.3,0.,1.),kr=clamp(vD.b*1.25,0.,1.);
 #ifdef INCE
 float al=vAl*uSaydam;vec4 l=vec4(.75+.25*vS.y,1.,vS.x,1.);
 #else
 vec4 l=texture2D(tL,vec2(vU.x*.05+vS.x*7.,vU.y*.02+vS.y*5.));float gn=2./max(fwidth(vU.x),1e-4),lv=clamp(log2(gn/2.3),1.,3.2),l0=floor(lv);vec4 la=texture2D(tL,vec2(vU.x*.0078*exp2(l0)+vS.y*9.,vU.y*.006*exp2(l0)+vS.x*3.),-.6),lb=texture2D(tL,vec2(vU.x*.0156*exp2(l0)+vS.y*9.,vU.y*.012*exp2(l0)+vS.x*3.),-.6);vec4 l2=mix(la,lb,smoothstep(.3,.7,lv-l0));
 l.r=clamp(l.r*.45+l2.g*.6,0.,1.);l.b=l2.g;float e=1.-abs(vU.x);float al=clamp((l2.a-mix(.36,.1,smoothstep(.55,.0,vS.w*uLm/14.))+min(0.,e-.3)*1.4)*2.4,0.,1.)*smoothstep(-.12,.4,vU.y);
 float uc=smoothstep(.72+.24*l.b,1.,vS.w);al*=1.-uc*step(.02,vS.w);al=mix(al,step(.1,e),max(kop,kr)*.7);
 al=(al-.5)/max(fwidth(al),.02)+.5;if(al<.12)discard;al=clamp(al,0.,1.);
 #endif
 vec3 c=pow(vC,vec3(2.25))*.92;float tn=.55+.8*l.r+.12*(vS.x-.5);c*=mix(tn,1.,max(kop,kr)*.7);c=mix(c,c*c*.5+c*.28,isl*(1.-kr));
 c=mix(c,uKrem*(.85+.25*l.r),kr);c=mix(c,vec3(.86,.88,.9),kop);
 vec3 T=normalize(vT),N=normalize(vN),V=normalize(vVw);float jt=(l.r-.5)*.16+(vS.x-.5)*.05;vec3 T1=normalize(T+N*(-.09+jt)),T2=normalize(T+N*(.14+jt));
 float par=uPar*(1.+1.5*isl)*(1.-.8*kop)*(1.-.5*kr),e1=mix(70.,190.,isl),e2=mix(11.,18.,isl);vec3 tc=pow(max(c,vec3(1e-4)),vec3(.55));
 vec3 o=c*vAm*uOrt*.8+vSp*par*(.05+tc*.32)*(.55+.6*l.r)*uOrt;
 #if NUM_DIR_LIGHTS > 0
 vec3 L,H,rn;float sh,tl,df,nl;DirectionalLight dl;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 DirectionalLightShadow ds;
 #endif
 #pragma unroll_loop_start
 for(int i=0;i<NUM_DIR_LIGHTS;i++){dl=directionalLights[i];L=dl.direction;sh=1.;
 #if defined(USE_SHADOWMAP) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
 ds=directionalLightShadows[i];sh=receiveShadow?getShadow(directionalShadowMap[i],ds.shadowMapSize,ds.shadowBias-.0012,ds.shadowRadius,vDirectionalShadowCoord[i]):1.;sh=mix(.34,1.,sh);
 #endif
 sh*=vS.z;tl=dot(T,L);nl=dot(N,L);df=sqrt(max(0.,1.-tl*tl));df=mix(df,1.,max(kop,kr)*.8)*clamp(nl*.62+.42,0.,1.);H=normalize(L+V);
 rn=c*df*.62+vec3(1.)*lob(T1,H,e1)*.12*par*clamp(nl+.45,0.,1.)*(.35+.9*l.r)+tc*c*0.+tc*lob(T2,H,e2)*.12*par*clamp(nl*.7+.4,0.,1.)*(.4+.9*l.r);
 rn+=tc*pow(max(0.,dot(-L,V)),5.)*.35*(1.-abs(dot(N,V)))*(1.-kr);
 o+=rn*dl.color*sh;}
 #pragma unroll_loop_end
 #endif
 float am=vD.a*(.55+.45*sin(uZ*4.));o=mix(o,uAmber*(.45+.5*l.r)*(vS.z*.6+.4),clamp(am*1.1,0.,.8));
 gl_FragColor=vec4(o,al);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
  const F_DERIN = `#include <packing>
void main(){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`;
  // cap of roots on the skin: dark ground under the hair, soft at the hairline
  const V_KEP = `#include <common>
#include <shadowmap_pars_vertex>
uniform sampler2D tR,tD;attribute vec2 aM;varying vec3 vC,vN,vP;varying float vM;${G_CEV}varying vec3 vAm;void main(){vC=texelFetch(tR,ivec2(int(aM.y),0),0).rgb;vM=aM.x;vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position+normal*.035,1.);vAm=cevre(inverseTransformDirection(vN,viewMatrix),1.);vec3 transformedNormal=vN;vec4 worldPosition=modelMatrix*vec4(position,1.);
#include <shadowmap_vertex>
gl_Position=projectionMatrix*mv;}`;
  const F_KEP = `#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform float uOrt,uKepK;varying vec3 vC,vN,vP,vAm;varying float vM;float hs(vec3 p){return fract(sin(dot(floor(p),vec3(12.98,78.23,37.71)))*43758.5);}
void main(){vec3 c=pow(vC,vec3(2.2))*.7;float n=hs(vP*16.)*.5+hs(vP*9.+3.)*.5;float a=smoothstep(.0,1.15,vM*(.8+.4*n))*uKepK;vec3 N=normalize(vN),o=c*vAm*uOrt*.55;
 #if NUM_DIR_LIGHTS > 0
 DirectionalLight dl;float sh;
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 DirectionalLightShadow ds;
 #endif
 #pragma unroll_loop_start
 for(int i=0;i<NUM_DIR_LIGHTS;i++){dl=directionalLights[i];sh=1.;
 #if defined(USE_SHADOWMAP) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
 ds=directionalLightShadows[i];sh=getShadow(directionalShadowMap[i],ds.shadowMapSize,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[i]);
 #endif
 o+=c*dl.color*sh*clamp(dot(N,dl.direction)*.7+.2,0.,1.);}
 #pragma unroll_loop_end
 #endif
 gl_FragColor=vec4(o,a);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`;
  // ================================================================ distance field: head by direction from uKM, body as rings of ellipses
  const KM = [0, 8, 1.5], AW = 64, AH = 32;
  function alanYap(H) {
    const T = H.T, P = H.P, X = T.X, R = new Float32Array(AW * AH), im = new Uint8Array(T.n); for (let q = 0; q < T.nq; q++) if (T.ada[q] < 1) for (let k = 0; k < 4; k++) im[T.F[q * 4 + k]] = 1;
    let om = 0, arka = 0; for (let i = 0; i < T.n; i++) { if (!im[i]) { const y = X[i * 3 + 1]; if (y < -8 && y > -12) { om = max(om, abs(P[i * 3])); arka = min(arka, P[i * 3 + 2]); } continue; } const ty = X[i * 3 + 1]; if (ty < .4) continue; const x = P[i * 3], y = P[i * 3 + 1] - KM[1], z = P[i * 3 + 2] - KM[2]; let r = sqrt(x * x + y * y + z * z); if (abs(X[i * 3]) > 7.25 && ty < 8.2 && ty > 2) r = min(r, 7.5); const u = (atan2(x, z) / TAU + .5) * AW, w = (Math.asin(y / r) / PI + .5) * AH; for (let b = floor(w - .7); b <= w + .7; b++) for (let a = floor(u - .7); a <= u + .7; a++) { if (b < 0 || b >= AH) continue; const k = b * AW + (a + AW) % AW; if (r > R[k]) R[k] = r; } }
    for (let it = 0; it < 24; it++) { let bos = 0; const Q = R.slice(); for (let b = 0; b < AH; b++) for (let a = 0; a < AW; a++) { const k = b * AW + a; if (Q[k]) continue; let s = 0, n = 0; for (let j = max(0, b - 1); j <= min(AH - 1, b + 1); j++) for (let i = -1; i < 2; i++) { const v = Q[j * AW + (a + i + AW) % AW]; if (v) { s += v; n++; } } if (n) R[k] = s / n; else bos++; } if (!bos) break; }
    const Q = R.slice(); for (let b = 0; b < AH; b++) for (let a = 0; a < AW; a++) { let s = 0, n = 0; for (let j = max(0, b - 1); j <= min(AH - 1, b + 1); j++) for (let i = -1; i < 2; i++) { const w = (i ? 1 : 2) * (j - b ? 1 : 2); s += w * Q[j * AW + (a + i + AW) % AW]; n += w; } R[b * AW + a] = s / n; } for (const b of [0, AH - 1]) { let s = 0; for (let a = 0; a < AW; a++) s += R[b * AW + a]; for (let a = 0; a < AW; a++) R[b * AW + a] = s / AW; }
    const d = new Float32Array(128 * 64 * 4); const oku = (u, w) => { u = u * AW - .5; w = clamp(w * AH - .5, 0, AH - 1.001); const i = floor(u), j = floor(w), f = u - i, g = w - j, a = (i + AW) % AW, b = (i + 1 + AW) % AW; return lerp(lerp(R[j * AW + a], R[j * AW + b], f), lerp(R[(j + 1) * AW + a], R[(j + 1) * AW + b], f), g); }; for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) d[(j * 128 + i) * 4] = oku((i + .5) / 128, (j + .5) / 64);
    const t = new THREE.DataTexture(d, 128, 64, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; om = max(15, om || 17); let kap = 1.1;
    /** distance to the skin or cape */
    function f(x, y, z) {
      let d = 99; const qy = y - KM[1], qz = z - KM[2], r = sqrt(x * x + qy * qy + qz * qz) || 1e-6; if (y > -1.5) d = r - oku(atan2(x, qz) / TAU + .5, Math.asin(clamp(qy / r, -1, 1)) / PI + .5);
      if (y < 5) { const t = clamp((-2.6 - y) / 7.6), t2 = t * t * (3 - 2 * t), al = max(0, -10.2 - y), a = lerp(4.9, om, t2 * t) + al * .06, b = lerp(4.7, 8.6, t2) + min(al, 14) * .1, zc = lerp(.3, -1.6, t), X = x / a, Z = (z - zc) / b, q = sqrt(X * X + Z * Z); const e = (q - 1) * lerp(min(a, b), b, t) - (t > .2 ? kap : .3); if (y < -2 || e > 0 || d > 90) d = min(d, y > 2 ? max(e, (y - 2) * .8) : e); } return d;
    }
    const g = [0, 0, 0]; return { f, t, om, get kap() { return kap; }, set kap(v) { kap = v; }, /** normal at a place, d known */ n(x, y, z, d) { const e = .35; g[0] = f(x + e, y, z) - d; g[1] = f(x, y + e, z) - d; g[2] = f(x, y, z + e) - d; const l = 1 / (hypot(g[0], g[1], g[2]) || 1); g[0] *= l; g[1] *= l; g[2] *= l; return g; } };
  }
  // ================================================================ styles
  /** sac{…} of a person → numbers of the engine */
  function stilCoz(s, k) {
    const ad = String(s.stil || 'duz').toLowerCase(), v = (...a) => a.some(q => ad.includes(q)), erk = k && (k.cins === 'e' || k.sekil && k.sekil.erkek > .5), z = { ad, erk, ayrim: s.ayrim === undefined ? .35 : +s.ayrim, hacim: .5, kivAmp: 0, kivAdim: 9, yassi: .9, kum: .35, dal: .5, onu: s.onu || 'yok', topla: s.topla || '', kat: .25, kisa: false, fade: 0, dok: 0, renk: s.renk || '#2b1a10', dip: s.dip, beyaz: +s.beyaz || 0, tohum: s.tohum || 1, uzun: s.uzun || (erk ? 6 : 32), kalin: s.kalin === undefined ? .5 : +s.kalin, sik: s.sik === undefined ? .8 : +s.sik, seyrek: 0 };
    const w = s.dalga || 0, c = s.kivir || 0; z.kivAmp = w * .8; z.kivAdim = lerp(13, 10, w); z.kum = .3 + w * .15;
    if (v('dalga')) { z.kivAmp = max(z.kivAmp, .5 + w * .5); z.hacim = .6; z.kum = .5; } if (v('kivir', 'bukle', 'afro') || c > .55) { z.kivir = true; const q = max(c, .55); z.kivAmp = lerp(.95, .5, q); z.kivAdim = lerp(6.2, 3.1, q); z.yassi = 0; z.kum = .78; z.hacim = .85 + q * .25; z.dal = .55; } else if (c > .05) { z.kivAmp = max(z.kivAmp, c * 1.3); z.yassi = .5; z.kum = .55; }
    if (v('bob', 'kut', 'küt') && z.uzun > 26) z.uzun = 24; if (v('bob', 'kut', 'küt')) z.kat = 0; if (v('katli', 'katlı')) z.kat = .8; if (v('kakul', 'kâkül', 'percem', 'perçem')) z.onu = s.onu || 'kakul'; if (z.onu === true) z.onu = 'kakul';
    if (v('kisa', 'fade', 'buzz', 'asker', 'amerikan', 'sifir', 'numara', 'seyrek', 'kel', 'pixie', 'erkek') || (erk && z.uzun <= 13)) { z.kisa = true; z.uzun = min(z.uzun, 13); z.yan = .55; z.hacim = .5; if (z.onu === 'yok' || !['yan', 'geri', 'one', 'dik', 'daginik', 'kakul'].includes(z.onu)) z.onu = z.onu === 'kakul' ? 'one' : ['yan', 'one', 'geri', 'dik'][(z.tohum * 7 + 3) % 4]; if (!z.kivir) z.kivAmp *= .35; }
    if (v('fade', 'amerikan')) { z.fade = 1; z.yan = .14; } if (v('buzz', 'asker', 'sifir', 'numara')) { z.buzz = true; z.uzun = clamp(s.uzun || .9, .25, 2.2); z.yan = .9; } if (v('seyrek', 'kel')) z.seyrek = .7; if (s.seyrek) z.seyrek = +s.seyrek; z.dok = z.seyrek; if (v('topuz')) z.topla = z.topla || 'topuz'; if (v('kuyruk', 'at')) z.topla = z.topla || 'kuyruk'; if (v('orgu', 'örgü')) z.topla = z.topla || 'orgu'; if (z.topla && z.uzun < 26) z.uzun = 32; if (z.topla === true) z.topla = 'topuz'; return z;
  }
  // ================================================================ one head of hair
  function yap(H, sac, durum) {
    const t0 = performance.now(), Z = stilCoz(sac || {}, H.kimlik), A = alanYap(H), T = H.T, r = rasgele((Z.tohum || 1) * 31 + 7), g = new THREE.Group(), q = V.q;
    const G = [230, 330, 430][q], Lm = Z.kisa ? max(1.2, Z.uzun * 1.45) : Z.uzun * 1.3 + 4, S = { g, H, Z, A, G, Lm, K, B, surum: 1 };
    // -------------------------------------------------------------- places on the scalp: list of triangles by surface
    const X = T.X, P = H.P, N_ = H.N, F = T.F, C = [], cum = []; let top = 0; const maske = (x, y, z) => kafaDeri(x, y, z, Z.erk ? 1 : 0, Z.dok);
    for (let i = 0; i < T.nq; i++) { if (T.ada[i]) continue; const o = i * 4, a = F[o] * 3, c = F[o + 2] * 3; if (X[a + 1] < -2) continue; const x = (X[a] + X[c]) / 2, y = (X[a + 1] + X[c + 1]) / 2, z = (X[a + 2] + X[c + 2]) / 2; if (y < cizgiY(aci(x, y, z)) - 1.6) continue; if (abs(x) > 7.2 && y < 8.4 && z > -1.6) continue; const b = F[o + 1] * 3, d = F[o + 3] * 3, ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], wx = P[d] - P[b], wy = P[d + 1] - P[b + 1], wz = P[d + 2] - P[b + 2]; top += hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx) / 2; C.push(i); cum.push(top); }
    const kokSec = u => { const w = u * top; let a = 0, b = cum.length - 1; while (a < b) { const m = a + b >> 1; if (cum[m] < w) a = m + 1; else b = m; } const o = C[a] * 4, s = r(), t = r(), W = [(1 - s) * (1 - t), s * (1 - t), s * t, (1 - s) * t], q = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) { const v = F[o + k] * 3; for (let c = 0; c < 3; c++) { q[c] += P[v + c] * W[k]; q[3 + c] += N_[v + c] * W[k]; q[6 + c] += X[v + c] * W[k]; } } const l = 1 / hypot(q[3], q[4], q[5]); q[3] *= l; q[4] *= l; q[5] *= l; q[9] = maske(q[6], q[7], q[8]); return q; };
    // -------------------------------------------------------------- guides: spread evenly
    const aday = []; for (let i = 0; aday.length < G * 7 && i < G * 40; i++) { const k = kokSec((i * .61803398875) % 1); if (k[9] > .3) aday.push(k); }
    const uz = new Float32Array(aday.length).fill(1e9), KG = []; let sn = 0; for (let j = 0; j < G; j++) { const a = aday[sn]; KG.push(a); let en = -1, ei = 0; for (let i = 0; i < aday.length; i++) { const b = aday[i], d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < uz[i]) uz[i] = d; if (uz[i] > en) { en = uz[i]; ei = i; } } sn = ei; }
    S.KG = KG; const ayX = z => Z.ayrim * 4.4 * (Z.kisa ? 1 : clamp((z + 4) / 10, .25, 1)), Lr = new Float32Array(G), TN = new Float32Array(G * 9), RG = new Float32Array(G * 4); S.RG = RG; for (let i = 0; i < G * 4; i++) RG[i] = r();
    const A1 = [0, 0, 0]; S.yan = KG.map(k => k[0] < ayX(k[2]) ? -1 : 1); S.on = KG.map(k => { const a = aci(k[6], k[7], k[8]); return sstep(.27, .2, a) * sstep(12.2, 13, k[7]) * sstep(4.6, 6, k[8]); }); S.ust = KG.map(k => sstep(12.4, 14.6, k[7] + (k[8] < -3 ? (k[8] + 3) * .35 : 0)));
    // changeable per guide: root lift, bend of the tips, curl (by row), curl step, messiness
    const f32 = (n, v) => new Float32Array(n).fill(v); S.hac = f32(G, Z.hacim); S.uc = f32(G, 0); S.dag = f32(G, .25); S.kiv = f32(G * K, 0); S.adm = f32(G, Z.kivAdim); S.yas = f32(G, Z.yassi); S.kum = f32(G, Z.kum); S.par = f32(G, 1); S.bk = f32(G, 1); /* shape after washing: 0 = flat wet */
    const SK = Float32Array.from({ length: K }, (_, k) => Lm * pow(k / (K - 1), US)); S.SK = SK; for (let i = 0; i < G; i++) { const am = Z.kivAmp * (.8 + .45 * RG[i * 4]); S.adm[i] *= .88 + .24 * RG[i * 4 + 1]; for (let k = 0; k < K; k++) S.kiv[i * K + k] = am * sstep(0, Z.kivir ? 5 : 12, SK[k]); }
    // -------------------------------------------------------------- the walk of one guide over the head
    const Q = S.Q = new Float32Array(G * K * 3), YA = S.YA = f32(G * K, 1), GR = S.gr = [0, -1, 0]; S.bicim = 'stil';
    const crown = [0, 17.6, -2.4];
    /** wished direction at a place, as style wants */
    function akis(i, x, y, z, s, o) {
      const k = KG[i], R = i * 4; let fx, fy, fz; const b = S.bicim;
      if (b === 'geri') { fx = k[0] * .05; fy = .1; fz = -1; } else if (b === 'yikama') { fx = -x * .06; fy = -.15; fz = -1; }
      else if (Z.kisa) { const u = S.ust[i], dx = x - crown[0], dz = z - crown[2] + .8; const l = hypot(dx, dz) || 1; let ux = dx / l * .5, uz = dz / l * .5, uy = 0; const on = Z.onu, sd = S.yan[i]; if (on === 'yan') { ux += -sign(Z.ayrim || 1) * .9; uz += .25; if (Z.ayrim > 0 ? k[0] > ayX(k[2]) : k[0] < ayX(k[2])) ux = sign(Z.ayrim || 1) * .9; } else if (on === 'geri') { uz = -1; ux = x * .04; } else if (on === 'dik') { uz = -.5; ux += -.35; uy = .35; } else { uz += .8; ux += .15; } fx = lerp(dx / l * .2, ux, u); fz = lerp(-.32, uz, u); fy = lerp(-1, uy - 1.3 * sstep(3, 6, abs(x)), u); }
      else if (S.on[i] > .5 && (Z.onu === 'kakul' || Z.onu === 'perde' || Z.onu === 'yan')) { if (Z.onu === 'kakul') { fx = k[0] * .05; fy = -.35; fz = .8; } else if (Z.onu === 'perde') { fx = (k[0] > 0 ? 1 : -1) * (.35 + s * .09); fy = -.4; fz = .75 - s * .06; } else { fx = -sign(Z.ayrim || 1) * (.55 + s * .05); fy = -.4; fz = .65; } }
      else { const zz = clamp(z, -2.4, 9), px = ayX(zz) * .9; fx = x - px; fz = z - zz; fy = y - 17; const l = hypot(fx, fz); { const e = 1.3 * sstep(-5.5, -1, z); if (abs(fx) < e) fx = S.yan[i] * e; } if (l > 0) { fx /= l + .5; fz /= l + .5; } fz -= .34 + .3 * sstep(3, 9, k[2]); fy = -.25 - .9 * sstep(15, 8, y); }
      o[0] = fx; o[1] = fy; o[2] = fz;
    }
    const w3 = [0, 0, 0]; let sap = 0;
    function yur(i, ab) {
      if (S.topYol && S.topYol(i)) return; const k = KG[i], R = i * 4, kis = Z.kisa, bi = S.bicim, siki = bi === 'geri' || bi === 'yikama', hac = siki ? .12 : S.hac[i], uc = S.uc[i], dg = S.dag[i]; let x = k[0], y = k[1], z = k[2], nx = k[3], ny = k[4], nz = k[5];
      akis(i, x, y, z, 0, w3); let e = w3[0] * nx + w3[1] * ny + w3[2] * nz, fx = w3[0] - nx * e, fy = w3[1] - ny * e, fz = w3[2] - nz * e, l = hypot(fx, fy, fz) || 1; fx /= l; fy /= l; fz /= l; const o9 = i * 9; if (ab) { TN[o9] = fx; TN[o9 + 1] = fy; TN[o9 + 2] = fz; }
      const u = kis ? S.ust[i] : 1, sert = kis ? lerp(.55, Z.onu === 'dik' ? 1.7 : Z.onu === 'geri' ? .95 : .8, u) : 1, lift = siki ? .1 : (kis ? .5 : (.25 + 1.1 * hac) * (.06 + .94 * sstep(14.2, 17.4, y))) * sert * (Z.kivir ? 1.5 : 1); let dx = nx * lift + fx, dy = ny * lift + fy, dz = nz * lift + fz; const jx = (RG[R] - .5), jy = RG[R + 1] - .5, jz = RG[R + 2] - .5, jt = .12 + dg * .35; dx += jx * jt; dy += jy * jt * .5; dz += jz * jt; l = 1 / hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l;
      const o = i * K * 3; Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; let s = 0; const don = siki ? 1.2 : kis ? (Z.onu === 'dik' ? .16 : .34) * (Z.kivir ? .5 : 1) : Z.kivir ? .2 : .42, kal = siki ? .28 : kis ? .5 + .6 * hac : (.3 + 1.3 * hac) * (.75 + .5 * Z.kalin), GX = GR[0], GY = GR[1], GZ = GR[2], hl = S.boyL ? S.boyL[i] : Lm, yt = z > 2.4 - RG[R + 3] * 1.6 ? 1 : -1, face = !(S.on[i] > .5 && Z.onu !== 'yok') || siki;
      for (let j = 1; j < K; j++) {
        const sg = SK[j] - SK[j - 1], ns = max(1, Math.ceil(sg / (s < 9 ? .55 : 1.3))), ds = sg / ns; for (let a = 0; a < ns; a++) {
          const d = A.f(x, y, z), h = (siki ? .12 : .1) + kal * (kis ? 1 - exp(-s * .17) : 1.75 * s / (s + 14)), on = 1 - sstep(h + .8, h + 4.5, d); akis(i, x, y, z, s, w3); let gx = nx, gy = ny, gz = nz; if (d < h + 5) { const n = A.n(x, y, z, d); gx = n[0]; gy = n[1]; gz = n[2]; }
          const alt = y < 4 ? sstep(6, 1, y) : 0, wf = on * (1 - alt) * (kis ? 1.15 : 1), wg = kis ? .1 + s * .06 : sstep(0, 5, s) * (.35 + .75 * (1 - on)) + alt + .15; let wx = w3[0] * wf + GX * wg, wy = w3[1] * wf + GY * wg, wz = w3[2] * wf + GZ * wg;
          if (d > h && d < h + 5 && y > -2) { const c = min(1, (d - h) * (kis ? .5 : .3)) * (1 - alt * .5) * (kis && u > .5 && abs(x) < 4 ? .15 : 1); wx -= gx * c; wy -= gy * c * .5; wz -= gz * c; } if (alt && !siki) { wz += yt * .3 * alt; if (y < -3 && d < h + 2.5) { wz += yt * .6; wx -= x * .012; } } if (d < h + 1) { const c = wx * gx + wy * gy + wz * gz; if (c < 0 || (!kis && s > .6 && d > h * .5)) { wx -= gx * c; wy -= gy * c; wz -= gz * c; } }
          if (face && !kis && z > 2.5 && y < 14.2 && y > -3 && s > 1.5) { const yk = (Z.kivir ? 6.8 : 5.9) + (z > 6 ? (z - 6) * .15 : 0) + .5 * RG[R]; if (abs(x) < yk) { wx += (x < 0 ? -1 : 1) * (yk - abs(x)) * .8; wz -= .5; } }
          if (uc && hl < 99) { const e = hl - s; if (e < 7 && e > -2) { const w = uc * .75 * sstep(7, 2, e); wx -= gx * w; wy -= gy * w; wz -= gz * w; } }
          const dn = don * (s < 2 ? .7 : 1) * ds; dx += wx * dn; dy += wy * dn; dz += wz * dn; if (dg > .3) { dx += sin(s * .6 + jx * 20) * dg * .07; dz += cos(s * .5 + jz * 20) * dg * .07; } l = 1 / hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; const x0 = x, y0 = y, z0 = z; x += dx * ds; y += dy * ds; z += dz * ds;
          const d2 = A.f(x, y, z), h2 = min(h, .08 + s * .5); if (d2 < h2) { const n = A.n(x, y, z, d2), m = min(h2 - d2, 1.5); x += n[0] * m; y += n[1] * m; z += n[2] * m; const c = dx * n[0] + dy * n[1] + dz * n[2]; if (c < 0) { dx -= n[0] * c; dy -= n[1] * c; dz -= n[2] * c; l = 1 / (hypot(dx, dy, dz) || 1); dx *= l; dy *= l; dz *= l; } }
          l = ds / (hypot(x - x0, y - y0, z - z0) || 1); x = x0 + (x - x0) * l; y = y0 + (y - y0) * l; z = z0 + (z - z0) * l; s += ds;
        } const w = o + j * 3; Q[w] = x; Q[w + 1] = y; Q[w + 2] = z;
      }
      if (!kis) for (let t = 0; t < 2; t++) for (let j = 5; j < K - 1; j++) for (let c = 0; c < 3; c++) { const w = o + j * 3 + c; Q[w] = Q[w] * .5 + (Q[w - 3] + Q[w + 3]) * .25; }
    }
    S.yur = yur; for (let i = 0; i < G; i++) { const k = KG[i]; yur(i, true); const o = i * 9; TN[o + 3] = k[3]; TN[o + 4] = k[4]; TN[o + 5] = k[5]; TN[o + 6] = TN[o + 1] * k[5] - TN[o + 2] * k[4]; TN[o + 7] = TN[o + 2] * k[3] - TN[o] * k[5]; TN[o + 8] = TN[o] * k[4] - TN[o + 1] * k[3]; }
    const t1 = performance.now();
    // -------------------------------------------------------------- hairs
    const enUz = Z.kisa ? Z.uzun : Z.uzun, sr = Z.kivir ? clamp(Math.ceil(enUz / Z.kivAdim * [4.5, 5.5, 6.5][q]), [9, 12, 16][q], [22, 32, 44][q]) : Z.buzz ? 3 : Z.kisa ? [5, 6, 7][q] : floor([8, 14, 22][q] * (1 + .4 * sstep(.3, .6, Z.kivAmp))); const N = min([4200, 9000, 15000][q], floor([42000, 96000, 172000][q] / sr / 2)), NI = min([700, 2200, 4200][q], floor([9000, 22000, 32000][q] / sr / 2)), NT = N + NI; S.N = N; S.NI = NI; S.sr = sr;
    const aG = new Float32Array(NT * 4), O = [0, 1, 2].map(() => new Float32Array(NT * 4)), aR = new Float32Array(NT * 4), aL = new Float32Array(NT * 4), KO = S.KO = new Float32Array(NT * 3), TK = S.TK = new Float32Array(NT * 3), boy = S.boy = new Float32Array(NT); S.aG = aG; S.O = O; S.aL = aL; S.aR = aR;
    const IZ = new Map(), HC = 2.2, iz = (x, y, z) => (floor(x / HC) + 40) * 6400 + (floor(y / HC) + 40) * 80 + floor(z / HC) + 40; KG.forEach((k, i) => { const a = iz(k[0], k[1], k[2]); (IZ.get(a) || IZ.set(a, []).get(a)).push(i); });
    for (let i = 0; i < NT; i++) {
      let k; const ii = i < N ? i : i - N; for (let y = 0; y < 8; y++) { k = kokSec(((ii + y * .37) * .61803398875 + (i < N ? 0 : .5)) % 1); if (i >= N && ii % 5 < 2 && !Z.buzz ? k[9] > .02 && k[9] < .6 : k[9] > .02 && r() < k[9] + .12) break; } const [x, y, z] = k; const yn = Z.kisa || z < -4 ? 0 : x < ayX(z) ? -1 : 1, onF = !Z.kisa && Z.onu !== 'yok' ? sstep(.27, .2, aci(k[6], k[7], k[8])) * sstep(12.2, 13, k[7]) * sstep(4.6, 6, k[8]) > .5 : false; let b = [1e9, 1e9, 1e9], bi = [0, 0, 0]; for (let c = 0; c < 27; c++) { const L = IZ.get(iz(x + (c % 3 - 1) * HC, y + (floor(c / 3) % 3 - 1) * HC, z + (floor(c / 9) - 1) * HC)); if (L) for (const j of L) { const u = KG[j]; let d = (u[0] - x) ** 2 + (u[1] - y) ** 2 + (u[2] - z) ** 2; if (yn && S.yan[j] !== yn) d += 30; if (!Z.kisa && Z.onu !== 'yok' && (S.on[j] > .5) !== onF) d += 20; if (d < b[0]) { b[2] = b[1]; bi[2] = bi[1]; b[1] = b[0]; bi[1] = bi[0]; b[0] = d; bi[0] = j; } else if (d < b[1]) { b[2] = b[1]; bi[2] = bi[1]; b[1] = d; bi[1] = j; } else if (d < b[2]) { b[2] = d; bi[2] = j; } } }
      let w = b.map(d => 1 / (d + .25)), ws = w[0] + (b[1] < 15 ? w[1] : w[1] = 0) + (b[2] < 15 ? w[2] : w[2] = 0); if (b[0] > 1e8) { bi = [0, 0, 0]; } const o = i * 4; aG[o] = bi[0]; aG[o + 1] = bi[1]; aG[o + 2] = bi[2]; aG[o + 3] = RG[bi[0] * 4]; for (let c = 0; c < 3; c++) { const j = bi[c], u = KG[j], t = j * 9, X = x - u[0], Y = y - u[1], Zz = z - u[2]; O[c][o] = X * TN[t] + Y * TN[t + 1] + Zz * TN[t + 2]; O[c][o + 1] = X * TN[t + 3] + Y * TN[t + 4] + Zz * TN[t + 5]; O[c][o + 2] = X * TN[t + 6] + Y * TN[t + 7] + Zz * TN[t + 8]; O[c][o + 3] = w[c] / ws; }
      for (let c = 0; c < 4; c++) aR[o + c] = r(); KO[i * 3] = x; KO[i * 3 + 1] = y; KO[i * 3 + 2] = z; TK[i * 3] = k[6]; TK[i * 3 + 1] = k[7]; TK[i * 3 + 2] = k[8]; aL[o + 1] = i < N ? r() : .55 + .6 * r(); aL[o + 2] = sstep(.1, .85, k[9]) * lerp(.75, 1, Z.sik) * (1 - Z.seyrek * .35); aL[o + 3] = 0;
    }
    const t2 = performance.now();
    /** place of hair i at length s (cm), as the shader does it without curl and frizz */
    function nokta(i, s, o) {
      const c4 = i * 4, g0 = aG[c4], e = min(.9999, s * KIS[g0] / Lm), rw = (M - 1) * pow(e, 1 / US), j = min(M - 2, floor(rw)), f = rw - j, km = clamp(KUM[g0] * sstep(.5, 9, s), 0, 1) * .97, dar = 1 - km * .72; let x = 0, y = 0, z = 0, W = 0; for (let c = 0; c < 3; c++) { const OO = O[c]; let w = lerp(OO[c4 + 3], c ? 0 : 1, km); if (w <= .02) continue; const a = (j * G + aG[c4 + c]) * 4, b = a + G * 4, qx = lerp(dQ[a], dQ[b], f), qy = lerp(dQ[a + 1], dQ[b + 1], f), qz = lerp(dQ[a + 2], dQ[b + 2], f), qw = lerp(dQ[a + 3], dQ[b + 3], f), l = 1 / (hypot(qx, qy, qz, qw) || 1), X = qx * l, Y = qy * l, Zz = qz * l, Ww = qw * l, sp = dar * floor(dP[a + 3]) / 200, vx = OO[c4] * sp, vy = OO[c4 + 1] * sp, vz = OO[c4 + 2] * sp, tx = Y * vz - Zz * vy + Ww * vx, ty = Zz * vx - X * vz + Ww * vy, tz = X * vy - Y * vx + Ww * vz; x += w * (lerp(dP[a], dP[b], f) + vx + 2 * (Y * tz - Zz * ty)); y += w * (lerp(dP[a + 1], dP[b + 1], f) + vy + 2 * (Zz * tx - X * tz)); z += w * (lerp(dP[a + 2], dP[b + 2], f) + vz + 2 * (X * ty - Y * tx)); W += w; } o[0] = x / W; o[1] = y / W; o[2] = z / W; return o;
    } S.nokta = nokta;
    // -------------------------------------------------------------- textures
    const dt = (a, w, h, t) => { const x = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, t); x.needsUpdate = true; return x; }, dP = new Float32Array(G * M * 4), dQ = new Float32Array(G * M * 4), dE = new Float32Array(G * 2 * 4), dR = S.renk = new Uint8Array(G * B * 4), dD = S.hal = new Uint8Array(G * B * 4), KIS = f32(G, 1), KUM = f32(G, 0);
    const tP = dt(dP, G, M, THREE.FloatType), tQ = dt(dQ, G, M, THREE.FloatType), tE = dt(dE, G, 2, THREE.FloatType), tR = dt(dR, G, B, THREE.UnsignedByteType), tD = dt(dD, G, B, THREE.UnsignedByteType); S.dP = dP; S.renkGuncel = () => { tR.needsUpdate = true; }; S.halGuncel = () => { tD.needsUpdate = true; };
    /** curl, clump, frizz per guide → texture E (wet hair hangs in thick strands) */
    function ozel() { for (let i = 0; i < G; i++) { let am = 0, is = 0; for (let k = 0; k < K; k++) am = max(am, S.kiv[i * K + k]); for (let b = 0; b < B; b += 4) is += dD[(b * G + i) * 4]; is /= B / 4 * 255; const kr = 1 - is * (Z.kivir ? .35 : .8), w = TAU / S.adm[i]; KIS[i] = 1 / sqrt(1 + (am * kr * w) ** 2 * (S.yas[i] > .5 ? .25 : .6)); KUM[i] = clamp(S.kum[i] + is * .5, 0, 1); const o = i * 4, u = (G + i) * 4, tk = KG[i]; dE[o] = KIS[i]; dE[o + 1] = w; dE[o + 2] = KUM[i]; dE[o + 3] = S.yas[i] > .5 ? tk[1] * .35 + sin(tk[0] * .45 + tk[2] * .3) * 1.6 + RG[i * 4 + 2] * 1.1 : RG[i * 4 + 2] * TAU; dE[u] = (.35 + S.dag[i] * 1.3) * (1 - is * .75) * (Z.kivir ? .7 : 1); dE[u + 1] = S.yas[i]; dE[u + 2] = 1 - is * .75; dE[u + 3] = am; ISL[i] = is; } tE.needsUpdate = true; kirli = true; } S.ozel = ozel; const ISL = S.ISL = f32(G, 0);
    let kirli = true; const X_ = S.X = Q.slice(), Xe = Q.slice(); const kat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    /** guides → textures with frames carried along the hair */
    function doldur() {
      kirli = false; for (let i = 0; i < G; i++) {
        const o = i * K * 3, t = i * 9, nx = TN[t + 3], ny = TN[t + 4], nz = TN[t + 5]; let ax = TN[t], ay = TN[t + 1], az = TN[t + 2], bx = nx, by = ny, bz = nz, lq = null, qx = 0, qy = 0, qz = 0, qw = 1; const kr = 1 - ISL[i] * (Z.kivir ? .35 : .8);
        for (let m = 0; m < M; m++) { const f = m * (K - 1) / (M - 1), j = min(K - 2, floor(f)), u = f - j, a = o + max(0, j - 1) * 3, b = o + j * 3, c = b + 3, d = o + min(K - 1, j + 2) * 3, w = (m * G + i) * 4; dP[w] = kat(X_[a], X_[b], X_[c], X_[d], u); dP[w + 1] = kat(X_[a + 1], X_[b + 1], X_[c + 1], X_[d + 1], u); dP[w + 2] = kat(X_[a + 2], X_[b + 2], X_[c + 2], X_[d + 2], u); dP[w + 3] = floor(lerp(YA[i * K + j], YA[i * K + j + 1], u) * 200) + min(.98, lerp(S.kiv[i * K + j], S.kiv[i * K + j + 1], u) * kr / 4); }
        for (let m = 0; m < M; m++) {
          const w = (m * G + i) * 4, w2 = (min(M - 1, m + 1) * G + i) * 4, w1 = (max(0, m - 1) * G + i) * 4, s = Lm * pow(m / (M - 1), US); if (m) {
            let tx = dP[w2] - dP[w1], ty = dP[w2 + 1] - dP[w1 + 1], tz = dP[w2 + 2] - dP[w1 + 2], p = (1 - sstep(1, 5, s)) * (tx * nx + ty * ny + tz * nz); tx -= nx * p; ty -= ny * p; tz -= nz * p; let l = hypot(tx, ty, tz); if (l > 1e-5) { tx /= l; ty /= l; tz /= l; /* turn a→t, applied to the normal b */ const c = ax * tx + ay * ty + az * tz, vx = ay * tz - az * ty, vy = az * tx - ax * tz, vz = ax * ty - ay * tx, k = 1 / (1 + max(c, -.95)), d = vx * bx + vy * by + vz * bz, ex = vy * bz - vz * by, ey = vz * bx - vx * bz, ez = vx * by - vy * bx; bx = bx * c + ex + vx * d * k; by = by * c + ey + vy * d * k; bz = bz * c + ez + vz * d * k; const e = bx * tx + by * ty + bz * tz; bx -= tx * e; by -= ty * e; bz -= tz * e; l = 1 / (hypot(bx, by, bz) || 1); bx *= l; by *= l; bz *= l; ax = tx; ay = ty; az = tz; }
          } const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, tr = ax + by + cz; let X, Y, Zz, W; if (tr > 0) { const s = .5 / sqrt(tr + 1); W = .25 / s; X = (bz - cy) * s; Y = (cx - az) * s; Zz = (ay - bx) * s; } else if (ax > by && ax > cz) { const s = 2 * sqrt(1 + ax - by - cz); W = (bz - cy) / s; X = .25 * s; Y = (bx + ay) / s; Zz = (cx + az) / s; } else if (by > cz) { const s = 2 * sqrt(1 + by - ax - cz); W = (cx - az) / s; X = (bx + ay) / s; Y = .25 * s; Zz = (cy + bz) / s; } else { const s = 2 * sqrt(1 + cz - ax - by); W = (ay - bx) / s; X = (cx + az) / s; Y = (cy + bz) / s; Zz = .25 * s; }
          if (X * qx + Y * qy + Zz * qz + W * qw < 0) { X = -X; Y = -Y; Zz = -Zz; W = -W; } qx = X; qy = Y; qz = Zz; qw = W; dQ[w] = X; dQ[w + 1] = Y; dQ[w + 2] = Zz; dQ[w + 3] = W;
        }
      } tP.needsUpdate = tQ.needsUpdate = true;
    } S.doldur = doldur;
    // -------------------------------------------------------------- movement: hair goes back to Q; tools push it
    let uyku = 0; S.uyan = (t = 1.5) => { uyku = max(uyku, t); }; S.guc = null; const mo = new THREE.Matrix4(), mi = new THREE.Matrix4(), md = new THREE.Matrix4(); let ilk = true;
    function hareket(dt) {
      g.updateWorldMatrix(true, false); if (!ilk) { md.copy(mi.copy(g.matrixWorld).invert()).multiply(mo); const e = md.elements, d = abs(e[1]) + abs(e[2]) + abs(e[4]) + abs(e[6]) + abs(e[8]) + abs(e[9]) + (abs(e[12]) + abs(e[13]) + abs(e[14])) * .1; if (d > .0006 && d < 2) { if (d > .004) uyku = max(uyku, 1.2); if (uyku > 0) for (let i = 0; i < Xe.length; i += 3) { const x = X_[i], y = X_[i + 1], z = X_[i + 2], k = .75; Xe[i] += (e[0] * x + e[4] * y + e[8] * z + e[12] - x) * k; Xe[i + 1] += (e[1] * x + e[5] * y + e[9] * z + e[13] - y) * k; Xe[i + 2] += (e[2] * x + e[6] * y + e[10] * z + e[14] - z) * k; } } } ilk = false; mo.copy(g.matrixWorld);
      if (uyku <= 0) { if (kirli) doldur(); return; } uyku -= dt; const n = max(1, min(2, Math.ceil(dt / .02))), h = dt / n, GU = S.guc; for (let a = 0; a < n; a++) {
        const sn = exp(-7 * h); for (let i = 0; i < G; i++) { const o = i * K * 3; for (let k = 1; k < K; k++) { const j = o + k * 3, s = SK[k], kk = min(.9, (Z.kisa ? 260 : 170 / (1 + s * .12)) * h * h + (uyku < .3 ? .15 : 0)); for (let c = 0; c < 3; c++) { const x = X_[j + c], v = clamp((x - Xe[j + c]) * sn, -1.6, 1.6); Xe[j + c] = x; X_[j + c] = x + v + (Q[j + c] - x) * kk; } } }
        if (GU) GU(X_, h); for (let i = 0; i < G; i++) { const o = i * K * 3; for (let k = 1; k < K; k++) { const j = o + k * 3, p = j - 3, L = SK[k] - SK[k - 1]; let dx = X_[j] - X_[p], dy = X_[j + 1] - X_[p + 1], dz = X_[j + 2] - X_[p + 2]; const l = hypot(dx, dy, dz) || 1e-5, f = (l - L) / l; X_[j] -= dx * f; X_[j + 1] -= dy * f; X_[j + 2] -= dz * f; if (GU) { const d = A.f(X_[j], X_[j + 1], X_[j + 2]); if (d < .15 && SK[k] > .5) { const m = A.n(X_[j], X_[j + 1], X_[j + 2], d), q = .15 - d; X_[j] += m[0] * q; X_[j + 1] += m[1] * q; X_[j + 2] += m[2] * q; } } } }
      } if (uyku <= 0) { X_.set(Q); Xe.set(Q); } doldur();
    }
    /** new shape for the guides of L (or all); hemen = at once */
    S.sekil = (L, hemen) => { if (L) for (const i of L) yur(i); else for (let i = 0; i < G; i++) yur(i); ozel(); if (hemen) { X_.set(Q); Xe.set(Q); kirli = true; } else S.uyan(2); };
    // -------------------------------------------------------------- gathered hair: tail, bun, plait. TP[j] = { p, n, tur, kol, uz } ties; S.tut[i] = tie of guide i or -1
    const TP = S.TP = [], tut = S.tut = new Int8Array(G).fill(-1), dis = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    /** line of a tail from its tie: walks down over neck and back */
    function kuyrukHat(t) { const L = [], n = t.n; let [x, y, z] = t.p, dx = n[0], dy = n[1] + (t.tur === 'orgu' ? -.3 : .35), dz = n[2]; let l = 1 / hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; x += n[0] * .5; y += n[1] * .5; z += n[2] * .5; const yn = t.yon || 0; for (let s = 0; s <= Lm; s += .5) { L.push([x, y, z, dx, dy, dz]); const d = A.f(x, y, z), h = 1.1, dn = t.tur === 'orgu' ? .3 : .17; dx += yn * .02; dy -= dn; if (d < h + 1) { const m = A.n(x, y, z, d), c = dx * m[0] + dy * m[1] + dz * m[2]; if (c < 0) { dx -= m[0] * c; dy -= m[1] * c; dz -= m[2] * c; } if (d < h) { x += m[0] * (h - d) * .6; y += m[1] * (h - d) * .6; z += m[2] * (h - d) * .6; } } else if (y < 4) { dz += (z < 0 ? .05 : -.05); } l = 1 / hypot(dx, dy, dz); dx *= l; dy *= l; dz *= l; x += dx * .5; y += dy * .5; z += dz * .5; } return L; }
    const hatNok = (L, u, o) => { const f = clamp(u * 2, 0, L.length - 1.001), i = floor(f), t = f - i, a = L[i], b = L[i + 1]; for (let c = 0; c < 6; c++) o[c] = lerp(a[c], b[c], t); return o; }, hn = [0, 0, 0, 0, 0, 0];
    S.topYol = i => {
      const ti = tut[i]; if (ti < 0) return false; const t = TP[ti], k = KG[i], o = i * K * 3; let x = k[0], y = k[1], z = k[2]; Q[o] = x; Q[o + 1] = y; Q[o + 2] = z; const d0 = dis(k, t.p), n = t.n; let ux = n[2], uy = 0, uz_ = -n[0], l = 1 / (hypot(ux, uz_) || 1); ux *= l; uz_ *= l; const vx = n[1] * uz_ - n[2] * uy, vy = n[2] * ux - n[0] * uz_, vz = n[0] * uy - n[1] * ux, X = k[0] - t.p[0], Y = k[1] - t.p[1], Zz = k[2] - t.p[2], an = atan2(X * vx + Y * vy + Zz * vz, X * ux + Y * uy + Zz * uz_), rr = clamp(.25 + .75 * pow(RG[i * 4 + 3], .6)); let st = 0, s = 0, var_ = false, px = 0, py = 0, pz = 0, dx = 0, dy = 0, dz = 0; const kab = t.kabar || .25, spR = t.r || .8;
      const gx = t.p[0] + n[0] * .45 + (ux * cos(an) + vx * sin(an)) * rr * spR * .7, gy = t.p[1] + n[1] * .45 + (uy * cos(an) + vy * sin(an)) * rr * spR * .7, gz = t.p[2] + n[2] * .45 + (uz_ * cos(an) + vz * sin(an)) * rr * spR * .7; for (let c = 0; c < K; c++) YA[i * K + c] = 1; if (!t.hat) t.hat = kuyrukHat(t);
      const govde = u => { const w = K; if (t.tur === 'topuz') { const R = t.R || 2.1, m = (t.m || 1.45) * (.55 + .45 * rr), th = an * 1 + u / R * .92, ph = an * 1.5 + RG[i * 4] * 2.4 + u * .42, gir = sstep(0, 2.5, u), q = (R + m * cos(ph)) * gir + (1 - gir) * spR * rr * .7, hh = 1.35 + m * sin(ph) * .95 * gir; px = t.p[0] + n[0] * hh + (ux * cos(th) + vx * sin(th)) * q; py = t.p[1] + n[1] * hh + (uy * cos(th) + vy * sin(th)) * q; pz = t.p[2] + n[2] * hh + (uz_ * cos(th) + vz * sin(th)) * q; return .3; }
        const orgu = t.tur === 'orgu', uu = orgu ? u * .86 : u, h = hatNok(t.hat, uu, hn), sx = -h[5], sz = h[3], q = 1 / (hypot(sx, sz) || 1), ax = sx * q || 1, az = sz * q, nx2 = -h[4] * az, ny2 = h[3] * az - h[5] * ax, nz2 = h[4] * ax; let e, f; if (orgu) { const w0 = 1.15 * (t.kal || 1), kn = lerp(1, .55, clamp(u / 38)), om = 1.12 / w0, ks = floor((an / TAU + 1.5) * 3) % 3, fz = uu * om + ks * TAU / 3, gir = sstep(0, 2.5, uu), ko = t.ilerle === undefined ? 1 : sstep(uu - 1.5, uu + 1.5, t.ilerle); e = w0 * kn * sin(fz) * gir * lerp(.6, 1, ko) + cos(an * 3) * rr * .62 * kn * lerp(1.7, 1, ko); f = w0 * .5 * kn * sin(fz * 2) * gir * ko + sin(an * 3) * rr * .55 * kn; } else { const R = spR * (.75 + (t.dolgun || 1) * 1.15 * sstep(0, 9, u) * (1 - .55 * sstep(16, 44, u))); e = cos(an) * rr * R; f = sin(an) * rr * R * .8; } px = h[0] + ax * e + nx2 * f; py = h[1] + ny2 * f; pz = h[2] + az * e + nz2 * f; return orgu ? .3 : lerp(.22, .6, sstep(0, 8, u)); };
      let ex = x, ey = y, ez = z; for (let j = 1; j < K; j++) { const sg = SK[j] - SK[j - 1], ns = max(1, Math.ceil(sg / .8)), ds = sg / ns; for (let a = 0; a < ns; a++) { s += ds; if (!var_) { let wx = gx - x, wy = gy - y, wz = gz - z; const uzk = hypot(wx, wy, wz); if (uzk < max(.8, ds * 1.05)) { var_ = true; st = s; } else { const d = A.f(x, y, z), h = min(.14 + s * .3, .22 + kab * sstep(0, 7, s) + .3 * (1 - d0 / 22) * 0 + .28 * rr) * (uzk < 3 ? 1.2 : 1); const m = A.n(x, y, z, d); let q = wx * m[0] + wy * m[1] + wz * m[2]; if (uzk > 2.5 || d < .3) { wx -= m[0] * q; wy -= m[1] * q; wz -= m[2] * q; } l = 1 / (hypot(wx, wy, wz) || 1); const e2 = j === 1 && !a ? .3 : 0; x += (wx * l + m[0] * e2) * ds; y += (wy * l + m[1] * e2) * ds; z += (wz * l + m[2] * e2) * ds; const d2 = A.f(x, y, z); if (d2 < h || uzk > 3) { const n2 = A.n(x, y, z, d2); x += n2[0] * (h - d2); y += n2[1] * (h - d2); z += n2[2] * (h - d2); } } } if (var_) { const ya = govde(s - st); const b = sstep(0, 1.6, s - st + .4); x = lerp(gx, px, b); y = lerp(gy, py, b); z = lerp(gz, pz, b); YA[i * K + j] = ya; } } Q[o + j * 3] = x; Q[o + j * 3 + 1] = y; Q[o + j * 3 + 2] = z; if (!var_) YA[i * K + j] = lerp(1, .45, sstep(d0 * .4, d0, s)); }
      return true;
    };
    /** place on the head for a tie: direction from the middle of the head */
    S.bagYer = (x, y, z) => { const l = hypot(x, y, z); x /= l; y /= l; z /= l; let a = 4; for (let i = 0; i < 40; i++) { const d = A.f(KM[0] + x * a, KM[1] + y * a, KM[2] + z * a); if (abs(d) < .02) break; a -= d * .8; } const p = [KM[0] + x * a, KM[1] + y * a, KM[2] + z * a], n = A.n(p[0], p[1], p[2], A.f(p[0], p[1], p[2])).slice(); return { p, n }; };
    /** kind → ties and which guide goes where; hemen */
    S.toplu = (tur, o = {}) => { TP.length = 0; tut.fill(-1); if (tur) { const yk = o.yer || (tur === 'orgu' ? [0, -.28, -1] : tur === 'kuyruk' ? [0, .38, -1] : [0, .3, -1]), cift = o.cift || tur === 'cift'; const tt = tur === 'cift' ? 'orgu' : tur; if (cift) for (const e of [-1, 1]) TP.push(Object.assign(S.bagYer(e * .95, -.42, -.45), { tur: tt, yon: e * .2, r: .6 }, o)); else TP.push(Object.assign(S.bagYer(...yk), { tur: tt, r: .8 }, o)); for (let i = 0; i < G; i++) if (!(S.on[i] > .5 && Z.onu !== 'yok')) tut[i] = cift ? (KG[i][0] < 0 ? 0 : 1) : 0; } kivSil(); S.sekil(null, true); bagla(); };
    const kv0 = S.kiv.slice(), km0 = S.kum.slice(); function kivSil() { for (let i = 0; i < G; i++) { const t = tut[i]; S.kum[i] = t < 0 ? km0[i] : .97; const d0 = t < 0 ? 0 : dis(KG[i], TP[t].p) * 1.25 + 2; for (let k = 0; k < K; k++) S.kiv[i * K + k] = t < 0 ? kv0[i * K + k] : kv0[i * K + k] * (TP[t].tur === 'kuyruk' ? .8 * sstep(d0, d0 + 8, SK[k]) : 0); } } S.kivSil = kivSil;
    let BG = null; function bagla() { if (BG) { g.remove(BG); BG.traverse(q => q.geometry && q.geometry.dispose()); BG = null; } if (!TP.length) return; BG = new THREE.Group(); for (const t of TP) { const m = new THREE.Mesh(new THREE.TorusGeometry(t.r * 1.0, .2, 10, 28), new THREE.MeshStandardMaterial({ color: t.renk || '#2a2220', roughness: .7 })); m.position.set(t.p[0] + t.n[0] * .5, t.p[1] + t.n[1] * .5, t.p[2] + t.n[2] * .5); m.lookAt(t.p[0] + t.n[0] * 9, t.p[1] + t.n[1] * 9, t.p[2] + t.n[2] * 9); m.visible = t.tur !== 'topuz'; m.castShadow = true; BG.add(m); } g.add(BG); } S.bagla = bagla;
    // -------------------------------------------------------------- fringe and front hair held back
    let geriQ = null, BANT = null; S.geriTopla = on => {
      if (!!on === !!geriQ) return; if (on) { geriQ = { Q: Q.slice(), kiv: S.kiv.slice(), onu: Z.onu }; S.bicim = 'geri'; for (let i = 0; i < G; i++) { const k = KG[i]; if (tut[i] < 0 && k[2] > -1.5 && k[1] > 6.5) { yur(i); for (let c = 0; c < K; c++) S.kiv[i * K + c] *= sstep(6, 14, SK[c]); } } S.bicim = 'stil'; if (!BANT) { const pt = [], n = 40; for (let i = 0; i <= n; i++) { const a = lerp(-1.72, 1.72, i / n), d = [sin(a), cos(a), .3 - .28 * abs(sin(a))]; const q = S.bagYer(...d); pt.push(v3(q.p[0] + q.n[0] * .55, q.p[1] + q.n[1] * .55, q.p[2] + q.n[2] * .55)); } const e = new THREE.BufferGeometry(), ps = [], ix = [], m = 10; for (let i = 0; i <= n; i++) { const p = pt[i], ya = v3().subVectors(pt[min(n, i + 1)], pt[max(0, i - 1)]).normalize(), dis_ = v3(p.x, p.y - KM[1], p.z - KM[2]).normalize(), en = v3().crossVectors(ya, dis_).normalize(), w = lerp(.55, 1.15, sstep(0, .3, min(i, n - i) / n)); dis_.crossVectors(en, ya); for (let j = 0; j < m; j++) { const t = j / m * TAU; ps.push(p.x + en.x * cos(t) * w + dis_.x * sin(t) * .28, p.y + en.y * cos(t) * w + dis_.y * sin(t) * .28, p.z + en.z * cos(t) * w + dis_.z * sin(t) * .28); if (i < n) { const a = i * m + j, b = i * m + (j + 1) % m; ix.push(a, a + m, b, b, a + m, b + m); } } } e.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); e.setIndex(ix); e.computeVertexNormals(); BANT = new THREE.Mesh(e, new THREE.MeshStandardMaterial({ color: '#efe3d6', roughness: .95 })); BANT.castShadow = BANT.receiveShadow = true; } g.add(BANT); } else { Q.set(geriQ.Q); S.kiv.set(geriQ.kiv); geriQ = null; g.remove(BANT); } ozel(); X_.set(Q); Xe.set(Q); kirli = true; doldur(); };
    // -------------------------------------------------------------- first colour, wet = 0
    const kb = rgb(Z.renk), kd = Z.dip ? rgb(Z.dip) : null; for (let i = 0; i < G; i++) { const by = RG[i * 4 + 3] < Z.beyaz, k0 = by ? [.8, .79, .77] : kb, q = .93 + .14 * RG[i * 4 + 1]; for (let b = 0; b < B; b++) { const s = b / (B - 1) * Lm, c = kd ? mix3(kd, k0, sstep(2, 5, s)) : k0, l = q * (1 + (Z.kisa ? 0 : .12 * sstep(5, Z.uzun, s))), o = (b * G + i) * 4; for (let e = 0; e < 3; e++) dR[o + e] = clamp(c[e] * l) * 255; dR[o + 3] = 255; } } S.renk0 = kb;
    // -------------------------------------------------------------- drawing
    const alan = top, gen = S.gen = max(.05, 1.5 * sqrt(alan / N) * (Z.kisa ? .95 : 1.05) * (.85 + .3 * Z.kalin)), U = S.U = { tP: { value: tP }, tQ: { value: tQ }, tR: { value: tR }, tD: { value: tD }, tE: { value: tE }, tK: { value: A.t }, tL: { value: lifDoku() }, uLm: { value: Lm }, uKat: { value: Z.kisa ? 3 : 13 }, uKal: { value: Z.kisa ? .5 : Z.kivir ? 2 : 1.35 }, uZ: { value: 0 }, uPx: { value: .001 }, uIsY: { value: 0 }, uDal: { value: Z.dal * (Z.kisa ? .25 : .55) }, uGen: { value: gen }, uKM: { value: v3(...KM) }, uCev: { value: bosluk() }, uCevVar: { value: 0 }, uPar: { value: 1 }, uOrt: { value: 1 }, uSaydam: { value: .85 }, uKrem: { value: new THREE.Color('#8a5a3a') }, uAmber: { value: new THREE.Color('#e0a040').convertSRGBToLinear() }, uKop: { value: 0 }, uKepK: { value: .93 } }; const mk = (vs, fs, d, o) => { const m = new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), U), vertexShader: vs, fragmentShader: fs, defines: d, lights: true, side: 2 }, o)); m.extensions.derivatives = true; return m; };
    const serit = (n, bas, uni) => { const e = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let j = 0; j <= sr; j++) { p.push(-1, j / sr, 0, 1, j / sr, 0); if (j < sr) { const a = j * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setIndex(ix); const at = (ad, a) => { const t = new THREE.InstancedBufferAttribute(a.subarray(bas * 4, (bas + n) * 4), 4); e.setAttribute(ad, t); return t; }; at('aG', aG); at('aO1', O[0]); at('aO2', O[1]); at('aO3', O[2]); at('aR', aR); e.L = at('aL', aL); e.L.setUsage(THREE.DynamicDrawUsage); e.instanceCount = n; e.boundingSphere = new THREE.Sphere(v3(0, 0, 0), 80); return e; };
    const golge = min(N, floor([8000, 22000, 40000][q] / sr / 2)), gk = clamp(sqrt(N / golge) * 1.05, 1.2, 2.6);
    const mA = mk(V_ANA, F_ANA, {}, {}), mD = new THREE.ShaderMaterial({ uniforms: U, vertexShader: V_ANA, fragmentShader: F_DERIN, defines: { DERIN: gk.toFixed(2) }, side: 2 }), mI = mk(V_ANA, F_ANA, { INCE: 1 }, { transparent: true, depthWrite: false }); mA.alphaToCoverage = true;
    const eA = serit(N, 0), eI = serit(NI, N), an = new THREE.Mesh(eA, mA), ince = new THREE.Mesh(eI, mI); an.customDepthMaterial = mD; an.castShadow = an.receiveShadow = ince.receiveShadow = true; an.frustumCulled = ince.frustumCulled = false; ince.renderOrder = 3; an.renderOrder = 1;  an.onBeforeRender = (R, s, c) => { eA.instanceCount = N; }; an.onAfterRender = () => { eA.instanceCount = golge; }; eA.instanceCount = golge; const uI = Object.assign({}, U, { uGen: { value: .018 } }); mI.uniforms = Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), uI); g.add(an, ince); S.an = an; S.ince = ince;
    // cap of roots
    { const mp = new Map(), ps = [], ns = [], ms = [], ix = []; const al = v => { let j = mp.get(v); if (j === undefined) { mp.set(v, j = ms.length / 2); const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; ps.push(x, y, z); ns.push(N_[v * 3], N_[v * 3 + 1], N_[v * 3 + 2]); let e = 1e9, ei = 0; for (let c = 0; c < 27; c++) { const L = IZ.get(iz(x + (c % 3 - 1) * HC, y + (floor(c / 3) % 3 - 1) * HC, z + (floor(c / 9) - 1) * HC)); if (L) for (const i of L) { const k = KG[i], d = (k[0] - x) ** 2 + (k[1] - y) ** 2 + (k[2] - z) ** 2; if (d < e) { e = d; ei = i; } } } let m = maske(X[v * 3], X[v * 3 + 1], X[v * 3 + 2]); m = sstep(.1, 1, m); if (!Z.kisa && !Z.topla && z > -1 && z < 10) { const d = abs(x - ayX(z)); m *= mix1(.35, 1, sstep(.1, .55, d)); } if (Z.seyrek) m *= 1 - .45 * Z.seyrek * sstep(12, 15, X[v * 3 + 1]); ms.push(m, ei); } return j; }, mix1 = (a, b, t) => a + (b - a) * t; for (const c of C) { const o = c * 4, a = al(F[o]), b = al(F[o + 1]), d = al(F[o + 2]), e = al(F[o + 3]); ix.push(a, b, d, a, d, e); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(ns, 3)); e.setAttribute('aM', new THREE.Float32BufferAttribute(ms, 2)); e.setIndex(ix); const m = mk(V_KEP, F_KEP, {}, { transparent: true, depthWrite: false, side: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), k = new THREE.Mesh(e, m); k.receiveShadow = true; k.renderOrder = 0; g.add(k); S.kep = k; S.mats = [mA, mI, m]; if (Z.kisa) U.uKepK.value = Z.fade || Z.buzz ? .72 : .9; }
    ozel(); X_.set(Q); Xe.set(Q); doldur();
    // -------------------------------------------------------------- lengths
    S.boyKoy = () => { for (let i = 0; i < NT; i++) aL[i * 4] = boy[i]; eA.L.needsUpdate = eI.L.needsUpdate = true; S.boyL = S.boyL || f32(G, 0); const n = f32(G, 0); S.boyL.fill(0); for (let i = 0; i < N; i++) { const j = aG[i * 4]; S.boyL[j] += boy[i]; n[j]++; } for (let j = 0; j < G; j++) S.boyL[j] = n[j] ? S.boyL[j] / n[j] : Z.uzun; };
    /** length at which hair i leaves the region: ic(x,y,z) true = still inside */
    const n3 = [0, 0, 0]; S.sinirBoy = (i, ic, enc) => { let a = 0, b = min(enc, Lm * .98); const st = max(.4, b / 22); for (let s = st; s <= b + st; s += st) { nokta(i, min(s, b), n3); if (!ic(n3[0], n3[1], n3[2])) { let l = s - st, h = min(s, b); for (let k = 0; k < 5; k++) { const m = (l + h) / 2; nokta(i, m, n3); if (ic(n3[0], n3[1], n3[2])) l = m; else h = m; } return l; } } return b; };
    S.onMu = i => S.on[aG[i * 4]] > .5 && Z.onu !== 'yok' && !Z.kisa; S.ustu = i => { const y = TK[i * 3 + 1], z = TK[i * 3 + 2]; return sstep(12.4, 14.6, y + (z < -3 ? (z + 3) * .35 : 0)); };
    { const yc = 19.5 - Z.uzun * .95, dF = Z.fade ? (i => { const y = TK[i * 3 + 1] + (TK[i * 3 + 2] < -3 ? 0 : 0); return lerp(.25, 2.4, sstep(3, 12.5, y)); }) : null; for (let i = 0; i < NT; i++) { const R0 = aR[i * 4 + 1], R1 = aR[i * 4 + 2]; let L; if (Z.buzz) L = Z.uzun * (.85 + .3 * R0); else if (Z.kisa) { const u = S.ustu(i); L = lerp(dF ? dF(i) : clamp(Z.uzun * Z.yan, .8, 3.6) * sstep(-3, 8.5, TK[i * 3 + 1]) * (aci(TK[i * 3], TK[i * 3 + 1], TK[i * 3 + 2]) < .61 && TK[i * 3 + 1] < 9.5 ? .55 : 1) + .4, Z.uzun, u) * (.8 + .28 * R0); if (Z.seyrek) L *= 1 - .3 * Z.seyrek * u; } else if (S.onMu(i)) { const e = Z.onu === 'kakul' ? 9.7 : Z.onu === 'perde' ? 4.6 : 7; L = S.sinirBoy(i, (x, y, z) => y > e + (Z.onu === 'kakul' ? 0 : -abs(x) * .3), 16) * (.94 + .06 * R0); } else { const kt = Z.kat, tk = TK[i * 3 + 1], ci = S.sinirBoy(i, (x, y, z) => y > yc + (z > 2 ? .12 * z * min(1, Z.uzun / 40) : 0), Z.uzun * 1.22); L = min(ci, Z.uzun * 1.25) * (1 - kt * .42 * R1 * sstep(5, 17, tk)) * (.97 + .03 * R0) - kt * R0 * 1.2; if (TK[i * 3 + 2] > 6.5 && aci(TK[i * 3], tk, TK[i * 3 + 2]) > .2) L *= .92; } const ince = aL[i * 4 + 2]; if (ince < .55 && !Z.kisa) L *= lerp(.12, 1, sstep(.1, .55, ince)); else if (ince < .5) L *= .4 + ince; if (Z.seyrek && r() < Z.seyrek * .5 * sstep(12, 15, TK[i * 3 + 1])) L *= .25; boy[i] = max(.15, L); aL[i * 4 + 3] = Z.kisa ? .5 : Z.kat < .05 ? .8 : .15; } for (let i = N; i < NT; i++) if ((i - N) % 5 < 2 && !Z.buzz && aL[i * 4 + 2] < .62) boy[i] = min(boy[i], .5 + 1.6 * aR[i * 4 + 1]); S.boyKoy(); }
    if (Z.topla && S.toplu) S.toplu(Z.topla); if (durum && S.yukle) S.yukle(durum); S.boy0 = boy.slice(); const t3 = performance.now(); S.sure = { yol: round(t1 - t0), kok: round(t2 - t1), son: round(t3 - t2), hep: round(t3 - t0) };
    S.tik = dt => { U.uZ.value += dt; const E = has('SAHNE') ? SAHNE.S.environment : null; if (E && U.uCev.value !== E) { U.uCev.value = E; U.uCevVar.value = 1; uI.uCev = U.uCev; for (const m of S.mats) { m.uniforms.uCev.value = E; m.uniforms.uCevVar.value = 1; if (E.encoding === THREE.RGBEEncoding) m.defines.CEV_RGBE = 1; else delete m.defines.CEV_RGBE; m.needsUpdate = true; } } if (has('SAHNE') && SAHNE.C) { const c = SAHNE.C; U.uPx.value = 2 * Math.tan(c.fov * PI / 360) / (V.h * V.dpr); } hareket(dt); S.ekTik && S.ekTik(dt); };
    S.gizle = on => { g.visible = !on; }; S.at = () => { for (const t of [tP, tQ, tE, tR, tD, A.t]) t.dispose(); for (const m of [mA, mD, mI, S.kep.material]) m.dispose(); eA.dispose(); eI.dispose(); S.kep.geometry.dispose(); if (BANT) { BANT.geometry.dispose(); BANT.material.dispose(); } S.ekAt && S.ekAt(); g.parent && g.parent.remove(g); }; return S;
  }
  return { yap, stilCoz, kafaDeri };
})();
