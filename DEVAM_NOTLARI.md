# Devam Notları

## Çalışma kuralları
- Kullanıcıyla (Cem) **Türkçe** konuşulur. Dosya/hesap/site üzerinde bir şey yapmadan önce haber verilir.
- Her değişiklikten sonra: `GELISTIRME_GUNLUGU.md`'ye yeni aşama (en üste), gerekirse `README.md` ve bu dosya güncellenir.
- Hedef kitle 2 yaş: büyük dokunma alanları, kısa cümleler, her deneme ödüllendirilir, **asla cezalandırıcı/korkutucu ses yok**
  ("Hayıııır" komik ve yumuşak kalmalı; konuşma/yemek etkinliklerinde hiç "yanlış" denmez).
- Her metin iki dilli: önce Türkçe ad, sonra İngilizce (soru sırası ayarlanabilir, varsayılan önce İngilizce).
- Görsel kalite: düz 2D emoji/çizim yerine 3D Fluent görselleri, parlak gradyanlı düğmeler, yaylı (spring) animasyonlar.

- **Hız:** Alen konuşmayı beklemiyor. Uzun cümle yok; soru = sadece isim. Doğru cevaptan sonra en fazla ~1,6 sn, yanlışta kilit yok.
- **Dil:** Başlangıçta seçilir (tr / en / both). Yeni cümle eklerken `G.both(tr, en)` kullan; tek dilli cümle gerekiyorsa
  `PHRASE_EN` sözlüğüne karşılığını ekle. Sonra sesini ElevenLabs'te üret (aşağıdaki SES KURALI).
- **Başlatma düğmeleri yeşil** (Oyna, Tekrar oyna, Başla). Oyun kartlarının renkleri değişmeyecek (Cem istemedi).
- **Bitince otomatik GitHub'a gönder** (Cem'in isteği): `github_yukle.bat` Dosya Gezgini'nden çift tıklanarak çalıştırılır.
- **SES KURALI (Cem'in isteği): Hiçbir şey bilgisayar seslendirmesi olmayacak.** Bütün konuşmalar (sayılar, harfler, renkler,
  hayvan isimleri, cümleler — TR ve EN) ElevenLabs'te **Piku - Expressive Kid Character**, **Eleven v4**, varsayılan ayarlar
  (Stability 50, Similarity 75) ile üretilir. **Gelecekte oyuna yeni cümle/içerik eklenirse sesi de mutlaka buradan indirilir.**
  Adımlar: `node tools/ses_listesi_olustur.js` → `python tools/ses_uret.py` (eksikleri `tools/eksik_sesler_*.txt`'ye yazar) →
  metni elevenlabs.io/app/speech-synthesis/text-to-speech'e yapıştır (cümleler ` [pause] ` ile ayrılmış, paket ≤ ~1300 karakter;
  daha uzun paketlerde aralar kısalıyor) → indir → `python tools/elevenlabs_bol.py dosya.mp3 tr|en` → `python tools/ses_uret.py`.
  Ücretsiz plan 10.000 kredi/ay; bitince Cem başka hesapla giriş yapar (Piku: Voices → ara → "Use").
- **Hayvan sesleri sadece gerçek kayıt.** Gerçek kaydı bulunamayan hayvan oyuna eklenmez (balık, tavşan, panda bu yüzden çıkarıldı).
  Kaynak: ESC-50 ve BBC Sound Effects (sound-effects.bbcrewind.co.uk, API: sound-effects-api.bbcrewind.co.uk/api/sfx/search,
  ses: sound-effects-media.bbcrewind.co.uk/mp3/<id>.mp3).

## Teknik kararlar ve nedenleri
| Karar | Neden |
|---|---|
| Saf HTML/CSS/JS, derleme yok | GitHub Pages'e doğrudan yüklenir, her cihazda açılır |
| Script'ler sırayla `<script>` ile (modül değil) | `file://` ile açıldığında da çalışsın (ES module CORS sorunu yok) |
| 3D görseller: Microsoft Fluent Emoji (MIT) → WebP 200px | Profesyonel görünüm, cihazdan bağımsız, küçük boyut |
| Renkli varyantlar önceden üretildi (PIL, HSV) | CSS mask/canvas tint `file://`'da CORS'a takılıyor; önceden üretmek her yerde çalışır |
| Hayvan sesleri: sadece gerçek kayıt (ESC-50 + BBC Sound Effects), sentez yok | Sentez sesler "kötü" bulundu; Cem: "sadece gerçek hayvan sesi olsun, bulunamazsa hayvanı kaldır" |
| Konuşma: ElevenLabs Piku kayıtları, TTS yedeği YOK | Edge sesleri "yapmacık" bulundu; Cem bilgisayar seslendirmesi istemiyor |
| ElevenLabs'te paket üretim + `[pause]` + bölme | 717 ayrı üretim yerine ~12 paket; `[pause]` cümle arasına ~0,3–0,9 sn boşluk koyar, bölme süre tahminiyle doğrulanır |
| İndirme adı JS ile değiştirilir (`alen_xx.mp3`) | ElevenLabs dosya adında `:` var, Windows kabul etmiyor → indirme yarım kalıyordu |
| Ses dosyası anahtarı = dil + küçük harf, noktalamasız metin | "Kedi!" ve "Kedi" aynı kaydı kullanır; speech.js `keyOf` ile ses_listesi_olustur.js birebir aynı olmalı |
| `Speech.cancel()` hayvan seslerini de durdurur | Sesler üst üste binmesin |
| Mikrofon yalnızca seviye ölçer | Çocuğun ne dediğini anlamaya gerek yok; her ses denemesi ödül alır (babıldama dahil) |
| Akış belirteci (`G.newFlow()` / `G.alive(id)`) | Ekran değişince eski konuşmalar/döngüler kendini durdurur |
| Hayvan görselleri gerçek fotoğraf (`assets/img/real`, arka planı temizlenmiş) | Cem "daha gerçekçi" istedi; Wikipedia ana fotoğrafları en net sonuç verdi. Yeni hayvan eklenirse aynı yöntem: foto → rembg isnet → 360px WebP → `images.js` gerçek fotoğraf bloğu |
| Tur 10 soru, bitiş ekranı yok (`roundDone` → kutlama → yeni tur) | Cem: "5 soru sorup tekrar oyna çıkmasın, 10 soru sorsun" |
| Ana sayfa tek kart alanı, basılı tut + sürükle ile sıralama (`Settings.homeOrder`) | Cem kartların sırasını kendisi belirlemek istedi; yeni kart eklenince listede yoksa sona eklenir |
| Hayvan ekleme: BBC ses (spektrogram kontrolü) + Wikipedia foto (rembg) + Piku ad (TR/EN) — üçü yoksa hayvan eklenmez | Deve, yunus, su aygırı, ağaçkakan, fare temiz ses bulunamadığı için eklenmedi |
| El görseli gerçek fotoğraf (`hand_0..5`) | Çizim el "ele benzemiyor" bulundu |
| Tanıtım yok, bölümler doğrudan oyunla başlar (`Learn.open` → `startPlay`; Hayvan Evleri → `play()`) | Cem: "direkt oyun oynayarak öğrenmiş olur". `startLearn`/`teach` kodu duruyor, istenirse geri açılabilir |
| Bölümlerde grup yok (`groupsOf` tek grup döner) | Cem: "kendi içinde bölümler olmasın, tüm hayvanlar çıksın" |
| Art arda dokunulan etkinliklerde ses kuyruğu (Yumurtalar, Kedi Koşusu) | Cem: sesler üst üste binmesin ve atlanmasın; kuyruk sınırlı tutulur |
| Sentez fanfar kapalı; ses eklemeden önce spektrogramla kontrol | Alkıştaki ıslık ve yanlış fil kaydı kulakla değil spektrogramla bulundu |
| Etkinlik içinde `G.newFlow()` dikkatli kullanılır | `newFlow` etkinliğin başlangıç kimliğini geçersiz kılar; yalnızca konuşmayı susturmak için `Speech.cancel()` kullan, yoksa "ilerlemiyor" hatası çıkar (Yumurtalar'da yaşandı) |
| Mikrofon gerektiren adımlar asla sonsuza kadar beklemez | Çocuk tek başına oynar; mikrofon/izin yoksa birkaç saniye sonra kendiliğinden devam |
| Tüm sesler `AudioCache` ile çalar: dosya bir kez Blob olarak belleğe alınır, havuzdaki (≤8) `<audio>` oynatıcılarla çalınır | Web Audio (Aşama 12) telefonda sesleri yarıda kesti; ağdan çalmak gecikiyordu; açılış yoklamaları oynatıcı sınırını dolduruyordu. Yeni ses eklenen yerde bölüm açılırken `AnimalSounds.preload([...])` / `Speech.preload([[metin, dil]])` çağır |
| Açılışta dosya varlığı yoklanmaz | 55 boş istek açılışı yavaşlatıyordu; isteğe bağlı `sounds/` kayıt desteği kaldırıldı |
| Servis çalışanı (`sw.js`): kod ağ-önce, medya önbellek-önce | Kod güncellemeleri hemen gelsin, görsel/sesler anında açılsın. **Görsel/ses eklenince `python tools/sw_liste.py` çalıştır** (liste + sürüm). Medya önbelleği `alen-medya-vN` (şu an v2): aynı adla dosya DEĞİŞTİRİLİRSE N'yi bir artır (eskisi otomatik silinir) |
| Konuşmayı süreyle kesme (`Promise.race(..., wait(kısa))`) yapma | Kutlama 1,6 sn'de kesiliyordu ("Yaşasın! Bra…"); sınır gerekiyorsa bütün cümleyi kapsasın (≥3,5 sn) |
| Soru çalarken yanlış dokunuş soruyu kesmez (`S.asking`) | 2 yaşında çocuk sürekli dokunuyor; hayvan sesi hiç duyulmuyordu |
| Yeni efekt eklemeden önce spektrogram + ses düzeyi kontrolü | ESC-50 civciv kaydı neredeyse tamamen hışırtıydı |
| Ses kuyruğunda oyunu ilerleten adım (yeni tur, kutlama) asla sınır yüzünden düşmez (`force`) ve tur numarasıyla eski sesler atlanır | Yumurta Sürprizi'nde dolan kuyruk yeni turu yutuyordu → oyun takılıyordu |
| Konuşalım ve Konuşan Kedi kaldırıldı (mikrofon herhangi bir sesi kabul ediyordu); `parrot.js` dosyası duruyor ama yüklenmiyor | Cem: işe yaramıyor |
| El fotoğrafları ten rengi maskesiyle kesilir (rembg değil); şerit fotoğraf gerçek panel çizgilerinden bölünür | Eşit bölme ve rakam örtüsü ellerin kenarını kesmişti |
| Aşama 30: Dans Edelim ve Yemek Zamanı oyundan çıkarıldı (data.js ACTIVITIES + index.html script). `dance.js`, `feed.js`, `assets/video/` diskte duruyor; Cem isterse silinebilir (izin alınmadan silinmez) | Cem: Alen dansı sevmedi, yemek zamanını da çıkar |
| Şişeleri Vur tur sonu `checkDone()` konuşma kuyruğundan bağımsız; `sweepFallen()` masadan düşen kırılmamış şişeleri kırar | Aşama 31: kuyruk/kaybolan şişe yüzünden tur bitmiyordu |
| Şişeleri Vur fiziği: cannon-es; şişe gövdesi kutu, raflar tahta kutu; dizi başta `sleep()` → yalnız çarpışmayla uyanır. Top şişeyi kırınca hızı ×0,3. Kırılma: topla >1,2 m/s ya da başka bir şeye >6,8 m/s çarpma. Her kırılmada geri kalanlar `wakeUp()` | Cem: tek atışta hepsi dağılmasın, fizik dengesi korunsun |
| Meyve Kavanozu: kendi 2B Verlet fiziği (6 tekrar çakışma çözme, 120 Hz alt adım); eşleşme = aynı tür, temas mesafesi `r1+r2+0,12R`, grup ≥3 | Kütüphanesiz, hafif; her turda 4 meyve türü, sıradakinin %45'i kavanozda 1–2 tane olan türden (eşleşme kolay) |
| Çekiç Oyunu 3B: animasyonla (fizik motoru yok) — çekiç durum makinesi move→down→hold→up, top push→fall→roll→tray→hop | Her vuruşta aynı güvenilir sonuç; çocuk hızlı basınca en çok 2 vuruş sırada |
| Dans: gerçek çocuk videoları (Pexels, sessiz, 360p), müzik oyunun kendi `Music` motorundan | Cem çizim bebekleri "saçma" buldu, gerçekten dans eden çocuk istedi; videolar küçük tutuldu (toplam 2,8 MB) |
| 3B oyunlar Three.js r158 klasik derlemesiyle (`js/vendor/three.min.js`, `window.THREE`); yalnızca o oyun açılınca dinamik yüklenir | Modül derlemesi `file://` ve eski tarayıcılarda sorun çıkarır; 650 KB'lık dosya diğer bölümlerin açılışını yavaşlatmasın. Dosyanın başındaki uyarı satırı kaldırıldı (`!function…` ile) |
| Yeni "en başta" kartlar `home.js` FIRST listesine eklenir | Kayıtlı sıra varsa yeni kartlar normalde en sona düşüyor |
| Dokunma güvencesi `core.js` sonunda: düğmeye inen ve ≤40 px kayan dokunuş tıklama sayılır | Basınca küçülen/yüzen kartlarda kenardan dokunuş kayboluyordu. Yeni oyunda tıklama yerine `pointerdown` kullanılıyorsa sorun olmaz; çift sayım korunur |
| Penguen oyununda pist `buildCourse()` ile her turda yeniden üretilir (rastgele kıvrım `CRV` + dizilim); nesneler pist eksenine göre `lx` (yanal konum) ile saklanır | Dünya x = `cx(z) + lx`; çarpışmalar yanal konumla hesaplanır |
| Top Yuvarla rampaları 8'er tahta çıtadan (marimba); notalar pentatonik `pn(5 − rampa·2 + çıta)`, gidiş sırasına göre yükselir; sola giden rampada çıta dizisi ters | Cem: üstteki tahtalar da nota çalsın; en alttaki renkli ksilofon aynen kalsın (tahta merdivene çevrilmesin) |
| Penguen yönlendirme: parmağın ekrandaki yatay yeri = hedef şerit (`S.follow`), yanal hız piste göre en çok 6,5 (Aşama 35; eski "sol/sağ yarıya bas, hıza bağlı güç" kaldırıldı) | Cem: bir anda o yöne kayıyordu, çok zordu |
| Kedileri Bul "önce varlık" kuralıyla yapıldı: hazır GLB modeller (Poly Haven CC0 eşyalar, CC-BY kedi), PBR zemin, RoomEnvironment + ACES + tek gölge. `G.loadGLTF()` → `window.THREE_GLTFLoader / THREE_SkeletonUtils / THREE_RoomEnvironment` (three@0.158 örneklerinden esbuild ile, global THREE'ye bağlanarak paketlendi) | Cem: bu bölümde oyun yapma becerileri kullanılsın; güzel olursa oyunun geneline yayılacak. Kodla çizilen şekiller yerine hazır modeller çok daha iyi görünüyor |
| Kedi renkleri: modelin 64 px palet dokusunda yalnız turuncu tonlar (ton 8–58°, doygunluk > 0,22) hedef renge çevrilir | Tek modelden 6 renk kedi; göz, burun, beyaz karın bozulmaz |
| Oyun süreleri `js/stats.js`: yalnız etkin süre (45 sn dokunma yoksa durur), cihazda `localStorage.alenStats`. Yeni oyun eklenince ayrıca bir şey yapmak gerekmez (home.js tıklamasında sayılır) | Cem: hangi oyunu ne kadar oynadığını sonradan görmek istiyor |
| Soruları "yaşına uygun değil" diye kolaylaştırma; Alen sayıların hepsini biliyor | Cem (Aşama 34) |
| Geri dönüş noktası: `yedek/alen_yedek_2027-01-01_asama33.zip` ve GitHub commit f041e70 | Alen yeni düzeltmeleri beğenmezse |
| Kedileri Bul mekânları `SCENES` içinde (room, garden, attic): her biri `models`, `build()` ve `spots` taşır; yeni mekân eklemek için oraya bir kayıt eklemek yeter. Sıradaki mekânın modelleri oyun sırasında arka planda indirilir. `y < 0` saklanma konumu kedinin altını zemine gömer (yalnız başı görünür) | Cem: hep aynı mekânda olmasın |
| Bulunan kedi sıraya dizilmez: koşar → ekrana atlar (kameranın 1,75 m önü, yüzü kameraya) → 0,75 sn sallanır → aşağı kayar. Sayı söylenmez | Cem'in isteği (Aşama 33) |
| Kedileri Bul saklanma yerleri mekânın `spots` listesinde (hide/peek/exit); orta koridor x≈0,15 boş → kediler eşyaların içinden geçmeden öne koşar. Yeni eşya eklerken koridoru kapatma | Koşu yolu basit yol noktalarıyla |
| GLB ve doku dosyaları servis çalışanında "önce önbellek" (medya). Bir modeli değiştirirken DOSYA ADINI da değiştir, yoksa telefonlar eskisini gösterir | sw.js medya kuralı |
| Öğrenelim'deki "Kediler" (emoji yüzlü kediler) bölümü Aşama 32'de kaldırıldı | Cem: bazen gerçek kedi bazen saçma görsel geliyordu |
| 3B oyunlar `G.loadThree()` ile Three.js yükler | Penguen Kayıyor ve Top Yuvarla 3B; diğer 2B bölümler isteğe göre sırayla 3B'ye çevrilebilir (Cem: "çoğu yer 3 boyutlu olsa daha güzel") |
| Penguen pist yüksekliği `hY(z)` yalnızca z'ye bağlı; `S.y` zemine göre yükseklik. Yeni bir pist nesnesi eklerken y'ye `hY(z)` eklenmeli (`add()` bunu kendisi yapar; `puff`/`confettiAt` de) | Zemin düzlemi tek parça bükülebilsin, çarpışmalar göreli yükseklikle aynı kalsın |
| Kedi Koşusu 3B (`catrun.js`): catfind ile aynı kedi modeli, renk dokusu ve atlama; test kancası `__crTest` → `__cr` | Cem: fotoğraflar yürüyordu, gerçekçi hareket eden 3B kedi istedi |
| Sapan (`sling.js`): atışlar `shots[]` içinde, sapan hemen dolar (en çok 6 atış) | Cem: beklemeden art arda atmak istiyor |
| Baloncuk: balık/köpek balığı `swimmers[]` (JS ile yüzer, `.swimmer` düğmesi); gerilim müziği kodla üretilir | Cem Jaws müziği istedi; telifli, kopyalanmaz → özgün motif |
| Oyunda mikrofon YOK (Aşama 38): Ses Taklidi kaldırıldı, Balonu Üfle dokunmayla; `mic.js`, `imitate.js`, `parrot.js` yüklenmiyor | Cem: mikrofon açılınca telefon sesi kendi kendine yükseltiyordu; "oyunun hiçbir yerinde mikrofon ihtiyacı olmasın". Mikrofonlu oyun ekleme |
| Sapan'da hayvan seçimi sağ kenarda, alttan üste (`.ammo-pick`, `column-reverse`) | Cem'in isteği (Aşama 39) |
| Eller `hand2_0..5.webp` (Canva yapay zekâ üretimi, tek kare → 6 el, arka planı Canva'da silindi) | Cem: eski Wikimedia ellerinde gri artık ve kesik kenar vardı |
| Parmakla Say ve Kaç Parmak? iki ayrı kart (`fingers`, `howmany`; ikisi de `fingerGame`) | Cem'in isteği |
| Yumurta Sürprizi sorulu; ses bitmeden dokunuş alınmaz, ses kuyruğu yok | Cem: hızlı kırınca sesler geride kalıyordu |
| Hayvan Evleri kaldırıldı (`homes.js` yüklenmiyor) | Cem: eşleşmeler anlaşılmıyordu |
| Köpek balığı görselleri `shark3_<renk>.webp` (shark2 eski sürüm, kullanılmıyor): `assets/models/shark.glb` modelinden çizilmiş 24 karelik saydam canlandırma (sola bakar) | Cem: fotoğraflar sağa sola dönüyordu, gerçekçi yüzsün istedi. Yeniden çizmek için: three.js ile modeli yükle, Swim klibini 24 adımda çiz, PIL ile animasyonlu WebP kaydet |
| `SharkTheme` (music.js): Ayarlar'dan seçilen dosyayı IndexedDB'de saklayıp çalar; oyunda gömülü müzik yok. Cem'in verdiği dosyanın ilk 1 dk'sı `ozel/kopek_baligi_muzigi.mp3` (gitignore) | Cem Jaws müziğini istedi. Telifli müzik herkese açık depoya/siteye konmaz; aile kendi cihazında seçer. `/ozel/` klasörünü ASLA depoya ekleme |
| Bölüm başına `optionCount` / `questions` (Yiyecekler 4 ve 20, Şekiller 4) | Cem'in isteği |
| Ana menü kaydırma yeri `homeScroll` ile saklanır | Cem: eve dönünce en başa sarmasın |
| Arabalar→Taşıtlar, Meyveler→Yiyecekler birleşti; sorular torba yöntemiyle | Cem: bölümler birbirine benziyor, aynı öğeler yineleniyordu |
| Dinozor Yumurtaları: şekil yok, dinozor yumurta renginde | Cem'in isteği |
| Çekiç: top oluk → sarmal kaydırak (`helix(k)`, 72 çıta) → tepsi; sıra uzun ayaklı (`FLOOR_Y = -4.7`) | Cem: top kaydırak gibi bir yerden dönerek insin |
| Top Yuvarla: `G.loadGLTF()` ile ortam yansıması, taranmış doku, `MeshPhysicalMaterial` bilyeler, fırıldak (`r.wheel`, `r.spin`), kıvılcım havuzu (`burst`) | Cem: daha gerçekçi ve etkileyici olsun. Telefonda yavaşsa önce bilye malzemesini Standard'a çevir |
| Ses denetimi betikleri: süre/sessizlik ölçümü ve 24 bölümü gezip `Speech.missing()` okuma | Cem: saçma ses var mı diye sordu; ölçümle içerik (hayvana benzerlik) anlaşılmaz, dinlemek gerekir |
| Sapanda yana nişan: `S.aimX`; bırakınca `vx = −aimX·(3+pull·4)` | Cem: sol arkaya çekince sağa yönelsin |
| Penguen yanal hareketi dünya koordinatında (`S.wx`, `S.vx`); pist kıvrımı otomatik izlenmez, çitten seker | Cem: kendi kendine ortalaması fiziğe aykırı |
| Yüzdelik `padding` kullanılmaz | Yüzde, düğme yerine kapsayıcı genişliğine göre hesaplanıyor → görseller küçülüyordu |

## Yayın
- Depo: `cemyurtlak/alen-oyun` (herkese açık), site: https://cemyurtlak.github.io/alen-oyun/
- Güncelleme yolu: klasördeki `github_yukle.bat` (git add/commit/push -f). Git kimlik bilgisi Windows'ta kayıtlı.
- Claude oturumunda depoya doğrudan push izni yok; Chrome dosya seçimine izin vermiyor → bat dosyası Dosya Gezgini'nden çift tıklanarak çalıştırılır.
- `.gitignore`: `github_yukle.bat`, `yukleme_log.txt` depoya gitmez.

## Kod haritası
- `js/core.js` → `G`: `screen()`, `topbar()`, `celebrate()`, `oops()`, `confetti()`, `burstAt()`, `visual()`,
  `hands()/setFingers()` (parmaklı eller SVG), `longPress()`, `toggleFullscreen()`, `activities{}` kaydı.
- `js/audiocache.js` → `AudioCache.load/preload/play/stop/busy` (tüm seslerin ortak motoru).
- `sw.js` + `sw_liste.js` → önbellek; `tools/sw_liste.py` ile yenilenir.
- `js/learn.js` → `Learn.open(cat)`: grup seçimi → tanıtım (`learnFlow`) → soru (`nextQuestion/ask/correct/wrongAnswer`) → tebrik.
  Kategori özellikleri: `type` (pic/number/letter/shape), `theme` (ocean/road), `soundQuiz`, `colorNames`, `qEn/qTr`.
- `js/home.js` → başla ekranı, ana sayfa (Oyunlar + Öğrenelim), ayarlar; `G.goHome`.
- `js/act/*.js` → her oyun `G.activities.<id> = () => {...}` olarak kayıtlı; `ACTIVITIES` listesi (`data.js`) ana sayfayı besler.
- Yeni bölüm: `data.js` → `CATEGORIES`'e nesne ekle. Yeni oyun: `js/act/x.js` + `index.html`'e script + `ACTIVITIES`'e kart.
- Yeni görsel: Fluent deposundan `assets/<Ad>/3D/<ad>_3d.png` indir → 200px WebP → `images.js`'te `IMG`'ye ekle.

## Bilinen sorunlar / sınırlamalar
- iOS Safari tam ekran API'sini desteklemez → "Ana ekrana ekle" ile açılınca tam ekran olur.
- Balıklara dokununca ad söylenmiyor: "Balık / Fish" kaydı yok (ElevenLabs'ten üretilirse eklenir).
- Konuşan Kedi: `MediaRecorder` + `decodeAudioData` gerektirir (Chrome/Edge/Safari 14.1+).
- Kaydı olmayan taşıtlar (yarış arabası, motosiklet, gemi, bisiklet, traktör, roket) sessiz; istenirse BBC'den gerçek kayıt eklenebilir.
- ElevenLabs kesimleri otomatik doğrulandı ama kulakla dinlenmedi; hatalı kesim bildirilirse o paket yeniden üretilir.
- Chrome aynı siteden art arda çok dosya indirmeyi engelliyor → BBC sesleri tek paket (`bbc_paket.bin`) olarak indirilip burada açıldı.
- Çocuğun adı değişirse adlı cümleler (Merhaba Alen!) için yeni ad ElevenLabs'te seslendirilmeli (aksi halde o cümleler sessiz geçer).
- Konuşma kayıtları (16 MB) arka planda topluca indirilmez, yalnızca bölüm açılınca o bölümünkiler; ilk açılışta internet yoksa çalmaz.

## Sonraki adımlar
- **Ses kaydı alma yöntemi (01.01.2027'de çalıştı):** ElevenLabs bağlayıcısı `creative_generate_speech` (Piku `EeQEodFZVtBkjtgK3HBc`, eleven_v4, `generations_count: 1`, cümleler arasında ` [pause] `) → `creative_get_flow_run_status` içindeki `media[].url` kabuktan `curl` ile iner → sessizliklerden bölünür → `audio/voice/<dil>_<md5(anahtar)[:10]>.mp3` + `tools/ses_listesi.json` → `python tools/ses_uret.py`. Dördüncü hesapta ~7400 karakter kaldı.
- **Görsel üretme yöntemi:** Canva `generate-image` (2:1, tek karede 2×4 nesne, düz renk arka plan) → `remove-background` → Chrome'da `canva.com/M/<id>` sayfasındaki 1600 px görsel `fetch` ile alınıp indirilir (aynı sekmede art arda indirme engelleniyor; Cache Storage'da biriktirip tek dosya indir) → `scipy.ndimage.label` ile nesnelere bölünür. Görseller `assets/img/photo/`.
 / fikirler
- Baloncuk Patlat'a başka deniz hayvanları (balık, ahtapot, yengeç, kaplumbağa, yunus) eklenebilir. Bunun için ElevenLabs'te adları (TR/EN) seslendirilmeli; Fluent görselleri hazır.
- İstenirse baloncuk "blop" efekti için BBC'den gerçek su kabarcığı kaydı.
- ElevenLabs'te kaydedilecekler: yiyecek adları (Ot, Kemik, Balık, Bal, Sinek, Solucan, Fıstık), "Dinozor!", "İnek ne yer?" gibi sorular.
- Taşıtlar için gerçek kayıt (motor, gemi düdüğü, bisiklet zili, traktör, roket).
- İstenirse daha fazla hayvan: deve, yunus, su aygırı, ağaçkakan, fare için temiz kayıt aranabilir. Domuz Cem'in isteğiyle çıkarıldı (sesi çalmıyordu); geri eklenirse yeni temiz kayıt gerekir.
- ElevenLabs 2. hesapta ~2.570 kredi kaldı (18.11.2026).
- Anne-baba sesiyle "aferin", "hayır" ve kelime kayıtları (ayarlardan kayıt alma özelliği eklenebilir).
- İlerleme takibi: hangi kelimeleri söylemeye çalıştı, kaç lokma yedi (ebeveyn paneli).
- Daha fazla oyun: araba yarışı, köpek balığı besleme, kedi saklambacı.
