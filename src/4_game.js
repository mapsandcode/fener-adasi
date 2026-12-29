/* ---------- Ses: müzik ve efektler kodla üretilir; dedenin sesi, miyav ve martılar kayıttan ---------- */
const A={ctx:null,start(){if(this.ctx){this.ctx.resume();return}const x=this.ctx=new(window.AudioContext||webkitAudioContext)();this.m=x.createGain();this.s=x.createGain();const c=x.createDynamicsCompressor();this.m.connect(c);this.s.connect(c);const o=x.createGain();o.gain.value=1.75;c.connect(o);o.connect(x.destination);
 const len=x.sampleRate*4,b=this.nb=x.createBuffer(1,len,x.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
 const rv=x.createConvolver(),rb=x.createBuffer(2,x.sampleRate*2.6,x.sampleRate);for(let c=0;c<2;c++){const q=rb.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,2.6)}rv.buffer=rb;const rg=x.createGain();rg.gain.value=.35;rv.connect(rg);rg.connect(this.m);const r2=x.createGain();r2.gain.value=.25;rv.connect(r2);r2.connect(this.s);this.rv=rv;
 this.o0=x.createGain();this.o0.connect(x.destination);this.yukle();this.sea=this.loop(420,.5,'lowpass');this.wind=this.loop(700,.05,'bandpass');this.vol();this.next=x.currentTime+1;this.bar=0},
 loop(f,g,t){const x=this.ctx,n=x.createBufferSource(),q=x.createBiquadFilter(),a=x.createGain();n.buffer=this.nb;n.loop=true;q.type=t;q.frequency.value=f;a.gain.value=0;n.connect(q);q.connect(a);a.connect(this.s);n.start();return a},
 vol(){if(!this.ctx)return;const t=this.ctx.currentTime,k=this.o?1:0;this.m.gain.setTargetAtTime(opt.mus*1.15*(k?.3:1),t,k?.25:.7);this.s.gain.setTargetAtTime(opt.sfx*(k?.55:1),t,k?.25:.7);this.o0.gain.setTargetAtTime(opt.ses,t,.03)},
 /* kayıtlar arkada iner; inmezse oyun sessizce sürer */
 buf:{},async yukle(){for(const k of['L1','miyav','S1','L2','marti','L3'])for(let i=0;i<3;i++)try{const r=await fetch(`ses/${k}.mp3`);if(!r.ok)throw r.status;this.buf[k]=await this.ctx.decodeAudioData(await r.arrayBuffer());break}catch{await new Promise(r=>setTimeout(r,900))}},
 /* dedenin sesi: o={k: kayıt, t0: başlangıç anı} */
 o:null,oku(k,from=0){const b=this.buf[k];if(!this.ctx||!b)return false;this.sus(.05);const x=this.ctx,n=x.createBufferSource(),g=x.createGain(),w=x.createGain();n.buffer=b;w.gain.value=.10;n.connect(g);g.connect(this.o0);g.connect(w);w.connect(this.rv);g.gain.setValueAtTime(0,x.currentTime);g.gain.linearRampToValueAtTime(1,x.currentTime+.06);n.start(0,Math.max(0,from));const o=this.o={k,n,g,t0:x.currentTime-Math.max(0,from)};n.onended=()=>{if(this.o===o){this.o=null;this.vol()}};this.vol();return true},
 an(){return this.o?this.ctx.currentTime-this.o.t0-(this.ctx.outputLatency||0):-1},
 sus(d=.3){const o=this.o;if(!o)return-1;const t=this.ctx.currentTime;o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(o.g.gain.value,t);o.g.gain.linearRampToValueAtTime(0,t+d);o.n.stop(t+d+.02);this.o=null;this.vol();return t-o.t0},
 cal(k,v=1,rate=1,bus=this.s){const b=this.ctx&&this.buf[k];if(!b)return false;const x=this.ctx,n=x.createBufferSource(),g=x.createGain();n.buffer=b;n.playbackRate.value=rate;g.gain.value=v;n.connect(g);g.connect(bus);n.start();return true},
 /* mırıltı: saniyede ~26 titreşim, nefes alıp verdikçe tonu değişir */
 mir(v){if(!this.ctx)return;const x=this.ctx;if(!this.mr){if(!v)return;const r=x.sampleRate,T=3.2,L=Math.round(T*r),b=x.createBuffer(1,L,r),d=b.getChannelData(0);let ph=0,e=0,a1=0,a2=0,b1=0,b2=0,lp=0;const res=(f,q)=>{const w=TAU*f/r,k=Math.exp(-Math.PI*f/q/r);return[2*k*Math.cos(w),-k*k,1-k]},A1=res(92,2.2),A2=res(210,2.6);
   for(let i=0;i<L;i++){const u=i/L*2%1,inn=i/L<.5,f=inn?27.5:24.5,am=Math.pow(Math.sin(Math.PI*Math.min(1,u*1.04)),.45)*(inn?.8:1);ph+=f/r;if(ph>=1){ph-=1;e=.8+Math.random()*.35}e*=Math.exp(-62/r);const n=(Math.random()*2-1)*e*am;const y=A1[0]*a1+A1[1]*a2+n*A1[2]*5;a2=a1;a1=y;const z=A2[0]*b1+A2[1]*b2+n*A2[2]*4;b2=b1;b1=z;lp+=(n-lp)*.05;d[i]=y*.9+z*.55+lp*.12}
   let m=0;for(const q of d)m=Math.max(m,Math.abs(q));for(let i=0;i<L;i++)d[i]*=.8/m;const n=x.createBufferSource(),g=x.createGain();n.buffer=b;n.loop=true;g.gain.value=0;n.connect(g);g.connect(this.s);n.start();this.mr=g}
  this.mr.gain.setTargetAtTime(v,x.currentTime,v?.35:.5)},
 tone(f,{d=.5,v=.2,type='sine',at=0,to=0,bus=this.s,a=.006,wet=true,lp=0}={}){if(!this.ctx)return;const x=this.ctx,t=x.currentTime+at,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);if(lp){const q=x.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);q.connect(g)}else o.connect(g);g.connect(bus);if(wet)g.connect(this.rv);o.start(t);o.stop(t+d+.05)},
 hit(f,d,v,q=1,type='bandpass',at=0){if(!this.ctx)return;const x=this.ctx,t=x.currentTime+at,n=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();n.buffer=this.nb;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(b);b.connect(g);g.connect(this.s);n.start(t,Math.random()*3);n.stop(t+d)},
 bell(f,v=.25){for(const[k,g,d]of[[1,1,2.4],[2.01,.5,1.6],[2.76,.28,1.1],[5.4,.12,.5]])this.tone(f*k,{d,v:v*g})},
 step(k,v=1){this.hit(k=='wood'?260:k=='stone'?1300:2300,k=='wood'?.11:.09,(k=='wood'?.5:.13)*v,k=='wood'?2:.8);if(k=='wood')this.tone(95,{d:.09,v:.12*v,wet:false})},
 paper(){this.hit(3200,.22,.16,.6);this.hit(4800,.15,.1,.6,'bandpass',.09)},click(){this.hit(1800,.05,.35,3);this.tone(210,{d:.06,v:.12})},
 good(){[523,659,784,1047].forEach((f,i)=>this.tone(f,{d:1.1,v:.14,type:'triangle',at:i*.11}))},soft(){this.tone(330,{d:.25,v:.12,to:290,type:'triangle'})},
 meow(v=.5){if(this.cal('miyav',v,.96+Math.random()*.12))return;this.tone(560,{d:.42,v:.09,to:430,type:'sawtooth',a:.09,wet:false,lp:2200});this.tone(1120,{d:.35,v:.03,to:900,a:.1})},
 horn(){for(const f of[147,185,220])this.tone(f,{d:1.9,v:.13,type:'sawtooth',a:.16,lp:620})},
 kanat(v=.6){for(let i=0;i<8;i++)this.hit(430+Math.random()*160,.10,.55*v*(1-i/10),.8,'bandpass',i*.115)},
 gull(v=.4){if(this.cal('marti',v))return;const n=2+Math.random()*3|0;for(let i=0;i<n;i++)this.tone(1500+Math.random()*200,{d:.26,v:.022,to:950,type:'sawtooth',at:i*.33,a:.05,lp:3200})},
 tick(near,night,wind){if(!this.ctx)return;const x=this.ctx,t=x.currentTime;this.sea.gain.setTargetAtTime((.035+near*.13)*(1+.45*Math.sin(t*.55)),t,.3);this.wind.gain.setTargetAtTime(wind,t,.5);
  if(night<.6&&t>(this.gt??=t+9)){this.gt=t+24+Math.random()*26;this.gull(.16+.3*near)}if(night>.4&&Math.random()<.02)for(let i=0;i<3;i++)this.tone(4300,{d:.03,v:.008*night,at:i*.055,wet:false});
  /* yavaş, yumuşak telli müzik */
  while(this.next<t+.4){const ch=[[146.8,220,293.7,370],[123.5,185,293.7,370],[98,196,293.7,440],[110,220,329.6,440]][this.bar>>3&3],b=this.bar%8,at=Math.max(0,this.next-t),sc=[293.7,329.6,370,440,493.9,587.3,659.3,740];
   if(!b)for(const f of ch.slice(0,3))this.tone(f,{d:4.6,v:.035,at,a:1.1,bus:this.m});this.tone(ch[[0,2,1,3,2,1,3,2][b]]*(b%4?1:1),{d:1.5,v:.075,type:'triangle',at,bus:this.m});
   if(Math.random()<.34)this.tone(sc[Math.random()*8|0],{d:1.9,v:.06,type:'triangle',at,bus:this.m});this.bar++;this.next+=.42}}};

/* ---------- Oyun durumu ---------- */
const KAYIT='fener-adasi-v1',blank=()=>({f:{},glass:[],t:0,bump:0,x:0,z:75.4,yaw:-.42,kim:null});
let G=blank();const has=k=>!!G.f[k];
const save=()=>{G.x=P.x;G.z=P.z;G.yaw=P.yaw;store.set(KAYIT,G)};
const P={x:0,z:75.4,y:1.3,yaw:-.42,pitch:.03,bob:0,vx:0,vz:0,tower:null,step:0};
let mode='menu',time=0,held=null,focus=null,locked=false,busy=false;/* menu, play, inspect, focus, beam, pet, end */
const jobs=[];const later=(t,fn,m)=>jobs.push({t,fn,m});
const subQ=[];let subT=0;function say(t,who,d){subQ.push({t,who,d:d||Math.max(2.6,t.length*.065)})}
function hush(){subQ.length=0;subT=0}
const flash=async fn=>{busy=true;$('fade').style.opacity=1;await new Promise(r=>setTimeout(r,720));await fn();$('fade').style.opacity=0;busy=false};

/* Görevler */
const DONE3=()=>has('gears')&&has('mirror')&&has('bells');
const GOALS=[
 ['read','Dedenin mektubunu oku','İskelenin ucundaki sandığın üstünde','pier'],
 ['chest','Evdeki sandığı aç','Şifre, dedenin duvara işlettiği şarkıda','house'],
 ['gears','Değirmeni çalıştır','Yelkenleri rüzgâra çevir, sonra dişlileri tamamla','mill'],
 ['mirror','Güneşi taş sandığa ulaştır','Kuzeydeki sütunlarda aynaları çevir','ruin'],
 ['bells','Denizin şarkısını çal','Doğudaki koyda deniz kabuğunu dinle','cove'],
 ['door','Fenerin kapısını aç','Üç mercek de sende','light'],
 ['lens','Mercekleri yerine tak','Merdivenin en tepesinde','light'],
 ['lit','Feneri yak',matchMedia('(pointer:coarse)').matches?'Lambanın başında Kullan düğmesini basılı tut':'Lambanın başında E tuşunu basılı tut','light']];
const goalNow=()=>{const o=GOALS.filter(g=>!has(g[0]));if(!o.length)return null;if(['gears','mirror','bells'].includes(o[0][0])){const c=o.filter(g=>['gears','mirror','bells'].includes(g[0]));return c.reduce((a,b)=>Math.hypot(P.x-S[a[3]][0],P.z-S[a[3]][1])<=Math.hypot(P.x-S[b[3]][0],P.z-S[b[3]][1])+8?a:b)}return o[0]};
const LENS={gears:['#ffb93c','Güneş'],mirror:['#ff6a55','Mercan'],bells:['#3fc4e0','Deniz']};
const svgLens=(c,on)=>`<svg class="${on?'':'no'}" viewBox="0 0 30 30"><circle cx="15" cy="15" r="12.5" fill="${on?c:'none'}" stroke="#fff8ea" stroke-width="2"/><circle cx="15" cy="15" r="7.5" fill="none" stroke="#fff8ea" stroke-width="1.5"/><circle cx="15" cy="15" r="3" fill="#fff8ea"/></svg>`;
function hud(){const g=goalNow(),el=$('goal');el.textContent='';if(mode=='beam'){el.append('Işığınla tekneleri limana getir');const s=document.createElement('small');s.textContent='Işığa yaklaşan tekne onu izler. Kayalıklara dikkat.';el.append(s)}
 else if(g){const n=['gears','mirror','bells'].filter(has).length;el.append(g[1]);const s=document.createElement('small');s.textContent=g[2]+(['gears','mirror','bells'].includes(g[0])?` · ${n}/3 mercek`:'');el.append(s)}else el.append(has('won')?'Tekneler evde. Ada senin.':'Fenerin ışığını kullan');
 $('bag').innerHTML=Object.entries(LENS).map(([k,v])=>svgLens(v[0],has(k))).join('')+`<svg viewBox="0 0 30 30"><path d="M6 17 11 6l9-1 6 9-5 10-11 1z" fill="#8fe0c8" stroke="#fff8ea" stroke-width="2" stroke-linejoin="round"/></svg><span>${G.glass.length}/${GLASS.length}</span>`}
function done(k,to){G.f[k]=1;if(to!=null)dayTo=Math.max(dayTo,to);save();hud()}
const dayFor=()=>has('won')||has('lit')?1:DONE3()?(has('lens')?.82:.76):has('chest')?.16+['gears','mirror','bells'].filter(has).length*.17:has('read')?.05:0;

/* ---------- Etkileşimler ---------- */
const acts=[];const act=(pos,r,label,fn,o={})=>{const a={pos,r,label,fn,...o};acts.push(a);return a};
/* Kâğıtlar */
await Promise.race([Promise.allSettled(['700 40px Caveat','500 40px Caveat','40px "Yeseva One"'].map(f=>document.fonts.load(f,'ğışİ'))),new Promise(r=>setTimeout(r,3500))]);
function paperTex(lines,o={}){const c=document.createElement('canvas');c.width=o.w||1000;c.height=o.h||1240;const x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle=o.bg||'#f4e6c6';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=`rgba(150,100,40,${R(.01,.04)})`;x.beginPath();x.ellipse(R(0,w),R(0,h),R(20,220),R(20,160),R(0,3),0,TAU);x.fill()}
 const e=x.createLinearGradient(0,0,w,0);e.addColorStop(0,'#8a5a2044');e.addColorStop(.07,'#8a5a2000');e.addColorStop(.93,'#8a5a2000');e.addColorStop(1,'#8a5a2044');x.fillStyle=e;x.fillRect(0,0,w,h);x.strokeStyle='#8a5a2022';x.lineWidth=3;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();
 x.fillStyle=o.ink||'#24405c';x.textBaseline='alphabetic';let y=o.y||130;const px=o.px||60,yer=[];for(const l of lines){x.font=`${l.b?700:500} ${l.s||px}px Caveat, "Segoe Script", cursive`;let cur='';const max=w-(o.m||90)*2,out=[];for(const wd of (l.t??l).split(' ')){if(x.measureText(cur+wd).width>max){out.push(cur);cur=''}cur+=wd+' '}out.push(cur);for(const q of out){x.fillText(q,o.m||90,y);let c='';yer.push({y0:1-(y+(l.s||px)*.34)/h,y1:1-(y-(l.s||px)*.80)/h,w:q.trim().split(' ').map(a=>{const x0=x.measureText(c).width;c+=a+' ';return[((o.m||90)+x0)/w,((o.m||90)+x.measureText(c.trimEnd()).width)/w]})});y+=(l.s||px)*1.12}y+=l.g??16}
 o.draw?.(x,w,h,y);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.yer=yer;return t}
/* dedenin okuduğu yer: kâğıtta yumuşak, sıcak bir ışık */
const parla=m=>{m.hl={value:new THREE.Vector4(0,0,0,0)};m.ha={value:0};m.onBeforeCompile=s=>{s.uniforms.uHl=m.hl;s.uniforms.uHa=m.ha;s.fragmentShader='uniform vec4 uHl;uniform float uHa;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{vec2 q=vMapUv;float k=smoothstep(uHl.x-.030,uHl.x+.004,q.x)*smoothstep(uHl.y+.045,uHl.y-.006,q.x)*smoothstep(uHl.z-.010,uHl.z+.012,q.y)*smoothstep(uHl.w+.010,uHl.w-.012,q.y);diffuseColor.rgb*=mix(vec3(1.),vec3(1.10,.86,.46),k*uHa);}`)};return m};
function sheet(front,back,w=.36,h=.446){const g=new THREE.PlaneGeometry(w,h,16,16),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)/w*3)*.006+Math.pow(Math.abs(p.getY(i)/h),3)*.05);g.computeVertexNormals();const G2=new THREE.Group(),m=t=>new THREE.MeshStandardMaterial({map:t,roughness:.95});G2.add(new THREE.Mesh(g,parla(m(front))));const b=g.clone();b.rotateY(Math.PI);const bp=b.attributes.position;for(let i=0;i<bp.count;i++)bp.setZ(i,Math.sin(-bp.getX(i)/w*3)*.006+Math.pow(Math.abs(bp.getY(i)/h),3)*.05-.002);const bm=m(back);b.computeVertexNormals();G2.add(new THREE.Mesh(b,bm));return G2}
const blankTex=paperTex([]);
const SYM=['gunes','balik','capa','yildiz','ay','yelken'];
function sym(x,k,cx,cy,r,col){x.save();x.translate(cx,cy);x.scale(r/50,r/50);x.fillStyle=x.strokeStyle=col;x.lineWidth=7;x.lineCap=x.lineJoin='round';x.beginPath();
 if(k=='gunes'){x.arc(0,0,20,0,TAU);x.fill();for(let i=0;i<8;i++){x.rotate(TAU/8);x.beginPath();x.moveTo(0,30);x.lineTo(0,43);x.stroke()}}
 if(k=='balik'){x.ellipse(-6,0,32,17,0,0,TAU);x.fill();x.beginPath();x.moveTo(18,0);x.lineTo(43,-19);x.lineTo(43,19);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-23,-4,4,0,TAU);x.fill()}
 if(k=='capa'){x.arc(0,-34,8,0,TAU);x.stroke();x.beginPath();x.moveTo(0,-26);x.lineTo(0,38);x.moveTo(-16,-12);x.lineTo(16,-12);x.moveTo(-34,8);x.quadraticCurveTo(-28,38,0,38);x.quadraticCurveTo(28,38,34,8);x.stroke()}
 if(k=='yildiz'){for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?17:42;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.fill()}
 if(k=='ay'){x.arc(0,0,36,.7,5.2);x.quadraticCurveTo(-22,-6,28,23);x.fill()}
 if(k=='yelken'){x.moveTo(-3,-42);x.lineTo(-3,16);x.lineTo(-34,16);x.fill();x.beginPath();x.moveTo(5,-30);x.lineTo(5,16);x.lineTo(30,16);x.fill();x.beginPath();x.moveTo(-38,24);x.lineTo(38,24);x.lineTo(24,40);x.lineTo(-24,40);x.fill()}x.restore()}
const L1=['Canım torunum,','Bu mektubu okuyorsan iskeleye ayak bastın demektir. Hoş geldin.','Fener on yıldır yanmıyor. Merceklerini adanın üç yerine sakladım, sabırsız biri bulup satmasın diye. Sen sabırlısındır.','Fenerin anahtarı evde, sandığın içinde. Şifresini bilirsin: bizim şarkımız.','Yolu karıştırırsan Pamuk’u izle. O her şeyi bilir.'];
const L2=['Aferin. Anahtar artık senin.','Güneş merceği değirmende. Rüzgârı dinle.','Mercan merceği eski sütunlarda. Işığın yolunu çiz.','Deniz merceği doğudaki koyda. Denizin söylediğini tekrar et.','Üçü bir araya gelince fenerin tepesine çık. Beş teknenin beşi de o ışığı bekler.'];
const L3=['Buraya kadar çıktın ya, gerisi kolay.','Işığı tekneye tut. Kaptan ışığa bakar, sen nereye götürürsen oraya gelir.','Kayalıkların arasından geçirme, etrafından dolaştır. Yeşil şamandıraların ortası limandır.','Acele etme. Deniz sabırlıdır, sen de öylesin.','Beşi de bağlanınca bana bir çay koy.'];
/* her sözcüğün kayıtta başladığı an (sn) */
const SOZ={L1:[.24,.64,2.16,2.28,2.72,3.52,4.08,4.44,4.8,5.68,5.92,8.24,8.72,8.88,9.28,10.32,11.08,11.44,11.6,12,12.68,13.2,13.44,13.68,14.24,15.68,15.92,17.59,18,18.6,19.28,19.76,20.64,21.2,22,22.28,23.59,23.84,24.72,25.12,25.76,25.92,26.16,26.48,27.28,27.64],
 L2:[1.16,2,2.48,2.8,4.32,4.64,5.2,6.4,6.92,8.42,8.64,9.28,9.64,10.8,11.28,11.68,13.17,13.56,14,14.56,15.44,15.92,16.56,16.96,18.3,18.48,18.68,19.04,19.76,20.16,20.76,21.68,21.92,22.48,22.8,23.04,23.24,23.52,25.1,25.44],
 L3:[.21,.44,.76,1.2,1.6,2,3.09,3.36,3.76,4.4,4.8,5.16,5.8,6,6.32,7.04,7.36,8.45,9.08,9.6,10.32,10.96,11.84,12.16,12.96,13.48,14.56,15,15.76,16.08,17.12,17.32,17.44,19.2,19.52,19.68,20.48,20.72,20.84,21.12,22.16,22.6],
 S1:[.02,.16,.7,1.92,2.5,3.44,4,4.88,5.4,5.9]},BIT={L1:28.4,L2:26.3,L3:23.4,S1:6.9};
const letter=(a,sign='Nuri deden')=>paperTex([{t:a[0],b:1,s:68},...a.slice(1),{t:sign,b:1,s:70}]);
const papers={
 L1:sheet(letter(L1),paperTex([{t:'Torunuma',b:1,s:110},{t:'Fener Adası',s:80}],{y:480,m:260})),
 L2:sheet(letter(L2),paperTex([{t:'Harita için M tuşuna bas.',b:1,s:66}],{y:600,m:200})),
 song:sheet(paperTex([{t:'Önce gün doğar,',b:1},{t:'balık uyanır,',b:1},{t:'demir alınır,',b:1},{t:'yıldız yol gösterir.',b:1}],{w:1000,h:1000,y:330,px:92,m:180,ink:'#b0392f',bg:'#fbf3e0',draw(x,w,h){x.strokeStyle='#2f6fb0';x.lineWidth=10;x.setLineDash([22,14]);x.strokeRect(50,50,w-100,h-100);x.setLineDash([]);x.strokeStyle='#b0392f';x.lineWidth=5;for(let i=0;i<17;i++)for(const y of[95,h-95]){x.beginPath();x.moveTo(100+i*50-10,y-10);x.lineTo(100+i*50+10,y+10);x.moveTo(100+i*50+10,y-10);x.lineTo(100+i*50-10,y+10);x.stroke()}}}),blankTex,.42,.42)};
const texts={L1:L1.join(' '),L2:L2.join(' '),L3:L3.join(' '),song:'Önce gün doğar, balık uyanır, demir alınır, yıldız yol gösterir.'};
let tipSet='';function tips(a){const s=(a||[]).join();if(s===tipSet)return;tipSet=s;const t=$('tips');t.hidden=!a;t.innerHTML=(a||[]).map(([k,v])=>`<span><kbd>${k}</kbd>${v}</span>`).join('')}
const touch=matchMedia('(pointer:coarse)').matches;
function inspect(obj,o={}){hush();mode='inspect';held={obj,ry:o.ry??0,rx:0,try:o.ry??0,trx:0,t:0,z:o.z||-.62,then:o.then,text:o.text,ses:o.ses,sb:0};if(o.ses)obj.children[0].material.ha.value=0;hand.add(obj);veil.visible=true;obj.position.set(0,-.6,held.z);A.paper();tips(touch?[['Sürükle','Çevir'],['Kullan','Bırak']]:[['Fare','Çevir'],...(o.flip?[['Boşluk','Arkası']]:[]),['E','Bırak']]);if(o.text)$('sr').textContent=o.text}
function drop(){const h=held;held=null;A.sus();hand.remove(h.obj);veil.visible=false;mode='play';tips();A.paper();h.then?.()}
{const s=document.createElement('div');s.id='sr';s.className='sr';s.setAttribute('role','status');document.body.append(s)}
function prop(tex,p,w,h,ry,rx=-Math.PI/2){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,side:2,roughness:1}));m.position.copy(p);m.rotation.set(rx,ry,0,'YXZ');m.receiveShadow=true;scene.add(m);return m}
papers.L3=sheet(letter(L3),paperTex([{t:'Fenerci için',b:1,s:110}],{y:620,m:230}));
/* Mercek nesnesi */
function lensObj(color,s=1){const g=new THREE.Group(),gl=new THREE.MeshPhysicalMaterial({color,emissive:color,emissiveIntensity:.1,roughness:.04,metalness:.25,transparent:true,opacity:.74,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.8,side:2});const br=new THREE.MeshStandardMaterial({color:0xd8a850,metalness:.8,roughness:.3});
 const pr=[];for(let i=0;i<=10;i++){const r=.056*i/10;pr.push([r,.05-.03*(i/10)**2])}for(const[a,b,h]of[[.058,.086,.046],[.088,.114,.041],[.116,.142,.035],[.144,.172,.028]])for(let i=0;i<=5;i++)pr.push([mix(a,b,i/5),h*(1-(i/5)**1.7*.78)]);const d=new THREE.Mesh(new THREE.LatheGeometry(pr.map(a=>new THREE.Vector2(...a)),64),gl),bk=new THREE.Mesh(new THREE.CircleGeometry(.172,48),gl);d.rotation.x=Math.PI/2;bk.rotation.y=Math.PI;bk.position.z=-.008;g.add(d,bk,new THREE.Mesh(new THREE.TorusGeometry(.178,.014,10,48),br));for(let i=0;i<8;i++){const b=new THREE.Mesh(ball(.012,8,6),br);b.position.set(Math.cos(i*.785)*.178,Math.sin(i*.785)*.178,.014);g.add(b)}g.scale.setScalar(s);g.traverse(o=>o.castShadow=true);return g}
const lensIn={};
function giveLens(k,to){A.good();const v=LENS[k];done(k,dayTo+.17);inspect(lensObj(v[0],1.05),{z:-.7,ry:.5,then(){say(`${v[1]} merceği bende.`,'Ben');const n=['gears','mirror','bells'].filter(has).length;if(n==1)say('Güneş alçalıyor. İki tane kaldı.','Ben');if(n==2)say('Bir tane daha.','Ben');if(n==3){say('Üçü de tamam. Şimdi fenere!','Ben');A.horn();say('Denizden bir düdük sesi geldi. Beş tekne ışık bekliyor.')}}})}

/* 1 · İskele mektubu */
const p1=prop(papers.L1.children[0].material.map,V(-.85,1.872,71.6),.3,.37,.35);
act(p1.position,2.4,()=>has('read')?'Mektubu yeniden oku':'Mektubu oku',()=>inspect(papers.L1,{flip:1,ses:'L1',text:texts.L1,then(){if(!has('read')){done('read',.05);say('On yıldır yanmayan bir fener… ve hava kararmak üzere.','Ben');say('Şarkımız. Evde bir yerde yazılı olmalı.','Ben');A.meow()}}}));

/* 2 · Ev: işleme ve sandık */
frame(S.house[0],4.6,S.house[1],.6);const HF={...F};
{const p=at(-1.4,1.95,-2.62),m=prop(papers.song.children[0].material.map,p,.85,.85,.6,0),fr=new THREE.Mesh(new THREE.TorusGeometry(.62,.035,6,4),M.wood);fr.geometry=prep(fr.geometry,WOODC);fr.position.copy(p);fr.rotation.set(0,.6,0);fr.rotateZ(Math.PI/4);scene.add(fr);
act(p,3,()=>has('chest')?null:'İşlemeyi incele',()=>inspect(papers.song,{ses:'S1',text:texts.song,then(){if(!has('chest'))say('Gün, balık, demir, yıldız… Sandığın üstünde de resimler var.','Ben')}}))}
const lid=new THREE.Group(),sanIc={},dials=[],chestCam=[at(-1.4,1.18,-1.2),at(-1.4,.87,-2)];
{const k=kit(),b=kit();/* gövde: içi boş, kumaş astarlı */for(const z of[-.26,.26]){put('wood',box(1,.42,.04),0,.21,z,{to:b,c:0x9c5f3a});for(const x of[-.42,.42])put('metal',box(.06,.44,.05),x,.21,z*1.02,{to:b,c:0xd8a850})}for(const x of[-.48,.48])put('wood',box(.04,.42,.48),x,.21,0,{to:b,c:0x9c5f3a});put('wood',box(.92,.04,.48),0,.02,0,{to:b,c:0x9c5f3a});put('cloth',box(.918,.02,.478),0,.23,0,{to:b,c:0x9a3a30});put('metal',box(.72,.24,.02),0,.24,.285,{to:b,c:0xc79a4c});const cg=build(b);cg.position.copy(at(-1.4,.63,-2.22));cg.rotation.y=.6;
const s=cyl(.28,.28,1,24,false,0,Math.PI);put('wood',s,0,0,0,{to:k,c:0x9c5f3a,rz:Math.PI/2,s:[1,1,1]});for(const x of[-.42,.42])put('metal',cyl(.292,.292,.06,24,false,0,Math.PI),x,0,0,{to:k,c:0xd8a850,rz:Math.PI/2});/* kapağın içi: astar ve kenar */{const g=cyl(.252,.252,.96,24,true,0,Math.PI),i=g.index.array;for(let q=0;q<i.length;q+=3){const t=i[q];i[q]=i[q+1];i[q+1]=t}g.computeVertexNormals();put('cloth',g,0,0,0,{to:k,c:0xb04a3c,rz:Math.PI/2});for(const x of[-.481,.481])put('cloth',new THREE.CircleGeometry(.252,24,0,Math.PI),x,0,0,{to:k,c:0xb04a3c,ry:x<0?Math.PI/2:-Math.PI/2});for(const z of[-.266,.266])put('wood',box(1,.014,.03),0,.004,z,{to:k,c:0x7c4526});for(const x of[-.49,.49])put('wood',box(.02,.014,.53),x,.004,0,{to:k,c:0x7c4526})}const inner=build(k);inner.position.z=.28;/* menteşe arkada */lid.add(inner);lid.position.copy(at(-1.4,1.05,-2.5));lid.rotation.y=.6;lid.rotation.order='YXZ';scene.add(lid);
const symT=SYM.map(q=>cardTex((x,n)=>{x.fillStyle='#fff3d6';x.fillRect(0,0,n,n);x.strokeStyle='#c79a4c';x.lineWidth=12;x.strokeRect(6,6,n-12,n-12);sym(x,q,n/2,n/2,n*.36,'#1f4a72')}));
[4,5,1,0].forEach((v,i)=>{const m=new THREE.Mesh(box(.145,.17,.03),new THREE.MeshStandardMaterial({map:symT[v],roughness:.6}));m.position.set(-.255+i*.17,.24,.3);m.userData={v,set(n){this.v=n;m.material.map=symT[n]}};cg.add(m);dials.push(m)});
const key=new THREE.Group();{const q=kit(),o={to:q,c:0xd8a850};put('metal',new THREE.TorusGeometry(.05,.012,8,20),0,0,0,o);put('metal',cyl(.012,.012,.2,8),0,-.15,0,o);put('metal',box(.05,.018,.012),.03,-.22,0,o);put('metal',box(.035,.018,.012),.022,-.185,0,o);build(q,key)}
/* içinde: dedenin notu ve anahtar */
{const n=sanIc.not=new THREE.Mesh(new THREE.PlaneGeometry(.26,.32),new THREE.MeshStandardMaterial({map:papers.L2.children[0].material.map,roughness:1}));n.rotation.set(-Math.PI/2+.05,0,.22);n.position.set(.15,.252,.01);const a=sanIc.key=key.clone();a.rotation.set(-Math.PI/2,0,.75);a.position.set(-.27,.256,-.07);a.scale.setScalar(1.15);cg.add(n,a);n.receiveShadow=true}
act(at(-1.4,.95,-1.95),2.6,()=>has('chest')?'Dedenin notunu oku':'Sandığın kilidine bak',()=>{if(has('chest'))return inspect(papers.L2,{flip:1,ses:'L2',text:texts.L2});
 enter({pos:chestCam[0],look:chestCam[1],hits:dials,tip:[['Tık','Resmi değiştir'],['E','Geri']],click(m){A.click();m.userData.set((m.userData.v+1)%6);m.scale.setScalar(.9);
  if(dials.every((d,i)=>d.userData.v==i)){leave();done('chest',.16);A.good();later(1.1,()=>{sanIc.key.visible=false;inspect(key,{z:-.55,ry:.4,then(){say('Fenerin anahtarı!','Ben');inspect(papers.L2,{flip:1,ses:'L2',text:texts.L2,then(){say('Üç mercek: değirmen, sütunlar, koy. İstediğimden başlayabilirim.','Ben')}})}})},'play')}}})})}

/* 3 · Değirmen */
frame(S.mill[0],13,S.mill[1],MILL_FRONT);let capV=0,sailV=0;const aligned=()=>Math.abs(wrap(cap.rotation.y-windA))<.2;
windA=MILL_FRONT+.55;cap.rotation.y=windA+2.5;flag.rotation.y=windA+Math.PI/2;
const windStreaks=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.035,3.2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:2,depthWrite:false}));m.userData={p:Math.random(),x:R(-9,9),y:R(1.5,9)};m.rotation.order='YXZ';m.rotation.set(Math.PI/2,windA,0);m.renderOrder=4;scene.add(m);windStreaks.push(m)}
act(at(3.4,1.15,2.6),2.8,()=>has('wind')?null:'Basılı tut: Değirmenin başını çevir',null,{hold(dt){capV=damp(capV,.62,3,dt)},release(){if(aligned()){A.good();done('wind');say('Yelkenler doldu! Dönüyor!','Ben');say('Ama pres çalışmıyor. Dişlileri eksik.','Ben')}else say('Yelkenler rüzgâra bakmalı. Bayrak rüzgârın nereye gittiğini gösteriyor.','Ben',4)}});
/* dişliler */
function gear(r,c,hub=0x7a5436){const n=Math.round(r*62),s=new THREE.Shape(),t=.026;for(let i=0;i<n;i++){const a=i/n*TAU,w=TAU/n;for(const[k,q]of[[0,r-t],[.22,r-t],[.34,r+t],[.62,r+t],[.76,r-t]])s[i||k?'lineTo':'moveTo'](Math.cos(a+k*w)*q,Math.sin(a+k*w)*q)}s.closePath();const sp=5;for(let i=0;i<sp;i++){const a=i/sp*TAU,h=new THREE.Path();h.absarc(Math.cos(a)*r*.58,Math.sin(a)*r*.58,r*.2,0,TAU,true);s.holes.push(h)}
 const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1}),G2=new THREE.Group(),m=new THREE.Mesh(mergeGeometries([prep(g,c),prep(cyl(r*.24,r*.24,.09,16).rotateX(Math.PI/2).translate(0,0,.03),hub)]),M.paint);m.castShadow=m.receiveShadow=true;G2.add(m);G2.userData={r,peg:-1};return G2}
const gBoard=new THREE.Group();scene.add(gBoard);{const f=GP.F;gBoard.position.set(f.x,f.y,f.z);gBoard.rotation.y=f.r}
const pegs=[],loose=[],gR=[.2,.28,.16,.34,.2];const gFix=[gear(.2,0x2f6fb0),gear(.2,0x2f6fb0)];
{let x=-1.02,y=1.5;const an=[.6,-.75,.35,-.35],pos=[[x,y]];for(let i=0;i<4;i++){const d=gR[i]+gR[i+1];x+=Math.cos(an[i])*d;y+=Math.sin(an[i])*d;pos.push([x,y])}
gFix[0].position.set(...pos[0],0);gFix[1].position.set(...pos[4],0);gBoard.add(...gFix);
for(let i=1;i<4;i++){const m=new THREE.Mesh(prep(cyl(.03,.03,.16,12).rotateX(Math.PI/2),0xe0b050),M.metal);m.position.set(...pos[i],.02);const h=new THREE.Mesh(new THREE.CircleGeometry(.13,20),new THREE.MeshBasicMaterial({transparent:true,opacity:.001,depthWrite:false}));h.position.z=.09;m.add(h);h.userData.peg=i-1;gBoard.add(m);pegs.push({x:pos[i][0],y:pos[i][1],h,g:null,need:gR[i]})}
[.34,.22,.28,.16].forEach((r,i)=>{const g=gear(r,[0xd8573f,0x7c4d6e,0xe0a53c,0x4f8a6a][i]);g.userData.home=V([1.02,-.62,0,-1.1][i],.665+r,.27);g.position.copy(g.userData.home);g.rotation.x=-.25;gBoard.add(g);loose.push(g)})}
let sel=null;const gearsOk=()=>pegs.every(p=>p.g&&Math.abs(p.g.userData.r-p.need)<.01);
const bp=(x,y,z)=>gBoard.localToWorld(V(x,y,z));gBoard.updateMatrixWorld();
act(bp(0,1.35,.1),3,()=>has('gears')?null:has('wind')?'Dişlileri yerleştir':'Prese bak',()=>{if(!has('wind'))return say('Bunu döndürecek güç yok. Önce yelkenler rüzgâr almalı.','Ben');
 enter({pos:bp(0,1.45,2.05),look:bp(0,1.28,0),hits:[...loose,...pegs.map(p=>p.h)],tip:[['Tık','Dişli seç, sonra mile tak'],['E','Geri']],click(m){const g=loose.find(l=>l===m||l.children.includes(m));let pi=m.userData.peg;
  if(g&&(!sel||g.userData.peg<0)){if(g.userData.peg>=0){pegs[g.userData.peg].g=null;g.userData.peg=-1}sel=sel===g?null:g;A.click();return}
  if(g&&g.userData.peg>=0)pi=g.userData.peg;if(sel&&pi>=0){const p=pegs[pi];if(p.g){p.g.userData.peg=-1}p.g=sel;sel.userData.peg=pi;sel=null;A.click();A.hit(500,.12,.4,3);
   if(gearsOk()){leave();G.f.gearsRun=1;A.good();say('Döndü! Pres çalışıyor.','Ben');later(2.8,()=>giveLens('gears'),'play')}else if(pegs.every(p=>p.g))say('Dişler birbirine tam değmiyor. Boyları değişmeli.','Ben')}}})});

/* 4 · Aynalar */
frame(S.ruin[0],9,S.ruin[1]);const RX=S.ruin[0],RZ=S.ruin[1],SRC=[-8,6],DIR=[1,0],TARGET=[8.4,-8];
const mirrors=[[-2,6,5],[-2,-3,0],[5,-3,1],[0,-8,6]].map(([x,z,st])=>{/* çözüm: yansıma zinciri */
 put('marble',cyl(.42,.52,.18,24),x,.1,z);return{x,z,st,g:new THREE.Group()}});
{const fr=new THREE.MeshStandardMaterial({color:0xd8a850,metalness:.8,roughness:.3}),gl=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.04,envMapIntensity:2.2}),st=new THREE.MeshStandardMaterial({color:0xf3e6cf,...T.marble});
for(const m of mirrors){const g=m.g,b=new THREE.Mesh(cyl(.17,.26,.95,20),st);b.position.y=.62;const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.04,10,40),fr);r.position.y=1.55;const d=new THREE.Mesh(cyl(.41,.41,.03,40),gl);d.rotation.x=Math.PI/2;d.position.y=1.55;const pl=new THREE.Mesh(cyl(.4,.44,.09,20),fr);pl.position.y=.2;g.add(b,r,d,pl);g.traverse(o=>{o.castShadow=true;o.receiveShadow=true});g.position.set(RX+m.x,9,RZ+m.z);g.rotation.y=m.st*Math.PI/8;m.rot=g.rotation.y;scene.add(g);cols.push({x:RX+m.x,z:RZ+m.z,R:.5});
 act(V(RX+m.x,10.5,RZ+m.z),2.6,()=>has('mirror')?null:'Aynayı çevir',()=>{m.st=(m.st+1)%8;m.rot+=Math.PI/8;A.click();A.hit(900,.18,.12,4);if(!G.f.mir){G.f.mir=1;say('Işığı aynadan aynaya, taş sandıktaki kristale kadar götürmeliyim.','Ben')}trace()})}}
const crystal=(x,z,c)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.OctahedronGeometry(.26,0),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.5,roughness:.1}));m.scale.y=1.4;m.position.y=1.55;g.add(m);g.position.set(RX+x,9,RZ+z);scene.add(g);g.userData.m=m;return g};
const src=crystal(...SRC,0xffd36b),tgt=crystal(...TARGET,0xff6a55);{const b=new THREE.Mesh(cyl(.3,.42,1.1,20),new THREE.MeshStandardMaterial({color:0xf3e6cf,...T.marble}));b.position.set(RX+SRC[0],9.6,RZ+SRC[1]);b.castShadow=true;scene.add(b);cols.push({x:RX+SRC[0],z:RZ+SRC[1],R:.5})}
const beamM=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.9,.8),transparent:true,opacity:.62,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),beams=Array.from({length:7},()=>{const m=new THREE.Mesh(cyl(.035,.035,1,8,true).rotateX(Math.PI/2),beamM);m.visible=false;m.renderOrder=4;scene.add(m);return m});
function trace(){let[x,z]=SRC,[dx,dz]=DIR,last=null,hit=false;beams.forEach(b=>b.visible=false);for(let i=0;i<7;i++){let best=13,o=null;const test=(q,r)=>{const px=q[0]-x,pz=q[1]-z,t=px*dx+pz*dz;if(t<.6||q===last)return;if(Math.abs(px*dz-pz*dx)<r&&t<best){best=t;o=q}};for(const m of mirrors)test(m.k??=[m.x,m.z,m],.35);test(TARGET,.45);
 const b=beams[i];b.visible=true;b.scale.z=best;b.position.set(RX+x+dx*best/2,10.55,RZ+z+dz*best/2);b.rotation.y=Math.atan2(dx,dz);x+=dx*best;z+=dz*best;if(!o)break;if(o===TARGET){hit=true;break}last=o;const n=o[2].st*Math.PI/8,nx=Math.sin(n),nz=Math.cos(n),k=2*(dx*nx+dz*nz);if(Math.abs(k)<.05)break;dx-=k*nx;dz-=k*nz;const an=Math.round(Math.atan2(dz,dx)/(Math.PI/4))*Math.PI/4;dx=Math.cos(an);dz=Math.sin(an)}
 if(hit&&!has('mirror')&&!G.f.mirrorRun){G.f.mirrorRun=1;A.good();say('Işık yolunu buldu. Sandık açılıyor!','Ben');later(2.8,()=>giveLens('mirror'),'play')}return hit}
const slab=new THREE.Mesh(prep(box(1.7,.2,1.7),0xfff4e0),M.marble);slab.position.set(RX+8.4,9.95,RZ-8);slab.castShadow=true;scene.add(slab);tgt.position.y=9.1;
/* taş sandığın ve istiridyenin içinde bekleyen mercekler */
const bekle={mirror:lensObj(LENS.mirror[0],2.1)};bekle.mirror.position.set(RX+8.3,9.66,RZ-8);bekle.mirror.rotation.set(-1.18,-.35,0,'YXZ');scene.add(bekle.mirror);

/* 5 · Çanlar */
F={...COVEF};const NOTE=[293.7,370,440,554.4,659.3],BC=[0xd8573f,0xe0a53c,0x4f9a6a,0x3f9fc0,0x8a62b8],SONG=[2,0,3,1,4];let ring=[],round=0,playing=false;
const bells=NOTE.map((n,i)=>{const g=new THREE.Group(),s=1.15-i*.13,m=new THREE.MeshStandardMaterial({color:BC[i],roughness:.4,metalness:.25,emissive:BC[i],emissiveIntensity:0}),b=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.1,-.02],[.15,-.12],[.17,-.3],[.24,-.42],[.225,-.43],[.15,-.3],[0,-.05]].map(a=>new THREE.Vector2(...a)),28),m);m.side=2;b.scale.setScalar(s);b.position.y=-.55;const r=new THREE.Mesh(cyl(.012,.012,.58,5),M.cloth);r.geometry=prep(r.geometry,0xe8d8b4);r.position.y=-.28;const c=new THREE.Mesh(ball(.045),m);c.position.y=-.55-.42*s;g.add(b,r,c);g.traverse(o=>o.castShadow=true);g.position.copy(at(-1.8+i*.9,2.88,0));g.rotation.y=COVEF.r;scene.add(g);const o={g,m,sw:0,i};
 act(at(-1.8+i*.9,2,0),4,()=>has('bells')||playing?null:'Çanı çal',()=>strike(i,true),{tight:1});return o});
const rock=(i,v=.25)=>{A.bell(NOTE[i],v);bells[i].sw=1};
function strike(i,me){rock(i);if(!me||has('bells'))return;if(!round){say('Önce denizin ne söylediğini duymalıyım. Büyük deniz kabuğu nerede?','Ben');return}ring.push(i);const k=ring.length-1;if(SONG[k]!==i){ring=[];say('Olmadı. Kabuğu bir daha dinleyeyim.','Ben');later(.35,()=>A.soft());return}
 if(ring.length==round+2){ring=[];if(round==3){G.f.bellsRun=1;later(.7,()=>{A.good();say('Deniz çekiliyor… Kumun içinde bir şey var!','Ben')});later(3.6,()=>giveLens('bells'),'play')}else{round++;say(['','','Güzel. Şarkının devamı var.','Son bir bölüm kaldı.'][round],'Ben');later(2.1,playSong)}}}
function playSong(){if(playing)return;playing=true;ring=[];round=Math.max(1,round);SONG.slice(0,round+2).forEach((n,i)=>later(.5+i*.68,()=>rock(n,.16)));later(.6+(round+2)*.68,()=>playing=false)}
const conch=new THREE.Group();{const pts=[];for(let i=0;i<=70;i++){const t=i/70,a=t*TAU*3.4,r=.27*Math.pow(1-t,1.3)+.012;pts.push([V(Math.cos(a)*r*.75,t*.5,Math.sin(a)*r*.75),r*.85])}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>p[0])),140,1,12),p=g.attributes.position,c=new THREE.CatmullRomCurve3(pts.map(p=>p[0]));for(let i=0;i<=140;i++){const o=c.getPointAt(i/140),r=.022+.19*Math.pow(1-i/140,1.15);for(let j=0;j<=12;j++){const k=i*13+j;p.setXYZ(k,o.x+(p.getX(k)-o.x)*r,o.y+(p.getY(k)-o.y)*r,o.z+(p.getZ(k)-o.z)*r)}}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xffc9a8,roughness:.35,side:2}));m.castShadow=true;conch.add(m);conch.position.copy(at(-3.9,.86,1.6));conch.rotation.set(.35,1,.9);scene.add(conch)}
act(at(-3.9,1,1.6),2.6,()=>has('bells')||playing?null:'Deniz kabuğunu dinle',()=>{if(!round)say('Kabuk şarkıyı söylüyor. Aynı çanları sırayla çalmalıyım.','Ben');playSong()});
const clam=new THREE.Group(),clamTop=new THREE.Group();{const sh=()=>{const g=new THREE.SphereGeometry(.55,40,14,0,TAU,0,1.35),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+Math.cos(a*14)*.045;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);p.setY(i,(p.getY(i)-.12)*.62)}g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xffd9c4,roughness:.4,side:2}))};const a=sh();a.rotation.x=Math.PI;const b=sh();b.position.z=.5;clamTop.add(b);clamTop.position.z=-.5;clam.add(a,clamTop);clam.traverse(o=>o.castShadow=true);clam.position.copy(at(.6,-.5,3));clam.rotation.y=COVEF.r;scene.add(clam);const l=bekle.bells=lensObj(LENS.bells[0],1.75);l.position.set(0,.03,.06);l.rotation.x=-.92;clam.add(l)}

/* 6 · Fener içi */
const lampY=LY+TOP+1.55;const lampG=new THREE.Group();lampG.position.set(LX,lampY,LZ);lampG.rotation.y=A0+1.2;scene.add(lampG);
{let i=0;for(const k of['gears','mirror','bells']){const l=lensObj(LENS[k][0],2.05);l.position.z=.24-i*.24;l.visible=false;l.traverse(o=>o.renderOrder=3);lampG.add(l);lensIn[k]=l;i++}}
const lampCore=glowSprite(V(LX,lampY,LZ),9,0xffdf9a);lampCore.material.opacity=0;
act(polar(DOOR,3.5,1.2),2.9,()=>has('door')?null:'Fenerin kapısını aç',()=>{if(!has('chest')){A.soft();return say('Kilitli. Anahtar evdeki sandıkta olmalı.','Ben')}if(!DONE3()){A.soft();return say('Anahtar uyuyor ama merceksiz fener yanmaz. Önce üçünü de bulayım.','Ben')}done('door',.8);A.click();A.hit(300,.7,.3,5);say('Açıldı. Tam altmış altı basamak.','Ben')});
{const p=polar(A0+1.75,2.86,TOP+.86);const m=prop(papers.L3.children[0].material.map,p,.24,.3,A0+1.75+Math.PI,-1.25);act(p,3.1,()=>'Dedenin son mektubunu oku',()=>inspect(papers.L3,{flip:1,ses:'L3',text:texts.L3}))}
const flameM=new THREE.MeshStandardMaterial({color:0xfff0d0,emissive:0xffc869,emissiveIntensity:.05,transparent:true,opacity:.85}),flame=new THREE.Mesh(new THREE.LatheGeometry([[0,-.10],[.035,-.085],[.052,-.045],[.048,.0],[.030,.065],[.012,.125],[0,.17]].map(a=>new THREE.Vector2(...a)),20),flameM);flame.position.set(LX,LY+TOP+1.13,LZ);flame.visible=false;scene.add(flame);
/* cam şişe, fitil yuvası ve ayar düğmesi */
{const k=kit(),o=c=>({to:k,c});put('metal',cyl(.075,.115,.09,24),LX,LY+TOP+.955,LZ,o(0xc79a4c));put('metal',cyl(.10,.10,.02,24),LX,LY+TOP+1.005,LZ,o(0xe0b050));put('cloth',cyl(.018,.018,.05,10),LX,LY+TOP+1.03,LZ,o(0xf0e6d0));const kn=polar(A0+1.2,.15,.96+TOP);put('metal',ball(.03,14,10),kn.x,kn.y,kn.z,o(0xe0b050));build(k);const c=new THREE.Mesh(new THREE.LatheGeometry([[.075,0],[.098,.05],[.112,.12],[.102,.20],[.074,.29],[.062,.38],[.066,.45]].map(a=>new THREE.Vector2(...a)),32),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.04,transparent:true,opacity:.17,side:2,envMapIntensity:1.5,depthWrite:false}));c.position.set(LX,LY+TOP+1.01,LZ);c.renderOrder=2;scene.add(c)}
let windUp=0;act(V(LX,lampY,LZ),2.6,()=>!has('door')?null:!has('lens')?'Üç merceği tak':!has('lit')?'Basılı tut: Lambayı yak':'Fenerin ışığını kullan',()=>{if(!has('lens')){done('lens',.82);['gears','mirror','bells'].forEach((k,i)=>later(i*.65,()=>{lensIn[k].visible=true;lensIn[k].userData.pop=1;A.bell([293.7,370,440][i],.2)}));say('Güneş, mercan, deniz. Tam yerine oturdular.','Ben');say('Şimdi lambayı yakma zamanı.','Ben')}else if(has('lit'))startBeam()},
 {holdIf:()=>has('lens')&&!has('lit'),hold(dt){windUp=clamp(windUp+dt/2.2);if(Math.random()<.2)A.hit(700,.05,.25,4);if(windUp>=1&&!has('lit')){done('lit',1);A.good();A.horn();say('Yandı! On yıl sonra yandı!','Ben');later(3.4,startBeam,'play')}},release(){},bar:()=>windUp});acts.at(-1).el=polar(A0+1.2,.17,.96+TOP);

/* Deniz camları */
const GLASS=[[1.1,58.3],[-9,52],[-22,27],[-32,20],[-52,-9],[-14,-8],[9,-52],[-13,-50],[24,-16],[49,-24],[27,34],[45,36]];
const glassM=[0x7fe0c4,0x7fc8f0,0xa8e07f,0xf0d07f].map(c=>new THREE.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.25,transparent:true,opacity:.88}));
const gems=GLASS.map(([x,z],i)=>{const g=new THREE.IcosahedronGeometry(.13,1);g.scale(1,.55,.8);const m=new THREE.Mesh(g,glassM[i%4]);m.position.set(x,ground(x,z)+.35,z);scene.add(m);m.add(glowSprite(V(),.8,0xbff5e0,m));act(m.position,2.7,()=>G.glass.includes(i)||m.al?null:'Deniz camını al',()=>{m.al=1;later(.45,()=>{m.al=0;G.glass.push(i);m.visible=false;A.tone(880,{d:.6,v:.12});A.tone(1320,{d:.8,v:.1,at:.09});save();hud();if(G.glass.length==1)say('Deniz camı. Dedem bunları kavanozda biriktirirdi.','Ben');if(G.glass.length==GLASS.length)say('Hepsini buldum! Kavanoz doldu.','Ben')})},{yak:1});return m});
