# Örnek çalar: nota -> stereo iz. 48 kHz.
import json,os,functools,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt,sosfiltfilt
SR=48000;SURE=97.0;N=int(SR*SURE)
B=os.path.dirname(os.path.abspath(__file__));D=json.load(open(B+'/ornek.json'));K='atolye/muzik/vsco/'
rng=np.random.default_rng(1225)
KAT={'kem':['v1','v2'],'kpz':['v1','v2'],'kpz2':['v1','v2'],'vio':['v1','v2'],'cel':['v1','v3'],'bas':['v1','v3'],'bpz':['v1','v3'],'kla':['v1','v2','v3'],'piy':['pp','mf','f'],'kor':['v1','v2','v3']}
SUS={'kem','vio','cel','bas','flu','fle','kla','kor'}
@functools.lru_cache(300)
def yukle(p):
    x,sr=sf.read(p,dtype='float32',always_2d=True)
    if x.shape[1]==1:x=np.repeat(x,2,1)
    return x[:,:2],sr
def oku(x,bas,adim,n):
    # Catmull-Rom ile perde kaydırma
    p=bas+np.arange(n)*adim;i=np.floor(p).astype(np.int64);f=(p-i).astype(np.float32)[:,None];L=len(x);g=lambda j:np.where(((j>=0)&(j<L))[:,None],x[np.clip(j,0,L-1)],0)
    a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    return ((-.5*a+1.5*b-1.5*c+.5*d)*f+(a-2.5*b+2*c-.5*d))*f*f+(-.5*a+.5*c)*f+b
def sec(ins,midi,vel,kat=None):
    L=D[ins];k=KAT.get(ins)
    if k:
        q=kat if kat else k[min(len(k)-1,int(vel*len(k)))];M=[a for a in L if a['v']==q] or L
        # istenen katmanda yakın örnek yoksa bütün katmanlara bak
        if min(abs(a['midi']-midi) for a in M)>4:M=L
    else:M=L
    return min(M,key=lambda a:(abs(a['midi']-midi),a['midi']<midi))
class Iz:
    def __init__(s,ad,ses=1.0,pan=0.0,gen=.8,yanki=.3,hp=None,lp=None):s.ad=ad;s.x=np.zeros((N,2),np.float32);s.ses=ses;s.pan=pan;s.gen=gen;s.yanki=yanki;s.hp=hp;s.lp=lp;s.eg=None
    def koy(s,y,t):
        i=int(t*SR)
        if i<0:y=y[-i:];i=0
        n=min(len(y),N-i)
        if n>0:s.x[i:i+n]+=y[:n]
    def nota(s,ins,midi,t,dur,vel=.6,rel=None,kat=None,giris=None,oyna=.010,atla=None):
        a=sec(ins,midi,vel,kat);x,sr=yukle(a['p']);adim=2**((midi-a['midi'])/12-a['cent']/1200)*sr/SR;t=t+rng.normal(0,oyna)*(1 if oyna else 0)
        if ins in SUS:
            att=min(a['att'],.6);at=att*.75 if atla is None else atla;gi=.05 if giris is None else giris;re=.28 if rel is None else rel
            bas=(a['on']+at)*sr;t-=min(.05,gi*.6);n=int((dur+re*1.6)*SR);kal=int((a['len']*sr-bas)/adim)-10
            y=oku(x,bas,adim,min(n,kal))
            if n>kal and kal>SR*2:
                # örnek kısa kalırsa ortasından geçişli uzat
                g=int(.5*SR);z=oku(x,bas+.8*sr,adim,min(kal-int(.8*SR/adim)-10,n-kal+g));w=np.linspace(0,1,g,dtype=np.float32)[:,None];w=np.sin(w*np.pi/2)
                y=np.concatenate([y[:-g],y[-g:]*np.sqrt(1-w*w)+z[:g]*w,z[g:]])
            g=.1/max(a['rms'],1e-4)*(.18+.82*vel**1.35)
        else:
            gi=.002 if giris is None else giris;re=.35 if rel is None else rel;bas=max(0,a['on']-.004)*sr;t-=.004;n=int((dur+re*3)*SR);y=oku(x,bas,adim,min(n,max(1,int((a['len']*sr-bas)/adim)-10)));g=.5/max(a['pk'],1e-4)*(.10+.90*vel**1.5)
        n=len(y);e=np.ones(n,np.float32);k=min(n,int(gi*SR));e[:k]=np.sin(np.linspace(0,np.pi/2,k))**1.0
        q=int(dur*SR)
        if q<n:e[q:]*=np.exp(-np.arange(n-q)/(re/3.2*SR))
        u=min(n,240);e[-u:]*=np.linspace(1,0,u)
        s.koy(y*e[:,None]*g,t)
    def ornek(s,yol,t,g=1.,hiz=1.,bas=0.,sure=None,giris=.002,cikis=.05,lp=None):
        x,sr=yukle(K+yol);pk=np.abs(x).max();n=int((len(x)/sr-bas)/hiz*SR)-10
        if sure:n=min(n,int(sure*SR))
        y=oku(x,bas*sr,hiz*sr/SR,n)/pk*g;k=max(2,int(giris*SR));y[:k]*=np.linspace(0,1,k)[:,None];k=max(2,min(n,int(cikis*SR)));y[-k:]*=np.linspace(1,0,k)[:,None]**1.5
        if lp:y=sosfilt(butter(2,lp,fs=SR,output='sos'),y,axis=0)
        s.koy(y.astype(np.float32),t)
    def egri(s,P):s.eg=P;return s
    def cikti(s):
        y=s.x
        if s.hp:y=sosfilt(butter(2,s.hp,'high',fs=SR,output='sos'),y,axis=0)
        if s.lp:y=sosfilt(butter(1,s.lp,fs=SR,output='sos'),y,axis=0)
        if s.eg:
            t=np.arange(N)/SR;y=y*np.interp(t,[p[0] for p in s.eg],[p[1] for p in s.eg])[:,None]
        m=y.mean(1,keepdims=True);y=m+(y-m)*s.gen;p=(s.pan+1)*np.pi/4;return (y*np.array([np.cos(p),np.sin(p)])*np.sqrt(2)*s.ses).astype(np.float32)
def salon(rt=2.3,on=.024,tohum=5):
    r=np.random.default_rng(tohum);n=int(3.4*SR);t=np.arange(n)/SR;ir=np.zeros((n,2))
    for lo,hi,r60,g in((60,250,rt*1.05,.8),(250,1000,rt*1.0,1.),(1000,3500,rt*.86,.85),(3500,9000,rt*.52,.5)):
        z=sosfiltfilt(butter(3,[lo,hi],'band',fs=SR,output='sos'),r.normal(size=(n,2)),axis=0);z/=np.sqrt((z**2).mean());ir+=z*(10**(-3*t/r60))[:,None]*g*np.sqrt((hi-lo)/1000)
    # dağılma: ilk 60 ms'de yavaş açılır
    ir*=(1-np.exp(-t/.022))[:,None];o=int(on*SR);ir=np.concatenate([np.zeros((o,2)),ir])[:n]
    for i in range(14):
        a=int(r.uniform(.009,.075)*SR);ir[a,int(r.integers(2))]+=r.choice([-1,1])*r.uniform(1.5,4.5)*np.exp(-a/SR/.05)
    H=np.abs(np.fft.rfft(ir,axis=0))**2;f=np.fft.rfftfreq(n,1/SR);return ir/np.sqrt(H[(f>400)&(f<2500)].mean())
def yanki(x,ir):return np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1).astype(np.float32)
