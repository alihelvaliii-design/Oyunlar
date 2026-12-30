p='src/kas.js';s=open(p).read()
def r(a,b,c=1):
    global s
    assert s.count(a)==c,(s.count(a),a[:90]); s=s.replace(a,b)
r("uniform sampler2D uKil;varying vec2 vB;vec4 kl_;float alt_;\\n'","uniform sampler2D uKil,uGoz;varying vec2 vB;vec4 kl_;float alt_;float bg_(vec2 u){return texture2D(uGoz,u*.55).r*.7+texture2D(uGoz,u*1.5+.3).g*.3;}\\n'")
r("diffuseColor.a*=smoothstep(0.,.03,ke+.03*(fract(sin(floor((vB.x+vB.y)*90.)*12.9)*43758.5)-.35));","{float w_=max(.02,fwidth(ke)*1.2);diffuseColor.a*=smoothstep(0.,w_,ke-.012*bg_(vB*vec2(9.,4.)));}")
r("diffuseColor.rgb=mix(diffuseColor.rgb,kl_.rgb,min(1.,kl_.a*1.15)*alt_);","{vec2 cm_=vB*vec2(${F.W.toFixed(2)},${F.Hh.toFixed(2)});float n_=bg_(cm_);kl_.rgb*=mix(vec3(1.18,1.2,1.25),vec3(.74,.55,.35),smoothstep(.25,1.,kl_.a*(.55+.75*n_)));}diffuseColor.rgb=mix(diffuseColor.rgb,kl_.rgb,min(1.,kl_.a*1.3)*alt_);")
r("'float roughnessFactor=mix(roughness,.36,kl_.a*alt_);'","'float roughnessFactor=mix(roughness,.13,min(1.,kl_.a*1.4)*alt_);').replace('#include <normal_fragment_maps>', '{vec2 cm_=vB*vec2(' + F.W.toFixed(2) + ',' + F.Hh.toFixed(2) + ');float hh=(bg_(cm_)*.16+kl_.a*.07)*alt_*min(1.,kl_.a*1.5);vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),q=cross(Y,normal),r=cross(normal,X);float dt=dot(X,q);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hh)*q+dFdy(hh)*r));}').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(.12,.04,.0)*kl_.a*alt_;{vec3 vw=normalize(vViewPosition),R=reflect(-vw,normal);totalEmissiveRadiance+=vec3(1.,.93,.8)*.5*alt_*min(1.,kl_.a*1.5)*smoothstep(.1,.32,R.y)*(1.-smoothstep(.4,.62,R.y))*smoothstep(-.75,-.4,R.x)*(1.-smoothstep(.15,.5,R.x));}'")
r("'bant3'","'bant4'")
open(p,'w').write(s)
