from sdf import *
HEAD_O=np.array([0,281.,205.]);HEAD_R=rot(8,0,0)
HS=1.06
EYE_C=np.array([20.2,2.6,22.]);EYE_R=13.0;EYE_ROT=rot(-3,17,0);EYE_SL=rot(0,0,8);EYE_UP,EYE_LO=9.7,8.7
EAR_C=np.array([25.,28.,-8.]);EAR_ROT=rot(-7,28,0)@rot(0,0,-22)
def cat():
    s=Shape()
    # gövde
    s.ell((0,181,56),(43,53,90),8,(4,0,0),tag='rib')
    s.ell((0,176,112),(33,41,40),22,tag='chest')
    s.ell((0,183,-46),(42,45,92),30,(-2,0,0),tag='belly')
    s.ell((0,194,-128),(37,41,50),30,(-8,0,0),tag='rump')
    s.cone((13,213,-118),(12,214,50),15,14,16,mir=1,tag='loin')
    # boyun
    s.cone((0,203,104),(0,258,180),40,33,26,tag='neck')
    s.cone((0,170,122),(0,240,186),28,24,26,tag='throat')
    # omuz + ön bacak
    s.cone((19,229,86),(35,173,136),14,20,26,sx=.8,mir=1,tag='scap')
    s.cone((36,171,136),(39,134,102),20,16.5,20,sx=.85,mir=1,tag='humer')
    s.ell((37,162,100),(13,30,28),22,(12,0,0),mir=1,tag='tricep')
    s.cone((39,136,101),(35,46,110),17,10,16,mir=1,tag='fore')
    s.ell((39,134,90),(9,12,10),10,mir=1,tag='elbow')
    s.ell((35,43,110),(11.2,12,11.4),8,mir=1,tag='wrist')
    s.cone((35,40,110),(35,17,118),10.4,11.5,8,mir=1,tag='meta')
    s.ell((35,12.5,123),(16.2,12,19),8,mir=1,tag='paw')
    for dx,dz,r in((-10.4,132,6.9),(-3.6,138.5,7.4),(3.8,138.5,7.4),(10.6,132,6.9)):
        s.ell((35+dx,8.8,dz),(r*.92,r*1.16,r*1.5),2.6,(0,dx*1.3,0),mir=1,tag='toe')
    # kalça + arka bacak
    s.cone((30,196,-132),(42,146,-98),36,25,30,sx=.7,mir=1,tag='thigh')
    s.cone((28,190,-154),(41,120,-134),24,15,24,sx=.75,mir=1,tag='ham')
    s.ell((38,150,-121),(14,30,24),16,(-18,0,0),mir=1,tag='hamf')
    s.ell((43,140,-88),(14,18,15),20,mir=1,tag='knee')
    s.cone((36,178,-62),(42,146,-86),10,11,30,mir=1,tag='flank')
    s.cone((43,134,-101),(37,84,-163),20,9.4,16,sx=.82,mir=1,tag='calf')
    s.cone((41,117,-141),(37,84,-174),9,5.4,12,mir=1,tag='achil')
    s.ell((37,80,-170),(9,11,9.5),7,mir=1,tag='hock')
    s.cone((37,77,-168),(37,18,-152),9.2,10.4,7,mir=1,tag='mtars')
    s.ell((37,12,-144),(15,11.5,21),8,mir=1,tag='hpaw')
    for dx,dz,r in((-9.6,-134,6.5),(-3.3,-128,6.9),(3.5,-128,6.9),(9.8,-134,6.5)):
        s.ell((37+dx,8.4,dz),(r*.92,r*1.16,r*1.5),2.6,(0,dx*1.3,0),mir=1,tag='htoe')
    # kuyruk
    T=[(0,212,-160,15.5),(0,212,-200,11.6),(0,212,-290,9.4),(0,212,-390,7.8),(0,212,-466,5)]
    for a,b in zip(T[:-1],T[1:]):s.cone(a[:3],b[:3],a[3],b[3],16 if a[3]>13 else 1.5,tag='tail')
    # kafa: yavru kedi oranları (geniş alın, iri yuvarlak göz, kısa burun, dolgun yanak)
    s.frame(HEAD_O,HEAD_R,HS)
    s.ell((0,7.5,-8),(37.5,33,38.5),16,tag='skull')
    s.ell((25.5,-8,5.5),(16.5,17.5,22),16,(0,-14,0),mir=1,tag='cheek')
    s.cone((20,-15,-6),(6,-20.5,24),10,7,14,mir=1,tag='jaw')
    s.cone((0,18,13),(0,-1,37.5),14,7.2,13,sx=1.0,tag='bridge')
    s.ell((13,20.5,15.5),(14,9,13),12,(20,0,-12),mir=1,tag='brow')
    s.ell((8.9,-12.2,33.4),(11.4,9.3,12.2),4.5,(4,16,0),mir=1,tag='pad')
    s.ell((0,-8,34),(7.5,8,10.5),6,tag='muzz')
    s.ell((0,-21.8,29.6),(9.4,6.3,9.2),6,tag='chin')
    s.ell((0,-4.0,42.6),(5.7,3.9,4.4),3.5,(18,0,0),tag='nose')
    s.ell((3.2,-5.4,43),(2.8,2.6,3.4),2,mir=1,tag='nosw')
    s.ell((3.5,-6.3,46.4),(1.5,.85,2.4),1.2,(0,24,-24),mir=1,op=1,tag='nostr')
    s.ell(EYE_C,(EYE_R+1.7,)*3,5,mir=1,tag='lid')
    s.cone((0,-11,46.6),(0,-15.6,45),.6,.6,1.2,op=1,tag='phil')
    s.cone((0,-15.8,44.6),(9.6,-19.3,41),.8,.8,1.6,mir=1,op=1,tag='mou')
    s.cone((9.6,-19.3,41),(19.5,-15.2,30),.8,.5,1.6,mir=1,op=1,tag='mou')
    s.slab(EYE_C,EYE_ROT@EYE_SL,(12.0,EYE_UP,EYE_LO,1.0),1.4,mir=1,tag='slit')
    s.ell(EYE_C,(EYE_R+.25,)*3,0,mir=1,op=1,tag='sock')
    s.ell((26,21.5,-19),(12,13,11),12,(0,0,-30),mir=1,tag='earb')
    s.cone((36,24,-9),(33,4,-5),5.5,8,10,mir=1,tag='earl')
    s.ear(EAR_C,EAR_ROT,(18.5,46,17.5,1.35,1.5),7,tag='ear')
    s.ell(EAR_C+EAR_ROT@np.array([0,3,-3.]),(11,13,9.5),6,(0,30,-20),mir=1,op=1,tag='concha')
    s.frame()
    return s
if __name__=='__main__':
    import time,sys
    A=cat().arr();print(A.shape);t=time.time()
    a=view(A,90,4,(0,165,-90),(660,440),1.05);b=view(A,28,14,(0,165,10),(400,440),1.05);d=view(A,160,35,(0,165,-20),(400,440),1.15)
    save([a,b,d],'c1.png');print(time.time()-t);t=time.time()
    c=[view(A,y,p,tuple(HEAD_O+np.array([0,6,0])),(440,440),.38) for y,p in((0,-4),(38,4),(90,0))]
    save(c,'c2.png');print(time.time()-t)
