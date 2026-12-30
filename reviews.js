// შეფასებები: საერთო ფაილი მთავარი გვერდისა (app.js) და შეფასებების გვერდისთვის (reviews/)
(() => {
  // ყველასთვის ხილული შეფასებები. ახლის დასამატებლად: n = სახელი, p = რა შეიძინა, s = ვარსკვლავი, t = ტექსტი
  const list = [
  { n: 'Badri Kakhidze', p: 'Minecraft Legends', s: 5, t: 'ძალიან კმაყოფილი ვარ Xbox Space Georgia-ს მომსახურებით! ყველა კითხვაზე ამომწურავად მიპასუხეს და ზუსტად ის მივიღე, რაც მინდოდა.' },
  { n: 'ჯოჯი კორე', p: 'Hogwarts Legacy', s: 5, t: '100% რეკომენდაცია ამ ძალიან მაგარ ხალხს. საუკეთესო ფასები აქვთ მთელ საქართველოში.' },
  { n: 'Lorne Malvo', p: 'Forza Horizon 5', s: 5, t: 'დეტალურად გიხსნიან ყველაფერს, როგორ უნდა დააინსტალირო, და ნებისმიერ დროს გპასუხობენ.' }
];
  const tg = { token: '9278142363:AAH4yw6Mqh5om85DU_32qH1cxTt3M9hubZ8', chat: '9293393583' }; // Telegram ბოტი: შეკვეთები და შეფასებები
  // Firebase Realtime Database-ის მისამართი (https://….firebasedatabase.app). ცარიელი = შეფასება Telegram-ზე მოდის და საიტზე ხელით ემატება.
  // ჩაწერილი = შეფასება მაშინვე ყველასთვის ჩანს. წესები: firebase-rules.json
  const db = window.XSG_REV_DB ?? '';
  if (db && window.I18N) Object.values(I18N).forEach(l => { if (l['rev.live']) { l['rev.note'] = l['rev.live']; l['rev.pending'] = l['rev.sending']; } });
  let live = [];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hue = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
  // დამწერის საკუთარი შეფასებები: მის ტელეფონზე მაშინვე ჩანს, მაღაზიას Telegram-ზე მისდის
  let mine = []; try { const l = JSON.parse(localStorage.getItem('xsg-myrev') || '[]'); if (Array.isArray(l)) mine = l.filter(r => r && typeof r.n === 'string' && typeof r.t === 'string' && r.s >= 1 && r.s <= 5).slice(0, 5); } catch (e) {}
  const save = () => { try { localStorage.setItem('xsg-myrev', JSON.stringify(mine)); } catch (e) {} };
  const retry = (fn, n = 0) => fn().catch(() => { if (n < 2) setTimeout(() => retry(fn, n + 1), 1500 * (n + 1)); });
  const ok = r => r && typeof r.n === 'string' && r.n.trim() && typeof r.t === 'string' && r.s >= 1 && r.s <= 5;
  const same = (a, b) => a.t === b.t && a.n === b.n;
  function load() {
    if (!db) return Promise.resolve(false);
    return fetch(`${db}/reviews.json?orderBy=%22%24key%22&limitToLast=100`).then(x => { if (!x.ok) throw x; return x.json(); }).then(o => {
      live = Object.values(o || {}).filter(ok).map(r => ({ n: r.n, p: typeof r.p === 'string' ? r.p : '', s: Math.round(r.s), t: r.t })).reverse(); return true; }).catch(() => false);
  }
  function publish(r) {
    const o = { n: r.n, s: r.s, t: r.t, d: { '.sv': 'timestamp' } }; if (r.p) o.p = r.p;
    return retry(() => fetch(`${db}/reviews.json`, { method: 'POST', body: JSON.stringify(o), keepalive: true }).then(x => { if (!x.ok) throw x; r.pub = 1; save(); if (window.XSG_REV.onchange) window.XSG_REV.onchange(); }));
  }
  function send(r) {
    if (db) return publish(r);
    const body = new URLSearchParams({ chat_id: tg.chat, text: `⭐ ახალი შეფასება საიტიდან\n\n${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)}\nსახელი: ${r.n}${r.p ? `\nშეიძინა: ${r.p}` : ''}\n\n${r.t}`, disable_web_page_preview: 'true' });
    retry(() => fetch(`https://api.telegram.org/bot${tg.token}/sendMessage`, { method: 'POST', body, keepalive: true }).then(x => { if (!x.ok) throw x; r.ok = 1; save(); }));
  }
  window.XSG_REV = {
    list, tg,
    load,
    all: () => [...mine.filter(r => ![...live, ...list].some(b => same(b, r))).map(r => ({ ...r, mine: !(db && r.pub) })), ...live, ...list],
    // საჯარო შეფასებების რაოდენობა და ნამდვილი საშუალო
    stat() { const a = [...live, ...list]; return { n: a.length, avg: (a.reduce((x, r) => x + r.s, 0) / a.length).toFixed(1) }; },
    badLink: t => /https?:|www\./i.test(t),
    add(r) { mine = [r, ...mine].slice(0, 5); save(); send(r); },
    resend() { mine.filter(r => db ? !r.pub : !r.ok).forEach(send); },
    card: (r, pending) => `<figure class="rc">
    <div class="rcTop"><span class="av" style="--h:${hue(r.n)}">${esc((r.n.trim()[0] || '?').replace(/[a-zа-яё]/, c => c.toUpperCase()))}</span>
      <div class="who"><b>${esc(r.n)}</b>${r.p ? `<small>${esc(r.p)}</small>` : ''}</div>
      <span class="rStars" aria-label="${r.s}/5">${'★'.repeat(r.s)}<i>${'★'.repeat(5 - r.s)}</i></span></div>
    <blockquote>${esc(r.t)}</blockquote>
    ${r.mine ? `<span class="pend">${esc(pending)}</span>` : '<span class="ver">✓ Xbox Space Georgia</span>'}
  </figure>`
  };
})();
