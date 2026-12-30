# bakes the right hand of our template (CC0 MakeHuman data) as a glove for ALET 'el': middle finger tip at the origin, fingers to +z, back of the hand +y; cm. Prints JS text for alet.js
import numpy as np,base64,sys
from mh import *
P=P0*10
J={n:eklem(n,P) for n in ADLAR and [a[6:] for a in ADLAR if a.startswith('joint-r-')]}
if '-l' in sys.argv: print({k:np.round(v,1).tolist() for k,v in J.items()});sys.exit()
w=J['r-hand'];e=J['r-elbow'];f=grup('body');ax=J['r-finger-3-1']-w;ax/=np.linalg.norm(ax)
cut=w-ax*4.2;keep=((P[f]-cut)@ax>0).all(1)&(np.abs(P[f]-w).max(2).max(1)<26);F=f[keep]
ids,inv=np.unique(F,return_inverse=True);F=inv.reshape(-1,4);Q=P[ids]
# frame
z=ax;x0=J['r-finger-2-1']-J['r-finger-5-1'];n=np.cross(z,x0);n/=np.linalg.norm(n);x=np.cross(n,z)
Q=np.stack([(Q-w)@x,(Q-w)@n,(Q-w)@z],1);JJ={k:np.array([(v-w)@x,(v-w)@n,(v-w)@z]) for k,v in J.items()}
def don(p,o,ax,a):
    ax=ax/np.linalg.norm(ax);v=p-o;c,s=np.cos(a),np.sin(a);return o+v*c+np.cross(ax,v)*s+np.outer(v@ax,ax)*(1-c)
# fingers curl a little; every point belongs to the nearest finger line
yon=float(sys.argv[1]) if len(sys.argv)>1 else 1
fi={k:[JJ[f'r-finger-{k}-{i}'] for i in(1,2,3,4)] for k in range(1,6)}
def uz(p,a,b):
    d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)
D=np.stack([np.min([uz(Q,q[i],q[i+1]) for i in range(3)],0) for k,q in fi.items()],1);who=D.argmin(1)+1
for k in(2,3,4,5):
    q=[a.copy() for a in fi[k]];m=who==k
    for i,a in((0,.05+.03*(k-2)),(1,-.06+.04*(k-2)),(2,-.12)):
        axs=np.array([1.,0,0]);d=q[i+1]-q[i];d/=np.linalg.norm(d);t=(Q-q[i])@d;wgt=np.clip((t+.55)/1.1,0,1)*m
        R=don(Q,q[i],axs,yon*a);Q=Q*(1-wgt[:,None])+R*wgt[:,None];q=[q[j] if j<=i else don(q[j][None],q[i],axs,yon*a)[0] for j in range(4)]
    fi[k]=q
tip=fi[3][3];top=Q[(who==3)&(Q[:,2]>tip[2]-1.2)];o=np.array([tip[0],top[:,1].min(),top[:,2].max()]);Q-=o
print('verts',len(Q),'quads',len(F),'box',Q.min(0).round(1),Q.max(0).round(1),file=sys.stderr)
b=lambda a:base64.b64encode(a.tobytes()).decode()
print("  const ELD = ['%s', '%s'];"%(b((Q*1000).round().astype('<i2')),b(F.astype('<u2'))))
