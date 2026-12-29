// Değirmenin çıkrığı ve dişlileri, tepedeki sütunlarda ay ışığı aynaları
exports.hazirla="G.kim='erkek';A.start();G.f={read:1,chest:1};G.x=-39;G.z=3;apply();begin();day=dayTo;TT.run(1)";
exports.oyna=async({ev,say})=>{
  await say('çıkrığa',"TT.walk([[acts[3].pos.x+1.1,acts[3].pos.z+.9]])",/^ok/);await say('nişan',"TT.aim(3)",/Değirmenin başını çevir/);
  await say('rüzgâra döndü',"{use();let n=0;while(!aligned()&&n++<900)tick(1/30);unuse();TT.run(6);has('wind')+' '+(sailV>.5)}",'true true');
  await say('panoya',"{const q=bp(0,1,2.4);TT.walk([[q.x,q.z]])}",/^ok/);await say('nişan',"TT.aim(4)",'Dişlileri yerleştir');await ev('use();TT.run(1);0');
  await say('dişliler',"{for(let i=0;i<3;i++){TT.click(loose.find(g=>Math.abs(g.userData.r-pegs[i].need)<.01));TT.run(.4);TT.click(pegs[i].h);TT.run(.6)}gearsOk()+' '+mode}",'true play');
  await ev('TT.run(3.5);0');await say('mercek elde',"has('gears')+' '+mode",'true inspect');await ev('use();TT.run(3);0');await say('görev',"goalNow()[0]",'mirror');
  await say('sütunlara',"TT.walk([[-39,3],[-30,8],[-16,15],[-2,18],[3,2],[-4,-16],[-2,-33]])",/^ok/);await say('kedi tepeye geldi',"K.goal",'ruin');
  await say('aynalar',"{const need=[2,2,3,3];let out=[];for(let i=0;i<4;i++){const m=mirrors[i],px=RX+m.x+.9,pz=RZ+m.z+1.1;out.push(TT.walk([[px,pz]]).slice(0,2),TT.aim(5+i));let n=0;while(m.st!=need[i]&&n++<9){use();TT.run(.5)}}out.join(' ')+' '+has('mirrorRun')}",'ok Aynayı çevir ok Aynayı çevir ok Aynayı çevir ok Aynayı çevir true');
  await ev('TT.run(4);0');await say('mercek elde',"has('mirror')+' '+mode",'true inspect');await ev('TT.run(1);use();TT.run(2);0');await say('görev',"goalNow()[0]",'bells')};
exports.adimlar=async o=>{await o.ev(exports.hazirla+';0');await exports.oyna(o)};
