# Elif'in saçı: ortadan hafif yana ayrılmış, tepeden enseye örülerek inen dolgun örgü, yüze düşen yumuşak tutamlar
import numpy as np,bpy
from scipy.ndimage import gaussian_filter,map_coordinates
from scipy.interpolate import CubicSpline,PchipInterpolator
from mathutils.bvhtree import BVHTree
from mathutils import Vector
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
unit=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
mix=lambda a,b,t:a+(b-a)*t
class Kafa:
    """kafanın merkezden uzaklık haritası: S kulaksız deri, K kulaklar da içinde"""
    def __init__(s,V,Fdis,Fhep,c=(0,1.490,.046)):
        s.c=np.array(c);s.na,s.ne=120,60;az=np.arange(s.na)*3.;el=-90+(np.arange(s.ne)+.5)*3
        def at(F):
            b=BVHTree.FromPolygons(V.tolist(),F.tolist());R=np.zeros((s.ne,s.na))
            for i,e in enumerate(np.radians(el)):
                for j,a in enumerate(np.radians(az)):
                    d=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);h=b.ray_cast(Vector(s.c+d*.4),Vector(-d),.4);R[i,j]=.4-h[3] if h[3] is not None else 0
            return R
        S=at(Fdis);K=at(Fhep);bos=S<.048
        for _ in range(400):# kulak boşlukları komşudan dolar
            o=(np.roll(S,1,1)+np.roll(S,-1,1)+np.vstack([S[:1],S[:-1]])+np.vstack([S[1:],S[-1:]]))/4;S=np.where(bos,o,S)
        s.ham=S.copy();s.S=np.maximum(gaussian_filter(S,1.1,mode=('nearest','wrap')),S-.0008);from scipy.ndimage import maximum_filter
        k=np.where(K>S+.003,K,S);s.K=gaussian_filter(maximum_filter(k,(3,3),mode=('nearest','wrap')),1.0,mode=('nearest','wrap'))
    def al(s,R,D):
        tek=np.ndim(D)==1;D=unit(np.atleast_2d(D));a=np.degrees(np.arctan2(D[...,0],D[...,2]))%360/3;e=(np.degrees(np.arcsin(np.clip(D[...,1],-1,1)))+90)/3-.5
        G=np.concatenate([R[:,-3:],R,R[:,:4]],1);r=map_coordinates(G,[e,a+3],order=2,mode='nearest');return r[0] if tek else r
    def koy(s,P,h,kulak=1.):
        """noktayı deriden h kadar dışarı oturt; kulağın üstünden geçerken kabarır"""
        D=P-s.c;r=s.al(s.S,D)+h;k=s.al(s.K,D)+.0032;d=(k-r)*kulak;r=r+.5*(d+np.sqrt(d*d+.0035**2))*ss(-.012,.0,d);return s.c+unit(D)*np.asarray(r)[...,None]
class Sac:
    def __init__(s):s.P=[];s.N=[];s.T=[];s.U=[];s.F=[];s.W=[];s.S=[];s.n=0
    def ekle(s,P,N,T,U,F,W,sol):
        P=P.reshape(-1,3);N=np.nan_to_num(unit(N.reshape(-1,3)));T=np.nan_to_num(unit(T.reshape(-1,3)));b=np.linalg.norm(N,axis=1)<.5;N[b]=unit(P[b]-[0,1.47,.01]);b=np.linalg.norm(T,axis=1)<.5;T[b]=[0,-1.,0]
        F=np.asarray(F).reshape(-1,3);g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);t=(g*(N[F].sum(1))).sum(1)<0;F=F.copy();F[t]=F[t][:,::-1]
        s.P.append(P);s.N.append(N);s.T.append(unit(T.reshape(-1,3)));s.U.append(U.reshape(-1,2));s.F.append(F+s.n);s.W.append(W.reshape(len(P),-1));s.S.append(np.broadcast_to(sol,P.shape[:1]) if np.ndim(sol)<2 else np.reshape(sol,-1));s.n+=len(P)
    def bitir(s):return[np.concatenate(a) for a in(s.P,s.N,s.T,s.U,s.F,s.W,s.S)]
def izgara(n,m):
    i,j=np.meshgrid(np.arange(n-1),np.arange(m-1),indexing='ij');a=(i*m+j).ravel();return np.concatenate([np.c_[a,a+m,a+m+1],np.c_[a,a+m+1,a+1]])
# tel haritası: anahtar teller (sol yan); x yana, y yukarı, z öne
ANA=[[(.000,1.592,.002),(.0012,1.588,-.007),(.0020,1.581,-.016),(.0022,1.573,-.025),(.0016,1.564,-.033),(.0005,1.556,-.039)],
 [(.000,1.600,.026),(.034,1.594,.021),(.062,1.569,.004),(.064,1.541,-.022),(.040,1.517,-.045),(.006,1.506,-.054)],
 [(.000,1.600,.066),(.040,1.592,.062),(.073,1.562,.042),(.082,1.524,.010),(.060,1.487,-.030),(.008,1.467,-.055)],
 [(.000,1.585,.108),(.040,1.578,.105),(.072,1.547,.080),(.084,1.507,.040),(.068,1.462,-.012),(.010,1.430,-.050)],
 [(.000,1.5490,.139),(.033,1.5425,.135),(.0600,1.515,.110),(.074,1.485,.066),(.066,1.438,-.002),(.010,1.399,-.042)]]
class Akis:
    """(s,t) → baş üstünde nokta. s: tepe 0 … alın 1, t: ayrım 0 … örgü 1"""
    def __init__(s,k,yan,ayr=.012):
        s.k=k;s.y=yan;A=np.array(ANA);A=np.stack([CubicSpline(np.linspace(0,1,A.shape[1]),A[i],axis=0)(np.linspace(0,1,41)) for i in range(5)]);s.sp=CubicSpline(np.linspace(0,1,5),A,axis=0,bc_type='natural');s.ayr=ayr
    def yon(s,S,T):
        S=np.asarray(S,float);T=np.asarray(T,float);S,T=np.broadcast_arrays(S,T);A=s.sp(S);i=np.clip(T,0,1)*40;f=np.clip(i.astype(int),0,39);w=(i-f)[...,None];ix=np.indices(S.shape)
        g=lambda k:A[(*ix,np.clip(k,0,40))];p=mix(g(f),g(f+1),w);x=p[...,0]*s.y;a=s.ayr*np.clip(S,0,1)**1.6*(1-T)**2.2;b=(np.interp(S,[0,.22,.45,1],[-.0035,-.0016,.0004,.0009])+.0006*np.sin(S*61)*np.sin(S*23))*(1-T)**10;return np.stack([x+a+s.y*b,p[...,1],p[...,2]],-1)
    def h(s,S,T):
        H=np.interp(S,[0,.25,.5,.75,.92,1.0],[.0045,.0085,.0100,.0088,.0062,.0040]);return .0016+np.interp(S,[0,.2,.7,1],[.0062,.0052,.0040,.0012])*ss(-.02,.045,T)+H*ss(0,.34,T)*(1-.45*ss(.70,1.,T))
    def __call__(s,S,T,dh=0):return s.k.koy(s.yon(S,T),s.h(S,T)+dh)
TEL=.085,.30 # dokunun kapladığı en ve boy (m)
def tel_doku(renk,W=512,H=1024,N=2400,seed=3):
    """iki yönde döşenebilen tel dokusu; alfa kanalında her telin 'kalma sırası' durur (uçlarda teller tek tek biter)"""
    r=np.random.RandomState(seed);W2=W*2;y=np.arange(H)/H*2*np.pi;V=np.full((H,W2),.22,np.float32);A=np.full((H,W2),.44,np.float32);Z=np.arange(H);x_=np.arange(W2)
    kume=gaussian_filter(r.randn(W2),26,mode='wrap');kume/=kume.std();ince=gaussian_filter(r.randn(W2),7,mode='wrap');ince/=ince.std()
    for i in range(N):
        x0=r.rand()*W2;x=x0+r.uniform(2,11)*np.sin(y+r.rand()*6.28)+r.uniform(0,5)*np.sin(2*y+r.rand()*6.28)+r.uniform(0,1.6)*np.sin(5*y+r.rand()*6.28);w=r.uniform(1.3,2.9);k_=kume[int(x0)%W2]*.075+ince[int(x0)%W2]*.045
        b=np.clip(.52+k_+r.normal()*.085+(i/N-.5)*.12,.12,1.05);p=.46+.54*r.rand();b=b*(1+.07*np.sin(y*r.randint(1,4)+r.rand()*6.28))
        for k in range(-4,5):
            c=np.floor(x).astype(int)+k;d=np.abs(c+.5-x)/w;m=d<1;V[Z[m],c[m]%W2]=(b*(.70+.30*np.sqrt(1-d*d*.98)))[m] if False else b[m]*(.70+.30*np.sqrt(np.clip(1-d[m]**2,0,1)));A[Z[m],c[m]%W2]=p
    V=V.reshape(H,W,2).mean(2);A=A.reshape(H,W,2).mean(2);t=np.clip(V,0,1)[...,None];K=np.array(renk,np.float32);x=np.array([0,.30,.55,.80,1.05]);C=np.stack([np.interp(t[...,0],x,K[:,j]) for j in range(3)],-1);return np.concatenate([C,A[...,None]],2)
RENK=[(.070,.038,.024),(.215,.125,.078),(.365,.225,.140),(.530,.350,.215),(.700,.500,.320)]
def yay(P):return np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
def yuzey_n(P):
    a=np.gradient(P,axis=0);b=np.gradient(P,axis=1);return unit(np.cross(a,b))
def serit(M,yn,en,n,egr=.35,kb=.18,kat=5,u0=0,v0=0,sol=None,rs=None):
    """serbest tutam: M orta çizgi (n,3), yn dışa bakan yön, en yarı genişlik (n), hafif kavisli kesit"""
    T=unit(np.gradient(M,axis=0));Y=unit(yn-T*(yn*T).sum(-1,keepdims=True));X=np.cross(T,Y);v=np.linspace(-1,1,kat);en=np.broadcast_to(en,(len(M),))
    P=M[:,None]+X[:,None]*(en[:,None]*v)[...,None]+Y[:,None]*((1-v**2)*en[:,None]*kb*2)[...,None];N=unit(Y[:,None]+X[:,None]*(v*egr*2)[None,:,None]);s=yay(M);U=np.stack([u0+v[None]*en[:,None]/TEL[0],np.broadcast_to((v0+s/TEL[1])[:,None],(len(M),kat))],-1)
    return P,N,np.broadcast_to(T[:,None],P.shape),U,izgara(len(M),kat),v
def egri(K,n):
    K=np.array(K,float);t=yay(K);t/=t[-1];return CubicSpline(t,K,axis=0)(np.linspace(0,1,n))
def orgu_hatti(k,zb,ue=.352,son=1.062,n=150):
    """örgünün orta çizgisi: tepeden enseye başa yaslı, sonra sırttan aşağı serbest. u: baş boyunca <0, serbest >0"""
    P=[]
    for el in np.linspace(50,-46,17):
        e=np.radians(el);d=np.array([0,np.sin(e),-np.cos(e)]);t=(50-el)/96;P.append(k.koy(k.c+d*.1,-.0050+.0100*ss(0,.16,t)+.0050*t))
    ens=P[-1];ys=ens[1];
    for y in np.linspace(ys-.030,son,9):t=(ys-y)/(ys-son);P.append(np.array([.0,y,min(zb(y)-.0215+.004*t,ens[2]-.012*min(1,(ys-y)/.05))]))
    P=np.array(P);t=yay(P);f=CubicSpline(t,P,axis=0);u=np.linspace(0,t[-1],n);return f(u),u,t[16]
def orgu(S,k,zb,kemik,rs,ADIM=.110):
    """üç kollu saç örgüsü"""
    C,u,ub=orgu_hatti(k,zb);L=u[-1];T=unit(np.gradient(C,axis=0));X=np.array([1.,0,0]);Nn=unit(np.cross(X,T));Nn*=np.sign((Nn*(C-np.r_[0,1.49,.046]))[:20].sum());g=np.interp(u,[0,ub*.35,ub*.8,ub*1.06,mix(ub,L,.45),L],[.44,.66,.92,1.0,.90,.60]);P_=ADIM*(.40+.60*g);ph=np.r_[0,np.cumsum(2*np.pi/((P_[1:]+P_[:-1])/2)*np.diff(u))]
    A,D,rw,rd=.0196*g,.0082*g,.0170*g,.0130*g;q=np.linspace(0,2*np.pi,13)[:-1];son_=ss(L-.020,L,u);out=[]
    for j in range(3):
        f=ph+j*2*np.pi/3+.6;A_=A*(1-.62*son_);D_=D*(1-.62*son_);M=C+X*(A_*np.sin(f))[:,None]+Nn*(D_*np.sin(2*f))[:,None];t=unit(np.gradient(M,axis=0));n=unit(Nn+X*(.38*np.sin(f))[:,None]);n=unit(n-t*(n*t).sum(1)[:,None]);b=np.cross(t,n);w=rw*(1-.42*son_)*ss(-.004,.022,u);d=rd*(1-.42*son_)*ss(-.004,.022,u);oy=1+.045*np.sin(q[None]*3+f[:,None]*1.3+j)
        a=np.append(q,2*np.pi);oy=np.c_[oy,oy[:,:1]];R=(b[:,None]*(np.cos(a)[None]*w[:,None]*oy)[...,None]+n[:,None]*(np.sin(a)[None]*d[:,None]*oy)[...,None]);Nr=unit(b[:,None]*(np.cos(a)[None]/np.maximum(w,1e-4)[:,None])[...,None]+n[:,None]*(np.sin(a)[None]/np.maximum(d,1e-4)[:,None])[...,None])
        s=yay(M);ua=np.abs(((a/np.pi+.5)%2)-1)*.52+j*.31;U=np.stack([np.broadcast_to(ua,(len(u),13)),np.broadcast_to((s/TEL[1])[:,None],(len(u),13))],-1)
        S.ekle(M[:,None]+R,Nr,np.broadcast_to(t[:,None],R.shape),U,izgara(len(u),13),kemik(u,ub,L,13),0.);out.append(M)
    return C,u,ub,L,Nn,g,ph,out

def tutamlar(S,k,kemik,rs,ph,u,ub,C,N=23):
    """başın iki yanında üst üste binen saç tutamları; örgünün kollarına toplanarak girer"""
    eC=np.degrees(np.arcsin(unit(C-k.c)[:,1]));b=u<=ub*1.02
    for y in(1,-1):
        A=Akis(k,y);sg=np.linspace(0,1,61);eS=np.degrees(np.arcsin(unit(A(sg,np.ones(61))-k.c)[:,1]));uS=np.interp(-eS,-eC[b],u[b])
        # bu yandaki kolların en dışa geldiği yerler
        kol=[]
        for j in range(3):
            f=ph+j*2*np.pi/3+.6-(np.pi/2 if y>0 else -np.pi/2)+.55;m=np.floor(f/(2*np.pi));q=np.where((np.diff(m)>0)&(u[1:]<ub*1.05))[0];kol+=u[q].tolist()
        kol=np.sort(np.array(kol));skol=np.interp(kol,uS,sg)
        # alt örtü: aradan deri görünmesin
        s,t=np.meshgrid(np.linspace(0,1,30),np.linspace(0,1,16),indexing='ij');P=A(s,t,-.0022*ss(0,.1,t));Nn=yuzey_n(P);Nn*=np.sign((Nn*(P-k.c)).sum(-1,keepdims=True));w=np.linalg.norm(np.gradient(P,axis=0),axis=-1);U=np.stack([np.cumsum(w,0)/TEL[0]*.93,np.stack([yay(P[i]) for i in range(30)])/TEL[1]],-1);S.ekle(P,Nn,np.gradient(P,axis=1),U,izgara(30,16),kemik(30*16),np.broadcast_to(np.where(np.arange(30)>28,.55,0.)[:,None],(30,16)))
        for i in range(N):
            s0=np.clip((i+.5)/N+rs.normal()*.006,.012,.992);n=17;t=np.linspace(0,1,n);j=np.argmin(np.abs(skol-s0));gr=skol[j]+(s0-skol[j])*.34;w0=.5/N*rs.uniform(1.5,2.1);v=np.linspace(-1,1,5);a1,a2=rs.uniform(-1,1,2);dal=(a1*np.sin(t*np.pi*1.0+.4)+a2*np.sin(t*np.pi*2.3+rs.rand()*6))*.22/N*4*ss(0,.25,t)*(1-ss(.8,1,t))*(.35+.65*s0)
            sc=s0+dal+(gr-s0)*ss(.50,1.,t);wd=w0*(1-.45*ss(.55,1,t));Sg=np.clip(sc[:,None]+wd[:,None]*v[None],0,1.012);kat=rs.uniform(0,.0030)*(1 if s0<.9 else .5);P=A(Sg,t[:,None],(kat+(1-v**2)*.0030)*ss(0,.16,t)[:,None]*(1-.6*ss(.9,1,t))[:,None]);Nn=yuzey_n(P);Nn*=np.sign((Nn*(P-k.c)).sum(-1,keepdims=True));en=np.linalg.norm(np.diff(P,axis=1),axis=-1).sum(1)/2;yan_=unit(np.gradient(P,axis=1));Nn=unit(Nn+yan_*(v*.42)[None,:,None]);uo=rs.rand()*3;U=np.stack([uo+np.maximum(en,.004).mean()*v[None]/TEL[0]*np.ones((n,1)),np.broadcast_to((rs.rand()+yay(P[:,2])/TEL[1])[:,None],(n,5))],-1)
            so=np.abs(v)[None]**1.5*rs.uniform(.50,.85)*ss(0,.10,t)[:,None];S.ekle(P,Nn,np.gradient(P,axis=0),U,izgara(n,5),kemik(n*5),so)
        # başıboş ince teller: siluet yumuşar
        for i in range(0):
            s0=rs.uniform(.02,.99);t0=rs.uniform(0,.35);n=11;t=np.linspace(t0,min(1,t0+rs.uniform(.35,.65)),n);kab=rs.uniform(.0004,.0016)*np.sin(np.linspace(.12,np.pi,n))*(1 if s0<.86 else .5);sc=np.clip(s0+rs.normal()*.03*np.linspace(0,1,n),0,1);M=A(sc,t,.0030+kab);Y=unit(M-k.c);P,Nn,T_,U,F,v=serit(M,Y,.0032*np.sin(np.linspace(.35,np.pi-.25,n)),n,kat=3,u0=rs.rand()*3,v0=rs.rand());S.ekle(P,Nn,T_,U,F,kemik(n*3),np.clip(.62+.38*np.abs(v)[None]+.3*np.abs(np.linspace(-1,1,n))[:,None]**4,0,1))
ON=[ # yüzü çevreleyen tutamlar: (x,y,z,deriden uzaklık), genişlik, uç
 (((.006,1.5535,.138,.004),(.030,1.5505,.134,.011),(.0560,1.530,.114,.013),(.0715,1.497,.092,.011),(.0750,1.462,.081,.010),(.0705,1.430,.077,.011),(.0625,1.405,.081,.013),(.0575,1.390,.090,.017)),.0098),
 (((.009,1.5530,.139,.003),(.033,1.5480,.135,.009),(.0560,1.522,.117,.011),(.0675,1.489,.100,.009),(.0690,1.460,.091,.009),(.0630,1.437,.092,.012),(.0570,1.424,.099,.016)),.0062),
 (((.020,1.5560,.128,.006),(.046,1.5460,.118,.012),(.0680,1.518,.094,.013),(.0790,1.482,.076,.011),(.0790,1.446,.068,.011),(.0730,1.415,.067,.012),(.0680,1.388,.071,.015),(.0660,1.368,.079,.019)),.0066)]
KAKUL=[(((.003+.0045*j,1.5545-.0002*j,.137,.003),(.017+.0055*j,1.5490-.001*j,.141,.010+.001*j),(.035+.0050*j,1.5300-.002*j,.133,.011),(.0505+.0032*j,1.5085-.003*j,.119,.009),(.0600+.0018*j,1.4925-.006*j,.107,.007)),.0070) for j in range(5)]
def on_tutam(S,k,kemik,rs):
    for y in(1,-1):
        for q,(K,en) in enumerate([*KAKUL,*ON]):
            K=np.array(K);n=15 if q<5 else 19;K=K+np.c_[rs.normal(size=(len(K),2))*np.linspace(0,.0011,len(K))[:,None],np.zeros((len(K),2))];K[:,0]=K[:,0]*y+.011*(1-np.linspace(0,1,len(K)))**2;M=egri(K,n);h=M[:,3];M=k.koy(M[:,:3],h,.6);Y=unit(M-k.c);t=np.linspace(0,1,n);w=en*np.interp(t,[0,.12,.45,.8,1],[.45,.9,1.,.72,.10])*rs.uniform(.9,1.12);P,Nn,T_,U,F,v=serit(M,Y,w,n,kb=.22,kat=5,u0=rs.rand()*3,v0=rs.rand());uc=ss(.62,1.,t)[:,None]
            S.ekle(P,Nn,T_,U,F,kemik(n*5),np.clip(np.abs(v)[None]**1.4*.80*(1-.3*uc)+uc*.62+(1-ss(0,.12,t))[:,None]*.15,0,1))
def puskul(S,C,Nn,kemik1,rs,boy=.080,r0=.0105):
    """bağın altındaki uç püskülü"""
    p0=C[-1];T0=unit(C[-1]-C[-6]);X=np.array([1.,0,0]);Z=unit(np.cross(X,T0));Z*=np.sign((Z*Nn[-1]).sum())
    for i in range(15):
        a=i*2.39996+rs.rand()*.5;r=r0*np.sqrt((i+.5)/15);d=X*np.cos(a)+Z*np.sin(a);n=11;t=np.linspace(0,1,n);bo=boy*rs.uniform(.78,1.06);kv=rs.uniform(.6,1.4);M=p0+T0*(t*bo)[:,None]+d*(r*(.62+1.15*np.sin(np.minimum(t*1.7,1.571))-.95*t**2.2*kv))[:,None]+X*(rs.normal()*.004*t**2)[:,None];Y=unit(d+Z*.15);w=np.interp(t,[0,.25,.7,1],[.0052,.0086,.0074,.0012]);P,N_,T_,U,F,v=serit(M,np.broadcast_to(Y,M.shape),w,n,kb=.30,kat=5,u0=rs.rand()*3,v0=rs.rand());uc=ss(.45,1,t)[:,None];S.ekle(P,N_,T_,U,F,kemik1(n*5),np.clip(np.abs(v)[None]**1.5*.7+uc*.72,0,1))
def orgu_teli(S,k,M,u,ub,L,Nn,kemik,rs,adet=26):
    """örgüden taşan ince teller"""
    for i in range(adet):
        j=rs.randint(3);a=rs.randint(18,len(u)-26);n=9;b=a+rs.randint(12,20);ix=np.linspace(a,b,n).astype(int);t=np.linspace(0,1,n);X=np.array([1.,0,0]);dis=unit(Nn[ix]*rs.uniform(.3,1)+X*rs.choice([-1,1])*rs.uniform(.3,1.1));M_=M[j][ix]+dis*(.0125+.0060*np.sin(t*np.pi)*rs.uniform(.6,1.4)+.004*t)[:,None]*np.interp(u[ix],[0,ub,L],[.55,1,.7])[:,None];P,N_,T_,U,F,v=serit(M_,dis,.0024*np.sin(np.linspace(.4,np.pi-.2,n)),n,kat=3,u0=rs.rand()*3,v0=rs.rand());S.ekle(P,N_,T_,U,F,kemik(u[ix],ub,L,3),np.clip(.6+.35*np.abs(v)[None]+.35*np.abs(t*2-1)[:,None]**4,0,1))

def sinir(k):
    """alın çizgisi: |yan açı| → yükseklik açısı"""
    D=unit(Akis(k,1,0).yon(np.ones(121),np.linspace(0,1,121))-k.c);a=np.degrees(np.arctan2(np.abs(D[:,0]),D[:,2]));e=np.degrees(np.arcsin(D[:,1]));o=np.argsort(a);return a[o],e[o]
def sac_uret(V,Fdis,Fhep,zb,jo,IX,nb):
    k=Kafa(V,Fdis,Fhep);S=Sac();rs=np.random.RandomState(7);tek=lambda b:(lambda n:np.eye(nb)[IX[b]][None].repeat(n,0));bas=tek('bas')
    def kem(u,ub,L,m):
        t=(np.asarray(u)-ub)/(L-ub);a1,a2,a3=ss(-.03,.13,t),ss(.24,.48,t),ss(.56,.82,t);W=np.zeros((len(t),nb));W[:,IX['bas']]=1-a1;W[:,IX['s1']]=a1*(1-a2);W[:,IX['s2']]=a1*a2*(1-a3);W[:,IX['s3']]=a1*a2*a3;return np.repeat(W,m,0)
    C,u,ub,L,Nn,g,ph,M=orgu(S,k,zb,kem,rs);n0=S.n;tutamlar(S,k,bas,rs,ph,u,ub,C);on_tutam(S,k,bas,rs);puskul(S,C,Nn,tek('s3'),rs);orgu_teli(S,k,M,u,ub,L,Nn,kem,rs)
    for b,a in(('s1',.0),('s2',.34),('s3',.67)):jo[b]=np.array([np.interp(ub+a*(L-ub),u,C[:,i]) for i in range(3)])
    return k,S.bitir(),dict(C=C,u=u,ub=ub,L=L,Nn=Nn)

def omuz(o,engel,m=56,yer=.086):
    """örgünün ikinci duruşu: sol omuzdan öne düşer. Engellerin üstüne ip gibi bırakılır; iki eğri ve çerçeveleri oyuna gider, tepe noktalarını oyun taşır"""
    C,u,ub,L,Nn=(o[q] for q in('C','u','ub','L','Nn'));us=np.linspace(ub-.016,L,m);ds=us[1]-us[0];Cb=np.stack([np.interp(us,u,C[:,i]) for i in range(3)],1);Nb=unit(np.stack([np.interp(us,u,Nn[:,i]) for i in range(3)],1))
    V=np.concatenate([e[0] for e in engel]);YN=np.concatenate([e[2] for e in engel]);b=0;T=[]
    for p,f,_ in engel:T.append(f+b);b+=len(p)
    UC=np.concatenate(T);bv=BVHTree.FromPolygons(V.tolist(),UC.tolist())
    def yakin(p):
        q,n,i,d=bv.find_nearest(Vector(p));q=np.array(q);n=np.array(n);return q,n*(1 if n@YN[UC[i]].mean(0)>0 else -1)
    g=np.interp(us,[ub,ub*1.06,mix(ub,L,.45),L],[1.,1.,.90,.60]);kal=.0200*g+.0030
    K=np.array([Cb[0],Cb[3],[.030,Cb[3][1]-.030,Cb[3][2]+.004],[.066,Cb[3][1]-.050,-.020],[.086,1.335,.035],[.086,1.290,.085],[.080,1.230,.112],[.074,1.150,.120],[.070,1.050,.120]]);f=yay(K);X=CubicSpline(f,K,axis=0)(np.minimum(us-us[0],f[-1]));O=X.copy();S0=Cb[:3].copy()
    for it in range(1600):
        hiz=(X-O)*.94;hiz=np.clip(hiz,-.004,.004);O=X.copy();X=X+hiz+np.array([0,-1.,0])*.00006;X[:,0]+=(yer-X[:,0])*.012*ss(.0,.06,X[:,2])*(np.arange(m)>12)
        for _ in range(22):
            X[:3]=S0
            for a in(1,):
                d=X[a:]-X[:-a];l=np.linalg.norm(d,axis=1)[:,None];c=d*(1-ds*a/l)*.5;X[:-a]+=c*.9;X[a:]-=c*.9
            for a,q in((3,.992),(6,.970),(10,.925),(14,.86)):# kalın örgü keskin kıvrılmaz
                d=X[a:]-X[:-a];l=np.linalg.norm(d,axis=1)[:,None];c=np.where(l<ds*a*q,d*(1-ds*a*q/l)*.5,0)*.5;X[:-a]+=c;X[a:]-=c
        for i in range(3,m):
            q,n=yakin(X[i]);s=(X[i]-q)@n
            if s<kal[i]:
                X[i]+=n*(kal[i]-s);t=X[i]-O[i];t-=n*(t@n);O[i]+=t*.35
    X[:3]=S0;Y=gaussian_filter(X,(1.6,0),mode='nearest');w=ss(1,7,np.arange(m))[:,None];w[-3:]=0;X=X*(1-w)+Y*w
    N=np.array([yakin(p)[1] for p in X]);N=gaussian_filter(N,(4,0),mode='nearest');w=ss(1,9,np.arange(m))[:,None];N=unit(Nb*(1-w)+N*w)
    def cerceve(P,N):
        T=unit(np.gradient(P,axis=0));N=unit(N-T*(N*T).sum(1)[:,None]);return T,N
    _,Nb=cerceve(Cb,Nb);T,N=cerceve(X,N);ac=np.array([(X[i]-yakin(X[i])[0])@yakin(X[i])[1] for i in range(m)]);print('  omuz: boy',round(yay(X)[-1],3),'uç',X[-1].round(3),'aralık',((ac-kal)*1000).min().round(1),((ac-kal)*1000).max().round(1),'mm')
    return dict(m=m,c0=Cb.round(4).ravel().tolist(),n0=Nb.round(3).ravel().tolist(),c1=X.round(4).ravel().tolist(),n1=N.round(3).ravel().tolist())
