// sayfanın içinde çalışan yardımcılar: yürü, nişan al, tıkla, zamanı ilerlet
module.exports=`window.TT={walk(pts,run=1){for(const[x,z]of pts){let n=0;keys.KeyW=1;keys.ShiftLeft=run;while(Math.hypot(P.x-x,P.z-z)>.55&&n++<900){P.yaw=Math.atan2(-(x-P.x),-(z-P.z));tick(1/30)}if(n>=900){keys.KeyW=0;return'TAKILDI '+x+','+z+' @ '+P.x.toFixed(1)+','+P.z.toFixed(1)}}keys.KeyW=0;keys.ShiftLeft=0;for(let i=0;i<10;i++)tick(1/30);return'ok '+P.x.toFixed(1)+','+P.z.toFixed(1)+' y'+P.y.toFixed(1)},
aim(i){const a=typeof i=='number'?acts[i]:i,v=a.pos,d=V(),t=V();P.vx=P.vz=0;for(let k=0;k<26;k++){cam.getWorldDirection(d);t.copy(v).sub(cam.position).normalize();const e=wrap(Math.atan2(-t.x,-t.z)-Math.atan2(-d.x,-d.z)),f=Math.asin(t.y)-Math.asin(d.y);P.yaw+=e*.8;P.pitch=clamp(P.pitch+f*.8,-1.15,.95);tick(1/30)}return cur===a?a.txt:'HEDEF YOK: '+(cur&&cur.txt)},
click(o){const v=o.getWorldPosition(V()).project(cam);focus.cx=(v.x+1)/2*innerWidth;focus.cy=(1-v.y)/2*innerHeight;focusClick()},
run(s){for(let i=0;i<s*30;i++)tick(1/30)},
bas(k){G.kim=k||'kiz';A.start();begin();TT.run(.2)},
off(){composer.render=()=>{}}};TT.off();0`;
