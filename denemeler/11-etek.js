// Elif'in eteği: her kare hızında sakin duruyor mu, bozulunca toparlanıyor mu, bacak kumaştan çıkıyor mu?
const kod=`(()=>{const K=KISI.kiz,E=K.etek,kv=(v,o)=>({v,gy:()=>0,gul:.2,...o}),saglam=()=>E.x.every(Number.isFinite)&&E.P.every(Number.isFinite);
 window.ET={
  /* etek ucunun üç saniyede gezdiği yer (mm) */
  gez(fps,v){const dt=1/fps,o=kv(v);for(let i=0;i<fps*3;i++)kisiPoz(K,dt,o);const lo=[],hi=[];for(let i=0;i<fps*3;i++){kisiPoz(K,dt,o);for(let c=0;c<E.M;c++)for(let q=0;q<3;q++){const k=c*3+q,d=E.x[((E.N-1)*E.M+c)*3+q];lo[k]=Math.min(lo[k]??9,d);hi[k]=Math.max(hi[k]??-9,d)}}
   let m=0;for(let c=0;c<E.M;c++)m=Math.max(m,Math.hypot(hi[c*3]-lo[c*3],hi[c*3+2]-lo[c*3+2]));return saglam()?Math.round(m*1000):-1},
  /* sıfır süren kareler ve düzensiz kare süreleri */
  sifir(){E.ilk=true;kisiPoz(K,1/60,kv(0));for(let i=0;i<5;i++)kisiPoz(K,0,kv(0));for(let i=0;i<30;i++)kisiPoz(K,i%4?1/60:0,kv(1.4));return saglam()},
  /* hesap bir kez bozulursa sonraki karelerde düzelmeli */
  bozul(){E.x[300]=NaN;kisiPoz(K,1/60,kv(0));kisiPoz(K,1/60,kv(0));return saglam()},
  /* uyluk ve baldır kapsüllerinin içine giren kumaş noktası */
  delik(v){const o=kv(v);let k=0,n=0;for(let i=0;i<60;i++)kisiPoz(K,1/60,o);for(let i=0;i<120;i++){kisiPoz(K,1/60,o);for(let j=E.M;j<E.n;j++){n++;for(let q=0;q<40;q+=8){const a=E.kap,X=a[q],Y=a[q+1],Z=a[q+2],dx=a[q+4]-X,dy=a[q+5]-Y,dz=a[q+6]-Z,px=E.x[j*3]-X,py=E.x[j*3+1]-Y,pz=E.x[j*3+2]-Z,s=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);if(s<0||s>1)continue;if(Math.hypot(px-dx*s,py-dy*s,pz-dz*s)<a[q+3]+(a[q+7]-a[q+3])*s-.004){k++;break}}}}return+(k/n*100).toFixed(2)}};return 0})()`;
const az=(n,m)=>Object.assign(v=>v>=0&&v<=n,{toString:()=>'en çok '+n+(m||'')});
exports.adimlar=async({ev,say})=>{await ev(`TT.bas('kiz');P.x=0;P.z=58;P.y=ground(0,58);oyuncuKur();0`);await ev(kod);
  await say('sıfır süren kareler',"ET.sifir()+''",'true');await say('bozulunca toparlanma',"ET.bozul()+''",'true');
  for(const f of[30,60,120,144])await say(`ayakta uç salınımı, ${f} kare (mm)`,`ET.gez(${f},0)`,az(60));
  for(const f of[30,60,144])await say(`yürürken uç salınımı, ${f} kare (mm)`,`ET.gez(${f},1.4)`,az(200));
  for(const f of[30,60,144])await say(`koşarken uç salınımı, ${f} kare (mm)`,`ET.gez(${f},4)`,az(280));
  for(const[a,v]of[['ayakta',0],['yürürken',1.4],['koşarken',4.5]])await say(`${a} bacağın kumaştan çıkması (%)`,`ET.delik(${v})`,az(.3))};
