# iskelet (mm, bağlama duruşu) + Blender kemik-ısı ağırlıkları
import numpy as np
from catdef import *
H=lambda p,s=1:tuple(HEAD_R@(np.array(p,float)*[s,1,1]*HS)+HEAD_O)
B=[('pelvis',None,(0,201,-126),(0,206,-78)),('sp1','pelvis',(0,206,-78),(0,206,-22)),('sp2','sp1',(0,206,-22),(0,204,38)),('sp3','sp2',(0,204,38),(0,212,102)),
('nk1','sp3',(0,212,102),(0,238,146)),('nk2','nk1',(0,238,146),(0,264,180)),('head','nk2',(0,264,180),H((0,0,30))),
('earL','head',H(EAR_C),H(EAR_C+EAR_ROT@np.array([0,40,0]))),('earR','head',H(EAR_C,-1),H(EAR_C+EAR_ROT@np.array([0,40,0]),-1))]
Z=np.linspace(-163,-464,13)
for i in range(12):B.append((f't{i+1}','pelvis' if i==0 else f't{i}',(0,212,Z[i]),(0,212,Z[i+1])))
for S,s in(('L',1),('R',-1)):
    B+=[('sc'+S,'sp3',(19*s,226,90),(34*s,172,136)),('hu'+S,'sc'+S,(34*s,172,136),(38*s,135,99)),('fo'+S,'hu'+S,(38*s,135,99),(35*s,43,110)),('pa'+S,'fo'+S,(35*s,43,110),(35*s,15,120)),('to'+S,'pa'+S,(35*s,15,120),(35*s,9,142))]
    B+=[('th'+S,'pelvis',(29*s,195,-129),(42*s,141,-92)),('sh'+S,'th'+S,(42*s,141,-92),(37*s,82,-168)),('me'+S,'sh'+S,(37*s,82,-168),(37*s,16,-151)),('tt'+S,'me'+S,(37*s,16,-151),(37*s,9,-126))]
NAMES=[b[0] for b in B];PAR=[-1 if b[1] is None else NAMES.index(b[1]) for b in B];J=np.array([b[2] for b in B],float);E=np.array([b[3] for b in B],float)
def heat(V,F,sc=.01):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    me=bpy.data.meshes.new('k');me.from_pydata((V*sc).tolist(),[],F.tolist());me.update();ob=bpy.data.objects.new('k',me);bpy.context.collection.objects.link(ob)
    ar=bpy.data.armatures.new('a');ao=bpy.data.objects.new('a',ar);bpy.context.collection.objects.link(ao);bpy.context.view_layer.objects.active=ao
    bpy.ops.object.mode_set(mode='EDIT')
    for n,p,h,t in B:
        b=ar.edit_bones.new(n);b.head=np.array(h)*sc;b.tail=np.array(t)*sc
        if p:b.parent=ar.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);ao.select_set(True);bpy.context.view_layer.objects.active=ao
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    W=np.zeros((len(V),len(B)));gi={g.index:NAMES.index(g.name) for g in ob.vertex_groups if g.name in NAMES}
    for v in me.vertices:
        for g in v.groups:
            if g.group in gi:W[v.index,gi[g.group]]=g.weight
    return W
if __name__=='__main__':
    d=np.load('cat_mesh.npz');W=heat(d['V'],d['F']);s=W.sum(1);print('ağırlıksız',(s<1e-3).sum(),'/',len(s));np.save('cat_w.npy',W)
    for n,w in zip(NAMES,W.sum(0)):print(n,round(w),end=' · ')
