# tüy boyu, tüy yönü, renk maskeleri, göz kapağı açısı -> paket
import numpy as np, json, base64
from catdef import *
from rig import B,NAMES,PAR,J,E,H
d=np.load('cat_mesh.npz');V,F,N=d['V'],d['F'],d['N'];W=np.load('cat_w.npy');W/=W.sum(1)[:,None]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# kulak kemiği yalnız kulağı oynatsın: baştaki payını kafaya devret
_p=(V-HEAD_O)@HEAD_R/HS
for _s,_n in((1,'earL'),(-1,'earR')):
    _q=(_p*[_s,1,1]-EAR_C)@EAR_ROT;_m=ss(-3,11,_q[:,1])*ss(30,21,np.abs(_q[:,0]))*ss(-34,-24,_q[:,2])*ss(16,8,_q[:,2])*(_p[:,0]*_s>4)
    _i,_h=NAMES.index(_n),NAMES.index('head');_t=W[:,_i]+W[:,_h];W[:,_i]=_t*_m;W[:,_h]=_t*(1-_m)
ix=lambda *n:[NAMES.index(q) for q in n]
def LR(*n):return ix(*[q+s for q in n for s in 'LR'])
wt=lambda L:W[:,L].sum(1)
T=ix(*[f't{i}' for i in range(1,13)]);wH=wt(ix('head','earL','earR'));wTail=wt(T);wEar=wt(ix('earL','earR'))
x,y,z=V.T;ax=np.abs(x)
# kafa yerel (sol tarafa katlanmış)
P=(V-HEAD_O)@HEAD_R/HS;P[:,0]=np.abs(P[:,0]);px,py,pz=P.T;PN=N@HEAD_R;PN[:,0]*=np.sign(x)+(x==0)
eR=EAR_ROT;ep=(P-EAR_C)@eR;en=PN@eR;earIn=(ep[:,1]>1)&(np.abs(ep[:,0])<20)&(np.abs(ep[:,2])<24)&(wH>.5)
eh=np.clip(ep[:,1]/46,0,1);inner=ss(.0,.35,en[:,2])*ss(-1,5,ep[:,1])*(ep[:,2]>-22)*(np.abs(ep[:,0])<19)*(wH>.5)*(ep[:,1]<48)
isEar=ss(.35,.75,wEar)
# --- tüy boyu (mm)
LB=dict(pelvis=13,sp1=12,sp2=12,sp3=13,nk1=18,nk2=15,head=5,earL=2.4,earR=2.4)
for i,v in enumerate((14,17,20,22,23,23,23,23,22,21,19,15)):LB[f't{i+1}']=v
for s in 'LR':LB.update({'sc'+s:12,'hu'+s:10,'fo'+s:5.5,'pa'+s:3.4,'to'+s:2.4,'th'+s:14,'sh'+s:8,'me'+s:3.6,'tt'+s:2.6})
L=W@np.array([LB[n] for n in NAMES]);tor=wt(ix('pelvis','sp1','sp2','sp3'))
L+=3*ss(-.3,-.9,N[:,1])*tor+6*ss(.2,.8,N[:,2])*wt(ix('sp3','nk1','nk2'))+5*ss(-.3,-.8,N[:,2])*wt(LR('th'))
face=1.5+1.8*ss(34,8,pz)+1.2*ss(10,34,py)+6.5*ss(16,-14,pz)*ss(14,-12,py)+2.*ss(4,-20,pz)
L=L*(1-ss(.5,.95,wH))+face*ss(.5,.95,wH)
L=L*(1-isEar)+(3.4-1.3*eh)*isEar;L=L*(1-inner)+(.9+5.*ss(12,0,ep[:,1])*ss(4,-14,ep[:,0]))*inner
# --- göz kapakları
eR2=EYE_ROT@EYE_SL;q=(P-EYE_C)@eR2;a,up,lo=12.0,EYE_UP,EYE_LO;R1=(a*a+up*up)/(2*up);R2=(a*a+lo*lo)/(2*lo)
X=np.clip(q[:,0],-a,a);Yu=np.sqrt(np.maximum(R1*R1-X*X,0))+up-R1;Yl=-(np.sqrt(np.maximum(R2*R2-X*X,0))+lo-R2);re=EYE_R+.6
ph=lambda Y:np.arctan2(Y,np.sqrt(np.maximum(re*re-X*X-Y*Y,1.)))
pu,pl=ph(Yu),ph(Yl);pc=-np.radians(13)*(1-(X/a)**2);f=np.arctan2(q[:,1],q[:,2]);rho=np.linalg.norm(q,axis=1)
rad=1-ss(EYE_R+3.2,EYE_R+10,rho);front=(q[:,2]>-3)&(wH>.6);side=1-ss(a,a+5,np.abs(q[:,0]))
lid=np.where(f>pc,(pc-pu)*(1-ss(0,1,(f-pu)/.85)),(pc-pl)*(1-ss(0,1,(pl-f)/.75)))*rad*front*side
rimd=np.where(f>pc,(f-pu),(pl-f))*re;onLid=rad*front*side*(1-ss(1.,4.5,rimd));rim=rad*front*(np.abs(q[:,0])<a+2.5)*(1-ss(.1,1.3,rimd))*(rho<EYE_R+2.6)
L=L*(1-onLid)+.7*onLid
# --- burun, ağız
nd=np.sqrt(((px)/5.9)**2+((py+4.4)/3.9)**2+((pz-44)/5.2)**2);nose=(1-ss(.92,1.12,nd))*(pz>39)
nostr=(1-ss(.8,1.5,np.sqrt(((px-3.5)/1.7)**2+((py+6.3)/1.2)**2+((pz-46)/2.6)**2)))
def seg(p,a,b):
    a,b=np.array(a,float),np.array(b,float);t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1);return np.linalg.norm(p-a-t[:,None]*(b-a),axis=1)
mou=np.minimum(seg(P,(0,-15.8,44.6),(9.6,-19.3,41)),seg(P,(9.6,-19.3,41),(19.5,-15.2,30)));phil=seg(P,(0,-9,47),(0,-15.6,45))
lip=np.maximum(1-ss(.7,1.7,mou),(1-ss(.5,1.3,phil))*.8)*(wH>.8)
L*=1-np.clip(nose+lip*.8,0,1)
# --- alacalı desen: başta iki leke, kuyruk, omuzda bir damga
def noise(p,s,seed):
    r=np.random.RandomState(seed);o=0
    for k in range(6):
        w=r.randn(3);w/=np.linalg.norm(w);o=o+np.sin((p@w)/s*(1+.35*k)+r.rand()*6.28)/(1+.35*k)
    return o/2.6
n1=noise(V,9.,1);n2=noise(V,4.,2)
blaze=ss(4.5,10,px+n1*2.2+n2-ss(30,5,py)*0)          # ortadaki beyaz akıtma
cap=1-ss(.86,1.06,np.sqrt(((px-22)/24)**2+((py-27)/19.5)**2+((pz+2)/33)**2)+n1*.075+n2*.03)
aub=blaze*cap*ss(.5,.9,wH);aub=np.maximum(aub,isEar*(1-inner)*ss(.3,.6,wH))
aub=np.maximum(aub,ss(.25,.6,wTail+n1*.1))
sh=np.sqrt(((x-26)/25)**2+((y-228)/40)**2+((z-52)/30)**2);aub=np.maximum(aub,1-ss(.72,1.02,sh+n1*.12))
ring=.5+.5*np.sin((z+n1*5)/11.);dark=np.clip(lip*.9+nostr*1.5+rim*1.0,0,1)
dark=np.maximum(dark,.0);tone=np.where(wTail>.5,ring*.35,.0)
pink=np.clip(nose+inner*.8+onLid*.06,0,1)*(1-np.clip(rim*1.2+lip,0,1))
pad=(N[:,1]<-.55)*(y<7)*(wt(LR('to','tt','pa','me'))>.5);pink=np.maximum(pink,pad*.9);L=np.where(pad,.8,L)
aub=aub*(1-np.clip(nose+inner,0,1))*(1-.0*tone)
# --- tüy yönü
tip=np.array([0,-2,44.]);fh=P-tip;fh/=np.linalg.norm(fh,axis=1)[:,None]+1e-9;fh+=np.c_[0*px,.25*ss(0,20,py)-.35*ss(5,-20,py),-.55+0*px]
fe=np.tile(eR@np.array([0,1.,0]),(len(V),1));fh=fh*(1-isEar)[:,None]*1.+fe*isEar[:,None]
fh[:,0]*=np.where(x<0,-1,1);fh=fh@HEAD_R.T
D={n:(0,-.18,-1) for n in NAMES}
for i in range(1,13):D[f't{i}']=(0,-.12,-1)
D.update(sp3=(0,-.35,-1),nk1=(0,-.55,-.85),nk2=(0,-.5,-.9))
for s,m in(('L',1),('R',-1)):D.update({'sc'+s:(.1*m,-.6,-.8),'hu'+s:(.1*m,-.8,-.6),'fo'+s:(0,-1,-.25),'pa'+s:(0,-1,.3),'to'+s:(0,-.35,1),'th'+s:(.05*m,-.75,-.7),'sh'+s:(0,-.75,-.7),'me'+s:(0,-1,.15),'tt'+s:(0,-.3,1)})
fb=(W*(np.array(NAMES)!='head'))@np.array([D[n] for n in NAMES]);k=ss(.45,.9,wH)[:,None];fl=fb*(1-k)+fh*k
fl-=N*(fl*N).sum(1)[:,None];fl/=np.linalg.norm(fl,axis=1)[:,None]+1e-6
# --- en güçlü 4 kemik
o=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,o,1);w4/=w4.sum(1)[:,None];wi=np.round(w4*255).astype(int);wi[:,0]+=255-wi.sum(1)
b64=lambda a:base64.b64encode(a.tobytes()).decode()
lo_,hi_=V.min(0),V.max(0);q16=np.round((V-lo_)/(hi_-lo_)*65535).astype('<u2');i8=lambda a:np.clip(np.round(a*127),-127,127).astype('i1');u8=lambda a:np.clip(np.round(a*255),0,255).astype('u1')
# üçgen sırası: köşe önbelleği için x yerine z'ye göre
eyeW=[H(EYE_C,s) for s in(1,-1)];axw=HEAD_R@eR2@np.array([1.,0,0]);RE=HEAD_R@eR2
out=dict(n=len(V),lo=lo_.round(3).tolist(),hi=hi_.round(3).tolist(),pos=b64(q16),nor=b64(i8(N)),flo=b64(i8(fl)),
 mas=b64(np.c_[u8(aub),u8(pink),u8(dark),u8(np.clip(L/26,0,1))]),lid=b64(i8(lid/1.2)),ton=b64(u8(tone)),si=b64(o.astype('u1')),sw=b64(wi.astype('u1')),idx=b64(F.astype('<u2')),
 bones=[[n,p,*np.round(j,2).tolist()] for n,p,j in zip(NAMES,PAR,J)],eye=dict(c=np.round(eyeW,3).tolist(),r=EYE_R*HS,ax=np.round(axw,4).tolist(),m=np.round(RE,4).ravel().tolist()),
 head=dict(o=HEAD_O.tolist(),m=np.round(HEAD_R,5).ravel().tolist(),s=HS),tail=[212,-163,-464])
json.dump(out,open('pamuk.json','w'),separators=(',',':'));import os
print('pamuk.json KB',os.path.getsize('pamuk.json')//1024,'boy mm',L.min().round(1),L.max().round(1),'kapak',np.degrees(lid.min()).round(),np.degrees(lid.max()).round(),(np.abs(lid)>.02).sum(),'nose',(nose>.5).sum(),'aub',(aub>.5).mean().round(2))
