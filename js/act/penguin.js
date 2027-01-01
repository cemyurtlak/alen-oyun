/* =========================================================
   PENGUEN KAYIYOR — karlı 3B pist (Three.js, yalnızca bu oyun açılınca yüklenir)
   • KARAKTER SEÇİMİ (altta kartlar): Penguen (mavi bere), Prenses Penguen (taç),
     Süper Penguen (pelerin), Bebek Penguen (küçük, gri tüylü), Kral Penguen (büyük), Kedi, Köpek.
     Seçim saklanır. Her karakterin kendi gerçek sesi var (penguen / miyav / hav).
   • Sapan: karakter ileride durur. Ekranı AŞAĞI ÇEK → ekrana doğru geri gelir, ip gerilir; BIRAK → fırlar.
     Çekerken SOLA/SAĞA da çekilebilir: sol-arkaya çekilince bırakınca sağa doğru fırlar (sarı nişan noktaları yönü gösterir).
   • YOKUŞLAR: pist yer yer iner, yer yer çıkar; inişte hızlanır, çıkışta yavaşlar, havada yokuş aşağı daha uzun uçar.
   • Pist her oyunda YENİDEN ÜRETİLİR: kıvrımlar ve tüm nesnelerin yerleri her seferinde farklıdır.
     Pist sağa sola kıvrılır; virajda karakter hafifçe dışa kayar. Parmağını ekrana koy → karakter yumuşakça
     parmağın altına kayar ve orada durur (parmağı sürükleyince izler).
   • Engeller (kaya, kardan adam, kütük, buz blok): çarpınca seker, döner, yavaşlar — oyun bitmez.
   • Rampalar: zıplar ve her seferinde FARKLI TAKLA (geri takla, öne takla, çift takla, fıçı dönüşü,
     topaç dönüşü, burgu); havadaki ALTIN HALKALARDAN geçince yıldız.
   • NİTRO: ara sıra yeşil roket düğmesi belirir → roket alevi, gökkuşağı izi, hız çizgileri, motor sesi;
     birkaç saniye sonra yavaşça normale döner. Yerdeki yeşil OK PİSTLERİ kısa hızlanma verir.
   • Balıklar, HEDİYE KUTULARI (konfeti), renkli ışıklı BUZ TÜNELİ, bitişte konfeti + kutlama + "Tekrar".
   (Benzer oyunlardan esinlenildi: Snow Rider 3D, Sled Surfers — hediyeler, güçlendiriciler, rampalar.)
   ========================================================= */
G.activities.penguin = () => {
  const id = G.newFlow();
  const root = G.screen('pengu', G.topbar(`${pic('🐧', 'title-ic')} Penguen Kayıyor <small>Penguin Slide</small>`) + `
    <div class="pg-wrap" id="pgWrap">
      <canvas id="pgc"></canvas>
      <div class="pg-speed" id="pgSpeed"></div>
      <div class="pg-hud">
        <div class="pg-prog"><div class="pg-bar"><i id="pgBar"></i></div><b id="pgPct">0%</b></div>
        <div class="pg-pills">
          <div class="pg-pill">${pic('🐟')}<b id="pgFish">0</b></div>
          <div class="pg-pill">${pic('⭐')}<b id="pgStar">0</b></div>
          <div class="pg-pill">${pic('🎁')}<b id="pgGift">0</b></div>
        </div>
      </div>
      <div class="pg-hint" id="pgHint"><div class="pg-hand">${pic('👆')}</div><div class="pg-arrow">⬇</div></div>
      <div class="pg-chars" id="pgChars"></div>
      <button class="pg-btn left" id="pgL" aria-label="Sol">◀</button>
      <button class="pg-btn right" id="pgR" aria-label="Sağ">▶</button>
      <button class="pg-nitro" id="pgNitro" aria-label="Nitro">${pic('🚀')}<span>NİTRO</span></button>
      <button class="pg-again" id="pgAgain">${pic('🔁')}<span>Tekrar</span></button>
      <div class="pg-loading" id="pgLoad">${pic('🐧')}<span>Yükleniyor…</span></div>
    </div>`);
  G.bindHome(root);

  const loadThree = () => window.THREE ? Promise.resolve() : new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'js/vendor/three.min.js';
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });

  let stopped = false;
  G.onLeave(() => { stopped = true; });

  loadThree().then(() => { if (!stopped && G.alive(id)) start(); }, () => {
    const l = document.getElementById('pgLoad'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>';
  }); // start() içindeki hatalar yutulmasın (konsolda görünsün)

  function start() {
    const T = window.THREE;
    const $ = (s) => root.querySelector(s);
    const $$ = (s, r = root) => [...r.querySelectorAll(s)];
    const wrap = $('#pgWrap'), canvas = $('#pgc');
    $('#pgLoad').remove();
    const rnd = (a, b) => a + Math.random() * (b - a);

    /* ================= SESLER (oyunun kendi efektleri) ================= */
    const ac = Sounds.getCtx();
    const out = ac ? ac.createGain() : null;
    if (out) { out.gain.value = 0.9; out.connect(ac.destination); }
    function tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
      if (!ac) return;
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function noiseBurst(dur, vol, freq, type = 'bandpass', delay = 0) {
      if (!ac) return;
      const t = ac.currentTime + delay, len = Math.floor(ac.sampleRate * dur);
      const b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(out); s.start(t);
    }
    const SFX = {
      stretch: (p) => tone(180 + p * 260, 200 + p * 300, 0.07, 'triangle', 0.08),
      launch: () => { tone(160, 720, 0.35, 'sine', 0.35); tone(240, 900, 0.3, 'triangle', 0.12, 0.03); noiseBurst(0.45, 0.25, 1800); },
      jump: () => { tone(380, 1250, 0.45, 'sine', 0.28); tone(520, 1500, 0.4, 'triangle', 0.1, 0.05); },
      flip: () => noiseBurst(0.25, 0.18, 2500),
      land: () => { tone(160, 60, 0.22, 'sine', 0.45); noiseBurst(0.25, 0.3, 900, 'lowpass'); },
      bonk: () => { tone(320, 90, 0.18, 'square', 0.12); tone(520, 260, 0.5, 'sine', 0.22, 0.02); tone(700, 350, 0.4, 'sine', 0.12, 0.12); },
      ding: () => { tone(1046, 1046, 0.12, 'triangle', 0.22); tone(1568, 1568, 0.22, 'triangle', 0.2, 0.08); },
      ring: () => { [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, f, 0.25, 'triangle', 0.16, i * 0.06)); },
      gift: () => { noiseBurst(0.18, 0.35, 2600, 'highpass'); [784, 988, 1175, 1568].forEach((f, i) => tone(f, f * 1.02, 0.18, 'square', 0.06, 0.05 + i * 0.07)); },
      pad: () => { tone(300, 1400, 0.4, 'sawtooth', 0.08); noiseBurst(0.4, 0.2, 2000); },
      nitro: () => { tone(70, 180, 1.4, 'sawtooth', 0.14); tone(140, 420, 1.2, 'square', 0.05, 0.05); noiseBurst(1.6, 0.35, 900, 'lowpass'); tone(400, 1600, 0.6, 'sine', 0.18, 0.1); },
      whoosh: () => noiseBurst(0.5, 0.2, 1200),
      pop: () => tone(900, 1500, 0.12, 'sine', 0.2),
      select: () => { tone(660, 990, 0.12, 'triangle', 0.18); tone(990, 1320, 0.14, 'triangle', 0.14, 0.08); }
    };
    let slideG = null, engG = null, engO = null;
    if (ac) {
      const len = ac.sampleRate * 2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.6;
      slideG = ac.createGain(); slideG.gain.value = 0;
      s.connect(f).connect(slideG).connect(out); s.start();
      engO = ac.createOscillator(); engO.type = 'sawtooth'; engO.frequency.value = 90;
      const ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 700;
      engG = ac.createGain(); engG.gain.value = 0;
      engO.connect(ef).connect(engG).connect(out); engO.start();
      G.onLeave(() => { try { s.stop(); engO.stop(); } catch (e) { /* yoksay */ } });
    }
    const setSlide = (v) => { if (slideG) slideG.gain.setTargetAtTime(v, ac.currentTime, 0.08); };
    const setEngine = (v, f) => { if (engG) { engG.gain.setTargetAtTime(v, ac.currentTime, 0.15); engO.frequency.setTargetAtTime(f, ac.currentTime, 0.2); } };

    /* ================= SAHNE ================= */
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    const scene = new T.Scene();
    scene.fog = new T.Fog(0xd7ecff, 60, 230);   // uzak tepeler/vadiler görünsün (Aşama 29)
    const camera = new T.PerspectiveCamera(58, 1, 0.1, 400);
    const hemi = new T.HemisphereLight(0xffffff, 0xc4dcff, 2.3); scene.add(hemi);
    const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 12, 6); scene.add(sun);

    const M = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
    const E = (c) => new T.MeshBasicMaterial({ color: c });
    const mat = {
      snow: M(0xf6fbff), track: M(0xdcecff), ice: M(0x8fd3ff, { transparent: true, opacity: 0.92 }), iceArch: M(0xbfe6ff, { transparent: true, opacity: 0.85 }),
      iceDark: M(0x5fb6f0), trunk: M(0x7a4a26), pine: M(0x2f8a52), pine2: M(0x247445), rock: M(0x9aa6b4), rock2: M(0xa9b7c9),
      black: M(0x1d2129), white: M(0xffffff), orange: M(0xff9a1f), yellow: M(0xffc21a), red: M(0xe8412f), blue: M(0x3d8bff),
      wood: M(0x9b6638), roof: M(0xb5523b), rope: M(0xcfa36a), metal: M(0x9aa4ad), carrot: M(0xff7a1a), pink: M(0xff6fa8),
      gold: M(0xffcc33, { emissive: 0x664400 }), green: M(0x3ccf5a), flame: E(0xffb020), flame2: E(0xff5a1f),
      purple: M(0x9a5cff), grey: M(0x8e959e), lightGrey: M(0xd5d9de), ginger: M(0xf29a3a), ginger2: M(0xd9772a), cream: M(0xfff1dc),
      brown: M(0x9a6a43), brown2: M(0x6e4528), noseBlack: M(0x2a1d18), cape: M(0xe3262f, { side: T.DoubleSide }), emperorY: M(0xffcf3a)
    };

    const L = 4600, HALF = 5.4;   // Aşama 26: 4 kat uzun (tur ~4–5 dk)
    const ground = new T.Mesh(new T.PlaneGeometry(700, L + 320, 1, Math.ceil((L + 320) / 2)), mat.snow); // yokuşlara göre her oyunda bükülür
    ground.rotation.x = -Math.PI / 2; ground.position.z = -L / 2 + 40; scene.add(ground);

    // paylaşılan geometriler / dokular
    const GEO = {
      post: new T.CylinderGeometry(0.09, 0.09, 1.1, 6), rail: new T.BoxGeometry(0.08, 0.08, 4.05),
      trunk: new T.CylinderGeometry(0.18, 0.25, 1.2, 6), c1: new T.ConeGeometry(1.5, 2.0, 7), c2: new T.ConeGeometry(1.2, 1.7, 7), c3: new T.ConeGeometry(0.85, 1.4, 7),
      s1: new T.ConeGeometry(0.95, 0.55, 7), s2: new T.ConeGeometry(0.7, 0.5, 7), s3: new T.ConeGeometry(0.45, 0.55, 7), mtn: new T.ConeGeometry(1, 1, 5)
    };
    const padTex = (() => {
      const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
      x.fillStyle = '#2fd15a'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#eaffef';
      for (let i = 0; i < 3; i++) { const y = 30 + i * 75; x.beginPath(); x.moveTo(14, y + 50); x.lineTo(64, y); x.lineTo(114, y + 50); x.lineTo(114, y + 72); x.lineTo(64, y + 24); x.lineTo(14, y + 72); x.closePath(); x.fill(); }
      return new T.CanvasTexture(c);
    })();
    const bannerMat = (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
      for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#222' : '#fff'; x.fillRect(i * 32, 0, 32, 32); x.fillStyle = i % 2 ? '#fff' : '#222'; x.fillRect(i * 32, 32, 32, 32); }
      return new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) });
    })();

    /* ================= KARAKTERLER ================= */
    // Her karakter: kızağın üstüne oturan bir grup + sallanan "kollar" (kanat/pati) + kendi sesi ve adı
    function penguinBody(o) {
      const g = new T.Group(), arms = [];
      const bodyMat = o.bodyMat || mat.black;
      const body = new T.Mesh(new T.SphereGeometry(0.62, 20, 16), bodyMat); body.scale.set(1, 1.18, 0.95); body.position.y = 0.72; g.add(body);
      const belly = new T.Mesh(new T.SphereGeometry(0.5, 18, 14), o.bellyMat || mat.white); belly.scale.set(0.95, 1.1, 0.7); belly.position.set(0, 0.66, -0.28); g.add(belly);
      const face = new T.Mesh(new T.SphereGeometry(0.36, 16, 12), o.faceMat || mat.white); face.scale.set(1.15, 0.85, 0.6); face.position.set(0, 1.08, -0.33); g.add(face);
      for (const ex of [-0.15, 0.15]) {
        const e = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), mat.white); e.position.set(ex, 1.12, -0.52); g.add(e);
        const pu = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), mat.black); pu.position.set(ex, 1.12, -0.6); g.add(pu);
        const ch = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), mat.pink); ch.scale.set(1, 0.6, 0.5); ch.position.set(ex * 1.7, 0.98, -0.5); g.add(ch);
      }
      const beak = new T.Mesh(new T.ConeGeometry(0.09, 0.25, 10), mat.orange); beak.rotation.x = -Math.PI / 2; beak.position.set(0, 1.0, -0.66); g.add(beak);
      for (const sx of [-1, 1]) {
        const f = new T.Group(); f.position.set(sx * 0.58, 0.85, 0); g.add(f);
        const fm = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), bodyMat); fm.scale.set(0.45, 1.4, 0.8); fm.position.set(sx * 0.08, -0.22, 0); f.add(fm);
        arms.push(f);
      }
      for (const sx of [-0.22, 0.22]) { const ft = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), mat.orange); ft.scale.set(1, 0.35, 1.5); ft.position.set(sx, 0.12, -0.35); g.add(ft); }
      return { g, arms };
    }
    function scarfAndHat(g, scarfMat, hatMat) {
      const scarf = new T.Mesh(new T.TorusGeometry(0.5, 0.11, 8, 24), scarfMat); scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.95; g.add(scarf);
      const tail = new T.Mesh(new T.BoxGeometry(0.2, 0.42, 0.08), scarfMat); tail.position.set(0.22, 0.78, 0.5); tail.rotation.z = 0.25; g.add(tail);
      if (hatMat) {
        const hat = new T.Mesh(new T.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hatMat); hat.position.y = 1.35; g.add(hat);
        const pom = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), mat.white); pom.position.y = 1.66; g.add(pom);
      }
    }
    function animalBody(o) {
      // Kedi / köpek: oturan tombul gövde, iri baş, kulaklar, burun, kuyruk, sallanan patiler
      const g = new T.Group(), arms = [];
      const body = new T.Mesh(new T.SphereGeometry(0.55, 18, 14), o.fur); body.scale.set(1, 1.05, 1); body.position.y = 0.62; g.add(body);
      const chest = new T.Mesh(new T.SphereGeometry(0.4, 16, 12), o.belly); chest.scale.set(0.9, 1, 0.6); chest.position.set(0, 0.6, -0.3); g.add(chest);
      const head = new T.Mesh(new T.SphereGeometry(0.48, 18, 14), o.fur); head.position.set(0, 1.32, -0.08); g.add(head);
      const muzzle = new T.Mesh(new T.SphereGeometry(0.24, 14, 10), o.belly); muzzle.scale.set(1.15, 0.8, 0.9); muzzle.position.set(0, 1.2, -0.48); g.add(muzzle);
      const nose = new T.Mesh(new T.SphereGeometry(o.dog ? 0.09 : 0.06, 10, 8), o.dog ? mat.noseBlack : mat.pink); nose.position.set(0, 1.3, -0.68); g.add(nose);
      for (const ex of [-0.17, 0.17]) {
        const e = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), mat.white); e.position.set(ex, 1.45, -0.42); g.add(e);
        const pu = new T.Mesh(new T.SphereGeometry(0.065, 10, 8), mat.black); pu.position.set(ex, 1.45, -0.5); g.add(pu);
        const ch = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), mat.pink); ch.scale.set(1, 0.6, 0.5); ch.position.set(ex * 1.9, 1.22, -0.4); g.add(ch);
      }
      if (o.dog) {
        for (const sx of [-1, 1]) { const ear = new T.Mesh(new T.SphereGeometry(0.2, 12, 10), o.ear); ear.scale.set(0.6, 1.5, 0.5); ear.position.set(sx * 0.46, 1.3, -0.02); ear.rotation.z = sx * 0.25; g.add(ear); }
        const tongue = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), mat.pink); tongue.scale.set(1, 0.5, 1.2); tongue.position.set(0.04, 1.06, -0.62); g.add(tongue);
      } else {
        for (const sx of [-1, 1]) {
          const ear = new T.Mesh(new T.ConeGeometry(0.18, 0.36, 4), o.fur); ear.position.set(sx * 0.28, 1.78, -0.05); ear.rotation.z = -sx * 0.25; g.add(ear);
          const inner = new T.Mesh(new T.ConeGeometry(0.1, 0.22, 4), mat.pink); inner.position.set(sx * 0.28, 1.74, -0.12); inner.rotation.z = -sx * 0.25; g.add(inner);
          for (const wy of [1.24, 1.3]) { const w = new T.Mesh(new T.BoxGeometry(0.35, 0.015, 0.015), mat.black); w.position.set(sx * 0.32, wy, -0.55); w.rotation.z = sx * (wy - 1.27) * 4; g.add(w); }
        }
        // tekir çizgileri
        for (const sy of [1.6, 1.52]) { const st = new T.Mesh(new T.BoxGeometry(0.08, 0.05, 0.1), o.stripe); st.position.set((sy - 1.56) * 3, sy, -0.38); g.add(st); }
      }
      const tail = new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 0.9, 8), o.fur); tail.position.set(0, 0.75, 0.6); tail.rotation.x = 0.9; g.add(tail);
      if (o.dog) { const tip = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), o.belly); tip.position.set(0, 1.08, 0.95); g.add(tip); }
      for (const sx of [-1, 1]) {
        const f = new T.Group(); f.position.set(sx * 0.48, 0.85, -0.1); g.add(f);
        const paw = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 0.45, 8), o.fur); paw.position.set(sx * 0.06, -0.2, 0); f.add(paw);
        const pb = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), o.belly); pb.position.set(sx * 0.06, -0.44, 0); f.add(pb);
        arms.push(f);
      }
      for (const sx of [-0.2, 0.2]) { const ft = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), o.belly); ft.scale.set(1, 0.6, 1.4); ft.position.set(sx, 0.12, -0.38); g.add(ft); }
      return { g, arms };
    }
    const CHARS = [
      { key: 'peng', tr: 'Penguen', en: 'Penguin', snd: 'penguin', scale: 1, color: '#3d8bff',
        make() { const c = penguinBody({}); scarfAndHat(c.g, mat.red, mat.blue); return c; } },
      { key: 'princess', tr: 'Penguen', en: 'Penguin', snd: 'penguin', scale: 1, color: '#ff6fa8',
        make() {
          const c = penguinBody({}); scarfAndHat(c.g, mat.pink, null);
          const crown = new T.Mesh(new T.CylinderGeometry(0.24, 0.2, 0.16, 6, 1, true), mat.gold); crown.position.y = 1.5; c.g.add(crown);
          for (let i = 0; i < 6; i++) { const sp = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 4), mat.gold); const a = i / 6 * Math.PI * 2; sp.position.set(Math.cos(a) * 0.22, 1.64, Math.sin(a) * 0.22); c.g.add(sp); }
          const bow = new T.Mesh(new T.TorusGeometry(0.1, 0.05, 6, 10), mat.pink); bow.position.set(0, 0.97, -0.62); c.g.add(bow);
          return c;
        } },
      { key: 'super', tr: 'Penguen', en: 'Penguin', snd: 'penguin', scale: 1.05, color: '#e3262f',
        make() {
          const c = penguinBody({}); scarfAndHat(c.g, mat.yellow, null);
          const cape = new T.Mesh(new T.PlaneGeometry(1.0, 1.1, 1, 4), mat.cape); cape.position.set(0, 0.55, 0.62); cape.rotation.x = 0.35; c.g.add(cape); c.cape = cape;
          const mask = new T.Mesh(new T.TorusGeometry(0.34, 0.05, 6, 20, Math.PI), mat.blue); mask.position.set(0, 1.12, -0.42); mask.rotation.z = Math.PI; c.g.add(mask);
          return c;
        } },
      { key: 'baby', tr: 'Bebek', en: 'Baby', snd: 'penguin', scale: 0.72, color: '#9aa4ad',
        make() {
          const c = penguinBody({ bodyMat: mat.grey, bellyMat: mat.lightGrey, faceMat: mat.white });
          const tuft = new T.Mesh(new T.ConeGeometry(0.08, 0.25, 6), mat.grey); tuft.position.y = 1.52; tuft.rotation.z = 0.3; c.g.add(tuft);
          return c;
        } },
      { key: 'king', tr: 'Penguen', en: 'Penguin', snd: 'penguin', scale: 1.3, color: '#ffcf3a',
        make() {
          const c = penguinBody({});
          for (const sx of [-1, 1]) { const y = new T.Mesh(new T.SphereGeometry(0.14, 10, 8), mat.emperorY); y.scale.set(0.6, 1.3, 0.8); y.position.set(sx * 0.32, 1.02, -0.25); c.g.add(y); }
          const bt = new T.Mesh(new T.TorusGeometry(0.13, 0.05, 6, 12), mat.red); bt.position.set(0, 0.92, -0.6); c.g.add(bt);
          return c;
        } },
      { key: 'cat', tr: 'Kedi', en: 'Kitty', snd: 'cat', scale: 0.95, color: '#f29a3a',
        make() { return animalBody({ fur: mat.ginger, belly: mat.cream, stripe: mat.ginger2 }); } },
      { key: 'dog', tr: 'Köpek', en: 'Puppy', snd: 'dog', scale: 1, color: '#9a6a43',
        make() { return animalBody({ dog: true, fur: mat.brown, belly: mat.cream, ear: mat.brown2 }); } }
    ];
    AnimalSounds.preload(['penguin', 'cat', 'dog']);

    // Kart küçük resimleri: ayrı küçük bir çizici ile bir kez üretilir
    function makeThumbs() {
      const tr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      tr.setSize(160, 160);
      const ts = new T.Scene();
      ts.add(new T.HemisphereLight(0xffffff, 0xc4dcff, 2.6));
      const dl = new T.DirectionalLight(0xffffff, 1.4); dl.position.set(2, 4, -5); ts.add(dl);
      const tc = new T.PerspectiveCamera(32, 1, 0.1, 50);
      const urls = CHARS.map(ch => {
        const c = ch.make(); c.g.scale.setScalar(ch.scale); c.g.rotation.y = 0.5; ts.add(c.g); // yüz kameraya dönük
        const h = 1.75 * ch.scale;
        tc.position.set(0, h * 0.6, -4.3 * ch.scale); tc.lookAt(0, h * 0.52, 0);
        tr.render(ts, tc);
        const u = tr.domElement.toDataURL('image/png');
        ts.remove(c.g); c.g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
        return u;
      });
      tr.dispose(); try { tr.forceContextLoss(); } catch (e) { /* yoksay */ }
      return urls;
    }
    let charIdx = Math.max(0, Math.min(CHARS.length - 1, Settings.get('penguinChar') | 0));
    {
      let thumbs = [];
      try { thumbs = makeThumbs(); } catch (e) { thumbs = []; }
      $('#pgChars').innerHTML = CHARS.map((c, i) => `<button class="pg-char ${i === charIdx ? 'on' : ''}" data-i="${i}" style="--cc:${c.color}">
        ${thumbs[i] ? `<img src="${thumbs[i]}" alt="" draggable="false">` : pic(c.key === 'cat' ? '🐱' : c.key === 'dog' ? '🐶' : '🐧')}</button>`).join('');
    }

    /* ================= KIZAK + SEÇİLİ KARAKTER ================= */
    const peng = new T.Group(), tilt = new T.Group(); peng.add(tilt);
    const sled = new T.Group();
    const ringM = new T.Mesh(new T.TorusGeometry(0.95, 0.3, 12, 28), mat.yellow); ringM.rotation.x = Math.PI / 2; ringM.position.y = 0.3; sled.add(ringM);
    const disk = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 0.12, 24), mat.blue); disk.position.y = 0.22; sled.add(disk);
    const rim = new T.Mesh(new T.TorusGeometry(1.2, 0.07, 8, 28), mat.red); rim.rotation.x = Math.PI / 2; rim.position.y = 0.18; sled.add(rim);
    const flames = [];
    for (const sx of [-1, 1]) {
      const tube = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.7, 10), mat.red); tube.rotation.x = Math.PI / 2; tube.position.set(sx * 1.25, 0.42, 0.15); sled.add(tube);
      const tip = new T.Mesh(new T.ConeGeometry(0.17, 0.35, 10), mat.blue); tip.rotation.x = -Math.PI / 2; tip.position.set(sx * 1.25, 0.42, -0.37); sled.add(tip);
      const fin = new T.Mesh(new T.BoxGeometry(0.04, 0.3, 0.25), mat.red); fin.position.set(sx * 1.25, 0.62, 0.35); sled.add(fin);
      const fl = new T.Group(); fl.position.set(sx * 1.25, 0.42, 0.5); sled.add(fl);
      const f1 = new T.Mesh(new T.ConeGeometry(0.2, 1.0, 10), mat.flame); f1.rotation.x = -Math.PI / 2; f1.position.z = 0.5; fl.add(f1);
      const f2 = new T.Mesh(new T.ConeGeometry(0.12, 0.6, 10), mat.flame2); f2.rotation.x = -Math.PI / 2; f2.position.z = 0.32; fl.add(f2);
      fl.visible = false; flames.push(fl);
    }
    tilt.add(sled);
    let rider = null, arms = [], cape = null;
    function setChar(i) {
      if (rider) { tilt.remove(rider); rider.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
      const ch = CHARS[i], c = ch.make();
      rider = c.g; arms = c.arms; cape = c.cape || null;
      rider.position.y = 0.32 * ch.scale; rider.scale.setScalar(ch.scale);
      tilt.add(rider);
    }
    setChar(charIdx);
    scene.add(peng);
    const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(40,60,90,.45)'); g.addColorStop(1, 'rgba(40,60,90,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    const shadow = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; scene.add(shadow);

    /* ================= SAPAN ================= */
    const sling = new T.Group(); scene.add(sling);
    for (const sx of [-1, 1]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 1.7, 12), mat.trunk); p.position.set(sx * 3.1, 0.85, 1.2); sling.add(p);
      const band = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.15, 12), mat.metal); band.position.set(sx * 3.1, 1.3, 1.2); sling.add(band);
      const top = new T.Mesh(new T.TorusGeometry(0.2, 0.06, 6, 14), mat.metal); top.position.set(sx * 3.1, 1.85, 1.2); sling.add(top);
    }
    let ropeMesh = null;
    function drawRope(pullZ, px = 0) {
      if (ropeMesh) { sling.remove(ropeMesh); ropeMesh.geometry.dispose(); }
      const curve = new T.QuadraticBezierCurve3(new T.Vector3(-3.1, 1.25, 1.2), new T.Vector3(px, 0.75, 1.2 + pullZ * 2), new T.Vector3(3.1, 1.25, 1.2));
      ropeMesh = new T.Mesh(new T.TubeGeometry(curve, 24, 0.07, 6, false), mat.rope);
      sling.add(ropeMesh);
    }
    drawRope(0.25);

    /* ================= PİST (her oyunda yeniden üretilir) ================= */
    const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    let CRV = null;
    const cx = (z) => { const s = -z; return smooth(30, 110, s) * (CRV.a1 * Math.sin(s / CRV.w1 + CRV.p1) + CRV.a2 * Math.sin(s / CRV.w2 + CRV.p2) - CRV.a1 * Math.sin(CRV.p1) - CRV.a2 * Math.sin(CRV.p2)); };
    const dcx = (z) => (cx(z + 0.5) - cx(z - 0.5));
    const curv = (z) => (cx(z + 2) - 2 * cx(z) + cx(z - 2)) / 4;
    const heading = (z) => Math.atan(dcx(z));
    // YOKUŞLAR (Aşama 28): pistin yüksekliği yalnızca z'ye bağlı → zemin, pist, çit, ağaç hepsi aynı tepeleri izler.
    // Başlangıçta düz; sonra rastgele iniş ve çıkışlar (her oyunda farklı).
    let HL = null;
    const hY = (z) => { const s = -z; return smooth(50, 150, s) * (HL.a1 * (Math.sin(s / HL.w1 + HL.p1) - Math.sin(HL.p1)) + HL.a2 * (Math.sin(s / HL.w2 + HL.p2) - Math.sin(HL.p2))); };
    const dhdz = (z) => hY(z + 0.5) - hY(z - 0.5);          // >0 → ileri (−z) gidiş yokuş aşağı
    const pitch = (z) => Math.atan(-dhdz(z));                // ileriye doğru eğim açısı (+ = yokuş yukarı)

    let course = null;
    let obstacles = [], ramps = [], fishes = [], hoops = [], gifts = [], pads = [];

    function rock() {
      const g = new T.Group();
      const r = new T.Mesh(new T.DodecahedronGeometry(0.8, 0), mat.rock); r.scale.set(1.2, 0.8, 1); r.position.y = 0.45; g.add(r);
      const s = new T.Mesh(new T.DodecahedronGeometry(0.55, 0), mat.white); s.scale.set(1.3, 0.35, 1.1); s.position.y = 0.95; g.add(s);
      return g;
    }
    function stump() {
      const g = new T.Group();
      const t = new T.Mesh(new T.CylinderGeometry(0.45, 0.55, 0.8, 10), mat.trunk); t.position.y = 0.4; g.add(t);
      const s = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.15, 10), mat.white); s.position.y = 0.85; g.add(s);
      return g;
    }
    function iceBlock() { const g = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(1.2, 1.1, 1.2), mat.ice); b.position.y = 0.55; b.rotation.y = 0.4; g.add(b); return g; }
    function snowman(scale = 1) {
      const g = new T.Group();
      const b1 = new T.Mesh(new T.SphereGeometry(0.62, 14, 10), mat.white); b1.position.y = 0.55; g.add(b1);
      const b2 = new T.Mesh(new T.SphereGeometry(0.45, 14, 10), mat.white); b2.position.y = 1.35; g.add(b2);
      const b3 = new T.Mesh(new T.SphereGeometry(0.32, 14, 10), mat.white); b3.position.y = 1.95; g.add(b3);
      const hat = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.38, 12), mat.black); hat.position.y = 2.38; g.add(hat);
      const brim = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 0.05, 12), mat.black); brim.position.y = 2.2; g.add(brim);
      const nose = new T.Mesh(new T.ConeGeometry(0.07, 0.35, 8), mat.carrot); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.95, 0.42); g.add(nose);
      for (const ex of [-0.11, 0.11]) { const e = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), mat.black); e.position.set(ex, 2.05, 0.28); g.add(e); }
      for (const by of [1.25, 1.45]) { const e = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), mat.black); e.position.set(0, by, 0.44); g.add(e); }
      const sc = new T.Mesh(new T.TorusGeometry(0.3, 0.07, 6, 14), mat.red); sc.rotation.x = Math.PI / 2; sc.position.y = 1.68; g.add(sc);
      g.scale.setScalar(scale);
      return g;
    }
    function fishMesh() {
      const g = new T.Group();
      const b = new T.Mesh(new T.SphereGeometry(0.32, 12, 10), mat.orange); b.scale.set(1.5, 1, 0.55); g.add(b);
      const t = new T.Mesh(new T.ConeGeometry(0.25, 0.4, 3), mat.orange); t.rotation.z = Math.PI / 2; t.position.x = 0.6; g.add(t);
      const e = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), mat.black); e.position.set(-0.28, 0.08, 0.16); g.add(e);
      const e2 = e.clone(); e2.position.z = -0.16; g.add(e2);
      return g;
    }
    function giftMesh() {
      const g = new T.Group();
      const colors = [[mat.red, mat.yellow], [mat.blue, mat.white], [mat.green, mat.red], [mat.pink, mat.yellow], [mat.purple, mat.yellow]][Math.floor(Math.random() * 5)];
      const b = new T.Mesh(new T.BoxGeometry(0.95, 0.85, 0.95), colors[0]); b.position.y = 0.45; g.add(b);
      const r1 = new T.Mesh(new T.BoxGeometry(0.2, 0.88, 0.98), colors[1]); r1.position.y = 0.45; g.add(r1);
      const r2 = new T.Mesh(new T.BoxGeometry(0.98, 0.88, 0.2), colors[1]); r2.position.y = 0.45; g.add(r2);
      for (const s of [-1, 1]) { const bw = new T.Mesh(new T.TorusGeometry(0.16, 0.06, 6, 12), colors[1]); bw.position.set(s * 0.15, 0.98, 0); bw.rotation.y = s * 0.6; g.add(bw); }
      return g;
    }
    function hoopMesh() { const g = new T.Group(); g.add(new T.Mesh(new T.TorusGeometry(1.5, 0.16, 10, 32), mat.gold)); return g; }
    function padMesh() { const m = new T.Mesh(new T.PlaneGeometry(2.6, 5), new T.MeshBasicMaterial({ map: padTex })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; const g = new T.Group(); g.add(m); return g; }
    function rampMesh() {
      const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(3.2, 0); sh.lineTo(3.2, 1.25); sh.closePath();
      const geo = new T.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false });
      geo.translate(-3.2, 0, -1.8); geo.rotateY(Math.PI / 2);
      const g = new T.Group(); g.add(new T.Mesh(geo, mat.ice));
      for (const sx of [-1.85, 1.85]) { const s = new T.Mesh(new T.BoxGeometry(0.15, 0.2, 3.45), mat.iceDark); s.position.set(sx, 0.66, 1.6); s.rotation.x = 0.37; g.add(s); }
      return g;
    }
    function cabin() {
      const g = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(3.4, 2.2, 2.8), mat.wood); body.position.y = 1.1; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.8, 1.6, 4), mat.roof); roof.position.y = 3; roof.rotation.y = Math.PI / 4; g.add(roof);
      const sn = new T.Mesh(new T.ConeGeometry(2.85, 0.5, 4), mat.white); sn.position.y = 3.6; sn.rotation.y = Math.PI / 4; g.add(sn);
      const win = new T.Mesh(new T.BoxGeometry(0.8, 0.7, 0.05), E(0xffe58a)); win.position.set(0.6, 1.3, 1.42); g.add(win);
      return g;
    }

    function buildCourse() {
      if (course) { scene.remove(course); course.traverse(o => { if (o.geometry && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); }); }
      course = new T.Group(); scene.add(course);
      CRV = { a1: rnd(18, 26), a2: rnd(5, 8), w1: rnd(85, 115), w2: rnd(36, 48),   // Aşama 29: virajlar çok daha derin
              p1: rnd(0, 6.28), p2: rnd(0, 6.28) };
      obstacles = []; ramps = []; fishes = []; hoops = []; gifts = []; pads = [];
      HL = { a1: rnd(16, 24), w1: rnd(100, 140), p1: rnd(0, 6.28), a2: rnd(5, 8), w2: rnd(40, 55), p2: rnd(0, 6.28) }; // Aşama 29: derin vadiler, yüksek tepeler (±30)
      { const gp = ground.geometry.attributes.position;          // zemini tepelere göre bük
        for (let i = 0; i < gp.count; i++) gp.setZ(i, hY(ground.position.z - gp.getY(i)) - 0.02);
        gp.needsUpdate = true; ground.geometry.computeVertexNormals(); }
      const add = (obj, lx, z, y = 0, slope = false) => { obj.position.set(cx(z) + lx, y + hY(z), z); obj.rotation.order = 'YXZ'; obj.rotation.y = heading(z); if (slope) obj.rotation.x = pitch(z); course.add(obj); return obj; };

      // pist şeridi
      { const zs = []; for (let z = 30; z > -L - 50; z -= 2) zs.push(z);
        const pos = new Float32Array(zs.length * 6), idx = [];
        zs.forEach((z, i) => { const c = cx(z), w = HALF + 0.9; const hy = hY(z) + 0.04; pos.set([c - w, hy, z, c + w, hy, z], i * 6); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        course.add(new T.Mesh(g, mat.track)); }
      // çit
      { const n = 2 * Math.ceil((L + 30) / 4);
        const posts = new T.InstancedMesh(GEO.post, mat.wood, n), rails = new T.InstancedMesh(GEO.rail, mat.wood, n);
        const m = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1), p = new T.Vector3(), up = new T.Vector3(0, 1, 0);
        let k = 0;
        for (let z = 8; z > -L - 20; z -= 4) for (const sx of [-1, 1]) {
          m.makeTranslation(cx(z) + sx * (HALF + 1.6), 0.55 + hY(z), z); posts.setMatrixAt(k, m);
          const zm = z - 2; q.setFromEuler(new T.Euler(pitch(zm), heading(zm), 0, 'YXZ')); p.set(cx(zm) + sx * (HALF + 1.6), 0.85 + hY(zm), zm); m.compose(p, q, one); rails.setMatrixAt(k, m); k++;
        }
        posts.count = rails.count = k; course.add(posts, rails); }
      // ağaçlar
      { const spots = [];
        for (let z = 20; z > -L - 60; z -= rnd(4, 8)) for (const sx of [-1, 1]) {
          const n = 1 + (Math.random() < 0.6 ? 1 : 0);
          for (let i = 0; i < n; i++) spots.push([cx(z) + sx * (HALF + 3 + Math.random() * 16), z + Math.random() * 3, rnd(0.8, 1.5)]);
        }
        const parts = [[GEO.trunk, mat.trunk, 0.6], [GEO.c1, mat.pine2, 1.8], [GEO.c2, mat.pine, 2.9], [GEO.c3, mat.pine, 3.9], [GEO.s1, mat.white, 2.7], [GEO.s2, mat.white, 3.7], [GEO.s3, mat.white, 4.5]];
        const m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), p = new T.Vector3(), up = new T.Vector3(0, 1, 0);
        parts.forEach(([g, mt, y]) => {
          const im = new T.InstancedMesh(g, mt, spots.length);
          spots.forEach(([x, z, s], i) => { q.setFromAxisAngle(up, (x * 7 + z) % 6.28); sc.set(s, s, s); p.set(x, y * s + hY(z), z); m.compose(p, q, sc); im.setMatrixAt(i, m); });
          course.add(im);
        }); }
      // dağlar
      for (let i = 0; i < 40; i++) {
        const side = i % 2 ? 1 : -1, z = -40 - Math.random() * (L + 80), x = cx(z) + side * rnd(48, 95);
        const h = rnd(22, 52), r = rnd(14, 26);
        const mm = new T.Mesh(GEO.mtn, mat.rock2); mm.scale.set(r, h, r); mm.position.set(x, h / 2 - 1 + hY(z), z); course.add(mm);
        const cp = new T.Mesh(GEO.mtn, mat.snow); cp.scale.set(r * 0.42, h * 0.42, r * 0.42); cp.position.set(x, h - h * 0.21 - 1 + hY(z), z); course.add(cp);
      }
      for (let i = 0; i < 7; i++) {
        const x = cx(-L) + (i - 3) * 30, h = rnd(45, 70), r = 26;
        const mm = new T.Mesh(GEO.mtn, mat.rock); mm.scale.set(r, h, r); mm.position.set(x, h / 2 - 1 + hY(-L - 110), -L - 110); course.add(mm);
        const cp = new T.Mesh(GEO.mtn, mat.snow); cp.scale.set(r * 0.45, h * 0.45, r * 0.45); cp.position.set(x, h - h * 0.225 - 1 + hY(-L - 110), -L - 110); course.add(cp);
      }
      // kulübeler, süs kardan adamlar
      for (let z = -20; z > -L; z -= rnd(55, 100)) { const c = cabin(); c.position.set(cx(z) + (Math.random() < 0.5 ? -1 : 1) * (HALF + rnd(9, 15)), hY(z), z); c.rotation.y = Math.random() * 6; course.add(c); }
      for (let z = -12; z > -L; z -= rnd(35, 70)) { const s = snowman(1.1); s.position.set(cx(z) + (Math.random() < 0.5 ? -1 : 1) * (HALF + rnd(4, 7)), hY(z), z); s.rotation.y = Math.random() - 0.5; course.add(s); }

      // pist üstündeki nesneler — her oyunda farklı dizilim
      const LANES = [-3.6, -1.2, 1.2, 3.6];
      const tunnels = new Set(); while (tunnels.size < 6) tunnels.add(4 + Math.floor(Math.random() * 110));
      let z = -40, seg = 0;
      while (z > -L + 45) {
        seg++;
        const r = Math.random();
        if (tunnels.has(seg)) {
          const cols = [0xff5fb0, 0x5fd0ff, 0xffe14d, 0x8f6bff, 0x5fffa0];
          for (let tz = z, k = 0; tz > z - 24; tz -= 3, k++) {
            const a = new T.Mesh(new T.TorusGeometry(HALF + 1.4, 0.45, 8, 24, Math.PI), mat.iceArch); add(a, 0, tz, 0);
            for (const s of [-1, 0, 1]) { const lamp = new T.Mesh(new T.SphereGeometry(0.28, 10, 8), E(cols[(k + s + 5) % 5])); const ang = Math.PI / 2 + s * 0.9; lamp.position.set(Math.cos(ang) * (HALF + 0.95), Math.sin(ang) * (HALF + 0.95), 0); a.add(lamp); }
          }
          const pz = z - 3; add(padMesh(), 0, pz, 0, true); pads.push({ lx: 0, z: pz, used: false });
          for (let k = 0; k < 6; k++) { const fz = z - 6 - k * 3, fx = Math.sin(k + seg) * 2.5; add(fishMesh(), fx, fz, 0.8); fishes.push({ m: course.children[course.children.length - 1], lx: fx, z: fz, y: 0.8, got: false }); }
          z -= 34;
        } else if (r < 0.22) {   // zıplama tümseği (Aşama 28: daha sık)
          const rx = rnd(-2, 2);
          add(rampMesh(), rx, z, 0, true); ramps.push({ lx: rx, z, used: false });
          const hz = z - rnd(8, 10), hy = rnd(3.8, 4.8);
          const h = add(hoopMesh(), rx, hz, hy); hoops.push({ m: h, lx: rx, z: hz, y: hy, got: false });
          for (let k = 0; k < 3; k++) { const fz = z - 14 - k * 3.2, fy = 3.6 - k * 0.9; const f = add(fishMesh(), rx, fz, fy); fishes.push({ m: f, lx: rx, z: fz, y: fy, got: false }); }
          z -= rnd(34, 44);
        } else if (r < 0.28) {
          const px = LANES[Math.floor(Math.random() * 4)];
          add(padMesh(), px, z, 0, true); pads.push({ lx: px, z, used: false });
          for (let k = 0; k < 2; k++) { const gx = LANES[(LANES.indexOf(px) + 1 + k * 2) % 4], gz = z - 10 - k * 6; const g = add(giftMesh(), gx, gz); gifts.push({ m: g, lx: gx, z: gz, got: false, vy: 0 }); }
          z -= rnd(30, 38);
        } else if (r < 0.5) {
          // sakin bölüm: yalnızca balık yayı ya da hediye (engel yok)
          const fx = rnd(-3.5, 3.5);
          for (let k = 0; k < 5; k++) { const fz = z - k * 2.6, lx = fx + Math.sin(k * 0.9) * 1.5; const f = add(fishMesh(), lx, fz, 0.8); fishes.push({ m: f, lx, z: fz, y: 0.8, got: false }); }
          if (Math.random() < 0.4) { const gx = fx > 0 ? -2.4 : 2.4; const g = add(giftMesh(), gx, z - 8); gifts.push({ m: g, lx: gx, z: z - 8, got: false, vy: 0 }); }
          z -= rnd(30, 42);
        } else {
          const lanes = LANES.slice().sort(() => Math.random() - 0.5);
          const nObs = Math.random() < 0.15 ? 2 : 1;
          for (let k = 0; k < nObs; k++) {
            const kind = Math.random();
            const o = kind < 0.4 ? rock() : kind < 0.7 ? snowman(0.85) : kind < 0.85 ? stump() : iceBlock();
            const ox = lanes[k] + rnd(-0.3, 0.3);
            add(o, ox, z); o.rotation.y += rnd(-0.3, 0.3);
            obstacles.push({ m: o, lx: ox, z, hit: false, vy: 0, vx: 0, spin: 0 });
          }
          const fx = lanes[nObs];
          for (let k = 0; k < 3; k++) { const fz = z + 2 - k * 2.4; const f = add(fishMesh(), fx, fz, 0.8); fishes.push({ m: f, lx: fx, z: fz, y: 0.8, got: false }); }
          if (Math.random() < 0.35 && lanes[nObs + 1] !== undefined) { const gx = lanes[nObs + 1]; const g = add(giftMesh(), gx, z - 4); gifts.push({ m: g, lx: gx, z: z - 4, got: false, vy: 0 }); }
          z -= rnd(30, 44);
        }
      }
      // bitiş kapısı
      const fin = new T.Group(); add(fin, 0, -L);
      for (const sx of [-1, 1]) {
        const p = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 6, 12), mat.red); p.position.set(sx * (HALF + 0.8), 3, 0); fin.add(p);
        for (let b = 0; b < 3; b++) { const bl = new T.Mesh(new T.SphereGeometry(0.55, 14, 12), [mat.yellow, mat.blue, mat.pink][b]); bl.scale.y = 1.2; bl.position.set(sx * (HALF + 0.8) + (b - 1) * 0.7, 6.8 + (b % 2) * 0.5, 0); fin.add(bl); }
      }
      const banner = new T.Mesh(new T.BoxGeometry(HALF * 2 + 1.6, 1.2, 0.2), bannerMat); banner.position.y = 5.6; fin.add(banner);
    }

    /* ================= PARÇACIKLAR ================= */
    const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
      const g = x.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
    const flakeN = 700, flakePos = new Float32Array(flakeN * 3);
    for (let i = 0; i < flakeN; i++) { flakePos[i * 3] = (Math.random() - 0.5) * 60; flakePos[i * 3 + 1] = Math.random() * 25; flakePos[i * 3 + 2] = (Math.random() - 0.5) * 80; }
    const flakeGeo = new T.BufferGeometry(); flakeGeo.setAttribute('position', new T.BufferAttribute(flakePos, 3));
    const flakePts = new T.Points(flakeGeo, new T.PointsMaterial({ size: 0.35, map: dotTex, transparent: true, depthWrite: false })); flakePts.frustumCulled = false; scene.add(flakePts);
    function makeSystem(n, size, colored) {
      const pos = new Float32Array(n * 3), vel = new Float32Array(n * 3), life = new Float32Array(n), col = new Float32Array(n * 3).fill(1);
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      if (colored) geo.setAttribute('color', new T.BufferAttribute(col, 3));
      const pts = new T.Points(geo, new T.PointsMaterial({ size, map: dotTex, transparent: true, depthWrite: false, vertexColors: !!colored }));
      pts.frustumCulled = false; scene.add(pts);
      let k = 0;
      return {
        emit(x, y, z, vx, vy, vz, l, c) { k = (k + 1) % n; pos.set([x, y, z], k * 3); vel.set([vx, vy, vz], k * 3); life[k] = l; if (colored && c) col.set(c, k * 3); },
        step(dt, g) {
          for (let i = 0; i < n; i++) {
            if (life[i] <= 0) { pos[i * 3 + 1] = -50; continue; }
            life[i] -= dt; vel[i * 3 + 1] -= g * dt;
            pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
          }
          geo.attributes.position.needsUpdate = true;
          if (colored) geo.attributes.color.needsUpdate = true;
        }
      };
    }
    const snowFx = makeSystem(120, 0.5, false), colorFx = makeSystem(400, 0.6, true);
    const RAINBOW = [[1, 0.25, 0.3], [1, 0.6, 0.1], [1, 0.9, 0.2], [0.3, 0.9, 0.4], [0.3, 0.7, 1], [0.6, 0.4, 1]];
    const puff = (x, y, z, n, spd) => { y += hY(z); for (let i = 0; i < n; i++) snowFx.emit(x + (Math.random() - 0.5) * 1.2, y, z + (Math.random() - 0.5), (Math.random() - 0.5) * spd, Math.random() * spd * 0.8 + 1, Math.random() * spd * 0.6, 0.6 + Math.random() * 0.4); };
    const confettiAt = (x, y, z, n) => { y += hY(z); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = rnd(3, 8); colorFx.emit(x, y, z, Math.cos(a) * s, rnd(4, 10), Math.sin(a) * s, rnd(1.2, 1.8), RAINBOW[i % 6]); } };

    /* ================= TAKLALAR ================= */
    // Her zıplayışta farklı bir hareket: [x ekseni (takla), y ekseni (topaç), z ekseni (fıçı)]
    const TRICKS = [
      [Math.PI * 2, 0, 0],            // geri takla
      [-Math.PI * 2, 0, 0],           // öne takla
      [Math.PI * 4, 0, 0],            // çift takla
      [0, 0, Math.PI * 2],            // fıçı dönüşü (yana)
      [0, Math.PI * 2, 0],            // topaç (360)
      [0, Math.PI * 4, 0],            // çift topaç (720)
      [Math.PI * 2, Math.PI * 2, 0],  // burgu
      [0, Math.PI * 2, Math.PI * 2]   // yana burgu
    ];
    let lastTrick = -1;

    /* ================= DURUM ================= */
    const S = { phase: 'aim', pull: 0, x: 0, y: 0, z: 0, v: 0, vx: 0, vy: 0, air: false, airT: 0, airDur: 1, trick: [0, 0, 0], spinY: 0,
      steer: 0, fish: 0, stars: 0, gifts: 0, jumps: 0, shake: 0, endT: 0, lastPraise: 0, t: 0, boost: 0, boostMax: 40, nitroIn: 14, nitroShown: 0, aimX: 0 };
    const START_Z = 0.6;
    if (window.__pgTest) window.__pg = { S, cx: (z) => cx(z), hY: (z) => hY(z), ramps: () => ramps }; // yalnızca otomatik testler için
    const nitroBtn = $('#pgNitro');
    function reset() {
      buildCourse();
      Object.assign(S, { phase: 'aim', pull: 0, x: 0, y: 0, z: START_Z, v: 0, vx: 0, vy: 0, air: false, airT: 0, trick: [0, 0, 0], spinY: 0,
        fish: 0, stars: 0, gifts: 0, jumps: 0, shake: 0, endT: 0, boost: 0, nitroIn: rnd(6, 9), wx: 0, lastWall: 0, aimX: 0 });
      sling.visible = true; drawRope(0.25); aimDots.forEach(d => { d.visible = false; });
      ['#pgFish', '#pgStar', '#pgGift'].forEach(s => { $(s).textContent = '0'; });
      $('#pgHint').classList.remove('hide');
      $('#pgAgain').classList.remove('show');
      nitroBtn.classList.remove('show');
      root.classList.remove('riding', 'boosting');
      flames.forEach(f => { f.visible = false; });
      setSlide(0); setEngine(0, 90);
    }

    /* ================= GİRDİ ================= */
    $$('.pg-char', root).forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (S.phase !== 'aim') return;
      const i = +b.dataset.i;
      charIdx = i; Settings.set('penguinChar', i);
      $$('.pg-char', root).forEach((x, k) => x.classList.toggle('on', k === i));
      setChar(i); SFX.select();
      G.anim(b, 'boom');
      const ch = CHARS[i];
      AudioCache.stop('fx'); Speech.cancel();
      AnimalSounds.play(ch.snd).then(() => { if (!stopped && S.phase === 'aim') Speech.seq(G.both(ch.tr + '!', ch.en + '!')); });
    }));
    let drag = null;
    const held = { l: false, r: false };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (S.phase === 'aim') { drag = { y0: e.clientY, x0: e.clientX, last: 0 }; canvas.setPointerCapture(e.pointerId); $('#pgHint').classList.add('hide'); return; }
      if (S.phase === 'ride') { const r = canvas.getBoundingClientRect(); drag = { steer: true }; S.follow = (e.clientX - r.left) / r.width; canvas.setPointerCapture(e.pointerId); }   // parmağı izle (Aşama 35)
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (drag.steer) { const r = canvas.getBoundingClientRect(); S.follow = (e.clientX - r.left) / r.width; return; }
      const p = Math.max(0, Math.min(1, (e.clientY - drag.y0) / (wrap.clientHeight * 0.42)));
      S.pull = p;
      // yana çekme: sola çekilirse bırakınca sağa doğru fırlar (sapan gibi)
      S.aimX = Math.max(-1, Math.min(1, (e.clientX - drag.x0) / (wrap.clientWidth * 0.3)));
      if (Math.abs(p - drag.last) > 0.08) { SFX.stretch(p); drag.last = p; }
    });
    const endDrag = () => {
      if (!drag) return;
      const wasSteer = drag.steer; drag = null;
      if (wasSteer) { S.follow = null; S.steer = (held.l ? -1 : 0) + (held.r ? 1 : 0); return; }
      if (S.phase === 'aim') {
        if (S.pull < 0.12) { S.pull = 0; S.aimX = 0; $('#pgHint').classList.remove('hide'); return; }
        launch();
      }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    const bindBtn = (el, dir) => {
      const on = (e) => { e.preventDefault(); held[dir] = true; S.steer = (held.l ? -1 : 0) + (held.r ? 1 : 0); };
      const off = () => { held[dir] = false; S.steer = (held.l ? -1 : 0) + (held.r ? 1 : 0); };
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
    };
    bindBtn($('#pgL'), 'l'); bindBtn($('#pgR'), 'r');
    nitroBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (nitroBtn.classList.contains('show')) startBoost(4.5, true); });
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') held.l = e.type === 'keydown';
      if (e.key === 'ArrowRight') held.r = e.type === 'keydown';
      if (!drag || !drag.steer) S.steer = (held.l ? -1 : 0) + (held.r ? 1 : 0);
      if (e.type === 'keydown' && (e.key === ' ' || e.key === 'ArrowDown') && S.phase === 'aim') { S.pull = 0.8; S.aimX = 0; launch(); }
      if (e.type === 'keydown' && e.key === 'ArrowUp' && nitroBtn.classList.contains('show')) startBoost(4.5, true);
    };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    G.onLeave(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); });
    $('#pgAgain').onclick = () => { Sounds.tap(); reset(); };

    const charSnd = () => CHARS[charIdx].snd;
    // sapan: geri çekme miktarı → hız, yana çekme → ters yöne yanal hız
    const AIM_SIDE = 2.6;
    const aimVel = () => ({ v: 15 + S.pull * 24, vx: -S.aimX * (3 + S.pull * 4) });
    const aimDots = [];
    for (let i = 0; i < 7; i++) { const d = new T.Mesh(new T.SphereGeometry(0.16 - i * 0.012, 10, 8), E(0xffe14d)); d.visible = false; scene.add(d); aimDots.push(d); }
    function launch() {
      S.phase = 'ride';
      const lv = aimVel();
      S.v = lv.v; S.vx = lv.vx;
      S.x = S.aimX * AIM_SIDE; S.wx = cx(S.z) + S.x;
      S.pull = 0; S.aimX = 0;
      aimDots.forEach(d => { d.visible = false; });
      SFX.launch();
      drawRope(-0.15);
      setTimeout(() => { if (!stopped) drawRope(0.25); }, 140);
      $('#pgHint').classList.add('hide');
      root.classList.add('riding');
      if (!Music.isPlaying()) Music.start(1);
      Music.duck(true);
      setTimeout(() => { if (!stopped) AnimalSounds.play(charSnd()); }, 350);
    }
    function praise() {
      const now = performance.now();
      if (now - S.lastPraise < 5000 || Speech.busy()) return;
      S.lastPraise = now;
      const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      Speech.seq(G.both(p.tr, p.en));
    }
    function startBoost(dur, big, quiet) {
      if (S.phase !== 'ride') return;
      S.boost = Math.max(S.boost, dur);
      S.boostMax = big ? 52 : 40;
      if (big) { nitroBtn.classList.remove('show'); S.nitroIn = rnd(10, 15); }   // Aşama 28: nitro daha sık
      root.classList.add('boosting');
      flames.forEach(f => { f.visible = true; });
      if (big) { SFX.nitro(); S.shake = 0.5; confettiAt(cx(S.z) + S.x, 1, S.z + 1, 40); S.lastPraise = 0; praise(); }
      else if (!quiet) SFX.pad();
    }
    const bump = (sel, val) => { $(sel).textContent = val; G.anim($(sel).parentElement, 'boom'); };
    function finish() {
      S.phase = 'end'; S.boost = 0;
      setSlide(0); setEngine(0, 90);
      root.classList.remove('boosting');
      nitroBtn.classList.remove('show');
      flames.forEach(f => { f.visible = false; });
      SFX.whoosh();
      G.confetti(120);
      confettiAt(cx(S.z) + S.x, 2, S.z - 2, 120);
      (async () => {
        await Promise.race([G.celebrate({ big: true }), new Promise(r => setTimeout(r, 4000))]);
        if (!stopped) $('#pgAgain').classList.add('show');
      })();
    }

    /* ================= DÖNGÜ ================= */
    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      S.baseFov = w < h ? 66 : 54;
      camera.fov = S.baseFov;
      camera.updateProjectionMatrix();
    }
    resize();
    const onResize = () => resize();
    window.addEventListener('resize', onResize);
    G.onLeave(() => {
      window.removeEventListener('resize', onResize);
      Music.duck(false); Music.stop();
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      renderer.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    });

    const camPos = new T.Vector3(0, 4.8, START_Z + 12.5), camLook = new T.Vector3(0, 1, START_Z - 9);
    let last = performance.now(), flipSoundAt = 0;
    reset();

    function frame(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      S.t += dt;
      let drift = 0;

      if (S.phase === 'aim') {
        const back = S.pull * 6.5;
        S.z = START_Z + back;
        S.x += (S.aimX * AIM_SIDE - S.x) * Math.min(1, dt * 12);
        drawRope(0.25 + back * 0.5, S.x * 0.9);
        // nişan noktaları: bırakınca gideceği yön
        const lv = aimVel(), show = S.pull >= 0.12;
        aimDots.forEach((d, i) => { d.visible = show; if (show) { const k = 2.5 + i * 2.2; d.position.set(S.x + lv.vx / lv.v * k * 1.6, 0.2 + Math.sin(S.t * 6 - i) * 0.06, S.z - k); } });
        rider.position.y = 0.32 * CHARS[charIdx].scale + Math.sin(S.t * 3) * 0.03;
        arms.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(S.t * 4) * 0.15 + S.pull * 0.6); });
        tilt.rotation.set(-S.pull * 0.25, 0, 0);
      } else {
        if (S.phase === 'ride') {
          if (S.boost > 0) {
            S.boost -= dt;
            S.v += (S.boostMax - S.v) * Math.min(1, dt * 2.5);
            setEngine(0.09, 90 + S.v * 3);
            const wx = cx(S.z) + S.x, h = heading(S.z);
            for (const sx of [-1.25, 1.25]) colorFx.emit(wx + Math.cos(h) * sx, hY(S.z) + S.y + 0.5, S.z - Math.sin(h) * sx + 1.2, rnd(-0.75, 0.75), rnd(0, 1.5), rnd(2, 4), 0.7, RAINBOW[Math.floor(S.t * 18) % 6]);
            flames.forEach(f => { f.scale.set(1, 1, rnd(0.7, 1.5)); });
            if (S.boost <= 0) { root.classList.remove('boosting'); flames.forEach(f => { f.visible = false; }); setEngine(0, 90); }
          } else if (!S.air) {
            // yokuş aşağı hızlanır, yokuş yukarı yavaşlar (ama hiç durmaz)
            // FİZİK: eğim boyunca yerçekimi bileşeni (g·sinθ) — inişte yavaş yavaş hızlanır, çıkışta yavaş yavaş
            // yavaşlar; kar sürtünmesi az, 30 üstünde hava direnci artar. En az 10 → hiç durmaz (Cem'in isteği).
            const sl = dhdz(S.z);
            S.v += 12 * sl / Math.sqrt(1 + sl * sl) * dt;
            S.v -= (S.v > 30 ? 4 : 0.4) * dt;
            S.v = Math.max(12, Math.min(46, S.v));
          }
          if (!nitroBtn.classList.contains('show') && S.boost <= 0) {
            S.nitroIn -= dt;
            if (S.nitroIn <= 0 && S.z > -L + 60) { nitroBtn.classList.add('show'); SFX.pop(); }
          } // NİTRO düğmesi basılana kadar ekranda kalır (Cem'in isteği)
        } else {
          S.v = Math.max(0, S.v - 14 * dt);
        }
        const zPrev = S.z;
        S.z -= S.v * dt;
        // hızlıyken bir karede birkaç birim ilerlenir: nesneler 'üstünden atlanmasın' diye geçiş (süpürme) kontrolü
        const near = (z0, tol) => Math.abs(z0 - S.z) < tol || (zPrev >= z0 && S.z <= z0);
        // GERÇEKÇİ YANAL HAREKET (Aşama 26): kızak dünyada kendi yönünde gider, pistin kıvrımını kendiliğinden
        // izlemez. S.vx = dünyadaki yanal hız. Basılı tutunca o yöne ivmelenir; bırakınca sürtünmeyle yavaşça
        // azalır (kendi kendine ortalanmaz). Pist dönünce yönlendirilmezse çite yaklaşır, çite değince seker.
        // YÖNLENDİRME (Aşama 35): parmak ekrana değdiği sürece karakter parmağın gösterdiği şeride yumuşakça kayar ve
        // oraya gelince durur. Hız piste göre ölçülür; virajda parmak
        // tutuluyorsa pistle birlikte döner. Ok tuşları/düğmeler de aynı yumuşak hızı kullanır.
        const following = S.phase === 'ride' && S.follow != null;
        const steering = following || (S.phase === 'ride' && S.steer !== 0);
        if (steering) {
          let want;
          if (following) {
            // parmağın ekrandaki yeri = pistteki yer: sol kenar → pistin solu, orta → orta, sağ kenar → sağı
            const target = Math.max(-(HALF - 0.8), Math.min(HALF - 0.8, (S.follow - 0.5) * 2 * HALF * 1.15));
            const d = target - S.x;
            want = Math.abs(d) < 0.12 ? 0 : Math.max(-6.5, Math.min(6.5, d * 2.4));
          } else want = S.steer * 6;
          S.vx += (-dcx(S.z) * S.v + want - S.vx) * Math.min(1, dt * 5);
        }
        else S.vx *= Math.max(0, 1 - dt * (S.air ? 0.2 : 0.9));
        S.wx += S.vx * dt;
        S.x = S.wx - cx(S.z);
        if (Math.abs(S.x) > HALF) {
          const side = Math.sign(S.x);
          S.x = side * HALF; S.wx = cx(S.z) + S.x;
          const trackVx = -dcx(S.z) * S.v;                // pistin bu noktada yana kayma hızı
          if ((S.vx - trackVx) * side > 0) {
            S.vx = trackVx - side * (1.2 + Math.abs(S.vx - trackVx) * 0.35);   // çitten yumuşak sekme
            if (S.phase === 'ride' && performance.now() - (S.lastWall || 0) > 400) {
              S.lastWall = performance.now(); SFX.bonk(); S.v *= 0.96; S.shake = 0.25;
              puff(S.wx + side * 0.6, 0.5, S.z, 10, 3);
            }
          }
        }
        drift = S.vx - (-dcx(S.z) * S.v);                 // piste göre yanal hız (yatma açısı için)
        // hava + takla
        if (S.air) {
          S.y -= hY(S.z) - hY(zPrev);          // havada gerçek (mutlak) yörünge: yokuş aşağıda daha uzun uçar
          S.vy -= 20 * dt;
          S.y += S.vy * dt;
          S.airT += dt;
          if (now > flipSoundAt) { SFX.flip(); flipSoundAt = now + 600; }
          if (S.y <= 0) {
            S.y = 0; S.air = false; S.vy = 0;
            SFX.land();
            puff(cx(S.z) + S.x, 0.2, S.z, 26, 5);
            S.shake = 0.35;
            if (S.phase === 'ride') { if (Math.random() < 0.45) AnimalSounds.play(charSnd()); else praise(); }
          }
        }
        // rampalar
        if (S.phase === 'ride' && !S.air) {
          let onRamp = false;
          for (const r of ramps) {
            if (r.used) continue;
            const crossedTop = zPrev > r.z && S.z <= r.z;   // nitroda bir karede rampanın tepesini geçtiyse
            if (((S.z <= r.z + 3.2 && S.z > r.z - 0.2) || crossedTop) && Math.abs(S.x - r.lx) < 2.9) { // kızağın kenarı rampaya değse de çıkar (içinden geçmez)
              onRamp = true;
              const k = crossedTop ? 1 : Math.min(1, (r.z + 3.2 - S.z) / 3.2);
              S.y = Math.max(S.y, k * 1.25);
              if (k >= 0.96 || S.z <= r.z + 0.15) {
                r.used = true; S.air = true; S.vy = 10 + Math.min(40, S.v) * 0.16; S.v = Math.min(50, S.v + 3);
                S.airT = 0; S.airDur = (S.vy + Math.sqrt(S.vy * S.vy + 2 * 20 * S.y)) / 20;
                let t; do { t = Math.floor(Math.random() * TRICKS.length); } while (t === lastTrick);
                lastTrick = t; S.trick = TRICKS[t];
                S.jumps++;
                SFX.jump();
                startBoost(2.4, false, true); // rampadan çıkınca bir süre hızlanır
                if (S.jumps === 1 || Math.random() < 0.3) Speech.seq(G.both('Zıpla zıpla!', 'Jump jump!'));
              }
              break;
            } else if (S.z <= r.z - 0.2) r.used = true;
          }
          if (!onRamp) S.y = Math.max(0, S.y - dt * 6);
        }
        if (S.phase === 'ride') {
          for (const p of pads) if (!p.used && near(p.z, 2.5) && Math.abs(p.lx - S.x) < 1.5 && S.y < 0.5) { p.used = true; startBoost(1.8, false); }
          for (const o of obstacles) {
            if (o.hit) continue;
            if (near(o.z, 1.05) && Math.abs(o.lx - S.x) < 1.25 && S.y < 1.1) {
              o.hit = true;
              o.vy = 7; o.vx = (o.lx - S.x >= 0 ? 1 : -1) * 6; o.spin = 8;
              if (S.boost > 0) { SFX.bonk(); o.vy = 12; }
              else { S.v *= 0.55; S.spinY = Math.PI * 2; S.vx = -dcx(S.z) * S.v + (S.x - o.lx >= 0 ? 1 : -1) * 6; SFX.bonk(); S.shake = 0.6; if (!Speech.busy() && Math.random() < 0.6) Speech.seq([{ t: 'Oooo!', l: 'tr-TR' }]); }
              puff(o.m.position.x, 0.6, o.z, 30, 6);
            }
          }
          for (const f of fishes) {
            if (f.got) continue;
            if (near(f.z, 1.3) && Math.abs(f.lx - S.x) < 1.4 && Math.abs(f.y - (S.y + 0.9)) < 1.6) { f.got = true; S.fish++; SFX.ding(); bump('#pgFish', S.fish); }
          }
          for (const h of hoops) {
            if (h.got) continue;
            if (near(h.z, 1.2) && Math.abs(h.lx - S.x) < 1.8 && Math.abs(h.y - (S.y + 0.8)) < 1.8) { h.got = true; S.stars++; SFX.ring(); bump('#pgStar', S.stars); confettiAt(h.m.position.x, h.y, h.z, 50); }
          }
          for (const g of gifts) {
            if (g.got) continue;
            if (near(g.z, 1.2) && Math.abs(g.lx - S.x) < 1.4 && S.y < 1.6) {
              g.got = true; g.vy = 6; S.gifts++; SFX.gift(); bump('#pgGift', S.gifts);
              confettiAt(g.m.position.x, 1, g.z, 70);
              if (S.gifts % 3 === 1) praise();
            }
          }
        }
        setSlide(!S.air && S.v > 1 ? Math.min(0.24, 0.05 + S.v / 160) : 0);
        if (!S.air && S.v > 2 && Math.random() < 0.8) puff(cx(S.z) + S.x + (Math.random() - 0.5) * 1.4, 0.15, S.z + 1, 1, 2 + S.v / 8);
        const prog = Math.max(0, Math.min(1, (START_Z - S.z) / L));
        $('#pgBar').style.width = (prog * 100) + '%';
        $('#pgPct').textContent = Math.round(prog * 100) + '%';
        if (S.phase === 'ride' && S.z <= -L) finish();
        const sc = CHARS[charIdx].scale;
        if (S.phase === 'end') { S.endT += dt; rider.position.y = 0.32 * sc + Math.abs(Math.sin(S.endT * 6)) * 0.5 * Math.max(0, 1 - S.endT / 6); }
        // görünüş: takla (havada), çarpma dönüşü, yana yatma, kol/kanat çırpma
        if (S.spinY > 0) S.spinY = Math.max(0, S.spinY - dt * 9);
        let rx = 0, ry = 0, rz = 0;
        if (S.air) {
          const rem = (S.vy + Math.sqrt(Math.max(0, S.vy * S.vy + 40 * S.y))) / 20; // yere kalan süre (yokuşa göre değişir)
          const p = Math.min(1, S.airT / Math.max(0.05, (S.airT + rem) * 0.88)), e = p * p * (3 - 2 * p);
          rx = S.trick[0] * e; ry = S.trick[1] * e; rz = S.trick[2] * e;
        }
        tilt.rotation.set(rx, S.spinY + ry, -Math.max(-8, Math.min(8, drift)) * 0.05 + rz);
        arms.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (S.air || S.boost > 0 ? 1.2 + Math.sin(S.t * 22) * 0.4 : 0.35 + Math.sin(S.t * 8) * 0.12); });
        if (S.phase === 'ride' && !S.air) rider.position.y = 0.32 * sc + Math.abs(Math.sin(S.t * 10)) * 0.04;
        if (cape) cape.rotation.x = 0.35 + Math.min(1.1, S.v / 40) + Math.sin(S.t * 14) * 0.08;
      }

      for (const o of obstacles) if (o.hit && o.m.visible) {
        o.vy -= 20 * dt; o.m.position.y += o.vy * dt; o.m.position.x += o.vx * dt; o.m.rotation.z += o.spin * dt;
        if (o.m.position.y < hY(o.z) - 2) o.m.visible = false;
      }
      for (const f of fishes) {
        if (!f.m.visible || Math.abs(f.z - S.z) > 120) continue;
        f.m.rotation.y += dt * 2.5;
        if (f.got) { f.m.position.y += dt * 4; f.m.scale.multiplyScalar(1 - dt * 5); if (f.m.scale.x < 0.1) f.m.visible = false; }
      }
      for (const h of hoops) {
        if (!h.m.visible || Math.abs(h.z - S.z) > 120) continue;
        h.m.children[0].rotation.z += dt * (h.got ? 12 : 1);
        if (h.got) { h.m.scale.multiplyScalar(1 + dt * 2); if (h.m.scale.x > 2.2) h.m.visible = false; }
      }
      for (const g of gifts) {
        if (!g.m.visible || !g.got) continue;
        g.vy -= 15 * dt; g.m.position.y += g.vy * dt; g.m.rotation.y += dt * 10; g.m.scale.multiplyScalar(1 - dt * 2.5);
        if (g.m.scale.x < 0.08) g.m.visible = false;
      }

      const aim = S.phase === 'aim';
      const wx = aim ? S.x : S.wx;
      const gy = hY(S.z);
      peng.position.set(wx, gy + S.y, S.z);
      peng.rotation.order = 'YXZ';
      peng.rotation.x += ((S.air ? 0 : pitch(S.z)) - peng.rotation.x) * Math.min(1, dt * 6);
      // gidiş yönüne bak (pistin yönüne değil)
      if (aim) { const lv = aimVel(); peng.rotation.y = S.pull >= 0.12 ? Math.atan2(-lv.vx, lv.v) : 0; } else if (S.v > 0.5) peng.rotation.y += (Math.atan2(-S.vx, S.v) - peng.rotation.y) * Math.min(1, dt * 8);
      shadow.position.set(wx, gy + 0.05, S.z); shadow.rotation.x = -Math.PI / 2 + pitch(S.z);
      flakePts.position.y = gy;
      shadow.scale.setScalar(Math.max(0.4, 1 - S.y / 8));

      for (let i = 0; i < flakeN; i++) {
        flakePos[i * 3 + 1] -= dt * (1.5 + (i % 5) * 0.3);
        flakePos[i * 3] += Math.sin(S.t + i) * dt * 0.3;
        if (flakePos[i * 3 + 1] < 0 || flakePos[i * 3 + 2] > S.z + 20) { flakePos[i * 3 + 1] = rnd(4, 26); flakePos[i * 3 + 2] = S.z - 50 + Math.random() * 65; flakePos[i * 3] = wx + (Math.random() - 0.5) * 60; }
      }
      flakeGeo.attributes.position.needsUpdate = true;
      snowFx.step(dt, 9);
      colorFx.step(dt, 6);

      const cz = S.z + 9.4;
      const tx = aim ? 0 : cx(cz) + S.x * 0.8, ty = aim ? 4.8 : hY(cz) + 4.1 + S.y * 0.85, tz = aim ? START_Z + 12.5 : cz;
      camPos.x += (tx - camPos.x) * Math.min(1, dt * 4);
      camPos.y += (ty - camPos.y) * Math.min(1, dt * 3);
      camPos.z += (tz - camPos.z) * Math.min(1, dt * (aim ? 6 : 4));
      if (aim) camLook.set(0, 1, START_Z - 9); else camLook.set(cx(S.z - 10) + S.x * 0.7, hY(S.z - 10) + 0.9 + S.y * 0.6, S.z - 10);
      if (S.shake > 0) { S.shake -= dt; camera.position.set(camPos.x + (Math.random() - 0.5) * S.shake * 0.5, camPos.y + (Math.random() - 0.5) * S.shake * 0.5, camPos.z); }
      else camera.position.copy(camPos);
      camera.lookAt(camLook);
      const fovT = (S.baseFov || 60) + (S.boost > 0 ? 16 : 0);
      if (Math.abs(camera.fov - fovT) > 0.1) { camera.fov += (fovT - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }

      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // açılış: seçili karakterin gerçek sesi + adı
    (async () => {
      await new Promise(r => setTimeout(r, 400));
      if (stopped) return;
      const ch = CHARS[charIdx];
      await AnimalSounds.play(ch.snd);
      if (!stopped && S.phase === 'aim') Speech.seq(G.both(ch.tr + '!', ch.en + '!'));
    })();
  }
};
