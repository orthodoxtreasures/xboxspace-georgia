// ===== XBOX SPACE GEORGIA — ადმინ პანელი =====
// ცვლილებები ჯერ ინახება ამ ბრაუზერში (მონახაზი), საიტზე კი ჩნდება „გამოქვეყნების“ შემდეგ (GitHub-ში ატვირთვით)
// ან products.js ფაილის ჩამოტვირთვით და ხელით ატვირთვით.
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LS = { draft: 'xsg-admin-draft', imgs: 'xsg-admin-imgs', pass: 'xsg-admin-pass', gh: 'xsg-admin-gh', sess: 'xsg-admin-session', preview: 'xsg-preview' };
const GENRES = [['action', 'ექშენი'], ['adventure', 'თავგადასავალი'], ['racing', 'რბოლა'], ['sports', 'სპორტი'], ['football', 'ფეხბურთი'], ['fighting', 'საბრძოლო'], ['shooter', 'შუტერი'], ['rpg', 'RPG'], ['openworld', 'ღია სამყარო'], ['strategy', 'სტრატეგია'], ['family', 'საოჯახო'], ['coop', 'მულტიპლეიერი'], ['horror', 'საშინელება'], ['simulation', 'სიმულატორი']];
const GROUPS = [['all', 'ყველა'], ['games', 'თამაშები'], ['gamepass', 'Game Pass'], ['acc', 'აქსესუარები']];
const ORIGINAL = JSON.parse(JSON.stringify(window.PRODUCTS || []));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('⚠️ ბრაუზერის მეხსიერება გაივსო — გამოაქვეყნე ცვლილებები'); return false; } };

let D = load(LS.draft, null) || JSON.parse(JSON.stringify(ORIGINAL));
let IM = load(LS.imgs, {});
let sel = null, filter = 'all', query = '';

const src = p => (p && IM[p]) || p || '';
const groupOf = p => p.cats.includes('gamepass') ? 'gamepass' : p.cats.includes('controllers') ? 'controllers' : p.cats.includes('accessories') ? 'accessories' : 'games';
const slug = s => (s || 'product').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 60) || 'product';
const ytId = u => ((u || '').match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(u || '') ? u : '');
const isDirty = () => JSON.stringify(D) !== JSON.stringify(ORIGINAL) || Object.keys(IM).length > 0;
function save() { store(LS.draft, D); store(LS.imgs, IM); $('#dirty').hidden = !isDirty(); }

let tmr;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tmr); tmr = setTimeout(() => t.classList.remove('show'), 2600); }

// ---------- შესვლა ----------
async function hash(s) {
  try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('xsg:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  catch (e) { let h = 5381; for (const c of 'xsg:' + s) h = (h * 33) ^ c.charCodeAt(0); return 'w' + (h >>> 0).toString(16); }
}
const hasPass = () => !!localStorage.getItem(LS.pass);
function showLogin() {
  $('#login').hidden = false; $('#app').hidden = true;
  const first = !hasPass();
  $('#loginHint').textContent = first ? 'პირველი შესვლა — შექმენი პაროლი (მინიმუმ 6 სიმბოლო)' : 'შეიყვანე პაროლი';
  $('#pass2').hidden = !first; $('#loginBtn').textContent = first ? 'პაროლის შექმნა' : 'შესვლა';
  $('#pass').focus();
}
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const p = $('#pass').value, err = $('#loginErr');
  if (!hasPass()) {
    if (p.length < 6) { err.textContent = 'პაროლი მინიმუმ 6 სიმბოლო უნდა იყოს'; err.hidden = false; return; }
    if (p !== $('#pass2').value) { err.textContent = 'პაროლები არ ემთხვევა'; err.hidden = false; return; }
    localStorage.setItem(LS.pass, await hash(p));
  } else if (await hash(p) !== localStorage.getItem(LS.pass)) { err.textContent = 'პაროლი არასწორია'; err.hidden = false; return; }
  sessionStorage.setItem(LS.sess, '1'); start();
});
$('#logoutBtn').addEventListener('click', () => { sessionStorage.removeItem(LS.sess); location.reload(); });

function start() { $('#login').hidden = true; $('#app').hidden = false; renderSide(); save(); if (D[0] && innerWidth > 900) select(D[0].id); }

// ---------- სია ----------
function renderSide() {
  const c = g => D.filter(p => g === 'all' || (g === 'acc' ? ['controllers', 'accessories'].includes(groupOf(p)) : groupOf(p) === g)).length;
  $('#stats').innerHTML = `<b>${D.length}</b> პროდუქტი · <b>${D.filter(p => !p.img).length}</b> ფოტოს გარეშე`;
  $('#fChips').innerHTML = GROUPS.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === filter}">${l} <small>${c(k)}</small></button>`).join('');
  const q = query.toLowerCase();
  const list = D.filter(p => (filter === 'all' || (filter === 'acc' ? ['controllers', 'accessories'].includes(groupOf(p)) : groupOf(p) === filter)) && (!q || (p.name + ' ' + p.id).toLowerCase().includes(q)));
  $('#list').innerHTML = list.map(p => `<button type="button" class="li ${p.id === sel ? 'on' : ''}" data-id="${esc(p.id)}">
    <span class="lt">${p.img ? `<img src="${esc(src(p.card || p.img))}" alt="">` : '<i>?</i>'}</span>
    <span class="ln"><b>${esc(p.name)}</b><small>${esc(p.price)} ₾${p.old ? ` · <s>${esc(p.old)} ₾</s>` : ''}${p.top ? ' · ⭐' : ''}${!p.img ? ' · <em>ფოტო არ აქვს</em>' : ''}</small></span></button>`).join('') || '<p class="none">ვერაფერი მოიძებნა</p>';
}
$('#fChips').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; renderSide(); } });
$('#q').addEventListener('input', e => { query = e.target.value; renderSide(); });
$('#list').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) select(b.dataset.id); });

// ---------- რედაქტორი ----------
const F = $('#edForm');
const cur = () => D.find(p => p.id === sel);
function select(id) {
  sel = id; const p = cur(); if (!p) return;
  $('#edEmpty').hidden = true; F.hidden = false; document.body.classList.add('editing');
  for (const k of ['name', 'nameEn', 'nameRu', 'platform', 'price', 'old', 'badge', 'desc', 'descEn', 'descRu', 'about', 'aboutEn', 'aboutRu', 'trailer']) F.elements[k].value = p[k] ?? '';
  F.elements.options.value = (p.options || []).join(', ');
  F.elements.top.checked = !!p.top; F.elements.physical.checked = !!p.physical;
  F.elements.c_series.checked = p.cats.includes('series'); F.elements.c_one.checked = p.cats.includes('one');
  setGroup(groupOf(p), true);
  renderHead(); renderGenres(); renderMedia(); renderYt(); renderSide();
  $('#ed').scrollTop = 0;
}
function renderHead() {
  const p = cur();
  $('#edName').textContent = p.name || '—'; $('#edId').textContent = 'id: ' + p.id;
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
  save(); renderSide();
}
$('#catSeg').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) setGroup(b.dataset.c); });
F.addEventListener('input', e => {
  const p = cur(), el = e.target, n = el.name; if (!p || !n) return;
  if (['price', 'old'].includes(n)) { const v = parseFloat(el.value); if (n === 'old' && !(v > 0)) delete p.old; else p[n] = isNaN(v) ? 0 : v; }
  else if (n === 'options') { const o = el.value.split(',').map(s => s.trim()).filter(Boolean); if (o.length) p.options = o; else delete p.options; }
  else if (n === 'top' || n === 'physical') { if (el.checked) p[n] = true; else delete p[n]; }
  else if (n === 'c_series' || n === 'c_one') { const c = ['series', 'one'].filter(x => F.elements['c_' + x].checked); p.cats = c.length ? c : ['series']; }
  else if (n === 'badge' && !el.value.trim()) delete p.badge;
  else { p[n] = el.value; }
  if (n === 'trailer') renderYt();
  if (n === 'name') renderHead();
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
function renderMedia() {
  const p = cur();
  $('#coverBox').innerHTML = p.img ? `<img class="cb" src="${esc(src(p.img))}" alt=""><img class="ci" src="${esc(src(p.img))}" alt="">` : '<span class="ph">ფოტო არ არის ატვირთული</span>';
  const g = p.gallery || [];
  $('#gal').innerHTML = g.map((s, i) => `<div class="gi" draggable="true" data-i="${i}"><img src="${esc(src(s))}" alt=""><div class="giA">
      <button type="button" data-a="cover" title="მთავარად დაყენება">★</button><button type="button" data-a="left" title="მარცხნივ">‹</button><button type="button" data-a="right" title="მარჯვნივ">›</button><button type="button" data-a="del" title="წაშლა">✕</button></div></div>`).join('')
    || '<p class="ph">გალერეა ცარიელია — პროდუქტის გვერდზე მთავარი ფოტო გამოჩნდება</p>';
}
function readImage(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const max = 1400, k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let d = c.toDataURL('image/webp', .86); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', .88);
      res(d);
    }; im.onerror = rej; im.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}
async function addImage(file) {
  const p = cur(), d = await readImage(file), ext = d.startsWith('data:image/webp') ? 'webp' : 'jpg';
  const path = `img/up/${slug(p.id)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}.${ext}`;
  IM[path] = d; return path;
}
$('#coverFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; const p = cur();
  p.img = await addImage(f); if (p.card) delete p.card;
  e.target.value = ''; cleanImgs(); save(); renderMedia(); renderHead(); renderSide(); toast('✓ ფოტო აიტვირთა');
});
$('#coverDel').addEventListener('click', () => { const p = cur(); delete p.img; delete p.card; cleanImgs(); save(); renderMedia(); renderHead(); renderSide(); });
$('#galFile').addEventListener('change', async e => {
  const p = cur(); p.gallery = p.gallery || [];
  for (const f of e.target.files) p.gallery.push(await addImage(f));
  e.target.value = ''; save(); renderMedia(); toast('✓ ფოტოები დაემატა');
});
$('#gal').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const p = cur(), i = +b.closest('[data-i]').dataset.i, g = p.gallery;
  if (b.dataset.a === 'del') g.splice(i, 1);
  if (b.dataset.a === 'cover') { p.img = g[i]; delete p.card; }
  if (b.dataset.a === 'left' && i > 0) [g[i - 1], g[i]] = [g[i], g[i - 1]];
  if (b.dataset.a === 'right' && i < g.length - 1) [g[i + 1], g[i]] = [g[i], g[i + 1]];
  if (!g.length) delete p.gallery;
  cleanImgs(); save(); renderMedia(); renderHead(); renderSide();
});
function usedPaths() {
  const s = new Set();
  D.forEach(p => { [p.img, p.card, ...(p.gallery || []), ...(p.views || []).map(v => v[0])].forEach(x => x && s.add(x)); });
  return s;
}
function cleanImgs() { const u = usedPaths(); Object.keys(IM).forEach(k => { if (!u.has(k)) delete IM[k]; }); }

// ---------- დამატება / წაშლა / თანმიმდევრობა ----------
$('#addBtn').addEventListener('click', () => {
  let id = 'new-product', n = 1; while (D.some(p => p.id === id)) id = 'new-product-' + (++n);
  D.unshift({ id, name: 'ახალი თამაში', nameEn: '', nameRu: '', platform: 'Xbox Series X|S / Xbox One', desc: '', descEn: '', descRu: '', about: '', aboutEn: '', aboutRu: '', genre: [], trailer: '', price: 0, cats: ['series', 'one'] });
  filter = 'all'; save(); select(id);
  $$('#tabs [data-tab]')[0].click(); F.elements.name.select(); toast('დაემატა ახალი პროდუქტი — შეავსე ველები');
});
$('#delBtn').addEventListener('click', () => {
  const p = cur(); if (!p || !confirm(`წავშალო „${p.name}“?`)) return;
  D = D.filter(x => x !== p); sel = null; cleanImgs(); save();
  F.hidden = true; $('#edEmpty').hidden = false; document.body.classList.remove('editing'); renderSide(); toast('პროდუქტი წაიშალა');
});
$('#dupBtn').addEventListener('click', () => {
  const p = cur(); const c = JSON.parse(JSON.stringify(p)); let id = p.id + '-copy', n = 1;
  while (D.some(x => x.id === id)) id = p.id + '-copy-' + (++n);
  c.id = id; c.name += ' (ასლი)'; D.splice(D.indexOf(p) + 1, 0, c); save(); select(id); toast('დუბლირებულია');
});
function move(d) { const p = cur(), i = D.indexOf(p), j = i + d; if (j < 0 || j >= D.length) return; [D[i], D[j]] = [D[j], D[i]]; save(); renderSide(); }
$('#upBtn').addEventListener('click', () => move(-1));
$('#downBtn').addEventListener('click', () => move(1));
// სახელის მიხედვით id ახალი პროდუქტისთვის
F.elements.name.addEventListener('change', () => {
  const p = cur(); if (!p || !p.id.startsWith('new-product')) return;
  let id = slug(p.nameEn || p.name), n = 1; const base = id; while (D.some(x => x !== p && x.id === id)) id = base + '-' + (++n);
  if (/^[a-z0-9-]+$/.test(id) && id !== 'product') { p.id = id; sel = id; save(); renderHead(); renderSide(); }
});

// ---------- ფაილის გენერაცია ----------
function productsJS() {
  const ORDER = ['id', 'name', 'nameEn', 'nameRu', 'platform', 'desc', 'descEn', 'descRu', 'about', 'aboutEn', 'aboutRu', 'genre', 'trailer', 'price', 'old', 'badge', 'cats'];
  const rows = D.map(p => { const o = {}; ORDER.forEach(k => { if (p[k] !== undefined) o[k] = p[k]; }); Object.keys(p).forEach(k => { if (!(k in o)) o[k] = p[k]; }); return '  ' + JSON.stringify(o); });
  return `// ===== პროდუქცია =====
// ამ ფაილს ქმნის ადმინ პანელი (admin.html) — ხელით რედაქტირებაც შეიძლება.
// price = ფასი ლარში · old = ძველი ფასი (ფასდაკლებისთვის) · badge = ნიშანი სურათზე
// img = მთავარი ფოტო · gallery = დამატებითი ფოტოები · top = ბესტსელერი · physical = ფიზიკური ნივთი (მიწოდებით)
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
$('#downloadBtn').addEventListener('click', () => {
  download('products.js', productsJS(), 'text/javascript');
  const imgs = Object.keys(IM);
  imgs.forEach((k, i) => setTimeout(() => download(k.split('/').pop(), IM[k]), 300 * (i + 1)));
  toast(imgs.length ? `ჩამოიტვირთა products.js და ${imgs.length} ფოტო (ფოტოები ჩასვი img/up/ საქაღალდეში)` : 'ჩამოიტვირთა products.js');
});

// ---------- გადახედვა ----------
$('#previewBtn').addEventListener('click', () => { save(); localStorage.setItem(LS.preview, '1'); window.open('index.html', '_blank'); });

// ---------- პარამეტრები ----------
const SF = $('#setForm');
$('#settingsBtn').addEventListener('click', () => {
  const g = load(LS.gh, {}); ['owner', 'repo', 'branch', 'dir', 'token'].forEach(k => SF.elements[k].value = g[k] || (k === 'branch' ? 'main' : ''));
  SF.elements.newpass.value = ''; $('#setModal').hidden = false;
});
SF.addEventListener('submit', async e => {
  e.preventDefault();
  const g = {}; ['owner', 'repo', 'branch', 'dir', 'token'].forEach(k => g[k] = SF.elements[k].value.trim());
  g.dir = g.dir.replace(/^\/+|\/+$/g, ''); store(LS.gh, g);
  const np = SF.elements.newpass.value; if (np) { if (np.length < 6) return toast('პაროლი მინიმუმ 6 სიმბოლო'); localStorage.setItem(LS.pass, await hash(np)); }
  $('#setModal').hidden = true; toast('✓ შენახულია');
});
$('#resetDraft').addEventListener('click', () => {
  if (!confirm('გავაუქმო ყველა გამოუქვეყნებელი ცვლილება?')) return;
  D = JSON.parse(JSON.stringify(ORIGINAL)); IM = {}; localStorage.removeItem(LS.draft); localStorage.removeItem(LS.imgs); localStorage.removeItem(LS.preview);
  sel = null; F.hidden = true; $('#edEmpty').hidden = false; $('#setModal').hidden = true; renderSide(); save(); toast('დაბრუნდა გამოქვეყნებულ ვერსიაზე');
});
$$('[data-x]').forEach(b => b.addEventListener('click', () => b.closest('.modal').hidden = true));

// ---------- გამოქვეყნება GitHub-ზე ----------
const b64 = s => btoa(unescape(encodeURIComponent(s)));
$('#publishBtn').addEventListener('click', async () => {
  const g = load(LS.gh, {});
  if (!g.owner || !g.repo || !g.token) { $('#settingsBtn').click(); toast('ჯერ შეავსე GitHub-ის პარამეტრები'); return; }
  const bad = D.filter(p => !p.name || !(p.price > 0));
  if (bad.length && !confirm(`${bad.length} პროდუქტს არ აქვს სახელი ან ფასი. მაინც გამოვაქვეყნო?`)) return;
  const log = $('#pubLog'), line = (m, c = '') => { log.insertAdjacentHTML('beforeend', `<p class="${c}">${m}</p>`); log.scrollTop = log.scrollHeight; };
  log.innerHTML = ''; $('#pubT').textContent = 'გამოქვეყნება…'; $('#pubClose').disabled = true; $('#pubModal').hidden = false;
  const H = { Authorization: 'Bearer ' + g.token, Accept: 'application/vnd.github+json' };
  const base = `https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}/contents/`;
  const full = p => (g.dir ? g.dir + '/' : '') + p;
  async function put(path, content, msg) {
    const url = base + full(path).split('/').map(encodeURIComponent).join('/');
    let sha; const r0 = await fetch(url + '?ref=' + encodeURIComponent(g.branch || 'main'), { headers: H });
    if (r0.ok) sha = (await r0.json()).sha; else if (r0.status !== 404) throw new Error(r0.status === 401 ? 'ტოკენი არასწორია ან ვადაგასულია' : 'GitHub შეცდომა ' + r0.status);
    const r = await fetch(url, { method: 'PUT', headers: H, body: JSON.stringify({ message: msg, content, branch: g.branch || 'main', ...(sha ? { sha } : {}) }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error((r.status === 403 || r.status === 404 ? 'ტოკენს არ აქვს ჩაწერის უფლება ამ საცავზე. ' : '') + (j.message || r.status)); }
  }
  try {
    cleanImgs();
    const imgs = Object.keys(IM);
    for (const [i, k] of imgs.entries()) { line(`⬆ ფოტო ${i + 1}/${imgs.length}: ${esc(k)}`); await put(k, IM[k].split(',')[1], 'admin: ფოტო ' + k.split('/').pop()); }
    line('⬆ products.js…'); await put('products.js', b64(productsJS()), 'admin: პროდუქტების განახლება');
    IM = {}; localStorage.removeItem(LS.imgs); localStorage.removeItem(LS.draft); localStorage.removeItem(LS.preview);
    ORIGINAL.length = 0; JSON.parse(JSON.stringify(D)).forEach(x => ORIGINAL.push(x)); save();
    line('✓ გამოქვეყნდა! საიტი 1–2 წუთში განახლდება.', 'ok'); $('#pubT').textContent = 'მზადაა 🎉';
  } catch (err) { line('✕ ' + esc(err.message || err), 'bad'); line('ცვლილებები დაცულია ამ ბრაუზერში — სცადე თავიდან ან გამოიყენე „ჩამოტვირთვა“.'); $('#pubT').textContent = 'ვერ გამოქვეყნდა'; }
  $('#pubClose').disabled = false;
});

addEventListener('beforeunload', e => { if (!$('#app').hidden && Object.keys(IM).length) { save(); } });

// გაშვება
if (sessionStorage.getItem(LS.sess) === '1' && hasPass()) start(); else showLogin();
})();
