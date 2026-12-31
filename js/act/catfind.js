/* =========================================================
   KEDİLERİ BUL (3B, Aşama 32)
   Sıcak bir oturma odası: koltuk, berjer, dolap, saksı, puf, karton kutu, sepet. Odada 5 kedi saklanır;
   kulakları, başı ya da kuyruğu görünür, arada bir başını uzatıp bakarlar. Kediye (ya da yakınına)
   dokununca kedi miyavlar, saklandığı yerden zıplar ve KOŞARAK ekrana doğru gelir, önde sıraya dizilir;
   kaçıncı kedi olduğu sayılır (Bir! One!). Hepsi bulununca kutlama, kediler koşup gider, yeni tur.
   Uzun süre bulunamazsa bir kedi miyavlayıp iyice başını çıkarır (ipucu).

   Bu bölüm "önce varlık" kuralıyla yapıldı (3b-web-oyun-gorsel-kalite + threejs-gelistirme becerileri):
   - Eşyalar ve zemin dokusu: Poly Haven (CC0), 512 px WebP'ye küçültülmüş GLB (assets/models, assets/tex)
   - Kedi: "Toon Cat FREE", Omabuarts Studio (CC-BY 4.0), yürüme animasyonlu (assets/models/cat.glb)
   - Işık: RoomEnvironment ortam yansıması + ACES ton eşleme + tek yumuşak gölge
   ========================================================= */
G.activities.catfind = () => {
  const id = G.newFlow();
  const root = G.screen('catfind3d', G.topbar(`${pic('🐈', 'title-ic')} Kedileri Bul <small>Find the Kitties</small>`) + `
    <div class="r3-wrap" id="cfWrap">
      <canvas id="cfc"></canvas>
      <div class="cf-count" id="cfCount"></div>
      <div class="pg-loading" id="cfLoad">${pic('🐈')}<span id="cfLoadT">Yükleniyor…</span></div>
    </div>`);
  G.bindHome(root);
  let stopped = false;
  G.onLeave(() => { stopped = true; });
  const fail = (e) => { if (window.console) console.error(e); const l = document.getElementById('cfLoad'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>'; };
  G.loadGLTF().then(() => { if (!stopped && G.alive(id)) start().catch(fail); }, fail);

  async function start() {
    const T = window.THREE;
    const $ = (s) => root.querySelector(s);
    const wrap = $('#cfWrap'), canvas = $('#cfc');
    const rnd = (a, b) => a + Math.random() * (b - a);
    const N = 5;
    const COUNT_TR = ['Bir', 'İki', 'Üç', 'Dört', 'Beş'], COUNT_EN = ['One', 'Two', 'Three', 'Four', 'Five'];
    AnimalSounds.preloadMeows();
    Speech.preload(COUNT_TR.map(n => [n + '!', 'tr-TR']).concat(COUNT_EN.map(n => [n + '!', 'en-US'])));

    /* ---------- Varlıkları yükle ---------- */
    const PROPS = ['sofa_03', 'ArmChair_01', 'painted_wooden_cabinet', 'potted_plant_02', 'Ottoman_01', 'cardboard_box_01', 'wicker_basket_01', 'rubber_duck_toy'];
    const loader = new window.THREE_GLTFLoader();
    let loaded = 0;
    const loadOne = (name) => new Promise((res, rej) => loader.load(`assets/models/${name}.glb`, (g) => {
      loaded++; const t = document.getElementById('cfLoadT'); if (t) t.textContent = `Yükleniyor… ${Math.round(loaded / (PROPS.length + 1) * 100)}%`;
      res(g);
    }, undefined, rej));
    const [catG, ...propG] = await Promise.all([loadOne('cat'), ...PROPS.map(loadOne)]);
    if (stopped || !G.alive(id)) return;
    const model = {}; PROPS.forEach((n, i) => { model[n] = propG[i].scene; });

    /* ---------- Sesler (sentez; miyavlar gerçek kayıt) ---------- */
    const ac = Sounds.getCtx();
    const out = ac ? ac.createGain() : null;
    if (out) { out.gain.value = 0.9; out.connect(ac.destination); }
    function tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
      if (!ac) return;
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(dur, vol, freq, type = 'lowpass') {
      if (!ac) return;
      const t = ac.currentTime, len = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
      s.connect(f).connect(g).connect(out); s.start(t);
    }
    const SFX = {
      found: (k) => { const base = [523, 587, 659, 784, 880][k % 5]; tone(base, base, 0.18, 'sine', 0.3); tone(base * 1.5, base * 1.5, 0.3, 'sine', 0.22, 0.1); tone(base * 2, base * 2, 0.4, 'triangle', 0.1, 0.2); },
      hop: () => tone(320, 760, 0.16, 'sine', 0.2),
      step: () => noise(0.035, 0.14, 900),
      miss: () => { tone(180, 110, 0.12, 'sine', 0.22); noise(0.05, 0.12, 500); },
      peek: () => tone(900, 1300, 0.08, 'sine', 0.06)
    };

    /* ---------- Sahne ---------- */
    const touch = matchMedia('(pointer: coarse)').matches;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    let pr = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.background = new T.Color(0xf3e3cf);
    const pmrem = new T.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new window.THREE_RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    const ENV = 0.55;
    const camera = new T.PerspectiveCamera(36, 1, 0.1, 80);
    scene.add(new T.HemisphereLight(0xfff4e2, 0x9a8a78, 0.75));
    const sun = new T.DirectionalLight(0xfff1dc, 2.6);     // pencereden gelen sıcak ışık
    sun.position.set(-3.5, 7, 5.5); sun.target.position.set(0, 0, 1);
    sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 5, bottom: -5, near: 1, far: 25 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target);

    // zemin: Poly Haven laminat (PBR)
    const tl = new T.TextureLoader();
    const tex = (suf, srgb) => { const x = tl.load(`assets/tex/laminate_floor_02_${suf}.jpg`); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(5, 5); x.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) x.colorSpace = T.SRGBColorSpace; return x; };
    const floor = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshStandardMaterial({ map: tex('diff', true), normalMap: tex('nor', false), roughnessMap: tex('rough', false), roughness: 0.9, envMapIntensity: ENV }));
    floor.rotation.x = -Math.PI / 2; floor.position.z = 3; floor.receiveShadow = true; scene.add(floor);
    // duvar, süpürgelik, pencere, tablolar
    const WALL_Z = -2.25;
    const wall = new T.Mesh(new T.PlaneGeometry(20, 6), new T.MeshStandardMaterial({ color: 0xbfe0d2, roughness: 0.95, envMapIntensity: 0.2 }));
    wall.position.set(0, 3, WALL_Z); wall.receiveShadow = true; scene.add(wall);
    const white = new T.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.6, envMapIntensity: ENV });
    const skirt = new T.Mesh(new T.BoxGeometry(20, 0.16, 0.05), white); skirt.position.set(0, 0.08, WALL_Z + 0.03); scene.add(skirt);
    function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    { // pencere: gökyüzü + bulut + tepe; çerçeve ve kayıtlar
      const sky = canvasTex(256, 256, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6ec3ff'); g.addColorStop(1, '#d8f1ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.fillStyle = '#fff'; for (const [cx, cy, r] of [[60, 70, 22], [84, 62, 28], [110, 72, 20], [180, 110, 18], [200, 104, 22]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
        x.fillStyle = '#8fd16a'; x.beginPath(); x.ellipse(70, 270, 150, 70, 0, 0, 7); x.fill(); x.fillStyle = '#74c25a'; x.beginPath(); x.ellipse(220, 275, 120, 60, 0, 0, 7); x.fill();
        x.fillStyle = '#ffd93d'; x.beginPath(); x.arc(215, 40, 20, 0, 7); x.fill();
      });
      const W = 1.7, H = 1.25, cx = 0, cy = 2.15;
      const glass = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: sky })); glass.position.set(cx, cy, WALL_Z + 0.02); scene.add(glass);
      const bar = (w, h, x, y) => { const m = new T.Mesh(new T.BoxGeometry(w, h, 0.07), white); m.position.set(cx + x, cy + y, WALL_Z + 0.05); m.castShadow = true; scene.add(m); };
      bar(W + 0.16, 0.08, 0, H / 2); bar(W + 0.16, 0.08, 0, -H / 2); bar(0.08, H, -W / 2, 0); bar(0.08, H, W / 2, 0); bar(0.05, H, 0, 0); bar(W, 0.05, 0, 0);
      const sill = new T.Mesh(new T.BoxGeometry(W + 0.3, 0.06, 0.2), white); sill.position.set(cx, cy - H / 2 - 0.05, WALL_Z + 0.1); scene.add(sill);
    }
    const frameArt = (x, y, w, h, draw) => {
      const f = new T.Mesh(new T.BoxGeometry(w + 0.1, h + 0.1, 0.05), new T.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.6, envMapIntensity: ENV })); f.position.set(x, y, WALL_Z + 0.03); f.castShadow = true; scene.add(f);
      const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(128, 128, draw) })); p.position.set(x, y, WALL_Z + 0.06); scene.add(p);
    };
    const paw = (x, w, h) => { x.fillStyle = '#fff3e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff8a5c'; x.beginPath(); x.ellipse(64, 80, 26, 22, 0, 0, 7); x.fill(); for (const [a, b] of [[34, 50], [54, 34], [76, 34], [96, 50]]) { x.beginPath(); x.ellipse(a, b, 10, 13, 0, 0, 7); x.fill(); } };
    const heart = (x, w, h) => { x.fillStyle = '#e9f4ff'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff5a7a'; x.beginPath(); x.moveTo(64, 104); x.bezierCurveTo(10, 66, 28, 22, 64, 48); x.bezierCurveTo(100, 22, 118, 66, 64, 104); x.fill(); };
    frameArt(-1.45, 2.2, 0.55, 0.55, paw); frameArt(1.45, 2.2, 0.55, 0.55, heart);
    frameArt(-3.4, 2.0, 0.7, 0.7, heart); frameArt(3.4, 2.0, 0.7, 0.7, paw);
    // halı
    const rug = new T.Mesh(new T.CircleGeometry(1.7, 48), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.1, map: canvasTex(256, 256, (x, w, h) => {
      const cols = ['#ffb3c7', '#fff3e0', '#ffcf8a', '#fff3e0', '#9ad4f5']; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.beginPath(); x.arc(128, 128, 128 - i * 24, 0, 7); x.fill(); }
    }) }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(-0.05, 0.012, 1.9); rug.receiveShadow = true; scene.add(rug);

    // eşyalar
    const props = [];
    function place(name, x, z, rotY = 0, scale = 1, y = 0) {
      const o = model[name]; o.position.set(x, y, z); o.rotation.y = rotY; o.scale.setScalar(scale);
      o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material) m.material.envMapIntensity = ENV; } });
      o.userData.prop = { base: scale, wig: 0 };
      scene.add(o); props.push(o); return o;
    }
    place('sofa_03', 0, -1.05);
    place('painted_wooden_cabinet', -1.32, 0.35, Math.PI / 2);
    place('potted_plant_02', 1.3, 0.35, 0.4, 1.55);
    place('ArmChair_01', -1.02, 1.55, 0.55, 1.05);
    place('Ottoman_01', 0.88, 1.5, -0.15);
    place('cardboard_box_01', -0.6, 2.75, 0.2, 2.0);
    place('wicker_basket_01', 1.02, 2.8, -0.1, 2.6);
        place('rubber_duck_toy', -1.55, 2.5, 0.9, 1.3);          // yerde lastik ördek

    /* ---------- Kediler ---------- */
    const CAT_S = 0.0019;                       // model ~500 birim uzun → 0,95 m (iri, sevimli kediler)
    const walkClip = catG.animations[0];
    // Renkler: modelin renk paletindeki turuncu tonlar hedef renge çevrilir (göz, burun, beyaz karın aynı kalır)
    const COATS = [
      { key: 'orange', f: null },
      { key: 'grey', f: (h, s, l) => [215, s * 0.12, l * 0.95] },
      { key: 'black', f: (h, s, l) => [230, s * 0.15, l * 0.36] },
      { key: 'white', f: (h, s, l) => [35, s * 0.18, 0.62 + l * 0.38] },
      { key: 'brown', f: (h, s, l) => [24, s * 0.62, l * 0.58] },
      { key: 'cream', f: (h, s, l) => [40, s * 0.55, 0.38 + l * 0.6] }
    ];
    let srcMap = null; catG.scene.traverse(m => { if (m.isMesh && m.material.map) srcMap = m.material.map; });
    function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
    function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
    const coatTex = {};
    function coatTexture(coat) {
      if (!coat.f || !srcMap || !srcMap.image) return srcMap;
      if (coatTex[coat.key]) return coatTex[coat.key];
      const img = srcMap.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const [h, s, l] = rgb2hsl(p[i], p[i + 1], p[i + 2]);
        if (h >= 8 && h <= 58 && s > 0.22) { const [r, g, b] = hsl2rgb(...coat.f(h, s, l).map((v, k) => k ? Math.max(0, Math.min(1, v)) : v)); p[i] = r; p[i + 1] = g; p[i + 2] = b; }
      }
      x.putImageData(d, 0, 0);
      const t = new T.CanvasTexture(c); t.colorSpace = srcMap.colorSpace; t.flipY = srcMap.flipY; t.wrapS = srcMap.wrapS; t.wrapT = srcMap.wrapT; t.magFilter = srcMap.magFilter; t.minFilter = srcMap.minFilter; t.generateMipmaps = srcMap.generateMipmaps;
      return (coatTex[coat.key] = t);
    }
    function makeCat(coat) {
      const g = new T.Group();
      const inner = window.THREE_SkeletonUtils.clone(catG.scene); inner.scale.setScalar(CAT_S); g.add(inner);
      inner.traverse(m => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; m.material = m.material.clone(); m.material.map = coatTexture(coat); m.material.envMapIntensity = ENV; } });
      const mixer = new T.AnimationMixer(inner), action = mixer.clipAction(walkClip); action.play(); action.paused = true; mixer.setTime(0.2);
      scene.add(g);
      return { g, inner, mixer, action, coat, state: 'hide', t: 0, peek: 0, peekT: 0, stepT: 0 };
    }

    /* Saklanma yerleri: hide = saklı konum, peek = başını uzattığı konum, ry = bakış yönü,
       exit = zıplayıp ineceği yer, head = dokunma için baş yüksekliği. Koridor x≈0,15 boş bırakıldı. */
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const SPOTS = [
      { name: 'sofaL', hide: V(-0.72, 0.36, -1.8), peek: V(-0.72, 0.8, -1.8), ry: 0, exit: V(-0.25, 0, -0.2), hop: 1.2 },
      { name: 'sofaR', hide: V(0.3, 0.36, -1.8), peek: V(0.3, 0.8, -1.8), ry: 0, exit: V(0.2, 0, -0.2), hop: 1.2 },
      { name: 'cabinet', hide: V(-1.45, 1.19, 0.3), peek: V(-1.3, 1.19, 0.5), ry: 0.75, exit: V(-0.5, 0, 0.8), hop: 0.5 },
      { name: 'plant', hide: V(1.2, 0, -0.2), peek: V(0.8, 0, 0.0), ry: -0.5, exit: V(0.45, 0, 0.6), hop: 0.35 },
      { name: 'armchair', hide: V(-0.55, 0, 0.95), peek: V(-0.22, 0, 1.1), ry: 0.5, exit: V(0.0, 0, 1.6), hop: 0.35 },
      { name: 'ottoman', hide: V(0.9, 0.02, 0.92), peek: V(0.9, 0.42, 0.92), ry: 0, exit: V(0.2, 0, 2.0), hop: 0.85 },
      { name: 'box', hide: V(-0.6, 0.06, 2.7), peek: V(-0.6, 0.42, 2.7), ry: 0.2, exit: V(-0.25, 0, 3.6), hop: 0.8 },
      { name: 'basket', hide: V(1.02, 0.03, 2.8), peek: V(1.02, 0.2, 2.8), ry: -1.2, exit: V(0.7, 0, 3.65), hop: 0.55 }
    ];
    const LINE_Z = 4.2, slotX = (i) => (i - (N - 1) / 2) * 0.6;
    let cats = [], round = 0, found = 0, lastFoundAt = performance.now(), busy = false;

    function newRound() {
      round++; found = 0; busy = false; lastFoundAt = performance.now();
      for (const c of cats) scene.remove(c.g);
      cats = [];
      // 5 yer seç: koltuğun arkasından en çok bir kedi; her turda farklı düzen
      let pool = G.shuffle(SPOTS.slice());
      if (pool.indexOf(SPOTS[0]) < pool.indexOf(SPOTS[1])) pool = pool.filter(s => s !== SPOTS[1]); else pool = pool.filter(s => s !== SPOTS[0]);
      if (window.__cfSpots) pool = window.__cfSpots.map(n => SPOTS.find(q => q.name === n));
      const spots = pool.slice(0, N), coats = G.shuffle(COATS.slice());
      spots.forEach((s, i) => {
        const c = makeCat(coats[i % coats.length]); c.spot = s; c.g.position.copy(s.hide); c.g.rotation.y = s.ry; c.peekT = rnd(1, 5);
        c.g.scale.setScalar(0.001); c.grow = -i * 0.08;   // tur başında sırayla belirirler
        cats.push(c);
      });
      updateCount();
    }
    function updateCount() {
      $('#cfCount').innerHTML = cats.map((c, i) => `<span class="cf-dot${i < found ? ' on' : ''}">${pic('🐾')}</span>`).join('');
    }

    /* ---------- Akış: ses sırası (oyunu kilitlemez) ---------- */
    let queue = Promise.resolve(), pending = 0;
    function enqueue(job) {
      if (pending >= 3) return;
      pending++;
      queue = queue.then(async () => { try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ } pending--; });
    }
    enqueue(() => Speech.seq(G.both('Kediler!', 'Kitties!')));

    function find(c) {
      if (c.state !== 'hide' || busy) return;
      const k = found++; lastFoundAt = performance.now();
      c.slot = k; c.state = 'hop'; c.t = 0; c.from = c.g.position.clone(); c.to = c.spot.exit.clone();
      // yol: çıkış → orta koridor → öndeki sıra
      const slot = V(slotX(k), 0, LINE_Z);
      c.path = c.to.z < 3.0 ? [V(0.15, 0, Math.max(c.to.z + 0.4, 1.2)), V(0.15, 0, 3.3), slot] : [slot];
      SFX.found(k); SFX.hop(); burstScreen(c);
      updateCount();
      const r0 = round;
      enqueue(async () => {
        await AnimalSounds.randomMeow();
        if (r0 === round) await Speech.seq(G.both(COUNT_TR[k] + '!', COUNT_EN[k] + '!'));
      });
      if (found >= N) {
        busy = true;
        (async () => {            // tur sonu konuşma kuyruğundan bağımsız
          await G.wait(2600);
          if (stopped || r0 !== round) return;
          await Promise.race([G.celebrate(), G.wait(4200)]);
          if (stopped || r0 !== round) return;
          cats.forEach((cc, i) => { cc.state = 'leave'; cc.t = -i * 0.12; cc.path = [V(cc.g.position.x, 0, LINE_Z + 0.6), V(6.5, 0, LINE_Z + 0.9)]; });
          await G.wait(1900);
          if (stopped || r0 !== round) return;
          newRound();
        })();
      }
    }
    const tmp = new T.Vector3();
    function toScreen(v) { tmp.copy(v).project(camera); return { x: (tmp.x + 1) / 2 * wrap.clientWidth, y: (1 - tmp.y) / 2 * wrap.clientHeight }; }
    function burstScreen(c) {   // bulunduğu yerde yıldızlı halka
      const s = toScreen(headOf(c)), el = document.createElement('div'); el.className = 'cf-pop'; el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
      el.innerHTML = '<i></i>' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<b style="--a:${i * 45}deg"></b>`).join('');
      wrap.appendChild(el); setTimeout(() => el.remove(), 800);
    }
    const headOf = (c) => V(c.g.position.x + Math.sin(c.g.rotation.y) * 0.28, c.g.position.y + 0.52, c.g.position.z + Math.cos(c.g.rotation.y) * 0.28);

    /* ---------- Girdi ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rc = canvas.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      // en yakın saklı kedi (başı ya da gövdesi); kenarına/yakınına dokunmak yeter
      const R = Math.max(64, Math.min(rc.width, rc.height) * 0.13);
      let best = null, bd = R;
      for (const c of cats) if (c.state === 'hide') {
        const h = toScreen(headOf(c)), b = toScreen(V(c.g.position.x, c.g.position.y + 0.25, c.g.position.z));
        const d = Math.min(Math.hypot(h.x - px, h.y - py), Math.hypot(b.x - px, b.y - py));
        if (d < bd) { bd = d; best = c; }
      }
      if (best) { find(best); return; }
      // ıskaladı: dokunulan eşya sallanır
      ndc.set(px / rc.width * 2 - 1, -(py / rc.height * 2 - 1)); ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(props, true)[0];
      if (hit) { let o = hit.object; while (o && !o.userData.prop) o = o.parent; if (o) { o.userData.prop.wig = 0.5; SFX.miss(); } }
    });

    /* ---------- Kamera: odayı ekrana sığdır (dikey telefonda yukarıdan, yatayda daha alçaktan) ---------- */
    const KEY_P = [V(-1.95, 0, -2.2), V(1.95, 0, -2.2), V(-1.8, 2.85, -2.2), V(1.8, 2.85, -2.2), V(-1.45, 0, 4.7), V(1.45, 0, 4.7), V(-1.5, 0.75, LINE_Z), V(1.5, 0.75, LINE_Z)];
    const KEY_L = [V(-1.95, 0, -2.2), V(1.95, 0, -2.2), V(-1.8, 1.7, -2.2), V(1.8, 1.7, -2.2), V(-1.45, 0, 4.6), V(1.45, 0, 4.6), V(-1.5, 0.75, LINE_Z), V(1.5, 0.75, LINE_Z)];
    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      const portrait = h > w, pitch = portrait ? 0.62 : 0.5, KEY = portrait ? KEY_P : KEY_L;
      const dir = V(0, Math.sin(pitch), Math.cos(pitch)), topLim = 1 - 2 * (portrait ? 74 : 20) / h;
      const fits = (tz, d) => {   // bütün anahtar noktalar ekranda mı? → [uygun, alt boşluk, üst boşluk]
        const target = V(0, 0.6, tz); camera.position.copy(target).addScaledVector(dir, d); camera.lookAt(target); camera.updateMatrixWorld();
        let ok = true, lo = 9, hi = -9;
        for (const p of KEY) { tmp.copy(p).project(camera); if (Math.abs(tmp.x) > 0.98 || tmp.y < -0.97 || tmp.y > topLim) ok = false; lo = Math.min(lo, tmp.y); hi = Math.max(hi, tmp.y); }
        return [ok, lo + 0.97, topLim - hi];
      };
      let bestD = 60;
      for (let tz = -0.5; tz <= 3; tz += 0.25) {
        let lo = 3, hi = 60;
        for (let it = 0; it < 22; it++) { const d = (lo + hi) / 2; if (fits(tz, d)[0]) hi = d; else lo = d; }
        if (hi < bestD) bestD = hi;
      }
      // aynı uzaklıkta, alt ve üst boşluğu en dengeli olan bakış noktası (oda ekranı ortalasın)
      let bestZ = 1, bestScore = 9;
      for (let tz = -0.5; tz <= 3; tz += 0.125) { const [ok, a, b] = fits(tz, bestD * 1.01); if (ok && Math.abs(a - b) < bestScore) { bestScore = Math.abs(a - b); bestZ = tz; } }
      fits(bestZ, bestD * 1.01);
    }
    resize();
    window.addEventListener('resize', resize);
    G.onLeave(() => {
      window.removeEventListener('resize', resize);
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); } });
      envRT.dispose(); pmrem.dispose(); renderer.dispose();
    });

    const load = $('#cfLoad'); if (load) load.remove();
    newRound();
    if (window.__cfTest) window.__cf = { get cats() { return cats; }, find, get found() { return found; }, get round() { return round; }, camera };

    /* ---------- Döngü ---------- */
    const ease = (x) => x * x * (3 - 2 * x);
    const turn = (c, ry, k) => { let d = ry - c.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); c.g.rotation.y += d * k; };
    function runAlong(c, dt, speed) {      // yol noktalarını izleyerek koş; bitince true
      const p = c.g.position, to = c.path[0], dx = to.x - p.x, dz = to.z - p.z, dist = Math.hypot(dx, dz), stepLen = speed * dt;
      turn(c, Math.atan2(dx, dz), Math.min(1, dt * 12));
      if (dist <= stepLen) { p.x = to.x; p.z = to.z; c.path.shift(); return c.path.length === 0; }
      p.x += dx / dist * stepLen; p.z += dz / dist * stepLen;
      c.action.paused = false; c.action.timeScale = speed / 1.35;
      c.stepT -= dt; if (c.stepT <= 0) { c.stepT = 0.13; SFX.step(); }
      return false;
    }
    let last = performance.now(), slowT = 0, frames = 0, fpsT = 0;
    function frame(now) {
      if (stopped) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      // zayıf cihaz: 2,5 sn boyunca 27 karenin altındaysa önce çözünürlüğü, sonra gölgeyi düşür
      frames++; fpsT += dt; if (fpsT >= 0.5) { const fps = frames / fpsT; frames = 0; fpsT = 0; slowT = fps < 27 ? slowT + 0.5 : 0;
        if (slowT >= 2.5) { slowT = 0; if (pr > 1) { pr = 1; renderer.setPixelRatio(1); resize(); } else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); }); } } }
      // ipucu: 7 sn bulunamadıysa bir kedi miyavlayıp iyice çıkar
      if (!busy && now - lastFoundAt > 7000) {
        const hid = cats.filter(c => c.state === 'hide'); lastFoundAt = now - 2500;
        if (hid.length) { const c = hid[Math.floor(Math.random() * hid.length)]; c.peekT = 0; c.peekLong = true; if (pending === 0) enqueue(() => AnimalSounds.randomMeow()); }
      }
      for (const c of cats) {
        c.t += dt;
        if (c.grow < 1) { c.grow = Math.min(1, c.grow + dt * 2.5); const k = Math.max(0.001, c.grow); c.g.scale.setScalar(k < 1 ? ease(k) * 1.0 : 1); }
        const p = c.g.position, s = c.spot;
        if (c.state === 'hide') {
          // arada bir başını uzatıp geri çekilir
          c.peekT -= dt;
          if (c.peekT <= 0 && c.peek === 0) { c.peek = 0.0001; c.peekDur = c.peekLong ? 2.6 : 1.5; c.peekLong = false; SFX.peek(); }
          if (c.peek > 0) { c.peek += dt; const u = c.peek / c.peekDur, k = u < 0.25 ? ease(u / 0.25) : u > 0.75 ? ease((1 - u) / 0.25) : 1;
            p.lerpVectors(s.hide, s.peek, k); c.g.rotation.z = Math.sin(c.peek * 9) * 0.06 * k;
            if (u >= 1) { c.peek = 0; c.peekT = rnd(2.2, 5.5); p.copy(s.hide); c.g.rotation.z = 0; } }
        } else if (c.state === 'hop') {       // saklandığı yerden zıplar
          const k = Math.min(1, c.t / 0.5); p.lerpVectors(c.from, c.to, k); p.y += Math.sin(k * Math.PI) * s.hop; c.g.rotation.z = 0;
          turn(c, Math.atan2(c.to.x - c.from.x, c.to.z - c.from.z), Math.min(1, dt * 14));
          c.action.paused = false; c.action.timeScale = 2.4;
          if (k >= 1) { c.state = 'run'; p.y = 0; noise(0.05, 0.2, 500); }
        } else if (c.state === 'run') {       // koşarak öne gelir
          if (runAlong(c, dt, 3.4)) { c.state = 'sit'; c.t = 0; }
        } else if (c.state === 'sit') {       // sırada: yüzünü ekrana döner, sevinçle hafif zıplar
          turn(c, 0, Math.min(1, dt * 10));
          if (c.t < 0.3) { c.action.paused = false; c.action.timeScale = 1.2; } else { c.action.paused = true; }
          p.y = Math.abs(Math.sin(c.t * 5 + c.slot)) * (c.t < 1.2 ? 0.16 : busy ? 0.1 : 0.025);
        } else if (c.state === 'leave') {     // tur bitti: koşup çıkarlar
          if (c.t >= 0 && c.path.length) { p.y = 0; if (runAlong(c, dt, 4.6)) c.g.visible = false; }
        }
        c.mixer.update(dt);
      }
      for (const o of props) { const u = o.userData.prop; if (u.wig > 0) { u.wig = Math.max(0, u.wig - dt); const k = u.wig / 0.5; o.rotation.z = Math.sin(u.wig * 40) * 0.05 * k; o.scale.setScalar(u.base * (1 + Math.sin(k * Math.PI) * 0.04)); if (u.wig === 0) { o.rotation.z = 0; o.scale.setScalar(u.base); } } }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
};
