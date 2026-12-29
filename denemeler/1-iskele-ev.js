// İskeledeki mektup, evdeki sandığın şifresi, değirmene yürüyüş
exports.hazirla="TT.bas('kiz')";
exports.oyna=async({ev,say})=>{
  await say('mektuba yürü',"TT.walk([[0,72.9]])",/^ok/);await say('nişan',"TT.aim(0)",'Mektubu oku');await ev("use();TT.run(1.5);0");await say('okuyor',"mode+' '+!!held",'inspect true');
  await ev("held.try+=Math.PI;TT.run(1);use();TT.run(.5);0");await say('görev',"JSON.stringify(G.f)+' '+goalNow()[0]+' '+mode",'{"read":1} chest play');
  await say('eve yürü',"TT.walk([[0,60],[-1,44],[-2,30],[-6,28],[-10.5,37.5],[-13.3,36.9],[-14.6,34.6],[-16.6,34.2]],0)",/^ok/);await say('kedi eve geldi',"K.goal",'house');
  await say('işleme',"TT.aim(1)",'İşlemeyi incele');await ev("use();TT.run(1);use();TT.run(.6);0");await say('sandık',"TT.aim(2)",'Sandığın kilidine bak');await ev("use();TT.run(1);0");
  await say('şifre',"{const w=[0,1,2,3];let n=0;for(let i=0;i<4;i++)while(mode=='focus'&&dials[i].userData.v!=w[i]&&n++<40){TT.click(dials[i]);TT.run(.1)}mode+' '+has('chest')}",'play true');
  await ev('TT.run(1.6);0');await say('mercek elde',"mode",'inspect');await ev('use();TT.run(1);0');await ev('use();TT.run(2);0');await say('görev',"JSON.stringify(G.f)+' '+goalNow()[0]+' '+mode",'{"read":1,"chest":1} gears play');
  await say('evden değirmene',"TT.walk([[-14.4,34.9],[-13.3,36.9],[-10.5,37.5],[-6,28],[-2,18],[-16,15],[-30,8],[-39,3]])",/^ok/);await say('kedi değirmene geldi',"K.goal",'mill')};
exports.adimlar=async o=>{await o.ev(exports.hazirla+';0');await exports.oyna(o)};
