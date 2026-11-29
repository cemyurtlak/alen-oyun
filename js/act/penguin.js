/* =========================================================
   PENGUEN KAYIYOR — karlı 3B pist (Three.js, yalnızca bu oyun açılınca yüklenir)
   1) Penguen lastik kızağıyla sapanın ipine yaslanır: ekranı AŞAĞI ÇEK ve BIRAK → fırlar.
      Ne kadar çok çekilirse o kadar hızlı başlar.
   2) Kar pistinde kayar. Ekranın SOLUNA / SAĞINA basılı tutunca yavaşça o yöne kayar
      (alttaki büyük oklar da aynı işi yapar). Kayalara, kardan adamlara, kütüklere çarpmamaya çalış:
      çarparsa "boing!" diye seker, döner ve yavaşlar — oyun bitmez (2 yaş dostu).
   3) Mavi buz rampalarından ZIPLAR, havada süzülür ve TAKLA atar, "vuuu!" diye iner.
   4) Yoldaki balıkları toplar (ding!). Sonda bayraklı bitiş kapısı, konfeti ve kutlama.
   Sesler: oyunun kendi efektleri (yay, kayma hışırtısı, zıplama, iniş, çarpma, ding) + gerçek penguen sesi
   + Piku kayıtları. Arkada oyunun neşeli müziği kısık çalar.
   ========================================================= */
G.activities.penguin = () => {
  const id = G.newFlow();
  const root = G.screen('pengu', G.topbar(`${pic('🐧', 'title-ic')} Penguen Kayıyor <small>Penguin Slide</small>`) + `
    <div class="pg-wrap" id="pgWrap">
      <canvas id="pgc"></canvas>
      <div class="pg-hud">
        <div class="pg-prog"><div class="pg-bar"><i id="pgBar"></i></div><b id="pgPct">0%</b></div>
        <div class="pg-fish">${pic('🐟')}<b id="pgFish">0</b></div>
      </div>
      <div class="pg-hint" id="pgHint"><div class="pg-hand">${pic('👆')}</div><div class="pg-arrow">⬇</div></div>
      <button class="pg-btn left" id="pgL" aria-label="Sol">◀</button>
      <button class="pg-btn right" id="pgR" aria-label="Sağ">▶</button>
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

  loadThree().then(() => { if (!stopped && G.alive(id)) start(); })
    .catch(() => { const l = document.getElementById('pgLoad'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>'; });

  function start() {
    const T = window.THREE;
    const $ = (s) => root.querySelector(s);
    const wrap = $('#pgWrap'), canvas = $('#pgc');
    $('#pgLoad').remove();

    /* ---------- Sesler (oyunun kendi efektleri) ---------- */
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
      whoosh: () => noiseBurst(0.5, 0.2, 1200)
    };
    // Kayarken sürekli kar hışırtısı (hıza göre ses)
    let slideG = null;
    if (ac) {
      const len = ac.sampleRate * 2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.6;
      slideG = ac.createGain(); slideG.gain.value = 0;
      s.connect(f).connect(slideG).connect(out); s.start();
      G.onLeave(() => { try { s.stop(); } catch (e) { /* yoksay */ } });
    }
    const setSlide = (v) => { if (slideG) slideG.gain.setTargetAtTime(v, ac.currentTime, 0.08); };

    /* ---------- Sahne ---------- */
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    const scene = new T.Scene();
    scene.fog = new T.Fog(0xd7ecff, 45, 150);
    const camera = new T.PerspectiveCamera(58, 1, 0.1, 400);
    scene.add(new T.HemisphereLight(0xffffff, 0xc4dcff, 2.3));
    const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(6, 12, 6); scene.add(sun);

    const M = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o });
    const mat = {
      snow: M(0xf6fbff), snow2: M(0xe6f2ff), track: M(0xdcecff), ice: M(0x8fd3ff, { transparent: true, opacity: 0.92 }),
      iceDark: M(0x5fb6f0), trunk: M(0x7a4a26), pine: M(0x2f8a52), pine2: M(0x247445), rock: M(0x9aa6b4), rock2: M(0xa9b7c9),
      black: M(0x1d2129), white: M(0xffffff), orange: M(0xff9a1f), yellow: M(0xffc21a), red: M(0xe8412f), blue: M(0x3d8bff),
      wood: M(0x9b6638), roof: M(0xb5523b), rope: M(0xcfa36a), metal: M(0x9aa4ad), carrot: M(0xff7a1a), pink: M(0xff6fa8)
    };

    const L = 560;          // pist uzunluğu
    const HALF = 5.4;       // pistin yarı genişliği (penguen burada kalır)

    // Zemin
    const ground = new T.Mesh(new T.PlaneGeometry(140, L + 260), mat.snow);
    ground.rotation.x = -Math.PI / 2; ground.position.z = -L / 2 + 40; scene.add(ground);
    const lane = new T.Mesh(new T.PlaneGeometry(HALF * 2 + 1.6, L + 60), mat.track);
    lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.01, -L / 2 + 10); scene.add(lane);

    // Çit (pistin iki yanı)
    const postG = new T.CylinderGeometry(0.09, 0.09, 1.1, 6), railG = new T.BoxGeometry(0.08, 0.08, 4);
    const posts = new T.InstancedMesh(postG, mat.wood, 2 * Math.ceil(L / 4) + 4);
    const rails = new T.InstancedMesh(railG, mat.wood, 2 * Math.ceil(L / 4) + 4);
    { const m = new T.Matrix4(); let k = 0;
      for (let z = 4; z > -L - 10; z -= 4) for (const sx of [-1, 1]) {
        m.makeTranslation(sx * (HALF + 1.6), 0.55, z); posts.setMatrixAt(k, m);
        m.makeTranslation(sx * (HALF + 1.6), 0.85, z - 2); rails.setMatrixAt(k, m); k++;
      }
      posts.count = rails.count = k; }
    scene.add(posts, rails);

    // Çam ağaçları (karlı) — çok sayıda olduğu için instanced
    const treeSpots = [];
    for (let z = 10; z > -L - 60; z -= 5 + Math.random() * 4) {
      for (const sx of [-1, 1]) {
        const n = 1 + (Math.random() < 0.6 ? 1 : 0);
        for (let i = 0; i < n; i++) treeSpots.push([sx * (HALF + 3 + Math.random() * 14), z + Math.random() * 3, 0.8 + Math.random() * 0.7]);
      }
    }
    const tParts = [
      [new T.CylinderGeometry(0.18, 0.25, 1.2, 6), mat.trunk, 0.6, 1],
      [new T.ConeGeometry(1.5, 2.0, 7), mat.pine2, 1.8, 1],
      [new T.ConeGeometry(1.2, 1.7, 7), mat.pine, 2.9, 1],
      [new T.ConeGeometry(0.85, 1.4, 7), mat.pine, 3.9, 1],
      [new T.ConeGeometry(0.95, 0.55, 7), mat.white, 2.7, 1],
      [new T.ConeGeometry(0.7, 0.5, 7), mat.white, 3.7, 1],
      [new T.ConeGeometry(0.45, 0.55, 7), mat.white, 4.5, 1]
    ];
    { const m = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), p = new T.Vector3();
      tParts.forEach(([g, mt, y]) => {
        const im = new T.InstancedMesh(g, mt, treeSpots.length);
        treeSpots.forEach(([x, z, s], i) => {
          q.setFromAxisAngle(new T.Vector3(0, 1, 0), (x * 7 + z) % 6.28);
          sc.set(s, s, s); p.set(x, y * s, z); m.compose(p, q, sc); im.setMatrixAt(i, m);
        });
        scene.add(im);
      }); }

    // Uzak dağlar
    const mtnG = new T.ConeGeometry(1, 1, 5), capG = new T.ConeGeometry(1, 1, 5);
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, x = side * (30 + Math.random() * 45), z = -40 - Math.random() * (L + 80);
      const h = 22 + Math.random() * 30, r = 14 + Math.random() * 12;
      const mm = new T.Mesh(mtnG, mat.rock2); mm.scale.set(r, h, r); mm.position.set(x, h / 2 - 1, z); scene.add(mm);
      const cp = new T.Mesh(capG, mat.snow); cp.scale.set(r * 0.42, h * 0.42, r * 0.42); cp.position.set(x, h - h * 0.21 - 1, z); scene.add(cp);
    }
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 30, h = 45 + Math.random() * 25, r = 26;
      const mm = new T.Mesh(mtnG, mat.rock); mm.scale.set(r, h, r); mm.position.set(x, h / 2 - 1, -L - 110); scene.add(mm);
      const cp = new T.Mesh(capG, mat.snow); cp.scale.set(r * 0.45, h * 0.45, r * 0.45); cp.position.set(x, h - h * 0.225 - 1, -L - 110); scene.add(cp);
    }

    // Kulübeler ve elektrik direkleri (dekor)
    function cabin(x, z, ry) {
      const g = new T.Group();
      const body = new T.Mesh(new T.BoxGeometry(3.4, 2.2, 2.8), mat.wood); body.position.y = 1.1; g.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.8, 1.6, 4), mat.roof); roof.position.y = 3; roof.rotation.y = Math.PI / 4; g.add(roof);
      const sn = new T.Mesh(new T.ConeGeometry(2.85, 0.5, 4), mat.white); sn.position.y = 3.6; sn.rotation.y = Math.PI / 4; g.add(sn);
      const win = new T.Mesh(new T.BoxGeometry(0.8, 0.7, 0.05), M(0xffe58a)); win.position.set(0.6, 1.3, 1.42); g.add(win);
      g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    }
    for (let z = -20; z > -L; z -= 70 + Math.random() * 40) cabin((Math.random() < 0.5 ? -1 : 1) * (HALF + 9 + Math.random() * 6), z, Math.random() * 6);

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
    for (let z = -12; z > -L; z -= 45 + Math.random() * 30) { const s = snowman(1.1); s.position.set((Math.random() < 0.5 ? -1 : 1) * (HALF + 4 + Math.random() * 3), 0, z); s.rotation.y = Math.random() - 0.5; scene.add(s); }

    /* ---------- Penguen + lastik kızak ---------- */
    const peng = new T.Group();   // konum
    const tilt = new T.Group();   // yana yatma / takla
    peng.add(tilt);
    const sled = new T.Group();
    const ring = new T.Mesh(new T.TorusGeometry(0.95, 0.3, 12, 28), mat.yellow); ring.rotation.x = Math.PI / 2; ring.position.y = 0.3; sled.add(ring);
    const disk = new T.Mesh(new T.CylinderGeometry(0.8, 0.8, 0.12, 24), mat.blue); disk.position.y = 0.22; sled.add(disk);
    const rim = new T.Mesh(new T.TorusGeometry(1.2, 0.07, 8, 28), mat.red); rim.rotation.x = Math.PI / 2; rim.position.y = 0.18; sled.add(rim);
    for (const sx of [-1, 1]) { // yan roketler (görseldeki gibi)
      const tube = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.7, 10), mat.red); tube.rotation.x = Math.PI / 2; tube.position.set(sx * 1.25, 0.42, 0.15); sled.add(tube);
      const tip = new T.Mesh(new T.ConeGeometry(0.17, 0.35, 10), mat.blue); tip.rotation.x = -Math.PI / 2; tip.position.set(sx * 1.25, 0.42, -0.37); sled.add(tip);
      const fin = new T.Mesh(new T.BoxGeometry(0.04, 0.3, 0.25), mat.red); fin.position.set(sx * 1.25, 0.62, 0.35); sled.add(fin);
    }
    tilt.add(sled);
    const bird = new T.Group(); bird.position.y = 0.32; tilt.add(bird);
    const body = new T.Mesh(new T.SphereGeometry(0.62, 20, 16), mat.black); body.scale.set(1, 1.18, 0.95); body.position.y = 0.72; bird.add(body);
    const belly = new T.Mesh(new T.SphereGeometry(0.5, 18, 14), mat.white); belly.scale.set(0.95, 1.1, 0.7); belly.position.set(0, 0.66, -0.28); bird.add(belly);
    const face = new T.Mesh(new T.SphereGeometry(0.36, 16, 12), mat.white); face.scale.set(1.15, 0.85, 0.6); face.position.set(0, 1.08, -0.33); bird.add(face);
    for (const ex of [-0.15, 0.15]) {
      const e = new T.Mesh(new T.SphereGeometry(0.1, 12, 10), mat.white); e.position.set(ex, 1.12, -0.52); bird.add(e);
      const pu = new T.Mesh(new T.SphereGeometry(0.06, 10, 8), mat.black); pu.position.set(ex, 1.12, -0.6); bird.add(pu);
      const ch = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), mat.pink); ch.scale.set(1, 0.6, 0.5); ch.position.set(ex * 1.7, 0.98, -0.5); bird.add(ch);
    }
    // kırmızı atkı (arkadan bakınca da görünsün)
    const scarf = new T.Mesh(new T.TorusGeometry(0.5, 0.11, 8, 24), mat.red); scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.95; bird.add(scarf);
    const tail = new T.Mesh(new T.BoxGeometry(0.2, 0.42, 0.08), mat.red); tail.position.set(0.22, 0.78, 0.5); tail.rotation.z = 0.25; bird.add(tail);
    const hatB = new T.Mesh(new T.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.blue); hatB.position.y = 1.35; bird.add(hatB);
    const pom = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), mat.white); pom.position.y = 1.66; bird.add(pom);
    const beak = new T.Mesh(new T.ConeGeometry(0.09, 0.25, 10), mat.orange); beak.rotation.x = -Math.PI / 2; beak.position.set(0, 1.0, -0.66); bird.add(beak);
    const flippers = [];
    for (const sx of [-1, 1]) {
      const f = new T.Group(); f.position.set(sx * 0.58, 0.85, 0); bird.add(f);
      const fm = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), mat.black); fm.scale.set(0.45, 1.4, 0.8); fm.position.set(sx * 0.08, -0.22, 0); f.add(fm);
      flippers.push(f);
    }
    for (const sx of [-0.22, 0.22]) { const ft = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), mat.orange); ft.scale.set(1, 0.35, 1.5); ft.position.set(sx, 0.12, -0.35); bird.add(ft); }
    scene.add(peng);
    // yumuşak gölge
    const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(40,60,90,.45)'); g.addColorStop(1, 'rgba(40,60,90,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    const shadow = new T.Mesh(new T.PlaneGeometry(3, 3), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.03; scene.add(shadow);

    /* ---------- Sapan (iki direk + ip) ---------- */
    const sling = new T.Group(); scene.add(sling);
    for (const sx of [-1, 1]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 1.7, 12), mat.trunk); p.position.set(sx * 3.1, 0.85, 1.2); sling.add(p);
      const band = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.15, 12), mat.metal); band.position.set(sx * 3.1, 1.3, 1.2); sling.add(band);
      const top = new T.Mesh(new T.TorusGeometry(0.2, 0.06, 6, 14), mat.metal); top.position.set(sx * 3.1, 1.85, 1.2); sling.add(top);
    }
    let ropeMesh = null;
    function drawRope(pullZ) {
      if (ropeMesh) { sling.remove(ropeMesh); ropeMesh.geometry.dispose(); }
      const curve = new T.QuadraticBezierCurve3(new T.Vector3(-3.1, 1.25, 1.2), new T.Vector3(0, 0.75, 1.2 + pullZ * 2), new T.Vector3(3.1, 1.25, 1.2));
      ropeMesh = new T.Mesh(new T.TubeGeometry(curve, 24, 0.07, 6, false), mat.rope);
      sling.add(ropeMesh);
    }
    drawRope(0.25);

    /* ---------- Pist: engeller, rampalar, balıklar, bitiş ---------- */
    const obstacles = [], ramps = [], fishes = [];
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
    function iceBlock() {
      const g = new T.Group();
      const b = new T.Mesh(new T.BoxGeometry(1.2, 1.1, 1.2), mat.ice); b.position.y = 0.55; b.rotation.y = 0.4; g.add(b);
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
    function rampMesh() {
      const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(3.2, 0); sh.lineTo(3.2, 1.25); sh.closePath();
      const geo = new T.ExtrudeGeometry(sh, { depth: 3.6, bevelEnabled: false });
      geo.translate(-3.2, 0, -1.8); geo.rotateY(Math.PI / 2);
      const g = new T.Group();
      const m = new T.Mesh(geo, mat.ice); g.add(m);
      for (const sx of [-1.85, 1.85]) { const s = new T.Mesh(new T.BoxGeometry(0.15, 0.2, 3.45), mat.iceDark); s.position.set(sx, 0.66, 1.6); s.rotation.x = 0.37; g.add(s); }
      return g;
    }
    const LANES = [-3.6, -1.2, 1.2, 3.6];
    let z = -34;
    let rampEvery = 0;
    while (z > -L + 30) {
      rampEvery++;
      if (rampEvery % 3 === 0) {
        // rampa: genişçe ortada, önünde ve havada balıklar
        const rx = (Math.random() - 0.5) * 4;
        const r = rampMesh(); r.position.set(rx, 0, z); scene.add(r);
        ramps.push({ x: rx, z, used: false });
        for (let k = 0; k < 4; k++) { const f = fishMesh(); f.position.set(rx, 3.2 + Math.sin(k / 3 * Math.PI) * 1.6, z - 6 - k * 3.2); scene.add(f); fishes.push({ m: f, got: false }); }
        z -= 26;
      } else {
        // 1–2 engel, boş şeritte balık sırası
        const lanes = LANES.slice().sort(() => Math.random() - 0.5);
        const nObs = Math.random() < 0.45 ? 2 : 1;
        for (let k = 0; k < nObs; k++) {
          const kind = Math.random();
          const o = kind < 0.4 ? rock() : kind < 0.7 ? snowman(0.85) : kind < 0.85 ? stump() : iceBlock();
          const ox = lanes[k] + (Math.random() - 0.5) * 0.6;
          o.position.set(ox, 0, z); o.rotation.y = Math.random() * 0.6 - 0.3; scene.add(o);
          obstacles.push({ m: o, x: ox, z, hit: false, vy: 0, vx: 0, spin: 0 });
        }
        const fx = lanes[nObs];
        for (let k = 0; k < 3; k++) { const f = fishMesh(); f.position.set(fx, 0.8, z + 2 - k * 2.4); scene.add(f); fishes.push({ m: f, got: false }); }
        z -= 15 + Math.random() * 8;
      }
    }
    // Bitiş kapısı: iki direk + renkli bayrak şeridi + balonlar
    const fin = new T.Group(); fin.position.z = -L; scene.add(fin);
    for (const sx of [-1, 1]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 6, 12), mat.red); p.position.set(sx * (HALF + 0.8), 3, 0); fin.add(p);
      for (let b = 0; b < 3; b++) { const bl = new T.Mesh(new T.SphereGeometry(0.55, 14, 12), [mat.yellow, mat.blue, mat.pink][b]); bl.scale.y = 1.2; bl.position.set(sx * (HALF + 0.8) + (b - 1) * 0.7, 6.8 + (b % 2) * 0.5, 0); fin.add(bl); }
    }
    const banner = new T.Mesh(new T.BoxGeometry(HALF * 2 + 1.6, 1.2, 0.2), (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
      for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#222' : '#fff'; x.fillRect(i * 32, 0, 32, 32); x.fillStyle = i % 2 ? '#fff' : '#222'; x.fillRect(i * 32, 32, 32, 32); }
      return new T.MeshLambertMaterial({ map: new T.CanvasTexture(c) });
    })()); banner.position.y = 5.6; fin.add(banner);

    /* ---------- Kar taneleri ve kar püskürtmesi ---------- */
    const flakeN = 700, flakePos = new Float32Array(flakeN * 3);
    for (let i = 0; i < flakeN; i++) { flakePos[i * 3] = (Math.random() - 0.5) * 60; flakePos[i * 3 + 1] = Math.random() * 25; flakePos[i * 3 + 2] = (Math.random() - 0.5) * 80; }
    const flakeGeo = new T.BufferGeometry(); flakeGeo.setAttribute('position', new T.BufferAttribute(flakePos, 3));
    const flakeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
      const g = x.createRadialGradient(16, 16, 0, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
    const flakes = new T.Points(flakeGeo, new T.PointsMaterial({ size: 0.35, map: flakeTex, transparent: true, depthWrite: false }));
    scene.add(flakes);
    const sprayN = 90, sprayPos = new Float32Array(sprayN * 3), sprayVel = new Float32Array(sprayN * 3), sprayLife = new Float32Array(sprayN);
    const sprayGeo = new T.BufferGeometry(); sprayGeo.setAttribute('position', new T.BufferAttribute(sprayPos, 3));
    const spray = new T.Points(sprayGeo, new T.PointsMaterial({ size: 0.5, map: flakeTex, transparent: true, depthWrite: false }));
    scene.add(spray);
    let sprayIdx = 0;
    function puff(x, y, z, n, spd) {
      for (let i = 0; i < n; i++) {
        const k = sprayIdx = (sprayIdx + 1) % sprayN;
        sprayPos[k * 3] = x + (Math.random() - 0.5) * 1.2; sprayPos[k * 3 + 1] = y; sprayPos[k * 3 + 2] = z + (Math.random() - 0.5);
        sprayVel[k * 3] = (Math.random() - 0.5) * spd; sprayVel[k * 3 + 1] = Math.random() * spd * 0.8 + 1; sprayVel[k * 3 + 2] = Math.random() * spd * 0.6;
        sprayLife[k] = 0.6 + Math.random() * 0.4;
      }
    }

    /* ---------- Oyun durumu ---------- */
    const S = { phase: 'aim', pull: 0, x: 0, y: 0, z: 0, v: 0, vx: 0, vy: 0, air: false, flip: 0, flipTarget: 0, spinY: 0,
      steer: 0, fish: 0, hits: 0, jumps: 0, shake: 0, endT: 0, lastPraise: 0, t: 0 };
    const START_Z = 0.6;
    function reset() {
      Object.assign(S, { phase: 'aim', pull: 0, x: 0, y: 0, z: START_Z, v: 0, vx: 0, vy: 0, air: false, flip: 0, flipTarget: 0, spinY: 0, fish: 0, hits: 0, jumps: 0, shake: 0, endT: 0 });
      obstacles.forEach(o => { o.hit = false; o.m.position.set(o.x, 0, o.z); o.m.rotation.set(0, o.m.rotation.y, 0); o.vy = o.vx = o.spin = 0; o.m.visible = true; });
      ramps.forEach(r => { r.used = false; });
      fishes.forEach(f => { f.got = false; f.m.visible = true; f.m.scale.setScalar(1); });
      sling.visible = true; drawRope(0.25);
      $('#pgFish').textContent = '0';
      $('#pgHint').classList.remove('hide');
      $('#pgAgain').classList.remove('show');
      root.classList.remove('riding');
      setSlide(0);
    }

    /* ---------- Girdi ---------- */
    let drag = null;
    const held = { l: false, r: false };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (S.phase === 'aim') { drag = { y0: e.clientY, last: 0 }; canvas.setPointerCapture(e.pointerId); return; }
      if (S.phase === 'ride') { const r = canvas.getBoundingClientRect(); drag = { steer: true }; S.steer = (e.clientX - r.left) < r.width / 2 ? -1 : 1; canvas.setPointerCapture(e.pointerId); }
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      if (drag.steer) { const r = canvas.getBoundingClientRect(); S.steer = (e.clientX - r.left) < r.width / 2 ? -1 : 1; return; }
      const p = Math.max(0, Math.min(1, (e.clientY - drag.y0) / (wrap.clientHeight * 0.42)));
      S.pull = p;
      if (Math.abs(p - drag.last) > 0.08) { SFX.stretch(p); drag.last = p; }
    });
    const endDrag = () => {
      if (!drag) return;
      const wasSteer = drag.steer; drag = null;
      if (wasSteer) { S.steer = (held.l ? -1 : 0) + (held.r ? 1 : 0); return; }
      if (S.phase === 'aim') {
        if (S.pull < 0.12) { S.pull = 0; return; } // çok az çekildi: tekrar dene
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
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') held.l = e.type === 'keydown';
      if (e.key === 'ArrowRight') held.r = e.type === 'keydown';
      if (!drag || !drag.steer) S.steer = (held.l ? -1 : 0) + (held.r ? 1 : 0);
      if (e.type === 'keydown' && (e.key === ' ' || e.key === 'ArrowDown') && S.phase === 'aim') { S.pull = 0.8; launch(); }
    };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    G.onLeave(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); });
    $('#pgAgain').onclick = () => { Sounds.tap(); reset(); };

    function launch() {
      S.phase = 'ride';
      S.v = 15 + S.pull * 24;
      S.pull = 0;
      SFX.launch();
      drawRope(-0.15);
      setTimeout(() => { if (!stopped) drawRope(0.25); }, 140);
      $('#pgHint').classList.add('hide');
      root.classList.add('riding');
      Music.duck(true);
      if (!Music.isPlaying()) { Music.start(1); Music.duck(true); }
      setTimeout(() => { if (!stopped) AnimalSounds.play('penguin'); }, 350);
    }

    function praise() {
      const now = performance.now();
      if (now - S.lastPraise < 5000 || Speech.busy()) return;
      S.lastPraise = now;
      const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      Speech.seq(G.both(p.tr, p.en));
    }

    function finish() {
      S.phase = 'end';
      setSlide(0);
      SFX.whoosh();
      G.confetti(120);
      (async () => {
        await Promise.race([G.celebrate({ big: true }), new Promise(r => setTimeout(r, 4000))]);
        if (!stopped) $('#pgAgain').classList.add('show');
      })();
    }

    /* ---------- Döngü ---------- */
    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < h ? 66 : 54;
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

    const camPos = new T.Vector3(0, 3.6, START_Z + 7.5), camLook = new T.Vector3(0, 1, -6);
    let last = performance.now(), flipSoundAt = 0;
    reset();

    function frame(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      S.t += dt;

      if (S.phase === 'aim') {
        // penguen ipe yaslanmış; çekildikçe geri gelir, ip gerilir
        const back = S.pull * 6.5;   // ilk çekişte bol bol geri gelsin
        S.z = START_Z + back;
        drawRope(0.25 + back * 0.5);
        bird.position.y = 0.32 + Math.sin(S.t * 3) * 0.03;
        flippers.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.25 + Math.sin(S.t * 4) * 0.15 + S.pull * 0.6); });
        tilt.rotation.set(-S.pull * 0.25, 0, 0);
      } else if (S.phase === 'ride' || S.phase === 'end') {
        // ilerleme
        if (S.phase === 'ride') {
          if (!S.air) S.v = Math.max(10, S.v - 0.9 * dt);   // kar hep biraz yokuş: hiç durmaz
        } else {
          S.v = Math.max(0, S.v - 14 * dt);
        }
        S.z -= S.v * dt;
        // yana kayma (yumuşak)
        const target = S.phase === 'ride' ? S.steer * 7.5 : 0;
        S.vx += (target - S.vx) * Math.min(1, dt * 4);
        S.x = Math.max(-HALF, Math.min(HALF, S.x + S.vx * dt));
        // hava / yer çekimi
        if (S.air) {
          S.vy -= 20 * dt;
          S.y += S.vy * dt;
          if (S.flipTarget) {
            S.flip += (S.flipTarget - S.flip) * Math.min(1, dt * 3.2);
            if (now > flipSoundAt) { SFX.flip(); flipSoundAt = now + 700; }
          }
          if (S.y <= 0) {
            S.y = 0; S.air = false; S.vy = 0;
            S.flip = 0; S.flipTarget = 0;
            SFX.land();
            puff(S.x, 0.2, S.z, 26, 5);
            S.shake = 0.35;
            if (S.phase === 'ride') { if (Math.random() < 0.45) AnimalSounds.play('penguin'); else praise(); }
          }
        }
        // rampalar: alçak ucu kameraya bakar (z = r.z + 3.2), yüksek ucu r.z'de
        if (S.phase === 'ride' && !S.air) {
          let onRamp = false;
          for (const r of ramps) {
            if (r.used) continue;
            if (S.z <= r.z + 3.2 && S.z > r.z - 0.2 && Math.abs(S.x - r.x) < 2.0) {
              onRamp = true;
              const k = Math.min(1, (r.z + 3.2 - S.z) / 3.2);
              S.y = k * 1.25;
              if (k >= 0.96) {
                r.used = true; S.air = true; S.vy = 10 + S.v * 0.16; S.v = Math.min(36, S.v + 3);
                S.flip = 0; S.flipTarget = Math.PI * 2 * (Math.random() < 0.35 ? 2 : 1);
                S.jumps++;
                SFX.jump();
                if (S.jumps === 1 || Math.random() < 0.3) Speech.seq(G.both('Zıpla zıpla!', 'Jump jump!'));
              }
              break;
            } else if (S.z <= r.z - 0.2) r.used = true;
          }
          if (!onRamp && !S.air) S.y = Math.max(0, S.y - dt * 6);
        }
        // engellere çarpma
        if (S.phase === 'ride') for (const o of obstacles) {
          if (o.hit) continue;
          if (Math.abs(o.z - S.z) < 1.05 && Math.abs(o.x - S.x) < 1.25 && S.y < 1.1) {
            o.hit = true; S.hits++;
            o.vy = 7; o.vx = (o.x - S.x >= 0 ? 1 : -1) * 6; o.spin = 8;
            S.v *= 0.55; S.spinY = Math.PI * 2;
            S.vx = (S.x - o.x >= 0 ? 1 : -1) * 6;
            SFX.bonk(); S.shake = 0.6;
            puff(o.x, 0.6, o.z, 30, 6);
            if (!Speech.busy() && Math.random() < 0.6) Speech.seq(G.both('Oooo!', 'Oooo!'));
          }
        }
        // balıklar
        for (const f of fishes) {
          if (f.got) continue;
          const p = f.m.position;
          if (Math.abs(p.z - S.z) < 1.3 && Math.abs(p.x - S.x) < 1.4 && Math.abs(p.y - (S.y + 0.9)) < 1.6) {
            f.got = true; S.fish++; SFX.ding();
            $('#pgFish').textContent = S.fish; G.anim($('.pg-fish'), 'boom');
          }
        }
        // kayma sesi + kar püskürtmesi
        setSlide(!S.air && S.v > 1 ? Math.min(0.22, 0.05 + S.v / 160) : 0);
        if (!S.air && S.v > 2 && Math.random() < 0.8) puff(S.x + (Math.random() - 0.5) * 1.4, 0.15, S.z + 1, 1, 2 + S.v / 8);
        // ilerleme çubuğu ve bitiş
        const prog = Math.max(0, Math.min(1, (START_Z - S.z) / L));
        $('#pgBar').style.width = (prog * 100) + '%';
        $('#pgPct').textContent = Math.round(prog * 100) + '%';
        if (S.phase === 'ride' && S.z <= -L) finish();
        if (S.phase === 'end') { S.endT += dt; bird.position.y = 0.32 + Math.abs(Math.sin(S.endT * 6)) * 0.5 * Math.max(0, 1 - S.endT / 6); }
        // görünüş: yana yatma, takla, çarpma dönüşü, kanat çırpma
        if (S.spinY > 0) S.spinY = Math.max(0, S.spinY - dt * 9);
        tilt.rotation.set(S.flip, S.spinY, -S.vx * 0.06);
        flippers.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (S.air ? 1.2 + Math.sin(S.t * 22) * 0.4 : 0.35 + Math.sin(S.t * 8) * 0.12); });
        if (S.phase === 'ride' && !S.air) bird.position.y = 0.32 + Math.abs(Math.sin(S.t * 10)) * 0.04;
      }

      // engellerin uçması
      for (const o of obstacles) if (o.hit && o.m.visible) {
        o.vy -= 20 * dt; o.m.position.y += o.vy * dt; o.m.position.x += o.vx * dt; o.m.rotation.z += o.spin * dt;
        if (o.m.position.y < -2) o.m.visible = false;
      }
      // balıklar döner, toplananlar küçülüp kaybolur
      for (const f of fishes) {
        if (!f.m.visible) continue;
        f.m.rotation.y += dt * 2.5;
        if (f.got) { f.m.position.y += dt * 4; f.m.scale.multiplyScalar(1 - dt * 5); if (f.m.scale.x < 0.1) f.m.visible = false; }
        else if (Math.abs(f.m.position.z - S.z) > 90) { /* uzakta: hesaplama yok */ }
      }

      peng.position.set(S.x, S.y, S.z);
      shadow.position.set(S.x, 0.03, S.z);
      shadow.scale.setScalar(Math.max(0.4, 1 - S.y / 8));

      // kar taneleri kamerayı takip eder
      for (let i = 0; i < flakeN; i++) {
        flakePos[i * 3 + 1] -= dt * (1.5 + (i % 5) * 0.3);
        flakePos[i * 3] += Math.sin(S.t + i) * dt * 0.3;
        if (flakePos[i * 3 + 1] < 0) { flakePos[i * 3 + 1] = 22; flakePos[i * 3 + 2] = S.z - 40 + Math.random() * 60; flakePos[i * 3] = S.x + (Math.random() - 0.5) * 60; }
        if (flakePos[i * 3 + 2] > S.z + 20) flakePos[i * 3 + 2] -= 60;
      }
      flakeGeo.attributes.position.needsUpdate = true;
      for (let i = 0; i < sprayN; i++) {
        if (sprayLife[i] <= 0) { sprayPos[i * 3 + 1] = -10; continue; }
        sprayLife[i] -= dt;
        sprayVel[i * 3 + 1] -= 9 * dt;
        sprayPos[i * 3] += sprayVel[i * 3] * dt; sprayPos[i * 3 + 1] += sprayVel[i * 3 + 1] * dt; sprayPos[i * 3 + 2] += sprayVel[i * 3 + 2] * dt;
      }
      sprayGeo.attributes.position.needsUpdate = true;

      // kamera: arkadan ve biraz yukarıdan takip
      const tx = S.x * 0.8, ty = 4.1 + S.y * 0.85, tz = S.z + (S.phase === 'aim' ? 7.6 + S.pull * 1.5 : 9.4);
      camPos.x += (tx - camPos.x) * Math.min(1, dt * 4);
      camPos.y += (ty - camPos.y) * Math.min(1, dt * 3);
      camPos.z += (tz - camPos.z) * Math.min(1, dt * 6);
      camLook.set(S.x * 0.7, 0.9 + S.y * 0.6, S.z - 10);
      if (S.shake > 0) { S.shake -= dt; camera.position.set(camPos.x + (Math.random() - 0.5) * S.shake * 0.5, camPos.y + (Math.random() - 0.5) * S.shake * 0.5, camPos.z); }
      else camera.position.copy(camPos);
      camera.lookAt(camLook);

      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // açılış: gerçek penguen sesi + adı
    (async () => {
      await new Promise(r => setTimeout(r, 400));
      if (stopped) return;
      await AnimalSounds.play('penguin');
      if (!stopped && S.phase === 'aim') Speech.seq(G.both('Penguen!', 'Penguin!'));
    })();
  }
};
