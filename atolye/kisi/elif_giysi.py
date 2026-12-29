# Elif'in giysisi: bele oturan örgü kazak, bebe yaka, kloş etek (oyunda kumaş gibi hareket eder), kalın çorap, fiyonk, papatya toka
import numpy as np,bpy
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
from mathutils import Vector
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
mix=lambda a,b,t:a+(b-a)*t
class Govde:
    """gövdenin (kolsuz) eksenden uzaklığı: yumuşatılmış r(y,açı)"""
    def __init__(s,V,F,z0=.035,y0=.42,y1=1.24):
        s.z0=z0;s.y=np.linspace(y0,y1,83);s.a=np.arange(72)*5.;b=BVHTree.FromPolygons(V.tolist(),F.tolist());R=np.zeros((83,72))
        for i,y in enumerate(s.y):
            for j,a in enumerate(np.radians(s.a)):
                d=np.array([np.sin(a),0,np.cos(a)]);h=b.ray_cast(Vector(np.array([0,y,z0])+d*.42),Vector(-d),.42);R[i,j]=.42-h[3] if h[3] is not None else .02
        s.ham=R;s.R=gaussian_filter(R,(3.0,2.0),mode=('nearest','wrap'))
    def r(s,y,a):
        from scipy.ndimage import map_coordinates
        G=np.concatenate([s.R[:,-3:],s.R,s.R[:,:4]],1);y,a=np.broadcast_arrays(np.asarray(y,float),np.asarray(a,float));return map_coordinates(G,[(y-s.y[0])/(s.y[1]-s.y[0]),(np.degrees(a)%360)/5+3],order=1,mode='nearest')
def kazak_kalip(P,arm,G,jo,etk=.912,y1=1.03,alt=.787):
    """kazağı kalçada bitirir, bele ve omza yaklaştırır; dönen ikinci değer düşey kayma (örgü ilmekleri bozulmasın)"""
    t=1-ss(.05,.45,arm);k=(y1-etk)/(y1-alt);y=P[:,1];yn=np.where(y<y1,y1-(y1-y)*k,y);d=(yn-y)*t;Q=P.copy();Q[:,1]+=d
    # göğüs düz ve yumuşak iner
    R=G.R.copy();a0=(G.a+180)%360-180;i0,i1=[int(np.argmin(abs(G.y-v))) for v in(1.00,1.235)]
    for q in np.where(np.abs(a0)<80)[0]:
        g=1-ss(48,80,abs(a0[q]));u=np.linspace(0,1,i1-i0+1);dz=mix(R[i0,q],R[i1,q],u)+.010*np.sin(np.pi*u);R[i0:i1+1,q]=mix(R[i0:i1+1,q],np.minimum(R[i0:i1+1,q],dz),g)
    G2=type(G).__new__(type(G));G2.__dict__.update(G.__dict__);G2.R=gaussian_filter(R,(2.0,1.2),mode=('nearest','wrap'))
    x,z=Q[:,0],Q[:,2]-G.z0;a=np.arctan2(x,z);r=np.hypot(x,z);yan=np.abs(np.sin(a))**1.5;pay=mix(np.interp(Q[:,1],[etk,etk+.03,.98,1.06,1.22],[.0085,.0130,.0135,.0110,.0100]),np.interp(Q[:,1],[etk,etk+.03,.98,1.06,1.22],[.0090,.0145,.0150,.0140,.0140]),yan)
    h=G2.r(Q[:,1],a)+pay;w=t*(1-ss(mix(1.14,1.045,yan),mix(1.245,1.165,yan),Q[:,1]))*.92;rn=mix(r,h,w);Q[:,0]=np.sin(a)*rn;Q[:,2]=np.cos(a)*rn+G.z0
    # kollar incelir
    for s_,m in(('L',1),('R',-1)):
        A,B,C=jo['ko'+s_],jo['on'+s_],jo['el'+s_];e=ss(.30,.95,arm)*(Q[:,0]*m>0);best=None
        for p,q in((A,B),(B,C)):
            u=np.clip(((Q-p)@(q-p))/((q-p)@(q-p)),0,1);c=p+u[:,None]*(q-p);l=np.linalg.norm(Q-c,axis=1);best=(l,c) if best is None else (np.minimum(l,best[0]),np.where((l<best[0])[:,None],c,best[1]))
        dirs=unit(B-A);alt_=ss(-.02,.05,(Q-A)@dirs);Q=Q+(best[1]-Q)*(e*mix(.07,.15,alt_)*(1-ss(.60,.95,((Q-B)@(C-B))/((C-B)@(C-B)))))[:,None]
    return Q,d
def etek_dinlenme(G,M=24,K=8,bel=.940,boy=.470):
    """parçacıkların duruş yeri: üst sıralar kalçaya oturur, alta doğru açılır"""
    a=np.arange(M)*2*np.pi/M;s=np.linspace(0,boy,K);P=np.zeros((K,M,3));kal=np.max([G.r(y,a) for y in np.linspace(.78,.90,7)],0);kal=gaussian_filter(kal,1.2,mode='wrap')
    for k in range(K):
        u=s[k];r0=G.r(bel,a)+.010;r1=kal+.018;r=mix(r0,r1,ss(0,.115,u))+max(0,u-.075)*.265;dy=np.sqrt(max(0,u*u-(max(0,u-.075)*.265)**2-0*u));P[k]=np.c_[np.sin(a)*r,np.full(M,bel-dy),np.cos(a)*r+G.z0*np.interp(u,[0,boy],[1,.72])]
    return P
class Sus:
    """süsler: köşe rengi, türü (0 pamuk, .5 saten, 1 yaprak), dikiş koordinatı"""
    def __init__(s):s.P=[];s.N=[];s.F=[];s.C=[];s.D=[];s.W=[];s.n=0
    def ekle(s,P,F,renk,tur,W,D=None,N=None,ters=0):
        P=np.asarray(P,float).reshape(-1,3);F=np.asarray(F).reshape(-1,3);n=len(P)
        if N is None:
            g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P);[np.add.at(N,F[:,i],g) for i in range(3)]
        N=unit(np.asarray(N,float).reshape(-1,3));g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);t=(g*N[F].sum(1)).sum(1)<0;F=F.copy();F[t]=F[t][:,::-1]
        s.P.append(P);s.N.append(N);s.F.append(F+s.n);s.C.append(np.c_[np.broadcast_to(renk,(n,3)),np.full(n,tur)]);s.D.append(np.zeros((n,2))+[0,.5] if D is None else np.asarray(D,float).reshape(-1,2));s.W.append(np.asarray(W).reshape(n,-1));s.n+=n
    def bitir(s):return[np.concatenate(a) for a in(s.P,s.N,s.F,s.C,s.D,s.W)]
def izgara(n,m):
    i,j=np.meshgrid(np.arange(n-1),np.arange(m-1),indexing='ij');a=(i*m+j).ravel();return np.concatenate([np.c_[a,a+m,a+m+1],np.c_[a,a+m+1,a+1]])
def bant(S,M,X,w,renk,tur,wf,kal=.0009,ucV=0):
    """iki yüzlü kurdele bandı: M orta çizgi, X en yönü, w yarı genişlik"""
    n=len(M);T=unit(np.gradient(M,axis=0));X=unit(X-T*(X*T).sum(-1,keepdims=True));Z=np.cross(T,X);v=np.linspace(-1,1,5);w=np.broadcast_to(w,(n,));P=M[:,None]+X[:,None]*(w[:,None]*v)[...,None]
    if ucV:P=P-T[:,None]*(ucV*ss(.80,1.,np.linspace(0,1,n))[:,None]*(1-np.abs(v))[None])[...,None]
    F=izgara(n,5);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(M,axis=0),axis=1))];D=np.stack([np.broadcast_to(s[:,None]*100,(n,5)),np.broadcast_to((v+1)/2,(n,5))],-1)
    for sg in(1,-1):S.ekle(P+Z[:,None]*kal*sg,F,renk,tur,wf(n*5),D,np.broadcast_to(Z[:,None]*sg,P.shape))
def fiyonk(S,o,X,Y,Z,b,renk,wf,rs):
    """fiyonk: o düğüm yeri, X yana, Y aşağı, Z dışa; b ölçek"""
    fr=lambda p:o+(p[...,:1]*X+p[...,1:2]*Y+p[...,2:3]*Z)*b
    for sg in(1,-1):
        t=np.linspace(0,1,19);x=.5-.5*np.cos(t*2*np.pi);L=.050 if sg>0 else .047;q=np.stack([sg*(.004+L*x**.92),-.004*np.sin(x*np.pi)+.009*x**2,.0135*np.sin(t*2*np.pi)*(1-.25*x)+.003+.005*x],-1);w=.0065+.0135*np.sin(np.clip(x,0,1)*np.pi/2)**1.2;en=np.stack([np.zeros(19)+sg*.18*x,np.ones(19),.18*np.sin(t*2*np.pi)],-1);bant(S,fr(q),en@np.array([X,Y,Z]),w*b,renk,.5,wf)
        t=np.linspace(0,1,13);q=np.stack([sg*(.005+.031*t**.85+.003*np.sin(t*5)),.002+.080*t*(1 if sg>0 else .88),.004+.0065*np.sin(t*4.2+sg)*t],-1);w=.0050+.0062*ss(0,.75,t);en=np.stack([np.ones(13),np.zeros(13)-.22*sg,.35*np.cos(t*4+sg)],-1);bant(S,fr(q),en@np.array([X,Y,Z]),w*b,renk,.5,wf,ucV=.010*b)
    u,v=np.meshgrid(np.linspace(0,2*np.pi,13),np.linspace(0,np.pi,8),indexing='ij');e=lambda c,p:np.sign(c)*np.abs(c)**p;q=np.stack([.0088*e(np.cos(u),.75)*np.sin(v)**.75,.0112*e(np.cos(v),.8),.0040+.0078*e(np.sin(u),.8)*np.sin(v)**.75],-1);S.ekle(fr(q),izgara(13,8),renk,.5,wf(13*8),None,fr(q)-(o+Z*.004*b))
def papatya(S,o,Z,b,wf,rs,renk=(.74,.72,.67),gobek=(.80,.40,.045)):
    X=unit(np.cross([0,1.,0],Z));Y=np.cross(Z,X);fr=lambda p:o+(p[...,:1]*X+p[...,1:2]*Y+p[...,2:3]*Z)*b
    for i in range(13):
        a=i/13*2*np.pi+rs.normal()*.05;r=np.linspace(.0035,.0150*rs.uniform(.93,1.06),5);w=np.array([.0012,.0024,.0031,.0029,.0010]);v=np.array([-1,0,1]);c,s=np.cos(a),np.sin(a);z=.0016+.0020*np.sin((r-.0035)/.0115*2.2)+(i%2)*.0007;q=np.stack([r[:,None]*c-v*w[:,None]*s,r[:,None]*s+v*w[:,None]*c,z[:,None]-.0008*np.abs(v)],-1);S.ekle(fr(q),izgara(5,3),renk,1.,wf(15),None,np.broadcast_to(Z+0*fr(q),q.shape)+unit(fr(q)-o)*.25)
    u,v=np.meshgrid(np.linspace(0,2*np.pi,13),np.linspace(0,np.pi/2,5),indexing='ij');q=np.stack([.0046*np.cos(u)*np.sin(v),.0046*np.sin(u)*np.sin(v),.0014+.0034*np.cos(v)],-1);S.ekle(fr(q),izgara(13,5),gobek,1.,wf(65),None,fr(q)-o)
def yaka(S,halka,P,F,W,renk,n=68):
    """bebe yaka: kazağın boyun halkasından dışarı katlanır, omuza ve göğse yatar"""
    bv=BVHTree.FromPolygons(P.tolist(),F.tolist());c=halka.mean(0);a=np.arctan2(halka[:,0],halka[:,2]-c[2]);o=np.argsort(a);a=a[o];h=gaussian_filter(halka[o],(1.0,0),mode='wrap');ip=lambda q:np.stack([np.interp(q,np.r_[a[-6:]-2*np.pi,a,a[:6]+2*np.pi],np.r_[h[-6:,i],h[:,i],h[:6,i]]) for i in range(3)],-1);kd=cKDTree(P)
    for sg in(1,-1):
        f=np.radians(np.r_[np.linspace(1.2,36,24),np.linspace(36,180.5,n//2+8)[1:]]);R=ip(f*sg);d0=unit((R-c)*[1,0,1]);fd=np.degrees(f);nf=len(f);r0=np.linalg.norm((R-c)*[1,0,1],axis=1)
        ko=np.clip((fd-1.2)/24,0,1);w=np.interp(fd,[0,35,75,120,180],[.057,.056,.050,.045,.044])*np.sqrt(np.clip(1-(1-ko)**2.2,0,1)*.93+.07);s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R+d0*.035,axis=0),axis=1))];w=w+.0014*np.abs(np.sin(s_/.0128*np.pi))*ss(.03,.05,w)
        # her yönde kazağın kesit çizgisi; yaka onun üstüne gergin yatar
        ro=np.linspace(.004,.090,58);Y=np.zeros((nf,58))
        for i in range(nf):
            y=R[i,1]
            for j,q in enumerate(ro):
                g=c+d0[i]*(r0[i]+q);hh=bv.ray_cast(Vector((g[0],1.5,g[2])),Vector((0,-1,0)),.6)[0];y=min(y+.004,hh[1]) if hh is not None else y-.0045;Y[i,j]=y
        Y=gaussian_filter(Y,(1.2,0),mode='nearest');K0=np.stack([np.broadcast_to(ro,Y.shape),Y],-1);m=13;G=np.zeros((nf,4+m+1,3));yu=[]
        for i in range(nf):
            q=K0[i];t=np.gradient(q,axis=0);nn=unit(np.stack([-t[:,1],t[:,0]],1));nn*=np.sign(nn[:,1:]+1e-9);tab=q+nn*.0042;z=np.r_[[[.0035,R[i,1]+.0040]],tab[1:]].copy();
            for _ in range(60):# gergin kumaş: çukurları köprüler
                z[1:-1]=(z[:-2]+z[2:])/2;alt_=np.interp(z[:,0],tab[:,0],tab[:,1]);z[1:,1]=np.maximum(z[1:,1],alt_[1:])
            l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(z,axis=0),axis=1))];u=np.linspace(0,w[i],m);px=np.interp(u,l,z[:,0]);py=np.interp(u,l,z[:,1]);uc=np.interp(w[i],l,np.arange(len(l)));e_=q[int(round(uc))]
            pr=[(-.0048,R[i,1]-.012),(-.0040,R[i,1]+.0005),(-.0018,R[i,1]+.0040),(.0010,R[i,1]+.0052)]+list(zip(px,py))+[(px[-1]+.0002,max(py[-1]-.0030,np.interp(px[-1],q[:,0],q[:,1])))];G[i]=[c+d0[i]*(r0[i]+x)+np.array([0,y-c[1],0]) for x,y in pr]
        yu=np.r_[np.zeros(4),np.linspace(0,1,m),1];G[:,4:-1]=gaussian_filter(G[:,4:-1],(.7,0,0),mode='nearest');mm=G.shape[1];_,q=kd.query(G.reshape(-1,3),k=4);Wk=W[q].mean(1);kn=(1-yu)[None]*w[:,None]*100;D=np.stack([np.broadcast_to(s_[:,None]*100,G.shape[:2]),np.where(np.arange(mm)[None]<4,.9,np.clip(kn/3.2,0,1))],-1)
        # ön kenarda da dikiş payı
        g=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1));g*=np.sign(np.median((g[:,8]*(d0*.6+[0,.8,0])).sum(-1)));S.ekle(G,izgara(nf,mm),renk,0.,Wk,D,g)
