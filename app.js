// ===== პარამეტრები: აქ შეგიძლია შეცვალო =====
const SETTINGS = {
  whatsapp: '995571406633',   // ნომერი შეკვეთებისთვის (ქვეყნის კოდით, + გარეშე)
  // შეკვეთის ბოტი (CallMeBot): შეკვეთა ავტომატურად მოდის შენს WhatsApp-ზე.
  // ჩაწერე CallMeBot-ისგან მიღებული apikey. სანამ ცარიელია, მყიდველს WhatsApp გაეხსნება (ძველი გზა).
  botApiKey: '',
  // Telegram ბოტი: შეკვეთა მყისიერად მოდის Telegram-ზე. token — @BotFather-ისგან, chatId — tg.html გვერდიდან.
  telegramToken: '9278142363:AAH4yw6Mqh5om85DU_32qH1cxTt3M9hubZ8',
  telegramChatId: '9293393583',
  // ელფოსტა: ყოველი შეკვეთის ასლი ამ მისამართზე (FormSubmit; პირველ შეკვეთაზე მოვა დასადასტურებელი წერილი — დააჭირე „Activate“).
  orderEmail: '',
  deliveryFee: 10,            // ფიზიკური ნივთის მიწოდება, ₾
  freeDeliveryFrom: 200,      // ამ თანხიდან მიწოდება უფასოა
  slideSeconds: 6,            // სლაიდის ხანგრძლივობა
  // მთავარი სლაიდერი: id = პროდუქტი products.js-დან (სურათი მისი ვერტიკალური ფოტოა)
  slides: [
    { sale: true },              // საახალწლო აქცია — დასამთავრებლად წაშალე ეს ხაზი
    { id: 'grand-theft-auto-vi' },
    { id: 'ea-fc-27' },
    { id: 'call-of-duty-modern-warfare-4' },
    { id: 'ea-sports-ufc-6', img: 'img/g/ea-sports-ufc-6.webp' },
    { id: 'assassins-creed-black-flag-resynced' },
    { id: 'red-dead-redemption-2-ultimate', title: 'Red Dead Redemption 2' },
    { id: 'forza-horizon-5' },
    { brand: true }
  ]
};
// =============================================

{
document.documentElement.classList.add('js');
const P = (window.PRODUCTS || []).filter(p => !p.hidden);
const SITE_TITLE = document.title;
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gel = n => n.toFixed(2).replace(/\.00$/, '') + ' ₾';
const gel2 = n => Number(n).toFixed(2) + ' ₾';
const off = p => p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
const CARTI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>';
const addW = (id, h) => `<button class="addW ${h ? 'in' : ''}" data-add="${esc(id)}">${h ? CHECK : CARTI}<span class="lg">${esc(t(h ? 'btn.inCart' : 'btn.add'))}</span><span class="sm">${esc(t(h ? 'btn.inCart' : 'btn.addS'))}</span></button>`;
const CHECK = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ---------- ენა ----------
const FLAG = {"ka": "<svg viewBox=\"0 0 30 20\" class=\"flg\"><rect width=\"30\" height=\"20\" fill=\"#fff\"/><path d=\"M13 0h4v20h-4zM0 8h30v4H0z\" fill=\"#e8112d\"/><path d=\"M6.9 3h1.2v1.4h1.4v1.2H8.1V7H6.9V5.6H5.5V4.4h1.4zM21.9 3h1.2v1.4h1.4v1.2h-1.4V7h-1.2V5.6h-1.4V4.4h1.4zM6.9 13h1.2v1.4h1.4v1.2H8.1V17H6.9v-1.4H5.5v-1.2h1.4zM21.9 13h1.2v1.4h1.4v1.2h-1.4V17h-1.2v-1.4h-1.4v-1.2h1.4z\" fill=\"#e8112d\"/></svg>", "en": "<svg viewBox=\"0 0 60 30\" preserveAspectRatio=\"none\" class=\"flg\"><rect width=\"60\" height=\"30\" fill=\"#012169\"/><path d=\"M0 0l60 30M60 0L0 30\" stroke=\"#fff\" stroke-width=\"6\"/><path d=\"M0 0l60 30M60 0L0 30\" stroke=\"#c8102e\" stroke-width=\"2.4\"/><path d=\"M30 0v30M0 15h60\" stroke=\"#fff\" stroke-width=\"10\"/><path d=\"M30 0v30M0 15h60\" stroke=\"#c8102e\" stroke-width=\"6\"/></svg>", "ru": "<svg viewBox=\"0 0 30 20\" class=\"flg\"><rect width=\"30\" height=\"20\" fill=\"#fff\"/><rect y=\"6.67\" width=\"30\" height=\"6.67\" fill=\"#0039a6\"/><rect y=\"13.33\" width=\"30\" height=\"6.67\" fill=\"#d52b1e\"/></svg>"};
const LANGS = [['ka', 'KA', 'ქართული'], ['en', 'EN', 'English'], ['ru', 'RU', 'Русский']];
let lang = 'ka';
try { const s = localStorage.getItem('xsg-lang'); if (LANGS.some(l => l[0] === s)) lang = s; } catch (e) {}
const t = (k, ...a) => { const v = (I18N[lang] || {})[k] ?? I18N.ka[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const PI = window.PRODUCT_I18N || {};
const pname = p => {
  const x = PI[p.id] || {};
  if (lang === 'en' && (p.nameEn || x.nameEn)) return p.nameEn || x.nameEn;
  if (lang === 'ru' && (p.nameRu || x.nameRu)) return p.nameRu || x.nameRu;
  return lang === 'ka' ? p.name : p.name.replace('თვიანი', t('months'));
};
const pdesc = p => (lang === 'en' && p.descEn) || (lang === 'ru' && p.descRu) || (lang !== 'ka' && PI[p.id]?.[lang]) || p.desc;
const pabout = p => (lang === 'en' && p.aboutEn) || (lang === 'ru' && p.aboutRu) || p.about || pdesc(p);
const GENRES = ['action', 'adventure', 'racing', 'sports', 'football', 'fighting', 'shooter', 'rpg', 'openworld', 'strategy', 'family', 'coop', 'horror', 'simulation'];
const ytId = u => ((u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(u || '') ? u : '');
const BADGE = { 'საახალწლო ფასდაკლება': 'b.ny', 'ფასდაკლება': 'b.sale', 'ახალი': 'b.new', 'ჰიტი': 'b.hit', 'საუკეთესო ფასი': 'b.best', '3 თვე': 'b.3m', '6 თვე': 'b.6m' };
const saleB = p => off(p) && /^(საახალწლო ფასდაკლება|ფასდაკლება|Winter Sale.*)$/.test(p.badge || '');
const pbadge = p => p.badge ? (BADGE[p.badge] ? t(BADGE[p.badge]) : p.badge) : '';
const OPT = { 'შავი': 'opt.black', 'თეთრი': 'opt.white', 'პირად აკაუნტზე': 'opt.own', 'ახალი აკაუნტი': 'opt.new' };
const popt = o => OPT[o] ? t(OPT[o]) : o;

// ---------- სურათი ან ლამაზი ფონი ----------
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function art(p) {
  const h = hash(p.id), hue = [275, 290, 305, 320, 335, 260, 35, 20][h % 8], hue2 = (hue + 40 + (h >> 4) % 40) % 360;
  const mono = (p.name.match(/[A-Z0-9]/g) || ['X']).slice(0, 2).join('');
  return `<span class="art" style="--h:${hue};--h2:${hue2}"><span class="mono">${esc(mono)}</span><span class="an">${esc(pname(p))}</span></span>`;
}
const thumb = src => /^img\/(?!t\/)[^?]+\.(webp|jpg)$/.test(src || '') ? 'img/t/' + src.slice(4) : src;
const cmedia = p => p.card ? `<span class="cStage"></span><img class="mfg cut" src="${esc(thumb(p.card))}" data-full="${esc(p.card)}" alt="" loading="lazy" decoding="async">` : media(p, true);
const media = (p, sm) => { if (!p.img) return art(p); const u = esc(sm ? thumb(p.img) : p.img);
  return `<img class="mbg" src="${u}" alt="" aria-hidden="true" loading="lazy" decoding="async"><img class="mfg" src="${u}" data-full="${esc(p.img)}" alt="" loading="lazy" decoding="async">`; };
document.addEventListener('error', e => {
  const el = e.target;
  if (el.tagName !== 'IMG') return;
  if (el.src.includes('/img/t/') && !el.dataset.fb) { el.dataset.fb = 1; el.src = el.src.replace('/img/t/', '/img/'); return; }
  if (el.parentElement.classList.contains('cover')) {
    const p = byId[el.closest('[data-pid]')?.dataset.pid];
    if (p) el.outerHTML = art(p);
  }
}, true);

// ---------- ფონი ----------
const decor = $('.decor');
// (scroll parallax removed for smoother scrolling)

// ---------- ჰედერი ----------
const top = $('#top');
const onScroll = () => top.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// ---------- ხატულები ----------
const ICON = {
  series: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="14" y="4" width="20" height="40" rx="3"/><circle cx="24" cy="12" r="2.5" fill="currentColor"/><path d="M19 34h10M19 38h10"/></svg>',
  one: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="4" y="14" width="40" height="20" rx="3"/><circle cx="36" cy="24" r="2.5" fill="currentColor"/><path d="M10 24h14"/></svg>',
  gamepass: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="24" cy="24" r="19"/><path d="M14 15c6 3 14 13 20 19M34 15c-6 3-14 13-20 19" stroke-linecap="round"/></svg>',
  controllers: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M14 14h20c5 0 8 4 9 9l2 10c.8 4-3.5 6.5-6.5 3.5L33 31H15l-5.5 5.5C6.5 39.5 2.2 37 3 33l2-10c1-5 4-9 9-9Z"/><path d="M14 20v8M10 24h8" stroke-linecap="round"/><circle cx="32" cy="21" r="1.8" fill="currentColor"/><circle cx="36" cy="25" r="1.8" fill="currentColor"/></svg>',
  accessories: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M8 28v-4a16 16 0 0 1 32 0v4"/><rect x="5" y="27" width="9" height="14" rx="3"/><rect x="34" y="27" width="9" height="14" rx="3"/></svg>',
  sale: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M6 6h16l20 20-16 16L6 22Z"/><circle cx="15" cy="15" r="3"/><path d="m20 32 12-12" stroke-linecap="round"/></svg>',
  news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  q: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/></svg>'
};
const CATS = [
  ['games', p => p.cats.includes('series') || p.cats.includes('one')],
  ['gamepass', p => p.cats.includes('gamepass')],
  ['accessories', p => p.cats.includes('controllers') || p.cats.includes('accessories')],
  ['sale', p => p.old],
  ['all', () => true]
];
const catF = k => CATS.find(c => c[0] === k)[1];
const count = k => P.filter(catF(k)).length;

// ---------- სლაიდერი ----------
const maxOff = Math.max(0, ...P.map(off));
const SL = SETTINGS.slides.filter(s => s.sale ? maxOff : s.brand || byId[s.id]);
// აქციის სლაიდის პოსტერები: მხოლოდ ის თამაშები, რომლებსაც მართლა აქვს ფასდაკლება
const saleTop = () => { const l = P.filter(p => off(p) && /^img\/g\//.test(p.img || '')).sort((a, b) => off(b) - off(a)), f = ['ea-fc-27', 'grand-theft-auto-vi', 'ea-sports-ufc-6'].map(i => l.find(p => p.id === i)).filter(Boolean);
  return [...f, ...l.filter(p => !f.includes(p))].slice(0, 3); };
const hero = $('#home');
hero.style.setProperty('--dur', SETTINGS.slideSeconds + 's');
let cur = -1, timer = null, paused = false;
// სლაიდის ნეონის ფერი (პოსტერის მიხედვით)
const NEON = { 'grand-theft-auto-vi': '#ff5ccf', 'ea-fc-27': '#3fdcff', 'call-of-duty-modern-warfare-4': '#ffe02e', 'ea-sports-ufc-6': '#ff4d4d', 'red-dead-redemption-2': '#ff9d2e', 'forza-horizon-5': '#ff5fa8' };
const neon = id => NEON[id] || (/assassin/.test(id) ? '#45f0d0' : /red-dead/.test(id) ? '#ff9d2e' : /forza/.test(id) ? '#ff5fa8' : /call-of-duty/.test(id) ? '#ffe02e' : '#5dff94');
function renderSlides() {
  $('#slides').innerHTML = SL.map((s, i) => {
    if (s.sale) return `<div class="slide brandS saleS ${i === cur ? 'on' : ''}" role="group" aria-label="${i + 1} / ${SL.length}">
      <div class="fan">${saleTop().map((p, k) => `<button class="fn f${k}" data-open="${esc(p.id)}" aria-label="${esc(pname(p))}"><img src="${esc(thumb(p.img))}" alt="" draggable="false"><i>−${off(p)}%</i></button>`).join('')}</div>
      <div class="sIn">
        <div class="kick"><span class="nyP">❄ BIG DISCOUNT ❄</span></div>
        <p class="nyT" lang="en"><span>NEW YEAR</span> <span>SALE</span></p>
        <h2 class="nyH">${esc(t('ny.title'))}</h2>
        <p class="nyO">${t('ny.upto', maxOff)}</p>
        <div class="sBtns"><button class="btn gold" data-sale>${esc(t('ny.btn'))}</button></div>
      </div></div>`;
    if (s.brand) return `<div class="slide brandS ${i === cur ? 'on' : ''}" role="group" aria-label="${i + 1} / ${SL.length}">
      <div class="sIn">
        <div class="kick"><span class="pill">${esc(t('hero.p1'))}</span><span class="pill">${esc(t('hero.p2'))}</span></div>
        <h1 class="sTitle">${t('hero.title')}</h1>
        <p class="sDesc">${esc(t('hero.desc'))}</p>
        <div class="sPrice"><b>5.0 ★</b><s style="text-decoration:none">${esc(t('hero.reviews', BASE_REVIEWS.length))}</s></div>
        <div class="sBtns"><a class="btn gold" href="#catalog">${esc(t('hero.catalog'))}</a><a class="btn ghost" href="#gamepass">Game Pass</a></div>
      </div>
      <div class="crest3d" id="crest3d"><img src="img/logo-full.webp" alt="XBOX SPACE GEORGIA"></div></div>`;
    const p = byId[s.id], im = s.img || p.img, nm = s.title || pname(p);
    return `<div class="slide ${i === cur ? 'on' : ''}" style="--nc:${neon(p.id)}" role="group" aria-label="${i + 1} / ${SL.length}">
      <div class="bg" data-bg="${esc(thumb(im))}"></div><span class="sNeon" aria-hidden="true"></span>
      <button class="ps" data-open="${esc(p.id)}" aria-label="${esc(nm)}" tabindex="-1"><img data-src="${esc(im)}" alt="" draggable="false" decoding="async"></button>
      <div class="sIn">
        <div class="kick">${p.badge ? `<span class="pill gp">${esc(pbadge(p))}</span>` : `<span class="pill gp">${esc(p.platform)}</span>`}</div>
        <h2 class="sTitle"><button data-open="${esc(p.id)}">${esc(nm)}</button></h2>
        <p class="sDesc">${esc(pdesc(p))}</p>
        <div class="sBuy"><button class="buyG" data-buy="${esc(p.id)}">${CARTI}<span>${esc(t('hero.buy'))}</span></button>
        <div class="pFrame"><b>${gel2(p.price)}</b>${p.old ? `<s>${gel2(p.old)}</s>` : ''}</div></div>
      </div></div>`;
  }).join('');
  $('#dots').innerHTML = SL.map((s, i) => `<button class="dot ${i === cur ? 'on' : ''}" data-go="${i}" aria-label="${i + 1}">${esc(s.sale ? 'New Year Sale' : s.brand ? 'XBOX SPACE' : (s.title || pname(byId[s.id])))}</button>`).join('');
  if (cur >= 0) loadBg(cur);
}
function loadBg(i) { const sl = $$('.slide'); if (!sl.length) return; [i, (i + 1) % sl.length].forEach(k => { const b = sl[k]?.querySelector('.bg[data-bg]'); if (b) { b.style.backgroundImage = `url('${b.dataset.bg}')`; b.removeAttribute('data-bg'); } const m = sl[k]?.querySelector('img[data-src]'); if (m) { m.src = m.dataset.src; m.removeAttribute('data-src'); } }); }
function go(i) {
  i = (i + SL.length) % SL.length;
  if (i === cur) return;
  cur = i;
  loadBg(i); const sl = $$('.slide');
  sl.forEach((s, k) => s.classList.toggle('on', k === i));
  $$('.dot').forEach((d, k) => { d.classList.remove('on'); if (k === i) { void d.offsetWidth; d.classList.add('on'); } });
  restart();
}
function restart() { clearTimeout(timer); if (!paused && !reduce) timer = setTimeout(() => go(cur + 1), SETTINGS.slideSeconds * 1000); }
$('#prev').addEventListener('click', () => go(cur - 1));
$('#next').addEventListener('click', () => go(cur + 1));
$('#dots').addEventListener('click', e => { const d = e.target.closest('[data-go]'); if (d) go(+d.dataset.go); });
hero.addEventListener('mouseenter', () => { if (!canHover) return; paused = true; hero.classList.add('paused'); clearTimeout(timer); });
hero.addEventListener('mouseleave', () => { if (!canHover) return; paused = false; hero.classList.remove('paused'); const d = $('.dot.on'); if (d) { d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); } restart(); });
let sx = null;
hero.addEventListener('pointerdown', e => { sx = e.clientX; });
hero.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) { go(cur + (e.clientX < sx ? 1 : -1)); swiped = Date.now(); } sx = null; });
let swiped = 0; hero.addEventListener('click', e => { if (Date.now() - swiped < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('keydown', e => {
  if (!$$('.overlay').every(o => o.hidden) || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (hero.getBoundingClientRect().bottom < 100) return;
  if (e.key === 'ArrowRight') go(cur + 1);
  if (e.key === 'ArrowLeft') go(cur - 1);
});
if (canHover && !reduce) hero.addEventListener('pointermove', e => {
  const c = $('#crest3d'); if (!c) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  c.style.setProperty('--ry', (x * 30) + 'deg'); c.style.setProperty('--rx', (-y * 20) + 'deg');
});

// ---------- კატეგორიები ----------
const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const TILES = [
  { k: 'games', desc: 'c.gamesDesc', bg: 'img/fh6.webp', art: 'img/ufc6.webp' },
  { k: 'gamepass', desc: 'c.gpDesc', bg: 'img/gp-catalog.webp' },
  { k: 'accessories', desc: 'c.accDesc', art: 'img/pdp/v-front.webp', art2: 'img/pdpw/v-front.webp' }
];
function renderCats() {
  $('#cats').innerHTML = TILES.map(x => `<button class="ct tilt rv in ct-${x.k}" data-cat="${x.k}">
    <span class="ctBg">${x.bg ? `<img src="${esc(x.bg)}" alt="" loading="lazy">` : ''}</span><span class="ctShade"></span>
    <span class="ctArt">${x.art ? `<img class="a1" src="${esc(x.art)}" alt="" loading="lazy">` : ''}${x.art2 ? `<img class="a2" src="${esc(x.art2)}" alt="" loading="lazy">` : ''}</span>
    <span class="ctBody"><span class="ctIco">${ICON[x.k === 'games' ? 'series' : x.k] || ''}</span>
      <b>${esc(t('c.' + x.k))}</b><span class="ctDesc">${esc(t(x.desc))}</span>
      <span class="ctGo"><em>${esc(t('n.products', count(x.k)))}</em><i>${ARROW}</i></span></span></button>`).join('');
}
$('#cats').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  setCat(b.dataset.cat); $('#catalog').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});

// ---------- ბარათი ----------
function card(p) {
  const tags = (p.badge && !saleB(p) ? `<span class="tag bdg">${esc(pbadge(p))}</span>` : '') + (p.views || p.model3d ? '<span class="tag t3d">3D</span>' : '') + (off(p) ? `<span class="tag off">−${off(p)}%</span>` : '');
  return `<article class="card tilt" data-pid="${esc(p.id)}">
    <span class="shine"></span>
    <button class="cover" data-open="${esc(p.id)}" aria-label="${esc(pname(p))}">${cmedia(p)}<span class="tags">${tags}</span></button>
    <div class="cBody">
      <button class="cName" data-open="${esc(p.id)}">${esc(pname(p))}</button>
      <div class="cFoot"><div class="cPrice"><span class="price">${gel(p.price)}</span>${p.old ? `<s>${gel(p.old)}</s>` : ''}</div>
      ${addW(p.id, inCart(p.id))}</div>
    </div></article>`;
}
const renderRail = () => { $('#rail').innerHTML = P.filter(p => p.top).map(card).join(''); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rail]'); if (!b) return;
  const r = $('#rail'); r.scrollBy({ left: +b.dataset.rail * r.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' });
});

// ---------- კატალოგი ----------
let cat = 'games', page = 1, gridList = [];
const PER = 16;
function renderChips() { $('#chips').innerHTML = CATS.map(([k]) => `<button data-c="${k}" aria-pressed="${k === cat}">${esc(t('c.' + k))}<small>${count(k)}</small></button>`).join(''); }
function setCat(k) { cat = k; page = 1; $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x.dataset.c === k)); renderGrid(); }
$('#chips').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setCat(b.dataset.c); });
$('#sort').addEventListener('change', () => { page = 1; renderGrid(); });
function renderGrid() {
  const list = P.filter(catF(cat));
  const s = $('#sort').value;
  if (s === 'low') list.sort((a, b) => a.price - b.price);
  if (s === 'high') list.sort((a, b) => b.price - a.price);
  if (s === 'sale') list.sort((a, b) => off(b) - off(a));
  gridList = list;
  const pages = Math.max(1, Math.ceil(list.length / PER)); page = Math.min(page, pages);
  $('#grid').innerHTML = list.slice((page - 1) * PER, page * PER).map(card).join('');
  $('#pager').innerHTML = pages < 2 ? '' : `<button data-pg="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="${esc(t('pg.prev'))}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>` +
    Array.from({ length: pages }, (_, i) => `<button data-pg="${i + 1}" ${i + 1 === page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') +
    `<button data-pg="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="${esc(t('pg.next'))}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>`;
  $('#empty').hidden = list.length > 0;
  $('#countLine').textContent = t('n.products', list.length) + (cat !== 'all' ? ' · ' + t('c.' + cat) : '');
}

$('#pager').addEventListener('click', e => {
  const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return;
  page = +b.dataset.pg; renderGrid(); $('#catalog').scrollIntoView({ behavior: 'instant' });
  if (!reduce) $('#grid').animate([{ opacity: .25, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
});
// მეზობელი გვერდების სურათები წინასწარ იტვირთება, რომ გადასვლა მყისიერი იყოს
const gridSeen = new Set();
if ('IntersectionObserver' in window) new IntersectionObserver(e => { if (!e[0].isIntersecting) return;
  [page + 1, page - 1].forEach(n => gridList.slice((n - 1) * PER, n * PER).forEach(p => { const u = p.card || p.img; if (n > 0 && u && !gridSeen.has(u)) { gridSeen.add(u); new Image().src = thumb(u); } })); }, { rootMargin: '1500px 0px' }).observe($('#pager'));


// ---------- AI დამხმარე ----------
const GEN = {
  racing: { k: ['რბოლ', 'მანქან', 'რეის', 'ავტო', 'race', 'racing', 'car', 'drive', 'гонк', 'машин', 'авто'], ids: ['forza-horizon-6', 'forza-horizon-5', 'need-for-speed-heat', 'need-for-speed-payback', 'the-crew-motorfest', 'assetto-corsa-competizione'] },
  shooter: { k: ['შუტერ', 'სროლ', 'ომ', 'იარაღ', 'სნაიპ', 'shoot', 'fps', 'war', 'gun', 'sniper', 'cod', 'call of duty', 'battlefield', 'стрел', 'шутер', 'войн', 'снайп'], ids: ['call-of-duty-modern-warfare-4', 'call-of-duty-black-ops-cold-war', 'cod-black-ops-4', 'call-of-duty-vanguard', 'cod-wwii-gold-edition', 'battlefield-1', 'sniper-elite-5', 'far-cry-6', 'far-cry-5'] },
  fight: { k: ['ბრძოლ', 'ჩხუბ', 'მებრძოლ', 'კრივ', 'fight', 'mma', 'ufc', 'mortal', 'box', 'драк', 'бои', 'файт', 'бокс'], ids: ['ea-sports-ufc-6', 'ea-sports-ufc-5', 'mortal-kombat-1', 'mortal-kombat-11', 'ea-sports-ufc-4', 'naruto-ultimate-ninja-storm'] },
  football: { k: ['ფეხბურთ', 'ფიფა', 'football', 'soccer', 'fifa', 'fc ', 'футбол', 'фифа'], ids: ['ea-fc-27', 'fc-26', 'ea-fc-25'] },
  sport: { k: ['სპორტ', 'კალათბურთ', 'sport', 'basket', 'nba', 'спорт', 'баскет'], ids: ['nba-2k26', 'fc-26', 'ea-fc-27', 'ea-sports-ufc-6', 'assetto-corsa-competizione'] },
  open: { k: ['ღია', 'სამყარო', 'gta', 'ჯითიეი', 'open', 'world', 'sandbox', 'открыт', 'мир', 'гта'], ids: ['grand-theft-auto-vi', 'gta-5', 'red-dead-redemption-2-ultimate', 'the-witcher-3-wild-hunt', 'elden-ring', 'forza-horizon-6', 'hogwarts-legacy', 'assassins-creed-shadows'] },
  rpg: { k: ['ფენტეზ', 'მაგი', 'ჯადო', 'რპგ', 'rpg', 'fantasy', 'magic', 'witcher', 'фэнтез', 'рпг', 'маги'], ids: ['the-witcher-3-wild-hunt', 'elden-ring', 'hogwarts-legacy', 'assassins-creed-valhalla', 'assassins-creed-odyssey', 'assassins-creed-shadows', 'assassins-creed-mirage'] },
  story: { k: ['სიუჟეტ', 'თავგადასავ', 'ისტორი', 'story', 'adventure', 'сюжет', 'приключ'], ids: ['red-dead-redemption-2-ultimate', 'a-way-out', 'the-witcher-3-wild-hunt', 'hogwarts-legacy', 'assassins-creed-mirage', 'far-cry-primal'] },
  coop: { k: ['ერთად', 'ორნი', 'ორი ', 'მეგობ', 'ძმა', 'შეყვარებ', 'coop', 'co-op', 'friend', 'together', 'two', 'multiplayer', 'online', 'вдво', 'кооп', 'друз', 'вместе'], ids: ['a-way-out', 'minecraft-legends', 'fc-26', 'ea-sports-ufc-6', 'far-cry-5', 'cod-black-ops-4', 'nba-2k26'] },
  strategy: { k: ['სტრატეგ', 'strategy', 'empire', 'стратег'], ids: ['age-of-empires-4', 'minecraft-legends'] },
  kids: { k: ['ბავშვ', 'პატარა', 'ოჯახ', 'kid', 'child', 'family', 'дет', 'ребен', 'семь'], ids: ['minecraft-legends', 'hogwarts-legacy', 'forza-horizon-5', 'fc-26', 'the-crew-motorfest'] },
  new: { k: ['ახალ', 'სიახლ', 'new', 'latest', 'нов'], ids: ['grand-theft-auto-vi', 'forza-horizon-6', 'ea-sports-ufc-6', 'ea-fc-27', 'call-of-duty-modern-warfare-4', 'assassins-creed-black-flag-resynced', 'assassins-creed-shadows', 'nba-2k26'] },
  gp: { k: ['game pass', 'გეიმ პას', 'გეიმპას', 'გამოწერ', 'pass', 'подписк', 'гейм пасс'], cat: 'gamepass' },
  ctrl: { k: ['კონტროლ', 'ჯოისტ', 'პულტ', 'controller', 'gamepad', 'joystick', 'геймпад', 'джойст', 'контрол'], cat: 'controllers' },
  acc: { k: ['აქსესუარ', 'ბატარე', 'დამტენ', 'accessor', 'battery', 'charg', 'аксесс', 'аккум', 'заряд'], cat: 'accessories' }
};
const AI_CHIPS = ['racing', 'shooter', 'fight', 'football', 'open', 'coop', 'cheap', 'gp', 'ctrl'];
const aiLog = $('#aiLog');
function aiMsg(html, who) {
  const d = document.createElement('div'); d.className = 'aiM ' + who; d.innerHTML = html; aiLog.appendChild(d);
  aiLog.scrollTo({ top: aiLog.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); return d;
}
const aiCard = p => `<div class="aiP" data-open="${esc(p.id)}"><span class="cover">${cmedia(p)}</span><span class="aiPt"><b>${esc(pname(p))}</b><span class="price">${gel(p.price)}${p.old ? `<s>${gel(p.old)}</s>` : ''}</span></span><button class="aiAdd" data-add="${esc(p.id)}" aria-label="${esc(t('btn.add'))}">+</button></div>`;
function aiThink(q, forced) {
  const s = ' ' + q.toLowerCase().replace(/[!?.,]/g, ' ') + ' ';
  if (!forced && /^\s*(გამარჯ|სალამ|hi|hello|hey|привет|здравств)/.test(s.trim()) && s.trim().split(/\s+/).length < 3) return { hi: 1 };
  const tags = forced ? (GEN[forced] ? [forced] : []) : Object.keys(GEN).filter(k => GEN[k].k.some(w => s.includes(w)));
  let max = null; const m = s.match(/(\d{2,4})\s*(₾|ლ|gel|lari|лар|л\b)?/);
  if (forced === 'cheap') max = 50; else if (m && (m[2] || /მდე|ნაკლებ|under|below|less|до|дешевл|max/.test(s))) max = +m[1];
  const cheap = forced === 'cheap' || /იაფ|cheap|budget|дешев|недорог/.test(s);
  const sale = /ფასდაკლ|აქცი|sale|discount|deal|скидк|акци/.test(s);
  const plat = /\bone\b|ვან|уан/.test(s) ? 'one' : /series|სერი|серии|сери/.test(s) ? 'series' : null;
  let list = P.slice(), score = new Map(P.map(p => [p.id, 0]));
  const cats = tags.map(k => GEN[k].cat).filter(Boolean);
  const gtags = tags.filter(k => GEN[k].ids);
  if (cats.length) list = list.filter(p => cats.some(c => c === 'controllers' ? p.cats.includes('controllers') : p.cats.includes(c)));
  else if (gtags.length || plat || max || cheap || sale) list = list.filter(p => p.cats.includes('series') || p.cats.includes('one'));
  const GMAP = { racing: 'racing', shooter: 'shooter', fight: 'fighting', football: 'football', sport: 'sports', open: 'openworld', rpg: 'rpg', story: 'adventure', coop: 'coop', strategy: 'strategy', kids: 'family' };
  gtags.forEach(k => GEN[k].ids.forEach((id, i) => score.has(id) && score.set(id, score.get(id) + 10 - i * .5)));
  gtags.forEach(k => P.forEach(p => { if ((p.genre || []).includes(GMAP[k])) score.set(p.id, score.get(p.id) + 8); }));
  if (gtags.length) list = list.filter(p => score.get(p.id) > 0);
  if (plat) list = list.filter(p => p.cats.includes(plat));
  if (max) list = list.filter(p => p.price <= max);
  if (sale) list = list.filter(p => p.old);
  list.sort((a, b) => (score.get(b.id) - score.get(a.id)) || (cheap || max ? a.price - b.price : 0) || ((b.top ? 1 : 0) - (a.top ? 1 : 0)) || ((off(b) || 0) - (off(a) || 0)));
  const label = [...tags.filter(k => k !== 'cheap').map(k => t('ai.g.' + k)), plat ? t('ai.g.' + plat) : null, sale ? t('ai.g.sale') : null, max ? t('ai.budget', max) : cheap ? t('ai.g.cheap') : null].filter(Boolean);
  if (!label.length) return { unk: 1 };
  return { list: list.slice(0, 4), label: label.join(t('ai.and')) };
}
const aiTop = () => P.filter(p => p.top).slice(0, 4);
function aiAsk(q, forced) {
  if (!q.trim()) return;
  aiMsg(esc(q), 'me');
  const typing = aiMsg('<span class="typing"><i></i><i></i><i></i></span>', 'bot');
  const r = aiThink(q, forced);
  setTimeout(() => {
    typing.remove();
    if (r.hi) return aiMsg(esc(t('ai.hi')), 'bot');
    if (r.unk) return aiMsg(`<p>${esc(t('ai.unk'))}</p><div class="aiPs">${aiTop().map(aiCard).join('')}</div>`, 'bot');
    if (!r.list.length) return aiMsg(`<p>${esc(t('ai.none'))}</p><div class="aiPs">${aiTop().map(aiCard).join('')}</div>`, 'bot');
    aiMsg(`<p>${esc(t('ai.found', r.label))}</p><div class="aiPs">${r.list.map(aiCard).join('')}</div><p class="aiMore">${esc(t('ai.more'))}</p>`, 'bot');
  }, reduce ? 50 : 650 + Math.random() * 400);
}
function renderAiSug() { $('#aiSug').innerHTML = AI_CHIPS.map(k => `<button type="button" data-ai="${k}">${esc(t('ai.c.' + k))}</button>`).join(''); }
function openAi() {
  menuOpen(false); open('#ai');
  if (!aiLog.children.length) aiMsg(esc(t('ai.hello')), 'bot');
  setTimeout(() => { if (matchMedia('(pointer:fine)').matches) $('#aiQ').focus(); }, 300);
}
$('#mAi').addEventListener('click', openAi);
$('#aiSug').addEventListener('click', e => { const b = e.target.closest('[data-ai]'); if (b) aiAsk(b.textContent.replace(/^\S+\s/, ''), b.dataset.ai); });
$('#aiForm').addEventListener('submit', e => { e.preventDefault(); const q = $('#aiQ').value; $('#aiQ').value = ''; aiAsk(q); });

// ---------- ძიება ----------
const sOv = $('#search'), q = $('#q');
const norm = s => s.toLowerCase().replace(/[™®:'’\-–—|]/g, ' ').replace(/\s+/g, ' ');
function renderSearch() {
  const v = norm(q.value.trim());
  let list;
  if (!v) list = P.filter(p => p.top).slice(0, 6);
  else list = P.filter(p => norm([p.name, pname(p), pdesc(p), p.platform].join(' ')).includes(v)).slice(0, 12);
  $('#sRes').innerHTML = (v ? '' : `<p class="sHead">${esc(t('s.popular'))}</p>`) + (list.length ? list.map(p => `
    <div class="sRow" data-pid="${esc(p.id)}">
      <button class="cover" data-open="${esc(p.id)}" aria-label="${esc(pname(p))}">${media(p)}</button>
      <button class="sName" data-open="${esc(p.id)}"><b>${esc(pname(p))}</b><small>${esc(p.platform)}</small></button>
      <span class="price">${gel(p.price)}</span>
      <button class="add ${inCart(p.id) ? 'in' : ''}" data-add="${esc(p.id)}" aria-label="${esc(t('btn.add'))}">${inCart(p.id) ? CHECK : PLUS}</button>
    </div>`).join('') : `<p class="sNone">${esc(t('s.none'))}</p>`);
}
q.addEventListener('input', renderSearch);
$('#openSearch').addEventListener('click', () => { renderSearch(); open('#search'); setTimeout(() => q.focus(), 50); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && $$('.overlay').every(o => o.hidden)) { e.preventDefault(); $('#openSearch').click(); }
});

// ---------- Game Pass ----------
let gpStart = 0;
function renderPlans() {
  const gp = P.filter(p => p.cats.includes('gamepass')).sort((a, b) => a.price - b.price);
  const one = gp.map(p => {
    const m = +((p.name.match(/(\d+)\s*თვ/) || [])[1] || 1);
    const best = false;
    const perMo = Math.round(p.price / m);
    return `<div class="poster tilt rv in ${p.poster ? '' : 'prem '}${best ? 'best' : ''}" data-pid="${esc(p.id)}"><span class="shine"></span>${best ? `<span class="flag">${esc(t('gp.best'))}</span>` : ''}
      <button class="pImg" data-open="${esc(p.id)}" aria-label="${esc(pname(p))}"><img src="${esc(p.img)}" alt="" loading="lazy">${off(p) ? `<span class="tag off">−${off(p)}%</span>` : ''}</button>
      <div class="pBody">
        <b class="pMo">${p.poster ? '' : 'Premium · '}${esc(t('gp.months', m))}</b>
        <div class="pFrame"><b>${gel(p.price)}</b>${p.old ? `<s>${gel(p.old)}</s>` : ''}</div>
        <button class="buyG" data-gp="${esc(p.id)}">${CARTI}<span>${esc(t('btn.order'))}</span></button>
      </div></div>`;
  }).join('');
  $('#plans').innerHTML = one;
  $('#gpDots').innerHTML = gp.map((_, i) => `<button data-gd="${i}" aria-label="${i + 1}"></button>`).join('');
  gpStart = Math.max(0, gp.findIndex(p => p.poster));
  // საახალწლო სათაური პაკეტების თავზე
  const top = Math.max(0, ...gp.map(off));
  $('#gpNy').innerHTML = top ? `<div class="gpNy"><b>❄ NEW YEAR SALE ❄</b><span>${t('ny.upto', top)}</span></div>` : '';
}
const plans = $('#plans');
function gpCards() { return [...plans.children]; }
let gpCur = -1, gpAnim = 0, gpRaf = 0;
const gpX = el => el.offsetLeft - (plans.clientWidth - el.offsetWidth) / 2;
function gpMark(i) {
  if (i === gpCur && plans.children[i]?.classList.contains('cur')) return; gpCur = i;
  gpCards().forEach((el, k) => el.classList.toggle('cur', k === i));
  $$('#gpDots button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
}
function gpBest() {
  const c = plans.scrollLeft; let best = 0, bd = 1e9;
  gpCards().forEach((el, i) => { const d = Math.abs(gpX(el) - c); if (d < bd) { bd = d; best = i; } });
  return best;
}
// ისარზე დაჭერისას მაშინვე გადადის: მოკლე, თანაბარი მოძრაობა
function gpGo(i, inst) {
  const n = plans.children.length; if (!n) return; i = (i + n) % n; const el = plans.children[i], id = ++gpAnim; gpMark(i);
  if (plans.scrollWidth <= plans.clientWidth + 2) return;
  const a = plans.scrollLeft, d = Math.max(0, Math.min(plans.scrollWidth - plans.clientWidth, gpX(el))) - a;
  plans.style.scrollSnapType = 'none';
  const end = () => { plans.scrollLeft = a + d; requestAnimationFrame(() => { if (id === gpAnim) { plans.style.scrollSnapType = ''; gpAnim = 0; } }); };
  if (reduce || inst || Math.abs(d) < 2) return end();
  let t0 = 0; const f = now => { if (id !== gpAnim) return; t0 = t0 || now; const k = Math.min(1, (now - t0) / 260); plans.scrollLeft = a + d * (1 - Math.pow(1 - k, 3)); k < 1 ? requestAnimationFrame(f) : end(); };
  requestAnimationFrame(f);
}
plans.addEventListener('scroll', () => { if (gpAnim || gpRaf) return; gpRaf = requestAnimationFrame(() => { gpRaf = 0; if (!gpAnim) gpMark(gpBest()); }); }, { passive: true });
plans.addEventListener('pointerdown', () => { if (gpAnim) { gpAnim = 0; plans.style.scrollSnapType = ''; } }, { passive: true });
$('#gpPrev').addEventListener('click', () => gpGo(gpCur - 1));
$('#gpNext').addEventListener('click', () => gpGo(gpCur + 1));
$('#gpDots').addEventListener('click', e => { const b = e.target.closest('[data-gd]'); if (b) gpGo(+b.dataset.gd); });
let gpW = innerWidth; addEventListener('resize', () => { if (innerWidth !== gpW) { gpW = innerWidth; gpGo(gpCur, 1); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-gp]'); if (b) { e.stopPropagation(); add(b.dataset.gp); } }, true);

// ---------- მარქი ----------
function renderMarquee() { const h = t('mq').map(x => `<span>${esc(x)}</span>`).join(''); $('#mq').innerHTML = h + h; }

// ---------- მენიუ ----------
const MENU = [['#home', 'm.home', ICON.home], ['cat:sale', 'm.sale', ICON.sale], ['#reviews', 'm.reviews', ICON.star], ['news.html', 'nw.menu', ICON.news], ['#faq', 'm.faq', ICON.q], ['#contact', 'nav.contact', ICON.phone]];
function renderMenu() {
  $('#mCats').innerHTML = TILES.map(x => `<a href="${x.k === 'gamepass' ? '#gamepass' : '#catalog'}" class="mCat mc-${x.k}" data-m="${x.k === 'gamepass' ? '#gamepass' : 'cat:' + x.k}">
    <span class="mcI">${ICON[x.k === 'games' ? 'series' : x.k]}</span><b>${esc(t('c.' + x.k))}</b><em>${count(x.k)}</em></a>`).join('');
  $('#mList').innerHTML = MENU.map(m => `<a href="${m[0].startsWith('#') || m[0].endsWith('.html') ? m[0] : '#catalog'}" data-m="${m[0]}">${m[2]}<span>${esc(t(m[1]))}</span>${m[0].startsWith('cat:') ? `<em>${count(m[0].slice(4))}</em>` : ''}</a>`).join('');
  const lb = l => `<button data-lang="${l[0]}" aria-pressed="${l[0] === lang}">${FLAG[l[0]]}<span>${esc(l[2])}</span></button>`;
  $('#lmenu').innerHTML = LANGS.map(lb).join('');
  $('#langCur').innerHTML = FLAG[lang] + `<span>${LANGS.find(l => l[0] === lang)[1]}</span>`;
}
const menu = $('#menu'), burger = $('#burger'), lmenu = $('#lmenu'), langBtn = $('#langBtn');
function menuOpen(v) { menu.hidden = !v; burger.setAttribute('aria-expanded', v); if (v) langOpen(false); }
function langOpen(v) { lmenu.hidden = !v; langBtn.setAttribute('aria-expanded', v); if (v) menuOpen(false); }
burger.addEventListener('click', e => { e.stopPropagation(); menuOpen(menu.hidden); });
langBtn.addEventListener('click', e => { e.stopPropagation(); langOpen(lmenu.hidden); });
document.addEventListener('click', e => {
  if (!menu.hidden && !e.target.closest('#menu')) menuOpen(false);
  if (!lmenu.hidden && !e.target.closest('#lang')) langOpen(false);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!menu.hidden) { menuOpen(false); burger.focus(); } if (!lmenu.hidden) { langOpen(false); langBtn.focus(); } } });
$('#mCats').addEventListener('click', e => {
  const l = e.target.closest('[data-m]'); if (!l) return;
  if (l.dataset.m.startsWith('cat:')) setCat(l.dataset.m.slice(4));
  menuOpen(false);
});
$('#mList').addEventListener('click', e => {
  const l = e.target.closest('[data-m]'); if (!l) return;
  if (l.dataset.m.startsWith('cat:')) setCat(l.dataset.m.slice(4));
  menuOpen(false);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-lang]'); if (!b) return;
  setLang(b.dataset.lang); langOpen(false);
});

// ---------- 3D დახრა ----------
if (canHover && !reduce) {
  let el = null;
  document.addEventListener('pointermove', e => {
    const tl = e.target.closest('.tilt');
    if (el && el !== tl) { el.classList.remove('hov'); el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); }
    el = tl; if (!tl) return;
    const r = tl.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    tl.classList.add('hov');
    tl.style.setProperty('--ry', ((x - .5) * 10) + 'deg'); tl.style.setProperty('--rx', ((.5 - y) * 10) + 'deg');
    tl.style.setProperty('--mx', (x * 100) + '%'); tl.style.setProperty('--my', (y * 100) + '%');
  });
}

// ---------- გამოჩენის ანიმაცია ----------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
const watch = () => $$('.rv:not(.in)').forEach((el, i) => { el.style.transitionDelay = (i % 6) * 60 + 'ms'; io.observe(el); });

// ---------- კალათა ----------
let cart = [];
try { cart = JSON.parse(localStorage.getItem('xsg-cart') || '[]').filter(i => byId[i.id]); } catch (e) {}
const save = () => { try { localStorage.setItem('xsg-cart', JSON.stringify(cart)); } catch (e) {} };
const key = i => i.id + '|' + (i.opt || '');
function inCart(id) { return cart.some(i => i.id === id); }
function syncAddButtons() { $$('.addW[data-add]').forEach(b => { b.outerHTML = addW(b.dataset.add, inCart(b.dataset.add)); }); $$('[data-add].add').forEach(b => { const h = inCart(b.dataset.add); b.classList.toggle('in', h); b.innerHTML = h ? CHECK : PLUS; }); }
function add(id, opt, src) {
  const p = byId[id]; if (!p) return;
  const fly = flyFrom(src);
  if (p.options && !opt) opt = p.options[0];
  const f = cart.find(i => key(i) === id + '|' + (opt || ''));
  if (f) f.q++; else cart.push({ id, opt, q: 1 });
  save(); renderCart(); syncAddButtons();
  flyToCart(p, fly);
}
// პროდუქტის სურათი ლამაზად „მიფრინავს“ კალათაში, მერე კალათა ხტება და რიცხვი იზრდება
function cartLand() {
  const b = $('#openCart'), c = $('#cartCount');
  b.classList.remove('bump'); c.classList.remove('pop'); void b.offsetWidth; b.classList.add('bump'); c.classList.add('pop');
  const pl = document.createElement('span'); pl.className = 'cartPlus'; pl.textContent = '+1'; b.appendChild(pl); setTimeout(() => pl.remove(), 900);
}
// სურათის პოზიცია ვიმახსოვრებთ, სანამ ღილაკი გადაიხატება
function flyFrom(src) {
  if (!src || !src.isConnected) return null;
  const card = src.closest('.card, .slide, .ppPage, .pm, .aiP') || src;
  const im = card.querySelector('img.mfg, .ppCi, .vSl img, img');
  let fr = (im && im.getBoundingClientRect().width > 20 ? im : src).getBoundingClientRect();
  if (fr.bottom < 0 || fr.top > innerHeight) fr = src.getBoundingClientRect();
  return { fr, img: im && im.currentSrc };
}
function flyToCart(p, fl) {
  const cb = $('#openCart'), to = cb.getBoundingClientRect();
  if (!fl || !to.width || matchMedia('(prefers-reduced-motion: reduce)').matches) { cartLand(); return; }
  const fr = fl.fr, im = null;
  const sz = Math.min(130, Math.max(64, Math.min(fr.width, fr.height)));
  const f = document.createElement('div'); f.className = 'flyItem';
  f.style.cssText = `left:${fr.left + fr.width / 2 - sz / 2}px;top:${fr.top + fr.height / 2 - sz / 2}px;width:${sz}px;height:${sz}px`;
  f.innerHTML = `<img src="${esc(fl.img || thumb(p.img))}" alt="">`;
  document.body.appendChild(f);
  const dx = to.left + to.width / 2 - (fr.left + fr.width / 2), dy = to.top + to.height / 2 - (fr.top + fr.height / 2);
  const a = f.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1, offset: 0 },
    { transform: `translate(${dx * .35}px,${dy * .35 - 90}px) scale(.85) rotate(-8deg)`, opacity: 1, offset: .35 },
    { transform: `translate(${dx}px,${dy}px) scale(.16) rotate(12deg)`, opacity: .6, offset: 1 }
  ], { duration: 780, easing: 'cubic-bezier(.45,.05,.4,1)' });
  a.onfinish = () => { f.remove(); cartLand(); };
}
function setQty(k, d) {
  const f = cart.find(i => key(i) === k); if (!f) return;
  f.q += d; if (f.q < 1) cart = cart.filter(i => i !== f);
  save(); renderCart(); syncAddButtons();
}
function totals() {
  const sub = cart.reduce((s, i) => s + byId[i.id].price * i.q, 0);
  const phys = cart.some(i => byId[i.id].physical);
  const del = phys && sub < SETTINGS.freeDeliveryFrom ? SETTINGS.deliveryFee : 0;
  return { sub, phys, del, total: sub + del };
}
const TRASH = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>';
function renderCart() {
  const n = cart.reduce((s, i) => s + i.q, 0);
  $('#cartCount').textContent = n; $('#cartCount').classList.toggle('zero', !n); $('#openCart').setAttribute('aria-label', `${t('ck.s1')}: ${n}`);
  const tt = totals();
  const saved = cart.reduce((s, i) => s + (byId[i.id].old ? (byId[i.id].old - byId[i.id].price) * i.q : 0), 0);
  $('#ckCount').textContent = n;
  $('#cartItems').innerHTML = cart.map(i => {
    const p = byId[i.id];
    return `<div class="ckIt" data-pid="${esc(p.id)}"><div class="cover">${cmedia(p)}</div>
      <div class="ckItT"><b>${esc(pname(p))}</b><span class="ckMeta">${i.opt ? `<em>${esc(popt(i.opt))}</em>` : ''}<small>${gel(p.price)}${p.old ? ` <s>${gel(p.old)}</s>` : ''}</small></span>
        <div class="ckRow"><div class="qty"><button type="button" data-q="${esc(key(i))}" data-d="-1" aria-label="−">−</button><span>${i.q}</span><button type="button" data-q="${esc(key(i))}" data-d="1" aria-label="+">+</button></div>
        <strong>${gel(p.price * i.q)}</strong></div></div>
      <button type="button" class="ckRm" data-q="${esc(key(i))}" data-d="${-i.q}" aria-label="${esc(t('ck.rm'))}">${TRASH}</button></div>`;
  }).join('');
  if (!cart.length) $('#ckDone').hidden = true;
  const done = !$('#ckDone').hidden;
  $('#ckBody').hidden = $('#ckSteps').hidden = !cart.length || done;
  $('#ckEmpty').hidden = !!cart.length;
  $('#cartSum').innerHTML = `<div><span>${esc(t('sum.items'))}</span><span>${gel(tt.sub + saved)}</span></div>` +
    (saved ? `<div class="sv"><span>${esc(t('ck.save'))}</span><span>−${gel(saved)}</span></div>` : '') +
    (tt.phys ? `<div><span>${esc(t('sum.del'))}</span><span>${tt.del ? gel(tt.del) : esc(t('sum.free'))}</span></div>` : '') +
    `<div class="tot"><span>${esc(t('sum.total'))}</span><span>${gel(tt.total)}</span></div>`;
  $('#ckBarTot').textContent = gel(tt.total).replace(/<[^>]+>/g, ''); $('#ckBar').hidden = $('#ckBody').hidden;
  $('#ckMiniT').textContent = `${t('ck.your')} · ${n}`; $('#ckMiniTot').textContent = $('#ckBarTot').textContent;
  ckStep();
}
function ckStep() {
  const f = $('#orderForm'), nm = f.name.value.trim(), ph = f.phone.value.replace(/\D/g, '').length >= 9;
  const st = !cart.length ? 0 : nm && ph ? 3 : (nm || ph || f.contains(document.activeElement)) ? 2 : 1;
  $$('#ckSteps li').forEach((li, i) => { li.classList.toggle('on', i < st); li.classList.toggle('cur', i === st - 1); });
}
$('#orderForm').addEventListener('input', ckStep); $('#orderForm').addEventListener('focusin', ckStep);
$('#ckMini').addEventListener('click', () => $('.ckLeft').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
$('#ckShop').addEventListener('click', () => { close('#cart'); $('#catalog').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
$('#ckBack').addEventListener('click', () => { $('#ckDone').hidden = true; close('#cart'); });
let orderNo = '';
function openWA() {
  const a = document.createElement('a');
  a.href = `https://wa.me/${SETTINGS.whatsapp}?text=${encodeURIComponent(orderText())}`; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
$('#ckAgain').addEventListener('click', openWA);
// ბოტი: შეკვეთა პირდაპირ მაღაზიის WhatsApp-ზე (ყოველთვის ქართულად)
function sendBot() {
  const prev = lang; lang = 'ka'; const txt = '🛒 ახალი შეკვეთა საიტიდან\n\n' + orderText(); lang = prev;
  const url = `https://api.callmebot.com/whatsapp.php?phone=${SETTINGS.whatsapp}&text=${encodeURIComponent(txt)}&apikey=${encodeURIComponent(SETTINGS.botApiKey)}`;
  const go = (n) => fetch(url, { mode: 'no-cors', keepalive: true }).catch(() => { if (n < 2) setTimeout(() => go(n + 1), 1500); });
  go(0);
}
// შეკვეთის ტექსტი მაღაზიისთვის — ყოველთვის ქართულად
function shopText() { const prev = lang; lang = 'ka'; const txt = orderText(); lang = prev; return txt; }
const retry = (fn, n = 0) => fn().catch(() => { if (n < 2) setTimeout(() => retry(fn, n + 1), 1500 * (n + 1)); });
// Telegram: შეკვეთა პირდაპირ მაღაზიის Telegram-ზე
function sendTelegram() {
  const body = new URLSearchParams({ chat_id: SETTINGS.telegramChatId, text: '🛒 ახალი შეკვეთა საიტიდან\n\n' + shopText(), disable_web_page_preview: 'true' });
  retry(() => fetch(`https://api.telegram.org/bot${SETTINGS.telegramToken}/sendMessage`, { method: 'POST', body, keepalive: true }).then(r => { if (!r.ok) throw r; }));
}
// ელფოსტა: შეკვეთის ასლი მაღაზიის მეილზე
function sendEmail() {
  const f = $('#orderForm'), tt = totals(), fd = new FormData();
  const prev = lang; lang = 'ka';
  fd.append('_subject', `🛒 ახალი შეკვეთა #${orderNo} — ${gel(tt.total).replace(/<[^>]+>/g, '')}`);
  fd.append('_template', 'table'); fd.append('_captcha', 'false');
  fd.append('შეკვეთის ნომერი', '#' + orderNo);
  fd.append('სახელი', f.name.value.trim()); fd.append('ტელეფონი', f.phone.value.trim());
  fd.append('პროდუქტები', cart.map(i => { const p = byId[i.id]; return `${pname(p)}${i.opt ? ' (' + popt(i.opt) + ')' : ''} × ${i.q} = ${p.price * i.q} ₾`; }).join('\n'));
  if (tt.phys) fd.append('მიწოდება', tt.del ? tt.del + ' ₾' : 'უფასო');
  fd.append('სულ', tt.total + ' ₾');
  if (f.note.value.trim()) fd.append('კომენტარი', f.note.value.trim());
  fd.append('დრო', new Date().toLocaleString('ka-GE'));
  lang = prev;
  retry(() => fetch(`https://formsubmit.co/ajax/${SETTINGS.orderEmail}`, { method: 'POST', body: fd, headers: { Accept: 'application/json' }, keepalive: true }).then(r => { if (!r.ok) throw r; }));
}
function confetti() {
  const c = $('#confetti'); if (reduce) return;
  const cols = ['#f9e3a3', '#e3b450', '#7dfc8a', '#b49cff', '#ff5f7a', '#fff'];
  c.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="--x:${(Math.random() * 2 - 1) * 260}px;--y:${-120 - Math.random() * 260}px;--r:${Math.random() * 720 - 360}deg;--d:${(Math.random() * .3).toFixed(2)}s;background:${cols[i % cols.length]};width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px"></i>`).join('');
}
$('#cartItems').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) setQty(b.dataset.q, +b.dataset.d); });
function orderText() {
  const tt = totals(), f = $('#orderForm');
  const lines = cart.map(i => { const p = byId[i.id]; return `• ${pname(p)}${i.opt ? ' (' + popt(i.opt) + ')' : ''} × ${i.q} = ${gel(p.price * i.q)}`; });
  return [t('o.hello'), orderNo ? `${t('ck.no')}: #${orderNo}` : null, ...lines, '',
    tt.phys ? `${t('sum.del')}: ${tt.del ? gel(tt.del) : t('sum.free')}` : null,
    `${t('sum.total')}: ${gel(tt.total)}`, '',
    `${t('o.name')}: ${f.name.value.trim()}`, `${t('o.phone')}: ${f.phone.value.trim()}`,
    f.note.value.trim() ? `${t('o.note')}: ${f.note.value.trim()}` : null
  ].filter(x => x !== null).join('\n');
}
function validate() {
  const f = $('#orderForm'), err = $('#err');
  let m = '';
  if (!f.name.value.trim()) m = t('err.name');
  else if (f.phone.value.replace(/\D/g, '').length < 9) m = t('err.phone');
  err.textContent = m; err.hidden = !m;
  if (m) { const el = !f.name.value.trim() ? f.name : f.phone; el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => el.focus({ preventScroll: true }), 250); }
  return !m;
}
$('#orderForm').addEventListener('submit', e => {
  e.preventDefault(); if (!validate()) return;
  orderNo = 'XSG-' + String(Date.now()).slice(-5);
  const tg = SETTINGS.telegramToken && SETTINGS.telegramChatId;
  if (tg) sendTelegram();
  if (SETTINGS.botApiKey) sendBot();
  if (SETTINGS.orderEmail) sendEmail();
  if (!tg && !SETTINGS.botApiKey) openWA();
  $('#ckNo').textContent = `${t('ck.no')}: #${orderNo}`;
  $('#ckBody').hidden = true; $('#ckSteps').hidden = true; $('#ckBar').hidden = true; $('#ckDone').hidden = false; confetti();
  $('.ck').scrollTop = 0;
});
$('#copyOrder').addEventListener('click', async () => {
  if (!validate()) return;
  try { await navigator.clipboard.writeText(orderText()); toast(t('t.copied')); }
  catch (e) { toast(t('t.nocopy')); }
});

// ---------- პროდუქტის ფანჯარა ----------

// ---------- ფოტო გალერეა + 3D ხედი (რეალური ფოტოებიდან) ----------
let vTimer = null;
function viewerHTML(p) {
  const g = p.gallery || [p.img].filter(Boolean), v = p.views, m3 = p.model3d;
  const start = v ? Math.min(1, v.length - 1) : 0;
  return `<div class="viewer" data-mode="photo">
    <div class="vTabs" role="tablist">
      <button role="tab" data-mode="photo" aria-selected="true">${esc(t('v.photos'))} <i>${g.length}</i></button>
      ${v || m3 ? `<button role="tab" data-mode="3d" aria-selected="false" class="t3"><b>3D</b><span>${esc(t('v.see3d'))}</span></button>` : ''}
    </div>
    ${v ? `<div class="v3d"><div class="stage"><div class="rig">${v.map(([s], i) => `<img src="${esc(s)}" alt="" draggable="false" decoding="async" class="${i === start ? 'on' : ''}">`).join('')}</div>
      <span class="floor"></span><span class="hint">${esc(t('v.hint'))}</span></div>
      <div class="vAngles">${v.map(([, k], i) => `<button data-v="${i}" aria-pressed="${i === start}">${esc(t(k))}</button>`).join('')}</div></div>` : ''}
    ${m3 === 'stand' && !v ? `<div class="v3d m3d sshow"><div class="m3Stage ssStage"><div class="ssGl"></div><div class="m3Load"><i></i></div>
      <div class="ssGauge" aria-hidden="true"><b>${esc(t('st.temp'))}</b><span><i></i></span><em class="ssHot">${esc(t('st.hot'))}</em><em class="ssCool">${esc(t('st.cool'))}</em></div>
      <div class="ssTags" aria-hidden="true"><span>❄ ${esc(t('st.air'))}</span><span>🛡 ${esc(t('st.dust'))}</span></div>
      <span class="hint">${esc(t('v.hint'))}</span>
      <div class="m3Ui"><button type="button" class="m3Btn" data-ss="replay"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>${esc(t('st.replay'))}</button>
      <button type="button" class="ssFan" data-ss="fan" aria-pressed="false"><i></i><span>${esc(t('st.fan'))}</span></button></div></div>
      <p class="m3Cap">${esc(t('st.cap'))}</p></div>` : ''}
    ${m3 === 'dock' && !v ? `<div class="v3d m3d dshow"><div class="m3Stage dkStage"><div class="dkGl"></div><div class="m3Load"><i></i></div>
      <span class="hint">${esc(t('v.hint'))}</span>
      <div class="m3Ui"><div class="dkCol" role="group" aria-label="RGB"><button type="button" class="dkAuto" data-dk="auto" aria-pressed="false">RGB</button>${[['cyan', '#19e6ff'], ['red', '#ff2a2a'], ['green', '#2bff45'], ['yellow', '#ffe01a'], ['blue', '#4a5bff'], ['purple', '#ff2df0'], ['white', '#fff']].map(([k, c]) => `<button type="button" data-dk="${k}" aria-pressed="${k === 'cyan'}" aria-label="${k}" style="--c:${c}"></button>`).join('')}</div>
      <button type="button" class="m3Btn dkCh" data-dk="charge"><i></i><span>${esc(t('dk.charge'))}</span></button></div></div>
      <p class="m3Cap">${esc(t('dk.cap'))}</p></div>` : ''}
    ${m3 === 'battery' && !v ? `<div class="v3d m3d bshow" data-model="${esc(m3)}"><div class="m3Stage bsStage"><div class="bsCard">
        <div class="bsFace bsFront"><img src="img/bat/r-front.webp" alt="" draggable="false"></div>
        <div class="bsFace bsBack"><div class="bsOn"><img src="img/bat/r-on.webp" alt="" draggable="false"><i class="bsBay"></i><canvas class="bsLcd" width="360" height="240"></canvas><i class="bsGlow"></i>
          <img class="bsPack" src="img/bat/r-pack.webp" alt="" draggable="false"></div></div></div>
      <span class="hint">${esc(t('v.hint'))}</span>
      <div class="m3Ui"><button type="button" class="m3Btn" data-m3="attach"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>${esc(t('v.attach'))}</button>
      <span class="m3Sw"><button type="button" data-side="front" aria-pressed="false">${esc(t('v.front'))}</button><button type="button" data-side="back" aria-pressed="true">${esc(t('v.back'))}</button></span></div></div>
      <p class="m3Cap">${esc(t('v.m3'))}</p></div>` : ''}
    <div class="vPhoto"><div class="vMain"><div class="vTrack" tabindex="0">${g.map((s, i) => `<div class="vSl"><img src="${esc(s)}" alt="" draggable="false" decoding="async"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div>`).join('')}</div>${g.length > 1 ? `<div class="vDots">${g.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}</div>
      ${g.length > 1 ? `<div class="vThumbs">${g.map((s, i) => `<button data-g="${i}" aria-pressed="${i === 0}"><img src="${esc(thumb(s))}" data-full="${esc(s)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div>
  </div>`;
}
let m3inst = null;
function kill3d() { clearInterval(vTimer); if (m3inst) { m3inst.dispose(); m3inst = null; } }
// ---- ბატარეის დამაგრების ანიმაცია ორიგინალი ფოტოებიდან ----
const SEGS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function drawLcd(cv, pct) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = '#050506'; c.fillRect(0, 0, W, H);
  const txt = String(Math.round(pct)), dw = 50, dh = 130, gap = 26, t = 15, y0 = 50;
  c.fillStyle = '#f5f7f6'; c.shadowColor = 'rgba(255,255,255,.8)'; c.shadowBlur = 8;
  const seg = (x, y, d) => {
    const s = SEGS[d], m = dh / 2;
    const H_ = (x0, y1) => c.fillRect(x0 + t * .6, y1 - t / 2, dw - t * 1.2, t);
    const V_ = (x0, y1) => c.fillRect(x0 - t / 2, y1 + t * .6, t, m - t * 1.2);
    if (s.includes('a')) H_(x, y); if (s.includes('g')) H_(x, y + m); if (s.includes('d')) H_(x, y + dh);
    if (s.includes('f')) V_(x, y); if (s.includes('b')) V_(x + dw, y); if (s.includes('e')) V_(x, y + m); if (s.includes('c')) V_(x + dw, y + m);
  };
  let x = 40 + (3 - txt.length) * (dw + gap);
  for (const ch of txt) { seg(x, y0, +ch); x += dw + gap; }
  c.font = '700 40px Arial,sans-serif'; c.fillText('%', x - 8, y0 + dh + 2); c.shadowBlur = 0;
}
function initModel3d(vw) {
  if (vw.querySelector('.sshow')) return initStandShow(vw);
  if (vw.querySelector('.dshow')) return initDockShow(vw);
  const box = vw.querySelector('.bshow'); if (!box || box.dataset.ready) return; box.dataset.ready = 1;
  const st = box.querySelector('.bsStage'), card = box.querySelector('.bsCard'), on = box.querySelector('.bsOn'),
    pack = box.querySelector('.bsPack'), bay = box.querySelector('.bsBay'), lcd = box.querySelector('.bsLcd'), glow = box.querySelector('.bsGlow');
  const sideBtns = [...box.querySelectorAll('[data-side]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rot = 180, tx = 0, ty = 0, run = 0, anims = [];
  const apply = () => { card.style.transform = `rotateX(${ty}deg) rotateY(${rot + tx}deg)`; sideBtns.forEach(b => b.setAttribute('aria-pressed', (b.dataset.side === 'back') === (((rot % 360) + 360) % 360 === 180))); };
  const stopAll = () => { anims.forEach(a => a.cancel()); anims = []; run++; };
  const A = (el, kf, o) => { const a = el.animate(kf, { fill: 'forwards', easing: 'cubic-bezier(.65,0,.35,1)', ...o }); anims.push(a); return a.finished.catch(() => {}); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const final = () => { pack.style.opacity = 0; bay.style.opacity = 0; lcd.style.opacity = 0; };
  async function play() {
    stopAll(); const id = run; final();
    if (reduce) { rot = 180; apply(); return; }
    // 1) წინა მხარე → შემობრუნება
    card.style.transition = 'none'; rot = 0; tx = ty = 0; apply();
    bay.style.opacity = 1; lcd.style.opacity = 1; drawLcd(lcd, 0); lcd.style.opacity = 0;
    await wait(450); if (id !== run) return;
    await A(card, [{ transform: 'rotateX(0deg) rotateY(0deg)' }, { transform: 'rotateX(-6deg) rotateY(180deg)' }, { transform: 'rotateX(0deg) rotateY(180deg)' }], { duration: 1500 });
    if (id !== run) return; rot = 180; apply(); anims.forEach(a => a.cancel()); anims = [];
    // 2) ბატარეა შემოფრინდება და ჩაჯდება
    pack.style.opacity = 1;
    await A(pack, [
      { transform: 'translate(-50%,-50%) translate(95%,-120%) rotate(28deg) scale(1.55)', opacity: 0, filter: 'drop-shadow(0 40px 40px rgba(0,0,0,.7))' },
      { opacity: 1, offset: .2 },
      { transform: 'translate(-50%,-50%) translate(8%,-10%) rotate(4deg) scale(1.1)', filter: 'drop-shadow(0 26px 26px rgba(0,0,0,.6))', offset: .75 },
      { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.5))' }
    ], { duration: 1700 });
    if (id !== run) return;
    // 3) "კლიკი"
    A(on, [{ transform: 'scale(1)' }, { transform: 'scale(.985)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    A(glow, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.25)' }], { duration: 900, easing: 'ease-out' });
    lcd.style.opacity = 1; drawLcd(lcd, 0);
    A(pack, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    await A(bay, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    if (id !== run) return;
    // 4) ეკრანი: 0 → 100%
    const t0 = performance.now();
    await new Promise(res => { const f = now => { if (id !== run) return res(); const k = Math.min(1, (now - t0) / 1600); drawLcd(lcd, 100 * (1 - Math.pow(1 - k, 2))); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
    if (id !== run) return;
    await wait(250); await A(lcd, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
  }
  // თითით/მაუსით დახრა და გადაბრუნება
  let drag = null;
  st.addEventListener('pointerdown', e => { if (e.target.closest('.m3Ui')) return; drag = { x: e.clientX, y: e.clientY }; st.setPointerCapture(e.pointerId); st.classList.add('used'); });
  st.addEventListener('pointermove', e => {
    if (drag) { tx = Math.max(-60, Math.min(60, (e.clientX - drag.x) * .35)); ty = Math.max(-18, Math.min(18, -(e.clientY - drag.y) * .15)); card.style.transition = 'none'; apply(); }
    else if (e.pointerType === 'mouse') { const r = st.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 16; ty = -((e.clientY - r.top) / r.height - .5) * 10; card.style.transition = 'transform .25s ease-out'; apply(); }
  });
  const end = e => { if (!drag) return; const dx = e.clientX - drag.x; drag = null; card.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; if (Math.abs(dx) > 70) { stopAll(); final(); rot += dx > 0 ? 180 : -180; } tx = ty = 0; apply(); };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  st.addEventListener('pointerleave', () => { if (!drag) { tx = ty = 0; card.style.transition = 'transform .5s ease-out'; apply(); } });
  sideBtns.forEach(b => b.addEventListener('click', () => { stopAll(); final(); card.style.transition = 'transform .8s cubic-bezier(.65,0,.35,1)'; const want = b.dataset.side === 'back' ? 180 : 0; const cur = ((rot % 360) + 360) % 360; if (cur !== want) rot += 180; apply(); }));
  box.querySelector('[data-m3=attach]').addEventListener('click', play);
  m3inst = { dispose: stopAll };
  box.classList.add('ready'); play();
}
// ---- სადგამი + Series S: ნამდვილი 3D (360°), სადგამის ზედაპირი — ორიგინალი ფოტოდან ----
const STAND3D = './js/stand3d.js?v=2';
function initStandShow(vw) {
  const box = vw.querySelector('.sshow'); if (!box) return;
  if (box._gl) return box._gl();
  const host = box.querySelector('.ssGl'), st = box.querySelector('.ssStage'), fan = box.querySelector('[data-ss=fan]'), gauge = box.querySelector('.ssGauge i');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let inst = null, on = false, t1 = 0, tok = 0, lastCool = -1;
  const setFan = v => { on = v; fan.setAttribute('aria-pressed', v); box.classList.toggle('fanOn', v); if (inst) inst.setFan(v); if (v) { fan.classList.remove('tap'); void fan.offsetWidth; fan.classList.add('tap'); } };
  const onFrame = cool => { const c = Math.round(cool * 100); if (c === lastCool) return; lastCool = c; gauge.style.transform = `scaleX(${1 - cool * .72})`; gauge.style.background = `linear-gradient(90deg,#3cd7ff,${cool > .5 ? '#3cff9e' : '#ff7a3c'} 70%,${cool > .5 ? '#3cff9e' : '#ff3b30'})`; box.classList.toggle('isCool', cool > .55); };
  const play = () => { if (!inst) return; clearTimeout(t1); setFan(false); inst.play(() => { box.classList.remove('land'); void box.offsetWidth; box.classList.add('land'); t1 = setTimeout(() => setFan(true), 600); }); };
  fan.addEventListener('click', () => setFan(!on));
  box.querySelector('[data-ss=replay]').addEventListener('click', play);
  const unmount = () => { tok++; clearTimeout(t1); if (inst) { inst.dispose(); inst = null; } box.classList.remove('gl'); };
  box._gl = () => {
    if (inst) return; const my = ++tok; m3inst = { dispose: unmount };
    import(STAND3D).then(m => {
      if (my !== tok || !box.isConnected) return;
      lastCool = -1;
      inst = m.mount(host, { onFrame, onTouch: () => st.classList.add('used'), onReady: () => {
        if (my !== tok) return; box.classList.add('ready', 'gl');
        if (reduce) { inst.land(); setFan(true); } else play();
      } });
    }).catch(() => { host.innerHTML = '<img class="ssFb" src="img/stand/s-clean.webp" alt="">'; box.classList.add('ready', 'nogl'); });
  };
  box._gl();
}
// ---- კონტროლერების დამტენი დოკი: ნამდვილი 3D, RGB ფერები და დატენვის მაჩვენებელი ----
const DOCK3D = './js/dock3d.js?v=1';
function initDockShow(vw) {
  const box = vw.querySelector('.dshow'); if (box._gl) return box._gl();
  const host = box.querySelector('.dkGl'), st = box.querySelector('.dkStage'), ch = box.querySelector('[data-dk=charge]'), lab = ch.querySelector('span'), cols = [...box.querySelectorAll('.dkCol button')];
  let inst = null, tok = 0;
  const press = k => cols.forEach(b => b.setAttribute('aria-pressed', b.dataset.dk === k));
  const label = (c, k) => { ch.className = 'm3Btn dkCh ' + c; lab.textContent = t(k); };
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-dk]'); if (!b || !inst) return; const k = b.dataset.dk;
    if (k === 'charge') { inst.charge(); label('red', 'dk.on'); } else { press(k); k === 'auto' ? inst.auto() : inst.color(k); }
  });
  const unmount = () => { tok++; if (inst) { inst.dispose(); inst = null; } box.classList.remove('gl'); };
  box._gl = () => {
    if (inst) return; const my = ++tok; m3inst = { dispose: unmount }; press('cyan'); label('', 'dk.charge');
    import(DOCK3D).then(m => {
      if (my !== tok || !box.isConnected) return;
      inst = m.mount(host, { still: matchMedia('(prefers-reduced-motion: reduce)').matches, onTouch: () => st.classList.add('used'), onCharged: () => label('blue', 'dk.done'), onReady: () => { if (my === tok) box.classList.add('ready', 'gl'); } });
    }).catch(() => { host.innerHTML = '<img class="dkFb" src="img/dock/cut.webp" alt="">'; box.classList.add('ready', 'nogl'); });
  };
  box._gl();
}
function initViewer(root) {
  clearInterval(vTimer);
  const vw = root.querySelector('.viewer'); if (!vw) return;
  const track = vw.querySelector('.vTrack'), thumbs = [...vw.querySelectorAll('[data-g]')], dots = [...vw.querySelectorAll('.vDots i')];
  let gi = 0;
  const mark = i => { gi = i; thumbs.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); dots.forEach((x, k) => x.classList.toggle('on', k === i)); const tb = thumbs[i]; if (tb) tb.parentNode.scrollTo({ left: tb.offsetLeft - tb.parentNode.clientWidth / 2 + tb.clientWidth / 2, behavior: 'smooth' }); };
  const go = (i, smooth = true) => { if (!track) return; const n = track.children.length; i = (i + n) % n; track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); mark(i); };
  thumbs.forEach((b, i) => b.addEventListener('click', () => go(i)));
  if (track) {
    let sr = 0; track.addEventListener('scroll', () => { cancelAnimationFrame(sr); sr = requestAnimationFrame(() => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== gi) mark(i); }); }, { passive: true });
    let mx = null; // მაუსით გადათრევა კომპიუტერზე
    track.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') mx = e.clientX; });
    track.addEventListener('pointerup', e => { if (mx == null) return; const dx = e.clientX - mx; mx = null; if (Math.abs(dx) > 40) go(gi + (dx < 0 ? 1 : -1)); });
    track.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(gi + (e.key === 'ArrowRight' ? 1 : -1)); } });
  }
  // ფოტოს ფონის ფერი ჩარჩოში — თეთრფონიანი ფოტოები მთლიან ჩარჩოს ავსებს, მუქი ზოლების გარეშე
  const edge = im => { try {
    const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d', { willReadFrequently: true });
    const w = im.naturalWidth, h = im.naturalHeight; if (!w) return;
    const px = (sx, sy) => { x.clearRect(0, 0, 8, 8); x.drawImage(im, sx, sy, Math.max(2, w * .02), Math.max(2, h * .02), 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0, a = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; a += d[i + 3]; } const n = d.length / 4; return [r / n, g / n, b / n, a / n]; };
    const P = [px(0, 0), px(w * .98, 0), px(0, h * .98), px(w * .98, h * .98)];
    if (P.some(p => p[3] < 250)) return;
    const m = [0, 1, 2].map(k => P.reduce((s, p) => s + p[k], 0) / 4);
    if (P.every(p => Math.abs(p[0] - m[0]) + Math.abs(p[1] - m[1]) + Math.abs(p[2] - m[2]) < 36)) im.parentNode.style.background = `rgb(${m.map(Math.round).join(',')})`;
  } catch (e) {} };
  vw.querySelectorAll('.vSl img').forEach(im => { if (im.complete && im.naturalWidth) edge(im); else im.addEventListener('load', () => edge(im), { once: true }); });
  // 3D-ის სურათები წინასწარ — რომ ჩანართზე დაჭერისას მყისიერად გამოჩნდეს
  setTimeout(() => vw.querySelectorAll('.v3d img').forEach(i => i.decode && i.decode().catch(() => {})), 300);
  vw.querySelectorAll('.vTabs [data-mode]').forEach(b => b.addEventListener('click', () => {
    vw.dataset.mode = b.dataset.mode; vw.querySelectorAll('.vTabs [data-mode]').forEach(x => x.setAttribute('aria-selected', x === b));
    if (b.dataset.mode === '3d') initModel3d(vw);
  }));
  const stage = vw.querySelector('.stage'); if (!stage) return;
  const rig = stage.querySelector('.rig'), imgs = [...rig.children], n = imgs.length, btns = [...vw.querySelectorAll('[data-v]')];
  let cur = imgs.findIndex(i => i.classList.contains('on')), drag = null, touched = false;
  const show = i => { cur = (i + n) % n; imgs.forEach((im, k) => im.classList.toggle('on', k === cur)); btns.forEach((b, k) => b.setAttribute('aria-pressed', k === cur)); };
  const tilt = (rx, ry) => { rig.style.setProperty('--vx', rx + 'deg'); rig.style.setProperty('--vy', ry + 'deg'); };
  const stop = () => { if (!touched) { touched = true; clearInterval(vTimer); stage.classList.add('used'); } };
  btns.forEach((b, k) => b.addEventListener('click', () => { stop(); show(k); }));
  stage.addEventListener('pointerdown', e => { stop(); drag = { x: e.clientX, c: cur }; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  let pmq = 0;
  stage.addEventListener('pointermove', e => {
    if (pmq) return; pmq = requestAnimationFrame(() => { pmq = 0; });
    const r = stage.getBoundingClientRect();
    if (drag) {
      const dx = e.clientX - drag.x, step = Math.max(60, r.width / 6);
      show(drag.c + Math.trunc(dx / step) * -1);
      tilt(0, Math.max(-22, Math.min(22, ((dx % step) / step) * 34)));
    } else if (e.pointerType === 'mouse') {
      tilt(((e.clientY - r.top) / r.height - .5) * -14, ((e.clientX - r.left) / r.width - .5) * 20);
    }
  });
  const end = () => { drag = null; stage.classList.remove('drag'); tilt(0, 0); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('pointerleave', () => { if (!drag) tilt(0, 0); });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    vTimer = setInterval(() => { if (!vw.isConnected || $('#pmodal').hidden) return clearInterval(vTimer); if (vw.dataset.mode === '3d' && !touched) show(cur + 1); }, 2400);
}
const PPI = {
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  play: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  yt: '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15.1V8.9l5.7 3.1z"/></svg>'
};
const catOf = p => p.cats.includes('gamepass') ? 'gamepass' : (p.cats.includes('controllers') || p.cats.includes('accessories')) ? 'accessories' : 'games';
let ppClosing = false;
const SHARE = { ka: ['გაუზიარე მეგობარს', 'ბმული დაკოპირდა ✓'], en: ['Share with a friend', 'Link copied ✓'], ru: ['Поделиться с другом', 'Ссылка скопирована ✓'] };
function openProduct(id, fromPop) {
  const p = byId[id]; if (!p) return;
  kill3d();
  let opt = p.options ? p.options[0] : null;
  const body = $('#pmBody'), c = catOf(p), yid = ytId(p.trailer);
  const g = (p.genre || []).filter(x => GENRES.includes(x));
  const rel = P.filter(q => q.id !== p.id && catOf(q) === c).map(q => [q, (q.genre || []).filter(x => g.includes(x)).length + (q.top ? .5 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
  const sv = p.old ? p.old - p.price : 0;
  body.dataset.pid = p.id;
  body.innerHTML = `<div class="ppBar"><button class="ppBack" data-close type="button">${PPI.back}<span>${esc(t('pp.back'))}</span></button>
      <nav class="ppCrumb"><button type="button" data-close data-go="#catalog">${esc(t('nav.catalog'))}</button><i>/</i><span>${esc(t('c.' + c))}</span></nav>
      <button type="button" class="ppBrand" data-close data-go="#home"><img src="img/crest.webp" alt=""><b>XBOX SPACE</b></button></div>
    <section class="ppHero">
      
      <div class="ppMedia">${(p.views || p.gallery) ? viewerHTML(p) : `<div class="ppCover">${p.img ? `<img class="ppCi" src="${esc(p.img)}" alt="${esc(pname(p))}">` : `<div class="cover">${media(p)}</div>`}</div>`}</div>
      <div class="ppInfo">
        <div class="ppTags">${off(p) ? `<span class="tag off">−${off(p)}%</span>` : ''}${p.badge && !saleB(p) ? `<span class="tag">${esc(pbadge(p))}</span>` : ''}${p.views || p.model3d ? '<span class="tag t3d">3D</span>' : ''}</div>
        <h1 id="pmName">${esc(pname(p))}</h1>
        <div class="ppChips"><span class="chipP">${esc(p.platform)}</span>${g.map(x => `<span class="chipG">${esc(t('gn.' + x))}</span>`).join('')}</div>
        <p class="ppLead">${esc(pdesc(p))}</p>
        ${p.options ? `<div class="ppOptT">${esc(t('pp.color'))}</div><div class="opts">${p.options.map((o, i) => `<button type="button" data-o="${esc(o)}" aria-pressed="${i === 0}">${esc(popt(o))}</button>`).join('')}</div>` : ''}
        <div class="ppPrice"><span class="price">${gel(p.price)}${p.old ? `<s>${gel(p.old)}</s>` : ''}</span>${sv ? `<span class="ppSave">${esc(t('pp.save', gel(sv)))}</span>` : ''}</div>
        <span class="ok">${esc(t('pm.stock'))} · ${esc(t(p.physical ? 'pm.physical' : 'pm.digital'))}</span>
        <div class="ppBtns"><button type="button" class="btn gold" id="pmAdd">${esc(t('btn.add'))}</button><button type="button" class="btn ghost" id="pmBuy">${esc(t('btn.buy'))}</button></div>
        <button type="button" class="ppShare" id="pmShare"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>${esc(SHARE[lang][0])}</button>
        <ul class="ppTrust"><li>${PPI.bolt}<span>${esc(t(p.physical ? 'pp.dPhys' : 'pp.dDig'))}</span></li><li>${PPI.shield}<span>${esc(t('ck.t2'))}</span></li><li>${PPI.chat}<span>${esc(t('ck.t3'))}</span></li></ul>
      </div>
    </section>
    <section class="ppMore">
      <div class="ppAbout"><h2>${esc(t(c === 'games' ? 'pp.aboutG' : 'pp.aboutP'))}</h2><p>${esc(pabout(p))}</p>
        <dl class="ppSpecs">
          ${g.length ? `<div><dt>${esc(t('pp.genre'))}</dt><dd>${g.map(x => esc(t('gn.' + x))).join(', ')}</dd></div>` : ''}
          <div><dt>${esc(t('pp.platform'))}</dt><dd>${esc(p.platform)}</dd></div>
          <div><dt>${esc(t('pp.type'))}</dt><dd>${esc(t(p.physical ? 'pp.physical' : 'pp.digital'))}</dd></div>
          <div><dt>${esc(t('pp.delivery'))}</dt><dd>${esc(t(p.physical ? 'pp.dPhys' : 'pp.dDig'))}</dd></div>
        </dl></div>
      ${c === 'games' || yid ? `<div class="ppTrailer"><h2>${esc(t('pp.trailer'))}</h2>${yid ? `<button type="button" class="ytLite" data-yt="${esc(yid)}" aria-label="${esc(t('pp.trailer'))}"><img src="https://i.ytimg.com/vi/${esc(yid)}/hqdefault.jpg" alt="" loading="lazy"><span class="ytPlay">${PPI.play}</span></button>`
        : `<a class="ytSearch" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(p.name + ' official trailer')}"><span class="ytIco">${PPI.yt}</span><span><b>${esc(t('pp.watchYt'))}</b><small>${esc(p.name)} — official trailer</small></span></a>`}</div>` : ''}
    </section>
    ${rel.length ? `<section class="ppRel"><h2>${esc(t('pp.related'))}</h2><div class="grid">${rel.map(card).join('')}</div></section>` : ''}`;
  body.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { opt = b.dataset.o; body.querySelectorAll('[data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (p.optImg && p.optImg[opt] != null) body.querySelector(`[data-g="${p.optImg[opt]}"]`)?.click(); if (m3inst) body.querySelector(`[data-m3c="${/თეთრ/.test(opt) ? 'white' : 'black'}"]`)?.click(); }));
  $('#pmAdd').addEventListener('click', () => add(p.id, opt));
  $('#pmShare').addEventListener('click', async () => {
    const url = `https://xboxspacegeorgia.com/g/${p.id}.html`;
    if (navigator.share && !canHover) { navigator.share({ title: pname(p), url }).catch(() => {}); return; }
    try { await navigator.clipboard.writeText(url); toast(SHARE[lang][1]); } catch (e) { prompt(SHARE[lang][0], url); }
  });
  $('#pmBuy').addEventListener('click', () => { if (!cart.some(i => key(i) === p.id + '|' + (opt || ''))) add(p.id, opt); close('#pmodal'); $('#ckDone').hidden = true; renderCart(); open('#cart'); });
  body.querySelector('.ytLite')?.addEventListener('click', e => { const b = e.currentTarget; b.outerHTML = `<div class="ytFrame"><iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><a class="ytOut" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${b.dataset.yt}">${esc(t('pp.watchYt'))}</a>`; });
  initViewer(body); syncAddButtons();
  if (p.model3d === 'dock') setTimeout(() => import(DOCK3D).then(m => m.preload()).catch(() => {}), 500);
  if (p.model3d === 'stand') setTimeout(() => import(STAND3D).then(m => m.preload()).catch(() => {}), 500);
  if (!sOv.hidden) close('#search');
  if (!fromPop && location.hash !== '#p/' + p.id) history.pushState({ p: p.id, d: ((history.state && history.state.d) || 0) + 1 }, '', '#p/' + p.id);
  const ov = $('#pmodal'); if (ov.hidden) open('#pmodal'); ov.scrollTop = 0;
  document.title = pname(p) + ' — XBOX SPACE GEORGIA';
}
$('#pmBody').addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) setTimeout(() => $(g.dataset.go)?.scrollIntoView({ behavior: 'auto' }), 250); });
addEventListener('popstate', () => {
  ppClosing = false;
  const m = location.hash.match(/^#p\/(.+)$/);
  if (m && byId[decodeURIComponent(m[1])]) openProduct(decodeURIComponent(m[1]), true);
  else if (!$('#pmodal').hidden) close('#pmodal');
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) { add(a.dataset.add, undefined, a); return; }
  if (e.target.closest('[data-sale]')) { setCat('sale'); $('#catalog').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
  const by = e.target.closest('[data-buy]'); if (by) { if (!inCart(by.dataset.buy)) add(by.dataset.buy); $('#ckDone').hidden = true; renderCart(); open('#cart'); return; }
  const o = e.target.closest('[data-open]'); if (o) openProduct(o.dataset.open);
});

// ---------- ფანჯრები ----------
let last = null;
function open(s) { last = document.activeElement; $(s).hidden = false; document.body.style.overflow = 'hidden'; document.documentElement.style.overflow = 'hidden'; const f = $(s).querySelector(s === '#pmodal' ? '.ppBack' : '.x'); if (s !== '#search' && f) f.focus({ preventScroll: true }); }
function close(s) {
  if (s === '#pmodal') { const d = history.state && history.state.d; if (d && !ppClosing) { ppClosing = true; history.go(-d); return; } if (!d && /^#p\//.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); ppClosing = false; kill3d(); $('#pmBody').innerHTML = ''; document.title = SITE_TITLE; } $(s).hidden = true; if ($$('.overlay').every(o => o.hidden)) { document.body.style.overflow = ''; document.documentElement.style.overflow = ''; } last?.focus?.(); }
$$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) close('#' + o.id); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.overlay:not([hidden])').forEach(o => close('#' + o.id)); });
$('#openCart').addEventListener('click', () => { $('#ckDone').hidden = true; renderCart(); open('#cart'); });

let tmr;
function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('show'); clearTimeout(tmr); tmr = setTimeout(() => el.classList.remove('show'), 2400); }

// ---------- ენის შეცვლა ----------
function applyStatic() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
  $$('[data-ih]').forEach(el => { el.innerHTML = t(el.dataset.ih); });
  $$('[data-iph]').forEach(el => { el.placeholder = t(el.dataset.iph); });
}

// ---------- შეფასებები: კარუსელი + ახალი შეფასება ----------
const BASE_REVIEWS = [
  { n: 'Badri Kakhidze', p: 'Minecraft Legends', s: 5, t: 'ძალიან კმაყოფილი ვარ Xbox Space Georgia-ს მომსახურებით! ყველა კითხვაზე ამომწურავად მიპასუხეს და ზუსტად ის მივიღე, რაც მინდოდა.' },
  { n: 'ჯოჯი კორე', p: 'Hogwarts Legacy', s: 5, t: '100% რეკომენდაცია ამ ძალიან მაგარ ხალხს. საუკეთესო ფასები აქვთ მთელ საქართველოში.' },
  { n: 'Lorne Malvo', p: 'Forza Horizon 5', s: 5, t: 'დეტალურად გიხსნიან ყველაფერს, როგორ უნდა დააინსტალირო, და ნებისმიერ დროს გპასუხობენ.' }
];
// მომხმარებლის საკუთარი შეფასებები: მის ტელეფონზე მაშინვე ჩანს, მაღაზიას Telegram-ზე მისდის
let myRev = []; try { const l = JSON.parse(localStorage.getItem('xsg-myrev') || '[]'); if (Array.isArray(l)) myRev = l.filter(r => r && typeof r.n === 'string' && typeof r.t === 'string' && r.s >= 1 && r.s <= 5).slice(0, 5); } catch (e) {}
const saveRev = () => { try { localStorage.setItem('xsg-myrev', JSON.stringify(myRev)); } catch (e) {} };
function sendReview(r) {
  const body = new URLSearchParams({ chat_id: SETTINGS.telegramChatId, text: `⭐ ახალი შეფასება საიტიდან\n\n${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)}\nსახელი: ${r.n}${r.p ? `\nშეიძინა: ${r.p}` : ''}\n\n${r.t}`, disable_web_page_preview: 'true' });
  retry(() => fetch(`https://api.telegram.org/bot${SETTINGS.telegramToken}/sendMessage`, { method: 'POST', body, keepalive: true }).then(x => { if (!x.ok) throw x; r.ok = 1; saveRev(); }));
}
const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
const rTrack = $('#revTrack'), rDots = $('#revDots');
function renderReviews() {
  const list = [...myRev.filter(r => !BASE_REVIEWS.some(b => b.t === r.t)).map(r => ({ ...r, mine: 1 })), ...BASE_REVIEWS];
  $('#revSub').textContent = t('rev.sub', BASE_REVIEWS.length);
  rTrack.innerHTML = list.map(r => `<figure class="rc">
    <div class="rcTop"><span class="av" style="--h:${hue(r.n)}">${esc((r.n.trim()[0] || '?').toUpperCase())}</span>
      <div class="who"><b>${esc(r.n)}</b>${r.p ? `<small>${esc(r.p)}</small>` : ''}</div>
      <span class="rStars" aria-label="${r.s}/5">${'★'.repeat(r.s)}<i>${'★'.repeat(5 - r.s)}</i></span></div>
    <blockquote>${esc(r.t)}</blockquote>
    ${r.mine ? `<span class="pend">${esc(t('rev.pending'))}</span>` : '<span class="ver">✓ Xbox Space Georgia</span>'}
  </figure>`).join('');
  rDots.innerHTML = list.map((_, i) => `<button type="button" data-d="${i}" aria-label="${i + 1}"></button>`).join('');
  syncDots();
}
const rStep = () => { const c = rTrack.children[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(rTrack).columnGap || 0) : 1; };
function syncDots() { const i = Math.round(rTrack.scrollLeft / rStep()); [...rDots.children].forEach((d, k) => d.classList.toggle('on', k === i)); }
function rGo(dir) {
  const max = rTrack.scrollWidth - rTrack.clientWidth - 4;
  if (dir > 0 && rTrack.scrollLeft >= max) rTrack.scrollTo({ left: 0, behavior: 'smooth' });
  else if (dir < 0 && rTrack.scrollLeft <= 4) rTrack.scrollTo({ left: rTrack.scrollWidth, behavior: 'smooth' });
  else rTrack.scrollBy({ left: dir * rStep(), behavior: 'smooth' });
}
let rHold = 0, rVisible = false;
rTrack.addEventListener('scroll', () => requestAnimationFrame(syncDots), { passive: true });
$('#revPrev').addEventListener('click', () => { rHold = Date.now(); rGo(-1); });
$('#revNext').addEventListener('click', () => { rHold = Date.now(); rGo(1); });
rDots.addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (!d) return; rHold = Date.now(); rTrack.scrollTo({ left: d.dataset.d * rStep(), behavior: 'smooth' }); });
['pointerdown', 'wheel', 'touchstart'].forEach(ev => rTrack.addEventListener(ev, () => { rHold = Date.now(); }, { passive: true }));
let rHover = false; rTrack.addEventListener('mouseenter', () => rHover = true); rTrack.addEventListener('mouseleave', () => rHover = false);
new IntersectionObserver(es => { rVisible = es[0].isIntersecting; }).observe(rTrack);
setInterval(() => { if (rVisible && !rHover && !document.hidden && Date.now() - rHold > 6000 && $('#revModal').hidden) rGo(1); }, 3000);

let rStars = 5;
const paintStars = () => $$('#rate [data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s <= rStars));
$('#rate').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { rStars = +b.dataset.s; paintStars(); } });
$('#revAdd').addEventListener('click', () => { clearTimeout(rdT); const f = $('#reviewForm'); f.hidden = false; f.classList.remove('bye'); f.parentElement.style.minHeight = ''; $('#revDone').hidden = true; paintStars(); $('#rErr').hidden = true; open('#revModal'); });
$('#reviewForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('#rName').value.trim(), p = $('#rProd').value.trim(), tx = $('#rText').value.trim(), err = $('#rErr');
  const m = !n ? t('rev.errName') : tx.length < 5 ? t('rev.errText') : '';
  err.textContent = m; err.hidden = !m; if (m) return;
  const r = { n, p, s: rStars, t: tx };
  myRev = [r, ...myRev].slice(0, 5); saveRev(); sendReview(r); renderReviews(); rTrack.scrollTo({ left: 0 }); rHold = Date.now() + 20000;
  e.target.reset(); rStars = 5; showRevDone();
});
// მადლობის ეკრანი: ფორმა ნელა ქრება, მერე ლოგო 3D-ში ამოდის
let rdT = 0;
function showRevDone() {
  const f = $('#reviewForm'), d = $('#revDone'), box = f.parentElement;
  document.activeElement && document.activeElement.blur();
  box.style.minHeight = box.offsetHeight + 'px'; f.classList.add('bye'); clearTimeout(rdT);
  rdT = setTimeout(() => { f.hidden = true; d.hidden = false; box.scrollTop = 0; box.style.minHeight = ''; $('#rdOk').focus({ preventScroll: true }); }, reduce ? 0 : 450);
}
$('#rdOk').addEventListener('click', () => { close('#revModal'); $('#reviews').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
myRev.filter(r => !r.ok).forEach(sendReview);

function renderAll() {
  applyStatic(); renderSlides(); renderMarquee(); renderCats(); renderChips(); renderRail(); renderGrid(); renderPlans(); renderMenu(); renderCart(); renderReviews(); renderAiSug();
  requestAnimationFrame(() => gpGo(gpStart, 1)); renderGw();
  if (!sOv.hidden) renderSearch();
}
// გათამაშება: რამდენი დღე დარჩა; ვადის მერე ბლოკი იმალება
function renderGw() {
  const end = Date.parse($('#gwBar').dataset.end), d = Math.ceil((end - Date.now()) / 864e5) - 1, on = d >= 0;
  $('#gwBar').hidden = !on; document.documentElement.classList.toggle('gwOn', on);
  if (on) $('#gwLeft').textContent = d ? t('gw.left').replace('{n}', d) : t('gw.today');
}
function setLang(l) {
  if (l === lang) return;
  lang = l; try { localStorage.setItem('xsg-lang', l); } catch (e) {}
  renderAll(); restart();
}

$('#year').textContent = new Date().getFullYear();
renderAll(); go(0); watch();
if (window.XSG_PREVIEW) { const b = document.createElement('div'); b.className = 'pvBanner'; b.innerHTML = '👁 გადახედვის რეჟიმი — ცვლილებები ჯერ არ გამოქვეყნებულა <button type="button">გასვლა</button>'; b.querySelector('button').onclick = () => { localStorage.removeItem('xsg-preview'); location.reload(); }; document.body.appendChild(b); }
{ const m = location.hash.match(/^#p\/(.+)$/); if (m && byId[decodeURIComponent(m[1])]) { history.replaceState(null, '', location.pathname + location.search); openProduct(decodeURIComponent(m[1])); } }
}
