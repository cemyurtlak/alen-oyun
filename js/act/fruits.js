/* =========================================================
   MEYVE KAVANOZU (Aşama 30)
   İçi görünen büyük bir cam kavanoz. Ekrana dokundukça dokunulan hizadan kavanoza bir meyve düşer
   (sıradaki meyve üstte asılı görünür). Meyveler gerçekçi düşer, yuvarlanır, birbirini iter.
   AYNI TÜRDEN 3 (ya da daha çok) meyve birbirine değerse hepsi AYNI ANDA konfeti saçarak patlar,
   meyvenin adı söylenir (Elma! Apple!). Kavanoz ağzına kadar dolarsa hepsi patlar, yeniden başlar.
   Fizik: kendi 2B daire fiziğimiz (Verlet + çakışma çözme), Fluent 3B meyve görselleri.
   ========================================================= */
G.activities.fruits = () => {
  const id = G.newFlow();
  const root = G.screen('fruitjar', G.topbar(`${pic('🍓', 'title-ic')} Meyve Kavanozu <small>Fruit Jar</small>`) + `
    <div class="fj-wrap" id="fjWrap">
      <canvas id="fjc"></canvas>
      <div class="r3-hint fj-hint" id="fjHint">${pic('👆')}</div>
    </div>`);
  G.bindHome(root);
  let stopped = false;
  G.onLeave(() => { stopped = true; });

  const $ = (s) => root.querySelector(s);
  const wrap = $('#fjWrap'), canvas = $('#fjc'), ctx = canvas.getContext('2d');
  const ALL = CATEGORIES.find(c => c.id === 'fruits').items.filter(f => ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐', '🍒', '🍋', '🍑', '🥝'].includes(f.emoji));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const imgs = {};
  for (const f of ALL) { const im = new Image(); im.src = imgSrc(f.emoji); imgs[f.emoji] = im; }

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
  let lastBump = 0;
  const SFX = {
    drop: () => tone(700, 350, 0.12, 'sine', 0.15),
    bump: (v) => { const n = performance.now(); if (n - lastBump < 60) return; lastBump = n; tone(220, 120, 0.1, 'sine', 0.12 * v); },
    pop: (k) => { tone(400 + k * 90, 1400 + k * 150, 0.14, 'sine', 0.32); tone(1800, 2600, 0.12, 'triangle', 0.07, 0.04); },
    sparkle: () => { for (let i = 0; i < 6; i++) { const f = 1500 + i * 260; tone(f, f, 0.12, 'sine', 0.05, i * 0.05); } }
  };

  /* ---------- Kavanoz ve fizik ---------- */
  let W = 0, H = 0, dpr = 1, J = null, R = 30;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = wrap.clientWidth; H = wrap.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const top = Math.max(150, H * 0.21), jw = Math.min(W * 0.9, H * 0.62), jh = H - top - 26;
    const old = J;
    J = { l: (W - jw) / 2, r: (W + jw) / 2, t: top, b: top + jh, w: jw };
    R = jw / 11;
    if (old) for (const f of fruits) { f.x = J.l + (f.x - old.l) / old.w * jw; f.px = f.x; f.y = J.b - (old.b - f.y) / old.w * jw; f.py = f.y; f.r = R * f.k; }
  }
  const fruits = [];
  let pool = [], next = null, dropX = 0, lastDrop = 0, round = 0, popped = 0;
  function newRound() {
    round++;
    pool = G.shuffle(ALL).slice(0, 4);        // her turda 4 çeşit meyve: eşleşmeler sık olsun
    next = pick();
  }
  function pick() {
    // çoğunlukla kavanozda zaten olan (ve 2'li kalmış) bir türü ver: küçük çocuk için eşleşme kolaylaşsın
    const counts = {};
    for (const f of fruits) if (!f.pop) counts[f.t.emoji] = (counts[f.t.emoji] || 0) + 1;
    if (Math.random() < 0.45) { const c = pool.filter(p => counts[p.emoji] === 2 || counts[p.emoji] === 1); if (c.length) return c[Math.floor(Math.random() * c.length)]; }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function drop(x) {
    const now = performance.now();
    if (now - lastDrop < 260 || !next) return;
    lastDrop = now;
    $('#fjHint').classList.add('hide');
    const k = 0.92 + Math.random() * 0.12;
    const r = R * k, cx = Math.max(J.l + r + 2, Math.min(J.r - r - 2, x)), y = J.t - r * 0.2;
    fruits.push({ x: cx, y, px: cx + rnd(-0.6, 0.6), py: y - 2, r, k, t: next, ang: rnd(-0.4, 0.4), pop: 0, born: now });
    SFX.drop();
    next = pick();
  }
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const rc = canvas.getBoundingClientRect();
    dropX = e.clientX - rc.left;
    drop(dropX);
  });
  canvas.addEventListener('pointermove', (e) => { const rc = canvas.getBoundingClientRect(); dropX = e.clientX - rc.left; });

  /* ---------- Eşleşme: aynı türden 3+ meyve birbirine değiyor mu? ---------- */
  let queue = Promise.resolve(), pending = 0;
  function enqueue(job, force) {
    if (pending >= 3 && !force) return;
    pending++;
    queue = queue.then(async () => { try { if (G.alive(id)) await job(); } catch (e) { /* yoksay */ } pending--; });
  }
  const confetti = [];
  const CONF = ['#ff4d4d', '#ffd93d', '#4aa8ff', '#55d66b', '#ff9a2e', '#c07bff', '#ff7ac8'];
  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(120, 420);
      confetti.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 180, rot: rnd(0, 6), vr: rnd(-12, 12), c: CONF[i % CONF.length], w: rnd(6, 11), h: rnd(4, 7), t: 0 });
    }
  }
  function findMatches() {
    const live = fruits.filter(f => !f.pop);
    const seen = new Set();
    for (const f of live) {
      if (seen.has(f)) continue;
      const grp = [f], st = [f]; seen.add(f);
      while (st.length) {
        const a = st.pop();
        for (const b of live) if (!seen.has(b) && b.t === a.t && Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r + R * 0.12) { seen.add(b); grp.push(b); st.push(b); }
      }
      if (grp.length >= 3) popGroup(grp);
    }
  }
  function popGroup(grp) {
    const k = popped++ % 5;
    for (const f of grp) { f.pop = 0.001; burst(f.x, f.y, 22); }
    SFX.pop(k); SFX.sparkle();
    const t = grp[0].t, r0 = round;
    enqueue(async () => { if (r0 === round) await Speech.seq(G.both(t.tr + '!', t.en + '!')); });
  }
  let fullT = 0, clearing = false;
  function clearJar() {
    clearing = true;
    for (const f of fruits) if (!f.pop) { f.pop = 0.001; burst(f.x, f.y, 10); }
    SFX.sparkle();
    const r0 = round;
    enqueue(async () => {
      await Promise.race([G.celebrate(), G.wait(3500)]);
      if (stopped || r0 !== round) return;
      clearing = false; fullT = 0; newRound();
    }, true);
  }

  /* ---------- Fizik adımı (Verlet) ---------- */
  function step(h) {
    const g = J.w * 2.2;   // yerçekimi (kavanoz boyuna göre)
    for (const f of fruits) {
      if (f.pop) continue;
      const vx = (f.x - f.px) * 0.995, vy = (f.y - f.py) * 0.995;
      f.px = f.x; f.py = f.y;
      f.x += vx; f.y += vy + g * h * h;
    }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < fruits.length; i++) {
        const a = fruits[i]; if (a.pop) continue;
        for (let j = i + 1; j < fruits.length; j++) {
          const b = fruits[j]; if (b.pop) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, m = a.r + b.r;
          if (d2 < m * m && d2 > 0.0001) {
            const d = Math.sqrt(d2), o = (m - d) / 2, nx = dx / d, ny = dy / d;
            a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
            if (it === 0) { const rv = Math.abs((b.x - b.px) - (a.x - a.px)) + Math.abs((b.y - b.py) - (a.y - a.py)); if (rv > R * 0.12) SFX.bump(Math.min(1, rv / (R * 0.5))); }
          }
        }
        // kavanoz duvarları ve tabanı (alt köşeler yuvarlak)
        const cr = J.w * 0.12;
        if (a.x - a.r < J.l) { a.x = J.l + a.r; }
        if (a.x + a.r > J.r) { a.x = J.r - a.r; }
        if (a.y + a.r > J.b) { a.y = J.b - a.r; a.px += (a.x - a.px) * 0.08; }       // taban sürtünmesi
        for (const sx of [-1, 1]) {   // köşe yuvarlaklığı
          const ccx = sx < 0 ? J.l + cr : J.r - cr, ccy = J.b - cr;
          const dx = a.x - ccx, dy = a.y - ccy;
          if ((sx < 0 ? dx < 0 : dx > 0) && dy > 0) { const d = Math.hypot(dx, dy); if (d > cr - a.r) { const k = (cr - a.r) / d; a.x = ccx + dx * k; a.y = ccy + dy * k; } }
        }
      }
    }
    for (const f of fruits) if (!f.pop) f.ang += (f.x - f.px) / f.r;   // yuvarlanma
  }

  /* ---------- Çizim ---------- */
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawJarBack() {
    const pad = 10, cr = J.w * 0.12;
    // gölge
    ctx.fillStyle = 'rgba(60,40,20,.18)'; ctx.beginPath(); ctx.ellipse(W / 2, J.b + 14, J.w * 0.55, 12, 0, 0, Math.PI * 2); ctx.fill();
    // cam gövde (arka yüz)
    const g = ctx.createLinearGradient(J.l, 0, J.r, 0);
    g.addColorStop(0, 'rgba(200,235,255,.55)'); g.addColorStop(0.5, 'rgba(235,248,255,.25)'); g.addColorStop(1, 'rgba(190,228,255,.55)');
    rr(J.l - pad, J.t - pad, J.w + pad * 2, J.b - J.t + pad * 2, cr + pad); ctx.fillStyle = g; ctx.fill();
  }
  function drawJarFront() {
    const pad = 10, cr = J.w * 0.12;
    rr(J.l - pad, J.t - pad, J.w + pad * 2, J.b - J.t + pad * 2, cr + pad);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(120,180,220,.75)'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
    // parlamalar
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(J.l + 6, J.t + 20, J.w * 0.06, (J.b - J.t) * 0.7, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; rr(J.r - J.w * 0.1, J.t + 40, J.w * 0.035, (J.b - J.t) * 0.45, 8); ctx.fill();
    // kavanoz ağzı (halka)
    const rg = ctx.createLinearGradient(0, J.t - 26, 0, J.t - 4);
    rg.addColorStop(0, '#d9f1ff'); rg.addColorStop(1, '#9fd0ef');
    rr(J.l - pad - 8, J.t - pad - 16, J.w + pad * 2 + 16, 18, 9); ctx.fillStyle = rg; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(90,150,200,.6)'; ctx.stroke();
  }
  function drawFruit(f, s = 1, alpha = 1) {
    const im = imgs[f.t.emoji]; if (!im || !im.complete) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.scale(s, s);
    const d = f.r * 2.3; ctx.drawImage(im, -d / 2, -d / 2, d, d);
    ctx.restore();
  }

  /* ---------- Döngü ---------- */
  resize(); newRound();
  window.addEventListener('resize', resize);
  G.onLeave(() => { window.removeEventListener('resize', resize); try { if (out) out.disconnect(); } catch (e) { /* yoksay */ } });
  if (window.__fjTest) window.__fj = { fruits, drop: (x) => { lastDrop = 0; drop(x); }, get J() { return J; } };
  let last = performance.now(), acc = 0, matchT = 0;
  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    acc += dt; const h = 1 / 120;
    while (acc >= h) { step(h); acc -= h; }
    // eşleşme kontrolü (meyve değer değmez)
    matchT += dt; if (matchT > 0.05 && !clearing) { matchT = 0; findMatches(); }
    // patlayan meyveler: büyüyüp kaybolur
    for (let i = fruits.length - 1; i >= 0; i--) { const f = fruits[i]; if (f.pop) { f.pop += dt; if (f.pop > 0.3) fruits.splice(i, 1); } }
    // kavanoz doldu mu? (yerleşmiş bir meyve ağız çizgisinin üstündeyse)
    const over = fruits.some(f => !f.pop && now - f.born > 1200 && f.y - f.r < J.t + 4 && Math.abs(f.y - f.py) < 0.5);
    fullT = over ? fullT + dt : 0;
    if (fullT > 1.2 && !clearing) clearJar();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawJarBack();
    // sıradaki meyve (kavanoz ağzının üstünde, parmağın hizasında asılı)
    if (next && !clearing) {
      const nx = Math.max(J.l + R, Math.min(J.r - R, dropX || W / 2));
      const fake = { x: nx, y: J.t - R * 1.35 + Math.sin(now / 300) * 3, r: R, ang: Math.sin(now / 500) * 0.15, t: next };
      ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(80,120,160,.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(nx, fake.y + R); ctx.lineTo(nx, J.b); ctx.stroke(); ctx.setLineDash([]);
      drawFruit(fake, 0.9, 0.95);
    }
    for (const f of fruits) { if (f.pop) drawFruit(f, 1 + f.pop * 2.2, Math.max(0, 1 - f.pop / 0.3)); else drawFruit(f); }
    drawJarFront();
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i]; c.t += dt; c.vy += 700 * dt; c.vx *= 0.99; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.globalAlpha = Math.max(0, 1 - c.t / 1.6); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
      if (c.t > 1.6 || c.y > H + 20) confetti.splice(i, 1);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
