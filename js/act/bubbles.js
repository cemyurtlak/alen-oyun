/* =========================================================
   BALONCUK PATLAT (su altı) — denizin dibinden sabun köpüğü gibi
   parlak baloncuklar yükselir; dokununca "blop" diye patlar.
   - Baloncukların çoğunda bir hayvan var (oyundaki 36 hayvandan biri): patlayınca hayvan kurtulup
     kenara doğru gider, önce gerçek sesi sonra adı duyulur.
   - Boş baloncuk: sırayla sayılır (Bir! İki! ... On! → kutlama)
   Sesler sıraya girer: üst üste binmez, sayılar atlanmaz (Kedi Koşusu ile aynı düzen).
   Tanıtım yok — oyun hemen başlar (Cem'in isteği).
   Arka plan (Aşama 36): balıklar ve ara sıra renkli bir köpek balığı yüzer; hepsine dokunulabilir.
   - Balığa dokununca "blop" deyip hızla kaçar, adı söylenir ("Balık! / Fish!").
   - Köpek balığı gelirken gerilim müziği çalar (özgün, kodla üretilir; film müziği değildir), yaklaştıkça hızlanır.
     Dokununca rengiyle adı söylenir ("Mavi köpek balığı! / Blue shark!") ve kaçar.
   ========================================================= */
G.activities.bubbles = () => {
  const { $, rand } = G;
  const id = G.newFlow();

  // Baloncukların içindeki hayvanlar: oyundaki tüm hayvanlar (hepsinin gerçek sesi ve fotoğrafı var)
  const FRIENDS = ANIMALS.filter(a => a.snd && AnimalSounds.has(a.snd) && imgSrc(a.emoji));
  let lastFriend = null;
  function randomFriend() {
    let a;
    do { a = rand(FRIENDS); } while (a === lastFriend && FRIENDS.length > 1);
    lastFriend = a;
    return { src: imgSrc(a.emoji), snd: a.snd, tr: a.tr, en: a.en, face: 0 };
  }

  // Ses ve konuşmaları önceden yükle (ilk dokunuşta gecikme olmasın)
  AnimalSounds.preload(FRIENDS.map(a => a.snd));
  Speech.preload(COUNT_TR.map(n => [n + '!', 'tr-TR']).concat(COUNT_EN.map(n => [n + '!', 'en-US']))
    .concat(FRIENDS.map(a => [a.tr + '!', 'tr-TR']), FRIENDS.map(a => [a.en + '!', 'en-US']))
    .concat(COLORS.map(c => [c.tr + ' köpek balığı!', 'tr-TR']), COLORS.map(c => [c.en + ' shark!', 'en-US'])));

  let deco = '';
  for (let i = 0; i < 16; i++) deco += `<span class="ocean-bubble" style="left:${Math.random() * 100}%;animation-delay:${-Math.random() * 7}s;--s:${0.4 + Math.random() * 0.8}"></span>`;
  const root = G.screen('bubblegame theme-ocean', G.topbar(`${pic('🫧', 'title-ic')} Baloncuk Patlat <small>Pop the Bubbles</small>`,
    `<div class="counter" id="cnt"><b>0</b><span class="mini-bubble"></span></div>`) + `
    <div class="ocean-deco"><div class="rays"></div>${deco}
      <div class="seabed">${pic('🪸', 'sb s1')}${pic('🌿', 'sb s2')}${pic('🐚', 'sb s3')}${pic('🪸', 'sb s4')}${pic('🐙', 'sb s5')}${pic('🦀', 'sb s6')}</div>
    </div>
    <div class="pop-field" id="field"></div>`);
  G.bindHome(root);
  const field = $('#field');
  const bubbles = [];
  let count = 0, nextSpawn = 0.2, last = performance.now();

  /* Ses kuyruğu (en fazla 6 iş) */
  let queue = Promise.resolve(), pending = 0;
  function enqueue(job) {
    if (pending >= 6) return false;
    pending++;
    queue = queue.then(async () => {
      try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ }
      pending--;
    });
    return true;
  }

  function spawn() {
    const size = 110 + Math.random() * 100;
    const el = document.createElement('button');
    el.className = 'sbubble';
    const friend = Math.random() < 0.75 ? randomFriend() : null; // çoğu baloncukta bir hayvan var
    el.innerHTML = '<span class="shine"></span>' + (friend ? `<img class="inside" src="${friend.src}" alt="" draggable="false">` : '');
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.setProperty('--hue', Math.floor(Math.random() * 360) + 'deg');
    field.appendChild(el);
    const b = {
      el, friend, size,
      x: 0.08 + Math.random() * 0.84, y: field.clientHeight + size,
      vy: 55 + Math.random() * 55 + Math.min(count, 30), age: 0,
      ph: Math.random() * 6, sway: 14 + Math.random() * 20, dead: false
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (b.y > field.clientHeight - b.size * 0.6) return; // baloncuk henüz görünmüyor
      popIt(b);
    });
    bubbles.push(b);
  }

  function popIt(b) {
    if (b.dead) return;
    b.dead = true;
    Sounds.bubble();
    const r = b.el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    // minik köpükler etrafa saçılır
    for (let i = 0; i < 12; i++) {
      const d = document.createElement('div');
      d.className = 'froth';
      const s = 8 + Math.random() * 16;
      d.style.width = d.style.height = s + 'px';
      d.style.left = cx + 'px';
      d.style.top = cy + 'px';
      const a = Math.random() * Math.PI * 2, dist = r.width * (0.35 + Math.random() * 0.45);
      d.style.setProperty('--tx', Math.cos(a) * dist + 'px');
      d.style.setProperty('--ty', Math.sin(a) * dist - 30 + 'px');
      G.fx.appendChild(d);
      setTimeout(() => d.remove(), 800);
    }
    b.el.classList.add('popped');
    setTimeout(() => b.el.remove(), 260);

    if (b.friend) {
      const f = b.friend;
      swimAway(f, cx, cy);
      // önce hayvanın gerçek sesi, sonra adı; çok hızlı patlatılırsa ad atlanır, ses atlanmaz
      const withName = pending < 2;
      enqueue(async () => {
        await AnimalSounds.play(f.snd);
        if (withName && G.alive(id)) await Speech.seq(G.both(f.tr + '!', f.en + '!'));
      });
      return;
    }

    // boş baloncuk: sayı (kuyruk doluysa sayı atlanmaz, hiç eklenmez)
    const n = count + 1 > 10 ? 1 : count + 1;
    if (!enqueue(async () => {
      await Speech.seq(G.both(COUNT_TR[n - 1] + '!', COUNT_EN[n - 1] + '!'));
      if (n === 10 && G.alive(id)) { G.confetti(90); await G.celebrate({ big: true }); }
    })) return;
    count = n;
    const cnt = $('#cnt b');
    if (cnt) { cnt.textContent = count; G.anim($('#cnt'), 'boom'); }
  }

  // hayvan/balık kurtulur, ekranın kenarına doğru yüzer
  function swimAway(f, cx, cy) {
    const dir = cx < innerWidth / 2 ? -1 : 1;
    const sw = document.createElement('div');
    sw.className = 'swim-away';
    sw.innerHTML = `<img src="${f.src}" alt="" draggable="false">`;
    sw.style.left = cx + 'px';
    sw.style.top = cy + 'px';
    sw.style.setProperty('--dx', dir * (innerWidth * 0.7) + 'px');
    sw.style.setProperty('--flip', f.face && f.face !== dir ? -1 : 1);
    G.fx.appendChild(sw);
    setTimeout(() => sw.remove(), 3000);
  }

  /* ---------- Arka planda yüzenler: balıklar ve köpek balığı ---------- */
  const swimmers = [];
  let nextFish = 0.3, nextShark = 6 + Math.random() * 4, shark = null;
  const FISH = ['🐠', '🐟', '🐠', '🐡'].map(e => imgSrc(e)).filter(Boolean);
  function addSwimmer(kind) {
    const W = field.clientWidth, H = field.clientHeight, vm = Math.min(W, H);
    const dir = Math.random() < 0.5 ? -1 : 1;                     // -1: sağdan sola
    const el = document.createElement('button');
    el.className = 'swimmer ' + kind;
    let size, src, col = null, v;
    if (kind === 'shark') { col = rand(COLORS); src = tintSrc('shark3', col.key); size = Math.max(190, vm * 0.46); v = W / 9 + 40; }
    else { src = rand(FISH); size = Math.max(64, vm * (0.11 + Math.random() * 0.06)); v = 40 + Math.random() * 50; }
    el.innerHTML = `<img src="${src}" alt="" draggable="false">`;
    el.style.width = el.style.height = size + 'px';
    field.insertBefore(el, field.firstChild);                       // baloncukların arkasında
    const sw = { el, kind, col, dir, size, v, x: dir < 0 ? W + size : -size, y: H * (kind === 'shark' ? 0.3 + Math.random() * 0.3 : 0.2 + Math.random() * 0.55), ph: Math.random() * 6, flee: 0, t: 0 };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); tapSwimmer(sw); });
    swimmers.push(sw);
    if (kind === 'shark') { shark = sw; beatT = 0; SharkTheme.start(); }   // köpek balığı gelince ailenin seçtiği müzik (varsa) çalar
    return sw;
  }
  function tapSwimmer(sw) {
    if (sw.flee) return;
    sw.flee = 1; sw.dir = -sw.dir;                                   // dönüp hızla kaçar
    Sounds.bubble();
    if (sw.kind === 'shark') {
      chomp();
      if (shark === sw) { shark = null; SharkTheme.stop(); }
      const c = sw.col;
      if (pending < 3) enqueue(() => Speech.seq(G.both(c.tr + ' köpek balığı!', c.en + ' shark!')));
    } else if (pending < 2) enqueue(() => Speech.seq(G.both('Balık!', 'Fish!')));
  }
  /* Gerilim müziği: derinden gelen iki vuruşluk motif (re–la, dörtlü aralık), köpek balığı ilerledikçe hızlanır ve yükselir */
  const ac = Sounds.getCtx();
  let beatT = 0, beatN = 0;
  function low(freq, dur, vol) {
    if (!ac) return;
    const t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = freq; o2.frequency.value = freq / 2;
    f.type = 'lowpass'; f.frequency.setValueAtTime(520, t); f.frequency.exponentialRampToValueAtTime(140, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); o2.connect(f); f.connect(g).connect(ac.destination);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function chomp() { low(196, 0.12, 0.3); setTimeout(() => G.alive(id) && low(147, 0.2, 0.3), 110); }
  function sharkMusic(dt, k) {           // k: 0 (yeni girdi) → 1 (çıkmak üzere)
    beatT -= dt;
    if (beatT > 0) return;
    const fast = Math.min(1, k * 1.25);
    beatT = 0.62 - fast * 0.4;
    const up = Math.pow(2, Math.floor(fast * 3) * 2 / 12);             // gerilim arttıkça motif tam ses tam ses yükselir
    low((beatN++ % 2 ? 55 : 73.42) * up, beatT * 0.85, 0.34 + fast * 0.14);
  }
  function moveSwimmers(dt, W, H) {
    nextFish -= dt;
    if (nextFish <= 0 && swimmers.filter(s => s.kind === 'fish').length < 5) { addSwimmer('fish'); nextFish = 1.5 + Math.random() * 3; }
    nextShark -= dt;
    if (nextShark <= 0 && !shark) { addSwimmer('shark'); nextShark = 18 + Math.random() * 12; }
    for (let i = swimmers.length - 1; i >= 0; i--) {
      const s = swimmers[i];
      s.t += dt; s.ph += dt * (s.flee ? 9 : 2.2);
      s.x += s.dir * s.v * (s.flee ? 5.5 : 1) * dt;
      const y = s.y + Math.sin(s.ph) * (s.kind === 'shark' ? 14 : 9);
      // görseller sola bakar: sağa giderken çevrilir
      s.el.style.transform = `translate(${s.x - s.size / 2}px, ${y - s.size / 2}px) scaleX(${s.dir > 0 ? -1 : 1}) rotate(${Math.sin(s.ph * 1.7) * (s.flee ? 9 : 4)}deg)`;
      if (s.x < -s.size * 1.2 || s.x > W + s.size * 1.2) { s.el.remove(); swimmers.splice(i, 1); if (shark === s) { shark = null; SharkTheme.stop(); } }
    }
  }
  G.onLeave(() => SharkTheme.stop());
  if (window.__bubTest) window.__bub = { swimmers, addSwimmer, tapSwimmer };

  function loop(now) {
    if (!G.alive(id)) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    nextSpawn -= dt;
    if (nextSpawn <= 0 && bubbles.length < 8) { spawn(); nextSpawn = 0.6 + Math.random() * 0.7; }
    const W = field.clientWidth, H = field.clientHeight;
    moveSwimmers(dt, W, H);
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (b.dead) { bubbles.splice(i, 1); continue; }
      // alttan hızlı çıkar, sonra yavaşça yükselir (ekrana girmeden patlatılamaz)
      b.age += dt;
      b.y -= (b.vy + H * 1.1 * Math.exp(-b.age * 3)) * dt;
      b.ph += dt * 1.8;
      const x = b.x * W + Math.sin(b.ph) * b.sway - b.size / 2;
      const sq = 1 + Math.sin(b.ph * 2.3) * 0.04; // baloncuk hafifçe esner
      b.el.style.transform = `translate(${x}px, ${b.y}px) scale(${sq}, ${2 - sq})`;
      if (b.y < -b.size * 1.4) { b.el.remove(); bubbles.splice(i, 1); }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
};
