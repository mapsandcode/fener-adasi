# Kareleri, yazıları ve geçişleri birleştirip ffmpeg'e verir: birlestir.py CIKTI.mp4 [ölçek] [baş] [son]
import sys,json,subprocess,os,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
H='atolye/fragman/';Z=json.loads(subprocess.run(['node',H+'kurgu.js'],capture_output=True,text=True,check=True).stdout)
FPS=Z['FPS'];BAS=Z['BAS'];TOP=int(round((Z['SON']+BAS)*FPS));cik=sys.argv[1];olc=float(sys.argv[2]) if len(sys.argv)>2 else 1;f0=int(float(sys.argv[3])*FPS) if len(sys.argv)>3 else 0;f1=int(float(sys.argv[4])*FPS) if len(sys.argv)>4 else TOP
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def kare(ad,i):
    n=len(os.listdir(H+'kare/'+ad));return np.asarray(Image.open(f'{H}kare/{ad}/{min(max(i,0),n-1):04d}.jpg').convert('RGB'),np.float32)
@lru_cache(None)
def yazi(ad):
    q=np.asarray(Image.open(H+'yazi/'+ad+'.png').convert('RGBA'),np.float32);ys,xs=np.where(q[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;q=q[y0:y1,x0:x1];return q[...,:3].copy(),q[...,3:]/255,y0,x0
def bas(f,ad,g):
    if g is None:return
    c,a,y,x=yazi(ad);h,w=a.shape[:2];a=a*g;f[y:y+h,x:x+w]=f[y:y+h,x:x+w]*(1-a)+c*a
def ciz(n):
    t=n/FPS-BAS;f=np.zeros((1080,1920,3),np.float32);C=Z['CEK'];son=C[-1][2]
    k=max([i for i,c in enumerate(C) if round(c[1]*FPS)<=round(t*FPS)],default=None)
    if k is not None and t<son+.001:
        ad,a,b=C[k][:3];r=kare(ad,int(round((t-a+(C[k][3] if len(C[k])>3 else 0))*FPS)))
        if k and C[k-1][0] in Z['GEC']:
            g=Z['GEC'][C[k-1][0]];u=(t-a+1/FPS)/(g+1/FPS)
            if u<1:o=kare(C[k-1][0],int(round((t-C[k-1][1])*FPS)));w=sm(0,1,u);r=r*w+o*(1-w)
        # açılış ve kapanış kararması
        g=sm(0,1.3,t)*(1-sm(91.7,son-.05,t));f[132:948]=r*g
    for i,(a,b,_) in enumerate(Z['ALT']):
        if a-.01<t<b+.01:bas(f,'alt%02d'%i,sm(a,a+.22,t)*(1-sm(b-.25,b,t)))
    kap=1-sm(91.9,93.3,t)
    for ad,a,b in Z['BUY']:
        if a-.01<t<b+.01:bas(f,ad,sm(a,a+(.9 if a>80 else .35),t)*(1-sm(b-.3,b,t))*kap)
    # başlık soldan sağa ışıkla açılır, müziğin vuruşunda tamamlanır
    if 84.5<t<93.4:
        c,al,y,x=yazi('bas');w=al.shape[1];u=(t-84.55)/1.55;X=np.arange(w)/w;m=np.clip((u*1.35-X)/.35,0,1);m=m*m*(3-2*m);bas(f,'bas',(m[None,:,None]*kap).astype(np.float32))
    o=np.clip(f+.5,0,255).astype(np.uint8)
    if olc!=1:o=np.asarray(Image.fromarray(o).resize((int(1920*olc)//2*2,int(1080*olc)//2*2),Image.LANCZOS))
    return o.tobytes()
W,HH=(int(1920*olc)//2*2,int(1080*olc)//2*2)
if __name__=='__main__':
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HH}','-r',str(FPS),'-i','-','-ss',str(f0/FPS),'-i',H+'karisim.wav','-t',str((f1-f0)/FPS),'-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','ultrafast','-crf','9','-x264-params','keyint=30:colorprim=bt709:transfer=bt709:colormatrix=bt709','-c:a','pcm_s24le',cik],stdin=subprocess.PIPE)
    with ThreadPoolExecutor(3) as e:
        B=[]
        for n in range(f0,f1):
            B.append(e.submit(ciz,n))
            if len(B)>=12:p.stdin.write(B.pop(0).result())
        for q in B:p.stdin.write(q.result())
    p.stdin.close();print('ffmpeg',p.wait(),round(os.path.getsize(cik)/1e6,1),'MB',f1-f0,'kare')
