// ===== XBOX SPACE GEORGIA — ადმინ პანელი =====
// ცვლილებები ჯერ ინახება ამ ბრაუზერში (მონახაზი), საიტზე კი ჩნდება „გამოქვეყნების“ შემდეგ (GitHub-ში ატვირთვით).
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = { draft: 'xsg-admin-draft', imgs: 'xsg-admin-imgs', gh: 'xsg-admin-gh', sess: 'xsg-admin-session', preview: 'xsg-preview', q: 'xsg-admin-quality' };
// პაროლის SHA-256 ჰეში (თავად პაროლი კოდში არ ინახება)
const PASS_HASH = '6e370fb57245073c2e7af0aadf6e7ed1691744364344f3041b711cd09e442676';
const GH_DEFAULT = { owner: 'orthodoxtreasures', repo: 'xboxspace-georgia', branch: 'main', dir: '' };
const GENRES = [['action', 'ექშენი'], ['adventure', 'თავგადასავალი'], ['racing', 'რბოლა'], ['sports', 'სპორტი'], ['football', 'ფეხბურთი'], ['fighting', 'საბრძოლო'], ['shooter', 'შუტერი'], ['rpg', 'RPG'], ['openworld', 'ღია სამყარო'], ['strategy', 'სტრატეგია'], ['family', 'საოჯახო'], ['coop', 'მულტიპლეიერი'], ['horror', 'საშინელება'], ['simulation', 'სიმულატორი']];
const GROUPS = [['all', 'ყველა'], ['games', 'თამაშები'], ['gamepass', 'Game Pass'], ['acc', 'აქსესუარები'], ['sale', 'ფასდაკლებით'], ['hidden', 'დამალული']];
const BADGES = ['ფასდაკლება', 'Black Friday', 'Winter Sale ❄️', 'ახალი წლის აქცია 🎄', 'საუკეთესო ფასი', 'ახალი', 'ჰიტი', 'ლიმიტირებული'];
const QUAL = { std: [1600, .86], hq: [2000, .88], max: [2800, .92] };
// კატალოგის ბარათისთვის მსუბუქი ასლი (img/t/...) — სუსტ ტელეფონზეც სწრაფად იტვირთება
const thumbPath = p => /^img\/up\//.test(p || '') ? 'img/t/' + p.slice(4) : null;
const SALE_LIKE = b => b && !['ახალი', 'ჰიტი', '3 თვე', '6 თვე', 'ლიმიტირებული'].includes(b);
let ORIGINAL = JSON.parse(JSON.stringify(window.PRODUCTS || []));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const gel = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ₾';
const off = p => p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
const r2 = n => Math.round(n * 100) / 100;
const niceRound = n => n >= 20 ? Math.round(n) : r2(n);

// ---------- სურათების საცავი (IndexedDB — დიდი, მაღალი ხარისხის ფოტოებისთვის) ----------
const idb = (() => {
  let dbp;
  const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('xsg-admin', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (m, f) => db().then(d => new Promise((res, rej) => { const t = d.transaction('kv', m), s = t.objectStore('kv'), q = f(s); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)) };
})();

let D = load(LS.draft, null) || JSON.parse(JSON.stringify(ORIGINAL));
let IM = {};   // path -> მაღალი ხარისხის dataURL (გამოსაქვეყნებელი)
let PV = {};   // path -> პატარა ასლი გადახედვისთვის
let sel = null, filter = 'all', query = '';

const src = p => (p && (PV[p] || IM[p])) || p || '';
const groupOf = p => p.cats.includes('gamepass') ? 'gamepass' : p.cats.includes('controllers') ? 'controllers' : p.cats.includes('accessories') ? 'accessories' : 'games';
const inGroup = (p, g) => g === 'all' || (g === 'acc' ? ['controllers', 'accessories'].includes(groupOf(p)) : g === 'sale' ? off(p) > 0 : g === 'hidden' ? !!p.hidden : groupOf(p) === g);
const slug = s => (s || 'product').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60) || 'product';
const ytId = u => ((u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(u || '') ? u : '');
const isDirty = () => JSON.stringify(D) !== JSON.stringify(ORIGINAL) || Object.keys(IM).length > 0;
let imT;
function save(imgs) {
  if (!store(LS.draft, D)) toast('⚠️ ბრაუზერის მეხსიერება გაივსო — გამოაქვეყნე ცვლილებები');
  if (imgs) { clearTimeout(imT); imT = setTimeout(() => { idb.set('imgs', IM).catch(() => toast('⚠️ ფოტოები ვერ შეინახა')); idb.set('pv', PV).catch(() => {}); }, 150); }
  $('#dirty').hidden = !isDirty();
}

let tmr;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tmr); tmr = setTimeout(() => t.classList.remove('show'), 2800); }

// ---------- შესვლა ----------
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('xsg:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function showLogin() { $('#login').hidden = false; $('#app').hidden = true; $('#pass').focus(); }
let fails = 0;
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('#loginErr'), btn = $('#loginBtn');
  btn.disabled = true;
  const ok = (await hash($('#pass').value)) === PASS_HASH;
  if (!ok) { fails++; await new Promise(r => setTimeout(r, Math.min(4000, 400 * fails))); err.textContent = 'პაროლი არასწორია'; err.hidden = false; btn.disabled = false; $('#pass').select(); $('.lBox').classList.remove('shake'); void $('.lBox').offsetWidth; $('.lBox').classList.add('shake'); return; }
  sessionStorage.setItem(LS.sess, PASS_HASH); start();
});
$('#pwEye').addEventListener('click', () => { const i = $('#pass'); i.type = i.type === 'password' ? 'text' : 'password'; i.focus(); });
$('#logoutBtn').addEventListener('click', () => { sessionStorage.removeItem(LS.sess); location.reload(); });

const ghCfg = () => ({ ...GH_DEFAULT, ...Object.fromEntries(Object.entries(load(LS.gh, {})).filter(([, v]) => v !== '' && v != null)), dir: (load(LS.gh, {}).dir ?? '') });

async function start() {
  $('#login').hidden = true; $('#app').hidden = false;
  try { IM = (await idb.get('imgs')) || {}; PV = (await idb.get('pv')) || {}; } catch (e) { IM = {}; PV = {}; }
  // ძველი ვერსიიდან გადმოტანა
  const old = load(LS.imgs, null); if (old && !Object.keys(IM).length && Object.keys(old).length) { IM = old; save(true); }
  renderSide(); save(); if (D[0] && innerWidth > 900) select(D[0].id);
  freshFromGitHub(); revFromHash();
}
// საიტის ქეშის გამო შეიძლება ძველი products.js ჩაიტვირთოს — თუ ტოკენი გვაქვს, ბოლო ვერსიას პირდაპირ GitHub-იდან ვიღებთ
async function freshFromGitHub() {
  const g = ghCfg(); if (!g.token) return;
  try {
    const r = await fetch(apiBase(g) + 'products.js?ref=' + encodeURIComponent(g.branch), { headers: { ...ghHead(g), Accept: 'application/vnd.github.raw' }, cache: 'no-store' });
    if (!r.ok) return;
    const w = {}; new Function('window', await r.text())(w);
    if (!Array.isArray(w.PRODUCTS) || JSON.stringify(w.PRODUCTS) === JSON.stringify(ORIGINAL)) return;
    const hadDraft = isDirty() && localStorage.getItem(LS.draft);
    ORIGINAL = w.PRODUCTS;
    if (!hadDraft) { D = JSON.parse(JSON.stringify(ORIGINAL)); renderSide(); if (sel) select(sel); }
    save();
  } catch (e) {}
}

// ---------- სია ----------
function renderSide() {
  const c = g => D.filter(p => inGroup(p, g)).length;
  $('#kpis').innerHTML = [
    [D.length, 'პროდუქტი'], [c('sale'), 'ფასდაკლებით', 'sale'], [c('acc'), 'აქსესუარი', 'acc'], [D.filter(p => !p.img).length, 'ფოტოს გარეშე', 'nophoto']
  ].map(([n, l, k]) => `<div class="kpi ${k || ''}"><b>${n}</b><span>${l}</span></div>`).join('');
  $('#fChips').innerHTML = GROUPS.filter(([k]) => k !== 'hidden' || c('hidden')).map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === filter}">${l} <small>${c(k)}</small></button>`).join('');
  const q = query.toLowerCase();
  const list = D.filter(p => inGroup(p, filter) && (!q || (p.name + ' ' + (p.nameEn || '') + ' ' + p.id).toLowerCase().includes(q)));
  $('#list').innerHTML = list.map(p => `<div class="li ${p.id === sel ? 'on' : ''} ${p.hidden ? 'hid' : ''}" data-id="${esc(p.id)}" role="button" tabindex="0">
    <span class="grip" title="გადაათრიე">⠿</span>
    <span class="lt">${p.img ? `<img src="${esc(src(p.card || p.img))}" alt="" loading="lazy">` : '<i>?</i>'}</span>
    <span class="ln"><b>${esc(p.name)}</b><small><span class="pr">${gel(p.price)}</span>${p.old ? ` <s>${gel(p.old)}</s>` : ''}${off(p) ? ` <em class="off">−${off(p)}%</em>` : ''}${p.badge ? ` <em class="bd">${esc(p.badge)}</em>` : ''}${p.top ? ' ⭐' : ''}${p.hidden ? ' <em class="hd">დამალული</em>' : ''}${!p.img ? ' <em class="np">ფოტო არ აქვს</em>' : ''}</small></span></div>`).join('') || '<p class="none">ვერაფერი მოიძებნა</p>';
}
$('#fChips').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; renderSide(); } });
$('#q').addEventListener('input', e => { query = e.target.value; renderSide(); });
$('#list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b && !e.target.closest('.grip') && !dragged) select(b.dataset.id); });
$('#list').addEventListener('keydown', e => { if (e.key === 'Enter') { const b = e.target.closest('[data-id]'); if (b) select(b.dataset.id); } });

// ---------- გადათრევა (მაუსი და თითი) ----------
let dragged = false;
function sortable(box, itemSel, handleSel, done) {
  box.addEventListener('pointerdown', e => {
    const h = e.target.closest(handleSel); if (!h || e.button > 0) return;
    const it = h.closest(itemSel); if (!it) return;
    e.preventDefault();
    const items0 = $$(itemSel, box), start = items0.indexOf(it);
    const r0 = it.getBoundingClientRect(), dy0 = e.clientY - r0.top, dx0 = e.clientX - r0.left;
    const ghost = it.cloneNode(true); ghost.classList.add('dragGhost'); Object.assign(ghost.style, { width: r0.width + 'px', height: r0.height + 'px', left: r0.left + 'px', top: r0.top + 'px' });
    document.body.appendChild(ghost); it.classList.add('placeholder'); document.body.classList.add('dragging');
    let raf, lastY = e.clientY, lastX = e.clientX;
    const scroller = box.closest('.list, .ed') || box;
    const tick = () => {
      const sr = scroller.getBoundingClientRect();
      if (lastY < sr.top + 50) scroller.scrollTop -= 12; else if (lastY > sr.bottom - 50) scroller.scrollTop += 12;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const move = ev => {
      lastY = ev.clientY; lastX = ev.clientX;
      ghost.style.top = (ev.clientY - dy0) + 'px'; ghost.style.left = (ev.clientX - dx0) + 'px';
      ghost.style.display = 'none'; const under = document.elementFromPoint(ev.clientX, ev.clientY); ghost.style.display = '';
      const tg = under && under.closest(itemSel);
      if (!tg || tg === it || tg.parentNode !== box) return;
      const tr = tg.getBoundingClientRect(), list = $$(itemSel, box);
      const grid = getComputedStyle(box).display === 'grid' && tr.width < box.clientWidth * .7;
      const after = grid ? (ev.clientX > tr.left + tr.width / 2) : (ev.clientY > tr.top + tr.height / 2);
      if (after) tg.after(it); else tg.before(it);
      if (list.indexOf(it) !== $$(itemSel, box).indexOf(it) && navigator.vibrate) navigator.vibrate(8);
    };
    const up = () => {
      cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      ghost.remove(); it.classList.remove('placeholder'); document.body.classList.remove('dragging');
      const end = $$(itemSel, box).indexOf(it);
      if (end !== start) { dragged = true; setTimeout(() => dragged = false, 50); done($$(itemSel, box), start, end); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}
sortable($('#list'), '.li', '.grip', els => {
  const ids = els.map(x => x.dataset.id), set = new Set(ids);
  const slots = D.map((p, i) => set.has(p.id) ? i : -1).filter(i => i >= 0);
  const by = Object.fromEntries(D.map(p => [p.id, p]));
  slots.forEach((s, k) => D[s] = by[ids[k]]);
  save(); renderSide(); toast('✓ რიგი შეიცვალა');
});

// ---------- რედაქტორი ----------
const F = $('#edForm');
const cur = () => D.find(p => p.id === sel);
function select(id) {
  sel = id; const p = cur(); if (!p) return;
  $('#edEmpty').hidden = true; F.hidden = false; document.body.classList.add('editing');
  for (const k of ['name', 'nameEn', 'nameRu', 'platform', 'price', 'old', 'badge', 'desc', 'descEn', 'descRu', 'about', 'aboutEn', 'aboutRu', 'trailer']) F.elements[k].value = p[k] ?? '';
  F.elements.options.value = (p.options || []).join(', ');
  F.elements.top.checked = !!p.top; F.elements.physical.checked = !!p.physical; F.elements.hidden.checked = !!p.hidden;
  F.elements.c_series.checked = p.cats.includes('series'); F.elements.c_one.checked = p.cats.includes('one');
  setGroup(groupOf(p), true);
  renderHead(); renderPrice(true); renderGenres(); renderMedia(); renderYt(); renderSide();
  $('#ed').scrollTop = 0;
  const li = $(`#list [data-id="${CSS.escape(id)}"]`); if (li) li.scrollIntoView({ block: 'nearest' });
}
function renderHead() {
  const p = cur();
  $('#edName').textContent = p.name || '—'; $('#edId').textContent = { games: 'თამაში', gamepass: 'Game Pass', controllers: 'კონტროლერი', accessories: 'აქსესუარი' }[groupOf(p)] + ' · id: ' + p.id;
  $('#edThumb').innerHTML = p.img ? `<img src="${esc(src(p.card || p.img))}" alt="">` : '<i>?</i>';
}
function setGroup(g, silent) {
  $$('#catSeg [data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === g));
  $('#platRow').hidden = g !== 'games';
  if (silent) return;
  const p = cur();
  if (g === 'games') { const c = ['series', 'one'].filter(x => F.elements['c_' + x].checked); p.cats = c.length ? c : ['series']; if (!c.length) F.elements.c_series.checked = true; }
  else p.cats = [g];
  if (g === 'controllers' || g === 'accessories') { p.physical = true; F.elements.physical.checked = true; }
  save(); renderSide(); renderHead();
}
$('#catSeg').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setGroup(b.dataset.c); });

// ---------- ფასი და ფასდაკლება ----------
function renderPrice(full) {
  const p = cur(), on = !!p.old;
  $('#saleOn').checked = on; $('.priceCard').classList.toggle('sale', on);
  $('#priceLbl').innerHTML = on ? 'ახალი ფასი, ₾ <em>ფასდაკლებით</em>' : 'ფასი, ₾';
  if (full || document.activeElement !== $('#pct')) $('#pct').value = off(p) || '';
  if (full) { F.elements.price.value = p.price ?? ''; F.elements.old.value = p.old ?? ''; F.elements.badge.value = p.badge ?? ''; }
  $$('#pctChips [data-p]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.p === off(p)));
  $('#bChips').innerHTML = BADGES.map(b => `<button type="button" data-b="${esc(b)}" aria-pressed="${p.badge === b}">${esc(b)}</button>`).join('');
  const bad = p.old && p.old <= p.price;
  $('#pvCard').innerHTML = `<div class="pvImg">${p.img ? `<img src="${esc(src(p.card || p.img))}" alt="">` : '<span>ფოტო</span>'}<div class="pvTags">${p.badge ? `<span class="tag bdg">${esc(p.badge)}</span>` : ''}${off(p) ? `<span class="tag off">−${off(p)}%</span>` : ''}</div></div>
    <div class="pvB"><b class="pvN">${esc(p.name || '—')}</b><div class="pvP"><span>${gel(p.price)}</span>${p.old ? `<s>${gel(p.old)}</s>` : ''}</div>
    ${off(p) ? `<span class="save">დანაზოგი ${gel(p.old - p.price)}</span>` : ''}${bad ? '<span class="warn">⚠ ძველი ფასი ახალზე მეტი უნდა იყოს</span>' : ''}</div>`;
}
$('#saleOn').addEventListener('change', e => {
  const p = cur();
  if (e.target.checked) { p.old = p.old || p.price; p.price = niceRound(p.old * .9); if (!p.badge) p.badge = 'ფასდაკლება'; }
  else { if (p.old) p.price = p.old; delete p.old; if (SALE_LIKE(p.badge)) delete p.badge; }
  save(); renderPrice(true); renderSide();
  if (e.target.checked) setTimeout(() => $('#pct').select(), 50);
});
function applyPct(v) {
  const p = cur(); if (!(v > 0 && v < 100)) return;
  p.old = p.old || p.price; p.price = niceRound(p.old * (1 - v / 100));
  F.elements.price.value = p.price; F.elements.old.value = p.old; save(); renderPrice(); renderSide();
}
$('#pct').addEventListener('input', e => applyPct(parseFloat(e.target.value)));
$('#pctChips').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; applyPct(+b.dataset.p); $('#pct').value = b.dataset.p; renderPrice(); });
$('#bChips').addEventListener('click', e => {
  const b = e.target.closest('[data-b]'); if (!b) return; const p = cur();
  if (p.badge === b.dataset.b) delete p.badge; else p.badge = b.dataset.b;
  F.elements.badge.value = p.badge || ''; save(); renderPrice(); renderSide();
});

F.addEventListener('input', e => {
  const p = cur(), el = e.target, n = el.name; if (!p || !n) return;
  if (n === 'price') { const v = parseFloat(el.value); p.price = isNaN(v) ? 0 : v; renderPrice(); }
  else if (n === 'old') { const v = parseFloat(el.value); if (v > 0) p.old = v; else delete p.old; renderPrice(); }
  else if (n === 'options') { const o = el.value.split(',').map(s => s.trim()).filter(Boolean); if (o.length) p.options = o; else delete p.options; }
  else if (['top', 'physical', 'hidden'].includes(n)) { if (el.checked) p[n] = true; else delete p[n]; if (n === 'hidden') toast(el.checked ? '🙈 საიტზე აღარ გამოჩნდება' : '👁 ისევ გამოჩნდება საიტზე'); }
  else if (n === 'c_series' || n === 'c_one') { const c = ['series', 'one'].filter(x => F.elements['c_' + x].checked); p.cats = c.length ? c : ['series']; }
  else if (n === 'badge') { const v = el.value.trim(); if (v) p.badge = v; else delete p.badge; renderPrice(); }
  else { p[n] = el.value; }
  if (n === 'trailer') renderYt();
  if (n === 'name') { renderHead(); renderPrice(); }
  save(); renderSide();
});
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  $$('#tabs [data-tab]').forEach(x => x.setAttribute('aria-selected', x === b));
  $$('.pane').forEach(x => x.hidden = x.dataset.pane !== b.dataset.tab);
});
$('#edBack').addEventListener('click', () => { document.body.classList.remove('editing'); });

function renderGenres() {
  const p = cur(), g = p.genre || [];
  $('#gChips').innerHTML = GENRES.map(([k, l]) => `<button type="button" data-g="${k}" aria-pressed="${g.includes(k)}">${l}</button>`).join('');
}
$('#gChips').addEventListener('click', e => {
  const b = e.target.closest('[data-g]'); if (!b) return; const p = cur();
  const g = new Set(p.genre || []); g.has(b.dataset.g) ? g.delete(b.dataset.g) : g.add(b.dataset.g);
  p.genre = GENRES.map(x => x[0]).filter(k => g.has(k)); save(); renderGenres();
});
function renderYt() {
  const id = ytId(F.elements.trailer.value);
  $('#ytPrev').innerHTML = id ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="trailer" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : F.elements.trailer.value.trim() ? '<p class="err">ბმული ვერ ამოვიცანი — ჩასვი YouTube-ის ვიდეოს ბმული</p>' : '';
}

// ---------- ფოტოები ----------
const kb = d => { const n = Math.round((d.length - d.indexOf(',') - 1) * .75 / 1024); return n > 1024 ? (n / 1024).toFixed(1) + ' MB' : n + ' KB'; };
const imgInfo = path => IM[path] ? `<span class="iInfo new">ახალი · ${kb(IM[path])}</span>` : '';
function renderMedia() {
  const p = cur();
  $('#coverBox').innerHTML = `<input type="file" accept="image/*" id="coverFile" hidden>` + (p.img ? `<img class="cb" src="${esc(src(p.img))}" alt=""><img class="ci" src="${esc(src(p.img))}" alt="">${imgInfo(p.img)}<span class="dz">⬆ ახალი ფოტოს ჩაგდება</span>` : '<span class="ph"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg><b>მთავარი ფოტოს ატვირთვა</b><small>დააჭირე ან ჩააგდე ფაილი აქ</small></span>');
  const g = p.gallery || [];
  $('#gal').innerHTML = g.map((s, i) => `<div class="gi" data-i="${i}"><img src="${esc(src(s))}" alt="" draggable="false">${imgInfo(s)}${s === p.img ? '<span class="isCover">მთავარი</span>' : ''}
      <span class="grip gGrip" title="გადაათრიე">⠿</span><div class="giA"><button type="button" data-a="cover" title="მთავარად დაყენება">★</button><button type="button" data-a="del" title="წაშლა">✕</button></div></div>`).join('');
  const q = load(LS.q, 'hq');
  $$('#qualRow [data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q));
}
$('#qualRow').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { store(LS.q, b.dataset.q); renderMedia(); toast('ხარისხი: ' + b.textContent); } });

function decode(file) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('ფაილი ვერ წავიკითხე')); }; im.src = u;
  });
}
function encode(im, max, q) {
  const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
  const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
  let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q);
  return d;
}
async function addImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('ეს ფოტო არ არის');
  const p = cur(), im = await decode(file), [max, q] = QUAL[load(LS.q, 'hq')] || QUAL.hq;
  const d = encode(im, max, q), ext = d.startsWith('data:image/webp') ? 'webp' : 'jpg';
  const path = `img/up/${slug(p.id)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${ext}`;
  IM[path] = d; PV[path] = encode(im, 700, .8); IM[thumbPath(path)] = encode(im, 600, .8); return path;
}
async function withBusy(fn) { document.body.classList.add('busy'); try { await fn(); } catch (e) { toast('⚠️ ' + (e.message || e)); } document.body.classList.remove('busy'); }
async function setCover(f) {
  if (!f) return; const p = cur();
  await withBusy(async () => { p.img = await addImage(f); if (p.card) delete p.card; cleanImgs(); save(true); renderMedia(); renderHead(); renderPrice(); renderSide(); toast('✓ ფოტო აიტვირთა'); });
}
async function addGallery(files) {
  const p = cur(); files = [...files].filter(f => f.type.startsWith('image/')); if (!files.length) return;
  await withBusy(async () => { p.gallery = p.gallery || []; let n = 0; for (const f of files) { toast(`⏳ ფოტო ${++n}/${files.length}…`); p.gallery.push(await addImage(f)); } if (!p.img) p.img = p.gallery[0]; save(true); renderMedia(); renderHead(); renderSide(); toast(`✓ დაემატა ${files.length} ფოტო`); });
}
document.addEventListener('change', e => {
  if (e.target.id === 'coverFile' || e.target.id === 'coverFile2') { setCover(e.target.files[0]); e.target.value = ''; }
  if (e.target.id === 'galFile') { addGallery(e.target.files); e.target.value = ''; }
});
for (const [el, fn] of [[$('#coverBox'), fs => setCover(fs[0])], [$('#galDrop'), fs => addGallery(fs)], [$('#gal'), fs => addGallery(fs)]]) {
  el.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); el.classList.add('over'); } });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('over'); if (e.dataTransfer.files.length) fn(e.dataTransfer.files); });
}
// ჩასმა (Ctrl+V) — ფოტო პირდაპირ გალერეაში
document.addEventListener('paste', e => { if (!cur() || $('[data-pane="media"]').hidden) return; const fs = [...(e.clipboardData?.files || [])]; if (fs.length) addGallery(fs); });
$('#coverDel').addEventListener('click', () => { const p = cur(); if (!p.img || !confirm('წავშალო მთავარი ფოტო?')) return; delete p.img; delete p.card; cleanImgs(); save(true); renderMedia(); renderHead(); renderPrice(); renderSide(); });
$('#gal').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const p = cur(), i = +b.closest('[data-i]').dataset.i, g = p.gallery;
  if (b.dataset.a === 'del') { if (!confirm('წავშალო ეს ფოტო?')) return; g.splice(i, 1); }
  if (b.dataset.a === 'cover') { p.img = g[i]; delete p.card; toast('★ მთავარ ფოტოდ დაყენდა'); }
  if (!g.length) delete p.gallery;
  cleanImgs(); save(true); renderMedia(); renderHead(); renderPrice(); renderSide();
});
sortable($('#gal'), '.gi', '.gGrip', (els) => {
  const p = cur(), g = p.gallery; p.gallery = els.map(x => g[+x.dataset.i]); save(); renderMedia();
});
function usedPaths() {
  const s = new Set();
  D.forEach(p => { [p.img, p.card, ...(p.gallery || []), ...(p.views || []).map(v => v[0])].forEach(x => { if (x) { s.add(x); const t = thumbPath(x); if (t) s.add(t); } }); });
  return s;
}
function cleanImgs() { const u = usedPaths(); Object.keys(IM).forEach(k => { if (!u.has(k)) { delete IM[k]; delete PV[k]; } }); }

// ---------- დამატება / წაშლა / თანმიმდევრობა ----------
const TEMPL = {
  accessories: { name: 'ახალი აქსესუარი', platform: 'Xbox Series X|S / Xbox One', cats: ['accessories'], physical: true },
  controllers: { name: 'ახალი კონტროლერი', platform: 'Xbox Series X|S / Xbox One / PC', cats: ['controllers'], physical: true },
  games: { name: 'ახალი თამაში', platform: 'Xbox Series X|S / Xbox One', cats: ['series', 'one'], genre: [] },
  gamepass: { name: 'Game Pass', platform: 'Xbox Series X|S / Xbox One / PC', cats: ['gamepass'] }
};
$('#addBtn').addEventListener('click', () => $('#addModal').hidden = false);
$('#types').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t;
  let id = 'new-product', n = 1; while (D.some(p => p.id === id)) id = 'new-product-' + (++n);
  D.unshift({ id, nameEn: '', nameRu: '', desc: '', descEn: '', descRu: '', about: '', aboutEn: '', aboutRu: '', trailer: '', price: 0, ...JSON.parse(JSON.stringify(TEMPL[t])) });
  $('#addModal').hidden = true; filter = 'all'; query = ''; $('#q').value = ''; save(); select(id);
  $$('#tabs [data-tab]')[0].click(); F.elements.name.select(); toast('✓ დაემატა — შეავსე სახელი, ფასი და ატვირთე ფოტო');
});
$('#delBtn').addEventListener('click', () => {
  const p = cur(); if (!p || !confirm(`წავშალო „${p.name}“?\n\nსაიტიდან წაიშლება გამოქვეყნების შემდეგ.`)) return;
  D = D.filter(x => x !== p); sel = null; cleanImgs(); save(true);
  F.hidden = true; $('#edEmpty').hidden = false; document.body.classList.remove('editing'); renderSide(); toast('პროდუქტი წაიშალა');
});
$('#dupBtn').addEventListener('click', () => {
  const p = cur(); const c = JSON.parse(JSON.stringify(p)); let id = p.id + '-copy', n = 1;
  while (D.some(x => x.id === id)) id = p.id + '-copy-' + (++n);
  c.id = id; c.name += ' (ასლი)'; D.splice(D.indexOf(p) + 1, 0, c); save(); select(id); toast('დუბლირებულია');
});
function move(d) { const p = cur(), i = D.indexOf(p), j = d === 'top' ? 0 : i + d; if (j < 0 || j >= D.length || i === j) return; D.splice(i, 1); D.splice(j, 0, p); save(); renderSide(); const li = $(`#list [data-id="${CSS.escape(p.id)}"]`); if (li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
$('#upBtn').addEventListener('click', () => move(-1));
$('#downBtn').addEventListener('click', () => move(1));
$('#topBtn').addEventListener('click', () => { move('top'); toast('⬆ გადავიდა სიის თავში'); });
F.elements.name.addEventListener('change', () => {
  const p = cur(); if (!p || !p.id.startsWith('new-product')) return;
  let id = slug(p.nameEn || p.name), n = 1; const base = id; while (D.some(x => x !== p && x.id === id)) id = base + '-' + (++n);
  if (/^[a-z0-9-]+$/.test(id) && id !== 'product') { p.id = id; sel = id; save(); renderHead(); renderSide(); }
});

// ---------- ფასები და აქციები (ყველა ერთად) ----------
let bFilter = 'all', bQuery = '', bSel = new Set(), adjMode = 'pct';
const bList = () => D.filter(p => inGroup(p, bFilter) && (!bQuery || (p.name + ' ' + p.id).toLowerCase().includes(bQuery.toLowerCase())));
function renderBulk() {
  const c = g => D.filter(p => inGroup(p, g)).length;
  $('#bChipsF').innerHTML = GROUPS.filter(([k]) => k !== 'hidden' || c('hidden')).map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === bFilter}">${l} <small>${c(k)}</small></button>`).join('');
  const L = bList();
  $('#bkTable').innerHTML = `<div class="bkRow bkH"><span></span><span></span><span>პროდუქტი</span><span>ფასი ₾</span><span>ძველი ₾</span><span>%</span><span>აქციის სახელი</span></div>` + L.map(p => `<div class="bkRow ${bSel.has(p.id) ? 'on' : ''}" data-id="${esc(p.id)}">
    <label class="chk"><input type="checkbox" data-s ${bSel.has(p.id) ? 'checked' : ''}></label>
    <span class="lt">${p.img ? `<img src="${esc(src(p.card || p.img))}" alt="" loading="lazy">` : '<i>?</i>'}</span>
    <span class="bn">${esc(p.name)}</span>
    <input type="number" data-k="price" value="${p.price ?? ''}" min="0" step="0.01" inputmode="decimal">
    <input type="number" data-k="old" value="${p.old ?? ''}" min="0" step="0.01" inputmode="decimal" placeholder="—">
    <span class="bo">${off(p) ? `−${off(p)}%` : ''}</span>
    <input data-k="badge" value="${esc(p.badge || '')}" maxlength="30" placeholder="—" list="badgeList">
  </div>`).join('') + `<datalist id="badgeList">${BADGES.map(b => `<option>${esc(b)}</option>`).join('')}</datalist>` + (L.length ? '' : '<p class="none">ვერაფერი მოიძებნა</p>');
  updBulkBar();
}
function updBulkBar() {
  const L = bList(), n = L.filter(p => bSel.has(p.id)).length;
  $('#bAll').checked = n && n === L.length; $('#bAll').indeterminate = n > 0 && n < L.length;
  $('#bCount').textContent = n ? `მონიშნულია ${n}` : 'მონიშნე ყველა';
  $('#bkBar').classList.toggle('has', n > 0);
}
$('#bulkBtn').addEventListener('click', () => { bSel.clear(); renderBulk(); $('#bulkModal').hidden = false; });
$('#bChipsF').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { bFilter = b.dataset.f; renderBulk(); } });
$('#bq').addEventListener('input', e => { bQuery = e.target.value; renderBulk(); });
$('#bAll').addEventListener('change', e => { bList().forEach(p => e.target.checked ? bSel.add(p.id) : bSel.delete(p.id)); renderBulk(); });
$('#bkTable').addEventListener('change', e => {
  if (!e.target.matches('[data-s]')) return; const row = e.target.closest('[data-id]'), id = row.dataset.id;
  e.target.checked ? bSel.add(id) : bSel.delete(id); row.classList.toggle('on', e.target.checked); updBulkBar();
});
$('#bkTable').addEventListener('input', e => {
  const k = e.target.dataset.k; if (!k) return; const row = e.target.closest('[data-id]'), p = D.find(x => x.id === row.dataset.id);
  const v = e.target.value;
  if (k === 'price') p.price = parseFloat(v) || 0;
  else if (k === 'old') { const n = parseFloat(v); if (n > 0) p.old = n; else delete p.old; }
  else { if (v.trim()) p.badge = v.trim(); else delete p.badge; }
  $('.bo', row).textContent = off(p) ? `−${off(p)}%` : '';
  save(); renderSide(); if (p === cur()) renderPrice(true);
});
const selected = () => { const L = bList().filter(p => bSel.has(p.id)); if (!L.length) toast('ჯერ მონიშნე პროდუქტები ☑'); return L; };
const bulkDone = (m) => { save(); renderBulk(); renderSide(); if (cur()) renderPrice(true); toast(m); };
$('#bApply').addEventListener('click', () => {
  const L = selected(); if (!L.length) return; const v = parseFloat($('#bPct').value), name = $('#bName').value.trim();
  if (!(v > 0 && v < 96)) { $('#bPct').focus(); return toast('ჩაწერე ფასდაკლების % (მაგ. 20)'); }
  L.forEach(p => { p.old = p.old || p.price; p.price = niceRound(p.old * (1 - v / 100)); if (name) p.badge = name; else if (!p.badge) p.badge = 'ფასდაკლება'; });
  bulkDone(`✓ −${v}% ჩაეშვა ${L.length} პროდუქტზე`);
});
$('#bRemove').addEventListener('click', () => {
  const L = selected(); if (!L.length) return;
  if (!confirm(`მოვხსნა ფასდაკლება ${L.length} პროდუქტზე? ფასი დაბრუნდება ძველ ფასზე.`)) return;
  L.forEach(p => { if (p.old) p.price = p.old; delete p.old; if (SALE_LIKE(p.badge)) delete p.badge; });
  bulkDone(`✓ ფასდაკლება მოიხსნა ${L.length} პროდუქტზე`);
});
$('#bAdjMode').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; adjMode = b.dataset.m; $$('#bAdjMode [data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#bAdjU').textContent = adjMode === 'pct' ? '%' : '₾'; });
$('#bAdjGo').addEventListener('click', () => {
  const L = selected(); if (!L.length) return; const v = parseFloat($('#bAdj').value);
  if (!v) { $('#bAdj').focus(); return toast('ჩაწერე რამდენით შეიცვალოს (მაგ. 10 ან -5)'); }
  const f = x => Math.max(0, adjMode === 'pct' ? niceRound(x * (1 + v / 100)) : r2(x + v));
  L.forEach(p => { p.price = f(p.price); if (p.old) p.old = f(p.old); });
  bulkDone(`✓ ფასი შეიცვალა ${L.length} პროდუქტზე (${v > 0 ? '+' : ''}${v}${adjMode === 'pct' ? '%' : ' ₾'})`);
});

// ---------- ფაილის გენერაცია ----------
function productsJS() {
  const ORDER = ['id', 'name', 'nameEn', 'nameRu', 'platform', 'desc', 'descEn', 'descRu', 'about', 'aboutEn', 'aboutRu', 'genre', 'trailer', 'price', 'old', 'badge', 'cats'];
  const rows = D.map(p => { const o = {}; ORDER.forEach(k => { if (p[k] !== undefined) o[k] = p[k]; }); Object.keys(p).forEach(k => { if (!(k in o)) o[k] = p[k]; }); return '  ' + JSON.stringify(o); });
  return `// ===== პროდუქცია =====
// ამ ფაილს ქმნის ადმინ პანელი (admin.html) — ხელით რედაქტირებაც შეიძლება.
// price = ფასი ლარში · old = ძველი ფასი (ფასდაკლებისთვის) · badge = ნიშანი / აქციის სახელი სურათზე
// img = მთავარი ფოტო · gallery = დამატებითი ფოტოები · top = ბესტსელერი · physical = ფიზიკური ნივთი (მიწოდებით) · hidden = დამალულია საიტზე
// cats: series, one, gamepass, controllers, accessories
// genre: ${GENRES.map(g => g[0]).join(', ')}
// about = სრული აღწერა · trailer = YouTube ბმული
window.PRODUCTS = [
${rows.join(',\n')}
];
`;
}
function download(name, data, type) {
  const a = document.createElement('a'); a.href = typeof data === 'string' && data.startsWith('data:') ? data : URL.createObjectURL(new Blob([data], { type }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
$('#downloadBtn').addEventListener('click', () => { download('products.js', productsJS(), 'text/javascript'); toast('ჩამოიტვირთა products.js'); });

// ---------- გადახედვა ----------
$('#previewBtn').addEventListener('click', () => {
  save(); cleanImgs();
  // გადახედვისთვის პატარა ასლები (ბრაუზერის მეხსიერებაში ეტევა)
  const m = {}; Object.keys(IM).forEach(k => m[k] = PV[k] || IM[k]);
  if (!store(LS.imgs, m)) { store(LS.imgs, {}); toast('ფოტოები გადახედვაში ვერ ჩაეტია — გამოჩნდება გამოქვეყნების შემდეგ'); }
  localStorage.setItem(LS.preview, '1'); window.open('index.html', '_blank');
});

// ---------- პარამეტრები ----------
const SF = $('#setForm');
$('#settingsBtn').addEventListener('click', () => {
  const g = ghCfg(); ['owner', 'repo', 'branch', 'dir', 'token'].forEach(k => SF.elements[k].value = g[k] || '');
  $('#tokRes').textContent = ''; $('#setModal').hidden = false;
});
const readSF = () => { const g = {}; ['owner', 'repo', 'branch', 'dir', 'token'].forEach(k => g[k] = SF.elements[k].value.trim()); g.dir = g.dir.replace(/^\/+|\/+$/g, ''); return { ...GH_DEFAULT, ...Object.fromEntries(Object.entries(g).filter(([k, v]) => v || k === 'dir')) }; };
SF.addEventListener('submit', e => { e.preventDefault(); store(LS.gh, readSF()); $('#setModal').hidden = true; toast('✓ შენახულია'); freshFromGitHub(); });
$('#tokTest').addEventListener('click', async () => {
  const g = readSF(), out = $('#tokRes'); if (!g.token) { out.className = 'bad'; out.textContent = 'ჯერ ჩასვი ტოკენი'; return; }
  out.className = ''; out.textContent = 'ვამოწმებ…';
  try {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}`, { headers: ghHead(g) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) throw new Error('ტოკენი არასწორია ან ვადაგასულია');
    if (!r.ok) throw new Error('ამ საცავზე წვდომა არ აქვს (' + r.status + ')');
    if (j.permissions && !j.permissions.push) throw new Error('მხოლოდ წაკითხვის უფლება აქვს — საჭიროა Contents: Read and write');
    out.className = 'ok'; out.textContent = '✓ ყველაფერი რიგზეა — გამოქვეყნება იმუშავებს';
  } catch (err) { out.className = 'bad'; out.textContent = '✕ ' + err.message; }
});
$('#resetDraft').addEventListener('click', () => {
  if (!confirm('გავაუქმო ყველა გამოუქვეყნებელი ცვლილება?')) return;
  D = JSON.parse(JSON.stringify(ORIGINAL)); IM = {}; PV = {}; localStorage.removeItem(LS.draft); localStorage.removeItem(LS.imgs); localStorage.removeItem(LS.preview); idb.del('imgs'); idb.del('pv');
  sel = null; F.hidden = true; $('#edEmpty').hidden = false; $('#setModal').hidden = true; renderSide(); save(); toast('დაბრუნდა გამოქვეყნებულ ვერსიაზე');
});
$$('[data-x]').forEach(b => b.addEventListener('click', () => b.closest('.modal').hidden = true));
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m && m.id !== 'pubModal') m.hidden = true; }));
addEventListener('keydown', e => { if (e.key === 'Escape') { const m = $$('.modal').find(x => !x.hidden && x.id !== 'pubModal'); if (m) m.hidden = true; } });

// ---------- გამოქვეყნება GitHub-ზე ----------
const ghHead = g => ({ Authorization: 'Bearer ' + g.token, Accept: 'application/vnd.github+json' });
const apiBase = g => `https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}/contents/` + (g.dir ? g.dir.split('/').map(encodeURIComponent).join('/') + '/' : '');
const b64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 0x8000) o += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(o); };
$('#publishBtn').addEventListener('click', async () => {
  const g = ghCfg();
  if (!g.token) { $('#settingsBtn').click(); toast('ჯერ ჩასვი GitHub ტოკენი (ერთხელ)'); return; }
  if (!isDirty() && !confirm('ცვლილებები არ არის. მაინც გამოვაქვეყნო?')) return;
  const bad = D.filter(p => !p.hidden && (!p.name || !(p.price > 0)));
  if (bad.length && !confirm(`${bad.length} პროდუქტს არ აქვს სახელი ან ფასი (მაგ. „${bad[0].name || bad[0].id}“). მაინც გამოვაქვეყნო?`)) return;
  const log = $('#pubLog'), line = (m, c = '') => { log.insertAdjacentHTML('beforeend', `<p class="${c}">${m}</p>`); log.scrollTop = log.scrollHeight; };
  log.innerHTML = ''; $('#pubT').textContent = 'გამოქვეყნება…'; $('#pubClose').disabled = true; $('#pubModal').hidden = false;
  const H = ghHead(g), base = apiBase(g);
  async function put(path, content, msg) {
    const url = base + path.split('/').map(encodeURIComponent).join('/');
    let sha; const r0 = await fetch(url + '?ref=' + encodeURIComponent(g.branch), { headers: H, cache: 'no-store' });
    if (r0.ok) sha = (await r0.json()).sha; else if (r0.status === 401) throw new Error('ტოკენი არასწორია ან ვადაგასულია'); else if (r0.status !== 404) throw new Error('GitHub შეცდომა ' + r0.status);
    const r = await fetch(url, { method: 'PUT', headers: H, body: JSON.stringify({ message: msg, content, branch: g.branch, ...(sha ? { sha } : {}) }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error((r.status === 403 || r.status === 404 ? 'ტოკენს არ აქვს ჩაწერის უფლება ამ საცავზე. ' : '') + (j.message || r.status)); }
  }
  // Google-ის გვერდები (g/*.html, sitemap.xml) — ერთ ცვლილებად, რომ ფასები იქაც განახლდეს
  async function syncPages() {
    const repo = `https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}`;
    const api = async (p, o) => { const r = await fetch(repo + p, { headers: H, cache: 'no-store', ...o }); if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); };
    const post = (p, body, method = 'POST') => api(p, { method, body: JSON.stringify(body) });
    const pre = g.dir ? g.dir + '/' : '', ref = '/git/refs/heads/' + g.branch;
    const head = (await api(ref)).object.sha, base = (await api('/git/commits/' + head)).tree.sha;
    const all = (await api('/git/trees/' + base + '?recursive=1')).tree.map(x => x.path);
    const og = all.filter(x => x.startsWith(pre + 'img/og/')).map(x => x.slice((pre + 'img/og/').length).replace(/\.jpg$/, ''));
    const files = XSGPages.build(D, og);
    const tree = Object.entries(files).map(([path, content]) => ({ path: pre + path, mode: '100644', type: 'blob', content }));
    all.filter(x => x.startsWith(pre + 'g/') && x.endsWith('.html') && !files[x.slice(pre.length)]).forEach(path => tree.push({ path, mode: '100644', type: 'blob', sha: null }));
    const nt = (await post('/git/trees', { base_tree: base, tree })).sha; if (nt === base) return;
    const c = await post('/git/commits', { message: 'admin: Google-ის გვერდების განახლება', tree: nt, parents: [head] });
    await post(ref, { sha: c.sha }, 'PATCH');
  }
  try {
    cleanImgs();
    const imgs = Object.keys(IM), total = imgs.length + 1; let n = 0;
    const prog = () => $('#pubProg').style.width = (100 * n / total) + '%'; prog();
    for (const k of imgs) { line(`⬆ ფოტო ${n + 1}/${imgs.length} <small>(${kb(IM[k])})</small>`); await put(k, IM[k].split(',')[1], 'admin: ფოტო ' + k.split('/').pop()); n++; prog(); }
    line('⬆ პროდუქტების სია…'); await put('products.js', b64(productsJS()), 'admin: პროდუქტების განახლება'); n++; prog();
    IM = {}; PV = {}; idb.del('imgs'); idb.del('pv'); localStorage.removeItem(LS.imgs); localStorage.removeItem(LS.draft); localStorage.removeItem(LS.preview);
    ORIGINAL = JSON.parse(JSON.stringify(D)); save();
    try { line('⬆ Google-ის გვერდები…'); await syncPages(); } catch (e) { line('Google-ის გვერდები ვერ განახლდა (საიტი მაინც განახლდა). შემდეგ გამოქვეყნებაზე თავიდან სცდის.'); }
    line('✓ გამოქვეყნდა! საიტი 1–2 წუთში განახლდება.', 'ok'); $('#pubT').textContent = 'მზადაა 🎉';
    renderSide(); if (cur()) { renderMedia(); }
  } catch (err) { line('✕ ' + esc(err.message || err), 'bad'); line('ცვლილებები დაცულია ამ ბრაუზერში — სცადე თავიდან.'); $('#pubT').textContent = 'ვერ გამოქვეყნდა'; }
  $('#pubClose').disabled = false;
});


// ---------- შეფასებები (reviews-list.js) ----------
let rvL = [], rvS = 5, rvId = '', rvHash = '', rvBusy = false;
const RF = $('#rvForm');
const rvMsg = (m, c = '') => { const e = $('#rvMsg'); e.className = 'rvMsg ' + c; e.textContent = m; e.hidden = !m; };
const rvStar = n => { rvS = n; $$('#rvStars button').forEach(b => b.classList.toggle('on', +b.dataset.s <= n)); };
const rvFill = r => { rvId = r.id || ''; rvStar(r.s); ['n', 'p', 't'].forEach(k => RF.elements[k].value = r[k] || ''); RF.hidden = false; $('#rvPasteBox').hidden = true; };
const rvParse = s => { const j = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1)); if (!Array.isArray(j)) throw new Error('სია ვერ წავიკითხე'); return j; };
const rvJS = l => '// ყველასთვის ხილული შეფასებები — იცვლება ადმინ პანელიდან (⭐ შეფასებები)\nwindow.XSG_REVIEWS = [\n' + l.map(r => JSON.stringify(r)).join(',\n') + '\n];\n';
function rvRender() {
  $('#rvN').textContent = `(${rvL.length})`;
  $('#rvList').innerHTML = rvQ.map(r => `<div class="rvIt wait"><div><b>${esc(r.n)}<em>${'★'.repeat(r.s)}</em></b></div><small>ინახება…</small><p>${esc(r.t)}</p></div>`).join('') + rvL.map((r, i) => `<div class="rvIt"><div><b>${esc(r.n)}<em>${'★'.repeat(r.s)}</em></b>${r.p ? `<br><small>${esc(r.p)}</small>` : ''}</div><button type="button" class="btn danger" data-del="${i}">წაშლა</button><p>${esc(r.t)}</p></div>`).join('');
}
async function rvGet(g) {
  if (!g.token) { const r = await fetch('reviews-list.js?x=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('სია ვერ ჩაიტვირთა'); return { list: rvParse(await r.text()) }; }
  const r = await fetch(apiBase(g) + 'reviews-list.js?ref=' + encodeURIComponent(g.branch), { headers: ghHead(g), cache: 'no-store' });
  if (r.status === 401) throw new Error('GitHub ტოკენი არასწორია ან ვადაგასულია'); if (!r.ok) throw new Error('GitHub შეცდომა ' + r.status);
  const j = await r.json(); return { sha: j.sha, list: rvParse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\s/g, '')), c => c.charCodeAt(0)))) };
}
// ყოველთვის ბოლო სიას ვცვლით; თუ ამასობაში სხვამ შეცვალა (409), თავიდან ვცდილობთ
async function rvChange(fn, message) {
  const g = ghCfg(); if (!g.token) throw new Error('ჯერ საჭიროა GitHub ტოკენი');
  for (let n = 0; ; n++) {
    const { sha, list } = await rvGet(g), next = fn(list);
    const r = await fetch(apiBase(g) + 'reviews-list.js', { method: 'PUT', headers: ghHead(g), body: JSON.stringify({ message, content: b64(rvJS(next)), branch: g.branch, sha }) });
    if (r.ok) { rvL = next; rvRender(); return; }
    if (r.status === 409 && n < 2) continue;
    throw new Error(r.status === 403 || r.status === 404 ? 'ტოკენს არ აქვს ჩაწერის უფლება' : 'GitHub შეცდომა ' + r.status);
  }
}
function openRev(r) {
  rvMsg(''); $('#rvPaste').value = ''; $('#rvTok').hidden = !!ghCfg().token; $('#rvCopy').hidden = !r;
  if (r) rvFill(r); else { RF.hidden = true; $('#rvPasteBox').hidden = false; }
  $('#revModal').hidden = false;
  rvGet(ghCfg()).then(x => { rvL = x.list; rvRender(); if (ghCfg().token) rvFlush(); if (r && r.id && rvL.some(y => y.id === r.id)) { RF.hidden = true; rvMsg('✓ ეს შეფასება უკვე გამოქვეყნებულია', 'ok'); } }).catch(e => rvMsg('✕ ' + e.message, 'bad'));
}
// Telegram-ის ღილაკით გახსნა: admin.html#rev=…
function revFromHash() {
  const m = location.hash.match(/^#rev=([\w-]+)$/); if (!m) return;
  rvHash = location.href; history.replaceState(null, '', location.pathname);
  try {
    const b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')); let s = ''; for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode(b.charCodeAt(i) | b.charCodeAt(i + 1) << 8);
    const [id, st, n, p, ...t] = s.split('\x01'); if (!(st >= 1 && st <= 5) || !n || !t.length) throw 0;
    openRev({ id, s: Math.round(st), n, p, t: t.join(' ') });
  } catch (e) { openRev(); rvMsg('ბმული დაზიანებულია. დააკოპირე შეტყობინება Telegram-იდან და ჩასვი აქ.', 'bad'); }
}
addEventListener('hashchange', () => { if (!$('#app').hidden) revFromHash(); });
$('#revBtn').addEventListener('click', () => openRev());
$('#rvSet').addEventListener('click', () => { $('#revModal').hidden = true; $('#settingsBtn').click(); });
$('#rvCopy').addEventListener('click', () => navigator.clipboard.writeText(rvHash).then(() => toast('✓ ბმული დაკოპირდა'), () => prompt('დააკოპირე:', rvHash)));
$('#rvStars').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) rvStar(+b.dataset.s); });
$('#rvPaste').addEventListener('input', e => {
  const s = e.target.value.replace(/\r/g, '').trim(); if (s.length < 5) return;
  const st = (s.match(/^[★☆]{5}$/m) || [''])[0], n = s.match(/^სახელი: *(.+)$/m), p = s.match(/^შეიძინა: *(.+)$/m), last = p || n;
  rvFill({ s: (st.match(/★/g) || []).length || 5, n: n ? n[1].trim() : '', p: p ? p[1].trim() : '', t: (last ? s.slice(last.index + last[0].length) : s).replace(/✅ საიტზე გამოქვეყნება\s*$/, '').trim() });
});
// რიგი: ღილაკზე დაჭერისთანავე შემდეგის ჩასმა შეიძლება, შენახვა ფონში ხდება და დაგროვილი ერთად იგზავნება. რიგი ბრაუზერში ინახება, რომ არ დაიკარგოს
let rvQ = load('xsg-admin-revq', []), rvSaving = false; if (!Array.isArray(rvQ)) rvQ = [];
const rvSaveQ = () => store('xsg-admin-revq', rvQ);
const rvSame = (a, b) => (a.id && a.id === b.id) || (a.n === b.n && a.t === b.t);
async function rvFlush() {
  if (rvSaving || !rvQ.length) return;
  rvSaving = true; $('#rvRetry').hidden = true; let done = 0;
  try {
    while (rvQ.length) {
      while (rvBusy) await new Promise(r => setTimeout(r, 300));
      rvBusy = true; const pack = [...rvQ]; rvMsg(`ვინახავ… (${pack.length})`);
      try { await rvChange(l => [...pack, ...l.filter(x => !pack.some(y => rvSame(x, y)))], pack.length > 1 ? `admin: ${pack.length} შეფასების დამატება` : 'admin: შეფასების დამატება'); } finally { rvBusy = false; }
      rvQ = rvQ.filter(x => !pack.includes(x)); done += pack.length; rvSaveQ(); rvRender();
    }
    rvMsg(done > 1 ? `✓ გამოქვეყნდა ${done} შეფასება! საიტზე უკვე ჩანს.` : '✓ გამოქვეყნდა! საიტზე უკვე ჩანს.', 'ok');
  } catch (err) { rvMsg(`✕ ვერ გამოქვეყნდა: ${err.message || err}. შეფასებები არ დაკარგულა (${rvQ.length}).`, 'bad'); $('#rvRetry').hidden = false; }
  rvSaving = false;
}
$('#rvRetry').addEventListener('click', rvFlush);
RF.addEventListener('submit', e => {
  e.preventDefault();
  const v = k => RF.elements[k].value.replace(/\uFFFC/g, '').trim(), r = { n: v('n'), p: v('p'), s: rvS, t: v('t') }; if (rvId) r.id = rvId; if (!r.n || !r.t) return rvMsg('შეავსე სახელი და შეფასება', 'bad');
  if (!ghCfg().token) return rvMsg('ჯერ საჭიროა GitHub ტოკენი', 'bad');
  rvQ = [r, ...rvQ.filter(x => !rvSame(x, r))]; rvSaveQ(); rvRender();
  RF.hidden = true; $('#rvPasteBox').hidden = false; $('#rvPaste').value = ''; if (!('ontouchstart' in window)) $('#rvPaste').focus();
  rvFlush();
});
$('#rvList').addEventListener('click', async e => {
  const b = e.target.closest('[data-del]'); if (!b || rvBusy) return; const r = rvL[b.dataset.del];
  if (!confirm(`წავშალო საიტიდან „${r.n}“-ის შეფასება?`)) return;
  rvBusy = true; b.disabled = true; rvMsg('ვშლი…');
  try { await rvChange(l => l.filter(x => !(x.n === r.n && x.t === r.t)), 'admin: შეფასების წაშლა'); rvMsg('✓ წაიშალა საიტიდანაც.', 'ok'); }
  catch (err) { b.disabled = false; rvMsg('✕ ვერ წაიშალა: ' + (err.message || err), 'bad'); }
  rvBusy = false;
});

// გაშვება
if (sessionStorage.getItem(LS.sess) === PASS_HASH) start(); else showLogin();
})();
