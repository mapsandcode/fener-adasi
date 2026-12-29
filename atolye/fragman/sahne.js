async(N,kuyruk,on)=>{const FPS=30,sr=48000,son=N/FPS+kuyruk;
 /* oyunun sesi çevrimdışı kaydedilir */
 const oc=new OfflineAudioContext(2,Math.ceil(son*sr),sr);let ft=0;Object.defineProperty(oc,'currentTime',{get:()=>ft,configurable:true});oc.resume=()=>{};const O=window.AudioContext;window.AudioContext=function(){return oc};opt.mus=0;opt.sfx=.8;opt.ses=0;A.start();window.AudioContext=O;
 for(let i=0;i<150&&!(A.buf.L1&&A.buf.marti&&A.buf.miyav&&A.buf.L3);i++)await new Promise(r=>setTimeout(r,100));
 opt.goz=false;opt.q=on?1:2;quality();const L=document.getElementById('load');if(L)L.hidden=true;
 window.TT={gt:0,off(){this.r??=composer.render;composer.render=()=>{}},on(){composer.render=this.r},
  /* çekimden önce sahne sessizce yerleşir */
  run(s){for(let i=0;i<Math.round(s*FPS);i++)tick(1/FPS)},
  bas(k,f={},g=[]){G=blank();G.kim=k||'kiz';G.f={...f};G.glass=g;apply();begin();hush();P.tower=null;return this},
  gun(d){dayTo=day=d;setDay(d)},
  yer(f,x,z){return[f.x+x*Math.cos(f.r)+z*Math.sin(f.r),f.z-x*Math.sin(f.r)+z*Math.cos(f.r)]},
  koy(x,z,lx,lz,pt=-.05){P.x=x;P.z=z;P.tower=null;P.vx=P.vz=0;P.y=ground(x,z);P.yaw=Math.atan2(-(lx-x),-(lz-z));P.pitch=pt;oyuncuKur()},
  don(x,z){P.yaw=Math.atan2(-(x-P.x),-(z-P.z))},
  yuru(pts,kos=0){this.yol=pts.slice();keys.KeyW=1;keys.ShiftLeft=kos},
  adim(){if(!this.yol)return;const q=this.yol[0];if(!q){keys.KeyW=0;keys.ShiftLeft=0;this.yol=null;return}if(Math.hypot(P.x-q[0],P.z-q[1])<.6){this.yol.shift();return this.adim()}const y=Math.atan2(-(q[0]-P.x),-(q[1]-P.z));P.yaw+=wrap(y-P.yaw)*.16},
  kedi(x,z,y,o={}){K.x=x;K.z=z;K.y=null;K.v=0;K.route=[];K.yaw=y;if(o.otur!=null)CP.sit=o.otur;K.idle=o.idle||0},
  /* yumuşak yol: noktalar arasında Catmull-Rom */
  egri(p,u){const n=p.length-1,a=clamp(u)*n,i=Math.min(n-1,Math.floor(a)),f=a-i,g=k=>p[Math.max(0,Math.min(n,k))],r=[];for(let j=0;j<p[0].length;j++){const A=g(i-1)[j],B=g(i)[j],C=g(i+1)[j],D=g(i+2)[j];r.push(.5*(2*B+(C-A)*f+(2*A-5*B+4*C-D)*f*f+(3*B-A-3*C+D)*f*f*f))}return r},
  yum(u,k=.5){/* başı ve sonu yumuşak, ortası sabit hız */const a=k/2;if(u<a)return u*u/(2*a)/(1-a);if(u>1-a)return 1-(1-u)*(1-u)/(2*a)/(1-a);return(u-a/2)/(1-a)},
  kur(p,l,f,t){const e=.006;cam.position.copy(p);const q=l.clone(),d=p.distanceTo(l)*e;q.x+=Math.sin(t*1.1)*d*.8+Math.sin(t*2.3+1)*d*.35;q.y+=Math.sin(t*.9+2)*d*.7+Math.sin(t*2.0)*d*.3;cam.up.set(0,1,0);cam.lookAt(q);if(Math.abs(cam.fov-f)>1e-3){cam.fov=f;cam.updateProjectionMatrix()}cam.updateMatrixWorld();KAM.yk=9;KAM.b=0},
  ilk(){this.gt=0;ft=0;$('hud').hidden=true},
  kare(i,ciz,q){ft=i/FPS;if(window.KARE)KARE(i);this.adim();if(ciz){this.on();tick(1/FPS);const u=renderer.domElement.toDataURL('image/jpeg',q);this.off();return u}tick(1/FPS);return 0},
  async ses(){delete oc.currentTime;const b=await oc.startRendering(),L=b.getChannelData(0),Rr=b.getChannelData(1),q=new Int16Array(L.length*2);for(let i=0;i<L.length;i++){q[2*i]=clamp(L[i],-1,1)*32767;q[2*i+1]=clamp(Rr[i],-1,1)*32767}let s='';const u=new Uint8Array(q.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}};
 /* gölge penceresi fragman kamerasının önünde */
 window.CEKG=()=>{const d=cam.getWorldDirection(V());d.y=0;d.normalize();return V(cam.position.x+d.x*20,Math.min(14,cam.position.y),cam.position.z+d.z*20)};window.CEK=null;window.CEKS=null}
