/* =========================================================
   BALONU ÜFLE — balona dokundukça şişer, sonunda patlar!
   Mikrofon KULLANILMAZ (Aşama 38, Cem: oyunun hiçbir yerinde mikrofon olmasın; mikrofon açılınca
   telefon sesi kendi kendine yükseltiyordu). Her dokunuş bir "fuu" pompası.
   ========================================================= */
G.activities.blow = () => {
  const { $, rand, wait, TR, EN } = G;
  const id = G.newFlow();
  const root = G.screen('blow', G.topbar(`${pic('🎈', 'title-ic')} Balonu Üfle <small>Blow It Up</small>`,
    `<div class="counter" id="cnt"><b>0</b>${pic('🎈')}</div>`) + `
    <div class="blow-stage">
      <div class="blow-meter"><div id="meter"></div></div>
      <button class="blow-balloon" id="bal"><img class="pic" id="bimg" alt="" draggable="false"></button>
      <div class="pump">${pic('🌬️')}</div>
      <div class="blow-tip" id="tip">${pic('😮')}<span>Balona dokun! · Tap the balloon!</span></div>
    </div>`);
  G.bindHome(root);

  let size = 0, color = rand(COLORS), count = 0, popping = false;
  const bal = $('#bal'), bimg = $('#bimg');

  function newBalloon() {
    let c;
    do { c = rand(COLORS); } while (c === color);
    color = c;
    size = 0;
    bimg.src = tintSrc('balloon', color.key);
    render();
    G.anim(bal, 'pop-in');
    Speech.seq([{ t: `${color.tr} balon!`, l: TR, pitch: 1.3 }, 100, { t: `${color.en} balloon!`, l: EN, pitch: 1.3 }]);
  }

  function render() {
    bal.style.setProperty('--s', 0.5 + size * 0.85);
    $('#meter').style.width = (size * 100) + '%';
  }

  async function pop() {
    if (popping) return;
    popping = true;
    Sounds.pop();
    G.burstAt(bal, ['✨', '⭐', '🎉'], 20);
    G.confetti(60);
    bal.classList.add('popped');
    count++;
    $('#cnt b').textContent = count;
    await G.celebrate({ extra: [{ t: 'Pat! Patladı!', l: TR }, { t: 'Pop!', l: EN }] });
    bal.classList.remove('popped');
    popping = false;
    if (G.alive(id)) newBalloon();
  }

  function grow(amount) {
    if (popping) return;
    size = Math.min(1, size + amount);
    render();
    if (size >= 1) pop();
  }

  bal.onclick = () => { Sounds.whoosh(); grow(0.12); G.anim(bal, 'puff'); };

  (async () => {
    newBalloon();
    await Speech.seq([300, { t: 'Balonu üfle! Fuuuu!', l: TR, pitch: 1.3 }, 150, { t: 'Blow the balloon!', l: EN, pitch: 1.3 }]);
  })();
};
