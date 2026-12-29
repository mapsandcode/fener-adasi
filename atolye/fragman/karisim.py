# Müzik + dedenin sesi + oyunun sesleri -> karisim.wav
import numpy as np,json,subprocess,os,sys,soundfile as sf
sys.path.insert(0,'atolye/muzik')
from calgi import SR,salon,yanki
from scipy.signal import butter,sosfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
from olc import K,db
H='atolye/fragman/';Z=json.loads(subprocess.run(['node',H+'kurgu.js'],capture_output=True,text=True,check=True).stdout);BAS=Z['BAS'];N=int((Z['SON']+BAS)*SR)
def yer(dst,y,t):
    i=int(round((t+BAS)*SR))
    if i<0:y=y[-i:];i=0
    n=min(len(y),N-i)
    if n>0:dst[i:i+n]+=y[:n]
def zarf(P,ofs=0):t=np.arange(N)/SR-BAS;return np.interp(t,[p[0] for p in P],[p[1] for p in P])
hp=lambda y,f:sosfilt(butter(2,f,'high',fs=SR,output='sos'),y,axis=0)
# --- dedenin sesi
C={};ses=np.zeros((N,2));bant=np.zeros(N)
for ad,a,b,t in Z['SES']:
    if ad not in C:C[ad]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','./ses/'+ad+'.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).astype(np.float64)
    y=C[ad][int(a*SR):int(b*SR)].copy();y=hp(y,85);k=int(.03*SR);y[:k]*=np.linspace(0,1,k);k=int(.12*SR);y[-k:]*=np.linspace(1,0,k)
    # yumuşak sıkıştırma: kısık heceler kaybolmasın
    r=np.sqrt(uniform_filter1d(y*y,int(.12*SR))+1e-9);r0=np.sqrt((y*y).mean());g=(np.maximum(r,r0*.12)/r0)**-.35;g=uniform_filter1d(np.clip(g,.6,1.9),int(.08*SR));y*=g
    v=y[np.abs(y)>.004];d=db(K(np.stack([y,y],1)));y*=10**(((-16.5 if t<70 or t>74 else -14.8)-d)/20);yer(ses,np.stack([y,y],1),t);yer(bant[:,None],np.ones((len(y),1)),t)
oda=yanki(hp(ses,220),salon(rt=1.1,on=.012,tohum=9));ses=ses+oda*.10
# --- oyun sesleri: her çekimin kendi kaydı, kesmede öncekinin kuyruğu altında başlar
OY={'acilis':-1,'iskele':-3,'secim':-3,'fener':-3,'oku':0,'mektup':-5,'pamuk':2,'kosu':3,'sevme2':-8,'sevme3':-8,'ev':2,'sandik':3,'degirmen':4,'yelken':4,'disli':3,'ayna1':-1,'ayna2':1,'ayna3':2,'can1':-5,'can2':1,'cam':-1,'marti':0,'tirman':3,'merdiven':2,'mercek':-5,'lamba':1,'yandi':-3,'tekne':-3,'liman':-7,'cay':0,'son':-4}
OY.update(json.load(open(H+'oy.json')) if os.path.exists(H+'oy.json') else {})
oyun=np.zeros((N,2));yok=[]
for i,(ad,a,b,*of) in enumerate(Z['CEK']):
    p=H+'ses/'+ad+'.raw'
    if not os.path.exists(p):yok.append(ad);continue
    y=np.frombuffer(open(p,'rb').read(),np.int16).reshape(-1,2).astype(np.float64)/32768;y=y[int((of[0] if of else 0)*SR):];L=b-a;ku=min(len(y)/SR-L,1.1 if ad in('can1','mercek','can2','disli','sandik') else .7);n=int((L+ku)*SR);y=y[:n].copy()
    y=hp(y,45);k=int(.012*SR);y[:k]*=np.linspace(0,1,k)[:,None];k=int(ku*SR);y[-k:]*=(np.cos(np.linspace(0,np.pi/2,k))**1.6)[:,None];yer(oyun,y*10**(OY[ad]/20),a)
oyun*=zarf([(-BAS,0),(0,.2),(1.2,1),(85,1),(90,.6),(94.2,0)])[:,None]
# --- müzik
m=np.load('atolye/muzik/muzik.npy').astype(np.float64);muz=np.zeros((N,2));yer(muz,m,0)
# sesin altında kısıl
d=maximum_filter1d(bant,int(.30*SR));d=uniform_filter1d(uniform_filter1d(np.clip(d,0,1),int(.28*SR)),int(.22*SR))
# doruğa yaklaşan bölümde müzik zaten yüksek: orada biraz daha çok kıs
kis=zarf([(0,3.4),(9,3.8),(12,3.4),(18,3.6),(31,5.),(32.2,8.6),(37.5,11.),(43,10.5),(43.9,8.),(46.5,8.),(47.2,9.),(49.5,9.),(54,4.2),(61,4.),(70.9,14.),(73,14.),(76,8.),(79,2.8),(94,2.)])
muz*=(10**(-d*kis/20))[:,None];oyun*=(10**(-d*5.5/20))[:,None]
MG=10**(-1.5/20)
y=muz*MG+oyun+ses
g=10**((-15.-0)/20)
if __name__=='__main__':
    # tümleşik yüksekliği hedefe getir, sonra tepe sınırlayıcı
    def lufs(x):
        k=K(x);h=int(.1*SR);w=4*h;e=np.array([(k[i:i+w]**2).mean()*2 for i in range(0,len(k)-w,h)]);L=-.691+10*np.log10(e+1e-12);e=e[L>-70];L=L[L>-70];th=-.691+10*np.log10(e.mean())-10;return -.691+10*np.log10(e[L>th].mean())
    L0=lufs(y);y*=10**((-15.2-L0)/20);tav=10**(-1.6/20)
    # 4 ms ileri bakan sınırlayıcı (4x örnekleme yaklaşığı: komşu en büyük)
    tp=np.abs(y).max(1);n=int(.004*SR);ih=np.minimum(1,tav/np.maximum(maximum_filter1d(tp,2*n+1),1e-9));gg=ih.copy();c=np.exp(-1/(.09*SR));
    for i in range(1,N):
        gg[i]=min(ih[i],1-(1-gg[i-1])*c)
    gg=uniform_filter1d(gg,n);y*=np.minimum(gg,1)[:,None];y=np.clip(y,-.88,.88)
    sf.write(H+'karisim.wav',y,SR,subtype='PCM_24');print('önce',round(L0,1),'sonra',round(lufs(y),1),'LUFS tepe',round(20*np.log10(np.abs(y).max()),2),'sınırlayıcı en çok',round(20*np.log10(gg.min()),1),'dB; eksik:',yok)
    f=10**((-15.2-L0)/20);t2=lambda a,b,x:db(K(x[int((a+BAS)*SR):int((b+BAS)*SR)]))
    print('çekim      müzik  oyun   ses  toplam');
    for ad,a,b,*_ in Z['CEK']:print(f'{ad:9}{t2(a,b,muz*MG*f):7.1f}{t2(a,b,oyun*f):7.1f}{t2(a,b,ses*f):7.1f}{t2(a,b,y):7.1f}')
    print('ses / altındaki müzik+oyun farkı (dB):',' '.join(f"{ad}@{t:g}:{t2(t+.1,t+(b-a)-.1,ses*f)-t2(t+.1,t+(b-a)-.1,(muz*MG+oyun)*f):.1f}" for ad,a,b,t in Z['SES']))
