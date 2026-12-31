// შეფასებები: საერთო ფაილი მთავარი გვერდისა (app.js) და შეფასებების გვერდისთვის (reviews/)
(() => {
  // ყველასთვის ხილული სია: reviews-list.js (ადმინ პანელი ცვლის)
  const list = window.XSG_REVIEWS || [];
  const tg = { token: '9278142363:AAH4yw6Mqh5om85DU_32qH1cxTt3M9hubZ8', chat: '9293393583' }; // Telegram ბოტი: შეკვეთები და შეფასებები
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  // დამწერის საკუთარი შეფასებები: მის ტელეფონზე მაშინვე ჩანს, მაღაზიას Telegram-ზე მისდის
  let mine = []; try { const l = JSON.parse(localStorage.getItem('xsg-myrev') || '[]'); if (Array.isArray(l)) mine = l.filter(r => r && typeof r.n === 'string' && typeof r.t === 'string' && r.s >= 1 && r.s <= 5).slice(0, 5); } catch (e) {}
  const save = () => { try { localStorage.setItem('xsg-myrev', JSON.stringify(mine)); } catch (e) {} };
  const retry = (fn, n = 0) => fn().catch(() => { if (n < 2) setTimeout(() => retry(fn, n + 1), 1500 * (n + 1)); });
  const same = (a, b) => (a.id && a.id === b.id) || (a.t === b.t && a.n === b.n);
  // შეტყობინების ღილაკი ხსნის ადმინ პანელს ამ შეფასებით (UTF-16 → base64url, რომ ქართული ტექსტი მოკლე იყოს)
  const link = r => { const s = [r.id || '', r.s, r.n, r.p || '', r.t].join('\x01'); let b = ''; for (const c of s.split('')) { const k = c.charCodeAt(0); b += String.fromCharCode(k & 255, k >> 8); } return 'https://xboxspacegeorgia.com/admin.html#rev=' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  function send(r) {
    const post = button => { const body = new URLSearchParams({ chat_id: tg.chat, text: `⭐ ახალი შეფასება საიტიდან\n\n${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)}\nსახელი: ${r.n}${r.p ? `\nშეიძინა: ${r.p}` : ''}\n\n${r.t}`, disable_web_page_preview: 'true' });
      if (button) body.set('reply_markup', JSON.stringify({ inline_keyboard: [[{ text: '✅ საიტზე გამოქვეყნება', url: link(r) }]] }));
      return fetch(`https://api.telegram.org/bot${tg.token}/sendMessage`, { method: 'POST', body, keepalive: true }); };
    // თუ Telegram-მა ღილაკი არ მიიღო, შეტყობინება უღილაკოდ მაინც მივა
    retry(() => post(true).then(x => x.status === 400 ? post(false) : x).then(x => { if (!x.ok) throw x; r.ok = 1; save(); }));
  }
  // ბრაუზერი reviews-list.js-ს 10 წუთი ინახავს, საიტის აწყობასაც დრო უნდა — ამიტომ ბოლო სიას პირდაპირ საცავიდან ვკითხულობთ, თუ არა და საიტიდან, ქეშის გარეშე
  const REPO = 'https://api.github.com/repos/orthodoxtreasures/xboxspace-georgia/contents/reviews-list.js';
  const grab = u => { const c = new AbortController(), k = setTimeout(() => c.abort(), 5000); return fetch(`${u}?x=${Math.floor(Date.now() / 15000)}`, { signal: c.signal, cache: 'no-store', headers: { Accept: u === REPO ? 'application/vnd.github.raw' : '*/*' } }).then(x => { if (!x.ok) throw x; return x.text(); }).then(s => { const l = JSON.parse(s.slice(s.indexOf('['), s.lastIndexOf(']') + 1)); if (!Array.isArray(l) || !l.every(r => r && typeof r.n === 'string' && typeof r.t === 'string' && r.s >= 1 && r.s <= 5)) throw 0; return l; }).finally(() => clearTimeout(k)); };
  window.XSG_REV = {
    refresh: done => grab(REPO).catch(() => grab('/reviews-list.js')).then(l => { if (JSON.stringify(l) !== JSON.stringify(list)) { list.splice(0, list.length, ...l); done(); } }).catch(() => {}),
    list, tg,
    all: () => [...mine.filter(r => !list.some(b => same(b, r))).map(r => ({ ...r, mine: 1 })), ...list],
    // საჯარო შეფასებების რაოდენობა და ნამდვილი საშუალო
    stat: () => ({ n: list.length, avg: list.length ? (list.reduce((x, r) => x + r.s, 0) / list.length).toFixed(1) : '5.0' }),
    badLink: t => /http|www\./i.test(t),
    add(r) { r.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); mine = [r, ...mine].slice(0, 5); save(); send(r); },
    resend() { mine.filter(r => !r.ok).forEach(send); },
    card: (r, pending) => `<figure class="rc">
    <div class="rcTop"><span class="av" style="--h:${hue(r.n)}">${esc((r.n.trim()[0] || '?').replace(/[a-zа-яё]/, c => c.toUpperCase()))}</span>
      <div class="who"><b>${esc(r.n)}</b>${r.p ? `<small>${esc(r.p)}</small>` : ''}</div>
      <span class="rStars" aria-label="${r.s}/5">${'★'.repeat(r.s)}<i>${'★'.repeat(5 - r.s)}</i></span></div>
    <blockquote>${esc(r.t)}</blockquote>
    ${r.mine ? `<span class="pend">${esc(pending)}</span>` : '<span class="ver">✓ Xbox Space Georgia</span>'}
  </figure>`
  };
})();
