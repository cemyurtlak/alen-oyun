# Geliştirme Günlüğü

(En yeni aşama en üstte)

---

## Aşama 45 — Köpek balığı müziği: ailenin kendi dosyası, cihazda saklanır
**Tarih:** 01.01.2027

**İstek (Cem):** Gönderdiği Jaws tema müziği dosyasının ilk 1 dakikası kullanılsın; oyunu yalnızca kendileri oynuyor,
satmıyorlar.

**Yapılanlar:**
- Dosyanın ilk 60 saniyesi sese çevrildi: `ozel/kopek_baligi_muzigi.mp3` (bilgisayarda; `.gitignore`'a `/ozel/`
  eklendi, GitHub'a ve siteye GİTMEZ). Sebep: depo ve site herkese açık; telifli müziği oraya koymak, satılmasa da
  herkese dağıtmak olur. Müzik bu yüzden oyunun içine gömülmedi.
- `js/music.js` → `SharkTheme` yeniden yazıldı: Ayarlar'dan seçilen ses dosyasını yalnızca o cihazın tarayıcısında
  (IndexedDB) saklar ve çalar. Kodla üretilen eski ezgi silindi.
- `js/home.js`: Ayarlar'a "🦈 Köpek balığı müziği seç" ve "Kaldır" eklendi.
- `js/learn.js`, `js/act/bubbles.js`: müzik Köpek Balıkları bölümü boyunca ve Baloncuk Patlat'ta köpek balığı
  ekrandayken çalar; dosya seçilmemişse sessizdir.

**Değişen dosyalar:** `js/music.js`, `js/home.js`, `js/learn.js`, `js/act/bubbles.js`, `css/style.css`, `.gitignore`,
`ozel/kopek_baligi_muzigi.mp3` (yalnız bilgisayarda), `sw_liste.js`, `sw.js`, belgeler

**Test durumu:** Headless Chrome: dosya yokken çalmıyor; dosya kaydedilince sayfa yenilense de duruyor, Köpek
Balıkları bölümünde çalıyor, ana menüde susuyor. Hata yok. Telefonda dosya seçme adımı denenmedi.

---

## Aşama 44 — Çekiç'te sarmal kaydırak, Top Yuvarla yenilendi, ses denetimi
**Tarih:** 01.01.2027

**İstek (Cem):** Çekiç oyununda vurulan top kaydırağa benzeyen bir yerden dönerek aşağı insin. Top Yuvarla daha
gerçekçi ve etkileyici olsun. Saçma ses var mı, bütün sesler kontrol edilsin.

**Yapılanlar:**
- `js/act/pegs.js`: sıra uzun ayaklı oldu. Top deliğe girince alttaki eğimli oluktan ortaya yuvarlanır, ortadaki
  direğin çevresinde 2,25 tur dönen sarı-kırmızı sarmal kaydıraktan iner, yerdeki tepside kendi yerine kayıp durur.
  Kutlama son topun inmesini bekler.
- `js/act/roll.js`: taranmış ahşap dokuları (pano ve zemin), ortam yansıması ve film tonlaması, cam bilye gibi parlayan
  toplar, rampa uçlarında çarpınca dönen renkli fırıldaklar, çarpma/nota/kutu anlarında renkli kıvılcımlar, ışıldayan
  ksilofon tuşları, hızlı topun arkasında ışık izi. Oyunun akışı ve notalar aynı.
- **Ses denetimi:**
  - Oyunun 24 bölümünün hepsi otomatik oynatıldı: kaydı olmayan cümle yok, hata yok, eksik dosya yok.
  - 793 konuşma kaydı ölçüldü (süre/metin oranı, baş-son sessizliği, ses düzeyi): boş, sessiz ya da baştan kesik kayıt
    yok. Yalnızca yeni "Ok!" kaydı fazla kısa kesilmişti, ElevenLabs'in kelime zamanına göre yeniden kesildi.
  - 116 hayvan/taşıt sesi ölçüldü: dördünün başında 0,4–0,8 sn sessizlik vardı (at, iki tavus kuşu, balina), ses geç
    başlıyordu; baştaki sessizlik kırpıldı (`horse_1t`, `peacock_1t`, `peacock_2t`, `whale_2t`).
  - Ölçümle anlaşılamayan şey: bir sesin o hayvana gerçekten benzeyip benzemediği. Bunu dinlemeden söyleyemem.
- `tools/ses_listesi_olustur.js`: dinozor adları sabit listeye eklendi (liste yeniden üretilince düşmesinler).

**Değişen dosyalar:** `js/act/pegs.js`, `js/act/roll.js`, `js/animalsounds.js`, `tools/ses_listesi_olustur.js`,
`assets/sfx/horse_1t.mp3`, `peacock_1t.mp3`, `peacock_2t.mp3`, `whale_2t.mp3`, `audio/voice/tr_50fd464e85.mp3`,
`sw_liste.js`, `sw.js`, belgeler

**Test durumu:** Headless Chrome, hata yok. Çekiç: iki top kaydıraktan inip tepside yan yana durdu (ekran görüntüsü).
Top Yuvarla: toplar rampaları geçti, görüntü denetlendi. Gerçek telefonda akıcılık denenmedi (Top Yuvarla artık daha
ağır malzemeler kullanıyor).

---

## Aşama 43 — Gerçekçi taşıt ve yiyecek görselleri, yeni meyveler ve şekiller, 40 yeni ses kaydı
**Tarih:** 01.01.2027

**İstek (Cem):** Taşıtlar ve Yiyecekler'de daha gerçekçi görseller olsun; meyve sayısı artsın; Şekiller'de çok az şekil
var, artsın; dinozorun adı söylensin. "Eksik hiçbir şey kalmasın, her şeyi tamamla; bir şeyi yap diyorsam beklemeye
alıp tekrar sorma."

**Yapılanlar:**
- **Görseller:** Canva'nın yapay zekâ görsel üreticisiyle 8 sayfa (her sayfada 4–8 nesne) üretildi, arka planları
  Canva'da silindi, nesneler tek tek kesilip `assets/img/photo/*.webp` olarak kaydedildi (59 görsel, toplam 1,7 MB):
  23 taşıt, 22 meyve, 14 yiyecek. `js/data.js` içinde bu öğelere `src` eklendi (emoji alanı duruyor).
  Meyve Kavanozu da artık bu fotoğrafları kullanıyor. Pilav gerçekçi görseliyle geri geldi.
- **Yeni meyveler (10):** Mandalina, Kavun, Nar, İncir, Kayısı, Erik, Mango, Avokado, Hindistan cevizi, Yaban mersini.
- **Yeni şekiller (7):** Beşgen, Altıgen, Eşkenar dörtgen, Hilal, Artı, Ok, Yarım daire (`core.js` → `shapeSvg`).
- **Ses kayıtları (40):** ElevenLabs'te Piku sesiyle (dördüncü hesap, 662 kredi) TR ve EN birer kayıt alındı, sessizlik
  aralıklarından 20'şer cümleye bölündü (`audio/voice/`), `tools/ses_listesi.json` ve `audio/voice/index.js`
  güncellendi (793 kayıt). Kapsam: Tireks/T-Rex, Brontozor/Brontosaurus, Balık/Fish, 10 meyve, 7 şekil.
  Dinozor Yumurtaları artık rengi ve dinozorun adını söylüyor.

**Değişen dosyalar:** `js/data.js`, `js/core.js`, `js/act/fruits.js`, `assets/img/photo/*.webp` (59),
`audio/voice/*.mp3` (40 yeni), `audio/voice/index.js`, `tools/ses_listesi.json`, `sw_liste.js`, `sw.js`, belgeler

**Test durumu:** Headless Chrome, hata yok, eksik dosya yok, eksik ses uyarısı yok. Yiyecekler, Taşıtlar, Şekiller ve
Meyve Kavanozu ekran görüntüleriyle denetlendi; 59 görselin adları tek tek görselle karşılaştırıldı. Ses kayıtları
dinlenemedi: parça sayısı (20/20) ve süreleri tuttu, ElevenLabs'in kelime zamanlarıyla örtüşüyor.

---

## Aşama 42 — Yiyecekler ve Şekiller 4 seçenekli, büyük köpek balıkları, müzik kapatıldı, ana menü kaldığı yerde
**Tarih:** 01.01.2027

**İstek (Cem):** Yiyeceklerde 4 seçenek çıksın ve daha çok şey sorsun. Şekiller de 4 seçenekli olsun. Köpek balığı hâlâ
gerçekçi değil, biri çok aşağıda kalmış; müzik çok kötü, internetten gerçek Jaws müziği eklensin. Ana sayfa tuşuna
basınca menü en başa dönmesin, kalınan yerden devam etsin.

**Yapılanlar:**
- `js/data.js` + `js/learn.js`: bölüm kendi `optionCount` ve `questions` değerini verebiliyor. Yiyecekler 4 seçenek ve
  turda 20 soru; Şekiller 4 seçenek. Diğer bölümler ayardaki değerde (3 seçenek, 10 soru).
- `css/style.css`: seçenek satırları ortada toplanıyor (`align-content: center`), biri aşağıda tek kalmıyor; dikey
  ekranda 4 seçenek 2×2. Yıldız çubuğu soru sayısına göre küçülüp ekrana sığıyor.
- Köpek balıkları yeniden çizildi (`shark3_<renk>.webp`): daha yakın açı, renk sırtın dokusunu ve gölgesini koruyarak
  yıkanıyor, gövde hafifçe yalpalıyor. Kartlar dikey ekranda satır başına bir balık olacak kadar büyütüldü.
  Eski `shark2_*.webp` dosyaları kullanılmıyor (bilgisayarda ve depoda duruyor).
- Müzik: kodla üretilen gerilim ezgisi Köpek Balıkları bölümünde ve Baloncuk Patlat'ta kapatıldı. **Gerçek Jaws müziği
  eklenmedi:** telifli bir film müziği; indirip oyuna koymak mümkün değil. `SharkTheme` kodu duruyor, çağrılmıyor.
- `js/home.js`: ana menünün kaydırma yeri saklanıyor; eve dönünce aynı yerde açılıyor.

**Değişen dosyalar:** `js/data.js`, `js/learn.js`, `js/home.js`, `js/act/bubbles.js`, `css/style.css`,
`assets/img/tint/shark3_*.webp` (11), `sw_liste.js`, `sw.js`, belgeler

**Test durumu:** Headless Chrome, hata yok. Yiyecekler ve Şekiller 4 seçenekle 2×2 açıldı, Yiyecekler'de 20 yıldız
ekrana sığdı. Köpek balıkları alt alta, büyük. Menü 900 piksel aşağıdayken üç bölüme girip çıkıldı, her seferinde
900'de açıldı. Müzik çalmıyor.

---

## Aşama 41 — Yüzen 3B köpek balıkları ve müziği, bölümler birleşti, renkli dinozorlar
**Tarih:** 01.01.2027

**İstek (Cem):**
1. Köpek Balıkları'nda görseller gerçekçi değil, yüzmek yerine sağa sola dönen fotoğraflar; gerçekçi yüzsün, arkada
   köpek balığı müziği olsun.
2. Arabalar ve Taşıtlar tek kartta birleşsin. Meyveler ve Yiyecekler de birleşsin; Pilav görseli anlaşılmıyor.
   Meyvelerde hep aynıları geliyor, bazen art arda aynısı.
3. Dinozor Yumurtaları'nda dinozor yumurtayla aynı renkte olsun, alttaki şekiller kalksın; basınca renk ve
   dinozorun adı söylensin.

**Yapılanlar:**
- Köpek balıkları: animasyonlu (iskeletli) gerçekçi bir büyük beyaz köpek balığı modeli (Mateus Schwaab, CC-BY 4.0,
  Sketchfab) indirildi; yüzme döngüsü 24 karelik saydam canlandırmalara çizildi, sırtı 10 renge boyandı
  (`assets/img/tint/shark2_<renk>.webp`, her biri ~180 KB; `shark2_real` boyasız). Köpek Balıkları bölümü ve
  Baloncuk Patlat bunları kullanıyor. Kartlar artık sağa sola dönmüyor, hafifçe süzülüyor (`sharkDrift`).
- `js/music.js` → `SharkTheme`: bölüm boyunca arkada kısık çalan özgün gerilim ezgisi (kodla üretilir; film müziği
  kopyası değil). `learn.js` bölüme girince başlatır, ana menüde `home.js` susturur.
- `js/data.js`: `cars` bölümü `vehicles` içine alındı (23 taşıt, tek kart "Taşıtlar"). `fruits` bölümü `foods` içine
  alındı (tek kart "Yiyecekler"); Pilav çıkarıldı; `FRUITS` sabiti eklendi (Meyve Kavanozu onu kullanıyor).
- `js/learn.js`: sorular torba yöntemiyle seçiliyor; bütün öğeler birer kez sorulmadan hiçbiri yinelenmez.
- `js/act/dino.js`: şekiller kaldırıldı; dinozor yumurtayla aynı renkte (`assets/img/tint/t_rex_<renk>.webp`,
  `sauropod_<renk>.webp`). Dokununca renk söyleniyor. Dinozor adları ("Tireks/T-Rex", "Brontozor/Brontosaurus")
  koda yazıldı ama ElevenLabs kaydı olmadığı için şimdilik sessiz geçiyor.

**Değişen dosyalar:** `js/data.js`, `js/learn.js`, `js/home.js`, `js/music.js`, `js/act/dino.js`, `js/act/bubbles.js`,
`js/act/fruits.js`, `css/style.css`, `assets/models/shark.glb`, `assets/models/KAYNAK.txt`,
`assets/img/tint/shark2_*.webp` (11), `t_rex_*.webp` (7), `sauropod_*.webp` (7), `sw_liste.js`, `sw.js`, belgeler

**Test durumu:** Headless Chrome, hata yok. Köpek balıkları kartlarda yüzüyor, müzik bölümde çalıyor ve ana menüde
susuyor. Taşıtlar ve Yiyecekler tek kart; 8 soruda yinelenen öğe gelmedi. Dinozorlar yumurta renginde çıktı.
Gerçek telefonda müziğin ses düzeyi ve canlandırmaların akıcılığı denenmedi.

**Bekleyen (ElevenLabs'in ücretsiz üretimi o an meşguldü, kayıt alınamadı):** dinozor adları, "Balık", yeni meyve ve
şekil adları. Ayrıca bekleyen istekler: Taşıtlar ve Yiyecekler için gerçekçi görseller, Şekiller'e yeni şekiller,
Çekiç'te topun kaydıraktan dönerek inmesi, Top Yuvarla'nın yenilenmesi, bütün seslerin denetimi.

---

## Aşama 40 — Kaç Parmak? ayrı kart, yeni el görselleri, sorulu Yumurta Sürprizi, Hayvan Evleri kaldırıldı
**Tarih:** 01.01.2027

**İstek (Cem):**
1. Parmakla Say'da iki oyun varmış; iki ayrı karta bölünsün. Eller güzel görünmüyor (gri artıklar, kesik kenarlar);
   gerekirse başka yapay zekâyla temizlensin ya da gerçeği üretilsin. Sayılar kartlarında da yeni eller kullanılsın.
2. Yumurta Sürprizi'nde Alen yumurtaları art arda kırınca sesler geride kalıyor. Oyun soru sorsun (ör. turuncu yumurta),
   doğru yumurta kırılınca sesler çalsın, sonra yeni soru gelsin.
3. Hayvan Evleri komple kaldırılsın (hangi ev hangi hayvanın, anlaşılmıyor).

**Yapılanlar:**
- `js/act/fingers.js`: sekmeler kaldırıldı; `fingers` (Parmakla Say) ve yeni `howmany` (Kaç Parmak?) iki ayrı kart.
- Yeni el görselleri: Canva'nın yapay zekâ görsel üreticisiyle tek karede, aynı elin 0–5 parmak gösterdiği altı el
  üretildi, arka planı Canva'da silindi, kırpılıp bilek altı yumuşakça soldurularak
  `assets/img/real/hand2_0..5.webp` olarak kaydedildi. `js/core.js` → `handSrc` bunları kullanıyor; Sayılar
  kartları da aynı işlevi kullandığı için orada da yeni eller görünüyor. Eski `hand_0..5.webp` duruyor, kullanılmıyor.
- `js/act/eggs.js` sorulu oldu: "Turuncu yumurta! / Orange egg!" denir (kayıtlar zaten vardı), doğru yumurta kırılır,
  yavrunun sesi ve adı bitince yeni soru gelir. Ses çalarken dokunuşlar yok sayılır; yanlış yumurta sallanır ve soru
  yinelenir; cevap gelmezse soru 7 sn'de bir yinelenir. Ses kuyruğu kaldırıldı.
- `js/data.js`, `index.html`: Hayvan Evleri (`homes`) kaldırıldı; `js/act/homes.js` klasörde duruyor, yüklenmiyor.

**Değişen dosyalar:** `js/act/fingers.js`, `js/act/eggs.js`, `js/core.js`, `js/data.js`, `js/home.js`, `index.html`,
`assets/img/real/hand2_0..5.webp`, `sw_liste.js`, `sw.js`, `README.md`, `DEVAM_NOTLARI.md`, `GELISTIRME_GUNLUGU.md`

**Test durumu:** Headless Chrome, hata yok. 15 kart var, Kaç Parmak? ayrı açılıyor. Yumurtalara art arda 9 kez basınca
yalnızca doğru olan kırıldı; iki tur boyunca her soru → ses → ad → yeni soru sırasıyla geldi. Yeni eller iki oyunda da
temiz göründü (ekran görüntüsü). "Hangisi turuncu yumurta?" gibi tam soru cümlesi yok; yalnızca renk + yumurta deniyor
(tam cümle için ElevenLabs'te yeni kayıt gerekir).

---

## Aşama 39 — Sapan: hayvan seçimi sağda, aşağıdan yukarıya
**Tarih:** 01.01.2027

**İstek (Cem):** Sapan oyununda seçilecek hayvanlar ekranın sağında olsun, aşağıdan yukarıya dizilsin.

**Yapılanlar:** `css/style.css` → `.ammo-pick` sol alttaki yatay sıradan sağ kenarda dikey sıraya alındı
(`column-reverse`: ilk hayvan en altta). Düğmeler biraz büyütüldü.

**Değişen dosyalar:** `css/style.css`, `sw_liste.js`, `sw.js`, `README.md`, `DEVAM_NOTLARI.md`, `GELISTIRME_GUNLUGU.md`

**Test durumu:** Headless Chrome ekran görüntüsü (420×820): beş hayvan sağ kenarda alttan üste dizili, sapanın ve
ipucunun üstüne binmiyor. Hata yok.

---

## Aşama 38 — Oyunda mikrofon kalmadı: Ses Taklidi kaldırıldı, Balonu Üfle dokunmayla
**Tarih:** 01.01.2027

**İstek (Cem):** Ses Taklidi oyundan kaldırılsın (zaten doğru çalışmıyordu). Balonu Üfle'de mikrofona gerek olmasın.
Oyunun hiçbir yerinde mikrofon ihtiyacı olmasın.

**Yapılanlar:**
- `js/data.js`: Ses Taklidi (`copy`) etkinlik listesinden çıkarıldı. Ana menüde 15 oyun kaldı.
- `index.html`: `js/mic.js` ve `js/act/imitate.js` artık yüklenmiyor. `sw.js` ön yükleme listesinden `mic.js` çıkarıldı.
- `js/act/blow.js`: mikrofon kodu silindi. Balon dokundukça şişiyor (8–9 dokunuşta patlar); ipucu "Balona dokun!".
- `js/home.js`: oyun süreleri listesinde eski Ses Taklidi kaydı "Ses Taklidi (kaldırıldı)" adıyla görünür.
- `js/mic.js`, `js/act/imitate.js` dosyaları klasörde duruyor ama kullanılmıyor (silmek için Cem'in onayı gerekir).

**Değişen dosyalar:** `js/data.js`, `index.html`, `sw.js`, `sw_liste.js`, `js/act/blow.js`, `js/home.js`, `README.md`,
`DEVAM_NOTLARI.md`, `GELISTIRME_GUNLUGU.md`

**Test durumu:** Headless Chrome: Ses Taklidi kutusu yok, 15 oyun var. Balon 9 dokunuşta patladı. Sayfa mikrofonu hiç
istemedi (getUserMedia çağrısı 0), `Mic` nesnesi yüklü değil. Hata yok.

---

## Aşama 37 — Ses Taklidi'nden çıkınca da mikrofon kapanıyor
**Tarih:** 01.01.2027

**İstek (Cem):** Artık hiçbir yerde ses kendi kendine açılmayacak, değil mi?

**Yapılanlar:** Kontrol edildi: mikrofonu iki oyun kullanıyor, Balonu Üfle ve Ses Taklidi. Aşama 36'da yalnızca Balonu
Üfle düzeltilmişti. `js/act/imitate.js`: Ses Taklidi'nden çıkınca da `Mic.release()` çağrılıyor.
Bu iki oyunun içindeyken (mikrofon açıkken) telefon sesi yükseltebilir; bu tarayıcıdan kapatılamıyor.

**Değişen dosyalar:** `js/act/imitate.js`, `sw_liste.js`, `sw.js`, `GELISTIRME_GUNLUGU.md`, `DEVAM_NOTLARI.md`

**Test durumu:** Sözdizimi denetlendi; Balonu Üfle'deki aynı çağrı Aşama 36'da denenmişti. Gerçek telefonda denenmedi.

---

## Aşama 36 — Kedi Koşusu 3B, Sapan'da art arda atış, dokunulabilen balıklar ve köpek balığı, üflemede ses düzeyi
**Tarih:** 01.01.2027

**İstek (Cem):**
1. Kedi Koşusu'ndaki kediler gerçekçi hareket eden 3B kediler olsun; şimdikinde yalnızca fotoğraflar yürüyor.
2. Sapan'da beklemeden art arda atılabilsin; atışın gidip balonu patlatması beklenmesin.
3. Baloncuk Patlat'ta arka plandaki balıklara da dokunulabilsin, arkada köpek balıkları da yüzsün, köpek balığı gelince
   Jaws müziği çalsın.
4. Balonu Üfle'de telefonun sesi kısık olsa da ses bir anda kendi kendine açılıyor.

**Yapılanlar:**
- `js/act/catrun.js` baştan yazıldı (3B). Çitli, çimenli toprak patika; Kedileri Bul'daki animasyonlu kedi modeli
  (6 renk) uzaktan koşarak gelir, adımları hızına göre oynar, patikada hafifçe kıvrılır. Yaklaşınca ya da dokununca
  ekrana atlar, camda pati izi bırakır, aşağı kayar. Miyav, 1–10 sayma, 10'da kutlama, boş yere dokununca yeni kedi
  aynen korundu. Eski 2B sürüm yedekte (`yedek/` zip ve GitHub f041e70).
- `js/act/sling.js`: atışlar artık `shots[]` listesinde; bırakır bırakmaz sapan yeniden dolar. Aynı anda en çok 6 atış
  havada olabilir, her biri kendi balonunu patlatır.
- `js/act/bubbles.js`: CSS ile kayan süs balıkları kaldırıldı; yerine dokunulabilen balıklar (en çok 5) ve 18–30 sn'de
  bir geçen renkli köpek balığı geldi. Balık dokununca "blop" deyip kaçar. Köpek balığı ekrandayken gerilim müziği
  çalar, ilerledikçe hızlanıp yükselir; dokununca rengiyle adı söylenir (kayıtlar zaten vardı) ve kaçar.
  **Jaws müziği kullanılmadı:** telifli olduğu için melodisi kopyalanmadı; yerine kodla üretilen özgün bir gerilim
  motifi var (re–la, dörtlü aralık).
- `js/mic.js` + `js/act/blow.js`: `Mic.release()` eklendi; Balonu Üfle'den çıkınca mikrofon kapatılıyor.
  Sebep: mikrofon açılınca telefon sesi "arama" kanalına alıyor ve medya ses düzeyini dikkate almıyor. Eskiden mikrofon
  açık kaldığı için bu durum diğer oyunlara da taşınıyordu. Oyunun içindeyken (mikrofon açıkken) yükselme telefonun
  davranışıdır, tarayıcıdan kapatılamıyor.
- `css/style.css`: `.catrun3d`, `.swimmer`.

**Değişen dosyalar:** `js/act/catrun.js`, `js/act/sling.js`, `js/act/bubbles.js`, `js/act/blow.js`, `js/mic.js`,
`css/style.css`, `sw.js`, `sw_liste.js`, `README.md`, `DEVAM_NOTLARI.md`, `GELISTIRME_GUNLUGU.md`

**Test durumu:** Headless Chrome, hata yok. Kedi Koşusu: kediler koştu, atladı, pati izi çıktı, dokunulan kedi sayıldı.
Sapan: 0,16 sn arayla 4 atış yapıldı, hepsi uçtu. Baloncuk: köpek balığı ve balıklar yüzdü, dokununca kaçtılar.
Üfleme: çıkınca mikrofon kapandı. Gerçek telefonda ses düzeyi ve gerilim müziği denenmedi.

---

## Aşama 35 — Penguen: parmağı izleyen yumuşak yönlendirme
**Tarih:** 01.01.2027

**İstek (Cem):** Pengueni sağa sola kaydırmak çok zor, bir anda o yöne kayıyor; daha kolay bir yol olsun.

**Sebep:** Ekranın sol/sağ yarısına basınca karakter o yöne hızla ivmeleniyordu; Aşama 29'da dönüş gücü hıza bağlanınca
(hızın yarısı kadar yanal hız) nitroda bir anda çite gidiyordu.

**Yapılanlar (`js/act/penguin.js`):**
- Parmak ekrandayken parmağın yatay yeri pistteki hedef şerit olur (sol kenar → pistin solu, orta → orta, sağ → sağı).
  Karakter oraya en çok 6,5 birim/sn ile yumuşakça kayar ve gelince durur; parmak sürüklenince izler. Hız piste göre
  ölçülür, parmak tutulurken virajda pistle birlikte döner. Parmak kalkınca eski fizik (sürtünmeyle kayma) sürer.
- Ok tuşları ve yön düğmeleri de aynı yumuşak hızı (6) kullanır.

**Test durumu:** Headless Chrome: parmak %20'de → şerit −3,6'da durdu; %80 → +3,8; %50 → 0 civarı. Çite çarpmadı. Hata yok.

---

## Aşama 34 — Yedek, oyun süreleri sayacı, küçük düzeltmeler
**Tarih:** 01.01.2027

**İstek (Cem):** Hiçbir oyunu kaldırmadan düzeltmeleri uygula, ama şu anki hali yedekle (Alen beğenmezse geri dönülecek).
Arka planda, sonradan bakılabilecek "hangi oyun ne kadar oynandı" sayacı olsun. Sorular yaşına uygun değil diye
basitleştirilmesin (sayıların hepsini biliyor).

**Yapılanlar:**
- **Yedek:** `yedek/alen_yedek_2027-01-01_asama33.zip` (kod + kayıtlar + 3B modeller) ve `yedek/OKU.txt`. Aynı hal
  GitHub'da commit `f041e70`. `yedek/` klasörü `.gitignore`'da (siteye gitmez).
- **`js/stats.js` (yeni) — oyun süreleri:** her oyun/öğrenme bölümü için toplam süre, açılma sayısı, son oynama günü ve
  gün gün süre (60 gün). 5 sn'de bir sayar; ekran kapalıysa ya da 45 sn dokunulmadıysa saymaz. Cihazda saklanır
  (`localStorage: alenStats`). `js/home.js`: bölüm açılınca `Stats.start`, ana sayfaya dönünce `Stats.stop`;
  Ebeveyn Ayarları'na "📊 Oyun süreleri" düğmesi ve liste ekranı (bugün / 7 gün / toplam, çubuklu sıralama, sıfırlama).
- **Düzeltmeler (oyun kaldırılmadı, soru zorluğu değişmedi):**
  - Dar ekranda üst çubuk başlıkları tek satır (simge solda, Türkçe ad üstte, İngilizce altta).
  - Sapan: "Geri çek, bırak!" ipucu balonların üstünden sapanın üstüne indi.
  - Çekiç Oyunu: çekiç beklerken sağ kenarda dik durur ve vuruştan sonra oraya döner; topları kapatmaz.
  - Şişeleri Vur: şişelere koyu kenar çizgisi (cam biçimi uzaktan da seçiliyor).
  - Balonu Üfle: balon baştan daha büyük ve daha yukarıda.

**Test durumu:** Headless Chrome 420×820: düzeltilen beş ekran görüntüyle kontrol edildi; sayaç 6 bölümde süre ve açılma
kaydetti, ayarlardaki liste açıldı. Konsol hatası yok.

---

## Aşama 33 — Kedileri Bul: kedi ekrana atlıyor, üç mekân, sayma kalktı
**Tarih:** 31.12.2026

**İstek (Cem):** Seçilen kediler koşarak gelip ekrana zıplasın, sonra gitsinler. Hep aynı mekânda olmasınlar, mekânlar
değişsin. 1 2 3 4 5 diye saymaya gerek yok.

**Yapılanlar (`js/act/catfind.js`):**
- Bulunan kedi artık öne dizilmiyor: saklandığı yerden zıplar, orta koridordan koşar, ekrana atlar (kameranın 1,75 m önüne
  gelir, yüzü kameraya döner ve ekranı kaplar), 0,75 sn sevinçle sallanır, aşağı kayıp gider. "Hop" ve "bop" sesleri.
- Sayı konuşması kaldırıldı (yalnız gerçek miyav). Pati sayacı duruyor.
- Üç mekân (`SCENES`): oturma odası (aynı), **bahçe** (çim, tahta çit, tepeler ve gökyüzü, çiçekler; bank, fıçı, kütük,
  saksı kasası, sandık, eğrelti otları, kova, sulama kabı; 8 saklanma yeri), **çatı katı** (eski tahta zemin, tahta duvar,
  yuvarlak pencere, kilim; kitaplık, masa, fıçı, sandık, bavullar, karton kutu, plastik kasa; 7 saklanma yeri).
  İlk mekân rastgele; her tur bitince beyaz geçişle sıradaki mekâna geçilir. Sıradaki mekânın modelleri arka planda iner.
- Tur sonu: bütün kediler gidince kutlama → yeni mekân (konuşma kuyruğundan bağımsız).
- Yeni varlıklar: 9 GLB (Poly Haven CC0) + çim ve eski tahta zemin dokuları. `assets/models` toplam 5,0 MB, `assets/tex` 1,2 MB.

**Test durumu:** Headless Chrome 420×820: üç mekânda saklı/uzanmış kedi görüntüleri kontrol edildi; bahçe → çatı katı → oda
sırasıyla 3 tur oynandı, kediler ekrana atlayıp gitti, mekân değişti. Konsol hatası yok. Gerçek telefonda denenmedi.

---

## Aşama 32 — "Kediler" bölümü kaldırıldı, yerine 3B "Kedileri Bul" oyunu
**Tarih:** 31.12.2026

**İstek (Cem):** Kediler bölümünde bazen gerçek kedi bazen saçma görsel geliyor; bölümü komple kaldır. Yerine bir görselde
gizlenmiş kediler olsun, dokunarak bulunsun, bulunan kedi yürüyerek/koşarak ekrana gelsin. Bu bölümde oyun oluşturma
becerileri (skill) kullanılsın; güzel olursa oyunun geneline yayılacak.

**Kullanılan beceriler:** `threejs-gelistirme` ve `3b-web-oyun-gorsel-kalite` ("kalite koddan değil varlıktan gelir").

**Yapılanlar:**
- `js/data.js`: Öğrenelim'deki `cats` (Kediler) kategorisi silindi; oyun listesine `catfind` (Kedileri Bul) eklendi.
  `js/home.js`: ana sayfada Penguen'den hemen sonra. `index.html`: `js/act/catfind.js`.
- **`js/act/catfind.js` (yeni):** 3B oturma odası. Eşyalar Poly Haven (CC0) taranmış modelleri: koltuk, berjer, dolap, saksı,
  puf, karton kutu, hasır sepet, lastik ördek; laminat zemin (PBR doku); pencere, tablolar, halı kodla.
  Kedi: "Toon Cat FREE" (Omabuarts Studio, CC-BY 4.0), yürüme animasyonlu; palet dokusu boyanarak 6 renk.
  - 8 saklanma yeri, her turda 5'i seçilir (koltuğun arkası, dolabın üstü, saksının arkası, berjerin arkası, pufun arkası,
    kutunun içi, sepetin içi). Kediler arada bir başını uzatır; 7 sn bulunamazsa biri miyavlayıp iyice çıkar.
  - Dokunma: en yakın saklı kedi (64 px / ekranın %13'ü yarıçap, kenarına dokunmak yeter). Iskalanınca eşya sallanır.
  - Bulunan kedi: gerçek miyav + zıplama + koşarak öne gelip sıraya girer, sayı söylenir (Bir! One! … Beş! Five!).
    Üstte 5 pati sayacı. Hepsi bulununca kutlama, kediler koşup çıkar, yeni düzen ve yeni renkler.
  - Görüntü: ACES ton eşleme, RoomEnvironment yansıması, tek yumuşak gölge; kamera odayı dikey/yatay ekrana sığdırır.
    Kare hızı 27'nin altında kalırsa önce çözünürlük, sonra gölge kapanır.
- `js/vendor/three-gltf.min.js` (yeni, 52 KB): GLTFLoader + SkeletonUtils + RoomEnvironment; `G.loadGLTF()` (`js/core.js`).
- `assets/models/` (9 GLB, 2,4 MB) + `KAYNAK.txt`, `assets/tex/` (zemin, 0,4 MB).
- `sw.js` ve `tools/sw_liste.py`: `.glb` ve `assets/models`, `assets/tex` önbelleğe alınır.
- `css/style.css`: `.catfind3d`, `.cf-count`, `.cf-pop`.

**Test durumu:** Headless Chrome (dikey 420×820, yatay 900×500 ve 1280×800): oda ve saklanan kediler görünüyor; 5 kedi
sırayla bulundu, öne koşup dizildi, kutlama sonrası 2. tur geldi. Konsol hatası yok. Gerçek telefonda kare hızı denenmedi.

---

## Aşama 31 — Şişeleri Vur: büyük şişeler, tur sonu düzeltmesi
**Tarih:** 30.11.2026

**İstek (Cem):** Şişeler daha büyük olsun, içinde ne olduğu anlaşılmıyor. Tüm şişeler kırılınca hiçbir şey olmuyor, bekliyor.

**Sebep:** Tur sonu kutlaması, renk adlarının söylendiği konuşma kuyruğuna bağlıydı; kuyruk takılırsa ya da bir şişe masanın
arkasına/altına düşüp kırılmadan kalırsa sayım hiç tamamlanmıyordu.

**Yapılanlar (`js/act/bottles.js`):**
- Şişeler büyüdü: boy 1,3 → 1,9, yarıçap 0,3 → 0,44. İçinde tabandan omza kadar 5 katman, daha büyük (0,13) ve hafif ışıldayan
  bilyeler; cam daha açık renkli. Kırılınca 14 bilye saçılır. Raflar 1,0 derinlikte; top 0,36.
- Dizilimler en çok 3 sıra: 3-2-1, 4-3-2, 3-3-1, 4-3. Kamera büyük şişelere göre ayarlandı.
- `checkDone()` artık konuşma kuyruğundan bağımsız: tüm şişeler bitince 1,3 sn sonra kutlama, ardından yeni dizilim.
- `sweepFallen()`: masadan düşüp yerde, masanın arkasında ya da yanında kırılmadan duran şişe kırılır (tur kilitlenmez).

**Test durumu:** Headless Chrome: 3-2-1 dizisi 6 atışta bitti → kutlama → 4-3-2 yeni dizi geldi. Bilyeler cam içinde net. Hata yok.

---

## Aşama 30 — Yeni oyunlar: Şişeleri Vur, Meyve Kavanozu · 3B Çekiç Oyunu · Dans ve Yemek Zamanı çıkarıldı
**Tarih:** 30.11.2026

**İstek (Cem):** 2 oyun daha: (1) uzakta üst üste duran, her biri ayrı bilyelerle dolu cam şişeler; tıklanınca o şişeye top
gidiyor, şişe parçalanıp renkli bilyeler yerlere dağılıyor; tek seferde bütün şişeler dağılmasın, fizik dengesi iyi korunsun.
(2) Ekrana tıkladıkça içi görünen bir yere meyveler düşsün; 3 benzer meyve birbirine dokununca aynı anda konfetiyle patlasın.
Dans Edelim'i komple çıkar (Alen sevmedi), Yemek Zamanı'nı da çıkar. Çekiç oyununu daha gerçekçi yap.

**Yapılanlar:**
- **`js/act/bottles.js` (yeni) — Şişeleri Vur:** Three.js + cannon-es. Panayır tezgâhı (çizgili perde/tente, flamalar, ışıklar,
  masa, çimen). Şişeler LatheGeometry cam (içinde 18 renkli bilye görünür), aralarında tahta raflar; diziler sırayla
  4-3-2-1, 3-2-1, 4-3-2, 3-3-2-1. Dokunulan yere en yakın sağlam şişeye alttan çizgili top atılır (en çok 2 top aynı anda).
  Kırılınca: cam şıngırtısı (sentez), 11 fiziksel bilye saçılır (çarpınca tıngırdar), 16 cam kırığı, renk adı söylenir.
  Dizinin geri kalanı uyanır ve fiziğe göre ya durur ya düşer; çimene düşen şişe kırılır. Hepsi bitince kutlama + yeni dizi.
- **`js/vendor/cannon.min.js` (yeni):** cannon-es 0.20 (MIT), esbuild ile `window.CANNON` olarak paketlendi; `G.loadCannon()`.
- **`js/act/fruits.js` (yeni) — Meyve Kavanozu:** canvas 2B, Fluent 3B meyve görselleri, cam kavanoz çizimi. Dokunulan
  hizadan meyve düşer, Verlet fiziğiyle yuvarlanır. Aynı türden 3+ meyve değince hepsi birlikte büyüyüp kaybolur, konfeti,
  "pop" + ışıltı sesi, meyvenin adı (Piku kayıtları zaten vardı). Kavanoz dolunca hepsi patlar, kutlama, yeni tur.
- **`js/act/pegs.js` (yeniden yazıldı) — 3B Çekiç Oyunu:** tahta sıra, 5 delik, lastik toplar, mavi saplı tahta çekiç.
  Çekiç hedefin üstüne gidip iner (tahta TOK sesi), top ezilerek deliğe girer, altta rampadan dönerek tepsiye yuvarlanır.
  Hepsi inince kutlama, toplar zıplayarak karışık deliklere döner.
- `js/data.js`: Dans Edelim ve Yemek Zamanı çıkarıldı; Şişeleri Vur ve Meyve Kavanozu eklendi. `index.html` script listesi
  güncellendi. `js/home.js`: yeni oyunlar penguenden hemen sonra gelir. `assets/img/bottle_with_popping_cork.webp` (Fluent).
- `css/style.css`: `.bottles3d`, `.fruitjar`, `.pegs3d`.

**Test durumu:** Headless Chrome: şişe dizisi kendiliğinden kıpırdamıyor; en alt-soldaki şişeye art arda atış: 1., 2. atışta
birer şişe kırıldı; alt sıradan iki şişe gidince dizi devrildi (fiziğe uygun), dördüncü atışta tur bitti. Meyve Kavanozu: 30
dokunuşta birçok üçlü patladı. Çekiç: 5 top sırayla tepsiye indi, kutlamadan sonra deliklere döndü. Tüm bölümler hatasız açılıyor.

---

## Aşama 29 — Penguen: derin vadiler, yüksek tepeler, keskin virajlar · Top Yuvarla: nota çalan tahta rampalar
**Tarih:** 29.11.2026

**İstek (Cem):** Daha derin yokuşlar olsun, daha da yükseğe çıkılabilsin (derinlik/yükseklik anlaşılmıyor). Virajların
derinliği de çok az. Top Yuvarla'da üstteki tahta rampalar da nota çalan yapıya dönüşsün, her basamak (çıta) farklı nota çalsın.
(İlk anlayışım yanlıştı: alttaki renkli ksilofonu tahta merdivene çevirmiştim; Cem düzeltti, ksilofon eski haline döndü.)

**Yapılanlar:**
- `js/act/penguin.js`:
  - Tepeler: `HL` genlikleri 6–9 → 16–24 (+5–8), dalga boyu 100–140 → yükseklik yaklaşık ±30, eğim ~%30'a kadar.
  - Virajlar: `CRV` genlikleri 6–10 → 18–26 (+5–8); dağlar pistten 48–95 uzağa alındı.
  - Dönüş gücü hıza bağlı (`max(8, v·0,5)`), en düşük hız 12 (yokuş yukarı hiç durmaz). Sis 60–230 (uzak tepeler görünür).
- `js/act/roll.js`:
  - Her rampanın tabanı 8 ayrı tahta çıtadan (6 farklı tahta tonu, aralarda boşluk, altta taşıyıcı kiriş).
  - Top yeni çıtaya geçince o çıtanın notası çalar: tahta/marimba sesi (tokmak tıkırtısı + temel ton + ~3,93 kat üst ton),
    çıta hafifçe çöker. Notalar pentatonik (her zaman uyumlu); her rampada 8 farklı nota, aşağıdaki rampalar daha kalın.
  - En alttaki renkli ksilofon merdiveni aynen kaldı.

**Test durumu:** Headless Chrome: penguen pistinde yükseklik −17…+4 arası ilk 300 birimde, virajlar ve vadiler görünüyor; hata yok.
Top Yuvarla: rampa 1'de 523→1319 Hz sırayla 8 nota, her rampada farklı notalar duyuldu (ses düğümleri kaydedilerek doğrulandı); hata yok.

---

## Aşama 28 — Penguen: yana nişan alma, yokuşlar, daha çok tümsek ve nitro
**Tarih:** 29.11.2026

**İstek (Cem):** Penguen geriye çekilirken sağa sola da kaydırılabilsin (sol arkaya çekince bırakınca sağa yönelsin).
Parkura biraz daha zıplama tümseği eklensin. Bazı yerler yokuş aşağı, bazı yerler yokuş yukarı olsun. Nitro daha çok çıksın.

**Yapılanlar (`js/act/penguin.js`):**
- **Yana nişan:** çekerken parmağın yatay hareketi `S.aimX` (−1…1). Karakter o yana kayar (en çok 2,6 birim), ipin ortası
  onunla gider. Bırakınca ters yöne yanal hız: `vx = −aimX·(3 + pull·4)`. Önde 7 sarı nişan noktası gidiş yönünü gösterir;
  karakter de o yöne döner.
- **Yokuşlar:** `hY(z)` yükseklik fonksiyonu (her oyunda rastgele iki sinüs, başlangıçta düz). Zemin (700 genişlik, 2 birimlik
  dilimler) bu yüksekliğe göre bükülür; pist şeridi, çitler (eğimli korkuluk), ağaçlar, dağlar, kulübeler, kardan adamlar,
  pist nesneleri, parçacıklar, gölge, kar taneleri ve kamera hepsi bu yüksekliği izler. Rampalar ve ok pistleri yokuşa göre eğik.
  - Yerdeyken fizik (Cem'in ek isteği: çıkışta yavaş yavaş yavaşlasın, inişte yavaş yavaş hızlansın, tamamen durmasın):
    eğim boyunca yerçekimi `12·sinθ` her iki yönde aynı; kar sürtünmesi 0,4, 30 üstünde hava direnci 4. Hız en az 10 (hiç durmaz), en çok 46.
  - Havada yörünge mutlak: yokuş aşağıda daha uzun uçar. Takla ilerlemesi yere kalan süreye göre hesaplanır (yarım kalmaz).
  - Karakter yokuşa göre öne/arkaya eğilir.
- **Daha çok tümsek:** rampa olasılığı %13 → %22 (4600 birimlik pistte ~20–30 rampa).
- **Daha çok nitro:** ilk nitro 6–9 sn, sonraki 10–15 sn sonra (önceden 10–16 / 20–32).

**Test durumu:** Headless Chrome: sol-arkaya çekip bırakınca sağa fırladı (vx +4); yokuşlar çalışıyor (yükseklik −4…+19),
inişte hız 40'a çıkıyor, çıkışta ~11–25; rampalardan zıplıyor; nitro ~6 sn'de çıktı. Konsol hatası yok.

---

## Aşama 27 — Nitrodayken de rampalardan zıplar
**Tarih:** 29.11.2026

**İstek (Cem):** Karakter hızlandırıldığında atlama tümseklerinden atlamıyor, düz geçiyor; hızlıyken de zıplasın.

**Sebep:** Nitroda hız ~52 birim/sn; bir karede 1–2,5 birim ilerleniyor. Zıplama, rampanın tepesindeki çok dar bir
aralıkta (son ~0,13 birim) kontrol edildiği için bu aralık tek karede atlanıyordu.

**Yapılanlar (`js/act/penguin.js`):**
- Geçiş (süpürme) kontrolü: önceki ve şimdiki konum arasında rampanın tepesi geçildiyse zıplama tetiklenir;
  tepeye 0,15 birim yaklaşınca da tetiklenir.
- Aynı süpürme kontrolü engeller, balıklar, halkalar, hediyeler ve ok pistleri için de eklendi; hızlıyken hiçbiri atlanmaz.
- Otomatik test için `window.__pgTest` açıkken iç durum `window.__pg` ile okunabilir (normal kullanımda kapalı).

**Test durumu:** Headless Chrome, sürekli nitro (hız 52), penguen her rampaya hizalandı: 5 rampanın 4'ünden zıpladı.
5.'nin üstünden önceki zıplamanın havasında uçarak geçti. Hata yok.

---

## Aşama 26 — Penguen: gerçekçi yanal hareket, kalıcı NİTRO, sade ve 4 kat uzun parkur
**Tarih:** 29.11.2026

**İstek (Cem):**
- Nitro gelince basılana kadar gitmesin.
- Çok fazla zıplama, hızlandırma ve engel var; azalt.
- Parkur hâlâ kısa; 4 katı olsun.
- Kendi kendine sağa sola gidip ortalıyor; fizik kurallarına uygun değil.

**Yapılanlar (`js/act/penguin.js`):**
- Yanal hareket artık dünyada: `S.wx` dünya konumu, `S.vx` dünya yanal hızı. Kızak pistin kıvrımını kendiliğinden
  izlemez, kendi yönünde gider.
  - Basılı tutunca o yöne ivmelenir; bırakınca sürtünmeyle yavaşça durur (ortalanmaz).
  - Pist dönünce yönlendirilmezse çite yaklaşır, çite değince "tok" sesiyle yumuşakça içeri seker ve çok az yavaşlar.
  - Karakter pistin değil, gittiği yönün tarafına döner.
  - Virajlar biraz yumuşatıldı (genlik 6–10 + 2–4, dalga boyu 70–110 / 32–48) ki yönlendirmek mümkün olsun.
- NİTRO düğmesi basılana kadar ekranda kalır. Basıldıktan sonraki ilk çıkışı 20–32 sn sonradır.
- Parkur 1150 → 4600 birim (dokunmadan ~%20/90 sn; tur ~4–5 dk).
- Daha sade pist:
  - Rampa olasılığı %30 → %13, ok pisti %12 → %6.
  - Yeni "sakin bölüm" (%26): yalnızca balık yayı, bazen hediye; engel yok.
  - Bir arada iki engel olasılığı %45 → %15.
  - Bölüm aralıkları 15–23 → 30–44 birim. Buz tüneli 6 adet (uzun pistte).

**Top Yuvarla:** her topun rengi söylensin diye ses kuyruğu sınırı 4 → 8.

**Test durumu:** Headless Chrome, 90 sn dokunmadan sürüş: penguen virajlarda çite yaklaşıp sekti, ortalanmadı;
nitro düğmesi basılmadıkça ekranda kaldı; pist seyrek; hata yok. Ekran görüntüleri kontrol edildi.

---

## Aşama 25 — Top Yuvarla 3B oldu (gerçekçi bilye pisti)
**Tarih:** 29.11.2026

**İstek (Cem):** Topların yukarıdan aşağı düştüğü ortam gerçekçi değil, oyun 2 boyutlu; çoğu yer 3 boyutlu olsa daha güzel olur.

**Yapılanlar:**
- `js/act/roll.js` baştan yazıldı (Three.js).
- Ortam:
  - Çerçeveli ahşap pano, kanvasla üretilen ahşap dokusu.
  - Panoya vidalı 4 zikzak ahşap rampa: arkada korkuluk, önde alçak kenar (top görünsün).
  - Uçlarda renkli tamponlar; zemin ve mavi halı; yumuşak gölgeler.
- Toplar: parlak (PBR), beyaz şeritli; şerit dönüşü gösterir. Rampada yokuş aşağı hızlanır, gerçek gibi döner.
  Uçtaki tampona çarpar ("tok", tampon zıplar) ve alttaki rampaya düşer ("güp").
- Ksilofon merdiveni: 6 renkli tahta. Top basamaktan basamağa zıplar, her basamak bir nota çalar (Do-Re-Mi-Sol-La-Do).
- Cam kutu: top düşünce "tın" sesi çıkar ve rengi söylenir; toplar kutuda üst üste dizilir.
- Raf: 6 top bekler. Topa (yakınına da) dokunmak o topu, başka yere dokunmak sıradaki topu gönderir.
  Birden çok top aynı anda yuvarlanabilir. Yuvarlanma uğultusu hıza göre değişir.
- 6 top kutuya inince kutlama; raf yeniden dolar.
- `core.js`: `G.loadThree()` (Three.js'i yalnızca gerektiğinde yükleyen ortak fonksiyon).

**Test durumu:** Headless Chrome 420×860 ve 1024×700: 6 top kutuya indi, renkler söylendi, kutlama geldi; hata yok.
Ekran görüntüleri kontrol edildi.

---

## Aşama 24 — Güncellemeler telefona hemen gelsin
**Tarih:** 29.11.2026

**Sorun (Cem):** "Oyuna güncelleme gitti mi, değişiklik yok gibi."

**Bulgu:** GitHub'a gönderim başarılıydı (1a4ce4a). Yayındaki `penguin.js` yeni sürümdü (Chrome'da kontrol edildi:
Last-Modified 29.11.2026 19:11, servis çalışanı sürümü 21c00d6e93). Telefon eski sürümü üç sebeple gösteriyordu:
- GitHub Pages dosyaları tarayıcıda 10 dk saklatıyor; servis çalışanının "önce ağ" isteği bu önbellekten geliyordu.
- Yeni servis çalışanı devreye girse de açık sayfa eski kodla çalışmaya devam ediyordu.
- `sw.js` güncellemesi tarayıcının kendi zamanlamasına kalmıştı.

**Yapılanlar:**
- `sw.js`: kod dosyaları `fetch(..., { cache: 'no-cache' })` ile her seferinde sunucudan doğrulanır.
- `index.html`: servis çalışanı `updateViaCache: 'none'` ile kaydedilir. Açılışta ve uygulamaya geri dönüldüğünde
  güncelleme kontrol edilir. Yeni sürüm devreye girince sayfa bir kez kendiliğinden yenilenir (ilk kurulumda yenilenmez).

**Değişen dosyalar:** `sw.js`, `index.html`, bu günlük.

---

## Aşama 23 — Penguen Kayıyor büyük güncelleme + ev düğmesi + kenardan dokunma
**Tarih:** 29.11.2026

**İstekler (Cem):**
- Penguen başta daha ileride dursun, çekince ekrana yaklaşsın.
- Parkur daha uzun olsun.
- Ara sıra yeşil bir NİTRO düğmesi çıksın; basınca renkli efektlerle hızlansın, sonra yavaşlasın.
- Parkur dümdüz olmasın, sağa sola kıvrılsın. Benzer oyunları araştırıp fikir ekle.
- Karakter seçimi olsun: farklı kıyafetli ve boylu penguenler, istenirse kedi ve köpek.
- Farklı takla şekilleri olsun.
- Parkurdaki nesnelerin yeri her başlangıçta değişsin.
- Zıplama rampasından çıkınca bir süre hızlansın. Rampanın kenarına denk gelince içinden geçiyor.
- Sol üstteki ev düğmesi bazen daralıp ince bir çizgiye dönüşüyor.
- Diğer oyunlarda seçim için nesnenin tam ortasına dokunmak gerekiyor (ör. "İtfaiye").

**Araştırma:** Snow Rider 3D, Sled Surfers gibi kızak oyunlarında öne çıkanlar: yolda toplanan hediyeler,
güçlendiriciler (power-up), rampalar, kıvrımlı ve çeşitli parkurlar.

**Yapılanlar (`js/act/penguin.js` baştan yazıldı):**
- Başlangıç: nişan alırken kamera sabit ve uzakta; karakter ileride durur, çekildikçe ekrana doğru yaklaşır.
- Pist 560 → 1150 birim (bir tur ~1,5–2 dk).
- Kıvrımlı pist: merkez çizgisi iki sinüsün toplamı. Pist şeridi, çitler, ağaçlar, kulübeler ve tüm nesneler
  kıvrımı izler; karakter ve kamera da pist yönüne döner. Virajda karakter hafifçe dışa kayar.
- Her oyunda yeni parkur: kıvrımların genliği/sıklığı/fazı, nesnelerin dizilimi ve tünellerin yeri rastgele;
  "Tekrar"da tümü yeniden üretilir.
- NİTRO: 10–16 sn'de bir yeşil, nabız gibi parlayan roket düğmesi 6 sn görünür. Basınca 4,5 sn:
  - kızağın roketlerinden alev, iki şerit gökkuşağı izi;
  - ekranda dönen hız çizgileri, kamera açısı genişler;
  - motor uğultusu, konfeti, övgü sesi.
  Nitrodayken engeller çarpınca karakteri yavaşlatmadan havaya uçar. Sonra hız yavaşça normale iner.
- Yeşil ok pistleri (yerde): üstünden geçince kısa hızlanma.
- Rampalar: kızağın kenarı değse bile rampaya çıkar (algılama genişliği ±2,0 → ±2,9). Rampadan çıkınca 2,4 sn hızlanma.
- 8 farklı takla, art arda aynısı gelmez: geri takla, öne takla, çift takla, fıçı dönüşü, topaç (360°),
  çift topaç (720°), burgu, yana burgu.
- Havadaki altın halkalar (⭐ sayacı), hediye kutuları (🎁 sayacı, konfeti patlaması), balıklar (🐟 sayacı).
- 3 renkli ışıklı buz tüneli: içinde engel yok, balık dizisi ve hızlandırıcı var.
- Karakter seçimi (altta 7 kart, seçim kaydedilir):
  - Penguen (mavi bere, kırmızı atkı)
  - Prenses Penguen (taç, pembe atkı ve fiyonk)
  - Süper Penguen (rüzgârda dalgalanan kırmızı pelerin, maske; biraz büyük)
  - Bebek Penguen (küçük, gri tüylü)
  - Kral Penguen (büyük, sarı boyun lekeleri)
  - Kedi (turuncu tekir)
  - Köpek (sarkık kulaklı)
  Kart resimleri oyun içinde 3B olarak üretilir. Seçince karakterin gerçek sesi (penguen / miyav / hav) ve adı
  (Piku) çalar; sürüşteki sesler de seçilen karaktere göredir.
- Hata gizlemesin: oyunun açılışındaki hatalar artık "Yüklenemedi" ile yutulmuyor, konsolda görünüyor.

**Genel düzeltmeler:**
- Ev ve diğer yuvarlak düğmeler: `flex: 0 0 auto` + kare oran; uzun başlıkta artık ezilmiyor.
- Kenardan dokunma (`core.js`): kartlar basılınca küçüldüğü/yüzdüğü için kenardan basınca parmak kalkarken kartın
  dışında kalıyordu ve tıklama sayılmıyordu. Artık parmak bir düğmeye inip çok kaymadan (≤40 px, ≤0,8 sn) kalkarsa
  tıklama her zaman sayılır; aynı dokunuş iki kez sayılmaz. Tüm oyunlarda geçerli.

**Değişen dosyalar:** `js/act/penguin.js`, `js/core.js`, `js/images.js`, `css/style.css`,
`assets/img/wrapped_gift.webp` (yeni), `sw.js`/`sw_liste.js`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome (dokunmatik telefon benzetimi, 420×860):
- Bir seçeneğin kenarından dokunuş sayıldı.
- Kedi, köpek ve bebek seçildi.
- Bir tur ~80 sn sürdü (zikzak + 2 nitro): 36 balık, 3 yıldız, 4 hediye toplandı, %100 tamamlandı.
- "Tekrar"da farklı parkur geldi.
- Hata yok, kaydı olmayan cümle yok. Ekran görüntüleri kontrol edildi.

---

## Aşama 22 — Penguen sapanda daha çok geri çekiliyor
**Tarih:** 29.11.2026

**İstek (Cem):** Penguen ilk seferde daha fazla geriye çekilebilsin, bu çok az.

**Yapılanlar (`js/act/penguin.js`):**
- Geri çekme mesafesi 2,6 → 6,5 birim. İp V şeklinde belirgin gerilir; kamera da geri gelir, penguen görünür kalır.
- Tam çekiş için gereken parmak hareketi ekran yüksekliğinin %28'inden %42'sine çıktı (daha uzun, daha hissedilir çekiş).
- Tam çekişte başlangıç hızı 35 → 39.
- Çekmeye başlayınca el ipucu gizlenir; çok az çekip bırakılırsa ipucu geri gelir.

**Test durumu:** Headless Chrome: tam çekişte penguen sapanın çok gerisine geldi, bırakınca fırladı; hata yok. Ekran görüntüsü kontrol edildi.

---

## Aşama 21 — Yeni oyun (en başta): Penguen Kayıyor (3B)
**Tarih:** 29.11.2026

**İstek (Cem):** Ana sayfada en başta bir penguen oyunu olsun:
- Geriye çekip bırakınca karda bir şeyin üstünde kaymaya başlasın.
- Sağa/sola basınca yavaşça sağa/sola kaysın, engellere çarpmamaya çalışılsın.
- Bazı yerlerden zıplasın, havada süzülüp düşsün, takla atsın.
- Ortam ve sesler eğlenceli olsun; gönderdiği oyun görsellerine (karlı pist, sapan ipi, lastik kızakta penguen) benzesin.

**Yapılanlar:**
- `js/act/penguin.js` (yeni) — Three.js r158 ile 3B oyun. `js/vendor/three.min.js` yalnızca bu oyun açılınca yüklenir,
  diğer bölümlerin açılışını yavaşlatmaz.
- Dünya:
  - Karlı pist (560 birim) ve iki yanda ahşap çit.
  - Karlı çam ağaçları (instanced, telefonda hızlı), kulübeler, kardan adamlar, uzakta karlı dağlar.
  - Yağan kar taneleri, kızak arkasında kar püskürtmesi.
- Penguen: kendi çizimimiz (siyah gövde, beyaz göğüs, iri gözler, pembe yanaklar, turuncu gaga ve ayaklar,
  kırmızı atkı, ponponlu mavi bere). Sarı lastik kızağın yanlarında görseldeki gibi kırmızı roketler var.
- Başlangıç: iki direk arasında sapan ipi. Ekran aşağı çekildikçe penguen geri gelir, ip gerilir ve gerilme sesi çıkar.
  Bırakınca "boing" sesiyle fırlar; ne kadar çekilirse o kadar hızlı başlar. El işaretli animasyon nasıl oynanacağını gösterir.
- Sürüş:
  - Ekranın sol/sağ yarısına ya da alttaki büyük ok düğmelerine basılı tutunca yumuşakça o yöne kayar (klavye okları da çalışır).
  - Hız hiçbir zaman çok düşmez; oyun hep bitişe ulaşır (2 yaş dostu).
- Engeller (kaya, kardan adam, kütük, buz blok):
  - Çarpınca "boing" sesi, penguen döner, engel havaya uçar, kamera sallanır ve hız düşer.
  - Oyun bitmez, bazen "Oooo!" denir.
- Mavi buz rampaları: penguen zıplar ("vuuu" sesi), havada kanat çırpar ve 1–2 takla atar; iniş "güp" sesi ve kar bulutuyla olur.
  İlk zıplamada ve ara sıra "Zıpla zıpla!" denir. İnişlerde gerçek penguen sesi ya da kısa övgü gelir.
- Balıklar: yolda sıralı, rampalardan sonra havada yay şeklinde dizili. Toplayınca "ding" sesi çıkar, sayaç artar.
- Sesler: kayarken hıza göre değişen kar hışırtısı, arkada oyunun müziği kısık çalar.
- Bitiş: bayraklı ve balonlu kapı, konfeti, kutlama, "Tekrar" düğmesi.
- Üstte ilerleme çubuğu (%) ve balık sayacı var.
- Ana sayfa: kart listenin en başında. Kayıtlı kart sırası olanlarda da en öne eklenir (`home.js` FIRST listesi);
  basılı tutup taşınabilir.
- Yeni ses kaydı gerekmedi: "Penguen!", "Zıpla zıpla!", "Oooo!" ve övgüler zaten Piku ile kayıtlıydı; penguen sesi gerçek kayıt.

**Değişen dosyalar:** `js/act/penguin.js` (yeni), `js/vendor/three.min.js` + `THREE_LICENSE.txt` (yeni, MIT),
`js/data.js`, `js/home.js`, `index.html`, `css/style.css`, `sw.js`/`sw_liste.js`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome (WebGL/SwiftShader), 420×860:
- İlk kart "Penguen Kayıyor".
- Çek-bırak ile fırladı; zikzak sürüşte rampalardan takla attı, engellere çarptı, 13–15 balık toplandı.
- Yaklaşık 50–60 sn'de %100'e ulaşıldı, "Tekrar" düğmesi çıktı.
- Sayfa hatası yok, kaydı olmayan cümle yok. Ekran görüntüleri kontrol edildi.

---

## Aşama 20 — Karga ve at sesleri yenilendi
**Tarih:** 18.11.2026

**İstek (Cem):** Karganın sesi çıkmıyor; at seslerinden biri saçma.

**Yapılanlar:**
- Karga: ESC-50 kayıtları (crow_1..3) BBC Sound Effects'ten iki net "gak gak" kaydıyla değiştirildi:
  - NHU05100162 "Carrion crow – Call CU" → `crow_1`
  - NHU05097107 "American crow – MCU calls" → `crow_2`
  Her dosyanın en yoğun 2,5 sn'si alındı ve -16 LUFS'a ayarlandı; spektrogramda 4'er net ötüş görüldü. `crow_3` kullanılmıyor.
- At: `horse_2` gürültülü bir kayıttı (spektrogramda kişneme yok). BBC 07050147 "One horse neighs" ile değiştirildi;
  temiz harmonik kişneme, 2 sn.
- Telefonlardaki eski seslerin yenilenmesi için medya önbelleği `alen-medya-v4` yapıldı.

**Değişen dosyalar:** `assets/sfx/crow_1.mp3`, `crow_2.mp3`, `horse_2.mp3`, `js/animalsounds.js`, `sw.js`, `sw_liste.js`, bu günlük.

**Test durumu:** Headless Chrome: karga ve at sesleri sonuna kadar çaldı.

---

## Aşama 19 — "Dans Eden Bebekler" yerine "Dans Edelim": gerçek dans eden çocuk videoları
**Tarih:** 18.11.2026

**İstek (Cem):** Dans Eden Bebekler kullanışlı değil; gerçekten dans eden bir bebek olsun, Alen izleyip dans etmeyi öğrensin.
Seçenekler arasından "2" (ücretsiz lisanslı gerçek dans videosu) seçildi.

**Yapılanlar:**
- Pexels'te "toddler dancing" ve "baby dancing" aramaları yapıldı. 10 aday video indirildi, kareleri incelendi; tek
  çocuğun net dans ettiği 4 video ve birlikte dans eden bir sınıf videosu seçildi.
  Pexels Lisansı: ücretsiz kullanım, atıf gerekmez; kaynaklar `assets/video/KAYNAK.txt` içinde.
- Videolar sessiz, 360p'ye küçültüldü (H.264, crf 27, faststart) → `assets/video/dans_1..5.mp4` + kapak resimleri (toplam 2,8 MB).
- `js/act/dance.js` baştan yazıldı:
  - Büyük video ekranı sessiz ve döngülü oynar; oyunun kendi müziği çalar, ışıklar ve notalar ritimle yanıp söner.
  - Alttaki küçük resimlerden dansçı seçilir: emzikli küçük çocuk, gökkuşağı etekli kız (iki video), şapkalı oğlan, dans eden sınıf.
  - Müzik, Şarkı ve Alkış düğmeleri var. Açılışta "Hadi dans edelim!" (kayıt mevcut).
- Ana sayfa kartının adı "Dans Edelim" oldu.

**Değişen dosyalar:** `js/act/dance.js`, `js/data.js`, `css/style.css`, `assets/video/*` (yeni), `sw.js`/`sw_liste.js`,
README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome, 400×800 ve 1024×700: video yüklendi ve oynadı (readyState 4); 5. dansçıya geçiş çalıştı;
hata yok. Ekran görüntüleri kontrol edildi.

---

## Aşama 18 — Yeni oyunlar: Dinozor Yumurtaları, Çekiç Oyunu, Top Yuvarla; Yemek Zamanı yenilendi; eller ve parmak sayma düzeltildi
**Tarih:** 18.11.2026

**İstek (Cem):**
- Çizgi filmlerdeki gibi: yumurtaların önünde onların renginde şekiller olsun, şekle basınca yumurta kırılsın, içinden
  dinozor çıksın (şekil + renk öğrenir).
- Konuşalım ve Konuşan Kedi kaldırılsın; başka ses çıkarınca da kabul ediyor, işe yaramıyor.
- Yemek Zamanı: bir hayvan çıksın, Alen onun yediği yiyeceği seçsin (inek → ot, tavşan → havuç ...).
- Delikler, üstünde renkli toplar; çekiçle vurunca toplar deliğe düşsün.
- Renkli topu yukarıdan yuvarlamayı, dönerek ve ses çıkararak inmesini seviyor.
- Parmakla Say: art arda basınca sayıyı duymadan sonraki parmak çıkıyor. Ellerin bir kısmı görünmüyor (temizlerken silinmiş).
- Dans Eden Bebekler kullanışlı değil (gerçekten dans eden bir bebek düşünmüştü).

**Yapılanlar:**
- `js/act/dino.js` (yeni) — Dinozor Yumurtaları:
  - Her yumurtanın önünde aynı renkte bir şekil durur (7 şekil × 7 renk).
  - Şekle ya da yumurtaya dokununca "Kırmızı! Üçgen!" söylenir, yumurta çatlar ve dinozor (sauropod / T-rex) çıkar.
  - 3 yumurta açılınca kutlama ve yeni tur. Yumurta Sürprizi'ndeki takılmaz kuyruk düzeni kullanıldı.
- `js/act/feed.js` (baştan yazıldı) — Yemek Zamanı:
  - Hayvan gelir: önce gerçek sesi, sonra adı. Tepside 3 yiyecek vardır.
  - Eşleşmeler: inek–ot, at–havuç, maymun–muz, tavuk–mısır, köpek–kemik, kedi–balık, ayı–bal, kurbağa–sinek,
    kuş–solucan, fil–fıstık. Tavşan oyunda yok (gerçek sesi bulunamadığı için çıkarılmıştı); at–havuç onun yerini tutuyor.
  - Doğru yiyecek ağza uçar, "Mmmm! Çok lezzetli!" ve hayvanın sesi çalar; her 5 doğruda kutlama.
  - Yanlış seçim sallanır. Soru konuşması yanlış dokunuşla kesilmez.
- `js/act/pegs.js` (yeni) — Çekiç Oyunu: tahtada 5 delik, üstlerinde renkli toplar. Topa dokununca çekiç iner,
  top "tok" diye deliğe düşer ve rengi söylenir; hepsi düşünce kutlama ve yeni toplar.
- `js/act/roll.js` (yeni) — Top Yuvarla: sepetteki topa dokununca top 4 zikzak rampadan dönerek iner.
  Rampada "gürül gürül" ses (`Sounds.roll`), her düşüşte "tok" sesi çıkar; kutuya düşünce rengi söylenir. 6 top inince kutlama.
- Konuşalım (`talk`) ve Konuşan Kedi (`parrot`, `js/act/parrot.js` artık yüklenmiyor) ana sayfadan kaldırıldı.
  Ses Taklidi kaldı.
- Parmakla Say: sayı söylenirken gelen dokunuşlar yok sayılır, her sayı duyulmadan yeni parmak açılmaz.
  `hand_1..5` orijinal fotoğraftan, gerçek panel sınırlarına göre ve ten rengi maskesiyle yeniden kesildi; eller artık tam.
- Yeni Fluent görselleri: dinozorlar, kemik, bal, ot, çekiç, solucan, sinek, fıstık, marul, fide, yanardağ, palmiye, top.
- `Sounds.thud()` (tahta "tok") ve `Sounds.roll()` (yuvarlanma) efektleri eklendi.

**Yeni ses kaydı gerekmedi:** şekil, renk, hayvan adları ve "Mmmm! Çok lezzetli!" zaten Piku ile kayıtlıydı.
İleride istenirse ElevenLabs'te: yiyecek adları (Ot, Kemik, Balık, Bal, Sinek, Solucan, Fıstık), "Dinozor!",
"… ne yer?" soruları.

**Değişen dosyalar:** `js/act/dino.js`, `js/act/pegs.js`, `js/act/roll.js` (yeni), `js/act/feed.js`, `js/act/fingers.js`,
`js/sounds.js`, `js/data.js`, `js/images.js`, `index.html`, `css/style.css`, `assets/img/*.webp` (13 yeni),
`assets/img/real/hand_1..5.webp`, `sw_liste.js`, `sw.js`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome, 400×800 ve 1024×700:
- Yemek: 4/4 doğru seçim, sayaç ilerledi.
- Dinozor: 2 tur tamamlandı.
- Çekiç: 5 top düştü, yeni tur geldi.
- Top Yuvarla: 6 top kutuya indi, sepet yenilendi.
- Parmakla Say: 150 ms arayla 10 hızlı dokunuşta yalnızca 2 sayı ilerledi; sayılar atlanmadan 10'a ulaşıldı.
- Hata yok, kaydı olmayan cümle yok. Ekran görüntüleri kontrol edildi.

---

## Aşama 17 — Aslan–kaplan aynı soruda çıkmaz, sesler arasında nefes payı
**Tarih:** 18.11.2026

**İstek (Cem):** Civciv sesi düzeldi mi? Hayvanları sorarken aslanla kaplan aynı anda gelmesin, sesleri aynı.
Konuşmanın hemen arkasından yeni soru gelince anlaşılmayabiliyor; seslerden önce boşluk bırak.

**Yapılanlar:**
- Civciv: Aşama 15'te yeni temiz kayıtla değiştirildi (yayınlanınca telefona gelir).
- `data.js` `SOUND_ALIKE`: sesi benzeyen hayvan grupları (aslan–kaplan–ayı, tavuk–horoz–hindi, ördek–kaz,
  kuş–civciv–güvercin, maymun–goril, köpek–kurt–tilki). `learn.js` seçenek seçerken bunları aynı soruda bir araya getirmez.
- `audiocache.js`: bir ses bittikten sonra aynı türden (konuşma/efekt) yeni ses en az 350 ms sonra başlar.
  Bekleme sırasında da "meşgul" sayılır ve durdurulabilir.

**Test durumu:** Kim Bu Ses 12 soru: ardışık sesler arası ~350 ms; 24 bölüm hatasız; yumurta stres testi 6/6 tur.

---

## Aşama 16 — Yumurta Sürprizi takılmıyor, alakasız sesler kalktı
**Tarih:** 18.11.2026

**İstek (Cem):** Yumurta kırma kısmında takılıp kalıyor; hızlıca sırayla basınca hepsini kırıyor ama alakasız sesler çıkıyor. Eksik bir şey varsa tamamla.

**Sebep:**
- Ses sırası en fazla 8 iş tutuyordu. Hızlı basınca (özellikle çıkmış yavrulara tekrar tekrar) sıra doluyordu ve
  "kutlama + yeni yumurtalar" adımı sıraya giremeyip kayboluyordu → yeni yumurtalar hiç gelmiyordu (takılma).
- Çıkmış yavrulara her dokunuş yeni bir "ses + ad" ekliyordu. Bunlar yeni yumurtalar geldikten sonra da çalmaya
  devam ediyordu (alakasız sesler).

**Yapılanlar (`js/act/eggs.js`):**
- Tur numarası eklendi: tur değişince eski turun bekleyen sesleri atlanır.
- Yumurta kırılma sesi ve "kutlama + yeni yumurtalar" adımı sıraya her zaman girer (zorunlu); oyun asla takılmaz.
  Kutlama en fazla 6 sn bekler.
- Çıkmış yavruya dokununca ses yalnızca o an başka ses çalmıyorsa tekrar çalar (sıra birikmez).
- Kutlama sırasında yumurtalara dokunma kapatılır.

**Eksik kontrolü:** 24 bölüm ve oyunun hepsi açıldı. Kaydı olmayan cümle yok, eksik dosya (404) yok, sayfa hatası yok.

**Değişen dosyalar:** `js/act/eggs.js`, `sw.js`/`sw_liste.js` (sürüm), bu günlük, DEVAM_NOTLARI.

**Test durumu:** Headless Chrome: 6 tur boyunca her turda 3 yumurtaya 4'er kez hızlıca (60 ms arayla) basıldı.
6 turun hepsi tamamlandı; 18 hayvan sesi çaldı, hepsi o anki yumurtalara aitti (alakasız ses 0).

---

## Aşama 15 — Sesler yarıda kesilmiyor, civciv sesi yenilendi, baloncuklarda hayvanlar
**Tarih:** 18.11.2026

**İstek (Cem):** Karganın sesi çıkmadı (ekrana sürekli basılmış olabilir). Baloncuk oyununda baloncukların içine balık koy;
sonra düzeltti: farklı farklı hayvanlar olsun, patlayınca sesleri çıksın. "Kırmızı köpek balığı" yerine "kırmızı kop" diyor.
Sapanda ve her yerde sesler yarıda kesiliyor. Hayvanlarda civciv sesi duyulmuyor.

**Bulunanlar:**
- Ses dosyaları sağlam: 753 konuşma ve 117 efekt dosyası tarayıcıda tek tek açıldı, hece/enerji incelemesiyle
  kırmızı köpek balığı kaydının tam olduğu görüldü.
- Kesilmenin asıl sebebi oyunun kendisiydi: doğru cevaptan sonra kutlamaya en fazla 1,6 sn tanınıyor, sonra yeni soru
  konuşmayı ortasından kesiyordu ("Yaşasın! Bra…").
- Yanlış şıkka dokunmak, çalmakta olan soruyu (hayvan sesi/adı) durduruyordu. Çocuk sürekli dokununca karga sesi hiç duyulmuyordu.
- Aşama 12'deki Web Audio motoru telefonda güvenilir değildi.
- Civciv kayıtları (ESC-50) neredeyse tamamen hışırtıydı; içinde yalnızca birkaç zayıf cik vardı.

**Yapılanlar:**
- `audiocache.js` baştan yazıldı. Dosyalar bir kez indirilip bellekte (Blob) tutuluyor. Çalma telefonun medya oynatıcısıyla
  (`<audio>`) yapılıyor; en fazla 8 oynatıcılık havuz var. Dosya 1,5 sn'de bellekte değilse doğrudan internetten çalar, ses atlanmaz.
- `learn.js`: kutlama konuşması sonuna kadar çalar (güvenlik sınırı 3,5 sn), alkış kendi yumuşak kısılmasıyla biter (~1,9 sn).
  Soru çalarken yanlış şıkka dokunulursa soru kesilmez; şık sadece sallanır ve işaretlenir.
- Civciv: BBC kaydından (NHU05012038) en temiz 8 cik ayıklandı (spektrogramda net harmonik yaylar) → yeni `chick_1/2.mp3`.
- Baloncuk Patlat: baloncukların ~%75'inde oyundaki 36 hayvandan biri var (aynısı art arda gelmez). Patlayınca hayvan kenara
  doğru gider, önce gerçek sesi sonra adı çalar; çok hızlı patlatılırsa ad atlanır, ses atlanmaz. Boş baloncuklar sayılmaya devam eder.
- Servis çalışanı: medya önbelleği `alen-medya-v3` (yeni civciv sesleri telefona gelsin); arka plan indirmesi 2 paralele düşürüldü.

**Değişen dosyalar:** `js/audiocache.js`, `js/learn.js`, `js/core.js`, `js/animalsounds.js`, `js/act/bubbles.js`,
`assets/sfx/chick_1.mp3`, `assets/sfx/chick_2.mp3`, `sw.js`, `sw_liste.js`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome, sesler oynatıcı düzeyinde izlendi:
- Kim Bu Ses 10 soru: 41 ses çaldı, 41'i sonuna kadar bitti. Kutlama ve soru konuşmalarında kesilme yok; kesilenler yalnızca
  alkışın kasıtlı kısılması ve doğru şıkka dokununca duran soru.
- Baloncuk Patlat: hayvanlar sesleriyle çıktı, hata yok.
- 24 bölüm ve oyunun hepsi hatasız açıldı.

---

## Aşama 14 — Yeni oyun: Baloncuk Patlat (su altı)
**Tarih:** 18.11.2026

**İstek (Cem):** Oyuna bir de suyun altında baloncuk patlatma oyunu ekleyelim.

**Yapılanlar:**
- `js/act/bubbles.js`: okyanus sahnesi (ışık huzmeleri, kum, mercan, yengeç, ahtapot, arkada yüzen balıklar).
  Dipten gökkuşağı yansımalı sabun köpüğü baloncuklar yükselir, hafifçe esner. Balon Patlat'taki gibi önce hızlı çıkar,
  sonra yavaşlar; ekrana girmeden patlatılamaz.
- Dokununca "blop" sesiyle patlar, etrafa minik köpükler saçılır. Boş baloncuklar sırayla sayılır (Bir... On → kutlama).
- Baloncukların %25'inde deniz hayvanı vardır: renkli köpek balığı (rengiyle söylenir), balina, fok, penguen
  (gerçek sesi + adı). Patlayınca hayvan kurtulup ekranın kenarına doğru yüzer.
- Sesler kuyrukta (en fazla 6): üst üste binmez, sayılar atlanmaz. Tanıtım konuşması yok; oyun hemen başlar.
- Yeni konuşma kaydı gerekmedi: sayılar, hayvan adları ve renkli köpek balıkları zaten Piku ile kayıtlıydı.
- `Sounds.bubble()`: kısa yükselen "blop" efekti (konuşma değil, efekt).
- Ana sayfaya "Baloncuk Patlat 🫧" kartı eklendi. Kaydedilmiş sıralamada yoksa sona eklenir, basılı tutup taşınabilir.

**Değişen dosyalar:** `js/act/bubbles.js` (yeni), `js/sounds.js`, `js/data.js`, `index.html`, `css/style.css`, `sw.js`/`sw_liste.js`,
README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome, 400×800 ve 1024×700: ~33 baloncuk patlatıldı, sayılar sırayla, hayvan sesleri ve adları
çaldı, sayfa hatası yok. Ekran görüntüleri kontrol edildi.

---

## Aşama 13 — Domuz kaldırıldı, koyun fotoğrafı yenilendi
**Tarih:** 18.11.2026

**İstek (Cem):** "Kim bu"da domuzun sesi çıkmıyor, domuzu tamamen kaldır. Koyunun arka bacakları yok.

**Yapılanlar:**
- Domuz `ANIMALS` listesinden, `animalsounds.js` REAL haritasından ve `images.js` gerçek fotoğraf bloğundan çıkarıldı → 36 hayvan.
  (`pig_*.mp3` ve `real/pig.webp` dosyaları klasörde duruyor ama artık kullanılmıyor.)
- Koyun: eski fotoğrafta arka bacaklar otun içinde kayboluyordu. Wikimedia Commons'tan yandan çekilmiş, dört bacağı görünen
  Columbia kuzusu (Ewe lamb, Columbia breed.jpg) alındı, rembg ile arka planı temizlendi → `assets/img/real/sheep.webp`. KAYNAK.txt güncellendi.
- Aynı adlı görsel değiştiği için servis çalışanının medya önbelleği `alen-medya-v2` yapıldı; eski önbellek otomatik silinir.

**Değişen dosyalar:** `js/data.js`, `js/animalsounds.js`, `js/images.js`, `assets/img/real/sheep.webp`, `assets/img/real/KAYNAK.txt`,
`sw.js`, `sw_liste.js`, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome: 36 hayvan, domuz yok, sesi olmayan hayvan yok; Kim Bu Ses?, Hayvanlar, Hayvan Evleri,
Yumurtalar hatasız açıldı. Yeni koyun görseli kontrol edildi (dört bacak görünür).

---

## Aşama 12 — Hız: sesler gecikmesiz, açılış ve görseller hızlı (ortak ses motoru + önbellek)
**Tarih:** 18.11.2026

**İstek (Cem):** "Kim bu" kısmında sesler ya geç geliyor ya da hiç çıkmıyor; oyun geç açılıyor; görseller geç çıkıyor.

**Neden oluyordu:**
- Açılışta `sounds/animals/` ve `sounds/` altındaki isteğe bağlı kayıtlar tek tek yoklanıyordu → ~55 boş (404) istek,
  ve telefonda her biri bir ses oynatıcısı açtığı için oynatıcı sınırı doluyordu (sesler çalmıyordu).
- Her ses/cümle için yeni `<audio>` açılıp dosya o an indiriliyordu → her soruda gecikme; hayvan sesinde 4 sn sınırı
  yüklenmeyen sesi hiç çalmadan kesiyordu.
- Hiçbir şey cihazda saklanmıyordu → her açılışta görseller yeniden indiriliyordu; Google yazı tipi açılışı bekletiyordu.

**Yapılanlar:**
- Yeni `js/audiocache.js` (AudioCache): tek Web Audio bağlamı, her dosya bir kez indirilip çözülür, sonra anında çalar;
  ilk dokunuşta ses kilidi açılır; `speech`/`fx` grupları ayrı durdurulur; arka planda sıralı önceden yükleme (4 paralel); bellek sınırı 220 ses.
- `speech.js`, `animalsounds.js`, `sounds.js` (alkış) bu motora bağlandı; açılış yoklamaları kaldırıldı.
- Önceden yükleme: bölüm açılınca o bölümün tüm hayvan sesleri + adları + "Kim bu?"; ana sayfada kutlama/alkış/"hayır";
  Kedi Koşusu'nda miyavlar ve sayılar; Yumurta, Sapan, Balon Patlat'ta hayvan sesleri.
- `sw.js` servis çalışanı: kod önce ağdan (güncellemeler hemen gelir), görsel/ses önce önbellekten; kurulumdan sonra
  390 görsel+efekt arka planda indirilir → ikinci açılıştan itibaren anında ve internetsiz çalışır.
  `tools/sw_liste.py` listeyi (`sw_liste.js`) ve sürüm numarasını yeniler.
- Google yazı tipi açılışı bekletmeyecek şekilde yükleniyor.

**Değişen dosyalar:** `js/audiocache.js` (yeni), `sw.js` (yeni), `sw_liste.js` (yeni), `tools/sw_liste.py` (yeni), `index.html`,
`js/speech.js`, `js/animalsounds.js`, `js/sounds.js`, `js/learn.js`, `js/home.js`, `js/act/catrun.js`, `js/act/eggs.js`,
`js/act/sling.js`, `js/act/pop.js`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome: açılışta 404 kalmadı (yalnızca test ortamında internet olmadığı için Google yazı tipi);
"Kim Bu Ses?" 10 soru: hayvan sesi soru ekrana gelir gelmez 2–3 ms içinde başladı, ardından ad çaldı; yavaş ağ (1,5 Mbit, 150 ms)
benzetiminde ilk soru 0,36 sn. 24 bölüm/oyunun hepsi hatasız açıldı. Servis çalışanı ~600 dosyayı önbelleğe aldı.

---

## Aşama 11 — Kedi Koşusu: her zıplayışta farklı gerçek miyav, "pıt" sesi kaldırıldı
**Tarih:** 18.11.2026

**İstek (Cem):** Kediler geliyor bölümünde kediler zıplarken farklı miyav sesleri çıksın; şu an sadece "pıt pıt" ses çıkıyor, bu gereksiz.

**Yapılanlar:**
- BBC Sound Effects'ten 11 kedi kaydı (Burma, Siyam, İran, erkek kedi, 10 haftalık ve 3 aylık yavrular...) indirildi; enerji tabanlı
  olay tespitiyle tek tek miyavlar ayıklandı, spektrogramla (harmonik yaylar) doğrulandı → `assets/sfx/meow_1..17.mp3`.
- `animalsounds.js` `randomMeow`: 17 BBC + 3 ESC-50 miyav arasından, aynısı art arda gelmeden, hafif ton farkıyla çalar.
- `catrun.js`: kendiliğinden ekrana zıplayan kediler de miyavlar (sıra kalabalıksa eklenmez, böylece üst üste binmez);
  dokunulan kedi miyav + sayı. Kedi cama yapışınca çalan `Sounds.pop()` ("pıt") kaldırıldı.

**Değişen dosyalar:** `js/act/catrun.js`, `js/animalsounds.js`, `assets/sfx/meow_1..17.mp3`, README, bu günlük.

**Test durumu:** Headless Chrome: dokunmadan 25 sn → 10 kedi zıpladı, 10 farklı miyav sırayla çaldı (meow_3, 11, 12, 17, 9, cat_3, 1, 10, 8, 4),
"pıt" sesi yok, sayfa hatası yok.

---

## Aşama 10 — Gerçekçi kediler/köpek balıkları/eller, 37 hayvan, 10 soruluk kesintisiz tur, kart sıralama
**Tarih:** 18.11.2026

**İstek (Cem):**
- Kedi Koşusu: kediler zıplarken yüzleri ekrana doğru gelsin; kediler gerçekçi olsun.
- Balon Patlat: balonlar alttan biraz hızlı gelip yavaşlasın (çıkmadan patlatıyor).
- Köpek balıkları yüzen gerçekçi köpek balığı olsun.
- "Kim bu ses?" bölümüne çok daha fazla hayvan (en sevdiği bölüm).
- 5 soru sorup "Tekrar oyna" çıkmasın, 10 soru sorsun.
- Ana sayfadaki giriş kartlarının sırası basılı tutarak kalıcı değiştirilebilsin.
- Parmak saymadaki el çizimi kötü; gerçekçi el.

**Yapılanlar:**
- Kedi Koşusu (`catrun.js`): 8 gerçek, kameraya bakan kedi fotoğrafı (Wikipedia: Bombay, Scottish Fold, sarman, Rus mavisi,
  Maine Coon, turuncu-beyaz, İran, tekir; arka planı temizlendi) → `assets/img/real/cat_*.webp`. Ayna çevirme ve zıplarken
  dönme kaldırıldı: kedi hep yüzü ekrana dönük koşar ve ekrana doğru büyüyerek zıplar.
- Balon Patlat (`pop.js`): giriş hızı = seyir hızı + H·1,2·e^(−3t) → balon ekranın ~%40'ına hızla çıkıp yavaşlar;
  henüz ekrana girmemiş balona dokunma sayılmaz.
- Köpek balıkları: Wikipedia mako fotoğrafı arka planı temizlenip 10 renge boyandı (karın beyaz kalır) →
  `assets/img/tint/shark_*.webp` (mevcut yüzme animasyonu sürüyor); 🦈 → `real/shark.webp`.
- Yeni 20 hayvan (`data.js`, `animalsounds.js`, `images.js`): Keçi, Domuz, Eşek, Hindi, Kaz, Horoz, Kurt, Kaplan, Guguk Kuşu,
  Karga, Martı, Papağan, Balina, Fok, Goril, Tavus Kuşu, Güvercin, Penguen, Yılan (çıngırak), Cırcır Böceği → toplam 37.
  Sesler BBC Sound Effects (spektrogramla seçildi; insan ıslığı "wolf whistle", guguklu saat, oyuncak fare gibi yanlış
  sonuçlar elendi; deve, yunus, su aygırı, ağaçkakan ve fare temiz kayıt bulunamadığı için eklenmedi), domuz/karga/horoz ESC-50.
  Fotoğraflar Wikipedia (arka planı temizlendi). Türkçe/İngilizce adlar ElevenLabs Piku ile üretildi (40 kayıt, 2. hesap).
- Sorular (`learn.js`): tur 10 soru; bitince bitiş ekranı yerine büyük kutlama ve kendiliğinden yeni 10 soru.
  Ayarlardaki "soru sayısı" seçeneği kaldırıldı.
- Ana sayfa (`home.js`, `settings.js`, `style.css`): tüm kartlar tek alanda; karta ~0,45 sn basılı tut → kart kalkar →
  sürükle → bırak. Sıra `Settings.homeOrder`'a kaydedilir (kalıcı). Basılı tutmadan kaydırma normal çalışır;
  sürüklemeden sonra kart yanlışlıkla açılmaz. Ana sayfadan çıkınca dinleyiciler temizlenir.
- Parmak sayma (`core.js`): çizim el yerine gerçek el fotoğrafları (Wikimedia "Finger-counting to 5 from pointer" 4160×1200
  şerit 5 ele bölündü + "Closed fist" = 0) → `assets/img/real/hand_0..5.webp`; 6–10 için ikinci el aynalanır; değişimde küçük zıplama.

**Değişen / oluşan dosyalar:** `js/{catrun,pop}.js` (act), `js/learn.js`, `js/home.js`, `js/settings.js`, `js/images.js`, `js/data.js`,
`js/animalsounds.js`, `js/core.js`, `css/style.css`, `assets/img/real/*` (8 kedi, 20 hayvan, köpek balığı, 6 el), `assets/img/tint/shark_*`,
`assets/sfx/*` (25 yeni), `audio/voice/*` (40 yeni) + `index.js`, `tools/ses_listesi.json`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Headless Chrome: 37 hayvanın hepsinde gerçek ses + fotoğraf var; 753 cümlenin hepsi kayıtlı; renkler bölümünde
11 doğru cevap → 10. sorudan sonra kutlama ve yeni soru (bitiş ekranı yok); kart sürükleme 16. sıradan 11.'ye taşıdı,
yenilemede korundu; ekran görüntüleriyle eller, Kedi Koşusu, köpek balıkları, Kim bu ses kontrol edildi. Sayfa hatası ve 404 yok.

---

## Aşama 9 — Tanıtım kısımları kaldırıldı, doğrudan oyun
**Tarih:** 17.11.2026

**İstek (Cem):** Tanıtım kısımları olmasın, direkt oyun oynayarak öğrenmiş olur.

**Yapılanlar:**
- `js/learn.js`: bölüm açılınca tanıtım ekranı yerine doğrudan soru-cevap başlar (`startPlay`). Bitiş ekranındaki
  "Tekrar öğren" düğmesi kaldırıldı ("Tekrar oyna" ve "Ana sayfa" kaldı). Tanıtım kodu (`startLearn`) kullanılmıyor, silinmedi.
- `js/act/homes.js`: Hayvan Evleri tanıtım turu atlanır, doğrudan sürükleme oyunu açılır; "Tekrar öğren" kaldırıldı.
  Çocuk doğru cevapta "Ördek gölde yaşar" cümlesiyle, iki yanlışta parlayan doğru evle öğrenir.

**Değişen dosyalar:** `js/learn.js`, `js/act/homes.js`, README, bu günlük.

**Test durumu:** Headless Chrome: 12 bölümün hepsi doğrudan soru ekranıyla, Hayvan Evleri doğrudan oyunla açıldı;
3 soruluk tur doğru cevaplarla tebrik ekranına ulaştı (düğmeler: Tekrar oyna, Ana sayfa). Sayfa hatası yok.

---

## Aşama 8 — Temiz alkış, doğru fil sesi, Kedi Koşusu ses sırası, bölümlerde grup yok
**Tarih:** 17.11.2026

**İstek (Cem):**
- Alkış sesinde sorun var, arka planda farklı sesler çıkıyor. Filin sesi doğru değil.
- Kediler geliyor kısmında sesler üst üste biniyor ve seslerin çoğu çalışmıyor.
- Hayvanlar, sayılar, renkler vb. kendi içinde bölümlere ayrılmasın; örneğin hayvanlarda tüm hayvanlar çıksın.

**Yapılanlar:**
- Spektrogram incelemesi: ESC-50 `clapping_1`'de sürekli ~5 kHz ıslık, `clapping_3` alkış değildi; `elephant_2` kuş/ortam karışıktı.
- Alkış: BBC Sound Effects temiz salon alkışı (07047044, 07047045) → `assets/sfx/clapping_1..3.mp3` (-20 LUFS, yumuşak giriş/çıkış).
  `sounds.js`: alkış 3 kayıttan seçilir, sonunda sesi kısılarak biter (kesik tık yok); sentez alkış yedeği kaldırıldı.
- Kutlamadaki bilgisayar sentezi "ta-da" (fanfar) kapatıldı → kutlama = gerçek alkış + Piku "Yeeey! Aferin!".
- Fil: BBC African elephant trumpeting (NHU05098070, NHU05098069) ve Indian elephant (07062089) kayıtlarından
  spektrogramla doğrulanmış 3 temiz boru sesi → `elephant_1..3.mp3`.
- Kedi Koşusu (`catrun.js`): ses kuyruğu — her dokunuşta gerçek miyav → sayı ("Bir! One!") sırayla, üst üste binmez,
  atlanmaz (kuyruk ≤ 6). Kendiliğinden ekrana zıplayan kediler artık sessiz (üst üste binmenin ana sebebi buydu).
  "On kedi!" kutlaması da kuyrukta.
- Öğren bölümleri (`learn.js`): grup seçimi kaldırıldı; her bölüm doğrudan tüm öğelerle açılır ve tümünden sorulur.
  Ebeveyn ayarlarındaki "Bir grupta kaç öğe" seçeneği kaldırıldı.

**Değişen dosyalar:** `js/sounds.js`, `js/animalsounds.js`, `js/act/catrun.js`, `js/learn.js`, `js/home.js`,
`assets/sfx/{clapping_1..3, elephant_1..3}.mp3`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Yeni kliplerin spektrogramları temiz (alkışta sabit ton/konuşma yok; filde harmonikli boru sesi).
Headless Chrome: fil 4 kez çalındı, kutlama hatasız; Kedi Koşusu'nda 5 hızlı dokunuş → 5 miyav + "bir…beş" sırayla, sayaç 5;
12 bölümün hepsi grup ekranı olmadan tüm öğelerle açıldı. Sayfa hatası yok.

---

## Aşama 7 — Sapan dikey ekranda düzgün ve nişanla vurulabilir; hayvanlarda önce ses, sonra ad
**Tarih:** 17.11.2026

**İstek (Cem):**
- Sapan: ekran dik konumdayken balonlar ekranın içinde kalmıyor; sapanla vurulabilecek açıda olmuyor,
  sadece balona tıklayınca vuruluyor.
- Hayvanlar kısmında önce hayvanın sesi çıksın, sonra adını söylesin.

**Yapılanlar:**
- `js/act/sling.js`:
  - Balonlar artık ekrana göre (u,v) yerleşiyor: her derinlikte görünür genişliğin %85'i ve üst çubuk ile sapan
    arasındaki yükseklik içinde. Ekran döndürülünce/boyut değişince yeniden yerleşiyor. Kayan balonlar da kenarda dönüyor.
  - Yeni nişan: sapan geri çekilince çekişin ters yönünde ekranda bir nişan noktası oluşur (çok çekince yukarı/uzağa).
    Noktaya yakın balon **parlak halkayla** işaretlenir (geniş tolerans), bırakınca hayvan balistik olarak tam ona uçar.
    Boşluğa nişan alınırsa o noktaya doğru uçar. Balona dokunarak atış (kolay mod) aynı hesapla çalışır.
  - Vuruşta ya da hedeflerin ötesine geçince atış hemen biter → yeni atış beklemesi 4–5 sn'den ~0,5 sn'ye indi.
- `js/learn.js`: öğrenmede sıra **gerçek hayvan sesi → Türkçe ad → İngilizce ad → taklit ("Hav hav!")**;
  soruda **gerçek ses → ad**.

**Değişen dosyalar:** `js/act/sling.js`, `js/learn.js`, README, bu günlük.

**Test durumu:** Headless Chrome, sadece geri çekip nişan alarak: dikey 390×844 → 10 atışta 10 balon,
yatay 1100×700 → 10/10; ekran görüntüsünde tüm balonlar görünür. Hayvanlar öğrenme/soru ses sırası kayıtla doğrulandı
(dog_2 → köpek → dog → hav hav; cow_3 → cow → inek). Sayfa hatası yok.

---

## Aşama 6 — Yumurta Sürprizi: tek dokunuşta açılma, sesler atlanmıyor
**Tarih:** 17.11.2026

**İstek (Cem):** Yumurtalara bir kere basınca kırılıp açılsın. Basmaya devam edince ses çalmıyor; sesler atlanmasın.

**Yapılanlar:**
- `js/act/eggs.js`: yumurta artık **tek dokunuşta** çatlıyor (önce 3 dokunuş gerekiyordu).
- Ses kuyruğu: her dokunuşun sesi (gerçek hayvan sesi → "Sürpriz! Köpek!" → "A puppy!") sıraya giriyor; yeni dokunuş
  önceki sesi kesmiyor (eskiden `Speech.cancel()` ile kesiliyordu). Çıkmış yavruya tekrar dokununca sesi ve adı yine
  sıraya eklenir. Kuyruk en fazla 8 iş tutar (sesler dakikalarca birikmesin). Açılış konuşması ilk dokunuşta susar.
- Hız için yumurta başına renk cümlesi kaldırıldı (yumurta başına ~4–6 sn). 3 yumurta açılınca kutlama, sonra yeni yumurtalar.

**Değişen dosyalar:** `js/act/eggs.js`, README, bu günlük.

**Test durumu:** Headless Chrome: 3 yumurtaya 150 ms arayla basıldı → üçü hemen açıldı; 3 hayvan sesi + adları sırayla,
kesilmeden çaldı; 4. dokunuş (açılmış yavru) da çaldı; ardından yeni yumurtalar geldi. Sayfa hatası yok.

---

## Aşama 5 — Takılan akışlar düzeltildi, gerçekçi hayvan fotoğrafları
**Tarih:** 17.11.2026

**İstek (Cem):** Oyunun yapısını mantıksal olarak tekrar kontrol et, bazı yerlerde ilerlenmiyor. Hayvanların görüntülerini daha gerçekçi yap.

**Yapılanlar:**
- Akış denetimi (tüm etkinlikler kod + headless Chrome ile tarandı). Bulunan ve düzeltilen takılmalar:
  - **Yumurtalar:** her dokunuşta `G.newFlow()` çağrıldığı için etkinliğin akış kimliği geçersiz oluyordu → 3 yumurta
    çatlayınca yeni yumurtalar **hiç gelmiyordu**. Dokunuşlarda artık sadece konuşma susturuluyor (`Speech.cancel()`).
  - **Hayvan Evleri:** kutlama sırasında 🔊 basılırsa akış iptal olup sıradaki hayvan gelmiyordu → kilitliyken 🔊 yok sayılır.
  - **Konuşalım / Ses Taklidi:** mikrofon yoksa ebeveynin 👍 basması bekleniyordu (çocuk yalnızken takılıyordu) →
    3,5 sn sonra kendiliğinden kutlayıp devam eder. İzin penceresi cevaplanmazsa 5 sn sonra mikrofonsuz devam eder.
  - **Sayılar / Parmak Sayma:** sadece İngilizce modda parmakla sayarken sayılar söylenmiyordu → İngilizce sayılır.
    Parmak sorusunda sayma yarıda kesilirse kilit açılır.
- Gerçekçi görseller: 20 hayvan için Wikipedia/Wikimedia Commons'tan gerçek fotoğraf seçildi, arka planı rembg
  (isnet-general-use) ile temizlendi, 360×360 WebP → `assets/img/real/` (kaynaklar `KAYNAK.txt`). `images.js`'te
  köpek, kedi, sarı/siyah kedi, inek, koyun, tavuk, ördek, civciv, at, aslan, fil, maymun, kurbağa, kuş, baykuş,
  ayı, arı, tilki, uluyan köpek emojileri bu fotoğraflara yönlendirildi. Kedi duygu yüzleri ve renkli köpek balıkları çizim kaldı.

**Değişen / oluşan dosyalar:** `js/act/eggs.js`, `js/act/homes.js`, `js/act/imitate.js`, `js/act/fingers.js`, `js/learn.js`,
`js/images.js`, `assets/img/real/*` (yeni), README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** `node --check` temiz. Headless Chrome: Yumurtalar 2 tur (yeni yumurtalar geliyor), Hayvan Evleri
🔊 basılarak 4 tur ilerledi, Ses Taklidi mikrofonsuz kendiliğinden sonraki hayvana geçti; hayvanlar öğrenme/soru,
Hayvan Evleri ve Sapan ekran görüntüleriyle görseller kontrol edildi; sayfa hatası yok.

---

## Aşama 4 — Tüm seslendirme ElevenLabs çocuk sesi (Piku), sadece gerçek hayvan sesleri
**Tarih:** 17.11.2026

**İstek (Cem):**
- Edge sesleri "yapmacık ve kötü"; seslendirme ElevenLabs sitesinden, çocuk sesiyle (ücretsiz plan) yapılsın.
- Sayılar, harfler, renkler, hayvan isimleri, konuşmalar — hepsi ElevenLabs'ten; **hiçbir şey bilgisayar seslendirmesi olmasın**.
- İki dilli: İngilizce kısım da eksiksiz seslendirilsin.
- Oyunda sadece gerçek hayvan sesi olsun (ev kullanımı); gerçek sesi bulunamayan hayvan kaldırılsın. Eksikler BBC'den indirilsin.
- Gelecekte yeni ses gerekirse yine ElevenLabs'ten üretilsin.

**Yapılanlar:**
- Ses seçimi: ElevenLabs **Piku - Expressive Kid Character**, model **Eleven v4** (Stability 50, Similarity 75). Cem seçti.
- 717 cümle (369 TR + 348 EN) ~60'lık paketler halinde, cümleler arasına `[pause]` etiketi konarak üretildi
  (1. hesap: Türkçe, 2. hesap: İngilizce). Her paket tek MP3 indirildi, burada sessizlik + cümle uzunluğu tabanlı
  dinamik programlama ile cümlelere bölündü ve her bölünme süre tutarlılığıyla kontrol edildi → `audio/voice/*.mp3`
  (dosya adları öncekiyle aynı; eski Edge kayıtlarının hepsinin üzerine yazıldı) + `audio/voice/index.js`.
- `speech.js`: tarayıcı sesli okuması (Web Speech / TTS) **tamamen kaldırıldı**. Kaydı olmayan cümle sessiz geçer ve
  konsola "Ses kaydı yok" uyarısı yazılır (`Speech.missing()`). Ayarlardan ses seçimi ve konuşma hızı kaldırıldı.
- `animalsounds.js`: tüm sentez (Web Audio) hayvan/taşıt sesleri kaldırıldı; **sadece gerçek kayıt** çalar.
  BBC Sound Effects arşivinden ördek, at, aslan, fil, maymun, baykuş, civciv, uluyan köpek, ayı ve tilki kayıtları
  indirildi; en net bölüm seçilip kırpıldı, ses düzeyi eşitlendi → `assets/sfx/{duck,horse,lion,elephant,monkey,owl,chick,howl,bear,fox}_N.mp3`.
- Gerçek sesi olmayan **balık, tavşan, panda** oyundan çıkarıldı (Hayvanlar, Göl evi, Yumurtalar, Sapan, Yemek Zamanı).
  Sapan'da panda yerine ördek geldi. Köpek balıklarının sentez "ham" sesi kaldırıldı. Tilkiye gerçek havlama eklendi.
- Kaydı olmayan taşıtlar (yarış arabası, motosiklet, gemi, bisiklet, traktör, roket) artık sentez ses çalmaz; adları söylenir.
- Araçlar: `tools/ses_uret.py` artık ses üretmiyor — dizini (`index.js`) yazar ve eksik cümleleri ElevenLabs'e yapıştırılacak
  biçimde `tools/eksik_sesler_tr/en.txt`'ye çıkarır. Yeni `tools/elevenlabs_bol.py` indirilen MP3'ü cümlelere böler.
- `.gitignore`: kök klasördeki ElevenLabs/BBC ham indirmeleri depoya gitmez.

**Değişen / oluşan dosyalar:** `js/speech.js`, `js/animalsounds.js`, `js/home.js`, `js/data.js`, `js/act/{eggs,sling,feed}.js`,
`audio/voice/*` (717 kayıt + index.js), `assets/sfx/*` (20 yeni BBC kaydı), `tools/ses_uret.py`, `tools/elevenlabs_bol.py` (yeni),
`tools/ses_listesi.json`, `tools/ses_listesi_olustur.js`, `.gitignore`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** `node --check` temiz. Headless Chrome'da 12 etkinlik × 3 dil modu açıldı; sayfa hatası yok;
ilk testte 4 cümle ("Hadi konuşalım!", "Hayvanları taklit edelim!" ve İngilizceleri) listede yoktu → `ses_listesi_olustur.js`'e `introTr/introEn` taraması eklendi, bu 4 cümle de Piku ile üretildi; şimdi kodun söyleyebileceği 713 cümlenin hepsinin kaydı var. Yeni hayvan sesleri ve Piku kayıtları
çalınarak süreleri doğrulandı. Kesimler kulakla dinlenemedi; yanlış kesilen/yanlış ses duyulursa bildirilmeli.

---

## Aşama 3 — Hızlı geçiş, dil seçimi, gerçek sesler, doğal konuşma, Balon Patlat, ileri sapan
**Tarih:** 17.11.2026

**İstek (Cem):**
- Seçimden sonra beklemeden hızlı geçiş olsun (Alen konuşmayı beklemeden basmaya devam ediyor).
- Başlangıçta dil seçimi: İngilizce seçilirse her şey İngilizce, Türkçe seçilirse Türkçe; sesler birbirine girmesin.
- "Which one is..." yerine doğrudan "Dog!" / "Köpek!" desin.
- Hayvan sesleri ve konuşma sesleri daha gerçekçi olsun.
- Renkler zor seçiliyor; daha belirgin renkler.
- Oyun başlatma düğmeleri her zaman yeşil olsun (oyun kartları aynı kalsın).
- Sürekli uçan, dokununca patlayan balon oyunu.
- Sapan: soldan sağa değil, geriye çekip ileri atılsın.
- Bitince otomatik olarak GitHub'a gönderilsin.

**Yapılanlar:**
- `speech.js` yeniden yazıldı: dil modu (tr / en / both), seçilmeyen dildeki cümleler atlanır (karşılığı varsa
  `alt`/`PHRASE_EN` sözlüğüyle çevrilir); önce `audio/voice/` doğal ses kayıtlarını çalar, yoksa tarayıcı sesine düşer;
  `cancel()` konuşmayı, kayıtları ve hayvan seslerini birlikte susturur (üst üste binme biter); TTS perdesi doğal aralığa çekildi.
- Başlangıç ekranına bayraklı dil seçimi (Türkçe / English / İkisi); ayarlara "Konuşma dili" eklendi.
- Soru-cevap: soru = sadece isim ("Kedi!") + hayvan sesi; doğru cevapta en fazla ~1,6 sn kutlama, sonra hemen yeni soru;
  yanlışta kilit yok, kısa "Hayıııır!". Benzer renkler (kırmızı-turuncu, pembe-mor...) aynı soruda çıkmaz.
- Gerçek kayıtlar: ESC-50 veri setinden (CC BY-NC 3.0) köpek, kedi, inek, koyun, tavuk, horoz, kurbağa, kuş, arı,
  korna, siren, tren, uçak, helikopter ve alkış seçildi, kırpıldı, ses düzeyi eşitlendi → `assets/sfx/` (54 dosya).
  Kedi tonları gerçek kaydın hızıyla (yavru/iri) üretiliyor; Kedi Koşusu her seferinde farklı tonda gerçek miyav.
- Doğal konuşma: `tools/ses_listesi_olustur.js` oyundaki 717 cümleyi çıkarır; `tools/ses_uret.py` + `ses_uret.bat`
  bunları Microsoft sinir ağı sesleriyle (tr-TR-EmelNeural, en-US-AnaNeural) MP3'e çevirir ve `audio/voice/index.js` yazar;
  bitince `github_yukle.bat` ile otomatik GitHub'a gönderir.
- Renkler daha canlı ve doygun yeniden üretildi; renk sorusunda balonlar büyütüldü; ilk renk grubu ana renkler.
- "Oyna", "Tekrar oyna" gibi başlatma düğmeleri yeşil yapıldı.
- Yeni oyun: **Balon Patlat** (`js/act/pop.js`) — balonlar aşağıdan sürekli uçar, dokununca patlar, bazılarında sürpriz hayvan.
- **Sapan** baştan yazıldı: 3B perspektif; sapan altta, hayvan geriye çekilip bırakılınca ileri, derinliğe uçar.

**Değişen / oluşan dosyalar:** `js/speech.js`, `js/core.js`, `js/learn.js`, `js/home.js`, `js/data.js`, `js/sounds.js`,
`js/animalsounds.js`, `js/act/{imitate,catrun,dance,parrot,feed,sling,pop}.js`, `css/style.css`, `index.html`,
`assets/sfx/*` (yeni), `assets/img/tint/*` (yeniden), `tools/ses_listesi_olustur.js`, `tools/ses_listesi.json`,
`tools/ses_uret.py`, `ses_uret.bat` (yeni), `.gitignore`, README, DEVAM_NOTLARI, bu günlük.

**Test durumu:** Tüm JS `node --check` temiz; headless Chrome'da başlangıç/dil seçimi, renk ve hayvan soruları,
Balon Patlat, sapan çekme-atma, İngilizce Ses Taklidi denendi — sayfa hatası yok. Doğal ses üretimi kullanıcının
bilgisayarında çalıştırılır (bu ortamdan Microsoft ses servisine erişim yok).

---

## Aşama 2 — GitHub'a yükleme ve GitHub Pages yayını
**Tarih:** 17.11.2026

**İstek:** Projeyi Chrome üzerinden GitHub'a yükleyip link oluşturmak.

**Yapılanlar:**
- Chrome'da `cemyurtlak/alen-oyun` adlı herkese açık depo oluşturuldu.
- Web yükleme sayfası klasör yapısını koruyamadığı için (yalnızca kök dosyalar gitti), klasöre
  `github_yukle.bat` eklendi: `git init` → `git add` → `commit` → `git push -f origin main`.
  Dosya Gezgini'nden çalıştırıldı; GitHub girişi kullanıcı tarafından onaylandı. 251 dosya gönderildi (PUSH_OK).
- GitHub Pages açıldı (Deploy from a branch → main → / root).
- Yayın adresi: https://cemyurtlak.github.io/alen-oyun/ — Chrome'da açıldığı doğrulandı.

**Değişen / oluşan dosyalar:** `github_yukle.bat` (yeni), `.gitignore` (yeni, bat ve log dosyasını hariç tutar),
`README.md` (canlı link + güncelleme yöntemi), `DEVAM_NOTLARI.md`, `GELISTIRME_GUNLUGU.md`.

**Test durumu:** Canlı site başlangıç ekranı Chrome'da sorunsuz yüklendi.

---

## Aşama 1 — İlk sürüm: iki dilli sesli eğitim oyunu
**Tarih:** 17.11.2026

**İstek:**
2 yaşındaki Alen için bölümlü (renkler, sayılar, harfler, meyveler, hayvanlar...) web oyunu.
Önce sesli tanıtım (Türkçe + İngilizce ad), sonra iki dilli soru-cevap ("Which one is red? Hangisi kırmızı?"),
doğruda "yeeey" + alkış, yanlışta "hayııır". Sohbet sırasında eklenen istekler:
- Eğlenceli, renkli; "saçma 2D değil", kaliteli ve profesyonel görünüm
- Konuşmayı öğretme (çocuk sadece babıldıyor) ve katı yiyecek yemeyi teşvik eden etkinlikler
- Tam ekran seçeneği
- Hayvan sesleri; hayvan sorusunda önce "Which one is the cat?" sonra miyav sesi
- Hayvanları yaşadıkları yere taşıma (ördek → su, kuş → yuva), önce hepsini öğreterek
- Parmaklarla sayı sayma
- Ayrı kediler bölümü, renkli köpek balıkları bölümü, arabalar
- Sapana hayvanı koyup parmakla geri çekip fırlatma
- Koşarak ekrana yaklaşan, ekrana zıplayan kediler; farklı tonlarda kedi sesleri
- Tavuklar, ördekler, renkli yumurtalar, dans eden bebekler, konuşan bebekler
- Uluyan köpek, "mööö" gibi sesler ve taklit etme

**Yapılanlar:**
- Saf HTML/CSS/JS web uygulaması (kurulumsuz, GitHub Pages uyumlu, PWA manifest ile tam ekran).
- Microsoft Fluent Emoji 3D görselleri (MIT) indirildi, WebP'ye çevrildi (~200 görsel, ~2 MB).
- Balon/araba/yumurta/köpek balığı için 10 renkte renklendirilmiş 3D görseller üretildi (Python/PIL, HSV yöntemi).
- 11 öğren + soru-cevap bölümü: Renkler, Sayılar (parmakla sayma), Kediler, Hayvanlar, Kim Bu Ses?,
  Köpek Balıkları (okyanus teması), Arabalar (yol teması), Taşıtlar, Meyveler, Yiyecekler, Harfler, Şekiller.
- 11 oyun: Kedi Koşusu, Ses Taklidi, Konuşalım, Konuşan Kedi/Bebek, Dans Eden Bebekler, Yemek Zamanı,
  Parmakla Say, Yumurta Sürprizi, Hayvan Evleri, Sapan, Balonu Üfle.
- Sesli okuma: Web Speech API, Türkçe/İngilizce ses otomatik seçimi + ayarlardan seçim.
- Ses efektleri ve 39 hayvan/taşıt sesi Web Audio ile sentezlendi (uluma, 7 farklı kedi tonu dahil);
  isteğe bağlı mp3 kayıtlarıyla değiştirilebilir.
- Mikrofon ile ses/üfleme algılama; Konuşan Kedi için kayıt + ince sesle geri çalma.
- Özgün dans müziği (3 şarkı) Web Audio zamanlayıcısıyla.
- Ebeveyn ayarları (⚙️ basılı tutunca): ad, seçenek/soru sayısı, grup boyutu, hız, dil sırası, tam ekran, ses seçimi.

**Değişen / oluşan dosyalar:**
`index.html`, `manifest.json`, `css/style.css`, `js/images.js`, `js/data.js`, `js/settings.js`, `js/speech.js`,
`js/sounds.js`, `js/animalsounds.js`, `js/mic.js`, `js/music.js`, `js/core.js`, `js/learn.js`, `js/home.js`,
`js/act/catrun.js`, `js/act/imitate.js`, `js/act/parrot.js`, `js/act/dance.js`, `js/act/feed.js`,
`js/act/fingers.js`, `js/act/eggs.js`, `js/act/homes.js`, `js/act/sling.js`, `js/act/blow.js`,
`assets/img/*.webp`, `assets/img/tint/*.webp`, `assets/icon-192.png`, `assets/icon-512.png`,
`sounds/BENIOKU.txt`, `README.md`, `GELISTIRME_GUNLUGU.md`, `DEVAM_NOTLARI.md`.

**Test durumu:**
- Tüm JS dosyaları `node --check` ile sözdizimi kontrolünden geçti.
- Headless Chrome (Playwright) ile tüm ekranlar açıldı, tıklama/sürükleme/sapan çekme senaryoları denendi:
  sayfa hatası yok. Ekran görüntüleriyle görsel kontrol yapıldı (düğme içi görsel boyutu, dans balonu
  ters dönmesi, yemek ekranı yerleşimi düzeltildi).
- Test edilemeyenler: gerçek cihazda Türkçe TTS sesi, gerçek mikrofonla çocuk sesi algılama eşiği.
