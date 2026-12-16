// საახალწლო ფიფქები — გამოსართავად წაშალე ეს ფაილი ან index.html-ში მისი <script> ხაზი
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.id = 'snow'; c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const x = c.getContext('2d'); let W, H, dpr, flakes = [];
  const N = () => Math.round(Math.min(40, innerWidth / 32));
  const mk = top => { const r = Math.random() ** 2 * 2 + .6; return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r, s: .25 + r * .32, w: Math.random() * 6.28, ws: .004 + Math.random() * .012, a: .12 + Math.random() * .3, star: r > 2.1 }; };
  const size = () => { dpr = 1; W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); const n = N(); while (flakes.length < n) flakes.push(mk(false)); flakes.length = n; };
  size(); addEventListener('resize', size);
  const star = (f) => { x.save(); x.translate(f.x, f.y); x.rotate(f.w); x.strokeStyle = `rgba(255,255,255,${f.a})`; x.lineWidth = .9; x.beginPath();
    for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); x.moveTo(-f.r * 1.6, 0); x.lineTo(f.r * 1.6, 0); } x.stroke(); x.restore(); };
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
