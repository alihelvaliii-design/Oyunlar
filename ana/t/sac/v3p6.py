f='src/sac.js';s=open(f).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:60]); s=s.replace(a,b)
# round line through the guide rows instead of a broken one
d("return mix(a.xyz,b.xyz,r-f)+don(q,o*yay*sik);}","float h=r+.5,h0=min(floor(h),${M - 1}.),u=h-h0;int k=int(h0);vec3 c0=texelFetch(tP,ivec2(i.x,max(k-1,0)),0).xyz,c1=k==j?a.xyz:b.xyz,c2=texelFetch(tP,ivec2(i.x,min(k+1,${M - 1})),0).xyz;return .5*(1.-u)*(1.-u)*c0+(.5+u-u*u)*c1+.5*u*u*c2+don(q,o*yay*sik);}")
d("[1, .8, .55][q]","[.66, .6, .5][q]")
d("uDol*smoothstep(.12,.6,e)","uDol*smoothstep(.12,.6,e)*smoothstep(.3,3.2,vU.y)")
d("+.26*(id-.5)+.16*(vS.x-.5)","+.36*(id-.5)+.09*(vS.x-.5)"); d("+(l.r-.5)*.08+(vS.x-.5)*.08;","+(l.r-.5)*.08+(vS.x-.5)*.04;"); d("mix(.72,1.06,smoothstep(.05,.75,hy))","mix(.66,1.06,smoothstep(.05,.75,hy))")
d("if (!di && TP.some(t => t.tur === 'topuz')) di = 2;","if (!di && TP.some(t => t.tur === 'topuz')) di = 1;")
# ground of roots: soft where it is seen from its edge (no black bar beside the face)
d("mix(1.7,2.7,uBk)))*uKepK;","mix(1.7,2.7,uBk)))*uKepK*mix(.38,1.,smoothstep(.02,.55,normalize(vN).z));")
d("{ const d = abs(x - ayX(z)); m *=","{ const d = abs(x - ayX(z)); if (!Z.kivir) m *= lerp(1, lerp(.62, 1, sstep(.6, 2.6, d)), sstep(3, 6, z)); m *=")
open(f,'w').write(s)
