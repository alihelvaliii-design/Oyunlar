p='src/tirnak.js';s=open(p).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
d("const hw = x.length() / 2 * .92;","const hw = x.length() / 2 * (f ? .85 : .84);")
d("R: hw * (f ? 1.34 : 1.6), kal0: .05,","R: hw * (f ? 1.24 : 1.42), kal0: .035,")
d("const kat = py - .03 + max(0, d - .06) * .1 - max(0, d - .2) * .4,","const kat = py - .03 + .06 * sstep(.05, .2, d) - max(0, d - .2) * .4,")
d("ic = k === 0 ? .012 : 0,","ic = k === 0 ? .3 * lerp(.08, .055, et) * uc + .012 : 0,")
d("kb = lerp(.036, .026, et) * uc","kb = lerp(.08, .055, et) * uc")
# free edge
i=s.index("  function hedefE(n, s, L) {");j=s.index("\n",i)
s=s[:i]+"""  function hedefE(n, s, L) {
    const k = n.f === 4 ? .85 : 1, l = L * k, bas_ = { kare: .5, balerin: .55 }[s] || .75;
    return Array.from(n.X, x => { const u = min(1, abs(x) / n.hw), B = n.bed - bas_ * (n.R - sqrt(n.R * n.R - x * x)) * u * u /* the sides bend down, so they start a little further back */;
      if (s === 'kare') return B + l - min(.13, l * .7) * (1 - sqrt(1 - clamp((u - .72) / .28) ** 2 * .98)); if (s === 'yuvarlak') return B + l - min(l + .05, n.hw * .5) * (1 - sqrt(1 - (u * .985) ** 2)); if (s === 'oval') return B - .2 + (l + .2) * sqrt(1 - u * u * .995); if (s === 'badem') return B - .2 + (l + .2) * pow(1 - pow(u, 1.8) * .99, .66);
      if (s === 'balerin') return B - .04 + (l + .04) * (1 - sstep(.46, 1.02, u) ** .85); return B - .16 + (l + .16) * pow(1 - pow(u, 1.12), .88); });
  }"""+s[j:]
d("max(n.bed + .03, z + .022 * sin(i * .3 + a) + .008 * sin(i * .8 + a * 2) - kr * sstep(.3, 1, ks * n.X[i] / n.hw))","z + (.018 * sin(i * .3 + a) + .006 * sin(i * .8 + a * 2) - kr * sstep(.3, 1, ks * n.X[i] / n.hw)) * (1 - (n.X[i] / n.hw) ** 4)")
d("H[i] + .035 * (serbest ? .2 : 1), n.bed + .03)","H[i] + .035 * (serbest ? .2 : 1))")
d("n.E[i] = max(n.bed + .03, e - k * .3)","n.E[i] = max(min(n.bed + .03, H[i]), e - k * .3)")
d("P.push([-n.hw, n.bed - .12]); for (let i = 0; i < KK; i++) P.push([n.X[i], H[i]]); P.push([n.hw, n.bed - .12]); serit(m, n, P, q => { const i = clamp(q - 1, 0, KK - 1),","for (let i = 0; i < KK; i++) P.push([n.X[i] * .985, H[i]]); serit(m, n, P, q => { const i = clamp(q, 0, KK - 1),")
# cuticle: one smooth arc
d("(.1 + .05 * sin(x * 9 + a) + .03 * sin(x * 21 + b) + .06 * sstep(n.hw * .6, n.hw, abs(x)) - d) * 14","(.125 + .014 * sin(x * 5 + a) + .006 * sin(x * 13 + b) + .05 * sstep(n.hw * .6, n.hw, abs(x)) - d) * 14")
d("c_=mix(c_,uTen*vec3(.92,.75,.69)+.01,et_*.88);","c_=mix(c_,uTen*vec3(.93,.70,.61)*mix(.92,1.05,texture2D(uMik,q*vec2(.7,.9)).r)+.012,et_*.9);")
# normals without holes
d("return normalize(abs(d_)*n-q_);}","vec3 v_=abs(d_)*n-q_;float l_=dot(v_,v_);return l_>1e-20&&l_<1e20?v_*inversesqrt(l_):n;/* flat or torn pixels keep the plain normal: no coloured specks */}")
d("gl_FragColor=vec4(outgoingLight,diffuseColor.a);'));\n    }; m.extensions","gl_FragColor=vec4(min(outgoingLight,vec3(1.8)),diffuseColor.a);'));\n    }; m.extensions")
d("'elten2'","'elten3'")
# free edge lets light through
d("vec3 us=mix(vec3(.60,.50,.41),uTen*.92+.03,.45)*(1.-.12*uYas*vec3(.2,.6,1.4));","float ucu_=smoothstep(.02,.4,z-zb);vec3 us=mix(mix(vec3(.74,.66,.57),uTen*.95+.03,.32),vec3(.66,.60,.53),ucu_)*(1.-.12*uYas*vec3(.2,.6,1.4));")
d("ro_=mix(.46,.2,C.g);bd_=0.;","ro_=mix(.46,.2,C.g);bd_=0.;float ince_=uc*(uUzat>.5?.12:.34)*(.55+.45*ucu_);")
d("if(vN.z>.5){c_=mix(us*.9,c_,.25);","al_=1.-ince_*(1.-max(max(ov,es),max(max(kr,sa),tz)))*(1.-.25*mt);if(vN.z>.5){c_=mix(us*.9,c_,.25);")
d("float ro_,me_,cc_,cr_,bd_,sg_;vec3 kd_;","float ro_,me_,cc_,cr_,bd_,sg_,al_;vec3 kd_;")
d("gl_FragColor=vec4(outgoingLight,1.);`));\n    }; m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'tirnak3'","gl_FragColor=vec4(min(outgoingLight,vec3(2.4)),al_);`));\n    }; m.extensions = { derivatives: true }; m.customProgramCacheKey = () => 'tirnak4'")
d("envMap: env, envMapIntensity: .9 }); m.onBeforeCompile","envMap: env, envMapIntensity: .9, transparent: true }); m.onBeforeCompile")
d("smoothstep(0.,.05,min(bo,kb_))),1.-smoothstep(uOlcu.y-.15","smoothstep(-.01,.085,min(bo,kb_))),1.-smoothstep(uOlcu.y-.15")
# order: upper side first, then rim, then lower side
d("I.push(a, d, c, a, c, b, a + nv, b + nv, c + nv, a + nv, c + nv, d + nv); }","I.push(a, d, c, a, c, b); alt.push(a + nv, b + nv, c + nv, a + nv, c + nv, d + nv); }")
d("aN = new Float32Array(nv * 6), I = [],","aN = new Float32Array(nv * 6), I = [], alt = [] /* lower side: drawn last, the plate is a little transparent */,")
d("yan(id(0, KK - 1, j + 1), id(0, KK - 1, j)); }\n","yan(id(0, KK - 1, j + 1), id(0, KK - 1, j)); } for (const q of alt) I.push(q);\n")
# light: one tall soft window, a small lamp on the other side
i=s.index("    for (const a of [-.95, .95]) for (const b of [-1.2, 1.2]) k(");j=s.index("k('#ffe2bd', 1.7, 7, 2.5, 1, 4, 4);",i)
s=s[:i]+"    k('#f4f8ff', 13, -3.1, 5.7, -3.7, 1.9, 4.6); k('#eef4ff', 1.6, -6.6, 3.4, 1, 3, 5); k('#fff1dc', 6, 4.1, 6.2, -2.6, .4, 4); "+s[j:]
open(p,'w').write(s)
