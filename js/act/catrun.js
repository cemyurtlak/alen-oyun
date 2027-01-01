/* =========================================================
   KEDİ KOŞUSU (3B, Aşama 36 — eskiden koşan fotoğraflardı)
   Çimenlik bir patikada 3B kediler uzaktan KOŞARAK gelir (gerçek koşu animasyonu, farklı renkler), yaklaşınca
   ekrana atlar, camda pati izi bırakır ve aşağı kayar. Kediye dokununca hemen atlar, miyavlar ve sayılır (1–10);
   10'da kutlama. Boş yere dokununca yeni kedi gelir. Kendiliğinden atlayan kediler de miyavlar.
   Varlıklar Kedileri Bul ile ortak: cat.glb (Toon Cat FREE, Omabuarts, CC-BY 4.0), Poly Haven eşyaları ve çim.
   ========================================================= */
G.activities.catrun = () => {
  const id = G.newFlow();
  const root = G.screen('catrun3d', G.topbar(`${pic('😸', 'title-ic')} Kedi Koşusu <small>Kitty Run</small>`,
    `<div class="counter" id="cnt"><b>0</b>${pic('🐱')}</div>`) + `
    <div class="r3-wrap" id="crWrap">
      <canvas id="crc"></canvas>
      <div class="glass" id="glass"></div>
      <div class="pg-loading" id="crLoad">${pic('😸')}<span>Yükleniyor…</span></div>
    </div>`);
  G.bindHome(root);
  let stopped = false;
  G.onLeave(() => { stopped = true; });
  const fail = (e) => { if (window.console) console.error(e); const l = document.getElementById('crLoad'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>'; };
  G.loadGLTF().then(() => { if (!stopped && G.alive(id)) start().catch(fail); }, fail);

  async function start() {
    const T = window.THREE;
    const $ = (s) => root.querySelector(s);
    const wrap = $('#crWrap'), canvas = $('#crc'), glass = $('#glass');
    const rnd = (a, b) => a + Math.random() * (b - a);
    const V = (x, y, z) => new T.Vector3(x, y, z);
    AnimalSounds.preloadMeows();
    Speech.preload(COUNT_TR.map(n => [n + '!', 'tr-TR']).concat(COUNT_EN.map(n => [n + '!', 'en-US'])));

    const loader = new window.THREE_GLTFLoader();
    const load = (name) => new Promise((res, rej) => loader.load(`assets/models/${name}.glb`, res, undefined, rej));
    const DECO = ['fern_02', 'tree_stump_01', 'wine_barrel_01', 'planter_box_01', 'wooden_bucket_01', 'painted_wooden_bench'];
    const [catG, ...decoG] = await Promise.all([load('cat'), ...DECO.map(load)]);
    if (stopped || !G.alive(id)) return;
    const deco = {}; DECO.forEach((n, i) => { deco[n] = decoG[i].scene; });

    /* ---------- Sesler ---------- */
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
    const SFX = { hop: () => tone(320, 760, 0.16, 'sine', 0.2), whoosh: () => noise(0.25, 0.22, 1400, 'bandpass'), bop: () => { tone(260, 150, 0.14, 'sine', 0.28); tone(900, 1500, 0.12, 'sine', 0.1, 0.03); } };

    /* ---------- Sahne: çimenlik patika ---------- */
    const touch = matchMedia('(pointer: coarse)').matches;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    let pr = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 1.75);
    renderer.setPixelRatio(pr);
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.background = new T.Color(0xa9dcff);
    scene.fog = new T.Fog(0xcfeaff, 26, 60);
    const pmrem = new T.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new window.THREE_RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    const ENV = 0.5;
    const camera = new T.PerspectiveCamera(50, 1, 0.1, 90);
    scene.add(new T.HemisphereLight(0xfff8ea, 0x7fae62, 0.85));
    const sun = new T.DirectionalLight(0xfff1dc, 3.0);
    sun.position.set(-5, 9, 6); sun.target.position.set(0, 0, -5);
    sun.castShadow = true; sun.shadow.mapSize.set(touch ? 1024 : 2048, touch ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 14, bottom: -8, near: 1, far: 34 });
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
    scene.add(sun, sun.target);
    function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    const tl = new T.TextureLoader();
    const gtex = (suf, srgb) => { const x = tl.load(`assets/tex/leafy_grass_${suf}.jpg`); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(14, 14); x.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) x.colorSpace = T.SRGBColorSpace; return x; };
    const ground = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ map: gtex('diff', true), roughnessMap: gtex('rough', false), roughness: 1, envMapIntensity: 0.15, color: new T.Color(0.72, 1.0, 0.5) }));
    ground.rotation.x = -Math.PI / 2; ground.position.z = -25; ground.receiveShadow = true; scene.add(ground);
    // toprak patika (kenarları çimene karışır)
    const path = new T.Mesh(new T.PlaneGeometry(3.6, 70), new T.MeshStandardMaterial({ transparent: true, roughness: 1, envMapIntensity: 0.1, map: canvasTex(128, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(222,190,140,0)'); g.addColorStop(0.18, 'rgba(222,190,140,1)'); g.addColorStop(0.82, 'rgba(222,190,140,1)'); g.addColorStop(1, 'rgba(222,190,140,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${150 + Math.random() * 50},${115 + Math.random() * 40},${70 + Math.random() * 30},.25)`; x.fillRect(22 + Math.random() * 84, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); }
    }) }));
    path.material.map.wrapT = T.RepeatWrapping; path.material.map.repeat.set(1, 6);
    path.rotation.x = -Math.PI / 2; path.position.set(0, 0.012, -26); path.receiveShadow = true; scene.add(path);
    // uzakta tepeler ve gökyüzü
    const far = new T.Mesh(new T.PlaneGeometry(130, 34), new T.MeshBasicMaterial({ fog: false, map: canvasTex(512, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5fb8ff'); g.addColorStop(0.7, '#d6f0ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff'; for (const [cx, cy, r] of [[70, 70, 18], [94, 62, 24], [120, 72, 17], [300, 96, 15], [320, 88, 21], [344, 98, 14], [440, 60, 16], [462, 54, 20]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
      x.fillStyle = '#ffe14d'; x.beginPath(); x.arc(396, 128, 18, 0, 7); x.fill();
      x.fillStyle = '#9bd97a'; for (const [cx, rx] of [[60, 150], [260, 190], [470, 160]]) { x.beginPath(); x.ellipse(cx, h + 30, rx, 90, 0, 0, 7); x.fill(); }
      x.fillStyle = '#7cc85e'; for (const [cx, rx] of [[160, 140], [380, 150]]) { x.beginPath(); x.ellipse(cx, h + 40, rx, 75, 0, 0, 7); x.fill(); }
    }) }));
    far.position.set(0, 14.5, -58); scene.add(far);
    // patika boyunca tahta çit (iki yanda), çiçekler ve eşyalar
    const woodA = new T.MeshStandardMaterial({ color: 0xe9c79a, roughness: 0.85, envMapIntensity: ENV });
    const postG = new T.BoxGeometry(0.14, 0.9, 0.14), railG = new T.BoxGeometry(0.07, 0.1, 2.5);
    const posts = new T.InstancedMesh(postG, woodA, 52), rails = new T.InstancedMesh(railG, woodA, 104), mtx = new T.Matrix4();
    let pi = 0, ri = 0;
    for (const sx of [-1, 1]) for (let k = 0; k < 26; k++) { const z = 4 - k * 2.5; mtx.makeTranslation(sx * 2.7, 0.45, z); posts.setMatrixAt(pi++, mtx); for (const y of [0.35, 0.72]) { mtx.makeTranslation(sx * 2.7, y, z - 1.25); rails.setMatrixAt(ri++, mtx); } }
    posts.castShadow = rails.castShadow = true; scene.add(posts, rails);
    const fl = [0xff7ac8, 0xffe14d, 0xffffff, 0xff8a5c, 0xb48cff], flG = new T.SphereGeometry(0.06, 8, 6);
    for (let i = 0; i < 70; i++) { const m = new T.Mesh(flG, new T.MeshStandardMaterial({ color: fl[i % 5], roughness: 0.7 })); const sx = Math.random() < 0.5 ? -1 : 1; m.position.set(sx * rnd(2.4, 9), 0.06, rnd(-40, 5)); m.scale.y = 0.6; scene.add(m); }
    function place(name, x, z, rotY = 0, scale = 1, y = 0) {
      const o = window.THREE_SkeletonUtils.clone(deco[name]); o.position.set(x, y, z); o.rotation.y = rotY; o.scale.setScalar(scale);
      o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material) m.material.envMapIntensity = ENV; } });
      scene.add(o);
    }
    place('fern_02', -3.6, 1.2, 0.3, 1.0); place('fern_02', 2.9, -2.5, 2.0, 1.1); place('fern_02', -4.4, -6, 1.0, 1.2); place('fern_02', 3.2, -10, 0, 1.2); place('fern_02', -4.2, -15, 2.5, 1.3);
    place('tree_stump_01', 3.9, 0.6, 0.6, 0.9, 0.12); place('tree_stump_01', -4.6, -10, 2.1, 1.2, 0.14);
    place('wine_barrel_01', -3.5, -1.6, 0.3, 1.1); place('wooden_bucket_01', -3.3, -0.4, 0.5, 1.2);
    place('planter_box_01', 3.7, -5, 0.2, 1.7); place('painted_wooden_bench', 3.8, -8, -Math.PI / 2, 1.4); place('painted_wooden_bench', -3.9, -19, Math.PI / 2, 1.4);
    place('wine_barrel_01', 3.6, -14, 1.3, 1.1);

    /* ---------- Kediler ---------- */
    const CAT_S = 0.0019, walkClip = catG.animations[0];
    const COATS = [null, (h, s, l) => [215, s * 0.12, l * 0.95], (h, s, l) => [230, s * 0.15, l * 0.36], (h, s, l) => [35, s * 0.18, 0.62 + l * 0.38], (h, s, l) => [24, s * 0.62, l * 0.58], (h, s, l) => [40, s * 0.55, 0.38 + l * 0.6]];
    let srcMap = null; catG.scene.traverse(m => { if (m.isMesh && m.material.map) srcMap = m.material.map; });
    function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
    function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
    const coatTex = COATS.map((f) => {       // palet dokusundaki turuncu tonlar hedef renge çevrilir
      if (!f || !srcMap || !srcMap.image) return srcMap;
      const img = srcMap.image, c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) { const [h, s, l] = rgb2hsl(p[i], p[i + 1], p[i + 2]); if (h >= 8 && h <= 58 && s > 0.22) { const [r, g, b] = hsl2rgb(...f(h, s, l).map((v, k) => k ? Math.max(0, Math.min(1, v)) : v)); p[i] = r; p[i + 1] = g; p[i + 2] = b; } }
      x.putImageData(d, 0, 0);
      const t = new T.CanvasTexture(c); t.colorSpace = srcMap.colorSpace; t.flipY = srcMap.flipY; t.wrapS = srcMap.wrapS; t.wrapT = srcMap.wrapT; t.magFilter = srcMap.magFilter; t.minFilter = srcMap.minFilter; t.generateMipmaps = srcMap.generateMipmaps;
      return t;
    });
    const cats = [];
    let count = 0, nextSpawn = 0.5, lastCoat = -1;
    const Z0 = -24, Z_LEAP = 2.2;
    function spawn() {
      let ci; do { ci = Math.floor(Math.random() * COATS.length); } while (ci === lastCoat); lastCoat = ci;
      const g = new T.Group(), inner = window.THREE_SkeletonUtils.clone(catG.scene); inner.scale.setScalar(CAT_S); g.add(inner);
      inner.traverse(m => { if (m.isMesh) { m.frustumCulled = false; m.castShadow = true; m.material = m.material.clone(); m.material.map = coatTex[ci]; m.material.envMapIntensity = ENV; } });
      const mixer = new T.AnimationMixer(inner), action = mixer.clipAction(walkClip); action.play(); mixer.setTime(Math.random());
      const size = rnd(1.05, 1.35), speed = rnd(4.0, 6.0);
      g.scale.setScalar(size);
      const c = { g, mixer, action, state: 'run', t: 0, x0: rnd(-1.1, 1.1), x1: rnd(-0.8, 0.8), w: rnd(0.2, 0.45), ph: rnd(0, 6), speed, size };
      g.position.set(c.x0, 0, Z0); action.timeScale = speed / 1.5;
      scene.add(g); cats.push(c);
    }
    function removeCat(c) { scene.remove(c.g); c.g.traverse(m => { if (m.isMesh) m.material.dispose(); }); cats.splice(cats.indexOf(c), 1); }

    /* Ses kuyruğu: miyav → sayı sırayla çalar, üst üste binmez (en çok 6 iş) */
    let queue = Promise.resolve(), pending = 0;
    function enqueue(job) {
      if (pending >= 6) return false;
      pending++;
      queue = queue.then(async () => { try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ } pending--; });
      return true;
    }
    enqueue(() => Speech.seq(G.both('Kediler geliyor!', 'Here come the kitties!')));

    const fwd = new T.Vector3(), camUp = new T.Vector3(), camRight = new T.Vector3(), tmp = new T.Vector3();
    function startLeap(c, tapped) {
      if (c.state !== 'run') return;
      c.state = 'leap'; c.t = 0; c.from = c.g.position.clone(); c.q0 = c.g.quaternion.clone();
      camera.getWorldDirection(fwd); camUp.set(0, 1, 0).applyQuaternion(camera.quaternion); camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
      c.to = camera.position.clone().addScaledVector(fwd, 1.7).addScaledVector(camUp, -0.5 * c.size).addScaledVector(camRight, rnd(-0.12, 0.12));
      c.dur = Math.max(0.42, Math.min(0.8, c.from.distanceTo(c.to) / 14));
      SFX.whoosh(); SFX.hop();
      if (!tapped) { if (pending <= 1) enqueue(() => AnimalSounds.randomMeow()); return; }
      const n = count + 1 > 10 ? 1 : count + 1;
      if (!enqueue(async () => {
        await AnimalSounds.randomMeow();
        if (!G.alive(id)) return;
        await Speech.seq(G.both(COUNT_TR[n - 1] + '!', COUNT_EN[n - 1] + '!'));
        if (n === 10 && G.alive(id)) await G.celebrate({ big: true, extra: G.both('On kedi!', 'Ten kitties!') });
      })) return;
      count = n;
      const cnt = $('#cnt b'); if (cnt) { cnt.textContent = count; G.anim($('#cnt'), 'boom'); }
    }
    function pawPrints() {        // camda pati izleri
      const r = glass.getBoundingClientRect(), x = r.width * rnd(0.35, 0.65);
      for (let i = 0; i < 4; i++) {
        const p = document.createElement('div'); p.className = 'pawprint'; p.innerHTML = pic('🐾');
        p.style.left = (x + rnd(-130, 130)) + 'px'; p.style.top = (r.height * 0.5 + rnd(-130, 130)) + 'px';
        p.style.setProperty('--r', rnd(-30, 30) + 'deg'); p.style.animationDelay = (0.05 + i * 0.12) + 's';
        glass.appendChild(p); setTimeout(() => p.remove(), 2600);
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rc = canvas.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      let best = null, bd = 1e9;
      for (const c of cats) if (c.state === 'run') {
        tmp.set(c.g.position.x, 0.35 * c.size, c.g.position.z).project(camera);
        const sx = (tmp.x + 1) / 2 * rc.width, sy = (1 - tmp.y) / 2 * rc.height;
        const dist = camera.position.distanceTo(c.g.position), rad = Math.max(56, rc.height * 0.9 / dist);   // yakın kedi büyük görünür → dokunma alanı da büyür
        const d = Math.hypot(sx - px, sy - py) / rad;
        if (d < 1 && d < bd) { bd = d; best = c; }
      }
      if (best) startLeap(best, true);
      else if (cats.length < 6) spawn();
    });

    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = h > w ? 52 : 40; camera.updateProjectionMatrix();
      camera.position.set(0, 1.25, 5.6); camera.lookAt(0, 0.95, -6);
    }
    resize();
    window.addEventListener('resize', resize);
    G.onLeave(() => {
      window.removeEventListener('resize', resize);
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); } });
      envRT.dispose(); pmrem.dispose(); renderer.dispose();
    });
    const ld = $('#crLoad'); if (ld) ld.remove();
    if (window.__crTest) window.__cr = { cats, startLeap, spawn, get count() { return count; } };

    const ease = (x) => x * x * (3 - 2 * x);
    let last = performance.now(), slowT = 0, frames = 0, fpsT = 0;
    function frame(now) {
      if (stopped) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      frames++; fpsT += dt; if (fpsT >= 0.5) { const fps = frames / fpsT; frames = 0; fpsT = 0; slowT = fps < 27 ? slowT + 0.5 : 0;
        if (slowT >= 2.5) { slowT = 0; if (pr > 1) { pr = 1; renderer.setPixelRatio(1); resize(); } else if (renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); }); } } }
      nextSpawn -= dt;
      if (nextSpawn <= 0 && cats.length < 4) { spawn(); nextSpawn = rnd(1.1, 2.6); }
      for (let i = cats.length - 1; i >= 0; i--) {
        const c = cats[i], p = c.g.position; c.t += dt;
        if (c.state === 'run') {              // patikada koşar: hafifçe sağa sola kıvrılır, yönüne bakar
          const z = p.z + c.speed * dt, k = (z - Z0) / (Z_LEAP - Z0);
          const x = c.x0 + (c.x1 - c.x0) * k + Math.sin(k * 9 + c.ph) * c.w;
          c.g.rotation.y = Math.atan2(x - p.x, z - p.z); p.x = x; p.z = z;
          p.y = Math.abs(Math.sin(c.t * c.speed * 2.1 + c.ph)) * 0.05;          // koşu sekmesi
          if (z >= Z_LEAP) startLeap(c, false);
        } else if (c.state === 'leap') {      // ekrana atlar, yüzü kameraya döner
          const k = Math.min(1, c.t / c.dur), e = ease(k);
          p.lerpVectors(c.from, c.to, e).addScaledVector(camUp, Math.sin(k * Math.PI) * 0.4);
          c.g.quaternion.slerpQuaternions(c.q0, camera.quaternion, Math.min(1, e * 1.4));
          c.action.timeScale = 2.6;
          if (k >= 1) { c.state = 'stick'; c.t = 0; c.roll = rnd(-0.25, 0.25); SFX.bop(); pawPrints(); }
        } else if (c.state === 'stick') {     // camda: sevinçle sallanır
          p.copy(c.to).addScaledVector(camUp, Math.abs(Math.sin(c.t * 9)) * 0.05);
          c.g.quaternion.copy(camera.quaternion); c.g.rotateZ(Math.sin(c.t * 10) * 0.12 + c.roll * Math.min(1, c.t * 3));
          c.action.timeScale = 1.4;
          if (c.t > 0.7) { c.state = 'drop'; c.t = 0; }
        } else if (c.state === 'drop') {      // aşağı kayıp gider
          const k = c.t / 0.45; p.copy(c.to).addScaledVector(camUp, -k * k * 1.8);
          if (k >= 1) { removeCat(c); continue; }
        }
        c.mixer.update(dt);
      }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
};
