// Oyunu gerçek bir tarayıcıda kendi kendine oynatır ve sonuçları denetler.
//   npm i playwright && npx playwright install chromium      (bir kez)
//   node denemeler/calistir.js                hepsi (aynı anda en çok üçü)
//   node denemeler/calistir.js 2-degirmen     yalnız biri
//   node denemeler/calistir.js 7-menu dik     dik telefon ekranında (yatik: yatık telefon)
// Sayfa yerel bir sunucudan açılır; dış internete giden bütün istekler kapalıdır.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),{spawn}=require('child_process');
const KOK=path.join(__dirname,'..'),TUR={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4'};
const GL=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
/* sayfaya deneme kapısı aç; adım adım denemelerde oyunun kendi döngüsünü durdur */
const kapi=(h,canli)=>{const a='/* oyun başlasın */',d='renderer.setAnimationLoop(()=>tick(clock.getDelta()));';for(const k of[a,d])if(h.split(k).length!==2)throw Error('başlangıç satırı bulunamadı: '+k);
  return h.replace(a,()=>';window.T={ev:c=>eval(c)};'+(canli?'':'renderer.setAnimationLoop(null);')).replace(d,()=>canli?d:'')};
/* yerel sunucu: parçalı istek destekli. Denemedeki tarayıcı H.264 açamadığı için fragmanın yerine kısa bir WebM verir */
const sunucu=(S,canli)=>http.createServer(async(q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(KOK,u);S.istek.push(u);
  if(u==='/index.html'){r.writeHead(200,{'content-type':TUR['.html']});return r.end(kapi(fs.readFileSync(f,'utf8'),canli))}
  if(S.kapali?.test(u)){r.writeHead(503);return r.end()}
  if(u==='/fragman.mp4'){const vid=q.headers['sec-fetch-dest']==='video',b=fs.readFileSync(path.join(__dirname,'ornek.webm'));S.log.push((vid?'video ':'fetch ')+(q.headers.range||'-'));
    if(S.mod==='yok'||S.mod==='kirik'&&vid){r.writeHead(404);return r.end()}
    if(S.mod==='parca'&&q.headers.range){const m=q.headers.range.match(/bytes=(\d+)-(\d*)/),a=+m[1],z=m[2]?+m[2]:b.length-1;r.writeHead(206,{'content-type':'video/mp4','accept-ranges':'bytes','content-range':`bytes ${a}-${z}/${b.length}`,'content-length':z-a+1});return r.end(b.subarray(a,z+1))}
    r.writeHead(200,{'content-type':'video/mp4','content-length':b.length});if(!S.yavas)return r.end(b);
    for(let i=0;i<8;i++){r.write(b.subarray(Math.floor(b.length*i/8),Math.floor(b.length*(i+1)/8)));await new Promise(o=>setTimeout(o,S.yavas))}return r.end()}
  if(f.startsWith(KOK)&&fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200,{'content-type':TUR[path.extname(f)]||'application/octet-stream'});return r.end(fs.readFileSync(f))}
  console.log('  404',u);r.writeHead(404);r.end()});
async function biri(ad,ekran){const D=require(path.join(__dirname,ad+'.js')),S={mod:'parca',log:[],istek:[],yavas:0},canli=D.tur==='canli';let kotu=0,iyi=0;
  const esit=(n,v,b)=>{const g=typeof b==='string'?v===b:b instanceof RegExp?b.test(v):b===undefined?null:b(v);if(g===false){kotu++;console.log('✗',n,'→',v,'  (beklenen',String(b)+')')}else{if(g)iyi++;console.log(g?'✓':' ',n,'→',String(v).slice(0,300))}return g};
  const srv=sunucu(S,canli);await new Promise(o=>srv.listen(0,'127.0.0.1',o));const kok=`http://127.0.0.1:${srv.address().port}/`;
  if(D.tur==='ozel'){await D.adimlar({chromium,GL,KOK,TUR,kok,S,esit,kapi})}
  else{const vp={dik:{width:390,height:780},yatik:{width:780,height:360}}[ekran],b=await chromium.launch({args:GL}),p=await b.newPage({viewport:vp||{width:1120,height:640},hasTouch:!!vp,isMobile:!!vp});
    p.on('pageerror',e=>{kotu++;console.log('✗ sayfa hatası',e.stack.slice(0,500))});p.on('console',m=>{if(m.type()==='error'&&!/GPU stall|swiftshader/i.test(m.text())&&!(D.beklenenHata&&D.beklenenHata.test(m.text()))){kotu++;console.log('✗ konsol',m.text().slice(0,300))}});
    await p.route(/^https:/,r=>{kotu++;console.log('✗ dış istek',r.request().url());return r.abort()});
    await p.goto(kok);await p.waitForFunction('window.T',null,{timeout:120000});
    const ev=c=>p.evaluate(c=>{const r=T.ev(c);return r instanceof Promise?r.then(()=>0):r},c),say=async(n,c,b)=>esit(n,await ev(c),b);
    if(!canli){await p.setViewportSize({width:320,height:200});await ev(require('./yardim.js'))}
    try{await D.adimlar({p,ev,say,S,esit,ekran,bek:ms=>p.waitForTimeout(ms)})}catch(e){kotu++;console.log('✗ adım',e.message.slice(0,700))}await b.close()}
  srv.close();console.log(kotu?`KALDI ${ad}: ${kotu} sorun`:`GEÇTİ ${ad}: ${iyi} denetim`);process.exit(kotu?1:0)}
async function hepsi(){const adlar=fs.readdirSync(__dirname).filter(f=>/^\d+-.*\.js$/.test(f)).map(f=>f.slice(0,-3)).sort((a,b)=>parseInt(a)-parseInt(b)),sonuc=[];let i=0;
  const isci=async()=>{while(i<adlar.length){const ad=adlar[i++];await new Promise(o=>{const c=spawn(process.execPath,[__filename,ad]);let t='';c.stdout.on('data',d=>t+=d);c.stderr.on('data',d=>t+=d);c.on('close',k=>{sonuc.push([ad,k]);console.log(k?t:t.trim().split('\n').pop());o()})})}};
  await Promise.all([isci(),isci(),isci()]);const k=sonuc.filter(s=>s[1]);console.log(k.length?`\n${k.length} deneme kaldı: `+k.map(s=>s[0]).join(', '):`\n${sonuc.length} denemenin hepsi geçti`);process.exit(k.length?1:0)}
process.argv[2]?biri(process.argv[2].replace(/\.js$/,''),process.argv[3]):hepsi();
