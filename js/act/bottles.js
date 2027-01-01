/* =========================================================
   ŞİŞELERİ VUR (3B + gerçek fizik, Aşama 30)
   Panayır tezgâhında üst üste dizilmiş cam şişeler (aralarında tahta raflar). Her şişe ayrı renk
   bilye dolu. Bir şişeye (ya da yakınına) dokununca alttan bir top o şişeye fırlatılır; çarptığı şişe
   kırılır, renkli bilyeler masaya ve yere saçılıp yuvarlanır, rengi söylenir.
   Fizik: cannon-es (G.loadCannon). Şişeler kutu gövdeli, raflar sağlam; dizi başta "uyur" (kıpırdamaz),
   yalnızca çarpışmayla uyanır → tek atışta hepsi yıkılmaz. Top şişeyi kırınca enerjisinin çoğunu kaybeder.
   Masadan yere sert düşen şişe de kırılır. Hepsi kırılınca kutlama ve yeni dizi.
   ========================================================= */
G.activities.bottles = () => {
  const id = G.newFlow();
  const root = G.screen('bottles3d', G.topbar(`${pic('🍾', 'title-ic')} Şişeleri Vur <small>Knock the Bottles</small>`) + `
    <div class="r3-wrap" id="btWrap">
      <canvas id="btc"></canvas>
      <div class="r3-hint bt-hint" id="btHint">${pic('👆')}</div>
      <div class="pg-loading" id="btLoad">${pic('🍾')}<span>Yükleniyor…</span></div>
    </div>`);
  G.bindHome(root);
  let stopped = false;
  G.onLeave(() => { stopped = true; });
  Promise.all([G.loadThree(), G.loadCannon()]).then(() => { if (!stopped && G.alive(id)) start(); }, () => {
    const l = document.getElementById('btLoad'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>';
  });

  function start() {
    const T = window.THREE, C = window.CANNON;
    const $ = (s) => root.querySelector(s);
    const wrap = $('#btWrap'), canvas = $('#btc');
    $('#btLoad').remove();
    const BCOLS = COLORS.filter(c => ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'].includes(c.key));
    Speech.preload(BCOLS.map(c => [c.tr + '!', 'tr-TR']).concat(BCOLS.map(c => [c.en + '!', 'en-US'])));
    const rnd = (a, b) => a + Math.random() * (b - a);

    /* ---------- Sesler (sentez) ---------- */
    const ac = Sounds.getCtx();
    const out = ac ? ac.createGain() : null;
    if (out) { out.gain.value = 0.9; out.connect(ac.destination); }
    function tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
      if (!ac) return;
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(dur, vol, freq, type = 'bandpass', delay = 0, q = 1) {
      if (!ac) return;
      const t = ac.currentTime + delay, len = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
      s.connect(f).connect(g).connect(out); s.start(t);
    }
    let lastClink = 0;
    const SFX = {
      throw: () => { noise(0.35, 0.35, 900, 'bandpass', 0, 0.7); tone(300, 700, 0.25, 'sine', 0.06); },
      smash: () => {           // cam kırılması: parlak hışırtı + rastgele çınlamalar
        noise(0.5, 0.7, 4200, 'highpass'); noise(0.12, 0.6, 1800, 'bandpass', 0, 0.8);
        for (let i = 0; i < 9; i++) { const f = rnd(2400, 6200); tone(f, f * 0.98, rnd(0.08, 0.25), 'sine', rnd(0.03, 0.08), rnd(0, 0.28)); }
      },
      clink: (v) => {          // bilye bilyeye/şişeye
        const now = performance.now(); if (now - lastClink < 35) return; lastClink = now;
        const f = rnd(2800, 4200); tone(f, f, 0.09, 'sine', 0.05 * v); tone(f * 1.5, f * 1.5, 0.05, 'sine', 0.02 * v);
      },
      roll: (v) => { const now = performance.now(); if (now - lastClink < 35) return; lastClink = now; noise(0.05, 0.12 * v, 700, 'lowpass'); },
      thud: (v = 1) => { tone(140, 60, 0.18, 'sine', 0.35 * v); noise(0.07, 0.2 * v, 600, 'lowpass'); },
      knock: (v = 1) => { tone(900, 700, 0.08, 'triangle', 0.08 * v); noise(0.04, 0.12 * v, 2500); }
    };

    /* ---------- Sahne ---------- */
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    scene.background = new T.Color(0xbfe6ff);
    scene.fog = new T.Fog(0xbfe6ff, 22, 45);
    const camera = new T.PerspectiveCamera(42, 1, 0.1, 100);
    scene.add(new T.HemisphereLight(0xfff8ee, 0x6f8a55, 1.5));
    const sun = new T.DirectionalLight(0xffffff, 2.3);
    sun.position.set(-5, 12, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -5, near: 1, far: 40 }); sun.shadow.bias = -0.0015;
    scene.add(sun);

    function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
    function woodTex(base, dark) {
      return canvasTex(512, 128, (x, w, h) => {
        x.fillStyle = base; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 24; i++) {
          x.strokeStyle = dark; x.globalAlpha = 0.12 + Math.random() * 0.2; x.lineWidth = 1 + Math.random() * 2.5;
          x.beginPath(); const y0 = Math.random() * h; x.moveTo(0, y0);
          for (let px = 0; px <= w; px += 16) x.lineTo(px, y0 + Math.sin(px / (40 + i * 3) + i) * (3 + i % 5));
          x.stroke();
        }
      });
    }
    const woodMat = new T.MeshStandardMaterial({ map: woodTex('#c98a4b', '#6b3f1a'), roughness: 0.7 });
    const plankMat = new T.MeshStandardMaterial({ map: woodTex('#e2b47a', '#8a5a2b'), roughness: 0.65 });
    // panayır tezgâhı: çizgili tente ve arka perde, flamalar, yer çimeni
    const stripe = canvasTex(256, 64, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff6ea' : '#ff5a5f'; x.fillRect(i * w / 8, 0, w / 8, h); } });
    stripe.wrapS = T.RepeatWrapping;
    const back = new T.Mesh(new T.PlaneGeometry(14, 9), new T.MeshStandardMaterial({ map: stripe, roughness: 0.9 }));
    stripe.repeat.set(3, 1); back.position.set(0, 3, -2.2); back.receiveShadow = true; scene.add(back);
    const awn = new T.Mesh(new T.BoxGeometry(14, 0.25, 2.6), new T.MeshStandardMaterial({ map: stripe, roughness: 0.9 }));
    awn.position.set(0, 7.6, -1); scene.add(awn);
    for (let i = 0; i < 14; i++) { // tente saçağı (dalgalı üçgenler)
      const tri = new T.Mesh(new T.ConeGeometry(0.5, 0.7, 3), new T.MeshStandardMaterial({ color: i % 2 ? 0xfff6ea : 0xff5a5f, roughness: 0.9 }));
      tri.rotation.z = Math.PI; tri.position.set(-6.5 + i, 7.15, 0.3); scene.add(tri);
    }
    for (const sx of [-1, 1]) { const post = new T.Mesh(new T.CylinderGeometry(0.18, 0.2, 10.4, 12), woodMat); post.position.set(sx * 6.6, 2.4, 0.2); post.castShadow = true; scene.add(post); }
    const flagCols = [0xffd93d, 0x4aa8ff, 0x55d66b, 0xff9a2e, 0x9a6bff, 0xff4d8d];
    for (let i = 0; i < 16; i++) { // flamalar
      const x = -6 + i * 0.8, y = 6.4 - Math.sin((i / 15) * Math.PI) * 0.7;
      const f = new T.Mesh(new T.ConeGeometry(0.28, 0.5, 3), new T.MeshStandardMaterial({ color: flagCols[i % 6], roughness: 0.8 }));
      f.rotation.z = Math.PI; f.position.set(x, y, -1.6); scene.add(f);
      const bulb = new T.Mesh(new T.SphereGeometry(0.08, 8, 6), new T.MeshBasicMaterial({ color: 0xfff3b0 })); bulb.position.set(x + 0.4, y + 0.25, -1.55); scene.add(bulb);
    }
    const FLOOR_Y = -2.6;
    const grass = new T.Mesh(new T.PlaneGeometry(60, 40), new T.MeshStandardMaterial({ color: 0x8fd16a, roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.position.y = FLOOR_Y; grass.receiveShadow = true; scene.add(grass);
    // masa
    const TABLE = { w: 5.6, d: 2.4, t: 0.3 };
    const top = new T.Mesh(new T.BoxGeometry(TABLE.w, TABLE.t, TABLE.d), woodMat); top.position.y = -TABLE.t / 2; top.castShadow = top.receiveShadow = true; scene.add(top);
    const apron = new T.Mesh(new T.BoxGeometry(TABLE.w, 2.3, 0.12), new T.MeshStandardMaterial({ map: stripe, roughness: 0.9 })); apron.position.set(0, -1.45, TABLE.d / 2 - 0.1); apron.receiveShadow = true; scene.add(apron);

    /* ---------- Fizik dünyası ---------- */
    const world = new C.World({ gravity: new C.Vec3(0, -11, 0) });
    world.broadphase = new C.SAPBroadphase(world);
    world.allowSleep = true;
    world.solver.iterations = 18;
    const M = { glass: new C.Material('glass'), wood: new C.Material('wood'), marble: new C.Material('marble'), ball: new C.Material('ball') };
    const cm = (a, b, friction, restitution) => world.addContactMaterial(new C.ContactMaterial(a, b, { friction, restitution }));
    cm(M.glass, M.wood, 0.7, 0.02); cm(M.glass, M.glass, 0.5, 0.02); cm(M.wood, M.wood, 0.8, 0.01);
    cm(M.ball, M.glass, 0.3, 0.05); cm(M.ball, M.wood, 0.4, 0.35);
    cm(M.marble, M.wood, 0.12, 0.35); cm(M.marble, M.marble, 0.05, 0.55); cm(M.marble, M.glass, 0.1, 0.4); cm(M.marble, M.ball, 0.1, 0.4);
    const addStatic = (shape, x, y, z, mat) => { const b = new C.Body({ mass: 0, material: mat, shape }); b.position.set(x, y, z); world.addBody(b); return b; };
    addStatic(new C.Box(new C.Vec3(TABLE.w / 2, TABLE.t / 2, TABLE.d / 2)), 0, -TABLE.t / 2, 0, M.wood);
    addStatic(new C.Box(new C.Vec3(TABLE.w / 2, 1.2, 0.06)), 0, -1.45, TABLE.d / 2 - 0.1, M.wood); // masa önü
    { const fl = new C.Body({ mass: 0, material: M.wood, shape: new C.Plane() }); fl.quaternion.setFromEuler(-Math.PI / 2, 0, 0); fl.position.y = FLOOR_Y; world.addBody(fl); }
    addStatic(new C.Box(new C.Vec3(9, 6, 0.2)), 0, 3, -2.4, M.wood);                    // arka perde
    for (const sx of [-1, 1]) addStatic(new C.Box(new C.Vec3(0.2, 6, 6)), sx * 7.5, 2, 2, M.wood); // yanlar (bilyeler kaçmasın)
    addStatic(new C.Box(new C.Vec3(9, 1, 0.2)), 0, FLOOR_Y + 0.8, 6.5, M.wood);          // ön kenar

    /* ---------- Şişeler ---------- */
    const BH = 1.9, BR = 0.44;   // şişe boyu / yarıçapı (Aşama 31: büyütüldü, içi net görünsün)
    const prof = [[0.001, 0], [0.26, 0], [0.3, 0.05], [0.3, 0.74], [0.27, 0.86], [0.15, 0.98], [0.115, 1.06], [0.115, 1.2], [0.135, 1.22], [0.135, 1.27], [0.001, 1.27]];
    const SX = BR / 0.3, SY = BH / 1.3;
    const bottleGeo = new T.LatheGeometry(prof.map(p => new T.Vector2(p[0] * SX, p[1] * SY - BH / 2)), 32);
    const capGeo = new T.CylinderGeometry(0.14 * SX, 0.14 * SX, 0.1, 16);
    const MR = 0.13, marbleGeo = new T.SphereGeometry(MR, 16, 12);
    const marbleMats = {};
    const marbleMat = (c) => marbleMats[c.key] || (marbleMats[c.key] = new T.MeshStandardMaterial({ color: new T.Color(c.hex), roughness: 0.12, metalness: 0.05, emissive: new T.Color(c.hex), emissiveIntensity: 0.25 }));
    const shardGeo = new T.BufferGeometry(); shardGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 0.16, 0.03, 0, 0.05, 0.14, 0], 3)); shardGeo.computeVertexNormals();
    const shardMat = new T.MeshStandardMaterial({ color: 0xd9f2ff, transparent: true, opacity: 0.6, roughness: 0.05, side: T.DoubleSide });

    let bottles = [], planks = [], marbles = [], balls = [], shards = [];
    let round = 0, broken = 0, total = 0, busyRound = false;

    function makeBottle(c, x, y, z) {
      const g = new T.Group();
      const glass = new T.Mesh(bottleGeo, new T.MeshStandardMaterial({ color: new T.Color(c.hex).lerp(new T.Color(0xffffff), 0.8), transparent: true, opacity: 0.32, roughness: 0.02, metalness: 0.25, depthWrite: false }));
      glass.castShadow = true; g.add(glass);
      // camın kenar çizgisi: şişe biçimi uzaktan da okunsun (Aşama 34)
      const rim = new T.Mesh(bottleGeo, new T.MeshBasicMaterial({ color: new T.Color(c.hex).lerp(new T.Color(0x224466), 0.55), side: T.BackSide, transparent: true, opacity: 0.5, depthWrite: false })); rim.scale.set(1.045, 1.012, 1.045); g.add(rim);
      const cap = new T.Mesh(capGeo, new T.MeshStandardMaterial({ color: 0xd9d9d9, metalness: 0.7, roughness: 0.3 })); cap.position.y = 1.27 * SY - BH / 2 + 0.04; g.add(cap);
      const mm = marbleMat(c);   // içerideki bilyeler (görünür)
      // camın içi: tabandan omza kadar katman katman renkli bilye
      const P = [[0, 0], [0.27, 0], [-0.27, 0], [0.135, 0.23], [-0.135, 0.23], [0.135, -0.23], [-0.135, -0.23]];
      for (let layer = 0; layer < 5; layer++) for (let k = 0; k < (layer < 4 ? 7 : 4); k++) {
        const m = new T.Mesh(marbleGeo, mm); m.position.set(P[k][0] + (layer % 2) * 0.05, -BH / 2 + 0.16 + layer * 0.24, P[k][1] + (layer % 2) * 0.03); g.add(m);
      }
      scene.add(g);
      const body = new C.Body({ mass: 1, material: M.glass, shape: new C.Box(new C.Vec3(BR, BH / 2, BR)), sleepSpeedLimit: 0.2, sleepTimeLimit: 0.4, linearDamping: 0.05, angularDamping: 0.15 });
      body.position.set(x, y, z); world.addBody(body);
      const b = { g, body, c, alive: true };
      body.addEventListener('collide', (e) => {
        if (!b.alive) return;
        const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
        if (e.body.userData && e.body.userData.ball) { if (v > 1.2) { b.hitBy = e.body; toBreak.add(b); } }
        else if (v > 6.8) toBreak.add(b);                      // yalnızca sert düşüşte kırılır (ör. masadan çimene)
        else if (v > 1.2) SFX.knock(Math.min(1, v / 4));
      });
      body.sleep();
      return b;
    }
    function makePlank(len, x, y) {
      const m = new T.Mesh(new T.BoxGeometry(len, 0.1, 1.0), plankMat); m.castShadow = m.receiveShadow = true; scene.add(m);
      const body = new C.Body({ mass: 1.4, material: M.wood, shape: new C.Box(new C.Vec3(len / 2, 0.05, 0.5)), sleepSpeedLimit: 0.2, sleepTimeLimit: 0.4, angularDamping: 0.2 });
      body.position.set(x, y, 0); world.addBody(body); body.sleep();
      return { m, body };
    }
    const LAYOUTS = [[3, 2, 1], [4, 3, 2], [3, 3, 1], [4, 3]];
    function build() {
      round++; broken = 0; busyRound = false;
      const rows = LAYOUTS[(round - 1) % LAYOUTS.length];
      const cols = [];
      let yb = 0, ci = Math.floor(Math.random() * BCOLS.length);
      rows.forEach((n, r) => {
        const sp = BR * 2 + 0.1, x0 = -(n - 1) * sp / 2;
        for (let i = 0; i < n; i++) { bottles.push(makeBottle(BCOLS[ci++ % BCOLS.length], x0 + i * sp, yb + BH / 2 + 0.002, 0)); }
        yb += BH + 0.004;
        if (r < rows.length - 1) { planks.push(makePlank((n - 1) * sp + BR * 2 + 0.3, 0, yb + 0.05)); yb += 0.104; }
        cols.push(n);
      });
      total = bottles.length;
    }
    function clearAll() {
      for (const b of bottles) { scene.remove(b.g); world.removeBody(b.body); }
      for (const p of planks) { scene.remove(p.m); world.removeBody(p.body); }
      for (const m of marbles) { scene.remove(m.m); world.removeBody(m.body); }
      for (const b of balls) { scene.remove(b.m); world.removeBody(b.body); }
      for (const s of shards) scene.remove(s.m);
      bottles = []; planks = []; marbles = []; balls = []; shards = [];
    }

    /* ---------- Kırılma ---------- */
    const toBreak = new Set();
    let queue = Promise.resolve(), pending = 0;
    function enqueue(job, force) {
      if (pending >= 3 && !force) return;
      pending++;
      queue = queue.then(async () => { try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ } pending--; });
    }
    function breakBottle(b) {
      if (!b.alive) return;
      b.alive = false; broken++;
      const p = b.body.position, bv = b.hitBy ? b.hitBy.velocity : null;
      scene.remove(b.g); world.removeBody(b.body);
      SFX.smash();
      // bilyeler saçılır
      const mm = marbleMat(b.c);
      for (let k = 0; k < 14; k++) {
        const m = new T.Mesh(marbleGeo, mm); m.castShadow = true; scene.add(m);
        const body = new C.Body({ mass: 0.06, material: M.marble, shape: new C.Sphere(MR), linearDamping: 0.12, angularDamping: 0.2, sleepSpeedLimit: 0.05, sleepTimeLimit: 1 });
        body.position.set(p.x + rnd(-0.25, 0.25), p.y + rnd(-0.6, 0.4), p.z + rnd(-0.22, 0.22));
        const a = rnd(0, Math.PI * 2), s = rnd(1.2, 3.2);
        body.velocity.set(Math.cos(a) * s + (bv ? bv.x * 0.15 : 0), rnd(1, 3.5), Math.sin(a) * s * 0.8 + (bv ? bv.z * 0.12 : 0));
        body.addEventListener('collide', (e) => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 0.7) (e.body.userData && e.body.userData.marble ? SFX.clink : SFX.roll)(Math.min(1, v / 4)); });
        body.userData = { marble: true };
        world.addBody(body); marbles.push({ m, body });
      }
      while (marbles.length > 170) { const o = marbles.shift(); scene.remove(o.m); world.removeBody(o.body); }
      // cam kırıkları (görsel)
      for (let k = 0; k < 16; k++) {
        const m = new T.Mesh(shardGeo, shardMat); m.position.set(p.x + rnd(-0.25, 0.25), p.y + rnd(-0.5, 0.5), p.z + rnd(-0.2, 0.2)); scene.add(m);
        shards.push({ m, v: new T.Vector3(rnd(-3, 3), rnd(1, 4.5), rnd(-1, 2.5)), r: new T.Vector3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)), t: 0 });
      }
      // top kırdığı şişeden sonra hızının çoğunu kaybeder (hepsini birden yıkmasın)
      if (b.hitBy) b.hitBy.velocity.scale(0.3, b.hitBy.velocity);
      // dizinin geri kalanı uyansın: fizik dengesine göre kalır ya da düşer
      for (const o of bottles) if (o.alive) o.body.wakeUp();
      for (const o of planks) o.body.wakeUp();
      const r0 = round, c = b.c;
      enqueue(async () => { if (r0 === round) await Speech.seq(G.both(c.tr + '!', c.en + '!')); });
      checkDone();
    }
    function checkDone() {
      // Tur sonu, konuşma kuyruğundan BAĞIMSIZ çalışır (Aşama 31: kuyruk takılınca tur bitmiyordu)
      if (broken < total || busyRound) return;
      busyRound = true;
      const r0 = round;
      (async () => {
        await G.wait(1300);
        if (stopped || r0 !== round) return;
        await Promise.race([G.celebrate(), G.wait(4200)]);
        if (stopped || r0 !== round) return;
        clearAll(); build();
        $('#btHint').classList.remove('hide');
      })();
    }
    // Masadan düşüp yerde/masanın arkasında kırılmadan kalan şişe → kırılır (görünmeyen şişe turu kilitlemesin)
    let sweepT = 0;
    function sweepFallen(dt) {
      sweepT += dt; if (sweepT < 0.5) return; sweepT = 0;
      for (const b of bottles) if (b.alive) {
        const p = b.body.position;
        const off = p.y < -0.4 || p.z < -TABLE.d / 2 - 0.1 || Math.abs(p.x) > TABLE.w / 2 + 0.3;
        if (off && b.body.velocity.length() < 1.2) toBreak.add(b);
      }
    }

    /* ---------- Atış ---------- */
    const ballTex = canvasTex(256, 128, (x, w, h) => { const cs = ['#ff4d4d', '#ffd93d', '#4aa8ff', '#55d66b', '#ff9a2e', '#ffffff']; for (let i = 0; i < 6; i++) { x.fillStyle = cs[i]; x.fillRect(i * w / 6, 0, w / 6 + 1, h); } });
    const ballGeo = new T.SphereGeometry(0.36, 24, 16), ballMat = new T.MeshStandardMaterial({ map: ballTex, roughness: 0.35 });
    const tmpV = new T.Vector3();
    function screenOf(v3) { tmpV.copy(v3).project(camera); return { x: (tmpV.x + 1) / 2 * wrap.clientWidth, y: (1 - tmpV.y) / 2 * wrap.clientHeight }; }
    function throwAt(b) {
      if (balls.filter(x => x.body.position.y > -1 && x.life < 1.6).length >= 2) return;   // aynı anda en çok 2 top uçar
      $('#btHint').classList.add('hide');
      const m = new T.Mesh(ballGeo, ballMat); m.castShadow = true; scene.add(m);
      const body = new C.Body({ mass: 2.2, material: M.ball, shape: new C.Sphere(0.36), linearDamping: 0.02, angularDamping: 0.1 });
      body.userData = { ball: true };
      const S = new C.Vec3(camera.position.x * 0.3 + rnd(-0.2, 0.2), 0.6, 5.2);
      const P = b.body.position, tf = Math.max(0.45, Math.min(0.75, S.distanceTo(P) / 11));
      body.position.copy(S);
      body.velocity.set((P.x - S.x) / tf, (P.y - S.y) / tf + 0.5 * 11 * tf, (P.z - S.z) / tf);
      body.angularVelocity.set(rnd(-8, 8), rnd(-4, 4), rnd(-8, 8));
      body.addEventListener('collide', (e) => { if (e.body.material === M.wood) { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 1.5) SFX.thud(Math.min(1, v / 8)); } });
      world.addBody(body); balls.push({ m, body, life: 0 });
      SFX.throw();
    }
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rc = canvas.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      // dokunulan yere en yakın sağlam şişe (kenarına ya da yakınına dokunmak da yeter)
      let best = null, bd = 1e9;
      for (const b of bottles) if (b.alive) { const s = screenOf(b.body.position); const d = Math.hypot(s.x - px, s.y - py); if (d < bd) { bd = d; best = b; } }
      if (best) throwAt(best);
    });

    /* ---------- Döngü ---------- */
    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const vf = T.MathUtils.degToRad(camera.fov);
      const d = Math.max((8.6 / 2) / Math.tan(vf / 2), (6.2 / 2) / (Math.tan(vf / 2) * camera.aspect));
      camera.position.set(0, 2.4 + d * 0.1, d); camera.lookAt(0, 2.1, 0);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);
    G.onLeave(() => {
      window.removeEventListener('resize', resize);
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      renderer.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    });

    build();
    if (window.__btTest) window.__bt = { get bottles() { return bottles; }, get broken() { return broken; }, throwAt, world };
    let last = performance.now();
    function frame(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      world.step(1 / 60, dt, 4);
      sweepFallen(dt);
      if (toBreak.size) { const list = [...toBreak]; toBreak.clear(); list.forEach(breakBottle); }
      for (const b of bottles) if (b.alive) {
        b.g.position.copy(b.body.position); b.g.quaternion.copy(b.body.quaternion);
        if (b.body.position.y < FLOOR_Y - 2) { b.alive = false; broken++; scene.remove(b.g); world.removeBody(b.body); checkDone(); }
      }
      for (const p of planks) { p.m.position.copy(p.body.position); p.m.quaternion.copy(p.body.quaternion); }
      for (const m of marbles) { m.m.position.copy(m.body.position); m.m.quaternion.copy(m.body.quaternion); }
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i]; b.life += dt; b.m.position.copy(b.body.position); b.m.quaternion.copy(b.body.quaternion);
        if (b.life > 6 || b.body.position.y < FLOOR_Y - 3) { scene.remove(b.m); world.removeBody(b.body); balls.splice(i, 1); }
      }
      for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i]; s.t += dt; s.v.y -= 11 * dt; s.m.position.addScaledVector(s.v, dt);
        s.m.rotation.x += s.r.x * dt; s.m.rotation.y += s.r.y * dt; s.m.rotation.z += s.r.z * dt;
        const onTable = Math.abs(s.m.position.x) < TABLE.w / 2 && Math.abs(s.m.position.z) < TABLE.d / 2;
        const gy = onTable ? 0.02 : FLOOR_Y + 0.02;
        if (s.m.position.y < gy && (onTable ? s.m.position.y > -0.3 : true)) { s.m.position.y = gy; s.v.multiplyScalar(0.3); s.v.y = Math.abs(s.v.y) * 0.3; s.r.multiplyScalar(0.5); }
        if (s.t > 2.2) { scene.remove(s.m); shards.splice(i, 1); }
      }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
};
