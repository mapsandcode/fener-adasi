# SDF -> ince MC -> bölgesel büyütme uzayında eşit üçgenleme -> yüzeye oturtma
import numpy as np, time
from skimage import measure
from numba import njit, prange
import sdf, fast_simplification as fs
from sdf import field
class Mag:
    def __init__(s,c,r0,m):s.c=np.array(c,float);s.r0=r0;s.m=m
    def f(s,p):
        d=p-s.c;r=np.linalg.norm(d,axis=1)+1e-9;R=np.where(r<s.r0,s.m*r,s.m*s.r0+(r-s.r0));return s.c+d*(R/r)[:,None]
    def i(s,p):
        d=p-s.c;R=np.linalg.norm(d,axis=1)+1e-9;r=np.where(R<s.m*s.r0,R/s.m,R-s.m*s.r0+s.r0);return s.c+d*(r/R)[:,None]
class Warp:
    def __init__(s,L):
        s.L=[]
        for c,r,m in L:
            q=np.array([c],float)
            for w in s.L:q=w.f(q)
            s.L.append(Mag(q[0],r,m))
    def f(s,p):
        for w in s.L:p=w.f(p)
        return p
    def i(s,p):
        for w in reversed(s.L):p=w.i(p)
        return p
@njit(parallel=True,fastmath=True)
def grad(A,P,e):
    N=np.zeros_like(P);D=np.zeros(len(P))
    for i in prange(len(P)):
        x,y,z=P[i];D[i]=field(A,x,y,z)
        N[i,0]=field(A,x+e,y,z)-field(A,x-e,y,z);N[i,1]=field(A,x,y+e,z)-field(A,x,y-e,z);N[i,2]=field(A,x,y,z+e)-field(A,x,y,z-e)
    return D,N/(2*e)
def project(A,P,n=4,e=.25,mx=.8):
    for _ in range(n):
        D,N=grad(A,P,e);g=(N*N).sum(1)+1e-6;s=np.clip(D/np.sqrt(g),-mx,mx);P=P-N/np.sqrt(g)[:,None]*s[:,None]
    return P
def extract(A,lo,hi,h):
    n=np.ceil((np.array(hi)-lo)/h).astype(int)+1;G=sdf.grid(A,np.array(lo,float),h,(int(n[0]),int(n[1]),int(n[2])))
    v,f,_,_=measure.marching_cubes(G,0,spacing=(h,)*3);return v+np.array(lo),f.copy()
def remesh(V,F,W,L,it=8,pre=160000):
    import pymeshlab as pm
    q=W.f(V)
    if len(F)>pre:q,F=fs.simplify(q.astype(np.float32),F.astype(np.int32),target_count=pre)
    ms=pm.MeshSet();ms.add_mesh(pm.Mesh(q.astype(np.float64),F))
    ms.meshing_merge_close_vertices(threshold=pm.PureValue(1e-4));ms.meshing_repair_non_manifold_edges();ms.meshing_repair_non_manifold_vertices();ms.meshing_close_holes(maxholesize=400);print('topoloji',{k:v for k,v in ms.get_topological_measures().items() if k in('boundary_edges','number_holes','non_two_manifold_edges','genus','connected_components_number')})
    ms.meshing_isotropic_explicit_remeshing(iterations=it,targetlen=pm.PureValue(L),adaptive=False,featuredeg=50,checksurfdist=True,maxsurfdist=pm.PureValue(L*.2))
    print('son',{k:v for k,v in ms.get_topological_measures().items() if k in('boundary_edges','number_holes','non_two_manifold_edges','genus')})
    m=ms.current_mesh();return W.i(m.vertex_matrix().copy()),m.face_matrix().copy()
