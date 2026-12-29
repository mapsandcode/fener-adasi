for(const m in bins){const g=mergeGeometries(bins[m]),me=new THREE.Mesh(g,M[m]);me.castShadow=m!=='glass'&&m!=='glow';me.receiveShadow=true;if(m=='glass')me.renderOrder=3;scene.add(me)}

/* ---------- Pamuk: yol bulma, bakış, davranış ---------- */
const K={x:1,z:68.4,y:null,yaw:0,v:0,w:0,idle:9,S:1.2,route:[],goal:'',meow:6,far:0,hy:0,hp:0,hr:0,lt:0,lk:1,ry:0,rp:0,rr:0};
const catSpot={pier:[-.1,70],house:[-12.2,38.6],mill:[-39.6,3.6],ruin:[-1.5,-34.6],cove:[38.6,-24.5],light:[32.4,32.4]};
/* patikaları sık noktalara böl; kedi en yakın noktadan hedefe yürür */
const PS={};for(const k in PATHS){const o=PS[k]=[],q=PATHS[k];for(let i=1;i<q.length;i++){const[a,b]=q[i-1],[c,d]=q[i],n=Math.ceil(Math.hypot(c-a,d-b)/1.6);for(let j=0;j<n;j++)o.push([mix(a,c,j/n),mix(b,d,j/n)])}o.push(q.at(-1))}
function catRoute(to,x=K.x,z=K.z,jump){let bk,bi,bd=1e9;for(const k in PS)PS[k].forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z)+(k===to?-.4:0);if(d<bd){bd=d;bk=k;bi=i}});
 const r=bk===to?PS[bk].slice(bi+1):[...PS[bk].slice(0,bi).reverse(),...PS[to].slice(1)];r.push(catSpot[to]);K.route=r;if(jump){while(r.length>1&&Math.hypot(r[0][0]-x,r[0][1]-z)<6)r.shift();[K.x,K.z]=r[0];K.y=null}}
function catTick(dt){const g=goalNow(),dur=mode=='sec'||mode=='end',to=dur?K.goal:g?g[3]:'pier',pet=mode=='pet',ex=(dur?cam.position.x:P.x)-K.x,ez=(dur?cam.position.z:P.z)-K.z,pd=Math.hypot(ex,ez);let sp=0,ty=null;K.far+=dt;
 if(pet)ty=PT.t>.15?PT.yaw:null;else{if(to!==K.goal){K.goal=to;catRoute(to)}
  const GX=catSpot[to],ahead=Math.hypot(P.x-GX[0],P.z-GX[1])+3<Math.hypot(K.x-GX[0],K.z-GX[1]);
  if(mode=='play'&&P.tower==null&&K.far>3&&pd>24){const f=V();cam.getWorldDirection(f);if(f.dot(V(K.x,cam.position.y,K.z).sub(cam.position))<0||pd>42){K.far=0;catRoute(to,P.x,P.z,true)}}
  K.go=!!K.route.length&&(pd<7||K.go&&pd<12||ahead)&&mode!='menu'&&mode!='sec'&&mode!='end';
  /* önce kalkar, hızlanarak koşar, varırken yavaşlar */
  if(K.go&&CP.sit<.4)sp=Math.min(ahead?8.2:pd<3.5?5:3.8,.4+(Math.hypot(K.route[0][0]-K.x,K.route[0][1]-K.z)+(K.route.length-1)*1.6)*1.9);
  if(K.route.length&&(K.v>.05||sp)){const[a,b]=K.route[0],dx=a-K.x,dz=b-K.z,d=Math.hypot(dx,dz)||1e-6,m=Math.min(d,K.v*dt);K.x+=dx/d*m;K.z+=dz/d*m;ty=Math.atan2(dx,dz);if(d<(K.route.length>1?.75:.06))K.route.shift()}
  else if(pd<16&&!K.go&&!dur){const da=wrap(Math.atan2(ex,ez)-K.yaw);if(Math.abs(da)>1.2)K.tn=true;if(Math.abs(da)<.3)K.tn=false;if(K.tn&&CP.sit<.4)ty=K.yaw+da}else K.tn=false}
 K.v=damp(K.v,sp,sp>K.v?2.6:6,dt);if(!sp&&(K.v<.1||!K.route.length))K.v=0;
 const dy=ty==null?0:wrap(ty-K.yaw),wm=pet?3.4:K.v>.3?5.5:2.4;K.w=damp(K.w,clamp(dy*(pet?5:7),-wm,wm),12,dt);K.yaw+=K.w*dt;
 K.idle=K.v>.05||K.go||K.tn||pet?0:K.idle+dt;CP.sit=clamp(CP.sit+(K.idle>.45?1.7:-2.4)*dt);
 K.meow-=dt;if(!K.v&&K.meow<0&&mode=='play'&&pd<18){K.meow=R(16,30);A.meow(.5*clamp(1.15-pd/18))}
 /* bakış: çoğunlukla oyuncuya, arada martılara ve çevreye; bazen başını yana eğer */
 if(!pet){K.lt-=dt;if(K.lt<0){K.lk=Math.random()<.64?1:0;K.lt=K.lk?R(3,7):R(1.4,3);K.ry=R(-55,55);K.rp=R(-8,22);K.rr=K.lk&&pd<5&&Math.random()<.45?R(-1,1)>0?13:-13:0}
  let hy=K.ry,hp=K.rp,hr=0;if(K.v>.4||K.go){hy=clamp(dy*40,-30,30);hp=2}else if(K.lk&&pd<10){hy=wrap(Math.atan2(ex,ez)-K.yaw)*57.3;hp=Math.atan2((dur?cam.position.y:P.y+OY.K.D.boy*.9)-(cat.position.y+.42),Math.max(pd,.5))*57.3;hr=K.rr}
  K.hy=damp(K.hy,clamp(hy,-66,66),5,dt);K.hp=damp(K.hp,clamp(hp,-16,36),5,dt);K.hr=damp(K.hr,hr,4,dt);CP.pet=damp(CP.pet,0,3,dt);CP.arch=damp(CP.arch,0,4,dt);CP.shut=damp(CP.shut,0,4,dt);CP.eP[0]=CP.eP[1]=damp(CP.eP[0],0,8,dt)}
 catPoz(dt)}
function catPoz(dt){const S=K.S,s=Math.sin(K.yaw),c=Math.cos(K.yaw),h=ground(K.x,K.z);K.y=K.y==null||Math.abs(K.y-h)>1.5?h:damp(K.y,h,16,dt);cat.position.set(K.x,K.y,K.z);cat.rotation.y=K.yaw;cat.scale.setScalar(S);
 CP.hy=K.hy;CP.hp=K.hp;CP.hr=K.hr;CP.slope=damp(CP.slope,clamp(Math.atan2(ground(K.x+s*.17,K.z+c*.17)-ground(K.x-s*.17,K.z-c*.17),.34)*57.3,-30,30),9,dt);
 posePamuk(dt,{v:Math.max(K.v,Math.min(.5,Math.abs(K.w)*.16)),S,yr:K.w*dt*57.3,pupil:mix(.5,.95,day),gy:(x,z)=>clamp((ground(K.x+(x*c+z*s)*S,K.z+(z*c-x*s)*S)-K.y)/S,-.12,.12)})}
/* uzaklaştıkça tüy katmanı ve sıklığı azalır */
const SIK=[760,540,390,280,200,145,105,78];let sikI=3;
function catLod(){const u=CT.u,p=V(K.x,K.y+.2,K.z),d=Math.max(.25,cam.position.distanceTo(p)-.22),q=opt.q,g=p.clone().applyMatrix4(cam.matrixWorldInverse),t=Math.tan(cam.fov*Math.PI/360),see=g.z<.5&&Math.abs(g.x)<-g.z*t*cam.aspect+.7&&Math.abs(g.y)<-g.z*t+.7;
 const want=K.S*renderer.domElement.height/(2*d*t)/1.9;if(want>SIK[sikI]*1.28&&sikI>0)sikI--;else if(want<SIK[sikI]*.80&&sikI<7)sikI++;u.uDen.value=SIK[sikI];
 const n=d<1.15?[12,18,22][q]:d<2.4?[9,13,17][q]:d<6?[6,9,11][q]:d<15?5:3;CT.shells.visible=see&&d<90;CT.shells.geometry.instanceCount=n;u.uN.value=n;u.uCut.value=q?.12:.5;CT.whisk.uniforms.uO.value=clamp(.00042*renderer.domElement.height/(2*d*t),.03,.8)}

/* ---------- Okşama: yanına çömelir, başından kuyruk dibine kadar okşar ---------- */
const PT={k:0,a:0,dz:0,s:0,v:0,lift:.12,tgt:0,man:0,n:0,t:0,st:'in',out:false,var:false,yaw:0,ang:0,side:0,sd:0,fov:40,pos:V(),q1:new THREE.Quaternion(),p0:V(),q0:new THREE.Quaternion(),ac:1,don:0},PA=1.45,PR=.45;
function petStart(){hush();mode='pet';cur=null;P.vx=P.vz=0;P.sw=0;Object.assign(PT,{k:0,a:0,dz:0,s:0,v:0,lift:.12,man:0,n:0,t:0,st:'in',out:false,var:false,side:0,sd:0});EL.S=OY.K.D.elB;
 /* yamaçta kediyle aynı yükseklikteki yana geçer; eli hep yetişir */
 {const a0=Math.atan2(P.x-K.x,P.z-K.z),y=ground(K.x,K.z);let en=99;for(const d of[0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4]){const x=K.x+Math.sin(a0+d)*PR,z=K.z+Math.cos(a0+d)*PR,c=Math.max(0,Math.abs(ground(x,z)-y)-.06)*5+Math.abs(d)*.12+(cols.some(o=>o.R&&Math.hypot(x-o.x,z-o.z)<o.R+.24)?2:0);if(c<en){en=c;PT.ang=a0+d}}}PT.yaw=PT.ang-PA;K.route=[];K.goal='';K.v=0;petAci();tips(touch?[['Sürükle','Okşa'],['Kullan','Bırak']]:[['Fare','Okşa'],['E','Bırak']]);A.meow(.55);K.meow=R(18,30);}
function petStop(){if(PT.out||PT.t<.5)return;PT.out=true;tips()}
function petKill(){PT.k=PT.a=PT.dz=0;U.uYr.value=0;for(const p of CT.u.uPr.value)p.w=0;A.mir(0)}
function petTick(dt){const q=PT,S=OY.K.L/.78;q.t+=dt;
 /* önce yanına yürür, sonra dizlerinin üstüne oturur, sonra elini uzatır */
 if(!q.var&&!q.out){const hx=K.x+Math.sin(q.ang)*PR*S,hz=K.z+Math.cos(q.ang)*PR*S,dx=hx-P.x,dz=hz-P.z,d=Math.hypot(dx,dz),m=Math.min(d,dt*1.7*sm(-.1,.35,q.t)*Math.min(1,.25+d*3));if(d>.015&&q.t<3){P.x+=dx/d*m;P.z+=dz/d*m}else q.var=true}
 P.y=damp(P.y,ground(P.x,P.z),14,dt);q.k=clamp(q.k+(q.out?q.a<.4?-dt/.95:0:dt/1.5));q.dz=clamp(q.dz+(q.out?q.a<.3?-dt/.85:0:q.var?dt/.95:0));q.a=clamp(q.a+(q.out?-dt/.42:q.dz>.7?dt/.7:0));q.man=Math.max(0,q.man-dt);let v=0,lift=.12;
 if(!q.out&&q.t>.9&&(keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ArrowUp||keys.ArrowDown||Math.hypot(joy.x,joy.y)>.5))petStop();
 if(!q.out&&q.a>.7){if(q.st=='in'){lift=0;if(q.lift<.012)q.st='sev'}
  else if(q.man>0){q.st='sev';lift=clamp((q.s-q.tgt)*.5,0,.07);v=clamp((q.tgt-q.s)*7,-1.6,1.2)}
  else if(q.st=='sev'){lift=0;v=mix(.24,.50,sm(.12,.5,q.s))*(1-.72*sm(.86,1,q.s));if(q.s>.985){q.st='don';q.n++;q.side=R(-.012,.012)}}
  else{lift=q.s>.17?.10:0;v=-.35-1.5*sm(0,.5,q.s);if(q.s<.02){q.st='sev';if(q.n>5)petStop()}}}
 q.v=damp(q.v,v,9,dt);q.s=clamp(q.s+q.v*dt);q.lift=damp(q.lift,lift,7,dt);q.sd=damp(q.sd,q.side,3,dt);
 /* kedinin karşılığı: başını avuca iter, gözünü yumar, sırtını kabartır, kuyruğunu diker */
 const c=q.a*(1-sm(.008,.05,q.lift)),on=c*(1-sm(.24,.46,q.s)),bk=c*sm(.40,.60,q.s),rp=c*sm(.74,.95,q.s),back=q.st=='don'||q.out;
 CP.pet=damp(CP.pet,q.out?0:1,3,dt);CP.arch=damp(CP.arch,bk*(.8+.5*rp),5,dt);CP.shut=damp(CP.shut,q.out||back?.1:c>.3?1:.2,5,dt);CP.eP[0]=CP.eP[1]=damp(CP.eP[0],c*(1-sm(.26,.42,q.s)),14,dt);
 K.hy=damp(K.hy,back?34:12,3.2,dt);K.hp=damp(K.hp,on*12+(back?20:4)+Math.sin(time*1.7)*1.5,4,dt);K.hr=damp(K.hr,on*-7+Math.sin(time*.9)*2,3,dt);A.mir(q.out?0:.16+c*.5);if(q.out&&q.k<=0&&q.dz<=0){petKill();mode='play';KAM.b=0;K.idle=0;K.goal='';if(!G.f.pet){G.f.pet=1;later(.5,()=>say('Demek hâlâ buradasın, ihtiyar.','Ben'),'play')}}}
/* ikisinin yüzünü birden gören yer */
function petYer(){const q=PT,s=Math.sin(q.yaw),c=Math.cos(q.yaw),w=(x,y,z)=>V(K.x+x*c+z*s,cat.position.y+y,K.z+z*c-x*s),por=cam.aspect<.8,h=OY.K.D.boy/1.6,ay=1-sm(0,1,q.dz),u=(1+.20*Math.exp(-q.t/7)+ay*.55)*(por?1.35:cam.aspect<1.3?1.15:1),l=w(.17+ay*.16,((por?.36:.40)+ay*.45)*h,.02),p=w(.17-1.10*u,.44*h+.62*u,.02+1.12*u);{const a=Math.sin(q.don),b=Math.cos(q.don),x=p.x-l.x,z=p.z-l.z;p.x=l.x+x*b+z*a;p.z=l.z+z*b-x*a}{const e=clamp(ground(K.x+Math.sin(q.ang)*PR,K.z+Math.cos(q.ang)*PR)-cat.position.y,-.6,.6);l.y+=e*.5;p.y+=e*.5;p.sub(l).multiplyScalar(1+Math.abs(e)*.45).add(l)}p.y=Math.max(p.y,Math.max(ground(p.x,p.z),0)+.32);return[p,l]}
/* görüşe giren eşya payı: ışınlar direk, fener, sandık gibi eşyaların sınır kutularına sorulur */
function onuKapali(p,l){const f=l.clone().sub(p),D=f.length()-.5,t=Math.tan(PT.fov*Math.PI/360),w=t*cam.aspect;f.normalize();const r=V(-f.z,0,f.x).normalize(),u=r.clone().cross(f),yak=[],h=V(),s=V(),is=[],m=new THREE.Matrix4();for(let i=-2;i<3;i++)for(let j=-1;j<2;j++)is.push(new THREE.Ray(p.clone(),f.clone().addScaledVector(r,i*.42*w).addScaledVector(u,j*.75*t).normalize()));
 const bak=(l,q,m)=>{for(const b of l){b.getSize(s);if(Math.max(s.x,s.z)<1.4&&b.distanceToPoint(q)<D+.3)yak.push([b,m])}};bak(KUTU,p);for(const[o,k]of GRUP)if(o.visible&&o.parent){o.updateWorldMatrix(true,false);const m=o.matrixWorld.clone().invert(),q=p.clone().applyMatrix4(m);bak(k,q,m)}
 let n=0;for(const y of is)if([.25,.4,.55,.7,.85].some(t=>{y.at(t*D,h);return h.y<ground(h.x,h.z)+.02})||yak.some(([b,m])=>{const z=m?y.clone().applyMatrix4(m):y;return z.intersectBox(b,h)&&h.distanceTo(z.origin)<D}))n++;return n/is.length}
/* kamera önce alışılmış yerine bakar; duvar, direk ya da fener kapatıyorsa çevrede en açık yeri seçer */
function petAci(){const q=PT,s=[q.dz,q.t];q.dz=1;q.t=3;q.fov=cam.aspect<.8?56:34;let en=-9,ed=0,ea=1;for(const d of[0,.28,-.28,.55,-.55,.85,-.85]){q.don=d;const[p,l]=petYer(),a=acik(l,p),o=onuKapali(p,l),n=a-o*1.5-Math.abs(d)*.10;if(n>en){en=n;ed=d;ea=a}if(!d&&a>=1&&!o)break}q.don=ed;q.ac=ea;[q.dz,q.t]=s}
/* bakılan nokta ile çevresindeki açı ayrı ayrı karışır: kamera ikisinin etrafından dolaşır */
function petCam(dt){const q=PT,[p,l]=petYer(),por=cam.aspect<.8,e=sm(0,1,q.k),d=V();q.fov=por?56:34;omuzKam(dt);if(e<=0){cam.updateMatrixWorld();return}
 cam.getWorldDirection(d);const D0=Math.max(1.2,KAM.yk||1.2),l0=cam.position.clone().addScaledVector(d,D0),o1=q.pos.lerpVectors(l,p,Math.max(.45,q.ac)).sub(l),D1=o1.length(),y0=Math.atan2(-d.x,-d.z),e0=Math.asin(clamp(-d.y,-1,1)),y1=Math.atan2(o1.x,o1.z),e1=Math.asin(clamp(o1.y/D1,-1,1)),y=y0+wrap(y1-y0)*e,el=mix(e0,e1,e),D=mix(D0,D1,e)+Math.sin(Math.PI*e)*.35;
 l0.lerp(l,sm(0,.62,q.k));cam.position.set(l0.x+Math.sin(y)*Math.cos(el)*D,l0.y+Math.sin(el)*D,l0.z+Math.cos(y)*Math.cos(el)*D);cam.position.y=Math.max(cam.position.y,Math.max(ground(cam.position.x,cam.position.z),0)+.3);cam.lookAt(l0);cam.updateMatrixWorld();U.uYol.value.set(cam.position.x,cam.position.z,l.x,l.z);U.uYr.value=.62*sm(0,.7,q.k)}
function petHand(dt){const q=PT;if(q.a)petPose(dt,q.s,q.lift+(1-sm(0,1,q.a))*.05,1,q.sd)}
const catAct=act(V(),2.1,()=>K.v>.6?null:'Pamuk’u sev',petStart);

/* ---------- Tekneler ve ışık ---------- */
const HARB=[-11,86],BOAT=[[-48,140,0xd8573f,0xfff0d0,'Mercan'],[34,146,0x2f7fb8,0xffd36b,'Poyraz'],[-84,106,0xe0a53c,0x2f5d7a,'Martı'],[62,106,0x4f9a6a,0xfff0d0,'Defne'],[-14,160,0x8a62b8,0xffd9c4,'Umut']],SLOT=[[-4.4,70],[-4.4,77.5],[4.4,80],[-4.6,85],[.5,83.5]];
const boats=BOAT.map((b,i)=>{const g=boat(b[2],b[3]);g.position.set(b[0],0,b[1]);const l=glowSprite(V(0,3.16,.75),2.6,0xffc56b,g);scene.add(g);return{g,l,x:b[0],z:b[1],yaw:Math.atan2(HARB[0]-b[0],HARB[1]-b[1]),v:0,in:false,on:false,cd:0,name:b[4],i,lit:0}});
const buoys=[];for(let i=0;i<8;i++){const a=i/8*TAU,k=kit(),x=HARB[0]+Math.sin(a)*8,z=HARB[1]+Math.cos(a)*8;if(Math.abs(x)<3&&z<79)continue;put('paint',new THREE.ConeGeometry(.42,1.2,14),0,.55,0,{to:k,c:i%2?0xd8573f:0xffffff});put('glow',ball(.16),0,1.25,0,{to:k,c:0x9fffcf});const b=build(k);b.position.set(x,0,z);b.add(glowSprite(V(0,1.25,0),2,0x9fffcf,b));b.visible=false;buoys.push(b)}
const spotL=new THREE.SpotLight(0xffd890,0,0,.09,.6,0);spotL.position.set(LX,lampY,LZ);scene.add(spotL,spotL.target);
const coneG=new THREE.CylinderGeometry(1,.035,1,40,1,true);coneG.rotateX(Math.PI/2);coneG.translate(0,0,.5);
const cones=[0,1].map(()=>{const m=new THREE.Mesh(coneG,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{a:{value:0},f:{value:1}},vertexShader:`varying vec3 n,v;varying float l;void main(){l=position.z;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*vec3(normal.xy,0.));v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform float a,f;varying vec3 n,v;varying float l;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(vec3(1.,.83,.5)*1.4,a*e*pow(max(1.-l/f,0.),1.4));}`}));m.position.set(LX,lampY,LZ);m.visible=false;m.renderOrder=5;m.frustumCulled=false;scene.add(m);return m});
const B={yaw:0,pitch:-.3,wave:0,x:HARB[0],z:HARB[1],pos:null};
const svgBoat=()=>`<svg viewBox="0 0 42 34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M4 21h34l-6 9H10zM20 21V4l13 13H20M16 8v9H8z"/></svg>`;
function startBeam(){if(mode=='beam')return;flash(()=>{const a=Math.atan2(HARB[0]-LX,HARB[1]-LZ);B.pos=polar(a,3.8,TOP+1.75);B.yaw=a+Math.PI;B.pitch=-.32;B.free=has('won');B.x=HARB[0];B.z=HARB[1];mode='beam';$('boats').hidden=false;
 if(!has('won')){boats.forEach((b,i)=>{b.in=b.on=false;b.dock=0;b.x=BOAT[i][0];b.z=BOAT[i][1]});B.wave=0;later(1.8,wave,'beam');say('Işığı tekneye tut. Işığı izleyecek.','Ben');say('Yeşil şamandıralar limanın ağzı.','Ben')}buoys.forEach(b=>b.visible=true);boatHud();hud();tips(touch?[['Sürükle','Işığı yönelt']]:[['Fare','Işığı yönelt'],...(has('won')?[['E','Bırak']]:[])])})}
function boatHud(){$('boats').innerHTML=boats.map(b=>`<span class="${b.in?'in':''}">${svgBoat()}</span>`).join('')}
function wave(){if(mode!='beam'||has('won'))return;B.wave++;const w=[[0],[1,2],[3,4]][B.wave-1];if(!w)return;w.forEach(i=>boats[i].on=true);A.horn();say(['Burası Mercan. Önümüzü göremiyoruz. Orada kimse var mı?','Poyraz konuşuyor, Martı da arkamızda. O ışık… gerçekten fener mi?','Defne ve Umut geliyor. Son iki tekne biziz.'][B.wave-1],['Telsiz','Telsiz','Telsiz'][B.wave-1])}
function beamTick(dt){const d=V(-Math.sin(B.yaw)*Math.cos(B.pitch),Math.sin(B.pitch),-Math.cos(B.yaw)*Math.cos(B.pitch)),t=B.pos.y/-d.y;B.x=damp(B.x,B.pos.x+d.x*t,9,dt);B.z=damp(B.z,B.pos.z+d.z*t,9,dt);U.uSpot.value.set(B.x,B.z,10,1.25);
 let all=true;for(const b of boats){b.cd-=dt;if(b.in||!b.on){all&&=b.in;continue}all=false;let dx=B.x-b.x,dz=B.z-b.z,ds=Math.hypot(dx,dz);const lit=ds<17;b.lit=damp(b.lit,lit?1:0,4,dt);if(lit&&!b.was){A.tone(520,{d:.3,v:.07,type:'triangle'})}b.was=lit;
  b.v=damp(b.v,lit?clamp(ds*.9,0,6.4):0,1.4,dt);if(ds>1.5&&lit)b.yaw+=clamp(wrap(Math.atan2(dx,dz)-b.yaw),-1.5*dt,1.5*dt);b.x+=Math.sin(b.yaw)*b.v*dt;b.z+=Math.cos(b.yaw)*b.v*dt;
  if(!lit){const q=Math.hypot(b.x-BOAT[b.i][0],b.z-BOAT[b.i][1]);if(q>2){b.x-=(b.x-BOAT[b.i][0])/q*.35*dt;b.z-=(b.z-BOAT[b.i][1])/q*.35*dt}}
  for(const[x,z,r]of SEAROCK){const q=Math.hypot(b.x-x,b.z-z),m=r+2;if(q<m){b.x=x+(b.x-x)/q*m;b.z=z+(b.z-z)/q*m;if(b.cd<0){b.cd=2.5;b.v*=.2;G.bump++;A.hit(300,.3,.5,2);A.tone(120,{d:.3,v:.2});say(b.name+' kayaya sürttü. Etrafından dolaştırayım.','Ben',3)}}}
  for(const o of boats)if(o!==b&&!o.in&&o.on){const q=Math.hypot(b.x-o.x,b.z-o.z);if(q<5&&q>.01){b.x+=(b.x-o.x)/q*dt*2;b.z+=(b.z-o.z)/q*dt*2}}
  if(H(b.x,b.z)>-1.1){const e=2,gx=H(b.x+e,b.z)-H(b.x-e,b.z),gz=H(b.x,b.z+e)-H(b.x,b.z-e),l=Math.hypot(gx,gz)||1;b.x-=gx/l*7*dt;b.z-=gz/l*7*dt}
  if(Math.hypot(b.x-HARB[0],b.z-HARB[1])<8){b.in=true;b.dock=0;A.good();A.horn();boatHud();const n=boats.filter(q=>q.in).length;hush();say(['Limandayız! Eline sağlık, fenerci.','Halatı attık. Çorbayı koyun!','Martı evde. Bu ışığı özlemişiz.','Defne bağlandı. Çocuklar el sallıyor.','Umut limanda. Herkes tamam!'][b.i],b.name,3.4);if(n==5)say('Beşi de geldi dede. Beşi de.','Ben',3);if([1,3].includes(n))later(2.8,wave,'beam')}}
 if(all&&!has('won')&&!busy){done('won');later(3.8,finale,'beam')}}
function boatsTick(dt){for(const b of boats){if(has('won')&&!b.in){b.in=true;b.on=true;b.dock=1;[b.x,b.z]=SLOT[b.i];b.yaw=Math.PI}
 if(b.in){const[sx,sz]=SLOT[b.i],dx=sx-b.x,dz=sz-b.z,d=Math.hypot(dx,dz);if(d>.3){b.x+=dx/d*Math.min(3,d+.2)*dt;b.z+=dz/d*Math.min(3,d+.2)*dt;b.yaw+=wrap((d>4?Math.atan2(dx,dz):Math.PI)-b.yaw)*Math.min(1,dt*1.4)}else b.yaw+=wrap(Math.PI-b.yaw)*Math.min(1,dt)}
 b.g.position.set(b.x,Math.sin(time*1.1+b.i*2)*.1,b.z);b.g.rotation.set(Math.sin(time*.9+b.i)*.035,b.yaw,Math.sin(time*1.3+b.i*3)*.05);const wait=b.on&&!b.in,ds=cam.position.distanceTo(b.g.position);b.l.scale.setScalar(Math.max(2.4,ds*(wait?.062:.03))*(wait?1+.22*Math.sin(time*4+b.i):1));b.l.material.opacity=clamp(U.uStar.value*1.2+.15)*(b.on||b.in?1:.5)}}
const lanG=prep(new THREE.LatheGeometry([[.2,-.34],[.25,-.3],[.36,.12],[.33,.3],[.18,.42],[0,.45]].map(a=>new THREE.Vector2(...a)),14),0xffffff),lanM=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.78,.34),side:2,fog:false});const sky2=[];for(let i=0;i<70;i++){const m=new THREE.Group();m.visible=false;const c=new THREE.Mesh(lanG,lanM);c.scale.setScalar(R(.8,1.25));m.add(c,glowSprite(V(),2.6,0xff9a48,m));scene.add(m);{const l={m,x:R(-46,46),z:R(66,122),y:R(-26,2),s:R(.7,1.4),p:R(0,6)};if(Math.hypot(l.x+1,l.z-78)<11)l.x+=l.x<-1?-15:15;sky2.push(l)}}
async function finale(){await flash(()=>{mode='end';document.exitPointerLock?.();$('hud').hidden=true;$('boats').hidden=true;tips();P.x=.34;P.z=77.02;P.tower=null;P.yaw=0;P.pitch=.05;P.y=1.27;OY.ry=1.27;save();oyuncuKur();OY.yaw=0;boats.forEach(b=>{b.in=b.on=true;b.dock=1;[b.x,b.z]=SLOT[b.i];b.yaw=Math.PI});K.x=-.38;K.z=76.72;K.y=null;K.yaw=.12;K.v=0;K.route=[];K.goal='pier';CP.sit=1;cay.visible=true;SON.t=0;sky2.forEach(l=>l.m.visible=true)});hush();
 const m=Math.floor(G.t/60),s=Math.floor(G.t%60),g=G.glass.length,rank=G.bump<=2&&g>=8?'Usta fenerci':G.bump<=5||g>=5?'Kıdemli fenerci':'Çırak fenerci';
 $('endText').textContent='Mercan, Poyraz, Martı, Defne ve Umut iskelede yan yana. Ada, on yıl sonra ilk kez ışıl ışıl. Nuri deden bir yerlerde gülümsüyor olmalı.';
 $('stats').innerHTML=[[rank,'Unvanın'],[`${m}:${String(s).padStart(2,'0')}`,'Süre'],[`${g}/${GLASS.length}`,'Deniz camı'],[G.bump,'Kayaya sürtme']].map(([a,b])=>`<span><b>${a}</b>${b}</span>`).join('');$('end').hidden=false;A.good()}

/* dedeye bir çay */
const cay=new THREE.Group();{const ca=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.28,side:2,envMapIntensity:1.6}),te=new THREE.MeshStandardMaterial({color:0xa8330c,roughness:.15,emissive:0x7a1c04,emissiveIntensity:.35}),ta=new THREE.MeshStandardMaterial({color:0xfaf3e6,roughness:.35}),pr=[[.0,.0],[.017,.0],[.021,.006],[.0225,.018],[.0165,.036],[.0175,.050],[.0245,.072]],l=(a,m)=>new THREE.Mesh(new THREE.LatheGeometry(a.map(q=>new THREE.Vector2(...q)),28),m);
 for(const x of[0,.17]){const g=new THREE.Group(),t=l([[0,.004],[.030,.003],[.050,.009],[.052,.011],[.030,.006],[0,.006]],ta),b=l(pr,ca),c=l(pr.slice(0,6).map(([a,b])=>[a*.93,b*.97+.002]).concat([[0,.0505]]),te);b.position.y=c.position.y=.007;b.renderOrder=3;t.castShadow=t.receiveShadow=true;g.add(t,c,b);g.position.set(x,0,x*.2);cay.add(g)}cay.position.set(.80,1.275,76.86);cay.scale.setScalar(1.25);cay.visible=false;scene.add(cay)}
const SON={t:0};

/* ---------- Küçük canlılar ---------- */
const fly=(()=>{const n=170,p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){let x,z;do{x=R(-62,62);z=R(-54,54)}while(H(x,z)<2);p.set([x,H(x,z)+R(.4,2.2),z],i*3);s[i]=R(0,9)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uT:U.uT,uStar:U.uStar},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute float s;uniform float uT,uStar;varying float a;void main(){vec3 p=position+vec3(sin(uT*.6+s*5.),sin(uT*.9+s*3.)*.4,cos(uT*.5+s*7.))*.9;vec4 q=modelViewMatrix*vec4(p,1.);a=uStar*smoothstep(-.1,.9,sin(uT*1.7+s*11.));gl_PointSize=min(26.,130./-q.z);gl_Position=projectionMatrix*q;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.95,.45)*2.,a*pow(max(1.-d,0.),2.5));}`}));m.frustumCulled=false;m.renderOrder=4;scene.add(m);return m})();
/* ---------- Oyuncu hareketi ---------- */
const keys={},joy={x:0,y:0};let yolT=0;
function move(dt){let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;P.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.9;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const run=keys.ShiftLeft||keys.ShiftRight||Math.hypot(joy.x,joy.y)>.88,ic=P.tower!=null?1:evIc(P.x,P.z)?2:0,sp=(run?[4.7,2.25,3]:[1.85,1.3,1.65])[ic];
 /* mektuptan sonra uzun yolda koşmayı bir kez hatırlat */if(!G.kos&&has('read')){const e=yolT;if(run&&l>.1){G.kos=1;if(e>2.5)tips()}else if(OY.v>1.2&&!ic){yolT+=dt;if(e<2.5&&yolT>=2.5)tips(touch?[['Çubuğu sonuna kadar it','Koş']]:[['Shift','Basılı tut ve koş']]);if(yolT>14){G.kos=1;tips()}}}
 /* telefonda yürürken kamera yavaşça gidilen yöne döner */if(touch&&!opt.goz&&OY.v>1&&drag==null){const w=wrap(OY.yaw+Math.PI-P.yaw);if(Math.abs(w)<2)P.yaw+=clamp(w,-1.1,1.1)*dt*.9*sm(.15,.7,Math.abs(joy.x))}
 const c=Math.cos(P.yaw),n=Math.sin(P.yaw),gx=-n*f+c*s,gz=-c*f-n*s,yk=(gx*OY.ex+gz*OY.ez)/(Math.hypot(gx,gz)||1),hz=sp*(1-(yk>0?.5*sm(.12,.75,yk):.42*sm(.2,.8,-yk))),iv=l?7:10;/* yokuşta yavaşlar */P.vx=damp(P.vx,gx*hz,iv,dt);P.vz=damp(P.vz,gz*hz,iv,dt);let x=P.x+P.vx*dt,z=P.z+P.vz*dt,y;
 const tr=Math.hypot(x-LX,z-LZ),ta=Math.atan2(x-LX,z-LZ);
 if(P.tower!=null){let phi=P.tower+wrap(ta-(A0+P.tower)),r=Math.max(tr,1.12);const atDoor=Math.abs(wrap(ta-DOOR))<.17&&phi<1;
  phi=clamp(phi,-1.55,TAU*TURN+(TAU-2.75)-.12);if(r>2.72){if(!(atDoor&&Math.abs(P.tower-(DOOR-A0))<.6))r=2.72}
  if(r>4){P.tower=null;P.x=x;P.z=z;y=ground(x,z)}else{P.tower=phi;const a=A0+phi;P.x=LX+Math.sin(a)*r;P.z=LZ+Math.cos(a)*r;y=LY+.05+clamp(phi/(TAU*TURN))*TOP}}
 else{if(tr<4&&has('door')&&Math.abs(wrap(ta-DOOR))<.2){P.tower=wrap(ta-A0);if(tr<3.9){P.x=x;P.z=z}y=LY+.05}
  else{if(tr<4.05){const k=4.05/tr;x=LX+(x-LX)*k;z=LZ+(z-LZ)*k}
   for(let it=0;it<2;it++)for(const o of cols){if(o.R){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),m=o.R+.32;if(d<m&&d>1e-4){x=o.x+dx/d*m;z=o.z+dz/d*m}}else{const[a,b]=inBox(o,x,z),px=o.hx+.32-Math.abs(a),pz=o.hz+.32-Math.abs(b);if(px>0&&pz>0){let u=a,v=b;if(px<pz)u=Math.sign(a||1)*(o.hx+.32);else v=Math.sign(b||1)*(o.hz+.32);const c=Math.cos(o.r),q=Math.sin(o.r);x=o.x+u*c+v*q;z=o.z-u*q+v*c}}}
   y=ground(x,z);if(y<-.28){if(ground(x,P.z)>=-.28)z=P.z;else if(ground(P.x,z)>=-.28)x=P.x;else{x=P.x;z=P.z}y=ground(x,z)}P.x=x;P.z=z}}
 P.y=damp(P.y,y,22,dt);const v=Math.hypot(P.vx,P.vz);if(v>.6)P.bob+=v*dt*1.55;
 P.sw=damp(P.sw||0,clamp(v/5),8,dt)}

/* ---------- Hedef seçimi ---------- */
let cur=null,holding=false;
function pick(){if(mode!='play'||busy)return null;const d=V(),v=V(),ic=evIc(P.x,P.z),gz=opt.goz;cam.getWorldDirection(d);let best=null,bs=9;for(const a of acts){const dx=a.pos.x-P.x,dz=a.pos.z-P.z,l=Math.hypot(dx,a.pos.y-P.y-1.25,dz);if(l>a.r+.7||P.tower==null&&!ic&&a.pos.y<8.2&&evIc(a.pos.x,a.pos.z))continue;
 v.copy(a.pos).sub(cam.position);const lc=v.length(),an=Math.acos(clamp(v.dot(d)/lc,-1,1)),yk=Math.hypot(dx,dz),fa=Math.abs(wrap(Math.atan2(dx,dz)-OY.yaw)),lim=a.tight?.15:gz?.18+.32/lc:.26+.40/lc;let s;
 /* ya kameranın baktığı yerde ya da kişinin tam önünde */
 if(an<lim)s=an+l*.05;else if(!a.tight&&!gz&&yk<1.6&&fa<.9&&an<1.05)s=.45+fa*.2+l*.05;else continue;if(s<bs){const t=a.label();if(t){best=a;bs=s;a.txt=t}}}return best}
let askT='',askA=null;const ekr=V(),askP=[0,0];function ask(){const el=$('ask'),dt=$('dot'),t=mode=='play'&&cur?cur.txt:'';dt.classList.toggle('on',!!t);dt.hidden=mode!='play'||!t&&!opt.goz;
 if(t){ekr.copy(cur.pos).project(cam);const w=innerWidth,h=innerHeight,b=ekr.z>1,x=clamp((b?-ekr.x:ekr.x)*.5+.5,.08,.92)*w,y=clamp(.5-ekr.y*.5,.12,touch&&w<h?.62:.78)*h,k=askA===cur?.35:1;askA=cur;askP[0]=mix(askP[0],x,k);askP[1]=mix(askP[1],y,k);dt.style.left=askP[0]+'px';dt.style.top=askP[1]+'px';el.style.top=askP[1]+(askP[1]>h*.24?-60:26)+'px';el.style.left=clamp(askP[0],Math.min(w/2,130),Math.max(w/2,w-130))+'px'}else{askA=null;dt.style.left=dt.style.top=''}
 if(t!==askT){askT=t;el.hidden=!t;el.innerHTML='';if(t){if(!touch){const k=document.createElement('kbd');k.textContent='E';el.append(k)}el.append(t)}}}
const isHold=a=>a&&a.hold&&(!a.holdIf||a.holdIf());
function use(){if(busy)return;if(mode=='inspect')return held.t>.35&&drop();if(mode=='focus')return leave();if(mode=='pet')return petStop();if(mode=='beam'){if(has('won'))endBeam();return}if(mode!='play'||!cur)return;if(isHold(cur)){holding=cur;return}if(cur!==catAct)cur.yak?uzan(cur.pos,.95,true):uzan(cur.pos);cur.fn?.()}
function unuse(){if(holding){const h=holding;holding=false;h.release?.()}}
function endBeam(){flash(()=>{mode='play';tips();$('boats').hidden=true;U.uSpot.value.w=0;P.tower=TAU*TURN+.6;const p=polar(A0+P.tower,2);P.x=p.x;P.z=p.z;P.y=LY+TOP;hud()})}
function enter(f){mode='focus';focus=f;f.t=0;f.cx=innerWidth/2;f.cy=innerHeight/2;const m=new THREE.Matrix4().lookAt(f.pos,f.look,V(0,1,0));f.q=new THREE.Quaternion().setFromRotationMatrix(m);f.p0=cam.position.clone();f.q0=cam.quaternion.clone();tips(touch?f.tip.map(a=>[a[0]=='Tık'?'Dokun':a[0]=='E'?'Kullan':a[0],a[1]]):f.tip);$('cur').hidden=touch}
function leave(){KAM.gecis();mode='play';sel=null;focus=null;tips();$('cur').hidden=true}
const ray=new THREE.Raycaster();function focusClick(){const f=focus;ray.setFromCamera(new THREE.Vector2(f.cx/innerWidth*2-1,1-f.cy/innerHeight*2),cam);const h=ray.intersectObjects(f.hits,true)[0];if(h){let o=h.object;while(o&&!f.hits.includes(o))o=o.parent;f.click(o)}}

/* ---------- Girdi ---------- */
const lock=()=>{if(touch)return;try{const p=canvas.requestPointerLock();p?.catch?.(()=>{})}catch{}};
document.addEventListener('pointerlockchange',()=>{const w=locked;locked=document.pointerLockElement===canvas;if(w&&!locked&&['play','inspect','focus','beam','pet'].includes(mode)&&!mapOn)pause()});
function look(dx,dy){const k=.0021*opt.sen;if(mode=='play'){P.yaw-=dx*k;P.pitch=clamp(P.pitch-dy*k,opt.goz?-1.45:-1.15,opt.goz?1.45:.95)}else if(mode=='pet'){if(Math.abs(dx)>.4&&PT.st!='in'&&!PT.out){PT.tgt=clamp((PT.man>0?PT.tgt:PT.s)-dx*k,0,1);PT.man=1.5;PT.n=0}}else if(mode=='beam'){const a=Math.atan2(HARB[0]-LX,HARB[1]-LZ)+Math.PI;B.yaw=a+clamp(wrap(B.yaw-dx*k*.7-a),-1.25,1.25);B.pitch=clamp(B.pitch-dy*k*.55,-.62,-.165)}else if(mode=='inspect'){held.try+=dx*.006;held.trx=clamp(held.trx+dy*.006,-1,1)}else if(mode=='focus'){focus.cx=clamp(focus.cx+dx,0,innerWidth);focus.cy=clamp(focus.cy+dy,0,innerHeight)}}
let noLock=false;document.addEventListener('pointerlockerror',()=>{if(!noLock){noLock=true;say('Bakmak için fareyi basılı tutup sürükle, kullanmak için tıkla.')}});
let drag=null,moved=0;const live=()=>['play','inspect','focus','beam','pet'].includes(mode)&&!mapOn;
canvas.addEventListener('pointerdown',e=>{if(!live())return;if(e.pointerType=='touch'){if(drag==null){drag=e.pointerId;moved=0;drag0=[e.clientX,e.clientY];if(mode=='focus'){focus.cx=e.clientX;focus.cy=e.clientY;focusClick()}}return}
 if(mode=='focus'){if(!locked){focus.cx=e.clientX;focus.cy=e.clientY}focusClick();return}if(!locked){if(mode!='pet')lock();drag='m';drag0=[e.clientX,e.clientY];moved=0;return}if(e.button==0){if(mode=='pet'){PT.dn=performance.now();PT.mv=0}else use()}});
let drag0=[0,0];addEventListener('pointermove',e=>{if(!live())return;if(locked){if(mode=='pet')PT.mv+=Math.abs(e.movementX)+Math.abs(e.movementY);return look(e.movementX,e.movementY)}if(mode=='focus'&&e.pointerType!='touch'){focus.cx=e.clientX;focus.cy=e.clientY;return}if(drag===e.pointerId||drag==='m'){const dx=e.clientX-drag0[0],dy=e.clientY-drag0[1];drag0=[e.clientX,e.clientY];moved+=Math.abs(dx)+Math.abs(dy);if(mode!='focus')look(dx*2,dy*2)}});
addEventListener('pointerup',e=>{if(mode=='pet'&&PT.dn&&PT.mv<12&&performance.now()-PT.dn<350)petStop();PT.dn=0;if(drag==='m'&&noLock&&moved<5&&mode!='focus'&&live()){use();setTimeout(unuse,30)}if(drag===e.pointerId||drag==='m')drag=null;if(e.pointerType!='touch')unuse()});addEventListener('pointercancel',()=>{drag=null;unuse()});
const gozDeg=v=>{opt.goz=v;store.set('fener-ayar',opt);$('oKam').value=+v;if(mode=='play')KAM.gecis(.5)};
addEventListener('keydown',e=>{if(mode=='sec'&&!e.repeat){const k={ArrowLeft:'kiz',KeyA:'kiz',ArrowRight:'erkek',KeyD:'erkek'}[e.code];if(k){e.preventDefault();SEC.u=k;document.querySelector(`#sec [data-k=${k}]`).focus()}return}if(mode=='menu'||mode=='end')return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(e.code=='KeyE'||e.code=='Enter'){if(mapOn)return map(false);use()}if(e.code=='KeyM')map(!mapOn);if(e.code=='KeyV'&&mode=='play')gozDeg(!opt.goz);if(e.code=='Space'&&mode=='inspect')held.try+=Math.PI,A.paper();if(e.code=='KeyP'||e.code=='Escape'&&!locked){if(mapOn)map(false);else pause()}});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='KeyE'||e.code=='Enter')unuse()});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;unuse()});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
{const st=$('stick'),kn=st.firstElementChild;let id=null;const mv=e=>{const r=st.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),l=Math.max(1,Math.hypot(x,y));joy.x=x/l;joy.y=y/l;kn.style.transform=`translate(${joy.x*40}px,${joy.y*40}px)`};st.style.pointerEvents='auto';st.addEventListener('pointerdown',e=>{id=e.pointerId;st.setPointerCapture(id);mv(e)});st.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});const up=()=>{id=null;joy.x=joy.y=0;kn.style.transform=''};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
$('bE').addEventListener('pointerdown',use);$('bE').addEventListener('pointerup',unuse);$('bE').addEventListener('pointercancel',unuse);$('bM').onclick=()=>map(!mapOn);$('bP').onclick=()=>pause()}

/* ---------- Harita ---------- */
let mapOn=false;const mapC=$('map').firstElementChild,mapX=mapC.getContext('2d');let mapB=null;
function drawMap(){const w=mapC.width,h=mapC.height,sx=w/184,ox=92,oz=78,px=(x,z)=>[(x+ox)*sx,(z+oz)*sx];if(!mapB){mapB=document.createElement('canvas');mapB.width=w;mapB.height=h;const x=mapB.getContext('2d'),I=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=i/sx-ox,b=j/sx-oz,y=H(a,b),n=fbm(i*.02,j*.02,3)*18,k=(j*w+i)*4;let c;if(y<0){const s=Math.abs(((-y*.55)%1)-.5)>.45&&y>-6;c=s?[126,176,182]:[168,208,204]}else{const s=clamp((H(a-1,b-1)-H(a+1,b+1))*.18+1,.78,1.14),l=Math.abs((y/2.5)%1)<.06;c=(y<1.5?[240,222,176]:[206,204,142]).map(v=>v*s*(l?.86:1));if(y<.22)c=[96,74,54]}I.data.set([c[0]-n,c[1]-n,c[2]-n,255],k)}x.putImageData(I,0,0);
 x.strokeStyle='#8a5a34';x.lineWidth=4;x.setLineDash([13,9]);for(const p of Object.values(PATHS)){x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](...px(...q)));x.stroke()}x.setLineDash([]);x.fillStyle='#8a6a48';x.fillRect(px(-1.5,56)[0],px(0,56)[1],3*sx,21*sx);x.strokeStyle='#8a5a34';x.lineWidth=7;x.strokeRect(14,14,w-28,h-28);x.lineWidth=2;x.strokeRect(26,26,w-52,h-52)}
 const x=mapX;x.drawImage(mapB,0,0);x.textAlign='center';const g=goalNow();x.lineJoin='round';const nm={house:'Dedenin evi',mill:'Değirmen',ruin:'Eski sütunlar',cove:'Çanlı koy',light:'Deniz feneri',pier:'İskele'};for(const k in nm){const[a,b]=px(S[k][0],k=='pier'?66:S[k][1]),on=g&&g[3]==k;x.fillStyle=on?'#d8432a':'#3a4f63';x.beginPath();x.arc(a,b,on?13:9,0,TAU);x.fill();if(on){x.strokeStyle='#d8432a';x.lineWidth=4;x.beginPath();x.arc(a,b,23,0,TAU);x.stroke()}x.font='38px "Yeseva One",Georgia,serif';x.lineWidth=8;x.strokeStyle='#f3e6c4e6';x.strokeText(nm[k],a,b-32);x.fillText(nm[k],a,b-32)}
 const[a,b]=px(P.x,P.z);x.save();x.translate(a,b);x.rotate(-P.yaw);x.fillStyle='#1f5f9a';x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(0,-24);x.lineTo(15,17);x.lineTo(0,8);x.lineTo(-15,17);x.closePath();x.stroke();x.fill();x.restore()}
function map(v){if(v&&mode!='play')return;mapOn=v;$('map').hidden=!v;A.paper();if(v)drawMap()}$('map').onclick=()=>map(false);

/* ---------- Menü ---------- */
let back='play';function show(s){for(const id of['mMain','mSet','mKey','mCred'])$(id).hidden=id!==s}
function pause(){if(!live()&&!mapOn)return;map0();back=mode;mode='menu';paused=true;A.mir(0);A.dur=A.o?{k:A.o.k,t:A.sus(.15)}:null;save();$('go').textContent='Devam et';$('fresh').hidden=false;$('menu').hidden=false;$('hud').hidden=true;show('mMain');document.exitPointerLock?.();for(const k in keys)keys[k]=0;unuse()}
const map0=()=>{mapOn=false;$('map').hidden=true};let paused=false;
document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{A.start();A.click();show(b.dataset.to)});
$('go').onclick=()=>{A.start();A.soft();if(paused||G.kim)lock();if(paused){paused=false;mode=back;$('menu').hidden=true;kisiSec(G.kim||'kiz');$('hud').hidden=false;if(A.dur&&held?.ses===A.dur.k)A.oku(A.dur.k,A.dur.t-.3);A.dur=null;return}G.kim?flash(begin):secim(begin)};
$('fresh').onclick=()=>{A.start();const k=$('fresh');if(k.dataset.ok){store.set(KAYIT,null);G=blank();$('menu').hidden=true;secim(()=>{resetWorld();begin()});k.dataset.ok='';k.textContent='Baştan başla'}else{k.dataset.ok=1;k.textContent='Emin misin? Kayıt silinecek';setTimeout(()=>{k.dataset.ok='';k.textContent='Baştan başla'},4000)}};
$('again').onclick=()=>{store.set(KAYIT,null);G=blank();secim(()=>{resetWorld();begin()})};
$('kim').onclick=()=>{A.start();A.click();kisiSec(G.kim=='kiz'?'erkek':'kiz');EL.S=OY.K.D.elB;OY.son=null;save();if(paused)oyuncuTick(.016)};
/* fragman: film açıkken ada durur, oyunun sesi susar */
const FILM={on:false,no:0,z:0,yedek:false,u:null,ab:null,v:$('film').querySelector('video'),
 yaz(t){$('filmT').textContent=t;this.v.style.opacity=+!t},
 oyna(no){this.v.play()?.catch(e=>{if(no==this.no&&e.name=='NotAllowedError')this.yaz('')})},/* tarayıcı kendiliğinden başlatmazsa oynat düğmesi görünür */
 ac(){const no=++this.no;this.on=true;this.yedek=false;A.ctx?.suspend();$('menu').inert=true;$('film').hidden=false;this.yaz('Fragman yükleniyor');this.v.src='fragman.mp4';this.oyna(no);this.v.focus();this.z=setTimeout(()=>{if(no==this.no&&!this.v.readyState)this.indir(no)},9000)},
 bos(){this.v.pause();this.v.removeAttribute('src');this.v.load();if(this.u)URL.revokeObjectURL(this.u);this.u=null},
 /* video doğrudan açılmazsa bütünü indirilip öyle oynatılır */
 async indir(no){const hata=()=>{if(no!=this.no)return;this.yaz('Fragman açılamadı. Bağlantını denetleyip yeniden dene.');$('filmX').focus()};clearTimeout(this.z);if(this.yedek)return hata();this.yedek=true;this.bos();
  try{const r=await fetch('fragman.mp4',{signal:(this.ab=new AbortController()).signal});if(!r.ok)throw r.status;const n=+r.headers.get('content-length')||29851807,o=[],R=r.body.getReader();let k=0;for(;;){const{done,value}=await R.read();if(done)break;o.push(value);k+=value.length;if(no==this.no)this.yaz('Fragman yükleniyor, %'+Math.min(99,Math.round(k/n*100)))}
   if(no!=this.no)return;this.v.src=this.u=URL.createObjectURL(new Blob(o,{type:'video/mp4'}));this.oyna(no)}catch{hata()}},
 kapat(){if(!this.on)return;this.on=false;this.no++;clearTimeout(this.z);this.ab?.abort();this.bos();$('film').hidden=true;$('menu').inert=false;A.ctx?.resume();$('izle').focus({preventScroll:true})}};
FILM.v.onplaying=()=>FILM.yaz('');FILM.v.onerror=()=>{if(FILM.on)FILM.indir(FILM.no)};FILM.v.onended=$('filmX').onclick=()=>FILM.kapat();$('izle').onclick=()=>FILM.ac();
addEventListener('keydown',e=>{if(FILM.on&&e.code=='Escape'){e.preventDefault();e.stopImmediatePropagation();FILM.kapat()}},true);
$('stay').onclick=()=>{lock();flash(()=>{P.z=75.9;P.yaw=-.3;P.pitch=-.08;oyuncuKur();cay.visible=false;$('end').hidden=true;$('hud').hidden=false;mode='play';hud();say('Ada senin. Kalan deniz camlarını arayabilir, feneri yeniden kullanabilirsin.')})};
for(const[id,k]of[['oMus','mus'],['oSfx','sfx'],['oSes','ses'],['oSen','sen']]){$(id).value=opt[k];$(id).oninput=e=>{opt[k]=+e.target.value;store.set('fener-ayar',opt);A.vol()}}
$('oKam').value=+!!opt.goz;$('oKam').onchange=e=>gozDeg(e.target.value=='1');$('oQ').value=opt.q;$('oQ').onchange=e=>{opt.q=+e.target.value;store.set('fener-ayar',opt);scaleQ=1;quality()};
function resetWorld(){paused=false;holding=false;MAR.kur();cay.visible=false;$('boats').hidden=true;tips();jobs.length=0;hush();if(held){hand.remove(held.obj);held=null;veil.visible=false}if(focus)leave();petKill();A.sus(.05);CP.pet=CP.arch=CP.shut=0;round=0;ring=[];playing=false;windUp=0;capV=0;cap.rotation.y=windA+2.5;pegs.forEach(p=>p.g=null);loose.forEach(g=>g.userData.peg=-1);[4,5,1,0].forEach((v,i)=>dials[i].userData.set(v));[5,0,1,6].forEach((v,i)=>{mirrors[i].st=v;mirrors[i].rot=v*Math.PI/8});trace();boats.forEach((b,i)=>{b.in=b.on=false;b.dock=0;b.x=BOAT[i][0];b.z=BOAT[i][1];b.v=0});buoys.forEach(b=>b.visible=false);sky2.forEach(l=>l.m.visible=false);U.uSpot.value.w=0;K.x=1;K.z=68.4;K.y=null;K.v=0;K.goal='';apply();day=dayTo;setDay(day)}
function apply(){for(const k of['gears','mirror','bells'])if(G.f[k+'Run'])G.f[k]=1;sanIc.key.visible=!has('chest');if(!has('won'))delete G.f.lit;dayTo=dayFor();gems.forEach((m,i)=>m.visible=!G.glass.includes(i));for(const k in lensIn){lensIn[k].visible=has('lens');lensIn[k].userData.pop=0}if(has('wind'))cap.rotation.y=windA;if(has('gears'))pegs.forEach((p,i)=>{p.g=loose.find(g=>Math.abs(g.userData.r-p.need)<.01);p.g.userData.peg=i});if(has('mirror')){[2,2,3,3].forEach((v,i)=>{mirrors[i].st=v;mirrors[i].rot=v*Math.PI/8});G.f.mirrorRun=1;trace()}if(has('won'))buoys.forEach(b=>b.visible=true)}
function begin(){P.x=G.x;P.z=G.z;P.yaw=G.yaw;P.pitch=opt.goz?.03:-.08;P.tower=null;if(Math.hypot(P.x-LX,P.z-LZ)<4.6){const p=polar(DOOR,6.4);P.x=p.x;P.z=p.z}P.y=ground(P.x,P.z);kisiSec(G.kim||'kiz');oyuncuKur();$('sec').hidden=true;const c=has('read')?goalNow()?.[3]:0;if(c){K.x=P.x+1.5;K.z=P.z-2}K.y=null;K.v=0;K.goal='';$('menu').hidden=true;$('end').hidden=true;$('hud').hidden=false;$('touch').hidden=!touch;mode='play';hud();if(!has('read')){say('Fener Adası. Dedemin adası.','Ben');say('Sandığın üstünde bir mektup var. Dedemin yazısı.','Ben');tips(touch?[['Sol','Yürü'],['Sağ','Bak']]:[['W A S D','Yürü'],['Fare','Bak'],['E','Kullan']])}}

/* Dede okurken söylenen satır kâğıtta hafifçe aydınlanır */
function okuma(h,dt){const m=h.obj.children[0].material,T=SOZ[h.ses];if(!h.sd&&h.t>.6&&(A.oku(h.ses)||h.t>8))h.sd=1;const t=A.o&&A.o.k===h.ses?A.an()+.05:-1;let l=null,x=0,n=0;if(t>=T[0]-.1&&t<BIT[h.ses])for(const q of m.map.yer){const k=q.w.length;if(T[n]<=t||!l){l=q;let j=0;while(j+1<k&&T[n+j+1]<=t)j++;x=q.w[j][1]}n+=k}
 if(l){if(h.sat!==l){h.sat=l;h.hx=l.w[0][0];m.ha.value*=.2}h.hx=damp(h.hx,x,10,dt);m.hl.value.set(l.w[0][0]-.012,h.hx+.008,l.y0,l.y1)}m.ha.value=damp(m.ha.value,l?1:0,l?7:3,dt)}

/* ---------- Görüntü ---------- */
let composer,bloom,scaleQ=1;const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},v:{value:.32}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float v;varying vec2 u;void main(){vec4 c=texture2D(tDiffuse,u);float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,1.1);c.rgb+=vec3(.012,.0,-.012)*(l-.4);float d=length(u-.5);c.rgb*=1.-v*smoothstep(.35,.85,d);gl_FragColor=c;}`});
function quality(){const q=opt.q;composer?.dispose();const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:q?4:0});composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.32,.6,.86);{const h=bloom.materialHighPassFilter,a='vec4 texel = texture2D( tDiffuse, vUv );';h.fragmentShader=h.fragmentShader.replace(a,a+'if(any(equal(floatBitsToUint(texel)&uvec4(0x7f800000u),uvec4(0x7f800000u)))||!(texel.r+texel.g+texel.b<4000.))texel=vec4(0.);')}composer.addPass(bloom);const h=new RenderPass(hand,handCam);h.clear=false;h.clearDepth=true;composer.addPass(h);composer.addPass(new OutputPass());composer.addPass(grade);const s=[1024,2048,3072][q];sun.shadow.mapSize.set(s,s);sun.shadow.map?.dispose();sun.shadow.map=null;{const n=[768,1024,1536][q];sunN.shadow.mapSize.set(n,n);sunN.shadow.map?.dispose();sunN.shadow.map=null}size()}
function size(){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio,[1,1.5,2][opt.q])*scaleQ;renderer.setPixelRatio(p);renderer.setSize(w,h,false);composer.setPixelRatio(p);composer.setSize(w,h);cam.aspect=handCam.aspect=w/h;cam.updateProjectionMatrix();handCam.updateProjectionMatrix()}
addEventListener('resize',size);

/* ---------- Ana döngü ---------- */
const clock=new THREE.Clock();let shN=0;let slow=0,frames=0,ft=0,saveT=0,oncekiHiz=0,inmez=0;const tmpQ=new THREE.Quaternion();
function tick(raw){if(FILM.on)return;const dt=Math.min(raw,.05);time+=dt;U.uT.value=time;if(['play','inspect','focus','beam','pet'].includes(mode)&&!has('won'))G.t+=dt;
 if(!paused&&!busy)for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t-=dt;if(j.t<=0&&(!j.m||mode==j.m&&!mapOn)){jobs.splice(i--,1);j.fn()}}
 for(const c of tufts)c.m.visible=cam.position.distanceTo(c.c)<c.r;
 const pt=day;day=Math.abs(dayTo-day)<.0005?dayTo:day+clamp(dayTo-day,-.035*dt,(has('lit')?.06:.02)*dt);if(pt!==day||!now.dir)setDay(day);
 if(mode=='play'&&!mapOn){move(dt);cur=pick()}else cur=null;
 if(holding){if(holding!==cur&&!(cur&&cur===holding)){unuse()}else holding.hold(dt)}ask();
 $('ask').style.background=holding&&holding.bar?`linear-gradient(90deg,#d8573f ${holding.bar()*100}%,#08283dcc 0)`:'';
 /* kamera */
 const md=paused?back:mode;if(!paused&&mode=='pet')petTick(dt);KAM.b=Math.max(0,KAM.b-dt/KAM.s);
 const por=innerWidth<innerHeight;let fov=opt.goz?por?78:68:por?66:56;
 if(mode=='menu'&&!paused){const a=.62+Math.sin(time*.05)*.12;cam.position.set(-24+Math.sin(time*.07)*5,7.5+Math.sin(time*.1),101);const po=innerWidth<innerHeight;cam.lookAt((po?20:-8)+Math.sin(time*.07)*4,po?6:10,po?38:40);fov=po?64:48}
 else if(mode=='sec'){const u=SEC.u,g=SEC.gx=damp(SEC.gx||0,u=='kiz'?-1:u=='erkek'?1:0,3,dt),d=por?5.3:2.98;cam.position.set(-.56+g*.10+Math.sin(time*.3)*.05,1.27+(por?1.55:1.20)+Math.sin(time*.41)*.02,74.42+d);cam.lookAt(-.05+g*.14,1.27+(por?.72:.93),74.42);fov=por?50:46}
 else if(mode=='end'){SON.t+=dt;const a=time*.035,k=sm(4.5,15,SON.t),y=sm(0,.55,k),w=V(-30+Math.sin(a)*8,8.5,112),n=V(-1.75-SON.t*.03,2.25,79.15+SON.t*.02),l0=V(por?-.05:-.62,por?1.45:1.62,76.9),l1=V(-4+Math.sin(a)*4,11.5,58);cam.position.set(mix(n.x,w.x,k),mix(n.y,w.y+7*Math.sin(Math.PI*y),y),mix(n.z,w.z,k));cam.lookAt(l0.lerp(l1,sm(.02,.75,k)));fov=mix(por?62:46,por?75:52,k)}
 else if(md=='beam'){cam.position.copy(B.pos);cam.rotation.set(B.pitch,B.yaw,0);fov=innerWidth<innerHeight?68:56}
 else if(md=='pet'){petCam(dt);fov=mix(fov,PT.fov,sm(0,1,PT.k))}
 else if(md=='focus'){const f=focus;f.t=Math.min(1,f.t+dt*2.2);const k=sm(0,1,f.t);cam.position.lerpVectors(f.p0,f.pos,k);cam.quaternion.slerpQuaternions(f.q0,f.q,k);$('cur').style.left=f.cx+'px';$('cur').style.top=f.cy+'px';fov=innerWidth<innerHeight?80:52}
 else{if(paused)KAM.b=0;omuzKam(paused?0:dt);if(KAM.b>0){const e=1-sm(0,1,KAM.b);cam.position.lerpVectors(KAM.p0,cam.position,e);cam.quaternion.slerpQuaternions(KAM.q0,cam.quaternion,e)}}
 const fv=mode=='menu'&&!paused||mode=='end'||mode=='sec'||md=='pet'?fov:damp(cam.fov,fov,7,dt);if(Math.abs(fv-cam.fov)>.01){cam.fov=fv;cam.updateProjectionMatrix()}
 sky.position.copy(cam.position);
 /* gölge kamerası */
 {const foc=mode=='menu'&&!paused||mode=='end'&&SON.t>7?V(0,6,46):mode=='beam'?V(-6,0,80):mode=='sec'||mode=='end'?V(0,2,62):V(cam.position.x-Math.sin(P.yaw)*18,cam.position.y,cam.position.z-Math.cos(P.yaw)*18),st=84/1024*4;foc.x=Math.round(foc.x/st)*st;foc.y=Math.round(foc.y/st)*st;foc.z=Math.round(foc.z/st)*st;sun.target.position.copy(foc);sun.position.copy(foc).addScaledVector(now.dir,100)}
 /* elde tutulan */
 if(held){const h=held;h.t+=dt;h.ry=damp(h.ry,h.try,9,dt);h.rx=damp(h.rx,h.trx,9,dt);const e=1-Math.pow(1-clamp(h.t/.45),3),por=innerWidth<innerHeight;h.obj.position.set(0,mix(-.6,.012,e),h.z*(por?1.32:innerHeight<480?.84:1));h.obj.rotation.set(h.rx+Math.sin(time*.9)*.015,h.ry,0,'YXZ');if(h.ses&&mode=='inspect')okuma(h,dt)}
 {const inT=P.tower!=null;if(inT){const a=A0+P.tower+.9;lampIn.position.copy(polar(a,1.9,clamp((P.tower+1)/(TAU*TURN))*TOP+2.6))}else lampIn.position.copy(houseLamp);const up=inT?clamp((P.tower-TAU*2.3)/3):0;lampIn.color.set(0xffc27a).lerp(new THREE.Color(0xffe2b8),up);lampIn.intensity=inT?mix(7,2.6,up)+up*1.6*Math.min(4,flameM.emissiveIntensity):8*(.6+now.lamp*.3)}
 for(const s of glows)s.material.opacity=clamp(.1+day*.6)*clamp(cam.position.distanceTo(s.position)/9-.12);
 /* ev sandığı, kapı, değirmen */
 lid.rotation.x=damp(lid.rotation.x,has('chest')?-1.08:0,2.6,dt);lightDoor.rotation.y=damp(lightDoor.rotation.y,DOOR+(has('door')?-1.9:0),2.4,dt);dials.forEach(d=>d.scale.setScalar(damp(d.scale.x,1,10,dt)));
 if(!holding)capV=damp(capV,0,4,dt);cap.rotation.y+=capV*dt;crank.rotation.y-=capV*dt*3;if(has('wind'))cap.rotation.y+=wrap(windA-cap.rotation.y)*Math.min(1,dt*2);if(holding&&capV>.1&&Math.random()<dt*5)A.hit(220,.1,.3,5);
 sailV=damp(sailV,has('wind')?1:0,.5,dt);sails.rotation.z-=sailV*dt*.95;gFix[0].rotation.z+=sailV*dt*1.4;const gr=has('gearsRun')||has('gears');if(gr)gFix[1].rotation.z+=sailV*dt*1.4;
 loose.forEach(g=>{const p=g.userData.peg,on=p>=0,q=on?pegs[p]:null,t=on?V(q.x,q.y,0):g.userData.home.clone();if(g===sel){t.y+=.12;t.z+=.12}g.position.lerp(t,1-Math.exp(-11*dt));g.rotation.x=damp(g.rotation.x,on?0:-.25,9,dt);if(on&&gr)g.rotation.z+=sailV*dt*1.4*.2/g.userData.r*(p%2?1:-1);g.scale.setScalar(damp(g.scale.x,g===sel?1.12:1,10,dt))});
 {const p=flagGeo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*4.2-time*7)*.12*x)}p.needsUpdate=true;flagGeo.computeVertexNormals()}
 for(const m of windStreaks){const u=m.userData;u.p+=dt*.28;if(u.p>1){u.p=0;u.x=R(-9,9);u.y=R(1.5,9)}const s=(u.p-.5)*-34;m.position.set(S.mill[0]+Math.sin(windA)*s+Math.cos(windA)*u.x,13+u.y+Math.sin(u.p*9)*.3,S.mill[1]+Math.cos(windA)*s-Math.sin(windA)*u.x);m.material.opacity=Math.sin(u.p*Math.PI)*.34}
 /* aynalar, çanlar, istiridye */
 for(const m of mirrors)m.g.rotation.y=damp(m.g.rotation.y,m.rot,9,dt);src.userData.m.rotation.y+=dt;tgt.userData.m.rotation.y+=dt;const mo=has('mirror')||has('mirrorRun');/* kapak kayar, sandığın kenarına yaslanır */{const q=slab.userData.k=damp(slab.userData.k||0,mo?1:0,1.6,dt),e=sm(.35,1,q);slab.position.set(RX+8.4+1.11*Math.min(1,q*1.25),9.95-.30*e,RZ-8);slab.rotation.z=-.75*e}beamM.opacity=.5+Math.sin(time*3)*.08;
 for(const b of bells){b.sw=Math.max(0,b.sw-dt*.75);b.g.rotation.x=Math.sin(time*8)*b.sw*.38;b.m.emissiveIntensity=b.sw*b.sw*1.7}{const o=has('bells')||has('bellsRun');clam.position.y=damp(clam.position.y,COVEF.y+(o?.37:-.75),1.4,dt);bekle.bells.visible=!has('bells');bekle.mirror.visible=!has('mirror');sanIc.not.visible=!(held&&held.ses=='L2');clamTop.rotation.x=damp(clamTop.rotation.x,o?-1.05:0,1.1,dt)}
 for(const k in lensIn){const l=lensIn[k];if(l.userData.pop>0)l.userData.pop=Math.max(0,l.userData.pop-dt*1.6);const s=1-Math.pow(l.userData.pop||0,2);l.scale.setScalar(2.05*Math.max(.01,s))}
 for(const g of gems)if(g.visible){g.rotation.y+=dt;g.position.y+=Math.sin(time*2+g.position.x)*dt*.08}
 /* fener ışığı */
 {const lit=has('lit'),k=damp(cones[0].material.uniforms.a.value,lit?(mode=='beam'?.3:P.tower>TAU*2?.07:.4):0,1.6,dt),bm=mode=='beam'||paused&&back=='beam';if(bm&&!paused)beamTick(dt);const free=time*.32;cones.forEach((c,i)=>{c.visible=lit&&!(bm&&i);c.material.uniforms.a.value=k;c.material.uniforms.f.value=bm?.3:1;if(bm){c.lookAt(B.x,0,B.z);const d=Math.hypot(B.x-LX,B.z-LZ,lampY);c.scale.set(9,9,d)}else{c.rotation.set(0,free+i*Math.PI,0);c.scale.set(8,8,150)}});lampCore.material.opacity=damp(lampCore.material.opacity,lit?(bm?.12:P.tower>TAU*2?.3:1):0,1.5,dt);flameM.emissiveIntensity=damp(flameM.emissiveIntensity,lit?4:windUp*2.6,3,dt);{const f=flameM.emissiveIntensity;flame.visible=f>.03;if(flame.visible){const q=.35+.65*Math.min(1,f/2.2),t=Math.sin(time*11)*.03+Math.sin(time*17.3)*.02;flame.scale.set(q,q*(1.05+t),q)}}spotL.intensity=damp(spotL.intensity,bm?10:0,3,dt);if(bm)spotL.target.position.set(B.x,0,B.z);if(lit)lampG.rotation.y=bm?Math.atan2(B.x-LX,B.z-LZ):free}
 boatsTick(dt);moored.position.y=.05+Math.sin(time*1.2)*.06;moored.rotation.z=Math.sin(time*1.05)*.05;buoys.forEach((b,i)=>{b.position.y=Math.sin(time*1.4+i)*.12;b.rotation.z=Math.sin(time+i*2)*.12});
 if(sky2[0].m.visible)for(const l of sky2){l.y+=dt*l.s*1.15;if(l.y>58)l.y=-2;l.m.position.set(l.x+Math.sin(time*.25+l.p)*3,l.y,l.z);const k=l.y<0?0:clamp(1.3-l.y/50);l.m.children[1].material.opacity=k*.55;l.m.children[0].visible=l.y>0;l.m.rotation.y=time*.3+l.p}
 if(!paused)MAR.tick(dt,P,OY.v>3.6);
 if(!paused){catTick(dt);if(mode=='pet')petHand(dt);if(mode=='sec'||mode=='menu')secTick(dt,mode=='menu');else oyuncuTick(dt)}kisiGor();yakinGolge();catAct.pos.set(K.x,cat.position.y+.3,K.z);catLod();
 /* altyazı */
 $('hud').classList.toggle('sev',mode=='pet');if(!paused&&mode!='end'&&mode!='pet'){subT-=dt;if(subT<=0){const s=subQ.shift(),el=$('sub');if(s){el.textContent='';if(s.who){const b=document.createElement('b');b.textContent=s.who+' · ';el.append(b)}el.append(s.t);el.classList.add('on');subT=s.d}else el.classList.remove('on')}}
 {const sh=1-sm(-2,7,H(cam.position.x,cam.position.z));A.tick(clamp(sh+.15),U.uStar.value,P.tower!=null?.01:.03+clamp(cam.position.y/30)*.06)}
 saveT+=dt;if(saveT>8&&mode=='play'){saveT=0;save()}
 if(YAKIN)YG.uzak=opt.q>1||!!(shN^=1);else{renderer.shadowMap.autoUpdate=opt.q>1;if(opt.q<2&&(shN^=1))renderer.shadowMap.needsUpdate=true}hand.environment=scene.environment;hand.environmentIntensity=.7;composer.render(dt);
 /* yavaş cihazda çözünürlüğü düşür */
 frames++;ft+=raw;if(ft>2.5){const fps=frames/ft;if(fps<38&&scaleQ>.55&&!inmez&&document.hasFocus()){if(++slow>1){/* küçültmek hızlandırmadıysa (ör. telefon 30 kareye sabitse) geri al */if(oncekiHiz&&fps<oncekiHiz*1.08){scaleQ/=.82;inmez=1}else{oncekiHiz=fps;scaleQ*=.82}slow=0;size();composer.render(0)}}else slow=0;frames=ft=0}}
setDay(0);const sv=store.get(KAYIT,null);if(sv&&sv.f){G=Object.assign(blank(),sv);$('fresh').hidden=!has('read');if(has('read'))$('go').textContent='Devam et';if(G.kim)kisiSec(G.kim)}
document.body.classList.toggle('touch',touch);if(touch)$('keys').innerHTML=[['Sol daire','Yürü, sonuna kadar itersen koş'],['Sürükle','Etrafına bak, eldeki nesneyi çevir'],['Kullan','Al, çevir, bırak'],['Harita','Adayı göster'],['II','Duraklat']].map(a=>`<dt>${a[0]}</dt><dd>${a[1]}</dd>`).join('');
apply();day=dayTo;setDay(day);trace();quality();
await progress(.97,'Neredeyse hazır');renderer.compile(scene,cam);tick(.016);await progress(1);
$('load').style.opacity=0;setTimeout(()=>$('load').remove(),850);$('menu').hidden=false;show('mMain');
/* oyun başlasın */
renderer.setAnimationLoop(()=>tick(clock.getDelta()));
</script>
</body>
</html>
