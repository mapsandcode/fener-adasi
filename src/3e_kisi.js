/* ---------- Oyuncu: kız ve erkek torun ---------- */
/* resimler: fetch → blob → bitmap */
const resim=(f,srgb=true,rep)=>{const t=new THREE.Texture();t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.hazir=(async()=>{for(let i=0;i<4;i++)try{const r=await fetch('modeller/'+f);if(!r.ok)throw r.status;t.image=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});t.needsUpdate=true;return}catch(e){await new Promise(r=>setTimeout(r,500*(i+1)))}})();return t};
const KT={kot:resim('kot.webp'),kotN:resim('kot_n.webp',false),ayak:resim('ayak.webp'),ayakN:resim('ayak_n.webp',false),kirpik:resim('kirpik.webp')};
const GLSL_N=`float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec3 bmp(vec3 n,vec3 p,float h,float lim){vec3 sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec2 dh=clamp(vec2(dFdx(h),dFdy(h)),-lim,lim);return nz(abs(dt)*n-sign(dt)*(dh.x*r1+dh.y*r2),n);}
 float kr(float x){return x*x;}
`;
/* ortak kurulum: ortam gölgesi, bağlama konumu, dolaylı ışığın renk dengesi */
const kumas=(m,o)=>{m.customProgramCacheKey=()=>'kisi'+o.k;m.onBeforeCompile=s=>{Object.assign(s.uniforms,o.u||{});
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute float aAo;varying float vAo;varying vec3 vB;${o.va||''}`).replace('#include <begin_vertex>',`#include <begin_vertex>
 vAo=aAo;vB=position;${o.vb||''}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying float vAo;varying vec3 vB;${o.fa||''}
 ${GLSL_N}${o.fn||''}`).replace('#include <color_fragment>',o.renk||'').replace('#include <roughnessmap_fragment>',o.puruz||'float roughnessFactor=roughness;')
 .replace('#include <normal_fragment_maps>',(o.nm?'#include <normal_fragment_maps>\n':'')+(o.nor||''))
 .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );directLight.color=min(directLight.color,vec3(2.6,1.75,.95));')).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {float ao=mix(1.,vAo,.92);vec3 q=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(q,vec3(dot(q,vec3(.35,.5,.15)))*${o.dol||'vec3(1.05,1.,.93)'},.55)*ao*ao;reflectedLight.indirectSpecular*=ao*ao*${o.ysm||'.8'};reflectedLight.directDiffuse*=mix(.62,1.,ao);}
 ${o.isik||''}`)};return m};
/* kazak: saç örgüsü sütunlu balıkçı örgüsü; şerit>0 ise denizci çizgili */
const kazakM=(c,c2,serit)=>kumas(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.94}),{k:'kazak',u:{uC1:{value:C(c)},uC2:{value:C(c2)},uSe:{value:serit}},
 va:'attribute vec2 aKn;attribute vec4 aMk;varying vec2 vK;varying vec4 vM;',vb:'vK=aKn/256.-vec2(40.,0.);vM=aMk;',fa:'varying vec2 vK;varying vec4 vM;uniform vec3 uC1,uC2;uniform float uSe;',
 fn:`
 float ilmek(vec2 u,vec2 g){vec2 q=u/g;float c=fract(q.x)-.5;q.y+=abs(c)*1.3;float r=fract(q.y)-.5;return sqrt(max(0.,1.-kr((abs(c)-.25)*3.6)))*(1.-1.8*r*r);}
 /* x: yükseklik, y: çukur */
 vec2 orgu(vec2 u,float rib,float kol){float x=u.x,h=0.,ck=0.;float ax=abs(x);
  if(uSe<.5){float d=kol>.5?ax:min(abs(ax-5.6),ax);float cx=d==ax?0.:sign(x)*5.6,dx=x-cx,ph=u.y*6.2832/6.4;float bant=smoothstep(2.05,1.75,abs(dx));float s1=.62*sin(ph),s2=-s1,z=cos(ph);
   float a=1.-kr((dx-s1)/.80),b=1.-kr((dx-s2)/.80);a=sqrt(max(a,0.))*(1.+.35*z);b=sqrt(max(b,0.))*(1.-.35*z);float k=max(a,b);h=mix(0.,k*.95-.12,bant);ck=bant*(1.-smoothstep(.0,.55,k));
   ck=max(ck,smoothstep(.32,.10,abs(abs(dx)-1.95))*.7);}
  float r=abs(sin(x*3.1416/.62));h=mix(h,pow(r,.8)*.55,rib);ck=mix(ck,1.-smoothstep(.1,.75,r),rib);return vec2(h,ck);}`,
 renk:`float fw=max(fwidth(vK.x)/.50,fwidth(vK.y)/.40);float kw=smoothstep(.40,.13,fw),kw2=smoothstep(1.4,.35,fwidth(vK.x));vec2 og=orgu(vK,vM.x,vM.z);float il=mix(.62,ilmek(vK,vec2(.50,.40)),kw);
 float tuy=vn(vB*vec3(900.,900.,900.));vec3 kc=uC1;if(uSe>.5){float y=fract(vK.y/4.4),e=max(fwidth(vK.y/4.4),.012);kc=mix(uC1,uC2,smoothstep(.36-e,.36+e,abs(y-.5)*2.)*0.+smoothstep(.0,e*2.,.30-abs(y-.5)*1.)*(1.-vM.x));}
 kc*=.90+.16*vn(vB*38.);kc*=mix(1.,.58+.58*il,mix(.55,1.,kw));kc*=mix(1.,.60,og.y*mix(.55,1.,kw2));kc*=1.+.10*(tuy-.5);kc*=mix(1.,.45,vM.y);diffuseColor.rgb*=kc;`,
 nor:`{float hh=(og.x*.0034*kw2+il*.0010*kw+(tuy-.5)*.00035*kw);normal=bmp(normal,-vViewPosition,hh,.0016);}`,
 isik:`{float nv=saturate(dot(normal,geometryViewDir));reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*pow(1.-nv,3.)*.26;reflectedLight.indirectDiffuse+=reflectedLight.indirectDiffuse*pow(1.-nv,3.)*.5;}`});
const kotM=(c,gn)=>kumas(new THREE.MeshStandardMaterial({color:c,map:KT.kot,normalMap:KT.kotN,normalScale:new THREE.Vector2(1.1,1.1),roughness:.9}),{k:'kot',nm:1,
 renk:`{float g=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb*=.92+.16*vn(vB*700.);}`,isik:''});
const ayakM=c=>kumas(new THREE.MeshStandardMaterial({color:c,map:KT.ayak,normalMap:KT.ayakN,normalScale:new THREE.Vector2(1,1),roughness:.62}),{k:'ayak',nm:1,renk:`{float g=dot(diffuseColor.rgb,vec3(.35,.5,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g)*vec3(1.35,.95,.66),.45);diffuseColor.rgb*=.85+.3*vn(vB*160.);}`});
/* iki yüzlü: dudak ve göz kenarındaki ince aralıktan arkadaki gökyüzü görünmesin */
const tenM=t=>kumas(new THREE.MeshStandardMaterial({map:t,roughness:.6,side:2,shadowSide:THREE.BackSide}),{k:'ten',dol:'vec3(1.22,.97,.80)',ysm:'.55',
 renk:`vec3 tc=diffuseColor.rgb;float kz=(tc.r-tc.g)/(tc.r+.02),dud=smoothstep(.50,.66,kz);float mo=vn(vB*60.),po=vn(vB*vec3(1500.));diffuseColor.rgb=pow(tc,vec3(1.04))*vec3(1.02,.985,.95)*(.955+.09*mo);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.86,.86),dud*.5);`,
 puruz:'float roughnessFactor=mix(roughness-.06*mo,.38,dud);',nor:`{float hh=(po*.00004+vn(vB*2600.)*.00002);normal=bmp(normal,-vViewPosition,hh,.0004);}`,
 isik:`{vec3 l=directLight.direction;float nl=dot(normal,l),wr=saturate((nl+.42)/1.42)-saturate(nl);reflectedLight.directDiffuse+=directLight.color*wr*vec3(.40,.17,.10)*.42*mix(.4,1.,vAo);
  float nv=saturate(dot(normal,geometryViewDir));reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*pow(1.-nv,4.)*.16;}`});
/* saç: tel yönünde parlama */
/* yeni: doku döşenir, tutam uçlarında teller tek tek biter (aTan.w) */
const sacM=(t,c,yeni)=>{const m=kumas(new THREE.MeshStandardMaterial({color:c,map:t,roughness:.7,side:2,alphaTest:.34}),{k:yeni?'sac2':'sac',ysm:'.3',dol:'vec3(1.10,1.,.88)',
 va:'attribute vec4 aTan;varying vec3 vQ,vR;varying float vSo;',vb:'vSo=max(aTan.w,0.);\n#ifdef USE_SKINNING\n{vec3 t=nz(normalMatrix*(skinMatrix*vec4(aTan.xyz,0.)).xyz,vec3(0.,1.,0.));vQ=t*t;vR=t*t.yzx;}\n#endif\n',fa:'varying vec3 vQ,vR;varying float vSo;float td(vec3 h){return clamp(dot(vQ,h*h)+2.*dot(vR,h*h.yzx),0.,1.);}',
 renk:(yeni?'float ince=smoothstep(1.6,4.5,max(fwidth(vMapUv.x)*512.,fwidth(vMapUv.y)*170.));float yn=abs(dot(normalize(vNormal),normalize(vViewPosition))),so=vSo*smoothstep(.12,.50,yn);diffuseColor.a=mix(1.,diffuseColor.a,smoothstep(0.,.10,so))-so*(.66+.34*ince);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.150,.064,.028),smoothstep(.25,.75,vSo)*.72);float pr=vn(vec3(vMapUv*vec2(130.,7.),1.))*.6+vn(vec3(vMapUv*vec2(320.,15.),2.))*.4-.5;pr*=1.-smoothstep(.2,.9,fwidth(vMapUv.x)*130.);':'float pr=vn(vec3(vMapUv*vec2(260.,260.),1.))*.6+vn(vec3(vMapUv*900.,2.))*.4-.5;')+'diffuseColor.rgb*=.94+.12*vn(vB*70.);',isik:`{vec3 l=directLight.direction,v=geometryViewDir,h=nz(l+v+normal*pr*.30,normal);float s1=pow(1.-td(h),44.),s2=pow(1.-td(nz(h+normal*.10,normal)),11.);float vis=smoothstep(-.25,.45,dot(normal,l))*mix(.35,1.,vAo);
  reflectedLight.directSpecular*=.15;reflectedLight.directSpecular+=directLight.color*vis*(vec3(1.,.86,.72)*s1*.045+diffuseColor.rgb*vec3(1.25,1.,.8)*s2*.27);
  float wr=saturate((dot(normal,l)+.35)/1.35)-saturate(dot(normal,l));reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*wr*.22;
  float bk=pow(saturate(.5-.5*dot(l,v)),3.)*pow(1.-saturate(dot(normal,v)),2.);reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.8,1.15,.7)*bk;}`});m.alphaToCoverage=true;return m};
const cantaM=()=>kumas(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6}),{k:'canta',va:'attribute vec4 aCol;attribute vec2 aDik;varying vec4 vC;varying vec2 vD;',vb:'vC=aCol;vD=vec2(aDik.x/64.,aDik.y/65535.);',fa:'varying vec4 vC;varying vec2 vD;',
 renk:`vec3 dc=vC.rgb*vC.rgb;float dr=vn(vB*vec3(260.)),dr2=vn(vB*vec3(900.)),dl=vn(vB*24.);dc*=.72+.34*dr+.18*dr2;dc=mix(dc,dc*1.35,smoothstep(.55,.85,dl)*.5);float di=0.;if(vC.a>.5){float e=min(vD.y,1.-vD.y);float s=smoothstep(.045,.02,abs(e-.16))*smoothstep(.30,.42,abs(fract(vD.x)-.5)*-1.+.72);di=s;dc=mix(dc,vec3(.74,.62,.42),s*.85);dc*=mix(.62,1.,smoothstep(.0,.10,e));}diffuseColor.rgb*=dc;`,
 puruz:'float roughnessFactor=mix(.50,.78,dr);',nor:'{float hh=dr*.00035+dr2*.00012+di*.0006;normal=bmp(normal,-vViewPosition,hh,.0006);}'});
/* kalın çorap: ince boyuna fitil */
const corapM=c=>kumas(new THREE.MeshStandardMaterial({color:c,roughness:.95}),{k:'corap',va:'attribute vec2 aKn;varying vec2 vK;',vb:'vK=aKn/vec2(40000.,60000.);',fa:'varying vec2 vK;',
 renk:`float fk=vK.x*46.,fw=smoothstep(.46,.14,fwidth(fk)),ft=mix(.6,sqrt(abs(sin(fk*3.1416))),fw),fi=vn(vec3(vK*vec2(300.,520.),1.));diffuseColor.rgb*=(.80+.20*ft)*(.93+.10*fi)*mix(.80,1.,vAo);`,nor:'{normal=bmp(normal,-vViewPosition,(ft*.0011+fi*.0002)*fw,.0009);}',
 isik:`{float nv=saturate(dot(normal,geometryViewDir));reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*pow(1.-nv,3.)*.22;}`});
/* süsler: yaka (pamuk), kurdele (saten), papatya */
const susM=()=>kumas(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),{k:'sus',va:'attribute vec4 aCol;attribute vec2 aDik;varying vec4 vC;varying vec2 vD;',vb:'vC=aCol;vD=vec2(aDik.x/256.,aDik.y/65535.);',fa:'varying vec4 vC;varying vec2 vD;',
 renk:`vec3 dc=vC.rgb*vC.rgb;float st=smoothstep(.25,.45,vC.a)*(1.-smoothstep(.6,.8,vC.a)),pt=smoothstep(.8,.95,vC.a),pm=1.-st-pt,dr=vn(vB*vec3(1400.)),dg=vn(vec3(vD.x*9.,vD.y*3.,2.));
  float dkm=vD.y*3.2,di=pm*smoothstep(.055,.02,abs(dkm-.36))*step(.42,fract(vD.x*3.1))*smoothstep(.5,.15,fwidth(vD.x*3.1));dc*=1.-pm*(.10*dr);dc=mix(dc,dc*vec3(.80,.62,.64),di*.8);dc*=1.-st*.24*smoothstep(.13,.02,min(vD.y,1.-vD.y));dc*=1.+st*(dg-.5)*.10;diffuseColor.rgb*=dc*mix(.72,1.,vAo);`,
 puruz:'float roughnessFactor=mix(.9,.44,st);',nor:'{normal=bmp(normal,-vViewPosition,dr*.00010*pm+di*-.0006+dg*.0003*st,.0005);}',
 isik:`{float nv=saturate(dot(normal,geometryViewDir));reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*(pow(1.-nv,3.)*mix(.12,.45,st)+saturate(-dot(normal,directLight.direction))*.12);}`});
/* gözler: iris, göz bebeği, ıslak parlama */
const gozM=(i1,i2)=>{const m=new THREE.MeshStandardMaterial({roughness:.10}),u={uI1:{value:new THREE.Color(...i1)},uI2:{value:new THREE.Color(...i2)},uPu:{value:.34},uHr:U.uHor,uSky:U.uMid};m.customProgramCacheKey=()=>'kisigoz';m.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vE,vW;uniform float uSag;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vE=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vO,vE;uniform vec3 uI1,uI2,uHr,uSky;uniform float uPu;${GLSL_N}`).replace('#include <color_fragment>',`vec3 o=nz(vO,vec3(0.,0.,1.)),vd=nz(vO-vE,vec3(0.,0.,-1.));float R0=.415;vec2 ip=o.xy;float rr=length(ip)/R0;
 {float dz=max(-vd.z,.35);ip+=vd.xy/dz*.045*smoothstep(1.,.6,rr)*(o.z>0.?1.:0.);}float r2=length(ip)/R0,an=r2>1e-5?atan(ip.y,ip.x):0.;
 float fb=.5+.5*sin(an*41.+sin(an*13.)*2.+r2*4.),fb2=.5+.5*sin(an*97.+r2*17.);vec3 ic=mix(uI2,uI1,smoothstep(.36,.80,r2+fb*.08))*(.62+.5*fb*.6+.24*fb2);ic*=mix(1.,.30,smoothstep(.80,1.0,r2));ic*=mix(.03,1.,smoothstep(uPu-.02,uPu+.045,r2));ic*=mix(1.25,.75,smoothstep(-.5,.6,ip.y/R0));
 vec3 sc=mix(vec3(.74,.70,.665),vec3(.66,.42,.36),smoothstep(.55,.98,abs(o.x))*.55);sc*=.93+.09*vn(o*9.);float ir=smoothstep(1.045,.955,rr)*step(0.,o.z);diffuseColor.rgb=mix(sc,ic,ir);
 diffuseColor.rgb*=mix(.40,1.,smoothstep(.52,.10,o.y))*mix(.72,1.,smoothstep(-.62,-.28,o.y));`)
 .replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );directLight.color=min(directLight.color*.6,vec3(1.05,.80,.55));'))
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {vec3 q=reflectedLight.indirectDiffuse;reflectedLight.indirectDiffuse=mix(q,vec3(dot(q,vec3(.35,.5,.15))),.6);vec3 wr=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);vec3 sk=mix(uHr,uSky,smoothstep(-.05,.7,wr.y))*smoothstep(-.05,.12,wr.y);float fr=.03+.5*pow(1.-saturate(dot(normal,geometryViewDir)),4.);reflectedLight.indirectSpecular=sk*fr*.9;
 vec3 cl=normalize(vec3(-.30,.42,.86));reflectedLight.directSpecular+=vec3(1.,.97,.92)*smoothstep(.978,.990,dot(normal,cl))*.75*(.3+.7*uHr);}`)};return m};
const KIM={kiz:{ad:'Elif',kir:1,kazak:[0xd9a3a4,0xd9a3a4,0],corap:0xe9dccb,ayak:0xb06a5a,sac:0xffffff,goz:[[.23,.115,.036],[.60,.35,.12]]},erkek:{ad:'Kerem',kir:.42,kazak:[0xd9c9a4,0x27435e,1],kot:0x6d7f98,ayak:0x9a8574,sac:0xffffff,goz:[[.10,.17,.12],[.30,.36,.20]]}};
const kisiYap=async ad=>{const D=await MODEL[ad],Q=KIM[ad],root=new THREE.Group(),bones=[],B={},J={},par={};root.name=ad;
 for(const[k,p,x,y,z]of D.kemik){const b=new THREE.Bone();b.name=k;J[k]=V(x,y,z);b.position.copy(J[k]);if(p>=0){par[k]=D.kemik[p][0];b.position.sub(J[par[k]]);bones[p].add(b)}bones.push(b);B[k]=b}
 root.add(bones[0]);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones),me={},ten=resim(ad+'_ten.webp'),sac=resim(ad+'_sac.webp',true,D.sacTk);if(D.sacTk)sac.repeat.set(...D.sacTk);
 const geo=k=>{const d=D[k],n=d.n,q=unpack(d.pos,Uint16Array),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=d.lo[i%3]+(d.hi[i%3]-d.lo[i%3])*q[i]/65535;const g=new THREE.BufferGeometry(),A=(k,a,s,nm)=>g.setAttribute(k,new THREE.BufferAttribute(a,s,nm));A('position',p,3);A('normal',unpack(d.nor,Int8Array),3,true);A('uv',unpack(d.uv,Uint16Array),2,true);A('skinIndex',unpack(d.si,Uint8Array),4);A('skinWeight',unpack(d.sw,Uint8Array),4,true);if(d.ao)A('aAo',unpack(d.ao,Uint8Array),1,true);if(d.kn)A('aKn',new Float32Array(unpack(d.kn,Uint16Array)),2);if(d.mk)A('aMk',unpack(d.mk,Uint8Array),4,true);if(d.tan)A('aTan',unpack(d.tan,Int8Array),4,true);if(d.col)A('aCol',unpack(d.col,Uint8Array),4,true);if(d.dik)A('aDik',new Float32Array(unpack(d.dik,Uint16Array)),2);g.setIndex(new THREE.BufferAttribute(unpack(d.idx,Uint16Array),1));if(d.tan)yonTam(g.attributes.aTan,g.index,g.attributes.normal);return g};
 const tm=tenM(ten),mat={kazak:kazakM(...Q.kazak),...(D.kot?{kot:kotM(Q.kot)}:{corap:corapM(Q.corap),sus:susM()}),ayak:ayakM(Q.ayak),yuz:tm,elL:tm,elR:tm,sac:sacM(sac,Q.sac,!!D.sacTk),canta:cantaM(),kirpik:new THREE.MeshStandardMaterial({map:KT.kirpik,transparent:true,side:2,roughness:.8,depthWrite:false,color:0x553c30,opacity:Q.kir})};
 for(const k in mat){const g=geo(k),m=new THREE.SkinnedMesh(g,mat[k]);m.frustumCulled=false;m.castShadow=k!='kirpik';m.receiveShadow=k!='kirpik';m.name=k;if(k=='kirpik')m.renderOrder=3;root.add(m);m.bind(sk,new THREE.Matrix4());me[k]=m}
 /* yüz hareketleri: göz kırpma, gülümseme, kaş */
 {const n=D.yuz.n,g=me.yuz.geometry,l=[],ln=[],lk=[],vn=p=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setIndex(g.index);q.computeVertexNormals();return q.attributes.normal.array},P0=g.attributes.position.array,N0=vn(P0);
  for(const k of['kirp','gul','kas']){const o=D.mor[k],ix=unpack(o.i,Uint16Array),d=unpack(o.d,Int16Array),a=new Float32Array(n*3),p=P0.slice();for(let j=0;j<ix.length;j++)for(let c=0;c<3;c++){a[ix[j]*3+c]=d[j*3+c]*2e-6;p[ix[j]*3+c]+=d[j*3+c]*2e-6}l.push(new THREE.BufferAttribute(a,3));const N=vn(p);for(let j=0;j<N.length;j++)N[j]-=N0[j];ln.push(new THREE.BufferAttribute(N,3));lk.push(new THREE.BufferAttribute(Float32Array.from(unpack(o.k,Int16Array),v=>v*2e-6),3))}
  for(const[m,a,b]of[[me.yuz,l,ln],[me.kirpik,lk]]){m.geometry.morphAttributes.position=a;if(b)m.geometry.morphAttributes.normal=b;m.geometry.morphTargetsRelative=true;m.updateMorphTargets()}}
 const gz={};for(const s of'LR'){const[x,y,z,r]=D.goz[s],e=new THREE.Mesh(new THREE.SphereGeometry(r*.985,36,26),gozM(...Q.goz));e.position.set(x,y,z).sub(J.bas);e.receiveShadow=true;B.bas.add(e);gz[s]=e}
 await Promise.all([ten.hazir,sac.hazir,...Object.values(KT).map(t=>t.hazir)]);return{ad,D,Q,root,bones,B,J,par,me,gz,sk}};

/* örgünün ikinci duruşu: sol omuzdan öne düşer (seçim ekranı ve iskeledeki son). Köşeler sırttaki eğriden omuzdaki eğriye taşınır */
const orguDur=(K,on)=>{const D=K.D.omuz;if(!D||!!K.orO===on)return;K.orO=on;
 if(!K.orG){K.orG=[{},{}];const m=D.m,v=V(),kur=(c,n)=>Array.from({length:m},(_,i)=>{const g=(a,j)=>V().fromArray(a,j*3),p=g(c,i),t=g(c,Math.min(m-1,i+1)).sub(g(c,Math.max(0,i-1))).normalize(),y=g(n,i);y.addScaledVector(t,-y.dot(t)).normalize();return[p,t.clone().cross(y),y,t]}),A=kur(D.c0,D.n0),E=kur(D.c1,D.n1),
   kar=(F,i,t,j,o)=>(o.copy(F[i][j]).lerp(F[i+1][j],t),j?o.normalize():o),a=[V(),V(),V(),V()],e=[V(),V(),V(),V()],s=['s1','s2','s3'].map(k=>K.bones.indexOf(K.B[k]));
  for(const k of['sac','sus']){const g=K.me[k].geometry,h=new THREE.BufferGeometry(),G=g.attributes,yon=['normal','aTan'].filter(q=>G[q]),Y={position:new Float32Array(G.position.array)};if(G.aAo){const b=G.aAo;Y.aAo=new Float32Array(b.count);for(let i=0;i<b.count;i++)Y.aAo[i]=b.getComponent(i,0)}for(const q in G)h.setAttribute(q,G[q]);
   for(const q of yon){const b=G[q],n=b.itemSize;Y[q]=new Float32Array(b.count*n);for(let i=0;i<b.count;i++)for(let c=0;c<n;c++)Y[q][i*n+c]=b.getComponent(i,c)}
   const cev=(b,j,n)=>{v.fromArray(b,j);const x=v.dot(a[1]),y=v.dot(a[2]),z=v.dot(a[3]);v.copy(e[1]).multiplyScalar(x).addScaledVector(e[2],y).addScaledVector(e[3],z);if(n)v.add(e[0]);v.toArray(b,j)};
   for(let i=0;i<G.position.count;i++){let w=0;for(let c=0;c<4;c++)if(s.includes(G.skinIndex.getComponent(i,c)))w+=G.skinWeight.getComponent(i,c);if(!w)continue;const P=Y.position,x=P[i*3],y=P[i*3+1],z=P[i*3+2];let en=9,bi=0,bt=0;
    for(let j=0;j<m-1;j++){const u=A[j][0],q=A[j+1][0],dx=q.x-u.x,dy=q.y-u.y,dz=q.z-u.z,t=Math.max(j?0:-9,Math.min(j<m-2?1:99,((x-u.x)*dx+(y-u.y)*dy+(z-u.z)*dz)/(dx*dx+dy*dy+dz*dz))),r=Math.hypot(x-u.x-dx*t,y-u.y-dy*t,z-u.z-dz*t);if(r<en){en=r;bi=j;bt=t}}
    bt=clamp(bt);for(let j=0;j<4;j++){kar(A,bi,bt,j,a[j]);kar(E,bi,bt,j,e[j])}if(Y.aAo)Y.aAo[i]=mix(Y.aAo[i],1,.62);P[i*3]-=a[0].x;P[i*3+1]-=a[0].y;P[i*3+2]-=a[0].z;cev(P,i*3,1);for(const q of yon)cev(Y[q],i*G[q].itemSize,0)}
   for(const q in Y)h.setAttribute(q,new THREE.BufferAttribute(Y[q],G[q].itemSize));h.setIndex(g.index);K.orG[0][k]=g;K.orG[1][k]=h}}
 for(const k in K.orG[1])K.me[k].geometry=K.orG[+on][k];if(!on)for(const k of['s1','s2','s3'])K.B[k].position.copy(K.off[k])};

/* ---------- Kişinin duruşu: yürüyüş, koşu, uzanma, diz çökme, oturma ---------- */
const kisiPoz=(()=>{
 const D2=Math.PI/180,X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),Q=()=>new THREE.Quaternion(),M=new THREE.Matrix4(),q1=Q(),q2=Q(),q3=Q(),qx=Q(),qz=Q(),fr=a=>((a%1)+1)%1;
 const eu=(o,p,y=0,r=0)=>o.setFromAxisAngle(Y,y*D2).multiply(qx.setFromAxisAngle(X,p*D2)).multiply(qz.setFromAxisAngle(Z,r*D2));/* p>0 öne eğilir, y>0 sola döner */
 const bas=(d,x,o)=>{const a=d.clone().normalize(),b=x.clone().addScaledVector(a,-x.dot(a)).normalize();return o.setFromRotationMatrix(M.makeBasis(b,a,b.clone().cross(a)))};
 const cer=(z,y,o)=>{const c=z.clone().normalize(),b=y.clone().addScaledVector(c,-y.dot(c)).normalize();return o.setFromRotationMatrix(M.makeBasis(b.clone().cross(c),b,c))};/* el çerçevesi: z parmaklar, y el sırtı */
 const egri=(a,k)=>{let i=0;while(i<a.length-2&&k>a[i+1][0])i++;const[p,q,r,s]=[a[Math.max(0,i-1)],a[i],a[i+1],a[Math.min(a.length-1,i+2)]],h=r[0]-q[0],t=clamp((k-q[0])/h),m0=(r[1]-p[1])/(r[0]-p[0]||1)*h,m1=(s[1]-q[1])/(s[0]-q[0]||1)*h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*q[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*r[1]+(t3-t2)*m1};
 /* havadaki bacak, gerçek insan ölçümlerinden: k → uyluğun düşeyle açısı, diz bükümü, ayak ucunun gerginliği. sıra: yürüyüş, hafif koşu, koşu */
 const UY=[[[0,-9],[.25,9],[.5,22],[.7,26],[.85,25.5],[1,23]],[[0,-21],[.127,-15],[.286,5],[.397,18],[.524,31],[.683,39],[.84,35],[1,25]],[[0,-25],[.127,-18],[.286,4],[.40,23],[.524,40],[.683,50],[.80,48],[.90,40],[1,30]]],
  DZ=[[[0,38],[.14,54],[.30,61],[.5,47],[.7,22],[.86,6],[1,4]],[[0,20],[.127,48],[.286,80],[.40,90],[.524,82],[.683,54],[.84,24],[.95,12],[1,13]],[[0,20],[.127,54],[.286,94],[.40,107],[.524,99],[.683,68],[.80,38],[.90,19],[1,14]]],
  UC=[[[0,14],[.2,10],[.45,1],[.8,-2],[1,0]],[[0,20],[.13,17],[.4,7],[.7,-2],[1,5]],[[0,20],[.13,18],[.4,9],[.7,-1],[1,6]]];
 const dur0=()=>({t:R(0,9),ph:0,v:0,dr:0,ls:9,nb:2,bl:0,sg:[0,0],gn:0,gx:0,gy:0,hy:0,hp:0,br:[0,0,0,0,0,0],bv:[0,0,0,0,0,0],cx:0,cv:0,lv:0,bs:[{},{}],gul:.2,lx:0,lz:0,kn:0,kos:0}),bozukMu=s=>{let q=0;for(const k in s){const v=s[k];if(typeof v=='number')q+=v;else if(k=='br'||k=='bv')for(const x of v)q+=x}return!Number.isFinite(q)};
 const hazir=K=>{const{D,B,J,par}=K;K.off={};K.gq={};K.gp={};K.bd={};K.hf={};for(const k in B){K.gq[k]=Q();K.gp[k]=V();K.off[k]=par[k]?J[k].clone().sub(J[par[k]]):J[k].clone()}
  for(const s of'LR'){const kol=J['on'+s].clone().sub(J['ko'+s]),on=J['el'+s].clone().sub(J['on'+s]),h=kol.clone().cross(on).normalize();for(const[k,d,x]of[['ko',kol,h],['on',on,h],['ba',J['al'+s].clone().sub(J['ba'+s]),X],['al',J['ay'+s].clone().sub(J['al'+s]),X]])K.bd[k+s]={d,l:d.length(),q:bas(d,x,Q()).invert()};
   const e=D.elM,m=s=='L'?-1:1,z=V(m*e[2],e[5],e[8]),y=V(m*e[1],e[4],e[7]);K.hf[s]=cer(z,y,Q()).invert();
   K['p'+s]=[1,2,3,4,5].map(i=>{const a=EL.fing[i-1].ax,e=D.elM,v=V(e[0]*a.x+e[1]*a.y+e[2]*a.z,e[3]*a.x+e[4]*a.y+e[5]*a.z,e[6]*a.x+e[7]*a.y+e[8]*a.z);if(s=='L'){v.y*=-1;v.z*=-1}return{ax:v,b:[1,2,3].map(j=>B[`p${i}${j}${s}`])}})}
  {const p=K.me.ayak.geometry.attributes.position,a=[0,0],b=[0,0];let h=9,t=-9;for(let i=0;i<p.count;i++)if(p.getX(i)>0){h=Math.min(h,p.getZ(i));t=Math.max(t,p.getZ(i))}for(let i=0;i<p.count;i++)if(p.getX(i)>0){if(p.getZ(i)<h+.03){a[0]+=p.getX(i);a[1]++}if(p.getZ(i)>t-.03){b[0]+=p.getX(i);b[1]++}}K.ayY=Math.atan2(b[0]/b[1]-a[0]/a[1],t-h-.03);K.tb=t-J.ayL.z;K.hb=J.ayL.z-h}
  K.L=K.bd.baL.l+K.bd.alL.l;K.ah=J.ayL.y;K.zb=J.paL.z-J.ayL.z;K.hw=J.baL.x;
  if(K.D.etek)etekYap(K);K.s=dur0();return K};
 const kol=()=>({W:V(),F:Q(),P:V(),c:.28,pr:null,pk:0}),A={L:kol(),R:kol()},T={L:V(),R:V()},pole=V(),t1=V(),t2=V(),t3=V();
 return Object.assign((K,dt,o)=>{dt=Math.min(dt,.05);if(bozukMu(K.s))K.s=dur0();/* hesap bir kez bozulursa sonraki karede toparlanır */const s=K.s,{B,J,off,gq,gp,bd,par}=K;s.t+=dt;const t=s.t,LL=K.L;
  const place=k=>gp[k].copy(off[k]).applyQuaternion(gq[par[k]]).add(gp[par[k]]),put=k=>B[k].quaternion.copy(q1.copy(gq[par[k]]).invert().multiply(gq[k]));
  /* ---- adım ---- */
  const v=Math.max(0,o.v||0),tv=Math.max(v,Math.min(.95,Math.abs(o.w||0)*.30)),a=sm(0,1.15,tv),r=sm(0,1,s.kos=damp(s.kos,tv>(s.kos>.5?2.2:2.55)-(o.basamak?.75:0)?1:0,8,dt)),sp=sm(3,5,tv),kL=Math.sqrt(.86/(LL+.07));/* ya yürür ya koşar; ikisi arasında kalmaz */
  const eg=clamp(o.eg||0,-.7,.7),dk=sm(.08,.55,Math.abs(eg));/* dik yerde kısa ve sık adım */
  const f=(1+(mix(.20,.34,r)+(eg<0?.40:0))*dk)*(o.basamak?Math.max(tv,.35)/2/o.basamak.en/* dururken ayaklar toplanır, sıfıra bölünmez */:mix((.62+.335*tv)*kL,mix(1.36,1.55,sp)*kL,r)),d=mix(.645-.03*tv,mix(.36,.275,sp),r),tr=tv*d/f,zf=tr*mix(.42,.37,r);const p0=s.ph;s.ph=fr(s.ph+f*dt*sm(.02,.25,tv));const ph=s.ph,cy=Math.cos(ph*TAU);
  if(tv>.25)for(const[i,x]of[[0,0],[1,.5]])if(fr(ph-x)<fr(p0-x)-.5)o.adim?.(i,tv);
  const dz=sm(0,1,o.diz||0),ot=sm(0,1,o.otur||0),yer=(1-dz)*(1-ot);
  const th={},ps={},st={},ty={};
  const lean=(mix(mix(1.5,3.5,a),mix(5,9,sp),r)+clamp(Math.atan(eg)/D2*(eg>0?.42:.16),-5,11)*a)*yer+(o.egil||0),pz=mix(-.004,mix(.0,.02,sp),r)-.018*lean/8*r,gy0=J.kok.y-(o.cok||0)+mix(-.010-.012*a,mix(-.050,-.058,sp),r)-.030*dk*a;
  const bobF=p=>{const c=Math.cos((p-d/2)*TAU*2);return mix(c*.016*a,-c*mix(.030,.036,sp),r)*LL/.8};/* yürürken basan bacağın üstünde yükselir, koşarken alçalır */
  /* yerdeki ayak: topukla değer, düzleşir, topuk kalkar */
  const yerde=k=>mix(k<.14?-18*(1-sm(0,.14,k)):52*Math.pow(clamp((k-.52)/.48),1.8),k<.12?-7*(1-k/.12):60*Math.pow(clamp((k-.38)/.62),1.5),r)*a,
   pay=(an,o)=>{const c=Math.cos(an*D2),n=Math.sin(an*D2);o[0]=an>0?K.ah*c+K.zb*n:K.ah*c-.05*n;o[1]=an>0?K.zb+K.ah*n-K.zb*c:-.05+K.ah*n+.05*c;return o},
   uc=(e,k)=>mix(egri(e[0],k),mix(egri(e[1],k),egri(e[2],k),sp),r),l1=bd.baL.l,l2=bd.alL.l,hiz=mix(clamp(.55+tv*.32,.6,1.12),1,r);
  /* havadaki ayak: kalça ve diz açılarından bilek yeri; dönüşü z, y, taban açısı */
  const hava=(k,p)=>{const u=uc(UY,k)*hiz*D2,q=uc(DZ,k)*mix(sm(.2,1.3,tv),1,r)*D2,an=((q-u)/D2+uc(UC,k))*a,o=pay(an,[0,0]);return[J.baL.z+pz+l1*Math.sin(u)+l2*Math.sin(u-q)-o[1],gy0+bobF(p)+s.dr+J.baL.y-J.kok.y-l1*Math.cos(u)-l2*Math.cos(u-q)-o[0],an]};
  const yamac=(x,z)=>clamp(Math.atan2(o.gy(x,z+.13)-o.gy(x,z-.07),.20),-.6,.6),eS=o.gy&&!o.basamak;s.d=d;
  /* yükselen yerde bacak ayrıca kalkmaz, taban yere yakın geçer */
  const alcal=(y,g,k)=>{const n=Math.sin(Math.PI*k)*a,y0=mix(.022,.05,r)*n,e=y-.9*Math.max(0,g)-y0;return g>0?mix(y,y0+.5*(e+Math.hypot(e,.03*n)),sm(0,.05,g)):y};
  ['L','R'].forEach((q,i)=>{const m=i?-1:1,u=fr(ph+(i?.5:0));let z,y=0,an,g,toe,kz=0,ea=0;const bx=m*mix(mix(.100,.052,a),.034,r)*K.hw/.092;
   if(u<d){const k=u/d;z=zf-tr*k;an=yerde(k);toe=an>0?an*.55*sm(.80,1,k):an;g=o.gy?o.gy(bx,z):0;if(eS)ea=yamac(bx,z);st[q]=1-sm(.75,1,k)}
   else{const k=(u-d)/(1-d),k2=k*k,k3=k2*k,m0=-tr*(1-d)/d,ta=tv*(1-d)/f,x=i?.5:0;/* insan eğrisi; iki ucu, yerdeki ayağa dikişsiz bağlanır */
    const h=hava(k,ph),b=hava(0,d+x),e=hava(1,1+x),h0=2*k3-3*k2+1,h1=1-h0,A=k3-2*k2+k,B=k3-k2;z=h[0]+(zf-tr-b[0])*h0+(zf-e[0])*h1+(m0*.30-(hava(.02,d+x)[0]-b[0])*50*.4)*A+(m0*.45-(e[0]-hava(.98,1+x)[0])*50*.6)*B;
    an=h[2]+(yerde(1)-b[2])*(1-sm(0,.45,k))+(yerde(0)-e[2])*sm(.55,1,k);y=Math.max(h[1]-b[1]*(1-sm(0,.5,k))-e[1]*sm(.5,1,k),mix(.020,.012,r)*Math.sin(Math.PI*k)*a)*sm(0,.05,k)*(1-sm(.97,1,k));toe=mix(an*.55,an,sm(0,.25,k));
     /* iki basış arasındaki yer çizgisini izler; arada çıkıntı varsa üstünden aşar */
     if(o.gy){const z0=zf-tr-ta*k,z1=zf+ta*(1-k),g0=o.gy(bx,z0),g1=o.gy(bx,z1),w=clamp((z-z0)/(z1-z0));let c=0;for(const j of[.2,.4,.6,.8])c=Math.max(c,(o.gy(bx,mix(z0,z1,j))-mix(g0,g1,j))*mix(1,1.25,Math.abs(j-.5)*2));g=mix(g0,g1,w)+Math.max(0,c-.02)*Math.pow(Math.sin(Math.PI*w),.6);y=alcal(y,g,k);if(eS)ea=mix(yamac(bx,z0),yamac(bx,z1),sm(.2,.8,k))*(1-(eg>0?.3:.85)*sm(0,.4,k)*(1-sm(.55,1,k)))}else g=0;st[q]=0}
   if(a<.02)st[q]=1;z+=(i?-.035:.030)*(1-a);
   /* merdivende ayak bir basamağa tam oturur: burnu üst basamağa girmez, geçerken basamak burnunu aşar */
   const E=o.basamak,e=s.bs[i];if(!E)e.i=null;else if(u<d||a<.04||e.i==null){const ilk=e.i==null;e.k=null;if(ilk||!E.ic(K,bx,z+e.hz,e.i)){const n=E.yer(K,bx,z,e.i);e.i=n.i;e.hz=n.dz}
    e.h=ilk?E.h(e.i):damp(e.h,E.h(e.i),20,dt);e.dz=kz=ilk?e.hz:damp(e.dz,e.hz,20,dt);g=e.h-E.ry}
   else{const k=(u-d)/(1-d);if(e.k==null){e.k=k;e.h0=e.h;e.d0=e.dz}const n=E.yer(K,bx,zf+tv*(1-d)/f*(1-k),e.i),w=(k-e.k)/(1-e.k),h=E.h(n.i);e.i=n.i;e.hz=n.dz;e.h=mix(e.h0,h,sm(.05,.80,w));e.dz=kz=mix(e.d0,n.dz,sm(.1,.9,w));
    g=e.h-E.ry+Math.max(0,Math.abs(h-e.h0)-.05)*Math.sin(Math.PI*w)*.12;y=alcal(y,g,k);const as=Math.max(E.bur(bx,z+kz+K.tb),E.bur(bx,z+kz-K.hb))+.02-y-g;if(as>0)g+=as*sm(0,.2,w)*(1-sm(.74,.98,w))*a}const yw=m*mix(mix(13,7,a),3,r)*D2;
   /* taban yamaca oturur: topuk ya da burun üstünde yamacın düzleminde döner */
   const[yo,zo]=pay(an,[0,0]),c=Math.cos(ea),n=Math.sin(ea),zz=zo*c-yo*n;T[q].set(bx+Math.sin(yw)*zz,g+y+zo*n+yo*c,z+kz+Math.cos(yw)*zz);th[q]=an-ea/D2;ps[q]=yw;ty[q]=toe-ea/D2});
  /* ---- gövde ---- */
  const br=Math.sin(t*mix(1.55,4.4,sm(.5,5,tv))),mid=(ph-d/2)*TAU,sw=(1-a)*yer;s.lx=damp(s.lx,Math.sin(t*.23+K.L*9)*.022*sw,2,dt);
  const py=gy0+bobF(ph);let px=s.lx+Math.cos(mid)*mix(.017,.010,r)*a;
  let need=9;['L','R'].forEach((q,i)=>{if(!st[q])return;const hx=px+(i?-1:1)*K.hw,hz=pz+J.baL.z-J.kok.z,h2=(T[q].x-hx)**2+(T[q].z-hz)**2,h=T[q].y+Math.sqrt(Math.max(.02,(LL*.9965)**2-h2))+J.kok.y-J.baL.y;need=Math.min(need,mix(py+.2,h,st[q]))});
  s.dr=damp(s.dr,Math.min(0,need-py),o.basamak?16:14,dt);gp.kok.set(px,py+s.dr,J.kok.z+pz);
  /* diz çökme: topuklarının üstüne oturur. oturma: baldırlar iskeleden sarkar */
  const S=LL/.78;if(dz){const y0=T.L.y;gp.kok.lerp(t1.set(0,.258*S+br*.0015,-.095*S),dz);const h=Math.sin(Math.PI*dz)*.115*S;T.L.lerp(t1.set(.088*S,.100*S,-.150*S),dz);T.R.lerp(t1.set(-.080*S,.100*S,-.158*S),dz);T.L.y+=h;T.R.y+=h;for(const q of'LR'){const m=q=='L'?1:-1;th[q]=mix(th[q],152,dz);ps[q]=mix(ps[q],-.10*m,dz);ty[q]=mix(ty[q],150,dz)}}
  if(ot){const w1=Math.sin(t*.9)*.05,w2=Math.sin(t*.9+2.3)*.05;gp.kok.lerp(t1.set(0,.120*S,-.02),ot);T.L.lerp(t1.set(.115*S,-.40*S,(.40+w1)*S),ot);T.R.lerp(t1.set(-.105*S,-.40*S,(.40+w2)*S),ot);th.L=mix(th.L,20+w1*160,ot);th.R=mix(th.R,20+w2*160,ot);ty.L=mix(ty.L,24,ot);ty.R=mix(ty.R,24,ot);ps.L=mix(ps.L,.12,ot);ps.R=mix(ps.R,-.12,ot)}
  const yA=mix(5,7.5,r)*a*yer,rA=mix(3.2,3.8,r)*a*yer;
  /* bakış: göz önce, baş sonra döner */
  const hyT=clamp(o.by??0,-78,78),hpT=clamp(o.bp??0,-48,42);s.hy=damp(s.hy,hyT,o.bk||5,dt);s.hp=damp(s.hp,hpT,o.bk||5,dt);
  const lY=s.hy*.20*(1-r*.6),bend=dz*(o.dEgil??17)+ot*4+(o.kEgil||0);
  eu(gq.kok,lean*.45+dz*(o.dEgil??17)*.55-ot*12+(o.kEgil||0)*.35,-cy*yA+(o.kd||0)*.4,Math.cos(mid)*rA+s.lx*70-dz*3);
  place('bel');eu(gq.bel,lean*.75+bend*.62-ot*3,-cy*yA*.2+lY*.4+(o.kd||0)*.7,Math.cos(mid)*rA*.2-s.lx*30+(o.kr||0)*.6);
  place('gog');eu(gq.gog,lean+bend+br*mix(.7,1.4,r)+ot*2,cy*yA*mix(1,1.25,r)+lY+(o.kd||0),-Math.cos(mid)*rA*.35-s.lx*45+(o.kr||0));
  place('boy');eu(gq.boy,mix(lean+bend,-s.hp,.52),mix(cy*yA+lY+(o.kd||0),s.hy,.5),0);place('bas');eu(gq.bas,-s.hp+Math.cos(mid*2+.6)*.8*a+br*.25,s.hy,(o.br||0)+s.lx*40);
  /* ---- kollar: önce salınım, sonra görev ---- */
  for(const q of'LR'){const m=q=='L'?1:-1,Kq=A[q];eu(gq['kl'+q],0,0,0);gq['kl'+q].copy(gq.gog);const up=(q=='L'?o.solY:o.sagY)||0;if(up)gq['kl'+q].multiply(q2.setFromAxisAngle(Z,m*up*D2));place('kl'+q);place('ko'+q);
   const ff=-m*cy,wS=clamp(tv/1.5,0,1.25),fl=mix(mix(3,2+ff*19*wS,a),mix(-9+ff*33,-5+ff*47,sp),r),el=mix(mix(17,19+10*wS+ff*10*wS,a),mix(90+ff*12,88+ff*18,sp),r),ab=mix(mix(11,8.5,a),mix(12,13,sp),r)+(q=='L'?4:0),ic=mix(mix(14,8+ff*4*wS,a),12+ff*13,r);
   const U=t1.set(0,-Math.cos(fl*D2),Math.sin(fl*D2)).applyAxisAngle(Z,m*ab*D2).applyQuaternion(q3.copy(gq.gog).slerp(q2.identity(),.25)),H=t2.set(-1,0,0).applyAxisAngle(Z,m*ab*D2).applyQuaternion(q3).applyAxisAngle(U,m*ic*D2).normalize(),Fo=t3.copy(U).applyAxisAngle(H,el*D2);
   Kq.P.copy(gp['ko'+q]).addScaledVector(U,bd['ko'+q].l);Kq.W.copy(Kq.P).addScaledVector(Fo,bd['on'+q].l);Kq.pr=null;Kq.pk=0;cer(Fo.clone().applyAxisAngle(H,mix(6,-4,r)*D2),V(m,0,mix(.35,.75,r)*1).applyQuaternion(gq.gog),Kq.F);Kq.c=mix(mix(.30,.36,a),.62,r)}
  const gorev=(q,W,F,P,c,w)=>{if(!w)return;const Kq=A[q];w=sm(0,1,w);Kq.W.lerp(W,w);Kq.F.slerp(F,w);Kq.P.lerp(P,w);Kq.c=mix(Kq.c,c,w)};
  /* diz çökünce sol el sol dizin üstünde */
  if(dz)gorev('L',V(.118*S,(K.etek?.298:.262)*S,.055*S),cer(V(-.30,-.34,.9),V(.10,.93,.32),Q()),V(.46*S,.40*S,-.16*S),.26,dz);
  if(ot){gorev('L',V(.265*S,.075*S,.02),cer(V(.35,-.25,.9),V(.1,1,.1),Q()),V(.38*S,.35*S,-.28*S),.12,ot);gorev('R',V(-.265*S,.075*S,.02),cer(V(-.35,-.25,.9),V(-.1,1,.1),Q()),V(-.38*S,.35*S,-.28*S),.12,ot)}
  /* mektup okuma: iki el kâğıdı tutar */
  if(o.oku){const c=V(0,-.16*S,.275*S).applyQuaternion(gq.gog).add(gp.boy);for(const q of'LR'){const m=q=='L'?1:-1,k=V(m*.125,0,0).applyQuaternion(gq.gog);gorev(q,c.clone().add(k),cer(V(-m*.52,.62,.62).applyQuaternion(gq.gog),V(m*.72,-.30,.62).applyQuaternion(gq.gog),Q()),V(m*.34*S,-.42*S,.02).applyQuaternion(gq.gog).add(gp.boy),.42,o.oku)}}
  /* fener sol elde */
  if(o.fener){const sw=(1-r)*Math.sin(ph*TAU)*.03*a;gorev('L',V(.40*S,-.300*S,(.205+sw)*S).applyQuaternion(q3.copy(gq.gog).slerp(q2.identity(),.6)).add(gp.boy),cer(V(-.10,-.10,1).applyQuaternion(gq.gog),V(.55,.82,.10).applyQuaternion(gq.gog),Q()),V(.40*S,-.40*S,-.16*S).applyQuaternion(gq.gog).add(gp.boy),1.05,o.fener)}
  /* el sallama: el önden yükselir, ön kol dirsekten sallanır, bilek ve parmaklar geriden gelir */
  if(o.salla&&o.salla.u>0){const h=o.salla,u=h.u,Kq=A.R,G=gq.gog.clone(),d=(x,y,z)=>V(x,y,z).normalize().applyQuaternion(G),yon=(a,z)=>d(-Math.sin(a*D2),Math.cos(a*D2),z),
   E=gp.koR.clone().addScaledVector(d(...h.kol),bd.koR.l),W2=E.clone().addScaledVector(yon(h.a,.20),bd.onR.l),W1=gp.koR.clone().add(V(-.05*S,-.27*S,.36*S).applyQuaternion(G)),v=1-u;
   Kq.W.multiplyScalar(v*v).addScaledVector(W1,2*u*v).addScaledVector(W2,u*u);Kq.F.slerp(cer(d(.05,.45,.90),d(-.35,.86,-.42),Q()),sm(0,.55,u)).slerp(cer(yon(h.a+h.b,.07),d(Math.sin(h.r*D2),.07,-1),Q()),sm(.30,1,u));Kq.P.lerp(E,sm(0,.75,u));
   Kq.pr=[[5,9,7],[7,11,6],[10,15,8],[14,19,10],[19,22,12]].map((e,j)=>({th:e.map((x,n)=>x+h.p*Math.sin(h.f-.5-j*.22-n*.25)*(n?5:3.5))}));Kq.pk=sm(.15,.9,u)}
  for(const[q,g]of[['R',o.sag],['L',o.sol]])if(g&&g.k){gorev(q,g.p,g.q,g.d||V((q=='L'?.42:-.42)*S,-.34*S,-.12*S).applyQuaternion(gq.gog).add(gp.boy),g.c??.3,g.k);if(g.parmak){A[q].pr=g.parmak;A[q].pk=sm(0,1,g.k)}}
  const iki=(A0,Tg,l1,l2,po)=>{const n=t1.copy(Tg).sub(A0),L=clamp(n.length(),Math.abs(l1-l2)+.01,(l1+l2)*.9985);n.normalize();const h=t2.copy(po).sub(A0);h.addScaledVector(n,-h.dot(n)).normalize();const c=(l1*l1+L*L-l2*l2)/(2*l1*L);return{m:A0.clone().addScaledVector(n,l1*c).addScaledVector(h,l1*Math.sqrt(Math.max(0,1-c*c))),e:A0.clone().addScaledVector(n,L),x:h.clone().cross(n).normalize()}};
  for(const q of'LR'){const Kq=A[q],i=iki(gp['ko'+q],Kq.W,bd['ko'+q].l,bd['on'+q].l,Kq.P);gq['ko'+q].copy(bas(t3.copy(i.m).sub(gp['ko'+q]),i.x,q2)).multiply(bd['ko'+q].q);gp['on'+q].copy(i.m);const fo=i.e.clone().sub(i.m);gq['on'+q].copy(bas(fo,i.x,q2)).multiply(bd['on'+q].q);
   gq['el'+q].copy(Kq.F).multiply(K.hf[q]);
   /* bilek dönüşünü ön kol paylaşır */
   const ax=t3.copy(bd['on'+q].d).normalize(),rl=q2.copy(gq['on'+q]).invert().multiply(gq['el'+q]);let tw=2*Math.atan2(rl.x*ax.x+rl.y*ax.y+rl.z*ax.z,rl.w);tw=wrap(tw);gq['ob'+q].copy(gq['on'+q]).multiply(q3.setFromAxisAngle(ax,tw*.62));gq['ds'+q].copy(gq['ko'+q]).slerp(gq['on'+q],.5);
   for(const k of['kl','ko','ds','on','ob','el'])put(k+q);K['W'+q]=gp['on'+q].clone();
   K['p'+q].forEach((p,j)=>{const c=Kq.c,g=j?1:.0,z=[0,.92,1,1.05,1.14][j];p.b.forEach((b,n)=>{let a=j?[c*62,c*84,c*52][n]*z:[c*20,c*34,c*40][n];if(Kq.pk)a=mix(a,Kq.pr[j].th[n],Kq.pk);b.quaternion.setFromAxisAngle(p.ax,a*D2)})})}
  /* ---- bacaklar ---- */
  for(const q of'LR'){const m=q=='L'?1:-1;place('ba'+q);const kn=V(m*mix(.10,.03,r)+ps[q]*.9,0,1);if(dz)kn.lerp(V(m*.20,-.30,1),dz);if(ot)kn.lerp(V(m*.12,1,.5),ot);const i=iki(gp['ba'+q],T[q],bd['ba'+q].l,bd['al'+q].l,kn.add(gp['ba'+q]));gq['ba'+q].copy(bas(t3.copy(i.m).sub(gp['ba'+q]),i.x,q2)).multiply(bd['ba'+q].q);gp['al'+q].copy(i.m);gq['al'+q].copy(bas(i.e.clone().sub(i.m),i.x,q2)).multiply(bd['al'+q].q);gq['di'+q].copy(gq['ba'+q]).slerp(gq['al'+q],.5);
   gq['ay'+q].setFromAxisAngle(Y,ps[q]-K.ayY*m).multiply(q2.setFromAxisAngle(X,th[q]*D2));gq['pa'+q].setFromAxisAngle(Y,ps[q]-K.ayY*m).multiply(q2.setFromAxisAngle(X,clamp(ty[q],th[q]-48,th[q]+30)*D2));for(const k of['ba','di','al','ay','pa'])put(k+q)}
  for(const k of['bel','gog','boy','bas'])put(k);B.kok.position.copy(gp.kok);B.kok.quaternion.copy(gq.kok);
  /* örgü ve çanta: yaylı sarkaç */
  const ac=(v-s.v)/Math.max(dt,.004);s.v=v;s.lv=damp(s.lv,clamp(ac,-14,14),10,dt);
  if(K.D.omuz)orguDur(K,!!o.orgu);
  if(K.orO){/* omuzdaki örgü: dibi başla, kalanı göğüsle gider; ucu nefesle hafifçe sallanır */
   const pp=t2.copy(gp.bas),pq=q3.copy(gq.bas);for(const[k,w]of[['s1',.5],['s2',.96],['s3',1]]){q2.copy(gq.bas).slerp(gq.gog,w);t1.copy(J[k]).sub(J.bas).applyQuaternion(gq.bas).add(gp.bas).lerp(t3.copy(J[k]).sub(J.gog).applyQuaternion(gq.gog).add(gp.gog),w);
    if(k=='s3'){const c=K.D.omuz.c1,i=Math.round(K.D.omuz.m*.56)*3;t3.set(c[i],c[i+1],c[i+2]);const f=t3.clone().sub(J.gog).applyQuaternion(gq.gog).add(gp.gog),d=q1.setFromAxisAngle(X,(-.5+Math.sin(t*1.25)*.5)*D2).multiply(qz.setFromAxisAngle(Z,(Math.sin(t*.83+1)*.9+(o.br||0)*-.35)*D2)).premultiply(gq.gog);t1.copy(J[k]).sub(t3).applyQuaternion(d).add(f);q2.copy(d)}
    qx.copy(pq).invert();B[k].position.copy(t1).sub(pp).applyQuaternion(qx);B[k].quaternion.copy(qx).multiply(q2);pp.copy(t1);pq.copy(q2)}}
  else if(K.D.orgu){const sirt=-(Math.max(0,lean+bend)+s.hp),yan=-(o.br||0)*.8;/* sırta yaslanır, geriye eğilince boşta sarkar */
   for(let i=0;i<3;i++){const k=(i+1)/3,hx=(i?i*-2:clamp(sirt,-46,34))-tv*1.6*k+s.lv*.7*k+Math.cos(mid*2+1-i*.9)*mix(1,4.5,r)*a*k,hz=(i?0:clamp(yan,-28,28))+Math.sin(ph*TAU-i*.8)*mix(2.5,7,r)*a*k+(o.w||0)*-5*k,cx=[90,60,42][i],cc=[9,6.5,5][i];
    s.bv[i]+=((hx-s.br[i])*cx-s.bv[i]*cc)*dt;s.br[i]+=s.bv[i]*dt;s.bv[i+3]+=((hz-s.br[i+3])*cx-s.bv[i+3]*cc)*dt;s.br[i+3]+=s.bv[i+3]*dt;B['s'+(i+1)].quaternion.setFromAxisAngle(X,clamp(-s.br[i],-34,46)*D2).multiply(q1.setFromAxisAngle(Z,clamp(s.br[i+3],-34,34)*D2))}}
  s.cv+=((Math.sin(ph*TAU+.6)*mix(3,9,r)*a+s.lv*.5-s.cx)*70-s.cv*7)*dt;s.cx+=s.cv*dt;B.can.quaternion.copy(q1.copy(gq.kok).invert()).slerp(q2.identity(),.45+.3*ot).multiply(q3.setFromAxisAngle(X,s.cx*D2)).multiply(qz.setFromAxisAngle(Z,(2+Math.abs(s.cx)*.35+dz*6)*D2));
  if(K.etek)etekTik(K,dt,o);
  /* ---- yüz ---- */
  s.nb-=dt;if(s.nb<0){s.nb=R(2,5.5);s.bl=1}s.bl=Math.max(0,s.bl-dt*5.2);const bl=Math.sin(Math.min(1,s.bl)*Math.PI);s.gul=damp(s.gul,o.gul??.22,2.4,dt);s.gn-=dt;if(s.gn<0){s.gn=R(.7,2.6);s.gx=R(-7,7);s.gy=R(-4,3)}
  const ey=clamp((o.by??0)-s.hy,-24,24)+s.gx*(o.by==null?1:.35),ex=clamp((o.bp??0)-s.hp,-18,14)+s.gy*(o.by==null?1:.35);for(const q of'LR'){const e=K.gz[q];q1.setFromAxisAngle(Y,(ey+(q=='L'?-1:1)*(o.yak||0))*D2).multiply(qx.setFromAxisAngle(X,-ex*D2));e.quaternion.slerp(q1,1-Math.exp(-dt*26))}
  const kp=clamp(.12+clamp(-ex,0,20)*.016+s.gul*.10+(o.kis||0)+bl);for(const m of[K.me.yuz,K.me.kirpik]){const i=m.morphTargetInfluences;i[0]=kp;i[1]=s.gul*1.15;i[2]=(o.kas||0)}
 },{hazir,cer,A})})();
