import numpy as np,json,os
R='atolye/kisi/ham/';VE=R+'nix/veri/'
_z=np.load(R+'mh/x/makehuman/data/targets.npz')
def obj(f):
    V=[];T=[];F=[];G=[];g=''
    for l in open(f,encoding='utf8',errors='ignore'):
        p=l.split()
        if not p:continue
        if p[0]=='v':V.append([float(a) for a in p[1:4]])
        elif p[0]=='vt':T.append([float(a) for a in p[1:3]])
        elif p[0]=='g':g=p[1] if len(p)>1 else ''
        elif p[0]=='f':
            q=[a.split('/') for a in p[1:]];F.append([(int(a[0])-1,int(a[1])-1 if len(a)>1 and a[1] else -1) for a in q]);G.append(g)
    return np.array(V),np.array(T),F,np.array(G)
BV,BT,BF,BG=obj(R+'mh/d/base.obj')
SK=json.load(open(R+'mh/d/default.mhskel'));WT=json.load(open(R+'mh/d/default_weights.mhw'))['weights']
def tg(V,n,k=1.):
    i=_z[n+'.index'];v=_z[n+'.vector'];V[i]+=v.astype(float)*(1e-3 if v.dtype.kind=='i' else 1)*k
M='targets/macrodetails/'
def lr(d):# iki yanlı hedefler
    o={}
    for k,v in d.items():
        if k.startswith('*'):
            a,b=k[1:].split('/');o[a+'/l-'+b]=v;o[a+'/r-'+b]=v
        else:o[k]=v
    return o
def body(sex,mac,det):
    V=BV.copy()
    tg(V,M+f'caucasian-{sex}-young');tg(V,M+f'universal-{sex}-young-averagemuscle-averageweight')
    for k,v in mac.items():tg(V,M+k.replace('@',sex),v)
    for k,v in lr(det).items():tg(V,'targets/'+k,v)
    return V
def joint(V,b,e):return V[SK['joints'][SK['bones'][b][e]]].mean(0)
def clo(f):
    o=dict(v=[],w=[],d=[],sc={},dele=[]);m=''
    for l in open(f,encoding='utf8',errors='ignore'):
        p=l.split()
        if not p or p[0][0]=='#':continue
        if p[0]=='verts':m='v';continue
        if p[0]=='delete_verts':m='d';continue
        if p[0]=='weights':m='w';continue
        if p[0] in('x_scale','y_scale','z_scale'):o['sc'][p[0][0]]=(int(p[1]),int(p[2]),float(p[3]));continue
        if p[0] in('vertexboneweights_file','tag','uuid','name','basemesh','z_depth','max_pole'):continue
        if p[0]=='obj_file':o['obj']=p[1];continue
        if p[0]=='material':o['mat']=p[1];continue
        if m=='v' and p[0].lstrip('-').isdigit():
            if len(p)==1:o['v'].append([int(p[0])]*3);o['w'].append([1,0,0]);o['d'].append([0,0,0])
            else:o['v'].append([int(a) for a in p[:3]]);o['w'].append([float(a) for a in p[3:6]]);o['d'].append([float(a) for a in p[6:9]])
        elif m=='d':
            i=0
            while i<len(p):
                if i+2<len(p) and p[i+1]=='-':o['dele']+=range(int(p[i]),int(p[i+2])+1);i+=3
                else:o['dele'].append(int(p[i]));i+=1
        elif m and p[0][0].isalpha():m=''
    for k in'vwd':o[k]=np.array(o[k])
    return o
def fit(V,f,c=None):
    c=c or clo(f);s=np.array([abs(V[c['sc'][a][0]][i]-V[c['sc'][a][1]][i])/c['sc'][a][2] if a in c['sc'] else 1. for i,a in enumerate('xyz')])
    return (V[c['v']]*c['w'][:,:,None]).sum(1)+c['d']*s
def tri(F):return [t for q in F for t in([q[0],q[1],q[2]],)+(([q[0],q[2],q[3]],) if len(q)>3 else ())]
def flat(V,T,F):
    """(v,vt) köşelerini tekilleştir"""
    ix={};P=[];U=[];src=[];I=[]
    for t in tri(F):
        r=[]
        for a in t:
            a=tuple(a)
            if a not in ix:ix[a]=len(P);P.append(V[a[0]]);U.append(T[a[1]] if a[1]>=0 else (0,0));src.append(a[0])
            r.append(ix[a])
        I.append(r)
    return np.array(P),np.array(U),np.array(I),np.array(src)
def normals(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,T[:,k],n)
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
