/* =========================================================
   OYUN SÜRELERİ (Aşama 34) — hangi bölüm ne kadar oynandı?
   Arka planda sessizce sayar; Ebeveyn Ayarları → "Oyun süreleri" ekranında görülür.
   - Yalnızca ekran açıkken ve son 45 sn içinde dokunulmuşken süre eklenir (telefon bırakılınca saymaz).
   - Veriler bu cihazda saklanır (localStorage 'alenStats'); başka cihazla paylaşılmaz.
   Kayıt: { items: { 'act:penguin': { sec, opens, last, days: { '2027-01-01': sec } } }, since }
   ========================================================= */
const Stats = (() => {
  const KEY = 'alenStats', TICK = 5, IDLE_MS = 45000;
  let data = null, cur = null, lastInput = Date.now(), dirty = false;
  const load = () => { if (data) return data; try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { data = null; } if (!data || !data.items) data = { items: {}, since: today() }; return data; };
  const save = () => { if (!dirty) return; dirty = false; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* depolama kapalıysa yoksay */ } };
  function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
  const item = (k) => { const it = load().items; return it[k] || (it[k] = { sec: 0, opens: 0, last: '', days: {} }); };
  function start(key) {           // bir oyun/bölüm açıldı
    stop(); cur = key; lastInput = Date.now();
    const x = item(key); x.opens++; x.last = today(); dirty = true; save();
  }
  function stop() { if (cur) { cur = null; save(); } }
  setInterval(() => {
    if (!cur || document.hidden || Date.now() - lastInput > IDLE_MS) return;
    const x = item(cur), d = today();
    x.sec += TICK; x.days[d] = (x.days[d] || 0) + TICK; x.last = d; dirty = true;
    // gün kayıtları 60 günü geçmesin
    const ks = Object.keys(x.days); if (ks.length > 60) ks.sort().slice(0, ks.length - 60).forEach(k => delete x.days[k]);
  }, TICK * 1000);
  setInterval(save, 20000);
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastInput = Date.now(); }, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  const fmt = (s) => s >= 3600 ? `${Math.floor(s / 3600)} sa ${Math.round(s % 3600 / 60)} dk` : s >= 60 ? `${Math.round(s / 60)} dk` : `${s} sn`;
  /* Özet: [{ key, sec, opens, last, week, today }] — süreye göre sıralı */
  function summary() {
    const d = load(), t = today(), wk = []; for (let i = 0; i < 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); wk.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`); }
    return Object.entries(d.items).map(([key, v]) => ({ key, sec: v.sec, opens: v.opens, last: v.last, today: v.days[t] || 0, week: wk.reduce((a, k) => a + (v.days[k] || 0), 0) })).sort((a, b) => b.sec - a.sec);
  }
  const reset = () => { data = { items: {}, since: today() }; dirty = true; save(); };
  return { start, stop, summary, reset, fmt, since: () => load().since };
})();
