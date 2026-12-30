p='src/beden.js'; s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
d("uDe: { value: new Float32Array(9) }, uRes: { value: resim() } }","uDe: { value: new Float32Array(9) }, uRes: { value: resim() }, uTk: { value: new THREE.Vector4(1, 1, 1, 0) } }")
d("s.fragmentShader = 'uniform sampler2D uRes;varying vec3 vA_,vB_,vC_;","s.fragmentShader = 'uniform sampler2D uRes;uniform vec4 uTk;varying vec3 vA_,vB_,vC_;")
d("float kb_,gz_;vec2 nn_;\\n' + GLSL_DESEN +","float kb_,gz_;vec2 nn_;\\n' + GLSL_CAPE + GLSL_DESEN +")
# near skin: the tone of the neck of the face model, a little uneven, not shiny
d("if(vC_.y<.5){c_*=1.;}gz_=vC_.y<.5?.52:","if((vC_.y<.5||(vC_.y>3.5&&vC_.y<4.5&&vC_.x>8.5))&&uTk.w>.5){float n1=vn_(cm_*.45),n2=vn_(cm_*1.7+7.),n3=vn_(cm_*vec2(13.,9.));c_*=uTk.rgb*mix(vec3(1.),vec3(1.03,.9,.88),n1*.55+n2*.25)*(.95+.1*n3);kb_+=n3*.05;}gz_=vC_.y<.5?mix(.52,.66,uTk.w):")
d("vC_.x>8.5?.4:.96;","vC_.x>8.5?mix(.4,.66,uTk.w):.96;")
d("'beden3'","'beden4'")
d("const mat = kumas({}), kem","const mat = kumas({}); if (lod) mat.userData.U.uTk.value.set(.8, .67, .7, 1); const kem")
open(p,'w',encoding='utf8').write(s)
