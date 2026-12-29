// Gerçek zamanlı açılış: menü, oyuncu seçimi, yürüyüş, harita, duraklatma
exports.tur='canli';
exports.adimlar=async({p,say,bek,ekran,ev})=>{const etek=()=>say('Elif\'in eteği görünüyor',"(E=>E.m.visible&&!!E.m.parent&&E.P.every(Number.isFinite)&&E.P.some(x=>x>.1))(KISI.kiz.etek)+''",'true');
  if(!ekran)await p.setViewportSize({width:480,height:270});await bek(2500);await say('menü',"mode+' yükleme ekranı '+!!$('load')+' menü '+!$('menu').hidden",'menu yükleme ekranı false menü true');
  await say('düğmeler',"[...document.querySelectorAll('#mMain nav button')].filter(b=>!b.hidden).map(b=>b.textContent).join(' | ')",'Oyna | Fragmanı izle | Ayarlar | Kontroller | Yapım');
  await say('yazı tipleri',"['400 20px \"Yeseva One\"','500 20px \"Alegreya Sans\"','700 20px Caveat'].every(f=>document.fonts.check(f,'ğışİ'))+''",'true');
  if(ekran){await p.tap('#go');await bek(3500);await say('seçim',"mode",'sec');await etek();const v=p.viewportSize();await p.touchscreen.tap(v.width*.3,v.height*.5);await bek(5000);await say('oyun',"mode+' '+G.kim",/^play (kiz|erkek)$/);return}
  await p.click('#go');await bek(3500);await say('seçim',"mode",'sec');await etek();await p.mouse.move(150,150);await bek(1500);await say('üstünde',"SEC.u",'kiz');await p.mouse.click(150,150);await bek(5000);await say('oyun',"mode+' '+G.kim+' kilit '+locked",'play kiz kilit true');
  const z=await ev('P.z');await p.keyboard.down('KeyW');for(let i=0;i<50&&await ev('P.z')>z-.6;i++)await bek(500);/* yavaş bilgisayarda da yetsin */await p.keyboard.up('KeyW');await say('yürüdü',`P.z<${z}-.5?'evet':'hayır '+P.z`,'evet');
  await p.keyboard.press('KeyM');await bek(900);await say('harita',"mapOn+''",'true');await p.keyboard.press('KeyM');await bek(700);await p.keyboard.press('KeyP');await bek(900);await say('duraklat',"mode+' '+paused",'menu true')};
