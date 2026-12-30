const Y=`window.yama=(ad,f)=>{const m=H.mesh.material;m.__o=m.__o||m.onBeforeCompile;m.onBeforeCompile=s=>{m.__o(s);s.fragmentShader=f(s.fragmentShader)};m.customProgramCacheKey=()=>'x'+ad;m.needsUpdate=true;};window.dg=(s,a,b)=>{if(!s.includes(a))console.error('YOK '+a.slice(0,50));return s.replace(a,b)};`;
const a=o=>`Object.assign(ISIK.AY,${JSON.stringify(o)});ISIK.mod(ISIK.simdi);for(let i=0;i<4;i++)SAHNE.ciz(.01);`;
const son=(ad,x)=>`yama('${ad}',s=>dg(s,'#include <tonemapping_fragment>','gl_FragColor.rgb=${x};'));`;
const L=a({ana:1.9,yon:[-.86,.62,.46],dol:.1,rim:.6,oda:.3,pen:3.2,tav:.7,sag:.1,alt:.3,poz:.95});
module.exports=[Y+son('ao','vec3(ao_)*vec3(ao_)'),son('tx','tx_.rgb'),son('c','c_'),son('isik','(reflectedLight.indirectDiffuse/max(diffuseColor.rgb,.01))'),
"yama('z',s=>s);"+L,a({ana:2.1,yon:[-.92,.6,.36],oda:.35,poz:.92}),
`yama('r',s=>dg(s,'reflectedLight.directSpecular*=1.-.5*kn;','reflectedLight.directSpecular*=1.-.5*kn;vec3 An_=directionalLights[0].direction;float yd_=dot(duz_,An_);reflectedLight.indirectDiffuse*=mix(vec3(.7,.68,.68),vec3(1.05),smoothstep(-.5,.5,yd_));reflectedLight.indirectDiffuse+=diffuseColor.rgb*kn*smoothstep(.2,-.5,yd_)*ao_*vec3(.55,.42,.36);'));`+a({ana:2.0,yon:[-.86,.62,.46],oda:.4,poz:.95})];
