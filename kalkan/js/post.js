'use strict';
const POST = (() => {
const { min, max, abs, exp, hypot, tan, floor, sin, cos } = Math, V3 = THREE.Vector3, V4 = THREE.Vector4, Q4 = THREE.Quaternion;
const api = { on: false, neden: '', samples: 0, kip: 'dunya' };
const AY = { bloom: 1, huzme: 1, bulan: 1, pus: 1, mercek: 1, keskin: 1, gren: 1, renk: 1, temas: 1 }, KR = { stil: 0, dof: 0, od: 50, film: 0, bant: 0, blur: 0, poz: 1 };
let V = null, R = null, gl = null, q = 1, W0 = 0, H0 = 0, kirli = true, hf = 0, rtS = null, rtB = [], rtR = [], rtG = [], rtT = [], tem = false, gi = 0, sm = 4, /* Ultra: more points than 1080 lines, so many more steps of the glow; it stays as wide as on a small screen */ ek = 0, scn = null, tri = null, cam = null, tN = null, tK = null, son = null;
const TRI = 'varying vec2 vUv;\nvoid main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const M = {};
const fs = (name, frag, uni, o = {}) => M[name] = new THREE.ShaderMaterial(Object.assign({ name: 'post-' + name, uniforms: uni, vertexShader: TRI, fragmentShader: frag, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, fog: false }, o));
const U = {
tS: { value: null }, tB: { value: null }, tR: { value: null }, tM: { value: null }, tN: { value: null }, tK: { value: null }, uPx: { value: new THREE.Vector2(1, 1) }, uIP: { value: new THREE.Matrix4() }, uPj: { value: new THREE.Vector2(1, 1) },
uUp: { value: new V3(0, 1, 0) }, uVel: { value: new V3() }, uOm: { value: new V3() }, uAgl: { value: 1000 }, uBl: { value: 0 }, uJet: { value: new V4(.5, .5, .1, .1) },
uSun: { value: new V4(.5, .5, 0, 0) }, uSunC: { value: new THREE.Color(1, 1, 1) }, uBloom: { value: .6 }, uBn: { value: 1 }, uShaft: { value: 0 }, uFlare: { value: 0 }, uDirt: { value: 0 },
uExp: { value: 1 }, uLo: { value: new V3(1, 1, 1) }, uHi: { value: new V3(1, 1, 1) }, uGr: { value: new V4(.3, 1.05, .16, 0) }, uDof: { value: new V4(0, 50, .5, 1e5) }, tD: { value: null }, tA: { value: null }, uStil: { value: 0 }, uBant: { value: 0 }, uPoz: { value: 1 },
uH0: { value: new V4() }, uH1: { value: new V4() }, uHr0: { value: new V4() }, uHr1: { value: new V4() }, uHz: { value: new THREE.Vector2() }, uYer: { value: 0 }, uDam: { value: 0 }, uT: { value: 0 }, uRn: { value: new THREE.Vector2() }, uKes: { value: 0 }, uEye: { value: new V3(.5, .5, .2) }, tL: { value: null }, uYt: { value: new V4(.35, .17, .8, 1.6) }, uGec: { value: 0 }, uKa: { value: .03 }, uGs: { value: 1 }, tT: { value: null }, uTem: { value: 0 }, uYes: { value: 0 }
};
const ORTAK = 'precision highp float;\nvarying vec2 vUv;\nfloat lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }\n';
function malzeme() {
fs('dar0', ORTAK + `uniform sampler2D tS; uniform vec2 uPx; uniform vec3 uKn;
vec4 al(vec2 o){ vec3 c = min(texture2D(tS, vUv + o * uPx).rgb, vec3(60.)); if (!(c.r + c.g + c.b >= 0.)) c = vec3(0.); return vec4(c, 1.) / (1. + lum(c) * .5); }
void main(){ vec4 a = al(vec2(-1., -1.)) + al(vec2(1., -1.)) + al(vec2(-1., 1.)) + al(vec2(1., 1.)); vec3 c = a.rgb / a.a; float l = max(max(c.r, c.g), c.b), s = clamp(l - uKn.x + uKn.y, 0., 2. * uKn.y); s = s * s / (4. * uKn.y + 1e-4); float m = log2(clamp(lum(c), .001, 16.)); c *= max(s, l - uKn.x) / max(l, 1e-4); c /= 1. + lum(c) * .42; /* large blinding areas (smoke lit by a motor) must not become a white blanket */ gl_FragColor = vec4(c, m); }`, { tS: U.tS, uPx: U.uPx, uKn: { value: new V3(1.2, .6, 0) } });
fs('dar', ORTAK + `uniform sampler2D tB; uniform vec2 uP;
void main(){ vec4 c = texture2D(tB, vUv) * 4.; c += texture2D(tB, vUv + uP) + texture2D(tB, vUv - uP) + texture2D(tB, vUv + vec2(uP.x, -uP.y)) + texture2D(tB, vUv - vec2(uP.x, -uP.y)); gl_FragColor = c / 8.; }`, { tB: { value: null }, uP: { value: new THREE.Vector2() } });
fs('gen', ORTAK + `uniform sampler2D tB; uniform vec2 uP; uniform float uK;
void main(){ vec2 h = uP * .5; vec3 c = texture2D(tB, vUv + vec2(-uP.x, 0.)).rgb + texture2D(tB, vUv + vec2(uP.x, 0.)).rgb + texture2D(tB, vUv + vec2(0., uP.y)).rgb + texture2D(tB, vUv - vec2(0., uP.y)).rgb; c += (texture2D(tB, vUv + h).rgb + texture2D(tB, vUv - h).rgb + texture2D(tB, vUv + vec2(h.x, -h.y)).rgb + texture2D(tB, vUv - vec2(h.x, -h.y)).rgb) * 2.; gl_FragColor = vec4(c / 12. * uK, 1.); }`, { tB: { value: null }, uP: { value: new THREE.Vector2() }, uK: { value: 1 } }, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
fs('isin', ORTAK + `uniform sampler2D tB; uniform vec4 uSun; uniform vec3 uI;
void main(){ vec2 d = (uSun.xy - vUv) * uI.x; vec2 p = vUv; vec3 c = vec3(0.); float w = 1., t = 0.; if (uI.y > 1.5) p += d * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 16; i++) { if (uI.y < 1.5 && i > 7) break; vec3 s = min(texture2D(tB, clamp(p, .002, .998)).rgb, vec3(2.6)); if (uI.y > .5) { vec2 r = (p - uSun.xy) * vec2(uSun.w, 1.); float k = max(0., 1. - length(r) * 1.25); s *= k * k; } c += s * w; t += w; w *= uI.z; p += d; } gl_FragColor = vec4(c / t, 1.); }`, { tB: { value: null }, uSun: U.uSun, uI: { value: new V3() } });
const DER = 'float uzk(vec2 p){ float z = texture2D(tD, p).r; return uDf.x * uDf.y / (uDf.y - z * (uDf.y - uDf.x)); }\n';
fs('temas', ORTAK + `uniform sampler2D tD; uniform vec2 uDf, uPj, uOf, uP; uniform vec4 uTe; ${DER}
vec3 yr(vec2 p, float d){ return vec3((p * 2. - 1. + uOf) / uPj * d, -d); }
void main(){
float d = uzk(vUv); if (d > uTe.z || !(d > 0.)) { gl_FragColor = vec4(1., min(d, 6e4), 0., 1.); return; }
vec3 C = yr(vUv, d); float a = uzk(vUv - vec2(uP.x, 0.)), b = uzk(vUv + vec2(uP.x, 0.)), e = uzk(vUv - vec2(0., uP.y)), f = uzk(vUv + vec2(0., uP.y));
vec3 X = abs(a - d) < abs(b - d) ? C - yr(vUv - vec2(uP.x, 0.), a) : yr(vUv + vec2(uP.x, 0.), b) - C, Y = abs(e - d) < abs(f - d) ? C - yr(vUv - vec2(0., uP.y), e) : yr(vUv + vec2(0., uP.y), f) - C, N = normalize(cross(X, Y)); if (dot(N, C) > 0.) N = -N;
float R = clamp(d * uTe.y, uTe.x, uTe.w), rp = min(R * uPj.y * .5 / d, .10), as = uPj.x / uPj.y, s = 0., an = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, bi = .02 * R + d * .0012; C += N * d * .0006;
if (rp < uP.y * 1.2) { gl_FragColor = vec4(1., d, 0., 1.); return; }
for (int i = 0; i < 12; i++) { float k = (float(i) + .5) / 12., t = an + float(i) * 2.39996; vec2 p = vUv + vec2(cos(t) * as, sin(t)) * rp * sqrt(k); if (p.x < 0. || p.y < 0. || p.x > 1. || p.y > 1.) continue; vec3 v = yr(p, uzk(p)) - C; float q = dot(v, v), n = dot(v, N) - bi; s += max(n, 0.) / (sqrt(q) + bi) * smoothstep(R * R * 1.6, R * R * .15, q); }
gl_FragColor = vec4(mix(1. - clamp(s / 12. * 2.1, 0., 1.), 1., smoothstep(uTe.z * .55, uTe.z, d)), d, 0., 1.); }`, { tD: U.tD, uDf: { value: new THREE.Vector2(1, 1000) }, uPj: U.uPj, uOf: { value: new THREE.Vector2() }, uP: { value: new THREE.Vector2() }, /* radius at least, per metre of distance, end of the effect, radius at most */ uTe: { value: new V4(.9, .026, 1500, 9) } });
fs('duz', ORTAK + `uniform sampler2D tB; uniform vec2 uP;
void main(){ vec2 c = texture2D(tB, vUv).xy; float s = c.x, w = 1.; for (int j = -2; j < 3; j++) for (int i = -2; i < 3; i++) { if (i == 0 && j == 0) continue; vec2 v = texture2D(tB, vUv + vec2(float(i), float(j)) * uP).xy; float k = max(0., 1. - abs(v.y - c.y) / (.06 * c.y + .05)); s += v.x * k; w += k; } gl_FragColor = vec4(s / w, c.y, 0., 1.); }`, { tB: { value: null }, uP: { value: new THREE.Vector2() } });
fs('dene', 'precision highp float;\nvoid main(){ gl_FragColor = vec4(.5, .25, 2., 1.); }', {});
fs('goz', ORTAK + `uniform sampler2D tM, tP; uniform vec2 uK;
void main(){ vec4 m = vec4(0.); float w = 0.; for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) { vec2 p = (vec2(float(i), float(j)) + .5) / 4.; float k = (i == 1 || i == 2 ? 1.5 : 1.) * (j == 3 ? .7 : 1.2); m += texture2D(tM, p) * k; w += k; } m /= w; vec2 n = vec2(dot(m.rgb, vec3(.3, .5, .2)), m.a), o = texture2D(tP, vec2(.5)).xy; if (!(abs(o.x) + abs(o.y) < 1e4)) o = n; vec2 e = vec2(mix(o.x, n.x, n.x > o.x ? uK.x * .6 : uK.y), mix(o.y, n.y, n.y > o.y ? uK.x : uK.y * .55)); if (!(abs(e.x) + abs(e.y) < 1e4)) e = abs(n.x) + abs(n.y) < 1e4 ? n : vec2(0., -2.5); /* never remembers a broken number */ gl_FragColor = vec4(e, 0., 1.); }`, { tM: U.tM, tP: { value: null }, uK: { value: new THREE.Vector2(1, 1) } });
M.isi = []; for (let i = 1; i < 4; i++) M.isi.push(new THREE.ShaderMaterial({ name: 'post-isi', uniforms: { uI: { value: new THREE.Vector2(i, 1) } }, vertexShader: TRI, fragmentShader: 'precision highp float;\nuniform vec2 uI;\nvoid main(){ gl_FragColor = vec4(vec3(uI.x), uI.y); }', depthTest: false, depthWrite: false, toneMapped: false, fog: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: i, stencilZPass: THREE.KeepStencilOp, stencilWriteMask: 0 }));
M.son = {}; // the last pass, one for each quality step and kind of picture, made when needed
}
const SV = `uniform sampler2D tS, tA; uniform mat4 uIP; uniform vec4 uSun; varying vec2 vUv; varying vec3 vR; varying float vS, vA, vO; uniform float uExp; uniform vec3 uEye;
void main(){ vUv = position.xy * .5 + .5; vec4 p = uIP * vec4(position.xy, 1., 1.); vR = p.xyz / p.w; vS = 0.; vA = 1.; vO = .2;
#if QL > 0
{ vec2 m = texture2D(tA, vec2(.5)).xy; if (!(abs(m.x) + abs(m.y) < 1e4)) m = vec2(0., -2.5); float l = exp2(m.y) * uExp; vO = max(exp2(m.y), .0005); vA = max(.42, 1. / (1. + .24 * m.x)) * clamp(pow(uEye.x / max(l, .002), l > uEye.x ? uEye.y : uEye.z), .55, 1.6); }
if (uSun.z > .001) { float s = 0.; for (int i = 0; i < 5; i++) { vec2 o = i == 0 ? vec2(0.) : i == 1 ? vec2(1., 0.) : i == 2 ? vec2(-1., 0.) : i == 3 ? vec2(0., 1.) : vec2(0., -1.); vec3 c = texture2D(tS, clamp(uSun.xy + o * vec2(.0045 / uSun.w, .0045), .004, .996)).rgb; s += clamp((max(c.r, c.g) - 3.) / 6., 0., 1.); } vS = s / 5. * uSun.z; }
#endif
gl_Position = vec4(position.xy, 0., 1.); }`;
const SF = `precision highp float;
uniform sampler2D tS, tB, tR, tN, tK, tD, tL, tM; uniform vec4 uYt; uniform float uGec, uKa, uGs, uTem, uYes; uniform sampler2D tT; uniform vec2 uPx, uPj, uRn; uniform vec3 uUp, uVel, uOm, uLo, uHi, uSunC; uniform vec4 uJet, uSun, uGr, uDof, uH0, uH1, uHr0, uHr1; uniform vec2 uHz; uniform float uAgl, uBl, uBloom, uBn, uShaft, uFlare, uDirt, uExp, uYer, uDam, uT, uKes, uStil, uBant, uPoz;
varying vec2 vUv; varying vec3 vR; varying float vS, vA, vO;
float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
vec3 al(vec2 p){ vec3 c = texture2D(tS, p).rgb; if (c.r + c.g + c.b >= 0.) return min(c, vec3(200.));
#if QL > 0
c = texture2D(tB, p).rgb * uBn; if (c.r + c.g + c.b >= 0.) return min(c, vec3(8.));
#endif
return vec3(0.); }
vec3 egri(vec3 c){
c = mat3(.842479, .0423283, .0423757, .0784336, .878469, .0784336, .0792237, .0791661, .879143) * (c * uExp * 1.34);
c = clamp((log2(max(c, vec3(1e-6))) + 12.47393) / 16.5, 0., 1.);
vec3 x2 = c * c, x4 = x2 * x2; c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
c = pow(max(c, vec3(0.)), vec3(1.34)); float l = dot(c, vec3(.2126, .7152, .0722)); c = l + (c - l) * 1.42;
return clamp(mat3(1.196879, -.0528969, -.0529716, -.0980209, 1.151903, -.0980435, -.0990297, -.0989612, 1.151074) * c, 0., 1.);
}
vec3 yerel(vec3 c, vec2 u){
float o = log2(max(lum(c), .0006)), L = o;
#if QL > 0
L = mix(mix(texture2D(tL, u).a, texture2D(tM, u).a, .45), o, .30);
#endif
return c * exp2(clamp((log2(uYt.y / uExp) - L) * uYt.x, -uYt.z, uYt.w));
}
vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c)); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
#if QL > 0
float duman(vec2 p, vec4 a, vec4 r){ vec2 d = a.zw - a.xy; float t = clamp(dot(p - a.xy, d) / max(dot(d, d), 1e-6), 0., 1.), w = mix(r.x, r.y, t); return r.z * smoothstep(w, w * .35, length(p - a.xy - d * t)) * (1. - t * t) * smoothstep(0., max(r.w - 1., .001), t); }
float hs(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bulan(vec2 p){ float z = texture2D(tD, p).r, d = uDof.z * uDof.w / (uDof.w - z * (uDof.w - uDof.z)); return clamp((abs(d - uDof.y) / d - .10) * 1.12, 0., 1.4); }
vec3 damla(vec2 p, float k, float say){ vec2 i = floor(p), f = p - i; float h = hs(i + k), z = uT * (.22 + .3 * h) + h * 17., n = floor(z), t = z - n; vec2 r = vec2(hs(i + n * 7.1 + k), hs(i.yx + n * 3.7 + k)); if (hs(i * 1.7 + n + k) > say) return vec3(0.); vec2 c = .26 + .48 * r; c.y -= t * t * .16; vec2 d = f - c; d.x *= 1. + .25 * h; float R0 = (.07 + .13 * r.x) * smoothstep(0., .04, t) * smoothstep(1., .7, t), l = length(d) / max(R0, .001); return l < 1. ? vec3(d / max(R0, .001) * l, smoothstep(1., .75, l)) : vec3(0.); }
#endif
void main(){
vec2 uv = vUv, asp = vec2(uSun.w, 1.), hp = uv * asp; vec3 c; float jt = ign(gl_FragCoord.xy + uRn * 61.), ek = 0.;
#if QL > 0 && KIP == 0
vec3 d = normalize(vR); float ust = dot(d, uUp);
float hz = uHr0.w > .5 ? duman(hp, uH0, uHr0) : 0., h2 = uHr1.w > .5 ? duman(hp, uH1, uHr1) : 0., sik = clamp(.09 / max(max(uHr0.y * step(.5, uHr0.w), uHr1.y * step(.5, uHr1.w)), .01), 1., 3.2);
if (uHz.x > 0. && hz + h2 > .0004) { float z = texture2D(tD, uv).r; z = uDof.z * uDof.w / (uDof.w - z * (uDof.w - uDof.z)); hz *= smoothstep(uHz.x - 1., uHz.x + 5., z); h2 *= smoothstep(uHz.y - 1., uHz.y + 5., z); } /* what stands in front of the hot gas keeps its shape */ hz += h2; float yz = 0.;
if (uYer > .001) yz = uYer * smoothstep(-.085, -.012, ust) * smoothstep(.022, -.002, ust);
if (yz > .0004) { sik = mix(1., sik, step(yz, hz)); hz += yz; }
if (hz > .0004) { vec2 n = texture2D(tN, hp * 1.9 * sik + vec2(uT * .23, -uT * 1.35)).rg + texture2D(tN, hp * 4.3 * sik - vec2(uT * .31, uT * 2.1)).gr - 1.; uv += n * hz / asp; }
if (uDam > .01) { vec3 a = damla(hp * 7., 0., uDam * .55) + damla(hp * 15. + 3.7, 5., uDam * .42); uv -= a.xy * a.z * .055 / asp; ek = a.z; }
float yol = 0.; if (uBl > 0.) {
vec3 m = -(uVel * (max(0., -ust) / uAgl) + cross(uOm, d)); vec2 v = (m.xy * -d.z + d.xy * m.z) / (d.z * d.z) * uPj * .5 * uBl; vec2 e = (vUv - uJet.xy) / uJet.zw; float k = smoothstep(.9, 2.1, length(e)); vec2 o = vUv - .5; k *= .35 + .65 * smoothstep(.04, .3, dot(o, o)); v *= k; float l = length(v * asp); v *= min(1., .05 / max(l, 1e-5)); yol = l;
if (l > .0016) { c = vec3(0.); float w = 0.; for (int i = 0; i < NB; i++) { vec2 p = clamp(uv + v * ((float(i) + jt) / float(NB) - .5), .001, .999); vec2 f = (p - uJet.xy) / uJet.zw; float g = .02 + smoothstep(.75, 1.25, length(f)); vec3 s = al(p); g /= 1. + lum(s) * .25; c += s * g; w += g; } c /= w; }
else c = al(uv);
} else c = al(uv);
#else
c = al(uv); float yol = 0.;
#endif
#if QL > 0
float net = 1.; if (uDof.x > 0. && yol < .004) { // focus: looks on a spiral, a sharp thing never bleeds into the soft ground behind it
float k0 = bulan(uv), R0 = k0 * uDof.x; if (R0 > uPx.y * .7) { net = 1. - smoothstep(uPx.y * .7, uPx.y * 1.6, R0); /* no sharpening where the lens is soft: it drew a dark ring into every lamp */ vec3 t = c; float w = 1., a = jt * 6.2832, jr = fract(jt * 7.13 + .37); /* the radius is shifted from point to point, else every lamp becomes a ring of beads */ for (int i = 0; i < ND; i++) { float r = sqrt((float(i) + jr) / float(ND)) * R0; a += 2.39996; vec2 p = uv + vec2(cos(a), sin(a)) * r / asp; float k = min(bulan(p), k0 * 1.1) * uDof.x; float g = smoothstep(r * .55, r * .95 + uPx.y * .5, k); vec3 s = al(p); g *= 1. + min(lum(s), 6.) * .35; t += s * g; w += g; } c = t / w; } }
#endif
#if QL < 2
c *= 1. + (jt - .5) * vec3(.014, .014, .028); // steps of the small colour format
#endif
#if QL > 1
if (yol < .004 && uKes * net > .002) { vec3 a = al(uv + vec2(uPx.x, 0.)), b = al(uv - vec2(uPx.x, 0.)), e = al(uv + vec2(0., uPx.y)), g = al(uv - vec2(0., uPx.y)); vec3 lo = min(c, min(min(a, b), min(e, g))), hi = max(c, max(max(a, b), max(e, g))); c = clamp(c + (c - (a + b + e + g) * .25) * uKes * net, lo * .92, hi * 1.06); }
#endif
#if QL > 1 && KIP == 0
if (uTem > 0.) c *= 1. - uTem * (1. - texture2D(tT, uv).x);
if (uYes > 0.) { float gf = max(c.g - max(c.r, c.b), 0.) * uYes; c += gf * vec3(.27, -.05, .11); }
#endif
#if QL > 0
vec3 bl = texture2D(tB, uv).rgb * uBn; bl /= 1. + lum(bl) * (.10 + .20 * uExp); c += bl * uBloom;
if (ek > 0.) c = mix(c, c * 1.12 + bl * .4, ek);
if (uShaft > .001) c += texture2D(tR, vUv).rgb * uShaft;
if (uDirt > .001) { float k = texture2D(tK, vUv).r; vec2 r = (vUv - uSun.xy) * asp; c += (bl * .55 + uSunC * vS * exp(-dot(r, r) * 2.6) * .5) * k * uDirt; }
if (vS * uFlare > .002) { // four faint pictures of the aperture on the line through the middle, a ring, a star at the sun
vec2 a = (vUv - .5) * asp, s = (uSun.xy - .5) * asp; vec3 f = vec3(0.); float r;
r = length(a + s * .42) / .040; f += vec3(.52, .44, .24) * smoothstep(1., .82, r) * (.35 + .65 * r * r);
r = length(a + s * .72) / .085; f += vec3(.20, .27, .46) * smoothstep(1., .86, r) * (.15 + .6 * r * r * r);
r = length(a + s * 1.25) / .055; f += vec3(.60, .26, .12) * smoothstep(1., .5, r) * .55;
r = length(a - s * .38) / .024; f += vec3(.50, .42, .22) * smoothstep(1., .7, r) * .5;
r = length(a + s * .95); f += vec3(smoothstep(.030, .0, abs(r - .300)), smoothstep(.030, .0, abs(r - .312)), smoothstep(.030, .0, abs(r - .324))) * .07 * smoothstep(.0, .3, length(s));
vec2 z = a - s; float l = length(z), g = atan(z.y, z.x); f += vec3(1., .86, .68) * pow(abs(cos(g * 3. + .4)), 60.) * exp(-l * 9.) * .5; f += vec3(.5, .7, 1.) * exp(-abs(z.y) * 210.) * exp(-abs(z.x) * 3.2) * .16;
c += f * uSunC * vS * uFlare; }
c *= (1. - .12 * vS) * vA;
#endif
c *= uPoz; float l;
#if QL > 0
if (uStil > .5 && uStil < 1.5) { // thermal: ground in quiet greys round the middle brightness, cold sky, everything warm is white
vec2 g = uPx * 1.1; vec3 b = al(uv + g) + al(uv - g) + al(uv + vec2(g.x, -g.y)) + al(uv - vec2(g.x, -g.y)); b = (b * .8 + al(uv) * .8) / 4.; float e = lum(b), up = dot(normalize(vR), uUp), zd = texture2D(tD, uv).r, z = max(step(.999998, zd), smoothstep(1500., 7000., uDof.z * uDof.w / (uDof.w - zd * (uDof.w - uDof.z))) * smoothstep(.004, .03, up)), n = texture2D(tN, gl_FragCoord.xy * uGs / 128. + uRn).a - .5, q = fract(sin(floor(gl_FragCoord.y / 2.) * 12.9898 + floor(uT * 30.)) * 43758.5) - .5;
float t = clamp(log2(max(e, 1e-4) / vO), -4., 4.), v = mix(.43 + t * .105, .10 + .04 * t + .08 * smoothstep(.5, 1.1, 1. - up), z), h = smoothstep(.55, 1.9, e); v = mix(v, .64 + .19 * smoothstep(1.6, 3.4, e) + .17 * smoothstep(3.6, 7., e), h); /* warm things keep their relief, only motors are plain white */ v += lum(bl) * .05; v += n * .055 + q * .012; vec2 o = (vUv - .5) * vec2(1.05, 1.); v *= 1. - .32 * smoothstep(.12, .6, dot(o, o)); v = clamp(v, 0., 1.); gl_FragColor = vec4(v * vec3(.965, 1., .985) + vec3(0., .006, .008), 1.); return; }
if (uStil > 1.5 && uStil < 2.5) { // image intensifier: every bit of light is made bright, lamps and flames bloom, the dark sparkles
float e = lum(c) + lum(bl) * 1.6, gn = min(.17 / vO, 90.), v = e * gn; v = v * (1. + v * .06) / (1. + v); v = pow(v, .84); float n = texture2D(tN, gl_FragCoord.xy / 96. + uRn).a + texture2D(tN, gl_FragCoord.yx / 151. - uRn).a - 1.; v += n * .16 * (1. - v) * (.35 + .65 * smoothstep(.02, .002, vO)); vec2 o = (vUv - .5) * vec2(uSun.w, 1.); v *= 1. - .55 * smoothstep(.30, .80, dot(o, o)); v = clamp(v, 0., 1.05); gl_FragColor = vec4(mix(vec3(.02, .075, .045), vec3(.70, 1.02, .74), v) * smoothstep(0., .5, v + .22), 1.); return; }
#endif
c = yerel(c, vUv);
if (uGec > .001) { l = lum(c); c = mix(c, l * vec3(.70, .96, 1.34), uGec * (1. - smoothstep(.03, .34, l * uExp)) * .62 * (1. - .8 * smoothstep(.62, .9, (c.r - c.b) / max(c.r, 1e-4)))); } // eyes in the dark: no red, everything a little blue; lamps keep their colour
c = egri(c); c = max(c - uKa * (1. - c), vec3(0.)); l = lum(c); // the darkest things are really dark
c *= mix(uLo, uHi, smoothstep(.12, .82, l)); c = mix(c, c * c * (3. - 2. * c), uGr.x); l = lum(c); c = mix(vec3(l), c, uGr.y * (1. - .34 * smoothstep(.66, .97, l)));
vec2 o = (vUv - .5) * vec2(1.12, 1.); float r2 = dot(o, o); c *= 1. - uGr.z * smoothstep(.10, .62, r2);
if (uStil > 2.5) { l = lum(c); c = mix(vec3(l) * vec3(.97, 1.01, .98), c, .30); c = mix(c, c * c * (3. - 2. * c), .45); c += (texture2D(tN, gl_FragCoord.xy * uGs / 128. + uRn).a - .5) * .05; }
if (uGr.w > .001) c += (texture2D(tN, gl_FragCoord.xy * uGs / 128. + uRn).a - .5) * uGr.w * (1. - .75 * l);
if (uBant > 0.) { float b = uBant * max(0., .5 - .5 * uSun.w / 2.25); c *= smoothstep(b - uPx.y, b + uPx.y, min(vUv.y, 1. - vUv.y)); }
c += (jt - .5) / 255.; gl_FragColor = vec4(c, 1.);
}`;
function sonPas(k) {
const n = q + '|' + k; let m = M.son[n]; if (m) return m; m = M.son[n] = new THREE.ShaderMaterial({ name: 'post-son' + n, uniforms: U, vertexShader: SV, fragmentShader: SF, defines: { QL: q, KIP: k, NB: q > 1 ? 9 : 5, ND: q > 1 ? 20 : 11 }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, fog: false }); return m;
}
function dokular() {
const n = 128, a = new Uint8Array(n * n * 4), rn = rng(41), G = per => { const g = []; for (let i = 0; i < per * per; i++) g.push(rn()); return (x, y) => { x *= per / n; y *= per / n; const i = floor(x), j = floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), k = (p, r) => g[(j + r) % per * per + (i + p) % per]; return lerp(lerp(k(0, 0), k(1, 0), u), lerp(k(0, 1), k(1, 1), u), v); }; };
const A = [G(8), G(16), G(32)], B = [G(8), G(16), G(32)], C_ = G(64), D = G(16); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; a[o] = 255 * (A[0](x, y) * .5 + A[1](x, y) * .3 + A[2](x, y) * .2); a[o + 1] = 255 * (B[0](x, y) * .5 + B[1](x, y) * .3 + B[2](x, y) * .2); a[o + 2] = 255 * (C_(x, y) * .7 + D(x, y) * .3); a[o + 3] = 255 * (rn() + rn()) / 2; }
tN = new THREE.DataTexture(a, n, n, THREE.RGBAFormat); tN.wrapS = tN.wrapT = THREE.RepeatWrapping; tN.magFilter = tN.minFilter = THREE.LinearFilter; tN.needsUpdate = true;
const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 256); g.globalCompositeOperation = 'lighter';
for (let i = 0; i < 150; i++) { const x = rn() * 512, y = rn() * 256, r = 2 + 26 * Math.pow(rn(), 3), v = .05 + .16 * rn(), p = g.createRadialGradient(x, y, 0, x, y, r), s = 'rgba(255,255,255,'; p.addColorStop(0, s + v * .6 + ')'); p.addColorStop(.72, s + v * .75 + ')'); p.addColorStop(.88, s + v + ')'); p.addColorStop(1, s + '0)'); g.fillStyle = p; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = rn() * 512, y = rn() * 256, w = rn() * 6.3, l = 20 + rn() * 70; g.strokeStyle = 'rgba(255,255,255,' + (.02 + rn() * .05) + ')'; g.lineWidth = .6 + rn() * 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(w) * l * .5 + rn() * 12, y + sin(w) * l * .5, x + cos(w) * l, y + sin(w) * l); g.stroke(); }
tK = new THREE.CanvasTexture(c); tK.generateMipmaps = false; tK.minFilter = THREE.LinearFilter; U.tN.value = tN; U.tK.value = tK;
}
const hedef = (w, h, o) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, stencilBuffer: false }, o));
function birak() { if (rtS) { rtS.depthBuffer = rtS.stencilBuffer = true; rtS.dispose(); rtS = null; } for (const r of rtB) r.dispose(); for (const r of rtR) r.dispose(); for (const r of rtT) r.dispose(); rtB = []; rtR = []; rtT = []; U.tT.value = null; }
/** the picture needs the depth afterwards */ let derin = false;
const tmp2 = new THREE.Vector2(), BIC = {}; // BIC: what was tried on this device, 'r11|2' → true or false
function sahne(w, h, s, k) {
const ad = (k ? 'r11|' : 'f16|') + s; if (BIC[ad] === false) return null; const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true, stencilBuffer: true /* three gives 24 bit of depth only together with a stencil */ }; let t, ok = false; if (BIC.derinlik !== false) { const d = o.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedInt248Type); d.format = THREE.DepthStencilFormat; d.minFilter = d.magFilter = THREE.NearestFilter; }
try {
if (s > 1) { t = new THREE.WebGLMultisampleRenderTarget(w, h, o); t.samples = s; } else t = hedef(w, h, o); while (gl.getError() && !gl.isContextLost());
if (k) { const a = gl.texImage2D, b = gl.renderbufferStorageMultisample; gl.texImage2D = function (...p) { if (p[2] === 34842) { p[2] = 35898; p[6] = 6407; } return a.apply(gl, p); }; gl.renderbufferStorageMultisample = function (T, n, f, x, y) { return b.call(gl, T, n, f === 34842 ? 35898 : f, x, y); }; try { R.setRenderTarget(t); } finally { delete gl.texImage2D; delete gl.renderbufferStorageMultisample; } } else R.setRenderTarget(t);
ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; if (!ok && o.depthTexture && !gl.isContextLost()) { /* no depth that can be read: focus stays off */ BIC.derinlik = false; R.setRenderTarget(null); t.dispose(); return sahne(w, h, s, k); } if (ok && BIC[ad] === undefined) { // one known colour goes through the target and comes back: a device that says yes and draws black is found here, on the loading screen
pas(M.dene, t); const f = R.properties.get(t).__webglFramebuffer, px = new Float32Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.readPixels(w >> 1, h >> 1, 1, 1, gl.RGBA, gl.FLOAT, px); const er = gl.getError(); R.setRenderTarget(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); ok = er === gl.INVALID_ENUM || er === gl.INVALID_OPERATION && !px[0] ? !k : !er && abs(px[0] - .5) < .05 && abs(px[2] - 2) < .15; }
} catch (e) { ok = false; } R.setRenderTarget(null); if (gl.isContextLost()) { if (t) t.dispose(); return null; } BIC[ad] = ok; if (!ok) { if (t) t.dispose(); return null; } api.samples = s; api.bicim = k ? 'r11' : 'f16'; if (s > 1) t.depthBuffer = t.stencilBuffer = false; /* set up already: from now on only the colour is copied out of the multisampled buffer, not the depth */ return t;
}
function kur() {
R.getDrawingBufferSize(tmp2); const w = max(2, tmp2.x | 0), h = max(2, tmp2.y | 0); if (!kirli && rtS && w === W0 && h === H0) return true; birak(); W0 = w; H0 = h; kirli = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
const az = q < 2 && !!gl.getExtension('EXT_color_buffer_float'), n = q < 2 ? min(2, sm) : sm; rtS = az && sahne(w, h, n, true) || sahne(w, h, n, false) || sm > n && sahne(w, h, sm, false) || sahne(w, h, 0, false); if (!rtS) return false;
U.tS.value = rtS.texture; U.tD.value = rtS.depthTexture; if (!sina(w, h)) { const kk = api.bicim === 'r11'; birak(); if (!kk) return false; for (const s of [0, 1, 2, 3, 4]) BIC['r11|' + s] = false; kirli = true; return kur(); } if (!rtG.length) { const n = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; rtG = [hedef(1, 1, n), hedef(1, 1, n)]; } S.goz = 0; U.uPx.value.set(1 / w, 1 / h); let a = (w + 3) >> 2, b = (h + 3) >> 2; if (q > 0) { ek = V.ultra ? max(0, Math.round(Math.log2(h / 1080))) : 0; for (let i = 0; i < (q > 1 ? 6 + ek : 4) && min(a, b) >= 3; i++) { rtB.push(hedef(a, b)); a = (a + 1) >> 1; b = (b + 1) >> 1; } const e = rtB[min(1 + ek, rtB.length - 1)]; rtR.push(hedef(e.width, e.height)); if (q > 1) rtR.push(hedef(e.width, e.height)); U.tB.value = rtB[ALT()].texture; U.tR.value = rtR[rtR.length - 1].texture; U.tM.value = rtB[rtB.length - 1].texture; U.tL.value = rtB[min(3 + ek, rtB.length - 1)].texture; } return true;
}
function sina(w, h) {
const ad = 'yol|' + api.bicim; if (BIC[ad] !== undefined) return BIC[ad]; let ok = true;
try {
const n = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, a = hedef(8, 8), b = hedef(4, 4, Object.assign({ type: THREE.UnsignedByteType }, n)), px = new Uint8Array(4);
while (gl.getError() && !gl.isContextLost());
pas(M.dene, rtS); M.dar.uniforms.tB.value = rtS.texture; M.dar.uniforms.uP.value.set(1 / w, 1 / h); pas(M.dar, a); M.dar.uniforms.tB.value = a.texture; M.dar.uniforms.uP.value.set(1 / 8, 1 / 8); pas(M.dar, b);
R.setRenderTarget(b); gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const er = gl.getError(); if (!er && !gl.isContextLost()) ok = px[0] > 90 && px[0] < 170 && px[2] > 200;
a.dispose(); b.dispose();
} catch (e) { /* no answer is no proof */ }
R.setRenderTarget(null); if (gl.isContextLost()) return true; if (!ok) console.warn('POST: ' + ad + ' gives a wrong picture'); return BIC[ad] = ok;
}
/** the finest step of the glow that is put together again */ const ALT = () => q > 1 ? 0 : 1;
function isit() { for (const m of q > 0 ? [M.dar0, M.dar, M.gen, M.isin, M.goz, sonPas(0)] : [sonPas(0)]) { tri.material = m; R.compile(scn, cam); } tri.material = M.dar; }
function pas(m, rt) { tri.material = m; R.setRenderTarget(rt); R.render(scn, cam); }
const S = { t: 0, ox: 0, oy: 0, oz: 0, q: new Q4(), has: false, v: new V3(), w: new V3(), dam: 0, goz: 0, film: 0, bant: 0, dof: 0, od: 50, h: 0, sh: 0, gz: 0, cins: '', nT: 0, son: 0 }, qa = new Q4(), va = new V3(), vb = new V3(), GR = { con: .3, sat: 1.06, exp: 1, lo: [1, 1, 1], hi: [1, 1, 1], gr: 0, vig: .16 };
const mixA = (o, a, b, k) => { for (let i = 0; i < 3; i++) o[i] = a[i] + (b[i] - a[i]) * k; };
const GRD = { gun: [.60, 1.06, 1.02, [.95, 1.01, 1.03], [1.02, 1.005, .97]], altin: [.58, 1.06, .97, [.88, 1.0, 1.10], [1.045, 1.0, .93]], gece: [.62, .96, 1.04, [.88, 1.0, 1.07], [1.04, 1.0, .95]], kapali: [.78, 1.06, 1.05, [.86, .98, 1.09], [.985, 1.005, 1.01]], kum: [.50, .92, .97, [1.0, .985, .955], [1.025, 1.0, .935]], sis: [.62, 1.0, 1.42, [.95, 1.0, 1.04], [1.0, 1.0, 1.0]], kar: [.80, 1.04, 1.30, [.91, 1.0, 1.10], [1.01, 1.0, 1.0]], hangar: [.34, 1.06, 1.0, [.92, 1.02, 1.04], [1.05, 1.0, .92]] };
const LO = [1, 1, 1], HI = [1, 1, 1], GK = [0, 0, 0]; function kat(a, k) { if (k <= 0) return; for (let i = 0; i < 3; i++) GK[i] += (a[i] - GK[i]) * k; mixA(LO, LO, a[3], k); mixA(HI, HI, a[4], k); }
function derece(hangar, dt) {
let vig = .17, sis = 0, blm = 1; const a = GRD.gun; GK[0] = a[0]; GK[1] = a[1]; GK[2] = a[2]; mixA(LO, a[3], a[3], 0); mixA(HI, a[4], a[4], 0); let gren = 0, kn = 1.25, kn2 = .7; const e = typeof WORLD !== 'undefined' && WORLD.env;
if (hangar) { kat(GRD.hangar, 1); kn = 1.1; } else if (e) { const el = e.el === undefined ? 40 : e.el, nig = e.night || 0, ov = WORLD.U && WORLD.U.uOvc ? WORLD.U.uOvc.value : 0; kat(GRD.altin, sstep(22, 6, el) * sstep(-9, -2, el) * (1 - ov * .8)); kat(GRD.kapali, clamp(ov, 0, 1) * (1 - nig)); kat(GRD.kum, clamp(e.sand || 0, 0, 1) * (1 - nig)); kat(GRD.kar, clamp(e.snow || 0, 0, 1) * (1 - nig)); kat(GRD.sis, clamp((WORLD.U && WORLD.U.uFg ? WORLD.U.uFg.value : 0) - (e.sand || 0), 0, 1) * (1 - nig)); kat(GRD.gece, nig); gren = .024 + .030 * nig + .012 * ov; kn = lerp(1.25, .42, nig); kn2 = lerp(.7, .32, nig); }
const g = typeof WORLD !== 'undefined' && !hangar && WORLD.grade, k = AY.renk, u = U; let ex = R.toneMappingExposure * lerp(1, GK[2], k), con = GK[0] * k, sat = 1 + (GK[1] - 1) * k; if (g) { if (g.exp) ex *= g.exp; if (g.contrast) con *= g.contrast; if (g.sat) sat *= g.sat; if (g.tint) for (let i = 0; i < 3; i++) HI[i] *= g.tint[i]; if (g.golge) for (let i = 0; i < 3; i++) LO[i] *= g.golge[i]; vig = .13 + .16 * (g.vig === undefined ? .2 : g.vig); sis = g.haze || 0; blm = .82 + .6 * (g.bloom === undefined ? .3 : g.bloom); }
u.uExp.value = ex; u.uLo.value.set(1 + (LO[0] - 1) * k, 1 + (LO[1] - 1) * k, 1 + (LO[2] - 1) * k); u.uHi.value.set(1 + (HI[0] - 1) * k, 1 + (HI[1] - 1) * k, 1 + (HI[2] - 1) * k); u.uGr.value.set(con * .92 * (1 - .25 * sis), sat, hangar ? .20 : vig, gren * AY.gren * S.film); { const G = !hangar && WORLD.glare, gl_ = G && !G.moon ? max(G.on, .6 * (1 - (e && WORLD.U && WORLD.U.uOvc ? WORLD.U.uOvc.value : 0))) * sstep(0, .5, G.w) * sstep(24, 5, G.el) : 0; S.gz += (gl_ - S.gz) * (S.has ? 1 - exp(-dt * 2.6) : 1); u.uExp.value = ex *= 1 - .20 * S.gz; } /* the low sun in the picture: the hand moves the aperture, sky and clouds keep their colours */ u.uEye.value.set(hangar ? 9 : lerp(.29 * (1 + 1.5 * clamp(e ? (e.snow || 0) + (WORLD.U && WORLD.U.uFg ? WORLD.U.uFg.value : 0) : 0, 0, 1)), .10, e && e.night || 0), hangar ? 0 : .72, hangar ? 0 : e && e.el !== undefined ? lerp(.16, .34, sstep(20, 4, e.el) * (1 - (e.night || 0))) : .16); kn += 1.1 * S.gz; M.dar0.uniforms.uKn.value.set(kn / max(.4, ex), kn2 / max(.4, ex), 0); u.uBloom.value = AY.bloom * (hangar ? .5 : lerp(.62, .85, e && e.night || 0) * blm * (1 - .5 * S.gz));
}
function yerelAyar(hangar) {
const e = !hangar && WORLD.env, el = e ? e.el === undefined ? 40 : e.el : 40, n = e && e.night || 0, al = sstep(24, 5, el), t = U.uYt.value;
t.set(hangar ? .12 : lerp(lerp(.13, .25, al), .24, n), lerp(lerp(.20, .17, al), .070, n), lerp(lerp(.35, .8, al), 1.2, n), lerp(lerp(1., 1.4, al), .75, n));
U.uGec.value = n;
U.uKa.value = hangar ? 0 : lerp(lerp(.030, .042, al), .052, n);
}
const PR = { x: 0, y: 0, d: 0 }; function yerle(x, y, z) { const c = V.cam; va.set(x - V.org.x - c.position.x, y - V.org.y - c.position.y, z - V.org.z - c.position.z).applyQuaternion(qa); const d = -va.z; PR.d = d; if (d < .4) return false; const e = c.projectionMatrix.elements; PR.x = .5 + .5 * (e[0] * va.x + e[8] * va.z) / d; PR.y = .5 + .5 * (e[5] * va.y + e[9] * va.z) / d; return true; }
const SES = { ox: 0, oy: 0, oz: 0 };
function pusla(e, H, K, as) {
K.value.w = 0; const J = e.J, F = J ? null : ONL[e.type] || TAR[e.type]; if (!J && !F) return; const L = J ? J.len : F.boy * 2.6, gaz = J ? .5 * (e.thrN || 0) + .6 * (e.ab || 0) : 1.15 * (e.yanma || 0), p = e.q, bx = 2 * (p[0] * p[2] + p[3] * p[1]), by = 2 * (p[1] * p[2] - p[3] * p[0]), bz = 1 - 2 * (p[0] * p[0] + p[1] * p[1]), nx = e.x - V.org.x, ny = e.y - V.org.y, nz = e.z - V.org.z, dd = hypot(nx, ny, nz) || 1, arka = -(nx * bx + ny * by + nz * bz) / dd, ka = sstep(.45, .9, arka), gor = J ? lerp(.45, 1, ka) * sstep(-.45, .05, arka) : .8; // arka 1: seen from behind
if (gor < .02) return; const a = J ? L * lerp(.60, .47, ka) : F.boy * .55; if (!yerle(e.x + bx * a, e.y + by * a, e.z + bz * a)) return; const d0 = PR.d; if (d0 > 1100) return; H.value.x = PR.x * as; H.value.y = PR.y; let u = L * (.9 + .8 * gaz) * (J ? 1 : 1.8); for (let i = 0; i < 7; i++) { if (yerle(e.x + bx * (a + u), e.y + by * (a + u), e.z + bz * (a + u)) && PR.d > d0 * .42) break; u *= .7; if (i === 6) return; }
H.value.z = PR.x * as; H.value.w = PR.y; const f = V.cam.projectionMatrix.elements[5] * .5, r = L * .062; K.value.set(r * lerp(1, 1.5, ka) * f / d0, r * (J ? 2.6 : 4.2) * f / PR.d, min(.02, (.003 + .014 * gaz) * (J ? .62 : 1) * min(1, L * 1.6 / d0) * AY.pus * gor), 1 + .3 * (1 - ka));
}
function durum(dt, hangar) {
const c = V.cam, u = U, as = W0 / H0, tam = hf ? 0 : 1; S.t = (S.t + dt) % 600; u.uT.value = S.t; u.uRn.value.set((S.nT = (S.nT + .61803) % 1), (S.nT * 7.37) % 1); u.uSun.value.w = as; u.uSun.value.z = 0; u.uBl.value = 0; u.uHr0.value.w = u.uHr1.value.w = 0; u.uYer.value = 0; u.uDam.value = 0; u.uShaft.value = u.uFlare.value = 0; { const ss = V.ultra ? max(1, V.px / min(devicePixelRatio || 1, 2)) : 1; u.uGs.value = 1 / ss; /* grain of the film and the sharpening belong to the points of the screen, not to the finer ones behind them */ u.uKes.value = AY.keskin * (V.olcek < .97 ? .5 : .32 + .36 * (ss - 1)); }
const yv = 1 - exp(-dt * 5); S.film += (KR.film - S.film) * yv; S.bant += (KR.bant - S.bant) * (S.has ? 1 - exp(-dt * 4) : 1); if (S.bant < .003) S.bant = 0; u.uBant.value = S.bant; u.uStil.value = q > 0 ? KR.stil : KR.stil === 3 ? 3 : 0; u.uPoz.value = KR.poz || 1; derece(hangar, dt); yerelAyar(hangar);
{ const od = clamp(KR.od || 50, .5, 60000); S.od = S.has ? S.od * Math.pow(od / S.od, 1 - exp(-dt * 6)) : od; S.dof += (KR.dof * tam - S.dof) * (S.has ? yv : 1); if (!derin) S.dof = 0; const ne = c.near, fa = c.far; /* a lens that looks hundreds of metres far has no depth of field: with it a town would look like a toy */ const uz = 1 - sstep(140, 520, S.od); u.uDof.value.set(S.dof * uz > .02 ? S.dof * uz * .0115 : 0, S.od, ne, fa); }
u.uIP.value.copy(c.projectionMatrixInverse); u.uPj.value.set(c.projectionMatrix.elements[0], c.projectionMatrix.elements[5]); qa.copy(c.quaternion).conjugate(); u.uUp.value.set(0, 1, 0).applyQuaternion(qa); if (hangar) { u.uDirt.value = 0; S.has = true; S.cins = 'vitrin'; return; }
const v = V.ust || V.view, film = S.film;
const rx = V.org.x - S.ox, ry = V.org.y - S.oy, rz = V.org.z - S.oz; S.ox = V.org.x; S.oy = V.org.y; S.oz = V.org.z; let ok = S.has && dt > .002 && S.cins === v; S.cins = v; S.has = true; if (ok) { vb.set(rx, ry, rz).multiplyScalar(1 / dt); const s = vb.length(); if (s > 4200) ok = false; else vb.applyQuaternion(qa); const Z = S.q, a = c.quaternion, w = Z.x * a.x + Z.y * a.y + Z.z * a.z + Z.w * a.w, sg = w < 0 ? -2 : 2; /* conj(old) * new */ va.set(-Z.x * a.w + Z.w * a.x - Z.y * a.z + Z.z * a.y, -Z.y * a.w + Z.w * a.y - Z.z * a.x + Z.x * a.z, -Z.z * a.w + Z.w * a.z - Z.x * a.y + Z.y * a.x).multiplyScalar(sg / dt); if (va.length() > 7) ok = false; }
S.q.copy(c.quaternion); if (ok) { S.v.lerp(vb, .5); S.w.lerp(va, .55); } else if (dt > .002) { S.v.set(0, 0, 0); S.w.set(0, 0, 0); } u.uVel.value.copy(S.v); u.uOm.value.copy(S.w);
const agl = max(4, V.org.y - max(0, GEO.h(V.org.x, V.org.z))); u.uAgl.value = agl; if (ok && q > 0 && tam && KR.blur > .01) u.uBl.value = AY.bulan * .015 * KR.blur;
for (const k of ['film', 'bant', 'dof', 'od', 'dam', 'gz']) if (!Number.isFinite(S[k])) S[k] = k === 'od' ? 50 : 0;
for (const o of [S.v, S.w]) if (!Number.isFinite(o.x + o.y + o.z)) o.set(0, 0, 0);
if (!(u.uExp.value > .02 && u.uExp.value < 50)) u.uExp.value = clamp(u.uExp.value || 1, .02, 50);
const st = WORLD.U && WORLD.U.uSunT, sd = st ? st.value : WORLD.sun, G = WORLD.glare, ic = WORLD.inCloud || 0, tk = v === 'komuta' ? .55 : v === 'elle' ? .3 : 1; va.copy(sd).applyQuaternion(qa); const kap = G ? 1 - G.on : WORLD.U && WORLD.U.uOvc ? WORLD.U.uOvc.value : 0;
if (va.z < -.08 && sd.y > -.03 && kap < .95 && !(G && G.moon)) { const e = c.projectionMatrix.elements, x = .5 + .5 * (e[0] * va.x + e[8] * va.z) / -va.z, y = .5 + .5 * (e[5] * va.y + e[9] * va.z) / -va.z, o = max(0, abs(x - .5) - .5, abs(y - .5) - .5), k = sstep(.35, 0, o) * (1 - kap); u.uSun.value.set(x, y, k * sstep(.10, .0, o) * AY.mercek, as); u.uShaft.value = tam * AY.huzme * k * lerp(.42, .30, S.gz) * (1 - ic * .7) * tk; u.uFlare.value = tam * AY.mercek * (.10 + .24 * film) * tk; if (V.sunCol) u.uSunC.value.copy(V.sunCol); else if (G) u.uSunC.value.setRGB(G.r, G.g, G.b); }
u.uDirt.value = AY.mercek * (.08 + .28 * film) * tk * (u.uSun.value.z > 0 ? 1 : .35); if (KR.stil) { u.uShaft.value = u.uFlare.value = u.uDirt.value = 0; }
{ const o = V.odak; if (o && KR.blur > .01 && yerle(o.x, o.y, o.z)) { const f = c.projectionMatrix.elements[5] * .5 / PR.d, r = min(.32, o.r * .5 * f); u.uJet.value.set(PR.x, PR.y, max(.03, r * 1.2 / as), max(.03, r)); } else u.uJet.value.set(.5, .5, .02, .02); }
if (q > 0 && tam) {
if (AY.pus) { let a = null, b = null, ad = 1100, bd = 1100; const L = W.list; for (let i = 0; i < L.length; i++) { const e = L[i]; if (!e.alive || !(e.k === 'fuze' && e.yanma > .08 || e.J && (e.thrN > .2 || e.ab > 0))) continue; const d = hypot(e.x - V.org.x, e.y - V.org.y, e.z - V.org.z); if (d < ad) { b = a; bd = ad; a = e; ad = d; } else if (d < bd) { b = e; bd = d; } } if (a) pusla(a, u.uH0, u.uHr0, as); if (b) pusla(b, u.uH1, u.uHr1, as); u.uHz.value.set(a && derin ? ad : 0, b && derin ? bd : 0); }
const e = WORLD.env; if (agl < 160 && e && !(e.rain > .1) && !(e.snow > .1) && !(e.night > .5)) u.uYer.value = .0010 * AY.pus * sstep(160, 20, agl) * sstep(8, 32, e.el);
const yag = e && V.org.y < (e.base || 1500) + 600 ? e.rain || 0 : 0, ac = film > .3 || v === 'batarya' || v === 'yer' ? 1 : 0; { const hv = typeof WORLD !== 'undefined' && WORLD.env ? WORLD.env.wx : ''; if (S.hv !== hv) { S.hv = hv; S.dam = 0; } /* another day, a dry lens */ }
S.dam += (ac * (yag * .7 + ic * .25) - S.dam) * (1 - exp(-dt * .8)); u.uDam.value = S.dam > .03 ? min(1, S.dam) * AY.mercek : 0;
}
}
function temas() {
if (!rtT.length) { const w = max(2, W0 >> 1), h = max(2, H0 >> 1); rtT = [hedef(w, h), hedef(w, h)]; } const u = M.temas.uniforms, c = V.cam, e = c.projectionMatrix.elements, w = rtT[0].width, h = rtT[0].height, f = typeof WORLD !== 'undefined' && WORLD.env && WORLD.env.fog || 0;
u.uDf.value.set(c.near, c.far); u.uOf.value.set(e[8], e[9]); u.uP.value.set(1 / w, 1 / h); u.uTe.value.z = clamp(.35 / max(f, 1e-6), 60, 1500); pas(M.temas, rtT[0]); M.duz.uniforms.tB.value = rtT[0].texture; M.duz.uniforms.uP.value.set(1 / w, 1 / h); pas(M.duz, rtT[1]); U.tT.value = rtT[1].texture; U.uTem.value = .62 * AY.temas * (1 - .35 * (WORLD.env && WORLD.env.night || 0));
}
function render(draw, kip) {
R.info.autoReset = false; R.info.reset(); if (!api.on) { R.setRenderTarget(null); draw(); return; } if (gl.isContextLost()) return; if (!kur()) { if (gl.isContextLost()) { kirli = true; return; } /* the context went while the targets were made: not the device's fault */ kapat('hedef'); draw(); return; }
const hangar = kip === 'vitrin' || kip === 'hangar', cok = api.samples > 1; tem = !!rtS.depthTexture && q > 1 && !!V.ultra && !V.ulk && !hf && !hangar && !KR.stil && AY.temas > 0; derin = !!rtS.depthTexture && q > 0 && (KR.dof > .02 || KR.stil === 1 || tem); if (cok) rtS.depthBuffer = rtS.stencilBuffer = derin; R.setRenderTarget(rtS); draw(); if (cok) rtS.depthBuffer = rtS.stencilBuffer = false; if (api.samples > 1) gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER, INV); else if (!derin) { R.setRenderTarget(rtS); gl.invalidateFramebuffer(gl.FRAMEBUFFER, INV1); } // the picture is copied out already: the big buffers need not go back to memory
const now = performance.now() / 1000, dt = V.sabit || clamp(now - S.son, .001, .1); S.son = now; const dtA = api.dt !== undefined ? api.dt : dt; durum(dtA, hangar); U.uTem.value = 0; U.uYes.value = V.ultra && q > 1 && !KR.stil && !hangar ? 1 : 0; if (tem) temas();
if (q > 0) {
const n = rtB.length, alt = ALT(); pas(M.dar0, rtB[0]); const d = M.dar.uniforms, g = M.gen.uniforms; for (let i = 1; i < n; i++) { const a = rtB[i - 1]; d.tB.value = a.texture; d.uP.value.set(1 / a.width, 1 / a.height); pas(M.dar, rtB[i]); }
{ const m = M.goz.uniforms, h = S.goz ? dtA : 99; m.tP.value = rtG[gi].texture; m.uK.value.set(S.goz ? 1 - exp(-h * 7) : 1, S.goz ? 1 - exp(-h * 1.5) : 1); gi ^= 1; pas(M.goz, rtG[gi]); U.tA.value = rtG[gi].texture; S.goz = 1; }
if (U.uShaft.value > .001) { const s = M.isin.uniforms; if (q > 1) { s.tB.value = rtB[min(1 + ek, n - 1)].texture; s.uI.value.set(.86 / 8, 1, .90); pas(M.isin, rtR[0]); s.tB.value = rtR[0].texture; s.uI.value.set(.86 / 64, 0, .97); pas(M.isin, rtR[1]); } else { s.tB.value = rtB[min(2, n - 1)].texture; s.uI.value.set(.84 / 16, 2, .945); pas(M.isin, rtR[0]); } }
let t = 1; for (let i = n - 1; i > alt; i--) { const a = rtB[i], k = q > 1 ? i === 1 ? .8 : .92 : i === 3 ? 1.5 : 1, y = q > 1 ? 1 : i === 3 ? 1.6 : 1.15; g.tB.value = a.texture; g.uP.value.set(y / a.width, y / a.height); g.uK.value = k; pas(M.gen, rtB[i - 1]); t = 1 + t * k; } U.uBn.value = 1 / t * (q > 1 ? 2.1 : 1.9);
}
pas(sonPas(hangar ? 1 : 0), null); tri.material = M.dar;
}
const BOS = () => { }, INV = [36064, 33306], INV1 = [33306]; // colour 0, depth with stencil
function ac() { api.on = true; api.neden = ''; R.toneMapping = THREE.NoToneMapping; R.outputEncoding = THREE.LinearEncoding; kirli = true; }
function kapat(why) { api.on = false; api.neden = why || ''; birak(); R.setRenderTarget(null); R.toneMapping = THREE.ACESFilmicToneMapping; R.outputEncoding = THREE.sRGBEncoding; }
function mumkun() { try { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('webgl2', { failIfMajorPerformanceCaveat: false }); if (!g) { api.yasak = true; return false; } const a = g.getExtension('EXT_color_buffer_float'), b = g.getExtension('EXT_color_buffer_half_float'); const x = g.getExtension('WEBGL_lose_context'), ok = !!(a || b) && !/[?&]post=0/.test(location.search); if (x) x.loseContext(); api.yasak = !ok; return ok; } catch (e) { api.yasak = true; return false; } }
Object.assign(api, {
mumkun, render, AY, U, kapat,
init(v) {
V = v; R = V.renderer; gl = R.getContext(); q = V.q; if (!R.capabilities.isWebGL2 || api.yasak) { kapat('webgl'); return false; } gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
try { const p = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES); sm = 0; for (const n of p || []) if (n <= 4) sm = max(sm, n); } catch (e) { sm = 0; }
if (!scn) { scn = new THREE.Scene(); scn.autoUpdate = false; cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); malzeme(); tri = new THREE.Mesh(g, M.dar); tri.frustumCulled = false; scn.add(tri); dokular(); }
ac(); if (!kur()) { kapat('hedef'); return false; } isit(); R.domElement.addEventListener('webglcontextrestored', () => { for (const k of ['EXT_color_buffer_float', 'EXT_color_buffer_half_float', 'OES_texture_float_linear']) gl.getExtension(k); rtS = null; rtB = []; rtR = []; rtG = []; rtT = []; /* they died with the old context */ kirli = true; S.has = false; if (!api.on && /hedef|hata|kara|onar/.test(api.neden)) { for (const k in BIC) if (BIC[k] === false) delete BIC[k]; ac(); } /* switched off by the fault itself: a fresh context gets a fresh chance */ }); return true;
},
/** 0..2 */ quality(n) { n = clamp(n | 0, 0, 2); if (n === q && !kirli) return; q = n; kirli = true; }, /** Ultra on or off, k = its light form */ ultra(b, k) { kirli = true; },
/** 1 = the light way: glow, curve and grading stay; blur, haze, drops, shafts and flare are left out. No new shader, no pause */ hafif(n) { hf = n ? 1 : 0; }, /** switches of AY, dt (real seconds of this picture) */ set(o) { for (const k in o) if (k in AY) AY[k] = +o[k]; else if (k in KR) KR[k] = Number.isFinite(+o[k]) ? +o[k] : 0; if (o.dt !== undefined) api.dt = o.dt >= 0 && o.dt < 10 ? o.dt : .016; if (o.yasak !== undefined) api.yasak = !!o.yasak; },
/** too slow: the plain way from now on. Only on a loading screen, every shader is made again */ yavas() { if (!api.on) return false; kapat('yavas'); return true; }, ac() { if (V && !api.on && R.capabilities.isWebGL2 && api.neden !== 'hedef') ac(); },
/** runs f with the direct settings: pictures that are read back from their own targets */ ldr(f) { if (!api.on) return f(); const a = R.toneMapping, b = R.outputEncoding, c = R.getRenderTarget(); R.toneMapping = THREE.ACESFilmicToneMapping; R.outputEncoding = THREE.sRGBEncoding; try { return f(); } finally { R.toneMapping = a; R.outputEncoding = b; R.setRenderTarget(c); } },
/** in linear light: noise against bands is added at the end, not by the materials (dark ground would crawl); screens that skipped the curve get back what it takes */ yama(sc) {
if (!api.on) return; sc.traverse(o => { const L = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of L) { if (m.isShaderMaterial && !m.userData.pst && m.fragmentShader.includes('gl_FragColor.rgb += (hash2(')) { m.userData.pst = 1; m.fragmentShader = m.fragmentShader.replace(/(#ifdef TONE_MAPPING\s*)?gl_FragColor\.rgb \+= \(hash2\([^;]*;(\s*#endif)?/g, '\n#ifdef TONE_MAPPING\n gl_FragColor.rgb += (hash2(gl_FragCoord.xy + uDi) - .5) / 255.;\n#endif\n'); m.needsUpdate = true; } else if (m.isMeshBasicMaterial && m.toneMapped === false && !m.userData.pst) { m.userData.pst = 1; m.color.multiplyScalar(1.3); } } });
},
/** runs f with the target of the scene, cut to a corner of 16 x 16 points */ kose(f) { if (!api.on || !kur()) { R.setRenderTarget(null); R.setScissor(0, 0, 16, 16); R.setScissorTest(true); try { f(); } finally { R.setScissorTest(false); } return; } const t = rtS; t.scissor.set(0, 0, 16, 16); t.scissorTest = true; try { R.setRenderTarget(t); f(); } finally { t.scissorTest = false; t.scissor.set(0, 0, W0, H0); R.setRenderTarget(null); } },
/** true: more is drawn into the same target after this, so its samples are not yet put together (cockpit over the world) */ ara(b) { if (b && api.on && api.samples > 1) gl.blitFramebuffer = BOS; else delete gl.blitFramebuffer; },
/** tests only: light that the last picture measured (after exposure) */ olc() { if (!rtB.length) return null; const r = rtB[rtB.length - 1], a = new Float32Array(r.width * r.height * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, R.properties.get(r).__webglFramebuffer); gl.readPixels(0, 0, r.width, r.height, gl.RGBA, gl.FLOAT, a); gl.bindFramebuffer(gl.FRAMEBUFFER, null); R.setRenderTarget(null); let m = 0; for (let i = 3; i < a.length; i += 4) m += a[i]; const l = Math.pow(2, m / a.length * 4) * U.uExp.value; return { l: +l.toFixed(4), k: +clamp(Math.pow(U.uEye.value.x / l, l > U.uEye.value.x ? U.uEye.value.y : U.uEye.value.z), .55, 1.25).toFixed(3), exp: +U.uExp.value.toFixed(3) }; },
/** no movement blur over a cut, and the eye is adapted at once */ kes() { S.has = false; S.goz = 0; }, KR, derinlik: () => !!(rtS && rtS.depthTexture), /** for tests: strength, distance, near and far of the focus, picture of the depth */ odak: () => [S.dof, S.od, U.uDof.value.toArray(), U.tD.value],
/** marks the materials of one picture as warm (stencil state only) */ isi(g, c) { g.traverse(o => { const L = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []; for (const m of L) { if (m.transparent && m.depthWrite === false || m.userData.isi) continue; m.userData.isi = c; m.stencilWrite = true; m.stencilRef = c; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; } }); },
/** paints the warmth over the marked points; called while the scene target is still bound */ isiBoya() { if (!api.on || !rtS) return; const e = 1 / max(.05, U.uExp.value), G = [0, .22, 1.6, 4.6], n = (WORLD.env && WORLD.env.night) || 0; if (api.samples > 1) rtS.depthBuffer = rtS.stencilBuffer = false; for (let i = 1; i < 4; i++) { const m = M.isi[i - 1]; m.uniforms.uI.value.set(G[i] * e, lerp(1.6, 14, n)); pas(m, rtS); } }, stats: () => ({ on: api.on, neden: api.neden, q, w: W0, h: H0, samples: api.samples, gecis: api.on ? 1 + (q ? rtB.length * 2 - 1 - ALT() + (U.uShaft.value > .001 ? rtR.length : 0) : 0) : 0, bicim: api.bicim, hafif: hf, denendi: Object.assign({}, BIC), mp: +((rtS ? W0 * H0 : 0) / 1e6).toFixed(3), mb: rtS ? +((W0 * H0 * ((api.samples || 1) * ((api.bicim === 'r11' ? 4 : 8) + 4) + (api.samples > 1 ? api.bicim === 'r11' ? 4 : 8 : 0)) + rtB.concat(rtR).reduce((a, r) => a + r.width * r.height * 8, 0)) / 1048576).toFixed(1) : 0 })
});
Object.defineProperty(api, 'hf', { get: () => hf }); /* not in the list above: assign would only copy its first value, and the automatic never went on */
return api;
})();