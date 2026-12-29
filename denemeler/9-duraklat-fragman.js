// Oyunun ortasında duraklat → fragmanı izle → kapat → kaldığın yerden devam et
exports.tur='canli';
exports.adimlar=async({p,ev,say,bek})=>{await p.setViewportSize({width:480,height:270});await bek(1000);await p.click('#go');await bek(2600);await p.mouse.move(150,150);await bek(700);await p.mouse.click(150,150);await bek(3500);await say('oyun',"mode+' '+G.kim",'play kiz');
  await p.keyboard.press('KeyP');await bek(600);await say('duraklatıldı',"mode+' '+paused+' '+$('go').textContent",'menu true Devam et');await p.click('#izle');await bek(1800);await say('fragman',"FILM.on+' '+A.ctx.state",'true suspended');
  await p.keyboard.press('KeyP');await p.keyboard.press('KeyW');await bek(400);await say('oyun tuşları fragmana karışmıyor',"mode+' '+paused+' '+FILM.on",'menu true true');await p.keyboard.press('Escape');await bek(500);await say('kapandı',"FILM.on+' '+A.ctx.state+' '+mode+' '+paused",'false running menu true');
  await p.click('#go');await bek(1200);const z=await ev('P.z');await p.keyboard.down('KeyW');await bek(3000);await p.keyboard.up('KeyW');await say('devam etti',`mode+' '+paused+' '+(P.z<${z}-.3)+' '+$('menu').hidden`,'play false true true')};
