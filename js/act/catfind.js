/* =========================================================
   KEDİLERİ BUL (3B, Aşama 32–33)
   Üç mekân sırayla gelir: oturma odası, bahçe, çatı katı (ilk mekân rastgele). Her mekânda 5 kedi saklanır;
   kulakları, başı ya da kuyruğu görünür, arada bir başını uzatıp bakarlar. Kediye (ya da yakınına) dokununca
   kedi miyavlar, saklandığı yerden zıplar, KOŞARAK öne gelir ve EKRANA ATLAR (yüzü ekranı kaplar), sonra
   aşağı kayıp gider. Sayı sayılmaz. Hepsi bulununca kutlama ve başka mekân.
   Uzun süre bulunamazsa bir kedi miyavlayıp iyice başını çıkarır (ipucu).

   Bu bölüm "önce varlık" kuralıyla yapıldı (3b-web-oyun-gorsel-kalite + threejs-gelistirme becerileri):
   - Eşyalar ve zemin dokuları: Poly Haven (CC0), 512 px WebP'ye küçültülmüş GLB (assets/models, assets/tex)
   - Kedi: "Toon Cat FREE", Omabuarts Studio (CC-BY 4.0), yürüme animasyonlu (assets/models/cat.glb)
   - Işık: RoomEnvironment ortam yansıması + ACES ton eşleme + tek yumuşak gölge
   ========================================================= */
G.activities.catfind = () => {
  const id = G.newFlow();
  const root = G.screen('catfind3d', G.topbar(`${pic('🐈', 'title-ic')} Kedileri Bul <small>Find the Kitties</small>`) + `
    <div class="r3-wrap" id="cfWrap">
      <canvas id="cfc"></canvas>
      <div class="cf-count" id="cfCount"></div>
      <div class="cf-fade" id="cfFade"></div>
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
    AnimalSounds.preloadMeows();

    /* ---------- Varlıkları yükle (mekân mekân; sıradaki mekân arka planda hazırlanır) ---------- */
    const loader = new window.THREE_GLTFLoader();
    const modelP = {};
    const loadModel = (name) => modelP[name] || (modelP[name] = new Promise((res, rej) => loader.load(`assets/models/${name}.glb`, res, undefined, (e) => { delete modelP[name]; rej(e); })));
    const catG = await loadModel('cat');
    if (stopped || !G.alive(id)) return;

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
      bop: () => { tone(260, 150, 0.14, 'sine', 0.3); tone(900, 1500, 0.12, 'sine', 0.12, 0.03); },
      whoosh: () => noise(0.25, 0.25, 1400, 'bandpass'),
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

    /* ---------- Mekânlar: oturma odası, bahçe, çatı katı ---------- */
    const tl = new T.TextureLoader(), texCache = {};
    const tex = (file, rep, srgb) => { const k = file + rep; if (texCache[k]) return texCache[k]; const x = tl.load(`assets/tex/${file}.jpg`); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(rep, rep); x.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) x.colorSpace = T.SRGBColorSpace; return (texCache[k] = x); };
    function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    const WALL_Z = -2.25;
    const white = new T.MeshStandardMaterial({ color: 0xfbf6ee, roughness: 0.6, envMapIntensity: ENV });
    const V = (x, y, z) => new T.Vector3(x, y, z);
    let stage = null, props = [];
    const add = (m) => { stage.add(m); return m; };
    const box = (w, h, d, mat, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return add(m); };
    function floorOf(name, rep, extra = {}) {
      const mat = new T.MeshStandardMaterial(Object.assign({ map: tex(name + '_diff', rep, true), roughnessMap: tex(name + '_rough', rep, false), roughness: 0.95, envMapIntensity: ENV }, extra));
      const f = new T.Mesh(new T.PlaneGeometry(24, 24), mat); f.rotation.x = -Math.PI / 2; f.position.z = 3; f.receiveShadow = true; return add(f);
    }
    function place(name, x, z, rotY = 0, scale = 1, y = 0) {
      const o = window.THREE_SkeletonUtils.clone(models[name].scene); o.position.set(x, y, z); o.rotation.y = rotY; o.scale.setScalar(scale);
      o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material) m.material.envMapIntensity = ENV; } });
      o.userData.prop = { base: scale, wig: 0 };
      add(o); props.push(o); return o;
    }
    const skyTex = () => canvasTex(256, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6ec3ff'); g.addColorStop(1, '#d8f1ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff'; for (const [cx, cy, r] of [[60, 70, 22], [84, 62, 28], [110, 72, 20], [180, 110, 18], [200, 104, 22]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
      x.fillStyle = '#8fd16a'; x.beginPath(); x.ellipse(70, 270, 150, 70, 0, 0, 7); x.fill(); x.fillStyle = '#74c25a'; x.beginPath(); x.ellipse(220, 275, 120, 60, 0, 0, 7); x.fill();
      x.fillStyle = '#ffd93d'; x.beginPath(); x.arc(215, 40, 20, 0, 7); x.fill();
    });
    const frameArt = (x, y, w, h, draw) => {
      const f = new T.Mesh(new T.BoxGeometry(w + 0.1, h + 0.1, 0.05), new T.MeshStandardMaterial({ color: 0xc98a4b, roughness: 0.6, envMapIntensity: ENV })); f.position.set(x, y, WALL_Z + 0.03); f.castShadow = true; add(f);
      const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: canvasTex(128, 128, draw) })); p.position.set(x, y, WALL_Z + 0.06); add(p);
    };
    const paw = (x, w, h) => { x.fillStyle = '#fff3e0'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff8a5c'; x.beginPath(); x.ellipse(64, 80, 26, 22, 0, 0, 7); x.fill(); for (const [a, b] of [[34, 50], [54, 34], [76, 34], [96, 50]]) { x.beginPath(); x.ellipse(a, b, 10, 13, 0, 0, 7); x.fill(); } };
    const heart = (x, w, h) => { x.fillStyle = '#e9f4ff'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff5a7a'; x.beginPath(); x.moveTo(64, 104); x.bezierCurveTo(10, 66, 28, 22, 64, 48); x.bezierCurveTo(100, 22, 118, 66, 64, 104); x.fill(); };

    /* Saklanma yeri: hide = saklı konum, peek = başını uzattığı konum, ry = bakış yönü, exit = zıplayıp ineceği yer,
       hop = zıplama yüksekliği, grp = aynı gruptan tek kedi. y < 0 → kedinin altı zeminde kalır, yalnız başı görünür.
       Her mekânda orta koridor (x≈0,15) boş bırakılır: kediler oradan öne koşar. */
    const SCENES = {
      room: {
        bg: 0xf3e3cf, sun: 2.6, models: ['sofa_03', 'ArmChair_01', 'painted_wooden_cabinet', 'potted_plant_02', 'Ottoman_01', 'cardboard_box_01', 'wicker_basket_01', 'rubber_duck_toy'],
        build() {
          floorOf('laminate_floor_02', 5, { normalMap: tex('laminate_floor_02_nor', 5, false), roughness: 0.9 });
          const wall = add(new T.Mesh(new T.PlaneGeometry(24, 6), new T.MeshStandardMaterial({ color: 0xbfe0d2, roughness: 0.95, envMapIntensity: 0.2 }))); wall.position.set(0, 3, WALL_Z); wall.receiveShadow = true;
          box(24, 0.16, 0.05, white, 0, 0.08, WALL_Z + 0.03);
          const W = 1.7, H = 1.25, cy = 2.15;
          const glass = add(new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: skyTex() }))); glass.position.set(0, cy, WALL_Z + 0.02);
          const bar = (w, h, x, y) => box(w, h, 0.07, white, x, cy + y, WALL_Z + 0.05);
          bar(W + 0.16, 0.08, 0, H / 2); bar(W + 0.16, 0.08, 0, -H / 2); bar(0.08, H, -W / 2, 0); bar(0.08, H, W / 2, 0); bar(0.05, H, 0, 0); bar(W, 0.05, 0, 0);
          box(W + 0.3, 0.06, 0.2, white, 0, cy - H / 2 - 0.05, WALL_Z + 0.1);
          frameArt(-1.45, 2.2, 0.55, 0.55, paw); frameArt(1.45, 2.2, 0.55, 0.55, heart); frameArt(-3.4, 2.0, 0.7, 0.7, heart); frameArt(3.4, 2.0, 0.7, 0.7, paw);
          const rug = add(new T.Mesh(new T.CircleGeometry(1.7, 48), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.1, map: canvasTex(256, 256, (x) => {
            const cols = ['#ffb3c7', '#fff3e0', '#ffcf8a', '#fff3e0', '#9ad4f5']; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.beginPath(); x.arc(128, 128, 128 - i * 24, 0, 7); x.fill(); }
          }) }))); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.05, 0.012, 1.9); rug.receiveShadow = true;
          place('sofa_03', 0, -1.05);
          place('painted_wooden_cabinet', -1.32, 0.35, Math.PI / 2);
          place('potted_plant_02', 1.3, 0.35, 0.4, 1.55);
          place('ArmChair_01', -1.02, 1.55, 0.55, 1.05);
          place('Ottoman_01', 0.88, 1.5, -0.15);
          place('cardboard_box_01', -0.6, 2.75, 0.2, 2.0);
          place('wicker_basket_01', 1.02, 2.8, -0.1, 2.6);
          place('rubber_duck_toy', -1.55, 2.5, 0.9, 1.3);
        },
        spots: [
          { name: 'sofaL', grp: 'sofa', hide: V(-0.72, 0.36, -1.8), peek: V(-0.72, 0.8, -1.8), ry: 0, exit: V(-0.25, 0, -0.2), hop: 1.2 },
          { name: 'sofaR', grp: 'sofa', hide: V(0.3, 0.36, -1.8), peek: V(0.3, 0.8, -1.8), ry: 0, exit: V(0.2, 0, -0.2), hop: 1.2 },
          { name: 'cabinet', hide: V(-1.45, 1.19, 0.3), peek: V(-1.3, 1.19, 0.5), ry: 0.75, exit: V(-0.5, 0, 0.8), hop: 0.5 },
          { name: 'plant', hide: V(1.2, 0, -0.2), peek: V(0.8, 0, 0.0), ry: -0.5, exit: V(0.45, 0, 0.6), hop: 0.35 },
          { name: 'armchair', hide: V(-0.55, 0, 0.95), peek: V(-0.22, 0, 1.1), ry: 0.5, exit: V(0.0, 0, 1.6), hop: 0.35 },
          { name: 'ottoman', hide: V(0.9, 0.02, 0.92), peek: V(0.9, 0.42, 0.92), ry: 0, exit: V(0.2, 0, 2.0), hop: 0.85 },
          { name: 'box', hide: V(-0.6, 0.06, 2.7), peek: V(-0.6, 0.42, 2.7), ry: 0.2, exit: V(-0.25, 0, 3.5), hop: 0.8 },
          { name: 'basket', hide: V(1.02, 0.03, 2.8), peek: V(1.02, 0.2, 2.8), ry: -1.2, exit: V(0.7, 0, 3.5), hop: 0.55 }
        ]
      },
      garden: {
        bg: 0xa9dcff, sun: 3.1, models: ['painted_wooden_bench', 'wine_barrel_01', 'tree_stump_01', 'planter_box_01', 'wooden_crate_02', 'fern_02', 'watering_can_metal_01', 'wooden_bucket_01'],
        build() {
          floorOf('leafy_grass', 7, { roughness: 1, envMapIntensity: 0.15, color: new T.Color(0.72, 1.0, 0.5) });   // kuru yaprak dokusunu yeşile çek
          // uzakta tepeler ve gökyüzü
          const far = add(new T.Mesh(new T.PlaneGeometry(60, 16), new T.MeshBasicMaterial({ fog: false, map: canvasTex(512, 256, (x, w, h) => {
            const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fb8ff'); g.addColorStop(0.75, '#d6f0ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
            x.fillStyle = '#fff'; for (const [cx, cy, r] of [[70, 60, 20], [96, 52, 26], [124, 62, 19], [300, 90, 17], [322, 82, 23], [346, 92, 16], [440, 50, 18], [462, 44, 22]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
            x.fillStyle = '#ffe14d'; x.beginPath(); x.arc(400, 120, 22, 0, 7); x.fill();
            x.fillStyle = '#9bd97a'; for (const [cx, rx] of [[60, 150], [260, 190], [470, 160]]) { x.beginPath(); x.ellipse(cx, h + 20, rx, 95, 0, 0, 7); x.fill(); }
            x.fillStyle = '#7cc85e'; for (const [cx, rx] of [[160, 140], [380, 150]]) { x.beginPath(); x.ellipse(cx, h + 30, rx, 80, 0, 0, 7); x.fill(); }
          }) }))); far.position.set(0, 4.2, -9);
          // tahta çit
          const woodA = new T.MeshStandardMaterial({ color: 0xe9c79a, roughness: 0.85, envMapIntensity: ENV }), woodB = new T.MeshStandardMaterial({ color: 0xdcb684, roughness: 0.85, envMapIntensity: ENV });
          for (let i = -22; i <= 22; i++) { const h = 1.55 + (i % 2 ? 0.06 : 0); const m = box(0.3, h, 0.05, i % 2 ? woodA : woodB, i * 0.33, h / 2, WALL_Z); m.rotation.z = Math.sin(i * 7.3) * 0.012; }
          box(15, 0.1, 0.06, woodB, 0, 0.45, WALL_Z + 0.05); box(15, 0.1, 0.06, woodB, 0, 1.2, WALL_Z + 0.05);
          // çiçekler (kodla): çimenin üstünde küçük renkli noktalar
          const fl = [0xff7ac8, 0xffe14d, 0xffffff, 0xff8a5c, 0xb48cff];
          for (let i = 0; i < 46; i++) { const m = add(new T.Mesh(new T.SphereGeometry(0.045, 8, 6), new T.MeshStandardMaterial({ color: fl[i % 5], roughness: 0.7 }))); const x = rnd(-5.5, 5.5), z = rnd(-2, 5); m.position.set(Math.abs(x - 0.15) < 0.45 ? x + 1 : x, 0.05, z); m.scale.y = 0.6; }
          place('painted_wooden_bench', 0.1, -1.35, 0, 1.5);
          place('wine_barrel_01', -1.32, 0.3, 0.3, 1.1);
          place('tree_stump_01', 1.18, 0.35, 0.6, 0.95, 0.12);
          place('planter_box_01', -0.98, 1.6, 0.1, 1.6);
          place('wooden_crate_02', 1.02, 1.75, Math.PI / 2 + 0.1, 1.3);
          place('fern_02', 0.55, 2.55, 0, 1.0);
          place('wooden_bucket_01', -1.5, 2.75, 0.4, 1.2);
          place('watering_can_metal_01', -0.75, 2.95, 2.2, 2.2);
        },
        spots: [
          { name: 'benchL', grp: 'bench', hide: V(-0.45, 0.3, -1.85), peek: V(-0.45, 0.78, -1.85), ry: 0, exit: V(-0.15, 0, -0.5), hop: 1.3 },
          { name: 'benchR', grp: 'bench', hide: V(0.6, 0.3, -1.85), peek: V(0.6, 0.78, -1.85), ry: 0, exit: V(0.2, 0, -0.5), hop: 1.3 },
          { name: 'barrel', hide: V(-1.36, 0.96, 0.25), peek: V(-1.3, 0.96, 0.4), ry: 0.6, exit: V(-0.5, 0, 0.9), hop: 0.5 },
          { name: 'stump', hide: V(1.2, -0.12, -0.25), peek: V(1.2, 0.3, -0.25), ry: -0.2, exit: V(0.3, 0, 0.9), hop: 0.9 },
          { name: 'planter', hide: V(-0.98, -0.12, 1.15), peek: V(-0.98, 0.32, 1.15), ry: 0.15, exit: V(-0.1, 0, 1.9), hop: 0.9 },
          { name: 'crate', hide: V(1.02, -0.12, 1.25), peek: V(1.02, 0.3, 1.25), ry: -0.15, exit: V(0.25, 0, 2.2), hop: 0.9 },
          { name: 'fern', hide: V(1.05, -0.3, 2.95), peek: V(1.05, 0.0, 2.95), ry: -0.5, exit: V(0.5, 0, 3.6), hop: 0.5 },
          { name: 'bucket', hide: V(-1.5, -0.1, 2.3), peek: V(-1.15, -0.02, 2.45), ry: 0.5, exit: V(-0.5, 0, 3.4), hop: 0.5 }
        ]
      },
      attic: {
        bg: 0xe9d3b4, sun: 2.5, models: ['wooden_bookshelf_worn', 'WoodenTable_01', 'wine_barrel_01', 'wooden_crate_02', 'vintage_suitcase', 'cardboard_box_01', 'plastic_crate_02', 'wooden_bucket_01'],
        build() {
          floorOf('old_wood_floor', 5, { roughness: 0.95 });
          // tahta kaplama duvar + yuvarlak pencere
          const wall = add(new T.Mesh(new T.PlaneGeometry(24, 6), new T.MeshStandardMaterial({ roughness: 0.9, envMapIntensity: 0.15, map: (() => { const t = canvasTex(256, 256, (x, w, h) => {
            for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#d8a66c' : '#cf9a5f'; x.fillRect(0, i * 32, w, 32); x.fillStyle = 'rgba(90,50,20,.35)'; x.fillRect(0, i * 32, w, 2); for (let k = 0; k < 5; k++) { x.fillStyle = 'rgba(120,70,30,.12)'; x.fillRect(Math.random() * w, i * 32 + 4 + Math.random() * 24, 30 + Math.random() * 60, 2); } }
          }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 3); return t; })() }))); wall.position.set(0, 3, WALL_Z); wall.receiveShadow = true;
          const win = add(new T.Mesh(new T.CircleGeometry(0.62, 40), new T.MeshBasicMaterial({ map: skyTex() }))); win.position.set(0.9, 2.2, WALL_Z + 0.02);
          const ring = add(new T.Mesh(new T.TorusGeometry(0.64, 0.07, 10, 40), white)); ring.position.set(0.9, 2.2, WALL_Z + 0.05);
          box(1.3, 0.05, 0.07, white, 0.9, 2.2, WALL_Z + 0.05); box(0.05, 1.3, 0.07, white, 0.9, 2.2, WALL_Z + 0.05);
          const rug = add(new T.Mesh(new T.PlaneGeometry(2.6, 3.4), new T.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.1, map: canvasTex(128, 160, (x, w, h) => {
            x.fillStyle = '#b5453c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f3d9a4'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 3; x.strokeRect(24, 24, w - 48, h - 48);
            x.fillStyle = '#f3d9a4'; for (let i = 0; i < 3; i++) { x.save(); x.translate(w / 2, 46 + i * 34); x.rotate(Math.PI / 4); x.fillRect(-9, -9, 18, 18); x.restore(); }
          }) }))); rug.rotation.x = -Math.PI / 2; rug.position.set(0.05, 0.012, 1.7); rug.receiveShadow = true;
          place('wooden_bookshelf_worn', -0.95, -1.8, 0.05, 1.0);
          place('WoodenTable_01', 0.95, -1.0, 0, 1.0);
          place('wine_barrel_01', -1.36, 0.3, 0.5, 1.1);
          place('wooden_crate_02', 1.05, 0.95, Math.PI / 2, 1.3);
          place('vintage_suitcase', -0.95, 1.6, 0.15, 1.0);
          place('cardboard_box_01', 0.9, 2.75, -0.2, 2.0);
          place('plastic_crate_02', -0.8, 2.9, 0.1, 2.3);
          place('wooden_bucket_01', 1.65, -0.2, 0, 1.0);
        },
        spots: [
          { name: 'shelf', hide: V(-0.1, 0, -2.0), peek: V(0.12, 0, -1.75), ry: 0.5, exit: V(0.1, 0, -0.3), hop: 0.4 },
          { name: 'table', hide: V(1.0, -0.12, -1.55), peek: V(1.0, 0.3, -1.55), ry: -0.1, exit: V(0.25, 0, -0.2), hop: 1.0 },
          { name: 'barrel', hide: V(-1.4, 0.96, 0.25), peek: V(-1.33, 0.96, 0.4), ry: 0.6, exit: V(-0.5, 0, 0.9), hop: 0.5 },
          { name: 'crate', hide: V(1.05, -0.12, 0.45), peek: V(1.05, 0.3, 0.45), ry: -0.1, exit: V(0.25, 0, 1.5), hop: 0.9 },
          { name: 'suitcase', hide: V(-0.95, -0.1, 1.25), peek: V(-0.95, 0.32, 1.25), ry: 0.15, exit: V(-0.1, 0, 2.1), hop: 0.9 },
          { name: 'box', hide: V(0.9, 0.06, 2.7), peek: V(0.9, 0.42, 2.7), ry: -0.2, exit: V(0.5, 0, 3.5), hop: 0.8 },
          { name: 'pcrate', hide: V(-0.8, 0.08, 2.9), peek: V(-0.8, 0.3, 2.9), ry: 1.2, exit: V(-0.4, 0, 3.6), hop: 0.6 }
        ]
      }
    };
    const ORDER = G.shuffle(['room', 'garden', 'attic']);
    let models = {}, sceneIdx = -1, cur = null;
    async function loadScene(key) { const sc = SCENES[key]; const gs = await Promise.all(sc.models.map(loadModel)); sc.models.forEach((n, i) => { models[n] = gs[i]; }); }
    async function enterScene(key) {
      await loadScene(key);
      if (stage) scene.remove(stage);
      stage = new T.Group(); props = []; scene.add(stage);
      cur = SCENES[key]; scene.background = new T.Color(cur.bg); sun.intensity = cur.sun;
      cur.build();
      loadScene(ORDER[(sceneIdx + 1) % ORDER.length]).catch(() => {});   // sıradaki mekânı şimdiden indir
    }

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

    let cats = [], round = 0, found = 0, lastFoundAt = performance.now(), busy = false;


    function newRound() {
      round++; found = 0; busy = false; lastFoundAt = performance.now();
      for (const c of cats) { scene.remove(c.g); c.g.traverse(m => { if (m.isMesh) m.material.dispose(); }); }
      cats = [];
      // 5 yer seç (aynı gruptan tek kedi); her turda farklı düzen ve renkler
      let pool = [];
      for (const sp of G.shuffle(cur.spots.slice())) if (!sp.grp || !pool.some(q => q.grp === sp.grp)) pool.push(sp);
      if (window.__cfSpots) pool = window.__cfSpots.map(n => cur.spots.find(q => q.name === n)).filter(Boolean);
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
      c.state = 'hop'; c.t = 0; c.from = c.g.position.clone(); c.to = c.spot.exit.clone();
      // yol: çıkış → orta koridor → önde zıplama noktası; oradan ekrana atlar
      const leapFrom = V(rnd(-0.3, 0.45), 0, 3.35);
      c.path = c.to.z < 3.0 ? [V(0.15, 0, Math.max(c.to.z + 0.4, 1.2)), leapFrom] : [V(c.to.x * 0.6, 0, c.to.z + 0.25)];
      SFX.found(k); SFX.hop(); burstScreen(c);
      updateCount();
      enqueue(() => AnimalSounds.randomMeow());
    }
    async function endRound() {      // bütün kediler ekrana atlayıp gitti: kutlama, sonra başka mekân
      busy = true; const r0 = round;
      await G.wait(350);
      if (stopped || r0 !== round) return;
      await Promise.race([G.celebrate(), G.wait(4200)]);
      if (stopped || r0 !== round) return;
      const fade = $('#cfFade'); fade.classList.add('on');
      await G.wait(380);
      if (stopped) return;
      sceneIdx = (sceneIdx + 1) % ORDER.length;
      try { await enterScene(ORDER[sceneIdx]); } catch (e) { /* internet yoksa aynı mekânda devam */ }
      if (stopped) return;
      resize(); newRound();
      fade.classList.remove('on');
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
    const KEY_P = [V(-1.95, 0, -2.2), V(1.95, 0, -2.2), V(-1.8, 2.85, -2.2), V(1.8, 2.85, -2.2), V(-1.6, 0, 4.0), V(1.6, 0, 4.0)];
    const KEY_L = [V(-1.95, 0, -2.2), V(1.95, 0, -2.2), V(-1.8, 1.9, -2.2), V(1.8, 1.9, -2.2), V(-1.6, 0, 4.0), V(1.6, 0, 4.0)];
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
    window.addEventListener('resize', resize);
    G.onLeave(() => {
      window.removeEventListener('resize', resize);
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); } });
      envRT.dispose(); pmrem.dispose(); renderer.dispose();
    });

    sceneIdx = 0; if (window.__cfScene) ORDER.unshift(window.__cfScene);
    await enterScene(ORDER[0]);
    if (stopped || !G.alive(id)) return;
    resize();
    const load = $('#cfLoad'); if (load) load.remove();
    newRound();
    if (window.__cfTest) window.__cf = { get cats() { return cats; }, find, get found() { return found; }, get round() { return round; }, get scene() { return ORDER[sceneIdx]; }, camera };

    /* ---------- Döngü ---------- */
    const ease = (x) => x * x * (3 - 2 * x);
    const fwd = new T.Vector3(), camUp = new T.Vector3(), camRight = new T.Vector3();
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
          if (runAlong(c, dt, 3.6)) {           // ekrana atla
            c.state = 'leap'; c.t = 0; c.from = p.clone(); c.q0 = c.g.quaternion.clone(); SFX.whoosh(); SFX.hop();
            camera.getWorldDirection(fwd); camUp.set(0, 1, 0).applyQuaternion(camera.quaternion); camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
            c.to = camera.position.clone().addScaledVector(fwd, 1.75).addScaledVector(camUp, -0.5).addScaledVector(camRight, rnd(-0.06, 0.06));
          }
        } else if (c.state === 'leap') {      // ekrana doğru atlar: yüzü kameraya döner
          const k = Math.min(1, c.t / 0.5), e = ease(k);
          p.lerpVectors(c.from, c.to, e).addScaledVector(camUp, Math.sin(k * Math.PI) * 0.35);
          c.g.quaternion.slerpQuaternions(c.q0, camera.quaternion, e);
          c.action.paused = false; c.action.timeScale = 2.6;
          if (k >= 1) { c.state = 'stick'; c.t = 0; SFX.bop(); c.roll = rnd(-0.25, 0.25); }
        } else if (c.state === 'stick') {     // ekranda: sevinçle sallanır
          p.copy(c.to).addScaledVector(camUp, Math.abs(Math.sin(c.t * 9)) * 0.05);
          c.g.quaternion.copy(camera.quaternion); c.g.rotateZ(Math.sin(c.t * 10) * 0.12 + c.roll * Math.min(1, c.t * 3));
          c.action.timeScale = 1.4;
          if (c.t > 0.75) { c.state = 'drop'; c.t = 0; }
        } else if (c.state === 'drop') {      // aşağı kayıp gider
          const k = c.t / 0.45; p.copy(c.to).addScaledVector(camUp, -k * k * 1.7);
          if (k >= 1) { c.state = 'gone'; c.g.visible = false; }
        }
        c.mixer.update(dt);
      }
      if (!busy && found >= N && cats.length && cats.every(c => c.state === 'gone')) endRound();
      for (const o of props) { const u = o.userData.prop; if (u.wig > 0) { u.wig = Math.max(0, u.wig - dt); const k = u.wig / 0.5; o.rotation.z = Math.sin(u.wig * 40) * 0.05 * k; o.scale.setScalar(u.base * (1 + Math.sin(k * Math.PI) * 0.04)); if (u.wig === 0) { o.rotation.z = 0; o.scale.setScalar(u.base); } } }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
};
