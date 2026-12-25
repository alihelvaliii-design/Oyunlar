'use strict';
const FX = (() => {
let V = null, q = 1, T = 0, lastW = 0, film = false, filmT = 0, realW = 0, ok = false, seenW = 0, frame = 0;
const R = Math.random, S2 = () => R() * 2 - 1, PI2 = Math.PI * 2, QK = [.5, 1, 1.35], PMAX = 5200, REC = 16;
let qk = 1, cap = 3600;
const C = { x: 0, y: 0, z: 0, rx: 1, ry: 0, rz: 0, ux: 0, uy: 1, uz: 0, fx: 0, fy: 0, fz: -1, tx: 1, ty: 1 }, wind = [0, 0];
const far2 = (x, y, z) => { const a = x - V.org.x, b = y - V.org.y, c = z - V.org.z; return a * a + b * b + c * c; };
function fbm(n, oct, first, seed) {
const o = new Float32Array(n * n), r = rng(seed); let amp = .5, tot = 0;
for (let k = 0, g = first; k < oct && g <= n / 2; k++, g *= 2) {
const L = new Float32Array(g * g); for (let i = 0; i < L.length; i++) L[i] = r(); const X0 = new Int32Array(n), X1 = new Int32Array(n), SX = new Float64Array(n); for (let x = 0; x < n; x++) { const u = x / n * g, x0 = u | 0, fx = u - x0; X0[x] = x0; X1[x] = (x0 + 1) % g; SX[x] = fx * fx * (3 - 2 * fx); }
for (let y = 0; y < n; y++) { const v = y / n * g, y0 = v | 0, fy = v - y0, sy = fy * fy * (3 - 2 * fy), a = (y0 % g) * g, b = ((y0 + 1) % g) * g; for (let x = 0; x < n; x++) { const x0 = X0[x], sx = SX[x], x1 = X1[x], p = L[a + x0], s = L[b + x0]; o[y * n + x] += amp * ((p + (L[a + x1] - p) * sx) * (1 - sy) + (s + (L[b + x1] - s) * sx) * sy); } }
tot += amp; amp *= .55;
}
let lo = 9, hi = -9; for (let i = 0; i < o.length; i++) { o[i] /= tot; if (o[i] < lo) lo = o[i]; if (o[i] > hi) hi = o[i]; } for (let i = 0; i < o.length; i++) o[i] = (o[i] - lo) / (hi - lo); return o;
}
function atlas() {
const N = 256, W4 = N * 4, D = new Uint8Array(W4 * W4 * 4), n1 = fbm(256, 6, 4, 11), n2 = fbm(256, 5, 8, 23), at = (a, x, y) => a[((y & 255) << 8) | (x & 255)], H = new Float32Array(N * N);
const put = (t, x, y, r, g, b, a) => { const i = (((t >> 2) * N + y) * W4 + (t & 3) * N + x) * 4; D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = a; };
for (let t = 0; t < 8; t++) {
const r = rng(100 + t * 7), B = [], nb = t < 6 ? 34 : 14; for (let i = 0; i < nb; i++) { const a = r() * PI2, d = Math.sqrt(r()) * (t < 6 ? .56 : .42), s = t < 6 ? .16 + r() * .2 * (1.25 - d) : .3 + r() * .2; B.push(Math.cos(a) * d, Math.sin(a) * d * .92, s, s * s, .55 * (1 - d * d)); } B.push(0, 0, .5, .25, .3);
const ox = r() * 256 | 0, oy = r() * 256 | 0;
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
const w = (at(n1, x + ox, y + oy) - .5) * .16, w2 = (at(n1, x + oy + 90, y + ox) - .5) * .16, px = (x + .5) / N * 2 - 1 + w, py = (y + .5) / N * 2 - 1 + w2; let h = 0;
for (let i = 0; i < B.length; i += 5) { const a = px - B[i], b = py - B[i + 1], d = B[i + 3] - a * a - b * b; if (d > 0) { const v = Math.sqrt(d) + B[i + 4]; if (v > h) h = v; } }
H[y * N + x] = h + (at(n2, x + ox, y + oy) - .5) * (t < 6 ? .14 : .3) * (h > 0 ? 1 : 0);
}
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
const i = y * N + x, h = H[i], xl = x ? i - 1 : i, xr = x < N - 1 ? i + 1 : i, yu = y ? i - N : i, yd = y < N - 1 ? i + N : i, k = 9;
let nx = clamp((H[xl] - H[xr]) * k, -1.4, 1.4), ny = clamp((H[yu] - H[yd]) * k, -1.4, 1.4); const cx = (x + .5) / N * 2 - 1, cy = (y + .5) / N * 2 - 1, rr = Math.hypot(cx, cy); nx = nx * .55 + cx * .75; ny = ny * .55 + cy * .75;
const no = at(n1, x * 2 + oy, y * 2 + ox), edge = sstep(1, .72, rr), dens = t === 6 ? sstep(.15, 1.25, h) * edge * (.25 + .75 * no) : t === 7 ? sstep(.1, .9, h) * edge * (.35 + .9 * at(n2, x * 3, y * 3) * no) : sstep(.08, 1.02, h * (.62 + .7 * no)) * edge;
put(t, x, y, clamp(nx, -1, 1) * 127 + 128, clamp(ny, -1, 1) * 127 + 128, clamp(.15 + h * .62 + (at(n1, x + 40, y + 9) - .5) * 1.25, 0, 1) * 255, clamp(dens, 0, 1) * 255);
}
}
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
const u = (x + .5) / N * 2 - 1, v = (y + .5) / N * 2 - 1, r = Math.hypot(u, v), a = Math.atan2(v, u), g = Math.max(0, 1 - r), no = at(n1, x, y), n3 = at(n2, x, y);
put(8, x, y, 128, 128, 255, 255 * g * g * (3 - 2 * g) * (.35 + .65 * g)); // soft glow
const ray = Math.pow(Math.abs(Math.cos(a * 2)), 40) * .9 + Math.pow(Math.abs(Math.cos(a * 3 + .6)), 60) * .5 + Math.pow(Math.abs(Math.sin(a * 5 + .3)), 30) * .22; put(9, x, y, 128, 128, 255, 255 * clamp(Math.pow(g, 5) * 1.6 + ray * Math.pow(g, 2.2) + Math.exp(-r * r * 90), 0, 1) * sstep(1, .85, r)); // flash with rays
put(10, x, y, 128, 128, 255, 255 * clamp(sstep(.72, .93, r) * sstep(1, .94, r) * (.7 + .5 * no) + .1 * sstep(.2, .9, r) * sstep(1, .9, r), 0, 1)); // shock ring
const e = Math.max(0, 1 - Math.abs(v)); put(11, x, y, 128, 128, 255, 255 * Math.min(1, Math.pow(e, 4) * .5 + Math.pow(e, 16)) * sstep(1, .1, -u) * sstep(1, .8, u)); // streak, bright towards +x
const w = .16 + .55 * (u + 1) / 2, col = sstep(w, w * .2, Math.abs(v + (no - .5) * .25)); put(12, x, y, 128 + v * 120, 128, 255 * n3, 255 * clamp(col * sstep(-1, -.7, u) * sstep(1, .1, u + (n3 - .5) * .5) * (.3 + 1.1 * n3 * (.4 + no)), 0, 1)); // thrown jet of earth or water
put(13, x, y, 128, 128, 255 * n3, 255 * clamp(sstep(1, .25, r + (no - .5) * .75 + Math.pow(Math.abs(Math.sin(a * 7 + no * 5)), 3) * .1) * (.55 + .6 * n3) * sstep(1, .85, r), 0, 1)); // scorch, foam
put(14, x, y, 128, 128, 255, 255 * clamp(Math.pow(clamp(r / .96, 0, 1), 7) * sstep(1, .95, r) * .9 + .04 * sstep(1, .9, r), 0, 1)); // shock bubble
const ch = Math.abs(u) + Math.abs(v * 1.2) + (n3 - .5) * .7; put(15, x, y, 90 + 90 * no, 90 + 90 * n3, 120, ch < .75 ? 255 : 0); // chip
}
const t = new THREE.DataTexture(D, W4, W4, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
const M = new Uint8Array(256 * 256 * 4); for (let i = 0; i < 65536; i++) { M[i * 4] = n1[i] * 255; M[i * 4 + 1] = n2[i] * 255; M[i * 4 + 2] = at(n1, (i & 255) * 2, (i >> 8) * 2) * 255; M[i * 4 + 3] = 255; }
const nt = new THREE.DataTexture(M, 256, 256, THREE.RGBAFormat); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true; return [t, nt];
}
const U = { map: { value: null }, nz: { value: null }, sun: { value: null }, sunC: { value: null }, amb: { value: null }, fogC: { value: null }, fogP: { value: null }, time: { value: 0 }, base: { value: null }, wnd: { value: null } };
const COMMON = `uniform vec3 sunC,amb,fogC;uniform vec4 fogP;
vec3 fire(float t){t=max(t,0.);return vec3(smoothstep(.05,.62,t)*2.6,pow(t,2.1)*1.25,pow(t,4.2)*.55)*(.7+t*.9);}
float fogF(float d){return fogP.w>0.?1.-exp(-fogP.z*d):fogP.y>fogP.x?smoothstep(fogP.x,fogP.y,d)*fogP.z:0.;}`;
const VS = `attribute vec4 iA,iB,iC,iD;uniform vec3 sun;varying vec2 vU,vQ;varying vec4 vC;varying vec4 vD;varying vec3 vL;varying float vF,vW,vE;
${COMMON}
void main(){float m=floor(iD.x/16.),t=iD.x-m*16.;vec2 c=position.xy;vec4 mv;vec3 sv=normalize((viewMatrix*vec4(sun,0.)).xyz);vec2 X=vec2(1.,0.),Y=vec2(0.,1.);vec3 wp=iA.xyz;vE=m<.5?iB.x:0.;
if(m<.5){float k=cos(iB.w),s=sin(iB.w);X=vec2(k,s);Y=vec2(-s,k);mv=modelViewMatrix*vec4(iA.xyz,1.);vec2 o=(X*c.x+Y*c.y)*iA.w;mv.xy+=o;wp+=(vec4(o,0.,0.)*viewMatrix).xyz;}
else if(m<1.5){mv=modelViewMatrix*vec4(iA.xyz,1.);vec3 a=(viewMatrix*vec4(iB.xyz,0.)).xyz,w=normalize(mv.xyz);vec3 p=cross(a,w);float l=length(p);p=l>1e-4?p/l:vec3(1.,0.,0.);vec3 q=cross(w,p);a+=q*(dot(a,q)<0.?-1.:1.)*iA.w*.7;vec3 o=a*c.x+p*iA.w*c.y;mv.xyz+=o;wp+=(vec4(o,0.)*viewMatrix).xyz;X=normalize(q.xy+1e-5);Y=vec2(-X.y,X.x);}
else{vec3 n=normalize(iB.xyz),u=normalize(abs(n.y)>.9?cross(n,vec3(0.,0.,1.)):cross(n,vec3(0.,1.,0.))),v=cross(n,u);float k=cos(iB.w),s=sin(iB.w);wp+=((u*k+v*s)*c.x+(v*k-u*s)*c.y)*iA.w;mv=modelViewMatrix*vec4(wp,1.);}
gl_Position=projectionMatrix*mv;float d=length(mv.xyz);vU=(vec2(mod(t,4.),floor(t/4.))+c*.492+.5)*.25;vQ=c;vC=iC;vD=iD;vD.x=t;vF=fogF(d);vW=wp.y;
vL=vec3(dot(sv.xy,X),dot(sv.xy,Y),sv.z);if(m<.5&&t<7.5)vC.a*=clamp((d-1.5)/(iA.w*.9+1.5),0.,1.);}`;
const FS = `uniform sampler2D map;varying vec2 vU,vQ;varying vec4 vC;varying vec4 vD;varying vec3 vL;varying float vF,vW,vE;
${COMMON}
void main(){vec4 t=texture2D(map,vU);float a=t.a*vC.a;vec3 c;
if(vD.x<7.5){a=smoothstep(vE*.62*(1.25-t.z),.62+vE*.38,t.a)*vC.a;vec2 n=t.xy*2.-1.;float nz=sqrt(max(.05,1.-min(1.,dot(n,n)))),l=dot(vec3(n,nz),vL),df=clamp(l*.6+.42,0.,1.2);
float th=(1.-t.a)*.35*max(0.,-vL.z);c=vC.rgb*(amb*(.78+.35*t.z)+sunC*(df+th));if(vD.y>.004){float h=vD.y*(.18+t.z*1.12);c=mix(c,c*.35,min(1.,vD.y));c+=fire(h);a=min(1.,a*(1.+vD.y*.9));}}
else if(vD.x>11.5&&vD.x<13.5||vD.x>14.5){c=vC.rgb*(amb+sunC*.65)*(.6+.6*t.z);if(vD.y>.004)c+=fire(vD.y*t.z);}
else c=vC.rgb;
if(vD.w>-1e8)a*=clamp((vW-vD.w)*.35+.12,0.,1.);if(a<.003)discard;
gl_FragColor=vec4(mix(c,fogC,vF*(1.-vD.z)),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
a*=1.-vF*(.25+.55*vD.z);gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vD.z));}`;
const RVS = `attribute vec4 iA,iB,iC,iD,iE,iF;uniform vec3 sun,base,wnd;uniform float time;varying vec2 vU;varying vec4 vC;varying vec3 vL;varying float vF,vH,vA;
${COMMON}
void main(){float e=position.x;vec4 P=e<.5?iA:iB,K=e<.5?iC:iD;float age=max(0.,time-P.w),k=age/iE.x;if(k>=1.){gl_Position=vec4(2.,2.,2.,1.);vU=vec2(0.);vC=vec4(0.);vL=vec3(0.);vF=0.;vH=0.;vA=1.;return;}
float s=iE.x*7.13+iF.x*.001,u=K.w,cu=iF.y*pow(age,.8);vec3 p=P.xyz+base+wnd*age*(iE.y<0.?0.:.8)+vec3(sin(u*.031+s+age*.35)+.6*sin(u*.083-age*.5),.9*cos(u*.027+s*1.7+age*.28)+.55*sin(u*.071+age*.4),sin(u*.034+2.+s+age*.31)+.6*cos(u*.09+age*.45))*cu;
vec4 mv=modelViewMatrix*vec4(p,1.);vec3 tv=(viewMatrix*vec4(K.xyz,0.)).xyz,w=normalize(mv.xyz),n=iE.y<0.?normalize(cross(tv,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)):cross(tv,w);float l=length(n);n/=max(l,1e-3);
float wd=(abs(iE.y)+iE.z*(1.-exp(-age*1.1/ (1.+iE.z*.05)))+iE.z*age*.06)*(.8+.15*sin(u*.05+s)+.2*sin(u*.127+s*2.)*min(1.,age*.8)+.1*sin(u*.31+s*5.)*min(1.,age));mv.xyz+=n*position.y*wd;gl_Position=projectionMatrix*mv;
vec3 sv=normalize((viewMatrix*vec4(sun,0.)).xyz);vL=vec3(dot(sv,n),sv.z,0.);vU=vec2(u*.2/(abs(iE.y)+iE.z),position.y);float al=e<.5?iF.z:iF.w;al*=pow(1.-k,1.35)*min(1.,abs(iE.y)*3./(wd+.5)+.25);if(iE.y>0.)al*=smoothstep(.02,.22,l)*mix(smoothstep(.12,.6,l),1.,clamp(length(mv.xyz)/110.-.15,0.,1.));al*=clamp((length(mv.xyz)-2.)/12.,0.,1.);
float pc=iF.x;vC=vec4(floor(pc/65536.)/255.,floor(mod(pc,65536.)/256.)/255.,mod(pc,256.)/255.,al);vF=fogF(length(mv.xyz));vH=iE.w*exp(-age*7.);vA=k;}`;
const RFS = `uniform sampler2D nz;varying vec2 vU;varying vec4 vC;varying vec3 vL;varying float vF,vH,vA;
${COMMON}
void main(){float v=vU.y,e=1.-v*v;vec4 t=texture2D(nz,vec2(vU.x,v*.26+vU.x*.13)),t2=texture2D(nz,vec2(vU.x*.31+.3,v*.17+.5));float n=t.x*.75+t2.y*.6,a=vC.a*smoothstep(.04+vA*.3,.5+vA*.3,e*(.12+n*1.05))*(.5+.8*t.z);if(a<.004)discard;
float z=sqrt(e),df=clamp((v*vL.x+z*vL.y)*.6+.42+(t.z-.5)*.5,0.,1.25);vec3 c=vC.rgb*(amb*(.7+.5*t.x)+sunC*df*(.75+.5*t.y))+fire(vH*(.5+.8*t.y)*(.4+.6*e));
gl_FragColor=vec4(mix(c,fogC,vF*.85),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
a*=1.-vF*.3;gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-min(1.,vH)*.4));}`;
const px = new Float64Array(PMAX), py = new Float64Array(PMAX), pz = new Float64Array(PMAX), pvx = new Float32Array(PMAX), pvy = new Float32Array(PMAX), pvz = new Float32Array(PMAX), pt = new Float32Array(PMAX), pl = new Float32Array(PMAX), ps = new Float32Array(PMAX), pr = new Float32Array(PMAX), pw = new Float32Array(PMAX), pg = new Float32Array(PMAX), pti = new Uint8Array(PMAX), pc = new Float32Array(PMAX), pk = new Array(PMAX).fill(null);
let pn = 0;
const mk = o => Object.assign({ tile: 0, tn: 1, mode: 0, life: 1, lr: .3, s0: .4, s1: 1, gk: 3, r: 1, g: 1, b: 1, a: 1, fi: .03, fo: 1.5, heat: 0, hk: 0, add: 0, drag: 1, grav: 0, vr: .5, len: 0, pri: 0, wind: 1, fine: 0 }, o);
const K = {
flash: mk({ tile: 9, life: .16, lr: .1, s0: .7, s1: 1.25, gk: 4, r: 2.6, g: 2.1, b: 1.5, add: 1, fo: 1.2, fi: .001, pri: 1, drag: 0 }),
glow: mk({ tile: 8, life: .5, s0: .6, s1: 1.2, r: 2.2, g: .95, b: .32, add: 1, fo: 2, fi: .001, pri: 1, drag: 0 }),
ball: mk({ tn: 6, life: 1.15, lr: .35, s0: .25, s1: 1, gk: 5, r: .16, g: .145, b: .14, a: .97, fi: .001, fo: 1.1, heat: 1.45, hk: 2.7, drag: 3.2, grav: -5, vr: .7, pri: 1 }),
ball2: mk({ tn: 6, life: 2.2, lr: .4, s0: .3, s1: 1, gk: 4, r: .13, g: .12, b: .115, a: .95, fi: .01, fo: 1.2, heat: 1.35, hk: 1.55, drag: 2.4, grav: -9, vr: .5, pri: 1 }),
linger: mk({ tn: 6, life: 7, lr: .4, s0: .35, s1: 1, gk: 2.6, r: .24, g: .225, b: .22, a: .62, fi: .35, fo: 1.5, heat: .35, hk: 3, drag: 1.3, grav: -1.4, vr: .16 }),
grey: mk({ tn: 6, life: 4.5, lr: .4, s0: .35, s1: 1, gk: 3, r: .62, g: .61, b: .6, a: .5, fi: .05, fo: 1.5, drag: 1.6, grav: -.8, vr: .25 }),
spark: mk({ tile: 11, mode: 1, life: .8, lr: .6, s0: 1, s1: .6, r: 3.2, g: 1.7, b: .55, add: 1, fo: .9, fi: .001, drag: .9, grav: 9.8, len: .028, wind: 0 }),
metal: mk({ tile: 11, mode: 1, life: .32, lr: .6, s0: 1, s1: .6, r: 3, g: 2.3, b: 1.2, add: 1, fo: 1, fi: .001, drag: 2, grav: 9.8, len: .02, wind: 0 }),
chip: mk({ tile: 15, life: 2.2, lr: .4, s0: 1, s1: 1, r: .2, g: .18, b: .16, fo: .3, fi: .001, drag: .35, grav: 9.8, vr: 9, wind: 0, fine: 1 }),
dirt: mk({ tile: 12, mode: 1, life: 1.9, lr: .35, s0: .5, s1: 1, gk: 2, r: .36, g: .28, b: .2, a: .95, fi: .02, fo: 1.1, drag: .8, grav: 13, len: -1, wind: 0 }),
dust: mk({ tile: 0, tn: 8, life: 5.5, lr: .4, s0: .25, s1: 1, gk: 2.4, r: .62, g: .52, b: .4, a: .55, fi: .06, fo: 1.5, drag: 1.7, grav: -.5, vr: .25 }),
lowdust: mk({ tile: 6, tn: 2, life: 1.6, lr: .4, s0: .3, s1: 1, gk: 2, r: .66, g: .55, b: .42, a: .62, fi: .1, fo: 1.4, drag: 1.4, grav: -.6, vr: .4 }),
water: mk({ tile: 12, mode: 1, life: 2.3, lr: .3, s0: .5, s1: 1, gk: 2, r: .92, g: .97, b: 1, a: .9, fi: .02, fo: 1.2, drag: .35, grav: 11, len: -1, wind: 0 }),
spray: mk({ tile: 6, tn: 2, life: 2, lr: .4, s0: .3, s1: 1, gk: 2.2, r: .93, g: .97, b: 1, a: .55, fi: .05, fo: 1.5, drag: 1.5, grav: 3.5, vr: .4 }),
foam: mk({ tile: 13, mode: 2, life: 9, lr: .2, s0: .25, s1: 1, gk: 3, r: .95, g: 1, b: 1, a: .7, fi: .1, fo: 1.4, drag: 9, vr: .03, wind: 0 }),
ring: mk({ tile: 10, mode: 2, life: .75, lr: .05, s0: .05, s1: 1, gk: 1.7, r: 1.15, g: 1.1, b: 1, a: .42, add: .5, fo: 1.5, fi: .001, drag: 9, vr: 0, wind: 0, pri: 1 }),
bubble: mk({ tile: 14, life: .38, lr: .05, s0: .05, s1: 1, gk: 1.4, r: 1.1, g: 1.1, b: 1.15, a: .17, add: .55, fo: 1.4, fi: .001, drag: 9, vr: 0, wind: 0, pri: 1 }),
gglow: mk({ tile: 8, mode: 2, life: .55, s0: .8, s1: 1.1, r: 2.4, g: 1.05, b: .35, a: .9, add: 1, fo: 2, fi: .001, drag: 9, vr: 0, wind: 0 }),
blackp: mk({ tn: 6, life: 2.6, lr: .4, s0: .22, s1: 1, gk: 2, r: .105, g: .096, b: .09, a: .5, fi: .06, fo: 1.5, drag: .9, grav: -1.5, vr: .5 }),
burn: mk({ tn: 6, life: .55, lr: .4, s0: .45, s1: 1, gk: 2, r: .12, g: .11, b: .1, a: .9, fi: .001, fo: 1.2, heat: 1.35, hk: 3.6, drag: 1, grav: -2, vr: 1.2 }),
puff: mk({ tn: 6, life: 1.7, lr: .35, s0: .22, s1: 1, gk: 2.2, r: .92, g: .92, b: .93, a: .5, fi: .02, fo: 1.6, heat: 0, drag: 1, grav: -.3, vr: .5 }),
launch: mk({ tn: 6, life: 3.6, lr: .4, s0: .2, s1: 1, gk: 2.8, r: .82, g: .8, b: .77, a: .75, fi: .02, fo: 1.5, heat: .9, hk: 7, drag: 1.7, grav: -.8, vr: .4 }),
flak: mk({ tn: 6, life: 4.2, lr: .3, s0: .4, s1: 1, gk: 7, r: .1, g: .095, b: .09, a: .85, fi: .001, fo: 1.2, heat: 1.2, hk: 9, drag: 2.5, grav: 0, vr: .2 }),
mist: mk({ tile: 6, tn: 1, life: .16, lr: .3, s0: .7, s1: 1, gk: 1, r: 1, g: 1, b: 1, a: .3, fi: .02, fo: 1, drag: 0, vr: 0, wind: 0 }),
ember: mk({ tile: 8, life: 1.6, lr: .6, s0: 1, s1: .5, r: 2.6, g: 1.1, b: .3, add: 1, fo: .8, fi: .02, drag: 1.2, grav: -3, vr: 0, fine: 1 })
};
function P(k, x, y, z, vx, vy, vz, s, gy, mul, lm) {
let i = pn; if (pn >= cap) { if (!k.pri) return; i = R() * pn | 0; } else pn++;
px[i] = x; py[i] = y; pz[i] = z; pvx[i] = vx; pvy[i] = vy; pvz[i] = vz; pt[i] = 0; pl[i] = k.life * (1 + S2() * k.lr) * (lm || 1); ps[i] = s; pr[i] = k.vr || k.mode === 2 ? R() * PI2 : 0; pw[i] = S2() * k.vr; pg[i] = gy === undefined ? -1e9 : gy; pti[i] = k.tile + (k.tn > 1 ? R() * k.tn | 0 : 0) + k.mode * 16; pc[i] = mul || 1; pk[i] = k;
}
function burst(k, n, x, y, z, s, off, sp, bx, by, bz, gy, form, mul, lm) {
n = Math.max(1, Math.round(n * qk));
for (let i = 0; i < n; i++) { let a = R() * PI2, c = S2(), d = Math.sqrt(1 - c * c); if (form === 1) c = Math.abs(c); else if (form === 2) { c = R() * .18; d = 1; } else if (form === 3) { c = 1; d = R() * .42; } const m = form === 2 ? .7 + R() * .45 : .25 + .75 * R(), X = Math.cos(a) * d, Z = Math.sin(a) * d, o = off * Math.sqrt(R()); P(k, x + X * o, y + c * o, z + Z * o, bx + X * sp * m, by + c * sp * m, bz + Z * sp * m, s * (.7 + R() * .6), gy, mul, lm); }
}
const D = new Float32Array(PMAX * REC), dk = new Uint16Array(PMAX), cnt = new Uint32Array(514); let dn = 0, O = null, geo = null, buf = null;
function rec(x, y, z, s, ax, ay, az, rot, r, g, b, a, tile, heat, add, gy, bias) {
if (dn >= PMAX || a < .004) return; const X = x - C.x, Y = y - C.y, Z = z - C.z, d = X * C.fx + Y * C.fy + Z * C.fz, e = s + Math.abs(ax) + Math.abs(ay) + Math.abs(az); if (d < -e) return;
if (Math.abs(X * C.rx + Y * C.ry + Z * C.rz) > Math.abs(d) * C.tx + e * 1.7 || Math.abs(X * C.ux + Y * C.uy + Z * C.uz) > Math.abs(d) * C.ty + e * 1.7) return;
const i = dn * REC, d2 = X * X + Y * Y + Z * Z; D[i] = x - V.org.x; D[i + 1] = y - V.org.y; D[i + 2] = z - V.org.z; D[i + 3] = s; D[i + 4] = ax; D[i + 5] = ay; D[i + 6] = az; D[i + 7] = rot; D[i + 8] = r; D[i + 9] = g; D[i + 10] = b; D[i + 11] = a; D[i + 12] = tile; D[i + 13] = heat; D[i + 14] = add; D[i + 15] = gy < -1e8 ? -1e9 : gy - V.org.y;
const k = 511 - Math.min(511, Math.max(0, (Math.log2(d2 + 4) * 15.6 - (bias || 0)) | 0)); dk[dn++] = k; cnt[k + 1]++;
}
function flush() {
for (let i = 1; i < 513; i++) cnt[i] += cnt[i - 1];
for (let i = 0; i < dn; i++) { let o = cnt[dk[i]]++ * REC, s = i * REC; for (let j = 0; j < REC; j++) O[o + j] = D[s + j]; }
geo.instanceCount = dn; buf.updateRange.offset = 0; buf.updateRange.count = Math.max(1, dn) * REC; buf.needsUpdate = true; stat.p = pn; stat.d = dn; dn = 0; cnt.fill(0);
}
const stat = { p: 0, d: 0, r: 0 };
function simP(dt) {
const wx = wind[0], wz = wind[1];
for (let i = 0; i < pn; i++) {
const k = pk[i], t = pt[i] += dt; if (t >= pl[i]) { pn--; if (i < pn) { px[i] = px[pn]; py[i] = py[pn]; pz[i] = pz[pn]; pvx[i] = pvx[pn]; pvy[i] = pvy[pn]; pvz[i] = pvz[pn]; pt[i] = pt[pn] - dt; pl[i] = pl[pn]; ps[i] = ps[pn]; pr[i] = pr[pn]; pw[i] = pw[pn]; pg[i] = pg[pn]; pti[i] = pti[pn]; pc[i] = pc[pn]; pk[i] = pk[pn]; } i--; continue; }
if (dt && !k.still) { if (k.drag) { const f = Math.exp(-k.drag * dt), w = k.wind * (1 - f); pvx[i] = pvx[i] * f + wx * w; pvy[i] *= f; pvz[i] = pvz[i] * f + wz * w; } pvy[i] -= k.grav * dt; px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; pz[i] += pvz[i] * dt; pr[i] += pw[i] * dt; if (py[i] < pg[i] && k.mode !== 2) { py[i] = pg[i]; pvy[i] = Math.abs(pvy[i]) * .15; } }
const u = t / pl[i], gr = k.gk ? (1 - Math.exp(-k.gk * u)) / (1 - Math.exp(-k.gk)) : u; let s = ps[i] * (k.s0 + (k.s1 - k.s0) * gr), a = k.a * Math.min(1, t / k.fi) * Math.pow(1 - u, k.fo), ax = 0, ay = 0, az = 0;
if (k.mode === 1) { let L = k.len; if (L > .005) s = Math.max(s, Math.sqrt(far2(px[i], py[i], pz[i])) * .0009); if (L < 0) { const v = Math.hypot(pvx[i], pvy[i], pvz[i]) || 1; L = s * 2.1 / v; if (pvy[i] < 0) { ax = -pvx[i] * L * .3; ay = s * 2.1; az = -pvz[i] * L * .3; L = 0; } } if (L) { ax = pvx[i] * L; ay = pvy[i] * L; az = pvz[i] * L; } } else if (k.mode === 2) ay = 1; else if (k.tile < 8) { ax = u; ay = 1e-4; }
const m = pc[i]; rec(px[i], py[i], pz[i], s, ax, ay, az, pr[i], k.r * m, k.g * m, k.b * m, a, pti[i], k.heat ? k.heat * Math.exp(-k.hk * t) : 0, k.add, pg[i], k.mode === 2 ? -4 : 0);
}
}
const RK = { // ds point distance, life, w width, gr growth, a, c colour, cu curl, heat
fuze: { ds: 26, life: 10, w: 1, gr: 7, a: .95, c: 0xfffefc, cu: .75, heat: 1.7 }, sam: { ds: 30, life: 13, w: 1.4, gr: 10, a: .95, c: 0xf6f2ec, cu: 1, heat: 1.8 }, seyir: { ds: 45, life: 2.6, w: .4, gr: 2, a: .28, c: 0xd8d8da, cu: .4, heat: .6 }, roket: { ds: 30, life: 2.6, w: .35, gr: 2.4, a: .5, c: 0xdedcd8, cu: .4, heat: 1.4 },
duman: { ds: 18, life: 6.5, w: 1.1, gr: 8, a: .82, c: 0x242120, cu: 1.5, heat: 0 }, gri: { ds: 20, life: 3.6, w: .5, gr: 3.4, a: .42, c: 0x9a9896, cu: .5, heat: 0 }, enkaz: { ds: 9, life: 3.8, w: .7, gr: 5, a: .85, c: 0x262321, cu: .4, heat: 1.25 },
iz: { ds: 70, life: 30, w: .7, gr: 9, a: .6, c: 0xffffff, cu: .5, heat: 0 }, yakit: { ds: 12, life: 3.4, w: .26, gr: 2.4, a: .74, c: 0xf2f1ea, cu: .25, heat: 0 }, kanat: { ds: 13, life: .95, w: .1, gr: .42, a: .55, c: 0xffffff, cu: .06, heat: 0 }, ab: { ds: 14, life: .32, w: .55, gr: .9, a: .16, c: 0xc9b9a8, cu: .2, heat: .5 },
bayrak: { ds: 5, life: 3.4, w: .22, gr: 1.9, a: .6, c: 0xe4e2de, cu: .4, heat: 1.3 }, dumen: { ds: 24, life: 34, w: -7, gr: 17, a: .5, c: 0xf2fbff, cu: 0, heat: 0 }, bomba: { ds: 20, life: .5, w: .08, gr: .3, a: .3, c: 0xffffff, cu: .05, heat: 0 }
};
const RS = 24, LIVE = 96, RMAX = [1500, 3000, 4200], segD = new Float32Array((LIVE * 2 + RMAX[2]) * RS), RB = [], B = { x: 0, y: 0, z: 0 }; let segN = RMAX[1], head = 0, full = 0, rgeo = null, rbuf = null, dHi = -1;
for (let i = 0; i < LIVE; i++) RB.push({ on: false, i, e: null, k: null, key: '', ox: 0, oy: 0, oz: 0, n: 0, u0: 0, u1: 0, t0: 0, t1: 0, a0: 0, a1: 0, p: new Float64Array(6), d: new Float32Array(3), al: 1, w: 1, hold: 0, free: false, man: false });
function seg(i, x0, y0, z0, t0, x1, y1, z1, t1, ax, ay, az, u0, bx, by, bz, u1, k, a0, a1, w) {
const o = i * RS, d = segD; d[o] = x0 - B.x; d[o + 1] = y0 - B.y; d[o + 2] = z0 - B.z; d[o + 3] = t0; d[o + 4] = x1 - B.x; d[o + 5] = y1 - B.y; d[o + 6] = z1 - B.z; d[o + 7] = t1; d[o + 8] = ax; d[o + 9] = ay; d[o + 10] = az; d[o + 11] = u0; d[o + 12] = bx; d[o + 13] = by; d[o + 14] = bz; d[o + 15] = u1; d[o + 16] = k.life; d[o + 17] = k.w * w; d[o + 18] = k.gr * w; d[o + 19] = k.heat; d[o + 20] = k.c; d[o + 21] = k.cu; d[o + 22] = k.a * a0; d[o + 23] = k.a * a1;
}
const ring = () => { const i = LIVE * 2 + head; head = (head + 1) % segN; if (i > dHi) dHi = i; if (!head) { full = 1; } return i; };
const kill2 = i => { segD[i * RS + 16] = 1; segD[i * RS + 3] = segD[i * RS + 7] = -99; };
function rStart(e, key, ox, oy, oz, w) { const k = RK[key]; if (!k) return null; for (const r of RB) if (!r.on) { r.on = true; r.e = e; r.k = k; r.key = key; r.ox = ox || 0; r.oy = oy || 0; r.oz = oz || 0; r.n = 0; r.u1 = R() * 900; r.al = 1; r.w = w || 1; r.hold = frame; r.free = r.man = false; return r; } return null; }
function rAdd(r, x, y, z) { // moves the head of the ribbon to x,y,z
const p = r.p, k = r.k, L = r.i * 2; if (!r.n) { p[3] = x; p[4] = y; p[5] = z; r.t1 = T; r.a1 = 0; r.n = 1; r.d[0] = r.d[1] = r.d[2] = 0; kill2(L); kill2(L + 1); return; }
let dx = x - p[3], dy = y - p[4], dz = z - p[5], d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > k.ds * 30 + 400) { r.n = 0; return rAdd(r, x, y, z); } if (d < .05) return;
const ux = dx / d, uy = dy / d, uz = dz / d, D = r.d; if (r.n === 1 && !D[0] && !D[1] && !D[2]) { D[0] = ux; D[1] = uy; D[2] = uz; }
let mx = ux, my = uy, mz = uz; if (r.n > 1) { mx = x - p[0]; my = y - p[1]; mz = z - p[2]; const l = 1 / (Math.sqrt(mx * mx + my * my + mz * mz) || 1); mx *= l; my *= l; mz *= l; }
const u2 = r.u1 + d;
if (d >= k.ds) { // the point becomes fixed, the segment before it is final
if (r.n > 1) { seg(ring(), p[0], p[1], p[2], r.t0, p[3], p[4], p[5], r.t1, D[0], D[1], D[2], r.u0, mx, my, mz, r.u1, k, r.a0, r.a1, r.w); D[0] = mx; D[1] = my; D[2] = mz; }
p[0] = p[3]; p[1] = p[4]; p[2] = p[5]; r.t0 = r.t1; r.u0 = r.u1; r.a0 = r.a1; p[3] = x; p[4] = y; p[5] = z; r.t1 = T; r.u1 = u2; r.a1 = r.al; if (r.n < 3) r.n++; seg(L, p[0], p[1], p[2], r.t0, x, y, z, T, D[0], D[1], D[2], r.u0, ux, uy, uz, r.u1, k, r.a0, r.a1, r.w); kill2(L + 1); return;
}
if (r.n > 1) seg(L, p[0], p[1], p[2], r.t0, p[3], p[4], p[5], r.t1, D[0], D[1], D[2], r.u0, mx, my, mz, r.u1, k, r.a0, r.a1, r.w); seg(L + 1, p[3], p[4], p[5], r.t1, x, y, z, T, mx, my, mz, r.u1, ux, uy, uz, u2, k, r.a1, r.al, r.w);
}
function rStop(r) { if (!r.on) return; const L = r.i * 2; if (r.n) for (let j = 0; j < 2; j++) if (segD[(L + j) * RS + 3] > -50) { const a = ring(); for (let i = 0; i < RS; i++) segD[a * RS + i] = segD[(L + j) * RS + i]; if (j) segD[a * RS + 23] = 0; } kill2(L); kill2(L + 1); r.on = false; r.e = null; r.n = 0; }
function rBase() { const dx = V.org.x - B.x, dy = V.org.y - B.y, dz = V.org.z - B.z; if (dx * dx + dy * dy + dz * dz > 3.6e7) { B.x = V.org.x; B.y = V.org.y; B.z = V.org.z; for (let i = 0; i < segD.length; i += RS) { segD[i] -= dx; segD[i + 4] -= dx; segD[i + 1] -= dy; segD[i + 5] -= dy; segD[i + 2] -= dz; segD[i + 6] -= dz; } full = 1; } }
function rFlush() { const n = LIVE * 2 + segN; rgeo.instanceCount = n; const r = rbuf.updateRange; r.offset = 0; r.count = (full ? n : Math.max(LIVE * 2, dHi + 1)) * RS; rbuf.needsUpdate = true; }
const FL = [], TR = [], DB = [], FI = [], LT = []; for (let i = 0; i < 64; i++) FL.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, L: 0, r: null });
for (let i = 0; i < 260; i++) TR.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, L: 0, c: 0, big: 1 }); for (let i = 0; i < 72; i++) DB.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: new Float32Array(4), w: 0, s: new Float32Array(3), t: 0, L: 0, gy: 0, r: null, fire: 0, c: 0 });
for (let i = 0; i < 64; i++) FI.push({ on: false, x: 0, y: 0, z: 0, s: 1, t0: 0, end: 1e9, flame: 0, seed: 0, stop() { this.end = Math.min(this.end, T); if (this.flame) this.on = false; } }); const LAT = []; for (let i = 0; i < 48; i++) LAT.push({ on: false, t: 0, k: '', x: 0, y: 0, z: 0, s: 0 });
let trI = 0, flI = 0, vapN = 0, dbm = null, vap = null, vapA = null; const LI = [], M4 = [], tmp = [0, 0, 0], tm2 = [0, 0, 0];
const nop = { stop() { } };
function later(t, k, x, y, z, s) { for (const l of LAT) if (!l.on) { l.on = true; l.t = T + t; l.k = k; l.x = x; l.y = y; l.z = z; l.s = s; return; } }
function light(x, y, z, c, p, life) { if (!ok) return; let b = null; for (const l of LI) if (!b || l.p * Math.max(0, 1 - l.t / l.L) < b.p * Math.max(0, 1 - b.t / b.L)) b = l; if (!b) return; b.x = x; b.y = y; b.z = z; b.p = p; b.t = 0; b.L = life || .5; b.o.color.setHex(c); }
function shakeAt(x, y, z, s) { if (!V) return; const d = Math.sqrt(far2(x, y, z)); V.shake = Math.max(V.shake || 0, clamp(s / (d + s * 3) * 2.4, 0, 1.2) * (d < s * 60 ? 1 : 0)); }
function part(x, y, z, vx, vy, vz, sx, sy, sz, fire, col, gy, L) { for (const p of DB) if (!p.on) { p.on = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; const a = p.a; a[0] = S2(); a[1] = S2(); a[2] = S2(); const l = 1 / (Math.hypot(a[0], a[1], a[2]) || 1); a[0] *= l; a[1] *= l; a[2] *= l; a[3] = R() * 6; p.w = S2() * 9; p.s[0] = sx; p.s[1] = sy; p.s[2] = sz; p.t = 0; p.L = L || 7; p.gy = gy; p.fire = fire; p.c = col; p.r = fire ? rStart(p, 'enkaz', 0, 0, 0, clamp(sx * .55, .35, 1.6)) : null; return p; } return null; }
function chunks(n, x, y, z, s, sp, bx, by, bz, gy, fire, col, up) { n = Math.max(1, Math.round(n * qk)); for (let i = 0; i < n; i++) { const a = R() * PI2, c = up ? .25 + R() * .75 : S2(), d = Math.sqrt(1 - c * c), m = sp * (.35 + .65 * R()), k = s * (.4 + R() * .8); part(x, y, z, bx + Math.cos(a) * d * m, by + c * m, bz + Math.sin(a) * d * m, k, k * (.12 + R() * .3), k * (.5 + R()), R() < fire ? 1 : 0, col, gy); } }
const inFilm = () => typeof REPLAY !== 'undefined' && !!REPLAY.on;
const gh = (x, z) => typeof GEO !== 'undefined' && GEO.h ? GEO.h(x, z) : 0, isSea = (x, z) => { try { return !!(GEO.sea && GEO.sea(x, z)); } catch (e) { return false; } };
const soil = (x, z) => { let b = ''; try { b = GEO.biome ? String(GEO.biome(x, z)) : ''; } catch (e) { } return /kar|snow|buz/.test(b) ? 1.75 : /col|tuz|kum/.test(b) ? 1.25 : 1; };
function groundBoom(x, y, z, s, heavy) {
const so = soil(x, z), g = y; P(K.flash, x, y + s * .35, z, 0, 0, 0, s * 1.9); P(K.glow, x, y + s * .3, z, 0, 0, 0, s * 2.6); P(K.gglow, x, y + .6, z, 0, 0, 0, s * 5);
burst(K.ball2, 13, x, y + s * .35, z, s * .85, s * .4, s * 2, 0, s * 1.1, 0, g, 1); burst(K.dirt, 15, x, y + s * .1, z, s * .62, s * .3, s * 3.3, 0, s * .9, 0, g, 3, so); burst(K.dust, 13, x, y + s * .2, z, s * 1.15, s * .5, s * 2.3, 0, 0, 0, g, 2, so * .95);
burst(K.linger, 10, x, y + s * .6, z, s * 1.35, s * .5, s * 1.0, 0, s * 1.2, 0, g, 1, .85, 1.3); burst(K.spark, 16, x, y + s * .2, z, .12 + s * .01, s * .2, s * 3.4 + 12, 0, 5, 0, g, 1); chunks(5, x, y + 1, z, clamp(s * .05, .25, 1.6), s * 1.8 + 8, 0, 4, 0, g, .4, 0x3a322b, true);
if (heavy) { P(K.ring, x, y + 1.2, z, 0, 0, 0, s * 6.5); P(K.bubble, x, y + 2, z, 0, 0, 0, s * 4.6); burst(K.lowdust, 26, x, y + 1, z, s * .75, s * .8, s * 5.4, 0, 0, 0, g, 2, so * .95, 1.6); burst(K.ball, 6, x, y + s * .5, z, s * .8, s * .2, s * 1.2, 0, s * 1.6, 0, g, 1); burst(K.ember, 12, x, y + s * .4, z, .35, s * .5, s * 1.3, 0, s * .6, 0, g, 1); }
}
const BOOM = {
hava(x, y, z, s, a, b, c) {
const g = gh(x, z); P(K.flash, x, y, z, a, b, c, s * 2.6); P(K.glow, x, y, z, a, b, c, s * 2.8); burst(K.ball, 11, x, y, z, s * .78, s * .35, s * 2.6, a * .75, b * .75, c * .75, -1e9); burst(K.ball2, 9, x, y, z, s * .9, s * .6, s * 1.8, a * .6, b * .6, c * .6, -1e9); burst(K.linger, 11, x, y, z, s * 1.35, s * .8, s * 1.2, a * .5, b * .5, c * .5, g, 0, .62);
burst(K.spark, 30, x, y, z, .16 + s * .006, s * .2, s * 5 + 20, a * .8, b * .8, c * .8, g); burst(K.ember, 10, x, y, z, .3, s * .5, s * 1.6, a * .6, b * .6, c * .6, g); P(K.bubble, x, y, z, a, b, c, s * 3.4); chunks(10, x, y, z, clamp(s * .07, .4, 2), s * 3.2 + 22, a * .8, b * .8 + 4, c * .8, g, .9, 0x54585c); light(x, y, z, 0xffa050, 5, .7);
},
yer(x, y, z, s) { groundBoom(x, y, z, s, false); light(x, y + s * .6, z, 0xff9040, 4, .8); }, bomba(x, y, z, s) { groundBoom(x, y, z, s, true); light(x, y + s, z, 0xffa050, 6, 1); },
agir(x, y, z, s) { groundBoom(x, y, z, s, true); const g = y; burst(K.ball2, 9, x, y + s * .8, z, s * .85, s * .35, s * .8, 0, s * 1.7, 0, g, 1, 1, 1.6); burst(K.linger, 12, x, y + s * 1.2, z, s * 1.35, s * .5, s * .6, 0, s * 1.3, 0, g, 1, .9, 1.8); light(x, y + s, z, 0xffa050, 8, 1.4); },
su(x, y, z, s) { const g = Math.max(0, gh(x, z)); s = s > 14 ? 14 + (s - 14) * .4 : s; burst(K.water, 13, x, g, z, s * .62, s * .22, s * 2.5, 0, s * 1.2, 0, g, 3); burst(K.water, 5, x, g, z, s * .8, s * .05, s * 1.1, 0, s * 3, 0, g, 3); burst(K.spray, 14, x, g + s * .3, z, s * .85, s * .5, s * 1.3, 0, s * .9, 0, g, 1, 1, 1.4); P(K.foam, x, g + .5, z, 0, 0, 0, s * 1.8); burst(K.spray, 10, x, g + 1, z, s * .7, s * .6, s * 1.8, 0, 0, 0, g, 2); P(K.glow, x, g + s * .2, z, 0, 0, 0, s * 1.2); },
fuze(x, y, z, s, a, b, c) { P(K.flash, x, y, z, a * .5, b * .5, c * .5, s * 2.4); P(K.glow, x, y, z, a * .5, b * .5, c * .5, s * 2.2); burst(K.ball, 6, x, y, z, s * .6, s * .15, s * 1.8, a * .4, b * .4, c * .4, -1e9, 0, 1, .7); burst(K.grey, 6, x, y, z, s * .9, s * .4, s, a * .3, b * .3, c * .3, -1e9, 0, .6); burst(K.spark, 20, x, y, z, .14, 1, s * 6 + 30, a * .6, b * .6, c * .6, -1e9); light(x, y, z, 0xffb060, 4, .4); },
yakit(x, y, z, s) { groundBoom(x, y, z, s * .8, true); burst(K.ball2, 16, x, y + s * .5, z, s * .95, s * .7, s * 1.1, 0, s * 1.5, 0, y, 1, 1, 1.9); burst(K.ember, 26, x, y + s * .5, z, .5, s, s * 1.8, 0, s, 0, y, 1); burst(K.linger, 12, x, y + s * 1.6, z, s * 1.5, s * .7, s * .5, 0, s * 1.1, 0, y, 1, .35, 2.2); light(x, y + s, z, 0xff8030, 9, 2); },
yikim(x, y, z, s) { const so = soil(x, z); burst(K.dust, 20, x, y + s * .15, z, s * .85, s * .75, s * 1.0, 0, 0, 0, y, 2, 1.05 * so, 1.7); burst(K.dust, 10, x, y + s * .5, z, s * .75, s * .6, s * .5, 0, s * .4, 0, y, 1, .95 * so, 1.4); chunks(8, x, y + s * .4, z, clamp(s * .07, .5, 2.4), s * .8 + 6, 0, 6, 0, y, .15, 0x7d776c, true); burst(K.chip, 18, x, y + s * .4, z, .5, s * .5, s * .9 + 5, 0, 5, 0, y, 1); },
flak(x, y, z, s) { P(K.flash, x, y, z, 0, 0, 0, s * .9); burst(K.flak, 4, x, y, z, s * .62, s * .2, s * 1.2, 0, 0, 0, -1e9); burst(K.spark, 6, x, y, z, .12, .5, s * 6 + 20, 0, 0, 0, -1e9); }, kucuk(x, y, z, s) { P(K.flash, x, y, z, 0, 0, 0, s * 1.4); burst(K.ball, 4, x, y, z, s * .55, s * .2, s, 0, s * .4, 0, -1e9, 1, 1, .6); burst(K.grey, 4, x, y, z, s * .9, s * .3, s * .7, 0, s * .4, 0, -1e9, 1, .5); burst(K.spark, 8, x, y, z, .1, .4, s * 3 + 10, 0, 3, 0, -1e9, 1); }
};
const DEF = { hava: 14, yer: 12, su: 14, bomba: 22, agir: 42, fuze: 7, yakit: 26, yikim: 18, flak: 10, kucuk: 4 };
function boom(kind, x, y, z, o) {
if (!BOOM[kind]) kind = 'yer'; const s = clamp((o && o.size) || DEF[kind], 1, 160), g = gh(x, z), low = kind === 'yer' || kind === 'bomba' || kind === 'agir' || kind === 'yakit' || kind === 'yikim'; let k = kind;
if (low && isSea(x, z) && y < 12 && !(o && o.gemi)) { k = kind === 'yikim' ? 'yikim' : 'su'; if (kind === 'agir' && ok) BOOM.su(x, 0, z, s * 1.3, 0, 0, 0); } if (low && y < g) y = g; if (kind === 'hava' && y - g < s * .6) y = g + s * .6;
if (ok && far2(x, y, z) < 9e8) { BOOM[k](x, y, z, s, (o && o.vx) || 0, (o && o.vy) || 0, (o && o.vz) || 0); shakeAt(x, y, z, k === 'agir' || k === 'yakit' ? s * 1.7 : k === 'flak' ? s * .8 : s); if (kind === 'yakit') { const n = o && o.zincir !== undefined ? o.zincir : 3; for (let i = 0; i < n; i++) later(.35 + i * .55 + R() * .35, i === n - 1 ? 'agir' : 'yer', x + S2() * s * 1.3, y, z + S2() * s * 1.3, s * (.45 + R() * .4)); } if (low && kind !== 'yikim' && k !== 'su' && !(o && o.nocrater) && typeof WORLD !== 'undefined' && WORLD.crater) try { WORLD.crater(x, z, s * (kind === 'yer' ? .35 : .55)); } catch (e) { } }
BUS.emit('boom', { fx: true, kind: k, x, y, z, size: s });
}
const st = e => e._fx || (Object.defineProperty(e, '_fx', { value: { seen: 0, ab: null, iz: null, k0: null, k1: null, dm: null, tr: null, acc: 0, acc2: 0, big: 1, lt: 0, v: 0 }, enumerable: false }), e._fx);
const at = (e, x, y, z) => { Q.rot(e.q, x, y, z, tmp); tmp[0] += e.x; tmp[1] += e.y; tmp[2] += e.z; return tmp; };
const rGo = r => { if (r && r.on && r.e) { at(r.e, r.ox, r.oy, r.oz); rAdd(r, tmp[0], tmp[1], tmp[2]); r.hold = frame; } };
function own(r, e, key) { return r && r.on && r.e === e && r.key === key ? r : null; }
function jet(e, dt) {
const f = st(e), J = e.J || JET[e.type] || HAVA[e.type]; if (!J) return; const d2 = far2(e.x, e.y, e.z), L = J.len, sp = J.span, near = d2 < 3.6e7, zE = L * .5, two = J.nEng === 2, eo = two ? sp * .06 : 0;
f.iz = own(f.iz, e, 'iz'); f.iz2 = own(f.iz2, e, 'iz'); const tr = e.y > 7800 && e.tas > 110 && d2 < 1.6e9; if (tr) { if (!f.iz) f.iz = rStart(e, 'iz', two ? -sp * .1 : 0, 0, zE + 6); if (two && !f.iz2 && near) f.iz2 = rStart(e, 'iz', sp * .1, 0, zE + 6); } else { if (f.iz) rStop(f.iz); if (f.iz2) rStop(f.iz2); } if (f.iz && f.iz.on) { f.iz.al = sstep(7800, 9000, e.y); rGo(f.iz); } if (f.iz2 && f.iz2.on) { f.iz2.al = sstep(7800, 9000, e.y); rGo(f.iz2); }
const load = Math.max(0, (e.g || 1) - 4.6) / 3.4 + Math.max(0, (e.aoa || 0) - 13) / 14, vo = near && load > .12 && e.tas > 95 && !e.gnd && !J.hava; f.k0 = own(f.k0, e, 'kanat'); f.k1 = own(f.k1, e, 'kanat');
if (vo) { if (!f.k0) f.k0 = rStart(e, 'kanat', -sp * .49, 0, L * .2); if (!f.k1) f.k1 = rStart(e, 'kanat', sp * .49, 0, L * .2); const a = Math.min(1, load * 1.3) * (e.y < 9000 ? 1 : .6); if (f.k0) f.k0.al = a; if (f.k1) f.k1.al = a; } else { if (f.k0) { if (f.k0.al > .06) f.k0.al -= dt * 3; else rStop(f.k0); } if (f.k1) { if (f.k1.al > .06) f.k1.al -= dt * 3; else rStop(f.k1); } } rGo(f.k0 && f.k0.on ? f.k0 : null); rGo(f.k1 && f.k1.on ? f.k1 : null);
const m = e.mach || 0, cone = Math.exp(-Math.pow((m - .985) / .028, 2)) * sstep(6500, 2500, e.y), sheet = Math.max(e.vapor || 0, sstep(5.2, 8.2, e.g || 1)) * sstep(9500, 3500, e.y) * .85; if (near && (cone > .04 || sheet > .04) && vapN < 10 && !J.hava) { const k = vapN++; vapA[k * 4] = cone; vapA[k * 4 + 1] = sheet; vapA[k * 4 + 2] = (e.id * 7.3) % 10; vapA[k * 4 + 3] = L; M4[0].set(e.q[0], e.q[1], e.q[2], e.q[3]); M4[1].set(e.x - V.org.x, e.y - V.org.y, e.z - V.org.z); M4[2].set(sp * .5, sp * .5, L * .5); M4[3].compose(M4[1], M4[0], M4[2]); vap.setMatrixAt(k, M4[3]); }
const ab = e.ab || 0; if (ab > .05 && d2 < 6e8) { const d = Math.sqrt(d2), s = Math.max(L * .1, d * .0011) * (.85 + .15 * R()), a = ab * lerp(.1, .6, sstep(60, 700, d)); for (let i = two ? -1 : 0; i < 2; i += 2) { at(e, i * eo, 0, zE + L * .04); rec(tmp[0], tmp[1], tmp[2], s * 1.5, 0, 0, 0, 0, 1.9, .85, .35, a, 8, 0, 1, -1e9); rec(tmp[0], tmp[1], tmp[2], s * .5, 0, 0, 0, 0, 2.2, 1.7, 1.5, a, 8, 0, 1, -1e9); if (!two) break; } }
f.ab = own(f.ab, e, 'ab'); if (ab > .4 && d2 < 4e6 && !(e === W.me && (V.view === 'takip' || V.view === 'kokpit'))) { if (!f.ab) f.ab = rStart(e, 'ab', 0, 0, zE + 3, two ? 1.7 : 1.1); rGo(f.ab); } else if (f.ab) rStop(f.ab);
const H = e.hasar || {}, G = e === W.me && !e.dus && !film && typeof ARIZA !== 'undefined' && ARIZA.ayar.acik !== false ? ARIZA.g : null, gx = G && G.duman > .15 ? G.dumanYer[0] : 0, hurt = e.dus ? 1 : G ? Math.max((1 - e.hp) * .8, G.alev > 0 ? .74 + .26 * G.alev : G.duman > .15 ? .39 + .3 * G.duman : 0) : Math.max(1 - e.hp, (H.motor || 0) * .9), kk = hurt > .62 ? 'duman' : hurt > .38 ? 'gri' : ''; if (f.dm && (!f.dm.on || f.dm.e !== e)) f.dm = null; if (f.dm && f.dm.key !== kk) { rStop(f.dm); f.dm = null; } if (kk && !f.dm && d2 < 2.5e8) f.dm = rStart(e, kk, gx, 0, zE * .8); if (f.dm) f.dm.al = kk === 'duman' && d2 < 2.2e6 ? .55 : 1; rGo(f.dm);
if (hurt > .5 && d2 < 2.5e7 && dt) { f.acc += dt * (hurt > .62 ? d2 < 2.5e5 ? 14 + e.tas / 3 : d2 < 2.2e6 ? 12 + e.tas / 9 : 14 : 9) * qk; if (f.acc > 9) f.acc = 9; while (f.acc > 1) { f.acc--; const b = -R() * dt; at(e, gx + S2() * .5, S2() * .4, zE * .85); P(K.blackp, tmp[0] + e.vx * b, tmp[1] + e.vy * b, tmp[2] + e.vz * b, e.vx * .12 + S2() * 5, e.vy * .12 + S2() * 5, e.vz * .12 + S2() * 5, (4.4 + hurt * 5) * (.6 + R() * .8), -1e9, hurt > .62 ? 1.2 : 4); if (hurt > .72 && R() < .5) P(K.burn, tmp[0], tmp[1], tmp[2], e.vx * .86 + S2() * 3, e.vy * .86, e.vz * .86 + S2() * 3, 1.1 + hurt, -1e9); } if (hurt > .72) { at(e, gx, 0, zE * .8); rec(tmp[0], tmp[1], tmp[2], 5 + R(), 0, 0, 0, 0, 1.7, .62, .18, .5, 8, 0, 1, -1e9); } }
if (G) {
if (f.yk && (!f.yk.on || f.yk.e !== e)) f.yk = null; if (G.yakit > .02) { const y = G.yakitYer; if (!f.yk) f.yk = rStart(e, 'yakit', y[0], y[1], y[2]); if (f.yk) { f.yk.ox = y[0]; f.yk.al = clamp(G.yakit, .25, 1) * (e.tas > 40 ? 1 : 0); rGo(f.yk); } if (dt && e.gnd && e.tas < 40 && R() < dt * 9 * G.yakit) { at(e, y[0], y[1], y[2]); P(K.puff, tmp[0], tmp[1], tmp[2], S2(), -1, S2(), .5, -1e9, .5, .5); } } else if (f.yk) { rStop(f.yk); f.yk = null; }
if (dt && G.buhar > .02 && R() < dt * 26 * G.buhar * qk) { const y = G.buharYer; at(e, y[0] + S2() * .3, y[1], y[2]); const b = -R() * dt; P(K.puff, tmp[0] + e.vx * b, tmp[1] + e.vy * b, tmp[2] + e.vz * b, e.vx * .35, e.vy * .35 - 1, e.vz * .35, 1.5, -1e9, .8, .5); }
if (dt && G.kivilcim > .02) { const y = G.kivilcimYer; f.kv = (f.kv || 0) + dt * 240 * G.kivilcim * Math.max(qk, .5); if (f.kv > 12) f.kv = 12; while (f.kv > 1) { f.kv--; at(e, y[0] + S2() * .25, y[1] + .1, y[2] + S2()); const b = -R() * dt; P(K.metal, tmp[0] + e.vx * b, tmp[1], tmp[2] + e.vz * b, e.vx * .55 + S2() * 5, 1.5 + R() * 5, e.vz * .55 + S2() * 5, .13, tmp[1] - .1, 1.4, 1.6); if (R() < .16) P(K.puff, tmp[0], tmp[1], tmp[2], e.vx * .3, .8, e.vz * .3, 1.6, -1e9, .7, .8); } at(e, y[0], y[1] + .1, y[2]); rec(tmp[0], tmp[1], tmp[2], .9 + .5 * R(), 0, 0, 0, 0, 2.2, 1.2, .5, .7 * G.kivilcim, 8, 0, 1, -1e9, 1); }
}
const ra = e.ra === undefined ? 999 : e.ra; if (ra < 48 && e.tas > 70 && d2 < 9e6 && dt) { const w = sstep(48, 8, ra) * sstep(70, 150, e.tas); f.acc2 += dt * 46 * w * qk; while (f.acc2 > 1) { f.acc2--; const b = R() * .05 + .02, x = e.x - e.vx * b * 4, z = e.z - e.vz * b * 4, sea = isSea(x, z), g = Math.max(sea ? 0 : -1e4, gh(x, z)), sd = R() < .5 ? -1 : 1, nx = -e.vz / (e.tas + 1) * sd, nz = e.vx / (e.tas + 1) * sd; if (sea) { P(K.spray, x + nx * sp * .3, g + .5, z + nz * sp * .3, e.vx * .22 + nx * 9, 9 + R() * 9, e.vz * .22 + nz * 9, 4.5 + 4 * w, g, 1, .8); } else P(K.lowdust, x + nx * sp * .3, g + 1, z + nz * sp * .3, e.vx * .2 + nx * 10, 4 + R() * 5, e.vz * .2 + nz * 10, 8 + 8 * w, g, soil(x, z) * .95, 1.3); } }
}
const MIS = { isi: 'fuze', radar: 'fuze', uzun: 'fuze', radarsav: 'fuze', seyir: 'seyir', gemi: 'seyir', roket: 'roket' };
function missile(e, dt) {
const f = st(e), J = SIL[e.type], key = J ? MIS[e.type] : 'sam'; if (!f.seen) { f.seen = 1; f.t0 = T; const sl = !J; if (far2(e.x, e.y, e.z) < 2.5e7) { if (e.y - gh(e.x, e.z) < 60) { const g = gh(e.x, e.z), gx = isSea(e.x, e.z) ? 0 : g; burst(K.launch, sl ? 16 : 8, e.x, e.y + 1, e.z, sl ? 7 : 4, 2, sl ? 16 : 9, -e.vx * .05, 1, -e.vz * .05, gx, 2, 1); P(K.flash, e.x, e.y + 1, e.z, 0, 0, 0, 8); light(e.x, e.y + 4, e.z, 0xffc080, 4, .6); } else burst(K.launch, 5, e.x, e.y, e.z, 3.2, 1, 3, e.vx * .5, e.vy * .5, e.vz * .5, -1e9, 0, 1, .5); } }
if (!key || e.motor === 0 || e.motor === false || e.yanik === false) { if (f.tr) { rStop(f.tr); f.tr = null; } if (e.type === 'hassas' || e.type === 'minik' || e.type === 'bomba') { f.tr = null; } return; }
const J2 = J || { r: 20 }, L = e.len || (J ? 1.6 : 3), d2 = far2(e.x, e.y, e.z), v = Math.hypot(e.vx, e.vy, e.vz) || 1, bx = e.x - e.vx / v * L, by = e.y - e.vy / v * L, bz = e.z - e.vz / v * L; f.tr = own(f.tr, e, key); if (!f.tr && d2 < 2.2e9) f.tr = rStart(e, key, 0, 0, L); if (f.tr) { rAdd(f.tr, bx, by, bz); f.tr.hold = frame; }
if (d2 > 2.2e9) return; const d = Math.sqrt(d2), soft = key === 'seyir', s = Math.max(soft ? .7 : 1.15, d * .0016) * (.8 + .35 * R()); rec(bx, by, bz, s * 2.4, 0, 0, 0, 0, 2.1, 1.05, .45, soft ? .3 : .8, 8, 0, 1, -1e9, 1); rec(bx, by, bz, s, 0, 0, 0, R() * 6, 2.6, 2.2, 1.7, soft ? .4 : 1, 9, 0, 1, -1e9, 2); if (!soft) rec(bx - e.vx / v * 1.6, by - e.vy / v * 1.6, bz - e.vz / v * 1.6, .32 + .1 * R(), e.vx / v * 2.2, e.vy / v * 2.2, e.vz / v * 2.2, 0, 3, 1.7, .7, .9, 11, 0, 1, -1e9, 1);
if (!soft && d2 < 9e6 && dt) { f.acc += dt * v / (key === 'roket' ? 30 : 13) * qk; let n = 0; while (f.acc > 1 && n++ < 6) { f.acc--; const b = -R() * dt; P(K.puff, bx + e.vx * b, by + e.vy * b, bz + e.vz * b, S2() * 2.5 + e.vx * .03, S2() * 2.5 + e.vy * .03, S2() * 2.5 + e.vz * .03, key === 'sam' ? 3.6 : 2.5, -1e9, .98); } if (f.acc > 4) f.acc = 0; }
}
function flyers(dt) {
vapN = 0; const L = W.list; for (let i = 0; i < L.length; i++) { const e = L[i]; if (!e.alive && !e.dus) continue; if (e.k === 'jet' || e.J) jet(e, dt); else if (e.k === 'fuze') missile(e, dt); }
for (const r of RB) if (r.on && r.e && r.e.q && r.hold !== frame) { if (r.man && (r.e.alive || r.e.dus)) rGo(r); else if (!r.free) rStop(r); }
if (vapN || vap.count) { vap.count = vapN; vap.visible = vapN > 0; vap.instanceMatrix.needsUpdate = true; vap.geometry.attributes.iV.needsUpdate = true; }
}
const wx = () => wind[0], X4 = [];
function movers(dt) {
for (const l of LAT) if (l.on && T >= l.t) { l.on = false; boom(l.k, l.x, l.y, l.z, { size: l.s, zincir: 0 }); }
for (const f of FL) if (f.on) {
f.t += dt; if (f.t > f.L) { f.on = false; if (f.r) { rStop(f.r); f.r = null; } continue; } const k = Math.exp(-dt * .9); f.vx *= k; f.vz *= k; f.vy = f.vy * k - 9.8 * .55 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; const g = gh(f.x, f.z); if (f.y < g) { f.y = g; f.vy = f.vx = f.vz = 0; } if (f.r) { rAdd(f.r, f.x, f.y, f.z); f.r.hold = frame; }
const d = Math.sqrt(far2(f.x, f.y, f.z)), a = Math.min(1, (f.L - f.t) * 1.6), s = Math.max(1.5, d * .0032) * (.8 + .4 * R()); rec(f.x, f.y, f.z, s * 3.6, 0, 0, 0, 0, 2.3, 1.15, .6, .55 * a, 8, 0, 1, -1e9, 1); rec(f.x, f.y, f.z, s * 1.7, 0, 0, 0, T * 3 + f.L * 9, 3.2, 2.8, 2.3, a, 9, 0, 1, -1e9, 2); if (d < 1500 && R() < dt * 22 * qk) P(K.metal, f.x, f.y, f.z, f.vx + S2() * 9, f.vy + S2() * 9, f.vz + S2() * 9, .07, -1e9, 1, 1.6);
}
for (const t of TR) if (t.on) { t.t += dt; if (t.t > t.L) { t.on = false; continue; } t.x += t.vx * dt; t.y += t.vy * dt; t.z += t.vz * dt; t.vy -= 9.8 * dt; const d2 = far2(t.x, t.y, t.z), w = Math.max(.08, Math.sqrt(d2) * .0014) * t.big, k = .0085 * Math.min(1, t.t * 40), a = Math.min(1, (t.L - t.t) * 5); if (t.c === 1) { rec(t.x, t.y, t.z, w * 3.2, t.vx * k * 1.25, t.vy * k * 1.25, t.vz * k * 1.25, 0, .5, 1.7, .45, .4 * a, 11, 0, 1, -1e9); rec(t.x, t.y, t.z, w, t.vx * k, t.vy * k, t.vz * k, 0, 1.9, 3.2, 1.6, a, 11, 0, 1, -1e9, 1); } else { rec(t.x, t.y, t.z, w * 3.2, t.vx * k * 1.25, t.vy * k * 1.25, t.vz * k * 1.25, 0, 2.2, .8, .22, .45 * a, 11, 0, 1, -1e9); rec(t.x, t.y, t.z, w, t.vx * k, t.vy * k, t.vz * k, 0, 3.4, 2.5, 1.4, a, 11, 0, 1, -1e9, 1); } }
let n = 0; for (const p of DB) if (p.on) {
p.t += dt; const k = Math.exp(-dt * .35); p.vx *= k; p.vz *= k; p.vy = p.vy * k - 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.a[3] += p.w * dt; if (p.t > p.L || p.y < p.gy && p.t > .15) { p.on = false; if (p.r) { rStop(p.r); p.r = null; } if (p.y < p.gy && far2(p.x, p.gy, p.z) < 6e6) { if (isSea(p.x, p.z)) burst(K.spray, 3, p.x, 0, p.z, 3, 1, 5, 0, 6, 0, 0, 1); else burst(K.dust, 2, p.x, p.gy, p.z, 3.4, 1, 4, 0, 1, 0, p.gy, 1, soil(p.x, p.z), .5); } continue; }
if (p.r) { rAdd(p.r, p.x, p.y, p.z); p.r.hold = frame; if (dt && R() < dt * 24 * qk && p.t < p.L * .7) P(K.burn, p.x, p.y, p.z, p.vx * .7, p.vy * .7, p.vz * .7, p.s[0] * .9 + .5, -1e9, 1, .8); }
M4[1].set(p.x - V.org.x, p.y - V.org.y, p.z - V.org.z); M4[4].set(p.a[0], p.a[1], p.a[2]); M4[0].setFromAxisAngle(M4[4], p.a[3]); M4[2].set(p.s[0], p.s[1], p.s[2]); M4[3].compose(M4[1], M4[0], M4[2]); dbm.setMatrixAt(n, M4[3]); M4[5].setHex(p.c); dbm.setColorAt(n, M4[5]); n++;
}
if (n || dbm.count) { dbm.count = n; dbm.visible = n > 0; dbm.instanceMatrix.needsUpdate = true; if (dbm.instanceColor) dbm.instanceColor.needsUpdate = true; }
const tFi = film ? filmT + W.t - realW : T;
for (const f of FI) if (f.on) {
const T = tFi, d2 = far2(f.x, f.y + f.s * 5, f.z), s = f.s; if (d2 > 1.9e9) continue; const d = Math.sqrt(d2), lod = d < 1500 ? 1 : d < 6000 ? .7 : .45;
if (f.flame) { const N = Math.max(4, Math.round(11 * lod * qk)); for (let i = 0; i < N; i++) { const ph = T * 1.5 + i / N, c = Math.floor(ph), u = ph - c, h = Math.sin((c * 13.1 + i * 7.7) * 12.9898) * 43758.5453, r1 = h - Math.floor(h), y = f.y + u * s * 2.6; rec(f.x + (wind[0] * .11 + (r1 - .5) * .35 * s) * u + Math.sin(T * 5 + i) * .1 * s * u, y, f.z + (wind[1] * .11 + (r1 * 7 % 1 - .5) * .35 * s) * u, s * (.32 + .55 * Math.sin(Math.PI * Math.min(1, u * .8 + .18))), 0, 0, 0, r1 * 6 + T, .1, .09, .08, (1 - u) * .95, i % 6, 1.55 * (1 - u * .72), .35, -1e9); } rec(f.x, f.y + s * 1.1, f.z, Math.max(s * 4.5, d * .004), 0, 0, 0, 0, 1.6, .66, .2, .42 + .06 * Math.sin(T * 17), 8, 0, 1, -1e9); continue; }
const age = T - f.t0, wk = .2 + .35 * Math.min(1, s * .12), dur = clamp(9 + s * 4, 13, 48), N = Math.max(12, Math.round(42 * lod * (qk < 1 ? .65 : 1))), dead = T - f.end; if (dead > dur) { f.on = false; continue; }
for (let i = 0; i < N; i++) { const ph = T / dur + (i + (f.seed % 1)) / N, u = ph - Math.floor(ph), a = u * dur * (.42 + .58 * u); if (a > age || a < dead) continue; const c = Math.floor(ph) + i * 5.3 + f.seed, h = Math.sin(c * 78.233) * 43758.5453, r1 = h - Math.floor(h), r2 = (r1 * 91.7) % 1, rise = s * (1.45 * a - .0115 * a * a) + a * 2.4 * Math.min(1, s * .1), x = f.x + wind[0] * wk * a * Math.min(1, a * .2) + (r1 - .5) * s * (.7 + u * 4.6) + Math.sin(T * .3 + c) * s * u * .5, z = f.z + wind[1] * wk * a * Math.min(1, a * .2) + (r2 - .5) * s * (.7 + u * 4.6), g = .1 + u * .2; rec(x, f.y + s * .3 + rise, z, s * (.7 + 7.4 * Math.pow(u, .8)), 0, 0, 0, r1 * 6 + T * (.12 - r2 * .24), g, g * .96, g * .93, .84 * Math.min(1, u * 14 + .3) * Math.pow(1 - u, 1.15), i % 6, 1.3 * Math.exp(-a * 1.15), 0, f.y - 1); }
if (dead < 0) { const N2 = lod > .6 ? Math.round(5 * qk) : 1; for (let i = 0; i < N2; i++) { const ph = T * 1.25 + i / N2, c = Math.floor(ph), u = ph - c, h = Math.sin((c * 3.1 + i * 17.7 + f.seed) * 12.9898) * 43758.5453, r1 = h - Math.floor(h); rec(f.x + (r1 - .5) * s * 1.3 + wind[0] * .1 * u, f.y + u * s * 1.7, f.z + ((r1 * 31) % 1 - .5) * s * 1.3, s * (.55 + .35 * u), 0, 0, 0, r1 * 6, .1, .09, .08, (1 - u) * .9, i % 6, 1.35 * (1 - u * .6), .2, f.y - .5); } rec(f.x, f.y + s * .6, f.z, s * 3.2, 0, 0, 0, 0, 1.4, .52, .15, .4 + .1 * Math.sin(T * 13 + f.seed), 8, 0, 1, -1e9); }
}
for (const l of LI) { l.t += dt; const k = l.p * Math.pow(Math.max(0, 1 - l.t / l.L), 1.6); l.o.intensity = k; if (k > 0) l.o.position.set(l.x - V.org.x, l.y - V.org.y, l.z - V.org.z); }
}
const LG = { t: 9, sun: null, hem: null, amb: null };
function lights(dt) {
LG.t += dt || .016; if (LG.t > 1.5) { LG.t = 0; LG.sun = LG.hem = LG.amb = null; V.scene.traverse(o => { if (o.isDirectionalLight && o.visible && (!LG.sun || o.intensity > LG.sun.intensity)) LG.sun = o; else if (o.isHemisphereLight) LG.hem = o; else if (o.isAmbientLight) LG.amb = o; }); }
const w = typeof WORLD !== 'undefined' ? WORLD : {}; if (w.sun && w.sun.isVector3) U.sun.value.copy(w.sun).normalize(); else if (LG.sun) U.sun.value.copy(LG.sun.position).normalize(); const s = U.sunC.value, a = U.amb.value; if (LG.sun) s.copy(LG.sun.color).multiplyScalar(LG.sun.intensity * .62); else s.setRGB(.7, .7, .65); a.setRGB(0, 0, 0);
if (LG.hem) { a.copy(LG.hem.color).lerp(LG.hem.groundColor, .35).multiplyScalar(LG.hem.intensity * .5); } if (LG.amb) { a.r += LG.amb.color.r * LG.amb.intensity * .5; a.g += LG.amb.color.g * LG.amb.intensity * .5; a.b += LG.amb.color.b * LG.amb.intensity * .5; } a.r = Math.max(a.r, .03); a.g = Math.max(a.g, .035); a.b = Math.max(a.b, .045);
const f = V.scene.fog, p = U.fogP.value; if (f) { U.fogC.value.copy(f.color); if (f.isFogExp2) p.set(0, 0, f.density, 1); else p.set(f.near, f.far, 1, 0); } else p.set(0, 0, 0, 0);
const e = w.env; if (e && e.wind) { wind[0] = e.wind[0] || 0; wind[1] = e.wind[1] || 0; const l = Math.hypot(wind[0], wind[1]); if (l > 14) { wind[0] *= 14 / l; wind[1] *= 14 / l; } if (l < 2) { wind[0] += 2.4; wind[1] += 1.1; } } U.wnd.value.set(wind[0], 0, wind[1]);
}
const api = {
K, stat, U,
init(v) {
V = v; const [m, n] = atlas(); U.map.value = m; U.nz.value = n; U.sun.value = new THREE.Vector3(.4, .7, .3); U.sunC.value = new THREE.Color(1, 1, 1); U.amb.value = new THREE.Color(.5, .5, .5); U.fogC.value = new THREE.Color(.6, .7, .8); U.fogP.value = new THREE.Vector4(); U.base.value = new THREE.Vector3(); U.wnd.value = new THREE.Vector3();
const blend = { transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };
geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); O = new Float32Array(PMAX * REC); buf = new THREE.InstancedInterleavedBuffer(O, REC, 1); buf.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD'].forEach((a, i) => geo.setAttribute(a, new THREE.InterleavedBufferAttribute(buf, 4, i * 4)));
const pm = new THREE.Mesh(geo, new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: VS, fragmentShader: FS }, blend))); pm.frustumCulled = false; pm.renderOrder = 60; pm.name = 'fx';
rgeo = new THREE.InstancedBufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3)); rgeo.setIndex([0, 1, 2, 0, 2, 3]); rbuf = new THREE.InstancedInterleavedBuffer(segD, RS, 1); rbuf.setUsage(THREE.DynamicDrawUsage); ['iA', 'iB', 'iC', 'iD', 'iE', 'iF'].forEach((a, i) => rgeo.setAttribute(a, new THREE.InterleavedBufferAttribute(rbuf, 4, i * 4)));
const rm = new THREE.Mesh(rgeo, new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: RVS, fragmentShader: RFS }, blend))); rm.frustumCulled = false; rm.renderOrder = 58; rm.name = 'fx-iz'; rm.onAfterRender = () => { dHi = -1; full = 0; }; for (let i = 0; i < segD.length / RS; i++) kill2(i); full = 1;
const dg = new THREE.IcosahedronGeometry(1, 1), dp = dg.attributes.position, h = rng(5), mem = {}; for (let i = 0; i < dp.count; i++) { const k = dp.getX(i).toFixed(2) + dp.getY(i).toFixed(2) + dp.getZ(i).toFixed(2), s = mem[k] || (mem[k] = .55 + h() * .75); dp.setXYZ(i, dp.getX(i) * s, dp.getY(i) * s, dp.getZ(i) * s); } dg.computeVertexNormals();
dbm = new THREE.InstancedMesh(dg, new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), DB.length); dbm.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(DB.length * 3), 3); dbm.count = 0; dbm.visible = false; dbm.frustumCulled = false;
const vp = [], vn = [], vi = [], N = 40, rows = [[.18, .06, 0], [.42, .13, .3], [.7, .23, .8], [.92, .36, 1], [1.03, .5, .7], [1.06, .64, .35], [1.0, .8, .1], [.92, .92, 0]]; for (const [r, z, a] of rows) for (let i = 0; i <= N; i++) { const t = i / N * PI2; vp.push(Math.cos(t) * r * .8, Math.sin(t) * r * .56, z); vn.push(a, 0, t, r); } for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; vi.push(a, b, a + 1, a + 1, b, b + 1); }
const b0 = vp.length / 3, gx = 16, gz = 6; for (let j = 0; j <= gz; j++) for (let i = 0; i <= gx; i++) { const x = i / gx * 2 - 1, z = j / gz, ax = Math.abs(x); vp.push(x * .92, .05 + .075 * Math.sin(Math.PI * Math.min(1, z * 1.2)) * (1 - ax * .5), .02 + ax * .36 + (z * .62) * (1 - ax * .35)); vn.push(Math.sin(Math.PI * z) * sstep(1, .72, ax) * sstep(.06, .2, ax), 1, x * 3, z); } for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) { const a = b0 + j * (gx + 1) + i, b = a + gx + 1; vi.push(a, b, a + 1, a + 1, b, b + 1); }
const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(vp, 3)); vg.setAttribute('vp', new THREE.Float32BufferAttribute(vn, 4)); vg.setIndex(vi); vapA = new Float32Array(40); vg.setAttribute('iV', new THREE.InstancedBufferAttribute(vapA, 4));
vap = new THREE.InstancedMesh(vg, new THREE.ShaderMaterial(Object.assign({ uniforms: U, vertexShader: 'attribute vec4 vp,iV;varying vec4 a;varying float w,vF;' + COMMON + 'void main(){a=vp;w=vp.x*(vp.y<.5?iV.x:iV.y);a.z+=iV.z;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vF=fogF(length(m.xyz));w*=clamp((length(m.xyz)-3.)/10.,0.,1.);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D nz;uniform float time;varying vec4 a;varying float w,vF;' + COMMON + 'void main(){vec4 t=texture2D(nz,vec2(a.z*.16,a.w*.35-time*2.3)),s=texture2D(nz,vec2(a.z*.45+.4,a.w*.8-time*3.7));float n=t.x*.65+s.y*.45,al=w*smoothstep(.2,1.05,n+w*.25)*.62;if(al<.004)discard;gl_FragColor=vec4(mix(amb*1.1+sunC*(.75+.3*n),fogC,vF),1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*al,al);}' }, blend)), 10); vap.count = 0; vap.visible = false; vap.frustumCulled = false; vap.renderOrder = 59;
M4.push(new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4(), new THREE.Vector3(), new THREE.Color()); for (let i = 0; i < 2; i++) { const o = new THREE.PointLight(0xffa050, 0, 420, 1.4); LI.push({ o, x: 0, y: 0, z: 0, p: 0, t: 1, L: 1 }); V.scene.add(o); }
V.scene.add(rm, vap, pm, dbm); ok = true; if (typeof HEDEF !== 'undefined' && HEDEF.init) HEDEF.init(V); this.quality(V.q === undefined ? 1 : V.q); lastW = W.t;
},
update(dt) {
if (!ok) return; dt = Math.min(dt || 0, .1); if (typeof TIME !== 'undefined' && TIME.paused) dt = 0; // slow motion is already in dt (main.js)
const fm = inFilm(); if (fm !== film) { if (fm) { filmT = T; } else { this.clear(true, true); for (const f of FI) if (f.on) { f.t0 += T - filmT; if (f.end < 1e8) f.end += T - filmT; } } film = fm; } if (W.t < lastW - .5) this.clear(true); lastW = W.t; if (!fm) realW = W.t; T += dt; frame++;
const c = V.cam, a = c.quaternion; X4[0] = a.x; X4[1] = a.y; X4[2] = a.z; X4[3] = a.w; Q.rot(X4, 1, 0, 0, tmp); C.rx = tmp[0]; C.ry = tmp[1]; C.rz = tmp[2]; Q.rot(X4, 0, 1, 0, tmp); C.ux = tmp[0]; C.uy = tmp[1]; C.uz = tmp[2]; Q.rot(X4, 0, 0, -1, tmp); C.fx = tmp[0]; C.fy = tmp[1]; C.fz = tmp[2]; C.x = V.org.x + c.position.x; C.y = V.org.y + c.position.y; C.z = V.org.z + c.position.z; C.ty = Math.tan(c.fov * D2R / 2) / (c.zoom || 1); C.tx = C.ty * c.aspect;
lights(dt); rBase(); flyers(dt); movers(dt); simP(dt); flush(); rFlush(); U.time.value = T; U.base.value.set(B.x - V.org.x, B.y - V.org.y, B.z - V.org.z);
},
boom, light, hits: 0,
trail(e, kind, on) { if (!ok || !e) return; for (const r of RB) if (r.on && r.e === e && r.key === kind && r.man) { if (on === false) rStop(r); return r; } if (on === false) return; const r = rStart(e, kind, 0, 0, ((e.J && e.J.len) || e.r || 2) * .45); if (r) r.man = true; return r; },
tracer(x, y, z, vx, vy, vz, o) { if (!ok) return; if (x && x.q) return; const t = TR[trI = (trI + 1) % TR.length]; t.on = true; t.x = x; t.y = y; t.z = z; t.vx = vx; t.vy = vy; t.vz = vz; t.t = 0; t.L = (o && o.t) || 1.25; t.c = o && o.tr === 1 ? 1 : 0; t.big = (o && o.big) || 1; },
muzzle(e, y, z, s) { if (!ok) return; let x = e; if (e && e.q) { const L = (e.J && e.J.len) || e.r; at(e, e.k === 'jet' ? L * .07 : 0, e.k === 'jet' ? L * .025 : 2, -L * .24); x = tmp[0]; y = tmp[1]; z = tmp[2]; P(K.flash, x, y, z, e.vx, e.vy, e.vz, .55 + R() * .5, -1e9, .9, .3); P(K.glow, x, y, z, e.vx, e.vy, e.vz, 1.2, -1e9, .4, .12); if (R() < .35) P(K.grey, x, y, z, e.vx * .8, e.vy * .8, e.vz * .8, 1.1, -1e9, 1, .12); return; } s = s || 1; P(K.flash, x, y, z, 0, 0, 0, 1.6 * s, -1e9, 1, .5); if (R() < .5) P(K.grey, x, y, z, S2(), 1, S2(), 2.2 * s, -1e9, 1, .3); },
flare(x, y, z, vx, vy, vz, o) { if (!ok) return; if (x && x.q) { const e = x; for (let i = -1; i < 2; i += 2) { at(e, i * .9, -.8, (e.J ? e.J.len : 12) * .3); Q.rot(e.q, i * (20 + R() * 12), -14 - R() * 8, 10, tm2); this.flare(tmp[0], tmp[1], tmp[2], e.vx * .82 + tm2[0], e.vy * .82 + tm2[1], e.vz * .82 + tm2[2], o); } return; } const f = FL[flI = (flI + 1) % FL.length]; if (f.r) rStop(f.r); f.on = true; f.x = x; f.y = y; f.z = z; f.vx = vx; f.vy = vy; f.vz = vz; f.t = 0; f.L = ((o && o.t) || 4.2) * (.85 + R() * .3); f.r = rStart(f, 'bayrak'); if (f.r) f.r.free = true; P(K.flash, x, y, z, vx, vy, vz, 3); burst(K.puff, 2, x, y, z, 1.8, .4, 2, vx * .5, vy * .5, vz * .5, -1e9); if (LI[1] && LI[1].t >= LI[1].L) light(x, y, z, 0xffd0a0, 2.4, .6); },
hit(x, y, z, o) { if (!ok) return; if (x && x.x !== undefined) { o = y; z = x.z; y = x.y; x = x.x; } if (far2(x, y, z) > 2.5e7) return; let k = typeof o === 'string' ? o : (o && o.k) || 'metal'; const n = (o && o.n) || 1; if (k === 'yer' && isSea(x, z)) k = 'su'; if (k === 'metal') { P(K.flash, x, y, z, 0, 0, 0, 1.5, -1e9, .8, .5); burst(K.metal, 7 * n, x, y, z, .07, .2, 45, 0, 0, 0, -1e9); if (R() < .4) P(K.grey, x, y, z, 0, 0, 0, 1.6, -1e9, .7, .25); } else if (k === 'su') { const g = 0; burst(K.water, 2 * n, x, g, z, 1.5, .3, 9, 0, 9, 0, g, 3, 1, .5); P(K.spray, x, g + .5, z, 0, 3, 0, 2.2, g, 1, .5); } else { const g = gh(x, z), so = soil(x, z); P(K.dust, x, g + .4, z, S2() * 2, 5, S2() * 2, 2.6, g, so, .3); burst(K.dirt, 2 * n, x, g, z, 1.2, .3, 8, 0, 8, 0, g, 3, so, .5); burst(K.metal, 3 * n, x, g + .3, z, .06, .1, 22, 0, 4, 0, g, 1); } },
debris(e) { if (!ok || !e) return; const L = (e.J && e.J.len) || e.r || 10, g = gh(e.x, e.z), c = e.tr === 1 ? 0x59606a : 0x868d94, b = [[-.35, .05, .9], [.35, .05, .9], [0, .5, .5], [0, -.4, 1.2]]; for (const [ox, oz, k] of b) { at(e, ox * L * .5, 0, oz * L * .6); part(tmp[0], tmp[1], tmp[2], e.vx * .85 + S2() * 22, e.vy * .85 + S2() * 18 + 6, e.vz * .85 + S2() * 22, L * .11 * k + .4, .1 + L * .012, L * .16 * k, 1, c, g, 9); } chunks(6, e.x, e.y, e.z, L * .045, 34, e.vx * .8, e.vy * .8, e.vz * .8, g, .6, c); },
shake(v) { if (V) V.shake = Math.max(V.shake || 0, v); },
fire(x, y, z, s, o) { if (!ok) return nop; let b = null; for (const f of FI) if (!f.on) { b = f; break; } if (!b) { for (const f of FI) if (!f.flame && (!b || f.t0 < b.t0)) b = f; if (!b) return nop; } b.on = true; b.x = x; b.y = y; b.z = z; b.s = clamp(s || 4, .6, 40); b.t0 = T - ((o && o.eski) || 0); b.end = T + ((o && o.sure) || 240); b.flame = 0; b.seed = R() * 40; const t0 = b.t0; return { f: b, stop() { if (b.t0 === t0) b.stop(); }, move(x, y, z) { if (b.t0 === t0) { b.x = x; b.y = y; b.z = z; } } }; },
flame(x, y, z, s) { if (!ok) return nop; for (const b of FI) if (!b.on) { b.on = true; b.x = x; b.y = y; b.z = z; b.s = s || 3; b.t0 = T; b.end = 1e9; b.flame = 1; b.seed = R() * 40; const t0 = T; return { f: b, stop() { if (b.t0 === t0) b.on = false; }, move(x, y, z) { if (b.t0 === t0) { b.x = x; b.y = y; b.z = z; } } }; } return nop; },
sel(x, y, z, vx, vz, s, gy) { if (!ok) return; P(K.water, x, y, z, vx, -8, vz, s, gy, 1, 1.4); P(K.spray, x + S2() * 9, y, z + S2() * 9, vx * 1.2, -6, vz * 1.2, s * 1.2, gy, 1, 1.9); },
dust(x, y, z, s, n) { if (ok) burst(K.dust, n || 4, x, y, z, s, s * .4, s * .8, 0, 0, 0, y, 2, soil(x, z)); }, spray(x, y, z, s, n) { if (ok) burst(K.spray, n || 4, x, y, z, s, s * .4, s, 0, s * .6, 0, y, 1); },
wake(o, w, kind) { if (!ok) return null; const r = rStart(o, kind || 'dumen', 0, 0, 0, w || 1); if (r) r.free = true; return r; }, wakeGo(r, x, y, z, a) { if (r && r.on) { r.al = a === undefined ? 1 : a; rAdd(r, x, y, z); r.hold = frame; } }, wakeEnd(r) { if (r) rStop(r); },
clear(own, kalsin) { if (inFilm()) own = kalsin = true; else film = false; pn = 0; lastW = W.t || 0; for (const r of RB) { r.on = false; r.e = null; r.n = 0; r.free = r.man = false; } for (let i = 0; i < segD.length / RS; i++) kill2(i); full = 1; head = 0; for (const L of kalsin ? [FL, TR, DB, LAT] : [FL, TR, DB, FI, LAT]) for (const o of L) { o.on = false; if (o.r) o.r = null; } for (const l of LI) l.t = l.L; if (!own && typeof HEDEF !== 'undefined' && HEDEF.clear) HEDEF.clear(); },
quality(n) { q = clamp(n | 0, 0, 2); qk = QK[q]; cap = [1500, 3600, PMAX - 200][q]; if (RMAX[q] !== segN) { segN = RMAX[q]; if (head >= segN) head = 0; for (let i = LIVE * 2 + segN; i < segD.length / RS; i++) kill2(i); full = 1; } while (pn > cap) pn--; }
};
BUS.on('del', e => { if (ok) for (const r of RB) if (r.on && r.e === e) rStop(r); });
BUS.on('sonic', e => { if (ok && e && e.q) { Q.rot(e.q, 0, 0, 1, tm2); burst(K.grey, 14, e.x + tm2[0] * 3, e.y + tm2[1] * 3, e.z + tm2[2] * 3, 4.5, 3, 20, e.vx * .9, e.vy * .9, e.vz * .9, -1e9, 0, 1.5, .14); } });
return api;
})();