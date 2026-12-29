# Örnekleri ölç: gerçek perde, başlangıç, uzunluk, ses düzeyi -> ornek.json
import os,re,json,glob,numpy as np,soundfile as sf
from collections import Counter
K='atolye/muzik/vsco/'
N={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
SET={'arp':('Strings/Harp','KSHarp_*.wav'),'kem':('Strings/Violin Section/susVib','*.wav'),'kpz':('Strings/Violin Section/Pizz','*rr1.wav'),'kpz2':('Strings/Violin Section/Pizz','*rr2.wav'),
'vio':('Strings/Viola Section/susvib','*.wav'),'cel':('Strings/Cello Section/susvib','*_1.wav'),'bas':('Strings/Solo Contrabass/SusVib','*.wav'),'bpz':('Strings/Solo Contrabass/Pizz','*rr1.wav'),
'flu':('Woodwinds/Flute/susvib','*_1.wav'),'fle':('Woodwinds/Flute/expvib','*.wav'),'kla':('Woodwinds/Clarinet/susLong','*.wav'),'piy':('Keys/Upright Nr1','*RR1.wav'),'glo':('Percussion/Glock','*.wav'),'kor':('Brass/F Horn/sus','*.wav')}
def f0(x,sr,lo,hi):
    n=1<<16;s=x[int(.25*sr):];s=s[:n] if len(s)>n//4 else x[:n];w=s*np.hanning(len(s));X=np.abs(np.fft.rfft(w,n*4));f=np.fft.rfftfreq(n*4,1/sr);best=(0,0)
    X=X/(X.max()+1e-9)
    return X,f
def olc(X,f,hz):
    # harmonik toplamı
    t=0
    for h in range(1,9):
        a=hz*h
        if a>f[-1]*.95:
            if h==1:return -9
            break
        i=np.searchsorted(f,[a*2**(-.6/12),a*2**(.6/12)]);t+=X[i[0]:i[1]+1].max()/h**.35
    # yarım katların boş olması gerekir
    b=0
    for h in (.5,1.5,2.5,3.5):
        i=np.searchsorted(f,[hz*h*2**(-.4/12),hz*h*2**(.4/12)]);q=X[i[0]:i[1]+1];b+=q.max() if len(q) else 0
    return t-b*1.2
out={}
for k,(d,g) in SET.items():
    L=[]
    for p in sorted(glob.glob(K+glob.escape(d)+'/'+g)):
        m=re.search(r'_([A-G]#?)(-?\d)[_.]',os.path.basename(p))
        if not m:continue
        x,sr=sf.read(p,dtype='float32',always_2d=True);y=x.mean(1);nom=N[m[1]]+12*(int(m[2])+1)
        pk=np.abs(y).max();e=np.abs(y);on=int(np.argmax(e>pk*.03));w=int(.03*sr);r=np.sqrt(np.convolve(y*y,np.ones(w)/w,'same'));orta=np.sqrt((y[on+int(.3*sr):on+int(1.6*sr)]**2).mean()) if k in('kem','vio','cel','bas','flu','fle','kla','kor') else r.max();att=int(np.argmax(r>orta*.6));son=len(y)-int(np.argmax(r[::-1]>r.max()*.02))
        X,f=f0(y,sr,0,0);sk=[(olc(X,f,440*2**((nom+o*12-69)/12)),o) for o in (-1,0,1,2)]
        L.append(dict(p=p,nom=nom,o=max(sk)[1],sr=sr,len=len(y)/sr,on=on/sr,att=att/sr,son=son/sr,pk=float(pk),rms=float(np.sqrt((y[att:att+sr]**2).mean())),v=(re.search(r'_(v\d|pp|mf|f|mp|ff)[_.]',os.path.basename(p)) or [0,'v1'])[1]))
    c=Counter(a['o'] for a in L);o=c.most_common(1)[0][0]
    for a in L:
        a['midi']=a['nom']+12*o;y,sr=sf.read(a['p'],dtype='float32',always_2d=True);y=y.mean(1);X,f=f0(y,sr,0,0);hz=440*2**((a['midi']-69)/12)
        D=[]
        for h in range(1,7):
            if hz*h>f[-1]*.9:break
            i=np.searchsorted(f,[hz*h*2**(-.7/12),hz*h*2**(.7/12)]);j=i[0]+int(np.argmax(X[i[0]:i[1]+1]));D.append((1200*np.log2(f[j]/(hz*h)),float(X[j])))
        D.sort();ws=sum(q for _,q in D);c2=0
        for d_,q in D:
            c2+=q
            if c2>=ws/2:break
        b=(0,d_)
        a['cent']=float(b[1])
    out[k]=L;print(f"{k:5} {len(L):3} adet  oktav {dict(c)}  perde {min(a['midi'] for a in L)}-{max(a['midi'] for a in L)}  uzunluk {min(a['len'] for a in L):.1f}-{max(a['len'] for a in L):.1f}  tutma {np.median([a['on'] for a in L]):.2f}/{np.median([a['att'] for a in L]):.2f}  akort {min(a['cent'] for a in L):.0f}..{max(a['cent'] for a in L):.0f}  katman {sorted(set(a['v'] for a in L))}",flush=True)
json.dump(out,open('ornek.json','w'))
