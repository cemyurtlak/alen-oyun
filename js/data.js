/* =========================================================
   Oyun içeriği: bölümler, öğeler ve etkinlikler
   Her öğe: tr (Türkçe ad), en (İngilizce ad) + görsel bilgisi
     emoji : 3D görsel (assets/img, bkz. images.js)
     src   : doğrudan görsel yolu (renklendirilmiş görseller için)
     snd   : AnimalSounds içindeki ses efekti anahtarı
     sound : tanıtımda söylenen yansıma kelime (Hav hav!)
   Yeni bölüm eklemek için CATEGORIES listesine yeni bir nesne eklemek yeterli.
   ========================================================= */

const COLORS = [
  // ilk gruptakiler birbirinden çok farklı ana renkler (2 yaş için kolay ayırt edilir)
  { key: 'red', tr: 'Kırmızı', en: 'Red', hex: '#ff1a1a' },
  { key: 'blue', tr: 'Mavi', en: 'Blue', hex: '#0a84ff' },
  { key: 'yellow', tr: 'Sarı', en: 'Yellow', hex: '#ffe100' },
  { key: 'green', tr: 'Yeşil', en: 'Green', hex: '#22d63a' },
  { key: 'white', tr: 'Beyaz', en: 'White', hex: '#ffffff' },
  { key: 'orange', tr: 'Turuncu', en: 'Orange', hex: '#ff8800' },
  { key: 'purple', tr: 'Mor', en: 'Purple', hex: '#a020f0' },
  { key: 'pink', tr: 'Pembe', en: 'Pink', hex: '#ff4fb8' },
  { key: 'black', tr: 'Siyah', en: 'Black', hex: '#2a2a2a' },
  { key: 'brown', tr: 'Kahverengi', en: 'Brown', hex: '#9a5a24' }
];
/* Birbirine benzeyen renkler aynı soruda seçenek olarak çıkmaz */
const SIMILAR = { red: ['orange', 'pink'], orange: ['red', 'yellow', 'brown'], pink: ['red', 'purple'], purple: ['pink', 'blue'],
  yellow: ['orange'], brown: ['orange', 'black'], black: ['brown'], blue: ['purple'], green: [], white: [] };

const ANIMALS = [
  { tr: 'Köpek', en: 'Dog', emoji: '🐶', sound: 'Hav hav!', snd: 'dog' },
  { tr: 'Kedi', en: 'Cat', emoji: '🐱', sound: 'Miyav!', snd: 'cat' },
  { tr: 'İnek', en: 'Cow', emoji: '🐮', sound: 'Möööö!', snd: 'cow' },
  { tr: 'Koyun', en: 'Sheep', emoji: '🐑', sound: 'Meee!', snd: 'sheep' },
  { tr: 'Tavuk', en: 'Chicken', emoji: '🐔', sound: 'Gıt gıt gıdak!', snd: 'chicken' },
  { tr: 'Ördek', en: 'Duck', emoji: '🦆', sound: 'Vak vak!', snd: 'duck' },
  { tr: 'Civciv', en: 'Chick', emoji: '🐥', sound: 'Cik cik!', snd: 'chick' },
  { tr: 'At', en: 'Horse', emoji: '🐴', sound: 'İhihi!', snd: 'horse' },
  { tr: 'Aslan', en: 'Lion', emoji: '🦁', sound: 'Rooar!', snd: 'lion' },
  { tr: 'Fil', en: 'Elephant', emoji: '🐘', sound: 'Böööö!', snd: 'elephant' },
  { tr: 'Maymun', en: 'Monkey', emoji: '🐵', sound: 'Uu aa!', snd: 'monkey' },
  { tr: 'Kurbağa', en: 'Frog', emoji: '🐸', sound: 'Vırak vırak!', snd: 'frog' },
  { tr: 'Kuş', en: 'Bird', emoji: '🐦', sound: 'Cik cik!', snd: 'bird' },
  { tr: 'Baykuş', en: 'Owl', emoji: '🦉', sound: 'Hu hu!', snd: 'owl' },
  { tr: 'Ayı', en: 'Bear', emoji: '🐻', sound: 'Grrr!', snd: 'bear' },
  { tr: 'Arı', en: 'Bee', emoji: '🐝', sound: 'Vızzz!', snd: 'bee' },
  { tr: 'Tilki', en: 'Fox', emoji: '🦊', snd: 'fox' },
  { tr: 'Keçi', en: 'Goat', emoji: '🐐', snd: 'goat' },
  { tr: 'Eşek', en: 'Donkey', emoji: '🫏', snd: 'donkey' },
  { tr: 'Hindi', en: 'Turkey', emoji: '🦃', snd: 'turkey' },
  { tr: 'Kaz', en: 'Goose', emoji: '🪿', snd: 'goose' },
  { tr: 'Horoz', en: 'Rooster', emoji: '🐓', snd: 'rooster' },
  { tr: 'Kurt', en: 'Wolf', emoji: '🐺', snd: 'wolf' },
  { tr: 'Kaplan', en: 'Tiger', emoji: '🐯', snd: 'tiger' },
  { tr: 'Guguk Kuşu', en: 'Cuckoo', emoji: 'cuckoo', snd: 'cuckoo' },
  { tr: 'Karga', en: 'Crow', emoji: '🐦‍⬛', snd: 'crow' },
  { tr: 'Martı', en: 'Seagull', emoji: 'seagull', snd: 'seagull' },
  { tr: 'Papağan', en: 'Parrot', emoji: '🦜', snd: 'parrot' },
  { tr: 'Balina', en: 'Whale', emoji: '🐋', snd: 'whale' },
  { tr: 'Fok', en: 'Seal', emoji: '🦭', snd: 'seal' },
  { tr: 'Goril', en: 'Gorilla', emoji: '🦍', snd: 'gorilla' },
  { tr: 'Tavus Kuşu', en: 'Peacock', emoji: '🦚', snd: 'peacock' },
  { tr: 'Güvercin', en: 'Pigeon', emoji: '🕊️', snd: 'pigeon' },
  { tr: 'Penguen', en: 'Penguin', emoji: '🐧', snd: 'penguin' },
  { tr: 'Yılan', en: 'Snake', emoji: '🐍', snd: 'snake' },
  { tr: 'Cırcır Böceği', en: 'Cricket', emoji: '🦗', snd: 'cricket' }
];

/* Meyveler (Meyve Kavanozu oyunu da bu listeyi kullanır) */
const FRUITS = [
      { tr: 'Elma', en: 'Apple', emoji: '🍎', src: 'assets/img/photo/apple.webp' }, { tr: 'Muz', en: 'Banana', emoji: '🍌', src: 'assets/img/photo/banana.webp' },
      { tr: 'Üzüm', en: 'Grape', emoji: '🍇', src: 'assets/img/photo/grapes.webp' }, { tr: 'Çilek', en: 'Strawberry', emoji: '🍓', src: 'assets/img/photo/strawberry.webp' },
      { tr: 'Portakal', en: 'Orange', emoji: '🍊', src: 'assets/img/photo/orange.webp' }, { tr: 'Karpuz', en: 'Watermelon', emoji: '🍉', src: 'assets/img/photo/watermelon.webp' },
      { tr: 'Armut', en: 'Pear', emoji: '🍐', src: 'assets/img/photo/pear.webp' }, { tr: 'Kiraz', en: 'Cherry', emoji: '🍒', src: 'assets/img/photo/cherry.webp' },
      { tr: 'Şeftali', en: 'Peach', emoji: '🍑', src: 'assets/img/photo/peach.webp' }, { tr: 'Ananas', en: 'Pineapple', emoji: '🍍', src: 'assets/img/photo/pineapple.webp' },
      { tr: 'Limon', en: 'Lemon', emoji: '🍋', src: 'assets/img/photo/lemon.webp' }, { tr: 'Kivi', en: 'Kiwi', emoji: '🥝', src: 'assets/img/photo/kiwi.webp' },
      // Aşama 43: yeni meyveler (gerçekçi görsel + ElevenLabs kaydı)
      { tr: 'Mandalina', en: 'Tangerine', src: 'assets/img/photo/tangerine.webp' }, { tr: 'Kavun', en: 'Melon', src: 'assets/img/photo/melon.webp' },
      { tr: 'Nar', en: 'Pomegranate', src: 'assets/img/photo/pomegranate.webp' }, { tr: 'İncir', en: 'Fig', src: 'assets/img/photo/fig.webp' },
      { tr: 'Kayısı', en: 'Apricot', src: 'assets/img/photo/apricot.webp' }, { tr: 'Erik', en: 'Plum', src: 'assets/img/photo/plum.webp' },
      { tr: 'Mango', en: 'Mango', src: 'assets/img/photo/mango.webp' }, { tr: 'Avokado', en: 'Avocado', src: 'assets/img/photo/avocado.webp' },
      { tr: 'Hindistan cevizi', en: 'Coconut', src: 'assets/img/photo/coconut.webp' }, { tr: 'Yaban mersini', en: 'Blueberry', src: 'assets/img/photo/blueberry.webp' }
];

const FOODS = [
  { tr: 'Ekmek', en: 'Bread', emoji: '🍞', src: 'assets/img/photo/bread.webp' },
  { tr: 'Peynir', en: 'Cheese', emoji: '🧀', src: 'assets/img/photo/cheese.webp' },
  { tr: 'Havuç', en: 'Carrot', emoji: '🥕', src: 'assets/img/photo/carrot.webp' },
  { tr: 'Yumurta', en: 'Egg', emoji: '🥚', src: 'assets/img/photo/egg.webp' },
  { tr: 'Bisküvi', en: 'Biscuit', emoji: '🍪', src: 'assets/img/photo/cookie.webp' },
  { tr: 'Makarna', en: 'Pasta', emoji: '🍝', src: 'assets/img/photo/pasta.webp' },
  { tr: 'Pilav', en: 'Rice', emoji: '🍚', src: 'assets/img/photo/rice.webp' },
  { tr: 'Tavuk', en: 'Chicken', emoji: '🍗', src: 'assets/img/photo/chicken.webp' },
  { tr: 'Patates', en: 'Potato', emoji: '🥔', src: 'assets/img/photo/potato.webp' },
  { tr: 'Salatalık', en: 'Cucumber', emoji: '🥒', src: 'assets/img/photo/cucumber.webp' },
  { tr: 'Brokoli', en: 'Broccoli', emoji: '🥦', src: 'assets/img/photo/broccoli.webp' },
  { tr: 'Mısır', en: 'Corn', emoji: '🌽', src: 'assets/img/photo/corn.webp' },
  { tr: 'Domates', en: 'Tomato', emoji: '🍅', src: 'assets/img/photo/tomato.webp' },
  { tr: 'Köfte', en: 'Meatball', emoji: '🧆', src: 'assets/img/photo/meatball.webp' }
];

const CATEGORIES = [
  {
    id: 'colors', tr: 'Renkler', en: 'Colors', icon: '🎨', type: 'pic', bg: '#ffe3e3',
    qEn: 'Which one is {en}?', qTr: 'Hangisi {tr}?', colorNames: true,
    items: COLORS.map(c => ({ ...c, src: tintSrc('balloon', c.key), color: c.hex }))
  },
  {
    id: 'numbers', tr: 'Sayılar', en: 'Numbers', icon: '🔢', type: 'number', bg: '#e3f2ff',
    qEn: 'Which one is {en}?', qTr: 'Hangisi {tr}?',
    items: [
      { tr: 'Bir', en: 'One', value: 1 }, { tr: 'İki', en: 'Two', value: 2 },
      { tr: 'Üç', en: 'Three', value: 3 }, { tr: 'Dört', en: 'Four', value: 4 },
      { tr: 'Beş', en: 'Five', value: 5 }, { tr: 'Altı', en: 'Six', value: 6 },
      { tr: 'Yedi', en: 'Seven', value: 7 }, { tr: 'Sekiz', en: 'Eight', value: 8 },
      { tr: 'Dokuz', en: 'Nine', value: 9 }, { tr: 'On', en: 'Ten', value: 10 }
    ]
  },
  {
    id: 'animals', tr: 'Hayvanlar', en: 'Animals', icon: '🐶', type: 'pic', bg: '#fdebd3',
    qEn: 'Which one is the {en}?', qTr: 'Hangisi {tr}?',
    items: ANIMALS
  },
  {
    id: 'animalSounds', tr: 'Kim Bu Ses?', en: 'Who Says This?', icon: '🔊', type: 'pic', bg: '#fff0c9',
    soundQuiz: true, // soruda hayvan sesi çalınır, çocuk sesin sahibini bulur
    qEn: 'Who says this?', qTr: 'Bu sesi kim çıkarıyor?',
    items: ANIMALS.filter(a => a.snd)
  },
  {
    id: 'sharks', tr: 'Köpek Balıkları', en: 'Sharks', icon: '🦈', type: 'pic', bg: '#0b4f8a', theme: 'ocean',
    qEn: 'Which one is the {en}?', qTr: 'Hangisi {tr}?', colorNames: true,
    items: COLORS.map(c => ({ key: c.key, tr: c.tr + ' köpek balığı', en: c.en + ' shark', src: tintSrc('shark3', c.key), color: c.hex }))
  },
  {
    // Aşama 41: Arabalar ve Taşıtlar tek kartta birleşti (Cem: ikisi birbirine çok benziyor)
    id: 'vehicles', tr: 'Taşıtlar', en: 'Vehicles', icon: '🚓', type: 'pic', bg: '#e4ecf5',
    qEn: 'Which one is the {en}?', qTr: 'Hangisi {tr}?',
    items: [
      { tr: 'Polis arabası', en: 'Police car', emoji: '🚓', src: 'assets/img/photo/police_car.webp', sound: 'Dii duu dii duu!', snd: 'siren' },
      { tr: 'Ambulans', en: 'Ambulance', emoji: '🚑', src: 'assets/img/photo/ambulance.webp', sound: 'Dii duu!', snd: 'siren' },
      { tr: 'İtfaiye', en: 'Fire truck', emoji: '🚒', src: 'assets/img/photo/fire_truck.webp', sound: 'Dii duu!', snd: 'siren' },
      { tr: 'Taksi', en: 'Taxi', emoji: '🚕', src: 'assets/img/photo/taxi.webp', sound: 'Düt düt!', snd: 'car' },
      { tr: 'Yarış arabası', en: 'Race car', emoji: '🏎️', src: 'assets/img/photo/race_car.webp', sound: 'Vınnn!', snd: 'race' },
      { tr: 'Kamyon', en: 'Truck', emoji: '🚚', src: 'assets/img/photo/truck.webp', sound: 'Döt döt!', snd: 'truck' },
      { tr: 'Otobüs', en: 'Bus', emoji: '🚌', src: 'assets/img/photo/bus.webp', sound: 'Düt düt!', snd: 'truck' },
      { tr: 'Kamyonet', en: 'Pickup truck', emoji: '🛻', src: 'assets/img/photo/pickup.webp', snd: 'car' },
      { tr: 'Jip', en: 'Jeep', emoji: '🚙', src: 'assets/img/photo/jeep.webp', snd: 'car' },
      { tr: 'Motosiklet', en: 'Motorcycle', emoji: '🏍️', src: 'assets/img/photo/motorcycle.webp', sound: 'Vırrrın!', snd: 'moto' },
      { tr: 'Kırmızı araba', en: 'Red car', src: 'assets/img/photo/car_red.webp', snd: 'car' },
      { tr: 'Mavi araba', en: 'Blue car', src: 'assets/img/photo/car_blue.webp', snd: 'car' },
      { tr: 'Sarı araba', en: 'Yellow car', src: 'assets/img/photo/car_yellow.webp', snd: 'car' },
      { tr: 'Yeşil araba', en: 'Green car', src: 'assets/img/photo/car_green.webp', snd: 'car' },
      { tr: 'Pembe araba', en: 'Pink car', src: 'assets/img/photo/car_pink.webp', snd: 'car' },
      { tr: 'Uçak', en: 'Airplane', emoji: '✈️', src: 'assets/img/photo/airplane.webp', sound: 'Vıııın!', snd: 'plane' },
      { tr: 'Tren', en: 'Train', emoji: '🚂', src: 'assets/img/photo/train.webp', sound: 'Çuf çuf!', snd: 'train' },
      { tr: 'Gemi', en: 'Ship', emoji: '🚢', src: 'assets/img/photo/ship.webp', sound: 'Düüüt!', snd: 'ship' },
      { tr: 'Helikopter', en: 'Helicopter', emoji: '🚁', src: 'assets/img/photo/helicopter.webp', sound: 'Tak tak tak!', snd: 'heli' },
      { tr: 'Bisiklet', en: 'Bicycle', emoji: '🚲', src: 'assets/img/photo/bicycle.webp', sound: 'Dırın dırın!', snd: 'bell' },
      { tr: 'Traktör', en: 'Tractor', emoji: '🚜', src: 'assets/img/photo/tractor.webp', sound: 'Tıkı tıkı!', snd: 'tractor' },
      { tr: 'Roket', en: 'Rocket', emoji: '🚀', src: 'assets/img/photo/rocket.webp', sound: 'Fşşşuu!', snd: 'rocket' },
      { tr: 'Araba', en: 'Car', emoji: '🚗', src: 'assets/img/photo/car.webp', sound: 'Düt düt!', snd: 'car' }
    ]
  },
  {
    // Aşama 41: Meyveler ve Yiyecekler tek kartta birleşti; anlaşılmayan Pilav görseli çıkarıldı
    id: 'foods', tr: 'Yiyecekler', en: 'Foods', icon: '🍎', type: 'pic', bg: '#fff1e0',
    optionCount: 4, questions: 20,   // Aşama 42 (Cem): 4 seçenek, turda 20 soru
    qEn: 'Which one is the {en}?', qTr: 'Hangisi {tr}?',
    items: FRUITS.concat(FOODS)
  },
  {
    id: 'letters', tr: 'Harfler', en: 'Letters', icon: '🔤', type: 'letter', bg: '#fff6d6',
    qEn: 'Which one is the letter {en}?', qTr: 'Hangisi {tr} harfi?',
    // trSay: Türkçe sesli okumada harfin doğru telaffuzu için
    items: 'A,a|B,be|C,ce|D,de|E,e|F,fe|G,ge|H,he|I,ı|J,je|K,ke|L,le|M,me|N,ne|O,o|P,pe|R,re|S,se|T,te|U,u|V,ve|Y,ye|Z,ze'
      .split('|').map(p => { const [l, s] = p.split(','); return { tr: l, en: l, trSay: s }; })
  },
  {
    id: 'shapes', tr: 'Şekiller', en: 'Shapes', icon: '⭐', type: 'shape', bg: '#ffe6f4',
    optionCount: 4,   // Aşama 42 (Cem)
    qEn: 'Which one is the {en}?', qTr: 'Hangisi {tr}?',
    items: [
      { tr: 'Daire', en: 'Circle', shape: 'circle', color: '#ff2d2d' },
      { tr: 'Kare', en: 'Square', shape: 'square', color: '#1e90ff' },
      { tr: 'Üçgen', en: 'Triangle', shape: 'triangle', color: '#2ecc40' },
      { tr: 'Yıldız', en: 'Star', shape: 'star', color: '#ffc400' },
      { tr: 'Kalp', en: 'Heart', shape: 'heart', color: '#ff69b4' },
      { tr: 'Dikdörtgen', en: 'Rectangle', shape: 'rect', color: '#ff8c00' },
      { tr: 'Oval', en: 'Oval', shape: 'oval', color: '#9b30ff' },
      // Aşama 43: yeni şekiller
      { tr: 'Beşgen', en: 'Pentagon', shape: 'pentagon', color: '#00b8d9' },
      { tr: 'Altıgen', en: 'Hexagon', shape: 'hexagon', color: '#e8590c' },
      { tr: 'Eşkenar dörtgen', en: 'Diamond', shape: 'diamond', color: '#d6336c' },
      { tr: 'Hilal', en: 'Crescent', shape: 'crescent', color: '#f59f00' },
      { tr: 'Artı', en: 'Plus', shape: 'plus', color: '#37b24d' },
      { tr: 'Ok', en: 'Arrow', shape: 'arrow', color: '#4263eb' },
      { tr: 'Yarım daire', en: 'Semicircle', shape: 'semicircle', color: '#ae3ec9' }
    ]
  }
];

/* =========================================================
   KONUŞALIM — konuşmayı destekleyen taklit etkinliği
   Önce kolay sesler (a, o, u, m, b, p), sonra yansıma kelimeler
   (hav hav), en son ilk kelimeler. syl: heceler (tek tek söylenir)
   ========================================================= */
const TALK_GROUPS = [
  {
    tr: 'İlk Sesler', en: 'First Sounds', icon: '😮',
    items: [
      { tr: 'Aaa', en: 'Aaa', emoji: '😮', syl: ['Aaaa'] },
      { tr: 'Ooo', en: 'Ooo', emoji: '😯', syl: ['Oooo'] },
      { tr: 'Uuu', en: 'Hoo', emoji: '🦉', syl: ['Uuuu'] },
      { tr: 'Mmm', en: 'Yummy', emoji: '😋', syl: ['Mmmm'] },
      { tr: 'Ba ba ba', en: 'Ba ba', emoji: '🥁', syl: ['Ba', 'ba', 'ba'] },
      { tr: 'Ma ma ma', en: 'Ma ma', emoji: '🥣', syl: ['Ma', 'ma', 'ma'] },
      { tr: 'Pa pa pa', en: 'Pa pa', emoji: '🫧', syl: ['Pa', 'pa', 'pa'] },
      { tr: 'Da da da', en: 'Da da', emoji: '🎵', syl: ['Da', 'da', 'da'] }
    ]
  },
  {
    tr: 'İlk Kelimeler', en: 'First Words', icon: '👩',
    items: [
      { tr: 'Anne', en: 'Mommy', emoji: '👩', syl: ['An', 'ne'] },
      { tr: 'Baba', en: 'Daddy', emoji: '👨', syl: ['Ba', 'ba'] },
      { tr: 'Mama', en: 'Food', emoji: '🥣', syl: ['Ma', 'ma'] },
      { tr: 'Su', en: 'Water', emoji: '💧', syl: ['Su'] },
      { tr: 'Top', en: 'Ball', emoji: '⚽', syl: ['Top'] },
      { tr: 'Bay bay', en: 'Bye bye', emoji: '👋', syl: ['Bay', 'bay'] },
      { tr: 'Daha', en: 'More', emoji: '🙌', syl: ['Da', 'ha'] },
      { tr: 'Ver', en: 'Give', emoji: '🤲', syl: ['Ver'] },
      { tr: 'Dede', en: 'Grandpa', emoji: '👴', syl: ['De', 'de'] },
      { tr: 'Nene', en: 'Grandma', emoji: '👵', syl: ['Ne', 'ne'] },
      { tr: 'Bebek', en: 'Baby', emoji: '👶', syl: ['Be', 'bek'] },
      { tr: 'Kedi', en: 'Kitty', emoji: '🐱', syl: ['Ke', 'di'], snd: 'catHappy' },
      { tr: 'Am', en: 'Yum', emoji: '😋', syl: ['Aaam'] }
    ]
  }
];

/* SES TAKLİDİ — hayvan seslerini dinle ve taklit et */
const COPY_ITEMS = [
  { tr: 'İnek', en: 'Cow', emoji: '🐮', syl: ['Mööö'], synEn: ['Moooo'], snd: 'cow' },
  { tr: 'Uluyan köpek', en: 'Howling dog', emoji: '🐕', syl: ['Auuuu'], synEn: ['Awoooo'], snd: 'howl' },
  { tr: 'Köpek', en: 'Dog', emoji: '🐶', syl: ['Hav', 'hav'], synEn: ['Woof', 'woof'], snd: 'dog' },
  { tr: 'Kedi', en: 'Cat', emoji: '🐱', syl: ['Mi', 'yav'], synEn: ['Me', 'ow'], snd: 'cat' },
  { tr: 'Yavru kedi', en: 'Kitten', emoji: '😺', syl: ['Miy', 'miy'], synEn: ['Mew', 'mew'], snd: 'kitten' },
  { tr: 'Koyun', en: 'Sheep', emoji: '🐑', syl: ['Meee'], synEn: ['Baaa'], snd: 'sheep' },
  { tr: 'Ördek', en: 'Duck', emoji: '🦆', syl: ['Vak', 'vak'], synEn: ['Quack', 'quack'], snd: 'duck' },
  { tr: 'Tavuk', en: 'Chicken', emoji: '🐔', syl: ['Gıt', 'gıt', 'gıdak'], synEn: ['Cluck', 'cluck'], snd: 'chicken' },
  { tr: 'Civciv', en: 'Chick', emoji: '🐥', syl: ['Cik', 'cik'], synEn: ['Tweet', 'tweet'], snd: 'chick' },
  { tr: 'Aslan', en: 'Lion', emoji: '🦁', syl: ['Rooaar'], synEn: ['Roooar'], snd: 'lion' },
  { tr: 'Baykuş', en: 'Owl', emoji: '🦉', syl: ['Hu', 'hu'], synEn: ['Hoo', 'hoo'], snd: 'owl' },
  { tr: 'Kurbağa', en: 'Frog', emoji: '🐸', syl: ['Vı', 'rak'], synEn: ['Rib', 'bit'], snd: 'frog' },
  { tr: 'Arı', en: 'Bee', emoji: '🐝', syl: ['Vızzz'], synEn: ['Buzzz'], snd: 'bee' },
  { tr: 'Araba', en: 'Car', emoji: '🚗', syl: ['Düt', 'düt'], synEn: ['Beep', 'beep'], snd: 'car' },
  { tr: 'Tren', en: 'Train', emoji: '🚂', syl: ['Çuf', 'çuf'], synEn: ['Choo', 'choo'], snd: 'train' }
];

/* HAYVAN EVLERİ — hangi hayvan nerede yaşar */
const HOMES = [
  { id: 'pond', tr: 'Göl', en: 'Pond', trLoc: 'gölde', enLoc: 'in the pond', icon: '🌊', deco: ['🪷', '🌿'], bg: 'linear-gradient(180deg,#7fd3ff,#1f8fe0)',
    animals: [{ tr: 'Ördek', en: 'duck', emoji: '🦆', snd: 'duck' }, { tr: 'Kurbağa', en: 'frog', emoji: '🐸', snd: 'frog' }] },
  { id: 'nest', tr: 'Kuş yuvası', en: 'Nest', trLoc: 'yuvada', enLoc: 'in the nest', icon: '🪺', deco: ['🌳'], bg: 'linear-gradient(180deg,#c9f2b5,#6cc35a)',
    animals: [{ tr: 'Kuş', en: 'bird', emoji: '🐦', snd: 'bird' }, { tr: 'Baykuş', en: 'owl', emoji: '🦉', snd: 'owl' }, { tr: 'Civciv', en: 'chick', emoji: '🐤', snd: 'chick' }] },
  { id: 'farm', tr: 'Çiftlik', en: 'Farm', trLoc: 'çiftlikte', enLoc: 'on the farm', icon: '🛖', deco: ['🌾', '🌻'], bg: 'linear-gradient(180deg,#ffe9a8,#f2b84b)',
    animals: [{ tr: 'İnek', en: 'cow', emoji: '🐮', snd: 'cow' }, { tr: 'Koyun', en: 'sheep', emoji: '🐑', snd: 'sheep' }, { tr: 'Tavuk', en: 'chicken', emoji: '🐔', snd: 'chicken' }, { tr: 'At', en: 'horse', emoji: '🐴', snd: 'horse' }] },
  { id: 'house', tr: 'Ev', en: 'House', trLoc: 'evde', enLoc: 'in the house', icon: '🏡', deco: ['🌷'], bg: 'linear-gradient(180deg,#ffd6e7,#ff9cc2)',
    animals: [{ tr: 'Köpek', en: 'dog', emoji: '🐶', snd: 'dog' }, { tr: 'Kedi', en: 'cat', emoji: '🐱', snd: 'cat' }] },
  { id: 'forest', tr: 'Orman', en: 'Forest', trLoc: 'ormanda', enLoc: 'in the forest', icon: '🌲', deco: ['🌳', '🍄'], bg: 'linear-gradient(180deg,#9be7a0,#2e8b57)',
    animals: [{ tr: 'Aslan', en: 'lion', emoji: '🦁', snd: 'lion' }, { tr: 'Fil', en: 'elephant', emoji: '🐘', snd: 'elephant' }, { tr: 'Maymun', en: 'monkey', emoji: '🐵', snd: 'monkey' }, { tr: 'Ayı', en: 'bear', emoji: '🐻', snd: 'bear' }, { tr: 'Tilki', en: 'fox', emoji: '🦊', snd: 'fox' }] }
];

/* Ana sayfadaki oyun / etkinlik kartları */
/* Sesi birbirine benzeyen (ya da aynı kaydı kullanan) hayvanlar: aynı soruda birlikte seçenek olmaz */
const SOUND_ALIKE = [
  ['lion', 'tiger', 'bear'],
  ['chicken', 'rooster', 'turkey'],
  ['duck', 'goose'],
  ['bird', 'chick', 'pigeon'],
  ['monkey', 'gorilla'],
  ['dog', 'wolf', 'fox']
];

const ACTIVITIES = [
  { id: 'penguin', tr: 'Penguen Kayıyor', en: 'Penguin Slide', icon: '🐧' },
  { id: 'catfind', tr: 'Kedileri Bul', en: 'Find the Kitties', icon: '🐈' },
  { id: 'bottles', tr: 'Şişeleri Vur', en: 'Knock the Bottles', icon: '🍾' },
  { id: 'fruits', tr: 'Meyve Kavanozu', en: 'Fruit Jar', icon: '🍓' },
  { id: 'catrun', tr: 'Kedi Koşusu', en: 'Kitty Run', icon: '😸' },
  { id: 'fingers', tr: 'Parmakla Say', en: 'Finger Count', icon: '🖐️' },
  { id: 'howmany', tr: 'Kaç Parmak?', en: 'How Many Fingers?', icon: '✌️' },
  { id: 'eggs', tr: 'Yumurta Sürprizi', en: 'Egg Surprise', icon: '🐣' },
  { id: 'dino', tr: 'Dinozor Yumurtaları', en: 'Dino Eggs', icon: '🦕' },
  { id: 'pegs', tr: 'Çekiç Oyunu', en: 'Hammer Time', icon: '🔨' },
  { id: 'roll', tr: 'Top Yuvarla', en: 'Roll the Ball', icon: '⚽' },
  { id: 'sling', tr: 'Sapan', en: 'Slingshot', icon: '🎯' },
  { id: 'pop', tr: 'Balon Patlat', en: 'Pop Balloons', icon: '🎈' },
  { id: 'bubbles', tr: 'Baloncuk Patlat', en: 'Pop the Bubbles', icon: '🫧' },
  { id: 'blow', tr: 'Balonu Üfle', en: 'Blow It Up', icon: '🌬️' }
];

/* Sevinç ve teselli cümleleri (rastgele seçilir) */
/* Sevinç: tek dilde kısa ve coşkulu (hızlı geçiş için) */
const PRAISE = [
  { tr: 'Yeeey! Aferin!', en: 'Yeeey! Good job!' },
  { tr: 'Yaşasın! Bravo!', en: 'Yaaay! Well done!' },
  { tr: 'Süpersin!', en: 'Super!' },
  { tr: 'Harikasın!', en: 'Awesome!' }
];
const TRY_AGAIN = [
  { tr: 'Hayıııır!', en: 'Nooo!' },
  { tr: 'Hayır, o değil!', en: 'Nope, not that one!' }
];
const COUNT_TR = ['Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On'];
const COUNT_EN = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
