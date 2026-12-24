// საახალწლო ფიფქები — გამოსართავად წაშალე ეს ფაილი ან index.html-ში მისი <script> ხაზი
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.id = 'snow'; c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const x = c.getContext('2d'); let W, H, dpr, flakes = [];
  const N = () => Math.round(Math.max(26, Math.min(54, innerWidth / 24)));
  // ფიფქები ერთხელ იხატება და შემდეგ მხოლოდ გადაადგილდება — გვერდს არ ამძიმებს
  const SP = [0, 1, 2].map(k => { const s = document.createElement('canvas'), n = 48; s.width = s.height = n; const g = s.getContext('2d'); g.translate(n / 2, n / 2); g.strokeStyle = '#eaf4ff'; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -21);
      const b = (y, l) => { g.moveTo(0, y); g.lineTo(-l, y - l * .8); g.moveTo(0, y); g.lineTo(l, y - l * .8); };
      if (k !== 1) b(-12, 6.5); if (k !== 2) b(-6, 4.5); if (k === 1) b(-14, 4.5); g.stroke(); } return s; });
  const mk = top => { const star = Math.random() < .62, r = star ? 3.4 + Math.random() ** 1.5 * 6 : .7 + Math.random() * 1.1; return { x: Math.random() * W, y: top ? -12 : Math.random() * H, r, s: .28 + r * (star ? .07 : .25), w: Math.random() * 6.28, ws: .004 + Math.random() * .01, a: star ? .26 + Math.random() * .4 : .15 + Math.random() * .3, star, k: Math.random() * 3 | 0 }; };
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); const n = N(); while (flakes.length < n) flakes.push(mk(false)); flakes.length = n; };
  size(); addEventListener('resize', size);
  const star = f => { x.save(); x.globalAlpha = f.a; x.translate(f.x, f.y); x.rotate(f.w * .5); x.drawImage(SP[f.k], -f.r, -f.r, f.r * 2, f.r * 2); x.restore(); };
  let run = true; document.addEventListener('visibilitychange', () => { run = !document.hidden; if (run) requestAnimationFrame(tick); });
  let last = 0, scrolling = 0;
  addEventListener('scroll', () => { clearTimeout(scrolling); scrolling = setTimeout(() => { scrolling = 0; }, 180); }, { passive: true });
  function tick(ts) {
    if (!run) return;
    if (scrolling || ts - last < 32) { requestAnimationFrame(tick); return; } last = ts;
    // პროდუქტის გვერდი ან სხვა ფანჯარა ღიაა — ფიფქები ჩერდება, რომ გვერდი არ შენელდეს
    if (document.querySelector('.overlay:not([hidden])')) { if (!c.hidden) { x.clearRect(0, 0, W, H); c.hidden = true; } requestAnimationFrame(tick); return; } else if (c.hidden) c.hidden = false;
    x.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.w += f.ws; f.y += f.s; f.x += Math.sin(f.w) * .45;
      if (f.y > H + 10) Object.assign(f, mk(true));
      if (f.star) star(f);
      else { x.beginPath(); x.fillStyle = `rgba(255,255,255,${f.a})`; x.arc(f.x, f.y, f.r, 0, 6.283); x.fill(); }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
