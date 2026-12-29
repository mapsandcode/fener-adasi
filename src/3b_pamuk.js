
/* ---------- Kedi Pamuk: model, tüy, iskelet ---------- */
await progress(.9,'Pamuk uyanıyor');
const cat=new THREE.Group();scene.add(cat);
const unpack=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
/* yön verisinde sıfır kalmasın: komşularından, olmazsa yüzeyin teğetinden doldurulur */
const yonTam=(a,ix,no)=>{const bos=new Set();for(let i=0;i<a.count;i++)if(Math.hypot(a.getX(i),a.getY(i),a.getZ(i))<.05)bos.add(i);if(!bos.size)return;const t=new Map([...bos].map(i=>[i,V()]));
 for(let j=0;j<ix.count;j+=3){const f=[ix.getX(j),ix.getX(j+1),ix.getX(j+2)];for(const i of f)if(bos.has(i))for(const k of f)if(!bos.has(k))t.get(i).add(V(a.getX(k),a.getY(k),a.getZ(k)))}
 for(const[i,v]of t){if(v.length()<.05)v.crossVectors(V(no.getX(i),no.getY(i),no.getZ(i)),V(.31,.95,.05));if(v.length()<.05)v.set(0,-1,0);v.normalize();a.setXYZ(i,v.x,v.y,v.z)}};
const CT=await(async()=>{
 const D=await MODEL.pamuk,n=D.n,q=unpack(D.pos,Uint16Array),pos=new Float32Array(n*3);
 for(let i=0;i<n*3;i++)pos[i]=(D.lo[i%3]+(D.hi[i%3]-D.lo[i%3])*q[i]/65535)/1000;
 const attrs={position:new THREE.BufferAttribute(pos,3),normal:new THREE.BufferAttribute(unpack(D.nor,Int8Array),3,true),aFlo:new THREE.BufferAttribute(unpack(D.flo,Int8Array),3,true),aMas:new THREE.BufferAttribute(unpack(D.mas,Uint8Array),4,true),aLid:new THREE.BufferAttribute(unpack(D.lid,Int8Array),1,true),aTon:new THREE.BufferAttribute(unpack(D.ton,Uint8Array),1,true),skinIndex:new THREE.BufferAttribute(unpack(D.si,Uint8Array),4),skinWeight:new THREE.BufferAttribute(unpack(D.sw,Uint8Array),4,true)};
 const idx=new THREE.BufferAttribute(unpack(D.idx,Uint16Array),1);yonTam(attrs.aFlo,idx,attrs.normal);const mk=G=>{const g=new G();for(const k in attrs)g.setAttribute(k,attrs[k]);g.setIndex(idx);return g};
 /* kemikler: bağlama duruşunda hepsinin dönüşü sıfır */
 const bones=[],B={},J={};for(const[k,p,x,y,z]of D.bones){const b=new THREE.Bone();b.name=k;J[k]=V(x/1000,y/1000,z/1000);b.position.copy(J[k]);if(p>=0){b.position.sub(J[D.bones[p][0]]);bones[p].add(b)}bones.push(b);B[k]=b;b.rest=b.position.clone()}
 cat.add(bones[0]);cat.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones);
 const E=D.eye,m3=a=>`vec3(${a.map(v=>v.toFixed(5)).join(',')})`;
 const u={uN:{value:20},uFur:{value:1},uT:{value:0},uBl:{value:new THREE.Vector2()},uDen:{value:700},uCut:{value:.12},uPr:{value:Array.from({length:6},()=>new THREE.Vector4(0,-9,0,0))},uBr:{value:0},uSway:{value:V()},uSM:{value:null},uSMm:{value:sun.shadow.matrix},uSMo:{value:0},uSMb:{value:new THREE.Vector2(.06,.0004)},uSN:{value:null},uSNm:{value:sunN.shadow.matrix},uSNo:{value:0},uSNb:{value:new THREE.Vector2(.007,.00004)},uSk0:U.uHor,uSk1:U.uMid,uSk2:U.uTop};
 const NOI=`vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
   float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(h33(i).x,h33(i+vec3(1,0,0)).x,h33(i+vec3(0,1,0)).x,h33(i+vec3(1,1,0)).x),b=vec4(h33(i+vec3(0,0,1)).x,h33(i+vec3(1,0,1)).x,h33(i+vec3(0,1,1)).x,h33(i+vec3(1)).x);vec4 c=mix(a,b,f.z);vec2 d=mix(c.xy,c.zw,f.y);return mix(d.x,d.y,f.x);}
`;
 /* Tüy katmanları hafif gölgelenir: güneş gölgesi ve gökyüzü ışığı köşe başına bir kez okunur */
 const fur=shell=>{const m=shell?new THREE.MeshLambertMaterial():new THREE.MeshStandardMaterial({roughness:.78,metalness:0});m.customProgramCacheKey=()=>'tuy'+shell;m.alphaToCoverage=shell;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
   attribute vec4 aMas;attribute vec3 aFlo;attribute float aLid,aTon;uniform float uN,uFur,uT,uBr;uniform vec2 uBl;uniform vec4 uPr[6];uniform vec3 uSway;varying vec3 vB,vFl;varying vec4 vMs;varying float vHt,vTo;
   ${NOI}varying vec2 vTn;${shell?'\n#include <packing>\nuniform sampler2D uSM,uSN;uniform mat4 uSMm,uSNm;uniform float uSMo,uSNo;uniform vec2 uSMb,uSNb;float golge(sampler2D s,mat4 m,vec2 b,vec3 p,vec3 n){vec4 q=m*vec4(p+n*b.x,1.);q.xyz/=q.w;if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.||q.z>=1.)return 1.;vec2 tx=1./vec2(textureSize(s,0));float r=0.;for(int i=0;i<9;i++)r+=step(q.z-b.y,unpackRGBAToDepth(textureLod(s,q.xy+vec2(i%3-1,i/3-1)*tx*1.1,0.)));return r/9.;}uniform vec3 uSk0,uSk1,uSk2;varying float vSh;varying vec3 vAm;':''}
   vec3 turn(vec3 p,vec3 a,float t){float s=sin(t),c=cos(t);return p*c+cross(a,p)*s+a*dot(a,p)*(1.-c);}`)
  .replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal;float eS=position.x>0.?1.:-1.,lT=-aLid*1.2*(eS>0.?uBl.x:uBl.y);vec3 eC=${m3(E.c[0].map(v=>v/1000))}*vec3(eS,1.,1.),eA=${m3(E.ax)}*vec3(1.,eS,eS);if(lT!=0.)objectNormal=turn(objectNormal,eA,lT);`)
  .replace('#include <begin_vertex>',`vec3 transformed=position;if(lT!=0.)transformed=eC+turn(position-eC,eA,lT);{vec3 r=(position-vec3(0.,.175,.02))/vec3(.06,.07,.1);transformed+=normal*uBr*.0024*exp(-dot(r,r));}`)
  .replace('#include <skinning_vertex>',`#include <skinning_vertex>
   vB=position;vMs=aMas;vTo=aTon;vHt=0.;vTn=vec2(vn(position*vec3(170.,170.,110.)),vn(position*34.));vec3 fF=nz((skinMatrix*vec4(aFlo,0.)).xyz,vec3(0.,-1.,0.));vFl=nz(normalMatrix*fF,vec3(0.,-1.,0.));
   ${shell?`{float h=(uN-float(gl_InstanceID))/uN,L=aMas.w*.026*uFur,pr=0.;vHt=h;vec3 fN=nz(objectNormal,vec3(0.,1.,0.)),ps=vec3(0.);
    for(int i=0;i<6;i++){vec4 p=uPr[i];if(p.w>0.){vec3 d=transformed-p.xyz;float k=1.-smoothstep(p.w*.62,p.w*1.5,length(d));pr=max(pr,k);ps+=d*k;}}
    float w=sin(uT*1.9+position.z*23.+position.y*31.)*.07+sin(uT*3.1+position.z*47.)*.04;
    transformed+=(fN*h*(1.-.24*h)*(1.-.74*pr)+fF*(.22*h+.62*h*h)*(1.+.25*pr)+(vec3(w,-.2,w*.6)+uSway)*h*h)*L;
    vec3 wN=nz(mat3(modelMatrix)*fN,vec3(0.,1.,0.));vAm=mix(uSk0*vec3(1.,.95,.88),mix(uSk1,uSk2,.35),smoothstep(-.35,1.,wN.y)*.80)*.55;vAm=mix(vAm,vec3(dot(vAm,vec3(.35,.5,.15)))*vec3(1.05,1.,.94),.5)*.80*mix(.50,1.05,smoothstep(-.95,.65,wN.y));vSh=1.;
    vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;if(uSMo>0.)vSh=golge(uSM,uSMm,uSMb,wp,wN);if(uSNo>0.)vSh*=golge(uSN,uSNm,uSNb,wp,wN);}`:''}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform float uDen,uCut;varying vec3 vB,vFl;varying vec4 vMs;varying float vHt,vTo;
   ${NOI}varying vec2 vTn;${shell?'varying float vSh;varying vec3 vAm;':''}`)
  .replace('#include <color_fragment>',`float dn=uDen*(vMs.w<.27?2.1:1.);vec3 fq=vB*dn,fi=floor(fq),r3=h33(fi+7.);float bare=1.-smoothstep(.02,.07,vMs.w),sf=smoothstep(.10,.36,vMs.w);
   ${shell?`{vec3 d=fq-fi-.5-(r3-.5)*.5;float hh=.5+.5*r3.y,t=1.-vHt/hh,pw=length(fwidth(vB))*dn;float al=t<=0.||vMs.w<.012?0.:clamp((sqrt(.46*t+.03)-length(d))/max(pw*.75,.12)+.5,0.,1.);if(al<uCut)discard;diffuseColor.a=al;}`:''}
   float cl=vTn.x,bg=vTn.y;
   float au=smoothstep(.36,.64,vMs.x+(r3.z-.5)*.42);
   vec3 wh=mix(vec3(.72,.65,.57),vec3(.90,.865,.81),.35*bg+.65*cl),ab=mix(vec3(.50,.205,.065),vec3(.80,.40,.155),.3*bg+.7*cl)*(1.-vTo);
   vec3 fc=mix(wh,ab,au);fc*=mix(1.,.86+.24*r3.x,mix(.35,.85,sf));
   fc*=mix(mix(.5+.5*pow(max(vHt,0.),.55),1.,mix(.5,.12,sf)),1.,bare);fc=mix(fc,fc*vec3(1.05,.97,.9),(1.-vHt)*(1.-bare)*.5);
   fc=mix(fc,vec3(.86,.44,.38),vMs.y);fc=mix(fc,vec3(.13,.055,.045),vMs.z);diffuseColor.rgb=fc;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.42,vMs.y*bare);')
  .replace('#include <normal_fragment_maps>',`normal=nz(normal+(vFl*.28*(vHt-.2)+(r3-.5)*mix(.14,.42,smoothstep(.10,.36,vMs.w))*vHt)*(1.-bare),vec3(0.,0.,1.));`)
  .replace('#include <lights_fragment_begin>',()=>shell?THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );directLight.color*=vSh;'):'#include <lights_fragment_begin>')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   ${shell?'reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.75+vAm*diffuseColor.rgb;':'{vec3 q=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(q,vec3(dot(q,vec3(.35,.5,.15)))*vec3(1.07,1.,.92),.55)*mix(.50,.95,smoothstep(-.95,.65,inverseTransformDirection(normal,viewMatrix).y));}'}
   {vec3 l=directLight.direction,v=geometryViewDir,T=nz(vFl+normal*.35+(r3-.5)*.25,normal);float nv=saturate(dot(normal,v)),th=dot(T,nz(l+v,normal)),fz=1.-bare;
    float sp=pow(sqrt(max(0.,1.-th*th)),70.)*.10*smoothstep(-.1,.4,dot(normal,l));
    float rim=pow(1.-nv,2.2)*(.12+.9*pow(saturate(.5-.5*dot(l,v)),2.))*smoothstep(.1,.9,vHt+.15);
    float wr=saturate((dot(normal,l)+.45)/1.45)-saturate(dot(normal,l));
    reflectedLight.directDiffuse+=directLight.color*(diffuseColor.rgb*(rim*.55+wr*.20)+sp*mix(vec3(1.),diffuseColor.rgb,.5))*fz;
    reflectedLight.directDiffuse+=directLight.color*vec3(.75,.16,.08)*pow(saturate(-dot(normal,l)),1.2)*vMs.y*(1.-vMs.z)*.26;}`)};return m};
 const skin=new THREE.SkinnedMesh(mk(THREE.BufferGeometry),fur(false)),shells=new THREE.SkinnedMesh(mk(THREE.InstancedBufferGeometry),fur(true));
 for(const m of[skin,shells]){m.frustumCulled=false;cat.add(m);m.bind(sk,new THREE.Matrix4())}skin.castShadow=skin.receiveShadow=true;shells.geometry.instanceCount=20;shells.renderOrder=-1;
 shells.onBeforeRender=()=>{const m=sun.shadow.map,n=sunN.shadow.map;u.uSMo.value=m?1:0;u.uSM.value=m?m.texture:null;u.uSNo.value=n?1:0;u.uSN.value=n?n.texture:null};
 /* gözler */
 const eyes=[],eyeG=new THREE.SphereGeometry(E.r/1000,40,28),R0=new THREE.Matrix4().set(E.m[0],E.m[1],E.m[2],0,E.m[3],E.m[4],E.m[5],0,E.m[6],E.m[7],E.m[8],0,0,0,0,1),qe=new THREE.Quaternion().setFromRotationMatrix(R0);
 for(const[i,iris,in2]of[[0,[.86,.50,.07],[.62,.56,.10]],[1,[.16,.44,.80],[.40,.72,.86]]]){
  const m=new THREE.MeshStandardMaterial({roughness:.09,metalness:0}),p={uPu:{value:.4},uC1:{value:new THREE.Color(...iris)},uC2:{value:new THREE.Color(...in2)},uGz:{value:new THREE.Vector2()},uSky:U.uMid,uHr:U.uHor,uLd:u.uBl};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,p);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vE=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vO,vE;uniform float uPu;uniform vec3 uC1,uC2,uSky,uHr;uniform vec2 uGz;`)
   .replace('#include <color_fragment>',`float er=${(E.r/1000).toFixed(6)};vec3 o=vO/er,vd=nz(vO-vE,vec3(0.,0.,-1.));vd=nz(mix(vd,-o,.45),vec3(0.,0.,-1.));float tt=(.50-o.z)/min(vd.z,-.12);vec2 ip=(o+vd*max(tt,0.)).xy-uGz;float rr=length(ip),an=rr>1e-5?atan(ip.y,ip.x):0.;
    float fb=.5+.5*sin(an*37.+sin(an*11.)*2.2+rr*5.),fb2=.5+.5*sin(an*83.+rr*13.);
    vec3 ic=mix(uC2,uC1,smoothstep(.22,.62,rr+fb*.10))*(.66+.42*fb*.7+.2*fb2);ic*=1.-.72*smoothstep(.66,.86,rr);
    float pw=mix(.10,.60,uPu),ph=mix(.62,.68,uPu),pe=length(ip/vec2(pw,ph));ic*=mix(.42,1.,smoothstep(.98,1.32,pe));ic=mix(vec3(.004,.004,.006),ic,smoothstep(.93,1.04,pe));
    ic=mix(ic,vec3(.32,.24,.2),smoothstep(.90,.96,rr));ic*=mix(.42,1.,smoothstep(.80,.18,o.y))*mix(.7,1.,smoothstep(-.85,-.3,o.y));diffuseColor.rgb=ic*1.25;`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    {vec3 rf=reflect(-geometryViewDir,normal);vec3 wr=inverseTransformDirection(rf,viewMatrix);float fr=.035+.6*pow(1.-saturate(dot(normal,geometryViewDir)),4.);vec3 sk=mix(uHr,uSky,smoothstep(-.05,.7,wr.y))*smoothstep(-.12,.06,wr.y);
     reflectedLight.directSpecular+=sk*fr*1.1;vec3 cl=normalize(vec3(-.34,.52,.78));reflectedLight.directSpecular+=vec3(1.,.96,.9)*(smoothstep(.966,.985,dot(normal,cl))*.8+smoothstep(.988,.996,dot(normal,normalize(vec3(.38,-.22,.9))))*.28)*(.35+.65*uHr);}`)};
  const e=new THREE.Mesh(eyeG,m);e.position.set(E.c[i][0]/1000,E.c[i][1]/1000,E.c[i][2]/1000).sub(J.head);e.quaternion.copy(qe);if(i){e.quaternion.y*=-1;e.quaternion.z*=-1}e.u=p;B.head.add(e);eyes.push(e)}
 /* bıyıklar */
 {const v=[],r=(q=>()=>(q=q*16807%2147483647)/2147483647)(5),HR=new THREE.Matrix4().set(D.head.m[0],D.head.m[1],D.head.m[2],0,D.head.m[3],D.head.m[4],D.head.m[5],0,D.head.m[6],D.head.m[7],D.head.m[8],0,0,0,0,1),pt=(x,y,z)=>V(x,y,z).multiplyScalar(D.head.s).applyMatrix4(HR).add(V(...D.head.o)).multiplyScalar(.001).sub(J.head);
  const hair=(a,d,l,drop)=>{let p=a.clone(),k=d.clone().normalize();for(let i=0;i<7;i++){const c=p.clone().addScaledVector(k,l/7);v.push(...pt(...p).toArray(),1-i/7,...pt(...c).toArray(),1-(i+1)/7);p=c;k.y-=drop;k.z-=drop*.6;k.normalize()}};
  for(const s of[-1,1]){for(let i=0;i<4;i++)for(let j=0;j<4;j++)hair(V(s*(10+j*2.7),-8.5-i*2.6,43.5-j*3.2),V(s*(1+j*.12),.26-i*.17+(r()-.5)*.1,.34-j*.2),34+j*9+r()*10,.035);for(let i=0;i<4;i++)hair(V(s*(13+i*2.6),15.5+i*.5,28),V(s*(.35+i*.16),1,.25),26+r()*10,.05);}
  const g=new THREE.BufferGeometry(),a=new THREE.InterleavedBuffer(new Float32Array(v),4);g.setAttribute('position',new THREE.InterleavedBufferAttribute(a,3,0));g.setAttribute('aW',new THREE.InterleavedBufferAttribute(a,1,3));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uO:{value:.8},uCo:{value:new THREE.Color(1,.97,.92)}},vertexShader:'attribute float aW;varying float vW;void main(){vW=aW;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vW;uniform float uO;uniform vec3 uCo;void main(){gl_FragColor=vec4(uCo,uO*(.25+.75*vW));}'});
  const w=new THREE.LineSegments(g,m);w.renderOrder=4;w.frustumCulled=false;B.head.add(w);J.whisk=m}
 return{D,B,J,sk,u,skin,shells,eyes,whisk:J.whisk}})();
/* duruş: omurga açıları + dört bacakta iki kemikli ters kinematik + yaylı kuyruk zinciri */
const CP={sit:1,pet:0,v:0,ph:0,t:0,hy:0,hp:0,hr:0,side:1,bl:0,nb:2,eT:[0,0],eV:[0,0],eP:[0,0],fl:0,nf:3,te:Array(12).fill(20),ta:Array(12).fill(0),ve:Array(12).fill(0),va:Array(12).fill(0),slope:0,arch:0,shut:0};
const posePamuk=(()=>{
 const{B,J,u}=CT,D2=Math.PI/180,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),gq={},gp={},Q=()=>new THREE.Quaternion(),M=new THREE.Matrix4(),qx=Q(),qy=Q(),qz=Q(),q1=Q(),q2=Q(),par={};
 for(const k in B){gq[k]=Q();gp[k]=V();par[k]=B[k].parent.isBone?B[k].parent.name:null}
 const nkV=V(),off={};for(const k in B)off[k]=par[k]?J[k].clone().sub(J[par[k]]):J[k].clone();
 const eu=(o,p,y=0,r=0)=>o.setFromAxisAngle(Y,y*D2).multiply(qx.setFromAxisAngle(X,-p*D2)).multiply(qz.setFromAxisAngle(Z,r*D2));
 const place=(k,add)=>{const p=par[k];gp[k].copy(off[k]);if(add)gp[k].add(add);gp[k].applyQuaternion(gq[p]).add(gp[p])};
 const put=(k,add)=>{const p=par[k];B[k].quaternion.copy(q1.copy(gq[p]).invert().multiply(gq[k]));B[k].position.copy(off[k]);if(add)B[k].position.add(add)};
 const bas=(d,x,o)=>{const a=d.clone().normalize(),b=x.clone().addScaledVector(a,-x.dot(a)).normalize();return o.setFromRotationMatrix(M.makeBasis(b,a,b.clone().cross(a)))};
 const bind={};for(const s of'LR')for(const[a,b]of[['hu','fo'],['fo','pa'],['pa','to'],['th','sh'],['sh','me'],['me','tt']]){const d=J[b+s].clone().sub(J[a+s]);bind[a+s]={d,l:d.length(),q:bas(d,X,Q()).invert()}}
 const aim=(k,d,x)=>gq[k].copy(bas(d,x,q2)).multiply(bind[k].q);
 const chain=(k,l,T,l1,l2,pole,lat)=>{const A=gp[k],d=T.clone().sub(A),L=clamp(d.length(),Math.abs(l1-l2)+.004,(l1+l2)*.997),n=d.normalize(),c=(l1*l1+L*L-l2*l2)/(2*l1*L),h=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),m=A.clone().addScaledVector(n,l1*c).addScaledVector(h,l1*Math.sqrt(Math.max(0,1-c*c)));
  const e=A.clone().addScaledVector(n,L);aim(k,m.clone().sub(A),lat);gp[l].copy(m);aim(l,e.clone().sub(m),lat);return e};
 const lerpA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const TAIL={walk:[[30,52,68,78,84,86,82,72,54,28,0,-26],[0,2,4,6,8,8,6,2,-6,-16,-28,-40]],run:[[20,14,7,0,-5,-6,-3,3,9,14,18,20],[0,0,0,0,0,0,0,0,0,0,0,0]],sit:[[-36,-27,-10,-1,0,0,0,0,0,1,3,7],[28,64,98,122,140,154,166,176,186,196,206,214]],pet:[[44,62,80,96,106,108,101,84,56,20,-20,-56],[0,4,10,16,18,12,0,-14,-26,-34,-40,-44]]};
 const OFF={w:[.25,.75,0,.5],t:[.5,1,0,.5],g:[.5,.62,0,.1]};
 return(dt,o)=>{dt=Math.min(dt,.05);CP.t+=dt;const t=CP.t,S=o.S||1,v=o.v/S,s=sm(0,1,CP.sit),pt=CP.pet,mv=clamp(v/.25,0,1)*(1-s),trot=sm(.9,1.7,v),gal=sm(2.6,3.7,v);
  const f=mix(mix(.95+v*.95,2.1+v*.28,trot),2.5+v*.12,gal);CP.ph=(CP.ph+f*dt)%1;const duty=mix(mix(.64,.47,trot),.30,gal),Sw=Math.min(v*duty/f,mix(.25,.31,gal))*mv,Hl=mix(mix(.030,.046,trot),.062,gal)*mv;
  const cy=Math.sin(CP.ph*6.283),c2=Math.sin(CP.ph*12.566),flex=gal*mv*Math.sin((CP.ph+.17)*6.283),br=Math.sin(t*(2.1+mv*3));u.uBr.value=br*.5+.5;
  /* gövde */
  const ar=CP.arch,ro=(1-gal)*mv*cy*2.4,yw=(1-gal)*mv*cy*3.2;
  const eP=mix(flex*20+ar*7-gal*4,33,s)+CP.slope*(1-s),e1=mix(flex*9+ar*5,44,s)+CP.slope*(1-s),e2=mix(-flex*7-ar*2,51,s)+CP.slope*(1-s),e3=mix(-flex*13-ar*6+gal*3,54,s)+CP.slope*(1-s);
  gp.pelvis.set(0,mix(.201+ar*.006+mv*(1-gal)*c2*.004+gal*mv*(.010*Math.sin(CP.ph*6.283+.6)-.006),.056,s),mix(-.126+flex*.020,-.108,s));gp.pelvis.y-=.126*Math.tan(CP.slope*D2)*(1-s);gp.pelvis.x+=(1-gal)*mv*cy*.004+pt*.006*Math.sin(t*1.1);
  eu(gq.pelvis,eP,yw,-ro);place('sp1');eu(gq.sp1,e1,yw*.3,-ro*.5);place('sp2');eu(gq.sp2,e2,-yw*.3,ro*.3);place('sp3');eu(gq.sp3,e3,-yw*.8,ro*.6);
  /* baş ve boyun: hedefe bakış */
  const HY=CP.hy,HP=CP.hp;const nk=k=>nkV.copy(off[k]).multiplyScalar(-.30*s);place('nk1');eu(gq.nk1,mix(6-mv*4-gal*14+pt*9,22,s)+HP*.10+CP.slope*.5*(1-s),HY*.26);place('nk2',nk('nk2'));eu(gq.nk2,mix(4-mv*5-gal*14+pt*8,-4,s)+HP*.32,HY*.60,CP.hr*.4);place('head',nk('head'));eu(gq.head,8+HP,HY,CP.hr);
  for(const k of['pelvis','sp1','sp2','sp3','nk1','nk2','head']){if(par[k])put(k,k=='nk2'||k=='head'?nk(k):null);else{B[k].quaternion.copy(gq[k]);B[k].position.copy(gp[k])}}
  /* kulaklar */
  for(let i=0;i<2;i++){CP.eV[i]+=((-pt*16-gal*20*mv)-CP.eT[i])*90*dt-CP.eV[i]*11*dt;CP.eT[i]+=CP.eV[i]*dt;const m=i?-1:1,b=B[i?'earR':'earL'],ep=CP.eP[i];b.quaternion.setFromAxisAngle(Y,m*(ep*30-CP.eT[i]*1.3)*D2).multiply(qx.setFromAxisAngle(X,(CP.eT[i]*.9-ep*58)*D2)).multiply(qz.setFromAxisAngle(Z,m*(CP.eT[i]*.35-ep*34)*D2))}
  if(Math.random()<dt*.22)CP.eV[Math.random()*2|0]+=R(-1,1)>0?260:-300;
  /* bacaklar */
  const of=lerpA(lerpA(OFF.w,OFF.t,trot),OFF.g,gal),lat=V();
  ['L','R'].forEach((sd,i)=>{const m=i?-1:1;for(const hind of[0,1]){const p=((CP.ph+of[hind*2+i])%1+1)%1,T=V(),st=p<duty,k=st?p/duty:(p-duty)/(1-duty),zz=st?.5-k:-.5+k*k*(3-2*k),up=st?0:Math.sin(Math.PI*Math.pow(k,.85)),roll=st?sm(.68,1,k)*.8:Math.max(0,1-k*1.25);
    if(hind)T.set(mix(.037,.047,s)*m,mix(.016,.0135,s),mix(-.151,-.052,s));else T.set(mix(mix(.035,.026,mv),.023,s)*m,.015,mix(.120,.056,s));
    T.z+=zz*Sw+(hind?flex*.045:-flex*.02);T.y+=up*Hl+roll*mv*.012;if(o.gy)T.y+=o.gy(T.x,T.z)*(1-s*.3);
    if(hind){const be=mix(roll*mv*34+up*mv*24-6*mv*(st?1-k:0),-73,s)*D2,dn=bind['me'+sd].d.clone().applyAxisAngle(X,be),hk=T.clone().sub(dn);place('th'+sd);lat.copy(X).applyQuaternion(gq.pelvis);const e=chain('th'+sd,'sh'+sd,hk,bind['th'+sd].l,bind['sh'+sd].l,V(m*mix(.10,.55,s),mix(.1,.5,s),1),lat);gp['me'+sd].copy(e);aim('me'+sd,T.clone().sub(e),lat);place('tt'+sd);gq['tt'+sd].setFromAxisAngle(X,(roll*.5+up*.35)*mv);for(const k of['th','sh','me','tt'])put(k+sd)}
    else{const sw=zz*Sw/.25*18,sl=V(0,-.02*s,-.036*s);place('sc'+sd,sl);gq['sc'+sd].copy(gq.sp3).multiply(q2.setFromAxisAngle(X,(-sw+s*34-flex*10)*D2));put('sc'+sd,sl);place('hu'+sd);const be=(roll*mv*42+up*mv*46)*D2,dn=bind['pa'+sd].d.clone().applyAxisAngle(X,be),wr=T.clone().sub(dn);lat.copy(X).applyQuaternion(gq.sp3);const e=chain('hu'+sd,'fo'+sd,wr,bind['hu'+sd].l,bind['fo'+sd].l,V(m*.12,0,-1),lat);gp['pa'+sd].copy(e);aim('pa'+sd,T.clone().sub(e),lat);place('to'+sd);gq['to'+sd].setFromAxisAngle(X,(roll*.55+up*.5)*mv);for(const k of['hu','fo','pa','to'])put(k+sd)}}});
  /* kuyruk: her boğum hedef yöne yay gibi gider, uç geriden gelir */
  const rn=sm(1.9,3.4,v)*(1-s);let[E,A]=[0,1].map(i=>lerpA(lerpA(lerpA(TAIL.walk[i],TAIL.run[i],rn),TAIL.sit[i],s),TAIL.pet[i],pt));
  CP.nf-=dt;if(CP.nf<0){CP.nf=R(2.2,6);CP.fl=1}CP.fl=Math.max(0,CP.fl-dt*1.25);const fk=Math.sin(CP.fl*Math.PI*2)*CP.fl;
  const dir=V(0,0,-1).applyQuaternion(gq.pelvis),nd=V();q2.copy(gq.pelvis);let py=0;
  for(let i=0;i<12;i++){const k=(i+1)/12,w=1.25+mv*1.6+rn*f*3.2;
   const wa=(Math.sin(t*w-i*.52)*(7+17*k)*(1-s*.55)+Math.sin(t*w*.43-i*.31+2)*9*k)*(1+pt*.7)*(1-rn*.35)*CP.side,we=(Math.sin(t*w*.81-i*.46+1)*(3+9*k)+rn*Math.sin(CP.ph*6.283-i*.55)*(5+12*k))*(1-s*.85)+pt*(Math.sin(t*1.5-i*.42)*13*k+Math.sin(t*50-i*.4)*.6);
   const et=E[i]+we+(i>7?fk*s*(i-7)*7:0)+CP.slope*(1-s)*(1-k),at=(A[i]+(i>6?fk*(i-6)*(s>.5?9:5):0))*CP.side+wa,K1=mix(85,26,k),C1=mix(12,5.2,k);
   CP.va[i]+=((at-CP.ta[i])*K1-CP.va[i]*C1)*dt;CP.ta[i]+=CP.va[i]*dt+(o.yr||0)*k*.8;CP.ve[i]+=((et-CP.te[i])*K1-CP.ve[i]*C1)*dt;CP.te[i]+=CP.ve[i]*dt;
   const n='t'+(i+1);place(n);let e=CP.te[i]*D2;const a=CP.ta[i]*D2,lim=(gp[n].y-.013)/.0251;if(Math.sin(e)<-lim)e=-Math.asin(clamp(lim,0,1));
   nd.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));q2.premultiply(q1.setFromUnitVectors(dir,nd));dir.copy(nd);gq[n].copy(q2);put(n)}
  /* göz kırpma, bakış */
  CP.nb-=dt;if(CP.nb<0){CP.nb=R(2.5,6.5);CP.bl=1}CP.bl=Math.max(0,CP.bl-dt*(pt>.3?1.6:4.6));const bl=Math.sin(Math.min(1,CP.bl)*Math.PI),sh=Math.max(bl,CP.shut);u.uBl.value.set(sh,sh);
  u.uT.value=t;const pu=mix(o.pupil??.5,.85,pt*.7);for(const e of CT.eyes)e.u.uPu.value+=(pu-e.u.uPu.value)*Math.min(1,dt*2)}})();
