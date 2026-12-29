// Fenerin kapısı, döner merdiven, mercekler ve ışığın yanması
exports.hazirla="G.kim='kiz';A.start();G.f={read:1,chest:1,wind:1,gears:1,mirror:1,bells:1};G.x=39;G.z=-24;apply();begin();day=dayTo;setDay(day);TT.run(.5)";
exports.oyna=async({ev,say,bek})=>{
  await say('koydan fenere',"TT.walk([[27,-10],[14,6],[-2,18],[12,20],[24,25],[33.4,31.4]])",/^ok/);await say('kapı',"TT.aim(15)",'Fenerin kapısını aç');await ev('use();TT.run(2);0');await say('içeri',"TT.walk([[37.6,30.4]])",/^ok/);
  await say('merdiven',"{let n=0,gz=0;keys.KeyW=1;while(P.tower<TAU*3+.9&&n++<4000){const t=polar(A0+P.tower+.35,1.95);P.yaw=Math.atan2(-(t.x-P.x),-(t.z-P.z));tick(1/30);if(!OY.ren)gz++}keys.KeyW=0;TT.run(.3);'tepeye vardı '+(P.y-LY>13.5)+', kişinin görünmediği kare '+gz}",'tepeye vardı true, kişinin görünmediği kare 0');
  await say('mercek',"TT.aim(acts.find(a=>a.holdIf))",'Üç merceği tak');await ev('use();TT.run(3);TT.aim(acts.find(a=>a.holdIf));use();TT.run(2.8);unuse();0');await say('fener yandı',"has('lit')+' '+mode",'true play');
  await ev('TT.run(4);0');await bek(1000);await ev('TT.run(3);0');await say('ışık elde',"mode+', bekleyen tekne '+boats.filter(b=>b.on).length",'beam, bekleyen tekne 1');
  await say('kayıt',"{save();const k=JSON.parse(localStorage.getItem(KAYIT));k.kim+' '+Object.keys(k.f).length}",/^(kiz|erkek) \d+$/)};
exports.adimlar=async o=>{await o.ev(exports.hazirla+';0');await exports.oyna(o)};
