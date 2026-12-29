# Fener Adası

![Fener Adası](kapak.jpg)

Gün batımında küçük bir Ege adası, on yıldır sönük bir deniz feneri ve denizde bekleyen beş tekne. Torun Elif ya da Kerem olarak adaya çıkarsın, dedenin mektuplarını izlersin, dört bulmacayı çözüp üç merceği bulursun. Feneri yakıp ışığıyla beş tekneyi limana getirince kazanırsın. Yol boyunca kedi Pamuk yanındadır. Korku da süre sınırı da yok.

**Oyna: [fener-adasi.vercel.app](https://fener-adasi.vercel.app)**

İnternetsiz oynamak için bu klasördeki `OYNA.html` dosyasına çift tıkla.

## Kontroller

| Tuş | Ne yapar |
| --- | --- |
| W A S D | Yürü |
| Shift | Koş |
| Fare | Etrafına bak, eldeki nesneyi çevir |
| E ya da tıklama | Kullan, al, bırak |
| Pamuk’un yanında E | Kediyi sev |
| Boşluk | Kâğıdın arkasına bak |
| M | Harita |
| V | Kamerayı değiştir |
| P ya da Esc | Duraklat |

Telefonda soldaki daireyle yürünür, ekranı sürükleyerek bakılır.

## Klasörde ne var

| Dosya | İçinde ne var |
| --- | --- |
| `index.html` | Sitedeki oyun (`build.mjs` üretir) |
| `OYNA.html` | Oyunun tek dosyalık masaüstü sürümü (`build.mjs` üretir) |
| `src/` | Oyunun kaynak kodu, sırayla birleşen parçalar |
| `modeller/`, `ses/`, `yazi/`, `three/` | Kişiler ve kedi, ses kayıtları, yazı tipleri, 3B kütüphanesi |
| `fragman.mp4` | Menüdeki “Fragmanı izle” düğmesinin videosu |
| `denemeler/` | Oyunu kendi kendine oynatıp sonucu denetleyen betikler |
| `atolye/` | Modellerin, müziğin ve fragmanın yapıldığı betikler (kayıt için; oyuna gerekmez) |

## Oyunu değiştirmek

1. `src/` içindeki ilgili dosyayı düzenle.
2. `node build.mjs` komutunu çalıştır. `index.html` ve `OYNA.html` yenilenir.
3. Değişikliği GitHub’a gönder. Vercel siteyi kendiliğinden günceller.

Göndermeden önce denemek için: `npm i playwright`, `npx playwright install chromium`, sonra `node denemeler/calistir.js`.

## Kaynaklar ve lisanslar

- 3B kütüphanesi: [Three.js](https://threejs.org) 0.170 (MIT, metni `three/LICENSE`)
- Yazı tipleri: Yeseva One, Alegreya Sans, Caveat (SIL Open Font License 1.1, metinleri `yazi/` içinde)
- Elif ile Kerem’in bedeni ve giysilerinin kalıpları: MakeHuman’ın serbest (CC0) modellerinden uyarlandı. Elif’in örgülü saçı, eteği, kumaş deseni, yakası ve süsleri bu oyun için kodla üretildi (`atolye/kisi/`)
- Dedenin sesi, kedi ve martı sesleri: ElevenLabs ile üretildi (elevenlabs.io). Ücretsiz planla üretildikleri için ticari amaçla kullanılamaz.
- Fragmanın müziği: VSCO 2 Community Edition’ın serbest (CC0) çalgı kayıtlarıyla bestelendi
- Kalan modeller, dokular, müzik ve efektler kodla üretildi

Yapay zekâ yardımıyla tasarlandı.
