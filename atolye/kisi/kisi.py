# Kız ve erkek torun: MakeHuman CC0 gövdesinden oyun modeli
import sys,base64,bpy,time
from ortak import *
from scipy.spatial import cKDTree,ConvexHull
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
CIK='./modeller/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def noise(p,s,seed):
    r=np.random.RandomState(seed);o=0
    for k in range(7):
        w=unit(r.randn(3));o=o+np.sin((p@w)/s*(1+.35*k)+r.rand()*6.28)/(1+.35*k)
    return o/2.6
# ---- kemikler
def mapb(k):
    b,_,s=k.partition('.')
    if b in('root','pelvis','spine05'):return'kok'
    if b in('spine04','spine03'):return'bel'
    if b in('spine02','breast','spine01'):return'gog'
    if b.startswith('neck'):return'boy'
    if b in('clavicle','shoulder01'):return'kl'+s
    if b.startswith('upperarm'):return'ko'+s
    if b=='lowerarm01':return'on'+s
    if b=='lowerarm02':return'ob'+s
    if b.startswith(('wrist','metacarpal')):return'el'+s
    if b.startswith('finger'):return f'p{b[6]}{b[8]}{s}'
    if b.startswith('upperleg'):return'ba'+s
    if b.startswith('lowerleg'):return'al'+s
    if b=='foot':return'ay'+s
    if b.startswith('toe'):return'pa'+s
    return'bas'
import elif_sac as ES,elif_giysi as EG
BN=['kok','bel','gog','boy','bas']+[f'{a}{s}' for s in'LR' for a in(['kl','ko','ds','on','ob','el']+[f'p{i}{j}' for i in range(1,6) for j in(1,2,3)]+['ba','di','al','ay','pa'])]+['s1','s2','s3','can']
IX={k:i for i,k in enumerate(BN)}
PARN={'kok':None,'bel':'kok','gog':'bel','boy':'gog','bas':'boy','s1':'bas','s2':'s1','s3':'s2','can':'kok'}
for s in'LR':
    PARN.update({'kl'+s:'gog','ko'+s:'kl'+s,'ds'+s:'ko'+s,'on'+s:'ko'+s,'ob'+s:'on'+s,'el'+s:'ob'+s,'ba'+s:'kok','di'+s:'ba'+s,'al'+s:'ba'+s,'ay'+s:'al'+s,'pa'+s:'ay'+s})
    for i in range(1,6):
        for j in(1,2,3):PARN[f'p{i}{j}{s}']='el'+s if j==1 else f'p{i}{j-1}{s}'
W0=np.zeros((len(BV),len(BN)))
for k,l in WT.items():
    j=IX[mapb(k)]
    for i,w in l:W0[i,j]+=w
has=W0.sum(1)>1e-3;W0[has]/=W0[has].sum(1)[:,None]
if not has.all():# ağırlığı olmayan yardımcı noktalar: en yakın komşudan
    kd=cKDTree(BV[has]);_,q=kd.query(BV[~has]);W0[~has]=W0[has][q]
def yarim(W):# diz ve dirsekte hacmi koruyan yardımcı kemik
    W=W.copy()
    for s in'LR':
        for a,b,h in(('ba','al','di'),('ko','on','ds')):
            A,B,H=W[:,IX[a+s]],W[:,IX[b+s]],IX[h+s];t=A+B+1e-9;m=np.minimum(A,B)*1.7*(np.minimum(A,B)/t>.02);W[:,H]+=m;W[:,IX[a+s]]-=m*.5;W[:,IX[b+s]]-=m*.5
    W=np.clip(W,0,None);return W/W.sum(1)[:,None]
def subdiv(P,F,UV,W,lev):
    bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('m');me.from_pydata((P*10).tolist(),[],[[a[0] for a in f] for f in F]);ul=me.uv_layers.new(name='u')
    co=np.array([UV[a[1]] for f in F for a in f],np.float32).ravel();ul.data.foreach_set('uv',co);ob=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(ob)
    use=np.where(W.max(0)>1e-4)[0]
    for k in use:
        g=ob.vertex_groups.new(name=BN[k])
        for i in np.where(W[:,k]>1e-4)[0]:g.add([int(i)],float(W[i,k]),'REPLACE')
    m=ob.modifiers.new('s','SUBSURF');m.levels=m.render_levels=lev;m.uv_smooth='PRESERVE_BOUNDARIES'
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());mm=ev.to_mesh();n=len(mm.vertices);V=np.zeros(n*3,np.float32);mm.vertices.foreach_get('co',V);V=V.reshape(-1,3).astype(float)/10
    nl=len(mm.loops);li=np.zeros(nl,int);mm.loops.foreach_get('vertex_index',li);uv=np.zeros(nl*2,np.float32);mm.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    A=np.zeros((n,len(BN)))
    for v in mm.vertices:
        for g in v.groups:A[v.index,use[g.group]]=g.weight
    A/=A.sum(1)[:,None]+1e-9;Q=[list(p.loop_indices) for p in mm.polygons]
    U=[];key={};FF=[]
    for q in Q:
        r=[]
        for l in q:
            k=(li[l],round(float(uv[l,0]),5),round(float(uv[l,1]),5))
            if k not in key:key[k]=len(U);U.append(uv[l])
            r.append((int(li[l]),key[k]))
        FF.append(r)
    return V,np.array(U,float),FF,A
def loops(F):
    c={}
    for f in F:
        n=len(f)
        for i in range(n):
            a,b=f[i][0],f[(i+1)%n][0];c.setdefault((min(a,b),max(a,b)),[]).append((a,b))
    nx={};
    for v in c.values():
        if len(v)==1:nx[v[0][0]]=v[0][1]
    o=[];seen=set()
    for s in list(nx):
        if s in seen:continue
        l=[];a=s
        while a in nx and a not in seen:seen.add(a);l.append(a);a=nx[a]
        o.append(l)
    return o
def graph(P,F):
    i=[];j=[]
    for f in F:
        for a in range(len(f)):i.append(f[a][0]);j.append(f[(a+1)%len(f)][0])
    i,j=np.array(i),np.array(j);d=np.linalg.norm(P[i]-P[j],axis=1);return coo_matrix((np.r_[d,d],(np.r_[i,j],np.r_[j,i])),shape=(len(P),)*2).tocsr()
mix_=lambda a,b,t:a+(b-a)*t
trif=lambda F:np.array([t for q in F for t in([q[0][0],q[1][0],q[2][0]],)+(([q[0][0],q[2][0],q[3][0]],) if len(q)>3 else ())])
class Parca:
    def __init__(s,P,UV,F,W,N=None,**ex):# F: [(v,vt)..]; köşe başına düzleştir
        T=trif(F);N=normals(P,T) if N is None else N;ix={};src=[];su=[];I=[]
        for t in tri(F):
            r=[]
            for a in t:
                a=tuple(a)
                if a not in ix:ix[a]=len(src);src.append(a[0]);su.append(a[1])
                r.append(ix[a])
            I.append(r)
        s.src=np.array(src);s.su=np.array(su);s.P=P[s.src];s.N=N[s.src];s.U=UV[s.su];s.W=W[s.src];s.I=np.array(I);s.ex={k:v[s.src] if len(v)==len(P) else v for k,v in ex.items()}
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
u8=lambda a:np.clip(np.round(a*255),0,255).astype('u1');i8=lambda a:np.clip(np.round(a*127),-127,127).astype('i1')
PAR=[]
def paket(p,uvbox=(0,0,1,1)):
    d={};PAR.append((d,p));p.uvbox=uvbox;return d
def ao_hesapla(NR=56,ek=(),yaka=None):
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    V=[];T=[];b=0
    for _,p in PAR:
        if getattr(p,'golgesiz',0):continue
        V.append(p.P);T.append(p.I+b);b+=len(p.P)
    for p in ek:V.append(p.P);T.append(p.I+b);b+=len(p.P)
    V=np.concatenate(V);T=np.concatenate(T);bv=bv0=BVHTree.FromPolygons(V.tolist(),T.tolist())
    def haric(kim,ya=None):# sallanan örgü ve fiyonk, altındaki kumaşa kalıcı gölge bırakmaz
        V=[];T=[];b=0
        for p in [p for _,p in PAR if not getattr(p,'golgesiz',0) and not kim(p)]+list(ek):V.append(p.P);T.append(p.I+b);b+=len(p.P)
        if ya is not None:V.append(ya[0]);T.append(ya[1]+b)
        return BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(T).tolist())
    yeni_=any(getattr(p,'sacmi',0)==2 for _,p in PAR);bv1=haric(lambda p:getattr(p,'sacmi',0) or getattr(p,'susmu',0),yaka) if yeni_ else None;bv2=haric(lambda p:getattr(p,'sacmi',0)) if yeni_ else None
    r=np.random.RandomState(4);d=unit(r.randn(NR*4,3))
    for _,p in PAR:
        bv=bv0 if not yeni_ or getattr(p,'sacmi',0) or hasattr(p,'tenmi') else bv2 if getattr(p,'susmu',0) else bv1
        key,ix,inv=np.unique(np.round(np.c_[p.P*2000,p.N*3]).astype(int),axis=0,return_index=True,return_inverse=True);a=np.zeros(len(ix));inv=inv.ravel()
        for j,i in enumerate(ix):
            n=p.N[i];o=p.P[i]+n*.0022;c=d@n;q=d[c>.08];w=c[c>.08];sel=slice(0,NR);q=q[sel];w=w[sel];s=0
            for v,ww in zip(q,w):
                h=bv.ray_cast(Vector(o),Vector(v),.45)[3]
                if h is None:s+=ww
                elif h>.02:s+=ww*min(1,(h/.45))**.7*.75
            a[j]=s/w.sum()
        p.ao=a[inv] if not hasattr(p,'sacmi') else .42+.58*a[inv] if p.sacmi==1 else .56+.44*a[inv]
        if hasattr(p,'tenmi'):p.ao=.30+.70*p.ao
        if hasattr(p,'sacdip'):p.ao=np.maximum(p.ao,.66*p.sacdip)
def paketle(p,d,uvbox):
    # bozuk değer ekranda siyah leke yapar: hiç dışarı çıkmasın
    assert np.isfinite(p.P).all() and np.isfinite(p.U).all() and np.isfinite(p.W).all() and np.isfinite(getattr(p,'ao',np.zeros(1))).all() and (np.linalg.norm(p.N,axis=1)>.5).all(),'bozuk değer'
    o=np.argsort(-p.W,1)[:,:4];w=np.take_along_axis(p.W,o,1);w[w<.01]=0;w/=w.sum(1)[:,None];wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1)
    lo,hi=p.P.min(0),p.P.max(0);q=np.round((p.P-lo)/(hi-lo)*65535).astype('<u2');x0,y0,x1,y1=uvbox;U=np.c_[(p.U[:,0]-x0)/(x1-x0),(p.U[:,1]-y0)/(y1-y0)]
    d.update(n=len(p.P),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),pos=b64(q),nor=b64(i8(p.N)),uv=b64(np.clip(np.round(U*65535),0,65535).astype('<u2')),si=b64(o.astype('u1')),sw=b64(wi.astype('u1')),idx=b64(p.I.astype('<u2')))
    if hasattr(p,'ao'):d['ao']=b64(u8(p.ao))
    for k,v in p.ex.items():d[k]=v
    return d
def kur(ad,c):
    PAR.clear();t0=time.time();V=body(c['sex'],c['mac'],c['det'])
    if c.get('genc'):
        g=c['genc'];Vy=BV.copy();tg(Vy,M+f"caucasian-{c['sex']}-child");tg(Vy,M+f"universal-{c['sex']}-child-averagemuscle-averageweight");A=BV.copy();tg(A,M+f"caucasian-{c['sex']}-young");tg(A,M+f"universal-{c['sex']}-young-averagemuscle-averageweight");V=V+(Vy-A)*g
    E='targets/expression/units/caucasian/'
    for k,v in c['yuz'].items():tg(V,E+k,v)
    # --- ayakkabı tabanı yere
    cs=clo(VE+'clothes/shoes01/shoes01.mhclo');so,st,sf,_=obj(VE+'clothes/shoes01/shoes01.obj');SH=fit(V,0,cs);y0=SH[:,1].min();V[:,1]-=y0;V*=.1*c['olcek'];s_=.1*c['olcek']
    fitm=lambda cc:(V[cc['v']]*cc['w'][:,:,None]).sum(1)+cc['d']*np.array([abs(V[cc['sc'][a][0]][i]-V[cc['sc'][a][1]][i])/cc['sc'][a][2] if a in cc['sc'] else s_ for i,a in enumerate('xyz')])
    wfit=lambda cc:(lambda w:w/w.sum(1)[:,None])(np.clip((W0[cc['v']]*np.abs(cc['w'])[:,:,None]).sum(1),0,None))
    J=lambda n,e='head':V[SK['joints'][SK['bones'][n][e]]].mean(0)
    # --- eklem yerleri
    jo={'kok':(J('upperleg01.L')+J('upperleg01.R'))/2+[0,.035,0],'bel':J('spine04'),'gog':J('spine02'),'boy':J('neck01'),'bas':J('head')}
    for s in'LR':
        jo.update({'kl'+s:J('clavicle.'+s),'ko'+s:J('upperarm01.'+s),'ds'+s:J('lowerarm01.'+s),'on'+s:J('lowerarm01.'+s),'ob'+s:J('lowerarm02.'+s),'el'+s:J('wrist.'+s),'ba'+s:J('upperleg01.'+s),'di'+s:J('lowerleg01.'+s),'al'+s:J('lowerleg01.'+s),'ay'+s:J('foot.'+s),'pa'+s:J('toe2-1.'+s)})
        for i in range(1,6):
            for j in(1,2,3):jo[f'p{i}{j}{s}']=J(f'finger{i}-{j}.{s}')
    out=dict(ad=ad,boy=round(float(V[:13380,1].max()),4))
    if c.get('giysi')=='etek':c['_yuz']=elif_kafa(V);c['_kafa']=ES.Kafa(V,*c['_yuz'])
    # --- kazak ve kot
    su='male_casualsuit02';cc=clo(VE+f'clothes/{su}/{su}.mhclo');_,ot,of,_=obj(VE+f'clothes/{su}/{su}.obj');X=fitm(cc);XW=yarim(wfit(cc))
    par=np.arange(len(X))
    r=[];q=[]
    for f in of:
        for a in f[1:]:r.append(f[0][0]);q.append(a[0])
    _,lab=connected_components(coo_matrix((np.ones(len(r)),(r,q)),shape=(len(X),)*2),directed=False);top=lab[X[:,1].argmax()] if False else max(set(lab),key=lambda l:X[lab==l][:,1].mean() if (lab==l).sum()>50 else -9)
    FT=[f for f in of if lab[f[0][0]]==top];FJ=[f for f in of if lab[f[0][0]]!=top]
    def comp(F,P,W):
        u=sorted({a[0] for f in F for a in f});m={a:i for i,a in enumerate(u)};return P[u],[[(m[a[0]],a[1]) for a in f] for f in F],W[u]
    P,F,W=comp(FT,X,XW);P,U,F,W=subdiv(P,F,ot,W,1);EL_=c.get('giysi')=='etek';dy=np.zeros(len(P))
    if EL_:
        kolw=lambda w:w[:,[IX[a+s] for s in'LR' for a in('ko','ds','on','ob','el')]].sum(1);kb_=kolw(W0)+W0[:,[IX['klL'],IX['klR']]].sum(1)*.0;GV=EG.Govde(V,trif([f for f,g in zip(BF,BG) if g=='body' and all(kb_[a[0]]<.15 for a in f)]));P,dy=EG.kazak_kalip(P,kolw(W),GV,jo)
    T=trif(F);N=normals(P,T);L=loops(F);L=[l for l in L if len(l)>8];mid=[P[l].mean(0) for l in L]
    k=np.argsort([m[1] for m in mid]);neck=L[k[-1]];hem=min(L,key=lambda l:P[l][:,1].mean()+abs(P[l][:,0].mean())*5);cuf=[l for l in L if l is not neck and l is not hem];print(ad,'kazak halkaları',[(len(l),P[l].mean(0).round(3).tolist()) for l in L])
    G=graph(P,F);dist=lambda l:dijkstra(G,indices=l,min_only=True);dn,dh=dist(neck),dist(hem);dc=np.min([dist(l) for l in cuf],0)
    arm=W[:,[IX[a+s] for s in'LR' for a in('ko','ds','on','ob','el')]].sum(1)
    if EL_:# lastik kalçaya oturur: eğilince belden kalkmaz
        kw_=(1-ss(.018,.125,dh))[:,None];kk_=np.zeros_like(W);kk_[:,IX['kok']]=1;W=W*(1-kw_)+kk_*kw_
    ang=np.arctan2(P[:,0],P[:,2]);n1=noise(P,.05,3);n2=noise(P,.022,5)
    dsp=.0045+n1*.0016+n2*.0007*arm
    dsp+=(.0062*np.exp(-((dh-.070)/.030)**2) if EL_ else .011*np.exp(-((dh-.092)/.034)**2))*(1+.35*np.sin(ang*9+n1*2))-.0035*(1-ss(.045,.062,dh))
    dsp+=.0058*np.exp(-((dc-.088)/.026)**2)*(1+.4*n2)-.0012*(1-ss(.05,.062,dc))
    dsp+=.0035*(1-ss(.03,.045,dn))
    for s in'LR':# dirsek ve koltukaltı kırışıkları
        e=jo['on'+s];ax=unit(jo['el'+s]-jo['ko'+s]);t=(P-e)@ax;dsp+=(.0030*np.sin(t/.0105+n1*2.2)*np.exp(-(t/.045)**2)+.0018*np.sin(t/.016+1+n1*2)*np.exp(-((t+.12)/.05)**2))*(arm>.5)
    P=P+N*dsp[:,None];
    # kenarlara iç dudak
    P=list(P);W=list(W);U=list(U);uv1={}
    for f in F:
        for a in f:uv1.setdefault(a[0],a[1])
    F=list(F);Pn=np.array(P);Nn=normals(Pn,trif(F));ek=[]
    for l in L:
        nb={a:[] for a in l}
        for f in F:
            for a in f:
                if a[0] in nb:nb[a[0]]+=[b[0] for b in f]
        ins={a:unit(Pn[nb[a]].mean(0)-Pn[a]) for a in l};R0=[]
        for r_,(kk,ii) in enumerate(((.0035,-.0005),(.0055,.018))):
            R1=[]
            for a in l:P.append(Pn[a]-Nn[a]*kk+ins[a]*ii);W.append(W[a]);U.append(U[uv1[a]]);R1.append((len(P)-1,len(U)-1));ek.append(a)
            R0.append(R1)
        n=len(l)
        for i in range(n):
            a,b=l[i],l[(i+1)%n];A=(a,uv1[a]);B=(b,uv1[b]);F.append([B,A,R0[0][i],R0[0][(i+1)%n]]);F.append([R0[0][(i+1)%n],R0[0][i],R0[1][i],R0[1][(i+1)%n]])
    P=np.array(P);W=np.array(W);U=np.array(U);nk=len(P)-len(ek);ext=lambda a:np.r_[a,a[np.array(ek)]]
    rib=np.max([1-(ss(.038,.043,dh) if EL_ else ss(.050,.056,dh)),1-ss(.052,.058,dc),1-ss(.030,.035,dn)],0);rib=ext(rib);aodk=ext(np.zeros(nk));aodk[nk:]=1
    # örgü koordinatı (cm): ada merkezine göre
    KU=np.zeros((len(U),2));isl=np.where(U[:,0]<.36,0,np.where(U[:,0]<.708,1,np.where(U[:,1]>.5,2,3)));cen=[.1695,.5605,.824,.880];S=176.2
    for i in range(4):KU[isl==i]=np.c_[(U[isl==i][:,0]-cen[i])*S,U[isl==i][:,1]*S]
    pk=Parca(P,U,F,W);sl=(isl[pk.su]>=2).astype(float);KK=KU[pk.su]
    if EL_:KK=KK+np.c_[0*sl,ext(dy)[pk.src]*100*(1-sl)]
    pk.ex=dict(kn=b64(np.round((KK+[40,0])*256).clip(0,65535).astype('<u2')),mk=b64(np.c_[u8(rib[pk.src]),u8(aodk[pk.src]),u8(sl),u8(0*sl)]))
    out['kazak']=paket(pk);hemY=P[hem][:,1].mean()
    if not EL_:
        # --- kot
        PJ,FJ2,WJ=comp(FJ,X,XW);PJ,UJ,FJ2,WJ=subdiv(PJ,FJ2,ot,WJ,1);TJ=trif(FJ2);NJ=normals(PJ,TJ)
        # kemer altında kalanları at, kazaktan taşmasın
        PJ=PJ-NJ*(.006*ss(hemY-.02,hemY+.03,PJ[:,1]))[:,None];FJ2=[f for f in FJ2 if min(PJ[a[0]][1] for a in f)<hemY+.05]
        LJ=[l for l in loops(FJ2) if PJ[l][:,1].mean()<.3];P2=list(PJ);W2=list(WJ);U2=list(UJ);uv1={a[0]:a[1] for f in FJ2 for a in f}
        for l in LJ:# paça kalınlığı
            n=len(l);R1=[]
            for a in l:P2.append(PJ[a]-NJ[a]*.004+[0,.012,0]);W2.append(WJ[a]);U2.append(UJ[uv1[a]]);R1.append((len(P2)-1,len(U2)-1))
            for i in range(n):FJ2.append([(l[(i+1)%n],uv1[l[(i+1)%n]]),(l[i],uv1[l[i]]),R1[i],R1[(i+1)%n]])
        pj=Parca(np.array(P2),np.array(U2),FJ2,np.array(W2));out['kot']=paket(pj,KOTUV);print('  kot uv',pj.U.min(0).round(3),pj.U.max(0).round(3),'kemer y',round(hemY,3))
    else:
        # çorap: gövdenin bacakları, hafif kalınlıkla
        ba_=W0[:,[IX[a_+s] for s in'LR' for a_ in('ba','al','ay')]+[IX['kok']]].sum(1);NBv=normals(V,trif([f for f,g in zip(BF,BG) if g=='body']));CF=[f for f,g in zip(BF,BG) if g=='body' and all(ba_[a_[0]]>.6 and .045<V[a_[0],1]<.905 for a_ in f)]
        u_=sorted({a_[0] for f in CF for a_ in f});m_={a_:i for i,a_ in enumerate(u_)};Pc=V[u_]+NBv[u_]*(.0012-.0140*ss(.55,.70,V[u_,1])-.0080*ss(.70,.82,V[u_,1]))[:,None];Fc=[[(m_[a_[0]],m_[a_[0]]) for a_ in f] for f in CF];Wc=yarim(W0)[u_];Uc=np.zeros((len(u_),2))
        for i_,p_ in enumerate(Pc):# çorap ilmeği: bacak ekseni çevresinde yay, boyca yükseklik (cm)
            s_y='L' if p_[0]>0 else 'R';A1,B1_=jo['ba'+s_y],jo['al'+s_y];C1=jo['ay'+s_y];ax_=np.array([np.interp(p_[1],[C1[1],B1_[1],A1[1]],[q_[j_] for q_ in(C1,B1_,A1)]) for j_ in(0,2)]);an_=np.arctan2(p_[0]-ax_[0],p_[2]-ax_[1]);Uc[i_]=an_/(2*np.pi),p_[1]
        # arka dikiş: açı sarmasın
        F3=[];U3=list(Uc);ek_={}
        for f in Fc:
            a_=[Uc[q_[0],0] for q_ in f]
            if max(a_)-min(a_)>.5:
                g_=[]
                for q_ in f:
                    if Uc[q_[0],0]<0:
                        if q_[0] not in ek_:ek_[q_[0]]=len(U3);U3.append(Uc[q_[0]]+[1,0])
                        g_.append((q_[0],ek_[q_[0]]))
                    else:g_.append(q_)
                F3.append(g_)
            else:F3.append(f)
        pj=Parca(Pc,np.array(U3),F3,Wc);pj.ex=dict(kn=b64(np.round((pj.U*[1,1]+[.5,0])*[40000,60000]).clip(0,65535).astype('<u2')));pj.U=np.zeros_like(pj.U);out['corap']=paket(pj)
        ET=EG.etek_dinlenme(GV);out['etek']=dict(M=ET.shape[1],K=ET.shape[0],p=np.round(ET,4).ravel().tolist());nk_,nm_=ET.shape[:2]
        class Bos:pass
        eb=Bos();rr=np.concatenate([ET,ET[:,:1]],1);eb.P=rr.reshape(-1,3);eb.I=EG.izgara(nk_,nm_+1);golge_ek=[eb];print('  etek kemer',ET[0,:,0].max().round(3),'uç',ET[-1,:,0].max().round(3),'uç y',ET[-1,0,1].round(3),'çorap',len(pj.P))
    # --- ayakkabı
    pa=Parca(fitm(cs),st,sf,wfit(cs));pa.P[:,1]=np.maximum(pa.P[:,1],0);out['ayak']=paket(pa)
    # --- baş, boyun, eller
    hd=W0[:,IX['bas']]+W0[:,IX['boy']];nl=P[neck];ny,nc=nl[:,1].min(),nl.mean(0);bq=[(f,i) for i,(f,g) in enumerate(zip(BF,BG)) if g=='body']
    def ic(f):
        u=np.mean([BT[a[1]] for a in f],0);return .74<u[0]<.94 and u[1]<.142
    H=[f for f,_ in bq if not ic(f) and all((hd[a[0]]>.5 or (V[a[0],1]>ny-.05 and np.hypot(V[a[0],0]-nc[0],V[a[0],2]-nc[2])<.115)) and W0[a[0]][[IX['koL'],IX['koR']]].sum()<.2 for a in f)]
    B=V.copy();TB=trif([f for f,_ in bq]);NB=normals(V,TB)
    kdN=cKDTree(P[neck]);dN,_=kdN.query(V);al=ss(ny+.012,ny-.03,V[:,1])*(hd<.98);B-=NB*(.006*al)[:,None]
    u=sorted({a[0] for f in H for a in f});m={a:i for i,a in enumerate(u)};HF=[[(m[a[0]],a[1]) for a in f] for f in H];ph=Parca(B[u],BT,HF,yarim(W0)[u],N=NB[u])
    # yüz hareketleri
    mo={}
    def hedef(l):
        D=np.zeros_like(V)
        for k_,v_ in l:
            Z=np.zeros_like(BV);tg(Z,E+k_,v_);D+=Z*.1
        return D
    MO=dict(kirp=[('eye-left-closure',1),('eye-right-closure',1)],gul=[('mouth-corner-puller',.62),('eye-left-slit',.28 if c['sex']=='male' else .09),('eye-right-slit',.28 if c['sex']=='male' else .09),('mouth-retraction',.18)],kas=[('eyebrows-left-up',.8),('eyebrows-right-up',.8)])
    ce=clo(VE+'eyelashes/eyelashes02/eyelashes02.mhclo');_,et,ef,_=obj(VE+'eyelashes/eyelashes02/eyelashes02.obj');EL=fitm(ce);pe=Parca(EL,et,ef,wfit(ce));pe.golgesiz=1
    for nm,l in MO.items():
        D=hedef(l);d=D[u][ph.src];i=np.where(np.abs(d).max(1)>4e-5)[0];de=(D[ce['v']]*ce['w'][:,:,None]).sum(1)[pe.src];mo[nm]=dict(i=b64(i.astype('<u2')),d=b64(np.round(d[i]*1e6/2).clip(-32767,32767).astype('<i2')),k=b64(np.round(de*1e6/2).clip(-32767,32767).astype('<i2')));print('  yüz',nm,len(i),'en çok mm',(np.abs(d).max()*1000).round(2))
    out['mor']=mo;TX=atlas(ad,c,V);ph.U=TX(ph.U);ph.tenmi=1
    if c.get('giysi')=='etek':dd=ph.P-c['_kafa'].c;sa,se=ES.sinir(c['_kafa']);ph.sacdip=ss(-17.,-4.,np.degrees(np.arcsin(dd[:,1]/np.linalg.norm(dd,axis=1)))-np.interp(np.degrees(np.arctan2(np.abs(dd[:,0]),dd[:,2])),sa,se))
    out['yuz']=paket(ph);out['kirpik']=paket(pe)
    for s in'LR':
        h=W0[:,[i for k_,i in IX.items() if k_.endswith(s) and (k_.startswith('p') and k_[1].isdigit() or k_=='el'+s)]].sum(1);cz=[l for l in cuf if (P[l][:,0].mean()>0)==(s=='L')][0];ax=unit(jo['el'+s]-jo['on'+s]);c0=(P[cz].mean(0)-jo['on'+s])@ax
        K=[f for f,_ in bq if np.mean([(V[a[0]]-jo['on'+s])@ax for a in f])>c0-.035 and np.mean([W0[a[0]][[IX['on'+s],IX['ob'+s]]].sum()+h[a[0]] for a in f])>.9]
        u_=sorted({a[0] for f in K for a in f});m_={a:i for i,a in enumerate(u_)};p_=Parca(V[u_],BT,[[(m_[a[0]],a[1]) for a in f] for f in K],W0[u_],N=NB[u_]);p_.U=TX(p_.U);out['el'+s]=paket(p_)
    # --- gözler
    ey={}
    for s,g in(('L','helper-l-eye'),('R','helper-r-eye')):
        vi=sorted({a[0] for f,gg in zip(BF,BG) if gg==g for a in f});q=V[vi];A=np.c_[2*q,np.ones(len(q))];x=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0];ey[s]=[*x[:3].round(5).tolist(),round(float(np.sqrt(x[3]+(x[:3]**2).sum())),5)]
    out['goz']=ey;print('  göz',ey)
    # --- saç
    ykP=ykF=None
    if EL_:ykP,ykF=elif_basi(ad,c,V,jo,out,P,F,W,neck,nk)
    else:SACY(ad,c,V,fitm,jo,out,HW0=len(BN))
    # --- çapraz askı ve çanta: gövde kesitinden gergin geçer
    to=np.array([1 if all(isl[a[1]]<2 for a in f) else 0 for f in F],bool);TT=trif([f for f,k_ in zip(F,to) if k_ and all(a[0]<nk for a in f)]);kP=P
    if EL_:TT=np.r_[TT,ykF+len(kP)];kP=np.r_[kP,ykP]
    A_=np.array([-(jo['koL'][0]*.60),0,0]);sh=kP[np.unique(TT)];A_[1]=sh[np.abs(sh[:,0]-A_[0])<.012][:,1].max();yk=.938 if EL_ else jo['kok'][1]+.045;B_=np.array([sh[np.abs(sh[:,1]-yk)<.012][:,0].max(),yk,0]);e1=unit(B_-A_);e2=np.array([0,0,1.]);nn=np.cross(e1,e2)
    def kesit(o,NS=90):
        d=(kP-A_)@nn-o;pts=[]
        for a,b in((0,1),(1,2),(2,0)):
            i,j=TT[:,a],TT[:,b];m_=(d[i]*d[j])<0;w_=(d[i]/(d[i]-d[j]+1e-12))[m_][:,None];pts.append(kP[i][m_]*(1-w_)+kP[j][m_]*w_)
        q=np.concatenate(pts);q2=np.c_[(q-A_)@e1,(q-A_)@e2];h=ConvexHull(q2);c_=q2[h.vertices];c_=np.r_[c_,c_[:1]]
        for _ in range(2):c_=np.r_[(c_[:-1]*.75+c_[1:]*.25),(c_[:-1]*.25+c_[1:]*.75)].reshape(2,-1,2).transpose(1,0,2).reshape(-1,2);c_=np.r_[c_,c_[:1]]
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c_,axis=0),axis=1))];k0=np.argmin(c_[:-1,0]);c_=np.r_[c_[k0:-1],c_[:k0+1]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c_,axis=0),axis=1))];r_=np.linspace(0,s[-1],NS+1)
        return np.c_[np.interp(r_,s,c_[:,0]),np.interp(r_,s,c_[:,1])],s[-1]
    hw=.0165;rows=[];
    for o in(-hw,0,hw):
        k_,len_=kesit(o);
        if k_[5,1]<k_[0,1]:k_=k_[::-1]
        rows.append(A_+nn*o+k_[:,:1]*e1+k_[:,1:]*e2)
    rows=np.array(rows);cm=rows[1].mean(0);nrm=np.zeros_like(rows)
    tg_=np.roll(rows,-1,1)-np.roll(rows,1,1);tg_[:,0]=tg_[:,-1]=rows[:,1]-rows[:,-2];nrm=np.cross(tg_,nn);nrm=unit(nrm);nrm*=np.sign(((rows-cm)*nrm).sum(-1,keepdims=True))
    SP=[];SU=[];SF=[];NS=rows.shape[1];kes=np.zeros(NS,bool);hal=np.zeros(NS)
    if EL_:# askı çantanın iki halkasına bağlanır
        i_=np.argmax((rows[1]-A_)@e1);pb_=rows[1,i_].copy();ou_=unit(np.array([1.,0,-.12]));fw_=unit(np.cross([0,1,0],ou_))*-1;fw_=fw_ if fw_[2]>0 else -fw_;cb_=pb_+ou_*.060+[0,-.074,-.018];s0=np.r_[0,np.cumsum(np.linalg.norm(np.diff(rows[1],axis=0),axis=1))]
        for sg in(-1,1):
            q_=np.arange(i_,NS) if (rows[1,min(NS-1,i_+6),2]-pb_[2])*sg>0 else np.arange(i_,-1,-1);hk=cb_+fw_*(.135+.004)*sg+np.array([0,.075,0])-ou_*.006;m1=rows[1,q_];hi=int(np.argmax(m1[:,1]>hk[1]+.105));lo=int(np.argmax(m1[:,1]>hk[1]+.012)) if m1[0,1]<hk[1]+.012 else 1;lo=max(1,min(lo,hi-4));w_=np.zeros(len(q_));w_[lo:hi+1]=ss(0,1,np.linspace(1,0,hi-lo+1));kes[q_[:lo]]=1;hal[q_]=np.maximum(hal[q_],np.where(np.arange(len(q_))>=lo,w_,0));dk=np.array([[fw_*.0165*z_ for z_ in(-1,0,1)]]).reshape(3,3)
            yon_=np.sign((rows[2,q_[lo+2]]-rows[0,q_[lo+2]])@fw_)
            for j_,z_ in enumerate(q_):
                if w_[j_]>0:
                    b_=hk+np.array([0,.012*(1-w_[j_]),0]);rows[:,z_]=mix_(rows[:,z_],b_+dk*yon_,w_[j_]);nrm[:,z_]=unit(mix_(nrm[:,z_],ou_,w_[j_]))
    for i in range(NS):
        for o,h_ in((-1.06,-.003),(-1.,.0034),(-.5,.0046),(0,.0048),(.5,.0046),(1.,.0034),(1.06,-.003)):
            a=(o+1)/2;l_,m_,r_=rows[0,i],rows[1,i],rows[2,i];p_=(l_+(m_-l_)*(o+1)) if o<=0 else (m_+(r_-m_)*o);n_=unit(nrm[0,i]*(1-a)+nrm[2,i]*a);SP.append(p_+n_*(h_+.0045));SU.append((i/(NS-1),(o+1.06)/2.12))
    for i in range(NS-1):
        if kes[i] or kes[i+1]:continue
        for j in range(6):a=i*7+j;SF.append([(a,a),(a+1,a+1),(a+8,a+8),(a+7,a+7)])
    SP=np.array(SP);kd=cKDTree(kP[:nk]);tors=arm<.25;kd=cKDTree(kP[:nk][tors]);_,q=kd.query(SP,k=5);SW=W[:nk][tors][q].mean(1)
    for s in'LR':
        for a in('ko','ds','on','ob'):SW[:,IX[a+s]]=0
    SW/=SW.sum(1)[:,None]
    if EL_:h_=np.repeat(hal,7)[:,None];cn_=np.zeros_like(SW);cn_[:,IX['can']]=1;SW=SW*(1-h_)+cn_*h_
    vol=lambda P_,F_:np.einsum('ij,ij->',P_[F_[:,0]]-P_.mean(0),np.cross(P_[F_[:,1]]-P_.mean(0),P_[F_[:,2]]-P_.mean(0)))
    if vol(SP,trif(SF))<0:SF=[f[::-1] for f in SF]
    # çanta
    pb=pb_ if EL_ else rows[1,np.argmax((rows[1]-A_)@e1)].copy();ou=unit(np.array([1.,0,-.12]));fw=unit(np.cross([0,1,0],ou))*-1
    if fw[2]<0:fw=-fw
    up=np.array([0,1.,0]);jo['can']=pb+[0,.02,0];D=np.array([.135,.105,.036]);cb=pb+ou*(.060 if EL_ else .046)+[0,-.074 if EL_ else -.062,-.018]
    CP=[];CF=[];CC=[];CU=[]
    def yonle(a):
        T_=trif(CF[a:]);P_=np.array(CP)
        if np.einsum('ij,ij->',P_[T_[:,0]]-P_[T_[:,0]].mean(0),np.cross(P_[T_[:,1]]-P_[T_[:,0]].mean(0),P_[T_[:,2]]-P_[T_[:,0]].mean(0)))<0:CF[a:]=[f[::-1] for f in CF[a:]]
    def kutu(c0,D,r,col,nx=8,ny=7,nz=4,bel=0,fr=None,uv=0):
        ax=(fw,up,ou) if fr is None else fr;b=len(CP);f0_=len(CF)
        for d in range(3):
            for sg in(-1,1):
                a,b_=[(1,2),(2,0),(0,1)][d];na,nb_=[(ny,nz),(nz,nx),(nx,ny)][d];st_=len(CP)
                for i in range(na+1):
                    for j in range(nb_+1):
                        q=np.zeros(3);q[d]=sg;q[a]=-1+2*i/na;q[b_]=-1+2*j/nb_;p=q*D;in_=np.clip(p,-(D-r),D-r);dl=p-in_;l=np.linalg.norm(dl);p=in_+(dl/l*r if l>1e-9 else 0)
                        if bel:p[2]+=bel*(1-(p[0]/D[0])**2)*(1-(p[1]/D[1])**2)*(1 if p[2]>0 else .2)
                        CP.append(c0+ax[0]*p[0]+ax[1]*p[1]+ax[2]*p[2]);CC.append(col);CU.append((p[0]*10+.5*0+uv,p[1]*10))
                for i in range(na):
                    for j in range(nb_):
                        q=[st_+i*(nb_+1)+j,st_+(i+1)*(nb_+1)+j,st_+(i+1)*(nb_+1)+j+1,st_+i*(nb_+1)+j+1];CF.append([(x,x) for x in(q if sg>0 else q[::-1])])
        yonle(f0_)
    KA,KO,PI=(.30,.155,.080),(.21,.105,.055),(.78,.56,.24)
    kutu(cb,D,.024,KA,10,8,5,bel=.012)
    # kapak: üstten öne sarkar
    n0=12;m0=16;st_=len(CP);f0_=len(CF);H_=D[1]*2*.66
    for lay in(0,1):
        for i in range(m0+1):
            s_=i/m0;L1=.075;tot=L1+H_;d_=s_*tot
            for j in range(n0+1):
                x_=-1+2*j/n0;wd=D[0]*1.025
                if d_<L1:th=d_/L1*np.pi/2;y_=D[1]+.004+np.cos(np.pi/2-th)*0+(.006*np.sin(th)) ;z_=-D[2]+d_/L1*(2*D[2])
                else:y_=D[1]+.004-(d_-L1);z_=D[2]+.004+.014*(1-x_**2)*(1-((y_)/D[1])**2)
                rnd=max(0,(d_-L1-H_+.045)/.045);xx=x_*(wd-.045*(1-np.sqrt(max(0,1-rnd**2))));zz=z_+(.0045 if lay==0 else .0005)
                yk_=min(max(d_-L1+.02,0)/.04,1);yy=y_+(.0045*(1-yk_) if lay==0 else 0)-.012*max(0,1-abs(d_-L1)/.02)*.5
                CP.append(cb+fw*xx+up*yy+ou*zz);CC.append(KA if i<m0-0 else KO);CU.append((xx*10,yy*10))
        for i in range(m0):
            for j in range(n0):
                a=st_+lay*(m0+1)*(n0+1)+i*(n0+1)+j;q=[a,a+1,a+n0+2,a+n0+1];CF.append([(x,x) for x in(q if lay==0 else q[::-1])])
    e_=[(i,0) for i in range(m0+1)]+[(m0,j) for j in range(1,n0+1)]+[(i,n0) for i in range(m0-1,-1,-1)];id_=lambda l,i,j:st_+l*(m0+1)*(n0+1)+i*(n0+1)+j
    for a,b in zip(e_[:-1],e_[1:]):CF.append([(x,x) for x in(id_(0,*a),id_(0,*b),id_(1,*b),id_(1,*a))])
    yonle(f0_)
    for sx in(-.55,.55):# kayış ve tokalar
        kutu(cb+fw*D[0]*sx+up*(-.030)+ou*(D[2]+.0165),np.array([.0095,.048,.0022]),.0018,KO,2,6,1);kutu(cb+fw*D[0]*sx+up*(-.052)+ou*(D[2]+.0195),np.array([.0145,.0105,.0020]),.0018,PI,3,2,1);kutu(cb+fw*D[0]*sx+up*(-.052)+ou*(D[2]+.0216),np.array([.0085,.0052,.0014]),.0010,KO,2,2,1)
    for sz in(-1,1):# askı halkaları
        kutu(cb+fw*(D[0]+.004)*sz+up*(D[1]*.62)+ou*(-.006),np.array([.0035,.030,.013]),.003,KO,1,4,2)
    bw=[]
    for g_,Rb,rb,kb in out.pop('_bant',[]):
        st_=len(CP)
        for i in range(25):
            for j in range(11):a_=i/24*2*np.pi;b_=j/10*2*np.pi;bz=rb*(1+.10*np.sin(a_*9)+.06*np.sin(a_*17+1));q=Rb+np.cos(b_)*bz*.8;CP.append(g_+np.array([np.sin(a_)*q,np.sin(b_)*bz*1.35,np.cos(a_)*q*.86]));CC.append((.46,.060,.030));CU.append((0,0));bw.append((len(CP)-1,kb))
        f0_=len(CF)
        for i in range(24):
            for j in range(10):a=st_+i*11+j;CF.append([(x,x) for x in(a,a+11,a+12,a+1)])
        yonle(f0_)
    CP=np.array(CP);CT=trif(CF);CN=normals(CP,CT);CW=np.zeros((len(CP),len(BN)));CW[:,IX['can']]=1
    for i,k in bw:CW[i]=0;CW[i,k]=1
    n0_=len(SP);AP=np.r_[SP,CP];AF=[*SF,*[[(a[0]+n0_,a[1]+n0_) for a in f] for f in CF]];AU=np.r_[np.array(SU)*[0,1],np.array(CU)*0+.5];AC=np.r_[np.tile(KO,(n0_,1)),np.array(CC)]
    pc=Parca(AP,AU,AF,np.r_[SW,CW]);sr=pc.src;st1=np.r_[np.c_[np.array(SU)[:,0]*len_/.0085,np.array(SU)[:,1]],np.zeros((len(CP),2))-1];pc.U=np.zeros((len(sr),2));CC2=(AC[sr]);CC2=np.where(CC2<=.0031308,CC2*12.92,1.055*CC2**(1/2.4)-.055)*0+AC[sr]
    pc.ex=dict(col=b64(np.c_[u8(np.sqrt(CC2)),u8(np.where(sr<n0_,1,0))]),dik=b64(np.round(np.c_[np.where(sr<n0_,st1[sr][:,0],0)*64,np.where(sr<n0_,st1[sr][:,1],.5)*65535]).clip(0,65535).astype('<u2')));out['canta']=paket(pc)
    # --- iskelet, el çerçevesi
    for k_ in('s1','s2','s3'):jo.setdefault(k_,jo['bas']+[0,-.05,-.08])
    out['kemik']=[[k_,IX[PARN[k_]] if PARN[k_] else -1,*np.round(jo[k_],5).tolist()] for k_ in BN]
    w0=J('wrist.R');mc=[J(f'finger{i}-1.R') for i in(2,3,4,5)];z=unit(mc[1]-w0);y=-np.cross(mc[0]-w0,mc[3]-w0);y=unit(y-z*(y@z));x=np.cross(y,z);out['elM']=np.round(np.c_[x,y,z],5).ravel().tolist();out['elB']=round(float(np.linalg.norm(J('finger3-3.R','tail')-w0)/np.linalg.norm([-.0101,-.04129,.18703])),4)
    out['uc']={s:J('foot.'+s,'tail').round(4).tolist() for s in'LR'};out['parmak']={s:np.round(J(f'toe1-2.{s}','tail'),4).tolist() for s in'LR'}
    if EL_:# örgünün omuzdan öne düştüğü ikinci duruş
        out['omuz']=ES.omuz(out.pop('_orgu'),[(p.P,p.I,p.N) for d,p in PAR if any(d is out.get(q) for q in('kazak','yuz','canta'))]+[(ykP,ykF,out.pop('_yakaN'))])
    ao_hesapla(ek=golge_ek if EL_ else (),yaka=(ykP,ykF) if EL_ else None)
    for d_,p_ in PAR:paketle(p_,d_,p_.uvbox)
    json.dump(out,open(CIK+ad+'.json','w'),separators=(',',':'));tt=sum(len(base64.b64decode(v['idx']))//6 for v in out.values() if isinstance(v,dict) and 'idx' in v);print(ad,'boy',out['boy'],'üçgen',tt,'KB',os.path.getsize(CIK+ad+'.json')//1024,'el oranı',out['elB'],'süre',round(time.time()-t0,1));print({k_:(v['n']) for k_,v in out.items() if isinstance(v,dict) and 'n' in v})
from scipy.ndimage import gaussian_filter as gf
def sac_doku(im,box,size,renk,k=.75):
    """pişmiş ışığı düzle, tek renge getir, teli koru"""
    n=im.size[0];x0,y0,x1,y1=box;a=np.asarray(im.crop((int(x0*n),int((1-y1)*n),int(x1*n),int((1-y0)*n))).resize(size,Image.LANCZOS)).astype(np.float32)/255;al=a[...,3:];g=a[...,:3]@np.array([.35,.5,.15],np.float32)
    w=al[...,0]+1e-3;b=gf(g*w,14)/gf(w,14);d=np.clip((g+.012)/(b+.012),.52,2.0)**.95;o=np.array(renk,np.float32)*d[...,None]*(1-.18*np.clip(1-d,0,1)[...,None]*np.array([0,.4,.8]));o=np.clip(o,0,1)
    return np.concatenate([o,al],2)
def tel_yonu(P,F,U,at,ref,yum=6):
    g=at[...,:3].mean(2)*at[...,3];gx=gf(g,1.2,order=(0,1));gy=gf(g,1.2,order=(1,0));a,b,c=gf(gx*gx,6),gf(gx*gy,6),gf(gy*gy,6);ph=.5*np.arctan2(2*b,a-c)+np.pi/2;H_,W_=g.shape;T=np.zeros_like(P)
    vf=np.zeros((len(F),3));wf=np.zeros(len(F))
    for i,f in enumerate(F):
        p=P[[q[0] for q in f]];u=U[[q[1] for q in f]];e1,e2=p[1]-p[0],p[2]-p[0];d1,d2=u[1]-u[0],u[2]-u[0];D=d1[0]*d2[1]-d1[1]*d2[0]
        if abs(D)<1e-10:continue
        pu,pv=(e1*d2[1]-e2*d1[1])/D,(e2*d1[0]-e1*d2[0])/D;m=u.mean(0);t=ph[min(H_-1,max(0,int((1-m[1])*H_))),min(W_-1,max(0,int(m[0]*W_)))];v=unit(pu*np.cos(t)/W_-pv*np.sin(t)/H_);w=np.linalg.norm(np.cross(e1,e2));vf[i]=v;wf[i]=w
    from collections import deque
    ed={}
    for i,f in enumerate(F):
        for k in range(len(f)):a_,b_=f[k][0],f[(k+1)%len(f)][0];ed.setdefault((min(a_,b_),max(a_,b_)),[]).append(i)
    nb=[[] for _ in F]
    for l in ed.values():
        for x in l:
            for y in l:
                if x!=y:nb[x].append(y)
    seen=np.zeros(len(F),bool);cen=np.array([P[[q[0] for q in f]].mean(0) for f in F])
    for s0 in np.argsort(cen[:,1]):
        if seen[s0] or wf[s0]==0:continue
        comp=[s0];seen[s0]=1;dq=deque([s0])
        while dq:
            x=dq.popleft()
            for y in nb[x]:
                if not seen[y] and wf[y]>0:
                    if vf[y]@vf[x]<0:vf[y]*=-1
                    seen[y]=1;dq.append(y);comp.append(y)
        c=np.array(comp)
        if sum((vf[i]@ref(cen[i]))*wf[i] for i in c)<0:vf[c]*=-1
    for _ in range(yum):
        o=vf*wf[:,None]
        for i in range(len(F)):
            for j in nb[i]:o[i]+=vf[j]*wf[j]*(1 if vf[j]@vf[i]>0 else -1)
        vf=unit(o)
    for i,f in enumerate(F):
        for q in f:T[q[0]]+=vf[i]*wf[i]
    return unit(T)
def SACY(ad,c,V,fitm,jo,out,HW0):
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    bq=[f for f,g in zip(BF,BG) if g=='body'];hd=W0[:,IX['bas']]+W0[:,IX['boy']];kul=lambda f:(lambda m:.812<m[0]<.884 and (abs(m[1]-.633)<.036 or abs(m[1]-.341)<.036))(np.mean([BT[a[1]] for a in f],0));hf=[f for f in bq if all(hd[a[0]]>.3 for a in f) and not kul(f)];TB=trif(hf);bv=BVHTree.FromPolygons(V.tolist(),TB.tolist());hc=V[:13380][W0[:13380,IX['bas']]>.9].mean(0)
    def R_(th,y,zc):
        d=np.array([np.sin(th),0,np.cos(th)]);o=np.array([0,y,zc])+d*.5;h=bv.ray_cast(Vector(o),Vector(-d),.5);return .5-h[3] if h[3] is not None else 0
    def kenar(P,F,lim=.005,gen=.022,secim=None):# saç kenarı tene yaslanır
        L=[a for l in loops(F) for a in l if len(l)>8 and (secim is None or secim(P[a]))]
        if not L:return P
        d,_=cKDTree(P[L]).query(P);w=1-ss(.0,gen,d);Q=P.copy()
        for i in np.where(w>.01)[0]:
            v=P[i]-hc;l=np.linalg.norm(v);v=v/l;h=bv.ray_cast(Vector(hc+v*.5),Vector(-v),.5)
            if h[3] is None:continue
            R3=.5-h[3];o=l-R3;Q[i]=hc+v*(R3+max(o*(1-w[i])+min(o,lim)*w[i],.0018))
        return Q
    im=lambda h:Image.open(VE+f'hair/{h}/{h}_diffuse.png').convert('RGBA');W=np.zeros;ren=c['sacr']
    if c['sac']=='orgu':
        at=np.zeros((1024,1024,4),np.float32);B1=(0,.40,.615,1);B2=(.30,.18,1,1);at[:,:512]=sac_doku(im('long01'),B1,(512,1024),ren);at[:,512:]=sac_doku(im('braid01'),B2,(512,1024),ren)
        mp=lambda u,b,x0:np.c_[x0+(u[:,0]-b[0])/(b[2]-b[0])*.5,(u[:,1]-b[1])/(b[3]-b[1])]
        # örgü
        ch=clo(VE+'hair/braid01/braid01.mhclo');_,ht,hff,_=obj(VE+'hair/braid01/braid01.obj');HP=fitm(ch);ic=lambda f:(lambda m:(m[0]>.395 and m[1]>.38) or (.31<m[0]<.58 and .20<m[1]<.32) or(.61<m[0]<.81 and .28<m[1]<.37))(np.mean([ht[a[1]] for a in f],0))
        F2=[f for f in hff if ic(f)];u=sorted({a[0] for f in F2 for a in f});m={a:i for i,a in enumerate(u)};P2=HP[u];F2=[[(m[a[0]],a[1]) for a in f] for f in F2];U2=mp(ht,B2,.5);yt=P2[:,1].max();top=P2[P2[:,1]>yt-.02].mean(0);print('  örgü tepe',top.round(3),'dip',P2[:,1].min().round(3),'göz y',out['goz']['L'][1],'baş',jo['bas'].round(3),'boyun',jo['boy'].round(3))
        # ön ve yanlar
        cl=clo(VE+'hair/long01/long01.mhclo');_,lt,lf,_=obj(VE+'hair/long01/long01.obj');LP=fitm(cl);F1=[f for f in lf if np.mean([lt[a[1]][0] for a in f])<.62];u=sorted({a[0] for f in F1 for a in f});m={a:i for i,a in enumerate(u)};F1=[[(m[a[0]],a[1]) for a in f] for f in F1];P1=LP[u]
        yG=top[1]-.016;F1=[f for f in F1 if max(P1[a[0]][1] for a in f)>yG-.02];u=sorted({a[0] for f in F1 for a in f});m={a:i for i,a in enumerate(u)};F1=[[(m[a[0]],a[1]) for a in f] for f in F1];P1=P1[u]
        P1,U1,F1,_=subdiv(P1,F1,lt,np.ones((len(P1),len(BN)))/len(BN),1);U1=np.c_[np.clip(U1[:,0],0,.612),U1[:,1]];U1=mp(U1,B1,0.)
        yT=out['goz']['L'][1]+.030;zc=lambda y:np.interp(y,[jo['boy'][1],jo['bas'][1],hc[1]],[jo['boy'][2],jo['bas'][2]+.01,hc[2]]);Q=P1.copy()
        for i,p in enumerate(P1):
            y=max(p[1],yG);z=zc(y);th=np.arctan2(p[0],p[2]-z);r=np.hypot(p[0],p[2]-z);t=float(ss(yT,yG,y));o=np.clip(r-R_(th,y,z),.003,.017);t2=min(1,t*1.10)**.80;s_=np.sign(th) if abs(th)>1e-6 else 1.;tn=s_*(abs(th)+(np.pi-abs(th))*t2)
            kn=float(ss(.55,1.5,abs(th)-.55*(1-t)));rn=max(R_(tn,y,z),.02)+o*(.35+.65*kn)*(1-.55*t)+.0030+.012*t*t*t;q=np.array([np.sin(tn)*rn,y,z+np.cos(tn)*rn]);k=float(ss(.66,.97,t));g=np.array([top[0],y,top[2]]);dq_=q-g;l_=np.hypot(dq_[0],dq_[2])+1e-9;q=q*(1-k)+(g+dq_*min(1,.0175/l_)*np.array([1,0,.85]))*k;wt=float(ss(yT+.012,yT+.050,p[1]));Q[i]=q*(1-wt)+p*wt
        Q=kenar(Q,F1,.003,.030,lambda p:p[1]>yG+.03 and p[1]<yT+.045)
        yb0=yG+.008;kb_=1-ss(.0,.030,yb0+.012-P2[:,1]);c0=np.array([top[0],0,top[2]]);dd=(P2-c0)*[1,0,1];ll=np.hypot(dd[:,0],dd[:,2])+1e-9;P2=P2-dd*(kb_*(1-np.minimum(1,.0165/ll)))[:,None];P2[:,1]=np.minimum(P2[:,1],yb0+.004)
        P=np.r_[Q,P2];U=np.r_[U1,U2];F=[*F1,*[[(a[0]+len(Q),a[1]+len(U1)) for a in f] for f in F2]];n1=len(Q)
        W=np.zeros((len(P),len(BN)));W[:,IX['bas']]=1;yb=yG+.004;y1=P2[:,1].min();le=yb-y1;t=np.clip((yb-P[:,1])/le,0,1);t[:n1]=0;ys=np.linspace(yb-.01,y1+.01,9);cx=np.array([P2[np.abs(P2[:,1]-y)<.022][:,[0,2]].mean(0) for y in ys])
        for i,a in enumerate((.02,.34,.67)):jo[f's{i+1}']=np.array([np.interp(a,np.linspace(0,1,9),cx[:,0]),yb-a*le,np.interp(a,np.linspace(0,1,9),cx[:,1])])
        a1,a2,a3=ss(.0,.12,t),ss(.24,.46,t),ss(.56,.80,t);W[:,IX['bas']]=1-a1;W[:,IX['s1']]=a1*(1-a2);W[:,IX['s2']]=a1*a2*(1-a3);W[:,IX['s3']]=a1*a2*a3;out['orgu']=round(float(le),4)
        ref=lambda p:np.array([np.sign(p[0])*.5,-1,-.4]);yb2=y1+.055;tk=float((yb-yb2)/le);out['_bant']=[(np.array([top[0],yb0,top[2]]),.0185,.0080,IX['s1']),(np.array([np.interp(tk,np.linspace(0,1,9),cx[:,0]),yb2,np.interp(tk,np.linspace(0,1,9),cx[:,1])]),.0125,.0045,IX['s3'])]
    else:
        hn=c['sac'];at=np.zeros((1024,1024,4),np.float32);B1=(.06,.04,1,1);at[:]=sac_doku(im(hn),B1,(1024,1024),ren);ch=clo(VE+f'hair/{hn}/{hn}.mhclo');_,ht,hff,_=obj(VE+f'hair/{hn}/{hn}.obj');P,U,F,_=subdiv(fitm(ch),hff,ht,np.ones((len(ch['v']),len(BN)))/len(BN),1);U=np.c_[(U[:,0]-B1[0])/(B1[2]-B1[0]),(U[:,1]-B1[1])/(B1[3]-B1[1])].clip(0,1);W=np.zeros((len(P),len(BN)));W[:,IX['bas']]=1;ref=lambda p:np.array([0,-1,.5]);n1=len(P);P=kenar(P,F,.0035,.020)
    tan=tel_yonu(P,F,U,at,ref);im=Image.fromarray((np.clip(at,0,1)*255).astype('u1'),'RGBA');im.save(CIK+ad+'_sac.webp',quality=84,method=6,alpha_quality=90)
    N=normals(P,trif(F));kn=np.arange(len(P))<n1;N=unit(np.where(kn[:,None],N*.62+unit(P-(hc+[0,.0,-.012]))*.55,N));pz=Parca(P,U,F,W,N=N);pz.sacmi=1;pz.ex=dict(tan=b64(i8(np.c_[tan,np.zeros(len(tan))][pz.src])));out['sac']=paket(pz);print('  saç',len(P),'KB',os.path.getsize(CIK+ad+'_sac.webp')//1024)
class Ham:
    def __init__(s,P,N,U,I,W,**ex):s.P,s.N,s.U,s.I,s.W,s.ex=P,N,U,np.asarray(I),W,ex
def elif_kafa(V):
    bq=[f for f,g in zip(BF,BG) if g=='body'];hd=W0[:,IX['bas']]+W0[:,IX['boy']];kul=lambda f:(lambda m:.812<m[0]<.884 and (abs(m[1]-.633)<.036 or abs(m[1]-.341)<.036))(np.mean([BT[a[1]] for a in f],0));hf=[f for f in bq if all(hd[a[0]]>.3 for a in f)];return trif([f for f in hf if not kul(f)]),trif(hf)
SACTK=(8,4) # saç dokusu döşeme sayısı
def elif_basi(ad,c,V,jo,out,P,F,W,neck,nk):
    Fd,Fh=c['_yuz'];kp=P[:nk];zs=np.linspace(.98,1.38,41);sr=[]
    for y in zs:
        m=(np.abs(kp[:,1]-y)<.016)&(np.abs(kp[:,0])<.040);sr.append(kp[m][:,2].min() if m.any() else np.nan)
    sr=np.array(sr);ok=~np.isnan(sr);sr=gf(np.interp(zs,zs[ok],sr[ok]),1.5);zb=lambda y:np.interp(y,zs,sr)
    k,(SP,SN,ST,SU_,SF_,SW_,SS_),o=ES.sac_uret(V,Fd,Fh,zb,jo,IX,len(BN));d=ES.tel_doku(c['renk']);Image.fromarray((np.clip(d,0,1)*255).astype('u1'),'RGBA').save(CIK+ad+'_sac.webp',quality=76,method=6,alpha_quality=70)
    SU_=SU_-np.floor(SU_.min(0));print('  saç uv',SU_.min(0).round(2),SU_.max(0).round(2));assert SU_[:,0].max()<SACTK[0] and SU_[:,1].max()<SACTK[1]
    pz=Ham(SP,SN,SU_,SF_,SW_,tan=b64(i8(np.c_[ST,np.clip(SS_,0,1)])));pz.sacmi=2;out['sac']=paket(pz,(0,0,*SACTK));out['sacTk']=list(SACTK);out['orgu']=round(float(o['L']-o['ub']),4);out['_orgu']=o;print('  saç köşe',len(SP),'üçgen',len(SF_),'KB',os.path.getsize(CIK+ad+'_sac.webp')//1024)
    S=EG.Sus();tek=lambda b:(lambda n:np.eye(len(BN))[IX[b]][None].repeat(n,0));rs=np.random.RandomState(3);EG.yaka(S,P[neck],P,trif(F),W,c['yaka']);yk_=(np.concatenate(S.P),np.concatenate(S.F));out['_yakaN']=np.concatenate(S.N)
    e=o['C'][-1];Tb=unit(o['C'][-1]-o['C'][-8]);X=np.array([1.,0,0]);Zb=unit(np.cross(X,Tb));Zb*=np.sign(Zb@o['Nn'][-1])
    t=np.linspace(0,2*np.pi,25);v=np.linspace(-1,1,5);R=.0150;H=e+Tb*.001+(np.cos(t)[:,None]*X+np.sin(t)[:,None]*Zb*.86)[:,None]*(R+.0016*(1-v**2)[None]+.0007*np.sin(t*9)[:,None])[...,None]+Tb*(v*.0085)[None,:,None];S.ekle(H,EG.izgara(25,5),c['kurdele'],.5,tek('s3')(125),None,(H-e)-((H-e)@Tb)[...,None]*Tb)
    EG.fiyonk(S,e+Zb*(R+.0005)+Tb*.001,X,Tb,Zb,1.12,c['kurdele'],tek('s3'),rs)
    A=ES.Akis(k,1);q=A(np.array([.865]),np.array([.505]),.0045)[0];n_=unit(q-k.c+[0.010,.0,.022]);EG.papatya(S,q,n_,1.0,tek('bas'),rs);q=A(np.array([.93]),np.array([.60]),.0040)[0];EG.papatya(S,q,unit(q-k.c+[.01,-.01,.016]),.70,tek('bas'),rs)
    a_,b_,f_,c_,d_,w_=S.bitir();pu=Ham(a_,b_,np.zeros((len(a_),2)),f_,w_,col=b64(np.c_[u8(np.sqrt(np.clip(c_[:,:3],0,1))),u8(c_[:,3])]),dik=b64(np.round(np.c_[d_[:,0]*256,d_[:,1]*65535]).clip(0,65535).astype('<u2')));pu.susmu=1;out['sus']=paket(pu);print('  süs köşe',len(a_),'üçgen',len(f_));return yk_
KOTUV=(0,0,.78,.60)
# ---- ten atlası: baş 740x1400, eller yanda; kaşlar yüze işlenir
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
BX=(.635,.140,.997,.824)  # baş, uv (alt sol)
EB=dict(R=(.355,.005,.563,.200),L=(.565,.005,.770,.200))
AW,AH=1024,1408
def atlas(ad,c,V):
    im=Image.open(VE+f"skins/textures/{c['ten']}.png").convert('RGB');n=im.size[0];a=np.asarray(im).astype(np.float32)/255
    # kaş: kendi örgüsünün üçgenleri yüz uv'sine çizilir
    e=c['kas'];ce=clo(VE+f'eyebrows/{e}/{e}.mhclo');_,kt,kf,_=obj(VE+f'eyebrows/{e}/{e}.obj');ki=np.asarray(Image.open(VE+f'eyebrows/{e}/{e}.png').convert('RGBA')).astype(np.float32)/255;kh,kw=ki.shape[:2]
    vu={}
    for f,g in zip(BF,BG):
        if g=='body':
            for q in f:vu.setdefault(q[0],BT[q[1]])
    buv=np.array([sum(w*vu.get(int(v),BT[0]) for v,w in zip(ce['v'][i],ce['w'][i])) for i in range(len(ce['v']))])
    al=np.zeros((n,n),np.float32);col=np.zeros((n,n,3),np.float32)
    for t in tri(kf):
        p=np.array([buv[q[0]] for q in t]);k=np.array([kt[q[1]] for q in t]);X=p[:,0]*n;Y=(1-p[:,1])*n;x0,x1,y0,y1=int(X.min()),int(X.max())+2,int(Y.min()),int(Y.max())+2
        if (x1-x0)*(y1-y0)>90000:continue
        gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);d=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
        if abs(d)<1e-6:continue
        l0=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/d;l1=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/d;l2=1-l0-l1;m=(l0>=-.01)&(l1>=-.01)&(l2>=-.01)
        u=l0*k[0,0]+l1*k[1,0]+l2*k[2,0];v=l0*k[0,1]+l1*k[1,1]+l2*k[2,1];ix=np.clip((u*kw).astype(int),0,kw-1);iy=np.clip(((1-v)*kh).astype(int),0,kh-1);s=ki[iy,ix];r=slice(y0,y1),slice(x0,x1);b=al[r];al[r]=np.where(m,np.maximum(b,s[...,3]),b);cc=col[r];cc[m]=s[m][:,:3]
    from scipy.ndimage import gaussian_filter
    al=np.clip(gaussian_filter(al,.6)*c['kasg'],0,1)[...,None];kr=np.array(c['kasr'],np.float32);a=a*(1-al)+(a*.18+kr*.82)*al
    # yanak, burun ucu, dudak: hafif kızarıklık (uv'de elle ölçülen yerler: resimde y baş yanı)
    yy,xx=np.mgrid[0:n,0:n]/n;yy=1-yy
    def leke(u,v,ru,rv,rgb,k):
        nonlocal a
        w=(np.exp(-(((xx-u)/ru)**2+((yy-v)/rv)**2))*k)[...,None].astype(np.float32);a=a*(1-w)+a*np.array(rgb,np.float32)*w
    for v in(.595,.388):leke(.873,v,.030,.030,(1.0,.80,.76),c['yanak'] if c.get('giysi')!='etek' else .12)
    leke(.879,.4865,.012,.018,(1.,.84,.80),.5)
    for v in(.522,.447):leke(.834,v,.026,.030,(.93,1.06,1.10),.8)
    # saçlı deri: 3b konum haritasından saç çizgisi ve teller
    N2=n//2;pm=np.zeros((N2,N2,3),np.float32);ok=np.zeros((N2,N2),bool);kul=lambda m:.812<m[0]<.884 and (abs(m[1]-.633)<.036 or abs(m[1]-.341)<.036);ears=[]
    hd=W0[:,IX['bas']]+W0[:,IX['boy']]
    for f,g in zip(BF,BG):
        if g!='body' or not all(hd[q[0]]>.3 for q in f):continue
        uv=BT[[q[1] for q in f]];pv=V[[q[0] for q in f]]
        if kul(uv.mean(0)):ears.append(pv.mean(0));continue
        for t in((0,1,2),(0,2,3)) if len(f)==4 else((0,1,2),):
            t=list(t);X=uv[t,0]*N2;Y=(1-uv[t,1])*N2;x0,x1,y0,y1=max(0,int(X.min())-1),int(X.max())+2,max(0,int(Y.min())-1),int(Y.max())+2;gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);d=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2])
            if abs(d)<1e-6 or gx.size>40000:continue
            l0=((Y[1]-Y[2])*(gx-X[2])+(X[2]-X[1])*(gy-Y[2]))/d;l1=((Y[2]-Y[0])*(gx-X[2])+(X[0]-X[2])*(gy-Y[2]))/d;l2=1-l0-l1;m=(l0>=-.06)&(l1>=-.06)&(l2>=-.06);r=slice(y0,y0+m.shape[0]),slice(x0,x0+m.shape[1]);h_=pm[r].shape[:2];m=m[:h_[0],:h_[1]];pm[r][m]=(l0[...,None]*pv[t[0]]+l1[...,None]*pv[t[1]]+l2[...,None]*pv[t[2]])[:h_[0],:h_[1]][m];ok[r]|=m
    if c.get('giysi')=='etek':# sağlıklı, genç ten: göz kapağı açılır, elma yanaklar, burun ucu, birkaç çil
        up_=lambda x:np.asarray(Image.fromarray(gaussian_filter(x.astype(np.float32),1.2)).resize((n,n),Image.BILINEAR));a=np.clip(a*np.array([1.,.962,.925],np.float32),0,1);kc=a[::2,::2] if n==2*N2 else np.asarray(Image.fromarray((a*255).astype('u1')).resize((N2,N2),Image.BILINEAR)).astype(np.float32)/255
        gzm=[V[sorted({q[0] for f,gg in zip(BF,BG) if gg==g for q in f})].mean(0) for g in('helper-l-eye','helper-r-eye')];X_,Y_,Z_=pm[...,0],pm[...,1],pm[...,2]
        for g_ in gzm:
            e_=np.sqrt(((X_-g_[0])/.0235)**2+((Y_-g_[1]-.0015)/.0175)**2);hal_=(e_>1.05)&(e_<1.45)&ok&(Z_>g_[2]-.012);ton=np.median(kc[hal_],0)*np.array([1.0,.945,.925]);ton2=np.median(kc[(e_>1.9)&(e_<2.4)&ok&(Y_<g_[1]-.02)&(Z_>g_[2]-.02)],0);m=up_(ss(2.05,1.0,e_)*ss(.012,-.004,Y_-g_[1])*ok*(Z_>g_[2]-.02))[...,None]*.50;a=a*(1-m)+ton2*m;m=up_(ss(1.12,.62,e_)*ok*(Z_>g_[2]-.02))[...,None]*.80;a=a*(1-m)+ton*m;print('  kapak tonu',ton.round(3))
        for sx in(-1,1):m=up_(np.exp(-(((X_-sx*.0425)/.0195)**2+((Y_-gzm[0][1]+.0345)/.0150)**2))*ok*(Z_>.05))[...,None]*c['yanak'];a=a*(1-m)+a*np.array([1.03,.785,.745],np.float32)*m
        m=up_(np.exp(-((X_/.0105)**2+((Y_-gzm[0][1]+.036)/.0090)**2))*ok*(Z_>.115))[...,None]*.42;a=a*(1-m)+a*np.array([1.02,.83,.79],np.float32)*m
        rc=np.random.RandomState(8);cl=np.zeros((N2,N2),np.float32);on_=ok&(Z_>.085)&(np.abs(Y_-gzm[0][1]+.03)<.03)&(np.abs(X_)<.065);yx=np.argwhere(on_);Xo,Yo=X_[on_],Y_[on_];co=np.zeros(len(Xo),np.float32)
        for _ in range(74):
            sx=rc.normal()*.027;sy=gzm[0][1]-.0275+rc.normal()*.0070-abs(sx)*.10;r_=rc.uniform(.00050,.00105);co=np.maximum(co,np.exp(-(((Xo-sx)**2+(Yo-sy)**2)/r_**2))*rc.uniform(.35,1.))
        cl[on_]=co;m=np.asarray(Image.fromarray(cl).resize((n,n),Image.BILINEAR))[...,None]*.30;a=a*(1-m)+a*np.array([.80,.60,.47],np.float32)*m
    E=np.array(ears);ez0,ez1,ey0,ey1=E[:,2].min(),E[:,2].max(),E[:,1].min(),E[:,1].max();zb=pm[...,2][ok].min();hc=np.array([0,(ey0+ey1)/2+.03,(ez0+zb)/2+.02])
    arka=ss(ez0+.012,ez0-.004,pm[...,2])*ss(-.007,.007,pm[...,1]-(ey0+.014-.044*ss(ez0,zb+.03,pm[...,2])));ust=ss(.001,.012,pm[...,1]-ey1)*ss(ez1+.022,ez1+.004,pm[...,2]);mk=np.maximum(arka,ust)*ok
    if c.get('giysi')=='etek':
        kk=c['_kafa'];dd=pm-kk.c;ll=np.linalg.norm(dd,axis=-1)+1e-9;az_=np.degrees(np.arctan2(np.abs(dd[...,0]),dd[...,2]));el_=np.degrees(np.arcsin(dd[...,1]/ll));sa,se=ES.sinir(kk);mk=ss(.6,3.4,el_-np.interp(az_,sa,se))*ok;xa=.012*np.clip((pm[...,2]-.01)/.12,0,1)**1.6;mk=mk*(1-.70*np.exp(-((pm[...,0]-xa)/.0019)**2)*ss(-.02,.02,pm[...,2])*ss(1.52,1.55,pm[...,1]))
    if c['sac']=='orgu':g_=np.array([0,ey0-.030,zb-.01]);dn=unit(g_-hc);e1=np.array([1.,0,0]);e2=np.cross(dn,e1);q=pm-hc;ph_=np.arctan2(q@e1,q@e2)*np.sign(1)
    else:ph_=np.arctan2(pm[...,0],pm[...,2]-hc[2])*1.4
    r1=np.random.RandomState(5);tb=lambda k:gaussian_filter(r1.rand(4096).astype(np.float32),k,mode='wrap');nz=lambda t:(t-t.min())/(t.max()-t.min());it=((ph_/(2*np.pi)+.5)*4095).astype(int).clip(0,4095);st=.55*nz(tb(3.))[it]+.45*nz(tb(1.))[it]
    kir_=np.clip(mk*1.25-.25*(1-st)*(1-mk)*3,0,1);up=lambda x:np.asarray(Image.fromarray(x.astype(np.float32)).resize((n,n),Image.BILINEAR));kk=up(gaussian_filter(kir_.astype(np.float32),.8))[...,None];sr=np.array(c['sacr'],np.float32)*(.50+.85*up(st)[...,None]);a=a*(1-kk*.95)+sr*kk*.95
    a=np.clip(a,0,1);im=Image.fromarray((a*255).astype('u1'));o=Image.new('RGB',(AW,AH),(196,150,122));
    def kir(b,box):
        x0,y0,x1,y1=b;q=im.crop((int(x0*n),int((1-y1)*n),int(x1*n),int((1-y0)*n))).resize((box[2],box[3]),Image.LANCZOS);o.paste(q,(box[0],box[1]))
    kir(BX,(0,0,742,AH));kir(EB['R'],(746,8,274,274));kir(EB['L'],(746,290,274,274));o.save(CIK+ad+'_ten.webp',quality=86,method=6)
    print('  dokular KB',os.path.getsize(CIK+ad+'_ten.webp')//1024)
    def T(U):
        U=U.copy();r=U[:,1]<.2;sR=r&(U[:,0]<.564)&(U[:,0]>.34);sL=r&(U[:,0]>=.564)&(U[:,0]<.772);h_=~(sR|sL);o=np.zeros_like(U)
        def f(m,b,bx):o[m]=np.c_[(bx[0]+(U[m,0]-b[0])/(b[2]-b[0])*bx[2])/AW,1-(bx[1]+(b[3]-U[m,1])/(b[3]-b[1])*bx[3])/AH]
        f(h_,BX,(0,0,742,AH));f(sR,EB['R'],(746,8,274,274));f(sL,EB['L'],(746,290,274,274));return np.clip(o,0,1)
    return T
YUZ={'mouth-corner-puller':.20,'eyebrows-left-up':.12,'eyebrows-right-up':.12}
KISI={
 'kiz':dict(olcek=1.08,sex='female',genc=.40,mac={'proportions/@-young-averagemuscle-averageweight-idealproportions':.5},det={'*eyes/eye-scale-incr':.92,'*eyes/eye-height2-incr':.22,'nose/nose-scale-horiz-decr':.50,'nose/nose-volume-decr':.42,'nose/nose-point-up':.34,'nose/nose-scale-vert-decr':.30,'nose/nose-scale-depth-decr':.30,'head/head-oval':.5,'head/head-invertedtriangular':.22,'*cheek/cheek-volume-incr':.26,'chin/chin-width-decr':.52,'chin/chin-height-decr':.30,'neck/neck-scale-horiz-decr':.50,'neck/neck-scale-depth-decr':.36,'measure/measure-shoulder-dist-decr':.42,'measure/measure-bust-circ-decr':.45,'measure/measure-upperarm-circ-decr':.35,'mouth/mouth-scale-horiz-decr':.18,'mouth/mouth-lowerlip-volume-incr':.25,'mouth/mouth-upperlip-volume-incr':.2,'mouth/mouth-angles-up':.25},yuz=YUZ,ten='young_lightskinned_female_diffuse',kas='eyebrow001',kasg=1.05,kasr=(.15,.085,.055),yanak=.46,sac='orgu',giysi='etek',sacr=(.330,.203,.124),renk=ES.RENK,yaka=(.90,.885,.85),kurdele=(.56,.095,.165)),
 'erkek':dict(olcek=1.06,sex='male',genc=.36,mac={'proportions/@-young-averagemuscle-averageweight-idealproportions':.5},det={'*eyes/eye-scale-incr':.24,'nose/nose-scale-horiz-decr':.12,'mouth/mouth-angles-up':.22,'head/head-oval':.3,'chin/chin-jaw-drop-decr':.1,'torso/torso-vshape-decr':.35,'torso/torso-scale-horiz-decr':.25},yuz=YUZ,ten='young_lightskinned_male_diffuse3',kas='eyebrow002',kasg=1.15,kasr=(.17,.105,.065),yanak=.35,sac='short02',sacr=(.330,.215,.130))}
if __name__=='__main__':
    w=sys.argv[1:] or [*KISI,'ortak']
    for k in w:
        if k in KISI:kur(k,KISI[k])
    if 'ortak' in w:
        s=VE+'clothes/male_casualsuit02/male_casualsuit02_';x0,y0,x1,y1=KOTUV
        for t,o,z,q in(('diffuse','kot.webp',(1024,788),82),('normal','kot_n.webp',(1024,788),86)):
            im=Image.open(s+t+'.png').convert('RGB');n=im.size[0];im.crop((int(x0*n),int((1-y1)*n),int(x1*n),int((1-y0)*n))).resize(z,Image.LANCZOS).save(CIK+o,quality=q,method=6)
        for t,o,q in(('diffuse','ayak.webp',84),('normal','ayak_n.webp',86)):Image.open(VE+f'clothes/shoes01/shoes01_{t}.png').convert('RGB').resize((512,512),Image.LANCZOS).save(CIK+o,quality=q,method=6)
        Image.open(VE+'eyelashes/eyelashes02/eyelashes02.png').convert('RGBA').resize((256,256),Image.LANCZOS).save(CIK+'kirpik.webp',quality=80,method=6)
        print({f:os.path.getsize(CIK+f)//1024 for f in sorted(os.listdir(CIK))})
