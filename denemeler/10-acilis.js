// Sayfa farklı koşullarda ne gösteriyor? Kendi kendine yeten site, çift tıklama, 3B desteği olmayan tarayıcı, kopuk bağlantı
const fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('url');exports.tur='ozel';
exports.adimlar=async({chromium,GL,KOK,kok,S,esit,kapi})=>{
  const ac=async(url,{gl=true,bekle}={})=>{const b=await chromium.launch({args:gl?GL:['--disable-gpu','--disable-3d-apis','--disable-software-rasterizer']}),p=await b.newPage({viewport:{width:900,height:520}}),dis=[];await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>{dis.push(r.request().url());return r.abort()});
    await p.goto(url);const t=Date.now();let d;do{await p.waitForTimeout(500);d=await p.evaluate(()=>({yazi:document.getElementById('loadT')?.textContent||'',menu:!document.getElementById('menu').hidden&&!document.getElementById('load')}))}while(!d.menu&&!(bekle&&bekle.test(d.yazi))&&Date.now()-t<45000);return{b,p,d,dis}};
  const bir=async()=>{let o=await ac(kok);esit('site açılıyor',String(o.d.menu),'true');esit('dış adrese istek',String(o.dis.length),'0');await o.b.close();
    o=await ac(pathToFileURL(path.join(KOK,'index.html')).href,{bekle:/OYNA/});esit('index.html çift tıklanınca',o.d.yazi,'Bilgisayarında oynamak için bu klasördeki OYNA.html dosyasına çift tıkla.');await o.b.close()};
  const iki=async()=>{if(!fs.existsSync(path.join(KOK,'OYNA.html')))return console.log('  OYNA.html yok, atlandı (node build.mjs üretir)');
    const g=fs.mkdtempSync(path.join(os.tmpdir(),'fener-'));fs.writeFileSync(path.join(g,'OYNA.html'),kapi(fs.readFileSync(path.join(KOK,'OYNA.html'),'utf8'),true));fs.copyFileSync(path.join(__dirname,'ornek.webm'),path.join(g,'fragman.mp4'));
    const o=await ac(pathToFileURL(path.join(g,'OYNA.html')).href),{p}=o,ev=c=>p.evaluate(c=>T.ev(c),c),bek=ms=>p.waitForTimeout(ms);esit('OYNA.html çift tıklayınca açılıyor',String(o.d.menu),'true');esit('internete gerek duymuyor',String(o.dis.length),'0');await p.setViewportSize({width:480,height:270});
    esit('yazı tipleri içinde',await ev("['400 20px \"Yeseva One\"','500 20px \"Alegreya Sans\"','700 20px Caveat'].every(f=>document.fonts.check(f,'ğışİ'))+''"),'true');
    await p.click('#izle');await bek(2500);esit('fragman yanındaki dosyadan oynuyor',await ev("FILM.on+' '+!FILM.v.paused"),'true true');await p.keyboard.press('Escape');await bek(400);
    await p.click('#go');await bek(3500);await p.mouse.move(150,150);await bek(1200);await p.mouse.click(150,150);await bek(4500);esit('oynanıyor',await ev("mode+' '+G.kim"),'play kiz');for(let i=0;i<30&&await ev('Object.keys(A.buf).length')<6;i++)await bek(500);esit('sesler içinde',await ev("Object.keys(A.buf).sort().join()"),'L1,L2,L3,S1,marti,miyav');await o.b.close();fs.rmSync(g,{recursive:true})};
  const uc=async()=>{let o=await ac(kok,{gl:false,bekle:/3B/});esit('3B desteği yoksa',o.d.yazi,/^Bu tarayıcı 3B görüntü açamıyor\./);await o.b.close();
    S.kapali=/^\/three\//;o=await ac(kok,{bekle:/koptu/});esit('kütüphane inmezse',o.d.yazi,'Bağlantı koptu. Sayfayı yenile.');await o.b.close();
    S.kapali=/^\/modeller\//;o=await ac(kok,{bekle:/koptu/});await o.p.waitForTimeout(1500);esit('modeller inmezse',await o.p.textContent('#loadT'),'Bağlantı koptu. Sayfayı yenile.');await o.b.close();
    S.kapali=/\.woff2$/;o=await ac(kok);esit('yazı tipleri inmezse de açılıyor',String(o.d.menu),'true');await o.b.close()};
  await Promise.all([bir().then(uc),iki()])};
