# etek kumaşı: her yönde döşenebilen küçük çiçek deseni (16 cm × 16 cm)
import numpy as np,sys
from PIL import Image,ImageDraw,ImageFilter
def desen(cik,zemin,cicek,gobek,yaprak,nokta,n=512,U=4,seed=11,boy=(20,27),adet=46):
    r=np.random.RandomState(seed);N=n*U;im=Image.new('RGB',(N,N),zemin);d=ImageDraw.Draw(im);yer=[]
    def ciz(f):
        for ox in(-N,0,N):
            for oy in(-N,0,N):f(ox,oy)
    def uzak(x,y,m):return all(np.hypot((x-a+N/2)%N-N/2,(y-b+N/2)%N-N/2)>m+c for a,b,c in yer)
    for k in range(14000):
        if len(yer)>=adet:break
        x,y=r.rand(2)*N;b=r.uniform(*boy)*U
        if not uzak(x,y,b*1.12):continue
        yer.append((x,y,b*1.05));a0=r.rand()*6.28;c=np.array(cicek[r.randint(len(cicek))]);np5=5 if r.rand()<.72 else 7
        for q in range(r.randint(1,3)):# yaprak
            a=r.rand()*6.28;L=b*r.uniform(1.15,1.5);w=b*.20;y_=np.array(yaprak)+r.randint(-10,10)
            def f(ox,oy):
                t=np.linspace(0,1,14);X=x+ox+np.cos(a)*L*t;Y=y+oy+np.sin(a)*L*t;h=w*np.sin(np.pi*np.clip((t-.38)/.62,0,1))**.8;P=[(X[i]-np.sin(a)*h[i],Y[i]+np.cos(a)*h[i]) for i in range(14)]+[(X[i]+np.sin(a)*h[i],Y[i]-np.cos(a)*h[i]) for i in range(13,-1,-1)];d.polygon(P,fill=tuple(int(v) for v in y_))
            ciz(f)
        for j in range(np5):
            a=a0+j*2*np.pi/np5;R=b*.60;pw=b*(.44 if np5==5 else .29);pl=b*.46
            for kat,(m,s_) in enumerate(((1.,1.),(.80,.62))):
                ck=np.clip(c*(1.0 if kat==0 else 1.0)+(np.array([14,16,14]) if kat else 0),0,255)
                def f(ox,oy):
                    t=np.linspace(0,2*np.pi,26);ex=np.cos(t)*pl*(m if kat==0 else .72);ey=np.sin(t)*pw*(1 if kat==0 else .55);X=x+ox+np.cos(a)*(R+ex)-np.sin(a)*ey;Y=y+oy+np.sin(a)*(R+ex)+np.cos(a)*ey;d.polygon(list(zip(X,Y)),fill=tuple(int(v) for v in ck))
                ciz(f)
        g=b*.25
        def f(ox,oy):d.ellipse([x+ox-g,y+oy-g,x+ox+g,y+oy+g],fill=gobek)
        ciz(f)
    for k in range(4000):# aralara minik tomurcuklar
        x,y=r.rand(2)*N;b=r.uniform(3.6,6.0)*U
        if len(yer)>adet+58:break
        if not uzak(x,y,b*2.1):continue
        yer.append((x,y,b*1.3));c=nokta[r.randint(len(nokta))]
        def f(ox,oy):d.ellipse([x+ox-b*.62,y+oy-b*.62,x+ox+b*.62,y+oy+b*.62],fill=c)
        ciz(f)
    a=np.asarray(im.resize((n,n),Image.LANCZOS)).astype(np.float32);Y,X=np.mgrid[0:n,0:n];doku=1+.020*np.sin(X*np.pi)*np.cos(Y*np.pi)+r.randn(n,n)*.012;a=np.clip(a*doku[...,None],0,255);Image.fromarray(a.astype('u1')).save(cik,quality=84,method=6);print(cik,len(yer))
desen('modeller/etek.webp',(243,233,217),[(203,84,118),(222,128,146),(203,84,118),(112,140,182)],(228,172,70),(122,142,104),[(222,128,146),(122,142,104),(128,152,190),(228,172,70)])

