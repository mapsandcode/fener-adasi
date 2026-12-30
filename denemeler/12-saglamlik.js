// Oyunun her halinde sıfır ve çok kısa süren kareler, uzun bekleyişler: sahnede ya da durumlarda bozuk sayı (NaN) kalıyor mu?
const TARA=`window.TARA=()=>{const k=new Set(),b=x=>typeof x=='number'&&x!==x,dizi=(a,n)=>{for(let i=0;i<a.length;i++)if(a[i]!==a[i]){k.add(n);return}},renk=(v,n)=>{if(b(v)||v&&v.toArray&&v.toArray().some(b))k.add(n)};
 scene.traverse(o=>{const n=o.name||o.type;if([...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()].some(b))k.add('konum '+n);dizi(o.matrixWorld.elements,'matris '+n);if(o.isInstancedMesh)dizi(o.instanceMatrix.array,'örnek '+n);if(o.isLight){renk(o.intensity,'ışık '+n);renk(o.color,'ışık '+n)}
  const g=o.geometry;if(g)for(const a in g.attributes){const q=g.attributes[a];if(q.usage!=35044||!g.userData.bak)dizi(q.array,'nokta '+n+'.'+a)}if(g)g.userData.bak=1;
  for(const m of[].concat(o.material||[])){for(const q in m)if(b(m[q]))k.add('malzeme '+n+'.'+q);for(const u in m.uniforms||{})renk(m.uniforms[u].value,'uniform '+u)}});
 for(const u in U)renk(U[u].value,'U.'+u);
 const gez=(o,n,d,g=new Set())=>{if(!o||typeof o!='object'||g.has(o)||d>3)return;g.add(o);if(ArrayBuffer.isView(o))return dizi(o,n);for(const q of Object.keys(o)){const v=o[q];if(b(v))k.add(n+'.'+q);else if(v&&typeof v=='object'&&!v.isObject3D&&!v.isMaterial&&!v.isTexture&&!v.isBufferGeometry)gez(v,n+'.'+q,d+1,g)}};
 for(const[n,o]of[['P',P],['kedi',K],['OY',OY],['KAM',KAM],['CP',CP],['kiz',KISI.kiz.s],['erkek',KISI.erkek.s]])gez(o,n,0);[...cam.position.toArray(),...cam.quaternion.toArray(),cam.fov].some(b)&&k.add('kamera');return[...k].slice(0,8).join(' | ')||'temiz'};
 window.KARIS=()=>{const l=[0,1/60,0,0,1e-7,1/144,1e-4,.05,0,1/30];for(let i=0;i<50;i++)tick(l[i%l.length]);return TARA()};0`;
exports.adimlar=async({ev,say})=>{await ev(TARA);const bak=async(ad,kod)=>{await ev(`{${kod}}0`);await say(ad,'KARIS()','temiz')};
  await bak('menü',"mode='menu'");await bak('seçim','secim(()=>{})');
  for(const[k,ad]of[['kiz','Elif'],['erkek','Kerem']]){await bak(ad+' başlangıç',`TT.bas('${k}')`);await bak(ad+' koşu',"keys.KeyW=1;keys.ShiftLeft=1;TT.run(1)");await bak(ad+' durma',"keys.KeyW=0;keys.ShiftLeft=0");
   await bak(ad+' mektup',"P.x=-.3;P.z=72.6;P.y=ground(P.x,P.z);inspect(papers.L1,{ses:'L1'})");
   await bak(ad+' kedi sevme',"hush();held&&(held.obj.visible=false);mode='play';K.x=0;K.z=60;K.y=null;K.route=[];P.x=.7;P.z=60.7;P.y=ground(P.x,P.z);P.yaw=Math.atan2(-(K.x-P.x),-(K.z-P.z));oyuncuKur();TT.run(.5);petStart()");
   await bak(ad+' merdivende 40 sn bekleme',"petKill();mode='play';G.f={read:1,chest:1,wind:1,gears:1,mirror:1,bells:1,door:1};P.tower=TAU*1.4;{const q=polar(A0+P.tower,1.9);P.x=q.x;P.z=q.z}P.y=LY+P.tower/(TAU*TURN)*TOP;keys.KeyW=1;TT.run(.5);keys.KeyW=0;TT.run(40)");
   await say(ad+' görünüyor',`(q=>Math.abs(q.y-P.y-.93)<.35?'evet':'hayır '+(q.y-P.y))(OY.K.B.kok.getWorldPosition(V()))`,'evet');
   await bak(ad+' fener odasında 40 sn bekleme',"P.tower=TAU*3+1.2;{const q=polar(A0+P.tower,1.6);P.x=q.x;P.z=q.z}P.y=LY+TOP;TT.run(40)");
   await say(ad+' ayakları bir arada',"(()=>{const l=OY.K.B.ayL.getWorldPosition(V()),r=OY.K.B.ayR.getWorldPosition(V());return Math.hypot(l.x-r.x,l.z-r.z)})()",Object.assign(v=>v<.32,{toString:()=>'en çok 0.32 m'}));
   await bak(ad+' ışık tutma','G.f.lens=G.f.lit=1;startBeam()');await bak(ad+' bitiş',"G.f.won=1;boats.forEach(b=>{b.in=b.on=true;b.dock=1});finale()")}
  /* bir kez bozulan iskelet sonraki karede toparlanmalı */await ev("mode='play';P.tower=null;OY.K.s.dr=NaN;tick(1/60);tick(1/60);0");await say('bozulunca toparlanma','TARA()','temiz')};
