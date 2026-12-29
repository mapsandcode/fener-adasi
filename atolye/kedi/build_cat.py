import numpy as np,time
from mesh import *
from catdef import *
t=time.time();A=cat().arr()
V,F=extract(A,(-60,-4,-476),(60,366,268),.8);print('MC',V.shape,F.shape,round(time.time()-t,1))
import trimesh
m=trimesh.Trimesh(V,F,process=False);cc=m.split(only_watertight=False);print('parça',[len(c.faces) for c in cc][:6]);m=max(cc,key=lambda c:len(c.faces));V,F=np.array(m.vertices),np.array(m.faces)
w=lambda p,s=1:HEAD_R@(np.array(p,float)*[s,1,1]*HS)+HEAD_O
L=[(HEAD_O+[0,4,4],56,1.75)]
for s in(1,-1):L+=[(w(EYE_C,s),15,1.55),(w(EAR_C+EAR_ROT@np.array([0,30,0]),s),26,1.35)]
L+=[(w((0,-9,46)),15,1.45)]
for s in(1,-1):L+=[((s*35,12,126),24,1.45),((s*37,12,-141),24,1.4)]
W=Warp(L)
V2,F2=remesh(V,F,W,7.1);print('eşit',V2.shape,F2.shape,round(time.time()-t,1))
V2=project(A,V2,5);D,N=grad(A,V2,.3);print('sapma mm',np.abs(D).max(),np.abs(D).mean())
N/=np.linalg.norm(N,axis=1)[:,None]
hd=np.linalg.norm(V2-HEAD_O,axis=1)<75;print('kafada nokta',hd.sum())
np.savez('cat_mesh.npz',V=V2,F=F2,N=N);m=trimesh.Trimesh(V2,F2,process=False);print('kapalı',m.is_watertight,'alan cm2',m.area/100,'hacim cm3',m.volume/1000);print(round(time.time()-t,1))
