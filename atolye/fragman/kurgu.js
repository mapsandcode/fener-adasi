// Fragmanın zaman çizelgesi. Bütün anlar müziğe göre (saniye). BAS: baştaki siyah boşluk
const BAS=.5,FPS=30;
const CEK=[['acilis',0,4],['iskele',4,7],['secim',7,10],['fener',10,13],['oku',13,15],['mektup',15,18],['pamuk',18,21],['kosu',21,23,55/30],['sevme2',23,25],['sevme3',25,27],['ev',27,29],['sandik',29,32],['degirmen',32,34],['yelken',34,36],['disli',36,38],['ayna1',38,40],['ayna2',40,42],['ayna3',42,44],['can1',44,47],['can2',47,50],['marti',50,52],['cam',52,54],['tirman',54,57],['merdiven',57,60],['mercek',60,63],['lamba',63,65],['yandi',65,71],['tekne',71,75],['liman',75,79],['cay',79,84],['son',84,93.2]];
// bir sonraki çekime yumuşak geçiş (saniye)
const GEC={acilis:.3,secim:.3,oku:.3,mektup:.3,cam:.6,liman:.6,cay:.6,tirman:.3};
// dedenin sesi: dosya, kaynaktaki baş, son, fragmandaki an
const SES=[['L1',.15,6.5,1.5],['L1',8.13,10.15,10.29],['L1',10.2,14.75,12.92],['L1',23.45,27.1,18.3],['L1',17.48,20.45,27.1],['L2',4.2,7.6,32.3],['L2',8.1,12.4,38.1],['L2',13.0,15.2,43.95],['L2',15.3,17.6,47.25],['L2',18.15,21.05,54.35],['L2',21.55,24.4,61.9],['L3',3.0,4.2,71.45],['L3',19.14,21.55,79.7]];
// alt yazılar: baş, son, yazı
const ALT=[[1.55,3.35,'Canım torunum,'],[3.45,7.0,'bu mektubu okuyorsan iskeleye ayak bastın demektir.'],[7.0,8.15,'Hoş geldin.'],[10.35,12.7,'Fener on yıldır yanmıyor.'],[13.0,17.7,'Merceklerini adanın üç yerine sakladım, sabırsız biri bulup satmasın diye.'],[18.4,20.45,'Yolu karıştırırsan Pamuk’u izle.'],[20.5,22.3,'O her şeyi bilir.'],[27.15,30.4,'Fenerin anahtarı evde, sandığın içinde.'],[32.35,34.3,'Güneş merceği değirmende.'],[34.4,35.9,'Rüzgârı dinle.'],[38.3,40.7,'Mercan merceği eski sütunlarda.'],[40.75,42.7,'Işığın yolunu çiz.'],[44.05,46.5,'Deniz merceği doğudaki koyda.'],[47.3,49.7,'Denizin söylediğini tekrar et.'],[54.4,57.7,'Üçü bir araya gelince fenerin tepesine çık.'],[61.95,64.9,'Beş teknenin beşi de o ışığı bekler.'],[71.5,73.1,'Işığı tekneye tut.'],[79.7,82.6,'Beşi de bağlanınca bana bir çay koy.']];
// büyük yazılar: görsel, baş, son
const BUY=[['b_kim',8.4,9.95],['b_bul',50.1,51.95],['b_cam',52.05,54.0],['b_tek',73.3,75.6],['alt_bas',87.0,99],['oyna',88.7,99],['kunye',88.7,99]];
module.exports={BUY,BAS,FPS,CEK,GEC,SES,ALT,SON:94.6};
if(require.main===module)console.log(JSON.stringify(module.exports));
