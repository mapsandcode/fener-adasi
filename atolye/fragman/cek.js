// Fragman çekimi: node cek.js <mod> <çekim,çekim|hepsi>   mod: on (önizleme) | tam (bütün kareler + ses) | ses (yalnız ses)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const KOK='./',T3='node_modules/three/';
const ana=require.main===module,mod=ana?process.argv[2]||'on':'on',CEKIM=ana?require(path.resolve(process.env.CEKIM||__dirname+'/cekimler.js')):{},ist=process.argv[3]&&process.argv[3]!='hepsi'?process.argv[3].split(','):Object.keys(CEKIM);
const TUR={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.jpg':'image/jpeg','.png':'image/png'};
const FPS=30,on=mod=='on',W=on?960:1920,H=on?408:816;
const HTML=()=>{let h=fs.readFileSync(KOK+'index.html','utf8');const de=(a,b)=>{const n=h.split(a).length-1;if(n!=1)throw Error(n+'x '+a.slice(0,70));h=h.replace(a,()=>b)};
 de('/* oyun başlasın */',';window.T={ev:c=>eval(c)};renderer.setAnimationLoop(null);');de('renderer.setAnimationLoop(()=>tick(clock.getDelta()));','');
 de(' sky.position.copy(cam.position);\n',' window.CEK&&CEK(dt);sky.position.copy(cam.position);\n');de('{const foc=','{const foc=window.CEKG?CEKG():');de("const flash=async fn=>{busy=true;$('fade').style.opacity=1;await new Promise(r=>setTimeout(r,720));await fn();$('fade').style.opacity=0;busy=false};",'const flash=async fn=>{fn()};');
 if(process.env.GUNES!='0'&&h.includes('U.uSun.value.set(-Math.cos(el)*.84,Math.sin(el),Math.cos(el)*.54);'))de('U.uSun.value.set(-Math.cos(el)*.84,Math.sin(el),Math.cos(el)*.54);','U.uSun.value.set(-Math.cos(el)*.84,Math.sin(el),Math.cos(el)*.54).normalize();');
 de('if(fps<38&&scaleQ>.55&&!inmez&&document.hasFocus())','if(0)');de('cur=pick()','cur=window.CUR||pick()');de('hand.environmentIntensity=.7;composer.render(dt);','hand.environmentIntensity=.7;window.CEKS&&CEKS(dt);composer.render(dt);');de('const on=!men&&SEC.u==k,','const on=!men&&(SEC.u==k||window.IKI),');for(const x of['dur?cam.position.x:P.x','dur?cam.position.z:P.z','dur?cam.position.y:P.y+OY.K.D.boy*.9'])de(x,x.replace('dur?','dur||window.KBAK?'));de('Kk.root.visible=!giz;','Kk.root.visible=!giz&&!window.GIZ;');return h};
const HAZIR=fs.readFileSync(__dirname+'/sahne.js','utf8');
async function sayfa(b){const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|swiftshader|Failed to load/i.test(m.text()))console.log('LOG',m.text().slice(0,500))});let hz=0;p.on('pageerror',e=>{console.log('ERR',e.stack.slice(0,700));if(!hz)process.exit(1)});
 await p.addInitScript(()=>{let s=20261225;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
 await p.route('**/*',r=>{const u=r.request().url();if(u=='http://t.local/')return r.fulfill({contentType:'text/html',body:HTML()});if(u.startsWith('http://t.local/')){const f=KOK+decodeURIComponent(u.slice(15));return fs.existsSync(f)?r.fulfill({contentType:TUR[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})}
  const m=u.match(/three@0\.170\.0\/(.*)$/);if(m)return r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(T3+m[1])});if(/fonts\.googleapis/.test(u))return r.fulfill({contentType:'text/css',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(__dirname+'/font/a.css')});if(/fonts\.gstatic/.test(u)){const f=__dirname+'/font/'+path.basename(u);return fs.existsSync(f)?r.fulfill({contentType:'font/woff2',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)}):r.abort()}return r.abort()});
 await p.goto('http://t.local/');await p.waitForFunction('window.T',null,{timeout:240000});hz=1;return p}
const ac=()=>chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});module.exports={sayfa,HAZIR,ac};
if(require.main===module)(async()=>{const b=await ac();
for(const id of ist){const c=CEKIM[id];if(!c){console.log('yok',id);continue}
 if(!on){try{fs.mkdirSync(__dirname+'/kilit/'+id+'.'+mod,{recursive:false})}catch{continue}}
 const t0=Date.now(),p=await sayfa(b),ev=(s,...a)=>p.evaluate(([s,a])=>{window.AR=a;const r=T.ev(s);return r instanceof Promise?r.then(x=>x??0):r},[s,a]);
 try{const N=Math.round(c.sn*FPS);await ev(`(async()=>{await SAHNE_KUR(${N},${(c.kuyruk??2.5)},${on?1:0})})()`.replace('SAHNE_KUR','('+HAZIR+')'));
  await ev(`{TT.off();${c.hazir||''};TT.ilk();0}`);
  await ev(`{let cp=V(),cl=V(),cf=40,t=0,u=0,dt=1/${FPS};const N=${N};${c.on||''};window.KARE=i=>{t=i/${FPS};u=N>1?i/(N-1):0;${c.kare||''}};window.CEK=d=>{${c.kam};TT.kur(cp,cl,cf,t)};window.CEKS=d=>{${c.son||''}};0}`);
  const al=on?(c.al||[.03,.5,.97]).map(q=>Math.round(q*(N-1))):null,cik=__dirname+'/kare/'+id;if(mod=='tam'){fs.mkdirSync(cik,{recursive:true})}
  const EK=process.env.EKSIK,boy=i=>{try{const b=fs.readFileSync(`${cik}/${String(i).padStart(4,'0')}.jpg`);for(let k=2;k<b.length;){const m=b[k+1];if(m>=0xC0&&m<=0xC2)return b.readUInt16BE(k+7)==W;k+=2+b.readUInt16BE(k+2)}}catch{}return false},iyi=EK?Array.from({length:N},(_,i)=>boy(i)):[];
  for(let i=0;i<N;i++){const komsu=EK&&iyi[i]&&i+1<N&&!iyi[i+1],ciz=on?al.includes(i):mod=='tam'&&(!EK||!iyi[i]||komsu);const d=await ev(`TT.kare(${i},${ciz?1:0},${on?.9:.96})`);if(ciz){const bf=Buffer.from(d.split(',')[1],'base64');fs.writeFileSync(on?`${__dirname}/on/${id}_${al.indexOf(i)}.jpg`:komsu?`${__dirname}/on/komsu_${id}_${i}.jpg`:`${cik}/${String(i).padStart(4,'0')}.jpg`,bf)}}
  if(!on&&!EK){const s=await ev('TT.ses()');fs.writeFileSync(`${__dirname}/ses/${id}.raw`,Buffer.from(s,'base64'))}
  if(c.sor)console.log(id,'sorgu',JSON.stringify(await ev(c.sor)));
  console.log(id,N+' kare',((Date.now()-t0)/1000).toFixed(0)+' sn')}catch(e){console.log(id,'HATA',e.message.slice(0,700));if(!on)fs.rmSync(__dirname+'/kilit/'+id+'.'+mod,{recursive:true,force:true})}
 await p.close()}
await b.close()})();
