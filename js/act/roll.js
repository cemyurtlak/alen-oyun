/* =========================================================
   TOP YUVARLA (3B bilye pisti) — Aşama 25'te 2B'den 3B'ye çevrildi.
   Ahşap panoya tutturulmuş zikzak ahşap rampalar. RAMPALAR TAHTA MARİMBA (Aşama 29): her rampa ayrı tahta
   çıtalardan yapılır; top üzerinden yuvarlanırken her çıta farklı bir nota çalar (tahta/marimba sesi), çıta hafifçe çöker. Üstteki raftaki parlak renkli toplardan birine
   (ya da ekranda herhangi bir yere) dokununca top rampaya düşer ve gerçek gibi DÖNEREK yuvarlanır:
   rampada yokuş aşağı hızlanır, uçta tampona çarpıp ("tok") alttaki rampaya düşer.
   En altta renkli KSİLOFON merdiveni: top basamaktan basamağa zıplar, her basamak bir nota çalar.
   Sonunda cam kutuya düşer ("tın"), rengi söylenir. 6 top bitince kutlama; toplar rafa geri gelir.
   Birden çok top aynı anda yuvarlanabilir. Sesler: yuvarlanma uğultusu (hıza göre), tok, nota, tın.
   Aşama 44 (Cem: daha gerçekçi ve etkileyici): taranmış ahşap dokuları, ortam yansıması ve film tonlaması,
   cam bilye gibi parlayan toplar, rampa uçlarında çarpınca DÖNEN fırıldaklar, çarpma ve nota anlarında renkli
   kıvılcımlar, ışıldayan ksilofon tuşları, topların arkasında ışık izi.
   ========================================================= */
G.activities.roll = () => {
  const id = G.newFlow();
  const root = G.screen('roll3d', G.topbar(`${pic('⚽', 'title-ic')} Top Yuvarla <small>Roll the Ball</small>`) + `
    <div class="r3-wrap" id="r3Wrap">
      <canvas id="r3c"></canvas>
      <div class="r3-hint" id="r3Hint">${pic('👆')}</div>
      <div class="pg-loading" id="r3Load">${pic('⚽')}<span>Yükleniyor…</span></div>
    </div>`);
  G.bindHome(root);
  let stopped = false;
  G.onLeave(() => { stopped = true; });
  G.loadGLTF().then(() => { if (!stopped && G.alive(id)) start(); }, () => {
    const l = document.getElementById('r3Load'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>';
  });

  function start() {
    const T = window.THREE;
    const $ = (s) => root.querySelector(s);
    const wrap = $('#r3Wrap'), canvas = $('#r3c');
    $('#r3Load').remove();
    const BALL_COLORS = COLORS.filter(c => ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'].includes(c.key));
    const N = 6, R = 0.5, GRAV = 22;
    Speech.preload(BALL_COLORS.map(c => [c.tr + '!', 'tr-TR']).concat(BALL_COLORS.map(c => [c.en + '!', 'en-US'])));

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
    function noiseBurst(dur, vol, freq, type = 'bandpass') {
      if (!ac) return;
      const t = ac.currentTime, len = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(out); s.start(t);
    }
    const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const SFX = {
      tok: (v = 1) => { tone(420, 180, 0.09, 'triangle', 0.25 * v); noiseBurst(0.05, 0.25 * v, 1500); },
      thud: () => { tone(150, 60, 0.18, 'sine', 0.4); noiseBurst(0.08, 0.2, 700, 'lowpass'); },
      // tahta (marimba) sesi: tokmak tıkırtısı + kısa sıcak temel ton + tahtaya özgü ~4 kat üst ton
      wood: (f, v = 1) => { noiseBurst(0.02, 0.16 * v, f * 5); tone(f, f * 0.995, 0.6, 'sine', 0.3 * v); tone(f * 3.93, f * 3.9, 0.12, 'sine', 0.07 * v); tone(f * 2, f * 2, 0.18, 'triangle', 0.035 * v); },
      note: (i) => { const f = NOTES[i % NOTES.length]; tone(f, f, 0.9, 'sine', 0.3); tone(f * 4, f * 4, 0.25, 'sine', 0.06); tone(f * 2, f * 2, 0.5, 'triangle', 0.06); },
      clink: () => { tone(2100, 2000, 0.25, 'sine', 0.12); tone(3150, 3100, 0.18, 'sine', 0.06, 0.02); },
      pick: () => tone(500, 900, 0.12, 'sine', 0.2)
    };
    let rollG = null;
    if (ac) {
      const len = ac.sampleRate * 2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; } // kahverengi gürültü (gürül gürül)
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      rollG = ac.createGain(); rollG.gain.value = 0;
      s.connect(f).connect(rollG).connect(out); s.start();
      G.onLeave(() => { try { s.stop(); } catch (e) { /* yoksay */ } });
    }

    /* ---------- Sahne ---------- */
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene();
    const pmrem = new T.PMREMGenerator(renderer), envRT = pmrem.fromScene(new window.THREE_RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    G.onLeave(() => { envRT.dispose(); pmrem.dispose(); });
    const tl = new T.TextureLoader();
    const pbrTex = (name, suf, rx, ry, srgb) => { const x = tl.load(`assets/tex/${name}_${suf}.jpg`); x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(rx, ry); x.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) x.colorSpace = T.SRGBColorSpace; return x; };
    const camera = new T.PerspectiveCamera(40, 1, 0.1, 200);
    scene.add(new T.HemisphereLight(0xfff6e8, 0x8a7a68, 0.9));
    const sun = new T.DirectionalLight(0xfff2dc, 2.6);
    sun.position.set(-6, 14, 12); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 12, bottom: -12, near: 1, far: 40 });
    sun.shadow.bias = -0.0015;
    scene.add(sun);

    // ahşap dokusu (kanvasla üretilir)
    function woodTex(base, dark, w = 512, h = 128, lines = 26) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (let i = 0; i < lines; i++) {
        x.strokeStyle = dark; x.globalAlpha = 0.12 + Math.random() * 0.18; x.lineWidth = 1 + Math.random() * 2.5;
        x.beginPath(); const y0 = Math.random() * h; x.moveTo(0, y0);
        for (let px = 0; px <= w; px += 16) x.lineTo(px, y0 + Math.sin(px / (40 + i * 3) + i) * (3 + i % 5));
        x.stroke();
      }
      x.globalAlpha = 1;
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace;
      return t;
    }
    const woodLight = new T.MeshStandardMaterial({ map: woodTex('#d9a066', '#8a5a2b'), roughness: 0.7 });
    const woodDark = new T.MeshStandardMaterial({ map: woodTex('#b5773f', '#5e3816'), roughness: 0.75 });
    const boardMat = new T.MeshStandardMaterial({ map: pbrTex('old_wood_floor', 'diff', 2, 3, true), roughnessMap: pbrTex('old_wood_floor', 'rough', 2, 3, false), roughness: 1, color: new T.Color(2.6, 2.3, 1.95), envMapIntensity: 0.25 });   // koyu taranmış doku açık meşe tonuna çekilir
    [woodLight, woodDark].forEach(m => { m.envMapIntensity = 0.4; });

    // arka pano, çerçeve, zemin, halı
    const board = new T.Mesh(new T.BoxGeometry(13.6, 22, 0.5), boardMat); board.position.set(0, 0, -1.05); board.receiveShadow = true; scene.add(board);
    for (const sx of [-1, 1]) { const f = new T.Mesh(new T.BoxGeometry(0.5, 22.4, 0.9), woodDark); f.position.set(sx * 7, 0, -0.85); f.castShadow = f.receiveShadow = true; scene.add(f); }
    { const f = new T.Mesh(new T.BoxGeometry(14.4, 0.5, 0.9), woodDark); f.position.set(0, 11.1, -0.85); scene.add(f); }
    const floor = new T.Mesh(new T.PlaneGeometry(80, 40), new T.MeshStandardMaterial({ map: pbrTex('laminate_floor_02', 'diff', 10, 5, true), roughnessMap: pbrTex('laminate_floor_02', 'rough', 10, 5, false), normalMap: pbrTex('laminate_floor_02', 'nor', 10, 5, false), roughness: 1, envMapIntensity: 0.5 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -11.2; floor.receiveShadow = true; scene.add(floor);
    const rug = new T.Mesh(new T.CircleGeometry(9, 48), new T.MeshStandardMaterial({ color: 0x4f9fe6, roughness: 1, envMapIntensity: 0.1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, -11.18, 3); rug.receiveShadow = true; scene.add(rug);

    /* ---------- Pist ---------- */
    const RAMPS = [
      { x0: -5.6, y0: 6.6, x1: 4.6, y1: 5.5 },
      { x0: 5.6, y0: 3.4, x1: -4.6, y1: 2.3 },
      { x0: -5.6, y0: 0.2, x1: 4.6, y1: -0.9 },
      { x0: 5.6, y0: -3.0, x1: -4.6, y1: -4.1 }
    ];
    // her rampa kendi notalarını çalar (pentatonik: her zaman uyumlu); yukarıdan aşağı inildikçe sesler kalınlaşır
    const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0];
    const pn = (k) => PENTA[((k % 5) + 5) % 5] * Math.pow(2, Math.floor(k / 5));
    const RAMP_NOTES = [0, 1, 2, 3].map(i => Array.from({ length: 8 }, (_, k) => pn(5 - i * 2 + k)));
    const SLAT_MATS = ['#e9c088', '#c98d52', '#ddb070', '#b47740', '#f0cf9c', '#a86c38'].map((c, k) =>
      new T.MeshStandardMaterial({ map: woodTex(c, k % 2 ? '#5e3816' : '#8a5a2b', 256, 128, 14), roughness: 0.6 }));
    RAMPS.forEach((r, i) => {
      const len = Math.hypot(r.x1 - r.x0, r.y1 - r.y0), ang = Math.atan2(r.y1 - r.y0, r.x1 - r.x0);
      const g = new T.Group();
      // taban: ayrı tahta çıtalar (marimba tuşları), tonları sırayla açık/koyu
      const NS = RAMP_NOTES[i].length, full = len + 0.6, sw = full / NS;
      r.slats = [];
      for (let k = 0; k < NS; k++) {
        const sl = new T.Mesh(new T.BoxGeometry(sw - 0.07, 0.22, 1.3), SLAT_MATS[(k + i) % SLAT_MATS.length]);
        sl.position.set(-full / 2 + sw * (k + 0.5), -0.11, 0); g.add(sl);
        r.slats.push({ m: sl, press: 0 });
      }
      { const under = new T.Mesh(new T.BoxGeometry(full, 0.08, 1.0), woodDark); under.position.y = -0.27; g.add(under); } // çıtaları taşıyan alt kiriş
      { const rail = new T.Mesh(new T.BoxGeometry(len + 0.6, 0.5, 0.12), woodDark); rail.position.set(0, 0.14, -0.6); g.add(rail); }   // arka korkuluk
      { const lipF = new T.Mesh(new T.BoxGeometry(len + 0.6, 0.14, 0.1), woodDark); lipF.position.set(0, 0.03, 0.6); g.add(lipF); }  // önde alçak kenar: top görünür
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      g.position.set((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, 0); g.rotation.z = ang; scene.add(g);
      for (const t of [0.15, 0.85]) {
        const px = r.x0 + (r.x1 - r.x0) * t, py = r.y0 + (r.y1 - r.y0) * t - 0.25;
        const p = new T.Mesh(new T.BoxGeometry(0.3, 0.3, 1.0), woodDark); p.position.set(px, py, -0.55); p.castShadow = true; scene.add(p);
      }
      const bx = r.x1 + Math.sign(r.x1 - r.x0) * 1.25;
      const bump = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 1.3, 16), new T.MeshStandardMaterial({ color: [0xff5a5a, 0x4fa3ff, 0xffc53d, 0x5fd36a][i], roughness: 0.4 }));
      bump.rotation.x = Math.PI / 2; bump.position.set(bx, r.y1 + 0.2, 0); bump.castShadow = true; scene.add(bump);
      r.bump = bump; r.bx = bx;
      // fırıldak: tamponun önünde, top çarpınca hızla döner ve yavaşça durur
      const wheel = new T.Group(), wc = [0xff5a5a, 0x4fa3ff, 0xffc53d, 0x5fd36a];
      for (let k = 0; k < 6; k++) {
        const blade = new T.Mesh(new T.BoxGeometry(0.16, 0.95, 0.06), new T.MeshStandardMaterial({ color: wc[(i + k) % 4], roughness: 0.35, envMapIntensity: 0.8 }));
        blade.position.set(Math.sin(k * Math.PI / 3) * 0.5, Math.cos(k * Math.PI / 3) * 0.5, 0); blade.rotation.z = -k * Math.PI / 3; blade.castShadow = true; wheel.add(blade);
      }
      { const hub = new T.Mesh(new T.SphereGeometry(0.2, 16, 12), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.6 })); wheel.add(hub); }
      wheel.position.set(bx, r.y1 + 0.2, 0.78); scene.add(wheel);
      r.wheel = wheel; r.spin = 0;
    });
    // Ksilofon merdiveni
    const XYL = [];
    const xCols = [0xff4d4d, 0xff9a2e, 0xffd93d, 0x55d66b, 0x4aa8ff, 0x9a6bff];
    for (let i = 0; i < 6; i++) {
      const x = -5.0 + i * 1.42, y = -5.7 - i * 0.6;
      const bar = new T.Mesh(new T.BoxGeometry(1.35, 0.26, 1.3), new T.MeshStandardMaterial({ color: xCols[i], roughness: 0.3, metalness: 0.08, envMapIntensity: 0.7, emissive: new T.Color(xCols[i]), emissiveIntensity: 0 }));
      bar.position.set(x, y, 0); bar.castShadow = bar.receiveShadow = true; scene.add(bar);
      for (const sx of [-0.5, 0.5]) { const pin = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.1, 8), new T.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.8, roughness: 0.3 })); pin.position.set(x + sx, y + 0.17, 0); scene.add(pin); }
      XYL.push({ x, y: y + 0.13, m: bar, glow: 0, col: xCols[i] });
    }
    // Cam kutu
    const BOX = { x: 4.1, y: -10.0, w: 4.0, h: 2.4 };
    const glass = new T.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.22, roughness: 0.03, metalness: 0, clearcoat: 1, envMapIntensity: 1.6 });
    const boxG = new T.Group();
    const bb = new T.Mesh(new T.BoxGeometry(BOX.w, 0.15, 1.6), woodDark); bb.position.y = -BOX.h / 2; bb.receiveShadow = true; boxG.add(bb);
    for (const sx of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(0.1, BOX.h, 1.6), glass); w.position.x = sx * BOX.w / 2; boxG.add(w); }
    const front = new T.Mesh(new T.BoxGeometry(BOX.w, BOX.h, 0.08), glass); front.position.z = 0.8; boxG.add(front);
    boxG.position.set(BOX.x, BOX.y + BOX.h / 2 - 0.05, 0); scene.add(boxG);
    // Raf
    const shelf = new T.Mesh(new T.BoxGeometry(7.0, 0.22, 1.3), woodLight); shelf.position.set(-2.6, 8.35, 0); shelf.castShadow = shelf.receiveShadow = true; scene.add(shelf);
    const lip = new T.Mesh(new T.BoxGeometry(7.0, 0.16, 0.1), woodDark); lip.position.set(-2.6, 8.5, 0.6); scene.add(lip);

    /* ---------- Toplar ---------- */
    const ballGeo = new T.SphereGeometry(R, 32, 24);
    const stripeGeo = new T.TorusGeometry(R * 0.995, 0.05, 8, 36);
    const stripeMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    let balls = [], round = 0, inBox = 0;
    let queue = Promise.resolve(), pending = 0;
    function enqueue(job, force) {
      if (pending >= 8 && !force) return; // her topun rengi söylensin
      pending++;
      queue = queue.then(async () => { try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ } pending--; });
    }
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    /* Kıvılcımlar: tek nokta havuzu (çarpma, nota ve kutuya düşme anlarında renkli parıltı) */
    const SP_N = 260, spPos = new Float32Array(SP_N * 3), spCol = new Float32Array(SP_N * 3), sparks = [];
    for (let i = 0; i < SP_N; i++) { spPos[i * 3 + 1] = -99; sparks.push({ life: 0, vx: 0, vy: 0, vz: 0 }); }
    const spGeo = new T.BufferGeometry(); spGeo.setAttribute('position', new T.BufferAttribute(spPos, 3)); spGeo.setAttribute('color', new T.BufferAttribute(spCol, 3));
    const spTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    const spPts = new T.Points(spGeo, new T.PointsMaterial({ size: 0.42, map: spTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    spPts.frustumCulled = false; scene.add(spPts);
    let spNext = 0; const spC = new T.Color();
    function burst(x, y, hex, n = 14, power = 5) {
      spC.set(hex);
      for (let k = 0; k < n; k++) {
        const i = spNext = (spNext + 1) % SP_N, a = Math.random() * Math.PI * 2, v = power * (0.35 + Math.random() * 0.65), s = sparks[i];
        s.life = 0.45 + Math.random() * 0.35; s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v + 2; s.vz = Math.random() * 2;
        spPos[i * 3] = x; spPos[i * 3 + 1] = y; spPos[i * 3 + 2] = 0.5;
        const w = Math.random() < 0.3 ? 1 : 0; spCol[i * 3] = w || spC.r; spCol[i * 3 + 1] = w || spC.g; spCol[i * 3 + 2] = w || spC.b;
      }
    }
    function stepSparks(dt) {
      for (let i = 0; i < SP_N; i++) {
        const s = sparks[i]; if (s.life <= 0) continue;
        s.life -= dt; s.vy -= 14 * dt;
        spPos[i * 3] += s.vx * dt; spPos[i * 3 + 1] += s.vy * dt; spPos[i * 3 + 2] += s.vz * dt;
        if (s.life <= 0) spPos[i * 3 + 1] = -99;
        else if (s.life < 0.25) { spCol[i * 3] *= 0.9; spCol[i * 3 + 1] *= 0.9; spCol[i * 3 + 2] *= 0.9; }
      }
      spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true;
    }

    function makeBall(c) {
      const g = new T.Group();
      const m = new T.Mesh(ballGeo, new T.MeshPhysicalMaterial({ color: new T.Color(c.hex), roughness: 0.12, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4 }));   // cam bilye parlaklığı
      m.castShadow = true; g.add(m);
      const st = new T.Mesh(stripeGeo, stripeMat); g.add(st); // beyaz şerit: dönüşü gösterir
      scene.add(g);
      return g;
    }
    function fillRack() {
      balls.forEach(b => { scene.remove(b.g); });
      balls = []; inBox = 0; round++;
      shuffle(BALL_COLORS).slice(0, N).forEach((c, i) => {
        const g = makeBall(c);
        const b = { g, c, state: 'rack', x: -5.6 + i * 1.05, y: 8.46 + R, vx: 0, vy: 0, v: 0, ramp: -1, rot: 0, drop: 3 + i * 0.4 };
        g.position.set(b.x, b.y + b.drop, 0);
        balls.push(b);
      });
    }
    function launch(b) {
      if (!b || b.state !== 'rack' || b.drop > 0) return;
      SFX.pick();
      $('#r3Hint').classList.add('hide');
      b.state = 'fly';
      const r = RAMPS[0];
      b.vx = (r.x0 + 0.5 - b.x) / 0.55; b.vy = 7; b.target = { ramp: 0 };
    }

    /* ---------- Girdi ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rc = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      // topa yakın dokunuş da sayılır; başka bir yere dokununca sıradaki top gider
      let best = null, bd = 1e9;
      for (const b of balls) if (b.state === 'rack') { const d = ray.ray.distanceToPoint(b.g.position); if (d < bd) { bd = d; best = b; } }
      if (best && bd < R * 2.6) launch(best);
      else launch(balls.find(b => b.state === 'rack' && !b.drop));
    });

    /* ---------- Hareket ---------- */
    const pulses = [];
    const pulse = (m) => pulses.push({ m, t: 0 });
    const rampY = (r, x) => r.y0 + (r.y1 - r.y0) * ((x - r.x0) / (r.x1 - r.x0));
    function step(b, dt) {
      if (b.drop > 0) { b.drop = Math.max(0, b.drop - dt * 9); b.g.position.set(b.x, b.y + b.drop, 0); if (!b.drop) SFX.tok(0.4); return; }
      if (b.state === 'rack' || b.state === 'box') return;
      if (b.state === 'ramp') {
        const r = RAMPS[b.ramp], dir = Math.sign(r.x1 - r.x0);
        const len = Math.hypot(r.x1 - r.x0, r.y1 - r.y0), sinA = (r.y0 - r.y1) / len;
        b.v = Math.min(11, b.v + GRAV * 0.9 * sinA * dt - 0.1 * dt);
        b.x += dir * b.v * (Math.abs(r.x1 - r.x0) / len) * dt;
        b.y = rampY(r, b.x) + R;
        b.rot -= dir * (b.v * dt) / R;
        { // hangi çıtanın üstünde? yeni çıtaya geçince o çıtanın notası
          const full = Math.abs(r.x1 - r.x0) + 0.6 * Math.abs(r.x1 - r.x0) / Math.hypot(r.x1 - r.x0, r.y1 - r.y0);
          const left = Math.min(r.x0, r.x1) - (full - Math.abs(r.x1 - r.x0)) / 2;
          const kw = Math.max(0, Math.min(r.slats.length - 1, Math.floor((b.x - left) / full * r.slats.length)));
          const k = dir > 0 ? kw : r.slats.length - 1 - kw;   // gidiş sırası (sola giden rampada çıtalar ters dizili)
          if (k !== b.slat) { b.slat = k; SFX.wood(RAMP_NOTES[b.ramp][k], Math.min(1, 0.55 + b.v / 10)); r.slats[k].press = 0.18; }
        }
        if ((dir > 0 && b.x >= r.bx - 0.28 - R) || (dir < 0 && b.x <= r.bx + 0.28 + R)) {
          SFX.tok(Math.min(1, b.v / 6));
          pulse(r.bump);
          r.spin = -dir * (8 + b.v * 2.2);                       // fırıldak topun geldiği yöne döner
          burst(r.bx - dir * 0.4, b.y, b.c.hex, 12, 4 + b.v * 0.4);
          b.state = 'fly';
          b.vx = -dir * Math.min(2.2, b.v * 0.25); b.vy = 0.5;
          b.target = b.ramp + 1 < RAMPS.length ? { ramp: b.ramp + 1 } : { xyl: 0 };
        }
      } else if (b.state === 'fly') {
        b.vy -= GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        b.rot -= b.vx * dt / R;
        const tg = b.target;
        if (tg.ramp !== undefined) {
          const r = RAMPS[tg.ramp], lo = Math.min(r.x0, r.x1), hi = Math.max(r.x0, r.x1);
          const xx = Math.max(lo + 0.2, Math.min(hi - 0.2, b.x));
          if (b.vy < 0 && b.y <= rampY(r, xx) + R) {
            b.x = xx; b.y = rampY(r, xx) + R; b.state = 'ramp'; b.ramp = tg.ramp; b.v = Math.max(2.5, Math.abs(b.vx) * 0.5 + 2.5); b.slat = -1;
            SFX.thud();
          }
        } else if (tg.xyl !== undefined) {
          const bar = XYL[tg.xyl];
          if (b.vy < 0 && b.y <= bar.y + R && Math.abs(b.x - bar.x) < 1.1) {
            b.y = bar.y + R;
            SFX.note(tg.xyl); pulse(bar.m); bar.glow = 1; burst(b.x, bar.y + 0.1, bar.col, 8, 3.5);
            if (tg.xyl + 1 < XYL.length) {
              const nb = XYL[tg.xyl + 1], tf = 0.42;
              b.vx = (nb.x - b.x) / tf; b.vy = (nb.y - b.y) / tf + 0.5 * GRAV * tf;
              b.target = { xyl: tg.xyl + 1 };
            } else {
              const slot = inBox++, col = slot % 3, row = Math.floor(slot / 3);
              b.slot = { x: BOX.x - BOX.w / 2 + 0.75 + col * 1.25, y: BOX.y - BOX.h / 2 + 0.1 + R + row * 1.0 };
              const tf = 0.55;
              b.vx = (b.slot.x - b.x) / tf; b.vy = (b.slot.y - b.y) / tf + 0.5 * GRAV * tf;
              b.target = { box: 1 };
            }
          } else if (b.y < -12) { b.x = bar.x; b.y = bar.y + 2; b.vx = 0; b.vy = 0; } // güvenlik: kaçarsa basamağa geri koy
        } else if (tg.box) {
          if (b.vy < 0 && b.y <= b.slot.y) {
            b.x = b.slot.x; b.y = b.slot.y; b.state = 'box';
            SFX.clink(); burst(b.x, b.y, b.c.hex, 22, 6);
            const r0 = round, c = b.c;
            enqueue(async () => { if (r0 === round) await Speech.seq(G.both(c.tr + '!', c.en + '!')); });
            if (balls.every(x => x.state === 'box')) {
              enqueue(async () => {
                if (r0 !== round) return;
                await Promise.race([G.celebrate(), new Promise(r => setTimeout(r, 4000))]);
                if (!stopped) { fillRack(); $('#r3Hint').classList.remove('hide'); }
              }, true);
            }
          }
        }
      }
      b.g.position.set(b.x, b.y, 0);
      b.g.rotation.z = b.rot;
      b.g.rotation.x = b.rot * 0.35;
    }

    /* ---------- Döngü ---------- */
    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const vf = T.MathUtils.degToRad(camera.fov);
      const distH = (23.5 / 2) / Math.tan(vf / 2);
      const distW = (15.5 / 2) / (Math.tan(vf / 2) * camera.aspect);
      const d = Math.max(distH, distW);
      camera.position.set(1.0, 0.6 + d * 0.2, d);   // biraz yukarıdan: toplar rampanın içinde görünür
      camera.lookAt(0, -0.6, 0);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);
    G.onLeave(() => {
      window.removeEventListener('resize', resize);
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      renderer.dispose();
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    });

    fillRack();
    let last = performance.now();
    if (window.__rollTest) window.__roll = { get balls() { return balls; } };
    function frame(now) {
      if (stopped) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      let rolling = 0;
      for (const b of balls) { step(b, dt / 2); step(b, dt / 2); if (b.state === 'ramp') rolling += b.v; }
      if (rollG) rollG.gain.setTargetAtTime(Math.min(0.5, rolling * 0.06), ac.currentTime, 0.05);
      for (const r of RAMPS) for (const s of r.slats) if (s.press > 0) { s.press = Math.max(0, s.press - dt); s.m.position.y = -0.11 - Math.sin((s.press / 0.18) * Math.PI) * 0.06; }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.t += dt;
        const s = 1 + Math.sin(Math.min(1, p.t / 0.25) * Math.PI) * 0.15;
        p.m.scale.set(s, s, s);
        if (p.t > 0.25) { p.m.scale.set(1, 1, 1); pulses.splice(i, 1); }
      }
      for (const r of RAMPS) if (r.wheel) { r.wheel.rotation.z += r.spin * dt; r.spin *= Math.pow(0.35, dt); }
      for (const x of XYL) if (x.glow > 0) { x.glow = Math.max(0, x.glow - dt * 2.2); x.m.material.emissiveIntensity = x.glow * 0.9; }
      // hızlı yuvarlanan topun arkasında ince ışık izi
      for (const b of balls) if ((b.state === 'ramp' && b.v > 5) && Math.random() < 0.5) burst(b.x, b.y - R * 0.6, b.c.hex, 1, 0.8);
      stepSparks(dt);
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
};
