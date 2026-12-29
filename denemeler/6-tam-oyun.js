// Yeni oyundan kazanma sahnesine kadar kesintisiz oynayış (Kerem ile); arada hiçbir şey hazır verilmez
const [ev1,degirmen,koy,fener]=['1-iskele-ev','2-degirmen-aynalar','3-koy','4-fener'].map(f=>require('./'+f+'.js'));
exports.adimlar=async o=>{const{ev,say,bek}=o;await ev("TT.bas('erkek');0");await say('yeni oyun',"JSON.stringify(G.f)+' '+mode",'{} play');
  await ev1.oyna(o);await degirmen.oyna(o);await say('tepeden inişe',"TT.walk([[-2,-42],[-2,-33]])",/^ok/);await koy.oyna(o);await say('koydan çıkış',"TT.walk([[39,-24]])",/^ok/);await fener.oyna(o);
  /* ışığı her teknenin biraz önüne tut, kayaların yanından dolaştır */
  await say('tekneler',`{let n=0;while(mode=='beam'&&!has('won')&&n++<30*420){const b=boats.filter(b=>b.on&&!b.in).sort((a,b)=>Math.hypot(a.x-HARB[0],a.z-HARB[1])-Math.hypot(b.x-HARB[0],b.z-HARB[1]))[0];if(b){let x=HARB[0]-b.x,z=HARB[1]-b.z;const d=Math.hypot(x,z);x/=d;z/=d;for(const[rx,rz,r]of SEAROCK){const u=rx-b.x,w=rz-b.z,q=Math.hypot(u,w);if(q<r+10&&u*x+w*z>0){const y=Math.sign(-u*z+w*x)||1,a=x,k=1.3*(1-q/(r+10))+.35;x+=y*z*k;z-=y*a*k;const l=Math.hypot(x,z);x/=l;z/=l}}
    const m=Math.min(11,d),tx=b.x+x*m-B.pos.x,tz=b.z+z*m-B.pos.z;B.yaw=Math.atan2(-tx,-tz);B.pitch=-Math.atan2(B.pos.y,Math.hypot(tx,tz))}tick(1/30)}boats.filter(b=>b.in).length+'/5 limanda, kazandı '+has('won')}`,'5/5 limanda, kazandı true');
  await ev('TT.run(4.5);0');await bek(1300);await ev('TT.run(1);0');await say('final',"mode+' '+!$('end').hidden+' '+$('stats').textContent",/^end true .*fenerci/);
  await ev("$('stay').click();0");await bek(1500);await ev('TT.run(1.5);0');await say('adada kal',"mode",'play');await say('kayıt',"{save();!!JSON.parse(localStorage.getItem(KAYIT)).f.won+''}",'true')};
