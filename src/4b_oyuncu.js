/* ---------- Oyuncu: torun (kız ya da erkek) ---------- */
await progress(.93,'Torunlar iskeleye iniyor');
const KISI={};for(const k of['kiz','erkek']){const K=KISI[k]=kisiPoz.hazir(await kisiYap(k)),m=new Set();K.root.visible=false;K.root.traverse(o=>{if(o.isMesh)m.add(o.material)});K.mats=[...m].map(x=>({x,d:x.depthWrite}));scene.add(K.root)}await ETEK.doku.hazir;
const OY={K:KISI.kiz,yaw:Math.PI-.42,v:0,w:0,px:P.x,pz:P.z,uz:null,oku:0,fener:0,otur:0,dt:0,lt:0,kedi:false,cr:0,el:0,ry:0,ex:0,ez:0,uza:0,ren:true};
function kisiSec(k){G.kim=k;OY.K=KISI[k];for(const q in KISI)KISI[q].root.visible=q==k;$('kim').textContent='Oyuncu: '+KISI[k].Q.ad;$('kim').hidden=false}
function oyuncuKur(){Object.assign(OY,{yaw:P.yaw+Math.PI,v:0,w:0,px:P.x,pz:P.z,uz:null,oku:0,otur:0,cr:0});KAM.b=0;KAM.t=1;KAM.y=P.y}
/* kule basamağının üstü */
const kule=(x,z)=>{const ph=P.tower+wrap(Math.atan2(x-LX,z-LZ)-(A0+P.tower));return LY+(ph<=0?.05:ph>=TAU*TURN?TOP:(Math.floor(ph/(TAU*TURN)*66)+1)*TOP/66)};
/* basamak i: -1 zemin, 65 üst kat. ayağın bileği hangi aralıkta durabilir, en yakın uygun yer neresi? */
const DA=TAU*TURN/66,BAS={ry:0,c:1,n:0,en:.55,
 at(lx,lz){const ax=P.x+lx*this.c+lz*this.n-LX,az=P.z-lx*this.n+lz*this.c-LZ,r=Math.hypot(ax,az);return{r,ph:P.tower+wrap(Math.atan2(ax,az)-(A0+P.tower)),ct:(this.n*az-this.c*ax)/r}},
 h:i=>LY+(i<0?.05:Math.min(66,i+1)*TOP/66),
 ara(K,q,i){return[i<0?-99:(i-.06)*DA+(q.ct>0?.005:.05)/q.r,i>=65?99:(i+.94)*DA-(q.ct>0?K.tb*q.ct+.03:.02-K.hb*q.ct)/q.r]/* tahtalar .06 taşar */},
 ic(K,lx,lz,i){const q=this.at(lx,lz),[a,b]=this.ara(K,q,i);return q.ph>a-.05/q.r&&q.ph<b+.04/q.r},
 yer(K,lx,lz,es){const q=this.at(lx,lz),j=clamp(Math.floor(q.ph/DA),-1,65);let en={i:j,dz:0},ec=9;if(Math.abs(q.ct)>.35)for(const i of[j,j+1,j-1]){if(i<-1||i>65)continue;const[a,b]=this.ara(K,q,i),s=(clamp(q.ph,a,b)-q.ph)*q.r/q.ct,c=Math.abs(s)-(i===es?.05:0);if(c<ec-1e-6){ec=c;en={i,dz:s}}}return en},
 bur(lx,lz){const p=this.at(lx,lz).ph;return LY+clamp((p/DA+1.06)*TOP/66,.05,TOP)-this.ry}};
const adimSes=(i,v)=>{const w=P.tower!=null||floors.some(o=>{const[a,b]=inBox(o,P.x,P.z);return Math.abs(a)<o.hx&&Math.abs(b)<o.hz});A.step(w?'wood':pathD(P.x,P.z)<1.5?'stone':'grass',clamp(.35+v*.13,.3,1.1))};
/* bir şeye dokunmak için uzanır */
const uzan=(p,T=.75,yak=false)=>{OY.uz={p:p.clone(),t:0,T,yak}};
const crankAct=acts[3],LF=V(),LQ=new THREE.Quaternion(),cer2=kisiPoz.cer,q5=new THREE.Quaternion();
const yerel=(p,o=V())=>{const s=Math.sin(OY.yaw),c=Math.cos(OY.yaw),x=p.x-P.x,z=p.z-P.z;return o.set(x*c-z*s,p.y-OY.ry,x*s+z*c)};
function uzanma(o,p,k){const S=OY.K.L/.78,q=yerel(p),al=clamp((.95-q.y)/.75),om=V(-.15*S,(1.24-.34*al)*S,.05+.30*al),d=q.clone().sub(om),l=d.length();d.normalize();o.cok=.32*al*S*k;o.kEgil=(40*al+(al?0:clamp((l-.62)*30,0,12)))*k;o.sag={p:q.clone().addScaledVector(d,-.13*OY.K.D.elB),q:cer2(d,V(d.x*-.2,1,-d.y),new THREE.Quaternion()),k,c:.18}}
function oyuncuTick(dt){const s=OY,Kk=s.K,S=Kk.L/.78,md=paused?back:mode,kul=P.tower!=null;
 const dx=P.x-s.px,dz=P.z-s.pz,d=Math.hypot(dx,dz);let v=d/Math.max(dt,1e-3);if(d>.7)v=0;s.px=P.x;s.pz=P.z;s.v=damp(s.v,v,v>s.v?9:13,dt);if(s.v<.04)s.v=0;
 const o={v:s.v,gul:.22,adim:md=='menu'||md=='sec'?null:adimSes};let ty=s.v>.35&&d>1e-4&&d<.7?Math.atan2(dx,dz):null;
 /* yamaç: zemin düzleminin eğimi bilinir, gövde yokuşu gecikmeden izler; basamak ve kenar düzleme karışmaz */
 if(kul){s.ex=s.ez=0;s.ry=damp(s.ry,P.y+(P.tower>0&&P.tower<TAU*TURN?.09:0),Math.abs(s.ry-P.y)>1?1e3:18,dt)}
 else{const h=ground(P.x,P.z),e=(a,b)=>{const p=ground(P.x+a*.4,P.z+b*.4)-h,q=h-ground(P.x-a*.4,P.z-b*.4);return clamp((Math.abs(p-q)>.2?Math.abs(p)<Math.abs(q)?p*2:q*2:p+q)/.8,-.8,.8)},k=d<.7?1:0;s.ex=damp(s.ex,e(1,0),12,dt);s.ez=damp(s.ez,e(0,1),12,dt);const y=(s.ex*dx+s.ez*dz)*k;s.ry=damp(s.ry+y,h,Math.abs(s.ry-h)>1?1e3:16,dt);if(!KAM.b)KAM.y+=y}
 /* bakış: kameranın baktığı yer, seçili nesne ya da kedi */
 const cd=wrap(P.yaw+Math.PI-s.yaw)*57.3;let by=cd*(1-sm(95,150,Math.abs(cd))),bp=P.pitch*57.3*.75+3;s.lt-=dt;if(s.lt<0){s.lt=R(2.5,6);s.kedi=Math.hypot(K.x-P.x,K.z-P.z)<4.5&&R()<.45}
 const bak=p=>{const q=yerel(p),h=Math.hypot(q.x,q.z);by=Math.atan2(q.x,q.z)*57.3;bp=Math.atan2(q.y-Kk.D.boy*.92,Math.max(.15,h))*57.3;if(Math.abs(by)>100){by=0;bp=0}};
 if(md=='play'&&!s.v){if(cur)bak(cur.pos);else if(s.kedi)bak(V(K.x,cat.position.y+.3,K.z))}
 if(md=='pet'){const q=PT;ty=q.ang+Math.PI;if(q.var&&!q.out||q.dz>.3)s.v=0;o.v=s.v;o.diz=q.dz;o.gul=.95;/* el yetişmezse yetişene kadar biraz daha eğilir */const uz=q.a>.6?Kk.B.elR.getWorldPosition(V()).distanceTo(EL.root.position):0;s.uza=clamp(s.uza+clamp(uz-.008,-.004,.06)*dt*26)*(q.out?Math.exp(-3*dt):1);o.kEgil=9*s.uza*q.a;o.dEgil=(mix(28,34,q.s)+19*s.uza)*q.a+18*(1-q.a);o.kd=mix(10,-10,q.s)*q.a;o.kr=mix(-5,10,q.s)*q.a;bak(CT.B.head.getWorldPosition(V()));bp+=6;by*=.9;
  if(q.a>0)o.sag={p:yerel(EL.root.position),q:q5.setFromAxisAngle(V(0,1,0),-s.yaw).multiply(EL.root.quaternion).clone(),k:q.a,parmak:EL.fing,d:V(-.50*S,.40*S,-.02*S)}}
 else if(s.uza=0,s.uz){const u=s.uz;u.t+=dt/u.T;if(u.yak){const ux=u.p.x-P.x,uz=u.p.z-P.z,l=Math.hypot(ux,uz),m=Math.min(Math.max(0,l-.58),2.6*dt*(1-sm(.35,.6,u.t)));P.x+=ux/l*m;P.z+=uz/l*m;P.y=ground(P.x,P.z)}ty=Math.atan2(u.p.x-P.x,u.p.z-P.z);uzanma(o,u.p,Math.pow(Math.sin(Math.PI*clamp(u.t)),.7));if(u.t>=1)s.uz=null}
 /* çıkrık: iki el çemberi iter, bırakıp yeniden tutar */
 s.cr=damp(s.cr,holding===crankAct?1:0,7,dt);s.el=damp(s.el,holding&&holding!==crankAct?1:0,7,dt);
 if(s.cr>.01){const cp=crank.position,a=Math.atan2(P.x-cp.x,P.z-cp.z),r=.93*S;if(holding===crankAct){P.x=damp(P.x,cp.x+Math.sin(a)*r,8,dt);P.z=damp(P.z,cp.z+Math.cos(a)*r,8,dt);s.v*=Math.exp(-6*dt)}ty=a+Math.PI;const dc=Math.hypot(P.x-cp.x,P.z-cp.z),yy=cp.y-s.ry;
  const el=(i)=>{const u=((-crank.rotation.y/.89+i*.5)%1+1)%1,g=u<.72,e=(i?-.40:.40)+(g?.30-.60*u/.72:-.30+.60*(u-.72)/.28),h=g?0:Math.sin((u-.72)/.28*Math.PI)*.06;return{p:V(-.62*Math.sin(e),yy+.075+h,dc-.62*Math.cos(e)-.075),q:cer2(V(-.25*Math.sin(e),-.42,.9),V(0,.9,.42),new THREE.Quaternion()),k:s.cr,c:g?.62:.3}};o.sag=el(0);o.sol=el(1);o.kEgil=11*s.cr;o.kd=Math.sin(-crank.rotation.y*3.5)*5*s.cr;bp=-22;by=0}
 else if(s.el>.01&&holding){uzanma(o,holding.el||holding.pos,s.el);ty=Math.atan2(holding.pos.x-P.x,holding.pos.z-P.z)}
 s.oku=damp(s.oku,md=='inspect'?1:0,6,dt);if(s.oku>.02){o.oku=s.oku;o.fener=0;if(md=='inspect'){by=0;bp=-24}}
 const on=(md=='play'||md=='inspect'||md=='focus')&&day>.62&&!(P.tower>TAU*2.4);s.fener=damp(s.fener,on&&md!='inspect'?1:0,5,dt);if(s.fener>.02)o.fener=s.fener;
 if(md=='end'){ty=0;o.v=0;o.otur=1;o.orgu=1;o.gul=.75;by=Math.sin(time*.21)*26;bp=6+Math.sin(time*.16)*7;if(Math.sin(time*.13)>.55)bak(V(K.x,cat.position.y+.35,K.z));s.yaw=0;s.w=0}
 /* gövde dönüşü */
 const da=ty==null?0:wrap(ty-s.yaw);s.w=damp(s.w,clamp(da*10,-9,9),18,dt);if(ty==null)s.w=damp(s.w,0,16,dt);s.yaw=wrap(s.yaw+s.w*dt);o.w=s.v?0:s.w;
 const c=Math.cos(s.yaw),n=Math.sin(s.yaw),G0=kul?kule:ground;o.gy=(x,z)=>{const X=x*c+z*n,Z=z*c-x*n,l=s.ex*X+s.ez*Z,e=G0(P.x+X,P.z+Z)-s.ry-l;return kul?clamp(e,-.42,.42):l+(e<-.3?-.3*(1-sm(-.3,-.55,e)):Math.min(e,.34))};o.eg=s.ex*n+s.ez*c;if(kul){BAS.ry=s.ry;BAS.c=c;BAS.n=n;BAS.en=clamp(DA*Math.hypot(P.x-LX,P.z-LZ),.42,.62);/* her adımda bir basamak */o.basamak=BAS}if(md=='end')o.gy=null;
 o.by=by;o.bp=bp;kisiPoz(Kk,dt,o);const r=Kk.root;r.position.set(P.x,s.ry,P.z);r.rotation.y=s.yaw;r.updateMatrixWorld(true);
 /* okurken mektup elindedir */
 for(const k in kagit){const g=kagit[k],on=s.ren&&s.oku>.4&&!!held&&held.ses===k;g.visible=on;if(on){const a=Kk.B.elL.getWorldPosition(V()),b=Kk.B.elR.getWorldPosition(V()),m=a.clone().add(b).multiplyScalar(.5),y=V(P.x+n*.04,s.ry+Kk.D.boy*.95,P.z+c*.04);g.position.copy(m).addScaledVector(V(n,0,c),.052*S).add(V(0,.062*S,0));g.lookAt(y);g.scale.setScalar(.70*S)}}
 /* fener: elde sallanır, kediyi severken yerde durur */
 lantH.visible=s.fener>.03||md=='pet'&&day>.62;if(lantH.visible){const AL=kisiPoz.A.L,h=V(0,-.022,.085).multiplyScalar(Kk.D.elB).applyQuaternion(AL.F).applyQuaternion(r.quaternion).add(Kk.B.elL.getWorldPosition(V())),y=V(P.x+Math.cos(s.yaw)*.42-Math.sin(s.yaw)*.1,0,P.z-Math.sin(s.yaw)*.42-Math.cos(s.yaw)*.1);y.y=ground(y.x,y.z)+.115;h.y-=.158;if(md=='pet')lantH.position.lerp(y,1-Math.exp(-7*dt));else lantH.position.copy(h);const w=clamp(s.v/3)*(md=='pet'?0:1),ph=Kk.s.ph*TAU;lantH.rotation.set(Math.sin(ph)*.15*w,s.yaw,Math.cos(ph)*.07*w+Math.sin(time*1.3)*.03*(md=='pet'?0:1));lantH.scale.setScalar(.95*(md=='pet'?1:s.fener))}
 /* ışığın kaynağı biraz yukarıda ve öndedir: yüzü alttan aydınlatmaz, duvarı patlatmaz */
 const li=md=='pet'&&day>.62?4.5:md=='end'?5:on?(kul?3.4:8):0;handL.intensity=damp(handL.intensity,li,3,dt);if(md=='end')handL.position.set(P.x-1.5,P.y+1.75,P.z+1.3);else if(kul){const a=Math.atan2(P.x-LX,P.z-LZ)+.35;handL.position.set(LX+Math.sin(a)*1.75,s.ry+2.15,LZ+Math.cos(a)*1.75)}else handL.position.set(P.x+n*.75-c*-.35,s.ry+(md=='pet'?1.15:1.72),P.z+c*.75-n*.35)}
const kagit={};for(const k of['L1','L2','L3']){const g=kagit[k]=papers[k].clone();g.position.set(0,-50,0);g.rotation.set(0,0,0);g.visible=false;g.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.95});o.castShadow=true;o.receiveShadow=true}});scene.add(g)}
const lantH=new THREE.Group(),lampIn=new THREE.PointLight(0xffb766,0,13,1.5),handL=new THREE.PointLight(0xffc078,0,17,1.4);scene.add(lampIn,handL);
{const k=kit(),o=c=>({to:k,c});put('metal',cyl(.07,.085,.03,16),0,-.1,0,o(0x6a5040));put('glow',cyl(.052,.052,.13,16),0,-.02,0,o(0xffb95e));put('metal',new THREE.ConeGeometry(.085,.06,16),0,.08,0,o(0x6a5040));for(let i=0;i<4;i++)put('metal',cyl(.005,.005,.17,6),Math.cos(i*1.57)*.066,-.02,Math.sin(i*1.57)*.066,o(0x6a5040));put('metal',new THREE.TorusGeometry(.055,.005,8,24,Math.PI),0,.1,0,o(0x6a5040));build(k,lantH,false);lantH.traverse(o=>{if(o.material===M.glow){o.material=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.92,.4)});o.castShadow=false}});glowSprite(V(0,-.02,0),.62,0xffa040,lantH);lantH.visible=false;scene.add(lantH)}

/* ---------- Omuz kamerası ---------- */
const KAM={t:1,y:P.y,b:0,p0:V(),q0:new THREE.Quaternion(),gecis(s=.65){this.p0.copy(cam.position);this.q0.copy(cam.quaternion);this.b=1;this.s=s},s:.65,ince:[],yk:0};
for(const p of cyp)KAM.ince.push([p.x,p.z,.58*p.s,p.y,p.y+5.6*p.s*(p.k||1)]);for(const o of cols)if(o.R===.52)KAM.ince.push([o.x,o.z,.6,8.5,14.8]);else if(o.R>.56&&o.R<1.6)KAM.ince.push([o.x,o.z,o.R,-3,H(o.x,o.z)+o.R]);
const evIc=(x,z)=>{const[a,b]=inBox(HF,x,z);return Math.abs(a)<3.35&&Math.abs(b)<2.65};
/* kamera buraya giremez */
function engel(x,y,z){if(P.tower!=null){const r=Math.hypot(x-LX,z-LZ),th=Math.atan2(x-LX,z-LZ),kp=Math.abs(wrap(th-DOOR))<.17&&y<LY+2.35;/* fener odasında kamera camın dışına, balkona çıkabilir */if(P.y>LY+TOP-.5&&r>2.84&&r<4.55&&y>LY+TOP+1&&y<LY+TOP+2.85)return false;if(r>2.84&&r<3.95&&!kp)return true;if(r>=3.95)return P.y>LY+3||y<Math.max(H(x,z),0)+.3;if(r<(y>LY+TOP?.95:1.04)&&y<LY+TOP+2.8)return true;const ph=P.tower+wrap(th-(A0+P.tower)),f=LY+.05+clamp(ph/(TAU*TURN))*TOP;return y<f+.26||y>f+4.1&&ph<TAU*TURN-.2}
 if(y<Math.max(H(x,z),.12)+.28)return true;for(const f of floors)if(y<f.y+.2&&y>f.y-1.6){const[a,b]=inBox(f,x,z);if(Math.abs(a)<f.hx+.1&&Math.abs(b)<f.hz+.1)return true}
 {const[a,b]=inBox(HF,x,z),h=y-HF.y,A=Math.abs(a),B2=Math.abs(b);if(A<3.75&&B2<3.1&&h<4.15&&h>-.6){if(h>2.78)return true;if(A>3)return true;if(B2>2.44&&!(b>0&&Math.abs(a-1.2)<.40&&h<2.05))return true}if(h>3&&h<5.6&&Math.abs(a+1.9)<1.8&&Math.abs(b+1.25)<1.65)return true}
 if(Math.hypot(x-S.mill[0],z-S.mill[1])<3.25&&y>10&&y<23)return true;if(Math.hypot(x-LX,z-LZ)<3.95&&y>8&&y<LY+TOP+7)return true;
 {const[a,b]=inBox({x:GP.F.x,z:GP.F.z,r:GP.F.r},x,z);if(Math.abs(a)<1.75&&Math.abs(b)<.45&&y<15.7&&y>12)return true}return false}
const inceMi=(x,y,z)=>{if(P.tower!=null){const r=Math.hypot(x-LX,z-LZ);return r>2.86&&r<3.32&&y>LY+3}for(const c of KAM.ince)if(y>c[3]&&y<c[4]&&(x-c[0])**2+(z-c[1])**2<(c[2]+.14)**2)return true;return false};
/* a→b arasında açık kalan oran */
const acik=(a,b)=>{const l=a.distanceTo(b),n=Math.max(4,Math.ceil(l/.11));let e=1;for(let i=1;i<=n;i++){const t=i/n;if(engel(mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t))){e=Math.max(0,(i-1)/n-.05);break}}for(let k=0;k<14&&e>.05&&inceMi(mix(a.x,b.x,e),mix(a.y,b.y,e),mix(a.z,b.z,e));k++)e-=.07;return Math.max(0,e)};
const bas0=V(),hed0=V(),euK=new THREE.Euler(0,0,0,'YXZ');
function omuzKam(dt){const por=innerWidth<innerHeight,Kk=OY.K,h=Kk.D.boy,kul=P.tower!=null,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),sp=Math.sin(P.pitch),cp=Math.cos(P.pitch);KAM.y=damp(KAM.y,P.y,Math.abs(KAM.y-P.y)>1.4?1e3:11,dt);euK.set(P.pitch,P.yaw,0);cam.quaternion.setFromEuler(euK);
 if(opt.goz){cam.position.set(P.x-sy*.10+cy*Math.sin(P.bob)*.016*(P.sw||0),KAM.y+h*.925+Math.sin(P.bob*2)*.022*(P.sw||0),P.z-cy*.10-sy*Math.sin(P.bob)*.016*(P.sw||0));KAM.yk=0;return}
 /* karakterin arkasında, sağ omzunun üstünde; dar yerde yaklaşır */
 const D=(por?3.25:kul?2.5:2.85)+.35*sm(2.6,4.6,OY.v),sg=por?.20:.42;bas0.set(P.x,KAM.y+h*.93,P.z);const ca=clamp(cp*1.05,.25,1);hed0.set(P.x+sy*cp*D+cy*sg*ca,KAM.y+h*.93+.06-sp*D,P.z+cy*cp*D-sy*sg*ca);
 const t=acik(bas0,hed0);KAM.t=t<KAM.t?Math.min(damp(KAM.t,t,26,dt),t+.08):damp(KAM.t,t,2.6,dt);cam.position.lerpVectors(bas0,hed0,KAM.t);KAM.yk=cam.position.distanceTo(bas0)}
/* kameraya çok yaklaşınca kişi çizilmez ama gölgesi kalır */
function kisiGor(){const md=paused?back:mode,Kk=OY.K,giz=md=='beam'||md=='focus'&&focus&&focus.t>.3;if(md!='sec'&&md!='menu')Kk.root.visible=!giz;const g=!((md=='play'||md=='inspect')&&KAM.b<=0&&(opt.goz||KAM.yk<.62));if(g!==OY.ren||Kk!==OY.son){OY.ren=g;OY.son=Kk;for(const m of Kk.mats){m.x.colorWrite=g;m.x.depthWrite=g&&m.d}}}

/* ---------- Yakın gölge: kişi ve kedi için dar pencere ---------- */
const YG={kok:{visible:true,layers:{test:()=>false},children:[]},uzak:true};
if(YAKIN){const sm0=renderer.shadowMap,eski=sm0.render;sm0.autoUpdate=false;sm0.render=function(L,sc,ca){if(!L.includes(sun)){this.needsUpdate=true;return eski.call(this,L,sc,ca)}
 const l=YG.kok.children.filter(o=>o.visible);for(const o of l)o.visible=false;if(YG.uzak||!sun.shadow.map){this.needsUpdate=true;eski.call(this,[sun],sc,ca)}for(const o of l)o.visible=true;YG.kok.children=l;this.needsUpdate=true;eski.call(this,[sunN],YG.kok,ca)}}
function yakinGolge(){if(!YAKIN)return;const md=mode=='menu'&&!paused?'menu':mode,d=now.dir,r=V(0,1,0).cross(d).normalize(),u=d.clone().cross(r),l=[],b=[9e9,-9e9,9e9,-9e9],o=V(P.x,OY.ry+.9,P.z),ek=(x,y,z,w,h)=>{const p=V(x,y,z).sub(o),a=p.dot(r),c=p.dot(u);b[0]=Math.min(b[0],a-w);b[1]=Math.max(b[1],a+w);b[2]=Math.min(b[2],c-h);b[3]=Math.max(b[3],c+h)};
 for(const k in KISI){const q=KISI[k].root;if(q.visible&&(q===OY.K.root||md=='sec'||md=='menu')){l.push(q);ek(q.position.x,q.position.y+.9,q.position.z,.98,1.12)}}if(lantH.visible)l.push(lantH);
 const kd=Math.hypot(K.x-o.x,K.z-o.z);if(cat.visible&&(kd<4.6||!l.length)){l.push(cat);ek(K.x,cat.position.y+.26,K.z,.52,.52)}YG.kok.children=l;if(!l.length)return;
 const cx=(b[0]+b[1])/2,cy=(b[2]+b[3])/2,hw=(b[1]-b[0])/2,hh=(b[3]-b[2])/2,sc=sunN.shadow.camera,f=o.addScaledVector(r,cx).addScaledVector(u,cy);sc.left=-hw;sc.right=hw;sc.top=hh;sc.bottom=-hh;sc.updateProjectionMatrix();sunN.target.position.copy(f);sunN.position.copy(f).addScaledVector(d,30);sunN.target.updateMatrixWorld();sunN.updateMatrixWorld()}

/* ---------- Oyuncu seçimi: iki torun iskelede bekler ---------- */
const SEC={u:null,g:{kiz:0,erkek:0},t:0,then:null,w:{kiz:{t:-1,n:.7,on:false},erkek:{t:-1,n:1.7,on:false}}};
/* selam: kolun yükselişi, birkaç sallayış, iniş. T süre, f hız, a genlik, kol: üst kolun yönü */
const SELAM={kiz:{T:3,f:2.15,a:13,b:15,kol:[-.42,-.78,.46]},erkek:{T:3.2,f:1.85,a:15,b:13,kol:[-.62,-.62,.48]}};
function selam(k,dt,on){const w=SEC.w[k],q=SELAM[k];if(on&&!w.on&&w.t<0)w.n=0;w.on=on;if(w.t<0){w.n-=dt;if(w.n>0)return null;w.t=0}w.t+=dt;const t=w.t;if(t>q.T){w.t=-1;w.n=on?R(2.4,3.4):R(8,13);return null}
 const es=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)},u=es(t/.72)*(1-es((t-q.T+.85)/.85)),A=sm(.40,.72,t)*(1-sm(q.T-1.15,q.T-.68,t)),f=(t-.46)*q.f*TAU;return{u,A,a:7+A*q.a*Math.sin(f)*(1-.10*Math.sin(t*2.1)),b:-3-A*q.b*Math.sin(f+.95)+(1-u)*4,r:-6+A*8*Math.sin(f-.4),p:A,f,kol:q.kol}}
function secim(then){flash(()=>{mode='sec';SEC.t=0;SEC.u=null;SEC.then=then;SEC.g.kiz=SEC.g.erkek=0;for(const k in SEC.w)Object.assign(SEC.w[k],{t:-1,n:k=='kiz'?.7:1.7,on:false});$('menu').hidden=true;$('end').hidden=true;$('hud').hidden=true;$('sec').hidden=false;K.x=-.03;K.z=74.95;K.y=null;K.yaw=.05;K.v=0;K.route=[];K.goal='pier';CP.sit=1;sky2.forEach(l=>l.m.visible=false)})}
function secilen(k){if(mode!='sec'||busy||SEC.son)return;SEC.son=k;SEC.u=k;A.good();setTimeout(()=>flash(()=>{SEC.son=null;$('sec').hidden=true;kisiSec(k);SEC.then();save()}),900)}
for(const b of document.querySelectorAll('#sec button')){const k=b.dataset.k;b.onclick=()=>{A.start();if(!SEC.son)lock();secilen(k)};b.onpointerenter=b.onfocus=()=>{if(!SEC.son)SEC.u=k};b.onpointerleave=()=>{if(!SEC.son)SEC.u=null}}
const SY={kiz:[-.76,74.45,.04],erkek:[.66,74.40,-.20]},secEl={};for(const b of document.querySelectorAll('#sec button'))secEl[b.dataset.k]=b;
function secTick(dt,men){SEC.t+=dt;const tek=men&&G.kim;for(const k in KISI){secEl[k].classList.toggle('on',SEC.u==k);const Kk=KISI[k],[x,z,y]=SY[k],r=Kk.root;r.visible=!tek||k==G.kim;if(!r.visible)continue;const on=!men&&SEC.u==k,g=SEC.g[k]=damp(SEC.g[k],on?1:0,on?5:4,dt),S=Kk.L/.78,o={v:0,orgu:1,gul:.28+.72*g,gy:(a,b)=>0};
  if(men){o.by=k=='kiz'?-12:14;o.bp=4}else{const c=V().copy(cam.position).sub(V(x,1.27+Kk.D.boy*.93,z));o.by=(Math.atan2(c.x,c.z)-y)*57.3*(on?1:.75);o.bp=Math.atan2(c.y,Math.hypot(c.x,c.z))*57.3;if(!on&&Math.sin(SEC.t*.5+(k=='kiz'?0:2))>.45){o.by=k=='kiz'?46:-46;o.bp=0}
   const h=selam(k,dt,on);if(h){const u=h.u;o.salla=h;o.sagY=7*u;o.kr=-2.2*u+Math.sin(h.f)*.5*h.A;o.kd=4*u;o.br=(k=='kiz'?6:-5)*u;o.bp-=Math.sin(Math.PI*clamp(SEC.w[k].t/.9))*4;o.gul=Math.max(o.gul,.28+.72*u);o.by*=1-u;if(!on)o.by+=(Math.atan2(c.x,c.z)-y)*57.3*u}}
  kisiPoz(Kk,dt,o);r.position.set(x,1.27,z);r.rotation.y=y;r.updateMatrixWorld(true);if(!men){const b=secEl[k],c=V(x,1.3,z).project(cam).x*.5+.5,w=innerWidth;b.firstChild.style.left=clamp(c*w-(k=='kiz'?0:w/2),70,w/2-70)+'px'}if(!men||!tek)for(const m of Kk.mats){m.x.colorWrite=true;m.x.depthWrite=m.d}}OY.son=null}
