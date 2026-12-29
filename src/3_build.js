/* ---------- Yapılar ---------- */
await progress(.65,'Ev badanalanıyor');
function wall(w,h,holes,d=.3){const s=new THREE.Shape([new THREE.Vector2(-w/2,0),new THREE.Vector2(w/2,0),new THREE.Vector2(w/2,h),new THREE.Vector2(-w/2,h)]);
  for(const[x,y,a,b,arch]of holes){const p=new THREE.Path();p.moveTo(x-a/2,y);p.lineTo(x-a/2,y+b);if(arch)p.absarc(x,y+b,a/2,Math.PI,0,true);else p.lineTo(x+a/2,y+b);p.lineTo(x+a/2,y);p.closePath();s.holes.push(p)}
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:12});g.translate(0,0,-d/2);return g}
const BLUE=0x2f6fb0,WHITE=0xfffaf0,WOODC=0xc09468,DARK=0x7a5436;
function glowSprite(p,size,color=0xffc56b,parent=scene){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowSprite.t??=cardTex((x,n)=>{const g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);for(const[a,o]of[[0,1],[.07,.8],[.16,.4],[.32,.16],[.58,.045],[1,0]])g.addColorStop(a,`rgba(255,255,255,${o})`);x.fillStyle=g;x.fillRect(0,0,n,n)},128),color,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));s.scale.setScalar(size);s.renderOrder=4;s.position.copy(p);parent.add(s);return s}
const glows=[];const lampAt=(p,s=1.6)=>glows.push(glowSprite(p,s));
function lantern(x,y,z){put('metal',cyl(.09,.11,.05,8),x,y,z,{c:0x4a4038});put('glow',cyl(.07,.07,.18,10),x,y+.11,z,{c:0xffb95e});put('metal',new THREE.ConeGeometry(.12,.1,8),x,y+.25,z,{c:0x4a4038});for(let i=0;i<4;i++)put('metal',cyl(.008,.008,.2,4),x+Math.cos(i*1.57)*.09,y+.12,z+Math.sin(i*1.57)*.09,{c:0x4a4038});lampAt(at(x,y+.11,z))}
function pot(x,z,s=1,fl){put('paint',new THREE.LatheGeometry([[0,0],[.16,0],[.24,.32],[.27,.34],[.27,.4],[.22,.4],[.2,.34],[0,.34]].map(a=>new THREE.Vector2(...a)),18),x,0,z,{c:0xc8714a,s});if(fl)flowers.push([...at(x,.55*s,z).toArray(),.42*s,fl])}
const flowers=[];/* x,y,z,r,renk */

/* Ev */
frame(S.house[0],4.6,S.house[1],.6);
{const w=7,d=5.6,h=3;
put('stone',box(w+.8,.5,d+.8),0,-.13,0,{c:0xe9dcc4});floor(0,0,w/2+.4,d/2+.4,.12);floor(1.2,3.6,.9,.6,.04);put('stone',box(1.8,.4,.9),1.2,-.15,3.6,{c:0xe9dcc4});
put('wood',box(w-.4,.04,d-.4),0,.13,0,{c:0xd9a877});
put('plaster',wall(w,h,[[1.2,.001,1.15,1.75,1],[-1.7,1,1.1,1.1]]),0,.12,d/2);put('plaster',wall(w,h,[]),0,.12,-d/2);
put('plaster',wall(d,h,[[0,1,1.1,1.1]]),w/2-.15,.12,0,{ry:Math.PI/2});put('plaster',wall(d,h,[[.3,1,1.1,1.1]]),-w/2+.15,.12,0,{ry:Math.PI/2});
put('plaster',box(w+.1,.3,d+.4),0,h+.25,0);for(const[a,b,x,z]of[[w+.1,.24,0,d/2+.08],[w+.1,.24,0,-d/2-.08],[.24,d+.4,w/2-.07,0],[.24,d+.4,-w/2+.07,0]])put('plaster',box(a,.35,b),x,h+.55,z);
for(let i=0;i<8;i++)put('wood',box(.14,.16,d-.2),-3+i*.86,h+.03,0,{c:DARK});
put('plaster',box(3,2.1,2.7),-1.9,h+1.4,-1.25);put('plaster',box(3.2,.2,2.9),-1.9,h+2.5,-1.25);put('paint',box(.8,1.1,.08),-1.7,h+1.55,.12,{c:BLUE});
put('plaster',new THREE.LatheGeometry([[.3,0],[.3,.7],[.42,.75],[.42,.85],[.1,1.1],[0,1.12]].map(a=>new THREE.Vector2(...a)),16),2.5,h+.6,-1.9);
const win=(x,z,r,s=1)=>{const f={...F};const[a,b]=toW(x,z);F={x:a,y:F.y,z:b,r:F.r+r};for(const[q,e,X,Y]of[[1.2,.08,0,1.12],[1.2,.08,0,2.24],[.08,1.2,-.56,1.68],[.08,1.2,.56,1.68],[.04,1.1,0,1.68],[1.1,.04,0,1.68]])put('paint',box(q,e,.12),X,Y,0,{c:BLUE});
 for(const k of[-1,1]){put('paint',box(.55,1.14,.05),k*.87,1.68,.2,{c:BLUE});for(let i=0;i<7;i++)put('paint',box(.43,.05,.03),k*.87,1.25+i*.145,.235,{c:0x4a8acb,rx:.5})}put('stone',box(1.5,.07,.35),0,1.06,.18,{c:0xffffff});put('glass',box(1.1,1.1,.02),0,1.68,0);F=f};
win(-1.7,d/2,0);win(w/2-.15,0,Math.PI/2);win(-w/2+.15,-.3,-Math.PI/2);
put('paint',wall(1.35,2.42,[[0,.002,1.12,1.78,1]],.12),1.2,.12,d/2+.12,{c:BLUE});
{const f={...F};const[a,b]=toW(.62,d/2-.1);F={x:a,y:F.y,z:b,r:F.r+1.75};put('paint',box(1.1,2.2,.07),.55,1.24,0,{c:BLUE});for(const y of[.75,1.75])put('paint',box(.8,.75,.03),.55,y,-.045,{c:0x4a8acb});put('metal',ball(.045),.98,1.2,-.08,{c:0xe0b050});F=f}
colBox(-1.45,d/2,2.05,.15);colBox(2.65,d/2,.85,.15);colBox(0,-d/2,w/2,.15);colBox(w/2-.15,0,.15,d/2);colBox(-w/2+.15,0,.15,d/2);
/* çardak */
for(const x of[-3.1,-.2,3.1]){put('wood',cyl(.07,.08,2.6,8),x,1.3,5.2,{c:0xe8dcc8});colCyl(x,5.2,.12)}put('wood',box(6.6,.12,.14),0,2.62,5.2,{c:0xe8dcc8});for(let i=0;i<9;i++)put('wood',box(.08,.1,2.7),-3.1+i*.775,2.72,4.1,{c:0xe8dcc8});
flowers.push(...[[-2.9,2.8,4.9,.75],[-2.1,2.95,4.4,.7],[-3.2,2.1,5.2,.5],[-1.2,2.95,3.6,.62],[-3.1,1.3,5.25,.4],[-.4,3,3.2,.55],[3,2.85,5,.5]].map(a=>[...at(a[0],a[1],a[2]).toArray(),a[3],0]));
put('wood',box(1.9,.07,.45),-1.9,.5,3.45,{c:0x6aa0d0});for(const x of[-2.7,-1.1])put('wood',box(.08,.5,.4),x,.25,3.45,{c:0x6aa0d0});put('wood',box(1.9,.35,.05),-1.9,.85,3.22,{c:0x6aa0d0});colBox(-1.9,3.4,.95,.3);
pot(2.3,3.5,1.1,1);pot(2.95,3.6,.8,2);pot(.1,3.45,.9,3);pot(-.4,3.65,.7,1);lantern(1.2,2.75,3.35);
/* içerisi */
put('cloth',box(2.5,.015,1.7),.4,.16,.4,{c:0xb8483a});put('cloth',box(2.2,.017,1.4),.4,.16,.4,{c:0xe8c890});put('cloth',box(1.7,.019,.95),.4,.16,.4,{c:0x3a6a94});
put('wood',box(1.5,.07,.85),2.3,.9,-1.9,{c:WOODC});for(const a of[-.65,.65])for(const b of[-.33,.33])put('wood',box(.07,.78,.07),2.3+a,.5,-1.9+b,{c:WOODC});colBox(2.3,-1.9,.8,.48);
lantern(2.75,.95,-2.05);put('paint',cyl(.05,.035,.09,14),1.95,.98,-1.75,{c:WHITE});put('paint',cyl(.09,.07,.015,16),1.95,.94,-1.75,{c:WHITE});for(let i=0;i<4;i++)put('paint',box(.3,.045,.21),2.35,.96+i*.046,-2.05,{c:[0x2f5d7a,0xb0563c,0xd9b056,0x51704a][i],ry:i*.17});
put('wood',box(.5,.05,.5),1.9,.55,-1,{c:WOODC});for(const a of[-.2,.2])for(const b of[-.2,.2])put('wood',box(.05,.42,.05),1.9+a,.34,-1+b,{c:WOODC});put('wood',box(.5,.55,.05),1.9,.85,-.77,{c:WOODC});colBox(1.9,-1,.27,.27);
put('wood',box(1.1,.35,2.1),-2.65,.4,1.3,{c:DARK});put('cloth',box(1.04,.18,2),-2.65,.64,1.3,{c:0xf3e8d2});put('cloth',box(1.12,.1,1.3),-2.65,.72,1.65,{c:0x4c86a8});put('cloth',box(1.13,.105,.2),-2.65,.72,1.2,{c:0xe9b64f});put('cloth',box(.8,.16,.4),-2.65,.8,.55,{c:0xffffff});colBox(-2.65,1.3,.6,1.08);
for(const y of[1.6,2.1]){put('wood',box(1.6,.05,.3),1.9,y,-2.48,{c:WOODC});for(let i=0;i<9;i++){const hh=R(.2,.32);if(y>2||i<5)put('paint',box(R(.04,.08),hh,.2),1.25+i*.11,y+.03+hh/2,-2.48,{c:[0x2f5d7a,0xb0563c,0xd9b056,0x51704a,0x7c4d6e][i%5],rz:R(-.06,.06)});}}
put('paint',cyl(.07,.1,.24,14),2.35,1.75,-2.48,{c:0x3f8f98});put('paint',ball(.09),2.6,1.72,-2.48,{c:0xd98a52});
put('wood',box(1.5,.5,.62),-1.4,.38,-2.25,{c:WOODC});colBox(-1.4,-2.2,.78,.36);
lampAt(at(0,2.35,0),1);put('metal',cyl(.012,.012,.7,5),0,2.75,0,{c:0x4a4038});lantern(0,2.12,0)}
const houseLamp=at(0,2.2,0);

/* İskele ve kayık */
frame(0,0,0);
{for(let i=0;i<62;i++)put('wood',box(3,.09,.31),0,1.22+R(-.01,.01),56+i*.34,{c:C(0xd2b48a).multiplyScalar(R(.82,1.08)),ry:R(-.012,.012)});
for(let i=0;i<8;i++)for(const x of[-1.35,1.35]){const b=i%2;put('wood',cyl(.13,.15,b?5.2:4,9),x,b?-.2:-.82,58+i*2.6,{c:0x9a7b5c});if(b)put('cloth',cyl(.17,.17,.16,10),x,2,58+i*2.6,{c:0xf1e4c6})}
for(let i=0;i<4;i++)for(const x of[-1.35,1.35]){const c=new THREE.CatmullRomCurve3([V(x,2,60.6+i*5.2),V(x,1.62,63.2+i*5.2),V(x,2,65.8+i*5.2)]);if(i<3)put('cloth',new THREE.TubeGeometry(c,10,.028,5),0,0,0,{c:0xe8d8b4})}
floor(0,66.5,1.5,10.7,1.27);lantern(-1.35,2.42,76.2);lantern(1.35,2.42,65.8);lantern(1.35,2.42,76.2);
put('wood',box(.8,.55,.6),-.85,1.54,71.6,{c:WOODC,ry:.2});put('wood',box(.84,.05,.64),-.85,1.84,71.6,{c:DARK,ry:.2});colBox(-.85,71.6,.42,.34,.2);
put('wood',box(.6,.5,.6),.95,1.52,63,{c:WOODC,ry:-.3});colBox(.95,63,.34,.34,-.3);for(let i=0;i<14;i++)put('paint',ball(.055,8,6),.95+R(-.2,.2),1.8+R(0,.04),63+R(-.2,.2),{c:i%3?0xf0a030:0xf6c04a});
put('cloth',new THREE.TorusGeometry(.24,.05,7,24),.98,1.31,72.3,{rx:1.57,c:0xe8d8b4});put('cloth',new THREE.TorusGeometry(.24,.05,7,24),1.0,1.39,72.32,{rx:1.57,c:0xe8d8b4});
put('wood',cyl(.06,.07,2.2,8),2.6,H(2.6,55.5)+1,55.5,{c:DARK});for(const[t,y,r]of[[0,1.75,.3],[1,1.4,-.5]])put('wood',box(.9,.24,.05),2.6,H(2.6,55.5)+y,55.5,{ry:r,c:t?0xd9e8f0:0xf3dcae})}
function boat(hull,trim,cabin=true){const k=kit(),n=22,m=12,p=[],ix=[],L=3.1;for(let i=0;i<=n;i++){const t=i/n*2-1,w=1.08*Math.pow(1-Math.pow(Math.abs(t),2.6),.62)+.02,top=.62+.5*t*t+(t>0?.2*t*t*t:0),kl=-.42+.5*Math.pow(Math.abs(t),4);for(let j=0;j<=m;j++){const a=j/m*Math.PI,cx=-Math.cos(a),f=Math.pow(Math.sin(a),.55);p.push(cx*w*(1-.12*f),mix(top,kl,f),t*L)}}
for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
const o=(c,x={})=>({to:k,c,...x});put('cloth',g,0,0,0,o(hull));put('cloth',g,0,.012,0,o(0xf6ead2,{s:[.93,.97,.96]}));
for(const s of[0,m]){const c=new THREE.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>V(...p.slice((i*(m+1)+s)*3,(i*(m+1)+s)*3+3))));put('paint',new THREE.TubeGeometry(c,30,.055,6),0,0,0,o(trim))}
put('wood',box(1.75,.05,4.2),0,.22,0,o(0xcda878));for(const z of[-1.5,1.4])put('wood',box(1.9,.06,.34),0,.55,z,o(0xcda878));
if(cabin){put('paint',box(1.15,1.05,1.25),0,.78,-.5,o(0xfff6e6));put('paint',box(1.4,.09,1.6),0,1.34,-.5,o(trim));for(const s of[-1,1])put('glow',box(.03,.36,.62),s*.585,.95,-.5,o(0xffb95e));put('glow',box(.62,.34,.03),0,.98,.135,o(0xffb95e));put('wood',cyl(.04,.055,2.7,8),0,1.7,.75,o(DARK));put('wood',cyl(.025,.03,2,6),0,2.1,-.05,o(DARK,{rx:1.1}));
put('metal',cyl(.09,.09,.06,8),0,3.05,.75,o(0x4a4038));put('glow',ball(.1),0,3.16,.75,o(0xffb95e));const c=new THREE.CatmullRomCurve3([V(0,3.05,.75),V(0,1.9,2),V(0,1.35,3)]);put('cloth',new THREE.TubeGeometry(c,10,.012,4),0,0,0,o(0xe8d8b4));for(let i=0;i<5;i++)put('cloth',new THREE.ConeGeometry(.1,.2,3),0,2.6-i*.3,1.15+i*.36,o([hull,0xffd36b,0xffffff][i%3],{rx:Math.PI}))}
else{for(const s of[-1,1])put('wood',cyl(.028,.028,2.6,6),s*.35,.66,.1,o(0xe0bd8a,{rx:1.55,ry:s*.08}))}
const G=build(k);return G}
const moored=boat(0xf2f4ee,0x2f7fb8,false);moored.position.set(3,.05,72);moored.rotation.y=.12;

/* Yel değirmeni */
await progress(.72,'Değirmen kuruluyor');
const MILL_FRONT=.95;frame(S.mill[0],13,S.mill[1],MILL_FRONT);
const cap=new THREE.Group(),sails=new THREE.Group();let windA=-2.2;/* rüzgârın geldiği yön (x=sin,z=cos) */
{put('stone',cyl(3.05,3.3,.6,36),0,.1,0,{c:0xe9dcc4});const pr=[[2.75,.3],[2.6,2.5],[2.45,5],[2.35,6.3],[2.5,6.35],[2.5,6.55],[2.3,6.55]];put('plaster',new THREE.LatheGeometry(pr.map(a=>new THREE.Vector2(...a)),44));colCyl(0,0,3.15);
put('paint',box(1.1,2.1,.14),0,1.4,2.62,{c:BLUE});put('stone',wall(1.55,2.5,[[0,.002,1.12,2.1]],.3),0,.35,2.6,{c:0xffffff});for(const y of[.9,1.9])put('paint',box(.8,.7,.04),0,y,2.7,{c:0x4a8acb});
for(const[a,y]of[[.9,3.6],[-1,4.2],[2.6,3.4],[-2.4,4]]){const r=2.52;put('paint',box(.6,.75,.12),Math.sin(a)*r,y,Math.cos(a)*r,{ry:a,c:BLUE});put('glow',box(.46,.6,.13),Math.sin(a)*r,y,Math.cos(a)*r,{ry:a,c:0xe09a4a})}
const k=kit(),o=(c,x={})=>({to:k,c,...x});put('thatch',new THREE.LatheGeometry([[2.75,-.1],[2.7,.15],[1.6,1.35],[.5,2.25],[0,2.4]].map(a=>new THREE.Vector2(...a)),40),0,0,0,o(0xd8b67c));put('wood',cyl(.17,.17,2.2,12),0,.72,2.5,o(DARK,{rx:Math.PI/2}));build(k,cap);
const s=kit(),q=(c,x={})=>({to:s,c,...x});put('wood',cyl(.34,.34,.4,16),0,0,0,q(DARK,{rx:Math.PI/2}));for(let i=0;i<8;i++){const a=i*TAU/8,dx=Math.cos(a),dy=Math.sin(a);put('wood',cyl(.045,.07,4.5,7),dx*2.25,dy*2.25,0,q(0xb98d62,{rz:a-Math.PI/2}));const b=a+TAU/8*.72,g=new THREE.BufferGeometry(),P=(r,an,z)=>[Math.cos(an)*r,Math.sin(an)*r,z];g.setAttribute('position',new THREE.Float32BufferAttribute([...P(1,a,.03),...P(4.3,a,.03),...P(2.3,b,.32)],3));g.computeVertexNormals();put('cloth',g,0,0,0,q(0xfff3da));put('cloth',cyl(.014,.014,3.35,4),...[Math.cos(a+TAU/16)*4.1,Math.sin(a+TAU/16)*4.1,.02],q(0xe8d8b4,{rz:a+TAU/16}))}
build(s,sails);sails.position.set(0,.72,3.55);cap.add(sails);cap.position.set(S.mill[0],13+6.6,S.mill[1]);scene.add(cap);cap.rotation.y=windA+2.35;
/* çıkrık */
put('wood',cyl(.12,.14,.92,10),3.4,.46,2.6,{c:DARK});colCyl(3.4,2.6,.35);put('stone',cyl(.5,.6,.3,14),3.4,.1,2.6);
pot(-1.3,3.2,1.1,1);pot(1.25,3.15,.9,2);lantern(1.05,2.3,2.78);
/* bayrak direği */
put('wood',cyl(.05,.07,4.6,8),6.4,2.2,-1,{c:0xf0e4cc});put('metal',ball(.09),6.4,4.55,-1,{c:0xe0b050})}
const crank=new THREE.Group();{const k=kit();for(let i=0;i<6;i++)put('wood',cyl(.035,.035,1.3,7),0,0,0,{to:k,c:WOODC,rx:Math.PI/2,ry:i*Math.PI/6});put('wood',new THREE.TorusGeometry(.62,.045,8,30),0,0,0,{to:k,c:DARK,rx:Math.PI/2});build(k,crank);crank.position.copy(at(3.4,.96,2.6));scene.add(crank)}
const flagGeo=new THREE.PlaneGeometry(1.7,.95,16,6);flagGeo.translate(.85,0,0);const flag=new THREE.Mesh(flagGeo,new THREE.MeshStandardMaterial({color:0xff7a59,side:2,roughness:1}));flag.castShadow=true;flag.position.copy(at(6.4,3.95,-1));flag.rotation.y=windA+Math.PI/2;/* yönü aşağıda ayarlanır */scene.add(flag);
/* zeytinyağı presi: dişli panosu */
const GP={x:-3.9,z:2.3,r:-.5};
{const f={...F};const[a,b]=toW(GP.x,GP.z);F={x:a,y:13,z:b,r:F.r+GP.r};GP.F={...F};put('wood',box(2.7,1.5,.1),0,1.45,-.12,{c:0xb98d62});for(const x of[-1.42,1.42]){put('wood',box(.14,2.5,.16),x,1.1,-.12,{c:DARK})}put('thatch',box(3.3,.09,1),0,2.45,.1,{rx:.25,c:0xd8b67c});put('wood',box(2.7,.08,.42),0,.62,.12,{c:DARK});put('stone',cyl(.55,.6,.75,20),2.15,.35,.1,{c:0xf0e6d0});put('wood',cyl(.4,.4,.3,16),2.15,.86,.1,{c:DARK});put('metal',cyl(.05,.05,1.1,8),2.15,1.4,.1,{c:0x8a8078});colBox(.3,0,2.2,.5);F=f}

/* Antik kalıntı */
await progress(.78,'Sütunlar dikiliyor');
frame(S.ruin[0],9,S.ruin[1]);
function column(x,z,h,top=true){const s=new THREE.Shape();for(let i=0;i<=96;i++){const a=i/96*TAU,r=.36-.035*Math.pow(Math.abs(Math.cos(a*8)),.6);i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(r,0)}const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,steps:1});g.rotateX(-Math.PI/2);put('marble',g,x,.35,z,{c:0xfff4e0});put('marble',box(1.05,.22,1.05),x,.1,z,{c:0xf3e6cf});put('marble',cyl(.42,.48,.18,24),x,.28,z,{c:0xf3e6cf});if(top){put('marble',cyl(.55,.36,.26,24),x,h+.46,z,{c:0xfff4e0});put('marble',box(1.12,.2,1.12),x,h+.68,z,{c:0xfff4e0})}colCyl(x,z,.52)}
{for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if(hash(i+9,j+4)>.13)put('marble',box(1.92,.2,1.92),i*2,-.05+hash(i,j)*.05,j*2,{c:C(0xf0e0c4).multiplyScalar(.86+hash(j,i)*.16),ry:(hash(i,j+3)-.5)*.03});
for(const x of[-10.5,-7,-3.5,0,3.5,7,10.5])column(x,-11,x==3.5||x==10.5?2.6:4.6,!(x==3.5||x==10.5));for(const z of[-7,-3,1])column(-11.3,z,z==1?1.7:4.6,z!=1);column(11.3,-2.5,3.4,false);column(11.3,3,4.6);
put('marble',box(8.4,.55,1),-7,5.6,-11,{c:0xfff4e0});put('marble',box(8.7,.16,1.2),-7,5.95,-11,{c:0xf3e6cf});put('marble',box(.95,.5,5.2),-11.3,5.6,-5,{c:0xfff4e0});
const g=cyl(.36,.36,2.6,24);put('marble',g,8.2,.4,7.6,{rz:Math.PI/2,ry:.7,c:0xf3e6cf});colBox(8.2,7.6,1.3,.4,.7);put('marble',box(1.1,.5,1.1),-8.6,.2,9.2,{ry:.5,rz:.15,c:0xf3e6cf});colBox(-8.6,9.2,.55,.55,.5);
for(const[x,z]of[[-10,10.6],[9.6,-9.4],[10.3,9.8]])pot(x,z,1.2,1);
/* taş sandık */
/* taş sandık: içi oyuk */for(const s of[-.66,.66]){put('marble',box(1.5,.9,.18),8.4,.4,-8+s,{c:0xf3e6cf});put('marble',box(.18,.9,1.14),8.4+s,.4,-8,{c:0xf3e6cf})}put('marble',box(1.14,.5,1.14),8.4,.22,-8,{c:0xd9c9ac});colBox(8.4,-8,.78,.78);lantern(-4,.1,9.6);lantern(4,.1,9.6)}

/* Koy: çanlar */
frame(S.cove[0],1.35,S.cove[1],-.75);
{for(const x of[-2.7,2.7]){put('wood',cyl(.11,.17,3.2,9),x,1.4,0,{c:0xd8cdb8,rz:x>0?.06:-.06});colCyl(x,0,.25)}put('wood',cyl(.1,.12,6.3,9),0,2.9,0,{c:0xd8cdb8,rz:Math.PI/2+.015});lantern(-2.7,3.05,0);
put('stone',cyl(.5,.68,.75,12),-3.9,.3,1.6,{c:0xe9dcc4});colCyl(-3.9,1.6,.65);
for(let i=0;i<26;i++){const x=R(-7,7),z=R(-5,6);put('paint',new THREE.SphereGeometry(R(.04,.09),8,6,0,TAU,0,1.6),x,.02,z,{s:[1,.5,1.2],ry:R(0,6),c:[0xffe6d0,0xf6b8a0,0xffffff,0xe8c8e0][i%4]})}
put('wood',cyl(.14,.2,3,9),4.8,.15,3.2,{rz:1.5,ry:.5,c:0xd8cdb8})}
const COVEF={...F};

/* Deniz feneri */
await progress(.84,'Fener yükseliyor');
const LX=S.light[0],LZ=S.light[1],LY=12.15,PITCH=4.6,TURN=3,TOP=PITCH*TURN,DOOR=Math.atan2(-6,1.2),A0=DOOR+.75;/* açı: x=sin, z=cos */
frame(LX,LY,LZ);
const polar=(a,r,y=0)=>V(LX+Math.sin(a)*r,LY+y,LZ+Math.cos(a)*r);
{const dw=.2,RED=0xd8573f;
put('stone',cyl(4.7,5,.7,48),0,-.3,0,{c:0xe9dcc4});floors.push({x:LX,z:LZ,hx:3.4,hz:3.4,r:0,y:LY+.05},{x:LX,z:LZ,hx:3.4,hz:3.4,r:Math.PI/4,y:LY+.05});
put('plaster',cyl(3.68,3.7,2.4,60,true,DOOR+dw,TAU-dw*2),0,1.2,0);
const ring=(y0,y1,r0,r1,c)=>put('plaster',cyl(r1,r0,y1-y0,60,true),0,(y0+y1)/2,0,{c});ring(2.4,3.6,3.68,3.64,0xffffff);ring(3.6,6.4,3.64,3.55,RED);ring(6.4,9.2,3.55,3.45,0xffffff);ring(9.2,12,3.45,3.36,RED);ring(12,TOP-.1,3.36,3.3,0xffffff);
const flip=g=>{const p=g.toNonIndexed(),a=p.attributes;for(const n in a){const k=a[n],s=k.itemSize;for(let i=0;i<k.count;i+=3)for(let j=0;j<s;j++){const u=k.array[(i+1)*s+j];k.array[(i+1)*s+j]=k.array[(i+2)*s+j];k.array[(i+2)*s+j]=u}}for(let i=0;i<a.normal.array.length;i++)a.normal.array[i]*=-1;return p};
put('plaster',flip(cyl(3.1,3.1,2.4,48,true,DOOR+dw,TAU-dw*2)),0,1.2,0);put('plaster',flip(cyl(3.1,3.1,TOP-2.4,48,true)),0,(TOP+2.4)/2,0,{c:0xfff0d8});
{const f={...F};F={x:LX,y:LY,z:LZ,r:DOOR};for(const s of[-1,1])put('stone',box(.18,2.5,.85),s*.75,1.25,3.42,{c:0xffffff});put('stone',box(1.7,.25,.9),0,2.5,3.42,{c:0xffffff});put('stone',box(1.6,.12,.8),0,0,3.5,{c:0xe9dcc4});put('stone',box(1.8,.3,.8),0,-.12,4.9,{c:0xe9dcc4});floor(0,4.5,.9,1,.03);lantern(1.15,1.9,3.85);pot(1.6,4.4,1,2);pot(-1.6,4.4,1,1);F=f}
put('marble',cyl(3.1,3.1,.1,48),0,0,0,{c:0xe8d4b4});put('stone',cyl(.82,.86,TOP,28),0,TOP/2,0,{c:0xf6ead4});
const ns=66,da=TAU*TURN/ns;for(let i=0;i<ns;i++){const a=A0+da*(i+.5),s=new THREE.Shape();s.absarc(0,0,3.12,-da*.56,da*.56);s.absarc(0,0,.78,da*.56,-da*.56,true);const g=new THREE.ExtrudeGeometry(s,{depth:.13,bevelEnabled:false,curveSegments:4});g.rotateX(-Math.PI/2);g.rotateY(-Math.PI/2);/* +x -> +z */put('wood',g,0,(i+1)*TOP/ns-.13,0,{ry:a,c:C(0xc99c6c).multiplyScalar(R(.88,1.06))})}
{const pts=[];for(let i=0;i<=90;i++){const a=A0+TAU*TURN*i/90;pts.push(V(Math.sin(a)*3,i/90*TOP+.95,Math.cos(a)*3))}put('metal',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),200,.03,6),0,0,0,{c:0xd8a850})}
for(let i=0;i<4;i++){const a=A0+1.8+i*4.1,y=3+i*2.9;for(const[r,z]of[[3.62,0],[3.06,0]])put('glow',box(.55,.9,.1),Math.sin(a)*r,y,Math.cos(a)*r,{ry:a,c:0xe09a4a});put('paint',box(.75,1.1,.1),Math.sin(a)*3.59,y,Math.cos(a)*3.59,{ry:a,c:BLUE})}
/* üst kat */
const openA=2.75,fs=A0,fl=TAU-openA;{const s=new THREE.Shape();s.absarc(0,0,3.06,0,fl);s.absarc(0,0,.7,fl,0,true);const g=new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false,curveSegments:40});g.rotateX(Math.PI/2);put('wood',g,0,TOP,0,{ry:0,c:0xd9b184});const p=bins.wood.at(-1).attributes.position,nn=bins.wood.at(-1).attributes.normal;
 /* (cos a, sin a) -> (sin a', cos a') için x/z takası */const f=bins.wood.pop();const P=f.attributes.position,Q=f.attributes.normal;for(const at of[P,Q])for(let i=0;i<at.count;i++){const X=at===P?at.getX(i)-LX:at.getX(i),Z=at===P?at.getZ(i)-LZ:at.getZ(i),ca=Math.cos(fs),sa=Math.sin(fs);/* X=cos,Z=sin */const nx=X*sa+Z*ca,nz=X*ca-Z*sa;at.setX(i,at===P?nx+LX:nx);at.setZ(i,at===P?nz+LZ:nz)}
 for(const k of Object.keys(f.attributes)){const a=f.attributes[k],s2=a.itemSize;for(let i=0;i<a.count;i+=3)for(let j=0;j<s2;j++){const u=a.array[(i+1)*s2+j];a.array[(i+1)*s2+j]=a.array[(i+2)*s2+j];a.array[(i+2)*s2+j]=u}}bins.wood.push(f)}
{const s=new THREE.Shape();s.absarc(0,0,4.35,0,TAU);const h=new THREE.Path();h.absarc(0,0,3.05,0,TAU,true);s.holes.push(h);const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:48});g.rotateX(Math.PI/2);put('stone',g,0,TOP-.005,0,{c:0xf6ead4})}
put('plaster',cyl(3.2,3.1,.75,48,true),0,TOP+.37,0);put('plaster',flip(cyl(3.02,3.02,.75,48,true)),0,TOP+.37,0);put('wood',new THREE.TorusGeometry(3.08,.1,8,60),0,TOP+.77,0,{rx:Math.PI/2,c:RED});
for(let i=0;i<12;i++){const a=i*TAU/12;put('paint',cyl(.045,.045,2.3,7),Math.sin(a)*3.05,TOP+1.9,Math.cos(a)*3.05,{c:RED})}put('paint',new THREE.TorusGeometry(3.05,.06,8,60),0,TOP+3.05,0,{rx:Math.PI/2,c:RED});
put('paint',new THREE.LatheGeometry([[3.45,3],[3.4,3.15],[2.7,3.95],[1.5,4.7],[.5,5.1],[.35,5.4],[.5,5.6],[.3,5.85],[0,5.9]].map(a=>new THREE.Vector2(...a)),48),0,TOP,0,{c:RED});put('paint',flip(cyl(.2,3.35,.9,40,true)),0,TOP+3.5,0,{c:0xffe9c8});put('metal',cyl(.03,.03,1.4,6),0,TOP+6.5,0,{c:0x6a5a4a});
for(let i=0;i<24;i++){const a=i*TAU/24;put('metal',cyl(.025,.025,1.05,6),Math.sin(a)*4.2,TOP+.52,Math.cos(a)*4.2,{c:0xf6ead4})}for(const y of[.55,1.05])put('metal',new THREE.TorusGeometry(4.2,.03,6,72),0,TOP+y,0,{rx:Math.PI/2,c:0xf6ead4});
put('glass',cyl(3.03,3.03,2.25,48,true),0,TOP+1.9,0);
/* merdiven boşluğu korkuluğu */
{const pts=[];for(let i=0;i<=20;i++){const a=A0-openA*i/20;pts.push(V(Math.sin(a)*1.15,TOP+.95,Math.cos(a)*1.15))}for(const e of[A0+fl]){for(let r=1.1;r<3;r+=.3)put('metal',cyl(.018,.018,.95,5),Math.sin(e)*r,TOP+.47,Math.cos(e)*r,{c:0xd8a850});put('metal',cyl(.03,.03,2,6),Math.sin(e)*2,TOP+.95,Math.cos(e)*2,{rx:Math.PI/2,ry:e,c:0xd8a850})}}
/* mercek ayağı */
put('metal',cyl(.55,.8,.55,24),0,TOP+.27,0,{c:0xc79a4c});put('metal',cyl(.62,.55,.08,24),0,TOP+.58,0,{c:0xe0b050});put('metal',cyl(.13,.2,.34,18),0,TOP+.78,0,{c:0xe0b050});put('metal',new THREE.TorusGeometry(.16,.02,8,24),0,TOP+.95,0,{rx:Math.PI/2,c:0xc79a4c});for(const s of[-1,1])put('metal',box(.07,2,.07),Math.sin(A0+1.2+s*1.57)*.72,TOP+1.5,Math.cos(A0+1.2+s*1.57)*.72,{c:0xc79a4c})}
const lightDoor=new THREE.Group();{const k=kit();put('paint',box(1.36,2.38,.1),.68,1.2,0,{to:k,c:BLUE});for(const y of[.7,1.7])put('paint',box(1,.75,.03),.68,y,.06,{to:k,c:0x4a8acb});put('metal',ball(.06),1.2,1.15,.1,{to:k,c:0xe0b050});build(k,lightDoor);const p=polar(DOOR,3.62);lightDoor.position.set(p.x-Math.cos(DOOR)*.68,LY+.04,p.z+Math.sin(DOOR)*.68);lightDoor.rotation.y=DOOR;scene.add(lightDoor)}

/* Çiçekler: begonvil ve saksılar */
{const t=[['#e23f8f','#f06aa8','#c62a78','#6f9a4c'],['#ff6a4d','#ff8f6a','#7a9f4e','#e84a36'],['#f8f4ff','#c9b4f2','#7a9f4e','#9a7ae0'],['#5f8f48','#7aa85a','#4c7a3c','#8ab868']];
for(const[x,y,z,r]of flowers)KUTU.push(new THREE.Box3(V(x-r,y-r,z-r),V(x+r,y+r,z+r)));t.forEach((c,i)=>{const b=flowers.filter(f=>f[4]==i).map(f=>[f[0],f[1],f[2],f[3],.85]);if(!b.length)return;const m=new THREE.Mesh(cloud(b,i?130:90,i?.26:.42),new THREE.MeshStandardMaterial({map:leafTex(c,120,15,8),alphaTest:.45,side:2,roughness:.9}));m.castShadow=m.receiveShadow=true;scene.add(m)})}
