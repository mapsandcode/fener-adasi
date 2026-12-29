/* ---------- Etek: kumaş benzetimi. Kaba bir parçacık ağı bacaklara çarpar, koşarken ve rüzgârda savrulur; görünen kumaş onun üstünden düzgün geçer ---------- */
const ETEK={doku:resim('etek.webp',true,1),A:6,B:15,KAT:.011,DOKU:.205,
 /* bacak ve kalça kapsülleri: kemik, yerel uçlar (kaçık merkez), yarıçaplar; ölçüler vücut örgüsünden */
 KAP:[['kok','kok',[.050,-.050,-.028],[-.050,-.050,-.028],.088,.088],...[1,-1].flatMap(m=>{const s=m>0?'L':'R';return[['ba'+s,'al'+s,[m*-.003,0,.020],[m*-.005,0,.016],.095,.066],['al'+s,'ay'+s,[m*.004,0,-.013],[m*.006,.085,-.013],.058,.040]]})]};/* A: iki sütun arasındaki dilim, B: boyuna sıra */
const etekM=()=>kumas(new THREE.MeshStandardMaterial({color:0xffffff,map:ETEK.doku,roughness:.92,side:2}),{k:'etek',dol:'vec3(1.05,1.,.95)',ysm:'.4',
 renk:'float dk=vn(vec3(vMapUv*vec2(330.,330.),1.)),dk2=vn(vec3(vMapUv*26.,3.));diffuseColor.rgb*=(.90+.12*dk+.08*dk2)*mix(.70,1.,vAo);',nor:'{float w=smoothstep(1.2,.3,fwidth(vMapUv.x)*330.);normal=bmp(normal,-vViewPosition,(dk*.00022+dk2*.0004)*w,.0004);}',
 isik:`{vec3 l=directLight.direction;float nl=dot(normal,l),nv=saturate(dot(normal,geometryViewDir));reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*(saturate(-nl)*.17+(saturate((nl+.35)/1.35)-saturate(nl))*.20)*vAo;reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*pow(1.-nv,3.)*.12;}`});
const etekYap=K=>{const D=K.D.etek,M=D.M,N=D.K,n=M*N,{A,B}=ETEK,NU=M*A,J=K.J,q0=new Float32Array(D.p),E=K.etek={M,N,n,q0,x:new Float32Array(n*3),y:new Float32Array(n*3),g:new Float32Array(n*3),ox:new Float32Array(M),oz:new Float32Array(M),ld:new Float32Array(n),lb:new Float32Array(n),sg:new Float32Array(N),bo:new Float32Array(N),al:new Float32Array(M),kap:new Float32Array(40),kap0:new Float32Array(40),ilk:true,kp:V(),son:0,zt:R(0,50)};
 for(let i=0;i<n;i++){q0[i*3]-=J.kok.x;q0[i*3+1]-=J.kok.y;q0[i*3+2]-=J.kok.z}
 for(let c=0;c<M;c++){const a=c/M*TAU;E.ox[c]=Math.sin(a);E.oz[c]=Math.cos(a);for(let r=0;r<N;r++){const i=(r*M+c)*3,b=(r*M+(c+1)%M)*3,u=i+M*3;E.lb[r*M+c]=Math.hypot(q0[i]-q0[b],q0[i+1]-q0[b+1],q0[i+2]-q0[b+2]);if(r<N-1)E.ld[r*M+c]=Math.hypot(q0[i]-q0[u],q0[i+1]-q0[u+1],q0[i+2]-q0[u+2])}}
 for(let r=0;r<N;r++){let R=0;for(let c=0;c<M;c++)R+=Math.hypot(q0[(r*M+c)*3]+J.kok.x,q0[(r*M+c)*3+2]+J.kok.z)/M;E.sg[r]=R*(1-Math.cos(TAU/M));if(r)E.bo[r]=E.bo[r-1]+E.ld[(r-1)*M]}
 /* görünen ağ: iki yönde B-eğrisi, üstüne büzgü */
 const nv=(NU+1)*B,uv=new Float32Array(nv*2),ao=new Float32Array(nv),ix=[],bz=t=>[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6],bd=t=>[-(1-t)*(1-t)/2,(9*t*t-12*t)/6,(-9*t*t+6*t+3)/6,t*t/2];
 E.bu=[];E.du=[];for(let i=0;i<A;i++){E.bu.push(...bz(i/A));E.du.push(...bd(i/A))}E.bv=[];E.dv=[];E.rv=[];for(let j=0;j<B;j++){const t=Math.pow(j/(B-1),.92)*(N-1),k=Math.min(N-2,Math.floor(t));E.rv.push(k);E.bv.push(...bz(t-k));E.dv.push(...bd(t-k))}
 E.f=new Float32Array(NU+1);E.fd=new Float32Array(NU+1);const al=2.05,boy=.47,r0=.62;for(let i=0;i<=NU;i++){const u=i/NU,p=TAU*(19*u+.34*Math.sin(TAU*3*u+1)+.22*Math.sin(TAU*5*u+2)),dp=TAU*(19+.34*TAU*3*Math.cos(TAU*3*u+1)+.22*TAU*5*Math.cos(TAU*5*u+2)),g=.76+.24*Math.sin(TAU*4*u+.7);E.f[i]=Math.cos(p)*g;E.fd[i]=-Math.sin(p)*dp*g/NU*A/* sütun başına */;
  for(let j=0;j<B;j++){const v=E.rv[j]/(N-1)+0,t=Math.pow(j/(B-1),.92),q=j*(NU+1)+i,w=(((i+NU*.72)%NU)/NU)*al,ro=r0+t*boy;uv[q*2]=Math.sin(w)*ro/ETEK.DOKU;uv[q*2+1]=-Math.cos(w)*ro/ETEK.DOKU;ao[q]=mix(.42,1,sm(.02,.26,t))*(1-.30*(1-(E.f[i]+1)/2)*sm(.05,.4,t))}}
 for(let j=0;j<B-1;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i;ix.push(a,a+NU+1,a+NU+2,a,a+NU+2,a+1)}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(E.P=new Float32Array(nv*3),3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('normal',new THREE.BufferAttribute(E.Nr=new Float32Array(nv*3),3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setAttribute('aAo',new THREE.BufferAttribute(ao,1));G.setIndex(ix);
 E.Q=new Float32Array(B*M*3);E.R=new Float32Array(B*M*3);E.S=new Float32Array(B*M);const m=E.m=new THREE.Mesh(G,etekM());m.name='etek';m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.root.add(m);K.me.etek=m;return E};
const etekTik=(()=>{const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion(),a=V(),b=V(),u=V();
 return(K,dt,o)=>{const E=K.etek,{M,N,n,q0,x,y,g,ox,oz,ld,lb,sg,bo,al,kap,kap0}=E,{gp,gq,J,L}=K,S=L/.78,kp=gp.kok;
  /* bacak kapsülleri: uç, uç, yarıçaplar */
  let c=0;for(const[p,q,o1,o2,r1,r2]of ETEK.KAP){for(const[k,o,r]of[[p,o1,r1],[q,o2,r2]]){a.fromArray(o).multiplyScalar(S).applyQuaternion(gq[p]).add(gp[k]);kap[c++]=a.x;kap[c++]=a.y;kap[c++]=a.z;kap[c++]=r*S}}
  const sicra=E.ilk||a.copy(kp).sub(E.kp).length()>.16||Math.abs(kap[12]-kap0[12])+Math.abs(kap[14]-kap0[14])>.5;E.kp.copy(kp);
  /* hedef: kemer kalçayla döner, alt sıralar aşağı sarkar */
  q2.copy(gq.kok);q3.set(0,0,0,1).slerp(q2,.38);for(let i=0;i<M;i++){a.fromArray(q0,i*3).applyQuaternion(q2);for(let r=0;r<N;r++){const k=(r*M+i)*3,w=Math.min(1,r/2);b.set(q0[k]-q0[i*3],q0[k+1]-q0[i*3+1],q0[k+2]-q0[i*3+2]);u.copy(b).applyQuaternion(q2);b.applyQuaternion(q3).lerp(u,1-w);g[k]=kp.x+a.x+b.x;g[k+1]=kp.y+a.y+b.y;g[k+2]=kp.z+a.z+b.z}}
  const yaw=K.root.rotation.y,t=E.zt+=dt,rz=.7+.55*Math.sin(t*.61)+.35*Math.sin(t*1.73+1),rx=(Math.cos(yaw)*.8-Math.sin(yaw)*.6)*rz,rzz=(Math.sin(yaw)*.8+Math.cos(yaw)*.6)*rz,v=o.v||0,wy=o.w||0,iv=K.s.lv||0,oturur=(o.otur||0)>.5,yerY=o.gy;
  /* bacağa çarpma: her sütun kendi dışına doğru itilir */
  const carp=(P,k,cx,cz,f,pay)=>{for(let q=0;q<40;q+=8){const X0=mix(kap0[q],kap[q],f),Y0=mix(kap0[q+1],kap[q+1],f),Z0=mix(kap0[q+2],kap[q+2],f),dx=mix(kap0[q+4],kap[q+4],f)-X0,dy=mix(kap0[q+5],kap[q+5],f)-Y0,dz=mix(kap0[q+6],kap[q+6],f)-Z0,l2=dx*dx+dy*dy+dz*dz;let px=P[k]-X0,py=P[k+1]-Y0,pz=P[k+2]-Z0;const s=(px*dx+py*dy+pz*dz)/l2;if(s<-.35||s>1.25)continue;const s1=s<0?0:s>1?1:s;px-=dx*s1;py-=dy*s1;pz-=dz*s1;const Rr=kap[q+3]+(kap[q+7]-kap[q+3])*s1+pay,d2=px*px+py*py+pz*pz;if(d2>=Rr*Rr)continue;
     const l=Math.sqrt(l2),ax=dx/l,ay=dy/l,az=dz/l,h=cx*ax+cz*az,up=sm(0,.5,h);let ex=cx,ey=up,ez=cz;const e=ex*ax+ey*ay+ez*az;ex-=ax*e;ey-=ay*e;ez-=az*e;const el=Math.hypot(ex,ey,ez);if(el<.12){const d=Math.sqrt(d2)||1e-4;P[k]+=px/d*(Rr-d);P[k+1]+=py/d*(Rr-d);P[k+2]+=pz/d*(Rr-d);continue}
     ex/=el;ey/=el;ez/=el;const A0=px*ex+py*ey+pz*ez,B2=Math.max(0,d2-A0*A0),it=Math.sqrt(Math.max(0,Rr*Rr-B2))-A0;P[k]+=ex*it;P[k+1]+=ey*it;P[k+2]+=ez*it}},
   zemin=(P,k)=>{const z=P[k+2];if(P[k+1]>.30)return;const h=(yerY?yerY(P[k],z):z<.30?0:-9)+.008;if(P[k+1]<h)P[k+1]=h};
  /* her yönde en az sarkma: uyluk o yöne ne kadar kalkıyorsa kumaş ancak o kadar yükselir */
  for(let i=0;i<M;i++){let fi=.72;for(const s of'LR'){a.subVectors(gp['al'+s],gp['ba'+s]);const l=a.length(),t=(a.x*ox[i]+a.z*oz[i])/l;if(t>0)fi=Math.max(fi,Math.atan2(t,-a.y/l)+.34)}al[i]=Math.cos(Math.min(fi,1.75))}
  if(dt<.0008&&!sicra)return;/* sıfır süren kare: kumaş yerinde kalır */
  if(sicra){kap0.set(kap);x.set(g);for(let i=M;i<n;i++)carp(x,i*3,ox[i%M],oz[i%M],1,.015*S);y.set(x)}
  const alt=sicra?26:Math.max(1,Math.min(4,Math.ceil(dt/.0125))),h=sicra?.012:dt/alt,ho=sicra?1:clamp(h/E.h,.3,3);E.h=h;E.ilk=false;/* ho: kare hızı değişince hız korunur */
  for(let it=1;it<=alt;it++){const f=it/alt,hk=it>1?1:ho;
   for(let i=0;i<M;i++){const k=i*3;x[k]=g[k];x[k+1]=g[k+1];x[k+2]=g[k+2]}
   for(let r=1;r<N;r++){const w=r/(N-1),ks=mix(620,58,Math.pow(w,.6)),so=Math.exp(-mix(16,5.2,w)*h)*hk,hv=2.6*w;for(let i=0;i<M;i++){const k=(r*M+i)*3,X=x[k],Y=x[k+1],Z=x[k+2];let vx=(X-y[k])*so,vy=(Y-y[k+1])*so,vz=(Z-y[k+2])*so;
     /* rüzgâr, koşunun havası, dönüşün ve hızlanmanın geri bırakması */
     const hx=rx-(vx/h)*.25,hz=rzz-v-(vz/h)*.25,yo=Math.abs(hx*ox[i]+hz*oz[i])/(Math.hypot(hx,hz)+.3),d=hv*(.35+.65*yo);y[k]=X;y[k+1]=Y;y[k+2]=Z;x[k]=X+vx+((g[k]-X)*ks+hx*d)*h*h-wy*Z*h*.42*w;x[k+1]=Y+vy+((g[k+1]-Y)*ks+(v*.55+.3*rz)*w*Math.max(0,.6-oz[i]))*h*h;x[k+2]=Z+vz+((g[k+2]-Z)*ks+hz*d-iv*.55*w)*h*h+wy*X*h*.42*w}}
   for(let tur=0;tur<3;tur++){
    for(let r=0;r<N-1;r++)for(let i=0;i<M;i++){const p=(r*M+i)*3,q=p+M*3,dx=x[q]-x[p],dy=x[q+1]-x[p+1],dz=x[q+2]-x[p+2],l=Math.hypot(dx,dy,dz)||1e-5,e=(l-ld[r*M+i])/l,wa=r?.32:0,wb=1-wa;x[p]+=dx*e*wa;x[p+1]+=dy*e*wa;x[p+2]+=dz*e*wa;x[q]-=dx*e*wb;x[q+1]-=dy*e*wb;x[q+2]-=dz*e*wb}
    for(let r=1;r<N;r++)for(let i=0;i<M;i++){const p=(r*M+i)*3,q=(r*M+(i+1)%M)*3,dx=x[q]-x[p],dy=x[q+1]-x[p+1],dz=x[q+2]-x[p+2],l=Math.hypot(dx,dy,dz)||1e-5,l0=lb[r*M+i],lx=l0*1.26,ln=l0*.62,e=l>lx?(l-lx)/l*.5:l<ln?(l-ln)/l*.35:0;if(e){x[p]+=dx*e;x[p+1]+=dy*e;x[p+2]+=dz*e;x[q]-=dx*e;x[q+1]-=dy*e;x[q+2]-=dz*e}}
    /* bükülme direnci: uç kıvrılmaz, kırışıklık yayılır. Üç noktanın itmesi dengeli olmalı, yoksa etek kendi kendine döner */
    for(let r=1;r<N-1;r++)for(let i=0;i<M;i++){const k=(r*M+i)*3,u=k-M*3,d=k+M*3;for(let c=0;c<3;c++){const m=((x[u+c]+x[d+c])*.5-x[k+c])*.4;x[k+c]+=m;x[d+c]-=m*.5;x[u+c]-=m*.5}}
    for(let r=2;r<N;r++){const g=sg[r];for(let i=0;i<M;i++){const k=(r*M+i)*3,u=(r*M+(i+M-1)%M)*3,d=(r*M+(i+1)%M)*3,mx=(x[u]+x[d])*.5+ox[i]*g-x[k],my=(x[u+1]+x[d+1])*.5-x[k+1],mz=(x[u+2]+x[d+2])*.5+oz[i]*g-x[k+2];x[k]+=mx*.14;x[k+1]+=my*.14;x[k+2]+=mz*.14}}
    for(let r=1;r<N;r++)for(let i=0;i<M;i++){const k=(r*M+i)*3,X=x[k],Y=x[k+1],Z=x[k+2],en=kp.y+(g[i*3+1]-kp.y)-bo[r]*al[i];/* uç savrulsa da yukarı uçuşmaz */if(x[k+1]>en)x[k+1]+=(en-x[k+1])*.8;carp(x,k,ox[i],oz[i],f,.015*S);if(r>1)zemin(x,k);y[k]+=(x[k]-X)*.92;y[k+1]+=(x[k+1]-Y)*.92;y[k+2]+=(x[k+2]-Z)*.92}}}
  let top=0;for(let k=0;k<n*3;k++)top+=x[k];if(!Number.isFinite(top)){x.set(g);y.set(g);E.ilk=true}/* bozulursa kendini toparlar */
  kap0.set(kap);etekCiz(E)}})();
function etekCiz(E){const{M,N,x,bu,du,bv,dv,rv,lb,Q,R,S,P,Nr,f,fd,m}=E,{A,B,KAT}=ETEK,NU=M*A;
 /* önce boyuna, sonra enine */
 for(let j=0;j<B;j++){const r=rv[j],t0=j*4;for(let c=0;c<M;c++){const o=(j*M+c)*3;let a0=0,a1=0,a2=0,b0=0,b1=0,b2=0,s=0;for(let k=0;k<4;k++){const w=bv[t0+k],d=dv[t0+k],i=r-1+k,p=(Math.min(N-1,Math.max(0,i))*M+c)*3;let X=x[p],Y=x[p+1],Z=x[p+2];if(i<0||i>=N){const q=((i<0?1:N-2)*M+c)*3;X=2*X-x[q];Y=2*Y-x[q+1];Z=2*Z-x[q+2]}a0+=X*w;a1+=Y*w;a2+=Z*w;b0+=X*d;b1+=Y*d;b2+=Z*d}Q[o]=a0;Q[o+1]=a1;Q[o+2]=a2;R[o]=b0;R[o+1]=b1;R[o+2]=b2;
   const rr=Math.min(N-1,r+1),p=(rr*M+c)*3,q=(rr*M+(c+1)%M)*3;s=Math.hypot(x[p]-x[q],x[p+1]-x[q+1],x[p+2]-x[q+2])/lb[rr*M+c];S[j*M+c]=Math.min(1.35,Math.max(.12,(1.32-s)/.32))}}
 for(let j=0;j<B;j++){const t=Math.pow(j/(B-1),.92),am=(.0018+KAT*Math.pow(t,1.15))*Math.min(1,t*6);for(let i=0;i<=NU;i++){const i0=i%NU,c=Math.floor(i0/A),e=(i0%A)*4;let p0=0,p1=0,p2=0,u0=0,u1=0,u2=0,v0=0,v1=0,v2=0,s=0;for(let k=0;k<4;k++){const w=bu[e+k],d=du[e+k],o=(j*M+(c-1+k+M)%M)*3;p0+=Q[o]*w;p1+=Q[o+1]*w;p2+=Q[o+2]*w;u0+=Q[o]*d;u1+=Q[o+1]*d;u2+=Q[o+2]*d;v0+=R[o]*w;v1+=R[o+1]*w;v2+=R[o+2]*w;s+=S[o/3]*w}
   /* dışa bakan yön: v × u */let nx=v1*u2-v2*u1,ny=v2*u0-v0*u2,nz_=v0*u1-v1*u0,l=Math.hypot(nx,ny,nz_)||1;nx/=l;ny/=l;nz_/=l;const ul=u0*u0+u1*u1+u2*u2||1e-6,h=am*s,eg=-h*fd[i]/ul,o=(j*(NU+1)+i)*3,y=h*(f[i]+.80);P[o]=p0+nx*y;P[o+1]=p1+ny*y;P[o+2]=p2+nz_*y;nx+=u0*eg;ny+=u1*eg;nz_+=u2*eg;l=Math.hypot(nx,ny,nz_)||1;Nr[o]=nx/l;Nr[o+1]=ny/l;Nr[o+2]=nz_/l}}
 m.geometry.attributes.position.needsUpdate=m.geometry.attributes.normal.needsUpdate=true}
