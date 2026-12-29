// Koydaki kabuk ve çan ezgisi (3, 4 ve 5 notalık üç tur)
exports.hazirla="G.kim='kiz';A.start();G.f={read:1,chest:1,wind:1,gears:1,mirror:1};G.x=-2;G.z=-33;apply();begin();day=dayTo;TT.run(1)";
exports.oyna=async({ev,say})=>{
  await say('koya',"TT.walk([[-4,-16],[3,2],[14,6],[27,-10],[39,-24]])",/^ok/);await say('kedi koya geldi',"K.goal",'cove');
  await say('kabuk',"TT.walk([[acts[14].pos.x-1.1,acts[14].pos.z+1]]).slice(0,2)+' '+TT.aim(14)",'ok Deniz kabuğunu dinle');await ev('use();TT.run(1.7);0');
  await say('çanlar',"{let out=[];for(let r=1;r<=3;r++){let g=0;while((playing||jobs.length)&&g++<60)TT.run(.25);for(let i=0;i<r+2;i++){const n=SONG[i];if(!out.length)out.push(TT.walk([[42.8,-24.8]]).slice(0,2));P.x=S.cove[0]+Math.sin(COVEF.r)*2.6;P.z=S.cove[1]+Math.cos(COVEF.r)*2.6;TT.run(.2);out.push(TT.aim(9+n)=='Çanı çal'?'♪':'?');use();TT.run(.5)}}out.join('')+' '+has('bellsRun')}",'ok♪♪♪♪♪♪♪♪♪♪♪♪ true');
  await ev('TT.run(4.8);0');await say('mercek elde',"has('bells')+' '+mode",'true inspect');await ev('use();TT.run(3);0');await say('görev',"goalNow()[0]",'door')};
exports.adimlar=async o=>{await o.ev(exports.hazirla+';0');await exports.oyna(o)};
