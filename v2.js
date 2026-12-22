// ===== ახალი დიზაინი: მთავარი სცენა, ტელეფონის ქვედა მენიუ, ტრეილერი, გადასვლები =====
(() => {
const { P, byId, t, esc, gel, off, pname, pdesc, pbadge, thumb, ytId, openProduct, reduce, canHover, catF, lang } = XSG;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const T = {
  ka: { top: 'ყველა თამაში ერთ სივრცეში', home: 'მთავარი', search: 'ძიება', trailer: 'ტრეილერი', more: 'დეტალურად' },
  en: { top: 'Every game in one space', home: 'Home', search: 'Search', trailer: 'Trailer', more: 'Details' },
  ru: { top: 'Все игры в одном месте', home: 'Главная', search: 'Поиск', trailer: 'Трейлер', more: 'Подробнее' }
};
const x = k => T[lang()][k];
const PLAY = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4.500v15l13-7.500z"/></svg>';

// ---------- სცენა ----------
const games = P.filter(catF('games')).filter(p => p.img);
// ერთი თამაშის ორი გამოცემა სცენაზე ორჯერ არ ჩანს; ყოველ შემოსვლაზე სხვა თამაში იწყებს
const base = p => p.name.toLowerCase().split(/[—–:]/)[0].replace(/[^a-z0-9]/g, '');
const H = [...games.filter(p => p.top), ...games.filter(p => !p.top)].filter((p, i, a) => a.findIndex(q => base(q) === base(p)) === i).slice(0, 9), N = H.length;
const hx = $('#home'), stage = $('#hxStage'), info = $('#hxInfo'), dots = $('#hxDots'), bg = $$('.hxBg img');
const first = Math.floor(Math.random() * N);
let pos = first, aim = first, shown = -1, raf = 0, W = 300, timer = 0, visible = true, bgi = 0, wide = true;
stage.innerHTML = H.map((p, i) => `<button type="button" class="hc" data-i="${i}" tabindex="-1" aria-label="${esc(pname(p))}"><img class="mfg" src="${esc(thumb(p.img))}" alt="" draggable="false" ><i></i></button>`).join('');
const C = $$('.hc');
const mod = n => ((n % N) + N) % N;
const wrap = d => { d = mod(d); return d > N / 2 ? d - N : d; };

// ყდის მთავარი ფერი — გვერდი მისი ფერით ინათებს
const AC = {};
function accent(img, id) {
  if (AC[id]) return AC[id];
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data, B = Array.from({ length: 18 }, () => [0, 0]);
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), df = mx - mn; if (df < .15 || mx < .2) continue;
      let h = mx === r ? ((gg - b) / df + 6) % 6 : mx === gg ? (b - r) / df + 2 : (r - gg) / df + 4; h *= 60;
      const w = df * mx, k = Math.floor(h / 20) % 18; B[k][0] += w; B[k][1] += w * h;
    }
    const m = B.reduce((a, b) => b[0] > a[0] ? b : a);
    return AC[id] = m[0] > 4 ? `hsl(${Math.round(m[1] / m[0])} 72% 56%)` : 'hsl(285 45% 56%)';
  } catch (e) { return 'hsl(285 45% 56%)'; }
}
function place() {
  for (let i = 0; i < N; i++) {
    const d = wrap(i - pos), a = Math.abs(d), s = Math.sign(d), n = Math.min(a, 1), el = C[i];
    const off = a > 3.4;
    el.style.visibility = off ? 'hidden' : 'visible'; if (off) continue;
    const xx = s * (n * W * .74 + Math.max(0, a - 1) * W * .46);
    el.style.transform = `translate3d(${xx.toFixed(1)}px,0,${(-n * W * .42 - Math.max(0, a - 1) * W * .3).toFixed(1)}px) rotateY(${(-s * n * 38).toFixed(2)}deg)`;
    el.style.zIndex = 20 - Math.round(a * 4);
    el.style.setProperty('--dim', Math.min(.72, a * .3).toFixed(3));
    const lim = d < 0 && wide ? 1.9 : 3.4; // კომპიუტერზე მარცხნივ ტექსტია
    el.style.opacity = Math.min(1, Math.max(0, (lim - a) / .8)).toFixed(2);
  }
}
function loop() {
  raf = 0; const d = aim - pos;
  if (Math.abs(d) < .002) { pos = aim; place(); return; }
  pos += d * .13; place(); raf = requestAnimationFrame(loop);
}
const kick = () => { if (reduce) { pos = aim; place(); } else if (!raf) raf = requestAnimationFrame(loop); };
function show(i) {
  if (i === shown) return; shown = i; const p = H[i], im = C[i].querySelector('img');
  C.forEach((c, k) => c.classList.toggle('on', k === i));
  const tint = () => { if (shown === i) document.documentElement.style.setProperty('--ac', accent(im, p.id)); };
  im.complete && im.naturalWidth ? tint() : im.addEventListener('load', tint, { once: true });
  bgi ^= 1; bg[bgi].src = thumb(p.img); bg[bgi].classList.add('on'); bg[bgi ^ 1].classList.remove('on');
  text();
  [...dots.children].forEach((b, k) => b.setAttribute('aria-current', k === i));
}
function text() {
  const p = H[shown], y = ytId(p.trailer);
  info.innerHTML = `<div class="hxIn"><p class="hxTags">${off(p) ? `<b>−${off(p)}%</b>` : ''}<span>${esc(p.badge ? pbadge(p) : p.platform)}</span></p>
    <h2>${esc(pname(p))}</h2><p class="hxDesc">${esc(pdesc(p))}</p>
    <p class="hxPrice"><b>${gel(p.price)}</b>${p.old ? `<s>${gel(p.old)}</s>` : ''}</p>
    <div class="hxBtns"><button type="button" class="btn gold" data-add="${esc(p.id)}">${esc(t('btn.add'))}</button><button type="button" class="btn ghost" ${y ? `data-tr="${esc(y)}"` : `data-open="${esc(p.id)}"`}>${y ? PLAY + esc(x('trailer')) : esc(x('more'))}</button></div></div>`;
}
function to(n, user) { aim = n; show(mod(Math.round(aim))); kick(); auto(user ? 12000 : 6000); }
function auto(ms) { clearTimeout(timer); if (!reduce && visible && !document.hidden) timer = setTimeout(() => to(Math.round(aim) + 1), ms); }
dots.innerHTML = H.map((p, i) => `<button type="button" data-d="${i}" aria-label="${esc(pname(p))}"></button>`).join('');
dots.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) to(aim + wrap(+b.dataset.d - Math.round(aim)), 1); });
$('.hxNav').addEventListener('click', e => { const b = e.target.closest('[data-hx]'); if (b) to(Math.round(aim) + +b.dataset.hx, 1); });
// თითით / მაუსით გადაწევა
let dn = null, moved = 0;
stage.addEventListener('pointerdown', e => { if (e.button) return; dn = { x: e.clientX, a: aim, t: performance.now() }; moved = 0; clearTimeout(timer); });
addEventListener('pointermove', e => { if (!dn) return; moved = e.clientX - dn.x; if (Math.abs(moved) > 6) { aim = dn.a - moved / (W * .8); kick(); stage.classList.add('drag'); } });
const up = () => { if (!dn) return; const v = moved / Math.max(60, performance.now() - dn.t), a = dn.a; dn = null; stage.classList.remove('drag');
  let n = Math.round(aim); if (n === Math.round(a) && Math.abs(moved) > 24 && Math.abs(v) > .25) n -= Math.sign(moved); if (Math.abs(moved) > 6) to(n, 1); else auto(12000); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
stage.addEventListener('click', e => { const c = e.target.closest('.hc'); if (!c || Math.abs(moved) > 6) return; const i = +c.dataset.i; if (i === shown) XSG.morph(H[i].id, c); else to(aim + wrap(i - Math.round(aim)), 1); });
document.addEventListener('keydown', e => { if (!/Arrow(Left|Right)/.test(e.key) || !visible || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $$('.overlay').some(o => !o.hidden)) return; to(Math.round(aim) + (e.key === 'ArrowRight' ? 1 : -1), 1); });
const size = () => { wide = innerWidth > 760; W = C[0].offsetWidth; place(); }; addEventListener('resize', size);
new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? auto(6000) : clearTimeout(timer); }, { threshold: .25 }).observe(hx);
document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : auto(6000));
if (canHover && !reduce) {
  hx.addEventListener('pointermove', e => { stage.style.setProperty('--px', ((e.clientX / innerWidth - .5) * -7).toFixed(2) + 'deg'); stage.style.setProperty('--py', ((e.clientY / innerHeight - .5) * 5).toFixed(2) + 'deg'); });
  info.addEventListener('pointerenter', () => clearTimeout(timer)); info.addEventListener('pointerleave', () => auto(5000));
  // ბარათზე მაუსის მიტანისას მისი ყდის ფერი ინათებს
  document.addEventListener('pointerover', e => { const c = e.target.closest('.card'); if (!c || c.dataset.ac) return; const im = c.querySelector('img.mfg'); if (im && im.complete && im.naturalWidth) { c.dataset.ac = 1; c.style.setProperty('--cac', accent(im, c.dataset.pid)); } });
}

// ---------- ყდა პროდუქტის გვერდად გადაიქცევა ----------
XSG.morph = (id, el) => {
  const im = el && el.closest('.card,.hc')?.querySelector('img.mfg:not(.cut)');
  if (!document.startViewTransition || reduce || !im || !$('#pmodal').hidden) return openProduct(id);
  im.style.viewTransitionName = 'cover'; let ci;
  const vt = document.startViewTransition(() => { im.style.viewTransitionName = ''; openProduct(id); ci = $('.ppCi'); if (ci) ci.style.viewTransitionName = 'cover'; });
  vt.ready.catch(() => {}); vt.finished.catch(() => {}).then(() => { if (ci) ci.style.viewTransitionName = ''; });
};
let dockIO;
document.addEventListener('xsg:product', e => {
  const p = e.detail, body = $('#pmBody'), ci = $('.ppCi');
  if (ci) { const full = p.img, i = new Image(), th = $(`.card[data-pid="${CSS.escape(p.id)}"] img.mfg`); if (thumb(full) !== full && th && th.complete) { ci.src = thumb(full); i.onload = () => { if (ci.isConnected) ci.src = full; }; i.src = full; }
    const set = () => body.style.setProperty('--ac', accent(ci, p.id)); ci.complete && ci.naturalWidth ? set() : ci.addEventListener('load', set, { once: true }); }
  if (p.img) $('.ppHero').insertAdjacentHTML('afterbegin', `<img class="ppGlow" src="${esc(thumb(p.img))}" alt="" aria-hidden="true">`);
  // ტელეფონზე ყიდვის ღილაკი ყოველთვის ხელთ არის
  body.insertAdjacentHTML('beforeend', `<div class="ppDock"><span><small>${esc(pname(p))}</small><b>${gel(p.price)}</b></span><button type="button" class="btn gold">${esc(t('btn.add'))}</button></div>`);
  const dock = $('.ppDock'); dock.querySelector('button').addEventListener('click', () => $('#pmAdd').click());
  dockIO?.disconnect(); dockIO = new IntersectionObserver(es => dock.classList.toggle('up', !es[0].isIntersecting)); dockIO.observe($('.ppBtns'));
});

// ---------- ტრეილერი ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tr]'); if (!b) return; clearTimeout(timer);
  const d = document.createElement('dialog'); d.className = 'trDlg';
  d.innerHTML = `<button type="button" aria-label="×">×</button><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.tr)}?autoplay=1&rel=0&playsinline=1" title="trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(b.dataset.tr)}">${esc(t('pp.watchYt'))}</a>`;
  document.body.appendChild(d); d.showModal(); d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('button')) d.close(); }); d.addEventListener('close', () => { d.remove(); auto(8000); });
});

// ---------- ტელეფონის ქვედა მენიუ ----------
$('#tabSearch').addEventListener('click', () => $('#openSearch').click());
$('#tabCart').addEventListener('click', () => $('#openCart').click());
const cnt = $('#cartCount'), tc = $('#tabCart em'), sync = () => { tc.textContent = cnt.textContent; tc.classList.toggle('zero', cnt.classList.contains('zero')); };
new MutationObserver(sync).observe(cnt, { childList: true, characterData: true, subtree: true, attributes: true }); sync();
const secs = [['#home', 0], ['#catalog', 1], ['#gamepass', 3]].map(([s, i]) => [$(s), $('#tabs').children[i]]);
const so = new IntersectionObserver(es => es.forEach(e => { const s = secs.find(q => q[0] === e.target); if (e.isIntersecting) secs.forEach(q => q[1].classList.toggle('on', q === s)); }), { rootMargin: '-45% 0px -45% 0px' }); secs.forEach(s => so.observe(s[0]));

const words = () => $$('[data-x]').forEach(el => { el.textContent = x(el.dataset.x); });
document.addEventListener('xsg:render', () => { words(); if (shown >= 0) text(); });
let cols = 0; addEventListener('resize', () => { const n = getComputedStyle($('#grid')).gridTemplateColumns.split(' ').length; if (cols && n !== cols) document.querySelector('#chips [aria-pressed="true"]')?.click(); cols = n; });
words(); size(); show(first); auto(6000);
})();
