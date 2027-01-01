/* =========================================================
   ÇEKİÇ OYUNU — 3B gerçekçi "top çakma" tahta oyuncağı (Aşama 30'da yeniden yazıldı)
   Tahta sıranın üstünde 5 delik, deliklerde renkli lastik toplar. Bir topa (ya da yakınına)
   dokununca tahta çekiç kalkar ve topun üstüne iner: "TOK!". Top sıkışıp ezilerek deliğe girer,
   sıranın altındaki oluktan ortaya yuvarlanır ve SARMAL KAYDIRAKTAN dönerek aşağı iner (Aşama 44, Cem'in isteği),
   yerdeki tepside kendi yerine gider; rengi söylenir.
   Hepsi inince kutlama; toplar zıplayarak deliklere (başka sırayla) geri döner.
   Sesler: tahta "tok", lastik top "vıık", yuvarlanma, tepsiye düşüş (sentez).
   ========================================================= */
G.activities.pegs = () => {
  const id = G.newFlow();
  const root = G.screen('pegs3d', G.topbar(`${pic('🔨', 'title-ic')} Çekiç Oyunu <small>Hammer Time</small>`) + `
    <div class="r3-wrap" id="pgWrap3">
      <canvas id="pgc3"></canvas>
      <div class="r3-hint pg3-hint" id="pg3Hint">${pic('👆')}</div>
      <div class="pg-loading" id="pg3Load">${pic('🔨')}<span>Yükleniyor…</span></div>
    </div>`);
  G.bindHome(root);
  let stopped = false;
  G.onLeave(() => { stopped = true; });
  G.loadThree().then(() => { if (!stopped && G.alive(id)) start(); }, () => {
    const l = document.getElementById('pg3Load'); if (l) l.innerHTML = '<span>Yüklenemedi. İnterneti kontrol edin.</span>';
  });

  function start() {
    const T = window.THREE;
    const $ = (s) => root.querySelector(s);
    const wrap = $('#pgWrap3'), canvas = $('#pgc3');
    $('#pg3Load').remove();
    const BALL_COLORS = COLORS.filter(c => ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'].includes(c.key));
    const N = 5, BR = 0.4;
    Speech.preload(BALL_COLORS.map(c => [c.tr + '!', 'tr-TR']).concat(BALL_COLORS.map(c => [c.en + '!', 'en-US'])));

    /* ---------- Sesler ---------- */
    const ac = Sounds.getCtx();
    const out = ac ? ac.createGain() : null;
    if (out) { out.gain.value = 0.9; out.connect(ac.destination); }
    function tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0) {
      if (!ac) return;
      const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(dur, vol, freq, type = 'bandpass', delay = 0) {
      if (!ac) return;
      const t = ac.currentTime + delay, len = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
      s.connect(f).connect(g).connect(out); s.start(t);
    }
    const SFX = {
      knock: () => { tone(260, 150, 0.12, 'triangle', 0.5); tone(820, 600, 0.05, 'sine', 0.2); noise(0.06, 0.6, 1800); },   // tahta TOK
      squeak: () => tone(700, 260, 0.16, 'sine', 0.22, 0.03),                                                               // lastik top deliğe girerken
      roll: () => { for (let i = 0; i < 6; i++) noise(0.05, 0.12, 500, 'lowpass', i * 0.09); },
      land: () => { tone(200, 110, 0.12, 'sine', 0.3); noise(0.04, 0.25, 900); },
      hop: () => tone(400, 900, 0.14, 'sine', 0.18),
      swish: () => noise(0.12, 0.15, 1200)
    };

    /* ---------- Sahne ---------- */
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(1.75, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(40, 1, 0.1, 100);
    scene.add(new T.HemisphereLight(0xfff6e8, 0x8a7a68, 1.5));
    const sun = new T.DirectionalLight(0xffffff, 2.4);
    sun.position.set(-4, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.bias = -0.0015;
    scene.add(sun);
    function woodTex(base, dark, w = 512, h = 128, lines = 26) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (let i = 0; i < lines; i++) {
        x.strokeStyle = dark; x.globalAlpha = 0.12 + Math.random() * 0.2; x.lineWidth = 1 + Math.random() * 2.5;
        x.beginPath(); const y0 = Math.random() * h; x.moveTo(0, y0);
        for (let px = 0; px <= w; px += 16) x.lineTo(px, y0 + Math.sin(px / (40 + i * 3) + i) * (3 + i % 5));
        x.stroke();
      }
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t;
    }
    const woodA = new T.MeshStandardMaterial({ map: woodTex('#e2b47a', '#8a5a2b'), roughness: 0.65 });
    const woodB = new T.MeshStandardMaterial({ map: woodTex('#c98a4b', '#6b3f1a'), roughness: 0.7 });
    const woodC = new T.MeshStandardMaterial({ map: woodTex('#f3d29b', '#b9874a', 256, 128, 14), roughness: 0.6 });
    const shadowCast = (m) => { m.castShadow = m.receiveShadow = true; return m; };
    const box = (w, h, d, mat, x, y, z) => { const m = shadowCast(new T.Mesh(new T.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); scene.add(m); return m; };

    const FLOOR_Y = -4.7;   // sıra uzun ayaklı: altında sarmal kaydırağa yer var
    // oda: zemin ve halı
    const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshStandardMaterial({ map: woodTex('#e8cfa6', '#b08a5a', 512, 512, 40), roughness: 0.9 }));
    floor.material.map.repeat.set(4, 4); floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR_Y; floor.receiveShadow = true; scene.add(floor);
    const rug = new T.Mesh(new T.CircleGeometry(5.5, 48), new T.MeshStandardMaterial({ color: 0x8fc9ff, roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, FLOOR_Y + 0.01, 1.4); rug.receiveShadow = true; scene.add(rug);

    // tahta sıra
    const BW = 6.0, BD = 2.0;
    box(BW, 0.35, BD, woodA, 0, -0.175, 0);
    for (const sx of [-1, 1]) box(0.35, -FLOOR_Y - 0.35, BD, woodB, sx * (BW / 2 - 0.175), (FLOOR_Y - 0.35) / 2, 0);
    box(BW - 0.7, 0.28, 0.12, woodB, 0, -0.49, BD / 2 - 0.06);     // ön kuşak (altından top yuvarlanıp çıkar)
    box(BW - 0.7, 0.6, 0.12, woodB, 0, -0.6, -BD / 2 + 0.06);
    // oluk: deliklerin altında, iki yandan ortaya doğru eğimli; top buradan ortaya yuvarlanır
    const GUT_Y0 = -0.95, GUT_Y1 = -1.25, GUT_Z = 0.1;
    for (const sx of [-1, 1]) {
      const len = BW / 2 - 0.35, m = box(len, 0.08, 1.0, woodC, sx * (len / 2 + 0.05), (GUT_Y0 + GUT_Y1) / 2 - BR - 0.04, GUT_Z);
      m.rotation.z = sx * Math.atan2(GUT_Y0 - GUT_Y1, len);
      box(len, 0.3, 0.08, woodB, sx * (len / 2 + 0.05), (GUT_Y0 + GUT_Y1) / 2 - BR + 0.1, GUT_Z + 0.54).rotation.z = sx * Math.atan2(GUT_Y0 - GUT_Y1, len);
    }
    // sarmal kaydırak: ortadaki direğin çevresinde iki buçuk tur dönerek yere iner
    const HC = { x: 0, z: 1.3 }, HR = 1.12, H_TOP = GUT_Y1 - 0.15, H_BOT = FLOOR_Y + BR + 0.32, A0 = 0, A1 = Math.PI * 4.5;
    const helix = (k) => { const a = A0 + (A1 - A0) * k; return new T.Vector3(HC.x + HR * Math.sin(a), H_TOP + (H_BOT - H_TOP) * k, HC.z - HR * Math.cos(a)); };
    const HLEN = Math.hypot(HR * (A1 - A0), H_TOP - H_BOT);
    { const slideMat = new T.MeshStandardMaterial({ color: 0xffc400, roughness: 0.45 }), railMat = new T.MeshStandardMaterial({ color: 0xff5a4e, roughness: 0.45 });
      const SEG = 72, slat = new T.BoxGeometry(0.98, 0.07, HLEN / SEG * 1.25), rail = new T.BoxGeometry(0.07, 0.34, HLEN / SEG * 1.25);
      const slats = new T.InstancedMesh(slat, slideMat, SEG), railsO = new T.InstancedMesh(rail, railMat, SEG), railsI = new T.InstancedMesh(rail, railMat, SEG);
      const o = new T.Object3D(), up = new T.Vector3(0, 1, 0);
      for (let i = 0; i < SEG; i++) {
        const k = (i + 0.5) / SEG, p0 = helix(k), p1 = helix(Math.min(1, k + 0.002)), dir = p1.clone().sub(p0).normalize();
        const out3 = new T.Vector3(p0.x - HC.x, 0, p0.z - HC.z).normalize();
        o.position.copy(p0).addScaledVector(up, -BR - 0.035); o.up.copy(up); o.lookAt(o.position.clone().add(dir)); o.updateMatrix(); slats.setMatrixAt(i, o.matrix);
        o.position.copy(p0).addScaledVector(out3, 0.5).addScaledVector(up, -BR + 0.13); o.lookAt(o.position.clone().add(dir)); o.updateMatrix(); railsO.setMatrixAt(i, o.matrix);
        o.position.copy(p0).addScaledVector(out3, -0.5).addScaledVector(up, -BR + 0.13); o.lookAt(o.position.clone().add(dir)); o.updateMatrix(); railsI.setMatrixAt(i, o.matrix);
      }
      for (const m of [slats, railsO, railsI]) { m.castShadow = m.receiveShadow = true; scene.add(m); }
      const pole = shadowCast(new T.Mesh(new T.CylinderGeometry(0.16, 0.2, H_TOP - FLOOR_Y + 0.5, 20), new T.MeshStandardMaterial({ color: 0x4aa8ff, roughness: 0.5 })));
      pole.position.set(HC.x, (H_TOP + FLOOR_Y) / 2 + 0.25, HC.z); scene.add(pole);
      const cap = shadowCast(new T.Mesh(new T.SphereGeometry(0.24, 20, 14), railMat)); cap.position.set(HC.x, H_TOP + 0.55, HC.z); scene.add(cap);
    }
    // tepsi: kaydırağın çıkışında, yerde; toplar yan yana dizilir
    const EXIT = helix(1);
    const TRAY = { z: EXIT.z + 1.45, y: FLOOR_Y + BR + 0.1 };   // top merkezi
    box(BW - 0.4, 0.1, 1.3, woodA, 0, TRAY.y - BR - 0.05, TRAY.z);
    box(BW - 0.4, 0.35, 0.12, woodB, 0, TRAY.y - BR + 0.12, TRAY.z + 0.62);
    box(BW - 0.4, 0.35, 0.12, woodB, 0, TRAY.y - BR + 0.12, TRAY.z - 0.62);
    for (const sx of [-1, 1]) box(0.12, 0.35, 1.3, woodB, sx * (BW / 2 - 0.26), TRAY.y - BR + 0.12, TRAY.z);
    { const m = box(1.0, 0.07, 0.9, woodC, EXIT.x, (EXIT.y + TRAY.y) / 2 - BR + 0.02, (EXIT.z + TRAY.z - 0.62) / 2 + 0.1); m.rotation.x = 0.28; }   // çıkış rampası
    const SLOT = (n) => (n - (N - 1) / 2) * 0.95;

    // delikler
    const HX = [...Array(N)].map((_, i) => (i - (N - 1) / 2) * 1.1);
    for (const x of HX) {
      const hole = new T.Mesh(new T.CircleGeometry(BR * 0.92, 32), new T.MeshBasicMaterial({ color: 0x2a1607 }));
      hole.rotation.x = -Math.PI / 2; hole.position.set(x, 0.004, 0); scene.add(hole);
      const rim = new T.Mesh(new T.TorusGeometry(BR * 0.95, 0.05, 10, 32), woodB); rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.01, 0); scene.add(rim);
    }

    /* ---------- Toplar ---------- */
    function shuffleArr(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    const ballGeo = new T.SphereGeometry(BR, 32, 24);
    const balls = [];
    let round = 0, down = 0, traySeq = 0;
    const TOP_Y = 0.22;
    function placeTop(b) { b.state = 'top'; b.x = HX[b.hole]; b.m.position.set(b.x, TOP_Y, 0); b.m.scale.set(1, 1, 1); b.m.visible = true; }
    shuffleArr(BALL_COLORS).slice(0, N).forEach((c, i) => {
      const m = shadowCast(new T.Mesh(ballGeo, new T.MeshStandardMaterial({ color: new T.Color(c.hex), roughness: 0.35, metalness: 0.02 })));
      scene.add(m);
      const b = { m, c, hole: i, state: 'top', t: 0, x: HX[i] }; balls.push(b); placeTop(b);
    });

    /* ---------- Çekiç ---------- */
    const mallet = new T.Group(); scene.add(mallet);
    const D = new T.Vector3(-0.55, 0, -2.35);                // tutma ucundan başa
    const HEAD_H = 0.9;
    const head = new T.Group(); head.position.copy(D); mallet.add(head);
    head.add(shadowCast(new T.Mesh(new T.CylinderGeometry(0.34, 0.34, HEAD_H, 28), woodA)));
    for (const sy of [-1, 1]) { const band = new T.Mesh(new T.CylinderGeometry(0.345, 0.345, 0.12, 28), new T.MeshStandardMaterial({ color: 0xe8413c, roughness: 0.5 })); band.position.y = sy * 0.3; head.add(band); }
    { const dir = D.clone().normalize(), len = D.length() - 0.3;
      const hd = shadowCast(new T.Mesh(new T.CylinderGeometry(0.09, 0.11, len, 14), woodC));
      hd.position.copy(dir.clone().multiplyScalar(len / 2 - 0.05)); hd.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); mallet.add(hd);
      const grip = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.5, 14), new T.MeshStandardMaterial({ color: 0x4aa8ff, roughness: 0.6 }));
      grip.position.copy(dir.clone().multiplyScalar(0.1)); grip.quaternion.copy(hd.quaternion); mallet.add(grip); }
    const AXIS = new T.Vector3().crossVectors(D, new T.Vector3(0, 1, 0)).normalize();
    const RAISED = 1.0;
    const pivotFor = (x) => new T.Vector3(x, TOP_Y + BR + HEAD_H / 2, 0).sub(D);
    const IDLE = 1.45;   // beklerken dik durur: sap hiçbir topu kapatmaz
    const HOME = pivotFor(HX[N - 1] - 0.3);
    const M = { pos: HOME.clone(), from: null, to: null, theta: IDLE, phase: 'idle', t: 0, target: null, q: [] };
    function setMallet() { mallet.position.copy(M.pos); mallet.quaternion.setFromAxisAngle(AXIS, M.theta); }
    setMallet();

    /* ---------- Akış ---------- */
    let queue = Promise.resolve(), pending = 0;
    function enqueue(job, force) {
      if (pending >= 4 && !force) return;
      pending++;
      queue = queue.then(async () => { try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ } pending--; });
    }
    function request(b) {
      if (!b || b.state !== 'top' || b.queued) return;
      if (M.q.length >= 2) return;
      b.queued = true; M.q.push(b);
      $('#pg3Hint').classList.add('hide');
    }
    function impact(b) {
      SFX.knock(); SFX.squeak();
      b.queued = false; b.state = 'push'; b.t = 0;
      down++;
      const r0 = round, c = b.c;
      enqueue(async () => { if (r0 === round) await Speech.seq(G.both(c.tr + '!', c.en + '!')); });
      if (down >= N) {
        enqueue(async () => {
          if (r0 !== round) return;
          await G.wait(5200);   // son top kaydıraktan inip tepsiye varsın
          await Promise.race([G.celebrate(), G.wait(4000)]);
          if (stopped) return;
          // toplar zıplayarak başka deliklere döner
          const order = shuffleArr([...Array(N).keys()]);
          balls.forEach((bb, i) => { bb.hole = order[i]; bb.state = 'hop'; bb.t = -i * 0.18; bb.from = bb.m.position.clone(); });
          await G.wait(N * 180 + 700);
          round++; down = 0;
          $('#pg3Hint').classList.remove('hide');
        }, true);
      }
    }

    /* ---------- Girdi: dokunulan yere en yakın top ---------- */
    const tmp = new T.Vector3();
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const rc = canvas.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
      let best = null, bd = 1e9;
      for (const b of balls) if (b.state === 'top' && !b.queued) {
        tmp.copy(b.m.position).project(camera);
        const d = Math.hypot((tmp.x + 1) / 2 * rc.width - px, (1 - tmp.y) / 2 * rc.height - py);
        if (d < bd) { bd = d; best = b; }
      }
      request(best);
    });

    /* ---------- Döngü ---------- */
    function resize() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const vf = T.MathUtils.degToRad(camera.fov);
      const d = Math.max((8.2 / 2) / Math.tan(vf / 2), (6.9 / 2) / (Math.tan(vf / 2) * camera.aspect));
      camera.position.set(0, -1.2 + d * 0.5, d * 0.86 + 1.6); camera.lookAt(0, -2.05, 1.3);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);
    G.onLeave(() => {
      window.removeEventListener('resize', resize);
      try { if (out) out.disconnect(); } catch (e) { /* yoksay */ }
      renderer.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    });
    const ease = (x) => x * x * (3 - 2 * x);
    if (window.__pegTest) window.__peg = { balls, request, M };
    let last = performance.now();
    function frame(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      // çekiç: hedefe git → in (TOK) → kısa bekle → kalk
      M.t += dt;
      if (M.phase === 'idle' && M.q.length) { M.target = M.q.shift(); M.th0 = M.theta; M.from = M.pos.clone(); M.to = pivotFor(M.target.x); M.phase = 'move'; M.t = 0; SFX.swish(); }
      if (M.phase === 'move') { const k = Math.min(1, M.t / 0.16); M.pos.lerpVectors(M.from, M.to, ease(k)); M.theta = (M.th0 || RAISED) + (RAISED - (M.th0 || RAISED)) * ease(k) + Math.sin(k * Math.PI) * 0.15; if (k >= 1) { M.phase = 'down'; M.t = 0; } }
      else if (M.phase === 'down') { const k = Math.min(1, M.t / 0.09); M.theta = RAISED * (1 - k * k); if (k >= 1) { M.phase = 'hold'; M.t = 0; impact(M.target); } }
      else if (M.phase === 'hold') { M.theta = -0.03; if (M.t > 0.08) { M.phase = 'up'; M.t = 0; } }
      else if (M.phase === 'up') { const k = Math.min(1, M.t / 0.22); M.theta = RAISED * ease(k); if (k >= 1) { M.phase = 'idle'; M.t = 0; } }
      else if (M.phase === 'idle' && M.t > 0.45) { M.theta = Math.min(IDLE, M.theta + dt * 1.5); M.pos.lerp(HOME, Math.min(1, dt * 5)); }   // iş yoksa kenardaki yerine döner
      setMallet();
      // toplar
      for (const b of balls) {
        b.t += dt;
        const p = b.m.position;
        if (b.state === 'push') {          // çekiçle ezilerek deliğe girer
          const k = Math.min(1, b.t / 0.16);
          p.set(b.x, TOP_Y - k * 0.75, 0);
          const sq = Math.sin(k * Math.PI) * 0.22; b.m.scale.set(1 + sq, 1 - sq, 1 + sq);
          if (k >= 1) { b.state = 'fall'; b.t = 0; b.vy = -2; b.m.scale.set(1, 1, 1); }
        } else if (b.state === 'fall') {   // deliğin altındaki oluğa düşer
          b.vy -= 18 * dt; p.y += b.vy * dt;
          const gy = GUT_Y0 + (GUT_Y1 - GUT_Y0) * (1 - Math.abs(b.x) / (BW / 2 - 0.35));
          if (p.y <= gy) { p.y = gy; b.state = 'gutter'; b.t = 0; b.v = 0.6; SFX.land(); SFX.roll(); }
        } else if (b.state === 'gutter') { // oluktan ortaya yuvarlanır
          b.v = Math.min(3.2, b.v + 5 * dt);
          const dir = -Math.sign(p.x) || 1, nx = p.x + dir * b.v * dt;
          b.m.rotation.z -= dir * b.v * dt / BR;
          if (Math.abs(p.x) < 0.05 || Math.sign(nx) !== Math.sign(p.x)) { p.x = 0; b.state = 'drop'; b.t = 0; b.from = p.clone(); }
          else { p.x = nx; p.y = GUT_Y0 + (GUT_Y1 - GUT_Y0) * (1 - Math.abs(p.x) / (BW / 2 - 0.35)); p.z = GUT_Z; }
        } else if (b.state === 'drop') {   // oluğun ortasından kaydırağın başına atlar
          const k = Math.min(1, b.t / 0.22), to = helix(0);
          p.lerpVectors(b.from, to, k); p.y += Math.sin(k * Math.PI) * 0.12;
          if (k >= 1) { b.state = 'slide'; b.s = 0; b.v = 1.6; b.tick = 0; SFX.land(); }
        } else if (b.state === 'slide') {  // sarmal kaydıraktan dönerek iner
          b.v = Math.min(6.2, b.v + 3.2 * dt); b.s += b.v * dt;
          const k = Math.min(1, b.s / HLEN), q = helix(k), q2 = helix(Math.min(1, k + 0.004));
          p.copy(q);
          const mv = q2.sub(q).normalize(), ax = new T.Vector3(0, 1, 0).cross(mv).normalize();   // yuvarlanma ekseni: harekete dik
          b.m.rotateOnWorldAxis(ax, b.v * dt / BR);
          b.tick -= dt; if (b.tick <= 0) { b.tick = 0.42; SFX.roll(); }
          if (k >= 1) { b.state = 'tray'; b.t = 0; b.vz = Math.min(3.4, b.v); b.slot = SLOT(traySeq++ % N); }
        } else if (b.state === 'tray') {   // çıkış rampasından tepsiye girer, kendi yerine kayıp durur
          b.vz *= Math.pow(0.1, dt); p.z += b.vz * dt; b.m.rotation.x += b.vz * dt / BR;
          p.y += (TRAY.y - p.y) * Math.min(1, dt * 7);
          if (p.z > TRAY.z + 0.2) { p.z = TRAY.z + 0.2; if (b.vz > 0.6) SFX.land(); b.vz = -b.vz * 0.25; }
          if (p.z > TRAY.z - 0.35) { const dx = (b.slot - p.x) * Math.min(1, dt * 3.5); p.x += dx; b.m.rotation.z -= dx / BR; }
        } else if (b.state === 'hop') {    // yeni deliğine zıplar
          if (b.t < 0) continue;
          if (!b.hopped) { b.hopped = true; SFX.hop(); }
          const k = Math.min(1, b.t / 0.55), to = new T.Vector3(HX[b.hole], TOP_Y, 0);
          p.lerpVectors(b.from, to, k); p.y += Math.sin(k * Math.PI) * 2.2;
          b.m.rotation.x -= dt * 10;
          if (k >= 1) { b.hopped = false; b.m.rotation.set(0, 0, 0); placeTop(b); SFX.land(); }
        }
      }
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
};
