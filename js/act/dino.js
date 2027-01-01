/* =========================================================
   DİNOZOR YUMURTALARI — renk öğretir (Aşama 41).
   Yumurtaya dokununca rengi söylenir ("Kırmızı!"), yumurta çatlar ve içinden yumurtayla AYNI RENKTE
   bir dinozor çıkar; ardından dinozorun adı söylenir ("Tireks! / T-Rex!").
   Alttaki şekiller (oval, kalp, yıldız...) Cem'in isteğiyle kaldırıldı.
   NOT: dinozor adlarının ElevenLabs kaydı henüz yok; kayıt eklenene kadar ad sessiz geçer, renk söylenir.
   Sesler sıraya girer; tur değişince eski sesler atlanır, yeni tur adımı asla düşmez.
   ========================================================= */
G.activities.dino = () => {
  const { $, $$, rand, shuffle, wait, TR, EN } = G;
  const id = G.newFlow();
  const EGG_COLORS = COLORS.filter(c => ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'].includes(c.key));
  const DINOS = [{ img: 't_rex', tr: 'Tireks', en: 'T-Rex' }, { img: 'sauropod', tr: 'Brontozor', en: 'Brontosaurus' }];
  const CRACK = 'M38 46 L46 52 L42 58 L52 60 L58 54 L66 60 L62 66';

  Speech.preload(EGG_COLORS.map(c => [c.tr + '!', 'tr-TR']).concat(EGG_COLORS.map(c => [c.en + '!', 'en-US']),
    DINOS.map(d => [d.tr + '!', 'tr-TR']), DINOS.map(d => [d.en + '!', 'en-US'])));

  const root = G.screen('eggs dino', G.topbar(`${pic('🦕', 'title-ic')} Dinozor Yumurtaları <small>Dino Eggs</small>`) + `
    <div class="egg-scene">
      <div class="barn-sky"></div>
      ${pic('🌋', 'egg-deco e1')}${pic('☁️', 'egg-deco e2')}${pic('🌿', 'egg-deco e3')}${pic('🌴', 'egg-deco e4')}
      <div class="hay"></div>
      <div class="egg-row" id="row"></div>
    </div>`);
  G.bindHome(root);

  let hatched = 0, round = 0;
  let queue = Promise.resolve(), pending = 0;
  function enqueue(job, force) {
    if (pending >= 5 && !force) return;
    pending++;
    queue = queue.then(async () => {
      try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ }
      pending--;
    });
  }

  function makeEggs() {
    hatched = 0;
    round++;
    const cols = shuffle(EGG_COLORS).slice(0, 3);
    const dinos = cols.map(() => rand(DINOS));
    $('#row').innerHTML = cols.map((c, i) => `
      <div class="dino-slot" style="animation-delay:${i * 0.15}s">
        <button class="egg" data-i="${i}">
          <div class="baby-in"><img class="pic" src="${tintSrc(dinos[i].img, c.key)}" alt="" draggable="false"></div>
          <div class="egg-half bottom"><img src="${tintSrc('egg', c.key)}" alt="" draggable="false"></div>
          <div class="egg-half top"><img src="${tintSrc('egg', c.key)}" alt="" draggable="false"></div>
          <svg class="crack" viewBox="0 0 100 100"><path d="" stroke="#3a2a1a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <div class="nest-cup"></div>
        </button>
      </div>`).join('');
    $$('.dino-slot', root).forEach((slot, i) => {
      const egg = slot.querySelector('.egg');
      const info = { c: cols[i], d: dinos[i], egg };
      egg.onclick = () => tap(info);
    });
  }

  const announce = (info, r) => async () => {
    if (r !== round) return; // eski turun sesi: atla
    await Speech.seq([...G.both(info.c.tr + '!', info.c.en + '!'), ...G.both(info.d.tr + '!', info.d.en + '!')]);
  };

  function tap(info) {
    const { egg } = info;
    if (egg.classList.contains('hatched')) {
      G.anim(egg.querySelector('.baby-in'), 'wiggle');
      if (pending === 0) enqueue(announce(info, round)); // yalnızca sessizken tekrar söyler
      return;
    }
    egg.querySelector('.crack path').setAttribute('d', CRACK);
    egg.classList.add('hatched');
    Sounds.crunch();
    G.burstAt(egg, ['✨', '⭐'], 12);
    enqueue(announce(info, round), true);
    hatched++;
    if (hatched >= 3) {
      hatched = 0;
      const r = round;
      enqueue(async () => {
        if (r !== round) return;
        $$('.egg', root).forEach(e => { e.onclick = null; });
        await Promise.race([G.celebrate(), wait(4000)]);
        if (G.alive(id) && r === round) makeEggs();
      }, true);
    }
  }

  makeEggs();
};
