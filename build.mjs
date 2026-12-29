// Kaynak parçalarını birleştirir (Node 18+, başka bir şey kurmak gerekmez):
//   node build.mjs          index.html (internet sitesi) ve OYNA.html (çift tıklayınca internetsiz açılan tek dosya)
//   node build.mjs claude   claude.html (claude.ai sayfası; kütüphane ve yazı tipleri dışarıdan gelir)
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ADRES='https://fener-adasi.vercel.app'; // oyunun internet adresi (paylaşım resmi için)
const PARCA=['1_head.html','2_world.js','3_build.js','3b_pamuk.js','3c_el.js','3e_kisi.js','3f_etek.js','3d_marti.js','4_game.js','4b_oyuncu.js','5_loop.js'];
const K=path.dirname(fileURLToPath(import.meta.url)),oku=(f,t='utf8')=>fs.readFileSync(path.join(K,f),t),yaz=(f,s)=>{fs.writeFileSync(path.join(K,f),s);console.log(f,(s.length/1e6).toFixed(2)+' MB')};
const degis=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw Error(`"${String(a).slice(0,60)}" ${n} kez bulundu, 1 kez olmalı`);return s.replace(a,()=>b)};
const listele=d=>fs.readdirSync(path.join(K,d),{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>path.relative(K,path.join(e.parentPath??e.path,e.name)).split(path.sep).join('/')).sort();
const veri=(f,tur)=>`data:${tur};base64,${oku(f,'base64')}`;

const kaynak=PARCA.map(f=>oku('src/'+f)).join('').replaceAll('%ADRES%',ADRES);
const HARITA='"three":"./three/three.module.min.js","three/addons/":"./three/addons/"',YAZI='<link rel="stylesheet" href="yazi/yazi.css">';

if(process.argv[2]==='claude'){
  let s=degis(kaynak,HARITA,'"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"');
  s=degis(s,YAZI,'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,500&family=Caveat:wght@500;700&family=Yeseva+One&display=swap">');
  yaz('claude.html',s.replace(/<meta (property="og:|name="twitter:)[^>]*>\n/g,'').replace(/<link rel="(icon|apple-touch-icon)"[^>]*>\n/g,''));
}else{
  const site=kaynak.replace(/<meta name="claude:search"[^>]*>\n/,'');
  yaz('index.html',site);
  // OYNA.html: kütüphane, yazı tipleri, modeller ve sesler sayfanın içinde (fragman yanındaki fragman.mp4'ten açılır)
  const harita={three:veri('three/three.module.min.js','text/javascript')};
  for(const f of listele('three/addons')){const ad=f.replace('three/addons/','three/addons/');
    const js=oku(f).replace(/((?:from|import)\s+['"])(\.[^'"]+)(['"])/g,(_,a,yol,z)=>a+path.posix.join(path.posix.dirname(ad),yol)+z);
    harita[ad]='data:text/javascript;base64,'+Buffer.from(js).toString('base64')}
  let s=degis(site,HARITA,Object.entries(harita).map(([k,v])=>`"${k}":"${v}"`).join(','));
  s=degis(s,YAZI,'<style>'+oku('yazi/yazi.css').replace(/url\(([^)]+\.woff2)\)/g,(_,f)=>`url(${veri('yazi/'+f,'font/woff2')})`)+'</style>');
  s=degis(s,'href="simge.svg"',`href="${veri('simge.svg','image/svg+xml')}"`).replace(/<link rel="apple-touch-icon"[^>]*>\n/,'').replace(/<meta (property="og:|name="twitter:)[^>]*>\n/g,'');
  const tur={'.json':'application/json','.webp':'image/webp','.mp3':'audio/mpeg'},paket=Object.fromEntries([...listele('modeller'),...listele('ses')].map(f=>[f,veri(f,tur[path.extname(f)])]));
  s=degis(s,'<script>\n/* açılış sorunları',`<script>window.VERI=${JSON.stringify(paket)};{const f=window.fetch;window.fetch=(u,o)=>f(VERI[u]||u,o)}</script>\n<script>\n/* açılış sorunları`);
  yaz('OYNA.html',s);
}
