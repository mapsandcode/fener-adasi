// Alt yazı ve başlıkları saydam PNG olarak çizer: node yazi.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{ALT}=require('./kurgu.js');
const F=__dirname+'/font/',C=__dirname+'/yazi/';fs.mkdirSync(C,{recursive:true});
// fontları gömülü ver
const css=fs.readFileSync(F+'a.css','utf8').replace(/url\((https:\/\/fonts\.gstatic\.com[^)]*)\)/g,(m,u)=>`url(data:font/woff2;base64,${fs.readFileSync(F+path.basename(u)).toString('base64')})`);
const G='text-shadow:0 0 34px rgba(18,14,40,.55),0 2px 10px rgba(18,14,40,.6)';
const alt=t=>`<div style="position:absolute;left:0;right:0;top:948px;height:132px;display:flex;align-items:center;justify-content:center;font:500 54px 'Alegreya Sans';color:#f6ead0;letter-spacing:.2px">${t}</div>`;
// büyük yazılar resmin içinde: alt üçte bir
const buyuk=(t,o={})=>`<div style="position:absolute;left:0;right:0;top:${o.y||770}px;text-align:center;font:400 ${o.s||74}px 'Yeseva One';color:#fff6e2;letter-spacing:.5px;${G}">${t}</div>`;
const kucuk=t=>`<div style="position:absolute;left:0;right:0;top:948px;height:132px;display:flex;align-items:center;justify-content:center;font:400 66px 'Yeseva One';color:#ffe9bd;letter-spacing:.5px">${t}</div>`;
const S={};ALT.forEach((a,i)=>S['alt'+String(i).padStart(2,'0')]=alt(a[2]));
S.b_kim=kucuk('Elif ya da Kerem ol.');
S.b_bul=kucuk('Dört bulmaca. Üç mercek.');
S.b_cam=kucuk('On iki deniz camı.');
S.b_tek=kucuk('Beş tekneyi eve getir.');
S.bas=`<div style="position:absolute;left:0;right:0;top:206px;text-align:center;font:400 196px 'Yeseva One';color:#fff6e2;letter-spacing:1px;line-height:1;text-shadow:0 0 60px rgba(255,206,120,.42),0 4px 22px rgba(10,10,40,.55)">Fener Adası</div>`;
S.alt_bas=`<div style="position:absolute;left:0;right:0;top:436px;text-align:center;font:500 54px 'Alegreya Sans';color:#ffe9bd;letter-spacing:.4px;${G}">Işığı geri getir.</div>`;
S.oyna=`<div style="position:absolute;left:0;right:0;top:956px;text-align:center;font:500 50px 'Alegreya Sans';color:#f6ead0">Tarayıcıda oynanır.</div>`;
S.kunye=`<div style="position:absolute;left:0;right:0;top:1024px;text-align:center;font:400 31px 'Alegreya Sans';color:#b9b0a0">Dedenin sesi ElevenLabs ile üretildi. Müzik çan şarkısından bestelendi.</div>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1920,height:1080}});
const sec=process.argv[2]?process.argv[2].split(','):Object.keys(S);
for(const k of sec){await p.setContent(`<style>${css}*{margin:0}body{background:transparent;width:1920px;height:1080px;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}</style>${S[k]}`);await p.evaluate(()=>document.fonts.ready);const w=await p.evaluate(()=>{const d=document.querySelector('div'),r=document.createRange();r.selectNodeContents(d);const q=r.getBoundingClientRect();return[Math.round(q.width),Math.round(q.top),Math.round(q.bottom),document.fonts.check("40px 'Yeseva One'",'ğışİ'),document.fonts.check("500 40px 'Alegreya Sans'",'ğışİ')]});await p.screenshot({path:C+k+'.png',omitBackground:true});console.log(k,w.join(' '))}
await b.close()})();
