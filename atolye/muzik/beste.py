# "Işığı geri getir" - fragman müziği. Re majör, 6/8, noktalı dörtlük = 60 (1 ölçü 2 sn, 1 sekizlik 1/3 sn)
# Tema oyundaki çan şarkısından: La Re Do# Fa# Mi (La Re)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from calgi import *
E=1/3;I={}
def iz(ad,**k):I[ad]=Iz(ad,**k);return I[ad]
arp=iz('arp',ses=.60,pan=-.28,gen=.9,yanki=.34,hp=45)
glo=iz('glo',ses=.95,pan=.32,yanki=.50,hp=500)
kem=iz('kem',ses=.80,pan=-.34,yanki=.36,hp=190,lp=9000)
ke2=iz('ke2',ses=.52,pan=-.18,yanki=.42,hp=190,lp=8000)
vio=iz('vio',ses=.60,pan=.14,yanki=.38,hp=120)
cel=iz('cel',ses=.64,pan=.30,yanki=.32,hp=55)
bas=iz('bas',ses=.60,pan=.16,yanki=.20,hp=32)
bpz=iz('bpz',ses=.85,pan=.12,yanki=.20,hp=32)
kpz=iz('kpz',ses=1.15,pan=-.22,yanki=.30,hp=150)
flu=iz('flu',ses=1.05,pan=.06,yanki=.44,hp=230)
kla=iz('kla',ses=.92,pan=.22,yanki=.38,hp=130)
kor=iz('kor',ses=.72,pan=.02,yanki=.46,hp=70)
dav=iz('dav',ses=.80,pan=.04,yanki=.26,hp=38)
sal=iz('sal',ses=.34,pan=.40,yanki=.18,hp=900)
zil=iz('zil',ses=.46,pan=-.10,yanki=.36,hp=180)
tim=iz('tim',ses=.78,pan=.10,yanki=.34,hp=38)
PC={'C#':1,'D':2,'E':4,'F#':6,'G':7,'A':9,'B':11}
def m(s):return PC[s[:-1]]+12*(int(s[-1])+1)
def ms(s):return [m(q) for q in s.split()]
def ez(track,ins,t0,L,vel,**k):
    # L: "nota:sekizlik" dizisi, '-' es
    t=t0
    for w in L.split():
        n,d=w.split(':');d=float(d)
        if n!='-':
            for q in n.split('+'):track.nota(ins,m(q),t,d*E*k.get('bag',1.),vel if not callable(vel) else vel((t-t0)),**{a:b for a,b in k.items() if a!='bag'})
        t+=d*E
    return t
def pad(t,sure,cel_,vio_,ke2_,bas_,vel,rel=.5,giris=.22):
    for tr,ins,L in((cel,'cel',cel_),(vio,'vio',vio_),(ke2,'kem',ke2_),(bas,'bas',bas_)):
        for n in ms(L):tr.nota(ins,n,t,sure,vel,rel=rel,giris=giris,atla=.05)
def akis(t,n,L,vel,tr=arp,ins='arp',vur=(1,.72,.80,.86,.72,.80)):
    # sekizlik akış
    L=ms(L)
    for i in range(n):tr.nota(ins,L[i%len(L)],t+i*E,1.6,vel*vur[i%6]*rng.uniform(.93,1.06),rel=.5,oyna=.007)
def kaydir(t0,t1,a,b,vel0,vel1,tr=arp,ins='arp'):
    # re majör dizisinde arp glissandosu
    G=[q for q in range(a,b+1) if q%12 in(2,4,6,7,9,11,1)];k=len(G)
    for i,q in enumerate(G):u=i/(k-1);tr.nota(ins,q,t0+(t1-t0)*u**.86,1.3,vel0+(vel1-vel0)*u,rel=.5,oyna=.002)
P1='VSCO 1 Percussion/';CY=P1+'varMetal/Cymbals/susp/susp_hit_softmall_';DR=P1+'drums/other/ethnic/giant/hand/EthnicLargeHand_hit_';TR=P1+'varMetal/triangle/1/triangle1_hit_'
def davul(t,g,k='mp',hiz=1.):dav.ornek(DR+k+'_'+str(int(rng.integers(1,3)) if k in('f','ff','mp','pp') else 1)+'.wav',t+rng.normal(0,.005),g,hiz=hiz*rng.uniform(.985,1.015),cikis=.1)
def ritim(t,n,g):
    # 6/8 çerçeve davul ve marakas
    for b in range(n):
        q=t+b*2
        davul(q,.80*g,'f',.86);davul(q+2*E,.22*g,'mp',1.12);davul(q+3*E,.46*g,'mp',.98);davul(q+5*E,.30*g,'mp',1.16)
        for i in range(6):sal.ornek(P1+"varWood/Camo's Shaker/shake%d.wav"%rng.choice([1,2,5,7]),q+i*E+rng.normal(0,.006),(.95 if i%3==0 else .48)*g*rng.uniform(.85,1.1))
def bp(t,L,vel):
    # pizzicato bas: "nota:sekizlik"
    ez(bpz,'bpz',t,L,vel,rel=.5)
def zilkab(t1,sure,g,yol='roll2_cresc'):
    # tepesi t1'de olan zil kabarması
    x,sr=yukle(K+CY+yol+'.wav');w=int(.05*sr);y=(x.mean(1)**2);r=np.convolve(y,np.ones(w)/w,'same');tp=np.argmax(r)/sr;b=max(0,tp-sure);zil.ornek(CY+yol+'.wav',t1-min(sure,tp),g,bas=b,sure=min(sure,tp)+.05,giris=min(sure,tp)*.7,cikis=.12)
def zilvur(t,g,yol='f'):zil.ornek(CY+yol+'.wav',t,g,cikis=1.)
def ucgen(t,g):zil.ornek(TR+'mp.wav',t,g*.5,cikis=.5)

# ---------------- 0-18: ada, iki çocuk, mektup
ez(arp,'arp',0,'A4:2 D4:2 C#5:2 F#4:2 E5:2 A4:2 D5:3',.60,rel=.9)
ez(glo,'glo',0,'A5:2 D5:2 C#6:2 F#5:2 E6:2 A5:2 D6:3',.16,rel=1.2,oyna=.004)
arp.nota('arp',m('D2'),0,4,.44,rel=1.2);arp.nota('arp',m('A2'),2,3,.34,rel=1.)
pad(.4,3.8,'D3 A3','D4','','D2',.20,rel=.8,giris=1.2)
pad(4,2.05,'G2 D3','B3 F#4','D5','G1',.24);pad(6,2.05,'F#2 D3','A3 F#4','D5','D2',.24);pad(8,2.05,'E3 A3','C#4 E4','A4','A1',.27)
akis(4,6,'G3 D4 B4 F#4 D5 B4',.30);akis(6,6,'F#3 D4 A4 F#4 D5 A4',.30);akis(8,6,'A3 E4 A4 C#5 E5 A4',.32)
ez(flu,'flu',8,'E5:2 F#5:1 A5:2 F#5:1 D5:4',.42,rel=.4);ez(kla,'kla',8,'C#5:2 D5:1 F#5:2 D5:1 B4:4',.34,rel=.4)
pad(10,2.1,'B2 F#3','A3 D4','','B1',.27);pad(12,2.1,'G2 D3','B3 F#4','','G1',.27);pad(14,2.1,'E2 B2','G3 D4','F#4','E1',.27);pad(16,1.05,'A2 E3','G3 D4','','A1',.28);pad(17,1.05,'A2 E3','G3 C#4','','A1',.30)
akis(10,6,'B2 F#3 D4 A4 D4 F#3',.27);akis(12,6,'G2 D3 B3 F#4 B3 D3',.27);akis(14,6,'E2 B2 G3 D4 F#4 G3',.27);akis(16,3,'A2 E3 G3',.28);akis(17,3,'C#4 E4 G4',.32)
ez(cel,'cel',10,'F#4:3 E4:1 D4:2 B3:6 D4:3 F#4:2 E4:1 D4:3 C#4:3',lambda t:.40+.05*np.sin(t),kat='v1',rel=.5,bag=1.06)
ez(flu,'flu',17,'A4:1 B4:1 C#5:1',.36,rel=.2)

# ---------------- 18-24: Pamuk
PM='D5:2 F#5:1 A5:2 F#5:1 B5:2 A5:1 G5:2 E5:1 C#5:2 E5:1 G5:2 E5:1 D5:2'
ez(kpz,'kpz',18,PM,.56,rel=.4,oyna=.006);ez(glo,'glo',18,PM.replace('5:','6:'),.17,rel=.6,oyna=.004)
ez(kla,'kla',18,PM,.36,rel=.10,giris=.02,bag=.50)
bp(18,'D2:3 A2:3 G2:3 D2:3 A2:3 E2:3',.55)
for t,L in((18,'D4 F#4 A4'),(19,'D4 F#4 A4'),(20,'D4 G4 B4'),(21,'D4 G4 B4'),(22,'C#4 E4 G4'),(23,'C#4 E4 A4')):
    for e in(1,2):
        for q in ms(L):arp.nota('arp',q,t+e*E,.5,.17,rel=.3,oyna=.006)
pad(18,2,'','A3 F#4','','',.16);pad(20,2,'','B3 G4','','',.16);pad(22,2,'','A3 G4','','',.17)
for i in range(18):sal.ornek(P1+"varWood/Camo's Shaker/shake%d.wav"%rng.choice([1,2,5,7]),18+i*E,(.5 if i%3==0 else .26)*rng.uniform(.85,1.1))

# ---------------- 24-32: sevme, ev, sandık (temanın başı çelloda)
pad(24,2.1,'G2 D3','B3 F#4','','G1',.30);pad(26,2.1,'F#2 D3','A3 D4','F#4','D2',.32);pad(28,1.1,'A2 E3','A3 D4','G4','A1',.33);pad(29,1.1,'A2 E3','A3 C#4','G4','A1',.35)
akis(24,6,'G2 D3 B3 F#4 A4 B3',.32);akis(26,6,'F#2 D3 A3 D4 F#4 A3',.32);akis(28,3,'A2 E3 A3',.32);akis(29,3,'C#4 E4 G4',.36)
ez(cel,'cel',24,'A3:2 D4:4 C#4:2 F#4:4 E4:2 A4:4',lambda t:.52+.03*t,kat='v3',rel=.4,bag=1.05)
ez(flu,'flu',25,'F#5:2 E5:1 -:2 A5:1 F#5:3',.30,rel=.4)
pad(30,2.05,'D3 A3','D4 F#4','A4','D2',.40)
for i,q in enumerate(ms('D3 A3 D4 F#4 A4 C#5 E5 A5 D6')):arp.nota('arp',q,30+i*.055,2,.36+.018*i,rel=.8,oyna=.002)
for i,q in enumerate(ms('D6 F#6 A6 D7')):glo.nota('glo',q,30.02+i*.1111,2.,.42,rel=1.4,oyna=.003)
ucgen(30.0,.5);ez(vio,'vio',30,'D5:3',.42,rel=.5);ez(kem,'kem',30,'D5:3',.40,rel=.4)
kaydir(31.05,31.96,m('A3'),m('A5'),.24,.44);zilkab(32,1.6,.32);ez(kem,'kem',31,'E4:1 F#4:1 G4:1',.46,rel=.2,bag=1.1)

# ---------------- 32-44: yola çıkış, tema kemanlarda
TM='A4:2 D5:4 C#5:2 F#5:4 E5:2 A5:4 G5:2 F#5:1 E5:3 D5:2 E5:1 F#5:2 A5:1 B5:3 A5:2 G5:1'
AK=[('D','D2 A2:','D3 A3','D4 F#4','A4','D2','A4 D4 C#5 F#4 E5 A4'),('F','', 'F#2 D3','A3 D4','A4','F#1','A4 D4 C#5 F#4 D5 A4'),('G','','G2 D3','B3 D4','G4','G1','B4 D4 A4 G4 D5 B4'),('A','','A2 E3','A3 C#4','E4','A1','A4 E4 C#5 A4 E5 C#5'),('B','','B2 F#3','B3 D4','F#4','B1','B4 F#4 D5 B4 F#5 D5'),('G2','','G2 D3','B3 D4','G4','G1','B4 D4 G4 D5 B4 G5')]
ez(kem,'kem',32,TM,lambda t:.60+.02*t/2,rel=.16,bag=1.05,giris=.045)
ez(kla,'kla',32,TM,.50,rel=.14,bag=1.03)
for b,a in enumerate(AK):
    t=32+2*b;pad(t,2.05,a[2],a[3],a[4],a[5],.40+.015*b,giris=.12,rel=.35);akis(t,6,a[6],.44)
bp(32,'D2:3 A2:2 A2:1 F#2:3 D2:2 D2:1 G2:3 D3:2 D3:1 A2:3 E2:2 E2:1 B2:3 F#2:2 F#2:1 G2:3 D2:2 G2:1',.70)
ritim(32,6,.80);zilvur(32,.30,'mp')
ez(kor,'kor',38,'E4:3 C#4:3 D4:3 F#4:3 G4:3 B4:3',.42,rel=.4,bag=1.04)

# ---------------- 44-48: çanlar (oyunun kendi çanları La Re Do# Fa#), sonra istiridye
pad(44,2.1,'D3 A3','C#4 F#4','','D2',.27);pad(46,1.05,'E3 B3','D4 G4','','E2',.27);bp(44,'D2:6 E2:3',.55)
for t,q in((44+E,'A5'),(45,'D5'),(45+2*E,'C#6'),(46+E,'F#5')):glo.nota('glo',m(q),t,1.6,.20,rel=1.4,oyna=0);arp.nota('arp',m(q)-12,t,1.5,.20,rel=.8,oyna=0)
for q,v in(('E6',.46),('E5',.40)):glo.nota('glo',m(q),47,2,v,rel=1.6,oyna=0)
arp.nota('arp',m('E5'),47,2,.55,rel=.9,oyna=0);kaydir(46.45,46.97,m('A3'),m('D5'),.24,.42);ucgen(47,.42)
pad(47,1.05,'G2 D3','B3 F#4','A4','G1',.36)

# ---------------- 48-54: koşu, deniz camları
ez(kem,'kem',48,'B4:2 D5:1 E5:2 G5:1 F#5:2 G5:1 A5:3 B5:2 A5:1 C#6:2 E6:1',lambda t:.62+.03*t,rel=.16,bag=1.05,giris=.045)
ez(flu,'flu',48,'B5:2 D6:1 E6:2 G6:1 F#6:2 G6:1 A6:3 B6:2 A6:1 G6:3',.40,rel=.2)
ez(kor,'kor',48,'D4:3 B3:3 A3:3 D4:3 G4:3 E4:3',.50,rel=.3,bag=1.04)
for t,s,a in((48,2,('G2 D3','B3 D4','G4','G1','B4 D4 G4 D5 B4 G5')),(50,2,('F#2 D3','A3 D4','A4','F#1','A4 D4 F#4 D5 A4 F#5')),(52,1,('E2 B2','G3 D4','B4','E1','G4 B4 E5')),(53,1,('A2 E3','A3 C#4','G4','A1','A4 C#5 E5'))):
    pad(t,s+.05,a[0],a[1],a[2],a[3],.48,giris=.1,rel=.3);akis(t,int(s*3),a[4],.50)
bp(48,'G2:3 D2:2 G2:1 F#2:3 D2:2 F#2:1 E2:3 A2:2 A2:1',.74);ritim(48,3,.95);zilkab(48,.8,.20)

# ---------------- 54-60: gece, fenere tırmanış
pad(54,2.2,'B2 F#3','B3 D4','','B1',.30,giris=.10,rel=.7);pad(56,2.1,'G2 D3','B3 F#4','','G1',.28);pad(58,1.05,'E3 B3','G3 D4','','E2',.30);pad(59,1.05,'A2 E3','A3 E4','','A1',.32)
arp.nota('arp',m('B1'),54,4,.55,rel=1.);akis(54,6,'B2 F#3 B3 D4 F#4 D4',.28);akis(56,6,'G2 D3 B3 D4 F#4 D4',.28)
ez(kem,'kem',54,'D6:4',.26,rel=1.6,giris=.3)
ez(kla,'kla',55,'F#4:2 B4:4 A4:2 D5:4',.40,rel=.5,bag=1.03)
for i,q in enumerate(ms('B3 C#4 D4 E4 F#4 G4 A4 B4 C#5')):
    v=.40+.022*i;kpz.nota('kpz' if i%2 else 'kpz2',q,57+i*E,.4,v,rel=.35,oyna=.006);arp.nota('arp',q+12,57+i*E,.8,v*.55,rel=.5,oyna=.006)
bp(57,'G2:3 E2:3 A2:3',.52)

# ---------------- 60-66: mercekler, lamba, nefes
pad(60,2.05,'G2 D3','B3 F#4','','G1',.34);bp(60,'G2:6',.5)
for t,q in((60+E,'D5'),(61,'F#5'),(61+2*E,'A5')):
    glo.nota('glo',m(q),t,2.2,.36,rel=1.6,oyna=0);glo.nota('glo',m(q)+12,t+.02,2.2,.22,rel=1.6,oyna=0);arp.nota('arp',m(q),t,2.2,.46,rel=1.,oyna=0);arp.nota('arp',m(q)-12,t,2.2,.36,rel=1.,oyna=0)
pad(62,2.02,'A2 E3','G3 D4','E4','A1',.36,giris=.35);pad(64,1.1,'A2 E3','G3 C#4','E4 G4','A1',.46,giris=.25,rel=.6)
akis(62,6,'A2 E3 A3 D4 G4 E4',.30);akis(64,3,'A3 C#4 E4',.38)
ez(kem,'kem',62,'A4:3 B4:3 C#5:4.5',lambda t:.34+.09*t,rel=.6,bag=1.04,giris=.12)
ez(kor,'kor',63,'E4:3 G4:3.6',.34,rel=.6)
# bir saniyelik nefes: tiz kemanlar, uzaktan büyüyen timpani ve zil
for q in('A5','E6'):ke2.nota('kem',m(q),64.7,1.34,.34,rel=.20,giris=.6,kat='v1')
tim.ornek('Percussion/Timpani/Rolls/Timpani2_Roll_v3_rr1_Sum.wav',63.6,.62,hiz=2**((45-47.55)/12),bas=.6,sure=2.42,giris=2.2,cikis=.06)
zilkab(66,1.9,.62);kaydir(65.2,65.97,m('A3'),m('A6'),.16,.56)

# ---------------- 66-82: ışık! tema bütün orkestrada
TF='A4:2 D5:4 C#5:2 F#5:4 E5:2 A5:4 G5:2 F#5:1 E5:3 D5:2 E5:1 F#5:2 A5:1 B5:3 A5:2 G5:1'
yv=lambda t:.92-.008*t
ez(kem,'kem',66,TF,yv,rel=.14,bag=1.05,giris=.03)
ez(ke2,'kem',66,'A5:2 D6:4 C#6:2 F#6:4 E6:2 D6:4 E6:3 C#6:3 D6:3 C#6:3 D6:3 B5:3',lambda t:.84-.012*t,rel=.16,bag=1.05,giris=.03)
ez(vio,'vio',66,' '.join(w.replace('5:','4:') if '5:' in w else w.replace('4:','3:') for w in TF.split()),lambda t:.80-.012*t,rel=.14,bag=1.05,giris=.03)
ez(flu,'flu',66,' '.join((w.split(':')[0][:-1]+str(int(w.split(':')[0][-1])+1)+':'+w.split(':')[1]) for w in TF.split()),.48,rel=.16,bag=1.03)
ez(kla,'kla',66,TF,.60,rel=.14,bag=1.03)
ez(kor,'kor',66,'D4:3 F#4:3 A4:6 B4:3 D4:3 C#4:3 E4:3 F#4:3 D4:3 G4:3 B3:3',lambda t:.86-.012*t,rel=.3,bag=1.04)
ez(kor,'kor',66,'A3:6 D4:6 G3:6 A3:6 B3:6 D4:6',.66,rel=.3,bag=1.04)
TUM=[('D2 A2 D3','F#3 A3 D4','F#4 A4','D2','D2:3 A2:2 A2:1','A4 D4 C#5 F#4 E5 A4'),('F#2 A2 D3','A3 D4','F#4 A4','F#1','F#2:3 D2:2 D2:1','A4 D4 C#5 F#4 D5 A4'),('G2 D3 G3','B3 D4','G4 B4','G1','G2:3 D3:2 D3:1','B4 D4 A4 G4 D5 B4'),('A2 E3 A3','C#4 E4','G4 A4','A1','A2:3 E2:2 E2:1','A4 E4 C#5 A4 E5 C#5'),('B2 F#3','B3 D4','F#4 B4','B1','B2:3 F#2:2 F#2:1','B4 F#4 D5 B4 F#5 D5'),('G2 D3 G3','B3 D4','G4 B4','G1','G2:3 D2:2 G2:1','B4 D4 G4 D5 B4 G5')]
for b,a in enumerate(TUM):
    t=66+2*b;v=.80-.035*max(0,b-1);pad(t,2.05,a[0],a[1],a[2],a[3],v,giris=.05,rel=.3);bp(t,a[4],.9-.03*b);akis(t,6,a[5],.62-.02*b);akis(t,6,a[5].replace('5','7').replace('4','6').replace('7','6') if 0 else ' '.join(q[:-1]+str(int(q[-1])+1) for q in a[5].split()),.17-.010*b,tr=glo,ins='glo')
ritim(66,4,1.15);ritim(74,2,.85)
for t,q,v in((66,38,1.),(68,42,.62),(70,43,.66),(72,45,.72),(74,47,.55),(76,43,.42)):
    tim.ornek('Percussion/Timpani/Rolls/Timpani2_Roll_v5_rr1_Sum.wav',t-.004,v*.9,hiz=2**((q-47.6)/12),bas=.0,sure=.16 if 0 else 1.1,giris=.001,cikis=1.05)
davul(66,1.,'ff',.70);zilvur(66,.95,'ff');zilvur(74,.42,'f')
# 78-82: ateş kısılır, çay koyulur
pad(78,1.05,'E3 B3','G3 D4','B4','E2',.44,giris=.15);pad(79,1.05,'A2 E3','G3 C#4','A4','A1',.38,giris=.15);pad(80,2.1,'D3 A3','D4 F#4','','D2',.28,giris=.2,rel=.6);pad(82,2.1,'D3 B3','D4 G4','','D2',.25,giris=.3,rel=.6)
ez(kem,'kem',78,'F#5:2 G5:1 E5:3',lambda t:.50-.12*t,rel=.35,bag=1.04);ez(kla,'kla',78,'F#5:2 G5:1 E5:3 D5:6 B4:2 D5:1 G4:3',lambda t:.46-.02*t,rel=.4,bag=1.03)
akis(78,3,'E3 B3 G4',.36);akis(79,3,'A3 C#4 E4',.32);akis(80,6,'D3 A3 D4 F#4 A4 F#4',.28);akis(82,6,'D3 B3 D4 G4 B4 G4',.26);bp(78,'E2:3 A2:3',.42);bp(80,'D2:1.5',.26);bp(82,'D2:1.5',.20)

# ---------------- 84-94: başlık
ez(arp,'arp',84,'A5:1 D5:1 C#6:1 F#5:1 E6:1 A5:1 D6:3',lambda t:.40+.08*t,rel=.9,oyna=.003);ez(glo,'glo',84,'A5:1 D5:1 C#6:1 F#5:1 E6:1 A5:1 D6:3',lambda t:.34+.05*t,rel=1.4,oyna=.003);ez(arp,'arp',84,'A4:1 D4:1 C#5:1 F#4:1 E5:1 A4:1',.30,rel=.8,oyna=.003)
pad(84,1.05,'E3 B3','G3 D4','','E2',.32,giris=.3);pad(85,1.05,'A2 E3','G3 D4','E4','A1',.46,giris=.25);zilkab(86,1.3,.34)
pad(86,2.3,'D2 A2 D3','A3 D4 F#4','F#4 A4 D5','D2',.66,giris=.06,rel=.9);pad(88.1,2.2,'D3 G3','B3 D4','F#4 B4','D2',.42,giris=.3,rel=.9);pad(90.2,2.4,'D2 A2','A3 D4','F#4 A4','D2',.32,giris=.4,rel=1.8)
ez(kem,'kem',86,'D5:6 B4:3 D5:3 A4:8',lambda t:.60-.055*t,rel=1.2,bag=1.03,giris=.05);ez(kor,'kor',86,'F#4:6 G4:6 F#4:6',lambda t:.56-.05*t,rel=1.,bag=1.03);ez(kor,'kor',86,'A3:6',.52,rel=1.)
for q in ms('D2 A2 D3 F#3 A3'):arp.nota('arp',q,86+rng.uniform(0,.03),4,.52,rel=1.4)
tim.ornek('Percussion/Timpani/Rolls/Timpani2_Roll_v5_rr1_Sum.wav',86,.42,hiz=2**((38-47.6)/12),sure=1.1,giris=.001,cikis=1.05);zilvur(86,.34,'mp')
ez(arp,'arp',88,'A4:2 D4:2 C#5:2 F#4:2 E5:2 A4:2 D5:3',.36,rel=1.2);ez(glo,'glo',88,'A5:2 D5:2 C#6:2 F#5:2 E6:2 A5:2 D6:3',.18,rel=1.6,oyna=.004)
arp.nota('arp',m('D3'),92,4,.40,rel=2.);arp.nota('arp',m('D2'),92.02,4,.36,rel=2.)

# ---------------- karışım
import time;t0=time.time();ir=salon();kuru=np.zeros((N,2),np.float32);gon=np.zeros((N,2),np.float32);rap={}
os.makedirs(B+'/iz',exist_ok=True)
for ad,q in I.items():
    y=q.cikti();kuru+=y*(1-.25*q.yanki);gon+=y*q.yanki;rap[ad]=(float(np.abs(y).max()),float(np.sqrt((y**2).mean())));np.save(B+'/iz/'+ad+'.npy',y.astype(np.float16))
gon=sosfilt(butter(2,160,'high',fs=SR,output='sos'),gon,axis=0);w=yanki(gon,ir)
y=kuru+w*.95;np.save(B+'/muzik.npy',y.astype(np.float32));sf.write(B+'/muzik.wav',y/np.abs(y).max()*.9,SR,subtype='PCM_24')
print('tepe',np.abs(y).max(),'yankı/kuru rms',np.sqrt((w**2).mean())/np.sqrt((kuru**2).mean()),round(time.time()-t0,1),'sn');print(' '.join(f'{k}:{a:.2f}/{b:.3f}' for k,(a,b) in rap.items()))
