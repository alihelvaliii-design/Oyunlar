f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
d("boy[i] = max(boy[i], lerp(clamp((h.yanCm || 1) * 1.6 + 1.1, 1.8, 3.6) * sstep(-3.5, 4, ty), (h.ust || 4) + 2.2, u) * a); }",
"let L = lerp(clamp((h.yanCm || 1) * 1.6 + 1.1, 2.4, 3.6) * sstep(-6.5, 3, ty), (h.ust || 4) + 2.2, u) * a; /* grown out, but the top melts into the sides: no shelf over the ears */ if (u > .02 && !Z.kivir) { const z = S.TK[i * 3 + 2]; if (z < 5) L = min(L, max(min(L, (h.ust || 4) * .75), S.sinirBoy(i, (x, y, z) => y > (z > 5 ? 8.5 : 9.2), L) * (.72 + .36 * S.aR[i * 4 + 2]))); } boy[i] = max(u > .02 && !Z.kivir ? min(boy[i], L) : boy[i], L); }")
d(""" #endif
 gl_Position=projectionMatrix*mv;
}`;
  const F_ANA""",""" #endif
 gl_Position=projectionMatrix*mv;
 #ifndef INCE
 /* long locks lie over each other in a fixed order: they do not cut through each other piece by piece */
 if(uLm>21.5){vec4 o=projectionMatrix*vec4(mv.xyz+V*aR.w*.7*smoothstep(1.,7.,s_),1.);gl_Position.z=o.z/o.w*gl_Position.w;}
 #endif
}`;
  const F_ANA""")
open(f,'w').write(s)
