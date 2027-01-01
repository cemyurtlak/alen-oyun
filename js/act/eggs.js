/* =========================================================
   YUMURTA SÜRPRİZİ — renkli yumurtalara dokun, çatlasın,
   içinden civciv, ördek yavrusu, kedi... çıksın!
   SORULU (Aşama 40): oyun bir renk söyler ("Turuncu yumurta! / Orange egg!"), çocuk o yumurtayı bulur.
   Doğru yumurta çatlar; yavrunun gerçek sesi ve adı duyulur, bitince yeni soru gelir.
   Ses çalarken dokunuşlar yok sayılır: sesler birikmez, eski yumurtanın sesi sonradan çalmaz.
   (Eskiden her yumurta tek dokunuşta kırılıyordu; hızlı basınca sesler sıraya girip geride kalıyordu.)
   ========================================================= */
G.activities.eggs = () => {
  const { $, $$, rand, shuffle, wait, TR, EN } = G;
  const id = G.newFlow();
  const BABIES_IN = [
    { tr: 'Civciv', en: 'Chick', emoji: '🐤', snd: 'chick' },
    { tr: 'Civciv', en: 'Chick', emoji: '🐥', snd: 'chick' },
    { tr: 'Ördek', en: 'Duck', emoji: '🦆', snd: 'duck' },
    { tr: 'Kedi', en: 'Kitty', emoji: '🐱', snd: 'kitten' },
    { tr: 'Kuş', en: 'Bird', emoji: '🐦', snd: 'bird' },
    { tr: 'Baykuş', en: 'Owl', emoji: '🦉', snd: 'owl' },
    { tr: 'Köpek', en: 'Puppy', emoji: '🐶', snd: 'dog' },
    { tr: 'Kurbağa', en: 'Frog', emoji: '🐸', snd: 'frog' }
  ];
  AnimalSounds.preload(BABIES_IN.map(x => x.snd).filter(Boolean)); // ilk dokunuşta gecikme olmasın
  const CRACK = [
    '',
    'M38 46 L46 52 L42 58 L52 60',
    'M38 46 L46 52 L42 58 L52 60 L58 54 L66 60 L62 66'
  ];

  const root = G.screen('eggs', G.topbar(`${pic('🐣', 'title-ic')} Yumurta Sürprizi <small>Egg Surprise</small>`) + `
    <div class="egg-scene">
      <div class="barn-sky"></div>
      ${pic('☀️', 'egg-deco e1')}${pic('☁️', 'egg-deco e2')}${pic('🐔', 'egg-deco e3')}${pic('🌻', 'egg-deco e4')}
      <div class="hay"></div>
      <div class="egg-row" id="row"></div>
    </div>`);
  G.bindHome(root);

  let round = 0, target = null, busy = true, flow = id, repeatT = 0;
  const alive = (f) => G.alive(id) && f === flow;

  function makeEggs() {
    round++;
    const cols = shuffle(COLORS.filter(c => c.key !== 'black')).slice(0, 3);
    const kids = shuffle(BABIES_IN).slice(0, 3);
    $('#row').innerHTML = cols.map((c, i) => `
      <button class="egg" data-i="${i}" style="animation-delay:${i * 0.15}s">
        <div class="baby-in">${pic(kids[i].emoji)}</div>
        <div class="egg-half bottom"><img src="${tintSrc('egg', c.key)}" alt="" draggable="false"></div>
        <div class="egg-half top"><img src="${tintSrc('egg', c.key)}" alt="" draggable="false"></div>
        <svg class="crack" viewBox="0 0 100 100"><path d="" stroke="#3a2a1a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div class="nest-cup"></div>
      </button>`).join('');
    $$('.egg', root).forEach((el, i) => {
      el._c = cols[i]; el._k = kids[i];
      el.onclick = () => tapEgg(el);
    });
    Speech.preload(cols.map(c => [c.tr + ' yumurta!', 'tr-TR']).concat(cols.map(c => [c.en + ' egg!', 'en-US'])));
  }

  const sayTarget = () => Speech.seq(G.both(target._c.tr + ' yumurta!', target._c.en + ' egg!'));

  // Yeni soru: kırılmamış yumurtalardan biri seçilir ve rengi söylenir
  async function ask() {
    const left = $$('.egg', root).filter(e => !e.classList.contains('hatched'));
    if (!left.length) return nextRound();
    target = rand(left);
    const f = flow;
    busy = false;                      // soru söylenirken de cevap verilebilir
    clearTimeout(repeatT);
    await sayTarget();
    // cevap gelmezse soru 7 sn'de bir yinelenir
    const again = () => { if (alive(f) && !busy && target) { sayTarget(); repeatT = setTimeout(again, 7000); } };
    if (alive(f) && !busy) repeatT = setTimeout(again, 7000);
  }

  async function nextRound() {
    const f = flow;
    busy = true;
    await Promise.race([G.celebrate({ extra: [{ t: 'Yeni yumurtalar geliyor!', l: TR }, { t: 'More eggs!', l: EN }] }), wait(6000)]);
    if (!alive(f)) return;
    makeEggs();
    await wait(500);
    if (alive(f)) ask();
  }

  async function tapEgg(el) {
    if (busy || el.classList.contains('hatched')) { G.anim(el, 'wiggle'); return; }
    if (el !== target) {               // yanlış yumurta: sallanır, soru yeniden söylenir
      G.anim(el, 'shake');
      Sounds.tap();
      if (!Speech.busy()) sayTarget();
      return;
    }
    busy = true;
    clearTimeout(repeatT);
    Speech.cancel();
    const f = flow, k = el._k;
    target = null;
    el.querySelector('.crack path').setAttribute('d', CRACK[2]);
    el.classList.add('hatched');
    Sounds.pop();
    Sounds.crunch();
    G.burstAt(el, ['✨', '⭐'], 12);
    // yavrunun sesi ve adı bitmeden yeni soru gelmez
    if (k.snd) await Promise.race([AnimalSounds.play(k.snd), wait(5000)]);
    if (!alive(f)) return;
    await Speech.seq([{ t: `Sürpriz! ${k.tr}!`, l: TR, pitch: 1.4 }, 150, { t: `A ${k.en.toLowerCase()}!`, l: EN, pitch: 1.4 }]);
    if (!alive(f)) return;
    await wait(250);
    if (alive(f)) ask();
  }

  G.onLeave(() => clearTimeout(repeatT));
  makeEggs();
  wait(600).then(() => { if (alive(id)) ask(); });
};
