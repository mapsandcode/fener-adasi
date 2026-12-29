# küçük bir SDF yontma aracı: ilkel listesi -> mesafe alanı, ışın izleme önizlemesi, yüzey çıkarma
import numpy as np
from numba import njit, prange
ELL,CONE,EAR,SLAB=0,1,2,3
def rot(ax,ay,az):
    ax,ay,az=np.radians([ax,ay,az]);cx,sx,cy,sy,cz,sz=np.cos(ax),np.sin(ax),np.cos(ay),np.sin(ay),np.cos(az),np.sin(az)
    X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
    return Y@X@Z
class Shape:
    def __init__(s):s.rows=[];s.M=np.eye(3);s.o=np.zeros(3);s.tag=[];s.sc=1.
    def frame(s,o=(0,0,0),R=None,sc=1.):s.o=np.array(o,float);s.M=np.eye(3) if R is None else R;s.sc=sc;return s
    def _add(s,ty,c,R,par,k,mir,op,tag):
        q=s.sc;c=s.M@(np.array(c,float)*q)+s.o;R=s.M@R;k*=q;par=[v*q for v in par] if ty!=CONE else [par[0]*q,par[1]*q,par[2]*q,*par[3:]];b=float(max(par[:3]))*1.02 if ty==ELL else (float(par[2]+max(par[0],par[1])*max(1,par[3],par[4]))*1.02 if ty==CONE else 90.)
        s.rows.append(np.r_[ty,c,R.T.ravel(),(list(par)+[0]*8)[:8],k,mir,op,b]);s.tag.append(tag)
    def ell(s,c,r,k=8,rt=(0,0,0),mir=0,op=0,tag=''):s._add(ELL,c,rot(*rt),list(r),k,mir,op,tag)
    def cone(s,a,b,r1,r2,k=8,sx=1,sy=1,mir=0,op=0,tag='',up=(1,0,0)):
        a=np.array(a,float);b=np.array(b,float);z=b-a;L=np.linalg.norm(z);z/=L;x=np.array(up,float);x-=z*(x@z);x/=np.linalg.norm(x);y=np.cross(z,x)
        s._add(CONE,a,np.c_[x,y,z],[r1,r2,L,sx,sy],k,mir,op,tag)
    def ear(s,c,R,par,k,mir=1,op=0,tag=''):s._add(EAR,c,R,par,k,mir,op,tag)
    def slab(s,c,R,par,k,mir=0,op=1,tag=''):s._add(SLAB,c,R,par,k,mir,op,tag)
    def arr(s):return np.array(s.rows)
@njit(fastmath=True)
def prim(q,x,y,z):
    x-=q[1];y-=q[2];z-=q[3]
    X=q[4]*x+q[5]*y+q[6]*z;Y=q[7]*x+q[8]*y+q[9]*z;Z=q[10]*x+q[11]*y+q[12]*z
    t=int(q[0])
    if t==0:
        a,b,c=X/q[13],Y/q[14],Z/q[15];k0=np.sqrt(a*a+b*b+c*c)
        a/=q[13];b/=q[14];c/=q[15];k1=np.sqrt(a*a+b*b+c*c)
        return k0*(k0-1)/k1 if k1>1e-9 else -min(q[13],q[14],q[15])
    if t==1:
        r1,r2,h,sx,sy=q[13],q[14],q[15],q[16],q[17]
        X/=sx;Y/=sy;b=(r1-r2)/h;a=np.sqrt(max(1-b*b,1e-6));qx=np.sqrt(X*X+Y*Y);k=-b*qx+a*Z
        d=np.sqrt(qx*qx+Z*Z)-r1 if k<0 else (np.sqrt(qx*qx+(Z-h)**2)-r2 if k>a*h else a*qx+b*Z-r1)
        return d*min(sx,sy,1.)
    if t==2: # kulak kabuğu: X yan, Y yukarı, Z ağız yönü. par: W,H,C(derinlik),kalınlık,eğim
        W,H,C,th,tip=q[13],q[14],q[15],q[16],q[17]
        v=Y/H;vv=min(max(v,0.),1.)
        w=W*(1-vv**1.9)**.92*(1.-.10*vv)+1.2
        if v<0:w*=max(.5,1-.5*(v*H/-9.)**2)
        cx=tip*vv*vv
        u=(X-cx)/w;uu=min(max(u,-1.),1.)
        dp=C*(1-vv)**.75
        f=-dp*(1-abs(uu)**2.2)
        g=2.2*dp*abs(uu)**1.2/w
        d=abs(Z-f)/np.sqrt(1+g*g)-th*(1-.5*vv)
        e=(abs(u)-1)*w*.9;e2=max(Y-H,-Y-8.)
        m=max(e,e2)
        return max(d,m) if (d<0 or m<0) else np.sqrt(d*d+m*m)
    # SLAB: badem kesitli göz açıklığı. X yatay, Y dikey, Z öne. par: yarı en, üst, alt, z0
    a,up,lo,z0=q[13],q[14],q[15],q[16]
    R1=(a*a+up*up)/(2*up);R2=(a*a+lo*lo)/(2*lo)
    d1=np.sqrt(X*X+(Y-(up-R1))**2)-R1;d2=np.sqrt(X*X+(Y+(lo-R2))**2)-R2
    return max(max(d1,d2),z0-Z)
@njit(fastmath=True)
def smin(a,b,k):
    if k<=0:return min(a,b)
    h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25
@njit(fastmath=True)
def field(A,x,y,z):
    d=1e3
    for i in range(A.shape[0]):
        q=A[i];k=q[21];op=q[23];n=2 if q[22]>0 else 1
        for s in range(n):
            X=x if s==0 else -x
            bd=np.sqrt((X-q[1])**2+(y-q[2])**2+(z-q[3])**2)-q[24]
            if op==0:
                if bd>d+k:continue
                d=smin(d,prim(q,X,y,z),k)
            else:
                if -bd<d-k:continue
                d=-smin(-d,prim(q,X,y,z),k)
    return d
@njit(parallel=True,fastmath=True)
def grid(A,o,h,n):
    nx,ny,nz=n;B=8;G=np.full((nx,ny,nz),9.,np.float32)
    bx,by,bz=(nx+B-1)//B,(ny+B-1)//B,(nz+B-1)//B
    for i in prange(bx):
        for j in range(by):
            for l in range(bz):
                c=field(A,o[0]+(i*B+B/2)*h,o[1]+(j*B+B/2)*h,o[2]+(l*B+B/2)*h);r=B*h*.95+2.5
                if abs(c)>r*1.6:
                    v=9. if c>0 else -9.
                    for a in range(i*B,min(nx,i*B+B)):
                        for b in range(j*B,min(ny,j*B+B)):
                            for e in range(l*B,min(nz,l*B+B)):G[a,b,e]=v
                    continue
                for a in range(i*B,min(nx,i*B+B)):
                    for b in range(j*B,min(ny,j*B+B)):
                        for e in range(l*B,min(nz,l*B+B)):G[a,b,e]=field(A,o[0]+a*h,o[1]+b*h,o[2]+e*h)
    return G
@njit(parallel=True,fastmath=True)
def shade(A,eye,rx,ry,rz,W,H,px,ux,uy,L):
    im=np.zeros((H,W,3),np.float32)
    for j in prange(H):
        for i in range(W):
            u=(i-W/2)*px+ux;v=(H/2-j)*px+uy
            x=eye[0]+rx[0]*u+ry[0]*v;y=eye[1]+rx[1]*u+ry[1]*v;z=eye[2]+rx[2]*u+ry[2]*v;t=0.;hit=False
            for s in range(140):
                d=field(A,x+rz[0]*t,y+rz[1]*t,z+rz[2]*t)
                if d<.12:hit=True;break
                t+=d*.8
                if t>1400:break
            if not hit:
                im[j,i,0]=.62;im[j,i,1]=.68;im[j,i,2]=.74;continue
            x+=rz[0]*t;y+=rz[1]*t;z+=rz[2]*t;e=.35
            nx=field(A,x+e,y,z)-field(A,x-e,y,z);ny=field(A,x,y+e,z)-field(A,x,y-e,z);nz=field(A,x,y,z+e)-field(A,x,y,z-e)
            m=1/np.sqrt(nx*nx+ny*ny+nz*nz+1e-9);nx*=m;ny*=m;nz*=m
            l=max(0.,nx*L[0]+ny*L[1]+nz*L[2]);ao=0.
            for s in range(1,5):
                q=s*3.5;ao+=max(0.,q-field(A,x+nx*q,y+ny*q,z+nz*q))/q
            ao=max(0.,1-ao*.28);am=.28+.22*ny;c=(am+.75*l)*ao
            im[j,i,0]=c;im[j,i,1]=c*.95;im[j,i,2]=c*.88
    return im
def view(A,yaw,pitch,tgt,size,px=.8,L=(.45,.75,.5)):
    a,b=np.radians([yaw,pitch]);f=np.array([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)])  # hedeften göze
    r=np.cross([0,1,0],f);r/=np.linalg.norm(r);u=np.cross(f,r);l=np.array(L,float);l=r*l[0]+u*l[1]+f*l[2];l/=np.linalg.norm(l)
    e=np.array(tgt,float)+f*600
    return shade(A,e,r,u,-f,size[0],size[1],px,0.,0.,l)
def save(ims,path):
    from PIL import Image
    im=np.concatenate(ims,1) if isinstance(ims,list) else ims
    Image.fromarray((np.clip(im,0,1)**(1/1.8)*255).astype(np.uint8)).save(path)
