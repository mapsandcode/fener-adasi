import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';

/* Yakın gölge: güneşin ikinci, dar haritası yalnız kişi ve kedi için çizilir; ışığın kendisi tek kalır */
const YAKIN=(()=>{const c=THREE.ShaderChunk,a=c.lights_fragment_begin,m=a.match(/directionalLightShadow = directionalLightShadows\[ i \];\s*directLight\.color \*= [^;]+;/);if(!m)return false;
  const b=a.replace(m[0],m[0]+'\n#if NUM_DIR_LIGHT_SHADOWS > 1\n'+m[0].replaceAll('[ i ]','[ 1 ]')+'\n#endif\n').replace('directionalLight = directionalLights[ i ];','\n#if UNROLLED_LOOP_INDEX == 0\ndirectionalLight = directionalLights[ i ];'),i=b.indexOf('RE_Direct(',b.indexOf('directionalLightShadows[ 1 ]')),j=b.indexOf(';',i)+1;c.lights_fragment_begin=b.slice(0,j)+'\n#endif\n'+b.slice(j);return true})();

/* Bozuk renk koruması: hiçbir malzeme NaN ya da sonsuz yazamaz. Böyle tek bir nokta parlama geçişinde kocaman siyah bir kutuya dönüşür.
   Bitlere bakılır; bazı ekran kartı sürücüleri kayan nokta karşılaştırmasını atlıyor, tam sayı karşılaştırmasını atlayamaz. */
const SAG=`vec3 nz(vec3 v,vec3 y){float l=dot(v,v);return l>1e-30?v*inversesqrt(l):y;}
bool bozuk(vec4 c){return any(equal(floatBitsToUint(c)&uvec4(0x7f800000u),uvec4(0x7f800000u)));}
vec4 sag(vec4 c){return bozuk(c)?vec4(.16,.14,.12,1.):vec4(clamp(c.rgb,0.,48.),c.a);}
`;
THREE.ShaderChunk.common+='\n'+SAG;THREE.ShaderChunk.opaque_fragment+='\ngl_FragColor=sag(gl_FragColor);\n';

/* ---------- Yardımcılar ---------- */
const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt)),TAU=Math.PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
let seed=7;const R=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed-1)/2147483646};
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
function noise(x,y,p=0){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),m=n=>p?((n%p)+p)%p:n;
  return mix(mix(hash(m(X),m(Y)),hash(m(X+1),m(Y)),u),mix(hash(m(X),m(Y+1)),hash(m(X+1),m(Y+1)),u),v)}
function fbm(x,y,o=4,p=0){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*noise(x,y,p);t+=a;x*=2;y*=2;p*=2;a*=.5}return s/t}
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const opt=Object.assign({mus:.6,sfx:.8,ses:1,sen:1,goz:false,q:matchMedia('(pointer:coarse)').matches?0:1},store.get('fener-ayar',{}));
const progress=async(p,t)=>{$('bar').style.width=p*100+'%';if(t)$('loadT').textContent=t;await new Promise(r=>setTimeout(r,16))};
/* kedi ve torunların modelleri ada kurulurken arkada iner */
const MODEL=Object.fromEntries(['pamuk','kiz','erkek'].map(k=>[k,(async()=>{for(let i=0;;i++)try{const r=await fetch(`modeller/${k}.json`);if(!r.ok)throw r.status;return await r.json()}catch(e){if(i>4){$('loadT').textContent='Bağlantı koptu. Sayfayı yenile.';throw e}await new Promise(r=>setTimeout(r,600*(i+1)))}})()]));

/* ---------- Ada yerleşimi (metre; +z güney, -x batı) ---------- */
const S={hub:[-2,18],pier:[0,58],house:[-16,35],mill:[-46,-2],ruin:[-2,-44],cove:[43,-29],light:[40,30]};
const PATHS={pier:[[-2,18],[-2,30],[-1,44],[0,60]],house:[[-2,18],[-6,28],[-10.5,37.5]],mill:[[-2,18],[-16,15],[-30,8],[-39,3]],ruin:[[-2,18],[3,2],[-4,-16],[-2,-33]],cove:[[-2,18],[14,6],[27,-10],[39,-24]],light:[[-2,18],[12,20],[24,25],[33.5,31.5]]};
const segs=Object.values(PATHS).flatMap(p=>p.slice(1).map((b,i)=>[p[i],b]));
function pathD(x,z){let m=99;for(const[a,b]of segs){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<m)m=d}return m+(noise(x*.6,z*.6)-.5)*1.1}
const FLAT=[[...S.light,12,7,27],[...S.mill,13,9,27],[...S.ruin,9,14,25],[...S.house,4.6,8,16],[...S.cove,1.35,6,17]];
function rawH(x,z){
  const d=Math.hypot(x/80,z/67)+(fbm(x*.035+9,z*.035+4,3)-.5)*.3,e=1-d;
  let h=e<0?Math.max(e*46,-13):e<.13?e*17:2.2+(1-Math.exp(-(e-.13)*7))*4.2+(fbm(x*.05,z*.05,4)-.45)*7*sm(.13,.4,e);
  for(const[a,b,y,r0,r1]of FLAT)h=mix(h,y,1-sm(r0,r1,Math.hypot(x-a,z-b)));
  h=mix(h,-5,1-sm(5,15,Math.hypot(x-57,z+42)));
  return h}
const N=280,W=220,HG=new Float32Array((N+1)*(N+1));
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)HG[j*(N+1)+i]=rawH(i/N*W-W/2,j/N*W-W/2);
function H(x,z){const u=clamp((x+W/2)/W*N,0,N-.001),v=clamp((z+W/2)/W*N,0,N-.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*(N+1)+i;return mix(mix(HG[k],HG[k+1],f),mix(HG[k+N+1],HG[k+N+2],f),g)}
const slope=(x,z)=>Math.hypot(H(x+.8,z)-H(x-.8,z),H(x,z+.8)-H(x,z-.8))/1.6;

/* ---------- Çizici ---------- */
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(68,1,.08,1400);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new THREE.FogExp2(0xffffff,.0032);
const hand=new THREE.Scene(),handCam=new THREE.PerspectiveCamera(50,1,.02,20);hand.add(new THREE.HemisphereLight(0xfff4e0,0x8a7a90,1.9));
{const l=new THREE.DirectionalLight(0xffe6c0,2.2);l.position.set(-1,1.4,1.6);hand.add(l)}
const veil=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshBasicMaterial({color:0x082030,transparent:true,opacity:.62,depthWrite:false}));veil.position.z=-3;veil.visible=false;hand.add(veil);

/* ---------- Dokular ---------- */
function tex(size,fn,rep=1,nStr=2){
  const col=document.createElement('canvas'),nor=document.createElement('canvas');col.width=col.height=nor.width=nor.height=size;
  const a=col.getContext('2d'),b=nor.getContext('2d'),A=a.createImageData(size,size),B=b.createImageData(size,size),h=new Float32Array(size*size);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=y*size+x,o=fn(x/size,y/size);h[k]=o[3];A.data.set([o[0],o[1],o[2],255],k*4)}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){const k=y*size+x,dx=(h[y*size+(x+1)%size]-h[y*size+(x+size-1)%size])*nStr*size/64,dy=(h[((y+1)%size)*size+x]-h[((y+size-1)%size)*size+x])*nStr*size/64,l=1/Math.hypot(dx,dy,1);B.data.set([(-dx*l*.5+.5)*255,(dy*l*.5+.5)*255,(l*.5+.5)*255,255],k*4)}
  a.putImageData(A,0,0);b.putImageData(B,0,0);
  const t=[col,nor].map((c,i)=>{const q=new THREE.CanvasTexture(c);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=8;q.repeat.set(rep,rep);if(!i)q.colorSpace=THREE.SRGBColorSpace;return q});return{map:t[0],normalMap:t[1]}}
const g3=(v,r=1,g=1,b=1)=>[clamp(v*r)*255,clamp(v*g)*255,clamp(v*b)*255];
await progress(.1,'Taşlar diziliyor');
const T={
  plaster:tex(256,(u,v)=>{const n=fbm(u*6,v*6,5,6),m=fbm(u*24,v*24,2,24);return[...g3(.86+n*.16,1,.985,.95),n*.7+m*.25]},.35,.6),
  wood:tex(256,(u,v)=>{const p=Math.floor(u*4),e=Math.abs((u*4)%1-.5)*2,g=fbm(u*40+p*7,v*4,4,0),n=.7+hash(p,3)*.17+g*.2,ed=e>.95?.45:1;return[...g3(n*ed,1,.93,.84),g*.35+(e>.95?-.6:0)]},.6,.9),
  stone:tex(512,(u,v)=>{const row=Math.floor(v*8),o=row%2*.5,cx=u*4+o+(noise(v*8,row,8)-.5)*.1,cc=Math.floor(cx),fx=cx-cc,fy=v*8-row,wob=fbm(u*16,v*16,3,16)*.13,e=Math.min(Math.min(fx,1-fx)*2,Math.min(fy,1-fy))-wob*.6,m=sm(.0,.13,e),n=fbm(u*20,v*20,4,20),t=.66+hash(cc%4,row)*.24;return[...g3(mix(.5,t+n*.2,m),1,.97,.9),m*.8+n*.4]},.4,1.5),
  marble:tex(256,(u,v)=>{const n=fbm(u*5,v*5,5,5),k=Math.abs(Math.sin((n*7+u*2)*3.14));return[...g3(.8+n*.16-(k<.12?.1:0),1,.98,.94),n*.9]},.5,1.2),
  rock:tex(256,(u,v)=>{const n=fbm(u*6,v*6,6,6),k=Math.abs(fbm(u*4+7,v*4,5,0)-.5),c=sm(0,.03,k);return[...g3((.6+n*.5)*mix(.78,1,c),1,.97,.92),n*1.1+c*.25]},.45,1.7),
  ground:tex(512,(u,v)=>{const n=fbm(u*10,v*10,5,10),m=fbm(u*60,v*60,2,60);return[...g3(.74+n*.3+m*.12),n*.6+m*.5]},1,.5),
  thatch:tex(256,(u,v)=>{const g=noise(u*90,v*7,0),r=(v*7)%1;return[...g3(.5+g*.38+r*.18,1,.86,.62),g*.5+r*.7]},.5,1.4)
};
const M={},std=(n,o)=>M[n]=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,...o});
std('plaster',{...T.plaster});std('wood',{...T.wood,roughness:.8});M.wood.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
float wh(vec2 p){p=fract(p*vec2(.1031,.1030)+vec2(.17,.31));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}`).replace('#include <map_fragment>',`#include <map_fragment>
{float d=smoothstep(4.5,1.2,length(vViewPosition));if(d>0.){vec2 q=vMapUv;q.x+=(wn(q*vec2(9.,3.))-.5)*.05;float g=wn(q*vec2(330.,9.))*.5+wn(q*vec2(900.,22.))*.32+wn(q*vec2(150.,70.))*.18;diffuseColor.rgb*=1.+(g-.5)*.62*d;}}`)};std('stone',{...T.stone});std('rock',{...T.rock,roughness:.95});std('marble',{...T.marble,roughness:.62});std('thatch',{...T.thatch});
std('paint',{roughness:.55});std('metal',{roughness:.34,metalness:.75});std('cloth',{roughness:1,side:2,...T.plaster});std('glow',{emissive:0xffffff,emissiveIntensity:0,roughness:.5});
M.glow.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor;')};
M.glass=new THREE.MeshBasicMaterial({color:0xcfe9f2,transparent:true,opacity:.1,side:2,depthWrite:false});

/* ---------- Toplu geometri: aynı malzemeyi tek çizimde birleştirir ---------- */
const bins={},cols=[],floors=[],m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler();
let F={x:0,y:0,z:0,r:0};const frame=(x,y,z,r=0)=>F={x,y,z,r};
const toW=(x,z)=>[F.x+x*Math.cos(F.r)+z*Math.sin(F.r),F.z-x*Math.sin(F.r)+z*Math.cos(F.r)],at=(x,y,z)=>{const[a,b]=toW(x,z);return V(a,F.y+y,b)};
function prep(geo,tint=0xffffff,uv=true){
  let g=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const p=g.attributes.position,n=g.attributes.normal,c=C(tint),a=new Float32Array(p.count*3),t=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){a.set([c.r,c.g,c.b],i*3);if(uv){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i)),k=i-i%3;const ax=Math.abs(n.getX(k)),ay=Math.abs(n.getY(k)),az=Math.abs(n.getZ(k));t.set(ay>ax&&ay>az?[p.getX(i),p.getZ(i)]:ax>az?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)],i*2)}}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));if(uv||!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(t,2));return g}
function grain(g){g.computeBoundingBox();const s=g.boundingBox.getSize(V()),L=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z',p=g.attributes.position,n=g.attributes.normal,t=new Float32Array(p.count*2),ou=R(0,4),ov=R(0,4),ax={x:p.getX.bind(p),y:p.getY.bind(p),z:p.getZ.bind(p)};
  for(let i=0;i<p.count;i++){const k=i-i%3,X=Math.abs(n.getX(k)),Y=Math.abs(n.getY(k)),Z=Math.abs(n.getZ(k)),f=Y>X&&Y>Z?'xz':X>Z?'zy':'xy',v=f.includes(L)?L:f[1],u=f[0]===v?f[1]:f[0];t.set([ax[u](i)+ou,ax[v](i)+ov],i*2)}g.setAttribute('uv',new THREE.BufferAttribute(t,2))}
function put(mat,geo,x=0,y=0,z=0,o={}){
  let g=geo.index?geo.toNonIndexed():geo.clone();const wd=mat==='wood';if(o.s)Array.isArray(o.s)?g.scale(...o.s):g.scale(o.s,o.s,o.s);if(wd)grain(g);
  if(o.rx||o.ry||o.rz)g.applyMatrix4(m4.makeRotationFromEuler(e4.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')));
  g.translate(x,y,z);const q=prep(g,o.c,!wd);
  if(o.to){(o.to.bins[mat]??=[]).push(q);(o.to.kt??=[]).push(sinir(q));return}
  q.applyMatrix4(m4.makeRotationY(F.r).setPosition(F.x,F.y,F.z));(bins[mat]??=[]).push(q);KUTU.push(sinir(q))}
const kit=()=>({bins:{}}),KUTU=[],GRUP=[],sinir=g=>{g.computeBoundingBox();return g.boundingBox};
function build(k,parent=scene,noShadow){const out=new THREE.Group();for(const m in k.bins){const me=new THREE.Mesh(mergeGeometries(k.bins[m]),M[m]);me.castShadow=!noShadow&&m!=='glass';me.receiveShadow=true;out.add(me)}parent.add(out);if(k.kt)GRUP.push([out,k.kt]);return out}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,s=20,o=false,t0=0,t1=TAU)=>new THREE.CylinderGeometry(a,b,h,s,1,o,t0,t1),ball=(r,a=16,b=12)=>new THREE.SphereGeometry(r,a,b);
const colBox=(x,z,hx,hz,r=0,o={})=>{const[a,b]=toW(x,z);const c={x:a,z:b,hx,hz,r:F.r+r,...o};cols.push(c);return c},colCyl=(x,z,r)=>{const[a,b]=toW(x,z);cols.push({x:a,z:b,R:r})};
const floor=(x,z,hx,hz,y)=>{const[a,b]=toW(x,z);floors.push({x:a,z:b,hx,hz,r:F.r,y:F.y+y})};
const inBox=(o,x,z)=>{const dx=x-o.x,dz=z-o.z,c=Math.cos(o.r),s=Math.sin(o.r);return[dx*c-dz*s,dx*s+dz*c]};
function ground(x,z){let h=H(x,z);for(const f of floors){const[a,b]=inBox(f,x,z);if(Math.abs(a)<f.hx&&Math.abs(b)<f.hz)h=Math.max(h,f.y)}return h}

/* ---------- Gökyüzü, ışık, gün batımı ---------- */
const U={uT:{value:0},uSun:{value:V(0,1,0)},uTop:{value:C(0)},uMid:{value:C(0)},uHor:{value:C(0)},uSunC:{value:C(0)},uStar:{value:0},uCloudL:{value:C(0)},uCloudD:{value:C(0)},uMoon:{value:V(.35,.62,.7).normalize()},uSpot:{value:new THREE.Vector4(0,0,9,0)},uGrassL:{value:1},uYol:{value:new THREE.Vector4()},uYr:{value:0}};
const SKY=`uniform vec3 uSun,uTop,uMid,uHor,uSunC,uMoon;uniform float uStar,uT;
vec3 skyBase(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uMid,smoothstep(0.,.24,h));c=mix(c,uTop,smoothstep(.1,.7,h));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,5.)*.2+pow(s,48.)*.4);float m=max(dot(d,uMoon),0.);c+=vec3(.5,.62,.9)*uStar*(pow(m,40.)*.1+pow(m,500.)*.35);return c;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}`;
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}`,
fragmentShader:SKY+`uniform vec3 uCloudL,uCloudD;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);
float s=dot(d,uSun);c+=uSunC*7.*smoothstep(.99935,.9997,s);
float m=dot(d,uMoon);float disc=smoothstep(.9994,.9996,m);
if(uStar>.01&&d.y>0.){vec2 g=d.xz/(d.y+.35)*70.;vec2 id=floor(g);float r=h2(id);float st=smoothstep(.45,.0,length(fract(g)-.5-(vec2(h2(id+3.),h2(id+9.))-.5)*.5)*(2.+3.*h2(id+5.)))*step(.9,r);c+=st*uStar*(.6+.4*sin(uT*2.+r*90.))*vec3(.9,.95,1.1)*1.5*smoothstep(0.,.25,d.y);float mw=fb(d.xz/(d.y+.5)*3.+4.);c+=vec3(.16,.2,.36)*uStar*pow(mw,3.)*smoothstep(.35,.0,abs(d.x*.6+d.z*.5-.1))*.9*smoothstep(0.,.3,d.y);}
if(d.y>.01){vec2 p=d.xz/(d.y+.12);float n=fb(p*.85+uT*.004);float n2=fb(p*.85+uSun.xz*.16+uT*.004);float k=smoothstep(.5,.78,n)*smoothstep(.01,.16,d.y);float li=clamp((n-n2)*3.2+.5,0.,1.);vec3 cc=mix(uCloudD,uCloudL,li);cc+=uSunC*pow(max(s,0.),12.)*.8*(1.-k*.6);c=mix(c,cc,k*.82);}
c=mix(c,vec3(1.,.97,.88)*1.7,disc*uStar);
gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),skyMat);sky.frustumCulled=false;sky.renderOrder=-5;scene.add(sky);
const envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),skyMat));
const pmrem=new THREE.PMREMGenerator(renderer);let envRT=null,envT=-9;
const sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:220});scene.add(sun,sun.target);
const sunN=new THREE.DirectionalLight(0xffffff,0);sunN.castShadow=YAKIN;sunN.shadow.mapSize.set(1024,1024);sunN.shadow.bias=-.00004;sunN.shadow.normalBias=.007;Object.assign(sunN.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3,near:.5,far:75});scene.add(sunN,sunN.target);
const hemi=new THREE.HemisphereLight(0xffffff,0x7a6a58,1);scene.add(hemi);
const KEY=[0,.45,.76,1],pal=a=>a.map(C),PAL={top:pal([0x2c78c8,0x3560ad,0x23347a,0x070d26]),mid:pal([0x86c4ea,0xe6ae96,0x9a5f92,0x122150]),hor:pal([0xfbe2ba,0xffb878,0xff8358,0x294477]),sunC:pal([0xffdfa8,0xffae62,0xff6f3c,0x000000]),lit:pal([0xffe9c8,0xffc083,0xff9468,0x9ebcff]),cl:pal([0xffffff,0xffd9b0,0xffa07c,0x2b3c6c]),cd:pal([0xb7cbe0,0xb08aa6,0x6a4a80,0x10193c]),hs:pal([0xcfe6ff,0xe8c9d0,0xb28fc6,0x5670b8]),hg:pal([0x9a8a68,0x93705c,0x5e4a60,0x26304c])};
const KV={el:[27,12,2.5,-14],li:[3.5,3.2,1.5,.95],he:[.75,.72,.7,.62],star:[0,0,.12,1],lamp:[.3,1,2,2.6]};
let day=0,dayTo=0;const now={};
function setDay(t){let i=0;while(i<2&&t>KEY[i+1])i++;const f=clamp((t-KEY[i])/(KEY[i+1]-KEY[i])),k=n=>mix(KV[n][i],KV[n][i+1],f),c=(n,o)=>o.lerpColors(PAL[n][i],PAL[n][i+1],f);
  for(const[n,u]of[['top','uTop'],['mid','uMid'],['hor','uHor'],['sunC','uSunC'],['cl','uCloudL'],['cd','uCloudD']])c(n,U[u].value);
  const el=k('el')*Math.PI/180;U.uSun.value.set(-Math.cos(el)*.84,Math.sin(el),Math.cos(el)*.54).normalize();U.uStar.value=k('star');
  const night=t>.88,dim=clamp(Math.abs(t-.88)/.08);now.dir=night?U.uMoon.value:V(U.uSun.value.x,Math.max(U.uSun.value.y,.13),U.uSun.value.z).normalize();
  sun.intensity=k('li')*dim;c('lit',sun.color);if(night)sun.color.set(0x9ebcff);c('hs',hemi.color);c('hg',hemi.groundColor);hemi.intensity=k('he');now.lamp=k('lamp');M.glow.emissiveIntensity=now.lamp;
  scene.fog.color.copy(U.uHor.value).lerp(U.uMid.value,.35);U.uGrassL.value=mix(1,.45,U.uStar.value);
  if(Math.abs(t-envT)>.035){envT=t;const r=pmrem.fromScene(envScene,0,.1,100);scene.environment=r.texture;envRT?.dispose();envRT=r;scene.environmentIntensity=.55}}

/* ---------- Arazi ---------- */
await progress(.25,'Ada yükseliyor');
{const g=new THREE.PlaneGeometry(W,W,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=new Float32Array(p.count*3),q=C(0),sand=C(0xf0d9a8),wet=C(0xb8a27a),gr=C(0x8fa050),dry=C(0xc9b062),pa=C(0xe6cfa0),ro=C(0xb5a48c),sea=C(0x9c9a78);
for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=HG[i];p.setY(i,h);const s=slope(x,z),n=fbm(x*.08+3,z*.08,3);
  q.copy(gr).lerp(dry,sm(.4,.62,n));q.lerp(sand,1-sm(1.3,2.5,h+n));q.lerp(ro,sm(.55,.95,s));q.lerp(pa,1-sm(.9,1.9,pathD(x,z)));
  if(Math.hypot(x-S.ruin[0],z-S.ruin[1])<13)q.lerp(pa,.55);q.lerp(wet,1-sm(.05,.5,h));q.lerp(sea,1-sm(-3,-.3,h));q.multiplyScalar(.9+n*.2);c.set([q.r,q.g,q.b],i*3)}
g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/5,p.getZ(i)/5);
const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,...T.ground,roughness:1}));m.receiveShadow=true;m.castShadow=true;scene.add(m)}

/* ---------- Deniz ---------- */
{const d=new Float32Array(HG.length);d.set(HG);const ht=new THREE.DataTexture(new Uint8Array(HG.length*4).map((_,i)=>i%4?255:clamp((HG[i>>2]+13)/16)*255),N+1,N+1);ht.magFilter=ht.minFilter=THREE.LinearFilter;ht.needsUpdate=true;
U.uH={value:ht};const mat=new THREE.ShaderMaterial({uniforms:{...U,uFog:{value:scene.fog.color}},vertexShader:`varying vec3 vP;uniform float uT;void main(){vec4 w=modelMatrix*vec4(position,1.);float r=1.-smoothstep(120.,300.,length(w.xz));w.y+=(sin(w.x*.22+uT*.9)+sin(w.z*.31+uT*1.1))*.07*r;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:SAG+SKY+`uniform sampler2D uH;uniform vec4 uSpot;uniform vec3 uFog;varying vec3 vP;
vec2 gr(vec2 p){float e=.12;float a=fb(p),b=fb(p+vec2(e,0)),c=fb(p+vec2(0,e));return vec2(a-b,a-c)/e;}
void main(){vec3 v=vP-cameraPosition;float dist=length(v);v/=dist;
vec2 p=vP.xz;float fade=1./(1.+dist*.03);
vec2 g=gr(p*.2+uT*vec2(.10,.07))*.36+gr(p*.8-uT*vec2(.13,.2))*.27+gr(p*2.1+uT*vec2(.2,-.16))*.09;vec3 n=normalize(vec3(g.x*fade,1.,g.y*fade));
float h=-13.;vec2 u=p/${W.toFixed(1)}+.5;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)h=texture2D(uH,(u*${N}.+.5)/${N+1}.).r*16.-13.;
float dep=max(-h,0.);vec3 lite=mix(uTop,uMid,.4)+uHor*.35;float lum=dot(lite,vec3(.33));
vec3 deep=vec3(.012,.115,.2)*(.25+lum*1.7),shal=vec3(.10,.62,.60)*(.12+lum*1.05);
vec3 body=mix(shal,deep,1.-exp(-dep*.42));
float fr=.025+.975*pow(clamp(1.-dot(-v,n),0.,1.),5.);vec3 r=reflect(v,n);r.y=abs(r.y);
r.y=max(r.y,.06+.2*(1.-fade));vec3 c=mix(body,skyBase(normalize(r)),fr*mix(.8,.55,smoothstep(20.,120.,dist)));
vec3 hv=normalize(uSun-v);c+=uSunC*pow(max(dot(n,hv),0.),420.)*5.*smoothstep(-.12,.05,uSun.y);
vec3 hm=normalize(uMoon-v);c+=vec3(.6,.72,1.)*pow(max(dot(n,hm),0.),260.)*1.3*uStar;
float w=sin(dep*5.5-uT*1.3+fb(p*.6)*5.);float fo=smoothstep(1.3,.0,dep)*smoothstep(.35,.95,w*.5+.5+vn(p*3.)*.25-.1)+smoothstep(.28,.0,dep)*.8;fo*=smoothstep(.32,.62,fb(p*2.2+uT*.1)+.12);
c=mix(c,vec3(.95,.97,1.)*(.18+lum*1.25),clamp(fo,0.,1.)*.85);
float sd=length(p-uSpot.xy)/uSpot.z;float sp=(smoothstep(1.,.55,sd)*.75+smoothstep(2.2,0.,sd)*.22)*uSpot.w;c+=sp*vec3(1.,.82,.45)*(.32+.9*fb(p*1.1+uT*.3)*max(n.x*5.+.5,.2));
float f=1.-exp(-pow(dist*.0032,2.));c=mix(c,skyBase(normalize(vec3(v.x,.015,v.z))),clamp(f,0.,1.));
gl_FragColor=sag(vec4(c,mix(.72,1.,clamp(dep*1.6+fr+fo,0.,1.))*smoothstep(-.02,.05,dep+.02+fo)));}`,transparent:true});
const g=new THREE.PlaneGeometry(1800,1800,200,200);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,mat);m.renderOrder=1;m.frustumCulled=false;scene.add(m)}

/* ---------- Bitkiler ---------- */
await progress(.4,'Zeytinler büyüyor');
const windy=(m,amp,ref,ot)=>{m.customProgramCacheKey=()=>'ruzgar'+amp+ref+!!ot;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.uT,uYol:U.uYol,uYr:U.uYr});s.vertexShader='uniform float uT,uYr;uniform vec4 uYol;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec2 wp=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);
#else
vec2 wp=vec2(0.);
#endif
float wv=sin(uT*1.6+wp.x*.23+wp.y*.17+position.y*.5)+.5*sin(uT*3.7+wp.x*.9+position.x*2.);float wk=pow(max(position.y,0.)*${ref.toFixed(2)},1.5)*${amp.toFixed(3)};transformed.x+=wv*wk;transformed.z+=wv*wk*.45;${ot?'if(uYr>0.){vec2 a=uYol.zw-uYol.xy,b=wp-uYol.xy;float t=clamp(dot(a,b)/max(dot(a,a),1e-4),-.25,1.);transformed*=mix(.05,1.,smoothstep(uYr*.62,uYr*1.12,length(b-a*t)));}':''}`)};return m};
function cardTex(draw,s=256){const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');draw(x,s);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const leafTex=(cs,n,l,w)=>cardTex((x,s)=>{for(let i=0;i<n;i++){const a=R(0,TAU),r=Math.sqrt(R())*s*.36;x.save();x.translate(s/2+Math.cos(a)*r,s/2+Math.sin(a)*r);x.rotate(R(0,TAU));x.fillStyle=cs[R(0,cs.length)|0];x.beginPath();x.ellipse(0,0,R(.7,1.2)*l,w,0,0,TAU);x.fill();x.strokeStyle='#ffffff22';x.beginPath();x.moveTo(-l*.8,0);x.lineTo(l*.8,0);x.stroke();x.restore()}});
function cloud(blobs,n,size){const gs=[];for(const[bx,by,bz,br,sy=1]of blobs)for(let i=0;i<n*br*br;i++){const g=new THREE.PlaneGeometry(size,size),d=V(R(-1,1),R(-1,1),R(-1,1)).normalize(),r=br*mix(.62,1,R());g.rotateZ(R(0,TAU));g.rotateX(R(-1.4,1.4));g.rotateY(R(0,TAU));g.translate(bx+d.x*r,by+d.y*r*sy,bz+d.z*r);const nn=g.attributes.normal,o=V(d.x,d.y+.35,d.z).normalize();for(let k=0;k<4;k++)nn.setXYZ(k,o.x,o.y,o.z);gs.push(g)}return mergeGeometries(gs)}
function limb(a,b,r0,r1,bend=.2){const m=a.clone().lerp(b,.5).add(V(R(-bend,bend),0,R(-bend,bend))),c=new THREE.CatmullRomCurve3([a,m,b]),g=new THREE.TubeGeometry(c,7,1,8),p=g.attributes.position;for(let i=0;i<=7;i++){const o=c.getPointAt(i/7),r=mix(r0,r1,i/7)*(1+R(-.08,.08));for(let j=0;j<=8;j++){const k=i*9+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*r,o.y+(p.getY(k)-o.y)*r,o.z+(p.getZ(k)-o.z)*r)}}return g}
const leafMat=(t,c=0xffffff)=>windy(new THREE.MeshStandardMaterial({map:t,color:c,alphaTest:.45,side:2,roughness:.85,envMapIntensity:.7}),.05,.3);
function plant(geo,mat,list,shadow=true){const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{q4.setFromEuler(e4.set(0,p.r||0,0));m.setMatrixAt(i,m4.compose(V(p.x,p.y,p.z),q4,V(p.s,p.s*(p.k||1),p.s)));if(p.c)m.setColorAt(i,p.c)});m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m}
const tufts=[];function patch(geo,mat,list,far){const cell={};for(const p of list)(cell[Math.floor((p.x+90)/22)+'_'+Math.floor((p.z+90)/22)]??=[]).push(p);for(const k in cell){const m=plant(geo,mat,cell[k],false);m.computeBoundingSphere();m.frustumCulled=true;tufts.push({m,c:m.boundingSphere.center,r:m.boundingSphere.radius+far})}}
const bark=new THREE.MeshStandardMaterial({color:0x8a745e,...T.wood,roughness:1}),far=(x,z,m)=>Object.values(S).every((s,i)=>i==1||Math.hypot(x-s[0],z-s[1])>m);
const olive=[],cyp=[],pine=[],trunks=[],spots=[];
const clearOf=(x,z,d)=>spots.every(s=>Math.hypot(s[0]-x,s[1]-z)>d);
function scatter(n,d,test,fn){for(let i=0,t=0;i<n&&t<n*60;t++){const x=R(-76,76),z=R(-64,64),h=H(x,z);if(h<2.4||slope(x,z)>.62||pathD(x,z)<2.6||!test(x,z,h)||!clearOf(x,z,d))continue;spots.push([x,z]);fn({x,y:h-.08,z,r:R(0,TAU),s:R(.8,1.25)});i++}}
scatter(46,5.2,(x,z)=>far(x,z,12.5),p=>olive.push(p));scatter(24,3.6,(x,z)=>far(x,z,11),p=>{p.s*=1.1;p.k=R(.9,1.3);cyp.push(p)});scatter(9,8,(x,z,h)=>far(x,z,15),p=>pine.push(p));
for(const o of [...olive,...cyp,...pine])cols.push({x:o.x,z:o.z,R:.42});
{const tr=[limb(V(0,-.2,0),V(.15,1.5,.05),.3,.2),limb(V(.12,1.3,0),V(.95,2.5,.4),.17,.07),limb(V(.12,1.3,0),V(-.85,2.6,-.2),.16,.07),limb(V(.12,1.4,0),V(.1,2.8,-.7),.14,.06)];
plant(mergeGeometries(tr),bark,olive);plant(cloud([[.9,2.8,.4,1.05,.75],[-.9,2.9,-.2,1.1,.75],[.1,3.2,-.7,1.05,.8],[0,3.3,.5,.95,.8]],58,.85),leafMat(leafTex(['#8fa074','#a9b78b','#74885c','#c2cba6','#66794f'],150,17,4.6)),olive);
const cc=leafTex(['#3f6338','#4f7843','#2f4e2e','#618a4c'],210,13,3.4);plant(cyl(.09,.14,1.2,8),bark,cyp.map(p=>({...p,y:p.y+.4})));plant(cloud(Array.from({length:12},(_,i)=>{const t=i/11;return[0,.75+t*4.7,0,.2+.42*Math.pow(Math.sin(Math.PI*Math.min(1,.16+t*.84)),.75),1]}),92,.52),leafMat(cc),cyp);
const pt=[limb(V(0,-.2,0),V(.5,4.4,.2),.28,.15,.4),limb(V(.4,3.6,.2),V(1.5,5,.7),.12,.05),limb(V(.4,3.6,.2),V(-1,5,-.4),.12,.05)];plant(mergeGeometries(pt),bark,pine);plant(cloud([[.5,5.3,.2,1.5,.42],[1.8,5.1,.8,1.1,.42],[-1.1,5.1,-.5,1.2,.42],[.4,5.2,-1.2,1.1,.42]],60,.9),leafMat(cc,0xd8e8a8),pine)}
await progress(.55,'Lavantalar açıyor');
{const blade=(n,h,w)=>{const p=[],nn=[],c=[];for(let i=0;i<n;i++){const a=R(0,TAU),r=R(0,.22),x=Math.cos(a)*r,z=Math.sin(a)*r,b=R(0,TAU),bx=Math.cos(b)*w,bz=Math.sin(b)*w,l=R(-.16,.16),k=R(-.16,.16),t=h*R(.6,1.1);p.push(x-bx,0,z-bz,x+bx,0,z+bz,x+l,t,z+k);for(let j=0;j<3;j++)nn.push(l,1,k);c.push(.5,.5,.45,.5,.5,.45,1.15,1.15,1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
const count=[20000,52000,84000][opt.q],L=[],lav=[],pop=[],a=C(0x9fb055),b=C(0xd6bd6a),sc=C(0);
for(let t=0;t<count*2&&L.length<count;t++){const x=R(-80,80),z=R(-68,68),h=H(x,z);if(h<1.7||slope(x,z)>.8||pathD(x,z)<1.35)continue;
 if(Math.hypot(x-S.house[0],z-S.house[1])<4.7||Math.hypot(x-S.mill[0],z-S.mill[1])<3.4||Math.hypot(x-S.light[0],z-S.light[1])<4.6||Math.hypot(x-S.ruin[0],z-S.ruin[1])<12.5&&R()<.93)continue;
 const n=fbm(x*.08+3,z*.08,3),p={x,y:h-.03,z,r:R(0,TAU),s:R(.7,1.35)};const f=noise(x*.12+40,z*.12);
 if(f>.72&&R()<.3)lav.push({...p,s:R(.8,1.3)});else if(f<.24&&R()<.13)pop.push({...p,s:R(.8,1.2)});else L.push({...p,c:sc.copy(a).lerp(b,sm(.38,.62,n)).multiplyScalar(R(.85,1.15)).clone()})}
const gm=windy(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:1,envMapIntensity:.5}),.13,1.6,true);
patch(blade(9,.42,.017),gm,L,[34,58,90][opt.q]);
const spike=[],pz=[];for(let i=0;i<11;i++){const an=R(0,TAU),r=R(.05,.26),h=R(.42,.62),x=Math.cos(an)*r,z=Math.sin(an)*r;const st=cyl(.006,.008,h,3,true);st.translate(x,h/2,z);spike.push(prep(st,0x7f9a5a));const f=cyl(.004,.031,.2,5,true);f.translate(x,h+.06,z);spike.push(prep(f,i%2?0x8d6bd0:0xa585e0))}
for(let i=0;i<4;i++){const x=R(-.2,.2),z=R(-.2,.2),h=R(.3,.5);const st=cyl(.006,.007,h,3,true);st.translate(x,h/2,z);pz.push(prep(st,0x6f9048));const f=new THREE.SphereGeometry(.065,7,3,0,TAU,1.4,1.7);f.translate(x,h+.03,z);pz.push(prep(f,0xf0452e))}
patch(mergeGeometries(spike),gm,lav,95);patch(mergeGeometries(pz),gm,pop,80)}
/* Kayalar */
const rockGeo=(s=0)=>{const g=new THREE.IcosahedronGeometry(1,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.62+fbm(x*1.3+s+5,y*1.3+z*1.7+5,4)*.8;p.setXYZ(i,x*n*1.15,y*n*.85,z*n)}g.computeVertexNormals();return prep(g,0xffffff)};
const SEAROCK=[[-32,99,4.6],[-6,110,4],[19,103,4.6],[-52,113,4],[40,117,4.6],[4,133,4.2],[-25,130,3.8]];
{const g=rockGeo(),l=[];for(let i=0,t=0;i<150&&t<6000;t++){const x=R(-86,86),z=R(-74,74),h=H(x,z);if(h<-1.2||h>2.2&&slope(x,z)<.45||pathD(x,z)<3||Math.abs(x)<7&&z>50||Math.hypot(x-S.cove[0],z-S.cove[1])<9)continue;const s=R(.3,1.5);l.push({x,y:h,z,r:R(0,TAU),s,k:R(.7,1.2),c:C(0xcbb89c).multiplyScalar(R(.7,1.05))});if(s>.6)cols.push({x,z,R:s*.95});i++}
for(const[x,z,r]of SEAROCK)for(let i=0;i<4;i++)l.push({x:x+(i?R(-r,r)*.55:0),y:-.6,z:z+(i?R(-r,r)*.55:0),r:R(0,TAU),s:i?r*.42:r*.72,k:i?1:1.15,c:C(0xb7a48c)});
plant(g,M.rock,l);for(const p of l){const r=p.s*.95;if(r<1.1)KUTU.push(new THREE.Box3(V(p.x-r,p.y-r,p.z-r),V(p.x+r,p.y+r*(p.k||1),p.z+r)))}}
