# fewer triangles: half edge collapse with quadrics. Corners carry their own uv number (place, uv); seams, open edges and regions stay
import numpy as np,heapq
def sade(P,T,U,UV,hedef,bolge=None,sabit=None,kk=3,deger=None):
    """P places (n,3); T triangles (m,3) places; U triangles (m,3) uv numbers; hedef triangle count.
    → index of kept triangles and the new T, U (places are a subset of the old ones)"""
    T=[list(map(int,t)) for t in T];U=[list(map(int,t)) for t in U];n=len(P);Q=np.zeros((n,4,4));vf=[set() for _ in range(n)]
    def duz(a,b,c): 
        m=np.cross(b-a,c-a);l=np.linalg.norm(m);return m/(l+1e-12),l/2
    ed={}
    for f,t in enumerate(T):
        m,A=duz(*P[t]);p=np.r_[m,-m@P[t[0]]];K=np.outer(p,p)*A
        for k in range(3): Q[t[k]]+=K;vf[t[k]].add(f);e=(min(t[k],t[(k+1)%3]),max(t[k],t[(k+1)%3]));ed.setdefault(e,[]).append(f)
    kenar=np.zeros(n,bool)
    for (a,b),L in ed.items():
        if len(L)==1:
            m,A=duz(*P[T[L[0]]]);d=P[b]-P[a];l=np.linalg.norm(d);q=np.cross(d,m);q/=np.linalg.norm(q)+1e-12;p=np.r_[q,-q@P[a]];K=np.outer(p,p)*l*l*kk;Q[a]+=K;Q[b]+=K;kenar[a]=kenar[b]=1
    sur=np.zeros(n,int);sil=np.zeros(n,bool);canli=[True]*len(T);say=len(T)
    if sabit is None: sabit=np.zeros(n,bool)
    def bedel(u,v):
        p=np.r_[P[v],1.];e=p@(Q[u]+Q[v])@p;return (max(e,0)+1e-5*((P[u]-P[v])**2).sum())*(1 if deger is None else deger[u])
    H=[]
    def koy(u,v):
        if not sabit[u]: heapq.heappush(H,(bedel(u,v),u,v,sur[u],sur[v]))
    for a,b in ed: koy(a,b);koy(b,a)
    def esle(u,v):
        "uv of u → uv of v, or None when the seam would break"
        M={};ort=[f for f in vf[u] if v in T[f]]
        if not ort or len(ort)>2 or (kenar[u] and len(ort)!=1): return None
        for f in ort: M[U[f][T[f].index(u)]]=U[f][T[f].index(v)]
        for f in vf[u]:
            if U[f][T[f].index(u)] not in M: return None
        if bolge is not None and len({bolge[f] for f in vf[u]})>1 and len({bolge[f] for f in ort})<2 : return None
        return M,ort
    while say>hedef and H:
        c,u,v,s1,s2=heapq.heappop(H)
        if sil[u] or sil[v] or sur[u]!=s1 or sur[v]!=s2: continue
        r=esle(u,v)
        if r is None: continue
        M,ort=r;nu={x for f in vf[u] for x in T[f]};nv={x for f in vf[v] for x in T[f]}
        if len((nu&nv)-{u,v})>len(ort): continue
        ok=True
        for f in vf[u]:
            if f in ort: continue
            t=T[f];a,_=duz(*P[t]);b,A=duz(*P[[v if x==u else x for x in t]])
            if a@b<.35 or A<1e-5: ok=False;break
        if not ok: continue
        for f in ort:
            canli[f]=False;say-=1
            for x in T[f]: vf[x].discard(f)
        for f in list(vf[u]): k=T[f].index(u);U[f][k]=M[U[f][k]];T[f][k]=v;vf[v].add(f)
        vf[u]=set();sil[u]=1;Q[v]+=Q[u];sur[v]+=1;kom={x for f in vf[v] for x in T[f]}-{v}
        for x in kom: koy(v,x);koy(x,v)
    k=[f for f in range(len(T)) if canli[f]];return np.array(k,int),np.array([T[f] for f in k],int),np.array([U[f] for f in k],int)
