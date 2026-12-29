# çalgıların bölüm bölüm duyulan düzeyi (K ağırlıklı, dB)
import numpy as np,os,sys
from scipy.signal import bilinear,lfilter
SR=48000;B=os.path.dirname(os.path.abspath(__file__))
def K(x):
    b,a=[1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585];x=lfilter(b,a,x,axis=0);b,a=[1,-2,1],[1,-1.99004745483398,.99007225036621];return lfilter(b,a,x,axis=0)
def db(x):return 10*np.log10((x**2).mean()*2+1e-12)-.691
if __name__=='__main__':
    S=[('0-4',0,4),('4-10',4,10),('10-18',10,18),('18-24',18,24),('24-30',24,30),('30-32',30,32),('32-38',32,38),('38-44',38,44),('44-48',44,48),('48-54',48,54),('54-60',54,60),('60-64',60,64),('64-66',64,66),('66-72',66,72),('72-78',72,78),('78-84',78,84),('84-88',84,88),('88-93',88,93)]
    F=sorted(os.listdir(B+'/iz'));print('      '+' '.join(f'{a[0]:>6}' for a in S))
    for f in F:
        y=K(np.load(B+'/iz/'+f).astype(np.float64));print(f'{f[:-4]:5}',' '.join((f'{db(y[int(a*SR):int(b*SR)]):6.0f}' if np.abs(y[int(a*SR):int(b*SR)]).max()>1e-4 else '     .') for _,a,b in S))
    y=K(np.load(B+'/muzik.npy').astype(np.float64));print('hepsi',' '.join(f'{db(y[int(a*SR):int(b*SR)]):6.1f}' for _,a,b in S))
